// Partie complète dans un VRAI navigateur (Edge sans fenêtre), en mode normal : dialogues affichés, choix cliqués, marche, fondus, son.
// usage: node navigateur.js port debut fin dossier   (joue les actions debut..fin en temps réel, avant : avance rapide)
const { open } = require('./shot'), fs = require('fs'); const [, , port, a, b, out] = process.argv; fs.mkdirSync(out, { recursive: true });
(async () => {
  const br = await open(+port); const src = fs.readFileSync(__dirname + '/solution.js', 'utf8').replace(/if \(require\.main[\s\S]*$/, '');
  await br.ev(`(()=>{audioStart();const errors=[],lines=[];G.onError=e=>errors.push(e);G.onSay=(c,t)=>lines.push([c,t]);window.__n=0;window.__st='run';window.__pause=0;window.__info='';window.lines_=()=>lines.length;
    const A=${a},B=${b};const o=tickHero;window.tickHero=dt=>{for(let i=0;i<7;i++)o(dt)};
    const g={G,F,ITEMS,ROOMS,lines,errors,has,startGame,actes,pensee,perform:async(v,t,i)=>{const n=window.__n++;if(n>=B){window.__st='fini';throw new Error('__stop');}G.fast=n<A;window.__info=n+' '+G.s.room+' '+v+' '+t.id+(i?' + '+i:'');await perform(v,t,i);}};
    const find_=(g,id)=>{const r=G.room;for(const s of[r.actors,G.tmpActors,r.props,r.hs])if(s[id]){const t=s[id];if(t.if&&!t.if())return null;return t;}return null;};
    const module={exports:null};const require=()=>({load:()=>g,find:find_});${src.replace("const g = load(seed)", "const g = load(seed)")};
    G.fast=A>0;UI.title(false);
    setInterval(()=>{if(window.__pause||G.fast)return;if(G.choosing){const op=G.choosing.opts,q=G.answers||[];let i=-1;if(q.length){i=op.findIndex(x=>x.toLowerCase().includes(String(q[0]).toLowerCase()));if(i>=0)q.shift();}if(i<0&&G.expect)i=op.indexOf(G.expect);if(i<0)i=G.autoPick?G.autoPick(op):op.length-1;document.querySelectorAll('.choice')[i].click();}else if(G.busy||G.talk||G.card)skipLine();},28);
    module.exports(1).then(()=>{window.__st='FIN DU JEU'}).catch(e=>{if(e.message!=='__stop'){window.__st='ERREUR '+e.message}});return 1})()`);
  const t0 = Date.now(); let k = 0, last = '', lastT = Date.now(), st;
  for (; ;) {
    await br.sleep(700); if (await br.ev('!window.lines_')) { st = 'PAGE RECHARGÉE, fini=' + await br.ev("localStorage.getItem('orbite.fini')+' suites='+localStorage.getItem('orbite.fins')"); break; } st = await br.ev('window.__st'); const fast = await br.ev('G.fast'); const info = await br.ev("window.__info+' '+lines_()"); if (st !== 'run') break;
    if (info !== last) { last = info; lastT = Date.now(); } else if (Date.now() - lastT > 25000) { st = 'BLOQUÉ ' + info + ' busy=' + await br.ev('G.busy+" choix="+(G.choosing&&G.choosing.opts.join("|"))+" talk="+JSON.stringify(G.talk&&G.talk.text)+" waiter="+!!waiter+" walk="+!!G.hero.walk+" fade="+G.fadeA+" ans="+G.answers+" log="+JSON.stringify(G.log.slice(-6))'); break; }
    if (!fast && k < 9) { await br.ev('window.__pause=1;1'); await br.sleep(330); await br.shot(`${out}/${String(a).padStart(3, '0')}_${String(k++).padStart(2, '0')}.jpg`, 66); await br.ev('window.__pause=0;1'); }
    if (Date.now() - t0 > 100000) { st = 'TEMPS ÉCOULÉ à ' + info; break; }
  }
  console.log(`[${a}-${b}]`, st, '|', last, '|', Math.round((Date.now() - t0) / 1000) + 's', '| captures', k, '| erreurs console', JSON.stringify([...new Set(br.logs)].slice(0, 6))); await br.shot(`${out}/${String(a).padStart(3, '0')}_z.jpg`, 66); await br.close(); setTimeout(() => process.exit(), 900);
})();
