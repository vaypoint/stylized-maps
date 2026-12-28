// The few lines somebody copies, for the style, the place and the effects they chose.
import { mandalaInks } from './mandala-inks.js';

const LIBRARY = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl';

/** Only what differs from a plain map, written the way a person would write it. */
function wishesOf({ finish, water, birds, weather, day, moon }) {
  const parts = [];
  if (finish !== 'none') parts.push(`finish: '${finish}'`);
  if (water) parts.push('water: true');
  if (day) parts.push('day: true');
  if (moon) parts.push('moon: true');
  if (day || moon) parts.push("light: 'sky'");
  if (weather) parts.push("weather: 'met.no'");
  if (birds) parts.push('birds: true');
  return parts.length ? `{ ${parts.join(', ')} }` : '';
}

export function codeFor(kind, { look, at, effects, km }) {
  const base = look.style.replace(/\/styles\/[^/]+$/, '');
  const [lng, lat, zoom] = at;
  const center = `[${lng}, ${lat}]`;
  const wishes = wishesOf(effects);
  const life = `${base}/effects/living-map.js`;
  const flower = `bloom(map, { at: ${center}, km: ${km}, drawing: 1, colours: ${JSON.stringify(mandalaInks(look)).replaceAll('"', "'").replaceAll(',', ', ')} })`;

  if (kind === 'address') return look.style;

  if (kind === 'react') {
    return [
      "import Map from 'react-map-gl/maplibre';",
      "import 'maplibre-gl/dist/maplibre-gl.css';",
      ...(wishes || effects.bloom ? ['', 'const wakeUp = async ({ target: map }) => {'] : []),
      ...(wishes ? [`  const { bringToLife } = await import(/* @vite-ignore */ '${life}');`, `  bringToLife(map, ${wishes});`] : []),
      ...(effects.bloom ? [`  const { bloom } = await import(/* @vite-ignore */ '${base}/effects/mandala.js');`, `  ${flower};`] : []),
      ...(wishes || effects.bloom ? ['};'] : []),
      '',
      'export const MyMap = () => (',
      '  <Map',
      `    initialViewState={{ longitude: ${lng}, latitude: ${lat}, zoom: ${zoom} }}`,
      `    mapStyle="${look.style}"`,
      ...(wishes || effects.bloom ? ['    onLoad={wakeUp}'] : []),
      "    style={{ height: 420 }}",
      '  />',
      ');',
    ].join('\n');
  }

  if (kind === 'leaflet') {
    return [
      '<!-- after Leaflet itself -->',
      `<link rel="stylesheet" href="${LIBRARY}.css">`,
      `<script src="${LIBRARY}.js"></script>`,
      '<script src="https://cdn.jsdelivr.net/npm/@maplibre/maplibre-gl-leaflet@0.1/leaflet-maplibre-gl.js"></script>',
      '<div id="map" style="height: 420px"></div>',
      '<script>',
      `  const map = L.map('map').setView([${lat}, ${lng}], ${Math.round(zoom) + 1});`,
      `  L.maplibreGL({ style: '${look.style}' }).addTo(map);`,
      '</script>',
    ].join('\n');
  }

  return [
    `<link rel="stylesheet" href="${LIBRARY}.css">`,
    '<div id="map" style="height: 420px"></div>',
    `<script src="${LIBRARY}.js"></script>`,
    '<script type="module">',
    ...(wishes ? [`  import { bringToLife } from '${life}';`] : []),
    ...(effects.bloom ? [`  import { bloom } from '${base}/effects/mandala.js';`] : []),
    ...(wishes || effects.bloom ? [''] : []),
    '  const map = new maplibregl.Map({',
    "    container: 'map',",
    `    style: '${look.style}',`,
    `    center: ${center},`,
    `    zoom: ${zoom},`,
    '  });',
    ...(wishes ? [`  map.once('load', () => bringToLife(map, ${wishes}));`] : []),
    ...(effects.bloom ? [`  map.once('load', () => ${flower});`] : []),
    '</script>',
  ].join('\n');
}
