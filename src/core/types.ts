import type {SoundRole} from './soundRoles.ts';
export type LngLat = [number, number];

/**
 * When something happens inside a beat.
 *  - number: seconds after the beat starts
 *  - string: the moment that word (or phrase) is spoken, e.g. "crater". Follows the voiceover automatically.
 */
export type Cue = number | string;

export type EaseName = 'glide' | 'snap' | 'dive' | 'out' | 'linear';

export type CameraMove = {
  at?: Cue;
  center?: LngLat;
  zoom?: number;
  pitch?: number;
  bearing?: number;
  /** Seconds. */
  duration: number;
  ease?: EaseName;
};

export type Region = {
  id: string;
  /** [west, south, east, north] in degrees. */
  bbox: [number, number, number, number];
  /** Tile zooms. 10 m Sentinel-2 detail runs out at maxZoom 14. */
  minZoom: number;
  maxZoom: number;
  /** Real 3D terrain. Enable on one region per video. */
  terrain?: boolean;
};

export type AreaRef =
  | {country: string} // ISO alpha-3 as used by Natural Earth, e.g. "IND"
  | {state: string} // ISO 3166-2, e.g. "IN-MH"
  | {disputed: string} // Natural Earth disputed area by name, e.g. "Bir Tawil", "Halayib Triangle"
  | {file: string}; // GeoJSON polygon feature inside /public

export type IconName = 'warning' | 'ban' | 'hazard' | 'plane' | 'ship' | 'person' | 'question' | 'stop' | 'cross';

type Base = {
  at?: Cue;
  /** Defaults to the end of the beat. "video" keeps it to the end of the video. */
  until?: Cue | 'video';
  /** Overrides the default sound, false mutes it. */
  sfx?: SfxName | false;
};

/** A role from soundRoles.ts, or the name of any file in soundCatalog.ts. */
export type SfxName = SoundRole | (string & {});

/**
 * Country colours carry meaning: danger #E62E2D, focus #FF6B00, water #00E5FF, safe #32D74B, rival #1E6BFF, key stat #FFD60A.
 * Fill opacity is about 0.6: strong colour, ridges still visible. 0.3 for a background country. On bright desert use blend 'multiply' with 0.35-0.48: punchy colour, every ridge kept.
 * hatch marks disputed, restricted or buffer zones.
 */
export type MapElement =
  | (Base & {type: 'fill'; area: string; color?: string; opacity?: number; hatch?: boolean; texture?: 'cracked' | 'ice'; blend?: 'normal' | 'multiply'; /** White flash before the colour settles. Default true. */ flash?: boolean; /** Thin white outline. Default true. */ edge?: boolean})
  /** draw: seconds of the trace-on (or erase) animation. */
  | (Base & {type: 'border'; area: string; color?: string; draw?: number; erase?: boolean})
  | (Base & {type: 'flag'; area: string; iso2: string; opacity?: number})
  | (Base & {type: 'spotlight'; area: string; strength?: number})
  | (Base & {type: 'route'; points: LngLat[]; color?: string; dashed?: boolean; arrow?: boolean; draw?: number})
  | (Base & {type: 'circle'; center: LngLat; km: number; color?: string; draw?: number})
  /** Glowing density of real points: [lng, lat, weight 0-1]. Best with grade 'data'. */
  | (Base & {type: 'heatmap'; points: [number, number, number][]; radius?: number})
  /** Divides an area along a meridian (lng) or parallel (lat): two colours, two percentages. */
  | (Base & {type: 'split'; area: string; lng?: number; lat?: number; colors?: [string, string]; percents: [number, number]; labels?: [string, string]})
  /** Flies a true-size copy of an area to another place. */
  | (Base & {type: 'lift'; area: string; to: LngLat; color?: string; duration?: number})
  /**
   * Name lying flat on the terrain, in perspective with the camera.
   * Written as typed, in white bold. water: paler. italic: only for names of the past (ancient seas, empires). mountain: meant to follow a range with rotate and curve.
   * curve: degrees the baseline bends (positive arches upwards). quiet: context label, dimmer and silent.
   */
  | (Base & {type: 'groundLabel'; text: string; center: LngLat; widthKm: number; rotate?: number; color?: string; kind?: 'land' | 'water' | 'mountain'; curve?: number; quiet?: boolean; italic?: boolean});

export type ScreenElement =
  /**
   * The signature map name: bold, pops in letter by letter, tilts and scales with the map, so it rushes in huge during a pull-back.
   * **word** turns yellow. plate: solid name tag. glow: light behind the name, or only behind the **word** if there is one (it stays white). \n: stepped lines, for a hook. swap: strike a word out and replace it after some seconds.
   */
  | (Base & {type: 'label'; text: string; sub?: string; center: LngLat; size?: number; color?: string; plate?: string; glow?: string; italic?: boolean; dx?: number; dy?: number; swap?: {word: string; to: string; after: number}})
  | (Base & {type: 'pin'; text: string; sub?: string; center: LngLat; color?: string; side?: 'left' | 'right'})
  /** The same lettering with a thick curved arrow swinging down to the place. dx, dy: label offset in pixels. */
  | (Base & {type: 'callout'; text: string; sub?: string; center: LngLat; dx?: number; dy?: number; bend?: number; size?: number; italic?: boolean; color?: string})
  | (Base & {type: 'radar'; center: LngLat; color?: string})
  /** Hand-drawn double ellipse around a place. width, height in pixels where the camera rests. */
  | (Base & {type: 'ring'; center: LngLat; width: number; height: number; rotate?: number; color?: string})
  /** Blueprint table that covers the map, for objects, animals and comparisons. List it before the stickers that stand on it. Never for a map. */
  | (Base & {type: 'board'; slide?: Slide})
  /** Puts the map, and everything that was already on it, out of focus behind what starts now or later. */
  | (Base & {type: 'blur'; strength?: number})
  /**
   * Side view of a landscape. heights: real elevations in metres, evenly spaced from left to right. deck: height of a bridge across it.
   * The yellow line measures from the deck (or the highest point) down to heights[measureAt] (default: the lowest). Heights are to scale, width is not.
   */
  | (Base & {type: 'profile'; heights: number[]; deck?: number; measureAt?: number; text: string; sub?: string; slide?: Slide})
  /** Speech bubble. The tail points down to center (map) or x, y (screen). */
  | (Base & {type: 'bubble'; text: string; center?: LngLat; x?: number; y?: number; size?: number})
  /** Length on the map: white double arrow, yellow numbers along it. text: 'one side / other side', default is the real distance in km and mi. */
  | (Base & {type: 'measure'; from: LngLat; to: LngLat; text?: string; color?: string; size?: number})
  /** enter: pop (default), rise = comes up from below into a close-up, past = starts in front of the lens and shrinks into place. */
  | (Base & {type: 'sticker'; src: string; center?: LngLat; x?: number; y?: number; width: number; enter?: 'pop' | 'rise' | 'past'})
  /**
   * An amount shown one by one: `count` discs in a grid. On `mark`, `marked` of them turn red; on `fly` those land inside `area` and the others leave.
   * srcs: cut-outs from public/stickers, used in turn; or a built-in icon. enter 'past': the crowd flies past the lens first. landed: final size in pixels.
   */
  | (Base & {type: 'crowd'; count: number; text?: string; icon?: IconName; srcs?: string[]; enter?: 'pop' | 'past'; marked?: number; mark?: Cue; fly?: Cue; area?: string; cols?: number; y?: number; landed?: number})
  /** A height told in known objects, on a `board`. count may be a fraction (1.9). src must be cut tight to the object; without src a person is drawn. y: the ground line. text: the height. */
  | (Base & {type: 'stack'; count: number; text: string; sub?: string; src?: string; height?: number; x?: number; y?: number})
  /** Scene change: the picture is completely hidden at `at` (default: start of the beat) and clears over the new scene. Put it in the beat that begins the new scene. */
  | (Base & {type: 'smoke'; color?: string})
  | (Base & {type: 'counter'; value: number; from?: number; decimals?: number; prefix?: string; suffix?: string; caption?: string; color?: string; x?: number; y?: number; /** Pins the number to the map; dx, dy in pixels. */ center?: LngLat; dx?: number; dy?: number})
  | (Base & {type: 'hook'; text: string; accent?: string; y?: number})
  | (Base & {type: 'year'; text: string; y?: number})
  | (Base & {type: 'x'; center: LngLat})
  | (Base & {type: 'swarm'; center: LngLat; icon?: IconName; count?: number; radius?: number})
  | (Base & {type: 'icons'; icon: IconName; points: LngLat[]; size?: number})
  | (Base & {type: 'laser'; from: LngLat; to: LngLat; color?: string})
  /** Photo or video from public/footage: hexagon, card, or full screen with a flash cut. */
  | (Base & {type: 'footage'; src: string; shape?: 'hex' | 'card' | 'full'; center?: LngLat; x?: number; y?: number; width?: number; /** With center: the picture stands this far from the place, joined to it by a line. */ dx?: number; dy?: number; slide?: Slide})
  /** A real report or web page (public/footage) lying tilted on the table. The camera travels over it and a marker swipes the words that matter. */
  | (Base & {type: 'page'; src: string; slide?: Slide; views?: PageView[]; marks?: PageMark[]})
  | (Base & {type: 'flagBuddy'; iso2: string; mood?: 'happy' | 'angry' | 'shocked'; center?: LngLat; x?: number; y?: number; width?: number})
  | (Base & {type: 'weather'; kind: 'wind' | 'snow' | 'rain' | 'storm'; path?: LngLat[]; center?: LngLat; radius?: number; color?: string})
  /** Lookalike sticker melts away while `before` turns into `after` (same length). Put a fill under it. */
  | (Base & {type: 'swap'; src: string; center: LngLat; width: number; before: string; after: string; hold?: number})
  | (Base & {type: 'shake'; strength?: number})
  /** Any React component registered in src/components/custom.tsx, shown in a dark-glass card. */
  | (Base & {type: 'card'; component: string; title?: string; y?: number; height?: number});

/** A full-screen stage pushes in from this side while the map camera keeps moving, and leaves on the other. The next stage slides over it. */
export type Slide = 'left' | 'right';
/** x and y: the point of the page to centre, 0-1 of its width and height. Zoom 1 = page as wide as the picture. */
export type PageView = {at?: Cue; x: number; y: number; zoom: number};
/** box: left, top, width, height, 0-1 of the page. */
export type PageMark = {at?: Cue; box: [number, number, number, number]};

export type Element = MapElement | ScreenElement;
export type ElementType = Element['type'];

export type Beat = {
  /** Narration. **word** marks an emphasis word, [pause 0.3s] a breath. */
  say: string;
  /** The single thing the camera is on (cinematic-film rule 1). Shown in the beat table. */
  hero: string;
  camera?: CameraMove[];
  elements?: Element[];
  /** standard = full colour, data = dimmed satellite for glowing statistics. */
  grade?: 'standard' | 'data';
};

export type VideoConfig = {
  id: string;
  title: string;
  /** Spoken language for Whisper. For Hinglish use "hi" and write `say` in Roman script. */
  language: 'en' | 'hi';
  /** Natural Earth boundary viewpoint: "ind" draws India's official boundary, "default" the de-facto lines. */
  worldview: 'default' | 'ind' | 'usa' | 'chn' | 'pak' | 'bdg' | 'gbr' | 'deu' | 'fra';
  fps?: number;
  accent?: string;
  /** Camera at frame 0. */
  start: {center: LngLat; zoom: number; pitch: number; bearing: number};
  /**
   * "local" (default): NASA + ESA Sentinel-2 tiles on disk; offline, deterministic, free for commercial use with credit.
   * "esri": Esri World Imagery streamed during preview and render, much sharper close up. Needs internet, credit goes in the video description (out/<id>/credits.txt).
   */
  imagery?: 'local' | 'esri';
  /** Shape of the zoomed-out world: 'mercator' (default) is a flat satellite sheet with a white edge on a blue table, 'globe' a sphere. */
  projection?: 'globe' | 'mercator';
  /** Constant slow sway of the camera. 1 = reference look, 0 = locked. */
  sway?: number;
  /** 'clear' (default): the first frame is already the story. 'clouds': fall through clouds for 2.5 s, no borders before that. */
  opening?: 'clear' | 'clouds';
  /** Caption colour: 'emphasis' (only **words**), 'spoken' (every word as it is said) or 'none'. */
  captionHighlight?: 'emphasis' | 'spoken' | 'none';
  /** Speaking rate used only until the voiceover is transcribed. The reference channel speaks 3.0-3.4 words a second. */
  wordsPerSecond?: number;
  /** Adds short breaths at commas and full stops, so every label can be read and every view taken in. Default true. */
  autoHold?: boolean;
  /** Satellite brightness, 1 = as it is. Bright deserts need about 0.78 so white and yellow lettering glows. */
  brightness?: number;
  regions?: Region[];
  areas?: Record<string, AreaRef>;
  terrainExaggeration?: number;
  /** Seconds held after the last word. */
  tail?: number;
  music?: string | false;
  /**
   * Pictures to ask the user for, by file name (the `src` of sticker, swap and footage).
   * what: plain description for the request. prompt: for an image generator. real: a real photo is required (a person, an event, a place shown as proof).
   */
  images?: Record<string, {what: string; prompt?: string; real?: boolean}>;
  /** One line per claim, with its source. Printed in the beat table for review. */
  facts: string[];
  beats: Beat[];
};

export type Word = {text: string; startMs: number; endMs: number};
export type VoiceFile = {audio: string; durationMs: number; words: Word[]};
