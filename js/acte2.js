'use strict';
C('DEP', 'Un député', '#ffb0b0', null, { pitch: .95 }); C('PRE', 'La présidente de séance', '#e8d0ff', null, { pitch: 1.3 }); C('CRI', 'La foule', '#ffe0a0', null, { pitch: 1.1 });
/* ===================== intermèdes de Barbe-Bulle ===================== */
R('trone_cs', { name: 'Forteresse de Barbe-Bulle', bg: 'bg_trone', music: 'forteresse', noHero: true, noUI: true, walk: [[0, 800], [1920, 800], [1920, 884], [0, 884]], sc: [780, 380, 884, 460], actors: { b: { c: 'BUL', x: 960, y: 800, h: 560, z: 500, also: ['npc_bullepub'] }, s: { c: 'SYN', x: 1390, y: 868 } }, fx: [['dust', 26, '150,255,160']] });
const COUPES = [
  `N: Pendant ce temps, dans la forteresse de Barbe-Bulle, au-dessus de Dubaï-sur-Néant…
BUL: Il a trouvé un quart ! Un LIVREUR ! Madame Synergie, lâchez les chasseurs, les drones, les tueurs !
SYN: On ne dit pas « tueurs », on dit « apporteurs de solutions ». Et on n'en a plus : ils ont tous fait une reconversion en céramique.
BUL: Alors j'irai MOI-MÊME ! Et je lui arracherai le —
*sfx pub
PUB: « Le —" ? Dites plutôt : LE NOUVEAU JAMBON SANS COCHON, SANS JAMBON ET SANS JOIE ! Le Nouveau Jambon : c'est de l'eau rose. »
BUL: …Combien, pour l'offre Pro ?
SYN: 49,99 par mois. Il faut une carte bancaire au nom d'une personne vivante.
BUL: Prenez celle du stagiaire.`,
  `N: Pendant ce temps, dans la forteresse…
BUL: HA HA HA ! Offre PRO, trente jours d'essai ! Plus de publicité ! Écoutez-moi ce monologue, Synergie : pas une coupure !
SYN: Bravo, vous êtes très aligné avec vous-même aujourd'hui.
BUL: Je vais traquer Lagrange jusqu'au bout de l'univers, je vais prendre ses souvenirs un par un, et je vais lui f—
N: « Vous avez atteint votre quota de menaces quotidien. Réessayez demain à 9 h. »
BUL: …
SYN: Vous voulez que je mime la suite ?
BUL: …
SYN: Il fait oui avec la barbe.`,
  `N: Pendant ce temps, dans la forteresse…
BUL: Trois quarts. Il en a TROIS. Vous savez, Synergie, « Lagrange », ce nom me dit quelque chose. J'ai suivi un Lagrange. Autrefois. Pendant six ans.
SYN: Suivi ? Comme un ennemi juré ?
BUL: Non. Comme un dossier.
SYN: C'est pire.
BUL: Préparez le rayon tracteur. On ne court pas après un homme qui collectionne des tickets de caisse. On attend qu'il ait fini le travail. Et on s'approprie le résultat.
SYN: Comme en réunion.
BUL: COMME EN RÉUNION ! MOUAHAHAHA !`];
async function quart(id) { give(id); sfx('tada'); const n = F.nq = (F.nq || 0) + 1; await D(['Un quart de QR code ! Plus que trois.', 'Deuxième quart ! Je suis à moitié riche. Ou à moitié mort, selon Madame Schrödinger.', 'Troisième quart ! Plus qu\'un !', "Le quatrième et dernier quart ! J'ai fait un quatre-quarts ! Il faut assembler tout ça : je n'ai qu'à les coller l'un à l'autre."][n - 1]); if (n < 4) { const r = G.s.room, p = [G.hero.x, G.hero.y, G.hero.dir], en = ROOMS[r].enter; await go('trone_cs'); await D(COUPES[n - 1]); ROOMS[r].enter = null; await go(r, p); ROOMS[r].enter = en; } }
const Q4 = ['q1', 'q2', 'q3', 'q4'];
for (const a of Q4) for (const b of Q4) if (a < b) X(a, b, async () => { if (!Q4.every(has)) return g("Ça s'emboîte ! Mais il manque encore des morceaux. J'attends d'avoir les quatre, sinon je vais scanner la moitié d'un site de rencontre."); await D(`Un quart, deux quarts, trois quarts… quatre quarts.
*sfx magic
Un peu de scotch, beaucoup de salive… Le QR code est complet !
Il n'y a plus qu'à le scanner avec mon téléphone. Mais pas ici : dans le vaisseau, au calme.`); lose(...Q4); F.qr = 1; give('qr'); });

/* ===================== COCKPIT ===================== */
const LAND = { peage: ['peage', 'ship'], tv: ['tvloge', 'def'], ass: ['asshall', 'def'], file: ['filefin', 'def'], camp: ['campaccueil', 'def'] };
const LIEU = { peage: 'le péage', tv: 'BFMétéorite', ass: "l'Assemblée", file: "la File d'Attente", camp: 'le camping' };
R('cockpit', { name: 'Le Découvert Autorisé', bg: 'bg_cockpit', music: 'route', act: 2, walk: [[470, 820], [740, 820], [780, 835], [1540, 835], [1665, 862], [1740, 884], [720, 884], [712, 850], [470, 838]], sc: [820, 430, 884, 480], fx: [['glow', 465, 450, 200, 'rgba(90,190,255,1)'], ['steam', 1345, 510], ['dust', 14]], entry: { def: [860, 868, 'r'], carte: [800, 860, 'l'] },
  fg: [{ z: 960, p: [[548, 682], [575, 668], [605, 659], [635, 657], [655, 669], [665, 688], [663, 710], [652, 728], [638, 740], [630, 755], [620, 782], [612, 810], [608, 832], [612, 858], [619, 892], [627, 932], [633, 960], [639, 975], [630, 985], [617, 981], [611, 940], [604, 900], [597, 864], [570, 877], [535, 893], [534, 936], [522, 941], [522, 1000], [526, 1050], [494, 1050], [489, 1000], [484, 950], [478, 905], [465, 894], [451, 889], [448, 925], [456, 931], [455, 948], [447, 953], [444, 970], [432, 968], [427, 950], [421, 945], [422, 928], [427, 922], [427, 882], [380, 864], [374, 920], [366, 1000], [354, 1012], [338, 1003], [340, 993], [350, 988], [352, 930], [357, 850], [360, 800], [363, 778], [372, 767], [385, 763], [430, 770], [460, 771], [475, 762], [495, 738], [512, 714]],
    t: [[[388, 786], [420, 791], [455, 793], [480, 785], [505, 753], [519, 742], [527, 751], [527, 800], [500, 792], [388, 823]], [[541, 722], [553, 716], [557, 740], [556, 780], [550, 820], [543, 850], [536, 848], [543, 810], [547, 770], [545, 740]], [[568, 708], [579, 703], [581, 730], [577, 770], [568, 820], [561, 847], [555, 845], [563, 800], [569, 760], [570, 730]], [[596, 696], [604, 692], [600, 730], [590, 780], [580, 838], [573, 838], [583, 780], [592, 735]], [[617, 690], [627, 689], [615, 730], [603, 780], [592, 832], [587, 830], [595, 790], [606, 735]]] },
    { z: 895, p: [[644, 762], [650, 750], [660, 750], [668, 760], [666, 772], [660, 779], [662, 804], [700, 815], [715, 838], [722, 858], [676, 891], [640, 892], [630, 890], [617, 880], [613, 830], [617, 795], [640, 798], [651, 802], [652, 779], [645, 771]] }],
  first: async () => { F.loc = 'peage'; await D(`Mon vaisseau. Mon équipage. Mon destin. Une odeur de frites.
PQ: Capitaine, je signale que le pare-brise est tenu par du ruban adhésif et de la bonne volonté.
ENZ: Y a pas de réseau. On va MOURIR.
Solène a dit : quatre associés, quatre quarts de QR code. On les trouve, on trouve la Grosse Barrette, et on est riches !
PQ: Et le spectre meurtrier qui a votre historique de navigation ?
On va surtout l'éviter.
N: Le tableau de bord affiche la carte de la galaxie. La porte de droite mène dehors.`); },
  props: { lune: { img: 'it_aimant', x: 1187, y: 424, w: 46, z: 300, if: () => !F.aimant } },
  hs: {
    carte: { n: 'carte de la galaxie', r: [360, 370, 210, 200], at: [600, 828, 'l'], dv: 'use', look: "La carte holographique. Elle recalcule l'itinéraire même quand on est garé.", use: async () => { if (F.qrscan) return g("On a déjà une destination. Et une mauvaise impression."); if (!F.peageOk) { if (G.s.seen['room:peage']) return D(`PQ: Capitaine, la barrière du péage est toujours baissée. Et elle est plus solide que nous.`); return D(`PQ: Capitaine, il y a un péage. Sur la Voie Lactée. Barrière baissée.
Un péage ? Dans l'ESPACE ?
PQ: Concession privée jusqu'à la mort du soleil. Il faut sortir négocier. C'est la porte, à droite.`); } await go('carte'); } },
    volant: { n: 'volant', r: [150, 490, 295, 245], at: [535, 828, 'l'], look: "Un volant de citadine de 1996. L'autoradio est resté bloqué sur une station qui ne diffuse que l'année 2006.", use: "Je conduis très bien. C'est l'univers qui est mal garé." },
    des: { n: 'dés en peluche', r: [485, 320, 70, 65], look: "Des dés en peluche. Aérodynamisme : zéro. Prestige : douze." },
    sapin: { n: 'sapin désodorisant', r: [180, 325, 60, 85], look: "Un sapin désodorisant « Fraîcheur de Nouvelle Voiture ». Il a abandonné vers 2511." },
    gants: { n: 'boîte à gants', r: [560, 490, 145, 110], at: [780, 860, 'l'], look: ["Dedans : un constat amiable, une carte routière de la Creuse, et aucun gant. Personne n'a jamais mis de gants là-dedans. Jamais.", "Le constat est déjà rempli. À la date de demain. Je préfère ne pas savoir."] },
    frigo: { n: 'frigo', r: [1105, 370, 175, 370], at: [1190, 850, 'b'], look: () => g(F.aimant ? "Dans le frigo : un demi-citron. Le même que chez moi. Il m'a suivi." : "Un frigo couvert d'aimants. Il y en a un gros, en forme de lune : « Souvenir de Groenlune ». Il fait dévier ma montre."), take: async () => { if (F.aimant) return g("Les autres sont décoratifs. Comme moi en réunion."); F.aimant = 1; G.hero.pose = 'reach'; await wait(400); give('aimant'); await g("Je prends le gros aimant. Ma braguette est attirée, c'est gênant."); }, open: "Un demi-citron ! Il m'a suivi ! COMMENT ?" },
    cafe: { n: 'machine à café', r: [1365, 440, 110, 120], at: [1395, 872, 'b'], look: "La machine à café. La seule pièce du vaisseau qui a passé le contrôle technique.", use: "Je me fais un café. Le vaisseau perd 12 % de puissance. Ça valait le coup." },
    bouton: { n: 'gros bouton rouge', r: [1815, 470, 90, 180], at: [1700, 910, 'r'], look: "« NE PAS APPUYER ». Donc je ne vais pas appuyer. Donc je ne pense plus qu'à ça.", use: ["Non. J'ai appris de mes erreurs. Enfin, d'une.", "N'insistez pas.", async () => { sfx('err'); await D(`*wait 400
N: Bravo. Vous venez de souscrire une assurance pour téléphone.
Je SAVAIS qu'il ne fallait pas !`); }, "Je suis déjà assuré. Trois fois, je crois."] },
    porte: { n: 'sortir du vaisseau', r: [1580, 200, 230, 640], at: [1660, 878, 'r'], exit: () => { sfx('door'); return LAND[F.loc][0]; }, look: () => g('Dehors, il y a ' + LIEU[F.loc] + '.') },
  },
  actors: {
    pq: { c: 'PQ', x: 1060, y: 852, look: "PQ-42, second de bord et responsable hygiène.", talk: () => tree('pq2', [
      { q: 'Au rapport, PQ !', keep: 1, mute: 1, do: async () => { await g('Au rapport, PQ !'); const m = [!has('q1') && 'la planète BFMétéorite', !has('q2') && "l'Assemblée galactique", !has('q3') && "la planète de la File d'Attente", !has('q4') && 'le camping d\'Arrakech'].filter(Boolean); await D(F.qr ? `PQ: Le QR code est complet, capitaine. Il suffit de le scanner. Je propose de mettre des gants.` : !F.peageOk ? `PQ: Nous sommes bloqués au péage. J'ai faim. Je ne mange pas, mais j'ai faim.` : !m.length ? `PQ: Nous avons les quatre quarts, capitaine. Il ne reste qu'à les assembler. Je vous laisse faire : vous avez des pouces.` : `PQ: Il reste ${m.length} quart${m.length > 1 ? 's' : ''} à trouver : ${m.join(', ')}.`); } },
      { q: 'Tu regrettes les toilettes ?', a: `PQ: Là-bas, je voyais les gens tels qu'ils sont. Ici, je vois qui commande. La différence est surtout olfactive.` },
      { q: 'Tu crois en nos chances ?', a: `PQ: J'ai calculé 3 720 contre…
AV: OBJECTION ! On ne donne PAS les probabilités de survie dans un vaisseau ! C'est déposé !
PQ: …beaucoup contre un.` },
      { q: 'Repos.', end: 1, a: `PQ: Le repos est un concept humain. Comme les lingettes « jetables ».` }]) },
    enz: { c: 'ENZ', x: 1500, y: 862, look: "Enzo rédige son rapport de stage. Il en est au remerciement. Il ne remercie personne.", talk: () => tree('enz2', [
      { q: 'Tu notes quoi ?', a: `ENZ: « Jour 1. Le tuteur a déclenché l'apocalypse en cliquant sur "Accepter". Ambiance familiale. »` },
      { q: 'Tu as déjà fini un jeu vidéo, toi ?', a: `ENZ: Non, je regarde des gens qui regardent des gens les finir.
ENZ: Mon daron fait la queue pour le Sept. Il l'a héritée de son daron.` },
      { q: 'C\'est quoi, « for sure » ?', a: `ENZ: Un mot des anciens. On sait pas le traduire. Ils l'ont répété quatre cents millions de fois en une semaine, et puis plus jamais. La prof pense que c'était une prière.` },
      { q: 'Tu fais quoi, avec ta moustache ?', a: `ENZ: J'ai un abonnement à un journal, un avis sur les éoliennes et mal au genou. C'est trop réaliste.` },
      { q: 'Continue comme ça.', end: 1, a: `ENZ: J'ai rien fait.
C'est exactement ce que je veux dire.` }]) },
  } });
ITEMS.qr.use = async () => { if (G.s.room !== 'cockpit') return g("Pas ici. Je scanne ça dans le vaisseau, au calme."); await finActe2(); };
X('qr', 'tel', () => ITEMS.qr.use());
R('carte', { name: 'Carte de la galaxie', bg: 'carte', music: 'route', noHero: true, walk: [[0, 0], [1920, 0], [1920, 884], [0, 884]], hs: {
  tv: { n: 'Planète BFMétéorite', r: [140, 60, 440, 500], exit: () => vol('tv'), dv: 'go', look: "La planète de l'info en continu. Il n'y a pas d'atmosphère, mais il y a une ambiance." },
  ass: { n: 'Palais-Bourbon-Nébuleuse', r: [1310, 60, 480, 490], exit: () => vol('ass'), dv: 'go', look: "L'Assemblée galactique. 577 élus, un bouton." },
  file: { n: "Planète de la File d'Attente", r: [80, 610, 560, 274], exit: () => vol('file'), dv: 'go', look: "Une planète entièrement recouverte par une queue. Vue de l'espace, elle a l'air organisée." },
  camp: { n: 'Arrakech, camping des Sables Mouvants', r: [1370, 580, 440, 304], exit: () => vol('camp'), dv: 'go', look: "Arrakech. Planète de sable, de vers géants et de soirées karaoké." },
  peage: { n: 'Péage de la Voie Lactée', r: [650, 310, 620, 460], exit: () => vol('peage'), dv: 'go', look: "Le péage. L'aire. Le sandwich. Le désespoir." },
  retour: { n: 'retour au cockpit', r: [1110, 800, 220, 84], exit: 'cockpit', look: "Retour au tableau de bord." } } });
async function vol(l) { const v = F.loc !== l; F.loc = l; if (v) { sfx('hum'); if (Math.random() < .5) await D(pick1([`PQ: Cap sur ${LIEU[l]}. Temps de trajet : trois chansons et une dispute.`, `ENZ: On est bientôt arrivés ?\nOn vient de partir.\nENZ: Et là ?`, `PQ: Décollage. Si quelqu'un doit aller aux toilettes, je préfère ne pas être au courant.`, `N: Le Découvert Autorisé franchit la vitesse de la lumière. De la lumière du frigo.`])); } return LAND[l][0]; }

/* ===================== PÉAGE ===================== */
const SCHRO2 = [
  { q: 'Votre boutique n\'était pas dans la station ?', a: `SCH: Elle y est. Elle est aussi ici. Le bail est flou.` },
  { q: 'Où sont les quatre quarts ?', a: `SCH: Barbe-Bulle avait quatre associés. Un qui PARLE, un qui GOUVERNE, un qui ATTEND… et une qui l'a mis au monde.
SCH: Le premier donne son avis sur tout. Le deuxième dit tout et son contraire. Le troisième fait la queue. La quatrième fait des gâteaux.` },
  { q: 'Comment on arrête un fantôme par abonnement ?', a: `SCH: Un fantôme classique, on lui donne la paix. Un abonnement… il faut le RÉSILIER.
C'est tout ?
SCH: « C'est tout », dit-il. Des civilisations entières ont disparu dans un service client.` },
  { q: 'Un conseil pour l\'Assemblée ?', a: `SCH: Pour gouverner, présente-toi avec un costume et aucune idée. Et pour les mots magiques : « en même temps ».` },
  { q: 'Un conseil pour la télé ?', a: `SCH: Là-bas, avoir raison ne sert à rien. Il faut avoir RÉPLIQUE. Perds quelques débats : on n'apprend la mauvaise foi qu'en la subissant.` },
  { q: 'Un conseil pour la File ?', a: `SCH: Dis-leur qu'une nouvelle caisse ouvre. Et souviens-toi : la langue française est pleine de mots à double fond. « Galette ». « Enceinte ». Penses-y la nuit.` },
  { q: 'Un conseil pour le camping ?', a: `SCH: Celui qu'on appelle solitaire l'est rarement par choix. Trouve-lui quelqu'un. Même en caoutchouc.` },
  { q: 'Merci, madame.', end: 1, a: `SCH: De rien, et de tout.` }];
R('peage', { name: 'Péage de la Voie Lactée', bg: 'bg_peage', music: 'route', act: 2, walk: [[330, 735], [430, 712], [540, 712], [700, 795], [1500, 780], [1560, 850], [1300, 884], [560, 884], [430, 850], [330, 790]], sc: [780, 300, 884, 390], fx: [['flick', 380, 300, 280, 'rgba(255,90,70,1)'], ['glow', 1010, 520, 150, 'rgba(255,240,170,1)'], ['dust', 14, '200,210,255']], entry: { def: [640, 870, 'r'], schro: [1540, 830, 'l'], cockpit: [640, 870, 'r'] },
  first: `Un péage. Sur la Voie Lactée. Ils ont mis un péage sur la VOIE LACTÉE.
MIR: 49,30. Appoint seulement.`,
  props: { ship: { n: 'le Découvert Autorisé', img: 'prop_ship', x: 285, y: 878, h: 215, exit: 'cockpit', at: [430, 838, 'l'], look: "Mon vaisseau. À côté des poubelles, il se fond dans le décor." } },
  hs: {
    distrib: { n: 'distributeur de sandwichs', r: [165, 460, 150, 250], at: [345, 748, 'l'], look: () => g(F.curlos ? "Le distributeur. Il me regarde différemment depuis que je l'ai bousculé." : "Un sandwich « Fraîcheur » dont la date de péremption est écrite en chiffres romains. Et un paquet de Curlos orange, bloqué contre la vitre, à un millimètre de la liberté."), use: "Il ne prend que les cartes « AutoVie Premium ». Le paquet de Curlos est là, coincé, prêt à tomber. Il suffirait d'une petite… impulsion.",
      push: async () => { if (F.curlos) return g("On ne pousse pas deux fois la même machine. C'est du harcèlement."); F.curlos = 1; shake(10); await wait(400); give('curlos'); await D(`CLONK. Un paquet de Curlos !
C'est la première fois que je gagne contre une machine.
PQ: Je m'en souviendrai, capitaine.`); }, pull: () => ROOMS.peage.hs.distrib.push() },
    poubelle: { n: 'poubelle', r: [90, 600, 100, 140], look: "La poubelle est pleine. Le tri est respecté : tout est du même côté de la planète." },
    aire: { n: 'station-service', r: [230, 130, 350, 430], at: [500, 820, 'l'], look: ["« Aire de la Voie Lactée ». Fermée pour travaux. Travaux arrêtés pour cause de fermeture.", "Par la vitre, je vois des cartes postales, des couteaux Laguiole et un jeu de société sur le thème de l'attente."] },
    table: { n: 'table de pique-nique', r: [430, 590, 220, 90], look: "Une table de pique-nique. Des cœurs gravés : « Lulu + Momo ». En dessous : « Momo + personne »." },
    cabine: { n: 'cabine', r: [950, 400, 200, 300], look: "Une cabine de péage. Il y a une personne dedans. En 2526, c'est considéré comme une attraction touristique." },
    barriere: { n: () => F.peageOk ? 'barrière levée' : 'barrière', r: [1000, 590, 260, 90], pri: .5, at: [1130, 790, 'b'], look: () => g(F.peageOk ? "La barrière est levée ! Vive la lutte finale !" : "La barrière. Rouge, blanche et définitive."), use: () => D(`MIR: On touche pas à la barrière. Elle est plus syndiquée que vous.`), on: { gilet: () => ROOMS.peage.actors.mir.on.gilet() } },
    galaxie: { n: 'galaxie', r: [1000, 50, 600, 240], look: "La galaxie. Cent milliards d'étoiles, trois sorties, dont une fermée." },
    rideau: { n: 'rideau de perles', r: [1640, 440, 140, 270], at: [1540, 830, 'r'], exit: () => { F.schroIci = 1; return 'schro'; }, look: "Une porte sans mur, avec un rideau de perles. Je connais cette odeur d'encens et de batterie au lithium." },
  },
  actors: {
    mir: { c: 'MIR', x: 1027, y: 582, h: 130, behind: 1, at: [1100, 800, 'l'], look: "Mireille. Elle tricote une écharpe depuis qu'on lui a annoncé son remplacement par une machine. L'écharpe fait quatre kilomètres.",
      on: { gilet: async () => { if (F.peageOk) return D(`MIR: C'est bon, c'est levé. On va pas y passer la nuit.`); await D(`J'enfile mon gilet fluo.
*wait 500
MIR: …
MIR: C'est une opération péage gratuit ?
Euh… oui ? OUI ! C'est une opération péage gratuit !
MIR: AH ! Ça faisait LONGTEMPS ! Je lève, camarade !
*set peageOk
*sfx tada
CRI: (klaxons) OUAIIIIS ! LIBERTÉÉÉ !
MIR: J'adore quand c'est politique. D'habitude, les gens me demandent juste le chemin des toilettes.`); F.peageOk = 1; }, photo: `MIR: Vous avez une tête à payer en plusieurs fois.`, bracelet: `MIR: Oh pardon, monsieur le Président ! Mais c'est 49,30 quand même.`, '*': `MIR: On prend pas ça. On prend l'appoint, ou on prend racine.` },
      talk: () => tree('mir', [
        { q: 'On peut passer ? On est poursuivis par un spectre.', a: `MIR: C'est 49,30.
Mais il va nous TUER !
MIR: Alors ce sera 49,30, et une couronne.` },
        { q: 'Vous acceptez quoi, comme paiement ?', a: `MIR: L'appoint, la carte AutoVie, ou un mouvement social.
Un mouvement social ?
MIR: Quand y a des gens en gilet, on lève. C'est la tradition. On sait plus d'où ça vient. Mais une fois, y a très longtemps, paraît qu'on n'a pas levé. Et on se souvient encore du bruit.` },
        { q: 'Pourquoi payer pour une route déjà payée ?', do: async () => { await D(`MIR: …
*wait 700
MIR: Vous savez que vous êtes le premier à demander ? Attendez, j'appelle le siège.
*sfx ring
MIR: Ils ont raccroché. Et maintenant, ils savent où j'habite.`); } },
        { q: 'Et votre écharpe ?', a: `MIR: Je m'arrête quand on me donne des nouvelles de ma prime. Elle fait le tour de la planète. Deux fois.` },
        { q: 'Bonne route. Enfin, à nous.', end: 1, a: `MIR: Bonne route. Pause toutes les deux heures-lumière.` }]) },
    solene: { c: 'SOL', x: 810, y: 850, if: () => F.peageOk && !F.solPeage, look: "Solène Éclipse, adossée à rien, avec style.", talk: async () => { await D(`SOL: Pas mal, le coup du gilet. Je commence à te prendre au sérieux. C'est-à-dire que je te surveille.
Vous me suivez ?
SOL: J'enquête sur Barbe-Bulle depuis cinq ans. Il doit quelque chose à… certaines personnes.
SOL: Ses associés : l'éditorialiste Jean-Michel AVIS, chez BFMétéorite. Le Président MICRON, à l'Assemblée. Un certain Kévin DAY-ONE, en tête de la File d'Attente. Et sa propre MÈRE, qui tient un camping.
Et vous, vous allez faire quoi ?
SOL: Te laisser faire tout le travail. Ça s'appelle le management.`); F.solPeage = 1; await g("Elle est partie. J'ai cligné des yeux, elle est partie. Je clignerai moins, la prochaine fois."); } },
  } });

/* ===================== BFMÉTÉORITE : LOGE ===================== */
R('tvloge', { name: 'BFMétéorite, les loges', bg: 'bg_tvloge', music: 'tele', act: 2, walk: [[275, 862], [360, 847], [610, 843], [740, 775], [1180, 775], [1560, 810], [1700, 865], [1690, 884], [600, 884], [622, 868], [275, 872]], sc: [770, 335, 884, 430], fx: [['flick', 800, 300, 230, 'rgba(255,50,60,1)'], ['glow', 240, 480, 300, 'rgba(255,220,150,1)'], ['dust', 12]], entry: { def: [1660, 868, 'l'], tvplateau: [795, 790, 'f'], tvregie: [1200, 800, 'f'] },
  fg: [{ z: 880, p: [[527, 604], [540, 592], [582, 588], [590, 600], [586, 624], [574, 633], [568, 639], [588, 640], [600, 654], [598, 676], [588, 735], [578, 756], [573, 770], [565, 797], [560, 812], [545, 818], [520, 822], [490, 827], [489, 838], [498, 846], [501, 895], [530, 902], [556, 918], [560, 930], [540, 946], [480, 954], [420, 948], [392, 930], [396, 915], [420, 904], [447, 898], [452, 850], [457, 838], [463, 828], [447, 828], [430, 876], [420, 880], [376, 884], [370, 896], [360, 901], [320, 886], [317, 872], [368, 855], [384, 816], [376, 808], [373, 798], [366, 785], [370, 770], [388, 762], [381, 735], [366, 727], [366, 716], [382, 711], [460, 725], [466, 734], [464, 742], [475, 752], [482, 712], [490, 680], [500, 650], [512, 643], [550, 637], [553, 632], [530, 629], [525, 618]], t: [[[400, 819], [438, 828], [421, 864], [395, 855], [386, 852]], [[399, 744], [440, 747], [455, 746], [400, 761]]] }],
  first: `BFMétéorite. L'information en continu, la vérité en intermittence.
CIN: TOI ! T'es qui ? T'es un invité ? T'es un expert ? T'es un cadavre ? T'as un teint de cadavre !`,
  hs: {
    miroir: { n: 'miroir de maquillage', r: [60, 310, 350, 330], at: [318, 866, 'b'], look: "Un miroir entouré d'ampoules. Il ne ment pas, il négocie." },
    rouges: { n: 'rouges à lèvres', r: [270, 610, 80, 70], pri: .4, at: [365, 866, 'l'], look: "Une rangée de rouges à lèvres. « Baiser de Plateau ». « Démenti Formel ». « Aveu Partiel ».", take: async () => { if (F.rouge) return g("Un seul suffit. Je ne vais pas faire toute la rédaction."); if (!F.curlosOk) return D(`CIN: PAS TOUCHE à mes rouges ! Je suis en CRISE ! Il me faut de l'ORANGE, pas du ROUGE !`); F.rouge = 1; G.hero.pose = 'reach'; await wait(300); give('rouge'); await D(`CIN: Prends, mon chou. Ça tient au vent, aux larmes et aux commissions d'enquête.`); } },
    costumes: { n: 'portant à costumes', r: [900, 460, 250, 280], at: [1085, 792, 'b'], look: "Des costumes pour toutes les situations : ministre, repenti, sosie de ministre, expert en tout, expert en rien.", take: async () => { if (F.costume) return g("Un costume, ça va. Deux, c'est un cabinet."); if (!F.curlosOk) return D(`CIN: On ne touche PAS aux costumes tant que j'ai pas réglé mon problème d'ORANGE !`); F.costume = 1; G.hero.pose = 'reach'; await wait(300); give('costume'); await D(`CIN: Le bleu marine ! Avec ça, tu peux nier n'importe quoi. Il a été porté par quatre mis en examen.`); } },
    casques: { n: 'casques', r: [930, 395, 230, 70], look: "Des casques d'astronaute, de moto et de clown. Le plateau de ce soir s'annonce équilibré." },
    porte: { n: 'plateau', r: [700, 340, 195, 420], at: [800, 785, 'b'], exit: () => { sfx('door'); return 'tvplateau'; }, look: "La porte du plateau. La lumière rouge veut dire « silence ». Personne ne l'a jamais respectée." },
    escalier: { n: 'régie', r: [1170, 270, 330, 520], at: [1230, 800, 'b'], exit: () => { sfx('step'); return 'tvregie'; }, look: "L'escalier de la régie. C'est là-haut qu'on décide de ce qui est grave." },
    cafe: { n: 'thermos', r: [1460, 530, 90, 130], look: "Un café tellement réchauffé qu'il a des souvenirs." },
    sas: { n: 'sas (vaisseau)', r: [1745, 330, 160, 520], at: [1690, 872, 'r'], exit: () => { sfx('door'); return 'cockpit'; }, look: "Le sas. Derrière, mon vaisseau, garé en double orbite." },
  },
  actors: {
    crump: { c: 'CRU', x: 470, y: 884, h: 420, look: ["Donald Crump, promoteur galactique et candidat à tout. AV: Je précise : Crump. Avec un C. Comme « Coïncidence ».", "Il est orange, mais pas assez à son goût. C'est aussi son programme."], at: [650, 878, 'l'],
      on: { curlos: () => ROOMS.tvloge.actors.cindy.on.curlos(), '*': `CRU: C'est petit. C'est très petit. J'en ai des beaucoup plus gros.` },
      talk: () => tree('crump', [
        { q: 'Vous êtes invité ce soir ?', a: `CRU: Je suis TOUJOURS invité. Je suis le meilleur invité. Les autres invités pleurent quand ils me voient. Des larmes énormes. Magnifiques.` },
        { q: 'Vous voulez vraiment acheter Groenlune ?', a: `CRU: J'ai déjà fait l'offre. Très généreuse. Ils ont dit non. En danois. C'est du oui, en danois.
CRU: Il y a de la glace. Moi, je mets de la glace dans mes sodas. C'est de la GÉOPOLITIQUE.` },
        { q: 'On vous a remis un prix de la paix ?', a: `CRU: Le plus grand. Par une fédération de FOOT. J'ai arrêté huit guerres. Dont trois qui n'avaient pas commencé. Et une que j'avais commencée.` },
        { q: 'Vous avez les mains… petites.', a: `CRU: FAUX ! C'est le monde qui est trop grand ! On va le réduire !` },
        { q: 'Bonne émission.', end: 1, a: `CRU: Elle sera bonne. J'ai déjà vu l'audience. Elle n'existe pas encore, mais je l'ai vue.` }]) },
    cindy: { c: 'CIN', x: 960, y: 868, look: "Cindy Bistouri, cheffe maquilleuse. Son visage n'a pas bougé depuis 2519. Le reste compense.",
      on: { curlos: async () => { if (F.curlosOk) return; await D(`CIN: C'est quoi, ça ?
Des Curlos. Goût orange.
CIN: Pas goût orange, mon chou… COULEUR ORANGE !
*sfx splash
N: Cindy écrase le paquet, souffle sur sa main et tapote. Le nuage retombe. Donald Crump rayonne comme une centrale mal entretenue.
CRU: C'est le plus bel orange. Les gens pleurent. Même les oranges pleurent.
CIN: Tu m'as SAUVÉ la soirée ! Sers-toi, mon chou : costumes, rouges à lèvres, tout ce que tu veux !`); lose('curlos'); F.curlosOk = 1; }, photo: `CIN: Aïe aïe aïe. Je peux rattraper un nez. Je peux pas rattraper un destin.`, livre2: `CIN: Oh, un livre ! Avec ta TÊTE dessus ! Donc t'es un expert ! Va voir Laurence, sur le plateau. Et mets une écharpe !`, '*': `CIN: Ça ne va pas avec ton teint. Rien ne va avec ton teint.` },
      talk: () => tree('cindy', [
        { q: 'Un problème ?', if: () => !F.curlosOk, keep: 1, a: `CIN: UN DRAME ! Plus de fond de teint « Mandarine Présidentielle » ! Rupture de stock ! Et l'invité passe dans dix minutes !
CIN: Il me faut quelque chose d'ORANGE. D'un orange qui n'existe pas dans la nature. En POUDRE !` },
        { q: 'Comment on passe à l\'antenne ?', a: `CIN: Faut être expert. Pour être expert, faut un LIVRE avec ta tête dessus, et une ÉCHARPE ROUGE.
Et des diplômes ?
CIN: Hihihi. T'es mignon.` },
        { q: 'Où trouver une écharpe rouge ?', a: `CIN: Toutes les miennes sont en plateau. Mais les politiques en ont ! Surtout les anciens. Quand on n'a plus de pouvoir, on a froid au cou.` },
        { q: 'Qui est Jean-Michel Avis ?', a: `CIN: LA star. Il a un avis sur tout, il n'a jamais perdu un débat. On dit que c'est son oreillette qui pense. Moi, je maquille la tête, je regarde pas dedans.` },
        { q: 'À tout à l\'heure.', end: 1, a: `CIN: Hydrate-toi ! Ou meurs beau !` }]) },
  } });

/* ===================== DUELS DE MAUVAISE FOI ===================== */
const FOI = [
  ["Vos chiffres sont faux, je les ai sous les yeux !", "Toutes les études prouvent le contraire de ce que vous dites !", "Les chiffres, on leur fait dire ce qu'on veut. Surtout les vrais."],
  ["Vous n'avez pas répondu à ma question !", "Répondez par oui ou par non, une fois dans votre vie !", "Excellente question. Je vous remercie de me l'avoir évitée."],
  ["Vous disiez exactement l'inverse il y a six mois !", "J'ai ici une vidéo de vous qui affirme le contraire !", "Moi, j'évolue. Les huîtres, elles, ne changent jamais d'avis."],
  ["Vous êtes déconnecté des vraies gens !", "Connaissez-vous seulement le prix d'un pain au chocolat ?", "Je connais très bien le peuple : il me sert à table."],
  ["Avec ces idées-là, on sait très bien où ça mène !", "L'Histoire vous jugera, monsieur !", "Et vous, en 1981, vous étiez où ?"],
  ["Laissez-moi parler, je ne vous ai pas interrompu !", "Puis-je, oui ou non, terminer ma phrase ?!", "Je ne vous coupe pas, je vous abrège. C'est un service public."],
  ["Vos propos sont inadmissibles !", "Vous devriez avoir honte de dire ça à l'antenne !", "On ne peut plus rien dire ! Je le répète ici tous les soirs depuis douze ans."],
  ["Vous n'y connaissez strictement rien !", "Quelles sont vos compétences pour en parler ?", "Justement : je viens sans préjugés, sans diplôme et sans notes."]];
const NULLES = ["Ah ouais ? Eh ben… votre mère !", "Je… euh… c'est celui qui dit qui est.", "Je peux appeler un ami ?"];
const POL = { PO1: { n: 'Éric Grognasse', intro: "PO1: Avant, c'était mieux. Avant quoi ? AVANT ! Tout ! Même l'avenir !", win: "PO1: C'est… c'est un scandale ! C'était mieux quand je gagnais !", lose: "PO1: HA ! Encore une victoire du bon sens, que je suis seul à posséder !", w: "PO1: Rrrrgh… mon médecin m'interdit de réfléchir !" }, PO2: { n: 'Ségolène Soupir', intro: "PO2: *soupir* Je vais essayer d'employer des mots simples. Pour vous. *soupir*", win: "PO2: *soupir* On ne débat pas avec des gens qui… gagnent.", lose: "PO2: *soupir* Voilà. C'était couru d'avance. Je l'avais écrit dans mon livre.", w: "PO2: *soupir* …C'est plus compliqué que ça. *soupir*" }, PO3: { n: 'Tancrède Pivot-Agile', intro: "PO3: Hello hello ! On va disrupter ce débat, OK ? Je partage mon écran.", win: "PO3: OK, je prends le feedback. J'ai échoué VITE. C'est une victoire.", lose: "PO3: Boum ! Gros learning pour toi, champion !", w: "PO3: Euh… on peut reprendre ça en one-to-one ?" } };
const rip = () => { if (!G.s.f.rip) G.s.f.rip = []; return G.s.f.rip; }, att = () => { if (!G.s.f.att) G.s.f.att = []; return G.s.f.att; };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
async function reponse(k, champ) { const known = rip().filter(x => x !== k), good = FOI[k][2]; let o = shuffle(known).slice(0, 5).map(x => FOI[x][2]); if (rip().includes(k)) { o.push(good); G.expect = good; } o = shuffle(o); o.push(pick1(NULLES)); const i = await choose(o); G.expect = null; await say('G', o[i]); return o[i] === good; }
async function duel(code) {
  const P = POL[code]; await appear('adv', { c: code, x: 1130, y: 850, h: 440, z: 600, behind: 1 }); await D(P.intro); let me = 0, him = 0, first = true; const used = [];
  await D(`CLA: Trois points pour gagner. Pas de faits, pas de sources. Messieurs-dames : MAUVAISE FOI !`);
  while (me < 3 && him < 3) {
    if (first) { let pool = FOI.map((_, i) => i).filter(i => !used.includes(i)); if (!pool.length) { used.length = 0; pool = FOI.map((_, i) => i); } const neu = pool.filter(i => !att().includes(i)); const k = pick1(neu.length && Math.random() < .7 ? neu : pool); used.push(k); await say(code, FOI[k][0]); if (!att().includes(k)) att().push(k); if (await reponse(k)) { me++; await D(P.w); sfx('crowd'); } else { him++; sfx('err'); await say(code, "Vous voyez ? Il n'a rien à répondre !"); } }
    else { const l = shuffle(att()).slice(0, 5), o = l.map(i => FOI[i][0]); o.push("Je… passe mon tour."); G.expect = o[Math.max(0, l.findIndex(i => !rip().includes(i)))]; const i = await choose(o); G.expect = null; await say('G', o[i]); if (i === l.length) { await say(code, "Quel aveu !"); } else { const k = l[i]; const neuf = !rip().includes(k); if (neuf || Math.random() < .45) { await say(code, FOI[k][2]); if (neuf) { rip().push(k); toast('Réplique apprise ! (' + rip().length + (EASY() ? '/4)' : '/8)')); sfx('pick'); } him += neuf && him >= 2 ? 0 : 1; if (neuf && him >= 2) await D(`CLA: Oh la belle réplique ! Mais on l'a déjà entendue hier. Point refusé.`); } else { me++; await D(P.w); sfx('crowd'); } } }
    first = !first; UI.toast && toast(`Gontran ${me} — ${him} ${P.n}`); }
  if (me >= 3) { F.wins = (F.wins || 0) + 1; sfx('tada'); await D(P.win); } else await D(P.lose);
  vanish('adv'); if (rip().length >= (EASY() ? 4 : 8) && F.wins >= 1 && !F.pretAvis) { F.pretAvis = 1; await D(`CLA: Vous connaissez toutes les ficelles, maintenant. Vous êtes prêt pour… LUI.
CLA: Demandez-moi Jean-Michel Avis. Et prévenez votre famille.`); } else if (!F.pretAvis) await D(`CLA: Vous maîtrisez ${rip().length} réplique${rip().length > 1 ? 's' : ''} sur ${EASY() ? 4 : 8}${F.wins ? '' : ', et zéro victoire'}. Revenez quand vous serez insupportable.`);
}
async function duelAvis() {
  await appear('adv', { c: 'AVI', x: 1130, y: 850, h: 440, z: 600, behind: 1 }); await D(`AVI: Bonsoir. J'ai un avis.
Sur quoi ?
AVI: Peu importe.
CLA: Quatre points pour gagner. Jean-Michel Avis est invaincu depuis 4 212 émissions !`);
  let me = 0, him = 0; for (const k of shuffle(FOI.map((_, i) => i))) {
    if (me >= 4 || him >= 3) break; if (me === 3 && !F.sabot) { await D(`AVI: Un instant… on me dit dans l'oreillette…
*sfx bip
AVI: « Monsieur, votre argument est une pomme de terre avec un chapeau. »
CRI: OOOOOH !
CLA: IMPARABLE ! Victoire de Jean-Michel Avis !
Mais ça ne veut RIEN DIRE !
AVI: Justement.`); F.oreillette = 1; vanish('adv'); return g("Il triche ! Quelqu'un lui souffle tout dans l'oreillette. Et l'oreillette, ça se branche quelque part… en régie."); }
    if (me === 3 && F.sabot) { await D(`AVI: Un instant… on me dit dans l'oreillette…
*sfx ring
AVI: « Votre appel est important pour nous. Votre temps d'attente est estimé à… quatre ans. »
CLA: …Jean-Michel ?
AVI: « Pour parler à un conseiller, tapez dièse. » Dièse. DIÈSE ! Pourquoi je n'arrête pas de dire DIÈSE ?!
CRI: HAHAHAHA !`); me++; break; }
    await say('AVI', FOI[k][1]); if (await reponse(k)) { me++; sfx('crowd'); await say('AVI', pick1(["Hum. C'est… un point de vue.", "Je… je n'avais pas d'avis là-dessus !", "Coupez ! Coupez ! Ah, on est en direct ?"])); } else { him++; sfx('err'); await say('AVI', pick1(["Affligeant. Et je m'y connais.", "Voilà. Silence radio. À la télé, c'est grave."])); }
    toast(`Gontran ${me} — ${him} Jean-Michel Avis`); }
  if (me >= 4) { await D(`CLA: INCROYABLE ! Jean-Michel Avis est BATTU ! Il n'a plus… il n'a plus d'AVIS !
AVI: Je… je ne sais pas. JE NE SAIS PAS ! C'est la première fois que je dis cette phrase ! C'est… reposant.
AVI: Tenez. Ma carte de presse. Derrière, il y a un quart de QR code. Barbe-Bulle me l'avait confié quand j'étais son directeur de la communication.
Vous faisiez quoi, pour lui ?
AVI: Je disais « révolution ». Tous les jours. Pendant onze ans.`); sfx('tada'); vanish('adv'); F.avis = 1; await quart('q1'); } else { await D(`AVI: Vous étiez un adversaire. C'est le mot : « étiez ».
CLA: Revenez quand vous voulez, l'humiliation est gratuite.`); vanish('adv'); }
}
R('tvplateau', { name: 'Plateau « Alerte Info »', bg: 'bg_tvplateau', music: 'tele', act: 2, walk: [[600, 884], [1300, 850], [1640, 830], [1700, 884]], sc: [820, 370, 884, 430], fx: [['flick', 900, 270, 330, 'rgba(255,40,50,1)'], ['glow', 790, 480, 260, 'rgba(255,170,60,1)'], ['dust', 14]],
  fg: [{ z: 700, p: [[495, 702], [620, 672], [900, 645], [1200, 652], [1325, 685], [1285, 830], [900, 812], [680, 905], [540, 885]] }], entry: { def: [1660, 860, 'l'] },
  first: `CLA: ALERTE INFO ! Quelqu'un vient d'entrer sur le plateau ! On ne sait pas qui, on ne sait pas pourquoi, mais on en parle pendant quatre heures !`,
  hs: {
    mur: { n: 'mur d\'images', r: [430, 230, 740, 390], look: ["Une planète qui explose. C'est l'illustration de la météo.", "« ALERTE INFO ». Je me suis approché : c'est peint. Ils ne l'éteignent jamais."] },
    bureau: { n: 'bureau du débat', r: [495, 650, 830, 230], look: "Le bureau du débat. En verre, pour qu'on voie bien que personne n'a de notes." },
    camera: { n: 'caméra', r: [140, 460, 380, 420], look: "La caméra. Elle grossit de cinq kilos et rétrécit de dix points de QI." },
    gradins: { n: 'gradins', r: [1200, 490, 440, 280], look: "Le public : huit chaises vides. Les applaudissements viennent d'une clé USB." },
    porte: { n: 'loges', r: [1700, 420, 170, 330], at: [1670, 850, 'r'], exit: () => { sfx('door'); return 'tvloge'; }, look: "Retour aux loges, et à la réalité. Enfin, aux loges." } },
  actors: { clash: { c: 'CLA', x: 790, y: 850, h: 440, z: 600, behind: 1, at: [1420, 868, 'l'], look: "Laurence Clash. Elle ne pose pas des questions, elle les lance.",
    on: { livre2: async () => { F.x_livre = 1; await D(F.x_echarpe ? `CLA: Un livre avec votre tête dessus, ET l'écharpe !` : `CLA: « Ma Vérité ». Un livre avec votre visage. Bien, ça fait la moitié d'un expert. Il manque l'écharpe rouge.`); await expert(); }, echarpe: async () => { F.x_echarpe = 1; await D(F.x_livre ? `CLA: L'écharpe rouge ! Maintenant, vous faites autorité.` : `CLA: L'écharpe rouge ! C'est un début. Mais sans LIVRE à votre nom, vous n'êtes qu'un homme enrhumé.`); await expert(); }, livre: `CLA: Il n'y a pas votre nom dessus. Pas votre tête. Donc vous l'avez peut-être LU. C'est disqualifiant.`, motion: `CLA: Oh, un scoop ! Voyez ça avec la régie, là-haut. Jean-Direct en fera une indigestion.`, '*': `CLA: Pas de placement de produit sans contrat !` },
    talk: async () => { if (!F.expert) return tree('clash', [
      { q: 'Je voudrais participer à un débat.', a: `CLA: Vous êtes expert ?
En quoi ?
CLA: Ça, c'est secondaire. Vous avez un LIVRE avec votre tête sur la couverture ? Une ÉCHARPE ROUGE ?
Non.
CLA: Alors vous êtes un TÉMOIGNAGE. Les témoignages, c'est après minuit, dans le noir, avec la voix modifiée.` },
      { q: 'Je cherche Jean-Michel Avis.', a: `CLA: LE Jean-Michel Avis ? Il n'accepte de débattre qu'avec des experts confirmés. Il faut d'abord battre nos chroniqueurs. C'est la chaîne alimentaire.` },
      { q: 'Vous vérifiez vos informations ?', a: `CLA: Bien sûr. Après.` },
      { q: 'Au revoir.', end: 1, a: `CLA: Restez avec nous ! Dans un instant : votre départ, analysé par nos experts.` }]);
      const o = []; const L = []; if (F.pretAvis && !F.avis) { o.push('Je veux affronter Jean-Michel Avis !'); L.push('AVIS'); } for (const k in POL) { o.push('Un débat contre ' + POL[k].n + '.'); L.push(k); } o.push('Rappelez-moi les règles.', 'Pas maintenant.');
      if (F.avis) return D(`CLA: Depuis votre victoire, plus personne ne veut débattre avec vous. Ils disent que vous écoutez les questions.`);
      const i = await choose(o); await say('G', o[i]); if (L[i] === 'AVIS') return duelAvis(); if (L[i]) return duel(L[i]);
      if (o[i][0] === 'R') await D(`CLA: Votre adversaire vous attaque : trouvez LA réplique de mauvaise foi qui convient. Puis c'est à vous d'attaquer.
CLA: Vous ne connaissez pas la bonne réplique ? Lancez l'attaque vous-même : il vous montrera comment on s'en sort. On n'apprend qu'en perdant. C'est aussi vrai en amour.`); } } } });
async function expert() { if (F.x_livre && F.x_echarpe && !F.expert) { F.expert = 1; lose('livre2', 'echarpe'); sfx('tada'); await D(`CLA: Mesdames, messieurs, accueillons notre nouvel EXPERT : Gontran Lagrange !
Expert en quoi ?
CLA: On verra selon l'actu. Quand vous voulez débattre, faites-moi signe !`); } }
X('livre', 'photo', async () => { await D(`Je colle ma photo sur la couverture…
« Ma Vérité », par Gontran Lagrange. Neuf cents pages. J'ai l'air de l'avoir écrit, et surtout, de l'avoir vécu.`); lose('livre', 'photo'); give('livre2'); });

/* ===================== RÉGIE ===================== */
R('tvregie', { name: 'La régie', bg: 'bg_tvregie', music: 'tele', act: 2, walk: [[355, 884], [365, 925], [432, 906], [520, 860], [1180, 815], [1640, 820], [1680, 884]], sc: [810, 370, 884, 430], fx: [['glow', 800, 320, 420, 'rgba(120,170,255,1)'], ['static', 390, 160, 90, 90], ['static', 620, 440, 90, 80], ['dust', 10]], entry: { def: [1640, 840, 'l'] },
  first: `REG: On est en DIRECT ! On est TOUJOURS en direct ! Je n'ai pas dormi depuis la canicule ! Laquelle ? TOUTES !`,
  hs: {
    ecrans: { n: 'mur d\'écrans', r: [370, 150, 900, 390], look: ["Vingt-quatre écrans. Le même débat, sous vingt-quatre angles. Aucun n'est bon.", "Un écran montre une planète en paix. Il y a un post-it dessus : « NE PAS DIFFUSER, risque de zapping »."] },
    console: { n: 'console', r: [350, 550, 880, 200], look: "Trois cents boutons. Il y en a un, usé jusqu'à la corde : « INQUIÉTER ».", use: () => F.scoop ? D(`J'appuie sur « INQUIÉTER ».
*sfx alarm
N: Quelque part, douze millions de personnes stockent des pâtes.`) : D(`REG: TOUCHE PAS ! C'est moi qui appuie ! C'est la seule chose que je contrôle dans ma VIE !`) },
    baie: { n: 'baie de câblage', r: [130, 250, 210, 640], at: [390, 932, 'l'], look: "Une baie de câblage. Une prise est étiquetée « OREILLETTE J.-M. AVIS », branchée sur « INTELLIGENCE ARTIFICIELLE, version gratuite ».", use: async () => { if (!F.oreillette) return g("Je ne vais pas débrancher des câbles au hasard. J'ai déjà un frigo que ça a fâché."); if (!F.scoop) return D(`REG: HÉ ! On ne touche pas aux câbles ! Il faudrait que je quitte mon poste, et je ne quitte mon poste que pour un SCOOP !`); await g("Il me faudrait un son à lui envoyer à la place. Un truc qui vide le cerveau. Que j'aurais sur moi. Genre… une musique d'attente."); },
      on: { tel: async () => { if (F.sabot) return g("C'est déjà branché. Il va attendre longtemps."); if (!F.oreillette) return g("Pourquoi j'appellerais une armoire ?"); if (!F.scoop) return D(`REG: HÉ ! Personne ne touche à ma baie tant que je suis là ! Et je suis là depuis 2521 !`); G.hero.pose = 'reach'; await D(`Je débranche l'IA, et je branche mon téléphone. J'appelle France Travail.
*sfx ring
RV: Bienvenue chez France Travail Galactique ! Votre appel est important pour nous…
Parfait. Quatre ans d'attente garantis, directement dans le cerveau de Jean-Michel Avis.`); F.sabot = 1; } } },
    casques: { n: 'casques audio', r: [0, 330, 115, 400], at: [500, 872, 'l'], look: "Des casques. J'en approche un : on entend quelqu'un pleurer. C'est l'ambiance de la matinale." },
    etagere: { n: 'étagère de cassettes', r: [1310, 230, 210, 300], look: ["Les archives. « Grèves 2519 ». « Grèves 2520 ». « Grèves 2521 (très bon cru) ».", "« Marronniers : la rentrée, la neige, le prix du beurre. » Il y a de quoi tenir jusqu'à la mort du soleil."] },
    pizza: { n: 'pizza froide', r: [1350, 560, 150, 100], look: "Une pizza froide. Elle est là depuis plus longtemps que le stagiaire.", take: "J'ai des principes. Ils sont fragiles, mais pas à ce point-là." },
    porte: { n: 'sortie (loges)', r: [1620, 290, 220, 510], at: [1660, 850, 'r'], exit: () => { sfx('door'); return 'tvloge'; }, look: "La sortie." } },
  actors: { reg: { c: 'REG', x: 1000, y: 860, if: () => !F.scoop, look: "Jean-Direct, réalisateur. Quatre cafés, deux ulcères, une cravate autour du front.",
    on: { motion: async () => { await D(`REG: C'est quoi ?
Une motion de censure. Votée. Contre moi. J'ai été Premier ministre quatorze heures.
*wait 400
REG: …
REG: ÉDITION SPÉCIALE ! ÉDITION SPÉCIALE ! PRÉPAREZ LE BANDEAU ! SORTEZ LES HÉLICOPTÈRES ! TROUVEZ-MOI UN VOISIN QUI N'A RIEN VU !
N: Il court dans le couloir en pleurant de joie. On ne le reverra pas avant soixante-douze heures.`); lose('motion'); F.scoop = 1; }, '*': `REG: C'est un scoop ? NON ? Alors ça n'existe PAS !` },
    talk: () => tree('regie', [
      { q: 'Vous avez l\'air fatigué.', a: `REG: Je dors quand il ne se passe rien ! Et il se passe toujours rien ! Donc on en PARLE !` },
      { q: 'C\'est vous qui soufflez dans l\'oreillette d\'Avis ?', if: () => F.oreillette, a: `REG: CHUT ! C'est l'IA ! Ça passe par la baie, là, à gauche. Personne n'y touche ! Jamais ! Sauf si je sors ! Et je ne sors que pour un SCOOP !` },
      { q: 'C\'est quoi, un bon scoop ?', a: `REG: Une démission ! Un renversement ! Un gouvernement qui TOMBE ! Avec un papier officiel ! Un tampon ! Oh, un TAMPON…` },
      { q: 'Je vous laisse.', end: 1, a: `REG: NE PARTEZ PAS ! Ou alors partez en COURANT, je filme !` }]) } } });

/* ===================== ASSEMBLÉE : HALL ===================== */
R('asshall', { name: 'Salle des Quatre Colonnes', bg: 'bg_asshall', music: 'palais', act: 2, walk: [[200, 870], [430, 825], [760, 775], [1250, 768], [1600, 790], [1655, 865], [1745, 895], [1785, 884], [190, 884]], sc: [765, 330, 884, 430], fx: [['glow', 1130, 560, 260, 'rgba(255,210,110,1)'], ['dust', 22]], entry: { def: [260, 872, 'r'], asshemi: [340, 850, 'f'], assbureau: [1130, 825, 'f'], assbuvette: [1510, 795, 'f'] },
  first: `Le Palais-Bourbon-Nébuleuse. Marbre, dorures et seaux pour les fuites.
CRI: (au loin) HOUUUU ! DÉMISSION ! C'est à qui, ce sandwich ?`,
  hs: {
    sas: { n: 'sas (vaisseau)', r: [0, 170, 130, 660], at: [230, 876, 'l'], exit: () => { sfx('door'); return 'cockpit'; }, look: "Derrière la colonne, le sas qui mène à mon vaisseau. Ils m'ont mis un sabot. Un sabot de cheval : le budget est serré." },
    hemi: { n: 'hémicycle', r: [180, 240, 310, 590], at: [340, 848, 'b'], exit: () => { sfx('door'); return 'asshemi'; }, look: "Les portes de l'hémicycle. C'est ici que bat le cœur de la démocratie. Il fait de l'arythmie." },
    statue: { n: 'statue de la République', r: [640, 310, 190, 460], look: "La République, casque de cosmonaute et sein à l'air. Prête à tout, équipée pour rien." },
    doree: { n: 'bureau du Président', r: [1040, 370, 190, 370], at: [1130, 825, 'b'], look: "Une porte tellement dorée qu'elle paie l'impôt sur la fortune. Enfin, elle payait.", exit: async () => { if (!F.costumeOk) { await D(`HUI: Monsieur. On n'entre pas chez le Président en tenue de… livreur de sushis.
Je livre de tout.
HUI: La tenue correcte est exigée. Costume. Cravate. Un regard de propriétaire.`); return null; } if (F.pm) { await D(`HUI: Le Président est en consultation avec lui-même. Il est d'accord, mais il hésite.`); return null; } sfx('door'); return 'assbureau'; }, on: { costume: () => ROOMS.asshall.actors.hui.on.costume() } },
    buv: { n: 'buvette', r: [1425, 450, 190, 290], at: [1510, 795, 'b'], exit: () => { sfx('door'); return 'assbuvette'; }, look: "La buvette des députés. Le seul endroit du palais où il y a toujours une majorité." },
    seau: { n: 'seau', r: [945, 640, 80, 80], look: "Un seau sous une fuite. Il a été voté en commission. À l'unanimité moins une abstention." },
    banc: { n: 'banc et tracts', r: [1660, 620, 240, 264], at: [1620, 870, 'r'], look: () => g("Un banc couvert de pancartes : « NON », « NON MAIS », et « OUI, MAIS CONTRE ».") },
    portem: { n: 'portemanteau', r: [1590, 470, 100, 310], look: "Un portemanteau. Chacun y accroche sa veste. Certains la retournent d'abord." },
  },
  
  actors: {
    hui: { c: 'HUI', x: 1310, y: 800, look: "Anatole, huissier. Il a vu passer onze gouvernements depuis lundi.",
      on: { costume: async () => { if (F.costumeOk) return; G.hero.pose = 'shrug'; await D(`J'enfile le costume par-dessus ma veste. J'ai l'air d'un canapé qu'on emmène au tribunal.
*wait 400
HUI: Remarquable. Vous n'avez l'air compétent en rien, mais avec autorité.
HUI: Le Président reçoit justement des candidats. Entrez, je vous en prie. On ne vous retiendra pas longtemps. On ne retient jamais personne longtemps.`); F.costumeOk = 1; }, '*': `HUI: Je crains que ceci ne figure pas au protocole. Le protocole non plus, d'ailleurs. On l'a perdu.` },
      talk: () => tree('huissier', [
        { q: 'Je voudrais voir le Président.', a: `HUI: Il reçoit. Il cherche un Premier ministre. Tout le monde a refusé. Même la statue.
HUI: Mais il faut un costume, monsieur. La fonction ne tient plus qu'à ça.` },
        { q: 'Un Premier ministre tient combien de temps ?', a: `HUI: Jadis, des années. Puis des mois. Les chroniques en citent un qui dura quatorze heures. On crut longtemps à une faute de copiste.
HUI: On l'a renommé le lendemain. Nous sommes un peuple de tradition.` },
        { q: 'Comment on adopte une loi, ici ?', a: `HUI: Il y a la méthode longue : on débat, on amende, on vote.
Et l'autre ?
HUI: L'autre a un bouton.` },
        { q: 'Je vous laisse huisser.', end: 1, a: `HUI: Personne ne l'avait encore jamais faite. Merci, monsieur.` }]) },
    lobby: { c: 'LOB', x: 580, y: 850, look: "Lobby Williams, lobbyiste et crooner. Six bras, six secteurs d'activité, une seule morale, en location.",
      on: { '*': `LOB: Non, non, bébé. Ici, c'est MOI qui donne.` },
      talk: () => tree('lobby', [
        { q: 'Vous êtes chanteur ?', a: `LOB: Je suis dans l'influence, bébé. Mais avec du charme. Let me entertain your loi de finances.
AV: Objection. Trop près de la chanson.
LOB: Il est à moi aussi, celui-là.` },
        { q: 'Vous représentez qui ?', a: `LOB: Bras un : le sucre. Bras deux : le tabac. Bras trois : les pesticides. Bras quatre : l'intelligence artificielle. Bras cinq : les dentistes.
Et le sixième ?
LOB: L'intérêt général. Je m'en sers pour tenir les cinq autres.` },
        { q: 'Vous avez un amendement à vendre ?', a: `LOB: J'en ai un magnifique : « À la fin de l'article 3, remplacer "interdit" par "encouragé". » Livré avec un homard.` },
        { q: 'Je ne suis pas à vendre.', end: 1, a: `LOB: Tout le monde dit ça avant le dessert.` }]) } } });
ROOMS.asshall.hs.mega = { id: 'mega', n: 'mégaphone', r: [1770, 725, 115, 90], pri: .3, at: [1735, 915, 'r'], if: () => !F.mega, look: "Le mégaphone d'un député. Il l'a laissé là pour aller hurler sans.", take: async () => { F.mega = 1; G.hero.pose = 'reach'; await wait(300); give('megaphone'); await g("Je prends le mégaphone. Personne ne l'entendra crier."); } };

/* ===================== BUREAU DU PRÉSIDENT ===================== */
R('assbureau', { name: 'Bureau du Président', bg: 'bg_assbureau', music: 'palais', act: 2, walk: [[430, 830], [660, 870], [1250, 870], [1560, 820], [1640, 884], [400, 884]], sc: [820, 380, 884, 440], fx: [['glow', 305, 520, 200, 'rgba(100,255,230,1)'], ['glow', 1355, 640, 160, 'rgba(255,150,60,1)'], ['dust', 26]],
  fg: [{ z: 700, p: [[670, 675], [735, 600], [810, 600], [820, 640], [905, 632], [975, 640], [1015, 560], [1100, 560], [1095, 610], [1130, 590], [1135, 625], [1185, 600], [1230, 680], [1220, 860], [690, 860]] }], entry: { def: [1560, 850, 'l'] },
  first: `MIC: Entrez, entrez ! Bienvenue ! For sure !
Pourquoi vous portez des lunettes de soleil ?
MIC: Un petit vaisseau, dans l'œil. Mais en même temps, c'est très flatteur. J'ai gagné trois points chez les moins de vingt-cinq ans. Ils n'ont pas le droit de vote, mais en même temps, ils ne m'ont rien demandé.`,
  hs: {
    ram: { n: 'reliquaire', r: [190, 380, 240, 480], look: "Des barrettes de RAM, sur des coussins de velours, avec des bougies. À côté, le reste du patrimoine national a l'air d'une brocante.", use: `MIC: On ne touche pas ! C'est du 64 gigas ! Il y a un sous-marin nucléaire affecté à ce meuble !` },
    lunettes: { n: 'lunettes bleues (rechange)', r: [900, 625, 80, 45], look: "Une deuxième paire de lunettes bleues. Il doit y avoir une réserve stratégique." },
    tels: { n: 'téléphones', r: [720, 600, 100, 80], look: "Un téléphone jaune pour les crises, un rouge pour les fins du monde. Et un post-it : « Ne plus appeler Groenlune »." },
    globe: { n: 'globe', r: [570, 490, 90, 220], look: "Un globe de l'ancienne Terre. Une grande île glacée a été rebaptisée au feutre orange. Trois fois. Quelqu'un tenait beaucoup à cette famille." },
    cheminee: { n: 'cheminée', r: [1240, 520, 250, 220], look: "On y brûle les programmes, après chaque élection. Ça tient très chaud." },
    horloge: { n: 'horloge', r: [1300, 400, 90, 125], look: "Une horloge en or. Elle est à l'heure, mais elle s'excuse." },
    impr: { n: 'imprimante', r: [1460, 545, 130, 250], at: [1500, 855, 'b'], look: "Une imprimante. Le programme du gouvernement est en cours d'impression. Il sort des feuilles blanches.", use: () => ROOMS.assbureau.hs.impr.take(), take: async () => { if (has('feuille') || F.cv) return g("J'ai déjà une feuille blanche. Deux, ça ferait un livre-programme."); G.hero.pose = 'reach'; await wait(300); give('feuille'); await g("Une feuille parfaitement blanche. C'est beau, une promesse tenue."); } },
    porte: { n: 'sortie', r: [1620, 240, 230, 580], at: [1600, 860, 'r'], exit: () => { sfx('door'); return 'asshall'; }, look: "La sortie. Elle est capitonnée, pour amortir les départs." } },
  actors: { mic: { c: 'MIC', x: 880, y: 760, h: 430, z: 650, behind: 1, at: [1120, 878, 'l'], look: "Le Président Emmanuel Micron. Il contrôle la mémoire vive de la galaxie, et en même temps il oublie tout.",
    on: { photo: `MIC: Non, je préfère les photos de moi.`, feuille: async () => { if (F.cv) return; lose('feuille'); F.cv = 1; await D(`MIC: Votre CV ? Voyons…
*wait 600
MIC: Aucune expérience. Aucune conviction. Aucune trace écrite.
MIC: C'est… c'est le meilleur CV que j'aie jamais vu. PERSONNE ne pourra rien vous reprocher.
MIC: Passons à l'entretien !`); await entretien(); }, '*': `MIC: C'est très intéressant, et en même temps, non.` },
    talk: () => F.cv && !F.pm ? entretien() : tree('micron', [
      { q: 'Vous cherchez un Premier ministre ?', a: `MIC: Désespérément. Et en même temps, avec sérénité. J'ai demandé à tout le monde. J'ai même demandé à la gauche. Je me suis trompé de numéro.
MIC: Vous avez un CV ? Une page. Surtout, rien de clivant. Le dernier avait écrit « aime la lecture » : on a eu une grève des libraires.` },
      { q: 'Vous avez connu Barbe-Bulle ?', a: `MIC: J'étais son directeur des affaires publiques. Il me disait « Disrupte », je disruptais. Il m'avait donné un bout de papier avec des petits carrés.
Où est-il ?
MIC: Aucune idée. J'ai dû le glisser dans le budget. Annexe 47, « divers ». C'est là que je mets tout ce que je ne comprends pas. Mais les annexes ne s'ouvrent que quand le budget est ADOPTÉ.
Et il sera adopté quand ?
MIC: Ha ha ha.
*wait 600
MIC: Il faudrait un Premier ministre. Et un doigt.` },
      { q: 'Pourquoi vous gardez de la RAM sous vitrine ?', a: `MIC: Parce que c'est notre PROJEEET ! Pardon. Ça sort tout seul. C'est la mémoire. La mémoire vive.` },
      { q: 'Je repasserai.', end: 1, a: `MIC: Restez, et en même temps, allez-y.` }]) } } });
async function entretien() {
  await D(`MIC: Trois questions. Répondez avec votre cœur, mais surtout pas avec le fond de votre pensée.`);
  const Q = [['MIC: Première question : les impôts. On les augmente, ou on les baisse ?', ['On les augmente !', 'On les baisse !', 'On les baisse, et en même temps, on les augmente.']], ['MIC: Deuxième question : l\'écologie ?', ['On les augmente, et en même temps… pardon, on interdit les fusées.', 'La planète est en danger, et en même temps j\'ai un avion dans vingt minutes.', 'C\'est quoi, l\'écologie ?']], ['MIC: Dernière question : êtes-vous de droite, ou de gauche ?', ['De gauche.', 'De droite.', 'Je suis contre les étiquettes, et en même temps pour l\'étiquetage.']]], ok = [2, 1, 2];
  for (let i = 0; i < 3; i++) { await D(Q[i][0]); G.expect = Q[i][1][ok[i]]; const r = await choose(Q[i][1]); G.expect = null; await say('G', Q[i][1][r]); if (r !== ok[i]) { await D(`MIC: Hum. Une OPINION. C'est embêtant. Reprenons depuis le début, et détendez-vous : ne pensez à rien.`); return; } await D(['MIC: Oh. Oh, c\'est beau. On dirait moi.', 'MIC: J\'ai la chair de poule. Et en même temps, chaud.', 'MIC: ARRÊTEZ ! N\'en jetez plus !'][i]); }
  F.pm = 1; sfx('tada'); lose('costume'); await D(`MIC: Gontran Lagrange, je vous nomme PREMIER MINISTRE !
*pose shock
Moi ?! Mais je sais à peine faire cuire un œuf !
MIC: Parfait, les œufs, on n'a plus les moyens. Filez dans l'hémicycle. Il y a un budget à faire passer, et une foule qui veut votre tête. Bon courage. For sure.`); await go('asshall', 'assbureau'); await g("Je suis Premier ministre. Maman m'avait dit de prendre une petite laine.");
}

/* ===================== HÉMICYCLE ===================== */
R('asshemi', { name: "L'hémicycle", bg: 'bg_asshemi', music: 'palais', act: 2, walk: [[260, 815], [1340, 810], [1370, 884], [200, 884]], sc: [810, 370, 884, 430], fx: [['glow', 1540, 720, 130, 'rgba(255,40,40,1)'], ['dust', 24]], entry: { def: [330, 840, 'r'] },
  first: `L'hémicycle. 577 sièges. 6 députés. Dont 4 qui sont venus pour le chauffage.
DEP: C'EST HONTEUX !
PRE: Monsieur le député, personne n'a encore parlé.
DEP: JE PRENDS DE L'AVANCE !`,
  hs: {
    porte: { n: 'sortie', r: [60, 430, 250, 350], at: [300, 830, 'l'], exit: () => { sfx('door'); return 'asshall'; }, look: "La sortie. Elle s'ouvre dans les deux sens, comme les convictions." },
    budget: { n: 'le Budget', r: [330, 250, 310, 540], at: [520, 830, 'b'], look: () => g(F.pmfini ? "Le Budget, adopté. Ça n'a rien changé, mais maintenant c'est officiel." : "Le Budget de la galaxie. Six mètres de haut. L'annexe 47, « divers », est tout en bas, scellée à la cire. Elle ne s'ouvre qu'une fois le budget adopté."), take: "Si je tire l'annexe 47 maintenant, six mètres de fiscalité me tombent dessus. C'est arrivé à un sous-préfet. On ne l'a retrouvé qu'à la rectification." },
    perchoir: { n: 'perchoir', r: [1050, 460, 220, 330], look: "Le perchoir. La présidente de séance tape dessus avec un marteau depuis dix ans. C'est ce qui remplace le chauffage." },
    bancs: { n: 'bancs des députés', r: [560, 330, 420, 330], look: ["Coussins, pop-corn, couvertures. Ils ont un tournoi de belote qui dure depuis trois législatures.", "DEP: Et MOI je dis NON ! C'était quoi, la question ?"] },
    bancsd: { n: 'bancs du fond', r: [1480, 230, 420, 400], look: "Les bancs du fond. L'opposition de l'opposition. Ils votent contre eux-mêmes pour rester libres." },
    bouton: { n: 'bouton 49.3', r: [1395, 620, 290, 264], at: [1330, 870, 'r'], look: () => g("Un bouton rouge sous une cloche, avec un cadenas à trois chiffres. Il est déjà réglé sur 4-9-3. Ils s'en servent tellement qu'ils ont arrêté de brouiller le code."), use: async () => { if (F.pmfini) return g("Non. J'ai déjà donné. Quatorze heures. Mon dos s'en souvient."); if (!F.pm) return D(`Je soulève la cloche…
*sfx err
PRE: Seul le PREMIER MINISTRE peut appuyer ! Vous êtes Premier ministre ?
Non.
PRE: Personne n'est parfait. Mais postulez, le poste est libre. Il est TOUJOURS libre.`); await bouton493(); } } } });
async function bouton493() {
  await D(`PRE: La parole est au Premier ministre. Le quatrième de la journée.
DEP: DÉMISSION !
Bonjour. Je m'appelle Gontran Lagrange, comme le…
DEP: C'EST UN SCANDALE ! QUEL POINT ?!
Bon. J'avais préparé un discours, mais il y a un bouton.
*wait 400
*set pmPresse
*sfx alarm
*shake 18
N: 49.3 ! Le budget est adopté SANS VOTE ! La foule hurle. Trois députés se réveillent. Un quatrième naît.
PRE: Le budget est considéré comme adopté ! Une motion de censure est déposée ! Puis deux ! Puis quatorze !
N: L'annexe 47 se descelle et glisse jusqu'à vos pieds.`); F.pmfini = 1; give('motion', 1);
  await card('14 HEURES PLUS TARD', 'Le gouvernement Lagrange est renversé', 3000);
  await D(`PRE: Par 288 voix, le gouvernement est renversé. Merci d'avoir joué.
HUI: Voici votre indemnité de départ, monsieur le Premier ministre. Et votre chauffeur. À vie.
J'ai un chauffeur ?
HUI: Il est en grève.`); give('cheque', 1); toast('+ motion de censure, + chèque de départ'); await g("Et dans l'annexe 47, page « divers »…"); await quart('q2');
}

/* ===================== BUVETTE ===================== */
R('assbuvette', { name: 'La buvette', bg: 'bg_assbuvette', music: 'bar', act: 2, sol: 1000, walk: [[560, 860], [640, 790], [1230, 800], [1700, 860], [1700, 884], [540, 884]], sc: [780, 370, 884, 440], fx: [['steam', 1440, 420], ['glow', 930, 230, 330, 'rgba(120,255,150,1)'], ['dust', 16]], entry: { def: [1680, 870, 'l'] },
  first: `La buvette de l'Assemblée. Homard à deux balles, café à cinquante centimes. J'ai trouvé où était passé le budget.`,
  hs: {
    buffet: { n: 'buffet', r: [0, 420, 610, 420], at: [600, 968, 'l'], look: ["Homards, champagne, fromages. Une affichette : « En ces temps d'effort collectif, merci de ne prendre que deux homards ».", "Le homard me regarde. Il a l'air au courant de tout."], take: "Je prends un homard. Il me présente une carte de parti. Je le repose." },
    portraits: { n: 'portraits', r: [910, 300, 440, 180], look: ["Les Premiers ministres depuis lundi. Le peintre est payé au forfait.", "Il y a un cadre vide, avec un petit cartel : « Bientôt vous ? »"] },
    portraits2: { n: 'autres portraits', r: [1370, 80, 430, 420], look: () => g(F.pmfini ? "Le dernier portrait, encore frais : MOI. Ils m'ont peint de dos, en train de partir." : "Encore des portraits. Ils commencent à manquer de mur. Il paraît qu'on va dissoudre le salon.") },
    comptoir: { n: 'comptoir', r: [1200, 520, 560, 300], look: "Le comptoir. C'est ici que se font les vraies lois. Les autres sont décoratives." },
    mouchoirs: { n: 'mouchoirs', r: [820, 725, 90, 70], at: [945, 968, 'l'], look: "Une boîte de mouchoirs, aux armes de la République." },
    echarpe: { n: 'écharpe rouge', r: [1070, 635, 80, 170], pri: .4, at: [1190, 860, 'l'], if: () => !F.echarpe, look: "Une écharpe rouge, sur un dossier de chaise. Le signe qu'une personne importante s'est assise là, et qu'elle a parlé.", take: () => F.cercle ? prendreEcharpe() : D(`EX1: Hélas, non. Cette écharpe est réservée aux membres du cercle. C'est un objet transitionnel.`) },
    porte: { n: 'sortie', r: [1805, 370, 115, 510], at: [1690, 872, 'r'], exit: () => { sfx('door'); return 'asshall'; }, look: "La sortie de la buvette. On la prend toujours trop tard." } },
  actors: { expm: { c: 'EX1', x: 760, y: 862, h: 330, at: [945, 968, 'l'], look: "Un groupe de parole : « Premiers Ministres Anonymes ». Ils se passent les mouchoirs comme on se passe le pouvoir : vite.",
    on: { motion: `EX2: La même que la mienne ! (sanglots) Même police de caractères !`, '*': `EX1: Merci, mais nous avons renoncé aux biens matériels. Sauf la voiture.` },
    talk: async () => { if (F.pmfini && !F.cercle) { F.cercle = 1; await D(`EX1: Un nouveau visage… Asseyez-vous. Ici, on ne juge pas. On a été jugés.
Bonjour. Je m'appelle Gontran.
EX2: BONJOUR, GONTRAN ! (sanglots)
J'ai été Premier ministre pendant quatorze heures.
EX2: Quatorze ! Il a eu le temps de voir la CANTINE !
EX1: Moi, trois mois. J'avais acheté des rideaux.
EX2: Moi, je n'ai pas défait mes cartons ! JE VIS ENCORE DANS LES CARTONS !
EX1: Vous êtes des nôtres. Tenez, prenez l'écharpe. Elle tient chaud là où le pouvoir a cessé d'appuyer.`); return prendreEcharpe(); }
      await tree('expm', [
        { q: 'C\'est quoi, ce groupe ?', a: `EX1: « Premiers Ministres Anonymes ». Anonymes, parce que plus personne ne se souvient de nos noms.
EX2: Moi, ma propre MÈRE m'appelle « le troisième ». (sanglots)` },
        { q: 'Je peux m\'asseoir ?', if: () => !F.pmfini, a: `EX1: Avez-vous été Premier ministre ?
Non.
EX2: Alors vous êtes encore HEUREUX ! SORTEZ ! (sanglots)` },
        { q: 'L\'écharpe rouge est à qui ?', if: () => !F.echarpe, a: `EX1: À celui du groupe qui en a le plus besoin. Il faut avoir gouverné, et en être revenu.` },
        { q: 'Un conseil pour gouverner ?', a: `EX1: Il y a trois méthodes. La concertation, la négociation, et le bouton.
Et laquelle marche ?
EX1: Aucune. Mais le bouton fait un joli bruit.` },
        { q: 'Courage, messieurs.', end: 1, a: `EX2: (sanglots) Il a dit « messieurs » ! Plus personne ne nous dit « messieurs » !` }]); } } } });
async function prendreEcharpe() { F.echarpe = 1; give('echarpe'); await g("Une écharpe rouge ! J'ai déjà envie d'avoir un avis sur la dette."); }
