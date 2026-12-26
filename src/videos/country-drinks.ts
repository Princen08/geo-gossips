import type {Element, LngLat, VideoConfig} from '../core/types.ts';

type Drink = Extract<Element, {type: 'drink'}>;
const EURASIA: {center: LngLat; zoom: number} = {center: [46, 36], zoom: 2.72};
const flag = (area: string, iso2: string, at: Element['at'], until: Element['until'], opacity = 0.85): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const small = (kind: Drink['kind'], iso2: string, center: LngLat, at: number, height: number, more: Partial<Drink> = {}): Element => ({type: 'drink', kind, iso2, center, at, height, sfx: 'tap', ...more});

export const countryDrinks: VideoConfig = {
  id: 'country-drinks',
  title: 'If every country became its favourite drink',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: '#FFD60A',
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [48, 37], zoom: 2.5, pitch: 0, bearing: 0},
  areas: {
    ind: {country: 'IND'}, gbr: {country: 'GBR'}, deu: {country: 'DEU'}, fra: {country: 'FRA'}, rus: {country: 'RUS'}, bra: {country: 'BRA'}, ita: {country: 'ITA'},
  },
  facts: [
    'IMAGINED: countries turning into drinks, the steam over Asia, the spilled tea and the shaking sea are jokes, not claims',
    'Borders: Natural Earth 1:10m, viewpoint of India. Flags: country-flags set. No flag is printed on the Indian cup, on purpose',
    '"Favourite drink" is meant as the drink a country is known for. By litres, Germans drink more coffee than beer, so do not repeat it as a statistic',
  ],
  beats: [
    {
      say: 'सोचो अगर हर देश अपनी सबसे फेवरेट **ड्रिंक** बन जाए—',
      hero: 'countries pop up as living drinks',
      camera: [{...EURASIA, duration: 2.4}],
      elements: [
        {type: 'hook', text: 'If countries\nwere drinks', y: 315, until: 'जाए'},
        small('kulhad', 'in', [79, 21], 0.05, 330, {until: '+1'}),
        small('beer', 'de', [10.5, 55], 0.45, 220, {until: '+1', dx: 20}),
        small('vodka', 'ru', [88, 50], 0.85, 250, {until: '+1'}),
        small('espresso', 'it', [13, 39], 1.25, 230, {until: '+1', shiver: 5.05, steam: 0.6}),
      ],
    },
    {
      say: 'इंडिया गरमा-गरम **चाय** बनेगा, और इटली **कांपने** लगेगा!',
      hero: 'the Indian cup steams, the Italian cup trembles',
      elements: [
        {type: 'label', text: 'India', center: [79, 21], dy: 215, at: 'इंडिया', size: 78},
        {type: 'label', text: 'Italy', center: [13, 39], dy: 165, at: 'इटली', size: 78},
      ],
    },
    {
      say: 'सबसे पहले इंडिया एक विशाल मिट्टी के **कुल्हड़** वाली मसाला चाय में बदल जाता है—',
      hero: 'India lifts off in its flag and bends into a clay cup, tea floods the land it leaves',
      camera: [{center: [81, 22.5], zoom: 4.05, pitch: 0, bearing: 0, duration: 1.5, at: -0.25}],
      elements: [
        flag('ind', 'in', 0, 2.35),
        {type: 'pour', area: 'ind', kind: 'kulhad', at: 'कुल्हड़', until: '+1'},
        {type: 'drink', area: 'ind', kind: 'kulhad', iso2: 'in', center: [80, 22.5], at: 'कुल्हड़', until: '+1', height: 540},
        {type: 'label', text: 'India', center: [80, 22.5], dy: -395, at: 'पहले', until: 'मसाला', size: 104},
        {type: 'label', text: 'Masala **chai**', center: [80, 22.5], dy: -405, at: 'मसाला', size: 104},
      ],
    },
    {
      say: 'और उसके अदरक-इलायची की **भाप** पूरे एशिया में फैल जाती है।',
      hero: 'ginger and cardamom steam rolls over all of Asia',
      camera: [{center: [84, 31], zoom: 2.62, duration: 1.5, at: -0.1}],
      elements: [
        {type: 'vapour', center: [80, 22.5], dy: -70, width: 520, angles: [-4, 34, -40, 66, -70], at: 'भाप'},
        {type: 'label', text: 'All of **Asia**', center: [84, 60], at: 'पूरे', size: 104},
      ],
    },
    {
      say: 'सात समंदर पार **यूके** एक रॉयल टी-कप बनकर आराम से चाय की चुस्की लेता है,',
      hero: 'the United Kingdom becomes a royal teacup and takes a sip',
      camera: [{center: [-3.4, 55], zoom: 5.0, duration: 1.7, ease: 'dive', at: -0.35}],
      elements: [
        flag('gbr', 'gb', 0.3, 2.55),
        {type: 'label', text: 'United **Kingdom**', center: [-3.4, 55], dy: -455, at: 'पार', until: 'आराम', size: 92},
        {type: 'pour', area: 'gbr', kind: 'teacup', at: 'टी-कप', until: '+1'},
        {type: 'drink', area: 'gbr', kind: 'teacup', iso2: 'gb', center: [-2.6, 54.2], at: 'टी-कप', until: '+1', height: 520, sip: 'चुस्की', act: 5.55, spill: [-7.9, 51.1]},
        {type: 'label', text: 'Royal **tea**', center: [-3.4, 55], dy: -455, at: 'आराम', until: '+1', size: 104},
      ],
    },
    {
      say: 'जो हल्की-सी समंदर में भी **छलक** जाती है।',
      hero: 'tea splashes over the rim and stains the sea',
      camera: [{center: [-4.4, 54.4], zoom: 4.85, duration: 1.2}],
      elements: [],
    },
    {
      say: 'यूरोप में **जर्मनी** के पूरे नक्शे पर **बीयर** का झाग उबलने लगता है,',
      hero: 'Germany fills with beer and froth boils over its borders',
      camera: [{center: [10.4, 51.3], zoom: 5.42, duration: 1.3, at: -0.35}],
      elements: [
        flag('deu', 'de', 0, 2.2),
        {type: 'label', text: 'Germany', center: [10.4, 51.3], dy: -520, at: 'जर्मनी', until: 'बीयर', size: 104},
        {type: 'pour', area: 'deu', kind: 'beer', at: 'नक्शे', until: '+1', foam: 'बीयर'},
        {type: 'label', text: 'Beer **foam!**', center: [10.4, 51.3], dy: -520, at: 'बीयर', size: 104},
      ],
    },
    {
      say: 'तो बगल में **फ्रांस** एक क्लासी रेड वाइन की बोतल बनकर **स्टाइल** मारता है।',
      hero: 'France turns into a wine bottle, sunglasses drop on',
      camera: [{center: [3.6, 47.2], zoom: 5.2, duration: 1.2, at: -0.2}],
      elements: [
        flag('fra', 'fr', 0, 1.9),
        {type: 'label', text: 'France', center: [3.2, 47], dx: -150, dy: -450, at: 'बगल', until: 'वाइन', size: 104},
        {type: 'pour', area: 'fra', kind: 'wine', at: 'रेड'},
        {type: 'drink', area: 'fra', kind: 'wine', iso2: 'fr', center: [2.6, 46.6], at: 'रेड', height: 640, act: 'स्टाइल'},
        {type: 'label', text: 'Red **wine**', center: [3.2, 47], dx: -170, dy: -470, at: 'वाइन', size: 104},
      ],
    },
    {
      say: 'उधर **रूस** एक बर्फीली **वोदका** की बोतल बनकर ठंड से बेफिक्र हो जाता है,',
      hero: 'Russia becomes a frosted bottle in a fur hat, asleep in the snow',
      camera: [{center: [98, 62], zoom: 2.35, duration: 1.5, at: -0.4}],
      elements: [
        flag('rus', 'ru', 0, 1.75),
        {type: 'label', text: 'Russia', center: [98, 62], dy: -400, at: 'रूस', until: 'ठंड', size: 104},
        {type: 'pour', area: 'rus', kind: 'vodka', at: 'बोतल'},
        {type: 'drink', area: 'rus', kind: 'vodka', iso2: 'ru', center: [98, 61], at: 'बोतल', height: 600},
        {type: 'weather', kind: 'snow', center: [98, 62], radius: 460, at: 'बर्फीली'},
        {type: 'label', text: 'Cold? **What cold?**', center: [98, 62], dy: -430, at: 'ठंड', size: 92},
      ],
    },
    {
      say: 'और **ब्राज़ील** एक बड़े **कॉफी** मग में बदलकर पूरे साउथ अमेरिका की नींद उड़ा देता है।',
      hero: 'a giant coffee mug wakes up all of South America',
      grade: 'data',
      camera: [{center: [-59, -17], zoom: 3.42, duration: 1.6, at: -0.3}],
      elements: [
        flag('bra', 'br', 0, 1.8),
        {type: 'label', text: 'Brazil', center: [-59, 13], dy: -60, at: 'ब्राज़ील', until: 'साउथ', size: 104},
        {type: 'pour', area: 'bra', kind: 'coffee', at: 'बदलकर'},
        {type: 'eyes', at: 0.6, open: 'नींद', size: 1.05, points: [[-65, -36], [-76, -9.5], [-73.5, 4], [-65.5, 7.5], [-65, -17.5], [-70.5, -27.5]]},
        {type: 'drink', area: 'bra', kind: 'coffee', iso2: 'br', center: [-48.5, -10], at: 'बदलकर', height: 430, act: 'नींद'},
        {type: 'label', text: '**Wide awake!**', center: [-59, 13], dy: -60, at: 'नींद', size: 104},
      ],
    },
    {
      say: 'पर सबसे मज़ेदार हाल होता है **इटली** का—',
      hero: 'Italy lights up in its flag',
      camera: [{center: [12.3, 42], zoom: 5.0, duration: 1.7, ease: 'dive', at: -0.4}],
      elements: [
        flag('ita', 'it', 0.4, 2.8),
        {type: 'label', text: 'Italy', center: [12.3, 42], dy: -440, at: 'हाल', until: 2.95, size: 110},
      ],
    },
    {
      say: 'जो एक डबल शॉट **एस्प्रेसो** बनकर इतनी तेज़ी से वाइब्रेट करने लगता है',
      hero: 'Italy becomes a double espresso and starts to vibrate',
      elements: [
        {type: 'pour', area: 'ita', kind: 'espresso', at: 'डबल', until: '+1'},
        {type: 'drink', area: 'ita', kind: 'espresso', iso2: 'it', center: [12.3, 42], at: 'डबल', until: 'video', height: 500, shiver: 'इतनी'},
        {type: 'label', text: 'Double **espresso**', center: [12.3, 42], dy: -440, at: 'एस्प्रेसो', size: 104},
      ],
    },
    {
      say: 'कि पूरे समंदर में **भूकंप** आ जाता है!',
      hero: 'the whole Mediterranean shakes in rings, the neighbours rattle',
      camera: [{center: [13, 43.2], zoom: 4.05, duration: 1.3}],
      elements: [
        {type: 'tremor', center: [12.3, 41.5], at: 0.1, until: 'video'},
        small('teacup', 'gb', [-4, 54], 0.75, 220, {until: 'video', shiver: 1.1, steam: false}),
        small('beer', 'de', [12, 52], 0.9, 220, {until: 'video', shiver: 1.1}),
        small('wine', 'fr', [0.5, 44.5], 1.05, 260, {until: 'video', shiver: 1.1, act: 0}),
        {type: 'shake', at: 'भूकंप', strength: 16}, {type: 'shake', at: 'जाता', strength: 12, sfx: false}, {type: 'shake', at: 2.4, strength: 9, sfx: false},
        {type: 'label', text: '**EARTHQUAKE!**', center: [13, 43.2], dy: -475, at: 'भूकंप', until: 'video', size: 100},
      ],
    },
  ],
};
