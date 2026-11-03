// test_js.js — the device's JavaScript in node: model rules, the APP sequencer's scheduling, and the panel's behaviour
// (run against tests/max_stubs.js). Prints PASS/FAIL lines like test_patcher.py. Usage: node tests/test_js.js
"use strict";
const path = require("path");
const {load} = require("./max_stubs");

const ROOT = path.dirname(__dirname);
const m = require(path.join(ROOT, "device", "js", "model.js"));
const failures = [];

function check(cond, what) {
    console.log((cond ? "PASS " : "FAIL ") + what);
    if (!cond) failures.push(what);
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b) => Math.abs(a - b) < 1e-6;

// ------------------------------------------------------------------ model: CC mapping (firmware 1.9)
check(same([0, 1, 7].map(m.ccValue), [0, 16, 112]), "option n -> CC value n*16");
check(m.optionForCc(0, 112) === 7 && m.optionForCc(0, 15) === 0, "CC16: band = value >> 4 -> length option");
check(m.optionForCc(1, 112) === -1 && m.optionForCc(2, 127) === -1, "CC17/CC18 band 7 is ignored by the unit");
check(m.optionForCc(2, 48) === 3 && m.CLOCK_LABELS[3] === "×1", "CC18 value 48 = ×1 (band 3)");
check(same(m.CLOCK_FACTORS, [[1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1]]), "CC18 bands slow -> fast");
check(m.unitStepsPerBeat(3, 24) === 1 && m.unitStepsPerBeat(4, 24) === 2 && m.unitStepsPerBeat(0, 24) === 0.25,
    "unit steps/beat follow the clock factor");
check(m.unitStepsPerBeat(3, 6) === 4 && m.unitStepsPerBeat(3, 12) === 2, "unit PPQN 6/12 on Live's 24-PPQN clock: 4x/2x");

// ------------------------------------------------------------------ model: step orders
const p = m.defaultProgram();
check(same(m.patternOrder(0, 5, p), [0, 1, 2, 3, 4]), "Normal, length 5");
check(same(m.patternOrder(1, 4, p), [3, 2, 1, 0]), "Reverse, length 4");
check(same(m.patternOrder(2, 8, p), [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1]), "Bounce 8 turns without repeating ends");
check(same(m.patternOrder(2, 1, p), [0]) && same(m.patternOrder(2, 2, p), [0, 1]), "Bounce, lengths 1 and 2");
check(same(m.patternOrder(3, 5, p), [0, 2, 4, 1, 3]), "Odds & Evens, length 5 = 1 3 5 2 4");
p.shuffle = [5, 2, 7, 0, 1, 3, 6, 4];
check(same(m.patternOrder(4, 4, p), [2, 0, 1, 3]), "Shuffle keeps its permutation, limited to the length");
check(m.patternOrder(5, 8, p) === null, "Random has no fixed order");
p.custom = [0, 0, 7, 3];
check(same(m.patternOrder(6, 2, p), [0, 0, 7, 3]), "Custom ignores length");
check(m.unitOrder(4, 8) === null && m.unitOrder(6, 8) === null && same(m.unitOrder(1, 3), [2, 1, 0]),
    "the unit's Shuffle/Custom orders are not predictable from outside");
const perm = m.shufflePermutation(Math.random);
check(same(perm.slice().sort(), [0, 1, 2, 3, 4, 5, 6, 7]), "shufflePermutation is a permutation");

// ------------------------------------------------------------------ model: notes
check(same(m.noteInfo(60), {name: "C3", step: 0}) && same(m.noteInfo(70), {name: "Bb3", step: 6}),
    "C3 = step 1, Bb3 = step 7 (Live's octave names)");
check(m.noteInfo(71).step === 7 && m.noteInfo(0).step === 0 && m.noteInfo(127).step === 4, "octave-independent");
check([61, 63, 66, 68].every(n => m.noteInfo(n).step === -1), "other notes = 'next step' per the docs");

// ------------------------------------------------------------------ model: program storage + editors
const q = m.defaultProgram();
q.seq = 1;
q.swing = 1;
q.ppqn = 12;
m.setMicro(q, 2, -30);
m.setMicro(q, 3, 999);
m.setRepeat(q, 4, 5);
m.setRepeat(q, 5, 0);
check(q.micro[3] === 60 && q.repeat[5] === 1, "editors clamp: micro ±60, repeat 1..8");
q.custom = [];
for (let i = 0; i < 20; i++) m.customAppend(q, i % 8);
check(q.custom.length === 16, "custom order holds at most 16 steps");
m.customBackspace(q);
check(q.custom.length === 15, "custom undo removes the last step");
const back = m.parseProgram(m.serializeProgram(q));
check(same(back, q), "program survives serialize/parse");
check(same(m.parseProgram([1, 2, 3]), m.defaultProgram()), "a malformed stored program falls back to the default");
const bad = m.serializeProgram(q);
bad[3] = 7;
check(m.parseProgram(bad).ppqn === 24, "an invalid PPQN falls back to 24");
const v1 = m.serializeProgram(q);
v1.splice(0, 6, 1, v1[1], v1[2], v1[3]);   // a version-1 set: no link/follow fields
const fromV1 = m.parseProgram(v1);
check(fromV1.ppqn === q.ppqn && fromV1.link === 1 && fromV1.follow === 1, "version-1 sets load, SYNC BPM/RUN default on");
const unlinked = Object.assign(m.defaultProgram(), {link: 0, follow: 0});
check(same(m.parseProgram(m.serializeProgram(unlinked)), unlinked), "SYNC BPM/RUN off survive serialize/parse");
m.editAction(q, "micro", "save");
m.editAction(q, "micro", "clear");
check(q.micro.every(v => v === 0) && q.saved.micro[2] === -30, "Clear zeroes, Save kept the old values");
m.editAction(q, "micro", "restore");
check(q.micro[2] === -30, "Restore brings the saved microtiming back");
m.editAction(q, "repeat", "clear");
check(q.repeat.every(v => v === 1), "Multistep Clear = every step plays once");

// ------------------------------------------------------------------ model: APP cursor
const r = m.defaultProgram();
r.repeat[1] = 3;
const cur = m.createCursor();
const steps = [];
for (let i = 0; i < 7; i++) steps.push(m.advanceCursor(cur, r, 0, 3, Math.random).step);
check(same(steps, [0, 1, 1, 1, 2, 0, 1]), `Multistep repeats step 2 three times: ${steps}`);
r.swing = 1;
r.micro[0] = 18;
const c2 = m.createCursor();
const evs = [0, 1, 2].map(() => m.advanceCursor(c2, r, 0, 8, Math.random));
check(near(evs[0].offset, 0.1) && near(evs[1].offset, 1 / 3) && near(evs[2].offset, 0), "micro 18/180 = 0.1 beat; swing delays odd slots 1/3");
const c3 = m.createCursor();
const rnd = [0.99, 0.0, 0.5].map(v => m.advanceCursor(c3, m.defaultProgram(), 5, 4, () => v).step);
check(same(rnd, [3, 0, 2]), "Random picks within the length");
check(same([3, 4, 6, 0, 1].map(m.slotGrid), [12, 6, 3, 48, 36]), "every clock factor is whole metro grid units");

// ------------------------------------------------------------------ model: transport
const t = m.createTransport();
check(m.transportState(t) === "unknown" && m.lampState(t).lamp === "off", "before any observation: unknown, lamp off");
m.observeTransport(t, false, 0);
check(m.transportState(t) === "stopped", "stopped at the top");
check(m.observeTransport(t, true, 0.02) === "start", "playing from the top = MIDI Start (step 1)");
check(same(m.lampState(t), {lamp: "red", source: "observed"}), "playing: red lamp, observed");
m.observeTransport(t, true, 2.5);
check(m.predictedSlot(t) === 2, "×1: 2.5 beats in = third step");
check(m.observeTransport(t, false, 2.6) === "stop" && t.lastSlot === 2, "stop remembers the step");
check(m.transportState(t) === "paused" && m.lampState(t).lamp === "ember", "stopped mid-song: paused, ember lamp");
check(m.observeTransport(t, true, 2.62) === "continue" && t.anchorSlot === 3, "Continue resumes after the last step");
m.observeTransport(t, true, 3.6);
check(m.predictedSlot(t) === 4, "and counts on from there");
m.setTransportRate(t, 2);
m.observeTransport(t, true, 4.1);
check(m.predictedSlot(t) === 5, "a clock-factor change re-anchors instead of jumping");
m.commandTransport(t, "stop", 1000);
check(same(m.lampState(t), {lamp: "pending", source: "commanded"}), "a RUN press shows as commanded until Live confirms");
check(!m.expireTransport(t, 1500) && m.expireTransport(t, 1900) && /STOP/.test(t.warning), "unconfirmed after 800 ms -> warning");
m.commandTransport(t, "stop", 2000);
m.observeTransport(t, false, 4.2);
check(t.pending === null && t.warning === "", "Live's confirmation clears the pending command");
const loaded = m.createTransport();
check(m.observeTransport(loaded, true, 33) === "", "device loaded mid-play: no Start/Continue is claimed");

// ------------------------------------------------------------------ model: LCD
const view = {page: "play", pattern: 0, length: 8, factor: 3, source: 0, tempo: 120, state: "playing", program: m.defaultProgram(),
    sel: 0, channel: 1, message: ""};
let rows = m.lcdLines(view);
check(rows[0] === "NORMAL             8" && rows[1] === "MIDI 120.0 x1    RUN", `LCD play: ${JSON.stringify(rows)}`);
rows = m.lcdLines(Object.assign({}, view, {factor: 5, tempo: 97.25, state: "paused"}));
check(rows[1] === "MIDI 97.3* x3  PAUSE", `factor shown with '*' like the unit: ${rows[1]}`);
rows = m.lcdLines(Object.assign({}, view, {source: 1}));
check(rows[1].indexOf("EXT  TRIGGER IN") === 0, "EXT: no BPM claimed");
rows = m.lcdLines(Object.assign({}, view, {pattern: 6}));
check(rows[0].slice(-1) === "C", "Custom: length isn't shown (the unit ignores CC16)");
rows = m.lcdLines(Object.assign({}, view, {message: "SENT CC17 = 64"}));
check(rows[1] === "SENT CC17 = 64      ", "messages take over row 2 briefly");
["custom", "timing", "repeat", "setup"].forEach(pg => {
    const rr = m.lcdLines(Object.assign({}, view, {page: pg, channel: 9}));
    check(rr.every(x => x.length === 20), `LCD ${pg}: 2 x 20 characters ${JSON.stringify(rr)}`);
});
check(m.stepConfidence({seq: 0, source: 0, state: "playing"}) === "PREDICTED" &&
    m.stepConfidence({seq: 1, source: 2, state: "playing"}) === "SENT" &&
    m.stepConfidence({seq: 0, source: 1, state: "playing"}) === "UNIT CLOCK", "step-light confidence labels");

// ------------------------------------------------------------------ model: BOP mode (the fourth position)
check(same(m.SOURCES, ["MIDI", "EXT", "INT", "BOP"]) && m.BOP_SOURCE === 3, "BOP is appended: saved indexes 0-2 keep their meaning");
check(same(m.SWITCH_ORDER.map(i => m.SOURCES[i]), ["EXT", "MIDI", "INT", "BOP"]), "panel order EXTERNAL | MIDI | INTERNAL | BOP");
check(m.isMidiClock(0) && m.isMidiClock(3) && !m.isMidiClock(1) && !m.isMidiClock(2), "BOP assumes the unit's switch on MIDI");
check(!m.appSeqActive({seq: 1}, 3) && m.appSeqActive({seq: 1}, 0) && !m.appSeqActive({seq: 0}, 0),
    "BOP silences the APP sequencer without changing its setting");
rows = m.lcdLines(Object.assign({}, view, {source: 3}));
check(rows[1] === "BOP  120.0 x1    RUN", `LCD in BOP: ${JSON.stringify(rows[1])}`);
check(m.stepConfidence({seq: 1, source: 3, state: "playing"}) === "BOPPAD", "BOP step light = what the BopPad sent");
check(m.unitState(m.createTransport(), 3).word !== "OWN CLOCK", "BOP: the unit follows Live's clock (MIDI assumed)");

// ------------------------------------------------------------------ model: connection
const cs = m.connectionStatus;
const cable = ["IAC Driver Bus 1", "DOREMiDi", "Fireface UCX II"];
check(!cs(null, "DOREMiDi").known && !cs([], "DOREMiDi").known && !cs(cable, null).known,
    "unknown until both the port list and MIDI To are reported (an empty list = Max listed nothing)");
check(same(cs(cable, "DOREMiDi"), {known: true, ok: true, reason: ""}), "cable present + MIDI To = cable: connected");
check(cs(["DOREMiDi UMH-30 Port 1", "DB-01"], "DOREMiDi").reason === "NO DOREMiDi",
    "no cable (a UMH hub port is a different interface): NO DOREMiDi");
check(cs(cable, "No Output").reason === "NO MIDI TO" && cs(cable, "").reason === "NO MIDI TO", "MIDI To unset");
check(cs(cable.concat("SYNTRX II"), "SYNTRX II").reason === "MIDI TO ELSEWHERE", "MIDI To another port");
check(cs(cable.concat("D-THING"), "D-THING").ok && cs(cable.concat("D-Thing", "DB-01"), "DOREMiDi").ok,
    "Hub has the cable as D-Thing: connected via the virtual port or the cable itself");
check(cs(cable.concat("SYNTRX II"), "DOREMiDi").reason === "CABLE ASSIGNED ELSEWHERE",
    "Hub has the cable assigned to another instrument");
check(cs(["DOREMiDi"], "D-THING").ok, "the D-Thing port's name alone (Hub port without other identities) is fine");

// ------------------------------------------------------------------ engine (APP sequencer)
function engine() {
    const e = load(path.join(ROOT, "device", "dthing_engine.js"));
    e.ctx.setup(0, 4, 3, 1);
    e.ctx.tempo(120);
    return e;
}
let e = engine();
for (let i = 0; i < 24; i++) e.ctx.bang();
const notes = e.out.filter(o => o[0] === 0);
check(same(notes.slice(0, 3), [[0, 60, 0], [0, 62, 500], [0, 64, 500]]),
    `first tick plays step 1 now and schedules step 2 one beat ahead: ${JSON.stringify(notes.slice(0, 3))}`);
check(notes.length === 3, "×1 at 120 BPM: one step per 12 ticks (one beat)");
e = engine();
e.ctx.prog.apply(null, (() => { const x = m.defaultProgram(); x.swing = 1; return m.serializeProgram(x); })());
e.ctx.bang();
check(near(e.out[1][2], 500 + 500 / 3), "swing: the second step lands 1/3 beat late");
e = engine();
e.ctx.setup(0, 4, 6, 1);
e.ctx.prog.apply(null, (() => { const x = m.defaultProgram(); x.micro[1] = -60; return m.serializeProgram(x); })());
e.ctx.bang();
check(e.out[1][2] === 0, "an early offset larger than a ×4 step is clamped to 'now'");
e = engine();
e.ctx.bang();
e.ctx.transport(0);
check(same(e.out[e.out.length - 1], [1, "clear"]), "Live stop clears pending notes");
e.out.length = 0;
e.ctx.bang();
check(e.out[0][1] === 62 && e.out[0][2] === 0, "Continue plays the step that was cut off, at once");
e.ctx.reset();
e.out.length = 0;
e.ctx.bang();
check(e.out[0][1] === 60, "reset (Live at the top) starts again at step 1");
e.ctx.setup(0, 4, 3, 0);
e.out.length = 0;
e.ctx.bang();
check(e.out.length === 0, "UNIT mode: the APP sequencer sends nothing");

// ------------------------------------------------------------------ panel
function panel(opts) {
    const d = load(path.join(ROOT, "device", "dthing_panel.js"), opts);
    d.ctx.bang();
    d.paint();
    return d;
}
const msgs = d => d.out.map(o => o.slice(1));
// Stands in for the patcher: toggle messages the panel sent come back as parameter echoes.
const echoToggles = d => msgs(d).filter(x => ["link", "follow", "seq", "swing"].indexOf(x[0]) >= 0)
    .forEach(x => d.ctx.param(x[0], x[1]));
const has = (d, msg) => msgs(d).some(x => same(x, msg));

let d = panel();
check(d.live.apis.length === 4 && d.tasks.length === 1,
    "init: observes Live's transport, tempo and time signature, starts the frame task");
d.out.length = 0;
d.ctx.param("length", 3);
d.ctx.param("pattern", 2);
d.ctx.param("clock", 4);
check(has(d, ["cc", 16, 48]) && has(d, ["cc", 17, 32]) && has(d, ["cc", 18, 64]), "parameter echoes send CC16/17/18");
check(has(d, ["engine", "setup", 2, 4, 4, 0]), "and keep the APP sequencer's settings in step");
const before = d.ctx.program.shuffle.slice();
let notified = d.ctx.notified || 0;
d.ctx.param("pattern", 4);
check(d.ctx.notified > notified, "picking Shuffle makes a new permutation (stored with the set)");
d.ctx.param("pattern", 4);
check(same(d.ctx.state.pattern, 4), "re-sending Shuffle doesn't reshuffle");

function stepXY(s) {
    return [180 + s * 52 + 26, 92 + 7 + 16];
}
d = panel();
d.out.length = 0;
d.ctx.onclick(...stepXY(6), 1, 0, 0, 0, 0, 0);
check(has(d, ["note", 70]), "PLAY page: step 7 key sends Bb (note 70)");
d.ctx.onclick(38, 60, 1, 0, 0, 0, 0, 0);
check(same(d.live.calls, ["start_playing"]) && d.ctx.lampState(d.ctx.transport).lamp === "pending",
    "RUN while stopped: start_playing, lamp shows the command as pending");
d.live.notify("is_playing", 1);
check(d.ctx.lampState(d.ctx.transport).lamp === "red", "Live confirms: RUN lit red (observed)");
d.paint();
d.ctx.onclick(38, 60, 1, 0, 0, 0, 0, 0);
check(d.live.calls[1] === "stop_playing", "RUN while playing: stop_playing");
d.live.notify("is_playing", 0);
d.ctx.onclick(38, 60, 1, 0, 1, 0, 0, 0);
check(d.live.calls[2] === "continue_playing", "Shift+RUN while stopped: continue_playing (MIDI Continue)");
d.ctx.transport.pending.at -= 1000;
d.frame();
check(/LIVE DIDN'T START/.test(d.ctx.transport.warning), "a command Live never confirms is reported, not assumed");

d = panel();
d.live.current_song_time = 0;
d.out.length = 0;
d.frame();
check(has(d, ["engine", "reset"]), "Live parked at the top: APP sequencer reset (next start = step 1)");
d.live.notify("is_playing", 1);
d.live.current_song_time = 2.5;
d.frame();
check(same(d.ctx.currentStep(), {step: 2, index: 2, sure: false}), "UNIT + MIDI Clock: step 3 predicted, not confirmed");
d.ctx.param("source", 1);
check(d.ctx.currentStep().step === -1, "EXT clock: the unit's step is not shown at all");
d.out.length = 0;
d.live.notify("is_playing", 0);
check(has(d, ["engine", "transport", 0]), "Live stop is passed to the APP sequencer");

d = panel();
d.ctx.program.seq = 1;
d.live.notify("is_playing", 1);
d.ctx.sentmsg(0x90, 64, 100);
check(same(d.ctx.currentStep(), {step: 2, sure: true}), "APP mode: the lit step is the note that actually left");
d.ctx.sentmsg(0x90, 64, 100);
check(d.ctx.state.repeatRun === 2, "a repeated step is counted for the repeat badge");
d.ctx.notein(61, 90);
check(d.ctx.state.message === "IN C#3 > NEXT?", `incoming non-step note explained: ${d.ctx.state.message}`);
d.ctx.ccin(17, 112);
check(/IGNORED/.test(d.ctx.state.message), "incoming CC17 band 7 shown as ignored");

d = panel();
d.ctx.state.page = "timing";
d.paint();
d.out.length = 0;
d.ctx.onwheel(...stepXY(2), 0, 1, 0, 0, 0, 0, 0);
d.ctx.onwheel(...stepXY(2), 0, 1, 0, 1, 0, 0, 0);
check(d.ctx.program.micro[2] === 6 && d.ctx.state.sel === 2, "TIMING: wheel nudges microtiming (+1, Shift +5)");
check(msgs(d).some(x => x[0] === "engine" && x[1] === "prog"), "edits reach the APP sequencer");
d.ctx.ondblclick(...stepXY(2), 1, 0, 0, 0, 0, 0);
check(d.ctx.program.micro[2] === 0, "double-click resets the step");
d.ctx.state.page = "custom";
d.ctx.program.custom = [];
d.paint();
[3, 3, 0].forEach(s => d.ctx.onclick(...stepXY(s), 1, 0, 0, 0, 0, 0));
check(same(d.ctx.program.custom, [3, 3, 0]), "CUSTOM: step keys record the order");
d.ctx.state.page = "repeat";
d.paint();
d.ctx.onclick(...stepXY(5), 1, 0, 0, 0, 0, 0);
check(d.ctx.program.repeat[5] === 2, "REPEAT: a step key counts up");

d = panel();
d.out.length = 0;
d.ctx.onwheel(662, 84, 0, -1, 0, 0, 0, 0, 0);
check(has(d, ["length", 6]), "wheel on LENGTH steps the parameter down");
d.ctx.onwheel(762, 113, 0, 1, 0, 0, 0, 0, 0);
check(has(d, ["clock", 4]), "wheel on the CLOCK value readout (x1) steps CC18 up");
d.out.length = 0;
d.ctx.onwheel(762, 60, 0, 1, 0, 0, 0, 0, 0);
check(has(d, ["clock", 4]), "wheel on the CC18 tag works the CLOCK knob too");
d.out.length = 0;
d.ctx.onwheel(640, 129, 0, -1, 0, 0, 0, 0, 0);
check(has(d, ["clock", 2]), "wheel on the CLOCK x1 -> steps/min line steps CC18 down");
d.ctx.onclick(655, 26, 1, 0, 0, 0, 0, 0);
check(has(d, ["source", 1]) && !has(d, ["bopeditor"]), "clicking EXTERNAL (first position) sets the mode parameter");
const stored = d.ctx.getvalueof();
let d2 = panel();
d2.ctx.setvalueof.apply(null, stored.map((v, i) => i === 1 ? 1 : v));
check(d2.ctx.program.seq === 1, "the stored program is restored from Live");

// Every page × mode × clock × transport state draws without errors and with finite geometry.
const smallestFont = g => Math.min(...g.out.join("\n").match(/font-size="[\d.]+"/g).map(f => Number(f.slice(11, -1))));
d = panel({width: 1170, height: 254});
let drawn = 0, minFont = Infinity;
["play", "custom", "timing", "repeat", "setup"].forEach(pg => [0, 1].forEach(seq => [0, 1, 2, 3].forEach(src =>
    [0, 1].forEach(pl => [0, 2, 5, 6].forEach(pat => {
        d.ctx.state.page = pg;
        d.ctx.program.seq = seq;
        d.ctx.param("source", src);
        d.ctx.param("pattern", pat);
        d.live.notify("is_playing", pl);
        d.live.current_song_time = pl ? 7.3 : 0;
        d.frame();
        minFont = Math.min(minFont, smallestFont(d.paint()));
        drawn++;
    })))));
check(drawn === 320, "320 panel states (4 modes) painted without errors (also at 1.5x size)");
check(minFont === Infinity || minFont >= 8.5, `no label below 8.5 px in any state (smallest ${minFont})`);

// The BPM readout sets Live's tempo (drag / wheel, Shift x10, clamped); Live's tempo changes show up in it.
d = panel();
const tempoHit = () => d.ctx.hits.find(h => h.id === "tempo");
const atTempo = () => { const h = tempoHit(); return [(h.x + 4) * d.ctx.view.scale + d.ctx.view.ox, (h.y + 4) * d.ctx.view.scale + d.ctx.view.oy]; };
const [tx, ty] = atTempo();
d.ctx.onclick(tx, ty, 1, 0, 0, 0, 0, 0);
d.ctx.ondrag(tx, ty - 30, 1, 0, 0, 0, 0, 0);
check(d.live.tempo === 130, "dragging the BPM readout up 30 px sets Live to 130");
d.ctx.ondrag(tx, ty - 30, 0, 0, 0, 0, 0, 0);
d.ctx.onwheel(tx, ty, 0, -1, 0, 1, 0, 0, 0);
check(d.live.tempo === 120, "Shift+wheel steps 10 BPM");
d.live.notify("tempo", 999);
d.ctx.onwheel(tx, ty, 0, 1, 0, 0, 0, 0, 0);
check(d.live.tempo === 999 && d.ctx.state.tempo === 999, "clamped at Live's 999 BPM; Live's tempo shows in the readout");
d.ctx.state.source = 1;
d.paint();
check(!tempoHit(), "with the unit on EXTERNAL/INTERNAL clock the readout is not a tempo control");

// SYNC keys: BPM link, RUN follow, RESYNC (now while stopped, next bar while playing, CCs only off MIDI Clock).
d = panel();
const at = id => { const h = d.ctx.hits.find(x => x.id === id);
    return [(h.x + 3) * d.ctx.view.scale + d.ctx.view.ox, (h.y + 3) * d.ctx.view.scale + d.ctx.view.oy]; };
const press = id => { d.out.length = 0; d.ctx.onclick(...at(id), 1, 0, 0, 0, 0, 0); echoToggles(d); };
press("link");
d.paint();
d.ctx.onwheel(...at("tempo"), 0, 1, 0, 0, 0, 0, 0);
check(d.ctx.program.link === 0 && d.live.tempo === 120, "SYNC BPM off: the readout no longer changes Live");
press("follow");
check(has(d, ["follow", 0]), "SYNC RUN key sets its Live parameter (automatable)");
d.paint();
d.live.calls.length = 0;
d.ctx.onclick(38, 60, 1, 0, 0, 0, 0, 0);
check(d.live.calls.length === 0, "SYNC RUN off: RUN doesn't drive Live");
check(has(d, ["engine", "setup", d.ctx.state.pattern, d.ctx.state.length, d.ctx.state.clock, 0]), "and the APP sequencer is muted");
d.out.length = 0;
press("realign");
check(has(d, ["resend"]) && has(d, ["raw", 0xFC]), "RESYNC while stopped: resend CCs + Stop at once");
Object.assign(d.live, {signature_numerator: 4, signature_denominator: 4, current_song_time: 2.5});
d.live.notify("is_playing", 1);
d.out.length = 0;
press("realign");
d.live.current_song_time = 3.9; d.frame();
check(!has(d, ["raw", 0xFC, 0xFA]), "RESYNC while playing waits for the bar line");
d.live.current_song_time = 4.02; d.frame();
check(has(d, ["raw", 0xFC, 0xFA]), "then Stop + Start on beat 4 (next 4/4 bar)");
d.ctx.state.source = 2;
d.out.length = 0;
press("realign");
check(has(d, ["resend"]) && !msgs(d).some(x => x[0] === "raw"), "off MIDI Clock: CCs only, no Start/Stop");

// SYNC BPM / SYNC RUN / APP SEQ / SWING are Live parameters; older sets' blob values move into them.
d = panel();
d.ctx.param("seq", 1);
d.ctx.param("swing", 1);
check(d.ctx.program.seq === 1 && d.ctx.program.swing === 1 && msgs(d).some(x => x[0] === "engine" && x[1] === "prog"),
    "APP SEQ / SWING automation reaches the program and the APP sequencer");
const v3 = d.ctx.getvalueof();
check(v3[0] === 3, "program blob is version 3");
d2 = panel();
d2.ctx.param("seq", 0);
d2.ctx.setvalueof.apply(null, v3);
check(d2.ctx.program.seq === 0, "a version-3 blob doesn't override the recalled APP SEQ parameter");
const legacy = (() => { const x = m.defaultProgram(); x.seq = 1; x.link = 0; return m.serializeProgram(x); })();
legacy[0] = 2;
d2 = load(path.join(ROOT, "device", "dthing_panel.js"));
d2.ctx.param("seq", 0);        // Live recalls the new parameters at their defaults for a set saved before them
d2.ctx.param("link", 1);
d2.ctx.setvalueof.apply(null, legacy);
d2.ctx.bang();
check(has(d2, ["seq", 1]) && has(d2, ["link", 0]), "a version-2 set pushes its APP SEQ / SYNC BPM into the parameters");
echoToggles(d2);
check(d2.ctx.program.seq === 1 && d2.ctx.program.link === 0, "and ends up as it was saved");
d2.out.length = 0;
d2.ctx.bang();
check(!has(d2, ["seq", 1]), "the migration runs once");

// Readability floor + the shared SYNC/TRANSPORT strip.
d = panel();
check(m.elideText("SENT · WAITING FOR LIVE", 40, x => x.length * 5) === "SENT ·…", "long labels are cut with …");
check(m.barBeat(0, 4, 4) === "1.1" && m.barBeat(5.5, 4, 4) === "2.2" && m.barBeat(3, 6, 8) === "2.1", "bar.beat in 4/4 and 6/8");
check(d.ctx.hits.filter(h => ["page", "seq", "link", "follow", "realign", "source"].indexOf(h.id) >= 0)
    .every(h => h.h >= 16), "every key is at least 16 px tall");
d.live.notify("is_playing", 1);
d.live.current_song_time = 6.2;
d.frame();
let texts = d.paint().texts;
check(texts.indexOf("UNIT RUNNING") >= 0 && texts.indexOf("2.3") >= 0 && texts.indexOf("STEP 7/8") >= 0,
    `strip while playing: unit state (assumed), bar.beat, predicted step: ${texts.filter(x => /UNIT|STEP|\./.test(x))}`);
check(["SYNC BPM", "SYNC RUN", "RESYNC", "120.0"].every(x => texts.indexOf(x) >= 0), "strip: BPM + SYNC BPM / RUN / RESYNC");
d.ctx.param("source", 1);
check(d.paint().texts.indexOf("UNIT OWN CLOCK") >= 0, "EXT clock: the unit runs on its own clock");
check(m.unitState(m.createTransport(), 0).tone === "off" && m.liveTone(m.createTransport()) === "off",
    "colour language: nothing known yet = off");

// Redraw only on change: idle frames don't repaint; the shell is cached; hit rects survive plain repaints.
d = panel();
d.frame();
d.frame();
let redraws = d.g.redraws;
d.frame();
d.frame();
check(d.g.redraws === redraws, "idle: frames poll Live but don't repaint");
check(d.tasks[0].interval === 250, "idle: the frame task slows to 250 ms");
d.live.notify("is_playing", 1);
check(d.tasks[0].interval === 33, "Live starts: back to 33 ms");
d.live.current_song_time = 0.5;
d.frame();
redraws = d.g.redraws;
d.live.current_song_time = 0.6;
d.frame();
check(d.g.redraws === redraws, "playing between steps, pulse settled: no repaint");
d.live.current_song_time = 1.05;
d.frame();
check(d.g.redraws === redraws + 1, "the next step (and beat pulse) repaints");
const hitsBefore = d.ctx.hits;
d.paint();
d.paint();
check(d.ctx.hits === hitsBefore && d.ctx.offscreen === 1, "repaints reuse the hit rects and the cached 2x shell");
check(d.paint().texts.indexOf("never a reply") >= 0, "the cached shell is drawn");
d.ctx.state.page = "setup";
d.paint();
check(d.ctx.hits !== hitsBefore && d.ctx.hits.some(h => h.id === "action"), "a page change rebuilds the hit rects");
d.ctx.onresize();
d.paint();
check(d.ctx.offscreen === 2, "a resize redraws the shell cache");

// PERF window: opened through the stored PERF VIEW parameter, fed only on change, reopened after a reload.
d = panel();
d.frame();
d.out.length = 0;
d.ctx.onclick(...at("perf"), 1, 0, 0, 0, 0, 0);
check(has(d, ["perfview", 1]) && !msgs(d).some(x => x[0] === "perfwin"), "PERF VIEW key sets its parameter first");
d.out.length = 0;
d.ctx.param("perfview", 1);
const order = msgs(d).filter(x => x[0] === "perf" || x[0] === "perfwin").map(x => x[0] + " " + x[1]);
check(same(order.slice(0, 3), ["perf prepare", "perfwin open", "perf state"]), `float flags, open, then fill: ${order}`);
const sent = JSON.parse(msgs(d).find(x => x[1] === "state")[2]);
check(sent.bpm === "120.0" && sent.pattern === "NORMAL" && sent.steps.length === 8 && sent.unit === "STOPPED",
    "the window gets BPM, pattern, steps and unit state");
d.out.length = 0;
d.frame();
check(!msgs(d).some(x => x[0] === "perf"), "nothing changed: nothing re-sent");
d.ctx.param("pattern", 2);
check(msgs(d).some(x => x[0] === "perf" && /BOUNCE/.test(x[2])), "a change is sent at once");
d.out.length = 0;
d.ctx.onclick(...at("perf"), 1, 0, 1, 0, 0, 0);
check(has(d, ["perfview", 0]), "Shift-click closes it");
d.ctx.param("perfview", 0);
check(has(d, ["perfwin", "close"]), "PERF VIEW off closes the window");
d2 = load(path.join(ROOT, "device", "dthing_panel.js"));
d2.ctx.param("perfview", 1);       // recalled with the set before Live is ready
check(!msgs(d2).some(x => x[0] === "perfwin"), "recalled PERF VIEW waits for Live");
d2.ctx.bang();
check(has(d2, ["perfwin", "open"]), "and reopens the window after a reload");

const w = load(path.join(ROOT, "device", "dthing_perf.js"), {width: 560, height: 280});
check(w.paint().texts.indexOf("WAITING FOR THE D-THING PANEL") >= 0, "PERF window before any state");
w.ctx.state(JSON.stringify(Object.assign({}, sent, {step: 2, sure: 0, live: "playing", word: "PLAYING", unit: "RUNNING",
    unitTone: "playing", bar: "3.2", conf: "PREDICTED"})));
let wt = w.paint();
check(["120.0", "NORMAL", "3.2", "UNIT RUNNING (ASSUMED)", "PLAYING"].every(x => wt.texts.indexOf(x) >= 0),
    "PERF window: big BPM, pattern, bar.beat, transport, unit state");
check(smallestFont(wt) >= 12, "PERF window text is 12 px or larger");
w.ctx.state("{not json");
check(w.paint().texts.indexOf("120.0") >= 0, "a malformed message keeps the last picture");
w.ctx.state(JSON.stringify(Object.assign({}, sent, {offline: "NO DOREMiDi"})));
check(w.paint().texts.indexOf("NOT CONNECTED · NO DOREMiDi") >= 0, "PERF window greys when the unit can't be reached");
w.ctx.onclick(500, 20);
check(w.out.some(o => o[1] === "close"), "its CLOSE key asks the device to close it");

// ------------------------------------------------------------------ panel: BOP mode
d = panel();
const sourceAt = i => { const h = d.ctx.hits.find(x => x.id === "source" && x.arg === i);
    return [(h.x + 3) * d.ctx.view.scale + d.ctx.view.ox, (h.y + 3) * d.ctx.view.scale + d.ctx.view.oy]; };
check(sourceAt(1)[0] < sourceAt(0)[0] && sourceAt(0)[0] < sourceAt(2)[0] && sourceAt(2)[0] < sourceAt(3)[0],
    "switch drawn EXT | MIDI | INT | BOP");
d.out.length = 0;
d.ctx.onclick(...sourceAt(3), 1, 0, 0, 0, 0, 0);
check(same(msgs(d), [["source", 3], ["bopeditor"]]), "clicking BOP sets the mode, then opens the AVO BOP editor");
d.ctx.param("source", 3);
d.paint();
let bopTexts = d.paint().texts;
check(bopTexts.indexOf("OPEN BOP EDITOR") >= 0 && bopTexts.indexOf("MODE · BOP") >= 0 && bopTexts.indexOf("CC16") >= 0,
    "BOP: OPEN BOP EDITOR key on the switch heading; CCs not marked OFF (switch assumed on MIDI)");
d.out.length = 0;
d.ctx.onclick(...at("bopeditor"), 1, 0, 0, 0, 0, 0);
check(same(msgs(d), [["bopeditor"]]), "OPEN BOP EDITOR reopens the window and changes nothing else");
d.ctx.notein(60, 100);
d.ctx.ccin(16, 64);
check(d.ctx.state.lastStep === -1 && d.ctx.state.outAt < 0, "the BopPad's raw notes/CCs don't light a step or count as sent");
d.ctx.sentmsg(0x90, 64, 100);
check(same(d.ctx.currentStep(), {step: 2, sure: true}), "what the BOP map sent lights its step, with Live stopped");
d.out.length = 0;
d.ctx.onclick(...at("realign"), 1, 0, 0, 0, 0, 0);
check(has(d, ["resend"]) && !msgs(d).some(x => x[0] === "raw"), "RESYNC in BOP resends CCs only: no Start/Stop from the device");
d.ctx.bopsay("REFUSED:", "RYTM", "PRESET");
check(d.ctx.state.message === "REFUSED: RYTM PRESET", "BOP host notes reach the LCD");
d.ctx.param("source", 2);
d.paint();
d.out.length = 0;
d.ctx.onwheel(...sourceAt(2), 0, -1, 0, 0, 0, 0, 0);
check(same(msgs(d), [["source", 3]]), "wheel from INT steps to BOP and never opens the window");
check(d.paint().texts.indexOf("OPEN BOP EDITOR") < 0, "outside BOP the key is gone");

// ------------------------------------------------------------------ BOP host (dthing_bop.js: AVO BOP's engine + bop.js)
function bopHost() {
    const b = load(path.join(ROOT, "device", "dthing_bop.js"));
    b.say = () => b.out.filter(o => o[1] === "bopsay").map(o => o.slice(2).join(" "));
    b.midi = () => b.out.filter(o => o[1] === "midi").map(o => o.slice(2));
    b.bytes = list => list.forEach(x => b.ctx.bopbyte(x));
    return b;
}
let b = bopHost();
check(JSON.parse(b.ctx.getvalueof()).target === "dthing", "the BOP map is an AVO BOP preset with the D-Thing target");
b.bytes([0x90, 36, 100]);
check(b.midi().length === 0, "outside BOP nothing is translated");
b.ctx.bopmode(3);
b.ctx.bopchannel(5);
b.bytes([0x90, 36, 100, 0x91, 40, 90]);
check(same(b.midi(), [[0x94, 60, 100], [0x94, 62, 90]]), "quadrants A/B play steps 1/2 (C, D) on the device's channel 5");
b.out.length = 0;
b.bytes([0xF8, 0xFA, 0xFC, 0xC0, 3]);
check(b.midi().length === 0, "clock, Start/Stop and program changes from the BopPad never pass");
b.ctx.edit("quadrants.0.mods.0.source", "pressure");      // Max may drop the JSON quotes
b.ctx.edit("quadrants.0.mods.0.dest", "\"dthing.clock\"");
b.ctx.edit("quadrants.0.mods.0.enabled", "true");
b.out.length = 0;
b.bytes([0xB0, 20, 127]);
check(same(b.midi(), [[0xB4, 18, 96]]), "an edit acts at once: Pressure on A -> Clock Mult x4 (CC18 = 96), no Send");
check(b.ctx.notified > 0, "edits mark the Live set changed (Blob parameter)");
b.out.length = 0;
b.ctx.edit("quadrants.1.instrument", "7");
b.bytes([0x91, 40, 90]);
check(same(b.midi(), [[0x84, 62, 0], [0x94, 71, 90]]), "quadrant B moved to step 8: its held D closes, B plays");
b.bytes([0x81, 40, 0]);
b.out.length = 0;
b.ctx.edit("quadrants.0.mods.0.dest", "\"filter.cutoff\"");
check(b.say().length === 1 && JSON.parse(b.ctx.getvalueof()).quadrants[0].mods[0].dest === "dthing.clock",
    "a Rytm destination is refused, the map unchanged");
b.bytes([0x90, 36, 100]);
b.out.length = 0;
b.ctx.bopmode(1);
check(same(b.midi(), [[0x84, 60, 0]]), "leaving BOP closes the held note");
b.out.length = 0;
b.bytes([0x90, 36, 100]);
check(b.midi().length === 0, "and stops translating");
const savedMap = b.ctx.getvalueof();
b.ctx.bopmode(3);
b.bytes([0xB0, 20, 127, 0x80, 36, 0, 0x90, 36, 100]);
check(b.midi().some(m => same(m, [0xB4, 18, 96])), "back in BOP the same map plays (kept through EXT/MIDI/INT)");
let b2 = bopHost();
b2.ctx.setvalueof(savedMap);
check(JSON.parse(b2.ctx.getvalueof()).quadrants[0].mods[0].dest === "dthing.clock", "the map is restored from the Live set");
const rytm = JSON.parse(savedMap);
delete rytm.target;
b2.ctx.setvalueof(JSON.stringify(rytm));
check(b2.say()[0] === "REFUSED: RYTM PRESET" && JSON.parse(b2.ctx.getvalueof()).target === "dthing",
    "a Rytm (AVO BOP) preset is refused");
b2.out.length = 0;
b2.ctx.bopopen();
check(same(b2.out.map(o => o[1] + (o[1] === "editorwin" ? " " + o[2] : "")), ["editorwin prepare", "editorwin open", "editor"]),
    "OPEN BOP EDITOR: float flags, open, then the map");
b2.ctx.edit("@slot", "2");
check(JSON.parse(b2.out[b2.out.length - 1][2]).slot === 2, "the editor's MOD 1-4 selector is view state");
const ed = load(path.join(ROOT, "device", "dthing_bop_editor.js"), {width: 440, height: 430});
ed.ctx.editor(b2.out[b2.out.length - 1][2]);
let edTexts = ed.paint().texts;
check(edTexts.indexOf("AVO BOP · D-THING") >= 0 && edTexts.indexOf("Clock Mult") >= 0,
    "the vendored AVO BOP editor draws the BOP map (D-Thing destinations)");

// ------------------------------------------------------------------ panel: connection overlay
function scan(dev, names) {
    dev.ctx.ports("clear");
    names.forEach(n => dev.ctx.ports.apply(null, ["append"].concat(n.split(" "))));
    dev.ctx.ports("done");
}
d = panel();
check(!d.paint().texts.some(x => /NOT CONNECTED/.test(x)), "no overlay before anything is reported");
d.ctx.routename("DOREMiDi");
scan(d, ["Fireface UCX II", "DOREMiDi UMH-30 Port 1"]);
check(d.paint().texts.some(x => x === "NOT CONNECTED  ·  NO DOREMiDi"), "cable missing: grey overlay + reason");
d.ctx.ports("clear");
d.ctx.ports("append", "DOREMiDi");
check(d.paint().texts.some(x => /NOT CONNECTED/.test(x)), "a half-read list doesn't change the state");
d.ctx.ports("done");
check(!d.paint().texts.some(x => /NOT CONNECTED/.test(x)), "cable back: overlay gone by itself");
d.ctx.routename("SYNTRX", "II");
check(d.paint().texts.some(x => /MIDI TO ELSEWHERE/.test(x)), "MIDI To name with spaces is joined back");
d.ctx.routename("No", "Output");
check(d.paint().texts.some(x => /NO MIDI TO/.test(x)), "MIDI To unset: greyed");
d.out.length = 0;
d.ctx.onclick(...stepXY(2), 1, 0, 0, 0, 0, 0);
check(has(d, ["note", 64]), "controls still work while greyed (step 3 sends E)");

console.log(`\n${failures.length ? "FAILED " + failures.length : "ALL PASS"}`);
process.exit(failures.length ? 1 : 0);
