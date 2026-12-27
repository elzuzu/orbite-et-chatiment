"""Comparer le montage Sound installé aux sources, aux fichiers et à la table du jeu."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import json
import re
import wave
import numpy as np
from voix_sound import DOS, ASSETS, empreinte
from voix_distribution import voix

def charge(f):
    return json.loads((DOS / (f+'.json')).read_text(encoding='utf8'))

def bord(src, point):
    with wave.open(str(DOS/src), 'rb') as w:
        sr = w.getframerate()
        n = int(sr * .016)
        i = round(point * sr)
        if i < n or i+n > w.getnframes():
            return 0
        w.setpos(i-n)
        return np.std(np.frombuffer(w.readframes(2*n),np.int16))/32768

def audit():
    inv = charge('catalogue')
    catalogue, intro = inv['catalogue'], inv['intro']
    suivi = charge('suivi')
    table = dict(re.findall(r"'?(\w+)'?:(\d+)", (ASSETS/'voix.js').read_text(encoding='utf8')))
    fichiers = {p.stem for p in (ASSETS/'voix').glob('*.m4a')}
    if inv['inconnus'] or set(catalogue)!=set(table) or set(table)!=fichiers:
        raise ValueError('Inventaire obsolète')
    roles = {k:voix(r['c'],r['t'])[0] for k,r in catalogue.items()}
    coupes = []
    for k,l in suivi.items():
        if empreinte(ASSETS/'voix'/(k+'.m4a'))!=l['sha256'] or int(table[k])!=l['cs']:
            raise ValueError(k)
        f,a,b = l['prise']
        for p in [a,b]:
            if bord(f,p)>.005:
                coupes.append((k,roles[k],p))
    print('Coupes à écouter',coupes)
    total, fait = Counter(roles.values()), Counter(roles[k] for k in suivi)
    print(' '.join(f'{r} {fait[r]}/{total[r]}' for r in sorted(fait)))
    studio = charge('studio')
    refus = set(charge('refus'))
    essais = Counter(k for s in studio['sources'].values() for k,_,_ in s['cuts'])
    for s in studio['sources'].values():
        wav = DOS/s['file']
        if not wav.is_file() or (wav.name.startswith('music-') and not wav.with_suffix('.dat').is_file()):
            raise ValueError(wav)
    def raison(k):
        v = roles[k]
        if k in refus:
            return 'prise bloquée'
        if k in studio.get('incidents', {}):
            return studio['incidents'][k]
        if essais[k]:
            return 'prise écartée'
        if v not in studio.get('doublures', {}):
            if v in ('G','G!') or studio['voices'].get(v)=='content_policy_violation':
                return 'voix refusée'
            if v=='VEN':
                return 'sauvegarde non confirmée'
        return 'à enregistrer'
    reste = {k:dict(role=roles[k],texte=t['t'],intro=k in intro,motif=raison(k),essais=essais[k]) for k,t in catalogue.items() if k not in suivi}
    if refus.intersection(suivi):
        raise ValueError('Entrée bloquée dans le montage')
    print(Counter(t['motif'] for t in reste.values()))
    (DOS/'reste.json').write_text(json.dumps(reste,ensure_ascii=False,indent=1),encoding='utf8')
    print(len(suivi),'/',len(table),'remplacées, dont',sum(k in suivi for k in intro),'/',len(intro),'intro')
    if coupes:
        raise SystemExit(1)
    import av
    def controle(k):
        with av.open(str(ASSETS/'voix'/(k+'.m4a'))) as source:
            flux = source.streams.audio[0]
            total = 0
            pic = 0.
            for frame in source.decode(flux):
                x = frame.to_ndarray()
                if not np.isfinite(x).all():
                    raise ValueError(k)
                pic = max(pic,float(np.max(np.abs(x))))
                total += frame.samples
            if pic<.001 or abs(total/flux.rate-int(table[k])/100)>.06:
                raise ValueError((k, total/flux.rate, table[k], pic))
    with ThreadPoolExecutor(6) as pool:
        list(pool.map(controle,table))
    print(len(table),'fichiers décodés, non muets et de durée conforme')

if __name__=='__main__':
    audit()
