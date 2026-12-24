import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Natural Earth 1:10m river centre lines, simplified
const NILE: LngLat[] = [[32.88,23.99],[32.87,24.23],[32.92,24.44],[32.88,24.49],[32.93,24.69],[32.87,24.91],[32.88,25.01],[32.84,25.1],[32.56,25.28],[32.55,25.42],[32.48,25.55],[32.68,25.78],[32.76,25.8],[32.73,25.88],[32.79,26.01],[32.76,26.11],[32.65,26.18],[32.27,26.03],[32.12,26.22],[32.02,26.18],[32.01,26.26],[31.82,26.41],[31.81,26.54],[31.7,26.54],[31.71,26.63],[31.64,26.65],[31.28,27.16],[31.11,27.2],[31.11,27.27],[31.04,27.28],[30.85,27.46],[30.89,27.8],[30.84,27.85],[30.84,28.04],[30.75,28.13],[30.74,28.32],[30.84,28.45],[30.84,28.63],[30.91,28.83],[31.22,29.23],[31.21,29.43],[31.3,29.67],[31.27,29.73],[31.29,29.88],[31.22,30.01],[31.24,30.12]];
const TIGRIS: LngLat[] = [[42.38,37.06],[42.45,36.97],[42.51,36.97],[42.51,36.84],[42.69,36.8],[42.78,36.74],[42.75,36.71],[42.89,36.71],[42.9,36.65],[42.83,36.64],[42.75,36.51],[42.94,36.49],[43.0,36.41],[43.12,36.4],[43.3,36.14],[43.36,35.88],[43.29,35.79],[43.32,35.69],[43.24,35.64],[43.27,35.41],[43.36,35.35],[43.35,35.28],[43.42,35.27],[43.4,35.2],[43.58,35.03],[43.52,34.93],[43.58,34.79],[43.68,34.71],[43.72,34.55],[43.77,34.53],[43.82,34.24],[43.93,34.11],[44.29,34.04],[44.45,33.94],[44.39,33.78],[44.43,33.72],[44.31,33.55],[44.38,33.29],[44.45,33.29],[44.49,33.17],[44.65,33.03],[44.73,33.03],[44.73,32.97],[44.84,32.97],[44.97,32.88],[45.06,32.89],[45.03,32.85],[45.09,32.79],[45.27,32.77],[45.26,32.69],[45.38,32.65],[45.43,32.57],[45.52,32.59],[45.53,32.53],[45.66,32.56],[45.81,32.5],[46.1,32.65],[46.35,32.53],[46.66,32.48],[46.75,32.36],[46.69,32.21],[46.72,32.13],[46.86,32.06],[46.97,31.87],[47.1,31.9],[47.13,31.86],[47.15,31.71],[47.43,31.38],[47.43,31.02]];
const EUPHRATES: LngLat[] = [[40.99,34.43],[41.16,34.37],[41.22,34.4],[41.18,34.42],[41.22,34.45],[41.43,34.42],[41.42,34.47],[41.53,34.42],[41.6,34.48],[41.71,34.46],[41.78,34.52],[41.97,34.47],[42.14,34.28],[42.24,34.31],[42.28,34.27],[42.34,34.35],[42.39,34.29],[42.32,34.23],[42.39,34.19],[42.37,34.09],[42.42,34.02],[42.49,34.05],[42.56,33.97],[42.53,33.87],[42.73,33.88],[42.75,33.75],[42.71,33.72],[42.93,33.53],[43.07,33.49],[43.12,33.54],[43.26,33.45],[43.36,33.47],[43.49,33.4],[43.64,33.4],[43.75,33.35],[43.86,33.18],[43.91,33.21],[43.96,33.16],[44.07,33.14],[44.04,33.13],[44.16,33.03],[44.18,32.93],[44.29,32.8],[44.22,32.57],[44.35,32.27],[44.36,32.12],[44.48,31.94],[44.49,31.67],[44.78,31.47],[44.85,31.49],[44.93,31.43],[45.13,31.43],[45.24,31.33],[45.53,31.29],[45.55,31.21],[45.69,31.16],[46.04,31.13],[46.51,30.88],[46.75,30.96],[47.3,30.95],[47.43,31.02],[47.47,30.97]];
const KEY = '#FFD60A', WATER = '#00E5FF';
const WIDE: {center: LngLat; zoom: number} = {center: [66, 36], zoom: 2.2}, INDIA: {center: LngLat; zoom: number} = {center: [82, 22.5], zoom: 4.05};
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: string): Element => ({type: 'flag', area, iso2, at, until, opacity: 0.82, sfx: false});
const ALL = (until?: string) => [['fra', 'fr'], ['esp', 'es'], ['che', 'ch'], ['egy', 'eg'], ['irq', 'iq'], ['irn', 'ir'], ['tha', 'th'], ['jpn', 'jp'], ['ind', 'in']].map(([a, i]) => flag(a, i, 0.05, until));
/** The name of today is struck out, the old one types on in yellow. */
const renamed = (now: string, old: string, center: LngLat, at: Element['at'], after: number, size = 84, more: {dx?: number; dy?: number; until?: string} = {}): Element =>
  ({type: 'label', sfx: 'typing', text: now, center, at, size, swap: {word: now, to: old, after}, ...more});

export const oldNames: VideoConfig = {
  id: 'old-names',
  title: 'If every country took back its old name',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.82,
  tail: 0.9,
  start: {...WIDE, pitch: 0, bearing: 0},
  areas: {fra: {country: 'FRA'}, esp: {country: 'ESP'}, che: {country: 'CHE'}, egy: {country: 'EGY'}, irq: {country: 'IRQ'}, irn: {country: 'IRN'}, tha: {country: 'THA'}, jpn: {country: 'JPN'}, ind: {country: 'IND'}},
  facts: [
    'Old names, not always the oldest: Japan was called Wa before Yamato; Siam was used until 1939 and again 1945-1949 (History Today, Wikipedia). Gaul, Hispania and Mesopotamia were regions, their borders were not those of today',
    'Switzerland: CH = Confoederatio Helvetica, vehicle code since 1909, ISO code since 1974 (Name of Switzerland, Wikipedia)',
    'Kemet, usually read "Black Land" for the dark Nile silt; some scholars read it differently',
    'Persia was the common name in the West, Iranians said Iran; foreign states were asked to use Iran from 21 March 1935 (Name of Iran, Wikipedia)',
    'Jambudvipa: word "Jambudipasi" on the Sahasram Minor Rock Edict of Ashoka, about 250 BCE; photo E. Hultzsch, Inscriptions of Asoka, 1925, public domain. Jambu is translated as jamun or rose apple',
    'Bharatavarsha: Hathigumpha inscription of Kharavela, Udayagiri near Bhubaneswar, usually dated 1st century BCE, dates from the 2nd century BCE to the early 1st century CE are proposed; much of the text is damaged',
    'Constitution of India, Article 1(1): "India, that is Bharat, shall be a Union of States" (mea.gov.in)',
  ],
  beats: [
    {
      say: 'अगर हर देश अपना पुराना नाम वापस ले ले, तो **भारत का नाम** क्या होगा?',
      hero: 'nine countries light up in their flags, then only India',
      elements: [
        ...ALL('तो'), {type: 'hook', text: 'Every country\nrenamed', y: 330, until: 'तो'},
        flag('ind', 'in', 'तो'), {type: 'label', text: 'And **India?**', center: [80, 45], at: 'तो', size: 120},
      ],
    },
    {
      say: 'पहले यूरोप। फ़्रांस बन जाएगा **गॉल,** और स्पेन, **हिस्पानिया।**',
      hero: 'France becomes Gaul, Spain becomes Hispania',
      camera: [{center: [0.5, 45], zoom: 4.2, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('fra', 'fr', 0.3), flag('esp', 'es', 0.3),
        renamed('France', 'Gaul', [2.5, 52.5], 0.5, 1.2, 100), renamed('Spain', 'Hispania', [-3.5, 34.5], 0.9, 1.9, 100),
      ],
    },
    {
      say: 'स्विट्ज़रलैंड? **हेल्वेशिया।** ये नाम आज भी उसके इंटरनेट कोड में छुपा है। **डॉट सी एच,** यानी हेल्वेटिक कॉन्फ़ेडरेशन।',
      hero: 'the letters C and H explain the Swiss internet code',
      camera: [{center: [8.2, 46.6], zoom: 6.7, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('che', 'ch', 0.2), renamed('Switzerland', 'Helvetia', [8.2, 48.35], 0.2, 0.8, 104, {until: 'डॉट'}),
        {type: 'label', text: '**.ch**', center: [8.2, 45.05], at: 'इंटरनेट', size: 170},
        {type: 'label', text: '**C**onfoederatio\n**H**elvetica', center: [8.2, 48.4], at: 'डॉट', size: 88},
      ],
    },
    {
      say: 'मिस्र बनेगा **केमेट,** यानी **काली ज़मीन।** वजह? नील नदी की काली, उपजाऊ मिट्टी।',
      hero: 'Egypt becomes Kemet, the green Nile valley shows why',
      camera: [{center: [30.6, 26.6], zoom: 5.2, pitch: 0, bearing: 0, duration: 1.4}, {at: 'वजह', center: [31.1, 29.4], zoom: 6.7, duration: 1.4}],
      elements: [
        flag('egy', 'eg', 0.3, 'वजह'), renamed('Egypt', 'Kemet', [30.2, 33.4], 0.1, 0.6, 110, {until: 'वजह'}),
        {type: 'label', text: '**Black** land', center: [30.2, 20.2], at: 'यानी', until: 'वजह', size: 104},
        {type: 'route', points: NILE, color: WATER, glow: true, draw: 1.3, at: 'नील', sfx: 'ratchet'},
        {type: 'label', text: '**Black** Nile soil', center: [31.1, 32.1], at: 'नदी', size: 92},
      ],
    },
    {
      say: 'इराक़ का बड़ा हिस्सा कहलाएगा **मेसोपोटामिया,** यानी **दो नदियों** के बीच की ज़मीन।',
      hero: 'the Tigris and Euphrates draw themselves through Iraq',
      camera: [{center: [44, 32.6], zoom: 5.55, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('irq', 'iq', 0.3, 'यानी'), renamed('Iraq', 'Mesopotamia', [44, 38.3], 0.2, 1.2, 100),
        {type: 'border', area: 'irq', color: '#FFFFFF', draw: 0.8, at: 'यानी', sfx: false},
        {type: 'route', points: TIGRIS, color: WATER, glow: true, draw: 1.3, at: 'यानी', sfx: 'ratchet'}, {type: 'route', points: EUPHRATES, color: WATER, glow: true, draw: 1.3, at: 'यानी', sfx: false},
        {type: 'label', text: 'Between **two rivers**', center: [44, 27.6], at: 'यानी', size: 84},
      ],
    },
    {
      say: 'लेकिन ईरान की कहानी **उल्टी** है। पर्शिया नाम तो बाहर वालों में चलता था। वहाँ के लोग सदियों से इसे **ईरान** ही कहते थे।',
      hero: 'Persia fades, Iran was there all along',
      camera: [{center: [54, 32], zoom: 4.75, pitch: 0, bearing: 0, duration: 1.4}, {at: 'कहते', center: [120, 23], zoom: 3.2, duration: 1.4}],
      elements: [
        flag('irn', 'ir', 0.3),
        {type: 'label', text: 'But **Iran?**', center: [54, 42.5], at: 0.4, until: 'पर्शिया', size: 88},
        {type: 'label', sfx: 'typing', text: '**Persia**\nthe foreign name', center: [54, 42.5], at: 'पर्शिया', until: 'वहाँ', size: 92},
        {type: 'label', text: 'Locals said **Iran**', center: [54, 42.5], at: 'वहाँ', size: 96},
      ],
    },
    {
      say: 'थाईलैंड बनेगा **सियाम,** और जापान, **यामातो।**',
      hero: 'Siam and Yamato',
      elements: [
        flag('tha', 'th', 0), flag('jpn', 'jp', 0),
        renamed('Thailand', 'Siam', [101, 23.5], 0, 0.5, 88, {dy: -30}), renamed('Japan', 'Yamato', [137, 46.5], 0.1, 0.95, 88, {dx: -40}),
      ],
    },
    {
      say: 'और **भारत?** सम्राट अशोक के शिलालेख में एक नाम मिलता है, **जंबूद्वीप।** यानी, **जामुन** के पेड़ों का द्वीप।',
      hero: 'the real word on the stone, letter by letter',
      camera: [{...INDIA, duration: 1.3}],
      elements: [
        flag('ind', 'in', 'भारत', 'यानी'),
        {type: 'callout', sfx: 'typing', text: 'Sasaram, Bihar', center: [84.03, 24.95], at: 'सम्राट', until: 'में', size: 76, dx: 110, dy: -420, bend: 90},
        {type: 'card', component: 'AshokaWord', full: true, marks: ['एक', 'जंबूद्वीप'], at: 'शिलालेख', until: 'यानी', sfx: 'whoosh'}, {type: 'shake', at: 'जंबूद्वीप', strength: 5},
        {type: 'gather', center: [79, 20.5], count: 6, src: 'library/tree.png', size: 120, at: 'यानी'}, {type: 'border', area: 'ind', color: '#FFFFFF', draw: 0.8, at: 'यानी', sfx: false},
        {type: 'label', text: '**Jambudvipa**\njamun tree island', center: [82, 38], at: 'यानी', size: 92},
      ],
    },
    {
      say: 'एक और नाम, क़रीब दो हज़ार साल पुराने शिलालेख में है, **भारतवर्ष।**',
      hero: 'the cave of Hathigumpha, then the outline of India',
      camera: [{center: [83.5, 21.3], zoom: 5, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'callout', sfx: 'typing', text: 'Hathigumpha cave', sub: 'Odisha', center: [85.786, 20.263], at: 0.5, size: 76, dx: -200, dy: -260},
        {type: 'label', text: '**2,000** years old', center: [83.5, 30.6], at: 'क़रीब', until: 'है', size: 84},
        {type: 'border', area: 'ind', color: KEY, draw: 1.2, at: 'शिलालेख', sfx: 'ratchet'},
        {type: 'label', sfx: 'typing', text: '**Bharatvarsha**', center: [84.2, 30.6], at: 'है', size: 98},
      ],
    },
    {
      say: 'बाक़ी देशों को पुराना नाम वापस लाना पड़ेगा। हमारा तो संविधान के पहले अनुच्छेद में ही लिखा है, इंडिया, **यानी भारत।**',
      hero: 'India in its flag, with the line from the Constitution',
      camera: [{...WIDE, duration: 1.4}, {at: 'हमारा', ...INDIA, duration: 1.5}],
      elements: [
        ...ALL('हमारा'), {type: 'label', text: 'Others **go back**', center: [62, 58], at: 0.3, until: 'हमारा', size: 88},
        flag('ind', 'in', 'हमारा'),
        {type: 'label', text: '**Article 1**', center: [82, 38], at: 'संविधान', until: 'इंडिया', size: 96},
        {type: 'label', text: 'India, that is\n**Bharat**', center: [82, 38], at: 'इंडिया', size: 112},
      ],
    },
  ],
};
