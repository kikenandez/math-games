// What the card checks measure on a page: each function runs inside the page (page.evaluate), so it uses
// nothing from outside itself. Shared by gamecard.js (the sixteen games with a run) and bid.js (Les enchères).

// Everything measured on the card that is showing.
function measureCard() {
  const o = document.querySelector('.overlay:not(.hidden)'); if (!o) return null;
  const card = o.querySelector('.card'); const cr = card.getBoundingClientRect(); const W = innerWidth; const H = innerHeight;
  const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && !el.closest('[hidden]'); };
  // lines of text: the boxes of the text nodes alone (an icon or a badge beside a word is not a line), counted by rows that do not overlap
  const lines = (el) => {
    const boxes = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (!n.textContent.trim() || (n.parentElement.closest('svg, .badge'))) continue; const r = document.createRange(); r.selectNodeContents(n); boxes.push(...Array.from(r.getClientRects()).filter((x) => x.width > 1)); }
    boxes.sort((a, b) => a.top - b.top); let count = 0; let bottom = -1e9;
    for (const b of boxes) { if (b.top >= bottom - b.height / 2) { count += 1; bottom = b.bottom; } else bottom = Math.max(bottom, b.bottom); }
    return count;
  };
  const texts = Array.from(card.querySelectorAll('*')).filter((el) => vis(el) && !el.closest('svg') && Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent.trim()));
  const pad = parseFloat(getComputedStyle(card).paddingLeft); const inner = { l: cr.left + 3 + pad - 0.5, r: cr.right - 3 - pad + 0.5 };
  const out = texts.filter((el) => { const r = document.createRange(); r.selectNodeContents(el); return Array.from(r.getClientRects()).some((x) => x.width > 1 && (x.left < inner.l || x.right > inner.r)) || el.scrollWidth > el.clientWidth + 1; }).map((el) => el.className + ' "' + el.textContent.trim().slice(0, 20) + '"');
  const px = (el) => parseFloat(getComputedStyle(el).fontSize);
  const chromeSmall = texts.filter((el) => el.closest('.chrome') && px(el) < 14).length;
  const sentenceSmall = texts.filter((el) => el.matches('p, p *, li, label, label *') && px(el) < 16).length;
  const golds = Array.from(o.querySelectorAll('.l2.primary')).filter(vis);
  const primary = Array.from(o.querySelectorAll('[data-primary]')).filter(vis)[0]; const pr = primary ? primary.getBoundingClientRect() : null;
  const hit = pr ? document.elementFromPoint(pr.x + pr.width / 2, pr.y + pr.height / 2 - 3) : null;
  // pressable things: the chooser counts once, and its segments are measured on their own
  const press = Array.from(card.querySelectorAll('a[href], button, input')).filter(vis);
  const small = press.filter((el) => { const r = el.getBoundingClientRect(); return r.width < 47.5 || r.height < 47.5; }).map((el) => (el.id || el.className || el.tagName) + ' ' + Math.round(el.getBoundingClientRect().width) + 'x' + Math.round(el.getBoundingClientRect().height));
  const groups = press.filter((el) => !el.closest('[role=radiogroup]')).concat(Array.from(card.querySelectorAll('[role=radiogroup]')).filter(vis));
  // A card that scrolls keeps its button bar in view, and its other controls pass under the bar: a control
  // under the bar cannot be pressed there, so it is not "close" to the bar's buttons. Pairs are measured with
  // the card at its top and, when it scrolls, at its end, where the last control meets the bar for good.
  let near = 0; const nearEx = [];
  const bar = Array.from(card.querySelectorAll('.cta')).filter(vis)[0] || null; const scrolls = card.scrollHeight > card.clientHeight + 1;
  const pairs = () => {
    const bb = bar ? bar.getBoundingClientRect() : null;
    for (let i = 0; i < groups.length; i += 1) for (let j = i + 1; j < groups.length; j += 1) {
      const a = groups[i].getBoundingClientRect(); const b = groups[j].getBoundingClientRect();
      if (scrolls && bb) { const inBar = [groups[i], groups[j]].map((el) => bar.contains(el)); const under = (r) => r.bottom > bb.top + 0.5;
        if (inBar[0] !== inBar[1] && under(inBar[0] ? b : a)) continue; }
      const dx = Math.max(a.left - b.right, b.left - a.right); const dy = Math.max(a.top - b.bottom, b.top - a.bottom);
      const what = (groups[i].id || groups[i].className) + ' / ' + (groups[j].id || groups[j].className) + ' ' + Math.round(Math.max(dx, dy));
      if (Math.max(dx, dy) < 7.5 && !nearEx.includes(what)) { near += 1; nearEx.push(what); }
    }
  };
  pairs();
  if (scrolls) { const y = card.scrollTop; card.scrollTop = card.scrollHeight; pairs(); card.scrollTop = y; }
  const table = window.MathArcadeStrings || {}; const lang = document.documentElement.lang;
  const keyed = Array.from(card.querySelectorAll('[data-k]')).filter(vis);
  const norm = (s) => s.replace(/\s+/g, ' ').trim();
  const keyedBad = keyed.filter((el) => { const v = (table[el.getAttribute('data-k')] || {})[lang]; if (v === undefined) return true; const probe = document.createElement('div'); probe.innerHTML = v; return norm(el.textContent) !== norm(probe.textContent); }).map((el) => el.getAttribute('data-k'));
  const oneLine = Array.from(card.querySelectorAll('.btn .face, .lab, .back, [role=radio], .stitle, .tag, .chips .val')).filter(vis);
  const wrapped = oneLine.filter((el) => lines(el) > 1).map((el) => el.textContent.trim().slice(0, 24));
  const name = card.querySelector('[data-card-heading]');
  return {
    sideways: Math.max(0, document.documentElement.scrollWidth - W), cardIn: cr.left >= -0.5 && cr.right <= W + 0.5 && cr.top >= -0.5 && cr.bottom <= H + 0.5,
    cardW: Math.round(cr.width), cardH: Math.round(cr.height), scrolls: card.scrollHeight > card.clientHeight + 1,
    out, chromeSmall, sentenceSmall, golds: golds.length, primaryBottom: pr ? Math.round(pr.bottom) : -1, primaryIn: !!pr && pr.bottom <= H + 0.5 && pr.top >= 0,
    primaryHit: !!hit && !!primary && (hit === primary || primary.contains(hit)), hitBy: hit ? (hit.id || hit.className || hit.tagName) : 'nothing', small, near, nearEx, keyed: keyed.length, keyedBad, wrapped,
    nameLines: name ? lines(name) : 0, heading: name ? name.textContent.trim() : '', h1: Array.from(document.querySelectorAll('h1')).filter(vis).length,
    focusOnPrimary: !!primary && document.activeElement === primary, playInert: Array.from(document.querySelectorAll('[data-play]')).every((el) => el.inert),
    chromeLine: (() => { const c = card.querySelector('.chrome'); const tops = Array.from(c.children).filter(vis).map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.bottom]; }); return tops.every((t) => t[0] < tops[0][1] && t[1] > tops[0][0]); })(),
  };
}

// C2 on the card: every text node against the first opaque ground behind it.
function collectContrast() {
  const parse = (c) => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[, /]+/).map(Number); return { rgb: p.slice(0, 3), a: p.length > 3 ? p[3] : 1 }; };
  const card = document.querySelector('.overlay:not(.hidden) .card'); const items = []; let alpha = 0; let red = 0;
  const hue = (rgb) => { const [r, g, b] = rgb.map((v) => v / 255); const mx = Math.max(r, g, b); const mn = Math.min(r, g, b); const d = mx - mn; if (!d) return { h: 0, s: 0 }; let h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h = (h * 60 + 360) % 360; const l = (mx + mn) / 2; return { h, s: d / (1 - Math.abs(2 * l - 1)) }; };
  const walker = document.createTreeWalker(card, NodeFilter.SHOW_TEXT); let n;
  while ((n = walker.nextNode())) {
    if (!n.textContent.trim()) continue; const el = n.parentElement;
    if (!el || el.closest('svg, [hidden]') || !el.getBoundingClientRect().width) continue;
    const s = getComputedStyle(el); const fg = parse(s.color); let bg = null; let opaque = 1;
    for (let p = el; p; p = p.parentElement) { const ps = getComputedStyle(p); if (parseFloat(ps.opacity) < 1) opaque = 0; const b = parse(ps.backgroundColor); if (b && b.a >= 0.99 && !bg) bg = b.rgb; if (p === card) break; }
    if (fg.a < 0.99 || !opaque) alpha += 1;
    items.push({ fg: fg.rgb, bg: bg || [255, 255, 255], text: n.textContent.trim().slice(0, 20), color: s.color });
  }
  for (const el of card.querySelectorAll('*')) {
    if (el.closest('svg') || !el.getBoundingClientRect().width) continue; const s = getComputedStyle(el);
    for (const c of [s.color, s.backgroundColor, s.borderTopColor]) { const p = parse(c); if (p && p.a > 0.5) { const x = hue(p.rgb); if ((x.h >= 330 || x.h <= 20) && x.s > 0.4) { red += 1; break; } } }
  }
  return { items, alpha, red };
}

module.exports = { measureCard, collectContrast };
