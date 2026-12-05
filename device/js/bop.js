// bop.js — BOP mode: the BopPad plays the D-Thing through AVO BOP's mapping engine. A hidden jsui (never drawn) that
// owns the BOP map as a stored Blob parameter, so the map is saved with the Live set and survives every mode change.
// build_device.py prepends device/avobop/avobop_engine.js (AVO BOP's core.js, vendored by sync_avobop.py), so the
// rules, validation and the editor window are AVO BOP's own; this file only connects them to the D-Thing device.
// Inlet messages (names chosen not to collide with the engine's global functions, which Max would call instead):
//   bopmode <switch index>   the mode parameter; 3 = BOP. Leaving BOP closes held notes, the map stays
//   bopbyte <n>              [midiin] bytes (only reach here in BOP)
//   bopchannel <1-16>        the device's MIDI Channel: everything BOP sends goes out on it
//   bopopen                  open (or bring forward) the floating editor
//   edit <path> <json> / editorready   from the AVO BOP editor window
//   bopimport <path> / bopexport <path> from the file dialogs
// Outlet 0: midi <bytes…> (load gate -> midiout) · editor <json> · editorwin prepare|open · opendialog · savedialog ·
//           bopsay <text> (the panel's LCD message row).
autowatch = 0;
inlets = 1;
outlets = 1;

var BOP_MODE = 3;               // the mode parameter's BOP index (model.js BOP_SOURCE)
var SMOOTH_TICK_MS = 10;        // core.js defines smoothing per 10 ms
var MONITOR_LINES = 12;         // the editor's MONITOR page
var FILE_CHUNK = 16000;         // Max's File string calls are limited to 32767 characters

var bopMap = defaultPreset("dthing");
var engine = createState(bopMap);
var parser = createParser();
var bop = { on: false, channel: 1, slot: 0, monitor: [] };
var smoothTask = null;
var editorTask = null;
var EDITOR_REFRESH_MS = 120;    // the MONITOR page follows playing at this rate, not per byte

// ================================================================== stored with the Live set

function getvalueof() { return JSON.stringify(bopMap); }

function setvalueof(text) {
    var raw;
    try { raw = JSON.parse(String(text)); } catch (e) { return; }
    adopt(raw);
}

/** Validates a map (recall, import, reset) and installs it; a Rytm preset is refused. Returns true when accepted. */
function adopt(raw) {
    var res = validatePreset(raw);
    if (!res.ok) { say(res.errors[0]); return false; }
    if (res.preset.target !== "dthing") { say("REFUSED: RYTM PRESET"); return false; }
    bopMap = res.preset;
    dispatch(loadPreset(engine, bopMap));
    if (res.errors.length) say("BOP MAP: " + res.errors.length + " FIXED");
    mapChanged();
    return true;
}

function mapChanged() {
    notifyclients();     // the Blob parameter: Live marks the set as changed and stores the new map
    sendEditor();
}

// ================================================================== mode, input, output

function bopmode(index) {
    var on = index === BOP_MODE;
    if (on === bop.on) return;
    bop.on = on;
    if (on) loadPreset(engine, bopMap);  // forget the last values sent: the panel's knobs may have moved CC16-18 since
    else {
        dispatch(allNotesOff(engine));   // nothing left hanging; the map itself is kept for the next BOP
        parser = createParser();
    }
    smoothing(on);
}

function bopchannel(ch) { bop.channel = clamp(Math.round(ch), 1, 16); }

function bopbyte(b) {
    if (!bop.on) return;
    var msg = parser.feed(b);   // realtime, SysEx and system bytes are dropped here: no clock or transport passes
    if (!msg) return;
    monitor("IN  " + hex(msg));
    dispatch(handleInput(engine, msg));
    sendEditorSoon();
}

/** Every outgoing message, rewritten onto the device's MIDI Channel (the unit listens on one channel). */
function dispatch(out) {
    for (var i = 0; i < out.length; i++) {
        var bytes = onChannel(out[i].bytes, bop.channel);
        monitor("OUT " + hex(bytes));
        outlet(0, ["midi"].concat(bytes));
    }
}

function onChannel(bytes, ch) {
    return bytes.map(function (b) { return b >= 0x80 && b < 0xF0 ? (b & 0xF0) | (ch - 1) : b; });
}

function smoothing(on) {
    if (!smoothTask) {
        smoothTask = new Task(function () { dispatch(tick(engine, SMOOTH_TICK_MS)); }, this);
        smoothTask.interval = SMOOTH_TICK_MS;
    }
    if (on) smoothTask.repeat(); else smoothTask.cancel();
}

// ================================================================== the AVO BOP editor window

function bopopen() {
    outlet(0, "editorwin", "prepare");
    outlet(0, "editorwin", "open");
    sendEditor();
}

function editorready() { sendEditor(); }

function sendEditorSoon() {
    if (!editorTask) editorTask = new Task(sendEditor, this);
    editorTask.schedule(EDITOR_REFRESH_MS);
}

function sendEditor() {
    outlet(0, "editor", JSON.stringify({ preset: bopMap, slot: bop.slot, monitor: bop.monitor, helpers: [],
        midiTo: null, midiToCh: null }));
}

/** "edit <path> <json value>": one validated change, live at once (no Send step). "@…" = view and file commands. */
function edit(path, jsonValue) {
    var value;
    try { value = JSON.parse(String(jsonValue)); } catch (e) { value = String(jsonValue); }   // Max may drop quotes
    if (path === "@slot") { bop.slot = clamp(value, 0, SLOTS - 1); sendEditor(); return; }
    if (path === "@reset") { adopt(defaultPreset("dthing")); return; }
    if (path === "@import") { outlet(0, "opendialog"); return; }
    if (path === "@export") { outlet(0, "savedialog"); return; }
    var res = applyEdit(bopMap, path, value);
    if (!res.ok) { say(res.errors[0] || "EDIT REFUSED"); sendEditor(); return; }
    bopMap = res.preset;      // swapped in place: held notes still end on the note they started
    engine.preset = bopMap;
    mapChanged();
}

function bopimport(path) {
    var text = readText(String(path));
    if (text === null) { say("CAN'T READ FILE"); return; }
    try { if (adopt(JSON.parse(text))) say("IMPORTED " + bopMap.name); } catch (e) { say("NOT JSON"); }
}

function bopexport(path) {
    var p = String(path);
    if (!/\.json$/i.test(p)) p += ".avobop.json";
    say(writeText(p, JSON.stringify(bopMap, null, 1)) ? "EXPORTED" : "CAN'T WRITE FILE");
}

function readText(path) {
    var f = new File(path, "read", "TEXT");
    if (!f.isopen) return null;
    var text = "";
    while (f.position < f.eof) text += f.readstring(Math.min(FILE_CHUNK, f.eof - f.position));
    f.close();
    return text;
}

function writeText(path, text) {
    var f = new File(path, "write", "TEXT");
    if (!f.isopen) return false;
    for (var i = 0; i < text.length; i += FILE_CHUNK) f.writestring(text.substring(i, i + FILE_CHUNK));
    f.eof = f.position;
    f.close();
    return true;
}

// ================================================================== messages

function say(text) {
    monitor("! " + text);
    outlet(0, "bopsay", String(text).toUpperCase());
}

function monitor(line) {
    bop.monitor.push(line);
    if (bop.monitor.length > MONITOR_LINES) bop.monitor.shift();
}

function hex(bytes) {
    return bytes.map(function (b) { return (b < 16 ? "0" : "") + b.toString(16).toUpperCase(); }).join(" ");
}
