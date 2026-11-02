// perf.js — the floating PERF window (jsui in dthing_perf.maxpat): big BPM, pattern / length / clock, bar.beat, eight
// step lights and the transport + unit state, for reading from a distance while playing. It has no Live access of its
// own: the panel sends "state <json>" (panel.js perfState) whenever what it shows changes, and it repaints only then.
// build_device.py prepends model.js and draw.js. Outlet 0: "close" (its CLOSE key) -> the PERF VIEW parameter.
autowatch = 0;
inlets = 1;
outlets = 1;
mgraphics.init();
mgraphics.relative_coords = 0;
mgraphics.autofill = 0;

var PW = 560;           // design size; the drawing scales to the box
var PH = 280;
var FONT_BUMP = 0;      // sizes here are the real pixel sizes
var CLOSE_KEY = {x: 474, y: 12, w: 72, h: 24};
var STEP_X0 = 52, STEP_DX = 65, STEP_Y = 232, STEP_R = 16;
var P = {
    bgTop: [0.10, 0.10, 0.11, 1], bgBottom: [0.04, 0.04, 0.045, 1], white: DRAW_WHITE, engrave: [0.62, 0.62, 0.66, 1],
    dim: [0.40, 0.40, 0.44, 1], violet: [0.72, 0.56, 1.0, 1], warm: [1.0, 0.78, 0.45, 1], cap: [0.30, 0.10, 0.07, 1],
    capPredicted: [0.55, 0.13, 0.08, 1]
};

var shown = null;       // the last state from the panel; null = nothing yet
var view = {scale: 1, ox: 0, oy: 0};

/**
 * The panel's state for this window.
 * @param json  JSON.stringify(perfState()) from panel.js
 */
function state(json) {
    try {
        shown = JSON.parse(String(json));
    } catch (e) {
        return;                 // a malformed message leaves the last good picture up
    }
    mgraphics.redraw();
}

function anything() {
}

// ================================================================== paint

function tone(name) {
    return PERF_STYLE[name] || PERF_STYLE.off;
}

function drawFrame() {
    linear(0, 0, 0, PH, [[0, P.bgTop], [1, P.bgBottom]]);
    gfx.rectangle(0, 0, PW, PH);
    gfx.fill();
    text("D-THING · PERF", 20, 30, 15, P.engrave, "left");
    var k = CLOSE_KEY;
    setc([0.2, 0.2, 0.22, 1]);
    roundRect(k.x, k.y, k.w, k.h, 4);
    gfx.fill();
    text("CLOSE", k.x + k.w / 2, k.y + 16.5, 12, P.engrave, "center");
}

function drawTransport(s) {
    var live = tone(s.live);
    led(170, 25, 8, live, s.live === "off" ? 0 : 1);
    text(s.word, 186, 32, 20, s.live === "off" ? P.engrave : live, "left", null, 280);
}

function drawTempo(s) {
    var midi = s.bpm !== "";
    var w = text(midi ? s.bpm : "—", 20, 112, 48, midi ? P.white : P.dim, "left", "Menlo Bold");
    text(midi ? "BPM" : "UNIT CLOCK", 28 + w, 82, 14, P.engrave, "left", null, 280 - 28 - w);
    if (midi) text(s.link ? "SETS LIVE" : "LIVE'S", 28 + w, 102, 12, s.link ? PERF_STYLE.confirmed : P.dim, "left");
    text("BAR", 20, 160, 14, P.dim, "left");
    text(s.bar, 60, 162, 28, P.white, "left", "Menlo Bold");
}

function drawPattern(s) {
    text(s.pattern, 300, 96, 28, PERF_STYLE.playing, "left", null, PW - 320);
    text("LEN " + s.length + " · CLOCK " + s.clock + " · " + s.source, 300, 120, 14, P.violet, "left", null, PW - 320);
    var unit = tone(s.unitTone);
    hollow(300, 138, PW - 320, 30, unit);
    text("UNIT " + s.unit + " (ASSUMED)", 300 + (PW - 320) / 2, 159, 15, unit, "center", null, PW - 336);
}

// Eight big step lights: filled red = this note really left; a red ring = predicted from Live's clock (assumed).
function drawSteps(s) {
    for (var i = 0; i < STEP_COUNT; i++) {
        var cx = STEP_X0 + i * STEP_DX;
        var current = s.step === i;
        text(String(i + 1), cx, STEP_Y - STEP_R - 8, 14, s.steps[i] || current ? P.white : P.dim, "center");
        if (current && s.sure) {
            led(cx, STEP_Y, STEP_R, PERF_STYLE.playing, 1);
        } else {
            led(cx, STEP_Y, STEP_R, PERF_STYLE.playing, 0);
            if (!s.steps[i] && !current) continue;
            setc(current ? P.capPredicted : P.cap);
            circle(cx, STEP_Y, STEP_R - 4);
            gfx.fill();
        }
        if (current && !s.sure) {
            glow(cx, STEP_Y, STEP_R * 2, PERF_STYLE.playing, 0.5);
            setc(PERF_STYLE.playing);
            gfx.set_line_width(3);
            circle(cx, STEP_Y, STEP_R + 2);
            gfx.stroke();
        }
    }
    var flags = (s.seq ? "APP SEQ" : "UNIT SEQ") + (s.swing ? " · SWING ON" : "");
    text(s.conf, 20, 270, 12, s.conf === "SENT" ? PERF_STYLE.confirmed : s.conf === "PREDICTED" ? P.warm : P.dim, "left");
    text(flags, PW - 20, 270, 12, s.seq ? PERF_STYLE.confirmed : P.engrave, "right");
}

function drawOffline(reason) {
    setc([0.20, 0.20, 0.22, 0.55]);
    gfx.rectangle(0, 0, PW, PH);
    gfx.fill();
    setc([0, 0, 0, 0.8]);
    roundRect(PW / 2 - 170, PH / 2 - 22, 340, 36, 10);
    gfx.fill();
    text("NOT CONNECTED · " + reason, PW / 2, PH / 2 + 2, 16, PERF_STYLE.pending, "center", null, 320);
}

function paint() {
    var g = mgraphics;
    var size = g.size;
    view.scale = Math.min(size[0] / PW, size[1] / PH);
    view.ox = (size[0] - PW * view.scale) / 2;
    view.oy = (size[1] - PH * view.scale) / 2;
    g.save();
    g.translate(view.ox, view.oy);
    g.scale(view.scale, view.scale);
    drawFrame();
    if (!shown) {
        text("WAITING FOR THE D-THING PANEL", PW / 2, PH / 2, 16, P.dim, "center");
    } else {
        drawTransport(shown);
        drawTempo(shown);
        drawPattern(shown);
        drawSteps(shown);
        if (shown.offline) drawOffline(shown.offline);
    }
    g.restore();
}

// ================================================================== input

function onclick(x, y) {
    var vx = (x - view.ox) / view.scale, vy = (y - view.oy) / view.scale;
    var k = CLOSE_KEY;
    if (vx >= k.x && vx <= k.x + k.w && vy >= k.y && vy <= k.y + k.h) outlet(0, "close");
}
onclick.local = 1;

function onresize() {
    mgraphics.redraw();
}
onresize.local = 1;
