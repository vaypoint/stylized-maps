// npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { moonName, skyOver } from '../effects/sky.js';

const near = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not within ${by} of ${b}`);

test('the sun stands overhead at the equator at noon on the day of the equinox', () => {
  const { sun } = skyOver([0, 0], new Date('2026-03-20T12:07:00Z')); near(sun.altitude, 90, 1.2);
});
test('midsummer noon in London: 62 degrees up, in the south', () => {
  const { sun } = skyOver([-0.13, 51.5], new Date('2026-06-21T12:02:00Z')); near(sun.altitude, 61.9, 0.5); near(sun.azimuth, 180, 2);
});
test('full and new moons fall on the right days', () => {
  near(skyOver([0, 0], new Date('2026-12-24T01:28:00Z')).moon.phase, 0.5, 0.02); assert.ok(skyOver([0, 0], new Date('2026-12-24T01:28:00Z')).moon.lit > 0.99);
  assert.ok(skyOver([0, 0], new Date('2026-08-12T17:37:00Z')).moon.lit < 0.01); // the eclipse over Spain
});
test('a moon that is close looks bigger', () => {
  const day = 864e5, sizes = Array.from({ length: 28 }, (_, i) => skyOver([0, 0], new Date(Date.UTC(2026, 11, 1) + i * day)).moon); assert.ok(Math.max(...sizes.map((m) => m.size)) > 1.03 && Math.min(...sizes.map((m) => m.size)) < 0.97); for (const m of sizes) near(m.minutes, 31.5, 2.6);
});
test('the first quarter is lit on the right, seen from the north', () => {
  const { moon } = skyOver([10, 50], new Date('2026-12-17T17:30:00Z')); assert.equal(moon.name, 'First quarter'); assert.ok(moon.leans > 20 && moon.leans < 130, String(moon.leans));
});
test('it has a name for every shape', () => { assert.deepEqual([0, 0.1, 0.25, 0.4, 0.5, 0.6, 0.75, 0.9, 0.995].map(moonName), ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent', 'New moon']); });
