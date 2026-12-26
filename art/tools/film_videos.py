"""Encode les boucles vidéo des décors et des illustrations : python art/tools/film_videos.py <dossier des prises>
   1080p, H.264, sans son. La dernière image répète la première : elle est retirée pour que la boucle ne marque pas d'arrêt."""
import sys, os, glob, subprocess, numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from concurrent.futures import ThreadPoolExecutor
from film_pack import SORTIE, note
UNE_FOIS = {'cs_bulle'}
DORES = ('bg_quai', 'bg_hall', 'bg_bar', 'bg_guichet')  # décors repris à l'acte 5, déjà teints : le filtre du jeu, recalculé à chaque image, coûtait 25 ms

def teinte():
    """la même teinte que OR dans acte45.js, sepia(.35) saturate(1.7) hue-rotate(-8deg) brightness(1.12), réduite à une seule matrice"""
    L = np.array([.213, .715, .072]); I = np.eye(3); c, s = np.cos(np.radians(-8)), np.sin(np.radians(-8))
    sep = .65 * I + .35 * np.array([[.393, .769, .189], [.349, .686, .168], [.272, .534, .131]]); sat = np.tile(L, (3, 1)) * (1 - 1.7) + 1.7 * I
    rot = np.tile(L, (3, 1)) + c * (I - np.tile(L, (3, 1))) + s * np.array([[-.213, -.715, .928], [.143, .140, -.283], [-.787, .715, .072]])
    return 'colorchannelmixer=' + ':'.join(f'{a}{b}={v:.5f}' for a, r in zip('rgb', 1.12 * rot @ sat @ sep) for b, v in zip('rgb', r))

def un(p, dore=False):
    n = os.path.basename(p)[:-4] + '_or' * dore; o = os.path.join(SORTIE, 'video', n + '.mp4'); crf = 23 if n.startswith('bg_') or n in ('carte', 'title') else 27
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-frames:v', '121', *(['-vf', 'scale=in_color_matrix=bt709,format=gbrp,' + teinte() + ',scale=out_color_matrix=bt709:out_range=tv'] if dore else []), '-an', '-map_metadata', '-1', '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-pix_fmt', 'yuv420p', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-threads', '4', '-movflags', '+faststart', o], check=True)
    return n, os.path.getsize(o)

if __name__ == '__main__':
    os.makedirs(os.path.join(SORTIE, 'video'), exist_ok=True); P = [p for p in sorted(glob.glob(sys.argv[1] + '/vid/*.mp4')) if os.path.basename(p)[:-4].split('_')[0] in ('bg', 'cs', 'title', 'carte')]
    if len(sys.argv) > 2: P = [p for p in P if os.path.basename(p)[:-4] in sys.argv[2:]]
    with ThreadPoolExecutor(4) as ex: R = list(ex.map(un, P)) + list(ex.map(lambda p: un(p, True), [p for p in P if os.path.basename(p)[:-4] in DORES]))
    note(lambda J: J['cine'].update({n: 1 if n in UNE_FOIS else 2 for n, _ in R})); print(len(R), 'vidéos', sum(s for _, s in R) // 1048576, 'Mo', sorted(((s // 1024, n) for n, s in R), reverse=True)[:8])
