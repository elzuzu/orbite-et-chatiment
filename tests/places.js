// Le héros masque-t-il (ou est-il masqué par) un personnage à l'arrivée ? ou quand il va lui parler ?
const H = require('./harness'); const c = H.load(3);
const vm = require('vm'); const run = s => vm.runInContext(s, c);
run('G.s=newState();G.s.f={schroIci:1}');
const out = run(`(()=>{const o=[];for(const id in ROOMS){const r=ROOMS[id];if(r.noHero)continue;G.room=r;const E=r.entry||{};const A=Object.values(r.actors).map(a=>{const v=k=>typeof a[k]==='function'?a[k]():a[k];return{id:a.id,x:v('x'),y:v('y'),at:v('at'),z:a.z,isActor:true}});for(const k in E){const e=E[k];for(const a of A)if(!a.z&&Math.abs(a.x-e[0])<150)o.push('entree '+id+' <- '+k+' ['+e+'] sur '+a.id+' '+a.x+','+a.y)}for(const a of A){if(a.z)continue;G.hero.x=a.x-400;const t=targetAt(a);for(const b of A)if(!b.z&&Math.abs(b.x-t[0])<(b===a?95:85)&&Math.abs(b.y-t[1])<120)o.push('parler '+id+'.'+a.id+' ['+t+'] sur '+b.id+' '+b.x+','+b.y)}}return o})()`);
console.log(out.join('\n'));
