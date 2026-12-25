import type {LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', COLD = '#00E5FF';
const PYRAMID = 'monuments/pyramid.png', TAJ = 'monuments/taj-mahal.png', EIFFEL = 'monuments/eiffel-tower.png', PISA = 'monuments/pisa-tower.png', LIBERTY = 'monuments/statue-of-liberty.png', CHRIST = 'monuments/christ-statue.png', WALL = 'monuments/great-wall.png';
/** The tower stands on the real Pisa, 43.72 N 10.40 E. */
const AT_PISA: LngLat = [10.4, 43.72];
/** The Ming wall from Shanhaiguan to Jiayuguan, simplified. From there on it is the joke: once round Mongolia, about 1 degree outside its border. */
const GREAT_WALL: LngLat[] = [
  [119.79, 39.97], [117.2, 40.6], [115.0, 40.7], [112.4, 40.2], [110.0, 39.0], [106.6, 38.6], [103.6, 37.7], [100.6, 38.8], [98.2, 39.8],
  [95.2, 41.4], [91.2, 43.9], [88.6, 46.0], [86.6, 48.4], [87.6, 50.3], [91.6, 51.6], [95.4, 51.3], [98.4, 53.1], [102.6, 52.4], [106.4, 51.3], [110.8, 50.6], [114.8, 51.2], [118.0, 50.6], [120.6, 48.2], [121.4, 46.2], [120.3, 43.4], [119.79, 39.97]];

export const monuments: VideoConfig = {
  id: 'monuments',
  title: 'If every country became its monument',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.6,
  start: {center: [44, 40], zoom: 2.62, pitch: 0, bearing: -3},
  areas: {
    egypt: {country: 'EGY'}, sudan: {country: 'SDN'}, sudanNorth: {file: 'shapes/sudan-north.geojson'}, india: {country: 'IND'}, france: {country: 'FRA'}, uk: {country: 'GBR'},
    italy: {country: 'ITA'}, croatia: {country: 'HRV'}, usa: {country: 'USA'}, canada: {country: 'CAN'}, brazil: {country: 'BRA'}, china: {country: 'CHN'}, mongolia: {country: 'MNG'},
  },
  images: {
    [PYRAMID]: {what: 'The Great Pyramid, golden, seen from one corner', prompt: 'the Great Pyramid of Giza, golden sandstone blocks, shining gold tip, seen from one corner so two faces show'},
    [TAJ]: {what: 'The Taj Mahal from the front, with its four minarets', prompt: 'the Taj Mahal, white marble, exact front view, large dome, four minarets, standing on its white platform'},
    [EIFFEL]: {what: 'The Eiffel Tower, whole and upright', prompt: 'the Eiffel Tower, brown iron lattice, exact front view, whole tower from the feet to the antenna, perfectly upright'},
    [PISA]: {what: 'The tower of Pisa, drawn UPRIGHT (the video does the leaning)', prompt: 'the bell tower of Pisa, white marble, eight floors of arches, drawn perfectly upright and NOT leaning, exact front view'},
    [LIBERTY]: {what: 'The Statue of Liberty with its pedestal, torch raised', prompt: 'the Statue of Liberty, copper green, on its stone pedestal, torch in the raised arm on the left side of the picture, torch WITHOUT flame, front view'},
    [CHRIST]: {what: 'The statue of Christ the Redeemer, arms straight out to both sides', prompt: 'the statue of Christ the Redeemer in Rio, pale soapstone, both arms stretched out exactly level, front view, small dark pedestal'},
    [WALL]: {what: 'A piece of the Great Wall with three watchtowers', prompt: 'a piece of the Great Wall of China with one large watchtower in the middle and a smaller one on each side, sandy bricks'},
  },
  facts: [
    'This video is a thought experiment. Countries turning into monuments, the shade, the fall, the hug and the new wall are jokes, and the narration says "imagine" at the start',
    'Real: borders (Natural Earth 1:10m, India as officially drawn) and flags. Monuments are far from true size on purpose',
    'Real: the Leaning Tower stands on Pisa, 43.72 N 10.40 E. Croatia lies east of it across the Adriatic, so it falls the right way',
    'Real: the blue part of Sudan is exactly half its area, measured on Natural Earth',
    'Real: the wall first follows the Ming wall from Shanhaiguan to Jiayuguan, simplified (UNESCO: The Great Wall, both named as its ends). Everything after Jiayuguan is invented',
    'CHECK THE WORDING: the Ming wall was built to keep the Mongols OUT, not to lock them in. "फिर से" can only be a joke about being on the other side of it',
    'CHECK THE WORDING: the Taj Mahal as the brightest thing seen from space is part of the imagined world, not a fact about the real building',
  ],
  beats: [
    {
      say: 'सोचो अगर हर देश अपना सबसे फेमस **मॉन्यूमेंट** बन जाए,',
      hero: 'four countries grow into their monuments, one after the other',
      camera: [{center: [44.5, 41], zoom: 2.76, bearing: 0, duration: 2.6}],
      elements: [
        {type: 'flag', area: 'india', iso2: 'in', at: 0, sfx: false}, {type: 'flag', area: 'egypt', iso2: 'eg', at: 0.35, until: '+1', sfx: false}, {type: 'flag', area: 'france', iso2: 'fr', at: 0.7, until: '+1', sfx: false}, {type: 'flag', area: 'italy', iso2: 'it', at: 1.05, until: '+1', sfx: false},
        {type: 'monument', area: 'india', src: TAJ, base: [80, 10], height: 235, at: 0.25, morph: 0.8, until: '+1', shine: 'चमकेगा'},
        {type: 'monument', area: 'egypt', src: PYRAMID, base: [30.2, 20.5], height: 190, at: 0.6, morph: 0.8, until: '+1', sfx: false},
        {type: 'monument', area: 'france', src: EIFFEL, base: [2.4, 43], height: 270, at: 1.0, morph: 0.8, until: '+1', sfx: false},
        {type: 'monument', area: 'italy', src: PISA, base: [13.5, 39.5], height: 230, at: 1.4, morph: 0.8, lean: 5, until: '+1', sfx: false, acts: [{at: 'गिर', fall: true, lean: 74, seconds: 0.75}]},
        {type: 'hook', text: 'Every country\na monument', y: 300},
      ],
    },
    {
      say: 'ताजमहल तो चमकेगा, पर इटली सीधा **गिर पड़ेगा!**',
      hero: 'the Taj shines, then the camera whips to Italy and its tower tips over',
      camera: [{at: 'पर', center: [17, 41.5], zoom: 3.7, bearing: 4, duration: 0.95, ease: 'snap'}],
    },
    {
      say: 'सबसे पहले इजिप्ट एक विशाल चमकते **पिरामिड** में बदलता है,',
      hero: 'Egypt lifts off in its flag and becomes a golden pyramid',
      camera: [{center: [30.4, 25.2], zoom: 5.05, pitch: 0, bearing: -3, duration: 1.3}],
      elements: [
        {type: 'flag', area: 'egypt', iso2: 'eg', at: 'इजिप्ट', until: '+1', sfx: false},
        {type: 'monument', area: 'egypt', src: PYRAMID, base: [30.4, 21.6], height: 470, at: 'विशाल', morph: 1.2, until: '+1', shine: 'पिरामिड', shade: {to: [31.5, 14.6], at: 'छांव'}},
        {type: 'label', text: '**Egypt**', center: [30.4, 33.2], at: 'इजिप्ट', size: 104, sfx: 'typing'},
      ],
    },
    {
      say: 'इतना बड़ा कि उसकी छांव से आधा **सूडान** ठंडा हो जाता है।',
      hero: 'the shadow rolls south and the northern half of Sudan turns icy',
      camera: [{center: [30.4, 19.6], zoom: 4.55, bearing: 2, duration: 1.4}],
      elements: [
        {type: 'border', area: 'sudan', color: '#FFFFFF', at: 'छांव', draw: 0.7, sfx: false},
        {type: 'fill', area: 'sudanNorth', color: COLD, opacity: 0.42, texture: 'ice', at: 'आधा', flash: false},
        {type: 'label', text: '**Half** of Sudan', center: [29.8, 12.6], at: 'सूडान', size: 92, sfx: 'typing'},
        {type: 'weather', kind: 'snow', center: [30, 18.6], radius: 250, at: 'ठंडा'},
      ],
    },
    {
      say: 'इधर इंडिया का पूरा नक्शा सफेद संगमरमर के एक विशाल **ताजमहल** में बदल जाता है,',
      hero: 'the whole map of India turns to white marble and stands up as the Taj Mahal',
      camera: [{center: [81.5, 22.5], zoom: 4.02, bearing: 0, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'india', iso2: 'in', at: 'इंडिया', until: '+1', sfx: false},
        {type: 'monument', area: 'india', src: TAJ, base: [81.5, 11.5], height: 620, at: 'संगमरमर', morph: 1.5, until: '+1', shine: 'चमकता', star: 150},
        {type: 'label', text: '**India**', center: [81.5, 39.5], at: 'इंडिया', size: 104, sfx: 'typing'},
      ],
    },
    {
      say: 'जो अब स्पेस से भी सबसे ज़्यादा **चमकता** हुआ दिखता है।',
      hero: 'the map bends into the globe: one bright star on a dark Earth',
      grade: 'data', projection: 'globe',
      camera: [{center: [80, 14], zoom: 2.6, bearing: -4, duration: 1.7}],
      elements: [{type: 'label', text: 'Seen from **space**', center: [80, 14], at: 'स्पेस', dy: -530, size: 88}],
    },
    {
      say: 'फ्रांस एक लंबा **एफिल टावर** बनकर सीधे यूके की तरफ झांकता है।',
      hero: 'France shoots up as the Eiffel Tower and bends over the Channel to look into Britain',
      projection: 'mercator',
      camera: [{center: [-0.6, 50.2], zoom: 4.75, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'france', iso2: 'fr', at: 0, sfx: false}, {type: 'flag', area: 'uk', iso2: 'gb', at: 'सीधे', sfx: false},
        {type: 'monument', area: 'france', src: EIFFEL, base: [2.6, 43.4], height: 900, at: 'लंबा', morph: 1.1, acts: [{at: 'यूके', bend: -62, seconds: 1}]},
        {type: 'label', text: '**France**', center: [2.6, 40.6], at: 'लंबा', size: 84, sfx: 'typing'},
        {type: 'label', text: '**UK**', center: [-8, 56.5], at: 'यूके', size: 96, sfx: 'typing'},
      ],
    },
    {
      say: 'पर बगल में इटली बनता है पीसा की **झुकी मीनार,**',
      hero: 'the boot of Italy becomes the leaning tower, wobbling',
      camera: [{center: [13.6, 44.2], zoom: 5.3, bearing: 3, duration: 1.2}],
      elements: [
        {type: 'flag', area: 'italy', iso2: 'it', at: 'बगल', until: '+1', sfx: false},
        {type: 'monument', area: 'italy', src: PISA, base: AT_PISA, height: 560, at: 'इटली', morph: 1, until: '+1', acts: [{at: 'झुकी', lean: 5, seconds: 0.5}, {at: 'बैलेंस', lean: -5, seconds: 0.45}, {at: 'खोकर', lean: 12, seconds: 0.6}, {at: 'क्रोएशिया', lean: 72, fall: true, seconds: 1.45}]},
        {type: 'label', text: '**Italy**', center: [12.6, 35.9], at: 'इटली', size: 92, sfx: 'typing'},
      ],
    },
    {
      say: 'और बैलेंस खोकर सीधा **क्रोएशिया** के सिर पर गिर पड़ता है!',
      hero: 'the tower tips across the Adriatic and lands on Croatia',
      camera: [{at: 'सीधा', center: [14.8, 44.6], zoom: 5.42, bearing: 0, duration: 1.1}],
      elements: [
        {type: 'flag', area: 'croatia', iso2: 'hr', at: 0.1, sfx: false},
        {type: 'flagBuddy', iso2: 'hr', mood: 'shocked', center: [17.4, 43.3], width: 190, at: 'क्रोएशिया'},
        {type: 'label', text: '**Croatia**', center: [18, 48.8], at: 'सिर', size: 88, sfx: 'typing'},
        {type: 'shake', at: 'गिर', strength: 11},
      ],
    },
    {
      say: 'अमेरिका में स्टैच्यू ऑफ लिबर्टी की **मशाल** इतनी ऊंची जाती है',
      hero: 'the USA stands up as Liberty, and the torch climbs over the border',
      camera: [{center: [-97, 45], zoom: 3.42, bearing: -2, duration: 1.4}],
      elements: [
        {type: 'flag', area: 'usa', iso2: 'us', at: 0.2, until: '+1', sfx: false},
        {type: 'monument', area: 'usa', src: LIBERTY, base: [-99, 27.5], height: 480, at: 'में', morph: 1.1, until: '+1', acts: [{at: 'इतनी', grow: 1.5, seconds: 1.1}], fire: {x: 0.215, y: 0.045, width: 1.7, at: 'मशाल'}},
        {type: 'label', text: '**USA**', center: [-77, 27.5], at: 'अमेरिका', size: 92, sfx: 'typing'},
      ],
    },
    {
      say: 'कि **कनाडा** के बादल गर्म हो जाते हैं।',
      hero: 'the clouds over Canada glow orange above the flame',
      camera: [{center: [-98, 51], zoom: 3.42, bearing: 2, duration: 1.2}],
      elements: [
        {type: 'sticker', src: 'library/cloud.png', center: [-119, 62], width: 230, at: 0, heat: 'गर्म', sfx: false}, {type: 'sticker', src: 'library/cloud.png', center: [-101, 69.3], width: 320, at: 0.08, heat: 'बादल', sfx: false}, {type: 'sticker', src: 'library/cloud.png', center: [-79, 63.5], width: 250, at: 0.16, heat: 'गर्म', sfx: false},
        {type: 'label', text: '**Canada**', center: [-79, 55.5], at: 'कनाडा', size: 84, sfx: 'typing'},
      ],
    },
    {
      say: 'और ब्राज़ील का स्टैच्यू पूरे **साउथ अमेरिका** को गले लगा लेता है।',
      hero: 'Brazil becomes the statue in Rio, whose arms grow around the whole continent',
      camera: [{center: [-59, -19], zoom: 3.28, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'brazil', iso2: 'br', at: 0.1, sfx: false},
        {type: 'monument', area: 'brazil', src: CHRIST, base: [-59, -40], height: 700, at: 'का', morph: 1, acts: [{at: 'को', hug: 1, seconds: 1.1}]},
        {type: 'label', text: '**Brazil**', center: [-58, 22], at: 'ब्राज़ील', size: 104, sfx: 'typing'},
      ],
    },
    {
      say: 'और आखिर में चीन बनता है **द ग्रेट वॉल,**',
      hero: 'China unfolds into the Great Wall',
      camera: [{center: [104.5, 37], zoom: 3.42, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'china', iso2: 'cn', at: 0.1, sfx: false},
        {type: 'monument', area: 'china', src: WALL, base: [104.5, 24], height: 420, at: 'चीन', morph: 1},
        {type: 'label', text: '**China**', center: [104.5, 56.5], at: 'चीन', size: 104, sfx: 'typing'},
      ],
    },
    {
      say: 'जो इतनी लंबी फैलती है कि गलती से **मंगोलिया** को फिर से अंदर लॉक कर देती है।',
      hero: 'the wall runs west along its real line, then keeps going, once round Mongolia',
      camera: [{center: [104.3, 45.2], zoom: 3.98, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'flag', area: 'mongolia', iso2: 'mn', at: 'मंगोलिया', until: 'video', sfx: false},
        {type: 'wall', points: GREAT_WALL, at: 'इतनी', draw: 3.3, until: 'video', sfx: 'ratchet'},
        {type: 'label', text: '**Mongolia**', center: [104, 58.6], at: 'मंगोलिया', until: 'video', size: 104, sfx: 'typing'},
      ],
    },
    {
      say: 'मंगोलिया बोलता है, यार, फिर से?!',
      hero: 'Mongolia, locked in, fed up',
      elements: [
        {type: 'flagBuddy', iso2: 'mn', mood: 'shocked', center: [104, 45.4], width: 230, at: 0.1, until: 'video'},
        {type: 'bubble', text: 'यार, फिर से?!', center: [105.5, 48.4], size: 74, at: 'यार', until: 'video'},
      ],
    },
  ],
};
