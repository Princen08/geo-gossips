import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', LAND = '#FF6B00';
const MOSCOW: LngLat = [37.62, 55.75], VIVI: LngLat = [94.25, 66.417];
const DC: LngLat = [-77.04, 38.9], KANSAS: LngLat = [-98.583, 39.833];
const DELHI: LngLat = [77.21, 28.61], INDIA_MID: LngLat = [79.45, 23.23];
const CANBERRA: LngLat = [149.13, -35.28], LAMBERT: LngLat = [134.355, -25.61];
const BRASILIA: LngLat = [-47.88, -15.79], RIO: LngLat = [-43.2, -22.9];
/** The figure that stands for the capital on its way. */
const WHO = 'library/politician.png';
const flag = (iso2: string, area: string, at: Element['at'], until?: string): Element => ({type: 'flag', area, iso2, at, until, opacity: 0.75, sfx: false});
const arrow = (from: LngLat, to: LngLat): Element => ({type: 'route', points: [from, to], color: KEY, arrow: true, draw: 0.9, at: 'शिफ्ट', until: 'तो', sfx: false});

export const capitalCenter: VideoConfig = {
  id: 'capital-center',
  title: 'If every capital moved to the center of its country',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [15, 67], zoom: 1.3, pitch: 0, bearing: 0},
  areas: {rus: {country: 'RUS'}, usa: {file: 'shapes/us-48.geojson'}, ind: {country: 'IND'}, mp: {state: 'IN-MP'}, aus: {country: 'AUS'}, bra: {country: 'BRA'}},
  facts: [
    'IMAGINED: capitals do not move. The joke lines (only bears, Madhya Pradesh celebrating, Brasília in sunglasses) are jokes',
    'Russia: center at the south-east shore of Lake Vivi, 66°25′N 94°15′E, confirmed by the Federal Service of Geodesy and Cartography (Wikipedia, Lake Vivi; Russia Beyond). No permanent settlement on its banks. 3,134 km from Moscow, own great-circle sum',
    'USA: center of the 48 contiguous states near Lebanon, Kansas, 39°50′N 98°35′W (USGS). With Alaska and Hawaii it lies near Belle Fourche, South Dakota. Both are in the Midwest',
    'India: own area centroid of the official outline (Natural Earth, India view) is 23.2°N 79.5°E, inside Madhya Pradesh. Katni district also claims it for Karaundi, Madhya Pradesh. Nagpur (Zero Mile Stone, Maharashtra) is widely called the center, without proof according to Wikipedia',
    'Australia: Lambert Gravitational Centre, 25°36′36″S 134°21′17″E, about 200 km south of Alice Springs near the Simpson Desert. Geoscience Australia: there is no single official center',
    'Brazil: NOT EXACT. Own area centroid is 10.6°S 53.2°W in Mato Grosso, about 810 km from Brasília. Brasília was built inland and replaced Rio de Janeiro on 21 April 1960 (Wikipedia, History of Brasília). So the picture says "near the middle"',
  ],
  beats: [
    {
      say: 'अगर हर देश की राजधानी बिल्कुल **सेंटर** में शिफ्ट हो जाए, तो **मॉस्को** सीधा बर्फ में फंस जाएगा!',
      hero: 'four flags on the world, an arrow from each capital to the middle, then the dive to Moscow',
      camera: [{center: [15, 67], zoom: 1.4, pitch: 0, bearing: 0, duration: 1.2}, {at: 'तो', center: [66, 61.5], zoom: 3.1, duration: 1.6}],
      elements: [
        {type: 'hook', text: 'Capitals move\nto the center', y: 330, until: 'तो'},
        flag('ru', 'rus', 0.1, '+1'), flag('us', 'usa', 0.1, 'तो'), flag('in', 'ind', 0.1, 'तो'), flag('au', 'aus', 0.1, 'तो'),
        arrow(MOSCOW, VIVI), arrow(DC, KANSAS), arrow(DELHI, INDIA_MID), arrow(CANBERRA, LAMBERT),
        {type: 'callout', sfx: 'typing', text: '**Moscow**', center: MOSCOW, at: 'मॉस्को', until: '+1', size: 84, dx: 60, dy: -300},
        {type: 'weather', kind: 'snow', at: 'बर्फ', until: '+2'},
      ],
    },
    {
      say: 'सबसे पहले रूस की राजधानी मॉस्को यूरोप छोड़कर हज़ारों किलोमीटर दूर **साइबेरिया** के जमे हुए जंगलों में पहुंच जाती है,',
      hero: 'the capital walks from Moscow to the middle of Siberia',
      camera: [{at: 'जंगलों', center: VIVI, zoom: 8.2, pitch: 0, bearing: 0, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'border', area: 'rus', color: KEY, at: 'रूस', until: 'जंगलों', draw: 1.2, sfx: 'ratchet'},
        {type: 'travel', points: [MOSCOW, VIVI], src: WHO, width: 210, duration: 2.4, at: 'यूरोप', until: 'जाती', color: KEY},
        {type: 'label', text: '**3,100 km** east', center: [70, 71], at: 'हज़ारों', until: 'जंगलों', dy: -120, size: 88},
        {type: 'label', sfx: 'typing', text: 'Siberia', center: [98, 58], at: 'दूर', until: 'जंगलों', size: 78},
        {type: 'label', text: '**Middle** of Russia', center: VIVI, at: 'जाती', until: '+1', dy: -400, size: 88},
      ],
    },
    {
      say: 'जहां सिर्फ **भालू** रहते हैं।',
      hero: 'the frozen capital alone among bears at Lake Vivi',
      elements: [
        {type: 'fill', area: 'rus', color: '#f2f8ff', opacity: 0.6, at: 0, flash: false, edge: false, sfx: false},
        {type: 'sticker', src: 'library/arctic.png', x: 497, y: 790, width: 250, at: 0},
        {type: 'sticker', src: 'library/brown-bear.png', x: 235, y: 1040, width: 260, at: 'भालू'}, {type: 'sticker', src: 'library/brown-bear.png', x: 760, y: 1080, width: 290, at: 'रहते'},
      ],
    },
    {
      say: 'अमेरिका की वॉशिंगटन डीसी ईस्ट कोस्ट से लुढ़ककर सीधे मिडवेस्ट के शांत **खेतों** में जा बैठती है।',
      hero: 'the capital rolls from the coast to the fields of Kansas',
      camera: [{center: [10, 48], zoom: 2.3, duration: 1.3}, {at: 0.75, center: [-88, 38.5], zoom: 3.95, pitch: 0, bearing: 0, duration: 1.5}, {at: 'मिडवेस्ट', center: KANSAS, zoom: 10.1, duration: 1.9, ease: 'dive'}],
      elements: [
        flag('us', 'usa', 0.2, 'शांत'),
        {type: 'callout', sfx: 'typing', text: '**Washington** D.C.', center: DC, at: 'वॉशिंगटन', until: 'मिडवेस्ट', size: 72, dx: 0, dy: -330},
        {type: 'travel', points: [DC, KANSAS], src: WHO, width: 200, duration: 1.2, at: 'लुढ़ककर', flip: true, color: KEY},
        {type: 'label', sfx: 'typing', text: '**Kansas**', center: KANSAS, at: 'के', dy: -400, size: 84},
        {type: 'sticker', src: 'library/wheat.png', x: 230, y: 960, width: 210, at: 'जा'}, {type: 'sticker', src: 'library/farmer.png', x: 770, y: 960, width: 220, at: 'खेतों'},
      ],
    },
    {
      say: 'अब बारी आती है **इंडिया** की। दिल्ली सीधा नीचे फिसलकर मध्य प्रदेश के बीचों-बीच पहुंच जाती है,',
      hero: 'the capital slides from Delhi into Madhya Pradesh',
      camera: [{center: [-15, 34], zoom: 2.6, duration: 1.5}, {at: 0.65, center: [81, 22.5], zoom: 4.2, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        flag('in', 'ind', 0.3, 'बीचों-बीच'), {type: 'border', area: 'ind', color: '#FFFFFF', at: 'बीचों-बीच', until: '+1', draw: 0.6, sfx: false},
        {type: 'callout', sfx: 'typing', text: '**Delhi**', center: DELHI, at: 'इंडिया', until: 'प्रदेश', size: 84, dx: 250, dy: -190},
        {type: 'fill', area: 'mp', color: LAND, opacity: 0.7, at: 'बीचों-बीच', until: '+1'}, {type: 'border', area: 'mp', color: KEY, at: 'बीचों-बीच', until: '+1', draw: 0.8, sfx: false},
        {type: 'travel', points: [DELHI, INDIA_MID], src: WHO, width: 190, duration: 1.5, at: 'नीचे', until: '+1', color: KEY},
        {type: 'label', sfx: 'typing', text: 'Madhya Pradesh', center: [79, 17.6], at: 'मध्य', size: 78},
      ],
    },
    {
      say: 'और **मध्य प्रदेश** खुशी से पटाखे फोड़ने लगता है, आखिरकार हम भी फेमस हो गए!',
      hero: 'Madhya Pradesh celebrates with fireworks',
      grade: 'data',
      camera: [{center: [78.6, 23.2], zoom: 5.75, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'fireworks', at: 'पटाखे', count: 9},
        {type: 'sticker', src: 'library/man-happy.png', x: 250, y: 1140, width: 230, at: 'खुशी'}, {type: 'sticker', src: 'library/girl.png', x: 760, y: 1140, width: 150, at: 'पटाखे'},
        {type: 'bubble', text: "We're famous!", x: 290, y: 990, at: 'आखिरकार', size: 64},
      ],
    },
    {
      say: 'उधर **ऑस्ट्रेलिया** की कैनबरा रेगिस्तान के बीचों-बीच पहुंचकर गर्मी से **पसीने-पसीने** हो जाती है।',
      hero: 'the capital lands in the red desert and melts in the heat',
      camera: [{center: [135, -27], zoom: 3.75, pitch: 0, bearing: 0, duration: 1.6}, {at: 'पहुंचकर', center: LAMBERT, zoom: 8.4, duration: 1.6, ease: 'dive'}],
      elements: [
        flag('au', 'aus', 0.2, 'पहुंचकर'),
        {type: 'label', sfx: 'typing', text: '**Canberra**', center: CANBERRA, at: 'कैनबरा', until: 'पहुंचकर', size: 78, dx: -30, dy: 190}, {type: 'radar', center: CANBERRA, color: KEY, at: 'कैनबरा', until: 'पहुंचकर'},
        {type: 'travel', points: [CANBERRA, LAMBERT], src: WHO, width: 200, duration: 1.2, at: 'रेगिस्तान', until: 'गर्मी', flip: true, color: KEY},
        {type: 'sticker', src: 'library/man-shock.png', x: 400, y: 800, width: 260, at: 'गर्मी'},
        {type: 'sticker', src: 'library/thermometer.png', x: 690, y: 800, width: 170, at: 'पसीने-पसीने'}, {type: 'sticker', src: 'library/sun.png', x: 780, y: 400, width: 260, at: 'पसीने-पसीने'}, {type: 'label', text: '**Desert** heat', center: LAMBERT, at: 'से', dy: 330, size: 92},
      ],
    },
    {
      say: 'पर सबसे कूल निकलता है **ब्राज़ील,** जिसकी राजधानी ब्रासीलिया चश्मा लगाकर आराम से बैठी रहती है,',
      hero: 'Brazil lights up, then its capital in sunglasses',
      camera: [{center: [45, -10], zoom: 2.4, duration: 1.4}, {at: 0.65, center: [-52, -14], zoom: 3.5, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        flag('br', 'bra', 'ब्राज़ील', '+1'), {type: 'shake', at: 'ब्राज़ील'},
        {type: 'callout', sfx: 'typing', text: '**Brasília**', center: BRASILIA, at: 'जिसकी', until: 'लगाकर', size: 88, dx: 20, dy: -380},
        {type: 'blur', at: 'चश्मा'}, {type: 'flagBuddy', iso2: 'br', mood: 'cool', x: 497, y: 760, width: 560, at: 'चश्मा'},
      ],
    },
    {
      say: 'क्योंकि उन्होंने इसे पहले से ही **बीच में** बनाया था!',
      hero: 'the capital already moved inland from Rio, long ago',
      elements: [
        {type: 'route', points: [RIO, BRASILIA], color: KEY, arrow: true, draw: 1, at: 0.1},
        {type: 'ring', center: BRASILIA, width: 260, height: 190, color: KEY, at: 'बीच'},
        {type: 'label', sfx: 'typing', text: 'Rio', center: [-41, -25.5], at: 0, size: 70},
        {type: 'callout', text: 'Near the **middle**', sub: 'since 1960', center: BRASILIA, at: 'उन्होंने', size: 88, dx: 0, dy: -400},
      ],
    },
  ],
};
