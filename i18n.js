(function () {
  const supported = ['en', 'fr', 'es'];
  const params = new URLSearchParams(window.location.search);
  const requested = params.get('lang');
  const stored = localStorage.getItem('mathArcadeLang');
  const chosen = localStorage.getItem('mathArcadeLangChosen') === '1';

  // First language in the browser's own list that the arcade speaks.
  // "fr-CA" and "fr-BE" count as French.
  function browserLang() {
    const nav = window.navigator || {};
    const list = nav.languages && nav.languages.length ? nav.languages : [nav.language];
    for (const tag of list) {
      const code = String(tag || '').toLowerCase().split('-')[0];
      if (supported.includes(code)) return code;
    }
    return null;
  }

  // Order: a ?lang= link, then a language the player picked, then the browser's
  // language, then French (the site's source language). English used to be stored
  // on every first visit, so a stored 'en' only counts as a pick when the switcher
  // (or a link) set it.
  let lang;
  if (supported.includes(requested)) {
    lang = requested;
    localStorage.setItem('mathArcadeLangChosen', '1');
  } else if (supported.includes(stored) && (chosen || stored !== 'en')) {
    lang = stored;
  } else {
    lang = browserLang() || 'fr';
  }
  localStorage.setItem('mathArcadeLang', lang);
  document.documentElement.lang = lang;

  // ---- Keyed strings (strings.js) ----
  // An element with data-k="key" shows the table's text for the active language; the HTML itself carries
  // the French. data-k-html does the same for markup, data-k-attr="aria-label:key;title:key" for attributes.
  // The English-keyed dictionary of the older pages lives in i18n-legacy.js and never touches such an element.
  function table() { return window.MathArcadeStrings || {}; }

  function s(key, vars) {
    const row = table()[key];
    let text = row ? (row[lang] !== undefined ? row[lang] : row.fr) : undefined;
    if (text === undefined) return key;
    if (vars) for (const name in vars) text = text.split('{' + name + '}').join(String(vars[name]));
    // {@name.mathsnake} inside a sentence is another key of the table: a game is named in one place only.
    return text.replace(/\{@([\w.]+)\}/g, (all, other) => s(other));
  }

  // 1 280 in French (a no-break space, U+00A0), 1,280 in English, 1280 in Spanish and 11 111 from five digits.
  function num(value) {
    const n = Math.round(Number(value) || 0);
    const digits = String(Math.abs(n));
    const sign = n < 0 ? '\u2212' : '';
    if (lang === 'es' && digits.length < 5) return sign + digits;
    return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, lang === 'en' ? ',' : '\u00a0');
  }

  // 0,9 s in French and Spanish, 0.9 s in English.
  function seconds(value) {
    const text = (Math.round(Number(value) * 10) / 10).toFixed(1);
    return (lang === 'en' ? text : text.replace('.', ',')) + '\u00a0s';
  }

  const MONTHS = {
    fr: ['janv.', 'f\u00e9vr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'ao\u00fbt', 'sept.', 'oct.', 'nov.', 'd\u00e9c.'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    es: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
  };
  const DAYS = {
    fr: ['aujourd\u2019hui', 'hier'], en: ['today', 'yesterday'], es: ['hoy', 'ayer']
  };

  // "le 14 f\u00e9vr.", "hier", "aujourd'hui"; "14 Feb", "yesterday", "today"; "el 14 feb", "ayer", "hoy".
  function date(value, today) {
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const now = today ? new Date(today) : new Date();
    const day = (x) => Date.UTC(x.getFullYear(), x.getMonth(), x.getDate());
    const ago = Math.round((day(now) - day(d)) / 86400000);
    if (ago === 0 || ago === 1) return DAYS[lang][ago];
    // The year is said only when it is not this one.
    const text = d.getDate() + '\u00a0' + MONTHS[lang][d.getMonth()] + (d.getFullYear() === now.getFullYear() ? '' : '\u00a0' + d.getFullYear());
    return lang === 'fr' ? 'le\u00a0' + text : lang === 'es' ? 'el\u00a0' + text : text;
  }

  function applyKeyed(root) {
    const scope = root || document;
    if (!scope.querySelectorAll) return;
    scope.querySelectorAll('[data-k]').forEach((el) => {
      const text = s(el.getAttribute('data-k'));
      if (el.hasAttribute('data-k-html')) { if (el.innerHTML !== text) el.innerHTML = text; }
      else if (el.textContent !== text) el.textContent = text;
    });
    scope.querySelectorAll('[data-k-attr]').forEach((el) => {
      el.getAttribute('data-k-attr').split(';').forEach((pair) => {
        const at = pair.indexOf(':');
        if (at < 1) return;
        const text = s(pair.slice(at + 1).trim());
        const name = pair.slice(0, at).trim();
        if (el.getAttribute(name) !== text) el.setAttribute(name, text);
      });
    });
  }

  // The language chooser of a page: a radio group of three segments, one tab stop, arrow keys.
  function renderChoosers() {
    document.querySelectorAll('[role=radiogroup] [role=radio][data-lang]').forEach((radio) => {
      const on = radio.getAttribute('data-lang') === lang;
      radio.setAttribute('aria-checked', on ? 'true' : 'false');
      radio.tabIndex = on ? 0 : -1;
    });
  }

  function watchChoosers() {
    document.querySelectorAll('[role=radiogroup]').forEach((group) => {
      const radios = Array.from(group.querySelectorAll('[role=radio][data-lang]'));
      const pick = (radio) => { setLang(radio.getAttribute('data-lang')); radio.focus(); };
      radios.forEach((radio, index) => {
        radio.addEventListener('click', () => pick(radio));
        radio.addEventListener('keydown', (event) => {
          const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
          if (!step) return;
          event.preventDefault();
          pick(radios[(index + step + radios.length) % radios.length]);
        });
      });
    });
    renderChoosers();
  }

  // Remember a pick. A page whose every string is read from the table when it is shown (data-lang-live on
  // <html>) changes in place and tells its own script with a "mathArcadeLang" event; any other page reloads.
  function setLang(code) {
    if (!supported.includes(code)) return;
    localStorage.setItem('mathArcadeLang', code);
    localStorage.setItem('mathArcadeLangChosen', '1');
    const url = new URL(window.location.href);
    if (document.documentElement.hasAttribute('data-lang-live')) {
      lang = code;
      api.lang = code;
      document.documentElement.lang = code;
      if (url.searchParams.has('lang')) { url.searchParams.set('lang', code); history.replaceState(null, '', url.toString()); }
      applyKeyed(document);
      renderChoosers();
      document.dispatchEvent(new CustomEvent('mathArcadeLang', { detail: code }));
      return;
    }
    url.searchParams.set('lang', code);
    window.location.href = url.toString();
  }

  // t() is the legacy English-keyed lookup; i18n-legacy.js replaces it on the pages that still use it.
  const api = { lang, supported, t: (value) => value, s, num, seconds, date, apply: applyKeyed, setLang };
  window.MathArcadeI18n = api;

  document.addEventListener('DOMContentLoaded', () => { applyKeyed(document); watchChoosers(); });
})();
