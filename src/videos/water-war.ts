import type {Element, LngLat, VideoConfig} from '../core/types.ts';
import {rivers} from './water-war.rivers.ts';

const RED = '#E62E2D', WATER = '#00E5FF', GREEN = '#32D74B', KEY = '#FFD60A';
const NAMES = Object.keys(rivers);
const dam = (r: string): LngLat => rivers[r].down[0];
/** The river as it is today, from source to mouth. */
const flow = (r: string, at: string | number = 0, more: object = {}): Element => ({type: 'route', points: [...rivers[r].up, ...rivers[r].down.slice(1)], color: WATER, glow: true, at, draw: 0.8, sfx: false, ...more});
/** A dam lands where the river leaves the country and everything below it turns red. */
const block = (r: string, at: string | number, width = 150): Element[] => [
  {type: 'route', points: rivers[r].down, color: RED, glow: true, at, draw: 0.9, sfx: false},
  {type: 'sticker', src: 'library/dam.png', center: dam(r), width, at},
];
const EGYPT: LngLat = [29.6, 26.6], IRAQ: LngLat = [43.3, 32.4], PAKISTAN: LngLat = [68.8, 29.6], BANGLADESH: LngLat = [90.2, 24];

export const waterWar: VideoConfig = {
  id: 'water-war',
  title: 'Water war: what if every country dammed its rivers?',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  brightness: 0.85,
  tail: 1.2,
  start: {center: [64, 36], zoom: 2.95, pitch: 0, bearing: 0},
  areas: {
    egypt: {country: 'EGY'}, ethiopia: {country: 'ETH'}, turkey: {country: 'TUR'}, iraq: {country: 'IRQ'}, syria: {country: 'SYR'}, china: {country: 'CHN'},
    myanmar: {country: 'MMR'}, laos: {country: 'LAO'}, thailand: {country: 'THA'}, cambodia: {country: 'KHM'}, vietnam: {country: 'VNM'},
    india: {country: 'IND'}, pakistan: {country: 'PAK'}, bangladesh: {country: 'BGD'}, japan: {country: 'JPN'}, australia: {country: 'AUS'},
  },
  facts: [
    'Thought experiment: no real dam can hold back a whole river for ever. The red rivers show who depends on whom, not a forecast',
    'Ethiopian highlands give about 86% of the Nile water (Blue Nile 59%, Sobat 14%, Atbara 13%): Cambridge University Press, Journal of Modern African Studies 1997. The voice says "about 85%"',
    'The dam on the Blue Nile stands at the site of the Grand Ethiopian Renaissance Dam. It alone would hold back the Blue Nile, not all of the 86%',
    'Euphrates: about 89% of the flow from Turkey. Tigris: about 51% from Turkey, 39% from Iraq, 10% from Iran, so Iraq would not lose all of it: FAO document; REACH Iraq, February 2020',
    'China gives about 16% of the Mekong flow (13.5% by Chinese data): Mekong River Commission in the Phnom Penh Post. Therefore "pressure", not "dry". Five countries below it: Myanmar, Laos, Thailand, Cambodia, Vietnam',
    'Brahmaputra: China gives 7% to 30% of the flow, depending on what is counted; most of it is monsoon rain south of the Himalaya: USIP, ORF. The voice says only "pressure"',
    'More than 80% of the arable land in Pakistan is irrigated by the Indus system: Climate Resilient Food Systems Alliance / UNFCCC 2024; FAO: more than 82% of cultivated land is irrigated',
    'India is not at the very top of the Indus: it rises in Tibet. The Indus Waters Treaty of 1960 divides its water',
    'About a third of the people of Bangladesh rely on the Ganges, the south-west most of all: Springer 2025. Therefore "in danger", not "all farming stops"',
    'Japan and Australia are islands without land borders, so no river crosses one',
    'Rivers: Natural Earth 1:10m centre lines, simplified. Dams stand where the line leaves the country (Ganga: at Farakka); their size is symbolic',
  ],
  beats: [
    {
      say: 'एक भी गोली नहीं चलेगी, फिर भी कई देश **सूख जाएंगे**।',
      hero: 'seven glowing rivers, and the land below them cracks',
      camera: [{at: 0, center: [64, 37], zoom: 3.12, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        {type: 'hook', text: 'No war.\nNo water.', y: 330},
        ...NAMES.map((r) => flow(r, 0, {draw: 0.7})),
        ...['egypt', 'iraq', 'pakistan', 'bangladesh'].map((area): Element => ({type: 'fill', area, color: RED, opacity: 0.6, texture: 'cracked', at: 'सूख', sfx: area === 'egypt' ? undefined : false})),
        ...NAMES.map((r): Element => ({type: 'route', points: rivers[r].down, color: RED, glow: true, at: 'सूख', draw: 0.8, sfx: false})),
      ],
    },
    {
      say: 'बस हर देश को बाहर जाने वाली नदियां **रोकनी** होंगी।',
      hero: 'a dam rises in front of the blurred world',
      camera: [{center: [70, 38.5], zoom: 3.55, pitch: 0, bearing: 0, duration: 3.2}],
      elements: [
        ...NAMES.map((r) => flow(r, 0, {draw: 0.1})),
        {type: 'blur', at: 0.2},
        {type: 'sticker', src: 'library/dam.png', center: [67.5, 35], width: 760, enter: 'rise', at: 0.2},
        {type: 'hook', text: 'Rivers stop\nat the border', y: 330, at: 0.45},
      ],
    },
    {
      say: 'पहला झटका **इजिप्ट** को, क्योंकि नाइल का करीब **पचासी** परसेंट पानी इथियोपिया से आता है।',
      hero: 'the Nile from Ethiopia to Egypt, cut by one dam',
      camera: [{center: [34, 22], zoom: 4.3, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'egypt', iso2: 'eg', at: 'झटका'},
        {type: 'label', text: '**Egypt**', center: EGYPT, at: 'इजिप्ट', until: 'पानी', dy: -190, size: 88},
        flow('nile', 'नाइल', {draw: 1.2, sfx: undefined}),
        {type: 'label', text: '**~85%** of its water', center: [33, 17.5], at: 'पचासी', size: 78},
        {type: 'flag', area: 'ethiopia', iso2: 'et', at: 'इथियोपिया'},
        {type: 'label', text: 'Ethiopia', center: [39.8, 8.6], at: 'इथियोपिया', dy: 190, size: 78},
        ...block('nile', 'से'),
      ],
    },
    {
      say: 'फिर **तुर्की** टिगरिस और यूफ्रेटीस रोकेगा, और इराक सीरिया **प्यासे** रह जाएंगे।',
      hero: 'two dams on the Turkish border, two countries crack',
      camera: [{center: [40.2, 38.5], zoom: 4.9, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'turkey', iso2: 'tr', at: 'तुर्की'},
        {type: 'label', text: '**Turkey**', center: [35, 39.2], at: 'तुर्की', dy: -210, dx: 60, size: 88},
        flow('tigris', 'टिगरिस', {sfx: undefined}), flow('euphrates', 'यूफ्रेटीस'),
        ...block('tigris', 'रोकेगा', 140), ...block('euphrates', 'रोकेगा', 140),
        {type: 'fill', area: 'iraq', color: RED, opacity: 0.6, texture: 'cracked', at: 'इराक'}, {type: 'fill', area: 'syria', color: RED, opacity: 0.6, texture: 'cracked', at: 'सीरिया'},
        {type: 'label', text: 'Iraq', center: IRAQ, at: 'इराक', dx: 40, dy: 170, size: 80},
        {type: 'label', text: 'Syria', center: [38.3, 34.8], at: 'सीरिया', dx: -90, dy: 130, size: 72},
      ],
    },
    {
      say: 'पर असली खेल **एशिया** में है।',
      hero: 'the great rivers of Asia, all from one plateau',
      camera: [{at: 0, center: [94, 34], zoom: 3.75, pitch: 0, bearing: 0, duration: 1.1}],
      elements: [
        ...['indus', 'ganga', 'brahmaputra', 'mekong'].map((r) => flow(r, 0.3, {until: r === 'mekong' ? '+1' : r === 'brahmaputra' ? '+2' : undefined})),
        {type: 'label', text: '**Asia**', center: [94, 42], at: 0, size: 110},
      ],
    },
    {
      say: 'चाइना ने मेकॉन्ग रोकी, तो **पांच** देशों पर दबाव।',
      hero: 'five flags light up below one dam',
      camera: [{center: [102, 25], zoom: 4.3, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'flag', area: 'china', iso2: 'cn', at: 0, until: '+1'},
        {type: 'label', text: '**China**', center: [103, 34], at: 0.1, size: 92},
        ...block('mekong', 'रोकी'),
        ...([['myanmar', 'mm'], ['laos', 'la'], ['thailand', 'th'], ['cambodia', 'kh'], ['vietnam', 'vn']] as const).map(([area, iso2], i): Element => ({type: 'flag', area, iso2, at: 'तो', sfx: i ? false : undefined})),
        {type: 'label', text: '**5** countries', center: [102, 9], at: 'तो', dy: 60, size: 88},
      ],
    },
    {
      say: 'ब्रह्मपुत्र रोकी, तो **इंडिया** पर।',
      hero: 'India below the dam on the Brahmaputra',
      camera: [{center: [88, 30.5], zoom: 4.45, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        ...block('brahmaputra', 'रोकी', 160),
        {type: 'label', text: 'Brahmaputra', center: [88.5, 31.8], at: 0, size: 76},
        {type: 'flag', area: 'india', iso2: 'in', at: 'इंडिया', until: '+3'},
      ],
    },
    {
      say: 'लेकिन इंडिया भी किसी के **ऊपर** बैठा है।',
      hero: 'India tilts up: it holds two rivers itself',
      camera: [{center: [79.5, 31], zoom: 4.3, pitch: 38, bearing: 0, duration: 1.4}],
      elements: [
        flow('indus', 'इंडिया', {until: '+1', sfx: undefined}), flow('ganga', 'इंडिया', {until: '+2'}),
        {type: 'label', text: '**Upstream** too', center: [79, 20], at: 'लेकिन', dy: 190, size: 78},
        {type: 'shake', at: 'ऊपर', strength: 0.6},
      ],
    },
    {
      say: 'इंडस रुकी, तो **पाकिस्तान** की ज़्यादातर खेती खतरे में।',
      hero: 'the Indus turns red through Pakistan',
      camera: [{center: [71.5, 33], zoom: 4.95, pitch: 0, bearing: 0, duration: 1.1}],
      elements: [
        ...block('indus', 0.1, 160),
        {type: 'flag', area: 'pakistan', iso2: 'pk', at: 'पाकिस्तान'},
        {type: 'label', text: '**80%** of farmland', center: [70.5, 39.3], at: 'पाकिस्तान', size: 78},
      ],
    },
    {
      say: 'गंगा रुकी, तो **बांग्लादेश**।',
      hero: 'the Ganga stops at the border of Bangladesh',
      camera: [{center: [88, 26.3], zoom: 5.3, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        ...block('ganga', 'रुकी', 160),
        {type: 'flag', area: 'bangladesh', iso2: 'bd', at: 'बांग्लादेश'},
        {type: 'label', text: '**Bangladesh**', center: BANGLADESH, at: 'बांग्लादेश', dy: 300, dx: -60, size: 88},
      ],
    },
    {
      say: 'और जापान, ऑस्ट्रेलिया? कोई **फर्क** नहीं, इनकी कोई नदी बॉर्डर पार ही नहीं करती।',
      hero: 'two island countries, untouched',
      camera: [{at: 0, center: [130, 13], zoom: 3.25, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'japan', iso2: 'jp', at: 'जापान'}, {type: 'flag', area: 'australia', iso2: 'au', at: 'ऑस्ट्रेलिया'},
        {type: 'border', area: 'japan', color: GREEN, at: 'फर्क', draw: 0.8}, {type: 'border', area: 'australia', color: GREEN, at: 'फर्क', draw: 0.8, sfx: false},
        {type: 'label', text: 'Japan', center: [138, 37], at: 'जापान', dy: -130, size: 80}, {type: 'label', text: 'Australia', center: [134, -25], at: 'ऑस्ट्रेलिया', dy: 200, size: 80},
        {type: 'label', text: '**0** shared rivers', center: [131, 7], at: 'इनकी', size: 90},
      ],
    },
    {
      say: 'यानी इस जंग में **जीतेगा** वो, जो नदी के **ऊपर** बैठा है।',
      hero: 'the roof of Asia, every river runs down from it',
      camera: [{center: [87.5, 34], zoom: 4.35, pitch: 44, bearing: 0, duration: 1.8}],
      elements: [
        ...['indus', 'ganga', 'brahmaputra', 'mekong'].map((r, i) => flow(r, 'जंग', {draw: 1.6, sfx: i ? false : undefined})),
        {type: 'label', text: '**Upstream** wins', center: [87.5, 33.5], at: 'जीतेगा', dy: -120, size: 100},
        {type: 'flag', area: 'china', iso2: 'cn', opacity: 0.55, at: 'ऊपर'},
      ],
    },
    {
      say: 'आपके हिसाब से, सबसे पहले कौन सा देश **सूखेगा**?',
      hero: 'the opening map again, four countries with a question mark',
      camera: [{at: 0, center: [64, 37], zoom: 3.12, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        ...NAMES.map((r) => flow(r, 0, {draw: 0.1, until: 'video'})),
        ...['egypt', 'iraq', 'pakistan', 'bangladesh'].map((area, i): Element => ({type: 'fill', area, color: RED, opacity: 0.6, texture: 'cracked', at: 'सबसे', until: 'video', sfx: i ? false : undefined})),
        ...NAMES.map((r): Element => ({type: 'route', points: rivers[r].down, color: RED, glow: true, at: 'सबसे', draw: 0.8, until: 'video', sfx: false})),
        {type: 'icons', icon: 'question', points: [EGYPT, IRAQ, PAKISTAN, BANGLADESH], at: 'पहले', until: 'video'},
        {type: 'hook', text: 'Who dries up\nfirst?', y: 330, at: 'हिसाब', until: 'video'},
      ],
    },
  ],
};
