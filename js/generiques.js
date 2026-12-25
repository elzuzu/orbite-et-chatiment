'use strict';
/* Générique d'ouverture (calé sur les mesures du thème) et générique de fin (karaoké). Échap ou Start : passer. */
const OUV = [
  [.36, 'bg_vide', 'hero_front_0', 'GONTRAN LAGRANGE', 'dans son propre rôle, faute de mieux'],
  [3.46, 'bg_bar', 'npc_josiane_0', 'JOSIANE', 'trois yeux, zéro patience'],
  [6.51, 'bg_openspace', 'npc_enzo_0', 'ENZO', 'stagiaire (non rémunéré)'],
  [9.54, 'bg_toilettes', 'npc_pq_0', 'PQ-42', 'dans le rôle de la dignité'],
  [12.57, 'bg_quai', 'npc_dede_0', 'DÉDÉ', 'en pause depuis sept ans'],
  [15.6, 'bg_filetete', 'npc_kevin_0', 'KÉVIN', 'premier de la file, et fier de l\'être'],
  [18.64, 'bg_campmobil', 'npc_simone_0', 'SIMONE BULLE', 'et son quatre-quarts'],
  [21.7, 'bg_tvplateau', 'npc_avis_0', 'JEAN-MICHEL AVIS', 'expert en tout, spécialiste du reste'],
  [24.76, 'bg_schro', 'npc_schro_0', 'MADAME SCHRÖDINGER', 'présente et absente'],
  [27.94, 'bg_asshall', 'npc_micron_0', 'LE PRÉSIDENT MICRON', 'en même temps'],
  [31.06, 'bg_peage', null, 'ET L\'AUTOROUTE', 'dans le rôle du racket'],
  [33.76, null, null, 'Toute ressemblance avec l\'année 2026', 'est entièrement de sa faute.'],
  [38.2, 'title', null, '', ''],
];
const OUVFIN = 46.2;
/* horloge : la musique si elle joue ; sinon, le temps qui passe depuis la dernière valeur connue */
function horloge(nom) { let v = 0, n = performance.now(); return () => { const m = boTemps(nom), k = performance.now(); v = m != null ? m : document.hidden ? v : v + (k - n) / 1000; n = k; return v; }; }
function cadre(im, k, dx, dy) { const s = Math.max(W / im.width, H / im.height) * k, w = im.width * s, h = im.height * s; cx.drawImage(im, (W - w) / 2 + dx * (w - W) / 2, (H - h) / 2 + dy * (h - H) / 2, w, h); }
const rebond = t => { t = Math.min(1, Math.max(0, t)) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };
function passerTxt(t) { if (t < 2) return; cx.font = 'bold 24px ' + FONT; cx.textAlign = 'right'; cx.globalAlpha = .55; txt(G.pad ? 'Start : passer' : 'Échap : passer', W - 40, H - 34, '#fff3d6'); cx.globalAlpha = 1; }
function planOuverture(t) {
  let i = 0; while (i < OUV.length - 1 && t >= OUV[i + 1][0]) i++; const [t0, bg, pers, nom, role] = OUV[i], u = Math.max(0, t - t0), d = (OUV[i + 1] ? OUV[i + 1][0] : OUVFIN) - t0, s = i % 2 ? -1 : 1;
  cx.fillStyle = '#05030f'; cx.fillRect(0, 0, W, H);
  if (bg === 'title') { const im = decor(bg), k = 1 + .5 * Math.pow(1 - Math.min(1, u / .35), 3) + u * .004; if (im.ok) { const a = Math.max(0, .5 - u) * 26; cx.save(); cx.translate((Math.random() - .5) * a, (Math.random() - .5) * a); cadre(im, k, 0, 0); cx.restore(); } }
  else if (!bg) { cx.textAlign = 'center'; cx.font = 'italic 52px ' + FONT; txt(nom, W / 2, H / 2 - 30, '#fff3d6'); if (u > 1.7) { cx.font = 'bold 60px ' + FONT; txt(role, W / 2, H / 2 + 60, '#ffb347'); } }
  else {
    const im = decor(bg); if (im.ok) cadre(im, 1.12, s * (u / d * 1.6 - .8), .2); const g = cx.createLinearGradient(0, 0, W, 0), n = 'rgba(8,4,28,.88)', v = 'rgba(8,4,28,.12)'; g.addColorStop(s > 0 ? 1 : 0, n); g.addColorStop(s > 0 ? .3 : .7, v); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    const p = pers && img(pers); if (p && p.ok) { const h = 930, w = p.width * h / p.height, b = Math.abs(Math.sin(u / .7725 * Math.PI)) * 12, x = (s > 0 ? W * .27 : W * .73) - s * (1 - rebond(u / .45)) * 900; const e = pers.slice(0, -2); if (anim() && pantin(e, 0, e)) { const q = w / p.width; cx.drawImage(P2, 0, 0, p.width + PM * 2, p.height, x - w / 2 - PM * q, H + 60 - h - b, w + PM * 2 * q, h); } else cx.drawImage(p, x - w / 2, H + 60 - h - b, w, h); }
    const tx = (s > 0 ? W * .7 : W * .3) + s * (1 - rebond((u - .12) / .45)) * 1100; cx.textAlign = 'center'; let f = 104; cx.font = `bold ${f}px ` + FONT; while (cx.measureText(nom).width > 960 && f > 40) cx.font = `bold ${f -= 4}px ` + FONT; txt(nom, tx, H * .5, '#ffb347');
    if (u > .7) { cx.font = 'italic 46px ' + FONT; cx.globalAlpha = Math.min(1, (u - .7) * 4); txt(role, s > 0 ? W * .7 : W * .3, H * .5 + 76, '#fff3d6'); cx.globalAlpha = 1; }
  }
  if (u < .16 && i) { cx.fillStyle = `rgba(255,240,200,${.7 * (1 - u / .16)})`; cx.fillRect(0, 0, W, H); } passerTxt(t);
}
async function ouverture() {
  if (HEADLESS || G.fast) return; G.skip = false; await fade(1); UI.show(false); await loadAll(OUV.flatMap(o => [o[1], o[2]]).filter(Boolean)); if (G.skip) return finPlan();
  music('ouverture'); const t = horloge('ouverture'); G.plan = () => planOuverture(t()); await fade(0, 200); while (t() < OUVFIN && !G.skip) await wait(60); await finPlan();
}
async function finPlan() { G.skip = false; await fade(1, 500); G.plan = null; UI.show(true); }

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
Musique|Suno, sur une mélodie de la première IA|Aucune des trois n'a demandé de cachet
Bruitages et babillage|des mathématiques, en direct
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
