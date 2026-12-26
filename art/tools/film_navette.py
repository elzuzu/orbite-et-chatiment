"""La navette du quai : une prise vidéo (arrivée, freinage, ouverture de la porte) détourée et rangée en planche.

    python art/tools/film_navette.py

art/raw/film/navette/ contient la prise (navette.mp4) et l'image du quai vide au même cadrage (vide.png).
Le cadre de la vidéo est le carré [1440, 390, 480] du lieu. Résultat : game/assets/et_navette.webp, à décrire dans
NAVETTE (game/js/etats.js) : la liste des instants et la place des phares sont affichées à la fin.
"""
import json
import os
import subprocess

import cv2
import numpy as np
from PIL import Image

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC, SORTIE = RACINE + '/art/raw/film/navette/', RACINE + '/game/assets/et_navette.webp'
X0, Y0, COTE = 1440, 390, 480                 # cadre de la vidéo dans le lieu
CADRE = [1622, 502, 298, 250]                 # partie gardée
ECH, COLS = 1.1, 8                            # pixels par unité du lieu, colonnes de la planche
IMAGES = [*range(0, 60, 2), 64, 68, 72, 76, *range(78, 97, 2)]   # arrivée, balancement, porte
# ce qui passe devant : le quai et son garde-corps
DEVANT = [(1600, 380), (1925, 380), (1925, 851), (1695, 623), (1684, 612), (1622, 612), (1600, 612)]


def lis():
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC + 'navette.mp4', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.uint8).reshape(-1, 640, 640, 3)


def recale(im, vide, fixe):
    """Décalage et couleurs de la vidéo ramenés à ceux du décor, mesurés là où rien ne bouge."""
    g = lambda a: cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (0, 0), 1).astype(np.float32)
    M = np.eye(2, 3, dtype=np.float32)
    _, M = cv2.findTransformECC(g(vide), g(im), M, cv2.MOTION_AFFINE, (3, 60, 1e-6), fixe.astype(np.uint8), 5)
    im = cv2.warpAffine(im, M, (640, 640), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    for c in range(3):
        a, b = im[..., c][fixe], vide[..., c][fixe].astype(np.float32)
        k = np.clip(b.std() / a.std(), .85, 1.18)
        im[..., c] = (im[..., c] - a.mean()) * k + b.mean()
    return np.clip(im, 0, 255), M


if __name__ == '__main__':
    F, k = lis(), 640 / COTE
    vide = cv2.resize(cv2.imread(SRC + 'vide.png'), (640, 640), interpolation=cv2.INTER_AREA)
    pt = lambda P: np.int32([[round((x - X0) * k * 16), round((y - Y0) * k * 16)] for x, y in P])
    fixe = np.ones((640, 640), np.uint8)
    cv2.fillPoly(fixe, [pt([(1640, 500), (1925, 500), (1925, 851), (1690, 616), (1640, 616)])], 0, shift=4)
    devant = np.zeros((640, 640), np.float32)
    cv2.fillPoly(devant, [pt(DEVANT)], 1, cv2.LINE_AA, shift=4)
    cx, cy, cl, ch = CADRE
    w, h = round(cl * ECH), round(ch * ECH)
    n = len(IMAGES)
    P = np.zeros((h * -(-n // COLS), w * COLS, 4), np.uint8)
    phares, dec = [], []
    for j, i in enumerate(IMAGES):
        im, M = recale(F[i], vide, fixe > 0)
        dec.append(np.abs(M - np.eye(2, 3)).max())
        d = np.sqrt(((cv2.GaussianBlur(im, (0, 0), 1) - cv2.GaussianBlur(vide.astype(np.float32), (0, 0), 1)) ** 2).sum(2)) * (devant > .5)
        m = (d > 26).astype(np.uint8)
        m = cv2.morphologyEx(cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3))), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
        C, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        big = max(C, key=cv2.contourArea)
        al = np.zeros((640, 640), np.float32)
        cv2.drawContours(al, [big], -1, 1, -1)
        al = cv2.GaussianBlur(al, (0, 0), 1) * devant
        x, y, bw, bh = cv2.boundingRect(big)
        # les phares : les deux taches les plus jaunes de la moitié basse du nez
        z = im[y:y + bh, x:x + bw]
        jaune = ((z[..., 2] > 205) & (z[..., 1] > 165) & (z[..., 0] < 215)).astype(np.uint8)
        jaune[:int(bh * .5)] = 0
        jaune[:, :int(bw * .5)] = 0
        nb, _, st, ce = cv2.connectedComponentsWithStats(jaune)
        L = sorted(sorted(range(1, nb), key=lambda q: -st[q][4])[:2], key=lambda q: ce[q][0])
        phares.append([v for q in L for v in (round(X0 + (x + ce[q][0]) / k), round(Y0 + (y + ce[q][1]) / k))] + [round(bw / k)])
        rgba = np.dstack([im * al[..., None], al * 255])                       # couleurs prémultipliées pour réduire sans liseré
        T = np.float32([[ECH / k, 0, (X0 - cx) * ECH], [0, ECH / k, (Y0 - cy) * ECH]])
        r = cv2.warpAffine(rgba.astype(np.float32), T, (w, h), flags=cv2.INTER_AREA if ECH < k else cv2.INTER_CUBIC)
        a = r[..., 3:4] / 255
        rgb = np.where(a > .004, r[..., :3] / np.maximum(a, .004), 0)
        r = np.clip(np.dstack([rgb, r[..., 3]]), 0, 255).astype(np.uint8)
        P[j // COLS * h:(j // COLS + 1) * h, j % COLS * w:(j % COLS + 1) * w] = r
    Image.fromarray(cv2.cvtColor(P, cv2.COLOR_BGRA2RGBA)).save(SORTIE, quality=84, alpha_quality=90, method=6)
    print(f'{n} images de {w}x{h}, planche {P.shape[1]}x{P.shape[0]}, {os.path.getsize(SORTIE) // 1024} Ko, recalage max {max(dec):.2f}')
    print('T:', json.dumps(IMAGES).replace(' ', ''))
    print('P:', json.dumps(phares).replace(' ', ''))
