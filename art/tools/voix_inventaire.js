/* node art/tools/voix_inventaire.js [dossier contenant texte.json] */
const fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.resolve(__dirname, '../..'), assets = path.join(root, 'game/assets');
const dir = path.resolve(process.argv[2] || path.join(root, 'art/raw/sound'));
const js = name => fs.readFileSync(path.join(root, 'game/js', name + '.js'), 'utf8');
const cle = Function(js('audio').match(/function cleVoix\(.*/)[0] + ';return cleVoix')();
const coupe = Function(js('engine').match(/function splitText\(t\).*/)[0] + ';return splitText')();
const recit = Function(js('generiques').match(/const RECIT = \[[\s\S]*?\n\];/)[0] + 'return RECIT')();
const durees = Function(fs.readFileSync(path.join(assets, 'voix.js'), 'utf8') + 'return VOIX')();
const fichier = path.join(dir, 'texte.json');
const archives = path.join(root, 'art/raw/voix/repliques.json');
const textes = fs.existsSync(archives) ? JSON.parse(fs.readFileSync(archives, 'utf8')) : {};
if (fs.existsSync(fichier)) Object.assign(textes, JSON.parse(fs.readFileSync(fichier, 'utf8')));
const intro = [];
for (const plan of recit) for (const ligne of plan.t.split('\n')) {
  if (!ligne.trim() || ligne.startsWith('*')) continue;
  const [, c, phrase] = ligne.match(/^([A-Z0-9]+): (.*)$/);
  for (const t of coupe(phrase)) {
    const k = cle(c,t);
    intro.push(k);
    textes[k] = {c,t};
  }
}
for (const [k,{c,t}] of Object.entries(textes)) assert.strictEqual(k, cle(c,t));
const fichiers = fs.readdirSync(path.join(assets,'voix')).filter(f=>f.endsWith('.m4a')).map(f=>f.slice(0,-4));
assert.deepStrictEqual(fichiers.sort(), Object.keys(durees).sort());
const catalogue = {}, inconnus = [];
for (const k of fichiers) {
  if (!textes[k]) { inconnus.push(k); continue; }
  catalogue[k] = {...textes[k],cs:durees[k]};
}
for (const k of intro) assert(catalogue[k], 'Intro absente '+k);
fs.writeFileSync(path.join(dir,'catalogue.json'), JSON.stringify({intro,catalogue,inconnus},null,2));
console.log({intro:intro.length, identifies:Object.keys(catalogue).length, inconnus:inconnus.length, horsTable:Object.keys(textes).filter(k=>!durees[k]).length});
if (inconnus.length) process.exitCode=1;
