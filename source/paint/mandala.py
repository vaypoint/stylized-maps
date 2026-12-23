"""Mandalas: rings of petals, beads and lace, drawn outwards from the middle."""
import numpy as np
from brush import *
from looks_common import N

TAU = 2 * np.pi
def polar(x, y, r, a): r, a = np.asarray(r, np.float32), np.asarray(a, np.float32); return np.stack([x + r * np.cos(a), y + r * np.sin(a)], -1)
def petal(x, y, a, r0, r1, wide, tip=.55):
    """A petal from ring to ring; `wide`: how much of the turn it takes. Round at the belly, and a drawn-out tip."""
    t = np.linspace(0, 1, 26); w = np.sin(np.pi * np.clip(t, 0, 1) ** .72) ** .85 * (1 - tip * t ** 5) * wide / 2; r = r0 + (r1 - r0) * t; return np.concatenate([polar(x, y, r, a + w), polar(x, y, r[::-1], a - w[::-1])])
def ring(s, x, y, r, w): s.line(polar(x, y, np.full(120, r), np.linspace(0, TAU, 120)), w)

class Mandala:
    """Four inks: two paints, a light one and the pen."""
    def __init__(self): self.a, self.b, self.c, self.pen = (Sheet(N) for _ in range(4))
    def petals(self, x, y, n, r0, r1, ink, inner=None, turn=0, full=.96, w=1.5):
        for k in range(n):
            a = turn + k * TAU / n; p = petal(x, y, a, r0, r1, full * TAU / n)
            if ink is not None: ink.fill(p)
            self.pen.line(p, w, closed=True)
            if inner is not None: q = petal(x, y, a, r0 + (r1 - r0) * .18, r0 + (r1 - r0) * .76, full * TAU / n * .52); inner.fill(q); self.pen.line(q, w * .7, closed=True)
    def beads(self, x, y, n, r, size, ink=None, turn=0):
        for k in range(n): p = polar(x, y, r, turn + k * TAU / n); (ink or self.pen).dot(p[0], p[1], size)
    def lace(self, x, y, n, r, high, w=1.4, turn=0):
        for k in range(n): a = turn + k * TAU / n; u = np.linspace(-.5, .5, 14); self.pen.line(polar(x, y, r + high * np.cos(u * np.pi), a + u * TAU / n), w)
    def big(self, x, y, R):
        s = R / 262; P = lambda *v: [q * s for q in v]; r = lambda q, w: ring(self.pen, x, y, q * s, w)
        self.c.dot(x, y, 9 * s); self.petals(x, y, 8, *P(12, 44), self.a, self.c); r(48, 1.6); r(54, 1.1); self.beads(x, y, 24, 51 * s, 2.1 * s)
        self.petals(x, y, 16, *P(56, 92), self.b, None, TAU / 32); self.petals(x, y, 16, *P(58, 108), self.c, self.a); r(112, 1.7); self.beads(x, y, 40, 119 * s, 3 * s, self.b); r(126, 1.7)
        self.petals(x, y, 24, *P(128, 162), None, self.b, TAU / 48, w=1.2); self.petals(x, y, 12, *P(128, 192), self.a, self.c, w=1.8)
        self.lace(x, y, 48, 194 * s, 9 * s); r(194, 1.4); self.beads(x, y, 48, 209 * s, 2.3 * s, self.c, TAU / 96); self.petals(x, y, 32, *P(214, 240), self.b, None, w=1.2); self.lace(x, y, 32, 240 * s, 10 * s, 1.2, TAU / 64); self.beads(x, y, 32, 256 * s, 2.8 * s, self.a)
    def small(self, x, y, R, turn=0):
        s = R / 100; self.c.dot(x, y, 7 * s); self.petals(x, y, 8, 9 * s, 34 * s, self.b, None, turn); ring(self.pen, x, y, 38 * s, 1.4); self.petals(x, y, 8, 40 * s, 82 * s, self.a, self.c, turn + TAU / 16); self.petals(x, y, 8, 40 * s, 62 * s, self.b, None, turn, w=1.1); self.beads(x, y, 16, 90 * s, 2.6 * s, self.c, turn + TAU / 32)

def mandala():
    sea = tone(clouds(N, 170, 1) * .7 + noise(N, 2, 2) * .12, ['#0A2E3C', '#0E3B4B', '#144A5B', '#1B5B6B']); m = Mandala()
    for x, y in ((384, 384), (0, 0)): m.big(x, y, 262)
    for x, y in ((384, 0), (0, 384)): m.small(x, y, 100)
    put = lambda base, c, s, k, a=1: mix(base, rgb(c) + ((noise(N, 26, k) - .5) * 26)[..., None], pressed(s.ink(), k, .12, 3) * a)
    sea = put(put(put(put(sea, '#D8436B', m.a, 11, .92), '#F2A33A', m.b, 12, .94), '#FBF1DC', m.c, 13, .95), '#FBF1DC', m.pen, 14, .9)
    land = tone(clouds(N, 160, 3) * .7 + noise(N, 1.5, 4) * .14, ['#FDF7EA', '#F9EFDC', '#F2E4CB']); f = Mandala()
    for x, y in ((384, 384), (0, 0)): f.big(x, y, 262)
    for x, y in ((384, 0), (0, 384)): f.small(x, y, 100)
    land = mix(land, rgb('#C98A5E'), f.pen.ink() * .26)
    green = tone(clouds(N, 120, 5) * .8, ['#C9D8A8', '#B7CB92', '#A3BB7C']); q = Mandala()
    for i in range(4):
        for j in range(4): q.small(i * 192 + 96, j * 192 + (i % 2) * 96 + 48, 66, (i + j) * TAU / 16)
    green = put(put(put(put(green, '#5E8F4C', q.a, 21, .85), '#E58A5B', q.b, 22, .9), '#F8F3DD', q.c, 23), '#2F5A38', q.pen, 24, .85)
    return {'sea': sea, 'land': land, 'green': green}
