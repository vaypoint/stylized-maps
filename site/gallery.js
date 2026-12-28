// The page itself: pick a swatch, go somewhere, bring it to life, take it home.
import { bringToLife } from '../effects/living-map.js';
import { bloom } from '../effects/mandala.js';
import { codeFor } from './code.js';
import { bestHour, moonWords, paintMoon } from './moon-card.js';
import { mandalaInks } from './mandala-inks.js';
import { savePicture } from './picture.js';

const HOME = new URL('..', import.meta.url).href.replace(/\/$/, '');
const $ = (id) => document.getElementById(id);
const panel = $('panel');
const round = (n, by) => Number(n.toFixed(by));
const EFFECTS = ['water', 'birds', 'weather', 'day', 'moon', 'bloom'];

const looks = await fetch(`${HOME}/looks.json`).then((res) => res.json());
const asked = new URLSearchParams(location.search);
let look = looks.find((l) => l.id === asked.get('style')) ?? looks[0];
let map = null;
let life = null;
let flower = null;
let moved = false; // has the visitor chosen a place? then we stay there when the style changes
let ownFinish = false;
let turn = 0;
let codeKind = 'page';

// ---------- what is chosen
const place = asked.get('at')?.split(',').map(Number);
const placeIsFine = place?.length === 3 && place.every(Number.isFinite) && Math.abs(place[1]) <= 85;
if (placeIsFine) moved = true;
for (const name of asked.get('with')?.split(',') ?? []) if (EFFECTS.includes(name)) panel.elements[name].checked = true;
if (['none', 'matt', 'gloss', 'metal', 'foil'].includes(asked.get('finish'))) [panel.elements.finish.value, ownFinish] = [asked.get('finish'), true];

const chosen = () => Object.fromEntries([...EFFECTS.map((name) => [name, panel.elements[name].checked]), ['finish', panel.elements.finish.value]]);
const whereNow = () => {
  const c = map?.getCenter();
  return c ? [round(c.lng, 4), round(c.lat, 4), round(map.getZoom(), 2)] : look.at;
};
const hour = () => new Date(Date.now() + Number(panel.elements.when.value) * 36e5);

function wishes() {
  const now = chosen();
  const sky = now.day || now.moon;
  return {
    finish: now.finish, water: now.water, day: now.day, moon: now.moon, birds: now.birds,
    weather: now.weather ? 'met.no' : null,
    light: sky ? 'sky' : 'pointer',
    date: sky && Number(panel.elements.when.value) ? hour() : null,
    feathers: look.dark ? look.inks[2] : look.inks[3],
  };
}

// ---------- the swatch book, the wall, the code
function drawBook() {
  $('book').replaceChildren(
    ...looks.map((l) => {
      const b = document.createElement('button');
      const [img, name] = [new Image(84, 84), document.createElement('span')];
      b.type = 'button';
      b.className = 'swatch';
      b.setAttribute('role', 'radio');
      b.dataset.look = l.id;
      img.alt = '';
      img.src = `${HOME}/previews/swatches/${l.id}.webp`;
      name.textContent = l.name;
      b.append(img, name);
      b.addEventListener('click', () => choose(l));
      return b;
    }),
  );
  $('book').addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const next = looks[(looks.indexOf(look) + by + looks.length) % looks.length];
    choose(next);
    $('book').querySelector(`[data-look="${next.id}"]`).focus();
  });
}

function drawWall() {
  $('wall').replaceChildren(
    ...looks.map((l) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      const img = new Image(1200, 750);
      const [h, p, copy] = ['h3', 'p', 'button'].map((t) => document.createElement(t));
      a.href = `?style=${l.id}`;
      img.loading = 'lazy';
      img.src = `${HOME}/previews/${l.id}.webp`;
      img.alt = `Stylized map of ${l.place} in the ${l.name} style: ${l.says.charAt(0).toLowerCase()}${l.says.slice(1)}`;
      h.textContent = l.name;
      p.textContent = `${l.says}.`;
      a.append(img, h);
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        choose(l);
        $('map').scrollIntoView({ block: 'center' });
      });
      copy.type = 'button';
      copy.textContent = 'Copy the address';
      copy.addEventListener('click', () => toClipboard(l.style, copy));
      li.append(a, p, copy);
      return li;
    }),
  );
}

async function toClipboard(text, button) {
  const words = button.dataset.words ?? button.textContent;
  button.dataset.words = words;
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Copied';
  } catch {
    button.textContent = 'Please copy it by hand';
  }
  setTimeout(() => { button.textContent = words; }, 2000);
}

const drawCode = () => { $('code').firstElementChild.textContent = codeFor(codeKind, { look, at: whereNow(), effects: chosen(), km: map ? round(reach(), 0) || 1 : 8 }); };

/** Everything around the map that depends on what is chosen, and the address of this page. */
function settle() {
  const now = chosen();
  $('look-name').textContent = look.name;
  $('look-says').textContent = look.says;
  for (const b of $('book').children) {
    const on = b.dataset.look === look.id;
    b.setAttribute('aria-checked', String(on));
    b.tabIndex = on ? 0 : -1;
  }
  $('hour').hidden = !(now.day || now.moon);
  if (!now.moon) $('moon-card').hidden = true;
  if (!now.weather) $('weather-card').hidden = true;
  drawCode();
  const to = new URLSearchParams({ style: look.id });
  if (moved) to.set('at', whereNow().join());
  const on = EFFECTS.filter((name) => now[name]);
  if (on.length) to.set('with', on.join());
  if (now.finish !== look.finish) to.set('finish', now.finish);
  history.replaceState(null, '', `?${to.toString().replaceAll('%2C', ',')}${location.hash}`);
}

// ---------- what the sky and the weather say
function apart(hours) {
  if (!hours) return 'now';
  const [h, min] = [Math.floor(Math.abs(hours)), (Math.abs(hours) % 1) * 60];
  const long = [h && `${h} h`, min && `${min} min`].filter(Boolean).join(' ');
  return hours > 0 ? `in ${long}` : `${long} ago`;
}

function report({ sky, weather, trouble }) {
  const now = chosen();
  const at = Number(panel.elements.when.value);
  const light = sky.sun.altitude > 0 ? 'the sun is up' : sky.sun.altitude > -8 ? 'twilight' : 'night';
  $('when-says').textContent = `${apart(at)}, ${light} there`;
  if (now.moon) {
    const { name, text } = moonWords(sky.moon);
    const [title, words] = [document.createElement('b'), document.createTextNode(text)];
    title.textContent = name;
    paintMoon($('moon-card').querySelector('canvas'), sky.moon);
    $('moon-card').querySelector('figcaption').replaceChildren(title, words);
    $('moon-card').hidden = false;
  }
  const card = $('weather-card');
  if (!now.weather) return;
  card.hidden = false;
  if (map.getZoom() <= 5) card.textContent = 'Come a little closer to a place to see its weather.';
  else if (trouble) card.textContent = 'The weather service is not answering right now. Please try again in a little while.';
  else if (!weather.credit) card.textContent = 'Asking about the weather there…';
  else {
    const by = document.createElement('a');
    by.href = weather.credit.href;
    by.textContent = weather.credit.text;
    card.replaceChildren(`${weather.words}, ${weather.degrees}°C, wind ${Math.round(weather.wind * 3.6)} km/h. `, by);
  }
}

// ---------- the map
const reach = () => {
  const b = map.getBounds();
  return Math.min(2500, (Math.min(b.getNorth() - b.getSouth(), 60) * 110.6) * 0.36);
};
function plant() {
  flower?.stop();
  flower = null;
  if (!chosen().bloom) return;
  const c = map.getCenter();
  flower = bloom(map, { at: [c.lng, c.lat], km: reach(), colours: mandalaInks(look), drawing: 1 + (turn++ % 5) });
}

function wake() {
  life?.stop();
  life = bringToLife(map, wishes());
  life.listen(report);
  plant();
  $('poster').classList.add('gone');
}

/** The style with its own files taken from here, wherever this page happens to live. */
async function styleOf(l) {
  const res = await fetch(`${HOME}/styles/${l.id}.json`);
  if (!res.ok) throw new Error(`The style answered ${res.status}`);
  return JSON.parse((await res.text()).replaceAll(l.style.replace(/\/styles\/[^/]+$/, ''), HOME));
}

async function choose(next) {
  look = next;
  if (!ownFinish) panel.elements.finish.value = look.finish;
  settle();
  $('book').querySelector(`[data-look="${look.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (!map) return;
  try {
    const style = await styleOf(next);
    if (look !== next) return; // another one was picked in the meantime
    life?.stop();
    flower?.stop();
    [life, flower] = [null, null];
    if (!moved) map.jumpTo({ center: next.at.slice(0, 2), zoom: next.at[2], bearing: 0, pitch: 0 });
    map.setStyle(style, { diff: false });
    map.once('style.load', () => {
      map.setProjection({ type: 'globe' });
      wake();
      settle();
    });
  } catch {
    $('place-note').textContent = 'That style did not arrive. Please check your connection and try again.';
  }
}

async function begin() {
  const at = placeIsFine ? place : look.at;
  map = new maplibregl.Map({
    container: 'map', style: await styleOf(look), center: at.slice(0, 2), zoom: at[2], maxPitch: 70,
    attributionControl: { compact: matchMedia('(max-width: 640px)').matches }, cooperativeGestures: matchMedia('(max-width: 959px)').matches,
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.once('style.load', () => map.setProjection({ type: 'globe' }));
  map.once('load', () => { wake(); settle(); });
  map.on('moveend', (e) => {
    if (e.originalEvent) moved = true;
    settle();
  });
}

// ---------- the note beside the map
panel.addEventListener('change', (e) => {
  const { name, checked } = e.target;
  if (name === 'place') return;
  if (name === 'finish') ownFinish = true;
  if (name === 'moon' && checked && map) {
    // the moon is only worth looking at when it is up, and in the dark
    const c = map.getCenter();
    panel.elements.when.value = bestHour([c.lng, c.lat]);
    panel.elements.day.checked = true;
  }
  if (name === 'bloom' && map) plant();
  life?.set(wishes());
  settle();
});
panel.elements.when.addEventListener('input', () => life?.set(wishes()));

const say = (words) => { $('place-note').textContent = words; };
panel.addEventListener('submit', async (e) => {
  e.preventDefault();
  const q = panel.elements.place.value.trim();
  if (!q || !map) return;
  say('');
  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${new URLSearchParams({ format: 'jsonv2', limit: '1', q })}`);
    if (!res.ok) throw new Error(`The search answered ${res.status}`);
    const [found] = await res.json();
    if (!found) return say('We could not find that one. Perhaps with the name of the country?');
    const [south, north, west, east] = found.boundingbox.map(Number);
    moved = true;
    map.fitBounds([[west, south], [east, north]], { maxZoom: 15, padding: 20, maxDuration: 4000 });
    if (panel.elements.bloom.checked) map.once('moveend', plant);
  } catch {
    say('The place search is not answering right now. You can still move the map yourself.');
  }
});
$('here').addEventListener('click', () => {
  if (!navigator.geolocation) return say('Your browser cannot tell us where you are.');
  say('');
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => { moved = true; map?.flyTo({ center: [coords.longitude, coords.latitude], zoom: 12.5, maxDuration: 4000 }); },
    () => say('We could not see where you are. You can type your city instead.'),
    { timeout: 10e3 },
  );
});
$('world').addEventListener('click', () => {
  moved = true;
  panel.elements.day.checked = true;
  life?.set(wishes());
  map?.flyTo({ center: [78, 18], zoom: innerWidth < 700 ? 1 : 1.9, bearing: 0, pitch: 0, maxDuration: 4000 });
});
$('save').addEventListener('click', async () => {
  if (!map) return;
  $('save-note').textContent = 'Drawing it larger…';
  try {
    await savePicture(map, `stylized-map-${look.id}`, [look.id === 'mandala-ink' || chosen().bloom ? 'Mandalas by Pooja J. Takudage' : '', chosen().weather ? 'Weather: MET Norway' : '']);
    $('save-note').textContent = 'Saved. Please keep the line of credits when you share it.';
  } catch {
    $('save-note').textContent = 'That did not work this time. Please try once more.';
  }
});
$('share').addEventListener('click', (e) => toClipboard(location.href, e.currentTarget));
$('copy').addEventListener('click', (e) => toClipboard($('code').textContent, e.currentTarget));
const tabs = [...document.querySelectorAll('[data-code]')];
const openTab = (tab) => {
  codeKind = tab.dataset.code;
  for (const t of tabs) {
    t.setAttribute('aria-selected', String(t === tab));
    t.tabIndex = t === tab ? 0 : -1;
  }
  drawCode();
};
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => openTab(tab));
  tab.addEventListener('keydown', (e) => {
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    const next = tabs[(i + by + tabs.length) % tabs.length];
    openTab(next);
    next.focus();
  });
});

drawBook();
drawWall();
if (!ownFinish) panel.elements.finish.value = look.finish;
settle();
begin().catch(() => say('The map could not start here. Your browser may be a little old, or the network slow. The styles below are pictures, and those always work.'));
