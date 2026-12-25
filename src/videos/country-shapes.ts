import type {Element, VideoConfig} from '../core/types.ts';

const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: string): Element => ({type: 'flag', area, iso2, at, until, opacity: 0.85, sfx: false});
const SIX: [string, string][] = [['ita', 'it'], ['chl', 'cl'], ['hrv', 'hr'], ['lka', 'lk'], ['aus', 'au'], ['chn', 'cn']];
const AWAKE: [string, string, number][] = [['mng', 'mn', 0], ['kor', 'kr', 0.05], ['jpn', 'jp', 0.12], ['kaz', 'kz', 0.2], ['npl', 'np', 0.25], ['mmr', 'mm', 0.3], ['vnm', 'vn', 0.36], ['ind', 'in', 0.44], ['tha', 'th', 0.5], ['phl', 'ph', 0.56], ['idn', 'id', 0.64]];

export const countryShapes: VideoConfig = {
  id: 'country-shapes',
  title: 'If every country became its own shape',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: '#FFD60A',
  imagery: 'esri',
  brightness: 0.86,
  tail: 1.3,
  start: {center: [12.6, 41.6], zoom: 4.95, pitch: 0, bearing: 0},
  areas: {ita: {country: 'ITA'}, chl: {country: 'CHL'}, arg: {country: 'ARG'}, hrv: {country: 'HRV'}, bih: {country: 'BIH'}, lka: {country: 'LKA'}, ind: {country: 'IND'}, aus: {country: 'AUS'}, chn: {country: 'CHN'},
    mng: {country: 'MNG'}, kaz: {country: 'KAZ'}, jpn: {country: 'JPN'}, tha: {country: 'THA'}, vnm: {country: 'VNM'}, idn: {country: 'IDN'}, mmr: {country: 'MMR'}, phl: {country: 'PHL'}, npl: {country: 'NPL'}, kor: {country: 'KOR'}},
  facts: [
    'A joke about outlines, not a claim: every shape is the real border (Natural Earth 1:10m, Indian viewpoint), only paint, faces and movement are added',
    'Bosnia keeps about 20 km of coast at Neum, between two parts of Croatia, so "the whole beach" is an exaggeration; the picture says 20 km left (Wikipedia, Neum: 20 km coastline)',
    'Dog and cat: Australia is cut along the real border of Western Australia, 129 degrees east',
    'Goal at the Strait of Gibraltar: drawn, not to scale. Sicily lies about 3 km from the toe of Italy (Strait of Messina)',
    'China uses one time zone, UTC+8, so 5 a.m. in Beijing is not 5 a.m. in all of Asia: part of the joke',
  ],
  beats: [
    {
      say: 'मैप को ध्यान से देखो, अगर हर देश अपनी **शेप** जैसा बन जाए, तो इटली सबसे पहले **किक** मारेगा!',
      hero: 'Italy in its flag, six countries light up, back to Italy: the leg swings',
      camera: [{at: 'देखो', center: [32, 24], zoom: 1.5, duration: 1.4}, {at: 'जाए', center: [12.6, 41.6], zoom: 4.95, duration: 1.5}],
      elements: [
        flag('ita', 'it', -0.7, '+1'), ...SIX.slice(1).map(([a, i]) => flag(a, i, 'अगर', 'पहले')),
        {type: 'hook', text: 'What if countries\nbecame their shape?', y: 330, until: 'जाए'},
        {type: 'shape', as: 'lean', area: 'ita', pole: [9.6, 45.4], degrees: 9, marks: ['किक'], at: 'सबसे', sfx: false},
        {type: 'label', text: 'Italy **kicks!**', center: [12.6, 48.9], at: 'तो', size: 104},
      ],
    },
    {
      say: 'इटली की शेप एक लंबे **बूट** जैसी है, तो वो सीधा लेदर का जूता बनकर सिसिली आइलैंड को **फुटबॉल** की तरह लात मार देता है। सीधा **गोल!**',
      hero: 'the real outline of Italy turns into a leather boot and kicks Sicily into a goal at Gibraltar',
      camera: [{at: 'बनकर', center: [3.6, 40.6], zoom: 4.5, duration: 1.4}],
      elements: [
        {type: 'border', area: 'ita', color: '#FFD60A', draw: 1.4, at: 'शेप', until: 'लेदर', sfx: 'ratchet'},
        {type: 'label', sfx: 'typing', text: "Italy's **boot**", center: [12.6, 48.9], at: 'लंबे', until: 'बनकर', size: 104},
        {type: 'shape', as: 'boot', area: 'ita', marks: ['लेदर', 'सिसिली', 'मार', 'सीधा गोल'], at: 'लेदर', sounds: [{at: 'मार', name: 'comic-punch-hit', volume: 0.42}, {at: 'सीधा गोल', name: 'fast-air-whoosh', volume: 0.3}]},
        {type: 'shake', at: 'मार', strength: 12},
        {type: 'label', sfx: 'typing', text: '**Sicily**', center: [14.1, 34.9], at: 'सिसिली', until: 'मार', size: 84},
        {type: 'label', text: '**GOAL!**', center: [0.4, 50.2], at: 'सीधा गोल', size: 160},
      ],
    },
    {
      say: 'साउथ अमेरिका में चिली एक तीखी लाल **मिर्च** बन गया, जिससे बगल में अर्जेंटीना का **मुंह** जलने लगा।',
      hero: 'Chile becomes a red chili, Argentina breathes fire',
      camera: [{center: [-66, -39], zoom: 3.85, duration: 1.5}, {at: 4.85, center: [-26, 6], zoom: 2.5, duration: 0.9}],
      elements: [
        flag('chl', 'cl', 0.3, 'लाल'), flag('arg', 'ar', 'जिससे', '+1'),
        {type: 'label', sfx: 'typing', text: 'Chile', center: [-79.6, -27.5], at: 'चिली', until: 'जलने', size: 92, swap: {word: 'Chile', to: 'Chili', after: 0.75}},
        {type: 'shape', as: 'chili', area: 'chl', marks: ['लाल'], at: 'लाल', until: '+1'},
        {type: 'shape', as: 'burning', area: 'arg', marks: ['का', 'बगल'], at: 'बगल', until: '+1', sounds: [{at: 'मुंह', name: 'steam-release-hiss', volume: 0.22}]},
        {type: 'label', sfx: 'typing', text: '**Argentina**', center: [-54.5, -46], at: 'बगल', size: 78},
      ],
    },
    {
      say: 'वहीं क्रोएशिया एक **बूमरैंग** बनकर बोस्निया का पूरा **बीच** घेर लेता है।',
      hero: 'Croatia flies a loop as a boomerang and lands around Bosnia',
      camera: [{at: 0.1, center: [16.6, 44.35], zoom: 6.55, duration: 1.45, ease: 'dive'}, {at: 3.75, center: [44, 30], zoom: 3.5, duration: 1.05}],
      elements: [
        flag('hrv', 'hr', 0, 'बूमरैंग'),
        {type: 'shape', as: 'boomerang', area: 'hrv', marks: ['बूमरैंग'], at: 'एक', sounds: [{at: 'बूमरैंग', name: 'deep-air-whoosh', volume: 0.32}]},
        {type: 'label', sfx: 'typing', text: '**Croatia**', center: [16.6, 47.35], at: 'क्रोएशिया', size: 104},
        flag('bih', 'ba', 'बोस्निया'),
        {type: 'ring', center: [17.6, 42.93], width: 150, height: 96, at: 'पूरा'}, {type: 'label', text: '**20 km** left', center: [16.35, 42.25], at: 'पूरा', size: 88},
      ],
    },
    {
      say: 'नीचे देखो, श्रीलंका इंडिया के पैरों के पास एक असली **आंसू** की बूंद बनकर लटक गया।',
      hero: 'Sri Lanka becomes a crying teardrop under India',
      camera: [{at: 0.15, center: [79.6, 9.7], zoom: 5.85, duration: 1.5}],
      elements: [
        flag('ind', 'in', 0), flag('lka', 'lk', 0.2, 'आंसू'),
        {type: 'label', sfx: 'typing', text: '**Sri Lanka**', center: [80.6, 4.2], at: 'श्रीलंका', until: 'असली', size: 96},
        {type: 'shape', as: 'tear', area: 'lka', marks: ['आंसू'], at: 'असली', until: '+1'},
        {type: 'label', text: 'Real **tear**', center: [77.1, 5.4], at: 'आंसू', size: 84},
      ],
    },
    {
      say: 'इंडिया झुककर पूछता है, "अरे भाई, **रो** क्यों रहा है?"',
      hero: 'India leans over and looks down at the tear',
      camera: [{center: [83.4, 20.6], zoom: 4.15, duration: 1.2}],
      elements: [
        {type: 'shape', as: 'lean', area: 'ind', pole: [77.55, 8.1], degrees: 10, face: [78.6, 26.4], at: 0.1, sfx: 'whoosh', sounds: [{at: 'झुककर', name: 'cartoon-squeak', volume: 0.16}]},
        {type: 'bubble', text: 'अरे भाई,\nरो क्यों रहा है?', center: [90, 27.5], at: '"अरे', size: 64},
      ],
    },
    {
      say: 'ऑस्ट्रेलिया की शेप ध्यान से देखो, लेफ्ट में एक **कुत्ता** और राइट में **बिल्ली** दिखती है! अब दोनों एक ही कॉन्टिनेंट के अंदर आपस में **लड़** रहे हैं।',
      hero: 'the dog and the cat inside Australia start to fight',
      camera: [{center: [134, -25.6], zoom: 3.72, duration: 1.5}],
      elements: [
        flag('aus', 'au', 0.3, 'और'),
        {type: 'label', sfx: 'typing', text: '**Australia**', center: [134, -4], at: 0.3, until: 'लेफ्ट', size: 88},
        {type: 'shape', as: 'dogcat', area: 'aus', marks: ['कुत्ता', 'बिल्ली', 'अब', 'लड़'], at: 'एक', sounds: [{at: 'लड़', name: 'punchy-slap-smack', volume: 0.4}, {at: 'दोनों', name: 'fast-air-whoosh', volume: 0.2}]},
        {type: 'label', text: '**Dog**', center: [119.6, -8.6], at: 'कुत्ता', until: 'अब', size: 112}, {type: 'label', text: '**Cat**', center: [146, -5.2], at: 'बिल्ली', until: 'अब', size: 112},
        {type: 'label', text: '**WOOF!**', center: [122.3, -7.4], at: 'दोनों', size: 92}, {type: 'label', text: '**MEOW!**', center: [147, -4.4], at: 'कॉन्टिनेंट', size: 92},
        {type: 'shake', at: 'लड़', strength: 7, sfx: false},
      ],
    },
    {
      say: 'और सबसे ज़्यादा शोर मचाता है **चीन,** क्योंकि मैप पर उसकी शेप एक बड़े **मुर्गे** जैसी है।',
      hero: 'the outline of China turns into a rooster',
      camera: [{center: [105, 36.5], zoom: 3.12, duration: 1.6}],
      elements: [
        {type: 'label', text: '**Loudest?**', center: [105, 60.5], at: 'सबसे', until: 'चीन', size: 88},
        flag('chn', 'cn', 'शोर', 'जैसी'), {type: 'label', sfx: 'typing', text: '**China**', center: [105, 60.5], at: 'चीन', until: 'एक', size: 116},
        {type: 'border', area: 'chn', color: '#FFD60A', draw: 1.2, at: 'मैप', until: 'मुर्गे', sfx: 'ratchet'},
        // 6.72 s: कुकड़ू-कू in the next beat. One figure from here to the end, so it never blinks
        {type: 'shape', as: 'rooster', area: 'chn', marks: ['मुर्गे', 6.72], at: 'बड़े', until: 'video'},
      ],
    },
    {
      say: 'सुबह 5 बजे वो इतनी ज़ोर से **कुकड़ू-कू** करता है',
      hero: 'five in the morning, the rooster throws back its head',
      grade: 'data',
      elements: [
        {type: 'label', text: '**5:00** AM', center: [105, -2], at: '5', until: 'कुकड़ू-कू', size: 128},
        {type: 'bubble', text: 'कुकड़ू-कू!', center: [127, 57], at: 'कुकड़ू-कू', size: 104},
        {type: 'shake', at: 'कुकड़ू-कू', strength: 6, sfx: false},
      ],
    },
    {
      say: 'कि पूरा **एशिया** जाग जाता है!',
      hero: 'the light returns and Asia wakes up, flag by flag',
      camera: [{center: [98, 29], zoom: 2.5, duration: 1.4}],
      elements: [
        ...AWAKE.map(([a, i, after]): Element => ({type: 'flag', area: a, iso2: i, at: 0.35 + after, until: 'video', opacity: 0.85})),
        {type: 'label', text: 'Asia **wakes up!**', center: [98, 70.5], at: 'जाग', until: 'video', size: 100},
      ],
    },
  ],
};
