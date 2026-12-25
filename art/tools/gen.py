"""Genere les images via agy en respectant le quota par rafales du modele d'image.
usage: python gen.py concurrence fichier1.json [fichier2.json ...]
Reprend ou il s'est arrete. Une image presente dans art/raw n'est jamais regeneree.
Un fichier art/raw/<nom>.claim reserve une image a une autre source (ChatGPT)."""
import random, json, subprocess, sys, os, re, time, tempfile, shutil, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
RAW = Path(__file__).resolve().parents[1] / "raw"; AGY = shutil.which("agy") or "agy"
gate = [0.0]; lock = threading.Lock()
def done(n): p = RAW / (n + ".png"); return p.exists() and p.stat().st_size > 20000
def log(*a): print(time.strftime("%H:%M:%S"), *a, flush=True)
def run(t):
    n = t["out"]; out = RAW / (n + ".png"); t0 = time.time()
    for attempt in range(400):
        if done(n) or (RAW / (n + ".claim")).exists(): return
        while time.time() < gate[0]: time.sleep(3)
        if done(n) or (RAW / (n + ".claim")).exists(): return
        refs = [str((RAW / r).resolve()) for r in t.get("refs", [])]
        msg = "Call your image generation tool ONCE to generate exactly one image (never draw with code, ask no question). If the tool returns an error, do NOT retry: reply only with the exact error message.\n"
        if refs: msg += "Pass these file(s) as reference image input(s): " + ", ".join(refs) + "\n"
        msg += "Image prompt (verbatim):\n<<<\n" + t["prompt"] + "\n>>>\n" + f"Aspect ratio: {t.get('ar','16:9')}. Then copy the generated file to exactly: {out}\nReply only DONE."
        wd = tempfile.mkdtemp(prefix="agypnc_"); txt = ""
        try:
            r = subprocess.run([AGY, "--dangerously-skip-permissions", "--print-timeout", "3m", "-p", msg], cwd=wd, capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=200, stdin=subprocess.DEVNULL); txt = r.stdout + r.stderr
        except subprocess.TimeoutExpired: txt = "timeout"
        if done(n): log("OK", n, f"{time.time()-t0:.0f}s"); return
        m = re.search(r"reset after (?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?", txt)
        if m and any(m.groups()):
            w = int(m[1] or 0) * 3600 + int(m[2] or 0) * 60 + int(m[3] or 0) + 4
            with lock: gate[0] = max(gate[0], time.time() + w)
            log("quota", n, f"attente {w}s")
        elif "503" in txt or "capacity" in txt.lower(): log("503", n); time.sleep(8 + random.random() * 14)
        else: log("echec", n, txt.strip()[-160:].replace("\n", " ")); time.sleep(6)
    log("ABANDON", n)
if __name__ == "__main__":
    n = int(sys.argv[1]); tasks = [t for f in sys.argv[2:] for t in json.load(open(f, encoding="utf-8"))]
    todo = [t for t in tasks if not done(t["out"])]; log(len(todo), "images a faire")
    with ThreadPoolExecutor(n) as ex: list(ex.map(run, todo))
    log("FIN", sum(done(t["out"]) for t in tasks), "/", len(tasks))
