#!/usr/bin/env python3
"""build_device.py — generates 'D-Thing.maxpat' and 'D-Thing.amxd' (Max MIDI Effect). Edit this, never the patcher.

Signal paths (docs/DECISIONS.md):
  CC16/17/18  live.dial index -> x16 (the D-Thing reads the high bits: 0,16,…,112) -> [status CC value] -> CC gate
              -> load gate -> iter -> midiout -> the track's MIDI To (DOREMiDi)
  Clock       mirrors the D-Thing's hardware Clock switch (no MIDI message sets it). The unit only reads CCs in MIDI
              Clock, so EXTERNAL/INTERNAL shut the CC gate, grey the CC rows, and leave the step notes as the one path;
              returning to MIDI resends all three CCs.
  step notes  live.text -> pitch (C D E F G A Bb B = steps 1-8) -> makenote -> [status pitch vel] -> load gate -> midiout
  clock       NOT generated here: Live's own MIDI Sync on the DOREMiDi output sends F8/FA/FB/FC with the transport
  clips       midiin -> midiout, untouched
  status      live.thisdevice -> dthing_route.js (read-only LiveAPI observer of the track's MIDI To)
Pure Max objects only: no node.script, no helper process.
"""
import json
import os
import struct

HERE = os.path.dirname(os.path.abspath(__file__))
NAME = "D-Thing"
W, H = 560, 169
PY = 400  # patching y offset for UI boxes, so logic stays below the presentation area
LOAD_GATE_MS = 1000  # Live recalls parameters while loading; nothing reaches the hardware until this has passed

# Colours taken from the hardware: black anodised case, blue 16x2 LCD, red step buttons, black knobs with red pointers.
BG = [0.10, 0.105, 0.11, 1.0]
EDGE = [0.24, 0.24, 0.25, 1.0]
CAP = [0.05, 0.05, 0.055, 1.0]
SCREW = [0.30, 0.30, 0.32, 1.0]
RULE = [0.78, 0.78, 0.80, 1.0]
WHITE = [0.95, 0.95, 0.95, 1.0]
GREY = [0.62, 0.62, 0.64, 1.0]
SILVER = [0.80, 0.80, 0.83, 1.0]
BEZEL = [0.60, 0.62, 0.66, 1.0]
LCD = [0.12, 0.22, 0.86, 1.0]
LCD_TEXT = [0.88, 0.92, 1.0, 1.0]
LCD_FONT = "Andale Mono"
RED = [0.84, 0.25, 0.15, 1.0]
RED_LIT = [1.0, 0.50, 0.36, 1.0]

CC_ROWS = [  # (cc, varname, knob label, parameter longname, items, initial index)
    (16, "Length", "Length", "D-Thing Length", [str(i) for i in range(1, 9)], 7),
    (17, "Pattern", "Pattern", "D-Thing Pattern", [str(i) for i in range(1, 9)], 0),
    (18, "Clock", "Speed", "D-Thing Clock Mult", ["×1", "×2", "×3", "×4", "×1", "÷2", "÷3", "÷4"], 0),
]
CLOCK_SOURCES = ["MIDI", "External", "Internal"]  # the D-Thing's Clock switch positions, top to bottom
MODE_HINTS = [  # (LCD line 2, side note) per Clock switch position; no commas/semicolons, they split Max messages
    ("MIDI clock: knobs + steps sent",
     "Live's transport runs the D-Thing. Clock + Start/Stop = Live Prefs › MIDI › DOREMiDi › Sync ON. "
     "Speed ×/÷ multiplies Live's tempo."),
    ("External clock: steps only",
     "Trigger In sets the pace. Knobs + Start/Stop are ignored - set length/pattern and Run on the unit."),
    ("Internal clock: steps only",
     "The Tempo knob sets the pace. Knobs + Start/Stop are ignored - set length/pattern and Run on the unit."),
]
STEP_PITCHES = [60, 62, 64, 65, 67, 69, 70, 71]  # docs: any C = step 1, D = 2, E, F, G, A, B♭, B = 8
STEP_NAMES = ["C", "D", "E", "F", "G", "A", "B♭", "B"]

boxes, lines = [], []
_count = [0]


def box(maxclass, x, y, w, h, text=None, pres=None, **attrs):
    _count[0] += 1
    bid = f"obj-{_count[0]}"
    b = {"id": bid, "maxclass": maxclass, "patching_rect": [x, y, w, h]}
    if text is not None:
        b["text"] = text
    if pres:
        b["presentation"] = 1
        b["presentation_rect"] = list(pres)
    b.update(attrs)
    boxes.append({"box": b})
    return bid


def line(src, dst, outlet=0, inlet=0):
    lines.append({"patchline": {"source": [src, outlet], "destination": [dst, inlet]}})


def newobj(text, x, y, nin, nout, outlettype=None, w=None):
    return box("newobj", x, y, w or max(40, 7 * len(text)), 22, text, numinlets=nin, numoutlets=nout,
               outlettype=outlettype if outlettype is not None else [""] * nout)


def message(text, x, y):
    return box("message", x, y, max(30, 7 * len(text)), 22, text, numinlets=2, numoutlets=1, outlettype=[""])


# ------------------------------------------------------------------ presentation widgets
def panel(x, y, w, h, color, rounded=4, border=1):
    return box("panel", x, y + PY, w, h, pres=[x, y, w, h], mode=0, bgcolor=color, bgfillcolor_type="color",
               bgfillcolor_color=color, bordercolor=EDGE, border=border, rounded=rounded, numinlets=1, numoutlets=0)


def label(text, x, y, w, size=7.0, color=GREY, face=0, h=None, font="Arial", justify=0, **attrs):
    """face: 0 plain, 1 bold, 2 italic, 3 bold italic. justify: 0 left, 1 centre."""
    h = h or size + 6
    return box("comment", x, y + PY, w, h, text, pres=[x, y, w, h], fontsize=size, fontname=font, fontface=face,
               textcolor=color, textjustification=justify, numinlets=1, numoutlets=0, **attrs)


def param(short, long, ptype, enum=None, initial=None, extra=None):
    v = {"parameter_shortname": short, "parameter_longname": long, "parameter_type": ptype, "parameter_invisible": 0}
    if enum is not None:
        v["parameter_enum"] = enum
    if initial is not None:
        v["parameter_initial_enable"] = 1
        v["parameter_initial"] = initial
    if extra:
        v.update(extra)
    return {"valueof": v}


def button(x, y, size, name, long, color, lit):
    """Round momentary live.text (the D-Thing's push buttons), visible to Live so it can be MIDI/Push mapped."""
    return box("live.text", x, y + PY, size, size, pres=[x, y, size, size], mode=0, text="", texton="",
               rounded=size / 2, numinlets=1, numoutlets=2, outlettype=["", ""], parameter_enable=1, varname=name,
               saved_attribute_attributes=param(name, long, 2, ["0", "1"]), bgcolor=color, bgoncolor=lit,
               activebgcolor=color, activebgoncolor=lit, bordercolor=EDGE, focusbordercolor=WHITE)


def knob(items, x, y, w, h, name, long, initial):
    """Black knob with a red pointer; the selected item shows underneath like the LCD readout."""
    return box("live.dial", x, y + PY, w, h, pres=[x, y, w, h], fontsize=8.0, fontname="Arial Bold", numinlets=1,
               numoutlets=2, outlettype=["", "float"], parameter_enable=1, varname=name, showname=0, shownumber=1,
               saved_attribute_attributes=param(name, long, 2, items, [initial]), textcolor=WHITE, dialcolor=EDGE,
               activedialcolor=RED, needlecolor=RED_LIT, activeneedlecolor=RED_LIT, panelcolor=CAP,
               focusbordercolor=WHITE)


def switch(items, x, y, w, h, name, long, initial):
    """Vertical live.tab standing in for the three-position Clock toggle."""
    return box("live.tab", x, y + PY, w, h, pres=[x, y, w, h], fontsize=7.5, fontname="Arial Bold", numinlets=1,
               numoutlets=3, outlettype=["", "", "float"], parameter_enable=1, num_lines_patching=len(items),
               num_lines_presentation=len(items), mode=0, spacing_x=1.0, spacing_y=1.0, varname=name,
               saved_attribute_attributes=param(name, long, 2, items, [initial]), bgcolor=CAP, bgoncolor=SILVER,
               activebgcolor=CAP, activebgoncolor=SILVER, textcolor=WHITE, textoncolor=CAP, bordercolor=EDGE,
               focusbordercolor=WHITE)


def numbox(x, y, w, h, name, long, lo, hi, initial):
    return box("live.numbox", x, y + PY, w, h, pres=[x, y, w, h], fontsize=8.0, fontname="Arial Bold", numinlets=1,
               numoutlets=2, outlettype=["", "float"], parameter_enable=1, varname=name, textcolor=WHITE,
               activeslidercolor=CAP, tricolor=GREY, bordercolor=EDGE, focusbordercolor=WHITE,
               saved_attribute_attributes=param(name, long, 1, None, [initial], {"parameter_mmin": lo,
                                                                               "parameter_mmax": hi}))


def pressed(ui, x, y):
    """live.text sends 1 on press; 'bang' covers mapped triggers. Returns the outlet-0/1 router."""
    r = newobj("route 1 bang", x, y, 1, 3, w=80)
    line(ui, r)
    return r


# ================================================================== presentation
# Laid out like the unit: LCD top left, knobs + Clock switch below it, eight step buttons along the bottom,
# connections column on the right (RESEND sits where the RESET button is).
panel(0, 0, W, H, BG, rounded=6)
for sx, sy in ((5, 5), (W - 12, 5), (5, H - 12), (W - 12, H - 12)):
    panel(sx, sy, 7, 7, SCREW, rounded=3.5, border=0)
panel(16, 7, 324, 44, BEZEL, rounded=2, border=0)
panel(22, 11, 312, 36, LCD, rounded=1, border=0)
status = label("MIDI To: …", 26, 13, 306, 9.0, LCD_TEXT, font=LCD_FONT)
lcd_hint = label(MODE_HINTS[0][0], 26, 29, 306, 9.0, LCD_TEXT, font=LCD_FONT, varname="LcdHint")
label("D-Thing", 294, 56, 108, 20.0, WHITE, 3, h=28)
label("DFAM sequencer · MIDI", 298, 86, 104, 6.5, GREY)

for i, (cc, name, text, long, items, initial) in enumerate(CC_ROWS):
    x = 20 + 62 * i
    CC_ROWS[i] = (cc, knob(items, x, 55, 48, 40, name, long, initial))
    label(text, x - 6, 95, 60, 8.0, WHITE, justify=1)
    label(f"CC{cc}", x - 6, 105, 60, 6.0, GREY, justify=1)
mode = switch(CLOCK_SOURCES, 212, 56, 62, 38, "ClockSource", "D-Thing Clock Switch", 0)
label("Clock", 212, 95, 62, 8.0, WHITE, justify=1)

steps = []
for i, n in enumerate(STEP_NAMES):
    x = 24 + 46 * i
    label(str(i + 1), x - 4, 117, 30, 9.0, WHITE, 1, justify=1)
    steps.append(button(x, 130, 22, f"Step{i + 1}", f"D-Thing Step {i + 1}", RED, RED_LIT))
    label(n, x - 4, 153, 30, 6.5, GREY, justify=1)

panel(406, 6, 1, H - 12, RULE, rounded=0, border=0)
label("RESEND", 494, 6, 50, 6.0, WHITE, justify=1)
resend = button(511, 18, 16, "Resend", "D-Thing Resend CCs", CAP, SILVER)
label("MIDI In", 414, 22, 60, 8.0, WHITE)
label("CH", 414, 41, 20, 7.5, GREY, 1)
chan = numbox(436, 39, 34, 16, "Channel", "D-Thing MIDI Channel", 1, 16, 1)
panel(407, 62, W - 413, 1, RULE, rounded=0, border=0)
side_hint = label(MODE_HINTS[0][1], 414, 66, 138, 6.5, GREY, h=56, varname="SideHint")
label("Set Clock to match the unit's switch. Steps need the D-Thing's MIDI Mode. CC positions 0,16…112 "
      "(fw ≥ 1.3).", 414, 124, 138, 6.0, GREY, h=40)
hints = [lcd_hint, side_hint]

# ================================================================== engine
thisdev = newobj("live.thisdevice", 20, 20, 1, 3, ["bang", "int", "int"], w=100)
route_js = newobj("js dthing_route.js", 140, 60, 1, 1, w=120)
line(thisdev, route_js)
line(route_js, status)

# The gate stays shut until Live has finished recalling parameters, so loading a set never sends anything.
open_delay = newobj(f"delay {LOAD_GATE_MS}", 20, 60, 2, 1, ["bang"])
line(thisdev, open_delay)
open_msg = message("1", 20, 90)
line(open_delay, open_msg)
load_gate = newobj("gate 1", 20, 300, 2, 1)
line(open_msg, load_gate)
to_bytes = newobj("iter", 20, 330, 1, 1)
line(load_gate, to_bytes, 0, 0)
midiout = newobj("midiout", 20, 360, 1, 0)
line(to_bytes, midiout)

# Clips and keyboards on the track pass straight through.
midiin = newobj("midiin", 300, 20, 1, 1)
line(midiin, midiout)

# Channel: 1-16 -> status bytes for every message builder.
chan0 = newobj("- 1", 300, 60, 2, 1)
line(chan, chan0)


def status_byte(base, x, y):
    """[i base+ch] holder: banged by its builder, updated whenever the channel changes."""
    plus = newobj(f"+ {base}", x, y, 2, 1)
    line(chan0, plus)
    holder = newobj(f"i {base}", x, y + 30, 2, 1)
    line(plus, holder, 0, 1)
    return holder


def message_builder(status_base, data1, x, y, dest):
    """[pack status data1 data2] -> dest: data2 (and data1 when 0) arrive cold, then the status bang fires the list."""
    holder = status_byte(status_base, x, y)
    pack = newobj(f"pack {status_base} {data1} 0", x, y + 90, 3, 1, w=90)
    line(holder, pack, 0, 0)
    line(pack, dest, 0, 1)
    return holder, pack


# The D-Thing ignores CCs outside MIDI Clock, so they only pass while the Clock switch = MIDI.
cc_gate = newobj("gate 1 1", 400, 300, 2, 1)
line(cc_gate, load_gate, 0, 1)

resend_all = newobj("t b b b", 560, 20, 1, 3, ["bang"] * 3)
resend_press = pressed(resend, 560, -10)
line(resend_press, resend_all, 0)
line(resend_press, resend_all, 1)
for row, (cc, ui) in enumerate(CC_ROWS):
    x = 400 + 140 * row
    holder, pack = message_builder(176, cc, x, 120, cc_gate)
    scale = newobj("* 16", x, 90, 2, 1)
    line(ui, scale)
    order = newobj("t b i", x, 240, 1, 2, ["bang", ""])
    line(scale, order)
    line(order, pack, 1, 2)
    line(order, holder, 0, 0)
    line(resend_all, ui, 2 - row)

# Clock switch: right outlet first, so the gate is open before the MIDI-only resend fires.
mode_split = newobj("t i i", 1700, 20, 1, 2)
line(mode, mode_split)
is_midi = newobj("== 0", 1700, 50, 2, 1)
line(mode_split, is_midi, 1)
midi_split = newobj("t i i", 1700, 80, 1, 2)
line(is_midi, midi_split)
line(midi_split, cc_gate, 1, 0)
activate = newobj("prepend active", 1700, 110, 1, 1, w=100)
line(midi_split, activate, 0)
for ui in [ui for _, ui in CC_ROWS] + [resend]:
    line(activate, ui)
back_to_midi = newobj("sel 0", 1820, 50, 2, 2, ["bang", ""])
line(mode_split, back_to_midi, 0)
line(back_to_midi, resend_all)
hint_select = newobj("sel 0 1 2", 1900, 50, 4, 4, ["bang", "bang", "bang", ""], w=70)
line(mode_split, hint_select, 1)
for i, pair in enumerate(MODE_HINTS):
    for k, (text, hint) in enumerate(zip(pair, hints)):
        m = message(f"set {text}", 1900 + 40 * i, 90 + 30 * (2 * i + k))
        line(hint_select, m, i)
        line(m, hint)

note_holder, note_pack = message_builder(144, 0, 820, 120, load_gate)
makenote = newobj("makenote 100 120", 820, 90, 3, 2, w=110)
line(makenote, note_pack, 1, 2)          # velocity first (right-to-left), cold
note_order = newobj("t b i", 820, 240, 1, 2, ["bang", ""])
line(makenote, note_order, 0)
line(note_order, note_pack, 1, 1)
line(note_order, note_holder, 0, 0)
for i, (ui, pitch) in enumerate(zip(steps, STEP_PITCHES)):
    r = pressed(ui, 960 + 90 * i, 20)
    m = message(str(pitch), 960 + 90 * i, 50)
    line(r, m, 0)
    line(r, m, 1)
    line(m, makenote)

# ================================================================== write
DESC = ("D-Thing — Serendipity Synths D-Thing (DFAM Thing) controller. Pattern length (CC16), pattern type (CC17) and "
        "clock multiplier (CC18, Speed) as automatable 8-position knobs, plus steps 1-8 as notes (C D E F G A B♭ B). "
        "Clock mirrors the unit's Clock switch: MIDI sends CCs + steps; External and Internal send steps only. "
        "Sends through the track's MIDI To (DOREMiDi). Clock and Start/Stop/Continue come from Live's MIDI Sync. "
        "Shows the track's MIDI To; never changes routing. Nothing is sent while the device loads.")
patcher = {"patcher": {
    "fileversion": 1, "appversion": {"major": 9, "minor": 1, "revision": 5, "architecture": "x64", "modernui": 1},
    "classnamespace": "box", "rect": [80.0, 80.0, 1700.0, 800.0], "openrect": [0.0, 0.0, float(W), float(H)],
    "bglocked": 0, "openinpresentation": 1, "default_fontsize": 10.0, "default_fontface": 0, "default_fontname": "Arial",
    "gridonopen": 1, "gridsize": [15.0, 15.0], "gridsnaponopen": 1, "objectsnaponopen": 1, "statusbarvisible": 2,
    "toolbarvisible": 1, "lefttoolbarpinned": 0, "toptoolbarpinned": 0, "righttoolbarpinned": 0, "bottomtoolbarpinned": 0,
    "toolbars_unpinned_last_save": 0, "tallnewobj": 0, "boxanimatetime": 200, "enablehscroll": 1, "enablevscroll": 1,
    "devicewidth": float(W), "description": DESC, "digest": "Serendipity Synths D-Thing controller",
    "tags": "Serendipity D-Thing DFAM sequencer MIDI", "style": "", "subpatcher_template": "",
    "boxes": boxes, "lines": lines, "dependency_cache": [], "autosave": 0}}

# Max draws the FIRST box on top: panels come last, in reverse creation order, so the case sits under the LCD
# and screws and none of them hide a control in Live.
panels = [b for b in boxes if b["box"]["maxclass"] == "panel"]
boxes[:] = [b for b in boxes if b["box"]["maxclass"] != "panel"] + panels[::-1]


def write():
    """Writes the .maxpat (for reading/diffing) and the unfrozen .amxd next to this script."""
    text = json.dumps(patcher, indent=1, ensure_ascii=False)
    with open(os.path.join(HERE, f"{NAME}.maxpat"), "w") as f:
        f.write(text)
    body = text.encode()
    amxd = (b"ampf" + struct.pack("<I", 4) + b"mmmm" + b"meta" + struct.pack("<I", 4) + struct.pack("<I", 0)
            + b"ptch" + struct.pack("<I", len(body)) + body)
    with open(os.path.join(HERE, f"{NAME}.amxd"), "wb") as f:
        f.write(amxd)
    print(f"wrote {NAME}.amxd ({len(boxes)} boxes, {len(lines)} lines, {len(amxd)} bytes)")


if __name__ == "__main__":
    write()
