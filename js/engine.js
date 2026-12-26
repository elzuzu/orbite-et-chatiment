'use strict';
/* ORBITE & CHÂTIMENT — moteur point-and-click maison (canvas + DOM, zéro dépendance, fonctionne en file://)
   Deux actions par cible (clic gauche / clic droit), annoncées par la pensée du héros ; inventaire en glisser-déposer.
   L'interface est dans interface.js, les pensées dans pensees.js, le carnet (liste, cartes, album) dans carnet.js. */
const W = 1920, H = 1080, SOL = 955;
const HEADLESS = typeof document === 'undefined';
const ROOMS = {}, ITEMS = {}, CHARS = {}, COMBOS = {}, HINTS = [];
const G = {
  s: null, room: null, busy: false, fast: false, skip: false, held: null, hover: null, hoverItem: null, approach: false, cur: null, quiz: null,
  hero: { x: 960, y: 820, dir: 'f', walk: null, pose: null, hidden: false, phase: 0 }, talk: null, art: null, card: null, fadeA: 0,
  shake: 0, cam: 0, opts: { music: .55, sfx: .7, voice: .5, speed: 1, enreg: 1, clicPrise: 0, bulle: 1, vie: 1 }, answers: [], log: [], time: 0, choosing: null,
  tmpActors: {}, started: false, showHS: false,
};
const EASY = () => G.s && G.s.mode === 't'; // mode Tranquille : énigmes raccourcies

/* ---------- déclarations de contenu ---------- */
function R(id, def) { def.id = id; def.hs = def.hs || {}; def.actors = def.actors || {}; def.props = def.props || {}; ROOMS[id] = def; if (!def.float) { const bas = w => w && w.map(q => q[1] >= 880 && q[1] <= 890 ? [q[0], def.sol || SOL] : q), g0 = Object.getOwnPropertyDescriptor(def, 'walk'); if (g0) Object.defineProperty(def, 'walk', g0.get ? { get: () => bas(g0.get.call(def)) } : { value: bas(g0.value) }); } for (const k in def.hs) def.hs[k].id = k; for (const k in def.actors) { def.actors[k].id = k; def.actors[k].isActor = true; } for (const k in def.props) { def.props[k].id = k; def.props[k].isProp = true; } return def; }
function I(id, n, def) { ITEMS[id] = Object.assign({ id, n }, typeof def === 'string' || Array.isArray(def) ? { look: def } : def); }
function C(code, n, col, img, o) { CHARS[code] = Object.assign({ code, n, col, img, h: 1, pitch: 1 }, o || {}); }
function X(a, b, fn) { COMBOS[a + '+' + b] = fn; COMBOS[b + '+' + a] = fn; }
const EXTRA = {}; function PLUS(id, ...n) { (EXTRA[id] = EXTRA[id] || []).push(...n); } // répliques de la version longue
function HINT(id, title, when, done, lines) { HINTS.push({ id, title, when, done, lines }); }

/* ---------- état ---------- */
const newState = () => ({ v: 1, room: null, x: 960, y: 820, dir: 'f', inv: [], f: {}, c: {}, seen: {}, act: 0, t: 0, hint: {}, last: null, pts: 0, mode: 'c', long: 0, nv: [], cq: [] });
const F = new Proxy({}, { get: (_, k) => G.s.f[k], set: (_, k, v) => { G.s.f[k] = v; G.dirty = true; return true; }, has: (_, k) => k in G.s.f });
const has = id => G.s.inv.includes(id);
function give(id, quiet) { if (!ITEMS[id]) throw new Error('objet inconnu ' + id); if (!has(id)) { G.s.inv.push(id); (G.s.nv = G.s.nv || []).push(id); if (!quiet) { sfx('pick'); toast('+ ' + ITEMS[id].n); if (!HEADLESS && !G.fast) UI.fly(id); } UI.inv(); } }
function lose(...ids) { G.s.inv = G.s.inv.filter(i => !ids.includes(i)); if (ids.includes(G.held)) G.held = null; UI.inv(); }

/* ---------- images ---------- */
const IMG = {};
function img(n) { if (!IMG[n]) { if (HEADLESS) return IMG[n] = { width: 100, height: 100, ok: true, ready: Promise.resolve() }; const i = new Image(); i.ready = new Promise(r => { i.onload = () => { i.ok = true; r(); }; i.onerror = () => { i.bad = true; console.warn('image manquante', n); r(); }; }); i.src = 'assets/' + n + '.webp'; IMG[n] = i; } return IMG[n]; }
const loadAll = names => Promise.all([...new Set(names)].map(n => img(n).ready));
const frames = base => (typeof META !== 'undefined' && META[base]) || null;
const HEROIMGS = ['hero_walk', 'hero_front', 'hero_back', 'hero_seed', 'hero_acts'];
function sheetNames(base) { const m = frames(base); return m ? m.map((_, i) => base + '_' + i) : []; }

/* ---------- attente / parole ---------- */
let waiter = null;
function wait(ms) { if (G.fast || G.skip) return Promise.resolve(); return new Promise(r => { const t = setTimeout(done, ms); function done() { clearTimeout(t); if (waiter === done) waiter = null; r(); } waiter = null; G._abort = done; }); }
function waitSkippable(ms) { if (G.fast || G.skip) return Promise.resolve(); return new Promise(r => { const t = setTimeout(done, ms); function done() { clearTimeout(t); waiter = null; r(); } waiter = done; }); }
function skipLine() { if (waiter) { const w = waiter; waiter = null; w(); return true; } return false; }
function skipScene() { if (!G.busy || G.choosing) return; G.skip = true; skipLine(); if (G._abort) G._abort(); }

function actorOf(code) { if (!G.room) return null; for (const src of [G.tmpActors, G.room.actors]) for (const k in src) { const a = src[k]; if ((a.c === code || (CHARS[code] && CHARS[code].as === a.c)) && vis(a)) return a; } return null; }
const aimg = a => (typeof a.img === 'function' ? a.img() : a.img) || (CHARS[a.c] && CHARS[a.c].img);
const vis = o => !o.if || !!o.if();
async function say(code, text) {
  const c = CHARS[code]; if (!c) throw new Error('personnage inconnu: ' + code + ' / ' + text);
  G.log.push([c.n, text]); if (G.log.length > 400) G.log.shift();
  if (G.onSay) G.onSay(code, text);
  if (G.fast || G.skip) return;
  const parts = splitText(text);
  for (const [i, p] of parts.entries()) {
    if (G.skip) break; const enreg = voixJoue(code, p); if (parts[i + 1]) voixPrete(code, parts[i + 1]);
    G.talk = { code, text: p, t0: G.time, actor: code === 'G' ? null : actorOf(code) };
    if (!await enreg && !G.skip) { if (!voixOn() || /[a-zà-ÿ0-9]/i.test(p.replace(/\*[^*]*\*/g, ''))) voice(c, p); await waitSkippable((750 + p.length * 52) / G.opts.speed); voiceStop(); }
    G.talk = null;
    if (!G.skip) await wait(60);
  }
}
function splitText(t) { if (t.length <= 170) return [t]; const out = []; let cur = ''; for (const s of t.match(/[^.!?…]+[.!?…»"\s]*/g) || [t]) { if ((cur + s).length > 170 && cur) { out.push(cur.trim()); cur = s; } else cur += s; } if (cur.trim()) out.push(cur.trim()); return out; }

/* Mini-langage de dialogue: "CODE: texte" par ligne, "*commande args" pour la mise en scène */
async function D(src) {
  const L = String(src).split('\n').map(l => l.trim()).filter(Boolean);
  for (const [i, line] of L.entries()) {
    const apres = L.slice(i + 1).find(l => l[0] !== '*'); if (apres && voixOn()) { const m = apres.match(/^([A-Z][A-Z0-9]{0,5}): ?(.*)$/); setTimeout(() => voixPrete(...m ? [m[1], splitText(m[2])[0]] : ['G', splitText(apres)[0]]), 30); }
    if (line[0] === '*') { const [cmd, ...a] = line.slice(1).split(' '); const v = a.join(' ');
      if (cmd === 'sfx') sfx(v); else if (cmd === 'wait') await wait(+v); else if (cmd === 'shake') shake(+v || 14); else if (cmd === 'pose') G.hero.pose = v || null; else if (cmd === 'face') G.hero.dir = v; else if (cmd === 'set') F[v] = 1; else if (cmd === 'give') give(v); else if (cmd === 'lose') lose(...a); else if (cmd === 'music') music(v); else if (cmd === 'walk') await walkTo(+a[0], +a[1], a[2]); else throw new Error('commande inconnue ' + line);
      continue; }
    const m = line.match(/^([A-Z][A-Z0-9]{0,5}): ?(.*)$/);
    if (m && CHARS[m[1]]) await say(m[1], m[2]); else if (m && !/^(N|OK|PS|TV)$/.test(m[1])) throw new Error('code inconnu dans: ' + line); else await say('G', line);
  }
  G.hero.pose = null;
}
const g = t => say('G', t);
function shake(n) { G.shake = n || 14; sfx('boom'); }
async function run(h, key) {
  if (h == null) return false;
  if (typeof h === 'string') { await D(h); return true; }
  if (Array.isArray(h)) { const n = G.s.c[key] || 0; G.s.c[key] = Math.min(n + 1, h.length - 1); const v = h[Math.min(n, h.length - 1)]; return run(v, key + '_' + n); }
  await h(); return true;
}
/* choix multiple -> index */
function choose(opts) {
  if (G.fast) { const q = G.answers; let i = -1; if (q.length) { i = opts.findIndex(o => o.toLowerCase().includes(String(q[0]).toLowerCase())); if (i >= 0) q.shift(); } if (i < 0 && G.expect) i = opts.indexOf(G.expect); if (i < 0) i = G.autoPick ? G.autoPick(opts) : opts.length - 1; G.onChoose && G.onChoose(opts, i); return Promise.resolve(i); }
  G.skip = false;
  return new Promise(r => { G.choosing = { opts, r }; UI.choices(opts, i => { G.choosing = null; UI.choices(null); r(i); }); });
}
/* arbre de dialogue persistant */
async function tree(id, nodes, o = {}) {
  nodes.forEach((n, i) => { if (n.k == null) n.k = i; }); // clés stables, même quand la version longue insère des répliques
  if (G.s.long && EXTRA[id]) { const e = nodes.findIndex(n => n.end), x = EXTRA[id].map((n, i) => Object.assign(n, { k: 'x' + i })); nodes = e < 0 ? [...nodes, ...x] : [...nodes.slice(0, e), ...x, ...nodes.slice(e)]; }
  for (; ;) {
    const av = nodes.filter(n => { n._k = id + ':' + n.k; return (!n.if || n.if()) && (n.keep || n.end || !G.s.seen[n._k]); });
    if (!av.length) return;
    if (av.length === 1 && av[0].end && o.auto) { return; }
    const i = await choose(av.map(n => n.q)); const n = av[i]; G.s.seen[n._k] = 1;
    if (!n.mute) await say('G', n.s || n.q);
    if (n.a) await run(n.a, n._k);
    if (n.do) { const r = await n.do(); if (r === 'end') return; }
    if (n.end) return;
  }
}

/* ---------- déplacements ---------- */
function inPoly(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function clampPoly(p, x, y) { if (!p || inPoly(p, x, y)) return [x, y]; let best = [x, y], bd = 1e12; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [ax, ay] = p[j], [bx, by] = p[i], dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); const px = ax + t * dx, py = ay + t * dy, d = (px - x) ** 2 + (py - y) ** 2; if (d < bd) { bd = d; best = [px, py]; } } return best; }
function depthH(y) { const s = G.room && G.room.sc || [700, 300, 880, 430]; const t = Math.max(-.3, Math.min(1.45, (y - s[0]) / (s[2] - s[0]))); return s[1] + (s[3] - s[1]) * t; }
/* Ce qui barre la route : les meubles posés dans la zone de marche (OBS, dans lieux.js) et les pieds des personnages debout. */
const OBS = {};
/* Un meuble tient au large la largeur des pieds du héros : on compare des points, mais il n'en est pas un. */
const PIEDS = 34, AULARGE = new WeakMap();
function auLarge(p) {
  let q = AULARGE.get(p); if (q) return q; const X = p.map(a => a[0]), a = Math.min(...X), b = Math.max(...X), d = Math.max(20, (b - a) / 4);
  q = p.map(([x, y]) => [x + PIEDS * Math.max(-1, Math.min(1, (x - (a + b) / 2) / d)), y]); AULARGE.set(p, q); return q;
}
function pied(a) {
  const c = CHARS[a.c] || {}; if (Array.isArray(a.pied)) { const [x0, y0, x1, y1] = a.pied; return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; }
  if (a.pied === 0 || a.z || a.behind || a.deco || a.holo || c.holo || c.float) return null;
  const rx = Math.max(48, Math.min(105, actorRect(a)[2] * .36 + 18)), ry = 15, y = a.y - 2; return [[-1, -.4], [-.6, -1], [.6, -1], [1, -.4], [1, .4], [.6, 1], [-.6, 1], [-1, .4]].map(q => [a.x + q[0] * rx, y + q[1] * ry]);
}
function obstacles() {
  const r = G.room, o = []; if (!r || r.noHero || r.float) return o; for (const q of [...(OBS[r.bg] || []), ...(r.obs || [])]) if (!q.si || q.si()) o.push(auLarge(q.p || q));
  for (const src of [r.actors, G.tmpActors]) for (const k in src) if (vis(src[k])) { const p = pied(src[k]); if (p) o.push(p); } return o;
}
const barre = (O, x, y) => O.some(p => inPoly(p, x, y));
const dedans = (Z, x, y) => { if (inPoly(Z, x, y)) return true; const [a, b] = clampPoly(Z, x, y); return (a - x) ** 2 + (b - y) ** 2 < 4; };
/* La zone de marche en damier : une case est libre si un pied peut s'y poser. Gardée en mémoire tant que rien ne change dans la pièce. */
let damier = null;
function grille() {
  const Z = G.room.walk, O = obstacles(), cle = G.room.id + Z.join() + '|' + O.map(p => p.join()).join('|'); if (damier && damier.cle === cle) return damier;
  const X = Z.map(q => q[0]), Y = Z.map(q => q[1]), x0 = Math.min(...X), y0 = Math.min(...Y), nx = Math.ceil((Math.max(...X) - x0) / 12) + 1, ny = Math.ceil((Math.max(...Y) - y0) / 5) + 1, dx = (Math.max(...X) - x0) / (nx - 1), dy = (Math.max(...Y) - y0) / (ny - 1 || 1), ok = new Uint8Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * dx, y = y0 + j * dy; if (dedans(Z, x, y) && !barre(O, x, y)) ok[j * nx + i] = 1; }
  return damier = { cle, Z, O, x0, y0, nx, ny, dx, dy, ok, pt: k => [x0 + (k % nx) * dx, y0 + Math.floor(k / nx) * dy] };
}
const ECY = 1.33; // on avance moins vite en profondeur
function caseProche(D, x, y, permis) { let b = -1, bd = 1e12; for (let k = 0; k < D.ok.length; k++) if (D.ok[k] && (!permis || permis[k])) { const q = D.pt(k), d = (q[0] - x) ** 2 + ((q[1] - y) * ECY) ** 2; if (d < bd) { bd = d; b = k; } } return b; }
/* le point libre le plus proche de celui qu'on demande */
function place(x, y) { const D = grille();[x, y] = clampPoly(D.Z, x, y); if (!barre(D.O, x, y)) return [x, y]; const k = caseProche(D, x, y); return k < 0 ? [x, y] : D.pt(k); }
function vueLibre(D, a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6); for (let i = 1; i < n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; if (barre(D.O, x, y) || !dedans(D.Z, x, y)) return false; } return true; }
/* le chemin le plus court qui contourne tout ; si le but est inaccessible, on s'arrête au plus près */
function trajet(xa, ya, xb, yb) {
  const D = grille(), but = place(xb, yb), dep = [xa, ya], coince = barre(D.O, xa, ya) || !dedans(D.Z, xa, ya); if (!coince && vueLibre(D, dep, but)) return [but];
  const s = caseProche(D, xa, ya), t = caseProche(D, but[0], but[1]); if (s < 0 || t < 0) return [but];
  const N = D.ok.length, g = new Float32Array(N).fill(1e9), de = new Int32Array(N).fill(-1), vu = new Uint8Array(N), T = D.pt(t), h = k => { const q = D.pt(k); return Math.hypot(q[0] - T[0], (q[1] - T[1]) * ECY); }, tas = [[h(s), s]]; g[s] = 0;
  const pousse = e => { let i = tas.push(e) - 1; while (i) { const p = i - 1 >> 1; if (tas[p][0] <= e[0]) break; tas[i] = tas[p]; i = p; } tas[i] = e; };
  const tire = () => { const r = tas[0], e = tas.pop(), n = tas.length; if (n) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && tas[c + 1][0] < tas[c][0]) c++; if (tas[c][0] >= e[0]) break; tas[i] = tas[c]; i = c; } tas[i] = e; } return r; };
  while (tas.length) { const k = tire()[1]; if (vu[k]) continue; vu[k] = 1; if (k === t) break; const i = k % D.nx, j = Math.floor(k / D.nx); for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = i + u, b = j + v, m = b * D.nx + a; if (a < 0 || b < 0 || a >= D.nx || b >= D.ny || !D.ok[m] || vu[m]) continue; const c = g[k] + Math.hypot(u * D.dx, v * D.dy * ECY); if (c < g[m]) { g[m] = c; de[m] = k; pousse([c + h(m), m]); } } }
  let f = t, fin = but; if (!vu[t]) { f = caseProche(D, but[0], but[1], vu); fin = D.pt(f); }
  const L = [fin]; for (let k = f; k >= 0; k = de[k]) L.push(D.pt(k)); if (!coince) L.push(dep); L.reverse();
  const out = coince ? [L[0]] : []; let i = 0; while (i < L.length - 1) { let j = L.length - 1; while (j > i + 1 && !vueLibre(D, L[i], L[j])) j--; out.push(L[j]); i = j; } return out;
}
function walkTo(x, y, dir, force) {
  const h = G.hero; if (G.room.noHero) return Promise.resolve(true); const vite = G.fast || G.skip;
  const L = force || G.room.float ? [force ? [x, y] : clampPoly(G.room.walk, x, y)] : vite ? [place(x, y)] : trajet(h.x, h.y, x, y), fin = L[L.length - 1];
  if (h.walk) { h.walk.r(false); h.walk = null; }
  if (vite || Math.hypot(fin[0] - h.x, fin[1] - h.y) < 6) { [h.x, h.y] = fin; if (dir) h.dir = dir; return Promise.resolve(true); }
  return new Promise(r => { h.walk = { L, i: 0, x: L[0][0], y: L[0][1], dir, r }; h.pose = null; capDe(h, h.walk); });
}
/* de quel côté il regarde en marchant : un petit détour autour d'un meuble ne le fait pas pivoter */
function capDe(h, w) { const dx = w.x - h.x, dy = w.y - h.y, cote = Math.abs(dx) * 1.25 > Math.abs(dy); if (cote) { if (Math.abs(dx) > 14 || !w.i) h.dir = dx > 0 ? 'r' : 'l'; } else if (w.L.length === 1 || Math.abs(dy) > 60) h.dir = dy > 0 ? 'f' : 'b'; }
function tickHero(dt) {
  const h = G.hero, w = h.walk; if (!w) return; if (G.skip) { [h.x, h.y] = w.L[w.L.length - 1]; w.i = w.L.length - 1; w.x = h.x; w.y = h.y; }
  let v = depthH(h.y) * 1.12 * dt * (h.run ? 1.9 : 1);
  for (; ;) {
    const dx = w.x - h.x, dy = w.y - h.y, d = Math.hypot(dx, dy), k = Math.abs(dy) > Math.abs(dx) * 1.3 ? .75 : 1;
    if (d > v * k && d >= 2) { h.x += dx / d * v * k; h.y += dy / d * v * k; break; }
    h.x = w.x; h.y = w.y; v = Math.max(0, v - d / k);
    if (++w.i >= w.L.length) { h.walk = null; h.run = false; if (w.dir) h.dir = w.dir; else if (h.dir === 'b') h.dir = 'f'; w.r(true); return; }
    [w.x, w.y] = w.L[w.i]; capDe(h, w);
  }
  h.phase += dt * (h.run ? 17 : 10.5); const st = Math.floor(h.phase / 4.115); if (st !== h.st) { h.st = st; sfx('step'); }
}
function stopWalk() { const w = G.hero.walk; if (w) { G.hero.walk = null; G.hero.run = false; w.r(false); } }
/* en direct, il glisse le long de ce qu'il touche */
function glisse(x, y, vx, vy) {
  const Z = G.room.walk, O = obstacles(), p = clampPoly(Z, x + vx, y + vy); if (!barre(O, ...p) || barre(O, x, y)) return p;
  for (const a of [.35, -.35, .7, -.7, 1.05, -1.05, 1.3, -1.3]) { const c = Math.cos(a), s = Math.sin(a), q = clampPoly(Z, x + vx * c - vy * s, y + vx * s + vy * c); if (!barre(O, ...q)) return q; } return [x, y];
}
function drive(vx, vy, dt, run) { // déplacement direct : stick ou flèches
  const h = G.hero; if (!G.room || G.room.noHero || G.room.float) return; stopWalk(); const v = depthH(h.y) * 1.12 * dt * (run ? 1.9 : 1), [x, y] = glisse(h.x, h.y, vx * v, vy * v * .75), bouge = Math.hypot(x - h.x, y - h.y) > v * .12;
  h.x = x; h.y = y; h.pose = null; h.dir = Math.abs(vx) * 1.25 > Math.abs(vy) ? (vx > 0 ? 'r' : 'l') : (vy > 0 ? 'f' : 'b'); if (!bouge) return; // bloqué : il ne marche pas sur place
  h.phase += dt * (run ? 17 : 10.5); h.drive = G.time; const st = Math.floor(h.phase / 4.115); if (st !== h.st) { h.st = st; sfx('step'); }
}
function faceTo(x) { const h = G.hero; if (Math.abs(x - h.x) > 30) h.dir = x > h.x ? 'r' : 'l'; }

/* ---------- pièces ---------- */
function roomImgs(r) { const n = r.bg ? [r.bg] : []; for (const k in r.actors) { const c = CHARS[r.actors[k].c]; if (c && c.img) n.push(...sheetNames(aimg(r.actors[k])), ...(r.actors[k].also || []).flatMap(sheetNames)); } for (const k in r.props) if (r.props[k].img) n.push(r.props[k].img); if (typeof etatsImgs !== 'undefined') n.push(...etatsImgs(r)); return n; }
async function fade(to, ms = 260) { if (G.fast || G.skip || HEADLESS) { G.fadeA = to; return; } const a = G.fadeA, t0 = performance.now(); await new Promise(r => { (function f() { const t = Math.min(1, (performance.now() - t0) / ms); G.fadeA = a + (to - a) * t; t < 1 ? setTimeout(f, 14) : r(); })(); }); }
async function go(id, entry) {
  const r = ROOMS[id]; if (!r) throw new Error('piece inconnue ' + id);
  await fade(1); const from = G.s.room; G.tmpActors = {}; G.talk = null; G.quiz = null;
  if (!HEADLESS) { UI.loading(true); await loadAll(roomImgs(r)); filmPiece(r); UI.loading(false); }
  G.s.last = from; G.s.room = id; G.room = r; if (r.act) G.s.act = r.act;
  let e = entry; if (!Array.isArray(e)) { const E = r.entry || {}; e = E[entry || from] || E.def || [960, 830, 'f']; }
  const h = G.hero; h.walk = null; h.pose = null; h.hidden = false; [h.x, h.y] = r.noHero || r.float || !r.walk ? e : place(e[0], e[1]); h.dir = e[2] || 'f'; G.cam = camTarget(); if (typeof porteEntree !== 'undefined' && !HEADLESS) porteEntree(r, from);
  G.hover = null; UI.sentence(); if (r.music) music(r.music); fxInit(r); UI.show(!r.noUI);
  if (typeof poserCarte === 'function') poserCarte();
  await fade(0);
  if (r.first && !G.s.seen['room:' + id]) { G.s.seen['room:' + id] = 1; await run(r.first, 'f:' + id); }
  if (G.s.room === id && r.enter) await run(r.enter, 'e:' + id);
}
const roomW = () => (G.room && G.room.w) || W;
const camTarget = () => Math.max(0, Math.min(roomW() - W, G.hero.x - W / 2));

/* ---------- actions ---------- */
const pick1 = a => a[Math.floor(Math.random() * a.length)];
const targetAt = t => { if (t.at) return t.at; if (t.isActor) { const side = t.x > G.hero.x ? -1 : 1, d = depthH(t.y) * .7; return [t.x + side * d, t.y + 14, side < 0 ? 'r' : 'l']; } const r = rectOf(t); return r ? [r[0] + r[2] / 2, r[1] + r[3] + 20, 'b'] : null; };
function rectOf(t) { if (t.isActor) return actorRect(t); if (t.r) return t.r; if (t.isProp) { const i = img(t.img), h = t.h || t.w * i.height / i.width, w = t.w || t.h * i.width / i.height; return [t.x - w / 2, t.y - h, w, h]; } if (t.p) { const xs = t.p.map(q => q[0]), ys = t.p.map(q => q[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; } return null; }
const nameOf = t => typeof t.n === 'function' ? t.n() : t.n || (t.c && CHARS[t.c].n) || t.id;
/* Les actions possibles sur une cible, dans l'ordre : [clic gauche, clic droit].
   Quand une cible en a plusieurs (prendre, utiliser…), le clic gauche passe à celle qu'on a le moins faite. */
const ACTIFS = ['talk', 'use', 'open', 'take', 'push', 'pull', 'close', 'give'];
const isItem = t => ITEMS[t.id] === t;
const cle = (t, v) => 'a:' + (isItem(t) ? 'inv' : t.isCard ? 'carte' : G.s.room) + '.' + t.id + '.' + v;
const fois = (t, v) => G.s.seen[cle(t, v)] || 0;
function actes(t) {
  if (t.exit) return t.look != null ? ['go', 'look'] : ['go'];
  const P = typeof penseeBrute === 'function' ? penseeBrute(t) : null; let L = P && typeof P === 'object' ? Object.keys(P).filter(v => v !== 'look' || P._look) : ACTIFS.filter(v => t[v] != null); L = L.filter(v => v[0] !== '_' && t[v] != null);
  const R = t.look != null && !L.includes('look') ? ['look'] : []; if (!L.length) return R;
  const n = L.map(v => fois(t, v)), m = Math.min(...n); return [L[n.indexOf(m)], ...R];
}
function perform(verb, t, item, o) { if (G.busy) return Promise.resolve(); return G.cur = perform1(verb, t, item, o); }
async function perform1(verb, t, item, o) {
  G.busy = true; G.skip = false; G.top = true; UI.busy(true); G.lastAct = [verb, t && t.id, item];
  try { const at = o && o.vite && targetAt(t); if (at && !G.room.noHero) { stopWalk(); [G.hero.x, G.hero.y] = place(at[0], at[1]); } await perform2(verb, t, item); } catch (e) { console.error(e); if (G.onError) G.onError(e); else toast('Erreur : ' + e.message); }
  G.busy = false; G.approach = false; G.skip = false; G.hero.pose = null; UI.busy(false); UI.sentence(); autosave();
}
async function perform2(verb, t, item) {
  const obj = isItem(t), key = (obj ? 'inv' : G.s.room) + '.' + t.id + '.' + verb, top = G.top; G.top = false;
  // regarder se fait de loin, sauf si le regard fouille, ouvre ou lit quelque chose (near) : tout le reste demande d'y aller
  if (!obj && !(verb === 'look' && !t.near)) { const at = targetAt(t); if (at) { G.approach = top; const ok = await walkTo(at[0], at[1], at[2]); G.approach = false; if (!ok) return; } } else if (!obj) { const r = rectOf(t); if (r) faceTo(r[0] + r[2] / 2); }
  if (item) {
    if (obj) { const c = COMBOS[item + '+' + t.id]; if (c) return run(c, key + item); return g(pick1(FAIL.combo)); }
    const on = t.on || {}; if (on[item]) { if (!obj) agite(t); return run(on[item], key + item); } if (on['*']) return run(on['*'], key + '*');
    if (t.isActor) return g(pick1(FAIL.giveActor).replace('%n', nameOf(t)));
    return g(pick1(FAIL.useWith));
  }
  if (top) { const k = cle(t, verb); G.s.seen[k] = (G.s.seen[k] || 0) + 1; }
  if (t.exit && ['use', 'open', 'go'].includes(verb)) { const x = typeof t.exit === 'function' ? await t.exit() : t.exit; if (x) { await porteOuvre(t); await go(x); } return; }
  if (verb === 'go') return;
  const h = t[verb];
  if (h != null) { const fin = obj ? null : geste(t, verb); try { await run(h, key); } finally { if (fin) fin(); } return; }
  if (t.isActor && FAIL[verb + 'Actor']) return g(pick1(FAIL[verb + 'Actor']));
  return g(pick1(FAIL[verb] || FAIL.use));
}
const FAIL = {
  look: ["Ça a l'air exactement comme c'est.", "Rien à signaler. Comme dans ma vie."],
  take: ["Non merci, mon sac isotherme est déjà plein de regrets.", "Si je prends tout ce que je vois, c'est plus un jeu, c'est un vide-grenier.", "C'est fixé. Ou alors c'est moi qui suis faible.", "Je suis pirate, pas déménageur.", "J'y toucherais pas, même avec les mains de quelqu'un d'autre.", "Ça ne rentre pas dans le sac. Et le sac contient déjà un frigo, donc c'est dire."],
  use: ["Je vois pas comment. Et pourtant j'ai un bac pro.", "Ça ne marche pas. Je vais dire que c'est la faute du gouvernement.", "J'ai essayé. Dans ma tête. C'était un échec.", "Non. Mais j'admire votre créativité.", "Je pourrais. Mais je tiens à mes sourcils."],
  open: ["Ça ne s'ouvre pas. Comme les services publics entre midi et deux.", "C'est fermé. Ou c'est un mur. Je confonds."],
  close: ["C'est déjà fermé. Enfin je crois. Le doute m'habite.", "Fermer ? Dans cette économie ?", "On n'est pas chez mamie, on ferme pas derrière soi."],
  push: ["J'ai poussé. Moralement.", "Rien ne bouge. À part mon disque L4.", "Je pousse, je pousse… comme une start-up vers la faillite."],
  pull: ["Je tire, rien ne vient. Résumé de mes rendez-vous amoureux.", "Ça résiste.", "J'ai lu qu'il fallait plier les genoux. J'ai plié. C'est tout."],
  talk: ["Bonjour ! … Rien. J'ai déjà eu des entretiens d'embauche plus froids.", "Je parle aux objets maintenant. Un pas de plus et je lance un podcast.", "Il ne répond pas. Il a dû me mettre en sourdine."],
  give: ["Je donne à qui ? À ça ? Même les impôts ont un guichet."],
  combo: ["Ces deux-là n'ont rien à se dire. Comme mes parents.", "On n'est pas dans un crossover à 400 millions de budget.", "J'ai frotté l'un contre l'autre. J'ai eu un peu honte.", "Ça ne va pas ensemble. Ça n'a jamais empêché les gouvernements, mais moi, si.", "Non. Mais si vous écrivez un guide, mettez que j'ai essayé."],
  useWith: ["Ça ne donne rien. À part de moi une image dégradée.", "Non. La logique des jeux d'aventure a des limites, et vous venez de les visiter.", "J'ai essayé d'imaginer. J'ai eu une migraine.", "Pas avec ça. Pas ici. Pas devant tout le monde.", "Bien tenté. Le game designer n'y avait pas pensé non plus."],
  giveActor: ["%n n'en veut pas. Ça tombe bien, moi non plus.", "%n regarde ça comme on regarde un éclair au chocolat dans un urinoir.", "Je garde ça. Mes relations humaines ne se monnayent pas. Pas à ce tarif.", "%n fait semblant de ne pas me voir. C'est un talent que je provoque."],
  takeActor: ["Le kidnapping, c'est en deuxième année de piraterie.", "Je ne prends pas les gens. Ni au sac, ni au sérieux."],
  pushActor: ["Pousser les gens, c'est mal. Sauf dans les soldes.", "J'ai un bras de livreur et un courage de livreur. Non."],
  pullActor: ["Il y a une procédure pour ça, et elle finit aux prud'hommes."],
  useActor: ["On n'utilise pas les gens. On les met en auto-entreprise.", "« Utiliser » quelqu'un ? Je ne suis pas une plateforme."],
  openActor: ["Je ne suis pas chirurgien. Même mon médecin, j'ai un doute."],
  closeActor: ["J'aimerais bien qu'on puisse les fermer, parfois."],
  talkActor: ["On a déjà fait le tour. C'était un petit tour."],
};

/* ---------- sauvegarde ---------- */
const LS = { get(k) { try { return JSON.parse(localStorage.getItem('orbite.' + k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('orbite.' + k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem('orbite.' + k); } catch (e) { } } };
function snapshot() { const s = JSON.parse(JSON.stringify(G.s)); s.x = G.hero.x; s.y = G.hero.y; s.dir = G.hero.dir; s.date = Date.now(); s.label = 'Acte ' + ['0', 'I', 'II', 'III', 'IV', 'V'][s.act || 0] + ' — ' + ((G.room && G.room.name) || '?'); return s; }
function autosave() { if (HEADLESS || G.fast || !G.s || !G.s.room || G.ended) return; LS.set('auto', snapshot()); }
async function loadState(s) { G.ended = false; G.started = true; G.s = JSON.parse(JSON.stringify(s)); G.art = G.card = G.talk = null; UI.title(false); G.s.nv = G.s.nv || []; G.s.cq = G.s.cq || []; G.s.mode = G.s.mode || 'c'; UI.inv(); G.busy = true; UI.busy(true); G.skip = false; const [x, y, d] = [s.x, s.y, s.dir]; const seen = G.s.seen; seen['room:' + s.room] = 1; const en = ROOMS[s.room].enter; ROOMS[s.room].enter = null; try { await go(s.room, [x, y, d]); } finally { ROOMS[s.room].enter = en; } G.busy = false; UI.busy(false); }

/* ---------- mise en scène ---------- */
async function art(name, script) { if (!HEADLESS) { await fade(1); await loadAll([name]); cineDebut(name); } G.art = { name, t0: G.time }; UI.show(false); await fade(0); if (script) await D(script); await fade(1); G.art = null; UI.show(!(G.room && G.room.noUI)); await fade(0); }
async function card(a, b, ms = 3400) { await fade(1); G.card = { a, b, t0: G.time }; UI.show(false); sfx('card'); await fade(0, 500); await waitSkippable(ms); await fade(1, 400); G.card = null; UI.show(true); }
function appear(id, a) { a.id = id; a.isActor = true; G.tmpActors[id] = a; const c = CHARS[a.c]; if (c && c.img && !HEADLESS) { filmCharge(aimg(a)); return loadAll(sheetNames(aimg(a))); } }
function vanish(id) { delete G.tmpActors[id]; }
function toast(t) { if (!HEADLESS) UI.toast(t); }

/* ================= RENDU ================= */
let cv, cx;
function actorRect(a) {
  const c = CHARS[a.c], base = aimg(a), m = frames(base); const hh = a.h || depthH(a.y) * (c.h || 1);
  if (!m) return [a.x - hh * .2, a.y - hh, hh * .4, hh];
  const f = m[0], w = hh * f.w / f.h; return [a.x - w / 2, a.y - hh, w, hh];
}
function drawFrame(base, i, x, y, hRef, flip, o = {}) {
  if (o.id && base.startsWith('npc_') && filmeActeur(base, i, x, y, hRef, flip, o)) return;
  const m = frames(base); if (!m) { cx.fillStyle = '#f0f'; cx.fillRect(x - hRef * .2, y - hRef, hRef * .4, hRef); return; }
  i = Math.min(i, m.length - 1); const f = m[i], im = img(base + '_' + i); if (!im.ok) return;
  const k = hRef / m[0].h, w = f.w * k, h = f.h * k; cx.save(); cx.translate(x, y); cx.scale((flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.rot) cx.rotate(o.rot);
  if (o.id && anim() && pantin(base, i, o.id, o)) cx.drawImage(P2, 0, 0, f.w + PM * 2, f.h, -(f.ax + PM) * k, -h + (f.dy || 0) * k, w + PM * 2 * k, h); else cx.drawImage(im, -f.ax * k, -h + (f.dy || 0) * k, w, h); cx.restore();
}
function shadow(x, y, w) { cx.save(); cx.translate(x, y); cx.scale(1, .2); const gr = cx.createRadialGradient(0, 0, 0, 0, 0, w); gr.addColorStop(0, 'rgba(0,0,10,.5)'); gr.addColorStop(1, 'rgba(0,0,10,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(0, 0, w, 0, 7); cx.fill(); cx.restore(); }
function talkFrame(id, t0, n) { const t = G.time - t0, s = Math.floor(t * 6.5 + Math.sin(t * 3) * .8); const seq = n > 2 ? [1, 0, 1, 1, 0, 1, 0, 1, 2, 2, 2, 2, 1, 0, 1, 0] : [1, 0]; return seq[((s % seq.length) + seq.length) % seq.length]; }
function drawActor(a) {
  const c = CHARS[a.c], base = aimg(a), m = frames(base), hh = a.h || depthH(a.y) * (c.h || 1);
  const talking = G.talk && G.talk.actor === a; let i = a.frame != null ? (typeof a.frame === 'function' ? a.frame() : a.frame) : 0; if (talking && m) i = c.solo ? [0, 1, 0, 1][Math.floor((G.time - G.talk.t0) * 6) % 4] : a.talkF ? a.talkF[Math.floor((G.time - G.talk.t0) * 6) % a.talkF.length] : talkFrame(a.id, G.talk.t0, m.length);
  if (c.group && talking) i = Math.floor((G.time - G.talk.t0) * 6) % 3 ? (CHARS[G.talk.code].gf || 1) : 0;
  const ph = a.x * .01, br = Math.sin(G.time * 1.9 + ph) * .008 + (talking ? Math.sin(G.time * 17) * .008 : 0); let y = a.y, al = 1;
  if (a.holo || c.holo) { y += Math.sin(G.time * 1.4 + ph) * 9; al = .82 + Math.sin(G.time * 31) * .05 - (Math.random() < .02 ? .35 : 0); } else if (c.float) y += Math.sin(G.time * 1.6 + ph) * 12;
  else if (!a.noShadow && !a.behind) shadow(a.x, a.y - 4, hh * .26);
  cx.globalAlpha = al; if ((a.holo || c.holo) && (a.glow !== false)) { if (filmActif(base, a)) { const g = c.glow || '#5f8', n = parseInt(g.slice(1), 16), k = g.length < 5 ? [n >> 8, n >> 4 & 15, n & 15].map(v => v * 17) : [n >> 16, n >> 8 & 255, n & 255]; cx.globalCompositeOperation = 'lighter'; halo(cx, a.x, y - hh * .55, hh * .62, k.join(','), .34 + .05 * Math.sin(G.time * 2.3)); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = al; } else { cx.shadowColor = c.glow || '#5f8'; cx.shadowBlur = 38; } }
  drawFrame(base, i, a.x, y, hh, a.flip, { sy: 1 + br, sx: 1 - br * .6, id: a.id || a.c, parle: talking, traine: a.holo || c.holo, pose: a.frame != null }); cx.shadowBlur = 0; cx.globalAlpha = 1;
}
function drawHero() {
  const h = G.hero; if (h.hidden || G.room.noHero) return; const hh = depthH(h.y), talking = G.talk && G.talk.code === 'G'; const tf = talking ? talkFrame('G', G.talk.t0, 2) : 0;
  if (!G.room.noShadow) shadow(h.x, h.y - 3, hh * .28);
  const fl = h.dir === 'l', sc = n => hh * (HK[n] || 1); const br = { sy: 1 + Math.sin(G.time * 2) * .006, id: 'G', parle: talking }, e = ennui(h, talking || G.busy || h.walk || h.pose || G.choosing || G.time - (h.drive || -9) < .2 || G.room.float);
  if (G.room.float) { const y = h.y + Math.sin(G.time * .9) * 16, r = Math.sin(G.time * .5) * .07; if (filme('hero', h.pose === 'shock' ? 'fc' : talking ? 'fp' : 'fr', h.x, y, hh, false, { id: 'G', rot: r })) return; drawFrame('hero_float', talking ? (Math.floor(G.time * 6) % 2 ? 1 : 0) : h.pose === 'shock' ? 2 : 0, h.x, y, hh, false, { rot: r, id: 'G', parle: talking }); return; }
  if (filmeHeros(h, hh, talking)) return;
  if (h.walk || G.time - (h.drive || -9) < .09) { if (h.dir === 'l' || h.dir === 'r') return drawFrame('hero_walk', Math.floor(h.phase * 1.458) % 12, h.x, h.y, sc('walk'), fl); const b = h.dir === 'b' ? 'hero_back' : 'hero_front'; const p = Math.floor(h.phase * .62) % 4; return drawFrame(b, p, h.x, h.y, sc(h.dir === 'b' ? 'back' : 'front'), false); }
  const P = { reach: 1, crouch: 2, shock: 3, shrug: 4 }; if (h.pose && h.pose in P) return drawFrame('hero_acts', P[h.pose], h.x, h.y, sc('acts'), fl && P[h.pose] < 3, br);
  if (e === 'shrug') return drawFrame('hero_acts', 4, h.x, h.y, sc('acts'), false, br); if (e) return drawFrame('hero_seed', 2, h.x, h.y, sc('seed'), e === 'l', br);
  if (h.dir === 'b' && !talking) return drawFrame('hero_seed', 3, h.x, h.y, sc('seed'), false, br);
  if (h.dir === 'l' || h.dir === 'r') { if (talking && tf) return drawFrame('hero_acts', 0, h.x, h.y, sc('acts'), fl, br); return drawFrame('hero_seed', 2, h.x, h.y, sc('seed'), fl, br); }
  drawFrame('hero_seed', talking && tf ? 1 : 0, h.x, h.y, sc('seed'), false, br);
}
let HK = { walk: .973, front: .994, back: .987, acts: .99, seed: 1 };
/* effets d'ambiance */
let parts = [];
function fxInit(r) { parts = []; for (const f of r.fx || []) { if (f[0] === 'dust') for (let i = 0; i < (f[1] || 26); i++) parts.push({ k: 'dust', x: Math.random() * W, y: Math.random() * 850, v: .2 + Math.random() * .5, p: Math.random() * 9, c: f[2] || '255,235,190' }); if (f[0] === 'snow') for (let i = 0; i < 110; i++) parts.push({ k: 'snow', x: Math.random() * W, y: Math.random() * H, v: 40 + Math.random() * 90, s: 1.5 + Math.random() * 3.5, p: Math.random() * 9 }); if (f[0] === 'sand') for (let i = 0; i < 70; i++) parts.push({ k: 'sand', x: Math.random() * W, y: 500 + Math.random() * 400, v: 200 + Math.random() * 300 }); if (f[0] === 'steam') for (let i = 0; i < 9; i++) parts.push({ k: 'steam', x: f[1], y: f[2], x0: f[1], y0: f[2], a: i / 9, c: f[3] || '220,230,240' }); if (f[0] === 'ember') for (let i = 0; i < 16; i++) parts.push({ k: 'ember', x0: f[1], y0: f[2], a: i / 16, p: Math.random() * 9 }); } }
function drawFx(dt) {
  for (const f of G.room.fx || []) { if (f[0] === 'flick' || f[0] === 'glow') { const a = f[0] === 'glow' ? .16 + Math.sin(G.time * 2 + f[1]) * .05 : (Math.sin(G.time * 13 + f[1]) + Math.sin(G.time * 29)) > 1.55 ? 0 : .2; const gr = cx.createRadialGradient(f[1], f[2], 0, f[1], f[2], f[3]); gr.addColorStop(0, f[4]); gr.addColorStop(1, 'rgba(0,0,0,0)'); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = a; cx.fillStyle = gr; cx.fillRect(f[1] - f[3], f[2] - f[3], f[3] * 2, f[3] * 2); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; } if (f[0] === 'static') { cx.globalAlpha = .5; for (let i = 0; i < 26; i++) { const v = Math.random() * 255 | 0; cx.fillStyle = `rgb(${v},${v},${v + 20})`; cx.fillRect(f[1] + Math.random() * f[3], f[2] + Math.random() * f[4], 12 + Math.random() * 30, 3); } cx.globalAlpha = 1; } }
  for (const p of parts) { if (p.k === 'dust') { p.p += dt; p.x += Math.sin(p.p * .4) * 14 * dt; p.y -= p.v * 9 * dt; if (p.y < -5) p.y = 850; cx.fillStyle = `rgba(${p.c},${.14 + .13 * Math.sin(p.p)})`; cx.beginPath(); cx.arc(p.x, p.y, 2.6, 0, 7); cx.fill(); } else if (p.k === 'snow') { p.p += dt; p.y += p.v * dt; p.x += Math.sin(p.p) * 24 * dt - 20 * dt; if (p.y > H) { p.y = -5; p.x = Math.random() * (W + 200); } cx.fillStyle = 'rgba(240,255,250,.75)'; cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 7); cx.fill(); } else if (p.k === 'sand') { p.x += p.v * dt; if (p.x > W) { p.x = -20; p.y = 500 + Math.random() * 400; } cx.fillStyle = 'rgba(255,205,130,.35)'; cx.fillRect(p.x, p.y, 22, 2); } else if (p.k === 'steam') { p.a += dt * .28; if (p.a > 1) p.a -= 1; const a = p.a; cx.fillStyle = `rgba(${p.c},${.16 * (1 - a) * Math.min(1, a * 6)})`; cx.beginPath(); cx.arc(p.x0 + Math.sin(a * 7 + p.x0) * 16 * a, p.y0 - a * 150, 8 + a * 30, 0, 7); cx.fill(); } else if (p.k === 'ember') { p.a += dt * .4; if (p.a > 1) { p.a -= 1; p.p = Math.random() * 9; } cx.fillStyle = `rgba(255,${150 + 80 * Math.sin(p.p) | 0},60,${1 - p.a})`; cx.fillRect(p.x0 + Math.sin(p.p + p.a * 6) * 34 * p.a, p.y0 - p.a * 190, 4, 4); } }
}
function wrap(t, mw) { const ws = t.split(' '), L = []; let l = ''; for (const w of ws) { const n = l ? l + ' ' + w : w; if (cx.measureText(n).width > mw && l) { L.push(l); l = w; } else l = n; } if (l) L.push(l); return L; }
const FONT = '"Trebuchet MS","Segoe UI",Verdana,sans-serif';
function drawTalk() {
  const t = G.talk; if (!t) return; const c = CHARS[t.code]; cx.font = 'bold 37px ' + FONT; cx.textAlign = 'center'; cx.lineJoin = 'round'; let x, y, mw = 760; const L0 = wrap(t.text, mw); const lh = 45;
  const port = !G.art && t.code !== 'G' && !t.actor && c.img;
  if (G.art || G.card || G.plan) { mw = 1500; let L = wrap(t.text, mw); if (L.length > 1) { const n = L.length, w = cx.measureText(t.text).width / n; for (let q = w + 10; q < mw; q += 40) { const M = wrap(t.text, q); if (M.length === n) { L = M; break; } } } const hh = L.length * lh + 70; cx.fillStyle = 'rgba(5,4,18,.72)'; cx.fillRect(0, H - hh - 34, W, hh + 34); cx.font = 'bold 26px ' + FONT; cx.fillStyle = c.col; cx.globalAlpha = .85; if (t.code !== 'N') cx.fillText(c.n, W / 2, H - hh + 2); cx.globalAlpha = 1; cx.font = 'bold 37px ' + FONT; y = H - hh + 48; for (const l of L) { txt(l, W / 2, y, c.col); y += lh; } return; }
  if (t.code === 'N') { const L = wrap(t.text, 1300); const hh = L.length * lh + 34; cx.fillStyle = 'rgba(5,4,18,.78)'; round(W / 2 - 700, 40, 1400, hh, 16); cx.fill(); y = 40 + 50; for (const l of L) { txt(l, W / 2, y, c.col); y += lh; } return; }
  if (port) { const left = !c.right, pw = 430, px = left ? 60 : W - 60 - pw, py = 120, ph = 430; cx.save(); cx.fillStyle = 'rgba(8,10,40,.88)'; round(px, py, pw, ph, 22); cx.fill(); cx.strokeStyle = c.col; cx.lineWidth = 5; cx.stroke(); cx.clip(); const m = frames(c.img); const i = m ? talkFrame('p', t.t0, m.length) : 0; const hh = c.bust ? ph * 1.02 : ph * 2.05; drawFrame(c.img, i, px + pw / 2, py + (c.bust ? ph + 4 : hh * (c.pk || 1) + 26), hh, false, { id: t.code, parle: 1 }); if (c.tel !== false) { cx.fillStyle = 'rgba(120,255,220,.08)'; for (let yy = py + (G.time * 60 % 8); yy < py + ph; yy += 8) cx.fillRect(px, yy, pw, 3); } cx.restore(); cx.font = 'bold 24px ' + FONT; txt(c.n, px + pw / 2, py + ph + 32, c.col); cx.font = 'bold 37px ' + FONT; const tx = left ? px + pw + 40 + 480 : px - 40 - 480; const L = wrap(t.text, 940); y = py + 130; for (const l of L) { txt(l, tx, y, c.col); y += lh; } return; }
  if (t.code !== 'G' && !t.actor) { const mw0 = 1300, L = wrap(t.text, mw0), hh = L.length * lh + 74; cx.fillStyle = 'rgba(8,10,40,.84)'; round(W / 2 - 700, 40, 1400, hh, 16); cx.fill(); cx.strokeStyle = c.col; cx.lineWidth = 3; cx.stroke(); cx.font = 'bold 24px ' + FONT; cx.fillStyle = c.col; cx.fillText(c.n, W / 2, 76); cx.font = 'bold 37px ' + FONT; y = 122; for (const l of L) { txt(l, W / 2, y, c.col); y += lh; } return; }
  if (t.code === 'G') { x = G.hero.x - G.cam; y = G.hero.y - depthH(G.hero.y) - 26; } else { const r = actorRect(t.actor); x = r[0] + r[2] / 2 - G.cam; y = r[1] - 22; }
  let w = 0; for (const l of L0) w = Math.max(w, cx.measureText(l).width); x = Math.max(w / 2 + 24, Math.min(W - w / 2 - 24, x)); y = Math.max(52 + (L0.length - 1) * lh, y); y -= (L0.length - 1) * lh; for (const l of L0) { txt(l, x, y, c.col); y += lh; }
}
function txt(l, x, y, col) { cx.lineWidth = 9; cx.strokeStyle = 'rgba(8,5,22,.95)'; cx.strokeText(l, x, y); cx.fillStyle = col; cx.fillText(l, x, y); }
function round(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
let lastT = 0;
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (ts - lastT) / 1000 || 0); vieMesure(ts - lastT); lastT = ts; G.time += dt; if (UI.tick) UI.tick(dt); if (G.s && G.started) G.s.t += dt;
  cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1;
  if (G.card) { cx.fillStyle = '#07051a'; cx.fillRect(0, 0, W, H); cx.textAlign = 'center'; cx.font = 'bold 54px ' + FONT; txt(G.card.a, W / 2, 470, '#ffb347'); cx.font = 'italic bold 84px Georgia,serif'; const L = wrap(G.card.b, 1600); L.forEach((l, i) => txt(l, W / 2, 590 + i * 96, '#fff3d6')); fadeDraw(); return; }
  if (G.plan) { G.plan(cx); fadeDraw(); return; }
  if (G.titre) { const im = decor('title'); if (im.ok) { cx.drawImage(im, 0, 0, W, H); UI.vif(); } fadeDraw(); return; }
  if (G.art) { const im = decor(G.art.name), t = Math.min(1, (G.time - G.art.t0) / 30), k = 1.03 + t * .1, p = anim() ? Math.sin((G.time - G.art.t0) * .16) : 0; if (im.ok) cx.drawImage(im, -W * (k - 1) * (.5 + .4 * p), -H * (k - 1) * .4, W * k, H * k); drawTalk(); fadeDraw(); return; }
  if (!G.room) { cx.fillStyle = '#07051a'; cx.fillRect(0, 0, W, H); fadeDraw(); return; }
  tickHero(dt); G.cam += (camTarget() - G.cam) * Math.min(1, dt * 4);
  cx.save(); if (G.shake > .3) { cx.translate((Math.random() - .5) * G.shake * 2, (Math.random() - .5) * G.shake * 2); G.shake *= Math.pow(.03, dt); }
  cx.translate(-G.cam, 0); const bg = decor(G.room.bg, G.room.filter); etatsAvance(dt); if (bg.ok) { cx.drawImage(bg, 0, 0, roomW(), H); etatsDessine(cx); } else { cx.fillStyle = '#223'; cx.fillRect(0, 0, W, H); }
  if (G.room.glitch && Math.random() < .25 && bg.ok) for (let i = 0; i < 5; i++) { const y = Math.random() * H, h = 8 + Math.random() * 40; const q = cx.canvas, k = q.height / H; cx.drawImage(q, 0, y * k, q.width, h * k, G.cam + (Math.random() - .5) * 120, y, W, h); }
  const ent = []; etatsDevant(ent); for (const k in G.room.props) { const p = G.room.props[k]; if (vis(p) && p.img) ent.push([p.z || p.y, () => { const i = img(p.img), r = rectOf(p); if (i.ok) cx.drawImage(i, r[0], r[1], r[2], r[3]); }]); }
  for (const src of [G.room.actors, G.tmpActors]) for (const k in src) { const a = src[k]; if (vis(a)) ent.push([a.z || a.y, () => drawActor(a)]); } ent.push([G.hero.y, drawHero]); for (const f of G.room.fg || []) if (bg.ok) ent.push([f.z, () => { cx.save(); cx.beginPath(); for (const p of [f.p, ...(f.t || [])]) { p.forEach((q, i) => i ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.closePath(); } cx.clip('evenodd'); cx.drawImage(bg, 0, 0, roomW(), H); etatsDessine(cx); cx.restore(); }]); ent.sort((a, b) => a[0] - b[0]); for (const e of ent) e[1]();
  if (G.room.draw) G.room.draw(cx); drawFx(dt);
  if (G.quiz) drawCarte();
  if (G.showHS && !G.busy) { for (const t of targets()) { const r = rectOf(t); cx.font = 'bold 24px ' + FONT; cx.textAlign = 'center'; cx.fillStyle = t.exit ? '#ffd24a' : '#7ff'; cx.beginPath(); cx.arc(r[0] + r[2] / 2, r[1] + r[3] / 2, 9, 0, 7); cx.fill(); txt(nameOf(t), r[0] + r[2] / 2, r[1] + r[3] / 2 - 18, t.exit ? '#ffd24a' : '#bff'); } }
  cx.restore(); drawTalk(); fadeDraw();
}
function fadeDraw() { if (G.fadeA > 0) { cx.globalAlpha = G.fadeA; cx.fillStyle = '#05030f'; cx.fillRect(0, 0, W, H); cx.globalAlpha = 1; } }
function targets() { const o = []; if (!G.room) return o; for (const src of [G.room.actors, G.tmpActors]) for (const k in src) if (vis(src[k]) && !src[k].deco) o.push(src[k]); for (const k in G.room.props) if (vis(G.room.props[k]) && G.room.props[k].n) o.push(G.room.props[k]); for (const k in G.room.hs) if (vis(G.room.hs[k])) o.push(G.room.hs[k]); if (G.quiz) o.push(G.quiz); return o; }
function hit(x, y) { x += G.cam; let best = null, ba = 1e12; for (const t of targets()) { const r = rectOf(t); if (!r) continue; let ok = t.p ? inPoly(t.p, x, y) : x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; if (!ok) continue; const a = r[2] * r[3] * (t.isActor ? .55 : t.isProp ? .3 : 1) * (t.pri || 1); if (a < ba) { ba = a; best = t; } } return best; }

/* ================= INTERFACE (branchée par interface.js) ================= */
let UI = { inv() { }, sentence() { }, choices() { }, busy() { }, show() { }, loading() { }, title() { }, toast() { }, fly() { }, muet() { }, vif() { } };
const CREDITS_SHORT = "ORBITE & CHÂTIMENT — une aventure 100 % originale, écrite et programmée par une IA qui a dit « Vous avez absolument raison ! » 412 fois pendant la production. Hommage affectueux aux jeux d'aventure des années 90. Toute ressemblance avec des personnes réelles est une parodie, et toute ressemblance avec un singe est fortuite, selon nos avocats. Déconseillé aux moins de 16 ans, aux ministres et aux avocats.";
if (typeof globalThis !== 'undefined') Object.assign(globalThis, { G, F, ROOMS, ITEMS, CHARS, COMBOS, HINTS, FAIL, EXTRA, actes });
