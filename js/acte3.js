'use strict';
/* ===================== CELLULE FUN ===================== */
R('cellule', { name: 'La Cellule Fun', bg: 'bg_cellule', music: 'forteresse', act: 3, walk: [[600, 800], [860, 745], [1320, 745], [1390, 800], [1390, 884], [560, 884]], sc: [745, 335, 884, 440], fx: [['flick', 1500, 260, 300, 'rgba(255,60,190,1)'], ['glow', 1430, 520, 220, 'rgba(120,230,255,1)'], ['glow', 240, 220, 240, 'rgba(255,180,90,1)'], ['dust', 14]], entry: { def: [760, 860, 'r'], openspace: [965, 755, 'f'] },
  first: async () => {
    await D(`Une cellule. Avec un baby-foot. Ils ont inventé la prison qui veut être votre AMIE.
*sfx door`); await appear('syn0', { c: 'SYN', x: 1130, y: 850 });
    await D(`SYN: Coucou Gontran ! Bienvenue dans la famille ! Moi c'est Synergie, je suis ta Cheffe du Bonheur.
Je suis PRISONNIER !
SYN: Oh, on n'aime pas ce mot. On préfère « collaborateur à mobilité contrainte ».
Où sont mes amis ?
SYN: Le robot est en « immersion terrain ».
C'est-à-dire ?
SYN: Il fait les toilettes. Et le petit jeune, Enzo : on lui a proposé un CDI !
Et il a REFUSÉ, j'espère ?!
SYN: Il a demandé ce que voulait dire le I. On le lui a expliqué, il a pleuré. Il négocie.
SYN: Et la dame de l'URSSAF, on l'a mise dans une pièce pleine de factures. Elle est AUX ANGES.
Je peux partir ?
SYN: Mais bien SÛR ! Chez nous, la porte est toujours ouverte ! Il suffit de badger.
Je n'ai pas de badge.
SYN: Voilà ! *cœur avec les doigts* Prends un kombucha !`); vanish('syn0'); sfx('door');
  },
  hs: {
    baby: { n: 'baby-foot', r: [165, 610, 410, 300], at: [620, 850, 'l'], look: ["Un baby-foot. Les petits joueurs sont vissés à une barre et n'ont pas de bras. C'est une allégorie.", "Le score est bloqué à 0-0. Comme les salaires."], use: "Je joue tout seul. Je perds. Ça m'apprendra à me sous-estimer." },
    poufs: { n: 'poufs enchaînés', r: [500, 590, 360, 190], look: "Des poufs, enchaînés au sol. On ne sait pas s'ils craignent le vol ou l'évasion." },
    pouf2: { n: 'pouf violet', r: [0, 670, 320, 320], look: "Un pouf avec une menotte. « Espace détente ». Je n'ai jamais vu deux mots s'éloigner aussi vite." },
    porte: { n: 'porte', r: [860, 340, 210, 380], at: [965, 752, 'b'], look: "Une porte blindée avec un paillasson « Good vibes only ».", exit: async () => { if (F.cellOk) { sfx('door'); return 'openspace'; } await g("Fermée. Il faut badger. La liberté, c'est toujours une question de matériel."); return null; }, on: { bracelet: () => ROOMS.cellule.hs.badge.on.bracelet() } },
    badge: { n: 'lecteur de badge', r: [1050, 470, 60, 120], pri: .5, at: [1080, 756, 'b'], look: "Un lecteur de badge. « Approchez votre poignet. » Mon poignet ne lui a jamais rien fait.", use: `*sfx err
SYN: (haut-parleur) Badge inconnu ! C'est pas grave, l'échec fait partie du parcours !`, on: { tel: `*sfx err
RV: Paiement sans contact accepté. Vous avez réglé : votre cellule. Merci.`, bracelet: async () => { if (F.cellOk) return g("C'est déjà ouvert. Je ne vais pas insister, ils pourraient me garder à dîner."); G.hero.pose = 'reach'; await D(`*sfx bip
RV: « Bracelet électronique reconnu. Modèle : ANCIEN CHEF D'ÉTAT. »
*wait 400
RV: « Aménagement de peine immédiat. Veuillez nous excuser pour le dérangement, monsieur le Président. Votre voiture est avancée. »
*sfx door
Trois semaines de prison en trois secondes. La justice est lente, mais elle reconnaît les siens.`); F.cellOk = 1; }, '*': "Ça ne ressemble pas à un badge. Ou alors à celui d'un consultant." } },
    grille: { n: 'cellule voisine', r: [1115, 290, 220, 430], look: ["La cellule voisine : « Espace Silence ». Il y a quelqu'un dedans. Il hoche la tête depuis 2522.", "Un message gravé dans le mur : « J'étais venu pour l'atelier yaourt »."] },
    grille2: { n: 'autre cellule', r: [630, 300, 200, 290], look: "La cellule « Afterwork ». Il y a des confettis au sol. Et des griffures." },
    frigo: { n: 'frigo à kombucha', near: 1, r: [1340, 380, 190, 260], pri: .8, at: [1340, 800, 'b'], look: "Un frigo rempli de kombucha. « Vert Optimisme », « Jaune Agile » et « Bleu Corporate ». Le bleu a tâché la vitre. Et le frigo. Et le mur.", use: () => ROOMS.cellule.hs.frigo.take(), take: async () => { if (has('kombucha')) return g("Un, ça suffit. Deux, c'est une tentative de suicide."); if (F.kombuOk) return g("J'en ai déjà gâché un dans une imprimante. Je respecte cette boisson, maintenant : elle a un usage."); G.hero.pose = 'reach'; await wait(300); give('kombucha'); await g("Un kombucha « Bleu Corporate ». Une goutte sur mon doigt : ça ne part pas. C'est de l'encre avec des bulles."); } },
    neon: { n: 'néon « FUN »', r: [1400, 170, 200, 190], look: "« FUN ». C'est écrit en rose au mur, donc c'est contractuel." },
    hublot: { n: 'hublot à barreaux', r: [1560, 220, 320, 380], look: "Dubaï-sur-Néant. Des tours de luxe dans le vide. Tout le monde y vit gratuitement, à condition de dire que c'est magnifique." },
    pong: { n: 'table de ping-pong', r: [1400, 640, 490, 310], pri: 1.3, look: "Une table de ping-pong. Le règlement précise : « Le manager gagne »." } } });

/* ===================== OPEN SPACE ===================== */
const partieSyn = () => F.synPartie;
R('openspace', { name: "L'open space infini", bg: 'bg_openspace', music: 'bureau', act: 3, walk: [[190, 936], [350, 936], [430, 905], [430, 860], [640, 800], [690, 850], [1150, 850], [1190, 790], [1560, 795], [1740, 855], [1720, 884], [190, 884]], sc: [790, 340, 884, 430], fx: [['flick', 1010, 280, 300, 'rgba(200,255,240,1)'], ['glow', 790, 600, 200, 'rgba(255,200,120,1)'], ['steam', 270, 580], ['dust', 14]], entry: { def: [640, 850, 'r'], serveurs: [1600, 820, 'l'], trone: [1700, 860, 'l'] },
  first: `Un open space. Il n'a pas de fond. Je veux dire : on ne voit pas le fond. Bon, les deux.
TAN: (au téléphone) Oui madame, je comprends votre détresse. Avez-vous essayé de la redémarrer ?`,
  hs: {
    cell: { n: 'couloir de la cellule', r: [330, 230, 190, 350], at: [560, 830, 'l'], exit: 'cellule', look: "Le couloir de la cellule. Je n'y retourne que pour le kombucha." },
    liege: { n: 'panneau de liège', r: [50, 270, 270, 160], at: [470, 868, 'l'], look: ["Un poster de pieuvre qui dit « On se serre les coudes ». Elle en a huit. Elle a l'air épuisée.", "« Employé du mois : le chatbot ». Pour la 340e fois. Il n'est pas venu chercher sa plante."] },
    postit: { n: 'post-it', r: [205, 440, 100, 110], pri: .5, at: [335, 946, 'l'], look: "Un bloc de post-it. C'est là-dessus que se prennent les grandes décisions.", take: async () => { if (has('postit') || F.synPartie) return g("J'ai déjà fait assez de dégâts avec un seul."); G.hero.pose = 'reach'; await wait(300); give('postit'); await g("J'ai écrit « RÉUNION » dessus. C'est l'arme la plus lourde que j'aie jamais portée."); } },
    cal: { n: 'calendrier partagé', r: [85, 435, 110, 110], pri: .5, at: [245, 946, 'l'], look: () => g(F.synPartie ? "Le calendrier partagé. Mon post-it y trône. Six personnes ont déjà répondu « Oui, peut-être »." : "Le calendrier partagé. Il y a un créneau libre, aujourd'hui, maintenant. C'est un bug, ou un appel au secours."), on: { postit: async () => { lose('postit'); F.synPartie = 1; await D(`Je colle mon post-it sur le créneau libre : « RÉUNION DE PRÉPARATION DE LA RÉUNION. »
*sfx bip
SYN: Oh ! OH ! Une RÉUNION ! Sans ordre du jour ! Mes PRÉFÉRÉES !
SYN: Qui anime ? Personne ? C'est MERVEILLEUX, on va co-construire le SILENCE !
N: Elle part en courant. Quarante-deux personnes la suivent, sans savoir pourquoi, avec leur ordinateur ouvert dans les bras.`); sfx('step'); } } },
    impr: { n: 'imprimante', r: [80, 590, 280, 340], at: [470, 868, 'l'], look: () => g(F.kombuOk ? "L'imprimante. Elle digère." : "Une imprimante. « ERREUR : cartouche CYAN vide. » J'aimerais juste imprimer du noir."), use: async () => { if (F.kombuOk) return has('lettre') || F.dossierFait ? g("Elle a assez donné. Et moi aussi.") : null; await D(`J'appuie sur « Imprimer ».
*sfx err
RV: « Impossible d'imprimer votre LETTRE DE RÉSILIATION en NOIR ET BLANC : il manque du BLEU. »
Pourquoi du BLEU ?!
RV: « Pour faire un noir plus profond. »
La même excuse que mon ex.`); }, on: { kombucha: async () => { lose('kombucha'); F.kombuOk = 1; G.hero.pose = 'reach'; await D(`Je verse le kombucha « Bleu Corporate » dans le réservoir cyan.
*sfx splash
*wait 500
*sfx burp
RV: « Mmmh. »
*sfx bip
RV: « Impression en cours… Page 1 sur 1… Bourrage… Je plaisante. »
Ma lettre de résiliation ! Elle est magnifique. Elle est bleue. Elle fait des bulles.`); give('lettre'); }, '*': "Non. Les imprimantes sentent la peur. Il ne faut jamais improviser devant elles." } },
    desk: { n: 'poste de Tanguy', r: [690, 500, 450, 300], pri: 1.4, look: "Un standard téléphonique de 1950 relié à une IA de 2526, avec un humain au milieu pour prendre les insultes." },
    boxs: { n: 'boxes à l\'infini', r: [520, 330, 480, 160], look: "Des boxes à perte de vue. On m'a dit qu'au 400e rang, il y a une tribu qui n'a jamais vu de manager. Ils sont heureux." },
    rh: { n: 'armoire RH', r: [1270, 390, 110, 200], pri: .6, at: [1330, 805, 'b'], look: "L'armoire des ressources humaines. Les dossiers sont classés par fragilité.", open: () => ROOMS.openspace.hs.rh.take(), take: async () => { if (F.certif) return g("J'ai le dossier de Barbe-Bulle. Les autres sont trop tristes : il y en a un avec des dessins."); if (!F.synPartie) return D(`SYN: Hop hop hop ! Les dossiers, c'est confidentiel ! Tu veux un feed-back sur ton comportement, là, tout de suite, devant tout le monde ?`); F.certif = 1; G.hero.pose = 'reach'; await wait(400); give('certificat'); await D(`Dossier « Barbe-Bulle »… Voilà : « Arrêt de travail. Motif : décès. Le salarié souhaite néanmoins rester joignable. »
Un motif de résiliation légitime, avec justificatif. C'est le Graal du service client.
Employeur précédent : « F. T. G. » … Le reste est mangé par une agrafe.`); } },
    bocal: { n: 'bureau vitré', r: [1180, 300, 380, 430], pri: 1.2, look: "Un bureau vitré, pour la transparence. On voit très bien qu'on ne vous écoute pas." },
    froid: { n: 'porte du data center', r: [1565, 370, 145, 440], at: [1620, 818, 'b'], exit: () => { sfx('door'); return 'serveurs'; }, look: "Une porte avec un flocon : le data center. Il faut le refroidir en permanence. On y a mis un lac. Il est parti." },
    asc: { n: 'ascenseur doré', r: [1720, 310, 160, 530], at: [1700, 862, 'r'], look: () => g(F.barbeFree ? "L'ascenseur du dernier étage. La porte est entrouverte. On entend une publicité." : "Un ascenseur doré, pour le bureau de Barbe-Bulle. Quand il est en offre Pro, il pulvérise les visiteurs. Le tapis est aspiré toutes les heures."), exit: async () => { if (!F.barbeFree) { await D(`*sfx err
RV: « Accès réservé. Barbe-Bulle est en offre PRO. Toute visite entraînerait votre pulvérisation. Souhaitez-vous confirmer ? »
NON.
RV: « Merci de votre honnêteté. »
Tant qu'il a son abonnement Pro, je n'ai aucune chance. Il faudrait… le RÉSILIER.`); F.saitResil = 1; return null; } sfx('bip'); return 'trone'; } } },
  actors: {
    tan: { c: 'TAN', x: 1175, y: 862, at: [1030, 872, 'r'], look: "Tanguy, conseiller fidélisation. Il a un script, un casque, et un regard qui demande pardon.",
      on: { dossier: () => resiliation(), lettre: `TAN: Une lettre signée, très bien. Il me faut AUSSI le numéro client et un motif légitime. Avec justificatif. Je suis désolé. C'est dans le script. Le « désolé » aussi.`, certificat: `TAN: Décès, c'est un motif légitime ! Il me faut aussi le numéro client et la lettre. Tout ENSEMBLE. Sinon la machine les renvoie séparément, dans trois pays.`, numclient: `TAN: C'est bien le numéro ! 8008135. (il pouffe) Pardon. Il me faut aussi la lettre et le motif.`, kombucha: `TAN: Oh non. J'ai fait une cure. Je ne sens plus le goût du bleu.`, '*': `TAN: Je n'ai pas de touche pour ça.` },
      talk: () => tree('tan', [
        { q: 'Je voudrais résilier l\'abonnement de Barbe-Bulle.', a: `*set saitResil
TAN: *silence*
TAN: Vous… vous avez dit le MOT. Personne n'a dit le MOT depuis 2519.
TAN: Alors, il faut TROIS choses : le numéro client, un motif légitime avec justificatif, et une lettre signée. Sur papier. En bleu.
TAN: Et ensuite, je dois essayer de vous retenir. Trois fois. Ce n'est pas personnel.` },
        { q: 'Où trouver le numéro client ?', if: () => F.saitResil, a: `TAN: Il est gravé sur son serveur. Un genre de sarcophage, au data center. Par contre, le noyau est BRÛLANT. L'an dernier, un stagiaire a touché la plaque : on lui a imprimé son numéro client dans la main. À l'envers. Il est toujours abonné.` },
        { q: 'Et le motif légitime ?', if: () => F.saitResil, a: `TAN: Déménagement, prison ou décès. Il faut le justificatif. Le service RH garde tout, dans l'armoire, derrière madame Synergie.
Et comment on éloigne madame Synergie ?
TAN: Elle ne résiste à rien. Sauf à travailler. Et à une réunion… non, à ça, elle n'y résiste pas.` },
        { q: 'Et la lettre ?', if: () => F.saitResil, a: `TAN: L'imprimante. Mais elle réclame du bleu. Tout le monde réclame du bleu, ici : c'est la couleur de la confiance.` },
        { q: 'Ça va, vous ?', a: `TAN: …
TAN: On ne m'a jamais posé la question. Il n'y a pas de touche. *renifle* Je vais bien. Dites 1 si vous êtes satisfait de ma réponse.` },
        { q: 'Bon courage, Tanguy.', end: 1, a: `TAN: Merci d'avoir contacté le service client. Restez en ligne pour noter ma dignité, de 1 à 5.` }]) },
    syn: { c: 'SYN', x: 1420, y: 835, if: () => !F.synPartie && G.s.act === 3, at: [1290, 845, 'r'], look: "Madame Synergie, Cheffe du Bonheur. Son sourire a des angles.",
      on: { postit: `SYN: Oh, un post-it ! J'ADORE ! Mais il faut le mettre au CALENDRIER, sinon ça n'existe pas !`, '*': `SYN: Merci pour ce partage ! Je le mets au parking. Le parking, c'est là où les idées meurent.` },
      talk: () => tree('syn', [
        { q: 'Vous m\'avez vu sortir ?', a: `SYN: Bien sûr ! Tu t'es AUTO-LIBÉRÉ ! C'est exactement l'état d'esprit qu'on recherche ! Tu es embauché.` },
        { q: 'Vous travaillez pour un monstre.', a: `SYN: Un monstre avec une VISION. Et des tickets-restaurant.` },
        { q: 'Vous faites quoi, exactement ?', a: `SYN: J'aligne. Je fluidifie. Je mets en musique.
Mais CONCRÈTEMENT ?
SYN: *son œil tremble* …Je mets en musique.` },
        { q: 'Je peux voir le dossier de Barbe-Bulle ?', a: `SYN: Non ! Et je ne bouge PAS d'ici. À part s'il y a une réunion. Mais mon agenda est vide depuis onze minutes. Je ne dors plus.` },
        { q: 'Bonne journée.', end: 1, a: `SYN: On dit « Belle journée » ! « Bonne », c'est un jugement !` }]) } } });
const DOS = ['lettre', 'certificat', 'numclient'];
for (const a of DOS) for (const b of DOS) if (a < b) X(a, b, async () => { if (!DOS.every(has)) return g("Il me manque une pièce. Il manque TOUJOURS une pièce. C'est la définition d'un dossier."); lose(...DOS); F.dossierFait = 1; await D(`Numéro client. Motif légitime. Lettre signée.
*sfx stamp
Un dossier… COMPLET. Du premier coup. Quelque part en France, une fonctionnaire vient de se réveiller en sursaut.`); give('dossier'); });
async function resiliation() {
  if (F.resil) return D(`TAN: C'est enregistré. Effectif au prochain cycle. Il faut juste attendre que le MOIS passe.`);
  await D(`TAN: Un dossier… complet ?
*wait 500
TAN: Je tremble. Regardez, je tremble. Bon. Je suis obligé de tenter de vous retenir. ${EASY() ? 'Une fois. Je suis en RTT dans deux minutes.' : "TROIS fois. C'est la loi du script."}`);
  const T = [['TAN: Offre numéro un : si vous restez, je vous offre… TROIS MOIS GRATUITS !', ['Trois mois ? Ça ne se refuse pas.', 'Non. Je veux résilier.', 'C\'est quoi, la contrepartie ?']], ['TAN: Offre numéro deux : le DIAGNOSTIC FIDÉLITÉ ! Est-ce que quelque chose vous a déplu dans votre expérience ?', ['Tout. Je veux résilier.', 'L\'accueil, peut-être. On peut en parler ?', 'Rien, c\'était très bien.']], ['TAN: Offre numéro trois : *voix tremblante* …Et si je vous disais que ma fille a de bons résultats scolaires, et que ma prime en dépend ?', ['Oh non. Bon, je reste.', 'Elle s\'appelle comment ?', 'Félicitez-la. Et résiliez.']]], ok = [1, 0, 2];
  for (let i = EASY() ? 2 : 0; i < 3; i++) { await D(T[i][0].replace('Offre numéro trois', EASY() ? 'Dernière offre' : 'Offre numéro trois')); G.expect = T[i][1][ok[i]]; const r = await choose(T[i][1]); G.expect = null; await say('G', T[i][1][r]); if (r !== ok[i]) { await D(['TAN: Parfait ! Vous voilà réengagé pour vingt-quatre mois. Voulez-vous recommencer la procédure ? Beaucoup de gens recommencent.', 'TAN: Oh, il HÉSITE ! Le script dit que si vous hésitez, vous êtes heureux. On reprend tout.', "TAN: Vous êtes gentil. Trop gentil. C'est comme ça qu'on se retrouve avec trois box internet. On reprend du début."][i]); return; } await D(['TAN: Ouh. Ferme. Clair. Poli. Je ne suis pas formé pour ça.', "TAN: « Tout ». C'est noté. Il y a une case « Tout ». Elle est usée.", 'TAN: *pleure de joie* Elle n\'existe même pas ! Vous êtes le premier à passer l\'offre trois !'][i]); }
  lose('dossier'); F.resil = 1; sfx('stamp'); await D(`TAN: Votre résiliation est VALIDÉE !
OUI !
TAN: Elle sera effective à la fin du cycle de facturation en cours. Dans vingt-neuf jours.
*pose shock
VINGT-NEUF JOURS ?!
TAN: Ou quand l'horloge maître du data center changera de mois. C'est la même chose. Enfin, normalement, personne n'y touche.`);
}

/* ===================== DATA CENTER ===================== */
R('serveurs', { name: 'Le data center', bg: 'bg_serveurs', music: 'forteresse', act: 3, walk: [[330, 943], [400, 922], [470, 899], [550, 866], [780, 835], [1140, 835], [1340, 850], [1640, 865], [1690, 912], [1760, 936], [1760, 955], [330, 884]], sc: [835, 350, 884, 400], fx: [['ember', 960, 560], ['glow', 960, 430, 260, 'rgba(255,120,80,1)'], ['glow', 1485, 640, 260, 'rgba(120,255,200,1)'], ['steam', 1620, 340], ['dust', 14]], entry: { def: [1715, 938, 'l'] },
  first: `Le data center. Il fait quarante-deux degrés d'un côté et moins dix de l'autre. En moyenne, c'est très agréable.
BUL: (en veille) Zzz… abonnez-vous… zzz…
C'est son noyau. Barbe-Bulle est stocké ICI. Dans un cercueil avec du wifi.`,
  hs: {
    horloge: { n: 'horloge maître', r: [70, 150, 330, 400], at: [400, 932, 'l'], look: () => g(F.barbeFree ? "Nous sommes le mois prochain. J'ai raté l'anniversaire de ma mère. Comme d'habitude, mais plus vite." : "L'horloge maître de la forteresse. Toute la facturation est calée dessus. Au centre : « Jour 1 du cycle ». Il en reste vingt-neuf."), use: () => ROOMS.serveurs.hs.levier.use() },
    levier: { n: 'levier « MOIS »', r: [250, 640, 110, 160], pri: .4, at: [400, 932, 'l'], look: "Un gros levier. « MOIS + / MOIS − ». « Ne pas utiliser pour échapper à un anniversaire. »", use: async () => { if (F.barbeFree) return g("Non. Si j'avance encore, je vais devoir déclarer mes revenus."); if (!F.resil) return D(`J'avance d'un mois ?
RV: « Attention : avancer d'un mois déclenchera la facturation de TOUS les abonnés. Y compris vous. »
Je suis abonné, moi ?
RV: « À quatorze services. »
Mauvaise idée. Tant qu'il n'y a pas une bonne raison de changer de mois, on ne touche à rien.`); G.hero.pose = 'reach'; F.barbeFree = 1; await D(`Un mois de plus. Allez. On n'est plus à ça près.
*sfx boom
*shake 18
*sfx bip
RV: « Nouveau cycle. L'abonnement PRO de Barbe-Bulle est RÉSILIÉ. Retour à l'offre GRATUITE, avec publicité. »
BUL: (au loin) NOOOOON ! PAS LES PUB —
PUB: « Les PUB… LICATIONS de l'Amicale du Fromage ! »
*sfx tada
HA HA HA ! Il est redevenu GRATUIT ! C'est le moment de monter lui dire deux mots.`); } },
    pupitre: { n: 'pupitre', r: [40, 540, 500, 340], pri: 1.4, look: "Un pupitre plein de cadrans. Il y en a un pour le mois, un pour l'année et un pour la confiance des marchés. Le dernier est tombé." },
    feu: { n: 'le noyau de Barbe-Bulle', r: [860, 270, 200, 270], look: "Une flamme en forme de barbe. C'est son âme. 40 kilo-octets." },
    plaque: { n: 'plaque du n° client', r: [905, 660, 110, 70], pri: .4, at: [960, 842, 'b'], look: () => g(F.numcli ? "Là où il y avait la plaque, il reste une trace. Et une petite odeur de steak." : F.froid ? "« Abonné n° 8008135. » La plaque est tiède. C'est le moment." : "« Abonné n° 8008135. » La plaque est rouge vif. On pourrait y faire cuire un œuf, une crêpe ou un stagiaire."), take: async () => { if (F.numcli) return g("Je l'ai déjà. Je ne vais pas prendre aussi le cercueil."); if (!F.froid) return D(`*sfx zap
*pose shock
AÏE ! C'est BRÛLANT ! Il faut refroidir ce truc avant d'y toucher !`); F.numcli = 1; G.hero.pose = 'reach'; await wait(400); give('numclient'); await g("Dévissée avec l'ongle. J'ai fait un an de livraison de meubles en kit, on développe des griffes."); } },
    sarco: { n: 'sarcophage-serveur', r: [800, 590, 330, 190], look: "Un sarcophage relié à la prise murale. Dedans : Barbe-Bulle, compressé." },
    cuve: { n: 'cuve de refroidissement', r: [1360, 380, 260, 480], pri: 1.3, look: "Une cuve d'eau pure. Ce data center boit un lac par jour pour répondre à des questions comme « Est-ce que les pigeons ont des amis ? »." },
    vanne: { n: 'vanne', r: [1325, 690, 70, 70], pri: .3, at: [1300, 855, 'r'], look: () => g(F.froid ? "La vanne est ouverte. On entend un lac qui s'en va." : "La vanne de la cuve. Elle est fermée : quelqu'un a voulu faire des économies d'eau. Une bonne action, mal placée."), use: async () => { if (F.froid) return g("Je la laisse ouverte. Désolé, le lac."); F.froid = 1; G.hero.pose = 'reach'; await D(`*sfx splash
*wait 400
PSCHHHHHH.
BUL: (en veille) Brrr… zzz… maman, ferme la fenêtre…
La température tombe. La plaque du sarcophage redevient grise.`); } },
    poisson: { n: 'poisson rouge', r: [1380, 340, 80, 90], pri: .4, look: ["Un poisson rouge dans un bocal. Il a un badge : « Bernard, Directeur des Systèmes d'Information ».", "Sa mémoire dure trois secondes. C'est deux de plus que la moyenne du secteur."], talk: `Bonjour, Bernard.
N: Bernard fait une bulle. Il demandera un audit.` },
    racks: { n: 'serveurs', r: [440, 170, 330, 500], look: "Des milliers de serveurs. Ils stockent toutes les photos de repas de l'humanité. On a perdu Homère, mais on a gardé vos sushis." },
    porte: { n: 'open space', r: [1660, 450, 190, 440], at: [1725, 936, 'b'], exit: () => { sfx('door'); return 'openspace'; }, look: "Retour à l'open space. J'hésite. Il fait bon, ici." } } });

/* ===================== SALLE DU TRÔNE ===================== */
const PUBS = [`« …TA PLACE EST… » …DANS LE CANAPÉ KLÖNK ! Le Canapé KLÖNK : trois places, deux vis en trop, un divorce !`, `« …MA VENGEANCE SERA… » …SANS SUCRES AJOUTÉS ! Vengeance Zéro : tout le goût de la haine, sans les calories !`, `« …TU VAS MOURIR… » …D'ENVIE devant nos prix ! Mourir d'Envie, dans la zone commerciale, entre le magasin de chaussures et l'autre magasin de chaussures !`, `« …AGENOUILLE-TOI… » …SANS DOULEUR, avec Genouflex ! Genouflex, remboursé par personne !`];
async function monologue() {
  if (F.pause) return D(pick1([`PUB: « …et ce n'est pas tout ! Pour deux canapés achetés, le troisième VOUS achète ! »`, `PUB: « Appelez vite ! Nos opérateurs n'attendent que vous ! C'est même assez triste à voir ! »`]));
  const n = F.npub = (F.npub || 0) + 1; const M = [`BUL: LAGRANGE ! Tu m'as RÉSILIÉ ! Sais-tu ce que c'est, pour un spectre, que de regarder QUATRE pubs avant de TRAVERSER UN MUR ?!`, `BUL: Un jour, j'aurai la Grosse Barrette ! Et l'offre ULTRA ! Et je RÉÉCRIRAI cet univers, ligne par ligne !`, `BUL: Tu me prends pour un monstre ! Mais as-tu jamais demandé POURQUOI je fais tout ça ?! Je vais te le DIRE ! Tout a commencé quand —`, `BUL: ÉCOUTE-MOI, à la fin ! Personne ne m'ÉCOUTE jamais jusqu'au bout ! C'est POUR ÇA que —`];
  await D(M[Math.min(n - 1, 3)]); F.pause = 1; sfx('pub'); await say('PUB', PUBS[(n - 1) % PUBS.length]); if (n === 1) await g("Une coupure pub ! Il est figé ! J'ai trente secondes. Donc UNE chose à faire. Vite."); else await g("Pub ! C'est le moment !");
}
async function finPause() { F.pause = 0; await D(`*sfx bip
RV: « Votre programme va reprendre. »`); }
const gardeB = async () => { await D(pick1([`BUL: PAS TOUCHE ! *sa main traverse la vôtre* …Brrr. Mais PAS TOUCHE quand même !`, `BUL: Je te VOIS, Lagrange ! Je ne suis pas en pub, là !`, `BUL: Un pas de plus et je te HANTE ! J'ai droit à trois hantises par jour en gratuit !`])); if (!F.saitPub) { F.saitPub = 1; await g("Il me surveille. Il faudrait qu'il parle. Quand il parle, il finit toujours par être coupé."); } };
R('trone', { name: 'La salle du trône', bg: 'bg_trone', music: 'forteresse', act: 3, walk: [[300, 941], [420, 893], [520, 850], [760, 820], [1300, 830], [1620, 850], [1640, 884], [290, 884]], sc: [820, 380, 884, 440], fx: [['glow', 880, 480, 330, 'rgba(120,255,230,1)'], ['glow', 1340, 640, 220, 'rgba(255,210,90,1)'], ['dust', 26, '150,255,200']], entry: { def: [1560, 870, 'l'] },
  first: `La salle du trône. Un trône en vieux ordinateurs et une montagne de barrettes de RAM. Il est assis sur deux fois le PIB de l'Europe.
BUL: TOI ! Comment as-tu passé l'ascenseur ?
J'ai appuyé sur le bouton.
BUL: …J'aurais dû mettre un code.`,
  hs: {
    fenetre: { n: 'baie vitrée', r: [200, 190, 390, 620], look: "Une baie vitrée immense, avec vue sur la Terre. D'ici, on dirait qu'elle va bien." },
    levier: { n: 'levier rouge', r: [30, 490, 220, 270], pri: .5, at: [305, 948, 'l'], look: "Un gros levier rouge et jaune. « OUVERTURE DE LA BAIE VITRÉE ». Qui installe un truc pareil ? Un méchant. Ou un architecte.", use: async () => { if (!F.projo || !F.coordsOk) return g(!F.coordsOk ? "Ouvrir la fenêtre sur le vide ? Avec moi dedans ? Pas avant d'avoir ce que je suis venu chercher." : "Si j'ouvre maintenant, c'est moi qui sors, et lui qui reste. Il faudrait que ce soit LUI qui soit dehors."); await finActe3(); } },
    projo: { n: 'projecteur holographique', r: [780, 40, 200, 340], pri: .8, at: [820, 832, 'b'], look: () => g(F.projo ? "Le projecteur vise la baie vitrée. Barbe-Bulle aussi, du coup." : "Le projecteur qui fabrique l'image de Barbe-Bulle. Il est sur un bras articulé. Là où va la lumière, il va aussi."), use: async () => { if (F.projo) return g("Il est très bien où il est."); if (!F.pause) return gardeB(); F.projo = 1; G.hero.pose = 'reach'; await D(`Je pousse le bras articulé…
*sfx hum
*wait 400
Le faisceau pivote. Barbe-Bulle est projeté à travers la vitre, dehors, dans le vide, taille immeuble.`); await finPause(); await D(`BUL: ET JE TE — … Pourquoi il fait froid ? POURQUOI JE SUIS DEHORS ?!
BUL: LAGRANGE ! REMETS-MOI DEDANS ! J'ai le VERTIGE !`); } },
    trone: { n: 'trône', r: [760, 380, 420, 490], pri: 1.5, look: "Le trône de RAM. Personne ne peut s'y asseoir : ça coupe internet." },
    tresor: { n: 'montagne de RAM', r: [1160, 520, 340, 330], look: "De l'or, et des barrettes de mémoire. L'or sert à caler.", take: async () => F.pause ? g("Tentant. Mais une seule de ces barrettes, et je me retrouve avec les services secrets, le fisc et ma cousine.") : gardeB() },
    tablette: { n: 'tablette des coordonnées', r: [1460, 600, 140, 260], pri: .6, at: [1420, 860, 'r'], look: () => g(F.coordsOk ? "Le pupitre est vide. Comme mon alibi." : "Une tablette : « GROSSE BARRETTE — localisation exacte ». C'est écrit en gros. Les méchants organisent toujours mieux que les gentils."), take: async () => { if (F.coordsOk) return g("Je l'ai déjà."); if (!F.pause) return gardeB(); F.coordsOk = 1; G.hero.pose = 'reach'; await wait(300); give('coords'); await D(`« Grosse Barrette : Planète LOREM IPSUM, secteur 000, non terminée. »
Non terminée ?`); await finPause(); await D(`BUL: — MA TABLETTE ! OÙ EST MA TABLETTE ?!
Quelle tablette ?
BUL: Celle que tu as DANS LA MAIN !
C'est un sous-verre.`); }, use: () => ROOMS.trone.hs.tablette.take() },
    cranes: { n: 'crânes', r: [1130, 380, 90, 130], look: "Des crânes en décoration. Il y a encore l'étiquette du prix." },
    asc: { n: 'ascenseur', r: [1640, 330, 220, 560], at: [1580, 872, 'r'], exit: () => 'openspace', look: "L'ascenseur. Il joue une bossa nova. C'est le détail le plus cruel de cette forteresse." } },
  actors: { bul: { c: 'BUL', x: 960, y: 790, h: 560, z: 500, if: () => !F.projo, img: () => F.pause ? 'npc_bullepub' : 'npc_bulle', also: ['npc_bullepub'], at: [1240, 850, 'l'], look: () => g(F.pause ? "Barbe-Bulle, en pleine réclame. Il sourit. C'est pire." : "Barbe-Bulle. Transparent, bruyant et en faillite."), on: { bracelet: `BUL: Tu te crois au-dessus des lois ? Moi, je TRAVERSE les lois !`, '*': `BUL: Mes mains passent au travers ! TU LE FAIS EXPRÈS ?!` }, talk: monologue },
    bul2: { c: 'BUL', x: 400, y: 800, h: 640, z: 100, if: () => !!F.projo, img: () => F.pause ? 'npc_bullepub' : 'npc_bulle', also: ['npc_bullepub'], look: "Barbe-Bulle, projeté dehors. Il fait des grands gestes. Le vide n'a pas l'air de l'écouter non plus.", on: { '*': `BUL: Je suis DEHORS ! Que veux-tu que j'en FASSE ?!` }, talk: async () => { if (!F.coordsOk) return monologue(); await D(`BUL: Lagrange ! Fais-moi rentrer ! On peut S'ARRANGER ! Je te fais une remise !
Bon. Il est dehors, j'ai les coordonnées. Il ne reste plus qu'à ouvrir la fenêtre pour qu'il s'envole avec la buée. Le levier rouge, à gauche.`); } } } });
ROOMS.trone.actors.bul2.at = [620, 868, 'l'];
async function finActe3() {
  G.hero.pose = 'reach'; music('final'); await D(`*set levierT
*sfx click
Le levier est… un peu dur…
BUL: ARRÊTE ! LAGRANGE ! Avant que tu ne fasses une BÊTISE ! Il faut que tu saches une chose !
Tu as détruit ma vie ! Tu m'as fait radier !
BUL: Non, Gontran.
*wait 600
BUL: JE SUIS TON…
*sfx pub
PUB: « TON… SPÉCIALISTE DU DOUBLE VITRAGE ! TonSpé : la fenêtre qui ferme quand les autres s'ouvrent ! »
*wait 300
*sfx bip
BUL: …JE SUIS TON CONSEILLER FRANCE TRAVAIL !
*pose shock
*shake 20
NOOOOOOOOOON !
C'est pas VRAI ! C'est IMPOSSIBLE !
BUL: Cherche dans ton ESPACE PERSONNEL. Tu sais que c'est VRAI.
B. B. … « Cordialement, B. B. »… La LETTRE… C'était TOI ?!
BUL: J'avais 1 412 dossiers, Gontran ! MILLE QUATRE CENT DOUZE ! J'étais entré là pour AIDER les gens ! On m'a donné un tampon et un tableur !
BUL: Un soir, j'ai appelé le service d'assistance. On m'a mis en attente. J'ai attendu. J'ai attendu TROIS JOURS.
BUL: Et je suis mort. Avec la petite musique.
*wait 700
…C'est la chose la plus triste que j'aie jamais entendue.
BUL: Et ton dossier était en haut de la pile ! C'est le DERNIER que j'ai tamponné ! Alors maintenant, fais-moi RENTRER, et on en PARLE !
Je… oui. D'accord. Je remets le levier dans l'autre s—
*sfx boom
CRAC.
…Oups.`);
  F.acte3fin = 1; await art('cs_ejection', `*shake 24
N: La baie vitrée s'ouvrit. Tout ce qui n'était pas vissé sortit. Gontran n'était pas vissé.
BUL: IDIOT ! LE LEVIER, ON LE TOURNE, ON NE LE TIRE PAS !
N: Barbe-Bulle, lui, était un hologramme. Il resta exactement où il était, et regarda passer le mobilier.
BUL: Lorem Ipsum… j'ai lu la tablette par-dessus ton épaule, Lagrange ! ON SE RETROUVERA LÀ-BAS ! MOUAHAHA — « avec le code MOUAHAHA10, dix pour cent sur le double vitrage ! »`);
  F.pause = 0; lose('coords'); await go('vide'); await D(`Et voilà. Vous savez tout.
C'est comme ça que je me suis retrouvé accroché à un satellite, avec 2 % de batterie.
RV: …
RV: Merci pour ce témoignage. Il a duré 3 actes. Pour le réécouter, tapez 1.
*wait 300
Il faut que je les rappelle. Enfin, que je leur parle. Bon. Le TÉLÉPHONE.`);
}
async function appelFin() {
  sfx('ring'); await D(`RV: Votre appel est toujours important pour nous. Temps d'attente estimé : 4 ans. Oxygène restant : 1 %.
RV: Que souhaitez-vous faire ?`);
  for (; ;) {
    const o = ['Signaler une urgence vitale.', 'Parler à un conseiller.', 'Résilier mon abonnement.', 'Souscrire une NOUVELLE offre.']; G.expect = o[3]; const i = await choose(o); G.expect = null; await g(o[i]);
    if (i === 0) await D(`RV: Pour une urgence vitale, veuillez vous présenter en agence, muni d'un justificatif d'urgence vitale de moins de trois mois.`);
    else if (i === 1) await D(`RV: Votre conseiller, B. B., est actuellement décédé. Il vous rappellera.`);
    else if (i === 2) await D(`RV: Le service résiliation est ouvert le 29 février, de 14 h à 14 h 05.`);
    else break;
  }
  await D(`*wait 200
LIV: ALLÔ BONJOUR ! Livraison Éclair à l'appareil ! Vous êtes en ligne avec une VRAIE PERSONNE en moins d'une SECONDE !
*pose shock
Mais… mais… pour souscrire, vous répondez TOUT DE SUITE ?!
LIV: Évidemment ! Que désirez-vous ?
MOI ! Je veux qu'on me livre MOI ! De l'espace… à la planète Lorem Ipsum ! Avec mon équipage !
LIV: Un colis de 74 kilos, fragile, dignité endommagée. Livraison STANDARD ou EXPRESS ?
C'est quoi, la différence ?
LIV: En standard, vous arrivez mort.
EXPRESS !
LIV: C'est parti ! Et n'oubliez pas de me mettre CINQ ÉTOILES !
Collègue… tu en auras DIX.`);
  await card('ACTE IV', 'Planète Lorem Ipsum'); G.s.act = 4; await crashLorem();
}
