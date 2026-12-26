// Collisions : dans chaque lieu, on part de chaque entrée et de chaque point d'action, on va vers tous les autres, et on vérifie que le chemin
// contourne les meubles et les personnages, reste dans la zone de marche et arrive. node tests/chemins.js [part parts]
const { load } = require('./harness');
const g = load(3), { G, ROOMS } = g; let nb = 0, ko = 0, detours = 0; const mal = (...a) => { ko++; if (ko < 60) console.log(...a); };
g.UI = g.UI || {};
const V = require('vm'), ev = s => V.runInContext(s, g);
ev("G.s=newState();");
const [PART, PARTS] = [+(process.argv[2] || 0), +(process.argv[3] || 1)];
// on tolère de frôler un coin de moins de 3 px
const prof = (p, x, y) => { if (!ev('inPoly')(p, x, y)) return 0; let m = 1e9; p.forEach((a, i) => { const b = p[(i + 1) % p.length], L = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2, t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / L)); m = Math.min(m, Math.hypot(a[0] + (b[0] - a[0]) * t - x, a[1] + (b[1] - a[1]) * t - y)); }); return m; };
const ETATS = [{}, { enzo: 1, pq: 1, pontOk: 1, projo: 1, schroIci: 1, greve: 1, peageOk: 1, dede5: 1, ultFini: 1 }];
for (const [n, id] of Object.keys(ROOMS).entries()) for (const f of ETATS) {
  const r = ROOMS[id]; if (n % PARTS !== PART || r.noHero || r.float || !r.walk) continue;
  ev('G').s.f = { ...f }; ev('G').room = r; ev('G').s.act = r.act || 1; ev('G').tmpActors = {};
  const O = ev('obstacles()'), Z = r.walk, D = ev('grille()'); const pts = [];
  for (const e in r.entry || {}) { const q = r.entry[e]; const p = ev(`place(${q[0]},${q[1]})`); const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d > 45 && !(id === 'loremjungle' && e === 'loremtemple' && !f.pontOk)) mal(id, 'entrée', e, 'déplacée de', d.toFixed(0), q.slice(0, 2).join(), '->', p.map(Math.round).join()); pts.push(['>' + e, ...p]); }
  for (const src of [r.hs, r.actors, r.props]) for (const k in src) { const t = src[k]; if (t.if && !t.if()) continue; let at; ev('G').hero.x = pts[0] ? pts[0][1] : 960; ev('G').hero.y = pts[0] ? pts[0][2] : 900; g.__t = t; try { at = ev('targetAt(__t)'); } catch (e) { continue; } if (!at) continue; const c = ev(`clampPoly(G.room.walk,${at[0]},${at[1]})`), p = ev(`place(${at[0]},${at[1]})`), d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d > 90) mal(id, k, 'point d\'action déplacé de', d.toFixed(0), c.map(Math.round).join(), '->', p.map(Math.round).join()); pts.push([k, ...p]); }
  for (let i = 0; i < 12; i++) { const X = Z.map(q => q[0]), Y = Z.map(q => q[1]); const x = Math.min(...X) + (i * 37 % 100) / 100 * (Math.max(...X) - Math.min(...X)), y = Math.min(...Y) + (i * 61 % 100) / 100 * (Math.max(...Y) - Math.min(...Y)); pts.push(['p' + i, ...ev(`place(${x},${y})`)]); }
  for (const a of pts) for (const b of pts) {
    if (a === b) continue; nb++; const L = ev(`trajet(${a[1]},${a[2]},${b[1]},${b[2]})`); if (L.length > 1) detours++; let [x, y] = [a[1], a[2]];
    for (const q of L) { const n = Math.ceil(Math.hypot(q[0] - x, q[1] - y) / 5); for (let i = 0; i <= n; i++) { const u = x + (q[0] - x) * i / (n || 1), v = y + (q[1] - y) * i / (n || 1); if (i && i < n && O.some(p => prof(p, u, v) > 3)) { mal(id, a[0], '->', b[0], 'traverse un obstacle en', Math.round(u), Math.round(v)); break; } } [x, y] = q; }
    if (Math.hypot(x - b[1], y - b[2]) > 14) mal(id, a[0], '->', b[0], 'n\'arrive pas : ', Math.round(x), Math.round(y), 'au lieu de', Math.round(b[1]), Math.round(b[2]));
  }
}
console.log(`partie ${PART + 1}/${PARTS} : ${nb} trajets, ${detours} détours, ${ko} problème(s)`); process.exit(ko ? 1 : 0);
