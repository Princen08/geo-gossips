import type {LngLat, VideoConfig} from '../core/types.ts';

const CRATER: LngLat = [76.5083, 19.9767];

export const lonar: VideoConfig = {
  autoHold: true,
  id: 'lonar',
  title: 'Who drew this circle? (Lonar crater)',
  language: 'en',
  worldview: 'ind',
  accent: '#FF6B00',
  opening: 'clouds',
  tail: 1.8,
  start: {center: [76.505, 19.975], zoom: 11.6, pitch: 24, bearing: -14},
  areas: {india: {country: 'IND'}, maharashtra: {state: 'IN-MH'}},
  imagery: 'esri', // 'local' renders offline from the Sentinel-2 regions below
  regions: [
    {id: 'deccan', bbox: [73.6, 17.6, 79.4, 22.4], minZoom: 6, maxZoom: 9},
    {id: 'lonar-wide', bbox: [76.1, 19.65, 76.9, 20.3], minZoom: 9, maxZoom: 12},
    {id: 'lonar', bbox: [76.44, 19.915, 76.575, 20.035], minZoom: 12, maxZoom: 14, terrain: true},
  ],
  terrainExaggeration: 1.6,
  facts: [
    'About 1.83 km average diameter, about 150 m deep: NASA Earth Observatory, image 8654',
    'Set in Deccan basalt; early on some geologists suggested a volcanic origin: NASA Earth Observatory, Wikipedia',
    'Maskelynite (glass made by shock) is evidence of an impact: Wikipedia, Lonar Lake',
    'Lake is saline and alkaline and has no outflow: Wikipedia, Lonar Lake',
    'Age is disputed (about 50,000 or about 570,000 years), so the script gives none',
  ],
  beats: [
    {
      say: 'Nobody **drew** this circle. [pause 0.3s] So what did?',
      hero: 'the crater, seen through parting clouds',
      camera: [{center: CRATER, zoom: 13.7, pitch: 30, bearing: 0, duration: 2.4, ease: 'snap'}],
      elements: [{type: 'hook', text: 'What made\nthis circle?', y: 350}, {type: 'circle', center: CRATER, km: 0.95, at: 'circle', draw: 1}],
    },
    {
      say: 'For years, some geologists blamed a **volcano**. [pause 0.2s]',
      hero: 'the crater rim',
      camera: [{zoom: 13.8, pitch: 42, bearing: 28, duration: 1.3}],
      elements: [{type: 'radar', center: CRATER, at: 'geologists'}, {type: 'callout', text: '**Volcano?**', sub: 'suspect number 1', center: CRATER, at: 'volcano', sfx: 'thud', dx: 40, dy: -350}],
    },
    {
      say: 'Pull back. We are in **India**, in the state of **Maharashtra**.',
      hero: 'India in its flag, then the state',
      camera: [{center: [80, 22.5], zoom: 4.05, pitch: 8, bearing: 0, duration: 1.7}, {at: 'in the state', center: [77, 19.4], zoom: 5.6, pitch: 20, bearing: -6, duration: 1.25}],
      elements: [
        {type: 'border', area: 'india', at: 0.8, until: 'video', draw: 1.2},
        {type: 'flag', area: 'india', iso2: 'in', at: 'India', until: 'Maharashtra'},
        {type: 'groundLabel', text: 'India', center: [77.6, 28.4], widthKm: 1200, at: 'India', until: 'in the state'},
        {type: 'groundLabel', text: 'Arabian Sea', kind: 'water', center: [66.6, 15.5], widthKm: 1050, at: 1, until: 'in the state', quiet: true},
        {type: 'groundLabel', text: 'Bay of Bengal', kind: 'water', center: [88.3, 14.5], widthKm: 1100, at: 1, until: 'in the state', quiet: true},
        {type: 'groundLabel', text: 'Maharashtra', center: [76, 19.4], widthKm: 560, at: 'Maharashtra'},
        {type: 'fill', area: 'maharashtra', at: 'Maharashtra', opacity: 0.3},
        {type: 'border', area: 'maharashtra', color: '#FF6B00', at: 'Maharashtra', draw: 0.8},
      ],
    },
    {
      say: 'All of this land is the **Deccan Traps**: layer upon layer of ancient **lava**.',
      hero: 'the lava plateau',
      camera: [{center: [76.4, 19.6], zoom: 6.5, pitch: 34, bearing: 12, duration: 1.3}, {at: 'layer', center: [76.4, 19.4], zoom: 7.2, pitch: 38, bearing: 0, duration: 1.25}],
      elements: [
        {type: 'groundLabel', text: 'Deccan Traps', kind: 'mountain', center: [76.3, 18.3], widthKm: 480, curve: 24, at: 'Deccan'},
        {type: 'groundLabel', text: 'Arabian Sea', kind: 'water', center: [71.4, 17.4], widthKm: 330, rotate: 62, at: 0.6, quiet: true},
        {type: 'callout', text: 'Lonar', center: CRATER, at: 'layer', dy: -230},
      ],
    },
    {
      say: 'So a volcano made sense. [pause 0.2s] Until scientists found **glass** that only a violent **shock** can make.',
      hero: 'the suspect gets crossed out',
      grade: 'data',
      camera: [{center: CRATER, zoom: 9.6, pitch: 25, bearing: 0, duration: 1.2}, {at: 'Until', zoom: 11, bearing: -10, duration: 1.25}],
      elements: [
        {type: 'radar', center: CRATER, color: '#00E5FF', at: 'volcano'},
        {type: 'pin', text: 'Lonar', center: CRATER, color: '#FFD60A', at: 'volcano', until: 'glass'},
        {type: 'label', text: '**Shock** glass', sub: 'called maskelynite', center: CRATER, at: 'glass', sfx: 'glass-shatter', dx: 0, dy: -260, size: 92},
        {type: 'x', center: CRATER, at: 'make'},
      ],
    },
    {
      say: 'A rock from **space** had punched straight into the lava. [pause 0.8s]',
      hero: 'cross-section of the impact',
      camera: [{center: [76.5083, 19.985], zoom: 13.4, pitch: 10, bearing: -20, duration: 1.25}],
      elements: [{type: 'card', component: 'CraterProfile', title: 'Side view (not to scale)', at: 'rock', y: 640}, {type: 'shake', at: 1.05}],
    },
    {
      say: 'The impact left a hole **1.8 kilometres** wide, and about **150 metres** deep.',
      hero: 'the measured crater',
      camera: [{center: CRATER, zoom: 13.9, pitch: 6, bearing: 0, duration: 1.15}, {at: 'and about', zoom: 14.4, pitch: 20, bearing: 10, duration: 1.15}],
      elements: [
        {type: 'measure', from: [76.4997, 19.9767], to: [76.5169, 19.9767], at: 'hole', until: 'and about', text: '1.8 km / 1.1 mi'},
        {type: 'counter', value: 150, suffix: ' m', caption: '(490 ft) **deep**', at: '150', center: CRATER, dx: 0, dy: -400},
      ],
    },
    {
      say: 'Rain flows in. But no river carries it **out**.',
      hero: 'the closed basin',
      camera: [{zoom: 14.2, pitch: 44, bearing: 40, duration: 1.2}, {at: 'But', zoom: 13.7, bearing: 52, duration: 1.15}],
      elements: [
        {type: 'route', points: [[76.5185, 19.987], [76.5115, 19.9795]], arrow: true, color: '#00E5FF', at: 'Rain', sfx: 'water'},
        {type: 'route', points: [[76.4975, 19.985], [76.505, 19.9795]], arrow: true, color: '#00E5FF', at: 'flows', sfx: 'water'},
        {type: 'route', points: [[76.5085, 19.964], [76.5083, 19.9725]], arrow: true, color: '#00E5FF', at: 'in', sfx: 'water'},
        {type: 'label', text: '**No** way out', center: CRATER, at: 'But', dx: 0, dy: -330, size: 92},
      ],
    },
    {
      say: 'So minerals keep building up, and today the water in this lake is both **salty** and **alkaline**.',
      hero: 'the lake',
      camera: [{zoom: 14.3, pitch: 35, bearing: 62, duration: 1.25}, {at: 'and today', zoom: 13.9, pitch: 42, bearing: 76, duration: 1.25}],
      elements: [{type: 'circle', center: CRATER, km: 0.62, color: '#32D74B', at: 'minerals', draw: 1.6}, {type: 'label', text: '**Salty**', center: CRATER, at: 'salty', sfx: 'water', dx: 0, dy: -420, size: 92}, {type: 'label', text: 'and **alkaline**', center: CRATER, at: 'alkaline', sfx: 'water', dx: 0, dy: -300, size: 92}],
    },
    {
      say: 'So who drew the circle? [pause 0.3s] Not people. Not a volcano. [pause 0.2s] A **meteorite**.',
      hero: 'final pull-back from the crater to India',
      camera: [{zoom: 13.5, pitch: 25, bearing: 80, duration: 1.3}, {at: 'Not a', center: [79, 20.5], zoom: 3.4, pitch: 0, bearing: 0, duration: 1.9}],
      elements: [
        {type: 'circle', center: CRATER, km: 0.95, at: 'circle', draw: 0.8},
        {type: 'callout', text: 'Lonar Crater', center: CRATER, at: 'meteorite', sfx: 'reveal', dx: 60, dy: -330, size: 92},
        {type: 'flag', area: 'india', iso2: 'in', at: 'meteorite', opacity: 0.5},
      ],
    },
  ],
};
