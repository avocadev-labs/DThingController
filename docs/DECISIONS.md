# Decisions

- **Pure Max, no node.script / helper.** The SYNTRX II device's Node→patch outlets never arrived in Live (cause unknown);
  this device needs nothing Node offers, so it avoids that path entirely. The panel and the APP sequencer use Max's
  built-in [jsui]/[js].
- **Clock from Live's MIDI Sync, not generated.** Live's Sync output already sends F8 and FA/FB/FC with the transport,
  which is exactly what the D-Thing documents; a MIDI effect's `midiout` is not a dependable path for realtime bytes.
- **One transport state: Live's.** RUN calls `start_playing` / `continue_playing` / `stop_playing`; the lamp, LCD and
  step lights all read the same LiveAPI-observed state. A press shows as *commanded* until Live confirms it (warning
  after 800 ms). The unit has no MIDI out (firmware: UART TX disabled), so its state is only ever *assumed*, and its
  own RUN button can't be detected. Nothing is generated twice, so there is no clock feedback loop.
- **Routing is read, never written.** The user asked that MIDI routing not be modified; `dthing_route.js` only observes
  the track's MIDI To and reports it to the panel.
- **CC value = option × 16, in firmware band order.** Docs: "uses the high byte … changes at 0, 16, 32, 48". The docs
  don't say which band is which option; the fw 1.9 disassembly does (docs/CAPABILITIES.md). CC18 runs ÷4 … ×4, *not*
  the button order the docs list, so the earlier CLOCK labels were wrong and were replaced. Band 7 of CC17/CC18 is
  ignored by the unit, so those knobs have 7 positions. Being confirmed by the firmware, the mapping is fixed rather than
  configurable.
- **Load gate (1 s).** Live recalls parameters on load; without the gate a set would retune the D-Thing on open.
- **SWITCH mirrors the hardware Clock switch.** No MIDI message reads or sets it, and the D-Thing ignores CCs and
  Start/Stop outside MIDI Clock, so EXTERNAL/INTERNAL gate the CCs off and resend them on the way back to MIDI.
- **One jsui panel over hidden Live parameters.** The parameters stay the source of truth (automation, recall, Push);
  the panel sets them and draws their echo, so every path (click, automation, recall) is the same. The cost: hidden
  parameters can't be MIDI-mapped by clicking them in Live's map mode.
- **Connection = the path, not the unit.** The D-Thing never answers and isn't a CoreMIDI device, so "connected" means
  only: a DOREMiDi port is listed (pure Max `[midiinfo]`, polled every 2 s), the track's MIDI To is that cable or
  Avocado MIDI Hub's D-Thing port, and, when the Hub names any of the cable-sharing instruments (D-Thing, SYNTRX II,
  DB-01), a D-Thing port exists. The Hub's assignment prefs aren't readable from Max, so the virtual port names stand in
  for them. DOREMiDi UMH hub ports are a different interface and don't count as the cable. Unit power can't be
  detected. While the state is unknown (nothing reported yet, or `[midiinfo]` lists nothing) the panel is not greyed.
- **Model / panel / engine split, concatenated at build.** `js/model.js` holds every rule as pure functions (node-tested);
  `build_device.py` prepends it to `panel.js` and `engine.js`, since Max's classic JS has no module loader. Generated
  scripts are escaped to plain ASCII so the engine's source encoding can't garble ×, ÷, ♭.
- **Predicted, not invented.** In unit mode the lit step is a prediction from Live's clock (dimmer red, "PREDICTED");
  Shuffle, Random and Custom aren't predicted at all because their order lives in the unit.
- **APP sequencer instead of fake hardware editing.** Swing, microtiming, Multistep and Custom entry are hardware-menu
  only. Rather than pretend to edit them, the device can play the unit note-by-note in MIDI Mode with those timings.
  It schedules one step ahead through [pipe] on a 40-tick tempo-relative metro, so early offsets work and timing stays
  in the scheduler thread.
- **Program stored as a Blob parameter on the jsui.** Editor values, Save/Restore snapshots, unit PPQN and UNIT/APP mode
  live with the Live set, not in a file or browser-style storage.
- **Performance toggles are Live parameters (program v3).** SYNC BPM, SYNC RUN, APP SEQ and SWING were blob-only, so
  they couldn't be automated, Push-mapped or Macro-mapped. They are now Automated live.toggles; the panel sends
  "<field> 0|1" and draws their echo, like the CC knobs. The blob keeps a copy for the APP sequencer. On load a
  recalled parameter wins over the blob; a v1/v2 blob (set saved before the parameters existed) is pushed into the
  parameters once, at live.thisdevice, after Live's recall.
- **Push banks are written into the patcher's parameter table** (`parameters.parameterbanks`, names = longnames), not
  built at run time with [live.banks]: static, diffable, tested. Not yet checked on a Push (**[U]** key format).
- **960 px wide, nothing under 8.5 px.** The extra 180 px hold the shared SYNC/TRANSPORT strip and a status column
  that doesn't shrink text. Labels never shrink below 8.5 px; a long one is cut with "…" (`elideText`). State words
  are 12 px, keys 16-18 px tall, LEDs r ≥ 3.5. The node stub measures text with Arial Bold-like widths so the cut
  happens in tests and previews where it would in Max.
- **Redraw on change.** The frame task only polls Live's song position (33 ms playing, 250 ms idle) and repaints when
  the shown state changes (`shownKey`) or something animates (press, flash, pending blink, beat pulse); events repaint
  directly. The static shell is drawn once into a 2x offscreen image (`MGraphics` + `Image`); hit rects are rebuilt
  only when the page or clock source changes. Same look and behaviour, a fraction of the main-thread paints.
- **PERF window = an abstraction opened with [pcontrol], fed by the panel.** `dthing_perf.maxpat` sits next to the
  .amxd (like the scripts) and is instantiated inside the device, so a reload recreates it with the device and multiple
  instances never share send names. Its jsui has no Live access: the panel sends "perf state <json>" only when the
  shown state changed. "perf prepare" sends `window flags float` + `window exec` to its [thispatcher] before
  [pcontrol] opens it, so Live stays full-screen. Open/closed is the Stored-only PERF VIEW parameter: an open window
  reopens after load or reload (once Live is ready). The window's own close button can't be observed, so only its
  CLOSE key (or Shift-click on PERF VIEW) clears that. Not yet tried in Live (**[U]**: float + reload behaviour).
- **BOP = a fourth value of the existing mode parameter, appended.** "D-Thing Clock Switch" keeps its longname and
  indexes 0-2 (MIDI/EXTERNAL/INTERNAL), so saved sets, automation and Push banks stay valid; only the panel draws the
  order EXTERNAL | MIDI | INTERNAL | BOP. BOP is treated as MIDI Clock (CC gate open, predictions, LCD BPM) because the
  BOP map's CC destinations only act there; the unit's real switch can't be read, so this is an assumption.
- **AVO BOP's engine and editor are vendored, not re-implemented.** `sync_avobop.py` copies AVO BOP's generated
  `avobop_engine.js` (its core.js + parameter DBs) and `avobop_editor.js` into `device/avobop/` with the source commit;
  the build prepends the engine to `js/bop.js` and copies the editor byte-for-byte as `dthing_bop_editor.js` (renamed so
  Max's search path can't pick AVO BOP's own copy of another version). The D-Thing as an output lives in AVO BOP's
  preset `target: "dthing"` (AVO BOP docs/MAPPING.md), so both devices share one rule set and one fixture file.
  Committed copies keep this repo buildable without an AVO BOP checkout.
- **The BOP map lives in a hidden jsui with its own Blob parameter** (D-Thing BOP Map), not in the panel's program:
  the panel's program format stays as it is, the map is AVO BOP's JSON preset unchanged (import/export interchange),
  and mode changes never touch it. The editor window is a view: edits come back as "edit <path> <json>", are validated
  by AVO BOP's `applyEdit` and act at once. Entering BOP clears the engine's "last value sent" memory (the panel's
  knobs may have moved CC16-18 meanwhile); leaving BOP closes held notes.
- **No duplicate routing, no second transport.** In BOP the clip passthrough is gated off (the BopPad's raw notes would
  double every hit), the APP sequencer's notes are gated off, the engine's parser drops realtime/SysEx/system bytes,
  and RESYNC sends no Start/Stop: Live's MIDI Sync remains the only clock and transport. Every BOP message goes through
  the same load gate (nothing during the first second) and is rewritten onto the device's MIDI Channel.
- **The editor window = [p bopeditor] opened with [pcontrol], floated like the PERF window.** Embedded rather than an
  abstraction file, as in AVO BOP, so it travels inside the .amxd; its data arrives through an inlet (no send names).
  Clicking BOP opens it; automation or the wheel switching to BOP never pops a window. Not tried in Live (**[U]**).
- **BopPad hardware configuration is out of scope by design.** BOP is live remapping inside Max only; nothing is sent to
  the BopPad (no preset/SysEx write was implemented or verified), and the UI says so.
- **CV output = a second, separate device (`cv/`, "DFAM CV", Max Instrument), not a mode of the panel.** A MIDI effect
  cannot output audio, and `build_device.py` builds one patcher at import, so a variant would mean restructuring it.
  The panel device already speaks "one note = one step"; DFAM CV sits after it on the track and turns those notes
  into ADV/CLOCK pulse bursts (1-8 pulses = forward distance, same step = a whole lap). The panel stays untouched and
  any clip or keyboard can play the DFAM too. CC16-18 and Start/Stop mean nothing to it: use the APP sequencer.
- **Pulses = `[line~]` 0 -> n through `[cos~]`, negative half kept.** One message makes exactly n square pulses with
  sample-accurate spacing and a low rest level; no `[metro]`/`[uzi]` timing in the burst. The output goes to the
  track's Audio To (no in-device routing): the user points it at a DC-coupled output (UCX II).
- **The DFAM's step is ASSUMED.** No jack reports it. DFAM AT shows the assumed step and a click corrects it; it is a
  Hidden parameter so the per-note updates stay out of Live's undo history. A note arriving while a burst is still
  playing is dropped: restarting the ramp would lose pulses and the position with them.
- **Unverified on hardware (**[U]**):** whether the UCX II's level crosses the ADV/CLOCK threshold on an unbalanced
  cable, the shortest pulse the DFAM counts (default 1 ms, dial 0.2-5 ms), whether the in-between steps of a burst
  are audible, how Live folds the stereo track into a mono Ext. Out, and the device itself in Live.
