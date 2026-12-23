"""Mandalas drawn by hand, with a pen, by Pooja J. Takudage (instagram.com/mandalas_by_poojatakudage).
Her drawings are laid on midnight water as they are: every line is hers. Only the colours of the paper below them change."""
import os
import cv2, numpy as np
from brush import *

HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.join(HERE, '..', '..', 'art', 'pooja-takudage'); SIZE = 1024
def drawing(k):
    """Her ink (0 to 1), and the paper it stands on: everything inside the outline."""
    a = cv2.imread(os.path.join(ART, f'mandala-{k}.png'), cv2.IMREAD_UNCHANGED)[..., 3].astype(np.float32) / 255; n = a.shape[0]
    wall = cv2.dilate((a > .35).astype(np.uint8), np.ones((5, 5), np.uint8)); big = cv2.copyMakeBorder(wall, 4, 4, 4, 4, cv2.BORDER_CONSTANT, value=0); cv2.floodFill(big, np.zeros((n + 10, n + 10), np.uint8), (0, 0), 2)
    return a, cv2.erode((big[4:-4, 4:-4] != 2).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(np.float32)
def turned(a, wide, turn): n = a.shape[0]; m = cv2.getRotationMatrix2D((n / 2, n / 2), turn, 1); a = cv2.warpAffine(a, m, (n, n), flags=cv2.INTER_CUBIC); return np.clip(cv2.resize(a, (wide, wide), interpolation=cv2.INTER_AREA), 0, 1)
def places(sizes, seed, gap=12):
    """Room for all of them on a sheet that closes on itself, found by letting them push each other away."""
    r = np.random.default_rng(seed); best = None
    for _ in range(60):
        p = r.uniform(0, SIZE, (len(sizes), 2))
        for step_ in range(500):
            worst = 0
            for i in range(len(sizes)):
                for j in range(i):
                    d = (p[i] - p[j] + SIZE / 2) % SIZE - SIZE / 2; far = np.hypot(*d) + 1e-6; miss = (sizes[i] + sizes[j]) / 2 + gap - far
                    if miss > 0: worst = max(worst, miss); p[i] += d / far * miss * .5; p[j] -= d / far * miss * .5
            if worst < .5: break
        if best is None or worst < best[0]: best = (worst, p % SIZE)
        if worst < .5: break
    return best[1]
def lay(what, sheet, x, y):
    w = what.shape[0]; ys, xs = (np.arange(w) + int(y - w / 2)) % SIZE, (np.arange(w) + int(x - w / 2)) % SIZE; sheet[np.ix_(ys, xs)] = np.maximum(sheet[np.ix_(ys, xs)], what)

def mandala_ink():
    n = SIZE; ink, paper, heart = (np.zeros((n, n), np.float32) for _ in range(3)); sizes = [560, 392, 372, 300, 286, 150, 132]; which = [1, 5, 2, 4, 3, 2, 5]; r = np.random.default_rng(5)
    for (x, y), wide, k in zip(places(sizes, 3), sizes, which):
        a, p = drawing(k); t = r.uniform(0, 360); a, p = turned(a, wide, t), turned(p, wide, t); lay(a * p, ink, x, y); lay(p, paper, x, y); d = np.hypot(*np.mgrid[-1:1:wide * 1j, -1:1:wide * 1j]); lay(p * np.clip(1 - d, 0, 1), heart, x, y)
    beads = Sheet(n)
    for x, y in scatter(n, 34, 8):
        if paper[int(y) % n, int(x) % n] < .1 and cv2.blur(paper, (1, 1))[int(y) % n, int(x) % n] < .1: beads.dot(x, y, r.choice([1.6, 2.2, 3]))
    night = tone(clouds(n, 200, 1) * .7 + noise(n, 2, 2) * .12, ['#0F1430', '#141A3C', '#192148', '#1F2954'])
    sheet = tone(heart * .9 + noise(n, 60, 3) * .1, ['#4C5F9C', '#6272AA', '#8E86A8', '#C59C86', '#E0B77A'])  # blue at the rim, and a warm middle
    sea = mix(night, sheet, paper * .8); sea = mix(sea, rgb('#0E1230'), ink * .92); sea = mix(sea, rgb('#D9B679'), beads.ink() * (1 - paper) * .7)
    land = tone(clouds(n, 170, 3) * .7 + noise(n, 1.5, 4) * .14, ['#FFFAEF', '#FBF3E2', '#F4E8D0'])
    m = 768; green = tone(clouds(m, 120, 5) * .8, ['#D3DDB8', '#C0CEA0', '#ACBD8A']); lines = np.zeros((m, m), np.float32)
    for k, x, y, wide in ((1, 190, 190, 330), (4, 574, 200, 320), (5, 200, 574, 320), (2, 574, 574, 330)):
        a, p = drawing(k); a = turned(a * p, wide, r.uniform(0, 360)); ys, xs = (np.arange(wide) + y - wide // 2) % m, (np.arange(wide) + x - wide // 2) % m; lines[np.ix_(ys, xs)] = np.maximum(lines[np.ix_(ys, xs)], a)
    return {'sea': sea, 'land': land, 'green': mix(green, rgb('#3F6B45'), lines * .42)}
