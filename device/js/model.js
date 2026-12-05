// model.js — the D-Thing's documented rules and this device's state, shared by the panel (jsui) and the APP sequencer
// (js). Pure functions only, no Max or Live calls, so tests/test_model.js runs it in node. build_device.py prepends this
// file to panel.js and engine.js. ES5 throughout: Max's [js]/[jsui] engine predates let/const and arrow functions.
// Sources: docs/CAPABILITIES.md (what is documented, what is assumed).

var STEP_COUNT = 8;
var STEP_PITCHES = [60, 62, 64, 65, 67, 69, 70, 71];            // docs: any C = step 1, D, E, F, G, A, B♭, B = step 8
var PITCH_CLASS_STEPS = [0, -1, 1, -1, 2, 3, -1, 4, -1, 5, 6, 7]; // -1: docs "next step"; fw 1.9 table: ignored
var NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "Bb", "B"];
// CC17/CC18 options in CC band order (firmware 1.9: band = value >> 4; band 7 is ignored by both, so it isn't offered).
var PATTERN_NAMES = ["NORMAL", "REVERSE", "BOUNCE", "ODDS & EVENS", "SHUFFLE", "RANDOM", "CUSTOM"];
var PATTERN_SHORT = ["NORM", "REV", "BOUNCE", "ODD/EVN", "SHUFFLE", "RANDOM", "CUSTOM"];
var CUSTOM_PATTERN = 6;                                       // the unit ignores CC16 (length) while Custom plays
var CLOCK_FACTORS = [[1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1]]; // [multiply, divide], slow -> fast
var CLOCK_LABELS = ["÷4", "÷3", "÷2", "×1", "×2", "×3", "×4"];
var CLOCK_LCD = ["/4", "/3", "/2", "x1", "x2", "x3", "x4"];
var CLOCK_NORMAL = 3;
var SOURCES = ["MIDI", "EXT", "INT", "BOP"];                  // operating mode; same order as the SWITCH tab (saved index)
var BOP_SOURCE = 3;                                           // BopPad plays the unit (AVO BOP engine); unit switch on MIDI
var SWITCH_ORDER = [1, 0, 2, 3];                              // panel order: EXTERNAL | MIDI | INTERNAL | BOP
var PPQN_OPTIONS = [24, 12, 6];                               // the unit's System Configuration choices
var LIVE_PPQN = 24;                                           // Live's MIDI Sync always sends 24 clocks per beat
var CC_NUMBERS = [16, 17, 18];                                // length, pattern type, clock multiplier
var MICRO_UNITS = 180;                                        // microtiming unit: 1/180 beat
var MICRO_MAX = 60;                                           // ±1/3 beat
var SWING_BEATS = 1 / 3;                                      // swing delays every second step by 1/3 beat
var REPEAT_MAX = 8;
var CUSTOM_MAX = 16;
var GRID_PER_BEAT = 12;                                       // APP sequencer metro grid (40 ticks)
var PENDING_TIMEOUT_MS = 800;                                 // a RUN command Live hasn't confirmed by then failed
var PROGRAM_VERSION = 3;           // 3: seq/swing/link/follow belong to Live parameters; 2 added link + follow; 1 loads
// Program fields that are Live parameters from version 3 on (automatable, mappable). The blob keeps a copy for the
// APP sequencer; on load the parameter wins, and an older set's blob values are pushed into the new parameters.
var PARAM_FIELDS = ["seq", "swing", "link", "follow"];
var LCD_COLS = 20;

function range(n) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(i);
    return out;
}

function fill(n, value) {
    var out = [];
    for (var i = 0; i < n; i++) out.push(value);
    return out;
}

function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
}

function toInt(v, fallback) {
    var n = Math.round(Number(v));
    return isFinite(n) ? n : fallback;
}

// ------------------------------------------------------------------ program (the device's own stored settings)

/**
 * The settings only this device knows: APP sequencer edits and the unit's PPQN as the user reports it.
 * @return a fresh program
 */
function defaultProgram() {
    return {
        seq: 0,                 // 0 = UNIT runs its own sequencer, 1 = APP sends step notes
        link: 1,                // SYNC BPM: the tempo readout sets Live's tempo
        follow: 1,              // SYNC RUN: RUN and the APP sequencer follow Live's transport
        swing: 0,
        ppqn: 24,
        micro: fill(STEP_COUNT, 0),
        repeat: fill(STEP_COUNT, 1),
        custom: range(STEP_COUNT),
        shuffle: range(STEP_COUNT),
        saved: {micro: fill(STEP_COUNT, 0), repeat: fill(STEP_COUNT, 1), custom: range(STEP_COUNT)}
    };
}

function padList(list, n, pad) {
    var out = list.slice(0, n);
    while (out.length < n) out.push(pad);
    return out;
}

/**
 * Flattens a program into numbers for the jsui's Blob parameter (Live stores it with the set).
 * @param p  the program
 * @return a flat number list, version first
 */
function serializeProgram(p) {
    var out = [PROGRAM_VERSION, p.seq, p.swing, p.ppqn, p.link, p.follow];
    out = out.concat(p.micro, p.repeat, [p.custom.length], padList(p.custom, CUSTOM_MAX, -1), p.shuffle);
    out = out.concat(p.saved.micro, p.saved.repeat, [p.saved.custom.length], padList(p.saved.custom, CUSTOM_MAX, -1));
    return out;
}

function isPermutation(list) {
    var seen = fill(STEP_COUNT, false);
    for (var i = 0; i < list.length; i++) {
        if (list[i] < 0 || list[i] >= STEP_COUNT || seen[list[i]]) return false;
        seen[list[i]] = true;
    }
    return list.length === STEP_COUNT;
}

/**
 * True for a usable program stored before version 3, whose seq/swing/link/follow have no Live parameters yet.
 * @param list  numbers from a stored Blob
 */
function isLegacyProgram(list) {
    var v = [].concat(list || []);
    var version = toInt(v[0], 0);
    return (version === 1 || version === 2) && v.length === programHeadLength(version) + PROGRAM_BODY;
}

// Blob layout: a head (version + flags) and a body of step lists (see serializeProgram).
var PROGRAM_BODY = 8 + 8 + 1 + CUSTOM_MAX + 8 + 8 + 8 + 1 + CUSTOM_MAX;

function programHeadLength(version) {
    return version === PROGRAM_VERSION || version === 2 ? 6 : version === 1 ? 4 : -1;
}

/**
 * Reads a stored program back, clamping every field; anything malformed yields the default program.
 * @param list  numbers from serializeProgram (possibly from an older or damaged set)
 * @return a program
 */
function parseProgram(list) {
    var p = defaultProgram();
    var v = [].concat(list || []).map(function (x) { return toInt(x, 0); });
    var head = programHeadLength(v[0]);
    if (head < 0 || v.length !== head + PROGRAM_BODY) return p;
    var i = 1;
    function take(n) {
        var out = v.slice(i, i + n);
        i += n;
        return out;
    }
    function steps(list, len) {
        return list.slice(0, clamp(len, 0, CUSTOM_MAX)).map(function (s) { return clamp(s, 0, STEP_COUNT - 1); });
    }
    p.seq = take(1)[0] ? 1 : 0;
    p.swing = take(1)[0] ? 1 : 0;
    var ppqn = take(1)[0];
    p.ppqn = PPQN_OPTIONS.indexOf(ppqn) >= 0 ? ppqn : 24;
    if (head === 6) {
        p.link = take(1)[0] ? 1 : 0;
        p.follow = take(1)[0] ? 1 : 0;
    }
    p.micro = take(8).map(function (m) { return clamp(m, -MICRO_MAX, MICRO_MAX); });
    p.repeat = take(8).map(function (r) { return clamp(r, 1, REPEAT_MAX); });
    var customLen = take(1)[0];
    p.custom = steps(take(CUSTOM_MAX), customLen);
    var shuffle = take(8);
    p.shuffle = isPermutation(shuffle) ? shuffle : range(STEP_COUNT);
    p.saved.micro = take(8).map(function (m) { return clamp(m, -MICRO_MAX, MICRO_MAX); });
    p.saved.repeat = take(8).map(function (r) { return clamp(r, 1, REPEAT_MAX); });
    var savedLen = take(1)[0];
    p.saved.custom = steps(take(CUSTOM_MAX), savedLen);
    return p;
}

// ------------------------------------------------------------------ editors (Set / Clear / Save / Restore)

function setMicro(p, step, value) {
    p.micro[step] = clamp(toInt(value, 0), -MICRO_MAX, MICRO_MAX);
}

function setRepeat(p, step, value) {
    p.repeat[step] = clamp(toInt(value, 1), 1, REPEAT_MAX);
}

function customAppend(p, step) {
    if (p.custom.length < CUSTOM_MAX) p.custom.push(clamp(step, 0, STEP_COUNT - 1));
}

function customBackspace(p) {
    p.custom.pop();
}

var EDIT_KINDS = {micro: 0, repeat: 1, custom: 2};
var EDIT_DEFAULTS = {
    micro: function () { return fill(STEP_COUNT, 0); },
    repeat: function () { return fill(STEP_COUNT, 1); },
    custom: function () { return []; }
};

/**
 * The hardware submenu actions for one editor, applied to the APP program.
 * @param p     the program
 * @param kind  "micro" | "repeat" | "custom"
 * @param action "clear" | "save" | "restore"
 */
function editAction(p, kind, action) {
    if (!(kind in EDIT_KINDS)) return;
    if (action === "clear") p[kind] = EDIT_DEFAULTS[kind]();
    else if (action === "save") p.saved[kind] = p[kind].slice();
    else if (action === "restore") p[kind] = p.saved[kind].slice();
}

/**
 * A new Shuffle permutation (the unit makes a new one each time Shuffle is selected).
 * @param rng  () -> [0,1)
 * @return a permutation of 0..7
 */
function shufflePermutation(rng) {
    var out = range(STEP_COUNT);
    for (var i = out.length - 1; i > 0; i--) {
        var j = Math.floor(rng() * (i + 1));
        var t = out[i];
        out[i] = out[j];
        out[j] = t;
    }
    return out;
}

// ------------------------------------------------------------------ CC mapping

/**
 * The CC value for an option: the unit reads value >> 4, so option n is sent as n × 16 (firmware 1.9, see
 * docs/CAPABILITIES.md; option order = PATTERN_NAMES / CLOCK_FACTORS, length option 0 = 1 step).
 * @param option  the option index
 * @return the 7-bit CC value
 */
function ccValue(option) {
    return clamp(toInt(option, 0), 0, 7) * 16;
}

/**
 * Which option a received CC16-18 value selects on the unit (for clips that send these CCs themselves).
 * @param row    0 = CC16 length, 1 = CC17 pattern, 2 = CC18 clock
 * @param value  0..127
 * @return the option index, or -1 when the unit ignores it (band 7 of CC17/CC18)
 */
function optionForCc(row, value) {
    var band = clamp(value, 0, 127) >> 4;
    return row > 0 && band === 7 ? -1 : band;
}

// ------------------------------------------------------------------ step order

function lengthSteps(length) {
    return range(clamp(toInt(length, 8), 1, STEP_COUNT));
}

/**
 * One cycle of the step order for a pattern (step indices 0..7).
 * Bounce turns at the ends without repeating them, an assumption: the docs only say "forward, then back".
 * @param pattern  0..6 (PATTERN_NAMES)
 * @param length   1..8; Custom ignores it (docs: up to 16 custom steps)
 * @param p        the program (custom sequence, shuffle permutation)
 * @return the order, or null when it can't be known in advance (Random)
 */
function patternOrder(pattern, length, p) {
    var fwd = lengthSteps(length);
    var n = fwd.length;
    switch (pattern) {
        case 0: return fwd;
        case 1: return fwd.slice().reverse();
        case 2: return fwd.concat(fwd.slice(1, n - 1).reverse());
        case 3:
            return fwd.filter(function (s) { return s % 2 === 0; }).concat(fwd.filter(function (s) { return s % 2; }));
        case 4: return p.shuffle.filter(function (s) { return s < n; });
        case 6: return p.custom.length ? p.custom.slice() : fwd;
        default: return null;           // Random: a fresh step every beat
    }
}

/**
 * The step order the UNIT plays, as far as it can be known from outside: its Shuffle permutation and saved Custom
 * sequence live only in the unit, and Random is random.
 * @return the order, or null when it can't be predicted
 */
function unitOrder(pattern, length) {
    return pattern <= 3 ? patternOrder(pattern, length, null) : null;
}

// ------------------------------------------------------------------ APP sequencer cursor

function createCursor() {
    return {pos: -1, left: 0, step: -1, slot: 0};
}

/**
 * Beat offset of a slot: microtiming of its step plus swing on every second slot.
 * @return offset in beats (positive = late)
 */
function offsetBeats(p, step, slot) {
    return p.micro[step] / MICRO_UNITS + (p.swing && slot % 2 === 1 ? SWING_BEATS : 0);
}

/**
 * Advances the APP sequencer one clock step: repeats (Multistep) first, then the next step of the pattern.
 * @param cursor   createCursor() state, mutated
 * @param p        the program
 * @param pattern  0..6
 * @param length   1..8
 * @param rng      () -> [0,1), for Random
 * @return {step, slot, offset (beats), repeatIndex (0 = first play of this step)}
 */
function advanceCursor(cursor, p, pattern, length, rng) {
    var repeatIndex;
    if (cursor.left > 0 && cursor.step >= 0) {
        cursor.left--;
        repeatIndex = p.repeat[cursor.step] - 1 - cursor.left;
    } else {
        var order = patternOrder(pattern, length, p);
        if (order === null) {
            var steps = lengthSteps(length);
            cursor.step = steps[Math.floor(rng() * steps.length)];
        } else {
            cursor.pos = (cursor.pos + 1) % order.length;
            cursor.step = order[cursor.pos];
        }
        cursor.left = p.repeat[cursor.step] - 1;
        repeatIndex = 0;
    }
    var slot = cursor.slot++;
    return {step: cursor.step, slot: slot, offset: offsetBeats(p, cursor.step, slot), repeatIndex: repeatIndex};
}

/**
 * APP sequencer step length in metro grid units (1/12 beat), so every clock factor lands on the grid.
 * @param factor  CLOCK_FACTORS index
 */
function slotGrid(factor) {
    var f = CLOCK_FACTORS[clamp(factor, 0, 6)];
    return GRID_PER_BEAT * f[1] / f[0];
}

/**
 * How many steps per beat the unit plays on Live's MIDI clock: its clock factor times Live's 24 PPQN over the PPQN
 * the unit is configured to count (a unit set to 6 runs four times faster on Live's clock).
 */
function unitStepsPerBeat(factor, ppqn) {
    var f = CLOCK_FACTORS[clamp(factor, 0, 6)];
    return f[0] / f[1] * LIVE_PPQN / ppqn;
}

// ------------------------------------------------------------------ transport (single source of truth)

/**
 * Live's transport as this device knows it. "observed" comes from LiveAPI; "pending" is a RUN command not yet
 * confirmed. Live's MIDI Sync turns these into MIDI Start/Continue/Stop for the unit, so the unit's state is only ever
 * assumed (it has no MIDI out).
 */
function createTransport() {
    return {
        known: false, playing: false, songTime: 0, pending: null, warning: "", lastEvent: "",
        anchorTime: 0, anchorSlot: 0, lastSlot: -1, rate: 1
    };
}

function slotAt(t, songTime) {
    return t.anchorSlot + Math.floor((songTime - t.anchorTime) * t.rate + 1e-9);
}

/**
 * Feeds an observation of Live's transport.
 * @param t         the transport, mutated
 * @param playing   Live's is_playing
 * @param songTime  Live's current_song_time (beats)
 * @return "start" | "continue" | "stop" | "" (Start = from the top, step 1; Continue = keeps the step position)
 */
function observeTransport(t, playing, songTime) {
    var event = "";
    playing = !!playing;
    if (t.known && playing && !t.playing) {
        // Judged from where Live was parked, not the first playing time (the observer reports a few ms late).
        event = t.songTime < 1e-3 ? "start" : "continue";
        t.anchorSlot = event === "start" ? 0 : t.lastSlot + 1;
        t.anchorTime = t.songTime;
    } else if (t.known && !playing && t.playing) {
        event = "stop";
        t.lastSlot = slotAt(t, t.songTime);
    } else if (!t.known && playing) {
        t.anchorSlot = 0;                       // device loaded mid-play: the step position is unknown
        t.anchorTime = songTime;
    }
    t.known = true;
    t.playing = playing;
    t.songTime = songTime;
    if (event) t.lastEvent = event;
    if (t.pending && t.pending.cmd === "stop" ? !playing : t.pending && playing) {
        t.pending = null;
        t.warning = "";
    }
    return event;
}

/**
 * Records a RUN command sent to Live (start_playing / continue_playing / stop_playing).
 */
function commandTransport(t, cmd, now) {
    t.pending = {cmd: cmd, at: now};
    t.warning = "";
}

/**
 * Drops a command Live never confirmed.
 * @return true when it just expired
 */
function expireTransport(t, now) {
    if (t.pending && now - t.pending.at > PENDING_TIMEOUT_MS) {
        t.warning = "LIVE DIDN'T " + (t.pending.cmd === "stop" ? "STOP" : "START");
        t.pending = null;
        return true;
    }
    return false;
}

/**
 * Re-anchors the predicted step count when the step rate changes mid-play, so the playhead doesn't jump.
 */
function setTransportRate(t, rate) {
    if (rate === t.rate) return;
    if (t.playing) {
        t.anchorSlot = slotAt(t, t.songTime);
        t.anchorTime = t.songTime;
    }
    t.rate = rate;
}

/**
 * @return "unknown" | "playing" | "paused" (stopped mid-song: Continue resumes) | "stopped" (at the top)
 */
function transportState(t) {
    if (!t.known) return "unknown";
    if (t.playing) return "playing";
    return t.songTime > 1e-3 ? "paused" : "stopped";
}

/**
 * What the RUN lamp shows: one model for the button, the LCD and the step lights.
 * @return {lamp: "red" | "ember" | "pending" | "off", source: "observed" | "commanded" | "none"}
 */
function lampState(t) {
    if (t.pending) return {lamp: "pending", source: "commanded"};
    var s = transportState(t);
    if (s === "playing") return {lamp: "red", source: "observed"};
    if (s === "paused") return {lamp: "ember", source: "observed"};
    return {lamp: "off", source: s === "unknown" ? "none" : "observed"};
}

/**
 * The predicted slot of the unit's own sequencer (MIDI Clock only), or -1 when nothing is predicted.
 */
function predictedSlot(t) {
    return t.playing ? slotAt(t, t.songTime) : -1;
}

// ------------------------------------------------------------------ notes, text

/**
 * MIDI Note Mode: which step a pitch plays. Octave-independent.
 * @return {name: "G3" (Live's C3 = 60), step: 0..7, or -1 = advance to the next step of the last pattern}
 */
function noteInfo(pitch) {
    var pc = ((pitch % 12) + 12) % 12;
    return {name: NOTE_NAMES[pc] + (Math.floor(pitch / 12) - 2), step: PITCH_CLASS_STEPS[pc]};
}

function padRight(text, n) {
    text = String(text);
    while (text.length < n) text += " ";
    return text.slice(0, n);
}

function lcdRow(left, right) {
    right = right || "";
    return padRight(padRight(left, LCD_COLS - right.length) + right, LCD_COLS);
}

function formatTempo(bpm) {
    return (Math.round(bpm * 10) / 10).toFixed(1);
}

function signed(n) {
    return (n > 0 ? "+" : "") + n;
}

var STATE_WORDS = {playing: "RUN", paused: "PAUSE", stopped: "STOP", unknown: "----"};

/**
 * The two 20-character LCD rows. Row 1 mirrors the unit (pattern, length top right); row 2 the clock or the editor.
 * @param v  {page, pattern, length, factor, source, tempo, state, program, sel, channel, message}
 * @return [row1, row2]
 */
function lcdLines(v) {
    var p = v.program;
    var star = v.factor !== CLOCK_NORMAL ? "*" : "";              // the unit marks a scaled BPM with '*' 
    var row1, row2;
    if (v.page === "custom") {
        row1 = lcdRow("CUSTOM " + (p.seq ? "APP" : "(APP ONLY)"), p.custom.length + "/16");
        row2 = lcdRow(p.custom.length ? p.custom.map(function (s) { return s + 1; }).join("") : "TAP STEPS TO RECORD");
    } else if (v.page === "timing") {
        row1 = lcdRow("MICROTIMING", "SWING " + (p.swing ? "ON" : "OFF"));
        row2 = lcdRow("STEP " + (v.sel + 1) + " " + signed(p.micro[v.sel]) + "/180", p.micro[v.sel] > 0 ? "LATE"
            : p.micro[v.sel] < 0 ? "EARLY" : "ON BEAT");
    } else if (v.page === "repeat") {
        row1 = lcdRow("MULTISTEP", "STEP " + (v.sel + 1) + " x" + p.repeat[v.sel]);
        row2 = lcdRow(p.repeat.join(" "));
    } else if (v.page === "setup") {
        row1 = lcdRow("SETUP  CH " + (v.channel > 7 ? v.channel + "!" : v.channel), "PPQN " + p.ppqn);
        row2 = lcdRow(v.channel > 7 ? "CH 8-16: UNIT = OMNI" : "MATCH THE UNIT'S MENU");
    } else {
        row1 = lcdRow(PATTERN_NAMES[v.pattern], v.pattern === CUSTOM_PATTERN ? "C" : String(v.length));
        if (isMidiClock(v.source)) {
            row2 = lcdRow((v.source === BOP_SOURCE ? "BOP  " : "MIDI ") + formatTempo(v.tempo) + star + " " + CLOCK_LCD[v.factor], STATE_WORDS[v.state]);
        } else {
            row2 = lcdRow(v.source === 1 ? "EXT  TRIGGER IN" : "INT  TEMPO KNOB", p.seq ? "APP" : "UNIT");
        }
    }
    if (v.message) row2 = lcdRow(v.message);
    return [row1, row2];
}

// ------------------------------------------------------------------ shared performance strip (every Avocado panel)
// One colour language across the hardware devices: red = playing/sent, green = confirmed/on, amber = pending,
// ember = paused, grey = off. A state the unit can't report is drawn as a hollow outline of its colour ("assumed").
var PERF_STYLE = {
    playing: [1.0, 0.22, 0.12, 1], confirmed: [0.40, 0.88, 0.48, 1], pending: [1.0, 0.66, 0.18, 1],
    paused: [0.85, 0.30, 0.22, 1], off: [0.40, 0.40, 0.44, 1]
};
var LAMP_TONES = {red: "playing", ember: "paused", pending: "pending", off: "off"};

/**
 * Live's transport in the shared colour language.
 * @param t  the transport
 * @return a PERF_STYLE key
 */
function liveTone(t) {
    return LAMP_TONES[lampState(t).lamp];
}

/**
 * What the unit is assumed to be doing. It never reports back, so this is derived from what Live's MIDI Sync sent.
 * @param t       the transport
 * @param source  the unit's Clock switch (0 = MIDI)
 * @return {word, tone (PERF_STYLE key)}; always assumed
 */
function unitState(t, source) {
    if (!isMidiClock(source)) return {word: "OWN CLOCK", tone: "off"};
    var s = transportState(t);
    if (s === "playing") return {word: t.lastEvent === "continue" ? "CONTINUED" : "RUNNING", tone: "playing"};
    if (s === "paused") return {word: "STOPPED", tone: "paused"};
    return {word: s === "unknown" ? "UNKNOWN" : "STOPPED", tone: "off"};
}

/**
 * Live's song position as "bar.beat" (both 1-based).
 * @param songTime  Live's current_song_time (quarter notes)
 * @param num       time signature numerator
 * @param den       time signature denominator
 */
function barBeat(songTime, num, den) {
    var beatLen = 4 / (den || 4);
    var barLen = (num || 4) * beatLen;
    var pos = Math.max(0, songTime) + 1e-9;
    return (Math.floor(pos / barLen) + 1) + "." + (Math.floor((pos % barLen) / beatLen) + 1);
}

/**
 * Shortens a label to fit a width, ending it with "…", instead of shrinking the type below the readable floor.
 * @param str      the label
 * @param maxW     available width
 * @param measure  function(text) -> width at the label's size
 * @return str, or its longest prefix + "…" that fits (at least the "…")
 */
function elideText(str, maxW, measure) {
    str = String(str);
    if (!maxW || measure(str) <= maxW) return str;
    for (var n = str.length - 1; n > 0; n--) {
        var cut = str.slice(0, n).replace(/\s+$/, "") + "…";
        if (measure(cut) <= maxW) return cut;
    }
    return "…";
}

// ------------------------------------------------------------------ connection (is the unit reachable?)
// The D-Thing is DIN-in only and never answers, so "connected" can only mean "the path to it exists": the shared
// DOREMiDi cable is plugged in, this track sends to it, and Avocado MIDI Hub (when in use) has it assigned to D-Thing.
// A switched-off unit on a plugged-in cable can't be told apart from a working one.
var CABLE_PORT = /^doremidi(?!.*umh)/i;               // the shared cable; DOREMiDi UMH hub ports are other interfaces
var DTHING_PORT = /^d[\s-]?thing\b/i;                  // Avocado MIDI Hub's port for the cable assigned to D-Thing
var IDENTITY_PORT = /^(d[\s-]?thing|syntrx ii|db-?01)\b/i; // Hub ports of the instruments that share the cable
var NO_ROUTE = /^(no output)?$/i;

/**
 * Decides whether the D-Thing can be reached from this track.
 * @param ports  MIDI output port names from [midiinfo]; null (or empty: Max listed nothing) = not known yet
 * @param route  the track's MIDI To display name; null = not reported yet
 * @return {known: false} while either input is missing, else {known: true, ok, reason} (reason "" when ok)
 */
function connectionStatus(ports, route) {
    if (!ports || !ports.length || route === null || route === undefined) return {known: false};
    var has = function (re) { return ports.some(function (p) { return re.test(p); }); };
    var reason = "";
    if (!has(CABLE_PORT)) reason = "NO DOREMiDi";
    else if (NO_ROUTE.test(route)) reason = "NO MIDI TO";
    else if (!CABLE_PORT.test(route) && !DTHING_PORT.test(route)) reason = "MIDI TO ELSEWHERE";
    else if (has(IDENTITY_PORT) && !has(DTHING_PORT)) reason = "CABLE ASSIGNED ELSEWHERE";
    return {known: true, ok: reason === "", reason: reason};
}

/**
 * How trustworthy the lit step is, shown next to the order strip.
 * @param v  {seq, source, state}
 * @return "SENT" | "PREDICTED" | "UNIT CLOCK" | "READY" | "BOPPAD"
 */
function stepConfidence(v) {
    if (v.source === BOP_SOURCE) return "BOPPAD";
    if (v.seq) return v.state === "playing" ? "SENT" : "READY";
    if (v.source !== 0) return "UNIT CLOCK";
    return v.state === "playing" ? "PREDICTED" : "READY";
}

/**
 * Whether the unit is assumed to take MIDI Clock, Start/Stop and the CCs: MIDI, and BOP (its CC destinations only act
 * with the unit's switch on MIDI, so BOP assumes it there).
 * @param source  the operating mode (SOURCES index)
 */
function isMidiClock(source) {
    return source === 0 || source === BOP_SOURCE;
}

/**
 * Whether the APP sequencer plays. In BOP the BopPad picks the steps, so the sequencer is silenced (its setting kept)
 * and no second stream of step notes reaches the unit.
 * @param program  the program (seq = APP SEQ on)
 * @param source   the operating mode
 */
function appSeqActive(program, source) {
    return !!program.seq && source !== BOP_SOURCE;
}

if (typeof module !== "undefined") {
    module.exports = {
        STEP_PITCHES: STEP_PITCHES, PATTERN_NAMES: PATTERN_NAMES, PATTERN_SHORT: PATTERN_SHORT, CLOCK_LABELS: CLOCK_LABELS, SOURCES: SOURCES,
        CLOCK_FACTORS: CLOCK_FACTORS, CLOCK_NORMAL: CLOCK_NORMAL, MICRO_MAX: MICRO_MAX, CUSTOM_MAX: CUSTOM_MAX, defaultProgram: defaultProgram,
        serializeProgram: serializeProgram, parseProgram: parseProgram, isLegacyProgram: isLegacyProgram,
        PARAM_FIELDS: PARAM_FIELDS, setMicro: setMicro, setRepeat: setRepeat,
        customAppend: customAppend, customBackspace: customBackspace, editAction: editAction,
        shufflePermutation: shufflePermutation, ccValue: ccValue, optionForCc: optionForCc, patternOrder: patternOrder,
        createCursor: createCursor, advanceCursor: advanceCursor, offsetBeats: offsetBeats, slotGrid: slotGrid,
        unitStepsPerBeat: unitStepsPerBeat, createTransport: createTransport, observeTransport: observeTransport,
        commandTransport: commandTransport, expireTransport: expireTransport, setTransportRate: setTransportRate,
        transportState: transportState, lampState: lampState, predictedSlot: predictedSlot, noteInfo: noteInfo,
        lcdLines: lcdLines, PERF_STYLE: PERF_STYLE, liveTone: liveTone, unitState: unitState, barBeat: barBeat,
        elideText: elideText, stepConfidence: stepConfidence, connectionStatus: connectionStatus, unitOrder: unitOrder,
        lengthSteps: lengthSteps, BOP_SOURCE: BOP_SOURCE, SWITCH_ORDER: SWITCH_ORDER, isMidiClock: isMidiClock,
        appSeqActive: appSeqActive
    };
}
