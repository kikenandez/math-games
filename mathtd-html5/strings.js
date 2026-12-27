// Les tours: the game's own strings, added to the shared table (strings.js). French is the source.
// Copied from the copy deck by a script: \u00a0 is a no-break space, \u202f a narrow one.
Object.assign(window.MathArcadeStrings = window.MathArcadeStrings || {}, {
  'td.line': { fr: 'Ramène chaque bulle à 0 avant qu’elle arrive à ta base.', en: 'Bring every bubble down to 0 before it reaches your base.', es: 'Deja cada burbuja en 0 antes de que llegue a tu base.' },
  'td.rule': { fr: 'Chaque bulle montre le nombre qu’elle aura à l’arrivée. Une bulle qui arrive avec le nombre bonus, affiché en haut, rapporte de l’or et rend une vie. Entre deux vagues, tu vois les nombres de la vague suivante et tu peux poser ou vendre des tours. Après cinq vagues, tu passes au niveau suivant.', en: 'Each bubble shows the number it will have on arrival. A bubble that arrives with the bonus number, shown at the top, earns gold and gives a life back. Between waves you see the numbers of the next wave and you can place or sell towers. After five waves you move up a level.', es: 'Cada burbuja muestra el número que tendrá al llegar. Una burbuja que llega con el número bonus, que se ve arriba, da oro y devuelve una vida. Entre dos oleadas ves los números de la siguiente y puedes colocar o vender torres. Tras cinco oleadas pasas al siguiente nivel.' },
  'td.keys': { fr: 'Au clavier\u00a0: <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>, <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> et <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> pour les portes, <kbd>Espace</kbd> pour lancer la vague, <kbd>F</kbd> pour le turbo, <kbd>P</kbd> pour la pause.', en: 'On a keyboard: <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>, <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> and <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> for the gates, <kbd>Space</kbd> to start the wave, <kbd>F</kbd> for turbo, <kbd>P</kbd> to pause.', es: 'Con teclado: <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd>, <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> y <kbd>Z</kbd> <kbd>X</kbd> <kbd>C</kbd> para las puertas, <kbd>Espacio</kbd> para iniciar la oleada, <kbd>F</kbd> para el turbo, <kbd>P</kbd> para la pausa.' },
  'td.st1': { fr: 'Guide', en: 'Steer', es: 'Guía' },
  'td.st1s': { fr: 'Choisis le chemin des bulles aux trois portes. Un détour passe devant plus de tours.', en: 'Choose the bubbles’ path at the three gates. A detour passes more towers.', es: 'Elige el camino de las burbujas en las tres puertas. Un desvío pasa junto a más torres.' },
  'td.st2': { fr: 'Pose', en: 'Place', es: 'Coloca' },
  'td.st2s': { fr: 'Pose des tours qui soustraient ou divisent. Une tour agit sur chaque case du chemin qu’elle touche.', en: 'Place towers that subtract or divide. A tower acts on each square of the path it touches.', es: 'Coloca torres que restan o dividen. Una torre actúa en cada casilla del camino que toca.' },
  'td.st3': { fr: 'Vise 0', en: 'Aim for 0', es: 'Apunta al 0' },
  'td.st3s': { fr: 'À 0 exactement, la bulle éclate. Une bulle qui arrive à ta base avec un autre nombre coûte une vie.', en: 'At exactly 0 the bubble pops. A bubble that reaches your base with another number costs one life.', es: 'Con 0 exacto, la burbuja estalla. Una burbuja que llega a tu base con otro número cuesta una vida.' },
  'td.end': { fr: 'Une bulle est arrivée à ta base\u00a0: c’était ta dernière vie.', en: 'A bubble reached your base: that was your last life.', es: 'Una burbuja ha llegado a tu base: era tu última vida.' },
  'td.gold': { fr: 'Or', en: 'Gold', es: 'Oro' },
  'td.wave': { fr: 'Vague', en: 'Wave', es: 'Oleada' },
  'td.bonus': { fr: 'Nombre bonus', en: 'Bonus number', es: 'Número bonus' },
  'td.next': { fr: 'Vague suivante', en: 'Next wave', es: 'Siguiente oleada' },
  'td.start': { fr: 'Lancer la vague {n}', en: 'Start wave {n}', es: 'Iniciar oleada {n}' },
  'td.running': { fr: 'Vague {n} en cours', en: 'Wave {n} running', es: 'Oleada {n} en curso' },
  'td.turbo': { fr: 'Turbo', en: 'Turbo', es: 'Turbo' },
  'td.set.theme': { fr: 'Prairie\u00a0: {v}', en: 'Meadow: {v}', es: 'Pradera: {v}' },
  'td.set.hint': { fr: 'La difficulté change l’or et les vies du départ. Elle compte à partir de la prochaine partie.', en: 'Difficulty changes the gold and the lives you start with. It applies from the next game.', es: 'La dificultad cambia el oro y las vidas del principio. Se aplica desde la próxima partida.' },
  'td.theme.day': { fr: 'de jour', en: 'by day', es: 'de día' },
  'td.theme.dusk': { fr: 'au crépuscule', en: 'at dusk', es: 'al atardecer' }
});
