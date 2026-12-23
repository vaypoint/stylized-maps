// A small drawing of tonight's moon: its shape, how it leans, and its size beside the usual one (the dotted ring).
import { skyOver } from '../effects/sky.js';

const INK = '#20004c';
const LIGHT = '#fff3d6';
const SHADE = '#4a3a63';
// the dark seas, roughly where they are when you look up
const SEAS = [[-0.35, -0.38, 0.3, 0.26], [0.18, -0.42, 0.2, 0.17], [0.36, -0.14, 0.22, 0.19], [-0.5, 0.02, 0.24, 0.36], [0.58, -0.3, 0.11, 0.14], [-0.18, 0.36, 0.2, 0.14]];
const SIDES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];

export function paintMoon(canvas, moon) {
  const pen = canvas.getContext('2d');
  const half = canvas.width / 2;
  const usual = half * 0.86;
  const wide = usual * moon.size;
  pen.clearRect(0, 0, canvas.width, canvas.height);
  pen.save();
  pen.translate(half, half);

  pen.save();
  pen.beginPath();
  pen.arc(0, 0, wide, 0, Math.PI * 2);
  pen.clip();
  pen.fillStyle = SHADE;
  pen.fillRect(-half, -half, half * 2, half * 2);
  // the lit part: half a disc, and the ellipse that adds to it or takes from it. Its bright side starts at the top.
  pen.rotate((moon.leans * Math.PI) / 180);
  const bulge = wide * (2 * moon.lit - 1);
  pen.beginPath();
  pen.arc(0, 0, wide, Math.PI, 0);
  pen.ellipse(0, 0, wide, Math.abs(bulge), 0, 0, Math.PI, bulge < 0);
  pen.fillStyle = LIGHT;
  pen.fill();
  pen.restore();

  pen.save();
  pen.beginPath();
  pen.arc(0, 0, wide, 0, Math.PI * 2);
  pen.clip();
  pen.fillStyle = 'rgb(120 98 110 / 0.34)';
  for (const [x, y, w, h] of SEAS) {
    pen.beginPath();
    pen.ellipse(x * wide, y * wide, w * wide, h * wide, x, 0, Math.PI * 2);
    pen.fill();
  }
  pen.restore();

  pen.strokeStyle = INK;
  pen.lineWidth = 2.6;
  pen.beginPath();
  pen.arc(0, 0, wide, 0, Math.PI * 2);
  pen.stroke();
  pen.lineWidth = 1.6;
  pen.setLineDash([2, 6]);
  pen.beginPath();
  pen.arc(0, 0, usual, 0, Math.PI * 2);
  pen.stroke();
  pen.restore();
}

export function moonWords(moon) {
  const more = Math.round((moon.size - 1) * 100);
  const size = more === 0 ? 'It is its usual size' : `It looks ${Math.abs(more)}% ${more > 0 ? 'bigger' : 'smaller'} than usual`;
  const side = SIDES[Math.round(moon.azimuth / 45) % 8];
  const where = moon.altitude < 0 ? 'is still below the horizon' : moon.altitude > 65 ? 'stands almost overhead' : `stands ${moon.altitude > 35 ? 'high' : 'low'} in the ${side}`;
  return { name: moon.name, text: `${Math.round(moon.lit * 100)}% lit. ${size}, and ${where}.` };
}

/** The best hour, within half a day either way, to see the moon from here: up, and in the dark if that can be. */
export function bestHour(at, now = new Date()) {
  let best = 0;
  let score = -Infinity;
  for (let h = -12; h <= 12; h += 0.25) {
    const { sun, moon } = skyOver(at, new Date(now.getTime() + h * 36e5));
    const dark = sun.altitude < -7 ? 40 : 0;
    const good = Math.min(moon.altitude, 50) + dark - Math.abs(h) * 0.4;
    if (good > score) [score, best] = [good, h];
  }
  return best;
}
