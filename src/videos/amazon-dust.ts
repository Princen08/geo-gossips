import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/amazon-dust/scenes.ts.txt and script.txt by drafts/amazon-dust/build.py: change those, not this file.
const BOD: LngLat = [17.5, 16.9], ATTO: LngLat = [-59.0, -2.14], CAY: LngLat = [-52.3, 4.9], MANAUS: LngLat = [-60.0, -3.1];
const SAND = '#e9c48a', SMOKE = '#8f8a86', RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', GOOD = '#32D74B', SUN = '#FF6B00';
/** Rough winter course of the dust with the trade winds, not a measured track. */
const RIVER: LngLat[] = [[8, 18], [-6, 16], [-20, 12], [-34, 6], [-48, 1], [-62, -4]];
const FROM_BOD: LngLat[] = [[18.5, 17.6], [8, 14.5], [-8, 12.5], [-22, 9.5], [-36, 5], [-49, 1], [-62, -4]];
const FROM_WEST: LngLat[] = [[-1, 20], [-10, 17], [-20, 12.5], [-34, 6], [-48, 1.5], [-59, -2.1]];
const SMOKY: LngLat[] = [[24, -11], [12, -9], [-5, -6.5], [-22, -5], [-38, -3.5], [-50, -3], [-62, -4]];
const JET: LngLat[] = [[24.5, 22.2], [21, 19.2], [17.5, 16.9], [13.5, 14.6]];
const dust = (points: LngLat[], at: Element['at'] = 0, until?: Element['until'], more: Partial<Extract<Element, {type: 'dust'}>> = {}): Element => ({type: 'dust', points, color: SAND, at, until, sfx: false, ...more});
const green = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.42): Element => ({type: 'fill', area: 'amazon', color: GOOD, opacity, at, until});
const sand = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.4): Element => ({type: 'fill', area: 'sahara', color: SUN, blend: 'multiply', opacity, at, until});
const lake = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.72): Element => ({type: 'fill', area: 'mega', color: '#1593d6', opacity, at, until});
const still = (e: Element): Element => ({...e, sfx: false, ...(e.type === 'fill' ? {flash: false} : {})} as Element);
/** Belt of southern Africa where savanna and fields burn every year, not single fires. */
const EMBERS = (at: Element['at']): Element => dust([[13, -9], [22, -11], [33, -13]], at, '+1', {color: '#ff6a1a', grain: '#ffe08a', km: 480, grow: 0.9, left: 0.9});

export const amazonDust: VideoConfig = {
  id: 'amazon-dust',
  title: 'The Desert That Feeds the Amazon',
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  captions: false,
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.78,
  sway: 0.45,
  tail: 3.4,
  wordsPerSecond: 2.5,
  start: {center: [-60, -5], zoom: 4.0, pitch: 0, bearing: 0},
  areas: {
    amazon: {file: 'shapes/amazon-basin.geojson'}, sahara: {file: 'shapes/sahara.geojson'}, mega: {file: 'shapes/mega-chad.geojson'}, north: {file: 'shapes/mega-north.geojson'},
    chad: {country: 'TCD'}, ind: {country: 'IND'}, raj: {state: 'IN-RJ'},
  },
  facts: [
    'Sources of every claim: drafts/amazon-dust/sources.md',
    'Sahara, Amazon Basin, Bodele: Natural Earth regions. The green area is the river basin, which is a little larger than the forest in the south',
    'Lake Mega-Chad: modern terrain (elevation-tiles-prod) flooded to 354,000 km2, 2% under the published 361,000 km2 (Armitage et al. 2015). Shoreline approximate',
    'Dust and smoke rivers: rough courses, density not measured. Fire glow marks regions of yearly burning in southern Africa, not single fires',
    'Drawings (forest cycle, test plots, balance, lake, hose, fingerprint) are schematic. Tower heights and the bars of the two estimates are to scale',
    'Plots: the experiment used many plots in one forest in central Amazonia; productivity rose with phosphorus, tree stems did not grow faster in two years',
    'ATTO result: conference abstract EGU26-12006, not yet a reviewed paper. Said on screen as early results',
    '182, 132 and 28 million tonnes: Yu et al. 2015. A later study gives 8 to 10 for the Amazon, shown in chapter 7',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'दुनिया का सबसे बड़ा रेनफ़ॉरेस्ट, अमेज़न। और उसे खाना कौन भेज रहा है? **एक रेगिस्तान।**', hero: 'from the green forest to the desert that feeds it',
      camera: [{at: 'और', center: [-22, 7], zoom: 3.05, duration: 2.4}],
      elements: [green(0, '+0'), {type: 'label', text: 'The **Amazon**', center: [-61, -4], at: 0.1, until: 'और', size: 130}, sand('एक'), {type: 'label', text: 'Fed by a **desert?**', center: [6, 24], at: 'एक', until: 8.2, size: 92}],
    },
    {
      say: 'वो भी पड़ोस वाला नहीं। पूरे अटलांटिक महासागर के उस पार वाला। सहारा।', hero: 'an ocean lies between them',
      elements: [still(green()), still(sand()), {type: 'measure', from: [-17, 19], to: [-50, 0], text: 'Atlantic Ocean', at: 'अटलांटिक', size: 66}, {type: 'label', text: '**Sahara**', center: [9, 23], at: 'पार', until: 6.5, size: 110}],
    },
    {
      say: 'हर साल, **करोड़ों टन** धूल सहारा से उड़ती है, और समंदर पार करके इस जंगल पर गिरती है।', hero: 'a river of dust crosses the ocean',
      elements: [dust(RIVER, 0.2, '+0', {grow: 3.4, km: 680}), {type: 'label', text: '**Millions** of tons', center: [-22, 27], at: 'करोड़ों', size: 92}, green('जंगल', undefined, 0.4)],
    },
    {
      say: 'इंटरनेट पर इसकी एक बहुत मशहूर कहानी है। एक **मरी हुई झील,** जो एक ज़िंदा जंगल को पाल रही है।', hero: 'the famous dead lake, alone in the dark', grade: 'data',
      camera: [{at: 'एक', center: [12, 14.5], zoom: 4.5, duration: 2.2}],
      elements: [lake('मरी'), {type: 'label', text: 'A **dead** lake', center: [15.5, 21.5], at: 'मरी', size: 110}, {type: 'label', text: 'feeds a forest?', center: [14, 6.5], at: 'जो', size: 72}],
    },
    {
      say: 'कहानी ख़ूबसूरत है। पर जब साइंटिस्ट्स ने धूल का फ़िंगरप्रिंट चेक किया, तो **कहानी पलट** गई।', hero: 'the story is struck out',
      elements: [still(lake(0, undefined, 0.6)), {type: 'radar', center: BOD, at: 'धूल', color: KEY}, {type: 'label', text: 'The **fingerprint** says...', center: [15.5, 21.5], at: 'धूल', until: 'पलट', size: 84}, {type: 'x', center: BOD, at: 'पलट'}, {type: 'label', text: '**Wrong** place?', center: [15.5, 21.5], at: 'पलट', until: 6.6, size: 110}],
    },
    {
      chapter: 'भूखा जंगल', say: 'शुरू करते हैं एक अजीब सवाल से। इतने हरे-भरे जंगल को, बाहर से खाना चाहिए ही क्यों?', hero: 'dive to the treetops',
      camera: [{center: [-60.2, -2.6], zoom: 9.4, duration: 3.2, ease: 'dive'}],
      elements: [{type: 'label', text: 'So green. So why **hungry?**', center: [-60.2, -2.6], dy: -250, at: 'जंगल', size: 100}],
    },
    {
      say: 'क्योंकि अमेज़न की हरियाली एक **धोखा** है। जंगल अमीर है, पर उसकी मिट्टी ग़रीब।', hero: 'rich above, poor below',
      camera: [{center: [-59.6, -2.3], zoom: 11.2, duration: 2}],
      elements: [{type: 'sticker', src: 'library/jungle-tree.png', x: 620, y: 520, width: 420, at: 'जंगल', enter: 'rise'}, {type: 'sticker', src: 'library/sand-heap.png', x: 1300, y: 560, width: 380, at: 'मिट्टी', enter: 'rise'}, {type: 'label', text: '**Rich** forest', center: [-59.6, -2.3], dx: -340, dy: 290, at: 'जंगल', size: 88}, {type: 'label', text: '**Poor** soil', center: [-59.6, -2.3], dx: 340, dy: 290, at: 'पर', until: 6.5, size: 88}],
    },
    {
      say: 'लाखों सालों की बारिश ने, मिट्टी के न्यूट्रिएंट्स धो डाले हैं।', hero: 'rain washes the soil out',
      elements: [{type: 'weather', kind: 'rain', at: 0}, {type: 'label', text: '**Millions** of years of rain', center: [-59.6, -2.3], at: 'सालों', size: 100}],
    },
    {
      say: 'सबसे बड़ी कमी है **फ़ॉस्फ़ोरस** की। वही चीज़, जो किसान खाद में डालते हैं।', hero: 'the missing thing: phosphorus',
      elements: [{type: 'blur', at: 0}, {type: 'label', text: '**Phosphorus**', center: [-59.6, -2.3], dy: -270, at: 'फ़ॉस्फ़ोरस', size: 140}, {type: 'sticker', src: 'library/farmer.png', x: 760, y: 610, width: 340, at: 'किसान', enter: 'rise'}, {type: 'sticker', src: 'library/sack.png', x: 1160, y: 660, width: 260, at: 'खाद', enter: 'rise'}],
    },
    {
      say: 'अमेज़न का क़रीब साठ प्रतिशत हिस्सा, ऐसी ही **फ़ॉस्फ़ोरस** की कमी वाली मिट्टी पर खड़ा है।', hero: 'sixty percent of the basin',
      camera: [{center: [-60, -6], zoom: 3.95, duration: 2.6}],
      elements: [green('अमेज़न'), {type: 'counter', value: 60, suffix: '%', caption: 'on soil poor in phosphorus', center: [-61, -5], at: 'साठ'}],
    },
    {say: 'तो जंगल ज़िंदा कैसे है? रीसाइक्लिंग से। पत्ता गिरता है, सड़ता है, और जड़ें उसका **फ़ॉस्फ़ोरस** वापस खींच लेती हैं।', hero: 'the leaf that is eaten again', elements: [{type: 'card', component: 'ForestCycle', full: true, marks: ['पत्ता', 'सड़ता', 'जड़ें'], at: 'रीसाइक्लिंग'}, {type: 'label', text: 'But **how?**', center: [-61, -5], at: 0.1, until: 'रीसाइक्लिंग', size: 110}]},
    {say: 'साइंटिस्ट्स ने इसे टेस्ट भी किया। जंगल के कुछ हिस्सों में अलग-अलग न्यूट्रिएंट्स डाले। दो साल में, ग्रोथ सिर्फ़ एक चीज़ से बढ़ी। **फ़ॉस्फ़ोरस।**', hero: 'only one plot grows', elements: [{type: 'card', component: 'PlotTest', full: true, marks: ['अलग-अलग', 'बढ़ी', 'फ़ॉस्फ़ोरस'], at: 0.1}]},
    {
      say: 'पर ये सिस्टम परफ़ेक्ट नहीं है। हर साल, बारिश और बाढ़ थोड़ा **फ़ॉस्फ़ोरस** बहा ले जाती है।', hero: 'the great river carries it away',
      camera: [{center: [-59.9, -3.12], zoom: 9.8, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'weather', kind: 'rain', at: 'बारिश'}, {type: 'label', text: 'Lost to the **river**', center: [-59.9, -3.12], dy: -250, at: 'बाढ़', size: 110}],
    },
    {
      say: 'यानी बैंक अकाउंट से पैसा लगातार निकल रहा है। तो फिर, जमा कौन कर रहा है?', hero: 'an account that keeps emptying',
      elements: [{type: 'blur', at: 0}, {type: 'sticker', src: 'library/chest.png', x: 960, y: 640, width: 400, at: 0.2}, {type: 'label', text: 'Always **paying out**', center: [-59.9, -3.12], dy: -330, at: 'पैसा', until: 'तो', size: 96}, {type: 'label', text: 'Who **pays in?**', center: [-59.9, -3.12], dy: -330, at: 'तो', size: 120}],
    },
    {
      chapter: 'आसमान की नदी', say: 'जवाब मिला, स्पेस से। नासा का एक सैटेलाइट था, कैलिप्सो। वो लेज़र से हवा को स्कैन करता था, और बता सकता था कि धूल कितनी है, और कितनी ऊँचाई पर।', hero: 'a satellite sweeps over the dust',
      camera: [{center: [-22, 7], zoom: 3.05, duration: 2.6}],
      elements: [dust(RIVER, 'नासा', '+5', {grow: 3.2, km: 680}), {type: 'travel', points: [[-30, 36], [-26, 10], [-22, -18]], src: 'library/satellite.png', width: 230, duration: 5, at: 'सैटेलाइट'}, {type: 'label', text: 'NASA: **CALIPSO**', center: [-58, 27], at: 'कैलिप्सो', size: 84}],
    },
    {say: 'दो हज़ार सात से दो हज़ार तेरह तक, उसने सहारा की धूल को ट्रैक किया।', hero: 'seven years of dust', elements: [{type: 'label', text: '**2007–2013**', center: [-22, 30], at: 0.2, size: 120}, still(sand('सहारा', '+1'))]},
    {
      say: 'अफ़्रीका के किनारे से, हर साल औसतन **अठारह करोड़** टन धूल निकलती है।', hero: 'what leaves Africa',
      camera: [{center: [-12, 14], zoom: 3.5, duration: 1.8}],
      elements: [{type: 'counter', value: 182, suffix: ' million t', caption: 'leave Africa each year', center: [-14, 27], at: 'अठारह', until: 5.6}],
    },
    {
      say: 'रास्ते में बहुत सी धूल समंदर में गिर जाती है, या बारिश उसे धो देती है।', hero: 'much of it falls into the sea',
      camera: [{center: [-32, 6], zoom: 3.5, duration: 1.8}],
      elements: [{type: 'label', text: 'Some **falls**', center: [-32, 18], at: 'समंदर', until: 'या', size: 92}, {type: 'label', text: 'Some is **rained out**', center: [-32, 18], at: 'बारिश', until: 7, size: 92}],
    },
    {
      say: 'फिर भी, साउथ अमेरिका के पास पहुँचते-पहुँचते, तेरह करोड़ टन धूल हवा में बची रहती है।', hero: 'what is still in the air',
      elements: [{type: 'counter', value: 132, suffix: ' million t', caption: 'still in the air', center: [-36, 16], at: 'तेरह'}],
    },
    {
      say: 'और अमेज़न पर कितनी गिरती है? नासा की टीम का अनुमान था, क़रीब **दो करोड़ अस्सी लाख** टन। हर साल।', hero: 'what lands on the forest',
      camera: [{center: [-58, -3], zoom: 3.8, duration: 2}],
      elements: [green('अमेज़न', '+3', 0.36), {type: 'counter', value: 28, suffix: ' million t', caption: 'NASA team estimate, per year', center: [-60, 6], at: 'क़रीब', until: 7.1}],
    },
    {say: 'इसे बीस टन वाले ट्रकों में भरो, तो चौदह लाख ट्रक लगेंगे।', hero: 'trucks pile up on the forest', elements: [{type: 'gather', center: [-60, -6], count: 10, src: 'library/truck.png', size: 170, total: 1400000, sub: 'trucks of 20 tons', at: 'ट्रकों'}]},
    {say: 'इस धूल में छुपा है, क़रीब बाईस हज़ार टन **फ़ॉस्फ़ोरस।**', hero: 'the treasure inside the dust', elements: [{type: 'counter', value: 22000, suffix: ' t', caption: 'of phosphorus', center: [-60, -4], at: 'है', until: 7.4, color: KEY}]},
    {say: 'और अब सबसे कमाल की बात। अमेज़न हर साल पानी में जितना **फ़ॉस्फ़ोरस** खोता है, ये लगभग उतना ही है। जितना गया, उतना वापस। **एक रेगिस्तान** की तरफ़ से।', hero: 'the scale comes level', elements: [{type: 'card', component: 'Balance', full: true, marks: ['जितना', 'उतना', 'जितना गया'], at: 'अमेज़न', until: 'वापस'}, dust(RIVER, 'वापस', '+0', {grow: 0.9, km: 680})]},
    {
      say: 'पर सहारा तो बहुत बड़ा है। ये धूल, ठीक कहाँ से आ रही है?', hero: 'the whole Sahara, and one question',
      camera: [{center: [8, 20], zoom: 3.9, duration: 2}],
      elements: [sand('सहारा'), {type: 'label', text: '**Where** exactly?', center: [8, 23], at: 'ठीक', size: 130}],
    },
    {
      chapter: 'मरी हुई झील', say: 'सबकी नज़र गई एक जगह पर। अफ़्रीका का देश, चाड।', hero: 'Chad in its flag',
      camera: [{center: [18.5, 15.5], zoom: 5.0, duration: 1.8}],
      elements: [{type: 'flag', area: 'chad', iso2: 'td', opacity: 0.7, at: 'अफ़्रीका', sfx: false}, {type: 'label', text: '**Chad**', center: [18.7, 11.2], at: 'देश', until: 4.9, size: 120}],
    },
    {
      say: 'यहाँ है **बोडेले** डिप्रेशन। इसे दुनिया की सबसे ज़्यादा धूल उड़ाने वाली जगह माना जाता है।', hero: 'the dustiest place',
      camera: [{center: [17.5, 17], zoom: 6.4, duration: 1.8}],
      elements: [{type: 'radar', center: BOD, at: 'बोडेले', color: KEY}, {type: 'label', text: '**Bodélé** Depression', center: [17.5, 18.9], at: 'बोडेले', size: 110}, {type: 'label', text: 'The dustiest place on Earth', center: [17.5, 15.2], at: 'दुनिया', size: 70}],
    },
    {say: 'पर ये हमेशा रेगिस्तान नहीं था।', hero: 'dunes, dry to the horizon', camera: [{center: [17.6, 16.9], zoom: 8.6, duration: 1.5, ease: 'glide'}], elements: [{type: 'label', text: 'Always a **desert?**', center: [17.6, 16.9], at: 0.1, until: 3.2, size: 110}]},
    {
      say: 'सात हज़ार साल पहले, यहाँ पानी था। एक झील, जिसका नाम है मेगा चाड।', hero: 'the desert fills with water',
      camera: [{center: [16, 14.2], zoom: 5.15, duration: 2.2}],
      elements: [{type: 'film', text: '7,000 years ago', at: 'साल'}, lake('पानी', '+1'), {type: 'label', text: 'Lake **Mega-Chad**', center: [16, 13.8], at: 'नाम', size: 110}],
    },
    {
      say: 'इतनी बड़ी, कि पूरा **राजस्थान** उसमें डूब जाए। तब वो दुनिया की सबसे बड़ी झील थी।', hero: 'Rajasthan fits into the lake',
      elements: [{type: 'lift', area: 'raj', to: [16.2, 13.6], color: SUN, opacity: 0.62, duration: 1.8, at: 0.1}, {type: 'label', text: 'Rajasthan', center: [16.2, 13.6], at: 'राजस्थान', until: 'तब', size: 80}, {type: 'label', text: '**Largest** lake on Earth', center: [16.2, 19.6], at: 'दुनिया', size: 92}],
    },
    {say: 'उसमें मछलियाँ थीं, और डायटम थे। डायटम, यानी काँच जैसे खोल वाली बहुत ही छोटी एल्गी। वो मरते गए, और उनके खोल नीचे जमा होते गए। हज़ारों साल तक।', hero: 'shells rain down for thousands of years', elements: [{type: 'card', component: 'DiatomLake', full: true, marks: ['मछलियाँ', 'डायटम', 'मरते', 'जमा'], at: 0.1}]},
    {
      say: 'फिर, क़रीब पाँच हज़ार साल पहले, मौसम बदला। बारिश कम हुई, और झील तेज़ी से सिकुड़ने लगी।', hero: 'the lake shrinks away',
      elements: [{type: 'film', text: '5,000 years ago', at: 'साल'}, still(lake(0, 'झील')), {type: 'label', text: 'The rain **fails**', center: [16, 19.6], at: 'बारिश', size: 110}, {type: 'fill', area: 'mega', color: '#c9a56a', opacity: 0.6, texture: 'cracked', at: 'कम'}],
    },
    {
      say: 'आज उसका एक छोटा सा टुकड़ा बचा है। लेक चाड।', hero: 'the last piece of the lake',
      camera: [{center: [14.4, 13.1], zoom: 7.3, duration: 2}],
      elements: [{type: 'ring', center: [14.4, 13.1], width: 520, height: 400, color: WATER, at: 'छोटा'}, {type: 'label', text: '**Lake Chad**', center: [14.4, 14.75], at: 'टुकड़ा', size: 100}],
    },
    {
      say: 'और बोडेले में बची है, सफ़ेद, हल्की, भुरभुरी ज़मीन। मरी हुई एल्गी और मछलियों की हड्डियाँ। और उनमें, **फ़ॉस्फ़ोरस।**', hero: 'white powder on the old lake bed',
      camera: [{center: [17.55, 16.85], zoom: 9.6, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'label', text: '**White** powder', center: [17.55, 16.85], dy: -270, at: 'सफ़ेद', until: 'मरी', size: 120}, {type: 'label', text: 'Algae', center: [17.55, 16.85], dx: -480, dy: -60, at: 'एल्गी', size: 84}, {type: 'label', text: 'Fish bones', center: [17.55, 16.85], dx: 480, dy: -60, at: 'मछलियों', size: 84}, {type: 'label', text: '**Phosphorus**', center: [17.55, 16.85], dy: 170, at: 'फ़ॉस्फ़ोरस', until: 10.6, size: 130}],
    },
    {
      chapter: 'हवा की मशीन', say: 'अब इस पाउडर को चाहिए बस एक चीज़। हवा। और **बोडेले** के ठीक ऊपर, क़ुदरत ने एक मशीन लगा रखी है।', hero: 'the wind starts',
      camera: [{at: 'और', center: [19, 18.6], zoom: 6.0, duration: 2.2}],
      elements: [{type: 'label', text: 'It only needs **wind**', center: [17.55, 16.85], at: 'बस', until: 'और', size: 120}, {type: 'weather', kind: 'wind', path: JET, color: '#ffe6b0', at: 'मशीन'}, {type: 'label', text: 'A natural **machine**', center: [13.8, 20.4], at: 'ऊपर', size: 88}],
    },
    {
      say: 'एक तरफ़ तिबेस्ती के पहाड़। दूसरी तरफ़, एनेडी का पठार। बीच में, एक गलियारा।', hero: 'a gate between two highlands',
      elements: [{type: 'label', text: '**Tibesti**', center: [17.6, 21], at: 'तिबेस्ती', size: 92}, {type: 'label', text: '**Ennedi**', center: [22.9, 16.9], at: 'एनेडी', size: 92}, {type: 'weather', kind: 'wind', path: JET, color: '#ffe6b0', at: 'गलियारा'}],
    },
    {say: 'पाइप को उँगली से दबाओ, तो पानी तेज़ हो जाता है ना? हवा के साथ भी कुछ ऐसा ही होता है।', hero: 'a finger on the hose', elements: [{type: 'card', component: 'WindPipe', full: true, marks: ['दबाओ', 'हवा'], at: 0.1}]},
    {say: 'कंप्यूटर मॉडल कहते हैं, ये पहाड़ हवा को क़रीब **चालीस प्रतिशत** तेज़ कर देते हैं।', hero: 'forty percent faster', elements: [{type: 'weather', kind: 'wind', path: JET, color: '#ffe6b0', at: 0}, {type: 'counter', value: 40, prefix: '+', suffix: '%', caption: 'wind speed', x: 560, y: 380, at: 'हवा'}]},
    {
      say: 'साल में क़रीब सौ बार, यहाँ से धूल के विशाल बादल उठते हैं। एक बादल में, औसतन **सात लाख** टन धूल।', hero: 'a cloud of 700,000 tons lifts off',
      camera: [{center: [10, 15.5], zoom: 4.8, duration: 2}],
      elements: [dust(FROM_BOD, 'धूल', '+0', {grow: 3, km: 330}), {type: 'counter', value: 100, prefix: 'about ', caption: 'clouds a year', center: [10, 24], at: 'क़रीब', until: 3.7}, {type: 'counter', value: 700000, suffix: ' t', caption: 'of dust in one cloud', center: [10, 24], at: 3.9, until: 7.6}],
    },
    {
      say: 'एक अनुमान तो ये था, कि सहारा की आधी धूल अकेले यहीं से आती है।', hero: 'half the dust of the Sahara',
      camera: [{center: [8, 19], zoom: 3.9, duration: 1.8}],
      elements: [sand('सहारा'), {type: 'radar', center: BOD, at: 'यहीं', color: KEY}, {type: 'label', text: '**Half** the Sahara’s dust?', center: [6, 30], at: 'आधी', size: 96}],
    },
    {
      say: 'तो कहानी पूरी हो गई, है ना? **मरी हुई झील,** तेज़ हवा, और भूखा जंगल।', hero: 'the perfect story in three pictures',
      camera: [{center: [-22, 7], zoom: 3.05, duration: 2.2}],
      elements: [dust(FROM_BOD, 0.3, '+0', {grow: 2.2, km: 560}), {type: 'label', text: 'Dead **lake**', center: [20, 25], at: 'झील', until: 7, size: 80}, {type: 'label', text: 'Fast **wind**', center: [-20, -10], at: 'तेज़', until: 7, size: 80}, {type: 'label', text: 'Hungry **forest**', center: [-54, -24], at: 'भूखा', until: 7, size: 80}],
    },
    {say: 'ज़्यादातर वीडियो यहीं ख़त्म हो जाते हैं। पर असली **ट्विस्ट,** अब आता है।', hero: 'the picture goes dark', grade: 'data', elements: [dust(FROM_BOD, 0, '+0', {grow: 0, km: 560}), {type: 'label', text: 'The **end?**', center: [-22, 6], at: 'यहीं', until: 'पर', size: 130}, {type: 'shake', at: 'ट्विस्ट'}, {type: 'label', text: '**Not so fast**', center: [-22, 6], at: 'ट्विस्ट', size: 150}]},
    {
      chapter: 'धूल का फ़िंगरप्रिंट', say: '**बोडेले** से बीच अमेज़न की दूरी है, क़रीब आठ हज़ार आठ सौ किलोमीटर। भारत की लंबाई से, ढाई गुना से भी ज़्यादा।', hero: 'the long way, measured in Indias',
      elements: [{type: 'measure', from: BOD, to: MANAUS, text: 'about 8,800 km', at: 'दूरी', size: 80}, {type: 'lift', area: 'ind', to: [-22, -14], color: SUN, opacity: 0.85, duration: 1.6, at: 'भारत'}, {type: 'label', text: '**2.7** × India', center: [-22, -33], at: 'ढाई', size: 76}],
    },
    {say: 'क्या वो धूल सच में इतनी दूर पहुँचती है?', hero: 'does it arrive?', elements: [dust(FROM_BOD, 0, undefined, {grow: 2.4, km: 560, left: 0.1}), {type: 'label', text: 'Does it **arrive?**', center: [-22, 28], at: 0.1, size: 110}]},
    {say: 'हर इलाक़े की धूल में एक केमिकल **फ़िंगरप्रिंट** होता है। तो साइंटिस्ट्स ने, अमेज़न पहुँची धूल को पकड़ा और उसका फ़िंगरप्रिंट मिलाया।', hero: 'three fingerprints side by side', elements: [{type: 'card', component: 'Fingerprint', full: true, marks: ['फ़िंगरप्रिंट', 'पकड़ा', 'मिलाया'], at: 0.1}]},
    {
      say: 'फ़्रेंच गयाना में दो सर्दियों की धूल जाँची गई। दो हज़ार सोलह में, सबसे बड़ा हिस्सा सेंट्रल नॉर्थ अफ़्रीका का था। यानी वो इलाक़ा, जिसमें **बोडेले** आता है।', hero: 'winter 2016: the middle leads',
      camera: [{center: [-18, 9], zoom: 3.1, duration: 1.6}],
      elements: [{type: 'pin', text: 'French Guiana', center: CAY, at: 0.2, side: 'left', until: '+1'}, dust([...FROM_BOD.slice(0, 5), CAY], 'सोलह', '+0', {grow: 2, km: 330}), {type: 'counter', value: 44, suffix: '%', caption: 'from central North Africa, winter 2016', center: [-22, 29], at: 'सबसे'}, {type: 'radar', center: BOD, at: 'जिसमें', color: KEY}],
    },
    {
      say: 'पर दो हज़ार चौदह में, आधे से ज़्यादा धूल सहारा के पश्चिमी हिस्से से आई थी।', hero: 'winter 2014: the west leads',
      elements: [dust([...FROM_WEST.slice(0, 4), CAY], 'दो', '+0', {grow: 1.6, km: 330}), {type: 'counter', value: 53, suffix: '%', caption: 'from the western side, winter 2014', center: [-22, 29], at: 'आधे'}],
    },
    {
      say: 'एक और क्लू झील में ही छुपा था। बोडेले वाला हिस्सा पूरी तरह सूखा, सिर्फ़ एक हज़ार साल पहले।', hero: 'the lake bed is too young',
      camera: [{center: [17.3, 16.8], zoom: 6.2, duration: 1.5}],
      elements: [{type: 'label', text: 'Another **clue**', center: [17.3, 18.9], at: 0.2, until: 'पूरी', size: 92}, {type: 'label', text: 'Dry for only **1,000** years', center: [17.3, 18.9], at: 'पूरी', size: 92}],
    },
    {
      say: 'पर अमेज़न तो करोड़ों साल पुराना है।', hero: 'the forest is far older',
      camera: [{center: [-22, 7], zoom: 3.1, duration: 1.4}],
      elements: [green('अमेज़न', '+0'), {type: 'label', text: '**1,000** years', center: [12, 26], at: 0, until: 3.1, size: 84}, {type: 'label', text: '**Millions** of years', center: [-56, -5], at: 0.1, until: 3.1, size: 84}],
    },
    {
      say: 'यानी उससे पहले, इस जगह से इतनी धूल उड़ ही नहीं सकती थी।', hero: 'no dust from under water',
      camera: [{at: 'जगह', center: [16.5, 16], zoom: 5.4, duration: 1.5}],
      elements: [{type: 'fill', area: 'north', color: '#1593d6', opacity: 0.72, at: 'जगह'}, {type: 'label', text: 'Under water: **no dust**', center: [16.5, 20.6], at: 'धूल', until: 5.4, size: 100}],
    },
    {
      say: 'फिर एक मॉडल स्टडी ने कहा, **बोडेले** की ज़्यादातर धूल अमेज़न तक पहुँचती ही नहीं। बारिश उसे रास्ते में ही, समंदर पर गिरा देती है।', hero: 'the cloud thins out over the sea',
      camera: [{center: [0, 8], zoom: 4.1, duration: 1.8}],
      elements: [dust([[18.5, 17.6], [11, 13.5], [4, 7], [-4, 2], [-14, 0]], 'बोडेले', undefined, {grow: 2.6, km: 380, left: 0}), {type: 'label', text: 'Model study, **2020**', center: [0, 22], at: 'स्टडी', until: 'बारिश', size: 88}, {type: 'label', text: 'Rained out **at sea**', center: [0, 22], at: 'बारिश', size: 104}],
    },
    {say: 'और दो हज़ार छब्बीस में, अमेज़न के बीच खड़े एक तीन सौ पच्चीस मीटर ऊँचे टावर की धूल के नतीजे आए।', hero: 'a tower far above the trees', camera: [{center: [-59, -2.1], zoom: 6.6, duration: 2.4}], elements: [{type: 'label', text: '**2026**', center: [-59, -2.1], at: 'छब्बीस', until: 'एक', size: 150}, {type: 'card', component: 'Tower', full: true, marks: ['तीन', 'धूल'], at: 'एक'}]},
    {
      say: 'पचपन से नब्बे प्रतिशत धूल, पश्चिमी अफ़्रीका की। और **बोडेले** का हिस्सा? ना के बराबर।', hero: 'the dust comes from the west of the Sahara',
      camera: [{center: [-24, 8], zoom: 3.1, duration: 1.9}],
      elements: [dust(FROM_WEST, 0.2, '+1', {grow: 2.2, km: 560}), {type: 'label', text: '**55–90%** from the west', center: [-20, 29], at: 'पचपन', size: 96}, {type: 'label', text: 'Bodélé: almost **nothing**', center: [-14, -20], at: 'और', until: 7.6, size: 84}],
    },
    {
      say: 'ये शुरुआती नतीजे हैं, और बहस अभी चल रही है। पर हमारा सबसे मशहूर सस्पेक्ट, शायद **ग़लत** था।', hero: 'the wrong suspect',
      elements: [{type: 'label', text: 'Early results, still **debated**', center: [-20, 29], at: 'शुरुआती', until: 'पर', size: 80}, {type: 'label', text: '**Wrong** suspect?', center: [-20, 29], at: 'सस्पेक्ट', size: 110}, {type: 'x', center: BOD, at: 'ग़लत'}],
    },
    {chapter: 'एक और सस्पेक्ट', say: 'और कहानी में एक खिलाड़ी और है। **धुआँ।**', hero: 'a second suspect', grade: 'data', camera: [{center: [16, -8], zoom: 3.7, duration: 1.8}], elements: [{type: 'label', text: '**Smoke**', center: [18, -8], at: 'धुआँ', until: 4.1, size: 170}]},
    {
      say: 'अफ़्रीका में हर साल, घास के मैदानों और खेतों में बड़े पैमाने पर आग लगती है। उसका **धुआँ** भी अटलांटिक पार करता है।', hero: 'grassland burns and the smoke goes west', grade: 'data',
      camera: [{at: 'उसका', center: [-18, -3], zoom: 3.1, duration: 2.2}],
      elements: [EMBERS('आग'), {type: 'label', text: 'Fires **every year**', center: [20, 3], at: 'घास', until: 'उसका', size: 92}, dust(SMOKY, 'उसका', '+2', {color: SMOKE, grain: '#d8d2cb', grow: 2.6, km: 560}), {type: 'label', text: 'Smoke crosses too', center: [-20, 12], at: 'अटलांटिक', until: 11.6, size: 84}],
    },
    {say: 'दो हज़ार उन्नीस की एक स्टडी ने बताया, अफ़्रीका से अमेज़न आने वाले **फ़ॉस्फ़ोरस** का, आधा हिस्सा तक इस धुएँ से आ सकता है।', hero: 'half of the phosphorus', elements: [{type: 'counter', value: 50, prefix: 'up to ', suffix: '%', caption: 'of the phosphorus from African air', center: [-20, 16], at: 'आधा', until: 9.2}, green('अमेज़न', '+1', 0.36)]},
    {say: 'और धुएँ वाला **फ़ॉस्फ़ोरस** पानी में आसानी से घुलता है। यानी पौधों के लिए, रेडी टू ईट।', hero: 'easy to eat', elements: [{type: 'label', text: 'Dissolves **easily**', center: [-20, 18], at: 'आसानी', size: 110}, {type: 'label', text: 'Ready to eat', center: [-62, 9], at: 'यानी', size: 76}]},
    {say: 'धूल का हिसाब भी बदला। दो हज़ार बीस की एक स्टडी के मुताबिक़, अमेज़न पर साल में सिर्फ़ अस्सी लाख से एक करोड़ टन धूल गिरती है। पुराने अनुमान से आधी से भी कम।', hero: 'two estimates, one far smaller', elements: [dust(FROM_WEST, 0.2, 'अमेज़न', {grow: 1.5, km: 560}), {type: 'label', text: 'The numbers **changed too**', center: [-20, 28], at: 'हिसाब', until: 'अमेज़न', size: 92}, {type: 'card', component: 'Estimates', full: true, marks: ['सिर्फ़', 'पुराने'], at: 'अमेज़न'}]},
    {
      say: 'मतलब, धूल आती है, ये पक्का है। कितनी, और ठीक कहाँ से, इस पर साइंस अभी एकमत नहीं है।', hero: 'what is sure and what is not',
      elements: [dust(FROM_WEST, 0, '+0', {grow: 0, km: 560}), {type: 'label', text: 'Dust arrives: **yes**', center: [-20, 28], at: 'पक्का', size: 92}, {type: 'label', text: 'How much? From where?', center: [-20, -20], at: 'कितनी', size: 84}],
    },
    {
      chapter: 'कितना फ़र्क़ पड़ता है', say: 'तो क्या धूल के बिना अमेज़न मर जाएगा? कल नहीं।', hero: 'the forest without dust',
      camera: [{center: [-62.5, -4.1], zoom: 7.6, duration: 1.7, ease: 'dive'}],
      elements: [{type: 'label', text: '**Without** dust?', center: [-62.5, -4.1], dy: -170, at: 'बिना', until: 'कल', size: 100}, {type: 'label', text: '**Not** tomorrow', center: [-62.5, -4.1], dy: -170, at: 'कल', until: 4.6, size: 130}],
    },
    {say: 'नासा वाले अनुमान को ही ले लो। ढाई एकड़ जंगल को, साल भर में मिलता है सिर्फ़ तेईस ग्राम **फ़ॉस्फ़ोरस।** यानी एक पेंसिल सेल जितना वज़न।', hero: 'the weight of one small battery', elements: [{type: 'card', component: 'Battery', full: true, marks: ['ढाई', 'तेईस', 'पेंसिल'], at: 1.4}]},
    {
      say: 'असली खाना तो जंगल ख़ुद रीसाइकल करता है। ये धूल, उसका छोटा सा टॉप-अप रिचार्ज है।', hero: 'the meal and the top-up',
      elements: [{type: 'blur', at: 0}, {type: 'sticker', src: 'library/jungle-tree.png', x: 600, y: 500, width: 430, at: 'जंगल', enter: 'rise'}, {type: 'sticker', src: 'library/smartphone.png', x: 1330, y: 500, width: 330, at: 'छोटा', enter: 'rise'}, {type: 'label', text: 'Recycling: the **meal**', center: [-62.5, -4.1], dx: -400, dy: 340, at: 'रीसाइकल', size: 72}, {type: 'label', text: 'Dust: a **top-up**', center: [-62.5, -4.1], dx: 400, dy: 340, at: 'छोटा', size: 72}],
    },
    {say: 'पर दशकों और सदियों में, यही छोटा टॉप-अप बड़ा फ़र्क़ डाल सकता है।', hero: 'small, but for centuries', camera: [{center: [-60, -4], zoom: 4.4, duration: 1.6}], elements: [green(0.3), {type: 'label', text: 'Over **centuries** it adds up', center: [-60, -4], at: 'सदियों', size: 100}]},
    {
      say: 'और ये रिचार्ज फ़िक्स नहीं है। दो हज़ार सात और दो हज़ार ग्यारह के बीच, धूल की मात्रा में **छियासी प्रतिशत** का फ़र्क़ था।', hero: 'the river of dust swells and shrinks',
      camera: [{center: [-22, 9], zoom: 3.1, duration: 2}],
      elements: [dust(RIVER, 0.4, '+0', {grow: 2.2, km: 680}), {type: 'counter', value: 86, suffix: '%', caption: 'change between 2007 and 2011', center: [-22, 29], at: 'मात्रा'}],
    },
    {
      say: 'एक पैटर्न भी दिखा। सहारा के दक्षिण में जिस साल ज़्यादा बारिश हुई, अगले साल धूल कम उड़ी।', hero: 'rain in the Sahel, less dust next year',
      camera: [{center: [4, 13.5], zoom: 5.3, duration: 1.8}],
      elements: [{type: 'weather', kind: 'rain', at: 'बारिश'}, {type: 'label', text: 'Wet **Sahel**', center: [4, 13.5], at: 'दक्षिण', until: 'अगले', size: 96}, {type: 'label', text: '**Less dust** next year', center: [4, 13.5], at: 'अगले', until: 6.9, size: 100}],
    },
    {
      say: 'सोचिए। अफ़्रीका में बारिश हुई, और असर साउथ अमेरिका के जंगल तक गया। हालाँकि ये सिर्फ़ सात साल का डेटा था।', hero: 'rain here, change there',
      camera: [{at: 'अफ़्रीका', center: [-22, 7], zoom: 3.05, duration: 1.6}],
      elements: [{type: 'route', points: [[2, 14], [-26, 9], [-60, -4]], color: WATER, glow: true, arrow: true, draw: 2, at: 'असर', sfx: 'ratchet'}, {type: 'label', text: 'Rain in **Africa**', center: [6, 24], at: 'बारिश', size: 80}, green('साउथ'), {type: 'label', text: 'Only 7 years of data', center: [-22, -18], at: 'सिर्फ़', size: 72}],
    },
    {
      chapter: 'अंत', say: 'तो आख़िर में, अमेज़न को खाना कौन भेज रहा है?', hero: 'back to the first question',
      camera: [{center: [-60, -5], zoom: 4.0, duration: 1.9}],
      elements: [green(0.1, '+0'), {type: 'label', text: '**Who** feeds it?', center: [-61, -4], at: 'खाना', size: 130}],
    },
    {
      say: 'सिर्फ़ एक **मरी हुई झील** नहीं। शायद पूरा पश्चिमी सहारा। और साथ में, अफ़्रीका की आग का धुआँ।', hero: 'the full answer, piece by piece',
      camera: [{center: [-20, 5], zoom: 3.05, duration: 2.2}],
      elements: [{type: 'x', center: BOD, at: 'झील', until: 'शायद'}, dust(FROM_WEST, 'शायद', '+1', {grow: 2, km: 460}), {type: 'label', text: '**West** of the Sahara', center: [-14, 29], at: 'पश्चिमी', size: 80}, dust(SMOKY, 'साथ', '+1', {color: SMOKE, grain: '#d8d2cb', grow: 1.8, km: 560}), {type: 'label', text: 'and **smoke**', center: [4, -22], at: 'साथ', size: 80}],
    },
    {
      say: 'नक़्शे पर, सहारा और अमेज़न दो अलग दुनिया हैं। एक सूखा, एक गीला। एक ख़ाली, एक भरा हुआ।', hero: 'two opposite worlds',
      elements: [sand('सहारा'), green('अमेज़न'), {type: 'label', text: 'Dry', center: [8, 24], at: 'सूखा', until: 'ख़ाली', size: 100}, {type: 'label', text: 'Wet', center: [-62, -4], at: 'गीला', until: 'ख़ाली', size: 100}, {type: 'label', text: '**Empty**', center: [8, 24], at: 'ख़ाली', size: 100}, {type: 'label', text: '**Full**', center: [-62, -4], at: 'भरा', size: 100}],
    },
    {say: 'पर **हवा नक़्शा** नहीं पढ़ती।', hero: 'the wind ignores the map', elements: [dust(RIVER, 0, 'video', {grow: 2.2, km: 720}), {type: 'label', text: 'Wind reads **no maps**', center: [-22, 30], at: 0, until: 3, size: 110}]},
    {
      say: 'अगली बार जब आप रेगिस्तान देखें, तो उसे बंजर मत कहिएगा। हो सकता है, उसकी धूल हज़ारों किलोमीटर दूर, किसी पेड़ का पत्ता बन रही हो।', hero: 'from a grain of sand to a leaf',
      camera: [{at: 'रेगिस्तान', center: [-8, 17], zoom: 3.7, duration: 2.4}, {at: 'हो', center: [-34, 5], zoom: 3.2, duration: 2.4}, {at: 'दूर', center: [-60, -4], zoom: 4.0, duration: 2}],
      elements: [{type: 'label', text: 'Not **barren**', center: [-4, 24], at: 'बंजर', until: 'हो', size: 110}, green('पेड़', 'video', 0.36), {type: 'label', text: 'A desert, turning into **leaves**', center: [-60, 2], at: 'पत्ता', until: 'video', size: 92}],
    },
  ],
};
