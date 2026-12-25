import type {Element, LngLat, VideoConfig} from '../core/types.ts';

/** A joke video: countries turn into their famous dish. The dishes are painted in components/Food.tsx and clipped to the real borders. */
const flag = (iso2: string, area: string, at: Element['at'], until?: string, sfx: false | undefined = false): Element => ({type: 'flag', area, iso2, at, until, opacity: 0.8, sfx});
const name = (text: string, center: LngLat, dy: number, at: Element['at'], until?: string, more: {dx?: number; size?: number} = {}): Element => ({type: 'label', text, center, dy, at, until, size: 104, ...more});
const TURKEY: LngLat = [35.3, 39], INDIA: LngLat = [81.5, 21.5], JAPAN: LngLat = [137.2, 38.4], MEXICO: LngLat = [-101.8, 23.8];
/** The camera looks a little north of a country, so that its name and the country stand in the middle of the readable area. */
const above = ([x, y]: LngLat, d = 1.6): LngLat => [x, y + d];

export const foodCountries: VideoConfig = {
  id: 'food-countries',
  title: 'If every country became its most famous dish',
  language: 'hi',
  worldview: 'ind',
  imagery: 'esri',
  brightness: 0.8,
  captions: false,
  tail: 0.4,
  start: {center: [38, 40], zoom: 2.75, pitch: 0, bearing: 0},
  areas: {
    ita: {country: 'ITA'}, fra: {country: 'FRA'}, deu: {country: 'DEU'}, tur: {country: 'TUR'}, ind: {country: 'IND'}, jpn: {country: 'JPN'}, mex: {country: 'MEX'}, gbr: {country: 'GBR'},
  },
  facts: [
    'A JOKE, not a claim: which dish is a country\'s most famous one is a matter of taste. Every outline is the real border (Natural Earth), only the filling is painted',
    'The bird turkey is named after the country by mistake: traders linked it with Turkey, although it comes from North America',
    'Turkey asked the UN to use Türkiye; UN record: effective 26 May 2022, announced in early June (UN Digital Library, NPR 2 June 2022). In everyday English and Hindi the old name is still common',
  ],
  beats: [
    {
      say: 'अगर हर देश अपनी सबसे फेमस **डिश** बन जाए, तो इटली **पिज़्ज़ा** बनेगा,',
      hero: 'countries light up with their flags, then Italy pops into a pizza',
      camera: [{at: 'बन', center: [25.5, 42], zoom: 4.0, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('it', 'ita', 0.1), flag('fr', 'fra', 0.25), flag('gb', 'gbr', 0.4), flag('tr', 'tur', 0.55), flag('in', 'ind', 0.7), flag('de', 'deu', 0.85),
        {type: 'label', text: 'If countries\nwere **food**', center: [38, 40], dy: -400, dx: -40, at: 0.05, until: 'इटली', size: 112},
        {type: 'foodLand', area: 'ita', food: 'pizza', enter: 'pop', at: 'पिज़्ज़ा', until: '+1'},
      ],
    },
    {
      say: 'पर **तुर्की** सबसे ज़्यादा डरेगा!',
      hero: 'Turkey trembles under its flag',
      camera: [{at: 0, center: above(TURKEY), zoom: 4.85, duration: 1.2}],
      elements: [
        flag('tr', 'tur', 0), flag('it', 'ita', 0),
        {type: 'face', mood: 'scared', center: [35.2, 39], width: 330, at: 'तुर्की'},
        name('Turkey **panics**', TURKEY, -330, 'सबसे'),
      ],
    },
    {
      say: 'सबसे पहले इटली एक बड़े चीज़ी **पिज़्ज़ा** स्लाइस में बदलता है,',
      hero: 'cheese flows down over Italy',
      camera: [{at: 0, center: [12.6, 42.3], zoom: 5.25, duration: 1.2}],
      elements: [
        flag('it', 'ita', 0), flag('fr', 'fra', 0, '+1'), flag('de', 'deu', 0, '+1'),
        {type: 'foodLand', area: 'ita', food: 'pizza', at: 'चीज़ी', until: '+1'},
        {type: 'steam', center: [11.8, 44.4], spread: 260, count: 4, size: 58, at: 'स्लाइस'},
        {type: 'face', mood: 'happy', center: [11, 44.9], width: 190, at: 'स्लाइस', until: '+1', sfx: false},
        name('Italian **pizza**', [12.6, 42.3], -470, 'बड़े'),
      ],
    },
    {
      say: 'और बगल में फ्रांस एक लंबी **बैगेट** ब्रेड बनकर जर्मनी को उंगली करने लगता है।',
      hero: 'the French baguette pokes Germany',
      camera: [{at: 0, center: [5.4, 48.6], zoom: 5.15, duration: 1.2}, {at: 4.15, center: [70, 42], zoom: 2.3, duration: 1}],
      elements: [
        {type: 'foodLand', area: 'fra', food: 'baguette', at: 'बैगेट'},
        {type: 'face', mood: 'smug', center: [1.6, 45.5], width: 250, at: 'ब्रेड', sfx: false},
        name('French **baguette**', [5.4, 48.6], -540, 'लंबी', 'है'),
        {type: 'poke', from: [-0.6, 47.2], to: [8.3, 50.6], at: 'जर्मनी', jab: 0.75},
        {type: 'face', mood: 'ouch', center: [10.8, 51.4], width: 235, at: 'उंगली'},
      ],
    },
    {
      say: 'जापान खुद को रोल करके एकदम साफ-सुथरा **सुशी** बन जाता है,',
      hero: 'Japan rolls once and lands as sushi',
      camera: [{at: 0, center: above(JAPAN, 1), zoom: 4.95, duration: 1.3}, {at: 'है', center: [18, 30], zoom: 1.9, duration: 1}],
      elements: [
        flag('jp', 'jpn', 0),
        {type: 'foodLand', area: 'jpn', food: 'sushi', enter: 'roll', at: 'करके', shine: 1.15},
        {type: 'face', mood: 'happy', center: [138.3, 36.2], width: 185, at: 'सुशी', sfx: false},
        name('Japanese\n**sushi**', JAPAN, -330, 'रोल', undefined, {dx: -190}),
      ],
    },
    {
      say: 'जबकि मेक्सिको एक क्रंची **टाको** बनकर समंदर किनारे चमकता है।',
      hero: 'the Mexican taco glints between two seas',
      camera: [{at: 0.35, center: above(MEXICO, 2), zoom: 4.3, duration: 1.3}, {at: 3.3, center: [5, 27], zoom: 1.9, duration: 1}],
      elements: [
        flag('mx', 'mex', 0),
        {type: 'foodLand', area: 'mex', food: 'taco', enter: 'pop', at: 'क्रंची', shine: 1.72},
        name('Mexican **taco**', MEXICO, -400, 'क्रंची'),
        {type: 'face', mood: 'happy', center: [-102.6, 23.6], width: 210, at: 'बनकर', sfx: false},
      ],
    },
    {
      say: 'अब बारी आती है **इंडिया** की, पूरा नक्शा एक गरमा-गरम मसालेदार **थाली** बन जाता है!',
      hero: 'all of India becomes a full thali',
      camera: [{at: 0.05, center: above(INDIA, 2.6), zoom: 4.4, duration: 1.4}],
      elements: [
        flag('in', 'ind', 0, undefined, undefined),
        name('**India**', INDIA, -630, 'इंडिया', 'गरमा-गरम', {size: 120}),
        {type: 'foodLand', area: 'ind', food: 'thali', at: 'गरमा-गरम', until: '+1'},
        {type: 'steam', center: [79, 24], spread: 430, count: 6, size: 74, at: 'मसालेदार'},
        name('Spicy **thali**', INDIA, -630, 'मसालेदार', undefined, {size: 120}),
      ],
    },
    {
      say: 'इससे इतनी तीखी भाप निकलती है कि सात समंदर पार **यूके** को भी पसीना आ जाता है।',
      hero: 'the steam crosses the map and the UK sweats',
      camera: [{at: 'इतनी', center: [40, 41], zoom: 2.75, duration: 1.2}, {at: 'समंदर', center: [-3, 55.3], zoom: 4.95, duration: 1.2}],
      elements: [
        {type: 'steam', path: [[79, 24], [50, 64], [-1.5, 53.5]], size: 46, duration: 1.1, at: 'भाप'},
        flag('gb', 'gbr', 'इतनी'),
        {type: 'face', mood: 'sweat', center: [-1.75, 52.7], width: 215, at: 'यूके'},
        name('UK **sweats**', [-3, 54.6], -470, 'यूके'),
      ],
    },
    {
      say: 'पर सबसे ज़्यादा टेंशन में आता है **तुर्की,**',
      hero: 'Turkey knows what is coming',
      camera: [{at: 0, center: above(TURKEY), zoom: 4.9, duration: 1.3}],
      elements: [
        flag('tr', 'tur', 0, '+1'),
        {type: 'face', mood: 'scared', center: [35.2, 39], width: 330, at: 'ज़्यादा'},
        name('**Turkey**', TURKEY, -330, 'टेंशन', undefined, {size: 120}),
      ],
    },
    {
      say: 'क्योंकि मैप पर वो सीधा एक भुनी हुई **टर्की** बन जाता है',
      hero: 'the country turns into a roast turkey',
      camera: [{at: 'मैप', center: [35.3, 41], zoom: 4.92, duration: 1.1}],
      elements: [
        {type: 'face', mood: 'scared', center: [35.2, 39], width: 330, at: 0, until: 'भुनी', sfx: false},
        {type: 'foodLand', area: 'tur', food: 'turkey', at: 'भुनी', until: 'video'},
        {type: 'shake', at: 'टर्की'},
        {type: 'steam', center: [35.5, 41.2], spread: 300, count: 4, size: 62, at: 'टर्की'},
        {type: 'face', mood: 'ouch', center: [35.2, 39], width: 300, at: 'टर्की', sfx: false},
        name('Roast **turkey**', [35.3, 39.6], -430, 'भुनी', undefined, {size: 120}),
      ],
    },
    {
      say: 'और चिल्लाता है, "यार, मैंने अपना नाम बदलकर **तुर्किये** कर लिया है!"',
      hero: 'the roast shouts, its old name is struck out',
      camera: [{at: 'चिल्लाता', center: [35.6, 40.9], zoom: 4.99, duration: 1.3}],
      elements: [
        {type: 'face', mood: 'shout', center: [35.2, 39], width: 370, at: 0.05, until: 'video'},
        {type: 'label', text: 'Turkey', center: [35.3, 39.4], dy: -440, size: 140, at: 'मैंने', until: 'video', swap: {word: 'Turkey', to: 'Türkiye', after: 0.5}},
        {type: 'label', text: 'UN name since **2022**', center: [35.3, 39.4], dy: 330, size: 72, at: 'तुर्किये', until: 'video'},
      ],
    },
  ],
};
