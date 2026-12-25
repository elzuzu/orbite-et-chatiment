"""Étape 1 : inventer une voix par personnage avec VoxCPM2 (à partir d'une description), garder la meilleure prise.

    python art/tools/voix_creer.py DOSSIER [prises] [code ou code:prises…]      (0 prise : noter seulement ce qui existe)
"""
import json
import math
import os
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
import soundfile as sf
import torch
from voix_distribution import MEME, V
from voix_outils import Oreille, fidele, hauteur
from voix_texte import dire

dos, prises, codes = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 4, sys.argv[3:] or list(V)
nb = {c.split(':')[0]: int(c.split(':')[1]) if ':' in c else prises for c in codes}; codes = list(nb)
sys.stdout.reconfigure(encoding='utf-8')
os.makedirs(dos + '/essais', exist_ok=True)
nom = lambda c: c.replace('!', '_cri')
if prises:
    if not hasattr(torch.jit, 'script'):  # retiré des PyTorch récents ; simple accélération, on s'en passe
        torch.jit.script = lambda f=None, *a, **k: f
    from voxcpm import VoxCPM
    from voxcpm.modules.minicpm4 import model as _mini
    # le cache prévu pour huit mille pas remplit 12 Go à lui seul : une phrase d'essai en demande moins de quatre cents
    for _c in vars(_mini).values():
        if isinstance(_c, type) and hasattr(_c, 'setup_cache'):
            _c.setup_cache = (lambda f: lambda self, lot, longueur, *a: f(self, lot, min(longueur, 768), *a))(_c.setup_cache)
    m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False)
    torch.cuda.empty_cache()
    print('mémoire', round(torch.cuda.memory_allocated() / 1e9, 1), 'Go', flush=True)
    sr = m.tts_model.sample_rate
    for k in range(max(nb.values())):
        for c in [c for c in codes if k < nb[c]]:
            desc, phrase, *_ = V[c]
            f = f'{dos}/essais/{nom(c)}_{k}.wav'
            if os.path.exists(f):
                continue
            torch.manual_seed(1000 * k + 7)
            if c in MEME:
                de, prise, desc = MEME[c]
                x = m.generate(text=f'({desc}){dire(c, phrase)}', reference_wav_path=f'{dos}/essais/{nom(de)}_{prise}.wav', cfg_value=2.0, inference_timesteps=10)
            else:
                x = m.generate(text=f'({desc}){dire(c, phrase)}', cfg_value=2.0, inference_timesteps=10)
            sf.write(f, np.asarray(x, dtype=np.float32).squeeze(), sr)
            print('créée', c, k, flush=True)
    del m
    torch.cuda.empty_cache()
ouie = Oreille()
fiche = dos + '/essais.json'
R = json.load(open(fiche, encoding='utf-8')) if os.path.exists(fiche) else {}
for c in codes:
    phrase, cible = dire(c, V[c][1]), V[c][4]
    L = []
    for k in range(9):
        if not os.path.exists(f'{dos}/essais/{nom(c)}_{k}.wav'):
            continue
        x, r = sf.read(f'{dos}/essais/{nom(c)}_{k}.wav', dtype='float32')
        fi, h, d = fidele(phrase, ouie(x, r)), hauteur(x, r), len(x) / r
        debit = len(phrase) / d
        note = 3 * fi - .8 * abs(math.log2(max(h, 40) / cible)) - (.5 if debit > 24 or debit < 7 else 0) - (1 if d > 19 else 0)
        L.append(dict(k=k, fidele=round(fi, 3), hz=round(h), s=round(d, 1), debit=round(debit, 1), note=round(note, 3)))
    if not L:
        continue
    L.sort(key=lambda q: -q['note'])
    R[c] = L
    print(c, cible, L[0], '| autres', [(q['note'], q['fidele'], q['hz']) for q in L[1:]], flush=True)
json.dump(R, open(fiche, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
