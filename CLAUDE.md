# CLAUDE.md — DThingController

A Max for Live MIDI Effect that draws the Serendipity Synths D-Thing as a hardware-style panel and drives it over
DIN MIDI (CC16–18 selectors, step notes, an APP step sequencer, a BOP mode where a BopPad plays it via AVO BOP).
The unit never answers over MIDI, so the device only shows state it observed, sent, predicted or assumed.

## Branches

`main` is an empty initial commit. The code lives on unmerged branches; the most advanced is `bop-mode`
(`cv-out` is the same commit plus uncommitted CV work in its worktree). Feature worktrees are in `.claude/worktrees/`.
Everything below describes `bop-mode`.

## Commands

| Task | Command |
|---|---|
| Rebuild + all checks (patcher simulator, JS) | `scripts/test.sh` (prints only FAIL lines and `ALL PASS`) |
| Build + install into Live's User Library | `scripts/install.sh` |
| Build only | `python3 -W error device/build_device.py` |
| Panel preview images → `build/preview-*.svg/.png` | `node tests/render_preview.js` |
| Re-vendor AVO BOP engine + editor | `python3 device/sync_avobop.py [AvoBop checkout]` |

Needs Python 3 and Node. No package manager, linter or CI config in the repo.

## Structure

```
device/build_device.py   generates D-Thing.maxpat/.amxd and the dthing_*.js scripts; the patcher wiring lives here
device/js/               ES5 sources (model, draw, panel, perf, engine, bop) — see device/js/README.md
device/dthing_route.js   hand-written, read-only LiveAPI observer of the track's MIDI To
device/sync_avobop.py    copies AVO BOP's engine/editor into device/avobop/ (SOURCE records the commit)
scripts/                 test.sh, install.sh
tests/                   test_patcher.py (builds, then simulates the patcher), test_js.js, max_stubs.js, render_preview.js
docs/                    CAPABILITIES.md (what MIDI can and can't do), DECISIONS.md
```

## Conventions

- Edit `build_device.py`, `device/js/*.js` and `dthing_route.js`. Never edit generated files: `D-Thing.maxpat`,
  `D-Thing.amxd`, `dthing_panel|engine|perf|bop|bop_editor.js`, `dthing_perf.maxpat`, or anything in `device/avobop/`.
- JavaScript is ES5 only (Max's classic `js`/`jsui` engine): `var`, no arrow functions.
- `model.js` holds the D-Thing rules as pure functions with no Max calls, so node tests can `require` it.
- Pure Max objects only: no `node.script`, no helper process (docs/DECISIONS.md).
- MIDI routing is read, never written. Live's transport (LiveAPI) is the one source of truth for run state.
- Hidden Live parameters hold device state; the panel sets them and draws their echo.
- Never claim hardware state the unit can't report; label it observed / commanded / predicted / sent / assumed.
- Python scripts run with `-W error`. Comments explain why, often citing the docs or firmware.
- Record design choices in `docs/DECISIONS.md`.

## Gotchas

- The `.amxd` is unfrozen: its sibling `.js`/`.maxpat` files must sit next to it (install.sh copies them all).
- After installing, delete the loaded D-Thing device in Live and drag it in again.
- Max draws the first box in the patcher's `boxes` on top (see build_device.py).
- `build/` and `__pycache__/` are gitignored output.
