'use strict';
/* ================= ÉTAT DES DÉCORS =================
   Un objet pris disparaît, une porte s'ouvre quand on passe, une télé diffuse. Chaque état est un morceau de décor redessiné
   (assets/et_<nom>.webp, position dans ETIM), posé sur l'image fixe comme sur la vidéo. */
/* états durables : nom → condition */
const ETATS = {
  app_eponge: () => F.eponge, app_telec: () => F.telec, app_photo: () => F.photo,
  wc_portillon: () => F.wcpaye, bar_ardoise: () => F.ardoise, bar_tract: () => F.tract, bar_flechettes: () => F.flechettes, bar_cles: () => G.room.id === 'bar5' && !F.jos5,
  gui_rapport: () => F.rapport, gui_ticket: () => has('ticket'), gal_couronne: () => F.courPrise || F.casier,
  pea_curlos: () => F.curlos, pea_trappe: () => F.curlos, pea_libre: () => F.peageOk,
  log_rouge: () => F.rouge, log_costume: () => F.costume, reg_baie: () => F.sabot, reg_neige: () => F.sabot, ass_corde: () => F.costumeOk, ass_mega: () => F.mega, bur_feuille: () => has('feuille') || F.cv, hem_bouton: () => F.pmPresse || F.pmfini, buv_echarpe: () => F.echarpe,
  vil_livre: () => F.livre, vil_prio: () => F.prio, cam_galette: () => F.galette, cam_peluche: () => F.peluche, pis_tuyau: () => F.tuyau, pis_enceinte: () => F.enceinte,
  ope_postit: () => has('postit') || F.synPartie, ope_reunion: () => F.synPartie, ope_vert: () => F.kombuOk, ope_rh: () => F.certif, ser_levier: () => F.barbeFree, ser_froid: () => F.froid, ser_vanne: () => F.froid, ser_plaque: () => F.numcli,
  tro_projo: () => F.projo, tro_tablette: () => F.coordsOk, tro_levier: () => F.levierT || F.acte3fin,
  cel_porte: () => F.cellOk, ope_asc: () => F.barbeFree,
  lor_cube: () => has('cube'), lov_etiq: () => F.etiq, lov_tag: () => F.motB, lov_avis: () => F.motP, lot_porte: () => F.captchaOk, lot_jeton: () => F.captchaOn, cou_porte: () => F.porteOk,
};
/* portes : lieu → { sortie : état } ; ouvertes le temps de passer, à l'aller comme à l'arrivée */
const PORTES = {
  appart: { sortie: 'app_porte' }, quai: { tourniquet: 'quai_tourniquet', toil: 'quai_wc', train: 'quai_train' }, quai5: {}, toilettes: { sortie: 'wc_porte' }, hall: { voyante: 'hall_voyante', garage: 'hall_garage' },
  bar: { porte: 'bar_porte' }, bar5: { sortie: 'bar_porte' }, guichet: { sortie: 'gui_porte' }, guichet5: { sortie: 'gui_porte' }, garage: { sortie: 'gar_porte' }, schro: { rideau: 'sch_rideau' }, cockpit: { porte: 'coc_porte' },
  tvloge: { porte: 'log_porte', sas: 'log_sas' }, tvplateau: { porte: 'pla_porte' }, tvregie: { porte: 'reg_porte' }, asshall: { hemi: 'ass_hemi', doree: 'ass_doree', buv: 'ass_buvette' }, assbureau: { porte: 'bur_porte' }, asshemi: { porte: 'hem_porte' }, assbuvette: { porte: 'buv_porte' },
  campaccueil: { mobil: 'cam_porte' }, campmobil: { porte: 'mob_porte' }, cellule: { porte: 'cel_porte' }, openspace: { froid: 'ope_froid', asc: 'ope_asc' }, serveurs: { porte: 'ser_porte' }, trone: { asc: 'tro_asc' },
};
/* gestes : lieu → { objet : [état, actions…] } ; visible tant que l'action dure */
const GESTES = {
  appart: { frigo: ['app_frigo', 'open', 'look'] }, quai: { distrib: ['quai_alerte', 'push', 'use'] }, toilettes: { cabines: ['wc_cabine', 'use'] },
  cockpit: { frigo: ['coc_frigo', 'open'] }, cellule: { frigo: ['cel_frigo', 'use', 'take', 'look'] },
};
const PAR_BG = {}; if (typeof ETIM !== 'undefined') for (const k in ETIM) (PAR_BG[ETIM[k][0]] ||= []).push(k);
/* ceux qui recouvrent les autres passent après */
for (const b in PAR_BG) PAR_BG[b].sort((a, c) => ORDRE(a) - ORDRE(c)); function ORDRE(k) { return { ser_plaque: 2, ass_corde: 1 }[k] || 0; }
const etatsImgs = r => (PAR_BG[r.bg] || []).map(k => 'et_' + k).concat(TELES[r.id] ? ['et_tele'] : [], (PAR_BG[r.bg] || []).includes('quai_train') ? ['et_navette'] : []);
let ouverts = {}, opac = {}, etLieu = '', barriere = -9, peageAvant = null;
const ouvre = (k, s) => { if (k) ouverts[k] = Math.max(ouverts[k] || 0, G.time + s); };
const etatActif = k => (ouverts[k] || 0) > G.time || !!(ETATS[k] && ETATS[k]());
/* avant de quitter un lieu par une porte : on la voit s'ouvrir */
async function porteOuvre(t) { const k = (PORTES[G.room.id] || {})[t.id]; if (!k || HEADLESS || G.fast) return; ouvre(k, 30); if (!G.skip) await (k === 'quai_train' ? waitSkippable(navDuree(navVues + 1) * 1000 + 350) : wait(420)); }
/* en arrivant : la porte par laquelle on entre se referme derrière nous */
const ENTREES = { quai: { musee: 'train' }, campaccueil: { campdune: '' } };   // quand la porte la plus proche n'est pas la bonne
function porteEntree(r, de) {
  ouverts = {}; const P = PORTES[r.id] || {}, h = G.hero; const su = (ENTREES[r.id] || {})[de]; let best = P[su], bd = Object.keys(P).length > 1 ? 60 : 300;
  if (su === undefined) for (const id in P) { const t = r.hs[id]; if (!t) continue; const at = targetAt(t), d = Math.hypot(h.x - at[0], (h.y - at[1]) * 1.6); if (d < bd) { bd = d; best = P[id]; } }
  if (best) ouvre(best, best === 'quai_train' ? 1.8 : 1.1);
}
/* une action sur un objet à deux états : renvoie de quoi le refermer */
function geste(t, v) { const g = (GESTES[G.room.id] || {})[t.id]; if (v !== 'look') agite(t); if (!g || !g.slice(1).includes(v)) return null; ouvre(g[0], 60); return () => { ouverts[g[0]] = G.time + .35; }; }
const AGITE = {}, agite = t => { AGITE[G.room.id + '.' + t.id] = G.time; };
function morceau(k, filtre) { const n = 'et_' + k, i = img(n); if (!i.ok || !filtre) return i; const c = i.teint ||= {}; if (!c[filtre]) { const t = c[filtre] = toile(i.width, i.height); t.x.filter = filtre; t.x.drawImage(i, 0, 0); t.x.filter = 'none'; } return c[filtre]; }
/* appelé une fois par image, avant le dessin */
function etatsAvance(dt) {
  const r = G.room, neuf = etLieu !== r.id; etLieu = r.id; if (neuf) opac = {};
  for (const k of PAR_BG[r.bg] || []) { const v = etatActif(k) ? 1 : 0, av = opac[k] || 0, tr = k === 'quai_train'; opac[k] = neuf ? v : Math.max(0, Math.min(1, av + (v ? dt : -dt) / (tr ? navDuree() : .16))); if (tr && !neuf && opac[k] !== av) navetteBruit(av, opac[k]); }
  if (r.bg === 'bg_peage') { if (F.peageOk && peageAvant === false && !neuf) barriere = G.time; peageAvant = !!F.peageOk; } for (const t of TELES[r.id] || []) telePeint(t);
}
function morceaux(c) {
  const r = G.room; for (const k of PAR_BG[r.bg] || []) { const a = opac[k]; if (!a) continue; const i = morceau(k, r.filter), e = ETIM[k]; if (i.ok === false || !i.width || (i.ok === undefined && !i.x)) continue; 
    if (k === 'quai_train') { navette(c, i, e, a); continue; }
    c.globalAlpha = a; c.drawImage(i, e[1], e[2], e[3], e[4]); }
  c.globalAlpha = 1;
}
/* La navette : une prise vidéo (arrivée du fond de l'espace, freinage, porte qui coulisse), détourée par art/tools/film_navette.py.
   r : place de la planche dans le lieu ; cases w x h sur cols colonnes ; T : instant de chaque image dans la prise (24 par seconde) ;
   P : les deux phares (x, y, x, y) et la longueur visible du train. Au départ, la prise se joue à l'envers. */
const NAVETTE = { r: [1622, 502, 298, 250], w: 328, h: 275, cols: 8, fin: 96, porte: 77, T: [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 64, 68, 72, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96],
  P: [[1684,595,1696,595,46],[1688,597,1702,597,52],[1692,599,1708,599,56],[1697,601,1714,601,62],[1701,604,1720,603,68],[1706,606,1727,606,74],[1711,609,1733,608,80],[1716,612,1740,611,87],[1722,615,1748,614,94],[1728,617,1755,616,101],[1734,620,1763,619,108],[1739,624,1771,622,116],[1746,627,1779,625,124],[1752,630,1788,629,130],[1758,633,1796,632,139],[1764,637,1805,635,147],[1771,640,1814,639,155],[1778,643,1823,642,164],[1785,647,1832,646,172],[1791,651,1841,649,183],[1798,654,1851,653,192],[1804,658,1859,657,201],[1810,661,1867,660,208],[1815,664,1874,662,214],[1820,666,1880,665,219],[1823,668,1884,667,224],[1826,670,1888,669,227],[1828,672,1890,670,230],[1828,673,1891,672,230],[1828,673,1892,672,230],[1827,670,1890,669,229],[1827,668,1889,666,230],[1827,668,1889,666,229],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,668,230],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,667,230],[1827,669,1890,667,230]] };
let navVues = 0; const navDuree = (n = navVues) => n > 1 ? 1.9 : 2.9;
/* a va de 0 (loin) à 1 (à quai, porte ouverte) */
function navette(c, i, e, a) {
  const N = NAVETTE, im = img('et_navette'); if (!im.ok) return navetteFixe(c, i, e, a);
  const t = a * N.fin; let n = 0; while (n < N.T.length - 1 && N.T[n + 1] <= t + .01) n++;
  const P = N.P[n], lum = Math.min(1, a * 14), z = P[4] / 230;
  c.globalAlpha = lum; c.drawImage(im, n % N.cols * N.w, Math.floor(n / N.cols) * N.h, N.w, N.h, ...N.r);
  for (let k = 0; k < 4; k += 2) halo(c, P[k], P[k + 1], 62 * z + 5, '255,225,150', .34 * lum);
  if (t > N.porte) halo(c, 1712, 676, 70, '255,180,90', .32 * Math.min(1, (t - N.porte) / 14));
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
/* bruits de la navette, quand elle passe les moments clés */
function navetteBruit(av, ap) {
  const p = NAVETTE.porte / NAVETTE.fin; if (!av && ap) { navVues++; sfx('train'); } else if (av < p && ap >= p) sfx('door'); else if (av === 1 && ap < 1) sfx('door'); else if (av > p && ap <= p && ap < av) sfx('train');
}
/* secours si la planche manque : l'image à l'arrêt, qui grandit le long des rails (point de fuite 1648,577), derrière le garde-corps et le bord du quai */
function navetteFixe(c, i, e, a) {
  const z = 1 / (1 + 9 * (1 - a) * (1 - a)), X = 1648, Y = 577, lx = (x, y) => [X + (x - X) * z, Y + (y - Y) * z];
  c.save(); c.beginPath(); c.moveTo(1600, 380); c.lineTo(1920, 380); c.lineTo(1920, 846); c.lineTo(1695, 623); c.lineTo(1684, 612); c.lineTo(1684, 585); c.lineTo(1600, 585); c.clip();
  c.globalAlpha = Math.min(1, a * 6); c.drawImage(i, ...lx(e[1], e[2]), e[3] * z, e[4] * z); c.restore();
}
function etatsDessine(c) {
  const r = G.room; morceaux(c); if (TELES[r.id]) for (const t of TELES[r.id]) telePose(c, t); if (r.id === 'guichet5') numero(c);
  const L = REACT[r.id]; if (L) for (const id in L) { const n = G.time - (AGITE[r.id + '.' + id] ?? -99); if (n >= 0 && n < L[id][0]) { c.save(); L[id][1](c, n, n / L[id][0]); c.restore(); c.globalAlpha = 1; } }
}
/* bras rouge et blanc qui pivote autour du poteau ; dessiné devant Mireille */
const etatsDevant = ent => { if (G.room.bg === 'bg_peage' && F.peageOk) ent.push([600, () => brasLeve(cx, Math.min(1, Math.max(0, (G.time - barriere) / 1.1)))]); };
function brasLeve(c, u) {
  u = u < .85 ? 1 - Math.pow(1 - u / .85, 2.2) : 1 + .03 * Math.sin((u - .85) * 42) * (1 - u) / .15; const a = -u * 1.16, L = 232 - 50 * u;
  c.save(); c.translate(1022, 607); c.rotate(a); c.lineWidth = 4; c.strokeStyle = '#1d1622'; c.beginPath(); c.rect(-6, -8, L, 16); c.fillStyle = '#d9d2c5'; c.fill(); c.save(); c.clip(); c.fillStyle = '#b3473c'; for (let x = 0; x < L; x += 36) { c.beginPath(); c.moveTo(x, 9); c.lineTo(x + 9, -9); c.lineTo(x + 27, -9); c.lineTo(x + 18, 9); c.fill(); } c.restore(); c.beginPath(); c.rect(-6, -8, L, 16); c.stroke(); c.restore();
}

/* ================= TÉLÉS ================= */
/* écran : coins haut gauche, haut droit, bas gauche ; ch : chaîne en cours (0 éteinte, 1 info, 2 feuilleton, 3 mire, 4 info une heure plus tard) */
const TELES = {
  appart: [{ p: [1383, 268, 1489, 257, 1383, 377], ch: () => F.tele || 0 }], bar: [{ p: [174, 119, 273, 149, 151, 235], ch: () => F.tvon ? 2 : 1 }], bar5: [{ p: [174, 119, 273, 149, 151, 235], ch: () => 3 }],
};
const BANDEAU = 'ALERTE INFO  ·  IL SE PASSE PEUT-ÊTRE QUELQUE CHOSE  ·  NOS EXPERTS N\'EN SAVENT RIEN, ILS SONT EN PLATEAU  ·  '; let teleC, teleCh = {}, teleT = {};
function telePeint(t) {
  const ch = t.ch(), k = G.room.id; t.on = 0; if (teleCh[k] !== ch) { if (teleCh[k] !== undefined) teleT[k] = G.time; teleCh[k] = ch; } const n = G.time - (teleT[k] ?? -9); if (!ch && n > .3) return; t.on = 1;
  const S = 160; if (!teleC) teleC = toile(S, S); const x = teleC.x, im = img('et_tele'); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.fillStyle = '#0a0d14'; x.fillRect(0, 0, S, S);
  if (!ch) { x.fillStyle = '#dff'; const h = 60 * Math.max(0, 1 - n / .12), w = S * Math.max(0, 1 - Math.max(0, n - .12) / .18); x.fillRect((S - w) / 2, S / 2 - h, w, h * 2 + 2); }
  else if (ch === 3) { ['#e8e4da', '#d9c02f', '#3fb6c4', '#4ea552', '#b8479f', '#c2433b', '#2f4aa8'].forEach((q, i) => { x.fillStyle = q; x.fillRect(i * S / 7, 0, S / 7 + 1, S * .72); }); for (let i = 0; i < 6; i++) { const g = i * 48; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(i * S / 6, S * .72, S / 6 + 1, S * .28); } }
  else if (im.ok) {
    /* un plan toutes les cinq secondes, avec un lent mouvement de caméra */
    const u = G.time / 5, i = Math.floor(u) % 3, v = u % 1, z = 1.04 + .09 * v, w = 320 / z, ox = (320 - w) * (i % 2 ? v : 1 - v), oy = (320 - w) * .4; x.drawImage(im, i * 320 + ox, (ch === 2 ? 320 : 0) + oy, w, w, 0, 0, S, S);
    if (ch !== 2) { x.fillStyle = '#b3122a'; x.fillRect(0, S - 34, S, 20); x.fillStyle = '#fff'; x.fillRect(0, S - 14, S, 14); x.font = 'bold 15px sans-serif'; x.textAlign = 'left'; x.fillText('ALERTE INFO', 8, S - 19); x.font = 'bold 11px sans-serif'; x.fillStyle = '#16121f'; const l = x.measureText(BANDEAU).width, d = G.time * 34 % l; x.fillText(BANDEAU, -d, S - 4); x.fillText(BANDEAU, l - d, S - 4); }
  }
  if (ch) { if (n < .35) { for (let i = 0; i < 260; i++) { const g = Math.random() * 255 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(Math.random() * S, Math.random() * S, 9, 3); } } x.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < S; y += 4) x.fillRect(0, y, S, 1.6); x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, (G.time * 46) % (S + 40) - 40, S, 26); }
}
function telePose(c, t) {
  if (!t.on) return; const S = 160, ch = t.ch();
  /* posé sur l'écran bombé, avec le reflet de la vitre */
  const [ax, ay, bx, by, dx, dy] = t.p, B = 9; c.save(); c.transform((bx - ax) / S, (by - ay) / S, (dx - ax) / S, (dy - ay) / S, ax, ay); c.beginPath(); c.moveTo(B, 3); c.quadraticCurveTo(S / 2, -5, S - B, 3); c.quadraticCurveTo(S + 1, 4, S - 2, B); c.quadraticCurveTo(S + 5, S / 2, S - 2, S - B); c.quadraticCurveTo(S, S - 2, S - B, S - 3); c.quadraticCurveTo(S / 2, S + 5, B, S - 3); c.quadraticCurveTo(0, S - 2, 2, S - B); c.quadraticCurveTo(-5, S / 2, 2, B); c.quadraticCurveTo(0, 4, B, 3); c.clip(); c.globalAlpha = .94; c.drawImage(teleC, -5, -5, S + 10, S + 10);
  c.globalAlpha = .16; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(S * .22, S * .2, 26, 11, -.7, 0, 7); c.fill(); c.restore(); c.globalAlpha = 1;
  if (ch) { const col = ch === 2 ? '255,150,200' : ch === 3 ? '200,220,210' : '120,150,255'; halo(c, (bx + dx) / 2, (by + dy) / 2, 210, col, .13 + .04 * Math.sin(G.time * 9) * Math.sin(G.time * 5.3)); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
}
/* le compteur du guichet a avancé : 0067 */
function numero(c) { c.fillStyle = '#5c2a25'; c.fillRect(1008, 249, 32, 45); c.strokeStyle = '#ff6f5a'; c.lineWidth = 5.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(1017, 254); c.lineTo(1033, 252.5); c.lineTo(1031.5, 270); c.moveTo(1031, 274); c.lineTo(1029.5, 290); c.stroke(); }
/* ================= RÉACTIONS =================
   lieu → { objet : [durée, dessin(c, secondes, avancement)] } : ce que fait la machine quand on s'en sert */
const secoue = (x, y, w, h, a = 4) => (c, n, u) => { const b = decor(G.room.bg, G.room.filter), q = b.ok, k = a * (1 - u); if (!q) return; c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(Math.sin(n * 61) * k, Math.sin(n * 47) * k * .4); c.drawImage(b, 0, 0, roomW(), H); morceaux(c); };
const eclat = (x, y, r, col, a = .7, f = 0) => (c, n, u) => halo(c, x, y, r, col, a * (1 - u) * (f ? .5 + .5 * Math.sin(n * f) : 1));
const ensemble = (...L) => (c, n, u) => { for (const f of L) { c.save(); f(c, n, u); c.restore(); } };
const goutte = (x, y0, y1, t0) => (c, n) => { const v = (n - t0) / .45; if (v < 0 || v > 1.5) return; c.fillStyle = 'rgba(190,235,245,.9)'; if (v < 1) { c.beginPath(); c.ellipse(x, y0 + (y1 - y0) * v * v, 3, 5, 0, 0, 7); c.fill(); } else { c.strokeStyle = `rgba(190,235,245,${1.5 - v})`; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y1, 4 + (v - 1) * 24, 2 + (v - 1) * 6, 0, 0, 7); c.stroke(); } };
/* un rayon vert balaie l'écran, puis le verdict clignote */
const scan = (c, n) => { const y = 598 + 48 * (.5 - .5 * Math.cos(n * 5)); if (n < 2.4) { c.fillStyle = 'rgba(120,255,150,.28)'; c.fillRect(1134, 598, 44, y - 598); c.fillStyle = '#9dffb0'; c.fillRect(1132, y, 48, 3); halo(c, 1156, y, 60, '120,255,150', .5); } else halo(c, 1156, 622, 90, '120,255,150', .45 + .35 * Math.sin(n * 14)); };
const REACT = {
  appart: { evier: [2.2, (c, n, u) => { c.strokeStyle = `rgba(190,230,240,${.75 * Math.min(1, (1 - u) * 5)})`; c.lineWidth = 4 + Math.sin(n * 30); c.beginPath(); c.moveTo(908, 570); c.lineTo(908, 617); c.stroke(); }] },
  quai: { distrib: [.7, secoue(1020, 390, 240, 420, 5)] }, peage: { distrib: [.7, secoue(165, 460, 150, 250, 5)] },
  toilettes: { lavabos: [2.6, ensemble(goutte(912, 577, 601, .1), goutte(912, 577, 601, .8), goutte(912, 577, 601, 1.7))], seche: [2.6, ensemble(secoue(1140, 400, 112, 150, 2), (c, n, u) => { c.lineWidth = 3; for (let i = 0; i < 7; i++) { const v = (n * 1.6 + i / 7) % 1, x = 1160 + i * 6; c.strokeStyle = `rgba(225,245,245,${.55 * Math.sin(v * 3.14) * Math.min(1, (1 - u) * 4)})`; c.beginPath(); c.moveTo(x + Math.sin(v * 9 + i) * 5, 545 + v * 90); c.lineTo(x + Math.sin(v * 9 + i + .6) * 7, 562 + v * 95); c.stroke(); } })] },
  hall: { borne: [4, scan], brasero: [3, eclat(637, 655, 260, '255,150,50', .9, 17)] }, hall5: { borne: [4, scan] },
  guichet: { borne: [4.5, (c, n) => { c.fillStyle = 'rgba(60,8,12,.88)'; c.fillRect(1508, 507, 76, 59); if (n % .7 < .5) { c.fillStyle = '#ff8a78'; c.font = 'bold 15px monospace'; c.textAlign = 'center'; c.fillText('ERREUR', 1546, 532); c.font = 'bold 20px monospace'; c.fillText('49.3', 1546, 553); } halo(c, 1546, 536, 120, '255,90,80', .3); }] },
  schro: { carton: [1.6, ensemble(secoue(1340, 500, 235, 190, 5), eclat(1455, 590, 170, '120,255,140', .6, 12))] },
  cockpit: { bouton: [1.4, eclat(1860, 560, 170, '255,60,50', .9, 20)], carte: [2.5, eclat(465, 470, 230, '110,220,255', .6, 7)], cafe: [1.8, secoue(1365, 440, 110, 120, 2)] },
  asshemi: { bouton: [1.8, eclat(1540, 740, 260, '255,60,50', .8, 18)] }, tvregie: { console: [1.8, eclat(790, 640, 420, '120,200,255', .5, 14)] },
  campaccueil: { pinces: [1.2, secoue(1200, 490, 180, 300, 3)] }, cellule: { baby: [.9, secoue(165, 610, 410, 300, 4)], badge: [1.4, (c, n, u) => halo(c, 1080, 530, 90, F.cellOk ? '120,255,140' : '255,70,60', .9 * (1 - u))] },
  openspace: { impr: [1.6, secoue(80, 590, 280, 340, 3)] }, serveurs: { horloge: [2, eclat(235, 330, 260, '255,210,120', .6, 9)] }, prompt: { stele: [2.4, eclat(965, 420, 420, '150,220,255', .6, 5)] },
};
if (typeof globalThis !== 'undefined') Object.assign(globalThis, { ETATS, PORTES, GESTES, TELES, REACT });
