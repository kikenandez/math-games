// The words the games draw on their playfields, in French and Spanish, keyed on the English a game writes.
// Loaded after i18n.js, which decides the language, by the games whose drawn words are not yet in their own
// keyed table. It changes nothing in the page itself: cards, HUDs and titles are keyed (strings.js).
(function () {
  const I18n = window.MathArcadeI18n;
  if (!I18n) return;
  const lang = I18n.lang;

  // The words the games draw on their playfields. Every string a game hands to fillText or strokeText is looked
  // up here: `exact` for whole strings, `rules` for the rule names inside a banner, and the patterns of
  // dynamicText() for strings with a number in them. French follows the site's conventions: tu, a narrow no-break
  // space (\u202f) before ! and ?, a no-break space (\u00a0) before a colon, and no word that marks the player.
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
        'VALUES ≥ 7': 'NOMBRES ≥ 7'
      },
      exact: {
        // La balance
        'BALANCED': 'EN ÉQUILIBRE',
        '↑ TOO LIGHT': '↑ TROP LÉGER',
        '↓ TOO HEAVY': '↓ TROP LOURD',
        // Le vaisseau
        'BOOM  −50': 'BOUM  −50',
        'collision!': 'COLLISION\u202f!',
        'OVERLOAD!': 'SURCHARGE\u202f!',
        'TIME’S UP  −50': 'TEMPS ÉCOULÉ  −50',
        'time expired': 'TEMPS ÉCOULÉ',
        'shield depleted': 'BOUCLIER À 0',
        'OTHER NUMBER  −25': 'AUTRE NOMBRE  −25',
        // La pyramide
        'SSSS!': 'SSSS\u202f!',
        'snake got you!': 'LE SERPENT\u202f!',
        'squashed by ball!': 'UNE BOULE\u202f!',
        'RESET': 'À REFAIRE',
        '+50  BALANCED': '+50  À 0',
        'UNBALANCED': 'N’EST PLUS À 0',
        '+1  NEW': '+1  NOUVEAU',
        '−1  NEW': '−1  NOUVEAU',
        // La grenouille
        'TIME’S UP!': 'TEMPS ÉCOULÉ\u202f!',
        'swept off!': 'EMPORTÉE\u202f!',
        'squashed!': 'ÉCRASÉE\u202f!',
        'SPLASH!': 'PLOUF\u202f!',
        'FINISH': 'ARRIVÉE',
        // Les tuiles
        'NEW NUMBERS!': 'NOUVEAUX NOMBRES\u202f!',
        'SHUFFLE!': 'MÉLANGE\u202f!',
        'out of moves!': 'PLUS DE COUPS\u202f!',
        // L’usine
        'DRONE HIT!': 'DRONE TOUCHÉ\u202f!',
        'DEFUSED!': 'DÉSAMORCÉE\u202f!',
        'LANDING…': 'SE POSE…',
        // Le serpent
        'wall!': 'MUR\u202f!',
        'self bite!': 'QUEUE MORDUE\u202f!',
        'shrunk away!': 'DISPARU\u202f!',
        'SHRINKS!': 'IL RÉTRÉCIT\u202f!',
        // Les tours
        'TOP': 'HAUT',
        'MID': 'MIL',
        'BOT': 'BAS',
        'ONLY BETWEEN WAVES!': 'ENTRE DEUX VAGUES\u202f!',
        'NEED GOLD!': 'PAS ASSEZ D’OR\u202f!',
        'PERFECT + BONUS  +1 LIFE +15g': 'PARFAIT + BONUS  +1 VIE +15g',
        'PERFECT  +10g': 'PARFAIT  +10g',
        'base destroyed!': 'BASE DÉTRUITE\u202f!',
        'POP!  +10g': 'POP\u202f!  +10g',
        // Les taupes
        'ESCAPED!': 'ÉCHAPPÉE\u202f!',
        '−1 LIFE': '−1 VIE',
        'NO LIVES LEFT': 'PLUS DE VIES',
        // Les météores
        'LAUNCHER REBUILT': 'LANCEUR RÉPARÉ',
        'NO MISSILES': 'PLUS DE MISSILES',
        'BONUS CITY': 'VILLE BONUS',
        // Les parachutistes
        'RESCUE': 'SECOURS',
        'LEVEL CLEAR': 'NIVEAU RÉUSSI',
        'LEVEL CLEAR!': 'NIVEAU RÉUSSI\u202f!',
        'Next briefing incoming': 'Niveau suivant',
        'RESCUE +20!': 'SAUVÉ +20\u202f!',
        'BOOM +50!': 'BOUM +50\u202f!',
        'HIT +10': 'TOUCHÉ +10',
        '−1 LIFE  −30': '−1 VIE  −30',
        '−1 LIFE  −15': '−1 VIE  −15',
        'POP!': 'POP\u202f!',
        'CLANG!': 'CLANG\u202f!',
        'SPLAT +10': 'SPLATCH +10',
        'CRUSH!': 'ÉCRASÉ\u202f!',
        'TRUCK DOWN!': 'CAMION TOUCHÉ\u202f!'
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
        'VALUES ≥ 7': 'NÚMEROS ≥ 7'
      },
      exact: {
        // La balance
        'BALANCED': 'EN EQUILIBRIO',
        '↑ TOO LIGHT': '↑ FALTA PESO',
        '↓ TOO HEAVY': '↓ SOBRA PESO',
        // Le vaisseau
        'BOOM  −50': 'BUM  −50',
        'collision!': '¡COLISIÓN!',
        'OVERLOAD!': '¡SOBRECARGA!',
        'TIME’S UP  −50': 'TIEMPO AGOTADO  −50',
        'time expired': 'TIEMPO AGOTADO',
        'shield depleted': 'ESCUDO A 0',
        'OTHER NUMBER  −25': 'OTRO NÚMERO  −25',
        // La pyramide
        'SSSS!': '¡SSSS!',
        'snake got you!': '¡LA SERPIENTE!',
        'squashed by ball!': '¡UNA BOLA!',
        'RESET': 'A REPETIR',
        '+50  BALANCED': '+50  A 0',
        'UNBALANCED': 'YA NO ESTÁ A 0',
        '+1  NEW': '+1  NUEVO',
        '−1  NEW': '−1  NUEVO',
        // La grenouille
        'TIME’S UP!': '¡SE ACABÓ EL TIEMPO!',
        'swept off!': '¡ARRASTRADA!',
        'squashed!': '¡APLASTADA!',
        'SPLASH!': '¡AL AGUA!',
        'FINISH': 'META',
        // Les tuiles
        'NEW NUMBERS!': '¡NUEVOS NÚMEROS!',
        'SHUFFLE!': '¡MEZCLA!',
        'out of moves!': '¡SIN JUGADAS!',
        // L’usine
        'DRONE HIT!': '¡DRON TOCADO!',
        'DEFUSED!': '¡DESACTIVADA!',
        'LANDING…': 'SE POSA…',
        // Le serpent
        'wall!': '¡MURO!',
        'self bite!': '¡COLA MORDIDA!',
        'shrunk away!': '¡DESAPARECE!',
        'SHRINKS!': '¡SE ENCOGE!',
        // Les tours
        'TOP': 'SUP',
        'MID': 'CEN',
        'BOT': 'INF',
        'ONLY BETWEEN WAVES!': '¡SOLO ENTRE OLEADAS!',
        'NEED GOLD!': '¡FALTA ORO!',
        'PERFECT + BONUS  +1 LIFE +15g': 'PERFECTO + BONUS  +1 VIDA +15g',
        'PERFECT  +10g': 'PERFECTO  +10g',
        'base destroyed!': '¡BASE DESTRUIDA!',
        'POP!  +10g': '¡POP!  +10g',
        // Les taupes
        'ESCAPED!': '¡SE ESCAPÓ!',
        '−1 LIFE': '−1 VIDA',
        'NO LIVES LEFT': 'SIN VIDAS',
        // Les météores
        'LAUNCHER REBUILT': 'LANZADOR REPARADO',
        'NO MISSILES': 'SIN MISILES',
        'BONUS CITY': 'CIUDAD BONUS',
        // Les parachutistes
        'RESCUE': 'RESCATE',
        'LEVEL CLEAR': 'NIVEL SUPERADO',
        'LEVEL CLEAR!': '¡NIVEL SUPERADO!',
        'Next briefing incoming': 'Siguiente nivel',
        'RESCUE +20!': '¡A SALVO +20!',
        'BOOM +50!': '¡BUM +50!',
        'HIT +10': 'TOCADO +10',
        '−1 LIFE  −30': '−1 VIDA  −30',
        '−1 LIFE  −15': '−1 VIDA  −15',
        'POP!': '¡POP!',
        'CLANG!': '¡CLANG!',
        'SPLAT +10': 'PLAF +10',
        'CRUSH!': '¡APLASTADO!',
        'TRUCK DOWN!': '¡CAMIÓN TOCADO!'
      }
    }
  };
  function dynamicText(value) {
    const pack = dynamic[lang];
    if (!pack) return null;
    if (pack.exact[value]) return pack.exact[value];
    if (pack.rules[value]) return pack.rules[value];
    const fr = lang === 'fr';
    const rule = (label) => pack.rules[label] || label;
    const dec = (n) => String(n).replace('.', ',');
    let m;

    // Levels, rounds and waves
    if ((m = value.match(/^LEVEL (\d+)$/))) return fr ? `NIVEAU ${m[1]}` : `NIVEL ${m[1]}`;
    if ((m = value.match(/^LEVEL (\d+): (.+)$/))) return fr ? `NIVEAU ${m[1]}\u00a0: ${rule(m[2])}` : `NIVEL ${m[1]}: ${rule(m[2])}`;
    if ((m = value.match(/^LEVEL (\d+) CLEAR$/))) return fr ? `NIVEAU ${m[1]} RÉUSSI` : `NIVEL ${m[1]} SUPERADO`;
    if ((m = value.match(/^LEVEL (\d+) CLEAR {2}\+(\d+)$/))) return fr ? `NIVEAU ${m[1]} RÉUSSI  +${m[2]}` : `NIVEL ${m[1]} SUPERADO  +${m[2]}`;
    if ((m = value.match(/^LEVEL UP {2}\+(\d+g)$/))) return fr ? `NIVEAU SUIVANT  +${m[1]}` : `SIGUIENTE NIVEL  +${m[1]}`;
    if ((m = value.match(/^ROUND CLEAR {2}\+(\d+)$/))) return fr ? `MANCHE RÉUSSIE  +${m[1]}` : `RONDA SUPERADA  +${m[1]}`;
    if ((m = value.match(/^WAVE (\d+)$/))) return fr ? `VAGUE ${m[1]}` : `OLEADA ${m[1]}`;
    if ((m = value.match(/^WAVE (\d+) {2}\+(\d+g)$/))) return fr ? `VAGUE ${m[1]}  +${m[2]}` : `OLEADA ${m[1]}  +${m[2]}`;
    if ((m = value.match(/^WAVE CLEAR {2}\+(\d+g?)$/))) return fr ? `VAGUE RÉUSSIE  +${m[1]}` : `OLEADA SUPERADA  +${m[1]}`;
    if ((m = value.match(/^WAVE (\d+) CLEAR {2}\+(\d+)$/))) return fr ? `VAGUE ${m[1]} RÉUSSIE  +${m[2]}` : `OLEADA ${m[1]} SUPERADA  +${m[2]}`;

    // Rules and counts
    if ((m = value.match(/^NEW RULE: (.+)$/))) return fr ? `NOUVELLE RÈGLE\u00a0: ${rule(m[1])}` : `NUEVA REGLA: ${rule(m[1])}`;
    if ((m = value.match(/^BONUS NUMBER {2}(.+)$/))) return fr ? `NOMBRE BONUS  ${m[1]}` : `NÚMERO BONUS  ${m[1]}`;
    if ((m = value.match(/^BONUS {2}(.+) {2}\+1 LIFE \+(\d+g)$/))) return fr ? `BONUS  ${m[1]}  +1 VIE +${m[2]}` : `BONUS  ${m[1]}  +1 VIDA +${m[2]}`;
    if ((m = value.match(/^(\d+)\/(\d+) EATEN$/))) return fr ? `${m[1]}/${m[2]} MANGÉS` : `${m[1]}/${m[2]} COMIDOS`;
    if ((m = value.match(/^EAT (\d+) MORE!$/))) return fr ? `ENCORE ${m[1]} À MANGER\u202f!` : (m[1] === '1' ? '¡FALTA 1!' : `¡FALTAN ${m[1]}!`);
    if ((m = value.match(/^Clue (\d+)$/))) return fr ? `Indice ${m[1]}` : `Pista ${m[1]}`;
    if ((m = value.match(/^GATE (\d+): (TOP|MID|BOT)$/))) {
      const where = { TOP: ['HAUT', 'ARRIBA'], MID: ['MILIEU', 'CENTRO'], BOT: ['BAS', 'ABAJO'] }[m[2]];
      return fr ? `PORTE ${m[1]}\u00a0: ${where[0]}` : `PUERTA ${m[1]}: ${where[1]}`;
    }
    if ((m = value.match(/^SABOTAGE (\d+)\/4$/))) return fr ? value : `SABOTAJE ${m[1]}/4`;

    // What a shot, a click or a landing did
    if ((m = value.match(/^COMBO ×(\d+)!$/))) return fr ? `COMBO ×${m[1]}\u202f!` : `¡COMBO ×${m[1]}!`;
    if ((m = value.match(/^MID-AIR COMBO \+(\d+)!$/))) return fr ? `COMBO EN L’AIR +${m[1]}\u202f!` : `¡COMBO EN EL AIRE +${m[1]}!`;
    if ((m = value.match(/^\+(\d+) {2}×(\d+)!$/))) return fr ? `+${m[1]}  ×${m[2]}\u202f!` : `¡+${m[1]}  ×${m[2]}!`;
    if ((m = value.match(/^CHAIN ×(\d+) {2}\+(\d+)$/))) return fr ? `CHAÎNE ×${m[1]}  +${m[2]}` : `CADENA ×${m[1]}  +${m[2]}`;
    if ((m = value.match(/^PERFECT! \+(\d+)$/))) return fr ? `PARFAIT\u202f! +${m[1]}` : `¡PERFECTO! +${m[1]}`;
    if ((m = value.match(/^SPLASH ×(\d+)!$/))) return fr ? `ÉCRASÉS ×${m[1]}\u202f!` : `¡APLASTADOS ×${m[1]}!`;
    if ((m = value.match(/^DEFUSED \+(\d+)$/))) return fr ? `DÉSAMORCÉ +${m[1]}` : `DESACTIVADA +${m[1]}`;
    if ((m = value.match(/^BOOM −(\d+)$/))) return fr ? `BOUM −${m[1]}` : `BUM −${m[1]}`;
    if ((m = value.match(/^SOLD {2}\+(\d+g)$/))) return fr ? `VENDUE  +${m[1]}` : `VENDIDA  +${m[1]}`;
    if ((m = value.match(/^−1 LIFE {2}\(BUBBLE AT (-?\d+)\)$/))) return fr ? `−1 VIE  (BULLE À ${m[1]})` : `−1 VIDA  (BURBUJA EN ${m[1]})`;
    if ((m = value.match(/^HINT {2}−(\d+) MOVE$/))) return fr ? `INDICE  −${m[1]} COUP` : `PISTA  −${m[1]} JUGADA`;
    if ((m = value.match(/^SPEED UP! ([\d.]+)×$/))) return fr ? `PLUS VITE\u202f! ×${dec(m[1])}` : `¡MÁS RÁPIDO! ×${dec(m[1])}`;
    if ((m = value.match(/^\+(\d+)s$/))) return `+${m[1]}\u00a0s`;

    return null;
  }

  function tr(value) {
    if (!value || lang === 'en') return value;
    return dynamicText(value) || value;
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
})();
