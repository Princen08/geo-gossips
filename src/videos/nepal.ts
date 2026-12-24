import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/nepal/scenes.ts.txt and script.txt by drafts/nepal/build.py: change those, not this file.
const KTM: LngLat = [85.32, 27.71], GORKHA: LngLat = [84.63, 28.0], PATNA: LngLat = [85.14, 25.6], SINDHULI: LngLat = [85.955, 27.28], BETRAWATI: LngLat = [85.18, 27.97], TASHI: LngLat = [88.88, 29.27], BEIJING: LngLat = [116.4, 39.9];
const DOON: LngLat = [78.03, 30.32], ALMORA: LngLat = [79.66, 29.6], NALAPANI: LngLat = [78.085, 30.34], MAKWANPUR: LngLat = [85.15, 27.41], SUGAULI: LngLat = [84.74, 26.77], LUCKNOW: LngLat = [80.95, 26.85], LONDON: LngLat = [-0.13, 51.5];
/** Terrarium elevation tiles, 49 even steps from the Terai (86.05 E, 26.62 N) to Everest. The last sample (8,732 m) is replaced by the official 8,849 m. */
const RISE = [72, 76, 76, 89, 82, 89, 95, 96, 114, 276, 153, 226, 178, 302, 552, 1200, 892, 1059, 892, 987, 1245, 1025, 914, 1548, 1422, 1765, 2376, 2950, 2565, 2047, 2805, 3037, 3107, 2565, 1850, 2141, 1961, 2620, 4327, 4588, 4641, 5345, 4639, 4842, 5086, 4718, 5099, 7146, 8849, 6725, 6804, 6563, 6244, 5983, 5951, 5540, 5570, 5056, 5758, 5497, 5345, 4447, 4924];
const RED = '#E62E2D', SUBJ = '#FF6B00', KEY = '#FFD60A', WATER = '#00E5FF', GOOD = '#32D74B', RIVAL = '#1E6BFF';
const N = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.82): Element => ({type: 'flag', area: 'npl', iso2: 'np', at, until, opacity, sfx: false});
const RAJ = ['ind', 'pak', 'bgd', 'mmr'];
const raj = (at: Element['at'] = 0, until?: Element['until'], opacity = 0.5): Element[] => RAJ.map((area) => ({type: 'fill', area, color: RIVAL, opacity, at, until, sfx: false}));
const west = (at: Element['at'] = 0, until?: Element['until'], color = SUBJ): Element => ({type: 'fill', area: 'utk', color, opacity: 0.6, at, until, sfx: false});
const east = (at: Element['at'] = 0, until?: Element['until'], color = SUBJ): Element => ({type: 'fill', area: 'skm', color, opacity: 0.6, at, until, sfx: false});

export const nepal: VideoConfig = {
  id: 'nepal',
  title: 'Why was Nepal never colonised?',
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  accent: KEY,
  captions: false,
  imagery: 'esri',
  brightness: 0.86,
  sway: 0.45,
  tail: 2,
  wordsPerSecond: 2.5,
  start: {center: [84.1, 28.2], zoom: 6.7, pitch: 0, bearing: 0},
  areas: {
    npl: {country: 'NPL'}, ind: {country: 'IND'}, chn: {country: 'CHN'}, pak: {country: 'PAK'}, bgd: {country: 'BGD'}, mmr: {country: 'MMR'}, gbr: {country: 'GBR'},
    utk: {state: 'IN-UT'}, skm: {state: 'IN-SK'}, ody: {state: 'IN-OR'},
  },
  images: {
    'library/gurkha.png': {what: 'Gorkha soldier of about 1814: the hero of the video, in chapters 2, 4, 5, 6, 8 and 9', prompt: 'Gorkha hill soldier of the early 1800s, dark wrapped turban, short dark jacket, white trousers, curved kukri knife in his belt, musket on his shoulder, proud and calm'},
    'library/mosquito.png': {what: 'A mosquito, seen from the side, for the malaria chapter', prompt: 'big mosquito in side view facing right, long thin legs, striped body, transparent wings, slightly grumpy, no blood'},
    'library/yam.png': {what: 'A yam (tarul), the root in the king\'s famous warning, in chapters 2, 6 and 9', prompt: 'one long brown yam root with rough skin and small hair roots, front view, no face'},
    'jung-bahadur.jpg': {what: 'Portrait of Jung Bahadur Rana, 1849 or 1850. Public domain: "Jang Bahadur Rana portrait by Bhajuman Chitrakar (1849)" on Wikimedia Commons', real: true},
    'prithvi.jpg': {what: 'Portrait of King Prithvi Narayan Shah. Public domain: "Prithvi Narayan Shah (oldest picture)" on Wikimedia Commons', real: true},
  },
  facts: [
    'Sources of every claim: drafts/nepal/sources.md',
    'British India is drawn with the countries of today (India, Pakistan, Bangladesh, Myanmar), princely states included. Not a map of one exact year',
    'Gorkha rule in the west and east is drawn with today\'s Uttarakhand and Sikkim. The real limits of 1814 were different and are not drawn',
    'All borders are those of today, in the Indian official view. Kalapani and Limpiyadhura are disputed between India and Nepal',
    'Cross-section: 49 elevation samples from Terrarium tiles between the Terai and Everest, summit set to the official 8,849 m. Heights to scale, width not',
    'Marches, voyages and the wool road are rough courses. Soldiers, king, tiger and other figures are drawings',
    'Makwanpur: "thirty miles from the capital" (John Whelpton). The straight line on the map is shorter',
    'Gillespie engraving: George Henry Thompson, Cassell\'s Illustrated History of India, 1890, made long after the event. Public domain',
    'Portraits: Prithvi Narayan Shah, 19th-century portrait in a modern reproduction, and Jung Bahadur Rana by Bhajuman Chitrakar, 1849. Both supplied by the user, listed as public domain on Wikimedia Commons',
    'Troops picture: described on Commons as Gorkha troops (right) at Hetauda, Makwanpur, in 1816, painted later, public domain (Wikimedia Commons, Sugauli treaty.jpg)',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'नेपाल जंग हार गया था। फिर भी, अंग्रेज़ उसे **ग़ुलाम नहीं** बना पाए।', hero: 'Nepal in its own flag, alone',
      elements: [N(), {type: 'label', text: '**Lost** the war', center: [84.1, 30.9], dy: 32, at: 0.1, until: 'भी', size: 110}, {type: 'label', text: '**Never** colonised', center: [84.1, 30.9], dy: 39, at: 'ग़ुलाम', size: 120}],
    },
    {
      say: 'ज़रा नक़्शा देखिए। नेपाल, हमारे **ओडिशा** से भी छोटा है।', hero: 'Odisha lies on top of Nepal',
      camera: [{center: [84.2, 24.4], zoom: 5.6, duration: 1.7}],
      elements: [N(0, '+0', 0.7), {type: 'fill', area: 'ody', color: SUBJ, at: 'ओडिशा'}, {type: 'label', text: 'Nepal: 147,516 km²', center: [84.2, 30.6], dy: 52, at: 'नेपाल', size: 72}, {type: 'label', text: 'Odisha: **155,707 km²**', center: [84.3, 18.2], at: 'हमारे', size: 72}],
    },
    {
      say: 'इसके **तीन तरफ़** भारत है। वही भारत, जिस पर अंग्रेज़ों का राज था।', hero: 'British India closes round on three sides',
      camera: [{center: [83.5, 25.5], zoom: 5.1, duration: 1.6}],
      elements: [N(0, '+2'), {type: 'fill', area: 'ind', color: RIVAL, opacity: 0.5, at: 'भारत', until: '+0'}, {type: 'label', text: '**British** India', center: [80, 21.8], at: 'वही', size: 100}],
    },
    {
      say: 'दिल्ली गई। बंगाल गया। पंजाब गया। बर्मा तक चला गया।', hero: 'one after another they turn blue',
      camera: [{center: [83.5, 24], zoom: 4.45, duration: 1.5}],
      elements: [{type: 'fill', area: 'ind', color: RIVAL, opacity: 0.5, at: 0, until: '+1', flash: false, sfx: false}, {type: 'pin', text: 'Delhi', center: [77.21, 28.61], at: 'दिल्ली', side: 'right'}, {type: 'fill', area: 'bgd', color: RIVAL, opacity: 0.5, at: 'बंगाल', until: '+1'}, {type: 'pin', text: 'Bengal', center: [88.36, 22.57], at: 'बंगाल', side: 'left'}, {type: 'fill', area: 'pak', color: RIVAL, opacity: 0.5, at: 'पंजाब', until: '+1'}, {type: 'pin', text: 'Punjab', center: [74.34, 31.55], at: 'पंजाब', side: 'left'}, {type: 'fill', area: 'mmr', color: RIVAL, opacity: 0.5, at: 'बर्मा', until: '+1'}, {type: 'label', text: 'Burma', center: [96.2, 19], at: 'बर्मा', size: 72}],
    },
    {
      say: 'पर इनके बीच की ये पतली सी पट्टी, कभी ब्रिटिश राज का हिस्सा नहीं बनी।', hero: 'one thin strip stays out',
      camera: [{center: [84.5, 26.6], zoom: 5.3, duration: 1.7}],
      elements: [{type: 'ring', center: [84.1, 28.3], width: 800, height: 400, rotate: 12, at: 'पट्टी', color: KEY}, {type: 'label', text: '**Never** British', center: [84.1, 31.9], at: 'कभी', size: 110}],
    },
    {
      say: 'अक्सर जवाब मिलता है, गोरखा बहुत बहादुर थे। बहादुर तो थे। पर ये **आधा सच** है।', hero: 'the brave soldier is only half the answer',
      camera: [{center: [84.1, 28.2], zoom: 6.5, duration: 1.5}],
      elements: [{type: 'sticker', src: 'library/gurkha.png', center: [84.1, 28], width: 330, at: 'गोरखा', enter: 'rise'}, {type: 'label', text: 'Brave **Gurkhas?**', center: [80.0, 30.1], at: 'गोरखा', until: 'बहादुर तो', size: 88}, {type: 'label', text: 'Only **half** true', center: [80.0, 30.1], at: 'बहादुर तो', size: 100}],
    },
    {say: 'क्योंकि जो देश जंग हार जाए, वो **आज़ाद** कैसे रह सकता है?', hero: 'Nepal in the dark, one question', grade: 'data', elements: [N(0.1), {type: 'light', center: [84.1, 28.3], radius: 470, at: 0.2}, {type: 'label', text: 'Lost, but **free?**', center: [84.1, 31.0], at: 'आज़ाद', size: 120}]},
    {
      chapter: 'दो पत्थरों के बीच', say: 'कहानी शुरू होती है एक छोटे से पहाड़ी राज्य से। **गोरखा।**', hero: 'dive to a small hill town',
      camera: [{center: GORKHA, zoom: 9.6, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'radar', center: GORKHA, at: 'राज्य', color: SUBJ}, {type: 'label', text: '**Gorkha**', center: GORKHA, dy: -130, at: 'राज्य', size: 130}],
    },
    {
      say: 'तब आज वाला नेपाल था ही नहीं। पहाड़ों में दर्जनों छोटे-छोटे राज्य थे।', hero: 'hills full of little kingdoms',
      camera: [{center: [84.0, 28.3], zoom: 7.0, duration: 1.7}],
      elements: [{type: 'icons', icon: 'house', points: [[81.7, 29.2], [82.2, 28.9], [82.6, 28.4], [83.2, 28.3], [83.5, 27.9], [83.98, 28.2], [84.4, 27.95], [85.3, 27.7], [86.2, 27.1], [87.3, 26.9]], size: 1, at: 'दर्जनों'}, {type: 'label', text: 'No **Nepal**', center: [84.1, 30.4], at: 0.1, until: 'दर्जनों', size: 100}, {type: 'label', text: 'Small **kingdoms**', center: [84.1, 30.4], at: 'दर्जनों', size: 88}],
    },
    {
      say: '**गोरखा** का राजा था, पृथ्वी नारायण शाह। और उसकी नज़र थी, काठमांडू घाटी पर।', hero: 'a king and the valley he wants',
      camera: [{center: [85.0, 27.85], zoom: 9.1, duration: 1.7}],
      elements: [{type: 'footage', src: 'prithvi.jpg', shape: 'card', ratio: 1.386, x: 420, y: 430, width: 330, at: 'राजा'}, {type: 'label', text: 'Prithvi Narayan **Shah**', center: [84.45, 27.42], at: 'पृथ्वी', size: 70}, {type: 'route', points: [GORKHA, KTM], color: SUBJ, arrow: true, draw: 1.1, at: 'नज़र', sfx: 'ratchet'}, {type: 'pin', text: 'Kathmandu Valley', center: KTM, at: 'नज़र', side: 'right'}],
    },
    {
      say: 'घाटी के राजा घबरा गए। उन्होंने मदद माँगी, **ईस्ट इंडिया कंपनी** से।', hero: 'a call for help goes south',
      camera: [{center: [85.6, 26.6], zoom: 7.5, duration: 1.6}],
      elements: [{type: 'pin', text: 'Kathmandu', center: KTM, at: 0.2, side: 'right'}, {type: 'route', points: [KTM, PATNA], color: WATER, dashed: true, arrow: true, draw: 1.2, at: 'मदद', sfx: 'ratchet'}, {type: 'label', text: '**East India** Company', center: [87.3, 25.6], at: 'मदद', size: 84}],
    },
    {
      say: 'सत्रह सौ सड़सठ में, कंपनी ने कैप्टन किनलॉक को भेजा। साथ में, क़रीब **ढाई हज़ार** सैनिक।', hero: 'redcoats march north',
      elements: [{type: 'film', text: '1767', at: 'सड़सठ'}, {type: 'travel', points: [PATNA, [85.5, 26.4], SINDHULI], src: 'library/soldier.png', width: 200, duration: 3, at: 'कंपनी'}, {type: 'counter', value: 2400, prefix: 'about ', caption: 'soldiers with Captain Kinloch', x: 1430, y: 640, at: 'भेजा'}],
    },
    {
      say: 'पर वो काठमांडू तक पहुँच ही नहीं पाए। **सिंधुली** की पहाड़ियों में, गोरखाओं ने उन्हें हरा दिया।', hero: 'stopped in the hills of Sindhuli',
      camera: [{center: [85.85, 27.42], zoom: 9.2, duration: 1.8}],
      elements: [{type: 'pin', text: 'Kathmandu', center: KTM, at: 0.3, side: 'left'}, {type: 'x', center: SINDHULI, at: 'सिंधुली'}, {type: 'label', text: '**Sindhuli**', center: [86.35, 27.42], at: 'सिंधुली', size: 100}, {type: 'sticker', src: 'library/gurkha.png', center: [85.65, 27.5], width: 230, at: 'गोरखाओं'}, {type: 'label', text: 'Company **beaten**', center: [86.45, 27.1], at: 'पहाड़ियों', size: 84}],
    },
    {
      say: 'पृथ्वी नारायण शाह ने घाटी जीत ली। और कहा जाता है, उन्होंने अपने वारिसों को एक चेतावनी दी।', hero: 'the valley becomes the capital',
      camera: [{center: KTM, zoom: 10.8, duration: 2}],
      elements: [{type: 'footage', src: 'prithvi.jpg', shape: 'card', ratio: 1.386, x: 420, y: 480, width: 330, at: 0.4}, {type: 'label', text: 'Valley **taken**', center: [85.32, 27.86], at: 0.1, until: 'और', size: 88}, {type: 'label', text: 'A **warning** to his heirs', center: [85.32, 27.86], at: 'कहा', size: 92}, {type: 'sticker', src: 'library/gurkha.png', center: [85.36, 27.69], width: 240, at: 'वारिसों'}],
    },
    {
      say: 'ये देश, **दो पत्थरों** के बीच दबे एक कंद जैसा है।', hero: 'a yam caught between two rocks',
      elements: [{type: 'board', at: 0}, {type: 'sticker', src: 'library/rock.png', x: 560, y: 520, width: 420, at: 0.4}, {type: 'sticker', src: 'library/rock.png', x: 1360, y: 520, width: 420, at: 'दो'}, {type: 'sticker', src: 'library/yam.png', x: 960, y: 600, width: 180, at: 'कंद'}, {type: 'counter', value: 2, suffix: ' stones', caption: 'and one yam', x: 960, y: 170, at: 'पत्थरों'}],
    },
    {
      say: 'उत्तर का पत्थर, **चीन।** दक्षिण का पत्थर, अंग्रेज़।', hero: 'the two stones on the map',
      camera: [{center: [85.5, 29], zoom: 4.6, duration: 1.7}],
      elements: [N(0, '+1'), {type: 'fill', area: 'chn', color: RED, opacity: 0.45, at: 'चीन', until: '+1'}, {type: 'label', text: '**China**', center: [88, 34.6], at: 'चीन', until: '+1', size: 110}, ...raj('अंग्रेज़', '+1'), {type: 'label', text: '**The British**', center: [80, 22.6], at: 'अंग्रेज़', until: '+1', size: 110}],
    },
    {say: 'अब सवाल ये था, कि ये कंद पिसने से बचेगा कैसे?', hero: 'Nepal squeezed in the middle', elements: [{type: 'icons', icon: 'question', points: [[84.1, 28.3]], size: 2, at: 'कंद'}]},
    {
      chapter: 'जंगल की दीवार', say: 'पहला पहरेदार, कोई सैनिक नहीं था। वो एक **मच्छर** था।', hero: 'the guard is a mosquito',
      camera: [{center: [84.4, 27.45], zoom: 8.6, duration: 1.8}],
      elements: [{type: 'label', text: 'First **guard**', center: [84.4, 28.0], at: 0.1, until: 'वो', size: 100}, {type: 'sticker', src: 'library/mosquito.png', center: [84.4, 27.4], width: 420, at: 'मच्छर', enter: 'past'}, {type: 'label', text: 'A **mosquito**', center: [84.4, 28.0], at: 'वो', size: 120}],
    },
    {
      say: 'नेपाल के दक्षिण में एक मैदानी पट्टी है। **तराई।** आज यहाँ खेत और शहर हैं।', hero: 'the flat strip in the south',
      camera: [{center: [84.4, 27.4], zoom: 7.0, duration: 1.6}],
      elements: [N(0.1, 'तराई', 0.45), {type: 'route', points: [[80.4, 28.75], [81.6, 28.1], [83.1, 27.55], [84.6, 27.1], [86.0, 26.75], [87.8, 26.5]], color: GOOD, glow: true, draw: 1.6, at: 'पट्टी', until: '+1', sfx: 'ratchet'}, {type: 'label', text: 'The **Terai**', center: [83.2, 26.2], at: 'तराई', size: 120}],
    },
    {
      say: 'पर तब यहाँ घना जंगल था। दलदल, बाघ, और **मलेरिया।**', hero: 'jungle, tiger, fever',
      camera: [{center: [84.35, 27.5], zoom: 9.2, duration: 1.8}],
      elements: [{type: 'sticker', src: 'library/jungle-tree.png', center: [83.85, 27.55], width: 300, at: 'जंगल'}, {type: 'sticker', src: 'library/jungle-tree.png', center: [84.9, 27.58], width: 300, at: 'दलदल'}, {type: 'sticker', src: 'library/tiger.png', center: [84.35, 27.42], width: 320, at: 'बाघ'}, {type: 'label', text: '**Malaria**', center: [84.35, 27.8], at: 'दलदल', size: 120}],
    },
    {
      say: 'एक अंग्रेज़ ने लिखा था, गर्मी और बरसात में जो बाहर वाला यहाँ रात को सोता है, वो अक्सर मर जाता है।', hero: 'one night here can kill', grade: 'data',
      elements: [{type: 'light', center: [84.35, 27.5], radius: 330, at: 0.2}, {type: 'sticker', src: 'library/tent.png', center: [84.35, 27.48], width: 270, at: 'रात'}, {type: 'swarm', center: [84.35, 27.48], icon: 'warning', count: 7, radius: 260, at: 'सोता'}, {type: 'label', text: 'Sleep here, and often **die**', center: [84.35, 27.8], at: 'जो', size: 88}],
    },
    {
      say: 'यहाँ के थारू लोग पीढ़ियों से इसी जंगल में रहते आए थे। पर बाहर की फ़ौज के लिए, ये एक **जाल** था।', hero: 'home for some, a trap for an army',
      elements: [{type: 'sticker', src: 'library/hut.png', center: [83.95, 27.5], width: 270, at: 'थारू'}, {type: 'label', text: 'Home of the **Tharu**', center: [83.95, 27.76], at: 'थारू', until: 'पर', size: 76}, {type: 'sticker', src: 'library/villager.png', center: [84.2, 27.47], width: 200, at: 'रहते'}, {type: 'sticker', src: 'library/soldier.png', center: [84.75, 27.48], width: 240, at: 'फ़ौज'}, {type: 'label', text: 'A **trap** for armies', center: [84.6, 27.86], at: 'पर', size: 84}],
    },
    {
      say: 'किनलॉक के कई सैनिक, दुश्मन से पहले बीमारी से हारे।', hero: 'sick before the first shot',
      camera: [{center: [85.75, 26.95], zoom: 8.6, duration: 1.6}],
      elements: [{type: 'crowd', count: 24, icon: 'person', text: 'Many fell **sick**', marked: 10, mark: 'बीमारी', cols: 12, y: 620, landed: 40, at: 0.3}],
    },
    {
      say: 'और जंगल पार कर भी लिया, तो सामने पहाड़।', hero: 'the wall behind the wall',
      camera: [{center: [86.6, 27.7], zoom: 9.0, pitch: 45, duration: 2}],
      elements: [{type: 'label', text: 'The **mountains**', center: [86.6, 27.9], at: 'पार', size: 110}],
    },
    {
      say: 'नेपाल की ज़मीन, समुद्र तल से सिर्फ़ साठ मीटर ऊपर शुरू होती है। और एवरेस्ट पर, आठ हज़ार आठ सौ मीटर के पार चली जाती है।', hero: 'from the plain to the top of the world',
      elements: [{type: 'profile', heights: RISE, measureAt: 48, text: 'Everest', at: 0.2}, {type: 'counter', value: 60, suffix: ' m', caption: 'where the plain begins', x: 420, y: 540, at: 'साठ'}, {type: 'counter', value: 8849, suffix: ' m', x: 1330, y: 220, at: 'आठ'}],
    },
    {
      say: 'बाद में, राणा शासकों ने इस जंगल के कुछ हिस्से जान-बूझकर बचाए रखे। **दीवार** की तरह।', hero: 'a forest kept on purpose',
      camera: [{center: [84.4, 27.4], zoom: 7.6, pitch: 0, duration: 1.8}],
      elements: [{type: 'icons', icon: 'stop', points: [[82.9, 27.6], [84.0, 27.3], [85.1, 27.05], [86.1, 26.85]], size: 1.4, at: 'दीवार'}, {type: 'label', text: 'A forest **wall**', center: [84.4, 28.5], at: 'जंगल', size: 110}, {type: 'sticker', src: 'library/jungle-tree.png', center: [83.4, 27.5], width: 230, at: 'हिस्से'}],
    },
    {say: 'पर **दीवार** के पीछे बैठना, गोरखाओं की आदत नहीं थी।', hero: 'the soldier looks beyond the wall', elements: [{type: 'sticker', src: 'library/gurkha.png', center: [84.5, 27.85], width: 320, at: 'गोरखाओं', enter: 'rise'}]},
    {
      chapter: 'बहुत तेज़, बहुत दूर', say: 'वो फैलने लगे। पहले उत्तर की तरफ़, **तिब्बत** में।', hero: 'an arrow over the Himalaya',
      camera: [{center: [87.0, 28.6], zoom: 6.7, duration: 1.7}],
      elements: [N(0.1, '+2', 0.6), {type: 'route', points: [KTM, [85.97, 28.15], TASHI], color: SUBJ, arrow: true, draw: 1.3, at: 'उत्तर', sfx: 'ratchet'}, {type: 'label', text: '**Tibet**', center: [87.6, 30.3], at: 'उत्तर', size: 120}],
    },
    {
      say: 'पर **तिब्बत** के पीछे खड़ा था, चीन का सम्राट।', hero: 'behind Tibet stands an emperor',
      camera: [{center: [99, 33.5], zoom: 4.2, duration: 1.8}],
      elements: [{type: 'fill', area: 'chn', color: RED, opacity: 0.45, at: 'चीन', until: '+0'}, {type: 'label', text: 'Emperor of **China**', center: [106, 31], at: 'खड़ा', size: 88}],
    },
    {
      say: 'सत्रह सौ बानवे में, **चीन** की फ़ौज हिमालय पार करके, काठमांडू के क़रीब तक आ गई।', hero: 'a red arrow almost reaches Kathmandu',
      camera: [{center: [86.4, 28.4], zoom: 7.1, duration: 2.2}],
      elements: [{type: 'film', text: '1792', at: 'बानवे'}, {type: 'route', points: [TASHI, [86.6, 29.0], [85.3, 28.5], BETRAWATI], color: RED, arrow: true, draw: 1.8, at: 'फ़ौज', sfx: 'ratchet'}, {type: 'pin', text: 'Kathmandu', center: KTM, at: 'काठमांडू', side: 'right'}],
    },
    {
      say: 'नेपाल को समझौता करना पड़ा। हर पाँच साल में, **चीन** के दरबार में तोहफ़े भेजने होंगे।', hero: 'gifts travel to Beijing',
      camera: [{center: [100, 33], zoom: 4.15, duration: 1.9}],
      elements: [N(0, '+0', 0.7), {type: 'travel', points: [KTM, [91.1, 29.65], [104, 34], BEIJING], src: 'library/chest.png', width: 170, duration: 2.8, at: 'चीन'}, {type: 'pin', text: 'Beijing', center: BEIJING, at: 'दरबार', side: 'left'}, {type: 'counter', value: 5, prefix: 'every ', suffix: ' years', caption: 'gifts for the emperor', x: 1000, y: 780, at: 'पाँच'}],
    },
    {
      say: 'उत्तर का दरवाज़ा बंद हुआ। तो **गोरखा** पश्चिम की तरफ़ मुड़े।', hero: 'north closed, west open',
      camera: [{center: [82.5, 28.9], zoom: 6.3, duration: 1.9}],
      elements: [N(0, '+3', 0.7), {type: 'icons', icon: 'stop', points: [[85.4, 28.6], [84.0, 29.2]], size: 1.5, at: 'बंद'}, {type: 'route', points: [[83, 28.8], [79.6, 30.2]], color: SUBJ, arrow: true, draw: 1.1, at: 'पश्चिम', sfx: 'ratchet'}],
    },
    {
      say: 'कुमाऊँ जीता। गढ़वाल जीता। और **सतलुज** नदी तक पहुँच गए।', hero: 'Kumaon, Garhwal, up to the Sutlej',
      camera: [{center: [80.4, 29.7], zoom: 6.7, duration: 1.6}],
      elements: [west('कुमाऊँ', '+3'), {type: 'label', text: 'Kumaon', center: [79.9, 29.5], at: 'कुमाऊँ', size: 66}, {type: 'label', text: 'Garhwal', center: [78.9, 30.6], at: 'गढ़वाल', size: 66}, {type: 'route', points: [[78.6, 31.6], [77.6, 31.4], [76.8, 31.35], [76.5, 31.2]], color: WATER, glow: true, draw: 1.2, at: 'सतलुज', sfx: 'ratchet'}, {type: 'label', text: '**Sutlej** river', center: [77.2, 32.2], at: 'सतलुज', size: 84}],
    },
    {
      say: 'पूरब में, **सिक्किम** का बड़ा हिस्सा भी उनके पास था।', hero: 'and Sikkim in the east',
      camera: [{center: [86.8, 27.8], zoom: 7.0, duration: 1.8}],
      elements: [east('सिक्किम', '+2'), {type: 'label', text: '**Sikkim**', center: [88.5, 28.6], at: 'सिक्किम', size: 100}],
    },
    {
      say: 'यानी आज के देहरादून और अल्मोड़ा, तब **गोरखा** राज में थे। वहाँ के लोग इस राज को, आज भी सख़्ती और ज़ुल्म के लिए याद करते हैं।', hero: 'two Indian towns under Gorkha rule',
      camera: [{center: [79.3, 30.0], zoom: 7.8, duration: 2}],
      elements: [{type: 'pin', text: 'Dehradun', center: DOON, at: 'देहरादून', side: 'left'}, {type: 'pin', text: 'Almora', center: ALMORA, at: 'अल्मोड़ा', side: 'right'}, {type: 'label', text: 'Under **Gorkha** rule', center: [79.3, 31.4], dy: 86, at: 'देहरादून', until: 'वहाँ', size: 88}, {type: 'label', text: 'Remembered as **harsh**', center: [79.3, 31.4], dy: 69, at: 'लोग', size: 88}, {type: 'sticker', src: 'library/villager.png', center: [78.9, 30.0], width: 210, at: 'आज भी'}],
    },
    {
      say: 'और अब, नीचे मैदानों में एक और ताक़त फैल रही थी। **ईस्ट इंडिया कंपनी।**', hero: 'blue spreads over the plains',
      camera: [{center: [82.5, 25.5], zoom: 5.5, duration: 1.9}],
      elements: [N(0, '+1', 0.75), west(0, '+1'), east(0, '+1'), {type: 'route', points: [[88.36, 22.57], [85.14, 25.6], [82.0, 25.4], [79.0, 27.6]], color: RIVAL, glow: true, arrow: true, draw: 1.8, at: 'मैदानों', sfx: 'ratchet'}, {type: 'label', text: '**East India** Company', center: [81, 23], at: 'ताक़त', size: 92}, {type: 'sticker', src: 'library/soldier.png', center: [89.4, 23.6], width: 230, at: 'फैल'}],
    },
    {
      say: 'दोनों की सरहद एक थी। पर वो सरहद थी कहाँ, ये किसी को ठीक से पता नहीं था।', hero: 'question marks along the border',
      camera: [{at: 'पर', center: [83, 27.8], zoom: 6.0, duration: 1.6}],
      elements: [{type: 'icons', icon: 'question', points: [[80.6, 28.3], [83.2, 27.2], [85.8, 26.5]], size: 1.6, at: 'कहाँ'}, {type: 'label', text: '**Where** is the border?', center: [83, 31.2], at: 'कहाँ', size: 92}],
    },
    {
      chapter: 'जंग', say: 'अठारह सौ चौदह। कंपनी ने जंग का ऐलान कर दिया।', hero: 'the year of the war',
      elements: [{type: 'film', text: '1814', at: 0.1}, N(0.2, undefined, 0.75), {type: 'fill', area: 'ind', color: RIVAL, opacity: 0.45, at: 'कंपनी', sfx: false}, {type: 'icons', icon: 'swords', points: [[78.6, 29.3], [82.2, 27.6], [85.6, 26.7]], size: 2, at: 'जंग'}, {type: 'label', text: '**War**', center: [83, 32], at: 'जंग', size: 130}],
    },
    {
      say: 'पहली बड़ी लड़ाई कहाँ हुई? आज के देहरादून के पास। **नालापानी।**', hero: 'dive to a hill beside Dehradun',
      camera: [{center: NALAPANI, zoom: 11.6, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'pin', text: 'Dehradun', center: DOON, at: 'देहरादून', side: 'left'}, {type: 'radar', center: NALAPANI, at: 'नालापानी', until: '+1', color: RED}, {type: 'label', text: '**Nalapani**', center: [78.1, 30.42], at: 'पास', size: 120}],
    },
    {say: 'एक छोटा सा क़िला। अंदर क़रीब **छह सौ** लोग। औरतें और बच्चे भी।', hero: 'a small fort full of people', elements: [{type: 'sticker', src: 'library/castle.png', center: NALAPANI, width: 330, at: 'क़िला', until: '+1'}, {type: 'counter', value: 600, prefix: 'about ', caption: 'people inside', x: 960, y: 190, at: 'अंदर'}, {type: 'sticker', src: 'library/woman.png', center: [78.135, 30.335], width: 190, at: 'औरतें'}, {type: 'sticker', src: 'library/boy.png', center: [78.16, 30.33], width: 150, at: 'बच्चे'}]},
    {say: 'बाहर, कंपनी के हज़ारों सैनिक और तोपें।', hero: 'the ring of redcoats', elements: [{type: 'circle', center: NALAPANI, km: 4.5, color: RIVAL, draw: 1.2, at: 'बाहर'}, ...([[78.03, 30.36], [78.14, 30.36], [78.045, 30.305], [78.125, 30.305]] as LngLat[]).map((center, i): Element => ({type: 'sticker', src: 'library/soldier.png', center, width: 170, at: 'हज़ारों', sfx: i ? false : undefined})), {type: 'label', text: '**Thousands** outside', center: [78.085, 30.42], at: 'हज़ारों', size: 92}]},
    {say: 'पहले ही हमले में, अंग्रेज़ों का जनरल **गिलेस्पी** मारा गया।', hero: 'the engraving: the general falls', elements: [{type: 'footage', src: 'gillespie-nalapani.png', shape: 'card', x: 960, y: 440, width: 760, at: 0.3}, {type: 'label', text: 'General **Gillespie** killed', center: NALAPANI, dy: 330, at: 'हमले', size: 80}]},
    {
      say: 'एक महीना बीत गया, क़िला नहीं टूटा। तब अंग्रेज़ों ने उसका पानी काट दिया।', hero: 'the well runs dry',
      elements: [{type: 'counter', value: 30, suffix: ' days', caption: 'and the fort still stands', x: 960, y: 170, at: 'महीना', until: 'तब'}, {type: 'sticker', src: 'library/castle.png', center: NALAPANI, width: 300, at: 0}, {type: 'sticker', src: 'library/well.png', center: [78.14, 30.33], width: 230, at: 'पानी'}, {type: 'x', center: [78.14, 30.335], at: 'काट'}, {type: 'label', text: '**Water** cut off', center: [78.085, 30.42], at: 'तब', size: 100}],
    },
    {
      say: 'तीन दिन की प्यास के बाद, कप्तान बलभद्र कुँवर बाहर निकले। उनके साथ बचे थे, सिर्फ़ **सत्तर** लोग।', hero: 'seventy walk out',
      elements: [{type: 'sticker', src: 'library/castle.png', center: NALAPANI, width: 300, at: 0, sfx: false}, {type: 'sticker', src: 'library/gurkha.png', center: [78.12, 30.325], width: 260, at: 'बलभद्र'}, {type: 'label', text: 'Balbhadra **Kunwar**', center: [78.085, 30.42], at: 'बलभद्र', until: 'उनके', size: 88}, {type: 'counter', value: 70, from: 600, caption: 'left alive with him', x: 1470, y: 760, at: 'उनके', until: '+1'}],
    },
    {
      say: 'उन्होंने हथियार नहीं डाले। वो घेरा तोड़कर, पहाड़ों में निकल गए।', hero: 'through the ring into the hills',
      camera: [{center: [78.18, 30.38], zoom: 11.0, duration: 1.6}],
      elements: [{type: 'circle', center: NALAPANI, km: 4.5, color: RIVAL, draw: 0.6, at: 0}, {type: 'travel', points: [NALAPANI, [78.2, 30.39], [78.32, 30.45]], src: 'library/gurkha.png', width: 210, duration: 2.4, at: 'घेरा'}, {type: 'label', text: '**No** surrender', center: [78.1, 30.49], at: 'नहीं', size: 100}],
    },
    {
      say: 'बाद में अंग्रेज़ों ने वहाँ एक स्मारक बनाया। अपने दुश्मन के लिए। उस पर लिखा, हमारे **बहादुर विरोधी।**', hero: 'a stone for the enemy',
      camera: [{center: [78.085, 30.345], zoom: 12.6, duration: 1.8}],
      elements: [{type: 'callout', text: 'A **memorial** stone', center: [78.085, 30.345], at: 'स्मारक', until: 'उस', dx: 330, dy: -190, size: 78}, {type: 'label', text: '“Our **brave** adversary”', center: [78.085, 30.375], at: 'उस', size: 110}],
    },
    {say: 'पर बहादुरी से हर जंग नहीं जीती जाती।', hero: 'the hill goes dark', grade: 'data', camera: [{center: [78.085, 30.345], zoom: 11.6, duration: 1.2}], elements: [{type: 'label', text: 'Courage: **not enough**', center: [78.085, 30.36], at: 0.1, size: 100}]},
    {
      say: 'अंग्रेज़ जनरल ऑक्टरलोनी ने पश्चिम के क़िले एक-एक करके छीन लिए।', hero: 'forts in the west fall one by one',
      camera: [{center: [78.8, 30.3], zoom: 7.4, duration: 2}],
      elements: [west(0), {type: 'fill', area: 'utk', color: RIVAL, opacity: 0.65, at: 'छीन'}, {type: 'icons', icon: 'cross', points: [[76.8, 31.25], [77.3, 30.6], ALMORA], size: 1.8, at: 'क़िले'}, {type: 'label', text: '**Ochterlony** takes the west', center: [78.8, 32.0], dy: 32, at: 'ऑक्टरलोनी', size: 84}],
    },
    {
      say: 'और अठारह सौ सोलह में, वो मकवानपुर पहुँच गया। काठमांडू वहाँ से सिर्फ़ **पचास किलोमीटर** दूर था।', hero: 'the arrow stops just short of the capital',
      camera: [{center: [85.2, 27.35], zoom: 8.7, duration: 2.2}],
      elements: [{type: 'film', text: '1816', at: 'सोलह'}, {type: 'route', points: [[84.9, 26.7], [85.0, 27.1], MAKWANPUR], color: RIVAL, arrow: true, draw: 1.2, at: 'मकवानपुर', sfx: 'ratchet'}, {type: 'pin', text: 'Makwanpur', center: MAKWANPUR, at: 'मकवानपुर', side: 'left'}, {type: 'pin', text: 'Kathmandu', center: KTM, at: 'काठमांडू', side: 'right'}, {type: 'counter', value: 50, prefix: 'about ', suffix: ' km', caption: 'to the capital', x: 1430, y: 640, at: 'काठमांडू'}],
    },
    {say: 'नेपाल के पास अब एक ही रास्ता था। दस्तख़त।', hero: 'the troops of 1816, and a paper', elements: [{type: 'footage', src: 'gorkha-1816.jpg', shape: 'card', x: 960, y: 450, width: 820, at: 0.2}]},
    {
      chapter: 'वो रुक क्यों गए', say: 'सुगौली की संधि। नेपाल ने अपनी लगभग **एक तिहाई** ज़मीन खो दी।', hero: 'a third of the land goes',
      camera: [{center: [83.5, 28.2], zoom: 6.0, duration: 1.8}],
      elements: [N(0.1, '+2', 0.75), west(0.1, '+0'), east(0.1, '+0'), {type: 'pin', text: 'Sugauli', center: SUGAULI, at: 'सुगौली', side: 'right'}, {type: 'counter', value: 33, prefix: 'about ', suffix: '%', caption: 'of its land lost', x: 960, y: 170, at: 'नेपाल'}],
    },
    {
      say: 'पश्चिम में कुमाऊँ और गढ़वाल गए। पूरब में सिक्किम वाला इलाक़ा। और दक्षिण में, **तराई** का बड़ा हिस्सा।', hero: 'west, east and south turn blue',
      elements: [west('कुमाऊँ', '+1', RIVAL), {type: 'label', text: 'West', center: [78.6, 31.6], at: 'पश्चिम', size: 72}, east('सिक्किम', '+1', RIVAL), {type: 'label', text: 'East', center: [88.5, 28.8], at: 'पूरब', size: 72}, {type: 'route', points: [[80.4, 28.6], [81.6, 28.0], [83.1, 27.45], [84.6, 27.0], [86.0, 26.65], [87.8, 26.4]], color: RIVAL, glow: true, draw: 1.3, at: 'दक्षिण', sfx: 'ratchet'}, {type: 'label', text: 'Most of the **Terai**', center: [83.6, 25.6], at: 'दक्षिण', size: 84}, {type: 'sticker', src: 'library/wheat.png', center: [88.9, 25.4], width: 170, at: 'हिस्सा'}],
    },
    {
      say: 'आज के नेपाल की पूर्वी और पश्चिमी सरहद, मेची और महाकाली नदी, यहीं से आई।', hero: 'two rivers become borders',
      elements: [{type: 'border', area: 'npl', color: KEY, draw: 1.8, at: 'सरहद', sfx: 'ratchet'}, {type: 'callout', text: '**Mechi**', center: [88.1, 26.6], at: 'मेची', dx: 60, dy: 210, size: 80}, {type: 'callout', text: '**Mahakali**', center: [80.35, 29.4], at: 'महाकाली', dx: -260, dy: 190, size: 80}],
    },
    {
      say: 'काठमांडू में एक अंग्रेज़ अफ़सर भी बैठा दिया गया। **रेज़िडेंट।**', hero: 'one Englishman in Kathmandu',
      camera: [{center: KTM, zoom: 11.2, duration: 2.4, ease: 'dive'}],
      elements: [{type: 'sticker', src: 'library/soldier.png', center: [85.32, 27.71], width: 290, at: 'अफ़सर', enter: 'rise'}, {type: 'label', text: 'The **Resident**', center: [85.32, 27.82], at: 'बैठा', size: 110}],
    },
    {
      say: 'राजधानी **पचास किलोमीटर** दूर थी। तो अंग्रेज़ रुक क्यों गए? इसकी कोई एक वजह नहीं है। इतिहासकार कई वजहें गिनाते हैं।', hero: 'so close, and they stop',
      camera: [{center: [85.2, 27.5], zoom: 8.8, duration: 1.7}],
      elements: [{type: 'pin', text: 'Kathmandu', center: KTM, at: 0.2, side: 'right'}, {type: 'pin', text: 'Makwanpur', center: MAKWANPUR, at: 0.4, side: 'left'}, {type: 'label', text: '**Why** stop here?', center: [85.2, 28.05], at: 0.3, until: 'इसकी', size: 110}, {type: 'label', text: 'Not **one** reason', center: [85.2, 28.05], at: 'इसकी', size: 100}, {type: 'icons', icon: 'question', points: [[84.75, 27.7], [85.75, 27.5]], size: 1.8, at: 'इतिहासकार'}],
    },
    {
      say: 'पहली, **पैसा।** पहाड़ों की जंग बहुत महँगी पड़ी थी। और उन पहाड़ों से कमाई बहुत कम होती।', hero: 'the bill for a mountain war',
      camera: [{center: [84.1, 28.4], zoom: 7.4, duration: 1.7}],
      elements: [{type: 'counter', value: 1, prefix: 'Reason ', caption: 'money', x: 960, y: 170, at: 'पहली'}, {type: 'gather', center: [83.0, 28.2], count: 9, src: 'library/coins.png', size: 140, sub: 'cost of the war', at: 'महँगी'}, {type: 'sticker', src: 'library/coins.png', center: [85.8, 28.0], width: 130, at: 'कमाई'}, {type: 'label', text: 'Little to **earn**', center: [85.8, 27.4], at: 'उन', size: 72}],
    },
    {
      say: 'दूसरी, व्यापार। **तिब्बत** की क़ीमती ऊन का रास्ता चाहिए था। वो रास्ता, कुमाऊँ से मिल गया।', hero: 'the wool road through Kumaon',
      camera: [{center: [80.2, 30.4], zoom: 7.3, duration: 1.8}],
      elements: [{type: 'counter', value: 2, prefix: 'Reason ', caption: 'trade', x: 960, y: 170, at: 'दूसरी'}, west(0.2, undefined, RIVAL), {type: 'sticker', src: 'library/goat.png', center: [82.0, 31.0], width: 220, at: 'ऊन'}, {type: 'route', points: [[81.2, 30.9], [80.3, 30.2], ALMORA, [79.4, 28.9]], color: KEY, glow: true, arrow: true, draw: 1.6, at: 'रास्ता', sfx: 'ratchet'}, {type: 'label', text: 'Tibet\'s **wool**', center: [82.6, 30.4], at: 'ऊन', size: 80}, {type: 'pin', text: 'Kumaon', center: [79.66, 29.6], at: 'कुमाऊँ', side: 'left'}],
    },
    {
      say: 'तीसरी, **चीन।** नेपाल पर पूरा क़ब्ज़ा, यानी चीन से सीधा टकराव। कंपनी ये नहीं चाहती थी।', hero: 'the empire behind the mountains',
      camera: [{center: [88, 30], zoom: 4.5, duration: 1.8}],
      elements: [{type: 'counter', value: 3, prefix: 'Reason ', caption: 'China', x: 960, y: 170, at: 'तीसरी'}, N(0.1), {type: 'fill', area: 'chn', color: RED, opacity: 0.45, at: 'चीन', until: '+0'}, ...raj(0.2, '+0', 0.4), {type: 'icons', icon: 'swords', points: [[86.5, 28.6]], size: 2.2, at: 'टकराव'}],
    },
    {
      say: 'याद है वो दो पत्थर? एक पत्थर का डर, अब दूसरे पत्थर को रोक रहा था।', hero: 'one rock holds the other back',
      elements: [{type: 'board', at: 0}, {type: 'sticker', src: 'library/rock.png', x: 560, y: 520, width: 420, at: 0.1}, {type: 'sticker', src: 'library/rock.png', x: 1360, y: 520, width: 420, at: 0.1, sfx: false}, {type: 'sticker', src: 'library/yam.png', x: 960, y: 600, width: 180, at: 0.3, sfx: false}, {type: 'counter', value: 1, suffix: ' stone', caption: 'holds back the other', x: 960, y: 170, at: 'डर'}],
    },
    {
      say: 'और चौथी वजह? ख़ुद **गोरखा** सैनिक। अंग्रेज़ों ने उन्हें लड़ते देखा था। और जंग ख़त्म होने से पहले ही, उन्हें अपनी फ़ौज में **भर्ती** करना शुरू कर दिया।', hero: 'the enemy is hired',
      camera: [{center: [80.6, 29.6], zoom: 7.0, duration: 1.8}],
      elements: [{type: 'counter', value: 4, prefix: 'Reason ', caption: 'the soldiers', x: 960, y: 170, at: 0.1, until: 'अंग्रेज़ों'}, {type: 'sticker', src: 'library/gurkha.png', center: [79.8, 29.4], width: 350, at: 'गोरखा', enter: 'rise'}, {type: 'sticker', src: 'library/soldier.png', center: [82.0, 29.4], width: 220, at: 'अंग्रेज़ों'}, {type: 'label', text: '**1815:** hired by the British', center: [81.0, 31.2], at: 'जंग', size: 88}, {type: 'route', points: [[80.4, 29.1], [81.6, 29.1]], color: KEY, arrow: true, draw: 0.9, at: 'भर्ती', sfx: 'ratchet'}],
    },
    {
      say: 'जो चाहिए था, वो सब मिल रहा था। तो पूरा देश चलाने का ख़र्चा कौन उठाए?', hero: 'everything but the bill',
      camera: [{center: [84.1, 28.3], zoom: 6.6, duration: 1.6}],
      elements: [N(0.1), {type: 'label', text: 'Got it **all**', center: [84.1, 31.0], at: 0.1, until: 'तो', size: 80}, {type: 'label', text: 'Why **rule** it?', center: [84.1, 31.0], at: 'तो', size: 96}],
    },
    {
      chapter: 'दुश्मन से दोस्त', say: 'पर ख़तरा टला नहीं था। अगले तीस-चालीस साल में, अंग्रेज़ों ने सिंध लिया, पंजाब लिया, अवध लिया।', hero: 'Sindh, Punjab, Awadh fall',
      camera: [{center: [77, 27], zoom: 5.1, duration: 1.8}],
      elements: [N(0, '+0', 0.75), {type: 'label', text: '**1843** Sindh', center: [68.6, 26], at: 'सिंध', size: 76}, {type: 'label', text: '**1849** Punjab', center: [72.8, 31.2], at: 'पंजाब', size: 76}, {type: 'label', text: '**1856** Awadh', center: [80.95, 26.2], at: 'अवध', size: 76}],
    },
    {
      say: 'नेपाल में तब सत्ता एक आदमी के हाथ में थी। **जंग बहादुर राणा।**', hero: 'the man who holds Nepal',
      camera: [{center: KTM, zoom: 9.6, duration: 2.2, ease: 'dive'}],
      elements: [{type: 'footage', src: 'jung-bahadur.jpg', shape: 'card', ratio: 1.593, x: 560, y: 480, width: 440, at: 'आदमी'}, {type: 'label', text: 'Jung Bahadur **Rana**', center: [85.55, 27.72], dx: 40, at: 'आदमी', size: 84}],
    },
    {
      say: 'अठारह सौ पचास में, वो समुद्र पार करके **लंदन** गया। और महारानी विक्टोरिया से मिला।', hero: 'the ship to London',
      camera: [{center: [42, 33], zoom: 3.2, duration: 2}],
      elements: [{type: 'film', text: '1850', at: 'पचास'}, {type: 'travel', points: [[88.1, 21.6], [80.5, 5.2], [60, 12], [44, 12], [38, 20], [32.5, 30], [30, 32], [12, 37], [-6, 36], [-10, 43], [-4, 49.5], LONDON], src: 'library/sailing-ship.png', width: 170, flip: true, duration: 3.6, at: 'समुद्र'}, {type: 'pin', text: 'London', center: LONDON, at: 'लंदन', side: 'left'}, {type: 'label', text: 'Meets Queen **Victoria**', center: [38, 45], at: 'विक्टोरिया', size: 84}],
    },
    {
      say: 'उसने अंग्रेज़ों की ताक़त अपनी आँखों से देखी। और तय किया, इनसे लड़ना नहीं है।', hero: 'he counts the factories and the ships',
      camera: [{center: [-1.5, 52.3], zoom: 6.0, duration: 2.2}],
      elements: [{type: 'sticker', src: 'library/factory.png', center: [-2.2, 53.5], width: 250, at: 'ताक़त'}, {type: 'sticker', src: 'library/sailing-ship.png', center: [2.6, 51.9], width: 230, at: 'आँखों'}, {type: 'label', text: 'Do **not** fight them', center: [-1.5, 50.2], at: 'और', size: 100}],
    },
    {
      say: 'फिर आया अठारह सौ सत्तावन। भारत में बग़ावत की आग फैल गई।', hero: 'fire over the northern plains', grade: 'data',
      camera: [{center: [80.5, 27.3], zoom: 6.2, duration: 2.4}],
      elements: [{type: 'film', text: '1857', at: 'सत्तावन'}, {type: 'heatmap', points: [[77.7, 28.98, 1], [77.21, 28.61, 1], [80.35, 26.45, 1], [80.95, 26.85, 1], [78.57, 25.45, 0.9], [79.42, 28.35, 0.7], [84.66, 25.56, 0.7]], radius: 60, at: 'आग'}, {type: 'label', text: 'The **uprising**', center: [80.5, 30.4], at: 'बग़ावत', size: 110}],
    },
    {say: 'नेपाल के पास मौक़ा था। पुराना बदला लेने का।', hero: 'a chance for revenge', grade: 'data', camera: [{center: [83.2, 27.8], zoom: 6.6, duration: 1.6}], elements: [N(0.1, undefined, 0.8), {type: 'label', text: 'Time for **revenge?**', center: [83.5, 30.6], at: 'मौक़ा', size: 100}]},
    {
      say: 'पर जंग बहादुर ने उल्टा किया। वो हज़ारों सैनिक लेकर, अंग्रेज़ों की तरफ़ से **लखनऊ** पहुँच गया।', hero: 'the arrow goes to Lucknow, on the British side',
      camera: [{center: [82.8, 27.2], zoom: 7.0, duration: 1.7}],
      elements: [N(0, '+1', 0.7), {type: 'route', points: [KTM, [84.4, 26.9], [83.3, 26.75], LUCKNOW], color: SUBJ, arrow: true, draw: 1.7, at: 'हज़ारों', sfx: 'ratchet'}, {type: 'pin', text: 'Lucknow', center: LUCKNOW, at: 'लखनऊ', side: 'left'}, {type: 'label', text: 'On the **British** side', center: [82.8, 25.4], at: 'लेकर', size: 88}],
    },
    {say: 'भारत के लिए, ये एक **कड़वा सच** है। नेपाल के लिए, ये एक सौदा था।', hero: 'one act, two meanings', elements: [{type: 'label', text: 'India: a **bitter** truth', center: [81.4, 25.6], at: 'कड़वा', size: 80}, {type: 'label', text: 'Nepal: a **deal**', center: [84.3, 29.9], dy: 126, at: 'नेपाल', size: 80}]},
    {
      say: 'और उसकी क़ीमत मिली। अठारह सौ साठ में, अंग्रेज़ों ने पश्चिमी **तराई** का एक हिस्सा लौटा दिया।', hero: 'land comes back',
      camera: [{center: [81.2, 28.5], zoom: 8.0, duration: 1.8}],
      elements: [{type: 'film', text: '1860', at: 'साठ'}, N(0.2, '+1', 0.6), {type: 'route', points: [[80.2, 28.85], [80.7, 28.6], [81.3, 28.25], [81.9, 27.95]], color: GOOD, glow: true, draw: 1.4, at: 'तराई', until: '+1', sfx: 'ratchet'}, {type: 'label', text: 'Western Terai **returned**', center: [81.2, 29.7], dy: 53, at: 'अंग्रेज़ों', size: 88}],
    },
    {
      say: 'बाँके, बर्दिया, कैलाली, और कंचनपुर। वो आज भी नेपाल में हैं।', hero: 'four districts light up',
      elements: [{type: 'pin', text: 'Banke', center: [81.62, 28.05], at: 'बाँके', side: 'right', color: GOOD}, {type: 'pin', text: 'Bardiya', center: [81.35, 28.25], at: 'बर्दिया', side: 'left', color: GOOD}, {type: 'pin', text: 'Kailali', center: [80.7, 28.68], at: 'कैलाली', side: 'right', color: GOOD}, {type: 'pin', text: 'Kanchanpur', center: [80.18, 28.97], at: 'कंचनपुर', side: 'left', color: GOOD}],
    },
    {
      chapter: 'आज़ादी का काग़ज़', say: 'फिर पहला विश्व युद्ध आया। क़रीब एक लाख **गोरखा,** ब्रिटेन की तरफ़ से लड़े। हज़ारों लौटकर नहीं आए।', hero: 'a hundred thousand go to a far war',
      camera: [{center: [43, 37], zoom: 3.2, duration: 2}],
      elements: [N(0, '+0'), {type: 'route', points: [KTM, [72.8, 19], [44, 12], [32.5, 30], [5.4, 43.3], [2.8, 50.6]], color: SUBJ, glow: true, arrow: true, draw: 2, at: 'गोरखा', sfx: 'ratchet'}, {type: 'counter', value: 100000, prefix: 'about ', caption: 'Gurkhas in the First World War', x: 1000, y: 880, at: 'लाख'}, {type: 'pin', text: 'France', center: [2.8, 50.6], at: 'तरफ़', side: 'left'}],
    },
    {
      say: 'बदले में, नेपाल ने एक चीज़ माँगी। एक **काग़ज़।**', hero: 'one demand',
      camera: [{center: KTM, zoom: 9.4, duration: 2.6, ease: 'dive'}],
      elements: [{type: 'label', text: 'One **paper**', center: [85.32, 27.95], at: 'एक चीज़', size: 130}],
    },
    {
      say: 'इक्कीस दिसंबर, उन्नीस सौ तेईस। ब्रिटेन ने एक संधि में साफ़ लिखा, कि नेपाल **आज़ाद** है। अंदर से भी, और बाहर से भी।', hero: 'the words of the treaty',
      camera: [{center: [84.1, 28.2], zoom: 6.7, duration: 1.8}],
      elements: [{type: 'film', text: '1923', at: 'तेईस'}, N('नेपाल', '+1'), {type: 'label', text: '**Independent**', center: [84.1, 31.0], dy: 49, at: 'आज़ाद', size: 130}, {type: 'label', text: '“both internal and external”', center: [83.4, 25.9], at: 'साफ़', size: 72}],
    },
    {say: 'तब भारत की आज़ादी, **चौबीस साल** दूर थी।', hero: 'India still has to wait', camera: [{center: [82, 24.5], zoom: 4.7, duration: 1.7}], elements: [{type: 'fill', area: 'ind', color: RIVAL, opacity: 0.45, at: 'भारत', sfx: false}, {type: 'counter', value: 24, suffix: ' years', caption: 'until India is free', x: 960, y: 900, at: 'तब', until: '+1'}]},
    {say: 'पर क्या नेपाल सचमुच पूरा **आज़ाद** था? इस पर आज भी बहस होती है।', hero: 'free, but how free?', grade: 'data', camera: [{center: [84.1, 28.2], zoom: 6.6, duration: 1.7}], elements: [N(0.1), {type: 'label', text: '**Fully** free?', center: [84.1, 31.0], dy: 24, at: 'पूरा', size: 120}]},
    {say: 'सुगौली के बाद, वो अंग्रेज़ों से पूछे बिना, किसी यूरोपीय या अमेरिकी को नौकरी पर भी नहीं रख सकता था।', hero: 'no foreigner hired without permission', camera: [{center: [84.1, 28.4], zoom: 6.9, duration: 1.6}], elements: [{type: 'sticker', src: 'library/man-point.png', center: [81.6, 26.75], width: 210, at: 'नौकरी'}, N(0, undefined, 0.6), {type: 'icons', icon: 'stop', points: [[82.2, 29.0], [84.3, 28.2], [86.6, 27.5]], size: 1.8, at: 'पूछे'}, {type: 'label', text: 'Hiring a European? **Ask first**', center: [84.1, 31.0], dy: 57, at: 'किसी', size: 80}]},
    {say: 'और देश के अंदर? एक ही परिवार का राज। राणा। पूरे **एक सौ चार साल।**', hero: 'one family, 104 years', elements: [N(0, '+1', 0.6), {type: 'counter', value: 104, suffix: ' years', caption: 'of Rana rule, 1846 to 1951', x: 960, y: 170, at: 'परिवार'}, {type: 'footage', src: 'jung-bahadur.jpg', shape: 'card', ratio: 1.593, x: 960, y: 640, width: 400, at: 'राणा'}]},
    {say: 'विदेशियों के लिए देश लगभग बंद था। और आम लोगों के लिए, स्कूल बहुत कम।', hero: 'closed doors', elements: [{type: 'sticker', src: 'library/border-post.png', center: [84.1, 28.2], width: 320, at: 'बंद'}, {type: 'label', text: '**Closed** off', center: [84.1, 31.0], dy: 79, at: 0.1, until: 'और', size: 88}, {type: 'label', text: 'Few **schools**', center: [84.1, 31.0], dy: 72, at: 'और', size: 100}]},
    {say: 'यानी देश **आज़ाद** था। पर उसके लोग? उन्हें उन्नीस सौ इक्यावन तक इंतज़ार करना पड़ा।', hero: 'the people wait until 1951', elements: [N(0), {type: 'label', text: 'Country: **free**', center: [80.6, 31.0], dy: 76, at: 'आज़ाद', size: 80}, {type: 'label', text: 'People: **1951**', center: [87.4, 30.4], at: 'इक्यावन', size: 80}]},
    {chapter: 'अंत', say: 'तो नेपाल कभी ग़ुलाम क्यों नहीं बना?', hero: 'back to the first question', camera: [{center: [84.1, 28.2], zoom: 6.0, duration: 1.7}], elements: [N(0, '+1', 0.75), {type: 'label', text: 'So, **why?**', center: [84.1, 32.0], at: 'कभी', size: 120}]},
    {say: 'जंगल ने रास्ता मुश्किल किया। पहाड़ों ने जंग महँगी की। **चीन** ने अंग्रेज़ों को सोचने पर मजबूर किया।', hero: 'jungle, mountains, China', elements: [{type: 'label', text: '**Jungle**', center: [82.6, 26.2], at: 'जंगल', size: 84}, {type: 'label', text: '**Mountains**', center: [80.2, 30.9], at: 'पहाड़ों', size: 84}, {type: 'label', text: '**China**', center: [87.6, 31.4], at: 'चीन', size: 84}]},
    {say: 'गोरखाओं ने इज़्ज़त कमाई। और उसके शासकों ने, सही वक़्त पर सौदा किया।', hero: 'the soldier and the bargain', camera: [{center: [84.4, 28.8], zoom: 6.4, duration: 1.6}], elements: [N(0, undefined, 0.6), {type: 'sticker', src: 'library/gurkha.png', center: [82.4, 28.7], width: 270, at: 'गोरखाओं'}, {type: 'label', text: 'Respect', center: [82.4, 31.6], at: 'इज़्ज़त', size: 84}, {type: 'footage', src: 'jung-bahadur.jpg', shape: 'card', ratio: 1.593, x: 260, y: 600, width: 320, at: 'शासकों'}, {type: 'label', text: 'A **deal** in time', center: [87.4, 31.2], at: 'शासकों', size: 84}]},
    {say: 'इसकी क़ीमत भी चुकाई। **एक तिहाई** ज़मीन, और हज़ारों जवान।', hero: 'the price', elements: [N(0, undefined, 0.8), west('तिहाई', undefined, RED), east('तिहाई', undefined, RED), {type: 'label', text: 'The **price**', center: [84.1, 32.0], dy: 27, at: 'क़ीमत', size: 110}]},
    {
      say: 'भारत **पंद्रह अगस्त** मनाता है। नेपाल के पास ऐसा कोई दिन नहीं है, जब अंग्रेज़ वहाँ से गए हों।', hero: 'India has a day, Nepal has none',
      camera: [{center: [82, 24.8], zoom: 4.75, duration: 1.8}],
      elements: [{type: 'flag', area: 'ind', iso2: 'in', at: 'भारत', opacity: 0.75, until: '+1', sfx: false}, {type: 'label', text: '**15 August**', center: [91.2, 16.5], at: 'पंद्रह', size: 92}, N('नेपाल', '+1'), {type: 'label', text: 'Nepal: **no such day**', center: [85, 32.5], at: 'नहीं', size: 88}],
    },
    {say: 'क्योंकि वहाँ उनका राज कभी आया ही नहीं।', hero: 'they never ruled, so they never left', elements: [{type: 'border', area: 'npl', color: KEY, draw: 1.4, at: 'राज', sfx: 'ratchet'}]},
    {
      say: 'दो पत्थर थे। बीच में एक कंद।', hero: 'the yam is still whole',
      camera: [{at: 0.8, center: [84.1, 28.2], zoom: 6.7, duration: 1.5}],
      elements: [{type: 'board', at: 0}, {type: 'sticker', src: 'library/rock.png', x: 560, y: 480, width: 420, at: 'दो'}, {type: 'sticker', src: 'library/rock.png', x: 1360, y: 480, width: 420, at: 'पत्थर'}, {type: 'sticker', src: 'library/yam.png', x: 960, y: 520, width: 190, at: 'कंद'}],
    },
    {
      say: 'नेपाल जंग हार गया था। पर **देश नहीं।**', hero: 'the first picture again',
      elements: [N(0, 'video'), {type: 'label', text: 'Lost the **war**', center: [84.1, 30.9], dy: 29, at: 0.1, until: 'देश', size: 110}, {type: 'label', text: '**Not** the country', center: [84.1, 30.9], dy: 28, at: 'देश', until: 'video', size: 120}],
    },
  ],
};
