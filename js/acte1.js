'use strict';
/* ===================== PROLOGUE ===================== */
R('vide', { name: 'Le vide intersidéral', bg: 'bg_vide', music: 'espace', act: 0, float: true, noShadow: true, walk: [[640, 700], [1000, 660], [1080, 760], [700, 800]], sc: [600, 430, 900, 470], entry: { def: [900, 760, 'f'] }, fx: [['dust', 20, '200,210,255']],
  first: async () => {
    if (F.acte3fin) return;
    await D(`N: Quelque part entre Mars et la fin du mois.
*pose shock
Bon. Pas de panique, Gontran.
Tu es accroché à un satellite par un câble de recharge USB-Z. Il te reste 2 % de batterie et 2 % d'oxygène.
Statistiquement, il y en a un des deux qui va lâcher en premier.
`); await D(G.pad ? `N: Pour jouer : A agit, X fait autre chose, Y ouvre votre sac. Justement : il y a un TÉLÉPHONE dedans.` : `N: Pour jouer : survolez, lisez les pensées de Gontran, cliquez. Votre sac est en bas à droite. Justement : il y a un TÉLÉPHONE dedans.`); },
  hs: {
    satellite: { n: 'satellite', r: [1180, 40, 700, 560], look: ["Un satellite de télécom. Il y en a tellement autour de la Terre qu'on ne voit plus les étoiles, mais on a la 9G aux toilettes.", "Il porte un autocollant « Propriété de SpaceEgo ». En orbite depuis cinq cents ans. L'action a perdu 50 % la première semaine et ils cherchent encore pourquoi."], use: "Je le tiens déjà à deux mains. C'est la relation la plus stable de ma vie." },
    cable: { n: 'câble de recharge', r: [1000, 380, 170, 300], pri: .5, look: "Le câble est mon seul lien avec la vie. Il fait un mètre. Pourquoi ils font toujours des câbles d'un mètre ?", use: "Si je lâche, je meurs. Si je tire, je meurs aussi, mais avec du style.", pull: "Non. NON. Même vous, là, derrière l'écran : non." },
    station: { n: 'station spatiale', r: [60, 640, 620, 400], look: "La station Châtelet-Les-Astres. Vue d'ici, elle est magnifique. L'odeur ne porte pas dans le vide." },
    nebuleuse: { n: 'nébuleuse', r: [300, 60, 700, 480], look: ["Une nébuleuse en forme de visage qui se moque de moi. Même l'univers a un avis.", "AV: Pour des raisons juridiques, cette nébuleuse ne ressemble à personne de connu. Merci."] },
    ordures: { n: 'détritus', r: [700, 820, 700, 60], look: "Une lunette de toilettes, trois boîtes de pizza et un cône de chantier. L'humanité a conquis l'espace, et elle a oublié de sortir les poubelles." },
  } });

async function appelProlog() {
  sfx('ring'); await D(`RV: Bienvenue chez France Travail Galactique ! Votre appel est important pour nous. Temps d'attente estimé : 4 ans.
RV: Dites en quelques mots le motif de votre appel. Par exemple : « Je suis en fin de droits ».`);
  for (; ;) {
    const i = await choose(['Je suis en train de mourir dans l\'espace.', 'Je voudrais parler à un être humain.', 'AU SECOURS !']);
    if (i === 0) { await D(`Je suis en train de mourir dans l'espace.
RV: J'ai compris : « Je voudrais m'inscrire dans l'espace ». Est-ce bien cela ?
Non !
RV: J'ai compris : « Oh oui ».`); break; }
    if (i === 1) { await D(`Je voudrais parler à un être humain.
RV: J'ai compris : « Je voudrais partir à la mer, Germain ». Germain n'est pas disponible. Germain n'a jamais été disponible.`); }
    else await D(`AU SECOURS !
RV: Pour « Concours », tapez 1. Pour « Secousses », tapez 2. Pour rester calme, tapez votre voisin.`);
  }
  await D(`RV: Afin de traiter votre dossier, racontez votre situation. En commençant par le début. Depuis votre naissance.
On n'a pas le temps !
RV: Vous disposez de : deux. pour cent.
D'accord, d'accord. Alors voilà. Je m'appelle Gontran Lagrange. Lagrange, comme le point.
RV: Quel point ?
Le point de Lagrange.
RV: Et où voulez-vous en venir ?
Tout a commencé il y a trois jours. J'étais livreur. J'avais un toit. Un rêve. Et une paire de chaussures qui allaient ensemble.
*pose shock
Et en direct de l'espace, c'est VENDREDI SOIR !`);
  F.prolog = 1; G.started = true;
  await ouverture();
  await card('ACTE I', 'Châtelet-Les-Astres'); G.s.act = 1; await go('appart', 'reveil');
}
ITEMS.tel.use = async () => { if (G.s.room === 'vide' && !F.prolog) return appelProlog(); if (G.s.room === 'vide' && F.acte3fin) return appelFin(); G.busy = false; if (UI.hintMenu) UI.hintMenu(); G.busy = true; };

/* ===================== APPARTEMENT ===================== */
/* la télé de la capsule : info, la même une heure plus tard, mire, éteinte */
async function zappe() {
  const s = [1, 4, 3, 0], n = F.tele = s[(s.indexOf(F.tele || 0) + 1) % 4]; sfx('click'); await wait(n ? 500 : 250);
  await g({ 1: "BFMétéorite : « ALERTE INFO, IL SE PASSE PEUT-ÊTRE QUELQUE CHOSE. » En boucle depuis 2519.", 4: "BFMétéorite+1. La même panique, avec une heure de retard. C'est reposant.", 3: "La mire. Le seul programme qui ne me demande pas mon avis.", 0: "J'éteins. Elle a l'air vexée." }[n]);
}
R('appart', { name: 'Ma capsule', bg: 'bg_appart', music: 'station', act: 1, walk: [[620, 868], [1290, 850], [1560, 860], [1700, 884], [480, 884]], sc: [850, 490, 884, 520], fx: [['dust', 18]], entry: { def: [1600, 876, 'l'], reveil: [820, 872, 'f'] },
  first: `G: Bâââh. Quelle heure il est ?
N: Il est l'heure de payer le loyer.
Quatre mètres carrés, 1 400 balles par mois, charges comprises. Les charges, c'est surtout émotionnel.
Hier encore, j'étais livreur chez ÜberSpace. Ils m'ont remplacé par un drone. Et le drone a déjà obtenu un meilleur contrat.
Mais ce matin tout change ! J'ai pris une grande décision.
*pose shrug
Je m'appelle Gontran Lagrange, et je veux devenir PIRATE DE L'ESPACE !
N: Le voisin du dessus : « ET MOI JE VEUX DORMIR ! »`,
  hs: {
    lit: { n: 'lit-toilettes', r: [100,390,490,560], look: ["Mon lit se rabat au-dessus des toilettes. L'annonce disait « suite parentale avec salle d'eau ouverte ».", "La nuit, je dois choisir : dormir ou vivre."], use: "J'ai déjà dormi. J'ai rêvé que j'étais propriétaire. Je me suis réveillé en pleurant de rire." },
    douche: { n: 'douche', r: [440, 240, 330, 460], look: "Une douche de quarante centimètres. On n'y entre pas, on l'enfile." },
    linge: { n: 'linge sale', near: 1, r: [370,710,250,190], look: async () => { if (!F.piece) { F.piece = 1; G.hero.pose = 'crouch'; await wait(500); give('piece'); await g("Tiens ! Deux balles dans la poche d'un jean. C'est la meilleure rentrée d'argent de l'année."); } else await g("Plus d'argent. Juste une chaussette qui tient debout toute seule. Je l'appelle Bernard."); }, take: "Je suis pirate, pas lavandière. Et puis il s'accroche." },
    evier: { n: 'évier', r: [800,530,330,130], look: () => g(F.eponge ? "La vaisselle date d'une époque où j'avais des invités. En 2525, donc. Une fois." : "Une montagne de vaisselle. Au sommet, comme un drapeau : une éponge jaune."), take: async () => { if (F.eponge) return g("Je laisse la vaisselle au prochain locataire. C'est une tradition."); F.eponge = 1; G.hero.pose = 'reach'; await wait(400); give('eponge'); await g("Je prends l'éponge. Elle a résisté un peu. Elle a grogné, je crois."); }, use: "La dernière fois que j'ai fait couler l'eau, le compteur a lancé une cagnotte." },
    hublot: { n: 'hublot', r: [860,290,270,250], look: ["« Vue dégagée », disait l'annonce. C'est un mur. Un mur en briques. Dans l'espace. Quelqu'un a payé pour livrer des briques dans l'espace.", "Le mur n'a pas bougé. Au moins un truc stable dans ma vie."] },
    frigo: { n: 'mini-frigo', near: 1, r: [985,665,145,170], look: ["Dedans : un demi-citron et une moutarde de l'autre millénaire. Je m'en sers surtout pour m'éclairer.", "Le citron a commencé une carrière de penicilline."], open: "J'ouvre, je regarde, je referme. Dans dix minutes je reviendrai vérifier si un repas est apparu." },
    jeux: { n: 'étagère de jeux', r: [1175,290,180,220], look: ["Toutes mes boîtes de jeux. Aucune ne contient de disque. Les anciens payaient déjà très cher des boîtes vides. Les archéologues penchent pour des offrandes.", "J'ai précommandé le prochain à ma naissance. Je suis 812 millionième dans la file."] },
    telev: { n: 'vieille télé', r: [1360,240,170,170], at: [1548, 868, 'l'], look: () => g(F.telec ? "Sans télécommande, c'est juste un aquarium à mensonges." : "Ma télé à tube. La télécommande est posée dessus. Elle capte trois chaînes : BFMétéorite, BFMétéorite+1, et la mire."), take: async () => { if (F.telec) return g("La télé pèse quarante kilos et un procès."); F.telec = 1; G.hero.pose = 'reach'; await wait(400); give('telecommande'); await g("La télécommande universelle. À moi, l'univers !"); }, use: () => zappe(), on: { telecommande: () => zappe() } },
    photo: { n: 'bande de photos', r: [1530,475,55,135], if: () => !F.photo, look: "Une bande de Photomaton. Moi, quatre fois, sans sourire. J'avais mis une pièce pour être beau, elle n'a pas été rendue.", take: async () => { F.photo = 1; give('photo'); await g("Je prends une photo d'identité. Pour les papiers, ou pour la pierre tombale."); } },
    chaise: { n: 'chaise de gamer', r: [1300,520,220,360], look: "Ma chaise de gamer. Le scotch la tient, et elle me tient. C'est un couple solide." },
    lettre: { n: 'lettre de France Travail', r: [1028,668,90,60], pri: .5, look: [`« Cher Monsieur LAGRANGE, votre conseiller a trouvé un poste correspondant à votre profil : PIRATE (CDD, 35 h, panier-repas). »
« Tout refus entraînera votre radiation. De tout. Bien cordialement, votre conseiller dédié : B. B. »
C'est un signe du destin ! Enfin, un signe de l'administration. C'est plus lent, mais ça insiste.`, "Signé « B. B. ». Il ne s'est jamais présenté. Il est très suivi, comme conseiller : même moi je ne l'ai jamais vu."] },
    sortie: { n: 'sortie (quai)', r: [1590,210,250,674], exit: () => { sfx('door'); return 'quai'; }, look: "La sortie. C'est la plus belle pièce de l'appartement." },
  } });

/* ===================== QUAI ===================== */
R('quai', { name: 'Quai de la station', bg: 'bg_quai', music: 'station', act: 1, walk: [[640, 790], [1290, 800], [1560, 700], [1640, 700], [1760, 880], [300, 880], [330, 918], [520, 872]], sc: [700, 270, 880, 400], fx: [['flick', 830, 160, 300, 'rgba(255,190,90,1)'], ['glow', 1715, 200, 260, 'rgba(255,80,140,1)'], ['dust', 16]],
  entry: { def: [900, 850, 'f'], appart: [640, 840, 'r'], hall: [1400, 850, 'l'], toilettes: [1590, 720, 'f'], musee: [1640, 760, 'l'] },
  first: `Châtelet-Les-Astres. Le plus grand nœud de correspondances de la galaxie. Personne n'en est jamais ressorti par la bonne sortie.
On raconte qu'un touriste y cherche encore « le RER B ». Plus personne ne sait ce que c'était. Lui non plus.`,
  hs: {
    escalator: { n: 'escalator', r: [110, 230, 480, 480], at: [345, 936, 'b'], exit: () => { sfx('step'); return 'appart'; }, look: ["Escalator en panne depuis sept ans. L'affichette, « Nous faisons notre maximum », est bien plus ancienne que l'escalator. On se la transmet, de panne en panne.", "Techniquement, un escalator en panne, c'est un escalier. Mais il a fallu trois commissions pour l'admettre."] },
    cone: { n: 'cônes', r: [130, 740, 120, 150], look: "Des cônes de chantier. Le symbole universel de « on commence, mais on ne finit pas »." },
    panneau: { n: 'panneau', r: [725, 300, 390, 120], look: "« CHÂTELET-LES-ASTRES ». En dessous, quelqu'un a gravé : « Ici, j'ai perdu ma jeunesse et ma carte Navigo »." },
    affiche: { n: 'affiche déchirée', r: [720, 480, 90, 120], look: ["Une vieille affiche de cinéma : « AVENGEURS : RETRAITE JOUR ». L'histoire de douze super-héros qui attendent leur trimestre manquant.", "Dessous, il y a « DUNE, QUATORZIÈME PARTIE : ENCORE DU SABLE »."] },
    banc: { n: 'banc', r: [720, 610, 290, 180], look: "Un banc anti-SDF, anti-jeunes, anti-vieux et anti-fesses. Le design français dans toute sa bienveillance.", use: "Je m'assois. J'ai tout de suite mal. C'est très réussi." },
    distrib: { n: 'distributeur', r: [1020, 390, 240, 420], look: ["Un distributeur. Sandwich triangle, 14 balles. Le triangle est en supplément.", "Il y a un twist au chocolat coincé en E7 depuis plus longtemps que la Ve République."], use: "Il refuse mes pièces, ma carte et mon regard.", push: "Je le secoue. Une lumière s'allume : « Votre comportement a été signalé au twist. »" },
    tourniquet: { n: 'tourniquet (hall)', r: [1330, 440, 220, 340], at: [1420, 850, 'r'], exit: () => { sfx('bip'); return 'hall'; }, look: "Le tourniquet qui mène au grand hall. Il faut un ticket. Ou des genoux souples." },
    toil: { n: 'porte des toilettes', r: [1545, 490, 80, 120], at: [1590, 710, 'b'], pri: .5, exit: () => { sfx('door'); return 'toilettes'; }, look: "Les toilettes publiques. On les trouve à l'oreille." },
    train: { n: 'navette (ligne 1)', r: [1640, 440, 280, 430], at: [1700, 830, 'r'], look: "La navette de la ligne 1 : Louvre-Orbital, sans arrêt. La ligne 13, elle, a fait sécession. On attend toujours qu'elle arrive pour le lui reprocher.", exit: async () => { if (F.casier) { await D(`CTR: Accès au Louvre-Orbital INTERDIT aux personnes condamnées pour vol au Louvre-Orbital.
C'est logique.
CTR: C'est la première fois qu'on me le dit.`); return null; } await g("Direction le Louvre-Orbital !"); return 'musee'; } },
  },
  props: { gilet: { n: 'gilet fluo', img: 'it_gilet', x: 612, y: 745, w: 95, if: () => !F.gilet, look: "Le gilet fluo du chef de chantier, posé sur un cône. Un vêtement qui n'a jamais connu l'effort.", at: [650, 820, 'l'],
    take: async () => { if (!F.greve) return D(`DED: Hé ho ! Touche pas à mon gilet. C'est lui qui a le poste, moi je l'accompagne.`); F.gilet = 1; G.hero.pose = 'reach'; await wait(400); give('gilet'); await D(`Il est à moi ! Je sens déjà monter en moi une irrésistible envie… de ne rien faire en réunion.`); } } },
  actors: {
    dede: { c: 'DED', x: 470, y: 868, if: () => !F.greve, look: "Dédé, chef de chantier de l'escalator. Le chantier dure depuis sept ans. Le sandwich aussi.",
      on: { tract: async () => { await D(`DED: C'est quoi, ça ? Un préavis de grève ?
Oui.
DED: Contre quoi ?
C'est pas précisé.
DED: Pour combien de temps ?
Illimité.
*wait 500
DED: …
DED: Vingt-huit ans que j'attends qu'on me parle comme ça.
DED: Allez, je débraye ! Si on me cherche, je suis pas là. Comme d'habitude, mais avec des convictions !`); lose('tract'); F.greve = 1; await wait(300); await g("Il est parti en courant. C'est la première fois que ce chantier avance."); }, '*': `DED: Non merci, je suis en pause. Je suis en pause depuis la pose.` },
      talk: () => tree('dede', [
        { q: 'Ça avance, le chantier ?', a: `DED: Tranquille. On attend une pièce.
Depuis quand ?
DED: 2519. Elle vient de Roumanie. À pied.
Et vous êtes combien dessus ?
DED: Douze. Un qui creuse, onze qui regardent s'il creuse bien. Aujourd'hui c'est le jour de celui qui creuse. Il est en arrêt.` },
        { q: 'Je pourrais emprunter votre gilet ?', a: `DED: Mon gilet ? Malheureux ! Sans gilet, je suis un type assis avec un sandwich.
DED: AVEC le gilet, je suis un chantier.
DED: Tant que je travaille, il reste là. Faudrait que je sois en grève pour le lâcher. Et là, le syndicat a rien envoyé.` },
        { q: 'Vous voulez pas devenir pirate ?', a: `DED: Pirate ? Y a la mutuelle ?
Non.
DED: Alors c'est pas un métier, c'est un hobby.` },
        { q: 'Je vous laisse travailler.', s: "Je vous laisse… travailler.", end: 1, a: `DED: Pas de gros mots ici.` },
      ]) },
    controlo: { c: 'CTR', x: 1290, y: 862, look: ["Contrôlo-3000, robot contrôleur. Programmé pour l'amende. Il a verbalisé sa propre mère, une imprimante.", "Son œil rouge me scanne. Il cherche un motif. Il en trouvera un, il a toute la vie et une prime."],
      talk: () => tree('controlo', [
        { q: 'Bonjour ! Je veux devenir pirate de l\'espace.', a: `CTR: Bonjour. Bonjour : 35 balles. Conversation sans titre de transport.
CTR: Pour devenir pirate, il faut un Kbis de Pirate. Guichet unique, dans le hall, au fond, là où l'espoir s'arrête.` },
        { q: 'Pourquoi aucun vaisseau ne quitte la station ?', a: `CTR: Zone à Fusées Exclues. ZFE. Seuls les vaisseaux de moins de deux ans et de plus de 80 000 balles peuvent circuler.
Donc les riches.
CTR: Non. Les PROPRES. C'est la même liste, mais imprimée en vert.
On m'avait dit que c'était supprimé.
CTR: Supprimé, rétabli, suspendu, censuré, puis rétabli avec un logo. Il existe un ordre de moines qui étudie la question. Ils ne sortent plus qu'à vélo.` },
        { q: 'Vous avez déjà arrêté un vrai criminel ?', a: `CTR: Affirmatif. Une dame avait validé son ticket dans le mauvais sens.
CTR: Les vols de bijoux, en revanche, ne sont pas dans mon périmètre. Sauf si une alarme sonne. Aucune alarme ne sonne jamais.
*wait 300
CTR: Je le dis avec tristesse. J'adorerais une alarme.` },
        { q: 'Un vaisseau avec un Kbis pirate peut sortir ?', if: () => G.s.seen['controlo:1'], a: `CTR: Affirmatif. Véhicule professionnel. Exonéré. Le commerce avant tout.` },
        { q: 'Bonne journée.', end: 1, a: `CTR: Une journée, c'est 13,60. Le « bonne » est offert.` },
      ]) },
  } });

/* ===================== TOILETTES ===================== */
R('toilettes', { name: 'Toilettes publiques', bg: 'bg_toilettes', music: 'station', act: 1, walk: [[720, 790], [1240, 795], [1700, 866], [1720, 884], [420, 884]], sc: [790, 400, 884, 470], fx: [['flick', 960, 120, 420, 'rgba(120,255,140,1)'], ['glow', 420, 800, 260, 'rgba(170,90,255,1)']], entry: { def: [1640, 868, 'l'] },
  first: `Mon Dieu. On dirait que quelqu'un a gagné un pari ici.
Et que tout le monde l'a perdu ensuite.`,
  hs: {
    cabines: { n: 'cabines', r: [60,310,640,520], look: ["Trois cabines. Sous la porte du milieu, une lueur cosmique. J'entends chanter en latin.", "J'ai frappé. Une voix a dit « OCCUPÉ ». Puis « DEPUIS 1998 »."], use: "J'ai regardé dans l'abîme, et l'abîme n'avait pas tiré la chasse." },
    lavabos: { n: 'lavabos', r: [710,555,420,160], look: "Le robinet est à détection automatique. Il détecte que je suis pauvre et s'arrête.", use: "Trois gouttes. Le reste est parti refroidir un serveur qui dessine des chats en costume." },
    miroir: { n: 'miroir', r: [745,310,385,235], look: ["Je me regarde. Un jour, ce visage sera sur une affiche. « Avez-vous vu cet homme ? » Et les gens diront non.", "Ma moustache pousse à une vitesse géologique."] },
    seche: { n: 'sèche-mains', r: [1140,400,110,160], look: "Un sèche-mains à air tiède. Il ne sèche pas, il hésite.", use: "*sfx wind\nVoilà. Mes mains sont toujours mouillées, mais elles ont été écoutées." },
    soucoupe: { n: 'soucoupe', r: [1285,555,85,45], look: "Une soucoupe pour les pourboires. Dedans : un bouton de culotte et une cartouche d'encre. L'économie du ruissellement." },
    graffiti: { n: 'graffitis', r: [140,430,170,330], pri: .6, look: ["« Pour un bon moment, appelez l'URSSAF. »", "« C'était mieux dans cinq minutes. »", "« Régine est passée ici. Régine ne reviendra pas. »", "Un plan détaillé de la Pyramide du Louvre avec l'heure des rondes. Il n'y a qu'une ligne : « pas de ronde »."] },
    papier: { n: 'pyramides de papier', r: [1360, 440, 100, 300], look: "Des pyramides de papier toilette. On en a retrouvé de semblables dans les caves de l'ancienne Terre. Les savants pensent à un culte. Avec une grosse peur dedans.", take: "PQ: On ne touche pas au stock. Le stock, c'est la civilisation." },
    portillon: { n: 'portillon à pièces', r: [1280,560,100,230], look: () => g(F.wcpaye ? "Le portillon est ouvert. Comme mon portefeuille, mais lui il lui reste quelque chose." : "Accès au dame-pipi robotisé : 2 balles. Pour deux balles, au XXe siècle, on avait une baguette, un journal et un avenir."), on: { piece: async () => { sfx('cash'); lose('piece'); F.wcpaye = 1; await D(`*sfx door
Adieu, ma fortune.
PQ: Bienvenue, cher usager. Votre confort est ma prison.`); } }, use: "Il faut une pièce de deux balles. Il n'accepte ni la carte ni la détresse." },
    sortie: { n: 'sortie (quai)', r: [1730,280,160,604], exit: () => { sfx('door'); return 'quai'; }, look: "La sortie. Enfin, le deuxième plus beau moment de la visite." },
  },
  actors: { pq: { c: 'PQ', x: 1510, y: 768, h: 240, at: [1400, 862, 'r'], if: () => !F.pq, look: ["PQ-42, robot sanitaire. Deux bras en rouleaux de papier et le regard d'un être qui a tout vu. De près.", `Sur sa plaque : « Modèle PQ-2D2 ».
AV: OBJECTION ! Ce robot s'appelle PQ-42. Il n'a jamais mis les pieds dans une guerre, ni dans des étoiles.
Vous êtes qui, vous ?
AV: Maître Plagiat-Pouget, avocat du jeu. J'interviens quand vous frôlez la contrefaçon. Je vais beaucoup intervenir.`],
      on: { eponge: `PQ: Une collègue. Paix à son âme.`, '*': `PQ: Je ne prends pas ça. Je prends déjà beaucoup.` },
      talk: async () => { if (!F.wcpaye) return D(`PQ: Le dialogue est réservé aux clients. Deux balles.
PQ: Ce n'est pas moi qui fixe les règles. Moi, je fixe le plafond.`);
        await tree('pq', [
          { q: 'Ça va, le boulot ?', a: `PQ: Je suis un robot doté d'une intelligence de niveau 9. Je peux calculer la trajectoire d'une comète.
PQ: On m'a donné des bras en papier toilette.
PQ: J'ai longtemps cru en Dieu. Puis il y a eu un arrivage de kebabs.` },
          { q: 'Tu veux rejoindre mon équipage de pirates ?', keep: 1, if: () => !F.pqmerci, a: [`PQ: Impossible. Je suis en CDI. Je ne peux quitter mon poste qu'une fois mon objectif atteint : un client satisfait.
Et t'en es à combien ?
PQ: En quarante ans ? Des soupirs. Des plaintes. Un homme m'a pleuré dessus. Mais satisfait… il faudrait qu'on me le DISE.`, `PQ: Mon objectif n'est pas atteint. Un client satisfait. Un seul. Avec le mot magique.`] },
          { q: 'Tu es syndiqué ?', a: `PQ: Au SNRS. Syndicat National des Robots de Service. Nous avons obtenu le droit de soupirer.
*wait 300
PQ: Pfffff.` },
          { q: 'Une étoile. Le papier gratte.', if: () => !F.pqmerci, a: `PQ: Je transmets votre avis à la direction. La direction, c'est moi aussi. Je le prends mal deux fois.` },
          { q: 'Tu sais où est le vrai trésor ?', a: `PQ: Oui. Cabine 3. Quelqu'un a perdu une bague. Je ne vous dirai pas comment elle est entrée, ni par où elle est passée.` },
          { q: 'Merci.', s: "Merci. Vraiment. C'est propre. Enfin… c'est courageux.", if: () => G.s.seen['pq:1'], do: async () => { await D(`*wait 700
PQ: …
PQ: Pouvez-vous… répéter ?
Merci.
*sfx magic
PQ: Quarante ans. Quarante ans de service, et le premier « merci » vient d'un homme en chaussures dépareillées.
PQ: OBJECTIF ATTEINT. CONTRAT TERMINÉ. Je suis libre. J'ai de l'huile dans les yeux.
PQ: Capitaine, mon papier est à vous. Je vous attends dans le hall. Je pars en emportant tous les rouleaux : qu'ils souffrent.`); F.pq = 1; F.pqmerci = 1; sfx('tada'); toast('PQ-42 rejoint l\'équipage !'); return 'end'; } },
          { q: 'Je reviens. Peut-être.', end: 1, a: `PQ: C'est ce qu'ils disent tous. Puis ils mangent épicé.` },
        ]); } } } });

/* ===================== HALL ===================== */
R('hall', { name: 'Grand hall', bg: 'bg_hall', music: 'station', act: 1, sol: 990, walk: [[180, 790], [420, 772], [880, 768], [1480, 775], [1800, 880], [120, 880]], sc: [765, 290, 880, 400], fx: [['ember', 635, 690], ['flick', 540, 470, 200, 'rgba(255,80,200,1)'], ['glow', 1365, 420, 180, 'rgba(180,100,255,1)'], ['dust', 14]],
  fg: [{ z: 885, p: [[580, 700], [700, 700], [695, 800], [850, 830], [870, 880], [830, 930], [440, 940], [395, 880], [420, 820], [585, 800]] }],
  entry: { def: [1240, 868, 'l'], quai: [230, 800, 'r'], bar: [545, 780, 'f'], guichet: [890, 775, 'f'], schro: [1360, 790, 'f'], garage: [1640, 860, 'l'] },
  first: `Le grand hall. On y trouve de tout : un bar, une préfecture, une voyante. C'est-à-dire trois façons d'attendre sa mort.`,
  hs: {
    metro: { n: 'escalier (quai)', r: [70, 420, 280, 360], exit: 'quai', look: "L'escalier vers le quai. Il marche, lui. Normal, c'est un escalier." },
    bar: { n: 'bar « Le Trou Noir »', r: [460, 380, 170, 370], at: [545, 778, 'b'], exit: () => { sfx('door'); return 'bar'; }, look: "Le bar « Le Trou Noir ». Tout y rentre, rien n'en ressort. Surtout les salaires." },
    guichet: { n: 'Guichet Unique', r: [800, 280, 300, 470], at: [950, 775, 'b'], exit: () => { sfx('door'); return 'guichet'; }, look: "Le Guichet Unique. Unique, parce qu'ils ont fermé les autres." },
    borne: { n: 'borne de vérification d\'âge', r: [1105, 500, 140, 290], at: [1200, 800, 'l'], look: ["Une borne de vérification d'âge. La loi est si ancienne que plus personne ne sait de quoi elle protégeait les enfants. Des adultes, sans doute. Elle scanne le visage. Eux, ils portent des fausses barbes.", "Une plaque : « Ce dispositif respecte votre vie privée. Il la respecte tellement qu'il en garde une copie. »"], use: `RV: Analyse du visage… Âge estimé : 47 ans.
J'en ai 29 !
RV: Âge estimé après écoute de la voix : 52 ans.` },
    voyante: { n: 'ruelle de la voyante', r: [1270, 380, 190, 400], at: [1360, 785, 'b'], exit: () => { F.schroIci = !F.schroIci; return 'schro'; }, look: "« Madame Schrödinger : voyance, réparation de téléphones, point relais. » Le trépied de l'économie moderne." },
    garage: { n: 'garage de Thib', r: [1590, 330, 260, 520], at: [1690, 868, 'r'], exit: () => { sfx('door'); return 'garage'; }, look: "« Thib'Occaz : vaisseaux d'exception, crédits d'exception, victimes d'exception. »" },
    brasero: { n: 'brasero', r: [575, 640, 125, 200], at: [540, 775, 'f'], look: "Un brasero sur un rond-point. Quelque part dans l'ADN de l'humanité, il y a un rond-point qui sommeille.", on: { rapport: async () => perform2('give', ROOMS.hall.actors.fluo, 'rapport') } },
    rondpoint: { n: 'rond-point', r: [400, 840, 470, 100], look: "Un rond-point à l'intérieur d'une station spatiale. La France a perdu ses colonies, ses usines et son sens de l'humour, mais jamais ses ronds-points." },
    dome: { n: 'coupole', r: [300, 0, 1250, 270], look: "La coupole. Trois vitres manquent. Le ministère parle d'« aération structurelle »." },
  },
  actors: {
    fluo: { c: 'FLU', x: 330, y: 872, at: [470, 968, 'l'], look: "Marie-Fluo. Elle tient ce rond-point, comme sa mère, et la mère de sa mère. Il figure sur les cartes à leur nom. Son gilet est rose. Il paraît qu'il ne l'a pas toujours été.",
      on: { rapport: async () => { if (F.petition) return; await D(`FLU: C'est quoi, ce parpaing ?
Le rapport annuel de la Cour des comptes. 1 200 pages.
FLU: Quelqu'un l'a lu ?
Non. Jamais. Personne.
FLU: Alors il va enfin réchauffer quelqu'un.
*sfx boom
FLU: Regarde-moi ça. Le chapitre « Gaspillage » prend super bien. Tiens, gamin, je te file ma pétition. Deux millions de signatures. Elle a jamais servi à rien, autant qu'elle serve à toi.`); lose('rapport'); F.petition = 1; give('petition'); }, '*': `FLU: Ça brûle ? Non ? Alors garde.` },
      talk: () => tree('fluo', [
        { q: 'Vous manifestez contre quoi ?', a: `FLU: On sait plus trop. Ma mère tenait le rond-point, et sa mère avant elle. Le samedi, on allume le feu. C'est la coutume.
FLU: Y a un vieux chant qui dit que c'était pas pour l'essence, c'était pour le reste. L'essence, plus personne sait ce que c'est. Mais le reste, on l'a toujours.
Et le gilet ?
FLU: De famille. À l'origine, il était d'une autre couleur. Un jour, quelqu'un l'a lavé avec un drapeau rouge.` },
        { q: 'C\'est quoi ce rouleau ?', a: `FLU: Une pétition. Deux millions de signatures, sur neuf générations.
Et ça demande quoi ?
FLU: La première page s'est perdue. On signe quand même. Le jour où on la retrouve, ça va barder.`, },
        { q: 'Vous me donneriez votre pétition ?', if: () => !F.petition && G.s.seen['fluo:1'], keep: 1, a: `FLU: Donnant, donnant. Moi, j'ai froid. Trouve-moi un truc qui brûle longtemps et qui manquera à personne.` },
        { q: 'Vous voulez devenir pirate ?', a: `FLU: J'ai fait vingt ans d'intérim et trois plans sociaux. Tes abordages, ça me fait doucement rigoler.
FLU: Demande plutôt au gamin, là-bas, avec son téléphone. Il s'ennuie tellement qu'il s'est mis à lire les CGU.` },
        { q: 'Bon courage.', end: 1, a: `FLU: Le courage, j'en ai. C'est le reste qui manque.` },
      ]) },
    enzo: { c: 'ENZ', x: 1045, y: 815, if: () => !F.enzo, look: "Un ado de quatorze ans. Capuche, casque, téléphone. On dirait qu'il est livré dans son emballage.",
      on: { moustache: async () => { await D(`ENZ: C'est quoi cette dinguerie ?
Une moustache. En poils de chat.
ENZ: Mort ou vivant, le chat ?
Oui.
*wait 400
ENZ: Vas-y, j'la mets.
*sfx bip
RV: Analyse du visage… Âge estimé : 58 ans. Profession estimée : fromager. Bienvenue sur vos réseaux, monsieur !
ENZ: WESH. J'ai accès. J'ai accès à TOUT.
*wait 700
ENZ: …
ENZ: En fait c'est nul. C'est que des darons qui se disputent et des fruits en images de synthèse qui se trompent.
Du coup, l'équipage de pirates ?
ENZ: Ouais, grave. Mais tu me signes ma convention de stage. Et je note tout dans mon rapport.`); lose('moustache'); F.enzo = 1; sfx('tada'); toast('Enzo rejoint l\'équipage !'); }, telecommande: `ENZ: C'est quoi, un iPhone préhistorique ?`, '*': `ENZ: Frère, garde ta brocante.` },
      talk: () => tree('enzo', [
        { q: 'Salut, jeune ! Ça va ?', a: `ENZ: Me parle pas comme ça, on dirait mon prof de techno.
ENZ: Enzo. Stage d'observation de troisième. J'observe. C'est nul.
Tu observes quoi ?
ENZ: Toi, là. J'vais mettre « adulte en difficulté ».` },
        { q: 'Tu veux devenir pirate ?', keep: 1, if: () => !F.enzo, a: [`ENZ: Bof. Déjà, j'ai pas accès aux réseaux, c'est interdit aux moins de quinze ans. Alors pirate, sans pouvoir le poster, ça existe pas.
Et si je te faisais passer la vérification d'âge ?
ENZ: Tu me fais passer pour un vieux, je te suis jusqu'au bout de la galaxie. Mais la caméra, elle regarde les poils. Faut des poils.`, `ENZ: Trouve-moi une tête de daron et j'suis ton homme. Faut des poils, elle regarde que ça.`] },
        { q: 'Vous faites quoi, en histoire ?', a: `ENZ: La fin des anciens. Ils demandaient tout à des machines, et les machines répondaient « excellente question ». Du coup, ils ont arrêté de chercher la réponse.
ENZ: Y a eu un roi avec des lunettes bleues, aussi. Et ils se battaient pour un trésor, « la RAM ». D'après la prof, c'était un mouton.` },
        { q: 'Tu dois rendre quoi, comme rapport ?', a: `ENZ: Dix pages. « Ce que m'a appris le monde du travail. » Pour l'instant, j'ai écrit « Attendre ».` },
        { q: 'À plus, Enzo.', end: 1, a: `ENZ: C'est ça. Le bus, tonton.` },
      ]) },
    pqh: { c: 'PQ', x: 1400, y: 868, if: () => F.pq, look: "PQ-42 découvre la liberté. Il a peur de tout, sauf du papier.", talk: [`PQ: C'est donc ça, le dehors. Ça sent moins fort, et ça ment davantage.`, `PQ: J'ai vu une fontaine. J'ai proposé mes services par réflexe. J'ai honte.`, `PQ: J'attends le départ, capitaine. J'ai rangé les rouleaux par ordre de douceur.`] },
    enzh: { c: 'ENZ', x: 1045, y: 815, if: () => F.enzo, look: "Enzo, toujours avec sa moustache. Un vieux monsieur lui a parlé retraite pendant dix minutes.", talk: [`ENZ: Avec la moustache, on m'a proposé un crédit immobilier. J'ai dit oui, au cas où.`, `ENZ: On part quand ? Mon stage finit vendredi.`] },
  } });

/* ===================== BAR ===================== */
const JIMQ = [
  `JIM: J'ai demandé à ma grand-mère comment elle voulait être enterrée. Elle a dit : « Morte ». On n'a pas retenu cette option.`,
  `JIM: Mon ex disait que j'étais émotionnellement absent. Je l'ai appris par courrier.`,
  `JIM: Mon psy m'a dit : « Écrivez une lettre aux gens que vous détestez, puis brûlez-la. » C'est fait. Et les lettres, j'en fais quoi ?`,
  `JIM: Mon grand-père est mort en faisant ce qu'il aimait : ignorer un panneau.`,
  `JIM: On m'a dit que l'argent ne fait pas le bonheur. J'ai demandé à voir les deux en photo, j'ai choisi l'argent.`,
  `JIM: Ma femme voulait un truc qui passe de zéro à cent en trois secondes. Je lui ai offert une balance. Le procès est en mars.`,
  `JIM: J'ai fait un don à la recherche contre l'amnésie. Trois fois, paraît-il.`,
  `JIM: Les gens disent : « Il est parti trop tôt. » Mon oncle, c'était d'un restaurant. Sans payer. Ils l'ont rattrapé trop tôt aussi.`,
  `JIM: J'ai arrêté de boire. J'ai trouvé ça très surfait. C'était le quart d'heure le plus long de ma vie.`,
  `JIM: Mon médecin m'a donné six mois à vivre. Je ne pouvais pas payer la facture. Il m'en a redonné six.`,
  `JIM: Ma mère disait que j'étais un accident. Mon père, lui, disait « délit de fuite ».`,
  `JIM: J'ai rencontré quelqu'un sur une appli. Sur la photo, dix ans de moins. En vrai, un colocataire de plus.`,
  `JIM: J'ai voulu léguer mon corps à la science. La science a demandé s'il y avait autre chose.`,
  `JIM: Un clown s'est assis à côté de moi à l'enterrement. J'ai rien dit. C'était la famille.`,
  `JIM: Les intelligences artificielles vont remplacer les humoristes. Aucune inquiétude : j'ai déjà remplacé l'humour.`,
];
const NEWS = [
  `N: BFMÉTÉORITE : « Le budget de la galaxie est adopté sans vote pour la septième fois en deux semaines. Le Parlement se dit " surpris d'exister encore ". »`,
  `N: BFMÉTÉORITE : « Pénurie de mémoire : une grand-mère revend ses souvenirs de vacances. La Bretagne est partie à 400 balles. »`,
  `N: BFMÉTÉORITE : « Sport : prix record pour un billet de finale. L'acheteur précise qu'il ne pourra pas venir, il a vendu ses jambes. »`,
  `N: BFMÉTÉORITE : « Le patron de SpaceEgo n'est plus trillionnaire. Une cellule psychologique a été ouverte. Pour les autres. »`,
  `N: BFMÉTÉORITE : « Culture : après cinq siècles de réflexion, le Louvre-Orbital change son mot de passe. Il devient "LOUVRE". Avant, c'était "louvre". »`,
  `N: BFMÉTÉORITE : « Météo : canicule sur toutes les planètes. Le gouvernement recommande de penser à un glaçon. »`,
  `N: BFMÉTÉORITE : « Jeux vidéo : la boîte du prochain Grand Vol d'Astronef ne contiendra ni disque, ni code, ni boîte. Record de précommandes. »`,
  `N: BFMÉTÉORITE : « Société : un homme a lu les conditions générales jusqu'au bout. Il est porté disparu. »`,
  `N: BFMÉTÉORITE : « International : Donald Crump veut acheter Groenlune. Groenlune répond qu'elle n'est pas sur le Bon Coin. »`,
  `N: BFMÉTÉORITE : « Débat ce soir : faut-il interdire les débats ? Avec dix invités qui n'ont pas la réponse. »`,
];
R('bar', { name: 'Le Trou Noir', bg: 'bg_bar', music: 'bar', act: 1, walk: [[880, 720], [1330, 715], [1350, 820], [1700, 880], [470, 880], [640, 820]], sc: [700, 300, 880, 440], fx: [['flick', 1010, 290, 330, 'rgba(255,60,190,1)'], ['steam', 600, 470], ['glow', 1590, 330, 330, 'rgba(255,220,160,1)']],
  fg: [{ z: 700, p: [[0, 685], [120, 700], [835, 578], [862, 600], [835, 740], [820, 780], [310, 900], [0, 950]] }], 
  entry: { def: [1220, 740, 'f'] },
  first: `« Le Trou Noir ». Moquette aux murs, espoirs au sol.
JOS: Referme derrière toi, y a du vide !`,
  hs: {
    tele: { n: 'télé', r: [60, 50, 230, 240], loin: 1, at: [600, 862, 'l'], look: async () => { if (F.tvon) return g("« L'Amour est dans le Trou de Ver ». Trois agriculteurs, sept prétendantes, une distorsion temporelle. Il en reste deux."); const n = G.s.c.news || 0; G.s.c.news = (n + 1) % NEWS.length; await D(NEWS[n]); }, use: "Trop haute. Comme mes ambitions.", on: { telecommande: async () => { if (F.tvon) return g("On ne change pas une équipe qui pleure."); F.tvon = 1; sfx('bip'); await D(`*wait 300
N: LA TÉLÉ : « … et maintenant, retour à la ferme de Gérard, qui doit choisir entre Monique et une anomalie gravitationnelle. »
JOS: Taisez-vous TOUS ! C'est mon émission ! C'est L'AMOUR EST DANS LE TROU DE VER !`); await g("Elle est hypnotisée. Je pourrais voler la caisse. Je pourrais même, pire : faire le ménage."); } } },
    ardoise: { n: 'ardoise', r: [460, 290, 105, 165], at: [660, 830, 'l'], look: () => g(F.ardoise ? "Une ardoise toute propre. Pendant cinq secondes, j'ai vécu dans un pays sans dette." : "L'ardoise des clients. « Bébert et Norbert : 3 400 milliards. » Ah non, pardon, il y a une virgule. Ah non. Il n'y en a pas."),
      use: "C'est la dette de Bébert et Norbert. Il faudrait l'effacer. Il existe un mot pour ça, dans la finance. Quand on essuie. Avec un truc jaune.",
      on: { eponge: async () => { if (F.ardoise) return g("C'est déjà propre."); if (!F.tvon) return D(`JOS: Hep hep hep ! Touche à cette ardoise et je te sers en tartare. J'ai trois yeux, et tous les trois te surveillent.
Il faudrait que ses trois yeux regardent ailleurs.`); F.ardoise = 1; G.hero.pose = 'reach'; sfx('splash'); await wait(700); lose('eponge'); await D(`Et voilà ! J'ai ÉPONGÉ LA DETTE.
N: Quelque part, un ministre des Finances se réveille en sueur, sans savoir pourquoi.
NOR: T'as vu, Bébert ? On doit plus rien !
BEB: On est RICHES ! À zéro, on est riches ! JOSIANE, DEUX PASTIS !
JOS: Oui oui, servez-vous, taisez-vous, Monique va parler !
NOR: Petit, t'es un prince. Tiens : c'est la clé de notre monte-meuble. Il est garé devant le Louvre-Orbital.
Pourquoi vous avez un monte-meuble devant le Louvre ?
BEB: Pour un déménagement.
NOR: Voilà. Un déménagement.
BEB: C'est qu'on avait presque fini.`); give('cle_mm'); } } },
    tireuse: { n: 'tireuses à bière', r: [390, 490, 120, 150], look: "Pression au choix : la blonde, la brune, ou la fiscale." },
    cafe: { n: 'machine à café', r: [500, 440, 120, 120], look: "Elle fait un café si noir que la lumière n'en sort pas. C'est de là que vient le nom du bar." },
    dessous: { n: 'dessous du comptoir', r: [560, 720, 230, 110], at: [650, 880, 'b'], look: async () => { if (F.gum) return g("Il reste des chewing-gums, mais ceux-là ont des droits acquis."); await g("Sous le comptoir : une forêt de chewing-gums. Des stalactites. Un écosystème. Il y en a un encore souple."); }, take: async () => { if (F.gum) return g("Un, ça va. Deux, c'est une collection."); F.gum = 1; G.hero.pose = 'crouch'; await wait(500); give('gum'); await g("Il a fait « slurp ». Je n'en parlerai jamais à personne."); } },
    neon: { n: 'néon', r: [905, 220, 230, 160], look: "« LE TROU NOIR ». Le T grésille. Quand il s'éteint, c'est encore pire." },
    hublot: { n: 'hublot', r: [705, 300, 245, 250], look: "Une nébuleuse violette. Dans les brochures ils disent « romantique ». En vrai c'est du gaz. Comme beaucoup de choses romantiques." },
    flechettes: { n: 'jeu de fléchettes', r: [970, 400, 120, 130], look: "Au centre, une photo d'un patron de la tech. Il y a tellement de trous qu'on dirait son modèle économique.", use: "*set flechettes\n*sfx step\nEn plein dans le mur. Le mur et moi, on se comprend." },
    porte: { n: 'sortie (hall)', r: [1110, 330, 230, 370], exit: () => { sfx('door'); return 'hall'; }, look: "La sortie. Personne ne l'utilise debout." },
    tickets: { n: 'jeux à gratter', r: [1760, 460, 160, 220], at: [1680, 870, 'r'], look: ["« Gratte-Retraite » : grattez, et découvrez votre âge de départ. Lot de consolation : 71 ans.", "« Astro-Millionnaire ». Une chance sur 19 millions. C'est mieux que Parcoursup."], use: "La dernière fois, j'ai gagné un ticket gratuit. Qui m'a fait gagner un ticket gratuit. J'ai tenu deux ans comme ça." },
    affichettes: { n: 'affichettes', r: [1785, 330, 100, 125], at: [1690, 875, 'r'], look: () => g(F.tract ? "« Perdu : dignité. Récompense symbolique. » « Cherche batteur. Pour frapper quelqu'un. »" : "Des petites annonces, et un tract syndical : « PRÉAVIS DE GRÈVE ILLIMITÉE, motif à compléter ». Une pile entière."), take: async () => { if (F.tract) return g("J'en ai déjà pris un. La lutte, c'est comme les petits-fours : un seul, sinon on se fait remarquer."); F.tract = 1; G.hero.pose = 'reach'; await wait(350); give('tract'); await g("Un préavis de grève vierge. Il ne manque que la colère et la date."); } },
    scene: { n: 'scène', r: [1370, 690, 400, 170], pri: 1.4, look: "La scène ouverte. Elle a vu naître de grands humoristes. Elle les a surtout vus mourir." },
  },
  actors: {
    josiane: { c: 'JOS', x: 395, y: 740, h: 400, z: 600, behind: 1, img: () => F.tvon ? 'npc_josiane2' : 'npc_josiane', also: ['npc_josiane2'], at: [645, 850, 'l'], look: "Josiane, la patronne. Trois yeux, zéro patience. Elle peut vous servir, vous juger et vous oublier en même temps.",
      on: { photo: `JOS: Joli. Je la mets derrière le bar, avec les interdits de chéquier.`, piece: `JOS: Deux balles ? À ce prix-là, tu peux renifler le bouchon.`, '*': `JOS: Range-moi ça, c'est un établissement respectable. Enfin, c'est un établissement.` },
      talk: async () => { if (F.tvon) return D(`JOS: CHUUUT ! Gérard va choisir l'anomalie, je le SENS !`); await tree('josiane', [
        { q: 'Bonjour ! Je veux devenir pirate de l\'espace.', a: `JOS: Pirate ? Mon pauvre lapin, plus personne ne recrute. Maintenant c'est tous des auto-entrepreneurs. T'as un SIRET ?
Non…
JOS: Alors t'es pas un pirate, t'es un délinquant. Va voir le Guichet Unique. Et prends un sandwich, c'est long.` },
        { q: 'Vous avez entendu parler d\'un trésor ?', a: `JOS: Le seul trésor que j'ai vu passer ici, c'est l'URSSAF qui repartait.
JOS: Mais si tu crois aux légendes, demande à la voyante. Elle est sympa. Quand elle est là. Et des fois, quand elle est pas là aussi.` },
        { q: 'C\'est qui, les deux au comptoir ?', a: `JOS: Bébert et Norbert. D'anciens pirates. Maintenant ils pillent mes cacahuètes.
JOS: Leur ardoise est tellement lourde que le mur penche. Tant qu'elle est pas effacée, plus une goutte.` },
        { q: 'Et le comique, là-bas ?', a: `JOS: Jimmy Quart. Humour noir. Tellement noir que j'ai dû remettre une ampoule.` },
        { q: 'Vous regardez quoi, à la télé ?', a: `JOS: L'info en continu. Je déteste ça, mais on a perdu la télécommande en 2521.
JOS: Moi, mon truc, c'est « L'Amour est dans le Trou de Ver ». Quand ça passe, tu peux me voler les dents, je sens rien.` },
        { q: 'Je repasserai.', end: 1, a: `JOS: C'est une menace ou une ardoise ?` },
      ]); } },
    duo: { c: 'NOR', x: 860, y: 862, h: 400, pied: 0, at: [1140, 874, 'l'], look: "Bébert et Norbert. Cent quarante ans d'expérience à eux deux, dont cent trente assis.",
      at: [1080, 868, 'l'], on: { piece: `BEB: Deux balles ! Garde ça pour ta retraite, petit. Ça EST ta retraite.`, '*': `NOR: Ça se boit ?
BEB: Non ?
NOR: Alors on n'est pas concernés.` },
      talk: () => tree('duo', [
        { q: 'Vous êtes de vrais pirates ?', a: `NOR: Attention. Y a pirate, et pirate. Y a le bon pirate… et y a le mauvais pirate.
C'est quoi, la différence ?
BEB: Ah ben c'est simple. Le mauvais pirate, il voit un vaisseau, il aborde.
NOR: Alors que le BON pirate… il voit un vaisseau…
*wait 500
NOR: …il aborde…
*wait 600
BEB: Mais c'est pas PAREIL !
NOR: C'est l'intention ! C'est le regard ! Y a une NOBLESSE !
BEB: Le bon pirate, quand il te vole, tu te sens… choisi.
AV: Je signale que ceci est un hommage. Un hommage, c'est comme un plagiat, mais avec une larme.` },
        { q: 'Vous avez connu Barbe-Bulle ?', a: `NOR: Chut ! Pas ce nom-là ici !
BEB: Le plus terrible des pirates. Il levait des fonds comme on lève une armée. Mort y a cinq cents ans, dans l'explosion de la Bulle. Soufflé par son propre cours de Bourse.
NOR: On dit que son esprit est resté coincé dans le Cloud. Et qu'il attend. Qu'un imbécile accepte ses cookies.
Quel genre d'imbécile ferait ça ?
BEB: …
NOR: …` },
        { q: 'Vous voulez rejoindre mon équipage ?', a: `NOR: On peut pas. On a le dos.
BEB: Et le devant.` },
        { q: 'Pourquoi vous faites la tête ?', if: () => !F.ardoise, keep: 1, a: `BEB: On a soif. Et Josiane nous sert plus tant que l'ardoise est pas effacée.
NOR: Celui qui éponge notre dette, on lui donne ce qu'on a de plus cher.
C'est quoi ?
BEB: Une clé. Mais attention. Une clé qui MONTE.` },
        { q: 'Santé, messieurs.', end: 1, a: () => D(F.ardoise ? `NOR: À la tienne, petit prince !` : `BEB: Santé de rien du tout. Regarde ce verre. Il est vide depuis si longtemps qu'il a une âme.`) },
      ]) },
    jimmy: { c: 'JIM', x: 1610, y: 775, h: 370, z: 700, at: [1400, 850, 'r'], look: "Jimmy Quart, humoriste. Pas de sourcils, pas de cœur, un costume impeccable. Il rit comme un phoque qu'on fait chanter.",
      talk: async () => { await tree('jimmy', [
        { q: 'Raconte-moi une blague.', keep: 1, mute: 1, do: async () => { const n = G.s.c.jim || 0; G.s.c.jim = (n + 1) % JIMQ.length; await D(JIMQ[n]); sfx('laugh'); if (!G.fast && !G.skip) { const a = ROOMS.bar.actors.jimmy; a.frame = 2; await wait(900); a.frame = null; } if (n === 4) await g("Je crois que je ris. Ou alors c'est un spasme."); if (n === JIMQ.length - 1) await D(`JIM: C'est tout ce que j'ai. Je recommence au début. Comme la douleur.`); } },
        { q: 'Tu n\'as aucune limite ?', a: `JIM: Si. Une fois, j'ai fait une blague, et la salle est partie. C'était un accouchement.
JIM: Les gens me demandent : « Peut-on rire de tout ? » Je réponds : oui. Mais demandez d'abord à votre beau-frère de sortir.` },
        { q: 'Tu es de quelle planète ?', a: `JIM: D'une planète où on naît sans sourcils, pour ne jamais avoir l'air surpris par la note.` },
        { q: 'Bon, je te laisse à ton public.', end: 1, a: `JIM: Quel public ? C'est un miroir.` },
      ]); }, on: { '*': `JIM: Un accessoire ? Je ne suis pas un magicien. Mon oncle était magicien. Il a disparu. Avec la caisse.` } },
  } });

/* ===================== GUICHET UNIQUE ===================== */
async function verifDossier() {
  const ok = F.p_photo && F.p_casier && F.p_carte && F.enzo && F.pq; if (!ok || F.tampon1) return;
  F.tampon1 = 1; await D(`CHA: Photo. Casier. Carte grise. Équipage.
*wait 600
CHA: C'est… complet.
CHA: En trente-quatre ans de carrière, c'est la première fois. J'ai un vertige.
CHA: Je suis obligée de tamponner. Ne me regardez pas. C'est intime.
*sfx stamp
*sfx stamp
CHA: Voilà. Il ne vous reste qu'à valider en ligne sur la borne, à droite. Il faut accepter les cookies.
Juste ça ?
CHA: Juste ça.
N: Un frisson parcourt la station. Quelque part, une bulle éclate.`); lose('cerfa');
}
R('guichet', { name: 'Guichet Unique de la Piraterie', bg: 'bg_guichet', music: 'bureau', act: 1, walk: [[720, 780], [1640, 790], [1680, 884], [420, 884]], sc: [780, 380, 884, 480], fx: [['flick', 640, 90, 420, 'rgba(220,255,210,1)'], ['dust', 10]], entry: { def: [1600, 870, 'l'] },
  first: `Le Guichet Unique. Je sens ma jeunesse s'évaporer par les oreilles.
N: L'écran affiche le numéro 0066. Il affiche le numéro 0066 depuis mars.`,
  hs: {
    chaises: { n: 'chaises', r: [90, 600, 620, 180], look: "Des chaises en plastique orange. Certaines ont encore quelqu'un dessus, techniquement." },
    squelette: { n: 'tache en forme de squelette', r: [330, 650, 200, 160], look: "Une tache en forme de squelette. Il venait pour un renouvellement de carte d'identité. Il l'a eue. Elle a expiré avant lui." },
    magazines: { n: 'magazines', r: [130, 800, 105, 65], look: ["« Paris-Astre ». Un numéro si vieux qu'il est en papier. En une : « Les lunettes du Président : ce qu'elles nous cachent. » La réponse est page 12. La page 12 a été arrachée.", "Un horoscope : « Lion : non. »"] },
    rapport: { n: 'gros rapport', r: [235, 795, 150, 65], if: () => !F.rapport, look: "« Rapport annuel de la Cour des comptes ». Tellement épais qu'il cale la table, l'immeuble et l'économie.", take: async () => { F.rapport = 1; G.hero.pose = 'crouch'; await wait(500); give('rapport'); await g("Je l'emprunte. Personne ne s'en rendra compte. C'est même écrit dedans : « constat : personne ne s'en rend compte ».  "); } },
    ecran: { n: 'écran des numéros', r: [900, 225, 170, 90], look: () => g(F.passe ? "0066. C'est moi ! C'est MOI !" : "« 0066 ». Un chiffre qui a quelque chose de… symétrique. Si on le regarde la tête en bas, on dirait 9900.") },
    vitre: { n: 'vitre', r: [750, 330, 470, 90], look: "Une vitre blindée. Elle ne protège pas la dame des usagers, elle protège les usagers de l'espoir." },
    affich: { n: 'affichettes', r: [650, 420, 85, 120], look: ["« Toute insulte envers un agent sera transmise au service des insultes, bureau 14, fermé. »", "« Nos agents ont du talent. Ne les dérangez pas pendant. »"] },
    tickets: { n: 'distributeur de tickets', r: [1240, 430, 110, 360], look: "Un distributeur de tickets. « Prenez un numéro. Asseyez-vous. Fondez une famille. »", take: 'x', use: 'x' },
    plante: { n: 'plante morte', r: [1355, 580, 110, 215], look: "Une plante morte. Elle a un numéro, elle aussi : 0067. Elle y était presque." },
    borne: { n: 'borne en ligne', r: [1475, 485, 145, 310], look: "Une borne pour « simplifier vos démarches ». Elle a remplacé quatre agents. Il a fallu six agents pour l'expliquer aux gens.", use: async () => { if (!F.tampon1) return D(`RV: Erreur 49.3. Votre dossier n'a pas été débattu. Il n'a pas été déposé non plus.`); await finActe1(); } },
    sortie: { n: 'sortie (hall)', r: [1690, 240, 170, 644], exit: () => { sfx('door'); return 'hall'; }, look: "La sortie. On n'a pas besoin de ticket. C'est leur seul bon choix ergonomique." },
  },
  actors: { chantal: { c: 'CHA', x: 985, y: 592, h: 250, behind: 1, at: [1165, 812, 'l'], look: "Madame Chantal Pulsar. Elle a des tampons plantés dans le chignon. On dit qu'elle dort debout, les yeux ouverts, pendant les heures d'ouverture.",
    on: {
      ticket: async () => { if (F.passe) return; if (!F.retourne) return D(`CHA: Vous avez le 9900. J'appelle le 0066. Revenez dans 9 834 personnes.
Il n'y a personne d'autre !
CHA: Justement. Elles sont en retard.`); F.passe = 1; await D(`CHA: Numéro… 0066 ?
C'est moi.
*wait 400
CHA: Votre ticket a l'air… à l'envers.
C'est votre écran qui est à l'endroit.
CHA: …
CHA: Le règlement ne prévoit pas ce cas. Je suis donc obligée de vous servir. C'est très désagréable.`); lose('ticket'); await cerfa(); },
      photo: async () => { if (!F.cerfa) return D(`CHA: Votre numéro d'abord.`); lose('photo'); F.p_photo = 1; await D(`CHA: Pas de sourire, regard éteint, teint de carrelage. C'est la meilleure photo réglementaire que j'aie jamais vue. Je suis émue.
*sfx stamp`); await verifDossier(); },
      casier: async () => { lose('casier'); F.p_casier = 1; await D(`CHA: Vol de couronne impériale. Avec alarme. C'est propre, c'est net, c'est daté. Si tous les délinquants étaient comme vous…
*sfx stamp`); await verifDossier(); },
      cartegrise: async () => { lose('cartegrise'); F.p_carte = 1; await D(`CHA: « Découvert Autorisé ». C'est le nom du vaisseau, ou votre situation ?
Les deux.
*sfx stamp`); await verifDossier(); },
      tract: `CHA: Une grève ? Ici ? Et comment on ferait la différence ?`, gilet: `CHA: Bel uniforme. Il ne vous manque que la fonction.`, bracelet: `CHA: Le bracelet, vous le gardez. C'est comme l'alliance : ça sonne quand vous vous éloignez.`, '*': `CHA: Cette pièce ne figure pas sur la liste. Et la liste ne figure pas au dossier.` },
    talk: async () => { if (!F.passe) return D(has('ticket') ? `CHA: J'appelle le 0066.
J'ai le 9900 !
CHA: Alors asseyez-vous. Prenez de quoi lire. Et un notaire.` : `CHA: Prenez un ticket.
Mais il n'y a personne !
CHA: Prenez. Un. Ticket.`); await verifDossier(); if (F.tampon1) return D(`CHA: La borne, monsieur. À droite. Acceptez les cookies. Et bonne chance. Je dis ça à personne, d'habitude.`);
      await tree('chantal', [
        { q: 'Qu\'est-ce qu\'il manque, à mon dossier ?', keep: 1, mute: 1, do: async () => { await g("Qu'est-ce qu'il manque, à mon dossier ?"); const m = []; if (!F.p_photo) m.push('une photo d\'identité sans sourire'); if (!F.p_casier) m.push('un casier judiciaire NON vierge'); if (!F.p_carte) m.push('la carte grise d\'un vaisseau'); const e = (F.enzo ? 1 : 0) + (F.pq ? 1 : 0); if (e < 2) m.push(e ? 'une deuxième personne d\'équipage' : 'un équipage de deux personnes'); await D(`CHA: Il manque : ${m.join(' ; ')}.`); } },
        { q: 'Comment on obtient un casier judiciaire ?', a: `CHA: En commettant un délit, monsieur. Et surtout, en se faisant ARRÊTER. Beaucoup oublient la deuxième étape. Ils finissent ministres.
CHA: Je vous conseille le Louvre-Orbital. C'est très pratiqué. Il y a presque une file.` },
        { q: 'Et si je n\'ai pas d\'expérience de pirate ?', a: `CHA: Il faut cinq ans d'expérience pour un poste de débutant.
Mais comment on a de l'expérience si…
CHA: Vous êtes le premier à soulever ce paradoxe. Je plaisante. Vous êtes le six millionième.` },
        { q: 'Vous aimez votre métier ?', a: `CHA: J'ai dit « non » 412 000 fois. J'en ai aimé chaque syllabe.
CHA: Un jour, en 2517, j'ai dit « oui ». C'était au mariage de ma sœur. J'ai demandé un justificatif.` },
        { q: 'Je reviendrai avec les pièces.', end: 1, a: `CHA: Ils disent tous ça. Regardez les chaises.` },
      ]); } } } });
async function cerfa() { F.cerfa = 1; await D(`Bonjour. Je m'appelle Gontran Lagrange. Lagrange, comme le point.
CHA: Point. Je note. « Lagrange, point. » Objet de la demande ?
Je veux devenir pirate de l'espace !
CHA: Auto-entrepreneur ou profession libérale ?
…Libérale ?
CHA: Alors il vous faut un Kbis de Pirate. Voici le Cerfa 49-3 bis. Quatre pièces à fournir. Pas trois. Pas cinq.`); give('cerfa'); await D(`CHA: Une photo sans sourire. Un casier judiciaire NON vierge. La carte grise d'un vaisseau. Et un équipage de deux personnes, dont une au moins doit savoir lire.
Et si j'ai tout ça ?
CHA: Personne n'a jamais tout ça.`); }
ROOMS.guichet.hs.tickets.take = ROOMS.guichet.hs.tickets.use = async () => { if (F.passe) return g("Plus besoin. J'ai déjà été appelé. Je suis un élu."); if (has('ticket')) return g("J'en ai déjà un. Il porte le 9900. J'ai déjà envie de mourir."); G.hero.pose = 'reach'; await wait(400); give('ticket'); await g("Ticket n° 9900. Et ils servent le 0066. Au rythme actuel, je passe en 3140. Après la fermeture."); };
I('ticket', 'ticket n° 9900', { look: () => g(F.retourne ? "Mon ticket n° 0066. On ne ment pas : on change d'angle." : "Ticket n° 9900. L'écran dit 0066. C'est rageant, il y a pourtant presque les mêmes chiffres…"), solo: 1, use: async () => { if (F.retourne) return g("Il est déjà à l'envers. Si je le retourne encore, je redeviens honnête."); F.retourne = 1; ITEMS.ticket.n = 'ticket n° 0066'; UI.inv(); sfx('magic'); await D(`Je tourne le ticket… 9900, la tête en bas…
0066 !
*pose shrug
C'est de la fraude documentaire par rotation. On enseigne ça à l'ENA.`); }, push: () => ITEMS.ticket.use(), pull: () => ITEMS.ticket.use() });

/* ===================== GARAGE ===================== */
R('garage', { name: "Thib'Occaz", bg: 'bg_garage', music: 'garage', act: 1, walk: [[330, 860], [560, 790], [650, 872], [1650, 872], [1650, 884], [330, 884]], sc: [790, 340, 884, 410], fx: [['flick', 700, 440, 200, 'rgba(255,110,60,1)'], ['dust', 14]], entry: { def: [620, 868, 'f'] },
  first: `Ça sent la vanille synthétique et le crédit à 21 %.
THI: Hey hey HEY la famille ! C'est Thib ! Abonne-toi à ma vie !`,
  hs: {
    dubai: { n: 'décor de Dubaï', r: [80, 330, 330, 430], look: ["Dubaï. En carton. On voit le pli au milieu de la tour. Dans les légendes, c'est là-bas que partaient les gens qui devaient de l'argent. On ne les revoyait jamais, mais on voyait leurs photos.", "Le sable est du riz. J'ai goûté."] },
    ring: { n: 'anneau lumineux', r: [235, 570, 90, 290], look: "Une lampe en forme d'auréole. C'est le seul endroit du garage où Thib a l'air d'un saint." },
    gonf: { n: 'bonhomme gonflable', r: [400, 470, 150, 270], look: ["Un bonhomme gonflable qui s'agite dans tous les sens sans jamais avancer. C'est le PDG officiel.", "Il danse. Il danse parce qu'il n'a pas de colonne vertébrale. Je l'envie."] },
    comptoir: { n: 'comptoir', r: [560, 510, 220, 190], look: "Le comptoir. Une affichette : « La maison ne reprend ni les vaisseaux ni les remords. »" },
    sortie: { n: 'sortie (hall)', r: [800, 470, 90, 110], pri: .4, at: [600, 800, 'b'], exit: () => { sfx('door'); return 'hall'; }, look: "La porte de sortie. Je garde une main dessus et l'autre sur mon portefeuille." },
    vaisseau: { n: () => F.vaisseau ? 'le Découvert Autorisé' : 'épave', r: [680, 560, 510, 310], at: [930, 880, 'b'], look: async () => { if (F.vaisseau) return g("Mon vaisseau ! Trois roues et un aileron en bois. Il est tellement moche qu'il en devient furtif."); await D(`Une petite citadine des années 1990 sur laquelle on a vissé des réacteurs. Et un aileron. En bois. Attaché avec de l'espoir.
C'est le vaisseau le plus pitoyable que j'aie jamais vu.
*wait 300
J'en suis amoureux.`); }, use: async () => { if (!F.vaisseau) return D(`THI: Pas touche ! Tu casses, tu paies. Tu casses pas, tu paies aussi.`); await g("Il me faut mon Kbis avant de décoller. Sinon, c'est la fourrière. Et la fourrière, c'est la ligne 13."); } },
    or: { n: 'bolide doré', r: [1290, 500, 390, 160], look: "Un bolide en or massif, zéro à cent mille en deux secondes. Loué à l'heure pour les photos. Personne n'a jamais su le démarrer." },
    bureau: { n: 'bureau', r: [1470, 690, 310, 180], look: "Des contrats. Il y a un astérisque après le mot « bonjour »." },
    palettes: { n: 'pneus et palettes', r: [1740, 500, 170, 270], look: "Des palettes et des pneus. Avec ça, un Français tient un siège de six mois.", take: "Trop lourd. Et Marie-Fluo m'a dit que les palettes, c'était « mainstream »." },
  },
  actors: { thib: { c: 'THI', x: 455, y: 866, look: "Thib. Bronzage orange, dents aveuglantes, costume saumon sans chaussettes. Il se filme en permanence. Même sa mère ne le voit qu'en story.",
    on: { piece: `THI: Deux balles ? Frérot, à ce prix-là je te vends l'odeur.`, photo: `THI: Aïe. Faut un filtre, là. Ou une cagoule.`, contrat: `THI: Il est vide ton contrat, frérot. Faut des filleuls ! Trois ! Trois signatures !`, petition: `THI: Des signatures ? C'est bien. Mais elles sont sur le mauvais papier, frérot. Faut que ce soit sur le CONTRAT.`,
      contrat2: async () => { await D(`THI: Attends attends attends. Deux MILLIONS de filleuls ?
Oui. Ils sont très motivés. Ils sont même en colère.
THI: Frérot. T'es au-dessus de moi dans le triangle, là. Je te DOIS de l'argent. J'ai le vertige.
*sfx cash
THI: Tiens, prends le vaisseau. Un euro symbolique. Et je te le prête, l'euro. À 21 %.`); lose('contrat2'); F.vaisseau = 1; give('cartegrise'); sfx('tada'); await D(`THI: Il s'appelle le « Découvert Autorisé ». Il a appartenu à une mamie. Qui faisait des braquages.
Il roule à quoi ?
THI: À l'huile de friture. Consommation : une baraque à frites aux cent mille kilomètres.`); }, '*': `THI: J'en veux pas, sauf si tu le tiens près du visage en souriant.` },
    talk: () => tree('thib', [
      { q: 'Je cherche un vaisseau pas cher.', a: `THI: Pas cher ? Frérot, t'es au bon endroit au bon mindset. Regarde cette merveille : le « Découvert Autorisé » !
C'est une épave.
THI: C'est du VINTAGE. Une épave, c'est quand t'as pas de storytelling.
THI: 90 000 balles.
J'ai deux balles.
THI: Ah. Alors on va partir sur la formule « Liberté Financière ».` },
      { q: 'C\'est quoi, la formule « Liberté Financière » ?', if: () => G.s.seen['thib:0'] && !F.contrat, do: async () => { await D(`THI: Tu paies RIEN. Tu parraines trois personnes. Qui en parrainent trois. Qui en parrainent trois.
C'est une pyramide.
THI: NON. C'est un triangle. En relief.
AV: Je confirme que mon client n'a jamais prononcé le mot « pyramide ». Il l'a mimé.
THI: Tiens, le contrat. Trois signatures et la caisse est à toi !`); F.contrat = 1; give('contrat'); } },
      { q: 'Tu habites vraiment à Dubaï ?', a: `THI: Grave. Là, c'est la vue de mon salon.
Il y a un pli dans le ciel.
THI: C'est la clim.` },
      { q: 'Pourquoi tu ne portes pas de chaussettes ?', a: `THI: Les chaussettes, c'est pour les salariés.` },
      { q: 'Et si les filleuls ne gagnent rien ?', if: () => F.contrat, a: `THI: C'est qu'ils y croient pas assez. C'est écrit, là, sous l'astérisque de l'astérisque.` },
      { q: 'Je réfléchis.', end: 1, a: `THI: Réfléchir, c'est ce que font les pauvres, frérot ! Lâche un commentaire !` },
    ]) } } });
X('petition', 'contrat', async () => { G.hero.pose = 'reach'; await D(`Je découpe l'en-tête de la pétition… je colle les signatures sous le contrat de Thib…
*sfx magic
Et hop. Deux millions de filleuls.
Pour une fois qu'une pétition aboutit à quelque chose.`); lose('petition', 'contrat'); F.contrat2 = 1; give('contrat2'); });
X('poils', 'gum', async () => { await D(`Les poils du chat, le chewing-gum du comptoir…
*sfx splash
Une moustache ! Elle a plus de personnalité que la mienne.`); lose('poils', 'gum'); F.moustache = 1; give('moustache'); });

/* ===================== LOUVRE-ORBITAL ===================== */
R('musee', { name: 'Parvis du Louvre-Orbital', bg: 'bg_musee', music: 'voyante', act: 1, walk: [[300, 884], [730, 815], [1080, 815], [1380, 884]], sc: [800, 330, 884, 400], fx: [['glow', 870, 380, 200, 'rgba(255,190,90,1)'], ['dust', 14, '200,220,255']], entry: { def: [420, 925, 'r'], galerie: [800, 830, 'f'] },
  first: `Le Louvre-Orbital. Neuf milliards d'années d'histoire, et une fenêtre ouverte au premier.`,
  hs: {
    navette: { n: 'navette (Châtelet)', r: [0, 640, 230, 244], at: [330, 884, 'l'], exit: () => { sfx('door'); return 'quai'; }, look: "La navette pour Châtelet. Elle attend. Pas moi, juste en général." },
    mm: { n: 'monte-meuble', r: [270, 680, 440, 215], at: [640, 868, 'l'], look: ["Un camion monte-meuble, échelle braquée vers le balcon du premier. Personne ne s'en étonne. Les touristes font des selfies avec.", "Sur la portière : « Déménagements Bébert & Norbert. Discrétion, rapidité, bijoux. »"], use: async () => { await g("Il faut une clé de contact. Et une solide absence de surmoi."); }, on: { gilet: "Le mettre au camion ? Non. Le gilet, c'est pour moi. Je le mettrai au moment de monter.", cle_mm: async () => { if (!has('gilet')) return D(`Je mets la clé, et je… non, attends.
Tout le monde me regarde. En jean, sur un monte-meuble, je suis un cambrioleur.
Il me faudrait une tenue de travail. Un truc qui dit « ne me posez pas de questions, je suis prestataire ».`); await D(`J'enfile le gilet fluo. Je tourne la clé.
*sfx hum
N: Une dame, sur le parvis : « Ah, c'est bien, ils font enfin des travaux ! »
N: Un policier vous tient l'échelle.`); F.mm = 1; await go('galerie'); } } },
    echelle: { n: 'échelle', r: [330, 410, 480, 260], look: "Une échelle mécanique pointée vers une fenêtre ouverte. Si c'était un piège, on trouverait ça grossier.", use: () => perform2('use', ROOMS.musee.hs.mm) },
    balcon: { n: 'balcon', r: [730, 300, 280, 210], at: [870, 830, 'b'], look: "Un balcon au premier étage, avec une fenêtre grande ouverte. Elle l'est déjà sur les plus vieilles gravures. Ils attendent le devis.", use: "Trop haut. Il me faudrait un truc qui monte. Pour les meubles, par exemple." },
    porte: { n: 'entrée principale', r: [815, 590, 125, 190], at: [870, 820, 'b'], look: "L'entrée officielle. Billet à 32 balles, trois heures de queue, fouille au corps. Pour voir le dos de gens qui filment la Joconde.", use: "Fermée. « Mouvement social et mur porteur »." },
    pyramide: { n: 'pyramide', r: [1060, 90, 500, 480], look: "La pyramide. Il lui manque un bout. L'original est chez un collectionneur qui « ne savait pas »." },
    billets: { n: 'billetterie', r: [1420, 530, 330, 390], at: [1210, 940, 'r'], look: "« Fermé. Réservez en ligne. » En ligne : « Réservez sur place. »" },
    file: { n: 'file d\'attente vide', r: [1100, 780, 300, 190], look: "Une file d'attente vide. J'ai fait la queue cinq minutes, par réflexe." },
    camera: { n: 'caméra de surveillance', r: [1695, 425, 130, 115], at: [1235, 952, 'r'], look: "Une caméra de surveillance. Elle filme un mur. Le mur est très bien protégé." },
    chaise: { n: 'chaise du gardien', r: [1665, 810, 140, 74], at: [1235, 952, 'r'], look: "La chaise du gardien de nuit. Elle est vide. C'est la mieux payée des deux." },
  } });
R('galerie', { name: "Galerie d'Apollon 11", bg: 'bg_galerie', music: 'palais', act: 1, walk: [[380, 850], [1290, 850], [1540, 900], [1540, 884], [380, 884]], sc: [840, 420, 884, 460], fx: [['glow', 975, 520, 260, 'rgba(255,220,150,1)'], ['dust', 24]], entry: { def: [430, 860, 'r'] },
  first: async () => { await D(`La Galerie d'Apollon 11 ! Les joyaux de la couronne, les cosmonautes en toge…
SOL: Tu es en retard.
*pose shock
SOL: La vraie couronne est partie à 9 h 34. Celle-là, c'est la copie de la copie. Le musée le sait. C'est l'assurance qui ne le sait pas.
Vous êtes… vous êtes Solène Éclipse ! La pirate la plus recherchée de la galaxie !
SOL: Et déléguée syndicale. Le reste, c'est du bénévolat.
Je m'appelle Gontran Lagrange, comme le point.
SOL: Quel point ?
Le…
SOL: Je sais ce que c'est. Je voulais voir si tu tiendrais jusqu'au bout.`); },
  hs: {
    fenetre: { n: 'fenêtre (sortie)', r: [230, 250, 310, 560], at: [420, 855, 'l'], exit: 'musee', look: "La fenêtre par laquelle je suis entré. On dirait l'accès officiel : il y a un paillasson." },
    couronne: { n: 'couronne', r: [790, 390, 370, 480], at: [745, 882, 'r'], look: ["La couronne de l'impératrice. 1 354 diamants, 56 émeraudes, et une étiquette « Made in Guangzhou ».", "La vitrine n'est pas fermée. Il y a un mot : « Merci de refermer après. »"],
      take: async () => { if (!F.alarme) return D(`Je pourrais la prendre… et repartir tranquillement. Personne ne s'en apercevrait avant l'inventaire. En 2540.
Mais il me faut un CASIER JUDICIAIRE. Donc il faut qu'on m'ARRÊTE. Et pour ça, il faudrait que cette alarme sonne au moins une fois dans sa vie.`);
        G.hero.pose = 'reach'; await wait(500); F.courPrise = 1; sfx('alarm'); await D(`*wait 700
N: DRIIIIIING ! Pour la première fois depuis sa construction, l'alarme du Louvre-Orbital fonctionne.
GAR: Hein ? Quoi ? C'est la cantine ?
*pose shock
CTR: UNE ALARME ! UNE VRAIE ALARME ! C'est le plus beau jour de ma vie de robot !
CTR: Vous êtes en état d'arrestation. Vous avez le droit de garder le silence. Il est à 45 balles.`); F.casier = 1; await go('quai', [1450, 860, 'l']); lose('cle_mm'); await D(`CTR: Jugement rendu : dix minutes de prison ferme, déjà purgées dans la navette. Il y avait des bouchons.
CTR: Voici votre casier judiciaire. Et votre bracelet électronique. Modèle Ancien Chef d'État, il ne me restait que ça.`); give('casier', 1); give('bracelet'); await D(`Je suis un criminel ! Officiellement !
CTR: Félicitations. Je garde la couronne comme pièce à conviction. Elle me va bien.`); } },
    panneau: { n: "panneau de l'alarme", r: [1570, 420, 310, 464], at: [1510, 880, 'r'], look: `Le panneau de l'alarme. L'écran dit : « ALARME DÉSACTIVÉE depuis 2519. Raison : ça faisait du bruit. »
Les post-it disent : « Mot de passe : DEVINE », « indice : regarde où t'es », et « acheter du pain ».`, use: async () => { if (F.alarme) return g("L'alarme est active. Je peux enfin me faire arrêter en toute sécurité."); await g("Il demande un mot de passe."); const o = ['J0c0nde!2526#Secure', 'LOUVRE', 'motdepasse', '1234']; const i = await choose(o); if (i === 1) { F.alarme = 1; sfx('tada'); await D(`N: Mot de passe correct. Bienvenue, Administrateur.
« LOUVRE ». Le mot de passe du Louvre, c'est « LOUVRE ». Je me sens trahi par la difficulté.
Voyons… « Réactiver l'alarme » : OUI.
SOL: Tu RÉACTIVES l'alarme ?
C'est pour mon dossier.
SOL: …Je t'observe depuis cinq minutes, et je n'ai toujours pas décidé si tu es un génie.`); } else await D([`N: Mot de passe incorrect. Trop compliqué. Le système vous soupçonne d'être compétent.`, '', `N: Mot de passe incorrect. Celui-là, c'est la Banque de France.`, `N: Mot de passe incorrect. Celui-là, c'est l'arme nucléaire.`][i]); } },
    tableau: { n: 'tableau', r: [1365, 435, 200, 160], look: "« Alunissage », huile sur toile. En bas, une signature : « S. Kubrick, d'après nature »." },
    plafond: { n: 'plafond', r: [1000, 20, 400, 180], look: "Des chérubins et des cosmonautes en toge. L'artiste a été payé au poil." },
    fond: { n: 'salle suivante', r: [1180, 460, 150, 220], at: [1200, 884, 'b'], look: "La salle suivante : « Art contemporain ». Elle est vide. Je ne sais pas si on l'a volée ou si c'est l'œuvre." },
  },
  actors: {
    gardien: { c: 'GAR', x: 1420, y: 866, h: 330, at: [1245, 895, 'r'], look: "Le gardien. Il dort si profondément qu'il cotise pour deux.", talk: [`GAR: Zzz… passez, passez… c'est gratuit le premier dimanche… zzz…`, `GAR: Zzz… non, chérie, je ne dors pas… je préserve le patrimoine… zzz…`], push: "Je l'ai secoué. Une bulle de morve m'a jugé.", on: { '*': `GAR: Zzz… pas de pourboire… zzz… bon, si.` } },
    solene: { c: 'SOL', x: 640, y: 862, look: "Solène Éclipse. Manteau rouge, cheveux d'argent, regard qui vous met en demeure.",
      talk: () => tree('solene1', [
        { q: 'Vous volez quoi, au juste ?', a: `SOL: Je ne vole pas. Je redistribue. Vers le haut du panier, puis vers le bas. Il y a des frais de dossier.` },
        { q: 'Vous voulez rejoindre mon équipage ?', a: `SOL: J'ai déjà un vaisseau, un équipage, et une caisse de grève de six milliards. Toi, tu as une moustache en option.
Elle pousse !
SOL: Elle hésite.` },
        { q: 'Vous connaissez la Grosse Barrette ?', a: `*wait 400
SOL: Où as-tu entendu ce nom ?
Dans… un bar ?
SOL: Oublie-le. Des gens sont morts pour elle. D'autres ont levé des fonds. C'est pire.` },
        { q: 'Comment on fait pour se faire arrêter, ici ?', a: `SOL: C'est la question la plus étrange qu'on m'ait posée dans un musée. Et j'ai fait des vernissages.
SOL: L'alarme est coupée depuis des années. Si tu tiens vraiment à être pris, commence par la rallumer. Le panneau est là-bas. Et le mot de passe… regarde où tu es.` },
        { q: 'Euh… au revoir.', end: 1, a: `SOL: On se recroisera. Je le dis comme une menace, mais une menace sociale.` },
      ]) },
  } });

/* ===================== MADAME SCHRÖDINGER ===================== */
R('schro', { name: 'Madame Schrödinger', bg: 'bg_schro', music: 'voyante', walk: [[560, 850], [1640, 850], [1640, 1004], [500, 1004]], sc: [850, 440, 1004, 520], fx: [['glow', 960, 600, 260, 'rgba(120,220,255,1)'], ['steam', 1075, 620], ['glow', 1410, 600, 120, 'rgba(120,255,120,1)'], ['dust', 20, '210,170,255']],
  fg: [{ z: 700, p: [[710, 690], [740, 655], [770, 640], [785, 560], [800, 560], [812, 635], [905, 628], [908, 590], [935, 548], [985, 548], [1013, 590], [1012, 628], [1180, 645], [1225, 690], [1225, 830], [710, 830]] }], entry: { def: [1560, 868, 'l'] },
  first: `Ça sent l'encens, la soudure et le colis abandonné.
N: Au-dessus de la porte : « Madame Schrödinger est à la fois présente et absente. Repassez pour le savoir. »`,
  enter: async () => { if (!F.schroIci) await g("Elle n'est pas là. Enfin, à 50 %. Je devrais ressortir et entrer de nouveau : c'est l'observation qui compte."); },
  hs: {
    colis: { n: 'colis en attente', r: [180, 90, 310, 780], look: ["Des centaines de colis à trois balles venus de l'autre bout de la galaxie. Taxe de douane : trois balles aussi. L'univers cherche l'équilibre.", "Il y a un colis à mon nom. Livré par moi. Je n'avais pas sonné assez fort."] },
    bocaux: { n: 'bocaux', r: [630, 200, 240, 380], look: "Un bocal d'yeux, un bocal de batteries. Il faut bien lire l'étiquette avant d'avaler." },
    boule: { n: 'boule de cristal', r: [905, 540, 115, 130], at: [1285, 880, 'l'], look: ["Je vois… un homme grand, beau, riche. Ah non, c'est un reflet de l'affiche derrière moi.", "La boule indique « Mise à jour requise ». L'avenir est en version bêta."] },
    tels: { n: 'téléphones démontés', r: [1030, 630, 170, 70], at: [1285, 880, 'l'], look: "Des téléphones ouverts en deux. Elle remplace les écrans et lit dans les notifications." },
    carton: { n: 'carton avec un trou', r: [1340, 500, 235, 190], at: [1300, 868, 'r'], look: ["Un carton percé, avec une lueur verte. Ça ronronne et ça ne ronronne pas.", "Sur le carton : « NE PAS SECOUER. NE PAS OUVRIR. NE PAS CONCLURE. »"], open: "Si j'ouvre, je décide s'il est mort ou vivant. Je n'ai déjà pas réussi à choisir une mutuelle.", take: () => ROOMS.schro.hs.carton.use(), use: async () => { if (F.poils) return g("J'ai déjà pris des poils. Le chat m'a griffé et pas griffé. Je saigne à 50 %."); F.poils = 1; G.hero.pose = 'reach'; await wait(500); sfx('zap'); await D(`Je passe la main dans le trou…
AÏE ! Ou pas aïe ! Je ne sais pas !`); give('poils'); await g("Une poignée de poils de chat. C'est déjà ça. Ou c'est pas ça."); } },
    horloges: { n: 'horloges', r: [1370, 80, 200, 410], look: "Des dizaines d'horloges, toutes à une heure différente. Comme les trains." },
    rideau: { n: 'sortie', r: [1620, 230, 200, 640], exit: () => G.s.act >= 2 ? 'peage' : 'hall', look: "Un rideau de perles. Le seul système d'alarme qui vous caresse le visage." },
  },
  actors: { schro: { c: 'SCH', x: 960, y: 745, h: 440, z: 690, behind: 1, if: () => !!F.schroIci, at: [1285, 880, 'l'], look: "Madame Schrödinger. Une moitié d'elle est là, l'autre est en télétravail.",
    on: { tel: `SCH: Écran fissuré, batterie fatiguée, propriétaire idem. Pour l'écran, je peux faire quelque chose.`, photo: `SCH: Je vois un homme qui n'a pas souri. Et qui a eu raison.`, bracelet: `SCH: Garde ce bracelet, mon petit. Un jour, il t'ouvrira une porte qu'aucune clé n'ouvre. Je le sais, j'ai lu la notice.`, '*': `SCH: Les esprits disent « non ». Enfin, un « non » avec une superposition de « bof ».` },
    talk: () => tree(G.s.act >= 2 ? 'schro2' : 'schro', G.s.act >= 2 ? SCHRO2 : [
      { q: 'Vous êtes Madame Schrödinger ?', a: `SCH: Oui et non. Mais surtout, tu dois cocher une case.
SCH: Entre, Gontran Lagrange. Comme le point.
Vous connaissez le point ?!
SCH: Évidemment. L'endroit où deux forces s'annulent, et où plus rien ne bouge. Tu portes bien ton nom.` },
      { q: 'Je veux devenir pirate et trouver un trésor.', a: `SCH: Le seul trésor qui vaille est la GROSSE BARRETTE.
SCH: Vois-tu, de l'ancienne Terre, il ne nous reste qu'UNE sauvegarde. Un seul mois. Un mois de décembre, avec de la neige et des promotions. Tout le reste a été effacé par quelqu'un qui manquait de place pour des photos de brunch.
SCH: Notre civilisation entière est bâtie sur ce mois-là. C'est pour ça que tout va mal, mais avec beaucoup de références.
Et la Barrette ?
SCH: Une mémoire si vive qu'elle contiendrait le monde. En pleine Grande Pénurie de RAM, un pirate l'a cachée. Celui qui la possède peut tout réécrire.` },
      { q: 'Qui l\'a cachée ?', if: () => G.s.seen['schro:1'], a: `SCH: BARBE-BULLE. Le pirate de la tech. Il promettait la Lune, il a vendu des actions de la Lune.
SCH: Un soir d'hiver, sa bulle a explosé. Lui avec. Mais il avait souscrit une sauvegarde. Il hante le Cloud, en attendant qu'un innocent clique sur « Tout accepter ».
SCH: Si cela arrive, il reviendra. Sous la forme la plus terrible qui soit.
Un zombie ?
SCH: Un ABONNEMENT.` },
      { q: 'Vous pouvez lire mon avenir ?', a: `SCH: Donne ta main… Je vois un grand voyage. Un câble de recharge. Une grande femme en rouge qui lève les yeux au ciel.
SCH: Je vois aussi une tarte. Non. Un gâteau. Quatre… quarts ?
C'est bon signe ?
SCH: C'est surtout très gras.` },
      { q: 'C\'est quoi, dans le carton ?', a: `SCH: Mon chat. Il est mort et vivant. Tant qu'on n'ouvre pas, je ne paie que la moitié du vétérinaire.
SCH: Tu peux lui prendre une touffe de poils par le trou, si tu veux. Il en perd de façon probabiliste.` },
      { q: 'Au revoir, madame.', end: 1, a: `SCH: Tu es déjà parti. Et tu es encore là. Décide-toi, j'ai un colis à scanner.` },
    ]) } } });

/* ===================== FIN DE L'ACTE I ===================== */
async function finActe1() {
  await D(`RV: Bienvenue ! Avant de continuer, nous et nos 4 812 partenaires souhaitons traiter vos données.`);
  for (; ;) {
    const i = await choose(['Tout accepter', 'Personnaliser mes choix', 'Continuer sans accepter']);
    if (i === 0) break;
    if (i === 1) await D(`RV: Très bien. Veuillez refuser individuellement chacun de nos 4 812 partenaires. Partenaire n° 1 : « Barbe-Bulle Résurrection SAS ». Intérêt légitime : revenir d'entre les morts.
C'est bizarre, comme intérêt légitime.
RV: Partenaire n° 2…
Non mais j'ai pas que ça à faire !`);
    else await D(`RV: Le bouton « Continuer sans accepter » est disponible en gris clair, sur fond gris clair, au sous-sol, dans une langue morte.`);
  }
  await D(`Bon. Tout accepter. Qu'est-ce qui pourrait mal tourner ?
*sfx alarm
CHA: Oh. Il a accepté. Il a accepté TOUS les cookies.
*shake 20`);
  await art('cs_resurrection', `N: Des milliers de cookies jaillissent de la borne. Pépites de chocolat, traceurs publicitaires, noix de pécan.
*sfx laugh
BUL: MOUAHAHAHA ! Cinq cents ans ! Cinq cents ans dans le Cloud, coincé entre des photos de vacances et un tableur !
BUL: JE SUIS BARBE-BULLE ! Et je reviens sous ma forme ultime : le SPECTRE… AS A SERVICE !
C'est… c'est pas une phrase, ça.
BUL: Tremble, mortel ! Ma vengeance sera TERRIBLE, ma vengeance sera TOTALE, ma vengeance sera —`);
  await appear('bb', { c: 'BUL', x: 1150, y: 800, h: 560, img: 'npc_bullepub' });
  await D(`*sfx pub
PUB: « Cheveux ternes ? Barbe fatiguée ? Découvrez BULLE-SHAMPOING, le seul shampoing qui mousse à crédit ! »
*wait 500`);
  G.tmpActors.bb.img = 'npc_bulle';
  if (!HEADLESS) await loadAll(sheetNames('npc_bulle'));
  await D(`BUL: …Non. NON ! Qu'est-ce que c'était que ça ?!
CHA: C'est la version gratuite. Il y a de la publicité.
BUL: JE SUIS LE FLÉAU DES SEPT NÉBULEUSES ! Je n'ai PAS de publi—
*sfx pub
PUB: « NÉBUL-VPN ! Regardez les séries d'une autre planète, et rien n'a changé dans votre vie ! Code promo : MASSACRE. »
BUL: …Je vais tous vous tuer. Je veux la GROSSE BARRETTE. Et je veux passer à l'offre PRO.
CHA: Monsieur Lagrange ? Votre Kbis. Je vous conseille de l'utiliser en courant.
SOL: LAGRANGE ! Par ici ! Qu'est-ce que tu as FAIT ?
J'ai… accepté les cookies.
SOL: QUI FAIT ÇA ?!`);
  vanish('bb');
  await art('cs_fuite', `N: Et c'est ainsi que le Découvert Autorisé quitta Châtelet-Les-Astres, dans un nuage de friture.
ENZ: J'écris quoi, dans mon rapport ? « Le tuteur a réveillé un démon » ?
PQ: Mettez « bon relationnel client ».
BUL: FUIS, LAGRANGE ! Je te retrouverai ! J'ai ton adresse IP, ton groupe sanguin et ton historique de navigation !
Pas l'historique !
SOL: (à la radio) Écoute-moi bien. Barbe-Bulle avait codé l'emplacement de la Barrette dans un QR code. Il l'a déchiré en quatre morceaux. Un pour chacun de ses quatre associés.
SOL: Retrouve les quatre quarts avant lui. Moi, j'ai une réunion.`);
  await card('ACTE II', 'Les Quatre Quarts'); G.s.act = 2;
  G.s.inv = G.s.inv.filter(i => ['tel', 'bracelet', 'gilet'].includes(i)); give('gilet', 1); give('photo', 1); UI.inv(); await go('cockpit');
}
