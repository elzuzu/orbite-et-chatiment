// Joueur aléatoire : agit au hasard jusqu'à la fin du jeu. S'il finit toujours, il n'y a pas d'impasse.
const { load } = require('./harness'); const seed = +process.argv[2] || 1, max = +process.argv[3] || 45000, mode = process.argv[4] || 'c', long = +process.argv[5] || 0; const g = load(seed), { G } = g; let s = seed * 7919; const rnd = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(s), R = n => Math.floor(rnd() * n);
(async () => {
  let fin = 0, n = 0, cnt = 0; G.onEnd = () => { fin = 1; }; G.autoPick = o => ++cnt > 40 ? (cnt % 3 ? o.length - 1 : R(o.length)) : R(o.length); await g.startGame(mode, long); const log = [], t0 = Date.now(); let la = 0; const hist = {};
  while (!fin && Date.now() - t0 < max) {
    const r = G.room, T = []; for (const o of [r.hs, r.props, r.actors, G.tmpActors]) for (const k in o) if ((!o[k].if || o[k].if()) && !o[k].deco && (o[k].n || o[k].isActor)) T.push(o[k]);
    const inv = G.s.inv; cnt = 0; g.nCh = -400; n++; const x = R(100); hist[r.id] = (hist[r.id] || 0) + 1; const exits = T.filter(t => t.exit);
    const clic = async t => { const A = g.actes(t); if (A.length) await g.perform(A[A.length > 1 && R(4) === 0 ? 1 : 0], t); };
    if (x < 14 && exits.length) await g.perform('go', exits[R(exits.length)]); else if (x < 50 && inv.length) await g.perform('use', T[R(T.length)], inv[R(inv.length)]); else if (x < 66 && inv.length > 1) await g.perform('use', g.ITEMS[inv[R(inv.length)]], inv[R(inv.length)]); else if (x < 73 && inv.length) await clic(g.ITEMS[inv[R(inv.length)]]); else await clic(T[R(T.length)]);
    if (g.errors.length) { console.log('seed', seed, 'ERREUR', g.errors[0].stack.slice(0, 500), G.lastAct); process.exit(1); } g.lines.length = 0; G.log.length = 0; if (G.s.act !== la) { la = G.s.act; log.push(`acte ${la}@${n}`); }
  }
  console.log('mode', mode, 'long', long, 'seed', seed, fin ? 'FIN ATTEINTE' : 'NON FINI ' + G.s.room + ' ' + G.s.inv + ' | ' + Object.keys(G.s.f), JSON.stringify(hist), 'après', n, 'actions', log.join(', '), Date.now() - t0, 'ms');
})();
