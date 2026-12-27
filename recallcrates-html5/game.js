// =====================================================================
// RECALL CRATES — Retro Arcade Dyslexia Screener (Phase 2)
// Circus cargo shell: a crate of letters opens briefly, snaps shut, and
// falls. Type the letters back IN ORDER before it lands.
// Trains + measures: phonological / visual working memory (max span) and
// SEQUENCING — right letters in the wrong order (the was/saw signature).
// All metrics stay local on the player's machine (no network).
// Companion to PARATROOPERS + LETTER WHACK. Cards and HUD are in the string table (strings.js).
// =====================================================================

(() => {
  const i18n = window.MathArcadeI18n;
  const shell = window.MathArcadeShell;
  const tx = (key, vars) => i18n.s(key, vars);

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener('resize', resize);
  resize();

  // The words of the cards and of the HUD come from the string table (strings.js and this game's own). The
  // words drawn on the playfield keep a small table of their own until the in-play text is rewritten.
  const CANVAS = {
    en: { watch: 'WATCH…', recall: 'NOW TYPE!', correct: 'PERFECT!', orderErr: 'OTHER ORDER', wrong: 'OTHER LETTERS', dropped: 'DROPPED!' },
    fr: { watch: 'REGARDE…', recall: 'TAPE\u202f!', correct: 'PARFAIT\u202f!', orderErr: 'AUTRE ORDRE', wrong: 'AUTRES LETTRES', dropped: 'TOMBÉE\u202f!' },
    es: { watch: 'MIRA…', recall: '¡ESCRIBE!', correct: '¡PERFECTO!', orderErr: 'OTRO ORDEN', wrong: 'OTRAS LETRAS', dropped: '¡CAYÓ!' },
  };
  const drawn = (key) => (CANVAS[i18n.lang] || CANVAS.fr)[key];

  const GAME_ID = 'recallcrates';
  const TWEAKS = /*EDITMODE-BEGIN*/{
    "difficulty": "normal",
    "age": "",
    "theme": "day"
  }/*EDITMODE-END*/;
  window.MathArcadeStorage?.hydrateSettings(GAME_ID, TWEAKS);

  // ===== Letter pool (reversal-prone letters seeded in for the dyslexia signal) =====
  const REVERSAL_CORE = ['b', 'd', 'p', 'q'];
  const POOL = ['b', 'd', 'p', 'q', 'a', 'e', 'o', 's', 'm', 'n', 'u', 'w', 't', 'r', 'k', 'f'];

  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Build a string of `len` letters, biased so ~half include a reversal letter
  // and avoiding immediate repeats (cleaner sequencing signal).
  function makeSequence(len) {
    const out = [];
    while (out.length < len) {
      let c;
      if (Math.random() < 0.5) c = choice(REVERSAL_CORE);
      else c = choice(POOL);
      if (out.length && out[out.length - 1] === c) continue;
      out.push(c);
    }
    return out;
  }

  // Circus crate colour schemes.
  const CRATE_PALETTES = [
    { body: '#e2434b', band: '#ffd24d', edge: '#7a1226' },
    { body: '#3a8ad9', band: '#ffd24d', edge: '#143a63' },
    { body: '#1fa97e', band: '#ff8a3d', edge: '#0d4d39' },
    { body: '#8a4fa3', band: '#5cd97a', edge: '#3d1f4d' },
  ];

  const state = {
    phase: 'title',                       // title | watch | recall | resolve | level_clear | game_over
    paused: false,                        // a card is up over a run: "Pause", or the settings
    nextTimer: 0,                         // seconds before the next crate, after one is done
    submitTimer: 0,                       // seconds before a full row of letters is checked
    lastReason: 'drop',                   // what took the last life: drop | order | wrong
    score: 0,
    best: parseInt(localStorage.getItem('recallcrates_best') || '0', 10) || 0,
    level: 1,
    span: 2,
    misses: 0,
    maxMisses: 3,
    seq: [],
    typed: [],
    crate: null,                          // { x, y, vy, lidOpen, palette, shake }
    watchTimer: 0,
    elapsed: 0,
    floaters: [],
    particles: [],
    shake: 0, shakeX: 0, shakeY: 0,
  };

  // ===== Detection metrics (local only) =====
  const metrics = newMetrics();
  function newMetrics() {
    return {
      rounds: 0, correct: 0,
      orderErrors: 0,        // all letters present but wrong order (transposition)
      wrongLetters: 0,       // wrong/missing letters
      drops: 0,              // crate landed before submit
      maxSpan: 0,            // longest sequence reproduced exactly
      spanAttempts: {},      // span -> {ok, fail}
    };
  }
  function recordSpan(len, ok) {
    const s = metrics.spanAttempts[len] || { ok: 0, fail: 0 };
    if (ok) { s.ok++; if (len > metrics.maxSpan) metrics.maxSpan = len; } else s.fail++;
    metrics.spanAttempts[len] = s;
  }
  function saveMetrics() {
    const summary = {
      date: new Date().toISOString(),
      lang: i18n.lang,
      age: TWEAKS.age || null,
      level: state.level,
      score: state.score,
      rounds: metrics.rounds,
      correct: metrics.correct,
      orderErrors: metrics.orderErrors,
      wrongLetters: metrics.wrongLetters,
      drops: metrics.drops,
      maxSpan: metrics.maxSpan,
      transpositionRate: metrics.rounds ? +(metrics.orderErrors / metrics.rounds).toFixed(3) : 0,
    };
    try {
      const key = 'dyslexiaScreening.recallcrates';
      const store = JSON.parse(localStorage.getItem(key) || '{"history":[]}');
      store.lastSession = summary;
      store.history = (store.history || []).concat([summary]).slice(-50);
      localStorage.setItem(key, JSON.stringify(store));
    } catch (e) { /* storage unavailable — game still playable */ }
    return summary;
  }
  window.DyslexiaScreening = window.DyslexiaScreening || {};
  window.DyslexiaScreening.recallcrates = () => {
    try { return JSON.parse(localStorage.getItem('dyslexiaScreening.recallcrates') || 'null'); }
    catch (e) { return null; }
  };
  // Lightweight read-only state probe (used by automated checks; harmless in play).
  window.__rc = () => ({ phase: state.phase, seq: state.seq.slice(), typed: state.typed.slice(), span: state.span, misses: state.misses });

  // ===== Flow =====
  function startGame() {
    state.phase = 'watch';
    state.score = 0;
    state.level = 1;
    state.span = 2;
    state.misses = 0;
    state.paused = false;
    Object.assign(metrics, newMetrics());
    shell.hideCard();
    startRound();
  }

  // Watch duration scales with span and difficulty (more letters -> longer peek).
  function watchDuration(len) {
    let base = 0.7 + len * 0.55;
    if (TWEAKS.difficulty === 'easy') base *= 1.4;
    if (TWEAKS.difficulty === 'hard') base *= 0.7;
    return base;
  }
  // Recall window (seconds) the child has to type before the crate lands.
  // Scales with span so longer strings get proportionally more time.
  function recallBudget(len) {
    let secs = 2.6 + len * 1.5;
    if (TWEAKS.difficulty === 'easy') secs *= 1.45;
    if (TWEAKS.difficulty === 'hard') secs *= 0.7;
    return secs;
  }

  function startRound() {
    state.seq = makeSequence(state.span);
    state.typed = [];
    state.nextTimer = 0;
    state.submitTimer = 0;
    state.phase = 'watch';
    state.watchTimer = watchDuration(state.span);
    state.crate = {
      x: W / 2,
      y: Math.max(150, H * 0.28),
      vy: 0,
      lidOpen: 1,                 // 1 = open (letters visible), 0 = shut
      palette: choice(CRATE_PALETTES),
      shake: 0,
      startY: 0,                  // set when the crate starts falling
    };
    updateHUD();
    updateAnswerDisplay();
    showFloaterCenter(drawn('watch'), '#5cd9ff', -H * 0.12);
  }

  function beginRecall() {
    state.phase = 'recall';
    state.crate.lidOpen = 0;
    state.crate.startY = state.crate.y;
    // Constant velocity so the crate lands in exactly recallBudget seconds.
    const dist = groundY() - state.crate.y;
    state.crate.vy = dist / recallBudget(state.seq.length);
    showFloaterCenter(drawn('recall'), '#ffd24d', -H * 0.12);
  }

  function groundY() { return H * 0.82; }

  function resolveRound(reason) {
    // reason: 'correct' | 'order' | 'wrong' | 'drop'
    metrics.rounds++;
    const len = state.seq.length;
    if (reason === 'correct') {
      metrics.correct++;
      recordSpan(len, true);
      const pts = 60 + len * 20 + state.level * 10;
      state.score += pts;
      burstAt(state.crate.x, state.crate.y, '#5cd97a');
      showFloaterCenter(`${drawn('correct')}  +${pts}`, '#5cd97a', -H * 0.12);
      state.level++;
      // Grow span every 2 levels, capped at 6.
      if (state.level % 2 === 1) state.span = Math.min(6, state.span + 1);
      state.phase = 'level_clear';
      state.nextTimer = 1.1;
      return;
    }
    // Failures
    recordSpan(len, false);
    if (reason === 'order') { metrics.orderErrors++; showFloaterCenter(drawn('orderErr'), '#ff8a3d', -H * 0.12); }
    else if (reason === 'wrong') { metrics.wrongLetters++; showFloaterCenter(drawn('wrong'), '#ff5c7c', -H * 0.12); }
    else { metrics.drops++; showFloaterCenter(drawn('dropped'), '#ff5c7c', -H * 0.12); }
    burstAt(state.crate.x, state.crate.y, '#ff5c7c');
    state.shake = Math.min(0.5, state.shake + 0.3);
    state.misses++;
    updateHUD();
    if (state.misses >= state.maxMisses) { gameOver(reason); return; }
    state.phase = 'level_clear';
    state.nextTimer = 1.1;
  }

  // Compare typed vs seq; classify the error type for the dyslexia signal.
  function classifyAttempt() {
    const a = state.typed, b = state.seq;
    const exact = a.length === b.length && a.every((c, i) => c === b[i]);
    if (exact) return 'correct';
    // Same multiset (all right letters) but wrong order => transposition.
    const sortedEq = a.length === b.length &&
      a.slice().sort().join('') === b.slice().sort().join('');
    if (sortedEq) return 'order';
    return 'wrong';
  }

  function submitAttempt() {
    if (state.phase !== 'recall') return;
    if (state.typed.length === 0) return;
    resolveRound(classifyAttempt());
  }

  // ===== Input =====
  function pressLetter(ch) {
    if (state.phase !== 'recall' || state.paused) return;
    if (state.typed.length >= state.seq.length) return;
    state.typed.push(ch);
    updateAnswerDisplay();
    // Auto-submit once the child has entered the full length.
    if (state.typed.length === state.seq.length) state.submitTimer = 0.18;
  }
  function pressBackspace() {
    if (state.phase !== 'recall' || state.paused) return;
    state.typed.pop();
    state.submitTimer = 0;
    updateAnswerDisplay();
  }
  window.addEventListener('keydown', (e) => {
    // A key pressed on a link or a button belongs to that control.
    const control = e.target && e.target.closest ? e.target.closest('a, button, input') : null;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.phase === 'title' || state.phase === 'game_over') {
      if (!control && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startGame(); }
      return;
    }
    // Every letter is an answer here, P too: the pause is on Escape. On a card, Escape is the card's own key
    // (the shell presses its gold button and marks the event), so only an Escape nobody took opens the pause.
    if (e.key === 'Escape') { if (!e.defaultPrevented && !state.paused) { e.preventDefault(); pause(); } return; }
    if (state.paused) return;
    if (e.key === 'Enter') { e.preventDefault(); submitAttempt(); return; }
    if (e.key === 'Backspace') { e.preventDefault(); pressBackspace(); return; }
    if (/^[a-zA-Z]$/.test(e.key)) { e.preventDefault(); pressLetter(e.key.toLowerCase()); }
  });
  // Tap an on-canvas letter? Recall is keyboard-first (matches numberfall), but
  // tapping the crate during WATCH does nothing; during RECALL we ignore canvas
  // taps to keep the sequencing signal clean.

  function updateAnswerDisplay() {
    const wrap = document.getElementById('ans-slots');
    if (!wrap) return;
    const n = (state.seq && state.seq.length) || state.span || 0;
    let html = '';
    for (let i = 0; i < n; i++) {
      const ch = state.typed[i];
      const active = state.phase === 'recall' && i === state.typed.length;
      html += `<span class="slot${ch ? ' filled' : ''}${active ? ' active' : ''}">${ch || ''}</span>`;
    }
    wrap.innerHTML = html;
  }

  // ===== Loop =====
  let lastTime = performance.now();
  function loop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.1) dt = 0.1;
    // Resilience: one bad frame should never kill the whole game loop.
    try { if (!state.paused) update(dt); draw(); }
    catch (err) { console.error('Recall Crates loop error:', err); }
    requestAnimationFrame(loop);
  }

  function update(dt) {
    state.elapsed += dt;

    if (state.phase === 'watch') {
      state.watchTimer -= dt;
      if (state.watchTimer <= 0) beginRecall();
    } else if (state.phase === 'recall' && state.crate) {
      state.crate.y += state.crate.vy * dt;  // constant velocity (predictable budget)
      if (state.crate.y >= groundY()) {
        state.crate.y = groundY();
        resolveRound('drop');
      }
      if (state.phase === 'recall' && state.submitTimer > 0) {
        state.submitTimer -= dt;
        if (state.submitTimer <= 0) submitAttempt();
      }
    } else if (state.phase === 'level_clear') {
      state.nextTimer -= dt;
      if (state.nextTimer <= 0) startRound();
    }

    for (const f of state.floaters) { f.t += dt; f.y -= 30 * dt; }
    state.floaters = state.floaters.filter(f => f.t < f.dur);
    for (const p of state.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gravity ?? 200) * dt; p.life -= dt;
    }
    state.particles = state.particles.filter(p => p.life > 0);
    if (state.shake > 0) {
      state.shake = Math.max(0, state.shake - dt * 3);
      state.shakeX = (Math.random() - 0.5) * state.shake * 12 * (window.MathArcadeMotion ? window.MathArcadeMotion.shake : 1);
      state.shakeY = (Math.random() - 0.5) * state.shake * 12 * (window.MathArcadeMotion ? window.MathArcadeMotion.shake : 1);
    } else { state.shakeX = state.shakeY = 0; }
  }

  // A pause is a card over the playfield: "Pause", or the settings. The run waits behind it, and the crate is
  // drawn shut while it waits, so that a pause is not more time to read the letters.
  function pause(card) {
    if (state.phase === 'title' || state.phase === 'game_over') return;
    state.paused = true;
    shell.showCard(card || 'pause');
  }
  function resume() {
    if (!state.paused) return;
    state.paused = false;
    lastTime = performance.now();
    shell.hideCard();
  }

  // The end card says what took the last life.
  const ENDS = { drop: 'rc.end.drop', order: 'rc.end.order', wrong: 'rc.end.letters' };
  let lastSummary = null;
  function renderEndCard() {
    const key = ENDS[state.lastReason] || ENDS.drop;
    const what = document.getElementById('end-what');
    what.setAttribute('data-k', key);
    what.textContent = tx(key);
    document.getElementById('end-score').textContent = i18n.num(state.score);
    document.getElementById('end-best').textContent = i18n.num(state.best);
    document.getElementById('end-span').textContent = i18n.num(lastSummary ? lastSummary.maxSpan : 0);
  }
  function gameOver(reason) {
    state.phase = 'game_over';
    state.paused = false;
    state.lastReason = ENDS[reason] ? reason : 'drop';
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem('recallcrates_best', String(state.best));
    }
    lastSummary = saveMetrics();
    state.shake = Math.min(0.6, state.shake + 0.4);
    document.querySelector('[data-best-tag]').hidden = true; // arcade-juice.js shows it when a stored best is beaten
    renderEndCard();
    shell.showCard('end');
  }
  document.getElementById('restart-btn').addEventListener('click', startGame);
  document.getElementById('resume-btn').addEventListener('click', resume);
  document.getElementById('start-btn').addEventListener('click', startGame);

  function burstAt(x, y, color) {
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = rand(120, 280);
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
        life: rand(0.5, 0.9), maxLife: 0.9, size: rand(3, 7),
        color: choice([color, '#fff', '#ffd24d']), gravity: 320,
      });
    }
  }
  function showFloaterCenter(text, color, dy) {
    window.MathArcadeAudio?.event(text);
    state.floaters.push({ x: W / 2, y: H * 0.5 + (dy || 0), text, color, t: 0, dur: 1.2, big: true });
  }

  function updateHUD() {
    document.getElementById('score').textContent = i18n.num(state.score);
    document.getElementById('level').textContent = i18n.num(state.level);
    document.getElementById('span').textContent = i18n.num(state.span);
    const pips = document.querySelectorAll('#lives .miss-pip');
    pips.forEach((pip, i) => pip.classList.toggle('spent', i < state.misses));
    document.getElementById('lives').setAttribute('aria-label', tx('lives.left', { n: Math.max(0, state.maxMisses - state.misses) }));
  }

  // ===== Drawing =====
  function draw() {
    ctx.save();
    ctx.translate(state.shakeX, state.shakeY);
    drawBg();
    drawGround();
    if (state.crate) drawCrate();
    drawParticles();
    drawFloaters();
    ctx.restore();
  }

  function drawBg() {
    const night = TWEAKS.theme === 'night';
    const g = ctx.createLinearGradient(0, 0, 0, H);
    if (night) {
      g.addColorStop(0, '#2a1a5e');
      g.addColorStop(0.45, '#3d2a7a');
      g.addColorStop(0.55, '#6b5a3a');
      g.addColorStop(1, '#4a3a26');
    } else {
      g.addColorStop(0, '#7a1230');
      g.addColorStop(0.45, '#b5223a');
      g.addColorStop(0.55, '#d8b27a');
      g.addColorStop(1, '#c79a5e');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    const apexX = W / 2, apexY = -H * 0.15;
    const tentBottom = H * 0.5;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, tentBottom); ctx.clip();
    const panels = 14;
    for (let i = 0; i < panels; i++) {
      if (i % 2 === 0) continue;
      const a0 = (i / panels) * Math.PI - Math.PI / 2;
      const a1 = ((i + 1) / panels) * Math.PI - Math.PI / 2;
      const R = H * 1.6;
      ctx.fillStyle = night ? 'rgba(180, 200, 255, 0.16)' : 'rgba(255, 244, 224, 0.30)';
      ctx.beginPath();
      ctx.moveTo(apexX, apexY);
      ctx.lineTo(apexX + Math.cos(a0) * R, apexY + Math.sin(a0) * R);
      ctx.lineTo(apexX + Math.cos(a1) * R, apexY + Math.sin(a1) * R);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Scalloped gold valance.
    ctx.fillStyle = '#ffd24d'; ctx.strokeStyle = '#c98a14'; ctx.lineWidth = 2;
    const scallop = Math.max(34, W / 22);
    ctx.beginPath();
    ctx.moveTo(0, tentBottom);
    for (let x = 0; x <= W; x += scallop) ctx.arc(x + scallop / 2, tentBottom, scallop / 2, Math.PI, 0, false);
    ctx.lineTo(W, tentBottom - 14); ctx.lineTo(0, tentBottom - 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  function drawGround() {
    const gy = groundY();
    // Sawdust ring.
    ctx.fillStyle = 'rgba(180, 130, 70, 0.4)';
    ctx.beginPath();
    ctx.ellipse(W / 2, gy + 30, W * 0.46, H * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Landing pad line.
    ctx.strokeStyle = 'rgba(122, 18, 38, 0.5)';
    ctx.lineWidth = 3;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.moveTo(W * 0.5 - 120, gy + 26);
    ctx.lineTo(W * 0.5 + 120, gy + 26);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function roundRectPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCrate() {
    const c = state.crate;
    const pal = c.palette;
    const n = state.seq.length;
    const cellW = clamp(W * 0.5 / 6, 44, 78);
    const boxW = cellW * n + 28;
    const boxH = clamp(cellW * 1.2, 70, 110);
    const x = c.x - boxW / 2;
    const y = c.y - boxH / 2;

    ctx.save();
    // Body
    ctx.fillStyle = pal.body;
    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 4;
    roundRectPath(x, y, boxW, boxH, 12);
    ctx.fill(); ctx.stroke();
    // Plank lines
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let i = 1; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(x + 6, y + (boxH / 3) * i);
      ctx.lineTo(x + boxW - 6, y + (boxH / 3) * i);
      ctx.stroke();
    }
    // Band
    ctx.fillStyle = pal.band;
    ctx.fillRect(x + 6, y + boxH * 0.42, boxW - 12, boxH * 0.16);

    // Letters — visible only while the lid is open (WATCH phase).
    if (c.lidOpen > 0.5 && !state.paused) {
      ctx.fillStyle = '#fff7e0';
      ctx.strokeStyle = '#2a1024';
      for (let i = 0; i < n; i++) {
        const lx = c.x - (n - 1) * cellW / 2 + i * cellW;
        const ly = c.y;
        const tileW = cellW * 0.78, tileH = boxH * 0.62;
        ctx.lineWidth = 3;
        ctx.fillStyle = '#fff7e0';
        roundRectPath(lx - tileW / 2, ly - tileH / 2, tileW, tileH, 8);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2a1024';
        ctx.font = `bold ${Math.round(tileH * 0.78)}px "Lilita One", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(state.seq[i], lx, ly + 2);
      }
    } else {
      // Lid shut: a row of "?" stamps so the child knows letters are hidden.
      ctx.fillStyle = 'rgba(255,247,224,0.85)';
      ctx.font = `bold ${Math.round(boxH * 0.4)}px "Lilita One", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const dots = '? '.repeat(n).trim();
      ctx.fillText(dots, c.x, c.y);
      // Lid plank across the top.
      ctx.fillStyle = pal.band;
      ctx.strokeStyle = pal.edge; ctx.lineWidth = 3;
      roundRectPath(x - 4, y - 10, boxW + 8, 18, 6);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const p of state.particles) {
      const a = clamp(p.life / p.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.globalAlpha = 1;
    }
  }
  function drawFloaters() {
    for (const f of state.floaters) {
      const t = f.t / f.dur; const a = 1 - t;
      const sc = 1 + (1 - Math.min(1, t * 3)) * 0.4;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(f.x, f.y); ctx.scale(sc, sc);
      ctx.font = 'bold 44px "Lilita One", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = '#2a1024';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }

  // ===== Settings =====
  // A card like the others. Each setting is a plain button that says its value; a press moves to the next
  // value. A run that was going waits while the card is up.
  const DIFFICULTIES = ['easy', 'normal', 'hard'];
  const AGES = ['', '6', '7', '8', '9'];
  const THEMES = ['day', 'night'];
  const next = (list, value) => list[(list.indexOf(value) + 1) % list.length];
  function renderSettings() {
    const face = (id, text) => { document.querySelector('#' + id + ' .face').textContent = text; };
    face('set-diff', tx('set.diff', { v: tx('diff.' + TWEAKS.difficulty) }));
    face('set-age', tx('rc.set.age', { v: TWEAKS.age ? tx('rc.age.n', { n: TWEAKS.age }) : tx('rc.age.none') }));
    face('set-theme', tx('rc.set.theme', { v: tx('rc.theme.' + TWEAKS.theme) }));
  }
  function setupSettings() {
    if (!DIFFICULTIES.includes(TWEAKS.difficulty)) TWEAKS.difficulty = 'normal';
    if (!AGES.includes(TWEAKS.age)) TWEAKS.age = '';
    if (!THEMES.includes(TWEAKS.theme)) TWEAKS.theme = 'day';
    const change = (id, apply) => document.getElementById(id).addEventListener('click', () => { apply(); renderSettings(); persistTweaks(); draw(); });
    change('set-diff', () => { TWEAKS.difficulty = next(DIFFICULTIES, TWEAKS.difficulty); });
    change('set-age', () => { TWEAKS.age = next(AGES, TWEAKS.age); });
    change('set-theme', () => { TWEAKS.theme = next(THEMES, TWEAKS.theme); });
    document.getElementById('gear-btn').addEventListener('click', openSettings);
    document.getElementById('pause-settings').addEventListener('click', openSettings);
    document.getElementById('settings-done').addEventListener('click', () => {
      resume();
      try { window.parent.postMessage({ type: '__edit_mode_dismissed' }, '*'); } catch (e) {}
    });
    renderSettings();
  }
  function openSettings() {
    if (state.paused) shell.showCard('settings'); else pause('settings');
  }
  function persistTweaks() {
    window.MathArcadeStorage?.setSettings(GAME_ID, TWEAKS);
    try { window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { ...TWEAKS } }, '*'); } catch (e) {}
  }
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    if (d.type === '__activate_edit_mode') openSettings();
    if (d.type === '__deactivate_edit_mode' && shell.currentCard() === 'settings') resume();
  });

  // ===== Boot =====
  setupSettings();
  document.title = tx('name.recallcrates');
  // The language can change while a card is up: what this script wrote is written again.
  document.addEventListener('mathArcadeLang', () => {
    document.title = tx('name.recallcrates');
    renderSettings();
    if (state.phase === 'game_over') renderEndCard();
    updateHUD();
  });
  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}

  // Decorative idle crate on the title screen.
  state.crate = { x: W / 2, y: H * 0.42, vy: 0, lidOpen: 1, palette: CRATE_PALETTES[0], shake: 0 };
  state.seq = ['b', 'd', 'p'];
  updateHUD();
  updateAnswerDisplay();
  draw(); // paint one frame immediately so the scene is never blank before rAF starts

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { lastTime = performance.now() - 16; draw(); }
  });
  window.addEventListener('focus', () => { lastTime = performance.now() - 16; draw(); });
  requestAnimationFrame(loop);
})();
