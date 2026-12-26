import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A';
const WIDE: {center: LngLat; zoom: number} = {center: [69, 25], zoom: 2.72};
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: string): Element => ({type: 'flag', area, iso2, at, until, opacity: 0.82, sfx: false});
const FIVE: [string, string][] = [['isr', 'il'], ['ind', 'in'], ['npl', 'np'], ['tha', 'th'], ['eth', 'et']];
const WEST: [string, string][] = [['gbr', 'gb'], ['fra', 'fr'], ['esp', 'es'], ['deu', 'de'], ['ita', 'it'], ['pol', 'pl'], ['swe', 'se'], ['ukr', 'ua'], ['rou', 'ro']];
const name = (text: string, center: LngLat, at: Element['at'], size = 84, more: {dx?: number; dy?: number; until?: string} = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size, ...more});

export const calendarYears: VideoConfig = {
  id: 'calendar-years',
  title: 'What year is it really?',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.82,
  tail: 0.5,
  start: {center: [69, 26], zoom: 2.6, pitch: 0, bearing: 0},
  areas: {
    usa: {country: 'USA'}, gbr: {country: 'GBR'}, fra: {country: 'FRA'}, esp: {country: 'ESP'}, deu: {country: 'DEU'}, ita: {country: 'ITA'}, pol: {country: 'POL'}, swe: {country: 'SWE'}, ukr: {country: 'UKR'}, rou: {country: 'ROU'},
    ind: {country: 'IND'}, npl: {country: 'NPL'}, tha: {country: 'THA'}, isr: {country: 'ISR'}, eth: {country: 'ETH'},
  },
  images: {
    'ethiopia-coffee.png': {what: 'Ethiopian man in white traditional clothes (shamma), relaxed, drinking coffee from a small cup without a handle, whole body',
      prompt: 'Cute chibi cartoon character, full body, standing, facing right: a cheerful young Ethiopian man with brown skin and short curly black hair, wearing a white Ethiopian shamma with a thin green, yellow and red woven border over white trousers and sandals, eyes closed in delight, sipping coffee from a small white handleless cup (sini) with steam rising. Same style as the attached reference picture: clean dark-brown outline, soft cel shading, big head. No white border around the figure, no text, no shadow, plain bright pink background (#FF00FF).'},
    'ethiopia-puzzled.png': {what: 'The same man, holding the cup, puzzled, one eyebrow up',
      prompt: 'The same character as in the previous picture, same clothes, same size, full body, facing right: he lowers the coffee cup and looks up puzzled, head tilted, one eyebrow raised, mouth slightly open, free hand turned up as if asking a question. Same style: clean dark-brown outline, soft cel shading. No white border around the figure, no text, no shadow, plain bright pink background (#FF00FF).'},
  },
  credits: ['Photo: "Old Court House Street, Calcutta in 1945" by Clyde Waddell, public domain, via Wikimedia Commons.'],
  facts: [
    'All five years are right on 26 December 2026, checked with the Unicode calendar library (ICU): Saka 1948, Buddhist Era 2569, Hebrew 5787, Ethiopian 2019',
    'DATED: on 1 January 2027 the West is in 2027, Thailand in 2570 and Ethiopia is 8 years behind until September. Nepal (April), India (March), Israel (October) stay right longer',
    'India: the national calendar (Saka) is official beside the Gregorian one since 22 March 1957; Saka 1948 began on 22 March 2026 (Wikipedia, knowindia.india.gov.in). Its 1948 is not the 1948 of our history books: vintage cars and black and white are a joke',
    'Nepal: Bikram Sambat 2083 began on 14 April 2026 (newsonair.gov.in, Himalayan Times)',
    'Thailand: Buddhist Era, 543 years ahead, official calendar (Wikipedia, Thai solar calendar). The city with flying cars is a joke',
    'Israel: the Hebrew calendar is official beside the Gregorian one (US Naval Observatory). It counts from the traditional date of creation, 3761 BC, so the highest number is not the oldest state or calendar; the figure who boasts is a joke',
    'Ethiopia: own calendar of 13 months, 2019 began on 11 September 2026; 7 years behind from September to December, 8 from January (Wikipedia, SBS Amharic). Coffee comes from Ethiopia (National Geographic). The lockdown line is a joke: the pandemic reached Ethiopia too, in its year 2012',
    'Photo: Old Court House Street, Calcutta, 1945, by Clyde Waddell, public domain (Wikimedia Commons). It is a photo of 1945, and the picture says so',
  ],
  beats: [
    {
      say: 'अगर हर देश अपने असली कैलेंडर के साल में जीने लगे, तो **थाईलैंड** फ्यूचर में होगा और **इथियोपिया** 7 साल पीछे!',
      hero: 'five countries in their flags, then Thailand leaps ahead and Ethiopia falls back',
      camera: [{at: 'तो', center: [69, 23], zoom: 2.8, duration: 1.4}],
      elements: [
        ...FIVE.map(([a, i], n) => flag(a, i, ['साल', 0, 'कैलेंडर', 'हर', 'अपने'][n], 'तो')),
        {type: 'hook', text: 'What year is it\nreally?', y: 340, until: 'तो'},
        flag('tha', 'th', 'तो'), {type: 'roll', text: '2569', start: 2026, center: [101, 15], at: 'थाईलैंड', dx: -50, dy: -190, size: 180},
        flag('eth', 'et', 'और'), {type: 'roll', text: '2019', start: 2026, center: [40, 9], at: 'और', dx: 120, dy: 190, size: 180, sub: '7 years behind'},
      ],
    },
    {
      say: 'सबसे पहले अमेरिका और यूरोप आराम से **2026** में बैठे रहते हैं,',
      hero: 'the West rests in 2026',
      camera: [{center: [-47, 40], zoom: 2, duration: 1.4}],
      elements: [
        flag('usa', 'us', 'पहले'), ...WEST.map(([a, i]) => flag(a, i, 'और')),
        {type: 'label', text: '**2026**', center: [-97, 39], at: 'आराम', dy: 150, dx: 20, size: 130}, {type: 'label', text: '**2026**', center: [10, 50], at: '2026', dy: 190, size: 130},
      ],
    },
    {
      say: 'लेकिन जैसे ही बाकी देश अपना कैलेंडर खोलते हैं, पूरा **टाइम ट्रैवल** शुरू हो जाता है!',
      hero: 'five flags light up one by one, then a tunnel of clocks',
      camera: [{...WIDE, duration: 1.4}, {at: 'शुरू', center: [80, 22.5], zoom: 3.95, duration: 1.2}],
      elements: [
        ...FIVE.map(([a, i], n) => flag(a, i, ['बाकी', 'देश', 'अपना', 'कैलेंडर', 'कैलेंडर'][n])),
        {type: 'label', text: 'Now **the others**', center: [69, 55], at: 'जैसे', until: 'पूरा', size: 104},
        {type: 'card', component: 'TimeTunnel', full: true, at: 'पूरा', sfx: 'whoosh'}, {type: 'shake', at: 'टाइम'},
      ],
    },
    {
      say: 'इधर **इंडिया** अपने ऑफिशियल शक कैलेंडर के हिसाब से सीधा **1948** में पहुंच जाता है,',
      hero: 'the year rolls back over India',
      elements: [
        flag('ind', 'in', 0), name('Saka calendar', [81, 3.4], 'ऑफिशियल', 100),
        {type: 'roll', text: '1948', start: 2026, center: [80, 41], at: 'से', size: 220, duration: 1},
      ],
    },
    {
      say: 'सड़कों पर **विंटेज गाड़ियां** और ब्लैक-एंड-व्हाइट ज़माना लौट आता है!',
      hero: 'a street of 1945 in black and white, old cars roll by',
      camera: [{at: 'आता', center: [84.1, 28.6], zoom: 5.5, duration: 1.5}],
      elements: [{type: 'card', component: 'OldStreet', full: true, sfx: false}, {type: 'film', text: '1948'}],
    },
    {
      say: 'बगल में **नेपाल** सीधा फ्यूचर में छलांग लगाकर **2083** में पहुंच जाता है।',
      hero: 'a rocket lifts Nepal into 2083',
      elements: [
        flag('npl', 'np', 0), name('Nepal', [84.1, 25.7], 0.3, 100),
        {type: 'roll', text: '2083', start: 2026, center: [84.1, 32.3], at: 'छलांग', size: 220},
        {type: 'sticker', src: 'library/rocket.png', center: [87.2, 29.4], width: 170, enter: 'rise', at: 'छलांग'},
      ],
    },
    {
      say: 'और **थाईलैंड?** वो तो अपने बौद्ध कैलेंडर से सीधा साल **2569** में',
      hero: 'the year rolls 543 years ahead over Thailand',
      camera: [{center: [101, 13.4], zoom: 4.6, duration: 1.3}],
      elements: [
        flag('tha', 'th', 0.4, '+1'), name('Buddhist calendar', [101, 3.6], 'अपने', 92, {until: '+1'}),
        {type: 'roll', text: '2569', start: 2026, center: [101, 22.6], at: 'से', until: '+1', size: 220, duration: 1.1},
      ],
    },
    {
      say: '**उड़ती कारों** के बीच घूम रहा है!',
      hero: 'an imagined city of 2569 with flying cars',
      camera: [{at: 'घूम', center: [35.2, 31.6], zoom: 6.2, duration: 1.8}],
      elements: [{type: 'card', component: 'FlyingCars', full: true, sfx: 'whoosh'}],
    },
    {
      say: 'उधर **इज़राइल 5787** में पहुंचकर सबको सबसे पुराना होने का रौब दिखाता है।',
      hero: 'the highest number of all, and an old man boasts about it',
      elements: [
        flag('isr', 'il', 0), name('Israel', [33.0, 31.9], 'इज़राइल', 92),
        {type: 'roll', text: '5787', start: 2026, center: [35.2, 35.2], at: 'इज़राइल', size: 220, duration: 1.2, sub: 'from 3761 BC'},
        {type: 'sticker', src: 'library/grandpa.png', center: [37.6, 30.4], width: 230, enter: 'rise', at: 'पहुंचकर'}, {type: 'bubble', text: "I'm the oldest!", center: [37.4, 31.9], at: 'सबको', size: 52},
      ],
    },
    {
      say: 'और आखिर में कैमरा ज़ूम होता है **इथियोपिया** पर, जो अभी भी साल **2019** में आराम से **कॉफी** पी रहा है,',
      hero: 'the camera dives to Ethiopia, still in 2019, with a coffee',
      camera: [{center: [44, 20], zoom: 3.3, duration: 0.9}, {at: 'होता', center: [39.6, 9.4], zoom: 4.95, duration: 1.4}],
      elements: [
        flag('eth', 'et', 'ज़ूम'), name('Ethiopia', [39.6, 1.6], 'इथियोपिया', 100, {until: 'आराम'}),
        {type: 'roll', text: '2019', start: 2026, center: [39.6, 18.6], at: 'भी', size: 220, duration: 1, sub: '7 years behind'},
        {type: 'sticker', src: 'ethiopia-coffee.png', center: [45, 0.5], width: 310, outline: false, enter: 'rise', at: 'आराम'},
      ],
    },
    {
      say: 'और सबको देखकर पूछता है, अरे भाई, ये **लॉकडाउन** क्या होता है?!',
      hero: 'the opening view again: the man in 2019 looks at all the others and asks',
      camera: [{center: [69, 23], zoom: 2.75, duration: 1.4}],
      elements: [
        ...FIVE.map(([a, i]) => flag(a, i, 0)),
        {type: 'label', text: '**5787**', center: [42, 45], at: 'सबको', until: 'ये', size: 96}, {type: 'label', text: '**1948**', center: [80, 0.5], at: 'देखकर', until: 'video', size: 96}, {type: 'label', text: '**2569**', center: [105, 27.5], at: 'पूछता', until: 'video', size: 96},
        {type: 'sticker', src: 'ethiopia-coffee.png', center: [45, 0.5], width: 310, outline: false, at: 0, until: 'पूछता', sfx: false}, {type: 'sticker', src: 'ethiopia-puzzled.png', center: [45, 0.5], width: 310, outline: false, enter: 'swap', at: 'पूछता'},
        {type: 'bubble', text: "What's a\nlockdown?", center: [43, 28], at: 'ये', size: 72},
      ],
    },
  ],
};
