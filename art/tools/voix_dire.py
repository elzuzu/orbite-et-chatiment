"""Étape 2 : faire dire chaque réplique par OmniVoice avec la voix du personnage, réécouter avec Whisper, refaire les ratées.

    python art/tools/voix_dire.py DOSSIER repliques.json [limite] [part/total]      (reprise automatique)

Avec « 0/2 » et « 1/2 », deux processus se partagent le travail. Les voix pas encore notées dans essais.json sont laissées pour plus tard.
"""
import json
import os
import sys
import time
import zlib

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('PYTORCH_ALLOC_CONF', 'expandable_segments:True')
import numpy as np
import soundfile as sf
import torch
from voix_distribution import V, voix
from voix_outils import Oreille, fidele, prises
from voix_rapide import rapide
from voix_texte import dire

dos, rep, limite = sys.argv[1], json.load(open(sys.argv[2], encoding='utf-8')), int(sys.argv[3]) if len(sys.argv) > 3 else 10 ** 9
part, total = map(int, sys.argv[4].split('/')) if len(sys.argv) > 4 else (0, 1)
sys.stdout.reconfigure(encoding='utf-8')
brut = dos + '/brut'
os.makedirs(brut, exist_ok=True)
essais = json.load(open(dos + '/essais.json', encoding='utf-8'))
choix = json.load(open(dos + '/choix.json', encoding='utf-8')) if os.path.exists(dos + '/choix.json') else {}
fiche = f'{dos}/prises_{part}_{total}.json'
P = {k: q for k, q in prises(dos).items() if zlib.crc32(k.encode()) % total == part}
os.environ['USE_HUB_KERNELS'] = '0'  # noyaux facultatifs, incompatibles avec Windows
if total > 1:
    torch.cuda.set_per_process_memory_fraction(.78 / total)  # le reste va à Whisper
from omnivoice import OmniVoice
m = rapide(OmniVoice.from_pretrained('k2-fsa/OmniVoice', device_map='cuda:0', dtype=torch.float16))
sr, ouie, modeles = m.sampling_rate, Oreille(), {}


def modele(v):
    if v not in modeles:
        k = choix.get(v, essais[v][0]['k'])
        with torch.inference_mode():  # la bibliothèque l'oublie : huit gigaoctets pour rien
            modeles[v] = m.create_voice_clone_prompt(f"{dos}/essais/{v.replace('!', '_cri')}_{k}.wav", dire(v, V[v][1]))
    return modeles[v]


sec_ref = {v: sf.info(f"{dos}/essais/{v.replace('!', '_cri')}_{choix.get(v, q[0]['k'])}.wav").duration for v, q in essais.items()}
ref = {v: round(s / 2) for v, s in sec_ref.items()}
# un échantillon débité à toute allure donnerait un personnage incompréhensible : pas plus de vingt caractères par seconde, avant le réglage du rôle
allure = {v: V[v][3] * min(1, 20 / (len(dire(v, V[v][1])) / s)) for v, s in sec_ref.items()}
A = []
for k, r in rep.items():
    v, t = voix(r['c'], r['t'])
    d = dire(r['c'], t)
    if not d or v not in essais or zlib.crc32(k.encode()) % total != part:
        continue
    q = P.get(k)
    if q and q['v'] == v and q['d'] == d and not (len(d) > 25 and len(d) / q['s'] > 25) and os.path.exists(f'{brut}/{k}.flac') and (q['f'] >= .93 or q['n'] >= 5):
        continue
    if q and (q['v'] != v or q['d'] != d or len(d) > 25 and len(d) / q['s'] > 25):
        P.pop(k)
    A.append((k, v, d))
A.sort(key=lambda a: (ref[a[1]], len(a[2])))  # des lots homogènes : moins de remplissage
A = A[:: max(1, len(A) // limite)] if limite < len(A) else A
print(len(A), 'répliques à dire', flush=True)
t0, sec = time.time(), 0


def seuil(d):
    return .93 if len(d) > 25 else .85 if len(d) > 10 else .6


def genere(lot):
    try:
        return m.generate(text=[d for _, _, d in lot], language='fr', voice_clone_prompt=[modele(v) for _, v, _ in lot], speed=[allure[v] for _, v, _ in lot], num_step=32, guidance_scale=2.0)
    except torch.OutOfMemoryError:
        if len(lot) == 1:
            raise
    torch.cuda.empty_cache()
    return genere(lot[:len(lot) // 2]) + genere(lot[len(lot) // 2:])


def passe(L, n):
    """Une prise pour chaque réplique ; renvoie celles qu'il faut refaire."""
    global sec
    refaire, i = [], 0
    while i < len(L):
        lot = []
        while i < len(L) and len(lot) < 24 and (len(lot) + 1) * (len(L[i][2]) + 130) < 4800 and len(lot) * len(L[i][2]) < 1400:
            lot.append(L[i]); i += 1
        torch.manual_seed(100 * n + i)
        X = genere(lot)
        for (k, v, d), x in zip(lot, X):
            x = np.asarray(x, dtype=np.float32).reshape(-1)
            muet = len(x) < .15 * sr or not np.isfinite(x).all() or np.abs(x).max() < .01
            if muet:
                x = np.zeros(int(.3 * sr), np.float32)
            s = len(x) / sr
            sec += s
            f = 0 if muet else fidele(d, ouie(x, sr, d))
            debit = len(d) / max(.2, s)
            if len(d) > 25 and (debit > 25 or debit < 7) or len(d) <= 25 and s > 4.5:
                f -= .3
            q = P.get(k)
            if not q or f > q['f']:
                sf.write(f'{brut}/{k}.flac', x, sr)
                P[k] = dict(v=v, d=d, f=round(f, 3), s=round(s, 2), n=n)
            P[k]['n'] = n
            if P[k]['f'] < seuil(d):
                refaire.append((k, v, d))
        if i % 5 < 1 or i >= len(L):
            print(f'  prise {n} : {i}/{len(L)}, {sec / 60:.1f} min de voix en {time.time() - t0:.0f} s, à refaire {len(refaire)}', flush=True)
        json.dump(P, open(fiche, 'w', encoding='utf-8'), ensure_ascii=False)
    json.dump(P, open(fiche, 'w', encoding='utf-8'), ensure_ascii=False)
    return refaire


for n in range(1, 6):
    if A:
        A = passe(A, n)
L = sorted(P.values(), key=lambda q: q['f'])
print('moyenne', round(float(np.mean([q['f'] for q in L])), 4), '| sous le seuil', sum(q['f'] < seuil(q['d']) for q in L), '| pires', [(q['v'], q['f'], q['d'][:60]) for q in L[:15]])
