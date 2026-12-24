import type {Element, LngLat, VideoConfig} from '../core/types.ts';

/** One colour per old ruler, the same in every scene. */
const GB = '#E62E2D', ES = '#FFD60A', FR = '#1E6BFF', PT = '#32D74B', IN = '#FF6B00';
const WORLD: {center: LngLat; zoom: number} = {center: [13, 68], zoom: 1.42};
const flags = (iso2: string, areas: string[], at: Element['at'], opacity = 0.72): Element[] => areas.map((area) => ({type: 'flag', area, iso2, at, opacity, sfx: false}));
const quiet = {flash: false, sfx: false} as const;

export const oldEmpires: VideoConfig = {
  autoHold: true,
  id: 'old-empires',
  title: 'If every country went back to its old ruler',
  language: 'hi',
  worldview: 'ind',
  accent: ES,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [13, 68], zoom: 1.34, pitch: 0, bearing: 0},
  areas: {
    portugal: {file: 'shapes/old-portugal.geojson'}, spain: {file: 'shapes/old-spain.geojson'}, france: {file: 'shapes/old-france.geojson'}, britain: {file: 'shapes/old-britain.geojson'},
    franceAfrica: {file: 'shapes/old-france-africa.geojson'}, spainAmerica: {file: 'shapes/old-spain-america.geojson'},
    usBritain: {file: 'shapes/old-us-britain.geojson'}, usFrance: {file: 'shapes/old-us-france.geojson'}, usSpain: {file: 'shapes/old-us-spain.geojson'},
    prt: {country: 'PRT'}, bra: {country: 'BRA'}, ago: {country: 'AGO'}, moz: {country: 'MOZ'}, phl: {country: 'PHL'}, vnm: {country: 'VNM'}, usa: {file: 'shapes/old-us-48.geojson'},
    npl: {country: 'NPL'}, tha: {country: 'THA'}, irn: {country: 'IRN'},
    gbr: {country: 'GBR'}, can: {country: 'CAN'}, aus: {country: 'AUS'}, nga: {country: 'NGA'}, pak: {country: 'PAK'}, bgd: {country: 'BGD'}, ind: {country: 'IND'}, zaf: {country: 'ZAF'},
  },
  facts: [
    'IMAGINED map: each present-day country goes to ONE former ruler, the last or longest. Many had several (Cameroon, the Philippines, Canada), protectorates and mandates (Egypt, Iraq, Gulf states) count as Britain or France',
    'Portugal 92,200 km2, with Brazil, Angola, Mozambique, Guinea-Bissau, Cape Verde, Sao Tome and East Timor about 116 times as big: own sum',
    'France: about 11.4 of 30 million km2 of Africa, 38 percent: own sum over Natural Earth borders',
    'United States: British up to the Mississippi (1783), French the Louisiana Purchase of 1803, Spanish south-west of the Adams-Onis line of 1819 and Florida. SIMPLIFIED along state borders, rivers and the continental divide. The Pacific North-West stays open, Alaska was Russian',
    'Britain: 62 of today\'s countries and territories, about 2.98 billion people, United Kingdom 68.7 million = 2.3 percent, India 1,438 million = 48 percent. UN World Population Prospects 2024, mid-2023, eastern US not counted',
    'Nepal, Thailand and Iran were never formal colonies; British and Russian influence was strong, some lists differ',
  ],
  beats: [
    {
      say: 'अगर हर देश अपने पुराने कॉलोनाइज़र के पास लौट जाए, तो दुनिया पर **राज कौन करेगा?** जवाब ब्रिटेन **नहीं** है!',
      hero: 'the whole world map falls into four old empires',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 3.5}],
      elements: [
        {type: 'fill', area: 'britain', color: GB, opacity: 0.55, at: 0.1, flash: false}, {type: 'fill', area: 'france', color: FR, opacity: 0.55, at: 0.45, flash: false},
        {type: 'fill', area: 'spain', color: ES, opacity: 0.5, at: 0.8, flash: false}, {type: 'fill', area: 'portugal', color: PT, opacity: 0.55, at: 1.15, flash: false},
        {type: 'hook', text: 'Who rules\nthe world?', y: 330, until: 'जवाब'},
        {type: 'label', text: 'Not **Britain**', center: [20, 78], at: 'ब्रिटेन', size: 92, dy: -170},
      ],
    },
    {
      say: 'छोटा सा पुर्तगाल, रातों-रात **सौ गुना** से भी बड़ा! ब्राज़ील, अंगोला, मोज़ाम्बिक, सब उसके।',
      hero: 'tiny Portugal, then its flag lands on Brazil, Angola and Mozambique',
      camera: [{center: [-8, 39.6], zoom: 4.3, pitch: 0, bearing: 0, duration: 1.2}, {at: 'से', center: [-17, 9], zoom: 2.46, duration: 1.2}],
      elements: [
        ...flags('pt', ['prt'], 0.2, 0.85),
        {type: 'label', sfx: 'typing', text: 'Portugal', center: [-8, 42.2], at: 0.05, until: 'से', size: 84, dy: -70},
        {type: 'label', text: '**100×** bigger', center: [-18, 24], at: 'बड़ा', size: 96},
        ...flags('pt', ['bra'], 'ब्राज़ील', 0.8), ...flags('pt', ['ago'], 'अंगोला', 0.8), ...flags('pt', ['moz'], 'मोज़ाम्बिक', 0.8),
        {type: 'label', sfx: 'typing', text: 'Brazil', center: [-52, -26], at: 'ब्राज़ील', size: 60, dy: 50}, {type: 'label', sfx: 'typing', text: 'Angola', center: [8, -12], at: 'अंगोला', size: 54, dx: -80}, {type: 'label', sfx: 'typing', text: 'Mozambique', center: [33, -27], at: 'मोज़ाम्बिक', size: 54, dy: 40, dx: -40},
      ],
    },
    {
      say: 'स्पेन के पास? **मेक्सिको से अर्जेंटीना** तक, और फ़िलीपींस भी।',
      hero: 'one Spanish flag from Mexico down to Argentina',
      camera: [{center: [-78, -12], zoom: 2.72, pitch: 0, bearing: 0, duration: 1.1}, {at: 'और', ...WORLD, duration: 1.3}],
      elements: [
        ...flags('es', ['spainAmerica'], 'मेक्सिको', 0.72), {type: 'border', area: 'spainAmerica', color: ES, draw: 1.2, at: 'मेक्सिको', sfx: false},
        {type: 'label', sfx: 'typing', text: 'Mexico', center: [-112, 20], at: 'मेक्सिको', until: 'और', size: 62, dx: 0, dy: 30}, {type: 'label', sfx: 'typing', text: 'Argentina', center: [-50, -44], at: 'अर्जेंटीना', until: 'और', size: 62, dx: 40},
        ...flags('es', ['phl'], 'फ़िलीपींस', 0.8), {type: 'callout', sfx: 'typing', text: 'Philippines', center: [122, 13], at: 'फ़िलीपींस', size: 72, dx: -150, dy: -300},
      ],
    },
    {
      say: 'फ़्रांस को मिलेगा **अफ़्रीका का एक-तिहाई** हिस्सा, और वियतनाम भी।',
      hero: 'the French flag across north and west Africa',
      camera: [{center: [8, 14], zoom: 3, pitch: 0, bearing: 0, duration: 0.95}, {at: 'और', center: [58, 20], zoom: 2.36, duration: 1.1}],
      elements: [
        ...flags('fr', ['franceAfrica'], 'मिलेगा', 0.72), {type: 'border', area: 'franceAfrica', color: '#FFFFFF', draw: 1.2, at: 'मिलेगा', sfx: false},
        {type: 'label', text: '**⅓** of Africa', center: [22, -14], at: 'अफ़्रीका', until: 'और', size: 92, dy: 40},
        ...flags('fr', ['vnm'], 'वियतनाम', 0.8), {type: 'callout', sfx: 'typing', text: 'Vietnam', center: [107, 16], at: 'वियतनाम', size: 78, dx: -130, dy: -300},
      ],
    },
    {
      say: 'और सुपरपावर अमेरिका? **टुकड़े-टुकड़े!** ईस्ट कोस्ट **ब्रिटेन** का, बीच का हिस्सा **फ़्रांस** का, और साउथ-वेस्ट **स्पेन** का।',
      hero: 'the American flag breaks into three old empires',
      camera: [{center: [-96.5, 43], zoom: 3.42, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        {type: 'flag', area: 'usa', iso2: 'us', at: 0.5, until: 'ब्रिटेन', opacity: 0.78, sfx: false},
        {type: 'border', area: 'usBritain', color: '#FFFFFF', draw: 0.9, at: 'टुकड़े-टुकड़े', sfx: 'ratchet'}, {type: 'border', area: 'usFrance', color: '#FFFFFF', draw: 0.9, at: 'टुकड़े-टुकड़े', sfx: false}, {type: 'border', area: 'usSpain', color: '#FFFFFF', draw: 0.9, at: 'टुकड़े-टुकड़े', sfx: false},
        ...flags('gb', ['usBritain'], 'ब्रिटेन', 0.78), ...flags('fr', ['usFrance'], 'फ़्रांस', 0.78), ...flags('es', ['usSpain'], 'स्पेन', 0.78),
        {type: 'label', sfx: 'typing', text: 'Britain', center: [-77, 47], at: 'ब्रिटेन', size: 70, dy: -40}, {type: 'label', sfx: 'typing', text: 'France', center: [-99, 50.5], at: 'फ़्रांस', size: 70, dy: -40}, {type: 'label', sfx: 'typing', text: 'Spain', center: [-113, 28.5], at: 'स्पेन', size: 70, dy: 40},
      ],
    },
    {
      say: 'कुछ ही देश **नहीं बदलेंगे**, जैसे नेपाल, थाईलैंड और ईरान।',
      hero: 'three countries keep their own flag',
      camera: [{center: [78, 25], zoom: 3.35, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        ...flags('np', ['npl'], 'नेपाल', 0.95), ...flags('th', ['tha'], 'थाईलैंड', 0.85), ...flags('ir', ['irn'], 'ईरान', 0.85),
        {type: 'label', sfx: 'typing', text: 'Nepal', center: [84, 31.5], at: 'नेपाल', size: 66, dy: -30}, {type: 'label', sfx: 'typing', text: 'Thailand', center: [101, 7], at: 'थाईलैंड', size: 66, dy: 40}, {type: 'label', sfx: 'typing', text: 'Iran', center: [54, 41], at: 'ईरान', size: 66, dy: -30},
      ],
    },
    {
      say: 'और सबसे बड़ा एम्पायर? **ब्रिटेन** का। कनाडा, ऑस्ट्रेलिया, नाइजीरिया, पाकिस्तान, बांग्लादेश, इंडिया, और दर्जनों देश। क़रीब **तीन अरब** लोग!',
      hero: 'the Union Jack lands on one country after another',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [
        ...flags('gb', ['gbr'], 0.6, 0.9), ...flags('gb', ['can'], 'कनाडा', 0.8), ...flags('gb', ['aus'], 'ऑस्ट्रेलिया', 0.8), ...flags('gb', ['nga'], 'नाइजीरिया', 0.8),
        {type: 'label', sfx: 'typing', text: 'Canada', center: [-95, 48], at: 'कनाडा', until: 'दर्जनों', size: 50, dy: 40}, {type: 'label', sfx: 'typing', text: 'Australia', center: [134, -40], at: 'ऑस्ट्रेलिया', until: 'दर्जनों', size: 50, dx: -30, dy: 30}, {type: 'label', sfx: 'typing', text: 'Nigeria', center: [2, 0], at: 'नाइजीरिया', until: 'इंडिया', size: 50, dy: 30},
        ...flags('gb', ['pak'], 'पाकिस्तान', 0.8), ...flags('gb', ['bgd'], 'बांग्लादेश', 0.85), ...flags('gb', ['ind'], 'इंडिया', 0.75),
        {type: 'label', sfx: 'typing', text: 'India', center: [76, 4], at: 'इंडिया', until: 'क़रीब', size: 56, dy: 20},
        {type: 'fill', area: 'britain', color: GB, opacity: 0.6, at: 'दर्जनों', flash: false},
        {type: 'label', text: '**3 billion**\npeople', center: [20, 78], at: 'क़रीब', size: 100, dy: -190},
      ],
    },
    {
      say: 'लेकिन अब ट्विस्ट देखो। इन तीन अरब में, ब्रिटेन के अपने लोग **तीन परसेंट से भी कम।** और अकेला इंडिया? **लगभग आधा!**',
      hero: 'tiny Britain against giant India',
      camera: [{center: [-3, 54.5], zoom: 4.35, pitch: 0, bearing: 0, duration: 1.6}, {at: 'अकेला', center: [81, 22], zoom: 3.7, duration: 1.3}],
      elements: [
        {type: 'shake', at: 'ट्विस्ट'},
        ...flags('gb', ['gbr'], 0.8, 0.85),
        {type: 'label', text: '**Twist**', center: [-4, 60.5], at: 'ट्विस्ट', until: 'ब्रिटेन', dy: -50, size: 96, sfx: false},
        {type: 'label', text: 'Only **2.3%**', sub: 'of the empire', center: [-4, 60.5], at: 'तीन परसेंट', dy: -50, size: 96},
        ...flags('in', ['ind'], 'इंडिया', 0.8), {type: 'border', area: 'ind', color: IN, draw: 1, at: 'इंडिया', sfx: false},
        {type: 'label', text: '**48%**', sub: 'almost half', center: [80, 37], at: 'लगभग', dy: -60, size: 140},
      ],
    },
    {
      say: 'यानी जिस दिन इस एम्पायर में **वोटिंग** हुई, राज लंदन नहीं, **दिल्ली** करेगी।',
      hero: 'the Indian flag takes over the whole empire',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 2}],
      elements: [
        {type: 'fill', area: 'britain', color: GB, opacity: 0.6, at: 0, until: 'दिल्ली', ...quiet}, ...flags('in', ['ind'], 0, 0.85),
        {type: 'fill', area: 'britain', color: IN, opacity: 0.7, at: 'दिल्ली', flash: false},
        ...flags('in', ['can', 'aus', 'gbr', 'nga', 'zaf', 'pak'], 'दिल्ली', 0.85),
        {type: 'label', text: 'Ruled from\n**London**', center: [20, 78], at: 'एम्पायर', until: 'दिल्ली', dy: -190, size: 88},
        {type: 'label', text: 'Ruled from\n**Delhi**', center: [20, 78], at: 'दिल्ली', until: 'video', dy: -190, size: 100},
      ],
    },
  ],
};
