/* =====================================================================================================================
   Dev mode: fly the attack helicopter. It shares the jet's HUD, weapons, collision and crash handling (the JF state with
   JF.kind = 'heli'), but has its own flight model, built to be smooth and forgiving:
     W / S   cyclic forward / back: the nose dips to speed up and lifts to slow down or back off
     A / D   cyclic left / right: bank and slide that way; with forward speed the bank turns the helicopter
     Q / E   pedals: turn on the spot
     Shift / Ctrl   collective: climb / descend; let go and it holds its height
   Hands off, the stability system levels the helicopter and brings it to a hover.
   ===================================================================================================================== */
const HF_HULL = (() => { const a = [[0, -.3, 4.9], [0, -1.55, 2.5], [0, -1.55, -1.5], [1.1, -1.5, 1], [-1.1, -1.5, 1], [0, .6, -8.6], [0, 2.4, -8.9], [0, 1.6, 0]];
  for (let k = 0; k < 8; k++) { const t = k / 8 * TAU; a.push([Math.cos(t) * 8.3, 2.2, -.3 + Math.sin(t) * 8.3]); } // the rotor disc
  return a.map(v => new THREE.Vector3(...v)); })();
function hfSpawn() {
  jfClear();
  jgWorld(); jgFarSea(true);
  const h = makeHeli(); scene.add(h); if (AIRF.heli) AIRF.heli.visible = false;
  const yaw = AIRF.padYaw; h.position.copy(AIRF.padPos); h.rotation.set(0, yaw, 0);
  const fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  Object.assign(JF, {
    on: true, kind: 'heli', m: h, ph: 'spool', t: 0, air: 0, spd: 0, thr: .5, vel: new THREE.Vector3(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0, 'YXZ')),
    rate: new THREE.Vector3(), inp: { p: 0, r: 0, y: 0, c: 0 }, fwd0: fwd, cd: 0, rounds: [], crashT: 0, gunSide: 1, pace: 1,
    hy: yaw, my: yaw, mp: 0, mOn: false, ap: 0, vp: 0, bt: 0, spin: false, sflip: false, hp: 0, hr: 0, hyr: 0, rs: 0, ground: AIRF.padPos.y, hull: HF_HULL,
    hard: { msl: [[1.75, -.55, .6], [-1.75, -.55, .6]], rkt: [[1.45, -.5, .9], [-1.45, -.5, .9]], bomb: [[0, -1.6, 0]] },
    camP: h.position.clone().addScaledVector(fwd, -18).add(new THREE.Vector3(0, 6, 0)), camL: h.position.clone().addScaledVector(fwd, 100), camUp: new THREE.Vector3(0, 1, 0), fov: camera.fov
  });
  h.userData.stores = {};
  JF_GYRO.b0 = JF_GYRO.g0 = null; jwArm(); jgHeights();
  document.body.classList.add('jfOn'); jfHud(true); jwHud();
  try { AU.noise(2.2, 'lowpass', 140, .25, 1.4); } catch (e) { }
}
function hfInput() { // stick, pedals and collective, all -1..1
  const K = c => JF_KEYS.has(c) ? 1 : 0;
  const ar = K('ArrowRight') - K('ArrowLeft'); // arrow keys: bank and turn together
  let p = K('KeyS') - K('KeyW'), r = K('KeyD') - K('KeyA') + ar, y = K('KeyQ') - K('KeyE') - ar * .7, c = (K('ShiftLeft') || K('ShiftRight')) - (K('ControlLeft') || K('ControlRight'));
  if (JF.sflip) { if (K('KeyS')) p = K('KeyW') ? 0 : -1; else JF.sflip = false; } // after swinging round, S carries on the same way
  if (GAME.touch) {
    const g = jfGyroInput(), jx = typeof JOY !== 'undefined' && JOY.on ? JOY.dx : 0, jy = typeof JOY !== 'undefined' && JOY.on ? JOY.dy : 0;
    if (g) { p = g[0]; r = g[1]; y = -jx; c = -jy; } // tilt for the cyclic; stick: sideways to turn, up and down for the collective
    else { p = jy; r = jx; y = 0; c = 0; }
  }
  if (PADI.on) { const ex = v => v * (.22 + .78 * v * v); /* soft in the middle, full at the stops */ p += ex(PADI.ly) * .85; r += ex(PADI.lx) * .75; c += PADI.a - PADI.b; } // A climbs, B descends // controller (the right stick turns and aims, in pad.js)
  return { p: clamp(p, -1, 1), r: clamp(r, -1, 1), y: clamp(y, -1, 1), c: clamp(c, -1, 1) };
}
/* mouse flying: side to side swings the heading round to follow it, up and down lifts or dips the nose.
   Click the view to capture the mouse (Esc frees it). */
const hfWrap = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
addEventListener('mousemove', e => {
  if (!JF.on || JF.kind !== 'heli' || JF.ph !== 'fly' || GAME.touch || GAME.state !== 'wave') return;
  if (document.pointerLockElement !== cv && !(e.buttons & 1)) return; // captured, or drag with the button held
  const s = .0024 * ((typeof SET !== 'undefined' && SET.sens) || 1);
  if (!JF.mOn) { JF.mOn = true; JF.my = JF.hy; }
  JF.my -= e.movementX * s; if (Math.abs(hfWrap(JF.my - JF.hy)) > 1.2) JF.my = JF.hy + Math.sign(hfWrap(JF.my - JF.hy)) * 1.2;
  JF.mp = clamp(JF.mp - e.movementY * s * .9 * (typeof SET !== 'undefined' && SET.invY ? -1 : 1), -1, 1);
});
/* Esc frees a captured mouse before the game sees the key, so losing the capture mid-flight opens the pause menu */
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && JF.on && JF.kind === 'heli' && GAME.state === 'wave' && typeof togglePause === 'function') togglePause(); });
addEventListener('mousedown', e => { if (JF.on && JF.kind === 'heli' && GAME.state === 'wave' && !GAME.touch && e.target === cv && document.pointerLockElement !== cv) try { cv.requestPointerLock(); } catch (_) { } });
const _hfF = new THREE.Vector3(), _hfR = new THREE.Vector3(), _hfE = new THREE.Euler(0, 0, 0, 'YXZ');
function hfTick(dt, t) {
  const h = JF.m, P = h.position, u = h.userData;
  /* rotors: spin up on the pad, then run at flight speed */
  JF.rs = Math.min(1, JF.rs + dt / 1.8); u.rot.rotation.y += dt * 30 * JF.rs * JF.rs; u.tr.rotation.x += dt * 48 * JF.rs;
  if (u.beacon) u.beacon.visible = (t * 1.4) % 1 < .15;
  if (JF.ph === 'spool') { if (JF.t > 1.9) { JF.ph = 'climb'; JF.t = 0; } }
  else if (JF.ph === 'climb') { // the autopilot lifts off and climbs to a safe hover, then hands over
    JF.vel.y += ((6 - JF.vel.y)) * Math.min(1, dt * 2);
    if (P.y > JF.ground + 14) { JF.ph = 'fly'; JF.t = 0; JF_GYRO.b0 = JF_GYRO.g0 = null; jfMsg(JF.fuelGo ? 'You have control' : 'You have control · Sink every boat to win the wave', JF.fuelGo ? 1.6 : 5); }
  }
  const I = JF.ph === 'fly' ? hfInput() : { p: 0, r: 0, y: 0, c: 0 }, S = JF.inp, ease = 1 - Math.exp(-dt * 6);
  S.p += (I.p - S.p) * ease; S.r += (I.r - S.r) * ease; S.y += (I.y - S.y) * ease; S.c += (I.c - S.c) * ease;
  const fwd = _hfF.set(Math.sin(JF.hy), 0, Math.cos(JF.hy)), right = _hfR.set(-Math.cos(JF.hy), 0, Math.sin(JF.hy));
  const vf = JF.vel.dot(fwd), vr = JF.vel.dot(right), spd = Math.hypot(JF.vel.x, JF.vel.z);
  /* attitude: the cyclic sets the target pitch and bank; hands off, the stability system levels out and trims for a hover */
  let tp = -S.p * .36, tr = S.r * .42; // tp is the drive tilt: it moves the helicopter but only shows on the hull when backing up
  if (Math.abs(I.p) < .05) tp = clamp(-vf * .01, -.1, .1); // hands off: the nose lifts against forward drift (and dips against backward) to settle into a hover
  if (Math.abs(I.r) < .05) tr = clamp(-vr * .012, -.1, .1);
  if (Math.abs(I.p) < .05 && Math.abs(vf) < 1) tp = 0;
  JF.hp += (tp - JF.hp) * (1 - Math.exp(-dt * 2.6)); JF.hr += (tr - JF.hr) * (1 - Math.exp(-dt * 3));
  /* aim: the mouse only pitches the nose to aim, it never moves the helicopter; W and S never change the aim, except
     that backing up lifts the nose */
  JF.ap = (JF.ap || 0) + ((JF.mOn ? -JF.mp * .5 : 0) - (JF.ap || 0)) * (1 - Math.exp(-dt * 8));
  JF.vp = clamp(JF.ap + Math.min(0, JF.hp), -.6, .55);
  /* yaw: pedals turn on the spot; with speed, a bank swings the nose round into a smooth coordinated turn */
  const coord = -9.8 * Math.tan(JF.hr) / Math.max(14, spd) * clamp(vf / 18, 0, 1);
  let yr = S.y * 1.25 + coord;
  if (JF.mOn) { JF.my += yr * dt; yr = clamp(hfWrap(JF.my - JF.hy) * 3, -1.6, 1.6); } // the nose chases the mouse heading; pedals and banking still turn it
  /* flying backwards for over 0.75 seconds: slowly swing round to face the way you're going, then S keeps you going
     that way (as forward) until you let go */
  JF.bt = vf < -2 && !JF.spin ? (JF.bt || 0) + dt : 0;
  if (JF.bt > .75) { JF.spin = true; JF.tdir = new THREE.Vector3(JF.vel.x, 0, JF.vel.z).normalize(); JF.bt = 0; }
  if (JF.spin) {
    const d = hfWrap(Math.atan2(JF.tdir.x, JF.tdir.z) - JF.hy); yr = clamp(d * 1.2, -.9, .9); JF.my = JF.hy;
    if (Math.abs(d) < .08 || spd < 1.5 || (I.p < .05 && !JF_KEYS.has('KeyS'))) { JF.spin = false; JF.sflip = JF_KEYS.has('KeyS'); }
  }
  JF.hyr += (yr - JF.hyr) * (1 - Math.exp(-dt * 3.5)); JF.hy += JF.hyr * dt;
  /* forces: the tilted rotor pulls the helicopter along; drag holds the top speed to about 40 m/s */
  const ax = 2.6 * 9.8 * Math.tan(JF.hp), ar = 2.6 * 9.8 * Math.tan(JF.hr) * (1 - .5 * clamp(vf / 30, 0, 1));
  if (JF.ph === 'fly') { JF.vel.addScaledVector(JF.spin ? JF.tdir : fwd, (JF.spin ? Math.abs(ax) : ax) * dt).addScaledVector(right, ar * dt); }
  JF.vel.x -= JF.vel.x * .26 * dt; JF.vel.z -= JF.vel.z * .26 * dt;
  if (JF.ph === 'fly') { const vy = S.c * 10; JF.vel.y += (vy - JF.vel.y) * (1 - Math.exp(-dt * 2.2)); } // let go of the collective and it holds its height
  P.addScaledVector(JF.vel, dt);
  /* the hull: pitch and bank from the cyclic, plus a little flare with sideslip */
  _hfE.set(JF.vp, JF.hy, JF.hr); JF.q.setFromEuler(_hfE); h.quaternion.copy(JF.q);
  if (u.hull) u.hull.rotation.set(0, 0, 0);
  JF.thr = clamp(.5 + S.c * .4 + Math.abs(JF.hp) * .4, 0, 1);
  /* rotor wash on the water when low */
  const gy = jgGroundAt(P.x, P.z); if (P.y - gy < 14 && R() < .5 && P.z > edgeZ(P.x)) { const a = R() * TAU, r = rr(4, 9); FX.add(P.x + Math.cos(a) * r, .3, P.z + Math.sin(a) * r, Math.cos(a) * 6, .8, Math.sin(a) * 6, .9, .6, 2.2, .92, .95, .98, .35, 1, 0); }
  /* keep to the play area and under the ceiling */
  const out = Math.max(Math.abs(P.x) - 360, P.z - 1060, -P.z - 340, P.y - JF_CEIL);
  if (out > 0) { const back = _jfA.set(-P.x, 0, (P.z > 1000 ? 500 : 120) - P.z).normalize(); JF.vel.addScaledVector(back, Math.min(1, out / 30) * 12 * dt); if (P.y > JF_CEIL) JF.vel.y = Math.min(JF.vel.y, -2); jfMsg('Turn back to the coast', .3); }
  if (JF.ph === 'fly') { const hit = jgCollide(); if (hit) jfCrash(hit); }
}
/* chase camera: behind the helicopter on its heading, the horizon kept level; the view dips with the nose so the
   gunsight sits where the chin gun is pointing */
function hfCamera(dt) {
  const P = JF.m.position, f = _hfF.set(Math.sin(JF.hy), 0, Math.cos(JF.hy)), pa = JF.ph === 'fly' ? (JF.vp || 0) * .55 + .12 : .1;
  const want = P.clone().addScaledVector(f, -17).add(_jfA.set(0, 17 * Math.tan(pa + .26), 0)); // rises as the view dips, so the helicopter stays just below the sight
  JF.camP.lerp(want, JF.ph === 'crash' ? 0 : 1 - Math.exp(-dt * 7));
  const dir = _jfV.copy(f).multiplyScalar(Math.cos(pa)); dir.y = -Math.sin(pa);
  JF.camL.lerp(_jfR.copy(P).addScaledVector(dir, 250), 1 - Math.exp(-dt * 9)); JF.camUp.set(0, 1, 0);
  camera.position.copy(JF.camP); camera.up.copy(JF.camUp); camera.lookAt(JF.camL); jgSkyFollow(true);
  { const fv = 60 * jfZoomF(); if (Math.abs(camera.fov - fv) > .05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * (JF.zm ? 6 : 2)); camera.updateProjectionMatrix(); } }
}

/* switch the helicopters to the high-detail model and skin now that the camo generator has loaded, and swap the one
   parked on the helipad */
HELI_HD = true; HELI_KIT = null;
(function heliPadHD() {
  const o = AIRF.heli; if (!o) return; const h = makeHeli(); h.position.copy(o.position); h.rotation.copy(o.rotation); h.visible = o.visible;
  if (o.parent) o.parent.add(h); if (o.parent) o.parent.remove(o); AIRF.heli = h;
})();
Object.assign(window.REFORT, { makeHeli, AIRJ: () => AIRF.jets, AIRF });
