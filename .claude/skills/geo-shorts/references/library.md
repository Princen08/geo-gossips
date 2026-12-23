# Picture library

Reusable chibi characters, ships, animals, plants and objects in `public/stickers/library`, one look for every video. The user draws them with an image generator; the list and all prompts live in `scripts/lib/libraryItems.ts`.

1. `npm run library` shows what is there and what is missing. Always look before asking for a new cut-out.
2. `npm run library -- --prompts` writes `out/library/prompts.html`: a copy button for every single picture and for sheets of six. Send it to the user. Sheets keep the style equal and save time.
3. Look at each picture that comes back: right figures, right order, whole bodies, no text. If not, ask for it again.
4. `npm run library -- <picture> <name> ...` names the figures left to right, top to bottom, cuts them apart, removes the green, pink or transparent background and saves them. Nothing is saved when the count differs. `--replace` overwrites.
5. Look at the cut-outs on a dark and a light map, then commit and push, so every session has them.

In a video: `src: 'library/sailing-ship.png'` in `sticker`, `travel`, `gather`, `crowd`, `stack`, or an actor of a `scene`. Things face right; `flip: true` turns them.

Something new: add it to a group in `libraryItems.ts` (green things in a `pink` group), then send its prompt. Real people, real products and famous landmarks are never drawn: use a photo.

Look of the set: chibi, dark-brown outline, white sticker border. Figures from a sheet are about 550 px on their longer side, so show them at most that large in a 1080p video, half that in `--4k`. For a close-up ask for the single prompt of that figure and use `--replace`.
The six `man-*` pictures are one person: change the picture on a word to show a feeling.
