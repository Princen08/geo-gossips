import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A';
const WORLD: {center: LngLat; zoom: number} = {center: [20, 56], zoom: 1.15};
type Of<T extends Element['type']> = Extract<Element, {type: T}>;
const bird = (n: string) => `library/${n}.png`;
const flag = (area: string, iso2: string, at: Element['at'], until?: Element['until'], opacity = 0.85): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const name = (text: string, center: LngLat, at: Element['at'], more: Partial<Of<'label'>> = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size: 84, ...more});
/** Every bird on the world map: country, flag, picture, width, and the way it runs in the last scene. */
const ALL: {area: string; iso2: string; src: string; width: number; run: [number, number]; wait: number; flies?: boolean; dx?: number; dy?: number}[] = [
  {area: 'ind', iso2: 'in', src: 'peacock', width: 150, run: [700, -900], wait: 0, dy: -10},
  {area: 'fra', iso2: 'fr', src: 'rooster', width: 105, run: [-260, -1100], wait: 0.08, dy: -20},
  {area: 'jpn', iso2: 'jp', src: 'pheasant', width: 135, run: [1000, -420], wait: 0.14},
  {area: 'nzl', iso2: 'nz', src: 'kiwi', width: 105, run: [900, 420], wait: 0.2, dx: -10},
  {area: 'usa', iso2: 'us', src: 'eagle', width: 160, run: [-900, -520], wait: 0.12, flies: true},
  {area: 'col', iso2: 'co', src: 'condor', width: 165, run: [-1050, -80], wait: 0.2, flies: true},
  {area: 'chl', iso2: 'cl', src: 'condor', width: 165, run: [-900, 500], wait: 0.1, flies: true},
];

export const nationalBirds: VideoConfig = {
  id: 'national-birds',
  title: 'If every country became its national bird',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  captions: false,
  imagery: 'esri',
  brightness: 0.86,
  tail: 1.1,
  start: {...WORLD, zoom: 1.05, pitch: 0, bearing: 0},
  areas: {
    ind: {country: 'IND'}, usa: {file: 'shapes/usa-48.geojson'}, usaRest: {file: 'shapes/usa-rest.geojson'}, fra: {country: 'FRA'}, deu: {country: 'DEU'}, col: {country: 'COL'}, chl: {country: 'CHL'}, nzl: {country: 'NZL'}, jpn: {country: 'JPN'}, mus: {country: 'MUS'},
    sea: {file: 'shapes/indian-ocean.geojson'},
  },
  images: Object.fromEntries(Object.entries({
    peacock: 'Indian peacock standing, tail closed, facing right', 'peacock-fan': 'the same peacock from the front with its fan fully open', rooster: 'French rooster crowing, beak open, facing right', condor: 'Andean condor flying, wings wide, facing right',
    kiwi: 'round, fluffy kiwi, facing right', pheasant: 'Japanese green pheasant with a stare, facing right', dodo: 'plump dodo, facing right (the ghost is made from this picture)',
  }).map(([k, what]) => [bird(k), {what, prompt: 'see out/national-birds/prompts.md'}])),
  facts: [
    'IMAGINED: countries do not turn into birds, the Indian Ocean does not change colour',
    'India: Indian peafowl (Pavo cristatus), national bird: Government of India, national symbols',
    'USA: bald eagle, the national bird by law only since 24 December 2024: Public Law 118-206, 36 U.S.C. 306',
    'France: the Gallic rooster is a famous but unofficial emblem, it is not in the constitution: elysee.fr, "The rooster"',
    'Colombia and Chile: Andean condor, on both coats of arms; it is also the national bird of Bolivia and Ecuador: The Peregrine Fund, national coats of arms',
    'New Zealand: the kiwi is a national icon without a law, and it cannot fly: NZ Department of Conservation',
    'Japan: the green pheasant (kiji) was chosen in 1947 by a non-government body: Japan Search (jpsearch.go.jp), Wikipedia "Green pheasant"',
    'Mauritius: the dodo lived only there and is on the coat of arms (1906). Last widely accepted sighting 1662, perhaps as late as about 1680: Natural History Museum London. So "1600s"',
    'Indian Ocean outline: Natural Earth 1:10m marine areas. Borders: Natural Earth, Indian viewpoint',
  ],
  beats: [
    {
      say: 'सोचो अगर हर देश अपना **नेशनल बर्ड** बन जाए,',
      hero: 'seven flags light up and pop into seven birds',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        ...ALL.map((b): Element => flag(b.area, b.iso2, -0.6, '+1', 0.9)), flag('usaRest', 'us', -0.6, '+1', 0.9), // lit from the very first frame, which is also the thumbnail
        ...ALL.map((b, i): Element => ({type: 'morph', enter: 'pop', area: b.area, src: bird(b.src), width: b.width, dx: b.dx, dy: b.dy, at: 0.5 + i * 0.12, sfx: i % 2 ? false : 'tap', until: '+1'})),
        {type: 'hook', text: 'If countries\nwere birds', y: 285, accent: KEY},
      ],
    },
    {
      say: 'इंडिया **मोर** बनेगा, पर मॉरीशस को देखकर **डर** लग जाएगा!',
      hero: 'the peacock on India, and something dark over Mauritius',
      camera: [{center: [66, 7], zoom: 2.65, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'light', center: [57.55, -20.25], radius: 250, strength: 0.6, at: 'पर'},
        {type: 'morph', enter: 'pop', area: 'mus', src: bird('dodo'), width: 330, look: 'shadow', fixed: true, dy: -40, at: 'देखकर', duration: 0.8},
        name('Mauritius **???**', [57.55, -20.25], 'मॉरीशस', {dy: 260, dx: 0, size: 88}),
      ],
    },
    {
      say: 'सबसे पहले इंडिया एक विशाल नीले-हरे **मोर** में बदल जाता है,',
      hero: 'India lifts off in its flag and bends into a peacock',
      camera: [{center: [82, 21.5], zoom: 3.95, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        flag('ind', 'in', 0.5, 'बदल', 0.9),
        {type: 'morph', area: 'ind', iso2: 'in', src: bird('peacock'), width: 760, dx: 10, dy: -20, at: 'मोर', duration: 1.1, until: '+1', acts: [{do: 'hop', height: 45, times: 2, at: '+1 जैसे'}, {do: 'become', src: bird('peacock-fan'), width: 1120, at: '+1 पंख'}]},
        name('India', [82, 21.5], 'इंडिया', {dy: -430, size: 100, until: 'मोर'}), name('**Peacock**', [82, 21.5], 'मोर', {dy: -430, size: 110}),
      ],
    },
    {
      say: 'और जैसे ही वो अपने चमकते **पंख** फैलाता है, पूरा हिंद महासागर **रंगीन** हो जाता है।',
      hero: 'the tail opens and its colours run over the whole Indian Ocean',
      camera: [{at: 'फैलाता', center: [76, -9], zoom: 2.75, pitch: 0, bearing: 0, duration: 1.5}, {at: 'जाता', center: [-98, 48], zoom: 3.05, duration: 1.4}],
      elements: [
        {type: 'tide', area: 'sea', center: [79, 14], colors: ['#0b5fd6', '#12b7a6', '#1fae5a', '#f0b429', '#1747c9', '#7a3fd0'], radius: 900, duration: 1.9, at: 'पूरा'},
        name('Indian **Ocean**', [77, -31], 'हिंद', {size: 100}),
      ],
    },
    {
      say: 'उधर अमेरिका एक गुस्सैल **बॉल्ड ईगल** बनकर पूरे नॉर्थ अमेरिका के ऊपर मंडराने लगता है,',
      hero: 'the USA becomes an eagle and circles over the continent',
      camera: [{at: 'लगता', center: [7, 48], zoom: 4.6, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        flag('usa', 'us', 'अमेरिका', 'बॉल्ड', 0.9), flag('usaRest', 'us', 'अमेरिका', undefined, 0.9),
        {type: 'morph', area: 'usa', iso2: 'us', src: bird('eagle'), width: 620, flies: true, at: 'बॉल्ड', duration: 1.05, acts: [{do: 'roam', radius: 190, seconds: 2.7, at: 'नॉर्थ'}]},
        name('USA', [-98, 43], 'अमेरिका', {dy: -400, size: 100, until: 'बॉल्ड'}), name('**Bald** eagle', [-98, 43], 'बॉल्ड', {dy: -430, size: 104, until: 'नॉर्थ'}),
        name('Official since **2024**', [-98, 43], 'नॉर्थ', {dy: -430, size: 80}),
      ],
    },
    {
      say: 'तो फ्रांस एक शोर मचाने वाला **मुर्गा** बनकर सुबह-सुबह जर्मनी की **नींद** खराब कर देता है।',
      hero: 'the French rooster crows until sleeping Germany jumps',
      camera: [{at: 'है', center: [-68, -16], zoom: 2.9, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('fra', 'fr', 'फ्रांस', 'मुर्गा', 0.9), flag('deu', 'de', 'फ्रांस', undefined, 0.8),
        {type: 'morph', area: 'fra', iso2: 'fr', src: bird('rooster'), width: 430, dx: -70, dy: 10, at: 'मुर्गा', duration: 0.95},
        {type: 'flagBuddy', iso2: 'de', mood: 'asleep', wake: 'नींद', center: [11.2, 51.3], width: 230, at: 'मचाने'},
        {type: 'shout', center: [2.6, 46.6], to: [10.2, 51], dx: 110, dy: -130, at: 'सुबह-सुबह'},
        name('France', [2.6, 41], 'फ्रांस', {dy: 60, size: 92, until: 'मुर्गा'}), name('**Rooster**', [2.6, 41], 'मुर्गा', {dy: 60, size: 100}),
      ],
    },
    {
      say: 'साउथ अमेरिका में कोलंबिया और चिली विशाल **कोंडोर** बनकर आसमान घेर लेते हैं।',
      hero: 'two countries turn into the same giant bird',
      camera: [{at: 'घेर', center: [52, -22], zoom: 1.75, pitch: 0, bearing: 0, duration: 1.1}],
      elements: [
        flag('col', 'co', 'कोलंबिया', 'विशाल', 0.9), flag('chl', 'cl', 'कोलंबिया', 'विशाल', 0.9),
        {type: 'morph', area: 'col', iso2: 'co', src: bird('condor'), width: 520, flies: true, at: 'विशाल', duration: 0.95, acts: [{do: 'grow', by: 1.45, seconds: 0.9, at: 'आसमान'}]},
        {type: 'morph', area: 'chl', iso2: 'cl', src: bird('condor'), width: 520, flies: true, sfx: false, at: 'विशाल', duration: 1.05, acts: [{do: 'grow', by: 1.45, seconds: 0.9, at: 'आसमान'}]},
        name('Colombia', [-97, -6], 'कोलंबिया', {size: 68}), name('Chile', [-92, -45], 'चिली', {size: 68}),
        name('Andean **condor**', [-68, -16], 'विशाल', {size: 92, dy: -430}),
      ],
    },
    {
      say: 'वहीं नीचे न्यूज़ीलैंड एक गोल-मटोल **कीवी** बन जाता है, जो बेचारा **उड़ भी नहीं सकता!**',
      hero: 'a round kiwi tries to take off, and lands again',
      seamless: true,
      camera: [{center: [168, -42], zoom: 4.3, pitch: 0, bearing: 0, duration: 1.2}, {at: 4.2, center: [138, 37], zoom: 4.2, duration: 1.2}],
      elements: [
        flag('nzl', 'nz', 'नीचे', 'कीवी', 0.95),
        {type: 'morph', area: 'nzl', iso2: 'nz', src: bird('kiwi'), width: 520, center: [170, -42], dy: 60, at: 'कीवी', duration: 0.95, acts: [{do: 'hop', height: 130, times: 2, at: 'उड़'}]},
        name('New Zealand', [168, -42], 'न्यूज़ीलैंड', {dy: -390, size: 92, until: 'कीवी'}), name('**Kiwi**', [168, -42], 'कीवी', {dy: -430, size: 110}),
      ],
    },
    {
      say: 'उधर जापान का **हरा तीतर** बड़े स्टाइल से सबको घूरता है।',
      hero: 'the green pheasant rises into a close-up and stares at the viewer',
      seamless: true,
      camera: [{at: 'सबको', center: [78, -4], zoom: 2.3, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        flag('jpn', 'jp', 'उधर', 'तीतर', 0.95),
        {type: 'morph', area: 'jpn', iso2: 'jp', src: bird('pheasant'), width: 640, at: 'तीतर', until: 'से', duration: 0.95},
        name('Japan', [138, 37], 'जापान', {dy: -390, size: 100, until: 'से'}),
        {type: 'blur', strength: 16, at: 'से'},
        {type: 'sticker', src: bird('pheasant'), width: 940, enter: 'rise', x: 500, y: 860, at: 'से'},
        {type: 'hook', text: 'Green\npheasant', y: 380, accent: KEY, at: 'से'},
      ],
    },
    {
      say: 'और आखिर में बारी आती है छोटे-से **मॉरीशस** की, जिसका नेशनल बर्ड **डोडो** सदियों पहले **विलुप्त** हो चुका है।',
      hero: 'tiny Mauritius, and its dodo turning grey and dissolving',
      camera: [{center: [57.57, -20.27], zoom: 8.75, pitch: 0, bearing: 0, duration: 2.1, ease: 'dive'}],
      elements: [
        flag('mus', 'mu', 'छोटे-से', '+1 चमकते', 0.8),
        name('Mauritius', [57.57, -20.27], 'मॉरीशस', {dy: -400, size: 104, until: 'डोडो'}),
        {type: 'morph', enter: 'pop', area: 'mus', src: bird('dodo'), width: 430, at: 'डोडो', acts: [{do: 'vanish', at: 'विलुप्त'}]},
        name('Extinct since\nthe **1600s**', [57.57, -20.27], 'डोडो', {dy: -400, size: 92, until: '+1 चमकते'}),
      ],
    },
    {
      say: 'तो मैप पर मॉरीशस सीधा एक चमकते हुए **भूत-डोडो** में बदल जाता है,',
      hero: 'the island itself lights up and rises as a glowing ghost dodo',
      grade: 'data',
      elements: [
        {type: 'shake', at: 'भूत-डोडो', strength: 11},
        {type: 'morph', area: 'mus', iso2: 'mu', src: bird('dodo'), width: 540, look: 'ghost', fixed: true, dy: -20, at: 'चमकते', duration: 1.1, until: 'video', acts: [{do: 'grow', by: 1.18, seconds: 1.4, at: '+0'}]},
      ],
    },
    {
      say: 'जिसे देखकर बाकी सारे पंछी **भाग** खड़े होते हैं!',
      hero: 'the ghost towers over the world map and every other bird flees',
      grade: 'data',
      camera: [{...WORLD, center: [24, 12], pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        ...ALL.map((b): Element => ({type: 'morph', enter: 'pop', area: b.area, src: bird(b.src), width: b.width, dx: b.dx, dy: b.dy, flies: b.flies, sfx: false, at: 'बाकी', acts: [{do: 'flee', by: b.run, wait: b.wait, at: 'भाग'}]})),
        {type: 'bubble', text: 'Boo!', x: 640, y: 560, size: 88, at: 'खड़े', until: 'video'},
      ],
    },
  ],
};
