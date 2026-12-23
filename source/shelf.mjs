// Which kind each look is, a place that suits it, and four of its colours (two bright ones, a light one and its pen), for
// the gallery, the previews and looks.json. `dark` looks get light birds.
const shelf = (kind, place, at, inks, dark = false) => ({ kind, place, at, inks, dark });

export const SHELF = {
  daylight: shelf('Painted', 'Mumbai', [72.86, 19.04, 10.5], ['#EE6A12', '#5FB3B0', '#FBEFD6', '#20302F']),
  'block-print': shelf('Craft', 'Goa', [73.85, 15.42, 10], ['#C4532D', '#2D5D94', '#F8EDD6', '#1C2F52']),
  mandala: shelf('Funky', 'Sri Lanka', [80.3, 7.9, 6.7], ['#C22F57', '#F2A33A', '#FBF1DC', '#0E3B4B']),
  'mandala-ink': shelf('Craft', 'Mumbai', [72.88, 18.98, 10.2], ['#8A2238', '#C2903F', '#FFF3D8', '#141A3C']),
  kintsugi: shelf('Glossy', 'Naoshima', [134.05, 34.42, 9.3], ['#D9A441', '#8FB3A0', '#F5E3B4', '#13222E'], true),
  woodblock: shelf('Craft', 'Tokyo Bay', [139.8, 35.55, 10], ['#CC4A33', '#2C6A94', '#F6E8CC', '#16253A']),
  'lorry-art': shelf('Funky', 'Kochi', [76.27, 9.95, 10.9], ['#EC1C7B', '#FFC21A', '#FFF8E4', '#0B4A66']),
  'old-copper': shelf('Metal', 'Stockholm', [18.2, 59.33, 9.4], ['#C96F3B', '#4FA392', '#F7DDBB', '#33190E']),
  'cut-paper': shelf('Craft', 'The Cyclades', [25.3, 36.9, 8.1], ['#E4572E', '#F2B632', '#FFF6E2', '#12305E'], true),
  linocut: shelf('Craft', 'Hong Kong', [114.165, 22.295, 11.5], ['#D9402B', '#F2A33A', '#FFF6E3', '#1C1714']),
  'running-stitch': shelf('Craft', 'Kolkata', [88.33, 22.57, 11], ['#B73B32', '#3F7FB0', '#FBF3E2', '#2A3350']),
  bidri: shelf('Metal', 'Istanbul', [29.02, 41.06, 10.7], ['#AEB4BE', '#6D737E', '#F1F3F6', '#14151A'], true),
  'boiled-sweets': shelf('Glossy', 'Rio de Janeiro', [-43.2, -22.93, 10.9], ['#FF4F9A', '#FFC83D', '#FFF4DC', '#33108C']),
  'soft-clay': shelf('Matt', 'Lisbon', [-9.18, 38.69, 10.7], ['#C9674B', '#8FA98A', '#F9E9DE', '#4B3A3C']),
  riso: shelf('Funky', 'San Francisco', [-122.42, 37.78, 11], ['#FF4F8B', '#8DB600', '#FFF6E8', '#2B2F8F']),
  'sun-print': shelf('Craft', 'Cornwall', [-5.35, 50.13, 9.4], ['#7FA6D6', '#C7DAF0', '#F4F8FD', '#0B2A5C'], true),
  'night-lights': shelf('Painted', 'Dubai', [55.2, 25.15, 10], ['#E8A33D', '#7A3B69', '#FBE3B0', '#1B1430'], true),
  'travel-journal': shelf('Painted', 'Amalfi Coast', [14.45, 40.68, 9.8], ['#E2703A', '#9FB56B', '#FBEBCB', '#3B2A20']),
  'deep-blue': shelf('Painted', 'Sydney', [151.21, -33.86, 10.6], ['#EE6A12', '#F0B65E', '#FBEFD6', '#1B1B45']),
  'old-atlas': shelf('Painted', 'Zanzibar', [39.35, -6.15, 9.2], ['#B5652B', '#D9A95B', '#FBF0D2', '#3F2A18']),
};
