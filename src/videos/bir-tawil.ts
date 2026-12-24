import type {LngLat, VideoConfig} from '../core/types.ts';

const EGYPT = '#FF6B00', SUDAN = '#1E6BFF', KEY = '#FFD60A';
const BIR: LngLat = [33.62, 21.87], HALAIB: LngLat = [35.35, 22.45];
/** The 22nd parallel, agreed in 1899. */
const LINE_1899: LngLat[] = [[31.2, 22], [33.2, 22], [34.1, 22], [35.5, 22], [36.88, 22]];
/** The administrative line of 1902, from Natural Earth's Bir Tawil and Halayib polygons. */
const LINE_1902: LngLat[] = [[33.181, 21.995], [33.304, 21.903], [33.44, 21.801], [33.558, 21.711], [33.717, 21.731], [33.866, 21.75], [33.999, 21.767], [34.084, 21.995],
  [34.147, 22.192], [34.321, 22.226], [34.502, 22.262], [34.682, 22.298], [34.778, 22.5], [34.828, 22.607], [34.862, 22.68], [34.944, 22.858], [35.212, 22.786], [35.346, 22.902], [35.487, 23.023], [35.621, 23.139]];

export const birTawil: VideoConfig = {
  autoHold: true,
  id: 'bir-tawil',
  title: 'Bir Tawil: the land nobody wants',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  tail: 1,
  brightness: 0.78,
  start: {center: [33.7, 21.62], zoom: 7.7, pitch: 0, bearing: -6},
  areas: {egypt: {country: 'EGY'}, sudan: {country: 'SDN'}, india: {country: 'IND'}, delhi: {state: 'IN-DL'}, bir: {disputed: 'Bir Tawil'}, halaib: {disputed: 'Halayib Triangle'}},
  facts: [
    'Bir Tawil: 2,060 km2: Wikipedia, Bir Tawil. Delhi (NCT): 1,484 km2: Wikipedia, Delhi',
    'Neither Egypt nor Sudan claims it; each boundary claim leaves it on the other side: Wikipedia, Bir Tawil',
    'The only other unclaimed land is Marie Byrd Land in Antarctica: Wikipedia; Wikivoyage',
    '19 January 1899: UK-Egypt agreement, 22nd parallel. 1902: separate British administrative boundary: Wikipedia, Halaib Triangle',
    'Halaib Triangle: 20,580 km2, about ten times Bir Tawil, on the Red Sea: Wikipedia, Halaib Triangle; Natural Earth',
    'November 2017: Suyash Dixit from India said he planted a flag and called himself king; the visit is disputed and no state recognises it: The Week, Scroll.in',
  ],
  beats: [
    {
      say: 'दिल्ली से भी बड़ी ज़मीन, बिल्कुल **फ़्री**।',
      hero: 'Delhi flies in beside a bigger empty shape',
      camera: [{center: [33.7, 21.62], zoom: 8.2, pitch: 0, bearing: 0, duration: 1.4, ease: 'snap'}],
      elements: [
        {type: 'hook', text: 'Bigger than\nDelhi', y: 360},
        {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.5, at: 0, flash: false, sfx: false}, {type: 'border', area: 'bir', color: KEY, at: 0, draw: 0.5, sfx: false},
        {type: 'lift', area: 'delhi', to: [33.65, 21.3], color: '#00E5FF', at: 0, duration: 0.8},
        {type: 'label', text: 'Delhi', center: [33.65, 21.3], at: 1.05, dy: 150, size: 64}, {type: 'label', text: '**Free** land', center: BIR, at: 'बिल्कुल', size: 72},
      ],
    },
    {
      say: 'फिर भी कोई देश इसे लेना **नहीं** चाहता।',
      hero: 'a red X lands on the free land',
      elements: [
        {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.5, at: 0, flash: false, sfx: false}, {type: 'border', area: 'bir', color: KEY, at: 0, draw: 0.05, sfx: false},
        {type: 'label', text: '**Nobody** wants it', center: BIR, at: 'कोई', dy: -300, size: 92}, {type: 'x', center: BIR, at: 'नहीं'},
      ],
    },
    {
      say: 'ये है **बीर तवील**, इजिप्ट और सूडान के बीच का रेगिस्तान।',
      hero: 'two flags with Bir Tawil between them',
      camera: [{center: [31, 20.5], zoom: 4.3, pitch: 0, bearing: 3, duration: 1.4}],
      elements: [
        {type: 'callout', text: '**Bir Tawil**', center: BIR, at: 'बीर तवील', dx: 190, dy: -330, size: 86},
        {type: 'flag', area: 'egypt', iso2: 'eg', at: 'इजिप्ट'}, {type: 'flag', area: 'sudan', iso2: 'sd', at: 'सूडान'},
      ],
    },
    {
      say: 'इजिप्ट कहता है, ये **सूडान** का है। सूडान कहता है, ये **इजिप्ट** का है। आख़िर **क्यों**?',
      hero: 'the two flags argue over who has to take it',
      camera: [{center: [33.63, 21.8], zoom: 7.75, pitch: 0, bearing: 0, duration: 1.5, ease: 'dive'}],
      elements: [
        {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.5, at: 0, flash: false, sfx: false}, {type: 'border', area: 'bir', color: KEY, at: 0, draw: 0.6, sfx: false},
        {type: 'flagBuddy', iso2: 'eg', mood: 'angry', center: [32.75, 22.75], at: 'कहता', width: 260},
        {type: 'label', text: "It's **Sudan's**", center: [34.15, 22.75], at: 'ये सूडान', size: 78},
        {type: 'flagBuddy', iso2: 'sd', mood: 'angry', center: [32.75, 20.95], at: 'सूडान कहता', width: 260},
        {type: 'label', text: "No, **Egypt's**", center: [34.15, 20.95], at: 'ये इजिप्ट', size: 78},
      ],
    },
    {
      say: 'अठारह सौ निन्यानवे में, ब्रिटेन ने नक्शे पर एक **सीधी** लाइन खींची।',
      hero: 'the straight line',
      camera: [{center: [34.6, 22.2], zoom: 6.75, pitch: 8, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'year', text: '1899', at: 'अठारह'},
        {type: 'groundLabel', text: 'EGYPT', center: [32.9, 23.4], widthKm: 150, at: 'ब्रिटेन'}, {type: 'groundLabel', text: 'SUDAN', center: [34.7, 20.6], widthKm: 150, at: 'नक्शे'},
        {type: 'route', points: LINE_1899, color: KEY, at: 'सीधी', until: 'video', draw: 1},
      ],
    },
    {
      say: 'तीन साल बाद, उसी ब्रिटेन ने एक दूसरी, **टेढ़ी** लाइन बना दी।',
      hero: 'the crooked line',
      camera: [{center: [34.95, 22.3], zoom: 7.1, pitch: 0, bearing: -5, duration: 1.3}],
      elements: [
        {type: 'year', text: '1902', at: 'तीन'},
        {type: 'route', points: LINE_1902, color: '#00E5FF', at: 'दूसरी', until: 'video', draw: 1.3},
      ],
    },
    {
      say: 'इससे **दो** इलाक़े फँस गए।',
      hero: 'the two leftovers between the lines',
      elements: [
        {type: 'fill', area: 'halaib', color: '#32D74B', blend: 'multiply', opacity: 0.45, at: 'दो'}, {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.5, at: 'इलाक़े'},
      ],
    },
    {
      say: 'पहला, **हलाइब**। बीर तवील से **दस गुना** बड़ा, और सीधा **रेड सी** के किनारे।',
      hero: 'the Halaib Triangle, the prize',
      camera: [{center: [35.5, 22.4], zoom: 7.5, pitch: 24, bearing: 8, duration: 1.3}],
      elements: [
        {type: 'fill', area: 'halaib', color: '#32D74B', blend: 'multiply', opacity: 0.45, at: 0, flash: false, sfx: false}, {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.5, at: 0, flash: false, sfx: false},
        {type: 'label', text: 'Halaib Triangle', center: HALAIB, at: 'हलाइब', dy: -330, size: 86},
        {type: 'label', text: '**10×** bigger', center: HALAIB, at: 'दस', dy: 30, size: 92},
        {type: 'label', text: 'Red Sea', center: [36.75, 23.0], at: 'रेड', glow: '#1E9BFF', dx: -40, size: 70},
      ],
    },
    {
      say: 'और बीर तवील? सिर्फ़ **रेत और पत्थर**।',
      hero: 'barren Bir Tawil',
      camera: [{center: [33.63, 21.82], zoom: 8.8, pitch: 24, bearing: -10, duration: 1.2}],
      elements: [
        {type: 'fill', area: 'bir', texture: 'cracked', opacity: 0.6, at: 0, sfx: false}, {type: 'border', area: 'bir', color: KEY, at: 0, draw: 0.6, sfx: false},
        {type: 'label', text: '**Sand** and rock', center: BIR, at: 'सिर्फ़', dy: -290, size: 88},
      ],
    },
    {
      say: 'दिक्कत ये है, दोनों को **हलाइब** चाहिए।',
      hero: 'both countries reach for the green triangle',
      camera: [{center: [34.75, 22.3], zoom: 6.95, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        {type: 'fill', area: 'egypt', color: EGYPT, blend: 'multiply', opacity: 0.42, at: 0, flash: false}, {type: 'fill', area: 'sudan', color: SUDAN, blend: 'multiply', opacity: 0.42, at: 0, flash: false, sfx: false},
        {type: 'fill', area: 'halaib', color: '#32D74B', opacity: 0.75, at: 'हलाइब'},
        {type: 'label', text: 'Both want **this**', center: HALAIB, at: 'दोनों', dy: -300, size: 84},
      ],
    },
    {
      say: 'और जिसने बीर तवील माँगा, वो हलाइब **हार गया**।',
      hero: 'claim one, lose the other',
      elements: [
        {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.55, at: 'बीर तवील'}, {type: 'fill', area: 'halaib', color: '#32D74B', blend: 'multiply', opacity: 0.45, at: 0, flash: false, sfx: false},
        {type: 'label', text: 'Take this', center: BIR, at: 'बीर तवील', dy: 170, size: 74}, {type: 'label', text: '**Lose** this', center: HALAIB, at: 'वो', dy: -270, size: 84},
        {type: 'x', center: HALAIB, at: 'हार'}, {type: 'shake', at: 'हार', strength: 0.6},
      ],
    },
    {
      say: 'इसलिए अंटार्कटिका के बाहर, ये दुनिया की **इकलौती** ज़मीन है, जिस पर कोई देश **दावा** नहीं करता।',
      hero: 'one tiny point on a whole world of claimed land',
      camera: [{center: [55, 14], zoom: 2.95, pitch: 0, bearing: 0, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'radar', center: BIR, color: KEY, at: 'दुनिया', until: 'video'},
        {type: 'callout', text: 'The **only** one', sub: 'outside Antarctica', center: BIR, at: 'इकलौती', dx: 150, dy: -360, size: 92},
        {type: 'icons', icon: 'ban', points: [BIR], at: 'दावा', size: 1.4},
      ],
    },
    {
      say: 'और दो हज़ार सत्रह में, एक **भारतीय** ने यहाँ झंडा गाड़ने का दावा किया, और ख़ुद को **राजा** घोषित कर दिया।',
      hero: 'from India to the empty desert, a self-made king',
      camera: [{at: 'झंडा', center: [33.63, 21.8], zoom: 8.3, pitch: 0, bearing: 5, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'year', text: '2017', at: 'दो हज़ार', until: 'झंडा'},
        {type: 'flag', area: 'india', iso2: 'in', at: 'भारतीय', until: 'गाड़ने'},
        {type: 'route', points: [[77.2, 28.6], BIR], color: KEY, dashed: true, arrow: true, at: 'भारतीय', until: 'गाड़ने', draw: 0.8},
        {type: 'fill', area: 'bir', color: KEY, blend: 'multiply', opacity: 0.5, at: 'गाड़ने', until: 'video', flash: false, sfx: false},
        {type: 'flagBuddy', iso2: 'in', mood: 'happy', center: [33.63, 21.95], at: 'दावा', until: 'video', width: 280},
        {type: 'label', text: '"I am the **king**"', sub: 'self-declared', center: BIR, at: 'राजा', until: 'video', dy: -400, size: 92},
        {type: 'radar', center: BIR, color: KEY, at: 'कर', until: 'video'},
      ],
    },
  ],
};
