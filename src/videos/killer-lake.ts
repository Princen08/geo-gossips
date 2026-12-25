import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/killer-lake/scenes.ts.txt and script.txt by drafts/killer-lake/build.py: change those, not this file.
const LAKE: LngLat = [10.298, 6.438], NYOS: LngLat = [10.283, 6.458], CHA: LngLat = [10.229, 6.478], SUBUM: LngLat = [10.361, 6.5104], WUM: LngLat = [10.0766, 6.3878], MONOUN: LngLat = [10.587, 5.58], KIVU: LngLat = [29.1, -2.0], NYIRAGONGO: LngLat = [29.25, -1.52];
const RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', GOOD = '#32D74B';
/** Low ground along the valleys from terrain data, five steps of the same cloud. */
const gas = (step: 0 | 1 | 2 | 3 | 4, at: Element['at'], until?: Element['until'], opacity = 0.74): Element => ({type: 'fill', area: `gas${step}`, color: '#EAF4F7', opacity: 1 - (1 - opacity) ** 0.1, edge: false, flash: false, soft: true, at, until, sfx: false});
/** The present satellite photo shows a pale lake; in 1986, before that night, it was deep blue. */
const blue = (until?: Element['until'], opacity = 0.6): Element => ({type: 'fill', area: 'lake', color: '#1467B0', opacity, edge: false, flash: false, at: 0, until, sfx: false});
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: Element['until'], opacity = 0.78): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
/** A drawn card that stays until the next drawn card covers it, so the map never shows between the two. */
const hold = (component: string, ...marks: string[]): Element[] => [{type: 'card', component, full: true, marks, at: 0.1, until: '+0.7s'}];
const card = (component: string, ...marks: string[]): Element[] => [{type: 'card', component, full: true, marks, at: 0.1}];

export const killerLake: VideoConfig = {
  id: 'killer-lake',
  title: 'The lake that killed 1,700 people in one night',
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  captions: false,
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 1,
  sway: 0.45,
  tail: 2,
  wordsPerSecond: 2.5,
  start: {center: LAKE, zoom: 13.4, pitch: 0, bearing: 0},
  areas: {
    lake: {file: 'shapes/killer-lake/nyos-lake.json'}, gas0: {file: 'shapes/killer-lake/nyos-gas-0.json'}, gas1: {file: 'shapes/killer-lake/nyos-gas-1.json'}, gas2: {file: 'shapes/killer-lake/nyos-gas-2.json'}, gas3: {file: 'shapes/killer-lake/nyos-gas-3.json'}, gas4: {file: 'shapes/killer-lake/nyos-gas-4.json'},
    kivu: {file: 'shapes/killer-lake/kivu.json'}, cmr: {country: 'CMR'}, nga: {country: 'NGA'}, rwa: {country: 'RWA'}, cod: {country: 'COD'},
  },
  facts: [
    'Sources of every claim: drafts/killer-lake/sources.md',
    'Lake outline and villages Cha, Subum, Wum: OpenStreetMap. Lake Kivu: Natural Earth',
    'Nyos village of 1986 lay in the valley north of the lake (USGS report). Its label is approximate',
    'Gas cloud: drawn over the low ground of the valleys from terrain data, 26 square km. The USGS team estimated 29. An illustration, not a survey',
    'Depth, tower, wave, 1 km cube, gas cubes and 2,000 squares are to scale. Pipe, layers, bubbles and the limit of Lake Kivu are schematic',
    'Clinic, villagers, cows, scientist and other figures are drawings, not real people',
    'Photo of the red-brown lake: Jack Lockwood, US Geological Survey, 1986, public domain',
  ],
  beats: [
    {
      chapter: 'वो सुबह', say: 'एक रात। एक झील। और **सत्रह सौ** से ज़्यादा मौतें।', hero: 'the lake alone in the dark',
      elements: [blue(), {type: 'light', center: LAKE, radius: 330, at: 0}, {type: 'label', text: 'One night', center: [10.27, 6.438], at: 0.1, size: 110}, {type: 'label', text: '**1,700+** deaths', center: [10.33, 6.438], at: 'सत्रह', size: 110}],
    },
    {
      say: 'ना बाढ़ आई। ना आग लगी। घर वैसे के वैसे खड़े थे।', hero: 'huts in the valley, untouched',
      camera: [{center: NYOS, zoom: 13.6, duration: 1.8}],
      elements: [blue(), {type: 'sticker', src: 'library/hut.png', center: [10.279, 6.456], width: 230, at: 0.2}, {type: 'sticker', src: 'library/hut.png', center: [10.288, 6.459], width: 200, at: 0.5}, {type: 'label', text: 'No **flood**', center: [10.268, 6.466], at: 'बाढ़', size: 96}, {type: 'label', text: 'No **fire**', center: [10.299, 6.466], at: 'आग', size: 96}],
    },
    {say: 'कई लोग अपने बिस्तर में थे, चादर ओढ़े हुए। जैसे बस सो रहे हों। और बाहर? गायों के पूरे झुंड, जहाँ खड़े थे, वहीं गिरे हुए।', hero: 'a quiet village, then the herd falls', elements: card('FallenHerd', 'सो', 'गायों', 'गिरे')},
    {
      say: 'और क़ातिल? वो आया, और हवा में ग़ायब हो गया।', hero: 'something fills the valley and is gone', grade: 'data',
      camera: [{center: [10.295, 6.466], zoom: 12.2, duration: 1.6}],
      elements: [gas(4, 'आया', 'ग़ायब', 0.5), {type: 'label', text: 'The killer **vanished**', center: [10.295, 6.51], at: 'ग़ायब', size: 110, until: '+1s'}],
    },
    {say: 'तो उस रात, इन लोगों को **किसने मारा?**', hero: 'the question over the dark valley', elements: [{type: 'light', center: [10.295, 6.466], radius: 420, at: 0}, {type: 'label', text: '**Who** killed them?', center: [10.295, 6.466], at: 'किसने', size: 130, until: '+1s'}, {type: 'shake', at: 'मारा'}]},
    {
      chapter: 'वारदात की जगह', say: 'ये है अफ़्रीका। और यहाँ, नाइजीरिया के बग़ल में, कैमरून।', hero: 'Cameroon in its flag',
      camera: [{center: [11.5, 6.5], zoom: 4.9, duration: 2.6}],
      elements: [flag('cmr', 'cm', 'कैमरून', '+1.2s'), {type: 'label', text: 'Nigeria', center: [6.8, 9.6], at: 'नाइजीरिया', size: 76}, {type: 'label', text: '**Cameroon**', center: [14.2, 1.4], at: 'कैमरून', size: 100, until: '+1.5s'}],
    },
    {
      say: 'इसके उत्तर-पश्चिम के पहाड़ों में, एक छोटी सी झील है। नाम है, नीओस।', hero: 'the dive to a tiny lake',
      camera: [{center: LAKE, zoom: 13.4, duration: 3.4, ease: 'dive'}],
      elements: [blue('+1'), {type: 'label', text: 'Lake **Nyos**', center: [10.329, 6.438], at: 'नीओस', size: 120, until: '+1.1s'}],
    },
    {
      say: 'लंबाई, सिर्फ़ दो किलोमीटर के आस-पास। पैदल चलो, तो आधे घंटे में पार।', hero: 'two kilometres from end to end',
      camera: [{center: LAKE, zoom: 14, duration: 1.4}],
      elements: [{type: 'measure', from: [10.2965, 6.4458], to: [10.3, 6.4302], text: 'about 2 km', at: 'लंबाई', size: 80}, {type: 'label', text: '**30 min** on foot', center: [10.321, 6.438], at: 'पैदल', size: 84}],
    },
    {say: 'पर गहराई? **दो सौ आठ मीटर।** यानी क़ुतुब मीनार से, लगभग तीन गुना।', hero: 'three towers under water', elements: card('NyosDepth', 'दो', 'क़ुतुब')},
    {
      say: 'पानी, गहरा नीला। चारों तरफ़ हरी पहाड़ियाँ। नीचे घाटी में गाँव।', hero: 'blue lake, green hills, villages below',
      camera: [{center: [10.295, 6.466], zoom: 12.2, duration: 1.8}],
      elements: [{type: 'fill', area: 'lake', color: '#1467B0', opacity: 0.6, at: 'नीला'}, {type: 'pin', text: 'Nyos', center: NYOS, at: 'गाँव', side: 'left', until: '+0.9s'}, {type: 'pin', text: 'Cha', center: CHA, at: 'गाँव', side: 'left', until: '+0.9s'}, {type: 'pin', text: 'Subum', center: SUBUM, at: 'गाँव', until: '+0.9s'}],
    },
    {say: 'देखने में, ये दुनिया की सबसे शांत जगहों में से एक थी।', hero: 'the calm lake', camera: [{center: LAKE, zoom: 13.5, duration: 2.2}], elements: [blue(), {type: 'label', text: 'So **quiet**', center: [10.324, 6.438], at: 'शांत', size: 110}]},
    {
      chapter: 'वो रात', say: 'इक्कीस अगस्त, उन्नीस सौ छियासी। गुरुवार की रात।', hero: 'back to 21 August 1986', grade: 'data',
      elements: [blue('+3'), {type: 'film', text: '1986', at: 'उन्नीस'}, {type: 'label', text: '21 August **1986**', center: [10.298, 6.46], at: 'गुरुवार', size: 110, until: '+0.6s'}],
    },
    {say: 'शाम को तेज़ बारिश हुई थी। फिर मौसम शांत हो गया।', hero: 'rain over the lake, then calm', grade: 'data', elements: [{type: 'weather', kind: 'rain', center: LAKE, radius: 420, at: 'बारिश', until: 'फिर'}, {type: 'label', text: 'Evening **rain**', center: [10.326, 6.438], at: 'शाम', until: 'फिर', size: 92}, {type: 'label', text: 'Then **calm**', center: [10.326, 6.438], at: 'शांत', size: 92, until: '+0.4s'}]},
    {say: 'रात के क़रीब साढ़े नौ बजे, झील की तरफ़ से एक गड़गड़ाहट आई। सिर्फ़ पंद्रह-बीस सेकंड।', hero: 'a rumble from the lake', grade: 'data', elements: [{type: 'label', text: 'About **9:30 pm**', center: [10.329, 6.438], at: 'साढ़े', size: 84}, {type: 'radar', center: LAKE, color: KEY, at: 'गड़गड़ाहट'}, {type: 'label', text: 'A **rumble**, 15-20 s', center: [10.298, 6.459], at: 'गड़गड़ाहट', size: 84}]},
    {
      say: 'कुछ लोग देखने के लिए बाहर निकले। और वहीं बेहोश हो गए।', hero: 'people step outside', grade: 'data',
      camera: [{center: NYOS, zoom: 13.6, duration: 1.6}],
      elements: [{type: 'sticker', src: 'library/hut.png', center: [10.276, 6.457], width: 230, at: 0.2}, {type: 'sticker', src: 'killer-lake/man.png', center: [10.286, 6.456], width: 170, at: 'बाहर', until: 'बेहोश'}, {type: 'sticker', src: 'killer-lake/woman.png', center: [10.294, 6.4555], width: 170, at: 'निकले', until: 'बेहोश'}, {type: 'label', text: '**Unconscious**', center: [10.288, 6.47], at: 'बेहोश', size: 110, until: '+0.4s'}],
    },
    {
      say: 'एक आदमी ऊँची पहाड़ी पर था। उसने झील से एक **सफ़ेद बादल** उठते देखा।', hero: 'a white cloud rises from the lake', grade: 'data',
      camera: [{center: [10.302, 6.438], zoom: 13.2, duration: 1.7}],
      elements: [{type: 'sticker', src: 'killer-lake/man.png', center: [10.332, 6.431], width: 180, at: 'आदमी'}, gas(0, 'सफ़ेद', '+1', 0.72), {type: 'label', text: 'A **white cloud**', center: [10.298, 6.461], at: 'सफ़ेद', size: 100, until: '+0.4s'}],
    },
    {say: 'पर नीचे घाटी में, बचने वालों में से किसी को कोई बादल नहीं दिखा।', hero: 'in the valley nobody sees it', grade: 'data', camera: [{center: [10.29, 6.46], zoom: 12.7, duration: 1.6}], elements: [{type: 'label', text: 'In the valley: **no one saw it**', center: [10.287, 6.484], at: 'बचने', size: 88, until: '+0.6s'}]},
    {
      say: 'झील से **दस किलोमीटर** दूर, सुबुम गाँव में, जोसेफ़ नक्वेन को एक अजीब सी बदबू आई।', hero: 'ten kilometres to Subum', grade: 'data',
      camera: [{center: [10.33, 6.476], zoom: 12.4, duration: 1.7}],
      elements: [{type: 'measure', from: LAKE, to: SUBUM, text: 'about 10 km', at: 'दस', size: 78}, {type: 'label', text: '**Subum**', center: [10.392, 6.5104], at: 'सुबुम', size: 96}, {type: 'label', text: 'A strange **smell**', center: [10.387, 6.488], at: 'बदबू', size: 76, until: '+1.1s'}],
    },
    {
      say: 'उन्होंने अपनी बेटी की तरफ़ जाने की कोशिश की। और गिर पड़े। आँख खुली, तो अगली सुबह हो चुकी थी। उनकी बेटी अब इस दुनिया में नहीं थी।', hero: 'one house, the next morning',
      camera: [{center: SUBUM, zoom: 13.8, duration: 1.8}],
      elements: [{type: 'light', center: SUBUM, radius: 340, at: 0}, {type: 'sticker', src: 'library/hut.png', center: SUBUM, width: 270, at: 0.3}, {type: 'label', text: '**Next** morning', center: [10.361, 6.5205], at: 'अगली', size: 100}],
    },
    {say: 'वो पड़ोसियों के घर गए। वहाँ भी कोई ज़िंदा नहीं था।', hero: 'silent houses all round', grade: 'data', elements: [{type: 'sticker', src: 'library/hut.png', center: SUBUM, width: 270, at: 0, sfx: false}, {type: 'sticker', src: 'library/hut.png', center: [10.349, 6.507], width: 220, at: 'पड़ोसियों'}, {type: 'sticker', src: 'library/hut.png', center: [10.373, 6.507], width: 220, at: 'पड़ोसियों'}, {type: 'label', text: '**No one** alive', center: [10.361, 6.5205], at: 'कोई', size: 100, until: '+0.6s'}]},
    {
      say: 'फिर वो मोटरसाइकिल लेकर, अपने परिवार के पास, वुम के लिए निकले। रास्ते में नीओस गाँव पड़ा। और उन्हें वहाँ, एक भी ज़िंदा चीज़ नज़र नहीं आई।', hero: 'a motorbike through the valley',
      camera: [{center: [10.22, 6.452], zoom: 11.4, duration: 1.8}],
      elements: [{type: 'travel', points: [SUBUM, [10.336, 6.486], [10.299, 6.47], NYOS, [10.2, 6.42], WUM], src: 'library/motorbike.png', width: 190, flip: true, duration: 8.5, at: 'मोटरसाइकिल'}, {type: 'label', text: 'Wum', center: [10.055, 6.36], at: 'वुम', size: 80}, {type: 'label', text: 'Nyos: **nothing** alive', center: [10.27, 6.53], at: 'एक भी', size: 90}],
    },
    {
      say: 'बाहर की दुनिया को ख़बर मिली शनिवार को। जब एक हेलीकॉप्टर, वहाँ पहुँचा।', hero: 'the helicopter arrives',
      camera: [{center: [10.29, 6.45], zoom: 12.6, duration: 1.6}],
      elements: [{type: 'travel', points: [[10.2, 6.41], [10.24, 6.44], NYOS], src: 'library/helicopter.png', width: 300, duration: 2.4, at: 'हेलीकॉप्टर'}, {type: 'label', text: '**Saturday**, 23 August', center: [10.3, 6.485], at: 'शनिवार', size: 92}],
    },
    {
      chapter: 'पहले शक', say: 'अब शुरू हुई जाँच। और पहला शक गया, **ज्वालामुखी** पर।', hero: 'suspect one',
      camera: [{center: LAKE, zoom: 13.4, duration: 1.4}],
      elements: [{type: 'sticker', src: 'library/volcano.png', center: [10.27, 6.44], width: 320, at: 'ज्वालामुखी'}, {type: 'label', text: 'Suspect 1: **volcano**', center: [10.303, 6.459], at: 'ज्वालामुखी', size: 96, until: '+1.1s'}],
    },
    {say: 'क्योंकि नीओस कोई आम झील नहीं है। ये एक पुराने **ज्वालामुखी** के गड्ढे में बनी है।', hero: 'the crater round the lake', elements: [{type: 'ring', center: LAKE, width: 420, height: 520, at: 'गड्ढे'}, {type: 'label', text: 'Old volcanic **crater**', center: [10.298, 6.459], at: 'गड्ढे', size: 92, until: '+0.7s'}]},
    {say: 'पर **ज्वालामुखी** फटता, तो झील का पानी गर्म होता। वैज्ञानिकों ने नापा। पानी ठंडा था।', hero: 'the thermometer says no', elements: [{type: 'sticker', src: 'library/volcano.png', center: [10.27, 6.44], width: 320, at: 0}, {type: 'sticker', src: 'library/thermometer.png', center: [10.321, 6.437], width: 150, at: 'नापा'}, {type: 'label', text: 'Water: **cold**', center: [10.303, 6.459], at: 'ठंडा', size: 100, until: '+0.7s'}, {type: 'x', center: [10.27, 6.443], at: 'ठंडा'}]},
    {
      say: 'दूसरा शक, **भूकंप।** पर घरों में बर्तन वैसे ही सजे थे। चट्टानों के किनारे टिके पत्थर तक नहीं हिले थे।', hero: 'suspect two, and nothing fell over',
      camera: [{center: [10.295, 6.462], zoom: 12.8, duration: 1.5}],
      elements: [{type: 'quake', points: [LAKE], km: 3, at: 'भूकंप', until: 'पर'}, {type: 'label', text: 'Suspect 2: **earthquake**', center: [10.295, 6.489], at: 'भूकंप', size: 96}, {type: 'label', text: 'Dishes **still in place**', center: [10.262, 6.464], at: 'बर्तन', size: 74}, {type: 'label', text: 'Loose rocks **unmoved**', center: [10.338, 6.455], at: 'पत्थर', size: 74, until: '+0.3s'}, {type: 'x', center: LAKE, at: 'नहीं'}],
    },
    {say: 'तीसरा शक, कोई हथियार। एक रिपोर्टर को ये मंज़र, न्यूट्रॉन बम के बाद जैसा लगा।', hero: 'suspect three', elements: [{type: 'sticker', src: 'library/bomb.png', center: [10.295, 6.458], width: 270, at: 'हथियार'}, {type: 'label', text: 'Suspect 3: **a weapon**', center: [10.295, 6.489], at: 'हथियार', size: 96}]},
    {say: 'पर ना धमाके का निशान था, ना जले हुए कपड़े। और पेड़-पौधे? लगभग वैसे के वैसे।', hero: 'no trace of a blast', elements: [{type: 'sticker', src: 'library/bomb.png', center: [10.295, 6.458], width: 270, at: 0, sfx: false}, {type: 'label', text: 'No **blast**', center: [10.257, 6.464], at: 'धमाके', size: 84}, {type: 'label', text: 'No **burns**', center: [10.333, 6.464], at: 'जले', size: 84}, {type: 'x', center: [10.295, 6.461], at: 'जले'}, {type: 'label', text: 'Plants almost **untouched**', center: [10.295, 6.437], at: 'पेड़-पौधे', size: 84}]},
    {say: 'वहाँ के कई लोगों का मानना था, कि ये झील में रहने वाली एक आत्मा का ग़ुस्सा है।', hero: 'the lake in the dark', camera: [{center: LAKE, zoom: 13.5, duration: 1.8}], elements: [{type: 'light', center: LAKE, radius: 340, at: 0.2}, {type: 'fill', area: 'lake', color: '#7FD4F0', opacity: 0.4, at: 'झील'}, {type: 'label', text: 'A **spirit** of the lake?', center: [10.298, 6.458], at: 'आत्मा', size: 96, until: '+1.3s'}]},
    {say: 'और सच कहें, तो एक बात में वो सही थे। जवाब झील के अंदर ही था।', hero: 'closer to the water', grade: 'data', camera: [{center: LAKE, zoom: 14.3, duration: 3}], elements: [{type: 'fill', area: 'lake', color: '#7FD4F0', opacity: 0.4, at: 0, flash: false, sfx: false}, {type: 'label', text: '**Inside** the lake', center: LAKE, at: 'अंदर', size: 110, until: '+0.9s'}]},
    {chapter: 'तीन सुराग़', say: 'क्योंकि क़ातिल ने, **तीन सुराग़** छोड़े थे।', hero: 'three clues', grade: 'data', camera: [{center: [10.295, 6.466], zoom: 12.2, duration: 1.6}], elements: [{type: 'label', text: '**3** clues', center: [10.295, 6.466], at: 'क़ातिल', size: 170}]},
    {say: 'पहला सुराग़, एक लैंप। कई घरों में तेल के लैंप बुझे हुए मिले। पर उनमें **तेल बाक़ी** था। यानी तेल ख़त्म नहीं हुआ था। हवा में कुछ ऐसा था, जिसने आग का दम घोंट दिया।', hero: 'the lamp goes out with oil inside', elements: hold('LampClue', 'बुझे', 'बाक़ी', 'दम')},
    {say: 'दूसरा सुराग़, गायें। नीचे घाटी में, मरी हुई। और ऊपर पहाड़ी पर? आराम से घास चर रही थीं।', hero: 'dead below, grazing above', elements: hold('CowClue', 'मरी', 'घास')},
    {say: 'और तीसरा सुराग़, सबसे हैरान करने वाला। सुबुम गाँव में, दो मंज़िल की सिर्फ़ एक इमारत थी। एक छोटा सा प्रसूति केंद्र। गाँव के बाक़ी लोग, या तो मारे गए, या बुरी तरह बीमार पड़े। पर उस इमारत की ऊपर वाली मंज़िल पर, माँएँ थीं, और नवजात बच्चे। वो सब के सब बच गए।', hero: 'the floor above the gas', elements: hold('ClinicClue', 'दो', 'बाक़ी', 'माँएँ', 'सब के सब')},
    {say: 'तीनों सुराग़ जोड़िए। आग बुझाता है। ज़मीन से चिपक कर चलता है। और ऊपर वालों को छोड़ देता है। क़ातिल, हवा से भारी था।', hero: 'three clues, one answer', elements: hold('ThreeClues', 'आग', 'चिपक', 'ऊपर', 'भारी')},
    {chapter: 'क़ातिल', say: 'और आप उसे जानते हैं। वो अभी, इस वक़्त, आपकी साँस में है। **कार्बन डाइऑक्साइड।**', hero: 'the killer in your breath', elements: hold('BreathReveal', 'साँस', 'कार्बन')},
    {say: 'वही गैस, जो आप हर साँस के साथ छोड़ते हैं। वही, जो सोडा की बोतल में होती है। थोड़ी हो, तो पता भी नहीं चलता। पर हवा में दस प्रतिशत से ऊपर जाए, तो जानलेवा हो सकती है।', hero: 'soda fizz, then ten percent', elements: hold('Percent', 'सोडा', 'दस')},
    {say: 'और ये हवा से डेढ़ गुना भारी होती है। इसलिए ऊपर नहीं उड़ती। पानी की तरह, नीचे की तरफ़ बहती है।', hero: 'the heavy gas runs downhill', elements: hold('Heavier', 'डेढ़', 'ऊपर', 'बहती')},
    {say: 'उस रात, क़रीब एक घन किलोमीटर गैस निकली। मतलब? एक किलोमीटर लंबा, चौड़ा और ऊँचा डिब्बा। जिसके अंदर, पूरी **बुर्ज ख़लीफ़ा** समा जाए।', hero: 'a cube of one kilometre', elements: card('GasCube', 'घन', 'बुर्ज')},
    {
      say: 'गैस ने पहले झील का कटोरा भरा। फिर किनारे से छलकी, और घाटियों में उतर गई।', hero: 'the cloud spills into the valleys', grade: 'data',
      camera: [{center: [10.295, 6.466], zoom: 12.3, duration: 1.4}],
      elements: [gas(0, 'कटोरा', 'छलकी'), {type: 'label', text: 'The bowl **fills**', center: [10.348, 6.432], at: 'कटोरा', until: 'छलकी', size: 84}, gas(1, 'छलकी', 'घाटियों'), gas(2, 'घाटियों', 'उतर'), gas(3, 'उतर'), {type: 'label', text: 'Down the **valleys**', center: [10.295, 6.51], at: 'घाटियों', size: 100, until: '+1.2s'}],
    },
    {say: 'सामने थे गाँव। और उनमें, सोते हुए लोग।', hero: 'the villages under the cloud', grade: 'data', elements: [gas(4, 0), {type: 'label', text: 'Cha', center: [10.204, 6.478], at: 'गाँव', size: 84}, {type: 'label', text: 'Nyos', center: [10.27, 6.468], at: 'गाँव', size: 84}, {type: 'label', text: 'Subum', center: [10.39, 6.5104], at: 'गाँव', size: 84}, {type: 'label', text: '**Asleep**', center: [10.345, 6.45], at: 'सोते', size: 110, until: '+0.3s'}]},
    {say: 'पर इतनी सारी गैस, एक झील के अंदर आई कहाँ से?', hero: 'back to the lake', camera: [{center: LAKE, zoom: 13.8, duration: 1.4}], elements: [{type: 'light', center: LAKE, radius: 360, at: 0}, {type: 'label', text: 'From **where?**', center: LAKE, at: 'झील', size: 130}]},
    {chapter: 'सोडा की बोतल', say: 'ज़मीन के बहुत नीचे, मैग्मा है। उससे धीरे-धीरे गैस रिसती है। वो भूमिगत पानी में घुलती है, और उसी के साथ झील की तली में पहुँच जाती है।', hero: 'gas climbs from the magma', elements: hold('GasSource', 'मैग्मा', 'गैस', 'भूमिगत', 'तली')},
    {say: 'अब सोडा की बंद बोतल सोचिए। गैस अंदर है, पर दिखती नहीं। क्योंकि ढक्कन का दबाव उसे रोके रखता है। नीओस में ढक्कन का काम, ऊपर का दो सौ मीटर पानी कर रहा था। इतने दबाव में, एक लीटर पानी अपने अंदर **पंद्रह लीटर** तक गैस छुपा सकता है।', hero: 'the bottle and its cap', elements: hold('SodaLake', 'सोडा', 'ढक्कन', 'नीओस', 'पंद्रह')},
    {say: 'ठंडे देशों में, कई झीलों का पानी मौसम के साथ ऊपर-नीचे होता रहता है। गैस निकल जाती है। पर नीओस का पानी, परतों में बँटा रहा। नीचे की परत, नीचे ही रही। और गैस, जमा होती रही।', hero: 'one lake mixes, one does not', elements: hold('TwoLakes', 'ऊपर-नीचे', 'परतों', 'जमा')},
    {say: 'फिर उस रात, किसी चीज़ ने बोतल हिला दी। नीचे का थोड़ा पानी ऊपर उठा। दबाव घटा। बुलबुले बने। बुलबुलों ने और पानी खींचा। उससे और बुलबुले। और कुछ ही देर में, पूरी झील, जैसे उबल पड़ी।', hero: 'the chain reaction', elements: hold('ChainReaction', 'हिला', 'उठा', 'बुलबुले', 'खींचा', 'पूरी')},
    {say: 'पानी की लहर, किनारे पर **पच्चीस मीटर** ऊपर तक चढ़ी। यानी आठ मंज़िल की इमारत जितनी।', hero: 'a wave of eight floors', elements: card('ShoreWave', 'पच्चीस', 'आठ')},
    {
      say: 'और झील का रंग बदल गया। नीचे का लोहे वाला पानी ऊपर आया, हवा लगी, और नीली झील, ज़ंग जैसी लाल हो गई।', hero: 'the lake turns rust red',
      camera: [{center: [10.306, 6.438], zoom: 13.7, duration: 1.4}],
      elements: [{type: 'fill', area: 'lake', color: '#1E7FC4', opacity: 0.55, at: 0, until: 'लोहे', flash: false, sfx: false}, {type: 'fill', area: 'lake', color: '#A63A1E', opacity: 0.8, at: 'लोहे'}, {type: 'label', text: '**Iron** from below', center: [10.299, 6.453], at: 'लोहे', size: 84}, {type: 'footage', src: 'nyos-1986.jpg', shape: 'card', x: 1420, y: 520, width: 700, at: 'हवा'}],
    },
    {
      say: 'पर बोतल हिलाई किसने? पहाड़ से गिरी मिट्टी ने? ठंडी बारिश ने? तेज़ हवा ने? सच ये है, कि आज तक कोई पक्का नहीं जानता।', hero: 'three possible triggers, none proven', grade: 'data',
      camera: [{center: LAKE, zoom: 13.4, duration: 1.4}],
      elements: [{type: 'label', text: 'Landslide?', center: [10.268, 6.446], at: 'मिट्टी', size: 84}, {type: 'label', text: 'Cold rain?', center: [10.298, 6.459], at: 'बारिश', size: 84}, {type: 'label', text: 'Wind?', center: [10.327, 6.446], at: 'हवा', size: 84}, {type: 'label', text: '**Nobody** knows', center: [10.298, 6.428], at: 'कोई', size: 104}],
    },
    {chapter: 'वो चेतावनी', say: 'पर इस कहानी का सबसे दर्दनाक हिस्सा, ये नहीं है। ये पहली बार नहीं हुआ था।', hero: 'the dark lake again', elements: [{type: 'light', center: LAKE, radius: 340, at: 0}, {type: 'label', text: 'Not the **first** time', center: [10.298, 6.458], at: 'पहली', size: 120, until: '+0.5s'}]},
    {
      say: 'नीओस से सिर्फ़ **पंचानवे किलोमीटर** दूर, एक और झील है। मोनून।', hero: 'a second lake to the south',
      camera: [{center: [10.5, 6.0], zoom: 8.7, duration: 2}],
      elements: [{type: 'label', text: 'Nyos', center: [9.95, 6.5], at: 0.4, size: 80}, {type: 'measure', from: LAKE, to: MONOUN, text: 'about 95 km', at: 'पंचानवे', size: 78}, {type: 'label', text: 'Lake **Monoun**', center: [11.15, 5.53], at: 'मोनून', size: 92, until: '+1.4s'}],
    },
    {
      say: 'दो साल पहले, अगस्त उन्नीस सौ चौरासी में, वहाँ भी एक रहस्यमयी बादल उठा था। **सैंतीस लोग** मारे गए।', hero: 'August 1984', grade: 'data',
      camera: [{center: MONOUN, zoom: 10.3, duration: 2.2}],
      elements: [{type: 'film', text: '1984', at: 'चौरासी'}, {type: 'radar', center: MONOUN, color: '#EAF4F7', at: 'बादल'}, {type: 'counter', value: 37, caption: 'people killed', x: 1420, y: 440, at: 'सैंतीस', until: '+1.1s'}],
    },
    {
      say: 'एक वैज्ञानिक जाँच के लिए पहुँचे। हाराल्डुर सिगुर्डसन। उन्होंने झील की तली से पानी निकाला, और उसमें गैस भरी मिली। वो समझ गए, कि झील ख़ुद जानलेवा हो सकती है।', hero: 'the scientist and the water',
      elements: [{type: 'sticker', src: 'library/scientist.png', x: 480, y: 560, width: 300, at: 'वैज्ञानिक'}, {type: 'label', text: 'Haraldur **Sigurdsson**', center: [10.68, 5.7], at: 'हाराल्डुर', size: 88}, {type: 'label', text: 'Deep water: full of **gas**', center: [10.7, 5.58], at: 'भरी', size: 76}, {type: 'label', text: 'The lake itself **can kill**', center: [10.7, 5.49], at: 'जानलेवा', size: 76, until: '+1.2s'}],
    },
    {say: 'बताया जाता है, कि उन्होंने ये खोज एक मशहूर साइंस पत्रिका को भेजी। और पत्रिका ने उसे छापने से मना कर दिया।', hero: 'the warning is turned down', grade: 'data', elements: [{type: 'sticker', src: 'library/scientist.png', x: 480, y: 560, width: 300, at: 0, sfx: false}, {type: 'label', text: 'Sent to a **journal**', center: [10.7, 5.66], at: 'पत्रिका', size: 92}, {type: 'label', text: '**Rejected**, it is said', center: [10.7, 5.54], at: 'मना', size: 92, until: '+1.3s'}]},
    {say: 'फिर, नीओस हुआ।', hero: 'Nyos', grade: 'data', camera: [{center: LAKE, zoom: 13.5, duration: 2.2}], elements: [{type: 'label', text: 'Then, **Nyos**', center: [10.298, 6.457], at: 'नीओस', size: 130, until: '+2.4s'}]},
    {chapter: 'बोतल का ढक्कन', say: 'अब सवाल था, इसे दोबारा होने से कैसे रोकें? क्योंकि गैस अब भी नीचे थी। और हर दिन बढ़ रही थी।', hero: 'the gas is still there', elements: [{type: 'fill', area: 'lake', color: RED, opacity: 0.45, at: 'गैस'}, {type: 'label', text: 'How to **stop** it?', center: [10.328, 6.438], at: 'कैसे', size: 80}, {type: 'label', text: 'Gas **grows** every day', center: [10.298, 6.421], at: 'हर', size: 88}]},
    {say: 'जवाब निकला, हैरान करने वाला आसान। एक पाइप। दो हज़ार एक में, वैज्ञानिकों ने झील की गहराई तक एक लंबा पाइप उतारा। और पंप से थोड़ा पानी ऊपर खींचा। जैसे ही पानी ऊपर आया, उसमें बुलबुले बने। बुलबुलों ने पानी को और ऊपर धकेला।', hero: 'a pipe into the deep', elements: hold('PipePump', 'पाइप', 'पंप', 'बुलबुले', 'धकेला')},
    {say: 'फिर पंप बंद कर दिया गया। पर फ़व्वारा, चलता रहा। झील के ऊपर, क़रीब **चालीस मीटर** ऊँचा। ना बिजली। ना इंजन। जिस ताक़त ने गाँव उजाड़े थे, वही अब झील को ख़ाली कर रही थी।', hero: 'the fountain runs alone', elements: card('PipeFountain', 'बंद', 'चालीस', 'ख़ाली')},
    {say: 'दो हज़ार ग्यारह में, दो और पाइप लगे। और बाद की एक स्टडी ने कहा, अब सिर्फ़ एक पाइप भी झील को सुरक्षित रख सकता है। बशर्ते, वो चलता रहे।', hero: 'three pipes on the lake', camera: [{center: LAKE, zoom: 13.8, duration: 1.6}], elements: [{type: 'fill', area: 'lake', color: GOOD, opacity: 0.35, at: 'सुरक्षित'}, {type: 'label', text: '2011: **3 pipes**', center: [10.325, 6.443], at: 'ग्यारह', size: 80}, {type: 'label', text: '**1** may be enough', center: [10.325, 6.436], at: 'एक पाइप', size: 72}, {type: 'label', text: 'If it **keeps running**', center: [10.325, 6.43], at: 'बशर्ते', size: 72, until: '+1.3s'}]},
    {
      say: 'लोग भी लौटने लगे हैं। दो हज़ार छब्बीस में, हादसे के चालीस साल पूरे हुए। पर लौटने वाले आज भी, बुनियादी सुविधाओं का इंतज़ार कर रहे हैं।', hero: 'people come home',
      camera: [{center: NYOS, zoom: 13.4, duration: 1.8}],
      elements: [{type: 'sticker', src: 'library/hut.png', center: [10.274, 6.456], width: 230, at: 'लौटने'}, {type: 'sticker', src: 'killer-lake/man.png', center: [10.283, 6.455], width: 170, at: 'लौटने'}, {type: 'sticker', src: 'killer-lake/woman.png', center: [10.291, 6.4545], width: 170, at: 'लौटने'}, {type: 'label', text: '2026: **40 years** later', center: [10.283, 6.47], at: 'चालीस', size: 92}, {type: 'label', text: 'Still **waiting** for basics', center: [10.265, 6.4405], at: 'सुविधाओं', size: 80}],
    },
    {
      chapter: 'सबसे बड़ी झील', say: 'तो क्या ख़तरा ख़त्म? अब नक़्शे पर, यहाँ से सवा दो हज़ार किलोमीटर दूर चलते हैं।', hero: 'across the middle of Africa',
      camera: [{center: [19.5, 2.2], zoom: 4.4, duration: 2.8}],
      elements: [{type: 'measure', from: LAKE, to: KIVU, text: 'about 2,250 km', at: 'सवा', size: 86}],
    },
    {
      say: 'रवांडा और कांगो की सरहद पर, एक विशाल झील। कीवू।', hero: 'Lake Kivu between two flags',
      camera: [{center: [29.15, -2.0], zoom: 8.3, duration: 2.4}],
      elements: [flag('rwa', 'rw', 0.4, 'कीवू', 0.7), flag('cod', 'cd', 0.4, 'कीवू', 0.7), {type: 'fill', area: 'kivu', color: WATER, opacity: 0.75, at: 'कीवू'}, {type: 'label', text: 'Rwanda', center: [30.1, -1.95], at: 'रवांडा', size: 84}, {type: 'label', text: 'DR Congo', center: [27.9, -1.75], at: 'कांगो', size: 84}, {type: 'label', text: 'Lake **Kivu**', center: [29.12, -2.62], at: 'कीवू', size: 96, until: '+1.4s'}],
    },
    {
      say: 'दुनिया में ऐसी सिर्फ़ तीन झीलें मालूम हैं। मोनून, नीओस, और ये।', hero: 'the only three',
      camera: [{center: [19.5, 1.6], zoom: 4.3, duration: 1.8}],
      elements: [{type: 'label', text: 'Only **3** known', center: [0, -8], at: 'तीन', size: 100}, {type: 'pin', text: 'Monoun', center: MONOUN, at: 'मोनून'}, {type: 'pin', text: 'Nyos', center: LAKE, at: 'नीओस', side: 'left'}, {type: 'pin', text: 'Kivu', center: KIVU, at: 'और', until: '+0.7s'}],
    },
    {say: 'पर कीवू का पानी, नीओस से क़रीब **दो हज़ार गुना** ज़्यादा है।', hero: 'one square against two thousand', elements: [{type: 'card', component: 'TwoThousand', full: true, marks: ['दो'], at: 0.7, until: '+0.7s'}]},
    {say: 'इसके अंदर लगभग तीन सौ घन किलोमीटर **कार्बन डाइऑक्साइड** है। और साथ में, साठ घन किलोमीटर मीथेन। वो गैस, जो जलती भी है।', hero: 'two giant cubes of gas', elements: card('KivuGas', 'तीन', 'साठ', 'जलती')},
    {say: 'इसके आस-पास रहते हैं, क़रीब **बीस लाख** लोग।', hero: 'people round the lake', grade: 'data', camera: [{center: [29.15, -2.0], zoom: 8.5, duration: 2.4}], elements: [{type: 'fill', area: 'kivu', color: WATER, opacity: 0.6, at: 0.2, sfx: false}, {type: 'counter', value: 2000000, caption: 'people live around it', x: 1510, y: 470, at: 'बीस', until: '+1.4s'}]},
    {say: 'और पड़ोस में? एक ज़िंदा **ज्वालामुखी।** जो दो हज़ार इक्कीस में भी फटा था।', hero: 'the volcano next door', camera: [{center: [29.3, -1.55], zoom: 10.2, duration: 1.7}], elements: [{type: 'eruption', center: NYIRAGONGO, width: 400, at: 'ज्वालामुखी'}, {type: 'label', text: 'Nyiragongo, **2021**', center: [29.45, -1.75], at: 'इक्कीस', size: 92}]},
    {say: 'पर रुकिए। डरने से पहले, पूरी बात सुनिए।', hero: 'a pause', camera: [{center: [29.15, -2.0], zoom: 8.6, duration: 1.5}], elements: [{type: 'fill', area: 'kivu', color: WATER, opacity: 0.6, at: 0, flash: false, sfx: false}, {type: 'label', text: '**Wait**', center: [29.8, -2.0], at: 'रुकिए', size: 150}]},
    {say: 'वैज्ञानिकों ने गैस नापी है। वो अभी उस हद से नीचे है, जहाँ झील ख़ुद फट पड़े। उनके मुताबिक़, फ़िलहाल कोई तुरंत ख़तरा नहीं है। बस नज़र रखना ज़रूरी है।', hero: 'below the danger line', elements: card('GasLimit', 'नीचे', 'तुरंत', 'नज़र')},
    {say: 'और रवांडा ने तो कमाल ही कर दिया। वो इसी झील से मीथेन निकालता है, और उससे बिजली बनाता है।', hero: 'Rwanda turns the gas into power', elements: [flag('rwa', 'rw', 'रवांडा', undefined, 0.7), {type: 'fill', area: 'kivu', color: WATER, opacity: 0.6, at: 0, flash: false, sfx: false}, {type: 'route', points: [[29.2, -2.05], [29.95, -1.95]], color: '#FFFFFF', glow: true, arrow: true, draw: 1.2, at: 'मीथेन'}, {type: 'label', text: 'Methane', center: [28.72, -1.75], at: 'मीथेन', size: 84}, {type: 'label', text: '**Electricity**', center: [29.75, -2.45], at: 'उससे', size: 100}]},
    {say: 'दो हज़ार पच्चीस में, देश की बिजली का क़रीब **पाँचवाँ हिस्सा,** इसी झील की गैस से आया। जिस गैस से डर है, उसी से घरों में रोशनी है।', hero: 'one home in five is lit', camera: [{at: 1.5, center: LAKE, zoom: 12.8, duration: 6}], elements: card('KivuPower', 'पाँचवाँ', 'रोशनी')},
    {chapter: 'अंत', say: 'तो उस रात, इन लोगों को **किसने मारा?**', hero: 'the first question again', camera: [{center: LAKE, zoom: 13.4, duration: 2.4}], elements: [{type: 'light', center: LAKE, radius: 330, at: 0}, {type: 'label', text: 'So, **who** killed them?', center: [10.298, 6.457], at: 'किसने', size: 110, until: '+1.4s'}]},
    {say: 'ना किसी बम ने। ना आग ने। ना किसी दुश्मन ने।', hero: 'three times no', grade: 'data', elements: [{type: 'label', text: 'No **bomb**', center: [10.268, 6.438], at: 'बम', size: 96}, {type: 'label', text: 'No **fire**', center: [10.298, 6.457], at: 'आग', size: 96}, {type: 'label', text: 'No **enemy**', center: [10.328, 6.438], at: 'दुश्मन', size: 96, until: '+0.6s'}]},
    {say: 'एक ऐसी गैस ने, जो इस वक़्त भी आपकी साँस में है।', hero: 'the gas in your breath', grade: 'data', elements: [gas(0, 'गैस', '+0', 0.55), {type: 'label', text: 'It is in **your breath**', center: [10.298, 6.457], at: 'साँस', size: 110, until: '+1.2s'}]},
    {say: 'नीओस बरसों से, अपनी साँस रोके बैठी थी। और उस रात, उसने बस एक बार, **साँस छोड़** दी।', hero: 'the lake breathes out', grade: 'data', camera: [{at: 'और', center: [10.295, 6.462], zoom: 12.3, duration: 2.2}], elements: [{type: 'fill', area: 'lake', color: '#1E7FC4', opacity: 0.55, at: 0.2, sfx: false}, gas(0, 'बस', 'साँस छोड़'), gas(4, 'साँस छोड़'), {type: 'label', text: 'One **breath**', center: [10.260, 6.513], at: 'बस', size: 120}]},
    {say: 'आज उसके बीच से, एक पाइप गुज़रता है। ताकि वो झील, धीरे-धीरे साँस लेती रहे।', hero: 'the pipe lets the lake breathe', elements: [{type: 'card', component: 'PipeBreath', full: true, marks: ['धीरे-धीरे'], at: 0.1, until: 'video'}]},
  ],
};
