import {SOUNDS} from './soundCatalog.ts';

/**
 * The reference sound is almost only dry clicks and barely audible whooshes, with one boom per video: tap, whoosh, impact.
 * Those play by themselves. Every other role is for a deliberate `sfx:` in a video file, at most one or two per video.
 * What plays for which event. Several sounds in a row take turns, so nothing repeats like a machine.
 * fallback: the synthesised sound in public/sfx, used while none of the listed files is in the library.
 */
export const ROLES = {
  // Camera
  whoosh: {use: ['map-whoosh-1', 'map-whoosh-2', 'map-whoosh-3'], fallback: 'whoosh'},
  dive: {use: ['map-whoosh-2', 'map-whoosh-3'], fallback: 'whoosh'},
  // Lettering and markers
  tap: {use: ['map-click-1', 'map-click-2', 'map-click-3', 'map-click-4'], fallback: 'tap'},
  // These two last as long as the letters or the line take to appear
  typing: {use: ['rapid-keyboard-typing'], fallback: 'tap'},
  ratchet: {use: ['rapid-mechanical-clicks'], fallback: 'tick'},
  pop: {use: ['hollow-water-pop', 'quick-cork-pop', 'soft-bubble-pop', 'crisp-single-pop'], fallback: 'pop'},
  water: {use: ['water-drop-bloop', 'water-droplet-plop'], fallback: 'blip'},
  type: {use: ['mechanical-typewriter-burst'], fallback: 'thud'},
  strike: {use: ['sword-slash-whoosh'], fallback: 'swoosh'},
  // Lines and areas
  swoosh: {use: ['soft-air-whoosh'], fallback: 'swoosh'},
  fill: {use: ['heavy-cinematic-boom'], fallback: 'swoosh'},
  shimmer: {use: ['magical-sparkle-chime', 'fairy-dust-sparkle'], fallback: 'shimmer'},
  scrub: {use: ['paper-tear-rip', 'paper-rip'], fallback: 'scrub'},
  split: {use: ['scissors-snip'], fallback: 'swoosh'},
  // Numbers
  tick: {use: ['single-mouse-click'], fallback: 'tick'},
  chime: {use: ['crisp-bell-ding', 'success-chime-ding'], fallback: 'chime'},
  // Land tearing off
  crumple: {use: ['paper-crumple'], fallback: 'scrub'},
  // Weight
  thud: {use: ['cinematic-bass-boom', 'deep-bass-boom'], fallback: 'thud'},
  impact: {use: ['map-boom'], fallback: 'thud'},
  reveal: {use: ['whoosh-cinematic-hit', 'dramatic-reveal-sting'], fallback: 'thud'},
  buzz: {use: ['wrong-answer-buzzer'], fallback: 'buzz'},
  ping: {use: ['digital-ui-bloop'], fallback: 'ping'},
  // Special pictures
  zap: {use: ['electric-zap-crackle'], fallback: 'swoosh'},
  shutter: {use: ['camera-shutter-click'], fallback: 'whoosh'},
  paper: {use: ['paper-page-flip'], fallback: 'whoosh'},
  crowd: {use: ['rapid-bubble-pops', 'rapid-pop-clicks'], fallback: 'pop'},
  wind: {use: ['heavy-wind-whoosh'], fallback: 'whoosh'},
  comic: {use: ['cartoon-spring-boing', 'cartoon-squeak'], fallback: 'pop'},
  blip: {use: ['soft-ui-notification'], fallback: 'blip'},
} satisfies Record<string, {use: string[]; fallback: string}>;
export type SoundRole = keyof typeof ROLES;

/** A role name, or the name of any file in the library. n: how often it was used before. */
export const pickSound = (name: string, n: number): {file: string; hit: number; seconds: number} => {
  if (SOUNDS[name] && !(name in ROLES)) return {file: `sfx/library/${name}.wav`, ...SOUNDS[name]};
  const role = ROLES[name as SoundRole];
  if (!role) throw new Error(`Unknown sound "${name}". Use a role from src/core/soundRoles.ts or a name from src/core/soundCatalog.ts`);
  const have = role.use.filter((f) => SOUNDS[f]);
  if (!have.length) return {file: `sfx/${role.fallback}.wav`, hit: role.fallback === 'whoosh' ? 0.35 : 0, seconds: 1.6};
  const f = have[n % have.length];
  return {file: `sfx/library/${f}.wav`, ...SOUNDS[f]};
};
