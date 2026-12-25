import type {Element, LngLat, VideoConfig} from '../core/types.ts';
import {CITIES} from './cities.ts';

const WORLD: {center: LngLat; zoom: number} = {center: [3, 26], zoom: 1.66}, INDIA: {center: LngLat; zoom: number} = {center: [81, 22.5], zoom: 4.05};
const GERMANY: LngLat = [10.3, 51], USA: LngLat = [-98, 39], CHINA: LngLat = [104, 35.5], UK: LngLat = [-2, 53.5], HOME: LngLat = [79, 22];
const LIB = (n: string) => `library/${n}.png`;
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: string): Element => ({type: 'flag', area, iso2, at, until, opacity: 0.8, sfx: false});
const FIVE: [string, string][] = [['deu', 'de'], ['usa', 'us'], ['chn', 'cn'], ['gbr', 'gb'], ['ind', 'in']];
/** An invention goes home to its country. */
const home = (name: string, from: LngLat, to: LngLat, at: Element['at'], width = 210, more: {flip?: boolean; duration?: number; until?: string; sfx?: false} = {}): Element =>
  ({type: 'travel', src: LIB(name), points: [from, to], at, width, duration: 0.95, color: '#FFFFFF', ...more});
/** Places whose zero flies to India. */
const ZEROS: LngLat[] = [[-76, 41], [-55, -8], [2, 46], [20, 3], [42, 22], [48, 55], [112, 36], [128, -25], [24, -30], [-68, -36], [-8, 18]];

export const ownInventions: VideoConfig = {
  id: 'own-inventions',
  title: 'If every country took back its inventions',
  language: 'hi',
  worldview: 'ind',
  imagery: 'esri',
  captions: false,
  brightness: 0.82,
  tail: 1,
  start: {...WORLD, pitch: 0, bearing: 0},
  areas: {deu: {country: 'DEU'}, usa: {country: 'USA'}, chn: {country: 'CHN'}, gbr: {country: 'GBR'}, ind: {country: 'IND'}},
  images: {
    [LIB('light-bulb')]: {what: 'Glass light bulb with a glowing yellow filament'},
    [LIB('internet-plug')]: {what: 'Blue network cable with a clear plug'},
    [LIB('paper')]: {what: 'Partly unrolled scroll of blank paper'},
    [LIB('banknotes')]: {what: 'Bundle of plain violet banknotes, no symbols'},
    [LIB('book')]: {what: 'Thick closed red book, blank cover'},
    [LIB('television')]: {what: 'Old wooden television set with two dials and an antenna'},
  },
  facts: [
    'This is a thought experiment: nothing in it is a forecast',
    'Car, Germany: Carl Benz applied for patent 37435 on 29 January 1886, "birth certificate of the automobile" (group.mercedes-benz.com). Steam road vehicles are older (Cugnot, France, 1769)',
    'Aeroplane, USA: Wright brothers, Kitty Hawk, 17 December 1903 (National Air and Space Museum, NASA)',
    'Light bulb, USA: DISPUTED. Edison filed on 4 November 1879, Joseph Swan showed a carbon lamp in Britain in February 1879; they merged as Ediswan (Physics World, Linda Hall Library, Grace\'s Guide)',
    'Internet, USA: ARPANET, 1969. The World Wide Web is another thing: Tim Berners-Lee, CERN, 1989 (NBC News, CFR)',
    'Paper, China: credited to Cai Lun, 105 CE; older fragments from Fangmatan, 179-141 BCE (Oxford Cabinet, Wikipedia)',
    'Compass, China: lodestone pointer under the Han, magnetic needle described by Shen Kuo in 1088 (History of the compass, Wikipedia; IEEE Spectrum)',
    'Train, UK: Trevithick\'s steam locomotive at Penydarren, Wales, 21 February 1804 (Wikipedia). Television, UK: Baird\'s demonstration in London, 26 January 1926; many others contributed (IEEE Spectrum, National Geographic)',
    'Zero, India: Brahmagupta, 628 CE, first known rules for zero as a number (St Andrews MacTutor, National Geographic). Placeholder zeros existed earlier in Babylon and separately among the Maya',
    'City lights: real positions of cities above 1.2 million people (Natural Earth); brightness is drawn, not measured',
    'Cars, zeros, banknotes and books on the map, the bank balance, the countdown and the binary code are illustrations',
  ],
  beats: [
    {
      say: 'अगर हर देश सिर्फ **अपने बनाए** आविष्कार इस्तेमाल करे,',
      hero: 'five countries in their flags, each with its own invention',
      camera: [{at: 'करे,', center: [72, 28], zoom: 2.9, duration: 1.2}],
      elements: [
        ...FIVE.map(([a, i]) => flag(a, i, 0)),
        {type: 'label', text: 'Only your **own**\ninventions', center: [3, 68], at: 0, size: 104},
        {type: 'sticker', src: LIB('plane'), center: [-84, 25], width: 170, at: 'अपने'}, {type: 'sticker', src: LIB('train'), center: [-27, 52], width: 160, at: 'बनाए', sfx: false},
        {type: 'sticker', src: LIB('car'), center: [35, 51], width: 150, at: 'आविष्कार', sfx: false}, {type: 'sticker', src: LIB('compass'), center: [92, 44], width: 120, at: 'इस्तेमाल', sfx: false},
      ],
    },
    {
      say: 'तो इंडिया के **एक मूव** से पूरी दुनिया **क्रैश** हो जाएगी!',
      hero: 'everything goes dark except India',
      elements: [
        flag('ind', 'in', 0),
        {type: 'light', center: HOME, radius: 250, strength: 0.86, at: 'पूरी'},
        {type: 'label', text: '**1 move**', center: [72, 53], at: 'तो', until: 'क्रैश', size: 112},
        {type: 'label', text: 'World **crash**', glow: '#ff1030', center: [72, 53], at: 'क्रैश', size: 124},
      ],
    },
    {
      say: 'सबसे पहले **जर्मनी** दुनिया की सारी **कारें** वापस खींच लेता है,',
      hero: 'cars race home to Germany from every side',
      camera: [{center: [11, 48], zoom: 4.15, duration: 1.4}],
      elements: [
        flag('deu', 'de', 0.3), {type: 'label', sfx: 'typing', text: '**Germany**', center: [11, 60], at: 'जर्मनी', size: 116},
        home('car', [-3, 40], [6.6, 48.2], 'सारी', 190, {duration: 1.3}), home('car', [26, 42], [15.5, 48], 'सारी', 190, {flip: true, duration: 1.3, sfx: false}),
        home('car', [27, 55.5], [15.8, 53.4], 'कारें', 190, {flip: true, duration: 1.2, sfx: false}), home('car', [11, 36.5], [11, 46], 'कारें', 190, {duration: 1.2, sfx: false}), home('car', [-5, 55.5], [5, 53.6], 'वापस', 190, {duration: 1.1, sfx: false}),
      ],
    },
    {
      say: 'जिससे बाकी देशों के हाईवे **एक सेकंड** में सुनसान हो जाते हैं।',
      hero: 'a full highway is emptied in one second',
      elements: [{type: 'card', component: 'EmptyHighway', full: true, marks: ['एक', 'सुनसान'], at: 0, sfx: 'whoosh'}, {type: 'shake', at: 'एक', strength: 3, sfx: 'dive'}],
    },
    {
      say: 'उधर **अमेरिका** अपने हवाई जहाज़, बिजली का बल्ब और इंटरनेट का प्लग निकाल लेता है।',
      hero: 'plane, bulb and internet plug fly back to the USA',
      projection: 'globe',
      camera: [{center: [-97, 38], zoom: 3.4, duration: 1.3}, {at: 'लेता', center: [40, 22], zoom: 2.75, duration: 1.4}],
      elements: [
        flag('usa', 'us', 0.2), {type: 'label', sfx: 'typing', text: '**USA** unplugs', center: [-97, 58], at: 'अमेरिका', until: 'लेता', size: 108},
        home('plane', [-70, 18], [-114, 42], 'हवाई', 220, {flip: true, until: 'लेता'}), home('light-bulb', [-108, 14], [-98, 33.5], 'बिजली', 170, {until: 'लेता'}), home('internet-plug', [-64, 28], [-81, 40], 'इंटरनेट', 170, {until: 'लेता', duration: 0.8}),
        {type: 'heatmap', points: CITIES, radius: 12, lights: true, at: 'लेता', until: '+1', sfx: false},
      ],
    },
    {
      say: 'पूरा ग्लोब अचानक',
      hero: 'the globe at night, every big city shining',
      projection: 'globe', grade: 'data',
    },
    {
      say: '**अंधेरे** में डूब जाता है!',
      hero: 'all city lights go out at once',
      projection: 'globe', grade: 'data',
      elements: [
        {type: 'light', center: [-140, -22], radius: 60, strength: 0.88, at: 0},
        {type: 'label', text: 'Lights **out**', center: [40, 22], at: 0, size: 130},
      ],
    },
    {
      say: '**चीन** भी पीछे नहीं रहता, वो कागज़ और कंपास वापस ले लेता है,',
      hero: 'paper and compass return to China',
      projection: 'mercator',
      camera: [{center: [103, 33], zoom: 3.25, duration: 1.4}],
      elements: [
        flag('chn', 'cn', 0.3), {type: 'label', sfx: 'typing', text: '**China**', center: [103, 58], at: 0.2, size: 120},
        home('paper', [72, 12], [93, 36], 'कागज़', 200), home('compass', [133, 10], [112, 34], 'कंपास', 180),
      ],
    },
    {
      say: 'जिससे सारे नोट और किताबें **गायब** हो जाती हैं।',
      hero: 'banknotes and books are swept into China',
      elements: [
        flag('chn', 'cn', 0),
        {type: 'crowd', count: 12, srcs: [LIB('banknotes'), LIB('book')], at: 0, until: '+1', fly: 'गायब', area: 'chn', cols: 4, y: 480, landed: 70},
        {type: 'label', text: 'Money & books **gone**', center: [103, 58], at: 'गायब', until: '+1', size: 82},
      ],
    },
    {
      say: 'वहीं **यूके** अपनी ट्रेनें और टीवी समेटकर कोने में बैठ जाता है।',
      hero: 'the UK takes its train and TV and sulks in the corner',
      camera: [{center: [-3, 54.2], zoom: 5, duration: 1.4}],
      elements: [
        flag('gbr', 'gb', 0.3), {type: 'label', sfx: 'typing', text: '**UK**', center: [3.6, 59.5], at: 'यूके', size: 140},
        home('train', [8, 49.5], [1.6, 52.3], 'ट्रेनें', 240, {flip: true}), home('television', [-13, 50.5], [-7, 55.6], 'टीवी', 190),
        {type: 'flagBuddy', iso2: 'gb', mood: 'sad', x: 230, y: 1190, width: 230, at: 'कोने'},
      ],
    },
    {
      say: 'पर असली धमाका तब होता है जब **इंडिया** आराम से मुस्कुराता है,',
      hero: 'India smiles',
      camera: [{...INDIA, duration: 1.5}],
      elements: [
        {type: 'fill', area: 'ind', color: '#FF6B00', opacity: 0.75, at: 0.3}, {type: 'label', sfx: 'typing', text: 'But **India...**', center: [81, 39.5], at: 'असली', size: 122},
        {type: 'flagBuddy', iso2: 'in', faceOnly: true, mood: 'happy', center: [78.6, 23], width: 330, at: 'आराम'},
      ],
    },
    {
      say: "और पूरी दुनिया से अपना सबसे बड़ा आविष्कार **'ज़ीरो'** वापस खींच लेता है।",
      hero: 'every zero on Earth flies to India',
      camera: [{center: [25, 24], zoom: 1.75, duration: 1.4}],
      elements: [
        flag('ind', 'in', 0),
        ...ZEROS.map((p, i): Element => ({type: 'travel', text: '0', points: [p, HOME], at: 'दुनिया', go: 'वापस', duration: 1, width: 110, color: '#FFD60A', ...(i ? {sfx: false as const} : {})})),
        {type: 'label', text: 'India takes back\n**ZERO**', center: [25, 69], at: 'अपना', size: 104}, {type: 'shake', at: "'ज़ीरो'"},
      ],
    },
    {
      say: 'एक पल में दुनिया के सारे बैंक, रॉकेट और कंप्यूटर **एरर** दिखाकर **क्रैश**',
      hero: 'three screens lose their zeros, one by one',
      camera: [{at: 0.7, center: [72, 28], zoom: 2.9, duration: 1.2}], // under the full screen, so the last scene stands still from its first frame
      elements: [
        flag('ind', 'in', 'रॉकेट', 'video'), {type: 'light', center: HOME, radius: 250, strength: 0.86, at: 'रॉकेट', until: 'video'},
        {type: 'card', component: 'ZeroCrash', full: true, marks: ['बैंक', 'रॉकेट', 'कंप्यूटर', 'एरर'], at: 0, sfx: 'whoosh'},
        ...['बैंक', 'रॉकेट', 'कंप्यूटर', 'एरर'].map((at): Element => ({type: 'shake', at, strength: 3, sfx: 'tap'})),
      ],
    },
    {
      say: 'हो जाते हैं!',
      hero: 'the dark world of the opening, only India still shines',
      elements: [
        {type: 'label', text: 'World **crashed**', glow: '#ff1030', center: [72.5, 53], at: 0, size: 104},
      ],
    },
  ],
};
