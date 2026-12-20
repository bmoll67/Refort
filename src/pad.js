// ================= game controller (live since 2.0) =================
// Xbox and PlayStation pads through the browser Gamepad API (standard mapping: A/Cross 0, B/Circle 1, X/Square 2,
// Y/Triangle 3, LB/L1 4, RB/R1 5, LT/L2 6, RT/R2 7, View/Share 8, Menu/Options 9, D-pad 12-15).
// Battle: left stick moves the crosshair, right stick pans the view, RT fires (or calls the picked support),
// LB/RB pick a support, A calls it, B cancels it, Y gunner view, D-pad up/down zoom, Menu pauses.
// Jet: left stick pitch and roll (soft curve), LB/RB rudder, right stick yaw, A thrust, B brake, RT fires, LT aims in, D-pad picks the weapon, View cockpit.
// Helicopter: left stick forward/back and bank, right stick turns and aims, LB/RB turn, A climb, B descend, RT fires, LT aims in, D-pad weapon, View cockpit.
// The on-screen prompts switch to Xbox buttons while the pad is in use, and back to keys once the keyboard or mouse is used.
// Menus: D-pad or left stick moves between buttons, A presses, B goes back.
var PADI = { on: false, lx: 0, ly: 0, rx: 0, ry: 0, lt: 0, rt: 0, lb: 0, rb: 0, a: 0, b: 0 };
const PAD = { prev: [], t: 0, focus: null, navT: 0, fired: false, last: 0, ui: false };
/* Xbox button glyphs for the on-screen prompts */
const PADG = { A: ['a', 'A'], B: ['b', 'B'], X: ['x', 'X'], Y: ['y', 'Y'], LB: ['sh', 'LB'], RB: ['sh', 'RB'], LT: ['sh', 'LT'], RT: ['sh', 'RT'], LS: ['st', 'LS'], RS: ['st', 'RS'], DP: ['dp', '✚'], VIEW: ['sh', '⧉'], MENU: ['sh', '☰'], UP: ['dp', '▲'], DOWN: ['dp', '▼'], LEFT: ['dp', '◀'], RIGHT: ['dp', '▶'] };
const xg = k => `<span class="xb ${PADG[k][0]}">${PADG[k][1]}</span>`;
const PAD_WDIR = { gun: 'UP', msl: 'RIGHT', bomb: 'DOWN', rkt: 'LEFT' }; // D-pad picks the weapon directly
function padHelp(kind) {
  return kind === 'heli'
    ? `${xg('LS')} forward/back and bank · ${xg('RS')} turn and aim · ${xg('LB')}${xg('RB')} turn · ${xg('A')} climb · ${xg('B')} descend · ${xg('RT')} fire · ${xg('LT')} aim in · ${xg('DP')} weapon · ${xg('VIEW')} cockpit · ${xg('MENU')} pause`
    : `${xg('LS')} pitch and roll · ${xg('LB')}${xg('RB')} rudder · ${xg('RS')} yaw · ${xg('A')} thrust · ${xg('B')} brake · ${xg('RT')} fire · ${xg('LT')} aim in · ${xg('DP')} weapon · ${xg('VIEW')} cockpit · ${xg('MENU')} pause`;
}
/* swap every on-screen prompt between keyboard/mouse and controller */
function padUI(on) {
  if (PAD.ui === on) return; PAD.ui = on; document.body.classList.toggle('padUI', on);
  const sw = (sel, pad) => { const e = $(sel); if (!e) return; if (e.dataset.kb == null) e.dataset.kb = e.innerHTML; e.innerHTML = on ? pad : e.dataset.kb; };
  sw('#bFPV', `Gunner view ${xg('Y')}`); sw('#bPause', `Pause ${xg('MENU')}`);
  sw('#fpvHint', `${xg('LS')} look · ${xg('RT')} fire · ${xg('Y')} leave`);
  const ck = document.querySelector('#jfHud .jfCk'); if (ck) ck.innerHTML = on ? `Cockpit ${xg('VIEW')}` : 'Cockpit';
  if (typeof jfHelpSet === 'function') jfHelpSet(); if (JF.on && typeof jwHud === 'function') jwHud();
}
addEventListener('keydown', () => padUI(false), true);
addEventListener('mousedown', () => padUI(false), true);
addEventListener('mousemove', e => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 6) padUI(false); }, true);
addEventListener('touchstart', () => padUI(false), { capture: true, passive: true });
const padDev = () => true; // live since 2.0
const padDZ = v => Math.abs(v) < .15 ? 0 : (v - Math.sign(v) * .15) / .85; // dead zone, rescaled so the stick still reaches 1
function padGet() {
  const L = navigator.getGamepads ? navigator.getGamepads() : []; let g = null;
  for (const p of L) if (p && p.connected && (!g || p.timestamp > g.timestamp)) g = p;
  return g;
}
function padToast(t) {
  let d = $('#padToast'); if (!d) { d = document.createElement('div'); d.id = 'padToast'; document.body.appendChild(d); }
  d.textContent = t; d.classList.add('on'); clearTimeout(PAD.tt); PAD.tt = setTimeout(() => d.classList.remove('on'), 2600);
}
addEventListener('gamepadconnected', e => { if (padDev()) padToast('🎮 Controller connected'); });
addEventListener('gamepaddisconnected', () => { PADI.on = false; if (padDev()) padToast('Controller disconnected'); });
/* the screen on top: a dialog first, then the open overlay */
function padLayer() {
  for (const id of ['#bug', '#nameBox', '#settings', '#casino']) { const e = $(id); if (e && !e.classList.contains('hide') && e.offsetParent !== null) return e; }
  for (const id of OVS) { const e = $(id); if (e && !e.classList.contains('hide')) return e; }
  return null;
}
function padButtons(root) {
  return [...root.querySelectorAll('button, [data-k], .card, a[href], input, select, summary')].filter(b => {
    if (b.disabled || b.offsetParent === null) return false;
    if (!(b.textContent || '').trim() && !/INPUT|SELECT/.test(b.tagName) && !b.getAttribute('aria-label') && !b.title) return false; const r = b.getBoundingClientRect();
    return r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  });
}
function padFocus(b) {
  if (PAD.focus) PAD.focus.classList.remove('padFocus'); PAD.focus = b;
  if (b) { b.classList.add('padFocus'); try { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) { } }
}
/* move to the nearest button in the pushed direction */
function padNav(root, dx, dy) {
  const B = padButtons(root); if (!B.length) return;
  if (!PAD.focus || !B.includes(PAD.focus)) { padFocus(B[0]); return; }
  const r0 = PAD.focus.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2; let best = null, bs = 1e9;
  for (const b of B) { if (b === PAD.focus) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
    const along = x * dx + y * dy, across = Math.abs(x * dy - y * dx); if (along <= 2) continue; const s = along + across * 2.2; if (s < bs) { bs = s; best = b; } }
  if (best) { padFocus(best); if (typeof AU !== 'undefined' && AU.ui) try { AU.ui(); } catch (_) { } }
}
function padBack(root) {
  const B = padButtons(root).filter(b => /^\s*(←\s*)?(back|close|cancel|resume)/i.test(b.textContent || '') || /back|close/i.test(b.id || ''));
  if (B.length) B[0].click(); else if (GAME.state === 'paused') togglePause();
}
function padSupCycle(d) {
  if (!RUN || !RUN.supLeft) return; const K = Object.keys(SUP).filter(k => supUses(k) > 0 && RUN.supLeft[k] > 0); if (!K.length) return;
  const i = K.indexOf(GAME.sup), n = i < 0 ? (d > 0 ? 0 : K.length - 1) : (i + d + K.length) % K.length; GAME.sup = null; selectSup(K[n]);
}
function padLoop(now) {
  requestAnimationFrame(padLoop);
  const dt = Math.min(.05, (now - (PAD.last || now)) / 1000); PAD.last = now;
  if (!padDev()) { PADI.on = false; return; }
  const g = padGet(); if (!g) { PADI.on = false; return; }
  const bt = i => !!(g.buttons[i] && g.buttons[i].pressed), val = i => g.buttons[i] ? g.buttons[i].value : 0;
  const hit = i => bt(i) && !PAD.prev[i]; // pressed this frame
  const ax = i => padDZ(g.axes[i] || 0);
  PADI.on = true; PADI.lx = ax(0); PADI.ly = ax(1); PADI.rx = ax(2); PADI.ry = ax(3); PADI.lt = val(6); PADI.rt = val(7); PADI.lb = bt(4) ? 1 : 0; PADI.rb = bt(5) ? 1 : 0; PADI.a = bt(0) ? 1 : 0; PADI.b = bt(1) ? 1 : 0;
  if (!PAD.ui && (g.buttons.some(b => b.pressed) || [0, 1, 2, 3].some(i => Math.abs(g.axes[i] || 0) > .4))) padUI(true); // the pad is in use: show its buttons
  const layer = padLayer(), menu = layer || GAME.state !== 'wave' || GAME.casino;
  if (hit(9) && (GAME.state === 'wave' || GAME.state === 'paused')) togglePause();
  if (menu) {
    if (PAD.fired) { GAME.firing = false; PAD.fired = false; }
    const root = layer || document.body;
    let dx = (bt(15) ? 1 : 0) - (bt(14) ? 1 : 0), dy = (bt(13) ? 1 : 0) - (bt(12) ? 1 : 0);
    if (!dx && !dy && Math.hypot(PADI.lx, PADI.ly) > .6) { if (Math.abs(PADI.lx) > Math.abs(PADI.ly)) dx = Math.sign(PADI.lx); else dy = Math.sign(PADI.ly); }
    PAD.navT -= dt; if (!dx && !dy) PAD.navT = 0;
    else if (PAD.navT <= 0) { padNav(root, dx, dy); PAD.navT = PAD.navHeld ? .13 : .32; PAD.navHeld = true; }
    if (!dx && !dy) PAD.navHeld = false;
    if (PAD.focus && !padButtons(root).includes(PAD.focus)) padFocus(null);
    if (!PAD.focus && layer) { const B = padButtons(root); if (B.length) padFocus(B.find(b => b.tagName === 'BUTTON') || B[0]); } // a new screen: start on its first button
    if (hit(0)) { if (!PAD.focus) padNav(root, 0, 1); else PAD.focus.click(); }
    if (hit(1)) padBack(root);
    /* right stick scrolls long screens (shop, update log) */
    if (Math.abs(PADI.ry) > .1) { const s = root.querySelector('.box') || root; s.scrollTop += PADI.ry * 900 * dt; root.scrollTop += PADI.ry * 900 * dt; }
  } else {
    if (PAD.focus) padFocus(null);
    if (JF.on) { // flying
      const f = val(7) > .3; if (f !== PAD.fired) GAME.firing = f; PAD.fired = f; // RT fires
      JF.zm = (JF.zm || 0) + ((PADI.lt > .15 ? PADI.lt : 0) - (JF.zm || 0)) * Math.min(1, dt * 7); // LT: aim in, closing the view on the sight
      if (typeof jwSelect === 'function') { if (hit(12)) jwSelect('gun'); if (hit(15)) jwSelect('msl'); if (hit(13)) jwSelect('bomb'); if (hit(14)) jwSelect('rkt'); } // D-pad: up cannon, right missiles, down bombs, left rockets
      if (hit(8) && typeof ckToggleView === 'function') ckToggleView(); // View/Share: cockpit
      if (JF.kind === 'heli' && JF.ph === 'fly' && (PADI.rx || PADI.ry || PADI.lb || PADI.rb)) { // the right stick turns the heading and aims the nose, like the mouse; LB/RB are the pedals
        if (!JF.mOn) { JF.mOn = true; JF.my = JF.hy; }
        const ex = v => v * (.22 + .78 * v * v); JF.my -= ex(PADI.rx) * 1.3 * dt; JF.my += (PADI.lb - PADI.rb) * 1.1 * dt; JF.mp = clamp(JF.mp - ex(PADI.ry) * 1.1 * dt, -1, 1);
      }
    } else if (FPV.on) { // gunner view: left stick looks, RT fires
      FPV.yaw = clamp(FPV.yaw - PADI.lx * 1.6 * dt, -1.75, 1.75); FPV.pitch = clamp(FPV.pitch - PADI.ly * 1.1 * dt, -.62, .5);
      const f = val(7) > .3; if (f !== PAD.fired) GAME.firing = f; PAD.fired = f;
      if (hit(3)) toggleFPV();
    } else { // battle view
      const W = innerWidth, H = innerHeight, m = Math.hypot(PADI.lx, PADI.ly);
      if (AIM.sx == null) { AIM.sx = W / 2; AIM.sy = H * .42; }
      if (m > 0) { const v = 900 * Math.pow(Math.min(1, m), 1.8) * Math.min(1, Math.max(W, H) / 900); AIM.sx = clamp(AIM.sx + PADI.lx / m * v * dt * Math.min(1, m), 12, W - 12); AIM.sy = clamp(AIM.sy + PADI.ly / m * v * dt * Math.min(1, m), 92, H - 16); }
      if (m > 0 || PADI.rx || PADI.ry) aimAt(AIM.sx, AIM.sy);
      if (PADI.rx || PADI.ry) { // pan the view, relative to where the camera looks
        const f = new THREE.Vector3(CAM.tgt.x - CAM.pos.x, 0, CAM.tgt.z - CAM.pos.z).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), ZOOM.rot || 0), rt = new THREE.Vector3(-f.z, 0, f.x), v = 70 * Math.max(.45, ZOOM.z) * dt;
        ZOOM.pan.x = clamp(ZOOM.pan.x + (f.x * -PADI.ry + rt.x * PADI.rx) * v, -220, 220); ZOOM.pan.z = clamp(ZOOM.pan.z + (f.z * -PADI.ry + rt.z * PADI.rx) * v, -40, 220);
      }
      if (bt(12) || bt(13)) zoomBy(Math.exp(((bt(13) ? 1 : 0) - (bt(12) ? 1 : 0)) * dt * 1.2), AIM.sx, AIM.sy); // D-pad up zooms in toward the crosshair
      if (hit(4)) padSupCycle(-1); if (hit(5)) padSupCycle(1);
      if (hit(1) && GAME.sup) selectSup(null);
      if (hit(3)) toggleFPV();
      const call = hit(0) || (GAME.sup && val(7) > .5 && !PAD.prev[7]);
      if (GAME.sup) { if (call && AIM.ok) callSupport(GAME.sup, AIM.x, AIM.z); if (PAD.fired) { GAME.firing = false; PAD.fired = false; } }
      else { const f = val(7) > .3; if (f !== PAD.fired) GAME.firing = f; PAD.fired = f; }
    }
  }
  PAD.prev = g.buttons.map((b, i) => i === 7 ? b.value > .5 : b.pressed);
}
requestAnimationFrame(padLoop);
