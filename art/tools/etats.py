"""États des décors : à partir d'une retouche (porte ouverte, objet pris…), ne garde que la partie qui a changé.

    python art/tools/etats.py [début de nom…]        (sans argument : tout)

Chaque retouche art/raw/etats/<retouche>.png est un gros plan du décor (cadrage dans cadres.json : décor, x, y, largeur),
redessiné par le générateur d'images. On la recale sur le décor, on ajuste ses couleurs, et on découpe la différence dans
le rectangle demandé. Résultat : game/assets/et_<état>.webp, et la liste des positions dans game/assets/etats.js.
"""
import json
import os
import sys
from concurrent.futures import ThreadPoolExecutor

import cv2
import numpy as np
from PIL import Image

RACINE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
BRUT, SORTIE = RACINE + '/art/raw/etats/', RACINE + '/game/assets/'
# état : (retouche, [x, y, largeur, hauteur] en coordonnées du lieu, seuil de différence ou contour tracé)
# contour de la navette, pour la faire rouler
NAVETTE = [(1672, 622), (1672, 572), (1674, 566), (1680, 560), (1690, 555), (1692, 549), (1703, 547), (1710, 546), (1712, 542), (1722, 538), (1733, 533), (1745, 529), (1760, 527), (1777, 527.5), (1781, 524), (1788, 521), (1797, 520), (1812, 520), (1821, 523), (1825, 529), (1827, 534), (1838, 538), (1850, 545), (1862, 555), (1870, 564), (1878, 576), (1885, 591), (1890, 605), (1894, 622), (1898, 638), (1900.5, 655), (1902, 672), (1901, 690), (1899, 703), (1896, 710), (1887, 714), (1885, 726), (1868, 730), (1866, 732), (1845, 732), (1843, 728), (1812, 729), (1808, 733), (1798, 731), (1790, 722), (1780, 713), (1764, 704), (1757, 696), (1740, 684), (1718, 665), (1700, 650), (1684, 634)]
E = {
    'app_eponge': ('appart.a', [1068, 588, 62, 48]), 'app_telec': ('appart.a', [1380, 215, 110, 50], 7), 'app_photo': ('appart.a', [1518, 462, 72, 156], 5), 'app_frigo': ('appart.a', [970, 638, 225, 255]), 'app_porte': ('bas_app.a', [1605, 250, 260, 760]),
    'quai_alerte': ('quai.a', [1080, 350, 185, 260]), 'quai_tourniquet': ('quai.a', [1365, 490, 150, 260]), 'quai_wc': ('quai.a', [1512, 510, 112, 155]), 'quai_train': ('quai.b', [1640, 500, 280, 240], NAVETTE),
    'wc_portillon': ('toilettes.a', [1275, 555, 190, 240]), 'wc_porte': ('toilettes.a', [1722, 280, 150, 590]), 'wc_cabine': ('toilettes2.a', [346, 290, 238, 527]),
    'hall_garage': ('bas_hall.a', [1555, 345, 300, 660]), 'hall_voyante': ('hall2.a', [1270, 475, 178, 315]),
    'bar_ardoise': ('bar.a', [470, 305, 105, 150]), 'bar_cles': ('bar.b', [8, 470, 152, 150]), 'bar_porte': ('bar2.a', [1125, 310, 285, 480]), 'bar_flechettes': ('bar2.a', [1078, 395, 48, 135]), 'bar_tract': ('bar2.a', [1805, 405, 90, 75]),
    'gui_rapport': ('guichet.a', [210, 775, 180, 95]), 'gui_porte': ('bas_gui.a', [1685, 235, 215, 720]), 'gui_ticket': ('guichet2.a', [1238, 560, 70, 162]),
    'gar_porte': ('garage.a', [800, 485, 112, 180]), 'gal_couronne': ('galerie.a', [715, 370, 432, 380]), 'sch_rideau': ('schro.a', [1612, 270, 215, 580]),
    'coc_frigo': ('cockpit.a', [1040, 468, 250, 325]), 'coc_porte': ('bas_coc.a', [1478, 195, 345, 777]),
    'pea_curlos': ('peage.a', [245, 515, 60, 110], 9), 'pea_trappe': ('peage.a', [205, 640, 110, 78], 9), 'pea_libre': ('peage2.a', [1040, 440, 258, 280], 9),
    'log_rouge': ('tvloge.a', [286, 612, 62, 78], 9), 'log_costume': ('tvloge.a', [905, 440, 135, 300]), 'log_porte': ('tvloge.a', [680, 330, 228, 492]), 'log_sas': ('tvloge2.a', [1742, 380, 145, 475]),
    'pla_porte': ('tvplateau.a', [1705, 440, 160, 333]), 'reg_baie': ('tvregie.a', [90, 300, 270, 525]), 'reg_neige': ('tvregie.a', [358, 300, 542, 240]), 'reg_porte': ('tvregie2.a', [1632, 262, 286, 558]),
    'ass_hemi': ('asshall.a', [205, 375, 275, 475]), 'ass_corde': ('asshall2.a', [1018, 640, 225, 155]), 'ass_buvette': ('asshall2.a', [1432, 435, 205, 350]), 'ass_mega': ('asshall2.a', [1760, 732, 160, 155]), 'ass_doree': ('asshall2.b', [1018, 440, 225, 350]),
    'bur_porte': ('bas_bur.a', [1600, 230, 320, 720]), 'bur_feuille': ('assbureau.a', [1440, 520, 160, 120], 9), 'hem_bouton': ('asshemi.a', [1428, 602, 235, 208]), 'hem_porte': ('asshemi2.a', [75, 435, 205, 362]),
    'buv_echarpe': ('bas_buv.a', [1040, 620, 125, 220]), 'buv_porte': ('assbuvette2.a', [1782, 360, 138, 533]),
    'vil_livre': ('filevillage.a', [462, 555, 66, 58]), 'vil_prio': ('filevillage2.a', [1450, 420, 340, 373]),
    'cam_galette': ('campaccueil.a', [1018, 592, 110, 56]), 'cam_peluche': ('campaccueil.a', [1200, 570, 66, 100]), 'cam_porte': ('campaccueil.a', [1485, 476, 165, 260]),
    'pis_tuyau': ('camppiscine.a', [55, 600, 440, 300]), 'pis_enceinte': ('camppiscine2.a', [1700, 424, 220, 230]), 'mob_porte': ('campmobil.a', [1560, 220, 312, 690]),
    'cel_porte': ('cellule.a', [872, 355, 178, 365]), 'cel_frigo': ('cellule.a', [1325, 400, 208, 300]),
    'ope_postit': ('openspace.a', [182, 328, 54, 70]), 'ope_reunion': ('openspace.a', [88, 438, 100, 100]), 'ope_vert': ('openspace.a', [208, 642, 58, 65], 8), 'ope_rh': ('openspace2.a', [1340, 455, 120, 155]), 'ope_froid': ('openspace2.a', [1484, 346, 208, 455]), 'ope_asc': ('openspace2.a', [1710, 280, 165, 575]),
    'ser_levier': ('serveurs.a', [120, 570, 345, 275]), 'ser_froid': ('serveurs2.a', [780, 562, 446, 300]), 'ser_plaque': ('serveurs2.b', [905, 640, 110, 100], 8), 'ser_vanne': ('serveurs2.a', [1228, 655, 155, 190], 8), 'ser_porte': ('serveurs3.a', [1580, 430, 270, 467]),
    'tro_projo': ('bas_trone.a', [300, 0, 1080, 720], 10), 'tro_asc': ('trone2.a', [1612, 336, 225, 557]), 'tro_tablette': ('trone2.a', [1442, 590, 172, 195]), 'tro_levier': ('trone3.a', [20, 490, 250, 210]),
    'lor_cube': ('loremplage.a', [1485, 478, 210, 100], 9), 'lov_etiq': ('loremvillage.a', [108, 618, 165, 132]), 'lov_tag': ('loremvillage.a', [210, 744, 76, 100], 9), 'lov_avis': ('loremvillage2.a', [1454, 520, 70, 62], 9), 'lot_porte': ('loremtemple.a', [890, 200, 440, 610]), 'lot_jeton': ('loremtemple2.a', [1590, 590, 195, 155]), 'cou_porte': ('coulisses.a', [1645, 392, 200, 470]),
}
E = {k: v for k, v in E.items() if v[1]}


def recale(a, b):
    """aligne b sur a (translation, échelle, inclinaison) : corrélation, ou points communs si le changement est trop grand"""
    g, m = (cv2.cvtColor(i, cv2.COLOR_BGR2GRAY) for i in (a, b))
    W = [np.eye(2, 3, dtype=np.float32)]
    try:
        _, w = cv2.findTransformECC(g.astype(np.float32)[::2, ::2], m.astype(np.float32)[::2, ::2], W[0].copy(), cv2.MOTION_AFFINE, (3, 120, 1e-5), None, 5)
        w = w.copy()
        w[:, 2] *= 2
        W.append(w)
    except cv2.error:
        pass
    o = cv2.ORB_create(5000)
    (ka, da), (kb, db) = (o.detectAndCompute(i, None) for i in (g, m))
    P = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True).match(da, db)
    P = [q for q in P if np.hypot(*np.subtract(ka[q.queryIdx].pt, kb[q.trainIdx].pt)) < 60]
    if len(P) > 40:
        w, _ = cv2.estimateAffine2D(np.float32([ka[q.queryIdx].pt for q in P]), np.float32([kb[q.trainIdx].pt for q in P]), ransacReprojThreshold=2.5)
        if w is not None:
            W.append(w.astype(np.float32))
    L = [cv2.warpAffine(b, w, (a.shape[1], a.shape[0]), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE) for w in W]
    return max(L, key=lambda i: (np.abs(cv2.GaussianBlur(i, (0, 0), 2).astype(int) - cv2.GaussianBlur(a, (0, 0), 2)).max(2) < 14).mean())


def lab(i, s):
    return cv2.GaussianBlur(cv2.cvtColor(i, cv2.COLOR_BGR2LAB).astype(np.float32), (0, 0), s)


def decoupe(ret, etats):
    bg, x0, y0, w0 = json.load(open(BRUT + 'cadres.json'))[ret.split('.')[0]]
    fond = cv2.imread(SORTIE + bg + '.webp')
    s = fond.shape[0] / 1080
    h0 = w0 * 2 / 3
    X, Y = round(x0 * s), round(y0 * s)
    a = fond[Y:round((y0 + h0) * s), X:round((x0 + w0) * s)]
    k = 1536 / a.shape[1]
    A = cv2.resize(a, (1536, round(a.shape[0] * k)), interpolation=cv2.INTER_CUBIC)
    B = recale(A, cv2.resize(cv2.imread(BRUT + ret + '.png'), (A.shape[1], A.shape[0])))
    d = lab(A, 4) - lab(B, 4)
    out = []
    for nom in etats:
        _, r, *q = E[nom]
        seuil = q[0] if q else 13
        x, y, x2, y2 = [round((v - o) * s * k) for v, o in ((r[0], x0), (r[1], y0), (r[0] + r[2], x0), (r[1] + r[3], y0))]
        x, y, x2, y2 = max(0, x), max(0, y), min(A.shape[1], x2), min(A.shape[0], y2)
        bord = np.zeros(A.shape[:2], bool)
        bord[max(0, y - 60):y2 + 60, max(0, x - 60):x2 + 60] = True
        loin = np.sqrt((d ** 2).sum(2))
        egal = bord & (loin < 9)
        dec = np.median(d[egal], axis=0) if egal.sum() > 400 else np.zeros(3)
        m = (np.sqrt(((d - dec) ** 2).sum(2)) > (13 if isinstance(seuil, list) else seuil)).astype(np.uint8)
        z = np.zeros_like(m)
        z[y:y2, x:x2] = m[y:y2, x:x2]
        z = cv2.morphologyEx(z, cv2.MORPH_OPEN, np.ones((5, 5)))
        z = cv2.morphologyEx(cv2.copyMakeBorder(z, 40, 40, 40, 40, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (37, 37)))[40:-40, 40:-40]
        cs, _ = cv2.findContours(z, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        z[:] = 0
        cv2.drawContours(z, [c for c in cs if cv2.contourArea(c) > 260], -1, 1, -1)
        z = cv2.dilate(z, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
        cadre = np.zeros(A.shape[:2], np.float32)   # fondu au bord du rectangle, sauf au bord de l'image
        cadre[0 if y0 + y / k / s < 2 else y:y2, x:A.shape[1] if r[0] + r[2] >= 1919 else x2] = 1
        al = cv2.GaussianBlur(z.astype(np.float32), (0, 0), 4) * cv2.GaussianBlur(cv2.erode(cadre, np.ones((9, 9)), borderValue=1), (0, 0), 3)
        if isinstance(seuil, list):   # contour tracé à la main : l'objet seul, sans rien du décor autour
            al = np.zeros(A.shape[:2], np.float32)
            cv2.fillPoly(al, [np.int32([[(u - x0) * s * k, (v - y0) * s * k] for u, v in seuil])], 1, cv2.LINE_AA)
            al = cv2.GaussianBlur(al, (0, 0), 1)
        ys, xs = np.where(al > .02)
        if not len(ys):
            print('RIEN', nom)
            continue
        C = np.clip(cv2.cvtColor(B, cv2.COLOR_BGR2LAB).astype(np.float32) + dec, 0, 255).astype(np.uint8)
        C = np.dstack([cv2.cvtColor(C, cv2.COLOR_LAB2RGB), (np.clip(al, 0, 1) * 255).astype(np.uint8)])
        # retour à la taille du décor
        P = cv2.resize(C, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_AREA)
        px, py, qx, qy = max(0, int(xs.min() / k) - 1), max(0, int(ys.min() / k) - 1), min(a.shape[1], int(xs.max() / k) + 2), min(a.shape[0], int(ys.max() / k) + 2)
        Image.fromarray(P[py:qy, px:qx]).save(f'{SORTIE}et_{nom}.webp', quality=88, method=6)
        out.append((nom, [bg, *(round(v / s, 1) for v in (X + px, Y + py, qx - px, qy - py))]))
    return out


if __name__ == '__main__':
    f = SORTIE + 'etats.js'
    L = json.loads(open(f, encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';')) if os.path.exists(f) else {}
    L = {k: v for k, v in L.items() if k in E}
    par = {}
    for n, v in E.items():
        if len(sys.argv) < 2 or any(n.startswith(p) for p in sys.argv[1:]):
            par.setdefault(v[0], []).append(n)
    par = {k: v for k, v in par.items() if os.path.exists(BRUT + k + '.png') or print('pas encore de retouche', k)}
    with ThreadPoolExecutor(6) as p:
        for o in p.map(lambda i: decoupe(*i), par.items()):
            L.update(o)
    open(f, 'w', encoding='utf-8', newline='').write('const ETIM = ' + json.dumps(L, separators=(',', ':'), sort_keys=True).replace('],"', '],\n"') + ';\n')
    print(len(L), 'états,', sum(os.path.getsize(f'{SORTIE}et_{k}.webp') for k in L) // 1024, 'Ko')
