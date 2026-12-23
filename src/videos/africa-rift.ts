import type {LngLat, VideoConfig} from '../core/types.ts';
import {KENYA, RIFT, WESTERN} from './africa-rift.lines.ts';

const RED = '#E62E2D', EAST = '#FF6B00', WATER = '#00E5FF', WEST = '#1E6BFF', KEY = '#FFD60A';
const TURKANA: LngLat = [36.1, 3.6], ERTA_ALE: LngLat = [40.666, 13.601];
/** Somalia turns clockwise around a pole off South Africa (Stamps 2008, Saria 2014). */
const POLE: LngLat = [31, -33];

export const africaRift: VideoConfig = {
  id: 'africa-rift',
  title: 'Africa is splitting in two',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.82,
  tail: 1.4,
  start: {center: [21, 9], zoom: 3.25, pitch: 0, bearing: -4},
  areas: {
    east: {file: 'shapes/africa-somalia.geojson'}, west: {file: 'shapes/africa-nubia.geojson'},
    ethiopia: {country: 'ETH'}, kenya: {country: 'KEN'}, malawi: {country: 'MWI'},
  },
  facts: [
    'Two plates, Nubia in the west and Somalia in the east: Bird 2003 (PB2002), whose boundary is the cut line. Simplified: small plates (Victoria, Rovuma) lie between them, and south of Malawi maps differ',
    'Opening speed: up to about 6 mm a year at Afar (Stamps et al. 2014), 4.7 mm at Turkana (Rowan et al. 2026), about 2.2 mm in southern Malawi (GPS study)',
    'NOT TRUE AS SPOKEN: fingernails grow about 3.5 mm a MONTH, about 40 mm a year (Yaemsiri 2010), six times faster than the rift opens',
    'Length over 3,000 km, Gulf of Aden to Zimbabwe: L. Perez Diaz, The Conversation / PBS 2018',
    'Crust about 13 km thick in the middle of the Turkana Rift, more than 35 km further out: Rowan et al., Nature Communications 2026, reported by Lamont-Doherty',
    'Erta Ale, 13.601 N 40.666 E, active with lava lakes: Smithsonian Global Volcanism Program',
    'New ocean in at least 5 to 10 million years, Red Sea and Gulf of Aden flood the valley, the east becomes a separate small continent: K. Macdonald, NBC News 2020. Other estimates run from a few to 50 million years',
    'The land that breaks away is imagined and NOT to scale: 6 mm a year gives about 60 km in 10 million years, the picture shows several hundred',
  ],
  beats: [
    {
      say: 'अफ़्रीका धीरे-धीरे बीच से **फट** रहा है और कुछ मिलियन सालों में यहाँ एक **नया समंदर** बन सकता है!',
      hero: 'a glowing crack runs through real Africa, then the east tears off',
      camera: [{center: [23, 5], zoom: 3.42, pitch: 0, bearing: 0, duration: 1.8, ease: 'snap'}, {at: 'मिलियन', center: [32, 1], zoom: 3.62, duration: 1.8}],
      elements: [
        {type: 'breakaway', area: 'east', pole: POLE, degrees: 5, duration: 2.4, at: 'मिलियन'},
        {type: 'hook', text: 'Africa is\nripping apart', y: 330, until: 'यहाँ'},
        {type: 'route', points: [...RIFT, ...WESTERN], color: RED, glow: true, at: 0.25, draw: 1.5, until: 'सालों', sfx: 'ratchet'},
        {type: 'label', text: 'A **new** ocean?', center: [36, 6], at: 'नया', dx: -190, dy: -150, size: 88},
      ],
    },
    {
      say: 'क्योंकि अफ़्रीका एक नहीं, **दो** टेक्टोनिक प्लेट्स पर टिका है:',
      hero: 'the continent splits into two colours',
      camera: [{center: [20, 7], zoom: 3.36, pitch: 0, bearing: 3, duration: 1.6}],
      elements: [
        {type: 'fill', area: 'west', color: WEST, opacity: 0.42, at: 'दो', flash: false}, {type: 'fill', area: 'east', color: EAST, opacity: 0.55, at: 'टेक्टोनिक', flash: false},
      ],
    },
    {
      say: 'वेस्ट में नूबियन प्लेट, और ईस्ट में **सोमालीयन** प्लेट।',
      hero: 'the two plates get their names',
      elements: [
        {type: 'fill', area: 'west', color: WEST, opacity: 0.42, at: 0, flash: false, sfx: false}, {type: 'fill', area: 'east', color: EAST, opacity: 0.55, at: 0, flash: false, sfx: false},
        {type: 'label', sfx: 'typing', text: '**Nubian**\nplate', center: [14, 12], at: 'नूबियन', size: 84}, {type: 'label', sfx: 'typing', text: '**Somali**\nplate', center: [41, -3], at: 'सोमालीयन', size: 72},
      ],
    },
    {
      say: 'इथियोपिया के अफ़ार रीजन से लेकर केन्या और मलावी तक, ये दोनों प्लेट्स एक-दूसरे से दूर **खिसक** रही हैं',
      hero: 'three countries light up along the crack, then arrows pull it apart',
      camera: [{center: [36.5, 0.5], zoom: 4.05, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [
        {type: 'flag', area: 'ethiopia', iso2: 'et', at: 'इथियोपिया', until: 'एक-दूसरे', sfx: false}, {type: 'flag', area: 'kenya', iso2: 'ke', at: 'केन्या', until: 'एक-दूसरे', sfx: false}, {type: 'flag', area: 'malawi', iso2: 'mw', at: 'मलावी', until: 'एक-दूसरे', sfx: false},
        {type: 'label', sfx: 'typing', text: 'Ethiopia', center: [40, 8.6], at: 'इथियोपिया', until: 'एक-दूसरे', dy: -170, size: 66}, {type: 'label', sfx: 'typing', text: 'Kenya', center: [38, 0.3], at: 'केन्या', until: 'एक-दूसरे', dx: 190, size: 66}, {type: 'label', sfx: 'typing', text: 'Malawi', center: [34, -13], at: 'मलावी', until: 'एक-दूसरे', dx: 170, size: 66},
        {type: 'fill', area: 'west', color: WEST, opacity: 0.3, at: 'एक-दूसरे', flash: false, edge: false}, {type: 'fill', area: 'east', color: EAST, opacity: 0.42, at: 'एक-दूसरे', flash: false, edge: false, sfx: false},
        {type: 'route', points: [[31, 1], [20, 1]], color: WEST, arrow: true, glow: true, at: 'खिसक', draw: 0.8, sfx: 'ratchet'}, {type: 'route', points: [[42, 1], [53, 1]], color: EAST, arrow: true, glow: true, at: 'खिसक', draw: 0.8, sfx: false},
      ],
    },
    {
      say: 'हर साल लगभग **कुछ मिलीमीटर**, बिल्कुल नाखून बढ़ने की स्पीड से!',
      hero: 'the real speed, over the pulled-apart valley',
      camera: [{center: [37.2, 2.5], zoom: 5.1, pitch: 25, bearing: -10, duration: 1.6}],
      elements: [
        {type: 'route', points: [...RIFT, ...KENYA.slice(1)], color: RED, glow: true, at: 0, draw: 1.1, sfx: 'ratchet'},
        {type: 'label', text: '**2 to 6** mm', sub: 'a year', center: [36.3, 3], at: 'कुछ', dy: -330, size: 112},
      ],
    },
    {
      say: 'इसी खिंचाव ने बनाया है **ईस्ट अफ़्रीकन रिफ़्ट**: तीन हज़ार किलोमीटर से भी लंबी एक गहरी दरार,',
      hero: 'both arms of the rift glow over their full length',
      camera: [{center: [36, -2], zoom: 3.95, pitch: 0, bearing: 0, duration: 1.6}, {at: 'एक', center: [36.2, 3.3], zoom: 7.1, pitch: 40, bearing: 14, duration: 1.8, ease: 'dive'}],
      elements: [
        {type: 'route', points: [...RIFT, ...WESTERN], color: RED, glow: true, at: 'खिंचाव', draw: 1.6, sfx: 'ratchet'}, {type: 'route', points: KENYA, color: RED, glow: true, at: 'बनाया', draw: 1.2, sfx: false},
        {type: 'label', sfx: 'typing', text: 'East African **Rift**', center: [36, 13], at: 'ईस्ट', until: 'एक', dy: -90, size: 82},
        {type: 'label', text: '**3,000+**\nkm long', center: [45.2, -9], at: 'तीन', until: 'एक', size: 86},
      ],
    },
    {
      say: 'जहाँ ज़मीन **पतली** हो रही है',
      hero: 'Lake Turkana, where the crust is thinnest',
      elements: [{type: 'label', text: 'Crust: **13** km', center: TURKANA, at: 0, dy: -330, size: 96}],
    },
    {
      say: 'और एर्टा आले जैसे **वोल्केनोज़** एक्टिव हैं।',
      hero: 'the real crater of Erta Ale from straight above, with a glowing volcano beside it',
      camera: [{center: ERTA_ALE, zoom: 13.6, pitch: 0, bearing: 0, duration: 2.4, ease: 'dive'}],
      elements: [
        {type: 'callout', sfx: 'typing', text: '**Erta Ale**', sub: 'Ethiopia', center: ERTA_ALE, at: 'एक्टिव', dx: -150, dy: -420, size: 96}, {type: 'shake', at: 'वोल्केनोज़', strength: 0.6},
        {type: 'sticker', src: 'library/volcano.png', center: [ERTA_ALE[0] + 0.0085, ERTA_ALE[1] - 0.0105], width: 430, at: 'एक्टिव', sfx: false},
      ],
    },
    {
      say: 'साइंटिस्ट्स का मानना है कि शायद **पाँच से दस** मिलियन सालों में,',
      hero: 'the Horn of Africa between two seas',
      camera: [{center: [39.5, 6], zoom: 4.15, pitch: 0, bearing: 0, duration: 2.4}],
      elements: [
        {type: 'label', text: '**5 to 10** million', sub: 'years from now', center: [39.5, 6], at: 'पाँच', dy: -60, size: 100},
        {type: 'fill', area: 'east', color: EAST, opacity: 0.4, at: 'सालों', flash: false},
      ],
    },
    {
      say: 'रेड सी और गल्फ़ ऑफ़ एडेन का पानी इस **घाटी** में भर जाएगा और ईस्ट अफ़्रीका अलग होकर एक **जायंट आइलैंड** बन जाएगा!',
      hero: 'two seas pour in and the whole east floats free as an island',
      camera: [{center: [39.5, 2.5], zoom: 3.95, pitch: 0, bearing: 0, duration: 2.2}, {at: 'अलग', center: [38, -3], zoom: 3.78, bearing: 4, duration: 2}],
      elements: [
        {type: 'breakaway', area: 'east', pole: POLE, degrees: 9, duration: 7, at: 'पानी', until: 'video'},
        {type: 'route', points: [[38.5, 20], [41.2, 15.2], [42.8, 12.6]], color: WATER, glow: true, arrow: true, at: 'रेड', until: 'अलग', draw: 1, sfx: 'ratchet'}, {type: 'label', sfx: 'typing', text: 'Red Sea', center: [38.5, 20], at: 'रेड', until: 'अलग', dx: -150, size: 64},
        {type: 'route', points: [[50, 13], [46, 12.1], [43.6, 11.7]], color: WATER, glow: true, arrow: true, at: 'गल्फ़', until: 'अलग', draw: 1, sfx: false}, {type: 'label', sfx: 'typing', text: 'Gulf of Aden', center: [48, 12.8], at: 'गल्फ़', until: 'अलग', dy: -100, size: 56},
        {type: 'label', text: '**New** ocean', center: [35.5, 3], at: 'अलग', until: 'video', dx: -130, dy: -90, size: 72},
        {type: 'label', text: 'A **giant**\nisland', center: [43, -3], at: 'जायंट', until: 'video', dx: 20, size: 92},
      ],
    },
  ],
};
