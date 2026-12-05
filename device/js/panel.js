// panel.js — the D-Thing hardware panel (jsui, mgraphics). Draws the unit, turns clicks into parameter changes,
// CCs and step notes, and observes Live's transport, which is the device's ONE transport state: Live's MIDI Sync turns
// it into MIDI Start/Continue/Stop for the unit. The unit has no MIDI out, so its own state is shown as assumed.
// build_device.py prepends model.js and draw.js. Inlet messages come from the patcher (see build_device.py); outlet 0 sends
//   length|pattern|clock|source|channel <index>   -> the hidden Live parameters (which echo back here)
//   link|follow|seq|swing <0|1>                   -> the SYNC BPM / SYNC RUN / APP SEQ / SWING parameters (echo back)
//   cc <num> <value> / note <pitch> / resend      -> the MIDI builders
//   engine <message…>                             -> the APP sequencer
//   perfview <0|1> / perfwin open|close           -> the stored PERF VIEW parameter / [pcontrol] for the PERF window
//   perf prepare | perf state <json>              -> the PERF window (float flags before opening; what it shows)
//   bopeditor                                     -> the BOP host: open the AVO BOP editor window
// BOP inputs: "bopsay <words>" (the BOP host's notes, shown on the LCD).
// Connection inputs: "ports clear|append <name>|done" ([midiinfo], polled) and "routename <name>" (dthing_route.js).
// Drawing: only on change. A frame task polls Live's song position (fast while playing, slow when idle) and repaints
// only when what is shown changed or something is animating; the static shell is cached as a 2x image.
autowatch = 0;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var VW = 960;           // design size; the drawing scales to the box
var VH = 169;
var FRAME_MS = 33;      // poll + animation rate while playing or animating
var SLOW_MS = 100;      // slow animation (paused ember)
var IDLE_MS = 250;      // poll rate with nothing moving (song position, message expiry)
var CACHE_SCALE = 2;    // the cached shell is drawn at 2x so it stays sharp on Retina
var PRESS_MS = 140;
var FLASH_MS = 220;
var MESSAGE_MS = 1600;
var FONT_BUMP = 3;      // every label three points above its design size, for legibility at Live's device height
var PULSE_BEATS = 0.35; // the RUN pulse and CLK light settle after this part of a beat
var KNOB_DRAG_PX = 14;  // vertical pixels per option when dragging a knob
var OFFLINE_DIM = [0.20, 0.20, 0.22, 0.48]; // grey wash over the panel while the unit can't be reached
var OFFLINE_LABEL_X = 388; // under the step keys
var OFFLINE_LABEL_Y = 151;

// Taken from the hardware: black anodised case, bright blue backlit 16x2 LCD, red square RUN and round red step
// caps, black knobs with red pointers. Status colours follow the shared PERF_STYLE language (model.js).
var C = {
    shellTop: [0.115, 0.115, 0.125, 1], shellBottom: [0.055, 0.055, 0.06, 1], edge: [0.26, 0.26, 0.28, 1],
    engrave: [0.62, 0.62, 0.66, 1], dim: [0.40, 0.40, 0.44, 1], white: [0.93, 0.93, 0.95, 1],
    red: PERF_STYLE.playing, redGlow: [1.0, 0.18, 0.06, 1], ember: [0.55, 0.08, 0.05, 1],
    capRed: [0.80, 0.22, 0.13, 1], capRedDark: [0.42, 0.08, 0.04, 1],
    amber: PERF_STYLE.pending, green: PERF_STYLE.confirmed, cyan: [0.30, 0.85, 0.92, 1],
    violet: [0.72, 0.56, 1.0, 1], lcdTop: [0.20, 0.36, 1.0, 1], lcdBottom: [0.10, 0.22, 0.86, 1],
    lcdText: [0.94, 0.97, 1.0, 1], lcdCell: [0.45, 0.60, 1.0, 0.30], lcdBezel: [0.58, 0.60, 0.64, 1], capTop: [0.25, 0.25, 0.27, 1],
    capBottom: [0.12, 0.12, 0.13, 1], warm: [1.0, 0.78, 0.45, 1]
};
var MIDI_STOP = 0xFC;
var MIDI_START = 0xFA;
var TEMPO_DRAG_PX = 3;  // vertical pixels per BPM when dragging the readout
var MIN_TEMPO = 20;     // Live's tempo range
var MAX_TEMPO = 999;

// Layout (design pixels). Left column: RUN + transport + status. Middle: the unit (LCD, keys, steps, knobs, switch).
// Right edge: the shared SYNC/TRANSPORT strip, same order on every Avocado device.
var RUN_X = 36, RUN_Y = 62;
var TRANSPORT_X = 66, TRANSPORT_W = 104;
var STATUS_X = 12, STATUS_VALUE_X = 56, STATUS_VALUE_W = 114, STATUS_Y = 116;
var LCD_X = 178, LCD_Y = 8, LCD_W = 290, LCD_H = 48;
var PAGE_X = 478, PAGE_Y = 6, PAGE_W = 48, PAGE_H = 16, PAGE_GAP = 4;
var ORDER_X = 178, ORDER_Y = 63, ORDER_W = 416, EDIT_KEY_H = 16;
var STEP_X = 180, STEP_W = 52, STEP_Y = 92;
var SWITCH_X = 636, SWITCH_Y = 8, SWITCH_W = 150, SWITCH_STEP = 36;   // four positions: EXT MIDI INT BOP
var BOP_KEY_X = 700, BOP_KEY_W = 86, BOP_KEY_H = 11;                   // OPEN BOP EDITOR, on the heading row
var KNOB_Y = 84, KNOB_R = 15, KNOB_LABEL_W = 50;   // knobs sit 50 apart
var CLOCK_INFO_X = 612, CLOCK_INFO_W = 174;
var STRIP_X = 796, STRIP_W = 156, SYNC_KEY_H = 18;
var KNOBS = [   // row = CC16/17/18, the parameter each knob drives
    {id: "length", cc: 16, label: "LENGTH", color: C.red, cx: 662, count: 8},
    {id: "pattern", cc: 17, label: "PATTERN", color: C.red, cx: 712, count: 7},
    {id: "clock", cc: 18, label: "CLOCK", color: C.red, cx: 762, count: 7}
];
// by mode index (model.js SOURCES): MIDI clock / external trigger / internal / BopPad; drawn in SWITCH_ORDER
var SWITCH_LABELS = ["MIDI", "EXT", "INT", "BOP"];
var PAGES = ["play", "custom", "timing", "repeat", "setup"];
var PAGE_LABELS = ["PLAY", "CUSTOM", "TIMING", "REPEAT", "SETUP"];
var EDIT_PAGE_KIND = {custom: "custom", timing: "micro", repeat: "repeat"};

var state = {
    realignAt: null, ready: false, length: 8, pattern: 0, clock: CLOCK_NORMAL, source: 0, channel: 1, tempo: 120,
    sigNum: 4, sigDen: 4, page: "play", sel: 0, midiTo: {ok: false, text: "MIDI To: waiting for Live"},
    inAt: -1e9, outAt: -1e9, message: "", messageAt: -1e9, lastStep: -1, lastStepAt: -1e9, repeatRun: 1,
    flashAt: fill(STEP_COUNT, -1e9), pressAt: {}, engineAtTop: false,
    ports: null, portScan: null, routeName: null, // connection inputs; null = not reported yet
    paramSeen: {}, legacy: null, // program fields echoed by their Live parameter; an older set's values to push
    shownKey: "", animating: false, hitsKey: null, // redraw bookkeeping
    perfOpen: 0, perfSent: ""  // PERF VIEW parameter (stored with the set) and the last state sent to the window
};
var program = defaultProgram();
var transport = createTransport();
var song = null;
var apis = [];
var frameTask = null;
var shell = null;       // {k, image}: the cached static shell
var hits = [];
var collectHits = true;
var drag = null;
var view = {scale: 1, ox: 0, oy: 0};

function now() {
    return new Date().getTime();
}

// ================================================================== Live + patcher I/O

// live.thisdevice: the Live API is ready.
function bang() {
    if (state.ready) return;
    state.ready = true;
    song = observe("is_playing", onSong);
    apis = [song, observe("tempo", onTempo), observe("signature_numerator", onSignature),
        observe("signature_denominator", onSignature)];
    frameTask = new Task(frame, this);
    frameTask.interval = FRAME_MS;
    frameTask.repeat();
    sendEngineAll();
    pushLegacyProgram();
    if (state.perfOpen) openPerf();
}

function observe(property, callback) {
    var api = new LiveAPI(callback, "live_set");
    api.property = property;
    return api;
}

function onSong(args) {
    if (args[0] !== "is_playing") return;
    var event = observeTransport(transport, args[1] === 1, transport.songTime);
    if (event === "stop") send("engine", "transport", 0);
    if (event) state.engineAtTop = false;
    wake();
}

/** The BPM readout doubles as Live's tempo control; the D-Thing follows through Live's MIDI clock. */
function setTempo(bpm) {
    if (!song || !program.link) return;
    state.tempo = clamp(Math.round(bpm), MIN_TEMPO, MAX_TEMPO);
    song.set("tempo", state.tempo);
}

function onTempo(args) {
    if (args[0] !== "tempo") return;
    state.tempo = Number(args[1]);
    send("engine", "tempo", state.tempo);
    mgraphics.redraw();
}

function onSignature(args) {
    if (args[0] === "signature_numerator") state.sigNum = Number(args[1]) || 4;
    else if (args[0] === "signature_denominator") state.sigDen = Number(args[1]) || 4;
}

function frame() {
    var t = now();
    if (song) {
        var beat = Number(song.get("current_song_time")[0]);
        observeTransport(transport, transport.playing, beat);
        checkRealign(beat);
        // Parked at the top: the next Live start is a MIDI Start (step 1), so the APP sequencer restarts too.
        if (!transport.playing && transport.songTime < 1e-3 && !state.engineAtTop) {
            state.engineAtTop = true;
            send("engine", "reset");
        }
    }
    if (expireTransport(transport, t)) flashMessage(transport.warning);
    setTransportRate(transport, unitStepsPerBeat(state.clock, program.ppqn));
    var rate = animationRate(t);
    var key = shownKey(t);
    // One more paint after an animation ends, so a key isn't left drawn pressed.
    if (rate || state.animating || key !== state.shownKey) {
        state.shownKey = key;
        mgraphics.redraw();
    }
    state.animating = rate > 0;
    setFrameInterval(rate || (transport.playing ? FRAME_MS : IDLE_MS));
    sendPerf(false);
}

function setFrameInterval(ms) {
    if (frameTask && frameTask.interval !== ms) frameTask.interval = ms;
}

/** Something just started animating (press, flash, transport): paint now and poll fast until it settles. */
function wake() {
    setFrameInterval(FRAME_MS);
    mgraphics.redraw();
}

/** @return the frame interval an animation in progress needs, or 0 when the picture is still. */
function animationRate(t) {
    for (var id in state.pressAt) if (t - state.pressAt[id] < PRESS_MS) return FRAME_MS;
    var lastFlash = Math.max(state.inAt, state.outAt, Math.max.apply(null, state.flashAt));
    if (t - lastFlash < FLASH_MS) return FRAME_MS;
    var lamp = lampState(transport).lamp;
    if (lamp === "pending") return FRAME_MS;
    if (transport.playing && transport.songTime - Math.floor(transport.songTime) < PULSE_BEATS) return FRAME_MS;
    return lamp === "ember" ? SLOW_MS : 0;
}

/** Everything the frame task can change without an event: a repaint is due when this string changes. */
function shownKey(t) {
    var cur = currentStep();
    var conn = connectionStatus(state.ports, state.routeName);
    return [transportState(transport), lampState(transport).lamp, transport.warning, cur.step, cur.index, cur.sure,
        lcdView().message, state.realignAt !== null, barBeat(transport.songTime, state.sigNum, state.sigDen),
        conn.known && !conn.ok ? conn.reason : "", state.repeatRun].join("|");
}

function send() {
    outlet(0, arrayfromargs(arguments));
}

function sendEngineAll() {
    send.apply(null, ["engine", "prog"].concat(serializeProgram(program)));
    send("engine", "setup", state.pattern, state.length, state.clock, program.seq && program.follow ? 1 : 0);
    send("engine", "tempo", state.tempo);
}

function programChanged() {
    notifyclients();
    send.apply(null, ["engine", "prog"].concat(serializeProgram(program)));
}

function flashMessage(text) {
    state.message = text;
    state.messageAt = now();
}

/**
 * The hidden Live parameters echo every change here (clicks, automation, recall); the CC rows send their CC.
 * @param name   length | pattern | clock | source | channel | link | follow | seq | swing
 * @param value  the parameter value (tab index, channel 1-16, or 0/1)
 */
function param(name, value) {
    if (PARAM_FIELDS.indexOf(name) >= 0) setProgramParam(name, value);
    else if (name === "length") setLength(value);
    else if (name === "pattern") setPattern(value);
    else if (name === "clock") setClock(value);
    else if (name === "source") state.source = value;
    else if (name === "channel") state.channel = value;
    else if (name === "perfview") setPerfView(value);
    mgraphics.redraw();
    sendPerf(false);
}

// SYNC BPM / SYNC RUN / APP SEQ / SWING: the Live parameter is the source of truth; the program keeps a copy.
function setProgramParam(name, value) {
    state.paramSeen[name] = true;
    if (program[name] === (value ? 1 : 0)) return;
    program[name] = value ? 1 : 0;
    programChanged();
    afterSetting();
}

function toggleProgramParam(name) {
    send(name, program[name] ? 0 : 1);
}

// A set saved before these were parameters: its blob values go into the new parameters once Live has loaded.
function pushLegacyProgram() {
    if (!state.legacy) return;
    for (var i = 0; i < PARAM_FIELDS.length; i++) send(PARAM_FIELDS[i], state.legacy[PARAM_FIELDS[i]]);
    state.legacy = null;
}

// ------------------------------------------------------------------ PERF window

// PERF VIEW is a stored parameter, so a window open when the set was saved (or the device reloaded) opens again.
function setPerfView(value) {
    state.perfOpen = value ? 1 : 0;
    if (!state.ready) return;   // bang() opens it once Live has loaded
    if (state.perfOpen) openPerf();
    else send("perfwin", "close");
}

/** Sets the window's float flags (before it opens, so Live stays full-screen), opens it, and fills it at once. */
function openPerf() {
    send("perf", "prepare");
    send("perfwin", "open");
    sendPerf(true);
}

/** What the PERF window shows; it draws only this (no Live access of its own). */
function perfState() {
    var cur = currentStep();
    var conn = connectionStatus(state.ports, state.routeName);
    var unit = unitState(transport, state.source);
    var steps = [];
    for (var s = 0; s < STEP_COUNT; s++) steps.push(stepInPattern(s) ? 1 : 0);
    return {
        bpm: isMidiClock(state.source) ? formatTempo(state.tempo) : "", link: program.link, live: liveTone(transport),
        word: liveWord(), pattern: PATTERN_NAMES[state.pattern],
        length: state.pattern === CUSTOM_PATTERN && !program.seq ? "C" : state.length,
        clock: CLOCK_LABELS[state.clock], source: SOURCES[state.source],
        bar: transport.known ? barBeat(transport.songTime, state.sigNum, state.sigDen) : "-.-",
        unit: unit.word, unitTone: unit.tone, steps: steps, step: cur.step, sure: cur.sure ? 1 : 0,
        conf: stepConfidence({seq: appSeqActive(program, state.source), source: state.source,
            state: transportState(transport)}),
        seq: program.seq, swing: program.swing, offline: conn.known && !conn.ok ? conn.reason : ""
    };
}

/** Sends the PERF window its state when it changed (force: always), only while it is open. */
function sendPerf(force) {
    if (!state.perfOpen || !state.ready) return;
    var json = JSON.stringify(perfState());
    if (!force && json === state.perfSent) return;
    state.perfSent = json;
    send("perf", "state", json);
}

function setLength(i) {
    state.length = i + 1;
    send("cc", 16, ccValue(i));
    afterSetting();
}

function setPattern(i) {
    if (i === 4 && state.pattern !== 4 && state.ready) {   // like the unit: a new permutation each time it's picked
        program.shuffle = shufflePermutation(Math.random);
        programChanged();
    }
    state.pattern = i;
    send("cc", 17, ccValue(i));
    afterSetting();
}

function setClock(i) {
    state.clock = i;
    send("cc", 18, ccValue(i));
    afterSetting();
}

function afterSetting() {
    send("engine", "setup", state.pattern, state.length, state.clock, program.seq && program.follow ? 1 : 0);
    mgraphics.redraw();
}

// Exactly what left the device for the track's MIDI To: [status data1 data2] after the load gate.
function sentmsg(status, d1, d2) {
    state.outAt = now();
    if ((status & 0xF0) === 0x90 && d2 > 0) lightNote(d1);
    else if ((status & 0xF0) === 0xB0) flashMessage("SENT CC" + d1 + " = " + d2);
    wake();
}

// Notes and CCs arriving from clips/keyboards on this track (they pass through to the unit unchanged). In BOP they are
// the BopPad's own messages and don't reach the unit: only the IN light; what the BOP map sends shows via sentmsg.
function notein(pitch, velocity) {
    state.inAt = now();
    if (state.source === BOP_SOURCE) return wake();
    state.outAt = state.inAt;
    if (velocity > 0) {
        var info = lightNote(pitch);
        flashMessage("IN " + info.name + (info.step >= 0 ? " > STEP " + (info.step + 1) : " > NEXT?"));  // docs vs fw 1.9: CAPABILITIES
    }
    wake();
}

function ccin(number, value) {
    state.inAt = now();
    wake();
    if (state.source === BOP_SOURCE) return;
    state.outAt = state.inAt;
    var row = CC_NUMBERS.indexOf(number);
    if (row < 0) return;
    var option = optionForCc(row, value);
    var names = [null, PATTERN_SHORT, CLOCK_LCD][row];
    flashMessage("IN CC" + number + "=" + value + " " + (option < 0 ? "IGNORED" : names ? names[option] : "LEN " + (option + 1)));
}

function lightNote(pitch) {
    var info = noteInfo(pitch);
    var t = now();
    if (info.step >= 0) {
        state.repeatRun = info.step === state.lastStep && t - state.lastStepAt < 4000 ? state.repeatRun + 1 : 1;
        state.lastStep = info.step;
        state.lastStepAt = t;
        state.flashAt[info.step] = t;
    }
    return info;
}

function midito(ok, text) {
    state.midiTo = {ok: !!ok, text: arrayfromargs(arguments).slice(1).join(" ")};
    mgraphics.redraw();
}

// The track's MIDI To display name, raw (midito carries the sentence for the status line).
function routename() {
    state.routeName = arrayfromargs(arguments).join(" ");
}

// [midiinfo] lists the MIDI outputs as "clear", one "append <name>" each, then the patcher adds "done".
function ports(cmd) {
    if (cmd === "clear") {
        state.portScan = [];
    } else if (cmd === "append" && state.portScan) {
        state.portScan.push(arrayfromargs(arguments).slice(1).join(" "));
    } else if (cmd === "done" && state.portScan) {
        state.ports = state.portScan;
        state.portScan = null;
    }
}

// Blob parameter: Live stores the program with the set.
function getvalueof() {
    return serializeProgram(program);
}

function setvalueof() {
    var stored = arrayfromargs(arguments);
    var loaded = parseProgram(stored);
    for (var i = 0; i < PARAM_FIELDS.length; i++) {   // fields already set by their parameter keep that value
        var f = PARAM_FIELDS[i];
        if (state.paramSeen[f]) loaded[f] = program[f];
    }
    state.legacy = isLegacyProgram(stored) ? parseProgram(stored) : null;
    program = loaded;
    if (state.ready) {
        sendEngineAll();
        pushLegacyProgram();
    }
    mgraphics.redraw();
}

/** A short note from the BOP map (refused import, fixed fields, export done) on the LCD's message row. */
function bopsay() {
    flashMessage(arrayfromargs(arguments).join(" "));
    wake();
}

function anything() {
}

// ================================================================== derived view state

/** Live's transport as one word: a RUN command still waiting for Live, else the observed state. */
function liveWord() {
    if (transport.pending) return transport.pending.cmd === "stop" ? "STOPPING" : "STARTING";
    return {playing: "PLAYING", paused: "PAUSED", stopped: "STOPPED", unknown: "WAITING"}[transportState(transport)];
}

// The lit step and how sure we are of it.
function currentStep() {
    // BOP: the step the BopPad last sent, whether or not Live plays
    if (state.source === BOP_SOURCE) return state.lastStep >= 0 ? {step: state.lastStep, sure: true} : {step: -1};
    if (appSeqActive(program, state.source) || state.source !== 0) {
        return state.lastStep >= 0 && transport.playing ? {step: state.lastStep, sure: true} : {step: -1};
    }
    var order = unitOrder(state.pattern, state.length);
    var slot = predictedSlot(transport);
    if (!order || slot < 0) return {step: -1, slot: slot};
    return {step: order[slot % order.length], index: slot % order.length, sure: false};
}

function shownOrder() {
    if (appSeqActive(program, state.source)) return patternOrder(state.pattern, state.length, program);
    return unitOrder(state.pattern, state.length);
}

function lcdView() {
    var t = now();
    return {
        page: state.page, pattern: state.pattern, length: state.length, factor: state.clock, source: state.source,
        tempo: state.tempo, state: transportState(transport), program: program, sel: state.sel,
        channel: state.channel, message: t - state.messageAt < MESSAGE_MS ? state.message : ""
    };
}

// ================================================================== drawing helpers (the rest are in draw.js)

// Hit rects are in design coordinates, so they only need rebuilding when the layout itself changes (see paint).
function hit(id, x, y, w, h, arg) {
    if (collectHits) hits.push({id: id, x: x, y: y, w: w, h: h, arg: arg});
}

// A rubber/plastic key with an optional lit colour. pressed shifts it down like a real cap.
function key(x, y, w, h, label, opts) {
    var g = gfx;
    var press = opts.pressed ? 1 : 0;
    setc([0, 0, 0, 0.55]);
    roundRect(x, y + 1.5, w, h, 3);
    g.fill();
    y += press;
    var lit = opts.lit || 0;
    var base = opts.color || C.amber;
    linear(x, y, x, y + h, [[0, mix(C.capTop, base, 0.85 * lit)], [1, mix(C.capBottom, base, 0.6 * lit)]]);
    roundRect(x, y, w, h, 3);
    g.fill();
    setc([1, 1, 1, press ? 0.04 : 0.10]);
    g.set_line_width(1);
    g.move_to(x + 3, y + 0.8);
    g.line_to(x + w - 3, y + 0.8);
    g.stroke();
    setc(opts.outline || [0, 0, 0, 0.6]);
    g.set_line_width(opts.outline ? 1.2 : 0.8);
    roundRect(x, y, w, h, 3);
    g.stroke();
    if (label) text(label, x + w / 2, y + h / 2 + 3, opts.size || 5.5, lit > 0.5 ? [0.08, 0.06, 0.05, 1] : C.engrave,
        "center", null, w - 2);
}

function pressed(id, now_) {
    return now_ - (state.pressAt[id] || -1e9) < PRESS_MS;
}

// ================================================================== static shell (cached)

// Everything that never changes: case, screws, engraved captions, LCD bezel, the strip divider.
function drawShell() {
    var g = gfx;
    linear(0, 0, 0, VH, [[0, C.shellTop], [1, C.shellBottom]]);
    roundRect(0.5, 0.5, VW - 1, VH - 1, 7);
    g.fill();
    setc(C.edge, 0.7);
    g.set_line_width(1);
    roundRect(0.5, 0.5, VW - 1, VH - 1, 7);
    g.stroke();
    setc([1, 1, 1, 0.06]);
    g.move_to(8, 1.5);
    g.line_to(VW - 8, 1.5);
    g.stroke();
    var screws = [[7, 7], [VW - 7, 7], [7, VH - 7], [VW - 7, VH - 7]];
    for (var i = 0; i < screws.length; i++) {
        radial(screws[i][0] - 1, screws[i][1] - 1, 0, 4, [[0, [0.45, 0.45, 0.48, 1]], [1, [0.14, 0.14, 0.15, 1]]]);
        circle(screws[i][0], screws[i][1], 3);
        g.fill();
        setc([0, 0, 0, 0.7]);
        g.move_to(screws[i][0] - 2, screws[i][1] + 1);
        g.line_to(screws[i][0] + 2, screws[i][1] - 1);
        g.stroke();
    }
    text("D-THING", 16, 20, 13, C.white, "left");
    text("SERENDIPITY · DFAM", 17, 31, 5.5, C.dim, "left");
    text("RUN", RUN_X, RUN_Y + 29, 6.5, C.white, "center");
    text("SHIFT = CONTINUE", 10, RUN_Y + 40, 5.5, C.dim, "left");
    var labels = ["MIDI TO", "CHANNEL", "CLOCK"];
    for (i = 0; i < labels.length; i++) text(labels[i], STATUS_X, STATUS_Y + i * 12, 5.5, C.dim, "left");
    var names = ["IN", "OUT", "CLK"];
    for (i = 0; i < names.length; i++) text(names[i], 23 + i * 30, STATUS_Y + 41, 5.5, C.engrave, "left");
    text("never a reply", 108, STATUS_Y + 41, 5.5, C.dim, "left", null, VW);
    setc(C.lcdBezel);
    roundRect(LCD_X - 4, LCD_Y - 4, LCD_W + 8, LCD_H + 8, 3);
    g.fill();
    for (i = 0; i < KNOBS.length; i++) {
        text(KNOBS[i].label, KNOBS[i].cx, KNOB_Y - 31, 5.8, C.engrave, "center", null, KNOB_LABEL_W);
    }
    setc([0, 0, 0, 0.5]);
    g.rectangle(STRIP_X - 8, 12, 1, VH - 24);
    g.fill();
    setc([1, 1, 1, 0.05]);
    g.rectangle(STRIP_X - 7, 12, 1, VH - 24);
    g.fill();
    text("BAR", STRIP_X, 82, 5.5, C.dim, "left");
    text("ASSUMED · UNIT CAN'T REPLY", STRIP_X + STRIP_W / 2, 127, 5.5, C.dim, "center", null, STRIP_W);
}

// The shell is drawn once into an offscreen image at 2x (or more when the device is zoomed), then blitted.
function paintShell(g) {
    if (typeof MGraphics === "undefined") return drawShell();
    var k = CACHE_SCALE * Math.max(1, Math.ceil(view.scale));
    if (!shell || shell.k !== k) {
        var mg = new MGraphics(Math.ceil(VW * k), Math.ceil(VH * k));
        mg.relative_coords = 0;
        mg.autofill = 0;
        mg.scale(k, k);
        gfx = mg;
        drawShell();
        gfx = mgraphics;
        shell = {k: k, image: new Image(mg)};
    }
    g.save();
    g.scale(1 / shell.k, 1 / shell.k);
    g.image_surface_draw(shell.image);
    g.restore();
}

// ================================================================== panel sections

function drawRun(t) {
    var g = gfx;
    var cx = RUN_X, cy = RUN_Y, r = 19;
    var lamp = lampState(transport);
    var press = pressed("run", t) ? 1 : 0;
    var beat = transport.songTime - Math.floor(transport.songTime);
    var pulse = lamp.lamp === "red" ? 0.85 + 0.15 * Math.max(0, 1 - beat * 3) : 0;
    if (lamp.lamp === "red") glow(cx, cy, r * 2.3, C.redGlow, pulse);
    if (lamp.lamp === "ember") glow(cx, cy, r * 1.7, C.ember, 0.6 + 0.2 * Math.sin(t / 600));
    var half = r - 4;                                                    // square cap, like the unit's RUN key
    setc([0, 0, 0, 0.85]);
    roundRect(cx - half - 3, cy - half - 3, (half + 3) * 2, (half + 3) * 2, 4);   // bezel
    g.fill();
    var lit = lamp.lamp === "red" ? [[1.0, 0.86, 0.62, 1], C.red, [0.62, 0.06, 0.02, 1]]
        : lamp.lamp === "ember" ? [[0.72, 0.20, 0.12, 1], [0.55, 0.10, 0.05, 1], [0.28, 0.04, 0.02, 1]]
        : [[0.52, 0.12, 0.08, 1], C.capRedDark, [0.20, 0.03, 0.02, 1]];
    var side = (half - press) * 2;
    radial(cx, cy + press, 1, half * 1.5, [[0, lit[0]], [0.45, lit[1]], [1, lit[2]]]);
    roundRect(cx - half + press, cy - half + press * 2, side, side, 3);
    g.fill();
    if (lamp.lamp === "pending") {
        setc(C.amber, 0.5 + 0.5 * Math.sin(t / 70));
        g.set_line_width(2);
        roundRect(cx - half - 2, cy - half - 2, (half + 2) * 2, (half + 2) * 2, 4);
        g.stroke();
    }
    hit("run", cx - r - 3, cy - r - 3, (r + 3) * 2, (r + 3) * 2);

    var x = TRANSPORT_X, w = TRANSPORT_W;
    var tone = PERF_STYLE[liveTone(transport)];
    text(liveWord(), x, 56, 9, lamp.lamp === "off" ? C.engrave : tone, "left", null, w);
    text(lamp.source === "commanded" ? "SENT · WAITING" : lamp.source === "observed" ? "LIVE · OBSERVED"
        : "NO TRANSPORT YET", x, 68, 5.5, C.dim, "left", null, w);
    if (transport.warning) text(transport.warning, x, 80, 5.5, C.amber, "left", null, w);
}

function drawStatus(t) {
    var y = STATUS_Y;
    var to = state.midiTo.text.replace(/^MIDI To:\s*/, "");
    text(to, STATUS_VALUE_X, y, 5.5, state.midiTo.ok ? C.green : C.amber, "left", null, STATUS_VALUE_W);
    text(state.channel + (state.channel > 7 ? " · unit: OMNI only" : " · unit 1-7/OMNI"), STATUS_VALUE_X, y + 12, 5.5,
        state.channel > 7 ? C.amber : C.white, "left", null, STATUS_VALUE_W);
    text("Live MIDI Sync (Prefs)", STATUS_VALUE_X, y + 24, 5.5, C.engrave, "left", null, STATUS_VALUE_W);
    var beat = transport.songTime - Math.floor(transport.songTime);
    var lights = [
        [C.green, Math.max(0, 1 - (t - state.inAt) / FLASH_MS)],
        [C.amber, Math.max(0, 1 - (t - state.outAt) / FLASH_MS)],
        [C.red, transport.playing ? Math.max(0.15, 1 - beat * 4) : 0]
    ];
    for (var i = 0; i < lights.length; i++) led(16 + i * 30, y + 38, 3.5, lights[i][0], lights[i][1]);
}

function drawLcd(t) {
    var g = gfx;
    var x = LCD_X, y = LCD_Y, w = LCD_W, h = LCD_H;
    setc([0, 0, 0, 0.85]);
    roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 2);
    g.fill();
    linear(x, y, x, y + h, [[0, C.lcdTop], [1, C.lcdBottom]]);
    roundRect(x, y, w, h, 2);
    g.fill();
    glow(x + w * 0.4, y + h * 0.45, w * 0.55, [0.55, 0.70, 1.0, 1], 0.35);
    var rows = lcdLines(lcdView());
    var cw = 13.6, ch = 18, ox = x + 9, oy = y + 6;
    for (var r = 0; r < 2; r++) {
        for (var c = 0; c < LCD_COLS; c++) {
            setc(C.lcdCell);
            g.rectangle(ox + c * cw, oy + r * (ch + 1), cw - 1.6, ch);
            g.fill();
            var chr = rows[r].charAt(c);
            if (chr !== " ") {
                text(chr, ox + c * cw + (cw - 1.6) / 2, oy + r * (ch + 1) + 13.5, 13, [0.05, 0.10, 0.45, 0.45], "center",
                    "Menlo Bold");
                text(chr, ox + c * cw + (cw - 1.6) / 2, oy + r * (ch + 1) + 13, 13, C.lcdText, "center", "Menlo Bold");
            }
        }
    }
}

function drawPageKeys(t) {
    var w = PAGE_W, h = PAGE_H;
    for (var i = 0; i < PAGES.length; i++) {
        var col = i % 3, row = Math.floor(i / 3);
        var x = PAGE_X + col * (w + 3), y = PAGE_Y + row * (h + PAGE_GAP);
        key(x, y, w, h, PAGE_LABELS[i], {lit: state.page === PAGES[i] ? 1 : 0, color: C.red,
            pressed: pressed("page" + i, t)});
        hit("page", x, y, w, h, i);
    }
    var sx = PAGE_X + 2 * (w + 3), sy = PAGE_Y + h + PAGE_GAP;
    key(sx, sy, w, h, program.seq ? "APP SEQ" : "UNIT SEQ", {lit: program.seq ? 1 : 0, color: C.green,
        pressed: pressed("seq", t)});
    hit("seq", sx, sy, w, h);
    var hint = state.page === "setup" ? "copy the unit's own settings" : state.page !== "play" ? "edits the APP sequencer"
        : state.source === BOP_SOURCE ? (program.seq ? "BopPad plays · APP SEQ paused" : "BopPad plays the steps")
        : program.seq ? "app sends step notes" : "unit runs its pattern";
    text(hint, PAGE_X, PAGE_Y + 2 * (h + PAGE_GAP) + 8, 5.5, C.dim, "left", null, 3 * w + 6);
}

// The shared SYNC/TRANSPORT strip: RUN lamp + BPM, SYNC BPM / SYNC RUN / RESYNC, bar.beat + step, unit state.
// SYNC BPM = the readout sets Live's tempo; SYNC RUN = RUN and the APP sequencer follow Live's transport;
// RESYNC = resend the three CCs and restart the unit on Live's next bar (at once, while stopped).
function drawStrip(t) {
    var x = STRIP_X, w = STRIP_W;
    var tone = liveTone(transport);
    var blink = tone === "pending" ? 0.5 + 0.5 * Math.sin(t / 70) : 1;
    led(x + 8, 24, 5, PERF_STYLE[tone], tone === "off" ? 0 : blink);
    var midi = isMidiClock(state.source);
    var bw = text(midi ? formatTempo(state.tempo) : "—", x + 20, 32, 17, midi ? (program.link ? C.white : C.engrave)
        : C.dim, "left", "Menlo Bold");
    text(midi ? "BPM" : "UNIT CLOCK", x + 24 + bw, 23, 5.5, C.engrave, "left", null, x + w - (x + 24 + bw));
    text(midi ? (program.link ? "SETS LIVE" : "LIVE'S") : "", x + 24 + bw, 33, 5.5, program.link ? C.green : C.dim, "left",
        null, x + w - (x + 24 + bw));
    if (midi) hit("tempo", x + 18, 12, w - 18, 24);

    var keys = [["link", "SYNC BPM", program.link, C.green], ["follow", "SYNC RUN", program.follow, C.green],
        ["realign", state.realignAt !== null ? "NEXT BAR" : "RESYNC", state.realignAt !== null, C.amber]];
    var kw = (w - 8) / 3;
    for (var i = 0; i < keys.length; i++) {
        var k = keys[i], kx = x + i * (kw + 4);
        key(kx, 42, kw, SYNC_KEY_H, k[1], {lit: k[2] ? 1 : 0, color: k[3], pressed: pressed(k[0], t)});
        hit(k[0], kx, 42, kw, SYNC_KEY_H);
    }

    text(transport.known ? barBeat(transport.songTime, state.sigNum, state.sigDen) : "-.-", x + 24, 83, 11,
        transport.playing ? C.white : C.engrave, "left", "Menlo Bold");
    var cur = currentStep();
    text("STEP " + (cur.step >= 0 ? cur.step + 1 : "–") + "/" + STEP_COUNT, x + w, 83, 9,
        cur.step < 0 ? C.dim : cur.sure ? C.red : C.warm, "right");

    var unit = unitState(transport, state.source);
    hollow(x, 94, w, 22, PERF_STYLE[unit.tone]);
    text("UNIT " + unit.word, x + w / 2, 109.5, 9, PERF_STYLE[unit.tone], "center", null, w - 8);

    key(x, 136, w, SYNC_KEY_H, state.perfOpen ? "PERF VIEW · OPEN" : "PERF VIEW", {lit: state.perfOpen, color: C.green,
        pressed: pressed("perf", t)});
    hit("perf", x, 136, w, SYNC_KEY_H);
}

/** RESYNC: the unit restarts on Live's next bar line while playing, or is stopped at once while Live is stopped. */
function startRealign() {
    send("resend");
    if (!song || state.source !== 0) return;   // MIDI Clock only; in BOP Live alone sends transport
    if (!transport.playing) { send("raw", MIDI_STOP); return; }
    var beat = Number(song.get("current_song_time")[0]);
    var barBeats = Number(song.get("signature_numerator")[0]) * 4 / Number(song.get("signature_denominator")[0]);
    state.realignAt = (Math.floor(beat / barBeats) + 1) * barBeats;
}

function checkRealign(beat) {
    if (state.realignAt === null) return;
    if (!transport.playing) state.realignAt = null;
    else if (beat >= state.realignAt) { send("raw", MIDI_STOP, MIDI_START); state.realignAt = null; }
}

function drawOrderStrip(t) {
    var x = ORDER_X, y = ORDER_Y, w = ORDER_W;
    if (state.page !== "play") return drawEditorBar(t, x, y);
    var conf = stepConfidence({seq: appSeqActive(program, state.source), source: state.source,
        state: transportState(transport)});
    var colour = conf === "SENT" ? C.green : conf === "PREDICTED" ? C.amber : C.dim;
    var bw = text(conf, x + w, y + 10, 5.6, colour, "right");
    var order = shownOrder();
    var cur = currentStep();
    if (!order) {
        var why = state.pattern === 5 ? "RANDOM: A NEW STEP EVERY BEAT — NOT PREDICTABLE"
            : program.seq ? "" : state.pattern === 4 ? "UNIT'S SHUFFLE ORDER LIVES IN THE UNIT (NEW ON EACH PICK)"
            : "UNIT PLAYS ITS SAVED CUSTOM ORDER (NOT READABLE)";
        text(why, x, y + 10, 5.6, C.engrave, "left", null, w - bw - 10);
        return;
    }
    var cell = Math.min(22, (w - bw - 14) / order.length);
    for (var i = 0; i < order.length; i++) {
        var cx = x + i * cell;
        var on = cur.index === i && transport.playing;
        if (on) glow(cx + cell / 2 - 1, y + 7, cell, C.red, cur.sure ? 0.8 : 0.45);
        setc(on ? (cur.sure ? C.red : [0.75, 0.2, 0.15, 1]) : [0.20, 0.20, 0.22, 1]);
        roundRect(cx, y, cell - 3, 14, 2);
        gfx.fill();
        text(String(order[i] + 1), cx + (cell - 3) / 2, y + 10.4, 6.4, on ? C.white : C.engrave, "center");
    }
}

function drawEditorBar(t, x, y) {
    var actions = state.page === "custom" ? [["UNDO", "undo"], ["CLEAR", "clear"], ["SAVE", "save"], ["RESTORE", "restore"]]
        : state.page === "timing" ? [["SWING", "swing"], ["RESET STEP", "zero"], ["CLEAR", "clear"], ["SAVE", "save"],
            ["RESTORE", "restore"]]
        : state.page === "repeat" ? [["RESET STEP", "zero"], ["CLEAR", "clear"], ["SAVE", "save"], ["RESTORE", "restore"]]
        : [["PPQN 24", "ppqn24"], ["PPQN 12", "ppqn12"], ["PPQN 6", "ppqn6"], ["CH -", "chdown"], ["CH +", "chup"],
            ["RESEND CCs", "resend"]];
    var kx = x;
    for (var i = 0; i < actions.length; i++) {
        var kw = actions[i][0].length * 5.4 + 12;
        var lit = actions[i][1] === "swing" ? program.swing : actions[i][1] === "ppqn" + program.ppqn ? 1 : 0;
        key(kx, y, kw, EDIT_KEY_H, actions[i][0], {lit: lit, color: C.red, pressed: pressed("act" + i, t)});
        hit("action", kx, y, kw, EDIT_KEY_H, {name: actions[i][1], i: i});
        kx += kw + 4;
    }
    kx += 4;
    key(kx, y, 48, EDIT_KEY_H, "RETURN", {pressed: pressed("return", t)});
    hit("page", kx, y, 48, EDIT_KEY_H, 0);
}

function stepInPattern(s) {
    if (state.pattern === CUSTOM_PATTERN && program.seq) return program.custom.indexOf(s) >= 0;
    return s < state.length;
}

function drawSteps(t) {
    var g = gfx;
    var cur = currentStep();
    for (var s = 0; s < STEP_COUNT; s++) {
        var x = STEP_X + s * STEP_W, bx = x + 5, by = STEP_Y + 7, bw = STEP_W - 10, bh = 32;
        var flash = Math.max(0, 1 - (t - state.flashAt[s]) / FLASH_MS);
        var playing = cur.step === s;
        var heat = playing ? (cur.sure ? 1 : 0.62) : flash;
        var sel = state.page !== "play" && state.page !== "setup" && state.sel === s;
        var press = pressed("step" + s, t) ? 1 : 0;
        var inPattern = stepInPattern(s);
        text(String(s + 1), bx + bw / 2, STEP_Y + 4, 9, inPattern || heat > 0 ? C.white : C.dim, "center");
        drawStepCap(bx + bw / 2, by + bh / 2 + 3, heat, inPattern, press, sel);
        if (program.repeat[s] > 1) {
            setc(C.violet);
            roundRect(bx + bw - 12, by - 5, 18, 11, 5);
            g.fill();
            text("×" + program.repeat[s], bx + bw - 3, by + 3.5, 5.5, [0.1, 0.05, 0.2, 1], "center");
        }
        if (playing && program.seq && state.repeatRun > 1) {
            text("REP " + state.repeatRun, bx + bw / 2 - 6, by - 4, 5.5, C.violet, "center");
        }
        hit("step", bx, by, bw, bh, s);
        drawUnderStep(s, x, STEP_Y + 43, STEP_W);
    }
}

// A round red cap: matte when idle, dimmed outside the pattern, backlit while it is the playing/flashed step.
function drawStepCap(cx, cy, heat, inPattern, press, sel) {
    var g = gfx;
    var r = 12;
    if (heat > 0) glow(cx, cy, r * 2.4, C.redGlow, heat * 0.8);
    setc([0, 0, 0, 0.6]);
    circle(cx, cy + 1.5, r + 1);
    g.fill();
    var base = inPattern ? C.capRed : mix(C.capRed, C.capRedDark, 0.7);
    var top = heat > 0 ? mix(mix(base, C.white, 0.25), [1.0, 0.86, 0.62, 1], heat) : mix(base, C.white, 0.18);
    var mid = heat > 0 ? mix(base, C.red, heat) : base;
    radial(cx - 3, cy - 4 + press, 1, r * 1.5, [[0, top], [0.55, mid], [1, mix(base, [0, 0, 0, 1], 0.5)]]);
    circle(cx, cy + press, r - press * 0.5);
    g.fill();
    if (sel) {
        setc(C.amber);
        g.set_line_width(1.4);
        circle(cx, cy + press, r + 2.5);
        g.stroke();
    }
}

// The editor lane under each step: microtiming marker, repeat pips, or the step's note.
function drawUnderStep(s, x, y, w) {
    var g = gfx;
    var cx = x + w / 2;
    var page = state.page;
    if (page === "timing" || page === "play") {
        var half = (w - 14) / 2;
        var swingShift = program.swing && s % 2 === 1 ? MICRO_UNITS * SWING_BEATS : 0;
        var lane = page === "timing" ? 12 : 5;
        setc([0, 0, 0, 0.45]);
        roundRect(cx - half - 2, y, half * 2 + 4, lane, 2);
        g.fill();
        setc(C.dim);
        g.rectangle(cx - 0.5, y + 1, 1, lane - 2);
        g.fill();
        var m = program.micro[s];
        var colour = m > 0 ? C.amber : m < 0 ? C.cyan : C.engrave;
        if (swingShift && page === "timing") {
            setc(C.violet, 0.35);
            var sw = half * Math.min(1, swingShift / MICRO_MAX);
            g.rectangle(cx, y + lane - 4, sw, 3);
            g.fill();
        }
        if (m !== 0) {
            setc(colour, 0.55);
            g.rectangle(Math.min(cx, cx + half * m / MICRO_MAX), y + 2, Math.abs(half * m / MICRO_MAX), lane - 4);
            g.fill();
        }
        setc(colour);
        g.rectangle(cx + half * m / MICRO_MAX - 1.5, y + 1, 3, lane - 2);
        g.fill();
        if (page === "timing") {
            text(signed(m), cx, y + lane + 9, 6, colour, "center");
            hit("micro", cx - half - 2, y, half * 2 + 4, lane + 12, s);
        }
    }
    if (page === "repeat") {
        for (var k = 0; k < REPEAT_MAX; k++) {
            var px = cx - 17.5 + k * 5;
            setc(k < program.repeat[s] ? C.violet : [0.2, 0.2, 0.22, 1]);
            roundRect(px, y + 2, 4, 9, 1.5);
            g.fill();
        }
        text("×" + program.repeat[s], cx, y + 21, 6, C.violet, "center");
        hit("repeat", cx - 20, y, 40, 22, s);
    }
    if (page === "custom") {
        var uses = program.custom.filter(function (v) { return v === s; }).length;
        text(uses ? "×" + uses + " used" : "—", cx, y + 10, 5.5, uses ? C.cyan : C.dim, "center", null, w - 4);
    }
    if (page === "setup") {
        var pitch = STEP_PITCHES[s];
        text(noteInfo(pitch).name + " · " + pitch, cx, y + 10, 5.5, C.dim, "center", null, w - 4);
    }
}

// The mode switch: EXT | MIDI | INT mirror the unit's Clock switch, BOP hands the steps to the BopPad. In BOP the heading
// becomes a key that reopens the AVO BOP editor window (closing that window changes nothing that plays).
function drawSourceSwitch(t) {
    var g = gfx;
    var x = SWITCH_X, y = SWITCH_Y, w = SWITCH_W;
    var bop = state.source === BOP_SOURCE;
    if (bop) {
        text("MODE · BOP", x, y + 6, 5.5, C.cyan, "left", null, BOP_KEY_X - x - 4);
        key(BOP_KEY_X, y - 3, BOP_KEY_W, BOP_KEY_H, "OPEN BOP EDITOR", {lit: 1, color: C.cyan,
            pressed: pressed("bopeditor", t)});
        hit("bopeditor", BOP_KEY_X, y - 3, BOP_KEY_W, BOP_KEY_H);
    } else {
        text("CLOCK SWITCH · match the unit", x, y + 6, 5.5, C.dim, "left", null, w);
    }
    for (var pos = 0; pos < SWITCH_ORDER.length; pos++) {
        var i = SWITCH_ORDER[pos], px = x + 14 + pos * SWITCH_STEP;
        led(px - 7, y + 17, 3.5, i === 0 ? C.green : i === BOP_SOURCE ? C.cyan : C.amber, state.source === i ? 1 : 0);
        text(SWITCH_LABELS[i], px, y + 20.5, 5.5, state.source === i ? C.white : C.engrave, "left", null,
            SWITCH_STEP - 10);
        hit("source", px - 12, y + 9, SWITCH_STEP, 16, i);
    }
    setc([0, 0, 0, 0.6]);
    roundRect(x + 4, y + 26, w - 8, 6, 3);
    g.fill();
    var lever = x + 14 + SWITCH_ORDER.indexOf(state.source) * SWITCH_STEP + 10;
    linear(lever - 8, 0, lever + 8, 0, [[0, [0.55, 0.55, 0.58, 1]], [1, [0.25, 0.25, 0.27, 1]]]);
    roundRect(lever - 8, y + 24, 16, 10, 2);
    g.fill();
}

function knobAngle(i, count) {
    return (0.75 + 1.5 * i / (count - 1)) * Math.PI;   // 7:30 -> 4:30 o'clock
}

function drawKnob(k, value, t) {
    var g = gfx;
    var cx = k.cx, cy = KNOB_Y;
    var ccOff = !isMidiClock(state.source);
    var ignored = k.id === "length" && state.pattern === CUSTOM_PATTERN && !program.seq;
    text("CC" + k.cc + (ccOff ? " OFF" : ""), cx, cy - 22.5, 5.5, ccOff ? C.amber : C.dim, "center");
    for (var i = 0; i < k.count; i++) {
        var a = knobAngle(i, k.count);
        var px = cx + Math.cos(a) * (KNOB_R + 5), py = cy + Math.sin(a) * (KNOB_R + 5);
        if (i === value) glow(px, py, 6, k.color, 0.9);
        setc(i === value ? k.color : [0.36, 0.36, 0.39, 1]);
        circle(px, py, i === value ? 2.2 : 1.5);
        g.fill();
    }
    setc([0, 0, 0, 0.6]);
    circle(cx, cy + 1.5, KNOB_R);
    g.fill();
    radial(cx - 4, cy - 5, 1, KNOB_R * 1.4, [[0, [0.26, 0.26, 0.27, 1]], [0.6, [0.08, 0.08, 0.085, 1]],
        [1, [0.02, 0.02, 0.02, 1]]]);
    circle(cx, cy, KNOB_R);
    g.fill();
    setc([1, 1, 1, 0.07]);
    g.set_line_width(1);
    circle(cx, cy, KNOB_R - 3);
    g.stroke();
    var a0 = knobAngle(value, k.count);
    setc(ignored ? C.dim : k.color);
    g.set_line_width(2);
    g.set_line_cap("round");
    g.move_to(cx + Math.cos(a0) * 4, cy + Math.sin(a0) * 4);
    g.line_to(cx + Math.cos(a0) * (KNOB_R - 3), cy + Math.sin(a0) * (KNOB_R - 3));
    g.stroke();
    var label = k.id === "length" ? (ignored ? "CUSTOM" : String(value + 1)) : k.id === "pattern" ? PATTERN_SHORT[value]
        : CLOCK_LABELS[value];
    text(label, cx, cy + KNOB_R + 14, 7, ignored ? C.dim : k.color, "center", null, KNOB_LABEL_W + 8);
    // Tall enough to take the CC tag above and the value below, so the wheel works on the readout too.
    hit("knob", cx - KNOB_R - 6, cy - KNOB_R - 12, KNOB_R * 2 + 12, KNOB_R * 2 + 32, k);
}

function drawClockInfo(t) {
    var x = CLOCK_INFO_X, y = 132, w = CLOCK_INFO_W;
    if (isMidiClock(state.source)) {
        var rate = formatTempo(state.tempo * unitStepsPerBeat(state.clock, program.ppqn));
        text("CLOCK " + CLOCK_LABELS[state.clock] + " → " + rate + " steps/min", x, y, 5.5, C.violet, "left", null, w);
        hit("knob", x, y - 8, w, 11, KNOBS[2]);   // wheel / drag here works the CLOCK knob
    } else {
        text("UNIT CLOCK: " + (state.source === 1 ? "TRIGGER IN" : "TEMPO KNOB"), x, y, 5.5, C.engrave, "left", null, w);
    }
    text(isMidiClock(state.source) ? "PPQN: unit " + program.ppqn + " (SETUP) · Live 24" : "not visible over MIDI", x, y + 13,
        5.5, C.dim, "left", null, w);
}

/** Greys the whole panel while the unit can't be reached; drawing only, so every control still works. */
function drawOffline() {
    var status = connectionStatus(state.ports, state.routeName);
    if (!status.known || status.ok) return;
    var g = gfx;
    setc(OFFLINE_DIM);
    roundRect(0.5, 0.5, VW - 1, VH - 1, 7);
    g.fill();
    var label = "NOT CONNECTED  ·  " + status.reason;
    g.select_font_face("Arial Bold");
    g.set_font_size(Math.max(MIN_TEXT, 5.5 + FONT_BUMP));
    var w = g.text_measure(label)[0] + 16;
    setc([0, 0, 0, 0.75]);
    roundRect(OFFLINE_LABEL_X - w / 2, OFFLINE_LABEL_Y - 10, w, 14, 7);
    g.fill();
    text(label, OFFLINE_LABEL_X, OFFLINE_LABEL_Y, 5.5, C.amber, "center");
}

// ================================================================== paint

// Hit rects depend only on what is laid out: the page and the clock source (the tempo readout).
function layoutKey() {
    return state.page + "|" + state.source;
}

function paint() {
    var g = mgraphics;
    var t = now();
    var size = g.size;
    view.scale = Math.min(size[0] / VW, size[1] / VH);
    view.ox = (size[0] - VW * view.scale) / 2;
    view.oy = (size[1] - VH * view.scale) / 2;
    collectHits = layoutKey() !== state.hitsKey;
    if (collectHits) {
        hits = [];
        state.hitsKey = layoutKey();
    }
    g.save();
    g.translate(view.ox, view.oy);
    g.scale(view.scale, view.scale);
    paintShell(g);
    drawRun(t);
    drawStatus(t);
    drawLcd(t);
    drawPageKeys(t);
    drawStrip(t);
    drawOrderStrip(t);
    drawSteps(t);
    drawSourceSwitch(t);
    for (var i = 0; i < KNOBS.length; i++) drawKnob(KNOBS[i], knobValue(KNOBS[i]), t);
    drawClockInfo(t);
    drawOffline();
    g.restore();
    collectHits = false;
}

// ================================================================== input

function findHit(x, y) {
    var vx = (x - view.ox) / view.scale, vy = (y - view.oy) / view.scale;
    for (var i = hits.length - 1; i >= 0; i--) {
        var h = hits[i];
        if (vx >= h.x && vx <= h.x + h.w && vy >= h.y && vy <= h.y + h.h) return {hit: h, x: vx, y: vy};
    }
    return null;
}

function knobValue(k) {
    return k.id === "length" ? state.length - 1 : state[k.id];
}

function setKnob(k, value) {
    value = clamp(value, 0, k.count - 1);
    if (value !== knobValue(k)) send(k.id, value);
}

function pressRun(shift) {
    if (!song || !program.follow) return;
    var cmd = transport.playing ? "stop" : shift ? "continue" : "start";
    commandTransport(transport, cmd, now());
    song.call(cmd === "stop" ? "stop_playing" : cmd === "continue" ? "continue_playing" : "start_playing");
}

// PERF VIEW: click opens the window (or brings it to the front); Shift/Alt-click or its CLOSE key closes it.
function pressPerf(close) {
    if (close) send("perfview", 0);
    else if (state.perfOpen) openPerf();
    else send("perfview", 1);
}

function pressStep(s) {
    if (state.page === "custom") {
        customAppend(program, s);
        programChanged();
    } else if (state.page === "timing" || state.page === "repeat") {
        state.sel = s;
        if (state.page === "repeat") {
            setRepeat(program, s, program.repeat[s] % REPEAT_MAX + 1);
            programChanged();
        }
    } else {
        send("note", STEP_PITCHES[s]);
    }
}

function runAction(name) {
    var kind = EDIT_PAGE_KIND[state.page];
    if (name === "undo") customBackspace(program);
    else if (name === "swing") {
        toggleProgramParam("swing");
        return;
    }
    else if (name === "zero" && state.page === "timing") setMicro(program, state.sel, 0);
    else if (name === "zero") setRepeat(program, state.sel, 1);
    else if (name === "clear" || name === "save" || name === "restore") {
        editAction(program, kind, name);
        flashMessage((name === "save" ? "SAVED " : name === "restore" ? "RESTORED " : "CLEARED ") + kind.toUpperCase());
    } else if (name.indexOf("ppqn") === 0) program.ppqn = Number(name.slice(4));
    else if (name === "chdown" || name === "chup") {
        send("channel", clamp(state.channel + (name === "chup" ? 1 : -1), 1, 16));
        return;
    } else if (name === "resend") {
        send("resend");
        return;
    }
    programChanged();
}

function onclick(x, y, button, cmd, shift, capslock, option, ctrl) {
    var found = findHit(x, y);
    drag = null;
    if (!found) return;
    var h = found.hit, t = now();
    if (h.id === "run") {
        state.pressAt.run = t;
        pressRun(shift || option);
    } else if (h.id === "step") {
        state.pressAt["step" + h.arg] = t;
        if (state.page === "timing") drag = {id: "micro", step: h.arg, x: x, start: program.micro[h.arg]};
        if (option && state.page === "timing") setMicro(program, h.arg, 0);
        pressStep(h.arg);
    } else if (h.id === "micro") {
        state.sel = h.arg;
        drag = {id: "micro", step: h.arg, x: x, start: program.micro[h.arg]};
    } else if (h.id === "repeat") {
        state.sel = h.arg;
        setRepeat(program, h.arg, Math.floor((found.x - (STEP_X + h.arg * STEP_W + STEP_W / 2 - 17.5)) / 5) + 1);
        programChanged();
    } else if (h.id === "knob") {
        drag = {id: "knob", knob: h.arg, y: y, start: knobValue(h.arg)};
    } else if (h.id === "tempo") {
        drag = {id: "tempo", y: y, start: Math.round(state.tempo)};
    } else if (h.id === "page") {
        state.pressAt["page" + h.arg] = t;
        state.pressAt["return"] = t;
        state.page = PAGES[h.arg];
    } else if (h.id === "link" || h.id === "follow") {
        state.pressAt[h.id] = t;
        toggleProgramParam(h.id);
    } else if (h.id === "realign") {
        state.pressAt.realign = t;
        startRealign();
    } else if (h.id === "perf") {
        state.pressAt.perf = t;
        pressPerf(shift || option);
    } else if (h.id === "seq") {
        state.pressAt.seq = t;
        toggleProgramParam("seq");
    } else if (h.id === "source") {
        send("source", h.arg);
        if (h.arg === BOP_SOURCE) send("bopeditor");   // clicking BOP opens the AVO BOP editor window at once
    } else if (h.id === "bopeditor") {
        state.pressAt.bopeditor = t;
        send("bopeditor");
    } else if (h.id === "action") {
        state.pressAt["act" + h.arg.i] = t;
        runAction(h.arg.name);
    }
    wake();
}
onclick.local = 1;

function ondrag(x, y, button, cmd, shift, capslock, option, ctrl) {
    if (!drag) return;
    if (!button) {
        if (drag.id === "micro") programChanged();
        drag = null;
        return;
    }
    if (drag.id === "knob") {
        setKnob(drag.knob, drag.start + Math.round((drag.y - y) / (KNOB_DRAG_PX * view.scale)));
    } else if (drag.id === "tempo") {
        setTempo(drag.start + Math.round((drag.y - y) / (TEMPO_DRAG_PX * view.scale)));
    } else if (drag.id === "micro") {
        setMicro(program, drag.step, drag.start + Math.round((x - drag.x) / view.scale * (shift ? 0.25 : 1)));
        state.sel = drag.step;
    }
    mgraphics.redraw();
}
ondrag.local = 1;

function ondblclick(x, y, button, cmd, shift, capslock, option, ctrl) {
    var found = findHit(x, y);
    if (!found) return;
    var h = found.hit;
    if ((h.id === "micro" || h.id === "step") && state.page === "timing") setMicro(program, h.arg, 0);
    else if ((h.id === "repeat" || h.id === "step") && state.page === "repeat") setRepeat(program, h.arg, 1);
    else return;
    programChanged();
    mgraphics.redraw();
}
ondblclick.local = 1;

function onwheel(x, y, wheelX, wheelY, cmd, shift, capslock, option, ctrl) {
    var found = findHit(x, y);
    if (!found || wheelY === 0) return;
    var h = found.hit, dir = wheelY > 0 ? 1 : -1;
    if (h.id === "knob") setKnob(h.arg, knobValue(h.arg) + dir);
    else if (h.id === "tempo") setTempo(Math.round(state.tempo) + dir * (shift ? 10 : 1));
    else if (h.id === "micro" || (h.id === "step" && state.page === "timing")) {
        setMicro(program, h.arg, program.micro[h.arg] + dir * (shift ? 5 : 1));
        state.sel = h.arg;
        programChanged();
    } else if (h.id === "repeat" || (h.id === "step" && state.page === "repeat")) {
        setRepeat(program, h.arg, program.repeat[h.arg] + dir);
        state.sel = h.arg;
        programChanged();
    } else if (h.id === "source") {   // steps along the panel order; never opens the editor window
        var pos = clamp(SWITCH_ORDER.indexOf(state.source) - dir, 0, SWITCH_ORDER.length - 1);
        send("source", SWITCH_ORDER[pos]);
    }
    mgraphics.redraw();
}
onwheel.local = 1;

// A new box size: hits stay valid (design coordinates), the shell cache is redrawn at the new resolution.
function onresize() {
    shell = null;
    state.hitsKey = null;
    mgraphics.redraw();
}
onresize.local = 1;
