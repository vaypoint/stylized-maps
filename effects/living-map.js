// Brings a map to life: a finish that takes the light, water that moves, day and night, the moon, the weather, and birds.
// Works on any map made with MapLibre GL 5. Everything happens in the visitor's browser; there is no server of ours.
//
//   import { bringToLife } from '.../effects/living-map.js';
//   const life = bringToLife(map, { finish: 'metal', water: true, day: true, moon: true, weather: 'met.no', birds: true });
//   life.set({ finish: 'gloss' });   life.stop();
import { flocks } from './birds.js';
import { isMarked, markWater, net, onlyWater, program, putInPlace, tilesOf } from './ground.js';
import { BIRD_FRAGMENT, BIRD_VERTEX, FRAGMENT, ROOMS, VERTEX } from './shaders.js';
import { skyOver } from './sky.js';
import { CALM, weatherAt } from './weather.js';

export { skyOver, weatherAt };
export const FINISHES = ['none', 'metal', 'gloss', 'matt', 'foil'];
const START = {
  finish: 'none',
  water: false,
  day: false,
  lamps: true,
  moon: false,
  weather: null,
  birds: false,
  light: 'pointer',
  date: null,
  feathers: '#20182b',
};
const LIGHT = 'living-light', LAMPS = 'living-lamps', RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const paintOf = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function bringToLife(map, wishes = {}) {
  let on = { ...START, ...wishes };
  let sky = null;
  let weather = { ...CALM };
  let shownWeather = { ...CALM };
  let pointer = [0.35, 0.3];
  let held = [0.35, 0.3];
  let time = 0;
  let last = 0;
  let ended = false;
  let timer = 0;
  let asked = '';
  let trouble = null;
  let flash = 0;
  let begun = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new Set();
  const birds = flocks(typeof wishes.birds === 'object' ? wishes.birds : {});
  const layers = map.getStyle().layers;
  const names = layers.find((l) => l.type === 'symbol')?.id;
  const roads = layers.find((l) => l['source-layer'] === 'transportation');
  const moves = () => !still.matches && (on.water || on.birds || (on.weather && (weather.rain > 0 || weather.snow > 0 || weather.clouds > 0.05 || weather.fog > 0)));

  // ---------- what there is to see, and from where the light comes
  const update = () => {
    const c = map.getCenter();
    const date = on.date ? new Date(on.date) : new Date();
    sky = skyOver([c.lng, c.lat], date);
    const night = on.day ? 1 - step(-8, 2, sky.sun.altitude) : 0;
    if (map.getLayer(LAMPS)) map.setPaintProperty(LAMPS, 'circle-opacity', on.lamps ? 0.85 * night : 0);
    if (on.weather === null || on.weather === false)
      weather = { ...CALM };
    else if (typeof on.weather === 'object')
      weather = { ...CALM, ...on.weather };
    else {
      const at = [c.lng, c.lat];
      const key = at.map((n) => Math.round(n * 5)).join();
      if (key !== asked && map.getZoom() > 5) {
        asked = key;
        weatherAt(at, on.weather).then((w) => {
          if (!ended && asked === key) {
            weather = w;
            trouble = null;
            tell();
          }
        }).catch((err) => {
          if (ended || asked !== key)
            return;
          asked = '';
          trouble = err;
          tell();
        });
      }
    }
    tell();
  };
  const news = () => ({ sky, weather: { ...weather }, trouble: on.weather ? trouble : null });
  const tell = () => {
    listeners.forEach((f) => f(news()));
    map.triggerRepaint();
  };
  const lightNow = () => {
    const day = step(-4, 6, sky.sun.altitude);
    const body = sky.sun.altitude > -4 ? sky.sun : sky.moon;
    const a = (body.azimuth - map.getBearing()) * RAD;
    const high = Math.max(12, body.altitude) * RAD;
    const real = [Math.sin(a) * Math.cos(high), Math.cos(a) * Math.cos(high), Math.max(0.42, Math.sin(high))];
    const hand = [(held[0] - 0.5) * 2.2, (0.5 - held[1]) * 2.2, 0.8];
    const from = Array.isArray(on.light) ? on.light : on.light === 'sky' ? real : hand;
    const warm = on.day ? 1 - step(4, 22, sky.sun.altitude) : 0;
    const sun = [1, 0.96 - 0.16 * warm, 0.88 - 0.4 * warm];
    const moon = [0.5, 0.58, 0.78];
    return { from, colour: on.day ? sun.map((v, i) => moon[i] * 0.55 * (1 - day) + v * day) : [1, 0.97, 0.9] };
  };

  // ---------- the layer
  let gl2 = null, mesh = null, scene = null, big = [0, 0], flying = null, wings = null;
  const lights = new Map();
  const layer = {
    id: LIGHT, type: 'custom', renderingMode: '2d',
    onAdd: (_m, gl) => {
      if (!(gl instanceof WebGL2RenderingContext))
        return;
      gl2 = gl;
      mesh = net(gl);
      scene = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, scene);
      for (const [k, v] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR]
      ])











        gl.texParameteri(gl.TEXTURE_2D, k, v);
    },
    onRemove: (_m, gl) => {
      lights.forEach((l) => l && gl.deleteProgram(l.p));
      lights.clear();
      mesh?.drop();
      if (wings) {
        gl.deleteProgram(wings.light.p);
        gl.deleteVertexArray(wings.vao);
        gl.deleteBuffer(wings.buffer);
      }
      if (scene)
        gl.deleteTexture(scene);
      mesh = scene = wings = gl2 = null;
    },
    render: (gl, { shaderData }) => {
      if (!gl2 || !mesh || !sky) return;
      const { variantName, vertexShaderPrelude, define } = shaderData;
      if (!lights.has(variantName)) {
        try {
          lights.set(variantName, program(gl, `#version 300 es\n${vertexShaderPrelude}\n${define}\n${VERTEX}`, FRAGMENT));
        } catch (err) {
          console.warn('[living map] the map stays as it is:', err);
          lights.set(variantName, null);
        }
      }
      const light = lights.get(variantName);
      if (!light)
        return;
      const { p, u } = light;
      const w = gl.drawingBufferWidth;
      const h = gl.drawingBufferHeight;
      const dpr = w / map.getContainer().clientWidth;
      const zoom = map.getZoom();
      const small = Math.min(w, h);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, scene);
      if (big[0] !== w || big[1] !== h) {
        gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, w, h, 0);
        big = [w, h];
      } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h);
      const { from, colour } = lightNow();
      const s = shownWeather;
      const a = (sky.moon.azimuth - map.getBearing()) * RAD;
      const off = clamp((90 - sky.moon.altitude) / 90) * 0.4 * small;
      const bright = on.moon ? step(-1, 7, sky.moon.altitude) * (on.day ? 0.3 + 0.7 * (1 - step(-8, 0, sky.sun.altitude)) : 1) * (1 - 0.85 * s.clouds * (on.weather ? 1 : 0)) : 0;
      const go = (s.from - map.getBearing()) * RAD;
      gl.useProgram(p);
      gl.bindVertexArray(mesh.vao);
      gl.uniform1i(u('scene'), 0);
      gl.uniform2f(u('size'), w, h);
      gl.uniform1f(u('dpr'), dpr);
      gl.uniform1f(u('time'), time);
      gl.uniform1f(u('near'), zoom);
      gl.uniform1f(u('shown'), begun ? step(0, 0.9, (performance.now() - begun) / 1000) : 1);
      gl.uniform4f(u('finish'), ...['metal', 'gloss', 'matt', 'foil'].map((f) => (on.finish === f ? 1 : 0)));
      gl.uniform3f(u('lamp'), ...from);
      gl.uniform3f(u('lampColour'), ...colour);
      gl.uniform2f(u('sunOver'), sky.sun.overhead.lng * RAD, sky.sun.overhead.lat * RAD);
      gl.uniform1f(u('real'), on.day ? 1 : 0);
      gl.uniform3f(u('moonAt'), w / 2 + Math.sin(a) * off, h / 2 + Math.cos(a) * off, bright > 0 ? 0.105 * small * sky.moon.size : 0);
      gl.uniform4f(u('moon'), sky.moon.lit, sky.moon.leans * RAD, bright, on.day ? sky.moon.lit * Math.max(0, Math.sin(sky.moon.altitude * RAD)) : 0);
      gl.uniform4f(u('sky'), Math.min(1, s.rain / 6), Math.min(1, s.snow / 3), s.clouds, s.fog);
      gl.uniform2f(u('wind'), Math.sin(go) * s.wind, Math.cos(go) * s.wind);
      gl.uniform1f(u('flash'), flash);
      gl.disable(gl.STENCIL_TEST);
      gl.disable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(false);
      const tiles = tilesOf(map);
      const lay = (wet) => {
        gl.uniform1f(u('wet'), wet ? 1 : 0);
        gl.uniform1f(u('swell'), wet && on.water ? 1 : 0);
        onlyWater(gl, wet);
        for (const t of tiles) {
          const { x, y, z } = t;
          gl.uniform2f(u('room'), x % ROOMS, y % ROOMS);
          gl.uniform3f(u('tile'), x, y, 2 ** -z);
          gl.uniform1f(u('part'), clamp(zoom - z));
          putInPlace(gl, u, t);
          mesh.draw();
        }
      };
      lay(false);
      if (isMarked(map)) lay(true);
      onlyWater(gl, false);
      if (on.birds && flying?.length) {
        if (!wings) {
          const l = program(gl, BIRD_VERTEX, BIRD_FRAGMENT);
          const vao = gl.createVertexArray();
          const buffer = gl.createBuffer();
          gl.bindVertexArray(vao);
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          const at = gl.getAttribLocation(l.p, 'spot');
          const ink = gl.getAttribLocation(l.p, 'ink');
          gl.enableVertexAttribArray(at);
          gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 12, 0);
          gl.enableVertexAttribArray(ink);
          gl.vertexAttribPointer(ink, 1, gl.FLOAT, false, 12, 8);
          wings = { light: l, vao, buffer };
        }
        gl.useProgram(wings.light.p);
        gl.bindVertexArray(wings.vao);
        gl.bindBuffer(gl.ARRAY_BUFFER, wings.buffer);
        gl.bufferData(gl.ARRAY_BUFFER, flying, gl.DYNAMIC_DRAW);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        const night = on.day ? 1 - step(-8, 2, sky.sun.altitude) : 0;
        gl.uniform3f(wings.light.u('feathers'), ...paintOf(on.feathers).map((v) => v * (1 - night) + 0.62 * night));
        gl.drawArrays(gl.TRIANGLES, 0, flying.length / 3);
      }
      gl.bindVertexArray(null);
    },
  };

  // ---------- time
  const tick = (now) => {
    if (ended) return;
    const by = Math.min(0.1, (now - last) / 1000), quick = 1 - Math.exp(-by * 3);
    last = now;
    let busy = moves();
    if (busy) time += by;
    for (const k of ['rain', 'snow', 'clouds', 'fog', 'wind', 'from']) {
      const d = weather[k] - shownWeather[k];
      if (Math.abs(d) > 0.004) {
        shownWeather[k] += still.matches ? d : d * quick;
        busy = true;
      } else shownWeather[k] = weather[k];
    }
    held = held.map((v, i) => {
      const d = pointer[i] - v;
      if (Math.abs(d) > 0.002)
        busy = busy || on.finish !== 'none' || on.water;
      return v + d * Math.min(1, by * 7);
    });
    flash = weather.thunder && on.weather && !still.matches ? Math.max(0, flash - by * 5, Math.random() < by * 0.07 ? 0.8 : 0) : 0;
    if (now - begun < 1000)
      busy = true;
    if (on.birds && !still.matches)
      flying = birds.shape(map, time, by);
    if (busy)
      map.triggerRepaint();
    timer = requestAnimationFrame(tick);
  };
  const box = map.getContainer();
  const point = (e) => {
    const r = box.getBoundingClientRect();
    pointer = [clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height)];
  };
  const tip = (e) => {
    if (e.gamma === null)
      return;
    pointer = [clamp(0.5 + e.gamma / 60), clamp(0.5 + (e.beta - 45) / 70)];
  };
  let unmark = () => { };
  const build = () => {
    unmark = markWater(map);
    if (!map.getLayer(LIGHT)) map.addLayer(layer, names);
    if (roads && !map.getLayer(LAMPS))
      map.addLayer({
        id: LAMPS,
        type: 'circle',
        source: roads.source,
        'source-layer': 'transportation',
        minzoom: 8,
        filter: [
          'any',
          ['in', ['get', 'class'], ['literal', ['motorway', 'trunk', 'primary']]],
          ['all', ['>=', ['zoom'], 11], ['==', ['get', 'class'], 'secondary']],
          ['all', ['>=', ['zoom'], 13], ['in', ['get', 'class'], ['literal', ['tertiary', 'minor']]]]
        ],
        paint: {
          'circle-color': '#ffd283',
          'circle-blur': 0.9,
          'circle-opacity': 0,
          'circle-pitch-alignment': 'map',
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 8, 1.1, 12, 2.6, 15, 6.5, 17, 14],
        },
      }, names);
    begun = last = performance.now();
    update();
    timer = requestAnimationFrame(tick);
  };
  const clock = setInterval(update, 60e3);
  map.on('moveend', update);
  box.addEventListener('pointermove', point);
  addEventListener('deviceorientation', tip);
  if (map.isStyleLoaded() || map.style?._loaded) build(); else map.once('style.load', build);
  return {
    /** Change anything while it runs. */
    set: (more) => {
      on = { ...on, ...more };
      if ('weather' in more) asked = '';
      update();
    },
    /** Called with { sky, weather, trouble } now and whenever they change. Returns a way to stop listening. */
    listen: (f) => {
      listeners.add(f);
      if (sky) f(news());
      return () => listeners.delete(f);
    },
    get sky() { return sky; }, get weather() { return { ...weather }; },
    stop: () => {
      ended = true;
      cancelAnimationFrame(timer);
      clearInterval(clock);
      map.off('moveend', update);
      box.removeEventListener('pointermove', point);
      removeEventListener('deviceorientation', tip);
      for (const id of [LAMPS, LIGHT])
        if (map.getLayer(id))
          map.removeLayer(id);
      unmark();
    },
  };
}
