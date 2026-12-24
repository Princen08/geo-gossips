import type {Element, LngLat, VideoConfig} from '../core/types.ts';
import {LENA, OB, VOLGA, YENISEI} from './russia-ocean.lines.ts';

// Built from drafts/russia-ocean/scenes.ts.txt and script.txt by drafts/russia-ocean/build.py: change those, not this file.
const SPB: LngLat = [30.3, 59.94], ARKH: LngLat = [40.54, 64.54], SEV: LngLat = [33.53, 44.61], NOVO: LngLat = [37.78, 44.7], BOSPH: LngLat = [29.06, 41.085], VLAD: LngLat = [131.9, 43.11], MURM: LngLat = [33.08, 68.97], PETRO: LngLat = [158.65, 53.02], KGD: LngLat = [20.5, 54.71], YOKO: LngLat = [139.8, 35.3], BERING: LngLat = [-168.9, 65.85];
const RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', GOOD = '#32D74B', RIVAL = '#1E6BFF';
/** Rough course of the fleet of 1904-05: Libau, North Sea, Tangier, round Africa, Madagascar, Malacca, Tsushima. */
const FLEET: LngLat[] = [[20.8, 56.5], [16, 55.1], [12.3, 54.45], [11, 54.7], [10.95, 55.6], [11.3, 56.5], [10.9, 57.6], [9.5, 57.9], [2, 54.6], [1.4, 51], [-6, 48.5], [-10, 43], [-9.8, 37.5], [-6.5, 35.6], [-12, 31], [-18.5, 21], [-18.2, 14.5], [-13, 6.5], [-2, 2.5], [8.4, 0.2], [10.5, -10], [13.5, -24], [16.5, -34], [20.5, -36], [30, -33.5], [41, -25], [45.5, -26.8], [50.5, -20], [50.5, -12], [55, -6], [75, 1], [94, 6.2], [99, 4.8], [103.5, 1.2], [108, 6], [110, 12], [118, 19], [124, 26], [128.6, 33.4], [129.9, 34.5]];
/** Rough shipping lines, not a chart. */
const ARCTIC: LngLat[] = [[34, 69.9], [45, 71.5], [58, 73.5], [70, 76.3], [90, 77], [104.5, 78.3], [125, 76.5], [145, 75], [165, 71.8], [180, 70.4], [189.5, 67.5], [191, 65.8]];
const SOUTH: LngLat[] = [[191, 65.8], [186, 62.5], [172, 56.5], [160, 48], [147, 39.5], [141.2, 35], YOKO];
const SUEZ: LngLat[] = [[34, 69.9], [25, 71.8], [12, 69], [3, 62], [2, 54.5], [1.4, 51], [-6, 48.5], [-10, 43], [-9.8, 37.5], [-5.6, 35.95], [3, 37.6], [11, 37.8], [20, 35.4], [32.3, 31.6], [32.6, 29.7], [36, 24.5], [41, 16.5], [43.4, 12.5], [51.5, 13], [66, 9.5], [80, 5.4], [94, 6.2], [99, 4.8], [103.8, 1.2], [108, 6], [111, 13], [118.5, 20], [126, 26.5], [135, 32.5], YOKO];
const CHENNAI: LngLat[] = [[80.4, 13.1], [88, 9.5], [94.5, 6.4], [99, 4.8], [103.8, 1.2], [108, 6], [111, 13], [118.5, 21], [123.5, 28], [128.4, 33.3], [130.3, 35.3], [131.5, 39], VLAD];
const MUMBAI: LngLat[] = [[72.7, 18.9], [60, 15], [51.5, 13], [43.4, 12.5], [41, 16.5], [36, 24.5], [32.6, 29.7], [32.3, 31.6], [20, 35.4], [11, 37.8], [3, 37.6], [-5.6, 35.95], [-9.8, 37.5], [-10, 43], [-6, 48.5], [1.4, 51], [6, 56], [10.4, 58], [11.4, 57.2], [12.6, 56.1], [12.8, 55.4], [14.5, 55.1], [19.5, 57], [24, 59.5], [29.5, 60]];
/** Axis of the strait from the Black Sea to Istanbul, approximate. */
const STRAIT: LngLat[] = [[29.13, 41.23], [29.09, 41.19], [29.065, 41.16], [29.055, 41.13], [29.07, 41.108], [29.06, 41.085], [29.045, 41.06], [29.03, 41.043], [29.0, 41.025], [28.99, 41.0]];
/** Middle of the water between the two shores, read off the satellite picture. */
const SAIL: LngLat[] = [[29.0623, 41.1055], [29.0611, 41.0923], [29.0614, 41.0856], [29.0555, 41.0799], [29.0515, 41.0739], [29.047, 41.0637]];
const WARM: LngLat[][] = [[[-28, 50.5], [-16, 55.5], [-5, 61.5], [5, 65.5], [13, 69.5], [24, 72], [33, 70.6]], [[-32, 46.5], [-19, 52.5], [-9, 59.5], [1, 64], [9, 69], [20, 73]]];
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: Element['until'], opacity = 0.6): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const R = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.6) => ({...flag('rus', 'ru', at, until, opacity), band: [46, 73]} as Element);
const door = (center: LngLat, at: Element['at'], until?: Element['until'], color = KEY): Element => ({type: 'radar', center, at, until, color, sfx: false});
const NATO: [string, string][] = [['fin', 'fi'], ['swe', 'se'], ['dnk', 'dk'], ['deu', 'de'], ['pol', 'pl'], ['ltu', 'lt'], ['lva', 'lv'], ['est', 'ee']];

export const russiaOcean: VideoConfig = {
  id: 'russia-ocean',
  title: 'Why the biggest country struggles to reach the sea',
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  captions: false,
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.86,
  sway: 0.45,
  tail: 2.5,
  wordsPerSecond: 2.5,
  start: {center: [92, 63], zoom: 3.3, pitch: 0, bearing: 0},
  areas: {
    rus: {country: 'RUS'}, ukr: {country: 'UKR'}, tur: {country: 'TUR'}, dnk: {country: 'DNK'}, swe: {country: 'SWE'}, fin: {country: 'FIN'}, nor: {country: 'NOR'}, isl: {country: 'ISL'}, gbr: {country: 'GBR'}, deu: {country: 'DEU'}, pol: {country: 'POL'},
    ltu: {country: 'LTU'}, lva: {country: 'LVA'}, est: {country: 'EST'}, jpn: {country: 'JPN'}, kor: {country: 'KOR'}, usa: {country: 'USA'}, ind: {country: 'IND'}, fra: {country: 'FRA'}, kgd: {state: 'RU-KGD'}, crimea: {disputed: 'Crimea'},
  },
  facts: [
    'Sources of every claim: drafts/russia-ocean/sources.md',
    'Countries are drawn with the borders of today, also in the scenes of 1703 to 1945. Crimea is drawn as Ukrainian territory and hatched where the story speaks of its occupation (UN General Assembly 68/262)',
    'The southern Kuril Islands, claimed by Japan, are drawn with Russia, which controls them',
    'Rivers: real courses from Natural Earth. Ship routes, the warm current and the strait line are rough courses, not charts',
    'Coast ring: 37,653 km (CIA) against 40,075 km round the equator, 94%. Coast lengths depend on how finely they are measured',
    'Ship dots: 40,172 passages of the Bosphorus and 103 full crossings of the Northern Sea Route, both 2025. One dot = 103 ships',
    'King, queen, soldiers and ships are drawings, not portraits or real vessels',
    'India fits 5.2 times into Russia by area; the copy of India on the map is true to size',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'दुनिया का सबसे बड़ा देश। इसका समुद्र तट इतना लंबा, कि लगभग पूरी धरती का चक्कर लगा दे।', hero: 'the whole of Russia in its flag',
      elements: [R(), {type: 'label', text: "World's **largest** country", center: [92, 47], at: 0.1, until: 'लंबा', size: 96}, {type: 'border', area: 'rus', color: WATER, draw: 2.4, at: 'समुद्र', sfx: 'ratchet'}, {type: 'counter', value: 37000, suffix: '+ km', caption: 'of coast', x: 960, y: 830, at: 'लंबा'}],
    },
    {
      say: 'फिर भी, इसके एक पूरे समुद्री बेड़े का रास्ता, यहाँ से गुज़रता है। सिर्फ़ सात सौ मीटर चौड़ा।', hero: 'dive to a strait 700 metres wide',
      camera: [{center: BOSPH, zoom: 13.6, duration: 3.2, ease: 'dive'}],
      elements: [{type: 'measure', from: [29.0578, 41.0901], to: [29.0648, 41.0901], text: '700 m / 2,300 ft', at: 'यहाँ', size: 72}, {type: 'travel', points: SAIL, src: 'library/warship.png', width: 170, flip: true, duration: 2.6, at: 'गुज़रता'}],
    },
    {
      say: 'और इस दरवाज़े की चाबी, रूस के पास नहीं है।', hero: 'the door belongs to Turkey',
      camera: [{center: [32.5, 41.8], zoom: 5.6, duration: 2, ease: 'glide'}],
      elements: [flag('tur', 'tr', 0.4), {type: 'label', text: "Not Russia's **key**", center: [34.5, 43.6], at: 0.8, size: 104}, door(BOSPH, 'दरवाज़े')],
    },
    {
      say: 'तीन सौ साल से ज़्यादा समय से, रूस खुले समुद्र का रास्ता ढूँढ रहा है। इसके लिए शहर बसे, युद्ध हुए, और लगभग एक पूरा बेड़ा तबाह हो गया।', hero: 'three hundred years in three pictures', grade: 'data',
      camera: [{center: [70, 57], zoom: 3.35, duration: 1.9}],
      elements: [{type: 'label', text: '**300+** years', center: [75, 73], at: 'तीन', until: 'इसके', size: 120}, {type: 'label', text: 'New cities', center: [30, 63], at: 'शहर', size: 84}, {type: 'label', text: 'Wars', center: [58, 44], at: 'युद्ध', size: 84}, {type: 'label', text: 'A **lost** fleet', center: [122, 41], at: 'लगभग', size: 84}],
    },
    {say: 'आख़िर इतने बड़े देश को, समुद्र तक पहुँचने में दिक़्क़त क्या है?', hero: 'one question', elements: [R(0.2), {type: 'border', area: 'rus', color: WATER, draw: 2, at: 'समुद्र', sfx: 'ratchet'}, {type: 'label', text: "**Why** can't it reach the sea?", center: [84, 45], at: 'आख़िर', size: 104}]},
    {
      chapter: 'सबसे लंबा किनारा', say: 'पहले, रूस का आकार समझते हैं। इसके अंदर पाँच भारत समा जाएँ, तो भी थोड़ी जगह बचेगी।', hero: 'India slides into Russia',
      camera: [{center: [92, 50], zoom: 3.3, duration: 1.7}],
      elements: [R(0, undefined, 0.5), {type: 'lift', area: 'ind', to: [98, 63], color: '#FF6B00', opacity: 0.85, duration: 1.8, at: 'भारत'}, {type: 'counter', value: 5, prefix: '×', caption: 'India, by area', x: 420, y: 740, at: 'भारत'}],
    },
    {say: 'और समुद्र तट? सैंतीस हज़ार किलोमीटर से भी ज़्यादा।', hero: 'the coast wound round the Earth', elements: [{type: 'card', component: 'CoastRing', full: true, marks: ['सैंतीस'], at: 0.1}]},
    {
      say: 'पर अब धरती को ऊपर से देखिए। इस किनारे का सबसे लंबा हिस्सा, आर्कटिक महासागर पर है।', hero: 'the longest coast faces the Arctic',
      camera: [{center: [92, 76], zoom: 3.35, duration: 2}],
      elements: [R(0.2, '+1', 0.5), {type: 'route', points: ARCTIC, color: WATER, glow: true, draw: 2.2, at: 'सबसे', sfx: 'ratchet'}, {type: 'label', text: '**Arctic** Ocean', center: [95, 84], at: 'आर्कटिक', size: 100}],
    },
    {
      say: 'सर्दियों में यहाँ समुद्र जम जाता है। पानी के ऊपर, बर्फ़ की मोटी चादर।', hero: 'the sea turns to ice',
      elements: [{type: 'weather', kind: 'snow', center: [95, 80], radius: 620, at: 'सर्दियों'}, {type: 'label', text: 'Winter: **frozen**', center: [95, 84], at: 'जम', size: 104}, {type: 'sticker', src: 'library/iceberg.png', center: [45, 73.5], width: 150, at: 'पानी'}, {type: 'sticker', src: 'library/iceberg.png', center: [150, 74.5], width: 150, at: 'मोटी'}],
    },
    {
      say: 'नदियाँ भी साथ नहीं देतीं। ओब, येनिसेई, लेना। तीनों बड़ी नदियाँ उत्तर की तरफ़ बहती हैं, सीधे बर्फ़ की ओर।', hero: 'three rivers run north into the ice',
      camera: [{center: [98, 63], zoom: 3.95, duration: 1.7}],
      elements: [{type: 'route', points: OB, color: WATER, glow: true, arrow: true, draw: 1.3, at: 'ओब', sfx: 'ratchet'}, {type: 'route', points: YENISEI, color: WATER, glow: true, arrow: true, draw: 1.3, at: 'येनिसेई', sfx: false}, {type: 'route', points: LENA, color: WATER, glow: true, arrow: true, draw: 1.3, at: 'लेना', sfx: false},
        {type: 'label', text: 'Ob', center: [58, 59], at: 'ओब', size: 78}, {type: 'label', text: 'Yenisei', center: [103, 59], at: 'येनिसेई', size: 78}, {type: 'label', text: 'Lena', center: [139, 61], at: 'लेना', size: 78}, {type: 'label', text: '**North**, to the ice', center: [98, 75.5], at: 'उत्तर', size: 88}],
    },
    {
      say: 'और यूरोप की सबसे लंबी नदी, वोल्गा? वो कैस्पियन सागर में गिरती है। जो चारों तरफ़ से बंद है।', hero: 'the Volga ends in a closed sea',
      camera: [{center: [46, 48.5], zoom: 4.95, duration: 1.8}],
      elements: [{type: 'route', points: VOLGA, color: WATER, glow: true, arrow: true, draw: 1.8, at: 'वोल्गा', sfx: 'ratchet'}, {type: 'label', text: 'Volga', center: [53, 54.5], at: 'वोल्गा', size: 84}, {type: 'label', text: 'Caspian: **closed** sea', center: [51, 41.6], at: 'कैस्पियन', size: 84}],
    },
    {
      say: 'तो बचे सिर्फ़ तीन कोने। बाल्टिक, काला सागर, और प्रशांत महासागर।', hero: 'three corners are left',
      camera: [{center: [82, 52], zoom: 2.95, duration: 1.9}],
      elements: [R(0.2, '+1', 0.5), door([20, 57.5], 'बाल्टिक', '+1', WATER), door([35, 43.3], 'काला', '+1', WATER), door([142, 44], 'प्रशांत', '+1', WATER), {type: 'label', text: '1 Baltic', center: [22, 64], at: 'बाल्टिक', until: '+1', size: 72}, {type: 'label', text: '2 Black Sea', center: [42, 35], at: 'काला', until: '+1', size: 72}, {type: 'label', text: '3 Pacific', center: [136, 34], at: 'प्रशांत', until: '+1', size: 72}],
    },
    {say: 'रूस ने तीनों को आज़माया। और हर जगह, उसे एक दरवाज़ा मिला।', hero: 'at every corner a door', elements: [{type: 'label', text: 'Each one has a **door**', center: [88, 22], at: 'हर', size: 100}]},
    {
      chapter: 'पीटर का सपना', say: 'सोलह सौ के दशक में, रूस का बड़ा बंदरगाह सिर्फ़ एक था। आर्खांगेल्स्क। सर्दी आते ही, वो महीनों तक बर्फ़ में बंद हो जाता था।', hero: 'one big port, locked in ice',
      camera: [{center: [41, 63.6], zoom: 5.7, duration: 2}],
      elements: [{type: 'film', text: '1600s', at: 'दशक'}, {type: 'pin', text: 'Arkhangelsk', center: ARKH, at: 'आर्खांगेल्स्क', side: 'right'}, {type: 'weather', kind: 'snow', center: [40, 65], radius: 560, at: 'सर्दी'}, {type: 'label', text: '**Frozen** for months', center: [41, 60.6], at: 'महीनों', size: 92}],
    },
    {
      say: 'फिर आया एक राजा, पीटर। उसे यूरोप से व्यापार चाहिए था, और एक नौसेना भी।', hero: 'a king who wants ships',
      camera: [{center: [33, 57.5], zoom: 5.2, duration: 1.7}],
      elements: [{type: 'sticker', src: 'library/king.png', center: [38, 56.6], width: 290, at: 'राजा', enter: 'rise'}, {type: 'label', text: 'Peter the **Great**', center: [38, 64.3], at: 'पीटर', size: 96}, {type: 'sticker', src: 'library/sailing-ship.png', center: [20.5, 56.6], width: 230, at: 'नौसेना'}],
    },
    {
      say: 'पर बाल्टिक के किनारे, स्वीडन का राज था। तो पीटर ने युद्ध छेड़ दिया। वो इक्कीस साल चला।', hero: 'Sweden holds the shore',
      camera: [{center: [22, 59.5], zoom: 5.0, duration: 1.5}],
      elements: [flag('swe', 'se', 'स्वीडन'), {type: 'label', text: 'Sweden', center: [15.5, 65.5], at: 'स्वीडन', size: 92}, {type: 'route', points: [[36, 56.5], [32, 58.2], [28, 59]], color: RED, arrow: true, draw: 0.9, at: 'पीटर ने', sfx: 'ratchet'}, {type: 'counter', value: 21, suffix: ' years', caption: 'of war', center: [35, 63], at: 'वो'}],
    },
    {
      say: 'युद्ध के बीच में ही, सत्रह सौ तीन में, उसने दलदल पर एक नया शहर बसाया। सेंट पीटर्सबर्ग।', hero: 'a new city on a swamp',
      camera: [{center: [30.2, 59.95], zoom: 9.8, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'film', text: '1703', at: 'सत्रह'}, {type: 'pin', text: 'St Petersburg', center: SPB, at: 'शहर', until: '+1', side: 'right'}, {type: 'label', text: 'Built on a **swamp**', center: [30.2, 60.12], at: 'दलदल', size: 92}],
    },
    {say: 'रूस को यूरोप की खिड़की मिल गई। पर खिड़की, दरवाज़ा नहीं होती।', hero: 'a window is not a door', camera: [{center: [26, 59.6], zoom: 6.3, duration: 1.8}], elements: [{type: 'label', text: 'A **window** to Europe', center: [23.5, 62.5], at: 'खिड़की', size: 92}, {type: 'label', text: 'Not a **door**', center: [26.5, 58.4], at: 'पर', size: 104}]},
    {
      say: 'बाल्टिक से बाहर निकलने का रास्ता, डेनमार्क के बगल से जाता है। एक जगह तो, ये सिर्फ़ चार किलोमीटर चौड़ा है।', hero: 'the narrow way out past Denmark',
      camera: [{center: [12.4, 56.3], zoom: 6.3, duration: 1.6}, {at: 'जाता', center: [12.66, 56.04], zoom: 10.7, duration: 2.4, ease: 'dive'}],
      elements: [flag('dnk', 'dk', 'डेनमार्क'), {type: 'label', text: 'Denmark', center: [9.2, 57.9], at: 'डेनमार्क', until: 'एक जगह', size: 84}, {type: 'measure', from: [12.622, 56.041], to: [12.689, 56.042], text: '4 km / 2.5 mi', at: 'एक जगह', size: 76}],
    },
    {
      say: 'और आज? फ़िनलैंड और स्वीडन भी नेटो में आ चुके हैं। यानी बाल्टिक के किनारे, रूस को छोड़कर हर देश नेटो में है।', hero: 'flag after flag round the Baltic',
      camera: [{center: [21, 59.3], zoom: 4.85, duration: 2}],
      elements: [R(0, '+1', 0.5), ...NATO.map(([a, i], n) => flag(a, i, n ? (n < 2 ? 'स्वीडन' : 'यानी') : 'फ़िनलैंड', '+1')), {type: 'label', text: 'Finland **2023**', center: [27, 66.3], at: 'फ़िनलैंड', until: 'यानी', size: 72}, {type: 'label', text: 'Sweden **2024**', center: [13, 63], at: 'स्वीडन', until: 'यानी', size: 72}, {type: 'label', text: 'All **NATO**, but one', center: [20.5, 57.6], at: 'किनारे', size: 92}],
    },
    {
      say: 'व्यापारी जहाज़ आज भी गुज़रते हैं। पर युद्ध हुआ, तो ये रास्ता बंद हो सकता है।', hero: 'trade sails, a war could stop it',
      elements: [{type: 'travel', points: [[27.5, 59.8], [21, 58.6], [17.5, 56], [14.3, 55.1], [12.8, 55.4], [12.65, 56.05]], src: 'library/cargo-ship.png', width: 160, flip: true, duration: 2.8, at: 0.2}, {type: 'label', text: 'War: door **shut?**', center: [6, 60.5], at: 'युद्ध', size: 88}, door([12.6, 56], 'बंद', undefined, RED)],
    },
    {
      say: 'यहाँ रूस का एक और टुकड़ा है, बाकी देश से कटा हुआ। कैलिनिनग्राद।', hero: 'a piece of Russia on its own',
      camera: [{center: [21.6, 54.9], zoom: 6.9, duration: 1.7}],
      elements: [flag('kgd', 'ru', 'टुकड़ा', '+2', 0.75), {type: 'border', area: 'kgd', color: KEY, draw: 1.1, at: 'टुकड़ा', until: '+2', sfx: 'ratchet'}, {type: 'label', text: '**Kaliningrad**', center: [21.2, 56], at: 'बाकी', size: 104}],
    },
    {
      say: 'उन्नीस सौ पैंतालीस तक, ये जर्मनी का शहर कोनिग्सबर्ग था। यहाँ का समुद्र आमतौर पर जमता नहीं।', hero: 'a German city becomes Russian',
      elements: [{type: 'film', text: '1945', at: 'पैंतालीस'}, {type: 'label', text: 'Königsberg', center: [21.2, 56], at: 'जर्मनी', swap: {word: 'Königsberg', to: 'Kaliningrad', after: 1.8}, size: 100}, {type: 'label', text: 'Usually **ice-free**', center: [19.2, 53.6], at: 'समुद्र', size: 84}],
    },
    {
      say: 'पर यहाँ से रूस तक ज़मीन से जाना हो, तो बीच में दूसरे देश पड़ते हैं।', hero: 'other countries lie in between',
      camera: [{center: [24.6, 55], zoom: 6.1, duration: 1.5}],
      elements: [R(0.2, undefined, 0.5), {type: 'route', points: [KGD, [25, 55], [31, 55.2]], color: '#FFFFFF', dashed: true, draw: 1.1, at: 'ज़मीन'}, flag('ltu', 'lt', 'बीच'), flag('lva', 'lv', 'बीच'), flag('pol', 'pl', 'बीच'), {type: 'x', center: [25, 55], at: 'दूसरे'}, {type: 'label', text: '**Cut off** by land', center: [24.5, 58.3], at: 'बीच', size: 96}],
    },
    {say: 'तो पहला दरवाज़ा, डेनमार्क के पास। अब चलते हैं दक्षिण।', hero: 'the first door, then south', camera: [{center: [24, 51.5], zoom: 4.55, duration: 1.5}], elements: [flag('dnk', 'dk', 0.2), {type: 'label', text: 'Door **1**: Denmark', center: [13, 60], at: 'पहला', size: 96}, door([12.6, 56], 'पहला')]},
    {
      chapter: 'काला सागर का ताला', say: 'काला सागर। यहाँ का पानी गर्म है, और रूस के बड़े बंदरगाह सर्दियों में भी चलते हैं।', hero: 'warm water at last',
      camera: [{center: [35, 43.8], zoom: 5.6, duration: 1.8}],
      elements: [{type: 'label', text: '**Black Sea**', center: [34, 42.9], at: 0.1, size: 110}, {type: 'pin', text: 'Novorossiysk', center: NOVO, at: 'बंदरगाह', side: 'right'}, {type: 'label', text: 'Open in **winter**', center: [44, 48.6], at: 'बड़े', size: 78}],
    },
    {
      say: 'सत्रह सौ तिरासी में, रानी कैथरीन ने क्रीमिया पर क़ब्ज़ा किया। और सेवास्तोपोल में नौसेना का अड्डा बनाया।', hero: 'Catherine takes Crimea',
      camera: [{center: [34.2, 45], zoom: 6.3, duration: 1.6}],
      elements: [{type: 'film', text: '1783', at: 'तिरासी'}, {type: 'sticker', src: 'library/queen.png', center: [38, 44.4], width: 280, at: 'रानी', enter: 'rise'}, {type: 'fill', area: 'crimea', color: RED, hatch: true, opacity: 0.6, at: 'क्रीमिया'}, {type: 'label', text: 'Crimea', center: [34.3, 46.5], at: 'क्रीमिया', size: 92}, {type: 'pin', text: 'Sevastopol', center: SEV, at: 'सेवास्तोपोल', side: 'left'}],
    },
    {say: 'लगा कि समस्या हल हो गई। पर नक़्शे को थोड़ा दूर से देखिए।', hero: 'zoom out and look again', camera: [{at: 'पर', center: [31, 42.2], zoom: 5.7, duration: 1.3}], elements: [{type: 'label', text: 'Problem **solved?**', center: [34.2, 43.3], at: 0.2, size: 100}]},
    {
      say: 'काला सागर से निकलने का, समुद्र का एक ही रास्ता है। वो इस्तांबुल शहर के बीच से जाता है। बॉस्फ़ोरस।', hero: 'the only way out runs through a city',
      camera: [{center: [29.06, 41.11], zoom: 9.9, duration: 2.5, ease: 'dive'}],
      elements: [{type: 'route', points: STRAIT, color: WATER, glow: true, draw: 1.8, at: 'समुद्र', sfx: 'ratchet'}, {type: 'label', text: 'Istanbul', center: [28.72, 41.05], at: 'इस्तांबुल', size: 84}, {type: 'label', text: '**Bosphorus**', center: [29.42, 41.15], at: 'बीच', size: 104}],
    },
    {
      say: 'सबसे पतली जगह पर, सिर्फ़ सात सौ मीटर। हर साल यहाँ से चालीस हज़ार जहाज़ निकलते हैं।', hero: 'ships squeeze through 700 metres',
      camera: [{center: BOSPH, zoom: 13.6, duration: 1.6}],
      elements: [{type: 'measure', from: [29.0578, 41.0901], to: [29.0648, 41.0901], text: '700 m / 2,300 ft', at: 'सबसे', until: 'हर', size: 72}, {type: 'travel', points: SAIL, src: 'library/cargo-ship.png', width: 180, flip: true, duration: 3, at: 'हर'}, {type: 'counter', value: 40000, caption: 'ships a year', x: 420, y: 330, at: 'चालीस'}],
    },
    {
      say: 'इसके बाद एक और पतला रास्ता, डार्डनेल्स। दोनों तुर्की के अंदर हैं।', hero: 'two straits, both inside Turkey',
      camera: [{center: [28, 40.6], zoom: 7.4, duration: 1.8}],
      elements: [flag('tur', 'tr', 'डार्डनेल्स', undefined, 0.55), {type: 'callout', text: 'Dardanelles', center: [26.4, 40.2], at: 'डार्डनेल्स', dx: -230, dy: -200, size: 84}, {type: 'callout', text: 'Bosphorus', center: [29.07, 41.12], at: 'दोनों', dx: 270, dy: -150, size: 84}],
    },
    {
      say: 'उन्नीस सौ छत्तीस के एक समझौते ने, इसकी चाबी तुर्की को दे दी। व्यापारी जहाज़ जा सकते हैं। पर युद्ध में, तुर्की लड़ने वाले देशों के युद्धपोत रोक सकता है।', hero: 'who may pass: trade yes, warships maybe',
      elements: [{type: 'film', text: '1936', at: 'छत्तीस'}, door(BOSPH, 'चाबी', 'व्यापारी'), {type: 'blur', at: 'व्यापारी'}, {type: 'sticker', src: 'library/cargo-ship.png', x: 560, y: 520, width: 380, at: 'व्यापारी'}, {type: 'counter', value: 1, prefix: 'Rule ', caption: 'trade ships may pass', x: 560, y: 180, at: 'व्यापारी', color: GOOD}, {type: 'sticker', src: 'library/warship.png', x: 1360, y: 520, width: 380, at: 'पर युद्ध'}, {type: 'counter', value: 2, prefix: 'Rule ', caption: 'at war: warships can be stopped', x: 1360, y: 180, at: 'पर युद्ध', color: RED}],
    },
    {
      say: 'और दो हज़ार बाईस में, यही हुआ। रूस ने यूक्रेन पर हमला किया, और तुर्की ने ये दरवाज़ा युद्धपोतों के लिए बंद कर दिया।', hero: 'the door closes',
      camera: [{center: [33.5, 45.5], zoom: 5.0, duration: 1.6}],
      elements: [{type: 'film', text: '2022', at: 'बाईस'}, R('रूस'), flag('ukr', 'ua', 'यूक्रेन'), flag('tur', 'tr', 'तुर्की'), {type: 'x', center: BOSPH, at: 'बंद'}, {type: 'label', text: 'Closed to **warships**', center: [21, 43.4], at: 'दरवाज़ा', size: 88}],
    },
    {
      say: 'क्रीमिया पर रूस ने दो हज़ार चौदह में फिर क़ब्ज़ा किया था। पर संयुक्त राष्ट्र की महासभा, इसे आज भी यूक्रेन का हिस्सा मानती है।', hero: 'Crimea, taken but not recognised',
      camera: [{center: [34.2, 46], zoom: 6.2, duration: 1.6}],
      elements: [flag('ukr', 'ua', 0.2, undefined, 0.5), {type: 'fill', area: 'crimea', color: RED, hatch: true, opacity: 0.7, at: 'क्रीमिया'}, {type: 'label', text: '**2014**', center: [39.6, 44.4], at: 'चौदह', size: 110}, {type: 'label', text: 'UN: part of **Ukraine**', center: [32, 49], at: 'पर संयुक्त', size: 88}],
    },
    {
      say: 'और मान लो जहाज़ निकल भी गया। तो आगे भूमध्य सागर है। उसके दोनों सिरों पर भी, पतले रास्ते हैं। एक दरवाज़े के बाद, दूसरा दरवाज़ा।', hero: 'the next sea has doors too',
      camera: [{center: [15.5, 38], zoom: 4.7, duration: 1.9}],
      elements: [{type: 'travel', points: [[29, 41.2], [28, 40.7], [26, 39.9], [24.8, 37.5], [18, 35.6]], src: 'library/warship.png', width: 190, flip: true, duration: 2.4, at: 'जहाज़'}, {type: 'label', text: 'Mediterranean', center: [16, 33.6], at: 'भूमध्य', size: 72}, {type: 'callout', text: 'Gibraltar', center: [-5.6, 35.95], at: 'दोनों', dx: 90, dy: -200, size: 76}, {type: 'callout', text: 'Suez', center: [32.4, 30.6], at: 'दोनों', dx: 60, dy: -190, size: 76}, door([-5.6, 35.95], 'एक दरवाज़े'), door([32.4, 30.6], 'दूसरा')],
    },
    {
      chapter: 'आधी दुनिया का चक्कर', say: 'इन दरवाज़ों की असली क़ीमत, रूस ने उन्नीस सौ पाँच में चुकाई।', hero: 'the price of the doors', grade: 'data',
      camera: [{center: [85, 48], zoom: 3.0, duration: 1.8}],
      elements: [{type: 'film', text: '1905', at: 'पाँच'}, {type: 'label', text: 'The **price**', center: [92, 66], at: 'क़ीमत', size: 120}],
    },
    {
      say: 'रूस और जापान का युद्ध चल रहा था। रूस को प्रशांत महासागर में और जहाज़ चाहिए थे।', hero: 'two empires at war',
      camera: [{center: [122, 48], zoom: 3.75, duration: 1.6}],
      elements: [R('रूस', '+1'), flag('jpn', 'jp', 'जापान', '+1', 0.8), {type: 'label', text: 'Russia', center: [105, 60], at: 'रूस', size: 84}, {type: 'label', text: 'Japan', center: [146, 34], at: 'जापान', size: 84}, {type: 'label', text: 'Ships **needed here**', center: [152, 45], at: 'प्रशांत', size: 76}],
    },
    {
      say: 'पर जहाज़ थे कहाँ? बाल्टिक में। दुनिया के दूसरे कोने पर।', hero: 'the ships are on the wrong side',
      camera: [{center: [76, 50], zoom: 3.0, duration: 1.6}],
      elements: [{type: 'sticker', src: 'library/warship.png', center: [20, 57], width: 200, at: 'बाल्टिक'}, {type: 'label', text: 'Fleet **here**', center: [24, 47], at: 'बाल्टिक', size: 84}, {type: 'label', text: 'War **there**', center: [133, 28], at: 'दुनिया', size: 84}, door([134, 38], 'दूसरे', undefined, RED)],
    },
    {
      say: 'तो अक्टूबर उन्नीस सौ चार में, एक विशाल बेड़ा निकला।', hero: 'the fleet leaves the Baltic',
      camera: [{center: [13.5, 56.6], zoom: 5.4, duration: 1.8}],
      elements: [{type: 'film', text: 'Oct 1904', at: 'अक्टूबर'}, {type: 'travel', points: FLEET.slice(0, 9), src: 'library/warship.png', width: 260, flip: true, duration: 3.2, at: 'विशाल', color: RED, until: '+0'}],
    },
    {
      say: 'कुछ ही दिन बाद, रात के अँधेरे में, उसने ब्रिटेन के मछुआरों की नावों पर गोले चला दिए। उन्हें लगा, ये जापानी जहाज़ हैं।', hero: 'shots at fishing boats in the dark', grade: 'data',
      camera: [{center: [2.4, 54.7], zoom: 6.9, duration: 1.5}],
      elements: [{type: 'sticker', src: 'library/warship.png', center: [5.2, 54.5], width: 300, at: 0.4}, {type: 'sticker', src: 'library/fishing-boat.png', center: [0.7, 55.0], width: 190, at: 'मछुआरों'}, {type: 'sticker', src: 'library/fishing-boat.png', center: [1.6, 54.3], width: 190, at: 'नावों'}, {type: 'laser', from: [4.4, 54.65], to: [1.6, 54.6], color: RED, at: 'गोले', until: 'उन्हें'}, {type: 'label', text: '**Fishing** boats!', center: [1.2, 56], at: 'नावों', size: 92}, flag('gbr', 'gb', 'ब्रिटेन'), {type: 'label', text: 'Mistaken for Japan', center: [2.4, 53.2], at: 'उन्हें', size: 72}],
    },
    {
      say: 'ब्रिटेन भड़क गया। और बड़े युद्धपोत, स्वेज़ नहर के बजाय पूरे अफ़्रीका का चक्कर लगाकर गए। तैंतीस हज़ार किलोमीटर। सात महीने।', hero: 'round all of Africa',
      camera: [{center: [54, 14], zoom: 2.78, duration: 2}],
      elements: [{type: 'route', points: FLEET, color: RED, glow: true, arrow: true, draw: 6.5, at: 'बड़े', until: '+1', sfx: 'ratchet'}, {type: 'counter', value: 33000, suffix: ' km', caption: 'about 7 months at sea', x: 370, y: 400, at: 'तैंतीस'}],
    },
    {
      say: 'और जब वो पहुँचे, जापान की नौसेना उनका इंतज़ार कर रही थी। सुशिमा की लड़ाई में, लगभग पूरा बेड़ा ख़त्म हो गया।', hero: 'Japan is waiting',
      camera: [{center: [129.8, 34.6], zoom: 6.6, duration: 2.4, ease: 'dive'}],
      elements: [flag('jpn', 'jp', 'जापान', undefined, 0.75), {type: 'sticker', src: 'library/warship.png', center: [127.4, 33.5], width: 250, at: 'इंतज़ार', until: 'लगभग'}, {type: 'label', text: '**Tsushima**', center: [129.6, 36.3], at: 'सुशिमा', size: 116}, {type: 'x', center: [128.6, 34], at: 'ख़त्म'}, {type: 'shake', at: 'ख़त्म'}],
    },
    {
      say: 'सिर्फ़ तीन जहाज़ व्लादिवोस्तोक पहुँच पाए।', hero: 'three ships arrive',
      camera: [{center: [131.4, 39.6], zoom: 5.9, duration: 1.3}],
      elements: [{type: 'counter', value: 3, caption: 'ships got through', center: [138.5, 42.2], at: 'सिर्फ़'}, {type: 'pin', text: 'Vladivostok', center: VLAD, at: 'व्लादिवोस्तोक', side: 'left'}],
    },
    {
      say: 'सबक़ साफ़ था। रूस के पास कई समुद्र हैं, पर वो आपस में जुड़े नहीं हैं। एक बेड़ा, दूसरे की मदद को जल्दी नहीं पहुँच सकता।', hero: 'four seas that cannot help each other',
      camera: [{center: [84, 60], zoom: 3.0, duration: 1.8}],
      elements: [R(0.2, undefined, 0.5), {type: 'icons', icon: 'ship', points: [[20, 57.5], [36, 43.5], [37, 71.5], [137, 41]], size: 1.4, at: 'समुद्र'}, {type: 'route', points: [[21, 57.5], [80, 58], [135, 43]], color: '#FFFFFF', dashed: true, draw: 1, at: 'आपस'}, {type: 'x', center: [80, 64.3], at: 'नहीं'}, {type: 'label', text: '4 seas, **no** quick link', center: [84, 38], at: 'जुड़े', size: 92}],
    },
    {
      chapter: 'पूरब का मालिक', say: 'तो क्या पूरब में रास्ता खुला है? चलिए देखते हैं।', hero: 'look east',
      camera: [{center: [135, 50], zoom: 4.0, duration: 1.7}],
      elements: [R(0.2, undefined, 0.55), {type: 'label', text: 'Is the **east** open?', center: [150, 37], at: 'पूरब', size: 100}],
    },
    {
      say: 'व्लादिवोस्तोक। अठारह सौ साठ में बसा। नाम का मतलब है, पूरब पर राज करो।', hero: 'a city named for ruling the east',
      camera: [{center: [131.95, 43.1], zoom: 9.6, duration: 2.5, ease: 'dive'}],
      elements: [{type: 'pin', text: 'Vladivostok', center: VLAD, at: 0.4, side: 'right'}, {type: 'film', text: '1860', at: 'साठ'}, {type: 'label', text: '“Rule the **East**”', center: [131.95, 43.36], at: 'नाम', size: 104}],
    },
    {
      say: 'पर सर्दियों में इसकी खाड़ी जम जाती है। जहाज़ों के लिए बर्फ़ तोड़नी पड़ती है।', hero: 'an icebreaker in the bay',
      elements: [{type: 'weather', kind: 'snow', center: VLAD, radius: 620, at: 'सर्दियों'}, {type: 'travel', points: [[131.95, 42.72], [131.72, 42.9], [131.72, 43.05]], src: 'library/icebreaker.png', width: 300, duration: 2.6, at: 'जम'}, {type: 'label', text: '**Ice** in winter', center: [132.3, 42.93], at: 'जहाज़ों', size: 92}],
    },
    {
      say: 'और बाहर देखिए। सामने जापान सागर है। निकलने के रास्ते, जापान और कोरिया के बगल से जाते हैं।', hero: 'a sea closed by neighbours',
      camera: [{center: [134.5, 40.6], zoom: 5.0, duration: 1.8}],
      elements: [{type: 'label', text: 'Sea of Japan', center: [134.5, 40], at: 'सागर', size: 84}, flag('jpn', 'jp', 'जापान और', undefined, 0.75), flag('kor', 'kr', 'कोरिया', undefined, 0.75), door([129.4, 34.7], 'रास्ते'), door([140.5, 41.5], 'रास्ते'), door([142, 45.8], 'रास्ते')],
    },
    {
      say: 'एक जगह है, जहाँ रूस सीधे खुले प्रशांत महासागर को छूता है। कामचटका।', hero: 'one place touches the open ocean',
      camera: [{center: [160, 54.5], zoom: 4.8, duration: 1.8}],
      elements: [R(0.2, undefined, 0.45), {type: 'route', points: [[160, 52.8], [168, 50.5], [177, 48.5]], color: WATER, glow: true, arrow: true, draw: 1.2, at: 'खुले', sfx: 'ratchet'}, {type: 'label', text: 'Open **Pacific**', center: [172, 53], at: 'सीधे', size: 84}, {type: 'label', text: '**Kamchatka**', center: [158, 60.5], at: 'महासागर', size: 104}],
    },
    {
      say: 'ज्वालामुखियों के बीच, एक शानदार खाड़ी। यहाँ रूस की पनडुब्बियाँ रहती हैं।', hero: 'submarines between volcanoes',
      camera: [{center: [158.55, 53.0], zoom: 9.2, duration: 2.4, ease: 'dive'}],
      elements: [{type: 'sticker', src: 'library/volcano.png', center: [158.83, 53.24], width: 220, at: 'ज्वालामुखियों'}, {type: 'label', text: 'Avacha **Bay**', center: [157.75, 53.22], at: 'खाड़ी', size: 92}, {type: 'travel', points: [[158.48, 52.93], [158.66, 52.83], [159.0, 52.76]], src: 'library/submarine.png', width: 260, duration: 2.6, at: 'पनडुब्बियाँ'}],
    },
    {
      say: 'पर एक दिक़्क़त है। यहाँ तक बाकी रूस से, न कोई सड़क आती है, न कोई रेल।', hero: 'no road and no rail',
      camera: [{center: [148, 58], zoom: 4.4, duration: 1.8}],
      elements: [{type: 'route', points: [PETRO, [161, 58], [163, 61.5], [155, 62.5], [141, 62.5], [129.7, 62]], color: RED, dashed: true, draw: 1.3, at: 'बाकी'}, {type: 'x', center: [155, 62.5], at: 'सड़क'}, {type: 'label', text: '**No** road, **no** rail', center: [150, 51], at: 'न कोई', size: 100}],
    },
    {
      say: 'वैसे व्लादिवोस्तोक से भारत का भी रिश्ता है। चेन्नई से यहाँ तक, समुद्री रास्ता क़रीब साढ़े दस हज़ार किलोमीटर का है।', hero: 'from Chennai to Vladivostok',
      camera: [{center: [106, 30], zoom: 3.75, duration: 1.8}],
      elements: [flag('ind', 'in', 'भारत', '+1'), {type: 'route', points: CHENNAI, color: KEY, glow: true, arrow: true, draw: 2.2, at: 'चेन्नई', until: '+1', sfx: 'ratchet'}, {type: 'pin', text: 'Chennai', center: [80.27, 13.08], at: 'चेन्नई', side: 'left'}, {type: 'pin', text: 'Vladivostok', center: VLAD, at: 'यहाँ', side: 'right'}, {type: 'counter', value: 10500, suffix: ' km', caption: 'by sea', center: [146, 14], at: 'साढ़े'}],
    },
    {
      say: 'मुंबई से सेंट पीटर्सबर्ग जाने में, क़रीब चालीस दिन लगते हैं। इस रास्ते से, अनुमान है, चौबीस दिन।', hero: 'forty days against twenty-four',
      camera: [{center: [68, 31], zoom: 3.0, duration: 1.7}],
      elements: [{type: 'route', points: MUMBAI, color: RED, glow: true, arrow: true, draw: 2.4, at: 'मुंबई', sfx: 'ratchet'}, {type: 'label', text: '~**40** days', center: [31, 47], at: 'चालीस', size: 100}, {type: 'label', text: '~**24** days', center: [112, 26], at: 'इस', size: 100}],
    },
    {chapter: 'गर्म पानी का राज़', say: 'अब तक आपको लगा होगा, असली दुश्मन बर्फ़ है। पर ये देखिए।', hero: 'is ice the enemy?', camera: [{center: [75, 62], zoom: 3.1, duration: 1.7}], elements: [R(0.2, undefined, 0.5), {type: 'label', text: 'Is **ice** the enemy?', center: [84, 42], at: 'दुश्मन', size: 110}]},
    {
      say: 'व्लादिवोस्तोक, लगभग उतना ही उत्तर में है जितना फ़्रांस का मार्सेय। फिर भी वहाँ समुद्र जम जाता है।', hero: 'same latitude, different winter',
      camera: [{center: [70, 46], zoom: 3.0, duration: 1.4}],
      elements: [{type: 'route', points: Array.from({length: 24}, (_, i): LngLat => [5.4 + i * 5.5, 43.2]), color: '#FFFFFF', dashed: true, draw: 1.6, at: 'उतना'}, {type: 'label', text: 'Vladivostok: **freezes**', center: [118, 31], at: 'व्लादिवोस्तोक', size: 72}, {type: 'label', text: 'Marseille', center: [16, 35], at: 'मार्सेय', size: 72}, door(VLAD, 'व्लादिवोस्तोक', undefined, WATER), door([5.37, 43.3], 'मार्सेय', undefined, KEY)],
    },
    {
      say: 'और ये है मुरमान्स्क। आर्कटिक सर्कल के भी ऊपर। यहाँ सर्दियों में हफ़्तों तक सूरज नहीं निकलता।', hero: 'Murmansk above the Arctic Circle', grade: 'data',
      camera: [{center: [33, 68], zoom: 6.4, duration: 2.4}],
      elements: [{type: 'pin', text: 'Murmansk', center: MURM, at: 'मुरमान्स्क', side: 'right'}, {type: 'route', points: Array.from({length: 13}, (_, i): LngLat => [15 + i * 3, 66.56]), color: WATER, dashed: true, draw: 1.2, at: 'आर्कटिक', sfx: 'ratchet'}, {type: 'label', text: 'Arctic Circle', center: [26, 66], at: 'सर्कल', size: 66}, {type: 'label', text: '**No sun** for weeks', center: [33, 71.5], at: 'सर्दियों', size: 92}],
    },
    {
      say: 'पर इसका बंदरगाह? पूरी सर्दी खुला रहता है।', hero: 'yet the port stays open',
      camera: [{center: [33.2, 69.03], zoom: 9.6, duration: 1.9}],
      elements: [{type: 'travel', points: [[33.04, 68.97], [33.08, 69.05], [33.36, 69.1], [33.5, 69.2], [33.6, 69.3], [33.75, 69.42]], src: 'library/cargo-ship.png', width: 250, duration: 2.2, at: 0.3}, {type: 'label', text: '**Never** freezes', center: [31.7, 69.08], at: 'पूरी', size: 104}],
    },
    {
      say: 'वजह है, अटलांटिक से आती एक गर्म धारा। वो नॉर्वे के किनारे-किनारे, यहाँ तक पहुँचती है।', hero: 'a warm river in the sea',
      camera: [{center: [4, 62.5], zoom: 4.3, duration: 2}],
      elements: [...WARM.map((points, i): Element => ({type: 'route', points, color: '#FF6B00', glow: true, arrow: true, draw: 2.6, at: 'अटलांटिक', sfx: i ? false : 'ratchet'})), {type: 'label', text: 'Warm **current**', center: [-18, 63.5], at: 'गर्म', size: 100}, flag('nor', 'no', 'नॉर्वे'), {type: 'pin', text: 'Murmansk', center: MURM, at: 'नॉर्वे', side: 'right'}],
    },
    {
      say: 'उन्नीस सौ सोलह में, पहले विश्व युद्ध के बीच, ये शहर इसीलिए बसाया गया। ताकि दोस्त देशों का सामान सर्दियों में भी आ सके।', hero: 'a city built for winter supplies',
      camera: [{center: [22, 69], zoom: 5.0, duration: 1.7}],
      elements: [{type: 'film', text: '1916', at: 'सोलह'}, {type: 'pin', text: 'Murmansk', center: MURM, at: 'शहर', side: 'right'}, {type: 'travel', points: [[3, 65.5], [12, 69.5], [21, 71.6]], src: 'library/cargo-ship.png', width: 190, duration: 3, at: 'दोस्त'}, {type: 'label', text: '**Winter** supplies', center: [-4, 73.6], at: 'सामान', size: 88}],
    },
    {
      say: 'यानी बिना बर्फ़ वाला बंदरगाह, रूस के पास पहले से है। इसीलिए कई इतिहासकार कहते हैं, कि रूस सिर्फ़ गर्म पानी के पीछे भागता है, ये एक मिथक है।', hero: 'the famous idea falls',
      elements: [{type: 'label', text: 'Ice-free port: **yes**', center: [20, 73], at: 'बिना', until: 'इसीलिए', size: 96, glow: GOOD}, {type: 'card', component: 'WarmMyth', full: true, marks: ['रूस सिर्फ़', 'मिथक'], at: 'इसीलिए'}],
    },
    {
      say: 'असली दिक़्क़त पानी की नहीं, रास्ते की है।', hero: 'not water, the way out',
      camera: [{center: [6, 65], zoom: 4.3, duration: 0.8}],
      elements: [{type: 'label', text: 'Not water. The **way out**', center: [2, 69], at: 0.3, size: 104}],
    },
    {
      say: 'मुरमान्स्क से अटलांटिक जाना हो, तो नॉर्वे, आइसलैंड और ब्रिटेन के बीच से निकलना पड़ता है। और ये तीनों नेटो में हैं।', hero: 'three NATO countries on the way',
      camera: [{center: [2, 64], zoom: 4.3, duration: 1.2}],
      elements: [{type: 'travel', points: [MURM, [33.5, 70.8], [22, 72.3], [9, 69.5], [-2, 65.5], [-9, 62.8], [-18, 58]], src: 'library/warship.png', width: 200, flip: true, duration: 4, at: 0.2, color: RED}, flag('nor', 'no', 'नॉर्वे'), flag('isl', 'is', 'आइसलैंड'), flag('gbr', 'gb', 'ब्रिटेन'), {type: 'label', text: 'All in **NATO**', center: [-17, 68.5], at: 'और ये', size: 96}],
    },
    {
      chapter: 'बर्फ़ का रास्ता', say: 'तो रूस ने अब एक और दाँव खेला है। वही बर्फ़, जो उसकी मुसीबत थी।', hero: 'the enemy becomes a plan',
      camera: [{center: [92, 74], zoom: 3.2, duration: 1.9}],
      elements: [R(0.2, '+1', 0.45), {type: 'label', text: 'A new **bet**', center: [95, 50], at: 'दाँव', size: 116}, {type: 'sticker', src: 'library/iceberg.png', center: [130, 78], width: 200, at: 'बर्फ़'}],
    },
    {
      say: 'आर्कटिक की बर्फ़ घट रही है। और रूस के उत्तर से, एशिया का एक रास्ता खुल रहा है।', hero: 'a road along the north',
      elements: [{type: 'route', points: ARCTIC, color: WATER, glow: true, arrow: true, draw: 2.6, at: 'रूस', sfx: 'ratchet'}, {type: 'label', text: 'Less summer ice', center: [95, 85], at: 'घट', until: 'एशिया', size: 84}, {type: 'label', text: 'Northern **Sea Route**', center: [95, 88], at: 'एशिया', size: 92}],
    },
    {
      say: 'मुरमान्स्क से जापान के योकोहामा तक, स्वेज़ से जाओ, तो लगभग चौबीस हज़ार किलोमीटर।', hero: 'the long way through Suez',
      camera: [{center: [72, 40], zoom: 2.85, duration: 1.8}],
      elements: [{type: 'route', points: SUEZ, color: RED, glow: true, arrow: true, draw: 2.6, at: 'योकोहामा', until: '+1', sfx: 'ratchet'}, {type: 'label', text: '**24,000** km', center: [68, 21], at: 'चौबीस', until: '+1', size: 100}],
    },
    {
      say: 'और आर्कटिक से? ग्यारह हज़ार से भी कम। आधे से भी छोटा।', hero: 'the short way over the top',
      camera: [{center: [88, 56], zoom: 2.85, duration: 1.7}],
      elements: [{type: 'route', points: ARCTIC.slice(0, -1).concat(SOUTH), color: WATER, glow: true, arrow: true, draw: 2.2, at: 0.2, sfx: 'ratchet'}, {type: 'label', text: 'under **11,000** km', center: [95, 68], at: 'ग्यारह', size: 100}],
    },
    {
      say: 'इसे खुला रखने के लिए, रूस के पास परमाणु ऊर्जा से चलने वाले आठ आइसब्रेकर हैं। ऐसे जहाज़ किसी और देश के पास नहीं हैं।', hero: 'eight ships with nuclear engines',
      camera: [{center: [72, 75], zoom: 5.0, duration: 1.8}],
      elements: [{type: 'travel', points: [[56, 74.2], [68, 76], [80, 75.6]], src: 'library/icebreaker.png', width: 330, duration: 3.4, at: 'परमाणु'}, {type: 'counter', value: 8, caption: 'nuclear icebreakers', x: 420, y: 250, at: 'आठ'}, {type: 'label', text: '**Only** Russia has them', center: [72, 71.6], at: 'किसी', size: 84}],
    },
    {say: 'सुनने में कमाल है। पर ज़रा गिनती देखिए। दो हज़ार पच्चीस में, बॉस्फ़ोरस से चालीस हज़ार जहाज़ गुज़रे। और इस पूरे आर्कटिक रास्ते को पार किया, सिर्फ़ एक सौ तीन ने।', hero: '390 dots against one', elements: [{type: 'label', text: 'But **count** the ships', center: [72, 74], at: 0.1, size: 104, until: 'दो'}, {type: 'card', component: 'ShipCount', full: true, marks: ['चालीस', 'एक सौ'], at: 'दो'}]},
    {
      say: 'बर्फ़ अब भी ख़तरनाक है, और मौसम छोटा।', hero: 'ice is still in charge',
      camera: [{center: [118, 76], zoom: 4.5, duration: 1.5}],
      elements: [{type: 'sticker', src: 'library/iceberg.png', center: [104, 77.4], width: 230, at: 0.3}, {type: 'sticker', src: 'library/iceberg.png', center: [135, 76.4], width: 230, at: 'ख़तरनाक'}, {type: 'label', text: '**Short** season', center: [119, 69], at: 'और', size: 100}],
    },
    {
      say: 'और सबसे मज़ेदार बात? इस रास्ते के आख़िर में भी, एक दरवाज़ा है। बेरिंग जलडमरूमध्य। और उसके दूसरे किनारे पर, अमेरिका।', hero: 'the last door, with America behind it',
      camera: [{at: 'इस', center: [-169, 65.6], zoom: 6.3, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'route', points: ARCTIC, color: WATER, glow: true, draw: 2.4, at: 0.3, sfx: 'ratchet'}, {type: 'label', text: 'One more **door**', center: [-169, 68.4], at: 'दरवाज़ा', size: 100}, {type: 'label', text: 'Bering Strait', center: [-169.5, 63.6], at: 'बेरिंग', size: 80}, R('बेरिंग'), flag('usa', 'us', 'किनारे'), {type: 'measure', from: [-169.66, 66.08], to: [-168.1, 65.64], text: '~85 km / ~53 mi', at: 'जलडमरूमध्य', size: 60}],
    },
    {chapter: 'अंत', say: 'तो इतने बड़े देश को, समुद्र तक पहुँचने में दिक़्क़त क्या है?', hero: 'back to the first question', camera: [{center: [84, 57], zoom: 3.0, duration: 2.2}], elements: [R(0.2, '+3', 0.55), {type: 'label', text: 'So, what is the **problem?**', center: [86, 38], at: 0.4, size: 104}]},
    {
      say: 'बाल्टिक का दरवाज़ा, डेनमार्क के पास। काला सागर का, तुर्की के पास। जापान सागर का, जापान के पास।', hero: 'three doors light up',
      elements: [flag('dnk', 'dk', 'डेनमार्क', '+2', 0.8), door([12.6, 56], 'डेनमार्क', '+2'), {type: 'label', text: '**Denmark**', center: [10, 46], at: 'डेनमार्क', size: 76}, flag('tur', 'tr', 'तुर्की', '+2', 0.8), door(BOSPH, 'तुर्की', '+2'), {type: 'label', text: '**Turkey**', center: [42, 30], at: 'तुर्की', size: 76}, flag('jpn', 'jp', 'जापान के', '+2', 0.8), door([138, 38], 'जापान के', '+2'), {type: 'label', text: '**Japan**', center: [135, 26], at: 'जापान के', size: 76}],
    },
    {
      say: 'और आर्कटिक के एक छोर पर नॉर्वे, दूसरे पर अमेरिका।', hero: 'and two more in the north',
      camera: [{center: [95, 70], zoom: 2.95, duration: 1.6}],
      elements: [flag('nor', 'no', 'नॉर्वे', '+1', 0.8), {type: 'label', text: '**Norway**', center: [4, 50], at: 'नॉर्वे', size: 76}, flag('usa', 'us', 'अमेरिका', '+1', 0.8), {type: 'label', text: '**America**', center: [-172, 73], at: 'अमेरिका', until: '+1', size: 76}],
    },
    {say: 'रूस के पास समुद्र की कमी नहीं है।', hero: 'plenty of sea', elements: [{type: 'border', area: 'rus', color: WATER, draw: 1.6, at: 0.2, sfx: 'ratchet'}, {type: 'label', text: '**Plenty** of sea', center: [98, 47], at: 'समुद्र', size: 110}]},
    {
      say: 'कमी उस दरवाज़े की है, जिसकी चाबी उसकी अपनी जेब में हो।', hero: 'back at the 700 metre door',
      camera: [{center: BOSPH, zoom: 13.2, duration: 3.2, ease: 'dive'}],
      elements: [{type: 'label', text: 'No door with **its own key**', center: [29.06, 41.093], at: 'चाबी', size: 110, until: 'video'}],
    },
  ],
};
