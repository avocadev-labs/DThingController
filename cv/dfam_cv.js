// dfam_cv.js — step notes in, ADV/CLOCK pulse bursts out. The DFAM's sequencer only moves forward, one step per
// rising edge on ADV/CLOCK, so reaching a chosen step means sending a fast burst of 1-8 pulses (what the hardware
// D-Thing does). The DFAM cannot report its step: the position here is ASSUMED, and DFAM AT corrects it.
// Loaded directly by [js dfam_cv.js] (ES5, no build step). Exports its pure rules for node (tests/test_cv.js).
inlets = 1;
outlets = 2;            // 0: [pulses, burst_ms] -> "0, $1 $2" -> [line~], 1: "set <step>" -> the DFAM AT tab

var STEP_COUNT = 8;
var STEP_PITCH_CLASSES = [0, 2, 4, 5, 7, 9, 10, 11];   // any C = step 1, D, E, F, G, A, B flat, B = step 8 (as the D-Thing)
var DEFAULT_PERIOD_MS = 1;                             // one pulse: half this high, half low
var BURST_GUARD_MS = 1;                                // rest after a burst before the next one may start

/**
 * The DFAM step a MIDI note asks for.
 * pitch: MIDI note number
 * Returns the step index 0-7, or -1 for the four pitch classes the D-Thing does not use.
 */
function stepForPitch(pitch) {
    return STEP_PITCH_CLASSES.indexOf(((pitch % 12) + 12) % 12);
}

/**
 * How many ADV/CLOCK pulses move the DFAM between two steps.
 * from: step index 0-7 the DFAM is on
 * to: step index 0-7 wanted
 * Returns 1-8: replaying the same step takes a whole lap, because only an advance fires the envelopes.
 */
function pulsesBetween(from, to) {
    return ((to - from + STEP_COUNT - 1) % STEP_COUNT) + 1;
}

/** Returns a new tracker: the assumed DFAM step and the time until which a burst is still leaving the output. */
function createTracker() {
    return {position: 0, busyUntil: 0};
}

/**
 * Plans the burst that moves the DFAM by a number of pulses and updates the tracker.
 * tracker: from createTracker
 * pulses: 1-8 advances wanted
 * nowMs: scheduler time
 * periodMs: length of one pulse
 * Returns [pulses, burst_ms], or null while the previous burst is still playing (a restart would lose its pulses
 * and the assumed position with them).
 */
function planBurst(tracker, pulses, nowMs, periodMs) {
    if (nowMs < tracker.busyUntil) return null;
    var burstMs = pulses * periodMs;
    tracker.position = (tracker.position + pulses) % STEP_COUNT;
    tracker.busyUntil = nowMs + burstMs + BURST_GUARD_MS;
    return [pulses, burstMs];
}

var tracker = createTracker();
var periodMs = DEFAULT_PERIOD_MS;

function now() {
    return max.time;
}

function send(pulses) {
    var burst = planBurst(tracker, pulses, now(), periodMs);
    if (!burst) return;
    outlet(1, "set", tracker.position);
    outlet(0, burst);
}

// A note-on pitch (after [stripnote]). Runs in the scheduler thread so the burst keeps the note's timing.
function msg_int(pitch) {
    var step = stepForPitch(pitch);
    if (step >= 0) send(pulsesBetween(tracker.position, step));
}
msg_int.immediate = 1;

// ADV key: one pulse, to check the cable and the voltage by watching the DFAM's step light.
function advance() {
    send(1);
}

// DFAM AT: the user says which step light is lit. Nothing is sent.
function at(step) {
    if (step >= 0 && step < STEP_COUNT) tracker.position = step;
}

function period(ms) {
    if (ms > 0) periodMs = ms;
}

if (typeof module !== "undefined") {
    module.exports = {
        STEP_COUNT: STEP_COUNT, BURST_GUARD_MS: BURST_GUARD_MS, stepForPitch: stepForPitch, pulsesBetween: pulsesBetween,
        createTracker: createTracker, planBurst: planBurst
    };
}
