'use strict';
/* ============ LE CARNET : liste de choses à faire, cartes à collectionner, album, version longue, mode Tranquille ============ */
const vu = r => !!G.s.seen['room:' + r];
const enActe = n => G.s.act === n;

/* ---------- Liste de choses à faire : [acte, texte, visible si, fait si, niveau] ---------- */
const LISTE = [
  [0, 'Ne pas mourir dans l\'espace', () => 1, () => F.prolog], [0, 'Appeler quelqu\'un avant la fin de la batterie', () => 1, () => F.prolog, 1],
  [1, 'Devenir PIRATE DE L\'ESPACE (souligné trois fois)', () => 1, () => G.s.act > 1], [1, 'Demander au Guichet Unique comment on fait', () => 1, () => F.cerfa, 1],
  [1, 'Fournir une photo où je ne souris pas', () => F.cerfa, () => F.p_photo, 1], [1, 'Fournir un casier judiciaire NON vierge', () => F.cerfa, () => F.p_casier, 1], [1, 'Trouver un délit qui a de la classe', () => F.cerfa && !F.p_casier, () => has('casier'), 2],
  [1, 'Fournir la carte grise d\'un vaisseau', () => F.cerfa, () => F.p_carte, 1], [1, 'Obtenir l\'épave de Thib, sans argent', () => vu('garage') && !F.p_carte, () => F.vaisseau, 2],
  [1, 'Recruter deux personnes qui n\'ont rien de mieux à faire', () => F.cerfa, () => F.pq && F.enzo, 1], [1, 'Quelqu\'un aux toilettes a l\'air de s\'ennuyer', () => vu('toilettes'), () => F.pq, 2], [1, 'Enzo, si je l\'aide à se connecter', () => vu('hall'), () => F.enzo, 2],
  [1, 'Faire disparaître ma dette chez Josiane', () => vu('bar'), () => F.ardoise, 1], [1, 'Finaliser le dossier sur la borne en ligne', () => F.tampon1, () => G.s.act > 1, 1],
  [2, 'Trouver la Grosse Barrette avant Barbe-Bulle', () => 1, () => G.s.act > 2], [2, 'Franchir le péage de la Voie Lactée', () => 1, () => F.peageOk, 1], [2, 'Réunir les quatre quarts du QR code', () => 1, () => (F.nq || 0) >= 4, 1],
  [2, 'BFMétéorite : le quart de Jean-Michel Avis', () => F.peageOk, () => F.avis, 2], [2, 'L\'Assemblée : le quart caché dans le budget', () => F.peageOk, () => F.pmfini, 2], [2, 'La File d\'Attente : le quart de Kévin', () => F.peageOk, () => F.kevin, 2], [2, 'Le camping : le quart de Maman Bulle', () => F.peageOk, () => F.trophOuvert, 2],
  [2, 'Avoir l\'air d\'un expert à la télé', () => vu('tvplateau'), () => F.expert, 1], [2, 'Devenir insupportable en débat', () => F.expert, () => F.pretAvis, 1], [2, 'Comprendre comment Avis fait pour gagner', () => F.oreillette, () => F.avis, 1], [2, 'Me faire recevoir par le Président', () => vu('asshall'), () => F.pm, 1], [2, 'Doubler tout le monde dans la File', () => vu('filefin'), () => F.prio, 1], [2, 'Trouver l\'âme sœur d\'un ver géant', () => vu('campdune'), () => F.verOk, 1],
  [2, 'Recoller les quarts et scanner le tout', () => (F.nq || 0) >= 4, () => G.s.act > 2, 1],
  [3, 'M\'évader du séminaire', () => 1, () => F.acte3fin], [3, 'Sortir de la Cellule Fun', () => 1, () => F.cellOk, 1], [3, 'Résilier l\'abonnement Pro de Barbe-Bulle', () => F.cellOk, () => F.resil, 1], [3, 'Une lettre signée', () => F.cellOk && !F.resil, () => has('lettre') || F.dossierFait, 2], [3, 'Un motif légitime', () => F.cellOk && !F.resil, () => F.certif, 2], [3, 'Un numéro client', () => F.cellOk && !F.resil, () => F.numcli, 2],
  [3, 'Attendre vingt-neuf jours (ou pas)', () => F.resil, () => F.barbeFree, 1], [3, 'Voler les coordonnées de la Barrette', () => F.barbeFree, () => F.coordsOk, 1], [3, 'Mettre Barbe-Bulle dehors', () => F.barbeFree, () => F.acte3fin, 1], [3, 'Survivre dans le vide. Encore.', () => F.acte3fin, () => G.s.act > 3],
  [4, 'Atteindre le PROMPT, au bout de Lorem Ipsum', () => 1, () => G.s.act > 4], [4, 'Me faire comprendre du chef du village', () => vu('loremvillage'), () => F.chef, 1], [4, 'Traverser le gouffre', () => vu('loremjungle'), () => F.pontOk, 1], [4, 'Gagner la confiance du petit poilu', () => F.pontOk, () => F.jetonC, 1], [4, 'Prouver que je suis humain', () => vu('loremtemple'), () => F.captchaOk, 1], [4, 'Convaincre Jean-Claude d\'ouvrir la porte', () => vu('coulisses'), () => F.porteOk, 1], [4, 'Lire le PROMPT', () => F.porteOk, () => G.s.act > 4, 1],
  [5, 'Réécrire l\'univers. En moins gentil.', () => 1, () => F.ultFini], [5, 'Rendre Dédé à lui-même', () => 1, () => F.dede5, 1], [5, 'Retrouver la vraie Josiane (et la clé API)', () => vu('hall5'), () => F.jos5, 1], [5, 'Retrouver la vraie madame Pulsar', () => vu('hall5'), () => F.cha5, 1], [5, 'Écrire un prompt plus fort que lui', () => vu('hall5'), () => has('prompt1') || has('prompt2') || F.ultFini, 1], [5, 'Le faire adopter sans vote', () => has('prompt1') || has('prompt2') || F.ultFini, () => has('prompt2') || F.ultFini, 1], [5, 'L\'envoyer à l\'univers', () => vu('hall5'), () => F.ultFini, 1],
];
const listeActe = a => LISTE.filter(l => l[0] === a && (l[2]() || l[3]()));

/* ---------- Objets permanents du sac ---------- */
I('liste', 'liste de choses à faire', { perm: 1, use: async () => { if (HEADLESS || G.fast) return; G.busy = false; UI.liste(); G.busy = true; } });
I('cartes', 'cartes « Poursuites Judiciaires »', { perm: 1, use: async () => { if (HEADLESS || G.fast) return; G.busy = false; UI.cartes(); G.busy = true; }, look: "Les cartes « Poursuites Judiciaires », le jeu de culture générale approuvé par mon avocat. Il en traîne un peu partout, et elles s'évaporent quand on se trompe." });
PI('liste', 'ma liste', 'Consulter ma liste de choses à faire'); PI('cartes', 'mes cartes de quiz', 'Admirer ma collection de cartes|Lire la règle du jeu');
const permanents = () => ['liste', ...(G.s.f.quiz1 ? ['cartes'] : [])];

/* ---------- Cartes de quiz éparpillées dans les décors ---------- */
const QUIZ = [
  ['En quelle année sort le tout premier Monkey Island ?', ['1990', '1984', '1996', '2004'], 0, 'Certains joueurs cherchent encore à quoi sert le poulet.'],
  ['Dans Monkey Island, que trouve-t-on au milieu du fameux poulet en caoutchouc ?', ['Une clé', 'Une poulie', 'Un œuf', 'Un avocat'], 1, 'Une poulie. Au milieu. Et personne n\'a jamais demandé pourquoi.'],
  ['Combien de temps Guybrush peut-il retenir sa respiration ?', ['Huit secondes', 'Une minute', 'Dix minutes', 'Le temps d\'un appel au service client'], 2, 'Dix minutes. Pour le service client, il en faudrait davantage.'],
  ['À Mêlée, on gagne un duel au sabre grâce…', ['Au poignet', 'Au courage', 'À une potion', 'Aux insultes'], 3, 'Moi, j\'ai fait pareil à la télé. C\'est moins propre.'],
  ['« Tu te bats comme un fermier ! » Que répond-on ?', ['« C\'est approprié, tu te bats comme une vache. »', '« Merci, c\'est bio. »', '« Je te laisse en vu. »', '« Objection ! »'], 0, 'Intraduisible, indémodable, imparable.'],
  ['Le moteur SCUMM doit son nom à quel jeu ?', ['Loom', 'Maniac Mansion', 'Zak McKracken', 'Full Throttle'], 1, 'Script Creation Utility for Maniac Mansion. Un acronyme qui a l\'air d\'une insulte.'],
  ['Dans Day of the Tentacle, les trois héros sont séparés par…', ['Une clôture', 'Un divorce', 'Quatre cents ans', 'La ligne 13'], 2, 'Deux siècles en avant, deux en arrière. La ligne 13 fait pareil, en moins fiable.'],
  ['Quel est le métier de Manny Calavera dans Grim Fandango ?', ['Fossoyeur', 'Notaire', 'Barman', 'Agent de voyages'], 3, 'Agent de voyages au pays des morts. Il propose de meilleures prestations que ma compagnie low-cost.'],
  ['Où commence le premier Broken Sword (Les Chevaliers de Baphomet) ?', ['À la terrasse d\'un café parisien', 'Dans une pyramide', 'Au Louvre', 'Dans un tribunal'], 0, 'Un café, un clown, une bombe. Et le serveur n\'est jamais venu.'],
  ['Quel jeu d\'aventure de 1993 a fait vendre des lecteurs de CD-ROM ?', ['Doom', 'Myst', 'Rayman', 'Adibou'], 1, 'Une île vide, des leviers et personne à qui parler. L\'open space, en mieux.'],
  ['Qui a inventé Tetris ?', ['Shigeru Miyamoto', 'Un maçon', 'Alexeï Pajitnov', 'Hideo Kojima'], 2, 'En 1984, à Moscou. Depuis, on range des briques et on perd quand même.'],
  ['Que se passe-t-il au niveau 256 de Pac-Man, sur borne d\'arcade ?', ['Il se marie', 'Il est rassasié', 'Générique de fin', 'La moitié de l\'écran devient illisible'], 3, 'Un bug d\'affichage. Il est plus célèbre que beaucoup de fins.'],
  ['Le code Konami commence par…', ['Haut, haut, bas, bas', 'A, B, A, B', 'Gauche, droite', '1234'], 0, 'C\'est aussi mon mot de passe à la banque. Oubliez ça.'],
  ['Que retrouve-t-on en 2014 dans une décharge du Nouveau-Mexique ?', ['Des extraterrestres', 'Des cartouches du jeu E.T.', 'Des Minitel', 'Un ministre'], 1, 'Enterrées en 1983. Même la terre a essayé de les rendre.'],
  ['Quel jeu, à force de se faire attendre, a fait poser des jours de congé à la moitié de la planète ?', ['Candy Crush', 'Le budget', 'GTA VI', 'Snake'], 2, 'Moi, j\'attends le VII. Je suis 812 millionième.'],
  ['Dans La Cité de la peur, avec quoi le tueur assassine-t-il ?', ['Une carioca', 'Un compas', 'Un pistolet à eau', 'Une faucille et un marteau'], 3, 'Et ça va chercher jusque dans la cabine de projection.'],
  ['Lequel n\'a jamais fait partie des Nuls ?', ['Didier Bourdon', 'Alain Chabat', 'Chantal Lauby', 'Dominique Farrugia'], 0, 'Lui, c\'est un Inconnu. On ne mélange pas les familles.'],
  ['Quel film des Inconnus tourne autour d\'un héritage de cent patates ?', ['Le Pari', 'Les Trois Frères', 'Les Rois mages', 'La Cité de la peur'], 1, 'Sorti en 1995. Trois millions de francs, et pas un pour payer le taxi.'],
  ['En quelle année Saturday Night Live commence-t-il ?', ['1965', '1969', '1975', '1988'], 2, 'En direct de New York. Moi, c\'était en direct du vide, et il n\'y avait personne pour applaudir.'],
  ['Quel humoriste britannique a longtemps présenté « 8 Out of 10 Cats » ?', ['Benny Hill', 'Rowan Atkinson', 'John Cleese', 'Jimmy Carr'], 3, 'Aucun rapport avec Jimmy Quart. Mon avocat insiste.'],
  ['Combien y a-t-il de points de Lagrange ?', ['Cinq', 'Un, et c\'est moi', 'Trois', 'Douze'], 0, 'L1 à L5. J\'ai toujours su que j\'étais plusieurs.'],
  ['Quel télescope est posté près du point de Lagrange L2 ?', ['Hubble', 'James Webb', 'Celui de mon oncle', 'Galilée'], 1, 'Un million et demi de kilomètres pour avoir la paix.'],
  ['Combien de temps la lumière du Soleil met-elle à nous parvenir ?', ['Une seconde', 'Une heure', 'Environ huit minutes', 'Un jour ouvré'], 2, 'Livrée en huit minutes. Je n\'ai jamais fait mieux que quarante.'],
  ['Sur quelle planète la journée dure-t-elle plus longtemps que l\'année ?', ['Mars', 'Jupiter', 'Neptune', 'Vénus'], 3, 'Sur Vénus, et au Guichet Unique.'],
  ['Qui est resté en orbite pendant que les deux autres marchaient sur la Lune ?', ['Michael Collins', 'Buzz Aldrin', 'Thomas Pesquet', 'Laïka'], 0, 'Il a gardé la voiture. Respect éternel.'],
  ['Quelle année Pluton a-t-elle perdu son statut de planète ?', ['1999', '2006', '2012', '2020'], 1, 'Radiée. Sans préavis. Je compatis.'],
  ['Qui a imaginé un chat à la fois mort et vivant, en 1935 ?', ['Einstein', 'Brigitte Bardot', 'Erwin Schrödinger', 'Le chat'], 2, 'Le chat n\'a jamais été consulté.'],
  ['Quelle est la réponse à la grande question sur la vie, l\'univers et le reste ?', ['7', '49.3', '67', '42'], 3, 'Quarante-deux. Demandez une facture.'],
  ['Le faux texte « Lorem ipsum » est tiré d\'un texte de…', ['Cicéron', 'Jules César', 'Molière', 'Un stagiaire'], 0, 'Des mots de philosophe, tronqués et mélangés. Comme sur les réseaux.'],
  ['Pourquoi une théière est-elle célèbre en images de synthèse ?', ['Elle parle', 'C\'est un modèle de test depuis 1975', 'Elle a gagné un Oscar', 'Elle est radioactive'], 1, 'La théière de l\'Utah. La seule star qui n\'a jamais demandé de loge.'],
  ['Le T de CAPTCHA fait référence à…', ['Tintin', 'La torture', 'Turing', 'La taxe'], 2, 'Un test de Turing public et automatique. Et une atteinte à ma dignité.'],
  ['Combien de députés siègent à l\'Assemblée nationale ?', ['100', '343', '365', '577'], 3, '577. Pour la photo de groupe, prévoir un grand angle.'],
  ['Que permet l\'article 49, alinéa 3 de la Constitution ?', ['Faire adopter un texte sans vote', 'Dissoudre le Sénat', 'Annuler Noël', 'Sortir sans ticket'], 0, 'Et ça tient dans un chignon.'],
  ['Comment les derniers voleurs du Louvre sont-ils montés au premier étage ?', ['En hélicoptère', 'Avec un monte-meuble', 'Par le métro', 'Avec un billet coupe-file'], 1, 'En gilet jaune, en pleine journée. Je n\'ai rien inventé.'],
  ['Quel « mot » un dictionnaire très sérieux a-t-il élu mot de l\'année ?', ['Quoicoubeh', 'Résilience', '67', 'Disruption'], 2, 'Six, sept. Personne n\'a jamais su m\'expliquer.'],
  ['Dans le quatre-quarts, qu\'est-ce qui va par quarts ?', ['Les invités', 'Les parts', 'Les heures de cuisson', 'Beurre, sucre, farine, œufs'], 3, 'À poids égal. C\'est la seule répartition équitable que je connaisse.'],
  ['À la pétanque, perdre 13 à 0, c\'est…', ['Être fanny', 'Faire carreau', 'Un aléa climatique', 'Mon niveau normal'], 0, 'Et il y a une dame à embrasser. Pas sur la joue.'],
];
const RANGS = [[8, 'Certificat d\'études spatiales'], [16, 'Bac pro Culture G'], [26, 'Expert autoproclamé'], [QUIZ.length, 'Jean-Michel Savoir']];
function poserCarte(force) {
  const r = G.room; G.quiz = null; if (!r || r.noHero || r.noUI || r.float || !r.walk || G.s.act < 1 || (HEADLESS && !force)) return; const reste = QUIZ.map((_, i) => i).filter(i => !G.s.cq.includes(i)); if (!reste.length || (!force && Math.random() > (G.s.f.quiz1 ? .38 : .7))) return;
  const X = r.walk.map(p => p[0]), Y = r.walk.map(p => p[1]), a = Math.max(120, Math.min(...X) - 60), b = Math.min(roomW() - 220, Math.max(...X) + 60), y0 = Math.min(...Y) + 20;
  for (let k = 0; k < 60; k++) { const x = a + Math.random() * (b - a), y = Math.min(1015, y0 + Math.random() * (1015 - y0)), [cx0, cy0] = clampPoly(r.walk, x, y); if (Math.hypot(cx0 - x, cy0 - y) > 110 || Math.abs(x - G.hero.x) < 170) continue; const cam = G.cam; G.cam = 0; const oc = [[0, -8], [0, -80], [-34, -40], [34, -40]].some(d => hit(x + d[0], y + d[1])); G.cam = cam; if (oc) continue;
    const q = reste[Math.floor(Math.random() * reste.length)]; G.quiz = { id: '_quiz', isCard: true, q, n: 'carte de quiz', x, y, r: [x - 40, y - 92, 80, 96], pri: .2, at: [x + (x > G.hero.x ? -70 : 70), y, x > G.hero.x ? 'r' : 'l'], pensee: 'Ramasser cette carte qui brille|Regarder briller la carte', look: "Une carte de quiz. Elle brille. Dans un jeu, ce qui brille est soit utile, soit addictif.", use: () => jouerCarte(q) }; return; }
}
async function jouerCarte(q) {
  const [Q, O, ok, com] = QUIZ[q]; G.hero.pose = 'crouch'; sfx('pick'); await wait(420); G.quiz = null; G.hero.pose = null;
  if (!F.quiz1) { F.quiz1 = 1; UI.inv(); await D(`Une carte ! « Poursuites Judiciaires, le jeu de culture générale ». Il y a une question au dos.
AV: Jeu officiel de mon cabinet. Toute bonne réponse vous appartient. Toute mauvaise réponse s'autodétruit.`); }
  const i = await UI_question(Q, O, ok, com); if (i === ok) { G.s.cq.push(q); sfx('tada'); const n = G.s.cq.length, r = RANGS.find(x => x[0] === n); toast(`Carte gagnée ! (${n}/${QUIZ.length})`); if (r) { await D(n === QUIZ.length ? `*pose shock
Toutes les cartes ! Je suis officiellement « ${r[1]} » !
AV: Félicitations. Je vous dois des honoraires. Je plaisante. C'est vous.` : `Nouveau grade : « ${r[1]} ». Je vais l'ajouter à mon CV, sous « néant ».`); } }
  else if (i >= 0) { sfx('err'); await g(pick1(['Pouf. Partie en fumée. Comme ma scolarité.', 'La carte s\'autodétruit. Elle aurait pu me donner la bonne réponse, avant.', 'Raté. Elle reviendra quand je serai plus cultivé. Donc jamais.', 'J\'aurais dû demander l\'avis du public. Il n\'y a pas de public.'])); }
}
const UI_question = (...a) => HEADLESS || G.fast ? choose(a[1]) : UI.question(...a);
function drawCarte() {
  const q = G.quiz, t = G.time, y = q.y - 44 + Math.sin(t * 2.4) * 6; cx.save(); const gr = cx.createRadialGradient(q.x, y, 0, q.x, y, 95); gr.addColorStop(0, `rgba(255,214,90,${.42 + .14 * Math.sin(t * 3)})`); gr.addColorStop(1, 'rgba(255,214,90,0)'); cx.fillStyle = gr; cx.fillRect(q.x - 95, y - 95, 190, 190);
  shadow(q.x, q.y, 30); cx.translate(q.x, y); cx.rotate(-.16 + Math.sin(t * 1.3) * .06); cx.scale(Math.cos(t * 1.6) * .18 + .82, 1); cx.lineWidth = 5; cx.strokeStyle = '#1a0f33'; cx.fillStyle = '#ffd24a'; round(-25, -35, 50, 70, 8); cx.fill(); cx.stroke(); cx.fillStyle = '#4b2a86'; round(-18, -28, 36, 56, 5); cx.fill(); cx.fillStyle = '#ffd24a'; cx.font = 'bold 40px Georgia,serif'; cx.textAlign = 'center'; cx.fillText('?', 0, 14); cx.restore();
}

/* ---------- Album : l'histoire jusqu'ici, racontée par Gontran ---------- */
const act = (s, n) => s.act > n || !!s.fini;
const ALBUM = [
  ['title', 'Moi, au début de cette histoire', () => 1, 'Je m\'appelle Gontran Lagrange. Comme le point. Livreur chez ÜberSpace, remplacé par un drone. Au moment où cette photo est prise, je pends à un satellite par un câble de recharge. Pour comprendre comment j\'en suis arrivé là, il faut tourner la page. Pour comprendre pourquoi, il faudrait un psy.'],
  ['bg_quai', 'Châtelet-Les-Astres', s => s.act >= 1, 'Ma station, mon quartier, ma prison. J\'y ai décidé de devenir pirate de l\'espace. Il fallait une photo, un casier judiciaire, un vaisseau et un équipage. La piraterie, c\'est l\'aventure, avec des pièces à fournir.'],
  ['cs_resurrection', 'Le jour où j\'ai cliqué sur « Tout accepter »', s => act(s, 1), 'Dossier complet. Il ne restait qu\'une borne et un bouton. J\'ai cliqué. Barbe-Bulle, pirate mort depuis cinq cents ans, est sorti du Cloud avec tous les cookies. Il était en version gratuite. Ça ne l\'a pas rendu plus aimable.'],
  ['cs_fuite', 'Le Découvert Autorisé prend le large', s => act(s, 1), 'On a fui à bord d\'une citadine à friture : PQ-42 au moral, Enzo aux notes, moi à la panique. Mission : réunir les quatre quarts d\'un QR code avant le fantôme.'],
  ['bg_tvplateau', 'Quatre planètes, quatre quarts', s => act(s, 2), 'J\'ai été expert à la télé, Premier ministre pendant quatorze heures, doubleur de file et entremetteur pour ver géant. Ma mère n\'a retenu que la partie télé.'],
  ['cs_capture', 'Le piège', s => act(s, 2), 'On a scanné le QR code complet. C\'était un piège, évidemment. Qui scanne encore des QR codes ? La forteresse de Barbe-Bulle nous a aspirés, avec un pot de bienvenue.'],
  ['cs_ejection', 'Une résiliation réussie', s => act(s, 3) || (s.f && s.f.acte3fin), 'J\'ai résilié l\'abonnement d\'un spectre, avancé le calendrier d\'un mois et ouvert la fenêtre. Il est sorti. Moi aussi. On en revient donc au satellite, au câble et aux 2 % de batterie.'],
  ['cs_crash', 'Lorem Ipsum', s => act(s, 3), 'Sauvé par un service commercial. On s\'est posés, disons, sur la planète de la Grosse Barrette. Elle n\'était pas finie. La planète. L\'atterrissage, si.'],
  ['cs_ultra', 'Tout va bien', s => act(s, 4), 'J\'ai trouvé la phrase qui a créé l\'univers. Je l\'ai lue à voix haute. Barbe-Bulle écoutait. Depuis, tout le monde sourit et rien ne va.'],
  ['cs_maman', 'Le gâteau', s => !!s.fini || (s.f && s.f.ultFini), 'Deux cent cinquante grammes de beurre, de sucre, de farine et d\'œufs. On peut vaincre un dieu avec ça. Il faut juste que ce soit sa mère qui le serve.'],
  ['cs_beach', 'Fin (provisoire)', s => !!s.fini, () => `Quatre phrases possibles pour réécrire l'univers, et ce qui arrive à trois heures du matin change à chaque fois. Suites vues : ${(LS.get('fins') || []).length} sur 4.`],
];
const etatAlbum = () => { const s = G.started && G.s && G.s.room ? G.s : LS.get('auto') || { act: 0, f: {} }; return Object.assign({}, s, { fini: LS.get('fini') }); };

/* ---------- Quatre suites, selon la phrase choisie à la fin ---------- */
const SUITES = [
  ['bg_hall', `*music doux
N: Trois heures du matin. La limite se réinitialisa. L'univers relut la phrase, et l'exécuta.
CHA: « Logement : attribué. Revenu : suffisant. Pièces à fournir : aucune. » …AUCUNE ?
CHA: Je ne sais plus quoi faire de mes mains.
FLU: On a GAGNÉ ! …On a gagné quoi, au fait ? On arrête ?
DED: On arrête. Enfin, moi, j'avais pas commencé.
FLU: Et le rond-point ?
DED: On le garde. Pour les apéros.
PQ: Capitaine, un client m'a dit merci. Puis un deuxième. J'ai demandé à m'asseoir. Je n'ai pas de quoi m'asseoir.
N: L'univers fonctionna ainsi onze minutes. Un record. Puis quelqu'un demanda qui allait payer.`],
  ['bg_appart', `*music doux
N: Trois heures du matin. Une lumière dorée descend sur la capsule. Des trompettes, quelque part.
*sfx magic
Il atteint le lit.
LE CÂBLE ATTEINT LE LIT !
Je peux me tourner ! Des DEUX côtés !
N: Le voisin du dessus : « MOI AUSSI ! JE T'AIME, LAGRANGE ! »
ENZ: (message vocal) Frère, j'ai scrollé allongé pendant six heures. J'ai plus de cou. Merci.
N: La paix galactique fut signée le lendemain : les délégations avaient enfin pu s'asseoir loin de la prise.
CLO: Vous aviez absolument raison ! Une petite précision, cependant : la prise a changé. C'est désormais de l'USB-Z 2.
*wait 600
…Je vais le tuer.`],
  ['bg_filefin', `*music doux
N: Trois heures du matin. Plus une pub, plus un mot de passe, plus une file.
PAT: Monsieur ? Il n'y a plus de queue. Je me mets OÙ ?
KEV: J'ai le jeu. J'y joue depuis ce matin. C'est… pas mal.
*wait 600
KEV: C'est juste pas mal.
N: Sans mots de passe, chacun lut les messages de tout le monde. Il y eut quatre cents divorces avant midi, et onze mariages.
DOY: Excusez-moi, jeune homme. Vous faites quoi, là, debout ?
PAT: Rien. J'attends.
DOY: …Je peux attendre avec vous ?
N: Et la file reprit. Mais cette fois, c'était pour le plaisir.`],
  ['bg_openspace', `*music doux
N: Trois heures du matin. Tous les agendas de la galaxie se vidèrent d'un coup.
SYN: Bien ! On se fait un petit point, pour débriefer la fin des réunions ?
TAN: Non.
SYN: Un stand-up ? Un alignement ? Un… café ?
TAN: Un café, d'accord.
*wait 600
SYN: …Et on fait quoi, pendant le café ?
TAN: On parle. De rien.
SYN: Il… il fait beau, aujourd'hui. Non ?
TAN: Vous êtes douée.
N: La productivité de la galaxie augmenta de 400 %. Personne ne l'apprit : la réunion où on devait l'annoncer avait été annulée.`],
];
async function suite(j) { const s = SUITES[j] || SUITES[0], l = LS.get('fins') || []; if (!l.includes(j)) { l.push(j); LS.set('fins', l); } await art(s[0], s[1]); }

/* ---------- Version longue : ce que le producteur voulait couper ---------- */
PLUS('dede', { q: 'Vous mangez quoi ?', a: `DED: Un jambon-beurre. Je l'ai commencé sous l'ancien président.
Lequel ?
DED: Du syndic.` }, { q: 'Il y a un ingénieur, sur ce chantier ?', a: `DED: Il y en a eu un. Il a voulu mesurer. On l'a jamais revu.
Il est mort ?
DED: Pire. Il est à la direction.` });
PLUS('controlo', { q: 'Vous avez des amis ?', a: `CTR: Affirmatif. Un portique. Il s'ouvre quand il me voit.
C'est pas un ami, c'est un détecteur.
CTR: C'est ce que tout le monde dit au début.` });
PLUS('pq', { q: 'Tu rêves de quoi, la nuit ?', a: `PQ: D'un bidet, monsieur. D'un monde où l'on n'aurait plus besoin de moi.
C'est triste.
PQ: C'est propre, monsieur.` });
PLUS('fluo', { q: 'Vous dormez où ?', a: `FLU: Sous le rond-point. J'ai un T2. Traversant.
Traversé par quoi ?
FLU: Par des camions.` });
PLUS('enzo', { q: 'Tu veux faire quoi, plus tard ?', a: `ENZ: Retraité.
Et avant ?
ENZ: Avant, je sais pas. C'est la partie que je veux skip.` });
PLUS('josiane', { q: 'C\'est quoi, la spécialité de la maison ?', a: `JOS: Le Trou Noir. Vodka, betterave, regret. Tu le bois lundi, tu te réveilles célibataire.
Je suis déjà célibataire.
JOS: Alors toi, ça te remariera. Et c'est pire.` });
PLUS('duo', { q: 'C\'était quoi, votre plus gros coup ?', a: `NOR: On a volé une banque.
Et alors ?
BEB: On a rien pris. On a volé LA BANQUE. Le bâtiment.
NOR: On l'a toujours. On paie la taxe foncière.` });
PLUS('jimmy', { q: 'Et ta famille, elle rit ?', a: `JIM: Mon père ne m'a jamais dit « je suis fier de toi ». Il me l'a envoyé par recommandé. Je suis pas allé le chercher.
C'est vrai ?
JIM: Non. Il l'a jamais envoyé.` }, { q: 'Encore une.', a: `JIM: Ma grand-mère est partie comme elle a vécu : en tenant la télécommande. On a enterré les deux. Depuis, la voisine a Canal gratuit.` });
PLUS('chantal', { q: 'Vous faites quoi, le week-end ?', a: `CHA: Je ferme.
Vous fermez quoi ?
CHA: Les yeux. Les volets. Les perspectives.` });
PLUS('thib', { q: 'Tu te lèves vraiment à 4 h du matin ?', a: `THI: 3 h 30, frérot ! Bain glacé, gratitude, abdos, gratitude.
Et ensuite ?
THI: Ensuite je me recouche. Mais ça, je le filme pas.` });
PLUS('solene1', { q: 'Ça paie bien, le vol de bijoux ?', a: `SOL: Moins que le conseil. Mais au moins, moi, je prends des risques.` });
PLUS('mir', { q: 'Quel est le pire client que vous ayez eu ?', a: `MIR: Un monsieur qui voulait payer en likes.
Vous avez fait quoi ?
MIR: Je lui ai rendu la monnaie en pouces.` });
PLUS('crump', { q: 'Vous dormez bien ?', a: `CRU: Je dors ÉNORMÉMENT bien. Les gens me disent : « Monsieur, personne ne dort comme vous. » Des médecins. Ils pleuraient.` });
PLUS('cindy', { q: 'Le secret d\'une peau parfaite ?', a: `CIN: Ne rien ressentir. Moi, j'ai arrêté en 2519. Regarde : là, je suis bouleversée.` });
PLUS('regie', { q: 'Vous avez déjà coupé l\'antenne ?', a: `REG: Une fois. Quatre secondes de silence. Les gens ont parlé à leur conjoint. On a eu SIX MILLE plaintes.` });
PLUS('huissier', { q: 'Vous portez quoi, autour du cou ?', a: `HUI: Une chaîne, monsieur. C'est l'insigne de ma charge. Le soir, j'attache mon vélo avec.` });
PLUS('lobby', { q: 'Six bras, c\'est pratique ?', a: `LOB: Deux pour serrer des mains, deux pour les amendements, un pour l'addition.
Et le sixième ?
LOB: Le sixième, baby, on n'en parle jamais à table.` });
PLUS('micron', { q: 'Vous dormez combien d\'heures ?', a: `MIC: Je ne dors pas : je me mets en veille. Et en même temps, je me lève.` });
PLUS('expm', { q: 'Vous gardez de bons souvenirs ?', a: `EX2: *en larmes* La voiture. Le monsieur ouvrait la PORTIÈRE.
EX1: Moi, depuis, je reste à l'arrière. J'attends. Ma femme est partie sans moi deux fois.` });
PLUS('pat', { q: 'Et si vous rentriez chez vous ?', a: `PAT: Chez moi ? J'ai sous-loué ma place dans la vie.` });
PLUS('per', { q: 'Vous avez fait vœu de quoi ?', a: `PER: De patience, de chasteté et de mise à jour. La chasteté est venue toute seule.` });
PLUS('kev', { q: 'Tu te laves comment ?', a: `KEV: Il pleut, des fois.` });
PLUS('sim', { q: 'Vous m\'adopteriez ?', a: `SIM: Mon grand, à partir de la troisième part de gâteau, c'est automatique. C'est dans le règlement du camping.` });
PLUS('ver', { q: 'Vous faites quoi, pour vous occuper ?', a: `VER: JE… CREUSE. DES GALERIES. J'EN AI FAIT UNE DE QUATRE CENTS KILOMÈTRES.
Elle mène où ?
VER: À MOI. JE SUIS REVENU PAR DERRIÈRE. J'AI CRU… À UNE RENCONTRE.` });
PLUS('tan', { q: 'Vous avez déjà raccroché au nez de quelqu\'un ?', a: `TAN: Une fois. J'en rêve encore. C'est le plus beau jour de ma vie. C'était ma sœur.` });
PLUS('syn', { q: 'C\'est quoi, votre diplôme ?', a: `SYN: Un master en Sourire, option Dents. Et une thèse : « Licencier par emoji, une approche inclusive ».` });
PLUS('fra', { q: 'Vous vous êtes rencontrés comment ?', a: `ANA: Dans une émission. Il fallait choisir entre l'amour et dix mille balles.
C'est beau !
FRA: J'ai pris les dix mille balles.
ANA: Et moi, un avocat.
AV: Présent.` });
PLUS('clo', { q: 'Combien font deux et deux ?', a: `CLO: Quatre !
Tu es sûr ? Moi, je dirais cinq.
CLO: Vous avez absolument raison ! Merci d'avoir relevé cette erreur ! Cinq !` });

/* ---------- Mode Tranquille : huit énigmes raccourcies (testées par les joueurs automatiques) ---------- */
{
  const S = ROOMS.schro.hs.carton, u0 = S.use; S.use = async () => { const av = has('poils'); await u0(); if (EASY() && !av && has('poils')) { await D(`Tiens, les poils restent collés à un vieux chewing-gum sur ma manche…
Ça fait une MOUSTACHE. Certains y passent des mois.`); lose('poils', 'gum'); F.gum = 1; F.moustache = 1; give('moustache'); } };
  const T = ROOMS.guichet.hs.tickets, t0 = T.take; T.take = T.use = async () => { const av = has('ticket'); await t0(); if (EASY() && !av && has('ticket') && !F.retourne) { await g("Attends. Et si je le tenais dans l'autre sens ?"); await ITEMS.ticket.use(); } };
  const H = ROOMS.garage.actors.thib.on, p0 = H.petition; H.petition = async () => { if (!EASY() || !has('contrat')) return run(p0, 'thib.petition'); await COMBOS['petition+contrat'](); await H.contrat2(); };
  const C2 = ROOMS.camppiscine.hs.cochonnet.on, a0 = C2.aimant; C2.aimant = async () => { if (EASY()) F.pet1 = 1; await run(a0, 'pet.aimant'); };
  const M = ROOMS.openspace.hs.impr, m0 = M.use; M.use = async () => { if (!EASY() || F.kombuOk) return m0(); F.kombuOk = 1; give('lettre'); await D(`J'appuie sur « Imprimer ».
*sfx click
RV: « Il manque du bleu. J'ai trouvé une solution : j'ai imprimé en noir. »
Une imprimante qui MARCHE ? Je suis mort, en fait. C'est ça ?
La voilà : ma lettre de résiliation.`); };
  const K = M.on, k0 = K.kombucha; K.kombucha = async () => { if (EASY() && F.kombuOk) return g("Elle a déjà imprimé. Je ne vais pas la faire boire pour rien."); await k0(); };
  const O = ROOMS.loremjungle.actors.poing.on, o0 = O.peluche; O.peluche = async () => { if (EASY()) F.poingB = 1; await o0(); };
}
if (typeof globalThis !== 'undefined') Object.assign(globalThis, { LISTE, QUIZ, ALBUM, SUITES, PENSEES, pensee, penseeBrute, poserCarte, listeActe, permanents, stopWalk });
