# Geo Shorts: how to make a video here

Vertical 1080x1920, 60 fps map documentaries: Remotion + MapLibre, driven by the user's own voiceover through Whisper.
The user records the voice. Generate one only where `user-rules.md` lists an exception the user asked for.

Start with `.claude/skills/geo-shorts/references/user-rules.md` (what the user has decided) and `.claude/skills/geo-shorts/SKILL.md` (workflow, style, review list).
When the user corrects something, add it to `user-rules.md`.

## New session

If `node_modules` is missing: `npm install && npm run setup` (packages, world imagery, sounds, music). `out/` is not in git: send finished videos to the user.
Commit and push new videos, voices and skill changes when the user agrees, so the next session has them.

Name the session after its video topic: as soon as the topic is known, call `set_session_title` (claude-code-remote) on this session
with the video's title, e.g. "Why is Egypt 95% empty? (long)". Add "(long)" for long videos. Never leave "Storyboard" or "New session". Rename it if the topic changes.

## Workflow (stop for approval at each gate)

1. `npm run new -- <id>`, then write `src/videos/<id>.ts`. See `src/videos/lonar.ts` (a full story), `src/videos/style-demo.ts` (the reference look), `src/videos/gallery.ts` and `techniques.ts` (every technique) and `src/core/types.ts` for every option.
   Each beat has one idea, one `hero`, and cues that are words from its own `say`. Put every claim and its source in `facts`.
2. `npm run setup-video -- <id>` then `npm run check -- <id>`. Fix the warnings. **Gate:** user approves `out/<id>/blueprint.md` (script, style sheet, frame table, asset list).
   If the video uses photos, objects or footage: `npm run images -- <id>` and send the user the list with the blueprint. Ask, do not wait to be offered. The final render refuses placeholders.
3. `npm run storyboard -- <id>`. Look at every frame, fix, repeat. **Gate:** user approves `out/<id>/storyboard.pdf`, with a sound sample once the voice exists (`npm run render -- <id> --sound-sample`).
4. The user records the script. `npm run transcribe -- <id> <file>`. Everything re-times itself. Run check and stills again.
5. `npm run render -- <id> --draft`, **gate**, then `npm run render -- <id>` (`--4k` for 2160x3840).

## Directing rules

Read `.claude/skills/cinematic-film/SKILL.md` and `references/story.md` before writing a script. Its story, hero-per-line,
hit-on-the-word, self-review and archive-photo rules apply here. Its own renderer (Skia cork boards, `scripts/engine.py`)
is not used for map videos; `scripts/fetch_commons.py` is useful for licensed photo stickers. Where the two differ, this file wins:

- Satellite imagery only. No parchment, no plain-colour maps (the flat satellite sheet is the default look). Objects and animals may stand on the blueprint `board`; maps never do. Dark moments use `grade: 'data'`.
- Shorts: 45-60 s, 135-165 words. Long videos (`format: 'wide'`, 1920x1080, chapters): see `elements.md`, "Long widescreen videos". Curiosity in the first second; the last beat answers the first.
- With `opening: 'clouds'`, no borders before 2.5 s. Something changes on screen at least every 2.5 s. At most 2-3 focal elements at once.
- Readable content stays in x 64-930, y 220-1320. Captions are off (`captions: false`) unless the user asks for them; then they sit at y 1366.
- Every featured country gets its real flag (`type: 'flag'`), boundaries only from Natural Earth or a GeoJSON file.
- Camera: 9+ zoom levels need 2.4 s or more (`npm test` catches faster moves). Vary pitch, bearing and direction.
- Country colours mean something: danger `#E62E2D`, subject `#FF6B00`, water/distance `#00E5FF`, nature/safe `#32D74B`, rival `#1E6BFF`, key stat `#FFD60A`.
  Neighbours pair warm with cool. Bright desert: `blend: 'multiply'`, opacity 0.35-0.48. Disputed or buffer zones: `hatch: true`. Other countries stay satellite, dimmed with `spotlight`, never grey.
- Look, lettering, camera and sound follow the measured reference: `.claude/skills/geo-shorts/references/style.md`.
  Map names are bold upright white, key word yellow, letters popping in, fixed to the map. Never outlined, never in badges or pills; numbers are yellow lettering. Use `label` and `callout`; `groundLabel` with `quiet: true` for neighbours and seas.
- Reading time comes first: one camera move per beat, two at most; three names on a map at once. Never add pauses to the recording (`autoHold` stays off, the older videos keep it): it plays exactly as sent. Fix `needs ... s` warnings with fewer labels and moves, or shorter words.
- Sounds: leave them to the engine. Dry clicks, faint whooshes and one boom (`shake`) per video, as measured in the reference. No sparkles, bells, cartoon or water sounds unless the user asks. The user confirmed the library and music are licence free.
- Never invent facts, borders or coordinates. If sources disagree, say so or leave it out.

## Code map

`core/timeline.ts` turns script + transcript into frames. `core/MapStage.tsx` is the single camera and map.
`core/mapLayers.ts` holds what lies on the ground, `components/Overlays.tsx` what floats above it,
`components/Explain.tsx` explainers on real coordinates, `components/Stages.tsx` full-screen stages (acted scene, depth cut, film),
`components/custom.tsx` one-off explainer cards. A new element with a picture also goes into `scripts/lib/images.ts`, so the user is asked for it. Animation is a pure function of the frame: no CSS transitions, no timers, no Math.random.
