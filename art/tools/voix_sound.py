"""Monter uniquement les prises écoutées et validées. Sans --installer, prépare les fichiers à part."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import shutil
import tempfile
import wave

import numpy as np
from voix_distribution import V, voix
from voix_monter import monte, ff, SR

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / 'game/assets'
DOS = ROOT / 'art/raw/sound'


def empreinte(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()


def produire(k, replique, prise, sortie):
    source, debut, fin = prise
    if not re.fullmatch(r'[\w.-]+\.wav', source):
        raise ValueError(source)
    with wave.open(str(DOS / source), 'rb') as w:
        sr = w.getframerate()
        if not 0 <= debut < fin <= w.getnframes()/sr + .001:
            raise ValueError(prise)
        w.setpos(round(debut*sr))
        raw = w.readframes(round(fin*sr)-round(debut*sr))
        params = w.getparams()
    role = voix(replique['c'], replique['t'])[0]
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / 'segment.wav'
        with wave.open(str(path), 'wb') as w:
            w.setparams(params)
            w.writeframes(raw)
        duree = monte(str(path), V[role][2], str(sortie))
    audio = np.frombuffer(ff(['-i', str(sortie), '-f', 'f32le', '-']), np.float32)
    if duree < .15 or abs(len(audio)/SR-duree) > .06 or not np.isfinite(audio).all() or np.std(audio)<.008:
        raise ValueError(f'Audio invalide {k}')
    return round(duree*100)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--installer', action='store_true')
    args = parser.parse_args()
    catalogue = json.loads((DOS/'catalogue.json').read_text(encoding='utf8'))
    rep = catalogue['catalogue']
    if catalogue['inconnus']:
        raise ValueError('Inventaire incomplet')
    prises = json.loads((DOS/'valides.json').read_text(encoding='utf8'))
    table = ASSETS/'voix.js'
    texte = table.read_bytes().decode('utf8')
    dest = DOS/'montage'
    dest.mkdir(exist_ok=True)
    suivi = DOS/'suivi.json'
    etat = json.loads(suivi.read_text()) if suivi.exists() else {}
    for k,p in prises.items():
        if k not in rep:
            raise ValueError(k)
        cible = ASSETS/'voix'/f'{k}.m4a'
        if k in etat:
            if empreinte(cible) != etat[k]['sha256']:
                raise ValueError(f'Fichier modifié depuis installation : {k}')
            if etat[k]['prise'] == p:
                continue
        fichier = dest/cible.name
        cs = produire(k, rep[k], p, fichier)
        texte, n = re.subn(r"(?<=[{,])('?" + re.escape(k) + r"'?:)\d+", lambda m:m[1]+str(cs), texte)
        if n != 1:
            raise ValueError(k)
        etat[k] = dict(prise=p, cs=cs, sha256=empreinte(fichier))
    if args.installer:
        backup = DOS/'avant'
        backup.mkdir(exist_ok=True)
        if not (backup/table.name).exists():
            shutil.copy2(table,backup)
        for k in prises:
            cible = ASSETS/'voix'/f'{k}.m4a'
            if empreinte(cible)==etat[k]['sha256']:
                continue
            if not (backup/cible.name).exists():
                shutil.copy2(cible,backup)
            shutil.copy2(dest/cible.name,cible)
        table.write_bytes(texte.encode('utf8'))
        suivi.write_text(json.dumps(etat,indent=2))
    print('Installées' if args.installer else 'Préparées',len(etat),'/',len(rep),
          'dont intro',len(set(catalogue['intro']) & etat.keys()),'/',len(catalogue['intro']))


if __name__ == '__main__':
    main()
