// Les taupes: the game's own strings, added to the shared table (strings.js). French is the source.
// Copied from the copy deck by a script: \u00a0 is a no-break space, \u202f a narrow one.
Object.assign(window.MathArcadeStrings = window.MathArcadeStrings || {}, {
  'mw.line': { fr: 'Tape les taupes dont le nombre suit la règle du niveau.', en: 'Tap the moles whose number fits the level’s rule.', es: 'Toca los topos cuyo número cumple la regla del nivel.' },
  'mw.rule': { fr: 'Tu as 3 vies. Taper une taupe qui ne suit pas la règle coûte une vie. Laisser redescendre une taupe qui la suit, aussi. Tiens jusqu’à la fin du temps pour passer au niveau suivant\u00a0: la règle change. Taper un trou vide enlève 5 points.', en: 'You have 3 lives. Tapping a mole that does not fit the rule costs a life. So does letting a mole that fits it go back down. Last until the time runs out to reach the next level: the rule changes. Tapping an empty hole takes 5 points away.', es: 'Tienes 3 vidas. Tocar un topo que no cumple la regla cuesta una vida. Dejar que se esconda un topo que la cumple, también. Aguanta hasta que se acabe el tiempo para pasar al siguiente nivel: la regla cambia. Tocar un hoyo vacío quita 5 puntos.' },
  'mw.keys': { fr: 'À la souris\u00a0: clique sur une taupe. Au doigt\u00a0: touche-la. <kbd>P</kbd> pour la pause.', en: 'With a mouse: click a mole. By touch: tap it. <kbd>P</kbd> to pause.', es: 'Con ratón: haz clic en un topo. Con el dedo: tócalo. <kbd>P</kbd> para la pausa.' },
  'mw.st1': { fr: 'Lis', en: 'Read', es: 'Lee' },
  'mw.st1s': { fr: 'La règle est écrite en haut de l’écran\u00a0: nombres pairs, multiples de 3, nombres premiers.', en: 'The rule is written at the top of the screen: even numbers, multiples of 3, prime numbers.', es: 'La regla está escrita arriba en la pantalla: números pares, múltiplos de 3, números primos.' },
  'mw.st2': { fr: 'Tape', en: 'Tap', es: 'Toca' },
  'mw.st2s': { fr: 'Tape les taupes dont le nombre suit la règle, avant qu’elles redescendent.', en: 'Tap the moles whose number fits the rule, before they go back down.', es: 'Toca los topos cuyo número cumple la regla, antes de que se escondan.' },
  'mw.st3': { fr: 'Laisse', en: 'Leave', es: 'Deja' },
  'mw.st3s': { fr: 'Laisse les autres redescendre\u00a0: les taper coûte une vie.', en: 'Let the others go back down: tapping them costs a life.', es: 'Deja que los otros se escondan: tocarlos cuesta una vida.' },
  'mw.end.tapped': { fr: 'Une taupe qui ne suivait pas la règle a coûté la dernière vie.', en: 'A mole that did not fit the rule cost the last life.', es: 'Un topo que no cumplía la regla ha costado la última vida.' },
  'mw.end.away': { fr: 'Une taupe qui suivait la règle est redescendue\u00a0: c’était la dernière vie.', en: 'A mole that fitted the rule went back down: that was the last life.', es: 'Un topo que cumplía la regla se ha escondido: era la última vida.' },
  'mw.box': { fr: 'Règle', en: 'Rule', es: 'Regla' },
  'mw.rule.even': { fr: 'Tape les nombres pairs', en: 'Tap the even numbers', es: 'Toca los números pares' },
  'mw.rule.odd': { fr: 'Tape les nombres impairs', en: 'Tap the odd numbers', es: 'Toca los números impares' },
  'mw.rule.m3': { fr: 'Tape les multiples de 3', en: 'Tap the multiples of 3', es: 'Toca los múltiplos de 3' },
  'mw.rule.m5': { fr: 'Tape les multiples de 5', en: 'Tap the multiples of 5', es: 'Toca los múltiplos de 5' },
  'mw.rule.prime': { fr: 'Tape les nombres premiers', en: 'Tap the prime numbers', es: 'Toca los números primos' },
  'mw.set.light': { fr: 'Lumière\u00a0: {v}', en: 'Light: {v}', es: 'Luz: {v}' },
  'mw.set.speed': { fr: 'Vitesse des taupes\u00a0: {v}', en: 'Speed of the moles: {v}', es: 'Velocidad de los topos: {v}' },
  'mw.set.hint': { fr: 'Plus vite\u00a0: les taupes sortent plus souvent et restent moins longtemps dehors.', en: 'Faster: the moles come out more often and stay out for less time.', es: 'Más rápido: los topos salen más a menudo y se quedan menos tiempo fuera.' },
  'mw.theme.day': { fr: 'jour', en: 'day', es: 'día' },
  'mw.theme.dusk': { fr: 'soir', en: 'dusk', es: 'atardecer' },
  'mw.theme.night': { fr: 'nuit', en: 'night', es: 'noche' }
});
