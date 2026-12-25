import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const KEY = '#FFD60A', CROWN = '#1E6BFF';
const flag = (area: string, iso2: string, at: Element['at'], until?: Element['until'], opacity = 0.85): Element => ({type: 'flag', area, iso2, at, until, opacity, sfx: false});
const name = (text: string, center: LngLat, at: Element['at'], more: {dx?: number; dy?: number; until?: string; size?: number; sub?: string} = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size: 76, ...more});

export const nearestCountry: VideoConfig = {
  id: 'nearest-country',
  title: 'If every island joined its nearest country',
  language: 'hi',
  captions: false,
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.82,
  tail: 1.3,
  start: {center: [-56, 67], zoom: 2.42, pitch: 0, bearing: 0},
  areas: {
    grl: {country: 'GRL'}, can: {country: 'CAN'}, gbr: {country: 'GBR'}, arg: {country: 'ARG'}, flk: {country: 'FLK'}, mmr: {country: 'MMR'},
    france: {file: 'shapes/near-france-main.geojson'}, india: {file: 'shapes/near-india-main.geojson'}, andaman: {file: 'shapes/near-andaman-nicobar.geojson'}, sumatra: {file: 'shapes/near-indonesia-west.geojson'},
    canary: {file: 'shapes/near-canary.geojson'}, spain: {file: 'shapes/near-spain-main.geojson'}, morocco: {file: 'shapes/near-morocco.geojson'}, channel: {file: 'shapes/near-channel.geojson'},
    usa: {file: 'shapes/near-usa.geojson'}, hawaii: {file: 'shapes/near-hawaii.geojson'},
  },
  facts: [
    'IMAGINED map. Rule: an island goes to the nearest country that does not own it. All distances measured shore to shore on Natural Earth 1:10m, unless a source is named',
    'Falklands: nearest is Argentina, 347 km (Isla de los Estados); Chile 490 km. A British Overseas Territory that Argentina claims: this map takes no side',
    'Greenland: nearest is Canada, about 20 km across Nares Strait; Iceland 284 km. World\'s largest island; self-governing, part of the Kingdom of Denmark',
    'France in three oceans: Martinique to Saint Lucia 34 km (Dominica 41), Reunion to Mauritius 170 km, New Caledonia to Vanuatu 215 km',
    'Andaman and Nicobar: Port Blair to Chennai 1,190 km (Wikipedia, territory profile). Landfall Island to the Coco Islands of Myanmar 35 to 42 km, shown as 40. Indira Point to Sumatra 150 to 160 km, shown as 150',
    'Canary Islands: nearest is Morocco, 97 km. Morocco is drawn only down to 27°40\'N: Western Sahara is disputed and stays without colour',
    'Channel Islands: nearest is France, 17 to 22 km. They are Crown Dependencies, not part of the United Kingdom (royal.uk, gov.uk), so they carry no British flag here',
    'Hawaii: nearest foreign country is Kiribati, 1,658 km from Teraina to the south tip of Hawaii island; mainland USA 3,674 km (California). Wikipedia, Kiribati-United States relations: Kiribati is the closest country to Hawaii',
    'Dancing, crying and the rope are jokes. Moved islands keep their true size',
  ],
  beats: [
    {
      say: 'अगर हर आइलैंड अपने सबसे पास वाले देश को मिल जाए, तो **यूके और फ्रांस** सबसे ज़्यादा रोएंगे!',
      hero: 'Greenland already slides away, then the British and French flags burst into tears',
      camera: [{at: 'तो', center: [0.5, 50.2], zoom: 4.45, duration: 1.6}],
      elements: [
        {type: 'hook', text: 'What if\nislands\nmoved?', y: 1060, until: 'तो'},
        {type: 'haul', area: 'grl', to: [-51, 71.4], wear: 'dk', turn: 'ca', at: 0.1, duration: 1.8, until: 'यूके'},
        flag('gbr', 'gb', 'यूके'), flag('france', 'fr', 'फ्रांस'),
        {type: 'flagBuddy', iso2: 'gb', mood: 'crying', center: [-1.8, 53.4], at: 'यूके', width: 320}, {type: 'flagBuddy', iso2: 'fr', mood: 'crying', center: [2.6, 46.9], at: 'फ्रांस', width: 280},
      ],
    },
    {
      say: 'सबसे पहले यूके से उसका **फॉकलैंड्स** आइलैंड खिंचकर सीधा अर्जेंटीना के पास चला जाता है—',
      hero: 'the Falklands slide to the coast of Argentina and change their flag',
      camera: [{center: [-63.5, -50.3], zoom: 5.25, pitch: 0, bearing: 0, duration: 2, ease: 'dive'}],
      elements: [
        flag('flk', 'gb', 0.6, 'खिंचकर', 0.95), name('**Falklands**', [-59.5, -51.8], 'फॉकलैंड्स', {dy: 170, size: 84}),
        flag('arg', 'ar', 'अर्जेंटीना', '+1'), {type: 'haul', area: 'flk', to: [-66.4, -50.4], wear: 'gb', turn: 'ar', at: 'खिंचकर', duration: 1.7, until: '+1'},
      ],
    },
    {
      say: 'अर्जेंटीना खुशी से **नाचने** लगता है।',
      hero: 'the Argentine flag dances',
      elements: [{type: 'flagBuddy', iso2: 'ar', mood: 'dancing', center: [-67.4, -46.4], at: 0.05, width: 360}],
    },
    {
      say: 'डेनमार्क से दुनिया का सबसे बड़ा आइलैंड **ग्रीनलैंड** छिनकर सीधा कनाडा में जुड़ जाता है।',
      hero: 'the largest island on Earth docks at Canada',
      camera: [{center: [-66, 66.5], zoom: 2.4, pitch: 0, bearing: 0, duration: 1.9}],
      elements: [
        flag('grl', 'dk', 0.5, 'छिनकर', 0.9), {type: 'flagBuddy', iso2: 'dk', mood: 'shocked', center: [-22, 45], at: 0.9, width: 200},
        name('**Greenland**', [-42, 57], 'ग्रीनलैंड', {dy: 0, dx: 10, size: 80}),
        flag('can', 'ca', 'कनाडा'), {type: 'haul', area: 'grl', to: [-51, 71.4], wear: 'dk', turn: 'ca', at: 'छिनकर', duration: 1.7},
      ],
    },
    {
      say: 'और फ्रांस? उसके **तीन समंदरों** में फैले आइलैंड्स एक-एक करके पड़ोसियों के खाते में चले जाते हैं!',
      hero: 'three French flags in three oceans turn over, one after the other',
      camera: [{center: [52, 14], zoom: 1.24, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [
        {type: 'flagBuddy', iso2: 'fr', mood: 'crying', center: [14, 68], at: 'फ्रांस', width: 190},
        {type: 'flagPin', center: [-61, 14.6], iso2: 'fr', turn: 'lc', at: 'तीन', flip: 'एक-एक', text: 'Martinique', width: 150, dy: -40, dx: 74, size: 46},
        {type: 'flagPin', center: [55.5, -21.1], iso2: 'fr', turn: 'mu', at: 'समंदरों', flip: 'पड़ोसियों', text: 'Réunion', width: 150, dy: -40, size: 46},
        {type: 'flagPin', center: [165.5, -21.3], iso2: 'fr', turn: 'vu', at: 'फैले', flip: 'खाते', text: 'New Caledonia', width: 150, dy: -40, dx: -58, size: 46},
      ],
    },
    {
      say: 'अब ज़रा **इंडिया** के पास ज़ूम करो—',
      hero: 'the camera falls towards India, its flag lights up',
      camera: [{center: [88.8, 11.8], zoom: 4.95, pitch: 0, bearing: 0, duration: 2, ease: 'dive'}],
      elements: [flag('india', 'in', 'इंडिया', '+2', 0.75), flag('andaman', 'in', 'इंडिया', '+1', 0.95)],
    },
    {
      say: 'अंडमान और निकोबार आइलैंड्स मेन इंडिया से ज़्यादा **म्यांमार और इंडोनेशिया** के पास हैं!',
      hero: 'one long line to Chennai, two tiny gaps to the neighbours',
      elements: [
        name('Andaman &\n**Nicobar**', [86.6, 8.2], 'अंडमान', {size: 66, until: 'म्यांमार'}),
        {type: 'ring', center: [93.2, 10.3], width: 150, height: 420, rotate: -8, at: 'निकोबार', until: 'म्यांमार'},
        {type: 'measure', from: [80.3, 13.08], to: [92.5, 11.67], text: '1,190 km', at: 'मेन', size: 62},
        flag('mmr', 'mm', 'म्यांमार', '+1', 0.8), {type: 'label', text: 'Myanmar\n**40 km**', center: [88.7, 16.2], at: 'म्यांमार', until: 5.4, size: 66},
        flag('sumatra', 'id', 'इंडोनेशिया', 5.7, 0.8), {type: 'label', text: 'Indonesia\n**150 km**', center: [89, 6.4], at: 'इंडोनेशिया', until: 5.7, size: 66},
      ],
    },
    {
      say: 'म्यांमार चुपके से **रस्सी** डालकर उन्हें खींचने लगता है— पर **इंडिया** बीच में ही रस्सी झटक कर वापस खींच लेता है।',
      hero: 'a lasso from Myanmar drags the islands north, India snaps them back',
      camera: [{center: [91.2, 12.7], zoom: 5.45, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        flag('andaman', 'in', 0, 'रस्सी', 0.95), {type: 'flagBuddy', iso2: 'mm', mood: 'happy', center: [96.1, 18.9], at: 'चुपके', width: 240},
        {type: 'haul', area: 'andaman', to: [94.4, 12.9], wear: 'in', rope: [95.3, 17.1], at: 'रस्सी', back: 'झटक', duration: 2.4},
        {type: 'flagBuddy', iso2: 'in', mood: 'angry', center: [86.1, 15.6], at: 'इंडिया', until: 'वापस', width: 270}, {type: 'flagBuddy', iso2: 'in', mood: 'happy', center: [86.1, 15.6], at: 'वापस', width: 270, sfx: false},
        {type: 'label', text: 'Still **India**', center: [89.3, 9], at: 'खींच', size: 88},
      ],
    },
    {
      say: 'इधर स्पेन के **कैनरी आइलैंड्स** सीधा मोरक्को के हो जाते हैं,',
      hero: 'the Canary Islands move to Morocco and change their flag',
      camera: [{center: [-12.2, 30.6], zoom: 5.55, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [
        flag('spain', 'es', 'स्पेन'), flag('canary', 'es', 0.3, 'सीधा', 0.95), name('**Canary** Islands', [-15.3, 28.3], 'कैनरी', {dy: 190, dx: 90, size: 72}),
        flag('morocco', 'ma', 'मोरक्को'), {type: 'haul', area: 'canary', to: [-13.6, 29.5], wear: 'es', turn: 'ma', at: 'सीधा', duration: 1.2},
      ],
    },
    {
      say: 'और ब्रिटेन के **चैनल आइलैंड्स** फ्रांस की जेब में गिर जाते हैं।',
      hero: 'the Channel Islands hop into a French trouser pocket',
      camera: [{center: [-1.95, 49.42], zoom: 8.25, pitch: 0, bearing: 0, duration: 1.7, ease: 'dive'}],
      elements: [
        {type: 'fill', area: 'channel', color: CROWN, opacity: 0.85, at: 'ब्रिटेन', until: 'फ्रांस', flash: false}, name('**Channel** Islands', [-2.2, 49.9], 'चैनल', {dy: -60, dx: 60, size: 76}),
        {type: 'border', area: 'france', color: '#FFFFFF', draw: 1, at: 'फ्रांस'}, {type: 'haul', area: 'channel', to: [-1.42, 49.12], color: CROWN, pocket: 'fr', at: 'फ्रांस', duration: 1.4},
      ],
    },
    {
      say: 'और सबसे बड़ा झटका **अमेरिका** को लगता है—',
      hero: 'the American flag freezes in shock',
      camera: [{center: [-104, 41], zoom: 2.95, pitch: 0, bearing: 0, duration: 1.6}],
      elements: [{type: 'shake', at: 'झटका'}, flag('usa', 'us', 'बड़ा', '+1', 0.8), {type: 'flagBuddy', iso2: 'us', mood: 'shocked', center: [-99, 39.5], at: 'झटका', width: 400}],
    },
    {
      say: "क्योंकि हवाई आइलैंड अमेरिका से ज़्यादा पास है एक छोटे-से देश **'किरिबाती'** के।",
      hero: 'the way to California is twice as long as the way to Kiribati',
      camera: [{center: [-142.5, 20.5], zoom: 3.58, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        flag('hawaii', 'us', 0.2, undefined, 0.95), name('**Hawaii**', [-157.5, 21], 'हवाई', {dy: -62, dx: -70, size: 72}),
        {type: 'measure', from: [-154.6, 20.3], to: [-123.9, 38.8], text: '3,670 km', at: 'अमेरिका', size: 66},
        {type: 'measure', from: [-155.9, 18.4], to: [-160.2, 5.4], text: '1,660 km', at: 'पास', size: 46},
        {type: 'flagPin', center: [-160.4, 4.7], iso2: 'ki', text: 'Kiribati', at: 'छोटे-से', width: 190, dx: 210, dy: 120, size: 66},
      ],
    },
    {
      say: 'अब हवाई पर **किरिबाती का झंडा** लहरा रहा है!',
      hero: 'the flag of Kiribati climbs a pole over Hawaii',
      camera: [{center: [-157.3, 20.6], zoom: 6.45, pitch: 0, bearing: 0, duration: 1.8, ease: 'dive'}],
      elements: [
        flag('hawaii', 'ki', 'किरिबाती', 'video', 0.95), {type: 'pole', center: [-158, 21.5], iso2: 'ki', ratio: 2, width: 460, at: 'किरिबाती', until: 'video'},
        name('**Hawaii**', [-157.6, 19], 'हवाई', {dy: 40, dx: -60, until: 'video', size: 96}),
      ],
    },
  ],
};
