import type {Beat, Element, LngLat, VideoConfig} from '../core/types.ts';
import {polar as p} from '../core/polar.ts';

// Built from drafts/antarctica/scenes.ts.txt and script.txt by drafts/antarctica/build.py: change those, not this file.
const HOPE = p(-57, -63.4), VILLA = p(-58.96, -62.2), DECEPTION = p(-60.65, -62.97), MAITRI = p(11.73, -70.77), BHARATI = p(76.19, -69.41), GANGOTRI = p(12, -70.07), VOSTOK = p(106.84, -78.46), POLE = p(0, -90), COX = p(-136.68, -74.95), RUSSKAYA = p(-136.87, -74.77);
const RED = '#E62E2D', KEY = '#FFD60A', WATER = '#00E5FF', GOOD = '#32D74B', SUBJECT = '#FF6B00';
type At = Element['at']; type Until = Element['until'];
/** The whole continent. */
const ALL = {center: p(40, -88), zoom: 4.36}, EMPTY = {center: p(-122, -77.5), zoom: 5.75}, HORN = {center: p(-61, -71), zoom: 5.75};
const flag = (area: string, iso2: string, at: At = 0, until?: Until, opacity = 0.8): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const SEVEN: [string, string][] = [['gbr', 'gb'], ['nzl', 'nz'], ['aus', 'au'], ['fra', 'fr'], ['nor', 'no'], ['chl', 'cl'], ['arg', 'ar']];
const seven = (at: At = 0, until?: Until, opacity = 0.8) => SEVEN.map(([a, i]) => flag(a, i, at, until, opacity));
const label = (text: string, center: LngLat, at: At, size = 92, until?: Until, more: object = {}): Element => ({type: 'label', text, center, at, size, until, ...more});
const empty = (at: At = 0, until?: Until, flash = false): Element => ({type: 'fill', area: 'free', color: SUBJECT, opacity: 0.62, at, until, flash});
/** Drawn for this film, the rest comes from the library. */
const OWN = ['hut', 'station', 'prop-plane', 'steamer', 'soldier-winter'];
const pic = (name: string, center: LngLat, at: At, width = 250, until?: Until): Element => ({type: 'sticker', src: OWN.includes(name) ? `antarctica/${name}.svg` : `library/${name}.png`, center, at, width, until});
/** The place dx, dy pixels beside a place, for the camera zoom of the scene. */
const by = ([lng, lat]: LngLat, dx: number, dy: number, zoom: number): LngLat => {
  const world = 512 * 2 ** zoom, y = Math.asinh(Math.tan((lat * Math.PI) / 180)) - (dy / world) * 2 * Math.PI;
  return [lng + (dx / world) * 360, (Math.atan(Math.sinh(y)) * 180) / Math.PI];
};
/** Snow hides the change between the map of the world and the polar map. */
const snow: Element = {type: 'smoke', color: '#dce8f0'};
const jump = (center: LngLat, zoom: number): NonNullable<Beat['camera']>[number] => ({center, zoom, duration: 0});

export const antarctica: VideoConfig = {
  id: 'antarctica',
  title: 'Who owns Antarctica?',
  language: 'hi',
  worldview: 'ind',
  captions: false,
  format: 'wide',
  projection: 'globe',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.86,
  sway: 0.4,
  tail: 2.2,
  wordsPerSecond: 2.67,
  start: {center: p(-122, -78), zoom: 5.95, pitch: 0, bearing: 0},
  areas: {
    ...Object.fromEntries(['ata', 'free', 'gbr', 'chl', 'arg', 'shared', 'nor', 'aus', 'fra', 'nzl', 'indsea', 'indice'].map((n) => [n, {file: `shapes/ant-${n}.geojson`}])),
    ind: {country: 'IND'}, deu: {country: 'DEU'}, usa: {country: 'USA'},
  },
  facts: [
    'Sources of every claim: drafts/antarctica/sources.md. The scenes on China and Russia are news, recheck them before the final render',
    'Claims are drawn as sectors on the land between their meridians (UK 80-20 W, Chile 90-53 W, Argentina 74-25 W, Norway 20 W-45 E, Australia 45-136 and 142-160 E, France 136-142 E, New Zealand 160 E-150 W), all to the pole',
    'Unclaimed land: 150 W to 90 W. Coast and ice shelves from Natural Earth',
    'India beside Antarctica: moved at its true size; the polar map stretches scale by a few percent',
    'Ice drawing: 2,148 m of ice and towers of 828 m to scale. Sea drawing: 58 m, floors of 3 m',
    'Germany is drawn with the borders of today, without a flag. No flag of the Soviet Union is shown',
    'Voyages of 1938 and 1981 and flight paths: rough courses. Soldiers, ships and other figures are drawings; figures are not portraits',
    'Distance Villa Las Estrellas to Punta Arenas 1,226 km, calculated',
    '1959 to 2026 is 67 years',
  ],
  beats: [
    {
      chapter: 'शुरुआत', say: 'धरती पर ज़मीन का एक टुकड़ा है। लगभग आधे भारत जितना बड़ा। और उस पर किसी देश का दावा नहीं है।', world: 'polar', hero: 'a coloured piece of ice, India beside it',
      camera: [{at: 'लगभग', center: p(-124, -69.5), zoom: 4.95, duration: 1.8}],
      elements: [empty(0, '+1'), label("**Nobody's** land", p(-122, -79), 0.1, 110), flag('indsea', 'in', 'आधे', undefined, 0.9), label('**Half** of India', p(-133, -52.5), 'भारत', 84), {type: 'border', area: 'free', color: KEY, draw: 1.4, at: 'किसी'}],
    },
    {
      say: 'सोचिए। जिस दुनिया में देश एक-एक पहाड़ी के लिए लड़ जाते हैं, वहाँ इतनी बड़ी ज़मीन, और कोई मालिक नहीं।', hero: 'soldiers fight for one hill, nobody for this land',
      camera: [{at: 'वहाँ', ...EMPTY, duration: 1.8}],
      elements: [{type: 'blur', at: 'जिस', until: 'वहाँ'}, {type: 'sticker', src: 'library/mountain.png', x: 960, y: 520, width: 520, at: 'पहाड़ी', until: 'वहाँ'}, {type: 'sticker', src: 'antarctica/soldier-winter.svg', x: 480, y: 600, width: 230, at: 'लड़', until: 'वहाँ'}, {type: 'sticker', src: 'antarctica/soldier-winter.svg', x: 1440, y: 600, width: 230, at: 'जाते', until: 'वहाँ'}, label('No **owner**', p(-120, -78), 'मालिक', 130)],
    },
    {
      say: 'ये टुकड़ा अंटार्कटिका में है। और इसके चारों तरफ़, कहानी बिल्कुल उलटी है।', hero: 'the pull-back shows where it is, flags all around it',
      camera: [{...ALL, duration: 2.4}],
      elements: [empty(0, '+0'), label('**Antarctica**', p(60, -85), 'ये', 130, 'कहानी'), ...seven('चारों')],
    },
    {
      say: 'यहाँ देशों ने एक-दूसरे के झंडे उखाड़े। मशीन गन चली। और एक देश ने तो एक गर्भवती औरत को यहाँ भेज दिया, ताकि बच्चा बर्फ़ पर पैदा हो।', hero: 'three strange moments on one coast',
      camera: [{center: p(-58, -67), zoom: 6.6, duration: 2}],
      elements: [flag('gbr', 'gb', 0, 'उखाड़े'), flag('arg', 'ar', 'उखाड़े', undefined, 0.6), label('Flags torn down', by(p(-58, -67), 170, -300, 6.6), 'एक-दूसरे', 84, 'मशीन'), pic('soldier-winter', p(-68, -63.6), 'मशीन', 230, 'गर्भवती'), label('**Machine gun** fire', by(p(-58, -67), 170, -300, 6.6), 'मशीन', 84, 'गर्भवती'), pic('prop-plane', p(-68, -63.4), 'गर्भवती', 270), label('A baby **on ice**', by(p(-58, -67), 170, -300, 6.6), 'भेज', 84)],
    },
    {say: 'तो आख़िर, अंटार्कटिका किसका है?', hero: 'the continent alone in the light', camera: [{...ALL, duration: 2}], elements: [{type: 'light', center: p(60, -86), radius: 500, at: 0.3}, label('**Who** owns it?', p(60, -85), 'आख़िर', 140)]},
    {
      chapter: 'सबसे मुश्किल ज़मीन', say: 'पहले समझते हैं, ये जगह है क्या। अंटार्कटिका भारत से चार गुना से भी ज़्यादा बड़ा है। और इसका लगभग पूरा हिस्सा बर्फ़ के नीचे है।', hero: 'India lies on the ice, four times too small',
      elements: [flag('indice', 'in', 'भारत', 'लगभग', 0.95), {type: 'counter', value: 4, prefix: 'over ', suffix: '×', caption: 'the size of India', x: 330, y: 300, at: 'चार', until: 'लगभग'}, {type: 'fill', area: 'ata', color: '#dff1fb', texture: 'ice', at: 'पूरा'}, label('Almost **all** ice', p(70, -84), 'पूरा', 110)],
    },
    {say: 'ये बर्फ़ औसतन दो किलोमीटर मोटी है। यानी बुर्ज ख़लीफ़ा जैसी दो इमारतें एक के ऊपर एक रख दो, तो भी डूब जाएँगी।', hero: 'two towers drown in the ice', elements: [{type: 'card', component: 'IceMean', full: true, marks: ['दो', 'बुर्ज', 'डूब'], at: 0.2}]},
    {say: 'अगर ये सारी बर्फ़ पिघल जाए, तो दुनिया भर का समुद्र क़रीब अट्ठावन मीटर ऊपर उठ जाएगा।', hero: 'the water climbs past nineteen floors', elements: [{type: 'card', component: 'SeaRise58', full: true, marks: ['समुद्र', 'अट्ठावन'], at: 0}]},
    {
      say: 'दुनिया का सबसे कम तापमान भी यहीं नापा गया। उन्नीस सौ तिरासी में, सोवियत स्टेशन वोस्तोक पर। माइनस नवासी डिग्री।', hero: 'one point in the white: the coldest measurement', grade: 'data',
      camera: [{center: VOSTOK, zoom: 6.4, duration: 2.2}],
      elements: [label('The **coldest** place', by(VOSTOK, 0, -170, 6.4), 'सबसे', 100, 'सोवियत'), {type: 'pin', text: 'Vostok', sub: '1983', center: VOSTOK, at: 'तिरासी', side: 'left'}, {type: 'counter', value: -89.2, decimals: 1, suffix: ' °C', caption: 'coldest ever measured', x: 1370, y: 480, at: 'माइनस', color: WATER}],
    },
    {
      say: 'यहाँ कोई मूल निवासी नहीं है। गर्मियों में क़रीब पाँच हज़ार लोग रहते हैं, और सर्दियों में सिर्फ़ बारह सौ के आसपास।', hero: 'few people in summer, very few in winter',
      camera: [{...ALL, duration: 2}],
      elements: [{type: 'counter', value: 5000, prefix: '~', caption: 'people in summer', x: 330, y: 300, at: 'पाँच'}, pic('tent', p(20, -78), 'पाँच', 230), pic('scientist', p(100, -82), 'लोग', 190), {type: 'counter', value: 1200, prefix: '~', caption: 'in winter', x: 1570, y: 300, at: 'और', color: WATER}],
    },
    {
      say: 'न खेत, न बाज़ार, न कोई अपना शहर। फिर भी, सात देश कहते हैं, इसका एक हिस्सा हमारा है।', hero: 'an empty land, and seven flags light up',
      elements: [label('No farms, no **towns**', p(60, -85), 'खेत', 96, 'फिर'), ...seven('सात'), {type: 'counter', value: 7, caption: 'countries claim a piece', x: 330, y: 300, at: 'सात'}, pic('house', p(145, -76.5), 'खेत', 200, 'फिर'), {type: 'x', center: p(145, -76.5), at: 'शहर', until: 'फिर'}],
    },
    {
      chapter: 'सात दावेदार', say: 'ज़रा इस नक़्शे को देखिए। ये किसी केक जैसा दिखता है।', hero: 'white cuts run to the pole like on a cake',
      elements: [...[-90, -20, 45, 136, 142, 160, -150].map((lng, i): Element => ({type: 'route', points: [p(lng, -66), POLE], color: '#FFFFFF', glow: true, draw: 1, at: 'नक़्शे', until: '+1', sfx: i ? false : 'ratchet'})), label('Cut like a **cake**', p(60, -84), 'ये', 110)],
    },
    {
      say: 'शुरुआत ब्रिटेन ने की, उन्नीस सौ आठ में। फिर न्यूज़ीलैंड, फ़्रांस, ऑस्ट्रेलिया, नॉर्वे, चिली और अर्जेंटीना।', hero: 'one flag after the other takes its slice',
      elements: [flag('gbr', 'gb', 'ब्रिटेन', 'चिली'), label('**1908**', p(-50, -58), 'उन्नीस', 110, 'फिर'), flag('nzl', 'nz', 'न्यूज़ीलैंड', '+1'), flag('fra', 'fr', 'फ़्रांस', '+1'), flag('aus', 'au', 'ऑस्ट्रेलिया', '+1'), flag('nor', 'no', 'नॉर्वे', '+1'), flag('chl', 'cl', 'चिली', '+1'), flag('arg', 'ar', 'अर्जेंटीना', '+1')],
    },
    {say: 'सबसे बड़ा टुकड़ा ऑस्ट्रेलिया ने लिया। पूरे महाद्वीप का क़रीब बयालीस प्रतिशत।', hero: 'the largest slice', elements: [{type: 'counter', value: 42, prefix: 'about ', suffix: '%', caption: 'of the continent', center: p(92, -79.5), at: 'महाद्वीप'}, label('**Australia**', p(97, -73), 'ऑस्ट्रेलिया', 90, 'महाद्वीप')]},
    {
      say: 'पर एक दिक़्क़त थी। ब्रिटेन, चिली और अर्जेंटीना ने जो हिस्सा माँगा, वो काफ़ी हद तक एक ही था।', hero: 'three flags land on the same ground',
      camera: [{...HORN, duration: 2}],
      elements: [flag('gbr', 'gb', 'ब्रिटेन', 'जो', 0.6), flag('chl', 'cl', 'चिली', 'जो', 0.6), flag('arg', 'ar', 'अर्जेंटीना', 'जो', 0.6), {type: 'fill', area: 'shared', color: RED, hatch: true, opacity: 0.75, at: 'जो', until: '+1'}, label('The **same** land', p(-35, -69.5), 'एक', 96)],
    },
    {say: 'यानी एक ही ज़मीन, और तीन मालिक।', hero: 'three owners stand around one land', elements: [{type: 'flagBuddy', iso2: 'gb', mood: 'angry', x: 420, y: 330, width: 230, at: 0.2}, {type: 'flagBuddy', iso2: 'cl', mood: 'angry', x: 420, y: 680, width: 230, at: 0.6}, {type: 'flagBuddy', iso2: 'ar', mood: 'angry', x: 1500, y: 680, width: 230, at: 'तीन'}, label('One land, **3 owners**', p(-35, -69.5), 'एक', 96)]},
    {
      say: 'और ये बँटवारा माना किसने? सात में से पाँच देश एक-दूसरे के दावे मानते हैं। बाक़ी दुनिया के ज़्यादातर देश, किसी का नहीं।', hero: 'five flags nod at each other, the rest of the world does not',
      camera: [{...ALL, duration: 2}],
      elements: [...['gbr:gb', 'nzl:nz', 'aus:au', 'fra:fr', 'nor:no'].map((x) => flag(x.slice(0, 3), x.slice(4), 'पाँच')), {type: 'counter', value: 5, suffix: ' of 7', caption: 'accept each other', x: 330, y: 300, at: 'पाँच'}, label('Most of the world: **no**', p(178, -74), 'बाक़ी', 96)],
    },
    {
      say: 'अमेरिका और रूस ने तो कुछ और ही किया। उन्होंने कहा, हम किसी का दावा नहीं मानते। लेकिन अपना दावा करने का हक़ हमारे पास है।', hero: 'two giants who say no, but not for ever',
      elements: [{type: 'blur', at: 0}, {type: 'flagBuddy', iso2: 'us', x: 480, y: 470, width: 300, at: 0.3}, {type: 'flagBuddy', iso2: 'ru', x: 1440, y: 470, width: 300, at: 'रूस'}, {type: 'counter', value: 0, caption: 'claims accepted', x: 960, y: 330, at: 'हम', until: 'लेकिन', color: RED}, {type: 'hook', text: 'But maybe ours later', accent: 'later', y: 760, at: 'लेकिन'}],
    },
    {say: 'अब जहाँ दावे टकराते हैं, वहाँ झगड़ा तो होना ही था।', hero: 'the overlap glows red', grade: 'data', camera: [{...HORN, duration: 2}], elements: [{type: 'fill', area: 'shared', color: RED, at: 'दावे'}, label('Trouble **ahead**', p(-35, -69.5), 'झगड़ा', 110)]},
    {
      chapter: 'झंडे और गोलियाँ', say: 'उन्नीस सौ अड़तीस। हिटलर का जर्मनी एक जहाज़ अंटार्कटिका भेजता है।', world: 'earth', hero: 'a ship leaves Germany for the far south', 
      camera: [jump([10, 50], 3.7), {at: 'जर्मनी', center: [-6, 5], zoom: 2.75, duration: 2.6}],
      elements: [snow, {type: 'fill', area: 'deu', color: RED, at: 'जर्मनी'}, label('Germany **1938**', [10.4, 45], 'जर्मनी', 92, '+1'), {type: 'travel', points: [[8, 54], [-9, 46], [-20, 15], [-14, -18], [-4, -50]], src: 'antarctica/steamer.svg', width: 190, duration: 3, at: 'एक'}],
    },
    {
      say: 'जर्मनी को व्हेल का तेल चाहिए था, और शायद ज़मीन भी। इस जहाज़ के विमानों ने बर्फ़ पर स्वस्तिक के निशान वाले भाले गिराए।', world: 'polar', hero: 'planes drop metal markers on the ice',
      camera: [jump(p(8, -68), 5.5), {at: 'इस', center: p(8, -72), zoom: 5.8, duration: 2}],
      elements: [snow, pic('whale', p(-14, -65), 'व्हेल', 300, 'इस'), label('Whale **oil**', p(8, -63.5), 'तेल', 96, 'इस'), {type: 'travel', points: [p(-16, -69), p(2, -74), p(22, -70.5)], src: 'antarctica/prop-plane.svg', width: 230, duration: 3, at: 'विमानों'}, ...[[-10, -72.6], [-3, -74.4], [6, -75], [15, -73.6]].map(([a, b], i): Element => ({type: 'circle', center: p(a, b), km: 38, color: RED, at: ['स्वस्तिक', 'निशान', 'भाले', 'गिराए'][i]})), label('Metal **markers**', p(4, -65.5), 'बर्फ़', 92)],
    },
    {
      say: 'लेकिन नॉर्वे को ख़बर मिल चुकी थी। जर्मन जहाज़ के पहुँचने से सिर्फ़ पाँच दिन पहले, नॉर्वे ने उस इलाक़े पर अपना दावा कर दिया।', hero: "Norway's flag is there first",
      camera: [{center: p(12, -76), zoom: 5.3, duration: 1.8}],
      elements: [{type: 'travel', points: [p(-12, -57), p(-6, -66.5)], src: 'antarctica/steamer.svg', width: 190, duration: 3, at: 'जर्मन'}, {type: 'counter', value: 5, suffix: ' days', caption: 'earlier', x: 380, y: 330, at: 'पाँच'}, flag('nor', 'no', 'नॉर्वे ने'), label('Claimed by **Norway**', p(14, -78), 'नॉर्वे ने', 92)],
    },
    {
      say: 'फिर दूसरा विश्व युद्ध। उधर यूरोप जल रहा था, और इधर, ब्रिटेन और अर्जेंटीना एक ज्वालामुखी वाले टापू पर झंडे बदल रहे थे।', hero: 'a ring of volcano rock in the sea',
      camera: [{at: 'इधर', center: p(-60.65, -62.93), zoom: 11.0, duration: 3, ease: 'dive'}],
      elements: [label('World War **II**', p(12, -78), 'दूसरा', 120, 'इधर'), label('Deception **Island**', by(p(-60.65, -62.93), 0, -330, 11), 'ज्वालामुखी', 96)],
    },
    {
      say: 'उन्नीस सौ तैंतालीस में, ब्रिटिश जहाज़ ने अर्जेंटीना के झंडे उतार दिए। अगले साल, वहाँ ब्रिटेन का झंडा और एक डाकघर था।', hero: 'one flag down, another up',
      elements: [label('**1943**', by(p(-60.65, -62.93), 0, -330, 11), 'तैंतालीस', 110, 'अगले'), {type: 'flagBuddy', iso2: 'ar', mood: 'shocked', x: 1400, y: 560, width: 280, at: 'अर्जेंटीना', until: 'अगले'}, label('**1944**', by(p(-60.65, -62.93), 0, -330, 11), 'अगले', 110), {type: 'flagBuddy', iso2: 'gb', mood: 'happy', x: 1330, y: 560, width: 260, at: 'ब्रिटेन'}, {type: 'sticker', src: 'antarctica/hut.svg', x: 1610, y: 560, width: 300, at: 'डाकघर'}],
    },
    {
      say: 'जी हाँ, डाकघर। क्योंकि ज़मीन पर हक़ दिखाने के लिए, बंदूक़ से ज़्यादा काग़ज़ काम आते हैं।', hero: 'the hut beats the soldier',
      elements: [{type: 'blur', at: 0}, {type: 'sticker', src: 'antarctica/hut.svg', x: 660, y: 470, width: 380, at: 0.2}, {type: 'counter', value: 1, prefix: 'No. ', caption: 'post office', x: 660, y: 120, at: 'डाकघर'}, {type: 'sticker', src: 'antarctica/soldier-winter.svg', x: 1300, y: 480, width: 230, at: 'बंदूक़'}, {type: 'counter', value: 2, prefix: 'No. ', caption: 'guns', x: 1300, y: 120, at: 'बंदूक़', color: RED}],
    },
    {
      say: 'पर एक दिन, बंदूक़ भी चली। फ़रवरी उन्नीस सौ बावन। होप बे। नाम का मतलब, उम्मीद की खाड़ी।', hero: 'the bay at the tip of the peninsula',
      camera: [{center: p(-57.1, -63.38), zoom: 9.7, duration: 2.6}],
      elements: [{type: 'film', text: '1952', at: 'बावन'}, {type: 'radar', center: HOPE, at: 'होप', color: RED}, label('**Hope** Bay', p(-57, -63.2), 'होप', 120)],
    },
    {
      say: 'ब्रिटिश टीम जहाज़ से सामान उतार रही थी। और अर्जेंटीना के सैनिकों ने उनके सिर के ऊपर से मशीन गन चला दी।', hero: 'tracer fire over the heads',
      elements: [{type: 'travel', points: [by(p(-57.1, -63.38), 760, -260, 9.7), by(p(-57.1, -63.38), 330, -120, 9.7)], src: 'library/icebreaker.png', width: 270, duration: 2.6, at: 'ब्रिटिश'}, pic('crate', by(p(-57.1, -63.38), 250, 60, 9.7), 'सामान', 150), pic('soldier-winter', by(p(-57.1, -63.38), -520, 110, 9.7), 'अर्जेंटीना', 210), {type: 'laser', from: by(p(-57.1, -63.38), -430, 20, 9.7), to: by(p(-57.1, -63.38), 760, -230, 9.7), color: KEY, at: 'मशीन'}, {type: 'shake', at: 'मशीन'}, label('Fired **over** them', by(p(-57.1, -63.38), -100, -350, 9.7), 'सिर', 92)],
    },
    {
      say: 'किसी को गोली नहीं लगी। अर्जेंटीना ने माफ़ी भी माँगी। पर सोचिए, अगली बार निशाना थोड़ा नीचे होता, तो?', hero: 'an apology, and a question', grade: 'data',
      elements: [label('Nobody hurt', p(-57, -63.2), 0.1, 100, 'अर्जेंटीना'), {type: 'flagBuddy', iso2: 'ar', x: 1330, y: 560, width: 270, at: 'अर्जेंटीना', until: 'पर'}, label('An **apology**', p(-57, -63.2), 'अर्जेंटीना', 100, 'पर'), label('And **next** time?', p(-57, -63.33), 'अगली', 140)],
    },
    {
      chapter: 'सबसे अजीब समझौता', say: 'और तब शीत युद्ध चल रहा था। अमेरिका और सोवियत संघ, दोनों यहाँ अपने स्टेशन बना चुके थे।', hero: 'two rivals, one at the pole, one on the plateau',
      camera: [{...ALL, duration: 2.6}],
      elements: [label('**Cold** War', p(-150, -71), 'शीत', 100), {type: 'pin', text: 'USA', sub: 'South Pole', center: POLE, at: 'अमेरिका', side: 'left', color: WATER}, {type: 'pin', text: 'Soviet Union', sub: 'Vostok', center: VOSTOK, at: 'सोवियत', side: 'right', color: RED}],
    },
    {say: 'डर ये था, कि अगला परमाणु मुक़ाबला कहीं बर्फ़ के इस महाद्वीप पर न हो जाए।', hero: 'a missile over the white land', grade: 'data', elements: [{type: 'light', center: p(60, -87), radius: 420, at: 0.2}, pic('missile', p(60, -86), 'परमाणु', 190), label('Nuclear **rivals** here?', p(170, -74), 'मुक़ाबला', 92)]},
    {
      say: 'फिर एक दिसंबर उन्नीस सौ उनसठ को, बारह देश वॉशिंगटन में बैठे। और उन्होंने दुनिया का शायद सबसे अजीब समझौता किया।', world: 'earth', hero: 'twelve countries at one table in Washington',
      camera: [jump([-77, 30], 3.4), {at: 0, center: [-77, 36.5], zoom: 4.6, duration: 2.4}],
      elements: [snow, label('1 December **1959**', [-79, 48], 'उनसठ', 100), {type: 'pin', text: 'Washington', center: [-77.04, 38.9], at: 'वॉशिंगटन', side: 'right'}, {type: 'counter', value: 12, caption: 'countries', x: 420, y: 420, at: 'बारह'}, label('The **Antarctic** Treaty', [-77, 30.5], 'सबसे', 100)],
    },
    {
      say: 'सवाल था, अंटार्कटिका किसका है? और जवाब था, ये सवाल अभी छोड़ देते हैं।', world: 'polar', hero: 'the question is put aside',
      camera: [jump(ALL.center, 4.2), {center: ALL.center, zoom: 4.4, duration: 2.4}],
      elements: [snow, label('Who **owns** it?', p(60, -85), 'था', 120, 'जवाब'), label('**Not** now.', p(60, -85), 'जवाब था', 150)],
    },
    {say: 'पुराने दावे न सही माने गए, न ग़लत। बस, जम गए। बिल्कुल बर्फ़ की तरह।', hero: 'the flags freeze under a sheet of ice', elements: [...seven(0.1), label('Not right, not wrong', p(60, -84), 'पुराने', 84, 'बस'), {type: 'fill', area: 'ata', color: '#dff1fb', texture: 'ice', at: 'जम'}, label('Claims **frozen**', p(60, -84), 'जम', 130)]},
    {say: 'जब तक ये संधि है, कोई नया दावा नहीं कर सकता। कोई सैनिक अड्डा नहीं, कोई परमाणु धमाका नहीं। विज्ञान सबके लिए खुला। और संधि के मुख्य देश, एक-दूसरे के स्टेशन की जाँच कभी भी कर सकते हैं।', hero: 'the rules, one after the other', elements: [{type: 'card', component: 'Rules', full: true, marks: ['नया', 'सैनिक', 'परमाणु', 'विज्ञान', 'जाँच'], at: 0.2}]},
    {
      say: 'शीत युद्ध के बीच, अमेरिका और सोवियत संघ ने एक ही काग़ज़ पर दस्तख़त किए। और वो काग़ज़ आज भी चल रहा है। अब उसमें अट्ठावन देश हैं।', hero: 'two rivals sign the same paper',
      elements: [{type: 'pin', text: 'USA', center: POLE, at: 'अमेरिका', side: 'left', color: WATER, until: 'अब'}, {type: 'pin', text: 'Soviet Union', center: VOSTOK, at: 'सोवियत', side: 'right', color: RED, until: 'अब'}, label('**Same** paper', p(178, -76), 'एक', 100, 'आज'), {type: 'counter', value: 58, caption: 'countries today', center: p(60, -85), at: 'अब'}, label('Still in **force**', p(178, -76), 'आज', 100, 'अब')],
    },
    {chapter: 'बर्फ़ पर पैदा हुआ बच्चा', say: 'झगड़ा ख़त्म? इतनी जल्दी नहीं। दावे जम गए थे। पर देश उन्हें भूले नहीं थे।', hero: 'the flags shine through the ice again', grade: 'data', elements: [label('**Over?**', p(60, -85), 'ख़त्म', 140, 'दावे'), ...seven('देश', undefined, 0.6), label('Not **forgotten**', p(60, -85), 'देश', 120), {type: 'fill', area: 'ata', color: '#dff1fb', texture: 'ice', at: 'जम', until: 'देश'}]},
    {
      say: 'उन्नीस सौ सतहत्तर के आख़िर में, अर्जेंटीना ने एक औरत को विमान से अपने बेस पर पहुँचाया। वो सात महीने की गर्भवती थीं।', hero: 'a plane brings a pregnant woman to the base',
      camera: [{center: by(p(-61, -59.8), 330, 40, 7), zoom: 7.0, duration: 2.2}],
      elements: [label('**1977**', by(by(p(-61, -59.8), 330, 40, 7), 480, -250, 7), 0.2, 110, 'औरत'), {type: 'travel', points: [p(-68.3, -54.8), p(-62, -59.5), HOPE], src: 'antarctica/prop-plane.svg', width: 240, duration: 3, at: 'अर्जेंटीना'}, {type: 'pin', text: 'Esperanza Base', center: HOPE, at: 'बेस', side: 'left'}, pic('woman', by(by(p(-61, -59.8), 330, 40, 7), 560, 160, 7), 'सात', 210), label('**7 months** pregnant', by(by(p(-61, -59.8), 330, 40, 7), 500, -250, 7), 'वो', 80)],
    },
    {
      say: 'सात जनवरी उन्नीस सौ अठहत्तर को, एमिलियो पाल्मा पैदा हुए। अंटार्कटिका महाद्वीप पर जन्मे, पहले इंसान जिनका रिकॉर्ड है।', hero: 'the first birth on the continent',
      camera: [{center: p(-57, -63.36), zoom: 10.2, duration: 2.4}],
      elements: [pic('hut', by(p(-57, -63.36), 420, 130, 10.2), 1.7, 320), label('7 January **1978**', by(p(-57, -63.36), -200, -230, 10.2), 1.3, 92, 'पैदा'), label('Emilio **Palma**', by(p(-57, -63.36), -200, -230, 10.2), 'पैदा', 120, undefined, {sub: 'first known birth on the continent'}), {type: 'ring', center: by(p(-57, -63.36), 420, 130, 10.2), width: 430, height: 330, at: 'पहले'}],
    },
    {
      say: 'और ये बेस कहाँ था? उसी होप बे में, जहाँ मशीन गन चली थी। संदेश साफ़ था। देखिए, यहाँ हमारे परिवार रहते हैं। ये हमारा घर है।', hero: 'a family in front of the base',
      elements: [{type: 'ring', center: HOPE, width: 420, height: 260, at: 'होप', until: 'संदेश'}, label('**Same** bay', by(p(-57, -63.36), -200, -230, 10.2), 'उसी', 110, 'संदेश'), pic('man-happy', by(p(-57, -63.36), 140, 150, 10.2), 'परिवार', 190), pic('hut', by(p(-57, -63.36), 420, 130, 10.2), 'संदेश', 320), pic('boy', by(p(-57, -63.36), 700, 160, 10.2), 'रहते', 170), label('Our **home**', by(p(-57, -63.36), -200, -230, 10.2), 'यहाँ', 130)],
    },
    {
      say: 'चिली ने भी जवाब दिया। उन्नीस सौ चौरासी में उसने यहाँ एक गाँव बसा दिया। स्कूल, बैंक, डाकघर, चर्च, सब कुछ। और उसी साल, वहाँ भी एक बच्चा पैदा हुआ।', hero: 'a whole village grows on an island',
      camera: [{center: p(-58.96, -62.19), zoom: 11.5, duration: 2.6}],
      elements: [label('Chile, **1984**', by(p(-58.96, -62.19), -60, -290, 11.5), 'चौरासी', 104, 'स्कूल'), pic('house', by(p(-58.96, -62.19), -420, 130, 11.5), 'गाँव', 220, 'और'), pic('hut', by(p(-58.96, -62.19), -100, 150, 11.5), 'बैंक', 220, 'और'), pic('house', by(p(-58.96, -62.19), 220, 130, 11.5), 'चर्च', 220, 'और'), label('School, bank, **church**', by(p(-58.96, -62.19), -60, -290, 11.5), 'स्कूल', 90, 'और'), label('Another **baby**', by(p(-58.96, -62.19), 0, 0, 11.5), 'वहाँ', 130)],
    },
    {
      say: 'इस गाँव में रहने का एक अजीब नियम था। अपेंडिक्स निकलवा कर आइए। बच्चों को भी। क्योंकि बड़ा अस्पताल बहुत, बहुत दूर है।', hero: 'a doctor before the journey, then the long way to a hospital',
      camera: [{at: 'बच्चों', center: p(-65, -57.9), zoom: 7.0, duration: 2.2}],
      elements: [{type: 'sticker', src: 'library/doctor.png', x: 560, y: 520, width: 280, at: 'अपेंडिक्स', until: 'बच्चों'}, label('Appendix out **first**', by(p(-58.96, -62.19), 200, -230, 11.5), 'अपेंडिक्स', 92, 'बच्चों'), {type: 'measure', from: VILLA, to: p(-70.9, -53.16), text: '1,226 km / to Chile', size: 70, at: 'क्योंकि'}, label('One strange **rule**', by(p(-58.96, -62.19), 0, -230, 11.5), 'अजीब', 100, 'अपेंडिक्स')],
    },
    {
      say: 'पर संधि के हिसाब से, इन बच्चों से किसी का दावा मज़बूत नहीं हुआ। एक इंच भी नहीं।', hero: 'the claim has not grown',
      camera: [{...HORN, duration: 2}],
      elements: [flag('arg', 'ar', 0.2, undefined, 0.7), {type: 'counter', value: 0, from: 9, suffix: ' inches', caption: 'gained by the babies', x: 1400, y: 380, at: 'मज़बूत', color: RED}],
    },
    {
      chapter: 'भारत का पता', say: 'अब आते हैं भारत पर। भारत ने अंटार्कटिका में कोई ज़मीन नहीं माँगी।', hero: 'the continent without an Indian sector',
      camera: [{...ALL, duration: 2.2}],
      elements: [{type: 'flagBuddy', iso2: 'in', mood: 'happy', x: 290, y: 290, width: 260, at: 'भारत'}, label('India claims **nothing**', p(60, -85), 'अंटार्कटिका', 104)],
    },
    {
      say: 'पर भारत वहाँ है। पहला अभियान, उन्नीस सौ इक्यासी में निकला।', world: 'earth', hero: 'the ship leaves India',
      camera: [jump([76, 12], 3.4), {at: 0, center: [62, -22], zoom: 2.7, duration: 2.8}],
      elements: [snow, flag('ind', 'in', 0), {type: 'travel', points: [[73.8, 15.4], [62, -5], [57, -25], [35, -52], [14, -66]], src: 'library/icebreaker.png', width: 200, duration: 3.6, at: 'पहला'}, label('First voyage: **1981**', [92, -28], 'पहला', 92)],
    },
    {
      say: 'और दो ही साल बाद, भारत वहाँ अपना स्टेशन बना रहा था। दक्षिण गंगोत्री।', world: 'polar', hero: "India's first station",
      camera: [jump(p(12, -70), 7.7), {center: p(12, -70), zoom: 8.6, duration: 2.4}],
      elements: [snow, pic('hut', p(12, -70.12), 'स्टेशन', 320, '+1'), label('Dakshin **Gangotri**', p(12, -69.35), 'स्टेशन', 110)],
    },
    {
      say: 'बर्फ़ ने उसे धीरे-धीरे निगल लिया। कुछ ही सालों में, आधा स्टेशन बर्फ़ के नीचे था।', hero: 'snow swallows the hut', grade: 'data',
      elements: [{type: 'weather', kind: 'snow', center: GANGOTRI, radius: 700, at: 0}, label('Half **buried**', p(12, -69.35), 'आधा', 110)],
    },
    {
      say: 'फिर बना मैत्री। और दो हज़ार बारह में, भारती।', hero: 'two new stations on the coast',
      camera: [{center: by(p(45, -73.5), 0, -90, 5.3), zoom: 5.3, duration: 2.2}],
      elements: [pic('station', by(BHARATI, -190, 130, 5.3), 'भारती', 250, '+0'), {type: 'pin', text: 'Maitri', sub: '1989', center: MAITRI, at: 'मैत्री', side: 'left', until: '+1'}, {type: 'pin', text: 'Bharati', sub: '2012', center: BHARATI, at: 'भारती', side: 'right', until: '+1'}],
    },
    {
      say: 'और अब मज़ेदार बात। मैत्री उस इलाक़े में है, जिसे नॉर्वे अपना कहता है। और भारती वहाँ, जिसे ऑस्ट्रेलिया अपना कहता है।', hero: 'the pins stand on foreign claims',
      elements: [flag('nor', 'no', 'नॉर्वे', '+1', 0.7), label('Claimed by **Norway**', p(12, -78.5), 'नॉर्वे', 72, '+1'), flag('aus', 'au', 'ऑस्ट्रेलिया', '+1', 0.7), label('Claimed by **Australia**', p(84, -78), 'ऑस्ट्रेलिया', 72), {type: 'ring', center: MAITRI, width: 230, height: 150, at: 'मैत्री', until: 'और भारती'}, {type: 'ring', center: BHARATI, width: 230, height: 150, at: 'भारती'}],
    },
    {
      say: 'फिर भी, वहाँ तिरंगा लहराता है। क्योंकि संधि कहती है, विज्ञान के लिए ये ज़मीन सबकी है।', hero: 'the tricolour stands there anyway',
      elements: [{type: 'flagBuddy', iso2: 'in', mood: 'happy', center: MAITRI, width: 190, at: 'तिरंगा'}, {type: 'flagBuddy', iso2: 'in', mood: 'happy', center: BHARATI, width: 190, at: 'लहराता'}, label('Science: open to **all**', by(p(45, -73.5), -260, 330, 5.3), 'विज्ञान', 96)],
    },
    {say: 'यानी यहाँ ज़मीन माँगने से नहीं, काम करने से वज़न बढ़ता है। जो देश यहाँ बड़ा रिसर्च करता है, उसे फ़ैसलों में वोट मिलता है। ऐसे सिर्फ़ उनतीस देश हैं। भारत उनमें से एक है।', hero: '29 of 58 countries vote, India is one of them', elements: [{type: 'card', component: 'Votes', full: true, marks: ['वोट', 'उनतीस', 'भारत'], at: 0.2}]},
    {say: 'पर क्या सब सिर्फ़ रिसर्च के लिए आए हैं?', hero: 'a doubt in the dark', grade: 'data', camera: [{...ALL, duration: 2}], elements: [{type: 'light', center: p(60, -86), radius: 460, at: 0.2}, label('Only **research?**', p(60, -85), 'सब', 130)]},
    {
      chapter: 'बर्फ़ के नीचे का ख़ज़ाना', say: 'बर्फ़ के नीचे और आसपास के समुद्र में, खनिज और तेल होने की बात दशकों से चल रही है।', hero: 'ore on land, oil in the sea',
      elements: [pic('ore', p(75, -80), 'खनिज', 260), pic('oil-drum', p(-35, -71), 'तेल', 200), label('Minerals and **oil?**', p(150, -76), 'तेल', 100), {type: 'radar', center: p(60, -84), at: 'नीचे', until: 'खनिज', color: KEY}],
    },
    {
      say: 'आपने शायद ये ख़बर भी देखी होगी, कि रूस को यहाँ पाँच सौ ग्यारह अरब बैरल तेल मिल गया।', hero: 'a huge number over the Weddell Sea',
      camera: [{center: p(-42, -72.5), zoom: 5.6, duration: 2.2}],
      elements: [{type: 'flagBuddy', iso2: 'ru', x: 360, y: 620, width: 220, at: 'रूस'}, {type: 'counter', value: 511, suffix: ' billion', caption: 'barrels of oil "found"', center: p(-42, -70.5), at: 'पाँच'}, label('Weddell Sea', p(-42, -75), 1, 60), pic('oil-drum', p(-20, -70), 'तेल', 180)],
    },
    {
      say: 'सच ये है, कि वहाँ तेल का एक भी कुआँ नहीं खोदा गया। वो एक अंदाज़ा है, कोई साबित भंडार नहीं।', hero: 'no well, only an estimate',
      elements: [pic('oil-rig', p(-42, -73), 'तेल', 260), {type: 'x', center: p(-42, -73), at: 'नहीं'}, {type: 'counter', value: 0, from: 9, caption: 'wells drilled', x: 420, y: 360, at: 'एक', color: RED, until: 'वो'}, label('Only an **estimate**', p(-42, -67.5), 'अंदाज़ा', 100)],
    },
    {
      say: 'पर लालच असली था। उन्नीस सौ अट्ठासी में, देशों ने खनन के नियम तक लिख लिए थे। यानी दरवाज़ा खुलने ही वाला था।', hero: 'the door to mining stands ajar',
      camera: [{...ALL, duration: 2}],
      elements: [label('**1988**', p(-160, -72), 'अट्ठासी', 110), pic('excavator', p(75, -84), 'खनन', 300), label('Mining rules **written**', by(p(60, -76.5), 0, -150, 4.34), 'नियम', 96), pic('coins', p(75, -84), 'लालच', 240, 'उन्नीस')],
    },
    {
      say: 'फिर ऑस्ट्रेलिया और फ़्रांस ने दस्तख़त करने से मना कर दिया। और बाज़ी पलट गई।', hero: 'two flags say no',
      elements: [flag('aus', 'au', 'ऑस्ट्रेलिया'), flag('fra', 'fr', 'फ़्रांस'), {type: 'flagBuddy', iso2: 'au', x: 330, y: 330, width: 230, at: 'ऑस्ट्रेलिया'}, {type: 'flagBuddy', iso2: 'fr', x: 330, y: 680, width: 230, at: 'फ़्रांस'}, label('**No.**', p(70, -84), 'मना', 170)],
    },
    {
      say: 'तीन साल बाद, नया समझौता हुआ। अंटार्कटिका में खनन पर रोक। छूट, सिर्फ़ रिसर्च के लिए।', hero: 'the excavator is crossed out',
      elements: [pic('excavator', p(75, -84), 0, 300), {type: 'x', center: p(75, -84), at: 'रोक'}, label('Mining **banned**', p(175, -72), 'खनन', 110), label('**1991**', p(-110, -66), 0.3, 110)],
    },
    {say: 'अब इंटरनेट पर एक बात बहुत चलती है। कि दो हज़ार अड़तालीस में ये रोक ख़त्म हो जाएगी, और लूट शुरू। ये सच नहीं है। रोक की कोई आख़िरी तारीख़ नहीं है। दो हज़ार अड़तालीस से बस इतना बदलेगा, कि कोई भी वोट वाला देश इस पर दोबारा चर्चा की माँग कर सकता है। रोक हटाना तब भी बहुत मुश्किल होगा।', hero: 'the bar of the ban runs on past 2048', elements: [{type: 'card', component: 'Ban2048', full: true, marks: ['अड़तालीस', 'ख़त्म', 'सच', 'आख़िरी', 'दोबारा', 'हटाना'], at: 0.2}]},
    {
      say: 'लेकिन कुछ देश, अभी से अपनी जगह बना रहे हैं। और अब हम लौटते हैं, उसी टुकड़े पर।', hero: 'back to the land nobody took',
      camera: [{at: 'और अब', ...EMPTY, duration: 2.4}],
      elements: [label('Some are **moving in**', p(60, -85), 'कुछ', 100, 'और अब'), empty('उसी', '+1', true)],
    },
    {
      chapter: 'वो टुकड़ा जो किसी ने नहीं लिया', say: 'इसका नाम है, मैरी बर्ड लैंड। सोलह लाख वर्ग किलोमीटर। धरती की सबसे बड़ी ज़मीन, जिस पर किसी देश का दावा नहीं।', hero: 'its name and its size',
      elements: [label('Marie Byrd **Land**', p(-122, -79.5), 'मैरी', 120), {type: 'counter', value: 1.6, decimals: 1, suffix: ' million km²', caption: 'largest unclaimed land on Earth', center: p(-122, -73.2), at: 'सोलह'}, {type: 'border', area: 'free', color: KEY, draw: 1.6, at: 'धरती'}],
    },
    {
      say: 'उन्नीस सौ उनतीस में, अमेरिकी खोजी रिचर्ड बर्ड इसके ऊपर से उड़े। और इसका नाम रखा, अपनी पत्नी मैरी के नाम पर।', hero: 'a plane crosses the white', 
      elements: [{type: 'film', text: '1929', at: 'उनतीस'}, empty(0), {type: 'travel', points: [p(-158, -77), p(-135, -76.5), p(-112, -74)], src: 'antarctica/prop-plane.svg', width: 250, duration: 3.6, at: 'अमेरिकी'}, label('Richard **Byrd**', by(p(-122, -77.5), 0, 350, 5.75), 'रिचर्ड', 104, 'और'), label("Named after **Marie**", by(p(-122, -77.5), 0, 350, 5.75), 'और इसका', 96)],
    },
    {
      say: 'उन्होंने कहा, ये ज़मीन अमेरिका की है। पर अमेरिकी सरकार ने, इस दावे को कभी आधिकारिक नहीं बनाया।', hero: 'a claim without a stamp',
      elements: [empty(0), {type: 'flagBuddy', iso2: 'us', x: 400, y: 460, width: 270, at: 'अमेरिका'}, label('"It is **ours**"', p(-118, -80), 'ये', 100, 'पर'), label('Never **official**', p(-118, -80), 'कभी', 120)],
    },
    {
      say: 'और बाक़ी देश? ये इलाक़ा इतना दूर है, कि अंटार्कटिका के हिसाब से भी दूर माना जाता है।', hero: 'very far from everything', grade: 'data',
      camera: [{center: p(-97, -67), zoom: 4.65, duration: 2}],
      elements: [{type: 'measure', from: p(-125, -74.6), to: p(-67.3, -56), text: 'over 3,000 km / to South America', size: 72, at: 'दूर'}, label('**Remote**, even here', by(p(-97, -67), 420, 330, 4.65), 'अंटार्कटिका', 92)],
    },
    {
      say: 'फिर उन्नीस सौ उनसठ की संधि आ गई। और नए दावों का दरवाज़ा बंद हो गया।', hero: 'the door closes',
      camera: [{...EMPTY, duration: 1.8}],
      elements: [label('**1959**', p(-122, -80.5), 'उनसठ', 110, 'और'), {type: 'border', area: 'free', color: WATER, draw: 1.4, at: 'नए'}, label('No **new** claims', p(-122, -79), 'नए', 120)],
    },
    {say: 'तो ये टुकड़ा छूट गया। दशकों तक, लगभग ख़ाली।', hero: 'an iceberg and a penguin, nobody else', grade: 'data', elements: [empty(0), pic('penguin', p(-122, -78.5), 'दशकों', 170), label('Almost **empty**', by(p(-122, -77.5), 0, 350, 5.75), 'दशकों', 110)]},
    {
      say: 'लेकिन अब, यहाँ कोई आ रहा है।', hero: 'one red signal in the empty land', grade: 'data',
      camera: [{center: p(-134, -75.6), zoom: 7.4, duration: 2.2}],
      elements: [{type: 'light', center: COX, radius: 320, at: 0.2}, {type: 'radar', center: COX, at: 'कोई', color: RED}, label('**Someone** is coming', p(-134, -77.3), 'लेकिन', 104)],
    },
    {
      say: 'मार्च दो हज़ार पच्चीस में, चीन ने बताया कि वो यहाँ अपना नया स्टेशन बनाएगा। अंटार्कटिका में उसका छठा। ख़बरों के मुताबिक़, ये अगले कुछ सालों में खुल सकता है।', hero: "China's sixth station",
      elements: [{type: 'pin', text: 'Cox Point', sub: 'planned', center: COX, at: 'नया', side: 'right', color: RED, until: '+1'}, {type: 'flagBuddy', iso2: 'cn', x: 420, y: 420, width: 270, at: 'चीन'}, label('March **2025**', p(-134, -77.3), 'मार्च', 92, 'नया'), {type: 'counter', value: 6, suffix: 'th', caption: 'Chinese station', x: 1450, y: 260, at: 'अंटार्कटिका', until: 'ख़बरों'}, label('Opening **soon**', p(-134, -77.3), 'ख़बरों', 96)],
    },
    {
      say: 'रूस भी, इसी इलाक़े में अपना पुराना बंद स्टेशन फिर से खोलना चाहता है।', hero: 'the old Soviet station next door',
      camera: [{center: p(-136.8, -74.9), zoom: 10.7, duration: 2.2}],
      elements: [{type: 'pin', text: 'Russkaya', center: RUSSKAYA, at: 'पुराना', side: 'left', color: WATER}, {type: 'flagBuddy', iso2: 'ru', x: 1500, y: 620, width: 240, at: 'रूस'}, {type: 'measure', from: RUSSKAYA, to: COX, text: 'about 20 km', size: 70, at: 'फिर'}],
    },
    {
      say: 'क्या ये ग़लत है? नहीं। संधि इसकी इजाज़त देती है। और स्टेशन बनाने से, ज़मीन किसी की नहीं हो जाती।', hero: 'allowed, but it buys nothing',
      camera: [{center: p(-128, -76.5), zoom: 6.4, duration: 2}],
      elements: [empty(0, '+1'), label('Allowed: **yes**', p(-124, -79), 'संधि', 110, 'और'), label('Ownership: **no**', p(-124, -79), 'ज़मीन', 110)],
    },
    {say: 'पर कई जानकार पूछ रहे हैं, इतनी दूर, ठीक उसी जगह क्यों, जिसे किसी ने नहीं माँगा?', hero: 'the question over the orange land', camera: [{...EMPTY, duration: 2.4}], elements: [label('**Why** here?', p(-122, -78.5), 'क्यों', 150), empty(0), {type: 'border', area: 'free', color: RED, draw: 1.4, at: 'ठीक'}]},
    {
      chapter: 'अंत', say: 'तो, अंटार्कटिका किसका है? सात देश कहते हैं, हमारा। दो बड़े देश कहते हैं, शायद कल हमारा। और संधि कहती है, ये सवाल आज नहीं।', hero: 'seven flags, two giants, one treaty',
      camera: [{...ALL, duration: 2.6}],
      elements: [label('**Who** owns it?', p(60, -85), 0.05, 120, 'सात'), ...seven('सात', 'और'), {type: 'flagBuddy', iso2: 'us', x: 330, y: 330, width: 230, at: 'दो', until: 'और'}, {type: 'flagBuddy', iso2: 'ru', x: 330, y: 680, width: 230, at: 'बड़े', until: 'और'}, label('**Not** today.', p(60, -85), 'ये', 140)],
    },
    {say: 'ये जवाब अधूरा लगता है। पर इसी अधूरे जवाब के साथ, यहाँ साठ साल से ज़्यादा शांति रही है।', hero: 'the years of quiet', elements: [{type: 'counter', value: 60, prefix: 'over ', suffix: ' years', caption: 'of peace', center: p(60, -85), at: 'साठ', color: GOOD}, label('An **unfinished** answer', p(60, -85), 'जवाब', 104, 'यहाँ')]},
    {
      say: 'न कोई सरहद की बाड़। न कोई सेना का अड्डा। न कोई खदान।', hero: 'three things that do not exist here',
      elements: [{type: 'sticker', src: 'library/border-post.png', x: 460, y: 480, width: 260, at: 'सरहद'}, {type: 'sticker', src: 'library/tank.png', x: 960, y: 480, width: 330, at: 'सेना'}, {type: 'sticker', src: 'library/excavator.png', x: 1460, y: 480, width: 320, at: 'खदान'}, {type: 'blur', at: 0}, {type: 'hook', text: 'None of this here', accent: 'None', y: 760, at: 'सरहद'}],
    },
    {
      say: 'बाक़ी दुनिया में, हर ज़मीन का एक मालिक है। और हर मालिक का, एक झगड़ा।', world: 'earth', hero: 'the rest of the world, line by line',
      camera: [jump([64, 22], 2.55), {center: [45, 25], zoom: 2.75, duration: 3.4}],
      elements: [snow, label('Every land: an **owner**', [45, 30], 'हर', 100)],
    },
    {
      say: 'और यहाँ, एक पूरा महाद्वीप है, जो किसी का नहीं है।', world: 'polar', hero: 'the white continent without a single line',
      camera: [jump(p(-122, -78), 5.6), {center: ALL.center, zoom: 4.36, duration: 3}],
      elements: [snow, label('It belongs to **nobody**', p(60, -85), 'किसी', 120, '+1')],
    },
    {say: 'शायद इसीलिए, वो अब तक बचा हुआ है।', hero: 'penguins on the last untouched land', elements: [pic('penguin', p(20, -74), 'शायद', 170), pic('penguin', p(38, -75), 'इसीलिए', 140), pic('penguin', p(150, -74.5), 'बचा', 150)]},
  ],
};
