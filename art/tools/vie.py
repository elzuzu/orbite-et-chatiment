"""Repère les yeux des personnages (pour les faire cligner) et les étoiles des décors (pour les faire scintiller).
Écrit game/assets/yeux.js. Usage : python art/tools/vie.py [dossier où écrire des planches de contrôle]"""
import sys, json, os
sys.stdout.reconfigure(encoding='utf-8')
import numpy as np
import cv2
from PIL import Image, ImageDraw

A = os.path.join(os.path.dirname(__file__), '..', '..', 'game', 'assets') + os.sep
# centre approximatif de chaque œil, en pixels de l'image ; plus de deux valeurs = forme imposée (x, y, rx, ry haut, ry bas)
from yeux_reperes import REPERES, ETOILES_ZONES


def charge(n): return np.array(Image.open(f'{A}{n}.webp').convert('RGBA')).astype(np.float32)


def peau(im, cx, cy, rx, rt, rb):
    ry = (rt + rb) / 2; cy += (rb - rt) / 2
    h, w = im.shape[:2]; Y, X = np.mgrid[0:h, 0:w]; d = np.hypot((X - cx) / (rx + 1), (Y - cy) / (ry + 1))
    m = (d > 1.25) & (d < 2.1) & (im[:, :, 3] > 250) & (Y < cy + ry * 1.2); p = im[m][:, :3]
    if len(p) < 8: return np.array([128., 128., 128.])
    L = p.mean(1); q = p[(L >= np.percentile(L, 45)) & (L <= np.percentile(L, 85))]; return np.median(q, 0) * .95


def oeil(im, cx, cy, R):
    """boîte de la partie blanche de l'œil autour du centre donné"""
    x0, y0, x1, y1 = int(cx - R), int(cy - R * .8), int(cx + R), int(cy + R * .8); c = im[max(0, y0):y1, max(0, x0):x1]; y0, x0 = max(0, y0), max(0, x0)
    mn, mx = c[:, :, :3].min(2), c[:, :, :3].max(2); b = ((mn > 178) & (mx - mn < 60)).astype(np.uint8)
    n, lab, st, ce = cv2.connectedComponentsWithStats(b, connectivity=8); ok = np.zeros_like(b)
    for i in range(1, n):
        if st[i][4] < 5: continue
        px = np.argwhere(lab == i); dm = np.hypot((px[:, 1] + x0 - cx) / 1.2, px[:, 0] + y0 - cy).min()
        if dm < R * .55 and not (st[i][0] == 0 or st[i][1] == 0 or st[i][0] + st[i][2] == b.shape[1] or st[i][1] + st[i][3] == b.shape[0]): ok[lab == i] = 1
    if ok.sum() < 12: return None
    ys, xs = np.where(ok); a, d, e, f = xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0
    l = np.array([np.ptp(np.where(q)[0]) if q.any() else 0 for q in ok[ys.min():ys.max() + 1]]); cy = np.where(l >= .9 * l.max())[0].mean() + e  # ligne la plus large
    return [(a + d) / 2 + .5, cy + .5, (d - a) / 2 + 1.8, cy - e + 2, f - cy + 2]


def main():
    ctl = sys.argv[1] if len(sys.argv) > 1 else None; out = {}; cases = []
    for base, L in REPERES.items():
        F = {}
        for i0, pts in L.items():
            im = charge(f'{base}_{i0}'); R = L_R.get(base, 17); E = []
            for p in pts:
                e = list(p) if len(p) == 5 else list(p) + [p[3]] if len(p) == 4 else oeil(im, *p, R)
                if e is None: print('  œil non trouvé', base, i0, p); continue
                E.append(e)
            F[i0] = E
        if base.startswith('npc') and F.get(0):  # mêmes yeux dans les autres images : on suit le visage
            im0 = charge(f'{base}_0'); E = F[0]; fixe = [len(p) > 2 for p in REPERES[base][0]]
            a, b = min(e[0] - e[2] for e in E) - 12, max(e[0] + e[2] for e in E) + 12; c, d = min(e[1] - e[3] for e in E) - 9, max(e[1] + e[4] for e in E) + 14
            a, b, c, d = map(int, (max(0, a), b, max(0, c), d)); T = cv2.cvtColor(im0[c:d, a:b, :3].astype(np.uint8), cv2.COLOR_RGB2GRAY)
            for i in (1, 2):
                im = charge(f'{base}_{i}'); g = cv2.cvtColor(im[:, :, :3].astype(np.uint8), cv2.COLOR_RGB2GRAY); best = (0,)
                for s in (.94, .97, 1, 1.03, 1.06):
                    t = cv2.resize(T, None, fx=s, fy=s); z = g[:int(im.shape[0] * .75)]
                    if t.shape[0] >= z.shape[0] or t.shape[1] >= z.shape[1]: continue
                    r = cv2.matchTemplate(z, t, cv2.TM_CCOEFF_NORMED); _, v, _, q = cv2.minMaxLoc(r)
                    if v > best[0]: best = (v, q, s)
                if best[0] < .62: continue
                v, q, s = best; N = []
                for e, fx in zip(E, fixe):
                    x, y = q[0] + (e[0] - a) * s, q[1] + (e[1] - c) * s; w = [x, y] + [v * s for v in e[2:]]
                    if not fx:
                        w = oeil(im, x, y, L_R.get(base, 17))
                        if w is None or not .6 < w[2] / e[2] < 1.6 or (w[3] + w[4]) / (e[3] + e[4]) > 2.4: w = None
                    if w: N.append(w)
                if len(N) == len(E): F[i] = N
        res = []
        for i in range(max(F) + 1):
            im = charge(f'{base}_{i}') if F.get(i) else None; r = []
            for e in F.get(i) or []:
                c = peau(im, *e)
                if base in PEAU: c = np.array(PEAU[base])
                r.append([round(float(v), 1) for v in e] + ['#%02x%02x%02x' % tuple(int(v) for v in np.clip(c, 0, 255))])
            res.append(r or 0)
            if r and ctl: cases.append((base, i, r))
        out[base] = res
    etoiles = {}
    for n, zones in ETOILES_ZONES.items():
        im = np.array(Image.open(f'{A}{n}.webp').convert('RGB').resize((1920, 1080), Image.LANCZOS)).astype(np.float32); g = im.mean(2); mx = cv2.dilate(g, np.ones((11, 11))); med = cv2.blur(g, (31, 31)); pet = cv2.blur(g, (9, 9)); L = []
        for x0, y0, x1, y1 in zones:
            for y, x in np.argwhere(g[y0:y1, x0:x1] == mx[y0:y1, x0:x1]):
                y += y0; x += x0
                if g[y, x] > 150 and med[y, x] < 70 and pet[y, x] < 120: L.append((float(g[y, x] - med[y, x]), int(x), int(y)))
        L.sort(reverse=True); etoiles[n] = [[x, y] for _, x, y in L[:46]]
    with open(A + 'yeux.js', 'w', encoding='utf-8', newline='\n') as f:
        f.write('/* fabriqué par art/tools/vie.py */\nconst YEUX=' + json.dumps(out, separators=(',', ':')) + ';\nconst ETOILES=' + json.dumps(etoiles, separators=(',', ':')) + ';\n')
    print(len(out), 'personnages,', sum(bool(x) for v in out.values() for x in v), 'images avec yeux ; étoiles :', {k: len(v) for k, v in etoiles.items()})
    print('sans yeux dans les images 1/2 :', [k for k, v in out.items() if k.startswith('npc') and (len(v) < 3 or not v[1] or not v[2])])
    if ctl:
        C, H = 160, 90; n = 12
        S = Image.new('RGB', (C * n, H * ((len(cases) + n - 1) // n)), (60, 64, 80))
        for k, (b, i, E) in enumerate(cases):
            im = Image.open(f'{A}{b}_{i}.webp').convert('RGBA'); x0, x1 = min(e[0] - e[2] for e in E), max(e[0] + e[2] for e in E); y = sum(e[1] for e in E) / len(E); w = max(110, (x1 - x0) * 1.5); h = w * H / C; cx = (x0 + x1) / 2; s = C / w
            c = im.crop((int(cx - w / 2), int(y - h / 2), int(cx + w / 2), int(y + h / 2))).resize((C, H), Image.LANCZOS); ox, oy = int(cx - w / 2), int(y - h / 2); d = ImageDraw.Draw(c)
            for ex, ey, rx, rt, rb, col in E:
                X, Y = (ex - ox) * s, (ey - oy) * s; d.pieslice((X - rx * s, Y - rt * s, X + rx * s, Y + rt * s), 180, 360, fill=col); d.pieslice((X - rx * s, Y - rb * s, X + rx * s, Y + rb * s), 0, 180, fill=col); d.arc((X - rx * s, Y - rb * s, X + rx * s, Y + rb * s), 12, 168, fill=(30, 20, 30), width=2)
            S.paste(c, ((k % n) * C, k // n * H), c); ImageDraw.Draw(S).text(((k % n) * C + 2, k // n * H + 1), f'{b[4:]}{i}', fill=(255, 255, 0))
        S.save(os.path.join(ctl, 'clin.png'))


L_R = {'npc_poing': 34, 'npc_poing2': 34, 'npc_fraise': 70, 'npc_claude': 24, 'npc_ver': 26, 'npc_josiane2': 26, 'npc_josiane': 22, 'npc_mireille': 26, 'npc_vendeuse': 26, 'npc_chantal': 28, 'npc_duo': 12, 'npc_expm': 10, 'npc_schro': 22, 'npc_kevin': 20, 'hero_float': 15}
PEAU = {'npc_enzo': (232, 190, 162)}
if __name__ == '__main__': main()
