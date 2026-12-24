import type {LngLat, VideoConfig} from '../core/types.ts';

// The real shoreline of the finished polder (OpenStreetMap), 10.07 km
const DIKE: LngLat[] = [[104.0536, 1.4338], [104.0468, 1.435], [104.0459, 1.4359], [104.0443, 1.439], [104.0427, 1.4402], [104.0401, 1.4408], [104.0377, 1.4407], [104.0254, 1.4374], [104.0228, 1.4363], [104.0169, 1.4313], [104.0158, 1.4296], [104.0146, 1.4292], [104.0112, 1.4261], [104.0097, 1.424], [104.009, 1.4204], [104.012, 1.4108], [104.0129, 1.4096], [104.0148, 1.4088], [104.0232, 1.4086], [104.0248, 1.4094], [104.0267, 1.4117], [104.0286, 1.4122], [104.0303, 1.4118], [104.0293, 1.4103], [104.0292, 1.4095]];
// Through the Riau Strait
const SAND: LngLat[] = [[104.95, 0.4], [104.5, 0.68], [104.34, 0.83], [104.24, 0.98], [104.21, 1.1], [104.13, 1.2], [103.95, 1.22]];
const ISLAND: {center: LngLat; zoom: number} = {center: [103.835, 1.32], zoom: 10.15};

export const singaporeLand: VideoConfig = {
  id: 'singapore-land',
  title: 'The country that built its own map',
  language: 'hi',
  worldview: 'ind',
  accent: '#FFD60A',
  imagery: 'esri',
  brightness: 0.9,
  tail: 0.9,
  start: {center: [103.835, 1.3], zoom: 9.6, pitch: 0, bearing: 0},
  areas: {sgp: {file: 'shapes/singapore.geojson'}, chd: {file: 'shapes/chandigarh.geojson'}, polder: {file: 'shapes/tekong-polder.geojson'}, idn: {country: 'IDN'}},
  images: {
    'library/sand-heap.png': {what: 'a heap of yellow sand, cut out'},
    'library/sand-barge.png': {what: 'a cargo barge full of sand, seen from the side, bow to the right, cut out'},
  },
  facts: [
    'Singapore 581.5 km2 at independence (1965); published growth since then 22 to 28 percent; 138 km2 reclaimed between 1965 and 2015 (National Library Board, BiblioAsia). Chandigarh 114 km2',
    'Marina Bay Sands: 16 ha site of reclaimed land (Safdie Architects). Changi Airport: about half of its land is filled sea, the rest swamp and existing land (History of Changi Airport)',
    'Desert sand: grains rounded by wind; the side by side test is schematic, the two close-ups are generated illustrations',
    'Islands: Indonesian government data name 26 small islands lost by 2009 (SCMP), another report says 24. Sand mining is one cause among others, so "according to reports, more than 20". The crowd of islands is a symbol, not a map',
    'Indonesia banned sea sand exports in 2003, land sand in 2007, and allowed sea sand again from 2023',
    'Pulau Tekong polder: about 800 ha, 10 km sea wall, about 1.2 m below mean sea level, finished September 2025 (HDB, PUB). Cross-section not to scale. Used for military training',
    'No reliable 1965 coastline was at hand, so none is drawn',
  ],
  beats: [
    {
      say: 'एक भी जंग लड़े बिना, सिंगापुर क़रीब **पच्चीस प्रतिशत** बड़ा हो गया! नई ज़मीन? पूरे **चंडीगढ़** से भी ज़्यादा।',
      hero: 'Singapore lights up, Chandigarh lands beside it at true size',
      camera: [{...ISLAND, pitch: 0, bearing: 0, duration: 2.6}],
      elements: [
        {type: 'flag', area: 'sgp', iso2: 'sg', at: 0.1, opacity: 0.82, sfx: false},
        {type: 'hook', text: '25% bigger\nwithout a war', y: 330, until: 'नई'},
        {type: 'label', text: 'New land', center: [103.835, 1.6], at: 'नई', until: 'पूरे', size: 96},
        {type: 'lift', area: 'chd', to: [103.83, 1.1], color: '#FFD60A', at: 'पूरे', duration: 1.1},
        {type: 'label', sfx: 'typing', text: 'More than\nall of **Chandigarh**', center: [103.835, 1.6], at: 'चंडीगढ़', size: 88},
      ],
    },
    {
      say: 'आज जहाँ मरीना बे सैंड्स खड़ा है, वहाँ कभी **समुद्र** था। **चांगी एयरपोर्ट** के बड़े हिस्से में भी।',
      hero: 'the real buildings on land that was sea',
      camera: [{center: [103.86, 1.2835], zoom: 14.6, pitch: 0, bearing: 0, duration: 2}, {at: 'चांगी', center: [103.992, 1.353], zoom: 12.7, duration: 1.6}],
      elements: [
        {type: 'callout', sfx: 'typing', text: 'Marina Bay Sands', center: [103.8607, 1.2834], at: 'मरीना', until: 'चांगी', size: 70, dx: -140, dy: -330},
        {type: 'label', text: 'This was **sea**', center: [103.8607, 1.2768], at: 'समुद्र', until: 'चांगी', size: 96},
        {type: 'callout', sfx: 'typing', text: 'Changi Airport', center: [103.9915, 1.357], at: 'एयरपोर्ट', size: 74, dx: -120, dy: -330},
        {type: 'label', text: 'About **half** was sea', center: [103.992, 1.317], at: 'बड़े', size: 76},
      ],
    },
    {
      say: 'इसे भरने के लिए चाहिए थी, करोड़ों टन **रेत।**',
      hero: 'heaps of sand pile up on Singapore',
      camera: [{...ISLAND, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        {type: 'gather', center: [103.82, 1.34], count: 9, src: 'library/sand-heap.png', size: 215, at: 'चाहिए'},
        {type: 'label', text: '**Millions** of tonnes', center: [103.835, 1.63], at: 'करोड़ों', size: 84},
      ],
    },
    {
      say: '**रेगिस्तान** की रेत क्यों नहीं? उसके दाने गोल और चिकने होते हैं, आपस में ठीक से जमते नहीं।',
      hero: 'close-ups of round and rough grains, then the round ones slide apart and the rough ones lock',
      // The map travels on unseen behind the drawing
      camera: [{at: 'चिकने', center: [104.15, 0.72], zoom: 8.35, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [{type: 'card', component: 'SandGrains', full: true, marks: ['गोल', 'होते', 'ठीक'], at: 0, sfx: 'whoosh'}],
    },
    {
      say: 'इसलिए रेत आई समुद्र से, सबसे ज़्यादा **इंडोनेशिया** से।',
      hero: 'a sand barge crosses from Indonesia to Singapore',
      elements: [
        {type: 'fill', area: 'idn', color: '#E62E2D', opacity: 0.42, at: 'सबसे', flash: false, sfx: false},
        {type: 'flag', area: 'sgp', iso2: 'sg', at: 0, opacity: 0.82, sfx: false},
        {type: 'travel', points: SAND, src: 'library/sand-barge.png', width: 250, flip: true, duration: 2.6, at: 0.5, color: '#FFD60A'},
        {type: 'label', sfx: 'typing', text: 'Singapore', center: [103.83, 1.68], at: 0.7, size: 66}, {type: 'label', sfx: 'typing', text: 'Indonesia', center: [104.1, 0.05], at: 'इंडोनेशिया', size: 84},
      ],
    },
    {
      say: 'और वहाँ, रिपोर्ट्स के मुताबिक़, **बीस से ज़्यादा** छोटे टापू **ग़ायब हो गए!**',
      hero: 'twenty small islands turn red and vanish',
      elements: [
        {type: 'blur', at: 0},
        {type: 'crowd', count: 20, cols: 5, srcs: ['library/island.png'], marked: 20, mark: 'ग़ायब', y: 560, at: 'रिपोर्ट्स', text: '**20+** islands gone'},
      ],
    },
    {
      say: 'फिर इंडोनेशिया ने रेत बेचना **बंद** कर दिया। अब सिंगापुर **क्या करता?**',
      hero: 'the sand route is cut, the camera looks for another way',
      camera: [{at: 'अब', center: [104.035, 1.4], zoom: 12.35, pitch: 0, bearing: 0, duration: 1.8}],
      elements: [
        {type: 'fill', area: 'idn', color: '#E62E2D', opacity: 0.42, at: 0, until: 'अब', flash: false, sfx: false},
        {type: 'route', points: SAND, color: '#FFD60A', dashed: true, at: 0, until: 'अब', sfx: false},
        {type: 'x', center: [104.5, 0.68], at: 'बंद', until: 'अब'},
        {type: 'label', text: 'Sand exports **banned**', center: [104.15, 1.75], at: 'बेचना', until: 'अब', size: 84},
        {type: 'label', sfx: 'typing', text: 'Pulau Tekong', center: [104.05, 1.46], at: 'क्या', size: 76, dy: -60},
      ],
    },
    {
      say: 'उसने समुद्र में दस किलोमीटर लंबी **दीवार** बनाई,',
      hero: 'the real 10 km sea wall is traced',
      camera: [{center: [104.034, 1.415], zoom: 13.05, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'route', points: DIKE, color: '#FFD60A', draw: 1.8, at: 'दस', sfx: 'ratchet'},
        {type: 'label', text: '**10 km** sea wall', center: [104.034, 1.452], at: 'दस', size: 96},
      ],
    },
    {
      say: 'और अंदर का पानी **बाहर निकाल दिया!** आज वहाँ ज़मीन है, समुद्र तल से भी **एक मीटर नीचे।**',
      hero: 'the sea is pumped out and becomes land',
      elements: [
        {type: 'card', component: 'Polder', full: true, marks: ['पानी', 'आज', 'तल'], at: 0, sfx: 'whoosh'},
        {type: 'shake', at: 'ज़मीन', strength: 0.6},
      ],
    },
    {
      say: 'बाक़ी देशों को नक़्शा मिला। सिंगापुर ने अपना नक़्शा, **ख़ुद बनाया।**',
      hero: 'the finished land, then all of Singapore in its flag',
      camera: [{center: [103.835, 1.32], zoom: 10.15, pitch: 0, bearing: 0, duration: 2.6}],
      elements: [
        {type: 'fill', area: 'polder', color: '#32D74B', opacity: 0.55, at: 0, until: 'सिंगापुर', flash: false, sfx: false},
        {type: 'flag', area: 'sgp', iso2: 'sg', at: 'सिंगापुर', opacity: 0.82, sfx: false},
        {type: 'border', area: 'sgp', color: '#FFD60A', draw: 1.4, at: 'अपना', sfx: 'ratchet'},
        {type: 'label', text: 'Built its\n**own map**', center: [103.835, 1.62], at: 'ख़ुद', size: 104},
      ],
    },
  ],
};
