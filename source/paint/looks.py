"""What each look is painted with: a sea, a land, a green, and whatever else it needs. Run: python looks.py <out> [look ...]"""
import os, sys
import cv2, numpy as np
from brush import *
from looks_common import N, fibres
from mandala import mandala
from materials import MATERIALS
from pooja import mandala_ink

def weave(n, seed, thread=4, deep=1.0):
    """Cloth: threads that go over and under each other, some thicker than others."""
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); a, b = noise(n, 40, seed, (1, .02)), noise(n, 40, seed + 1, (.02, 1))
    over = ((x // thread + y // thread) % 2) > 0; run = np.sin(np.pi * ((y if True else x) % thread) / thread), np.sin(np.pi * (x % thread) / thread)
    h = np.where(over, run[0] * (.55 + .6 * noise(n, 9, seed + 2, (1, .06))), run[1] * (.55 + .6 * noise(n, 9, seed + 3, (.06, 1)))); return h * deep

# ---------- 1. Block print: indigo cloth from Rajasthan, printed by hand with carved wooden blocks
def flower(s, x, y, r, turn, petals=8):
    for k in range(petals): a = turn + k * 2 * np.pi / petals; s.fill(leaf(x + np.cos(a) * r * .24, y + np.sin(a) * r * .24, r * .76, r * .42, a, 0))
def sprig(s, x, y, r, turn):
    c, d = np.cos(turn), np.sin(turn); at = lambda u, v: (x + c * u - d * v, y + d * u + c * v)
    s.line(curve(at(-r, 0), at(-r * .3, r * .1), at(r * .35, 0)), 2.4)
    for u, side in ((-.55, 1), (-.55, -1), (-.1, 1), (-.1, -1)): p = at(r * u, 0); s.fill(leaf(*p, r * .62, r * .26, turn + side * .85, side * .14))
    s.fill(leaf(*at(r * .3, 0), r * .75, r * .36, turn, 0))
def block_print():
    cloth = weave(N, 11); r = np.random.default_rng(4); lit = light(cloth, 9)[..., None]
    cotton = tone(clouds(N, 130, 1) * .8, ['#F7ECD9', '#F1E3CA', '#EAD9BC']) + lit * 1.5
    dye = tone(clouds(N, 150, 21) * .75 + noise(N, 5, 23) * .2, ['#183059', '#1F3D6C', '#2A4E80', '#38608F']) + lit * 1.2
    a, b = Sheet(N), Sheet(N); g = 128
    for i in range(6):
        for j in range(6):
            x, y = i * g + r.normal(0, 1.4) + 64, j * g + (i % 2) * g / 2 + r.normal(0, 1.4) + 32; t = r.normal(0, .03)
            flower(a, x, y, 33, t); a.dot(x, y, 7, 0); b.dot(x, y, 4.6)
            for k in range(4): q = np.pi / 4 + k * np.pi / 2; a.dot(x + np.cos(q) * 45, y + np.sin(q) * 45, 3)
            for k in (0, 1): sprig(a, x + 64, y + (k * 64) - 32 + 32, 15, -np.pi / 2 + k * np.pi)
    white, dots = pressed(a.ink(), 31, .5, worn=.5), pressed(b.ink(), 32, .4)
    sea = mix(mix(dye, cotton - 6, white * .9), rgb('#C4512D') + lit, dots)
    c, d = Sheet(N), Sheet(N); g = 96
    for i in range(8):
        for j in range(8):
            x, y = i * g + 48 + r.normal(0, 1.5), j * g + (i % 2) * g / 2 + 24 + r.normal(0, 1.5); sprig(c, x, y, 27, -np.pi / 2 + (.5 if (i + j) % 2 else -.5)); d.dot(x + 48, y + 14, 4.5)
    ground = tone(clouds(N, 120, 41) * .8, ['#DFDDA9', '#D3D296', '#C5C583']) + lit * 1.5
    green = mix(mix(ground, rgb('#4F7347') + lit, pressed(c.ink(), 51, .5, worn=.6) * .92), rgb('#B8472A') + lit, pressed(d.ink(), 52, .4) * .9)
    # the border that runs along every coast: scallops, each with a drop in it
    w, h = 96, 48; e = Sheet(w); y0 = 0
    for k in range(-1, 5):
        x = k * 24 + 12; e.dot(x, 20, 11.5)
    e.fill([(0, 0), (w, 0), (w, 20), (0, 20)])
    for k in range(-1, 5): e.dot(k * 24 + 12, 20, 5.4, 0)
    ink = e.ink()[:h]; bord = np.zeros((h, w, 4), np.float32); bord[..., :3] = rgb('#B8472A'); keep = noise(w, 2, 5)[:h]; bord[..., 3] = 255 * step(.36, .64, ink + (keep - .5) * .3)
    return {'sea': sea, 'land': cotton, 'green': green, 'coast': bord}

# ---------- 2. Linocut: one black block, and one small red one
def linocut():
    r = np.random.default_rng(8); paper = tone(clouds(N, 160, 2) * .7 + noise(N, 1.4, 3) * .2, ['#FAF3E2', '#F4EAD3', '#ECDFC4'])
    black = tone(clouds(N, 90, 5) * .6 + noise(N, 1.3, 6) * .25, ['#17151A', '#201D22', '#2E2A2E'])
    a = Sheet(N); rows = 32; g = N / rows
    for j in range(rows):  # the gouge follows the water
        x = r.uniform(0, 60)
        while x < N + r.uniform(0, 30):
            long = r.uniform(34, 104); t = np.linspace(0, 1, 14); px = x + t * long
            py = j * g + 9 * np.sin(2 * np.pi * px / N * 3 + j * .5) + 5 * np.sin(2 * np.pi * px / N * 7 + j * 1.7) + r.normal(0, 1.2)
            a.stroke(np.stack([px, py], 1), np.sin(np.pi * t ** .7) ** .8 * r.uniform(3.2, 7.4) + .3); x += long + r.uniform(8, 26)
    sea = mix(black, paper, pressed(a.ink(), 12, .3, 1.8))
    b = Sheet(N)  # where the lino was cut away, a few ridges still print
    for x, y in scatter(N, 46, 13): t = r.normal(.35, .16); n = r.integers(1, 4); [b.stroke(np.stack([x + np.linspace(0, 1, 8) * r.uniform(9, 20) * np.cos(t), y + k * 5 + np.linspace(0, 1, 8) * 14 * np.sin(t)], 1), np.sin(np.linspace(.1, 3, 8)) * r.uniform(.8, 1.7)) for k in range(n)]
    land = mix(paper, black, pressed(b.ink(), 14, .5, 1.6) * .5)
    c = Sheet(N)
    for x, y in sorted(scatter(N, 27, 15).tolist(), key=lambda p: p[1]):  # little trees: a fan of cuts
        for k in range(-2, 3): c.stroke(np.stack([x + np.linspace(0, 1, 8) * 13 * np.sin(k * .5), y - np.linspace(0, 1, 8) * 15 * np.cos(k * .5)], 1), np.sin(np.linspace(.25, 3, 8)) * 3.4)
    green = mix(paper, black, pressed(c.ink(), 16, .35, 1.7) * .95)
    return {'sea': sea, 'land': land, 'green': green}

# ---------- 3. Running stitch: kantha, old cloth quilted with rows of thread
def threads(base, stitches, colour, w):
    """Stitches that lie on the cloth: a shadow under them, a light along them, the cloth drawn in at their ends."""
    body, lit, dark, holes = Sheet(N), Sheet(N), Sheet(N), Sheet(N)
    for a, b in stitches:
        a, b = np.array(a, np.float32), np.array(b, np.float32); d = (b - a) / (np.linalg.norm(b - a) + 1e-6); q = np.array([-d[1], d[0]]) * (1 if d[0] >= 0 else -1); body.line([a, b], w); lit.line([a + d * w * .2 - q * w * .24, b - d * w * .2 - q * w * .24], w * .3); dark.line([a + (1.2, 2.4), b + (1.2, 2.4)], w); holes.dot(*(a - d * w * .5), w * .36); holes.dot(*(b + d * w * .5), w * .36)
    twist = .86 + .28 * noise(N, 2.2, 77); out = mix(base, base * .62, blur(dark.ink(), 1.1) * .8); out = mix(out, base * .5, holes.ink() * .7); out = mix(out, rgb(colour) * twist[..., None], body.ink()); return mix(out, np.minimum(255, rgb(colour) * 1.25 + 34), lit.ink() * .6)
def row(y, seed, long=15, gap=9, swell=6, waves=4):
    r = np.random.default_rng(seed); at = lambda x: (x, y + swell * np.sin(2 * np.pi * waves * x / N)); x = r.uniform(0, long); out = []; n = int(round(N / (long + gap))); full = N / n
    for k in range(n): a = x + k * full + r.normal(0, .8); out.append((at(a), at(a + full - gap + r.normal(0, 1))))
    return out
def running_stitch():
    r = np.random.default_rng(3); cloth = weave(N, 61, 6); lit = light(cloth, 16)[..., None]; slub = noise(N, 6, 64, (1, .05))[..., None] * 10 - 5
    linen = tone(clouds(N, 140, 65) * .7, ['#F0E6D3', '#E7DAC1', '#DCCCAE']) + lit * 1.5 + slub; blue = tone(clouds(N, 120, 66) * .8, ['#7FAFC6', '#6A9DB8', '#578BA9']) + lit * 1.3 + slub; sage = tone(clouds(N, 120, 67) * .8, ['#B9C48F', '#A9B67C', '#98A76B']) + lit * 1.3 + slub
    g = 32; sea = blue
    sea = threads(sea, [s for j in range(0, N // g, 3) for s in row(j * g + 16, 100 + j)], '#1F4F7A', 5); sea = threads(sea, [s for j in range(1, N // g, 3) for s in row(j * g + 16, 100 + j)], '#E6EFEF', 5); sea = threads(sea, [s for j in range(2, N // g, 3) for s in row(j * g + 16, 100 + j)], '#2E6C96', 5)
    def daisy(x, y, t): return [((x + np.cos(a) * 5, y + np.sin(a) * 5), (x + np.cos(a) * 16, y + np.sin(a) * 16)) for a in t + np.arange(6) * np.pi / 3]
    spots = scatter(N, 66, 71); green = threads(sage, [s for x, y in spots for s in daisy(x, y, r.uniform(0, 1))], '#4C7040', 5.4); k = Sheet(N); [k.dot(x, y, 4) for x, y in spots]; green = mix(green, rgb('#E8A93A'), k.ink())
    more = [p for p in scatter(N, 40, 72) if np.min(np.hypot(*(np.minimum(np.abs(spots - p), N - np.abs(spots - p))).T)) > 27]; green = threads(green, [((x, y), (x + 9 * np.cos(t), y + 9 * np.sin(t))) for (x, y), t in zip(more, r.uniform(0, 3.1, len(more)))], '#6E8A4E', 4.4)
    return {'sea': sea, 'land': linen, 'green': green}

# ---------- 4. Kintsugi: a celadon bowl that broke, mended with gold
def cracks(n, apart, seed, bend=14):
    p = scatter(n, apart, seed); y, x = np.mgrid[0:n, 0:n].astype(np.float32); x = x + (noise(n, 60, seed + 1) - .5) * bend; y = y + (noise(n, 60, seed + 2) - .5) * bend; one, two = np.full((n, n), 1e9, np.float32), np.full((n, n), 1e9, np.float32)
    for a, b in p:
        dx, dy = np.abs(x - a) % n, np.abs(y - b) % n; d = np.hypot(np.minimum(dx, n - dx), np.minimum(dy, n - dy)); two = np.minimum(two, np.maximum(one, d)); one = np.minimum(one, d)
    return two - one
def kintsugi():
    big, small = cracks(N, 84, 5), cracks(N, 34, 6); web = np.maximum((1 - step(.4, 2.1, big)) * .75, (1 - step(.2, 1.5, small)) * .36 * step(.3, .7, noise(N, 120, 7)))
    shine = (noise(N, 200, 8) - .5)[..., None] * 16; pin = (step(.86, .97, noise(N, 3, 9)) * .22)
    glaze = lambda seed, stops: tone(clouds(N, 170, seed, 3) * .85 + noise(N, 8, seed + 1) * .1, stops) + shine
    land = mix(mix(glaze(21, ['#E6EDDF', '#D7E3D4', '#C6D8C8', '#B6CCBC']), rgb('#6F8C7E'), web), rgb('#A9BFAF'), pin); green = mix(mix(glaze(31, ['#B4CDB4', '#9DBCA0', '#86AA8D', '#739A7E']), rgb('#456353'), web), rgb('#6B8F77'), pin)
    spots = step(.72, .9, noise(N, 9, 41)) * .5; run = noise(N, 26, 42, (.18, 1)); dark = tone(clouds(N, 150, 43) * .6 + run * .4, ['#0D1420', '#132030', '#1B2F41', '#28465A']); sea = mix(dark, rgb('#4C7A8A'), spots * .55); sea = mix(sea, rgb('#C9A04A'), step(.93, .985, noise(N, 3.2, 44)) * .55)
    w, h = 256, 32; leafy = tone(clouds(w, 34, 51)[:h] * .8 + noise(w, 2.4, 52)[:h] * .25, ['#8F641C', '#B98526', '#DDAF45', '#F7DD8E', '#E5BC55']); y = np.linspace(-1, 1, h)[:, None]; leafy = leafy * (1.02 - .3 * np.maximum(0, y)[..., None]) + 34 * np.exp(-((y + .35) / .22) ** 2)[..., None]; gold = np.dstack([leafy, np.full((h, w), 255.)])
    return {'sea': sea, 'land': land, 'green': green, 'gold': gold}

# ---------- 5. Woodblock: ukiyo-e, with waves of overlapping scales
def woodblock():
    y, x = np.mgrid[0:N, 0:N].astype(np.float32); R, across, down = 48, 96, 24; near = np.full((N, N), 9e9, np.float32); done = np.zeros((N, N), bool)
    for k in range(N // down + 2, -4, -1):  # the scales lie over each other from the bottom up
        cy, off = k * down, (k % 2) * across / 2; dx = (x - off) % across; dx = np.minimum(dx, across - dx); d = np.hypot(dx, y - cy); here = (d <= R) & ~done; near[here] = d[here]; done |= here
    arcs = sum(1 - step(1.1, 2.4, np.abs(near - R * f)) for f in (.97, .74, .5, .27)); arcs = np.clip(arcs, 0, 1); grain = clouds(N, 26, 3, 4, (1, .035))
    blue = tone(np.clip(near / R, 0, 1) * .55 + clouds(N, 160, 5) * .25 + grain * .2, ['#143456', '#1C4570', '#2A5E8A', '#3F7BA2']); sea = mix(blue, rgb('#DCE6DA'), pressed(arcs, 6, .5, 2, worn=.55) * .86)
    washi = Sheet(N); r = np.random.default_rng(7)
    for a, b in scatter(N, 34, 8): t = r.uniform(0, 6.3); washi.line(curve((a, b), (a + 18 * np.cos(t), b + 18 * np.sin(t)), (a + 34 * np.cos(t + .5), b + 34 * np.sin(t + .5))), .7)
    paper = tone(clouds(N, 150, 9) * .6 + grain * .35, ['#F6ECD4', '#EFE1C1', '#E4D2AB', '#DAC498']); land = mix(paper, rgb('#C2A877'), washi.ink() * .4)
    moss = tone(clouds(N, 120, 10) * .5 + grain * .45, ['#AFBB80', '#9BAA6A', '#869858', '#73874A']); s = Sheet(N)
    for a, b in scatter(N, 44, 12):
        for q in np.linspace(-1.25, 1.25, 9): s.stroke(np.stack([a + np.linspace(0, 1, 6) * 17 * np.sin(q), b - np.linspace(0, 1, 6) * 17 * np.cos(q)], 1), np.linspace(1.9, .6, 6))
    green = mix(moss, rgb('#33502F'), pressed(s.ink(), 13, .4, 1.8) * .85)
    return {'sea': sea, 'land': land, 'green': green}

# ---------- 6. Sun print: seaweed laid on blue paper and left in the sun
def frond(s, x, y, turn, long, r, deep=0, w=2.6):
    t = np.linspace(0, 1, 14); way = turn + np.cumsum(r.normal(0, .05, 14)) + t * r.normal(0, .5); p = np.stack([x + np.cumsum(np.cos(way)) * long / 14, y + np.cumsum(np.sin(way)) * long / 14], 1); s.stroke(p, np.linspace(w, w * .45, 14))
    if deep < 2:
        for i in range(2, 13, 2 if deep else 1): side = 1 if i % 2 else -1; frond(s, *p[i], way[i] + side * r.uniform(.5, .95), long * (.44 if deep == 0 else .36) * (1.1 - t[i] * .65), r, deep + 1, w * .62)
    else: s.dot(*p[-1], 1.7)
def sun_print():
    r = np.random.default_rng(5); brushed = noise(N, 34, 3, (1, .05)); grain = noise(N, 1.3, 4)
    deep = tone(clouds(N, 170, 5) * .55 + brushed * .25 + grain * .12, ['#0A2447', '#0F3160', '#15407A', '#1F5391']); s = Sheet(N)
    for x, y, t, l in ((150, 330, -1.35, 210), (520, 690, -1.75, 230), (600, 260, -1.2, 180), (300, 720, -1.6, 150), (60, 660, -1.9, 140)): frond(s, x, y, t, l, r)
    ghost = blur(s.ink(), .7); sea = mix(deep, rgb('#B9D3E4'), ghost * (.36 + .34 * noise(N, 90, 6)))
    pale = tone(clouds(N, 140, 7) * .7 + grain * .25, ['#F4F6F1', '#E8EFEF', '#D8E4EA', '#C6D7E2']); mid = tone(clouds(N, 110, 8) * .7 + grain * .2, ['#A9C6DA', '#8FB2CC', '#769EBE', '#5F8AAF']); f = Sheet(N)
    for x, y in scatter(N, 92, 9):  # ferns
        t = r.uniform(0, 6.3); p = curve((x, y), (x + 26 * np.cos(t), y + 26 * np.sin(t)), (x + 56 * np.cos(t + .25), y + 56 * np.sin(t + .25))); f.stroke(p, np.linspace(2, .8, len(p)))
        for i in range(4, len(p) - 1, 5): u = i / len(p); [f.fill(leaf(*p[i], 19 * (1.05 - u), 5.4 * (1.05 - u) + 1, t + .2 * u + side * 1.05, side * .1)) for side in (1, -1)]
    return {'sea': sea, 'land': pale, 'green': mix(mid, rgb('#EFF5F4'), blur(f.ink(), .5) * .72)}

# ---------- 7. Cut paper: scissors, coloured sheets and a little glue
def cutout(base, shapes, colour, seed, high=5):
    s = Sheet(N); [s.fill(p) for p in shapes]; m = s.ink(); under = blur(np.roll(m, (high, high - 1), (0, 1)), high * .7); out = mix(base, base * .55, under * .62); return mix(out, rgb(colour) + fibres(N, seed) + ((np.roll(m, (1, 1), (0, 1)) - m) * -22)[..., None], m)
def seaweed(x, y, r, size, turn, arms=5):
    pts, back = [], []; c, d = np.cos(turn), np.sin(turn)
    for k in range(arms): u = -size + 2 * size * k / (arms - 1); long = size * (.62 - .3 * abs(u / size)) * r.uniform(.85, 1.15); pts += [(u - size * .2, size * .1), (u - size * .16, long), (u, long * 1.16), (u + size * .13, long), (u + size * .17, size * .1)]; back = [(u + size * .2, -size * .1), (u + size * .14, -long * .9), (u - .02 * size, -long * 1.08), (u - size * .15, -long * .92), (u - size * .19, -size * .1)] + back
    p = curve(*(pts + back + pts[:2]), n=8); return p @ np.array([[c, d], [-d, c]]) + (x, y)
def cut_paper():
    r = np.random.default_rng(6); flat = lambda c, seed: np.broadcast_to(rgb(c), (N, N, 3)) + fibres(N, seed) + (noise(N, 220, seed + 5)[..., None] - .5) * 10; sea = flat('#1D55A8', 1); spots = scatter(N, 128, 14)
    sea = cutout(sea, [seaweed(x, y, r, 54, r.uniform(0, 6.3)) for x, y in spots[::2]], '#2F6FC4', 11); sea = cutout(sea, [seaweed(x, y, r, 46, r.uniform(0, 6.3), 4) for x, y in spots[1::2]], '#17468F', 21)
    green = flat('#2F8F5B', 31); green = cutout(green, [leaf(x, y, 58, 26, r.uniform(0, 6.3), .15) for x, y in scatter(N, 74, 16)], '#4FAE6C', 41, 4)
    return {'sea': sea, 'land': flat('#F9E6BE', 51), 'green': green, 'town': flat('#F6C7A4', 61)}

# ---------- 8. Riso: three bright inks that never quite line up
def screen(n, per, amount, turn):
    """Dots on a turned grid; `per`: two whole numbers that keep the grid seamless."""
    y, x = np.mgrid[0:n, 0:n].astype(np.float32); a, b = per; u, v = (x * a + y * b) / n, (-x * b + y * a) / n; d = np.hypot(u % 1 - .5, v % 1 - .5); want = np.sqrt(np.clip(amount, 0, 1) / np.pi) * 1.06; soft = np.hypot(a, b) / n * .8; return 1 - step(want - soft, want + soft, d)
def riso():
    paper = tone(noise(N, 1.4, 1) * .4 + clouds(N, 150, 2) * .4, ['#FBF6EA', '#F6EFDF', '#F0E7D3']); speck = lambda seed: 1 - step(.8, .93, noise(N, 1.6, seed)) * .75; over = lambda base, ink, m: base * (1 - m[..., None] + m[..., None] * rgb(ink) / 255)
    swell = noise(N, 150, 3, (1, .3)); sea = over(paper, '#3AA0E8', (.34 + 0 * swell) * speck(4)); sea = over(sea, '#1F5BD8', screen(N, (52, 30), .2 + .52 * swell, 0) * speck(5)); sea = over(sea, '#FF6B8B', screen(N, (30, 44), .13 * step(.55, 1, noise(N, 170, 6)), 0) * .8)
    land = over(paper, '#FFD75E', (screen(N, (44, 44), .1 + .22 * noise(N, 180, 7), 0)) * .62 * speck(8)); green = over(paper, '#FFD23F', .92 * speck(9)); green = over(green, '#27A7A0', screen(N, (50, 34), .3 + .38 * noise(N, 60, 10), 0) * speck(11))
    town = over(paper, '#FF8FA3', screen(N, (44, 44), .3 + 0 * swell, 0) * speck(12))
    return {'sea': sea, 'land': land, 'green': green, 'town': town}

LOOKS = {'block-print': block_print, 'linocut': linocut, 'running-stitch': running_stitch, 'kintsugi': kintsugi, 'woodblock': woodblock, 'sun-print': sun_print, 'cut-paper': cut_paper, 'riso': riso, 'mandala': mandala, 'mandala-ink': mandala_ink, **MATERIALS}
if __name__ == '__main__':
    out, only = sys.argv[1], sys.argv[2:]; os.makedirs(out, exist_ok=True)
    for name, make in LOOKS.items():
        if only and name not in only: continue
        for part, a in make().items():
            a = picture(a); a = cv2.cvtColor(a, cv2.COLOR_RGBA2BGRA if a.shape[2] == 4 else cv2.COLOR_RGB2BGR); cv2.imwrite(f'{out}/{name}.{part}.png', a)
        print(name, flush=True)
