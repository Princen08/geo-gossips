import type {Element, LngLat, VideoConfig} from '../core/types.ts';

const GONE = '#E62E2D', KEY = '#FFD60A', IN = '#FF6B00';
const WORLD: {center: LngLat; zoom: number} = {center: [13, 68], zoom: 1.42};
const flags = (iso2: string, areas: string[], at: Element['at'], opacity = 0.8): Element[] => areas.map((area) => ({type: 'flag', area, iso2, at, opacity, sfx: false}));
const name = (text: string, center: LngLat, at: Element['at'], size = 62, more: {dx?: number; dy?: number; until?: string} = {}): Element => ({type: 'label', sfx: 'typing', text, center, at, size, ...more});

export const smallCountries: VideoConfig = {
  autoHold: true,
  id: 'small-countries',
  title: 'If every small country joined its biggest neighbour',
  language: 'hi',
  worldview: 'ind',
  accent: KEY,
  imagery: 'esri',
  brightness: 0.8,
  tail: 0.9,
  start: {center: [13, 68], zoom: 1.34, pitch: 0, bearing: 0},
  areas: {
    gone: {file: 'shapes/small-gone.geojson'}, rus: {file: 'shapes/small-russia.geojson'}, nor: {file: 'shapes/small-norway.geojson'}, nzl: {file: 'shapes/small-newzealand.geojson'},
    fin: {country: 'FIN'}, blr: {country: 'BLR'}, bra: {country: 'BRA'}, ury: {country: 'URY'}, pry: {country: 'PRY'}, guy: {country: 'GUY'}, sur: {country: 'SUR'},
    sau: {country: 'SAU'}, qat: {country: 'QAT'}, aus: {country: 'AUS'}, chn: {country: 'CHN'}, mng: {country: 'MNG'}, lao: {country: 'LAO'},
    ind: {country: 'IND'}, npl: {country: 'NPL'}, lka: {country: 'LKA'}, btn: {country: 'BTN'},
    deu: {country: 'DEU'}, aut: {country: 'AUT'}, che: {country: 'CHE'}, dnk: {country: 'DNK'}, grl: {country: 'GRL'}, lux: {country: 'LUX'},
  },
  facts: [
    'IMAGINED map. Rule: a country with fewer than 10 million people goes to its most populous land neighbour, an island to the nearest large country',
    'UN World Population Prospects 2024, mid-2023: 101 of 195 countries (193 UN members, Vatican, Palestine) have fewer than 10 million people, 94 remain. Close to the line: Hungary 9.7, Togo 9.3, Israel 9.3 million',
    'Nepal 29.7 and Sri Lanka 23 million stay; Bhutan 0.8 and Maldives 0.5 million go to India',
    'Land won: Germany about 2.34 million km2 (Greenland 2.17, Austria, Denmark, Switzerland, Luxembourg, Liechtenstein), China about 2.0 (Mongolia, Laos, Kyrgyzstan), Egypt about 1.8, Russia about 1.2, Brazil about 1.0: own sums',
    'Germany 357,600 km2 becomes about 2.7 million km2, 7.5 times as big. Greenland governs itself but belongs to the Kingdom of Denmark. The map projection draws Greenland much too large',
  ],
  beats: [
    {
      say: 'अगर एक करोड़ से कम आबादी वाले हर देश को, उसका सबसे ज़्यादा आबादी वाला पड़ोसी निगल जाए, तो दुनिया के क़रीब **आधे देश ग़ायब!**',
      hero: 'about a hundred small countries glow red and vanish',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.2}],
      elements: [
        {type: 'fill', area: 'gone', color: GONE, opacity: 0.75, at: 0.1, until: 'ग़ायब', flash: false},
        {type: 'hook', text: 'Half the countries\nvanish', y: 330, until: 'उसका'},
        {type: 'label', text: 'Joins its\n**biggest neighbour**', center: [13, 78], at: 'उसका', until: 'तो', dy: -190, size: 88},
        {type: 'label', text: '**101** gone', center: [13, 78], at: 'क़रीब', dy: -190, size: 96},
      ],
    },
    {
      say: 'पर सबसे ज़्यादा ज़मीन **किसे मिलेगी?** चीन को नहीं, रूस को भी नहीं!',
      hero: 'China and Russia light up, and are crossed off',
      camera: [{center: [40, 66], zoom: 1.6, pitch: 0, bearing: 0, duration: 1}],
      elements: [
        {type: 'label', text: 'Who **wins?**', center: [40, 78], at: 0.1, until: 'चीन', dy: -150, size: 92},
        ...flags('cn', ['chn'], 'चीन'), ...flags('ru', ['rus'], 'रूस'),
        {type: 'label', text: 'Not **China**', center: [40, 78], at: 'चीन', until: 'रूस', dy: -130, size: 92}, {type: 'label', text: 'Not **Russia**', center: [40, 78], at: 'रूस', dy: -130, size: 92},
      ],
    },
    {
      say: 'रूस निगल लेगा **फ़िनलैंड, नॉर्वे** और बेलारूस।',
      hero: 'the Russian flag spreads west',
      camera: [{center: [31, 59], zoom: 3.15, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        ...flags('ru', ['rus'], 0.2), ...flags('ru', ['fin'], 'फ़िनलैंड', 0.9), ...flags('ru', ['nor'], 'नॉर्वे', 0.9), ...flags('ru', ['blr'], 'बेलारूस', 0.9),
        name('Finland', [27, 66], 'फ़िनलैंड', 58, {dy: -90, dx: 40}), name('Norway', [6, 63], 'नॉर्वे', 58, {dx: -20, dy: -20}), name('Belarus', [28, 50.5], 'बेलारूस', 58, {dy: 30}),
      ],
    },
    {
      say: '**ब्राज़ील** को मिलेंगे उरुग्वे, पैराग्वे, गुयाना और सूरीनाम।',
      hero: 'the Brazilian flag swallows four neighbours',
      camera: [{center: [-56, -14], zoom: 3.35, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        ...flags('br', ['bra'], 0.3), ...flags('br', ['ury'], 'उरुग्वे', 0.9), ...flags('br', ['pry'], 'पैराग्वे', 0.9), ...flags('br', ['guy'], 'गुयाना', 0.9), ...flags('br', ['sur'], 'सूरीनाम', 0.9),
        name('Uruguay', [-50, -36], 'उरुग्वे', 58, {dy: 20, until: 'गुयाना'}), name('Paraguay', [-68, -24], 'पैराग्वे', 58, {dx: -30}), name('Guyana', [-62, 9.5], 'गुयाना', 58, {dy: -30, dx: -40}), name('Suriname', [-49, 8], 'सूरीनाम', 58, {dy: 0, dx: 60}),
      ],
    },
    {
      say: 'क़तर जाएगा **सऊदी अरब** में, और न्यूज़ीलैंड **ऑस्ट्रेलिया** में।',
      hero: 'Qatar and New Zealand change their flag',
      camera: [{center: [47, 24], zoom: 3.9, pitch: 0, bearing: 0, duration: 1.1}, {at: 'और', center: [141, -21], zoom: 3.05, duration: 1.3}],
      elements: [
        ...flags('sa', ['sau'], 'सऊदी', 0.85), ...flags('sa', ['qat'], 'सऊदी', 0.9),
        {type: 'callout', sfx: 'typing', text: 'Qatar', center: [53.2, 25.7], at: 'क़तर', until: 'और', size: 72, dx: 290, dy: -190, bend: 60},
        ...flags('au', ['aus'], 'न्यूज़ीलैंड', 0.85), ...flags('au', ['nzl'], 'ऑस्ट्रेलिया', 0.9), name('New Zealand', [160, -51], 'न्यूज़ीलैंड', 62, {dx: -30}),
      ],
    },
    {
      say: '**चीन** को मिलेगा विशाल मंगोलिया, और लाओस भी।',
      hero: 'China takes Mongolia and Laos',
      camera: [{center: [103, 33], zoom: 3.2, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        ...flags('cn', ['chn'], 0.3), ...flags('cn', ['mng'], 'मंगोलिया', 0.9), ...flags('cn', ['lao'], 'लाओस', 0.9),
        name('Mongolia', [104, 54], 'मंगोलिया', 70, {dy: -30}), name('Laos', [111, 14], 'लाओस', 70, {dy: 20, dx: 20}),
      ],
    },
    {
      say: 'और **इंडिया?** नेपाल और श्रीलंका बच जाएंगे, उनकी आबादी एक करोड़ से ज़्यादा है। लेकिन **भूटान और मालदीव, इंडिया में!**',
      hero: 'Nepal and Sri Lanka stay, Bhutan and the Maldives turn Indian',
      camera: [{center: [82, 18], zoom: 3.85, pitch: 0, bearing: 0, duration: 1.4}],
      elements: [
        ...flags('in', ['ind'], 'इंडिया', 0.8), ...flags('np', ['npl'], 'नेपाल', 0.95), ...flags('lk', ['lka'], 'श्रीलंका', 0.95),
        name('Nepal', [83, 33], 'नेपाल', 62, {dy: -20, until: 'लेकिन'}), name('Sri Lanka', [85, 4], 'श्रीलंका', 62, {dy: 0, dx: 40, until: 'लेकिन'}),
        {type: 'label', text: 'Over **10 million**', center: [82, 42], at: 'उनकी', until: 'लेकिन', size: 88, dy: -60},
        ...flags('in', ['btn'], 'भूटान', 0.95), {type: 'callout', sfx: 'typing', text: 'Bhutan', center: [90.4, 27.6], at: 'भूटान', size: 72, dx: -30, dy: -240},
        {type: 'callout', sfx: 'typing', text: 'Maldives', center: [73.3, 3.5], at: 'मालदीव', size: 72, dx: 60, dy: 190}, {type: 'circle', center: [73.3, 3.3], km: 330, color: IN, draw: 0.6, at: 'मालदीव', sfx: false},
      ],
    },
    {
      say: 'तो सबसे बड़ा **विजेता** कौन? **जर्मनी!**',
      hero: 'the German flag lights up',
      camera: [{center: [10.5, 51], zoom: 4.3, pitch: 0, bearing: 0, duration: 1.5}],
      elements: [
        {type: 'shake', at: 'जर्मनी'}, ...flags('de', ['deu'], 'जर्मनी', 0.9),
        {type: 'label', text: 'Biggest **winner?**', center: [10.5, 61], at: 'सबसे', until: 'जर्मनी', size: 96, dy: 0}, {type: 'label', text: '**Germany**', center: [10.5, 61], at: 'जर्मनी', size: 110},
      ],
    },
    {
      say: 'उसे मिलेंगे ऑस्ट्रिया, स्विट्ज़रलैंड और डेनमार्क। और डेनमार्क के साथ आएगा, **ग्रीनलैंड!**',
      hero: 'Greenland turns black, red and gold',
      camera: [{at: 'और डेनमार्क के', center: [-20, 66], zoom: 2.45, pitch: 0, bearing: 0, duration: 1.3}],
      elements: [
        ...flags('de', ['deu', 'lux'], 0, 0.9), ...flags('de', ['aut'], 'ऑस्ट्रिया', 0.9), ...flags('de', ['che'], 'स्विट्ज़रलैंड', 0.9), ...flags('de', ['dnk'], 'डेनमार्क', 0.9), ...flags('de', ['grl'], 'ग्रीनलैंड', 0.85),
        name('Austria', [18, 46], 'ऑस्ट्रिया', 62, {dy: 20, until: 'और डेनमार्क के'}), name('Switzerland', [4, 44.8], 'स्विट्ज़रलैंड', 62, {dy: 20, until: 'और डेनमार्क के'}), name('Denmark', [7, 58.2], 'डेनमार्क', 62, {dy: -20, until: 'और डेनमार्क के'}),
        {type: 'label', text: '**Greenland**', center: [-41, 57], at: 'ग्रीनलैंड', size: 96, dy: 40},
      ],
    },
    {
      say: 'यानी जर्मनी, रातों-रात **सात गुना** बड़ा।',
      hero: 'small Germany beside its new land',
      elements: [
        ...flags('de', ['deu', 'lux', 'aut', 'che', 'dnk'], 0, 0.9), ...flags('de', ['grl'], 0, 0.85),
        {type: 'label', text: 'Germany **7×** bigger', center: [-24, 34], at: 'रातों-रात', size: 92},
      ],
    },
    {
      say: 'एक सौ पचानवे देशों में से, बचेंगे सिर्फ़ **पचानवे के आसपास।** क्या आपका **पसंदीदा देश** बचा?',
      hero: 'the new world map, the lost countries in red',
      camera: [{...WORLD, pitch: 0, bearing: 0, duration: 1.7}],
      elements: [
        {type: 'fill', area: 'gone', color: GONE, opacity: 0.75, at: 0.8, flash: false},
        {type: 'label', text: 'Only about **95** left', center: [13, 78], at: 'बचेंगे', until: 'क्या', dy: -170, size: 92},
        {type: 'label', text: 'Did yours\n**survive?**', center: [13, 78], at: 'क्या', dy: -190, size: 100},
      ],
    },
  ],
};
