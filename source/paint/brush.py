"""The brushes, papers and inks every look is painted with. Everything repeats without a seam: noise is made in circles,
and whatever is drawn over one edge comes back in at the other. Only numpy and opencv are needed; nothing is downloaded."""
import cv2, numpy as np

S = 2  # everything is drawn twice as large and made smaller at the end, so that every edge is soft

def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32)

def noise(n, size, seed, stretch=(1, 1)):
    """Clouds of about `size` pixels, 0 to 1. `stretch`: (down, across), for grain that runs one way."""
    r = np.random.default_rng(seed); f = np.fft.fft2(r.standard_normal((n, n)))
    y, x = np.meshgrid(np.fft.fftfreq(n) * stretch[0], np.fft.fftfreq(n) * stretch[1], indexing='ij')
    a = np.fft.ifft2(f * np.exp(-2 * (np.pi * size / 2.6) ** 2 * (x * x + y * y))).real
    lo, hi = np.percentile(a, (1, 99)); return np.clip((a - lo) / (hi - lo), 0, 1).astype(np.float32)

def clouds(n, size, seed, deep=4, stretch=(1, 1)):
    """Clouds with smaller clouds in them, as in paper, dye and washes."""
    a = sum(noise(n, max(size / 2 ** i, .7), seed + i, stretch) / 1.8 ** i for i in range(deep)); lo, hi = np.percentile(a, (1, 99)); return np.clip((a - lo) / (hi - lo), 0, 1)

def step(a, b, x): t = np.clip((x - a) / (b - a + 1e-9), 0, 1); return t * t * (3 - 2 * t)

def mix(a, b, m):
    a, b = (np.asarray(v, np.float32) for v in (a, b)); return a * (1 - m[..., None]) + b * m[..., None]

def tone(t, stops):
    """0 to 1 into a row of colours."""
    c = np.array([rgb(s) for s in stops]); t = np.clip(t, 0, 1) * (len(c) - 1); i = np.minimum(t.astype(int), len(c) - 2); f = (t - i)[..., None]; return c[i] * (1 - f) + c[i + 1] * f

class Sheet:
    """A sheet to draw on in one ink. What leaves at one side comes back at the other."""
    def __init__(self, n): self.n, self.m = n, np.zeros((n * S, n * S), np.uint8)
    def _round(self, pts):
        p = np.asarray(pts, np.float32); n = self.n; lo, hi = p.min(0) - 40, p.max(0) + 40
        for dx in (-n, 0, n):
            for dy in (-n, 0, n):
                if hi[0] + dx > 0 and lo[0] + dx < n and hi[1] + dy > 0 and lo[1] + dy < n: yield np.round((p + (dx, dy)) * S * 16).astype(np.int32)
    def fill(self, pts, v=255):
        for p in self._round(pts): cv2.fillPoly(self.m, [p.reshape(-1, 1, 2)], v, cv2.LINE_AA, 4)
        return self
    def line(self, pts, w, v=255, closed=False):
        for p in self._round(pts): cv2.polylines(self.m, [p.reshape(-1, 1, 2)], closed, v, max(1, int(round(w * S))), cv2.LINE_AA, 4)
        return self
    def dot(self, x, y, r, v=255):
        a = np.linspace(0, 2 * np.pi, max(12, int(r * 3)), endpoint=False); return self.fill(np.stack([x + r * np.cos(a), y + r * np.sin(a)], 1), v)
    def stroke(self, pts, widths, v=255):
        """A stroke that swells and thins: `widths` along the way."""
        p = np.asarray(pts, np.float32); d = np.gradient(p, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True) + 1e-6; q = np.stack([-d[:, 1], d[:, 0]], 1) * (np.asarray(widths, np.float32)[:, None] / 2)
        return self.fill(np.concatenate([p + q, (p - q)[::-1]]), v)
    def ink(self): return cv2.resize(self.m, (self.n, self.n), interpolation=cv2.INTER_AREA).astype(np.float32) / 255

def pressed(ink, seed, rough=.35, size=2.2, worn=.0):
    """Ink from a block or a plate: the edge creeps a little, and here and there the ink did not take. """
    n = ink.shape[0]; t = np.tile(ink, (3, 3)); soft = cv2.GaussianBlur(t, (0, 0), .9)[n:2 * n, n:2 * n]
    a = step(.5 - .16, .5 + .16, soft + (noise(n, size, seed) - .5) * rough)
    return a * (1 - worn * step(.62, .8, clouds(n, 26, seed + 9)) * step(.35, .7, noise(n, 1.5, seed + 5)))

def blur(a, s):
    n = a.shape[0]; t = np.tile(a, (3, 3) if a.ndim == 2 else (3, 3, 1)); return cv2.GaussianBlur(t, (0, 0), s)[n:2 * n, n:2 * n]

def light(h, deep):
    """The light from the upper left over a surface of this height."""
    return (np.roll(h, (1, 1), (0, 1)) - np.roll(h, (-1, -1), (0, 1))) * -deep

def curve(*p, n=24):
    """A smooth line through points (Catmull-Rom)."""
    p = np.asarray(p, np.float32); q = np.concatenate([p[:1], p, p[-1:]]); out = []
    for i in range(1, len(q) - 2):
        t = np.linspace(0, 1, n, endpoint=i == len(q) - 3)[:, None]; a, b, c, d = q[i - 1:i + 3]
        out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * b - a - 3 * c + d) * t ** 3))
    return np.concatenate(out)

def leaf(x, y, long, wide, turn, bend=.12, n=18):
    t = np.linspace(0, 1, n); w = np.sin(np.pi * t ** .8) * wide / 2; mid = np.stack([t * long, np.sin(np.pi * t) * long * bend], 1); up = np.stack([np.zeros(n), w], 1)
    p = np.concatenate([mid + up, (mid - up)[::-1]]); c, s = np.cos(turn), np.sin(turn); return p @ np.array([[c, s], [-s, c]]) + (x, y)

def scatter(n, apart, seed, tries=9000):
    """Spots spread evenly but by hand: never two closer than `apart`, over the edges too."""
    r = np.random.default_rng(seed); out = []
    for p in r.uniform(0, n, (tries, 2)):
        if not out: out.append(p); continue
        d = np.abs(np.array(out) - p); d = np.minimum(d, n - d)
        if (d ** 2).sum(1).min() > apart ** 2: out.append(p)
    return np.array(out)

def picture(a): return np.clip(a, 0, 255).astype(np.uint8)
