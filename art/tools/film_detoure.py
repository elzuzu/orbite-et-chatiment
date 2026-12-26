"""Détourage d'une vidéo tournée sur fond uni : chaque case de la planche devient une suite d'images RGBA.
   Le fond (vert, magenta ou bleu) est choisi pour chaque personnage parmi les couleurs qu'il ne porte pas."""
import json, numpy as np, cv2


def lire(mp4):
    c = cv2.VideoCapture(str(mp4)); L = []
    while True:
        ok, f = c.read()
        if not ok: break
        L.append(f[:, :, ::-1].copy())
    return L, c.get(cv2.CAP_PROP_FPS)


def ecart(I, fond):
    r, g, b = I[..., 0], I[..., 1], I[..., 2]
    return {'vert': g - np.maximum(r, b), 'magenta': np.minimum(r, b) - g, 'bleu': b - np.maximum(r, g)}[fond]


def detoure(I, fond, K, t0=24., t1=.86):
    """alpha = part de la couleur de fond dans le pixel ; la couleur du fond est ensuite retirée des bords"""
    I = I.astype(np.float32); d = ecart(I, fond); D = float(ecart(K[None, None], fond)[0, 0])
    a = 1 - np.clip((d - t0) / (D * t1 - t0), 0, 1)
    C = (I - (1 - a[..., None]) * K) / np.maximum(a[..., None], .08)
    r, g, b = C[..., 0], C[..., 1], C[..., 2]; bord = cv2.dilate((a < .97).astype(np.uint8), np.ones((5, 5), np.uint8)) > 0
    if fond == 'vert': g = np.where(bord, np.minimum(g, np.maximum(r, b) + 4), g)
    elif fond == 'bleu': b = np.where(bord, np.minimum(b, np.maximum(r, g) + 4), b)
    else: x = np.where(bord, np.maximum(0, np.minimum(r, b) - g - 4), 0); r = r - x; b = b - x
    a = np.clip((a - .06) / .88, 0, 1)
    return np.dstack([np.clip(np.stack([r, g, b], -1), 0, 255), a * 255]).astype(np.uint8)


def couleur(L):
    """couleur du fond : médiane des bords, sur quelques images"""
    P = [np.concatenate([f[:5].reshape(-1, 3), f[-3:].reshape(-1, 3), f[:, :4].reshape(-1, 3), f[:, -4:].reshape(-1, 3)]) for f in L[::max(1, len(L) // 8)]]
    return np.median(np.concatenate(P), 0).astype(np.float32)


def cases(mp4, plan, pas=1, garde=None):
    """rend, pour chaque case de la planche : ses infos (à l'échelle de la vidéo) et ses images RGBA.
       Chaque morceau détouré revient au personnage dans la case duquel tombe son centre : un bras peut donc dépasser sans être coupé."""
    L, fps = lire(mp4); J = json.load(open(plan)); K = couleur(L); L = L[::pas]; h, w = L[0].shape[:2]; q = h / J['H']; C = J['cells']; n = len(C); P = [[] for _ in C]
    X = [(max(0, round(c['x0'] * q)), min(w, round(c['x1'] * q))) for c in C]; bo = [[w, 0] for _ in C]
    for f in L:
        d = detoure(f, J['fond'], K); m = (d[..., 3] > 40).astype(np.uint8); nb, lab, st, ce = cv2.connectedComponentsWithStats(m, connectivity=8); own = np.full(nb, -1)
        O = np.full(lab.shape, -1); T = []
        for k in range(1, nb):
            if st[k, 4] < 56 * q * q: continue
            x = ce[k, 0]; own[k] = min(range(n), key=lambda i: max(X[i][0] - x, x - X[i][1], 0)); u = [i for i in range(n) if st[k, 0] < C[i]['ax'] * q < st[k, 0] + st[k, 2]]
            if len(u) > 1: T.append((k, u))
        O = own[lab]
        for k, u in T:  # deux personnages se touchent : on les sépare à la limite de leurs cases
            col = np.array([min(u, key=lambda i: max(X[i][0] - x, x - X[i][1], 0)) for x in range(w)]); O = np.where(lab == k, col[None], O)
        for i in range(n):
            M = (O == i).astype(np.uint8); xs = np.where(M.any(0))[0]
            if len(xs): bo[i] = [min(bo[i][0], xs[0]), max(bo[i][1], xs[-1] + 1)]
            G = cv2.dilate(M, np.ones((3, 3), np.uint8)); a = d[..., 3] * G; P[i].append(np.dstack([d[..., :3] * (a > 0)[..., None], a]))
    R = []
    for i, c in enumerate(C):
        x0, x1 = max(0, bo[i][0] - 3), min(w, bo[i][1] + 3); R.append(({'b': c['b'], 'ax': c['ax'] * q - x0, 'ay': c['by'] * q, 'H': c['hn'] * q}, [f[:, x0:x1].copy() for f in P[i]])); P[i] = None
    return R, fps / pas


def montre(fr, out, cols, h=240, bg=(128, 92, 140)):
    from PIL import Image
    T = []
    for f in fr:
        im = Image.fromarray(f).convert('RGBA'); im = im.resize((max(1, round(im.width * h / im.height)), h)); b = Image.new('RGB', im.size, bg); b.paste(im, (0, 0), im); T.append(b)
    w = max(i.width for i in T); S = Image.new('RGB', (w * cols, h * -(-len(T) // cols)), bg)
    for i, im in enumerate(T): S.paste(im, (i % cols * w, i // cols * h))
    S.save(out, quality=88)
