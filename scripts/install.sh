#!/bin/sh
# Builds and installs the device into Live's User Library. The .amxd is unfrozen: its scripts and the PERF window
# abstraction must stay next to it.
# In Live, delete an already-loaded D-Thing device and drag it in again to pick up a new build.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$HOME/Music/Music Production/Samples/User Library/Presets/MIDI Effects/Max MIDI Effect/D-Thing"
python3 -W error "$ROOT/device/build_device.py" >/dev/null
mkdir -p "$DEST"
cp "$ROOT/device/D-Thing.amxd" "$ROOT/device/dthing_route.js" "$ROOT/device/dthing_panel.js" \
   "$ROOT/device/dthing_engine.js" "$ROOT/device/dthing_perf.maxpat" "$ROOT/device/dthing_perf.js" \
   "$ROOT/device/dthing_bop.js" "$ROOT/device/dthing_bop_editor.js" "$DEST/"
echo "installed -> $DEST"
