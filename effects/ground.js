// What the effects share: laying something on the map as a sheet of its own, and telling the water from the land.
const MARK = 'living-water-mark';
const GRID = 32;
const EXTENT = 8192; // how MapLibre counts inside one tile
const BEHIND = 1 - 1 / 65536; // right behind every sheet of the map: only what the mark has covered is nearer

export function program(gl, vertex, fragment) {
  const p = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'The effect would not start');
    gl.attachShader(p, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'The effect would not start');
  const known = new Map();
  const u = (name) => {
    if (!known.has(name)) known.set(name, gl.getUniformLocation(p, name));
    return known.get(name);
  };
  return { p, u };
}

/** One tile, as a net that is fine enough for the round earth. */
export function net(gl) {
  const n = GRID + 1;
  const spots = new Int16Array(n * n * 2);
  const order = new Uint16Array(GRID * GRID * 6);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) spots.set([(x * EXTENT) / GRID, (y * EXTENT) / GRID], (y * n + x) * 2);
  let i = 0;
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const a = y * n + x;
      order.set([a, a + n, a + 1, a + 1, a + n, a + n + 1], i);
      i += 6;
    }
  }
  const [vao, corners, indices] = [gl.createVertexArray(), gl.createBuffer(), gl.createBuffer()];
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, corners);
  gl.bufferData(gl.ARRAY_BUFFER, spots, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.SHORT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indices);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return {
    vao,
    draw: () => gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0),
    drop: () => { gl.deleteVertexArray(vao); gl.deleteBuffer(corners); gl.deleteBuffer(indices); },
  };
}

/** Every tile in view, with what MapLibre needs to put it in its place, on the flat map and on the globe. */
export const tilesOf = (map) =>
  map.coveringTiles({ tileSize: 512 }).map((t) => ({ x: t.canonical.x, y: t.canonical.y, z: t.canonical.z, wrap: t.wrap, how: map.transform.getProjectionData({ overscaledTileID: t, applyGlobeMatrix: true }) }));

export function putInPlace(gl, u, { how }) {
  gl.uniformMatrix4fv(u('u_projection_matrix'), false, how.mainMatrix);
  gl.uniformMatrix4fv(u('u_projection_fallback_matrix'), false, how.fallbackMatrix);
  gl.uniform4f(u('u_projection_tile_mercator_coords'), ...how.tileMercatorCoords);
  gl.uniform4f(u('u_projection_clipping_plane'), ...how.clippingPlane);
  gl.uniform1f(u('u_projection_transition'), how.projectionTransition);
}

/** From here on, draw on the water only; or everywhere again. */
export function onlyWater(gl, yes) {
  if (!yes) {
    gl.depthRange(0, 1);
    gl.disable(gl.DEPTH_TEST);
    return;
  }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.GREATER);
  gl.depthRange(BEHIND, BEHIND);
}

const marks = new WeakMap();

/**
 * Marks the water of a map, unseen, below everything else. Returns a way to take the mark off again; it stays for as long
 * as somebody needs it. The mark only works when nothing else on the map is quite solid: a sheet that covers everything
 * would count as water. So the others become a hair thinner while it lasts.
 */
export function markWater(map) {
  const layers = map.getStyle().layers;
  const sea = layers.find((l) => l['source-layer'] === 'water' && l.type === 'fill');
  if (!sea) return () => {};

  if (!map.getLayer(MARK)) {
    const thinned = [];
    for (const l of layers) {
      const k = `${l.type}-opacity`;
      if (!['background', 'fill'].includes(l.type) || (l.paint?.[k] ?? 1) !== 1) continue;
      thinned.push([l.id, k, l.paint?.[k]]);
      map.setPaintProperty(l.id, k, 0.998);
    }
    const ground = layers.find((l) => l.type !== 'background')?.id;
    const mark = { id: MARK, type: 'fill', source: sea.source, 'source-layer': 'water', paint: { 'fill-color': '#ffffff', 'fill-opacity': 1, 'fill-antialias': false } };
    map.addLayer(sea.filter ? { ...mark, filter: sea.filter } : mark, ground);
    marks.set(map, { users: 0, thinned });
  }

  const mine = marks.get(map);
  if (!mine) return () => {};
  mine.users += 1;
  let done = false;
  return () => {
    if (done) return;
    done = true;
    mine.users -= 1;
    if (mine.users > 0 || marks.get(map) !== mine) return;
    marks.delete(map);
    if (map.getLayer(MARK)) map.removeLayer(MARK);
    for (const [id, k, v] of mine.thinned) if (map.getLayer(id)) map.setPaintProperty(id, k, v);
  };
}
export const isMarked = (map) => Boolean(map.getLayer(MARK));
