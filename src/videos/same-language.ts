import type {Element, LngLat, VideoConfig} from '../core/types.ts';

/** One colour per language team, the same in every scene. */
const SPANISH = '#E62E2D', PORTUGUESE = '#32D74B', ARABIC = '#FFD60A', ENGLISH = '#1E6BFF', KEY = '#FFD60A';
const WORLD: {center: LngLat; zoom: number} = {center: [10, 66], zoom: 1.37};
const flags = (iso2: string, areas: string[], at: Element['at'], opacity = 0.8, until?: string | number): Element[] => areas.map((area) => ({type: 'flag', area, iso2, at, opacity, sfx: false, ...(until ? {until} : {})}));
const name = (text: string, center: LngLat, at: Element['at'], size = 62, more: {dx?: number; dy?: number; until?: string} = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size, ...more});
const teams = (at: number, step: number, until?: string | number): Element[] => ([['spanish', SPANISH], ['portuguese', PORTUGUESE], ['arab', ARABIC], ['english', ENGLISH]] as const)
  .map(([area, color], i) => ({type: 'fill', area, color, opacity: 0.58, at: at + i * step, flash: false, sfx: step ? undefined : false, ...(until ? {until} : {})}));
/** Official or most used language of each state, in a colour of its own. */
const INDIA: [string, string][] = [['hindi', '#FF6B00'], ['tamil', '#E62E2D'], ['bengali', '#32D74B'], ['marathi', '#1E6BFF'], ['telugu', '#FFD60A'], ['gujarati', '#B14CFF'], ['kannada', '#00C2A8'], ['punjabi', '#00B7FF'],
  ['malayalam', '#7ED321'], ['odia', '#FF4FA3'], ['assamese', '#FFB000'], ['north', '#7A5CFF'], ['manipuri', '#00E5FF'], ['nepali', '#C2185B'], ['konkani', '#FFFFFF'], ['others', '#5D7F99']];

export const sameLanguage: VideoConfig = {
  id: 'same-language',
  title: 'If countries with the same language became one',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [10, 66], zoom: 1.3, pitch: 0, bearing: 0},
  areas: {
    spanish: {file: 'shapes/lang-spanish.geojson'}, spanishSouth: {file: 'shapes/lang-spanish-south.geojson'}, portuguese: {file: 'shapes/lang-portuguese.geojson'},
    arab: {file: 'shapes/lang-arab.geojson'}, arabEast: {file: 'shapes/lang-arab-east.geojson'}, arabAfrica: {file: 'shapes/lang-arab-africa.geojson'}, english: {file: 'shapes/lang-english.geojson'},
    us48: {file: 'shapes/lang-us-48.geojson'}, alaska: {file: 'shapes/lang-alaska.geojson'}, gbr: {country: 'GBR'}, aus: {country: 'AUS'},
    esp: {country: 'ESP'}, prt: {country: 'PRT'}, bra: {country: 'BRA'}, ind: {country: 'IND'}, jpn: {country: 'JPN'}, kor: {country: 'KOR'}, prk: {country: 'PRK'}, hun: {country: 'HUN'},
    ...Object.fromEntries(INDIA.map(([n]) => [`in-${n}`, {file: `shapes/lang-in-${n}.geojson`}])),
  },
  facts: [
    'IMAGINED map: today\'s countries joined by official or main language. Many have several languages; borders are Natural Earth 1:10m',
    'VOICE IS LOOSE: "almost all of South America" for Spanish. 9 of its 12 countries, about half of the land (8.8 of 17.8 million km2, own sum); Brazil speaks Portuguese. The picture says "9 of 12 countries, not Brazil"',
    'Brazil 8,510,000 km2 (IBGE), Portugal 92,200 km2 (INE): about 92 times as big, shown as "90x bigger". The flying copy of Portugal is true to size',
    'Arabic: the 22 members of the Arab League, about 13 million km2 (own sum). Western Sahara is coloured because Arabic is spoken there, no statement about its status',
    'English team: the voice names the USA, the United Kingdom and Australia; world maps also colour Canada, Ireland and New Zealand',
    'India: 22 languages in the Eighth Schedule of the Constitution. The cube shows the first syllable of each name in its own script. State colours: official or most used language, simplified; Jammu, Kashmir and Ladakh share one colour',
    'VOICE IS LOOSE: "their language matches nobody else". Hungarian is related to Finnish and Estonian (Uralic family), Korean is spoken in North AND South Korea. True: outside Korea, Japan and Hungary no other country has these as a national language. Both Koreas are shown together with their own flags',
    'The boss chair and the tables are jokes, sizes there are not to scale',
  ],
  beats: [
    {
      say: 'अगर एक ही भाषा बोलने वाले देश जुड़ जाएं, तो **ब्राज़ील** छोटे पुर्तगाल का **बॉस** बन जाएगा!',
      hero: 'the world falls into language teams, then huge Brazil beside tiny Portugal',
      camera: [{at: 'जाएं', center: [-34, 18], zoom: 2.6, duration: 1.4}],
      elements: [
        ...teams(0.1, 0.3, 'पुर्तगाल'),
        {type: 'label', text: 'Same language?\n**One country**', center: [13, 78], at: 0.1, until: 'तो', dy: -190, size: 92},
        ...flags('br', ['bra'], 'ब्राज़ील', 0.85), ...flags('pt', ['prt'], 'पुर्तगाल', 0.95),
        {type: 'callout', sfx: 'typing', text: 'Portugal', center: [-8.2, 39.6], at: 'पुर्तगाल', size: 74, dx: -190, dy: -200},
        {type: 'label', text: '**Boss**', center: [-52, -10], at: 'का', size: 110},
      ],
    },
    {
      say: 'सबसे पहले स्पैनिश भाषा के दम पर स्पेन लगभग पूरे **साउथ अमेरिका** को वापस अपने साथ जोड़ लेता है,',
      hero: 'Spain lights up, then its flag lands on nine countries of South America',
      camera: [{center: [-3.8, 40], zoom: 4.5, duration: 1.3}, {at: 'स्पेन', center: [-62, -11], zoom: 2.95, duration: 1.5}],
      elements: [
        ...flags('es', ['esp'], 'स्पैनिश', 0.85), name('Spain', [-3.8, 44.8], 'स्पैनिश', 92, {dy: -50, until: 'स्पेन'}),
        {type: 'border', area: 'spanishSouth', color: '#FFFFFF', draw: 1.2, at: 'साउथ', sfx: 'ratchet'}, ...flags('es', ['spanishSouth'], 'वापस', 0.8),
        {type: 'label', text: '**9 of 12** countries', sub: 'not Brazil', center: [-62, 15], at: 'साउथ', size: 86, dy: -75},
      ],
    },
    {
      say: 'एकदम पुरानी **एम्पायर** वाली फीलिंग!',
      hero: 'an old Spanish sailing ship crosses the Atlantic again',
      camera: [{center: [-40, 21], zoom: 2.65, duration: 1.2}],
      elements: [
        ...flags('es', ['esp'], 0, 0.85), ...flags('es', ['spanishSouth'], 0, 0.8),
        {type: 'travel', points: [[-7, 36.4], [-20, 27], [-48, 13], [-60, 11.5]], src: 'library/sailing-ship.png', flip: true, width: 230, duration: 2.1, at: 0.15},
        {type: 'label', text: 'Empire **2.0**', center: [-38, 44], at: 'एम्पायर', size: 104, dy: -40},
      ],
    },
    {
      say: 'पुर्तगाली टीम में विशाल **ब्राज़ील** छोटे-से पुर्तगाल को **निगलकर**',
      hero: 'a true-size copy of Portugal flies into Brazil and vanishes in it',
      camera: [{center: [-34, 15], zoom: 2.76, duration: 1.1}],
      elements: [
        ...flags('pt', ['prt'], 'पुर्तगाली', 0.95), ...flags('br', ['bra'], 'विशाल', 0.85, '+1'),
        {type: 'label', text: '**90×** bigger', center: [-17, -33], at: 'ब्राज़ील', size: 98},
        {type: 'lift', area: 'prt', to: [-52, -9], color: '#FFFFFF', opacity: 0.95, duration: 1.1, at: 'छोटे-से'},
        ...flags('br', ['prt'], 'निगलकर', 0.95, '+1'),
      ],
    },
    {
      say: 'सीधा **बॉस की कुर्सी** पर बैठ जाता है। पुर्तगाल बेचारा बस कोने से देखता रह जाता है।',
      hero: 'Brazil lands in the boss chair, Portugal peeks round the corner',
      camera: [{at: 'देखता', center: [22, 29], zoom: 2.85, duration: 1.5}],
      elements: [{type: 'blur', at: 0}, {type: 'card', component: 'BossChair', full: true, at: 0, marks: ['बैठ', 'पुर्तगाल']}, {type: 'shake', at: 'बैठ', strength: 0.6}],
    },
    {
      say: 'अरबी भाषा मिडिल ईस्ट और नॉर्थ अफ्रीका को जोड़कर एक विशाल **सुपरपावर** बना देती है,',
      hero: 'the Middle East and North Africa become one block',
      elements: [
        {type: 'fill', area: 'arabEast', color: ARABIC, blend: 'multiply', opacity: 0.45, at: 'मिडिल', until: '+1'}, {type: 'fill', area: 'arabAfrica', color: ARABIC, blend: 'multiply', opacity: 0.45, at: 'नॉर्थ', until: '+1'},
        name('Middle East', [48, 42], 'मिडिल', 66, {dy: -20, until: 'एक'}), name('North Africa', [8, 40], 'नॉर्थ', 66, {dy: -130, until: 'एक'}),
        {type: 'border', area: 'arab', color: KEY, draw: 1.3, at: 'जोड़कर', sfx: 'ratchet'},
        {type: 'label', text: '**22** countries', center: [22, 43], at: 'एक', size: 108, dy: -60},
      ],
    },
    {
      say: 'और इंग्लिश अमेरिका, यूके और ऑस्ट्रेलिया को **एक टीम** में ले आती है।',
      hero: 'three flags on three continents, joined by glowing lines',
      camera: [{...WORLD, duration: 1.3}],
      elements: [
        ...flags('us', ['us48', 'alaska'], 'अमेरिका', 0.85), ...flags('gb', ['gbr'], 'यूके', 0.95), ...flags('au', ['aus'], 'ऑस्ट्रेलिया', 0.85),
        name('USA', [-86, 25], 'अमेरिका', 60, {dy: 40}), name('UK', [-9, 57], 'यूके', 60, {dx: -40, dy: -20}), name('Australia', [134, -40], 'ऑस्ट्रेलिया', 60, {dx: -60, dy: 40}),
        {type: 'route', points: [[-98, 39], [-2, 53]], color: '#00E5FF', glow: true, draw: 0.7, at: 'एक'}, {type: 'route', points: [[-2, 53], [134, -25]], color: '#00E5FF', glow: true, draw: 0.9, at: 'टीम', sfx: false},
        {type: 'label', text: '3 continents\n**1 team**', center: [13, 78], at: 'ऑस्ट्रेलिया', dy: -190, size: 96},
      ],
    },
    {
      say: 'इधर **इंडिया** एक बाईस रंगों के **रूबिक्स क्यूब** की तरह ग्लिच करने लगता है,',
      hero: 'India turns into a cube with 22 colours that starts to glitch',
      camera: [{center: [82, 24], zoom: 3.95, duration: 1.2}],
      elements: [...flags('in', ['ind'], 'इंडिया', 0.85), {type: 'blur', at: 'बाईस'}, {type: 'card', component: 'LanguageCube', full: true, at: 'बाईस', marks: ['रूबिक्स', 'ग्लिच']}],
    },
    {
      say: 'क्योंकि इतनी सारी भाषाओं में से कोई **एक टीम** चुनना **नामुमकिन** है!',
      hero: 'the states of India light up in their own languages',
      camera: [{center: [82, 24.5], zoom: 4.1, duration: 1.2}],
      elements: [
        ...INDIA.map(([n, color], i): Element => ({type: 'fill', area: `in-${n}`, color, opacity: 0.68, at: 0.05 + i * 0.09, sfx: i % 3 ? false : undefined})),
        {type: 'label', text: 'Pick **one?**', center: [82, 38.5], at: 'भाषाओं', until: 'नामुमकिन', size: 108, dy: -50},
        {type: 'label', text: '**Impossible**', center: [82, 38.5], at: 'नामुमकिन', size: 108, dy: -50},
        {type: 'x', center: [79.5, 22.5], at: 'नामुमकिन'},
      ],
    },
    {
      say: 'और आखिर में **जापान, कोरिया और हंगरी** अलग-अलग टेबल पर अकेले बैठे रहते हैं,',
      hero: 'three countries, each alone at a table with an empty chair',
      camera: [{at: 'अलग-अलग', center: [80, 45], zoom: 2.2, duration: 1.8}],
      elements: [{type: 'blur', at: 0}, {type: 'card', component: 'LonelyTables', full: true, at: 0, marks: ['जापान', 'कोरिया', 'हंगरी', 'अकेले']}],
    },
    {
      say: 'क्योंकि उनकी भाषा किसी और से **मिलती ही नहीं!**',
      hero: 'the finished map of teams, three countries left over',
      elements: [
        // `until` lies behind the last frame: the finished map stays lit to the very end.
        ...teams(0, 0, 4),
        ...flags('jp', ['jpn'], 0.1, 0.95, 4), ...flags('kr', ['kor'], 0.1, 0.95, 4), ...flags('kp', ['prk'], 0.1, 0.95, 4), ...flags('hu', ['hun'], 0.1, 0.95, 4),
        {type: 'callout', sfx: 'typing', text: 'Hungary', center: [19.4, 47.2], at: 0.15, size: 62, dx: 100, dy: -190}, {type: 'callout', sfx: 'typing', text: 'Korea', center: [127.4, 38], at: 0.3, size: 62, dx: -170, dy: -150}, name('Japan', [139, 27], 0.45, 62, {dx: -40}),
        {type: 'label', text: 'No **team**', center: [80, 73], at: 'मिलती', size: 124, dy: -80},
      ],
    },
  ],
};
