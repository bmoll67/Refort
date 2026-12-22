/* ================= Update 6 (dev only): the skill tree reveals itself =================
   Only what you own and the next skill along each path are on the board. Each slice is drawn just big enough for the skills you can
   see in it, and grows out to its full size as you unlock more. Names, prices and ids are untouched: this is only how the tree is shown. */
var T6 = { br: [], nd: new Map(), raf: 0, open: false, intro: false, cam: null, fx: [] };
function t6On() { return V4TREE && devSave() && lsGet('refort.v6tree') !== '0'; }
function t6Init() { if (T6.all) return; T6.all = BR.map((_, bi) => NODES.filter(n => n.br === bi)); for (const n of NODES) { n.r0 = Math.hypot(n.p[0], n.p[1]); n.an = Math.atan2(n.p[1], n.p[0]); const m = -Math.PI / 2 + n.br * TAU / NB; n.off = Math.atan2(Math.sin(n.an - m), Math.cos(n.an - m)); } }
function t6Own(id) { return save.owned.includes(id); }
function t6Vis(n) { return !t6On() || !n.req || t6Own(n.id) || t6Own(n.req); }
const t6Ease = { out: k => 1 - Math.pow(1 - k, 3), back: (k, c = 1.4) => 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2), inn: k => k * k };
const t6Calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
/* where the skills of one slice stand. Every skill keeps its own bearing from the middle; only its distance changes. The tight layout
   sets each one down as near the middle as it can go without touching another or getting ahead of the skill it follows. As the slice fills
   up, the layout opens out from there to the full-size tree, and is exactly the full tree once nothing is hidden */
function t6Layout(bi) {
  /* every slice starts at the same size, set by the slice that needs the most room for its first skills, so an untouched tree is an even circle */
  if (!T6.R0) { T6.R0 = 1; let m = 0; for (let i = 0; i < NB; i++) m = Math.max(m, t6Pack(i, T6.all[i].filter(n => !n.req), 265)); T6.R0 = m + 88; }
  const all = T6.all[bi], V = all.filter(t6Vis), first = all.filter(n => !n.req).length, f = all.length > first ? (V.length - first) / (all.length - first) : 1;
  if (f >= 1) { for (const n of V) n.t6r = n.r0; return { V, R: TREE_RIM, f }; }
  /* a slice with only a skill or two to start with sets them further out, in the middle of its share of the circle */
  const w = Math.pow(f, 1.4), roots = all.filter(n => !n.req); let inner = clamp(T6.R0 * .56 - t6Pack(bi, roots, 265) * .5 + 132, 265, T6.R0 * .56);
  while (inner > 265 && t6Pack(bi, roots, inner) + 88 > T6.R0) inner = Math.max(265, inner - 12);
  t6Pack(bi, V, inner); let rx = 0;
  for (const n of V) { n.t6r = lerp(n.t6c, n.r0, w); rx = Math.max(rx, n.t6r); }
  /* past the starting circle, every unlock pushes the rim out a little, or as far as the new skill needs */
  return { V, R: Math.min(TREE_RIM, Math.max(lerp(T6.R0, TREE_RIM, Math.pow(f, 1.25)), rx + 88)), f };
}
/* sets skills down as near the middle as they fit, and returns how far out the last one is */
function t6Pack(bi, V, inner) {
  const put = [], dep = n => n.req ? 1 + dep(NODE[n.req]) : 0; let far = 0;
  /* outer bearings first and from alternate sides, so a crowded row falls into a zigzag */
  const ord = V.slice().sort((a, b) => dep(a) - dep(b) || Math.abs(b.off) - Math.abs(a.off) || a.off - b.off);
  for (const n of ord) { const q = n.req && NODE[n.req]; let r = q ? q.t6c + 98 : inner; const tw = n.xor && put.find(o => o.id === n.xor); if (tw) r = tw.t6c;
    for (let g = 0; g < 80; g++) { let bad = 0; for (const o of put) { const D = o === tw ? 50 : 97, d2 = r * r + o.t6c * o.t6c - 2 * r * o.t6c * Math.cos(n.an - o.an); if (d2 < D * D - 1) { bad = 1; break; } } if (!bad) break; r += 9; }
    n.t6c = r; far = Math.max(far, n.t6c); put.push(n); }
  return far;
}
function t6Wedge(bi, R) {
  const th = -Math.PI / 2 + bi * TAU / NB, a0 = th - Math.PI / NB, a1 = th + Math.PI / NB, r0 = 90, gw = 22, gi = Math.asin(gw / r0), go = Math.asin(gw / Math.max(R, r0 + 1)), P = (r, a) => `${(Math.cos(a) * r).toFixed(1)},${(Math.sin(a) * r).toFixed(1)}`;
  return `M${P(r0, a0 + gi)} L${P(R, a0 + go)} A${R.toFixed(1)},${R.toFixed(1)} 0 0 1 ${P(R, a1 - go)} L${P(r0, a1 - gi)} A${r0},${r0} 0 0 0 ${P(r0, a0 + gi)}Z`;
}
function t6Arc(bi, R) { // the line the slice's name is written along, just outside its rim
  const a = -Math.PI / 2 + bi * TAU / NB, sp = Math.PI / NB * .98, r = R + 40, P = t => `${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`;
  return Math.sin(a) > .05 ? `M${P(a + sp)} A${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${P(a - sp)}` : `M${P(a - sp)} A${r.toFixed(1)},${r.toFixed(1)} 0 0 1 ${P(a + sp)}`;
}
/* the empty board; the skills are put on it by t6Sync */
function t6Render() {
  const svg = $('#tsvg'); if (T6.open && $('#t6g')) { refreshTree(); return; } // already up (a reset): let it fold itself away
  t6Init();
  T6.open = true; T6.intro = true; T6.nd = new Map(); T6.fx = []; T6.cam = null; cancelAnimationFrame(T6.raf); T6.raf = 0;
  let h = `<circle r="${1250 * TREE_K}" fill="url(#tbg)"/>`; for (let r = 300; r <= 3000; r += 300) h += `<circle r="${r}" fill="none" stroke="rgba(255,255,255,.035)"/>`;
  let w = '', t = ''; BR.forEach((br, bi) => { w += `<path class="wedge t6w" data-b="${bi}" style="fill:${br.c};stroke:${br.c}"/>`; t += `<path id="blp${bi}" fill="none"/><text class="bl t6t" data-b="${bi}" fill="${br.c}"><textPath href="#blp${bi}" startOffset="50%">${br.n}</textPath></text>`; });
  svg.innerHTML = `<defs><radialGradient id="tbg"><stop offset="0" stop-color="#1b2c44"/><stop offset="1" stop-color="#0b1220"/></radialGradient></defs><g id="tg">${h}${w}<g id="t6l"></g>${t}<g id="t6x"></g><g id="t6g"></g><g id="tlb"></g><g class="crest"><circle r="46"/><text y="-4">REFORT</text><text y="14" class="sm">skill tree</text></g></g>`;
  T6.br = BR.map((_, bi) => ({ R: 100, a: 100, b: 100, e: 1, t0: 0, dur: 1, busy: true, w: svg.querySelector(`.t6w[data-b="${bi}"]`), p: $('#blp' + bi), t: svg.querySelector(`.t6t[data-b="${bi}"]`), lay: null }));
  t6Style(); TV.lz = 0; refreshTree(); applyTV(); T6.intro = false;
}
/* compare what should be on the board with what is, and set the difference moving */
function t6Sync() {
  if (!$('#t6g')) return; const now = performance.now(), calm = t6Calm(), q = calm ? 0 : 1, born = []; let moved = false;
  T6.br.forEach((B, bi) => {
    const L = t6Layout(bi); B.lay = L; const seen = new Set(L.V.map(n => n.id)), grow = L.R > B.b + .5;
    if (Math.abs(L.R - B.b) > .5 || L.V.some(n => { const E = T6.nd.get(n.id); return E && Math.abs(E.rb - n.t6r) > .5; })) { B.a = B.R; B.b = L.R; for (const E of T6.nd.values()) if (E.n.br === bi) { E.ra = E.r; if (seen.has(E.n.id)) E.rb = E.n.t6r; } B.t0 = now + q * (T6.intro ? 40 + bi * 26 : grow ? 110 : 60); B.dur = q ? (T6.intro ? 620 : grow ? 760 : 460) : 1; B.back = grow; B.busy = moved = true; }
    for (const n of L.V) n.t6 = [Math.cos(n.an) * n.t6r, Math.sin(n.an) * n.t6r];
    let k = 0; for (const n of L.V) { const E = T6.nd.get(n.id); if (E && !E.die) continue; if (E) { E.die = false; E.t0 = now - 1e4; E.busy = true; continue; }
      const N = t6Make(n); N.t0 = now + q * (T6.intro ? 260 + bi * 26 + Math.min(k, 14) * 22 : 430 + k * 110); k++; T6.nd.set(n.id, N); if (!T6.intro) born.push(n); moved = true; }
    for (const [id, E] of T6.nd) if (E.n.br === bi && !seen.has(id) && !E.die) { E.die = true; E.t1 = now; E.busy = true; moved = true; }
  });
  if (!moved) return; TV.lz = 0; if (!T6.intro) drawTreeLabels(1 / clamp(TV.s, t6Lz(), 1.15));
  if (born.length || !T6.intro) { t6Look(born); }
  if (born.length) { const par = NODE[born[0].req]; if (par) t6Burst(par); if (q) born.forEach((n, i) => setTimeout(() => { try { AU.tone(720 + i * 130, 1180 + i * 160, .16, .05, 'triangle'); } catch (_) { } }, 430 + i * 110)); }
  if (!T6.raf) T6.raf = requestAnimationFrame(t6Frame); if (calm) t6Frame(now + 5);
}
function t6Make(n) {
  const NS = 'http://www.w3.org/2000/svg', c = n.cc || BR[n.br].c, r = n.cap ? 22 : n.key ? 17 : 11, g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'nd'); g.dataset.id = n.id;
  /* three small fading dots past a skill that has something hidden behind it */
  const more = NODES.some(x => x.req === n.id), ux = Math.cos(n.th), uy = Math.sin(n.th), dots = more ? `<g class="t6m">${[0, 1, 2].map(i => `<circle class="dt" cx="${(ux * (r + 12 + i * 9)).toFixed(1)}" cy="${(uy * (r + 12 + i * 9)).toFixed(1)}" r="${2.6 - i * .6}" style="fill:${c};opacity:${.75 - i * .22}"/>`).join('')}</g>` : '';
  g.innerHTML = dots + (n.key ? `<path d="M0,-${r + 3} L${r + 3},0 L0,${r + 3} L-${r + 3},0Z" style="--c:${c}"/>` : `<circle r="${r}" style="--c:${c}"/>`) + `<text y="4">${n.cost}</text>`;
  $('#t6g').appendChild(g); const ln = []; for (const q of n.req ? [n.req].concat(n.req2 || []) : ['']) { const l = document.createElementNS(NS, 'line'); l.setAttribute('class', q ? 'ln' : 'ln root'); if (q) l.dataset.id = n.id; if (n.cc || !q) l.style.stroke = q ? n.cc + '55' : c; if (q && q !== n.req) l.setAttribute('stroke-dasharray', '10 9'); $('#t6l').appendChild(l); ln.push([l, q]); }
  return { n, g, ln, r: n.t6r, ra: n.t6r, rb: n.t6r, t0: 0, t1: 0, die: false, busy: true, k: 0 };
}
function t6Frame(now) {
  T6.raf = 0; let on = false; now = Math.max(now, performance.now());
  for (const [bi, B] of T6.br.entries()) { B.mv = false; if (!B.busy) continue; const k = clamp((now - B.t0) / B.dur, 0, 1), e = B.back ? t6Ease.back(k, T6.br.length && B.dur > 700 ? 1.15 : .7) : t6Ease.out(k);
    B.e = e; B.R = Math.max(95, lerp(B.a, B.b, e)); B.mv = true; if (k >= 1) B.busy = false; else on = true;
    B.w.setAttribute('d', t6Wedge(bi, B.R)); B.p.setAttribute('d', t6Arc(bi, B.R)); B.t.style.opacity = B.R < 200 ? 0 : 1; }
  for (const E of T6.nd.values()) { const B = T6.br[E.n.br]; if (B.mv) E.r = lerp(E.ra, E.rb, B.e); }
  const at = n => { const E = T6.nd.get(n.id), r = E ? E.r : n.t6r || 0; return [Math.cos(n.an) * r, Math.sin(n.an) * r]; };
  for (const [id, E] of T6.nd) { const B = T6.br[E.n.br]; if (!E.busy && !B.mv) continue; let k, l;
    if (E.die) { k = 1 - clamp((now - E.t1) / (t6Calm() ? 1 : 240), 0, 1); l = k; if (k <= 0) { E.g.remove(); E.ln.forEach(x => x[0].remove()); T6.nd.delete(id); continue; } on = true; }
    else { const u = clamp((now - E.t0) / 380, 0, 1); k = u <= 0 ? 0 : t6Ease.back(u, 2); l = t6Ease.out(clamp((now - E.t0 + 200) / 320, 0, 1)); if (u >= 1) E.busy = false; else on = true; }
    E.k = k; const p = at(E.n); E.g.setAttribute('transform', `translate(${p[0].toFixed(1)},${p[1].toFixed(1)}) scale(${Math.max(.001, k).toFixed(3)})`);
    for (const [el, q] of E.ln) { const a = q ? at(NODE[q]) : [0, 0], show = !q || T6.nd.has(q); el.style.display = show && l > 0 ? '' : 'none'; el.setAttribute('x1', a[0].toFixed(1)); el.setAttribute('y1', a[1].toFixed(1)); el.setAttribute('x2', lerp(a[0], p[0], l).toFixed(1)); el.setAttribute('y2', lerp(a[1], p[1], l).toFixed(1)); } }
  t6Labels(); for (let i = T6.fx.length - 1; i >= 0; i--) { const F = T6.fx[i], u = (now - F.t0) / F.dur; if (u >= 1) { F.el.remove(); T6.fx.splice(i, 1); continue; } on = true; if (u < 0) continue; const p = at(F.n), e = t6Ease.out(u); F.el.setAttribute('transform', `translate(${p[0].toFixed(1)},${p[1].toFixed(1)})`); F.el.setAttribute('r', (14 + e * F.r).toFixed(1)); F.el.style.opacity = ((1 - u) * .9).toFixed(3); F.el.style.strokeWidth = (5 * (1 - u) + .5).toFixed(2); }
  if (T6.cam) { const C = T6.cam, u = clamp((now - C.t0) / C.dur, 0, 1), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; TV.x = lerp(C.a[0], C.b[0], e); TV.y = lerp(C.a[1], C.b[1], e); TV.s = lerp(C.a[2], C.b[2], e); if (u >= 1) T6.cam = null; else on = true; applyTV(); } else placePop();
  if (on && GAME.state === 'tree' && !T6.raf) T6.raf = requestAnimationFrame(t6Frame);
}
/* names ride along with their skills, and fade in once the skill has landed */
function t6Labels() { const el = $('#tlb'); if (!el) return; for (const g of el.children) { const E = T6.nd.get(g.dataset.id); if (!E) { g.style.opacity = 0; continue; } g.setAttribute('transform', `translate(${(Math.cos(E.n.an) * E.r).toFixed(1)},${(Math.sin(E.n.an) * E.r).toFixed(1)})`); g.style.opacity = E.die ? E.k * .6 : E.busy ? clamp((E.k - .7) * 3, 0, 1).toFixed(2) : 1; } }
function t6Burst(n) { const c = n.cc || BR[n.br].c, now = performance.now(); if (t6Calm()) return; for (const [d, r] of [[0, 46], [110, 78]]) { const el = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); el.setAttribute('fill', 'none'); el.setAttribute('stroke', c); el.setAttribute('r', 0); el.style.opacity = 0; el.style.pointerEvents = 'none'; $('#t6x').appendChild(el); T6.fx.push({ el, n, t0: now + d, dur: 620, r }); } }
/* until you pan or zoom yourself, the view eases back to keep the whole board in sight as it grows. After that it only drifts, and only
   far enough to show a new skill that would land off the edge of the screen */
function t6Look(list) {
  const svg = $('#tsvg'), w = svg.clientWidth || innerWidth, h = svg.clientHeight || innerHeight, mx = Math.min(130, w * .2), top = 130, bot = 150; let X = TV.x, Y = TV.y, S = TV.s;
  if (T6.auto) { S = t6Fit(); X = t6X(S); Y = t6Y(); }
  if (list.length < 6) for (const n of list) { const x = w / 2 + X + n.t6[0] * S, y = h / 2 + Y + n.t6[1] * S; if (x < mx) X += mx - x; if (x > w - mx) X += w - mx - x; if (y < top) Y += top - y; if (y > h - bot) Y += h - bot - y; }
  if (Math.abs(X - TV.x) + Math.abs(Y - TV.y) + Math.abs(S - TV.s) * 500 > 2) T6.cam = { a: [TV.x, TV.y, TV.s], b: [X, Y, S], t0: performance.now() + 90, dur: t6Calm() ? 1 : 800 };
}
/* the board sits a little below the middle, clear of the top bar. On a phone it sits in the gap between the bar and the panel */
function t6X(s) { const w = $('#tsvg').clientWidth || innerWidth; return w < 900 ? 0 : clamp(410 + (Math.max(...BR.map((_, bi) => t6Layout(bi).R)) + 45) * s - w / 2, 0, 130); } // and a little to the right, clear of the panel
function t6Y() { if (innerWidth >= 700) return 36; const H = $('#tsvg').clientHeight || innerHeight, b = $('#tree .tbar'), i = $('#tinfo'); return ((b ? b.offsetHeight : 130) + 44 + (i && i.offsetHeight ? i.offsetTop : H - 170)) / 2 - H / 2; }
/* the zoom the tree opens at: the whole board if it fits at a readable size */
function t6Fit() { const svg = $('#tsvg'), w = svg.clientWidth || innerWidth, h = (svg.clientHeight || innerHeight) - 84, R = Math.max(...BR.map((_, bi) => t6Layout(bi).R)) + 62; return clamp(Math.min(w * 1.15, h) / (2 * R), .33, 1); }
function t6Style() { if ($('#t6css')) return; const s = document.createElement('style'); s.id = 't6css'; s.textContent = '#tsvg .nd .t6m circle{stroke:none;filter:none;transition:opacity .3s}#tsvg .nd.own .t6m{display:none}#tsvg .t6t{transition:opacity .3s}#tsvg #t6l .ln.root{opacity:.3;stroke-width:3}#tsvg #tlb text{transition:none}'; document.head.appendChild(s); }
/* names may grow a little more than on the old tree, because there are fewer of them */
function t6Lz() { return t6On() ? .5 : .6; }
/* a slice's name shrinks to fit the length of its own rim */
function t6Names(lz) { if (!T6.open || !t6On() || !T6.br.length) return; T6.br.forEach((B, bi) => { const arc = (B.b + 40) * TAU / NB * .94, n = BR[bi].n.length; B.t.style.fontSize = clamp(arc / (n * .74), 19, 21 * lz).toFixed(1) + 'px'; }); }
{ const svg = $('#tsvg'); let px = 0, py = 0;
  svg.addEventListener('pointerdown', e => { T6.cam = null; px = e.clientX; py = e.clientY; });
  svg.addEventListener('pointermove', e => { if (e.buttons && Math.hypot(e.clientX - px, e.clientY - py) > 10) T6.auto = false; }); // a tap on a skill is not a pan
  svg.addEventListener('wheel', () => { T6.cam = null; T6.auto = false; }, { passive: true }); }
Object.assign(window.REFORT, { T6, t6Frame, t6On, t6Vis, t6Layout, TV, refreshTree, applyTV });
