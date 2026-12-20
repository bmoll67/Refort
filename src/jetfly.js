/* the jet covers ground at this fraction of its flight-model speed (halved so it is easier to handle over the small play area) */
var JF_PACE = .5, JF_PACE_AIR = .3, JF_CEIL = 320; // ceiling raised so there is room to set up dive attacks // take-off at half pace; once flying, a further 25% slower
function jfPaceNow() { if (JF.kind === 'heli') return 1; return JF.ph === 'fly' ? (JF.pace || JF_PACE) : JF_PACE; }
// ================= dev mode: fly the strike jet yourself =================
// Chosen in the Quartermaster before a wave (dev mode only). The jet lines up on the airfield runway, rolls, rotates and
// climbs out on its own; one second after lift-off, once it has height, the controls are yours.
//   PC:    W / S pitch (W noses down, S pulls up), A / D roll, Q / E rudder, Shift throttle up, Ctrl throttle down,
//          Space or the left mouse button fires the nose cannon.
//   Phone: tilt the phone to pitch and roll (gyroscope), the left stick for throttle (up / down) and rudder (left / right),
//          FIRE for the cannon. Without a gyroscope the stick flies the jet instead.
// The flight model is smoothed throughout: stick inputs ease in, control rates build up and die away, the nose
// follows banked turns, and the airframe carries its speed, so nothing snaps or jolts.
// (JF itself is declared in core.js so the frame loop can test JF.on before this file has run)
const JF_KEYS = new Set();
addEventListener('keydown', e => { if (!JF.on) return; if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; JF_KEYS.add(e.code); if (['ShiftLeft', 'ShiftRight', 'ControlLeft', 'ControlRight', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); });
addEventListener('keyup', e => JF_KEYS.delete(e.code));
addEventListener('blur', () => JF_KEYS.clear());
/* gyroscope: tilt relative to how the phone was held when control was handed over */
const JF_GYRO = { ok: false, beta: 0, gamma: 0, b0: null, g0: null, seen: 0 };
function jfGyroAsk() {
  try {
    const D = window.DeviceOrientationEvent;
    if (D && typeof D.requestPermission === 'function') D.requestPermission().then(r => { if (r === 'granted') jfGyroListen(); }).catch(() => { });
    else if (D) jfGyroListen();
  } catch (e) { }
}
let _jfGyroOn = false;
function jfGyroListen() {
  if (_jfGyroOn) return; _jfGyroOn = true;
  addEventListener('deviceorientation', e => { if (e.beta == null || e.gamma == null) return; JF_GYRO.beta = e.beta; JF_GYRO.gamma = e.gamma; JF_GYRO.ok = true; JF_GYRO.seen = performance.now(); });
}
function jfGyroInput() { // returns [pitch, roll] in -1..1 from the phone's tilt, or null without a live gyroscope
  if (!JF_GYRO.ok || performance.now() - JF_GYRO.seen > 1500) return null;
  const ang = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
  let p, r; // in landscape the phone's beta and gamma swap roles
  if (ang === 90) { p = -JF_GYRO.gamma; r = JF_GYRO.beta; } else if (ang === -90 || ang === 270) { p = JF_GYRO.gamma; r = -JF_GYRO.beta; } else { p = JF_GYRO.beta; r = JF_GYRO.gamma; }
  if (JF_GYRO.b0 == null) { JF_GYRO.b0 = p; JF_GYRO.g0 = r; }
  const dz = v => Math.abs(v) < .06 ? 0 : (v - Math.sign(v) * .06) / .94; // a small dead zone so a steady hand flies straight
  return [dz(clamp((p - JF_GYRO.b0) / 28, -1, 1)), dz(clamp((r - JF_GYRO.g0) / 30, -1, 1))];
}
/* ---------- start, stop ---------- */
function jfWaveStart() {
  if (!RUN || !RUN.useJet) return;
  if (typeof flyOpts === 'function') { const o = flyOpts(); if (!(RUN.flyKind === 'boat' ? o.boat : RUN.flyKind === 'heli' ? o.heli : o.jet)) { RUN.useJet = false; return; } } // only what you have unlocked: aircraft from wave 10, the attack boat from wave 15
  if (GAME.touch) jfGyroAsk();
  jfSpawn();
}
function jfSpawn() {
  if (RUN && RUN.flyKind === 'boat' && typeof nvSpawn === 'function') { nvSpawn(); return; } // dev: the attack boat
  if (RUN && RUN.flyKind === 'heli') { hfSpawn(); return; }
  jfClear();
  jgWorld(); jgFarSea(true);
  const j = makeJetHD(0x5d6b5a); scene.add(j); setGear(j, 1);
  const line = AIRF.L(2.2, 61), yaw = AF.ry + Math.PI, fwd = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  j.position.set(line.x, GEAR_Y, line.z); j.rotation.set(0, yaw, 0);
  Object.assign(JF, {
    on: true, kind: 'jet', hull: JG_HULL, hard: null, m: j, ph: 'spool', t: 0, air: 0, spd: 0, thr: .35, vel: new THREE.Vector3(), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0, 'YXZ')),
    rate: new THREE.Vector3(), inp: { p: 0, r: 0, y: 0 }, fwd0: fwd, cd: 0, rounds: [], crashT: 0, gunSide: 1, pace: JF_PACE,
    camP: j.position.clone().addScaledVector(fwd, -26).add(new THREE.Vector3(0, 8, 0)), camL: j.position.clone(), camUp: new THREE.Vector3(0, 1, 0), fov: camera.fov
  });
  JF_GYRO.b0 = JF_GYRO.g0 = null; jwArm(); jgHeights();
  document.body.classList.add('jfOn'); jfHud(true); jwHud();
  try { AU.noise(2.5, 'lowpass', 260, .2, 1.2); } catch (e) { }
}
function jfClear() {
  if (JF.m) scene.remove(JF.m);
  if (JF.rounds) for (const r of JF.rounds) scene.remove(r.m);
  JF.rounds = []; JF.m = null; jwClear(); if (AIRF.heli) AIRF.heli.visible = true;
}
function jfStop() { JF.zm = 0;
  if (!JF.on) return; if (typeof nvStop === 'function') nvStop(); if (JF_ARROW) JF_ARROW.visible = false; if (JF.fp) ckSet(false); jfClear(); JF.on = false; JF_KEYS.clear(); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) { }
  jgSkyFollow(false); jgFarSea(false); camera.up.set(0, 1, 0); if (JF.fov) { camera.fov = JF.fov; camera.updateProjectionMatrix(); }
  document.body.classList.remove('jfOn'); jfHud(false);
}
function jfHud(on) {
  let e = document.getElementById('jfHud');
  if (!e) { e = document.createElement('div'); e.id = 'jfHud'; e.innerHTML = '<div class="jfPip"></div><div class="jfMsg"></div><div class="jfData"></div><div class="jfThr"><i></i></div><div class="jfHelp"></div><button class="jfCk">Cockpit</button>'; e.querySelector('.jfCk').addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); ckToggleView(); }); document.body.appendChild(e); }
  e.classList.toggle('hide', !on);
  jfHelpSet(e);
}
function jfHelpSet(e) {
  e = e || document.getElementById('jfHud'); if (!e) return; const h = e.querySelector('.jfHelp'); if (!h) return;
  if (typeof PAD !== 'undefined' && PAD.ui) { h.innerHTML = padHelp(JF.kind); return; }
  h.textContent = GAME.touch ? (JF.kind === 'heli' ? 'Tilt to fly · stick: turn and climb · FIRE: armed weapon · tap the weapon box to switch' : 'Tilt to fly · stick: throttle and rudder · FIRE: armed weapon · tap the weapon box to switch') : JF.kind === 'heli' ? 'Mouse: aim and turn · W/S forward/back · A/D bank · Q/E turn · ←/→ bank and turn · Shift/Ctrl climb/descend · Space or click: fire · 1-4 or R: weapon · C: cockpit' : 'W/S pitch · A/D roll · Q/E rudder · ←/→ roll and yaw · Shift/Ctrl throttle · Space or click: fire · 1-4 or R: weapon · C: cockpit';
}
/* ---------- the frame ---------- */
const _jfF = new THREE.Vector3(), _jfU = new THREE.Vector3(), _jfR = new THREE.Vector3(), _jfQ = new THREE.Quaternion(), _jfV = new THREE.Vector3(), _jfA = new THREE.Vector3(), _jfWUp = new THREE.Vector3(0, 1, 0);
function jfTick(dt, t) {
  if (!JF.on) return;
  if (GAME.state !== 'wave' && GAME.state !== 'cleared' && GAME.state !== 'paused') { jfStop(); return; } // a pause keeps the jet where it is
  dt = Math.min(dt, .05);
  const j = JF.m; JF.t += dt;
  if (JF.kind === 'ship') { nvTick(dt, t); return; }
  if (JF.ph === 'sink') { jfSinkTick(dt, t); return; }
  if (JF.ph === 'crash') { JF.crashT -= dt; if (JF.crashT <= 0) jfSpawn(); if (JF.kind === 'heli') hfCamera(dt); else jfCamera(dt); return; }
  if (JF.kind === 'heli') { hfTick(dt, t); jfGun(dt); hfCamera(dt); ckTick(dt); jfHudTick(); return; }
  if (JF.ph === 'spool' || JF.ph === 'roll' || JF.ph === 'climb') { jfTakeoff(dt, t); jgSurfaces(j, { p: JF.ph === 'spool' ? 0 : .35, r: 0, y: 0 }, dt); }
  else jfFly(dt, t);
  jfGun(dt);
  jfCamera(dt); ckTick(dt);
  jfHudTick();
}
function jfTakeoff(dt, t) {
  const j = JF.m, P = j.position, fwd = JF.fwd0;
  if (JF.ph === 'spool') { // brakes on, engine winds up to full, burner lights
    const k = Math.min(1, JF.t / 1.2); setBurner(j, k, t); JF.thr = .35 + .65 * k;
    if (R() < .6) { const b = j.localToWorld(new THREE.Vector3(0, 0, -9)); FX.add(b.x, b.y, b.z, rr(-1, 1), .5, rr(-1, 1), .6, 1, 3, .7, .7, .68, .3, 0, 0); }
    if (JF.t > 1.4) { JF.ph = 'roll'; JF.t = 0; try { AU.noise(2.5, 'bandpass', 400, .2, .5); } catch (e) { } }
  } else if (JF.ph === 'roll') { // accelerate down the centreline, rotate at speed, lift off smoothly
    JF.spd += 24 * dt; P.addScaledVector(fwd, JF.spd * JF_PACE * dt); setBurner(j, 1, t);
    const rot = clamp((JF.spd - 40) / 14, 0, 1), lift = Math.max(0, JF.spd - 50);
    P.y = GEAR_Y + lift * lift * .02;
    JF.pitch = .17 * rot; j.rotation.set(0, 0, 0); j.rotateY(AF.ry + Math.PI); j.rotateX(-JF.pitch);
    if (R() < .8) { const b = j.localToWorld(new THREE.Vector3(0, 0, -9)); FX.add(b.x, b.y, b.z, 0, .3, 0, .5, 1.4, 3.5, .78, .78, .76, .28, 0, 0); }
    if (P.y > GEAR_Y + 1.2) { JF.ph = 'climb'; JF.t = 0; JF.air = 0; }
  } else { // climb-out on autopilot: gear up, wings level; hand over after a second airborne with some height
    JF.air += dt; JF.spd = Math.min(80, JF.spd + 14 * dt); JF.pitch = lerp(JF.pitch, .26, Math.min(1, dt * 1.5));
    if (j.userData.gearK > 0) setGear(j, Math.max(0, j.userData.gearK - dt * 1.1));
    P.addScaledVector(fwd, JF.spd * JF_PACE * Math.cos(JF.pitch) * dt); P.y += JF.spd * JF_PACE * Math.sin(JF.pitch) * dt;
    j.rotation.set(0, 0, 0); j.rotateY(AF.ry + Math.PI); j.rotateX(-JF.pitch); setBurner(j, .85, t);
    if (JF.air >= 1 && P.y > GEAR_Y + 16) { // over to you: carry the climb-out speed and attitude into the flight model
      JF.ph = 'fly'; JF.t = 0; JF.q.copy(j.quaternion); JF.vel.copy(_jfF.set(0, 0, 1).applyQuaternion(JF.q)).multiplyScalar(JF.spd); JF.thr = .7;
      JF_GYRO.b0 = JF_GYRO.g0 = null; jfMsg(JF.fuelGo ? 'You have control' : 'You have control · Sink every boat to win the wave', JF.fuelGo ? 1.6 : 5);
    }
  }
}
function jfInput() {
  const K = c => JF_KEYS.has(c) ? 1 : 0;
  const ar = K('ArrowRight') - K('ArrowLeft'); // arrow keys: a coordinated turn, rolling and yawing together
  let p = K('KeyS') - K('KeyW'), r = K('KeyD') - K('KeyA') + ar, y = K('KeyQ') - K('KeyE') - ar * .6, th = (K('ShiftLeft') || K('ShiftRight')) - (K('ControlLeft') || K('ControlRight'));
  if (GAME.touch) {
    const g = jfGyroInput(), jx = typeof JOY !== 'undefined' && JOY.on ? JOY.dx : 0, jy = typeof JOY !== 'undefined' && JOY.on ? JOY.dy : 0;
    if (g) { p = g[0]; r = g[1]; y = -jx; th = -jy > .3 ? 1 : -jy < -.3 ? -1 : 0; } // stick: up for throttle, sideways for rudder
    else { p = jy; r = jx; th = 0; } // no gyroscope: the stick flies the jet
  }
  if (PADI.on) { const ex = v => v * (.22 + .78 * v * v); /* soft in the middle, full at the stops */ p += ex(PADI.ly) * .8; r += ex(PADI.lx) * .75; y -= ex(PADI.rx) * .6; y += PADI.lb - PADI.rb; const t = PADI.a - PADI.b; if (t) th = t; } // controller: LB/RB rudder, A thrust, B brake
  return { p: clamp(p, -1, 1), r: clamp(r, -1, 1), y: clamp(y, -1, 1), th };
}
function jfFly(dt, t) {
  const j = JF.m, P = j.position, I = jfInput(), S = JF.inp;
  /* stick inputs ease in and out (about a fifth of a second), so a tap on a key is a nudge, not a jerk */
  JF.pace += (JF_PACE_AIR - JF.pace) * (1 - Math.exp(-dt * 1.2)); // ease down to the slower cruising pace after take-off
  const ease = 1 - Math.exp(-dt * 12); S.p += (I.p - S.p) * ease; S.r += (I.r - S.r) * ease; S.y += (I.y - S.y) * ease;
  /* throttle: Shift spools up, Ctrl spools down, otherwise it holds */
  JF.thr = clamp(JF.thr + I.th * dt * .55, .15, 1);
  const spd = JF.vel.length(), auth = clamp(spd / 60, .5, 1.2); // control surfaces bite harder with airspeed
  /* body-axis rates chase the stick with inertia: roll fastest, pitch next, the rudder slowest */
  const want = _jfA.set(S.p * 1.4 * auth, S.y * .6 * auth, S.r * 2.3 * auth); // pitch and yaw softened by about a quarter; roll by about a third // +z roll lifts the left wing: a roll to the right
  JF.rate.x += (want.x - JF.rate.x) * (1 - Math.exp(-dt * 7.5));
  JF.rate.y += (want.y - JF.rate.y) * (1 - Math.exp(-dt * 5.5));
  JF.rate.z += (want.z - JF.rate.z) * (1 - Math.exp(-dt * 6.5));
  const fwd = _jfF.set(0, 0, 1).applyQuaternion(JF.q), up = _jfU.set(0, 1, 0).applyQuaternion(JF.q), right = _jfR.set(1, 0, 0).applyQuaternion(JF.q);
  /* the model's nose is +z and up +y, so its +x axis points out of the LEFT wing: a positive turn about x drops the nose */
  _jfQ.setFromAxisAngle(_jfV.set(1, 0, 0), -JF.rate.x * dt); JF.q.multiply(_jfQ);
  _jfQ.setFromAxisAngle(_jfV.set(0, 1, 0), JF.rate.y * dt); JF.q.multiply(_jfQ);
  _jfQ.setFromAxisAngle(_jfV.set(0, 0, 1), JF.rate.z * dt); JF.q.multiply(_jfQ);
  /* banked turns: lift tilts with the wings, so the nose swings round toward the low wing (a coordinated turn) */
  const bank = Math.asin(clamp(-right.y, -1, 1)), turn = 1.7 * 9.8 * Math.tan(clamp(bank, -1.3, 1.3)) / Math.max(30, spd) * Math.min(1, up.y * 1.5 + .2); // tighter than real life: the play area is small
  _jfQ.setFromAxisAngle(_jfWUp, turn * dt); JF.q.premultiply(_jfQ);
  /* a gentle hands-off tendency to roll level, as a stable airframe does */
  if (Math.abs(S.r) < .05) { _jfQ.setFromAxisAngle(_jfV.set(0, 0, 1), clamp(bank, -.6, .6) * .35 * dt); JF.q.multiply(_jfQ); }
  /* slow flight: below about 42 m/s the nose drops away (a stall), so you have to dive to get flying speed back */
  if (spd < 42) { const k = (42 - spd) / 42; _jfQ.setFromAxisAngle(_jfR.set(1, 0, 0).applyQuaternion(JF.q).normalize(), k * 1.2 * dt * (fwd.y > -.5 ? 1 : 0)); JF.q.premultiply(_jfQ); }
  JF.q.normalize();
  fwd.set(0, 0, 1).applyQuaternion(JF.q);
  /* speed: thrust, drag that grows with the square of speed, and gravity along the flight path (climbing bleeds speed) */
  const thrust = 46 * JF.thr, drag = .0038 * spd * spd, grav = -9.8 * fwd.y;
  const ns = clamp(spd + (thrust - drag + grav) * dt, 18, 165);
  /* the velocity swings round to follow the nose over a fraction of a second, so turns carry a little slide, like a real jet */
  JF.vel.lerp(_jfV.copy(fwd).multiplyScalar(ns), 1 - Math.exp(-dt * 5)); JF.vel.setLength(ns);
  if (spd < 42) JF.vel.y -= (42 - spd) * .25 * dt * 9.8 * .1;
  P.addScaledVector(JF.vel, JF.pace * dt); j.quaternion.copy(JF.q);
  jgSurfaces(j, S, dt); jgVortex(j, dt);
  setBurner(j, JF.thr > .85 ? (JF.thr - .85) / .15 : JF.thr * .35, t);
  if (R() < .6) { const b = j.localToWorld(new THREE.Vector3(0, 0, -8)); FX.add(b.x, b.y, b.z, 0, 0, 0, .7, .6, 1.8, .92, .92, .92, .25, 0, 0); }
  /* keep to the play area: past the edge the autopilot eases the nose back toward the coast */
  const out = Math.max(Math.abs(P.x) - 360, P.z - 1060, -P.z - 340, P.y - JF_CEIL);
  if (out > 0) { const want = Math.atan2(-P.x, (P.z > 1000 ? 500 : 120) - P.z), cur = Math.atan2(fwd.x, fwd.z); let d = want - cur; d = Math.atan2(Math.sin(d), Math.cos(d)); _jfQ.setFromAxisAngle(_jfWUp, clamp(d, -1, 1) * Math.min(1, out / 60) * .9 * dt); JF.q.premultiply(_jfQ); if (P.y > JF_CEIL - 10) JF.vel.y -= 20 * dt; jfMsg('Turn back to the coast', .3); }
  /* ground and sea */
  /* the whole airframe: nose, wingtips, fins, tailplanes and belly against the ground, buildings and boats */
  const hit = jgCollide(); if (hit) jfCrash(hit);
}
function jfCrash(at) {
  /* V3 (dev): a slow ditching into the sea doesn't blow up at once; the aircraft settles and sinks for a few seconds first */
  { const P = at || JF.m.position, sp = JF.vel ? JF.vel.length() * (JF.kind === 'heli' ? 1 : (JF.pace || JF_PACE) * 2) : 99;
    if (typeof V3 === 'function' && V3() && P.y < 1.5 && P.z > edgeZ(P.x) + 3 && sp < (JF.kind === 'heli' ? 28 : 75) && JF.ph !== 'sink') {
      jwClear(); JF.ph = 'sink'; JF.sinkT = 0; JF.sinkV = JF.vel.clone().multiplyScalar(JF.kind === 'heli' ? .3 : .15); JF.sinkV.y = 0; AU.splash(); CAM.shake = Math.max(CAM.shake, .3);
      for (let k = 0; k < 40; k++) FX.add(P.x + rr(-3, 3), .4, P.z + rr(-3, 3), rr(-4, 4), rr(3, 9), rr(-4, 4), rr(.8, 1.6), .8, 2.6, .95, .97, 1, .85, .4, 10);
      jfMsg('Ditched · she is going down', 3.5); return; } }
  const P = at || JF.m.position; jwClear(); explodeFX(P.x, Math.max(.5, P.y), P.z, 2.4, P.z < edgeZ(P.x)); AU.boom(2); CAM.shake = Math.max(CAM.shake, .8);
  JF.m.visible = false; JF.ph = 'crash'; JF.crashT = 2.5; jfMsg('Crashed · a new jet is taking off', 2.4);
}
/* ---------- nose cannon: tracer rounds that leave the gun along the jet's flight path ---------- */
const JF_TR_G = new THREE.BoxGeometry(.14, .14, 3.2), JF_TR_M = new THREE.MeshBasicMaterial({ color: 0xffc45a });
function jfGun(dt) {
  JF.cd -= dt;
  jwTick(dt);
  if (JF.ph === 'fly' && GAME.firing && JF.cd <= 0 && JF.wsel === 'gun') {
    JF.cd = 1 / (16 * (1 + ((RUN.mod && RUN.mod[JF.kind === 'heli' ? 'hGunRate' : 'jGunRate']) || 0))); JF.gunSide = -JF.gunSide;
    const j = JF.m, heli = JF.kind === 'heli', mz = heli ? j.localToWorld(new THREE.Vector3(0, -1.05, 3.6)) : j.localToWorld(new THREE.Vector3(.55 * JF.gunSide, -.15, 5.4));
    const dir = heli ? _jfF.copy(JF.camL).sub(mz).normalize() : _jfF.set(0, 0, 1).applyQuaternion(JF.q); // the chin gun follows the sight
    const v = dir.clone().multiplyScalar(420).addScaledVector(JF.vel, jfPaceNow()); v.x += rr(-4, 4); v.y += rr(-4, 4); v.z += rr(-4, 4);
    const m = new THREE.Mesh(JF_TR_G, JF_TR_M); m.position.copy(mz); m.lookAt(mz.clone().add(v)); scene.add(m);
    JF.rounds.push({ m, v, life: 1.4 });
    FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .05, 1.2, .5, 1, .8, .3, 1, 0, 0);
    if (R() < .5) AU.mg();
  }
  for (let i = JF.rounds.length - 1; i >= 0; i--) {
    const r = JF.rounds[i], p0 = r.m.position.clone(); r.life -= dt; r.v.y -= 9.8 * dt * .3;
    r.m.position.addScaledVector(r.v, dt); const p1 = r.m.position; let done = r.life <= 0;
    if (!done && typeof bergPoint === 'function' && bergPoint(p1, 9)) done = true; // V4: icebergs stop cannon rounds
    if (!done) for (const b of boats) { // swept hit test: the round's path this frame against each hull
      if (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross') continue;
      const c = _jfV.set(b.x, 1, b.z), seg = _jfA.subVectors(p1, p0), L2 = seg.lengthSq() || 1, u = clamp(c.clone().sub(p0).dot(seg) / L2, 0, 1);
      const q = p0.clone().addScaledVector(seg, u); if (q.distanceTo(c) < b.r * .75 + .6) { JF.byAir = true; b.damage((JF.kind !== 'heli' && typeof pilotPow === 'function' && pilotPow() ? CREW_JET.gun : 9) * (1 + ((RUN.mod && RUN.mod[JF.kind === 'heli' ? 'hGunDmg' : 'jGunDmg']) || 0)), 'main'); JF.byAir = false; FXA.add(q.x, q.y, q.z, rr(-2, 2), rr(1, 3), rr(-2, 2), .15, .5, .2, 1, .9, .5, 1, 1, 8); done = true; break; }
    }
    if (!done && p1.y < .2 && p1.z > edgeZ(p1.x)) { // a cannon shell hitting the sea throws a tall, thin white spout with spray falling back round it
      const x = p1.x, z = p1.z;
      for (let k = 0; k < 5; k++) FX.add(x + rr(-.25, .25), .2, z + rr(-.25, .25), rr(-.8, .8), rr(11, 17), rr(-.8, .8), rr(.8, 1.1), .8, 2.2, .96, .98, 1, .9, 0, 16); // the spout
      for (let k = 0; k < 3; k++) { const a = R() * TAU, v = rr(2.5, 4.5); FX.add(x, .3, z, Math.cos(a) * v, rr(5, 8), Math.sin(a) * v, rr(.7, 1), .3, .9, .95, .97, 1, .8, 0, 14); } // droplets
      FX.add(x, .5, z, 0, rr(3, 5), 0, 1.4, 1, 3.2, .92, .95, .98, .35, 0, 2); // mist hanging after it
      done = true; }
    if (!done && p1.z < edgeZ(p1.x) && p1.y < CLIFF + 2) done = true;
    if (done) { scene.remove(r.m); JF.rounds.splice(i, 1); }
  }
}
/* ---------- chase camera: locked directly behind the jet, rolling with it, looking down the gun line ----------
   In flight the camera rides on the jet's own axes (behind and a little above), and aims at the point 250 m down the cannon's
   line, so the gunsight sits dead centre on screen. During the take-off it follows more loosely. */
function jfCamera(dt) {
  const j = JF.m, P = j.position;
  if (JF.ph === 'fly' || (JF.ph === 'crash' && JF.q)) {
    const fwd = _jfF.set(0, 0, 1).applyQuaternion(JF.q), up = _jfU.set(0, 1, 0).applyQuaternion(JF.q);
    const want = P.clone().addScaledVector(fwd, -20).addScaledVector(up, 4.2);
    const k = 1 - Math.exp(-dt * 30); // stiff: effectively fixed to the jet, just enough give to soak up frame hitches
    JF.camP.lerp(want, JF.ph === 'crash' ? 0 : k); JF.camL.copy(P).addScaledVector(fwd, 250); JF.camUp.copy(up);
  } else {
    const fwd = _jfF.copy(JF.fwd0), want = P.clone().addScaledVector(fwd, -20).add(_jfA.set(0, 4.2, 0));
    JF.camP.lerp(want, 1 - Math.exp(-dt * 6)); JF.camL.lerp(_jfV.copy(P).addScaledVector(fwd, 250), 1 - Math.exp(-dt * 6)); JF.camUp.set(0, 1, 0);
  }
  camera.position.copy(JF.camP); camera.up.copy(JF.camUp); camera.lookAt(JF.camL); jgSkyFollow(true);
  const fv = (62 + clamp((JF.vel.length() - 70) * .12, 0, 10)) * jfZoomF(); if (Math.abs(camera.fov - fv) > .05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * (JF.zm > .02 ? 6 : 2)); camera.updateProjectionMatrix(); }
}
/* guidance: more than 100 m from every boat, a faint blue 3D arrow floats at the top middle of the view. It lies
   nearly flat, tipped back toward you so you see its back and top with the tip just pointing the way to the nearest
   boat, and it is lit like everything else so it reads as solid. The distance shows under it. */
const _jfG = new THREE.Vector3(), _jfGQ = new THREE.Quaternion(), _jfGT = new THREE.Quaternion(), _jfGY = new THREE.Quaternion();
let JF_ARROW = null;
function jfArrow() {
  if (JF_ARROW) return JF_ARROW;
  const sh = new THREE.Shape(); // pointing along -y in the shape plane, which becomes forward (-z)
  sh.moveTo(0, -.55); sh.lineTo(.34, -.08); sh.lineTo(.14, -.08); sh.lineTo(.14, .42); sh.lineTo(-.14, .42); sh.lineTo(-.14, -.08); sh.lineTo(-.34, -.08); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: .1, bevelEnabled: true, bevelThickness: .035, bevelSize: .035, bevelSegments: 4 });
  g.translate(0, 0, -.05); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); // tip forward (-z), top face still up // lie flat: shape -y becomes -z, the extrusion becomes the thickness
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x2f8cff, emissive: 0x0a2a66, roughness: .35, metalness: .2, transparent: true, opacity: .3, depthTest: false, depthWrite: false }));
  m.scale.setScalar(.62); m.renderOrder = 20; m.frustumCulled = false; m.visible = false; scene.add(m); return JF_ARROW = m;
}
function jfGuide(e) {
  const old = e.querySelector('.jfGuide'); if (old) old.remove();
  const A = jfArrow(), P = JF.m.position; let bd = 1e9, n = 0, sx = 0, sz = 0;
  for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) continue; bd = Math.min(bd, Math.hypot(b.x - P.x, b.z - P.z, (b.y || 0) - P.y)); sx += b.x; sz += b.z; n++; }
  if (!n || bd <= 100 || (JF.ph !== 'fly' && JF.ph !== 'sail')) { A.visible = false; JF.gT = null; return; }
  /* aim at the middle of the whole pack of boats, eased so it drifts rather than jumps */
  const tx = sx / n, tz = sz / n; if (!JF.gT) JF.gT = { x: tx, z: tz }; JF.gT.x += (tx - JF.gT.x) * .03; JF.gT.z += (tz - JF.gT.z) * .03;
  camera.updateMatrixWorld(true);
  _jfGQ.copy(camera.quaternion);
  _jfG.set(JF.gT.x - camera.position.x, -camera.position.y, JF.gT.z - camera.position.z).applyQuaternion(_jfGT.copy(_jfGQ).invert()); // into the camera's frame
  const yaw = Math.atan2(_jfG.x, -_jfG.z);
  /* in camera space: just under the timer, a few metres out; tipped back 0.78 rad so you look down on its back and top */
  const tm = document.getElementById('hTimer'), tb = tm ? tm.getBoundingClientRect().bottom : 56, ny = 1 - 2 * (tb + 34) / innerHeight; // centred just under the wave timer
  const dist = 4, up = dist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * ny;
  A.position.set(0, up, -dist).applyQuaternion(_jfGQ).add(camera.position);
  A.quaternion.copy(_jfGQ).multiply(_jfGT.setFromAxisAngle(_jfV.set(1, 0, 0), .78)).multiply(_jfGY.setFromAxisAngle(_jfV.set(0, 1, 0), -yaw));
  A.visible = true;
}
function jfZoomF() { return 1 - .55 * (JF.zm || 0); } // the pad's LT narrows the view to aim in
function jfMsg(s, d) { JF.msg = s; JF.msgT = d; }
function jfHudTick() {
  const e = document.getElementById('jfHud'); if (!e) return;
  JF.msgT = (JF.msgT || 0) - 1 / 60;
  const m = JF.ph === 'spool' ? 'Engine spooling up' : JF.ph === 'roll' ? 'Take-off roll' : JF.ph === 'climb' ? 'Climbing out · controls in a moment' : (JF.msgT > 0 ? JF.msg : '');
  e.querySelector('.jfMsg').textContent = m;
  const P = JF.m.position, spd = JF.ph === 'fly' ? JF.vel.length() : JF.spd;
  e.querySelector('.jfData').innerHTML = `SPD <b>${Math.round(spd * jfPaceNow() * 1.94)}</b> kt<br>ALT <b>${Math.max(0, Math.round((P.y - (P.z < edgeZ(P.x) ? CLIFF : 0)) * 3.28))}</b> ft`;
  /* gunsight: where the cannon rounds will be about 250 m ahead of the nose */
  const pip = e.querySelector('.jfPip');
  pip.style.display = JF.ph === 'fly' ? '' : 'none'; pip.style.left = (JF.fp && JF.pipX != null ? JF.pipX : 50) + '%'; pip.style.top = (JF.fp && JF.pipY != null ? JF.pipY : 50) + '%'; // chase view looks straight down the gun line; in the cockpit the sight sits on the boresight
  jwHudTick(); jfGuide(e);
  e.querySelector('.jfThr i').style.height = Math.round(JF.thr * 100) + '%';
}
Object.assign(window.REFORT, { JF_KEYS, JF, jfSpawn, jfStop, jfWaveStart });

/* V3 (dev): the ditched aircraft drifts on a little, settles nose first and slips under, trailing bubbles, then breaks up */
function jfSinkTick(dt, t) {
  const j = JF.m, P = j.position; JF.sinkT += dt; const k = JF.sinkT;
  JF.sinkV.multiplyScalar(1 - Math.min(1, dt * 1.2)); P.addScaledVector(JF.sinkV, dt);
  P.y -= dt * (k < .8 ? .3 : .8 + k * .9); const fl = typeof seaFloorY === 'function' ? seaFloorY(P.x, P.z) + 1 : -40; if (P.y < fl) P.y = fl;
  j.rotateX(dt * .18); j.rotateZ(dt * .08 * Math.sin(k));
  if (R() < .9) FX.add(P.x + rr(-2, 2), Math.min(P.y + rr(0, 2), .2), P.z + rr(-2, 2), rr(-.5, .5), rr(1.5, 3.5), rr(-.5, .5), rr(1, 2.5), .3, .9, .9, .97, 1, .7, .3, -1.5);
  if (P.y > -1.5 && R() < .5) FX.add(P.x + rr(-3, 3), .3, P.z + rr(-3, 3), rr(-1, 1), rr(.5, 1.5), rr(-1, 1), 1.2, 1, 3, .95, .97, 1, .6, .5, 0);
  /* the camera stays where it was and follows her down, dipping under the surface after her */
  const want = _jfV.copy(P).add(_jfA.set(0, 0, 0)); JF.camL.lerp(want, 1 - Math.exp(-dt * 3));
  if (k > 1.2 && camera.position.y > -3) camera.position.y -= dt * 1.4;
  camera.lookAt(JF.camL);
  if (k > 4.2) { explodeFX(P.x, .4, P.z, 1.2, true); for (let q = 0; q < 30; q++) FX.add(P.x + rr(-2, 2), P.y + rr(-1, 1), P.z + rr(-2, 2), rr(-3, 3), rr(2, 6), rr(-3, 3), rr(1.5, 3), .4, 1.2, .9, .97, 1, .75, .6, -2);
    AU.boom(.8); j.visible = false; JF.ph = 'crash'; JF.crashT = 1.4; jfMsg('Lost at sea · a new ' + (JF.kind === 'heli' ? 'helicopter' : 'jet') + ' is on its way', 1.4); }
}
