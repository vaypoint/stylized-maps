// The parts every look is put together from. A look says which sheets of paint, which pens and which inks it uses.
import { seaStrips } from './seaCuts.mjs';

export const DATA = 'world';
export const zoom = (...stops) => ['interpolate', ['linear'], ['zoom'], ...stops];
export const isOneOf = (...kinds) => ['in', ['get', 'class'], ['literal', kinds]];
const NAME = ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ['get', 'name']];
// Salt flats and lakes that are dry most of the year are land, not water.
const WET = ['!=', ['get', 'intermittent'], 1];
export const OCEAN = ['==', ['get', 'class'], 'ocean'];
const INLAND = ['all', ['!=', ['get', 'class'], 'ocean'], ['!=', ['get', 'class'], 'swimming_pool'], WET];
/** The map data has names of its own for parts of India's north. No look writes them, and no look draws borders. */
const LEFT_OUT = [
  '!',
  [
    'in', NAME,
    ['literal', ['Azad Kashmir', 'Azad Jammu and Kashmir', 'Gilgit-Baltistan', 'Gilgit Baltistan', 'Aksai Chin']]
  ]
];
const round = { 'line-cap': 'round', 'line-join': 'round' };
const given = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

/** An area, in a sheet of paint or in one colour. */
export const area = (id, layer, { filter, sheet, color, opacity = 1, minzoom, maxzoom, edge, shift } = {}) => ({
  id, type: 'fill', source: DATA, 'source-layer': layer, ...given({ minzoom, maxzoom, filter }),
  paint: given({
    'fill-pattern': sheet, 'fill-color': sheet ? undefined : color, 'fill-opacity': opacity, 'fill-outline-color': edge,
    'fill-translate': shift, 'fill-translate-anchor': shift && 'viewport',
  }),
});

/** A line. `wide` is a number, or a row of zooms and widths. */
export const pen = (id, layer, { filter, color, sheet, wide = 1, opacity = 1, blur, offset, dash, minzoom, maxzoom, cap = 'round', shift } = {}) => ({
  id, type: 'line', source: DATA, 'source-layer': layer, ...given({ minzoom, maxzoom, filter }), layout: { ...round, 'line-cap': cap },
  paint: given({
    'line-pattern': sheet, 'line-color': sheet ? undefined : color, 'line-width': Array.isArray(wide) ? zoom(...wide) : wide, 'line-opacity': opacity,
    'line-blur': blur, 'line-offset': offset, 'line-dasharray': dash, 'line-translate': shift, 'line-translate-anchor': shift && 'viewport',
  }),
});

/** A line along every shore of the sea. A positive offset puts it over the water. */
export const coast = (id, o) => pen(id, 'water', { filter: OCEAN, ...o });
/**
 * Deeper water right along the coast, so the land stands clear of it. It reaches 8 pixels out and no further: the map data
 * ends that far beyond the edge of each tile, and anything wider would show those edges as faint straight lines.
 */
export const deeper = (id, color, opacity = 0.75) => coast(id, {
  color,
  opacity,
  wide: [0, 1.4, 6, 6, 12, 10],
  blur: zoom(0, 1.2, 6, 4.2, 12, 7),
  offset: zoom(0, 0.6, 6, 2.4, 12, 3.4),
});
export const shores = (id, o) => pen(id, 'water', { filter: INLAND, ...o });

const STREETS = [
  { id: 'lanes', filter: isOneOf('minor', 'service', 'tertiary'), minzoom: 12, wide: [12, 0.8, 15, 4.5, 17, 11] },
  { id: 'roads', filter: isOneOf('primary', 'secondary'), minzoom: 6, wide: [7, 0.5, 11, 2, 15, 8.5] },
  { id: 'motorways', filter: isOneOf('motorway', 'trunk'), minzoom: 5, wide: [5, 0.6, 9, 2.2, 15, 11] },
];
const widths = (w, change) => w.map((v, i) => (i % 2 ? Math.round(change(v) * 100) / 100 : v));

/** Streets, from small to big: `shadow` and `casing` lie under them, `marks` on top. `by` makes one kind thinner. */
export function streets(looks) {
  const all = STREETS.map((s) => ({ ...s, look: looks[s.id] ?? {} })).filter((s) => !s.look.off);
  const own = ({ wide, look }) => widths(wide, (v) => v * (look.by ?? 1));
  return [
    ...all.filter((s) => s.look.shadow).map((s) => pen(`${s.id}-shadow`, 'transportation', { filter: s.filter, minzoom: s.minzoom, wide: own(s), ...s.look.shadow })),
    ...all.filter((s) => s.look.casing).map((s) => {
      const { more = 2, ...rest } = s.look.casing;
      return pen(`${s.id}-casing`, 'transportation', { filter: s.filter, minzoom: s.minzoom, wide: widths(own(s), (v) => v + Math.min(more, v * 0.8 + 0.3)), ...rest });
    }),
    ...all.map((s) => {
      const { by: _by, shadow: _s, casing: _c, marks: _m, ...rest } = s.look;
      return pen(s.id, 'transportation', { filter: s.filter, minzoom: s.minzoom, wide: own(s), ...rest });
    }),
    ...all.filter((s) => s.look.marks).map((s) => {
      const { by = 0.3, ...rest } = s.look.marks;
      return pen(`${s.id}-marks`, 'transportation', { filter: s.filter, minzoom: s.minzoom, wide: widths(own(s), (v) => v * by), ...rest });
    }),
  ];
}
export const rails = (o) => pen('railways', 'transportation', { filter: ['==', ['get', 'class'], 'rail'], minzoom: 9, wide: 1.2, dash: [3, 2.4], opacity: 0.5, cap: 'butt', ...o });

export const greens = (sheet, { wood = 0.9, grass = 0.65, farm = 0.3, park = 0.85 } = {}) => [
  area('meadows', 'landcover', {
    sheet,
    filter: isOneOf('wood', 'grass', 'farmland'),
    opacity: ['match', ['get', 'class'], 'wood', wood, 'grass', grass, farm],
  }),
  area('reserves', 'park', { sheet, opacity: zoom(4, 0.3, 9, 0.6, 13, park) }),
  area('parks', 'landuse', { sheet, filter: isOneOf('park', 'cemetery', 'pitch'), opacity: park }),
];
export const towns = (o) => area('towns', 'landuse', { minzoom: 9, filter: isOneOf('residential', 'suburb', 'neighbourhood'), ...o });
export const rivers = (o) => pen('rivers', 'waterway', { wide: [6, 0.6, 10, 1.6, 14, 4], minzoom: 4, ...o });
export const water = (sheet = 'sea') => area('water', 'water', { sheet, filter: WET });
/**
 * The borders between countries, with India's as India officially recognises it. From far away all of them come from
 * data/borders.json; from close by the street data knows them to a few metres, and only India's north stays ours.
 * Lines in dispute elsewhere are left out: we take no side in them.
 */
export const borders = ({ color, wide = [2, 0.6, 6, 1.4, 12, 2.6], opacity = 0.75, dash = [4, 1.6, 0.8, 1.6] } = {}) => {
  const ink = { color, wide, opacity, dash, cap: 'butt' };
  const ours = (id, kind, rest) => ({ ...pen(id, undefined, { ...ink, filter: ['==', ['get', 'kind'], kind], ...rest }), source: 'borders' });
  const settled = [
    'any',
    ['!=', ['get', 'disputed'], 1],
    ['all', ['==', ['get', 'claimed_by'], 'IN'], ['in', 'China-India', ['to-string', ['get', 'disputed_name']]]]
  ];
  return [
    ours('borders-far', 'far', { maxzoom: 5 }), ours('borders-india', 'near', { minzoom: 5 }),
    pen('borders', 'boundary', { ...ink, minzoom: 5, filter: ['all', ['==', ['get', 'admin_level'], 2], ['!=', ['get', 'maritime'], 1], settled] }),
  ].map(({ 'source-layer': layer, ...l }) => (layer ? { ...l, 'source-layer': layer } : l));
};
/** After the coast has been inked: covers the straight cuts of zoom 6. */
export const strips = (sheet = 'sea') => ({
  id: 'sea-strips',
  type: 'fill',
  source: 'sea-strips',
  minzoom: 5.8,
  maxzoom: 7,
  paint: { 'fill-pattern': sheet, 'fill-antialias': false },
});
export const houses = (o) => area('houses', 'building', { minzoom: 14, ...o });

const SIGHTS = [
  'attraction', 'museum', 'castle', 'monument', 'art_gallery', 'zoo', 'garden', 'park', 'stadium', 'theatre', 'place_of_worship', 'college', 'library'
];
/** The names, as on any map. `ink` with `paper` around it on land, `sea` with `foam` around it on the water; `land`: the countries. */
export function names({ ink, paper, sea, foam, land = ink, rim = 1.8, caps = false, type = {}, big = 1 }) {
  const font = { plain: ['Noto Sans Regular'], bold: ['Noto Sans Bold'], sea: ['Noto Sans Italic'], ...type };
  const at = (...stops) => zoom(...stops.map((v, i) => (i % 2 && typeof v === 'number' ? Math.round(v * big * 10) / 10 : v)));
  const halo = (more = 0) => ({ 'text-color': ink, 'text-halo-color': paper, 'text-halo-blur': 0.4, 'text-halo-width': rim + more });
  const wet = { 'text-color': sea, 'text-halo-color': foam, 'text-halo-width': 1.5, 'text-halo-blur': 0.5 };
  const upper = caps ? { 'text-transform': 'uppercase', 'text-letter-spacing': 0.12 } : {};
  const text = (id, layer, layout, paint, rest = {}) => ({
    id,
    type: 'symbol',
    source: DATA,
    'source-layer': layer,
    ...rest,
    layout: { 'text-field': NAME, 'text-font': font.plain, ...layout },
    paint,
  });
  const street = { 'symbol-placement': 'line', 'text-letter-spacing': 0.03, 'text-max-angle': 32, 'text-padding': 6 };
  const spot = { 'text-max-width': 8, 'text-padding': 9, 'symbol-sort-key': ['get', 'rank'] };
  return [
    text('sight-names', 'poi', { ...spot, 'text-font': font.sea, 'text-size': at(15, 12, 17, 14) }, halo(), { minzoom: 15, filter: ['all', isOneOf(...SIGHTS), ['<=', ['get', 'rank'], 12]] }),
    text('lane-names', 'transportation_name', { ...street, 'text-size': at(14, 11.5, 17, 15), 'symbol-spacing': 240 }, halo(), { minzoom: 13.8, filter: isOneOf('minor', 'service', 'tertiary', 'path') }),
    text('road-names', 'transportation_name', { ...street, 'text-size': at(11, 11, 14, 13, 17, 16.5), 'symbol-spacing': 260 }, halo(), { minzoom: 11, filter: isOneOf('motorway', 'trunk', 'primary', 'secondary') }),
    text('river-names', 'waterway', {
      ...street,
      'text-font': font.sea,
      'text-letter-spacing': 0.14,
      'text-size': at(8, 11.5, 14, 17),
      'symbol-spacing': 360,
    }, wet, { minzoom: 8, filter: isOneOf('river', 'canal') }),
    text('quarter-names', 'place', { ...spot, 'text-size': at(11, 11.5, 15, 14.5), 'text-letter-spacing': 0.06, 'text-max-width': 7 }, halo(), { minzoom: 11.5, filter: ['all', isOneOf('quarter', 'neighbourhood', 'hamlet', 'island', 'islet'), LEFT_OUT] }),
    text('sea-names', 'water_name', { 'text-font': font.sea, 'text-size': at(1, 10, 6, 15), 'text-letter-spacing': 0.18, 'text-max-width': 7 }, wet, { maxzoom: 13, filter: isOneOf('ocean', 'sea', 'bay', 'strait', 'lake') }),
    text('place-names', 'place', {
      ...spot,
      'text-font': ['match', ['get', 'class'], 'city', ['literal', font.bold], ['literal', font.plain]],
      'text-size': zoom(4, ['match', ['get', 'class'], 'city', 12 * big, 9.5 * big], 12, ['match', ['get', 'class'], 'city', 23 * big, 'town', 16 * big, 13 * big]),
      'text-variable-anchor': ['center', 'top', 'bottom', 'left', 'right'],
      'text-radial-offset': 0.4,
      'text-justify': 'auto',
      ...upper,
    }, halo(0.2), { minzoom: 4, filter: ['all', isOneOf('city', 'town', 'village', 'suburb'), LEFT_OUT] }),
    text('country-names', 'place', {
      ...spot,
      'text-font': font.bold,
      'text-size': at(1, 9, 5, 18),
      'text-letter-spacing': 0.14,
      'text-max-width': 6,
      ...(caps ? { 'text-transform': 'uppercase' } : {}),
    }, { ...halo(0.8), 'text-color': land }, { minzoom: 1, maxzoom: 7, filter: ['all', ['==', ['get', 'class'], 'country'], LEFT_OUT] }),
  ];
}

const link = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const CREDIT = [
  link('https://vaypoint.com', 'Map style by Vaypoint'), 'DRAWN',
  link('https://openfreemap.org', 'OpenFreeMap'),
  link('https://www.openmaptiles.org/', '&copy; OpenMapTiles'),
  link('https://www.openstreetmap.org/copyright', '&copy; OpenStreetMap contributors')
].join(' · ');

/** Borders lie under the streets. */
const withBorders = ({ layers, border }) => {
  const at = layers.findIndex((l) => l['source-layer'] === 'transportation');
  return [...layers.slice(0, at), ...borders(border), ...layers.slice(at)];
};

/** The finished style, for any map made with MapLibre GL. `base`: where the sprites live. */
export const style = (look, base) => ({
  version: 8, name: look.name,
  metadata: {
    'vaypoint:id': look.id,
    'vaypoint:about': look.says,
    'vaypoint:finish': look.finish ?? 'none',
    license: look.licence ?? 'CC BY 4.0',
  },
  center: [72.86, 19.04], zoom: 10.6,
  glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf', sprite: `${base}/sprites/${look.id}`,
  sources: {
    [DATA]: {
      type: 'vector',
      url: 'https://tiles.openfreemap.org/planet',
      attribution: CREDIT.replace('DRAWN · ', look.by ? `${link(...look.by)} · ` : ''),
    },
    'sea-strips': { type: 'geojson', data: seaStrips() },
    borders: { type: 'geojson', data: `${base}/data/borders.json`, tolerance: 0.2 },
    ...look.sources?.(base),
  },
  layers: [{ id: 'land', type: 'background', paint: { 'background-pattern': 'land' } }, ...withBorders(look)],
});
