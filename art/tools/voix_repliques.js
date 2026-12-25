// Toutes les répliques à enregistrer : on joue le jeu dans tous les sens, on écoute, puis on ajoute ce que le hasard aurait pu rater.
//   node art/tools/voix_repliques.js sortie.json [parties au hasard]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), os = require('os');
const RACINE = path.join(__dirname, '..', '..'), T = path.join(RACINE, 'tests'), JS = path.join(RACINE, 'game', 'js');
const [, , sortie, nb = '48', role, graine] = process.argv;

if (role) {   // processus fils : une partie, ou l'essai de toutes les actions à chaque étape
  let src = fs.readFileSync(path.join(T, role + '.js'), 'utf8').replace("= require('./harness')", `= require(${JSON.stringify(path.join(T, 'harness'))})`), k = +graine;
  const mode = k % 2 ? 'c' : 't', S = new Set();
  if (role === 'fuzz') src = src.replace("__dirname + '/solution.js'", JSON.stringify(path.join(T, 'solution.js'))).replace("`${require('os').tmpdir()}/pnc_lines_${part}.json`", JSON.stringify(sortie)).replace('m.exports(1, ', `m.exports(${k}, `);
  else { src = src.replace('(async () => {', 'G.onSay = (c, t) => __S.add(c + ":" + t);\n(async () => {'); process.on('exit', () => fs.writeFileSync(sortie, JSON.stringify([...S]))); }
  process.argv = role === 'fuzz' ? ['', '', '0', '1', mode] : ['', '', String(k), '45000', mode, String((k >> 1) % 2)];
  console.log = () => { }; new Function('require', '__dirname', '__S', src)(require, T, S);
} else (async () => {
  const dos = fs.mkdtempSync(path.join(os.tmpdir(), 'voix-')), taches = [];
  for (let k = 1; k <= 4; k++) taches.push(['fuzz', k]); for (let k = 1; k <= +nb; k++) taches.push(['monkey', k]);
  const L = new Set(); let n = 0;
  await Promise.all(Array.from({ length: 12 }, async () => { while (taches.length) { const [r, k] = taches.shift(), f = path.join(dos, r + k + '.json'); await new Promise(z => spawn(process.execPath, [__filename, f, nb, r, k], { stdio: 'inherit' }).on('exit', z)); if (fs.existsSync(f)) { for (const l of JSON.parse(fs.readFileSync(f, 'utf8'))) L.add(l); fs.unlinkSync(f); n++; } } })); fs.rmdirSync(dos);
  const joue = L.size;
  // phrases composées : toutes les combinaisons
  const sous = (a, sep) => { const o = []; for (let i = 1; i < 1 << a.length; i++) o.push(a.filter((_, j) => i >> j & 1).join(sep)); return o; };
  for (const e of [null, 'un équipage de deux personnes', "une deuxième personne d'équipage"]) for (const s of ['', ...sous(["une photo d'identité sans sourire", 'un casier judiciaire NON vierge', "la carte grise d'un vaisseau"], ' ; ')]) { const m = [s, e].filter(Boolean).join(' ; '); if (m) L.add(`CHA:Il manque : ${m}.`); }
  for (const s of sous(['la planète BFMétéorite', "l'Assemblée galactique", "la planète de la File d'Attente", "le camping d'Arrakech"], ', ')) { const m = s.split(', ').length; L.add(`PQ:Il reste ${m} quart${m > 1 ? 's' : ''} à trouver : ${s}.`); }
  for (const l of ['le péage', 'BFMétéorite', "l'Assemblée", "la File d'Attente", 'le camping']) L.add(`PQ:Cap sur ${l}. Temps de trajet : trois chansons et une dispute.`);
  for (const [m, v] of [[4, 3], [8, 7]]) for (let i = 0; i <= v; i++) for (const w of ['', ', et zéro victoire']) L.add(`CLA:Vous maîtrisez ${i} réplique${i > 1 ? 's' : ''} sur ${m}${w}. Revenez quand vous serez insupportable.`);
  for (const a of ["Une photo d'identité sans sourire : manquante.", 'Photo sans sourire : OK.']) for (const b of ['Un casier judiciaire NON vierge : manquant.', 'Casier judiciaire non vierge : OK.']) L.add(`G:${a} ${b}`);
  for (const a of ["La carte grise d'un vaisseau : manquante.", "Carte grise d'un vaisseau : OK."]) for (const b of ['Un équipage de deux personnes : manquant.', 'Équipage : une recrue sur deux.', 'Équipage de deux personnes : OK.']) L.add(`G:${a} ${b}`);
  const F = new Function('return ' + fs.readFileSync(path.join(JS, 'engine.js'), 'utf8').match(/const FAIL = (\{[\s\S]*?\n\});/)[1])(), noms = new Set([...L].map(l => l.match(/^G:(.+) regarde ça comme on regarde un éclair/)).filter(Boolean).map(m => m[1]));
  for (const k in F) for (const t of F[k]) for (const n of t.includes('%n') ? noms : ['']) L.add('G:' + t.replace('%n', n));
  // phrases données telles quelles à un personnage : say('AVI', pick1([…]))
  for (const f of fs.readdirSync(JS)) { const s = fs.readFileSync(path.join(JS, f), 'utf8'); for (const m of s.matchAll(/\bsay\('([A-Z0-9]+)', (?:pick1\(\[)?((?:\s*(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'),?)+)/g)) for (const t of m[2].matchAll(/"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'/g)) L.add(m[1] + ':' + (t[1] ?? t[2]).replace(/\\(.)/g, '$1')); }
  // textes écrits dans les actes, jamais entendus : on garde ceux qui ressemblent à une phrase
  const vus = new Set([...L].map(l => l.slice(l.indexOf(':') + 1).trim()));
  for (const f of ['cast', 'acte1', 'acte2', 'acte2b', 'acte3', 'acte45']) { const s = fs.readFileSync(path.join(JS, f + '.js'), 'utf8'), re = /`((?:\\.|[^`\\])*)`|'((?:\\.|[^'\\\n])*)'|"((?:\\.|[^"\\\n])*)"/g; let m;
    while (m = re.exec(s)) for (let t of (m[1] ?? m[2] ?? m[3]).replace(/\\n/g, '\n').replace(/\\(.)/g, '$1').split('\n')) { t = t.trim(); if (t.length < 12 || t[0] === '*' || !t.includes(' ') || t.includes('${') || t.includes('%')) continue; const c = t.match(/^([A-Z][A-Z0-9]{0,5}): ?(.*)$/), x = c ? c[2] : t; if (vus.has(x) || !/[.!?…»]$/.test(x) || (!c && /^[a-zé]/.test(x))) continue; vus.add(x); L.add((c ? c[1] : /^« ….*… »/.test(x) ? 'PUB' : 'G') + ':' + x); } }
  // découpage identique à celui du moteur, et même clé
  const eng = fs.readFileSync(path.join(JS, 'engine.js'), 'utf8'), aud = fs.readFileSync(path.join(JS, 'audio.js'), 'utf8'), coupe = new Function(eng.match(/function splitText\(t\).*/)[0] + ';return splitText')(), cle = new Function(aud.match(/function cleVoix\(.*/)[0] + ';return cleVoix')();
  const O = {}, dbl = []; for (const l of [...L].sort()) { const i = l.indexOf(':'), c = l.slice(0, i), t = l.slice(i + 1); if (/undefined|NaN/.test(t)) continue; for (const p of coupe(t)) { const k = cle(c, p); if (O[k] && (O[k].c !== c || O[k].t !== p)) dbl.push(k); O[k] = { c, t: p }; } }
  if (dbl.length) throw new Error('clés en double ' + dbl); fs.writeFileSync(sortie, JSON.stringify(O, null, 0).replace(/\},/g, '},\n')); console.log(`${n} parties, ${joue} répliques entendues, ${L.size} avec les compléments, ${Object.keys(O).length} enregistrements à faire`);
})();
