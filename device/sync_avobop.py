#!/usr/bin/env python3
"""sync_avobop.py — copies AVO BOP's generated mapping engine and editor window into device/avobop/, so BOP mode reuses
them unchanged (no second implementation) and this repo still builds without an AVO BOP checkout. Records the AVO BOP
commit in device/avobop/SOURCE. Run after AVO BOP changes; then build_device.py.

Usage: python3 device/sync_avobop.py [AVO BOP checkout]   (default: $AVOBOP_DIR, else ~/github/AvoBop)
"""
import os
import shutil
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
VENDOR = os.path.join(HERE, "avobop")
FILES = ["avobop_engine.js", "avobop_editor.js"]  # m4l/device/ in AVO BOP: generated, ASCII, self-contained


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else os.environ.get("AVOBOP_DIR", os.path.expanduser("~/github/AvoBop"))
    src = os.path.join(root, "m4l", "device")
    missing = [f for f in FILES if not os.path.isfile(os.path.join(src, f))]
    if missing:
        sys.exit(f"{src}: no {', '.join(missing)} (needs AVO BOP with preset target support, branch dthing-target)")
    commit = subprocess.run(["git", "-C", root, "log", "-1", "--format=%h %s"], capture_output=True, text=True).stdout
    dirty = subprocess.run(["git", "-C", root, "status", "--porcelain", "m4l"], capture_output=True, text=True).stdout
    os.makedirs(VENDOR, exist_ok=True)
    for f in FILES:
        shutil.copyfile(os.path.join(src, f), os.path.join(VENDOR, f))
    with open(os.path.join(VENDOR, "SOURCE"), "w") as out:
        out.write(f"AVO BOP {commit.strip() or '(not a git checkout)'}{' + uncommitted changes' if dirty else ''}\n")
    print(f"copied {', '.join(FILES)} from {src}")


if __name__ == "__main__":
    main()
