#!/bin/sh
# Rebuilds the patcher and runs the structure + byte-path + routing-status checks.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
python3 -W error "$ROOT/tests/test_patcher.py" | grep -E "FAIL|ALL PASS"
