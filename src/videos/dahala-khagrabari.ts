import type {LngLat, MapElement, ScreenElement, VideoConfig} from '../core/types.ts';

const IND = '#FF6B00', BGD = '#32D74B', KEY = '#FFD60A', RED = '#E62E2D';
/** Middle of the field in OpenStreetMap (LSIB3); Wikipedia's 26°08′59″N 88°45′43″E lies inside it. */
const DK: LngLat = [88.7621, 26.1499];
/** Straight out of the field, westwards, into Bangladesh proper. */
const OUT: LngLat = [88.7468, 26.1499];
const COOCH: LngLat = [89.45, 26.32], RANGPUR: LngLat = [89.25, 25.75];
const YEARS = [1713, 1947, 2015];
/** The three borders around the field, without a repeated flash or sound. */
const rings = (at: number, until?: string | 'video'): MapElement[] => [
  {type: 'border', area: 'balapara', color: IND, at, draw: 0.05, sfx: false, until},
  {type: 'border', area: 'upanchowki', color: BGD, at, draw: 0.05, sfx: false, until},
  {type: 'border', area: 'dahala', color: IND, at, draw: 0.05, sfx: false, until},
];

/** A point `x` pixels right and `y` down from the middle of the view of beat 9, so that icon and name move with the map together. */
const VIEW = {center: [88.777, 26.205] as LngLat, zoom: 12.1, bearing: 6};
const spot = (x: number, y: number): LngLat => {
  const km = 78.2715 * Math.cos((VIEW.center[1] * Math.PI) / 180) / 2 ** VIEW.zoom, b = (VIEW.bearing * Math.PI) / 180;
  const east = (x * Math.cos(b) - y * Math.sin(b)) * km, north = (-x * Math.sin(b) - y * Math.cos(b)) * km;
  return [VIEW.center[0] + east / (111.32 * Math.cos((VIEW.center[1] * Math.PI) / 180)), VIEW.center[1] + north / 110.8];
};
/** The user's icon, its name, and a red stroke on the spoken word. */
const without = (icon: string, text: string, at: string, y: number): ScreenElement[] => [
  {type: 'sticker', until: 'बाहर', src: `${icon}.png`, plain: true, width: 170, center: spot(-300, y), at, sfx: false},
  {type: 'x', until: 'बाहर', size: 92, slash: true, center: spot(-300, y), at},
  {type: 'label', until: 'बाहर', text, center: spot(95, y), at, size: 82, sfx: false},
];

export const dahalaKhagrabari: VideoConfig = {
  id: 'dahala-khagrabari',
  title: 'Dahala Khagrabari: three borders to leave a field',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',

  brightness: 0.82,
  start: {center: DK, zoom: 16.7, pitch: 0, bearing: -8},
  areas: {
    india: {country: 'IND'}, bangladesh: {country: 'BGD'}, bangladeshRest: {file: 'enclaves/bangladesh-minus.geojson'},
    balapara: {file: 'enclaves/balapara.geojson'}, balaparaRing: {file: 'enclaves/balapara-ring.geojson'},
    upanchowki: {file: 'enclaves/upanchowki.geojson'}, upanchowkiRing: {file: 'enclaves/upanchowki-ring.geojson'},
    dahala: {file: 'enclaves/dahala.geojson'}, enclaves: {file: 'enclaves/enclaves.geojson'},
  },
  // The user wants the length of the recording, 49.2 s: no breaths, no tail.
  autoHold: false, tail: 0,
  facts: [
    'Borders of Dahala Khagrabari, Upanchowki Bhajni and Balapara Khagrabari: OpenStreetMap former enclaves, from LSIB3 (US State Department); a short stretch in the north of Balapara and some other enclaves: DataMeet, assembly constituencies. 54 pieces are drawn, not all 162',
    'Dahala Khagrabari: about 7,000 m2 of farmland, nobody lived on it; its owner lived in the enclave around it; the only third-order enclave in the world until 1 August 2015: Wikipedia, Dahala Khagrabari',
    'Nesting: Bangladesh > Balapara Khagrabari (India) > Upanchowki Bhajni 110 (Bangladesh) > Dahala Khagrabari (India), so three borders: Wikipedia, Dahala Khagrabari',
    'Origin: peace treaty of 1713 between Cooch Behar and the Mughal Empire: Wikipedia; Migration Policy Institute (1711-1713)',
    '1947: the patches became pieces of India and of East Pakistan (Bangladesh from 1971): Migration Policy Institute',
    '162 enclaves: 111 Indian ones to Bangladesh, 51 Bangladeshi ones to India: Ministry of External Affairs of India, LBA booklet; Wikipedia',
    'More than 50,000 people: joint census of 2010 counted 51,549 (37,334 in Indian enclaves, 14,215 in Bangladeshi ones): Wikipedia, India-Bangladesh enclaves',
    'No police stations or schools inside, most parts without electricity: Migration Policy Institute; Open Magazine',
    'Leaving without papers was illegal: a visa was needed, and could not be fetched without crossing: The New Humanitarian; Migration Policy Institute',
    'Exchange at midnight on 31 July 2015. Dahagram-Angarpota was exempt and is still a Bangladeshi enclave: Wikipedia',
  ],
  credits: ['Former enclave boundaries: © OpenStreetMap contributors (ODbL), from LSIB; DataMeet community maps.'],
  beats: [
    {
      say: 'अपने खेत से बाहर निकलने के लिए, यहाँ लोगों को **तीन** इंटरनेशनल बॉर्डर पार करने पड़ते थे।',
      hero: 'one step out of a field, three borders',
      camera: [{at: 'यहाँ', center: [88.757, 26.1489], zoom: 14.35, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'hook', text: '3 borders\nto leave a field', y: 380, until: 'को'},
        {type: 'fill', area: 'dahala', color: IND, opacity: 0.45, at: 0, flash: false, sfx: false}, {type: 'border', area: 'dahala', color: IND, at: 0, draw: 0.6, sfx: false},
        {type: 'border', area: 'upanchowki', color: BGD, at: 'यहाँ', draw: 0.8, sfx: false}, {type: 'border', area: 'balapara', color: IND, at: 'लोगों', draw: 0.8, sfx: false},
        {type: 'route', points: [DK, OUT], color: KEY, arrow: true, at: 'तीन', draw: 2.2},
        {type: 'label', text: '**3** borders', center: DK, at: 'तीन', dy: -390, size: 104},
      ],
    },
    {
      say: 'ये था **दहला खगरा बारी**। भारत का एक छोटा टुकड़ा,',
      hero: 'the field itself, under the Indian flag',
      camera: [{center: DK, zoom: 16.5, pitch: 12, bearing: 8, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'dahala', iso2: 'in', at: 'भारत', opacity: 0.62}, {type: 'border', area: 'dahala', color: IND, at: 0, draw: 0.05, sfx: false},
        {type: 'callout', text: 'Dahala **Khagrabari**', typed: true, sub: 'about 7,000 m²', center: DK, at: 'दहला', dx: 40, dy: -350, size: 80},
      ],
    },
    {
      say: 'जो **बांग्लादेश** के अंदर था, जो फिर से **भारत** के अंदर था, और वो पूरा इलाका **बांग्लादेश** में था।',
      hero: 'three pull-backs, each one a bigger country around the last',
      camera: [
        {at: 0, center: [88.7655, 26.149], zoom: 14.7, pitch: 0, bearing: 0, duration: 0.9},
        {at: 'जो फिर', center: [88.777, 26.186], zoom: 11.9, bearing: -5, duration: 0.9},
        {at: 'पूरा', center: [89.6, 24.6], zoom: 6.1, bearing: 0, duration: 1.3},
      ],
      elements: [
        {type: 'flag', area: 'dahala', iso2: 'in', at: 0, sfx: false, opacity: 0.62, until: 'पूरा'},
        {type: 'border', area: 'dahala', color: IND, at: 0, draw: 0.05, sfx: false, until: 'पूरा'},
        {type: 'flag', area: 'upanchowkiRing', iso2: 'bd', at: 0, opacity: 0.62}, {type: 'flag', area: 'balaparaRing', iso2: 'in', at: 'जो फिर', opacity: 0.62},
        {type: 'flag', area: 'bangladeshRest', iso2: 'bd', at: 'पूरा', opacity: 0.62},
        {type: 'label', text: 'Bangladesh', typed: true, center: [88.7655, 26.149], at: 0.45, dy: -360, size: 88, until: 'जो फिर'},
        {type: 'label', text: 'India', typed: true, center: [88.777, 26.186], at: 'फिर', dy: -420, size: 100, until: 'पूरा'},
        {type: 'label', text: 'Bangladesh', typed: true, center: [89.9, 24.2], at: 4.3, size: 100},
      ],
    },
    {
      say: 'देश के अंदर देश, और उसके अंदर **एक और** देश।',
      hero: 'the nesting drawn as four flags inside each other',
      grade: 'data',
      elements: [{type: 'card', component: 'NestedCountries', title: 'Country inside country', y: 420, height: 760}],
    },
    {
      say: 'इसकी वजह **सदियों** पुरानी थी। पुराने राजाओं के ज़मीन के **सौदे**,',
      hero: 'two old rulers, land traded between them',
      grade: 'vintage',
      camera: [{center: [89.32, 25.98], zoom: 8.2, pitch: 0, bearing: -4, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'timeline', stops: YEARS, from: 2015, to: 1713, slide: 1.1, at: 0.15},
        {type: 'label', text: 'Cooch Behar', typed: true, sub: 'kingdom', center: COOCH, at: 'थी', italic: true, dy: -85, size: 80},
        {type: 'label', text: 'Mughal **Rangpur**', typed: true, center: RANGPUR, at: 'पुराने', italic: true, dy: 80, size: 80},
        {type: 'route', points: [COOCH, RANGPUR], color: '#9c1f16', dashed: true, arrow: true, at: 'ज़मीन', draw: 0.7},
      ],
    },
    {
      say: 'नाइनटीन फॉर्टी सेवन के बंटवारे में **असली बॉर्डर** बन गए।',
      hero: 'the new border runs around East Pakistan',
      grade: 'vintage',
      camera: [{center: [88.8, 24.6], zoom: 5.75, pitch: 0, bearing: 4, duration: 1.1}],
      elements: [
        {type: 'timeline', stops: YEARS, from: 1713, to: 1947, at: 0, slide: 0.7},
        {type: 'fill', area: 'bangladesh', color: '#5d8a4e', opacity: 0.4, flash: false, edge: false, at: 'असली', sfx: false},
        {type: 'border', area: 'bangladesh', color: '#b3241a', at: 'बंटवारे', draw: 1.2},
        {type: 'label', text: 'India', typed: true, center: [84.6, 24.2], at: 'बंटवारे', size: 86}, {type: 'label', text: 'East Pakistan', typed: true, sub: 'now Bangladesh', center: [90.1, 24.1], at: 'बंटवारे', size: 66},
      ],
    },
    {
      say: 'और भारत और बांग्लादेश के बीच **एक सौ बासठ** अजीब टुकड़े फँस गए।',
      hero: 'the scattered pieces light up',
      camera: [{center: [88.845, 26.315], zoom: 10.3, pitch: 0, bearing: -4, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'fill', area: 'enclaves', color: IND, opacity: 0.95, edge: false, at: 1.2},
        {type: 'counter', value: 162, caption: 'enclaves', at: 'एक सौ', y: 310},
      ],
    },
    {
      say: 'नतीजा? **पचास हज़ार** से ज़्यादा लोग मानो **कैद** हो गए।',
      hero: 'a crowd inside a closed line',
      grade: 'data',
      camera: [{center: [88.777, 26.205], zoom: 12.1, pitch: 0, bearing: 6, duration: 1.1}],
      elements: [
        {type: 'border', area: 'balapara', color: RED, at: 0, draw: 1},
        {type: 'counter', value: 50000, suffix: '+', caption: 'people', at: 'पचास', y: 310},
        {type: 'swarm', center: [88.782, 26.172], icon: 'person', count: 14, radius: 150, at: 'लोग'},
      ],
    },
    {
      say: 'न **बिजली**, न **स्कूल**, न **पुलिस**। और बिना परमिशन बाहर कदम रखना **इल्लीगल** था।',
      hero: 'three things missing, then one step over the line is stopped',
      grade: 'data',
      camera: [{at: 'बाहर', center: [88.79, 26.2], zoom: 12.7, pitch: 0, bearing: -6, duration: 1}],
      elements: [
        {type: 'border', area: 'balapara', color: RED, at: 0, draw: 0.05, sfx: false},
        ...without('no-electricity', '**No** electricity', 'बिजली', -330),
        ...without('no-school', '**No** schools', 'स्कूल', -60),
        ...without('no-police', '**No** police', 'पुलिस', 210),
        {type: 'route', points: [[88.785, 26.2], [88.803, 26.2]], color: KEY, arrow: true, at: 'बाहर', draw: 0.8},
        {type: 'x', center: [88.803, 26.2], at: 'इल्लीगल'}, {type: 'label', text: '**Illegal**', center: [88.79, 26.2], at: 'इल्लीगल', dy: -330, size: 104},
      ],
    },
    {
      say: 'आखिरकार **ट्वेंटी फिफ्टीन** में भारत और बांग्लादेश ने ऐतिहासिक **समझौता** किया।',
      hero: 'both flags light up side by side',
      camera: [{center: [85.6, 23.4], zoom: 4.75, pitch: 0, bearing: 0, duration: 1.9, ease: 'dive'}],
      elements: [
        {type: 'timeline', stops: YEARS, from: 1947, to: 2015, at: 'ट्वेंटी', slide: 0.7},
        {type: 'flag', area: 'india', iso2: 'in', at: 'भारत'}, {type: 'flag', area: 'bangladesh', iso2: 'bd', at: 'बांग्लादेश'},
        {type: 'label', text: 'Land **swap** deal', center: [85.6, 23.4], at: 'ऐतिहासिक', dy: 330, size: 88},
      ],
    },
    {
      say: 'दोनों देशों ने ये एक सौ बासठ टुकड़े आपस में **बदल** लिए।',
      hero: 'the orange pieces turn green',
      camera: [{center: [88.845, 26.315], zoom: 10.3, pitch: 0, bearing: 5, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'fill', area: 'enclaves', color: IND, opacity: 0.95, edge: false, at: 0, flash: false, sfx: false, until: 'बदल'}, {type: 'fill', area: 'enclaves', color: BGD, opacity: 0.95, edge: false, at: 'बदल'},
        {type: 'label', text: '**111** to Bangladesh', center: [88.845, 26.315], at: 'एक सौ', dy: -430, size: 80}, {type: 'label', text: '**51** to India', center: [88.845, 26.315], at: 'टुकड़े', dx: 190, dy: 420, size: 80},
      ],
    },
    {
      say: 'और एक ही झटके में दुनिया का **सबसे उलझा** बॉर्डर हमेशा के लिए **मिट** गया।',
      hero: 'the same field as in the first second, and its borders vanish',
      camera: [{center: [88.757, 26.1489], zoom: 14.35, pitch: 0, bearing: 0, duration: 2, ease: 'dive'}],
      elements: [
        ...rings(0, 'हमेशा'),
        {type: 'border', area: 'balapara', color: IND, at: 'हमेशा', draw: 0.7, erase: true, sfx: false, until: 'video'}, {type: 'border', area: 'upanchowki', color: BGD, at: 'हमेशा', draw: 0.7, erase: true, sfx: false, until: 'video'},
        {type: 'border', area: 'dahala', color: IND, at: 'हमेशा', draw: 0.7, erase: true, sfx: false, until: 'video'},
        {type: 'shake', at: 'मिट', strength: 0.6},
        {type: 'route', points: [DK, OUT], color: KEY, arrow: true, at: 'मिट', until: 'video', draw: 0.6},
        {type: 'label', text: '**0** borders', center: DK, at: 'लिए', dy: -390, size: 104, until: 'video'},
      ],
    },
  ],
};
