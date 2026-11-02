// render_preview.js — draws the panel in a few states to build/preview-*.svg (+ .png via Quick Look when available),
// so the jsui can be looked at without Max. Usage: node tests/render_preview.js
"use strict";
const fs = require("fs");
const path = require("path");
const {execFileSync} = require("child_process");
const {load} = require("./max_stubs");

const ROOT = path.dirname(__dirname);
const OUT = path.join(ROOT, "build");
const SIZE = 780;  // the panel is drawn 1:1 into a square canvas (Quick Look thumbnails are square)
const ZOOM = 2;    // PNG pixels per panel pixel
fs.mkdirSync(OUT, {recursive: true});

function startPlaying(dev, at) {
    dev.live.current_song_time = 0;
    dev.frame();
    dev.live.notify("is_playing", 1);
    dev.live.current_song_time = at;
}

function shot(name, setup) {
    const dev = load(path.join(ROOT, "device", "dthing_panel.js"), {width: SIZE, height: 169});
    dev.g.canvas = [SIZE, SIZE];
    dev.ctx.bang();
    dev.ctx.midito(1, "MIDI To: DOREMiDi");
    setup(dev);
    dev.frame();
    const svg = path.join(OUT, `preview-${name}.svg`);
    fs.writeFileSync(svg, dev.paint().svg());
    try {
        execFileSync("qlmanage", ["-t", "-s", String(SIZE * ZOOM), "-o", OUT, svg], {stdio: "ignore"});
        execFileSync("sips", ["-c", String(172 * ZOOM), String(SIZE * ZOOM), `${svg}.png`,
            "--out", path.join(OUT, `preview-${name}.png`)], {stdio: "ignore"});
        fs.unlinkSync(`${svg}.png`);
    } catch (e) {
        // Quick Look unavailable: the SVG is still written
    }
    console.log(svg);
}

function ports(dev, names) {
    dev.ctx.ports("clear");
    names.forEach(n => dev.ctx.ports("append", n));
    dev.ctx.ports("done");
}

shot("stopped", () => {});
shot("connected", dev => {
    dev.ctx.routename("D-THING");
    ports(dev, ["Fireface UCX II", "DOREMiDi", "D-THING", "DB-01"]);
});
shot("disconnected", dev => {
    dev.ctx.routename("DOREMiDi");
    ports(dev, ["Fireface UCX II", "DOREMiDi UMH-30 Port 1", "DB-01"]);
});
shot("assigned-elsewhere", dev => {
    startPlaying(dev, 5.1);
    dev.ctx.routename("DOREMiDi");
    ports(dev, ["Fireface UCX II", "DOREMiDi", "SYNTRX II"]);
});
shot("playing", dev => {
    startPlaying(dev, 5.1);
    dev.ctx.param("clock", 4);
    dev.ctx.param("pattern", 2);
});
shot("paused", dev => {
    startPlaying(dev, 9.5);
    dev.frame();
    dev.live.notify("is_playing", 0);
});
shot("timing", dev => {
    dev.ctx.state.page = "timing";
    dev.ctx.state.sel = 2;
    [0, 12, -30, 0, 60, -8, 0, 25].forEach((m, s) => dev.ctx.setMicro(dev.ctx.program, s, m));
    dev.ctx.program.swing = 1;
});
shot("repeat-app", dev => {
    dev.ctx.state.page = "repeat";
    dev.ctx.program.seq = 1;
    [1, 3, 1, 2, 8, 1, 1, 4].forEach((r, s) => dev.ctx.setRepeat(dev.ctx.program, s, r));
    dev.ctx.param("source", 2);
});
