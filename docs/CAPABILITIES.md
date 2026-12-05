# D-Thing capability matrix

What this device can and cannot do with a Serendipity Synths **D-Thing** (standalone, Model B, firmware 1.9), and how
sure we are. Sources:

- **DOC**: the official pages ([D-Thing](https://thewessens.net/Serendipity/DFAMThing.html),
  [Quick Start](https://thewessens.net/DFAMThing/DFAMThingQuickStart.html),
  [Firmware Update](https://thewessens.net/Serendipity/DFAMThingUpdate.html)), read 2026-11-02.
- **FW**: static disassembly of `DFAM2_1.9.hex` (the current Model B firmware), 2026-11-02. Read-only; nothing was
  flashed. Addresses are flash addresses in that file.
- **HW**: heard or seen on the real unit. On 2026-11-02 the user confirmed that `dthing_diag` "works" (Start/Stop/
  Continue/CC/notes sent over DOREMiDi), but did not report each message separately, so nothing below is marked HW yet.

The unit has a 5-pin MIDI **input only**. FW: the UART transmitter is switched off right after `Serial.begin(31250)`
(UCSR0B &= ~TXEN0 at 0x3B72), and nothing writes MIDI data. Nothing the unit does can ever be reported back. Every
"state of the unit" on the panel is therefore **assumed**.

## 1. Directly controllable over MIDI

| Feature | Message | Condition | Status |
|---|---|---|---|
| Pattern length 1–8 | CC16, value 0–15 = 1 step, 16–31 = 2 … 112–127 = 8 | Clock switch = MIDI Clock; **ignored while Custom plays** (FW 0x28DE) | DOC + FW |
| Pattern type | CC17 bands 0–6 = Normal, Reverse, Bounce, Odds & Evens, Shuffle, Random, Custom; band 7 ignored | MIDI Clock | DOC (CC no.) + FW (order, menu table at 0x6A0C) |
| Clock factor | CC18 bands 0–6 = ÷4, ÷3, ÷2, ×1, ×2, ×3, ×4 (slow → fast); band 7 ignored. Applied at the next PPQN boundary | MIDI Clock | DOC (CC no.) + FW (0x2930, setter 0x17C6). **Not** the button order the docs list |
| Run from step 1 | MIDI Start 0xFA | MIDI Clock | DOC + FW |
| Run from current step | MIDI Continue 0xFB | MIDI Clock | DOC + FW |
| Stop | MIDI Stop 0xFC | MIDI Clock | DOC + FW |
| Step clock | MIDI Clock 0xF8, a step every PPQN × factor ticks | MIDI Clock | DOC + FW |
| Play step n | Note-on (vel > 0): C D E F G A B♭ B = steps 1–8, any octave | The unit's **MIDI Mode** menu item is selected (FW 0x275C); works with any Clock switch position | DOC + FW |
| Notes C# D# F# G# | DOC: "next step of the last pattern". FW: table entry 0xFF; the disassembly read says they're ignored | MIDI Mode | **Conflict: needs a HW test** |
| Reset to step 1 | MIDI Start (step 1), or note C in MIDI Mode | as above | DOC |

Not handled (FW): Song Position Pointer 0xF2 (dropped), note-off, pitch bend, velocity. Channel filter: 1–7 or omni
(button 8 in MIDI Mode). This device can send on channels 1–16; 8–16 only reach a unit set to omni.

## 2. Hardware only (no MIDI path)

| Feature | How on the unit |
|---|---|
| Clock switch (Internal / External / MIDI) | Physical switch. The panel's CLOCK SWITCH **mirrors** it; it doesn't set it |
| RUN button, tap-to-reset | Front panel. Pressing it is never seen by Live |
| Align Step 1 (menu) / long-press alignment (fw ≥ 1.7) | Control encoder menu / hold the current DFAM step's button with both stopped |
| Tap Tempo, Tempo pot | Front panel (Internal clock) |
| Swing toggle | Control menu. FW: alternating ± ticks/3 |
| Microtiming Set/Clear/Save/Restore/Return (±60/180 beat) | Microtiming submenu |
| Multistep Set/Clear/Save/Restore/Return (1–8) | Multistep submenu |
| Custom sequence entry (≤ 16 steps) | "Enter Custom" menu item (CC17 band 6 only *plays* the saved one) |
| MIDI channel | Buttons 1–7 / 8 = omni, while in MIDI Mode |
| System configuration: Run/Stop output vs cycle pulse (alt Run), internal clock range (fine / up to 5000 bpm), MIDI PPQN 6/12/24 (FW: EEPROM byte 6, table {24,12,6}), encoder 2/4 | Hold Control at power-up |
| Advance out, Run/Stop out, Reset CV in, Trigger in | Jacks |

## 3. Simulated or sequenced by this device

| Feature | What the device does | Label on the panel |
|---|---|---|
| Transport | Live's transport is the one source of truth. RUN = `start_playing` (Shift: `continue_playing`) / `stop_playing`; Live's **MIDI Sync** (Prefs › DOREMiDi › Sync ON) turns it into F8/FA/FB/FC | OBSERVED (Live) / SENT TO LIVE · WAITING / UNIT … (ASSUMED) |
| Step playhead, unit mode | Predicted from Live's song time × clock factor × 24 / unit PPQN, from step 1 on Start or after the last step on Continue. Only for Normal/Reverse/Bounce/Odds & Evens: the unit's Shuffle permutation and Custom order can't be read | PREDICTED (dimmer red) |
| APP sequencer | Sends MIDI Mode notes on a 1/12-beat grid with the panel's pattern, length, clock factor, **swing, microtiming, Multistep repeats, Custom order (≤ 16)**. One step ahead through `[pipe]`, so early offsets work. The unit's own microtiming/multistep memory is never touched | SENT (full red: the note really left) |
| Editors (Set, Clear, Save, Restore, Return) | Same actions as the hardware submenus, applied to the APP program; stored with the Live set | "edits the APP sequencer" |
| Incoming clip MIDI | Notes/CCs on the track pass through and are shown (IN light, LCD message, step flash) | IN … |
| BOP mode (BopPad) | AVO BOP's engine turns BopPad hits into step notes (quadrant → step) and Velocity/Pressure/Radius into CC16/17/18 bands, live, on the device's channel. Only MIDI remapping inside Max: **nothing is written to the BopPad** | BOPPAD (the step the map sent) |

APP sequencer requirement: the unit must be **stopped** (DOC: while it runs, its clock decides when a note's step
fires). With Live Sync ON and the Clock switch on MIDI, Live's Start would run it. So use APP SEQ with the switch on
INT/EXT and RUN off, or with Sync off.

BOP mode: step notes act in MIDI Mode with any switch position; the CC destinations only with the switch on MIDI,
which BOP assumes. With Live playing and Sync ON the unit then runs on Live's clock and a hit picks the next step
(DOC: its clock decides when). Keep Live stopped for hits that sound at once.

## 4. Pending verification

| Item | Why open | How to check |
|---|---|---|
| CC16/17/18 mappings above | FW-confirmed, not yet heard | Turn each knob; the unit's LCD shows pattern/length, BPM gets '*' |
| Black-key notes | DOC and FW read disagree | Send C#; does the DFAM advance? |
| What Live sends when starting mid-song (Start vs SPP+Continue) | Live behaviour, not documented here; SPP is ignored by the unit anyway | Watch the unit's step after Live starts from bar 5 |
| Predicted step vs the real step | No feedback exists; alignment depends on the DFAM/D-Thing step-1 alignment | Watch the DFAM's step LEDs against the panel |
| NOT CONNECTED overlay: `[midiinfo]` inside Live lists the real CoreMIDI outputs, names match Live's MIDI To names | Built and tested in node/simulators only | Load in Live; unplug the DOREMiDi, wait 2 s |
| jsui panel, Blob parameter, tempo-relative metro inside Live | Built and tested in node/simulators only | Load the device in Live |
| BOP mode: editor window floats/opens via [pcontrol], hidden jsui Blob saves the map, BopPad → step + CC by ear | Built and tested in node/simulators only | Load in Live, BopPad on MIDI From, click BOP, hit each quadrant, set Pressure → Clock Mult |
| Unit flag at FW RAM 0x010E (gates Stop/Continue) | Unidentified | — |
| Play as Keys | Removed in fw 1.7; deliberately not exposed | — |
