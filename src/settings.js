// ================= critical-hit bullet camera =================
// A main-gun shot fired at the golden dinghy becomes a critical round: double damage, and the
// camera rides behind it in slow motion from the muzzle. Just before it lands the camera pulls back to the side so you
// see the impact up close, still in slow motion, then it cuts back to your view. Click to skip.
Object.assign(KC, { p: null, phase: '', hold: 0, dir: new THREE.Vector3(0, 0, 1), last: new THREE.Vector3(), focus: new THREE.Vector3(), look: new THREE.Vector3(), fov0: 42, shots: 0, t: 0 });
function kcRoll(W) {
  if (!SET.crit || KC.on || GAME.state !== 'wave') return false;
  if (W.kind === 'rail' || W.kind === 'water') return false; // instant beams have nothing to ride
  /* only a shot at the golden dinghy gets the bullet cam: the crosshair has to be on or right next to it */
  const b = typeof GOLD !== 'undefined' && GOLD.b;
  if (!b || b.dead || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) return false;
  /* it is fast, so players lead it: accept aim anywhere along where it will be while the round is in the air */
  const mz = BASE.gun ? BASE.gun.g.position : null, d = mz ? Math.hypot(AIM.x - mz.x, AIM.z - mz.z) : 80, T = .6 + d / Math.max(30, W.speed || 60) + .6;
  const ex = b.x + (b.vx || 0) * T, ez = b.z + (b.vz || 0) * T, sx = ex - b.x, sz = ez - b.z, L2 = sx * sx + sz * sz || 1;
  const u = clamp(((AIM.x - b.x) * sx + (AIM.z - b.z) * sz) / L2, -.15, 1), cx = b.x + sx * u, cz = b.z + sz * u;
  if (Math.hypot(AIM.x - cx, AIM.z - cz) > b.r + 4) return false;
  if (KC.endT && performance.now() - KC.endT < 4000) return false;
  return true;
}
function kcStart(p) {
  KC.on = true; KC.p = p; KC.phase = 'fly'; KC.hold = 0; KC.t = 0; KC.slow = SET.slow; KC.fov0 = camera.fov;
  KC.last.copy(p.m.position); KC.dir.set(0, 0, 1); KC.focus.copy(p.p1 || p.dest || p.m.position); KC.look.copy(KC.focus);
  KC.cam = camera.position.clone();
  /* long shots would crawl for ages: speed the flight up so it lasts about 2.4 s, then drop to full slow motion for the impact */
  const T0 = p.T || (p.m.position.distanceTo(KC.focus) / 50); KC.flySlow = clamp(T0 / 6, SET.slow, .7); KC.slow = KC.flySlow;
  /* every round: slow motion on the way in, then real speed for the hit so the blast lands hard */
  KC.rk = true;
  document.body.classList.add('kcam'); $('#kcTag').textContent = 'CRITICAL SHOT · ×2 DAMAGE';
  if (FPV.rig) FPV.rig.visible = false;
  AU.tone(220, 880, .35, .12, 'sawtooth');
}
function kcEnd() {
  if (!KC.on) return; KC.on = false; KC.p = null; KC.slow = 1; KC.endT = performance.now();
  document.body.classList.remove('kcam'); camera.fov = KC.fov0; camera.updateProjectionMatrix();
  if (FPV.rig) FPV.rig.visible = FPV.on && FPV.zoom < .55; /* only back in the gunner view if the player was in it */
  if (!FPV.on && typeof layoutCamera === 'function') try { layoutCamera(); } catch (_) { }
}
const _ku = new THREE.Vector3(0, 1, 0), _kt = new THREE.Vector3(), _kl = new THREE.Vector3();
function kcCamera(rawDt) {
  if (!KC.on) return;
  if (GAME.state !== 'wave' && GAME.state !== 'cleared') { kcEnd(); return; }
  KC.t += rawDt;
  const p = KC.p, alive = p && PROJ.includes(p);
  if (alive) {
    const pos = p.m.position, mv = _kt.subVectors(pos, KC.last); if (mv.lengthSq() > 1e-6) KC.dir.lerp(mv.normalize(), .5).normalize(); KC.last.copy(pos);
    if (p.dest) KC.focus.copy(p.dest); else if (p.p1) KC.focus.copy(p.p1);
    // time to impact in game seconds
    const tti = p.T ? (1 - p.t / p.T) * p.T : pos.distanceTo(KC.focus) / Math.max(10, p.sp || 40);
    if (KC.phase === 'fly' && tti < (KC.rk ? .7 : .22)) { KC.phase = 'near'; KC.slow = KC.rk ? 1 : SET.slow * .6; }
  } else if (KC.phase !== 'impact') { KC.phase = 'impact'; KC.hold = 0; KC.slow = KC.rk ? 1 : SET.slow * .6; }
  const side = new THREE.Vector3(-KC.dir.z, 0, KC.dir.x).normalize(), k = 1 - Math.exp(-rawDt * (KC.phase === 'fly' ? 14 : KC.rk ? 6 : 4));
  if (KC.phase === 'fly') { // ride just behind and above the round
    const pos = p.m.position, bk = p.k === 'kcb' ? 1.9 : p.k === 'rocket' ? 4 : 3, up = p.k === 'kcb' ? .35 : .8, sd = p.k === 'kcb' ? .8 : p.k === 'rocket' ? 1.8 : 1.9; _kt.copy(pos).addScaledVector(KC.dir, -bk).addScaledVector(side, sd); _kt.y += up; _kl.copy(pos).addScaledVector(KC.dir, 4);
    if (KC.t < .05) { KC.cam.copy(_kt); KC.look.copy(_kl); }
  } else { // pull back and to the side to watch the hit land
    const fx = KC.focus, fl = new THREE.Vector3(KC.dir.x, 0, KC.dir.z).normalize();
    const pb = 1 + Math.min(1.5, (p && p.rad || 3) / 6); _kt.copy(fx).addScaledVector(fl, -9 * pb).addScaledVector(side, 6.5 * pb); _kt.y = Math.max(fx.y, 0) + 3.6 * pb; _kl.copy(fx); _kl.y = Math.max(.6, fx.y);
    if (KC.phase === 'impact') { KC.hold += rawDt; if (KC.hold > (KC.rk ? 2.2 : 2.8)) { kcEnd(); return; } }
  }
  KC.cam.lerp(_kt, k); KC.look.lerp(_kl, k);
  camera.position.copy(KC.cam); camera.lookAt(KC.look);
  camera.fov = lerp(camera.fov, KC.phase === 'fly' ? 58 : 46, k); camera.updateProjectionMatrix();
  if (FPV.rig) FPV.rig.visible = false;
}
cv.addEventListener('pointerdown', e => { if (KC.on) { kcEnd(); e.stopImmediatePropagation(); } }, true);

// ================= FPS counter =================
/* Frames are counted against the real clock. The game's own frame time is capped at 50 ms so a stall does not throw the
   physics, and the counter used to be fed that capped time: it could never read below 20 and read high whenever frames
   ran long. It is measured all the time, shown or not, so a bug report always carries a figure. */
var FPS = { t0: 0, n: 0, last: 0, v: 0, ms: 0, worst: 0, w: 0 }; /* var: the frame loop starts before this file has run */
/* whole numbers from 10 up, one decimal below 10, two below 1 (0.35 fps) */
const fpsFmt = v => v >= 10 ? String(Math.round(v)) : v >= 1 ? v.toFixed(1) : v.toFixed(2);
document.addEventListener('visibilitychange', () => { if (FPS) FPS.last = 0; }); /* a hidden tab stops drawing: don't count the gap as one long frame */
function fpsTick() {
  if (!FPS) return;
  const now = performance.now(), el = $('#fpsBox'); if (el) el.classList.toggle('hide', !SET.fps);
  if (!FPS.last || now - FPS.last > 60000) { FPS.t0 = now; FPS.n = 0; FPS.w = 0; FPS.last = now; return; } /* the first frame, or back from a hidden tab (see below): start a fresh window. A slow frame is not a reason to start again: below 1 fps every frame is over a second long */
  FPS.n++; FPS.w = Math.max(FPS.w, now - FPS.last); FPS.last = now;
  const span = now - FPS.t0; if (span < 500) return;
  FPS.v = FPS.n * 1000 / span; FPS.ms = span / FPS.n; FPS.worst = FPS.w; FPS.t0 = now; FPS.n = 0; FPS.w = 0;
  if (el && SET.fps) { el.textContent = fpsFmt(FPS.v) + ' fps · ' + (FPS.ms >= 1000 ? (FPS.ms / 1000).toFixed(2) + ' s' : FPS.ms.toFixed(1) + ' ms'); el.style.color = FPS.v >= 50 ? '#7dff7a' : FPS.v >= 30 ? '#ffd65a' : '#ff7a6a'; }
}

// ================= settings menu =================
const QUAL = { potato: { pr: .4, sh: false, map: 256, potato: true }, low: { pr: .75, sh: false, map: 512 }, medium: { pr: 1, sh: true, map: 1024 }, high: { pr: MOBILE ? 1.5 : 2, sh: true, map: MOBILE ? 1024 : 2048 } };
function applySettings(first) {
  const q = QUAL[SET.quality] || QUAL.high;
  renderer.setPixelRatio(q.potato ? q.pr : Math.min(devicePixelRatio || 1, q.pr)); /* potato renders at 40% of the window's size and stretches it */
  { const was = POTATO; POTATO = !!q.potato;
    if (was !== POTATO || first) { /* potato thins the scenery: one spectator in four, three gulls, no clouds */
      if (typeof CROWD !== 'undefined') CROWD.forEach((f, i) => { if (f.g) f.g.visible = !POTATO || i % 4 === 0; });
      if (typeof GULLS !== 'undefined') GULLS.forEach((g, i) => { g.visible = !POTATO || i < 3; });
      if (typeof CLOUDS !== 'undefined') CLOUDS.forEach(c => { c.visible = !POTATO; });
      cv.style.imageRendering = POTATO ? 'pixelated' : ''; } }
  if (renderer.shadowMap.enabled !== q.sh || sun.shadow.mapSize.x !== q.map) {
    renderer.shadowMap.enabled = q.sh; sun.shadow.mapSize.set(q.map, q.map); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    if (!first) scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); });
  }
  if (!first) resize();
  if (AU.master) AU.master.gain.value = save.muted ? 0 : .5 * SET.vol;
  if (typeof musApply === 'function') try { musApply(); } catch (_) { }
}
function saveSettings() { try { localStorage.setItem('refort.settings', JSON.stringify(SET)); } catch (e) { } }
const SET_ROWS = [
  ['Golden dinghy camera', [
    ['crit', 'Bullet cam', 'When you fire at the golden dinghy, the round flies in slow motion with the camera riding behind it.', [[true, 'On'], [false, 'Off']]],
    ['slow', 'Slow motion', 'How slow time runs while the camera follows the round.', [[.2, 'Light'], [.1, 'Medium'], [.05, 'Heavy'], [.025, 'Extreme']]],
  ]],
  ['Graphics', [
    ['quality', 'Quality', 'Lower settings render fewer pixels and switch shadows off, for older phones and laptops. Potato is the last resort for really slow computers: a blocky picture, far fewer particles, a thin crowd, still flags and a sea that moves in steps.', [['potato', 'Potato'], ['low', 'Low'], ['medium', 'Medium'], ['high', 'High']]],
    ['sea', 'Sea', 'Rolling has real waves that break on the shore. Calm is flatter and runs faster. Automatic starts with rolling, and moves to calm on Low quality or if your device struggles.', [['auto', 'Automatic'], ['new', 'Rolling'], ['old', 'Calm']]],
    ['fx', 'Effects', 'Amount of smoke, spray and debris particles.', [[.5, 'Reduced'], [1, 'Full']]],
    ['shake', 'Screen shake', 'Camera shake from big guns and explosions.', [[true, 'On'], [false, 'Off']]],
    ['ft', 'Floating numbers', 'Coin and damage pop-ups over the sea.', [[true, 'On'], [false, 'Off']]],
    ['fps', 'FPS counter', 'Shows frames per second in the top corner.', [[false, 'Off'], [true, 'On']]],
  ]],
  ['Controls and sound', [
    ['sens', 'Gunner view sensitivity', 'How fast the mouse turns the gun in first-person view.', [[.5, 'Low'], [1, 'Normal'], [1.6, 'High'], [2.4, 'Very high']]],
    ['invY', 'Invert gunner view', 'Push the mouse up to aim down.', [[false, 'Off'], [true, 'On']]],
    ['vol', 'Volume', 'Master volume. The speaker button still mutes everything.', [[.25, '25%'], [.5, '50%'], [.75, '75%'], [1, '100%']]],
    ...([['music', 'Music', 'The Refort theme tune, playing in the background.', [[0, 'Off'], [.5, 'Quiet'], [1, 'Normal'], [1.6, 'Loud']]], ['voice', 'Voice lines', 'Spoken call-outs for strikes, waves and danger.', [[true, 'On'], [false, 'Off']]]]),
  ]],
];
function renderSettings() {
  let h = '';
  for (const [title, rows] of SET_ROWS) {
    h += `<h3>${title}</h3>`;
    for (const [key, name, desc, opts] of rows) h += `<div class="srow"><div><b>${name}</b><small>${desc}</small></div><div class="seg">${opts.map(([v, l]) => `<button data-k="${key}" data-v='${JSON.stringify(v)}' class="${SET[key] === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>`;
  }
  if (typeof cheatsHTML === 'function') h += cheatsHTML();
  $('#setBody').innerHTML = h; if (typeof cheatsWire === 'function') cheatsWire();
}
var SET_FROM = '';
function openSettings() { SET_FROM = GAME.state; if (GAME.state === 'wave') togglePause(); renderSettings(); $('#settings').classList.remove('hide'); AU.ui(); }
function closeSettings() { $('#settings').classList.add('hide'); saveSettings(); if (SET_FROM === 'wave' && GAME.state === 'paused') togglePause(); SET_FROM = ''; }
$('#setBody').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; SET[b.dataset.k] = JSON.parse(b.dataset.v); if (b.dataset.k === 'sea' || b.dataset.k === 'quality') lsSet('refort.v6slow', null); saveSettings(); applySettings(); renderSettings(); AU.ui(); });
$('#setClose').onclick = closeSettings;
/* wipe every bit of progress: two taps, the second within 4 seconds, then a fresh start */
$('#setWipe').onclick = () => {
  const b = $('#setWipe'), n = $('#setWipeNote');
  if (!b.classList.contains('arm')) { b.classList.add('arm'); b.textContent = 'Tap again to erase everything'; n.textContent = 'This cannot be undone.'; clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('arm'); b.textContent = 'Reset all progress'; n.textContent = 'Erases your skill points, skill tree, trophies, best wave and any saved run. Your settings and leaderboard name are kept.'; }, 4000); AU.ui(); return; }
  try { ['refort.v1', 'refort.run.v1', 'refort.rez.v1', 'refort.devBak'].forEach(k => localStorage.removeItem(k)); } catch (e) { }
  window.__wiped = true; b.textContent = 'Progress erased'; setTimeout(() => location.reload(), 400);
};
$('#setReset').onclick = () => { Object.assign(SET, SET_DEF); saveSettings(); applySettings(); renderSettings(); };
for (const id of ['#mSet', '#pSet', '#bSet']) if ($(id)) $(id).addEventListener('click', e => { e.stopPropagation(); openSettings(); });
addEventListener('keydown', e => { if (e.code === 'Escape' && !$('#settings').classList.contains('hide')) { closeSettings(); e.stopImmediatePropagation(); } }, true);
applySettings(true);
Object.assign(window.REFORT, { PJ, TV, applyTV, TIERS, PROJ, SET, KC, openSettings, applySettings, kcRoll });
Object.assign(window.REFORT, { makeTurret, makeMainWeapon });
Object.assign(window.REFORT, { FPS });
