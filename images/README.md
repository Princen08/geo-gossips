# Image library

Images from the user, kept for reuse in later videos. Originals are here in `originals/`; the cleaned versions the videos load are in `public/stickers/`.

| Shows | Ready to use | Original | First used in |
|---|---|---|---|
| Light bulb (electricity) | `public/stickers/no-electricity.png` | `originals/light-bulb.png` | dahala-khagrabari |
| School building | `public/stickers/no-school.png` | `originals/school.png` | dahala-khagrabari |
| Police officer | `public/stickers/no-police.png` | `originals/police.png` | dahala-khagrabari |

The icons are plain white and transparent, 512 px. The red stroke is not in the file: it is animated (`x` with `slash: true`), so an icon can also be used without "no".

    {type: 'sticker', src: 'no-school.png', plain: true, width: 170, center: [lng, lat], at: 'word'}

Flags, satellite tiles and the vintage map are not stored: `npm run setup` and `npm run setup-video -- <id>` fetch them again. Esri does not allow its tiles to be saved.
