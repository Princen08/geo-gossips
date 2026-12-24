export const C = {
  danger: '#E62E2D', focus: '#FF6B00', cyan: '#00E5FF', green: '#32D74B', blue: '#1E6BFF', yellow: '#FFD60A', /** Emphasis word and numbers on the map. */ yellowHot: '#FFF200',
  white: '#FFFFFF', glass: 'rgba(13,19,26,0.78)', ink: '#0A0E14', cream: '#F5EFE6',
};
const TALL = {W: 1080, H: 1920, SAFE: {left: 64, right: 930, top: 220, bottom: 1320, captionY: 1366, cx: 497}, PADDING: {left: 0, right: 86, top: 0, bottom: 380}};
const WIDE = {W: 1920, H: 1080, SAFE: {left: 96, right: 1824, top: 90, bottom: 900, captionY: 985, cx: 960}, PADDING: {left: 0, right: 0, top: 0, bottom: 110}};
/** Picture size of the current video. Read these while drawing, never into a constant at the top of a file: setFormat() changes them. */
export let W = TALL.W, H = TALL.H;
/** Shorts: the area free of YouTube's buttons. Widescreen: title-safe area, above the player bar. */
export const SAFE = {...TALL.SAFE};
/** The map's optical centre sits in the middle of the safe area, not of the canvas. */
export const MAP_PADDING = {...TALL.PADDING};
/** One video is drawn at a time, so its shape is set once, before anything else is drawn. */
export const setFormat = (format: 'short' | 'wide' = 'short', captions = true) => {
  const f = format === 'wide' ? WIDE : TALL;
  W = f.W; H = f.H;
  Object.assign(SAFE, f.SAFE);
  Object.assign(MAP_PADDING, f.PADDING);
  // Without captions a wide map stands in the middle of the whole picture.
  if (!captions && format === 'wide') MAP_PADDING.bottom = 0;
  return f;
};
/** Names, numbers and hooks on the picture: a heavy Franklin like the reference channel. Captions stay Roboto. */
export const MAP_FONT = '"Libre Franklin", "Roboto", "Noto Sans Devanagari", Arial, sans-serif';
export const FONT = '"Roboto", "Noto Sans Devanagari", Arial, sans-serif';
export const SERIF = '"Playfair Display", serif';
export const textShadow = '0 3px 10px rgba(0,0,0,.8), 0 0 2px rgba(0,0,0,.6)';
