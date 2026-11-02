#!/bin/bash
# Rebuilds the device, then runs the patcher checks (structure, byte paths, routing status) and the JS checks
# (model rules, APP sequencer timing, panel behaviour). Prints only failures and the summary lines.
set -o pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
status=0
python3 -W error "$ROOT/tests/test_patcher.py" | grep -E "FAIL|ALL PASS" || status=1
node "$ROOT/tests/test_js.js" | grep -E "FAIL|ALL PASS" || status=1
exit $status
