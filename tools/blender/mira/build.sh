#!/bin/sh
set -eu
cd "$(dirname "$0")"
B=/Applications/Blender.app/Contents/MacOS/Blender
"$B" -b -t 8 --factory-startup --python-exit-code 1 -P model.py >/tmp/mira-build.log 2>&1 && "$B" -b -t 8 --factory-startup --python-exit-code 1 -P preview.py >/tmp/mira-check.log 2>&1
tail /tmp/mira-build.log;tail /tmp/mira-check.log
