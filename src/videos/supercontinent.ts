import type {Element, LngLat, VideoConfig} from '../core/types.ts';

// Built from drafts/supercontinent/scenes.ts.txt and script.txt by drafts/supercontinent/build.py: change those, not this file.
const RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', EVEREST: LngLat = [86.925, 27.988], GIB: LngLat = [-5.6, 35.95];
/** Mid-Atlantic Ridge, rough course on the ocean floor as seen in the imagery. */
const RIDGE: LngLat[] = [[-23, 63.6], [-28, 60], [-34, 56], [-31, 51], [-28, 46], [-29, 41], [-33, 37], [-41, 31], [-45, 25], [-46, 17], [-42, 11], [-33, 7], [-26, 1], [-15, -1], [-12.5, -7], [-13.5, -15], [-13, -24], [-14, -33], [-17, -40]];
/** First voyage of Columbus, rough course. */
const COLUMBUS: LngLat[] = [[-7, 36.8], [-16, 28.3], [-35, 28.4], [-55, 27.4], [-74, 24.2]];
const scene = (component: string, marks: (string | number)[] = [], at: Element['at'] = 0, until?: Element['until']): Element => ({type: 'card', component, full: true, marks, at, until, sfx: false});
const flag = (area: string, iso2: string, at: Element['at'] = 0, until?: Element['until'], opacity = 0.8): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});

export const supercontinent: VideoConfig = {
  id: 'supercontinent',
  title: 'Where will India be on the next supercontinent?',
  language: 'hi',
  worldview: 'ind',
  format: 'wide',
  captions: false,
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.86,
  sway: 0.45,
  tail: 2.4,
  wordsPerSecond: 2.5,
  start: {center: [79, 22], zoom: 3.7, pitch: 0, bearing: 0},
  areas: {ind: {country: 'IND'}, aus: {country: 'AUS'}, grl: {country: 'GRL'}, deu: {country: 'DEU'}},
  facts: [
    'Sources of every claim: drafts/supercontinent/sources.md',
    'Past positions: finite rotations of Torsvik et al. 2008 (PmagPy), with the coastlines of today. Approximate',
    'Future positions: measured on the maps of Davies, Green and Duarte (2018, The Conversation / EarthSky), rigid plates. Approximate',
    'Aurica: no map was at hand, laid out after the description by the same authors',
    'Brown and white seams where continents meet in the future are imagined mountains; colours of heat and ice are illustrative',
    'Road from Mumbai to New York: an idea on the Novopangaea map, no real plan',
    'Course of the Mid-Atlantic Ridge and of Columbus: rough. 13 m = 534 years x 2.5 cm',
    'India is drawn with its official boundary (Natural Earth, Indian viewpoint)',
  ],
  beats: [
    {chapter: 'शुरुआत', say: 'एक दिन, मुंबई से न्यूयॉर्क तक, सड़क से जाया जा सकेगा। न कोई पुल, न कोई जहाज़। क्योंकि बीच में, कोई समुद्र ही नहीं होगा।', hero: 'a road from Mumbai to New York', elements: [scene('DRoad', ['मुंबई', 'न्यूयॉर्क', 'सड़क', 'बीच'])]},
    {say: 'बस, क़रीब बीस करोड़ साल रुकना पड़ेगा।', hero: 'the continents wander on the globe', elements: [scene('DYears', ['बीस'])]},
    {say: 'दुनिया के सारे महाद्वीप, धीरे-धीरे एक-दूसरे की तरफ़ लौट रहे हैं। और एक दिन, सब मिलकर एक हो जाएँगे।', hero: 'all continents drift together', elements: [scene('DGather', ['एक हो'])]},
    {say: 'वैज्ञानिकों के पास उस दुनिया के चार नक़्शे हैं। और चारों, एक-दूसरे से बिल्कुल अलग हैं।', hero: 'four future worlds side by side', elements: [scene('DFour', ['चार'])]},
    {say: 'तो उस दुनिया में, भारत कहाँ होगा?', hero: 'India alone in the light', elements: [flag('ind', 'in'), {type: 'light', center: [79, 22], radius: 400, at: 0.2}, {type: 'label', text: '**Where** will India be?', center: [79, 2], at: 0.3, size: 110}]},

    {chapter: 'जब सब एक था', say: 'भविष्य देखने के लिए, पहले पीछे चलते हैं। बीस करोड़ साल पीछे।', hero: 'time runs backwards', elements: [scene('DRewind', ['पीछे चलते'])]},
    {say: 'तब पूरी दुनिया में, बस एक ही महाद्वीप था। नाम था, पैंजिया।', hero: 'Pangaea, the one continent', elements: [scene('DPangaea', ['पैंजिया'])]},
    {say: 'अमेरिका और अफ़्रीका, आपस में चिपके हुए थे।', hero: 'America glued to Africa', elements: [scene('DJoined', ['अमेरिका', 'अफ़्रीका'])]},
    {say: 'और भारत? एशिया के पास भी नहीं था। वो दक्षिण में था, अफ़्रीका और अंटार्कटिका के बीच।', hero: 'India far in the south', elements: [scene('DSouth', ['दक्षिण', 'एशिया', 'अफ़्रीका', 'अंटार्कटिका'])]},
    {say: 'इसका सबूत, पत्थरों में है। ग्लोसोप्टेरिस नाम के एक पुराने पेड़ के निशान, भारत में भी मिले हैं, और बर्फ़ीले अंटार्कटिका में भी।', hero: 'the same fossil leaf in two places', elements: [scene('DFossil', ['ग्लोसोप्टेरिस', 'भारत', 'अंटार्कटिका'])]},
    {say: 'पेड़ समुद्र तैरकर पार नहीं करते। यानी कभी, ये ज़मीनें एक थीं।', hero: 'the two leaves slide together', elements: [scene('DOneLand', ['एक थीं'])]},
    {say: 'पर ये बात सबसे पहले कहने वाले आदमी का, मज़ाक उड़ाया गया था।', hero: 'the man who said it first', elements: [scene('DLaughed', ['आदमी'])]},

    {chapter: 'वो आदमी जो सही था', say: 'उन्नीस सौ बारह। जर्मनी के एक मौसम वैज्ञानिक, अल्फ़्रेड वेगनर ने नक़्शे को ध्यान से देखा।', hero: 'Alfred Wegener', elements: [scene('DWegener', ['वेगनर'])]},
    {say: 'दक्षिण अमेरिका और अफ़्रीका के किनारे, किसी टूटी हुई प्लेट के दो टुकड़ों जैसे लग रहे थे।', hero: 'two coasts that fit', elements: [scene('DFit', ['दक्षिण', 'अफ़्रीका', 'टूटी'])]},
    {say: 'उन्होंने कहा, महाद्वीप खिसकते हैं।', hero: 'the continents slide apart', elements: [scene('DMove', ['खिसकते'])]},
    {say: 'पर एक सवाल पर वो अटक गए। इतनी भारी ज़मीन को, आख़िर धकेलता कौन है?', hero: 'arrows without a cause', elements: [scene('DPush', ['भारी', 'धकेलता'])]},
    {say: 'उनके पास इसका सही जवाब नहीं था। इसलिए ज़्यादातर वैज्ञानिकों ने, उनकी बात ठुकरा दी।', hero: 'his portrait, turned down', camera: [{at: 1, center: [-40, 66], zoom: 3.2, duration: 2}], elements: [scene('DReject', ['ठुकरा'])]},
    {say: 'उन्नीस सौ तीस में, ग्रीनलैंड की बर्फ़ पर, उनकी मौत हो गई। तब तक ज़्यादातर लोग उन्हें ग़लत ही मानते थे।', hero: 'the ice of Greenland', camera: [{center: [-42, 71.5], zoom: 4.1, duration: 2.4}], elements: [{type: 'weather', kind: 'snow', center: [-42, 72], at: 0.2}, {type: 'label', text: '**1930**', center: [-42, 77], at: 'तीस', size: 120}, {type: 'label', text: 'Greenland ice', center: [-42, 70], at: 'ग्रीनलैंड', size: 84}]},
    {say: 'फिर दशकों बाद, जवाब मिला। समुद्र की तली में।', hero: 'down to the sea floor', camera: [{center: [-34, 18], zoom: 3.0, duration: 2.4}], elements: [{type: 'label', text: 'On the **sea floor**', center: [-38, 16], at: 'जवाब', size: 104}]},
    {say: 'अटलांटिक के ठीक बीच, एक लंबी दरार है। वहाँ नीचे से गर्म चट्टान ऊपर आती है, और समुद्र की नई तली बनती रहती है।', hero: 'the ridge in the middle of the Atlantic', camera: [{center: [-30, 22], zoom: 3.2, duration: 2.4}], elements: [{type: 'route', points: RIDGE, color: '#FF6B00', glow: true, draw: 2.6, at: 'दरार', until: '+2', sfx: 'ratchet'}, {type: 'label', text: '**Mid-Atlantic** Ridge', center: [-64, 34], at: 'दरार', size: 72}, {type: 'label', text: 'New sea floor', center: [-22, 24], at: 'नई', size: 66}]},
    {say: 'यानी समुद्र ख़ुद चौड़ा हो रहा है। हर साल, क़रीब ढाई सेंटीमीटर।', hero: 'the sea pushes both sides apart', elements: [{type: 'route', points: [[-46, 26], [-62, 26]], color: KEY, arrow: true, draw: 1, at: 'चौड़ा', sfx: false}, {type: 'route', points: [[-42, 26], [-26, 26]], color: KEY, arrow: true, draw: 1, at: 'चौड़ा', sfx: false}, {type: 'label', text: '**2.5 cm** a year', center: [-44, 8], at: 'हर', size: 104}]},
    {say: 'सुनने में कम लगता है। पर कोलंबस के ज़माने से अब तक, अटलांटिक क़रीब तेरह मीटर चौड़ा हो चुका है।', hero: 'the voyage of Columbus, 13 metres shorter', camera: [{center: [-38, 26], zoom: 3.3, duration: 1.8}], elements: [{type: 'travel', points: COLUMBUS, src: 'library/sailing-ship.png', width: 190, flip: true, duration: 4.5, at: 'कोलंबस', color: '#ffffff'}, {type: 'label', text: '**13 m** wider since Columbus', center: [-40, 12], at: 'अटलांटिक', size: 92}]},
    {say: 'और कुछ ज़मीनें, इससे कहीं तेज़ भागती हैं। जैसे, हमारी अपनी।', hero: 'India in its flag', camera: [{center: [79, 21], zoom: 3.6, duration: 2.4}], elements: [flag('ind', 'in', 1.2), {type: 'label', text: 'Much **faster**: India', center: [79, 3], at: 'तेज़', size: 100}]},

    {chapter: 'भारत की दौड़', say: 'क़रीब बारह करोड़ साल पहले, भारत टूटकर अलग हुआ। और एक अकेला टापू बन गया।', hero: 'India breaks free', elements: [scene('DBreak', ['भारत', 'टापू'])]},
    {say: 'शुरू में उसकी रफ़्तार थी, साल में पाँच सेंटीमीटर।', hero: 'slowly at first', elements: [scene('DSlow', ['पाँच'])]},
    {say: 'फिर आठ करोड़ साल पहले, अचानक, भारत दौड़ने लगा। साल में, पंद्रह सेंटीमीटर।', hero: 'India starts to run', elements: [scene('DFast', ['अचानक', 'पंद्रह'])]},
    {say: 'आज का सबसे तेज़ महाद्वीप भी, इसकी आधी रफ़्तार से चलता है।', hero: 'two bars: 15 and 7', elements: [scene('Speed', ['सबसे'])]},
    {say: 'सामने एक पूरा समुद्र था। टेथिस। भारत उसे निगलता हुआ, उत्तर की तरफ़ बढ़ता गया।', hero: 'the Tethys Ocean shrinks', elements: [scene('DTethys', ['टेथिस', 'निगलता'])]},
    {say: 'और क़रीब पाँच करोड़ साल पहले, टक्कर हुई। भारत, एशिया से जा भिड़ा।', hero: 'India meets Asia', elements: [scene('DCrash', ['टक्कर', 'एशिया'])]},
    {say: 'दोनों में से कोई नीचे नहीं गया। तो ज़मीन, ऊपर उठ गई। और बन गया, हिमालय।', hero: 'the ground folds upwards', camera: [{at: 1, center: [85.5, 28.6], zoom: 6.2, pitch: 30, duration: 2}], elements: [scene('Fold', ['नीचे', 'ऊपर', 'हिमालय'])]},
    {say: 'इसीलिए एवरेस्ट की चोटी के पत्थरों में, समुद्री जीवों के निशान मिलते हैं। वो चोटी, कभी समुद्र की तली थी।', hero: 'Everest from above', camera: [{center: EVEREST, zoom: 9.6, pitch: 50, bearing: 18, duration: 3.6}], elements: [{type: 'callout', text: '**Everest**', center: EVEREST, dx: -330, dy: -190, at: 'एवरेस्ट', size: 92}, {type: 'label', text: 'Its rock was once **sea floor**', center: [86.95, 27.88], at: 'समुद्री', size: 78}]},
    {say: 'और ये टक्कर, आज भी ख़त्म नहीं हुई है। हिमालय के भूकंप, इसी धक्के की वजह से आते हैं।', hero: 'shock rings along the Himalaya', camera: [{center: [84, 29.5], zoom: 5.1, pitch: 0, bearing: 0, duration: 2.4}], elements: [{type: 'label', text: 'Still **colliding**', center: [84, 35], at: 'आज', size: 100}, {type: 'quake', points: [[84.73, 28.23], [73.59, 34.54], [96.45, 28.36]], km: 260, at: 'भूकंप'}, {type: 'label', text: 'Nepal 2015', center: [84.7, 25.6], at: 'भूकंप', size: 58}, {type: 'label', text: 'Assam 1950', center: [94.6, 25.2], at: 'भूकंप', size: 58}]},
    {say: 'तो अगर ज़मीन अब भी चल रही है, तो आगे कहाँ जाएगी?', hero: 'arrows on the globe of today', elements: [scene('DWhere', ['चल', 'कहाँ'])]},

    {chapter: 'आज की रफ़्तार', say: 'आज सबसे तेज़ महाद्वीप है, ऑस्ट्रेलिया। हर साल सात सेंटीमीटर, उत्तर की तरफ़।', hero: 'Australia races north', camera: [{center: [134, -22], zoom: 3.6, pitch: 0, bearing: 0, duration: 2.2}], elements: [flag('aus', 'au', 0.6, '+1'), {type: 'route', points: [[139, -8], [144, 6]], color: KEY, arrow: true, draw: 1.1, at: 'सात'}, {type: 'label', text: '**7 cm** a year', center: [157, -2], at: 'सात', size: 104}]},
    {say: 'इतना, कि उन्नीस सौ चौरानवे से दो हज़ार बीस के बीच, वो एक दशमलव आठ मीटर खिसक गया। और देश को, अपने सरकारी नक़्शों की लोकेशन बदलनी पड़ी।', hero: 'the maps of a country no longer fit', elements: [{type: 'label', text: '1994 to 2020', center: [134, -44], at: 'चौरानवे', until: 'वो', size: 84}, {type: 'label', text: 'Moved by **1.8 m**', center: [134, -44], at: 'दशमलव', size: 108}, {type: 'label', text: 'New official coordinates', center: [134, -4], at: 'सरकारी', size: 76}]},
    {say: 'उधर अटलांटिक फैल रहा है। और प्रशांत महासागर, सिकुड़ रहा है।', hero: 'one ocean grows, one shrinks', elements: [scene('DOceans', ['फैल', 'प्रशांत'])]},
    {say: 'यही, पूरी कहानी की चाबी है। महाद्वीपों को मिलने के लिए, किसी एक समुद्र को मरना होगा।', hero: 'one ocean has to close', elements: [scene('DKey', ['समुद्र'])]},
    {say: 'पर कौन सा समुद्र? इसी एक सवाल से, चार अलग दुनिया निकलती हैं।', hero: 'four worlds, four question marks', elements: [scene('DWhich', ['चार'])]},

    {chapter: 'पहली दुनिया: नोवोपैंजिया', say: 'पहली दुनिया। नोवोपैंजिया।', hero: 'world one', elements: [scene('DNovo1', ['नोवोपैंजिया'])]},
    {say: 'अगर सब कुछ आज जैसा चलता रहा, तो अटलांटिक फैलता जाएगा, और प्रशांत महासागर बंद हो जाएगा।', hero: 'the Pacific closes', elements: [scene('DNovo2', ['अटलांटिक', 'प्रशांत'])]},
    {say: 'अमेरिका पश्चिम की तरफ़ बढ़ते-बढ़ते, एशिया के पूरब से जा टकराएगा।', hero: 'America runs into Asia from the east', elements: [scene('DNovo3', ['अमेरिका', 'एशिया'])]},
    {say: 'और भारत? उसके पूरब में, ऑस्ट्रेलिया और अंटार्कटिका जुड़ चुके होंगे।', hero: 'India and its new neighbours', elements: [scene('DNovo4', ['ऑस्ट्रेलिया', 'अंटार्कटिका'])]},
    {say: 'इन चारों की तुलना करने वाले वैज्ञानिक, इसी को सबसे मुमकिन मानते हैं।', hero: 'Novopangaea whole', elements: [scene('DNovo5', ['मुमकिन'])]},

    {chapter: 'दूसरी दुनिया: पैंजिया अल्टिमा', say: 'दूसरी दुनिया। पैंजिया अल्टिमा।', hero: 'world two', elements: [scene('DUlt1', ['पैंजिया'])]},
    {say: 'इसमें अटलांटिक फैलते-फैलते रुक जाता है। और फिर, वापस बंद होने लगता है।', hero: 'the Atlantic stops and turns back', camera: [{at: 1, center: [-6, 38], zoom: 4.4, duration: 2}], elements: [scene('DUlt2', ['रुक', 'वापस'])]},
    {say: 'इसकी शुरुआत, शायद जिब्राल्टर से हो। दो हज़ार चौबीस की एक रिसर्च कहती है, यहाँ एक प्लेट दूसरी के नीचे धँसती है। अभी ये जगह लगभग सोई हुई है, पर क़रीब दो करोड़ साल बाद, ये अटलांटिक में फैल सकती है।', hero: 'the sleeping zone under Gibraltar', camera: [{center: GIB, zoom: 5.6, duration: 2.4}, {at: 'सोई', center: [-22, 34], zoom: 3.9, duration: 2.4}], elements: [{type: 'callout', text: '**Gibraltar**', center: GIB, dx: 300, dy: -190, at: 'जिब्राल्टर', until: 'एक प्लेट', size: 92}, {type: 'label', text: 'Study from **2024**', center: [-7, 32.2], at: 'चौबीस', until: 'एक प्लेट', size: 72}, {type: 'route', points: [[-6.2, 37], [-8.6, 36.5], [-9.4, 35.4], [-8.4, 34.4], [-6.4, 34.6]], color: RED, glow: true, draw: 1.6, at: 'एक प्लेट', sfx: 'ratchet'}, {type: 'label', text: 'One plate **sinks** here', center: [-8, 38.9], at: 'धँसती', until: 'क़रीब', size: 76}, {type: 'route', points: [[-9.4, 36], [-13, 40], [-14.5, 45]], color: RED, glow: true, dashed: true, draw: 2, at: 'फैल', sfx: false}, {type: 'route', points: [[-9.4, 35], [-14, 30], [-20, 24]], color: RED, glow: true, dashed: true, draw: 2, at: 'फैल', sfx: false}, {type: 'label', text: 'In about **20 million** years', center: [-30, 36], at: 'क़रीब', size: 80}]},
    {say: 'तब अमेरिका, वापस अफ़्रीका से आ मिलेगा। और हिंद महासागर, ज़मीन से घिरा हुआ एक समुद्र रह जाएगा।', hero: 'America comes home to Africa', elements: [scene('DUlt3', ['अमेरिका', 'अफ़्रीका', 'हिंद'])]},
    {say: 'भारत, उसी समुद्र के किनारे होगा।', hero: 'India on the shore of an inner sea', elements: [scene('DUlt4', ['समुद्र'])]},
    {say: 'पर इस दुनिया में, रहना आसान नहीं होगा। दो हज़ार तेईस में, वैज्ञानिकों ने इसका मौसम कंप्यूटर पर बनाकर देखा। तब तक सूरज, ढाई प्रतिशत ज़्यादा चमकीला होगा।', hero: 'a brighter Sun', elements: [scene('DHeat1', ['मौसम', 'ढाई'])]},
    {say: 'ज़्यादातर ज़मीन पर, गर्मी के महीनों में, चालीस डिग्री से ऊपर तापमान।', hero: 'the land glows with heat', elements: [scene('DHeat2', ['चालीस'])]},
    {say: 'और इंसान जैसे स्तनधारी, सिर्फ़ आठ से सोलह प्रतिशत ज़मीन पर रह पाएँगे। बाक़ी जगह, उनके लिए बहुत गर्म और सूखी होगी।', hero: 'a hundred squares of land', elements: [scene('Habitable', ['आठ', 'बाक़ी'])]},

    {chapter: 'तीसरी दुनिया: ऑरिका', say: 'तीसरी दुनिया। ऑरिका। इसमें अटलांटिक और प्रशांत, दोनों बंद हो जाते हैं।', hero: 'world three: both oceans close', elements: [scene('DAur1', ['ऑरिका', 'अटलांटिक', 'प्रशांत'])]},
    {say: 'तो नया समुद्र कहाँ बनेगा? एशिया को चीरकर। भारत के पश्चिम से लेकर, आर्कटिक तक।', hero: 'Asia tears open', elements: [scene('DAur2', ['एशिया', 'भारत'])]},
    {say: 'और इस नई दुनिया के बीचों-बीच होगा, ऑस्ट्रेलिया।', hero: 'Australia in the middle', elements: [scene('DAur3', ['ऑस्ट्रेलिया'])]},
    {chapter: 'चौथी दुनिया: अमेशिया', say: 'चौथी दुनिया। अमेशिया। और ये, बर्फ़ीली है।', hero: 'world four, icy', elements: [scene('DAma1', ['अमेशिया', 'बर्फ़ीली'])]},
    {say: 'यहाँ सारे महाद्वीप उत्तर की तरफ़ खिसकते हैं, और उत्तरी ध्रुव के चारों तरफ़ जमा हो जाते हैं।', hero: 'everything gathers round the pole', elements: [scene('DAma2', ['ध्रुव'])]},
    {say: 'सिर्फ़ अंटार्कटिका, अकेला पीछे छूट जाता है।', hero: 'Antarctica alone', elements: [scene('DAma3', ['अंटार्कटिका'])]},
    {say: 'भारत, आज से भी ज़्यादा उत्तर में होगा।', hero: 'India moves north', elements: [scene('DAma4', ['उत्तर'])]},

    {chapter: 'कौन सही है', say: 'तो इनमें से सच कौन सा है? सच ये है, कि कोई नहीं जानता।', hero: 'nobody knows', elements: [scene('DTruth', ['कोई'])]},
    {say: 'दो हज़ार बाईस में, सुपरकंप्यूटर वाली एक और रिसर्च ने कहा, प्रशांत महासागर ही बंद होगा। बीस से तीस करोड़ साल में।', hero: 'the supercomputer closes the Pacific', elements: [scene('D2022', ['प्रशांत', 'बीस'])]},
    {say: 'पर इतनी दूर का अंदाज़ा, अंदाज़ा ही रहता है। ज़मीन के नीचे का एक बदलाव, पूरा नक़्शा पलट सकता है।', hero: 'the picture runs backwards', elements: [scene('DGuess', ['अंदाज़ा', 'बदलाव'])]},
    {say: 'पर एक बात ज़्यादातर वैज्ञानिक मानते हैं। महाद्वीप फिर मिलेंगे। क्योंकि ऐसा पहले भी हो चुका है।', hero: 'back to Pangaea', elements: [scene('DAgain', ['फिर', 'पहले'])]},
    {say: 'पैंजिया से पहले भी, एक महाद्वीप था। रोडिनिया। क़रीब सौ करोड़ साल पहले। धरती बार-बार जुड़ती है, और बार-बार टूटती है। और अभी हम, उसी चक्कर के लगभग बीच में खड़े हैं।', hero: 'the time line of supercontinents', camera: [{at: 1, center: [79, 22], zoom: 3.7, pitch: 0, bearing: 0, duration: 2.4}], elements: [scene('Cycle', ['रोडिनिया', 'सौ', 'जुड़ती', 'अभी'])]},

    {chapter: 'भारत कहाँ होगा', say: 'तो उस दुनिया में, भारत कहाँ होगा?', hero: 'India alone in the light again', elements: [flag('ind', 'in'), {type: 'light', center: [79, 22], radius: 400, at: 0}, {type: 'label', text: '**Where** will India be?', center: [79, 2], at: 0.3, size: 110}]},
    {say: 'चारों नक़्शे अलग हैं। पर एक चीज़, चारों में एक जैसी है। भारत, एशिया से जुड़ा रहता है।', hero: 'India lights up in all four worlds', elements: [scene('DSame', ['भारत'])]},
    {say: 'जो ज़मीन कभी अकेली, समुद्र पार करके आई थी, उसे उसका घर मिल चुका है।', hero: 'the whole journey of India', elements: [scene('DHome', ['घर'])]},
    {say: 'अब बाक़ी दुनिया की बारी है।', hero: 'the rest of the world follows', elements: [scene('DEnd')]},
  ],
};
