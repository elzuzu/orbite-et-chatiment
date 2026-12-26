// Récit d'ouverture et titre dans un vrai navigateur (Edge). node tests/recit.js dossier [adresse|-] [port] [suite : saute la lecture complète, 40 s au lieu de 150]
const { open } = require('./shot'), fs = require('fs'), path = require('path'), dir = process.argv[2] || 'captures', adr = process.argv[3] && process.argv[3] !== '-' ? process.argv[3] : undefined; fs.mkdirSync(dir, { recursive: true }); let ko = 0; const chk = (n, ok, d = '') => { if (!ok) ko++; console.log(ok ? 'ok  ' : 'KO  ', n, d); };
(async () => {
  const b = await open(+(process.argv[4] || 9861), [1280, 720], adr), ev = b.ev; await b.cmd('Emulation.setFocusEmulationEnabled', { enabled: true }); await b.cmd('Page.bringToFront'); await b.sleep(900); await b.click(900, 300); await b.sleep(500);
  const shot = async n => { const r = await b.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 82, clip: { x: 0, y: 0, width: 1280, height: 720, scale: .6 } }); fs.writeFileSync(path.join(dir, n + '.jpg'), Buffer.from((r.result || r).data, 'base64')); };
  if (process.argv[5] !== 'suite') {
  // la vraie nouvelle partie : le récit d'abord, puis Gontran dans le vide
  await ev(`window.bab=0;window.dit=[];{const v=voice;voice=(...a)=>{bab++;return v(...a)};G.onSay=(c,t)=>dit.push(c+': '+t)}UI.title(false);startGame('c',false);1`); const t0 = Date.now(), n = await ev('RECIT.length'), vus = [], mus = [];
  for (let i = 0; i < n; i++) { while (await ev(`!REC||RECIT.indexOf(REC.p)<${i}`) && Date.now() - t0 < 170000) await b.sleep(50); await b.sleep(i === n - 1 ? 1100 : 3600); await shot('r_' + String(i).padStart(2, '0')); vus.push(await ev('REC?RECIT.indexOf(REC.p):-1')); mus.push(await ev('curTrack')); }
  while (await ev('!!G.plan') && Date.now() - t0 < 180000) await b.sleep(80); const s = (Date.now() - t0) / 1000; chk('tous les plans défilent', vus.every((v, i) => v === i), vus.join(' ')); chk('la musique suit le récit', [...new Set(mus)].length >= 4, mus.join(' ')); chk('durée raisonnable', s > 60 && s < 135, s.toFixed(0) + ' s');
  const voix = await ev(`typeof VOIX==='undefined'?-1:RECIT.flatMap(p=>p.t.split('\\n')).filter(l=>l[0]!=='*').map(l=>l.match(/^([A-Z]+): (.*)$/)).filter(m=>!splitText(m[2]).every(p=>VOIX[cleVoix(m[1],p)])).map(m=>m[0])`); chk('tout le récit est enregistré', Array.isArray(voix) && !voix.length && !(await ev('bab')), JSON.stringify(voix) + ' babillages : ' + await ev('bab'));
  await b.sleep(2500); await shot('r_vide'); chk('la partie commence dans le vide', await ev(`G.s.room==='vide'`));
  } else { await ev(`UI.title(false);G.s=newState();G.started=true;UI.inv();go('vide');1`); await b.sleep(2500); await ev('G.busy=true'); }
  const etat = `JSON.stringify({fini,plan:!!G.plan,skip:G.skip,busy:G.busy,voix:!!VX.cur,dit:G.talk&&G.talk.text,piece:G.s.room,lente:vieLente})`;
  // Échap, dès le début puis en plein milieu
  const attend = async (js, max) => { const t = Date.now(); while (Date.now() - t < max) { if (await ev(js)) return Date.now() - t; await b.sleep(40); } return -1; }, lance = () => ev(`G.busy=true;UI.busy(true);G.passY=0;window.fini=0;recit().then(()=>{fini=1});1`), passe = async (nom, geste) => { await geste(); const d = await attend('fini===1&&!G.plan&&!G.skip&&!VX.cur', 4000); chk(nom, d >= 0 && d < 2500, d + ' ms ' + await ev(etat)); };
  for (let k = 0; k < 200 && await ev('G.busy'); k++) { await ev('G.choosing||skipScene();1'); await b.sleep(100); }   // la scène d'arrivée doit être finie
  for (const at of [300, 6000]) { await lance(); await attend('!!G.plan', 9000); await b.sleep(at); await passe('Échap passe le récit à ' + at + ' ms', () => ev('skipScene()')); }
  await lance(); await attend('G.passY>0', 12000); await passe('un clic sur « passer » aussi', () => b.click(1200, 40));
  // le titre, sur la fin du thème
  await ev(`G.busy=true;UI.busy(true);window.fini=0;ouverture().then(()=>{fini=1});1`); const t1 = Date.now(); for (const [t, nom] of [[36.4, 't_phrase'], [38.5, 't_coup'], [42, 't_titre']]) { while ((await ev('boTemps("ouverture")||0')) < t && Date.now() - t1 < 20000) await b.sleep(40); await shot(nom); } chk('titre calé sur la musique', Math.abs(await ev('boTemps("ouverture")') - 42) < 1.2, await ev('boTemps("ouverture")')); while (!(await ev('fini')) && Date.now() - t1 < 25000) await b.sleep(80); chk('titre bref', Date.now() - t1 < 16500, ((Date.now() - t1) / 1000).toFixed(1) + ' s');
  chk('les animations restent actives après l\'intro', await ev('anim()'), await ev('vieLente+" "+vieMoy.toFixed(0)'));
  const logs = b.logs.filter(l => !/favicon/.test(l)); chk('aucune erreur', !logs.length, logs.slice(0, 3).join(' | ')); console.log(ko ? ko + ' KO' : 'TOUT OK'); await b.close(); process.exit(ko ? 1 : 0);
})().catch(e => { console.log('ARRÊT', e.message); process.exit(1); });
