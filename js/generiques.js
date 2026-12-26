'use strict';
/* Récit d'ouverture (raconté, illustré), titre (calé sur le final du thème) et générique de fin (karaoké). Échap ou Start : passer. */
/* im : décor ; cam : zoom, x, y au début puis à la fin (-1 à gauche ou en haut, 1 à droite ou en bas) ; mus : musique à partir d'ici ; choc : secousse à l'arrivée du plan */
const RECIT = [
  { im: 'cs_barbe', mus: 'titre', cam: [1.42, -.75, -.7, 1.05, 0, 0], bulles: 1, t: `N: Il était une fois, sur la vieille Terre, un pirate que tout le monde appelait Barbe-Bulle.
N: Il n'attaquait pas les navires. Il leur proposait d'investir.` },
  { im: 'cs_tresor', cam: [1.06, 0, 0, 1.36, .15, -.35], t: `N: Avec l'argent des autres, il s'offrit un trésor : la Grosse Barrette. Une mémoire si vive qu'elle contient le monde entier.
N: Celui qui la possède peut tout réécrire. L'Histoire. La physique. Son CV.` },
  { im: 'cs_bulle', choc: 34, cam: [1.6, 0, -.1, 1.05, 0, 0], bulles: 1, t: `*wait 500
N: Puis la Bulle éclata. Barbe-Bulle aussi.
N: On retrouva son chapeau. Jamais la Barrette.` },
  { im: 'bg_serveurs', mus: 'espace', cam: [1.08, .5, 0, 1.3, 0, -.2], qui: 'BUL', t: `N: On raconte que son esprit erre encore dans le Cloud. Pour le libérer, il suffirait d'un clic.
*sfx laugh
*wait 700` },
  { im: 'bg_peage', cam: [1.3, .9, -.8, 1.05, -.4, .2], t: `N: Cinq cents ans passèrent. L'humanité conquit les étoiles, et y installa aussitôt un péage.
N: De l'ancien monde, il ne restait qu'une sauvegarde : un seul mois de décembre. On rebâtit tout d'après elle. Cela explique beaucoup de choses.` },
  { im: 'bg_guichet', cam: [1.12, -.6, 0, 1.22, .3, -.1], qui: 'CHA', t: `N: Même les pirates durent se mettre en règle. Pour exercer, il faut un vaisseau, un équipage, un casier judiciaire et le Cerfa correspondant.
CHA: Et une photo. Sans sourire.` },
  { im: 'cs_livreur', mus: 'station', cam: [1.4, -.8, -.1, 1.05, .1, 0], t: `N: Et puis il y a Gontran Lagrange. Livreur de sushis, quatorze abonnements, aucun plan.
*sfx zip
G: Hé ! C'est MA commande !
N: Enfin… livreur, il ne l'est plus.` },
  { im: 'cs_reve', cam: [1.05, 0, 0, 1.34, .15, -.35], t: `N: Sans travail, sans argent et sans diplôme, il lui restait deux carrières possibles : la politique, ou la piraterie.
G: Pirate. C'est plus honnête.` },
  { im: 'cs_clic', mus: 'forteresse', cam: [1.05, 0, 0, 1.75, .45, .55], eclair: 1, t: `N: Un vaisseau, un équipage, un trésor : c'était un bon plan. À un détail près.
N: De toute sa vie, Gontran n'a jamais lu les conditions d'utilisation.
G: « Tout accepter ». Voilà. …C'était quoi ?` },
  { t: `N: Trois jours plus tard…` },
];
/* le thème démarre près de sa fin : une phrase, puis le titre sur le coup d'orchestre */
const OUV = [[33.6, 'Toute ressemblance avec une année récente', 'est entièrement de sa faute.'], [38.2]], OUVFIN = 46.2;
/* horloge : la musique si elle joue ; sinon, le temps qui passe depuis la dernière valeur connue */
function horloge(nom, v = 0) { let n = performance.now(); return () => { const m = boTemps(nom), k = performance.now(); v = m != null ? m : document.hidden ? v : v + (k - n) / 1000; n = k; return v; }; }
function cadre(im, k, dx, dy) { const s = Math.max(W / im.width, H / im.height) * k, w = im.width * s, h = im.height * s; cx.drawImage(im, (W - w) / 2 + dx * (w - W) / 2, (H - h) / 2 + dy * (h - H) / 2, w, h); }
const rebond = t => { t = Math.min(1, Math.max(0, t)) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };
const TACTILE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
function passerTxt(t, y = H - 34) { if (t < 2) return; G.passY = y; cx.font = 'bold 24px ' + FONT; cx.textAlign = 'right'; cx.globalAlpha = .55; txt(G.pad ? 'Start : passer' : TACTILE ? 'Toucher ici : passer' : 'Échap : passer', W - 40, y, '#fff3d6'); cx.globalAlpha = 1; }
function planOuverture(t) {
  const fin = t >= OUV[1][0], u = Math.max(0, t - OUV[fin ? 1 : 0][0]); cx.fillStyle = '#05030f'; cx.fillRect(0, 0, W, H);
  if (fin) { const im = decor('title'), k = 1 + .5 * Math.pow(1 - Math.min(1, u / .35), 3) + u * .004; if (im.ok) { const a = Math.max(0, .5 - u) * 26; cx.save(); cx.translate((Math.random() - .5) * a, (Math.random() - .5) * a); cadre(im, k, 0, 0); cx.restore(); } if (u < .16) { cx.fillStyle = `rgba(255,240,200,${.7 * (1 - u / .16)})`; cx.fillRect(0, 0, W, H); } }
  else { cx.textAlign = 'center'; cx.font = 'italic 52px ' + FONT; txt(OUV[0][1], W / 2, H / 2 - 30, '#fff3d6'); if (u > 1.9) { cx.font = 'bold 60px ' + FONT; txt(OUV[0][2], W / 2, H / 2 + 60, '#ffb347'); } }
  passerTxt(u);
}
async function ouverture() {
  if (HEADLESS || G.fast) return; G.skip = false; await fade(1); UI.show(false); await loadAll(['title']); if (G.skip) return finPlan();
  music('ouverture'); const t = horloge('ouverture', OUV[0][0]); G.plan = () => planOuverture(t()); await fade(0, 200); while (t() < OUVFIN && !G.skip) await wait(60); await finPlan();
}
/* ---------- récit : plan courant, plan précédent (fondu), personnages posés devant le décor ---------- */
let REC = null;
const PRESENCES = {
  /* le décor s'éteint, et l'esprit apparaît en grand */
  BUL(u) {
    const v = lisse(1, 2.8, u); if (!v) return; const a = cx.globalAlpha, g = cx.createRadialGradient(W / 2, 480, 60, W / 2, 480, 1000); g.addColorStop(0, 'rgba(3,14,14,.95)'); g.addColorStop(.4, 'rgba(3,14,14,.86)'); g.addColorStop(1, 'rgba(3,14,14,.5)'); cx.globalAlpha = a * v; cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    halo(cx, W / 2, 470, 620, '60,255,150', a * v * (.3 + .07 * Math.sin(G.time * 2.1))); cx.save(); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = a * v * (.86 + .08 * Math.sin(G.time * 9) * Math.sin(G.time * 2.3)); drawFrame('npc_bulle', u > 5.2 ? talkFrame('BUL', 0, 3) : 0, W / 2 + Math.sin(G.time * .7) * 22, H + 520 + Math.sin(G.time * 1.1) * 16, 1480, false, { id: 'BUL', parle: u > 5.2 ? 1 : 0 }); cx.restore(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = a;
  },
  CHA(u) { const p = G.talk && G.talk.code === 'CHA'; drawFrame('npc_chantal', p ? talkFrame('CHA', G.talk.t0, 3) : 0, W * .75 + (1 - rebond((u - .5) / .5)) * 900, H + 330, 1180, false, { id: 'CHA', parle: p ? 1 : 0 }); },
};
function vuePlan(p, t0) {
  const u = G.time - t0; if (!p.im) { cx.fillStyle = '#05030f'; cx.fillRect(0, 0, W, H); return; }
  const im = decor(p.im), q = 1 - Math.exp(-u / 6), [a, b, c, d, e, f] = p.cam; if (im.ok) cadre(im, a + (d - a) * q, -b - (e - b) * q, -c - (f - c) * q); if (p.qui) PRESENCES[p.qui](u);
  if (p.bulles) for (let i = 0; i < 16; i++) { const v = (G.time * (.05 + i % 5 * .012) + i * .377) % 1, r = 8 + i % 4 * 9, x = (i * 397 % 1900) + Math.sin(G.time * .8 + i) * 34, y = H + 60 - v * (H + 160); cx.strokeStyle = `rgba(230,245,255,${.5 * Math.sin(v * Math.PI)})`; cx.lineWidth = 3; cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.stroke(); cx.beginPath(); cx.arc(x - r * .3, y - r * .3, r * .3, 3.4, 4.9); cx.stroke(); }
}
function planRecit() {
  cx.fillStyle = '#05030f'; cx.fillRect(0, 0, W, H); if (!REC) return; const u = G.time - REC.t0;
  cx.save(); if (G.shake > .3) { cx.translate((Math.random() - .5) * G.shake * 2, (Math.random() - .5) * G.shake * 2); G.shake *= .95; }
  if (REC.av && u < .9) { vuePlan(REC.av.p, REC.av.t0); cx.globalAlpha = REC.p.choc ? 1 : u / .9; } vuePlan(REC.p, REC.t0); cx.globalAlpha = 1; cx.restore();
  if (REC.p.choc && u < .5) { cx.fillStyle = `rgba(255,240,200,${1 - u / .5})`; cx.fillRect(0, 0, W, H); } if (REC.ec) { cx.fillStyle = `rgba(150,255,140,${Math.min(1, (G.time - REC.ec) / .22)})`; cx.fillRect(0, 0, W, H); }
  drawTalk(); passerTxt(G.time - REC.deb, 62);
}
async function recit() {
  if (HEADLESS || G.fast) { for (const p of RECIT) await D(p.t); return; }
  G.skip = false; music('titre'); await fade(1); UI.show(false); await loadAll([...RECIT.map(p => p.im).filter(Boolean), ...sheetNames('npc_bulle'), ...sheetNames('npc_chantal')]); filmCharge('npc_bulle'); filmCharge('npc_chantal'); const deb = G.time; REC = null; G.shake = 0; G.plan = planRecit;
  for (const [i, p] of RECIT.entries()) {
    if (G.skip) break; if (p.mus) music(p.mus); cineDebut(p.im); if (RECIT[i + 1]) cine(RECIT[i + 1].im); REC = { p, deb, t0: G.time, av: REC && { p: REC.p, t0: REC.t0 } }; if (p.choc) shake(p.choc); if (!i) await fade(0, 900); await wait(800); await D(p.t);
    if (p.eclair && !G.skip) { REC.ec = G.time; sfx('laugh'); await wait(500); } await wait(p.im ? 450 : 900);
  }
  await finPlan(); REC = null;
}
async function finPlan() { G.passY = 0; G.skip = false; await fade(1, 500); G.plan = null; vieReprise(); UI.show(true); }

const PAROLES = [
  [18.5, 21.3, 'J\'livrais des sushis dans l\'espace,'], [21.5, 23.7, 'Un drone est venu prendre ma place,'], [24.6, 27.3, 'Me v\'là pendu, tout seul dans l\'noir,'], [27.4, 29.8, 'Au bout d\'un câble, un vendredi soir !'],
  [30.6, 33.7, 'Oh hé ! Oh hé ! Orbite et Châtiment !'], [33.9, 36.5, 'Deux pour cent d\'batterie, personne au standard !'], [36.8, 39.7, 'Oh hé ! Oh hé ! Hissez le règlement !'], [39.7, 42.1, 'Pour être pirate, y a un formulaire en r\'tard !'],
  [43.1, 45.9, 'Il m\'faut un navire, un équipage,'], [45.9, 48.3, 'Un casier judiciaire et trois photos,'], [49.3, 52, 'Un justificatif d\'abordage,'], [52, 54.9, 'En double exemplaire, recto verso !'],
  [55.2, 58.3, 'Oh hé ! Oh hé ! Orbite et Châtiment !'], [58.5, 61.2, 'Deux pour cent d\'batterie, personne au standard !'], [61.4, 64.3, 'Oh hé ! Oh hé ! Hissez le règlement !'], [64.3, 66.7, 'Pour être pirate, y a un formulaire en r\'tard !'],
  [68.3, 70.3, 'Votre appel est important pour nous.', 1], [71.2, 77.6, 'Temps d\'attente estimé : trois cent douze ans.', 1],
  [80, 82.7, 'Un fantôme vert m\'a dit : « Mon garçon,'], [83.1, 85.9, 'La bulle éclate, la facture, non ! »'], [86.1, 88.8, 'J\'ai pas compris, j\'ai dit « d\'accord »,'], [89, 91.9, 'J\'ai signé en bas, et j\'ai eu tort !'],
  [92.2, 95.2, 'Oh hé ! Oh hé ! Orbite et Châtiment !'], [95.4, 98.1, 'Un mètre de câble et zéro plan !'], [98.3, 101.2, 'Oh hé ! Oh hé ! Hissez le règlement !'], [101.2, 105.5, 'On coule peut-être, mais on coule en chantant !'],
  [107.5, 111.7, 'Lagrange ! Comme le point !'],
];
/* un groupe par ligne : intitulé | lignes… */
const CREDITS = `Scénario, dialogues et code|une IA qui avait absolument raison
Décors et personnages|une autre IA, qui sait compter jusqu'à cinq doigts
Animation|Kling, payé à la seconde|Le héros marche mieux que son auteur
Musique|Suno, sur une mélodie de la première IA
Voix|cinquante-neuf comédiens qui n'existent pas|VoxCPM2 pour les inventer, OmniVoice pour les faire parler|Aucun n'a demandé de cachet
Bruitages|des mathématiques, en direct
Direction artistique, idée, prompt et patience|l'humain derrière l'écran
Avec|PQ-42, dans le rôle de la dignité|Enzo, stagiaire (non rémunéré)|Solène Éclipse, URSSAF|Simone Bulle, pour le gâteau|Le Ver Solitaire & Ver-Onique (jeunes mariés)
Chef de chantier de l'escalator|Dédé|Fin des travaux : bientôt|Début des travaux : bientôt aussi
Cascades|le livreur|la doublure du livreur (le livreur)
Conseil juridique|Maître Plagiat-Pouget|« Aucun singe n'apparaît dans ce jeu »
Conseiller en faits|poste non pourvu
Conseiller en opinions|Jean-Michel Avis|Jean-Michel Avis|Jean-Michel Avis
Traduction du français administratif|abandonnée au troisième formulaire
Câble de recharge|un mètre|Le fabricant recommande deux mètres|Le fabricant ne les fournit pas
Gestion de la file d'attente|Kévin|Il ne gère rien. Il est premier.
Voyance|Madame Schrödinger|Elle avait prévu cette ligne|Ou pas
Coiffures|vent solaire
Régime alimentaire de l'équipe|sandwich triangle|Le triangle est en supplément
Bilan carbone|neutre, après achat d'un arbre|L'arbre a été livré en avion
Aucun ministre n'a été blessé pendant le tournage|Trois ont été renversés
Barrettes de RAM consommées|nous préférons ne pas en parler
Cookies|refusés|refusés|« continuer sans accepter », en gris clair, tout en bas
Remerciements|les conducteurs de la ligne 13|le service client, pour la musique|vous, d'être resté jusque-là
Merci d'avoir joué|Votre appel était important pour nous`.split('\n').map(l => l.split('|'));
async function generique() {
  if (HEADLESS || G.fast) { G.onCredits && G.onCredits(); return; }
  await fade(1); UI.show(false); G.skip = false; await loadAll(['cs_beach']);
  const L = [[0, 'ORBITE & CHÂTIMENT', 2], [80, 'Une aventure de Gontran Lagrange', 0]]; let y = 230; for (const [t, ...n] of CREDITS) { L.push([y, t, 0]); y += 58; for (const l of n) { L.push([y, l, 1]); y += 62; } y += 62; }
  music('generique'); const t = horloge('generique'), FIN = 137, bas = H - 190, v = (y + 60) / (FIN - 14);
  G.plan = () => {
    const s = t(); cx.fillStyle = '#05030f'; cx.fillRect(0, 0, W, H); const im = decor('cs_beach'); if (im.ok) { cx.globalAlpha = .3; cadre(im, 1.06, Math.sin(s / 20) * .8, 0); cx.globalAlpha = 1; }
    cx.textAlign = 'center'; for (const [ly, l, k] of L) { const yy = bas - 40 + ly - s * v; if (yy < -60 || yy > bas) continue; cx.globalAlpha = Math.min(1, (bas - yy) / 90, Math.max(0, (yy + 40) / 90)); cx.font = (k === 2 ? 'bold 88px ' : k ? 'bold 44px ' : 'italic 33px ') + FONT; txt(l, W / 2, yy, k === 2 ? '#ffb347' : k ? '#fff3d6' : '#9fd6ff'); } cx.globalAlpha = 1;
    const p = PAROLES.find(q => s >= q[0] - .7 && s < q[1] + .5); if (p) {
      cx.fillStyle = 'rgba(5,3,20,.72)'; cx.fillRect(0, H - 150, W, 150); cx.font = (p[3] ? 'italic ' : 'bold ') + '50px ' + FONT; const w = cx.measureText(p[2]).width, x = W / 2 - w / 2, k = Math.max(0, Math.min(1, (s - p[0]) / (p[1] - p[0]))); txt(p[2], W / 2, H - 60, '#fff3d6');
      cx.save(); cx.beginPath(); cx.rect(x, H - 130, w * k, 110); cx.clip(); txt(p[2], W / 2, H - 60, p[3] ? '#9fd6ff' : '#ffb347'); cx.restore(); if (!p[3]) { cx.fillStyle = '#ff5fa8'; cx.beginPath(); cx.arc(x + w * k, H - 122 - Math.abs(Math.sin((s - 18.5) / .3846 * Math.PI)) * 22, 11, 0, 7); cx.fill(); }
    } passerTxt(s);
  };
  await fade(0); while (t() < FIN && !G.skip) await wait(60); await finPlan();
}
