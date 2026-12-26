import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', RED = '#E62E2D', WATER = '#00E5FF';
const WORLD: {center: LngLat; zoom: number} = {center: [13, 68], zoom: 1.42};
const UGANDA: LngLat = [32.4, 1.3], JAPAN: LngLat = [138, 36.5], INDIA: LngLat = [79, 22], URUGUAY: LngLat = [-56, -32.8], GREECE: LngLat = [22, 39.3], MOSCOW: LngLat = [37.6, 55.75], SPAIN: LngLat = [-3.7, 40.2];
const flag = (area: string, iso2: string, at: Element['at'], more: {opacity?: number; until?: string} = {}): Element => ({type: 'flag', area, iso2, at, opacity: 0.85, sfx: false, ...more});
const singer = (iso2: string, center: LngLat, at: Element['at'], width: number, more: Partial<Extract<Element, {type: 'flagBuddy'}>> = {}): Element => ({type: 'flagBuddy', iso2, center, at, width, mood: 'sing', ...more});
/** Sound waves: rings that keep leaving a place. */
const sound = (points: LngLat[], km: number, at: Element['at'], color = KEY): Element => ({type: 'quake', points, km, at, color, sfx: false});

export const anthemVolume: VideoConfig = {
  id: 'anthem-volume',
  title: 'If every country played its anthem at full volume',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 1.8,
  start: {...WORLD, zoom: 1.34, pitch: 0, bearing: 0},
  areas: {
    uga: {country: 'UGA'}, jpn: {country: 'JPN'}, ind: {country: 'IND'}, pak: {country: 'PAK'}, npl: {country: 'NPL'}, btn: {country: 'BTN'}, bgd: {country: 'BGD'}, lka: {country: 'LKA'},
    ury: {country: 'URY'}, grc: {country: 'GRC'}, rus: {file: 'shapes/small-russia.geojson'}, esp: {country: 'ESP'},
  },
  facts: [
    'A JOKE with real lengths: countries do not sing, sound does not carry that far, and the reactions of neighbours are invented',
    'Uganda 8 bars and Japan 11 bars of music, among the shortest anthems: Wikipedia, "Oh Uganda, Land of Beauty"; Stars and Stripes Okinawa, "Kimigayo"',
    'DISPUTED: the narration gives both about half a minute. Kimigayo is given as under 45 s (Tokyo Weekender), about 50 s (Stars and Stripes) or 60 s, because it is played slowly. The picture therefore shows bars of music, not seconds',
    'India: full version about 52 seconds: Ministry of Home Affairs, Orders relating to the National Anthem; knowindia.gov.in',
    'Uruguay: 105 bars, the longest by duration, about four and a half to six minutes in full: Wikipedia; almost five minutes: Classic FM. Bars in the picture: 52 s and 300 s, to scale',
    'Greece: Hymn to Liberty has 158 stanzas; normally only the first two are used as the anthem: Wikipedia, GreekReporter',
    'Spain: Marcha Real has no official lyrics; words approved under Franco were dropped in 1978, earlier ones were written in the 1920s: Wikipedia, Classic FM. So "no official lyrics" on screen. Bosnia and Herzegovina, Kosovo and San Marino have none either',
  ],
  beats: [
    {
      say: 'अगर हर देश अपना नेशनल एंथम फुल वॉल्यूम पर बजाए, तो **स्पेन** सबसे अजीब हरकत करेगा!',
      hero: 'flags all over the world sing at once, then the camera dives to Spain',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.2}, {at: 'पर', center: [-3.7, 41.5], zoom: 4.5, duration: 1.6, ease: 'dive'}],
      elements: [
        {type: 'hook', text: 'Every anthem\nfull volume', y: 330, until: 'पर'},
        {...sound([[-98, 40], [-52, -12], [24, -29], [134, -25], [104, 35]], 1700, 0), until: 'पर'},
        singer('us', [-98, 40], 0, 170, {dx: 70, until: 'पर', sfx: false}), singer('br', [-52, -12], 0.1, 170, {until: 'पर'}), singer('za', [24, -29], 0.25, 170, {until: 'पर'}), singer('au', [134, -25], 0.4, 170, {dx: -50, until: 'पर'}), singer('cn', [104, 35], 0.55, 170, {until: 'पर'}),
        flag('esp', 'es', 'स्पेन'), {type: 'label', text: 'But **Spain?**', center: SPAIN, at: 'स्पेन', dy: -330, size: 112},
      ],
    },
    {
      say: 'सबसे पहले **युगांडा** और **जापान** लगभग आधे मिनट में ही अपना नेशनल एंथम खत्म करके चुपचाप बैठ जाते हैं।',
      hero: 'Uganda and Japan sing, stop, and sit down with closed eyes',
      camera: [{center: [81, 18], zoom: 2.35, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {...sound([UGANDA, JAPAN], 1500, 'जापान'), until: 'खत्म'}, {type: 'label', text: 'Two of the **shortest**', center: [81, 18], at: 'आधे', until: 'चुपचाप', dy: 420, size: 84},
        flag('uga', 'ug', 'युगांडा'), flag('jpn', 'jp', 'जापान'),
        singer('ug', UGANDA, 'युगांडा', 220, {dx: 60, dy: -130, then: {mood: 'quiet', at: 'चुपचाप'}}), singer('jp', JAPAN, 'जापान', 220, {dx: -40, dy: -170, then: {mood: 'quiet', at: 'चुपचाप'}}),
        {type: 'label', text: 'Uganda', sub: '**8** bars of music', center: UGANDA, at: 'युगांडा', dx: 80, dy: 90, size: 72}, {type: 'label', text: 'Japan', sub: '**11** bars of music', center: JAPAN, at: 'जापान', dx: -60, dy: 90, size: 72},
      ],
    },
    {
      say: 'इधर **इंडिया** एकदम परफेक्ट **बावन सेकंड** में अपना एंथम पूरा करता है, जिसकी गूंज पूरे साउथ एशिया में साफ सुनाई देती है।',
      hero: 'India in its flag, a clock runs to 52, then sound waves cross South Asia',
      camera: [{center: [80, 22.5], zoom: 3.95, pitch: 0, bearing: 0, duration: 1.4}, {at: 'जिसकी', center: [80, 20], zoom: 3.6, duration: 1.3}],
      elements: [
        flag('ind', 'in', 'इंडिया'),
        {type: 'counter', value: 52, suffix: ' sec', at: 'बावन', until: 'जिसकी', y: 300},
        sound([INDIA], 2300, 'गूंज'),
        ...([['pak', 'साउथ'], ['npl', 'एशिया'], ['bgd', 'साफ'], ['btn', 'सुनाई'], ['lka', 'सुनाई']] as const).map(([area, at]): Element => ({type: 'fill', area, color: WATER, opacity: 0.4, at})),
        {type: 'label', text: 'All over **South Asia**', center: INDIA, at: 'साउथ', dy: -440, size: 84},
      ],
    },
    {
      say: 'पर असली सिरदर्द शुरू होता है **उरुग्वे** और **ग्रीस** से!',
      hero: 'two loud singers on two sides of the Atlantic',
      camera: [{center: [-20, 5], zoom: 2.55, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'label', text: 'The **headache**', center: [-20, 5], at: 0.4, dx: -90, dy: -95, size: 84},
        flag('ury', 'uy', 'उरुग्वे'), flag('grc', 'gr', 'ग्रीस'), sound([URUGUAY, GREECE], 1900, 'उरुग्वे', RED),
        singer('uy', URUGUAY, 'उरुग्वे', 230, {dx: 20, dy: -130}), singer('gr', GREECE, 'ग्रीस', 230, {dx: -20, dy: -140}),
        {type: 'label', text: 'Uruguay', center: URUGUAY, at: 'उरुग्वे', dx: 40, dy: 90, size: 80}, {type: 'label', text: 'Greece', center: GREECE, at: 'और', dy: 90, size: 80},
      ],
    },
    {
      say: 'उरुग्वे का एंथम पूरे **पाँच मिनट** तक बजता रहता है,',
      hero: 'India stops at 52 seconds, the bar of Uruguay runs on and on',
      elements: [
        {type: 'board', slide: 'right'},
        {type: 'card', component: 'AnthemRace', full: true, at: 0, marks: ['मिनट'], sfx: false},
        {type: 'flagBuddy', iso2: 'uy', x: 497, y: 1160, width: 330, mood: 'sing', at: 0.3},
      ],
    },
    {
      say: 'और ग्रीस के पास तो **एक सौ अट्ठावन** छंद हैं, सुन-सुनकर पड़ोसी देश अपने कान बंद कर लेते हैं!',
      hero: 'Greece sings 158 stanzas, its neighbours cover their ears',
      camera: [{center: [24.6, 39.6], zoom: 4.75, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        flag('grc', 'gr', 'ग्रीस'), sound([GREECE], 620, 'ग्रीस', RED), singer('gr', [22, 37.6], 'ग्रीस', 270, {dx: -20, dy: 150}),
        {type: 'counter', value: 158, suffix: ' stanzas', at: 'एक सौ', y: 330},
        singer('al', [20, 41.2], 'पड़ोसी', 150, {mood: 'ears', dx: -90, dy: -20}), singer('mk', [21.6, 41.6], 'पड़ोसी', 150, {mood: 'ears', dx: -20, dy: -200, sfx: false}), singer('bg', [25.3, 42.7], 'देश', 170, {mood: 'ears', dx: 50, dy: -10}), singer('tr', [30.5, 39.2], 'अपने', 190, {mood: 'ears'}),
      ],
    },
    {
      say: 'उधर **रशिया** का दमदार म्यूज़िक सुनकर पूरा यूरोप **अलर्ट** हो जाता है।',
      hero: 'red sound waves roll from Moscow over Europe',
      camera: [{center: [27, 53], zoom: 3.05, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        flag('rus', 'ru', 'रशिया'), {type: 'shake', at: 'दमदार'}, sound([MOSCOW], 3000, 'दमदार', RED),
        singer('ru', MOSCOW, 'रशिया', 290, {dx: 40, dy: 30}), {type: 'label', text: 'Russia', center: MOSCOW, at: 'रशिया', dx: 60, dy: 240, size: 92},
        {type: 'icons', icon: 'warning', points: [[-3.7, 40.4], [2.3, 48.8], [12.5, 42], [13.4, 52.5], [18, 59.3], [21, 48]], at: 'यूरोप', size: 1.3},
        {type: 'label', text: 'Europe **alert!**', center: [27, 53], at: 'पूरा', dy: -430, size: 92},
      ],
    },
    {
      say: 'और आखिर में बारी आती है **स्पेन** की, वो पूरा मुंह खोलकर गाना शुरू करता है... लेकिन एक भी शब्द **नहीं** निकलता!',
      hero: 'Spain opens its mouth wide, and nothing comes out',
      camera: [{center: [-3.7, 38.2], zoom: 4.6, pitch: 0, bearing: 0, duration: 1.7, ease: 'dive'}],
      elements: [
        flag('esp', 'es', 'बारी', {until: 'video'}), {type: 'label', text: '**Spain**', center: SPAIN, at: 'आती', until: 'पूरा', dy: -330, size: 120},
        {type: 'blur', at: 'वो', until: 'video', strength: 7},
        {type: 'flagBuddy', iso2: 'es', x: 497, y: 760, width: 520, mood: 'sing', at: 'पूरा', until: 'video', then: {mood: 'mute', at: 'लेकिन'}},
        {type: 'label', text: '**0** words', center: SPAIN, at: 'एक भी', dy: -400, size: 120},
      ],
    },
    {
      say: 'क्योंकि स्पेन के नेशनल एंथम में आज तक कोई **लिरिक्स** ही नहीं हैं!',
      hero: 'a karaoke line without words',
      elements: [
        {type: 'card', component: 'EmptyKaraoke', full: true, at: 'स्पेन', until: 'video', sfx: false},
        {type: 'label', text: 'No official **lyrics**', center: SPAIN, at: 'लिरिक्स', until: 'video', dy: -400, size: 96},
      ],
    },
  ],
};
