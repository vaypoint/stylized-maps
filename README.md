# Stylized Maps

**Free, open source map styles that look made by hand.** Real streets, real coastlines, for any place on earth. They can
rain when it rains there, and show tonight's moon. No key, no account, no server.

[**Try them on your own city**](https://vaypoint.github.io/stylized-maps/) · made at [Vaypoint](https://vaypoint.com)

![Twelve stylized maps: mandala ink, watercolour, woodblock, linocut and others](previews/wall.jpg)

## Use one

Every style is one address:

```
https://cdn.jsdelivr.net/gh/vaypoint/stylized-maps@1/styles/woodblock.json
```

Give it to [MapLibre GL](https://maplibre.org/maplibre-gl-js/docs/), the free map library:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.css">
<div id="map" style="height: 420px"></div>
<script src="https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.js"></script>
<script>
  const map = new maplibregl.Map({
    container: 'map',
    style: 'https://cdn.jsdelivr.net/gh/vaypoint/stylized-maps@1/styles/woodblock.json',
    center: [139.8, 35.55],
    zoom: 10,
  });
</script>
```

It works the same in React (`react-map-gl/maplibre`) and in Leaflet (with `maplibre-gl-leaflet`). The
[gallery](https://vaypoint.github.io/stylized-maps/) writes the code for you.

## Bring it to life

```js
import { bringToLife } from 'https://cdn.jsdelivr.net/gh/vaypoint/stylized-maps@1/effects/living-map.js';

map.once('load', () => {
  const life = bringToLife(map, { water: true, day: true, moon: true, weather: 'met.no', birds: true, light: 'sky' });
  life.listen(({ sky, weather }) => console.log(sky.moon.name, weather.words));
});
```

![The moon over Tokyo Bay, rain on Mumbai, silver Istanbul, birds over the Cyclades, snow on Hong Kong and fog around Stockholm](previews/effects.jpg)

| Wish | What happens |
| --- | --- |
| `water: true` | The sea moves. Only the water, the land stays still. |
| `day: true` | Day, dusk and night, where the sun really is. After dark the street lamps come on. On the globe you see the edge of the night. |
| `moon: true` | The moon on the map: its real shape, the way it leans, where it stands, and its size that night (it changes by about 14%). |
| `weather: 'met.no'` | The weather there right now: rain, snow, clouds, fog, wind, thunder. From MET Norway, straight to the visitor's browser. `'open-meteo'` works too (not for business). Or give your own: `{ rain: 4, clouds: 0.8, wind: 6, from: 240 }`. |
| `birds: true` | Small flocks with their shadows. |
| `finish` | `'metal'`, `'gloss'`, `'matt'` or `'foil'`. The light follows the pointer, or the way a phone is held. |
| `light: 'sky'` | The light comes from where the sun or the moon is. |
| `date` | Another moment than now. |

`life.set({ finish: 'gloss' })` changes things while it runs, and `life.stop()` gives you the plain map back. It works on
**any** MapLibre style, not only on ours. It holds still for people who asked their device for less movement.

A mandala that opens around a place, on the water and under the land:

```js
import { bloom } from 'https://cdn.jsdelivr.net/gh/vaypoint/stylized-maps@1/effects/mandala.js';

bloom(map, { at: [72.83, 18.94], km: 9, drawing: 1, colours: ['#8A2238', '#C2903F', '#FFF3D8', '#141A3C'] });
```

Only the sky, without a map: `effects/sky.js` tells you where the sun and the moon are, from any place, at any time.

## The styles

<table>
<tr><td width="50%"><img src="previews/daylight.webp" alt="Stylized map of Mumbai, Daylight style"><br><b>Daylight</b> · Turquoise seas, green hills and warm sand, in watercolour and ink<br><code>daylight</code></td><td width="50%"><img src="previews/block-print.webp" alt="Stylized map of Goa, Block Print style"><br><b>Block Print</b> · Indigo cloth from Rajasthan, printed by hand with carved wooden blocks<br><code>block-print</code></td></tr>
<tr><td width="50%"><img src="previews/mandala.webp" alt="Stylized map of Sri Lanka, Mandala style"><br><b>Mandala</b> · Rings of petals, beads and lace, drawn outwards from the middle<br><code>mandala</code></td><td width="50%"><img src="previews/mandala-ink.webp" alt="Stylized map of Mumbai, Mandala Ink style"><br><b>Mandala Ink</b> · Drawn with a pen, one petal at a time, by Pooja J. Takudage, on midnight water<br><code>mandala-ink</code></td></tr>
<tr><td width="50%"><img src="previews/kintsugi.webp" alt="Stylized map of Naoshima, Kintsugi style"><br><b>Kintsugi</b> · A celadon bowl that broke, mended with gold: the roads are the repairs<br><code>kintsugi</code></td><td width="50%"><img src="previews/woodblock.webp" alt="Stylized map of Tokyo Bay, Woodblock style"><br><b>Woodblock</b> · Old Edo: Prussian blue waves, pine green and one vermilion block<br><code>woodblock</code></td></tr>
<tr><td width="50%"><img src="previews/lorry-art.webp" alt="Stylized map of Kochi, Lorry Art style"><br><b>Lorry Art</b> · Hot pink, turquoise and sunflower yellow, from the painted trucks of India's highways<br><code>lorry-art</code></td><td width="50%"><img src="previews/old-copper.webp" alt="Stylized map of Stockholm, Old Copper style"><br><b>Old Copper</b> · A beaten copper sheet, and the green that the sea air makes of it<br><code>old-copper</code></td></tr>
<tr><td width="50%"><img src="previews/cut-paper.webp" alt="Stylized map of The Cyclades, Cut Paper style"><br><b>Cut Paper</b> · Scissors, bright sheets of paper and a little glue<br><code>cut-paper</code></td><td width="50%"><img src="previews/linocut.webp" alt="Stylized map of Hong Kong, Linocut style"><br><b>Linocut</b> · One black block cut by hand, and a small red one for the big roads<br><code>linocut</code></td></tr>
<tr><td width="50%"><img src="previews/running-stitch.webp" alt="Stylized map of Kolkata, Running Stitch style"><br><b>Running Stitch</b> · Kantha: old cloth from Bengal, quilted with rows of thread<br><code>running-stitch</code></td><td width="50%"><img src="previews/bidri.webp" alt="Stylized map of Istanbul, Bidri style"><br><b>Bidri</b> · Silver hammered into blackened metal, the way it is done in Bidar<br><code>bidri</code></td></tr>
<tr><td width="50%"><img src="previews/boiled-sweets.webp" alt="Stylized map of Rio de Janeiro, Boiled Sweets style"><br><b>Boiled Sweets</b> · Poured sugar, clear and very loud<br><code>boiled-sweets</code></td><td width="50%"><img src="previews/soft-clay.webp" alt="Stylized map of Lisbon, Soft Clay style"><br><b>Soft Clay</b> · Matt and quiet: clay pressed flat with the thumb<br><code>soft-clay</code></td></tr>
<tr><td width="50%"><img src="previews/riso.webp" alt="Stylized map of San Francisco, Riso style"><br><b>Riso</b> · Three bright inks from an old printing machine, and they never quite line up<br><code>riso</code></td><td width="50%"><img src="previews/sun-print.webp" alt="Stylized map of Cornwall, Sun Print style"><br><b>Sun Print</b> · Cyanotype: seaweed and ferns laid on blue paper and left in the sun<br><code>sun-print</code></td></tr>
<tr><td width="50%"><img src="previews/night-lights.webp" alt="Stylized map of Dubai, Night Lights style"><br><b>Night Lights</b> · A purple night with golden roads<br><code>night-lights</code></td><td width="50%"><img src="previews/travel-journal.webp" alt="Stylized map of Amalfi Coast, Travel Journal style"><br><b>Travel Journal</b> · Sunset colours on cream paper<br><code>travel-journal</code></td></tr>
<tr><td width="50%"><img src="previews/deep-blue.webp" alt="Stylized map of Sydney, Deep Blue style"><br><b>Deep Blue</b> · Indigo oceans around sunlit land<br><code>deep-blue</code></td><td width="50%"><img src="previews/old-atlas.webp" alt="Stylized map of Zanzibar, Old Atlas style"><br><b>Old Atlas</b> · Aged paper, drawn in brown ink<br><code>old-atlas</code></td></tr>
</table>

All of them, with their addresses, are in [`looks.json`](looks.json). A new one comes every month.

## Borders

India is drawn with its official boundaries, in every style and at every zoom. Where other countries disagree about a line,
we leave it out. If you would like no borders at all, remove the layers `borders-far`, `borders-india` and `borders`.

## Good to know

- **Free, for business too.** The code is [MIT](LICENSE). The styles and their artwork are
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The mandalas are drawn by hand by
  [Pooja J. Takudage](https://www.instagram.com/mandalas_by_poojatakudage): yours to use in maps, always with that name. See
  [LICENSE-ART.md](LICENSE-ART.md).
- **Please keep the credits.** They are inside every style and show by themselves. In print, write them on it:
  *Map style by Vaypoint · © OpenStreetMap contributors · © OpenMapTiles · OpenFreeMap*, and with a hand-drawn mandala
  also *Mandalas by Pooja J. Takudage*.
- **The map tiles come from [OpenFreeMap](https://openfreemap.org)**, which lives on donations. If your site grows on it,
  think of them.
- **Busy site?** MET Norway asks you to put a small cache in between when all your visitors together ask more than 20 times
  a second.
- **Needs** MapLibre GL 5 or newer. The effects need WebGL 2, which every current browser has. Without it, the map is simply
  still.

## Make your own

[CONTRIBUTING.md](CONTRIBUTING.md) shows how a style is put together, from the paint to the pens. Send it to us, and it
goes on the wall with your name.

Everybody we have to thank is in [CREDITS.md](CREDITS.md).
