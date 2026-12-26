// États des décors. node etats.js            : chaque morceau d'image a son déclencheur, et tous se déclenchent dans une partie complète
//                   node etats.js port dossier part parts : photographie chaque lieu au repos (_a) puis tout ouvert, tout pris, tout allumé (_b)
const fs = require('fs'), path = require('path'); const [, , port, out, part, parts] = process.argv;
if (port) (async () => {
  const { open } = require('./shot'); fs.mkdirSync(out, { recursive: true }); const b = await open(+port);
  await b.ev(`G.s=newState();G.s.inv=['tel'];G.started=true;UI.title(false);UI.inv();1`);
  const rooms = (await b.ev(`Object.keys(ROOMS).filter(r=>PAR_BG[ROOMS[r].bg]||TELES[r]||REACT[r])`)).filter((_, i) => i % +parts === +part);
  for (const r of rooms) {
    await b.ev(`(async()=>{G.fast=true;G.s.f={};G.s.act=2;G.s.seen={};for(const k in ROOMS)G.s.seen['room:'+k]=1;const e=ROOMS['${r}'].enter;ROOMS['${r}'].enter=null;await go('${r}');ROOMS['${r}'].enter=e;G.fast=false;G.busy=false;UI.busy(false);ouverts={};await loadAll(roomImgs(G.room));1})()`);
    await b.sleep(400); await b.shot(`${out}/${r}_a.jpg`, 80);
    await b.ev(`for(const k of PAR_BG[G.room.bg]||[])ouverts[k]=1e9;for(const k in REACT[G.room.id]||{})AGITE[G.room.id+'.'+k]=G.time;F.tele=1;1`); await b.sleep(520); await b.shot(`${out}/${r}_b.jpg`, 80);
  }
  console.log(part, rooms.length, 'lieux', [...new Set(b.logs)].slice(0, 8)); await b.close(); setTimeout(() => process.exit(), 900);
})();
else (async () => {
  const h = require('./harness'), dir = path.join(__dirname, '..', 'game', 'assets'); const src = fs.readFileSync(dir + '/etats.js', 'utf8'); const ETIM = new Function(src.replace('const ETIM =', 'return').replace(/;\s*$/, ''))();
  const KO = [], load = h.load; const g = load(1), { ROOMS, ETATS, PORTES, GESTES, REACT, TELES } = g; const lieux = {}; for (const r in ROOMS) (lieux[ROOMS[r].bg] ||= []).push(r);
  const sert = {}; for (const k in ETATS) (sert[k] ||= []).push('état'); for (const r in PORTES) for (const id in PORTES[r]) { const k = PORTES[r][id]; (sert[k] ||= []).push('porte'); const t = ROOMS[r].hs[id]; if (!t || !t.exit) KO.push(`porte ${r}.${id} : pas de sortie de ce nom`); if (ETIM[k] && ETIM[k][0] !== ROOMS[r].bg) KO.push(`porte ${r}.${id} : ${k} est dessiné pour ${ETIM[k][0]}`); }
  for (const r in GESTES) for (const id in GESTES[r]) { const [k, ...v] = GESTES[r][id], t = ROOMS[r].hs[id]; (sert[k] ||= []).push('geste'); if (!t) KO.push(`geste ${r}.${id} : objet absent`); else for (const x of v) if (t[x] == null) KO.push(`geste ${r}.${id} : pas d'action ${x}`); }
  for (const r in REACT) for (const id in REACT[r]) if (!ROOMS[r].hs[id]) KO.push(`réaction ${r}.${id} : objet absent`); for (const r in TELES) if (!ROOMS[r]) KO.push('télé ' + r);
  for (const k in ETIM) { if (!fs.existsSync(`${dir}/et_${k}.webp`)) KO.push('image absente ' + k); if (!sert[k]) KO.push('jamais utilisé : ' + k); if (!lieux[ETIM[k][0]]) KO.push('décor inconnu ' + k); } for (const k in sert) if (!ETIM[k]) KO.push('pas d\'image : ' + k);
  /* une partie complète : chaque état durable passe de « non » à « oui » alors que le joueur est dans le lieu */
  const vus = {}; h.load = s => { const c = load(s), p = c.perform; const note = r => { if (r) for (const k in ETIM) if (ETIM[k][0] === r.bg && c.ETATS[k]) vus[k] = (vus[k] || 0) | (c.ETATS[k]() ? 2 : 1); }; c.perform = async (...a) => { const r = c.G.room; note(r); const x = await p(...a); note(r); note(c.G.room); return x; }; return c; };
  const sol = require('./solution'); for (const [s, m] of [[1, 'c'], [3, 'c']]) await sol(s, m, s === 3 ? 1 : 0).catch(e => KO.push('partie : ' + e.message.slice(0, 200)));
  { const c = h.load(9); await c.startGame('c', 0); await c.go('bar'); await c.perform('use', c.ROOMS.bar.hs.flechettes); }
  for (const k in ETATS) if (ETIM[k] && vus[k] !== 3) KO.push(`${k} : ${!vus[k] ? 'lieu jamais vu' : vus[k] === 2 ? 'toujours actif' : 'jamais actif'}`);
  console.log(Object.keys(ETIM).length, 'morceaux,', Object.keys(vus).length, 'états suivis en partie,', KO.length, 'problème(s)'); KO.forEach(k => console.log('  ' + k)); process.exit(KO.length ? 1 : 0);
})();
