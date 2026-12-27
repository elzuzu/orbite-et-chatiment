'use strict';
/* Animations filmées. Chaque personnage, chaque décor et chaque illustration a été animé en vidéo.
   Personnages : la vidéo est détourée et rangée en planches d'images, assets/anim/<planche>_<clip>.webp, décrites par assets/anim.js.
   Décors et illustrations : boucles vidéo, assets/video/<nom>.mp4, listées dans assets/anim.js.
   Tant qu'une animation n'est pas chargée, ou si elle manque, l'image fixe la remplace : on ne perd jamais rien à l'écran.
   Fabrication : art/tools/film_*.py. Réglage : Options, « Décors et personnages animés ». */
const FILM = typeof ANIM !== 'undefined' ? ANIM : {}, CINE = typeof CINEMA !== 'undefined' ? CINEMA : {};

/* ================= PERSONNAGES ================= */
/* clip : n images à fps images par seconde, cols colonnes de cases w x h ; (ax, ay) : point du sol dans la case ; H : hauteur du personnage dans la planche.
   s : suite des images à montrer, quand certaines servent plusieurs fois ; z : 1 si le clip va et vient ; m : 1 s'il se joue une fois puis tient sa dernière image */
const LEGER = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches || typeof navigator !== 'undefined' && navigator.deviceMemory <= 4; // téléphones et petites machines : moins de planches en mémoire
const HEROS = ['mc', 'mf', 'md', 'rf', 'rc', 'rd', 'pf', 'pc', 'reach', 'crouch', 'shock', 'shrug'], GARDE = new Set(HEROS.map(c => 'hero_' + c)); // planches du héros gardées en mémoire ; ses manies se chargent quand il commence à s'ennuyer
const planches = new Map(), PLMAX = LEGER ? 20 : 28;
function planche(base, c) {
  const k = base + '_' + c; let p = planches.get(k); if (p) { planches.delete(k); planches.set(k, p); return p; }
  if (HEADLESS || !(FILM[base] && FILM[base][c])) return null;
  p = { vu: G.time }; const i = new Image(); i.onload = () => { const f = () => { p.im = i; p.ok = true; }; i.decode ? i.decode().then(f, f) : f(); }; i.onerror = () => { p.bad = true; console.warn('animation manquante', k); }; i.src = 'assets/anim/' + k + '.webp'; planches.set(k, p);
  if (planches.size > PLMAX) for (const [q, v] of planches) { if (planches.size <= PLMAX) break; if (G.time - v.vu > 20 && q !== k && !GARDE.has(q)) planches.delete(q); }
  return p;
}
const filmPret = (base, c) => { const p = planche(base, c); return !!(p && p.ok); };
function filmCharge(base) { if (!HEADLESS && FILM[base]) for (const c in FILM[base]) planche(base, c); }
function filmHeros(vol) { if (!HEADLESS && FILM.hero) for (const c of vol ? [...HEROS, 'fr', 'fp'] : HEROS) planche('hero', c); }
function filmPiece(r) { filmHeros(r.float); cine(teint(r.bg, r.filter)); for (const k in r.actors) { const a = r.actors[k], c = CHARS[a.c]; if (c && c.img) [aimg(a), ...(a.also || [])].forEach(filmCharge); } }
/* un état par personnage à l'écran : clip courant, clip précédent (fondu court entre les deux, sauf quand le héros part, tourne ou s'arrête : coupe franche, sans fantôme) */
const scenes = {}, FONDU = .13, MARCHE = { mc: 1, mf: 1, md: 1 };
function scene(id, base, c) {
  const k = base + '_' + c; let s = scenes[id]; if (!s || G.time - s.vu > .5) s = scenes[id] = { k, base, c, t0: G.time - 5 * graine(id), av: null, vu: 0 };
  if (s.k !== k) { s.av = base === 'hero' && (MARCHE[c] || MARCHE[s.c]) ? null : { base: s.base, c: s.c, i: s.i || 0, t: G.time }; s.k = k; s.base = base; s.c = c; s.t0 = G.time; } s.vu = G.time; return s;
}
const duree = f => (f.s ? f.s.length : f.n) - 1; // rang de la dernière image
function case_(c, base, clip, i, H) {
  const f = FILM[base][clip], p = planche(base, clip); if (!p || !p.ok) return; p.vu = G.time; i = Math.max(0, Math.min(duree(f), i | 0)); const k = H / f.H, n = f.s ? f.s[i] : i;
  c.drawImage(p.im, (n % f.cols) * f.w, Math.floor(n / f.cols) * f.h, f.w, f.h, -f.ax * k, -f.ay * k, f.w * k, f.h * k);
}
/* dessine un personnage filmé ; o.i : avancement imposé, de 0 à 1 (marche) ; o.n : image imposée ; sinon le clip se déroule tout seul. Renvoie false s'il faut se rabattre sur l'image fixe */
function filme(base, clip, x, y, H, flip, o = {}) {
  if (!anim() || !FILM[base] || !FILM[base][clip] || !filmPret(base, clip)) return false;
  const f = FILM[base][clip], s = scene(o.id || base, base, clip), t = Math.max(0, G.time - s.t0) * f.fps, d = duree(f); let i;
  if (o.n != null) i = o.n; else if (o.i != null) i = Math.floor((((o.i % 1) + 1) % 1) * (d + 1)); else if (f.m) i = Math.min(d, t); else if (f.z) { i = t % (2 * d); if (i > d) i = 2 * d - i; } else i = t % (d + 1);
  s.i = i; cx.save(); cx.translate(x, y); if (flip) cx.scale(-1, 1); if (o.rot) cx.rotate(o.rot); if (o.sy) cx.scale(1, o.sy);
  const q = s.av ? (G.time - s.av.t) / FONDU : 1, al = cx.globalAlpha;
  if (q < 1 && filmPret(s.av.base, s.av.c)) { case_(cx, s.av.base, s.av.c, s.av.i, H); cx.globalAlpha = al * q; }
  case_(cx, base, clip, i, H); cx.globalAlpha = al; cx.restore(); return true;
}
/* personnage secondaire : r au repos, p en parlant ; dans un groupe, p1 ou p2 selon celui qui parle. Une pose imposée par l'histoire garde son image fixe.
   La vidéo bouge déjà : on ne l'étire jamais (sy, sx ne servent qu'aux images fixes), sinon les sièges et les pieds s'étirent avec. Entre deux répliques, on tient la parole un instant.
   Si la planche de la parole n'est pas encore chargée, on garde celle du repos : l'image fixe est un autre dessin. */
const SOUFFLE = .15;
function filmeActeur(base, i, x, y, H, flip, o) {
  const F = FILM[base]; if (!F || o.pose) return false; const g = o.parle && G.talk && CHARS[G.talk.code] ? CHARS[G.talk.code].gf : 0;
  const s = scenes[o.id], dit = g && F['p' + g] ? 'p' + g : F.p ? 'p' : 'p1'; let c = 'r';
  if (o.parle) { if (filmPret(base, dit)) c = dit; } else if (s && s.base === base && G.time - (s.dit ?? -9) < SOUFFLE) c = s.c;
  if (!filme(base, c, x, y, H, flip, { id: o.id, rot: o.rot })) return false; if (o.parle) scenes[o.id || base].dit = G.time; return true;
}
/* le personnage est-il filmé en ce moment ? L'ombre lumineuse des hologrammes coûte trop cher sur une planche : une lueur la remplace */
const filmActif = (base, a) => anim() && a.frame == null && !!FILM[base] && !!FILM[base].r && filmPret(base, 'r');
/* le héros : marche de côté, de face, de dos ; attente, parole, gestes de l'histoire (reach, crouch, shock, shrug), petites manies quand il s'ennuie (m1 à m4).
   FOULEE : unités de h.phase par cycle de marche, calculées sur la planche de profil pour que les pieds ne glissent pas (art/tools/film_marche.py) */
const FOULEE = 8.23, FOULEE2 = 7.01, MANIES = ['m1', 'm2', 'm3', 'm4']; let pas = 0, phV = 0, poseV = null, poseT = 0, poseF = false;
function filmeHeros(h, hh, parle) {
  const R = FILM.hero; if (!anim() || !R) return false; const fl = h.dir === 'l', cote = fl || h.dir === 'r', o = { id: 'G' }, d = (c, f, q) => filme('hero', c, h.x, h.y, hh, f, q ? { ...o, ...q } : o);
  const va = h.walk || G.time - (h.drive || -9) < .09; if (va && !(scenes.G && MARCHE[scenes.G.c] && G.time - scenes.G.vu < .3)) pas = .25; // il part jambes jointes : le passage de l'arrêt à la marche ne se voit pas
  pas += Math.max(0, h.phase - phV) / (h.run ? FOULEE2 : FOULEE); phV = h.phase; if (h.pose !== poseV) { poseV = h.pose; poseT = G.time; poseF = false; }
  if (va) return cote ? d('mc', fl, { i: pas }) : d(h.dir === 'b' ? 'md' : 'mf', false, { i: pas });
  /* un geste : aller, tenue, puis retour en marche arrière */
  if (h.pose && G.time - poseT > (parle ? 1.3 : 3.2)) poseF = true; const s = scenes.G, geste = h.pose && !poseF && R[h.pose] ? h.pose : null, br = 1 + Math.sin(G.time * 2) * .004, fg = c => fl && (c === 'reach' || c === 'crouch');
  if (geste) { if (s) s.ret = 0; return d(geste, fg(geste), { sy: br }); }
  if (s && !s.fin && R[s.c] && R[s.c].m && !MANIES.includes(s.c) && G.time - s.vu < .3) { if (!s.ret) { s.ret = G.time; s.ri = s.i; } const n = s.ri - (G.time - s.ret) * R[s.c].fps * 1.25; if (n > .5) return d(s.c, fg(s.c), { n }); }
  /* il s'ennuie : une manie toutes les douze secondes */
  const u = G.time - heroVu - 6; if (!parle && u > -4) { const k = Math.max(0, Math.floor(u / 12)), c = MANIES[(k + Math.floor(heroVu)) % 4]; if (R[c] && filmPret('hero', c) && u > 0 && u - k * 12 < (duree(R[c]) + 1) / R[c].fps) return d(c); }
  if (h.dir === 'b' && !parle) return d('rd'); if (cote) return d(parle ? 'pc' : 'rc', fl); return d(parle ? 'pf' : 'rf');
}

/* ================= DÉCORS ET ILLUSTRATIONS ================= */
const videos = new Map(); let ecran = null;
function cine(nom) {
  let v = videos.get(nom); if (v) { videos.delete(nom); videos.set(nom, v); return v; } if (HEADLESS || !CINE[nom]) return null;
  v = document.createElement('video'); v.muted = v.defaultMuted = true; v.loop = CINE[nom] !== 1; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.src = 'assets/video/' + nom + '.mp4';
  v.onerror = () => { v.bad = true; }; videos.set(nom, v); if (videos.size > 5) { const [k] = videos.keys(); fermeCine(k); } return v;
}
function fermeCine(k) { const v = videos.get(k); if (!v) return; videos.delete(k); v.pause(); v.removeAttribute('src'); v.load(); }
function cineJoue(v) { if (v.paused && !v.ended && !v.bad && !v.att) { v.att = 1; const p = v.play(); if (p) p.then(() => { v.att = 0; }, () => { v.att = 0; }); else v.att = 0; } }
/* relance une illustration au début de son plan */
function cineDebut(nom) { const v = nom && cine(nom); if (v) { v.t0 = 0; try { v.currentTime = 0; } catch { } cineJoue(v); } }
/* l'acte 5 reprend des décors en doré : leur vidéo existe déjà teinte, le filtre serait trop lent à recalculer à chaque image */
const teint = (nom, filtre) => filtre && CINE[nom + '_or'] ? nom + '_or' : nom;
/* renvoie une toile 1920 x 1080 avec l'image courante de la vidéo, ou null */
function filmDecor(nom, filtre, fixe) {
  if (!anim() || !CINE[nom]) return null; const n = teint(nom, filtre); if (n !== nom) { nom = n; filtre = ''; } const v = cine(nom); if (v.bad) return null; cineJoue(v); if (!ecran) ecran = toile(W, H); const c = ecran.x, m = nom + '|' + (filtre || '');
  for (const [k, w] of videos) if (k !== nom && !w.paused && G.time - (w.vu || 0) > .6) w.pause(); v.vu = G.time;
  if (v.readyState >= 2 && !(v.seeking && ecran.nom === m)) {
    if (!v.t0) v.t0 = G.time; const q = Math.min(1, (G.time - v.t0) / .4); c.globalAlpha = 1; if (q < 1 && fixe.ok) c.drawImage(fixe, 0, 0, W, H); if (filtre) c.filter = filtre; c.globalAlpha = q; c.drawImage(v, 0, 0, W, H); c.globalAlpha = 1; if (filtre) c.filter = 'none'; ecran.nom = m; return ecran;
  }
  return ecran.nom === m ? ecran : null;
}
