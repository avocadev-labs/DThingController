# device/js

Sources of the generated scripts (`build_device.py` concatenates them and escapes them to ASCII):

| File | Role | Ends up in |
|---|---|---|
| `model.js` | Every D-Thing rule and the device's state as pure functions: CC bands, step orders, Multistep cursor, swing/microtiming offsets, transport state (observed / commanded / predicted), LCD text, program storage, connection status. No Max calls. | both |
| `draw.js` | mgraphics helpers shared by the two jsuis (gradients, labels with the 8.5 px floor and "…", LEDs, hollow "assumed" outlines). | panel + perf |
| `panel.js` | The jsui: draws the panel (mgraphics, redraw on change, cached 2x shell), mouse/wheel input, LiveAPI transport + tempo + signature observers, messages to the patcher, the PERF window's state. | `dthing_panel.js` |
| `perf.js` | The floating PERF window's jsui: draws the state the panel sends ("state <json>"), CLOSE key. No Live access. | `dthing_perf.js` |
| `engine.js` | The APP sequencer: scheduler-thread step timing from the 40-tick metro, notes out through `[pipe]`. | `dthing_engine.js` |
| `bop.js` | BOP mode's host (hidden jsui): owns the BOP map (Blob parameter), feeds BopPad bytes to AVO BOP's engine, rewrites output onto the device channel, serves the AVO BOP editor window. Prefixed with `../avobop/avobop_engine.js`, not model.js; its message names must not match engine functions. | `dthing_bop.js` |

`dthing_bop_editor.js` is not built from here: it is AVO BOP's generated editor (`device/avobop/avobop_editor.js`, from
`sync_avobop.py`) copied unchanged.

ES5 only (Max's classic JS engine). `model.js` exports for node via `module.exports`; `tests/max_stubs.js` stubs
`mgraphics` (+ offscreen `MGraphics`/`Image`), `Task`, `LiveAPI` and `outlet` to run the generated scripts in node.
