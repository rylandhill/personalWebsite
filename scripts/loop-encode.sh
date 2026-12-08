#!/bin/bash
# Usage: scripts/loop-encode.sh <source.mp4> <city> <start_s> <length_s> [fade_s]
#
# Trims the glide, crossfades its last FADE seconds into its first FADE seconds so the loop
# point is seamless (output length = LEN - FADE), then encodes the web versions into
# web/public/footage/<city>-720.{av1,h264}.mp4 plus <city>-poster.jpg.
#
# Optional env:
#   FLIP=1     rotate the picture 180 degrees
#   REVERSE=1  play the glide backwards (done in 10 s chunks, so memory stays small)
# FLIP=1 REVERSE=1 together = flying the same route the other way with the camera turned
# around: the city still scrolls top -> bottom and the geography is not mirrored.
set -euo pipefail
SRC=$1; CITY=$2; S=$3; L=$4; D=${5:-3}
F=${FFMPEG:-$(command -v ffmpeg || echo /opt/homebrew/bin/ffmpeg)}
OUT="$(cd "$(dirname "$0")/.." && pwd)/web/public/footage"
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT
OFF=$(python3 -c "print($L-2*$D)")
VF="scale=-2:720,fps=24"
[ "${FLIP:-0}" = 1 ] && VF="$VF,hflip,vflip"
LOSSLESS=(-an -c:v libx264 -preset veryfast -crf 10 -pix_fmt yuv420p)

# 1. Trim, scale (and flip) to an intermediate with a keyframe every second.
$F -hide_banner -loglevel error -y -ss "$S" -t "$L" -i "$SRC" -vf "$VF" "${LOSSLESS[@]}" \
  -force_key_frames "expr:gte(t,n_forced*1)" "$TMP/pre.mp4"

# 2. Optionally reverse: split into 10 s chunks, reverse each, join them last-to-first.
if [ "${REVERSE:-0}" = 1 ]; then
  mkdir "$TMP/seg"
  $F -hide_banner -loglevel error -y -i "$TMP/pre.mp4" -c copy -f segment -segment_time 10 \
    -reset_timestamps 1 "$TMP/seg/%04d.mp4"
  : > "$TMP/list.txt"
  for seg in $(ls "$TMP/seg" | sort -r); do
    $F -hide_banner -loglevel error -y -i "$TMP/seg/$seg" -vf reverse "${LOSSLESS[@]}" "$TMP/seg/r$seg"
    echo "file '$TMP/seg/r$seg'" >> "$TMP/list.txt"
  done
  $F -hide_banner -loglevel error -y -f concat -safe 0 -i "$TMP/list.txt" -c copy "$TMP/src.mp4"
else
  mv "$TMP/pre.mp4" "$TMP/src.mp4"
fi

# 3. Crossfade the end into the start.
$F -hide_banner -loglevel error -y -i "$TMP/src.mp4" -filter_complex "
[0:v]trim=duration=$L,setpts=PTS-STARTPTS,split[a][b];
[a]trim=start=$D,setpts=PTS-STARTPTS[main];
[b]trim=duration=$D,setpts=PTS-STARTPTS[head];
[main][head]xfade=transition=fade:duration=$D:offset=$OFF,format=yuv420p[out]" \
  -map "[out]" "${LOSSLESS[@]}" "$TMP/master.mp4"

# 4. Web encodes and poster, written to the temp folder and moved in only when all are done
#    (so a running dev server never serves a half-written file).
$F -hide_banner -loglevel error -y -ss 1 -i "$TMP/master.mp4" -frames:v 1 -q:v 5 "$TMP/$CITY-poster.jpg"
$F -hide_banner -loglevel error -y -i "$TMP/master.mp4" -an -c:v libsvtav1 -preset 6 -crf 52 -g 240 -pix_fmt yuv420p -movflags +faststart "$TMP/$CITY-720.av1.mp4" 2>/dev/null
$F -hide_banner -loglevel error -y -i "$TMP/master.mp4" -an -c:v libx264 -preset slow -crf 34 -g 48 -pix_fmt yuv420p -movflags +faststart "$TMP/$CITY-720.h264.mp4"
mv -f "$TMP/$CITY-poster.jpg" "$TMP/$CITY-720.av1.mp4" "$TMP/$CITY-720.h264.mp4" "$OUT/"
ls -la "$OUT/$CITY"*
