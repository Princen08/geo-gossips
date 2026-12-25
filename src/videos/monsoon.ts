import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/monsoon/scenes.ts.txt and script.txt by drafts/monsoon/build.py: change those, not this file.
/** Smooth line through a few points (Catmull-Rom), so streams of wind bend like wind. */
const curve = (p: LngLat[], n = 9): LngLat[] => p.slice(1).flatMap((b, i) => {
  const a = p[i], z = p[i - 1] ?? a, d = p[i + 2] ?? b;
  return Array.from({length: n}, (_, j): LngLat => { const t = (j + (i ? 1 : 0)) / (i ? n : n - 1), f = (k: 0 | 1) => 0.5 * (2 * a[k] + (b[k] - z[k]) * t + (2 * z[k] - 5 * a[k] + 4 * b[k] - d[k]) * t * t + (3 * a[k] - z[k] - 3 * b[k] + d[k]) * t ** 3); return [f(0), f(1)]; });
});
const KERALA: LngLat = [76.6, 9.6], SOHRA: LngLat = [91.58, 25.3], MAHABAL: LngLat = [73.66, 17.92], MHASWAD: LngLat = [74.79, 17.63], MUMBAI: LngLat = [72.85, 19.08], CHENNAI: LngLat = [80.27, 13.08], MUZIRIS: LngLat = [76.21, 10.15];
/** Usual paths of the wind, drawn by hand after maps of the mean flow. Not measurements. */
const JET = curve([[64, -20], [52, -11], [43.5, -2], [46.5, 6.5], [56, 12.5], [67, 16], [77, 19.5]]);
const SOUTH = curve([[66, -22], [56, -14], [47, -6], [42.5, -1]]), COAST = curve([[47, -7], [42.8, -1.5], [44.5, 4.5], [51, 10]]), SEA = curve([[49, 8.5], [57, 13], [66, 15.5], [74, 17]]);
const BAY = curve([[82, 9], [87, 13.5], [90, 18.5], [91.3, 24.4]]), WINTER = curve([[83, 25], [76, 19.5], [67, 14], [56, 7]]), WINTER2 = curve([[91, 23], [88, 17], [82, 12], [76, 6]]), EASTERLY = curve([[90, 17], [85, 14.5], [80.5, 12.5]]);
const ROME = curve([[34.5, 25.6], [37.5, 21], [41.5, 15], [43.4, 12.6], [48, 12.6], [60, 13.4], [70, 11.5], MUZIRIS]);
const GAMA = curve([[40.2, -3.2], [47, 1.5], [57, 7], [67, 10.5], [75.6, 11.3]]), BACK: LngLat[] = [[74.1, 14.7], [70, 12.2], [67.5, 13.6], [63, 9.6], [60, 11.2], [55, 6.4], [52, 7], [46, 2.2]];
const EXPORT: LngLat[] = [[82.3, 12.5], [82.6, 7.5], [78, 5.6], [70, 7], [58, 10.5], [51, 12.4]];
const RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', DRY = '#ffb765', RAINY = '#1f9fd0';
const I = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.8): Element => ({type: 'flag', area: 'ind', iso2: 'in', at, until, opacity, sfx: false});
const wind = (path: LngLat[], at: Element['at'] = 0, until?: Element['until'], color = WATER): Element => ({type: 'weather', kind: 'wind', path, at, until, color, sfx: false});
const label = (text: string, center: LngLat, at: Element['at'], size = 84, until?: Element['until'], dy = 0): Element => ({type: 'label', text, center, at, size, until, dy});
const card = (component: string, marks: Element['at'][], at: Element['at'] = 0.15): Element => ({type: 'card', component, full: true, marks: marks as (string | number)[], at});
/** Unusually warm water along the equator, about 170 W to 85 W. Schematic. */
const heat = (at: Element['at'], until?: Element['until']): Element[] => (['outer', 'mid', 'inner'] as const).map((k, i) => ({type: 'fill', area: `nino-${k}`, color: ['#ff9d3c', '#ff6a1f', '#ff3b12'][i], at, until, opacity: [0.4, 0.55, 0.7][i], sfx: false, flash: false, edge: false}));
const fills = (names: string[], color: string, at: Element['at'], until?: Element['until'], opacity = 0.6): Element[] => names.map((area) => ({type: 'fill', area, color, at, until, opacity, sfx: false, flash: false, edge: false}));
/** Usual arrival of the monsoon, state by state, simplified after the IMD map of normal onset dates. */
const W1 = ['kl'], W2 = ['ka', 'tn', 'ap', 'tg', 'ga'], W3 = ['mh', 'as', 'ml', 'ar', 'nl', 'mn', 'mz', 'tr', 'sk'], W4 = ['or', 'wb', 'jh', 'br', 'ct', 'gj'], W5 = ['mp', 'up', 'ut', 'hp', 'hr', 'dl'], W6 = ['rj', 'pb'];
const SOUTHERN = ['kl', 'ka', 'tn', 'ap', 'tg'], EASTERN = ['wb', 'jh', 'br', 'sk', 'as', 'ml', 'ar', 'nl', 'mn', 'mz', 'tr'], CENTRAL = ['gj', 'mh', 'mp', 'ct', 'or'];

export const monsoon: VideoConfig = {
  id: 'monsoon',
  title: "How the monsoon decides India's fate",
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  captions: false,
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.84,
  sway: 0.45,
  tail: 2.4,
  wordsPerSecond: 2.5,
  start: {center: [72, 15], zoom: 3.75, pitch: 0, bearing: 0},
  areas: {
    'nino-outer': {file: 'shapes/elnino-outer.geojson'}, 'nino-mid': {file: 'shapes/elnino-mid.geojson'}, 'nino-inner': {file: 'shapes/elnino-inner.geojson'},
    ind: {country: 'IND'}, mdg: {country: 'MDG'}, som: {country: 'SOM'}, prt: {country: 'PRT'}, gbr: {country: 'GBR'}, egy: {country: 'EGY'}, bgd: {country: 'BGD'},
    kl: {state: 'IN-KL'}, ka: {state: 'IN-KA'}, tn: {state: 'IN-TN'}, ap: {state: 'IN-AP'}, tg: {state: 'IN-TG'}, ga: {state: 'IN-GA'}, mh: {state: 'IN-MH'}, as: {state: 'IN-AS'}, ml: {state: 'IN-ML'}, ar: {state: 'IN-AR'}, nl: {state: 'IN-NL'}, mn: {state: 'IN-MN'}, mz: {state: 'IN-MZ'}, tr: {state: 'IN-TR'}, sk: {state: 'IN-SK'},
    or: {state: 'IN-OR'}, wb: {state: 'IN-WB'}, jh: {state: 'IN-JH'}, br: {state: 'IN-BR'}, ct: {state: 'IN-CT'}, gj: {state: 'IN-GJ'}, mp: {state: 'IN-MP'}, up: {state: 'IN-UP'}, ut: {state: 'IN-UT'}, hp: {state: 'IN-HP'}, hr: {state: 'IN-HR'}, dl: {state: 'IN-DL'}, rj: {state: 'IN-RJ'}, pb: {state: 'IN-PB'},
  },
  facts: [
    'Sources of every claim: drafts/monsoon/sources.md. Chapter 7 is about the season of 2026 (IMD, 30 September 2026)',
    'Wind lines show the usual direction, drawn by hand after maps of the mean flow. They are not measurements',
    'Spread of the monsoon state by state is simplified after the IMD map of normal onset dates (1 June to 8 July)',
    'Water beside a person: 87 cm against 1.65 m, to scale. Mawsynram 11.9 m against four floors of 3 m, to scale',
    'Cross-sections (land and sea, Western Ghats, Pacific) are schematic, not to scale',
    'India is drawn with its official boundary of today, also in the scenes of the Roman trade, 1498 and 1876',
    'Roman, Portuguese and export ships follow rough courses. Figures are drawings',
    'Regions in the chapter on 2026 follow the IMD regions "south peninsula" and "east and north-east", states only',
    'Famine deaths: estimates differ widely, 5.6 to 9.6 million is the range given in the script',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'एक हवा है, जो हर साल भारत की क़िस्मत लिखती है।', hero: 'India in its flag, the wind already pouring in',
      camera: [{at: 0.3, center: [74, 17], zoom: 4.0, duration: 2}],
      elements: [I(0), wind(JET, 0, '+0'), wind(BAY, 0, '+0'), label('**One wind**', [58, 5], 0.1, 120)],
    },
    {say: 'चार महीने में, वो इतना पानी गिराती है, कि पूरा देश लगभग कमर तक डूब जाए।', hero: 'a whole country in water to the waist', elements: [card('WaistWater', ['पानी', 'पूरा'])]},
    {
      say: 'वो समय पर आए, तो खेत भर जाते हैं। वो रूठ जाए, तो किसान से लेकर सरकार तक, सबकी नींद उड़ जाती है।', hero: 'a green field, then a dry one',
      camera: [{center: [79, 21.5], zoom: 4.3, duration: 1.5}],
      elements: [{type: 'fill', area: 'ind', color: '#32D74B', at: 0.1, until: 'रूठ', opacity: 0.5, sfx: false}, label('Rain **on time**', [79, 23], 'समय', 100, 'रूठ'), {type: 'fill', area: 'ind', color: '#b0702c', texture: 'cracked', at: 'रूठ'}, label('Rain **fails**', [79, 23], 'रूठ', 100), {type: 'sticker', src: 'library/man-sad.png', x: 480, y: 600, width: 250, at: 'किसान', enter: 'rise'}, {type: 'sticker', src: 'library/politician.png', x: 1440, y: 600, width: 250, at: 'सरकार', enter: 'rise'}],
    },
    {say: 'और दो हज़ार छब्बीस में, वो सच में रूठ गई।', hero: 'the year it failed', grade: 'data', elements: [{type: 'fill', area: 'ind', color: RED, at: 0.1, opacity: 0.6, sfx: false}, label('**2026**', [79, 24], 'छब्बीस', 190), {type: 'shake', at: 'रूठ'}]},
    {
      say: 'तो ये हवा आती कहाँ से है? और इसकी चाबी किसके हाथ में है?', hero: 'the whole ocean, and a question',
      camera: [{center: [66, 4], zoom: 3.05, duration: 1.8}],
      elements: [I(0, '+0', 0.7), wind(JET, 0.8), label('Who has the **key?**', [80, -14], 'आती', 96)],
    },
    {
      chapter: 'हवा कैसे पलटती है', say: 'भारत की साल भर की बारिश का पचहत्तर प्रतिशत, सिर्फ़ जून से सितंबर के बीच गिरता है।', hero: 'three quarters of the year in four months',
      camera: [{center: [82, 21], zoom: 4.2, duration: 1.6}],
      elements: [I(0.1, undefined, 0.7), {type: 'counter', value: 75, suffix: '%', caption: 'of rain, June to Sept', x: 1500, y: 420, at: 'पचहत्तर'}],
    },
    {
      say: 'पर मॉनसून असल में बारिश का नाम नहीं है। मॉनसून, हवा के पलटने का नाम है।', hero: 'not rain, a wind that turns',
      elements: [label('Monsoon = rain', [79, 22], 'मॉनसून', 104, 'पलटने'), {type: 'x', center: [79, 19.6], at: 'नहीं', until: 'पलटने'}, label('A wind that **turns**', [79, 22], 'पलटने', 112)],
    },
    {
      say: 'सर्दियों में, हवा ज़मीन से समुद्र की तरफ़ बहती है। सूखी हवा।', hero: 'winter: dry wind blows out to sea',
      camera: [{center: [76, 15], zoom: 3.9, duration: 1.5}],
      elements: [wind(WINTER, 0.3, undefined, DRY), wind(WINTER2, 0.3, undefined, DRY), label('**Winter**', [57, 23], 'सर्दियों', 110), label('Dry wind', [57, 17.5], 'समुद्र', 72)],
    },
    {say: 'फिर गर्मियाँ आती हैं। ज़मीन तवे की तरह तप जाती है, पर समुद्र धीरे-धीरे गरम होता है। गरम ज़मीन के ऊपर हवा हल्की होकर उठती है। और उसकी जगह भरने, समुद्र से नम हवा दौड़ पड़ती है।', hero: 'hot land pulls the sea air in', elements: [card('LandSea', ['तप', 'उठती', 'समुद्र से नम'])]},
    {
      say: 'इसका सफ़र भारत से हज़ारों किलोमीटर दूर शुरू होता है। भूमध्य रेखा के नीचे, मेडागास्कर के पास।', hero: 'far in the south, beside Madagascar',
      camera: [{center: [63, -4], zoom: 3.45, duration: 2.2}],
      elements: [I(0, undefined, 0.55), {type: 'route', points: [[20, 0], [50, 0], [80, 0], [104, 0]], color: '#FFFFFF', dashed: true, draw: 1, at: 'भूमध्य', sfx: 'ratchet'}, {type: 'groundLabel', text: 'Equator', center: [83, 1.8], widthKm: 1100, at: 'भूमध्य', quiet: true}, wind(SOUTH, 'नीचे'), label('Madagascar', [43, -28], 'हज़ारों', 78), label('It **starts** here', [86, -21], 'नीचे', 92)],
    },
    {
      say: 'ये हवा अफ़्रीका के किनारे पहुँचती है। वहाँ ऊँचे पहाड़ इसका रास्ता रोकते हैं, और ये एक तेज़ धारा बन जाती है। सोमाली जेट।', hero: 'mountains squeeze the wind into a jet',
      camera: [{center: [48, 2], zoom: 4.35, duration: 1.9}],
      elements: [wind(COAST, 0.4), {type: 'fill', area: 'som', color: '#FF6B00', at: 'अफ़्रीका', opacity: 0.4, sfx: false}, {type: 'sticker', src: 'library/mountain.png', center: [37.4, -0.6], width: 250, at: 'पहाड़'}, label('**Highlands**', [35, 6.5], 'पहाड़', 72), label('The **Somali Jet**', [58, 1], 'तेज़', 104)],
    },
    {
      say: 'फिर धरती का घूमना, इसे दाईं तरफ़ मोड़ देता है। सीधा भारत की ओर।', hero: 'the turning Earth bends it towards India',
      camera: [{center: [62, 8], zoom: 3.75, duration: 1.8}],
      elements: [wind(JET, 0), label('Earth spins: wind **bends right**', [64, -5], 'दाईं', 84), I('भारत', '+2', 0.7)],
    },
    {
      say: 'रास्ते में, अरब सागर इसे पानी से भर देता है।', hero: 'the sea loads the wind with water',
      camera: [{center: [64, 14], zoom: 4.4, duration: 1.4}],
      elements: [wind(SEA, 0), label('Arabian Sea', [62.5, 21], 'अरब', 78), {type: 'sticker', src: 'library/cloud.png', center: [58, 12], width: 230, at: 'पानी'}, {type: 'sticker', src: 'library/cloud.png', center: [67, 13], width: 280, at: 'भर'}],
    },
    {
      say: 'और भारत के उत्तर में खड़ा है हिमालय। वो ठंडी, सूखी हवा को बाहर रोके रखता है। एक दीवार की तरह।', hero: 'the Himalaya, a wall against dry air',
      camera: [{center: [81, 27.5], zoom: 4.7, duration: 1.8}],
      elements: [{type: 'groundLabel', text: 'HIMALAYA', center: [87, 32.2], widthKm: 1700, rotate: 6, kind: 'mountain', at: 'हिमालय'}, wind(curve([[77, 41], [79, 38], [81, 35.6]]), 'ठंडी', undefined, '#e8f4ff'), wind(curve([[90, 39], [90, 36.5], [90, 34]]), 'ठंडी', undefined, '#e8f4ff'), label('Cold, **dry** air', [100, 38.5], 'ठंडी', 76), {type: 'route', points: [[74, 34.3], [78, 31.4], [82, 29.4], [86, 28], [90, 27.9], [95, 28.8]], color: KEY, glow: true, draw: 1.3, at: 'दीवार', sfx: 'ratchet'}],
    },
    {
      say: 'एक जून के आसपास, ये हवा केरल पहुँचती है। और आठ जुलाई तक, आम तौर पर पूरे देश को ढक लेती है।', hero: 'the monsoon colours India from south to north',
      camera: [{center: [80, 20.5], zoom: 4.25, duration: 1.6}],
      elements: [...fills(W1, RAINY, 'केरल'), ...fills(W2, RAINY, 'पहुँचती'), ...fills(W3, RAINY, 'और'), ...fills(W4, RAINY, 'जुलाई'), ...fills(W5, RAINY, 'आम'), ...fills(W6, RAINY, 'पूरे'), {type: 'fill', area: 'ind', color: RAINY, opacity: 0.35, at: 'ढक', sfx: false}, label('Kerala: **1 June**', [63.5, 8.5], 'केरल', 84), label('Everywhere: **8 July**', [62, 27.5], 'जुलाई', 84)],
    },
    {say: 'पर बारिश सबको बराबर नहीं मिलती। बिल्कुल नहीं।', hero: 'half wet, half dry', elements: [{type: 'fill', area: 'ind', color: RAINY, opacity: 0.35, at: 0, sfx: false, flash: false}, label('**Equal?** No.', [79, 22], 'बराबर', 120)]},
    {
      chapter: 'एक देश, दो दुनिया', say: 'महाराष्ट्र का एक ज़िला देखिए। सतारा।', hero: 'dive into one district',
      camera: [{center: [74.25, 17.75], zoom: 9.0, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'fill', area: 'mh', color: '#FF6B00', opacity: 0.45, at: 0.1, until: 'देखिए'}, label('**Satara**, Maharashtra', [74.25, 18.12], 'देखिए', 104)],
    },
    {
      say: 'इसके एक कोने में महाबलेश्वर है। यहाँ साल में साढ़े पाँच हज़ार मिलीमीटर से ज़्यादा बारिश होती है।', hero: 'the wet corner',
      elements: [wind(curve([[72.9, 17.5], [73.25, 17.72], [73.6, 17.9]]), 0.2), {type: 'pin', text: 'Mahabaleshwar', center: MAHABAL, at: 'महाबलेश्वर', side: 'right', color: WATER}, {type: 'counter', value: 5500, suffix: ' mm', caption: 'of rain a year, or more', x: 620, y: 700, at: 'साढ़े'}, {type: 'weather', kind: 'rain', at: 'बारिश'}],
    },
    {
      say: 'अब पूरब की तरफ़ चलिए। क़रीब सवा सौ किलोमीटर दूर, म्हसवड। यहाँ साल भर में, सिर्फ़ पाँच सौ मिलीमीटर के आसपास।', hero: 'the dry corner of the same district',
      elements: [{type: 'pin', text: 'Mahabaleshwar', center: MAHABAL, at: 0, side: 'left', color: WATER, sfx: false}, {type: 'measure', from: MAHABAL, to: MHASWAD, at: 'सवा', size: 70}, {type: 'pin', text: 'Mhaswad', center: MHASWAD, at: 'म्हसवड', side: 'right', color: DRY}, {type: 'counter', value: 500, prefix: 'about ', suffix: ' mm', caption: 'of rain a year', x: 1330, y: 760, at: 'सिर्फ़'}],
    },
    {say: 'एक ही ज़िला, और बारिश में लगभग दस गुना का फ़र्क़।', hero: 'ten times the rain', elements: [{type: 'pin', text: '5,500 mm', center: MAHABAL, at: 0.1, side: 'left', color: WATER}, {type: 'pin', text: '500 mm', center: MHASWAD, at: 0.4, side: 'right', color: DRY}, {type: 'counter', value: 10, prefix: '×', caption: 'more rain, same district', x: 960, y: 250, at: 'बारिश'}]},
    {say: 'वजह है, पश्चिमी घाट। हवा पहाड़ से टकराकर ऊपर उठती है, ठंडी होती है, और अपना पानी यहीं गिरा देती है। दूसरी तरफ़ पहुँचती है, सूखी हवा।', hero: 'a mountain that wrings out the clouds', elements: [card('RainShadow', ['टकराकर', 'गिरा', 'दूसरी'])]},
    {
      say: 'अब पूर्वोत्तर चलते हैं। मेघालय का एक गाँव, मौसिनराम।', hero: 'dive to a village in the clouds',
      camera: [{at: 0, center: [84, 22.5], zoom: 5.2, duration: 1.1}, {at: 'मेघालय', center: [91.58, 25.25], zoom: 9.4, duration: 2.5, ease: 'dive'}],
      elements: [{type: 'fill', area: 'ml', color: RAINY, opacity: 0.5, at: 'पूर्वोत्तर', until: 'गाँव'}, {type: 'pin', text: 'Mawsynram', center: SOHRA, at: 'मेघालय', side: 'right', color: WATER}],
    },
    {say: 'यहाँ साल में औसतन क़रीब बारह मीटर बारिश होती है। मीटर। यानी एक चार मंज़िला इमारत जितना पानी।', hero: 'rain as high as a house of four floors', elements: [card('FourFloors', ['बारह', 'चार'])]},
    {say: 'गिनीज़ बुक इसे दुनिया की सबसे गीली जगह मानती है।', hero: 'the wettest place', elements: [{type: 'pin', text: 'Mawsynram', center: SOHRA, at: 0, side: 'right', color: WATER, sfx: false}, label('**Wettest** place on Earth', [91.58, 25.6], 'दुनिया', 92), {type: 'weather', kind: 'rain', at: 0.2}]},
    {
      say: 'बंगाल की खाड़ी से आई हवा, बांग्लादेश के मैदान पार करती है, और अचानक खासी पहाड़ियों से टकराती है।', hero: 'wind over flat land, then a wall of hills',
      camera: [{center: [91, 23], zoom: 6.3, duration: 1.7}],
      elements: [wind(curve([[89, 18.5], [90.2, 21], [91, 23.2], [91.5, 25]]), 0.2), {type: 'fill', area: 'bgd', color: '#32D74B', opacity: 0.35, at: 'बांग्लादेश', sfx: false}, label('Bangladesh: **flat**', [86.8, 24], 'बांग्लादेश', 78), {type: 'route', points: [[90.2, 25.2], [91, 25.25], [92.4, 25.15]], color: KEY, glow: true, draw: 0.9, at: 'खासी', sfx: 'ratchet'}, label('**Khasi Hills**', [94.6, 26.1], 'खासी', 84)],
    },
    {
      say: 'और तमिलनाडु की कहानी तो उल्टी है। वहाँ सबसे ज़्यादा बारिश तब होती है, जब बाक़ी देश से मॉनसून लौट चुका होता है।', hero: 'Tamil Nadu gets its rain from the other side',
      camera: [{center: [82, 13], zoom: 5.4, duration: 1.8}],
      elements: [{type: 'fill', area: 'tn', color: '#FF6B00', at: 'तमिलनाडु', opacity: 0.6}, label('Tamil Nadu', [74.5, 10.6], 'तमिलनाडु', 78), wind(EASTERLY, 'बारिश'), label('**October** to December', [87.5, 9.5], 'बारिश', 84)],
    },
    {
      say: 'यानी ये हवा सबके साथ एक जैसी नहीं है। पर एक ज़माने में, दूर देशों के व्यापारी इसी हवा का इंतज़ार करते थे।', hero: 'ships wait at the edge of the sea',
      camera: [{center: [62, 14], zoom: 3.9, duration: 1.8}],
      elements: [wind(SEA, 0.3), {type: 'sticker', src: 'library/trader.png', center: [46.5, 12], width: 200, at: 'व्यापारी'}, label('Traders **waited** for it', [66, -1], 'इंतज़ार', 88)],
    },
    {
      chapter: 'हवा का रास्ता', say: 'क़रीब दो हज़ार साल पहले। मिस्र से, रोमन साम्राज्य के जहाज़ निकलते थे।', hero: 'Roman ships leave Egypt',
      camera: [{center: [46, 22], zoom: 4.3, duration: 1.7}],
      elements: [{type: 'film', text: 'c. 2,000 years ago', at: 'साल'}, {type: 'fill', area: 'egy', color: '#FF6B00', at: 'मिस्र', until: '+0', opacity: 0.5}, label('Egypt, **Roman** Empire', [34, 33.5], 'मिस्र', 76), {type: 'travel', points: ROME.slice(0, 22), src: 'library/sailing-ship.png', width: 180, duration: 3, at: 'जहाज़'}],
    },
    {
      say: 'गर्मियों की मॉनसून हवा उन्हें अरब सागर पार कराती थी। और सर्दियों में, वही हवा पलटकर उन्हें घर ले जाती थी।', hero: 'out with the summer wind, home with the winter wind',
      camera: [{center: [61, 13], zoom: 4.2, duration: 1.4}],
      elements: [wind(SEA, 0, 'सर्दियों'), label('**Summer:** to India', [62, 21.5], 'गर्मियों', 84, 'सर्दियों'), {type: 'travel', points: ROME.slice(34), src: 'library/sailing-ship.png', width: 210, duration: 2.6, at: 'उन्हें', until: 'सर्दियों'}, wind(curve([[74, 17], [66, 15.5], [57, 13], [49, 8.5]]), 'सर्दियों', undefined, DRY), label('**Winter:** home again', [62, 21.5], 'सर्दियों', 84), {type: 'travel', points: [...ROME.slice(34)].reverse(), src: 'library/sailing-ship.png', flip: true, width: 210, duration: 2.6, at: 'पलटकर'}],
    },
    {
      say: 'वो सोना लाते, और केरल के मुज़िरिस से, काली मिर्च ले जाते।', hero: 'gold against pepper',
      camera: [{center: [76.3, 10.2], zoom: 7.6, duration: 1.8}],
      elements: [{type: 'sticker', src: 'library/coins.png', center: [74.0, 9.9], width: 260, at: 'सोना'}, label('**Gold**', [74.0, 11.2], 'सोना', 88), {type: 'pin', text: 'Muziris', center: MUZIRIS, at: 'मुज़िरिस', side: 'right'}, {type: 'sticker', src: 'library/barrel.png', center: [78.5, 9.9], width: 190, at: 'काली'}, label('**Black pepper**', [78.3, 11.2], 'काली', 84)],
    },
    {
      say: 'मॉनसून शब्द भी इसी समुद्र से आया है। अरबी का मौसिम, यानी सफ़र का सही मौसम।', hero: 'a word born at sea',
      camera: [{center: [63, 14], zoom: 4.2, duration: 1.8}],
      elements: [label('**mawsim** = season to sail', [63, 18], 'अरबी', 96), label('monsoon', [63, 10.5], 'सफ़र', 130)],
    },
    {say: 'पर जिसने इस हवा को नहीं समझा, उसने क़ीमत चुकाई।', hero: 'one ship in the dark', grade: 'data', elements: [{type: 'light', center: [63, 13], radius: 260, at: 0.1}, {type: 'sticker', src: 'library/sailing-ship.png', center: [63, 13], width: 240, at: 0.2}, label('The **price**', [63, 5], 'समझा', 100)]},
    {
      say: 'चौदह सौ अट्ठानवे में, वास्को द गामा इसी हवा के सहारे, सिर्फ़ तेईस दिन में समुद्र पार करके भारत पहुँच गया।', hero: 'Vasco da Gama rides the summer wind',
      camera: [{center: [59, 7], zoom: 4.3, duration: 1.5}],
      elements: [{type: 'film', text: '1498', at: 'अट्ठानवे'}, wind(SEA, 'हवा'), {type: 'travel', points: GAMA, src: 'library/sailing-ship.png', width: 220, duration: 3.2, at: 'सहारे'}, {type: 'counter', value: 23, suffix: ' days', caption: 'Africa to India', x: 600, y: 330, at: 'तेईस'}],
    },
    {
      say: 'पर लौटते समय, उसने सही हवा का इंतज़ार नहीं किया। वही समुद्र पार करने में, क़रीब तीन महीने लग गए।', hero: 'the same sea against the wind',
      elements: [wind(SEA, 0.2, undefined, RED), {type: 'travel', points: BACK, src: 'library/sailing-ship.png', width: 220, flip: true, duration: 6, at: 'सही'}, label('Wrong **season**', [62, -3], 'इंतज़ार', 88), {type: 'counter', value: 3, prefix: 'about ', suffix: ' months', caption: 'India to Africa', x: 600, y: 330, at: 'क़रीब'}],
    },
    {say: 'रास्ते में, उसके क़रीब तीस आदमी बीमारी से मर गए।', hero: 'the men who did not come home', grade: 'data', elements: [{type: 'light', center: [51, 6], radius: 260, at: 0.1}, {type: 'sticker', src: 'library/sailing-ship.png', center: [51, 6], width: 220, at: 0.1}, {type: 'counter', value: 30, prefix: 'about ', caption: 'men lost to scurvy', x: 1280, y: 420, at: 'क़रीब'}]},
    {
      say: 'पर इस हवा का सबसे डरावना चेहरा, अभी बाक़ी था।', hero: 'back to India, and it gets dark', grade: 'data',
      camera: [{center: [79, 20], zoom: 4.2, duration: 1.8}],
      elements: [label('When it does **not** come', [79, 21], 0.2, 100)],
    },
    {
      chapter: 'जब हवा नहीं आई', say: 'अठारह सौ छिहत्तर। दक्षिण भारत में, मॉनसून फ़ेल हो गया।', hero: 'the south dries up',
      camera: [{center: [79, 15], zoom: 5.0, duration: 1.6}],
      elements: [{type: 'film', text: '1876', at: 'छिहत्तर'}, ...fills(SOUTHERN, '#b0702c', 'दक्षिण', '+1', 0.62), label('The rain **failed**', [89.5, 14], 'मॉनसून', 100)],
    },
    {
      say: 'अगले साल सूखा और फैल गया। खेत फटने लगे, और अनाज ख़त्म होने लगा।', hero: 'the drought spreads over the map',
      camera: [{center: [79, 20.5], zoom: 4.3, duration: 1.6}],
      elements: [{type: 'fill', area: 'ind', color: '#b0702c', texture: 'cracked', at: 'फैल'}, label('**1877**', [92.5, 14], 'सूखा', 120), {type: 'sticker', src: 'library/dead-tree.png', center: [66, 17], width: 250, at: 'फटने'}],
    },
    {
      say: 'पर उस समय राज अंग्रेज़ों का था। और अनाज भारत से बाहर जाता रहा। क़रीब तीन लाख टन गेहूँ, इंग्लैंड भेजा गया।', hero: 'grain leaves a hungry country',
      camera: [{center: [68, 12], zoom: 4.0, duration: 1.6}],
      elements: [{type: 'fill', area: 'ind', color: '#b0702c', texture: 'cracked', at: 0, sfx: false}, label('Under **British** rule', [55, 26], 'अंग्रेज़ों', 80, 'क़रीब'), {type: 'travel', points: EXPORT, src: 'library/sailing-ship.png', width: 220, flip: true, color: RED, duration: 4.5, at: 'बाहर'}, {type: 'counter', value: 320000, suffix: ' t', caption: 'of wheat shipped to England', x: 640, y: 210, at: 'क़रीब'}],
    },
    {say: 'भूखे लोगों से राहत शिविरों में कड़ी मज़दूरी कराई गई, और उसका मेहनताना भी घटा दिया गया।', hero: 'hard work for less and less', grade: 'data', elements: [{type: 'blur', at: 0}, {type: 'sticker', src: 'library/rock.png', x: 640, y: 560, width: 290, at: 'मज़दूरी'}, {type: 'counter', value: 1, prefix: 'Step ', caption: 'hard labour for relief', x: 640, y: 190, at: 'मज़दूरी'}, {type: 'sticker', src: 'library/coins.png', x: 1290, y: 580, width: 250, at: 'उसका'}, {type: 'counter', value: 2, prefix: 'Step ', caption: 'then the wage was cut', x: 1290, y: 190, at: 'उसका', color: RED}]},
    {
      say: 'अनुमान है, कि छप्पन लाख से छियानवे लाख लोग मारे गए।', hero: 'a number, in silence', grade: 'data',
      camera: [{center: [79, 20.5], zoom: 4.2, duration: 1.8}],
      elements: [{type: 'fill', area: 'ind', color: RED, opacity: 0.4, at: 0.1, sfx: false}, label('**5.6 to 9.6 million**', [79, 22], 'छप्पन', 130), label('people died (estimates)', [79, 17.4], 'छप्पन', 72)],
    },
    {say: 'बारिश क़ुदरत ने रोकी थी। पर अकाल को इतना बड़ा, इंसानी फ़ैसलों ने बनाया।', hero: 'nature began it, people made it worse', grade: 'data', elements: [label('Nature stopped the rain', [79, 26], 'क़ुदरत', 80), label('**People** made it a catastrophe', [79, 19], 'अकाल', 92)]},
    {
      say: 'पर बारिश रुकी क्यों? इसका जवाब, भारत में था ही नहीं।', hero: 'away from India, over an empty ocean', grade: 'data',
      camera: [{center: [135, 5], zoom: 3.0, duration: 2.6}],
      elements: [label('**Why?**', [96, 24], 'क्यों', 130), label('**Not** in India', [140, -8], 'इसका', 104)],
    },
    {
      chapter: 'चाबी किसके पास है', say: 'उन्नीस सौ चार में, एक अंग्रेज़ गणितज्ञ को, भारत के मौसम विभाग का मुखिया बनाया गया। गिल्बर्ट वॉकर।', hero: 'a mathematician reads the sky',
      camera: [{center: [79, 21], zoom: 4.2, duration: 2}],
      elements: [{type: 'film', text: '1904', at: 'चार'}, I('भारत', undefined, 0.65), {type: 'sticker', src: 'library/scientist.png', x: 480, y: 560, width: 290, at: 'गणितज्ञ', enter: 'rise'}, label('**Gilbert Walker**', [95, 13], 'मुखिया', 100)],
    },
    {
      say: 'उसे मॉनसून की भविष्यवाणी करनी थी। इसलिए उसने, दुनिया भर के मौसम के आँकड़े जमा किए।', hero: 'numbers fly in from the whole world', grade: 'data',
      camera: [{center: [95, 10], zoom: 2.75, duration: 1.8}],
      elements: [{type: 'flows', via: [73.86, 18.52], points: [[31.2, 30], [18.4, -33.9], [57.5, -20.2], [103.8, 1.3], [130.8, -12.5], [151.2, -33.9], [139.7, 35.7], [114.2, 22.3], [37.6, 55.7]], color: WATER, at: 'दुनिया'}, label('Weather of the **world**', [95, -22], 'दुनिया', 88)],
    },
    {say: 'और उसे एक अजीब झूला मिला। जब प्रशांत महासागर पर हवा का दबाव बढ़ता है, तो हिंद महासागर पर घटता है। और फिर, इसका उल्टा।', hero: 'a see-saw between two oceans', elements: [card('SeeSaw', ['जब', 'घटता', 'फिर'])]},
    {
      say: 'बाद में पता चला, कि इस झूले का एक साथी भी है। अल नीनो।', hero: 'the partner in the Pacific', grade: 'data',
      camera: [{center: [-155, 2], zoom: 3.0, duration: 2.4}],
      elements: [...heat('साथी'), label('**El Niño**', [-150, 13], 'अल', 150)],
    },
    {say: 'आम सालों में, प्रशांत का गरम पानी एशिया की तरफ़ जमा रहता है। वहाँ हवा उठती है, और ख़ूब बादल बनते हैं।', hero: 'normal: warm water and clouds in the west', elements: [card('WalkerNormal', ['गरम', 'उठती'])]},
    {say: 'अल नीनो में, वो गरम पानी पूरब की तरफ़ खिसक जाता है। साथ में, बादल भी।', hero: 'the warm water slides east', elements: [card('WalkerNino', ['खिसक', 'बादल'])]},
    {say: 'और भारत के ऊपर, हवा उठने की जगह, नीचे बैठने लगती है। बैठती हवा में, बादल मुश्किल से बनते हैं।', hero: 'air sinks on India', elements: [card('WalkerIndia', ['नीचे', 'बादल'])]},
    {
      say: 'सोचिए। समुद्र गरम होता है, प्रशांत के बीच में। और बारिश रुकती है, क़रीब पंद्रह हज़ार किलोमीटर दूर, भारत में।', hero: 'one line across half the planet', grade: 'data',
      camera: [{center: [145, 9], zoom: 3.1, duration: 2.2}],
      elements: [...heat('गरम'), I('भारत', undefined, 0.75), {type: 'route', points: [[-155, 1], [-179.9, 6.5]], color: RED, glow: true, draw: 0.6, at: 'बारिश', sfx: 'ratchet'}, {type: 'route', points: [[179.9, 6.5], [135, 15], [80, 20]], color: RED, glow: true, arrow: true, draw: 1.5, at: 'रुकती', sfx: false}, {type: 'counter', value: 15000, prefix: 'about ', suffix: ' km', caption: 'away', x: 960, y: 740, at: 'पंद्रह'}],
    },
    {
      say: 'पर अल नीनो हर बार नहीं जीतता। उन्नीस सौ सत्तानवे में, वो बेहद ताक़तवर था। फिर भी, भारत में बारिश लगभग सामान्य रही।', hero: 'the giant that failed to stop the rain',
      camera: [{center: [80, 20], zoom: 4.0, duration: 2.2}],
      elements: [label('**1997:** a huge El Niño', [80, 3], 'सत्तानवे', 84), {type: 'fill', area: 'ind', color: '#32D74B', opacity: 0.5, at: 'फिर'}, label('Rain: nearly **normal**', [80, 22], 'बारिश', 100)],
    },
    {say: 'सरकार के मुताबिक़, उन्नीस सौ पचास के बाद सोलह अल नीनो साल आए। उनमें से सात में, मॉनसून पर असर पड़ा।', hero: '7 of 16', elements: [card('Sixteen', ['सोलह', 'सात'])]},
    {say: 'यानी ये पासा है, फ़ैसला नहीं। और दो हज़ार छब्बीस में, पासा भारत के ख़िलाफ़ गिरा।', hero: 'the die falls on dry', elements: [card('Dice', ['पासा', 'ख़िलाफ़'])]},
    {
      chapter: 'दो हज़ार छब्बीस', say: 'जून में, अल नीनो बन गया। और उसी महीने, देश में पैंतीस प्रतिशत कम बारिश हुई। जुलाई में राहत मिली। पर अगस्त, फिर कमज़ोर निकला।', hero: 'three months in three columns',
      elements: [card('Months', ['पैंतीस', 'जुलाई', 'अगस्त'])],
    },
    {
      say: 'तीस सितंबर को हिसाब आया। पूरे मौसम में, क़रीब तेरह प्रतिशत कम बारिश। दो हज़ार पंद्रह के बाद, सबसे कमज़ोर मॉनसून।', hero: 'the bill of the season',
      camera: [{center: [80, 21], zoom: 4.2, duration: 1.6}],
      elements: [{type: 'film', text: '30 Sept 2026', at: 'सितंबर'}, {type: 'fill', area: 'ind', color: '#d9782d', opacity: 0.55, at: 'हिसाब', until: '+0', sfx: false}, {type: 'counter', value: 13, prefix: '-', suffix: '%', caption: 'rain over the season', x: 1460, y: 420, at: 'तेरह'}, label('Weakest since **2015**', [61, 13], 'पंद्रह', 88)],
    },
    {say: 'सबसे ज़्यादा मार, पूरब और दक्षिण पर पड़ी। वहाँ क़रीब एक चौथाई बारिश ग़ायब थी।', hero: 'the east and the south turn red', elements: [...fills(EASTERN, RED, 'पूरब', undefined, 0.6), ...fills(SOUTHERN, RED, 'दक्षिण', undefined, 0.6), label('East: **-26%**', [98, 19], 'पूरब', 84), label('South: **-24%**', [66, 12], 'दक्षिण', 84)]},
    {
      say: 'पर आज का भारत, अठारह सौ छिहत्तर वाला भारत नहीं है। आज बाँध हैं, नहरें हैं, और अनाज के गोदाम हैं।', hero: 'dams, canals, stores of grain',
      camera: [{center: [79, 21.5], zoom: 4.35, duration: 1.4}],
      elements: [I(0.1, undefined, 0.5), {type: 'sticker', src: 'library/dam.png', x: 480, y: 540, width: 330, at: 'बाँध'}, {type: 'sticker', src: 'library/wheat.png', x: 1440, y: 540, width: 230, at: 'अनाज'}, label('This is not **1876**', [79, 33.5], 'छिहत्तर', 92), label('Dams, canals, **grain stores**', [79, 9.5], 'नहरें', 80)],
    },
    {say: 'फिर भी, देश के क़रीब पैंतालीस प्रतिशत खेतों तक सिंचाई नहीं पहुँचती। वो आज भी, आसमान देखते हैं।', hero: 'nearly half the fields look at the sky', elements: [card('DryFields', ['पैंतालीस'])]},
    {say: 'और देश के लगभग आधे कामगारों की रोज़ी, खेती से जुड़ी है।', hero: 'nearly half the workers', elements: [card('FarmWorkers', ['आधे'])]},
    {
      say: 'इसीलिए कहा जाता है, कि भारत का असली वित्त मंत्री, मॉनसून है।', hero: 'the real finance minister',
      elements: [{type: 'fill', area: 'ind', color: KEY, opacity: 0.35, at: 0, sfx: false}, {type: 'gather', center: [79, 17], count: 9, src: 'library/coins.png', size: 140, at: 'वित्त'}, label('The **real** finance minister', [79, 30.5], 'असली', 100)],
    },
    {
      chapter: 'हवा बदल रही है', say: 'पर अब, ये हवा ख़ुद बदल रही है।', hero: 'the stream itself begins to shake',
      camera: [{center: [70, 15], zoom: 4.0, duration: 1.6}],
      elements: [wind(JET, 0.1, undefined, RED), label('The wind is **changing**', [60, 25], 'हवा', 100)],
    },
    {
      say: 'छब्बीस जुलाई, दो हज़ार पाँच। मुंबई में, चौबीस घंटे में, नौ सौ चौवालीस मिलीमीटर बारिश हुई।', hero: 'dive to Mumbai in the rain',
      camera: [{at: 0.6, center: [72.9, 19.08], zoom: 10.2, duration: 2.8, ease: 'dive'}],
      elements: [{type: 'film', text: '26 July 2005', at: 0.9}, {type: 'pin', text: 'Mumbai', center: MUMBAI, at: 'मुंबई', side: 'left', color: WATER}, {type: 'weather', kind: 'rain', at: 'मुंबई'}, {type: 'counter', value: 944, suffix: ' mm', caption: 'in 24 hours', x: 1360, y: 420, at: 'नौ'}],
    },
    {say: 'भारत को औसतन जितनी बारिश पूरे मॉनसून में मिलती है, उससे भी ज़्यादा। एक शहर में, एक दिन में।', hero: 'a season in a day', elements: [card('OneDay', ['जितनी', 'शहर'])]},
    {
      say: 'और ये अकेली घटना नहीं है। मध्य भारत में, उन्नीस सौ पचास से दो हज़ार पंद्रह के बीच, दूर तक फैली भारी बारिश की घटनाएँ तीन गुना हो गईं।', hero: 'central India, again and again',
      camera: [{center: [79, 20.5], zoom: 4.75, duration: 1.8}],
      elements: [...fills(CENTRAL, '#1E6BFF', 'मध्य', '+1', 0.5), {type: 'label', text: '1950 to 2015', center: [79, 28.5], at: 'पचास', size: 80}, {type: 'weather', kind: 'rain', at: 'भारी'}, {type: 'counter', value: 3, prefix: '×', caption: 'widespread extreme rain', x: 960, y: 480, at: 'तीन'}],
    },
    {say: 'और हैरानी की बात? उसी दौरान, कुल बारिश घट गई।', hero: 'less rain, but harder', elements: [label('Extreme rain: **up**', [79, 22.5], 0.3, 96), label('Total rain: **down**', [79, 17.5], 'उसी', 96)]},
    {
      say: 'दो हज़ार पच्चीस में, पंजाब ने दशकों की सबसे बुरी बाढ़ देखी। और अगले ही साल, देश में बारिश कम पड़ गई।', hero: 'flood in one year, dry in the next',
      camera: [{center: [77, 26.5], zoom: 4.5, duration: 1.6}],
      elements: [{type: 'fill', area: 'pb', color: '#1E6BFF', at: 'पंजाब', until: 'अगले', opacity: 0.7}, label('**2025:** Punjab floods', [77, 36.5], 'पंजाब', 88, 'अगले'), {type: 'fill', area: 'ind', color: '#b0702c', texture: 'cracked', at: 'अगले'}, label('**2026:** too little rain', [77, 36.5], 'अगले', 88)],
    },
    {
      chapter: 'अंत', say: 'तो इस हवा की चाबी, किसके हाथ में है?', hero: 'back to the first question',
      camera: [{center: [68, 8], zoom: 3.4, duration: 1.8}],
      elements: [I(0.1, '+1', 0.7), wind(JET, 0.1), label('Who has the **key?**', [66, -13], 'हवा', 104)],
    },
    {
      say: 'थोड़ी, तपती ज़मीन के हाथ में। थोड़ी, हिमालय के। और थोड़ी, एक ऐसे महासागर के, जो भारत को छूता तक नहीं।', hero: 'land, mountains, a far ocean',
      camera: [{center: [140, 8], zoom: 3.0, duration: 2.2, at: 'थोड़ी एक'}],
      elements: [label('Hot **land**', [56, 24], 'तपती', 80, 'एक'), label('The **Himalaya**', [92, 37], 'हिमालय', 80, 'एक'), ...heat('महासागर'), label('A **far ocean**', [160, -16], 'महासागर', 88)],
    },
    {
      say: 'हम इसे रोक नहीं सकते। हम इसे बुला भी नहीं सकते।', hero: 'nobody commands the wind',
      camera: [{center: [68, 12], zoom: 3.8, duration: 1.8}],
      elements: [wind(JET, 0), wind(BAY, 0), I(0.1, undefined, 0.6), label('**Nobody** controls it', [60, 1], 0.3, 92)],
    },
    {
      say: 'पर जब ये आती है, तो उसका पानी सँभालना हमारे हाथ में है। हर तालाब में, हर कुएँ में, हर छत पर।', hero: 'a pond, a well, a roof',
      camera: [{center: [79, 21], zoom: 4.3, duration: 1.5}],
      elements: [I(0.1, undefined, 0.45), label('Catch **every drop**', [79, 33.5], 'सँभालना', 100), {type: 'sticker', src: 'library/dam.png', x: 330, y: 560, width: 300, at: 'तालाब'}, {type: 'sticker', src: 'library/well.png', x: 1330, y: 600, width: 230, at: 'कुएँ'}, {type: 'sticker', src: 'library/house.png', x: 1650, y: 580, width: 270, at: 'छत'}],
    },
    {say: 'क्योंकि भारत में, मॉनसून सिर्फ़ मौसम नहीं है।', hero: 'the first rain', elements: [I(0, undefined, 0.7), {type: 'weather', kind: 'rain', at: 0.2}, label('More than **weather**', [79, 2], 'सिर्फ़', 110)]},
    {
      say: 'ये हर साल, आसमान से आने वाली एक चिट्ठी है। और करोड़ों लोग, उसका इंतज़ार करते हैं।', hero: 'the wind comes in again, as in the first picture',
      camera: [{at: 0.4, center: [74, 17], zoom: 4.0, duration: 2.6}],
      elements: [I(0, 'video'), wind(JET, 'आसमान', 'video'), wind(BAY, 'आसमान', 'video'), label('A letter from the **sky**', [58, 5], 'चिट्ठी', 104, 'video')],
    },
  ],
};
