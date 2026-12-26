'use strict';
/* ===================== LA FILE : LE BOUT ===================== */
async function deuxiemeCaisse() {
  if (F.file1) return g("OUVERTURE D'UNE TROISIÈME CAISSE ! … Non. On ne les a pas deux fois. Enfin si, mais pas la même année.");
  G.hero.pose = 'shock'; await D(`*sfx alarm
(dans le mégaphone) MESDAMES ET MESSIEURS… OUVERTURE D'UNE DEUXIÈME CAISSE !
*wait 600
PAT: …
PAT: Une…
CRI: UNE DEUXIÈME CAISSE ?!
*shake 22
*sfx crowd
CRI: POUSSEZ-VOUS ! J'ÉTAIS LÀ AVANT ! MON GRAND-PÈRE ÉTAIT LÀ AVANT !
N: Trois cent douze ans de discipline s'effondrent en quatre secondes. Onze mille personnes se ruent vers la gauche, où il n'y a rien.
PAT: ON SE SÉPARE ! TU PRENDS CELLE-LÀ, JE PRENDS CELLE-CI, LE PREMIER QUI PASSE APPELLE L'AUTRE !
Ils sont partis. La file est libre. J'ai un peu honte. Beaucoup moins que je ne pensais.`); F.file1 = 1; sfx('tada');
}
ITEMS.megaphone.use = async () => { if (G.s.room === 'filefin') return deuxiemeCaisse(); await g(pick1(["ALLÔ ? … Personne. C'est fou comme on se sent écouté quand on hurle.", "MESDAMES ET MESSIEURS, JE N'AI RIEN À DIRE ! Voilà, j'ai fait de la politique."])); }; ITEMS.megaphone.solo = 0;
R('filefin', { name: "Le bout de la File d'Attente", bg: 'bg_filefin', music: 'file', act: 2, walk: [[230, 800], [560, 810], [1420, 800], [1660, 790], [1720, 850], [1640, 884], [260, 884]], sc: [790, 330, 884, 410], fx: [['snow'], ['glow', 310, 330, 240, 'rgba(255,190,110,1)'], ['glow', 80, 280, 220, 'rgba(255,190,110,1)']], entry: { def: [330, 850, 'r'], filevillage: [1600, 820, 'l'] },
  first: `La planète de la File d'Attente. Vue de l'espace, je croyais que c'était un anneau. C'est des gens.
« Attente : 312 ans. » Et encore, ça avance.`,
  props: { ship: { n: 'le Découvert Autorisé', img: 'prop_ship', x: 330, y: 520, h: 210, z: 100, exit: 'cockpit', at: [330, 820, 'b'], look: "Mon vaisseau. Il est déjà couvert de tracts pour des sacs de couchage." } },
  hs: {
    ponton: { n: 'plateforme', r: [0, 460, 700, 220], at: [330, 820, 'b'], exit: 'cockpit', look: "La plateforme d'atterrissage. Le parking est à la minute. Vu le temps d'attente, certains ont dû vendre leurs enfants." },
    panneau: { n: 'panneau', r: [455, 510, 170, 280], look: () => g(F.file1 ? "« Attente : 312 ans ». Maintenant c'est faux. J'ai fait en un mégaphone ce que l'administration n'a jamais réussi." : "« Attente : 312 ans ». Plus rapide qu'un ophtalmo.") },
    tente: { n: 'campement', r: [960, 560, 340, 240], look: "Des tentes, des thermos, un berceau. Et un notaire, pour les successions de place." },
    loin: { n: 'petite boutique, au loin', r: [920, 300, 120, 70], look: "Au bout du bout, une boutique. Elle brille. On dirait l'espoir, avec un rideau de fer." },
    arche: { n: 'entrée de la file', r: [1400, 210, 430, 580], at: [1600, 825, 'b'], look: "L'arche d'entrée. Les ampoules sont grillées. Quelqu'un attend qu'un électricien passe. Il est dans la file.", exit: async () => { if (F.file1) return 'filevillage'; await D(`PAT: HEP HEP HEP ! La FILE, monsieur !
Je ne fais que passer…
PAT: C'est ce que disait mon père. Il est mort en double file.`); return null; }, on: { megaphone: deuxiemeCaisse } },
  },
  actors: { pat: { c: 'PAT', x: 1330, y: 850, if: () => !F.file1, look: "Le dernier de la file. Il porte ça avec une dignité que je n'ai jamais eue dans rien.",
    on: { megaphone: deuxiemeCaisse, cheque: `PAT: Je ne vends pas ma place. C'est tout ce que je laisserai à mes enfants. Ça, et l'asthme.`, gilet: `PAT: Ah, vous bloquez quelque chose ? Vous voulez que je bloque derrière vous ? J'ai l'habitude.`, '*': `PAT: Merci, mais plus j'ai d'affaires, moins j'avance vite. Et je n'avance déjà pas.` },
    talk: () => tree('pat', [
      { q: 'Vous êtes le dernier ?', a: `PAT: Non, monsieur. Je suis LE dernier. Il y a eu d'autres derniers avant moi, mais ils sont devant.
PAT: Un jour, quelqu'un sera derrière moi, et je serai l'avant-dernier. C'est ce qu'on appelle une carrière.` },
      { q: 'Vous attendez quoi, au juste ?', a: `PAT: « Grand Vol d'Astronef VII ». Le sept ! Mes ancêtres avaient tellement attendu le six qu'une fois sorti, ils ont continué à attendre. Par habitude.
Il est bien, au moins ?
PAT: Il y a une bande-annonce.` },
      { q: 'Je pourrais passer devant ?', a: `PAT: *inspire longuement*
PAT: J'ai vu un homme se faire manger, pour une question comme celle-là. Pas tuer. MANGER.` },
      { q: 'Il n\'y a vraiment pas moyen d\'aller plus vite ?', a: `PAT: Si. La légende dit qu'un jour, une Voix annoncera l'ouverture d'une DEUXIÈME CAISSE.
Une voix ? Forte, la voix ?
PAT: Assez forte pour couvrir onze mille personnes qui soupirent.` },
      { q: 'Bon courage.', end: 1, a: `PAT: Merci. Je vous garde la place ? Non, je plaisante. JAMAIS.` }]) } } });

/* ===================== LE VILLAGE ===================== */
R('filevillage', { name: 'Village de la File', bg: 'bg_filevillage', music: 'file', act: 2, walk: [[150, 773], [285, 773], [320, 750], [580, 750], [640, 806], [860, 830], [1440, 850], [1500, 884], [600, 884], [560, 800], [552, 787], [150, 787]], sc: [790, 270, 884, 350], fg: [[[834, 870], [852, 870], [852, 1040], [834, 1040]], rond(841, 868, 13, 13), rond(842, 882, 17, 8), rond(843, 1038, 40, 16), [[640, 985], [700, 962], [760, 930], [800, 895], [826, 885], [826, 900], [780, 935], [720, 975], [660, 1000], [640, 1003]], [[856, 886], [880, 893], [920, 918], [970, 932], [1040, 930], [1100, 918], [1140, 912], [1140, 932], [1100, 936], [1040, 948], [980, 950], [920, 938], [880, 915], [858, 900]], [[1145, 900], [1166, 900], [1166, 1080], [1145, 1080]], rond(1154, 903, 13, 13), rond(1155, 918, 19, 8), [[1170, 912], [1200, 917], [1280, 922], [1350, 908], [1420, 880], [1480, 850], [1494, 862], [1440, 895], [1370, 926], [1290, 942], [1200, 936], [1170, 929]], [[1498, 845], [1518, 845], [1518, 995], [1498, 995]], rond(1508, 836, 13, 13), rond(1508, 994, 38, 14)].map(p => ({ z: 990, p })), fx: [['snow'], ['ember', 352, 800], ['glow', 352, 760, 230, 'rgba(255,150,60,1)'], ['glow', 1048, 320, 190, 'rgba(210,140,255,1)']], entry: { def: [620, 860, 'r'], filetete: [1450, 866, 'l'] },
  first: `Ils ont construit un village. DANS la file. Avec une école, une église et sûrement un syndic.
PER: Bienvenue, voyageur ! Il est sorti ?
Qui ça ?
PER: Le sept !
Non.
PER: Loué soit Son report !`,
  hs: {
    retour: { n: 'le bout de la file', r: [0, 640, 130, 244], at: [175, 782, 'l'], exit: 'filefin', look: "Par là, le bout de la file. Et mon vaisseau." },
    ecole: { n: 'école de la File', r: [120, 270, 400, 240], look: "L'école. Au programme : patience, patience appliquée, et histoire des reports." },
    tableau: { n: 'tableau noir', r: [150, 520, 140, 120], look: ["Le problème du jour : « Un train part à 8 h. Combien de personnes l'attendent depuis la veille ? »", "Et la dictée : « Nous sommes ravis d'annoncer que la sortie est repoussée, afin de vous offrir la meilleure expérience possible. »"] },
    livres: { n: 'bibliothèque', r: [420, 515, 130, 200], at: [565, 770, 'l'], look: "La bibliothèque du village. Un seul sujet : la bande-annonce. 412 tomes.", take: async () => { if (F.livre) return g("Un tome de 900 pages, ça suffit. J'ai déjà un dos."); F.livre = 1; G.hero.pose = 'reach'; await wait(300); give('livre'); await D(`DOY: Prends, mon petit ! Celui-là, tout le monde l'a lu. Le héros respire à la seconde 12. C'est de là que vient notre calendrier.
Il n'y a pas d'auteur sur la couverture ?
DOY: Ils se sont battus pour la place du nom. Alors on a laissé vide. Tu peux y mettre qui tu veux, va.`); } },
    feu: { n: 'brasero', r: [280, 690, 150, 250], look: "Un feu de cartons d'emballage. Ils brûlent les précommandes périmées." },
    eglise: { n: 'cathédrale en carton', r: [820, 260, 540, 390], look: ["Notre-Dame-de-la-Précommande. Bâtie en cartons de consoles. Le vitrail représente la Sainte Manette.", "« Au commencement était le Teaser, et le Teaser était flou. »"] },
    vitrail: { n: 'vitrail', r: [975, 245, 145, 150], look: "Un vitrail de manette, avec quatre boutons sacrés. Et un cinquième, que personne n'utilise, mais qui se déclenche tout le temps." },
    chaise: { n: 'chaise gamer', r: [1070, 545, 60, 110], look: "Une chaise gamer rouge. C'est la chaire du curé. Elle est inclinable, comme sa morale." },
    prio: { n: 'file prioritaire', r: [1490, 430, 270, 420], at: [1460, 866, 'r'], look: "La file prioritaire ! Femmes enceintes, personnes à mobilité réduite, poussettes. Elle est vide, déneigée et cirée.", exit: async () => { if (F.prio) return 'filetete'; await D(`PER: Halte, mon fils ! La Voie Prioritaire est réservée aux personnes ENCEINTES !
Mais il n'y a personne !
PER: Il n'y a jamais personne. C'est ce qui la rend si belle.`); return null; }, on: { enceinte: () => ROOMS.filevillage.actors.per.on.enceinte() } },
  },
  actors: {
    doy: { c: 'DOY', x: 500, y: 872, look: "Mamie Préco, doyenne de la file. Elle est née dedans. Elle a fait ses premiers pas : c'était en 2431, quand ça avait avancé.", at: [640, 878, 'l'],
      on: { photo: `DOY: Oh, tu es beau comme un écran de chargement.`, galette: `DOY: Une galette ! Ah, la jeunesse… De mon temps, dans la boîte, y avait une GALETTE. Une vraie ! Ça tournait ! On la mettait dans la machine et ça marchait. Maintenant, dans la boîte, y a un code et des regrets.`, '*': `DOY: Garde, mon petit. Moi, tout ce que je veux, c'est une date.` },
      talk: () => tree('doy', [
        { q: 'Vous attendez depuis longtemps ?', a: `DOY: Quatre-vingt-seize ans. Mon mari aussi. On s'est connus au poteau 4 000, on s'est mariés au poteau 4 001. Il est parti chercher à boire en 2489.
DOY: Il a perdu sa place. (soupir) C'était lui ou la file.` },
        { q: 'C\'était comment, avant ?', a: `DOY: Avant, quand t'achetais un jeu, y avait une GALETTE dans la boîte ! Une belle galette, ronde, avec un trou au milieu ! Les jeunes me croient pas.
DOY: Le Kévin, en tête de file, il en rêve la nuit. Il dit : « Je veux la GALETTE, Mamie. » Pauvre petit. Il a quarante-trois ans.` },
        { q: 'C\'est qui, le premier de la file ?', a: `DOY: Kévin Day-One. Quinzième du nom. Son aïeul était là le premier jour. Y a un truc avec lui : un monsieur vert et transparent lui a confié un papier, y a longtemps. En échange, il devait lui garder la place.` },
        { q: 'Vous n\'avez jamais eu envie d\'autre chose ?', a: `DOY: Si. Une fois. J'ai lu un livre.
Et ?
DOY: Y avait pas de mise à jour.` },
        { q: 'Tenez bon, Mamie.', end: 1, a: `DOY: On tient, on tient. De toute façon, si on lâche, on perd la place.` }]) },
    per: { c: 'PER', x: 1190, y: 868, look: "Le Père Précommande. Son bénitier contient de la boisson énergisante.", at: [1010, 876, 'r'],
      on: { enceinte: async () => { if (F.prio) return D(`PER: Prenez soin d'elle. Pas plus de 40 watts pendant le premier trimestre.`); G.hero.pose = 'shrug'; await D(`*wait 400
PER: Mon fils… ce ventre… Vous êtes… ENCEINTE ?!
C'est-à-dire que… j'ai une enceinte, oui.
PER: MIRACLE ! Un livreur ENCEINTE ! Elle est de qui ?
De Patoche. On s'est rencontrés à la pétanque. C'était l'affaire d'un soir.
PER: Et c'est pour quand ?
Elle tient quatorze heures. Après, il faut la brancher.
PER: C'est la nature. LAISSEZ PASSER LA PERSONNE ENCEINTE !
CRI: BRAVO ! COURAGE ! MANGEZ POUR DEUX !
*sfx tada
Quand je pense que je n'ai même pas eu à mentir.`); F.prio = 1; }, livre2: `PER: « Ma Vérité » ? Il n'y a qu'une vérité, mon fils, et elle dure une minute trente et une.`, megaphone: `PER: Non ! Pas ici ! La dernière fois qu'on a annoncé une date, on a eu un schisme.`, '*': `PER: Garde tes offrandes, mon fils. L'Église n'accepte que l'édition collector.` },
      talk: () => tree('per', [
        { q: 'C\'est quoi, votre religion ?', a: `PER: Nous croyons au Jeu à venir. Nous croyons en la Bande-Annonce, qui dure une minute trente et une. Nous croyons au Report, qui est une épreuve, et au Patch, qui est une grâce.
PER: Et nous versons soixante-dix-neuf balles quatre-vingt-dix-neuf. Au minimum.` },
        { q: 'Vous avez une confession ?', a: `PER: Je t'écoute, mon fils.
J'ai attendu qu'un jeu soit en solde.`, do: async () => { await D(`PER: …
*wait 700
PER: Il y a des choses que même Dieu ne patche pas.`); } },
        { q: 'Comment on accède à la file prioritaire ?', a: `PER: Il faut être ENCEINTE, mon fils. Les Écritures sont formelles. C'est sur le panneau.
Et si je le suis ?
PER: Alors montre-moi l'enceinte, et tu passeras.
« L' » enceinte ?
PER: La foi n'a pas d'orthographe.` },
        { q: 'Et si le jeu sortait, là, demain ?', a: `PER: Ce serait un désastre ! J'ai un prêt sur trente ans pour la cathédrale !` },
        { q: 'Amen.', end: 1, a: `PER: Et que la file soit avec toi.` }]) } } });

/* ===================== TÊTE DE FILE ===================== */
R('filetete', { name: 'La tête de la File', bg: 'bg_filetete', music: 'file', act: 2, walk: [[250, 850], [520, 800], [820, 850], [1300, 820], [1500, 850], [1640, 884], [260, 884]], sc: [800, 370, 884, 430], fx: [['snow'], ['flick', 960, 260, 380, 'rgba(255,90,200,1)'], ['glow', 1000, 640, 300, 'rgba(255,190,110,1)'], ['glow', 1660, 280, 220, 'rgba(170,110,255,1)']], entry: { def: [330, 868, 'r'] },
  first: `La tête de la file ! Trois cent douze ans d'attente, en dix minutes et une enceinte.
KEV: HÉ ! Derrière la LIGNE !`,
  hs: {
    retour: { n: 'retour au village', r: [0, 600, 180, 284], at: [290, 868, 'l'], exit: 'filevillage', look: "Le chemin du retour, le long de onze mille regards." },
    canettes: { n: 'pyramide de canettes', r: [310, 710, 170, 170], look: "Une pyramide de canettes énergisantes. C'est la seule pyramide honnête que j'aie vue cette semaine." },
    fauteuil: { n: 'trône de camping', r: [465, 630, 230, 270], pri: 1.6, look: "Un fauteuil de camping devenu trône. La couverture tient debout toute seule." },
    sac: { n: 'sac à dos', r: [670, 780, 110, 170], look: "Son sac à dos. Il y a dedans une brosse à dents encore emballée. Édition collector." },
    vitrine: { n: 'vitrine', r: [715, 500, 560, 260], look: ["Des piles de boîtes, toutes identiques : « Grand Vol d'Astronef VII ». Elles sont là. ELLES SONT LÀ. Il y en a une centaine.", "Une affichette, à l'intérieur : « Disponible ». Elle est tournée du mauvais côté."] },
    enseigne: { n: 'enseigne FNUC', r: [730, 90, 500, 220], look: "La FNUC. « Fédération Nationale d'Achats Utopiques et de Cartouches ». L'avocat a exigé que ça ne ressemble à rien." },
    manette: { n: 'manette en néon', r: [1520, 170, 270, 240], look: "Une manette en néon. Elle grésille. Même elle a du drift dans le stick." },
    caisse: { n: 'guichet', r: [1500, 420, 310, 370], pri: 1.4, at: [1500, 868, 'r'], look: "Un guichet de vente. OUVERT. Avec une vendeuse. Et personne devant." },
  },
  fg: [{ z: 760, p: [[1440, 708], [1524, 708], [1524, 690], [1534, 636], [1532, 598], [1568, 598], [1574, 628], [1640, 646], [1672, 688], [1674, 708], [1724, 706], [1724, 686], [1774, 686], [1782, 706], [1840, 706], [1840, 884], [1440, 884]] }],
  actors: {
    ven: { c: 'VEN', x: 1690, y: 775, h: 345, z: 700, behind: 1, at: [1500, 868, 'r'], look: "Une vendeuse. Elle a le sourire de quelqu'un qui a compris l'univers et choisi de se limer les ongles.",
      on: { cheque: async () => { await D(`Je voudrais UN Grand Vol d'Astronef VII, s'il vous plaît.
VEN: Bien sûr. 79,99. Vous avez la carte de fidélité ?
C'est… c'est tout ? On peut l'ACHETER ?
VEN: Depuis 2214. C'est un magasin.
*sfx cash
*wait 300
La boîte. Je tiens LA boîte. Des lumières s'allument dans ma tête. Des chœurs. J'ouvre.
*wait 500
*sfx fail
Elle est vide.
VEN: Édition physique. C'est la boîte qui est physique. Le jeu, c'est 412 téraoctets à télécharger. Il y a la fibre, en 2560.`); lose('cheque'); give('boite'); F.boite = 1; }, piece: `VEN: Avec ça, je peux vous vendre l'autocollant du sac.`, boite: `VEN: Non, on ne reprend pas les boîtes vides. Ce serait comme rembourser l'espoir.`, '*': `VEN: On prend les cartes, les chèques, et les reins par deux.` },
      talk: () => tree('ven', [
        { q: 'Le magasin est OUVERT ?!', a: `VEN: Depuis trois cent douze ans, monsieur. Huit heures, dix-neuf heures, non-stop le samedi.
Mais… et la FILE ?
VEN: Ils attendent que je dise « suivant ». Je l'ai dit en 2214. Il y avait du vent.` },
        { q: 'Pourquoi vous ne le leur dites pas ?', a: `VEN: J'ai une prime sur les sacs de couchage.` },
        { q: 'Combien coûte le jeu ?', a: `VEN: 79,99. Édition standard. L'édition Prestige est à 129 : elle contient la même chose, mais on vous vouvoie.
Je n'ai pas 79,99.
VEN: On prend les chèques. Même de la République, si c'est avant midi.` },
        { q: 'Bonne journée.', end: 1, a: `VEN: À vous aussi. SUIVANT ! … (bas) Vous voyez ? Rien.` }]) },
    kev: { c: 'KEV', x: 600, y: 868, at: [830, 872, 'l'], look: "Kévin Day-One, quinzième du nom, premier de la file. Sa barbe a un code postal.",
      on: { boite: async () => { await D(`KEV: C'est… c'est LUI ? C'EST LE SEPT ?!
KEV: *ouvre la boîte en tremblant*
*wait 500
KEV: …Elle est où, la galette ?
Il n'y en a pas. C'est dématérialisé.
KEV: *referme doucement*
KEV: Non. Non non non. Je l'ai PROMIS à mon père, qui l'a promis à son père. On ne veut pas un code. On veut la GALETTE. Dans la BOÎTE.
KEV: Reviens quand il y aura une galette dedans.`); F.kevGal = 1; }, galette: `KEV: Une galette sans boîte ? T'es un MONSTRE ? Tu manges des céréales sans bol, aussi ?`, boite2: async () => { await D(`KEV: *ouvre la boîte*
*wait 600
KEV: Une… une galette. Ronde. Avec le trou.
KEV: ELLE SENT LE BEURRE ! ILS ONT FAIT UNE ÉDITION AU BEURRE !
N: Kévin Day-One insère la galette dans sa console. La console, qui n'a rien mangé depuis 2214, ronronne.
*sfx magic
KEV: Ça… ça CHARGE !
CRI: ÇA CHARGE ! ÇA CHARGE ! ÇA CHAAARGE !
KEV: Trois cent douze ans. Quinze générations. On l'a fait, papa.
*wait 500
KEV: …
KEV: Et maintenant, je fais quoi ?
Tu pourrais te laver ?
KEV: Pas dans le jeu de base. (il pleure) Tiens. C'est le papier du monsieur vert. J'étais son « early adopter ». J'ai adopté tôt. J'aurais dû réfléchir tard.`); lose('boite2'); F.kevin = 1; await quart('q3'); }, '*': `KEV: C'est pas la galette. Tout ce qui n'est pas la galette, c'est du bruit.` },
      talk: () => F.kevin ? D(`KEV: Je suis à la moitié du tutoriel. On m'apprend à marcher. J'avais oublié.`) : tree('kev', [
        { q: 'Tu es le premier de la file ?', a: `KEV: PREMIER ! De père en fils ! Day One ! On a tout sacrifié : études, soleil, sommeil, déodorant.
KEV: Surtout déodorant.` },
        { q: 'Tu sais que le magasin est ouvert ?', a: `KEV: *rire amer* C'est ce que disent les gens du MARKETING.
KEV: C'est un TEST. Si je me lève, je perds la place. Si je perds la place, mes ancêtres me hantent. Et ils sont LOURDS, mes ancêtres.` },
        { q: 'Un fantôme vert t\'a confié un papier ?', a: `KEV: Ouais. Un quart de code. En échange, il voulait que je lui garde sa place.
Tu me le donnes ?
KEV: Contre LE JEU. Le vrai. En BOÎTE. Avec une GALETTE dedans.` },
        { q: 'Tu vas y jouer, au moins ?', a: `KEV: *longue pause* Je l'ajouterai à ma bibliothèque. Avec les 1 400 autres.` },
        { q: 'Lâche rien, Kévin.', end: 1, a: `KEV: Je peux pas. J'ai les doigts collés.` }]) } } });
X('boite', 'galette', async () => { await D(`Une boîte sans galette. Une galette sans boîte.
*wait 300
*sfx magic
Clic. C'est parfaitement la bonne taille. Dieu existe, et il est breton.`); lose('boite', 'galette'); give('boite2'); });

/* ===================== CAMPING : ACCUEIL ===================== */
R('campaccueil', { name: 'Camping des Sables Mouvants', bg: 'bg_campaccueil', music: 'camping', act: 2, walk: [[165, 873], [250, 873], [330, 893], [470, 877], [560, 830], [1180, 800], [1500, 810], [1760, 830], [1780, 884], [230, 884]], sc: [790, 360, 884, 440], fx: [['sand'], ['steam', 880, 540, '90,80,80'], ['glow', 1290, 580, 170, 'rgba(120,255,240,1)'], ['dust', 14]], entry: { def: [1000, 870, 'l'], camppiscine: [960, 815, 'f'], campdune: [1740, 850, 'l'], campmobil: [1520, 830, 'f'] },
  first: `Arrakech, camping des Sables Mouvants. Quatre étoiles. Trois sont tombées.
SIM: Bonjour mon grand ! T'es tout maigre ! T'as mangé ? T'as pas mangé. Ça se voit. T'as une tête de chips.`,
  hs: {
    chalet: { n: 'accueil', r: [90, 380, 620, 420], look: "L'accueil du camping. « Animaux acceptés. Musiciens, à voir. »" },
    nains: { n: 'nains de jardin', r: [570, 700, 200, 160], pri: .6, look: ["Des nains de jardin. Ils ont chacun une cigarette électronique.", "Celui de gauche a bougé. Non. Si. Non."] },
    ardoise: { n: 'ardoise', r: [310, 670, 150, 200], look: "« Ce soir : karaoké, tartiflette au sable, disparition d'un touriste (inscriptions à l'accueil). »" },
    citerne: { n: 'chauffe-eau solaire', r: [270, 200, 180, 100], look: "Un chauffe-eau solaire. Avec deux soleils, la douche est soit bouillante, soit judiciaire." },
    barbec: { n: 'barbecue', r: [820, 530, 130, 180], look: "Un barbecue. Des merguez de ver. C'est comme de la merguez, mais c'est la même tout du long." },
    galettes: { n: 'galettes', r: [990, 580, 170, 150], pri: .7, at: [1080, 810, 'b'], look: "Des galettes pur beurre, bien rondes, avec un trou au milieu pour les faire sécher sur un fil. On dirait des disques.", take: () => F.galette ? D(`SIM: Encore ? T'as bon appétit ! C'est bien. Mais laisses-en au ver.`) : D(`SIM: TSS TSS ! On ne touche pas aux galettes ! C'est pour quand on aura retrouvé mon Cochonnet d'Or !`) },
    pinces: { n: 'machine à pinces', r: [1200, 490, 180, 300], pri: .7, at: [1290, 820, 'b'], look: () => g(F.peluche ? "La machine à pinces. Nous nous sommes tout dit." : "Une machine à pinces. Dedans, une peluche d'orang-outan en kit, marque KLÖNK. Il faut un jeton de caddie. Et une absence totale de fierté."), use: () => g("Il me faut un jeton. J'ai mis mon doigt : ça ne compte pas, et maintenant il est froid."),
      on: { jeton: async () => { lose('jeton'); F.peluche = 1; await D(`*sfx click
*wait 500
La pince descend… elle attrape… elle remonte… elle TREMBLE…
*wait 700
*sfx tada
JE L'AI ! PREMIER COUP ! Il n'y a que moi pour gagner ça le jour où j'ai personne à qui l'offrir.
ENZ: (radio) Moi, je la veux bien.
AV: OBJECTION ! Je tiens à préciser que cette peluche n'est PAS un singe ! C'est un ORANG-OUTAN suédois ! Il n'y a AUCUN SINGE dans ce jeu !
Personne n'a rien dit.
AV: Je préviens. C'est mon métier.`); give('peluche'); }, piece: "Elle n'accepte que les jetons de caddie. C'est la seule monnaie stable de la galaxie." } },
    mobil: { n: 'caravane de Simone', r: [1440, 440, 330, 310], at: [1520, 820, 'b'], look: "La caravane de Simone. Elle a l'eau courante : elle court, il faut l'attraper.", exit: () => { sfx('door'); return 'campmobil'; } },
    dunes: { n: 'chemin des dunes', r: [1770, 500, 150, 384], at: [1755, 850, 'r'], exit: 'campdune', look: "Le chemin des dunes. Un panneau dit : « Baignade interdite. Se faire manger : toléré. »" },
    piscine: { n: 'piscine et boulodrome', r: [775, 230, 400, 300], at: [960, 810, 'b'], exit: 'camppiscine', look: "Sous le portique, on accède à la piscine et au boulodrome." },
    ciel: { n: 'soleils', r: [1230, 70, 330, 230], look: "Deux soleils. Donc deux fois plus de coups de soleil, et une crème solaire indice « non »." },
    vaisseau: { n: 'parking (vaisseau)', r: [0, 560, 100, 324], at: [185, 879, 'l'], exit: 'cockpit', look: "Le parking. Le Découvert Autorisé est garé à l'ombre d'une caravane." } },
  actors: { sim: { c: 'SIM', x: 760, y: 862, look: "Simone Bulle, gérante du camping. Elle a mis au monde le pire spectre de la galaxie. Elle trouve qu'il ne mange pas assez.",
    on: { trophee: async () => { await D(`SIM: MON COCHONNET ! Tu l'as retrouvé !
Dans un ver.
SIM: Je sais bien, mon grand, il est tiède. Mon fils me l'avait confié : « Maman, perds pas ce truc. » Je l'ai vissé dedans, et hop, un ver.
SIM: Tiens ! Prends une GALETTE ! Et puis la recette du quatre-quarts, tiens, pour ta maman. C'était le préféré de Bubulle.
SIM: Depuis qu'il est mort, il mange plus RIEN. Et il appelle jamais. Tu le verras ? Dis-lui de mettre un manteau. Les fantômes, ça s'enrhume par le bas.`); lose('trophee'); F.galette = 1; give('galette'); give('recette'); }, veronique: `SIM: Oh, elle est jolie, ta fiancée ! Elle est un peu pâle. Faut qu'elle mange !`, peluche: `SIM: Oh qu'il est mignon ! On dirait Bubulle petit, avec la barbe en plus.`, livre2: `SIM: T'as écrit un livre ! Neuf cents pages ! Et t'as trouvé le temps de pas manger ?`, enceinte: `SIM: Ohhh, félicitations ! C'est pour quand ?`, '*': `SIM: Garde ça, mon grand. Moi, ce qui me ferait plaisir, c'est que tu reprennes du gratin.` },
    talk: () => tree('sim', [
      { q: 'Vous êtes la mère de Barbe-Bulle ?!', a: `SIM: Bubulle ? Oui, c'est mon petit ! Il est MÉCHANT, avec vous ? Il a toujours été sensible. À l'école, on l'appelait « le savon ».
SIM: Et puis il a trouvé un travail. Un bon travail, dans un bureau. Il AIDAIT les gens. Et puis ils l'ont usé. Il est mort. Et maintenant, il est dans la tech.` },
      { q: 'Il vous a confié un morceau de papier ?', a: `SIM: Un petit carré tout moche, oui ! Je l'ai caché dans mon Cochonnet d'Or, le trophée du camping. Personne ne regarde dans un cochonnet.
Et il est où, ce Cochonnet ?
SIM: Dans le ver. Le Solitaire, dans les dunes. Il l'a avalé pendant la remise des prix, en 2519. Il s'est excusé, remarque. Il est bien élevé.` },
      { q: 'Et on fait comment, pour l\'approcher, ce ver ?', a: `SIM: Il sort quand y a des BASSES. Boum, boum, boum. Le reste du temps, il déprime. C'est la solitude. Y a personne à sa taille.
SIM: Si seulement il rencontrait quelqu'un… Une jolie verte. Une jolie VER. Tu me comprends.` },
      { q: 'Je peux avoir une galette ?', if: () => !F.galette, a: `SIM: Quand tu m'auras rapporté mon Cochonnet d'Or, mon grand. En attendant, prends du gratin. Y a que ça de vrai.` },
      { q: 'Il était comment, petit, Barbe-Bulle ?', a: `SIM: Adorable ! Il rangeait ses soldats de plomb par numéro de dossier. Y a des photos dans la caravane, va voir, c'est ouvert.` },
      { q: 'À bientôt, madame Bulle.', end: 1, a: `SIM: Appelle-moi Maman. Tout le monde m'appelle Maman. Sauf Bubulle.` }]) } } });

/* ===================== PISCINE & PÉTANQUE ===================== */
R('camppiscine', { name: 'Piscine et boulodrome', bg: 'bg_camppiscine', music: 'camping', act: 2, walk: [[300, 903], [480, 900], [640, 895], [700, 860], [1000, 830], [1380, 815], [1760, 850], [1800, 884], [290, 884]], sc: [810, 360, 884, 430], fx: [['sand'], ['glow', 1190, 260, 320, 'rgba(255,180,90,1)'], ['dust', 14]], entry: { def: [1000, 860, 'f'] },
  first: `PTC: HÉÉÉÉ ! Un nouveau ! Tu tires ou tu pointes ?
Je… livre.
PTC: Haha ! Il est drôle ! On va le DÉTRUIRE !`,
  hs: {
    piscine: { n: 'piscine', r: [440, 440, 790, 360], pri: 1.5, look: ["Une piscine hors-sol. L'eau est verte, mais d'un vert qui a une opinion.", "Sur une planète sans eau, posséder une piscine, c'est comme avoir un yacht. Surtout qu'il y a un yacht au fond."] },
    flamant: { n: 'flamant rose', r: [915, 410, 160, 150], look: "Un flamant rose gonflable. C'est le seul client du camping à avoir laissé cinq étoiles." },
    pompe: { n: 'pompe', r: [460, 680, 210, 210], look: "La pompe. Elle fait un bruit de vieux monsieur qui se lève." },
    tuyau: { n: 'tuyau annelé', r: [60, 640, 390, 240], at: [465, 915, 'l'], look: () => g(F.tuyau ? "Il en reste neuf mètres. Neuf mètres de solitude." : "Un tuyau de piscine. Beige, annelé, souple. Vu de loin, avec un peu de rouge à lèvres et beaucoup de détresse, on dirait quelqu'un."), take: async () => { if (F.tuyau) return g("Trois mètres, c'est déjà une belle femme."); if (!F.petWin) return D(`PTC: Hé, touche pas au tuyau ! Sans filtration, la piscine devient une forêt ! Bats-moi à la pétanque, et tu prends ce que tu veux !`); F.tuyau = 1; G.hero.pose = 'crouch'; await wait(500); give('tuyau'); await D(`J'en coupe trois mètres.
PTC: Prends, prends. T'en as pour quoi faire ?
C'est pour un ami.
PTC: C'est TOUJOURS pour un ami.`); } },
    scores: { n: 'tableau des scores', r: [1300, 410, 130, 120], look: () => g(F.petWin ? "« Patoche : 4 211. Le touriste : 1. » Il a entouré le 1. Il a pleuré dessus aussi." : "« Patoche : 4 211. Touristes : 0. » En dessous, en petit : « Touristes décédés : c'est la chaleur. »") },
    cochonnet: { n: 'cochonnet', r: [1540, 670, 90, 60], pri: .3, at: [1480, 850, 'b'], look: () => g(F.aimantC ? "Le cochonnet, avec un aimant en forme de lune collé dessous. Ni vu, ni connu, ni fair-play." : "Le cochonnet. Une petite bille en fer. Tout le monde essaie de s'en approcher, personne ne sait pourquoi. C'est une célébrité."), on: { aimant: async () => { if (!F.pet1) return D(`PTC: On touche pas au cochonnet avant la partie ! C'est sacré ! Viens jouer d'abord, on trichera après !`); await D(`Patoche se ressert un verre. C'est le moment.
*pose crouch
*wait 500
Et voilà : un aimant de Groenlune sous le cochonnet. C'est pas de la triche. C'est de la géopolitique.`); lose('aimant'); F.aimantC = 1; }, '*': "Non. Il faudrait quelque chose qui attire les boules. À part Patoche." } },
    terrain: { n: 'terrain de pétanque', r: [1260, 520, 620, 280], at: [1400, 830, 'b'], look: "Le boulodrome. Sable naturel, planches d'époque, trois infarctus.", use: () => ROOMS.camppiscine.actors.ptc.talk() },
    table: { n: 'table du pastis', r: [1585, 430, 150, 160], look: "Du pastis. Sans eau. Patoche dit que l'eau, sur cette planète, c'est du gaspillage." },
    enceinte: { n: 'enceinte Bluetooth', r: [1740, 430, 130, 180], at: [1740, 845, 'b'], look: () => g(F.enceinte ? "L'autre enceinte. Patoche les a par deux : ce sont des jumelles." : "Une énorme enceinte. Elle joue la même chanson depuis 2519. La planète entière connaît la chorégraphie. Contre son gré."), take: () => F.enceinte ? D(`PTC: Une, ça va ! Deux, faut déclarer à la CAF !`) : D(`PTC: Touche pas à MON ENCEINTE ! Elle est fragile ! Si tu la veux, faut la gagner au boulodrome !`) },
    transats: { n: 'transats', r: [110, 270, 440, 340], look: "Des transats, réservés par des serviettes. Les propriétaires sont morts, mais les serviettes tiennent bon." },
    sortie: { n: 'accueil du camping', r: [560, 200, 340, 200], at: [900, 850, 'b'], exit: 'campaccueil', look: "Retour à l'accueil." } },
  actors: { ptc: { c: 'PTC', x: 1240, y: 850, look: "Patoche. Slip léopard, tongs, chemise ouverte sur un destin. L'homme a trouvé sa forme définitive en 1998 et n'a plus jamais fait de mise à jour.",
    on: { aimant: `PTC: Oh, un aimant ! C'est marrant, mes boules bougent. HAHAHA ! T'as entendu ? MES BOULES BOUGENT !`, rouge: `PTC: Ah non, moi je suis nature. Enfin, si tu insistes…`, '*': `PTC: Tu joues, ou tu fais un vide-grenier ?` },
    talk: async () => { if (F.petWin) return D(pick1([`PTC: Le champion ! Tu repasses quand tu veux ! Moi, je m'entraîne la nuit, en cachette de moi-même.`, `PTC: J'ai refait le match dans ma tête. J'ai encore perdu.`])); const o = ['On fait une partie ?', 'C\'est quoi, l\'enjeu ?', 'Ça vous arrive de baisser le son ?', 'Pas maintenant.']; const i = await choose(o); await g(o[i]);
      if (i === 1) return D(`PTC: Si tu gagnes : MON ENCEINTE ! Une vraie ! Quarante watts, neuf kilos, la prunelle de mes oreilles. Et mon jeton de caddie porte-bonheur.
Et si je perds ?
PTC: Tu payes ta tournée, et tu écoutes mon avis sur les impôts.`); if (i === 2) return D(`PTC: Baisser le QUOI ?
Le SON !
PTC: QUEL MELON ?`); if (i === 3) return D(`PTC: T'as peur ! Il a peur ! C'est beau, un homme qui se connaît !`);
      if (!F.aimantC) { F.pet1 = 1; await D(pick1([`Je me concentre. Je vise. Je lance…
*sfx boom
CRI: (au loin) AÏE !
PTC: T'as touché un campeur du bloc C. C'est pas éliminatoire, mais c'est pas des points.
PTC: Treize à zéro ! FANNY ! Allez, je me ressers. Je surveille plus rien, moi, après une victoire.`, `Ma boule part à gauche, hésite, réfléchit à sa vie, et tombe dans la piscine.
*sfx splash
PTC: Treize-zéro ! Ta boule a préféré se NOYER ! Bon, je me ressers un petit jaune.`, `Je lance comme on lance une start-up : avec confiance, et dans un mur.
*sfx boom
PTC: Treize-zéro ! Oh, tu ferais presque de la peine ! Pause pastis !`])); await g("Il me faudrait un petit coup de pouce. Quelque chose qui attire le métal. Je dis ça, je dis rien."); return; }
      F.petWin = 1; F.enceinte = 1; await D(`Je me concentre. Je vise. Je lance n'importe comment.
*wait 400
La boule part à droite… s'arrête… fait DEMI-TOUR… contourne une chaise…
*sfx click
CLAC. Collée au cochonnet.
PTC: …
PTC: Elle a fait le tour de la CHAISE.
C'est l'effet Lagrange. Comme le point.
*sfx click
CLAC. CLAC. CLAC. Toutes. Même celles de Patoche. Même sa gourmette.
*sfx tada
PTC: Treize à… treize à ma MONTRE ! T'as gagné ! 4 211 victoires, et je perds contre un livreur de sushis !
PTC: Prends l'enceinte. Prends soin d'elle. Et tiens, mon jeton porte-bonheur : apparemment, il marche plus.`); give('enceinte'); give('jeton'); await g("Me voilà avec une énorme enceinte dans les bras. Il paraît que ça change une vie."); } } } });

/* ===================== DUNES ===================== */
R('campdune', { name: 'La dune du Ver Solitaire', bg: 'bg_campdune', music: 'camping', act: 2, walk: [[430, 850], [700, 800], [1200, 800], [1420, 850], [1560, 872], [1640, 884], [420, 884]], sc: [790, 300, 884, 390], fx: [['sand'], ['glow', 700, 350, 330, 'rgba(255,170,80,1)'], ['dust', 14]], entry: { def: [1380, 862, 'l'] }, fg: [{ z: 710, p: [[590, 610], [760, 670], [1000, 690], [1200, 660], [1370, 590], [1400, 800], [560, 800]] }],
  first: `Les dunes. Un cratère. Un panneau avec un ver géant qui mange un parasol. Je sens que je vais regretter mes tongs.`,
  hs: {
    panneau: { n: 'panneau', r: [130, 260, 370, 590], look: "Un panneau : un ver, un parasol, aucune explication. En dessous, un avis : « Emplacement calme. Voisin envahissant. 2 étoiles. »" },
    cratere: { n: 'cratère', r: [580, 500, 790, 200], at: [960, 820, 'b'], look: () => g(F.verOk ? "Le cratère est vide. Il y a un petit mot : « Partis à Versailles. V. & V. »" : "Un cratère. Au fond, quelque chose soupire. Un soupir de quarante mètres."), use: () => g("Je ne descends pas là-dedans. Mais avec un bruit bien rythmé, on pourrait le faire monter, lui."),
      on: { enceinte: async () => { if (F.verOk) return g("Il est en lune de miel. Je ne vais pas lui mettre du zouk."); if (F.verLa) return g("Il est déjà là. Et il a déjà mal à la tête."); G.hero.pose = 'crouch'; await D(`Je pose l'enceinte au bord du cratère, et je lance le tube de l'été 2519.
*sfx boom
*wait 400
*sfx boom
BOUM. BOUM. BOUM. « C'est la danse… du petit bidon… »
*wait 400
*shake 26
*sfx boom`); await appear('ver', { c: 'VER', x: 975, y: 745, h: 520, z: 700, behind: 1, at: [860, 830, 'r'], ...verDef }); F.verLa = 1; await D(`VER: QUI OSE ME RÉVEILLER AVEC DU ZOUK ?!
Pardon ! C'est pour un trophée !
VER: Oh. De la visite. *renifle* Excusez-moi, je ne suis pas maquillé.`); }, veronique: () => F.verLa ? romance() : g("Il faudrait d'abord le faire sortir. On ne présente pas une dame à un trou."), megaphone: `OHÉ ! LE VER !
*wait 500
VER: (au loin) …J'suis pas là.` } },
    serviette: { n: 'serviette', r: [1220, 700, 350, 140], look: "Une serviette, une tong, plus de touriste. Une tranche de vie." },
    parasol: { n: 'parasol', r: [1460, 440, 340, 310], look: "Un parasol mâchouillé. Il a été recraché. Trop de polyester." },
    tong: { n: 'tong', r: [1565, 790, 120, 65], look: "Une tong gauche. La droite est en cours de digestion." },
    camping: { n: 'retour au camping', r: [1600, 340, 320, 480], at: [1575, 900, 'r'], pri: 1.3, exit: 'campaccueil', look: "Au loin, les guirlandes du camping." } },
  enter: async () => { if (F.verLa && !F.verOk) await appear('ver', { c: 'VER', x: 975, y: 745, h: 520, z: 700, behind: 1, at: [860, 830, 'r'], ...verDef }); } });
const verDef = { look: "Le Ver Solitaire. Quarante mètres, douze rangées de dents et un énorme besoin de parler.", on: { veronique: () => romance(), tuyau: `VER: C'est un tuyau.
Oui.
VER: Vous avez cru que j'allais tomber amoureux d'un TUYAU ? Sans même un peu de maquillage ? J'ai des STANDARDS.`, rouge: `VER: Ce n'est pas pour moi. Mais sur une autre… oh, sur une autre…`, galette: `VER: Merci, je suis au régime. J'ai mangé un minibus.`, enceinte: `VER: Pitié, non. J'ai encore la danse du petit bidon dans les oreilles. Et je n'ai pas d'oreilles.`, '*': `VER: C'est gentil. Je vais encore l'avaler par politesse et le regretter.` }, talk: () => tree('ver', [
  { q: 'Pourquoi on vous appelle le Ver Solitaire ?', a: `VER: Au début, c'était un jeu de mots. Et puis les années passent, et le jeu de mots, il mange seul le soir.` },
  { q: 'Vous n\'avez pas de famille ?', a: `VER: Des cousins. Ils font du cinéma. TROIS films ! On ne m'a même pas invité à l'avant-première. J'ai fini par y aller. Il n'y a pas eu de séance suivante.` },
  { q: 'Vous avez avalé un cochonnet en or ?', a: `VER: J'ai cru que c'était une bague de fiançailles. Un homme le tendait vers moi, en souriant, à genoux…
Il remettait un prix de pétanque.
VER: Je l'ai GARDÉ. C'est tout ce qu'il me reste d'un malentendu. Je ne le rendrai que pour l'AMOUR.` },
  { q: 'Vous avez essayé les applis ?', a: `VER: J'ai mis une photo de mon mauvais côté. On m'a répondu : « C'est quel côté ? »
VER: Il y en avait une, pourtant. « Annelée, beige, aime les longues traversées. » C'était un pipeline.` },
  { q: 'Votre type, c\'est quoi ?', a: `VER: Souple. Discrète. Annelée. Avec un joli rouge à lèvres.` },
  { q: 'Je reviens.', end: 1, a: `VER: C'est ce qu'ils disent tous. Surtout les randonneurs.` }]) };
X('tuyau', 'rouge', async () => { await D(`Un peu de rouge ici… deux petits cils au feutre…
*wait 300
*sfx magic
Oh là là. J'ai créé quelqu'un. Elle s'appelle Ver-Onique. Elle me plaît un peu. C'est un problème pour plus tard.`); lose('tuyau', 'rouge'); give('veronique'); });
async function romance() {
  await D(`Monsieur le Ver… je vous présente Ver-Onique.
*wait 700
VER: …
VER: Oh.
*sfx magic
VER: Oh, mademoiselle. Vous… vous ne dites rien. C'est reposant.
VER: Vous êtes de la région ? … Un silence. Quelle profondeur.
VER: Moi non plus, je n'aime pas les parasols. MON DIEU, ON A TOUT EN COMMUN.
VER: Je crois que… je crois que j'ai comme… un creux… non, une boule…
*wait 400
*sfx burp
*shake 24
VER: BUUUUUUUURP. Oh, pardon. L'ÉMOTION.
Quelque chose de doré et de tiède vient de m'atterrir dans les mains.
VER: Gardez-le ! Je n'ai plus besoin de souvenirs : j'ai un AVENIR !
VER: Venez, Ver-Onique. Je connais une petite faille, à VER-sailles.
N: Ils s'enfoncèrent ensemble dans le sable. Ils eurent, dit-on, beaucoup de petits arrosoirs.`); lose('veronique'); vanish('ver'); F.verOk = 1; F.trophee = 1; give('trophee'); sfx('tada');
}
ITEMS.trophee.open = async () => { if (F.trophOuvert) return g("Il est vide, maintenant. Comme tous les trophées, à l'intérieur."); F.trophOuvert = 1; await D(`Je dévisse… ça colle… c'est du suc gastrique, ça va partir…
Il y a un papier dedans !`); await quart('q4'); }; ITEMS.trophee.use = ITEMS.trophee.open; ITEMS.trophee.solo = 0;
ROOMS.campaccueil.actors.sim.on.trophee = (h => async () => { if (!F.trophOuvert) await ITEMS.trophee.open(); await h(); })(ROOMS.campaccueil.actors.sim.on.trophee);

/* ===================== CARAVANE ===================== */
R('campmobil', { name: 'Chez Simone', bg: 'bg_campmobil', music: 'camping', act: 2, walk: [[800, 840], [1160, 800], [1560, 800], [1640, 850], [1640, 884], [780, 884]], sc: [790, 420, 884, 490], fx: [['glow', 490, 260, 260, 'rgba(255,200,110,1)'], ['steam', 1345, 540], ['dust', 26]], entry: { def: [1560, 850, 'l'] },
  first: `Chez Simone. Tout est sous plastique : le canapé, la télé, les souvenirs.`,
  hs: {
    canape: { n: 'canapé sous plastique', r: [80, 560, 670, 430], look: "Un canapé sous plastique. Il attend une grande occasion depuis 2490." },
    photo1: { n: 'photo de bébé barbu', r: [350, 230, 110, 130], look: "Barbe-Bulle bébé. Il avait déjà la barbe. L'accouchement a dû être un documentaire." },
    photo2: { n: 'photo encadrée', r: [160, 210, 100, 150], look: "Simone jeune, sur une planche à voile solaire. Elle était dangereuse." },
    photo3: { n: 'petite photo', r: [265, 285, 70, 80], at: [810, 860, 'l'], look: ["Un jeune homme en chemise à manches courtes, devant une agence grise. Il sourit. Au dos : « B. B., premier jour. Il va AIDER les gens ! »", "B. B.… Ça me rappelle quelque chose. Une signature. Au bas d'une lettre de radiation. Non. Ça doit être un hasard."] },
    maniques: { n: 'maniques', r: [160, 430, 300, 180], look: "Des maniques au crochet. L'une dit « Fait maison », l'autre « Refait maison »." },
    fenetre: { n: 'fenêtre', r: [610, 270, 330, 330], look: "La vue sur le désert. Le sable avance de deux mètres par an. La taxe foncière aussi." },
    gateau: { n: 'quatre-quarts', r: [780, 490, 160, 110], at: [880, 850, 'l'], look: "Un quatre-quarts sous cloche. Il y a un post-it : « Pour Bubulle ». Il est daté d'hier. Il y en a un par jour, d'après les miettes.", take: "Non. Il y a des limites. Celle-ci est au beurre." },
    four: { n: 'gazinière', r: [1260, 480, 140, 290], look: "Un gratin mijote depuis hier. Il a développé un accent." },
    cahier: { n: 'cahier de recettes', r: [1430, 460, 130, 100], at: [1460, 810, 'b'], look: () => g(F.galette ? "Le cahier de recettes. La page du quatre-quarts est arrachée : c'est moi qui l'ai." : "Le cahier de recettes de Simone. « Quatre-quarts de Bubulle ». La page est protégée par un regard, dans mon dos, que je sens d'ici.") },
    telm: { n: 'téléphone mural', r: [1575, 350, 80, 210], look: "Un téléphone à cadran. Le nom « BUBULLE » est en premier dans le répertoire. Avec une croix en face de chaque dimanche où il n'a pas appelé." },
    porte: { n: 'sortie', r: [1650, 200, 220, 710], at: [1610, 850, 'r'], exit: () => { sfx('door'); return 'campaccueil'; }, look: "La sortie. Avec un paillasson : « Essuie tes pieds et mange. »" } } });

/* ===================== FIN DE L'ACTE II ===================== */
async function finActe2() {
  F.qrscan = 1; music('espace');
  await D(`Bon. Tout le monde est prêt ? Je scanne le QR code complet.
*sfx bip
RV: « Ce site utilise des cookies. »
NON ! On clique sur REFUSER ! Enzo, REGARDE-MOI : on clique sur REFUSER !
ENZ: Y a pas de bouton « refuser ».
PQ: Il y en a un, capitaine. Page quatorze, en gris clair sur gris clair.
*sfx click
RV: « Dommage. Voici les coordonnées de la Grosse Barrette. Elle est à DUBAÏ-SUR-NÉANT, chez… »
Chez qui ?
RV: « …chez Barbe-Bulle. »
*wait 500
Chez BARBE-BULLE ?! Il avait la barrette CHEZ LUI depuis le début ?
RV: « Le QR code contient la CLÉ du coffre. Elle vient d'être activée. Merci de votre confiance. »
PQ: Capitaine. Je crois que nous venons de lui livrer le colis.
*shake 26
*sfx alarm
SYN: (haut-parleur) Bonjour à tous ! Merci pour votre contribution bénévole ! On adore l'énergie !`);
  await art('cs_capture', `N: Un rayon tracteur saisit le Découvert Autorisé comme une pince saisit une peluche. Mais en réussissant.
BUL: LAGRANGE ! Tu as cherché mes morceaux, tu les as recollés, tu me les as livrés, et tu n'as même pas demandé de POURBOIRE ! Tu es mon meilleur employé !
BUL: Emparez-vous de lui ! En CELLULE ! Et confisquez-lui TOUT !
SOL: Personne ne bouge ! Solène Éclipse, inspectrice… de l'URSSAF.
*wait 500
L'URSSAF ?!
SOL: Cinq ans d'infiltration. Il n'a JAMAIS déclaré ses squelettes.
BUL: Madame Synergie ! Un avocat !
AV: Présent.
BUL: PAS CELUI-LÀ !
N: Dans la confusion, on vous arrache vos objets un par un. Tous, sauf un papier que vous glissez dans votre chaussette. Il sent le beurre.`);
  F.recetteCachee = 1; for (const i of G.s.inv.slice()) if (!['tel', 'bracelet'].includes(i)) lose(i); give('tel', 1); give('bracelet', 1);
  await card('ACTE III', 'Le Temps de résiliation'); G.s.act = 3; UI.inv(); await go('cellule');
}
