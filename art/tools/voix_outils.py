"""Mesures communes aux deux scripts de voix : ce que l'oreille ferait, en chiffres."""
import difflib
import glob
import json
import re
import unicodedata

import numpy as np

from voix_texte import dire


def lettres(t):
    t = re.sub(r'\bp\.?\s?q\.?\s?-?(?=\s?\d)', 'PQ-', t, flags=re.I)
    t = unicodedata.normalize('NFD', dire('', t).lower().replace('œ', 'oe'))
    return re.sub(r'[^a-z]', '', t)


def fidele(voulu, entendu):
    """1 = la transcription retrouve exactement le texte."""
    a, b = lettres(voulu), lettres(entendu)
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio() if a or b else 1.0


def prises(dos):
    """Toutes les prises enregistrées, quel que soit le nombre de processus qui y ont travaillé."""
    P = {}
    for f in sorted(glob.glob(dos + '/prises*.json')):
        for k, q in json.load(open(f, encoding='utf-8')).items():
            if k not in P or (q['n'], q['f']) > (P[k]['n'], P[k]['f']):
                P[k] = q
    return P


class Oreille:
    def __init__(self, modele='large-v3'):
        from faster_whisper import WhisperModel
        self.m = WhisperModel(modele, device='cuda', compute_type='int8_float16')

    def __call__(self, onde, sr, voulu=None):
        import librosa
        x = librosa.resample(np.asarray(onde, dtype=np.float32), orig_sr=sr, target_sr=16000) if sr != 16000 else onde
        x = np.concatenate([np.zeros(4800, np.float32), x, np.zeros(8000, np.float32)])
        for soin in (1, 3) if voulu else (3,):  # écoute rapide, puis soignée seulement s'il y a un doute
            seg, _ = self.m.transcribe(x, language='fr', beam_size=soin, condition_on_previous_text=False, without_timestamps=True, vad_filter=False)
            t = ' '.join(s.text.strip() for s in seg)
            if voulu and fidele(voulu, t) > .97:
                break
        return t


def hauteur(x, sr):
    """Hauteur médiane de la voix, en Hz (autocorrélation, trames voisées)."""
    import librosa
    f = librosa.yin(np.asarray(x, dtype=np.float32), fmin=60, fmax=500, sr=sr, frame_length=2048, hop_length=512)
    e = librosa.feature.rms(y=np.asarray(x, dtype=np.float32), frame_length=2048, hop_length=512)[0]
    n = min(len(f), len(e)); f, e = f[:n], e[:n]
    ok = (e > .25 * e.max()) & (f > 62) & (f < 480)
    return float(np.median(f[ok])) if ok.sum() > 5 else 0.0
