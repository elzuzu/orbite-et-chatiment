"""Du texte affiché au texte dit : nombres en toutes lettres, sigles, didascalies, cris en majuscules.

dire(code, texte) renvoie la phrase à prononcer, ou '' quand il n'y a rien à dire (réplique muette).
Le texte affiché dans le jeu ne change jamais : seule la voix lit cette version.
"""
import re

from num2words import num2words

ESP = '\u00a0\u202f '
# lus lettre à lettre
EPELES = {'ADN', 'API', 'CAF', 'CDD', 'CDI', 'CGU', 'CV', 'GTA', 'IA', 'IP', 'PDG', 'PMR', 'PQ', 'QI', 'QR', 'RER', 'RH', 'RTT', 'SDF', 'USB',
          'VPN', 'ZFE', 'RSA', 'TVA', 'BD', 'DJ', 'TGV', 'SUV', 'BTP', 'CRS', 'HLM', 'RIB', 'NFT', 'DVD', 'CD', 'TV', 'PC', 'HD', 'SMS', 'GPS', 'PV'}
EPELES -= {'CAF'}  # « la caf », comme tout le monde
LETTRES = {'A': 'a', 'B': 'bé', 'C': 'cé', 'D': 'dé', 'E': 'eu', 'F': 'effe', 'G': 'gé', 'H': 'hache', 'I': 'i', 'J': 'ji', 'K': 'ka', 'L': 'elle', 'M': 'aime',
           'N': 'enne', 'O': 'o', 'P': 'pé', 'Q': 'cu', 'R': 'erre', 'S': 'esse', 'T': 'té', 'U': 'u', 'V': 'vé', 'W': 'double vé', 'X': 'ixe', 'Y': 'i grec', 'Z': 'zède'}
# prononciations fixées à la main (appliquées avant tout le reste)
FIXES = [
    (r'PQ-2D2', 'pé cu deux dé deux'), (r'PQ-42', 'pé cu quarante-deux'), (r'Contrôlo-3000', 'Contrôlo trois mille'),
    (r'BFMétéorite\+1', 'bé effe Météorite plus un'), (r'BFMétéorite|BFMÉTÉORITE', 'bé effe Météorite'),
    (r'Objet_047_final_FINAL_v2', 'objet zéro quarante-sept, final, FINAL, vé deux'), (r'MOUAHAHA10', 'mouahaha dix'),
    (r'49[-‑ ]3 bis', 'quarante-neuf trois bis'), (r'49[.\-‑ ]3\b(?!0)', 'quarante-neuf trois'), (r'4-9-3', 'quatre, neuf, trois'),
    (r'\b4 (\d{3})e\b', r'4\1e'), (r'\b0066\b', 'zéro zéro soixante-six'), (r'\b0067\b', 'zéro zéro soixante-sept'), (r'secteur 000', 'secteur zéro zéro zéro'),
    (r'\b8008135\b', 'huit cent mille huit cent treize, cinq'), (r'\b0-0\b', 'zéro à zéro'), (r'\bT2\b', 'té deux'), (r'\bE7\b', 'eu sept'), (r'\bA4\b', 'a quatre'),
    (r'\b9G\b', 'neuf gé'), (r'USB-Z 2', 'u esse bé zède deux'), (r'\bB\. B\.', 'bé bé'), (r'\bBernard B\.', 'Bernard Bé'), (r'\bS\. Éclipse', 'Solène Éclipse'),
    (r'\bVe République', 'cinquième République'), (r'\bVII\b', 'sept'), (r'\+ / MOIS −', 'plus, mois moins'), (r'MOIS −', 'mois moins'), (r'\s\+\s?', ' plus '), (r'_{2,}', 'blanc,'),
    (r'\b(\d+),(\d{2}) balles', r'\1 balles \2'), (r'\bn°\s*', 'numéro '), (r'\bM\. ', 'monsieur '), (r'\bMme ', 'madame '), (r'\bURSSAF\b', 'Ursaf'), (r'\bSIRET\b', 'Siret'), (r'\bKbis\b', 'ka bis'),
    (r'\bFNUC\b', 'Fnuc'), (r'\bSNRS\b', 'esse enne erre esse'), (r'\bNÉBUL\b', 'Nébul'), (r'\bENA\b', 'Éna'), (r'\bCACES\b', 'Cacesse'), (r'\bRAM\b', 'rame'), (r'\bPIB\b', 'pé i bé'),
    (r'\bDVDs\b', 'dé vé dé'), (r'\bOK\b', 'okay'), (r'KLÖNK', 'Kleunk'), (r'\bprompt\b', 'prompte'), (r'👍', 'pouce en l\'air'), (r'[♥✓−]', ' '), (r'&', ' et '), (r'(\d)\s*/\s*(\d)', r'\1 sur \2'),
]


def _entier(s):
    return num2words(int(s), lang='fr')


def _nombres(t):
    t = re.sub(rf'(?<=\d)[{ESP}](?=\d{{3}}(?!\d))', '', t)  # 4 212 -> 4212
    t = re.sub(r'\b(\d{1,2}) ?h ?(\d{2})\b', lambda m: f"{_h(m[1])} {_entier(m[2])}", t)
    t = re.sub(r'\b(\d{1,2}) h\b', lambda m: _h(m[1]), t)
    t = re.sub(r'\b(\d+)(?:e|ème)\b', lambda m: num2words(int(m[1]), lang='fr', to='ordinal'), t)
    t = re.sub(r'\b1er\b', 'premier', t)
    # prix : 49,30 -> quarante-neuf trente ; décimales longues : chiffre par chiffre
    t = re.sub(r'\b(\d+),(\d{2})\b', lambda m: f"{_entier(m[1])} {_entier(m[2])}", t)
    t = re.sub(r'\b(\d+),(\d+)\b', lambda m: f"{_entier(m[1])} virgule {' '.join(_entier(c) for c in m[2])}", t)
    t = re.sub(r'(\d)\s*%', r'\1 pour cent', t).replace('%', ' pour cent')
    t = re.sub(r'\b(\d+) g\b', r'\1 grammes', t)
    t = re.sub(r'\b0(\d+)\b', lambda m: 'zéro ' + _entier(m[1]), t)
    feminin = lambda m: _entier(m[1]) + ('e' if m[1].endswith('1') and not m[1].endswith('11') else '') + m[2]
    t = re.sub(r'\b(\d*1)( (?:réplique|page|victoire|minute|heure|seconde|étoile|chanson)s?)\b', feminin, t)
    return re.sub(r'\d+', lambda m: _entier(m[0]), t)


def _h(s):
    n = int(s)
    return 'minuit' if n == 0 else ('une heure' if n == 1 else 'vingt et une heures' if n == 21 else f'{_entier(s)} heures')


def _sigles(t):
    def f(m):
        w = m[0]
        return ' '.join(LETTRES[c] for c in w) if w in EPELES else w
    return re.sub(r'(?<![\w])[A-Z]{2,4}(?![\w])', f, t)


def _majuscules(t):
    """Les mots criés en capitales sont lus normalement : le modèle épelle parfois les capitales."""
    t = re.sub(r"[A-ZÀ-ÖØ-ÝŒ]{2,}", lambda m: m[0].lower(), t)
    t = re.sub(r"\b[A-ZÀ-Ý]['’][A-ZÀ-Ý]\b", lambda m: m[0].lower(), t)
    return re.sub(r"(?<![\w-])(?:[A-ZÀÇÉÊÔ](?=['’][a-zà-ÿœ])|[AÀY](?= [a-zà-ÿœ]))", lambda m: m[0].lower(), t)  # IL N'A -> il n'a


def dire(code, t):
    t = re.sub(r'\*[^*]*\*', ' ', t)  # *hoche la tête*
    t = re.sub(r'\((Je crois que[^)]*)\)', r'\1', t)
    t = re.sub(r'\((?:bas|soupir|au loin[^)]*|sanglots|en veille|essoufflé|il pleure|il pouffe|à la radio|haut-parleur|au téléphone|message vocal|dans le mégaphone|tonnerre|radio|télé|klaxons)\)', ' ', t)
    for a, b in FIXES:
        t = re.sub(a, b, t)
    t = _majuscules(_nombres(_sigles(t)))
    t = re.sub(r'[«»“”"()\[\]]', ' ', t).replace('’', "'")
    t = re.sub(r'(\w)…(\w)', r'\1… \2', t)
    t = re.sub(r'\s*…\s*', '… ', t)
    t = re.sub(r'\s+[-–—]\s+|\s*[–—]\s*', ', ', t)
    t = re.sub(r'(.)\1{3,}', r'\1\1\1', t)  # CHAAAAARGE
    t = re.sub(r'\s+([,.])', r'\1', t)
    t = re.sub(rf'[{ESP}]+', ' ', t)
    t = re.sub(r'\s*([!?:;])', r' \1', t)
    t = re.sub(r'(?:\s*[,.;:…])+\s*([.!?])', r' \1', t).replace(' .', '.')
    t = re.sub(r'([!?])\s+(?=[!?])', r'\1', t)
    t = re.sub(r'…(?:\s*…)+', '…', t)
    t = re.sub(r'([:,;])\s*…\s*', r'\1 ', t)
    t = re.sub(r'[,:;]+\s*$', '…', t)
    t = re.sub(r'^[\s,.;:!?…]+', '', t).strip()
    if not re.search(r'[a-zà-ÿœ]', t, re.I):
        return ''
    t = t[0].upper() + t[1:]
    return re.sub(r'([.!?…] )([a-zà-ÿœ])', lambda m: m[1] + m[2].upper(), t)
