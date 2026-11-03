# CLAUDE.md — DThingController

Coding guidelines: @~/private-projects/claude-infra/global/guidelines/max-for-live.md, @~/private-projects/claude-infra/global/guidelines/hardware.md

Max for Live **MIDI Effect** that draws the Serendipity Synths D-Thing (DFAM Thing) as a lit hardware panel (RUN, LCD,
8 step keys, LENGTH/PATTERN/CLOCK knobs) with an APP sequencer and a BOP mode. The unit has DIN MIDI input only, so the
panel labels state as OBSERVED / COMMANDED / PREDICTED / SENT / ASSUMED. Stack: Max for Live (jsui, js), Python generator, Node tests.

Team rules (clean code, structure, token efficiency, git workflow) come from the global `CLAUDE.md`; this file only adds
what is specific to this project.

## Branches

`main` is an empty initial commit and lags far behind. Most advanced and INSTALLED: `bop-mode` (71747a1, off `hardware-ui`).
In flight: `hardware-ui` (180db15), `connection-status` (46209ac), `worktree-m4l-device` (ee3686c, old tab UI restyle),
`wip/uncommitted-2026-11-03` (c82c711, snapshot of uncommitted work in the main checkout). All unmerged, no remote.

## Commands (quiet variants — always use these)

| Task | Command |
|---|---|
| All checks (rebuild, patcher sim, JS) | `scripts/test.sh 2>&1 \| tail -n 40` |
| Build + install into Live's User Library | `scripts/install.sh` |
| Panel preview PNGs (build/preview-*.png) | `node tests/render_preview.js` |
| Re-vendor AVO BOP engine/editor | `python3 device/sync_avobop.py <AvoBop checkout>` |

## Architecture (one line)

`device/js/{model,panel,engine}.js` are concatenated by `device/build_device.py` into the jsui scripts and the patcher; Live's transport (LiveAPI) is the source of truth, hidden Live params hold state.

## Where things live

```
device/   build_device.py, js/ (sources), dthing_route.js, sync_avobop.py, avobop/ (vendored), D-Thing.amxd (generated)
scripts/  test.sh, install.sh
tests/    test_patcher.py, test_js.js, max_stubs.js, render_preview.js
docs/     CAPABILITIES.md (DOC/FW/pending), DECISIONS.md
```

## Conventions specific to this project

- Edit `build_device.py` and `device/js/*.js`. Never edit generated `D-Thing.maxpat`/`.amxd`/`dthing_panel|engine|perf|bop*.js`/`dthing_perf.maxpat`, nor `device/avobop/*` (AVO BOP build output; `SOURCE` names the commit).
- Don't claim hardware state the unit cannot report; use the label vocabulary above.

## Workflow

- Decisions: `docs/DECISIONS.md`. Plan: `docs/PLAN.md` once created by /plan-project.

## Gotchas

- Unfrozen .amxd: sibling .js/.maxpat files must stay next to it. Delete the loaded device in Live and re-drag after installing.
- Panels must be last in the patcher's `boxes` (Max draws the first box on top).
- Never opened in Live. Unverified there: jsui drawing, Blob param saving, tempo-relative metro, `[midiinfo]` listing real CoreMIDI ports.
- The unit must be stopped for the APP sequencer. Docs vs firmware conflict on black-key notes: test on hardware.
