#!/usr/bin/env python3
"""Checks the generated D-Thing patcher: structure, parameters, and the exact bytes each control sends
(a tiny Max message simulator for the objects the device uses, since Max itself can't run here)."""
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


# ------------------------------------------------------------------ structure
for l in LINES:
    src, dst = BOXES.get(l["source"][0]), BOXES.get(l["destination"][0])
    ok = src and dst and l["source"][1] < src["numoutlets"] and l["destination"][1] < dst["numinlets"]
    check(ok, f"line {l['source']} -> {l['destination']} uses existing outlet/inlet")
kinds = [b["box"]["maxclass"] for b in PATCHER["boxes"]]
check(kinds.index("panel") == len(kinds) - kinds.count("panel"), "panels are last (drawn underneath)")
longnames = [b["saved_attribute_attributes"]["valueof"]["parameter_longname"] for b in BOXES.values()
             if b.get("parameter_enable")]
check(len(longnames) == len(set(longnames)), f"{len(longnames)} parameter longnames are unique")
check(not any(b.get("text", "").startswith("node.script") for b in BOXES.values()), "no node.script (pure Max)")
for b in BOXES.values():
    if b.get("presentation"):
        x, y, w, h = b["presentation_rect"]
        check(x >= 0 and y >= 0 and x + w <= PATCHER["devicewidth"] + 0.5 and y + h <= 169,
              f"{b.get('text') or b.get('varname') or b['maxclass']} fits the device")


# ------------------------------------------------------------------ simulator
class Sim:
    """Depth-first Max message passing: outlets fire right to left, like Max."""

    def __init__(self):
        self.sent = []
        self.state = {}

    def emit(self, oid, outlet, value):
        for l in LINES:
            if l["source"] == [oid, outlet]:
                self.recv(l["destination"][0], l["destination"][1], value)

    def recv(self, oid, inlet, v):
        b = BOXES[oid]
        cls, text = b["maxclass"], b.get("text", "")
        args = text.split()[1:]
        st = self.state.setdefault(oid, {})
        if isinstance(v, str) and v.startswith("active "):
            st["active"] = int(v.split()[1])
        elif cls in ("live.tab", "live.numbox"):
            if v != "bang":
                st["v"] = v
            initial = b["saved_attribute_attributes"]["valueof"].get("parameter_initial", [0])[0]
            self.emit(oid, 0, st.get("v", initial))
        elif cls == "live.text":
            self.emit(oid, 0, v)
        elif cls == "message":
            self.emit(oid, 0, int(text) if text.lstrip("-").isdigit() else text)
        elif cls == "comment":
            st["text"] = v
        elif cls != "newobj":
            return
        elif text.startswith("route 1 bang"):
            self.emit(oid, 0 if v == 1 else 1 if v == "bang" else 2, v)
        elif text.startswith(("+ ", "- ", "* ")):
            if inlet == 1:
                st["arg"] = v
                return
            a = st.get("arg", int(args[0]))
            self.emit(oid, 0, v + a if text[0] == "+" else v - a if text[0] == "-" else v * a)
        elif text.startswith("== "):
            self.emit(oid, 0, int(v == int(args[0])))
        elif text.startswith("sel "):
            outs = [int(a) for a in args]
            self.emit(oid, outs.index(v) if v in outs else len(outs), "bang" if v in outs else v)
        elif text.startswith("prepend "):
            self.emit(oid, 0, f"{args[0]} {v}")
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
        elif text.startswith("gate"):
            if inlet == 0:
                st["open"] = v
            elif st.get("open", int(args[1]) if len(args) > 1 else 0):
                self.emit(oid, 0, v)
        elif text == "iter":
            for x in v:
                self.emit(oid, 0, x)
        elif text == "midiout":
            self.sent.append(v)
        elif text.startswith("delay"):
            self.emit(oid, 0, "bang")
        elif text == "live.thisdevice":
            self.emit(oid, 0, "bang")


def run(actions, ready=True, sim=None):
    sim = sim or Sim()
    if ready:
        sim.recv(by_text("live.thisdevice")[0], 0, "bang")
    for target, value in actions:
        sim.recv(by_varname(target), 0, value)
    return sim.sent


check(run([("Length", 3)], ready=False) == [], "nothing is sent before the load gate opens")
check(run([("Length", 3)]) == [0xB0, 16, 48], "LENGTH position 4 -> B0 10 30")
check(run([("Pattern", 7)]) == [0xB0, 17, 112], "PATTERN position 8 -> B0 11 70")
check(run([("Clock", 0)]) == [0xB0, 18, 0], "CLOCK ×1 -> B0 12 00")
check(run([("Channel", 5), ("Clock", 5)]) == [0xB4, 18, 80], "channel 5 -> CC on B4")
check(run([("Step1", 1)]) == [0x90, 60, 100, 0x90, 60, 0], "STEP 1 -> C note on + off")
check(run([("Channel", 2), ("Step7", 1)]) == [0x91, 70, 100, 0x91, 70, 0], "STEP 7 -> B♭ on channel 2")
sent = run([("Resend", 1)])
check(sent == [0xB0, 16, 112, 0xB0, 17, 0, 0xB0, 18, 0], "RESEND sends initial CC16, CC17, CC18 once each")
check(run([("Step3", 0)]) == [], "releasing a step button sends nothing")


def hint_text(sim):
    return " ".join(sim.state.get(b, {}).get("text", "") for b, x in BOXES.items()
                    if x["maxclass"] == "comment" and x.get("presentation_rect", [0, 0])[1] == 123)


check(run([("ClockSource", 1), ("Length", 3), ("Clock", 2), ("Resend", 1)]) == [],
      "SWITCH = EXTERNAL: no CCs, no RESEND")
check(run([("ClockSource", 2), ("Step2", 1)]) == [0x90, 62, 100, 0x90, 62, 0], "SWITCH = INTERNAL: steps still sent")
check(run([("ClockSource", 1), ("Step8", 1)]) == [0x90, 71, 100, 0x90, 71, 0], "SWITCH = EXTERNAL: steps still sent")
sim = Sim()
run([("Length", 3), ("ClockSource", 2)], sim=sim)
check(sim.state[by_varname("Length")].get("active") == 0 and sim.state[by_varname("Resend")].get("active") == 0,
      "SWITCH = INTERNAL greys out the CC rows and RESEND")
check("Internal" in hint_text(sim), f"SWITCH = INTERNAL hint: {hint_text(sim)!r}")
sim.sent.clear()
run([("ClockSource", 0)], sim=sim)
check(len(sim.sent) == 9 and sim.sent[:3] == [0xB0, 16, 48] and sim.state[by_varname("Length")].get("active") == 1,
      "back to MIDI re-enables and resends the stored CCs")
check(run([("ClockSource", 1)], ready=False) == [], "SWITCH recall while loading sends nothing")
hints = [b.get("text", "") for b in BOXES.values() if b["maxclass"] == "message" and b["text"].startswith("set ")]
check(len(hints) == 6 and not any(c in h for h in hints for c in ",;$"), "6 hint messages, no Max separators")

# ------------------------------------------------------------------ routing-status logic (node)
js = subprocess.run(["node", "-e", """
const r = require(process.argv[1]);
const t = (n) => JSON.stringify(r.statusFor(n));
console.log([
  r.routeName(['{"output_routing_type": {"display_name": "DOREMiDi", "identifier": 7}}']) === 'DOREMiDi',
  r.routeName([]) === '',
  r.statusFor('DOREMiDi')[0] === true,
  r.statusFor('SYNTRX II')[0] === true,
  r.statusFor('No Output')[0] === false,
  r.statusFor('Midihub MH-04DM4S6 A')[0] === false,
].join(' '));
""", os.path.join(DEVICE, "dthing_route.js")], capture_output=True, text=True)
results = js.stdout.split()
check(len(results) == 6 and all(r == "true" for r in results), f"route status logic (node): {js.stdout.strip() or js.stderr}")

print(f"\n{'FAILED ' + str(len(failures)) if failures else 'ALL PASS'}")
sys.exit(1 if failures else 0)
