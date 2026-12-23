from brush import light, noise
N = 768  # shown at half this size: 384 points on the screen before it repeats
def fibres(n, seed): return (light(noise(n, 1.7, seed) * .6 + noise(n, 5, seed + 1, (1, .25)) * .5, 26) + (noise(n, 1.1, seed + 2) - .5) * 9)[..., None]
