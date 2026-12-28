// Makes styles/<look>.json and sprites/<look>[@2x].{json,png} from the looks and their painted sheets.
// node source/build.mjs <folder with the sheets> [look ...]      BASE=<where the files will be served from>
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { style } from './kit.mjs';
import { LOOKS } from './looks.mjs';
import { SHELF } from './shelf.mjs';

const sharp = createRequire(process.env.SHARP_FROM || import.meta.url)('sharp');
const [sheets, ...only] = process.argv.slice(2);
const base = process.env.BASE || 'https://cdn.jsdelivr.net/gh/vaypoint-maps/stylized-maps@1';
for (const d of ['styles', 'sprites']) mkdirSync(d, { recursive: true });

/** The land comes first: a busy sea steps back. Its sheet goes a little out of focus and deeper in colour, and still repeats without a seam. */
async function quiet(sheet, { deep, by = 0.4, blur = 1, bright = 1 }) {
  const { width, height } = await sharp(sheet).metadata(), edge = Math.ceil(blur * 4) + 2;
  const wide = await sharp(sheet).extend({ top: edge, bottom: edge, left: edge, right: edge, extendWith: 'repeat' }).png().toBuffer();
  const soft = await sharp(blur >= 0.3 ? await sharp(wide).blur(blur).png().toBuffer() : wide).extract({ left: edge, top: edge, width, height }).png().toBuffer();
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(deep.slice(i, i + 2), 16));
  const dark = await sharp(soft).composite([{ input: { create: { width, height, channels: 4, background: { r, g, b, alpha: by } } } }]).png().toBuffer();
  return bright === 1 ? dark : sharp(dark).modulate({ saturation: bright }).png().toBuffer();
}

async function sprite(id, half, sea) {
  const files = [sheets, 'source/sheets'].flatMap((d) => readdirSync(d).filter((f) => f.startsWith(`${id}.`)).map((f) => join(d, f)));
  const out = {};
  const parts = [];
  let y = 0;
  let wide = 0;
  for (const f of files) {
    const im = sharp(sea && f.endsWith('.sea.png') ? await quiet(f, sea) : f);
    const m = await im.metadata();
    const w = half ? Math.round(m.width / 2) : m.width;
    const h = half ? Math.round(m.height / 2) : m.height;
    parts.push({ input: await im.resize(w, h, { kernel: 'lanczos3' }).png().toBuffer(), left: 0, top: y });
    out[f.split(/[\\/]/).pop().split('.')[1]] = { x: 0, y, width: w, height: h, pixelRatio: half ? 1 : 2 };
    y += h;
    wide = Math.max(wide, w);
  }
  const sheet = await sharp({ create: { width: wide, height: y, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(parts).png().toBuffer();
  const png = await sharp(sheet).png({ palette: true, colours: 96, dither: 0.5, effort: 8, compressionLevel: 9 }).toBuffer();
  const name = `sprites/${id}${half ? '' : '@2x'}`;
  writeFileSync(`${name}.png`, png);
  writeFileSync(`${name}.json`, JSON.stringify(out));
  return Math.round(png.length / 1024);
}
for (const look of LOOKS) {
  if (only.length && !only.includes(look.id)) continue;
  const kb = [await sprite(look.id, true, look.sea), await sprite(look.id, false, look.sea)];
  writeFileSync(`styles/${look.id}.json`, JSON.stringify(style(look, base), null, 1));
  console.log(look.id, kb.join(' / '), 'KB');
}
const shelf = Object.entries(SHELF).map(([id, more]) => {
  const { name, says, finish = 'none' } = LOOKS.find((l) => l.id === id);
  return { id, name, says, finish, ...more, style: `${base}/styles/${id}.json` };
});
if (shelf.length !== LOOKS.length) throw new Error('A look is missing on the shelf (source/shelf.mjs)');
writeFileSync('looks.json', `[\n${shelf.map((l) => `  ${JSON.stringify(l)}`).join(',\n')}\n]\n`);
