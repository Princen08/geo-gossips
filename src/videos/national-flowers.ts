import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const flag = (area: string, iso2: string, at: Element['at'], until?: Element['until'], opacity = 0.78): Element => ({type: 'flag', area, iso2, at, until, opacity, mainland: ['sct', 'usa', 'fra'].includes(area), sfx: false});
/** Red, yellow, pink and violet tulips from one cut-out. */
const HUES = [0, 48, 330, 280];
const F = (name: string) => `library/${name}.png`;
const small = (name: string, center: LngLat, at: number, width = 170, until?: Element['until']): Element => ({type: 'sticker', src: F(name), center, width, at, until, sfx: at > 0.3 ? 'tap' : false});

export const nationalFlowers: VideoConfig = {
  id: 'national-flowers',
  title: 'What if every country became its national flower?',
  language: 'hi',
  worldview: 'ind',
  captions: false,
  accent: '#FFD60A',
  imagery: 'esri',
  brightness: 0.86,
  tail: 1.3,
  start: {center: [70, 45], zoom: 2.1, pitch: 0, bearing: 0},
  areas: {
    ind: {country: 'IND'}, jpn: {country: 'JPN'}, nld: {country: 'NLD'}, usa: {country: 'USA'}, fra: {country: 'FRA'}, idn: {country: 'IDN'}, mys: {country: 'MYS'}, aus: {country: 'AUS'},
    sct: {unit: 'SCT'}, eng: {unit: 'ENG'},
  },
  facts: [
    'IMAGINED story: countries turning into flowers, the smell reaching the neighbours, England being pricked and jumping. Flowers are not to scale',
    'India, lotus: listed on government sites (india.gov.in, knowindia), but never officially notified: Botanical Survey of India RTI reply, and the minister in the Rajya Sabha, July 2019 (ThePrint, Deccan Herald). It is the national flower by custom',
    'Japan, cherry blossom: by custom, never set in law; the chrysanthemum is the flower of the Imperial House',
    'Netherlands, tulip: by custom; the daisy won a public vote for national flower in 2023 (list of floral emblems)',
    'USA, rose: official, Public Law 99-449 and Proclamation 5574, 1986; 36 U.S.C. 303. The law names no colour',
    'France, iris: by custom, from the fleur-de-lis of the kings',
    'Indonesia, Rafflesia arnoldii: one of three national flowers, the "rare flower" (Presidential Decree 4/1993), beside jasmine and the moon orchid. Largest single flower: about 1 m, record 1.14 m. Smells of rotting flesh',
    'Scotland, thistle: national emblem for centuries, on silver coins since 1474 (National Records of Scotland, NTS). Which species is meant is not settled',
    'Borders: Natural Earth 1:10m, Indian viewpoint; Scotland and England are its map units',
  ],
  images: {
    ...Object.fromEntries(['lotus', 'cherry-blossom', 'rose', 'iris', 'rafflesia'].map((n) => [F(n), {what: `${n} (sheet "National flowers")`}])),
    ...Object.fromEntries(['thistle', 'tulip'].map((n) => [F(n), {what: `${n} (sheet "Flowers with stem")`}])),
    'rafflesia-real.jpg': {what: 'a real, open Rafflesia arnoldii in the forest, the whole flower in the picture', real: true, credit: 'Photo: "Rafflesia arnoldii Bengkulu 01" by SofianRafflesia, Wikimedia Commons, CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), cropped.'},
  },
  beats: [
    {
      say: 'सोचो अगर हर देश अपना **नेशनल फ्लावर** बन जाए—',
      hero: 'the whole world in bloom, a flower on every country',
      elements: [
        small('lotus', [79, 21], 0, 300), small('iris', [6, 46], 0.35, 190), small('rafflesia', [115, -2], 0.55, 230, '+1'), small('cherry-blossom', [136, 38], 0.75, 190, '+1'),
        {type: 'hook', text: 'If countries\nwere flowers', y: 330},
      ],
    },
    {
      say: 'इंडिया **कमल** बनेगा, पर स्कॉटलैंड सबको **कांटे** चुभोएगा!',
      hero: 'the lotus on India, then the thistle stabbing out of Scotland',
      camera: [{at: 0, center: [37, 41], zoom: 2.7, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        flag('ind', 'in', 'इंडिया'), {type: 'sticker', src: F('lotus'), center: [79, 21], width: 330, at: 'कमल'},
        flag('sct', 'gb-sct', 'स्कॉटलैंड', undefined, 0.9), {type: 'bloom', area: 'sct', src: F('thistle'), width: 300, center: [-4, 57], at: 'स्कॉटलैंड', open: 'स्कॉटलैंड', motion: 'jab', to: [12, 50], strike: 'कांटे'},
        {type: 'label', text: '**Ouch!**', center: [16, 63], at: 'कांटे', size: 110, dy: -60},
      ],
    },
    {
      say: 'सबसे पहले **इंडिया** एक विशाल चमकते गुलाबी **कमल** में बदल जाता है— जो हिंद महासागर में एकदम शान से तैरता हुआ दिखता है।',
      hero: 'India turns into a glowing pink lotus and floats on the Indian Ocean',
      camera: [{center: [81, 25.5], zoom: 3.95, pitch: 0, bearing: 0, duration: 1.4}, {at: 'जो', center: [79, 11], zoom: 3.6, duration: 1.4}],
      elements: [
        flag('ind', 'in', 0.3, 'कमल'),
        {type: 'bloom', area: 'ind', src: F('lotus'), width: 640, center: [79, -3], at: 'चमकते', open: 'कमल', drift: 'जो', motion: 'float', glow: '#ff5fa8'},
        {type: 'label', text: 'India\n**Lotus**', center: [81, 40], at: 'गुलाबी', until: 'जो', size: 104, dy: -40},
        {type: 'groundLabel', text: 'Indian Ocean', center: [79, -17], widthKm: 3300, kind: 'water', curve: -16, at: 'महासागर', quiet: true},
      ],
    },
    {
      say: 'उधर **जापान** चेरी ब्लॉसम की गुलाबी **पंखुड़ियों** में उड़ने लगता है,',
      hero: 'Japan blows away in cherry petals',
      camera: [{center: [139, 40], zoom: 4.45, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        flag('jpn', 'jp', 0, undefined, 0.88),
        {type: 'bloom', area: 'jpn', src: F('cherry-blossom'), stay: true, at: 'गुलाबी'},
        {type: 'petals', src: F('cherry-blossom'), area: 'jpn', to: [153, 45], count: 90, at: 'पंखुड़ियों'},
        {type: 'label', text: 'Japan\n**Cherry blossom**', center: [138, 50.2], at: 'जापान', size: 88},
      ],
    },
    {
      say: 'और **नीदरलैंड्स** एक रंग-बिरंगा **ट्यूलिप** गार्डन बनकर पूरे यूरोप को महका देता है।',
      hero: 'the Netherlands becomes a tulip garden that scents all Europe',
      camera: [{center: [5.4, 52.75], zoom: 6.4, pitch: 0, bearing: 0, duration: 1.9}, {at: 'यूरोप', center: [11, 51.5], zoom: 4.5, duration: 1.4}],
      elements: [
        flag('nld', 'nl', 'नीदरलैंड्स', undefined, 0.85),
        {type: 'bloom', area: 'nld', src: F('tulip'), hues: HUES, stay: true, at: 'ट्यूलिप'},
        {type: 'garden', area: 'nld', src: F('tulip'), hues: HUES, count: 11, width: 150, at: 'गार्डन'},
        {type: 'petals', src: F('tulip'), hues: HUES, center: [5.4, 52.2], to: [21, 47], count: 110, size: 44, at: 'यूरोप'},
        {type: 'label', text: 'Netherlands\n**Tulip**', center: [5.0, 54.85], at: 'एक', until: 'यूरोप', size: 96, dy: -20},
      ],
    },
    {
      say: '**अमेरिका** एक बड़े लाल **गुलाब** में बदल जाता है,',
      hero: 'the USA closes into one huge red rose',
      camera: [{center: [-97, 44], zoom: 3.25, pitch: 0, bearing: 0, duration: 1.25}],
      elements: [
        flag('usa', 'us', 0, 'बदल'),
        {type: 'bloom', area: 'usa', src: F('rose'), width: 620, center: [-97, 38], at: 'गुलाब', open: 'बदल', until: '+1', glow: '#c01228'},
        {type: 'label', text: 'USA\n**Rose**', center: [-97, 62], at: 'बड़े', size: 104},
      ],
    },
    {
      say: 'तो **फ्रांस** सुनहरे **आइरिस** के फूल की तरह इतराने लगता है।',
      hero: 'France struts about as a golden iris',
      camera: [{center: [2.6, 48.3], zoom: 5.3, pitch: 0, bearing: 0, duration: 1.25}],
      elements: [
        flag('fra', 'fr', 0, 'फूल'),
        {type: 'bloom', area: 'fra', src: F('iris'), width: 560, center: [2.6, 46.4], at: 'आइरिस', open: 'फूल', motion: 'strut', until: '+1', glow: '#ffb400'},
        {type: 'label', text: 'France\n**Iris**', center: [2.6, 53.3], at: 'आइरिस', size: 104},
      ],
    },
    {
      say: 'वहीं **इंडोनेशिया** में खिलता है दुनिया का सबसे बड़ा फूल **रैफ्लेसिया**—',
      hero: 'the rafflesia opens over Indonesia, then a real one in the forest',
      camera: [{center: [117, -3], zoom: 3.6, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        flag('idn', 'id', 0.2, '+1'),
        {type: 'bloom', area: 'idn', src: F('rafflesia'), width: 430, center: [113.5, -2], at: 'खिलता', open: 'खिलता', until: '+1'},
        {type: 'footage', src: 'rafflesia-real.jpg', shape: 'full', slide: 'right', at: 'सबसे'},
        {type: 'label', text: 'About **1 m** wide', center: [117, -11], at: 'सबसे', size: 96},
      ],
    },
    {
      say: 'पर उससे इतनी भयानक **बदबू** आती है कि बगल में मलेशिया और ऑस्ट्रेलिया अपनी **नाक** बंद कर लेते हैं!',
      hero: 'green stench drifts out, Malaysia and Australia peg their noses',
      camera: [{center: [120, 0], zoom: 3.1, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'stink', from: [113.5, -1], to: [[102, 13], [133, -23]], at: 'भयानक'},
        flag('mys', 'my', 'मलेशिया'), flag('aus', 'au', 'ऑस्ट्रेलिया'),
        {type: 'flagBuddy', iso2: 'my', center: [102, 13], width: 230, mood: 'shocked', then: {mood: 'stink', at: 'नाक'}, at: 'मलेशिया'},
        {type: 'flagBuddy', iso2: 'au', center: [134, -25], width: 280, mood: 'shocked', then: {mood: 'stink', at: 'नाक'}, at: 'ऑस्ट्रेलिया'},
        {type: 'label', text: 'Smells of\n**rotting flesh**', center: [122, 32], at: 'भयानक', until: 'नाक', size: 88},
      ],
    },
    {
      say: 'और आखिर में बारी आती है **स्कॉटलैंड** की— जिसका नेशनल फ्लावर है',
      hero: 'Scotland alone in its flag',
      camera: [{center: [-3.6, 57], zoom: 5.75, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [flag('sct', 'gb-sct', 'आखिर', '+1', 0.88), {type: 'label', text: 'Scotland', center: [-4, 60.2], at: 'बारी', size: 120}],
    },
    {
      say: 'कांटेदार **थिसल!** वो सीधा बॉर्डर पार करके **इंग्लैंड** को चुभने लगता है, और इंग्लैंड दर्द से **उछल** पड़ता है!',
      hero: 'the thistle lunges over the border and England jumps',
      camera: [{at: 'वो', center: [-2.6, 55.5], zoom: 5.55, duration: 1.2}],
      elements: [
        flag('eng', 'gb-eng', 'बॉर्डर', undefined, 0.88),
        {type: 'hop', area: 'eng', mood: 'shocked', face: [-1.6, 52.4], faceWidth: 300, height: 190, count: 3, at: 'इंग्लैंड', ouch: 'चुभने', jump: 'उछल'},
        {type: 'bloom', area: 'sct', src: F('thistle'), width: 400, center: [-4, 57.4], at: 'कांटेदार', open: 'थिसल', motion: 'jab', to: [-1.9, 53.9], strike: 'चुभने'},
        {type: 'label', text: '**Thistle**', center: [-4, 60.2], at: 'कांटेदार', until: 'बॉर्डर', size: 120},
        {type: 'label', text: '**Ouch!**', center: [1.9, 57], at: 'दर्द', size: 120},
        {type: 'shake', at: 'उछल'},
      ],
    },
  ],
};
