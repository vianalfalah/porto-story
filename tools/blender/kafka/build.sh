#!/bin/sh
set -eu
cd "$(dirname "$0")"
B=/Applications/Blender.app/Contents/MacOS/Blender
"$B" -b -t 8 --factory-startup --python-exit-code 1 -P kafka.py >/tmp/kafka-build.log 2>&1 && "$B" -b -t 8 --factory-startup --python-exit-code 1 -P render.py >/tmp/kafka-check.log 2>&1
tail /tmp/kafka-build.log;tail /tmp/kafka-check.log
