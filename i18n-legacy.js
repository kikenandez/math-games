// The English-keyed dictionary of the pages that have not moved to keyed strings yet.
// Loaded after i18n.js, which decides the language. Each string is keyed on its exact English text, or on an
// element's whole innerHTML when it has child tags; a reverse map built from every language is applied even
// in English, so a translation must never equal a different English text.
(function () {
  const I18n = window.MathArcadeI18n;
  if (!I18n) return;
  const lang = I18n.lang;
  const supported = ['en', 'fr', 'es'];

  const map = {
    fr: {
      // --- Labels that were still English (Dec 2026 pass) ---
      // Hub
      'arrows': 'flèches', 'tap': 'toucher', 'letters': 'lettres', 'memory': 'mémoire',
      'Find b': 'Trouve b',
      'WHACK <tspan fill="#ffd24d">PRIMES</tspan>': 'TAPEZ <tspan fill="#ffd24d">PREMIERS</tspan>',
      'Save data tools': 'Outils de sauvegarde',
      'Sound on': 'Son activé', 'Sound off': 'Son coupé',
      // Hub progress strip
      'New': 'Nouveau', 'Played': 'Commencé', 'Mastered': 'Maîtrisé', 'Runs': 'Parties',
      'Last': 'Joué', 'Not played': 'jamais', 'Today': 'aujourd’hui', 'Yesterday': 'hier',
      // Game-over titles. The two-colour markup is part of the key.
      '<span class="acc">GAME</span> OVER': '<span class="acc">FIN</span> DE PARTIE',
      '<span class="math">GAME</span> <span class="inv">OVER</span>': '<span class="math">FIN</span> <span class="inv">DE PARTIE</span>',
      '<span class="num">GAME</span> <span class="fall">OVER</span>': '<span class="num">FIN</span> <span class="fall">DE PARTIE</span>',
      '<span class="acc">SHIP</span> LOST': '<span class="acc">VAISSEAU</span> PERDU',
      '<span class="acc">BASE</span> FALLEN': '<span class="acc">BASE</span> TOMBÉE',
      '<span class="acc">CITIES</span> <span class="acc2">LOST</span>': '<span class="acc">VILLES</span> <span class="acc2">PERDUES</span>',
      'CROAK!': 'COÂ\u00a0!',
      // Game-over reason lines
      'game over': 'partie terminée',
      'all hands down': 'tout l’équipage est perdu',
      'the pyramid wins this round': 'la pyramide gagne cette manche',
      'the formation breached the defense line': 'la formation a percé la ligne de défense',
      'the conveyor won this round': 'le convoyeur a gagné cette manche',
      'the meteor swarm got through': 'l’essaim de météores est passé',
      'the boxes won this round': 'les caisses ont gagné cette manche',
      'SLITHER AGAIN': 'RAMPEZ ENCORE',
      // In play
      'FIRE': 'FEU', 'SPACE': 'ESPACE', 'Space': 'Espace',
      'ZAP!': 'ZAP\u00a0!',
      'FINISH': 'ARRIVÉE',
      'TOP': 'HAUT', 'MID': 'MIL', 'BOT': 'BAS',
      '🎯 SHOOT': '🎯 TIRE', '🛟 SAVE': '🛟 SAUVE', 'SHOOT': 'TIRE', 'SAVE': 'SAUVE',
      'these parachute troopers — zap them': 'ces parachutistes — abats-les',
      'these helicopters — zap them': 'ces hélicoptères — abats-les',
      'these parachute troopers & helicopters — zap them': 'ces parachutistes et hélicoptères — abats-les',
      'these helicopters & parachute troopers — zap them': 'ces hélicoptères et parachutistes — abats-les',
      'let these land & reach the truck': 'laisse-les atterrir et rejoindre le camion',
      // Settings and small labels
      'Snake speed': 'Vitesse du serpent', 'Walls': 'Murs',
      'Sunset': 'Couchant', 'Noon': 'Midi', 'Dusk': 'Soir',
      'Red': 'Rouge', 'Teal': 'Turquoise', 'Yellow': 'Jaune', 'Blue': 'Bleu',
      'Hive theme': 'Thème de la ruche', 'HONEY': 'MIEL', 'MEADOW': 'PRAIRIE',
      'Motion': 'Mouvement', 'FULL': 'COMPLET',
      'Strikes left': 'Erreurs restantes', 'Misses left': 'Erreurs restantes',
      'Hear the letter': 'Écouter la lettre',
      // Letter games' result cards
      'RT': 'TR',
      'Look-alike mix-ups': 'Confusions de sosies',
      'Order mix-ups': 'Confusions d’ordre',
      'Wrong taps that were a mirror letter — b↔d, p↔q. RT is the median time to spot the target (reading speed). Fewer mix-ups is sharper.': 'Mauvaises tapes sur une lettre miroir — b↔d, p↔q. TR est le temps médian pour repérer la cible (vitesse de lecture). Moins de confusions = plus précis.',
      "NEW BEST!": "NOUVEAU RECORD !",
      "Bonus bubble": "Bulle bonus", "Next wave": "Vague suivante", "Meadow": "Prairie",
      "sets starting gold & base HP": "définit l’or de départ et les PV de base",
      "drain every bubble to zero before it reaches your base": "réduis chaque bulle à zéro avant qu’elle atteigne ta base",
      "1 · ROUTE": "1 · TRAJET", "2 · REDUCE": "2 · RÉDUIS", "3 · ZERO": "3 · ZÉRO",
      "Steer bubbles through 3 gates. Detours pass more towers.": "Guide les bulles par 3 portes. Les détours passent plus de tours.",
      "Place operator towers. Each path cell they cover = a hit.": "Place des tours opérateurs. Chaque case du chemin qu’elles couvrent = un coup.",
      "Hit exactly 0 and the bubble pops. Anything left at the base costs 1 HP.": "Touche exactement 0 et la bulle éclate. Tout ce qui reste à la base coûte 1 PV.",
      "Every bubble shows where it will land on the current route — switch gates to steer it onto <b>0</b>. Hit the <b>bonus target</b> (shown up top) for gold and a healed heart. Build and sell towers <b>between waves</b>, with the next wave's numbers shown. Survive <b>5 waves</b> to level up.": "Chaque bulle affiche où elle finira sur le trajet actuel — change les portes pour l’amener sur <b>0</b>. Touche la <b>cible bonus</b> (affichée en haut) pour de l’or et un cœur soigné. Construis et vends des tours <b>entre les vagues</b>, avec les nombres de la vague suivante affichés. Survis à <b>5 vagues</b> pour monter de niveau.",
      "Keys — gates: <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> / <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>Z</kbd><kbd>X</kbd><kbd>C</kbd> · <kbd>Space</kbd> start wave · <kbd>F</kbd> turbo": "Touches — portes : <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> / <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>Z</kbd><kbd>X</kbd><kbd>C</kbd> · <kbd>Space</kbd> lancer la vague · <kbd>F</kbd> turbo",
      "Settings": "Réglages", "Pace": "Rythme", "CALM": "CALME", "FAST": "RAPIDE",
      "how fast paratroopers arrive": "vitesse d’arrivée des parachutistes",
      "Color cues": "Couleurs",
      "off = read the letter, not the color": "non = lis la lettre, pas la couleur",
      "Sky": "Ciel", "DAY": "JOUR", "DUSK": "SOIR",
      "spot the look-alike letter · b d p q": "repère la lettre sosie · b d p q",
      "Look-alike mistakes": "Confusions de sosies",
      "Times you fired on the mirror letter (b↔d, p↔q) instead of the target. Fewer is sharper.": "Combien de fois tu as tiré sur la lettre miroir (b↔d, p↔q) au lieu de la cible. Moins = plus précis.",
      "<span class=\"acc\">BASE</span> DESTROYED": "<span class=\"acc\">BASE</span> DÉTRUITE",
      "Aim your turret and shoot down <b>only the target letter</b>. Let the look-alikes land safely — they'll run to the <b>rescue truck</b> for bonus points.": "Vise avec ta tourelle et abats <b>seulement la lettre cible</b>. Laisse les sosies atterrir — ils courront vers le <b>camion de secours</b> pour des points bonus.",
      "Let <b>4</b> bad troopers pile up on one side, or let one hit a rescue truck, and your base is gone.": "Laisse <b>4</b> mauvais parachutistes s’empiler d’un côté, ou laisse l’un d’eux toucher un camion de secours, et ta base est perdue.",
      "Popping a parachute drops the trooper: a bad one splats for points, a friendly one costs a heart.": "Crever un parachute fait tomber le parachutiste : un mauvais s’écrase pour des points, un allié coûte un cœur.",
      "Algebra deduction": "Déduction algébrique",
      "Hop to the answer": "Saute vers la réponse",
      "Hop the pyramid": "Saute la pyramide",
      "Defend 6 cities": "Défendez 6 villes",
      "Target the right rock": "Visez le bon rocher",
      "Slither & snack": "Rampe et grignote",
      "Bonk only the right ones": "Tape seulement les bonnes",
      "Swap to clear lines": "Échangez pour aligner",
      "Letter recognition": "Reconnaissance des lettres",
      "Sequence memory": "Mémoire des séquences",
      "Each clue is a balance: shapes on the left weigh as much as the number on the right. Deduce every shape's hidden value across 8 levels of clever puzzles.": "Chaque indice est une balance : les formes à gauche pèsent autant que le nombre à droite. Déduisez la valeur cachée de chaque forme à travers 8 niveaux de puzzles malins.",
      "A cute frog dodges cars and rides logs across the river. The catch: only the lily pad with the right answer to the target equation is safe. Wrong pad costs a life.": "Une mignonne grenouille évite les voitures et chevauche les troncs pour traverser la rivière. Le piège : seul le nénuphar avec la bonne réponse à l’équation cible est sûr. Un mauvais nénuphar coûte une vie.",
      "An isometric pyramid puzzle. Visit every tile, then balance the orange math tiles to <b>0</b>: descending hops add <b>+1</b>, ascending hops subtract <b>−1</b>. Dodge tumbling red balls and the snake that chases you.": "Un puzzle de pyramide isométrique. Visitez chaque tuile, puis ramenez les tuiles mathématiques orange à <b>0</b> : les sauts descendants ajoutent <b>+1</b>, les sauts ascendants retirent <b>−1</b>. Évitez les boules rouges qui dévalent et le serpent qui vous poursuit.",
      "Friendly cities under siege from a meteor swarm. Click to fire from the nearest silo. Chain blasts and perfect hits multiply your score.": "Des villes amies assiégées par un essaim de météores. Cliquez pour tirer depuis le silo le plus proche. Les explosions en chaîne et les tirs parfaits multiplient votre score.",
      "Drift in space and gun down asteroids stamped with arithmetic expressions. Only shoot the rocks that match the <b>target answer</b>. Wrong shots cost shield. Hyperspace if you get cornered.": "Dérivez dans l’espace et abattez les astéroïdes marqués d’expressions arithmétiques. Tirez seulement sur les rochers qui correspondent à la <b>réponse cible</b>. Les mauvais tirs coûtent du bouclier. Utilisez l’hyperespace si vous êtes coincé.",
      "Classic snake with a math hook — only eat apples that match the active rule (evens, primes, multiples, ascending order…). Wrong apple shrinks you. Walls and self bites end the run.": "Le serpent classique avec une touche mathématique — mangez seulement les pommes qui respectent la règle active (pairs, premiers, multiples, ordre croissant…). Une mauvaise pomme vous raccourcit. Les murs et vous mordre vous-même terminent la partie.",
      "Moles pop up with numbers. Whack only the ones matching the rule — evens, primes, multiples. Decoys cost you a miss. Three misses or the timer ends the run.": "Des taupes surgissent avec des nombres. Tapez seulement celles qui respectent la règle — pairs, premiers, multiples. Les leurres coûtent un raté. Trois ratés ou la fin du chrono terminent la partie.",
      "Swap adjacent tiles to make a line of 3+ that all satisfy the active rule. Cascading drops chain into combo multipliers. Limited moves per level.": "Échangez des tuiles adjacentes pour former une ligne de 3+ respectant toutes la règle active. Les chutes en cascade enchaînent des multiplicateurs de combo. Coups limités par niveau.",
      "Letters pop up from the holes. Tap only the target letter and ignore look-alikes like b, d, p, and q before three misses end the round.": "Des lettres surgissent des trous. Tapez seulement la lettre cible et ignorez les sosies comme b, d, p et q avant que trois ratés terminent la manche.",
      "A circus cargo crate of letters opens briefly, snaps shut, and falls. Type the letters back in the correct order before it lands.": "Une caisse de cirque pleine de lettres s’ouvre brièvement, se referme d’un coup et tombe. Retapez les lettres dans le bon ordre avant qu’elle touche le sol.",
      "Watch the bee buzz a trail of letters across the honeycomb, then tap them back in order on the keypad. Each letter has its own buzz; the trail grows every round. A playful memory + b/d/p/q drill.": "Regardez l’abeille tracer un chemin de lettres sur le rayon de miel, puis retapez-les dans l’ordre sur le clavier. Chaque lettre a son propre bourdonnement ; le chemin s’allonge à chaque manche. Un exercice ludique de mémoire et de b/d/p/q.",
      'Math Arcade · Hub': 'Math Arcade · Accueil',
      'Ammo': 'Munitions',
      'A handcrafted collection of browser-native math and letter arcade games. Aliens, cargo crates, tower routes, rescue trucks, memory trails, and meteor swarms — playable in your browser with no installs.': 'Une collection artisanale de jeux d’arcade de maths et de lettres, jouables dans le navigateur. Aliens, caisses de cargaison, parcours de tours, camions de secours, pistes de mémoire et essaims de météores\u00a0: rien à installer.',
      'click a card to': 'cliquez sur une carte pour',
      'everything runs in your browser': 'tout fonctionne dans votre navigateur',
      '· everything runs in your browser · zero installs · high scores save locally': '· tout fonctionne dans votre navigateur · zéro installation · les meilleurs scores sont sauvegardés localement',
      'zero installs': 'zéro installation',
      'high scores save locally': 'les meilleurs scores sont sauvegardés localement',
      'PLAY': 'JOUER',
      'PLAY ▶': 'JOUER ▶',
      "Hot-seat auction": "Enchères entre amis",
      "2-4 players": "2 à 4 joueurs",
      "Each player gets 20 stars to bid in secret on 10 places — hotels, rides, restaurants, beaches. Build the most attractive holiday resort with pairs, variety and twists of fate. Play hot-seat with friends or against the computer.": "Chaque joueur reçoit 20 étoiles pour miser en secret sur 10 lieux — hôtels, attractions, restaurants, plages. Construisez la station de vacances la plus attirante grâce aux duos, à la variété et aux aléas de la vie. À tour de rôle sur le même écran, entre amis ou contre l’ordinateur.",
      'SOLVE': 'RÉSOUS',
      'SURVIVE': 'SURVIS',
      'A handcrafted arcade by': 'Une arcade artisanale par',
      'SUPPORT ON PATREON': 'SOUTENIR SUR PATREON',
      'Export Saves': 'Exporter les sauvegardes',
      'Import Saves': 'Importer les sauvegardes',
      'View Report': 'Voir le rapport',
      'Save data exported.': 'Données de sauvegarde exportées.',
      'Save data imported. Refreshing...': 'Données importées. Actualisation...',
      'No save data found.': 'Aucune donnée de sauvegarde trouvée.',
      'Import failed: invalid save file.': 'Import impossible : fichier de sauvegarde invalide.',
      'Math Arcade · Local Report': 'Math Arcade · Rapport local',
      'Local Progress Report': 'Rapport de progression local',
      'A browser-only summary of letter recognition and memory practice data saved on this device.': 'Un résumé local des exercices de reconnaissance des lettres et de mémoire enregistrés sur cet appareil.',
      'Back to Arcade': 'Retour à l’arcade',
      'This report is local practice data, not a diagnosis. It can help spot patterns to discuss with a teacher, tutor, or clinician.': 'Ce rapport contient des données d’entraînement locales, pas un diagnostic. Il peut aider à repérer des tendances à discuter avec un enseignant, un tuteur ou un clinicien.',
      "Data stays in this browser unless you use the hub's export button.": "Les données restent dans ce navigateur sauf si vous utilisez le bouton d’export de l’accueil.",
      'Sessions': 'Sessions',
      'Latest score': 'Dernier score',
      'Reversal errors': 'Erreurs d’inversion',
      'Median RT': 'TR médian',
      'Best span': 'Meilleure longueur',
      'Order errors': 'Erreurs d’ordre',
      'Mirror confusions': 'Confusions miroir',
      'Date': 'Date',
      'Trials': 'Essais',
      'Reversals': 'Inversions',
      'Rounds': 'Manches',
      'Max span': 'Longueur max',
      'Mirror taps': 'Touches miroir',
      'Letter Tap': 'Tape-lettre',
      'Recall Crates': 'La caisse',
      'Bee Buzz Says': 'L’abeille a dit',
      'Play Letter Tap to collect target-letter accuracy, reversal errors, and reaction-time samples.': 'Jouez à Tape-lettre pour collecter la précision sur les lettres cibles, les erreurs d’inversion et les temps de réaction.',
      'Play Recall Crates to collect sequence span, order errors, and wrong-letter attempts.': 'Jouez à La caisse pour collecter la longueur de séquence, les erreurs d’ordre et les lettres incorrectes.',
      'Play Bee Buzz Says in solo mode to collect memory span and b/d/p/q mirror-confusion patterns.': 'Jouez à L’abeille a dit en solo pour collecter la mémoire de séquence et les confusions miroir b/d/p/q.',
      'Built with HTML5 canvas · static files · runs entirely in your browser · no installs · no tracking ·': 'Créé avec HTML5 canvas · fichiers statiques · fonctionne entièrement dans votre navigateur · sans installation · sans pistage ·',
      'Cargo edition': 'Édition cargaison',
      'Defend Planet Numero': 'Défendez la planète Numero',
      'Clear the clutter': 'Nettoyez le désordre',
      'Logic puzzle': 'Puzzle logique',
      'Highway hopper': 'Saut sur autoroute',
      'Meteor defense': 'Défense météore',
      'Pyramid hop': 'Saut pyramidal',
      'Target practice': 'Tir de précision',
      'Rule eater': 'Mangeur de règles',
      'Rule whacker': 'Tape-règle',
      'Swap and clear': 'Échangez et effacez',
      'Reduce enemies to 0': 'Réduisez les ennemis à 0',
      'A cargo truck bumps along a sunset road, tossing math-stickered boxes into the air. Type the answer before they hit the ground.': 'Un camion de cargaison roule sur une route au coucher du soleil et projette des caisses avec des opérations. Tapez la réponse avant qu’elles touchent le sol.',
      'A formation of math-expression aliens drifts down. Type the answer to vaporize every ship with that value before they breach the line.': 'Une formation d’aliens avec des expressions mathématiques descend. Tapez la réponse pour vaporiser tous les vaisseaux ayant cette valeur avant qu’ils franchissent la ligne.',
      'Math boxes fall in a factory. Click ones matching the active rule. Touching boxes merge — 6-operand chains arm a 5-second typed defuse.': 'Des boîtes de maths tombent dans une usine. Cliquez celles qui respectent la règle active. Les boîtes qui se touchent fusionnent : les chaînes de 6 opérandes déclenchent un désamorçage à taper en 5 secondes.',
      'Puzzly visual algebra: balances reveal hidden values for shapes. Deduce, type, and check your answers to clear each level.': 'Algèbre visuelle en puzzle : les balances révèlent les valeurs cachées des formes. Déduisez, tapez et vérifiez vos réponses pour terminer chaque niveau.',
      'Hop through traffic and rivers while eating only numbers that match the active rule. Wrong snacks cost time; clocks buy a comeback.': 'Traversez la route et la rivière en mangeant seulement les nombres qui respectent la règle active. Les mauvais choix coûtent du temps ; les horloges aident à revenir.',
      'Classic city defense: click to launch missiles and chain explosions. Protect the cities, ration silos, survive the waves.': 'Défense de ville classique : cliquez pour lancer des missiles et enchaîner les explosions. Protégez les villes, gérez les silos, survivez aux vagues.',
      'Hop an isometric pyramid, clear tiles, and adjust special math tiles to zero. Dodge red balls and a very determined snake.': 'Sautez sur une pyramide isométrique, effacez les cases et ramenez les cases mathématiques à zéro. Évitez les boules rouges et un serpent très obstiné.',
      'Drift and shoot asteroids whose expressions equal the target answer. Wrong shots cost shield; clear the rocks to level up.': 'Dérivez et tirez sur les astéroïdes dont les expressions valent la réponse cible. Les mauvais tirs coûtent du bouclier ; nettoyez les rochers pour passer de niveau.',
      'Eat only apples matching the active rule while growing longer. Wrong apples shrink you; walls and self-crashes end the run.': 'Mangez seulement les pommes qui respectent la règle active en grandissant. Les mauvaises pommes vous raccourcissent ; murs et collisions terminent la partie.',
      'Moles pop up with numbers. Whack only the ones matching the rule before correct moles escape or the timer runs out.': 'Des taupes apparaissent avec des nombres. Tapez seulement celles qui respectent la règle avant qu’elles s’échappent ou que le temps soit écoulé.',
      'Swap adjacent tiles to clear rows or columns whose values all match the active rule. Use hints carefully: they cost moves.': 'Échangez des tuiles adjacentes pour effacer des lignes ou colonnes dont toutes les valeurs respectent la règle active. Utilisez les indices avec prudence : ils coûtent des coups.',
      'Enemies walk a winding path carrying numbers. Place <b>operator towers</b> (−1, −3, ÷2…) next to the path to reduce them to <b>0</b> before they reach your base. Anything non-zero costs HP.': 'Des ennemis suivent un chemin sinueux avec des nombres. Placez des <b>tours opérateurs</b> (−1, −3, ÷2…) près du chemin pour les réduire à <b>0</b> avant votre base. Toute valeur non nulle coûte des PV.',
      'Cargo\'s bouncing off the truck. Type the answer that matches a flying box and hit <b>Enter</b> to pop everything with that value. Don\'t let a box hit the ground.': 'La cargaison rebondit hors du camion. Tapez la réponse qui correspond à une caisse volante puis appuyez sur <b>Entrée</b> pour éclater tout ce qui a cette valeur. Ne laissez aucune caisse toucher le sol.',
      'A formation of math aliens drifts down. Type the answer that matches a ship and hit <b>Enter</b> to vaporize every ship with that value. Watch for the UFO mothership — it\'s worth 500 points but only flies by briefly.': 'Une formation d’aliens mathématiques descend. Tapez la réponse qui correspond à un vaisseau puis appuyez sur <b>Entrée</b> pour vaporiser tous les vaisseaux ayant cette valeur. Surveillez le vaisseau-mère OVNI : il vaut 500 points mais ne passe que brièvement.',
      'Math boxes fall from above. <b>Click</b> any box whose evaluation matches the active <b>RULE</b> banner. Boxes that touch <b>merge</b> into longer chains — a 6-operand chain <b>arms</b> a 10-second bomb and freezes the other boxes during the countdown. <b>Type</b> its answer to defuse for +200 (or detonate for a penalty). Score starts at 200; reach 0 to lose.': 'Des boîtes mathématiques tombent d’en haut. <b>Cliquez</b> toute boîte dont le résultat correspond à la <b>RÈGLE</b> active. Les boîtes qui se touchent <b>fusionnent</b> en chaînes plus longues : une chaîne de 6 opérandes <b>arme</b> une bombe de 10 secondes et fige les autres boîtes. <b>Tapez</b> sa réponse pour désamorcer et gagner +200, sinon elle explose avec une pénalité. Le score commence à 200 ; à 0, vous perdez.',
      'Each clue is a balance: the shapes on the left side weigh the same as the number on the right. Each level now generates fresh values and totals. Select a shape, type its value, and hit <b>CHECK</b> when every box is filled.': 'Chaque indice est une balance : les formes à gauche pèsent autant que le nombre à droite. Chaque niveau génère de nouvelles valeurs et de nouveaux totaux. Sélectionnez une forme, tapez sa valeur, puis cliquez <b>VÉRIFIER</b> quand toutes les cases sont remplies.',
      'Use <b>arrow keys</b> or <b>WASD</b> to hop. Each round picks a rule (even, odd, multiples, primes…). Snack the numbers that match — wrong number costs <b>2 seconds</b>. Grab glowing gold <b>clocks</b> for bonus time. Fill the belly, then leap to the lily pad to win the round.': 'Utilisez les <b>flèches</b> ou <b>WASD</b> pour sauter. Chaque manche choisit une règle (pairs, impairs, multiples, nombres premiers…). Mangez les nombres valides ; un mauvais nombre coûte <b>2 secondes</b>. Attrapez les <b>horloges</b> dorées pour gagner du temps. Remplissez le ventre, puis sautez sur le nénuphar pour gagner la manche.',
      'Click anywhere to launch a player missile from the nearest silo. It arcs up, lands at your click, and explodes — destroying any enemy missile or MIRV caught in the blast. Each silo holds 10 missiles; reload between waves. Lose all 6 cities and it\'s game over.': 'Cliquez n’importe où pour lancer un missile depuis le silo le plus proche. Il monte en arc, atterrit là où vous avez cliqué et explose, détruisant tout missile ennemi ou MIRV dans le souffle. Chaque silo contient 10 missiles ; rechargez entre les vagues. Perdez les 6 villes et la partie est terminée.',
      'Hop the pyramid with <b>arrow keys</b> or <b>WASD</b>. Visit every tile to clear it Q*bert-style. A few interior tiles are <b style="color:#ff8a3d">math tiles</b> with a value — descending hops (<b style="color:#5cd97a">SE/SW</b>) add <b>+1</b>, ascending hops (<b style="color:#ff5c7c">NE/NW</b>) subtract <b>−1</b>. Bring every math tile to <b>0</b>. Dodge the <b style="color:#e2434b">red balls</b> tumbling down from the apex, and watch for the <b style="color:#a45cd9">snake</b> that hatches at the top and chases you.': 'Sautez sur la pyramide avec les <b>flèches</b> ou <b>WASD</b>. Visitez chaque tuile pour l’effacer façon Q*bert. Certaines tuiles intérieures sont des <b style="color:#ff8a3d">tuiles mathématiques</b> avec une valeur : les sauts descendants (<b style="color:#5cd97a">SE/SW</b>) ajoutent <b>+1</b>, les sauts ascendants (<b style="color:#ff5c7c">NE/NW</b>) retirent <b>−1</b>. Amenez chaque tuile mathématique à <b>0</b>. Évitez les <b style="color:#e2434b">boules rouges</b> qui tombent du sommet et surveillez le <b style="color:#a45cd9">serpent</b> qui éclot en haut et vous poursuit.',
      'Drift through space and gun down asteroids stamped with arithmetic expressions. The HUD shows a <b style="color:#ffd24d">target answer</b>. Shoot only the rocks whose expression evaluates to that number. Each correct hit rolls a new target. Wrong shots cost <b style="color:#5cd97a">shield</b> — lose all shield and you lose a <b style="color:#ff5c7c">life</b>. Survive long enough to clear the level.': 'Dérivez dans l’espace et abattez les astéroïdes marqués d’expressions arithmétiques. Le HUD affiche une <b style="color:#ffd24d">réponse cible</b>. Tirez seulement sur les rochers dont l’expression vaut ce nombre. Chaque bon tir choisit une nouvelle cible. Les mauvais tirs coûtent du <b style="color:#5cd97a">bouclier</b> ; sans bouclier, vous perdez une <b style="color:#ff5c7c">vie</b>. Survivez assez longtemps pour finir le niveau.',
      'Move with <b>arrow keys</b> or <b>WASD</b>. Apples scatter the board, each with a number. Eat only the ones matching the <b style="color:#5cd97a">active rule</b> (evens, primes, in-order, etc.) to grow and score. A <b style="color:#ff5c7c">wrong apple</b> shrinks you by one segment. Crashing into the wall or yourself ends the run.': 'Déplacez-vous avec les <b>flèches</b> ou <b>WASD</b>. Des pommes numérotées sont dispersées sur le plateau. Mangez seulement celles qui respectent la <b style="color:#5cd97a">règle active</b> (pairs, premiers, dans l’ordre, etc.) pour grandir et marquer. Une <b style="color:#ff5c7c">mauvaise pomme</b> vous raccourcit d’un segment. Toucher un mur ou votre corps termine la partie.',
      'Moles pop up from holes with numbers stuck to their fur. <b>Click only the ones matching the active rule</b> (evens, primes, multiples…). Wrong-mole bonks cost a <b style="color:#ff5c7c">miss</b>. Moles duck back after a couple of seconds — letting too many <b style="color:#ff5c7c">correct</b> ones escape is a miss too. Use up all 3 misses or the timer hits zero and you\'re out.': 'Des taupes sortent des trous avec des nombres sur leur fourrure. <b>Cliquez seulement celles qui respectent la règle active</b> (pairs, premiers, multiples…). Frapper une mauvaise taupe coûte un <b style="color:#ff5c7c">raté</b>. Les taupes replongent après quelques secondes : laisser trop de <b style="color:#ff5c7c">bonnes</b> taupes s’échapper compte aussi comme raté. Épuisez les 3 ratés ou laissez le temps tomber à zéro, et c’est fini.',
      'Click a tile, then click an adjacent tile to <b>swap them</b>. A line of <b>3+ tiles in a row or column</b> whose values <b>all match the active rule</b> clears and scores. <b>Right-click</b> a cell to toggle a cue mark for <b style="color:#ff5c7c">-25 points</b>. The <b>hint</b> button shows one playable swap and costs <b style="color:#5cd9ff">1 move</b>.': 'Cliquez une tuile, puis une tuile adjacente pour les <b>échanger</b>. Une ligne de <b>3 tuiles ou plus</b> en rangée ou colonne dont les valeurs <b>respectent toutes la règle active</b> disparaît et rapporte des points. <b>Clic droit</b> sur une case pour poser un repère contre <b style="color:#ff5c7c">-25 points</b>. Le bouton <b>indice</b> montre un échange possible et coûte <b style="color:#5cd9ff">1 coup</b>.',
      '<b>Drag</b> a tile toward a neighbor to slice it over and swap, or <b>tap</b> a tile and then tap an adjacent one. A line of <b>3+ tiles in a row or column</b> whose values <b>all match the active rule</b> clears and scores. <b>Right-click</b> a cell to toggle a cue mark for <b style="color:#ff5c7c">-25 points</b>. The <b>hint</b> button shows one playable swap and costs <b style="color:#5cd9ff">1 move</b>.': '<b>Faites glisser</b> une tuile vers une voisine pour l’échanger, ou <b>touchez</b> une tuile puis une tuile adjacente. Une ligne de <b>3 tuiles ou plus</b> en rangée ou colonne dont les valeurs <b>respectent toutes la règle active</b> disparaît et rapporte des points. <b>Clic droit</b> sur une case pour poser un repère contre <b style="color:#ff5c7c">-25 points</b>. Le bouton <b>indice</b> montre un échange possible et coûte <b style="color:#5cd9ff">1 coup</b>.',
      'Bubbles enter from the left carrying a number and travel through <b>three sequential redirect gates</b>. At each gate click <b>TOP / MID / BOT</b> to switch the route (keys: <b>Q W E</b> for gate&nbsp;1, <b>A S D</b> for gate&nbsp;2, <b>Z X C</b> for gate&nbsp;3). MID is short, TOP/BOT are long detours that expose bubbles to more towers. Place <b>operator towers</b> near the path — each tower fires <b>once per path cell it covers</b>: a straight stretch&nbsp;=&nbsp;<b>1</b> hit, an inside corner&nbsp;=&nbsp;<b>2</b>, an inside U-turn&nbsp;=&nbsp;<b>3</b>. The hover preview shows the exact ×N for the active route. Reduce every bubble to <b>0</b> before it reaches the base. Survive <b>5 waves</b> to level up.': 'Des bulles entrent par la gauche avec un nombre et traversent <b>trois portes de redirection successives</b>. À chaque porte, cliquez <b>HAUT / MILIEU / BAS</b> pour changer la route (touches : <b>Q W E</b> pour la porte&nbsp;1, <b>A S D</b> pour la porte&nbsp;2, <b>Z X C</b> pour la porte&nbsp;3). MILIEU est court ; HAUT/BAS sont de longs détours qui exposent les bulles à plus de tours. Placez des <b>tours opérateurs</b> près du chemin : chaque tour tire <b>une fois par case de chemin couverte</b>. Segment droit&nbsp;=&nbsp;<b>1</b> coup, coin intérieur&nbsp;=&nbsp;<b>2</b>, demi-tour intérieur&nbsp;=&nbsp;<b>3</b>. L’aperçu au survol affiche le ×N exact de la route active. Réduisez chaque bulle à <b>0</b> avant la base. Survivez à <b>5 vagues</b> pour passer de niveau.',
      'type': 'taper',
      'arcade': 'arcade',
      'click': 'clic',
      'puzzle': 'puzzle',
      'logic': 'logique',
      'dodge': 'éviter',
      'timing': 'timing',
      'aim': 'viser',
      'defense': 'défense',
      'maze': 'labyrinthe',
      'jump': 'saut',
      'shoot': 'tir',
      'snake': 'serpent',
      'rules': 'règles',
      'whack': 'taper',
      'swap': 'échanger',
      'match': 'associer',
      'strategy': 'stratégie',
      'reflex': 'réflexes',
      'place': 'placer',
      'mobile ok': 'compatible mobile',
      'pc only': 'PC uniquement',
      'Score': 'Score',
      'Level': 'Niveau',
      'Targets': 'Cibles',
      'Incoming': 'En approche',
      'Wave': 'Vague',
      'Round': 'Manche',
      'Lives': 'Vies',
      'Time': 'Temps',
      'Misses': 'Ratés',
      'Shield': 'Bouclier',
      'Length': 'Longueur',
      'Speed': 'Vitesse',
      'Detonations': 'Détonations',
      'Moves': 'Coups',
      'Gold': 'Or',
      'Base HP': 'PV base',
      'Bonus': 'Bonus',
      'Solved': 'Résolus',
      'of': 'sur',
      'Rule': 'Règle',
      'Target Answer': 'Réponse cible',
      'Match a line of': 'Alignez',
      'Whack only': 'Tapez seulement',
      'SPD Bonus': 'Bonus vitesse',
      'START': 'DÉMARRER',
      'LAUNCH': 'LANCER',
      'SLITHER': 'RAMPEZ',
      'START WHACKING': 'COMMENCER À TAPER',
      'DEFEND': 'DÉFENDRE',
      'START WAVE': 'LANCER LA VAGUE',
      'RESET': 'RÉINITIALISER',
      'NEW PUZZLE': 'NOUVEAU PUZZLE',
      'CHECK ↵': 'VÉRIFIER ↵',
      'Tweaks': 'Réglages',
      'Hint (H)': 'Indice (H)',
      'Hint (-1 move)': 'Indice (-1 coup)',
      'Open tweaks panel': 'Ouvrir les réglages',
      'EASY': 'FACILE',
      'NORMAL': 'NORMAL',
      'HARD': 'DIFFICILE',
      'MED': 'MOYEN',
      'INFERNO': 'INFERNO',
      'ROTATE': 'TOURNER',
      'MOUSE': 'SOURIS',
      'SOLID': 'SOLIDE',
      'WRAP': 'BOUCLE',
      'ON': 'ON',
      'OFF': 'OFF',
      'TWILIGHT': 'CRÉPUSCULE',
      'DAWN': 'AUBE',
      'STORM': 'ORAGE',
      'Difficulty': 'Difficulté',
      'Falling speed': 'Vitesse de chute',
      'Spawn rate': 'Fréquence',
      'Allow negative numbers': 'Autoriser les nombres négatifs',
      'Enemy speed': 'Vitesse ennemie',
      'Bomb timer': 'Minuteur bombe',
      'Hard mode (no chain bonus warning)': 'Mode difficile (sans avertissement de chaîne)',
      'Ship speed': 'Vitesse du vaisseau',
      'Control mode': 'Mode de contrôle',
      'Target timer': 'Minuteur cible',
      'Operations': 'Opérations',
      'River speed': 'Vitesse rivière',
      'Spawn speed': 'Vitesse apparition',
      'Blast radius': 'Rayon explosion',
      'Min line length': 'Longueur minimale',
      'click moles that match the rule — leave the rest alone': 'tapez les taupes qui respectent la règle — laissez les autres',
      'route each bubble through the path that drains it to zero': 'dirigez chaque bulle par le chemin qui la ramène à zéro',
      'cargo edition': 'édition cargaison',
      'clear-the-clutter math arcade': 'arcade de maths pour nettoyer le bazar',
      'slither · eat what the rule says · grow long': 'rampez · mangez selon la règle · grandissez',
      'eat 10 numbers that match the rule — before time runs out': 'mangez 10 nombres qui respectent la règle avant la fin du temps',
      'defend Planet Numero from operation-ships': 'défendez la planète Numero des vaisseaux-opérations',
      'shoot only the rocks that match the target answer': 'tirez seulement sur les rochers qui valent la réponse cible',
      'hop the pyramid · balance the puzzle tiles to zero': 'sautez sur la pyramide · ramenez les tuiles à zéro',
      'protect the friendly cities from the meteor swarm': 'protégez les villes amies de l’essaim de météores',
      'visual algebra puzzles · deduce each shape\'s value': 'puzzles d’algèbre visuelle · déduisez la valeur de chaque forme',
      'swap adjacent tiles · clear lines that match the rule': 'échangez des tuiles adjacentes · effacez les lignes valides',
      'type answer': 'taper la réponse',
      'negative sign': 'signe négatif',
      'delete': 'effacer',
      'submit': 'valider',
      'fire': 'tirer',
      'pause': 'pause',
      'thrust forward': 'pousser',
      'rotate ship': 'tourner le vaisseau',
      'fire bullet': 'tirer',
      'hyperspace jump': 'saut hyperspatial',
      'hop frog': 'faire sauter la grenouille',
      'move snake': 'déplacer le serpent',
      'alt controls': 'contrôles alternatifs',
      'destroy a matching box': 'détruire une boîte valide',
      'type defuse / mothership answer': 'taper désamorçage / réponse vaisseau-mère',
      'submit answer': 'valider la réponse',
      'delete digit': 'effacer un chiffre',
      'launch missile at cursor': 'lancer un missile au curseur',
      'fire from left / center / right silo': 'tirer depuis le silo gauche / centre / droit',
      'select an answer box': 'sélectionner une réponse',
      'cycle answer boxes': 'parcourir les réponses',
      'type value': 'taper la valeur',
      'check answers': 'vérifier les réponses',
      'hint': 'indice',
      'new puzzle': 'nouveau puzzle',
      'reset level': 'réinitialiser le niveau',
      'PAUSED': 'PAUSE',
      'GAME OVER': 'PARTIE TERMINÉE',
      'Level Clear!': 'Niveau réussi !',
      'Wave Clear!': 'Vague réussie !',
      'Correct!': 'Correct !',
      'Wrong!': 'Faux !',
      'Paratroopers': 'Les parachutistes',
      'TROOPERS': 'CHUTISTES',
      'Visual differentiation': 'Différenciation visuelle',
      'Defend your turret against falling paratroopers and helicopters. Shoot down only the target letters (<b>p</b> vs <b>q</b>, <b>b</b> vs <b>d</b>) while letting the friendly ones escape in the rescue truck!': 'Défendez votre tourelle contre les parachutistes et les hélicoptères. Abattez uniquement les lettres cibles (<b>p</b> ou <b>q</b>, <b>b</b> ou <b>d</b>) et laissez les amies s’échapper dans le camion de secours\u00a0!',
      'visual action training · distinguish letter reversals': 'entraînement visuel d\'action · distinguer les inversions de lettres',
      'Aim and fire your base turret! Helicopters fly across the sky, dropping paratroopers. At each level, you must shoot down <b>only the target letters</b> while letting the friendly ones land safely so they can run into the <b>Rescue Truck</b>!': 'Visez et tirez avec votre tourelle ! Des hélicoptères traversent le ciel, lâchant des parachutistes. À chaque niveau, abattez <b>uniquement les lettres cibles</b> et laissez les amies atterrir pour courir vers le <b>camion de sauvetage</b> !',
      '⚠️ <b>SABOTAGE STACKING:</b> Landing 4 bad paratroopers on either side of the turret will blow you up!': '⚠️ <b>PILE DE SABOTAGE :</b> Si 4 parachutistes ennemis atterrissent de chaque côté de la tourelle, vous explosez !',
      'mission briefing': 'briefing de mission',
      'LEVEL': 'NIVEAU',
      'COMMENCE': 'COMMENCER',
      'BASE DESTROYED': 'BASE DÉTRUITE',
      'Defenders overrun!': 'Défenseurs débordés !',
      'DEFEND AGAIN': 'DÉFENDRE À NOUVEAU',
      'READY': 'PRÊT',
      'RESCUE': 'SAUVETAGE',
      'paratroopers-briefing-help': 'Abattez les mauvaises cibles pour défendre votre base et marquer des points ! Évitez les bonnes : elles doivent atterrir puis rejoindre le <b>camion de sauvetage</b> pour vous donner un bonus.',
      'Zap bad targets to defend your base and score points! Avoid shooting good ones — they must land safely and escape in the <b>Rescue Truck</b> to reward you bonus points.': 'Abattez les mauvaises cibles pour défendre votre base et marquer des points ! Évitez les bonnes : elles doivent atterrir puis rejoindre le <b>camion de sauvetage</b> pour vous donner un bonus.',
      'Zap bad targets to defend your base and score points! Avoid shooting good ones — they must land safely and escape in the **Rescue Truck** to reward you bonus points.': 'Abattez les mauvaises cibles pour défendre votre base et marquer des points ! Évitez les bonnes : elles doivent atterrir puis rejoindre le <b>camion de sauvetage</b> pour vous donner un bonus.',
      'Shoot ONLY "p" paratroopers! Save "q" & ALL helicopters.': 'Tirez SEULEMENT sur les parachutistes "p" ! Sauvez "q" et TOUS les hélicoptères.',
      'Shoot ONLY "q" paratroopers! Save "p" & ALL helicopters.': 'Tirez SEULEMENT sur les parachutistes "q" ! Sauvez "p" et TOUS les hélicoptères.',
      'Shoot ONLY "b" helicopters! Save "d" & ALL paratroopers.': 'Tirez SEULEMENT sur les hélicoptères "b" ! Sauvez "d" et TOUS les parachutistes.',
      'Shoot ONLY "d" helicopters! Save "b" & ALL paratroopers.': 'Tirez SEULEMENT sur les hélicoptères "d" ! Sauvez "b" et TOUS les parachutistes.',
      'Shoot "p" paratroopers & "b" helicopters! Save "q" & "d".': 'Tirez sur les parachutistes "p" et hélicoptères "b" ! Sauvez "q" et "d".',
      'Shoot "q" paratroopers & "d" helicopters! Save "p" & "b".': 'Tirez sur les parachutistes "q" et hélicoptères "d" ! Sauvez "p" et "b".',
      'Shoot "p" paratroopers · save "q" + helicopters': 'Tirez "p" · sauvez "q" + hélicos',
      'Shoot "q" paratroopers · save "p" + helicopters': 'Tirez "q" · sauvez "p" + hélicos',
      'Shoot "b" helicopters · save "d" + paratroopers': 'Tirez hélico "b" · sauvez "d" + parachutistes',
      'Shoot "d" helicopters · save "b" + paratroopers': 'Tirez hélico "d" · sauvez "b" + parachutistes',
      'Shoot paratrooper "p" + helicopter "b"': 'Tirez parachutiste "p" + hélico "b"',
      'Shoot paratrooper "q" + helicopter "d"': 'Tirez parachutiste "q" + hélico "d"',
      'SHOOT p': 'TIRER p',
      'SHOOT q': 'TIRER q',
      'SHOOT HELI b': 'TIRER HÉLI b',
      'SHOOT HELI d': 'TIRER HÉLI d',
      'SHOOT p & b': 'TIRER p & b',
      'SHOOT q & d': 'TIRER q & d',
      '⚡ Shoot ONLY "p" paratroopers! Save "q" & ALL helicopters. ⚡': '⚡ TIREZ SEULEMENT SUR LES PARACHUTISTES "p" ! SAUVEZ "q" ET TOUS LES HÉLICOPTÈRES. ⚡',
      '⚡ Shoot ONLY "q" paratroopers! Save "p" & ALL helicopters. ⚡': '⚡ TIREZ SEULEMENT SUR LES PARACHUTISTES "q" ! SAUVEZ "p" ET TOUS LES HÉLICOPTÈRES. ⚡',
      '⚡ Shoot ONLY "b" helicopters! Save "d" & ALL paratroopers. ⚡': '⚡ TIREZ SEULEMENT SUR LES HÉLICOPTÈRES "b" ! SAUVEZ "d" ET TOUS LES PARACHUTISTES. ⚡',
      '⚡ Shoot ONLY "d" helicopters! Save "b" & ALL paratroopers. ⚡': '⚡ TIREZ SEULEMENT SUR LES HÉLICOPTÈRES "d" ! SAUVEZ "b" ET TOUS LES PARACHUTISTES. ⚡',
      '⚡ Shoot "p" paratroopers & "b" helicopters! Save "q" & "d". ⚡': '⚡ TIREZ SUR LES PARACHUTISTES "p" ET HÉLICOPTÈRES "b" ! SAUVEZ "q" ET "d". ⚡',
      '⚡ Shoot "q" paratroopers & "d" helicopters! Save "p" & "b". ⚡': '⚡ TIREZ SUR LES PARACHUTISTES "q" ET HÉLICOPTÈRES "d" ! SAUVEZ "p" ET "b". ⚡',
      'Turret sabotaged! Landed paratroopers blew up the base!': 'Tourelle sabotée ! Les parachutistes ont fait exploser la base !',
      'Shot down friendly rescue fleet!': 'Flotte de sauvetage amie abattue !',
      'Shot down friendly paratroopers!': 'Parachutistes alliés abattus !',
      'BOOM +50!': 'BOOM +50 !',
      'RESCUE DAMAGE! −1♥ −30': 'DÉGÂTS SAUVETAGE ! −1♥ −30',
      'HIT +10': 'TOUCHÉ +10',
      'FRIENDLY FIRE! −1♥ −15': 'TIR AMI ! −1♥ −15',
      'RESCUE +20!': 'SAUVÉ +20 !',
      'POP!': 'POP !',
      'CRASH!': 'CRASH !',
      'SPLAT +10': 'SPLAT +10',
      'squashed!': 'ÉCRASÉE\u00a0!', 'swept off!': 'EMPORTÉE\u00a0!', 'SPLASH!': 'PLOUF\u00a0!', "TIME'S UP!": 'TEMPS ÉCOULÉ\u00a0!',
      'FRIENDLY DOWN! −1♥ −15': 'ALLIÉ ABATTU ! −1♥ −15',
      'CLANG!': 'CLANG !',
      'CRUSH!': 'ÉCRASÉ !',
      'LEVEL CLEAR': 'NIVEAU RÉUSSI',
      'LEVEL CLEAR!': 'NIVEAU RÉUSSI !',
      'Next briefing incoming': 'Prochaine mission',
      // Balance Scale — redesigned chrome
      "Light": "Lumière",
      "NIGHT": "NUIT",
      "Jump to level": "Aller au niveau",
      "Show balance verdict": "Afficher le verdict d'équilibre",
      "Auto-advance after solve": "Avancer automatiquement après résolution",
      "visual algebra — deduce what each fruit is worth": "algèbre visuelle — déduisez la valeur de chaque fruit",
      "1 · WEIGH": "1 · PESEZ",
      "2 · DEDUCE": "2 · DÉDUISEZ",
      "3 · SOLVE": "3 · RÉSOLVEZ",
      "Every scale balances: the fruit equal the number.": "Chaque balance s'équilibre : les fruits égalent le nombre.",
      "Reason across clues to pin down each single fruit.": "Raisonnez à travers les indices pour cerner chaque fruit.",
      "Fill in every value, then hit Check.": "Remplissez chaque valeur, puis appuyez sur Vérifier.",
      "Values reshuffle each level, so it's deduction — not memory. Stuck? Tap <b>💡 Hint</b> for a nudge, or <b>New Puzzle</b> for fresh numbers.": "Les valeurs changent à chaque niveau : c'est de la déduction, pas de la mémoire. Bloqué ? Touchez <b>💡 Indice</b> pour un coup de pouce, ou <b>Nouveau puzzle</b> pour de nouveaux nombres.",
      "Keys — <kbd>click</kbd> pick a box · <kbd>Tab</kbd> next · <kbd>0–9</kbd> type · <kbd>↵</kbd> check · <kbd>H</kbd> hint · <kbd>N</kbd> new · <kbd>R</kbd> reset": "Touches — <kbd>clic</kbd> choisir une case · <kbd>Tab</kbd> suivante · <kbd>0–9</kbd> saisir · <kbd>↵</kbd> vérifier · <kbd>H</kbd> indice · <kbd>N</kbd> nouveau · <kbd>R</kbd> réinitialiser",
      // Numberfall — redesigned chrome
      "Open settings panel": "Ouvrir le panneau des réglages",
      "ANSWER": "RÉPONSE",
      "Time of day": "Moment de la journée",
      "Truck color": "Couleur du camion",
      "Scroll speed": "Vitesse de défilement",
      "Gravity": "Gravité",
      "Launch power": "Puissance de lancement",
      "Allow negative answers": "Autoriser les réponses négatives",
      "cargo edition · mental-math reflexes": "édition cargo · réflexes de calcul mental",
      "1 · WATCH": "1 · OBSERVEZ",
      "2 · SOLVE": "2 · RÉSOLVEZ",
      "3 · POP": "3 · ÉCLATEZ",
      "Boxes launch off the truck, each stamped with a sum.": "Des caisses sont lancées du camion, chacune marquée d'un calcul.",
      "Type the answer into the keypad display.": "Saisissez la réponse sur l'afficheur du clavier.",
      "Enter clears every box with that value. Combo for bonus!": "Entrée efface toutes les caisses de cette valeur. Enchaînez pour un bonus !",
      "type a number · <kbd>↵</kbd> submit · <kbd>P</kbd> pause": "saisissez un nombre · <kbd>↵</kbd> valider · <kbd>P</kbd> pause",
      "Type the answer that matches a flying box, then press <b>Enter</b>!": "Saisissez la réponse qui correspond à une caisse volante, puis appuyez sur <b>Entrée</b> !",
      "Don't let a box hit the ground — each landing costs a <b>life</b>. The truck speeds up as you climb levels. Adjust pace, gravity &amp; difficulty in <b>⚙ Settings</b>.": "Ne laissez pas une caisse toucher le sol — chaque atterrissage coûte une <b>vie</b>. Le camion accélère à mesure que vous montez en niveau. Réglez le rythme, la gravité &amp; la difficulté dans <b>⚙ Réglages</b>.",
      "Keys — <kbd>0–9</kbd> type · <kbd>−</kbd> negative · <kbd>⌫</kbd> delete · <kbd>↵</kbd> submit · <kbd>P</kbd> pause": "Touches — <kbd>0–9</kbd> saisir · <kbd>−</kbd> négatif · <kbd>⌫</kbd> effacer · <kbd>↵</kbd> valider · <kbd>P</kbd> pause",
      // Math*bert — redesigned chrome
      "Visit every tile · balance the math tiles": "Visitez chaque tuile · équilibrez les tuiles mathématiques",
      "Clear the pyramid": "Terminez la pyramide",
      "Target hints": "Indices de cible",
      "hop the pyramid · balance every math tile to zero": "sautez sur la pyramide · ramenez chaque tuile mathématique à zéro",
      "1 · HOP": "1 · SAUTEZ",
      "2 · BALANCE": "2 · ÉQUILIBREZ",
      "3 · DODGE": "3 · ESQUIVEZ",
      "Land on every tile, Q*bert-style, to light it up.": "Atterrissez sur chaque tuile, façon Q*bert, pour l'allumer.",
      "Orange tiles hold a value. Hop up −1, down +1 → reach 0.": "Les tuiles orange ont une valeur. Sautez en haut −1, en bas +1 → atteignez 0.",
      "Red balls tumble down; a snake hatches up top and chases.": "Des boules rouges dévalent ; un serpent éclôt en haut et vous poursuit.",
      "Clear every tile <b>and</b> zero every math tile to finish the level. Knock a value past zero and it goes <b style=\"color:#ff5c7c\">unbalanced</b> — hop the other way to fix it.": "Terminez chaque tuile <b>et</b> ramenez chaque tuile mathématique à zéro pour finir le niveau. Faites passer une valeur sous zéro et elle devient <b style=\"color:#ff5c7c\">déséquilibrée</b> — sautez dans l'autre sens pour corriger.",
      "Keys — <kbd>↑</kbd> NE · <kbd>←</kbd> NW · <kbd>→</kbd> SE · <kbd>↓</kbd> SW &nbsp;(or <kbd>WASD</kbd>) · <kbd>P</kbd> pause": "Touches — <kbd>↑</kbd> NE · <kbd>←</kbd> NO · <kbd>→</kbd> SE · <kbd>↓</kbd> SO &nbsp;(ou <kbd>WASD</kbd>) · <kbd>P</kbd> pause",
      // Math Frogger — redesigned chrome
      "Time Left": "Temps restant",
      "Eat the rule · fill the belly": "Mangez selon la règle · remplissez le ventre",
      "Traffic speed": "Vitesse du trafic",
      "snack the numbers that fit the rule — beat the clock": "grignotez les nombres qui suivent la règle — battez le chrono",
      "EAT EVEN": "MANGE PAIRS",
      "1 · READ": "1 · LISEZ",
      "2 · HOP": "2 · SAUTEZ",
      "3 · LEAP": "3 · BONDISSEZ",
      "Each round sets a rule: even, odd, multiples, primes.": "Chaque manche fixe une règle : pairs, impairs, multiples, premiers.",
      "Cross road & river to eat matches. Wrong = −2s.": "Traversez route & rivière pour manger les bons nombres. Erreur = −2s.",
      "Fill the belly, then jump to the lily pad to win.": "Remplissez le ventre, puis sautez sur le nénuphar pour gagner.",
      "Grab glowing gold <b>clocks</b> for bonus seconds, and stay sharp — the rule <b>swaps mid-round</b>. Cars squash, water drowns. Tune pace &amp; difficulty in <b>⚙ Settings</b>.": "Attrapez les <b>horloges</b> dorées qui brillent pour des secondes bonus, et restez vif — la règle <b>change en pleine manche</b>. Les voitures écrasent, l'eau noie. Réglez le rythme &amp; la difficulté dans <b>⚙ Réglages</b>.",
      "Keys — <kbd>↑↓←→</kbd> or <kbd>WASD</kbd> hop · <kbd>P</kbd> pause": "Touches — <kbd>↑↓←→</kbd> ou <kbd>WASD</kbd> sauter · <kbd>P</kbd> pause",
      // Math Match-3 — redesigned chrome
      "Hint (−1 move)": "Indice (−1 coup)",
      "Backdrop": "Décor",
      "VIOLET": "VIOLET",
      "OCEAN": "OCÉAN",
      "EMBER": "BRAISE",
      "swap tiles · clear lines that fit the rule": "échangez des tuiles · éliminez les lignes qui suivent la règle",
      "1 · SWAP": "1 · ÉCHANGEZ",
      "2 · MATCH": "2 · ALIGNEZ",
      "3 · CLEAR": "3 · ÉLIMINEZ",
      "Drag a tile onto a neighbor — or tap two in a row.": "Glissez une tuile sur une voisine — ou touchez-en deux à la suite.",
      "Line up 3+ whose values all fit the rule (e.g. all even).": "Alignez-en 3+ dont les valeurs suivent toutes la règle (p. ex. tous pairs).",
      "The line pops & cascades. Hit the target score.": "La ligne éclate & déclenche des cascades. Atteignez le score cible.",
      "Beat the <b>target</b> before <b>moves</b> run out to level up — each level brings a new rule. The <b>?</b> button reveals one playable swap for <b style=\"color:#5cd9ff\">1 move</b>. Right-click a tile to leave a cue mark (<b style=\"color:#ff5c7c\">−25</b>).": "Battez la <b>cible</b> avant d'épuiser les <b>coups</b> pour passer au niveau suivant — chaque niveau apporte une nouvelle règle. Le bouton <b>?</b> révèle un échange jouable pour <b style=\"color:#5cd9ff\">1 coup</b>. Clic droit sur une tuile pour laisser un repère (<b style=\"color:#ff5c7c\">−25</b>).",
      "Drag or tap to swap · <kbd>H</kbd> hint · <kbd>P</kbd> pause": "Glissez ou touchez pour échanger · <kbd>H</kbd> indice · <kbd>P</kbd> pause",
      // Math*bert — dynamic bottom-eq labels
      "Math": "Maths",
      "Tiles": "Tuiles",
      // Math Invaders — redesigned chrome
      "Deep space": "Espace profond",
      "VOID": "VIDE",
      "NEBULA": "NÉBULEUSE",
      "AURORA": "AURORE",
      "Formation speed": "Vitesse de formation",
      "UFO frequency": "Fréquence d'OVNI",
      "Background motion": "Mouvement du fond",
      "Anti-spam speed penalty": "Pénalité de vitesse anti-spam",
      "defend Planet Numero from the operation-ships": "défendez la planète Numéro contre les vaisseaux-opérations",
      "3 · FIRE": "3 · TIREZ",
      "A formation of math ships drifts down toward you.": "Une formation de vaisseaux mathématiques descend vers vous.",
      "Type the answer to a ship on the keypad.": "Saisissez la réponse d'un vaisseau sur le clavier.",
      "Enter vaporizes every ship sharing that value.": "Entrée vaporise tous les vaisseaux ayant cette valeur.",
      "type a number · <kbd>↵</kbd> fire · <kbd>P</kbd> pause": "saisissez un nombre · <kbd>↵</kbd> tirer · <kbd>P</kbd> pause",
      "Type an answer · press <b>Enter</b> to vaporize matching ships!": "Saisissez une réponse · appuyez sur <b>Entrée</b> pour vaporiser les vaisseaux correspondants !",
      "Clear the formation before it lands. Watch for the <b>UFO mothership</b> — worth <b>500 points</b>, but it only streaks by for a moment. Operations &amp; speed ramp up in <b>⚙ Settings</b>.": "Éliminez la formation avant qu'elle n'atterrisse. Guettez le <b>vaisseau-mère OVNI</b> — qui vaut <b>500 points</b>, mais il ne file qu'un instant. Les opérations &amp; la vitesse augmentent dans <b>⚙ Réglages</b>.",
      "Keys — <kbd>0–9</kbd> type · <kbd>−</kbd> negative · <kbd>⌫</kbd> delete · <kbd>↵</kbd> fire · <kbd>P</kbd> pause": "Touches — <kbd>0–9</kbd> saisir · <kbd>−</kbd> négatif · <kbd>⌫</kbd> effacer · <kbd>↵</kbd> tirer · <kbd>P</kbd> pause",
      // Math Whack-a-Mole — redesigned chrome
      "bonk only the moles that fit the rule": "tapez seulement les taupes qui suivent la règle",
      "2 · WHACK": "2 · TAPEZ",
      "3 · SPARE": "3 · ÉPARGNEZ",
      "A rule sets the target: evens, primes, multiples.": "Une règle fixe la cible : pairs, premiers, multiples.",
      "Click moles whose number matches before they duck.": "Cliquez les taupes dont le nombre correspond avant qu'elles plongent.",
      "Leave the wrong ones — a bad bonk costs a miss.": "Laissez les mauvaises — un mauvais coup coûte un raté.",
      "EVENS": "PAIRS",
      "Letting a <b>correct</b> mole escape also burns a miss. Three misses or the timer hitting zero ends the round — survive the clock to level up into a new rule.": "Laisser s'échapper une <b>bonne</b> taupe coûte aussi un raté. Trois ratés ou la fin du chrono terminent la manche — tenez jusqu'au bout pour passer à une nouvelle règle.",
      "Click / tap to whack · <kbd>P</kbd> pause": "Cliquez / touchez pour taper · <kbd>P</kbd> pause",
      // Missile Command — redesigned chrome
      "Cities": "Villes",
      "Sky palette": "Palette du ciel",
      "Ammo per silo": "Munitions par silo",
      "shield the cities from the meteor swarm": "protégez les villes de l'essaim de météores",
      "1 · AIM": "1 · VISEZ",
      "2 · INTERCEPT": "2 · INTERCEPTEZ",
      "3 · DEFEND": "3 · DÉFENDEZ",
      "Move your cursor over an incoming meteor.": "Placez votre curseur sur un météore qui arrive.",
      "Click — a missile arcs up and blasts at that spot.": "Cliquez — un missile s'élève et explose à cet endroit.",
      "Keep your 6 cities alive. Chain blasts score big.": "Gardez vos 6 villes en vie. Les explosions en chaîne rapportent gros.",
      "Each silo holds limited ammo and reloads between waves — watch for <b>MIRVs</b> that split midair. Lose all 6 cities and it's over.": "Chaque silo a des munitions limitées et se recharge entre les vagues — méfiez-vous des <b>MIRV</b> qui se divisent en plein vol. Perdez vos 6 villes et c'est fini.",
      "Keys — <kbd>click</kbd> launch · <kbd>A</kbd>/<kbd>S</kbd>/<kbd>D</kbd> pick silo · <kbd>P</kbd> pause": "Touches — <kbd>clic</kbd> lancer · <kbd>A</kbd>/<kbd>S</kbd>/<kbd>D</kbd> choisir le silo · <kbd>P</kbd> pause",
      // Math Asteroids + Mathris — redesigned chrome
      "in field": "en jeu",
      "Nebula": "Nébuleuse",
      "Aim": "Visée",
      "Asteroid speed": "Vitesse des astéroïdes",
      "Ops pool": "Opérations",
      "BLUE": "BLEU",
      "gun down only the rocks that hit the target": "abattez seulement les rochers qui atteignent la cible",
      "1 · LOCK": "1 · CIBLEZ",
      "2 · BLAST": "2 · EXPLOSEZ",
      "3 · SURVIVE": "3 · SURVIVEZ",
      "The HUD shows a target answer each round.": "Le tableau de bord affiche une réponse cible à chaque manche.",
      "Shoot only rocks whose math equals the target.": "Ne tirez que sur les rochers dont le calcul égale la cible.",
      "Wrong shots & timeouts drain shield → then a life.": "Les mauvais tirs & les délais épuisent le bouclier → puis une vie.",
      "Watch for <b style=\"color:#ffd24d\">★ bonus</b> rocks and <b style=\"color:#ff5c7c\">overloaded</b> chains — defuse them for big points. Drift, rotate, and use <b>hyperspace</b> to escape a tight squeeze.": "Guettez les rochers <b style=\"color:#ffd24d\">★ bonus</b> et les chaînes <b style=\"color:#ff5c7c\">surchargées</b> — désamorcez-les pour de gros points. Dérivez, tournez et utilisez l'<b>hyperespace</b> pour vous tirer d'un mauvais pas.",
      "Keys — <kbd>↑</kbd> thrust · <kbd>←→</kbd> rotate · <kbd>Space</kbd> fire · <kbd>↓</kbd> hyperspace · <kbd>P</kbd> pause": "Touches — <kbd>↑</kbd> propulser · <kbd>←→</kbd> tourner · <kbd>Space</kbd> tirer · <kbd>↓</kbd> hyperespace · <kbd>P</kbd> pause",
      "<span class=\"kbd\">↑</span> thrust &nbsp; <span class=\"kbd\">←</span><span class=\"kbd\">→</span> rotate &nbsp; <span class=\"kbd\">SPACE</span> fire &nbsp; <span class=\"kbd\">↓</span> hyperspace": "<span class=\"kbd\">↑</span> propulser &nbsp; <span class=\"kbd\">←</span><span class=\"kbd\">→</span> tourner &nbsp; <span class=\"kbd\">SPACE</span> tirer &nbsp; <span class=\"kbd\">↓</span> hyperespace",
      "click matching boxes · type to defuse": "cliquez les boîtes correspondantes · tapez pour désamorcer",
      "ANSWER · DEFUSE / MOTHERSHIP": "RÉPONSE · DÉSAMORCER / VAISSEAU-MÈRE",
      "type · <kbd>↵</kbd> submit · <kbd>P</kbd> pause": "tapez · <kbd>↵</kbd> valider · <kbd>P</kbd> pause",
      "Fall speed": "Vitesse de chute",
      "Rule rotation": "Rotation des règles",
      "Mothership frequency": "Fréquence du vaisseau-mère",
      "SLATE": "ARDOISE",
      "RUST": "ROUILLE",
      "clear-the-clutter math arcade": "arcade mathématique de nettoyage",
      "1 · SORT": "1 · TRIEZ",
      "2 · CLICK": "2 · CLIQUEZ",
      "3 · DEFUSE": "3 · DÉSAMORCEZ",
      "A rule banner says which falling boxes to clear.": "Une bannière de règle indique quelles boîtes tombantes éliminer.",
      "Click every box that matches the active rule.": "Cliquez chaque boîte qui respecte la règle active.",
      "Chains arm a bomb — type its answer to defuse it.": "Les chaînes arment une bombe — tapez sa réponse pour la désamorcer.",
      "Boxes that touch <b>merge</b> into longer chains; a 6-operand chain arms a 10-second bomb and freezes the field. Defuse for <b style=\"color:#5cd97a\">+200</b>, or let it blow for a penalty. Score starts at <b>200</b> — hit 0 and you're out.": "Les boîtes qui se touchent <b>fusionnent</b> en chaînes plus longues ; une chaîne de 6 opérandes arme une bombe de 10 secondes et gèle le terrain. Désamorcez pour <b style=\"color:#5cd97a\">+200</b>, ou laissez-la exploser pour une pénalité. Le score commence à <b>200</b> — tombez à 0 et c'est fini.",
      "Keys — <kbd>click</kbd> destroy · <kbd>0–9</kbd> type · <kbd>↵</kbd> submit · <kbd>⌫</kbd> delete · <kbd>P</kbd> pause": "Touches — <kbd>clic</kbd> détruire · <kbd>0–9</kbd> saisir · <kbd>↵</kbd> valider · <kbd>⌫</kbd> effacer · <kbd>P</kbd> pause"
    },
    es: {
      // --- Labels that were still English (Dec 2026 pass) ---
      // Hub
      'arrows': 'flechas', 'action': 'acción', 'tap': 'tocar', 'letters': 'letras', 'memory': 'memoria',
      'Find b': 'Busca b',
      'WHACK <tspan fill="#ffd24d">PRIMES</tspan>': 'GOLPEA <tspan fill="#ffd24d">PRIMOS</tspan>',
      'Save data tools': 'Herramientas de guardado',
      'Sound on': 'Sonido activado', 'Sound off': 'Sonido apagado',
      // Hub progress strip
      'New': 'Nuevo', 'Played': 'Empezado', 'Mastered': 'Dominado', 'Runs': 'Partidas',
      'Last': 'Jugado', 'Not played': 'nunca', 'Today': 'hoy', 'Yesterday': 'ayer',
      // Game-over titles. The two-colour markup is part of the key.
      '<span class="acc">GAME</span> OVER': '<span class="acc">FIN</span> DE PARTIDA',
      '<span class="math">GAME</span> <span class="inv">OVER</span>': '<span class="math">FIN</span> <span class="inv">DE PARTIDA</span>',
      '<span class="num">GAME</span> <span class="fall">OVER</span>': '<span class="num">FIN</span> <span class="fall">DE PARTIDA</span>',
      '<span class="acc">SHIP</span> LOST': '<span class="acc">NAVE</span> PERDIDA',
      '<span class="acc">BASE</span> FALLEN': '<span class="acc">BASE</span> CAÍDA',
      '<span class="acc">CITIES</span> <span class="acc2">LOST</span>': '<span class="acc">CIUDADES</span> <span class="acc2">PERDIDAS</span>',
      'CROAK!': '¡CROAC!',
      // Game-over reason lines
      'game over': 'fin de la partida',
      'all hands down': 'toda la tripulación ha caído',
      'the pyramid wins this round': 'la pirámide gana esta ronda',
      'the formation breached the defense line': 'la formación rompió la línea de defensa',
      'the conveyor won this round': 'la cinta ganó esta ronda',
      'the meteor swarm got through': 'el enjambre de meteoros logró pasar',
      'the boxes won this round': 'las cajas ganaron esta ronda',
      'SLITHER AGAIN': 'REPTAR OTRA VEZ',
      'collision!': '¡colisión!',
      // In play
      'FIRE': 'FUEGO', 'SPACE': 'ESPACIO', 'Space': 'Espacio',
      'ZAP!': '¡ZAP!',
      'FINISH': 'META',
      'TOP': 'SUP', 'MID': 'CEN', 'BOT': 'INF',
      '🎯 SHOOT': '🎯 DISPARA', '🛟 SAVE': '🛟 SALVA', 'SHOOT': 'DISPARA', 'SAVE': 'SALVA',
      'these parachute troopers — zap them': 'a estos paracaidistas — derríbalos',
      'these helicopters — zap them': 'a estos helicópteros — derríbalos',
      'these parachute troopers & helicopters — zap them': 'a estos paracaidistas y helicópteros — derríbalos',
      'these helicopters & parachute troopers — zap them': 'a estos helicópteros y paracaidistas — derríbalos',
      'let these land & reach the truck': 'deja que aterricen y lleguen al camión',
      // Settings and small labels
      'Snake speed': 'Velocidad de la serpiente', 'Walls': 'Paredes',
      'Sunset': 'Atardecer', 'Noon': 'Mediodía', 'Dusk': 'Anochecer',
      'Red': 'Rojo', 'Teal': 'Turquesa', 'Yellow': 'Amarillo', 'Blue': 'Azul',
      'Hive theme': 'Tema de la colmena', 'HONEY': 'MIEL', 'MEADOW': 'PRADERA',
      'Motion': 'Movimiento', 'FULL': 'COMPLETO', 'FUN': 'ALEGRE',
      'Strikes left': 'Fallos restantes', 'Misses left': 'Fallos restantes',
      'Hear the letter': 'Escuchar la letra',
      // Letter games' result cards
      'RT': 'TR',
      'Look-alike mix-ups': 'Confusiones de parecidas',
      'Order mix-ups': 'Confusiones de orden',
      'Wrong taps that were a mirror letter — b↔d, p↔q. RT is the median time to spot the target (reading speed). Fewer mix-ups is sharper.': 'Toques erróneos en una letra espejo — b↔d, p↔q. TR es el tiempo mediano para encontrar el objetivo (velocidad de lectura). Menos confusiones = más precisión.',
      "NEW BEST!": "¡NUEVO RÉCORD!",
      "Bonus bubble": "Burbuja bonus", "Next wave": "Siguiente oleada", "Meadow": "Pradera",
      "sets starting gold & base HP": "define el oro inicial y los PV base",
      "drain every bubble to zero before it reaches your base": "reduce cada burbuja a cero antes de que llegue a tu base",
      "1 · ROUTE": "1 · RUTA", "3 · ZERO": "3 · CERO",
      "Steer bubbles through 3 gates. Detours pass more towers.": "Guía las burbujas por 3 puertas. Los desvíos pasan más torres.",
      "Place operator towers. Each path cell they cover = a hit.": "Coloca torres de operador. Cada celda del camino que cubren = un golpe.",
      "Hit exactly 0 and the bubble pops. Anything left at the base costs 1 HP.": "Llega exactamente a 0 y la burbuja estalla. Lo que sobre en la base cuesta 1 PV.",
      "Every bubble shows where it will land on the current route — switch gates to steer it onto <b>0</b>. Hit the <b>bonus target</b> (shown up top) for gold and a healed heart. Build and sell towers <b>between waves</b>, with the next wave's numbers shown. Survive <b>5 waves</b> to level up.": "Cada burbuja muestra dónde acabará en la ruta actual: cambia las puertas para llevarla al <b>0</b>. Acierta el <b>objetivo bonus</b> (arriba) para oro y un corazón curado. Construye y vende torres <b>entre oleadas</b>, con los números de la siguiente oleada a la vista. Sobrevive <b>5 oleadas</b> para subir de nivel.",
      "Keys — gates: <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> / <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>Z</kbd><kbd>X</kbd><kbd>C</kbd> · <kbd>Space</kbd> start wave · <kbd>F</kbd> turbo": "Teclas — puertas: <kbd>Q</kbd><kbd>W</kbd><kbd>E</kbd> / <kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> / <kbd>Z</kbd><kbd>X</kbd><kbd>C</kbd> · <kbd>Space</kbd> iniciar oleada · <kbd>F</kbd> turbo",
      "Settings": "Ajustes", "Pace": "Ritmo", "CALM": "CALMA", "FAST": "RÁPIDO",
      "how fast paratroopers arrive": "qué tan rápido llegan los paracaidistas",
      "Color cues": "Colores",
      "off = read the letter, not the color": "no = lee la letra, no el color",
      "Sky": "Cielo", "DAY": "DÍA", "DUSK": "NOCHE",
      "spot the look-alike letter · b d p q": "encuentra la letra parecida · b d p q",
      "Look-alike mistakes": "Errores de parecidas",
      "Times you fired on the mirror letter (b↔d, p↔q) instead of the target. Fewer is sharper.": "Cuántas veces disparaste a la letra espejo (b↔d, p↔q) en vez del objetivo. Menos = más preciso.",
      "<span class=\"acc\">BASE</span> DESTROYED": "<span class=\"acc\">BASE</span> DESTRUIDA",
      "Aim your turret and shoot down <b>only the target letter</b>. Let the look-alikes land safely — they'll run to the <b>rescue truck</b> for bonus points.": "Apunta con tu torreta y derriba <b>solo la letra objetivo</b>. Deja aterrizar a las parecidas — correrán al <b>camión de rescate</b> para puntos extra.",
      "Let <b>4</b> bad troopers pile up on one side, or let one hit a rescue truck, and your base is gone.": "Deja que <b>4</b> paracaidistas malos se amontonen en un lado, o que uno golpee un camión de rescate, y tu base se acaba.",
      "Popping a parachute drops the trooper: a bad one splats for points, a friendly one costs a heart.": "Reventar un paracaídas hace caer al paracaidista: uno malo se estrella y da puntos, un aliado cuesta un corazón.",
      "Algebra deduction": "Deducción algebraica",
      "Hop to the answer": "Salta a la respuesta",
      "Hop the pyramid": "Salta la pirámide",
      "Defend 6 cities": "Defiende 6 ciudades",
      "Target the right rock": "Apunta a la roca correcta",
      "Slither & snack": "Repta y come",
      "Bonk only the right ones": "Golpea solo las correctas",
      "Swap to clear lines": "Intercambia para alinear",
      "Letter recognition": "Reconocimiento de letras",
      "Sequence memory": "Memoria de secuencias",
      "Each clue is a balance: shapes on the left weigh as much as the number on the right. Deduce every shape's hidden value across 8 levels of clever puzzles.": "Cada pista es una balanza: las formas de la izquierda pesan lo mismo que el número de la derecha. Deduce el valor oculto de cada forma a lo largo de 8 niveles de ingeniosos puzzles.",
      "A cute frog dodges cars and rides logs across the river. The catch: only the lily pad with the right answer to the target equation is safe. Wrong pad costs a life.": "Una linda rana esquiva coches y se monta en troncos para cruzar el río. La trampa: solo es seguro el nenúfar con la respuesta correcta a la ecuación objetivo. Un nenúfar equivocado cuesta una vida.",
      "An isometric pyramid puzzle. Visit every tile, then balance the orange math tiles to <b>0</b>: descending hops add <b>+1</b>, ascending hops subtract <b>−1</b>. Dodge tumbling red balls and the snake that chases you.": "Un puzzle de pirámide isométrica. Visita cada casilla y luego equilibra las casillas matemáticas naranjas a <b>0</b>: los saltos descendentes suman <b>+1</b>, los ascendentes restan <b>−1</b>. Esquiva las bolas rojas que caen y la serpiente que te persigue.",
      "Friendly cities under siege from a meteor swarm. Click to fire from the nearest silo. Chain blasts and perfect hits multiply your score.": "Ciudades amigas asediadas por una lluvia de meteoritos. Haz clic para disparar desde el silo más cercano. Las explosiones en cadena y los impactos perfectos multiplican tu puntuación.",
      "Drift in space and gun down asteroids stamped with arithmetic expressions. Only shoot the rocks that match the <b>target answer</b>. Wrong shots cost shield. Hyperspace if you get cornered.": "Navega por el espacio y derriba asteroides marcados con expresiones aritméticas. Dispara solo a las rocas que coinciden con la <b>respuesta objetivo</b>. Los disparos fallidos cuestan escudo. Usa el hiperespacio si te acorralan.",
      "Classic snake with a math hook — only eat apples that match the active rule (evens, primes, multiples, ascending order…). Wrong apple shrinks you. Walls and self bites end the run.": "La serpiente clásica con un giro matemático: come solo las manzanas que cumplen la regla activa (pares, primos, múltiplos, orden ascendente…). Una manzana equivocada te encoge. Los muros y morderte a ti mismo terminan la partida.",
      "Moles pop up with numbers. Whack only the ones matching the rule — evens, primes, multiples. Decoys cost you a miss. Three misses or the timer ends the run.": "Los topos asoman con números. Golpea solo los que cumplen la regla: pares, primos, múltiplos. Los señuelos te cuestan un fallo. Tres fallos o el fin del tiempo terminan la partida.",
      "Swap adjacent tiles to make a line of 3+ that all satisfy the active rule. Cascading drops chain into combo multipliers. Limited moves per level.": "Intercambia fichas adyacentes para formar una línea de 3+ que cumplan todas la regla activa. Las caídas en cascada encadenan multiplicadores de combo. Movimientos limitados por nivel.",
      "Letters pop up from the holes. Tap only the target letter and ignore look-alikes like b, d, p, and q before three misses end the round.": "Las letras asoman por los agujeros. Toca solo la letra objetivo e ignora las parecidas como b, d, p y q antes de que tres fallos terminen la ronda.",
      "A circus cargo crate of letters opens briefly, snaps shut, and falls. Type the letters back in the correct order before it lands.": "Una caja de circo llena de letras se abre un instante, se cierra de golpe y cae. Reescribe las letras en el orden correcto antes de que aterrice.",
      "Watch the bee buzz a trail of letters across the honeycomb, then tap them back in order on the keypad. Each letter has its own buzz; the trail grows every round. A playful memory + b/d/p/q drill.": "Observa a la abeja trazar un camino de letras por el panal y luego tócalas en orden en el teclado. Cada letra tiene su propio zumbido; el camino crece en cada ronda. Un divertido ejercicio de memoria y de b/d/p/q.",
      'Math Arcade · Hub': 'Math Arcade · Inicio',
      'Ammo': 'Munición',
      'A handcrafted collection of browser-native math and letter arcade games. Aliens, cargo crates, tower routes, rescue trucks, memory trails, and meteor swarms — playable in your browser with no installs.': 'Una colección artesanal de juegos arcade de matemáticas y letras para el navegador. Aliens, cajas de carga, rutas de torres, camiones de rescate, rastros de memoria y enjambres de meteoros: sin instalar nada.',
      'click a card to': 'haz clic en una tarjeta para',
      'everything runs in your browser': 'todo funciona en tu navegador',
      '· everything runs in your browser · zero installs · high scores save locally': '· todo funciona en tu navegador · cero instalaciones · las mejores puntuaciones se guardan localmente',
      'zero installs': 'cero instalaciones',
      'high scores save locally': 'las mejores puntuaciones se guardan localmente',
      'PLAY': 'JUGAR',
      'PLAY ▶': 'JUGAR ▶',
      "Hot-seat auction": "Subasta entre amigos",
      "2-4 players": "2 a 4 jugadores",
      "Each player gets 20 stars to bid in secret on 10 places — hotels, rides, restaurants, beaches. Build the most attractive holiday resort with pairs, variety and twists of fate. Play hot-seat with friends or against the computer.": "Cada jugador recibe 20 estrellas para pujar en secreto por 10 lugares — hoteles, atracciones, restaurantes, playas. Construye el complejo vacacional más atractivo con parejas, variedad e imprevistos. Juega por turnos con amigos o contra el ordenador.",
      'SOLVE': 'RESOLVER',
      'SURVIVE': 'SOBREVIVIR',
      'A handcrafted arcade by': 'Una arcade artesanal de',
      'SUPPORT ON PATREON': 'APOYAR EN PATREON',
      'Export Saves': 'Exportar partidas',
      'Import Saves': 'Importar partidas',
      'View Report': 'Ver informe',
      'Save data exported.': 'Datos de guardado exportados.',
      'Save data imported. Refreshing...': 'Datos importados. Actualizando...',
      'No save data found.': 'No se encontraron datos guardados.',
      'Import failed: invalid save file.': 'Importación fallida: archivo de guardado no válido.',
      'Math Arcade · Local Report': 'Math Arcade · Informe local',
      'Local Progress Report': 'Informe de progreso local',
      'A browser-only summary of letter recognition and memory practice data saved on this device.': 'Un resumen local de práctica de memoria y reconocimiento de letras guardado en este dispositivo.',
      'Back to Arcade': 'Volver al arcade',
      'This report is local practice data, not a diagnosis. It can help spot patterns to discuss with a teacher, tutor, or clinician.': 'Este informe contiene datos locales de práctica, no un diagnóstico. Puede ayudar a detectar patrones para comentar con un docente, tutor o clínico.',
      "Data stays in this browser unless you use the hub's export button.": 'Los datos permanecen en este navegador salvo que uses el botón de exportación del inicio.',
      'Sessions': 'Sesiones',
      'Latest score': 'Última puntuación',
      'Reversal errors': 'Errores de inversión',
      'Median RT': 'TR mediano',
      'Best span': 'Mejor longitud',
      'Order errors': 'Errores de orden',
      'Mirror confusions': 'Confusiones espejo',
      'Date': 'Fecha',
      'Trials': 'Intentos',
      'Reversals': 'Inversiones',
      'Rounds': 'Rondas',
      'Max span': 'Longitud máx.',
      'Mirror taps': 'Toques espejo',
      'Letter Tap': 'Toca la letra',
      'Recall Crates': 'La caja',
      'Bee Buzz Says': 'La abeja dice',
      'Play Letter Tap to collect target-letter accuracy, reversal errors, and reaction-time samples.': 'Juega a Toca la letra para recopilar precisión con letras objetivo, errores de inversión y tiempos de reacción.',
      'Play Recall Crates to collect sequence span, order errors, and wrong-letter attempts.': 'Juega a La caja para recopilar longitud de secuencia, errores de orden e intentos con letras incorrectas.',
      'Play Bee Buzz Says in solo mode to collect memory span and b/d/p/q mirror-confusion patterns.': 'Juega a La abeja dice en modo solo para recopilar memoria de secuencia y confusiones espejo b/d/p/q.',
      'Built with HTML5 canvas · static files · runs entirely in your browser · no installs · no tracking ·': 'Creado con HTML5 canvas · archivos estáticos · funciona completamente en tu navegador · sin instalaciones · sin rastreo ·',
      'Cargo edition': 'Edición carga',
      'Defend Planet Numero': 'Defiende el planeta Numero',
      'Clear the clutter': 'Limpia el desorden',
      'Logic puzzle': 'Puzzle lógico',
      'Highway hopper': 'Saltos en carretera',
      'Meteor defense': 'Defensa de meteoritos',
      'Pyramid hop': 'Salto piramidal',
      'Target practice': 'Práctica de tiro',
      'Rule eater': 'Come-reglas',
      'Rule whacker': 'Golpea-reglas',
      'Swap and clear': 'Intercambia y limpia',
      'Reduce enemies to 0': 'Reduce enemigos a 0',
      'A cargo truck bumps along a sunset road, tossing math-stickered boxes into the air. Type the answer before they hit the ground.': 'Un camión avanza por una carretera al atardecer lanzando cajas con operaciones. Escribe la respuesta antes de que toquen el suelo.',
      'A formation of math-expression aliens drifts down. Type the answer to vaporize every ship with that value before they breach the line.': 'Una formación de aliens con expresiones matemáticas desciende. Escribe la respuesta para vaporizar todas las naves con ese valor antes de que crucen la línea.',
      'Math boxes fall in a factory. Click ones matching the active rule. Touching boxes merge — 6-operand chains arm a 5-second typed defuse.': 'Cajas matemáticas caen en una fábrica. Haz clic en las que cumplan la regla activa. Las cajas que se tocan se fusionan: las cadenas de 6 operandos activan un desarme de 5 segundos.',
      'Puzzly visual algebra: balances reveal hidden values for shapes. Deduce, type, and check your answers to clear each level.': 'Álgebra visual tipo puzzle: las balanzas revelan valores ocultos de formas. Deduce, escribe y comprueba tus respuestas para superar cada nivel.',
      'Hop through traffic and rivers while eating only numbers that match the active rule. Wrong snacks cost time; clocks buy a comeback.': 'Salta entre tráfico y ríos comiendo solo números que cumplan la regla activa. Los bocados incorrectos cuestan tiempo; los relojes ayudan a remontar.',
      'Classic city defense: click to launch missiles and chain explosions. Protect the cities, ration silos, survive the waves.': 'Defensa clásica de ciudades: haz clic para lanzar misiles y encadenar explosiones. Protege las ciudades, administra los silos y sobrevive a las oleadas.',
      'Hop an isometric pyramid, clear tiles, and adjust special math tiles to zero. Dodge red balls and a very determined snake.': 'Salta por una pirámide isométrica, limpia casillas y ajusta las casillas matemáticas a cero. Esquiva bolas rojas y una serpiente muy insistente.',
      'Drift and shoot asteroids whose expressions equal the target answer. Wrong shots cost shield; clear the rocks to level up.': 'Deriva y dispara a asteroides cuyas expresiones valen la respuesta objetivo. Los disparos incorrectos cuestan escudo; limpia las rocas para subir de nivel.',
      'Eat only apples matching the active rule while growing longer. Wrong apples shrink you; walls and self-crashes end the run.': 'Come solo manzanas que cumplan la regla activa mientras creces. Las manzanas incorrectas te acortan; chocar con muros o contigo termina la partida.',
      'Moles pop up with numbers. Whack only the ones matching the rule before correct moles escape or the timer runs out.': 'Los topos aparecen con números. Golpea solo los que cumplan la regla antes de que escapen los correctos o se acabe el tiempo.',
      'Swap adjacent tiles to clear rows or columns whose values all match the active rule. Use hints carefully: they cost moves.': 'Intercambia fichas adyacentes para limpiar filas o columnas cuyos valores cumplan la regla activa. Usa pistas con cuidado: cuestan movimientos.',
      'Enemies walk a winding path carrying numbers. Place <b>operator towers</b> (−1, −3, ÷2…) next to the path to reduce them to <b>0</b> before they reach your base. Anything non-zero costs HP.': 'Los enemigos recorren un camino sinuoso llevando números. Coloca <b>torres operadoras</b> (−1, −3, ÷2…) junto al camino para reducirlos a <b>0</b> antes de que lleguen a tu base. Cualquier valor distinto de cero cuesta vida.',
      'Cargo\'s bouncing off the truck. Type the answer that matches a flying box and hit <b>Enter</b> to pop everything with that value. Don\'t let a box hit the ground.': 'La carga rebota fuera del camión. Escribe la respuesta que coincida con una caja voladora y pulsa <b>Enter</b> para explotar todo lo que tenga ese valor. No dejes que ninguna caja toque el suelo.',
      'A formation of math aliens drifts down. Type the answer that matches a ship and hit <b>Enter</b> to vaporize every ship with that value. Watch for the UFO mothership — it\'s worth 500 points but only flies by briefly.': 'Una formación de aliens matemáticos desciende. Escribe la respuesta que coincida con una nave y pulsa <b>Enter</b> para vaporizar todas las naves con ese valor. Vigila la nave nodriza OVNI: vale 500 puntos, pero pasa muy rápido.',
      'Math boxes fall from above. <b>Click</b> any box whose evaluation matches the active <b>RULE</b> banner. Boxes that touch <b>merge</b> into longer chains — a 6-operand chain <b>arms</b> a 10-second bomb and freezes the other boxes during the countdown. <b>Type</b> its answer to defuse for +200 (or detonate for a penalty). Score starts at 200; reach 0 to lose.': 'Cajas matemáticas caen desde arriba. Haz <b>clic</b> en cualquier caja cuyo resultado coincida con la <b>REGLA</b> activa. Las cajas que se tocan se <b>fusionan</b> en cadenas más largas: una cadena de 6 operandos <b>activa</b> una bomba de 10 segundos y congela las demás cajas. <b>Escribe</b> su respuesta para desarmarla y ganar +200, o detona con penalización. El marcador empieza en 200; si llega a 0, pierdes.',
      'Each clue is a balance: the shapes on the left side weigh the same as the number on the right. Each level now generates fresh values and totals. Select a shape, type its value, and hit <b>CHECK</b> when every box is filled.': 'Cada pista es una balanza: las formas del lado izquierdo pesan lo mismo que el número de la derecha. Cada nivel genera nuevos valores y totales. Selecciona una forma, escribe su valor y pulsa <b>COMPROBAR</b> cuando todas las casillas estén llenas.',
      'Use <b>arrow keys</b> or <b>WASD</b> to hop. Each round picks a rule (even, odd, multiples, primes…). Snack the numbers that match — wrong number costs <b>2 seconds</b>. Grab glowing gold <b>clocks</b> for bonus time. Fill the belly, then leap to the lily pad to win the round.': 'Usa las <b>flechas</b> o <b>WASD</b> para saltar. Cada ronda elige una regla (pares, impares, múltiplos, primos…). Come los números correctos; un número incorrecto cuesta <b>2 segundos</b>. Toma <b>relojes</b> dorados brillantes para ganar tiempo. Llena la barriga y salta al nenúfar para ganar la ronda.',
      'Click anywhere to launch a player missile from the nearest silo. It arcs up, lands at your click, and explodes — destroying any enemy missile or MIRV caught in the blast. Each silo holds 10 missiles; reload between waves. Lose all 6 cities and it\'s game over.': 'Haz clic en cualquier lugar para lanzar un misil desde el silo más cercano. Sube en arco, cae donde hiciste clic y explota, destruyendo cualquier misil enemigo o MIRV atrapado en la explosión. Cada silo tiene 10 misiles; recarga entre oleadas. Si pierdes las 6 ciudades, se acaba la partida.',
      'Hop the pyramid with <b>arrow keys</b> or <b>WASD</b>. Visit every tile to clear it Q*bert-style. A few interior tiles are <b style="color:#ff8a3d">math tiles</b> with a value — descending hops (<b style="color:#5cd97a">SE/SW</b>) add <b>+1</b>, ascending hops (<b style="color:#ff5c7c">NE/NW</b>) subtract <b>−1</b>. Bring every math tile to <b>0</b>. Dodge the <b style="color:#e2434b">red balls</b> tumbling down from the apex, and watch for the <b style="color:#a45cd9">snake</b> that hatches at the top and chases you.': 'Salta por la pirámide con las <b>flechas</b> o <b>WASD</b>. Visita cada casilla para limpiarla al estilo Q*bert. Algunas casillas interiores son <b style="color:#ff8a3d">casillas matemáticas</b> con valor: los saltos descendentes (<b style="color:#5cd97a">SE/SW</b>) suman <b>+1</b>, los ascendentes (<b style="color:#ff5c7c">NE/NW</b>) restan <b>−1</b>. Lleva cada casilla matemática a <b>0</b>. Esquiva las <b style="color:#e2434b">bolas rojas</b> que caen desde la cima y cuidado con la <b style="color:#a45cd9">serpiente</b> que nace arriba y te persigue.',
      'Drift through space and gun down asteroids stamped with arithmetic expressions. The HUD shows a <b style="color:#ffd24d">target answer</b>. Shoot only the rocks whose expression evaluates to that number. Each correct hit rolls a new target. Wrong shots cost <b style="color:#5cd97a">shield</b> — lose all shield and you lose a <b style="color:#ff5c7c">life</b>. Survive long enough to clear the level.': 'Deriva por el espacio y dispara a asteroides marcados con expresiones aritméticas. El HUD muestra una <b style="color:#ffd24d">respuesta objetivo</b>. Dispara solo a las rocas cuya expresión valga ese número. Cada acierto genera un nuevo objetivo. Los disparos incorrectos cuestan <b style="color:#5cd97a">escudo</b>; sin escudo pierdes una <b style="color:#ff5c7c">vida</b>. Sobrevive lo suficiente para completar el nivel.',
      'Move with <b>arrow keys</b> or <b>WASD</b>. Apples scatter the board, each with a number. Eat only the ones matching the <b style="color:#5cd97a">active rule</b> (evens, primes, in-order, etc.) to grow and score. A <b style="color:#ff5c7c">wrong apple</b> shrinks you by one segment. Crashing into the wall or yourself ends the run.': 'Muévete con las <b>flechas</b> o <b>WASD</b>. Hay manzanas con números por todo el tablero. Come solo las que cumplan la <b style="color:#5cd97a">regla activa</b> (pares, primos, en orden, etc.) para crecer y puntuar. Una <b style="color:#ff5c7c">manzana incorrecta</b> te encoge un segmento. Chocar contra una pared o contra ti mismo termina la partida.',
      'Moles pop up from holes with numbers stuck to their fur. <b>Click only the ones matching the active rule</b> (evens, primes, multiples…). Wrong-mole bonks cost a <b style="color:#ff5c7c">miss</b>. Moles duck back after a couple of seconds — letting too many <b style="color:#ff5c7c">correct</b> ones escape is a miss too. Use up all 3 misses or the timer hits zero and you\'re out.': 'Los topos salen de los agujeros con números pegados al pelaje. <b>Haz clic solo en los que cumplan la regla activa</b> (pares, primos, múltiplos…). Golpear un topo incorrecto cuesta un <b style="color:#ff5c7c">fallo</b>. Los topos se esconden tras unos segundos; dejar escapar demasiados <b style="color:#ff5c7c">correctos</b> también cuenta como fallo. Si gastas los 3 fallos o el tiempo llega a cero, pierdes.',
      'Click a tile, then click an adjacent tile to <b>swap them</b>. A line of <b>3+ tiles in a row or column</b> whose values <b>all match the active rule</b> clears and scores. <b>Right-click</b> a cell to toggle a cue mark for <b style="color:#ff5c7c">-25 points</b>. The <b>hint</b> button shows one playable swap and costs <b style="color:#5cd9ff">1 move</b>.': 'Haz clic en una ficha y luego en una adyacente para <b>intercambiarlas</b>. Una línea de <b>3 o más fichas</b> en fila o columna cuyos valores <b>cumplan todos la regla activa</b> desaparece y suma puntos. <b>Clic derecho</b> en una celda para poner una marca por <b style="color:#ff5c7c">-25 puntos</b>. El botón <b>pista</b> muestra un intercambio posible y cuesta <b style="color:#5cd9ff">1 movimiento</b>.',
      '<b>Drag</b> a tile toward a neighbor to slice it over and swap, or <b>tap</b> a tile and then tap an adjacent one. A line of <b>3+ tiles in a row or column</b> whose values <b>all match the active rule</b> clears and scores. <b>Right-click</b> a cell to toggle a cue mark for <b style="color:#ff5c7c">-25 points</b>. The <b>hint</b> button shows one playable swap and costs <b style="color:#5cd9ff">1 move</b>.': '<b>Arrastra</b> una ficha hacia una vecina para intercambiarla, o <b>toca</b> una ficha y luego una adyacente. Una línea de <b>3 o más fichas</b> en fila o columna cuyos valores <b>cumplan todos la regla activa</b> desaparece y suma puntos. <b>Clic derecho</b> en una celda para poner una marca por <b style="color:#ff5c7c">-25 puntos</b>. El botón <b>pista</b> muestra un intercambio posible y cuesta <b style="color:#5cd9ff">1 movimiento</b>.',
      'Bubbles enter from the left carrying a number and travel through <b>three sequential redirect gates</b>. At each gate click <b>TOP / MID / BOT</b> to switch the route (keys: <b>Q W E</b> for gate&nbsp;1, <b>A S D</b> for gate&nbsp;2, <b>Z X C</b> for gate&nbsp;3). MID is short, TOP/BOT are long detours that expose bubbles to more towers. Place <b>operator towers</b> near the path — each tower fires <b>once per path cell it covers</b>: a straight stretch&nbsp;=&nbsp;<b>1</b> hit, an inside corner&nbsp;=&nbsp;<b>2</b>, an inside U-turn&nbsp;=&nbsp;<b>3</b>. The hover preview shows the exact ×N for the active route. Reduce every bubble to <b>0</b> before it reaches the base. Survive <b>5 waves</b> to level up.': 'Las burbujas entran por la izquierda con un número y atraviesan <b>tres compuertas de redirección secuenciales</b>. En cada compuerta haz clic en <b>ARRIBA / MEDIO / ABAJO</b> para cambiar la ruta (teclas: <b>Q W E</b> para compuerta&nbsp;1, <b>A S D</b> para compuerta&nbsp;2, <b>Z X C</b> para compuerta&nbsp;3). MEDIO es corto; ARRIBA/ABAJO son rodeos largos que exponen las burbujas a más torres. Coloca <b>torres operadoras</b> cerca del camino: cada torre dispara <b>una vez por casilla de camino cubierta</b>. Tramo recto&nbsp;=&nbsp;<b>1</b> golpe, esquina interior&nbsp;=&nbsp;<b>2</b>, giro en U interior&nbsp;=&nbsp;<b>3</b>. La vista previa al pasar el cursor muestra el ×N exacto de la ruta activa. Reduce cada burbuja a <b>0</b> antes de que llegue a la base. Sobrevive <b>5 oleadas</b> para subir de nivel.',
      'type': 'teclear',
      'arcade': 'arcade',
      'click': 'clic',
      'puzzle': 'puzzle',
      'logic': 'lógica',
      'dodge': 'esquivar',
      'timing': 'ritmo',
      'aim': 'apuntar',
      'defense': 'defensa',
      'maze': 'laberinto',
      'jump': 'saltar',
      'shoot': 'disparar',
      'snake': 'serpiente',
      'rules': 'reglas',
      'whack': 'golpear',
      'swap': 'intercambiar',
      'match': 'combinar',
      'strategy': 'estrategia',
      'reflex': 'reflejos',
      'place': 'colocar',
      'mobile ok': 'compatible móvil',
      'pc only': 'solo PC',
      'Score': 'Puntos',
      'Level': 'Nivel',
      'Targets': 'Objetivos',
      'Incoming': 'En camino',
      'Wave': 'Oleada',
      'Round': 'Ronda',
      'Lives': 'Vidas',
      'Time': 'Tiempo',
      'Misses': 'Fallos',
      'Shield': 'Escudo',
      'Length': 'Longitud',
      'Speed': 'Velocidad',
      'Detonations': 'Detonaciones',
      'Moves': 'Movimientos',
      'Gold': 'Oro',
      'Base HP': 'Vida base',
      'Bonus': 'Bonus',
      'Solved': 'Resueltos',
      'of': 'de',
      'Rule': 'Regla',
      'Target Answer': 'Respuesta objetivo',
      'Match a line of': 'Forma una línea de',
      'Whack only': 'Golpea solo',
      'SPD Bonus': 'Bonus vel.',
      'START': 'EMPEZAR',
      'LAUNCH': 'LANZAR',
      'SLITHER': 'REPTAR',
      'START WHACKING': 'EMPEZAR A GOLPEAR',
      'DEFEND': 'DEFENDER',
      'START WAVE': 'INICIAR OLEADA',
      'RESET': 'REINICIAR',
      'NEW PUZZLE': 'NUEVO PUZZLE',
      'CHECK ↵': 'COMPROBAR ↵',
      'Tweaks': 'Ajustes',
      'Hint (H)': 'Pista (H)',
      'Hint (-1 move)': 'Pista (-1 movimiento)',
      'Open tweaks panel': 'Abrir panel de ajustes',
      'EASY': 'FÁCIL',
      'NORMAL': 'NORMAL',
      'HARD': 'DIFÍCIL',
      'MED': 'MEDIO',
      'INFERNO': 'INFIERNO',
      'ROTATE': 'GIRAR',
      'MOUSE': 'RATÓN',
      'SOLID': 'SÓLIDO',
      'WRAP': 'BUCLE',
      'ON': 'ON',
      'OFF': 'OFF',
      'TWILIGHT': 'CREPÚSCULO',
      'DAWN': 'AMANECER',
      'STORM': 'TORMENTA',
      'Difficulty': 'Dificultad',
      'Falling speed': 'Velocidad de caída',
      'Spawn rate': 'Frecuencia',
      'Allow negative numbers': 'Permitir números negativos',
      'Enemy speed': 'Velocidad enemiga',
      'Bomb timer': 'Temporizador bomba',
      'Hard mode (no chain bonus warning)': 'Modo difícil (sin aviso de cadena)',
      'Ship speed': 'Velocidad de nave',
      'Control mode': 'Modo de control',
      'Target timer': 'Temporizador objetivo',
      'Operations': 'Operaciones',
      'River speed': 'Velocidad del río',
      'Spawn speed': 'Velocidad de aparición',
      'Blast radius': 'Radio de explosión',
      'Min line length': 'Longitud mínima',
      'click moles that match the rule — leave the rest alone': 'golpea los topos que cumplen la regla y deja los demás',
      'route each bubble through the path that drains it to zero': 'guía cada burbuja por la ruta que la reduce a cero',
      'cargo edition': 'edición carga',
      'clear-the-clutter math arcade': 'arcade matemático para limpiar el desorden',
      'slither · eat what the rule says · grow long': 'repta · come lo que diga la regla · crece',
      'eat 10 numbers that match the rule — before time runs out': 'come 10 números que cumplen la regla antes de que acabe el tiempo',
      'defend Planet Numero from operation-ships': 'defiende el planeta Numero de naves-operación',
      'shoot only the rocks that match the target answer': 'dispara solo a rocas que igualen la respuesta objetivo',
      'hop the pyramid · balance the puzzle tiles to zero': 'salta por la pirámide · lleva las fichas a cero',
      'protect the friendly cities from the meteor swarm': 'protege las ciudades amigas de la lluvia de meteoritos',
      'visual algebra puzzles · deduce each shape\'s value': 'puzzles de álgebra visual · deduce el valor de cada forma',
      'swap adjacent tiles · clear lines that match the rule': 'intercambia fichas adyacentes · limpia líneas válidas',
      'type answer': 'escribir respuesta',
      'negative sign': 'signo negativo',
      'delete': 'borrar',
      'submit': 'enviar',
      'fire': 'disparar',
      'pause': 'pausa',
      'thrust forward': 'impulsar',
      'rotate ship': 'girar nave',
      'fire bullet': 'disparar bala',
      'hyperspace jump': 'salto hiperespacial',
      'hop frog': 'saltar rana',
      'move snake': 'mover serpiente',
      'alt controls': 'controles alternativos',
      'destroy a matching box': 'destruir caja válida',
      'type defuse / mothership answer': 'escribir desarme / respuesta nave nodriza',
      'submit answer': 'enviar respuesta',
      'delete digit': 'borrar dígito',
      'launch missile at cursor': 'lanzar misil al cursor',
      'fire from left / center / right silo': 'disparar desde silo izquierdo / central / derecho',
      'select an answer box': 'seleccionar respuesta',
      'cycle answer boxes': 'recorrer respuestas',
      'type value': 'escribir valor',
      'check answers': 'comprobar respuestas',
      'hint': 'pista',
      'new puzzle': 'nuevo puzzle',
      'reset level': 'reiniciar nivel',
      'PAUSED': 'PAUSA',
      'GAME OVER': 'FIN DE PARTIDA',
      'Level Clear!': '¡Nivel superado!',
      'Wave Clear!': '¡Oleada superada!',
      'Correct!': '¡Correcto!',
      'Wrong!': '¡Incorrecto!',
      'Paratroopers': 'Los paracaidistas',
      'TROOPERS': 'CAIDISTAS',
      'Visual differentiation': 'Diferenciación visual',
      'Defend your turret against falling paratroopers and helicopters. Shoot down only the target letters (<b>p</b> vs <b>q</b>, <b>b</b> vs <b>d</b>) while letting the friendly ones escape in the rescue truck!': 'Defiende tu torreta de paracaidistas y helicópteros. ¡Derriba solo las letras objetivo (<b>p</b> o <b>q</b>, <b>b</b> o <b>d</b>) y deja que las aliadas escapen en el camión de rescate!',
      'visual action training · distinguish letter reversals': 'entrenamiento visual de acción · distinguir inversiones de letras',
      'Aim and fire your base turret! Helicopters fly across the sky, dropping paratroopers. At each level, you must shoot down <b>only the target letters</b> while letting the friendly ones land safely so they can run into the <b>Rescue Truck</b>!': '¡Apunta y dispara tu torreta! Helicópteros cruzan el cielo soltando paracaidistas. En cada nivel debes derribar <b>solo las letras objetivo</b>, ¡dejando que las aliadas aterricen a salvo y corran al <b>camión de rescate</b>!',
      '⚠️ <b>SABOTAGE STACKING:</b> Landing 4 bad paratroopers on either side of the turret will blow you up!': '⚠️ <b>PILAS DE SABOTAJE:</b> ¡Si 4 paracaidistas enemigos aterrizan a cualquier lado de la torreta explotarás!',
      'mission briefing': 'resumen de misión',
      'LEVEL': 'NIVEL',
      'COMMENCE': 'COMENZAR',
      'BASE DESTROYED': 'BASE DESTRUIDA',
      'Defenders overrun!': '¡Defensores superados!',
      'DEFEND AGAIN': 'DEFENDER DE NUEVO',
      'READY': 'LISTO',
      'RESCUE': 'RESCATE',
      'paratroopers-briefing-help': 'Dispara a los objetivos malos para defender tu base y sumar puntos. Evita disparar a los buenos: deben aterrizar y escapar en el <b>camión de rescate</b> para darte puntos extra.',
      'Zap bad targets to defend your base and score points! Avoid shooting good ones — they must land safely and escape in the <b>Rescue Truck</b> to reward you bonus points.': 'Dispara a los objetivos malos para defender tu base y sumar puntos. Evita disparar a los buenos: deben aterrizar y escapar en el <b>camión de rescate</b> para darte puntos extra.',
      'Zap bad targets to defend your base and score points! Avoid shooting good ones — they must land safely and escape in the **Rescue Truck** to reward you bonus points.': 'Dispara a los objetivos malos para defender tu base y sumar puntos. Evita disparar a los buenos: deben aterrizar y escapar en el <b>camión de rescate</b> para darte puntos extra.',
      'Shoot ONLY "p" paratroopers! Save "q" & ALL helicopters.': '¡Dispara SOLO paracaidistas "p"! Salva "q" y TODOS los helicópteros.',
      'Shoot ONLY "q" paratroopers! Save "p" & ALL helicopters.': '¡Dispara SOLO paracaidistas "q"! Salva "p" y TODOS los helicópteros.',
      'Shoot ONLY "b" helicopters! Save "d" & ALL paratroopers.': '¡Dispara SOLO helicópteros "b"! Salva "d" y TODOS los paracaidistas.',
      'Shoot ONLY "d" helicopters! Save "b" & ALL paratroopers.': '¡Dispara SOLO helicópteros "d"! Salva "b" y TODOS los paracaidistas.',
      'Shoot "p" paratroopers & "b" helicopters! Save "q" & "d".': '¡Dispara paracaidistas "p" y helicópteros "b"! Salva "q" y "d".',
      'Shoot "q" paratroopers & "d" helicopters! Save "p" & "b".': '¡Dispara paracaidistas "q" y helicópteros "d"! Salva "p" y "b".',
      'Shoot "p" paratroopers · save "q" + helicopters': 'Dispara "p" · salva "q" + helicópteros',
      'Shoot "q" paratroopers · save "p" + helicopters': 'Dispara "q" · salva "p" + helicópteros',
      'Shoot "b" helicopters · save "d" + paratroopers': 'Dispara heli "b" · salva "d" + paracaidistas',
      'Shoot "d" helicopters · save "b" + paratroopers': 'Dispara heli "d" · salva "b" + paracaidistas',
      'Shoot paratrooper "p" + helicopter "b"': 'Dispara paracaidista "p" + heli "b"',
      'Shoot paratrooper "q" + helicopter "d"': 'Dispara paracaidista "q" + heli "d"',
      'SHOOT p': 'DISPARA p',
      'SHOOT q': 'DISPARA q',
      'SHOOT HELI b': 'DISPARA HELI b',
      'SHOOT HELI d': 'DISPARA HELI d',
      'SHOOT p & b': 'DISPARA p & b',
      'SHOOT q & d': 'DISPARA q & d',
      '⚡ Shoot ONLY "p" paratroopers! Save "q" & ALL helicopters. ⚡': '⚡ ¡DISPARA SOLO PARACAIDISTAS "p"! SALVA "q" Y TODOS LOS HELICÓPTEROS. ⚡',
      '⚡ Shoot ONLY "q" paratroopers! Save "p" & ALL helicopters. ⚡': '⚡ ¡DISPARA SOLO PARACAIDISTAS "q"! SALVA "p" Y TODOS LOS HELICÓPTEROS. ⚡',
      '⚡ Shoot ONLY "b" helicopters! Save "d" & ALL paratroopers. ⚡': '⚡ ¡DISPARA SOLO HELICÓPTEROS "b"! SALVA "d" Y TODOS LOS PARACAIDISTAS. ⚡',
      '⚡ Shoot ONLY "d" helicopters! Save "b" & ALL paratroopers. ⚡': '⚡ ¡DISPARA SOLO HELICÓPTEROS "d"! SALVA "b" Y TODOS LOS PARACAIDISTAS. ⚡',
      '⚡ Shoot "p" paratroopers & "b" helicopters! Save "q" & "d". ⚡': '⚡ ¡DISPARA PARACAIDISTAS "p" Y HELICÓPTEROS "b"! SALVA "q" Y "d". ⚡',
      '⚡ Shoot "q" paratroopers & "d" helicopters! Save "p" & "b". ⚡': '⚡ ¡DISPARA PARACAIDISTAS "q" Y HELICÓPTEROS "d"! SALVA "p" Y "b". ⚡',
      'Turret sabotaged! Landed paratroopers blew up the base!': '¡Torreta saboteada! ¡Los paracaidistas derribados destruyeron la base!',
      'Shot down friendly rescue fleet!': '¡Derribaste la flota aliada de rescate!',
      'Shot down friendly paratroopers!': '¡Derribaste a paracaidistas aliados!',
      'BOOM +50!': '¡BOOM +50!',
      'RESCUE DAMAGE! −1♥ −30': '¡DAÑO RESCATE! −1♥ −30',
      'HIT +10': '¡IMPACTO +10!',
      'FRIENDLY FIRE! −1♥ −15': '¡FUEGO AMIGO! −1♥ −15',
      'RESCUE +20!': '¡RESCATADO +20!',
      'POP!': '¡POP!',
      'CRASH!': '¡CRASH!',
      'SPLAT +10': 'SPLAT +10',
      'squashed!': '¡APLASTADA!', 'swept off!': '¡ARRASTRADA!', 'SPLASH!': '¡AL AGUA!', "TIME'S UP!": '¡SE ACABÓ EL TIEMPO!',
      'FRIENDLY DOWN! −1♥ −15': '¡ALIADO CAÍDO! −1♥ −15',
      'CLANG!': '¡CLANG!',
      'CRUSH!': '¡APLASTADO!',
      'LEVEL CLEAR': 'NIVEL SUPERADO',
      'LEVEL CLEAR!': '¡NIVEL SUPERADO!',
      'Next briefing incoming': 'Siguiente misión',
      // Balance Scale — redesigned chrome
      "Light": "Luz",
      "NIGHT": "NOCHE",
      "Jump to level": "Ir al nivel",
      "Show balance verdict": "Mostrar el veredicto de equilibrio",
      "Auto-advance after solve": "Avanzar automáticamente al resolver",
      "visual algebra — deduce what each fruit is worth": "álgebra visual — deduce cuánto vale cada fruta",
      "1 · WEIGH": "1 · PESA",
      "2 · DEDUCE": "2 · DEDUCE",
      "3 · SOLVE": "3 · RESUELVE",
      "Every scale balances: the fruit equal the number.": "Cada balanza se equilibra: las frutas igualan al número.",
      "Reason across clues to pin down each single fruit.": "Razona entre las pistas para fijar cada fruta.",
      "Fill in every value, then hit Check.": "Rellena cada valor y pulsa Comprobar.",
      "Values reshuffle each level, so it's deduction — not memory. Stuck? Tap <b>💡 Hint</b> for a nudge, or <b>New Puzzle</b> for fresh numbers.": "Los valores cambian en cada nivel: es deducción, no memoria. ¿Atascado? Toca <b>💡 Pista</b> para una ayuda, o <b>Nuevo puzzle</b> para números nuevos.",
      "Keys — <kbd>click</kbd> pick a box · <kbd>Tab</kbd> next · <kbd>0–9</kbd> type · <kbd>↵</kbd> check · <kbd>H</kbd> hint · <kbd>N</kbd> new · <kbd>R</kbd> reset": "Teclas — <kbd>clic</kbd> elegir casilla · <kbd>Tab</kbd> siguiente · <kbd>0–9</kbd> escribir · <kbd>↵</kbd> comprobar · <kbd>H</kbd> pista · <kbd>N</kbd> nuevo · <kbd>R</kbd> reiniciar",
      // Numberfall — redesigned chrome
      "Open settings panel": "Abrir el panel de ajustes",
      "ANSWER": "RESPUESTA",
      "Time of day": "Hora del día",
      "Truck color": "Color del camión",
      "Scroll speed": "Velocidad de desplazamiento",
      "Gravity": "Gravedad",
      "Launch power": "Potencia de lanzamiento",
      "Allow negative answers": "Permitir respuestas negativas",
      "cargo edition · mental-math reflexes": "edición carga · reflejos de cálculo mental",
      "1 · WATCH": "1 · MIRA",
      "2 · SOLVE": "2 · RESUELVE",
      "3 · POP": "3 · REVIENTA",
      "Boxes launch off the truck, each stamped with a sum.": "Las cajas salen del camión, cada una marcada con una operación.",
      "Type the answer into the keypad display.": "Escribe la respuesta en la pantalla del teclado.",
      "Enter clears every box with that value. Combo for bonus!": "Enter elimina todas las cajas con ese valor. ¡Combo para bonus!",
      "type a number · <kbd>↵</kbd> submit · <kbd>P</kbd> pause": "escribe un número · <kbd>↵</kbd> enviar · <kbd>P</kbd> pausa",
      "Type the answer that matches a flying box, then press <b>Enter</b>!": "¡Escribe la respuesta que coincida con una caja voladora y pulsa <b>Enter</b>!",
      "Don't let a box hit the ground — each landing costs a <b>life</b>. The truck speeds up as you climb levels. Adjust pace, gravity &amp; difficulty in <b>⚙ Settings</b>.": "No dejes que una caja toque el suelo: cada aterrizaje cuesta una <b>vida</b>. El camión acelera según subes de nivel. Ajusta el ritmo, la gravedad &amp; la dificultad en <b>⚙ Ajustes</b>.",
      "Keys — <kbd>0–9</kbd> type · <kbd>−</kbd> negative · <kbd>⌫</kbd> delete · <kbd>↵</kbd> submit · <kbd>P</kbd> pause": "Teclas — <kbd>0–9</kbd> escribir · <kbd>−</kbd> negativo · <kbd>⌫</kbd> borrar · <kbd>↵</kbd> enviar · <kbd>P</kbd> pausa",
      // Math*bert — redesigned chrome
      "Visit every tile · balance the math tiles": "Visita cada casilla · equilibra las casillas matemáticas",
      "Clear the pyramid": "Completa la pirámide",
      "Target hints": "Pistas de objetivo",
      "hop the pyramid · balance every math tile to zero": "salta por la pirámide · equilibra cada casilla matemática a cero",
      "1 · HOP": "1 · SALTA",
      "2 · BALANCE": "2 · EQUILIBRA",
      "3 · DODGE": "3 · ESQUIVA",
      "Land on every tile, Q*bert-style, to light it up.": "Aterriza en cada casilla, al estilo Q*bert, para encenderla.",
      "Orange tiles hold a value. Hop up −1, down +1 → reach 0.": "Las casillas naranjas tienen un valor. Salta arriba −1, abajo +1 → llega a 0.",
      "Red balls tumble down; a snake hatches up top and chases.": "Bolas rojas caen rodando; una serpiente nace arriba y te persigue.",
      "Clear every tile <b>and</b> zero every math tile to finish the level. Knock a value past zero and it goes <b style=\"color:#ff5c7c\">unbalanced</b> — hop the other way to fix it.": "Completa cada casilla <b>y</b> pon a cero cada casilla matemática para terminar el nivel. Si pasas un valor por debajo de cero queda <b style=\"color:#ff5c7c\">desequilibrado</b> — salta hacia el otro lado para corregirlo.",
      "Keys — <kbd>↑</kbd> NE · <kbd>←</kbd> NW · <kbd>→</kbd> SE · <kbd>↓</kbd> SW &nbsp;(or <kbd>WASD</kbd>) · <kbd>P</kbd> pause": "Teclas — <kbd>↑</kbd> NE · <kbd>←</kbd> NO · <kbd>→</kbd> SE · <kbd>↓</kbd> SO &nbsp;(o <kbd>WASD</kbd>) · <kbd>P</kbd> pausa",
      // Math Frogger — redesigned chrome
      "Time Left": "Tiempo restante",
      "Eat the rule · fill the belly": "Come según la regla · llena la barriga",
      "Traffic speed": "Velocidad del tráfico",
      "snack the numbers that fit the rule — beat the clock": "picotea los números que cumplen la regla — vence al reloj",
      "EAT EVEN": "COME PARES",
      "1 · READ": "1 · LEE",
      "2 · HOP": "2 · SALTA",
      "3 · LEAP": "3 · BRINCA",
      "Each round sets a rule: even, odd, multiples, primes.": "Cada ronda fija una regla: pares, impares, múltiplos, primos.",
      "Cross road & river to eat matches. Wrong = −2s.": "Cruza la carretera & el río para comer los correctos. Error = −2s.",
      "Fill the belly, then jump to the lily pad to win.": "Llena la barriga y salta al nenúfar para ganar.",
      "Grab glowing gold <b>clocks</b> for bonus seconds, and stay sharp — the rule <b>swaps mid-round</b>. Cars squash, water drowns. Tune pace &amp; difficulty in <b>⚙ Settings</b>.": "Agarra los <b>relojes</b> dorados brillantes para segundos extra, y mantente atento — la regla <b>cambia a mitad de ronda</b>. Los coches aplastan, el agua ahoga. Ajusta el ritmo &amp; la dificultad en <b>⚙ Ajustes</b>.",
      "Keys — <kbd>↑↓←→</kbd> or <kbd>WASD</kbd> hop · <kbd>P</kbd> pause": "Teclas — <kbd>↑↓←→</kbd> o <kbd>WASD</kbd> saltar · <kbd>P</kbd> pausa",
      // Math Match-3 — redesigned chrome
      "Hint (−1 move)": "Pista (−1 movimiento)",
      "Backdrop": "Fondo",
      "VIOLET": "VIOLETA",
      "OCEAN": "OCÉANO",
      "EMBER": "BRASA",
      "swap tiles · clear lines that fit the rule": "intercambia fichas · elimina líneas que cumplen la regla",
      "1 · SWAP": "1 · INTERCAMBIA",
      "2 · MATCH": "2 · ALINEA",
      "3 · CLEAR": "3 · ELIMINA",
      "Drag a tile onto a neighbor — or tap two in a row.": "Arrastra una ficha sobre una vecina — o toca dos seguidas.",
      "Line up 3+ whose values all fit the rule (e.g. all even).": "Alinea 3+ cuyos valores cumplan todos la regla (p. ej. todos pares).",
      "The line pops & cascades. Hit the target score.": "La línea estalla & cae en cascada. Alcanza la puntuación objetivo.",
      "Beat the <b>target</b> before <b>moves</b> run out to level up — each level brings a new rule. The <b>?</b> button reveals one playable swap for <b style=\"color:#5cd9ff\">1 move</b>. Right-click a tile to leave a cue mark (<b style=\"color:#ff5c7c\">−25</b>).": "Supera el <b>objetivo</b> antes de quedarte sin <b>movimientos</b> para subir de nivel — cada nivel trae una regla nueva. El botón <b>?</b> revela un intercambio jugable por <b style=\"color:#5cd9ff\">1 movimiento</b>. Clic derecho en una ficha para dejar una marca (<b style=\"color:#ff5c7c\">−25</b>).",
      "Drag or tap to swap · <kbd>H</kbd> hint · <kbd>P</kbd> pause": "Arrastra o toca para intercambiar · <kbd>H</kbd> pista · <kbd>P</kbd> pausa",
      // Math*bert — dynamic bottom-eq labels
      "Math": "Mates",
      "Tiles": "Casillas",
      // Math Invaders — redesigned chrome
      "Deep space": "Espacio profundo",
      "VOID": "VACÍO",
      "NEBULA": "NEBULOSA",
      "AURORA": "AURORA",
      "Formation speed": "Velocidad de formación",
      "UFO frequency": "Frecuencia de ovnis",
      "Background motion": "Movimiento del fondo",
      "Anti-spam speed penalty": "Penalización de velocidad anti-spam",
      "defend Planet Numero from the operation-ships": "defiende el planeta Número de las naves-operación",
      "3 · FIRE": "3 · DISPARA",
      "A formation of math ships drifts down toward you.": "Una formación de naves matemáticas desciende hacia ti.",
      "Type the answer to a ship on the keypad.": "Escribe la respuesta de una nave en el teclado.",
      "Enter vaporizes every ship sharing that value.": "Enter vaporiza todas las naves con ese valor.",
      "type a number · <kbd>↵</kbd> fire · <kbd>P</kbd> pause": "escribe un número · <kbd>↵</kbd> disparar · <kbd>P</kbd> pausa",
      "Type an answer · press <b>Enter</b> to vaporize matching ships!": "¡Escribe una respuesta · pulsa <b>Enter</b> para vaporizar las naves coincidentes!",
      "Clear the formation before it lands. Watch for the <b>UFO mothership</b> — worth <b>500 points</b>, but it only streaks by for a moment. Operations &amp; speed ramp up in <b>⚙ Settings</b>.": "Elimina la formación antes de que aterrice. Vigila la <b>nave nodriza OVNI</b> — vale <b>500 puntos</b>, pero solo pasa un instante. Las operaciones &amp; la velocidad aumentan en <b>⚙ Ajustes</b>.",
      "Keys — <kbd>0–9</kbd> type · <kbd>−</kbd> negative · <kbd>⌫</kbd> delete · <kbd>↵</kbd> fire · <kbd>P</kbd> pause": "Teclas — <kbd>0–9</kbd> escribir · <kbd>−</kbd> negativo · <kbd>⌫</kbd> borrar · <kbd>↵</kbd> disparar · <kbd>P</kbd> pausa",
      // Math Whack-a-Mole — redesigned chrome
      "bonk only the moles that fit the rule": "golpea solo los topos que cumplen la regla",
      "2 · WHACK": "2 · GOLPEA",
      "3 · SPARE": "3 · PERDONA",
      "A rule sets the target: evens, primes, multiples.": "Una regla fija el objetivo: pares, primos, múltiplos.",
      "Click moles whose number matches before they duck.": "Haz clic en los topos cuyo número coincide antes de que se escondan.",
      "Leave the wrong ones — a bad bonk costs a miss.": "Deja los incorrectos — un golpe erróneo cuesta un fallo.",
      "EVENS": "PARES",
      "Letting a <b>correct</b> mole escape also burns a miss. Three misses or the timer hitting zero ends the round — survive the clock to level up into a new rule.": "Dejar escapar un topo <b>correcto</b> también cuesta un fallo. Tres fallos o que el tiempo llegue a cero terminan la ronda — aguanta el reloj para subir a una regla nueva.",
      "Click / tap to whack · <kbd>P</kbd> pause": "Haz clic / toca para golpear · <kbd>P</kbd> pausa",
      // Missile Command — redesigned chrome
      "Cities": "Ciudades",
      "Sky palette": "Paleta del cielo",
      "Ammo per silo": "Munición por silo",
      "shield the cities from the meteor swarm": "protege las ciudades del enjambre de meteoros",
      "1 · AIM": "1 · APUNTA",
      "2 · INTERCEPT": "2 · INTERCEPTA",
      "3 · DEFEND": "3 · DEFIENDE",
      "Move your cursor over an incoming meteor.": "Mueve el cursor sobre un meteoro entrante.",
      "Click — a missile arcs up and blasts at that spot.": "Haz clic — un misil sube y estalla en ese punto.",
      "Keep your 6 cities alive. Chain blasts score big.": "Mantén vivas tus 6 ciudades. Las explosiones en cadena puntúan mucho.",
      "Each silo holds limited ammo and reloads between waves — watch for <b>MIRVs</b> that split midair. Lose all 6 cities and it's over.": "Cada silo tiene munición limitada y recarga entre oleadas — cuidado con los <b>MIRV</b> que se dividen en el aire. Pierde las 6 ciudades y se acabó.",
      "Keys — <kbd>click</kbd> launch · <kbd>A</kbd>/<kbd>S</kbd>/<kbd>D</kbd> pick silo · <kbd>P</kbd> pause": "Teclas — <kbd>clic</kbd> lanzar · <kbd>A</kbd>/<kbd>S</kbd>/<kbd>D</kbd> elegir silo · <kbd>P</kbd> pausa",
      // Math Asteroids + Mathris — redesigned chrome
      "in field": "en juego",
      "Nebula": "Nebulosa",
      "Aim": "Puntería",
      "Asteroid speed": "Velocidad de asteroides",
      "Ops pool": "Operaciones",
      "BLUE": "AZUL",
      "gun down only the rocks that hit the target": "derriba solo las rocas que dan en el objetivo",
      "1 · LOCK": "1 · FIJA",
      "2 · BLAST": "2 · DESTRUYE",
      "3 · SURVIVE": "3 · SOBREVIVE",
      "The HUD shows a target answer each round.": "El panel muestra una respuesta objetivo en cada ronda.",
      "Shoot only rocks whose math equals the target.": "Dispara solo a las rocas cuyo cálculo iguala el objetivo.",
      "Wrong shots & timeouts drain shield → then a life.": "Los disparos erróneos & los tiempos agotados vacían el escudo → luego una vida.",
      "Watch for <b style=\"color:#ffd24d\">★ bonus</b> rocks and <b style=\"color:#ff5c7c\">overloaded</b> chains — defuse them for big points. Drift, rotate, and use <b>hyperspace</b> to escape a tight squeeze.": "Vigila las rocas <b style=\"color:#ffd24d\">★ bonus</b> y las cadenas <b style=\"color:#ff5c7c\">sobrecargadas</b> — desactívalas para muchos puntos. Deriva, gira y usa el <b>hiperespacio</b> para escapar de un aprieto.",
      "Keys — <kbd>↑</kbd> thrust · <kbd>←→</kbd> rotate · <kbd>Space</kbd> fire · <kbd>↓</kbd> hyperspace · <kbd>P</kbd> pause": "Teclas — <kbd>↑</kbd> impulsar · <kbd>←→</kbd> girar · <kbd>Space</kbd> disparar · <kbd>↓</kbd> hiperespacio · <kbd>P</kbd> pausa",
      "<span class=\"kbd\">↑</span> thrust &nbsp; <span class=\"kbd\">←</span><span class=\"kbd\">→</span> rotate &nbsp; <span class=\"kbd\">SPACE</span> fire &nbsp; <span class=\"kbd\">↓</span> hyperspace": "<span class=\"kbd\">↑</span> impulsar &nbsp; <span class=\"kbd\">←</span><span class=\"kbd\">→</span> girar &nbsp; <span class=\"kbd\">SPACE</span> disparar &nbsp; <span class=\"kbd\">↓</span> hiperespacio",
      "click matching boxes · type to defuse": "haz clic en las cajas que coinciden · escribe para desactivar",
      "ANSWER · DEFUSE / MOTHERSHIP": "RESPUESTA · DESACTIVAR / NAVE NODRIZA",
      "type · <kbd>↵</kbd> submit · <kbd>P</kbd> pause": "escribe · <kbd>↵</kbd> enviar · <kbd>P</kbd> pausa",
      "Fall speed": "Velocidad de caída",
      "Rule rotation": "Rotación de reglas",
      "Mothership frequency": "Frecuencia de nave nodriza",
      "SLATE": "PIZARRA",
      "RUST": "ÓXIDO",
      "clear-the-clutter math arcade": "arcade matemático de limpieza",
      "1 · SORT": "1 · CLASIFICA",
      "2 · CLICK": "2 · CLICA",
      "3 · DEFUSE": "3 · DESACTIVA",
      "A rule banner says which falling boxes to clear.": "Un cartel de regla indica qué cajas que caen eliminar.",
      "Click every box that matches the active rule.": "Haz clic en cada caja que cumple la regla activa.",
      "Chains arm a bomb — type its answer to defuse it.": "Las cadenas arman una bomba — escribe su respuesta para desactivarla.",
      "Boxes that touch <b>merge</b> into longer chains; a 6-operand chain arms a 10-second bomb and freezes the field. Defuse for <b style=\"color:#5cd97a\">+200</b>, or let it blow for a penalty. Score starts at <b>200</b> — hit 0 and you're out.": "Las cajas que se tocan <b>se fusionan</b> en cadenas más largas; una cadena de 6 operandos arma una bomba de 10 segundos y congela el campo. Desactívala por <b style=\"color:#5cd97a\">+200</b>, o déjala estallar para una penalización. La puntuación empieza en <b>200</b> — llega a 0 y estás fuera.",
      "Keys — <kbd>click</kbd> destroy · <kbd>0–9</kbd> type · <kbd>↵</kbd> submit · <kbd>⌫</kbd> delete · <kbd>P</kbd> pause": "Teclas — <kbd>clic</kbd> destruir · <kbd>0–9</kbd> escribir · <kbd>↵</kbd> enviar · <kbd>⌫</kbd> borrar · <kbd>P</kbd> pausa"
    }
  };

  const dict = map[lang] || {};
  const dynamic = {
    fr: {
      rules: {
        'EVEN NUMBERS': 'NOMBRES PAIRS',
        'ODD NUMBERS': 'NOMBRES IMPAIRS',
        'MULTIPLES of 3': 'MULTIPLES DE 3',
        'MULTIPLES of 5': 'MULTIPLES DE 5',
        'MULTIPLES OF 2': 'MULTIPLES DE 2',
        'MULTIPLES OF 3': 'MULTIPLES DE 3',
        'MULTIPLES OF 5': 'MULTIPLES DE 5',
        'PRIMES': 'NOMBRES PREMIERS',
        'PRIME NUMBERS': 'NOMBRES PREMIERS',
        'VALUES ≥ 7': 'VALEURS ≥ 7',
        'Eat anything': 'Mangez tout',
        'Eat EVEN numbers': 'Mangez les nombres PAIRS',
        'Eat ODD numbers': 'Mangez les nombres IMPAIRS',
        'Eat MULTIPLES of 3': 'Mangez les MULTIPLES DE 3',
        'Eat MULTIPLES of 5': 'Mangez les MULTIPLES DE 5',
        'Eat PRIMES': 'Mangez les NOMBRES PREMIERS',
        'Eat in ASCENDING order': 'Mangez dans l’ordre CROISSANT',
        'Eat in DESCENDING order': 'Mangez dans l’ordre DÉCROISSANT',
        'DESTROY IF ODD': 'DÉTRUIRE SI IMPAIR',
        'DESTROY IF EVEN': 'DÉTRUIRE SI PAIR',
        'DESTROY IF MULTIPLE OF 3': 'DÉTRUIRE SI MULTIPLE DE 3',
        'DESTROY IF MULTIPLE OF 4': 'DÉTRUIRE SI MULTIPLE DE 4',
        'DESTROY IF MULTIPLE OF 5': 'DÉTRUIRE SI MULTIPLE DE 5',
        'DESTROY IF PRIME': 'DÉTRUIRE SI PREMIER',
        'DESTROY IF RESULT = 0': 'DÉTRUIRE SI RÉSULTAT = 0',
        'DESTROY IF RESULT > 10': 'DÉTRUIRE SI RÉSULTAT > 10',
        'DESTROY IF RESULT > 20': 'DÉTRUIRE SI RÉSULTAT > 20',
        'DESTROY IF RESULT < 5': 'DÉTRUIRE SI RÉSULTAT < 5',
        'DESTROY IF CONTAINS −': 'DÉTRUIRE SI CONTIENT −',
        'DESTROY IF EXACTLY 2 OPERANDS': 'DÉTRUIRE SI EXACTEMENT 2 OPÉRANDES',
        'DESTROY IF EXACTLY 3 OPERANDS': 'DÉTRUIRE SI EXACTEMENT 3 OPÉRANDES',
        'DESTROY IF ≥4 OPERANDS': 'DÉTRUIRE SI ≥4 OPÉRANDES',
        '1 visit exactly — revisit resets': '1 visite exactement — revisiter réinitialise',
        '1 visit per tile': '1 visite par tuile'
      },
      exact: {
        'Best': 'Meilleur',
        'Best Combo': 'Meilleur combo',
        'PLAY AGAIN': 'REJOUER',
        'CONTINUE': 'CONTINUER',
        'KEEP GOING': 'CONTINUER',
        'Start over from level 1': 'Recommencer au niveau 1',
        'Bonus puzzles': 'Énigmes bonus',
        'out of moves!': 'plus de coups !',
        'NEW NUMBERS!': 'NOUVEAUX NOMBRES !',
        'SHUFFLE!': 'MÉLANGE !',
        'HINT  -1 MOVE': 'INDICE  -1 COUP',
        'EAT': 'MANGEZ',
        'Cleared': 'Éliminés',
        'Defused': 'Désamorcées',
        'Kills': 'Victoires',
        'NO AMMO': 'PLUS DE MUNITIONS',
        'BONUS CITY': 'VILLE BONUS',
        'SILO REBUILT': 'SILO RECONSTRUIT',
        'WRONG!': 'FAUX !',
        'ESCAPED!': 'ÉCHAPPÉE !',
        'DEFUSED!': 'DÉSAMORCÉE !',
        'MOTHERSHIP!': 'VAISSEAU-MÈRE !',
        'OVERLOAD!': 'SURCHARGE !',
        'LANDING…': 'ATTERRISSAGE…',
        'ALL CLEAR — LEVEL COMPLETE': 'TOUT EST FAIT — NIVEAU TERMINÉ',
        'wall!': 'mur !',
        'self bite!': 'mordu vous-même !',
        'shrunk away!': 'rétréci jusqu’au bout !',
        'too many misses!': 'trop de ratés !',
        'too many escapes!': 'trop d’échappées !',
        'base destroyed!': 'base détruite !',
        'Fill in all answer boxes first.': 'Remplissez d’abord toutes les cases de réponse.',
        'No more hints! Try checking your math.': 'Plus d’indices ! Revérifiez vos calculs.'
      }
    },
    es: {
      rules: {
        'EVEN NUMBERS': 'NÚMEROS PARES',
        'ODD NUMBERS': 'NÚMEROS IMPARES',
        'MULTIPLES of 3': 'MÚLTIPLOS DE 3',
        'MULTIPLES of 5': 'MÚLTIPLOS DE 5',
        'MULTIPLES OF 2': 'MÚLTIPLOS DE 2',
        'MULTIPLES OF 3': 'MÚLTIPLOS DE 3',
        'MULTIPLES OF 5': 'MÚLTIPLOS DE 5',
        'PRIMES': 'NÚMEROS PRIMOS',
        'PRIME NUMBERS': 'NÚMEROS PRIMOS',
        'VALUES ≥ 7': 'VALORES ≥ 7',
        'Eat anything': 'Come cualquier cosa',
        'Eat EVEN numbers': 'Come números PARES',
        'Eat ODD numbers': 'Come números IMPARES',
        'Eat MULTIPLES of 3': 'Come MÚLTIPLOS DE 3',
        'Eat MULTIPLES of 5': 'Come MÚLTIPLOS DE 5',
        'Eat PRIMES': 'Come NÚMEROS PRIMOS',
        'Eat in ASCENDING order': 'Come en orden ASCENDENTE',
        'Eat in DESCENDING order': 'Come en orden DESCENDENTE',
        'DESTROY IF ODD': 'DESTRUIR SI IMPAR',
        'DESTROY IF EVEN': 'DESTRUIR SI PAR',
        'DESTROY IF MULTIPLE OF 3': 'DESTRUIR SI MÚLTIPLO DE 3',
        'DESTROY IF MULTIPLE OF 4': 'DESTRUIR SI MÚLTIPLO DE 4',
        'DESTROY IF MULTIPLE OF 5': 'DESTRUIR SI MÚLTIPLO DE 5',
        'DESTROY IF PRIME': 'DESTRUIR SI PRIMO',
        'DESTROY IF RESULT = 0': 'DESTRUIR SI RESULTADO = 0',
        'DESTROY IF RESULT > 10': 'DESTRUIR SI RESULTADO > 10',
        'DESTROY IF RESULT > 20': 'DESTRUIR SI RESULTADO > 20',
        'DESTROY IF RESULT < 5': 'DESTRUIR SI RESULTADO < 5',
        'DESTROY IF CONTAINS −': 'DESTRUIR SI CONTIENE −',
        'DESTROY IF EXACTLY 2 OPERANDS': 'DESTRUIR SI EXACTAMENTE 2 OPERANDOS',
        'DESTROY IF EXACTLY 3 OPERANDS': 'DESTRUIR SI EXACTAMENTE 3 OPERANDOS',
        'DESTROY IF ≥4 OPERANDS': 'DESTRUIR SI ≥4 OPERANDOS',
        '1 visit exactly — revisit resets': '1 visita exacta — revisitar reinicia',
        '1 visit per tile': '1 visita por casilla'
      },
      exact: {
        'Best': 'Mejor',
        'Best Combo': 'Mejor combo',
        'PLAY AGAIN': 'JUGAR DE NUEVO',
        'CONTINUE': 'CONTINUAR',
        'KEEP GOING': 'SEGUIR',
        'Start over from level 1': 'Empezar de nuevo desde el nivel 1',
        'Bonus puzzles': 'Puzles extra',
        'out of moves!': 'sin movimientos',
        'NEW NUMBERS!': '¡NUEVOS NÚMEROS!',
        'SHUFFLE!': '¡MEZCLA!',
        'HINT  -1 MOVE': 'PISTA  -1 MOVIMIENTO',
        'EAT': 'COME',
        'Cleared': 'Eliminados',
        'Defused': 'Desarmadas',
        'Kills': 'Bajas',
        'NO AMMO': 'SIN MUNICIÓN',
        'BONUS CITY': 'CIUDAD BONUS',
        'SILO REBUILT': 'SILO RECONSTRUIDO',
        'WRONG!': '¡INCORRECTO!',
        'ESCAPED!': '¡ESCAPÓ!',
        'DEFUSED!': '¡DESARMADA!',
        'MOTHERSHIP!': '¡NAVE NODRIZA!',
        'OVERLOAD!': '¡SOBRECARGA!',
        'LANDING…': 'ATERRIZANDO…',
        'ALL CLEAR — LEVEL COMPLETE': 'TODO LIMPIO — NIVEL COMPLETADO',
        'wall!': '¡pared!',
        'self bite!': '¡te mordiste!',
        'shrunk away!': '¡te encogiste del todo!',
        'too many misses!': '¡demasiados fallos!',
        'too many escapes!': '¡demasiados escapes!',
        'base destroyed!': '¡base destruida!',
        'Fill in all answer boxes first.': 'Primero rellena todas las casillas de respuesta.',
        'No more hints! Try checking your math.': '¡No quedan pistas! Revisa tus cálculos.'
      }
    }
  };
  const reverse = {};
  for (const locale of Object.keys(map)) {
    for (const [key, value] of Object.entries(map[locale])) reverse[value] = key;
  }

  function baseText(value) {
    return reverse[value] || value;
  }

  function dynamicText(value) {
    const pack = dynamic[lang];
    if (!pack) return null;
    if (pack.exact[value]) return pack.exact[value];
    if (pack.rules[value]) return pack.rules[value];

    let match = value.match(/^(\d+\+\s*)(.+)$/);
    if (match && pack.rules[match[2]]) return match[1] + pack.rules[match[2]];

    match = value.match(/^LEVEL (\d+): (.+)$/);
    if (match) {
      const rule = pack.rules[match[2]] || match[2];
      return lang === 'fr' ? `NIVEAU ${match[1]} : ${rule}` : `NIVEL ${match[1]}: ${rule}`;
    }

    match = value.match(/^LEVEL (\d+) CLEAR\s+\+(\d+)$/);
    if (match) {
      return lang === 'fr' ? `NIVEAU ${match[1]} RÉUSSI  +${match[2]}` : `NIVEL ${match[1]} SUPERADO  +${match[2]}`;
    }

    match = value.match(/^LEVEL (\d+)$/);
    if (match) return lang === 'fr' ? `NIVEAU ${match[1]}` : `NIVEL ${match[1]}`;

    match = value.match(/^LEVEL CLEAR\s+\+(.+)$/);
    if (match) return lang === 'fr' ? `NIVEAU RÉUSSI  +${match[1]}` : `NIVEL SUPERADO  +${match[1]}`;

    match = value.match(/^WAVE (\d+)$/);
    if (match) return lang === 'fr' ? `VAGUE ${match[1]}` : `OLEADA ${match[1]}`;

    match = value.match(/^WAVE (\d+)…$/);
    if (match) return lang === 'fr' ? `VAGUE ${match[1]}…` : `OLEADA ${match[1]}…`;

    match = value.match(/^START WAVE (\d+)$/);
    if (match) return lang === 'fr' ? `LANCER LA VAGUE ${match[1]}` : `INICIAR OLEADA ${match[1]}`;

    match = value.match(/^WAVE CLEAR\s+\+(.+)$/);
    if (match) return lang === 'fr' ? `VAGUE RÉUSSIE  +${match[1]}` : `OLEADA SUPERADA  +${match[1]}`;

    match = value.match(/^WAVE (\d+) CLEAR\s+\+(.+)$/);
    if (match) return lang === 'fr' ? `VAGUE ${match[1]} RÉUSSIE  +${match[2]}` : `OLEADA ${match[1]} SUPERADA  +${match[2]}`;

    match = value.match(/^COMBO ×(\d+)!$/);
    if (match) return lang === 'fr' ? `COMBO ×${match[1]} !` : `¡COMBO ×${match[1]}!`;

    match = value.match(/^SPLASH x(\d+)!$/);
    if (match) return lang === 'fr' ? `ÉCRASÉ x${match[1]} !` : `¡APLASTADO x${match[1]}!`;

    match = value.match(/^MISS −(.+)$/);
    if (match) return lang === 'fr' ? `RATÉ −${match[1]}` : `FALLO −${match[1]}`;

    match = value.match(/^SPEED UP! (.+)$/);
    if (match) return lang === 'fr' ? `VITESSE + ! ${match[1]}` : `¡MÁS VELOCIDAD! ${match[1]}`;

    match = value.match(/^NEW RULE: (.+)$/);
    if (match) {
      const rule = pack.rules[match[1]] || match[1];
      return lang === 'fr' ? `NOUVELLE RÈGLE : ${rule}` : `NUEVA REGLA: ${rule}`;
    }

    match = value.match(/^EAT (\d+) MORE!$/);
    if (match) return lang === 'fr' ? `ENCORE ${match[1]} !` : `¡COME ${match[1]} MÁS!`;

    match = value.match(/^EAT (.+)$/);
    if (match) {
      const rule = pack.rules[match[1]] || match[1];
      return lang === 'fr' ? `MANGEZ ${rule}` : `COME ${rule}`;
    }

    match = value.match(/^food (\d+)\/(\d+)\s+·\s+combo ×(\d+)$/);
    if (match) {
      return lang === 'fr'
        ? `repas ${match[1]}/${match[2]}  ·  combo ×${match[3]}`
        : `comida ${match[1]}/${match[2]}  ·  combo ×${match[3]}`;
    }

    match = value.match(/^combo ×(\d+)\s+·\s+best ×(\d+)$/);
    if (match) {
      return lang === 'fr'
        ? `combo ×${match[1]}  ·  meilleur ×${match[2]}`
        : `combo ×${match[1]}  ·  mejor ×${match[2]}`;
    }

    match = value.match(/^L(\d+): (.+)$/);
    if (match) {
      const rule = pack.rules[match[2]] || match[2];
      return lang === 'fr' ? `N${match[1]} : ${rule}` : `N${match[1]}: ${rule}`;
    }

    match = value.match(/^(\d+) visits exactly — revisit resets$/);
    if (match) {
      return lang === 'fr'
        ? `${match[1]} visites exactement — revisiter réinitialise`
        : `${match[1]} visitas exactas — revisitar reinicia`;
    }

    match = value.match(/^(\d+) visits per tile$/);
    if (match) {
      return lang === 'fr' ? `${match[1]} visites par tuile` : `${match[1]} visitas por casilla`;
    }

    match = value.match(/^(\d+)\/(\d+) eaten$/);
    if (match) return lang === 'fr' ? `${match[1]}/${match[2]} mangés` : `${match[1]}/${match[2]} comidos`;

    match = value.match(/^level (\d+) clear$/);
    if (match) return lang === 'fr' ? `niveau ${match[1]} réussi` : `nivel ${match[1]} superado`;

    match = value.match(/^(\d+)\/(\d+) EATEN$/);
    if (match) return lang === 'fr' ? `${match[1]}/${match[2]} MANGÉS` : `${match[1]}/${match[2]} COMIDOS`;

    match = value.match(/^(\d+) days ago$/);
    if (match) return lang === 'fr' ? `il y a ${match[1]} jours` : `hace ${match[1]} días`;

    match = value.match(/^Clue (\d+)$/);
    if (match) return lang === 'fr' ? `Indice ${match[1]}` : `Pista ${match[1]}`;

    match = value.match(/^Level (\d+)( ✓)?$/);
    if (match) return (lang === 'fr' ? `Niveau ${match[1]}` : `Nivel ${match[1]}`) + (match[2] || '');

    // English shows the was/saw pair; each language gets a reversal of its own.
    match = value.match(/^Rounds with the right letters in the wrong order — the was↔saw sequencing signature\. (\d+) letters held at best\. Lower is steadier\.$/);
    if (match) {
      return lang === 'fr'
        ? `Manches avec les bonnes lettres dans le mauvais ordre — l’inversion du type nos↔son. ${match[1]} lettres retenues au mieux. Moins = plus régulier.`
        : `Rondas con las letras correctas en el orden equivocado — la inversión del tipo sol↔los. ${match[1]} letras retenidas como máximo. Menos = más constante.`;
    }

    match = value.match(/^Not quite — check (.+)\.$/);
    if (match) return lang === 'fr' ? `Pas tout à fait — vérifiez ${match[1]}.` : `Casi — revisa ${match[1]}.`;

    return null;
  }

  function tr(value) {
    if (!value || lang === 'en') return baseText(value);
    const key = baseText(value);
    return dict[key] || dynamicText(key) || key;
  }

  I18n.t = tr;

  if (window.CanvasRenderingContext2D) {
    const originalFillText = CanvasRenderingContext2D.prototype.fillText;
    const originalStrokeText = CanvasRenderingContext2D.prototype.strokeText;
    CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
      const translated = typeof text === 'string' ? tr(text) : text;
      if (arguments.length >= 4) return originalFillText.call(this, translated, x, y, maxWidth);
      return originalFillText.call(this, translated, x, y);
    };
    CanvasRenderingContext2D.prototype.strokeText = function (text, x, y, maxWidth) {
      const translated = typeof text === 'string' ? tr(text) : text;
      if (arguments.length >= 4) return originalStrokeText.call(this, translated, x, y, maxWidth);
      return originalStrokeText.call(this, translated, x, y);
    };
  }

  function translateTextNode(node) {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed) return;
    const translated = tr(trimmed);
    if (translated !== trimmed) node.nodeValue = raw.replace(trimmed, translated);
  }

  function translateElement(el) {
    if (!el || el.nodeType !== 1 || el.closest('.lang-switcher')) return;
    // Keyed elements (data-k, data-k-attr) belong to i18n.js: never read or written here. Neither is a
    // whole part of the page marked data-keyed (the card of a game on the design system).
    if (el.hasAttribute('data-k') || el.hasAttribute('data-k-attr') || el.hasAttribute('data-keyed')) return;
    const key = el.getAttribute('data-i18n');
    if (key) {
      const translated = tr(key);
      if (translated !== key && el.innerHTML !== translated) el.innerHTML = translated;
      return;
    }
    if (el.childNodes.length && Array.from(el.childNodes).some((child) => child.nodeType === 1)) {
      const html = el.innerHTML.trim().replace(/\s+/g, ' ');
      const translated = tr(html);
      if (translated !== html) {
        el.innerHTML = translated;
        return;
      }
    }
    for (const attr of ['title', 'aria-label']) {
      if (el.hasAttribute(attr)) el.setAttribute(attr, tr(el.getAttribute(attr)));
    }
    for (const node of el.childNodes) {
      if (node.nodeType === 3) translateTextNode(node);
      else if (node.nodeType === 1) translateElement(node);
    }
  }

  function updateLinks() {
    document.querySelectorAll('a[href]').forEach((a) => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || href === 'LICENSE') return;
      const url = new URL(href, window.location.href);
      if (lang === 'en') url.searchParams.delete('lang');
      else url.searchParams.set('lang', lang);
      a.setAttribute('href', url.pathname.split('/').pop() === '' ? url.pathname + url.search : url.pathname.replace(location.pathname.substring(0, location.pathname.lastIndexOf('/') + 1), '') + url.search);
    });
  }

  // A page on the design system has its own chooser, in its own HTML, and its own plain links.
  const systemPage = () => document.documentElement.hasAttribute('data-system');

  function addSwitcher() {
    if (systemPage() || document.querySelector('.lang-switcher')) return;
    const style = document.createElement('style');
    style.textContent = '.lang-switcher{position:fixed;right:14px;bottom:14px;z-index:9999;display:flex;gap:4px;padding:5px;background:rgba(5,6,20,.78);border:2px solid rgba(255,244,220,.75);border-radius:999px;box-shadow:0 4px 0 rgba(0,0,0,.45);font-family:Fredoka,Arial,sans-serif}.lang-switcher button{border:0;border-radius:999px;padding:6px 9px;background:transparent;color:#fff4dc;font-weight:800;font-size:12px;letter-spacing:.04em;cursor:pointer}.lang-switcher button.active{background:#ffd24d;color:#0a0e1e}.lang-switcher button:focus-visible{outline:2px solid #7ad1ff;outline-offset:2px}';
    document.head.appendChild(style);
    const wrap = document.createElement('div');
    wrap.className = 'lang-switcher';
    wrap.setAttribute('aria-label', 'Language');
    for (const code of supported) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = code.toUpperCase();
      btn.className = code === lang ? 'active' : '';
      btn.addEventListener('click', () => {
        localStorage.setItem('mathArcadeLang', code);
        localStorage.setItem('mathArcadeLangChosen', '1');
        const url = new URL(window.location.href);
        if (code === 'en') url.searchParams.delete('lang');
        else url.searchParams.set('lang', code);
        window.location.href = url.toString();
      });
      wrap.appendChild(btn);
    }
    document.body.appendChild(wrap);
  }

  // The language switcher belongs on the hub and on a game's title / intro / result
  // screens — but NOT during active play. On a game page (has <canvas id="game">),
  // show it only while an .overlay is visible (title, briefing, game-over). The hub
  // has no game canvas, so the switcher is always shown there. Games without an
  // .overlay fall back to always-shown (no regression).
  function updateSwitcherVisibility() {
    const sw = document.querySelector('.lang-switcher');
    if (!sw) return;
    const onGamePage = !!document.querySelector('canvas#game');
    let show = true;
    if (onGamePage) {
      const overlays = document.querySelectorAll('.overlay');
      show = overlays.length === 0 || Array.from(overlays).some((o) => !o.classList.contains('hidden'));
    }
    const display = show ? '' : 'none';
    if (sw.style.display !== display) sw.style.display = display;
  }

  let translating = false;
  function applyTranslations() {
    if (translating) return;
    translating = true;
    document.title = tr(document.title);
    translateElement(document.body);
    if (!systemPage()) updateLinks();
    translating = false;
  }

  document.addEventListener('DOMContentLoaded', () => {
    addSwitcher();
    applyTranslations();
    updateSwitcherVisibility();
    const observer = new MutationObserver(() => applyTranslations());
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    // Cheap, separate observer: re-evaluate switcher visibility when overlays show/hide
    // (a class change on the .overlay) so it disappears during play and returns at game-over.
    const visObserver = new MutationObserver(updateSwitcherVisibility);
    visObserver.observe(document.body, { attributes: true, attributeFilter: ['class'], subtree: true });
  });
})();
