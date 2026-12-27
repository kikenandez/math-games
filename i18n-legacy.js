// The English-keyed dictionary of the pages that have not moved to keyed strings yet.
// Loaded after i18n.js, which decides the language. Each string is keyed on its exact English text, or on an
// element's whole innerHTML when it has child tags; a reverse map built from every language is applied even
// in English, so a translation must never equal a different English text.
(function () {
  const I18n = window.MathArcadeI18n;
  if (!I18n) return;
  const lang = I18n.lang;
  const supported = ['en', 'fr', 'es'];

  // The log page, the last page whose own text is keyed on its English. The 13 games that still load this file
  // have keyed cards and HUDs: for them only the words drawn on the playfield come through here (see `dynamic`).
  const map = {
    fr: {
      'Math Arcade · Local Report': 'Math Arcade · Rapport local',
      'Local Progress Report': 'Rapport de progression local',
      'A browser-only summary of letter recognition and memory practice data saved on this device.': 'Un résumé local des exercices de reconnaissance des lettres et de mémoire enregistrés sur cet appareil.',
      'Back to Arcade': 'Retour à l’arcade',
      'This report is local practice data, not a diagnosis. It can help spot patterns to discuss with a teacher, tutor, or clinician.': 'Ce rapport contient des données d’entraînement locales, pas un diagnostic. Il peut aider à repérer des tendances à discuter avec un enseignant, un tuteur ou un clinicien.',
      'Data stays in this browser unless you use the hub\'s export button.': 'Les données restent dans ce navigateur sauf si vous utilisez le bouton d’export de l’accueil.',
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
      'Score': 'Score'
    },
    es: {
      'Math Arcade · Local Report': 'Math Arcade · Informe local',
      'Local Progress Report': 'Informe de progreso local',
      'A browser-only summary of letter recognition and memory practice data saved on this device.': 'Un resumen local de práctica de memoria y reconocimiento de letras guardado en este dispositivo.',
      'Back to Arcade': 'Volver al arcade',
      'This report is local practice data, not a diagnosis. It can help spot patterns to discuss with a teacher, tutor, or clinician.': 'Este informe contiene datos locales de práctica, no un diagnóstico. Puede ayudar a detectar patrones para comentar con un docente, tutor o clínico.',
      'Data stays in this browser unless you use the hub\'s export button.': 'Los datos permanecen en este navegador salvo que uses el botón de exportación del inicio.',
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
      'Score': 'Puntos'
    }
  };

  const dict = map[lang] || {};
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
