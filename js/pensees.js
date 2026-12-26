'use strict';
/* Les pensées de Gontran : ce qui s'affiche au survol, à la place des verbes.
   'clic gauche | clic droit'. « > » sépare les étapes : la phrase change quand on insiste.
   { take: …, use: …, look: … } quand la cible a plusieurs actions. _look : regarder fait partie du clic gauche. */
const PENSEES = { inv: {} };
const P = (room, o) => { PENSEES[room] = Object.assign(PENSEES[room] || {}, o); };
const PI = (id, art, p) => { ITEMS[id].art = art; PENSEES.inv[id] = p; };
const penseeBrute = t => { if (t.pensee) return t.pensee; const s = PENSEES[isItem(t) ? 'inv' : G.s.room]; return s && s[t.id]; };
function pensee(t, v) {
  const p = penseeBrute(t); let s; if (p == null) return null;
  if (typeof p === 'object') s = p[v]; else { const [l, r] = p.split('|'); s = v === 'look' && actes(t)[0] !== 'look' ? r : l; }
  if (s == null) return null; const e = s.split(' > '); return e[Math.min(fois(t, v), e.length - 1)].trim();
}
/* une action dont il ne reste rien à apprendre (texte fixe, déjà entendu) s'affiche en grisé */
const epuise = (t, v) => { const h = t[v], n = fois(t, v); return !t.exit && n > 0 && (typeof h === 'string' || (Array.isArray(h) && n >= h.length)); };
const nomObjet = id => { const i = ITEMS[id]; return i.art || '« ' + i.n + ' »'; };
function penseeObjet(id, t) { const n = nomObjet(id), qui = t && nameOf(t); if (!t) return 'Se servir ' + ('de ' + n).replace(/^de les /, 'des ').replace(/^de le /, 'du '); if (isItem(t)) return t.id === id ? 'Ranger ' + n : 'Marier ' + n + ' et ' + nomObjet(t.id); return t.isActor ? 'Proposer ' + n + ' à ' + qui : 'Tenter ' + n + ' ici : ' + qui; }

P('vide', {
  satellite: 'M\'agripper à ma seule relation stable|Admirer ce monument à la fibre',
  cable: { use: 'Vérifier que je tiens bien', pull: 'Tirer dessus, pour voir', look: 'Méditer sur la longueur des câbles' },
  station: 'Contempler ma maison, de loin, enfin', nebuleuse: 'Dévisager cette nébuleuse qui me juge > Refuser de baisser les yeux le premier', ordures: 'Inventorier l\'héritage de l\'humanité',
});
P('appart', {
  lit: 'M\'accorder une petite sieste|Contempler ma suite parentale', douche: 'Me demander qui a dessiné cette douche',
  linge: { _look: 1, look: 'Faire les poches de ce jean > Refaire les poches, on ne sait jamais', take: 'Ramasser mon linge comme un adulte' },
  evier: { take: 'Libérer cette éponge de sa montagne > Envisager de faire la vaisselle', use: 'Faire couler l\'eau, luxe suprême', look: 'Évaluer l\'âge de la vaisselle' },
  hublot: 'Profiter de la vue dégagée', frigo: 'Ouvrir le frigo au cas où un repas serait apparu > Rouvrir le frigo. Sait-on jamais.|Dresser l\'inventaire de mon garde-manger',
  jeux: 'Passer en revue mes boîtes vides', telev: { take: 'Prendre la télécommande et donc le pouvoir > Emporter la télé, tant qu\'à faire', use: 'M\'informer. Enfin, regarder les infos.', look: 'Admirer ce meuble qui parle' },
  photo: 'Décrocher un de mes quatre visages|Me trouver beau, si possible', chaise: 'Saluer ma chaise, ma seule supportrice',
  lettre: 'Lire le courrier de France Travail > Relire la menace, au calme', sortie: 'Affronter le monde extérieur|Regarder la sortie avec tendresse',
});
P('quai', {
  dede: 'Demander à Dédé si ça avance > Déranger Dédé en pleine pause|Observer un homme au travail, en théorie', controlo: 'Adresser la parole au contrôleur, à mes risques > Reprendre une amende|Dévisager la machine à amendes',
  gilet: 'Emprunter ce gilet, l\'air de rien > Retenter le coup du gilet|Contempler l\'uniforme de l\'invisibilité', escalator: 'Remonter chez moi. À pied, évidemment.|Lire l\'excuse affichée sur l\'escalator',
  cone: 'Rendre hommage aux cônes', panneau: 'Déchiffrer le nom de ma prison', affiche: 'Voir ce qui passait au cinéma', banc: 'M\'asseoir. À ce qu\'il paraît, c\'est possible.|Étudier ce banc qui n\'aime personne',
  distrib: { use: 'Nourrir la machine dans l\'espoir qu\'elle me nourrisse', push: 'Régler ça physiquement', look: 'Saliver devant un sandwich triangle' },
  tourniquet: 'Passer dans le grand hall|Jauger ce tourniquet', toil: 'Entrer là-dedans en retenant mon souffle|Écouter à la porte des toilettes', train: 'Prendre la ligne 1 pour le musée|Regarder la navette me regarder',
});
P('toilettes', {
  pq: 'Faire la conversation au distributeur de papier > Reparler à PQ-42, d\'homme à rouleau|Observer un robot qui a tout vu', cabines: 'Tenter la cabine du milieu|M\'interroger sur cette lueur cosmique',
  lavabos: 'Me laver les mains, si le robinet veut bien de moi|Contempler des robinets qui me snobent', miroir: 'Vérifier que je suis toujours moi', seche: 'Me faire souffler dessus sans conviction|Écouter hésiter le sèche-mains',
  soucoupe: 'Compter la fortune de PQ-42', graffiti: 'Lire les grands auteurs', papier: 'Me constituer un petit patrimoine|Rendre hommage aux pyramides', portillon: 'Forcer le passage, en citoyen|Découvrir le prix d\'un besoin naturel', sortie: 'Retrouver l\'air presque frais|Regarder la sortie avec espoir',
});
P('hall', {
  fluo: 'Parler révolution avec Marie-Fluo > Reprendre la révolution où on l\'a laissée|Observer la doyenne des ronds-points', enzo: 'Tenter un contact avec un adolescent > Relancer la jeunesse|Étudier un ado dans son milieu naturel',
  pqh: 'Rassurer PQ-42|Regarder PQ-42 découvrir le monde', enzh: 'Prendre des nouvelles de ma moustache|Admirer mon œuvre sur la lèvre d\'Enzo', metro: 'Redescendre sur le quai|M\'émerveiller : un escalier qui marche',
  bar: 'Aller boire à crédit|Lire l\'enseigne du Trou Noir', guichet: 'Aller perdre une demi-journée au guichet|Contempler la porte de l\'administration', borne: 'Prouver que j\'ai plus de quinze ans|Examiner la gardienne d\'Internet',
  voyante: 'Consulter une spécialiste de l\'incertain|Lire la pancarte de la voyante', garage: 'Aller me faire arnaquer chez Thib|Compter les astérisques de l\'enseigne', brasero: 'Me réchauffer à la colère populaire',
  rondpoint: 'Admirer le patrimoine français', dome: 'Lever les yeux, à défaut d\'autre chose',
});
P('bar', {
  josiane: 'Saluer Josiane sans parler de ma dette > Recommander à boire avec aplomb|Croiser un de ses trois regards', duo: 'Demander aux deux vieux de refaire le monde > Relancer les deux experts|Admirer cent quarante ans d\'expertise',
  jimmy: 'Risquer une vanne face à un professionnel > Reprendre un râteau, pour la science|Chercher les sourcils de Jimmy', tele: 'Changer de chaîne avec le doigt|Regarder ce qui passe à la télé', ardoise: 'Frotter l\'ardoise avec ma manche|Affronter le montant de ma dette',
  tireuse: 'Lire la carte des bières', cafe: 'Admirer un café qui absorbe la lumière', dessous: 'Récolter une spécialité locale sous le comptoir > Me resservir en chewing-gum|Regarder sous le comptoir. Regretter.',
  neon: 'Attendre que le T s\'éteigne', hublot: 'Trouver ça romantique, sur ordre', flechettes: 'Lancer une fléchette sur un milliardaire|Identifier la cible', porte: 'Sortir debout, par principe|Regarder la porte s\'ouvrir dans le mauvais sens',
  tickets: 'Gratter ma retraite|Étudier mes chances de vieillir', affichettes: 'Me servir en préavis de grève > Reprendre un tract, par gourmandise|Lire les petites annonces', scene: 'Imaginer ma carrière d\'humoriste',
});
P('guichet', {
  chantal: 'Déranger madame Pulsar dans l\'exercice de ses fonctions > Redemander, en articulant|Compter les tampons dans le chignon', chaises: 'Choisir la chaise où je vieillirai', squelette: 'Saluer celui qui attendait avant moi',
  magazines: 'M\'informer sur un monde disparu', rapport: 'Emprunter un pavé que personne n\'a lu|Soupeser le rapport du regard', ecran: 'Voir où en est la file', vitre: 'Me demander qui cette vitre protège', affich: 'Lire les menaces, avec le sourire',
  tickets: { take: 'Prendre un numéro, et mon mal en patience > Reprendre un numéro', look: 'Observer la machine à désespoir' }, plante: 'Présenter mes condoléances à la plante', borne: 'Simplifier mes démarches, soi-disant|Regarder ce qui a remplacé quatre personnes', sortie: 'Fuir sans ticket|Regarder la sortie avec envie',
});
P('garage', {
  thib: 'Écouter le baratin de Thib > Reprendre une louche de baratin|Mettre mes lunettes de soleil et regarder Thib', dubai: 'Partir en vacances à Dubaï, en carton', ring: 'M\'approcher de la seule lumière honnête', gonf: 'M\'identifier au bonhomme gonflable', comptoir: 'Lire ce que la maison ne reprend pas',
  sortie: 'Partir en gardant la main sur mon portefeuille|Vérifier que la sortie existe toujours', vaisseau: 'Monter dans l\'épave > Remonter dans l\'épave|Faire le tour du propriétaire', or: 'Rêver au-dessus de mes moyens', bureau: 'Chercher la petite ligne du contrat', palettes: 'Embarquer de quoi tenir un siège|Admirer un stock révolutionnaire',
});
P('musee', {
  navette: 'Rentrer à Châtelet, hélas|Regarder la navette qui attend quelqu\'un', mm: 'Grimper au volant du monte-meuble|Regarder ce camion providentiel', echelle: 'Prendre l\'entrée des artistes|Suivre l\'échelle du regard', balcon: 'Escalader à mains nues, comme dans les films|Repérer une fenêtre ouverte. Au Louvre.',
  porte: 'Entrer par la porte, comme un pigeon|Lire le tarif, puis le relire', pyramide: 'Chercher le bout qui manque', billets: 'Résoudre l\'énigme de la billetterie', file: 'Faire la queue tout seul, pour le plaisir', camera: 'Suivre le regard de la caméra', chaise: 'Constater l\'état de la sécurité',
});
P('galerie', {
  gardien: { talk: 'Chuchoter à l\'oreille du gardien > Parler plus fort au gardien', push: 'Secouer le gardien, avec respect', look: 'Regarder dormir un professionnel' }, solene: 'Tenter mon charme sur la voleuse > Insister, malgré les statistiques|Oublier comment on respire',
  fenetre: 'Ressortir comme je suis entré|Contempler l\'accès VIP', couronne: 'Voler la couronne, enfin ! > M\'emparer de la couronne pour de bon|Compter les diamants', panneau: 'Essayer de deviner le mot de passe > Retenter un mot de passe|Lire l\'état de l\'alarme',
  tableau: 'Faire semblant de comprendre l\'art', plafond: 'Attraper un torticolis culturel', fond: 'Jeter un œil à l\'art contemporain',
});
P('schro', {
  schro: 'Demander mon avenir, sans engagement > Redemander, l\'avenir a peut-être changé|Regarder les deux moitiés de la voyante', colis: 'Chercher si j\'ai un colis', bocaux: 'Lire les étiquettes. Trop tard.', boule: 'Regarder dans la boule', tels: 'Plaindre ces téléphones',
  carton: { use: 'Passer la main dans le trou, bêtement > Remettre la main, sans avoir appris', open: 'Ouvrir le carton et trancher la question', look: 'Écouter ronronner et ne pas ronronner' }, horloges: 'Demander l\'heure à quarante horloges', rideau: 'Me faire caresser par la sortie|Écouter tinter le rideau',
});
P('cockpit', {
  pq: 'Faire le point avec mon second > Refaire le point avec PQ-42|Admirer la dignité faite rouleau', enz: 'Demander à Enzo où en est son rapport > Encadrer mon stagiaire|Regarder un stagiaire prendre des notes sur moi', carte: 'Choisir notre prochaine catastrophe|Étudier la carte de la galaxie',
  volant: 'Prendre les commandes, l\'air compétent|Contempler le volant de mes ancêtres', des: 'Évaluer l\'apport aérodynamique', sapin: 'Respirer un grand coup. Tousser.', gants: 'Fouiller la boîte à gants',
  frigo: { take: 'Décrocher le plus gros aimant > Décrocher un autre aimant', open: 'Ouvrir le frigo, courageusement', look: 'Admirer la collection d\'aimants' }, cafe: 'Me faire un café réglementaire|Saluer la doyenne de l\'équipage', bouton: 'Ne pas appuyer > Continuer à ne pas appuyer > Appuyer un tout petit peu > Arrêter de réfléchir|Relire « NE PAS APPUYER »', porte: 'Sortir voir où on a atterri|Regarder dehors avant de sortir',
});
P('carte', { tv: 'Mettre le cap sur l\'info en continu|Étudier BFMétéorite de loin', ass: 'Mettre le cap sur la démocratie|Compter les élus et le bouton', file: 'Mettre le cap sur la queue la plus longue de l\'univers|Chercher le début de la file', camp: 'Mettre le cap sur les vacances|Repérer le camping et ses vers', peage: 'Retourner au péage, par nostalgie|Revoir le péage de loin', retour: 'Réfléchir encore un peu|Regarder le tableau de bord' });
P('peage', {
  mir: 'Négocier avec la dame du péage > Renégocier avec Mireille|Admirer une écharpe de quatre mètres', solene: 'Tomber par hasard sur Solène > Retomber sur Solène, par hasard|Perdre mes moyens, à distance', ship: 'Remonter à bord|Regarder mon vaisseau sans rire',
  distrib: { use: 'Payer le sandwich, en bon client', push: 'Bousculer la machine > La re-bousculer', look: 'Lire la date de péremption' }, poubelle: 'Vérifier le tri', aire: 'Admirer l\'aire de repos fermée pour repos', table: 'Lire les déclarations d\'amour', cabine: 'Regarder un métier en voie de disparition',
  barriere: 'Soulever la barrière à la main|Mesurer la barrière du regard', galaxie: 'Chercher la prochaine sortie', rideau: 'Franchir une porte sans mur|Reconnaître ce rideau de perles',
});
P('tvloge', {
  crump: 'Demander à Donald Crump ce qu\'il pense de lui > Reposer une question sur lui|Regarder la couleur orange d\'en face', cindy: 'Secourir une maquilleuse en détresse > Reparler teint avec Cindy|Chercher une expression sur son visage', miroir: 'Négocier avec le miroir',
  rouges: 'Me servir en rouge à lèvres > Insister pour le rouge à lèvres|Lire les noms des rouges', costumes: 'Décrocher un costume de ministre > Réessayer le rayon ministre|Fouiller du regard dans les costumes', casques: 'Essayer de comprendre ces casques', porte: 'Entrer en direct, sans prévenir|Lire « SILENCE » à voix haute',
  escalier: 'Monter voir qui appuie sur les boutons|Regarder l\'escalier des coulisses', cafe: 'Renifler le thermos', sas: 'Retourner au vaisseau|Vérifier que le vaisseau est toujours là',
});
P('tvplateau', { clash: 'Demander la parole à Laurence Clash > Reprendre l\'antenne|Admirer l\'art de poser une question', mur: 'M\'approcher de la catastrophe du jour', bureau: 'Chercher des notes sur le bureau', camera: 'Faire coucou à maman', gradins: 'Compter le public', porte: 'Quitter l\'antenne|Regarder la réalité, de loin' });
P('tvregie', {
  reg: 'Parler à un homme au bord de l\'antenne > Refaire sursauter Jean-Direct|Compter les cafés de Jean-Direct', ecrans: 'Regarder le même débat vingt-quatre fois', console: 'Appuyer sur le bouton usé|Lire les trois cents boutons', baie: 'Débrancher quelque chose au hasard > Tripoter le câblage, avec méthode|Suivre les câbles des yeux',
  casques: 'Écouter ce qui se dit', etagere: 'Consulter les archives', pizza: 'Finir cette pizza|Dater cette pizza', porte: 'Laisser le direct à ses professionnels|Repérer la sortie',
});
P('asshall', {
  hui: 'Demander l\'autorisation d\'exister à l\'huissier > Redéranger Anatole|Admirer onze gouvernements d\'ancienneté', lobby: 'Me laisser prendre par le bras. Par les six. > Reprendre un verre avec Lobby Williams|Compter les bras du lobbyiste', sas: 'Rentrer au vaisseau|Repérer ma place de stationnement', hemi: 'Entrer dans l\'hémicycle, comme un élu|Écouter la démocratie à travers la porte',
  statue: 'Saluer la République', doree: 'Entrer chez le Président > Retenter la porte dorée|Estimer le prix de la porte', buv: 'Suivre l\'odeur de la buvette|Regarder où sont vraiment les députés', seau: 'Admirer l\'investissement public', banc: 'Lire les pancartes', portem: 'Observer les vestes retournées', mega: 'Emprunter la voix du peuple|Admirer ce mégaphone abandonné',
});
P('assbureau', {
  mic: 'M\'entretenir avec le Président, en même temps > Reprendre l\'entretien d\'embauche|Contempler le reflet du Président', ram: 'Toucher aux joyaux de la couronne|Admirer trois barrettes de RAM', lunettes: 'Noter le modèle des lunettes', tels: 'Deviner quel téléphone sonne', globe: 'Chercher la France sur le globe', cheminee: 'Me réchauffer aux programmes', horloge: 'Demander l\'heure au pouvoir',
  impr: { take: 'Prendre une feuille blanche > Reprendre une feuille', look: 'Attendre que le programme s\'imprime' }, porte: 'Prendre congé du pouvoir|Tâter le capiton de la porte',
});
P('asshemi', { porte: 'Quitter l\'hémicycle avant d\'être élu|Regarder la porte battante', budget: 'Emporter le Budget sous le bras|Mesurer le Budget. En mètres.', perchoir: 'Admirer le perchoir', bancs: 'Compter les députés éveillés', bancsd: 'Regarder l\'opposition s\'opposer', bouton: 'Appuyer sur 49.3 > Appuyer encore. C\'est la tradition.|Étudier le code du cadenas' });
P('assbuvette', {
  expm: 'M\'asseoir avec les anciens Premiers ministres > Reprendre la séance de parole|Observer des hommes qui ont tout perdu en trois semaines', buffet: 'Goûter aux économies budgétaires|Estimer le buffet', portraits: 'Reconnaître un Premier ministre', portraits2: 'Chercher les plus récents', comptoir: 'M\'accouder là où se font les lois', mouchoirs: 'Comprendre pourquoi il y a des mouchoirs',
  echarpe: 'M\'emparer de l\'écharpe rouge > Redemander l\'écharpe|Admirer cette écharpe qui a un avis', porte: 'Quitter la buvette, trop tard|Regarder la sortie avec soif',
});
P('filefin', {
  pat: 'Demander si c\'est bien la queue > Refaire la queue avec Jean-Patience|Observer un homme qui attend', ship: 'Remonter à bord, au chaud|Arracher du regard les tracts du pare-brise', ponton: 'Retourner au vaisseau avant l\'amende|Calculer le prix du parking', panneau: 'Lire le temps d\'attente. M\'asseoir.', tente: 'Jeter un œil au campement', loin: 'Plisser les yeux vers la boutique', arche: 'Doubler tout le monde, l\'air de rien > Repasser l\'arche|Compter les ampoules grillées',
});
P('filevillage', {
  doy: 'Écouter une histoire de Mamie Préco > Réclamer une autre histoire|Admirer une vie passée debout', per: 'Me confesser au Père Précommande > Reprendre un peu de catéchisme|Observer un homme de foi et de caféine', retour: 'Retourner tout au bout de la file|Regarder d\'où je viens', ecole: 'Relire le programme scolaire', tableau: 'Résoudre le problème du jour', livres: 'Emprunter un gros livre sans auteur > Emprunter la suite|Parcourir la bibliothèque et son sujet', feu: 'Me réchauffer aux précommandes périmées',
  eglise: 'Admirer une cathédrale en carton', vitrail: 'Me recueillir devant les quatre boutons', chaise: 'Évaluer l\'inclinaison du dogme', prio: 'Prendre la file prioritaire, sans complexe > Repasser par la voie prioritaire|Lire à qui la file est réservée',
});
P('filetete', {
  ven: 'Demander à la vendeuse si c\'est ouvert > Reparler à la vendeuse la moins débordée|Regarder un sourire qui sait', kev: 'Interviewer le premier de la file > Reparler à la légende|Contempler trois siècles de barbe', retour: 'Rebrousser chemin sous les regards|Mesurer la haine de onze mille personnes', canettes: 'Admirer l\'architecture', fauteuil: 'Imaginer le confort du trône', sac: 'Deviner le contenu du sac', vitrine: 'Coller mon nez à la vitrine', enseigne: 'Déplier l\'acronyme de la FNUC', manette: 'Regarder clignoter la manette', caisse: 'Constater que c\'est ouvert',
});
P('campaccueil', {
  sim: 'Dire bonjour à la dame > Rester manger, sur ordre|Sentir l\'odeur du beurre', chalet: 'Lire le règlement du camping', nains: 'Observer les nains, sans leur tourner le dos', ardoise: 'Lire le programme de la soirée', citerne: 'Imaginer ma prochaine douche', barbec: 'Ne pas demander ce que c\'est comme viande', galettes: 'Voler une galette, comme tout le monde > Retenter la galette|Admirer ces disques pur beurre',
  pinces: 'Essayer d\'y glisser mon doigt|Repérer la peluche', mobil: 'Entrer chez Simone en m\'essuyant les pieds|Admirer une caravane qui court', dunes: 'Aller voir ce qui mange les touristes|Lire le panneau des dunes', piscine: 'Suivre la musique, hélas|Regarder vers la piscine', ciel: 'Regarder les deux soleils, une seule fois', vaisseau: 'Retourner au vaisseau, plein de sable|Regarder où je suis garé',
});
P('camppiscine', {
  ptc: 'Défier l\'homme au slip léopard > Réclamer une revanche à Patoche|Essayer de regarder Patoche dans les yeux', piscine: 'Analyser la couleur de l\'eau', flamant: 'Saluer le seul client chic', pompe: 'Écouter souffler la pompe', tuyau: 'Prélever un peu de tuyau > Redemander du tuyau|Trouver ce tuyau troublant', scores: 'Lire l\'histoire d\'une domination', cochonnet: 'M\'intéresser au cochonnet',
  terrain: 'Entrer dans l\'arène|Étudier le terrain du crime', table: 'Chercher l\'eau sur la table', enceinte: 'Kidnapper l\'enceinte > Retenter d\'emporter l\'enceinte|Encaisser les basses', transats: 'Chercher un transat libre', sortie: 'Revenir vers l\'accueil et le silence|Regarder vers l\'accueil',
});
P('campdune', { ver: 'Engager la conversation avec quarante mètres de solitude > Consoler le Ver|Regarder l\'amour attendre', panneau: 'Interpréter le panneau. Avaler ma salive.', cratere: 'Descendre dans le trou, comme un idiot|Me pencher au-dessus du soupir', serviette: 'Imaginer le touriste', parasol: 'Constater les traces de dents', tong: 'Observer une minute de silence', camping: 'Rentrer au camping, entier|Regarder les guirlandes au loin' });
P('campmobil', { canape: 'Ne surtout pas m\'asseoir', photo1: 'Reconnaître cette barbe', photo2: 'Découvrir une Simone inattendue', photo3: 'Regarder cette photo de plus près', maniques: 'Lire les maniques', fenetre: 'Regarder le désert avancer', gateau: 'Goûter un petit bout|Sentir l\'enfance des autres', four: 'Écouter mijoter', cahier: 'Feuilleter le cahier de recettes', telm: 'Regarder qui est en numéro un', porte: 'Laisser la maison comme je l\'ai trouvée|Lire le paillasson' });
P('cellule', {
  baby: 'Faire une partie contre moi-même|Compatir avec les petits joueurs', poufs: 'Vérifier que les poufs sont bien enchaînés', pouf2: 'Examiner le mobilier disciplinaire', porte: 'Sortir. Tout simplement. > Ressortir|Lire le paillasson « Good vibes only »', badge: 'Badger avec mon charme|Lire le mode d\'emploi du bonheur', grille: 'Regarder chez le voisin', grille2: 'Imaginer cet afterwork',
  frigo: { take: 'Me servir en jus d\'entreprise > Reprendre un kombucha', look: 'Lire les parfums. Tous sont des adjectifs.' }, neon: 'M\'amuser, puisque c\'est écrit', hublot: 'Admirer Dubaï-sur-Néant', pong: 'Lire le règlement du ping-pong',
});
P('openspace', {
  tan: 'Appeler le service client, en personne > Reprendre la file de Tanguy|Observer un conseiller dans sa détresse', syn: 'Demander un feed-back à la Cheffe du Bonheur > M\'exposer à un nouveau feed-back|Mesurer les angles de son sourire', cell: 'Retourner en cellule, de mon plein gré|Regarder d\'où je me suis évadé', liege: 'Me motiver grâce à une pieuvre', postit: 'M\'armer d\'un post-it > Reprendre des munitions|Soupeser le pouvoir du post-it', cal: 'Chercher un créneau',
  impr: 'Imprimer, c\'est simple, non ? > Re-imprimer, sans y croire|Lire le message d\'erreur', desk: 'Regarder par quoi passent mes appels', boxs: 'Chercher la fin de l\'open space', rh: { take: 'Fouiller l\'armoire RH > Refouiller l\'armoire RH', look: 'Lire les étiquettes des dossiers' }, bocal: 'Regarder un chef ne rien faire', froid: 'Aller prendre le frais au data center|Écouter souffler les serveurs', asc: 'Monter voir le patron > Reprendre l\'ascenseur doré|Contempler l\'ascenseur social',
});
P('serveurs', {
  horloge: 'Trafiquer l\'horloge|Lire l\'heure de la facturation', levier: 'Avancer d\'un mois, comme ça > Insister sur le levier MOIS|Lire l\'avertissement du levier', pupitre: 'Admirer les cadrans', feu: 'Regarder une âme en 40 kilo-octets', plaque: 'Dévisser la plaque du sarcophage > Retenter la plaque|Lire le numéro d\'abonné', sarco: 'Me pencher sur le patron en veille', cuve: 'Regarder un lac en captivité',
  vanne: 'Ouvrir la vanne|Suivre le tuyau de refroidissement', poisson: 'Consulter le Directeur > Reconsulter Bernard|Lire le badge du poisson', racks: 'Chercher où sont stockées mes photos', porte: 'Retourner au travail|Hésiter devant l\'open space',
});
P('trone', {
  bul: 'Faire parler le méchant > Relancer le méchant sur son enfance|Dévisager Barbe-Bulle', bul2: 'Faire coucou au méchant, à travers la vitre|Regarder flotter le patron', fenetre: 'Regarder la Terre d\'un peu trop haut', levier: 'Tirer le levier rouge et réfléchir après > Tirer le levier rouge, cette fois pour de bon|Lire ce que fait le levier rouge',
  projo: { use: 'Pousser le projecteur vers la fenêtre > Repousser le projecteur', look: 'Comprendre d\'où sort Barbe-Bulle' }, trone: 'Envier le trône', tresor: 'Me servir en RAM. Une seule.|Contempler le PIB d\'un pays', tablette: { take: 'Subtiliser la tablette > Retenter le coup de la tablette', look: 'Lire l\'écran par-dessus son épaule' }, cranes: 'Retourner un crâne pour voir le prix', asc: 'Redescendre, tant que je suis entier|Écouter la bossa nova',
});
P('loremplage', {
  pq: 'Prendre des nouvelles de mon second > Aider PQ-42 à se dessabler|Regarder un robot ensablé', enz: 'Demander à Enzo ce qu\'il en pense > Reparler avenir avec Enzo|Être fier, discrètement', epave: 'Constater les dégâts', todo: 'Traduire le panneau', mer: 'Chercher où la mer s\'arrête', pixels: 'Ne pas toucher aux pixels', palmier: 'Compter les polygones', damier: 'Reconnaître une texture manquante',
  cubes: 'Ramasser un cube sans avenir > Ramasser un autre cube|Lire le nom de fichier du cube', ombre: 'Lire la note dans la marge', chemin: 'Suivre le trait de crayon|Voir où mène le chemin',
});
P('loremvillage', {
  lor: 'Parler latin avec le chef > Reparler latin, avec l\'accent|Regarder un chef à moitié fini', plage: 'Retourner à la plage|Regarder vers la plage', plage2: 'Reprendre le sentier de la plage|Regarder vers la plage', etal: 'Lire les étiquettes de l\'étal', etiq: 'M\'emparer de l\'étiqueteuse > Retenter l\'étiqueteuse|Étudier la machine à décider', cubes: 'Prendre un cube en promotion > Reprendre un cube|Comparer des cubes identiques',
  ettag: 'Décrocher une étiquette > Décrocher une autre étiquette|Lire les étiquettes', hutte1: 'Trouver la frontière du budget', totem: 'Lire le texte sacré > Réviser le texte sacré', enseigne: 'Lire une pancarte vierge', chargement: 'Entrer dans la hutte à 97 %|Regarder tourner le rond', avis: 'Décoller un mot de l\'avis > Redécoller un mot|Lire l\'avis de fermeture', foret: 'M\'enfoncer dans la jungle|Regarder vers le signal',
});
P('loremjungle', {
  fra: 'Demander aux deux fruits si ça va, eux > Reprendre un épisode|Regarder un couple en pleine salade', poing: 'M\'adresser au petit poilu, doucement > Rassurer Poing|Observer ce très petit monsieur', pont: 'Admirer mon pont, qui tient', village: 'Retourner au village|Regarder derrière moi', crevette: 'Prier la crevette', arbre: 'Compter les doigts de l\'arbre', hamac: 'Comprendre ce hamac', fleur: 'Écouter la fleur sponsorisée', gouffre: 'Sauter. Peut-être. Non.|Regarder au fond du gouffre', escalier: 'Suivre l\'escalier du regard. Abandonner.', temple: 'Traverser vers le temple > Retourner au temple|Admirer une ruine neuve',
});
P('loremtemple', Object.assign({ jungle: 'Redescendre dans la jungle|Compter les marches', socle: 'Appuyer sur le socle > Valider ma réponse > Valider, en croisant les doigts|Lire la consigne sacrée', porte: 'Pousser la grande porte > Franchir la grande porte|Affronter le regard de la porte', torche: 'Me demander ce qui brûle là-dedans', colonne: 'Lire la fresque des câbles' },
  Object.fromEntries(['la disquette', 'la banane', 'la clé à molette', 'le poulet en caoutchouc', 'le crâne', 'la théière', 'la clé', 'la chaussure', 'la loupe'].map((n, i) => ['t' + i, `Cocher ${n} > Changer d'avis sur ${n}|Chercher un singe dans ${n}`]))));
P('coulisses', { clo: 'Affirmer quelque chose à Jean-Claude > Affirmer autre chose, avec aplomb|Regarder une étoile qui veut m\'aider', quaideco: 'Regarder derrière le décor du quai', bardeco: 'Regarder derrière le décor du bar', ecrans: 'Me regarder me regarder', postits: 'Lire les notes de l\'auteur', mannequins: 'Saluer les figurants', pantin: 'Refuser la ressemblance', statue: 'Soulever le drap du regard', porte: 'Ouvrir la porte du PROMPT > Passer la porte du PROMPT|Lire l\'écriteau de la porte', sortie: 'Retourner au temple|Regarder en arrière' });
P('prompt', { stele: { _look: 1, look: 'Lire la phrase qui a tout déclenché' }, clavier: 'Regarder briller la touche « Entrée »', statues: 'Saluer le saint patron du code', statues2: 'Saluer sainte Relecture', sortie: 'Repartir sans savoir. Moi ?|Regarder la sortie, pour la forme' });
P('quai5', { pq: 'M\'assurer que PQ-42 est toujours grognon > Revérifier PQ-42|Regarder le dernier robot normal', enz: 'Faire le point avec Enzo > Reposer pour la vidéo|Sourire à la caméra', dede: 'Réveiller le vrai Dédé > Retourner voir Dédé|Regarder Dédé, et avoir peur', hall: 'Prendre un escalator qui marche. Frémir.|Regarder fonctionner l\'escalator', pann: 'Lire le petit cœur ajouté', distr: 'Regarder la machine rendre la monnaie', banc: 'Me méfier de ce banc confortable', train: 'Regarder un train à l\'heure' });
P('hall5', { ult: 'Provoquer un dieu de très bonne humeur > Reprovoquer le dieu|Contempler l\'offre Ultra', metro: 'Redescendre sur le quai|Regarder l\'escalier du quai', bar: 'Aller voir ce qu\'ils ont fait du bar|Lire la nouvelle enseigne', guichet: 'Aller au guichet sans faire la queue|Contempler l\'absence de file', borne: 'Parler à l\'univers par la borne > Reparler à l\'univers|Lire l\'écran de la borne', voyante: 'Frapper chez la voyante|Lire le mot sur la porte', garage: 'Relire l\'enseigne de Thib, choqué', brasero: 'Écouter le brasero dire merci' });
P('bar5', { jos: 'Être un client odieux avec Josiane > Reparler à Josiane|Chercher Josiane derrière ce sourire', sortie: 'Sortir du bar bien-être|Regarder la sortie', bouteilles: 'Constater le massacre', ardoise: 'Regarder mon rêve devenir un cauchemar', scene: 'Chercher Jimmy Quart', cles: 'Décrocher une clé du crochet|Lire les étiquettes des clés' });
P('guichet5', { cha: 'Rappeler son métier à madame Pulsar > Reparler à madame Pulsar|Regarder ses fossettes. Paniquer.', sortie: 'Sortir. Sans file. Quelle horreur.|Regarder la sortie', chaises: 'Regarder les coussins', plante: 'Regarder sourire une plante morte', ecran: 'Lire le numéro appelé' });

/* objets de l'inventaire : PI(id, avec article, 'clic gauche | clic droit') */
PI('tel', 'le téléphone', 'Appeler Tonton Gérard à l\'aide|Regarder mon téléphone me juger'); PI('photo', 'ma photo d\'identité', 'Me regarder dans les yeux'); PI('piece', 'la pièce de 2 balles', 'Compter ma fortune'); PI('telecommande', 'la télécommande', 'Sentir le pouvoir dans ma main'); PI('eponge', 'l\'éponge', 'Renifler l\'éponge. Non. La regarder.'); PI('tract', 'le préavis de grève', 'Relire le motif de la colère'); PI('gilet', 'le gilet fluo', 'Admirer mon vêtement d\'invisibilité'); PI('cle_mm', 'la clé du monte-meuble', 'Faire tourner la clé sur mon doigt');
PI('casier', 'mon casier judiciaire', 'Relire mon premier diplôme'); PI('bracelet', 'le bracelet électronique', 'Faire briller mon bracelet'); PI('rapport', 'le rapport de la Cour des comptes', 'Lire le rapport. Au moins le titre.'); PI('petition', 'la pétition', 'Compter les signatures'); PI('contrat', 'le contrat de parrainage', 'Chercher la pyramide dans le contrat'); PI('contrat2', 'le contrat aux 2 millions de filleuls', 'Contempler mon empire'); PI('cartegrise', 'la carte grise', 'Vérifier que j\'ai vraiment acheté ça'); PI('poils', 'la touffe de poils de chat', 'Éternuer. Et ne pas éternuer.');
PI('gum', 'le chewing-gum usagé', 'Deviner le parfum'); PI('moustache', 'la moustache postiche', 'Lisser la moustache'); PI('cerfa', 'le Cerfa', 'Voir ce qu\'il manque au dossier > Revoir ce qu\'il manque au dossier'); PI('ticket', 'le ticket', { use: 'Retourner le problème dans l\'autre sens > Retourner encore le ticket', look: 'Relire mon numéro' }); PI('aimant', 'l\'aimant du frigo', 'Éloigner l\'aimant de ma carte bleue'); PI('curlos', 'le paquet de Curlos', 'Lire la composition. Refermer les yeux.'); PI('costume', 'le costume-cravate', 'Fouiller les poches du ministre'); PI('rouge', 'le rouge à lèvres', 'Lire le nom de la teinte');
PI('echarpe', 'l\'écharpe rouge', 'Sentir monter en moi une opinion'); PI('livre', 'le pavé de 900 pages', 'Lire le résumé au dos'); PI('livre2', '« Ma Vérité »', 'Relire mon propre livre, pour la première fois'); PI('megaphone', 'le mégaphone', 'Hurler dans le mégaphone|Chercher le bouton du volume'); PI('feuille', 'la feuille blanche', 'Relire le programme'); PI('cheque', 'le chèque de départ', 'Relire le montant, amer'); PI('motion', 'la motion de censure', 'Revivre ma chute'); PI('jeton', 'le jeton de caddie', 'Faire sauter le jeton dans ma main');
PI('peluche', 'la peluche', 'Vérifier s\'il manque des vis'); PI('enceinte', 'l\'enceinte', 'Caresser l\'enceinte d\'une main'); PI('tuyau', 'le tuyau de piscine', 'Regarder ce tuyau autrement'); PI('veronique', 'Ver-Onique', 'Complimenter Ver-Onique'); PI('trophee', 'le Cochonnet d\'Or', { open: 'Dévisser le Cochonnet d\'Or', look: 'Essuyer le suc gastrique' }); PI('galette', 'la galette', 'Résister à la galette'); PI('recette', 'la recette du quatre-quarts', 'Relire la recette de Maman Bulle'); PI('boite', 'la boîte vide', 'Secouer la boîte. Écouter le vide.');
PI('boite2', 'la boîte à la galette', 'Admirer une édition vraiment physique'); PI('q1', 'le quart de QR code de la télé', 'Tenter de lire un quart de QR code'); PI('q2', 'le quart de QR code du budget', 'Chercher la ligne « divers »'); PI('q3', 'le quart de QR code de la file', 'Essuyer ce quart de QR code'); PI('q4', 'le quart de QR code du camping', 'Renifler ce quart de QR code'); PI('qr', 'le QR code', 'Scanner un QR code inconnu, quelle bonne idée|Admirer mon puzzle'); PI('postit', 'le post-it', 'Relire mon arme'); PI('kombucha', 'le kombucha bleu', 'Goûter. Du bout des yeux.');
PI('lettre', 'la lettre de résiliation', 'Relire ma lettre, ému'); PI('certificat', 'l\'arrêt de travail', 'Relire le motif de l\'arrêt'); PI('numclient', 'la plaque du numéro client', 'Retourner la plaque et pouffer'); PI('dossier', 'le dossier complet', 'Admirer un dossier COMPLET'); PI('coords', 'la tablette de coordonnées', 'Vérifier l\'itinéraire'); PI('etiqueteuse', 'l\'étiqueteuse', 'Faire clac-clac dans le vide'); PI('cube', 'le cube gris', 'Encourager ce cube'); PI('mot_pont', 'le mot « PONT »', 'Peser le mot');
PI('mot_banane', 'le mot « BANANE »', 'Sentir le mot'); PI('pont', 'le pont pliant', 'Déplier un petit bout de pont'); PI('banane', 'la banane', 'Chercher l\'angle droit de la banane'); PI('jeton_captcha', 'le jeton « Je ne suis pas un robot »', 'Relire ce compliment'); PI('prompt0', 'le prompt vierge', 'Fixer la feuille blanche'); PI('prompt1', 'le prompt rédigé', 'Relire mon prompt à voix basse'); PI('prompt2', 'le prompt tamponné', 'Admirer le tampon'); PI('tampon', 'le tampon 49.3', 'Tamponner l\'air, avec autorité'); PI('cleapi', 'la clé API', 'Ne surtout pas la montrer en public');
