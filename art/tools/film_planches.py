"""Fabrique les planches animées : python art/tools/film_planches.py <dossier des prises> <prise>...
   Chaque prise réunit jusqu'à quatre personnages : attente (0 à 4 s), parole (4 à 9 s), retour à la pose de départ.
   V6 refait deux personnages de V2 et V5 : la passer en dernier."""
import sys, os, json, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_detoure import cases
from film_pack import choisit, pack

# moments où chacun des deux bavards d'un groupe prend la parole, en secondes
DUOS = {'npc_duo': ((5.9, 8.2), (8.3, 11)), 'npc_expm': ((3, 6.4), (8, 11)), 'npc_fraise': ((4.9, 8), (8.4, 11))}
# prises où la parole ne remplit pas les secondes 4,5 à 8,9
PAROLES = {'V6': (5.9, 8.9)}

# personnages montrés en très grand : planches plus détaillées, tirées des prises en 1080p
GRANDS = {'npc_bulle': 800, 'npc_chantal': 680}

def retouche(b, inf, F):
    """bustes coupés par le bas de l'image : la vidéo y laisse un trait noir, on prolonge la ligne du dessus. Fantôme : ses fumées restent vertes. Singe : sans le voisin"""
    h = F[0].shape[0]; n = 9 if h > 700 else 4
    for f in F:
        if inf['ay'] >= h - 1: f[h - n:] = f[h - n - 1]
        if b == 'npc_bulle': g = f[..., 1]; f[..., 0] = np.minimum(f[..., 0], g * .92); f[..., 2] = np.minimum(f[..., 2], g * .8)
        if b == 'npc_poing': u = inf['H'] / 284; f[round(inf['ay'] - 166 * u):, :max(0, round(inf['ax'] - 84 * u)), 3] = 0  # le rouleau de papier du robot voisin, qui le touche

def pnj(dos, nom, pas=2, H=None, net=.45):
    R, fps = cases(f'{dos}/vid/{nom}.mp4', f'{dos}/src/{nom}.json', pas); hd = R[0][1][0].shape[0] > 700
    for inf, F in R:
        n = len(F); s = lambda t: round(t * fps); long = n > s(11); b = inf['b']; T = H or (GRANDS.get(b, 560) if hd else round(inf['H'] * 1.28)); k = dict(H=T, q=80 if hd else 76, net=0 if hd else net)
        retouche(b, inf, F)
        # l'attente reprend la fin de la prise : la dernière image est la première
        A = F[s(11.2) if long else s(9.4):n - 1] + F[:s(4)]; X, z, note = choisit(A, s(2.6), s(3.6)); print(b, 'attente', note, end=' '); pack(b, 'r', X, inf, fps, va=z, **k)
        for c, t0, t1 in ([('p1', *DUOS[b][0]), ('p2', *DUOS[b][1])] if long else [('p', *PAROLES.get(nom, (4.5, 8.9)))]):
            X, z, note = choisit(F, s(1.8), s(3.4), s(t0), s(t1)); print(b, 'parole', note, end=' '); pack(b, c, X, inf, fps, va=z, **k)

if __name__ == '__main__':
    for nom in sys.argv[2:]: pnj(sys.argv[1], nom)
