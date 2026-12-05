// draw.js — mgraphics helpers shared by the panel and the PERF window (build_device.py puts it after model.js).
// Everything draws into `gfx` (the jsui, or an offscreen MGraphics while a cache is drawn). Each script defines
// FONT_BUMP (points added to every design size) before drawing.
var gfx = mgraphics;
var MIN_TEXT = 8.5;     // readability floor (px): longer labels are cut with "…", never set smaller
var DRAW_WHITE = [0.93, 0.93, 0.95, 1];

function setc(c, alpha) {
    gfx.set_source_rgba(c[0], c[1], c[2], (c[3] === undefined ? 1 : c[3]) * (alpha === undefined ? 1 : alpha));
}

function mix(a, b, k) {
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, 1];
}

function linear(x1, y1, x2, y2, stops) {
    var p = gfx.pattern_create_linear(x1, y1, x2, y2);
    for (var i = 0; i < stops.length; i++) {
        var c = stops[i][1];
        p.add_color_stop_rgba(stops[i][0], c[0], c[1], c[2], c[3] === undefined ? 1 : c[3]);
    }
    gfx.set_source(p);
}

function radial(cx, cy, r0, r1, stops) {
    var p = gfx.pattern_create_radial(cx, cy, r0, cx, cy, r1);
    for (var i = 0; i < stops.length; i++) {
        var c = stops[i][1];
        p.add_color_stop_rgba(stops[i][0], c[0], c[1], c[2], c[3] === undefined ? 1 : c[3]);
    }
    gfx.set_source(p);
}

function roundRect(x, y, w, h, r) {
    gfx.rectangle_rounded(x, y, w, h, r * 2, r * 2);
}

function circle(cx, cy, r) {
    gfx.ellipse(cx - r, cy - r, r * 2, r * 2);
}

/**
 * Draws one label at its design size + FONT_BUMP, never below MIN_TEXT; a label wider than maxW (optional) is cut
 * with "…" so it never runs into its neighbour.
 * @return the drawn width
 */
function text(str, x, y, size, color, align, font, maxW) {
    var g = gfx;
    g.select_font_face(font || "Arial Bold");
    g.set_font_size(Math.max(MIN_TEXT, size + FONT_BUMP));
    str = elideText(str, maxW, function (s) { return g.text_measure(s)[0]; });
    var w = g.text_measure(str)[0];
    setc(color);
    g.move_to(align === "center" ? x - w / 2 : align === "right" ? x - w : x, y);
    g.show_text(str);
    return w;
}

function glow(cx, cy, r, color, strength) {
    radial(cx, cy, 0, r, [[0, [color[0], color[1], color[2], 0.55 * strength]],
        [0.45, [color[0], color[1], color[2], 0.22 * strength]], [1, [color[0], color[1], color[2], 0]]]);
    circle(cx, cy, r);
    gfx.fill();
}

function led(cx, cy, r, color, on) {
    if (on > 0) glow(cx, cy, r * 3.2, color, on);
    radial(cx - r * 0.3, cy - r * 0.3, 0, r * 1.4, [[0, on > 0 ? mix(color, DRAW_WHITE, 0.55) : [0.22, 0.22, 0.24, 1]],
        [1, on > 0 ? mix(color, [0, 0, 0, 1], 1 - on * 0.85) : [0.07, 0.07, 0.08, 1]]]);
    circle(cx, cy, r);
    gfx.fill();
}

// "Assumed": the unit can't confirm it, so the state is drawn as an outline of its colour, never filled.
function hollow(x, y, w, h, color) {
    setc(color, 0.12);
    roundRect(x, y, w, h, h / 2);
    gfx.fill();
    setc(color);
    gfx.set_line_width(1.4);
    roundRect(x + 0.7, y + 0.7, w - 1.4, h - 1.4, h / 2 - 0.7);
    gfx.stroke();
}
