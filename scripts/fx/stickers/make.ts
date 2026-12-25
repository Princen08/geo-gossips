/** Cut-outs drawn in code, in the look of the library (dark-brown outline, no white border): npx tsx scripts/fx/stickers/make.ts */
import path from 'node:path';
import sharp from 'sharp';
const OUT = path.join(import.meta.dirname, '../../../public/stickers/library');
const L = 'stroke="#3a2418" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"';
const stripes = (y: number, flip: number) => [0, 1, 2, 3].map((i) => `<path d="M${70 + i * 115} ${y}h58l${flip * 40} 62h-58z" fill="#fff"/>`).join('');
const pics: Record<string, string> = {
  clapperboard: `
    <g transform="rotate(-11 60 190)"><rect x="50" y="112" width="470" height="66" rx="12" fill="#2b2f3a" ${L}/><g clip-path="url(#top)">${stripes(114, -1)}</g><rect x="50" y="112" width="470" height="66" rx="12" fill="none" ${L}/></g>
    <rect x="50" y="200" width="470" height="300" rx="22" fill="#343a48" ${L}/><path d="M66 285h438" stroke="#59627a" stroke-width="8"/>
    <g clip-path="url(#low)">${stripes(206, 1)}</g><rect x="50" y="200" width="470" height="68" rx="16" fill="none" ${L}/>
    <path d="M78 312h190M78 352h140" stroke="#8b96b3" stroke-width="13" stroke-linecap="round"/>
    <path d="M200 372l30 60 66 9-48 46 12 65-60-31-59 31 11-65-48-46 66-9z" transform="translate(0 -14) scale(.96)" fill="#FFD60A" ${L}/>
    <g transform="translate(425 440)"><circle r="122" fill="#c9ced8" ${L}/><circle r="100" fill="#aab1c0"/>${[0, 72, 144, 216, 288].map((a) => `<circle r="27" cx="0" cy="-62" transform="rotate(${a})" fill="#3b4152" stroke="#3a2418" stroke-width="9"/>`).join('')}<circle r="15" fill="#3b4152"/><path d="M-84 -58A102 102 0 0 1 -20 -100" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity=".8"/></g>`,
  'share-market': `
    ${([[70, 330, 120, '#e4483d'], [180, 270, 170, '#37b24d'], [290, 300, 110, '#e4483d'], [400, 190, 220, '#37b24d']] as const).map(([x, y, h, c]) => `<path d="M${x + 36} ${y - 48}V${y + h + 48}" ${L}/><rect x="${x}" y="${y}" width="72" height="${h}" rx="12" fill="${c}" ${L}/><rect x="${x + 13}" y="${y + 14}" width="14" height="${h - 28}" rx="7" fill="#fff" opacity=".4"/>`).join('')}
    <path d="M50 285L190 175L285 235L450 85" fill="none" stroke="#3a2418" stroke-width="56" stroke-linejoin="round" stroke-linecap="round"/><path d="M390 30L540 18L522 170Z" fill="#FFD60A" ${L}/>
    <path d="M50 285L190 175L285 235L452 83" fill="none" stroke="#FFD60A" stroke-width="32" stroke-linejoin="round" stroke-linecap="round"/><path d="M52 276L190 166L283 226" fill="none" stroke="#fff3b0" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/>`,
  'vada-pav': `
    <path d="M58 372Q50 500 150 506H420Q520 500 512 372Z" fill="#e9b469" ${L}/><path d="M84 455Q110 488 160 488H410Q462 486 486 455" stroke="#c98a40" stroke-width="14" fill="none" stroke-linecap="round"/>
    <ellipse cx="285" cy="318" rx="224" ry="84" fill="#e79a26" ${L}/>${[[130, 318], [185, 350], [255, 364], [330, 362], [398, 342], [440, 314]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#b9690f"/>`).join('')}
    <path d="M92 300Q120 340 160 316Q196 350 238 322Q290 352 334 320Q380 348 412 314Q452 330 478 300Z" fill="#d1372a" ${L}/>
    <path d="M56 286Q40 84 285 80Q530 84 514 286Q505 318 285 318Q66 318 56 286Z" fill="#f3c27a" ${L}/><path d="M84 262Q86 112 285 108Q360 108 410 134Q230 128 150 200Q100 240 84 262Z" fill="#ffe0a8"/><path d="M150 160Q190 128 240 124" stroke="#fff6e0" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M388 150Q470 60 548 92Q520 190 400 206Q360 190 388 150Z" fill="#58b43f" ${L}/><path d="M418 158Q470 108 520 108" stroke="#a7e08a" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M546 94Q572 74 578 44" fill="none" stroke="#3a2418" stroke-width="30" stroke-linecap="round"/><path d="M546 94Q572 74 578 44" fill="none" stroke="#3f8a2d" stroke-width="13" stroke-linecap="round"/>`,
};
for (const [name, body] of Object.entries(pics)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="900" height="900"><defs><clipPath id="top"><rect x="50" y="112" width="470" height="66" rx="12"/></clipPath><clipPath id="low"><rect x="50" y="200" width="470" height="68" rx="16"/></clipPath></defs>${body}</svg>`;
  await sharp(Buffer.from(svg)).trim().extend({top: 6, bottom: 6, left: 6, right: 6, background: '#0000'}).png().toFile(path.join(OUT, `${name}.png`));
}
