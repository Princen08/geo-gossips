import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', GREEN = '#32D74B', WATER = '#00E5FF';
const app = (name: string, center: LngLat, at: Element['at'], width: number, until?: Element['until']): Element => ({type: 'sticker', src: `library/app-${name}.png`, center, at, width, until});
const home = (name: string, from: LngLat, to: LngLat, at: Element['at']): Element => ({type: 'travel', src: `library/app-${name}.png`, points: [from, to], at, duration: 1.1, width: 150, color: WATER});

export const ownApps: VideoConfig = {
  id: 'own-apps',
  title: 'If every country could use only its own apps',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [12, 52], zoom: 3.4, pitch: 0, bearing: -3},
  areas: {
    usa: {country: 'USA'}, chn: {country: 'CHN'}, ind: {country: 'IND'}, swe: {country: 'SWE'}, aus: {country: 'AUS'}, prk: {country: 'PRK'},
  },
  facts: [
    'IMAGINED scenario, told as a joke',
    'EXAGGERATED in the voice: Europe has more apps than Spotify, e.g. Booking.com (Netherlands), Bolt (Estonia), Vinted (Lithuania), Revolut (UK), BlaBlaCar (France). The picture only says "Made in Europe"',
    'YouTube, Instagram, WhatsApp and Google belong to US companies (Alphabet, Meta)',
    '"Half the world\'s phones" is a figure of speech, no source; every second drawn phone goes dark',
    'WeChat (Tencent) and TikTok (ByteDance) come from China. Inside China the app is called Douyin; TikTok itself is not offered there. Since January 2026 the US version belongs to a mostly American joint venture, ByteDance keeps 19.9%: TechCrunch, AOL',
    'UPI is a payment system by NPCI, not one app. Google Pay (US) had 32.7% and PhonePe (Indian, Walmart-backed) 46.2% of UPI payments in May 2026, BHIM (NPCI) 0.98%: Adda247 from NPCI data',
    'Spotify: Sweden, Stockholm. Canva: founded in Perth, head office in Sydney: Wikipedia',
    'EXAGGERATED in the voice: other countries have own apps too, e.g. LINE (Japan), KakaoTalk (South Korea), Yandex (Russia)',
    'North Korea: most people reach only the state intranet Kwangmyong, the global internet is open to a small group: Wikipedia; Fast Company',
    'App logos: Iconify sets (logos, simple-icons, skill-icons, devicon). The names and logos are trademarks of their owners. UPI is plain lettering, not its logo',
  ],
  beats: [
    {
      say: 'अगर हर देश सिर्फ अपनी बनाई ऐप्स इस्तेमाल कर सके, तो यूरोप के पास सिर्फ **स्पॉटिफाई** बचेगा!',
      hero: 'Europe full of apps; all vanish except Spotify',
      camera: [{center: [12, 53], zoom: 3.75, pitch: 0, bearing: 0, duration: 1.6, ease: 'snap'}],
      elements: [
        {type: 'hook', text: 'Only your\nown apps', y: 330, until: 'यूरोप'},
        app('youtube', [-4, 40.5], 0, 190, 'तो'), app('instagram', [1, 50.5], 0.1, 190, 'यूरोप'), app('whatsapp', [13, 47], 0.2, 190, 'के'), app('google', [27, 50], 0.3, 190, 'पास'),
        app('spotify', [16, 58], 0.4, 190, 'सिर्फ स्पॉटिफाई'), app('spotify', [14, 52], 'सिर्फ स्पॉटिफाई', 380),
        {type: 'label', text: 'Made in **Europe**', center: [14, 52], at: 'सिर्फ स्पॉटिफाई', dy: -320, size: 88},
      ],
    },
    {
      say: 'सबसे पहले **अमेरिका** अपने यूट्यूब, इंस्टाग्राम, वॉट्सऐप और गूगल वापस खींच लेता है,',
      hero: 'four apps fly home to the American flag',
      camera: [{center: [-60, 34], zoom: 2.3, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        {type: 'flag', area: 'usa', iso2: 'us', at: 'अमेरिका', opacity: 0.8},
        home('youtube', [-55, -12], [-110, 34], 'यूट्यूब'), home('instagram', [10, 48], [-110, 48], 'इंस्टाग्राम'), home('whatsapp', [6, 8], [-86, 34], 'वॉट्सऐप'), home('google', [-5, 24], [-86, 47], 'गूगल'),
        {type: 'label', text: '**USA**', center: [-60, 34], at: 'अमेरिका', dy: -330, dx: -110, size: 120},
      ],
    },
    {
      say: 'और एक ही सेकंड में आधी दुनिया के फोन की स्क्रीन **काली** पड़ जाती है।',
      hero: 'one phone loses its apps, then half of all phones go black',
      elements: [
        {type: 'card', component: 'PhonesDark', full: true, marks: ['सेकंड', 'आधी', 'काली']},
        {type: 'shake', at: 'काली'},
      ],
    },
    {
      say: 'इधर **चीन** बड़े आराम से बैठा रहता है, क्योंकि उसके पास अपना वीचैट और टिकटॉक पहले से तैयार है।',
      hero: 'China in its flag, its own two apps land on it',
      camera: [{center: [103, 34], zoom: 3.3, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'chn', iso2: 'cn', at: 'चीन', until: '+1'},
        {type: 'label', text: '**China** relaxes', center: [103, 34], at: 'आराम', until: 'वीचैट', dy: -430, size: 92},
        app('wechat', [92, 36], 'वीचैट', 230, '+1'), app('tiktok', [111, 33], 'टिकटॉक', 230, '+1'),
      ],
    },
    {
      say: 'उसे तो फर्क ही नहीं पड़ता!',
      hero: 'the Chinese flag waves happily',
      elements: [{type: 'flagBuddy', iso2: 'cn', mood: 'happy', x: 497, y: 1130, width: 330, at: 0}],
    },
    {
      say: 'अब ज़रा **इंडिया** देखो, विदेशी ऐप्स जाते ही इंडिया का नक्शा यूपीआई, जियो और ज़ोमैटो से चमक उठता है।',
      hero: 'India lights up with its own apps',
      camera: [{center: [81, 24.5], zoom: 4.15, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'ind', iso2: 'in', at: 'इंडिया', until: '+1'},
        {type: 'label', text: '**India**', center: [81, 24.5], at: 'देखो', until: 'यूपीआई', dy: -470, size: 110},
        app('upi', [77, 29.3], 'यूपीआई', 180, '+1'), app('jio', [84.3, 26], 'जियो', 180, '+1'), app('zomato', [75, 22.8], 'ज़ोमैटो', 180, '+1'),
        {type: 'border', area: 'ind', color: KEY, at: 'चमक', draw: 0.9, until: '+1'},
      ],
    },
    {
      say: 'कम से कम पेमेंट और **बिरयानी** की डिलीवरी तो नहीं रुकेगी!',
      hero: 'a motorbike keeps delivering across India',
      elements: [
        {type: 'travel', src: 'library/motorbike.png', points: [[72.9, 18.6], [78.5, 16.6], [85.8, 20.3]], at: 'बिरयानी', duration: 1.5, width: 230, color: KEY},
        {type: 'label', text: 'Biryani **on the way**', center: [81, 24.5], at: 'पेमेंट', dy: -470, size: 84},
      ],
    },
    {
      say: 'उधर पूरे यूरोप में **स्वीडन** अकेला स्पॉटिफाई पर गाने बजाकर सबको एंटरटेन करता है,',
      hero: 'music waves run from Sweden over Europe',
      camera: [{center: [15, 56], zoom: 3.8, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'swe', iso2: 'se', at: 'स्वीडन'},
        {type: 'callout', text: '**Sweden**', sub: 'plays DJ', center: [14.5, 65], at: 'अकेला', dx: -260, dy: -130, bend: -60, size: 88},
        app('spotify', [16, 62], 'स्पॉटिफाई', 190), {type: 'quake', points: [[16, 61]], km: 1900, color: GREEN, at: 'गाने'},
        {type: 'sticker', src: 'library/man-happy.png', center: [3, 47], width: 210, at: 'सबको'}, {type: 'sticker', src: 'library/girl.png', center: [25, 48], width: 170, at: 'एंटरटेन'},
      ],
    },
    {
      say: 'और दूर **ऑस्ट्रेलिया** कैनवा खोलकर पोस्टर बनाता रह जाता है।',
      hero: 'a kangaroo with its finished poster on Australia',
      camera: [{center: [134, -23], zoom: 3.7, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        {type: 'flag', area: 'aus', iso2: 'au', at: 'ऑस्ट्रेलिया'},
        app('canva', [122, -24], 'कैनवा', 200),
        {type: 'label', text: '**Australia**', center: [134, -23], at: 'ऑस्ट्रेलिया', dy: 420, size: 96},
        {type: 'sticker', src: 'library/poster-missing.png', center: [140, -9.5], width: 340, at: 'पोस्टर'}, {type: 'sticker', src: 'library/kangaroo.png', center: [122, -8], width: 270, at: 'बनाता'},
      ],
    },
    {
      say: 'और आखिर में बाकी दुनिया अपने खाली फोन को **घूरती** रह जाती है,',
      hero: 'people all over the world with black phones',
      camera: [{center: [25, 25], zoom: 2.15, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'sticker', src: 'library/man-shock.png', center: [-33, -4], width: 190, at: 'बाकी'}, {type: 'sticker', src: 'library/trader.png', center: [16, 8], width: 180, at: 'दुनिया'}, {type: 'sticker', src: 'library/grandpa.png', center: [68, 4], width: 200, at: 'अपने'},
        {type: 'sticker', src: 'library/smartphone-off.png', center: [-13, -12], width: 100, at: 'खाली'}, {type: 'sticker', src: 'library/smartphone-off.png', center: [36, -2], width: 100, at: 'फोन'}, {type: 'sticker', src: 'library/smartphone-off.png', center: [90, -4], width: 100, at: 'को'},
        {type: 'label', text: '**Empty** phones', center: [25, 25], at: 'खाली', dy: -470, size: 92},
      ],
    },
    {
      say: 'सिवाय **नॉर्थ कोरिया** के, जिसे पता भी नहीं चलता कि इंटरनेट पर कुछ बदला है!',
      hero: 'North Korea, cheerful and unaware',
      grade: 'data',
      camera: [{center: [127.3, 39.4], zoom: 5.7, pitch: 0, bearing: 0, duration: 1.5, ease: 'dive'}],
      elements: [
        {type: 'flag', area: 'prk', iso2: 'kp', at: 'नॉर्थ'},
        {type: 'label', text: '**North Korea**', center: [127.3, 39.4], at: 'नॉर्थ', until: 'इंटरनेट', dy: -430, size: 100},
        {type: 'flagBuddy', iso2: 'kp', mood: 'happy', x: 497, y: 1140, width: 330, at: 'जिसे'},
        {type: 'label', text: 'What **internet?**', center: [127.3, 39.4], at: 'इंटरनेट', dy: -430, size: 104},
      ],
    },
  ],
};
