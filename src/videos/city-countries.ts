import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A';
/** The largest city of each country (Natural Earth populated places), for the glow in the first scene. */
const BIGGEST: [number, number, number][] = [[3.39, 6.45, 0.55], [100.33, 5.41, 0.55], [44.39, 33.34, 0.55], [121.57, 25.04, 0.55], [37.17, 36.23, 0.55], [30.51, 50.44, 0.55], [55.28, 25.23, 0.55], [68.77, 38.56, 0.55], [-3.69, 40.4, 0.55], [-0.12, 51.5, 0.55], [29.01, 41.11, 0.55], [127.0, 37.57, 0.55], [26.1, 44.44, 0.55], [-9.15, 38.72, 0.55], [46.77, 24.64, 0.55], [4.27, 52.08, 0.55], [66.99, 24.87, 0.55], [85.31, 27.72, 0.55], [37.61, 55.75, 0.55], [19.02, 50.26, 0.55], [125.75, 39.02, 0.55], [35.93, 31.95, 0.55], [121.43, 31.22, 0.55], [13.4, 52.52, 0.55], [139.75, 35.69, 0.55], [72.86, 19.02, 0.55], [23.73, 37.99, 0.55], [51.42, 35.67, 0.55], [4.33, 50.84, 0.55], [49.86, 40.4, 0.55], [23.31, 42.69, 0.55], [69.29, 41.31, 0.55], [100.51, 13.75, 0.55], [106.69, 10.78, 0.55], [32.58, 0.32, 0.55], [39.27, -6.8, 0.55], [6.14, 46.21, 0.55], [25.32, 54.68, 0.55], [74.58, 42.88, 0.55], [28.03, -26.17, 0.55], [-7.62, 33.6, 0.55], [32.59, -25.95, 0.55], [120.98, 14.61, 0.55], [106.83, -6.17, 0.55], [12.48, 41.9, 0.55], [2.33, 48.87, 0.55], [31.25, 30.05, 0.55], [14.46, 50.09, 0.55], [15.31, -4.33, 0.55], [-0.22, 5.55, 0.55], [34.77, 32.08, 0.55], [69.18, 34.52, 0.55], [90.41, 23.73, 0.55], [3.05, 36.77, 0.55], [16.36, 48.2, 0.55], [27.56, 53.9, 0.55], [96.16, 16.79, 0.55], [10.18, 36.8, 0.55], [44.2, 15.36, 0.55], [28.28, -15.41, 0.55], [32.53, 15.59, 0.55], [18.1, 59.35, 0.55], [36.81, -1.28, 0.55], [47.51, -18.91, 0.55], [35.51, 33.87, 0.55], [38.7, 9.04, 0.55], [113.55, 22.2, 0.55], [31.04, -17.82, 0.55], [9.71, 4.06, 0.55], [30.06, -1.95, 0.55], [14.51, 46.06, 0.55], [17.12, 48.15, 0.55], [51.53, 25.29, 0.55], [21.17, 42.67, 0.55], [43.15, 11.6, 0.55], [33.78, -13.98, 0.55], [21.43, 42.0, 0.55], [13.18, 32.89, 0.55], [76.91, 43.33, 0.55], [15.28, -4.26, 0.55], [-4.04, 5.32, 0.55], [-1.53, 12.37, 0.55], [29.36, -3.38, 0.55], [57.5, -20.17, 0.55], [34.45, 31.53, 0.55], [50.58, 26.24, 0.55], [1.22, 6.13, 0.55], [58.38, 37.95, 0.55], [2.11, 13.52, 0.55], [-13.24, 8.47, 0.55], [28.86, 47.01, 0.55], [45.36, 2.07, 0.55], [58.59, 23.61, 0.55], [106.91, 47.92, 0.55], [-15.6, 11.87, 0.55], [24.1, 56.95, 0.55], [27.48, -29.32, 0.55], [15.05, 12.12, 0.55], [38.93, 15.33, 0.55], [16.0, 45.8, 0.55], [24.73, 59.43, 0.55], [9.46, 0.39, 0.55], [-15.98, 18.09, 0.55], [-8.0, 12.65, 0.55], [44.79, 41.73, 0.55], [102.6, 17.97, 0.55], [-13.68, 9.53, 0.55], [20.47, 44.82, 0.55], [18.56, 4.37, 0.55], [19.82, 41.33, 0.55], [44.51, 40.18, 0.55], [104.91, 11.55, 0.55], [13.23, -8.84, 0.55], [2.52, 6.4, 0.55], [18.38, 43.85, 0.55], [44.07, 9.56, 0.55], [14.51, 35.9, 0.55], [19.08, 47.5, 0.55], [10.75, 59.92, 0.55], [-6.25, 53.34, 0.55], [-10.8, 6.31, 0.55], [47.98, 29.37, 0.55], [24.93, 60.18, 0.55], [12.56, 55.68, 0.55], [-17.48, 14.72, 0.55], [103.85, 1.29, 0.55], [114.18, 22.31, 0.55]];
const flag = (area: string, iso2: string, at: Element['at'], until?: string, opacity = 0.8): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
/** The city turns gold: the colour of every new country in this video. */
const gold = (area: string, at: Element['at'], until?: string, opacity = 0.62): Element => ({type: 'fill', area, color: KEY, opacity, at, until});
const LONDON: LngLat = [2.3, 51.95], MUMBAI: LngLat = [72.6, 19.06], SEA: LngLat = [72.74, 19.15];

export const cityCountries: VideoConfig = {
  id: 'city-countries',
  title: 'If every biggest city became a country',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.85,
  tail: 0.9,
  start: {center: [44, 40], zoom: 2.75, pitch: 0, bearing: 0},
  areas: {
    london: {file: 'shapes/city-london.geojson'}, uk: {file: 'shapes/rest-uk.geojson'}, gbr: {country: 'GBR'},
    nyc: {file: 'shapes/city-newyork.geojson'}, us: {file: 'shapes/rest-us.geojson'},
    istanbul: {file: 'shapes/city-istanbul.geojson'}, turkey: {file: 'shapes/rest-turkey.geojson'},
    tokyo: {file: 'shapes/city-tokyo.geojson'}, japan: {file: 'shapes/rest-japan.geojson'},
    mumbai: {file: 'shapes/mumbai.geojson'}, ind: {country: 'IND'}, sgp: {file: 'shapes/singapore.geojson'},
  },
  // Drawn by scripts/fx/stickers/make.ts; the user can replace them with their own.
  images: {
    'library/clapperboard.png': {what: 'a film clapperboard with a film reel, cut out (Bollywood)'},
    'library/share-market.png': {what: 'candle bars with a rising yellow arrow, cut out (share market)'},
    'library/vada-pav.png': {what: 'a vada pav with a green chilli, cut out'},
  },
  facts: [
    'IMAGINED map: a joke scenario. Where the pieces float to, and their size after they come loose, is invented. The city outlines are real',
    'London: SCRIPT SAYS "half its money". Not true. London produced about 618 of about 2,700 billion pounds in 2023, roughly 23 percent of UK GDP (ONS regional GDP, city table on Wikipedia; UK total from memory, to confirm). No number is shown on screen',
    'London outline: UK region London (ONS). New York City: the five boroughs. Istanbul: the province',
    'Istanbul province reaches from the Black Sea to the Sea of Marmara, so without it Thrace has no land link inside Turkey: "two pieces" holds on the map (Natural Earth)',
    'Tokyo: "one third" holds only roughly and only for Greater Tokyo (Tokyo, Kanagawa, Saitama, Chiba): about 37 million, 30 percent of Japan. Tokyo prefecture alone has 11.5 percent (Statistics Bureau of Japan, 2024). The gold area is Greater Tokyo and the picture says "3 in 10"',
    'Mumbai is the largest Indian city by city limits (Census 2011: 12.4 million, Delhi municipal area 11.0). By urban area Delhi is larger (UN World Urbanization Prospects 2025: Delhi 30.2 million, 4th in the world). Commenters will raise it',
    'Mumbai has the most billionaires of any Indian city (Hurun lists 2025). Bombay Stock Exchange and National Stock Exchange are both there. Outline: Census 2011 districts Mumbai and Mumbai Suburban, DataMeet, CC BY',
    'Singapore: a city that has been its own country since 9 August 1965, when it left Malaysia',
    'Glowing points: the largest city of each country with more than 300,000 people (Natural Earth populated places)',
  ],
  beats: [
    {
      say: 'सोचो अगर हर देश का **सबसे बड़ा शहर** अलग देश बन जाए, यूके **रोएगा,** पर सिंगापुर **हंसेगा!**',
      hero: 'every biggest city glows; the UK cries at one end of the map, Singapore laughs at the other',
      camera: [{at: 0, center: [57, 38], zoom: 2.18, pitch: 0, bearing: 0, duration: 1.9}],
      elements: [
        {type: 'heatmap', points: BIGGEST, radius: 26, at: 0, sfx: false},
        {type: 'hook', text: 'Biggest city =\nnew country?', y: 400, at: 0.1, until: 'यूके'},
        flag('gbr', 'gb', 'यूके', undefined, 0.95),
        {type: 'flagBuddy', iso2: 'gb', mood: 'sad', center: [8, 57], width: 250, at: 'यूके'},
        {type: 'flagBuddy', iso2: 'sg', mood: 'laugh', center: [97, -6], width: 250, at: 'सिंगापुर'},
      ],
    },
    {
      say: 'सबसे पहले **लंदन** एक चमकते बुलबुले में यूके से **अलग** हो जाता है।',
      hero: 'London lifts out of England in a shining bubble',
      camera: [{at: 0, center: [1.0, 51.9], zoom: 6.95, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        flag('uk', 'gb', 0), gold('london', 'लंदन', '+1'),
        {type: 'breakaway', area: 'london', to: LONDON, grow: 1.7, carry: 'bubble', duration: 1.5, at: 'बुलबुले', until: '+1', sfx: 'whoosh'},
        {type: 'label', sfx: 'typing', text: '**London**', center: [2.1, 53.7], at: 'लंदन', size: 104},
      ],
    },
    {
      say: 'बेचारा ब्रिटेन अपना आधा पैसा खोकर **खाली जेब** देखता रह जाता है।',
      hero: 'coins fly to the bubble, Britain is left crying',
      camera: [{at: 0, center: [-0.6, 53.6], zoom: 5.75, pitch: 0, bearing: 0, duration: 1.3}, {at: 'है।', center: [-48, 44], zoom: 2.35, duration: 1.4}],
      elements: [
        flag('uk', 'gb', 0),
        ...([[-1.9, 52.6], [-2.4, 53.6], [-3.4, 51.8]] as LngLat[]).map((p, i): Element => ({type: 'travel', points: [p, LONDON], src: 'library/coins.png', width: 120, duration: 1, at: i === 0 ? 'आधा' : i === 1 ? 'पैसा' : 'खोकर', until: 'देखता', color: KEY, sfx: i ? false : undefined})),
        {type: 'flagBuddy', iso2: 'gb', mood: 'sad', center: [-3.2, 55.6], width: 300, at: 'ब्रिटेन'},
        {type: 'label', text: '**Empty** pockets', center: [0.7, 57.3], at: 'खाली', size: 92},
      ],
    },
    {
      say: 'उधर अमेरिका से **न्यूयॉर्क** तैरकर समंदर में निकल जाता है,',
      hero: 'New York City drifts into the Atlantic',
      camera: [{at: 'न्यूयॉर्क', center: [-73.75, 40.5], zoom: 8.5, duration: 1.6, ease: 'dive'}, {at: 'है,', center: [-24, 44], zoom: 2.7, duration: 1.6}],
      elements: [
        flag('us', 'us', 0.1, 'समंदर'), gold('nyc', 'न्यूयॉर्क'),
        {type: 'breakaway', area: 'nyc', to: [-73.55, 40.22], degrees: 8, grow: 1.15, duration: 1.5, at: 'तैरकर'},
        {type: 'label', sfx: 'typing', text: '**New York**', center: [-73.85, 41.25], at: 'तैरकर', size: 108},
      ],
    },
    {
      say: 'और तुर्की से **इस्तांबुल** अलग होकर उसे **दो टुकड़ों** में बांट देता है।',
      hero: 'Istanbul floats into the Black Sea and Turkey is cut in two',
      camera: [{at: 'इस्तांबुल', center: [30.4, 41.0], zoom: 6.3, duration: 1.7, ease: 'dive'}],
      elements: [
        flag('turkey', 'tr', 0, undefined, 0.85), gold('istanbul', 'इस्तांबुल'),
        {type: 'breakaway', area: 'istanbul', to: [30.7, 43.0], grow: 1.9, duration: 1.6, at: 'अलग'},
        {type: 'label', sfx: 'typing', text: '**Istanbul**', center: [30.6, 44.8], at: 'होकर', size: 100},
        {type: 'label', text: '1', center: [27.0, 41.2], at: 'दो', size: 120, color: KEY}, {type: 'label', text: '2', center: [33.6, 39.2], at: 'टुकड़ों', size: 170, color: KEY},
      ],
    },
    {
      say: 'जापान का तो **सबसे बुरा हाल** होता है, क्योंकि **टोक्यो** अकेला ही देश की **एक-तिहाई** आबादी लेकर **वॉकआउट** कर देता है!',
      hero: 'three of ten people go to Tokyo, then Tokyo walks out',
      camera: [{at: 0, center: [92, 40], zoom: 3.0, pitch: 0, bearing: 0, duration: 1.3}, {at: 'बुरा', center: [139.6, 36.6], zoom: 5.7, duration: 1.6, ease: 'dive'}],
      elements: [
        flag('japan', 'jp', 0.2, undefined, 0.8), gold('tokyo', 'टोक्यो'),
        {type: 'breakaway', area: 'tokyo', to: [143.2, 33.4], grow: 1.9, carry: 'legs', duration: 1.05, at: 'वॉकआउट'},
        {type: 'label', sfx: 'typing', text: 'Greater **Tokyo**', center: [139.8, 33.2], at: 'टोक्यो', until: 'वॉकआउट', size: 84},
        {type: 'crowd', count: 10, cols: 5, icon: 'person', marked: 3, mark: 'की', fly: 'लेकर', area: 'tokyo', y: 480, landed: 46, at: 'अकेला', until: 'कर', text: '**3 in 10** people'},
        {type: 'shake', at: 'वॉकआउट', strength: 0.6},
        {type: 'label', text: 'Bye, Japan!', center: [138.6, 31.4], at: 'वॉकआउट', size: 104},
      ],
    },
    {
      say: 'अब ज़रा **इंडिया** देखो, **मुंबई** वेस्ट कोस्ट से कटकर एक छोटा-सा **अरबपति आइलैंड** बन जाता है।',
      hero: 'Mumbai is cut off the west coast and becomes an island',
      camera: [{at: 0, center: [80, 21], zoom: 3.95, pitch: 0, bearing: 0, duration: 1.5}, {at: 'मुंबई', center: [72.74, 19.15], zoom: 9.6, duration: 2, ease: 'dive'}],
      elements: [
        flag('ind', 'in', 0.2, 'वेस्ट'), gold('mumbai', 'वेस्ट', '+1', 0.5),
        {type: 'breakaway', area: 'mumbai', to: MUMBAI, grow: 1.05, duration: 1.7, at: 'से', until: '+1'},
        {type: 'label', text: '**Billionaire**\nisland', center: [72.7, 19.46], at: 'एक', size: 108},
      ],
    },
    {
      say: '**बॉलीवुड,** शेयर बाज़ार और **वड़ा पाव,** सब एक **नए देश** में!',
      hero: 'film, shares and vada pav land around the new island',
      camera: [{at: 3.68, center: [87, 11], zoom: 4.3, duration: 1.5}],
      elements: [
        {type: 'sticker', src: 'library/clapperboard.png', x: 245, y: 365, width: 230, at: 'बॉलीवुड'}, {type: 'label', text: 'Bollywood', center: SEA, dx: -295, dy: -235, at: 'बॉलीवुड', size: 60},
        {type: 'sticker', src: 'library/share-market.png', x: 730, y: 365, width: 230, at: 'शेयर'}, {type: 'label', text: 'Share market', center: SEA, dx: 190, dy: -235, at: 'शेयर', size: 60},
        {type: 'sticker', src: 'library/vada-pav.png', x: 790, y: 1150, width: 220, at: 'वड़ा'}, {type: 'label', text: 'Vada pav', center: SEA, dx: 250, dy: 520, at: 'वड़ा', size: 60},
        {type: 'label', text: 'New\n**country!**', center: SEA, dx: -180, dy: 480, at: 'एक', size: 92},
      ],
    },
    {
      say: 'और आखिर में **सिंगापुर** सबको देखकर आराम से कंधे उचकाता है',
      hero: 'Singapore in its flag, shrugging',
      camera: [{at: 'सबको', center: [103.85, 1.42], zoom: 9.95, duration: 1.8, ease: 'dive'}],
      elements: [
        flag('sgp', 'sg', 0.2, '+1', 0.85),
        {type: 'label', sfx: 'typing', text: '**Singapore**', center: [103.82, 1.13], at: 'देखकर', size: 100},
        {type: 'flagBuddy', iso2: 'sg', mood: 'shrug', x: 497, y: 625, width: 290, at: 'कंधे', until: '+1'},
      ],
    },
    {
      say: 'और बोलता है, भाई, मेरे लिए तो ये **रोज़ का काम** है!',
      hero: 'the city that already is a country',
      elements: [
        {type: 'bubble', text: 'Same as\nevery day!', x: 497, y: 495, size: 60, at: 'भाई,'},
        {type: 'label', text: 'A country since **1965**', center: [103.82, 1.13], at: 'तो', size: 78},
      ],
    },
  ],
};
