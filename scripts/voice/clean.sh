#!/bin/bash
# bash scripts/voice/clean.sh in.wav out.wav   Noise removal and gentle warmth for the AI voice, -16 LUFS.
# No compressor: it lifts the noise between words. DEEP_FILTER is the deep-filter program from github.com/Rikorose/DeepFilterNet releases.
set -e
d=$(mktemp -d); trap 'rm -rf "$d"' EXIT
ffmpeg -v error -y -i "$1" -af "highpass=f=75:p=2" -ar 48000 -ac 1 -c:a pcm_s16le "$d/in.wav"
"${DEEP_FILTER:-deep-filter}" -o "$d/o" "$d/in.wav" >/dev/null 2>&1
ffmpeg -v error -y -i "$d/o/in.wav" -af "highpass=f=80:p=2,equalizer=f=190:t=q:w=0.9:g=2,equalizer=f=3200:t=q:w=1:g=-1.5,deesser=i=0.35,highshelf=f=8000:g=-2,agate=threshold=0.004:ratio=3:range=0.03:attack=12:release=260:knee=5" -ar 48000 "$d/m.wav"
gain=$(ffmpeg -hide_banner -i "$d/m.wav" -af ebur128 -f null - 2>&1 | grep -E "^ +I:" | tail -1 | awk '{print -16-$2}')
ffmpeg -v error -y -i "$d/m.wav" -af "volume=${gain}dB,alimiter=limit=0.84:level=false" "$2"
