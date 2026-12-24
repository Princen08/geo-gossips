import type {VideoConfig} from '../core/types.ts';

/** 15 seconds that show the reference look: map-fixed lettering, white-flash fills, name plates, the world sheet. */
export const styleDemo: VideoConfig = {
  autoHold: true,
  id: 'style-demo',
  title: 'Reference style demo',
  language: 'en',
  worldview: 'ind',
  start: {center: [74, 26], zoom: 3.1, pitch: 0, bearing: 3},
  areas: {india: {country: 'IND'}, lanka: {country: 'LKA'}},
  regions: [],
  facts: [
    'India is the largest country of South Asia by area (3.29 million km2): Encyclopaedia Britannica, India',
    'The Palk Strait separates Tamil Nadu (India) from northern Sri Lanka: Encyclopaedia Britannica, Palk Strait',
  ],
  beats: [
    {
      say: 'This is **India**, and this is **Sri Lanka**.', hero: 'two countries, two colours',
      camera: [{center: [80, 21], zoom: 3.75, duration: 1.2}, {at: 'this is Sri', center: [80, 12], zoom: 4.9, duration: 1.3}],
      elements: [
        {type: 'fill', area: 'india', color: '#D2362A', at: 'India', until: 'video'},
        {type: 'label', text: 'India', center: [78.6, 22.5], size: 104, at: 'India', until: 'this is Sri'},
        {type: 'fill', area: 'lanka', color: '#1E6BFF', at: 'Sri', until: 'video'},
        {type: 'label', text: 'Sri Lanka', center: [84.4, 7.6], plate: '#1674C4', size: 70, at: 'Sri'},
      ],
    },
    {
      say: 'Only a narrow **strait** keeps them apart.', hero: 'the Palk Strait',
      camera: [{at: 0.2, center: [79.7, 9.9], zoom: 6.1, duration: 1.5}],
      elements: [{type: 'callout', text: 'Palk Strait', center: [79.75, 9.85], at: 'strait', dx: 60, dy: -330, size: 96}],
    },
    {
      say: 'But India is also the **largest** country in South Asia.', hero: 'the name rushes in',
      camera: [{at: 'also', center: [82, 19], zoom: 3.0, duration: 1.4}],
      elements: [{type: 'callout', text: '**LARGEST** country', sub: 'in South Asia', center: [79, 23], at: 'largest', dx: 60, dy: -430, size: 78}],
    },
    {
      say: 'And this is how it looks on the **whole** map.', hero: 'the world sheet',
      camera: [{at: 'how', center: [0, 14], zoom: 1.05, duration: 1.5}],
      elements: [{type: 'label', text: '**1** world', center: [-30, 52], at: 'whole', size: 110}],
    },
  ],
};
