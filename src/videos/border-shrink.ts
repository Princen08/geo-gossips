import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const GONE = '#E62E2D';
const WORLD: {center: LngLat; zoom: number} = {center: [-4, 76], zoom: 2.5};
const CHILE: {center: LngLat; zoom: number} = {center: [-65, -39.6], zoom: 3.93};
const name = (text: string, center: LngLat, at: Element['at'], until?: Element['until'], size = 62): Element => ({type: 'label', sfx: 'typing', text, center, at, until, size});

export const borderShrink: VideoConfig = {
  id: 'border-shrink',
  title: 'If every border moved 100 km inwards',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: '#FFD60A',
  imagery: 'esri',
  brightness: 0.8,
  tail: 1.5,
  start: {center: [-59.5, -13.5], zoom: 3.33, pitch: 0, bearing: 0},
  areas: {
    chl: {country: 'CHL'}, arg: {country: 'ARG'}, bra: {country: 'BRA'}, per: {country: 'PER'}, bol: {country: 'BOL'}, pry: {country: 'PRY'}, ury: {country: 'URY'}, ecu: {country: 'ECU'},
    col: {country: 'COL'}, ven: {country: 'VEN'}, guy: {country: 'GUY'}, sur: {country: 'SUR'},
    gbr: {country: 'GBR'}, bel: {country: 'BEL'}, nld: {country: 'NLD'}, dnk: {country: 'DNK'}, jpn: {country: 'JPN'}, ind: {country: 'IND'}, rus: {country: 'RUS'}, can: {country: 'CAN'},
    gone: {file: 'shapes/shrink-gone.geojson'},
  },
  facts: [
    'IMAGINED map. Every number: own calculation, scripts/shapes/border-shrink.py. Natural Earth 1:10m borders (Indian view), great-circle distance of every place to its own border or coast, what is nearer than 100 km goes',
    'Chile: about 4,300 km long, 177 km wide on average (Britannica). 98.3 percent goes; a spot east of Antofagasta, up to 136 km from the border, stays. "Thinnest country" in the voice is loose: the Gambia is narrower, Chile is the narrowest of the long countries',
    'At 30 to 31 degrees south Chile is 130 to 142 km wide, so two strips of 100 km overlap',
    'Singapore, Monaco, Maldives: nothing left. 86 of 195 countries (193 UN members, Vatican, Palestine) go completely; North Korea and Jordan miss it by 1 km, the Philippines keep a spot, hence "85+"',
    'Belgium (deepest point 65 km from the border), Netherlands (69 km), Denmark: nothing left. UK keeps 0.5 percent, Japan 1.4 percent',
    'India keeps 60.6 percent. Distance to the border or coast: Mumbai 5, Goa 1, Chennai 2, Kolkata 47 km: gone. Delhi 277, Jaipur 368, Hyderabad 268, Bengaluru 263 km: stay. So more than "only Delhi and central India" is safe, and the map shows it',
    'Russia keeps 74.8, Canada 59.1 percent (its Arctic islands go). "Not even a scratch" in the voice is a joke, the true shares stand on the map',
  ],
  beats: [
    {
      say: 'अगर हर देश का बॉर्डर **100 किलोमीटर** अंदर सिकुड़ जाए, तो **चिली** एक सेकंड में गायब हो जाएगा!',
      hero: 'twelve flags of South America are eaten from the edges, then Chile vanishes within one second',
      elements: [
        {type: 'shrink', field: 'samerica', flags: {chl: 'cl', arg: 'ar', bra: 'br', per: 'pe', bol: 'bo', pry: 'py', ury: 'uy', ecu: 'ec', col: 'co', ven: 've', guy: 'gy', sur: 'sr'},
          at: -1, go: 'बॉर्डर', duration: 1.9, late: {chl: 'चिली'}, dust: ['chl'], centre: {chl: 0.308}},
        {type: 'hook', text: 'Every border\n−100 km', y: 275, until: 'तो'},
        {type: 'label', text: 'Chile: gone\nin **1 second**', center: [-42, -42], at: 'चिली', size: 80, dx: -50},
      ],
    },
    {
      say: 'सबसे पहले दुनिया का सबसे पतला देश चिली **धूल** बनकर उड़ जाता है,',
      hero: 'the Chilean flag turns to dust',
      camera: [{...CHILE, duration: 1.3}],
      elements: [
        {type: 'shrink', field: 'samerica', centre: {chl: 0.308}, flags: {chl: 'cl'}, at: 0, go: 'धूल', duration: 1.3, dust: ['chl']},
        {type: 'label', text: 'Only **177 km**\nwide', sub: 'on average', center: [-55, -30], at: 0.3, until: 'बनकर', size: 80},
        {type: 'flagBuddy', iso2: 'cl', mood: 'shocked', x: 705, y: 1010, width: 230, at: 'पतला', until: 'उड़'},
        {type: 'shake', at: 'धूल'},
      ],
    },
    {
      say: 'क्योंकि दोनों तरफ से 100-100 किलोमीटर कटते ही उसके पास कुछ बचता ही नहीं।',
      hero: 'two arrows of 100 km cross inside a country of 140 km',
      camera: [{center: [-70.85, -30.5], zoom: 7.35, duration: 1.4}, {at: 'कटते', ...CHILE, duration: 1.4}],
      elements: [
        {type: 'shrink', field: 'samerica', flags: {chl: 'cl'}, centre: {chl: 0.308}, at: 'कटते', go: -5, sfx: false},
        {type: 'shrink', field: 'chile-mid', flags: {chl: 'cl'}, centre: {chl: 0.308}, opacity: 0.55, at: 0.3, until: 'उसके', go: 'से', duration: 1.5},
        {type: 'measure', from: [-71.41, -30], to: [-70.374, -30], text: '100 km', at: 'तरफ', until: 'कटते', size: 76},
        {type: 'measure', from: [-71.341, -31], to: [-70.29, -31], text: '100 km', at: 1.9, until: 'कटते', size: 76},
        {type: 'label', text: '**98%** gone', center: [-55, -30], at: 'पास', size: 92},
      ],
    },
    {
      say: 'उसके साथ सिंगापुर, मोनाको और मालदीव भी पलक झपकते ही नक्शे से साफ हो जाते हैं।',
      hero: 'three tiny countries, then every country that disappears turns red',
      camera: [{center: [55.6, 34], zoom: 2.48, duration: 1.5}],
      elements: [
        {type: 'callout', sfx: 'typing', text: 'Singapore', center: [103.82, 1.35], at: 'सिंगापुर', until: 'नक्शे', size: 66, dx: -120, dy: -270},
        {type: 'callout', sfx: 'typing', text: 'Monaco', center: [7.42, 43.74], at: 'मोनाको', until: 'नक्शे', size: 66, dx: 110, dy: -240},
        {type: 'ring', center: [73.3, 3.6], width: 90, height: 130, at: 'मालदीव', until: 'नक्शे', sfx: false}, name('Maldives', [70, -10], 'मालदीव', 'नक्शे', 66),
        {type: 'fill', area: 'gone', color: GONE, opacity: 0.8, at: 'पलक', flash: false},
        {type: 'label', text: '**85+** countries gone', center: [55.6, 67], at: 'नक्शे', size: 82},
      ],
    },
    {
      // Britain is already in the picture, so it shrinks first and Japan follows: one journey east instead of two.
      say: 'यूरोप में बेल्जियम, नीदरलैंड्स और डेनमार्क **पूरी तरह खाली** हो जाते हैं, जबकि जापान और यूके सिकुड़कर बस पतली-सी लकीर जैसे रह जाते हैं।',
      hero: 'Belgium, the Netherlands and Denmark sink, Britain and Japan keep a dot',
      camera: [{center: [6, 53.2], zoom: 4.6, duration: 1.3}, {at: 5.55, center: [70, 50], zoom: 2.9, duration: 1.2}, {at: 6.05, center: [137.5, 37.6], zoom: 4.55, duration: 1.5}],
      elements: [
        {type: 'shrink', field: 'europe', flags: {gbr: 'gb', bel: 'be', nld: 'nl', dnk: 'dk'}, at: 0, until: 5.75, go: 'पूरी', duration: 1.1,
          show: {bel: 'बेल्जियम', nld: 'नीदरलैंड्स', dnk: 'डेनमार्क', gbr: 0.3}, late: {gbr: 'जबकि'}, dust: ['bel', 'nld', 'dnk']},
        name('Belgium', [3.4, 48.3], 'बेल्जियम', 'जबकि'), name('Netherlands', [12.6, 52.3], 'नीदरलैंड्स', 'जबकि'), name('Denmark', [9.5, 58.6], 'डेनमार्क', 'जबकि'),
        {type: 'label', text: 'UK\n**0.5%** left', center: [0.5, 60.2], at: 'जबकि', until: 5.7, size: 80},
        {type: 'shrink', field: 'japan', flags: {jpn: 'jp'}, at: 'पतली-सी', until: 9.2, go: 'रह', duration: 1},
        {type: 'label', text: 'Japan\n**1.4%** left', center: [131.5, 44], at: 'रह', until: 9.2, size: 80},
      ],
    },
    {
      say: 'अब ज़रा **इंडिया** देखो, हमारी पूरी कोस्टलाइन समंदर में **डूब जाती है!**',
      hero: 'the sea climbs over the whole coast of India',
      camera: [{at: 'देखो', center: [81, 22.4], zoom: 4.08, duration: 1.4}],
      elements: [
        {type: 'shrink', field: 'india', flags: {ind: 'in'}, at: 'इंडिया', until: '+2', go: 'समंदर', duration: 1.6},
        {type: 'label', text: 'Coast **under water**', center: [81, 3.6], at: 'समंदर', size: 76},
      ],
    },
    {
      say: '**मुंबई, गोवा, चेन्नई** और **कोलकाता** गायब हो जाते हैं,',
      hero: 'four big coastal cities, all in the new sea',
      camera: [{center: [80.3, 18], zoom: 4.65, duration: 1.1}],
      elements: [
        {type: 'icons', icon: 'cross', points: [[72.88, 19.08]], at: 'मुंबई', size: 0.55, sfx: false}, name('Mumbai', [71, 21.7], 'मुंबई', 'गायब', 58),
        {type: 'icons', icon: 'cross', points: [[73.83, 15.49]], at: 'गोवा', size: 0.55, sfx: false}, name('Goa', [71.4, 15.3], 'गोवा', undefined, 58),
        {type: 'icons', icon: 'cross', points: [[80.27, 13.08]], at: 'चेन्नई', size: 0.55, sfx: false}, name('Chennai', [84.6, 13], 'चेन्नई', undefined, 58),
        {type: 'icons', icon: 'cross', points: [[88.36, 22.57]], at: 'कोलकाता', size: 0.55, sfx: false}, name('Kolkata', [88.8, 20.2], 'कोलकाता', undefined, 58),
      ],
    },
    {
      say: 'और सिर्फ **दिल्ली** और **सेंट्रल इंडिया** ही सुरक्षित बचते हैं।',
      hero: 'the heart of India stays, in its flag',
      camera: [{center: [81, 22.4], zoom: 4.08, duration: 1.1}],
      elements: [
        {type: 'callout', sfx: 'typing', text: 'Delhi', center: [77.21, 28.61], at: 'दिल्ली', size: 70, dx: -230, dy: -200},
        {type: 'label', text: '**61%** of India left', center: [81, 3.6], at: 'ही', size: 80},
      ],
    },
    {
      say: 'और आखिर में **रूस और कनाडा** बड़े आराम से अपना नक्शा देखते हैं, क्योंकि ये इतने विशाल हैं कि 100 किलोमीटर कटने पर भी इन्हें एक खरोंच तक महसूस नहीं होती!',
      projection: 'globe', bend: 0.55,
      hero: 'two giants wave, lose their edges as well and are still giants',
      camera: [{...WORLD, duration: 1.6}, {at: 'क्योंकि', center: [92, 58], zoom: 3.1, duration: 1.4}, {at: 'इन्हें', ...WORLD, duration: 1.6}],
      elements: [
        {type: 'shrink', field: 'world', flags: {rus: 'ru', can: 'ca'}, at: 0.2, until: 'video', show: {rus: 'रूस', can: 'कनाडा'}, go: '100', duration: 1.4},
        {type: 'flagBuddy', iso2: 'ru', x: 745, y: 1240, width: 190, at: 'रूस', until: 'क्योंकि'}, {type: 'flagBuddy', iso2: 'ca', x: 245, y: 1240, width: 190, at: 'कनाडा', until: 'क्योंकि'},
        name('Russia', [88, 46], 'रूस', 'क्योंकि', 70), name('Canada', [-88, 46], 'कनाडा', 'क्योंकि', 70),
        {type: 'label', text: 'Russia\n**75%** left', center: [92, 30], at: '100', until: 'इन्हें', size: 88},
        {type: 'label', text: 'Canada\n**59%** left', center: [-80, 42], dx: 105, at: 'तक', until: 'video', size: 74}, {type: 'label', text: 'Russia\n**75%** left', center: [80, 42], dx: -20, at: 'महसूस', until: 'video', size: 74},
      ],
    },
  ],
};
