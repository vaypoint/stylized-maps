// Small flocks that cross the map, with their shadows below them. They belong to the place, not to the screen: move the
// map and they stay where they are. Each bird is drawn from a few triangles, and beats its wings in its own time.
const toWorld = ({ lng, lat }) => [lng / 360 + 0.5, 0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI)];
const toLngLat = ([x, y]) => [(x - 0.5) * 360, (Math.atan(Math.sinh((0.5 - y) * 2 * Math.PI)) * 180) / Math.PI];
const between = (a, b) => a + Math.random() * (b - a);

export function flocks({ many = 2, size = 1 } = {}) {
  let all = [];
  const start = (map, early) => {
    const mid = toWorld(map.getCenter());
    const way = between(0, 6.28);
    const zoom = map.getZoom();
    const box = map.getContainer();
    const px = 1 / (512 * 2 ** zoom);
    const reach = Math.hypot(box.clientWidth, box.clientHeight) * 0.62 * px;
    const aside = between(-0.55, 0.55) * reach;
    const dir = [Math.cos(way), Math.sin(way)];
    const along = early ? between(-0.7, 0.5) * reach : -reach;
    const birds = 5 + Math.floor(Math.random() * 7);
    return {
      zoom, dir, reach, gone: along, wait: early ? 0 : between(2, 9), speed: between(34, 46) * px, from: [mid[0] - dir[1] * aside, mid[1] + dir[0] * aside], px,
      // loosely in a V, never in a row
      birds: Array.from({ length: birds }, (_, i) => {
        const side = i % 2 ? 1 : -1;
        const back = Math.ceil(i / 2);
        return {
          back: back * between(13, 19),
          side: side * back * between(10, 16) + between(-4, 4),
          beat: between(5.4, 7.4),
          at: between(0, 6),
          size: between(0.85, 1.12),
        };
      }),
    };
  };
  /** The triangles of this moment, in clip space: x, y and how dark (1 for a bird, less for its shadow). */
  const shape = (map, time, by) => {
    while (all.length < many) all.push(start(map, true));
    const box = map.getContainer(), w = box.clientWidth, h = box.clientHeight, out = [];
    all = all.map((f) => {
      if (Math.abs(map.getZoom() - f.zoom) > 1.1) return start(map, true);
      if (f.wait > 0) {
        f.wait -= by;
        return f;
      }
      f.gone += f.speed * by;
      return f.gone > f.reach ? start(map, false) : f;
    });
    const put = (x, y, ink) => out.push((x / w) * 2 - 1, 1 - (y / h) * 2, ink);
    for (const f of all) {
      if (f.wait > 0) continue;
      const scale = 2 ** (map.getZoom() - f.zoom);
      for (const b of f.birds) {
        const sway = Math.sin(time * 0.7 + b.at) * 3;
        const along = f.gone - (b.back + sway) * f.px;
        const side = (b.side + Math.cos(time * 0.5 + b.at) * 3) * f.px;
        const spot = toLngLat([f.from[0] + f.dir[0] * along - f.dir[1] * side, f.from[1] + f.dir[1] * along + f.dir[0] * side]);
        const ahead = toLngLat([
          f.from[0] + f.dir[0] * (along + 30 * f.px) - f.dir[1] * side,
          f.from[1] + f.dir[1] * (along + 30 * f.px) + f.dir[0] * side
        ]);
        const p = map.project(spot);
        const q = map.project(ahead);
        if (p.x < -40 || p.y < -40 || p.x > w + 40 || p.y > h + 40)
          continue;
        const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        const u = [(q.x - p.x) / l, (q.y - p.y) / l];
        const s = 8.6 * size * b.size * Math.min(1.25, Math.max(0.7, scale));
        const glide = Math.sin(time * 0.35 + b.at) > 0.55;
        const beat = glide ? 0.35 : Math.sin(time * b.beat + b.at);
        const open = 0.72 + 0.28 * Math.cos(beat * 1.3);
        const sweep = -0.18 - 0.22 * beat;
        const at = (a, c, dx, dy, ink) => put(p.x + (u[0] * a - u[1] * c) * s + dx, p.y + (u[1] * a + u[0] * c) * s + dy, ink);
        const three = (pts, dx, dy, ink) => pts.forEach(([a, c]) => at(a, c, dx, dy, ink));
        const wing = (k) => [
          [0.34, 0.06 * k], [-0.16, 0.08 * k],
          [0.3 + sweep * 0.2, 0.62 * open * k], [-0.16, 0.08 * k],
          [0.3 + sweep * 0.2, 0.62 * open * k],
          [0.02 + sweep * 0.3, 0.6 * open * k],
          [0.3 + sweep * 0.2, 0.62 * open * k],
          [0.02 + sweep * 0.3, 0.6 * open * k],
          [-0.12 + sweep, 1.28 * open * k]
        ];
        const body = [[0.62, 0], [0, 0.11], [0, -0.11], [0, 0.11], [0, -0.11], [-0.62, 0], [-0.3, 0], [-0.78, 0.13], [-0.78, -0.13]];
        for (const [dx, dy, ink] of [[9 * size, 17 * size, 0.42], [0, 0, 1]]) {
          three(wing(1), dx, dy, ink);
          three(wing(-1), dx, dy, ink);
          three(body, dx, dy, ink);
        }
      }
    }
    return new Float32Array(out);
  };
  return { shape };
}
