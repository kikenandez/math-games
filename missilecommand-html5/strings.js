// Les météores: the game's own strings, added to the shared table (strings.js). French is the source.
// Copied from the copy deck by a script: \u00a0 is a no-break space, \u202f a narrow one.
Object.assign(window.MathArcadeStrings = window.MathArcadeStrings || {}, {
  'mc.line': { fr: 'Protège six villes des météores qui tombent.', en: 'Protect six cities from the falling meteors.', es: 'Protege seis ciudades de los meteoritos que caen.' },
  'mc.rule': { fr: 'Tu as trois lanceurs. Leurs missiles sont comptés, et rechargés à chaque vague. Un météore détruit explose à son tour et peut en emporter d’autres. À partir de la vague 3, un météore marqué M se divise en trois. La partie s’arrête quand les six villes sont détruites.', en: 'You have three launchers. Their missiles are counted, and reloaded at each wave. A meteor that is destroyed bursts in turn and can take others with it. From wave 3, a meteor marked M splits into three. The game stops when all six cities are destroyed.', es: 'Tienes tres lanzadores. Sus misiles están contados, y se recargan en cada oleada. Un meteorito destruido estalla a su vez y puede llevarse otros. Desde la oleada 3, un meteorito marcado con una M se divide en tres. La partida termina cuando las seis ciudades están destruidas.' },
  'mc.keys': { fr: 'À la souris ou au doigt\u00a0: clique ou touche l’endroit à viser. Au clavier\u00a0: <kbd>A</kbd>, <kbd>S</kbd> ou <kbd>D</kbd> pour tirer du lanceur de gauche, du milieu ou de droite vers le viseur, <kbd>P</kbd> pour la pause.', en: 'With a mouse or a finger: click or tap where to aim. On a keyboard: <kbd>A</kbd>, <kbd>S</kbd> or <kbd>D</kbd> to fire from the left, middle or right launcher at the crosshair, <kbd>P</kbd> to pause.', es: 'Con ratón o con el dedo: haz clic o toca donde apuntar. Con teclado: <kbd>A</kbd>, <kbd>S</kbd> o <kbd>D</kbd> para disparar desde el lanzador izquierdo, central o derecho hacia la mira, <kbd>P</kbd> para la pausa.' },
  'mc.st1': { fr: 'Vise', en: 'Aim', es: 'Apunta' },
  'mc.st1s': { fr: 'Amène le viseur sur la route d’un météore.', en: 'Bring the crosshair onto a meteor’s path.', es: 'Lleva la mira al camino de un meteorito.' },
  'mc.st2': { fr: 'Tire', en: 'Fire', es: 'Dispara' },
  'mc.st2s': { fr: 'Clique ou touche l’écran\u00a0: un missile part et explose à cet endroit.', en: 'Click or tap the screen: a missile flies up and bursts at that spot.', es: 'Haz clic o toca la pantalla: sale un misil y estalla en ese punto.' },
  'mc.st3': { fr: 'Protège', en: 'Protect', es: 'Protege' },
  'mc.st3s': { fr: 'Tout météore pris dans une explosion disparaît. Garde au moins une ville.', en: 'Any meteor caught in a burst is gone. Keep at least one city.', es: 'Todo meteorito atrapado en una explosión desaparece. Conserva al menos una ciudad.' },
  'mc.end': { fr: 'Les météores ont détruit les six villes.', en: 'The meteors destroyed all six cities.', es: 'Los meteoritos han destruido las seis ciudades.' },
  'mc.wave': { fr: 'Vague', en: 'Wave', es: 'Oleada' },
  'mc.ammo': { fr: 'Missiles', en: 'Missiles', es: 'Misiles' },
  'mc.cities': { fr: 'Villes', en: 'Cities', es: 'Ciudades' },
  'mc.cities.left': { fr: 'Villes debout\u00a0: {n}', en: 'Cities standing: {n}', es: 'Ciudades en pie: {n}' },
  'mc.set.sky': { fr: 'Ciel\u00a0: {v}', en: 'Sky: {v}', es: 'Cielo: {v}' },
  'mc.set.speed': { fr: 'Vitesse des météores\u00a0: {v}', en: 'Meteor speed: {v}', es: 'Velocidad de meteoritos: {v}' },
  'mc.set.rate': { fr: 'Rythme des météores\u00a0: {v}', en: 'Meteor rate: {v}', es: 'Ritmo de meteoritos: {v}' },
  'mc.set.ammo': { fr: 'Missiles par lanceur\u00a0: {v}', en: 'Missiles per launcher: {v}', es: 'Misiles por lanzador: {v}' },
  'mc.set.burst': { fr: 'Taille des explosions\u00a0: {v}', en: 'Burst size: {v}', es: 'Tamaño de explosiones: {v}' },
  'mc.set.hint': { fr: 'Le nombre de missiles par lanceur change à la partie suivante. Les autres réglages agissent tout de suite.', en: 'The number of missiles per launcher changes at the next game. The other settings act at once.', es: 'El número de misiles por lanzador cambia en la partida siguiente. Los demás ajustes actúan enseguida.' },
  'mc.theme.twilight': { fr: 'crépuscule', en: 'twilight', es: 'crepúsculo' },
  'mc.theme.dawn': { fr: 'aube', en: 'dawn', es: 'amanecer' },
  'mc.theme.storm': { fr: 'orage', en: 'storm', es: 'tormenta' }
});
