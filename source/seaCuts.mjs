// In the free map data for zoom 6, some seas are cut along the grid of the next zoom: one cut runs from the open sea
// straight to Mumbai. A pen that inks every shore would draw a straight line over the water there, so a strip of the
// same sea is laid over each cut.
/** Found by docs/design/painted/kit/sea-cuts.mjs. Run it again if a straight line shows up in a sea. */
const SEA_CUTS = [
  [-94.128, 81.093, -93.885, 81.093], [23.6, 80.179, 23.811, 80.179], [-20.117, 77.466, -19.881, 77.466],
  [-93.505, 76.841, -92.813, 76.841], [-64.543, 76.185, -64.116, 76.185], [-95.435, 74.776, -95.173, 74.776],
  [-95.625, 72.396, -95.194, 72.396], [-98.06, 71.525, -95.828, 71.525], [-85.49, 71.525, -84.536, 71.525],
  [-114.443, 68.657, -113.431, 68.657], [37.728, 68.657, 39.375, 68.657], [-108.949, 67.609, -108.699, 67.609],
  [-174.25, 66.513, -173.849, 66.513], [70.808, 66.513, 72.357, 66.513], [-76.506, 65.367, -75.938, 65.367],
  [-75.938, 64.168, -73.748, 64.168], [-91.064, 62.915, -90.824, 62.915], [6.706, 62.915, 6.924, 62.915],
  [-64.635, 61.606, -61.875, 61.606], [162.298, 61.606, 162.658, 61.606], [6.001, 60.24, 6.192, 60.24],
  [158.522, 52.483, 160.313, 52.483], [128.112, 38.823, 129.375, 38.823], [28.129, 36.598, 28.84, 36.598],
  [-8.438, 34.307, -6.647, 34.307], [70.313, 19.311, 72.827, 19.311], [118.125, 13.923, 120.62, 13.923],
  [126.374, 8.407, 126.563, 8.407], [95.63, 5.616, 98.438, 5.616], [129.375, 0, 130.088, 0],
  [100.252, -2.811, 101.25, -2.811], [146.474, -5.616, 147.77, -5.616], [16.875, -34.307, 18.403, -34.307],
  [-165.938, 60.319, -165.938, 61.554], [-163.125, 64.505, -163.125, 64.607], [-95.625, 68.84, -95.625, 69.295],
  [-84.375, 65.409, -84.375, 65.998], [-78.75, 58.814, -78.75, 59.115], [-73.125, 67.609, -73.125, 68.227],
  [-70.313, 11.336, -70.313, 13.923], [-70.313, -53.033, -70.313, -52.786], [-67.5, 77.388, -67.5, 77.466],
  [-64.688, 67.007, -64.688, 67.102], [-61.875, 48.922, -61.875, 49.075], [-19.688, 79.193, -19.688, 79.241],
  [-2.813, 43.432, -2.813, 45.089], [22.5, 63.611, 22.5, 64.168], [22.5, -34.307, 22.5, -34.037],
  [25.313, 70.299, 25.313, 70.603], [28.125, 71.077, 28.125, 71.525], [28.125, 40.388, 28.125, 40.98],
  [30.938, 45.089, 30.938, 46.58], [39.375, -7.771, 39.375, -7.413], [98.438, 4.041, 98.438, 5.616],
  [123.75, 9.599, 123.75, 10.195], [126.563, -14.142, 126.563, -13.955], [126.563, -34.307, 126.563, -32.301],
  [129.375, -31.952, 129.375, -31.642], [140.625, 48.922, 140.625, 50.046], [143.438, 40.98, 143.438, 42.472],
  [149.063, -5.496, 149.063, -2.811], [149.063, -9.056, 149.063, -8.407],
];

const PIXEL = 360 / (512 * 2 ** 6); // degrees of longitude at zoom 6
const HALF = 8 * PIXEL; // the ink and the pooled paint beside it
const HALF_AT_SHORE = 2.5 * PIXEL; // only the ink: next to a shore the pooled paint belongs there
const SHORE = 10 * PIXEL;
const GRID = 360 / 2 ** 7;

/** A cut ends either at a shore or, in the open sea, where the lines of the grid cross. */
const endsAtSea = (end) => Math.abs(end / GRID - Math.round(end / GRID)) < 0.001;
const toRow = (lat) => (Math.asinh(Math.tan((lat * Math.PI) / 180)) * 180) / Math.PI;
const toLat = (row) => (Math.atan(Math.sinh((row * Math.PI) / 180)) * 180) / Math.PI;

const strip = ([west, south, east, north]) => {
  const lying = south === north;
  const [from, to, at] = lying ? [west, east, toRow(south)] : [toRow(south), toRow(north), west];
  const reach = Math.min(SHORE, (to - from) / 2);
  // Along the cut: how far, and how wide the strip is there.
  const start = endsAtSea(from) ? [[from - HALF_AT_SHORE, HALF]] : [[from, HALF_AT_SHORE], [from + reach, HALF]];
  const end = endsAtSea(to) ? [[to + HALF_AT_SHORE, HALF]] : [[to - reach, HALF], [to, HALF_AT_SHORE]];
  const along = [...start, ...end];
  const around = [...along.map(([x, half]) => [x, at - half]), ...along.reverse().map(([x, half]) => [x, at + half])];
  const ring = [...around, around[0]].map(([x, y]) => (lying ? [x, toLat(y)] : [y, toLat(x)]));
  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [ring.map((p) => p.map((v) => Math.round(v * 1e4) / 1e4))] },
  };
};

export const seaStrips = () => ({ type: 'FeatureCollection', features: SEA_CUTS.map(strip) });
