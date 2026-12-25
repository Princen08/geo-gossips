import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', GAS = '#FFD60A', ICE = '#A9DCF0', IN = '#FF6B00';
/** The whole sheet: opening and ending are the same view. */
const WORLD: {center: LngLat; zoom: number} = {center: [5, 52], zoom: 1.25};
const TAIWAN: LngLat = [121, 23.7];
const flag = (area: string, iso2: string, at: Element['at'], opacity = 0.8, until?: Element['until']): Element => ({type: 'flag', area, iso2, at, opacity, until, sfx: false});
/** Rounds the corners of a course; it still runs through every point. */
const round = (p: LngLat[]): LngLat[] => p.slice(0, -1).flatMap((b, i): LngLat[] => {
  const a = p[i - 1] ?? b, d = p[i + 1], e = p[i + 2] ?? d;
  return Array.from({length: 10}, (_, k) => { const t = k / 10; return [0, 1].map((x) => 0.5 * (2 * b[x] + (d[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * d[x] - e[x]) * t * t + (3 * b[x] - a[x] - 3 * d[x] + e[x]) * t ** 3)) as LngLat; });
}).concat([p[p.length - 1]]);
const trade = (points: LngLat[]): Element => ({type: 'route', points: round(points), color: KEY, glow: true, draw: 0.9, at: 0, until: 'हो', sfx: false});
const pipe = (points: LngLat[]): Element => ({type: 'route', points: round(points), color: GAS, glow: true, draw: 0.8, at: 0.1, sfx: false});

// Tokaido and Sanyo Shinkansen: Hakata, Hiroshima, Okayama, Shin-Osaka, Nagoya, Shizuoka, Tokyo
const RAIL: LngLat[] = [[130.42, 33.59], [132.475, 34.398], [133.918, 34.666], [135.5, 34.733], [136.882, 35.171], [138.389, 34.972], [139.767, 35.681]];

export const importsStop: VideoConfig = {
  id: 'imports-stop',
  title: 'If every country\'s #1 import stopped tomorrow',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.82,
  tail: 0.9,
  start: {...WORLD, pitch: 0, bearing: 0},
  areas: {
    eur: {file: 'shapes/imports-europe.geojson'}, world: {file: 'shapes/imports-world.geojson'}, twn: {country: 'TWN'}, ind: {country: 'IND'}, sau: {country: 'SAU'}, rus: {country: 'RUS'},
    usa: {country: 'USA'}, us48: {file: 'shapes/old-us-48.geojson'}, jpn: {country: 'JPN'}, chn: {country: 'CHN'},
  },
  facts: [
    'IMAGINED scenario. The ice, the instant stop, the half-empty malls and the frozen phones are jokes, not forecasts: gas and oil stocks last weeks to months, finished phones and cars keep working without new chips',
    'EU gas: 85.6 % imported in 2024 (Eurostat, Natural gas supply statistics). Gas is NOT the EU\'s biggest energy import: oil and petroleum products 67 %, natural gas 24 % of energy imports in 2024 (Eurostat, Energy in Europe 2026)',
    'Gas lines are schematic: Norway to Britain, Algeria to Italy, TurkStream, and LNG ships from the United States. Russia and Norway stay free of ice because they sell gas',
    'India: 90.6 % of the crude oil it processed was imported in 2025-26 (CII-EY study, S&P Global). Russia, Iraq and Saudi Arabia are among the largest suppliers',
    'United States: China is a seller, not a product. Its share of US goods imports was about 9 % in 2025, behind Mexico and Canada (PIIE)',
    'Japan: energy self-sufficiency 16.4 % in fiscal 2024, preliminary (METI), so over 80 % is imported. The Shinkansen runs on electricity; 68.6 % of power came from thermal plants in fiscal 2023',
    'China: its biggest import by value is integrated circuits (about 425 billion dollars in 2025), ahead of crude oil (about 295) and iron ore (about 123) (World\'s Top Exports)',
    'China makes about 28 % of world manufacturing value added, 2024 (UNIDO, World Bank, by way of the Austrian Economic Chamber). The four factories are symbols',
    'Taiwan makes about 90 % of the most advanced chips; sources say 90 to 92 % and draw the line at 5 or 10 nm. Its share of all chips is far smaller',
    'Trade routes in the first scene are schematic. Shinkansen line from the real station positions',
  ],
  beats: [
    {
      say: 'अगर कल हर देश का **नंबर-1 इम्पोर्ट** बंद हो जाए,',
      hero: 'glowing trade routes over the whole world go dark',
      elements: [
        {type: 'hook', text: '#1 import\nstops', y: 285},
        trade([[56, 26], [60, 22], [72, 18]]), trade([[-92, 28], [-78, 24], [-40, 42], [-6, 48], [3, 52]]),
        trade([[118, -20], [116, -8], [122, 10], [122, 30]]), trade([[122, 30], [106, 4], [78, 4], [50, 13], [40, 18], [33, 30], [15, 36], [-6, 36], [-10, 46], [3, 52]]), trade([[-122, 36], [-150, 42], [-179, 42]]),
        {type: 'icons', icon: 'cross', points: [[-40, 42], [78, 4], [-124, 37], [118, -6]], size: 1.2, at: 'बंद'},
      ],
    },
    {
      say: 'तो **यूरोप** जमेगा, पर असली झटका **ताइवान** देगा!',
      hero: 'Europe turns to ice, then small Taiwan lights up',
      camera: [{center: [56, 45], zoom: 2, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'fill', area: 'eur', color: ICE, texture: 'ice', opacity: 0.6, at: 'यूरोप'},
        {type: 'label', text: '**Europe** freezes', center: [38, 70], at: 0, size: 92},
        flag('twn', 'tw', 'असली', 0.95), {type: 'ring', center: TAIWAN, width: 130, height: 130, at: 'असली'},
        {type: 'callout', text: 'And **Taiwan?**', center: TAIWAN, at: 'असली', dx: -150, dy: -250, size: 88},
      ],
    },
    {
      say: 'सबसे पहले यूरोप में बाहर से आने वाली **गैस** रुकती है,',
      hero: 'the gas lines into Europe glow, then each one is cut',
      camera: [{center: [12, 50], zoom: 3.15, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        pipe([[6.97, 62.85], [2, 57], [0.1, 53.66]]), pipe([[3.3, 32.9], [9, 36], [12.6, 37.7], [16, 41], [11.3, 44.5]]), pipe([[37.3, 45], [31, 43], [28.1, 41.9], [23.3, 42.7]]), pipe([[-19, 44], [-10, 48], [-2, 50], [4, 52]]),
        {type: 'label', text: 'Gas: **86%** imported', center: [12, 69], at: 'यूरोप', size: 88},
        {type: 'icons', icon: 'cross', points: [[2, 57], [10.5, 36.8], [31, 43], [-10, 48]], size: 1.5, at: 'रुकती'},
      ],
    },
    {
      say: 'और सर्दी में पूरा कॉन्टिनेंट एक सेकंड के अंदर **बर्फ की सिल्ली** बन जाता है।',
      hero: 'the whole continent turns into a block of ice',
      elements: [
        {type: 'weather', kind: 'snow', center: [12, 50], radius: 480, at: 0},
        {type: 'fill', area: 'eur', color: ICE, texture: 'ice', opacity: 0.6, at: 'एक'},
        {type: 'label', text: 'Frozen in **1 second**', center: [12, 69], at: 'एक', size: 88},
        {type: 'sticker', src: 'library/polar-bear.png', center: [19, 50], width: 230, at: 'बर्फ'}, {type: 'sticker', src: 'library/penguin.png', center: [-3, 40.5], width: 120, at: 'सिल्ली'},
      ],
    },
    {
      say: 'अब बारी आती है **इंडिया** की। **कच्चे तेल** का इम्पोर्ट रुकते ही',
      hero: 'India in its flag, an oil tanker is stopped before the coast',
      camera: [{center: [74, 21], zoom: 3.85, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('ind', 'in', 0.5), {type: 'travel', points: [[59, 24.4], [63, 22.6], [67, 21.2]], src: 'library/oil-tanker.png', width: 250, duration: 1.5, at: 0.7, color: KEY},
        {type: 'label', text: 'Oil: **90%** imported', center: [74, 42], at: 'है', size: 88},
        {type: 'x', center: [65.8, 21.6], at: 'रुकते'},
      ],
    },
    {
      say: 'सड़कों पर सारी गाड़ियां और स्कूटर वहीं **थम** जाते हैं,',
      hero: 'a full road rolls, the fuel gauge drops, everything stops',
      camera: [{center: [68, 43], zoom: 2.5, pitch: 0, bearing: 0, duration: 1.8}],
      elements: [{type: 'card', component: 'Traffic', full: true, marks: ['थम'], at: 0, sfx: 'whoosh'}],
    },
    {
      say: 'और दूर से **सऊदी अरब** और **रूस** तेल के डिब्बे हिलाकर चिढ़ाते हैं।',
      hero: 'Saudi Arabia and Russia wave their oil drums at India',
      elements: [
        flag('ind', 'in', 0), flag('sau', 'sa', 'सऊदी', 0.85), flag('rus', 'ru', 'रूस', 0.8),
        {type: 'label', text: 'Saudi Arabia', center: [47, 1.5], at: 'सऊदी', size: 72}, {type: 'label', text: 'Russia', center: [82, 71], at: 'रूस', size: 88},
        {type: 'sticker', src: 'library/oil-drum.png', center: [59.5, 19], width: 112, at: 'सऊदी', wiggle: true}, {type: 'sticker', src: 'library/oil-drum.png', center: [82, 58], width: 150, at: 'रूस', wiggle: true},
        {type: 'sticker', src: 'library/man-sad.png', center: [88, 1], width: 118, at: 'हिलाकर'},
      ],
    },
    {
      say: '**अमेरिका** में चीन से आने वाला सामान बंद होते ही',
      hero: 'a container ship is stopped before the American coast',
      camera: [{center: [-100, 39], zoom: 3.25, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        flag('us48', 'us', 0.3), {type: 'travel', points: [[-139, 30], [-131, 31.5], [-126, 32]], src: 'library/cargo-ship.png', width: 230, duration: 1.2, at: 0.6, color: KEY},
        {type: 'label', text: 'Goods from **China**', center: [-100, 57], at: 'में', size: 88},
        {type: 'x', center: [-125, 33], at: 'बंद'},
      ],
    },
    {
      say: '**आधे** शॉपिंग मॉल्स खाली हो जाते हैं।',
      hero: 'a mall cut open: every second shop goes dark and empty',
      // Behind the drawing, and over the Atlantic: the short way across the Pacific would leave the flat sheet.
      camera: [{at: 0.4, center: [20, 36], zoom: 3.2, pitch: 0, bearing: 0, duration: 1}, {at: 0.95, center: [136.6, 36.6], zoom: 5, duration: 1.2}],
      elements: [{type: 'card', component: 'Mall', full: true, marks: [0.45, 'खाली'], at: 0, sfx: 'whoosh'}],
    },
    {
      say: 'वहीं **जापान** का फ्यूल रुकते ही उसकी **बुलेट ट्रेनें** भी अचानक ब्रेक मार देती हैं।',
      hero: 'a bullet train races along the real line and brakes before Tokyo',
      elements: [
        flag('jpn', 'jp', 0, 0.72), {type: 'route', points: RAIL, color: KEY, dashed: true, draw: 0.9, at: 'जापान', sfx: 'ratchet'},
        {type: 'label', text: 'Energy: over **80%**\nimported', center: [136.6, 45.6], at: 'फ्यूल', size: 84},
        {type: 'travel', points: RAIL.slice(0, 5), src: 'library/bullet-train.png', width: 250, duration: 1.25, at: 'उसकी', color: '#fff'},
        {type: 'icons', icon: 'stop', points: [[140.9, 33.6]], size: 1.9, at: 'ब्रेक'},
      ],
    },
    {
      say: '**चीन** का भी कच्चा तेल और आयरन ओर रुकता है,',
      hero: 'oil and iron ore land on China and are crossed out',
      camera: [{center: [104, 33], zoom: 3.05, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('chn', 'cn', 0.2), {type: 'sticker', src: 'library/oil-drum.png', center: [94, 33.5], width: 170, at: 'कच्चा'}, {type: 'sticker', src: 'library/ore.png', center: [113.5, 33], width: 240, at: 'आयरन'},
        {type: 'label', text: '**Oil** and **iron ore**', center: [104, 57], at: 'भी', size: 92},
        {type: 'icons', icon: 'cross', points: [[94, 31], [113.5, 31]], size: 2, at: 'रुकता'},
      ],
    },
    {
      say: 'तो दुनिया की **सबसे बड़ी फैक्ट्री** का धुआं अचानक **गायब** हो जाता है।',
      hero: 'the chimneys of China stop smoking',
      camera: [{center: [110, 31], zoom: 3.5, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        flag('chn', 'cn', 0, 0.6), {type: 'chimneys', points: [[119, 40], [104, 34], [118, 29], [107, 22.5]], width: 215, at: 0.2, stop: 'अचानक'},
        {type: 'label', text: '**28%** of all\nmanufacturing', center: [110, 53], at: 'सबसे', size: 88},
      ],
    },
    {
      say: 'पर **असली खेल** तब शुरू होता है',
      hero: 'the map goes dark, one small island stays lit',
      grade: 'data',
      camera: [{center: [121, 21.6], zoom: 5.7, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'light', center: TAIWAN, radius: 330, strength: 0.3, at: 0},
        {type: 'label', text: 'The **real** shock', center: [121, 27.2], at: 'असली', size: 104},
      ],
    },
    {
      say: 'जब छोटा-सा **ताइवान** अपनी माइक्रोचिप वाली केबल **खींच** लेता है।',
      hero: 'Taiwan pulls its chip cable out of the world',
      elements: [
        flag('twn', 'tw', 0.1, 0.9),
        {type: 'card', component: 'ChipCable', full: true, marks: ['खींच'], at: 'अपनी', sfx: false}, {type: 'shake', at: 'खींच'},
        {type: 'label', text: 'Taiwan: **90%**\nof top chips', center: [121, 27.2], at: 'छोटा-सा', size: 96},
      ],
    },
    {
      say: 'एक पल में अमेरिका, चीन, इंडिया, **पूरी दुनिया** के फोन, कार और इंटरनेट **फ्रीज़** हो जाते हैं!',
      hero: 'the ice covers the whole world, only Taiwan is left',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [
        ...(['usa', 'chn', 'ind'] as const).map((area, i): Element => ({type: 'fill', area, color: ICE, texture: 'ice', opacity: 0.6, at: ['अमेरिका', 'चीन', 'इंडिया'][i], until: 'video'})),
        {type: 'fill', area: 'world', color: ICE, texture: 'ice', opacity: 0.6, at: 'पूरी', edge: false}, {type: 'fill', area: 'twn', color: IN, opacity: 0.95, at: 0, sfx: false},
        {type: 'card', component: 'FrozenThings', full: true, marks: ['फोन', 'कार', 'इंटरनेट', 'फ्रीज़'], at: 'पूरी', sfx: false},
        {type: 'label', text: 'World **frozen**', center: [5, 84], at: 'पूरी', until: 'फ्रीज़', dy: -110, size: 108},
        {type: 'ring', center: TAIWAN, width: 96, height: 96, at: 'इंटरनेट'}, {type: 'label', text: 'By **one** island', center: [5, 84], at: 'फ्रीज़', dy: -110, size: 108},
      ],
    },
  ],
};
