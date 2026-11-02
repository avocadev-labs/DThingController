# D-Thing Controller (Max for Live)

MIDI effect for the Serendipity Synths **D-Thing** (DFAM Thing), which has a 5-pin DIN MIDI **input only**,
here on the DOREMiDi cable.

| Command | What |
|---|---|
| `scripts/test.sh` | rebuild + structure, byte-path simulator and routing-status checks |
| `scripts/install.sh` | rebuild + copy to User Library › Presets › MIDI Effects › Max MIDI Effect › D-Thing |

Edit `device/build_device.py`, never the generated `D-Thing.maxpat` / `.amxd`.

## Setup in Live
1. Put **D-Thing** on a MIDI track and set the track's **MIDI To = DOREMiDi**.
2. Preferences › Link/Tempo/MIDI › Output **DOREMiDi**: **Sync ON** (clock + Start/Stop/Continue follow Live's transport).
3. On the D-Thing: Clock switch = **MIDI Clock**, MIDI/programming switch = MIDI, channel = 1 (or omni, Control+8).

## Controls
- **LENGTH / PATTERN / CLOCK**: CC16 / CC17 / CC18, 8 positions sent as 0,16,…,112 (the D-Thing reads the high bits;
  firmware ≥ 1.3). Automatable. The meaning of each position isn't documented; labels follow the unit's button order.
- **STEP 1–8**: notes C D E F G A B♭ B (docs: "any C = step 1 …", used in the D-Thing's MIDI mode).
- **CH**: MIDI channel for CCs and notes. **RESEND**: sends all three CCs again (after power-cycling the D-Thing).
- The status line shows the track's MIDI To (read-only; the device never changes routing).
- Nothing is sent for the first second after loading, so opening a set doesn't push stored values.

Design notes: [docs/DECISIONS.md](docs/DECISIONS.md). Official docs: https://thewessens.net/Serendipity/DFAMThing.html
