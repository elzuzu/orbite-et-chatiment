"""Étape 3 : traitement par personnage (téléphone, hologramme, pierre…), niveau égal partout, AAC mono, table des durées.

    python art/tools/voix_monter.py DOSSIER repliques.json      -> game/assets/voix/*.m4a et game/assets/voix.js
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from voix_distribution import V
from shutil import which

SR = 24000
def grave(k): return f'asetrate={int(SR * k)},aresample={SR},atempo={min(2, 1 / k):.4f}'
FX = {
    '': 'highpass=f=60',
    'tele': 'highpass=f=170,lowpass=f=7000,acompressor=threshold=0.1:ratio=4:attack=5:release=80',
    'mur': 'highpass=f=90,lowpass=f=850,aecho=0.9:0.5:35:0.25',
    'pierre': grave(.86) + ',bass=g=5:f=110,aecho=0.85:0.7:55|120|210:0.38|0.26|0.16',
    'telephone': 'highpass=f=330,lowpass=f=3300,acompressor=threshold=0.09:ratio=6:attack=3:release=60,acrusher=bits=9:mix=0.25:mode=log:aa=1',
    'robot': "asplit[a][b];[a]afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75,volume=0.9[r];[b]" + grave(.94) + ",volume=0.8[s];[r][s]amix=inputs=2:normalize=0,highpass=f=110,aecho=0.9:0.5:11:0.35",
    'petitrobot': grave(1.07) + ',highpass=f=180,aecho=0.85:0.6:7|13:0.42|0.25,flanger=delay=1:depth=1.2:speed=0.6:regen=25:width=45',
    'holo': 'bass=g=3:f=120,flanger=delay=3:depth=2.5:speed=0.35:regen=15:width=50,aecho=0.9:0.6:75|150:0.24|0.12',
    'ultra': grave(.82) + ',bass=g=6:f=100,acompressor=threshold=0.12:ratio=5:attack=5:release=90,aecho=0.85:0.7:90|190:0.34|0.2',
    'voyante': 'aecho=0.9:0.5:95|170:0.2|0.1',
    'eglise': 'aecho=0.85:0.7:70|145|250:0.32|0.22|0.13',
    'ver': grave(.82) + ',bass=g=5:f=95,lowpass=f=6000,aecho=0.85:0.75:140|270:0.36|0.2',
    'singe': grave(1.3),
    'ia': 'highpass=f=120,chorus=0.75:0.8:22|31:0.28|0.22:0.25|0.35:1.4|1.9',
    'bureau': 'lowpass=f=9000,aecho=0.95:0.35:22:0.14',
    'hemicycle': 'highpass=f=120,aecho=0.88:0.6:60|130:0.26|0.14',
    'foule': 'chorus=0.7:0.9:42|61|83:0.5|0.45|0.4:0.3|0.45|0.35:2.2|2.8|1.7,aecho=0.9:0.6:55|120:0.3|0.18',
}
NIVEAU, CRETE = 10 ** (-19.5 / 20), 10 ** (-1.5 / 20)


def rogne(x, seuil=.012, marge=.045):
    p = np.abs(x)
    i = np.flatnonzero(p > max(seuil, .03 * p.max()))
    if not len(i):
        return x
    a, b = max(0, i[0] - int(marge * SR)), min(len(x), i[-1] + int(2.2 * marge * SR))
    x = x[a:b].copy(); n = int(.012 * SR); r = np.linspace(0, 1, n); x[:n] *= r; x[-n:] *= r[::-1]
    return x


def niveau(x):
    """Niveau moyen des passages parlés ramené à la même valeur, crêtes arrondies."""
    t = x[:len(x) // 480 * 480].reshape(-1, 480)
    e = np.sqrt((t ** 2).mean(1) + 1e-12)
    actif = e[e > .2 * e.max()]
    x = x * (NIVEAU / np.sqrt((actif ** 2).mean()))
    h = .7 * CRETE
    p = np.abs(x)
    return np.where(p > h, np.sign(x) * (h + (CRETE - h) * np.tanh((p - h) / (CRETE - h))), x).astype(np.float32)


def ff(args, entree=None):
    exe = which('ffmpeg')
    if not exe:
        from imageio_ffmpeg import get_ffmpeg_exe
        exe = get_ffmpeg_exe()
    r = subprocess.run([exe, '-v', 'error', '-y', *args], input=entree, capture_output=True)
    if r.returncode:
        raise RuntimeError(r.stderr.decode(errors='replace')[:600])
    return r.stdout


def monte(src, fx, sortie):
    x = np.frombuffer(ff(['-i', src, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-']), np.float32)
    x = rogne(x)
    if fx:
        x = np.concatenate([x, np.zeros(int(.35 * SR), np.float32)])
    x = np.frombuffer(ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', ('-filter_complex' if '[' in FX[fx] else '-af'), FX[fx], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], x.tobytes()), np.float32)
    x = niveau(rogne(x, .006))
    ff(['-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'aac', '-b:a', '44k', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:a', '+bitexact', sortie], x.tobytes())
    return len(x) / SR


if __name__ == '__main__':
    from voix_outils import prises
    dos, rep = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8'))
    sys.stdout.reconfigure(encoding='utf-8')
    jeu = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'game', 'assets')
    P = {k: q for k, q in prises(dos).items() if k in rep and q['v'] != 'POI' and (q['f'] > .35 or len(q['d']) < 9)}  # le petit singe, et l'incompréhensible : le babillage fait mieux
    os.makedirs(jeu + '/voix', exist_ok=True)
    for f in os.listdir(jeu + '/voix'):
        if f[:-4] not in P:
            os.remove(f'{jeu}/voix/{f}')
    with ThreadPoolExecutor(12) as ex:
        D = dict(zip(P, ex.map(lambda k: monte(f'{dos}/brut/{k}.flac', V[P[k]['v']][2], f'{jeu}/voix/{k}.m4a'), P)))
    with open(jeu + '/voix.js', 'w', encoding='utf-8', newline='\n') as f:
        f.write("'use strict';\n/* Voix enregistrées : durée de chaque réplique, en centièmes de seconde (fichier produit par art/tools/voix_monter.py) */\nconst VOIX = {" + ','.join(f"{k if not k[0].isdigit() else repr(k)}:{round(D[k] * 100)}" for k in sorted(D)) + '};\n')
    print(len(D), 'voix,', round(sum(D.values()) / 3600, 2), 'h,', round(sum(os.path.getsize(f'{jeu}/voix/{k}.m4a') for k in D) / 1e6, 1), 'Mo')
