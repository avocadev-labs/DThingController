// dthing_route.js: READ-ONLY view of this track's MIDI To. The D-Thing has no MIDI out, so the device can't confirm
// the hardware; it can only tell you whether its notes and CCs leave Live towards the DOREMiDi cable.
// Never writes routing: the user's MIDI setup stays exactly as they made it.
autowatch = 0;
inlets = 1;
outlets = 1;

// Shown on the device's blue LCD: plain LCD white when routed, yellow when not.
var OK_COLOR = [0.88, 0.92, 1.0, 1.0];
var WARN_COLOR = [1.0, 0.86, 0.25, 1.0];
var trackApi = null;

/**
 * Pulls the display name out of whatever LiveAPI returns for a routing property.
 * @param raw  the array from LiveAPI.get / an observer callback (a JSON string or name tokens)
 * @return the routing's display name, or "" when none is set
 */
function routeName(raw) {
    var text = [].concat(raw).join(" ");
    var match = /"display_name"\s*:\s*"([^"]*)"/.exec(text);
    return match ? match[1] : "";
}

/**
 * Decides what the status line says for a given MIDI To.
 * @param name  the track's MIDI To display name
 * @return [ok (bool), text]
 */
function statusFor(name) {
    if (/doremidi/i.test(name)) return [true, "MIDI To: " + name + "  ✓"];
    // Avocado MIDI Hub publishes the DOREMiDi cable under its assigned instrument's name.
    if (/syntrx/i.test(name)) return [true, "MIDI To: " + name + "  ✓ (Avocado MIDI Hub → DOREMiDi)"];
    if (name === "" || /^no output$/i.test(name)) return [false, "MIDI To: none  →  set this track's MIDI To = DOREMiDi"];
    return [false, "MIDI To: " + name + "  →  the D-Thing is on DOREMiDi"];
}

function report() {
    if (!trackApi) return;
    var status = statusFor(routeName(trackApi.get("output_routing_type")));
    outlet(0, "textcolor", status[0] ? OK_COLOR : WARN_COLOR);
    outlet(0, "set", status[1]);
}

// Called by live.thisdevice once the Live API is safe to use.
function bang() {
    trackApi = new LiveAPI(report, "this_device canonical_parent");
    trackApi.property = "output_routing_type";
    report();
}

if (typeof module !== "undefined") module.exports = { routeName: routeName, statusFor: statusFor };
