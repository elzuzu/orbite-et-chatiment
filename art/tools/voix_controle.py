"""Contrôle entre les étapes 1 et 2 : hauteur réelle de chaque voix, pour repérer un homme sorti avec une voix d'enfant.

    python art/tools/voix_controle.py DOSSIER      -> choix.json (la prise la plus proche de la hauteur voulue, parmi les bien comprises)
"""
import json
import math
import os
import sys
from concurrent.futures import ProcessPoolExecutor

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import soundfile as sf
from voix_distribution import MEME, V


def hz(p):
    import librosa
    x, r = sf.read(p, dtype='float32')
    x = librosa.resample(x, orig_sr=r, target_sr=16000)
    h, v, _ = librosa.pyin(x, fmin=55, fmax=520, sr=16000, frame_length=1600, hop_length=320)
    h = h[v & ~np.isnan(h)]
    return float(np.median(h)) if len(h) > 4 else 0.0


if __name__ == '__main__':
    dos = sys.argv[1]
    sys.stdout.reconfigure(encoding='utf-8')
    E = json.load(open(dos + '/essais.json', encoding='utf-8'))
    L = [(c, q) for c in E for q in E[c]]
    with ProcessPoolExecutor(8) as ex:
        H = list(ex.map(hz, [f"{dos}/essais/{c.replace('!', '_cri')}_{q['k']}.wav" for c, q in L]))
    M, loin = {}, []
    for (c, q), h in zip(L, H):
        m = [x for x in (h, q['hz']) if x > 50]  # deux mesures : on croit la plus proche de la cible (l'autre s'est trompée d'octave)
        ec = min((abs(math.log2(x / V[c][4])) for x in m), default=9)
        M.setdefault(c, []).append((ec + max(0, .97 - q['fidele']) * 6, ec, q['k'], round(h), q['hz'], q['fidele']))
    for c in M:
        M[c].sort()
        if M[c][0][1] > .55:
            loin.append(c)
        print(f'{c:4} cible {V[c][4]:4}', M[c][0][2:], '<<<' if c in loin else '', '| autres', [m[2:] for m in M[c][1:]])
    json.dump({c: M[c][0][2] for c in M} | {de: k for de, k, _ in MEME.values()}, open(dos + '/choix.json', 'w', encoding='utf-8'))
    print(len(M), 'voix sur', len(V), '| loin de la cible :', *loin)
