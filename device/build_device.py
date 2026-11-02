#!/usr/bin/env python3
"""build_device.py — generates 'D-Thing.maxpat' and 'D-Thing.amxd' (Max MIDI Effect). Edit this, never the patcher.

Signal paths (docs/DECISIONS.md):
  CC16/17/18  live.tab index -> x16 (the D-Thing reads the high bits: 0,16,…,112) -> [status CC value] -> CC gate
              -> load gate -> iter -> midiout -> the track's MIDI To (DOREMiDi)
  SWITCH      mirrors the D-Thing's hardware Clock switch (no MIDI message sets it). The unit only reads CCs in MIDI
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
W, H = 540, 169
PY = 400  # patching y offset for UI boxes, so logic stays below the presentation area
LOAD_GATE_MS = 1000  # Live recalls parameters while loading; nothing reaches the hardware until this has passed

BG = [0.07, 0.07, 0.075, 1.0]
EDGE = [0.24, 0.24, 0.25, 1.0]
CAP = [0.15, 0.15, 0.16, 1.0]
WHITE = [0.95, 0.95, 0.95, 1.0]
GREY = [0.55, 0.55, 0.57, 1.0]
ACCENT = [0.98, 0.66, 0.18, 1.0]

CC_ROWS = [  # (cc, label, parameter longname, tab items, initial index)
    (16, "LENGTH", "D-Thing Length", [str(i) for i in range(1, 9)], 7),
    (17, "PATTERN", "D-Thing Pattern", [str(i) for i in range(1, 9)], 0),
    (18, "CLOCK", "D-Thing Clock Mult", ["×1", "×2", "×3", "×4", "×1", "÷2", "÷3", "÷4"], 0),
]
CLOCK_SOURCES = ["MIDI", "EXTERNAL", "INTERNAL"]  # the D-Thing's Clock switch positions
MODE_HINTS = [  # (line 1, line 2) per Clock switch position; no commas/semicolons, they split Max messages
    ("MIDI Clock: CCs + steps. Clock and Start/Stop = Live Prefs › MIDI Output DOREMiDi › Sync ON.",
     "Live's transport runs the D-Thing. CLOCK ×/÷ multiplies Live's tempo."),
    ("External: the analog Trigger In sets the pace. Only the steps (notes) are sent.",
     "CCs + Start/Stop are ignored here - set length/pattern and Run on the unit. Running steps wait for a trigger."),
    ("Internal: the Tempo knob (or tap tempo) sets the pace. Only the steps (notes) are sent.",
     "CCs + Start/Stop are ignored here - set length/pattern and Run on the unit. Running steps wait for a beat."),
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
def panel(x, y, w, h, color):
    return box("panel", x, y + PY, w, h, pres=[x, y, w, h], mode=0, bgcolor=color, bgfillcolor_type="color",
               bgfillcolor_color=color, bordercolor=EDGE, border=1, rounded=4, numinlets=1, numoutlets=0)


def label(text, x, y, w, size=7.0, color=GREY, bold=0):
    return box("comment", x, y + PY, w, size + 6, text, pres=[x, y, w, size + 6], fontsize=size, fontname="Arial",
               fontface=bold, textcolor=color, numinlets=1, numoutlets=0)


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


def button(text, x, y, w, h, name, long):
    """Momentary live.text, visible to Live so it can be MIDI/Push mapped."""
    return box("live.text", x, y + PY, w, h, pres=[x, y, w, h], mode=0, text=text, texton=text, fontsize=8.0,
               fontname="Arial Bold", numinlets=1, numoutlets=2, outlettype=["", ""], parameter_enable=1, varname=name,
               saved_attribute_attributes=param(name, long, 2, ["0", "1"]), bgcolor=CAP, bgoncolor=ACCENT,
               activebgcolor=CAP, activebgoncolor=ACCENT, textcolor=WHITE, textoncolor=BG, bordercolor=EDGE,
               focusbordercolor=WHITE)


def tab(items, x, y, w, h, name, long, initial):
    return box("live.tab", x, y + PY, w, h, pres=[x, y, w, h], fontsize=8.0, fontname="Arial Bold", numinlets=1,
               numoutlets=3, outlettype=["", "", "float"], parameter_enable=1, num_lines_patching=1,
               num_lines_presentation=1, mode=0, spacing_x=1.0, spacing_y=1.0, varname=name,
               saved_attribute_attributes=param(name, long, 2, items, [initial]), bgcolor=CAP, bgoncolor=ACCENT,
               activebgcolor=CAP, activebgoncolor=ACCENT, textcolor=WHITE, textoncolor=BG, bordercolor=EDGE,
               focusbordercolor=WHITE)


def numbox(x, y, w, h, name, long, lo, hi, initial):
    return box("live.numbox", x, y + PY, w, h, pres=[x, y, w, h], fontsize=8.0, fontname="Arial Bold", numinlets=1,
               numoutlets=2, outlettype=["", "float"], parameter_enable=1, varname=name, textcolor=WHITE,
               activeslidercolor=ACCENT, tricolor=GREY, bordercolor=EDGE, focusbordercolor=WHITE,
               saved_attribute_attributes=param(name, long, 1, None, [initial], {"parameter_mmin": lo,
                                                                               "parameter_mmax": hi}))


def pressed(ui, x, y):
    """live.text sends 1 on press; 'bang' covers mapped triggers. Returns the outlet-0/1 router."""
    r = newobj("route 1 bang", x, y, 1, 3, w=80)
    line(ui, r)
    return r


# ================================================================== presentation
panel(0, 0, W, H, BG)
label("D-THING", 8, 4, 80, 11.0, WHITE, 1)
status = label("MIDI To: …", 92, 7, 250, 8.0, GREY)
label("SWITCH", 350, 7, 34, 7.5, GREY, 1)
mode = tab(CLOCK_SOURCES, 386, 4, 146, 16, "ClockSource", "D-Thing Clock Switch", 0)
for row, (cc, text, long, items, initial) in enumerate(CC_ROWS):
    y = 28 + 24 * row
    label(f"{text}  CC{cc}", 8, y + 3, 80, 7.5, GREY, 1)
    CC_ROWS[row] = (cc, tab(items, 92, y, 440, 18, text.capitalize(), long, initial))
label("STEP  note", 8, 103, 80, 7.5, GREY, 1)
steps = [button(f"{i + 1}  {n}", 92 + 55.5 * i, 100, 52, 18, f"Step{i + 1}", f"D-Thing Step {i + 1}")
         for i, n in enumerate(STEP_NAMES)]
label("CH", 8, 129, 20, 7.5, GREY, 1)
chan = numbox(30, 126, 34, 18, "Channel", "D-Thing MIDI Channel", 1, 16, 1)
resend = button("RESEND", 70, 126, 56, 18, "Resend", "D-Thing Resend CCs")
hints = [label(text, 134, y, 400, 7.0, GREY) for text, y in zip(MODE_HINTS[0], (123, 134))]
label("Set SWITCH to match the unit's Clock switch. Steps need the D-Thing's MIDI Mode and work with every switch "
      "position. CC positions 0,16,…,112 (fw ≥ 1.3).", 8, 150, 526, 6.5, GREY)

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


# The D-Thing ignores CCs outside MIDI Clock, so they only pass while SWITCH = MIDI.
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

# SWITCH: right outlet first, so the gate is open before the MIDI-only resend fires.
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
        "clock multiplier (CC18) as automatable 8-position selectors, plus steps 1-8 as notes (C D E F G A B♭ B). "
        "SWITCH mirrors the unit's Clock switch: MIDI sends CCs + steps; EXTERNAL and INTERNAL send steps only. "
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

# Max draws the FIRST box on top: background panels must come last or they hide every control in Live.
boxes.sort(key=lambda b: b["box"]["maxclass"] == "panel")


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
