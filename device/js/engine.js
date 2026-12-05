// engine.js — the APP sequencer: plays the D-Thing through its MIDI Mode (one note = one step) so swing, microtiming,
// Multistep repeats and Custom orders can be timed from Live. This times the notes this device SENDS; the unit's own
// microtiming/multistep memory is never touched (no MIDI path to it exists).
// Ticks come from [metro 40 ticks @quantize 40 ticks], which only runs while Live's transport runs. Each step boundary
// schedules the NEXT step one step ahead through [pipe], so early (negative) offsets can land before the boundary.
// The unit must be STOPPED for this: when it runs, its own clock decides when a note's step fires.
inlets = 1;
outlets = 2;            // 0: [pitch delay_ms] -> pipe, 1: "clear" -> pipe

var program = defaultProgram();
var settings = {pattern: 0, length: 8, factor: CLOCK_NORMAL, on: 0, tempo: 120};
var cursor = createCursor();
var grid = 0;
var started = false;
var carry = null;       // the step scheduled when Live stopped: Continue plays it instead of skipping it

function beatMs() {
    return 60000 / settings.tempo;
}

function schedule(ev, baseMs) {
    var delay = Math.max(0, baseMs + ev.offset * beatMs());
    outlet(0, [STEP_PITCHES[ev.step], delay]);
    carry = ev;
}

function nextEvent() {
    return advanceCursor(cursor, program, settings.pattern, settings.length, Math.random);
}

// One metro tick (1/12 beat). Runs in the scheduler thread so notes keep Live's timing.
function bang() {
    if (!settings.on) return;
    if (!started) {
        started = true;
        grid = 0;
        schedule(carry || nextEvent(), 0);
    } else {
        grid++;
    }
    var unit = slotGrid(settings.factor);
    if (grid % unit === 0) schedule(nextEvent(), unit * beatMs() / GRID_PER_BEAT);
}
bang.immediate = 1;

function halt() {
    outlet(1, "clear");
    started = false;
}

/**
 * Messages from the panel (low priority).
 *   prog <numbers>            the stored program (serializeProgram)
 *   settings pattern length factor on
 *   tempo <bpm>
 *   transport <0|1>           0 = Live stopped: drop pending notes
 *   reset                     Live is at the top: the next start begins at the pattern's first step
 */
function prog() {
    program = parseProgram(arrayfromargs(arguments));
}

function setup(pattern, length, factor, on) {
    settings.pattern = pattern;
    settings.length = length;
    settings.factor = factor;
    if (settings.on && !on) halt();
    settings.on = on;
}

function tempo(bpm) {
    if (bpm > 0) settings.tempo = bpm;
}

function transport(running) {
    if (!running) halt();
}

function reset() {
    halt();
    cursor = createCursor();
    carry = null;
}
