// Makes data/borders.json: the borders between countries, with India's as India officially recognises it.
// From Natural Earth (public domain), in its version for India: github.com/nvkelso/natural-earth-vector,
// geojson/ne_10m_admin_0_countries_ind.geojson. Never use the default version.
// node source/tools/borders.mjs <that file>
import { readFileSync, writeFileSync } from 'node:fs';

const FAR = 0.02, CLOSE = 0.0015; // degrees a line may wander when it is made simpler
const key = ([x, y]) => `${x.toFixed(5)},${y.toFixed(5)}`;
const sides = new Map();
for (const { properties: p, geometry: g } of JSON.parse(readFileSync(process.argv[2], 'utf8')).features) {
  const who = p.ADM0_A3;
  for (const ring of (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).flat()) for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    const [ka, kb] = [key(a), key(b)];
    if (ka === kb)
      continue;
    const k = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
    (sides.get(k) ?? sides.set(k, { a, b, who: new Set() }).get(k)).who.add(who);
  }
}
// a side that two countries share is a border; sides of the same two are joined end to end
const pairs = new Map();
for (const s of sides.values())
  if (s.who.size === 2) {
    const k = [...s.who].sort().join();
    (pairs.get(k) ?? pairs.set(k, []).get(k)).push([s.a, s.b]);
  }
function joined(parts) {
  const at = new Map();
  parts.forEach((p, i) => p.forEach((q) => {
    const k = key(q);
    (at.get(k) ?? at.set(k, []).get(k)).push(i);
  }));
  const used = new Set();
  const lines = [];
  const walk = (line) => {
    for (; ;) {
      const k = key(line[line.length - 1]);
      const i = at.get(k).find((n) => !used.has(n));
      if (i === undefined)
        return line;
      used.add(i);
      const [a, b] = parts[i];
      line.push(key(a) === k ? b : a);
    }
  };
  const ends = parts.map((_, i) => i).sort((a, b) => Math.min(...parts[a].map((q) => at.get(key(q)).length)) - Math.min(...parts[b].map((q) => at.get(key(q)).length)));
  for (const i of ends) {
    if (used.has(i))
      continue;
    used.add(i);
    const [a, b] = parts[i];
    const line = at.get(key(a)).length === 1 ? [a, b] : [b, a];
    walk(line);
    line.reverse();
    walk(line);
    lines.push(line);
  }
  return lines;
}
function simpler(line, loose) {
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const work = [[0, line.length - 1]];
  while (work.length) {
    const [a, b] = work.pop();
    const [x, y] = line[a];
    const dx = line[b][0] - x;
    const dy = line[b][1] - y;
    const long = Math.hypot(dx, dy);
    let far = 0;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const d = long ? Math.abs((line[i][0] - x) * dy - (line[i][1] - y) * dx) / long : Math.hypot(line[i][0] - x, line[i][1] - y);
      if (d > far) {
        far = d;
        at = i;
      }
    }
    if (far > loose) {
      keep[at] = 1;
      work.push([a, at], [at, b]);
    }
  }
  return line.filter((_, i) => keep[i]);
}
const out = [];
const add = (kind, lines, loose, n) => lines.length && out.push({
  type: 'Feature',
  properties: { kind },
  geometry: { type: 'MultiLineString', coordinates: lines.map((l) => simpler(l, loose).map((p) => p.map((v) => +v.toFixed(n)))) },
});
for (const [who, parts] of pairs) {
  const lines = joined(parts);
  add('far', lines, FAR, 3);
  if (!who.includes('IND')) continue;
  // From close by the street data knows the borders to a few metres, all but those of India's north. These are drawn from here.
  const north = ([x, y]) => (who === 'IND,PAK' ? y > 32.28 : who === 'CHN,IND' ? (x < 81 && y > 32.22) || x > 90 : false);
  const near = lines.flatMap((l) => {
    const runs = [[]];
    for (const p of l) {
      if (north(p))
        runs[runs.length - 1].push(p);
      else if (runs[runs.length - 1].length)
        runs.push([]);
    }
    return runs.filter((r) => r.length > 1);
  });
  add('near', near, CLOSE, 4);
  console.log(who, lines.length, near.map((r) => `${r.length}: ${r[0].map((v) => v.toFixed(2))} to ${r[r.length - 1].map((v) => v.toFixed(2))}`).join('; '));
}
const text = JSON.stringify({ type: 'FeatureCollection', features: out });
writeFileSync('data/borders.json', text);
console.log(pairs.size, 'borders,', Math.round(text.length / 1024), 'KB');
