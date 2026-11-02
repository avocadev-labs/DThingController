# device/js

Sources of the two generated scripts (`build_device.py` concatenates them and escapes them to ASCII):

| File | Role | Ends up in |
|---|---|---|
| `model.js` | Every D-Thing rule and the device's state as pure functions: CC bands, step orders, Multistep cursor, swing/microtiming offsets, transport state (observed / commanded / predicted), LCD text, program storage, connection status. No Max calls. | both |
| `panel.js` | The jsui: draws the panel (mgraphics), mouse/wheel input, LiveAPI transport + tempo observers, messages to the patcher. | `dthing_panel.js` |
| `engine.js` | The APP sequencer: scheduler-thread step timing from the 40-tick metro, notes out through `[pipe]`. | `dthing_engine.js` |

ES5 only (Max's classic JS engine). `model.js` exports for node via `module.exports`; `tests/max_stubs.js` stubs
`mgraphics`, `Task`, `LiveAPI` and `outlet` to run the generated scripts in node.
