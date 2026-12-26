import type {Element, LngLat, VideoConfig} from '../core/types.ts';

/** One colour per empire, the same in every scene. */
const MN = '#E62E2D', IT = '#B02BE8', ES = '#FFD60A', IN = '#FF6B00', GB = '#1E6BFF', TR = '#32D74B', IR = '#FFC400';
const WORLD: {center: LngLat; zoom: number} = {center: [13, 62], zoom: 1.46};
const quiet = {flash: false, sfx: false} as const;
const flags = (iso2: string, areas: string[], at: Element['at'], opacity = 0.8): Element[] => areas.map((area) => ({type: 'flag', area, iso2, at, opacity, sfx: false}));
const MOSUL: LngLat = [42.9, 36.2];

export const empiresReturn: VideoConfig = {
  id: 'empires-return',
  title: 'What if every country got its biggest empire back?',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: ES,
  imagery: 'esri',
  brightness: 0.8,
  credits: [
    'Historical borders: Ancient World Mapping Center (AWMC geodata, ODbL 1.0) for Rome and Persia; historical-basemaps by A. Ourednik (GPL-3.0) for the other old empires. Adapted and simplified; ancient borders are approximate.',
  ],
  tail: 1.9,
  start: {center: [16, 62], zoom: 1.6, pitch: 0, bearing: 0},
  areas: {
    mng: {country: 'MNG'}, ita: {country: 'ITA'}, esp: {country: 'ESP'}, ind: {country: 'IND'}, gbr: {country: 'GBR'}, bra: {country: 'BRA'},
    can: {country: 'CAN'}, aus: {country: 'AUS'}, zaf: {country: 'ZAF'}, nga: {country: 'NGA'}, egy: {country: 'EGY'},
    mongol: {file: 'shapes/back-mongol.geojson'}, rome: {file: 'shapes/back-rome.geojson'}, persia: {file: 'shapes/back-persia.geojson'}, ottoman: {file: 'shapes/back-ottoman.geojson'},
    maurya: {file: 'shapes/back-maurya.geojson'}, chola: {file: 'shapes/back-chola.geojson'}, srivijaya: {file: 'shapes/back-srivijaya.geojson'}, indiaBoth: {file: 'shapes/back-india-both.geojson'},
    britain: {file: 'shapes/back-britain.geojson'}, britainRest: {file: 'shapes/back-britain-rest.geojson'}, oregon: {file: 'shapes/back-oregon.geojson'}, five: {file: 'shapes/back-five.geojson'},
    spainAmerica: {file: 'shapes/old-spain-america.geojson'},
    usa: {file: 'shapes/old-us-48.geojson'}, usBritain: {file: 'shapes/old-us-britain.geojson'}, usFrance: {file: 'shapes/old-us-france.geojson'}, usSpain: {file: 'shapes/old-us-spain.geojson'},
  },
  facts: [
    'IMAGINED map: each country gets back the largest empire linked to it. The empires lived at different times and never stood side by side. Ancient borders are approximate',
    'Mongol Empire about 24 million km2 in 1279, the largest contiguous empire: Guinness World Records. Mongolia today 1.56 million km2, so about 15 times. About 20 to 23 million km2 of it in Asia (44.6 million km2) = about half. Shape: historical-basemaps, 1279',
    'Roman Empire in 117, all shores of the Mediterranean. Shape: Ancient World Mapping Center (AWMC)',
    'Spain held South America except Brazil and the Guianas. Brazil was Portuguese, but Portugal and Brazil had the Spanish king from 1580 to 1640 (Iberian Union): shown hatched, with the years',
    'Maurya: Seleucus ceded the lands around Kabul and Kandahar about 303 BC, Ashoka\'s edict stands in Kandahar. That western part is drawn along today\'s provinces, no exact border is known. India today (official borders) is added to its empires',
    'Chola: south India and Sri Lanka, naval campaign against Srivijaya in 1025. How long any control there lasted is disputed, so Srivijaya is hatched and called a raid, not a province',
    'Britain about 35.5 million km2 in 1920, about 24 percent of the land on Earth. Drawn with today\'s countries, protectorates and mandates included',
    'United States: British to the Mississippi (1783), French the Louisiana Purchase of 1803, Spanish south-west of the line of 1819 and Florida. Oregon Country was shared by Britain and the USA (1818 to 1846): hatched. Alaska was Russian and is not shown. Simplified along state borders',
    'North Iraq around Mosul lies inside all five shapes: Persia (Achaemenid), Rome (Trajan, 116 to 117), Mongols (Ilkhanate), Ottomans, Britain (mandate 1920 to 1932). The white patch is the computed overlap of the five shapes',
  ],
  beats: [
    {
      say: 'अगर हर देश को उसका सबसे बड़ा पुराना एम्पायर वापस मिल जाए, तो **मंगोलिया** अकेले **आधा एशिया** खा जाएगा!',
      hero: 'empires light up all over the world, then one red giant covers half of Asia',
      camera: [{at: 'जाए', center: [84, 47], zoom: 2.3, duration: 1.2}],
      elements: [
        {type: 'hook', text: 'What if empires\ncame back?', y: 330, at: 0, until: 'जाए'},
        ...([['it', 'rome', -0.5], ['es', 'spainAmerica', 0.25], ['gb', 'britainRest', 'सबसे'], ['in', 'indiaBoth', 'पुराना']] as const).map(([iso2, area, at]): Element => ({type: 'flag', area, iso2, at, until: 'मंगोलिया', opacity: 0.82, sfx: false})),
        {type: 'fill', area: 'mongol', color: MN, opacity: 0.66, at: 'मंगोलिया'},
        {type: 'label', text: '**½** of Asia', center: [86, 46], at: 'मंगोलिया', size: 128},
      ],
    },
    {
      say: 'सबसे पहले छोटा-सा मंगोलिया अचानक फूलकर एक **राक्षस** बन जाता है,',
      hero: 'small Mongolia is blown up like a balloon and gets an angry face',
      camera: [{center: [103.5, 46.5], zoom: 3.9, pitch: 0, bearing: 0, duration: 1.1}, {at: 'फूलकर', center: [77, 45], zoom: 2.42, duration: 1.7}],
      elements: [
        {type: 'flag', area: 'mng', iso2: 'mn', at: 0.3, until: 'राक्षस', opacity: 0.85, sfx: false},
        {type: 'label', sfx: 'typing', text: 'Mongolia', center: [103.5, 53.5], at: 0.25, until: 'फूलकर', size: 104, dy: -40},
        {type: 'grow', area: 'mongol', iso2: 'mn', center: [103.5, 46.8], at: 'फूलकर', until: '+1', duration: 1.9, opacity: 0.78},
        {type: 'face', mood: 'angry', center: [86, 49], at: 'बन', width: 520},
      ],
    },
    {
      say: 'और चीन से लेकर यूरोप तक आधे महाद्वीप पर कब्ज़ा जमा लेता है।',
      hero: 'the giant reaches from China to Europe',
      elements: [
        {type: 'label', sfx: 'typing', text: 'China', center: [108, 31], at: 'चीन', size: 84}, {type: 'label', sfx: 'typing', text: 'Europe', center: [40, 55], at: 'यूरोप', size: 84},
        {type: 'label', text: '**15×** bigger', center: [84, 68], at: 'महाद्वीप', size: 118, dy: -60},
      ],
    },
    {
      say: 'यूरोप में इटली फिर से **रोमन एम्पायर** बनकर पूरे भूमध्य सागर को घेर लेता है,',
      hero: 'Italy grows into Rome and closes a ring round the Mediterranean',
      camera: [{center: [17, 40.5], zoom: 3.62, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'ita', iso2: 'it', at: 'इटली', until: 'बनकर', opacity: 0.9, sfx: false},
        {type: 'grow', area: 'rome', iso2: 'it', center: [12.5, 42], at: 'रोमन', duration: 1.7, opacity: 0.74},
        {type: 'label', sfx: 'typing', text: 'Roman Empire', center: [15, 56.5], at: 'रोमन', size: 100, dy: -30},
        {type: 'groundLabel', text: 'Mediterranean', kind: 'water', glow: '#1E9BFF', center: [22.2, 34.1], widthKm: 1750, at: 'पूरे'},
      ],
    },
    {
      say: 'तो **स्पेन** पूरा साउथ अमेरिका अपनी जेब में डाल लेता है।',
      hero: 'one Spanish flag down South America, Brazil hatched',
      camera: [{center: [-62, -19], zoom: 2.72, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        ...flags('es', ['spainAmerica'], 'पूरा', 0.8), {type: 'border', area: 'spainAmerica', color: ES, draw: 1, at: 'पूरा', sfx: false},
        {type: 'label', sfx: 'typing', text: 'Spain', center: [-72, 17], at: 'साउथ', size: 110, dx: 160, dy: -10},
        {type: 'fill', area: 'bra', color: ES, hatch: true, opacity: 0.6, at: 'साउथ'},
        {type: 'label', text: 'Brazil', sub: '1580–1640', center: [-52, -10], at: 'साउथ', size: 84},
      ],
    },
    {
      say: 'इधर इंडिया में **मौर्य** और **चोल** एम्पायर लौट आते हैं, नक्शा अफ़गानिस्तान से लेकर साउथ-ईस्ट एशिया के समंदर तक चमकने लगता है!',
      hero: 'the tiranga spreads from Afghanistan to Sri Lanka, then a Chola ship crosses the sea',
      camera: [{center: [80, 22], zoom: 3.75, pitch: 0, bearing: 0, duration: 1.4}, {at: 'नक्शा', center: [86, 16], zoom: 3.15, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'ind', iso2: 'in', at: 'इंडिया', until: 'आते', opacity: 0.82, sfx: false},
        {type: 'border', area: 'maurya', color: ES, draw: 0.9, at: 'मौर्य', until: 'नक्शा', sfx: 'ratchet'}, {type: 'label', text: '**Maurya**', center: [76, 38], at: 'मौर्य', until: 'नक्शा', size: 100, dy: -40},
        {type: 'border', area: 'chola', color: '#00E5FF', draw: 0.8, at: 'चोल', until: 'नक्शा', sfx: false}, {type: 'label', text: '**Chola**', center: [80, 10], at: 'चोल', until: 'नक्शा', size: 100, dy: 60},
        {type: 'grow', area: 'indiaBoth', iso2: 'in', center: [79, 22], at: 'लौट', duration: 1.6, opacity: 0.8},
        {type: 'label', sfx: 'typing', text: 'Afghanistan', center: [67, 38], at: 'अफ़गानिस्तान', size: 78, dy: -50, dx: 60},
        {type: 'travel', src: 'library/sailing-ship.png', points: [[86.5, 8.6], [92, 6.8], [98.8, 5.6]], at: 'साउथ-ईस्ट', duration: 1.7, width: 165, color: IN},
        {type: 'fill', area: 'srivijaya', color: IN, hatch: true, opacity: 0.7, at: 'समंदर'},
        {type: 'label', text: 'Chola raid', sub: '1025', center: [103, -6], at: 'समंदर', size: 84, dx: -60, dy: 90},
      ],
    },
    {
      say: 'तभी **ब्रिटेन** एक-चौथाई दुनिया पर अपना झंडा गाड़ देता है,',
      hero: 'the Union Jack lands on one country after another',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.1}],
      elements: [
        ...flags('gb', ['gbr'], 'ब्रिटेन', 0.95), ...flags('gb', ['can'], 'एक-चौथाई', 0.85), ...flags('gb', ['ind', 'aus'], 'दुनिया', 0.85), ...flags('gb', ['zaf', 'nga', 'egy'], 'अपना', 0.85),
        {type: 'fill', area: 'britain', color: GB, opacity: 0.6, at: 'झंडा'},
        {type: 'label', text: '**¼** of the world', center: [20, 78], at: 'एक-चौथाई', size: 104, dy: -170},
      ],
    },
    {
      say: 'और **अमेरिका** बेचारा हैरानी से देखता है कि ब्रिटेन, फ्रांस और स्पेन मिलकर उसका पूरा नक्शा ही आपस में **बांट** ले गए!',
      hero: 'a shocked America is shared out between three empires',
      camera: [{center: [-96.5, 42], zoom: 3.42, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'usa', iso2: 'us', at: 0.1, until: 'मिलकर', opacity: 0.85, sfx: false},
        {type: 'face', mood: 'shocked', center: [-97, 39.5], at: 'बेचारा', until: 'फ्रांस', width: 430},
        ...flags('gb', ['usBritain'], 'ब्रिटेन', 0.86), ...flags('fr', ['usFrance'], 'फ्रांस', 0.86), ...flags('es', ['usSpain'], 'स्पेन', 0.86),
        {type: 'fill', area: 'oregon', color: GB, hatch: true, opacity: 0.7, at: 'मिलकर', sfx: false},
        {type: 'label', sfx: 'typing', text: 'Britain', center: [-77, 47], at: 'ब्रिटेन', size: 76, dy: -40}, {type: 'label', sfx: 'typing', text: 'France', center: [-99, 50.5], at: 'फ्रांस', size: 76, dy: -40}, {type: 'label', sfx: 'typing', text: 'Spain', center: [-113, 28.5], at: 'स्पेन', size: 76, dy: 40},
        {type: 'label', text: 'USA? **Gone.**', center: [-95, 20], at: 'बांट', size: 116, dy: 40},
      ],
    },
    {
      say: 'और आखिर में एक ही **ज़मीन** पर **पांच-पांच** एम्पायर एक साथ चढ़ जाते हैं,',
      hero: 'five flags pile up on one patch of north Iraq',
      camera: [{center: [42.4, 42], zoom: 4.05, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'fill', area: 'persia', color: IR, opacity: 0.34, at: 'ज़मीन', ...quiet}, {type: 'fill', area: 'rome', color: IT, opacity: 0.34, at: 'पर', ...quiet}, {type: 'fill', area: 'mongol', color: MN, opacity: 0.3, at: 'पांच-पांच', ...quiet},
        {type: 'fill', area: 'ottoman', color: TR, opacity: 0.28, at: 2.05, ...quiet}, {type: 'fill', area: 'britain', color: GB, opacity: 0.34, at: 2.4, ...quiet},
        {type: 'fill', area: 'five', color: '#FFFFFF', opacity: 0.9, at: 0.9, sfx: false},
        {type: 'label', text: 'North Iraq', center: [42.4, 35], at: 0.75, size: 78, dy: 90},
        {type: 'pile', center: MOSUL, at: 'ज़मीन', every: 0.34, items: [{iso2: 'ir', text: 'Persia'}, {iso2: 'it', text: 'Rome'}, {iso2: 'mn', text: 'Mongols'}, {iso2: 'tr', text: 'Ottomans'}, {iso2: 'gb', text: 'Britain'}]},
      ],
    },
    {
      say: 'और पूरा वर्ल्ड मैप **क्रैश** हो जाता है!',
      hero: 'the world with all empires at once breaks into falling squares',
      camera: [{...WORLD, center: [24, 58], pitch: 0, bearing: 0, duration: 1.1}],
      elements: [
        {type: 'fill', area: 'persia', color: IR, opacity: 0.45, at: 0, until: 'video', ...quiet}, ...[['mn', 'mongol'], ['it', 'rome'], ['tr', 'ottoman'], ['gb', 'britainRest'], ['es', 'spainAmerica'], ['in', 'indiaBoth']].map(([iso2, area]): Element => ({type: 'flag', area, iso2, at: 0, until: 'video', opacity: 0.8, sfx: false})),
        {type: 'crash', at: 'क्रैश', until: 'video', text: 'Map **crashed**', sub: 'too many empires', sfx: false}, {type: 'shake', at: 'क्रैश'},
      ],
    },
  ],
};
