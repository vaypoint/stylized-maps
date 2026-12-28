// A great mandala that opens around a place and turns slowly with it: rings of petals, beads and lace, in the colours you
// give it. It lies on the ground, so it grows and shrinks with the map.
//
//   import { bloom } from '.../effects/mandala.js';
//   const flower = bloom(map, { at: [72.83, 18.94], km: 9 });   flower.stop();
import { isMarked, markWater, net, onlyWater, program, putInPlace, tilesOf } from './ground.js';

const TAU = Math.PI * 2, COLOURS = ['#C22F57', '#F2A33A', '#FBF1DC', '#0E3B4B'];
const spot = (r, a) => [r * Math.cos(a), r * Math.sin(a)];

/** Draws it on a canvas. `seed`: every number gives another mandala. */
export function drawMandala(size, { colours = COLOURS, seed = 1 } = {}) {
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  c.width = c.height = size;
  const [a, b, light, pen] = colours;
  const R = size / 2 - 6;
  let n = seed * 9301 + 49297;
  const dice = (from, to) => {
    n = (n * 9301 + 49297) % 233280;
    return from + (n / 233280) * (to - from);
  };
  g.translate(size / 2, size / 2);
  g.lineJoin = 'round';
  g.strokeStyle = pen;
  const petals = (many, r0, r1, fill, { turn = 0, full = 0.96, wide = 0.0045, belly = 0.4 } = {}) => {
    for (let k = 0; k < many; k++) {
      const m = turn + (k * TAU) / many;
      const h = (full * TAU) / many / 2;
      const p = r0 + (r1 - r0) * belly;
      const q = r0 + (r1 - r0) * 0.8;
      g.beginPath();
      g.moveTo(...spot(r0 * R, m));
      g.bezierCurveTo(...spot(p * R, m - h * 1.7), ...spot(q * R, m - h * 0.62), ...spot(r1 * R, m));
      g.bezierCurveTo(...spot(q * R, m + h * 0.62), ...spot(p * R, m + h * 1.7), ...spot(r0 * R, m));
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      g.lineWidth = wide * R;
      g.stroke();
    }
  };
  const ring = (r, wide = 0.006) => {
    g.beginPath();
    g.arc(0, 0, r * R, 0, TAU);
    g.lineWidth = wide * R;
    g.stroke();
  };
  const beads = (many, r, size_, fill, turn = 0) => {
    for (let k = 0; k < many; k++) {
      const [x, y] = spot(r * R, turn + (k * TAU) / many);
      g.beginPath();
      g.arc(x, y, size_ * R, 0, TAU);
      g.fillStyle = fill;
      g.fill();
    }
  };
  const lace = (many, r, high) => {
    for (let k = 0; k < many; k++) {
      const m = (k * TAU) / many;
      const h = TAU / many / 2;
      g.beginPath();
      g.moveTo(...spot(r * R, m - h));
      g.quadraticCurveTo(...spot((r + high * 2) * R, m), ...spot(r * R, m + h));
      g.lineWidth = 0.005 * R;
      g.stroke();
    }
  };
  const count = [12, 16, 20][Math.floor(dice(0, 3))], twist = TAU / count / 2;
  petals(count * 2, 0.8, 0.95, b, { wide: 0.005 });
  beads(count * 4, 0.975, 0.009, a);
  lace(count * 4, 0.79, 0.025);
  ring(0.79);
  beads(count * 4, 0.765, 0.008, light);
  ring(0.74);
  petals(count, 0.47, 0.73, a, { belly: 0.5 });
  petals(count, 0.5, 0.67, light, { full: 0.52 });
  petals(count, 0.47, 0.6, b, { turn: twist, full: 0.5 });
  ring(0.47, 0.008);
  beads(count * 3, 0.435, 0.013, b);
  ring(0.4, 0.008);
  petals(count * 2, 0.2, 0.39, light, { wide: 0.005 });
  petals(count, 0.2, 0.31, a, { turn: twist / 2 });
  ring(0.2, 0.008);
  petals(count, 0.04, 0.19, b, { full: 0.9 });
  petals(count, 0.05, 0.14, light, { full: 0.5, wide: 0.004 });
  beads(1, 0, 0.034, a);
  return c;
}

const VERTEX = `
in vec2 spot; uniform vec2 from; uniform float by; uniform vec2 turn; out vec2 at;
void main() { vec2 p = from + spot * by; at = vec2(p.x * turn.x - p.y * turn.y, p.x * turn.y + p.y * turn.x); gl_Position = projectTile(spot); }`;
const FRAGMENT = `#version 300 es
precision highp float;
in vec2 at; out vec4 paint; uniform sampler2D flower; uniform float strength; uniform vec4 ink;
void main() {
  if (dot(at, at) > 1.0) discard;
  vec4 c = texture(flower, at * 0.5 + 0.5);
  paint = mix(c, vec4(ink.rgb * c.a, c.a), ink.a) * strength; // a pen drawing takes the ink it is given
}`;
// Whoever sees one of the drawings also reads who drew it: this puts the name into the credits of any map.
const ARTIST = '<a href="https://www.instagram.com/mandalas_by_poojatakudage" target="_blank" rel="noopener">Mandalas by Pooja J. Takudage</a>';
function thank(map, id) {
  if (map.getSource(id)) return;
  map.addSource(id, { type: 'geojson', data: { type: 'FeatureCollection', features: [] }, attribution: ARTIST });
  map.addLayer({ id, type: 'circle', source: id });
}

const mercator = ([lng, lat]) => [lng / 360 + 0.5, 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / TAU];

/**
 * It floats on the water, under the coasts, the streets and the names, and is only just pressed into the land, so the land
 * stays easy to read. `water` and `land` say how strong it is on each, from 0 to 1.
 *
 * `drawing`: 1 to 5 for a mandala drawn by hand by Pooja J. Takudage, or the address of a picture of your own (ink on
 * nothing). A drawing by Pooja puts the artist's name into the credits of the map: please leave it there.
 * It is put down in `colours[2]` on the water and in `colours[3]` on the land. Without it, one is worked out here.
 */
export function bloom(map, { at, km = 8, colours = COLOURS, seed, drawing, water = drawing ? 0.58 : 0.55, land = drawing ? 0.15 : 0.1, turns = true, id = 'mandala' } = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const middle = mercator(at);
  const radius = km / (40075 * Math.cos((at[1] * Math.PI) / 180));
  const layers = map.getStyle().layers;
  const sea = layers.findLastIndex((l) => l['source-layer'] === 'water' && l.type === 'fill');
  const above = layers[sea + 1]?.id ?? layers.find((l) => l.type === 'symbol')?.id;
  const unmark = markWater(map);
  let start = performance.now();
  const lights = new Map();
  let [mesh, flower, last, ended] = [null, null, 0, false];
  let picture = null;
  if (drawing) {
    fetchDrawing(typeof drawing === 'number' ? new URL(`../art/pooja-takudage/mandala-${drawing}.png`, import.meta.url) : drawing)
      .then((d) => {
        picture = d;
        start = performance.now();
        map.triggerRepaint();
      })
      .catch((err) => console.warn('[mandala] the drawing did not arrive:', err));
  } else picture = drawMandala(1400, { colours, seed });
  const opened = () => (still.matches ? 1 : 1 - (1 - Math.min(1, (performance.now() - start) / 1800)) ** 4);

  const layer = {
    id, type: 'custom', renderingMode: '2d',
    onAdd: (_map, gl) => { mesh = net(gl); },
    onRemove: (_map, gl) => {
      lights.forEach((l) => l && gl.deleteProgram(l.p));
      lights.clear();
      mesh?.drop();
      if (flower) gl.deleteTexture(flower);
      [mesh, flower] = [null, null];
    },
    render: (gl, { shaderData: { variantName, vertexShaderPrelude, define } }) => {
      if (!mesh || !picture) return;
      if (!lights.has(variantName)) {
        try {
          lights.set(variantName, program(gl, `#version 300 es\n${vertexShaderPrelude}\n${define}\n${VERTEX}`, FRAGMENT));
        } catch (err) {
          console.warn('[mandala] the map stays as it is:', err);
          lights.set(variantName, null);
        }
      }
      const light = lights.get(variantName);
      if (!light) return;
      gl.activeTexture(gl.TEXTURE0);
      if (flower) gl.bindTexture(gl.TEXTURE_2D, flower);
      else flower = upload(gl, picture);

      const open = opened();
      const angle = (turns && !still.matches ? ((performance.now() - start) / 1000) * 0.02 : 0) - (1 - open) * 1.2;
      const wide = radius * Math.max(0.02, open);
      const { p, u } = light;
      gl.useProgram(p);
      gl.bindVertexArray(mesh.vao);
      gl.uniform1i(u('flower'), 0);
      gl.uniform2f(u('turn'), Math.cos(angle), Math.sin(angle));
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      // only the tiles it touches
      const tiles = tilesOf(map).filter(({ x, y, z, wrap }) => {
        const [left, top, side] = [x / 2 ** z + wrap, y / 2 ** z, 1 / 2 ** z];
        return left < middle[0] + wide && left + side > middle[0] - wide && top < middle[1] + wide && top + side > middle[1] - wide;
      });
      const lay = (strength, ink) => {
        gl.uniform1f(u('strength'), strength);
        gl.uniform4f(u('ink'), ...[1, 3, 5].map((i) => parseInt(ink.slice(i, i + 2), 16) / 255), drawing ? 1 : 0);
        for (const t of tiles) {
          gl.uniform2f(u('from'), (t.x / 2 ** t.z + t.wrap - middle[0]) / wide, (t.y / 2 ** t.z - middle[1]) / wide);
          gl.uniform1f(u('by'), 1 / (8192 * 2 ** t.z * wide));
          putInPlace(gl, u, t);
          mesh.draw();
        }
      };
      onlyWater(gl, false);
      lay(land, colours[3]);
      if (isMarked(map)) {
        onlyWater(gl, true);
        lay((water - land) / (1 - land), colours[2]);
        onlyWater(gl, false);
      }
      gl.bindVertexArray(null);
    },
  };
  map.addLayer(layer, above);
  const credit = `${id}-artist`;
  if (typeof drawing === 'number') thank(map, credit);

  const tick = (now) => {
    if (ended) return;
    const moves = !still.matches && (turns || opened() < 1);
    if (moves && now - last > 40) {
      last = now;
      map.triggerRepaint();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  return {
    stop: () => {
      ended = true;
      if (map.getLayer(id)) map.removeLayer(id);
      if (map.getLayer(credit)) map.removeLayer(credit);
      if (map.getSource(credit)) map.removeSource(credit);
      unmark();
    },
  };
}

async function fetchDrawing(from) {
  const res = await fetch(from);
  if (!res.ok) throw new Error(`The drawing answered ${res.status}`);
  return createImageBitmap(await res.blob(), { premultiplyAlpha: 'none' });
}

function upload(gl, picture) {
  const texture = gl.createTexture();
  const before = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, before);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}
