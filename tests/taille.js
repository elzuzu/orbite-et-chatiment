// Le héros garde-t-il la même taille d'une image à l'autre ? Dessine chaque image de ses planches comme le jeu le fait, et compare la hauteur (cheveux -> sol) et la largeur de la tête à celles du héros debout.
// usage: node taille.js [port]
process.env.EDGE_FLAGS = (process.env.EDGE_FLAGS || '') + ' --allow-file-access-from-files'; // pour relire les pixels des planches
const { open } = require('./shot');
(async () => {
  const br = await open(+(process.argv[2] || 9371), [800, 600]); const R = await br.ev(`(async()=>{
    const K=['rc','mc','pc','rf','mf','pf','rd','md'], H=640, c=document.createElement('canvas'); c.width=900; c.height=900; const x=c.getContext('2d',{willReadFrequently:true}), R={};
    for(const k of K) planche('hero',k); for(let i=0;i<200&&!K.every(k=>filmPret('hero',k));i++) await new Promise(r=>setTimeout(r,50));
    for(const k of K){ const f=FILM.hero[k], L=[]; for(let i=0;i<f.n;i++){ x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,900,900); x.translate(450,750); case_(x,'hero',k,i,H); const d=x.getImageData(0,0,900,900).data, o=(X,Y)=>d[(Y*900+X)*4+3]>128; let t=-1,b=0;
        for(let Y=0;Y<900;Y++) for(let X=0;X<900;X++) if(o(X,Y)){ if(t<0)t=Y; b=Y; break; } let l=900,r=0; for(let Y=t;Y<t+100;Y++) for(let X=0;X<900;X++) if(o(X,Y)){ if(X<l)l=X; if(X>r)r=X; } L.push([750-t,r-l,b-750]); } R[k]=L; }
    return R; })()`); await br.close(); let ko = 0; const m = L => L.reduce((a, b) => a + b, 0) / L.length, q = (L, i) => L.map(v => v[i]);
  for (const [r, M] of [['rc', ['mc', 'pc']], ['rf', ['mf', 'pf']], ['rd', ['md']]]) {
    const h0 = m(q(R[r], 0)), t0 = m(q(R[r], 1)); for (const k of [r, ...M]) {
      const h = q(R[k], 0), t = q(R[k], 1), b = q(R[k], 2), dh = Math.max(...h.map(v => Math.abs(v / h0 - 1))), dt = Math.max(...t.map(v => Math.abs(v / t0 - 1))), va = (Math.max(...h) - Math.min(...h)) / h0, bad = dh > .035 || dt > .035 || va > .025; ko += bad;
      console.log(bad ? 'KO' : 'ok', k, `hauteur ${Math.min(...h)} à ${Math.max(...h)} (debout ${h0.toFixed(0)}, écart ${(dh * 100).toFixed(1)} %)`, `tête ${Math.min(...t)} à ${Math.max(...t)} (debout ${t0.toFixed(0)}, écart ${(dt * 100).toFixed(1)} %)`, `pieds ${Math.min(...b)} à ${Math.max(...b)}`);
    }
  }
  console.log(ko ? ko + ' KO' : 'TAILLE STABLE'); setTimeout(() => process.exit(ko ? 1 : 0), 700);
})();
