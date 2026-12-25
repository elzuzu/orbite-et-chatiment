// Tous les fichiers graphiques référencés existent-ils ?
const fs = require('fs'), vm = require('vm'), H = require('./harness'), c = H.load(1), run = s => vm.runInContext(s, c), D = __dirname + '/../game/assets/';
vm.runInContext(fs.readFileSync(D + 'meta.js', 'utf8').replace('const META', 'globalThis.META'), c); const files = new Set(fs.readdirSync(D)); const miss = new Set(), used = new Set(['meta.js', 'yeux.js', 'voix.js', 'voix', 'musique']); const need = f => { used.add(f); if (!files.has(f)) miss.add(f); };
const sheet = n => { const m = run('META')[n]; if (!m) return miss.add('meta:' + n); m.forEach((_, i) => need(`${n}_${i}.webp`)); };
for (const id of Object.keys(run('ITEMS'))) need(`it_${id}.webp`); for (const id in run('CHARS')) { const i = run('CHARS')[id].img; if (i) sheet(i); } ['hero_seed', 'hero_walk', 'hero_front', 'hero_back', 'hero_acts', 'hero_float'].forEach(sheet);
const src = fs.readdirSync(__dirname + '/../game/js').map(f => fs.readFileSync(__dirname + '/../game/js/' + f, 'utf8')).join('\n') + fs.readFileSync(__dirname + '/../game/index.html', 'utf8');
for (const m of src.matchAll(/['"`(\/]((?:bg|cs|prop)_[a-z0-9_]+|title|carte)(?=['"`.])/g)) if (!['title', 'carte'].includes(m[1])) need(m[1] + '.webp'); for (const m of src.matchAll(/['"`](npc_[a-z0-9]+)['"`]/g)) sheet(m[1]); for (const n of ['title.webp', 'carte.webp']) need(n);
console.log('références:', used.size, 'manquants:', [...miss], 'inutilisés:', [...files].filter(f => !used.has(f)));
const mus = fs.readdirSync(__dirname + '/../game/assets/musique').map(f => f.replace('.m4a', '')), bo = Object.keys(run('BO')), mm = bo.filter(b => !mus.includes(b)); console.log('musiques:', bo.length, 'manquantes:', mm, 'inutilisées:', mus.filter(m => !bo.includes(m)));
// voix : la table et les fichiers doivent se correspondre, et une partie complète doit être presque entièrement doublée
const VX = vm.runInNewContext(fs.readFileSync(D + 'voix.js', 'utf8') + ';VOIX'), vf = new Set(fs.readdirSync(D + 'voix').map(f => f.replace('.m4a', ''))), vm1 = Object.keys(VX).filter(k => !vf.has(k)), vm2 = [...vf].filter(k => !VX[k]);
const dits = new Map(), cle = run('cleVoix'), coupe = run('splitText'), log = console.log; (async () => {
  for (const [g, m, l] of [[1, 'c', 0], [2, 't', 1]]) { const H0 = H.load; H.load = (...a) => { const r = H0(...a); r.G.onSay = (c, t) => { for (const p of coupe(t)) if (/[a-zà-ÿ]/i.test(p.replace(/\*[^*]*\*/g, ''))) dits.set(cle(c, p), c + ': ' + p); r.lines.push([c, t]); }; return r; }; console.log = () => { }; try { await require('./solution')(g, m, l); } finally { console.log = log; H.load = H0; } }
  const muets = [...dits].filter(([k]) => !VX[k]).map(x => x[1]); console.log('voix:', vf.size, 'sans fichier:', vm1, 'hors table:', vm2, `; répliques de deux parties complètes : ${dits.size}, sans voix : ${muets.length}`, muets.slice(0, 12));
  process.exitCode = miss.size || mm.length || vm1.length || vm2.length || muets.length > dits.size / 100 ? 1 : 0;
})();
