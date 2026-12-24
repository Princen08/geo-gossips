import type {LngLat, VideoConfig} from '../core/types.ts';

const RED = '#E62E2D', LAND = '#FF6B00', WATER = '#00E5FF', GREEN = '#32D74B', KEY = '#FFD60A';
const ISLAND: LngLat = [94.25, 27.0], FOREST: LngLat = [94.16, 26.85], BANK: LngLat = [94.305, 26.928];
/** 1950 Assam-Tibet earthquake. */
const EPICENTRE: LngLat = [96.45, 28.36];
/** Middle of today's Brahmaputra channel, traced on Landsat 8, 16 Dec 2021. */
const RIVER: LngLat[] = [[94.66, 27.28], [94.609, 27.252], [94.559, 27.142], [94.508, 27.112], [94.458, 27.012], [94.407, 26.977], [94.357, 26.965], [94.306, 26.92], [94.256, 26.875], [94.205, 26.868], [94.155, 26.878], [94.104, 26.872], [94.054, 26.87], [94.003, 26.866], [93.953, 26.876]];
/** The old northern branch, simplified along the island's north edge. */
const NORTH: LngLat[] = [[94.559, 27.17], [94.462, 27.125], [94.423, 27.112], [94.346, 27.096], [94.269, 27.1], [94.231, 27.07], [94.192, 27.045], [94.154, 27.004], [94.115, 26.976], [94.038, 26.975], [93.99, 26.945], [93.945, 26.9]];

export const majuli: VideoConfig = {
  autoHold: true,
  id: 'majuli',
  title: 'Majuli: the island a river is eating',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  tail: 1.2,
  start: {center: [94.25, 26.93], zoom: 9.3, pitch: 0, bearing: -5},
  areas: {
    india: {country: 'IND'}, assam: {state: 'IN-AS'},
    island: {file: 'shapes/majuli-2021.geojson'}, lost: {file: 'shapes/majuli-lost-bank.geojson'}, forest: {file: 'shapes/molai-forest.geojson'},
    mumbai: {file: 'shapes/mumbai.geojson'}, mumbai2: {file: 'shapes/mumbai.geojson'},
  },
  facts: [
    '1,246 km2 in 1951 and 487 km2 in 2024: EGU25-815 (one study). DISPUTED: Guinness World Records gives about 880 km2 today, which would be a loss of about a third. Own check on a 2021 Landsat photo: main island about 475 km2',
    'Mumbai (city and suburban districts): 603 km2, so 1,246 km2 is 2.07 times as big: Deccan Herald; outline Census 2011, DataMeet',
    'The flood of 1750 appears to have sent part of the Brahmaputra into the southern channel, leaving Majuli between two branches: Wikipedia, Majuli. The old northern branch is drawn simplified',
    'Red land on the south-east bank: land on 19 Dec 1987 (Landsat 5), river or sand on 16 Dec 2021 (Landsat 8), about 1.7 km2 in this one strip, about 10 km2 around the main island: own comparison of USGS images',
    'Sandy soil: Majuli district website',
    'Earthquake of 15 August 1950, epicentre 28.36 N 96.45 E: Wikipedia. That it raised the river bed and sped up erosion is the view of some experts: Al Jazeera; focusongeography.org',
    '9,566 families homeless since 1969, government records: Deccan Herald',
    'Jadav Payeng, Molai forest, about 550 hectares on a sandbar at 26.850 N 94.152 E: Wikipedia. Tree cover on ESA WorldCover 2021: about 610 hectares',
  ],
  beats: [
    {
      say: 'भारत के इस टापू को, एक नदी **खा रही** है।',
      hero: 'the island lights up, then the river around it glows',
      camera: [{center: [94.25, 26.93], zoom: 9.85, pitch: 0, bearing: 0, duration: 1.5, ease: 'snap'}],
      elements: [
        {type: 'hook', text: 'A river is\neating this island', y: 330},
        {type: 'fill', area: 'island', color: LAND, opacity: 0.5, at: 0, flash: false, sfx: false}, {type: 'border', area: 'island', color: '#FFFFFF', at: 0, draw: 0.6, sfx: false},
        {type: 'route', points: RIVER, color: WATER, glow: true, at: 'नदी', draw: 0.9},
      ],
    },
    {
      say: 'ये है **माजुली**। असम में, ब्रह्मपुत्र के बीच।',
      hero: 'India in its flag, Majuli in the far north-east',
      camera: [{center: [87.5, 23.4], zoom: 4.35, pitch: 0, bearing: 2, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'india', iso2: 'in', at: 0.85},
        {type: 'callout', text: '**Majuli**', sub: 'Assam', center: ISLAND, at: 'माजुली', dx: -230, dy: -330, size: 92},
        {type: 'border', area: 'assam', color: KEY, at: 'असम', draw: 0.8},
      ],
    },
    {
      say: 'उन्नीस सौ इक्यावन में, ये मुंबई से **दोगुना** बड़ा था।',
      hero: 'two true-size Mumbais land on the island',
      camera: [{center: [94.25, 26.92], zoom: 9.5, pitch: 0, bearing: 0, duration: 1.5, ease: 'dive'}],
      elements: [
        {type: 'year', text: '1951', at: 'उन्नीस', until: 'बड़ा'},
        {type: 'fill', area: 'island', color: LAND, opacity: 0.5, at: 0, flash: false, sfx: false},
        {type: 'lift', area: 'mumbai', to: [94.13, 26.93], color: WATER, at: 'मुंबई', duration: 0.8}, {type: 'lift', area: 'mumbai2', to: [94.37, 26.93], color: WATER, at: 'दोगुना', duration: 0.8},
        {type: 'label', text: '**2×** Mumbai', center: [94.25, 26.93], at: 'दोगुना', dy: 300, size: 92},
      ],
    },
    {
      say: 'आज? एक स्टडी कहती है, आधे से ज़्यादा ज़मीन **ग़ायब**।',
      hero: 'the two Mumbais are gone, only the small island is left',
      camera: [{center: [94.25, 26.95], zoom: 9.85, pitch: 12, bearing: 4, duration: 1.4}],
      elements: [
        {type: 'fill', area: 'island', color: LAND, opacity: 0.6, at: 0, flash: false, sfx: false}, {type: 'border', area: 'island', color: '#FFFFFF', at: 0, draw: 0.6},
        {type: 'counter', from: 1246, value: 487, suffix: ' km²', caption: 'one study, 1951 to 2024', at: 'स्टडी', y: 370},
        {type: 'label', text: 'More than **half** gone', center: [94.25, 26.8], at: 'आधे', dy: 60, size: 80}, {type: 'shake', at: 'ग़ायब', strength: 0.6},
      ],
    },
    {
      say: 'लेकिन, इसे **बनाया** भी इसी नदी ने था।',
      hero: 'the glowing river, seen low across the land',
      camera: [{center: [94.22, 26.93], zoom: 9.75, pitch: 42, bearing: -18, duration: 1.4}],
      elements: [
        {type: 'route', points: RIVER, color: WATER, glow: true, at: 0, draw: 1.2},
        {type: 'label', text: 'The river **made** it', center: [94.25, 27.02], at: 'बनाया', dy: -160, size: 88},
      ],
    },
    {
      say: 'माना जाता है, सत्रह सौ पचास की बाढ़ में नदी ने **रास्ता** बदला, और बीच में घिर गई माजुली।',
      hero: 'the river leaves its old bed and closes the island in',
      camera: [{center: [94.26, 26.98], zoom: 9.8, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'year', text: '1750', at: 'सत्रह', until: 'रास्ता'},
        {type: 'route', points: NORTH, color: WATER, dashed: true, at: 0, draw: 1.2}, {type: 'label', text: 'Old river', center: [94.3, 27.1], at: 'सत्रह', until: 'बदला', dy: -90, size: 66},
        {type: 'route', points: RIVER, color: WATER, glow: true, at: 'रास्ता', draw: 1.3}, {type: 'label', text: '**New** course', center: [94.25, 26.875], at: 'बदला', dy: 110, size: 74},
        {type: 'fill', area: 'island', color: LAND, opacity: 0.55, at: 'घिर'},
      ],
    },
    {
      say: 'तो अब नदी इसे **काट** क्यों रही है?',
      hero: 'a real strip of bank that is water today',
      camera: [{center: [94.305, 26.92], zoom: 12.3, pitch: 0, bearing: 0, duration: 1.7, ease: 'dive'}],
      elements: [
        {type: 'fill', area: 'lost', color: RED, opacity: 0.5, at: 'काट'}, {type: 'border', area: 'lost', color: RED, at: 'काट', draw: 0.7, sfx: false},
        {type: 'label', text: '**Land** in 1987', center: BANK, at: 'काट', dy: -260, size: 84},
      ],
    },
    {
      say: 'क्योंकि ये ज़मीन, **रेत और मिट्टी** की है।',
      hero: 'bare sand along the bank',
      camera: [{center: [94.17, 26.905], zoom: 12.9, pitch: 35, bearing: 20, duration: 1.4}],
      elements: [{type: 'label', text: '**Sand** and silt', center: [94.17, 26.905], at: 'रेत', dy: -230, size: 96}],
    },
    {
      say: 'कई जानकार मानते हैं, उन्नीस सौ पचास के **भूकंप** से नदी का तल उठा, और कटाव बढ़ा।',
      hero: 'shock rings run from the epicentre to Majuli',
      camera: [{center: [95.3, 27.5], zoom: 7.35, pitch: 0, bearing: -4, duration: 1.5}],
      elements: [
        {type: 'year', text: '1950', at: 'उन्नीस', until: 'नदी'},
        {type: 'quake', points: [EPICENTRE], km: 330, at: 'भूकंप'}, {type: 'label', text: '**Earthquake**', center: EPICENTRE, at: 'भूकंप', dx: -60, dy: 190, size: 74},
        {type: 'fill', area: 'island', color: LAND, opacity: 0.65, at: 0, flash: false, sfx: false},
        {type: 'label', text: 'River bed **rises**', sub: 'one theory', center: [94.4, 26.88], at: 'तल', dx: 70, dy: 170, size: 74}, {type: 'radar', center: ISLAND, color: RED, at: 'कटाव'},
      ],
    },
    {
      say: 'नौ हज़ार से ज़्यादा परिवार **बेघर** हुए।',
      hero: 'ten huts turn red, each about a thousand families',
      elements: [
        {type: 'board', slide: 'right'},
        {type: 'crowd', count: 10, text: '**9,566** families', srcs: ['library/hut.png'], marked: 10, mark: 'परिवार', cols: 4, at: 0.2},
      ],
    },
    {
      say: 'मगर इसी नदी की रेत पर, **जादव पायेंग** ने पेड़ लगाए।',
      hero: 'trees drop onto a bare sandbar in the river',
      camera: [{center: [94.16, 26.853], zoom: 12.0, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'label', text: '**Jadav Payeng**', center: FOREST, at: 'जादव', dy: -380, size: 88},
        {type: 'gather', center: FOREST, count: 9, src: 'library/jungle-tree.png', at: 'पेड़'},
      ],
    },
    {
      say: 'आज वहाँ, साढ़े पाँच सौ हेक्टेयर का **जंगल** है।',
      hero: 'the real forest glows green on its sandbar',
      camera: [{center: [94.16, 26.85], zoom: 12.5, pitch: 38, bearing: 14, duration: 1.4}],
      elements: [
        {type: 'fill', area: 'forest', color: GREEN, opacity: 0.22, at: 'वहाँ'}, {type: 'border', area: 'forest', color: GREEN, at: 'वहाँ', draw: 0.9, sfx: false},
        {type: 'label', text: '**550** hectares', center: FOREST, at: 'साढ़े', dy: -330, size: 98},
      ],
    },
    {
      say: 'नदी ज़मीन छीनती रही, एक आदमी जंगल **उगाता** रहा।',
      hero: 'the lost red bank and the green forest in one picture',
      camera: [{center: [94.235, 26.885], zoom: 11.25, pitch: 0, bearing: 0, duration: 1.8}],
      elements: [
        {type: 'fill', area: 'lost', color: RED, opacity: 0.6, at: 'छीनती', until: 'video'}, {type: 'label', text: 'The river takes', center: BANK, at: 'छीनती', until: 'video', dy: -190, dx: -90, size: 72},
        {type: 'fill', area: 'forest', color: GREEN, opacity: 0.45, at: 0, until: 'video', flash: false, sfx: false}, {type: 'label', text: 'One man **grows**', center: FOREST, at: 'जंगल', until: 'video', dy: 190, dx: 170, size: 80},
        {type: 'radar', center: FOREST, color: GREEN, at: 'उगाता', until: 'video'},
      ],
    },
  ],
};
