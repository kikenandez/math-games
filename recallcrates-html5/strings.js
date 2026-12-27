// La caisse: the game's own strings, added to the shared table (strings.js). French is the source.
// Copied from the copy deck by a script: \u00a0 is a no-break space, \u202f a narrow one.
Object.assign(window.MathArcadeStrings = window.MathArcadeStrings || {}, {
  'rc.line': { fr: 'Retiens les lettres de la caisse, puis tape-les dans le même ordre.', en: 'Remember the letters in the crate, then type them in the same order.', es: 'Recuerda las letras de la caja y escríbelas en el mismo orden.' },
  'rc.rule': { fr: 'Tu as trois vies. Une caisse qui touche le sol coûte une vie. Des lettres différentes ou dans un autre ordre aussi. Après deux caisses réussies, la suivante porte une lettre de plus. Regarde bien les lettres qui se ressemblent, comme b, d, p et q.', en: 'You have three lives. A crate that lands costs one. So do different letters, or the same letters in another order. After two crates done, the next one carries one more letter. Look closely at letters that look alike, such as b, d, p and q.', es: 'Tienes tres vidas. Una caja que toca el suelo cuesta una vida. Unas letras distintas o en otro orden, también. Tras dos cajas conseguidas, la siguiente lleva una letra más. Fíjate bien en las letras que se parecen, como b, d, p y q.' },
  'rc.keys': { fr: 'Au clavier\u00a0: les lettres pour écrire, <kbd>Retour arrière</kbd> pour effacer, <kbd>Entrée</kbd> pour valider, <kbd>Échap</kbd> pour la pause.', en: 'On a keyboard: the letter keys to write, <kbd>Backspace</kbd> to delete, <kbd>Enter</kbd> to confirm, <kbd>Esc</kbd> to pause.', es: 'Con teclado: las letras para escribir, <kbd>Retroceso</kbd> para borrar, <kbd>Intro</kbd> para confirmar, <kbd>Esc</kbd> para la pausa.' },
  'rc.st1': { fr: 'Regarde', en: 'Watch', es: 'Mira' },
  'rc.st1s': { fr: 'La caisse s’ouvre un instant sur quelques lettres.', en: 'The crate opens on a few letters for a moment.', es: 'La caja se abre un momento y enseña unas letras.' },
  'rc.st2': { fr: 'Retiens', en: 'Remember', es: 'Recuerda' },
  'rc.st2s': { fr: 'Elle se referme et descend. Garde les lettres en tête.', en: 'It shuts and comes down. Keep the letters in mind.', es: 'Se cierra y baja. Guarda las letras en la cabeza.' },
  'rc.st3': { fr: 'Tape', en: 'Type', es: 'Escribe' },
  'rc.st3s': { fr: 'Tape les lettres au clavier, dans le même ordre, avant que la caisse touche le sol.', en: 'Type the letters on the keyboard, in the same order, before the crate lands.', es: 'Escribe las letras con el teclado, en el mismo orden, antes de que la caja toque el suelo.' },
  'rc.end.drop': { fr: 'La caisse a touché le sol avant la fin\u00a0: c’était ta dernière vie.', en: 'The crate landed before the end: that was your last life.', es: 'La caja ha tocado el suelo antes del final: era tu última vida.' },
  'rc.end.order': { fr: 'C’étaient les bonnes lettres, dans un autre ordre\u00a0: c’était ta dernière vie.', en: 'Those were the right letters, in another order: that was your last life.', es: 'Eran las letras buenas, en otro orden: era tu última vida.' },
  'rc.end.letters': { fr: 'Les lettres tapées n’étaient pas celles de la caisse\u00a0: c’était ta dernière vie.', en: 'The letters typed were not the crate’s: that was your last life.', es: 'Las letras escritas no eran las de la caja: era tu última vida.' },
  'rc.span': { fr: 'Lettres', en: 'Letters', es: 'Letras' },
  'rc.type': { fr: 'Tape ce que tu as vu', en: 'Type what you saw', es: 'Escribe lo que has visto' },
  'rc.hint': { fr: '<kbd>Retour arrière</kbd> efface la dernière lettre', en: '<kbd>Backspace</kbd> deletes the last letter', es: '<kbd>Retroceso</kbd> borra la última letra' },
  'rc.set.age': { fr: 'Âge de l’enfant\u00a0: {v}', en: 'Child’s age: {v}', es: 'Edad del niño: {v}' },
  'rc.set.theme': { fr: 'Chapiteau\u00a0: {v}', en: 'Big top: {v}', es: 'Carpa: {v}' },
  'rc.age.n': { fr: '{n}\u00a0ans', en: '{n}', es: '{n}\u00a0años' },
  'rc.age.none': { fr: 'non indiqué', en: 'not given', es: 'sin indicar' },
  'rc.theme.day': { fr: 'de jour', en: 'by day', es: 'de día' },
  'rc.theme.night': { fr: 'de nuit', en: 'by night', es: 'de noche' }
});
