"""Boucles et planches : choisit dans une suite d'images détourées le passage qui se referme le mieux, puis range les images dans game/assets/anim/.
   Les descriptions sont gardées dans art/film.json ; game/assets/anim.js en est tiré."""
import json, os, re, time, numpy as np, cv2
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); RAC = os.path.join(ICI, '..', '..'); SORTIE = os.path.join(RAC, 'game', 'assets'); REG = os.path.join(RAC, 'art', 'film.json')


def vignettes(F, h=96):
    """petites images prémultipliées, pour comparer les poses"""
    R = []
    for f in F:
        a = f[..., 3:].astype(np.float32) / 255; p = np.dstack([f[..., :3].astype(np.float32) * a, a * 255]); R.append(cv2.resize(p, (max(8, round(f.shape[1] * h / f.shape[0])), h), interpolation=cv2.INTER_AREA).reshape(-1))
    return np.stack(R)


def ecarts(V):
    n = (V * V).sum(1); return np.sqrt(np.maximum(0, n[:, None] + n[None] - 2 * V @ V.T) / V.shape[1])


def boucle(F, mini, maxi, d0=0, d1=None, pas=1):
    """(i, j) : la boucle va de i à j - 1, et l'image j ressemble à l'image i, avec le même élan"""
    V = vignettes(F); D = ecarts(V); n = len(F); d1 = d1 or n; best = (1e9, 0, 0)
    for i in range(d0, d1, pas):
        for j in range(i + mini, min(d1, i + maxi + 1)):
            if j >= n: break
            s = D[i, j]; m = 1
            if i > 0 and j > 0: s += D[i - 1, j - 1]; m += 1
            if i + 1 < n and j + 1 < n: s += D[i + 1, j + 1]; m += 1
            s /= m
            if s < best[0]: best = (float(s), i, j)
    mv = float(np.mean([D[k, k + 1] for k in range(best[1], best[2] - 1)])); return best, mv


def choisit(F, mini, maxi, d0=0, d1=None):
    """la boucle la plus longue parmi celles qui se referment bien ; à défaut un aller-retour entre deux poses calmes. Rend (images, aller-retour, note)"""
    V = vignettes(F); D = ecarts(V); n = len(F); d1 = min(d1 or n, n); mv = float(np.mean([D[k, k + 1] for k in range(d0, d1 - 1)])); L = []
    for i in range(d0, d1):
        for j in range(i + mini, min(d1, i + maxi + 1)):
            s = [D[i, j]] + ([D[i - 1, j - 1]] if i else []) + ([D[i + 1, j + 1]] if j + 1 < n else []); L.append((float(np.mean(s)) - .012 * mv * (j - i), i, j, float(np.mean(s))))
    b = min(L) if L else None
    if b and b[3] < max(1.6 * mv, 2.2): return F[b[1]:b[2]], 0, (b[1], b[2], round(b[3], 2), round(mv, 2))
    v = [np.mean([D[k, k + 1] for k in range(max(0, k0 - 1), min(n - 1, k0 + 1))]) for k0 in range(n)]; i = min(range(d0, d0 + 6), key=lambda k: v[k]); j = min(range(min(d1 - 1, i + mini), min(d1, i + maxi)), key=lambda k: v[k]); return F[i:j + 1], 1, (i, j, round(b[3], 2) if b else -1, round(mv, 2))


def reech(F, i, j, n):
    """n images régulièrement réparties dans [i, j["""
    return [F[min(len(F) - 1, int(round(i + k * (j - i) / n)))] for k in range(n)]


def note(f):
    """modifie art/film.json et refait anim.js ; un verrou évite que deux fabrications en parallèle s'écrasent"""
    v = REG + '.verrou'
    for _ in range(600):
        try: os.mkdir(v); break
        except (FileExistsError, PermissionError): time.sleep(.05)
    try:
        R = json.load(open(REG)) if os.path.exists(REG) else {'anim': {}, 'cine': {}}; f(R); json.dump(R, open(REG, 'w'), indent=0, sort_keys=True); ecrit(R)
    finally: os.rmdir(v)


def pack(base, clip, F, info, fps, H=None, unique=0, tenue=None, q=82, va=0, net=0., seuil=0.):
    """range les images dans une planche ; rogne au plus juste ; H : hauteur voulue du personnage"""
    suite = None
    if seuil:  # une image presque pareille à une image déjà rangée n'est pas répétée : la suite dit laquelle montrer à chaque pas
        D = ecarts(vignettes(F)); G, suite = [], []
        for i in range(len(F)):
            j = min(range(len(G)), key=lambda q: D[i, G[q]]) if G else -1
            if j < 0 or D[i, G[j]] > seuil: G.append(i); j = len(G) - 1
            suite.append(j)
        F = [F[i] for i in G]
    k = (H or info['H']) / info['H']; A = np.max([f[..., 3] for f in F], 0); ys, xs = np.where(A > 24); m = 2
    x0, x1, y0, y1 = max(0, xs.min() - m), min(A.shape[1], xs.max() + 1 + m), max(0, ys.min() - m), min(A.shape[0], ys.max() + 1 + m)
    w, h = round((x1 - x0) * k), round((y1 - y0) * k); n = len(F); cols = max(1, min(n, round((n * h / w) ** .5))); cols = min(cols, 4000 // w); lig = -(-n // cols)
    S = Image.new('RGBA', (cols * w, lig * h))
    for i, f in enumerate(F):
        c = f[y0:y1, x0:x1]; im = premul_redim(c, w, h, net); S.paste(im, (i % cols * w, i // cols * h))
    os.makedirs(os.path.join(SORTIE, 'anim'), exist_ok=True); p = os.path.join(SORTIE, 'anim', f'{base}_{clip}.webp'); S.save(p, quality=q, method=5, alpha_quality=75)
    d = {'n': n, 'fps': fps, 'cols': cols, 'w': w, 'h': h, 'ax': round((info['ax'] - x0) * k, 1), 'ay': round((info['ay'] - y0) * k, 1), 'H': round(info['H'] * k, 1)}
    if unique: d['m'] = 1; d['k'] = tenue if tenue is not None else n - 1
    if va: d['z'] = 1
    if suite: d['s'] = suite
    note(lambda R: R['anim'].setdefault(base, {}).__setitem__(clip, d))
    print(f'{base}_{clip}: {n} images {w}x{h}, planche {S.size}, {os.path.getsize(p) // 1024} Ko'); return d


def premul_redim(c, w, h, net=0.):
    """change de taille sans liseré ; net : renforce le trait et resserre les bords (prises en 480p)"""
    if (c.shape[1], c.shape[0]) == (w, h) and not net: return Image.fromarray(c)
    a = c[..., 3:].astype(np.float32) / 255; p = np.dstack([c[..., :3] * a, a]); r = cv2.resize(p, (w, h), interpolation=cv2.INTER_AREA if w < c.shape[1] else cv2.INTER_LANCZOS4)
    if net: r[..., :3] += net * (r[..., :3] - cv2.GaussianBlur(r[..., :3], (0, 0), 1.6))
    a = np.clip(r[..., 3:], 0, 1); C = np.clip(r[..., :3] / np.maximum(a, 1e-3), 0, 255)
    if net: a = np.clip((a - .18) / .64, 0, 1)
    return Image.fromarray(np.dstack([C, a * 255]).astype(np.uint8))


def ecrit(R=None):
    R = R or json.load(open(REG)); j = lambda o: re.sub(r'"([a-z_0-9A-Z]+)":', r'\1:', json.dumps(o, separators=(',', ':')))
    with open(os.path.join(SORTIE, 'anim.js'), 'w', encoding='utf8', newline='\n') as f:
        f.write('/* fabriqué par art/tools/film_pack.py : planches animées des personnages, boucles vidéo des décors */\nconst ANIM={\n' + ',\n'.join(f'{b}:{j(c)}' for b, c in sorted(R['anim'].items())) + '};\nconst CINEMA=' + j(R['cine']) + ';\n')
