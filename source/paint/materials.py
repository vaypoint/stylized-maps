"""Metal, glass, clay and lorry paint: the looks that shine, and one that never does."""
import numpy as np
from brush import *
from looks_common import N, fibres

def dimples(n, apart, seed, deep=1.0):
    """A sheet beaten with a round hammer: every blow leaves a shallow bowl."""
    p = scatter(n, apart, seed); r = np.random.default_rng(seed); y, x = np.mgrid[0:n, 0:n].astype(np.float32); h = np.zeros((n, n), np.float32)
    for a, b in p:
        dx, dy = np.abs(x - a), np.abs(y - b); d = np.hypot(np.minimum(dx, n - dx), np.minimum(dy, n - dy)) / (apart * r.uniform(.8, 1.05)); h = np.minimum(h, (d * d - 1) * .5)
    return h * deep

# ---------- Bidri: silver hammered into blackened metal, from Bidar
def bidri():
    r = np.random.default_rng(2); fine = noise(N, 1.2, 1); drag = noise(N, 18, 2, (1, .03)); black = tone(clouds(N, 170, 3) * .55 + fine * .16 + drag * .2, ['#131418', '#1B1D22', '#26292F', '#343840'])
    silver = tone(clouds(N, 120, 5) * .3 + noise(N, 24, 6, (1, .02)) * .55 + fine * .12, ['#8C949C', '#B4BCC3', '#D5DBDF', '#F2F5F6']); s = Sheet(N)
    for j in range(16):  # the sea: silver, with waves cut back to the black
        px = np.linspace(-20, N + 20, 260); py = j * 48 + 12 + 8 * np.sin(2 * np.pi * px / N * 6 + (j % 2) * np.pi); s.line(np.stack([px, py], 1), 2.6)
        for k in range(12): x = k * 64 + (j % 2) * 32 + 16; s.dot(x, j * 48 + 36 + r.normal(0, .6), 2.4)
    cut = pressed(s.ink(), 7, .25, 2); sea = mix(silver, black * .9, cut * .8); g, step_ = Sheet(N), 96
    for i in range(8):
        for j in range(8):
            x, y = i * step_ + 48, j * step_ + (i % 2) * 48 + 24
            for k in range(6): a = k * np.pi / 3; g.fill(leaf(x + 5 * np.cos(a), y + 5 * np.sin(a), 21, 9, a, 0))
            g.dot(x, y, 3.4); g.line(curve((x + 26, y), (x + 38, y + 11), (x + 48, y + 24)), 2.2); g.line(curve((x - 26, y), (x - 38, y - 11), (x - 48, y - 24)), 2.2); g.dot(x + 48, y - 24, 3)
    green = mix(black + 5, silver, pressed(g.ink(), 8, .2, 2) * .9); w, h = 256, 32; bar = tone(noise(w, 12, 9, (.3, 1))[:h] * .5 + noise(w, 2, 10)[:h] * .2 + .25, ['#A7AFB6', '#D5DBDF', '#F7FAFA']); y = np.linspace(-1, 1, h)[:, None, None]; bar = bar * (1 - .22 * np.maximum(0, y)) + 26 * np.exp(-((y + .3) / .25) ** 2)
    return {'sea': sea, 'land': black, 'green': green, 'silver': np.dstack([bar, np.full((h, w), 255.)])}

# ---------- Old copper: a beaten sheet, and the green that the sea air makes of it
def old_copper():
    h = dimples(N, 44, 3); lit = light(blur(h, 1.4), 260); patch = clouds(N, 130, 4); copper = tone(np.clip(.44 + patch * .3 + noise(N, 1.3, 5) * .07, 0, 1), ['#5E2A14', '#94481F', '#C26F3C', '#E59D69', '#FBD0A4']) + np.clip(lit, -46, 70)[..., None]
    crust = clouds(N, 60, 11, 6); patina = tone(crust * .75 + noise(N, 2, 12) * .22, ['#1F5751', '#33776C', '#559C8B', '#86C2AD', '#BDE3CF']) + (light(noise(N, 5, 13) * .7 + crust, 90))[..., None]; bare = step(.86, .97, clouds(N, 46, 14, 5)); sea = mix(patina, copper * .72, bare * .8)
    aged = mix(copper * .84, tone(crust, ['#3E7D68', '#6FA98A', '#A8CFA5']), step(.38, .72, clouds(N, 54, 21, 5)) * .82); w, h2 = 256, 32; y = np.linspace(-1, 1, h2)[:, None, None]; bar = tone(noise(w, 14, 15, (.3, 1))[:h2] * .5 + .3, ['#E9A06A', '#FFCB9A', '#FFEBD2']) * (1 - .3 * np.maximum(0, y)) + 26 * np.exp(-((y + .3) / .25) ** 2)
    return {'sea': sea, 'land': copper, 'green': aged, 'bright': np.dstack([bar, np.full((h2, w), 255.)])}

# ---------- Boiled sweets: poured sugar, clear and very loud
def sugar(seed, stops, bubbles):
    r = np.random.default_rng(seed); pull = clouds(N, 190, seed, 3); a = tone(pull * .8 + noise(N, 60, seed + 3, (1, .2)) * .2, stops)
    for x, y in scatter(N, bubbles, seed + 5):  # air that stayed in the sugar
        q = float(r.uniform(2.5, 8)); s, t = Sheet(N), Sheet(N); s.line(np.stack([x + q * np.cos(np.linspace(0, 6.3, 30)), y + q * np.sin(np.linspace(0, 6.3, 30))], 1), 1.3); t.dot(x - q * .35, y - q * .35, q * .24); a = mix(a, np.minimum(255, a * 1.2 + 26), s.ink() * .8); a = mix(a, np.full(3, 255.), t.ink() * .85)
    return a
def boiled_sweets():
    return {'sea': sugar(1, ['#4A15C9', '#5F24E6', '#7A3CFF', '#9B63FF'], 150), 'land': sugar(21, ['#FF6FB5', '#FF86C2', '#FF9ECF', '#FFB9DD'], 210), 'green': sugar(41, ['#00B884', '#14CF97', '#3BE3AC', '#7DF3C7'], 130), 'town': sugar(61, ['#FF9A3D', '#FFB057', '#FFC676'], 240)}

# ---------- Soft clay: matt, warm, pressed flat with the thumb
def clay(seed, stops):
    h = noise(N, 46, seed) * 1.2 + noise(N, 13, seed + 1, (.6, 1)) * .35; r = np.random.default_rng(seed); s = Sheet(N)
    for x, y in scatter(N, 120, seed + 2): t = r.uniform(-.5, .5); long = r.uniform(26, 60); s.stroke(np.stack([x + np.linspace(0, long, 8) * np.cos(t), y + np.linspace(0, long, 8) * np.sin(t)], 1), np.sin(np.linspace(.15, 3, 8)) * 1.7)
    return tone(clouds(N, 170, seed + 3) * .7 + noise(N, 1.2, seed + 4) * .14, stops) + (light(h, 150) + (noise(N, 1.1, seed + 5) - .5) * 7)[..., None] - s.ink()[..., None] * 9 + np.roll(s.ink(), (2, 1), (0, 1))[..., None] * 7
def soft_clay(): return {'sea': clay(1, ['#86A9AD', '#93B4B6', '#A2C0C0']), 'land': clay(11, ['#E6D3BD', '#EDDDCA', '#F3E7D7']), 'green': clay(21, ['#9DAE8B', '#AAB998', '#B8C5A7']), 'town': clay(31, ['#D8A88D', '#E0B59C', '#E8C3AD'])}

# ---------- Lorry art: the painted trucks of India's highways
def lorry_art():
    r = np.random.default_rng(4); flat = lambda c, seed: np.broadcast_to(rgb(c), (N, N, 3)) + ((noise(N, 1.5, seed) - .5) * 8 + (noise(N, 30, seed + 1, (1, .06)) - .5) * 13)[..., None]
    def put(base, colour, sheet, seed): return mix(base, rgb(colour) + ((noise(N, 20, seed, (1, .1)) - .5) * 16)[..., None], pressed(sheet.ink(), seed, .14, 3))
    g = 192; sea = flat('#0AA6B4', 1); layers = [('#FFFFFF', 36, 24, 0), ('#F0267F', 32, 19, 0), ('#FFD21F', 18, 11, np.pi / 8), ('#D81324', 8.5, 0, 0)]; spots = [(i * g / 2 + 48, j * g + (i % 2) * g / 2 + 48) for i in range(8) for j in range(4)]
    ring = Sheet(N); [ring.line([(x, y - 62), (x + 62, y), (x, y + 62), (x - 62, y)], 3.2, closed=True) for x, y in spots]; sea = put(sea, '#0B4F8A', ring, 9)
    for c, reach, wide, turn in layers:
        s = Sheet(N)
        for x, y in spots:
            if wide: [s.fill(leaf(x, y, reach, wide, turn + k * np.pi / 4, 0)) for k in range(8)]
            else: s.dot(x, y, reach)
        sea = put(sea, c, s, 10 + int(reach))
    tips = Sheet(N); [tips.dot(x + dx * 62, y + dy * 62, 5) for x, y in spots for dx, dy in ((0, 1), (1, 0), (0, -1), (-1, 0))]; sea = put(sea, '#FFD21F', tips, 40)
    green = flat('#14904A', 51); petals, hearts, blades = Sheet(N), Sheet(N), Sheet(N)
    for x, y in scatter(N, 84, 6): t = r.uniform(0, 6.3); [blades.fill(leaf(x + 9 * np.cos(t + a), y + 9 * np.sin(t + a), 30, 13, t + a, .1)) for a in (.5, 2.6, 4.7)]; [petals.dot(x + 9.5 * np.cos(t + k * 1.257), y + 9.5 * np.sin(t + k * 1.257), 7.4) for k in range(5)]; hearts.dot(x, y, 5.4)
    green = put(put(put(green, '#7CD04B', blades, 53), '#FF4F9A', petals, 54), '#FFE14A', hearts, 55); w, h = 96, 48; e, f = Sheet(w), Sheet(w)
    for k in range(-1, 5): e.fill([(k * 24, 0), (k * 24 + 24, 0), (k * 24 + 12, 40)]); f.fill([(k * 24 + 5, 0), (k * 24 + 19, 0), (k * 24 + 12, 23)])
    m, q = e.ink()[:h], f.ink()[:h]; band = np.zeros((h, w, 4), np.float32); band[..., :3] = mix(np.broadcast_to(rgb('#D81324'), (h, w, 3)), rgb('#FFFFFF'), q); band[..., 3] = 255 * step(.3, .7, m)
    return {'sea': sea, 'land': flat('#FFC91F', 61), 'green': green, 'town': flat('#FF9A2E', 71), 'coast': band}

MATERIALS = {'bidri': bidri, 'old-copper': old_copper, 'boiled-sweets': boiled_sweets, 'soft-clay': soft_clay, 'lorry-art': lorry_art}
