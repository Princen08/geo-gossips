import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const GONE = '#E62E2D', KEY = '#FFD60A';
const WORLD: {center: LngLat; zoom: number} = {center: [13, 68], zoom: 1.42};
const JAPAN: LngLat = [138.4, 37.2], INDIA: LngLat = [79.3, 22.4], BHUTAN: LngLat = [90.45, 27.45], MOZ: LngLat = [37.6, -18.4], BRAZIL: LngLat = [-53.2, -10.8];
const LOST = ['europe', 'france', 'italy', 'germany', 'russia'];
const flag = (area: string, iso2: string, at: Element['at'], until?: Element['until'], opacity = 0.85): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const sea = (area: string, at: Element['at'], sound = true): Element => ({type: 'sea', area, at, until: 'video', ...(sound ? {} : {sfx: false as const})});

export const flagWorld: VideoConfig = {
  id: 'flag-world',
  title: 'If every country kept only what is on its flag',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 1.4,
  start: {center: [13, 68], zoom: 1.34, pitch: 0, bearing: 0},
  areas: {
    far: {file: 'shapes/flag-far.geojson'}, europe: {file: 'shapes/flag-europe.geojson'}, france: {file: 'shapes/flag-france.geojson'}, italy: {file: 'shapes/flag-italy.geojson'},
    germany: {file: 'shapes/flag-germany.geojson'}, russia: {file: 'shapes/flag-russia.geojson'}, leaf: {file: 'shapes/flag-leaf.geojson'}, canadaRest: {file: 'shapes/flag-canada-rest.geojson'},
    canada: {country: 'CAN'}, usa: {country: 'USA'}, china: {country: 'CHN'}, australia: {country: 'AUS'}, japan: {country: 'JPN'}, india: {country: 'IND'}, bhutan: {country: 'BTN'}, mozambique: {country: 'MOZ'}, brazil: {country: 'BRA'},
  },
  facts: [
    'IMAGINED world, a joke with one rule: only the things drawn on the national flag stay',
    'Flags without any object, only stripes, crosses or triangles: 57 of about 195 countries, 27% of the land without Antarctica: own look at every flag file and own sum on Natural Earth. The voice says "half the world" and "all of Europe"; the picture sinks only these 57. Spain, Portugal, Albania, Serbia and others have an emblem and stay',
    'France, Italy, Germany, Russia: plain tricolours',
    'Canada: maple leaf, cut from the flag file. Japan: red sun disc. India: Ashoka Chakra, 24 spokes. Bhutan: the thunder dragon Druk',
    'Mozambique: open book, hoe and a rifle with bayonet, generally taken to be an AK-47; the constitution does not name the gun: Wikipedia, Flag of Mozambique; CIA World Factbook. The tool is a hoe (kudal), the voice says phavda (spade)',
    'Brazil: 27 stars for 26 states and the Federal District, the sky over Rio de Janeiro on 15 November 1889: Wikipedia, Flag of Brazil. The United States flag has more stars (50), but not as a picture of the real sky',
  ],
  beats: [
    {
      say: 'सोचो, अगर हर देश सिर्फ़ वही रख सके जो उसके **फ्लैग** पर बना है,',
      hero: 'the big countries wear their flags',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        ...([['russia', 'ru', 0], ['usa', 'us', 0], ['canada', 'ca', 0.4], ['brazil', 'br', 0.8], ['china', 'cn', 1.2], ['australia', 'au', 1.6], ['india', 'in', 2]] as const).map(([a, c, at]) => flag(a, c, at)),
        {type: 'hook', text: "Keep only\nwhat's on\nyour flag", y: 340},
      ],
    },
    {
      say: 'तो **आधी दुनिया** एक सेकंड में ग़ायब हो जाएगी।',
      hero: 'every country with a plain flag glows red, then the far ones sink',
      elements: [
        {type: 'fill', area: 'far', color: GONE, opacity: 0.75, at: 'आधी', until: 'ग़ायब'}, ...LOST.map((area): Element => ({type: 'fill', area, color: GONE, opacity: 0.75, at: 'आधी', sfx: false})),
        {type: 'label', text: 'Gone in\n**1 second**', center: [13, 78], at: 'आधी', dy: -190, size: 96},
        sea('far', 'ग़ायब'), {type: 'shake', at: 'ग़ायब'},
      ],
    },
    {
      say: 'सबसे पहले, फ्रांस, इटली, जर्मनी और रूस गए,',
      hero: 'France, Italy, Germany and Russia sink one after the other',
      camera: [{center: [11, 48.5], zoom: 4.1, pitch: 0, bearing: 0, duration: 1.3}, {at: 'और', center: [52, 57], zoom: 2.75, duration: 1.2}],
      elements: [
        flag('france', 'fr', 0, 1.35), flag('italy', 'it', 0, 1.95), flag('germany', 'de', 0, 2.45), flag('russia', 'ru', 0.9, 3.3),
        sea('france', 1.35), sea('italy', 1.95), sea('germany', 2.45), sea('russia', 3.3),
        {type: 'label', text: 'France', center: [1.5, 47], at: 'फ्रांस', until: 'और', size: 72}, {type: 'label', text: 'Italy', center: [13, 42.8], at: 'इटली', until: 'रूस', size: 72},
        {type: 'label', text: 'Germany', center: [10.3, 52.6], at: 'जर्मनी', size: 72}, {type: 'label', text: '**Russia**', center: [64, 60], at: 'रूस', until: '+1', size: 84},
      ],
    },
    {
      say: 'क्योंकि इनके फ्लैग पर सिर्फ़ **पट्टियां** हैं, कोई चीज़ नहीं, पूरा यूरोप',
      hero: 'four plain flags on the table',
      elements: [{type: 'board', slide: 'right', at: 'इनके'}, {type: 'card', component: 'Stripes', full: true, at: 'इनके', marks: ['हैं']}],
    },
    {
      say: 'सीधा खाली **समंदर** बन गया।',
      hero: 'the sea closes over Europe and a cruise ship sails across it',
      camera: [{center: [18, 55], zoom: 3.45, pitch: 0, bearing: 0, duration: 1}],
      elements: [
        sea('europe', 0),
        {type: 'travel', points: [[1, 46.8], [13, 51], [25, 57]], src: 'library/cruise-ship.png', width: 210, at: 0.3, duration: 1.5},
        {type: 'label', text: 'Open **sea**', center: [18, 60], at: 'खाली', size: 100, dy: -30},
      ],
    },
    {
      say: 'कनाडा के पास अब सिर्फ़ एक बड़ा **मेपल का पत्ता** बचा है,',
      hero: 'Canada sinks, land in the shape of the leaf stays',
      camera: [{center: [-104, 60], zoom: 3.0, pitch: 0, bearing: 0, duration: 1.3}, {at: 'है', center: [40, 52], zoom: 1.75, duration: 1.1}],
      elements: [
        flag('canada', 'ca', 0, 'बड़ा'), sea('canadaRest', 'बड़ा'),
        {type: 'fill', area: 'leaf', color: '#D52B1E', opacity: 0.62, at: 'बड़ा', until: 'video'},
        {type: 'label', text: '**Maple leaf**', center: [-108, 49.4], at: 'मेपल', size: 96, dy: 110},
      ],
    },
    {
      say: 'और जापान? वो एक जलता हुआ लाल **सूरज** बन गया, जिससे पड़ोसी देश पसीने से तर हो गए।',
      hero: 'a burning red sun stands where Japan was, the neighbours sweat',
      camera: [{center: [137, 37.5], zoom: 4.3, pitch: 0, bearing: 0, duration: 1.5}, {at: 'जिससे', center: [126, 37], zoom: 3.75, duration: 1.2}],
      elements: [
        flag('japan', 'jp', 0.1, 'लाल', 0.95), {type: 'label', text: 'Japan', center: [134, 43.5], at: 'जापान', until: 'सूरज', size: 88, dx: -110}, sea('japan', 'लाल'),
        {type: 'sun', center: JAPAN, km: 900, at: 'लाल'}, {type: 'label', text: 'Just a **sun**', center: JAPAN, at: 'सूरज', until: 'पसीने', size: 92, dy: -330},
        {type: 'flagBuddy', iso2: 'kr', mood: 'sweat', center: [126.5, 34], width: 190, at: 'पड़ोसी'}, {type: 'flagBuddy', iso2: 'cn', mood: 'sweat', center: [113, 33], width: 230, at: 'देश'},
        {type: 'label', text: '**Too hot!**', center: [120, 44], at: 'पसीने', size: 96, dy: -60},
      ],
    },
    {
      say: 'इधर इंडिया के पूरे नक्शे पर अब एक विशाल नीला **अशोक चक्र** घूम रहा है, एकदम ज़बरदस्त बैलेंस,',
      hero: 'the Ashoka Chakra turns over the whole of India',
      camera: [{center: [82, 22.5], zoom: 4.0, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('india', 'in', 'इंडिया', 'नीला', 0.88), {type: 'fill', area: 'india', color: '#FFFFFF', opacity: 0.8, at: 'विशाल', flash: false, sfx: false},
        {type: 'sticker', src: 'flag/chakra.png', center: INDIA, width: 620, km: 1500, spin: 26, at: 'नीला'},
        {type: 'label', text: '**Ashoka Chakra**', center: [82, 36], at: 'अशोक', until: 'एकदम', size: 92, dy: -70}, {type: 'label', text: 'Perfect **balance**', center: [82, 36], at: 'एकदम', size: 92, dy: -70},
      ],
    },
    {
      say: 'वहीं ऊपर भूटान ने हिमालय पर एक असली **थंडर ड्रैगन** छोड़ दिया।',
      hero: 'the white dragon of the flag rises over the Himalaya',
      camera: [{center: [90.45, 27.55], zoom: 7.7, pitch: 38, bearing: 0, duration: 1.6, ease: 'dive'}],
      elements: [
        flag('bhutan', 'bt', 0.3, 'थंडर', 0.85), {type: 'label', text: 'Bhutan', center: BHUTAN, at: 'भूटान', until: 'थंडर', size: 92, dy: -330},
        {type: 'sticker', src: 'flag/dragon.png', center: BHUTAN, width: 850, enter: 'rise', at: 'असली'}, {type: 'border', area: 'bhutan', color: '#FFFFFF', at: 'असली', draw: 0.9, sfx: false},
        {type: 'label', text: '**Thunder Dragon**', center: BHUTAN, at: 'थंडर', size: 90, dy: -430},
      ],
    },
    {
      say: 'पर सबसे ख़तरनाक स्टार्टर पैक मिला **मोज़ाम्बिक** को, उसके फ्लैग पर',
      hero: 'Mozambique in its flag',
      camera: [{center: [36, -17], zoom: 4.35, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [flag('mozambique', 'mz', 'स्टार्टर', undefined, 0.9), {type: 'label', text: '**Mozambique**', center: [36, -9], at: 'मिला', size: 100, dy: -110}, {type: 'sticker', src: 'flag/mz-emblem.png', center: [36.2, -16.6], width: 300, km: 720, at: 'मोज़ाम्बिक'}],
    },
    {
      say: 'एक किताब, एक फावड़ा और एक **AK47** है, अब कोई पड़ोसी',
      hero: 'a toy pack: book, hoe and rifle from the flag',
      elements: [{type: 'board', slide: 'right'}, {type: 'card', component: 'StarterPack', full: true, marks: ['किताब', 'फावड़ा', 'AK47']}],
    },
    {
      say: 'उससे पंगा नहीं लेगा।',
      hero: 'the emblem stands in the sea, stop signs on the neighbours',
      camera: [{center: [34, -17.5], zoom: 4.35, pitch: 0, bearing: 0, duration: 0.9}],
      elements: [
        sea('mozambique', 0), {type: 'sticker', src: 'flag/mz-emblem.png', center: MOZ, width: 400, km: 1250, at: 0},
        {type: 'icons', icon: 'stop', points: [[33.6, -10.6], [27, -14], [28.6, -19.6], [31.2, -26.6]], size: 1.25, at: 'उससे'},
        {type: 'label', text: '**Nobody** dares', center: [34, -6], at: 'उससे', size: 96, dy: -80},
      ],
    },
    {
      say: 'और आख़िर में असली विनर निकला **ब्राज़ील,**',
      hero: 'the Brazilian flag lights up',
      camera: [{center: [-54, -13], zoom: 3.4, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [flag('brazil', 'br', 0.5, undefined, 0.9), {type: 'label', text: 'Winner: **Brazil**', center: [-54, 9], at: 'असली', size: 96, dy: -90}],
    },
    {
      say: 'क्योंकि उसके फ्लैग पर पूरा रात का आसमान और **27** तारे हैं,',
      hero: 'the night sky of the flag grows over the country, its stars light up',
      grade: 'data',
      elements: [
        flag('brazil', 'br', 0, undefined, 0.9), {type: 'sticker', src: 'flag/br-sky.png', center: BRAZIL, width: 760, km: 3300, at: 'पूरा'},
        {type: 'label', text: '**Night sky**', center: [-54, 9], at: 'पूरा', until: 'और', size: 96, dy: -90},
        {type: 'stars', center: BRAZIL, km: 3300, at: 'और'}, {type: 'label', text: '**27** stars', center: [-54, 9], at: 'और', size: 110, dy: -90},
      ],
    },
    {
      say: 'यानी अब पूरा स्पेस ब्राज़ील का।',
      hero: 'the stars leave the flag and fill the space round the Earth',
      projection: 'globe',
      camera: [{center: [-58, 4], zoom: 2.05, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        flag('brazil', 'br', 0, 'video', 0.9), {type: 'stars', center: BRAZIL, km: 3300, spread: true, at: 0, until: 'video'},
        {type: 'label', text: 'All of **space**', center: [-58, 4], at: 'स्पेस', until: 'video', size: 118, dy: -480},
      ],
    },
  ],
};
