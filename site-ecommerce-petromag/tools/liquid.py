"""Rendu d'un liquide (huile) brillant, par code : champ de hauteur déformé + éclairage spéculaire.
Le temps est périodique (cos/sin d'entiers) => la vidéo boucle sans couture."""
import numpy as np, math, sys, subprocess, os
from PIL import Image

PALETTES = {  # 4 teintes : fond profond -> ombre -> corps -> lumière
    'amber':   [(0.02,0.01,0.00), (0.30,0.10,0.00), (0.95,0.52,0.04), (1.00,0.90,0.55)],
    'crimson': [(0.03,0.00,0.01), (0.34,0.03,0.04), (0.88,0.20,0.10), (1.00,0.72,0.45)],
    'fire':    [(0.03,0.01,0.00), (0.40,0.10,0.00), (1.00,0.42,0.05), (1.00,0.85,0.50)],
    'olive':   [(0.01,0.03,0.00), (0.10,0.22,0.02), (0.62,0.68,0.08), (1.00,0.95,0.55)],
    'teal':    [(0.00,0.02,0.03), (0.00,0.20,0.26), (0.05,0.65,0.72), (0.75,1.00,0.98)],
    'steel':   [(0.01,0.01,0.03), (0.13,0.10,0.30), (0.50,0.40,0.85), (0.90,0.88,1.00)],
    'butter':  [(0.03,0.02,0.00), (0.30,0.20,0.02), (0.92,0.70,0.12), (1.00,0.97,0.70)],
    'blue':    [(0.00,0.01,0.04), (0.02,0.14,0.36), (0.12,0.52,0.95), (0.80,0.95,1.00)],
    'coolant': [(0.00,0.03,0.02), (0.00,0.24,0.14), (0.10,0.78,0.42), (0.85,1.00,0.85)],
}

def ramp(v, stops):
    v = np.clip(v, 0, 1) * 3.0
    i = np.minimum(v.astype(np.int32), 2)
    f = (v - i)[..., None]
    s = np.array(stops, dtype=np.float32)
    return s[i] * (1 - f) + s[i + 1] * f

def field(w, h, th, seed, scale, warp):
    rng = np.random.RandomState(seed)
    asp = w / h
    x = np.linspace(0, asp, w, dtype=np.float32)[None, :].repeat(h, 0) * scale
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None].repeat(w, 1) * scale
    ph = rng.uniform(0, 6.283, 16)
    # déformation de domaine (donne l'aspect fluide / tourbillons)
    for k in range(3):
        a, b = rng.uniform(0.8, 1.7, 2)
        n1, n2 = rng.randint(1, 3, 2)
        dx = np.sin(a * y + ph[4*k] + n1 * th) + 0.5 * np.sin(1.9 * a * x + ph[4*k+1] - n2 * th)
        dy = np.sin(b * x + ph[4*k+2] - n2 * th) + 0.5 * np.sin(1.7 * b * y + ph[4*k+3] + n1 * th)
        x, y = x + warp * dx, y + warp * dy
    hgt = 0.5 * np.sin(1.3 * x + 0.9 * y + ph[12]) + 0.3 * np.sin(2.1 * x - 1.7 * y + ph[13] + th) \
        + 0.2 * np.sin(3.3 * y + 1.1 * x + ph[14] - th) \
        + 0.07 * np.sin(7.3 * x + 3.1 * y + ph[15] + 2 * th) + 0.05 * np.sin(11.0 * y - 5.2 * x + ph[11] - 2 * th)
    return hgt * 0.5 + 0.5

def render(w, h, t, pal, seed=3, scale=2.6, warp=0.55, gloss=1.0, dark_left=0.0):
    th = 2 * math.pi * t
    H = field(w, h, th, seed, scale, warp)
    gy, gx = np.gradient(H)
    k = 34.0 * h / 720.0 * 4.0
    nx, ny = -gx * k * (720.0 / h), -gy * k * (720.0 / h)
    nz = np.ones_like(nx)
    inv = 1 / np.sqrt(nx*nx + ny*ny + nz*nz)
    nx, ny, nz = nx*inv, ny*inv, nz*inv
    # lumière principale + contre-jour doux
    def spec(L, p):
        L = np.array(L, dtype=np.float32); L /= np.linalg.norm(L)
        Hv = L + np.array([0, 0, 1], dtype=np.float32); Hv /= np.linalg.norm(Hv)
        return np.clip(nx*Hv[0] + ny*Hv[1] + nz*Hv[2], 0, 1) ** p
    s1 = spec((-0.5, -0.6, 0.7), 90) * 0.95 * gloss
    s2 = spec((0.7, 0.4, 0.6), 40) * 0.35 * gloss
    diff = np.clip(0.55 * nx * 0.4 + 0.55 * (-ny) * 0.5 + nz * 0.55, 0, 1)
    body = np.clip(0.18 + 0.62 * H + 0.45 * (diff - 0.5), 0, 1)
    col = ramp(body, PALETTES[pal])
    # absorption : les creux sont plus sombres et plus saturés (épaisseur de liquide)
    col *= (0.55 + 0.7 * H)[..., None]
    col += (s1 + s2)[..., None] * np.array([1.0, 0.93, 0.82], dtype=np.float32)
    # vignette + assombrissement latéral (lisibilité du texte)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    xn, yn = xx / w, yy / h
    vig = 1 - 0.55 * ((xn - 0.5) ** 2 * 1.6 + (yn - 0.5) ** 2 * 1.2)
    col *= vig[..., None]
    if dark_left:
        col *= (1 - dark_left * np.clip(1.15 - xn * 1.6, 0, 1))[..., None]
    col = col ** (1 / 1.08)
    return (np.clip(col, 0, 1) * 255).astype(np.uint8)

if __name__ == '__main__':
    out = sys.argv[1]
    mode = sys.argv[2]
    if mode == 'still':
        pal, seed, w, h = sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
        Image.fromarray(render(w, h, 0.0, pal, seed)).save(out)
