import type {AreaRef, Element, LngLat, VideoConfig} from '../core/types.ts';
import spots from './same-ending.layout.json' with {type: 'json'};

const LAND = '#FF6B00', STAN = '#32D74B', UNITED = '#1E6BFF', IA = '#FFD60A';
type Piece = Extract<Element, {type: 'join'}>['pieces'][number];
const ISO: Record<string, string> = {isl: 'is', irl: 'ie', fin: 'fi', pol: 'pl', che: 'ch', tha: 'th', nzl: 'nz', kaz: 'kz', uzb: 'uz', afg: 'af', pak: 'pk', kgz: 'kg', tjk: 'tj', tkm: 'tm', usa: 'us', usx: 'us', gbr: 'gb', are: 'ae', gin: 'gn', gnb: 'gw', gnq: 'gq', png: 'pg', ind: 'in', rus: 'ru', aus: 'au', idn: 'id', nga: 'ng'};
const piece = (area: string, at: Piece['at'], more: Partial<Piece> = {}): Piece => ({area, iso2: ISO[area], at, ...(['idn', 'png', 'gnq', 'nzl', 'rus'].includes(area) ? {whole: true} : {}), ...(['irl', 'gin', 'nga', 'pol', 'rus', 'tha', 'idn'].includes(area) ? {stripes: true} : {}), ...more});
/** The place where the true-size copy touches its team (scripts/shapes/same-ending.py). */
const to = (area: string) => ({to: (spots as unknown as Record<string, LngLat>)[area]});
const name = (text: string, center: LngLat, at: Element['at'], more: {dx?: number; dy?: number; until?: string; size?: number} = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size: 60, ...more});
const LANDS = ['isl', 'irl', 'fin', 'pol', 'che', 'tha', 'nzl'];

export const sameEnding: VideoConfig = {
  id: 'same-ending',
  title: 'If countries with the same name ending united',
  language: 'hi',
  worldview: 'ind',
  accent: LAND,
  imagery: 'esri',
  brightness: 0.8,
  captions: false,
  sway: 0.5,
  tail: 1.2,
  start: {center: [13, 68], zoom: 1.3, pitch: 0, bearing: 0},
  areas: Object.fromEntries(Object.keys(ISO).map((k): [string, AreaRef] => [k, {file: `shapes/same-${k}.geojson`}])),
  facts: [
    'IMAGINED unions. Flying pieces are true-size copies of the real outlines (Natural Earth, Indian viewpoint)',
    'Land team as spoken: 7 countries. GDP together 4.23 trillion US dollars (IMF 2026: Switzerland 1.136, Poland 1.133, Ireland 0.710, Thailand 0.599, Finland 0.339, New Zealand 0.273, Iceland 0.043): Wikipedia, GDP (nominal)',
    'There are 7 countries whose name ends in -stan. The voice names 4, the picture adds Kyrgyzstan, Tajikistan and Turkmenistan. Area together 5.54 million km2: Wikipedia, countries by area',
    'USA 32.64 + UK 4.27 + UAE 0.66 = 37.57 trillion US dollars, IMF 2026; China 21.5: Wikipedia, GDP (nominal). Mexico (United Mexican States) and Tanzania (United Republic) carry the word only in their long official names',
    'Four countries carry the name Guinea: Guinea, Guinea-Bissau, Equatorial Guinea (Africa) and Papua New Guinea (Oceania), so TWO continents',
    'India 3.29 + Russia 17.10 + Australia 7.74 + Indonesia 1.90 + Nigeria 0.92 = 30.96 million km2, 1.8 times Russia, the largest country today: Wikipedia, countries by area. Many more names end in -ia (Algeria, Ethiopia, Colombia...); only the five that are spoken are counted. "Powerful" is an opinion',
    'Flag of Afghanistan: the tricolour used at the United Nations',
  ],
  beats: [
    {
      say: 'अगर एक जैसे नाम के एंडिंग वाले सारे देश जुड़ जाएं,',
      hero: 'flags light up all over the world',
      camera: [{center: [13, 68], zoom: 1.36, duration: 0.7}],
      elements: [
        {type: 'join', sfx: false, pieces: [...LANDS, 'kaz', 'uzb', 'afg', 'pak', 'usa', 'usx', 'gbr', 'are', 'ind', 'rus', 'aus', 'idn', 'nga'].map((a, i) => piece(a, -0.6 + i * 0.1))},
        {type: 'hook', text: 'Same ending,\none country?', y: 330},
      ],
    },
    {
      say: 'तो **लैंड** टीम पूरी दुनिया में फैल जाएगी!',
      hero: 'only the seven -lands glow, from Iceland to New Zealand',
      grade: 'data',
      elements: [
        {type: 'join', sfx: false, color: LAND, go: 'लैंड', pieces: LANDS.map((a) => piece(a, -1))},
        {type: 'label', text: 'Team **-land**', center: [13, 78], at: 'लैंड', dy: -270, size: 104},
      ],
    },
    {
      say: 'सबसे पहले आइसलैंड, आयरलैंड, फिनलैंड, पोलैंड, स्विट्जरलैंड, थाईलैंड और न्यूज़ीलैंड जुड़कर एक सुपर-रिच **लैंड एम्पायर** बना लेते हैं।',
      hero: 'seven flags, then all seven fly together in the Indian Ocean',
      camera: [{center: [4, 57.5], zoom: 3.2, duration: 1.4}, {at: 4.15, center: [78, 22], zoom: 1.85, duration: 1.1}, {at: 'जुड़कर', center: [74.5, -24], zoom: 4.55, duration: 1.4, ease: 'dive'}],
      elements: [
        {type: 'join', color: LAND, go: 'जुड़कर', duration: 1.3, pieces: [piece('isl', 'आइसलैंड', to('isl')), piece('irl', 'आयरलैंड', to('irl')), piece('fin', 'फिनलैंड', to('fin')), piece('pol', 'पोलैंड', to('pol')), piece('che', 'स्विट्जरलैंड', to('che')), piece('tha', 'थाईलैंड', to('tha')), piece('nzl', 'न्यूज़ीलैंड', to('nzl'))]},
        name('Ice**land**', [-18, 67], 'आइसलैंड', {dy: -50, until: 'पोलैंड'}), name('Ire**land**', [-8, 51], 'आयरलैंड', {dy: 50, dx: -20, until: 'स्विट्जरलैंड'}), name('Fin**land**', [26, 70], 'फिनलैंड', {dy: -40, dx: -10, until: 'थाईलैंड'}),
        name('Po**land**', [20, 54.8], 'पोलैंड', {dy: -30, dx: 60, until: 'थाईलैंड'}), name('Switzer**land**', [8.2, 45.5], 'स्विट्जरलैंड', {dy: 50, until: 'थाईलैंड'}),
        name('Thai**land**', [101, 15], 'थाईलैंड', {dy: -110, until: 'एक'}), name('New Zea**land**', [172, -41], 'न्यूज़ीलैंड', {dy: 100, dx: -170, until: 'एक'}),
        {type: 'label', text: '**-land** Empire', sub: '$4.2 trillion', center: [74.5, -14], at: 'लैंड', dy: -70, size: 100},
      ],
    },
    {
      say: 'इधर एशिया में कज़ाकिस्तान, उज़्बेकिस्तान, अफ़गानिस्तान और पाकिस्तान मिलकर एक विशाल **मेगा-स्तान** तैयार करते हैं।',
      hero: 'the -stans are neighbours already: one glow closes round them',
      camera: [{center: [67, 41.5], zoom: 3.45, duration: 1.5}],
      elements: [
        {type: 'join', color: STAN, go: 'विशाल', pieces: [piece('kaz', 'कज़ाकिस्तान'), piece('uzb', 'उज़्बेकिस्तान'), piece('afg', 'अफ़गानिस्तान'), piece('pak', 'पाकिस्तान'), piece('kgz', 'मिलकर'), piece('tjk', 'मिलकर'), piece('tkm', 'मिलकर')]},
        name('Kazakh**stan**', [67, 55], 'कज़ाकिस्तान', {dy: -40, until: 'पाकिस्तान'}), name('Uzbeki**stan**', [55, 41.5], 'उज़्बेकिस्तान', {dx: -110, until: 'मिलकर', size: 50}), name('Afghani**stan**', [57, 33], 'अफ़गानिस्तान', {dx: -110, until: 'विशाल', size: 50}),
        name('Paki**stan**', [71, 23], 'पाकिस्तान', {dy: 30, until: 'विशाल'}),
        {type: 'label', text: '**Mega-stan**', sub: 'all 7 stans', center: [67, 56], at: 'विशाल', dy: -90, size: 110},
      ],
    },
    {
      say: 'उधर नाम में **यूनाइटेड** होने की वजह से अमेरिका, यूके और यूएई',
      hero: 'three flags on three continents, one word',
      camera: [{center: [-32, 47], zoom: 1.88, duration: 1.5}],
      elements: [
        {type: 'join', color: UNITED, until: '+1', pieces: [piece('usa', 'अमेरिका'), piece('usx', 'अमेरिका'), piece('gbr', 'यूके', {to: [-70.6, 36.3]}), piece('are', 'यूएई', {to: [-76.6, 30.6]})], go: 5.25},
        {type: 'label', text: '**United**...', center: [-32, 47], at: 'यूनाइटेड', until: 'अमेरिका', dy: -330, size: 120},
        name('**United** States', [-98, 40], 'अमेरिका', {dy: 130, dx: 130}), name('**United** Kingdom', [-3, 58], 'यूके', {dy: -90, dx: 20}), name('**United** Arab Emirates', [54, 24], 'यूएई', {dy: 85, dx: -170, size: 56}), {type: 'radar', center: [54, 24], color: '#FFD60A', at: 'यूएई'},
      ],
    },
    {
      say: 'एक साथ मिलकर दुनिया का सबसे अमीर क्लब खोल लेते हैं।',
      hero: 'the UK and the UAE land on the American coast',
      camera: [{at: 'साथ', center: [-93, 38], zoom: 3.12, duration: 1.5}],
      elements: [
        {type: 'counter', value: 37.6, decimals: 1, prefix: '$', suffix: ' trillion', caption: 'economy per year', at: 'दुनिया', y: 380},
        {type: 'label', text: 'Richest **club**', center: [-93, 25], at: 'अमीर', dy: 90, size: 92},
      ],
    },
    {
      say: 'बीच में **गिनी** नाम के चार देश,',
      hero: 'three Guineas in Africa',
      camera: [{center: [-2.5, 6.5], zoom: 4.0, duration: 1.1}],
      elements: [
        {type: 'join', until: '+1', pieces: [piece('gin', 'में'), piece('gnb', 'गिनी'), piece('gnq', 'नाम'), piece('png', 'नाम')]},
        name('**Guinea**', [-10.5, 13], 'में', {dy: -40, dx: 40}), name('**Guinea**-Bissau', [-15, 9.5], 'गिनी', {dy: 90, dx: 90}), name('Equatorial\n**Guinea**', [10, 0], 'नाम', {dy: 110, dx: -60}),
      ],
    },
    {
      say: 'जो अलग-अलग महाद्वीपों में फैले हैं,',
      hero: 'the fourth Guinea, half a world away',
      camera: [{center: [66, 5], zoom: 1.75, duration: 1.1}],
      elements: [
        {type: 'callout', text: '3 in **Africa**', center: [-8, 9], at: 'अलग-अलग', dx: 130, dy: -230, size: 76}, {type: 'callout', text: '1 in **Oceania**', center: [144, -6], at: 'महाद्वीपों', dx: -110, dy: -230, size: 76},
      ],
    },
    {
      say: 'बस कन्फ्यूज़ रहते हैं कि आखिर बॉस कौन है!',
      hero: 'four puzzled flags',
      elements: [
        {type: 'blur', at: 0},
        {type: 'flagBuddy', iso2: 'gn', mood: 'shocked', at: 0.1, x: 285, y: 640, width: 250}, {type: 'flagBuddy', iso2: 'gw', mood: 'angry', at: 0.25, x: 715, y: 640, width: 250},
        {type: 'flagBuddy', iso2: 'gq', mood: 'angry', at: 0.4, x: 285, y: 1010, width: 250}, {type: 'flagBuddy', iso2: 'pg', mood: 'shocked', at: 0.55, x: 715, y: 1010, width: 250},
        {type: 'hook', text: 'Who is\nthe boss?', at: 'रहते', y: 330},
      ],
    },
    {
      say: 'और आखिर में असली गेम पलटती है **इया** टीम।',
      hero: 'the map goes dark for the last team',
      grade: 'data',
      camera: [{center: [90, 48], zoom: 1.6, duration: 1.2}],
      elements: [
        {type: 'label', text: 'One team **left**', center: [90, 78], at: 'और', until: 'पलटती', dy: -90, size: 92},
        {type: 'label', text: 'Team **-ia**', center: [90, 78], at: 'पलटती', dy: -90, size: 116},
      ],
    },
    {
      say: 'इंडिया, रशिया, ऑस्ट्रेलिया, इंडोनेशिया और नाइजीरिया एक साथ जुड़ते हैं,',
      hero: 'five flags, five names, then they move',
      grade: 'data',
      camera: [{at: 'एक', center: [86, 13], zoom: 2.5, duration: 1.7}],
      elements: [
        {type: 'join', until: 'video', color: IA, go: 'एक', duration: 1.5, pieces: [piece('ind', 'इंडिया', to('ind')), piece('rus', 'रशिया', to('rus')), piece('aus', 'ऑस्ट्रेलिया', to('aus')), piece('idn', 'इंडोनेशिया', to('idn')), piece('nga', 'नाइजीरिया', to('nga'))]},
        name('Ind**ia**', [79, 8], 'इंडिया', {dy: 60, until: 'इंडोनेशिया'}), name('Russ**ia**', [100, 74], 'रशिया', {dy: -70, size: 70, until: 'और'}), name('Austral**ia**', [134, -40], 'ऑस्ट्रेलिया', {dy: 40, dx: -20, until: 'एक'}),
        name('Indones**ia**', [118, 8], 'इंडोनेशिया', {dy: -40, dx: 20, until: 'एक'}), name('Niger**ia**', [9, 2], 'नाइजीरिया', {dy: 60, dx: 40, until: 'जुड़ते'}),
      ],
    },
    {
      say: 'और एक झटके में दुनिया का **सबसे बड़ा** और पावरफुल एम्पायर बन जाते हैं!',
      hero: 'one supercontinent of five flags',
      camera: [{at: 'पावरफुल', center: [86, 13], zoom: 2.36, duration: 1.8}],
      grade: 'data',
      elements: [
        {type: 'shake', at: 'सबसे'},
        {type: 'counter', value: 31, suffix: ' million km²', caption: '1.8× Russia', at: 'एक', until: 'video', y: 380},
        {type: 'label', text: 'The **-ia** Empire', center: [86, -27], at: 'सबसे', until: 'video', dy: 70, size: 104},
      ],
    },
  ],
};
