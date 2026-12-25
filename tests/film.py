# Assemble l'animation du README : python film.py dossier/film sortie.webp [images/s] [largeur] [qualité]
import sys, os, bisect
from PIL import Image
d, out = sys.argv[1:3]; fps, w, q = [int(x) for x in (sys.argv[3:] + ['12', '960', '62'][len(sys.argv) - 3:])]
t, L = 0.0, []
for l in open(os.path.join(d, 'liste.txt')):
    k, v = l.split(' ', 1)
    if k == 'file': f = v.strip().strip("'")
    else:
        im = Image.open(os.path.join(d, f))
        if im.width >= 1280 and im.height >= 720: L.append((t, f))
        t += float(v)
T = [a for a, _ in L]; print(len(L), 'images', round(T[0], 2), '->', round(T[-1], 2), 's, plus grand trou', round(max(b - a for a, b in zip(T, T[1:])), 2))
n = int((T[-1] - T[0]) * fps); F = [Image.open(os.path.join(d, L[max(0, bisect.bisect_right(T, T[0] + i / fps) - 1)][1])).convert('RGB').crop((0, 0, 1280, 720)).resize((w, w * 9 // 16), Image.LANCZOS) for i in range(n)]
F[0].save(out, save_all=True, append_images=F[1:], duration=[round(1000 / fps)] * (n - 1) + [2200], loop=0, quality=q, method=4); print(n, 'images,', os.path.getsize(out) // 1024, 'Ko')
