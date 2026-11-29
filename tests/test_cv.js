// test_cv.js — the DFAM CV device: its step/pulse rules, the script's Max handlers (run in a vm with a fake clock and
// captured outlets), the [line~] -> [cos~] -> [<~ 0.] pulse maths, and the generated patcher's wiring.
// Prints PASS/FAIL lines like test_js.js. Usage: python3 cv/build_cv.py && node tests/test_cv.js
"use strict";
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const CV = path.join(path.dirname(__dirname), "cv");
const SCRIPT = path.join(CV, "dfam_cv.js");
const rules = require(SCRIPT);
const failures = [];

function check(cond, what) {
    console.log((cond ? "PASS " : "FAIL ") + what);
    if (!cond) failures.push(what);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ------------------------------------------------------------------ rules
check(same([60, 62, 64, 65, 67, 69, 70, 71].map(rules.stepForPitch), [0, 1, 2, 3, 4, 5, 6, 7]), "C D E F G A B♭ B = steps 1-8");
check(rules.stepForPitch(36) === 0 && rules.stepForPitch(0) === 0 && rules.stepForPitch(107) === 7, "any octave");
check(same([61, 63, 66, 68].map(rules.stepForPitch), [-1, -1, -1, -1]), "the four unused pitch classes are ignored");
check(rules.pulsesBetween(0, 1) === 1 && rules.pulsesBetween(0, 7) === 7, "forward distance");
check(rules.pulsesBetween(7, 0) === 1 && rules.pulsesBetween(5, 2) === 5, "wraps past step 8");
check(rules.pulsesBetween(3, 3) === 8, "the same step again = a whole lap");

const t = rules.createTracker();
check(same(rules.planBurst(t, 3, 100, 1), [3, 3]) && t.position === 3, "burst = [pulses, pulses x period], position follows");
check(rules.planBurst(t, 2, 103.5, 1) === null && t.position === 3, "a burst still playing is not restarted");
check(same(rules.planBurst(t, 6, 100 + 3 + rules.BURST_GUARD_MS, 0.5), [6, 3]) && t.position === 1, "free after burst + guard; wraps");

// ------------------------------------------------------------------ the script's handlers
function loadScript() {
    const sent = [];
    const context = {max: {time: 0}, outlet: (n, ...args) => sent.push([n].concat(args.flat()))};
    vm.runInNewContext(fs.readFileSync(SCRIPT, "utf8"), context);
    return {context, sent};
}

let s = loadScript();
s.context.msg_int(64);
check(same(s.sent, [[1, "set", 2], [0, 2, 2]]), "note E from step 1: DFAM AT -> 3, then a 2-pulse burst");
s.context.max.time = 50;
s.context.msg_int(61);
check(s.sent.length === 2, "C# sends nothing");
s.context.at(6);
s.context.msg_int(60);
check(same(s.sent[3], [0, 2, 2]) && s.sent.length === 4, "DFAM AT 7 corrects the position without sending: C is 2 pulses away");
s.context.max.time = 100;
s.context.period(0.5);
s.context.advance();
check(same(s.sent.slice(4), [[1, "set", 1], [0, 1, 0.5]]), "ADV = one pulse at the new period");
s.context.max.time = 200;
s.context.period(0);
s.context.at(8);
s.context.msg_int(62);
check(same(s.sent[7], [0, 8, 4]), "period 0 and DFAM AT 9 are refused");

// ------------------------------------------------------------------ pulse maths: ramp 0 -> n through cos, negative half kept
function risingEdges(pulses, burstMs, sampleRate) {
    const samples = Math.round(burstMs * sampleRate / 1000);
    let edges = 0, high = false, shortest = Infinity, run = 0;
    for (let i = 0; i <= samples + 8; i++) {
        const now = Math.cos(2 * Math.PI * pulses * Math.min(1, i / samples)) < 0;
        if (now && !high) edges++;
        if (now) run++;
        else if (run) { shortest = Math.min(shortest, run); run = 0; }
        high = now;
    }
    return {edges, restsLow: !high, shortest};
}

const counts = [1, 2, 3, 4, 5, 6, 7, 8];
for (const rate of [44100, 48000, 96000]) {
    check(counts.every(n => { const r = risingEdges(n, n * 1, rate); return r.edges === n && r.restsLow; }),
        `1 ms pulses at ${rate} Hz: n rising edges, low at rest`);
}
const fastest = risingEdges(8, 8 * 0.2, 44100);
check(fastest.edges === 8 && fastest.restsLow && fastest.shortest >= 3, "0.2 ms pulses at 44.1 kHz still give 8 edges, 3+ samples high");

// ------------------------------------------------------------------ generated patcher
const amxd = fs.readFileSync(path.join(CV, "DFAM CV.amxd"));
check(amxd.slice(0, 4).toString() === "ampf" && amxd.slice(8, 12).toString() === "iiii", "amxd is a Max Instrument");
const patcher = JSON.parse(amxd.slice(amxd.indexOf("ptch") + 8).toString()).patcher;
const byId = {};
patcher.boxes.forEach(b => { byId[b.box.id] = b.box; });
const find = text => patcher.boxes.map(b => b.box).find(b => b.text === text);
const wired = (a, b, outlet, inlet) => patcher.lines.some(l => same(l.patchline.source, [find(a).id, outlet || 0])
    && same(l.patchline.destination, [find(b).id, inlet || 0]));
check(patcher.lines.every(l => {
    const src = byId[l.patchline.source[0]], dst = byId[l.patchline.destination[0]];
    return src && dst && l.patchline.source[1] < src.numoutlets && l.patchline.destination[1] < dst.numinlets;
}), "every patch cord joins an existing outlet to an existing inlet");
check(wired("notein", "stripnote", 0, 0) && wired("notein", "stripnote", 1, 1) && wired("stripnote", "js dfam_cv.js"),
    "note-ons only reach the script");
check(wired("js dfam_cv.js", "0, $1 $2") && wired("0, $1 $2", "line~") && wired("line~", "cos~") && wired("cos~", "<~ 0.")
    && wired("<~ 0.", "*~ 1."), "burst -> ramp -> cycle -> pulse -> level");
check(wired("*~ 1.", "plugout~ 1 2", 0, 0) && wired("*~ 1.", "plugout~ 1 2", 0, 1), "the same pulses on both channels");
const position = patcher.boxes.map(b => b.box).find(b => b.varname === "Position");
check(position.saved_attribute_attributes.valueof.parameter_invisible === 2
    && patcher.lines.some(l => same(l.patchline.source, [find("js dfam_cv.js").id, 1]) && l.patchline.destination[0] === position.id),
    "DFAM AT is a hidden parameter the script moves");
check(fs.existsSync(path.join(CV, "dfam_cv.js")), "the script sits next to the .amxd");

console.log(failures.length ? `${failures.length} FAILED` : "ALL PASS (cv)");
process.exit(failures.length ? 1 : 0);
