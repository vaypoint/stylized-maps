// Every style that leaves this folder has to load, give its credits, and draw India the way India does.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const home = new URL('..', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, home), 'utf8'));
const looks = read('looks.json');
const styles = readdirSync(new URL('styles/', home)).map((f) => [f.replace('.json', ''), read(`styles/${f}`)]);

test('every style is on the shelf, and everything on the shelf has a style', () => {
  assert.deepEqual(styles.map(([id]) => id).sort(), looks.map((l) => l.id).sort());
});

for (const [id, style] of styles) {
  test(`${id}: has its pictures`, () => {
    for (const end of ['.png', '.json', '@2x.png', '@2x.json']) assert.ok(existsSync(new URL(`sprites/${id}${end}`, home)), `sprites/${id}${end}`);
    for (const end of ['previews', 'previews/swatches']) assert.ok(existsSync(new URL(`${end}/${id}.webp`, home)), `${end}/${id}.webp`);
    const drawn = new Set(Object.keys(read(`sprites/${id}.json`)));
    const used = style.layers.flatMap((l) => ['background-pattern', 'fill-pattern', 'line-pattern'].map((k) => l.paint?.[k])).filter((p) => typeof p === 'string');
    for (const name of used) assert.ok(drawn.has(name), `the sheet "${name}" is missing`);
  });

  test(`${id}: thanks everybody`, () => {
    const credit = Object.values(style.sources).map((s) => s.attribution ?? '').join(' ');
    for (const who of ['Vaypoint', 'OpenFreeMap', 'OpenMapTiles', 'OpenStreetMap contributors']) assert.ok(credit.includes(who), who);
  });

  test(`${id}: draws India's official boundaries, and no line in dispute`, () => {
    const far = style.layers.find((l) => l.id === 'borders-far');
    const india = style.layers.find((l) => l.id === 'borders-india');
    const near = style.layers.find((l) => l.id === 'borders');
    assert.equal(far?.source, 'borders');
    assert.equal(india?.source, 'borders');
    assert.equal(near?.minzoom, 5);
    assert.match(JSON.stringify(near.filter), /"disputed"/);
    for (const l of style.layers.filter((x) => x['source-layer'] === 'boundary')) assert.equal(l.id, 'borders', 'borders come from one layer only');
    const names = JSON.stringify(style.layers.find((l) => l.id === 'place-names').filter);
    for (const name of ['Azad Kashmir', 'Gilgit-Baltistan', 'Aksai Chin']) assert.ok(names.includes(name), `${name} has to be left out`);
  });
}

test('Mandala Ink names the artist, and says on what terms', () => {
  const style = read('styles/mandala-ink.json');
  assert.match(JSON.stringify(style.sources), /Mandalas by Pooja J\. Takudage/);
  assert.match(style.metadata.license, /credit to the artist/);
});

test("India's outline holds the whole of Jammu and Kashmir, Ladakh and Arunachal Pradesh", () => {
  const lines = read('data/borders.json').features.filter((f) => f.properties.kind === 'near').flatMap((f) => f.geometry.coordinates.flat());
  assert.ok(Math.max(...lines.map(([, lat]) => lat)) > 36.9, 'the north ends too early');
  assert.ok(lines.some(([lng, lat]) => lng > 79.5 && lng < 80.6 && lat > 34.5 && lat < 36), 'Aksai Chin is outside');
  assert.ok(lines.some(([lng, lat]) => lng > 73 && lng < 75 && lat > 36.4), 'Gilgit is outside');
  assert.ok(lines.some(([lng, lat]) => lng > 96 && lat > 28.8 && lat < 29.6), 'Arunachal Pradesh is outside');
});
