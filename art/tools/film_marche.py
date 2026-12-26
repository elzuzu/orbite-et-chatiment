"""Marche de profil du héros, redessinée image par image.
     python art/tools/film_marche.py <dossier> poses     fabrique les poses de guidage : le vrai buste du héros, toujours à la même taille, et des membres schématiques placés par le calcul
     python art/tools/film_marche.py <dossier> planche   assemble les dessins finis en planche hero_mc et refait les images fixes de secours hero_walk_*
   Entre les deux, un générateur d'images redessine les membres de poses1..8.png sans toucher au buste et rend dessins1..8.png (consigne : film_marche.txt).
   <dossier>/profil.png est le héros debout, de profil, avec sa transparence."""
import sys, os, math, json, numpy as np, cv2
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from film_detoure import detoure, couleur
from film_pack import pack, premul_redim, SORTIE
N, HAUT, SOL, HANCHE = 12, 897, 1015, (195, 635)  # temps par cycle ; dans profil.png : taille du héros, semelles, hanche
REPERE = 194.6, 1018.6, 900  # dans profil.png : point du sol et taille retenus pour les autres planches du héros (hero_rc), pour qu'il ne change pas de taille en s'arrêtant
CYCLE = 790; PAS = CYCLE / N; OS = 154; DX = 60  # distance parcourue par cycle ; longueur de la cuisse et du tibia ; marge à gauche
TEMPS = [t for t in range(N)] + [t + .5 for t in range(N)]  # instants dessinés : planches 1 à 4 pour les temps pleins, 5 à 8 pour les intermédiaires
K, CASE, YSOL = 800 / HAUT, 512, 940  # échelle, largeur de case et ligne de sol des planches
TUR, TURF, VIO, VIOF, ROUGE, BRUN, PEAU, PEAUF, OR, NOIR = (66, 168, 160), (48, 130, 126), (112, 88, 130), (84, 66, 100), (178, 58, 62), (122, 82, 44), (240, 190, 155), (205, 155, 125), (226, 120, 50), (25, 20, 25)


def rot(p, d): c, s = math.cos(math.radians(d)), math.sin(math.radians(d)); return p[0] * c - p[1] * s, p[0] * s + p[1] * c


def buste(ref):
    """le héros debout sans son bras ni ses jambes"""
    b = Image.new('RGBA', (560, 1105), (0, 0, 0, 0)); b.paste(ref, (0, 0)); d = ImageDraw.Draw(b)
    d.polygon([(136, 372), (158, 366), (186, 378), (204, 408), (206, 470), (198, 520), (202, 632), (136, 628), (128, 560), (132, 430)], fill=TUR + (255,)); d.polygon([(130, 434), (204, 437), (203, 468), (130, 464)], fill=OR + (255,))
    d.line([(152, 368), (182, 376), (204, 405), (212, 450), (202, 505)], fill=(45, 45, 50, 255), width=17, joint='curve'); d.line([(132, 560), (136, 628), (204, 636)], fill=NOIR + (255,), width=4)
    a = np.array(b); a[640:] = 0; a[628:640, :130] = 0; return Image.fromarray(a)


def tube(d, p, q, r0, r1, c):
    for e, k in ((3, NOIR), (0, c)):
        x, y = q[0] - p[0], q[1] - p[1]; n = math.hypot(x, y) or 1; u, v = -y / n, x / n
        d.polygon([(p[0] + u * (r0 + e), p[1] + v * (r0 + e)), (q[0] + u * (r1 + e), q[1] + v * (r1 + e)), (q[0] - u * (r1 + e), q[1] - v * (r1 + e)), (p[0] - u * (r0 + e), p[1] - v * (r0 + e))], fill=k)
        for (cx, cy), r in ((p, r0 + e), (q, r1 + e)): d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=k)


def pied(t):
    """cheville (x, hauteur) et inclinaison de la chaussure, pointe en bas si positive ; t : temps écoulés depuis que le talon touche le sol.
       Tant que le pied porte, il recule exactement à la vitesse du sol : il ne glisse pas."""
    t %= N; ta = 142; plante = ta + 92 - PAS * t
    if t <= 6.5:
        I = (-22, 0, 0, 0, 3, 24, 44, 50); k = int(t); i = I[k] + (I[k + 1] - I[k]) * (t - k)
        if i < 0: o = rot((32, -78), i); return ta - PAS * t + o[0], -o[1], i
        o = rot((-60, -78), i); return plante + o[0], -o[1] + 30 * math.sin(math.radians(i)), i
    P = {6.5: (-165, 100, 50), 7: (-168, 122, 56), 8: (-100, 152, 44), 9: (-6, 136, 16), 10: (82, 108, -6), 11: (144, 98, -20), 12: (142, 84, -22)}
    j, m = max(k for k in P if k <= t), min(k for k in P if k > t); f = (t - j) / (m - j); return tuple(a + (b - a) * f for a, b in zip(P[j], P[m]))


def jambe(d, h, t, tissu, cuir):
    x, y, i = pied(t); a = (HANCHE[0] + DX + x, SOL - y); u, v = a[0] - h[0], a[1] - h[1]; b = math.acos(min(1, math.hypot(u, v) / 2 / OS)); g = math.atan2(v, u) - b; g = (h[0] + OS * math.cos(g), h[1] + OS * math.sin(g))
    tube(d, h, g, 40, 31, tissu); tube(d, g, (a[0] + (g[0] - a[0]) * .12, a[1] + (g[1] - a[1]) * .12), 31, 30, tissu); B = lambda L: [(a[0] + rot(p, i)[0], a[1] + rot(p, i)[1]) for p in L]
    d.polygon(B([(-31, -34), (28, -34), (34, 8), (70, 30), (90, 52), (90, 78), (-33, 78), (-35, 30)]), fill=cuir, outline=NOIR, width=4); d.line(B([(-33, 70), (90, 70)]), fill=NOIR, width=5)


def bras(d, e, t, tissu, peau):
    w = math.cos(2 * math.pi * t / N); a = math.radians(2 - 25 * w); b = a + math.radians(24 - 12 * w); v = lambda q, l, p: (p[0] + math.sin(q) * l, p[1] + math.cos(q) * l)
    c = v(a, 118, e); p = v(b, 112, c); tube(d, p, v(b, 40, p), 15, 17, peau); tube(d, e, c, 34, 28, tissu); tube(d, c, p, 28, 25, tissu)


def baisse(t): return 14 + 7 * math.cos(2 * math.pi * (t - .5) / 6)  # le bassin descend un peu quand les jambes s'écartent


def pose(t, B, pli=2.):
    im = Image.new('RGBA', (560, 1105), (0, 0, 0, 0)); d = ImageDraw.Draw(im); y = baisse(t); h = (HANCHE[0] + DX, HANCHE[1] + y); o = rot((-20, -225), pli); s = (h[0] + o[0], h[1] + o[1])
    bras(d, (s[0] + 34, s[1] + 4), t + 6, TURF, PEAUF); jambe(d, h, t + 6, VIOF, BRUN); jambe(d, h, t, VIO, ROUGE)
    im.alpha_composite(B.rotate(-pli, resample=Image.BICUBIC, center=HANCHE).crop((0, 0, 560 - DX, 1105 - round(y))), (DX, round(y))); bras(d, s, t, TUR, PEAU); return im


def coin(j): return round(j * CASE + CASE / 2 - (HANCHE[0] + DX + 14) * K), round(YSOL - SOL * K)  # où tombe la pose j dans sa planche


def poses(dos):
    B = buste(Image.open(f'{dos}/profil.png'))
    for s in range(len(TEMPS) // 3):
        P = Image.new('RGB', (3 * CASE, 1024), (0, 255, 0))
        for j in range(3): f = pose(TEMPS[s * 3 + j], B); f = f.resize((round(f.width * K), round(f.height * K)), Image.LANCZOS); P.paste(f, coin(j), f)
        P.save(f'{dos}/poses{s + 1}.png')


def cale(g, m, j):
    """similitude qui ramène la tête dessinée exactement sur la tête de la pose, et transformation des couleurs vers celles d'origine"""
    x0, x1, y0, y1 = j * CASE + 190, j * CASE + 370, 150, 352; G, M = (cv2.cvtColor(i, cv2.COLOR_RGB2GRAY).astype(np.float32) for i in (g, m)); W = np.float32([[1, 0, x0], [0, 1, y0]])
    cc, W = cv2.findTransformECC(G[y0:y1, x0:x1], M, W, cv2.MOTION_AFFINE, (3, 200, 1e-6), None, 5); e = float(np.sqrt(abs(np.linalg.det(W[:, :2])))); c = W @ np.array([(x1 - x0) / 2, (y1 - y0) / 2, 1])
    return e, (c[0] - e * (x0 + x1) / 2, c[1] - e * (y0 + y1) / 2), cc


def planche(dos):
    F, X, Y, T = [], [], [], []
    for s in range(len(TEMPS) // 3):
        g, m = (np.array(Image.open(f'{dos}/{n}{s + 1}.png').convert('RGB')) for n in ('poses', 'dessins'))
        for j in range(3):
            e, (dx, dy), cc = cale(g, m, j); T.append((round(e, 4), round(dx, 1), round(dy, 1), round(cc, 3))); A = np.float32([[e, 0, dx], [0, e, dy]]); f = cv2.warpAffine(m, A, (m.shape[1], m.shape[0]), flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE); f = f[:, j * CASE:(j + 1) * CASE]
            q = g[:, j * CASE:(j + 1) * CASE]; F.append(f)
            for a, b, c, h in ((195, 350, 160, 345), (92, 178, 365, 545)):  # tête et sac : mêmes pixels des deux côtés
                for L, i in ((X, f), (Y, q)): L.append(cv2.GaussianBlur(i, (0, 0), 2)[c:h, a:b].reshape(-1, 3))
    print('calage (échelle, dx, dy, ressemblance) :', *T); X, Y = np.concatenate(X).astype(float), np.concatenate(Y).astype(float); k = (X[:, 1] - np.maximum(X[:, 0], X[:, 2]) < 25) & (Y[:, 1] - np.maximum(Y[:, 0], Y[:, 2]) < 25); X, Y = X[k], Y[k]
    C = np.array([np.polyfit(X[:, c], Y[:, c], 1) for c in range(3)]); print('couleurs :', C.round(3).tolist(), 'écart moyen', np.abs(X - Y).mean().round(2), '->', np.abs(X * C[:, 0] + C[:, 1] - Y).mean().round(2))
    R = []
    for f in F:
        d = detoure(f, 'vert', couleur([f])); n, lab, st, _ = cv2.connectedComponentsWithStats((d[..., 3] > 40).astype(np.uint8), connectivity=8); g = 1 + int(st[1:, 4].argmax()); m = cv2.dilate((lab == g).astype(np.uint8), np.ones((3, 3), np.uint8))  # le héros seul, sans poussières
        a = d[..., 3] * m; R.append(np.dstack([np.clip(d[..., :3] * C[:, 0] + C[:, 1], 0, 255).astype(np.uint8) * (a > 0)[..., None], a]))
    R = [R[i] for i in sorted(range(len(R)), key=lambda i: TEMPS[i])]; info = {'ax': coin(0)[0] + (REPERE[0] + DX) * K, 'ay': coin(0)[1] + REPERE[1] * K, 'H': REPERE[2] * K}; pack('hero', 'mc', R, info, 24, H=640, q=84)
    secours(R[::2], info)


def secours(R, info, h=668):
    """les images fixes hero_walk_*, montrées quand les animations sont coupées ou pas encore chargées"""
    k = h / info['H']; L = []
    for i, f in enumerate(R):
        ys, xs = np.where(f[..., 3] > 24); x0, x1, y0 = xs.min(), xs.max() + 1, ys.min(); y1 = round(info['ay']); w, H = round((x1 - x0) * k), round((y1 - y0) * k)
        premul_redim(f[y0:y1, x0:x1], w, H).save(os.path.join(SORTIE, f'hero_walk_{i}.webp'), quality=86, method=5); L.append({'w': w, 'h': H, 'ax': round(float((info['ax'] - x0) * k), 1), 'yb': int(y1)})
    p = os.path.join(SORTIE, 'meta.js'); M = json.loads(open(p, encoding='utf8').read()[len('const META='):].rstrip(';\n')); M['hero_walk'] = L
    with open(p, 'w', encoding='utf8') as o: o.write('const META=' + json.dumps(M, separators=(',', ':')) + ';\n')
    print('hero_walk', L[0], 'HK.walk =', round(L[0]['h'] / h, 3))


if __name__ == '__main__': {'poses': poses, 'planche': planche}[sys.argv[2]](sys.argv[1])
