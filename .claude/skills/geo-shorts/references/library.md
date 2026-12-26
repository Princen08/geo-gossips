# Picture library

Reusable chibi characters, ships, animals, plants and objects in `public/stickers/library`, one look for every video. The user draws them with an image generator; the list and all prompts live in `scripts/lib/libraryItems.ts`.

1. `npm run library` shows what is there and what is missing. Always look before asking for a new cut-out.
2. `npm run library -- --prompts` writes `out/library/prompts.html`: a copy button for every single picture and for sheets of six. Send it to the user. Sheets keep the style equal and save time.
3. Look at each picture that comes back: right figures, right order, whole bodies, no text. If not, ask for it again.
4. `npm run library -- <picture> <name> ...` names the figures left to right, top to bottom, cuts them apart, removes the green, pink or transparent background and saves them. Nothing is saved when the count differs. `--replace` overwrites.
5. Look at the cut-outs on a dark and a light map, then commit and push, so every session has them.

In a video: `src: 'library/sailing-ship.png'` in `sticker`, `travel`, `gather`, `crowd`, `stack`, or an actor of a `scene`. Things face right; `flip: true` turns them.

Something new: add it to a group in `libraryItems.ts` (green things in a `pink` group), then send its prompt. Real people, real products and famous landmarks are never drawn: use a photo.

Look of the set: chibi, dark-brown outline, **no white border** (user's rule). Figures from a sheet are about 550 px on their longer side, so show them at most that large in a 1080p video, half that in `--4k`. For a close-up ask for the single prompt of that figure and use `--replace`.
The six `man-*` pictures are one person: change the picture on a word to show a feeling.

If a new sheet still has a white border, `npm run library` takes it off by itself. White gaps shut in by ropes, spokes or an arm stay white until named: `--gaps=raft,warship:248` (the number is the brightness from which a white area counts as a gap; the default 250 spares white paint, 247-249 takes more). Look at every cut figure on a strong colour before committing: coats, sails and hulls must still be whole.
The user attaches `out/library/style-reference.png` (made by `--prompts`) so new pictures match.

Look at each sheet before naming it: the user may send them in another order than the list (it happened with tools and treasure). The names go with what is in the picture, not with the file number.
Everything faces right; mirror a picture that came out facing left.

App icons: `library/app-*.png` (YouTube, Instagram, WhatsApp, Google, WeChat, TikTok, Spotify, Jio, Zomato, Canva) are the real logos from the Iconify sets on a rounded tile, never redrawn. They are trademarks of their owners: use them only to name the app. `app-upi.png` is plain lettering, not the UPI logo. `smartphone-off.png` is the library phone with a black screen, `poster-missing.png` a joke poster made here.
