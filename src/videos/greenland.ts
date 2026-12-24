import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/greenland/scenes.ts.txt and script.txt by drafts/greenland/build.py: change those, not this file.
const NUUK: LngLat = [-51.72, 64.18], THULE: LngLat = [-68.7, 76.53], CAMP: LngLat = [-61.13, 77.17], NARSARSUAQ: LngLat = [-45.43, 61.16], MESTERSVIG: LngLat = [-23.92, 72.24], KVANE: LngLat = [-45.98, 60.97], CPH: LngLat = [12.57, 55.68], NYC: LngLat = [-74.0, 40.71];
/** Eastern Settlement, reached from western Iceland round Cape Farewell. */
const ERIK: LngLat[] = [[-23.5, 65.1], [-31, 63.6], [-40.5, 60.6], [-43.6, 59.2], [-46.8, 60.1], [-45.9, 60.8]];
const EGEDE: LngLat[] = [[4.8, 60.4], [-8, 61.3], [-28, 60], [-43.8, 58.9], [-51, 61.5], [-52.3, 64]];
/** Rough course from the published map, about 750 km, not a survey line. */
const CANYON: LngLat[] = [[-43.5, 74.9], [-46, 76.1], [-50, 77.4], [-54.5, 78.6], [-58.5, 79.8], [-60.8, 80.7]];
/** Kola peninsula to Washington, one possible great circle. */
const MISSILE: LngLat[] = [[33.4, 68.9], [-77.04, 38.9]];
const GAP: LngLat[][] = [[[-32.5, 68.1], [-28, 67], [-24.3, 65.8]], [[-14, 64.4], [-10, 62.5], [-7, 61], [-5, 58.7]]];
const SUB: LngLat[] = [[24, 72.5], [8, 71], [-1, 67], [-8, 63.6], [-14.5, 61], [-22, 56.5]];
const RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', GOOD = '#32D74B', RIVAL = '#1E6BFF';
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: Element['until'], opacity = 0.82): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const G = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.82) => flag('grl', 'gl', at, until, opacity);
const missile = (at: Element['at'], until?: Element['until']): Element => ({type: 'route', points: MISSILE, color: RED, glow: true, arrow: true, draw: 1.6, at, until, sfx: 'ratchet'});
const gap = (at: Element['at'], until?: Element['until']): Element[] => GAP.map((points, i) => ({type: 'route', points, color: WATER, glow: true, draw: 1, at, until, sfx: i ? false : 'ratchet'}));
const EIGHT: [string, string][] = [['dnk', 'dk'], ['nor', 'no'], ['swe', 'se'], ['fin', 'fi'], ['deu', 'de'], ['nld', 'nl'], ['fra', 'fr'], ['gbr', 'gb']];

export const greenland: VideoConfig = {
  id: 'greenland',
  title: 'Why does everyone want Greenland?',
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  captions: false,
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.86,
  sway: 0.45,
  tail: 2,
  wordsPerSecond: 2.5,
  start: {center: [-40, 71.5], zoom: 4.35, pitch: 0, bearing: 0},
  areas: {
    grl: {country: 'GRL'}, usa: {country: 'USA'}, rus: {country: 'RUS'}, dnk: {country: 'DNK'}, isl: {country: 'ISL'}, ind: {country: 'IND'}, nor: {country: 'NOR'}, swe: {country: 'SWE'}, fin: {country: 'FIN'},
    deu: {country: 'DEU'}, nld: {country: 'NLD'}, fra: {country: 'FRA'}, gbr: {country: 'GBR'}, africa: {file: 'geo/africa.json'},
  },
  facts: [
    'Sources of every claim: drafts/greenland/sources.md. Chapters 6 to 8 are news, recheck them before the final render',
    'Stadium drawing: 48% of the seats are taken, 56,945 people against 110,000 to 132,000 seats, depending on the source',
    'Ice drawing: 3,050 m of ice, towers of 828 m, bed 300 m below the sea, heights to scale. Shape simplified',
    'Canyon line: rough course after NASA SVS 4097, about 750 km. Grand Canyon 277 miles / 446 km along the river (National Park Service)',
    'Missile line: great circle from the Kola peninsula to Washington, one example. Other launch sites take other paths',
    'Tunnel lines under the ice (Project Iceworm) are a drawing of the idea, not a plan of the site',
    'Countries are drawn with the borders of today, also in the scenes of 1721 and 1940',
    'Norse voyage and the ship of Egede: rough courses. Vikings, soldiers and other figures are drawings',
    'Eight countries: Denmark, Norway, Sweden, France, Germany, United Kingdom, Netherlands, Finland (NPR, PBS, CBS, 17 January 2026)',
    'Tunnels closed faster than expected, likely one reason to leave Camp Century (Journal of Glaciology); project cancelled 1966',
    'Kalaallit Nunaat = land of the Kalaallit (Wikipedia, Wiktionary)',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'दुनिया का सबसे बड़ा टापू। और यहाँ रहने वाले? सिर्फ़ **सत्तावन हज़ार** लोग।', hero: 'Greenland in its own flag, filling the picture',
      camera: [{at: 'और', center: [-14, 71], zoom: 4.2, duration: 1.6}],
      elements: [G(), {type: 'label', text: "World's **largest** island", center: [-41, 60.2], at: 0.1, until: 'सत्तावन', size: 96, dy: 50}, {type: 'counter', value: 57000, caption: 'people live here', x: 1400, y: 470, at: 'सत्तावन'}],
    },
    {say: 'इतने कम, कि सब के सब नरेंद्र मोदी स्टेडियम में बैठ जाएँ, तो भी लगभग आधा स्टेडियम ख़ाली रहेगा।', hero: 'a stadium that stays half empty', elements: [{type: 'card', component: 'Stadium', full: true, marks: ['नरेंद्र', 'आधा'], at: 0.3}]},
    {
      say: 'फिर भी, अमेरिका इसे ख़रीदना चाहता था। एक बार नहीं, कई बार।', hero: 'the USA reaches for Greenland',
      camera: [{center: [-66, 56], zoom: 3.35, duration: 1.4}],
      elements: [G(0, '+0'), flag('usa', 'us', 'अमेरिका'), {type: 'route', points: [[-77, 38.9], NUUK], color: KEY, arrow: true, draw: 1, at: 'अमेरिका', sfx: 'ratchet'}, {type: 'label', text: 'USA wants to **buy** it', center: [-92, 27], at: 'ख़रीदना', size: 92}, {type: 'label', text: '**Again** and again', center: [-30, 38], at: 'कई', size: 92}],
    },
    {
      say: 'यहाँ बर्फ़ के नीचे एक **गुप्त शहर** बनाया गया था। और दो हज़ार छब्बीस में, इसी टापू को लेकर अमेरिका और यूरोप आमने-सामने आ गए।', hero: 'the hidden city, then two sides on the globe',
      camera: [{at: 'गुप्त', center: [-35, 54], zoom: 3.1, duration: 1.6}],
      elements: [{type: 'card', component: 'CampTease', full: true, at: 0.2, until: 'और'}, G('में', undefined), flag('usa', 'us', 'अमेरिका'), ...EIGHT.map(([a, i]) => flag(a, i, 'यूरोप')), {type: 'label', text: '**2026**', center: [-41, 78], at: 'छब्बीस', size: 110, dy: -90}, {type: 'label', text: 'USA', center: [-100, 25], at: 'अमेरिका', size: 84}, {type: 'label', text: 'Europe', center: [22, 38], at: 'यूरोप', size: 84}],
    },
    {say: 'आख़िर बर्फ़ के इस टापू में ऐसा क्या है?', hero: 'the island alone in the dark', camera: [{center: [-40, 71.5], zoom: 4.3, duration: 1.8}], elements: [{type: 'light', center: [-41, 72], radius: 430, at: 0.4}, {type: 'label', text: '**Why** Greenland?', center: [-41, 72], at: 'आख़िर', size: 120}]},
    {
      chapter: 'नक़्शे का धोखा', say: 'सबसे पहले, एक धोखा समझते हैं। आपके स्कूल वाले नक़्शे पर, ग्रीनलैंड लगभग अफ़्रीका जितना बड़ा दिखता है।', hero: 'the school map: two giants of the same size', projection: 'mercator',
      camera: [{center: [-8, 52], zoom: 1.78, duration: 1.6}],
      elements: [{type: 'label', text: 'A **trick**', center: [-120, 20], at: 'धोखा', until: 'आपके', size: 110}, G('ग्रीनलैंड', '+1'), {type: 'fill', area: 'africa', color: '#FF6B00', opacity: 0.6, at: 'अफ़्रीका'}, {type: 'label', text: 'Greenland', center: [-42, 73], at: 'ग्रीनलैंड', size: 72}, {type: 'label', text: 'Africa', center: [19, 5], at: 'अफ़्रीका', size: 80}, {type: 'label', text: '**Same size?**', center: [-100, 5], at: 'जितना', size: 96}],
    },
    {
      say: 'लेकिन असल में, अफ़्रीका इससे **चौदह गुना** बड़ा है।', hero: 'the true Greenland, tiny inside Africa',
      camera: [{center: [2, 28], zoom: 2.2, duration: 1.3}],
      elements: [{type: 'fill', area: 'africa', color: '#FF6B00', opacity: 0.6, at: 0, sfx: false, flash: false}, {type: 'lift', area: 'grl', to: [22, 6], color: '#EAF6FF', opacity: 0.88, duration: 1.6, at: 0.2}, {type: 'counter', value: 14, prefix: '×', caption: 'Africa is larger', center: [-32, 2], at: 'अफ़्रीका'}],
    },
    {
      say: 'वजह? धरती गोल है, और नक़्शा सपाट।', hero: 'the flat sheet bends into the Earth', projection: 'globe',
      camera: [{center: [-28, 48], zoom: 2.95, duration: 1.3}],
      elements: [G(0), {type: 'label', text: 'Earth is **round**', center: [-28, 12], at: 'धरती', size: 92}],
    },
    {
      say: 'गोल चीज़ को सपाट करो, तो ध्रुवों के पास की ज़मीन फैल जाती है।', hero: 'the Earth unrolls and Greenland swells', projection: 'mercator',
      camera: [{center: [-28, 52], zoom: 1.78, duration: 1.8}],
      elements: [G(0), {type: 'label', text: 'Flat map: poles **stretch**', center: [-28, 38], at: 'सपाट', size: 92}],
    },
    {
      say: 'अब ग्रीनलैंड को खिसका कर भारत के ऊपर रखते हैं। ये भारत का सिर्फ़ **दो तिहाई** है।', hero: 'Greenland slides over India at true size',
      camera: [{center: [66, 27], zoom: 3.35, duration: 1.8}],
      elements: [flag('ind', 'in', 'भारत'), {type: 'lift', area: 'grl', to: [79, 22.5], color: WATER, opacity: 0.88, duration: 1.8, at: 0.1}, {type: 'label', text: '**2/3** of India', center: [54, 9], at: 'ये', size: 88}],
    },
    {
      say: 'फिर भी, ये छोटा नहीं है। उत्तर से दक्षिण तक, क़रीब दो हज़ार छह सौ किलोमीटर।', hero: 'top to bottom in one line', projection: 'globe',
      camera: [{center: [-30, 71.5], zoom: 4.3, duration: 1.8}],
      elements: [G('ये'), {type: 'measure', from: [-43.9, 59.8], to: [-32, 83.6], at: 'उत्तर', size: 80}],
    },
    {
      say: 'और इतनी बड़ी जगह में, एक शहर से दूसरे शहर तक **कोई सड़क** नहीं जाती। एक भी नहीं।', hero: 'towns on the west coast without a line between them',
      camera: [{center: [-46, 67.9], zoom: 6.7, duration: 1.6}],
      elements: [{type: 'pin', text: 'Ilulissat', center: [-51.1, 69.22], at: 'शहर', side: 'left'}, {type: 'pin', text: 'Sisimiut', center: [-53.67, 66.94], at: 'दूसरे', side: 'left'}, {type: 'route', points: [[-51.1, 69.22], [-53.67, 66.94]], color: RED, dashed: true, draw: 0.8, at: 'सड़क'}, {type: 'x', center: [-52.45, 68.08], at: 'नहीं'}, {type: 'label', text: '**No road** between towns', center: [-41.5, 67.9], at: 'सड़क', size: 84}],
    },
    {
      say: 'जाना है? तो नाव लो, या हवाई जहाज़।', hero: 'a boat along the coast, a plane above it',
      elements: [{type: 'travel', points: [[-55.2, 66.6], [-55, 67.8], [-53.6, 69]], src: 'library/fishing-boat.png', width: 210, duration: 1.8, at: 0.2}, {type: 'travel', points: [[-50.7, 67.0], [-45, 68.2], [-37.5, 66.4]], src: 'library/propeller-plane.png', width: 300, duration: 1.8, at: 'हवाई'}],
    },
    {
      say: 'पर अगर यहाँ हर तरफ़ बर्फ़ है, तो इसका नाम ग्रीनलैंड किसने रखा?', hero: 'white island, green name',
      camera: [{center: [-41, 71.8], zoom: 4.3, duration: 1.6}],
      elements: [{type: 'fill', area: 'grl', color: '#dff1fb', texture: 'ice', at: 0.2}, {type: 'label', text: '**Green**land?', center: [-41, 72], at: 'ग्रीनलैंड', glow: GOOD, size: 130}],
    },
    {
      chapter: 'नाम की कहानी', say: 'कहानी एक हज़ार साल से भी ज़्यादा पुरानी है। एक वाइकिंग था, **एरिक द रेड।** उसे आइसलैंड से निकाल दिया गया था।', hero: 'a Viking thrown out of Iceland',
      camera: [{center: [-23, 64.6], zoom: 5.5, duration: 1.7}],
      elements: [{type: 'film', text: 'c. 985', at: 'साल'}, {type: 'sticker', src: 'library/viking.png', center: [-33, 64.2], width: 270, at: 'वाइकिंग', enter: 'rise'}, {type: 'label', text: 'Erik the **Red**', center: [-16.4, 66.5], at: 'एरिक', size: 96, dy: -20}, {type: 'label', text: 'Banished from Iceland', center: [-16.4, 63.1], at: 'आइसलैंड', size: 66, dy: 20}],
    },
    {
      say: 'वो पश्चिम की तरफ़ निकला, और इस टापू पर पहुँचा।', hero: 'the ship finds the new coast',
      camera: [{center: [-34, 63], zoom: 4.9, duration: 1.5}],
      elements: [{type: 'travel', points: ERIK, src: 'library/sailing-ship.png', width: 230, flip: true, duration: 2.6, at: 0.1}, {type: 'label', text: 'Iceland', center: [-18.8, 65], at: 0.1, size: 64}],
    },
    {
      say: 'पुरानी कहानियाँ कहती हैं, उसने जान-बूझकर इसका नाम ग्रीनलैंड रखा। क्योंकि नाम अच्छा होगा, तो लोग आएँगे।', hero: 'a name as an advertisement',
      camera: [{center: [-44.5, 62], zoom: 6.6, duration: 1.7}],
      elements: [{type: 'sticker', src: 'library/viking.png', center: [-51, 61.2], width: 270, at: 'उसने'}, {type: 'label', text: '**Green**land', center: [-42, 63.2], at: 'ग्रीनलैंड', glow: GOOD, size: 130}, {type: 'label', text: 'Good name, more **people**', center: [-42, 61.6], at: 'क्योंकि', size: 66}],
    },
    {
      say: 'और लोग आए भी। दक्षिण के हरे किनारों पर उन्होंने खेत बनाए, गाय पाली, चर्च बनाए।', hero: 'farm, cow, church on the green shore',
      camera: [{center: [-45.75, 60.95], zoom: 9.6, duration: 1.8}],
      elements: [{type: 'sticker', src: 'library/hut.png', center: [-46.25, 61.0], width: 260, at: 'खेत'}, {type: 'sticker', src: 'library/cow.png', center: [-45.78, 60.9], width: 240, at: 'गाय'}, {type: 'sticker', src: 'library/church-ruin.png', center: [-45.3, 61.02], width: 260, at: 'चर्च'}, {type: 'label', text: 'Green **southern** shore', center: [-45.75, 61.17], at: 'दक्षिण', size: 80}],
    },
    {
      say: 'फिर, वो **ग़ायब** हो गए। उनका आख़िरी लिखित सबूत, चौदह सौ आठ की एक शादी है। उसके बाद, ख़ामोशी।', hero: 'the settlement goes dark, one ruin is left', grade: 'data',
      elements: [{type: 'light', center: [-45.78, 60.83], radius: 300, at: 0}, {type: 'sticker', src: 'library/church-ruin.png', center: [-45.78, 60.86], width: 270, at: 0.3}, {type: 'label', text: '**Gone**', center: [-45.78, 61.12], at: 'ग़ायब', until: 'उनका', size: 120}, {type: 'label', text: '**1408**', center: [-45.78, 61.12], at: 'चौदह', size: 140, sub: 'last written record: a wedding'}],
    },
    {
      say: 'ठंड बढ़ी? व्यापार टूटा? या लोग चुपचाप लौट गए? इतिहासकार आज भी एकमत नहीं हैं।', hero: 'three possible answers, none proven', grade: 'data',
      camera: [{center: [-44, 62.4], zoom: 6.3, duration: 1.5}],
      elements: [{type: 'label', text: 'Colder?', center: [-53.5, 61.2], at: 'ठंड', size: 84}, {type: 'label', text: 'Trade lost?', center: [-44, 63.4], at: 'व्यापार', size: 84}, {type: 'label', text: 'Left quietly?', center: [-34.5, 61.2], at: 'लोग', size: 84}, {type: 'label', text: '**Nobody** knows', center: [-44, 60.2], at: 'इतिहासकार', size: 88}],
    },
    {
      say: 'लेकिन एक और समाज यहाँ टिका रहा। **इनुइट।** वो बर्फ़ से लड़े नहीं, उन्होंने बर्फ़ के साथ जीना सीखा। आज ग्रीनलैंड के ज़्यादातर लोग उन्हीं के वंशज हैं।', hero: 'the Inuit stay',
      camera: [{center: [-44, 69.6], zoom: 6.3, duration: 1.6}],
      elements: [{type: 'label', text: '**Inuit**', center: [-43, 72], at: 'इनुइट', size: 130}, {type: 'sticker', src: 'library/inuit-man.png', center: [-48.5, 69], width: 250, at: 'इनुइट', until: 'आज'}, {type: 'sticker', src: 'library/inuit-woman.png', center: [-44, 69], width: 250, at: 'वो', until: 'आज'}, {type: 'travel', points: [[-40, 67.8], [-34.5, 69.2]], src: 'library/dog-sled.png', width: 270, duration: 2, at: 'उन्होंने', until: 'आज'}, G('आज'), {type: 'label', text: 'Ancestors of **most** Greenlanders', center: [-43, 68.6], at: 'ज़्यादातर', size: 70}],
    },
    {
      say: 'फिर सत्रह सौ इक्कीस में, डेनमार्क के राजा की मंज़ूरी से, एक पादरी यहाँ आया।', hero: 'a priest sails in',
      camera: [{center: [-24, 62], zoom: 4.2, duration: 1.6}],
      elements: [{type: 'film', text: '1721', at: 'में'}, flag('dnk', 'dk', 'डेनमार्क', '+1'), {type: 'label', text: 'Denmark-Norway', center: [14, 52.5], at: 'डेनमार्क', size: 64}, {type: 'travel', points: EGEDE, src: 'library/sailing-ship.png', width: 200, flip: true, duration: 3.4, at: 'पादरी', until: '+1'}],
    },
    {
      say: 'वो खोए हुए वाइकिंग ढूँढ रहा था। वाइकिंग नहीं मिले, पर डेनमार्क का राज शुरू हो गया।', hero: 'he looks for Vikings, and a kingdom stays',
      elements: [{type: 'label', text: 'Looking for lost **Vikings**', center: [-24, 54], at: 'खोए', until: 'पर', size: 80}, flag('grl', 'dk', 'पर डेनमार्क'), {type: 'label', text: '**Danish** rule', center: [-24, 54], at: 'पर डेनमार्क', size: 92}],
    },
    {
      say: 'अब एक अजीब बात देखिए। ग्रीनलैंड की राजधानी नूक से, डेनमार्क साढ़े तीन हज़ार किलोमीटर दूर है। और **न्यूयॉर्क?** सिर्फ़ तीन हज़ार।', hero: 'two lines: the ruler is farther than the neighbour',
      camera: [{center: [-34, 56], zoom: 3.75, duration: 1.6}],
      elements: [G(0.2, '+1', 0.6), {type: 'pin', text: 'Nuuk', center: NUUK, at: 'नूक', side: 'left'}, {type: 'measure', from: NUUK, to: CPH, at: 'डेनमार्क', size: 68, color: WATER}, {type: 'measure', from: NUUK, to: NYC, at: 'न्यूयॉर्क', size: 68, color: KEY}, {type: 'pin', text: 'New York', center: NYC, at: 'न्यूयॉर्क', side: 'left'}],
    },
    {say: 'यानी राज यूरोप का, पर पड़ोस अमेरिका का। यही बात, आगे सारी मुसीबत की जड़ बनेगी।', hero: 'ruled from one side, neighbour of the other', elements: [flag('dnk', 'dk', 0.1), {type: 'label', text: 'Ruled from **Europe**', center: [6, 47], at: 'यूरोप', size: 76}, flag('usa', 'us', 'अमेरिका'), {type: 'label', text: 'Next to **America**', center: [-80, 30], at: 'अमेरिका', size: 76}, {type: 'border', area: 'grl', color: RED, draw: 1.2, at: 'मुसीबत', sfx: 'ratchet'}]},
    {
      chapter: 'बर्फ़ के नीचे', say: 'पर पहले, ज़रा इस बर्फ़ के नीचे झाँकते हैं। ग्रीनलैंड का क़रीब अस्सी प्रतिशत हिस्सा बर्फ़ से ढका है। कहीं-कहीं ये बर्फ़ **तीन किलोमीटर** से भी मोटी है।', hero: 'four fifths of the island are ice',
      camera: [{center: [-20, 71.5], zoom: 4.35, duration: 1.7}, {at: 'हिस्सा', zoom: 4.6, duration: 1.8}],
      elements: [{type: 'fill', area: 'grl', color: '#dff1fb', texture: 'ice', at: 'ग्रीनलैंड'}, {type: 'counter', value: 80, suffix: '%', caption: 'covered by ice', x: 1420, y: 400, at: 'अस्सी', until: 'कहीं-कहीं'}, {type: 'counter', value: 3, prefix: 'over ', suffix: ' km', caption: 'thick in places', x: 1420, y: 400, at: 'तीन'}],
    },
    {say: 'इतनी मोटी, कि **बुर्ज ख़लीफ़ा** जैसी तीन इमारतें एक के ऊपर एक रख दो, तो भी बर्फ़ से बाहर नहीं निकलेंगी। इस बर्फ़ का वज़न इतना है, कि नीचे की ज़मीन दब गई है। बीच के कई हिस्से, समुद्र के स्तर से भी नीचे हैं।', hero: 'three towers vanish inside the ice, then the ground sinks', elements: [{type: 'card', component: 'IceTowers', full: true, marks: ['बुर्ज', 'नीचे की', 'बीच के'], at: 0.2}]},
    {
      say: 'और दो हज़ार तेरह में, वैज्ञानिकों को रडार से कुछ और मिला। बर्फ़ के नीचे छुपी, एक **विशाल घाटी।**', hero: 'radar draws a canyon nobody knew',
      camera: [{center: [-46, 77.4], zoom: 5.9, duration: 1.7}],
      elements: [{type: 'travel', points: [[-70, 76.4], [-52, 78.2], [-34, 77]], src: 'library/research-plane.png', width: 320, duration: 3, at: 'वैज्ञानिकों', until: 'बर्फ़'}, {type: 'route', points: CANYON, color: WATER, glow: true, draw: 1.8, at: 'छुपी', until: '+1', sfx: 'ratchet'}, {type: 'label', text: '**2013**', center: [-36, 80.4], at: 'तेरह', size: 110}, {type: 'label', text: 'A hidden **canyon**', center: [-36, 75.3], at: 'छुपी', size: 88}],
    },
    {
      say: 'साढ़े सात सौ किलोमीटर लंबी। अमेरिका के मशहूर ग्रैंड कैन्यन से भी लंबी। और उसे आज तक किसी इंसान ने अपनी आँखों से नहीं देखा।', hero: 'longer than the Grand Canyon, seen by nobody',
      elements: [{type: 'counter', value: 750, suffix: ' km', center: [-36, 79.7], at: 'साढ़े'}, {type: 'label', text: 'Grand Canyon: **446 km**', center: [-36, 75.6], at: 'ग्रैंड', until: 'और', size: 76}, {type: 'card', component: 'CanyonArt', full: true, marks: ['किसी'], at: 'और'}],
    },
    {
      say: 'लेकिन ये बर्फ़ पिघल रही है। लगातार तीस साल से, ग्रीनलैंड हर साल जितनी बर्फ़ पाता है, उससे ज़्यादा खो देता है।', hero: 'the ice front at Ilulissat',
      camera: [{center: [-49.7, 69.16], zoom: 9.4, duration: 1.7}],
      elements: [{type: 'callout', text: 'Ilulissat glacier', center: [-49.6, 69.17], at: 'पिघल', dx: 260, dy: -230, size: 72}, {type: 'counter', value: 30, suffix: ' years', caption: 'in a row: more ice lost than gained', x: 960, y: 680, at: 'तीस'}],
    },
    {
      say: 'अगर ये सारी बर्फ़ पिघल जाए, तो दुनिया भर का समुद्र **सात मीटर** से ज़्यादा ऊपर उठ जाएगा। इसमें सदियाँ लगेंगी, पर इसका असर मुंबई और कोलकाता तक पहुँचेगा।', hero: 'the water climbs past the first floor',
      camera: [{at: 0.8, zoom: 3.2, duration: 2, ease: 'glide'}, {at: 2.4, center: [80.5, 20.5], zoom: 4.6, duration: 2.6}],
      elements: [{type: 'card', component: 'SeaRise', full: true, marks: ['समुद्र', 'सदियाँ'], at: 0.2, until: 'पर'}, {type: 'pin', text: 'Mumbai', center: [72.85, 19.0], at: 'मुंबई', side: 'left', color: WATER}, {type: 'pin', text: 'Kolkata', center: [88.36, 22.57], at: 'कोलकाता', side: 'right', color: WATER}, {type: 'radar', center: [72.85, 19.0], at: 'मुंबई', color: WATER}, {type: 'radar', center: [88.36, 22.57], at: 'कोलकाता', color: WATER}],
    },
    {
      say: 'तो बर्फ़ के नीचे घाटी है। पर इंसानों ने भी, यहाँ कुछ छुपाया था।', hero: 'one dark spot in the north-west', grade: 'data',
      camera: [{center: [-54, 76.6], zoom: 5.7, duration: 1.9}],
      elements: [{type: 'light', center: CAMP, radius: 280, at: 0.4}, {type: 'radar', center: CAMP, at: 'इंसानों', color: RED}, {type: 'label', text: 'What was **hidden** here?', center: [-43, 75], at: 'इंसानों', size: 88}],
    },
    {
      chapter: 'बर्फ़ के नीचे का शहर', say: 'दूसरा विश्व युद्ध। उन्नीस सौ चालीस में, जर्मनी ने डेनमार्क पर क़ब्ज़ा कर लिया।', hero: 'Germany takes Denmark',
      camera: [{center: [10.5, 54.2], zoom: 5.5, duration: 1.7}],
      elements: [{type: 'film', text: '1940', at: 'चालीस'}, {type: 'fill', area: 'deu', color: RED, at: 'जर्मनी', until: '+0'}, {type: 'label', text: 'Germany', center: [10.3, 51], at: 'जर्मनी', size: 84}, flag('dnk', 'dk', 'युद्ध', 'क़ब्ज़ा'), {type: 'fill', area: 'dnk', color: RED, hatch: true, opacity: 0.7, at: 'क़ब्ज़ा'}, {type: 'label', text: '**Occupied**', center: [15.8, 57], at: 'क़ब्ज़ा', size: 88}],
    },
    {
      say: 'ग्रीनलैंड अकेला पड़ गया। और अमेरिका ने यहाँ अपने अड्डे बना लिए।', hero: 'American bases appear along the coast',
      camera: [{center: [-46, 66.5], zoom: 4.75, duration: 1.3}],
      elements: [{type: 'label', text: 'Cut off', center: [-41, 72.5], at: 'ग्रीनलैंड', until: 'अड्डे', size: 92}, {type: 'route', points: [[-67, 48], [-60, 56], [-46, 60.9]], color: RIVAL, arrow: true, draw: 0.9, at: 'अमेरिका', sfx: 'ratchet'}, {type: 'icons', icon: 'plane', points: [NARSARSUAQ, [-50.7, 67.0], [-52.8, 68.7], [-37.2, 65.7]], size: 1, at: 'अड्डे'}, {type: 'label', text: 'US **bases**', center: [-14, 69], at: 'अड्डे', size: 100}],
    },
    {
      say: 'युद्ध ख़त्म हुआ, पर अमेरिका जाना नहीं चाहता था। उन्नीस सौ छियालीस में, उसने डेनमार्क के सामने एक प्रस्ताव रखा। ग्रीनलैंड हमें बेच दो। क़ीमत? **दस करोड़ डॉलर,** वो भी सोने में।', hero: 'a price in gold',
      camera: [{center: [-41, 71], zoom: 4.35, duration: 1.6}],
      elements: [{type: 'film', text: '1946', at: 'छियालीस'}, flag('dnk', 'dk', 'डेनमार्क'), {type: 'label', text: 'Sell us **Greenland**', center: [-41, 73], at: 'प्रस्ताव', until: 'क़ीमत', size: 96}, {type: 'counter', prefix: '$', value: 100, suffix: ' million', caption: 'offered in 1946', x: 960, y: 270, at: 'दस'}, {type: 'gather', center: [-41, 68.2], count: 9, src: 'library/gold-bars.png', size: 150, at: 'करोड़'}],
    },
    {say: 'डेनमार्क ने नहीं बेचा। और ये बात दुनिया को, उन्नीस सौ इक्यानवे तक पता ही नहीं चली।', hero: 'the answer is no, and it stays secret', elements: [flag('grl', 'dk', 0), {type: 'label', text: 'Denmark: **No**', center: [-2, 74], at: 'नहीं', size: 120}, {type: 'label', text: 'Secret until **1991**', center: [-8, 66.5], at: 'इक्यानवे', size: 92}]},
    {
      say: 'पर अमेरिका को अड्डा मिल गया। उत्तर में, थूले। आज इसका नाम है, पिटुफ़िक।', hero: 'dive to the base in the far north',
      camera: [{center: [-68.6, 76.53], zoom: 11.2, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'label', text: 'Thule', center: [-68.6, 76.56], at: 'थूले', swap: {word: 'Thule', to: 'Pituffik', after: 1.2}, size: 130}],
    },
    {
      say: 'उसकी क़ीमत वहाँ के लोगों ने चुकाई। उन्नीस सौ तिरपन में, क़रीब सौ **इनुइट** लोगों को चार दिन दिए गए। घर छोड़ो, और उत्तर की तरफ़ चले जाओ।', hero: 'families leave with their sleds',
      camera: [{center: [-68, 77.05], zoom: 8.0, duration: 1.7}],
      elements: [{type: 'pin', text: 'Pituffik', center: THULE, at: 0.4, side: 'left'}, {type: 'counter', value: 4, suffix: ' days', caption: 'to leave their homes', center: [-62.6, 76.7], at: 'चार'}, {type: 'label', text: '**1953**', center: [-62.6, 77.4], at: 'तिरपन', until: 'चार', size: 120}, {type: 'travel', points: [THULE, [-67.6, 76.95], [-69.2, 77.47]], src: 'library/dog-sled.png', width: 250, flip: true, duration: 2.6, at: 'घर'}, {type: 'pin', text: 'Qaanaaq', center: [-69.23, 77.47], at: 'उत्तर', side: 'left'}],
    },
    {
      say: 'फिर शुरू हुआ सबसे अजीब प्रोजेक्ट। **कैंप सेंचुरी।** बर्फ़ के अंदर सुरंगें। सुरंगों में कमरे, अस्पताल, और बिजली के लिए एक **परमाणु रिएक्टर।**', hero: 'the camera goes from room to room under the ice',
      camera: [{center: CAMP, zoom: 7.4, duration: 1.5}],
      elements: [{type: 'radar', center: CAMP, at: 0.5, color: RED, until: 'बर्फ़'}, {type: 'label', text: '**Camp Century**', center: CAMP, dy: -130, at: 'कैंप', until: 'बर्फ़', size: 110}, {type: 'card', component: 'CampArt', full: true, marks: ['कमरे', 'अस्पताल', 'परमाणु'], at: 'बर्फ़'}],
    },
    {
      say: 'दुनिया से कहा गया, ये एक साइंस स्टेशन है। लेकिन असली योजना कुछ और थी।', hero: 'a scientist in front, a missile behind',
      elements: [{type: 'blur', at: 0}, {type: 'sticker', src: 'library/scientist.png', x: 620, y: 590, width: 290, at: 'साइंस', enter: 'rise'}, {type: 'counter', value: 1, prefix: 'Story ', caption: 'a science station', x: 620, y: 150, at: 'साइंस'}, {type: 'sticker', src: 'library/missile.png', x: 1300, y: 580, width: 190, at: 'लेकिन', enter: 'rise'}, {type: 'counter', value: 2, prefix: 'Story ', caption: 'a military plan', x: 1300, y: 150, at: 'असली', color: RED}],
    },
    {
      say: 'बर्फ़ के नीचे हज़ारों किलोमीटर लंबी सुरंगें, और उनमें **छह सौ परमाणु मिसाइलें।**', hero: 'a net of tunnels and 600 missiles', grade: 'data',
      camera: [{center: [-50, 77.2], zoom: 5.6, duration: 1.5}],
      elements: [...[76.3, 77.0, 77.7].map((lat, i): Element => ({type: 'route', points: [[-62, lat], [-53, lat + 0.3], [-44, lat]], color: WATER, glow: true, draw: 1.4, at: 0.3 + i * 0.15, sfx: i ? false : 'ratchet'})), ...[-58, -53, -48].map((lng, i): Element => ({type: 'route', points: [[lng, 76], [lng, 78.1]], color: WATER, glow: true, draw: 1.4, at: 0.8 + i * 0.15, sfx: false})), {type: 'label', text: 'The **secret** plan', center: [-50, 80], at: 0.4, size: 88}, {type: 'gather', center: [-33, 75.6], count: 10, src: 'library/missile.png', size: 130, total: 600, sub: 'nuclear missiles planned', at: 'छह'}],
    },
    {say: 'पर एक चीज़ ने सब बिगाड़ दिया। ख़ुद बर्फ़ ने। बर्फ़ रुकी हुई नहीं होती, वो धीरे-धीरे बहती है। सुरंगें सिकुड़ने लगीं, और योजना बंद करनी पड़ी।', hero: 'the ice squeezes the tunnel shut', elements: [{type: 'card', component: 'TunnelSqueeze', full: true, marks: ['ख़ुद', 'सुरंगें', 'बंद'], at: 0.2}]},
    {
      say: 'कैंप ख़ाली कर दिया गया। पर उसका कचरा आज भी वहीं है, बर्फ़ के अंदर दबा हुआ।', hero: 'barrels left under the snow',
      camera: [{center: [-59, 77.17], zoom: 7.4, duration: 1.4}],
      elements: [{type: 'sticker', src: 'library/oil-drum.png', center: [-62.3, 77.1], width: 210, at: 'कचरा'}, {type: 'sticker', src: 'library/oil-drum.png', center: [-60, 77.0], width: 210, at: 'आज'}, {type: 'label', text: 'The waste is **still there**', center: [-59.5, 78.05], at: 'कचरा', size: 92}],
    },
    {
      say: 'पर अमेरिका को मिसाइलें रखने के लिए, यही जगह क्यों चाहिए थी?', hero: 'one missile, one question',
      camera: [{center: [-41, 72], zoom: 4.2, duration: 1.7}],
      elements: [{type: 'sticker', src: 'library/missile.png', center: [-41, 73], width: 190, at: 'मिसाइलें', enter: 'rise'}, {type: 'label', text: '**Why here?**', center: [3, 69], at: 'यही', size: 120}],
    },
    {
      chapter: 'असली वजह', say: 'जवाब नक़्शे में नहीं, **ग्लोब** में है। सपाट नक़्शे पर, रूस और अमेरिका एक-दूसरे से बहुत दूर दिखते हैं।', hero: 'on the flat map the rivals look far apart', projection: 'mercator',
      camera: [{center: [0, 52], zoom: 1.78, duration: 1.2}],
      elements: [{type: 'label', text: 'Map or **globe?**', center: [-10, 8], at: 'नक़्शे', until: 'सपाट', size: 100}, flag('rus', 'ru', 'रूस', '+1'), flag('usa', 'us', 'अमेरिका', '+1'), {type: 'label', text: 'Russia', center: [95, 50], at: 'रूस', size: 80}, {type: 'label', text: 'USA', center: [-100, 29], at: 'अमेरिका', size: 80}, {type: 'route', points: [[-75, 41], [-30, 45], [28, 53]], color: '#FFFFFF', dashed: true, draw: 1, at: 'एक-दूसरे'}, {type: 'label', text: '**Far apart?**', center: [-22, 33], at: 'एक-दूसरे', size: 88}],
    },
    {
      say: 'अब धरती को ऊपर से देखिए। बीच में आर्कटिक। एक तरफ़ रूस, दूसरी तरफ़ अमेरिका। और उनके रास्ते में, ग्रीनलैंड।', hero: 'seen from above, Greenland lies between them', projection: 'globe',
      camera: [{center: [-32, 74], zoom: 3.2, duration: 2.2}],
      elements: [{type: 'label', text: 'Arctic', center: [0, 88], at: 'आर्कटिक', size: 64}, {type: 'label', text: 'Russia', center: [95, 66], at: 'रूस', size: 80}, {type: 'label', text: 'USA', center: [-98, 40], at: 'अमेरिका', size: 80}, G('उनके', '+1'), {type: 'label', text: '**Greenland**', center: [-40, 60], at: 'उनके', size: 80, dy: 40}],
    },
    {say: 'रूस से अमेरिका की तरफ़ कोई मिसाइल चले, तो उसका **सबसे छोटा रास्ता,** इसी इलाक़े के ऊपर से जा सकता है।', hero: 'the shortest path crosses Greenland', elements: [flag('rus', 'ru', 0, undefined, 0.6), flag('usa', 'us', 0, undefined, 0.6), missile('मिसाइल'), {type: 'label', text: 'Shortest **path**', center: [-40, 58], at: 'सबसे', size: 88, dy: 50}]},
    {
      say: 'इसीलिए उत्तर में आज भी अमेरिकी रडार लगा है, जो चौबीस घंटे आसमान देखता है।', hero: 'the radar that never sleeps',
      camera: [{center: [-68.3, 76.56], zoom: 8.3, duration: 2.4, ease: 'dive'}],
      elements: [{type: 'radar', center: [-68.3, 76.57], at: 'रडार', color: GOOD}, {type: 'sticker', src: 'library/radar-dome.png', center: [-68.3, 76.57], width: 260, at: 'रडार'}, {type: 'label', text: 'US radar, **24 hours**', center: [-68.3, 77.0], at: 'रडार', size: 92}],
    },
    {
      say: 'और बात सिर्फ़ आसमान की नहीं है। ग्रीनलैंड, आइसलैंड और ब्रिटेन के बीच समुद्र का एक **दरवाज़ा** है।', hero: 'a door in the sea',
      camera: [{center: [-17, 63.6], zoom: 5.0, duration: 2}],
      elements: [G('ग्रीनलैंड', '+1', 0.6), flag('isl', 'is', 'आइसलैंड', '+1', 0.6), flag('gbr', 'gb', 'ब्रिटेन', '+1', 0.6), ...gap('बीच', '+1'), {type: 'label', text: 'The **GIUK** gap', center: [-14, 57.6], at: 'समुद्र', size: 100}],
    },
    {
      say: 'रूस की पनडुब्बियों को उत्तर से अटलांटिक में आना हो, तो इसी दरवाज़े से गुज़रना पड़ता है।', hero: 'a submarine slips through',
      elements: [{type: 'travel', points: SUB, src: 'library/submarine.png', width: 260, duration: 4.2, at: 'पनडुब्बियों', flip: true}, {type: 'label', text: 'Atlantic', center: [-32, 56], at: 'अटलांटिक', size: 72}],
    },
    {
      say: 'तीसरी वजह, ज़मीन के अंदर है। **रेयर अर्थ।** वो धातुएँ, जो फ़ोन, इलेक्ट्रिक गाड़ियों और लड़ाकू विमानों में लगती हैं।', hero: 'metal inside phones, cars and jets',
      camera: [{center: [-45.5, 61.2], zoom: 7.2, duration: 1.7}],
      elements: [{type: 'sticker', src: 'library/ore.png', center: [-45.98, 61.0], width: 250, at: 'रेयर'}, {type: 'label', text: '**Rare earths**', center: [-45.98, 62.4], at: 'रेयर', size: 110}, {type: 'sticker', src: 'library/smartphone.png', center: [-51.5, 61.9], width: 160, at: 'फ़ोन'}, {type: 'sticker', src: 'library/car.png', center: [-51.5, 60.3], width: 300, at: 'इलेक्ट्रिक'}, {type: 'sticker', src: 'library/fighter-jet.png', center: [-39.8, 61.1], width: 420, at: 'लड़ाकू'}],
    },
    {say: 'ग्रीनलैंड के पास इनका क़रीब पंद्रह लाख टन का भंडार है। दुनिया में **आठवें** नंबर पर।', hero: 'the size of the treasure', elements: [{type: 'counter', value: 1.5, decimals: 1, suffix: ' million t', caption: 'rare earth reserves', x: 960, y: 230, at: 'पंद्रह'}, {type: 'gather', center: [-45.9, 60.9], count: 9, src: 'library/ore.png', size: 140, at: 'टन'}, {type: 'label', text: '**8th** largest', center: [-39.8, 61.3], at: 'दुनिया', size: 88}]},
    {say: 'पर मज़े की बात? यहाँ अब तक **रेयर अर्थ** की एक भी बड़ी खदान चालू नहीं हुई।', hero: 'not one big mine', elements: [{type: 'sticker', src: 'library/excavator.png', center: [-45.9, 61.0], width: 270, at: 'बड़ी'}, {type: 'x', center: [-45.9, 61.0], at: 'नहीं'}, {type: 'counter', value: 0, from: 9, caption: 'rare earth mines running', x: 960, y: 230, at: 'रेयर'}]},
    {
      say: 'सड़क नहीं, कड़ाके की ठंड, और बहुत कम मज़दूर। ऊपर से, दो हज़ार इक्कीस के एक क़ानून ने यूरेनियम वाली खदानों पर रोक लगा दी। यानी ख़ज़ाना है, पर ताला बहुत मज़बूत है।', hero: 'four locks on one chest',
      camera: [{center: [-41, 68], zoom: 4.7, duration: 1.6}],
      elements: [{type: 'label', text: 'No roads', center: [-68, 74], at: 'सड़क', until: 'यानी', size: 78}, {type: 'label', text: 'Bitter cold', center: [-10, 74], at: 'ठंड', until: 'यानी', size: 78}, {type: 'label', text: 'Few workers', center: [-64, 64], at: 'मज़दूर', until: 'यानी', size: 78}, {type: 'label', text: '2021: **uranium** limits', center: [-18, 64], at: 'क़ानून', until: 'यानी', size: 78}, {type: 'sticker', src: 'library/chest.png', center: [-41, 70], width: 330, at: 'ख़ज़ाना'}, {type: 'label', text: 'Treasure, but **locked**', center: [-41, 63], at: 'पर ताला', size: 96}],
    },
    {
      chapter: 'दो हज़ार छब्बीस', say: 'अब आते हैं दो हज़ार छब्बीस पर। जनवरी में, अमेरिका के राष्ट्रपति ट्रंप ने कहा, उन्हें ग्रीनलैंड चाहिए। और साथ न देने वाले आठ यूरोपीय देशों को **टैरिफ़** की धमकी दी।', hero: 'eight countries under threat',
      camera: [{center: [-28, 56], zoom: 3.35, duration: 1.7}],
      elements: [{type: 'film', text: '2026', at: 'छब्बीस'}, flag('usa', 'us', 'अमेरिका', '+1'), G('ग्रीनलैंड', '+1'), {type: 'label', text: '“We need **Greenland**”', center: [-92, 25], at: 'उन्हें', until: 'आठ', size: 72}, ...EIGHT.map(([a, i], n) => flag(a, i, n < 4 ? 'आठ' : 'यूरोपीय', '+1')), {type: 'label', text: 'Tariff threat to **8** countries', center: [-20, 32], at: 'वाले', size: 84}],
    },
    {say: 'सोचिए। अमेरिका और डेनमार्क, दोनों नेटो में हैं। यानी दोस्त, दोस्त को धमका रहा था।', hero: 'two allies face each other', elements: [{type: 'blur', at: 0}, {type: 'flagBuddy', iso2: 'us', mood: 'angry', x: 620, y: 480, width: 420, at: 'अमेरिका'}, {type: 'flagBuddy', iso2: 'dk', mood: 'shocked', x: 1300, y: 480, width: 360, at: 'डेनमार्क'}, {type: 'counter', value: 2, suffix: ' allies', caption: 'both in NATO', x: 960, y: 790, at: 'नेटो'}]},
    {say: 'कुछ ही दिनों में ट्रंप पीछे हटे। कहा, ताक़त का इस्तेमाल नहीं करेंगे, और **टैरिफ़** भी नहीं लगाएँगे।', hero: 'the threat is dropped', elements: [{type: 'label', text: 'No **force**', center: [-62, 37], at: 'ताक़त', size: 96}, {type: 'label', text: 'No **tariffs**', center: [2, 37], at: 'टैरिफ़', size: 96}]},
    {
      say: 'फिर महीनों बातचीत चली। और सितंबर में, अमेरिका, डेनमार्क और ग्रीनलैंड ने एक **समझौते** पर दस्तख़त किए।', hero: 'three flags, one paper',
      elements: [{type: 'film', text: 'Sept 2026', at: 'सितंबर'}, flag('usa', 'us', 'अमेरिका'), flag('dnk', 'dk', 'डेनमार्क'), G('ग्रीनलैंड', undefined), {type: 'label', text: 'A **deal**', center: [-28, 34], at: 'समझौते', size: 100}],
    },
    {
      say: 'अमेरिका अपना पुराना अड्डा बढ़ा सकता है। और दो नई जगहों पर सैन्य इलाक़े बना सकता है। एक दक्षिण में, एक पूरब में।', hero: 'three places light up in turn',
      camera: [{center: [-32, 70.5], zoom: 4.35, duration: 1.7}],
      elements: [G(0, '+1', 0.55), {type: 'label', text: '+ **2** new places', center: [2, 58], at: 'दो', until: 'पूरब', size: 84}, {type: 'callout', text: 'Pituffik', center: THULE, at: 'अड्डा', until: '+1', dx: -330, dy: -40, size: 72}, {type: 'radar', center: THULE, at: 'अड्डा', until: '+1', color: KEY}, {type: 'callout', text: 'Narsarsuaq', center: NARSARSUAQ, at: 'दक्षिण', until: '+1', dx: -340, dy: 10, size: 72}, {type: 'radar', center: NARSARSUAQ, at: 'दक्षिण', until: '+1', color: KEY}, {type: 'callout', text: 'Mestersvig', center: MESTERSVIG, at: 'पूरब', until: '+1', dx: 330, dy: -30, size: 72}, {type: 'radar', center: MESTERSVIG, at: 'पूरब', until: '+1', color: KEY}],
    },
    {say: 'इस **समझौते** की कोई आख़िरी तारीख़ नहीं है।', hero: 'no last day', elements: [{type: 'label', text: '**No end date**', center: [4, 53], at: 'आख़िरी', size: 96}]},
    {say: 'पर एक बात साफ़ लिखी गई। ग्रीनलैंड **बिका नहीं** है। वो आज भी डेनमार्क के राज्य का हिस्सा है।', hero: 'the flag stays', elements: [G(0, '+0'), {type: 'border', area: 'grl', color: KEY, draw: 1.2, at: 'ग्रीनलैंड', sfx: 'ratchet'}, {type: 'label', text: '**Not sold**', center: [-41, 73], at: 'बिका', size: 130}, {type: 'label', text: 'Still in the **Danish** Kingdom', center: [-41, 59], at: 'वो', size: 72, dy: 30}]},
    {
      say: 'लेकिन इस पूरी कहानी में, एक सवाल सबसे कम पूछा गया। ग्रीनलैंड के लोग क्या चाहते हैं?', hero: 'the people of Nuuk',
      camera: [{center: [-51.69, 64.18], zoom: 13.0, duration: 2.8, ease: 'dive'}],
      elements: [{type: 'sticker', src: 'library/inuit-man.png', x: 560, y: 560, width: 250, at: 'लोग'}, {type: 'sticker', src: 'library/inuit-woman.png', x: 1360, y: 560, width: 250, at: 'लोग'}, {type: 'label', text: 'What do **they** want?', center: [-51.69, 64.18], dy: -290, at: 'कम', size: 110}],
    },
    {chapter: 'लोग क्या चाहते हैं', say: 'जनवरी दो हज़ार पच्चीस में, एक सर्वे हुआ। **पचासी प्रतिशत** लोगों ने कहा, हमें अमेरिका का हिस्सा नहीं बनना।', hero: '85 of 100 say no', elements: [{type: 'label', text: 'January **2025**', center: [-51.69, 64.18], at: 'जनवरी', until: 'पचासी', size: 110}, {type: 'card', component: 'PollUsa', full: true, marks: ['प्रतिशत'], at: 'पचासी'}]},
    {say: 'तो क्या वो डेनमार्क के साथ ख़ुश हैं? इतना आसान भी नहीं है।', hero: 'and Denmark?', camera: [{center: [-26, 62], zoom: 3.9, duration: 1.8}], elements: [flag('dnk', 'dk', 'डेनमार्क'), G(0.4), {type: 'label', text: 'Happy with **Denmark?**', center: [-20, 47], at: 'डेनमार्क', size: 96}]},
    {say: 'उसी सर्वे में, **छप्पन प्रतिशत** लोगों ने कहा, वो आज़ादी के लिए वोट देंगे।', hero: '56 of 100 for independence', elements: [{type: 'card', component: 'PollFree', full: true, marks: ['छप्पन'], at: 0.2}]},
    {say: 'और दो हज़ार नौ का क़ानून उन्हें ये रास्ता देता है। फ़ैसला ग्रीनलैंड के लोग करेंगे। फिर डेनमार्क से बातचीत होगी, और उसकी संसद की मंज़ूरी चाहिए होगी।', hero: 'three steps to a country', elements: [{type: 'card', component: 'Steps', full: true, marks: ['ग्रीनलैंड', 'डेनमार्क', 'संसद'], at: 0.2}]},
    {say: 'तो रुकावट क्या है? **पैसा।** सरकार की क़रीब आधी कमाई, डेनमार्क से आती है। और बाहर बिकने वाले सामान में, **नब्बे प्रतिशत** से ज़्यादा सिर्फ़ मछली और झींगे हैं।', hero: 'half the income, nearly all the exports', elements: [{type: 'card', component: 'Money', full: true, marks: ['आधी', 'नब्बे'], at: 0.2}]},
    {say: 'आज़ादी चाहिए, पर उसका बिल कौन भरेगा?', hero: 'freedom and its bill', camera: [{center: [-41, 71.5], zoom: 4.3, duration: 1.5}], elements: [G(0.1), {type: 'label', text: 'Freedom', center: [-41, 74], at: 'आज़ादी', size: 110}, {type: 'label', text: 'But who **pays?**', center: [-41, 67], at: 'बिल', size: 110}]},
    {chapter: 'अंत', say: 'तो बर्फ़ के इस टापू में ऐसा क्या है?', hero: 'back to the first question', camera: [{center: [-24, 68], zoom: 3.9, duration: 1.2}], elements: [G(0.1, '+1', 0.7), {type: 'label', text: 'So, **why?**', center: [-24, 55], at: 'ऐसा', size: 110}]},
    {say: 'इसके ऊपर, मिसाइलों का रास्ता। इसके बग़ल में, पनडुब्बियों का **दरवाज़ा।** इसके नीचे, धातुओं का ख़ज़ाना।', hero: 'above, beside, below', elements: [missile('मिसाइलों'), {type: 'label', text: 'Above: **missiles**', center: [-84, 66], at: 'मिसाइलों', size: 72}, ...gap('पनडुब्बियों'), {type: 'label', text: 'Beside: **submarines**', center: [6, 57], at: 'पनडुब्बियों', size: 72}, {type: 'sticker', src: 'library/ore.png', center: [-43, 64], width: 190, at: 'धातुओं'}, {type: 'label', text: 'Below: **metals**', center: [-45, 54], at: 'धातुओं', size: 72}]},
    {
      say: 'दुनिया ग्रीनलैंड को एक जगह की तरह देखती है। एक अड्डा, एक खदान, एक नक़्शा।', hero: 'only things to own', grade: 'data',
      elements: [{type: 'label', text: 'A base', center: [-68, 60], at: 'अड्डा', size: 92}, {type: 'label', text: 'A mine', center: [-24, 50], at: 'खदान', size: 92}, {type: 'label', text: 'A map', center: [18, 60], at: 'नक़्शा', size: 92}],
    },
    {
      say: 'पर **सत्तावन हज़ार** लोगों के लिए, ये इनमें से कुछ भी नहीं है।', hero: 'houses of Nuuk from above',
      camera: [{center: [-51.7, 64.178], zoom: 13.4, duration: 2.8, ease: 'dive'}],
      elements: [{type: 'sticker', src: 'library/arctic-houses.png', x: 960, y: 590, width: 270, at: 'लोगों', enter: 'rise'}, {type: 'counter', value: 57000, caption: 'people call it home', x: 960, y: 230, at: 'सत्तावन'}],
    },
    {
      say: 'वो इसे ग्रीनलैंड भी नहीं कहते। उनकी भाषा में इसका नाम है, **कलालित नुनात।** मतलब? कलालित लोगों की ज़मीन।', hero: 'the real name of the land',
      camera: [{at: 'उनकी', center: [-40, 71.5], zoom: 4.3, duration: 2.6}],
      elements: [{type: 'label', text: 'Greenland', center: [-41, 73], at: 'उनकी', swap: {word: 'Greenland', to: 'Kalaallit Nunaat', after: 1.6}, size: 120, until: 'video'}, G('उनकी', 'video'), {type: 'label', text: 'Land of the **Kalaallit**', center: [-41, 64], at: 'लोगों', size: 96, until: 'video'}],
    },
  ],
};
