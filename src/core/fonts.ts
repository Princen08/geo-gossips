import br from '@fontsource/noto-sans-brahmi/files/noto-sans-brahmi-brahmi-400-normal.woff2';
import r7i from '@fontsource/roboto/files/roboto-latin-700-italic.woff2';
import r6 from '@fontsource/roboto/files/roboto-latin-600-normal.woff2';
import r7 from '@fontsource/roboto/files/roboto-latin-700-normal.woff2';
import r8 from '@fontsource/roboto/files/roboto-latin-800-normal.woff2';
import r9 from '@fontsource/roboto/files/roboto-latin-900-normal.woff2';
import d8 from '@fontsource/noto-sans-devanagari/files/noto-sans-devanagari-devanagari-800-normal.woff2';
import p8 from '@fontsource/playfair-display/files/playfair-display-latin-800-normal.woff2';
import f8i from '@fontsource/libre-franklin/files/libre-franklin-latin-800-italic.woff2';
import f8 from '@fontsource/libre-franklin/files/libre-franklin-latin-800-normal.woff2';
import f9 from '@fontsource/libre-franklin/files/libre-franklin-latin-900-normal.woff2';
import s0 from '@fontsource/noto-sans-bengali/files/noto-sans-bengali-bengali-800-normal.woff2';
import s1 from '@fontsource/noto-sans-gurmukhi/files/noto-sans-gurmukhi-gurmukhi-800-normal.woff2';
import s2 from '@fontsource/noto-sans-gujarati/files/noto-sans-gujarati-gujarati-800-normal.woff2';
import s3 from '@fontsource/noto-sans-oriya/files/noto-sans-oriya-oriya-800-normal.woff2';
import s4 from '@fontsource/noto-sans-tamil/files/noto-sans-tamil-tamil-800-normal.woff2';
import s5 from '@fontsource/noto-sans-telugu/files/noto-sans-telugu-telugu-800-normal.woff2';
import s6 from '@fontsource/noto-sans-kannada/files/noto-sans-kannada-kannada-800-normal.woff2';
import s7 from '@fontsource/noto-sans-malayalam/files/noto-sans-malayalam-malayalam-800-normal.woff2';
import s8 from '@fontsource/noto-sans-meetei-mayek/files/noto-sans-meetei-mayek-meetei-mayek-800-normal.woff2';
import s9 from '@fontsource/noto-sans-ol-chiki/files/noto-sans-ol-chiki-ol-chiki-700-normal.woff2';
import s10 from '@fontsource/noto-sans-arabic/files/noto-sans-arabic-arabic-800-normal.woff2';
import {continueRender, delayRender} from 'remotion';

const faces: [string, string, string, string?][] = [
  ['Libre Franklin', '700 800', f8i, 'italic'], ['Libre Franklin', '800', f8], ['Libre Franklin', '900', f9],
  ['Roboto', '700', r7i, 'italic'], ['Roboto', '600', r6],
  ['Roboto', '700', r7], ['Roboto', '800', r8], ['Roboto', '900', r9],
  ['Noto Sans Devanagari', '700 900', d8], ['Playfair Display', '800', p8], ['Noto Sans Brahmi', '400', br],
  // Indian scripts, for the language cube.
  ['Noto Sans Bengali', '700 900', s0], ['Noto Sans Gurmukhi', '700 900', s1], ['Noto Sans Gujarati', '700 900', s2], ['Noto Sans Oriya', '700 900', s3], ['Noto Sans Tamil', '700 900', s4], ['Noto Sans Telugu', '700 900', s5], ['Noto Sans Kannada', '700 900', s6], ['Noto Sans Malayalam', '700 900', s7], ['Noto Sans Meetei Mayek', '700 900', s8], ['Noto Sans Ol Chiki', '700 900', s9], ['Noto Sans Arabic', '700 900', s10],
];
const handle = delayRender('Loading fonts');
/** Text drawn on canvases needs this to be resolved first. */
export const fontsReady = Promise.all(
  faces.map(async ([family, weight, url, style]) => document.fonts.add(await new FontFace(family, `url(${url})`, {weight, style: style ?? 'normal'}).load())),
).then(() => continueRender(handle));
