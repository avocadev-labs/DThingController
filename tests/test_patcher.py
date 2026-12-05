#!/usr/bin/env python3
"""Checks the generated D-Thing patcher: structure, parameters, and the exact bytes each path sends
(a tiny Max message simulator for the objects the device uses, since Max itself can't run here). The panel's own
logic (jsui) is covered by tests/test_js.js; here the jsui is a recorder plus a source of outlet messages."""
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEVICE = os.path.join(ROOT, "device")
subprocess.run([sys.executable, "-W", "error", os.path.join(DEVICE, "build_device.py")], check=True,
               stdout=subprocess.DEVNULL)
with open(os.path.join(DEVICE, "D-Thing.maxpat")) as f:
    PATCHER = json.load(f)["patcher"]
BOXES = {b["box"]["id"]: b["box"] for b in PATCHER["boxes"]}
LINES = [l["patchline"] for l in PATCHER["lines"]]
failures = []


def check(cond, what):
    print(("PASS " if cond else "FAIL ") + what)
    if not cond:
        failures.append(what)


def by_varname(name):
    return next(i for i, b in BOXES.items() if b.get("varname") == name)


def by_text(text):
    return [i for i, b in BOXES.items() if b.get("text") == text]


def by_prefix(prefix):
    return next(i for i, b in BOXES.items() if b.get("text", "").startswith(prefix))


PANEL = next(i for i, b in BOXES.items() if b.get("filename") == "dthing_panel.js")
BOP = next(i for i, b in BOXES.items() if b.get("filename") == "dthing_bop.js")
BOP_WIN = by_text("p bopeditor")[0]
BOP_PC = next(l["source"][0] for l in LINES if l["destination"] == [BOP_WIN, 0])

# ------------------------------------------------------------------ structure
for l in LINES:
    src, dst = BOXES.get(l["source"][0]), BOXES.get(l["destination"][0])
    ok = src and dst and l["source"][1] < src["numoutlets"] and l["destination"][1] < dst["numinlets"]
    check(ok, f"line {l['source']} -> {l['destination']} uses existing outlet/inlet")
params = {b["varname"]: b["saved_attribute_attributes"]["valueof"] for b in BOXES.values() if b.get("parameter_enable")}
longnames = [v["parameter_longname"] for v in params.values()]
check(len(longnames) == len(set(longnames)), f"{len(longnames)} parameter longnames are unique")
expected = {"Length", "Pattern", "Clock", "ClockSource", "Channel", "Resend", "Program"} | {f"Step{i}" for i in range(1, 9)}
expected |= {"SyncBPM", "SyncRun", "AppSeq", "Swing", "PerfView", "BopMap"}
check(set(params) == expected, f"every earlier parameter is kept, plus Program, the toggles and BopMap: {sorted(params)}")
check(params["ClockSource"]["parameter_enum"] == ["MIDI", "EXTERNAL", "INTERNAL", "BOP"]
      and params["ClockSource"]["parameter_longname"] == "D-Thing Clock Switch",
      "mode parameter: BOP appended (saved sets keep MIDI/EXTERNAL/INTERNAL), same longname for automation")
check(params["BopMap"]["parameter_type"] == 3 and params["BopMap"]["parameter_invisible"] == 1
      and BOXES[BOP]["maxclass"] == "jsui" and not BOXES[BOP].get("presentation"),
      "BOP map = stored-only Blob parameter on a hidden jsui (saved with the Live set)")
for name, initial in (("SyncBPM", 1), ("SyncRun", 1), ("AppSeq", 0), ("Swing", 0)):
    v = params[name]
    check(v["parameter_invisible"] == 0 and v["parameter_enum"] == ["off", "on"] and v["parameter_initial"] == [initial],
          f"{name} is an Automated on/off parameter, default {initial}")
table = PATCHER["parameters"]
banks = table["parameterbanks"]
by_long = {v["parameter_longname"] for v in params.values()}
check([banks[k]["name"] for k in sorted(banks)] == ["MAIN", "STEPS", "SETUP"], "Push banks: MAIN, STEPS, SETUP")
check(all(len(b["parameters"]) == 8 and all(n == "-" or n in by_long for n in b["parameters"]) for b in banks.values()),
      "each bank has 8 slots naming real parameters")
automated = {v["parameter_longname"] for v in params.values() if v["parameter_invisible"] == 0}
banked = {n for b in banks.values() for n in b["parameters"] if n != "-"}
check(banked == automated, f"every Automated parameter is in a bank: {sorted(automated - banked)}")
check(all(table[bid][0] == BOXES[bid]["saved_attribute_attributes"]["valueof"]["parameter_longname"]
          for bid in BOXES if BOXES[bid].get("parameter_enable")), "parameter table lists every parameter box")
check(params["Program"]["parameter_type"] == 3 and params["Program"]["parameter_invisible"] == 1,
      "Program = stored-only Blob parameter on the panel")
check(params["Clock"]["parameter_enum"] == ["÷4", "÷3", "÷2", "×1", "×2", "×3", "×4"]
      and params["Clock"]["parameter_initial"] == [3], "CLOCK options in CC18 band order (fw 1.9), default ×1")
check(len(params["Pattern"]["parameter_enum"]) == 7 and params["Pattern"]["parameter_enum"][6] == "Custom",
      "PATTERN = the 7 CC17 bands (band 7 is ignored by the unit, not offered)")
check(not any(b.get("text", "").startswith("node.script") for b in BOXES.values()), "no node.script (pure Max)")
presented = [b for b in BOXES.values() if b.get("presentation")]
check(len(presented) == 1 and presented[0]["maxclass"] == "jsui", "the jsui panel is the only presentation object")
check(presented[0]["presentation_rect"] == [0, 0, PATCHER["devicewidth"], 169], "panel fills the device (169 px tall)")
check(BOXES[PANEL]["filename"] == "dthing_panel.js", "panel loads the generated dthing_panel.js")
check(params["PerfView"]["parameter_invisible"] == 1, "PERF VIEW is Stored Only (UI state, reopens with the set)")
for name in ("dthing_panel.js", "dthing_engine.js", "dthing_perf.js", "dthing_bop.js", "dthing_bop_editor.js"):
    with open(os.path.join(DEVICE, name), "rb") as f:
        data = f.read()
    check(all(c < 128 for c in data), f"{name} is plain ASCII")


# ------------------------------------------------------------------ simulator
class Sim:
    """Depth-first Max message passing: outlets fire right to left, like Max. Messages are ints, 'bang' or lists."""

    def __init__(self):
        self.sent = []
        self.state = {}
        self.panel = []      # messages the jsui received
        self.engine = []     # messages the APP sequencer js received
        self.perfwin = []    # messages [pcontrol] received
        self.perf = []       # (inlet, message) the PERF window abstraction received
        self.bop = []        # messages the BOP host jsui received
        self.bopwin = []     # (inlet, message) [p bopeditor] received

    def emit(self, oid, outlet, value):
        for l in LINES:
            if l["source"] == [oid, outlet]:
                self.recv(l["destination"][0], l["destination"][1], value)

    def recv(self, oid, inlet, v):
        b = BOXES[oid]
        cls, text = b["maxclass"], b.get("text", "")
        args = text.split()[1:]
        st = self.state.setdefault(oid, {})
        if cls == "jsui":
            (self.bop if oid == BOP else self.panel).append(v)
        elif cls in ("live.tab", "live.numbox", "live.toggle"):
            if v != "bang":
                st["v"] = v
            initial = b["saved_attribute_attributes"]["valueof"].get("parameter_initial", [0])[0]
            self.emit(oid, 0, st.get("v", initial))
        elif cls == "live.text":
            self.emit(oid, 0, v)
        elif cls == "message":
            self.emit(oid, 0, int(text) if text.lstrip("-").isdigit() else text)
        elif cls != "newobj":
            return
        elif text == "pcontrol":
            if oid == BOP_PC:
                self.bopwin.append((0, v))
            else:
                self.perfwin.append(v)
        elif text == "p bopeditor":
            self.bopwin.append((inlet, v))
        elif text == "dthing_perf":
            self.perf.append((inlet, v))
        elif text.startswith("js dthing_engine"):
            self.engine.append(v)
        elif text.startswith("js "):
            return
        elif text.startswith("route 1 bang"):
            self.emit(oid, 0 if v == 1 else 1 if v == "bang" else 2, v)
        elif text.startswith("route "):
            words = v if isinstance(v, list) else [v]
            if words[0] in args:
                rest = words[1:]
                self.emit(oid, args.index(words[0]), rest[0] if len(rest) == 1 else rest or "bang")
            else:
                self.emit(oid, len(args), v)
        elif text.startswith("prepend "):
            self.emit(oid, 0, args + (v if isinstance(v, list) else [v]))
        elif text.startswith("unpack"):
            for k in reversed(range(len(args))):
                self.emit(oid, k, v[k])
        elif text.startswith(("+ ", "- ", "* ")):
            if inlet == 1:
                st["arg"] = v
                return
            a = st.get("arg", int(args[0]))
            self.emit(oid, 0, v + a if text[0] == "+" else v - a if text[0] == "-" else v * a)
        elif text.startswith("== "):
            self.emit(oid, 0, int(v == int(args[0])))
        elif text.startswith("!= "):
            self.emit(oid, 0, int(v != int(args[0])))
        elif text.startswith("sel "):
            outs = [int(a) for a in args]
            self.emit(oid, outs.index(v) if v in outs else len(outs), "bang" if v in outs else v)
        elif text.startswith("i "):
            if inlet == 1:
                st["v"] = v
            else:
                self.emit(oid, 0, st.get("v", int(args[0])))
        elif text.startswith("t "):
            for k in reversed(range(len(args))):
                self.emit(oid, k, "bang" if args[k] == "b" else v)
        elif text.startswith("pack"):
            vals = st.setdefault("vals", [int(a) for a in args])
            vals[inlet] = v
            if inlet == 0:
                self.emit(oid, 0, list(vals))
        elif text.startswith("makenote"):
            for vel in (int(args[0]), 0):  # note-on, then the scheduled note-off
                self.emit(oid, 1, vel)
                self.emit(oid, 0, v)
        elif text.startswith("pipe"):
            if inlet == 0 and isinstance(v, list):
                self.emit(oid, 0, v[0])     # the delay is the engine's business; the pitch comes out
        elif text.startswith("gate"):
            if inlet == 0:
                st["open"] = v
            elif st.get("open", int(args[1]) if len(args) > 1 else 0):
                self.emit(oid, 0, v)
        elif text == "iter":
            for x in v:
                self.emit(oid, 0, x)
        elif text == "midiin":
            self.emit(oid, 0, v)
        elif text == "midiout":
            self.sent.append(v)
        elif text == "midiparse":
            buf = st.setdefault("buf", [])
            buf.append(v)
            if len(buf) == 3:
                kind = buf[0] & 0xF0
                if kind == 0x90:
                    self.emit(oid, 0, buf[1:])
                elif kind == 0xB0:
                    self.emit(oid, 2, buf[1:])
                buf.clear()
        elif text.startswith("delay"):
            self.emit(oid, 0, "bang")
        elif text == "live.thisdevice":
            self.emit(oid, 0, "bang")
        elif text == "midiinfo":
            for msg in ("clear", ["append", "DOREMiDi"], ["append", "D-THING"]):
                self.emit(oid, 0, msg)


def ready(sim=None):
    sim = sim or Sim()
    sim.recv(by_text("live.thisdevice")[0], 0, "bang")
    sim.panel.clear()
    return sim


def panel_says(sim, *msg):
    sim.emit(PANEL, 0, list(msg))
    return sim


def param(sim, name, value):
    sim.recv(by_varname(name), 0, value)
    return sim


check(panel_says(Sim(), "cc", 16, 48).sent == [], "nothing is sent before the load gate opens")
check(panel_says(ready(), "cc", 17, 64).sent == [0xB0, 17, 64], "panel 'cc 17 64' -> B0 11 40")
check(panel_says(param(ready(), "Channel", 5), "cc", 18, 80).sent == [0xB4, 18, 80], "channel 5 -> CC on B4")
check(panel_says(ready(), "note", 60).sent == [0x90, 60, 100, 0x90, 60, 0], "panel 'note 60' -> C note on + off")
check(param(param(ready(), "Channel", 2), "Step7", 1).sent == [0x91, 70, 100, 0x91, 70, 0],
      "STEP 7 parameter -> B♭ on channel 2")
check(param(ready(), "Step3", 0).sent == [], "releasing a step parameter sends nothing")

sim = panel_says(ready(), "length", 3)
check(["param", "length", 3] in sim.panel and sim.state[by_varname("Length")]["v"] == 3,
      "panel 'length 3' sets the Length parameter, which echoes 'param length 3' to the panel")
check(sim.sent == [], "a parameter change alone sends no CC (the panel computes it)")
sim = param(ready(), "Pattern", 4)
check(sim.panel == [["param", "pattern", 4]], "automation of Pattern reaches the panel")
sim = panel_says(ready(), "resend")
check(sim.panel == [["param", "length", 7], ["param", "pattern", 0], ["param", "clock", 3]],
      f"RESEND re-outputs Length, Pattern, Clock to the panel: {sim.panel}")
check(param(ready(), "Resend", 1).panel == sim.panel, "the RESEND parameter does the same")
sim = panel_says(ready(), "cc", 17, 16)
check(["sentmsg", 0xB0, 17, 16] in sim.panel, "what leaves the load gate is echoed to the panel (sentmsg)")

sim = panel_says(ready(), "source", 1)
check(["param", "source", 1] in sim.panel, "panel 'source 1' sets SWITCH, echoed to the panel")
check(panel_says(sim, "cc", 16, 48).sent == [], "SWITCH = EXTERNAL: CCs blocked")
check(panel_says(sim, "note", 71).sent == [0x90, 71, 100, 0x90, 71, 0], "SWITCH = EXTERNAL: steps still sent")
sim.panel.clear()
panel_says(sim, "source", 0)
check(["param", "length", 7] in sim.panel and ["param", "clock", 3] in sim.panel,
      "back to MIDI resends: the CC parameters re-output to the panel")
sim.sent.clear()
check(panel_says(sim, "cc", 16, 48).sent == [0xB0, 16, 48], "back to MIDI: CCs pass again")
check(param(Sim(), "ClockSource", 1).sent == [], "SWITCH recall while loading sends nothing")

sim = panel_says(ready(), "engine", "tempo", 128)
check(sim.engine == [["tempo", 128]], "panel 'engine …' reaches the APP sequencer")
sim = ready()
sim.emit(by_prefix("js dthing_engine"), 0, [64, 120.0])
check(sim.sent == [0x90, 64, 100, 0x90, 64, 0], "APP sequencer [pitch delay] -> pipe -> E note on + off")
metro = by_prefix("metro")
check(BOXES[metro]["text"] == "metro 40 ticks @quantize 40 ticks", "APP metro: 1/12 beat, tempo-relative")
route = by_prefix("route length pattern")
check(BOXES[route]["text"].split()[10] == "raw"
      and any(l["source"] == [route, 9] and l["destination"] == [by_text("gate 1")[0], 1] for l in LINES),
      "panel 'raw' bytes (RESYNC Start/Stop) go through the load gate")
check(any(l["source"][0] == metro and l["destination"][0] == by_prefix("js dthing_engine") for l in LINES),
      "metro drives the APP sequencer")
check(any(l["destination"][0] == metro and BOXES[l["source"][0]].get("text") == "1" for l in LINES),
      "load gate opener turns the metro on")

sim = ready()
for byte in (0x90, 62, 90):
    sim.recv(by_text("midiin")[0], 0, byte)
check(sim.sent == [0x90, 62, 90], "clip notes pass through unchanged")
check(["notein", 62, 90] in sim.panel, "clip notes are copied to the panel")
for byte in (0xB0, 17, 32):
    sim.recv(by_text("midiin")[0], 0, byte)
check(["ccin", 17, 32] in sim.panel, "clip CCs are copied to the panel")

for name, field in (("SyncBPM", "link"), ("SyncRun", "follow"), ("AppSeq", "seq"), ("Swing", "swing")):
    sim = panel_says(ready(), field, 0 if field in ("link", "follow") else 1)
    want = 0 if field in ("link", "follow") else 1
    check(sim.panel == [["param", field, want]] and sim.state[by_varname(name)]["v"] == want and sim.sent == [],
          f"panel '{field}' sets {name}, which echoes 'param {field}' and sends nothing")
    check(param(ready(), name, 1).panel == [["param", field, 1]], f"automation of {name} reaches the panel")

# ------------------------------------------------------------------ PERF window
sim = panel_says(ready(), "perfview", 1)
check(sim.panel == [["param", "perfview", 1]] and sim.sent == [], "panel 'perfview 1' sets PerfView, echoed to the panel")
check(panel_says(ready(), "perfwin", "open").perfwin == ["open"], "panel 'perfwin open' reaches [pcontrol]")
pc = by_text("pcontrol")[0]
perf_box = by_text("dthing_perf")[0]
check(any(l["source"] == [pc, 0] and l["destination"] == [perf_box, 0] for l in LINES), "[pcontrol] drives the PERF window")
sim = panel_says(ready(), "perf", "state", "{}")
check(sim.perf == [(1, ["state", "{}"])], f"panel 'perf state …' reaches the window's data inlet: {sim.perf}")
sim = param(ready(), "PerfView", 1)
sim.panel.clear()
sim.emit(perf_box, 0, "close")
check(sim.panel == [["param", "perfview", 0]], "the window's CLOSE key turns PERF VIEW off")
with open(os.path.join(DEVICE, "dthing_perf.maxpat")) as f:
    PERF = json.load(f)["patcher"]
pb = {b["box"]["id"]: b["box"] for b in PERF["boxes"]}
pl = [l["patchline"] for l in PERF["lines"]]
inlets = sorted((b for b in pb.values() if b["maxclass"] == "inlet"), key=lambda b: b["patching_rect"][0])
check(len(inlets) == 2 and sum(b["maxclass"] == "outlet" for b in pb.values()) == 1, "PERF abstraction: 2 inlets, 1 outlet")
flags = next(b for b in pb.values() if b.get("text", "").startswith("window flags"))
check("window flags float" in flags["text"] and flags["text"].endswith("window exec")
      and any(l["source"][0] == flags["id"] and pb[l["destination"][0]].get("text") == "thispatcher" for l in pl),
      "'prepare' floats the window (thispatcher) before it opens")
pjsui = next(b for b in pb.values() if b["maxclass"] == "jsui")
check(pjsui["filename"] == "dthing_perf.js" and PERF["openinpresentation"] == 1 and pjsui["presentation"] == 1,
      "PERF window shows only its jsui (dthing_perf.js)")
with open(os.path.join(ROOT, "scripts", "install.sh")) as f:
    install = f.read()
check("dthing_perf.maxpat" in install and "dthing_perf.js" in install, "install copies the PERF window files")

# ------------------------------------------------------------------ BOP mode
MIDIIN = by_text("midiin")[0]
sim = param(ready(), "ClockSource", 3)
check(["bopmode", 3] in sim.bop and ["param", "source", 3] in sim.panel, "BOP: the host and the panel hear the mode")
check(["param", "length", 7] in sim.panel, "entering BOP resends the CCs (the unit's switch is assumed on MIDI)")
sim.sent.clear()
for byte in (0x90, 36, 100):
    sim.recv(MIDIIN, 0, byte)
check(sim.sent == [] and [["bopbyte", b] for b in (0x90, 36, 100)] == [m for m in sim.bop if m[0] == "bopbyte"],
      "BOP: the BopPad's bytes go to the BOP map only — nothing passes straight through")
sim.emit(BOP, 0, ["midi", 0x90, 60, 100])
check(sim.sent == [0x90, 60, 100] and ["sentmsg", 0x90, 60, 100] in sim.panel,
      "the map's output leaves through the load gate and is echoed to the panel")
sim.sent.clear()
check(panel_says(sim, "cc", 18, 96).sent == [0xB0, 18, 96], "BOP: panel knobs' CCs still pass")
sim.sent.clear()
sim.emit(by_prefix("js dthing_engine"), 0, [64, 120.0])
check(sim.sent == [], "BOP: the APP sequencer's notes are gated off (no second stream of step notes)")
sim = param(ready(), "ClockSource", 3)
param(sim, "ClockSource", 1)
sim.sent.clear()
for byte in (0x90, 36, 100):
    sim.recv(MIDIIN, 0, byte)
check(sim.sent == [0x90, 36, 100] and ["bopmode", 1] in sim.bop, "leaving BOP: clips pass through again, the host is told")
sim.emit(by_prefix("js dthing_engine"), 0, [64, 120.0])
check(sim.sent[-3:] == [0x90, 64, 0], "and the APP sequencer plays again")
check(param(Sim(), "ClockSource", 3).sent == [], "BOP recalled while loading sends nothing")
sim = Sim()
sim.emit(BOP, 0, ["midi", 0x90, 60, 100])
check(sim.sent == [], "the map's output waits for the load gate too")
sim = param(ready(), "Channel", 5)
check(["bopchannel", 5] in sim.bop, "the MIDI Channel parameter reaches the host (BOP sends on it)")
sim = panel_says(ready(), "bopeditor")
check(sim.bop == ["bopopen"], "panel 'bopeditor' (BOP click / OPEN BOP EDITOR) asks the host to open the editor")
sim = ready()
sim.emit(BOP, 0, ["editorwin", "prepare"])
sim.emit(BOP, 0, ["editorwin", "open"])
sim.emit(BOP, 0, ["editor", "{}"])
check(sim.bopwin == [(1, "prepare"), (0, "open"), (1, ["editor", "{}"])],
      f"host -> float flags, [pcontrol] open, then the map into the window: {sim.bopwin}")
sim.emit(BOP_WIN, 0, ["edit", "quadrants.0.instrument", "3"])
check(["edit", "quadrants.0.instrument", "3"] in sim.bop, "the window's edits go back to the host")
sim.emit(BOP, 0, ["bopsay", "EXPORTED"])
check(["bopsay", "EXPORTED"] in sim.panel, "host notes reach the panel's LCD")
win = BOXES[BOP_WIN]["patcher"]
wb = [b["box"] for b in win["boxes"]]
check(wb[0]["maxclass"] == "textedit" and any(b.get("filename") == "dthing_bop_editor.js" and b.get("presentation")
                                                for b in wb),
      "editor window: AVO BOP's editor jsui in presentation, its search field first (drawn on top)")
check(any("window flags float" in b.get("text", "") for b in wb) and win["openinpresentation"] == 1,
      "editor window floats and opens in presentation")
with open(os.path.join(DEVICE, "avobop", "avobop_editor.js"), "rb") as f, \
        open(os.path.join(DEVICE, "dthing_bop_editor.js"), "rb") as g:
    check(f.read() == g.read(), "dthing_bop_editor.js is AVO BOP's generated editor, byte for byte (reused, not rebuilt)")
check("dthing_bop.js" in install and "dthing_bop_editor.js" in install, "install copies the BOP host and editor")

# ------------------------------------------------------------------ connection poll
poll = by_prefix("metro 2000")
check(any(l["destination"][0] == poll and BOXES[l["source"][0]].get("text") == "1" for l in LINES),
      "load gate opener starts the 2 s MIDI port poll")
sim = ready()
sim.emit(poll, 0, "bang")
check(sim.panel == [["ports", "clear"], ["ports", "append", "DOREMiDi"], ["ports", "append", "D-THING"],
                    "ports done"], f"a poll lists the MIDI outputs to the panel, then closes the list: {sim.panel}")

# ------------------------------------------------------------------ routing-status logic (node)
js = subprocess.run(["node", "-e", """
const r = require(process.argv[1]);
console.log([
  r.routeName(['{"output_routing_type": {"display_name": "DOREMiDi", "identifier": 7}}']) === 'DOREMiDi',
  r.routeName([]) === '',
  r.statusFor('DOREMiDi')[0] === true,
  r.statusFor('D-THING')[0] === true,
  r.statusFor('SYNTRX II')[0] === false,
  r.statusFor('No Output')[0] === false,
  r.statusFor('Midihub MH-04DM4S6 A')[0] === false,
  /^[\\x00-\\x7f]*$/.test(r.statusFor('No Output')[1] + r.statusFor('X')[1] + r.statusFor('SYNTRX II')[1]),
].join(' '));
""", os.path.join(DEVICE, "dthing_route.js")], capture_output=True, text=True)
results = js.stdout.split()
check(len(results) == 8 and all(r == "true" for r in results), f"route status logic (node): {js.stdout.strip() or js.stderr}")

print(f"\n{'FAILED ' + str(len(failures)) if failures else 'ALL PASS'}")
sys.exit(1 if failures else 0)
