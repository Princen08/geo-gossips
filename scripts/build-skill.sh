#!/bin/bash
# Packs the whole project engine, the geo-shorts skill and the cinematic-film skill into out/geo-shorts.skill
set -euo pipefail
cd "$(dirname "$0")/.."
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
k=$work/geo-shorts; e=$k/assets/engine
cp -r .claude/skills/geo-shorts "$k"
mkdir -p "$e/public/voiceover" "$e/src/videos"
cp -r .claude/skills/cinematic-film "$k/cinematic-film"
mv "$k/cinematic-film/SKILL.md" "$k/cinematic-film/GUIDE.md" # a skill package may hold only one SKILL.md
cp -r src scripts tests sounds music package.json package-lock.json tsconfig.json README.md CLAUDE.md "$e/"
for f in remotion.config.ts; do [ ! -f $f ] || cp $f "$e/"; done
cp .gitignore "$e/gitignore"
mkdir -p "$e/public/stickers" "$e/public/footage"
cp public/stickers/chili-demo.png "$e/public/stickers/"; cp public/footage/demo.jpg "$e/public/footage/"
touch "$e/public/voiceover/.gitkeep"
# Only the three sample videos travel; your own stories stay here.
for f in "$e"/src/videos/*.ts; do case $(basename "$f") in index.ts|lonar.ts|gallery.ts|style-demo.ts) ;; *) rm "$f";; esac; done
printf "%s\n" "import type {VideoConfig} from '../core/types.ts';" "import {styleDemo} from './style-demo.ts';" "import {gallery} from './gallery.ts';" "import {lonar} from './lonar.ts';" "" "// npm run new -- <id> adds entries here." "export const videos: VideoConfig[] = [lonar, gallery, styleDemo];" > "$e/src/videos/index.ts"
find "$k" -name __pycache__ -prune -exec rm -rf {} +
mkdir -p out; rm -f out/geo-shorts.skill
(cd "$work" && python3 -c "import shutil,sys;shutil.make_archive(sys.argv[1],'zip','.','geo-shorts')" "$OLDPWD/out/geo-shorts")
mv out/geo-shorts.zip out/geo-shorts.skill
ls -la out/geo-shorts.skill; find "$k" -type f | wc -l
