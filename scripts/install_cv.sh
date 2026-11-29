#!/bin/sh
# Builds and installs the DFAM CV device (cv/) into Live's User Library. The .amxd is unfrozen: dfam_cv.js must stay
# next to it. In Live, delete an already-loaded DFAM CV device and drag it in again to pick up a new build.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$HOME/Music/Music Production/Samples/User Library/Presets/Instruments/Max Instrument/DFAM CV"
python3 -W error "$ROOT/cv/build_cv.py" >/dev/null
mkdir -p "$DEST"
cp "$ROOT/cv/DFAM CV.amxd" "$ROOT/cv/dfam_cv.js" "$DEST/"
echo "installed -> $DEST"
