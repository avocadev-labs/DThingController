# cv — DFAM CV

A Max **Instrument** that plays the DFAM without the D-Thing hardware: step notes in, ADV/CLOCK pulse bursts out
through a DC-coupled audio interface output (RME UCX II).

| File | Role |
|---|---|
| `build_cv.py` | Generates `DFAM CV.maxpat` / `DFAM CV.amxd`. The signal path is in its docstring. |
| `dfam_cv.js` | Loaded by the device as it is (no build step): pitch → step, pulses to send, the assumed DFAM step. |

Setup: MIDI track = `D-Thing` panel device (APP SEQ on) → `DFAM CV`; track **Audio To** = the Ext. Out wired to the
DFAM's ADV/CLOCK; DFAM sequencer stopped. In TotalMix that output's fader is at 0 dB with no EQ/dynamics and nothing
else routed to it. Never route this track to speakers or headphones: it carries full-scale pulses.

Checks: `scripts/test.sh` (runs `tests/test_cv.js`). Install: `scripts/install_cv.sh`. Not yet tried in Live or on
the DFAM: see the unverified list in `docs/DECISIONS.md`.
