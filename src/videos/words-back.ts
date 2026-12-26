import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', UK: LngLat = [-2, 54];
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: string, opacity = 0.82): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
/** Members of the Arab League with land big enough to see. */
const ARAB = ['sa', 'ye', 'om', 'ae', 'iq', 'jo', 'kw', 'qa', 'eg', 'sd', 'ly', 'dz', 'ma', 'tn', 'sy', 'lb'];
const name = (text: string, center: LngLat, at: Element['at'], size = 90, more: {dx?: number; dy?: number; until?: string} = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size, ...more});

export const wordsBack: VideoConfig = {
  id: 'words-back',
  title: 'What if every country took its words back from English?',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [55, 54], zoom: 2.0, pitch: 0, bearing: 0},
  areas: {
    gb: {country: 'GBR'}, us: {country: 'USA'}, ca: {country: 'CAN'}, au: {country: 'AUS'}, nz: {country: 'NZL'}, ie: {country: 'IRL'}, in: {country: 'IND'}, fr: {country: 'FRA'}, jp: {country: 'JPN'}, de: {country: 'DEU'}, gr: {country: 'GRC'}, it: {country: 'ITA'},
    sa: {country: 'SAU'}, ye: {country: 'YEM'}, om: {country: 'OMN'}, ae: {country: 'ARE'}, iq: {country: 'IRQ'}, jo: {country: 'JOR'}, kw: {country: 'KWT'}, qa: {country: 'QAT'}, eg: {country: 'EGY'}, sd: {country: 'SDN'}, ly: {country: 'LBY'}, dz: {country: 'DZA'}, ma: {file: 'shapes/morocco.geojson'}, tn: {country: 'TUN'}, sy: {country: 'SYR'}, lb: {country: 'LBN'},
  },
  facts: [
    'IMAGINED, a joke: no country can take words back. Britain is only where the flights start',
    'Shampoo: Hindi champo, press or knead. Pajamas: Hindi/Urdu, from Persian pay + jama. Bungalow: Hindi/Urdu bangla, house in the Bengal style (Merriam-Webster). Jungle: Hindi jangal, Sanskrit jangala, dry land. Guru: Hindi, Sanskrit (Etymonline, Dictionary.com)',
    'Restaurant: French, in English since the early 1800s. Menu: French, small, detailed (Etymonline, Merriam-Webster). Ballet: from French, which took it from Italian balletto (Merriam-Webster, Wiktionary)',
    'Coffee: Arabic qahwa, through Turkish kahve. Sofa: Arabic suffa, through Turkish. Algebra: Arabic al-jabr, book by al-Khwarizmi, 9th century (Wikipedia, Dictionary.com, Wiktionary)',
    'Tsunami = harbour + wave, karaoke = empty + orchestra, emoji = picture + character, not from emotion (NPR, Science Friday, Wikipedia)',
    'Kindergarten: German, Froebel. Democracy: Greek demokratia, through Latin and French. Pizza: Italian, its deeper origin is disputed (Etymonline, Merriam-Webster). These three are not in the voiceover',
    'Over 60%: Finkenstaedt and Wolff, Ordered Profusion, 1973, 80,000 words of the Shorter Oxford Dictionary: French 28.3 + Latin 28.24 + Greek 5.32 = 61.9 percent, Germanic 25 (quoted by Wikipedia, book not seen). Counted by dictionary entries, not by use',
    'Almost empty and speechless are exaggerated: nearly all of the 100 most used English words are Old English (McCrum, The Story of English, quoted by Wikipedia)',
    'Dictionary page: 23 of 36 words leave = 64 percent. The 13 that stay come from Old English, hand among them',
    'Arab flags: 16 Arab League members, small ones left out. Morocco without Western Sahara, which is disputed',
    'London: three bubbles stand at large hotels (Royal Garden, Tower, St Pancras; a fourth house is the Park Lane Hilton), not named on screen, positions approximate',
  ],
  beats: [
    {
      say: 'अगर हर देश अपने उधार दिए शब्द वापस ले ले, तो इंग्लिश बोलने वाले एक सेकंड में **गूंगे** हो जाएंगे!',
      hero: 'three words fly out of Britain, then the English-speaking world goes silent',
      camera: [{at: 'तो', center: [13, 60], zoom: 1.42, pitch: 0, bearing: 0, duration: 1.1}],
      elements: [
        {type: 'hook', text: 'Give our words\nback!', y: 330, until: 'तो'},
        flag('gb', 'gb', 0), flag('in', 'in', 'वापस', 'तो'), flag('jp', 'jp', 'वापस', 'तो'), flag('ye', 'ye', 'वापस', 'तो'),
        {type: 'loan', words: [{text: 'Emoji', at: 0, to: [113, 47]}, {text: 'Shampoo', at: 0.15, to: [86, -6]}, {text: 'Coffee', at: 0.3, to: [33, -13]}], from: UK, to: UK, pull: 'वापस', size: 72, dx: 130, dy: 90, until: 'तो'},
        ...['us', 'ca', 'au', 'nz', 'ie'].map((c) => flag(c, c, 'इंग्लिश')),
        {type: 'label', text: '**Speechless**', center: [13, 78], at: 'गूंगे', size: 110, dy: -215},
        {type: 'bubble', text: '…', center: [-100, 42], at: 'गूंगे', size: 64}, {type: 'bubble', text: '…', center: [0, 54], at: 'हो', size: 64, sfx: false}, {type: 'bubble', text: '…', center: [134, -24], at: 'जाएंगे', size: 64, sfx: false},
      ],
    },
    {
      say: 'सबसे पहले **इंडिया** मुस्कुराता है और इंग्लिश से शैंपू, पजामा, जंगल, गुरु और बंगला वापस खींच लेता है।',
      hero: 'India smiles, then five words fly from Britain to India',
      camera: [{center: [80, 23], zoom: 3.7, duration: 1.1}, {at: 'और', center: [38, 50], zoom: 2.55, duration: 1}],
      elements: [
        flag('in', 'in', 'पहले'), flag('gb', 'gb', 0),
        name('India', [80, 36], 'इंडिया', 110, {until: 'और', dy: -60}),
        {type: 'flagBuddy', iso2: 'in', mood: 'happy', center: [80, 21], width: 330, at: 'मुस्कुराता', until: 'इंग्लिश'},
        {type: 'loan', words: [{text: 'Shampoo', at: 'शैंपू'}, {text: 'Pajamas', at: 'पजामा'}, {text: 'Jungle', at: 'जंगल'}, {text: 'Guru', at: 'गुरु'}, {text: 'Bungalow', at: 'बंगला'}], from: UK, to: [79, 22], pull: 'वापस', size: 74, dx: 110, dy: -430, tdx: -90, tdy: -480, flight: 0.6, at: 'शैंपू'},
      ],
    },
    {
      say: 'अब विदेशियों को समझ ही नहीं आ रहा कि बाल धोने के लिए किस चीज़ का नाम लें!',
      hero: 'a shampoo bottle loses its name',
      elements: [{type: 'card', component: 'NoName', full: true, ticks: true, marks: ['विदेशियों', 'किस']}],
    },
    {
      say: 'उधर **फ्रांस** अपना रेस्टोरेंट, मेनू और बैले वापस ले लेता है, जिससे',
      hero: 'three words cross the Channel',
      camera: [{center: [-0.5, 53], zoom: 4.3, duration: 0.9}],
      elements: [
        flag('fr', 'fr', 0.2), flag('gb', 'gb', 0),
        name('France', [2.5, 46.8], 'फ्रांस', 84, {until: 'वापस'}),
        {type: 'loan', words: [{text: 'Restaurant', at: 'रेस्टोरेंट'}, {text: 'Menu', at: 'मेनू'}, {text: 'Ballet', at: 'बैले'}], from: UK, to: [2.5, 46.8], pull: 'वापस', size: 88, dx: 40, dy: -370, tdx: 0, tdy: 160, flight: 0.6, at: 'रेस्टोरेंट'},
      ],
    },
    {
      say: 'लंदन के सारे बड़े होटल एक झटके में **खामोश** हो जाते हैं।',
      hero: 'the big hotels of London go silent',
      camera: [{center: [-0.131, 51.512], zoom: 11.8, duration: 1.7}],
      elements: [
        {type: 'icons', icon: 'house', size: 1.3, points: [[-0.188, 51.5027], [-0.126, 51.5299], [-0.0737, 51.5065], [-0.15, 51.5055]], at: 'बड़े', until: 'खामोश'},
        {type: 'label', text: 'London **hotels**', center: [-0.131, 51.512], at: 'बड़े', size: 100, dy: -440},
        {type: 'shake', at: 'खामोश'},
        {type: 'bubble', text: '…', center: [-0.188, 51.5027], at: 'खामोश', size: 64, sfx: false}, {type: 'bubble', text: '…', center: [-0.0737, 51.5065], at: 'हो', size: 64}, {type: 'bubble', text: '…', center: [-0.126, 51.5299], at: 'जाते', size: 64},
      ],
    },
    {
      say: 'तभी **अरब देश** कॉफी, सोफा और अलजेब्रा वापस खींच लेते हैं, और',
      hero: 'sixteen Arab flags, three words',
      camera: [{center: [22, 40], zoom: 3.0, duration: 1.6}],
      elements: [
        flag('gb', 'gb', 'देश'), ...ARAB.map((c) => flag(c, c, 'अरब', undefined, 0.8)),
        name('Arab world', [24, 4], 'अरब', 84, {until: 'खींच'}),
        {type: 'loan', words: [{text: 'Coffee', at: 'कॉफी'}, {text: 'Sofa', at: 'सोफा'}, {text: 'Algebra', at: 'अलजेब्रा'}], from: UK, to: [52, 14], pull: 'वापस', size: 88, dx: 60, dy: -290, tdx: -20, tdy: 50, flight: 0.6, at: 'कॉफी'},
      ],
    },
    {
      say: '**जापान** अपना सुनामी, कराओके और इमोजी लेकर निकल लेता है।',
      hero: 'the camera flies with the words to Japan',
      camera: [{center: [68, 48], zoom: 1.95, duration: 0.8}, {at: 'लेकर', center: [138, 37], zoom: 4.1, duration: 1.05}],
      elements: [
        flag('gb', 'gb', 0), flag('jp', 'jp', 'जापान', undefined, 0.9), name('Japan', [130, 52], 'जापान', 80, {until: 'लेकर'}),
        {type: 'loan', words: [{text: 'Tsunami', at: 'सुनामी'}, {text: 'Karaoke', at: 'कराओके'}, {text: 'Emoji', at: 'इमोजी'}], from: UK, to: [138, 37], pull: 'लेकर', size: 88, dx: 150, dy: -300, tdx: 0, tdy: 290, flight: 0.9, at: 'सुनामी'},
      ],
    },
    {
      say: 'अब बिना इमोजी के चैटिंग कैसे होगी?!',
      hero: 'a chat loses its emoji',
      elements: [{type: 'card', component: 'ChatNoEmoji', full: true, ticks: true, marks: ['के']}],
    },
    {
      say: 'और आखिर में जब **जर्मनी, ग्रीस और इटली** भी अपने शब्द वापस मांग लेते हैं,',
      hero: 'three flags light up, three words go three ways',
      camera: [{center: [10, 50.5], zoom: 3.65, duration: 1.0}],
      elements: [
        flag('gb', 'gb', 0), flag('de', 'de', 'जर्मनी', undefined, 0.9), flag('gr', 'gr', 'ग्रीस', undefined, 0.9), flag('it', 'it', 'इटली', undefined, 0.9),
        {type: 'loan', words: [{text: 'Kindergarten', at: 'जर्मनी', to: [15, 55]}, {text: 'Democracy', at: 'ग्रीस', to: [21.5, 34.6]}, {text: 'Pizza', at: 'इटली', to: [7.5, 40]}], from: UK, to: UK, pull: 'शब्द', size: 78, dx: 50, dy: -300, at: 'जर्मनी'},
      ],
    },
    {
      say: 'तो बेचारे यूके और अमेरिका की डिक्शनरी लगभग **खाली** हो जाती है,',
      hero: 'the borrowed words fly off the page',
      elements: [{type: 'card', component: 'Dictionary', full: true, ticks: true, marks: ['अमेरिका', 'खाली']}],
    },
    {
      say: 'और वो बस हाथ हिलाकर **इशारों** में बात करते रह जाते हैं!',
      hero: 'Britain and America wave their hands without a word',
      camera: [{center: [-50, 50], zoom: 2.0, duration: 0.9}],
      elements: [
        flag('gb', 'gb', 0), flag('us', 'us', 0),
        {type: 'flagBuddy', iso2: 'us', mood: 'shocked', center: [-97, 37], width: 250, at: 'हाथ', until: 'video'}, {type: 'flagBuddy', iso2: 'gb', mood: 'shocked', center: [-4, 53], width: 250, at: 'हिलाकर', until: 'video'},
        {type: 'bubble', text: '…', center: [-97, 58], at: 'बात', until: 'video', size: 64}, {type: 'bubble', text: '…', center: [-4, 66], at: 'रह', until: 'video', size: 64, sfx: false},
        {type: 'label', text: 'Only **hands** left', center: [-50, 20], at: 'इशारों', until: 'video', size: 104, dy: 70},
      ],
    },
  ],
};
