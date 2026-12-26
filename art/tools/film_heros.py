"""Fabrique les planches du héros : python art/tools/film_heros.py <dossier des prises> marche|parole|gestes|manies|vol
   Les moments à garder ont été relevés sur les prises : ils changent si l'on refait une vidéo."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from film_detoure import cases
from film_pack import choisit, pack

def prise(dos, nom, pas=1): return cases(f'{dos}/vid/{nom}.mp4', f'{dos}/src/{nom}.json', pas)

def marche(dos):  # un cycle de 24 images, animé à 12 dessins par seconde : de face et de dos ; la marche de côté est dessinée, voir film_marche.py
    for (inf, F), n, i in zip(prise(dos, 'marche_hd')[0][1:], ('mf', 'md'), (88, 34)): pack('hero', n, F[i:i + 24:2], inf, 12, H=640, q=84)

def parole(dos):  # attente et parole : de face, de côté, de dos
    R, fps = prise(dos, 'H2_hd', 2); s = lambda t: round(t * fps)
    for (inf, F), n in zip(R, 'fcd'):
        X, z, _ = choisit(F[s(9.5):len(F) - 1] + F[:s(4)], s(2.8), s(4)); pack('hero', 'r' + n, X, inf, fps, H=640, va=z)
        if n != 'd': X, z, _ = choisit(F, s(2.2), s(4), s(4.5), s(9)); pack('hero', 'p' + n, X, inf, fps, H=640, va=z)

def gestes(dos):  # l'aller seulement : le jeu tient la dernière image, puis revient en marche arrière
    for (inf, F), n in zip(prise(dos, 'H3_hd')[0], ('reach', 'crouch', 'shock', 'shrug')): pack('hero', n, F[8:27:2], inf, 18, H=640, q=84, unique=1)

def manies(dos):  # bâiller, se gratter la tête, remonter son sac, regarder l'heure
    for i, ((inf, F), (a, b)) in enumerate(zip(prise(dos, 'H5_hd', 2)[0], ((7, 42), (8, 57), (8, 78), (8, 115)))): pack('hero', f'm{i + 1}', F[a:b + 1], inf, 12, H=640, unique=1, seuil=1.6)

def vol(dos):  # pendu à son câble
    R, fps = prise(dos, 'H4b_hd', 2); inf, F = R[0]; s = lambda t: round(t * fps)
    X, z, _ = choisit(F[s(9.5):len(F) - 1] + F[:s(4)], s(2.8), s(4)); pack('hero', 'fr', X, inf, fps, H=640, va=z)
    X, z, _ = choisit(F, s(2.2), s(4), s(4.5), s(9)); pack('hero', 'fp', X, inf, fps, H=640, va=z)

if __name__ == '__main__':
    for n in sys.argv[2:]: {'marche': marche, 'parole': parole, 'gestes': gestes, 'manies': manies, 'vol': vol}[n](sys.argv[1])
