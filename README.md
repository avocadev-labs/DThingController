# D-Thing Controller (Max for Live)

A MIDI effect that draws the Serendipity Synths **D-Thing** (DFAM Thing) as a lit hardware panel: RUN button,
LCD, eight step keys, LENGTH / PATTERN / CLOCK knobs and the Clock switch. The unit has a 5-pin DIN MIDI **input only**
(here on the DOREMiDi cable) and never answers, so the panel says what is observed, sent, predicted or assumed.

| Command | What |
|---|---|
| `scripts/test.sh` | rebuild + patcher simulator (bytes per path) + JS checks (model, APP sequencer, panel) |
| `scripts/install.sh` | rebuild + copy to User Library › Presets › MIDI Effects › Max MIDI Effect › D-Thing |
| `node tests/render_preview.js` | draws the panel in a few states and the PERF window to `build/preview-*.png` (no Max needed) |

Edit `device/build_device.py` and `device/js/*.js`. Never edit the generated `D-Thing.maxpat` / `.amxd` /
`dthing_panel.js` / `dthing_engine.js` / `dthing_perf.js` / `dthing_perf.maxpat`. What the unit can do over MIDI and what it can't:
[docs/CAPABILITIES.md](docs/CAPABILITIES.md). Design notes: [docs/DECISIONS.md](docs/DECISIONS.md).

## Setup in Live
1. Put **D-Thing** on a MIDI track and set the track's **MIDI To = DOREMiDi**.
2. Preferences › Link/Tempo/MIDI › Output **DOREMiDi**: **Sync ON** (clock + Start/Stop/Continue follow Live's transport).
3. On the unit: the small MIDI switch on, channel 1 (or omni), and the **MIDI Mode** menu item for the step notes.
4. Set the panel's **CLOCK SWITCH** to where the unit's Clock switch is (MIDI isn't able to read or set it).
5. **SETUP** page: enter the unit's MIDI PPQN (System Configuration, default 24) so the predicted steps keep time.

## The panel
- **RUN**: starts/stops **Live's** transport (Shift-click = Continue). Dark = stopped, red with glow = playing, dim
  ember = paused mid-song (Continue resumes), blinking amber ring = sent to Live and not yet confirmed. Live's MIDI Sync
  turns it into Start/Continue/Stop. The unit only follows in MIDI Clock; its own RUN button is never seen.
- **LCD**: pattern and length (top right) like the unit, then clock source, Live BPM (`*` when a clock factor applies),
  factor and run state. Sent CCs and incoming clip notes show briefly on row 2.
- **SYNC/TRANSPORT strip** (right edge, same order on every Avocado device): Live's RUN lamp + **BPM** (shows Live's
  tempo and, in MIDI Clock with SYNC BPM on, sets it: drag up/down or scroll, Shift = 10 BPM), **SYNC BPM**, **SYNC
  RUN** (RUN and the APP sequencer follow Live's transport; off = both stay out of it), **RESYNC** (resends the three
  CCs and, in MIDI Clock, restarts the unit on Live's next bar, or stops it at once while Live is stopped), Live's
  **bar.beat**, the lit **STEP n/8**, and the **UNIT** state word. Colours: red = playing/sent, green = confirmed/on,
  amber = pending, ember = paused, grey = off; a **hollow outline = assumed** (the unit never reports back).
- **PERF VIEW** (bottom of the strip): opens a floating window with big BPM, pattern / length / clock, bar.beat, eight
  step lights (filled = sent, ring = predicted) and the transport + unit state, readable from a distance. Click again to
  bring it to the front; Shift-click or its CLOSE key closes it. Open/closed is saved with the set, so it reopens on
  load (closing it with the window's own close button leaves it set to reopen).
- **Order strip**: one cycle of the step order, with the current position lit, and a label saying how sure the light
  is (PREDICTED / SENT / UNIT CLOCK / READY).
- **Step keys 1–8**: PLAY page = play that step (MIDI Mode note). LED + red cap = current step (bright = really sent,
  dim = predicted), warm backlight = inside the length, ×n badge = Multistep repeats.
- **Knobs** (drag or wheel): LENGTH CC16, PATTERN CC17, CLOCK CC18. Sent only with CLOCK SWITCH = MIDI ("CC OFF").
- **UNIT SEQ / APP SEQ**: the unit runs its own pattern on Live's clock, or this device plays it step by step with
  swing, microtiming, repeats and Custom orders (unit stopped; see CAPABILITIES §3).
- **CUSTOM / TIMING / REPEAT** pages: editors for the APP sequencer, with the hardware's Set / Clear / Save / Restore /
  Return actions. TIMING: wheel (Shift ×5) or drag sideways; double-click/RESET STEP = 0. Saved with the Live set.
- **SETUP**: unit PPQN, channel, RESEND CCs (after power-cycling the unit).
- Status: MIDI To (read-only), channel, IN / OUT / CLK lights. They show what left Live, never a reply.
- **NOT CONNECTED**: the panel greys over (controls keep working) while the path to the unit is missing, and clears by
  itself within ~2 s: NO DOREMiDi (cable unplugged), NO MIDI TO, MIDI TO ELSEWHERE, or CABLE ASSIGNED ELSEWHERE
  (Avocado MIDI Hub has the cable under SYNTRX II / DB-01, not D-Thing). A switched-off D-Thing on a plugged-in cable
  can't be detected: the unit never answers.

Live parameters (automation, Push, rack Macros): Length, Pattern, Clock Mult, Clock Switch, MIDI Channel, Resend,
Step 1–8, and **Sync BPM, Sync Run, App Seq, Swing** (these four lived only in the saved program before; a set saved
then moves its values into the parameters on load). Push/Move banks: **MAIN** (Length, Pattern, Clock Mult, Clock
Switch, App Seq, Swing, Sync BPM, Sync Run), **STEPS** (Step 1–8), **SETUP** (MIDI Channel, Resend). Nothing is sent
for the first second after loading, so opening a set doesn't push values.
