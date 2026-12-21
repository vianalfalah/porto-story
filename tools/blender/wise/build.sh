set -eu
cd "$(dirname "$0")"
for step in wise render; do
 /Applications/Blender.app/Contents/MacOS/Blender -b -t 8 --factory-startup --python-exit-code 1 -P "$step.py"
done
