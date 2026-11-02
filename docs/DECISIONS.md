# Decisions

- **Pure Max, no node.script / helper.** The SYNTRX II device's Node→patch outlets never arrived in Live (cause unknown);
  this device needs nothing Node offers, so it avoids that path entirely.
- **Clock from Live's MIDI Sync, not generated.** Live's Sync output already sends F8 and FA/FB/FC with the transport,
  which is exactly what the D-Thing documents; a MIDI effect's `midiout` is not a dependable path for realtime bytes.
- **Routing is read, never written.** The user asked that MIDI routing not be modified; `dthing_route.js` only observes
  the track's MIDI To and colours the status line.
- **CC value = position × 16.** Docs: "uses the high byte of the control value, so the changes occur at 0, 16, 32, 48".
- **Load gate (1 s).** Live recalls parameters on load; without the gate a set would retune the D-Thing on open.
- **SWITCH mirrors the hardware Clock switch.** No MIDI message reads or sets it, and the D-Thing ignores CCs and
  Start/Stop outside MIDI Clock, so EXTERNAL/INTERNAL gate the CCs off (rather than sending into the void and letting
  the device's state drift from the unit) and resend them on the way back to MIDI.
