import sys; sys.path.insert(0, __import__('os').path.dirname(__file__))
import liquid; from PIL import Image
U = {  # slug: (palette, seed, scale, warp)
 'automobile': ('amber', 3, 3.0, 0.5), 'poids-lourds': ('crimson', 11, 3.0, 0.55), 'moto': ('fire', 21, 3.2, 0.6),
 'agricole': ('olive', 5, 3.0, 0.5), 'nautisme': ('teal', 7, 3.0, 0.55), 'boites-ponts': ('steel', 13, 3.0, 0.5),
 'graisses': ('butter', 17, 2.6, 0.45), 'adblue': ('blue', 9, 3.0, 0.5), 'refroidissement': ('coolant', 15, 3.0, 0.55),
}
for slug, (pal, seed, sc, wp) in U.items():
    im = Image.fromarray(liquid.render(1200, 800, 0.0, pal, seed, scale=sc, warp=wp))
    im.save(f'out/u-{slug}.webp', quality=80, method=6)
Image.fromarray(liquid.render(1280, 720, 0.0, 'amber', 3, scale=3.0, warp=0.5)).save('out/hero-poster.jpg', quality=78, optimize=True, progressive=True)
# fond « conseils / pro » (sombre, très doux)
Image.fromarray(liquid.render(1600, 600, 0.0, 'amber', 29, scale=2.4, warp=0.4, gloss=0.7)).save('out/band.webp', quality=74, method=6)
print('ok')
