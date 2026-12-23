// The light. The finished map is taken as a picture and laid down again, this time as a thing: metal, sugar, clay, wet paper.
export const ROOMS = 8; // patterns come back after this many tiles

export const VERTEX = `
in vec2 spot; uniform vec2 room; uniform vec3 tile; out vec2 at; out vec2 world;
void main() { vec2 f = spot / 8192.0; at = room + f; world = (tile.xy + f) * tile.z; gl_Position = projectTile(spot); }`;

export const FRAGMENT = `#version 300 es
precision highp float; precision highp int;
in vec2 at; in vec2 world; out vec4 paint;
uniform sampler2D scene; uniform vec2 size; uniform float dpr; uniform float time; uniform float part; uniform float near; uniform float wet;
uniform float swell; uniform vec4 finish; uniform vec3 lamp; uniform vec3 lampColour; uniform vec2 sunOver; uniform float real; uniform float shown;
uniform vec3 moonAt; uniform vec4 moon; uniform vec4 sky; uniform vec2 wind; uniform float flash;

float dice(ivec2 c, int n) {
  uint h = uint(c.x) * 1597334677u ^ uint(c.y) * 3812015801u ^ uint(n) * 2798796415u; h ^= h >> 15; h *= 2246822519u; h ^= h >> 13; h *= 3266489917u; h ^= h >> 16;
  return float(h & 65535u) / 65535.0;
}
// Soft noise on a grid of n cells a tile, that closes on itself after ${ROOMS} tiles.
float cloud(vec2 p, float n) {
  p *= n; vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0); float all = n * ${ROOMS}.0;
  ivec2 a = ivec2(mod(i, all)), b = ivec2(mod(i + 1.0, all));
  return mix(mix(dice(a, 1), dice(ivec2(b.x, a.y), 1), f.x), mix(dice(ivec2(a.x, b.y), 1), dice(b, 1), f.x), f.y);
}
float clouds(vec2 p, float n) { return cloud(p, n) * 0.52 + cloud(p + 0.37, n * 2.0) * 0.27 + cloud(p + 0.71, n * 4.0) * 0.14 + cloud(p + 0.13, n * 8.0) * 0.07; }
// The same pattern at every zoom: the next, finer one takes over halfway.
float both(vec2 p, float n, float next) { return mix(cloud(p, n), cloud(p * 2.0, n), next); }
vec3 look(vec2 px) { return texture(scene, clamp(px / size, 0.0, 1.0)).rgb; }
float grey(vec3 c) { return dot(c, vec3(0.3, 0.59, 0.11)); }
vec3 rainbow(float t) { return 0.5 + 0.5 * cos(6.2832 * (t + vec3(0.0, 0.33, 0.67))); }

// How the sea leans here just now.
vec2 lean(vec2 p, float next) {
  float t = time * 0.05; vec2 e = vec2(0.02, 0.0); vec2 a = p + vec2(t, t * 0.6), b = p + vec2(0.4 - t * 0.8, 0.7 + t);
  float n = 7.0, h = both(a, n, next) + both(b, n, next); return vec2(both(a + e, n, next) + both(b + e, n, next) - h, both(a + e.yx, n, next) + both(b + e.yx, n, next) - h);
}
// Rings where drops fall on water.
float rings(vec2 px, float much) {
  float all = 0.0;
  for (int k = 0; k < 2; k++) {
    float cell = (k == 0 ? 46.0 : 31.0) * dpr; vec2 g = px / cell + float(k) * 0.5; ivec2 id = ivec2(floor(g)); float turn = time * (0.9 + 0.5 * dice(id, 3)) + dice(id, 4); ivec2 now = id + ivec2(0, int(floor(turn)) * 7);
    if (dice(now, 5) > much) continue;
    float life = fract(turn), r = length(fract(g) - 0.3 - 0.4 * vec2(dice(now, 6), dice(now, 7))) * cell / dpr; all += smoothstep(1.6, 0.2, abs(r - life * 13.0)) * (1.0 - life);
  }
  return all;
}
float streaks(vec2 px, float much, float slant) {
  float all = 0.0;
  for (int k = 0; k < 3; k++) {
    float f = 1.0 + float(k) * 0.55; vec2 p = px / dpr; p.x += p.y * slant; p *= f; vec2 cell = vec2(15.0, 190.0); float col = floor(p.x / cell.x); p.y += time * (900.0 + 260.0 * dice(ivec2(int(col), k), 1)) + dice(ivec2(int(col), k), 2) * 400.0;
    ivec2 id = ivec2(int(col), int(floor(p.y / cell.y)) + k * 977); if (dice(id, 3) > much) continue; vec2 q = fract(p / cell);
    all += smoothstep(0.055 * f, 0.0, abs(q.x - 0.5)) * smoothstep(0.0, 0.08, q.y) * smoothstep(0.42, 0.1, q.y) * (0.75 / f);
  }
  return all;
}
float flakes(vec2 px, float much) {
  float all = 0.0;
  for (int k = 0; k < 4; k++) {
    float f = 0.7 + float(k) * 0.4; vec2 p = px / dpr * f; p.y += time * (34.0 + 13.0 * float(k)); p.x += sin(time * 0.6 + p.y * 0.012 + float(k)) * 16.0 - wind.x * time * 5.0; vec2 g = p / 44.0; ivec2 id = ivec2(floor(g)) + k * 131;
    if (dice(id, 3) > much) continue; vec2 c = 0.25 + 0.5 * vec2(dice(id, 4), dice(id, 5)); all += smoothstep(0.075, 0.02, length(fract(g) - c)) * (0.95 / f);
  }
  return min(all, 1.0);
}
void main() {
  vec2 px = gl_FragCoord.xy, mid = (px - 0.5 * size) / min(size.x, size.y); float next = smoothstep(0.3, 0.8, part);
  vec2 roll = vec2(0.0);
  if (wet > 0.5) { roll = lean(at, next); px += roll * swell * 17.0 * dpr; }
  vec3 c = look(px), was = c; float e = 1.2 * dpr;

  // what is light on the map stands a little higher than what is dark: that is all the light needs to know
  vec2 slope = vec2(grey(look(px + vec2(e, 0.0))) - grey(look(px - vec2(e, 0.0))), grey(look(px + vec2(0.0, e))) - grey(look(px - vec2(0.0, e))));
  float rain = sky.x, snow = sky.y, cover = sky.z, fog = sky.w, wetness = clamp(rain * 2.0, 0.0, 1.0);
  vec4 f = finish; f.y = max(f.y, wetness * 0.75);
  if (f.x + f.y + f.z + f.w > 0.0) {
    vec3 n = normalize(vec3(-slope * (1.7 * f.x + 1.5 * f.y + 1.6 * f.z + 1.2 * f.w) - roll * wet * (0.6 + swell), 1.0)), l = normalize(lamp), v = normalize(vec3(-mid * 0.95, 1.6)), r = reflect(-v, n);
    float shine = max(dot(r, l), 0.0), face = dot(n, l) - l.z;
    // metal keeps its colour in the light it throws back: a bright room with two long windows
    float bend = dot(r.xy, normalize(l.xy + 0.001)), windows = exp(-pow((bend - 0.42) * 4.2, 2.0)) + 0.55 * exp(-pow((bend + 0.38) * 6.0, 2.0)); vec3 metal = c * (0.62 + 0.8 * windows + face * 1.0) + (c * 0.55 + 0.05) * windows * 0.16 + (c * 0.6 + 0.4) * pow(shine, 22.0) * 0.5 * lampColour;
    // sugar and glaze: the colour stays, and a clear skin lies over it
    vec2 q = r.xy - l.xy * 0.62; float pane = smoothstep(0.2, 0.16, abs(q.x + q.y * 0.18)) * smoothstep(0.15, 0.11, abs(q.y)) * smoothstep(0.012, 0.022, abs(q.x + q.y * 0.18)); vec3 gloss = c * (1.0 + face * 0.75) + lampColour * (pane * 0.3 + pow(shine, 110.0) * 0.85 + 0.16 * pow(1.0 - max(dot(n, v), 0.0), 2.0));
    // clay takes the light in: soft shadows, no shine at all, and a grain
    vec3 clay = (c * 0.93 + 0.035) * (1.0 + face * 1.9) + (dice(ivec2(gl_FragCoord.xy), 9) - 0.5) * 0.028;
    // foil: the colour turns with the light
    vec3 foil = mix(c, rainbow(bend * 1.1 + cloud(at, 3.0) * 0.5 + grey(c) * 0.4) * (0.35 + 0.8 * grey(c)), 0.5) * (0.88 + 0.5 * windows) + pow(shine, 30.0) * 0.4;
    c = mix(c, metal, f.x); c = mix(c, gloss, f.y); c = mix(c, clay, f.z); c = mix(c, foil, f.w);
  }
  c *= 1.0 - wetness * 0.13;

  // clouds pass over, and their shadows with them
  if (cover > 0.05) {
    vec2 go = vec2(-wind.x, wind.y) * time * 0.0016; float shade = smoothstep(0.62 - cover * 0.3, 0.86 - cover * 0.2, mix(clouds(at + go, 1.0), clouds((at + go) * 2.0, 1.0), next)); c *= 1.0 - shade * 0.27 * (0.4 + 0.6 * cover);
    float white = smoothstep(0.64 - cover * 0.26, 0.92 - cover * 0.2, mix(clouds(at + go + 0.045, 1.0), clouds((at + go + 0.045) * 2.0, 1.0), next)); c = mix(c, vec3(0.99, 0.985, 0.97) - white * 0.07, white * 0.5 * (1.0 - smoothstep(6.5, 11.0, near)));
  }
  if (snow > 0.0 && wet < 0.5) { float lies = smoothstep(0.75 - snow * 0.62, 0.92 - snow * 0.45, mix(clouds(at, 6.0), clouds(at * 2.0, 6.0), next) * 0.7 + grey(was) * 0.3); c = mix(c, vec3(0.95, 0.97, 1.0) * (0.93 + slope.x * 0.4 - slope.y * 0.4), lies * 0.88); }
  if (rain > 0.0 && wet > 0.5) c += rings(px, clamp(0.25 + rain, 0.0, 0.95)) * 0.2;

  // day, evening and night, each where it really is
  float lit = 1.0;
  if (real > 0.0) {
    float lng = world.x * 6.28318 - 3.14159, lat = atan(sinh(3.14159 - world.y * 6.28318)), up = sin(lat) * sin(sunOver.y) + cos(lat) * cos(sunOver.y) * cos(lng - sunOver.x);
    lit = smoothstep(-0.14, 0.1, up); float gold = exp(-pow((up - 0.05) / 0.11, 2.0)), blue = exp(-pow((up + 0.09) / 0.07, 2.0)), glow = grey(c);
    vec3 dark = mix(vec3(glow), c, 0.55) * vec3(0.23, 0.29, 0.52) * (1.0 + 0.55 * moon.w * step(0.0, moonAt.z)) + vec3(0.012, 0.016, 0.05);
    vec3 told = mix(dark, c, lit); told = mix(told, told * vec3(1.16, 0.93, 0.7) + vec3(0.03, 0.008, 0.0), gold * 0.75); told = mix(told, told * vec3(0.98, 0.86, 1.18), blue * 0.6); c = mix(c, told, real);
  }
  // sparks of sun, or of moonlight, on the water
  if (wet > 0.5 && swell > 0.0) { vec3 n = normalize(vec3(-roll * 5.0, 1.0)), v = normalize(vec3(-mid * 0.8, 1.6)); float s = pow(max(dot(reflect(-v, n), normalize(lamp)), 0.0), 60.0) * smoothstep(0.55, 0.9, both(at * 1.0 + time * 0.012, 60.0, next)); c += lampColour * s * swell * (0.3 + 0.35 * lit) * (1.0 - 0.8 * cover); }

  // the moon lies in the water: where it stands in the sky, as big and as full as it is tonight
  if (moonAt.z > 0.0) {
    vec2 d = (gl_FragCoord.xy - moonAt.xy) / moonAt.z;
    // the water breaks it into bands, more so towards the lower edge
    if (wet > 0.5) { float y = d.y * 9.0, calm = 0.018 + 0.05 * smoothstep(0.5, -1.1, d.y); d.x += (sin(y * 2.3 + time * 1.5) + sin(y * 4.1 - time * 2.1 + 1.7) * 0.6) * calm + roll.x * 0.25; d.y += sin(d.x * 5.0 + time) * 0.012 + roll.y * 0.2; } float a = moon.y, dist = length(d); d = mat2(cos(a), sin(a), -sin(a), cos(a)) * d; float edge = 1.5 * dpr / moonAt.z, disc = 1.0 - smoothstep(1.0 - edge, 1.0 + edge, dist);
    float side = sqrt(max(0.0, 1.0 - d.x * d.x)) * (1.0 - 2.0 * moon.x), bright = smoothstep(-0.05, 0.05, d.y - side), seas = 0.98 + 0.05 * cloud(d * 0.5 + 0.5, 9.0) - 0.2 * smoothstep(0.42, 0.7, cloud(d * 0.23 + 0.31, 5.0)) * smoothstep(1.0, 0.6, dist) - 0.1 * smoothstep(0.75, 1.0, dist); vec3 ivory = vec3(1.0, 0.965, 0.87) * seas;
    float glow = exp(-max(dist - 1.0, 0.0) * 1.7) * moon.x * 0.3, strong = moon.z * mix(0.42, 0.94, wet); c += ivory * glow * strong * (1.0 - disc); c = mix(c, mix(c * 0.72 + 0.03, ivory, bright), disc * strong);
  }
  if (fog > 0.0) { float veil = clouds(at * 0.7 + time * 0.004, 2.0); c = mix(c, vec3(0.93, 0.94, 0.94) * mix(0.42, 1.0, lit), fog * smoothstep(0.12, 0.75, veil) * 0.8); }
  if (snow > 0.0) c = mix(c, vec3(1.0), flakes(gl_FragCoord.xy, 0.12 + 0.5 * snow) * 0.9);
  if (rain > 0.0) c = mix(c, mix(vec3(0.55, 0.62, 0.75), vec3(0.93, 0.96, 1.0), lit), streaks(gl_FragCoord.xy, 0.1 + 0.5 * rain, wind.x * 0.035) * 0.42);
  c += flash * vec3(0.5, 0.52, 0.62);
  paint = vec4(mix(was, clamp(c, 0.0, 1.0), shown), 1.0);
}`;

export const BIRD_VERTEX = `#version 300 es
in vec2 spot; in float ink; out float dark; void main() { dark = ink; gl_Position = vec4(spot, 0.0, 1.0); }`;
export const BIRD_FRAGMENT = `#version 300 es
precision mediump float; in float dark; uniform vec3 feathers; out vec4 paint;
void main() { paint = dark > 0.5 ? vec4(feathers, 1.0) * 0.94 : vec4(0.06, 0.05, 0.12, 1.0) * (dark * 0.5); }`;
