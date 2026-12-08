#!/bin/bash
# Usage: scripts/loop-encode.sh <source.mp4> <city> <start_s> <length_s> [fade_s]
# Trims the glide, crossfades its last FADE seconds into its first FADE seconds so the
# loop point is seamless (output length = LEN - FADE), then encodes the web versions.
set -euo pipefail
SRC=$1; CITY=$2; S=$3; L=$4; D=${5:-3}
F=${FFMPEG:-$(command -v ffmpeg || echo /opt/homebrew/bin/ffmpeg)}
OUT="$(cd "$(dirname "$0")/.." && pwd)/web/public/footage"
TMP=$(mktemp -d)
OFF=$(python3 -c "print($L-2*$D)")
$F -hide_banner -loglevel error -y -i "$SRC" -filter_complex "
[0:v]trim=start=$S:duration=$L,setpts=PTS-STARTPTS,scale=-2:720,fps=24,split[a][b];
[a]trim=start=$D,setpts=PTS-STARTPTS[main];
[b]trim=duration=$D,setpts=PTS-STARTPTS[head];
[main][head]xfade=transition=fade:duration=$D:offset=$OFF,format=yuv420p[out]" \
  -map "[out]" -an -c:v libx264 -preset veryfast -crf 10 "$TMP/master.mp4"
$F -hide_banner -loglevel error -y -ss 1 -i "$TMP/master.mp4" -frames:v 1 -q:v 5 "$OUT/$CITY-poster.jpg"
$F -hide_banner -loglevel error -y -i "$TMP/master.mp4" -an -c:v libsvtav1 -preset 6 -crf 52 -g 240 -pix_fmt yuv420p -movflags +faststart "$OUT/$CITY-720.av1.mp4" 2>/dev/null
$F -hide_banner -loglevel error -y -i "$TMP/master.mp4" -an -c:v libx264 -preset slow -crf 34 -g 48 -pix_fmt yuv420p -movflags +faststart "$OUT/$CITY-720.h264.mp4"
rm -rf "$TMP"
ls -la "$OUT/$CITY"*
