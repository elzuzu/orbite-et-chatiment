// Photographie des pièces : node rooms.js port dossier part parts
const { open } = require('./shot'); const [, , port, out, part, parts] = process.argv; const fs = require('fs'); fs.mkdirSync(out, { recursive: true });
const FL = { quai: { act: 1 }, toilettes: {}, hall: { f: { enzo: 0 } }, bar: {}, guichet: {}, garage: {}, musee: {}, galerie: {}, schro: { f: { schroIci: 1 } }, cockpit: { act: 2 }, carte: { act: 2, f: { peageOk: 1 } }, peage: { act: 2, f: { peageOk: 1 } }, trone_cs: { act: 2 }, loremjungle: { act: 4, f: { pontOk: 1 } }, coulisses: { act: 4 } };
(async () => {
  const b = await open(+port); if (part === '0') { await b.sleep(700); await b.shot(out + '/_title.jpg'); }
  const rooms = (await b.ev('Object.keys(ROOMS)')).filter((_, i) => i % +parts === +part);
  await b.ev(`G.s=newState();G.s.inv=['tel','gilet','bracelet'];G.started=true;UI.title(false);UI.inv();1`);
  for (const r of rooms) { const o = FL[r] || {}; await b.ev(`(async()=>{G.fast=true;G.s.f=${JSON.stringify(o.f || {})};G.s.act=${o.act || 1};G.s.seen={};for(const k in ROOMS)G.s.seen['room:'+k]=1;const e=ROOMS['${r}'].enter;ROOMS['${r}'].enter=null;await go('${r}');ROOMS['${r}'].enter=e;G.fast=false;G.busy=false;UI.busy(false);await loadAll(roomImgs(G.room));1})()`); await b.sleep(250); await b.shot(`${out}/${r}.jpg`, 72); }
  console.log(part, rooms.length, 'ok', [...new Set(b.logs)].slice(0, 12)); await b.close(); setTimeout(() => process.exit(), 900);
})();
