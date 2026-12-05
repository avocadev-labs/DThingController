#!/usr/bin/env python3
"""build_cv.py — generates 'DFAM CV.maxpat'/'DFAM CV.amxd' (Max Instrument): the D-Thing without the D-Thing.
It goes AFTER the D-Thing panel device on the same track and turns that device's step notes into ADV/CLOCK pulse
bursts on the track's audio output, which the user routes to a DC-coupled interface output (RME UCX II) patched
into the DFAM's ADV/CLOCK jack. Edit this and dfam_cv.js, never the generated files.

Signal path (docs/DECISIONS.md):
  notes     [notein] -> [stripnote] -> dfam_cv.js: pitch class -> step, pulses = distance from the ASSUMED step
  burst     "0, <pulses> <ms>" -> [line~] ramps 0 -> pulses; [cos~] turns each whole number passed into one cycle and
            [<~ 0.] keeps its negative half: exactly <pulses> square pulses, low at rest (cos of a whole number = 1)
  level     [*~] scaled by LEVEL -> [plugout~], the same signal on both channels (a mono Ext. Out gets it either way)
  DFAM AT   hidden-parameter tab 1-8: the script moves it ("set", no output), a click corrects the assumed step
  ADV       one pulse, for checking the cable and voltage
Own small box/line helpers: importing build_device.py would build the whole D-Thing patcher as a side effect.
"""
import json
import os
import struct

HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "DFAM CV"
SCRIPT = "dfam_cv.js"
W, H = 250, 169
STEP_COUNT = 8
PERIOD_MS = (0.2, 5.0, 1.0)  # min, max, initial: one pulse (half high, half low); hardware minimum not measured yet
INSTRUMENT = b"iiii"

boxes, lines = [], []


def box(maxclass, x, y, w, h, pres=None, **attrs):
    """Adds a box and returns its id. pres: presentation rect, or None to keep it out of the device view."""
    bid = f"obj-{len(boxes) + 1}"
    b = {"id": bid, "maxclass": maxclass, "patching_rect": [x, y, w, h]}
    if pres:
        b["presentation"] = 1
        b["presentation_rect"] = list(pres)
    b.update(attrs)
    boxes.append({"box": b})
    return bid


def line(src, dst, outlet=0, inlet=0):
    lines.append({"patchline": {"source": [src, outlet], "destination": [dst, inlet]}})


def newobj(text, x, y, nin, outlettype):
    return box("newobj", x, y, max(40, 7 * len(text)), 22, text=text, numinlets=nin, numoutlets=len(outlettype),
               outlettype=outlettype)


def label(text, pres):
    box("comment", 400, 20 * len(boxes), 150, 20, pres=pres, text=text, fontsize=9.0, numinlets=1, numoutlets=0)


def param(short, long, ptype, **extra):
    return {"valueof": dict({"parameter_shortname": short, "parameter_longname": long, "parameter_type": ptype}, **extra)}


def dial(short, long, lo, hi, initial, unitstyle, x, pres):
    return box("live.dial", x, 20, 44, 48, pres=pres, numinlets=1, numoutlets=2, outlettype=["", "float"],
               parameter_enable=1, varname=short,
               saved_attribute_attributes=param(short, long, 0, parameter_mmin=lo, parameter_mmax=hi,
                                                parameter_initial_enable=1, parameter_initial=[initial],
                                                parameter_unitstyle=unitstyle))


# ------------------------------------------------------------------ notes -> script
notein = newobj("notein", 20, 20, 1, ["int", "int", "int"])
strip = newobj("stripnote", 20, 50, 2, ["int", "int"])
line(notein, strip, 1, 1)
line(notein, strip, 0, 0)
script = newobj(f"js {SCRIPT}", 20, 140, 1, ["", ""])
line(strip, script)

period = dial("Pulse", "DFAM CV Pulse Length", PERIOD_MS[0], PERIOD_MS[1], PERIOD_MS[2], 2, 120, [12, 96, 44, 48])
period_msg = newobj("prepend period", 120, 80, 1, [""])
line(period, period_msg)
line(period_msg, script)

advance = box("live.text", 200, 20, 52, 18, pres=[190, 40, 48, 20], mode=0, text="ADV", texton="ADV", numinlets=1,
              numoutlets=2, outlettype=["", ""], parameter_enable=1, varname="Advance",
              saved_attribute_attributes=param("Advance", "DFAM CV Advance", 2, parameter_enum=["0", "1"]))
advance_press = newobj("route 1 bang", 200, 50, 1, ["", "", ""])
advance_msg = box("message", 200, 80, 60, 22, text="advance", numinlets=2, numoutlets=1, outlettype=[""])
line(advance, advance_press)
line(advance_press, advance_msg, 0)
line(advance_press, advance_msg, 1)
line(advance_msg, script)

# DFAM AT: Hidden parameter (2) — the script moves it on every note, which must not fill Live's undo history.
position = box("live.tab", 300, 20, 170, 18, pres=[12, 40, 170, 20], numinlets=1, numoutlets=3,
               outlettype=["", "", "float"], parameter_enable=1, num_lines_patching=1, num_lines_presentation=1,
               varname="Position",
               saved_attribute_attributes=param("Position", "DFAM CV Position", 2, parameter_invisible=2,
                                                parameter_enum=[str(i + 1) for i in range(STEP_COUNT)]))
position_msg = newobj("prepend at", 300, 80, 1, [""])
line(position, position_msg)
line(position_msg, script)
line(script, position, 1)

# ------------------------------------------------------------------ script -> pulses
ramp_msg = box("message", 20, 180, 70, 22, text="0, $1 $2", numinlets=2, numoutlets=1, outlettype=[""])
ramp = newobj("line~", 20, 210, 2, ["signal", "bang"])
cycle = newobj("cos~", 20, 240, 1, ["signal"])
pulse = newobj("<~ 0.", 20, 270, 2, ["signal"])
level = dial("Level", "DFAM CV Level", 0.0, 100.0, 100.0, 5, 120, [72, 96, 44, 48])
level_gain = newobj("* 0.01", 120, 270, 2, ["float"])
out_gain = newobj("*~ 1.", 20, 300, 2, ["signal"])
plugout = newobj("plugout~ 1 2", 20, 340, 2, ["signal", "signal"])
line(script, ramp_msg)
line(ramp_msg, ramp)
line(ramp, cycle)
line(cycle, pulse)
line(pulse, out_gain)
line(level, level_gain)
line(level_gain, out_gain, 0, 1)
line(out_gain, plugout, 0, 0)
line(out_gain, plugout, 0, 1)

label("DFAM CV  ·  ADV/CLOCK OUT", [12, 6, 230, 18])
label("DFAM AT (assumed step — click the lit one)", [12, 24, 230, 16])
label("Track Audio To → DC-coupled out → ADV/CLOCK", [12, 148, 236, 16])
label("DFAM stopped. Never to speakers.", [124, 108, 124, 30])

DESC = ("DFAM CV — plays a Moog DFAM without the D-Thing hardware. Put it after the D-Thing panel device (or any "
        "MIDI clip): notes C D E F G A B♭ B = steps 1-8. Each note sends a burst of pulses that advances the DFAM's "
        "own sequencer to that step. Route the track's Audio To to a DC-coupled interface output patched into ADV/CLOCK. "
        "The DFAM must be stopped. Its step cannot be read: click DFAM AT on the step whose light is lit.")
patcher = {"patcher": {
    "fileversion": 1, "appversion": {"major": 9, "minor": 1, "revision": 5, "architecture": "x64", "modernui": 1},
    "classnamespace": "box", "rect": [80.0, 80.0, 700.0, 500.0], "openrect": [0.0, 0.0, float(W), float(H)],
    "openinpresentation": 1, "default_fontsize": 10.0, "default_fontname": "Arial", "devicewidth": float(W),
    "description": DESC, "digest": "DFAM ADV/CLOCK pulse bursts from step notes", "tags": "Moog DFAM CV D-Thing",
    "boxes": boxes, "lines": lines, "dependency_cache": [], "autosave": 0}}


def write():
    """Writes the .maxpat (for reading/diffing) and the unfrozen .amxd; dfam_cv.js must stay next to it."""
    text = json.dumps(patcher, indent=1, ensure_ascii=False)
    with open(os.path.join(HERE, f"{NAME}.maxpat"), "w") as f:
        f.write(text)
    body = text.encode()
    amxd = (b"ampf" + struct.pack("<I", 4) + INSTRUMENT + b"meta" + struct.pack("<I", 4) + struct.pack("<I", 0)
            + b"ptch" + struct.pack("<I", len(body)) + body)
    with open(os.path.join(HERE, f"{NAME}.amxd"), "wb") as f:
        f.write(amxd)
    print(f"wrote {NAME}.amxd ({len(boxes)} boxes, {len(lines)} lines, {len(amxd)} bytes)")


if __name__ == "__main__":
    write()
