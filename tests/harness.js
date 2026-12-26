// Charge le jeu dans un contexte Node sans navigateur.
const fs = require('fs'), vm = require('vm'), path = require('path');
const JS = path.join(__dirname, '..', 'game', 'js');
const FILES = ['engine', 'vie', 'film', 'decors', 'lieux', 'etats', 'audio', 'cast', 'acte1', 'acte2', 'acte2b', 'acte3', 'acte45', 'indices', 'pensees', 'carnet', 'generiques', 'interface', 'main'];
exports.load = (seed = 1) => {
  const rnd = (a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(seed);
  const M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = rnd;
  const store = {}; const ctx = { console, setTimeout, clearTimeout, performance, Math: M, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } } };
  ctx.globalThis = ctx; vm.createContext(ctx); for (const f of FILES) vm.runInContext(fs.readFileSync(path.join(JS, f + '.js'), 'utf8'), ctx, { filename: f + '.js' });
  ctx.G.fast = true; ctx.errors = []; ctx.lines = []; ctx.G.onError = e => { ctx.errors.push(e); }; ctx.G.onSay = (c, t) => ctx.lines.push([c, t]); ctx.nCh = 0; ctx.G.onChoose = (o, i) => { if (++ctx.nCh > 300) throw new Error('boucle de dialogue: ' + JSON.stringify(o) + ' -> ' + i); }; const p0 = ctx.perform; ctx.perform = (...a) => { ctx.nCh = 0; return p0(...a); }; return ctx;
};
exports.find = (g, id) => { const r = g.G.room; const src = [r.actors, g.G.tmpActors, r.props, r.hs]; for (const o of src) if (o[id]) { const t = o[id]; if (t.if && !t.if()) return null; return t; } return null; };
