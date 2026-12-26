import type {SoundRole} from './soundRoles.ts';
export type LngLat = [number, number];

/**
 * When something happens inside a beat.
 *  - number: seconds after the beat starts
 *  - string: the moment that word (or phrase) is spoken, e.g. "crater". Follows the voiceover automatically.
 */
export type Cue = number | string;

export type EaseName = 'glide' | 'snap' | 'dive';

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
  | {unit: string} // part of a country, Natural Earth map unit: "SCT", "ENG", "WLS", "NIR"
  | {disputed: string} // Natural Earth disputed area by name, e.g. "Bir Tawil", "Halayib Triangle"
  | {file: string}; // GeoJSON polygon feature inside /public

export type IconName = 'warning' | 'ban' | 'hazard' | 'plane' | 'ship' | 'person' | 'question' | 'stop' | 'cross' | 'depth' | 'wind' | 'quake' | 'money' | 'swords' | 'house';

type Base = {
  at?: Cue;
  /** Defaults to the end of the beat. "+1" keeps it to the end of the next beat, "+2" of the one after. "video" keeps it to the end of the video. */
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
  | (Base & {type: 'flag'; area: string; iso2: string; opacity?: number; /** Size the flag to the mainland alone, where far islands would blow it up beyond recognition (Scotland's cross with Shetland). */ mainland?: boolean})
  | (Base & {type: 'spotlight'; area: string; strength?: number})
  /** glow: a road, tunnel or cable that shines like neon. */
  | (Base & {type: 'route'; glow?: boolean; points: LngLat[]; color?: string; dashed?: boolean; arrow?: boolean; draw?: number})
  | (Base & {type: 'circle'; center: LngLat; km: number; color?: string; draw?: number})
  /** Glowing density of real points: [lng, lat, weight 0-1]. Best with grade 'data'. */
  | (Base & {type: 'heatmap'; points: [number, number, number][]; radius?: number})
  /** Divides an area along a meridian (lng) or parallel (lat): two colours, two percentages. */
  | (Base & {type: 'split'; area: string; lng?: number; lat?: number; colors?: [string, string]; percents: [number, number]; labels?: [string, string]})
  /** Flies a true-size copy of an area to another place. */
  | (Base & {type: 'lift'; area: string; to: LngLat; color?: string; opacity?: number; duration?: number})
  /**
   * Name lying flat on the terrain, in perspective with the camera.
   * Written as typed, in white bold. water: paler. italic: only for names of the past (ancient seas, empires). mountain: meant to follow a range with rotate and curve.
   * curve: degrees the baseline bends (positive arches upwards). quiet: context label, dimmer and silent.
   */
  | (Base & {type: 'groundLabel'; text: string; center: LngLat; widthKm: number; rotate?: number; color?: string; kind?: 'land' | 'water' | 'mountain'; curve?: number; /** Neon halo in this colour, for a strait, river or sea the story is about. */ glow?: string; quiet?: boolean; italic?: boolean});

/** stink: eyes squeezed shut, a clothes peg on the nose. */
export type Mood = 'happy' | 'angry' | 'shocked' | 'stink';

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
  /** The library volcano on a real place, erupting: simulated fire and smoke, glowing streams. width in pixels, default 430. */
  | (Base & {type: 'eruption'; center: LngLat; width?: number})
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
  | (Base & {type: 'footage'; src: string; /** pin: round photo in a map pin whose tip stands on `center`. */ shape?: 'hex' | 'card' | 'full' | 'pin'; center?: LngLat; x?: number; y?: number; width?: number; /** With center: the picture stands this far from the place, joined to it by a line. */ dx?: number; dy?: number; slide?: Slide})
  /** A real report or web page (public/footage) lying tilted on the table. The camera travels over it and a marker swipes the words that matter. */
  | (Base & {type: 'page'; src: string; slide?: Slide; views?: PageView[]; marks?: PageMark[]})
  | (Base & {type: 'flagBuddy'; iso2: string; mood?: Mood; /** Another face from this word on. */ then?: {mood: Mood; at: Cue}; center?: LngLat; x?: number; y?: number; width?: number})
  | (Base & {type: 'weather'; kind: 'wind' | 'snow' | 'rain' | 'storm'; path?: LngLat[]; center?: LngLat; radius?: number; color?: string})
  /** Lookalike sticker melts away while `before` turns into `after` (same length). Put a fill under it. */
  | (Base & {type: 'swap'; src: string; center: LngLat; width: number; before: string; after: string; hold?: number})
  | (Base & {type: 'shake'; strength?: number})
  /**
   * How far away or alone a place is: a hatched disc sweeps round `center`. Give `to` (the nearest neighbour, the real distance is drawn and written first) or `km`.
   */
  | (Base & {type: 'reach'; center: LngLat; to?: LngLat; km?: number; text?: string; color?: string})
  /**
   * A piece of the real satellite ground tears off, turns clockwise by `degrees` around `pole` and leaves a new sea behind. duration: seconds until it rests.
   * For continents splitting or land drifting apart. List it first in its beat. What it shows is imagined: say on screen or in `facts` that it is not to scale.
   */
  | (Base & {type: 'breakaway'; area: string; pole: LngLat; degrees: number; duration?: number; color?: string})
  /**
   * A country turns into its flower `src` (a transparent cut-out): copies of it cover the land inside the exact border, then on the word in `open` (default 0.7 s after `at`) the outline itself bends into the one big flower.
   * stay: the land stays covered, no big flower. hues: degrees by which copies are recoloured, for a field of many colours. width in pixels where the camera rests. center: where the flower ends up (default: the middle of the area).
   * motion: float = bobs on water with ripples, strut = turns proudly, jab = lunges to `to` again and again from the word in `strike` on.
   */
  | (Base & {type: 'bloom'; area: string; src: string; stay?: boolean; hues?: number[]; width?: number; center?: LngLat; open?: Cue; /** Word on which the open flower glides to `center`. Default: while it opens. */ drift?: Cue; motion?: 'sway' | 'float' | 'strut' | 'jab'; to?: LngLat; strike?: Cue; glow?: string})
  /** Petals in the colours of the cut-out `src` blow off an area (or `center`) towards `to`. count: petals in the air. */
  | (Base & {type: 'petals'; src: string; hues?: number[]; area?: string; center?: LngLat; to: LngLat; count?: number; size?: number})
  /** Cut-outs grow out of the ground all over an area, back to front. */
  | (Base & {type: 'garden'; area: string; src: string; hues?: number[]; count: number; width: number})
  /** A foul smell: the simulated smoke in sick green drifts from `from` to every point of `to`. */
  | (Base & {type: 'stink'; from: LngLat; to: LngLat[]; width?: number})
  /** The real piece of map (with the flag on it) jumps up and lands again, with a face. count: jumps. */
  | (Base & {type: 'hop'; area: string; mood?: Mood; face?: LngLat; faceWidth?: number; height?: number; count?: number; /** Word of the first jump. Until `ouch` the face is happy. */ jump?: Cue; ouch?: Cue})
  /** Red shock rings that keep spreading from real epicentres. km: how far they spread. */
  | (Base & {type: 'quake'; points: LngLat[]; km?: number; color?: string})
  /** Many streams run through one place: from every point to `via`. Best with grade 'data'. */
  | (Base & {type: 'flows'; via: LngLat; points: LngLat[]; color?: string})
  /** Darkens everything except a soft circle around a place. radius in pixels where the camera rests. */
  | (Base & {type: 'light'; center: LngLat; radius?: number; strength?: number})
  /** A cut-out (or built-in icon) travels along a great circle and leaves a dashed trail. duration in seconds. flip: mirror a cut-out that faces the wrong way. */
  | (Base & {type: 'travel'; points: LngLat[]; src?: string; icon?: IconName; width?: number; flip?: boolean; duration?: number; color?: string})
  /** Names fly out of a place and stand around it; on `link` glowing lines join them. 3 to 8 short names. radius in pixels. */
  | (Base & {type: 'network'; center: LngLat; names: string[]; radius?: number; link?: Cue; color?: string})
  /** Things fall onto a place one by one and pile up. count: how many are drawn (up to 12). total: the real number, counted up below them. */
  | (Base & {type: 'gather'; center: LngLat; count: number; src?: string; icon?: IconName; total?: number; sub?: string; size?: number})
  /** The reasons in a row, then what they add up to: icon + icon + icon = result. */
  | (Base & {type: 'sum'; icons: IconName[]; result: string; color?: string; center?: LngLat; y?: number})
  /** Technical label: thin bent line, name on the line, value in yellow below. For tunnels, roads, dams, buildings. */
  | (Base & {type: 'spec'; center: LngLat; text: string; value: string; sub?: string; side?: 'left' | 'right'; color?: string})
  /** An imagined bridge between two places. question: "why not?" above it. On `collapse` it breaks and falls into the sea. */
  | (Base & {type: 'bridge'; from: LngLat; to: LngLat; question?: boolean; collapse?: Cue})
  /**
   * People act on a stage. src: a photo of the place (public/footage), without it a drawn shore. actors: cut-outs, or drawn dolls without `src`.
   * x: 0-1080 across the picture, y: feet (default 1180), height in pixels. lines: short spoken text over a head; each stays until the next one.
   * views: the camera on this stage, x and y 0-1 of the picture. Never put real quotes in a mouth that did not say them: mark jokes as jokes.
   */
  | (Base & {type: 'scene'; src?: string; actors: SceneActor[]; lines?: SceneLine[]; views?: PageView[]; slide?: Slide})
  /**
   * Cut through water: two shores, the real depth to scale. bridge: piers grow from the bottom. currents, drill, compare.at: words on which currents run,
   * the camera sinks into the rock to a drill, and a second water of `metres` slides in at the same scale (tunnel: a tube at that depth).
   */
  | (Base & {type: 'depth'; metres: number; text: string; sub?: string; shores?: [string, string]; bridge?: boolean; currents?: Cue; drill?: Cue;
      compare?: {metres: number; text: string; sub?: string; at: Cue; tunnel?: boolean}; slide?: Slide})
  /** Jump in time: the picture runs through an old film strip, a flash hides the cut exactly at `at`, `text` (the year) stands in the frame. Put it in the beat that begins the new time. */
  | (Base & {type: 'film'; text?: string; color?: string})
  /** Any React component registered in src/components/custom.tsx, shown in a dark-glass card. full: it draws the whole 1080x1920 picture, without a frame. marks: words on which its steps begin. */
  | (Base & {type: 'card'; component: string; title?: string; y?: number; height?: number; full?: boolean; marks?: Cue[]});

export type SceneActor = {src?: string; /** Coat of a drawn doll. */ color?: string; x: number; y?: number; height?: number; name?: string; at?: Cue; from?: 'left' | 'right' | 'up'; flip?: boolean};
export type SceneLine = {/** Number of the actor, from 0. */ actor: number; text: string; at: Cue};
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
  /** Shape of the world from this beat on, instead of the video's. The flat sheet bends into a ball (or unrolls) in the first 1.6 s of the beat. On the globe camera zoom means the size of the planet: 2.5 fills the height of a wide picture. */
  projection?: 'globe' | 'mercator';
  /** Long videos: this beat opens a chapter. Printed as a YouTube chapter in out/<id>/chapters.txt. */
  chapter?: string;
};

export type VideoConfig = {
  id: string;
  title: string;
  /** Spoken language for Whisper. For Hinglish use "hi" and write `say` in Roman script. */
  language: 'en' | 'hi';
  /** Natural Earth boundary viewpoint: "ind" draws India's official boundary, "default" the de-facto lines. */
  worldview: 'default' | 'ind' | 'usa' | 'chn' | 'pak' | 'bdg' | 'gbr' | 'deu' | 'fra';
  /** 'short' (default): 1080x1920. 'wide': 1920x1080, for long videos in chapters. Positions in pixels follow the shape. */
  format?: 'short' | 'wide';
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
  /** false: no spoken words at the bottom (the user's default for new videos). */
  captions?: boolean;
  /** Caption colour: 'emphasis' (only **words**), 'spoken' (every word as it is said) or 'none'. */
  captionHighlight?: 'emphasis' | 'spoken' | 'none';
  /** Speaking rate used only until the voiceover is transcribed. The reference channel speaks 3.0-3.4 words a second. */
  wordsPerSecond?: number;
  /** Adds silence at commas and full stops of the recording, so labels stay longer. Off by default: the user wants the voice exactly as recorded. */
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
   * what: plain description for the request. prompt: for an image generator. real: a real photo is required (a person, an event, a place shown as proof). credit: the line its licence asks for, written to credits.txt.
   */
  images?: Record<string, {what: string; prompt?: string; real?: boolean; credit?: string}>;
  /** One line per claim, with its source. Printed in the beat table for review. */
  facts: string[];
  beats: Beat[];
};

export type Word = {text: string; startMs: number; endMs: number};
export type VoiceFile = {audio: string; durationMs: number; words: Word[]};
