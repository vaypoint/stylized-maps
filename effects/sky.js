// Where the sun and the moon are, right now or at any other moment, seen from any place. Worked out here, from the usual
// formulas of astronomy (mean orbits with their largest corrections): good to a small part of a degree, no service needed.
const RAD = Math.PI / 180, { sin, cos, tan, asin, atan2, acos } = Math;
const TILT = 23.4397 * RAD; // how far the earth leans over
const days = (date) => date.valueOf() / 864e5 + 2440587.5 - 2451545;
const turn = (a) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);

/** From the sky's own grid to ours: right ascension and declination. */
const toEarth = (lng, lat) => ({
  ra: atan2(sin(lng) * cos(TILT) - tan(lat) * sin(TILT), cos(lng)),
  dec: asin(sin(lat) * cos(TILT) + cos(lat) * sin(TILT) * sin(lng)),
});
function sunAt(d) {
  const m = (357.5291 + 0.98560028 * d) * RAD;
  const middle = (1.9148 * sin(m) + 0.02 * sin(2 * m) + 0.0003 * sin(3 * m)) * RAD;
  return { ...toEarth(m + middle + 102.9372 * RAD + Math.PI, 0), far: 149598000 };
}
function moonAt(d) {
  const l = (218.316 + 13.176396 * d) * RAD;
  const m = (134.963 + 13.064993 * d) * RAD;
  const f = (93.272 + 13.22935 * d) * RAD;
  const e = (297.8502 + 12.19074912 * d) * RAD;
  const s = (357.5291 + 0.98560028 * d) * RAD;
  const lng = l + (6.289 * sin(m) + 1.274 * sin(2 * e - m) + 0.658 * sin(2 * e) + 0.214 * sin(2 * m) - 0.186 * sin(s) - 0.114 * sin(2 * f)) * RAD;
  const lat = (5.128 * sin(f) + 0.281 * sin(m + f) + 0.278 * sin(m - f) + 0.173 * sin(2 * e - f)) * RAD;
  return {
    ...toEarth(lng, lat),
    far: 385001 - 20905 * cos(m) - 3699 * cos(2 * e - m) - 2956 * cos(2 * e) - 570 * cos(2 * m) + 246 * cos(2 * m - 2 * e),
  };
}
const starTime = (d, lng) => (280.16 + 360.9856235 * d) * RAD + lng * RAD;
/** `azimuth`: from north, clockwise. `altitude`: above the horizon. Both in degrees. */
function seenFrom(body, d, lng, lat) {
  const h = starTime(d, lng) - body.ra;
  const p = lat * RAD;
  const high = asin(sin(p) * sin(body.dec) + cos(p) * cos(body.dec) * cos(h));
  return {
    altitude: high / RAD,
    azimuth: turn(atan2(sin(h), cos(h) * sin(p) - tan(body.dec) * cos(p)) + Math.PI) / RAD,
    lean: atan2(sin(h), tan(p) * cos(body.dec) - sin(body.dec) * cos(h)),
  };
}
/** The place on earth that has the body right overhead. */
const below = (body, d) => ({ lat: body.dec / RAD, lng: ((turn(body.ra - starTime(d, 0)) / RAD + 540) % 360) - 180 });

const NAMES = [
  'New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'
];
/** Its name. New, half and full last about a day each. */
export function moonName(phase) {
  const NEAR = 0.018, at = [0, 0.25, 0.5, 0.75, 1].findIndex((p) => Math.abs(phase - p) < NEAR);
  return at >= 0 ? NAMES[(at % 4) * 2] : NAMES[Math.floor(phase * 4) * 2 + 1];
}

/** Sun and moon over one place at one moment. */
export function skyOver([lng, lat], date = new Date()) {
  const d = days(date), sun = sunAt(d), moon = moonAt(d);
  // the angle between the two, seen from here, gives the shape of the moon; `phase` runs from 0 (new) over 0.5 (full) to 1
  const apart = acos(sin(sun.dec) * sin(moon.dec) + cos(sun.dec) * cos(moon.dec) * cos(sun.ra - moon.ra));
  const inc = atan2(sun.far * sin(apart), moon.far - sun.far * cos(apart));
  const limb = atan2(cos(sun.dec) * sin(sun.ra - moon.ra), sin(sun.dec) * cos(moon.dec) - cos(sun.dec) * sin(moon.dec) * cos(sun.ra - moon.ra));
  const phase = 0.5 + (0.5 * inc * (limb < 0 ? -1 : 1)) / Math.PI;
  const m = seenFrom(moon, d, lng, lat), wide = (2 * asin(1737.4 / moon.far)) / RAD;
  return {
    sun: { ...seenFrom(sun, d, lng, lat), overhead: below(sun, d) },
    moon: {
      altitude: m.altitude, azimuth: m.azimuth, overhead: below(moon, d), phase, lit: (1 + cos(inc)) / 2, name: moonName(phase), distance: Math.round(moon.far),
      /** How wide it looks, in minutes of an arc, and beside its usual size (about 0.94 to 1.07). */
      minutes: wide * 60, size: wide / 0.5181,
      /** Which way its bright side points for somebody standing there: 0 is up, clockwise, in degrees. */
      leans: -(limb - m.lean) / RAD,
    },
  };
}
