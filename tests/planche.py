# Planches de contrôle : python planche.py dossier sortie_prefixe [noms...]
import sys, os
from PIL import Image, ImageDraw
d, out, names = sys.argv[1], sys.argv[2], sys.argv[3:]
names = names or sorted(f[:-4] for f in os.listdir(d) if f.endswith('.jpg'))
W, H, n = 940, 529, 8
for p in range(0, len(names), n):
    L = names[p:p+n]; S = Image.new('RGB', (W*2, (H+18)*((len(L)+1)//2)), (20, 20, 20)); g = ImageDraw.Draw(S)
    for i, k in enumerate(L):
        im = Image.open(f'{d}/{k}.jpg').resize((W, H)); x, y = i % 2*W, i//2*(H+18); S.paste(im, (x, y+18)); g.text((x+4, y+3), k, fill=(255, 255, 0))
    S.save(f'{out}{p//n}.jpg', quality=84); print(p//n, L)
