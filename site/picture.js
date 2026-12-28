// Saves the map as a picture, sharper than it is on the screen, with the credits along the bottom edge.
const CREDIT = 'Map style by Vaypoint  ·  © OpenStreetMap contributors  ·  © OpenMapTiles  ·  OpenFreeMap';
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

/** The drawing has to be read in the same breath as it was made: after that the browser clears it. */
const drawn = (map) =>
  new Promise((done) => {
    map.once('render', () => {
      const from = map.getCanvas();
      const copy = document.createElement('canvas');
      copy.width = from.width;
      copy.height = from.height;
      copy.getContext('2d').drawImage(from, 0, 0);
      done(copy);
    });
    map.triggerRepaint();
  });

export async function savePicture(map, name, extra = []) {
  const before = map.getPixelRatio();
  const box = map.getContainer();
  const sharp = Math.min(3, 4096 / Math.max(box.clientWidth, box.clientHeight));
  let picture;
  try {
    if (sharp > before) map.setPixelRatio(sharp);
    for (let n = 0; n < 20 && !map.areTilesLoaded(); n++) await wait(250);
    await wait(400);
    picture = await drawn(map);
  } finally {
    if (map.getPixelRatio() !== before) map.setPixelRatio(before);
  }

  await document.fonts.ready;
  const edge = Math.round(picture.width * 0.022) + 14;
  const out = document.createElement('canvas');
  out.width = picture.width;
  out.height = picture.height + edge;
  const pen = out.getContext('2d');
  pen.fillStyle = '#fdf3e4';
  pen.fillRect(0, 0, out.width, out.height);
  pen.drawImage(picture, 0, 0);
  pen.fillStyle = '#20004c';
  pen.textBaseline = 'middle';
  const words = [CREDIT, ...extra.filter(Boolean)].join('  ·  ');
  let size = edge * 0.44;
  pen.font = `500 ${size}px Inter, sans-serif`;
  const room = out.width - edge;
  const wide = pen.measureText(words).width;
  if (wide > room) pen.font = `500 ${(size *= room / wide)}px Inter, sans-serif`;
  pen.fillText(words, edge / 2, picture.height + edge / 2);

  const file = await new Promise((done) => out.toBlob(done, 'image/png'));
  if (!file) throw new Error('The picture came out empty');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(file);
  link.download = `${name}.png`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 60e3);
  return { width: out.width, height: out.height };
}
