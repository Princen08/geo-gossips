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
import {continueRender, delayRender} from 'remotion';

const faces: [string, string, string, string?][] = [
  ['Libre Franklin', '700 800', f8i, 'italic'], ['Libre Franklin', '800', f8], ['Libre Franklin', '900', f9],
  ['Roboto', '700', r7i, 'italic'], ['Roboto', '600', r6],
  ['Roboto', '700', r7], ['Roboto', '800', r8], ['Roboto', '900', r9],
  ['Noto Sans Devanagari', '700 900', d8], ['Playfair Display', '800', p8], ['Noto Sans Brahmi', '400', br],
];
const handle = delayRender('Loading fonts');
/** Text drawn on canvases needs this to be resolved first. */
export const fontsReady = Promise.all(
  faces.map(async ([family, weight, url, style]) => document.fonts.add(await new FontFace(family, `url(${url})`, {weight, style: style ?? 'normal'}).load())),
).then(() => continueRender(handle));
