#!/bin/sh
set -eu

# Source: google/fonts at 0b58fb370093f9a9f4ff785d94405710b79de67c, ofl/instrumentserif.
# Usage: sh scripts/subset-fonts.sh /path/to/upstream/files
# Requires FontTools with Brotli support in the selected PYTHONPATH/venv.
source_dir=${1:?Pass the directory containing the two original TTFs and OFL.txt}
project_dir=$(CDPATH= cd "$(dirname "$0")/.." && pwd)
output_dir="$project_dir/src/assets/fonts"
mkdir -p "$output_dir"
for style in Regular Italic; do
  python3 -m fontTools.subset "$source_dir/InstrumentSerif-$style.ttf" \
    --output-file="$output_dir/InstrumentSerif-$style.woff2" --flavor=woff2 \
    --unicodes="U+0020-007E,U+00A0-00FF,U+2010-2026,U+209C,U+2202,U+2207,U+2212,U+2624,U+2726" \
    --layout-features=kern,liga --canonical-order
done
sed 's/[[:blank:]]*$//' "$source_dir/OFL.txt" > "$output_dir/OFL.txt"
