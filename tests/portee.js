// Portée : peut-on agir sur un objet sans être à côté ? Pour chaque lieu et chaque objet, on y va depuis chaque entrée puis on mesure l'écart entre
// l'endroit où le héros s'arrête et l'objet, en hauteurs de héros. On joue aussi tous les « regarder » : ceux qui changent quelque chose doivent faire
// marcher le héros (near). « loin: 1 » : hors d'atteinte exprès (télé trop haute, clés derrière le comptoir) ; on vérifie qu'on n'en tire rien à la main.
// node tests/portee.js
const { load } = require('./harness'), V = require('vm'), g = load(3), ev = s => V.runInContext(s, g); let nb = 0, ko = 0; const mal = (...a) => { ko++; console.log('  KO', ...a); };
const BRAS = .32, SORTIE = .42, MAIN = 1.15; // écart admis de côté pour un objet, pour une sortie ; hauteur où monte la main
const FOND = { 'garage.sortie': 1, 'loremjungle.temple': 1 }; // portes peintes au fond du décor : on part vers elles ; le temple refuse tant que le pont manque
const ETATS = [{}, { enzo: 1, pq: 1, pontOk: 1, projo: 1, peageOk: 1, barbeFree: 1, froid: 1, jos5: 1, dede5: 1 }, { casier: 1, cerfa: 1, telec: 1, rip: [0, 1], att: [0, 1], pmfini: 1, certif: 1, captchaOn: 1 }];
(async () => {
  ev('G.fast=true;G.started=true;G.autoPick=o=>o.length-1'); const vus = new Set();
  for (const id of ev('Object.keys(ROOMS)')) for (const e of ETATS) {
    const pose = `G.s=newState();G.s.f=${JSON.stringify(e)};G.s.room='${id}';G.room=ROOMS['${id}'];G.s.act=+(G.room.act||1);G.s.inv=['tel'];G.busy=false;G.tmpActors={};`;
    const M = JSON.parse(ev(`(()=>{${pose}const r=G.room,o=[];if(r.noHero||!r.walk)return '[]';const E=Object.values(r.entry||{}).filter(Array.isArray);if(!E.length)E.push([960,850]);
      for(const s of [r.hs,r.props])for(const k in s){const t=s[k];try{if(t.if&&!t.if())continue}catch(x){continue}const v=ACTIFS.filter(q=>q!=='talk'&&t[q]!=null);if(t.on)v.push('on');if(t.exit)v.push('exit');if(t.near)v.push('look');if(!v.length)continue;const q=rectOf(t);
        for(const a of E){const d=r.float?a:place(a[0],a[1]);G.hero.x=d[0];G.hero.y=d[1];const at=targetAt(t);if(!at||!q)continue;const L=r.float?[clampPoly(r.walk,at[0],at[1])]:trajet(d[0],d[1],at[0],at[1]),p=L[L.length-1],h=depthH(p[1]);
          o.push({k,v,x:Math.round(p[0]),y:Math.round(p[1]),cote:Math.max(0,q[0]-p[0],p[0]-q[0]-q[2])/h,haut:(p[1]-${MAIN}*h-q[1]-q[3])/h,loin:!!t.loin,main:['take','use','open','push','pull'].filter(m=>t[m]!=null&&typeof t[m]!=='string')});}}return JSON.stringify(o)})()`));
    for (const m of M) {
      nb++; const c = id + '.' + m.k; if (vus.has(c + m.x + m.y) || FOND[c]) continue; vus.add(c + m.x + m.y); const que = !m.v.some(v => v !== 'exit');
      if (m.loin) { if (m.main.length) mal(c, 'est hors d\'atteinte mais se laisse', m.main.join('/')); continue; }
      if (m.cote > (que ? SORTIE : BRAS)) mal(c, `(${m.v.join('/')}) : le héros s'arrête en ${m.x},${m.y}, à ${m.cote.toFixed(2)} fois sa taille`);
      if (!que && m.haut > 0) mal(c, `(${m.v.join('/')}) : trop haut de ${m.haut.toFixed(2)} fois sa taille depuis ${m.x},${m.y}`);
    }
    // les regards qui agissent
    for (const k of JSON.parse(ev(`(()=>{const r=G.room,o=[];for(const s of ['hs','props','actors'])for(const k in r[s])if(r[s][k].look!=null)o.push([s,k]);return JSON.stringify(o)})()`))) {
      const t = `ROOMS['${id}'].${k[0]}['${k[1]}']`, r = await ev(`(async()=>{${pose}const t=${t};try{if(t.if&&!t.if())return ''}catch(e){return ''}const a=JSON.stringify([G.s.f,G.s.inv,G.s.room]),n=(GESTES['${id}']||{})['${k[1]}'];
        try{await perform('look',t)}catch(e){return 'plante : '+e.message}const b=JSON.stringify([G.s.f,G.s.inv,G.s.room]);return !t.near&&!t.isActor&&!G.room.noHero&&(a!==b||n&&n.slice(1).includes('look'))?'agit de loin':''})()`);
      nb++; if (r && !vus.has(id + k[1] + r)) { vus.add(id + k[1] + r); mal(id + '.' + k[1], 'regarder', r); }
    }
  }
  console.log(`${nb} gestes, ${ko} hors de portée`); process.exit(ko ? 1 : 0);
})();
