# D-Thing Controller (Max for Live)

A Max for Live **MIDI Effect** that draws the Serendipity Synths D-Thing (DFAM Thing) as a lit hardware panel: RUN,
LCD, eight step keys, LENGTH / PATTERN / CLOCK knobs and the Clock switch. The unit has a 5-pin DIN MIDI input only
(here via the DOREMiDi cable) and never answers, so the panel says what is observed, sent, predicted or assumed.
Modes: EXT | MIDI | INT | BOP (BopPad via AVO BOP's vendored engine and editor), plus an APP step sequencer.

**Status:** work in progress. The usable code is on branch `bop-mode` (`main` is an empty commit). Installed to Live's
User Library but not yet opened in Live.

## Build and install

    scripts/test.sh       # rebuild + patcher simulator + JS checks
    scripts/install.sh    # copies into User Library/Presets/MIDI Effects/Max MIDI Effect/D-Thing

Delete a loaded D-Thing device in Live and drag it in again after installing.

## Requirements

- macOS, Ableton Live with Max for Live, Python 3, Node.
- D-Thing with MIDI switch on (channel 1 or omni), on a DOREMiDi interface; Live's MIDI output Sync on for clock/transport.

Capabilities and limits: `docs/CAPABILITIES.md`; design notes: `docs/DECISIONS.md` (on the `bop-mode` branch).
