// =====================================================================
// LE SERPENT (Math Snake)
// Classic snake with one twist: only apples matching the active rule
// grow you. Wrong apples shrink you by one segment.
// =====================================================================

(() => {
  const i18n = window.MathArcadeI18n;
  const shell = window.MathArcadeShell;
  const tx = (key, vars) => i18n.s(key, vars);

  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  let W = 0, H = 0;
  window.MathArcadeShell.createCanvasStage(canvas, ctx, {
    onResize: ({ width, height }) => {
      W = width;
      H = height;
    }
  });

  const COLS = 24, ROWS = 16;
  function getMetrics() {
    const availW = W - 60;
    const availH = H - 240;
    const cellSize = Math.max(18, Math.min(48, Math.min(availW / COLS, availH / ROWS)));
    const gridW = cellSize * COLS;
    const gridH = cellSize * ROWS;
    const x0 = (W - gridW) / 2;
    const y0 = Math.max(130, (H - gridH) / 2 + 10);
    return { cellSize, gridW, gridH, x0, y0 };
  }

  const GAME_ID = 'mathsnake';
  const TWEAKS = /*EDITMODE-BEGIN*/{
    "difficulty": "normal",
    "speed": 1.0,
    "walls": "solid"
  }/*EDITMODE-END*/;
  window.MathArcadeStorage?.hydrateSettings(GAME_ID, TWEAKS);

  // ===== Rules =====
  // Each level has a rule with:
  //   id     — names the sentence shown in the rule box (ms.rule.<id>)
  //   test(value, ctx) — returns true if value satisfies the rule
  //   sequence — optional; if true, value must equal ctx.nextExpected
  //   genValid — generate a value that satisfies the rule (for spawning)
  function isPrime(n) {
    if (n < 2) return false;
    if (n < 4) return true;
    if (n % 2 === 0) return false;
    for (let i = 3; i * i <= n; i += 2) if (n % i === 0) return false;
    return true;
  }
  const RULES = [
    { id: 'any',   test: () => true,                       gen: () => randInt(1, 20) },
    { id: 'even',  test: (n) => n > 0 && n % 2 === 0,      gen: () => randInt(1, 12) * 2 },
    { id: 'odd',   test: (n) => n % 2 === 1,               gen: () => randInt(0, 12) * 2 + 1 },
    { id: 'm3',    test: (n) => n > 0 && n % 3 === 0,      gen: () => randInt(1, 10) * 3 },
    { id: 'm5',    test: (n) => n > 0 && n % 5 === 0,      gen: () => randInt(1, 8) * 5 },
    { id: 'prime', test: (n) => isPrime(n),                gen: () => choice([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]) },
    { id: 'up',    sequence: true,                         test: () => true, gen: () => randInt(1, 30) },
    { id: 'down',  sequence: true, descending: true,      test: () => true, gen: () => randInt(1, 30) },
  ];
  function getRuleForLevel(level) {
    return RULES[(level - 1) % RULES.length];
  }
  // Apple pool spawned each level — 3..5 apples, refreshed when one is eaten.
  const APPLES_ON_BOARD = 5;

  // ===== State =====
  const state = {
    phase: 'title',
    score: 0,
    best: parseInt(localStorage.getItem('mathsnake_best') || '0', 10) || 0,
    level: 1,
    rule: RULES[0],
    nextExpected: null,       // for sequence rules: next number that should be eaten
    seqIndex: 0,
    eatsThisLevel: 0,
    eatsToClear: 8,
    snake: [],                // [{x, y}, ...] head first
    dir: { x: 1, y: 0 },
    pendingDir: { x: 1, y: 0 },
    moveTimer: 0,
    moveInterval: 0.16,
    levelClearing: false,
    levelClearT: 0,           // seconds before the next level starts
    apples: [],
    pulse: 0,
    elapsed: 0,
    paused: false,
    floaters: [],
    particles: [],
    shake: 0, shakeX: 0, shakeY: 0,
  };

  const rand = (min, max) => Math.random() * (max - min) + min;
  const randInt = (min, max) => Math.floor(rand(min, max + 1));
  const choice = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // ===== Setup =====
  function startGame() {
    state.phase = 'playing';
    state.paused = false;
    state.score = 0;
    state.level = 1;
    startLevel();
    shell.hideCard();
  }
  function startLevel() {
    state.rule = getRuleForLevel(state.level);
    state.eatsThisLevel = 0;
    state.eatsToClear = Math.max(6, 8 + Math.floor(state.level / 2));
    state.seqIndex = 0;
    state.nextExpected = state.rule.sequence ? (state.rule.descending ? 20 : 1) : null;
    state.snake = [
      { x: Math.floor(COLS / 2) - 1, y: Math.floor(ROWS / 2) },
      { x: Math.floor(COLS / 2) - 2, y: Math.floor(ROWS / 2) },
      { x: Math.floor(COLS / 2) - 3, y: Math.floor(ROWS / 2) },
    ];
    state.dir = { x: 1, y: 0 };
    state.pendingDir = { x: 1, y: 0 };
    state.moveTimer = 0;
    state.moveInterval = getBaseInterval();
    state.levelClearing = false;
    state.apples = [];
    state.particles = []; state.floaters = [];
    for (let i = 0; i < APPLES_ON_BOARD; i++) spawnApple();
    updateHUD();
    updateRuleHUD();
  }
  function getBaseInterval() {
    const diffMul = TWEAKS.difficulty === 'easy' ? 1.3
                  : TWEAKS.difficulty === 'hard' ? 0.7 : 1.0;
    const base = 0.18 - state.level * 0.008;
    return Math.max(0.06, base * diffMul / TWEAKS.speed);
  }

  function spawnApple() {
    // 60% chance to spawn a "correct" apple (matches rule).
    let value;
    if (Math.random() < 0.6) {
      value = pickValidValue();
    } else {
      // wrong apple: any number in range that does NOT match the rule
      let safety = 0;
      do {
        value = randInt(1, 30);
      } while (state.rule.test(value) && safety++ < 30);
    }
    // Find a free cell
    const cell = randomEmptyCell();
    if (!cell) return;
    state.apples.push({ x: cell.x, y: cell.y, value, t: 0 });
  }
  function pickValidValue() {
    // Sequence rule: spawn the next expected number with bias, plus some
    // decoys above/below the current target.
    if (state.rule.sequence) {
      if (Math.random() < 0.5) return state.nextExpected;
      const range = state.rule.descending ? randInt(1, state.nextExpected) : state.nextExpected + randInt(1, 10);
      return Math.max(1, range);
    }
    return state.rule.gen();
  }
  function randomEmptyCell() {
    const occupied = new Set();
    for (const s of state.snake) occupied.add(`${s.x},${s.y}`);
    for (const a of state.apples) occupied.add(`${a.x},${a.y}`);
    const candidates = [];
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        if (!occupied.has(`${x},${y}`)) candidates.push({ x, y });
      }
    }
    return candidates.length ? choice(candidates) : null;
  }

  // ===== Input =====
  function setDir(dx, dy) {
    // Prevent reversing into yourself, including multiple key presses before
    // the next movement tick applies pendingDir.
    if (state.pendingDir.x === -dx && state.pendingDir.y === -dy) return;
    state.pendingDir = { x: dx, y: dy };
  }
  window.addEventListener('keydown', (e) => {
    // A key pressed on a link, a button or a slider belongs to that control.
    const control = e.target && e.target.closest ? e.target.closest('a, button, input') : null;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (state.phase === 'title' || state.phase === 'game_over') {
      if (!control && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startGame(); }
      return;
    }
    if ((e.key === 'p' || e.key === 'P') && !(control && control.tagName === 'INPUT')) { e.preventDefault(); togglePause(); return; }
    if (state.phase !== 'playing' || state.paused) return;
    if (control && control.tagName === 'INPUT') return;
    if (e.key === 'ArrowUp'    || e.key === 'w' || e.key === 'W') { e.preventDefault(); setDir(0, -1); return; }
    if (e.key === 'ArrowDown'  || e.key === 's' || e.key === 'S') { e.preventDefault(); setDir(0,  1); return; }
    if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') { e.preventDefault(); setDir(-1, 0); return; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); setDir( 1, 0); return; }
  });
  const mc = (id, dx, dy) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    const turn = () => { if (state.phase === 'playing' && !state.paused) setDir(dx, dy); };
    btn.addEventListener('click', turn);
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); turn(); }, { passive: false });
  };
  mc('mc-up', 0, -1); mc('mc-down', 0, 1); mc('mc-left', -1, 0); mc('mc-right', 1, 0);
  if ('ontouchstart' in window) document.getElementById('mobile-controls').classList.add('show');

  // A pause is a card over the playfield: "Pause", or the settings. The snake waits behind it.
  function pause(card) {
    if (state.phase !== 'playing') return;
    state.paused = true;
    shell.showCard(card || 'pause');
  }
  function resume() {
    if (!state.paused) return;
    state.paused = false;
    lastTime = performance.now();
    shell.hideCard();
  }
  function togglePause() {
    if (state.paused) resume(); else pause();
  }

  // ===== Loop =====
  let lastTime = performance.now();
  function loop(now) {
    let dt = (now - lastTime) / 1000;
    lastTime = now;
    if (dt > 0.1) dt = 0.1;
    if (state.paused) { /* a card is up: the snake waits behind it */ }
    else if (state.phase === 'playing') update(dt);
    else updateIdle(dt);
    draw();
    requestAnimationFrame(loop);
  }
  function updateIdle(dt) { state.elapsed += dt * 0.5; }

  function update(dt) {
    state.elapsed += dt;
    state.pulse += dt;
    state.moveTimer += dt;
    if (state.levelClearing) {
      // counted here, so that the next level waits behind a pause
      state.levelClearT -= dt;
      if (state.levelClearT <= 0) startLevel();
    }
    while (!state.levelClearing && state.moveTimer >= state.moveInterval) {
      state.moveTimer -= state.moveInterval;
      step();
      if (state.phase !== 'playing') break;
    }
    for (const a of state.apples) a.t += dt;
    for (const f of state.floaters) { f.t += dt; f.y -= 40 * dt; }
    state.floaters = state.floaters.filter(f => f.t < f.dur);
    for (const p of state.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += (p.gravity ?? 0) * dt; p.life -= dt;
    }
    state.particles = state.particles.filter(p => p.life > 0);
    if (state.shake > 0) {
      state.shake = Math.max(0, state.shake - dt * 3);
      state.shakeX = (Math.random() - 0.5) * state.shake * 12 * (window.MathArcadeMotion ? window.MathArcadeMotion.shake : 1);
      state.shakeY = (Math.random() - 0.5) * state.shake * 12 * (window.MathArcadeMotion ? window.MathArcadeMotion.shake : 1);
    } else { state.shakeX = state.shakeY = 0; }
  }

  function step() {
    state.dir = state.pendingDir;
    const head = state.snake[0];
    let nx = head.x + state.dir.x;
    let ny = head.y + state.dir.y;
    // Walls
    if (TWEAKS.walls === 'wrap') {
      nx = (nx + COLS) % COLS;
      ny = (ny + ROWS) % ROWS;
    } else {
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) {
        return gameOver('wall!');
      }
    }
    // Check apple at new head position before self-collision. The tail is
    // only safe to ignore when this move will not grow the snake.
    const appleIdx = state.apples.findIndex(a => a.x === nx && a.y === ny);
    const apple = appleIdx >= 0 ? state.apples[appleIdx] : null;
    const correct = apple ? isAppleCorrect(apple) : false;
    const willGrow = Boolean(apple && correct);

    const collisionLimit = willGrow ? state.snake.length : state.snake.length - 1;
    for (let i = 0; i < collisionLimit; i++) {
      if (state.snake[i].x === nx && state.snake[i].y === ny) {
        return gameOver('self bite!');
      }
    }

    state.snake.unshift({ x: nx, y: ny });

    if (appleIdx >= 0) {
      state.apples.splice(appleIdx, 1);
      if (correct) {
        const pts = 50 + state.level * 10;
        state.score += pts;
        state.eatsThisLevel++;
        if (state.rule.sequence) {
          state.nextExpected = state.rule.descending
            ? Math.max(1, state.nextExpected - 1)
            : state.nextExpected + 1;
        }
        showFloater(nx, ny, `+${pts}`, '#5cd97a');
        burst(nx, ny, '#5cd97a');
        // Speed up slightly
        state.moveInterval = Math.max(0.06, state.moveInterval * 0.985);
        if (state.eatsThisLevel >= state.eatsToClear) {
          // Level clear
          const bonus = 200 + state.level * 50;
          state.score += bonus;
          showFloaterCenter(`LEVEL ${state.level} CLEAR  +${bonus}`, '#ffd24d');
          state.level++;
          state.levelClearing = true;
          state.levelClearT = 1.2;
        } else {
          spawnApple();
        }
      } else {
        // Wrong apple: shrink
        showFloater(nx, ny, 'SHRINKS!', '#ff5c7c');
        burst(nx, ny, '#ff5c7c');
        state.shake = Math.min(0.4, state.shake + 0.2);
        state.snake.pop();
        if (state.snake.length <= 1) return gameOver('shrunk away!');
        state.snake.pop();
        state.score = Math.max(0, state.score - 25);
        spawnApple();
      }
      updateHUD();
      updateRuleHUD();
    } else {
      state.snake.pop();
    }
  }

  function isAppleCorrect(apple) {
    if (state.rule.sequence) {
      return apple.value === state.nextExpected;
    }
    return state.rule.test(apple.value);
  }

  // What ended the run: a wall, the snake's own tail, or apples outside the rule.
  const ENDS = { 'wall!': 'ms.end.wall', 'self bite!': 'ms.end.tail', 'shrunk away!': 'ms.end.shrunk' };
  function gameOver(reason) {
    state.phase = 'game_over';
    state.paused = false;
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem('mathsnake_best', String(state.best));
    }
    state.shake = Math.min(0.8, state.shake + 0.5);
    showFloaterCenter(reason, '#ff5c7c');
    const what = document.getElementById('end-what');
    const key = ENDS[reason] || ENDS['wall!'];
    what.setAttribute('data-k', key);
    what.textContent = tx(key);
    document.querySelector('[data-best-tag]').hidden = true; // arcade-juice.js shows it when a stored best is beaten
    document.getElementById('end-score').textContent = i18n.num(state.score);
    document.getElementById('end-best').textContent = i18n.num(state.best);
    document.getElementById('end-length').textContent = i18n.num(state.snake.length);
    shell.showCard('end');
  }
  document.getElementById('start-btn').addEventListener('click', startGame);
  document.getElementById('restart-btn').addEventListener('click', startGame);
  document.getElementById('resume-btn').addEventListener('click', resume);

  function burst(gx, gy, color) {
    const m = getMetrics();
    const x = m.x0 + (gx + 0.5) * m.cellSize;
    const y = m.y0 + (gy + 0.5) * m.cellSize;
    for (let i = 0; i < 14; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = rand(120, 280);
      state.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.5, 0.9), maxLife: 0.9, size: rand(3, 7),
        color: choice([color, '#fff']),
        gravity: 200,
      });
    }
  }
  function showFloater(gx, gy, text, color) {
    window.MathArcadeAudio?.event(text);
    const m = getMetrics();
    const x = m.x0 + (gx + 0.5) * m.cellSize;
    const y = m.y0 + (gy + 0.5) * m.cellSize - 8;
    state.floaters.push({ x, y, text, color, t: 0, dur: 1.0, big: false });
  }
  function showFloaterCenter(text, color) {
    window.MathArcadeAudio?.event(text);
    state.floaters.push({ x: W / 2, y: H * 0.42, text, color, t: 0, dur: 1.4, big: true });
  }

  // ===== HUD =====
  function updateHUD() {
    document.getElementById('score').textContent = i18n.num(state.score);
    document.getElementById('level').textContent = i18n.num(state.level);
    document.getElementById('length').textContent = i18n.num(state.snake.length);
  }
  // The rule as a sentence; for the two order rules, the number to look for stands out.
  function updateRuleHUD() {
    const ruleEl = document.getElementById('rule-text');
    if (!ruleEl) return;
    const key = 'ms.rule.' + state.rule.id;
    if (state.rule.sequence) {
      const parts = tx(key, { n: '\u0000' }).split('\u0000');
      ruleEl.textContent = parts[0];
      const b = document.createElement('b'); b.textContent = i18n.num(state.nextExpected); ruleEl.appendChild(b);
      if (parts[1]) ruleEl.appendChild(document.createTextNode(parts[1]));
    } else {
      ruleEl.textContent = tx(key);
    }
    document.getElementById('next-line').textContent = state.eatsThisLevel + '/' + state.eatsToClear;
  }

  // ===== Drawing =====
  function draw() {
    ctx.save();
    ctx.translate(state.shakeX, state.shakeY);
    drawBg();
    drawGrid();
    drawApples();
    drawSnake();
    drawParticles();
    drawFloaters();
    ctx.restore();
  }
  function drawBg() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0e1a14');
    g.addColorStop(1, '#0a1410');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  }
  function drawGrid() {
    const m = getMetrics();
    // Frame
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(m.x0 - 6, m.y0, m.gridW + 12, m.gridH + 14);
    ctx.fillStyle = '#24402d';
    ctx.fillRect(m.x0 - 6, m.y0 - 6, m.gridW + 12, m.gridH + 12);
    ctx.strokeStyle = '#5cd97a';
    ctx.lineWidth = 4;
    ctx.strokeRect(m.x0 - 6, m.y0 - 6, m.gridW + 12, m.gridH + 12);
    // Checker cells for grid feel
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        ctx.fillStyle = ((x + y) % 2 === 0) ? '#1d3325' : '#24402d';
        ctx.fillRect(m.x0 + x * m.cellSize, m.y0 + y * m.cellSize, m.cellSize, m.cellSize);
      }
    }
  }
  function drawApples() {
    const m = getMetrics();
    for (const a of state.apples) {
      const correct = isAppleCorrect(a);
      const cx = m.x0 + (a.x + 0.5) * m.cellSize;
      const cy = m.y0 + (a.y + 0.5) * m.cellSize;
      const r = m.cellSize * 0.4;
      // Floating wobble
      const bob = Math.sin(state.pulse * 4 + a.x * 0.7 + a.y * 0.5) * 2;
      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.4)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + r * 0.95, r * 0.7, r * 0.18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Body
      const bodyColor = correct ? '#ff5c5c' : '#b5b078';
      const bodyDark  = correct ? '#7a1f24' : '#62603c';
      ctx.save();
      ctx.translate(cx, cy + bob);
      ctx.fillStyle = bodyColor;
      ctx.strokeStyle = '#0e1a14';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Highlight
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath();
      ctx.arc(-r * 0.3, -r * 0.35, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      // Stem + leaf
      ctx.strokeStyle = '#3a2418';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(2, -r - 4);
      ctx.stroke();
      ctx.fillStyle = '#5cd97a';
      ctx.beginPath();
      ctx.ellipse(5, -r - 2, 4, 2, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1c5a2a';
      ctx.lineWidth = 1;
      ctx.stroke();
      // Number
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#0e1a14';
      ctx.lineWidth = 3;
      ctx.font = `bold ${Math.round(r * 0.85)}px "Lilita One", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(String(a.value), 0, 1);
      ctx.fillText(String(a.value), 0, 1);
      ctx.restore();
    }
  }
  function drawSnake() {
    const m = getMetrics();
    const cs = m.cellSize;
    // Body segments
    for (let i = state.snake.length - 1; i >= 0; i--) {
      const s = state.snake[i];
      const cx = m.x0 + (s.x + 0.5) * cs;
      const cy = m.y0 + (s.y + 0.5) * cs;
      const isHead = i === 0;
      const rad = cs * (isHead ? 0.46 : 0.42);
      // Color: alternating bands
      ctx.fillStyle = isHead ? '#7ae89a' : ((i % 2 === 0) ? '#5cd97a' : '#3aa55a');
      ctx.strokeStyle = '#1c5a2a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      if (isHead) {
        // Eyes facing direction
        const dx = state.dir.x;
        const dy = state.dir.y;
        const ex = cx + dx * rad * 0.3;
        const ey = cy + dy * rad * 0.3;
        // Perpendicular for two eyes
        const px = -dy;
        const py = dx;
        const eyeR = rad * 0.28;
        const eyeOff = rad * 0.42;
        // Whites
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(ex + px * eyeOff, ey + py * eyeOff, eyeR, 0, Math.PI * 2);
        ctx.arc(ex - px * eyeOff, ey - py * eyeOff, eyeR, 0, Math.PI * 2);
        ctx.fill();
        // Pupils
        ctx.fillStyle = '#1c1a18';
        ctx.beginPath();
        ctx.arc(ex + px * eyeOff + dx * eyeR * 0.3, ey + py * eyeOff + dy * eyeR * 0.3, eyeR * 0.55, 0, Math.PI * 2);
        ctx.arc(ex - px * eyeOff + dx * eyeR * 0.3, ey - py * eyeOff + dy * eyeR * 0.3, eyeR * 0.55, 0, Math.PI * 2);
        ctx.fill();
        // Forked tongue (occasionally)
        const flick = Math.sin(state.elapsed * 6) > 0.7;
        if (flick) {
          const tl = rad * 1.0;
          ctx.strokeStyle = '#ff5c7c';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + dx * rad, cy + dy * rad);
          ctx.lineTo(cx + dx * (rad + tl), cy + dy * (rad + tl));
          ctx.moveTo(cx + dx * (rad + tl), cy + dy * (rad + tl));
          ctx.lineTo(cx + dx * (rad + tl) + px * rad * 0.3, cy + dy * (rad + tl) + py * rad * 0.3);
          ctx.moveTo(cx + dx * (rad + tl), cy + dy * (rad + tl));
          ctx.lineTo(cx + dx * (rad + tl) - px * rad * 0.3, cy + dy * (rad + tl) - py * rad * 0.3);
          ctx.stroke();
          ctx.lineCap = 'butt';
        }
      }
    }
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
      const sc = f.big ? 1 + (1 - Math.min(1, t * 3)) * 0.4 : 1;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(f.x, f.y); ctx.scale(sc, sc);
      ctx.font = f.big ? 'bold 44px "Lilita One", sans-serif' : 'bold 20px "Lilita One", sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = f.big ? 5 : 3;
      ctx.strokeStyle = '#0e1a14';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }
  // ===== Tweaks =====
  const DIFFS = ['easy', 'normal', 'hard'];
  const EDGES = ['solid', 'wrap'];
  function timesText(value) {
    const n = Number(value).toFixed(1);
    return (i18n.lang === 'en' ? n : n.replace('.', ',')) + '\u00a0×';
  }
  function renderSettings() {
    const face = (id, text) => { document.querySelector('#' + id + ' .face').textContent = text; };
    face('set-diff', tx('set.diff', { v: tx('diff.' + TWEAKS.difficulty) }));
    face('set-edges', tx('ms.set.edges', { v: tx('ms.edges.' + TWEAKS.walls) }));
    document.getElementById('speed').value = TWEAKS.speed;
    document.getElementById('speed-label').textContent = tx('ms.set.speed', { v: timesText(TWEAKS.speed) });
  }
  function setupSettings() {
    if (!DIFFS.includes(TWEAKS.difficulty)) TWEAKS.difficulty = 'normal';
    if (!EDGES.includes(TWEAKS.walls)) TWEAKS.walls = 'solid';
    const change = (id, apply) => document.getElementById(id).addEventListener('click', () => { apply(); renderSettings(); persistTweaks(); });
    // the difficulty and the slider both set the pace at once
    change('set-diff', () => { TWEAKS.difficulty = DIFFS[(DIFFS.indexOf(TWEAKS.difficulty) + 1) % DIFFS.length]; state.moveInterval = getBaseInterval(); });
    change('set-edges', () => { TWEAKS.walls = EDGES[(EDGES.indexOf(TWEAKS.walls) + 1) % EDGES.length]; });
    const speed = document.getElementById('speed');
    speed.addEventListener('input', () => { TWEAKS.speed = parseFloat(speed.value); state.moveInterval = getBaseInterval(); renderSettings(); persistTweaks(); });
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
  setupSettings();
  document.title = tx('name.mathsnake');
  try { window.parent.postMessage({ type: '__edit_mode_available' }, '*'); } catch (e) {}

  // ===== Boot (idle background) =====
  state.snake = [
    { x: Math.floor(COLS / 2) - 1, y: Math.floor(ROWS / 2) },
    { x: Math.floor(COLS / 2) - 2, y: Math.floor(ROWS / 2) },
    { x: Math.floor(COLS / 2) - 3, y: Math.floor(ROWS / 2) },
  ];
  for (let i = 0; i < APPLES_ON_BOARD; i++) spawnApple();
  updateHUD();
  updateRuleHUD();

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) lastTime = performance.now() - 16;
  });
  requestAnimationFrame(loop);
})();
