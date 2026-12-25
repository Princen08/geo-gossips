import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/india-island/scenes.ts.txt and script.txt by drafts/india-island/build.py: change those, not this file.
const EVEREST: LngLat = [86.925, 27.988], IND: LngLat = [79, 22], SEY: LngLat = [55.5, -4.65];
const RED = '#E62E2D', WATER = '#00E5FF', KEY = '#FFD60A';
/** Course from Natural Earth, thinned out. */
const GANGA: LngLat[] = [[79.84,30.89],[79.78,30.6],[79.27,30.3],[78.74,30.23],[78.36,30.13],[78.07,29.64],[78.12,29.21],[78.1,28.83],[78.18,28.62],[78.3,28.3],[78.71,27.97],[79.17,27.78],[79.56,27.49],[79.86,27.14],[80.19,26.71],[80.55,26.25],[80.77,26.09],[81.09,25.98],[81.38,25.68],[81.68,25.52],[82.01,25.33],[82.2,25.22],[82.41,25.25],[83.0,25.2],[83.21,25.54],[83.56,25.55],[83.91,25.54],[84.44,25.72],[85.0,25.73],[85.39,25.51],[86.04,25.33],[86.53,25.48],[87.09,25.26],[87.48,25.4],[87.78,25.23],[87.91,25.0],[88.06,24.63],[88.29,24.48],[88.75,24.22],[88.98,24.16],[89.09,23.98]];
/** The Himalaya from Nanga Parbat to Namcha Barwa, along its high peaks. */
const ARC: LngLat[] = [[74.59, 35.24], [76.02, 33.98], [77.4, 32.5], [78.7, 31.2], [79.97, 30.38], [81.7, 29.5], [83.49, 28.7], [85.2, 28.25], [86.925, 27.988], [88.15, 27.7], [90.3, 28.05], [92.6, 28.0], [94.0, 28.75], [95.06, 29.63]];
const flag = (at: number | string = 0, until?: string): Element => ({type: 'flag', area: 'india', iso2: 'in', opacity: 0.55, at, ...(until ? {until} : {})});

export const indiaIsland: VideoConfig = {
  id: 'india-island',
  title: 'When India was an island',
  language: 'hi',
  captions: false,
  format: 'wide',
  worldview: 'ind',
  accent: '#FF6B00',
  imagery: 'esri',
  tail: 2.2,
  start: {center: EVEREST, zoom: 11.6, pitch: 45, bearing: -20},
  areas: {india: {country: 'IND'}, spain: {country: 'ESP'}},
  regions: [{id: 'everest', bbox: [86.6, 27.75, 87.25, 28.25], minZoom: 9, maxZoom: 12, terrain: true}],
  facts: [
    'Everest flights: real heights (Terrain Tiles, SRTM), snow, rock colour, light and haze are computed (scripts/drift/everest.py)',
    'Sources of every claim: drafts/india-island/sources.md',
    'Globe of the past: rotations and plate polygons of Zahirovic et al. 2022 (EarthByte), today\'s satellite picture on today\'s coastlines. Ice, deserts and coasts of the time looked different',
    'India travels inside its official outline of today, so it is recognised. The land north of the suture (Ladakh) really belonged to Asia\'s edge',
    'Lost northern edge: drawn about 1,400 km wide. Published estimates run from hundreds to about 3,000 km',
    'Tibet behind its southern strip is filled in: the model moves rigid pieces, the real land was squeezed',
    'Lava pattern, crash, trough, spring, engine, leaf, shaligram, ammonite and frog are drawings, not to scale',
    'Nests: exactly 92 nests and 256 eggs are drawn (Dhiman et al. 2023, PLOS ONE); how many eggs lay in each nest is made up',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'दुनिया की सबसे ऊँची चोटी पर, समुद्री जीवों के निशान मिलते हैं।', hero: 'the summit of Everest',
      camera: [{at: 0, zoom: 12.1, bearing: 8, duration: 6}],
      elements: [{type: 'card', component: 'Everest1', full: true, at: 0, until: '2:आसमान'}, {type: 'label', text: '**Sea creatures**\non Mount Everest?', center: EVEREST, at: 0.1, size: 100, dy: -360}],
    },
    {
      say: 'माउंट एवरेस्ट का सबसे ऊपरी पत्थर, कभी समुद्र के नीचे था।', hero: 'the top of the world, once under water',
      camera: [{bearing: 34, zoom: 12.6, duration: 5}],
      elements: [{type: 'label', text: '**8,849 m**', center: EVEREST, at: 'सबसे', dx: 440, dy: -270, size: 116, until: 'कभी'}, {type: 'label', text: 'Once **under the sea**', center: EVEREST, at: 'कभी', size: 100, dy: -200}],
    },
    {
      say: 'तो उसे आसमान तक किसने पहुँचाया? भारत ने।', hero: 'India lights up under the mountain',
      camera: [{center: [80, 22.5], zoom: 4.35, pitch: 0, bearing: 0, duration: 2.8, ease: 'dive'}],
      elements: [flag('भारत', '+1'), {type: 'label', text: '**India** did it', center: [66, 12], at: 'भारत', size: 110}],
    },
    {say: 'क्योंकि एक समय, भारत एशिया का हिस्सा था ही नहीं।', hero: 'India beside Asia, with a question', elements: [{type: 'label', text: '**Not** part of Asia', center: [97, 30], at: 'एशिया', size: 96}]},
    {
      say: 'वो एक टापू था। चारों तरफ़ समुद्र। और वो अकेला, उत्तर की तरफ़ बढ़ रहा था।', hero: 'India alone in the ocean, sailing north',
      elements: [
        {type: 'drift', name: 'a', at: 0, until: '+1', keys: [{age: 84, lat: -24, lon: 57, R: 900, flag: 0.6}, {at: 0, duration: 7, ease: 'soft', age: 66, lat: -14, lon: 62}, {at: '1:', duration: 6, ease: 'soft', age: 44, lat: 8, lon: 72, R: 820}]},
        {type: 'label', text: 'An **island**', rides: 501, center: IND, at: 'टापू', size: 112, dx: 520, dy: -40, until: 'उत्तर'}, {type: 'label', text: 'heading **north**', rides: 501, center: IND, at: 'उत्तर', size: 92, dx: 540, dy: -60},
      ],
    },
    {say: 'आख़िर एक टापू ने, दुनिया का सबसे ऊँचा पहाड़ कैसे खड़ा कर दिया?', hero: 'the island nears Asia', elements: [{type: 'label', text: '**How** did an island\nbuild the Himalaya?', rides: 0, center: [102, -20], at: 'टापू', size: 84}]},
    {
      chapter: 'गोंडवाना', say: 'चलिए, समय में पीछे चलते हैं। क़रीब अठारह करोड़ साल पीछे।', hero: 'time runs backwards and the continents close up',
      elements: [
        {type: 'drift', name: 'b', at: 0, until: '+3', keys: [{age: 0, lat: 18, lon: 76, R: 500, flag: 0.6}, {at: 0.2, duration: 6, ease: 'soft', age: 180, lat: -34, lon: 52}, {at: '1:', duration: 2.6, R: 820, lat: -40, lon: 52}, {at: '2:', duration: 2.4, R: 500, lat: -40, lon: 48}, {at: '3:', duration: 4, R: 540, lat: -32, flag: 0.25}]},
        {type: 'counter', value: 180, suffix: ' million', caption: 'years ago', x: 1560, y: 330, at: 'अठारह'},
      ],
    },
    {say: 'ये रहा भारत। भूमध्य रेखा से बहुत दूर, दक्षिण में।', hero: 'India deep in the south', elements: [{type: 'callout', text: '**India**', rides: 501, center: IND, at: 'भारत', dx: -470, dy: -170, size: 110, until: 'भूमध्य'}, {type: 'label', text: 'Deep in the **south**', rides: 501, center: IND, at: 'भूमध्य', dx: 560, dy: -250, size: 92}]},
    {
      say: 'एक तरफ़ मेडागास्कर और अफ़्रीका। दूसरी तरफ़ अंटार्कटिका और ऑस्ट्रेलिया। सब आपस में जुड़े हुए।', hero: 'the neighbours light up one by one',
      elements: [
        {type: 'callout', text: 'Madagascar', rides: 702, center: [46.7, -19], at: 'मेडागास्कर', size: 64, dx: 480, dy: -260}, {type: 'label', text: 'Africa', rides: 701, center: [22, -10], at: 'अफ़्रीका', size: 76},
        {type: 'label', text: 'Antarctica', rides: 802, center: [80, -80], at: 'अंटार्कटिका', size: 64, dx: -50, color: '#FFF200'}, {type: 'label', text: 'Australia', rides: 801, center: [134, -25], at: 'ऑस्ट्रेलिया', size: 64, dx: 210},
      ],
    },
    {say: 'इस विशाल ज़मीन का नाम है, गोंडवाना।', hero: 'one huge land, one name', elements: [{type: 'label', text: '**GONDWANA**', rides: 0, center: [50, -38], at: 'गोंडवाना', size: 170}]},
    {
      say: 'और ये नाम भारत से निकला है। मध्य भारत के गोंडवाना इलाक़े से, जहाँ गोंड लोग रहते हैं।', hero: 'the region in central India that gave the name',
      camera: [{at: 0, center: [80, 21.8], zoom: 5.5, duration: 1.6}],
      elements: [{type: 'ring', center: [80.2, 22], width: 700, height: 420, color: KEY, at: 'मध्य'}, {type: 'label', text: '**Gondwana** region', sub: 'home of the Gond people', center: [80.2, 22], at: 'मध्य', size: 88}],
    },
    {
      say: 'पर हमें कैसे पता, कि ये सब जुड़े हुए थे?', hero: 'four lands, one question', camera: [{center: [62, 2], zoom: 2.6, duration: 1.7}],
      elements: [{type: 'icons', icon: 'question', points: [[79, 22], [46.7, -19], [134, -25]], size: 2.4, at: 'कैसे'}, {type: 'label', text: 'Where is the **proof?**', center: [70, -38], at: 0.3, size: 104}],
    },
    {
      say: 'एक सबूत मिला, दुनिया की सबसे ठंडी जगह से।', hero: 'the globe turns to the coldest place',
      elements: [
        {type: 'drift', name: 's', at: 0, until: '+1', keys: [{age: 0, lat: -20, lon: 100, R: 520}, {at: 0, duration: 4, lat: -76, lon: 150, R: 760}, {at: '1:कैप्टन', duration: 4, lat: -82, lon: 172, R: 1500}]},
        {type: 'label', text: '**Antarctica**', rides: 802, center: [70, -83], at: 'सबसे', size: 104},
      ],
    },
    {
      say: 'उन्नीस सौ बारह। कैप्टन स्कॉट और उनके साथी, दक्षिणी ध्रुव से लौटते हुए मारे गए।', hero: '1912: the way back from the South Pole',
      elements: [{type: 'year', text: '1912', at: 0.1, until: 'दक्षिणी'}, {type: 'label', text: 'South Pole', rides: 0, center: [0, -89.9], at: 'दक्षिणी', size: 76, dy: 50, color: '#FFF200'}, {type: 'callout', text: 'Scott\'s **last camp**', rides: 0, center: [169.3, -79.65], at: 'लौटते', dx: 480, dy: -170, size: 84}],
    },
    {
      say: 'उनके तंबू में, क़रीब सोलह किलो पत्थर मिले। भूख और ठंड में भी, उन्होंने वो पत्थर नहीं फेंके थे।', hero: 'a tent and the stones they would not throw away',
      elements: [{type: 'board', slide: 'right'}, {type: 'sticker', src: 'library/tent.png', x: 560, y: 560, width: 620, at: 0.3}, {type: 'sticker', src: 'library/rock.png', x: 1210, y: 720, width: 250, at: 'सोलह'}, {type: 'sticker', src: 'library/rock.png', x: 1440, y: 740, width: 190, at: 'पत्थर'}, {type: 'counter', value: 16, suffix: ' kg', caption: 'of stones, kept to the end', x: 1330, y: 380, at: 'सोलह'}],
    },
    {say: 'उनमें एक पुराने पौधे के निशान थे। नाम, ग्लोसोप्टेरिस।', hero: 'a leaf in the stone', elements: [{type: 'card', component: 'Leaf', full: true, marks: ['ग्लोसोप्टेरिस'], at: 0}]},
    {
      say: 'यही पौधा भारत में भी मिलता है। अफ़्रीका में, ऑस्ट्रेलिया में, और दक्षिण अमेरिका में भी।', hero: 'the same plant on every piece',
      elements: [
        {type: 'drift', name: 'p', at: 0, until: '+1', keys: [{age: 180, lat: -40, lon: 24, R: 540, flag: 0.45}, {at: 0, duration: 9, ease: 'soft', lon: 16, R: 600}]},
        {type: 'label', text: '**India**', rides: 501, center: IND, at: 'भारत', size: 76}, {type: 'label', text: '**Africa**', rides: 701, center: [22, -8], at: 'अफ़्रीका', size: 76}, {type: 'label', text: '**Australia**', rides: 801, center: [134, -25], at: 'ऑस्ट्रेलिया', size: 66}, {type: 'label', text: '**South America**', rides: 201, center: [-58, -14], at: 'दक्षिण', size: 60, dx: -215, dy: 60},
      ],
    },
    {say: 'इसके बीज इतने भारी थे, कि समुद्र पार नहीं कर सकते थे। यानी, बीच में समुद्र था ही नहीं।', hero: 'no sea between the pieces', elements: [{type: 'label', text: 'Seeds **too heavy**\nto cross a sea', rides: 0, center: [90, -10], at: 'भारी', size: 76, dx: -120, until: 'यानी'}, {type: 'label', text: '**No ocean**\nbetween them', rides: 0, center: [90, -10], at: 'यानी', size: 100, dx: -120}]},
    {
      say: 'और उसी दौर के जंगलों से, भारत का ज़्यादातर कोयला बना। यानी आपके घर की बिजली में, शायद गोंडवाना के जंगल जल रहे हैं।', hero: 'the coalfields of today', camera: [{at: 0, center: [84.4, 22.9], zoom: 6.0, duration: 1.5}],
      elements: [
        {type: 'sticker', src: 'library/coal.png', center: [86.4, 23.75], width: 150, at: 'जंगलों'}, {type: 'sticker', src: 'library/coal.png', center: [82.67, 24.2], width: 130, at: 'भारत'}, {type: 'sticker', src: 'library/coal.png', center: [82.7, 22.35], width: 130, at: 'ज़्यादातर'}, {type: 'sticker', src: 'library/coal.png', center: [85.1, 20.95], width: 130, at: 'कोयला'},
        {type: 'label', text: 'India\'s **coal**', sub: 'from the forests of Gondwana', center: [90.2, 21.3], at: 'कोयला', size: 92},
      ],
    },
    {
      chapter: 'भारत टापू बना', say: 'फिर, ये ज़मीन टूटने लगी।', hero: 'Gondwana cracks',
      elements: [
        {type: 'drift', name: 'c', at: 0, until: '+4', keys: [{age: 178, lat: -40, lon: 52, R: 600, flag: 0.3}, {at: 0, duration: 3.4, ease: 'soft', age: 145}, {at: '1:', duration: 6, ease: 'soft', age: 112, R: 660, lat: -42, lon: 56, flag: 0.6}, {at: '2:', duration: 4.5, ease: 'soft', age: 94, lat: -34, lon: 50, R: 940}, {at: '3:', duration: 4.5, ease: 'soft', age: 80, lat: -28, lon: 51}, {at: '4:', duration: 5, ease: 'soft', age: 72, lat: -20, lon: 57, R: 820}]},
        {type: 'label', text: 'It **breaks** apart', rides: 0, center: [50, -2], at: 'ज़मीन', size: 110},
      ],
    },
    {say: 'क़रीब तेरह करोड़ साल पहले, भारत अंटार्कटिका और ऑस्ट्रेलिया से अलग हो गया।', hero: 'a sea opens in the south', elements: [{type: 'counter', value: 130, suffix: ' million', caption: 'years ago', x: 1590, y: 300, at: 'तेरह'}, {type: 'label', text: 'Antarctica', rides: 802, center: [80, -80], at: 'अंटार्कटिका', size: 72}, {type: 'label', text: 'Australia', rides: 801, center: [134, -25], at: 'ऑस्ट्रेलिया', size: 66}]},
    {say: 'पर मेडागास्कर अब भी साथ था। दोनों, साथ-साथ बह रहे थे।', hero: 'India and Madagascar drift as a pair', elements: [{type: 'callout', text: '**Madagascar**', rides: 702, center: [46.7, -19], at: 'मेडागास्कर', dx: -330, dy: -220, size: 84}]},
    {say: 'फिर क़रीब नौ करोड़ साल पहले, वो साथ भी छूट गया।', hero: 'the last neighbour lets go', elements: [{type: 'counter', value: 90, suffix: ' million', caption: 'years ago', x: 1560, y: 330, at: 'नौ'}]},
    {say: 'अब भारत अकेला था। एक विशाल टापू।', hero: 'a flag alone in the ocean', elements: [{type: 'label', text: 'The island of **INDIA**', rides: 501, center: IND, at: 'भारत', size: 118, dx: 90, dy: 330}]},
    {
      say: 'इस जुदाई का एक गवाह, आज भी ज़िंदा है। केरल और तमिलनाडु के पहाड़ों में।', hero: 'the hills of Kerala and Tamil Nadu', camera: [{at: 0, center: [77.3, 10.4], zoom: 7.2, duration: 1.6}],
      elements: [{type: 'label', text: 'A living **witness**', center: [77.6, 11.8], at: 'गवाह', size: 92}, {type: 'label', text: 'Western **Ghats**', center: [77.2, 9.7], at: 'केरल', size: 84}],
    },
    {say: 'ये है बैंगनी मेंढक। साल का ज़्यादातर समय, ये ज़मीन के नीचे रहता है।', hero: 'a frog that lives underground', elements: [{type: 'card', component: 'PurpleFrog', full: true, marks: ['बैंगनी', 'ज़मीन'], at: 0}]},
    {
      say: 'इसके सबसे क़रीबी रिश्तेदार भारत में नहीं हैं। वो सेशेल्स में हैं। क़रीब तीन हज़ार किलोमीटर दूर, समुद्र के उस पार।', hero: 'an ocean between two cousins', camera: [{at: 0, center: [66.5, 3], zoom: 4.75, duration: 1.7}],
      elements: [{type: 'label', text: 'India', center: [77.5, 12.5], at: 'भारत', size: 76}, {type: 'callout', text: 'Its **cousins**: Seychelles', center: SEY, at: 'सेशेल्स', dx: 470, dy: 170, size: 78}, {type: 'measure', from: [76.6, 9.6], to: SEY, at: 'तीन', size: 72}],
    },
    {
      say: 'मेंढक समुद्र तैर कर नहीं गया। ज़मीन ही अलग हो गई।', hero: 'the land itself splits and carries them apart',
      elements: [
        {type: 'drift', name: 'd', at: 0, keys: [{age: 70, lat: -20, lon: 57, R: 1250, flag: 0.6}, {at: 0, duration: 6, ease: 'soft', age: 48, lat: -8, lon: 60, R: 1050}]},
        {type: 'label', text: 'Seychelles', rides: 704, center: SEY, at: 0.4, size: 66, dx: -210, dy: 20}, {type: 'label', text: 'The **land** moved', rides: 501, center: IND, at: 'ज़मीन', size: 104, dx: 330, dy: 330},
      ],
    },
    {
      chapter: 'आग', say: 'पर इस टापू का सबसे भयानक दौर, अभी बाक़ी था।', hero: 'the island, quiet for a moment longer',
      elements: [
        {type: 'drift', name: 'e', at: 0, until: '+2', keys: [{age: 71, lat: -23, lon: 57, R: 760, flag: 0.5}, {at: 0, duration: 4, ease: 'soft', age: 67, lat: -18, lon: 59}, {at: '1:', duration: 3.4, age: 66, lat: -17, lon: 58.6, R: 2300, flag: 0}, {at: '1:फट', duration: 6, ease: 'soft', lava: 1}, {at: '2:', duration: 7, ease: 'soft', R: 3100, lat: -18.6, lon: 57}]},
        {type: 'label', text: 'The **worst** is coming', rides: 501, center: IND, at: 'भयानक', size: 96, dx: 0, dy: 330},
      ],
    },
    {say: 'क़रीब छह करोड़ साठ लाख साल पहले, भारत की ज़मीन फट गई।', hero: 'the ground tears open', elements: [{type: 'counter', value: 66, suffix: ' million', caption: 'years ago', x: 1530, y: 330, at: 'छह'}, {type: 'shake', at: 'फट'}]},
    {say: 'ये कोई एक ज्वालामुखी नहीं था। ज़मीन की दरारों से, लावा बहता रहा। लाखों साल तक।', hero: 'lava out of cracks', elements: [{type: 'label', text: 'Not a volcano:\n**cracks**', rides: 0, center: [69.5, -19.5], at: 'दरारों', size: 92}]},
    {say: 'परत के ऊपर परत। कहीं-कहीं, क़रीब दो किलोमीटर मोटी।', hero: 'two kilometres of lava, layer on layer', elements: [{type: 'card', component: 'LavaLayers', full: true, marks: ['दो'], at: 0}]},
    {
      say: 'आज भी ये लावा, पाँच लाख वर्ग किलोमीटर में फैला है। यानी लगभग पूरा स्पेन।', hero: 'Spain slides over the lava land at true size', camera: [{at: 0, center: [74.6, 20.4], zoom: 5.25, duration: 1.4}],
      elements: [{type: 'counter', value: 500000, suffix: ' km²', caption: 'of lava, still there today', x: 1500, y: 330, at: 'पाँच', until: 'यानी'}, {type: 'lift', area: 'spain', to: [76.3, 20.4], color: '#FF6B00', opacity: 0.75, duration: 1.3, at: 'यानी', until: '1:'}, {type: 'label', text: 'As big as **Spain**', center: [76.3, 15.2], at: 'यानी', size: 96}],
    },
    {
      say: 'इसे कहते हैं, डेक्कन ट्रैप्स। अजंता और एलोरा की गुफाएँ, इसी जमे हुए लावा में काटी गई हैं।', hero: 'caves cut into cold lava', camera: [{center: [75.6, 20.35], zoom: 7.7, duration: 1.8}],
      elements: [{type: 'label', text: 'Deccan **Traps**', center: [75.6, 21.4], at: 'डेक्कन', size: 100, until: 'गुफाएँ'}, {type: 'callout', text: 'Ajanta', center: [75.7, 20.55], at: 'अजंता', dx: 340, dy: -150, size: 72}, {type: 'callout', text: 'Ellora', center: [75.18, 20.03], at: 'एलोरा', dx: -340, dy: -130, size: 72}],
    },
    {
      say: 'और उसी समय, यहाँ डायनासोर रहते थे। मध्य प्रदेश की नर्मदा घाटी में, उनके बानवे घोंसले मिले हैं। और दो सौ छप्पन अंडे।', hero: 'nests of dinosaurs by the Narmada', camera: [{center: [75.2, 22.4], zoom: 6.6, duration: 1.4}],
      elements: [{type: 'callout', text: 'Narmada **valley**', center: [75.0, 22.2], at: 'नर्मदा', dx: 420, dy: -190, size: 84, until: 'बानवे'}, {type: 'card', component: 'Nests', full: true, marks: ['बानवे', 'दो', '1:ख़त्म'], at: 'उनके', until: '+1'}],
    },
    {say: 'फिर, डायनासोर ख़त्म हो गए।', hero: 'the nests go dark', camera: [{at: 0, center: [-88.6, 21.2], zoom: 6.1, duration: 3.2}]},
    {
      say: 'ज़्यादातर वैज्ञानिक कहते हैं, असली वजह एक उल्कापिंड था, जो मैक्सिको में गिरा। भारत के लावा ने कितना साथ दिया, इस पर बहस आज भी जारी है।', hero: 'the crater in Mexico, then India\'s lava with a question mark',
      camera: [{at: 'भारत', center: [76, 20], zoom: 4.6, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'circle', center: [-89.5, 21.3], km: 90, color: RED, draw: 1.2, at: 'उल्कापिंड', until: 'भारत'}, {type: 'label', text: 'The **asteroid** hit here', sub: 'Chicxulub, Mexico', center: [-89.5, 21.3], at: 'उल्कापिंड', until: 'भारत', size: 88, dy: 170}, {type: 'label', text: 'India\'s lava: **guilty too?**', center: [76, 20], at: 'साथ', size: 88}],
    },
    {
      say: 'पर ये आग आई कहाँ से? कई वैज्ञानिक मानते हैं, धरती के अंदर के एक गरम धब्बे से।', hero: 'a hot spot deep in the Earth', camera: [{center: [72, 8], zoom: 3.7, duration: 1.6}],
      elements: [{type: 'label', text: 'Where did the fire **come from?**', center: [72, 24], at: 'आग', size: 88, until: 'धरती'}, {type: 'radar', center: [55.71, -21.24], color: RED, at: 'गरम'}, {type: 'label', text: 'A **hot spot**', center: [55.7, -21.2], at: 'अंदर', size: 88, dy: -110}],
    },
    {
      say: 'भारत उसके ऊपर से गुज़र गया, और पीछे निशान छूटते गए। लक्षद्वीप। मालदीव। चागोस।', hero: 'a string of islands left behind', camera: [{center: [72.5, 4], zoom: 4.35, duration: 1.6}],
      elements: [{type: 'route', points: [[72.9, 18.9], [72.6, 10.6], [73.3, 3.6], [71.9, -6.5]], color: '#FF6B00', glow: true, draw: 4, at: 'गुज़र', until: '1:धब्बा?', sfx: 'ratchet'}, {type: 'label', text: 'Lakshadweep', center: [72.6, 10.6], at: 'लक्षद्वीप।', size: 70, dx: -300, until: '1:धब्बा?'}, {type: 'label', text: 'Maldives', center: [73.3, 3.6], at: 'मालदीव।', size: 70, dx: 240, until: '1:धब्बा?'}, {type: 'label', text: 'Chagos', center: [71.9, -6.5], at: 'चागोस।', size: 70, dx: -230, until: '1:धब्बा?'}],
    },
    {
      say: 'और वो धब्बा? माना जाता है, वो आज रियूनियन टापू के नीचे है। वहाँ का ज्वालामुखी, आज भी आग उगलता है।', hero: 'the volcano that still burns', camera: [{at: 'धब्बा?', center: [55.6, -20.95], zoom: 8.3, duration: 2.7, ease: 'dive'}],
      elements: [{type: 'label', text: '**Réunion** island', center: [55.5, -21.1], at: 'रियूनियन', size: 86, dx: -470, dy: -40}, {type: 'eruption', center: [55.71, -21.2], width: 420, at: 'ज्वालामुखी'}],
    },
    {
      chapter: 'दौड़', say: 'अब भारत ने रफ़्तार पकड़ी।', hero: 'India picks up speed',
      elements: [{type: 'drift', name: 'f', at: 0, keys: [{age: 66, lat: -15, lon: 60, R: 900, flag: 0.6}, {at: 0, duration: 3.6, ease: 'soft', age: 57, lat: -4, lon: 64}]}, {type: 'label', text: '**Full speed**', rides: 501, center: IND, at: 'रफ़्तार', size: 110, dx: 600, dy: 160}],
    },
    {say: 'साल में क़रीब पंद्रह सेंटीमीटर। सुनने में कम लगता है ना?', hero: 'fifteen centimetres', elements: [{type: 'card', component: 'Speeds', full: true, marks: ['पंद्रह', '1:बाल,', '2:आज'], at: 0, until: '+2'}]},
    {say: 'आपके सिर के बाल, लगभग इसी रफ़्तार से बढ़ते हैं।', hero: 'hair grows as fast', elements: []},
    {say: 'पर एक पूरे महाद्वीप के लिए, ये बहुत तेज़ है। आज भारत इसकी एक तिहाई रफ़्तार से चलता है।', hero: 'India today, a third of that', elements: []},
    {say: 'इतनी तेज़ी क्यों? कुछ वैज्ञानिक कहते हैं, नीचे से उठती गरमी ने धक्का दिया। कुछ कहते हैं, सामने का समुद्री तल उसे खींच रहा था।', hero: 'heat pushes, the sinking floor pulls', elements: [{type: 'card', component: 'Engine', full: true, marks: ['गरमी', 'समुद्री', '1:पक्का'], at: 0, until: '+1'}]},
    {say: 'पक्का जवाब, अभी किसी के पास नहीं है।', hero: 'an honest question mark', elements: []},
    {
      say: 'पर एक बात पक्की है। भारत और एशिया के बीच, एक पूरा समुद्र था। टेथिस।', hero: 'the lost sea between India and Asia',
      elements: [
        {type: 'drift', name: 'g', at: 0, until: '3:समुद्र', keys: [{age: 63, lat: 6, lon: 72, R: 760, flag: 0.6, margin: 0.8}, {at: 0, duration: 7, ease: 'soft', age: 59}, {at: '1:', duration: 5, ease: 'soft', age: 53, lat: 11, lon: 75, R: 840}, {at: '2:', duration: 5.5, ease: 'soft', age: 45, lat: 17, lon: 78, R: 980, margin: 0.9}]},
        {type: 'label', text: '**Tethys** Sea', rides: 0, center: [84, 20], at: 'टेथिस।', size: 108, until: '+1'},
      ],
    },
    {say: 'और भारत जितना आगे बढ़ता, ये समुद्र उतना सिकुड़ता जाता।', hero: 'the sea gets narrower', elements: []},
    {say: 'फिर, क़रीब पाँच करोड़ साल पहले, टेथिस ख़त्म हो गया। और भारत, एशिया से टकरा गया।', hero: 'India hits Asia', elements: [{type: 'counter', value: 50, suffix: ' million', caption: 'years ago', x: 1590, y: 300, at: 'पाँच', until: 'टकरा'}, {type: 'shake', at: 'टकरा', strength: 13}, {type: 'label', text: '**COLLISION**', rides: 0, center: [80, 20], at: 'टकरा', size: 170, until: '1:समुद्र'}]},
    {chapter: 'टक्कर', say: 'आम तौर पर, समुद्र का तल भारी होता है। वो दूसरी प्लेट के नीचे डूब जाता है।', hero: 'the heavy sea floor sinks', elements: [{type: 'card', component: 'Crash', full: true, marks: ['तल', '1:महाद्वीप', '2:मुड़ी।', '3:उठने'], at: 'समुद्र', until: '+3'}]},
    {say: 'पर महाद्वीप हल्के होते हैं। वो आसानी से नहीं डूबते।', hero: 'light continents do not', camera: [{at: 0, center: [82, 27], zoom: 4.8, duration: 3.6}], elements: []},
    {say: 'तो ज़मीन मुड़ी। टूटी। एक के ऊपर एक चढ़ती गई।', hero: 'the land folds', elements: []},
    {say: 'और बीच में फँसा समुद्र का तल, आसमान की तरफ़ उठने लगा।', hero: 'the sea floor rises', elements: []},
    {
      say: 'ऐसे बना, हिमालय। क़रीब चौबीस सौ किलोमीटर लंबा।', hero: 'the wall of the Himalaya', camera: [{at: 0, center: [84.5, 29.6], zoom: 5.2, duration: 1.5}],
      elements: [{type: 'route', points: ARC, color: KEY, glow: true, draw: 2.4, at: 'हिमालय।', until: '+1', sfx: 'ratchet'}, {type: 'label', text: 'Himalaya: **2,400 km**', center: [84, 25.3], at: 'क़रीब', size: 100}],
    },
    {say: 'उसके पीछे, तिब्बत भी उठ गया। इतना ऊँचा, कि उसे दुनिया की छत कहते हैं।', hero: 'Tibet, the roof of the world', camera: [{center: [87, 31], zoom: 5.3, duration: 1.4}], elements: [{type: 'label', text: '**Tibet**', sub: 'roof of the world', center: [87.5, 32.6], at: 'तिब्बत', size: 120}]},
    {
      say: 'और भारत का उत्तरी किनारा? वो एशिया के नीचे दब गया। कितना बड़ा था, इस पर वैज्ञानिक आज भी एकमत नहीं हैं।', hero: 'the edge that slid under Asia', camera: [{at: 0.6, center: EVEREST, zoom: 11.9, pitch: 45, bearing: 24, duration: 3.6}],
      elements: [
        {type: 'drift', name: 'h', at: 0, keys: [{age: 54, lat: 14, lon: 76, R: 1200, flag: 0.6, margin: 1}, {at: 1.2, duration: 7, ease: 'soft', age: 24, lat: 24, lon: 80, margin: 1}]},
        {type: 'callout', text: 'The **lost edge** of India', rides: 501, center: [84, 33], at: 'भारत', dx: 460, dy: 330, size: 84, until: 'कितना'}, {type: 'label', text: 'How big? Still **debated**', rides: 0, center: [98, 3], at: 'कितना', size: 80},
      ],
    },
    {
      say: 'अब समझ आया, एवरेस्ट पर समुद्र के निशान कहाँ से आए? वो चोटी, भारत के किनारे वाले एक पुराने समुद्र के तल से बनी है।', hero: 'Everest again: a piece of sea floor', camera: [{at: 0, bearing: 50, zoom: 12.2, duration: 8}],
      elements: [{type: 'card', component: 'Everest2', full: true, at: 0}, {type: 'label', text: 'Everest: old **sea floor**', center: EVEREST, at: 'वो', size: 100, dy: -300}],
    },
    {say: 'और इसका सबूत, शायद आपके घर के मंदिर में रखा हो।', hero: 'a black stone from the family shrine', camera: [{at: 0.8, center: [84.2, 28.3], zoom: 7.4, pitch: 0, bearing: 0, duration: 3}], elements: [{type: 'card', component: 'Shaligram', full: true, marks: ['1:शालिग्राम।', 90, 90], at: 0, until: '1:नेपाल'}]},
    {
      say: 'शालिग्राम। नेपाल की काली गंडकी नदी में मिलने वाला पवित्र पत्थर।', hero: 'the river that carries the stones',
      elements: [{type: 'callout', text: '**Kali Gandaki** river', sub: 'Nepal', center: [83.68, 28.75], at: 'नेपाल', dx: 460, dy: -230, size: 88}],
    },
    {say: 'कई शालिग्रामों में जो गोल चक्र दिखता है, वो एमोनाइट है। करोड़ों साल पुराना एक समुद्री जीव।', hero: 'the spiral was an animal', elements: [{type: 'card', component: 'Shaligram', full: true, marks: [-1, 'गोल', 'एमोनाइट'], at: 0}]},
    {chapter: 'तोहफ़ा', say: 'पर इस टक्कर ने, सिर्फ़ पहाड़ नहीं बनाए।', hero: 'mountains, and something else', camera: [{at: 0, center: [82, 26.4], zoom: 5.0, duration: 1.4}], elements: [{type: 'label', text: 'Not **only** mountains', center: [82, 26.4], at: 'पहाड़', size: 110}]},
    {say: 'हिमालय के वज़न से, उसके आगे की ज़मीन झुक गई। और एक लंबी खाई बन गई।', hero: 'the ground sags under the weight', elements: [{type: 'card', component: 'Trough', full: true, marks: ['झुक', '1:मिट्टी', '2:गंगा', '2:गहरी'], at: 0, until: '+2'}]},
    {say: 'फिर नदियाँ आईं। वो पहाड़ों को घिसती रहीं, और मिट्टी इस खाई में भरती रहीं। लाखों साल तक।', hero: 'rivers fill the trough', elements: []},
    {say: 'आज वही खाई, गंगा का मैदान है। कहीं-कहीं, ये मिट्टी कई किलोमीटर गहरी है।', hero: 'the plain, kilometres deep', elements: []},
    {
      say: 'इस मैदान पर, आज करोड़ों लोग रहते हैं। उनके खेतों की मिट्टी, टूटे हुए हिमालय से आई है।', hero: 'the Ganga and the fields around it', camera: [{at: 0, center: [82.6, 26.2], zoom: 6.05, duration: 1.4}],
      elements: [{type: 'route', points: GANGA, color: WATER, glow: true, draw: 3, at: 'मैदान', sfx: 'ratchet'}, {type: 'label', text: '**Ganga** plain', center: [80.2, 27.6], at: 'करोड़ों', size: 100, until: 'खेतों'}, {type: 'label', text: 'Soil made of **Himalaya**', center: [82.4, 24.1], at: 'मिट्टी', size: 92}],
    },
    {
      say: 'और सर्दियों में यही पहाड़, मध्य एशिया की बर्फ़ीली हवाओं को रोक लेता है।', hero: 'cold wind stops at the wall', camera: [{at: 0, center: [82, 33.5], zoom: 4.5, duration: 1.6}],
      elements: [...([[[70, 47], [75, 42], [77, 36]], [[84, 48], [84, 41], [84.5, 32.5]], [[98, 46], [95, 40], [93, 32]]] as LngLat[][]).map((points): Element => ({type: 'route', points, color: '#9FE6FF', arrow: true, draw: 1.6, at: 'मध्य', sfx: false})), {type: 'route', points: ARC, color: KEY, glow: true, draw: 1.4, at: 'पहाड़,'}, {type: 'label', text: '**Cold** wind, blocked', center: [80.5, 23], at: 'बर्फ़ीली', size: 100, color: '#DDF3FF'}],
    },
    {
      chapter: 'आज', say: 'पर ये कहानी ख़त्म नहीं हुई। भारत आज भी चल रहा है।', hero: 'India in its flag, still on the move', camera: [{at: 0, center: [80, 22.6], zoom: 4.4, duration: 1.5}],
      elements: [flag(0.2, '+1'), {type: 'route', points: [[88, 6], [88.3, 11], [88.7, 19]], color: RED, arrow: true, draw: 1.4, at: 'आज'}, {type: 'label', text: 'Still **moving**', center: [66, 13], at: 'भारत', size: 110}],
    },
    {
      say: 'हर साल क़रीब पाँच सेंटीमीटर। और उसमें से लगभग दो सेंटीमीटर, सीधे हिमालय में दबते हैं।', hero: 'five centimetres, two of them into the mountains',
      elements: [{type: 'counter', value: 5, suffix: ' cm', caption: 'every year', x: 460, y: 620, at: 'पाँच'}, {type: 'callout', text: '**2 cm** squeezed in here', center: [84, 28.6], at: 'दो', dx: 330, dy: -200, size: 76}],
    },
    {say: 'ज़मीन इस दबाव को चुपचाप सहती रहती है। दशकों तक। सदियों तक।', hero: 'the rock bends in silence', elements: [{type: 'card', component: 'Spring', full: true, marks: ['दबाव', '1:छोड़'], at: 0, until: '2:अप्रैल'}]},
    {say: 'और फिर, एक दिन छोड़ देती है।', hero: 'and lets go', elements: []},
    {
      say: 'पच्चीस अप्रैल, दो हज़ार पंद्रह। नेपाल में सात दशमलव आठ का भूकंप आया। आठ हज़ार से ज़्यादा लोग मारे गए।', hero: 'Nepal, 25 April 2015', camera: [{at: 0, center: [85.2, 27.9], zoom: 6.7, duration: 1.4}],
      elements: [{type: 'year', text: '25 April 2015', at: 'अप्रैल', until: 'नेपाल'}, {type: 'quake', points: [[84.73, 28.23]], km: 260, at: 'नेपाल', until: '1:माउंट'}, {type: 'label', text: 'Magnitude **7.8**', center: [84.73, 29.3], at: 'सात', size: 104}, {type: 'counter', value: 8000, suffix: '+', caption: 'people killed', x: 1540, y: 720, at: 'आठ'}],
    },
    {
      say: 'कुछ ही पलों में, ज़मीन के नीचे चट्टानें कई मीटर खिसक गईं। माउंट एवरेस्ट भी, तीन सेंटीमीटर सरक गया।', hero: 'even Everest moved', camera: [{at: 'माउंट', center: EVEREST, zoom: 9.6, duration: 1.7}],
      elements: [{type: 'label', text: 'Rock slipped by **metres**', center: [85.2, 26.6], at: 'ज़मीन', size: 84, until: 'माउंट'}, {type: 'callout', text: 'Everest: **3 cm** to the side', center: EVEREST, at: 'माउंट', dx: 350, dy: -210, size: 80}],
    },
    {
      say: 'और ये पहला नहीं था। उन्नीस सौ चौंतीस, बिहार और नेपाल। उन्नीस सौ पचास, असम। दो हज़ार पाँच, कश्मीर।', hero: 'one quake after another along the wall', camera: [{at: 0, center: [84.5, 30.2], zoom: 5.0, duration: 1.6}],
      elements: [
        {type: 'quake', points: [[86.6, 26.9]], km: 300, at: 'चौंतीस,'}, {type: 'label', text: '**1934**', sub: 'Bihar, Nepal', center: [86.6, 26.9], at: 'चौंतीस,', size: 78, dy: 90},
        {type: 'quake', points: [[96.4, 28.4]], km: 300, at: 'पचास,'}, {type: 'label', text: '**1950**', sub: 'Assam', center: [96.4, 28.4], at: 'पचास,', size: 78, dx: -90, dy: 95},
        {type: 'quake', points: [[73.6, 34.5]], km: 300, at: 'कश्मीर।'}, {type: 'label', text: '**2005**', sub: 'Kashmir', center: [73.6, 34.5], at: 'दो', size: 78, dx: 90, dy: 95},
      ],
    },
    {
      say: 'अगला कब आएगा, ये कोई नहीं बता सकता। पर दबाव हर दिन बढ़ रहा है।', hero: 'the whole arc glows red', grade: 'data', camera: [{at: 0, center: [84.5, 29.4], zoom: 5.15, duration: 1.4}],
      elements: [{type: 'route', points: ARC, color: RED, glow: true, draw: 2, at: 0.4}, {type: 'label', text: 'When? **Nobody** knows', center: [84.5, 25.4], at: 'कब', size: 104, until: 'दबाव'}, {type: 'label', text: 'Pressure **grows daily**', center: [84.5, 25.4], at: 'दबाव', size: 104}],
    },
    {
      chapter: 'अंत', say: 'तो एक टापू ने, दुनिया का सबसे ऊँचा पहाड़ कैसे बनाया?', hero: 'the whole journey once more',
      elements: [
        {type: 'drift', name: 'i', at: 0, until: '+1', keys: [{age: 88, lat: -22, lon: 57, R: 640, flag: 0.6, margin: 0.7}, {at: 0.2, duration: 10.5, ease: 'soft', age: 0, lat: 16, lon: 78, R: 760, margin: 0}]},
        {type: 'label', text: 'An island…', rides: 501, center: IND, at: 'टापू', size: 92, dx: 430, dy: -40},
      ],
    },
    {say: 'हर साल, बस कुछ सेंटीमीटर चलकर। करोड़ों साल तक, बिना रुके।', hero: 'a few centimetres a year', elements: [{type: 'label', text: 'A few **cm** a year', rides: 0, center: [108, -14], at: 'सेंटीमीटर', size: 100}]},
    {
      say: 'अगर आप सत्तर साल जिएँ, तो आपके पैरों के नीचे की ये ज़मीन, क़रीब साढ़े तीन मीटर आगे जा चुकी होगी।', hero: 'three and a half metres in one life', camera: [{at: 0, center: [79, 22.5], zoom: 4.7, duration: 1.5}],
      elements: [flag(0.2), {type: 'counter', value: 70, suffix: ' years', caption: 'one lifetime', x: 430, y: 420, at: 'सत्तर'}, {type: 'counter', value: 3.5, decimals: 1, suffix: ' m', caption: 'further along', x: 1500, y: 420, at: 'साढ़े'}],
    },
    {
      say: 'हम सोचते हैं, ज़मीन रुकी हुई है। पर हम सब, एक चलते हुए टापू पर बैठे हैं।', hero: 'India on the turning Earth', camera: [{at: 0.6, center: EVEREST, zoom: 12.4, pitch: 45, bearing: -30, duration: 3.6}],
      elements: [{type: 'drift', name: 'j', at: 0, keys: [{age: 0, lat: 20, lon: 80, R: 1250, flag: 0.6}, {at: 0, duration: 7, ease: 'soft', lat: 14, lon: 72, R: 470}]}, {type: 'label', text: 'Our **moving** island', rides: 0, center: [79, -8], at: 'चलते', size: 100}],
    },
    {
      say: 'और हिमालय? वो सिर्फ़ एक पहाड़ नहीं है। वो एक टक्कर है। जो आज भी जारी है।', hero: 'Everest, and the crash that never ended', camera: [{at: 0, zoom: 11.5, bearing: 14, duration: 9}],
      elements: [{type: 'card', component: 'Everest3', full: true, at: 0}, {type: 'label', text: 'Not just a mountain', center: EVEREST, at: 'सिर्फ़', size: 78, dy: -165, until: 'वो एक'}, {type: 'label', text: 'A **collision**,\nstill going on', center: EVEREST, at: 'टक्कर', size: 100, dy: -225, until: 'video'}],
    },
  ],
};
