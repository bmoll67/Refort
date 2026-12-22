/* ================= V4 (dev only until V4_LIVE): conditions and reactions =================
   The mechanics behind tiers 4 to 6 of the skill tree. A boat can be burning, chilled, frozen, soaked, tarred, shocked or marked,
   and the Alchemy slice makes those conditions react with each other. Every effect here is switched by a skill (RUN.mod),
   so with none of the skills owned this file changes nothing. */
var COND = { zones: [], busy: 0, siegeN: 0, inBlast: 0, spawnN: 0, goldAt: 0, geo: null };
const TUR_SRC = { mg: 1, cshell: 1, trocket: 1, tesla: 1, frost: 1, laser: 1, ballista: 1 };
function condLive(b) { return !b.dead && (b.state === 'go' || b.state === 'retreat' || b.state === 'cross'); }
function condBig(b) { return !!(b.T.boss || b.T.ship); }
function condBurn(b, t, dps) { if (b.burnT > 0) { b.burnT = Math.max(b.burnT, t); b.burnD = Math.max(b.burnD || 0, dps); } else { b.burnT = t; b.burnD = dps; } }
function condFreeze(b, t, tBoss) { b.frzT = Math.max(b.frzT || 0, b.T.boss ? tBoss : t); for (let i = 0; i < 6; i++) FX.add(b.x + rr(-1, 1) * b.r * .4, rr(.5, 2), b.z + rr(-1, 1) * b.r * .4, rr(-1, 1), rr(.5, 2), rr(-1, 1), rr(.5, .9), .5, .2, .85, .96, 1, .9, 1, 0); }
/* ---- damage taken (called from v4Dmg, inside Boat.damage) ---- */
function condDmg(b, src) {
  const m = v4m(); let k = 1;
  if (b.markT > 0) k *= 1.2 + (m.rxMarkP || 0);
  if (m.shipDmg && b.T.ship) k *= 1 + m.shipDmg;
  if (m.venge && RUN && RUN.wVenge) k *= 1 + Math.min(.3, .05 * RUN.wVenge);
  if (COND.ap && b.T.boss) k *= 2;
  if (COND.inBlast && m.rxShatter) { if (b.frzT > 0) k *= 2 + (m.rxShatterP || 0); else if (b.chillT > 0) k *= 1.5 + (m.rxShatterP || 0); }
  return k;
}
/* ---- after a hit has landed (called from Boat.damage before it checks for sinking, so nothing here may sink THIS boat by
   calling damage on it again: bonus damage to it comes straight off its health) ---- */
function condHit(b, src, d) {
  const m = v4m();
  if (RUN) { const k = DMG_GRP[src] || 'other', dd = Math.max(0, Math.min(d, b.hp + d)), w = RUN.wDmg || (RUN.wDmg = {}), a = RUN.tDmg || (RUN.tDmg = {}); w[k] = (w[k] || 0) + dd; a[k] = (a[k] || 0) + dd; } /* the run summary: damage by source */
  if (m.rxMark && !b._h1) { b._h1 = 1; b.markT = 3; }
  if (src === 'mg') { if (m.mgMark) b.markT = 3; if (m.mgInc && R() < .25) condBurn(b, 3, d * 2.5); }
  if (src === 'laser' && m.laserBurn) condBurn(b, 3, d * 2);
  if (src === 'tesla' || src === 'arc') {
    if (m.teslaShock && src === 'tesla') b.shockT = 2;
    if (m.rxWet && b.wetT > 0 && !COND.busy) { COND.busy = 1; const a = new THREE.Vector3(b.x, 1.2, b.z), dd = d * .5 * (1 + (m.rxWetP || 0));
      for (const o of boats) if (o !== b && condLive(o) && o.wetT > 0 && Math.hypot(o.x - b.x, o.z - b.z) < 25) { bolt(a, new THREE.Vector3(o.x, 1.2, o.z), 0x7ab8ff, .8); o.damage(dd, 'zap'); }
      COND.busy = 0; }
  }
  if (m.engCap && TUR_SRC[src]) { const x = b._xf || (b._xf = {}), t = GAME.time; x[src] = t; let n = 0; for (const k in x) if (t - x[k] <= 2) n++;
    if (n >= 3) { b._xf = {}; b.hp -= b.maxhp * (condBig(b) ? .02 : .08); floatText(b.x, 4.5, b.z, 'CROSSFIRE', '#e6a83a'); for (let i = 0; i < 8; i++) FXA.add(b.x, 1.5, b.z, rr(-6, 6), rr(2, 7), rr(-6, 6), .3, .6, .2, 1, .8, .3, 1, 1, 8); } }
}
/* ---- speed (called from v4Speed once a frame for every boat under way; also runs the condition timers) ---- */
function condSpeed(b, dt) {
  const m = v4m(); let k = 1;
  if (b.tarT > 0) { b.tarT -= dt; k *= .7; }
  if (b.shockT > 0) { b.shockT -= dt; k *= .75; }
  if (b.stmT > 0) { b.stmT -= dt; k *= .5; }
  if (b.agT > 0) { b.agT -= dt; k *= .02; }
  if (b.wakeT > 0) { b.wakeT -= dt; k *= .6; }
  if (typeof dareSpeed === 'function') k *= dareSpeed(b) * sbossSpeed(b);
  if (typeof mistBoat === 'function') k *= mistBoat(b, dt);
  if ((b.T.boss || b.type === 'dinghy') && typeof vladGun === 'function') vladGun(b, dt); /* V4: armed bosses from wave 21, armed dinghies from wave 40 */
  if (b.markT > 0) b.markT -= dt; if (b.wetT > 0) b.wetT -= dt;
  if (m.bossSlow && b.T.boss) k *= 1 - m.bossSlow;
  if (b.state === 'go' && (m.breakwater || m.seaCap)) { const ds = b.z - landZ(b.x);
    if (m.breakwater && ds < 40) k *= .65;
    if (m.seaCap && !b._bar && condBig(b) && ds < 120) { b._bar = 1; b.agT = 5; floatText(b.x, 6, b.z, 'AGROUND', '#3aa9cc'); puff(b.x, .5, b.z, 16, { sp0: 1, sp1: 4, up0: 1, up1: 3, l0: .8, l1: 1.6, s0: 1, s1: 3, r: .8, g: .72, b: .5, a: .8, drag: 1 }); } }
  return k;
}
/* ---- coins (called from v4Coins) ---- */
function condCoins(b) { const m = v4m(); let k = typeof DARE !== 'undefined' && DARE && DARE.on.purse ? 0 : 1; if (b.gh) k *= 5; if (m.rxMarkCoin && b.markT > 0) k *= 1 + m.rxMarkCoin; if (m.treCap && RUN) k *= 1 + Math.min(.5, Math.floor(RUN.coins / 200) * .01); return k; }
/* ---- patches on the water: freezing water (Frost shells) and tar slicks (Tar shells) ---- */
function condZone(x, z, r, t, k, dps) {
  if (COND.zones.length >= 24) { const q = COND.zones.shift(); scene.remove(q.m); q.m.material.dispose(); }
  const m = new THREE.Mesh(COND.geo || (COND.geo = new THREE.CircleGeometry(1, 28)), new THREE.MeshBasicMaterial({ color: k === 'tar' ? 0x15120e : 0xcfeeff, transparent: true, opacity: k === 'tar' ? .72 : .42, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.scale.setScalar(r); m.position.set(x, .3, z); m.renderOrder = 2; scene.add(m);
  COND.zones.push({ x, z, r, t, k, m, dps: dps || 0 });
}
function condClear() { for (const q of COND.zones) { scene.remove(q.m); q.m.material.dispose(); } COND.zones.length = 0; COND.inBlast = 0; COND.busy = 0; }
/* ---- explosions (called from explode: before the blast, which may be changed, and after it) ---- */
function condBlast(x, z, rad, dmg, src, hy) {
  const m = v4m(); COND.inBlast = 1;
  if (src === 'gun') {
    const am = condAmmo(); if (am === 1) { rad *= .5; COND.ap = 1; } else if (am === 2) { rad *= 1.6; dmg *= .6; }
    if (m.siege && ++COND.siegeN % 8 === 0) { rad *= 1.6; dmg *= 3; floatText(x, 6, z, 'SIEGE SHELL', '#e0553b'); CAM.shake = Math.max(CAM.shake, .9); try { AU.boom(1.6); } catch (_) { } }
    if (hy === undefined) { if (m.frostShell) condZone(x, z, Math.max(5, rad * 1.1), 4, 'chill'); if (m.tarShell) condZone(x, z, Math.max(5, rad * 1.1), 8, 'tar', dmg * .4); }
    if (m.artCap) { const r2 = rad, d2 = dmg * .5; setTimeout(() => { if (RUN && (GAME.state === 'wave' || GAME.state === 'cleared')) explode(x, z, r2, d2, false, 'echo'); }, 500); }
  }
  if (src === 'mine') {
    if (m.mineFrost) for (const b of boats) if (condLive(b) && Math.hypot(b.x - x, b.z - z) < 14 + b.r * .4) condFreeze(b, 3, 1);
    if (m.mineFire) FIRES.push({ x, z, r: 7, t: 6, dps: dmg * .25 });
  }
  return [rad, dmg];
}
function condBlastPost(x, z, rad, dmg, src, kills) {
  COND.inBlast = 0; COND.ap = 0; const m = v4m();
  if (m.rxWetAll) for (const b of boats) if (condLive(b) && Math.hypot(b.x - x, b.z - z) - b.r * .55 < rad) b.wetT = Math.max(b.wetT || 0, 5);
  if (src === 'cshell' && m.canSkip && kills > 0) { const nb = nearestBoat(x, z, 30, true);
    if (nb) { const mm = PJ.shell(); mm.position.set(x, 1, z); mm.scale.setScalar(1.05); scene.add(mm); PROJ.push({ k: 'cshell', m: mm, p0: new THREE.Vector3(x, 1, z), p1: new THREE.Vector3(nb.x, 0, nb.z), t: 0, T: .4, arc: 3, dmg: dmg * .6, rad, crit: false, skip: 1 }); puff(x, .5, z, 8, { sp0: 1, sp1: 4, up0: 2, up1: 5, l0: .4, l1: .8, s0: .5, s1: 1.4, r: .95, g: .98, b: 1, a: .8, grav: 9, drag: .5 }); } }
}
/* ---- main gun masteries on impact (called from masteryImpact) ---- */
function condImpact(p) {
  const m = v4m(), x = p.p1.x, z = p.p1.z;
  if (p.wk === 'field' && m.fieldArc && !p.child) { const hit = boats.filter(b => condLive(b) && Math.hypot(b.x - x, b.z - z) - b.r * .55 < p.rad);
    for (const b of hit) { b.shockT = 2; let o = null, od = 18; for (const c of boats) { if (c === b || !condLive(c)) continue; const d = Math.hypot(c.x - b.x, c.z - b.z); if (d < od) { od = d; o = c; } }
      if (o) { bolt(new THREE.Vector3(b.x, 1.2, b.z), new THREE.Vector3(o.x, 1.2, o.z)); o.damage(p.dmg * .4, 'arc'); } } }
  if (p.wk === 'mortar' && m.mortCryo) for (const b of boats) if (condLive(b) && Math.hypot(b.x - x, b.z - z) - b.r * .55 < p.rad) condFreeze(b, 2, .5);
}
/* ---- rockets in flight: Storm rockets (the rocket turret) and Storm salvo (your own rockets) ---- */
function condStorm(p, dt) {
  const m = v4m(); if (!(p.tur ? m.stormRock : (p.salvo && m.rockStorm))) return;
  p.zt = (p.zt || 0) - dt; if (p.zt > 0) return; p.zt = .1; const P = p.m.position, zs = p.zs || (p.zs = new Set());
  for (const o of boats) if (o !== p.tg && !zs.has(o) && condLive(o) && Math.hypot(o.x - P.x, o.z - P.z) < 16) { zs.add(o); bolt(P.clone(), new THREE.Vector3(o.x, 1.2, o.z)); o.damage(p.dmg * .35 * (p.tur ? 1 + (m.stormArc || 0) : 1), p.tur ? 'tesla' : 'arc'); }
}
/* ---- turrets and the main gun ---- */
function condTurDmg() { const m = v4m(); return 1 + (m.turWave && RUN ? Math.min(.3, .01 * Math.max(0, RUN.wave - 1)) : 0); }
function condRateK(t) { const m = v4m(); let k = 1;
  if (t && t.type === 'mg') { k *= 1 + (m.mgTRate || 0); if (m.mgSnipe) k *= .5; if (m.mgMini) { if (t.mgB !== t.tg) { t.mgB = t.tg; t.mgT0 = GAME.time; } k *= 1 + Math.min(1, (GAME.time - t.mgT0) / 4); } }
  if (t && t.type === 'cannon' && m.canMortar) k *= .8; if (m.lastStand && RUN.hp < RUN.hpMax * .3) k *= 1.3; if (t && t.type === 'ballista' && m.ballScorp) k *= 1.4; return k; }
function condReloadK() { const m = v4m(); let k = typeof DARE !== 'undefined' && DARE && DARE.on.powder ? 1.3 : 1; if (m.heavyGun) k *= 1.1; if (m.quickGun) k *= .8; if (m.lastStand && RUN.hp < RUN.hpMax * .3) k /= 1.3; return k; }
function condGunK() { const m = v4m(); return 1 + .3 * (m.heavyGun || 0) - .1 * (m.quickGun || 0); }
/* V4 Gunsmiths: one turret's own damage and range */
function condTypeDmg(t) { const m = v4m(); return t.type === 'mg' ? (1 + (m.mgTDmg || 0)) * (m.mgSnipe ? 2.6 : 1) : t.type === 'cannon' ? (1 + (m.canTDmg || 0)) * (m.canCarr ? 2 : 1) : t.type === 'rocket' ? 1 + (m.rockTDmg || 0) : 1; }
function condRngK(t) { const m = v4m(); return t.type === 'cannon' ? (1 + (m.canTRange || 0)) * (m.canCarr ? .6 : 1) : 1; }
/* a shell in flight: Skimming shot (cannon turrets slow the boats under their path) and Bomblet trail (your own shells drop three bomblets) */
function condShellFly(p, u) {
  const m = v4m(), P = p.m.position;
  if (p.wake) { for (const b of boats) if (condLive(b) && Math.hypot(b.x - P.x, b.z - P.z) < 4 + b.r * .5) b.wakeT = 2; if (R() < .5) FX.add(P.x, .4, P.z, rr(-1, 1), rr(2, 4), rr(-1, 1), .5, .3, .9, .95, .98, 1, .8, .2, 10); }
  if (p.wk && !p.child && m.gunTrail && p.k === 'shell') { const n = p.tn | 0; if (n < 3 && u >= .3 + n * .2 && u < 1) { p.tn = n + 1;
    const mm = PJ.shell(); mm.position.copy(P); mm.scale.setScalar(.6); scene.add(mm);
    PROJ.push({ k: 'shell', m: mm, p0: P.clone(), p1: new THREE.Vector3(P.x, 0, P.z), t: 0, T: Math.max(.25, Math.sqrt(Math.max(.5, P.y) / 9)), arc: 0, dmg: p.dmg * .25, rad: Math.max(2.5, p.rad * .5), crit: false, wk: p.wk, child: true, lite: true }); } }
}
/* Second and Third magazine: the main gun's shell type. 0 high-explosive, 1 armour-piercing, 2 canister */
const AMMO = [['HE', 'High-explosive', '#e6a83a'], ['AP', 'Armour-piercing', '#9fd0ff'], ['CAN', 'Canister', '#c9e08a']];
function condAmmo() { const m = v4m(); if (!m.ammo2 || !RUN) return 0; const a = RUN.ammo | 0; return a === 2 && !m.ammo3 ? 0 : a; }
function condAmmoNext() { const m = v4m(); if (!m.ammo2 || !RUN) return; RUN.ammo = (condAmmo() + 1) % (m.ammo3 ? 3 : 2); const A = AMMO[RUN.ammo]; bannerText(A[1] + ' shells', RUN.ammo === 1 ? 'Small blast, double damage to bosses' : RUN.ammo === 2 ? '60% bigger blast, 40% less damage' : 'The standard shell'); try { AU.tone(500, 800, .08, .08, 'square'); } catch (_) { } COND.uiKey = ''; }
addEventListener('keydown', e => { if (e.code !== 'KeyX' || e.repeat || !RUN || (typeof JF !== 'undefined' && JF.on) || !(GAME.state === 'wave' || GAME.state === 'build' || GAME.state === 'cleared')) return; if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) return; condAmmoNext(); });
/* the two buttons on the left: the shell badge and the Weather vane */
function condUI() {
  const mk = (id, top) => { const e = document.createElement('button'); e.id = id; e.style.cssText = 'position:fixed;left:12px;top:calc(42% - ' + top + 'px);z-index:30;display:none;width:150px;padding:6px 9px;border-radius:12px;border:2px solid #888;background:rgba(14,24,38,.88);color:#fff;font:600 12px system-ui;text-align:left;cursor:pointer'; e.addEventListener('pointerdown', ev => ev.stopPropagation()); document.body.appendChild(e); return e; };
  if (!COND.ammoB) { COND.ammoB = mk('ammoB', 42); COND.ammoB.addEventListener('click', ev => { ev.stopPropagation(); condAmmoNext(); });
    COND.vaneB = mk('vaneB', 84); COND.vaneB.addEventListener('click', ev => { ev.stopPropagation(); condVane(); });
    COND.vaneP = document.createElement('div'); COND.vaneP.id = 'vaneP'; COND.vaneP.style.cssText = 'position:fixed;left:172px;top:calc(42% - 150px);z-index:31;display:none;width:250px;padding:8px;border-radius:12px;border:2px solid #7ab8ff;background:rgba(14,24,38,.95);color:#fff;font:600 12px system-ui'; COND.vaneP.addEventListener('pointerdown', ev => ev.stopPropagation()); document.body.appendChild(COND.vaneP); }
  const m = RUN && RUN.mod ? v4m() : {}, fly = (typeof JF !== 'undefined' && JF.on) || (typeof FPV !== 'undefined' && FPV.on), st = RUN ? GAME.state : '';
  const a = !!m.ammo2 && !fly && (st === 'wave' || st === 'build' || st === 'cleared'), v = !!m.wxPick && !fly && st === 'wave' && !(RUN.gunLv && RUN.gunLv.vane) && typeof SEASON !== 'undefined' && SEASON.k !== 'base';
  const key = (a ? 'a' + condAmmo() : '') + (v ? 'v' : ''); if (key === COND.uiKey) return; COND.uiKey = key;
  COND.ammoB.style.display = a ? 'block' : 'none'; COND.vaneB.style.display = v ? 'block' : 'none'; if (!v) COND.vaneP.style.display = 'none';
  if (a) { const A = AMMO[condAmmo()]; COND.ammoB.style.borderColor = A[2]; COND.ammoB.innerHTML = `<span style="color:${A[2]}">●</span> ${A[1]} <span style="opacity:.6;float:right">X</span>`; }
  if (v) { COND.vaneB.style.borderColor = '#7ab8ff'; COND.vaneB.innerHTML = '🧭 Weather vane'; }
}
function condVane() {
  const P = COND.vaneP; if (P.style.display === 'block') { P.style.display = 'none'; return; }
  P.innerHTML = '<div style="margin-bottom:6px">Choose the weather for this wave. You get one choice in the whole run.</div>' + Object.keys(WX_EV).map(k => `<button data-k="${k}" style="display:block;width:100%;margin:3px 0;padding:6px 8px;border-radius:9px;border:1px solid ${WX_EV[k].good ? '#5ab4ff' : '#ff9a3a'};background:rgba(255,255,255,.06);color:#fff;font:600 12px system-ui;text-align:left;cursor:pointer">${WX_EV[k].i} ${WX_EV[k].n} <span style="opacity:.6;float:right">${WX_EV[k].good ? '▲ helps you' : '▼ helps the boats'}</span></button>`).join('');
  P.querySelectorAll('[data-k]').forEach(b => b.onclick = ev => { ev.stopPropagation(); if (GAME.state !== 'wave') return; (RUN.gunLv || (RUN.gunLv = {})).vane = 1; WX.done = true; WX.next = null; wxStart(b.dataset.k); P.style.display = 'none'; COND.uiKey = ''; });
  P.style.display = 'block';
}
/* Boiling sea: boats close to the Sun lance's beam are scalded */
function condBeam(mz, b, d) { if (!v4m().laserSteam) return; const ax = b.x - mz.x, az = b.z - mz.z, L2 = ax * ax + az * az || 1;
  for (const o of boats.slice()) { if (o === b || !condLive(o)) continue; const u = clamp(((o.x - mz.x) * ax + (o.z - mz.z) * az) / L2, 0, 1), dd = Math.hypot(o.x - mz.x - ax * u, o.z - mz.z - az * u);
    if (dd < 5 + o.r * .4) { o.damage(d * .3, 'scald'); if (R() < .4) FX.add(o.x, 1.5, o.z, rr(-.5, .5), rr(1, 3), rr(-.5, .5), .7, .6, 1.8, .95, .96, .97, .5, .5, 0); } } }
/* Ice trail: a strip of freezing water under the frost tower's shot */
function condFrostTrail(t, mz, b) { if (!v4m().frostTrail || (t.ft = (t.ft || 0) + 1) % 4) return; for (const u of [.6, .85]) condZone(lerp(mz.x, b.x, u), lerp(mz.z, b.z, u), 5, 3, 'chill'); }
/* Lightning rod: a storm bolt that hits a boat arcs on to the two nearest */
function condRod(b, d) { if (!v4m().wxRod) return; const L = boats.filter(o => o !== b && condLive(o)).map(o => [Math.hypot(o.x - b.x, o.z - b.z), o]).filter(q => q[0] < 40).sort((p, q) => p[0] - q[0]).slice(0, 2);
  for (const q of L) { bolt(new THREE.Vector3(b.x, 1.5, b.z), new THREE.Vector3(q[1].x, 1.5, q[1].z), 0xdfe8ff); q[1].damage(d * .5, 'wx'); } }
/* ---- landings, Second wind, the start of a wave, spawning, sinking ---- */
function condLand(b, d) {
  const m = v4m();
  if (m.seaWall && (RUN.wLanded | 0) < m.seaWall) { d = 0; floatText(b.x, 6, b.z, 'SEA WALL', '#d8d1bf'); }
  if (m.masCap) d = Math.min(d, RUN.hpMax * .1);
  if (m.insure) { RUN.coins += m.insure; floatText(b.x, 7.5, b.z, '+' + m.insure + ' insurance', '#ffd65a'); }
  if (m.venge) RUN.wVenge = (RUN.wVenge || 0) + 1;
  return d;
}
function condRevive() { const m = v4m(); if (!m.reviveBlast) return; for (const b of boats.slice()) if (condLive(b)) { explodeFX(b.x, 1, b.z, 1.2); b.damage(b.maxhp * (b.T.boss ? .1 : .5), 'wrath'); } CAM.shake = 1.5; }
function condWave() { const m = v4m(); if (typeof dareWave === 'function') dareWave(); if (typeof mistWave === 'function') mistWave(); RUN.wDmg = {}; RUN.wVenge = 0; COND.spawnN = 0; COND.goldAt = 2 + Math.floor(R() * 5); condClear(); if (m.mineLay) RUN.mines = Math.min(15, (RUN.mines || 0) + m.mineLay); }
function condSpawn(b) {
  if (typeof dareSpawn === 'function') dareSpawn(b);
  const m = v4m(); if (!m.goldHour || condBig(b) || ++COND.spawnN !== COND.goldAt) return;
  b.gh = 1; b.g.traverse(o => { if (o.isMesh) o.material = goldMat; }); const glow = new THREE.Sprite(goldGlow); glow.scale.set(22, 12, 1); glow.position.y = 1.5; b.g.add(glow);
}
function condSunk(b) {
  if (typeof achSunk === 'function') achSunk(b); if (typeof sbossSunk === 'function') sbossSunk(b);
  const m = v4m(); if (!(b.burnT > 0)) return;
  if (m.rxFire) for (const o of boats) if (o !== b && condLive(o) && Math.hypot(o.x - b.x, o.z - b.z) < 12 + o.r * .4) condBurn(o, 4, Math.max(b.burnD || 0, o.maxhp * .03));
  if (m.rxFireBoom) { explodeFX(b.x, 1, b.z, 1.6); try { AU.boom(.7); } catch (_) { } for (const o of boats.slice()) if (o !== b && condLive(o) && Math.hypot(o.x - b.x, o.z - b.z) < 10 + o.r * .4) o.damage(b.maxhp * .25, 'boom'); }
}
function condSteam(b) {
  if (typeof achEv === 'function') achEv('steam');
  const m = v4m(), f = 1 + (m.rxSteamP || 0); b.burnT = 0; b.chillT = 0; b.frzT = 0;
  puff(b.x, 1.5, b.z, 22, { sp0: 1, sp1: 5, up0: 2, up1: 6, l0: 1, l1: 2.2, s0: 1.5, s1: 5, r: .95, g: .96, b: .97, a: .7, drag: 1.2 }); floatText(b.x, 4.5, b.z, 'STEAM', '#e8eef2'); try { AU.noise(.5, 'highpass', 1800, .12, .8); } catch (_) { }
  for (const o of boats.slice()) if (condLive(o) && (o === b || Math.hypot(o.x - b.x, o.z - b.z) < 10 + o.r * .4)) { if (m.rxSteamSlow) o.stmT = 3; o.damage(o.maxhp * (condBig(o) ? .02 : .08) * f, 'steam'); }
}
/* ---- the run summary: who did the damage ---- */
const DMG_GRP = { gun: 'gun', gunc: 'gun', echo: 'gun', main: 'gun', mg: 'mg', cshell: 'cannon', cskip: 'cannon', trocket: 'rocket', tesla: 'tesla', frost: 'frost', laser: 'laser', scald: 'laser', ballista: 'ballista', mine: 'mine', wx: 'wx', burn: 'react', arc: 'react', zap: 'react', steam: 'react', boom: 'react', oil: 'react', wrath: 'react', kraken: 'kraken', dragon: 'dragon', gull: 'call', chop: 'call', surge: 'call', nuke: 'call', lance: 'call', bow: 'call' };
const DMG_NAME = { gun: ['Main gun', '#e0553b'], mg: ['Machine guns', '#e6a83a'], cannon: ['Cannons', '#c9b38a'], rocket: ['Rocket batteries', '#e88a4a'], tesla: ['Tesla coils', '#7ab8ff'], frost: ['Frost towers', '#bfeaff'], laser: ['Sun lances', '#ffd65a'], ballista: ['Great ballistas', '#b08a5a'], mine: ['Mines', '#8a9aa8'], wx: ['Weather', '#9fd0ff'], react: ['Fire and reactions', '#ff8a5a'], call: ['Call-ins', '#b98aff'], kraken: ['The Kraken', '#5ac8a8'], dragon: ['Your dragon', '#ff7a3a'], other: ['Aircraft, ships and everything else', '#8a94a8'] };
function condDmgHtml(o, title) {
  const L = Object.keys(o || {}).filter(k => o[k] >= 1).sort((a, b) => o[b] - o[a]); if (!L.length) return ''; const tot = L.reduce((a, k) => a + o[k], 0);
  return `<div class="dmgBy" style="margin:10px 0 4px;text-align:left"><div style="font:700 12px system-ui;letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin-bottom:5px">${title}</div>` + L.slice(0, 7).map(k => { const N = DMG_NAME[k] || DMG_NAME.other, pc = o[k] / tot * 100;
    return `<div style="display:flex;align-items:center;gap:8px;margin:3px 0;font:600 12px system-ui"><span style="flex:0 0 38%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${N[0]}</span><span style="flex:1;height:9px;border-radius:5px;background:rgba(255,255,255,.1);overflow:hidden"><i style="display:block;height:100%;width:${Math.max(2, pc).toFixed(1)}%;background:${N[1]}"></i></span><span style="flex:0 0 40px;text-align:right">${pc < 1 ? '<1' : Math.round(pc)}%</span></div>`; }).join('') + '</div>';
}
function condReport(sel, o, title) { if (!v4On()) return; const host = document.querySelector(sel); if (!host) return; let e = host.parentNode.querySelector('.dmgHost'); if (!e) { e = document.createElement('div'); e.className = 'dmgHost'; host.parentNode.insertBefore(e, host.nextSibling); } e.innerHTML = condDmgHtml(o, title); }
/* ---- a small badge over each boat for the conditions it carries ---- */
const CI = { tex: {}, mat: {}, ic: [['burnT', '🔥'], ['frzT', '🧊'], ['chillT', '❄️'], ['wetT', '💧'], ['tarT', '🛢️'], ['shockT', '⚡'], ['markT', '🎯']] };
function condIcon(b, live) {
  let key = ''; if (live) for (const c of CI.ic) if (b[c[0]] > 0 && !(c[0] === 'chillT' && b.frzT > 0)) key += c[1];
  if (key === (b._ciK || '')) return; b._ciK = key; let sp = b._ci;
  if (!key) { if (sp) sp.visible = false; return; }
  let mat = CI.mat[key]; if (!mat) { const L = Array.from(key.match(/\p{Extended_Pictographic}\uFE0F?/gu) || []), n = L.length, t = tex(64 * n, 64, g => { g.clearRect(0, 0, 64 * n, 64); g.font = '44px system-ui, "Segoe UI Emoji", "Noto Color Emoji", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; L.forEach((ch, i) => { g.fillStyle = 'rgba(10,16,28,.6)'; g.beginPath(); g.arc(32 + i * 64, 32, 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillText(ch, 32 + i * 64, 35); }); });
    mat = CI.mat[key] = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }); mat.userData.n = n; }
  if (!sp) { sp = b._ci = new THREE.Sprite(mat); sp.renderOrder = 6; b.g.add(sp); }
  sp.material = mat; sp.visible = true; const s = 2.2 / (b.g.scale.x || 1); sp.scale.set(s * mat.userData.n, s, 1); sp.position.set(0, (4.2 + b.r * .55) / (b.g.scale.y || 1), 0);
}
/* ---- every frame ---- */
function condTick(dt, t) {
  if (!COND || typeof v4On !== 'function' || !v4On()) { if (typeof testOn === 'function' && testOn() && typeof mistTick === 'function') mistTick(dt, t); return; } condUI(); if (typeof achTick === 'function') achTick(dt); if (typeof dareTick === 'function') dareTick(dt); if (typeof tipTick === 'function') tipTick(dt); if (typeof mistTick === 'function') mistTick(dt, t);
  if (typeof seasonKey === 'function' && seasonKey() === 'autumn' && RUN && R() < dt * 7) { const lx = rr(-150, 90), c = R(); FX.add(lx, CLIFF + rr(5, 12), rr(-80, -8), rr(-1.5, .5), -rr(.9, 1.8), rr(.4, 1.6), rr(3, 5), .28, .22, .85 + c * .1, .35 + c * .3, .1, .95, 0, 0); } /* autumn: leaves come down off the trees */
  if (!RUN || !RUN.mod) return;
  const m = v4m(), wave = GAME.state === 'wave' || GAME.state === 'cleared'; if (!wave) { if (COND.zones.length && GAME.state !== 'paused') condClear(); return; }
  for (let i = COND.zones.length - 1; i >= 0; i--) {
    const q = COND.zones[i]; q.t -= dt; q.m.position.y = waveH(q.x, q.z, GAME.time) * .8 + .28; q.m.material.opacity = (q.k === 'tar' ? .72 : .42) * Math.min(1, q.t * 2); let lit = false;
    for (const b of boats) { if (!condLive(b) || Math.hypot(b.x - q.x, b.z - q.z) > q.r + b.r * .4) continue; if (q.k === 'chill') b.chillT = Math.max(b.chillT || 0, 1.5); else { b.tarT = Math.max(b.tarT || 0, 2); if (b.burnT > 0) lit = true; } }
    if (q.k === 'tar' && !lit) for (const f of FIRES) if (Math.hypot(f.x - q.x, f.z - q.z) < f.r + q.r) { lit = true; break; }
    if (q.k === 'chill' && R() < dt * 9) { const a = R() * TAU, r = Math.sqrt(R()) * q.r; FX.add(q.x + Math.cos(a) * r, .4, q.z + Math.sin(a) * r, rr(-.3, .3), rr(.3, .9), rr(-.3, .3), rr(.8, 1.5), .8, 2.2, .85, .96, 1, .4, .3, 0); }
    if (lit) { FIRES.push({ x: q.x, z: q.z, r: q.r, t: 5, dps: q.dps }); explodeFX(q.x, .5, q.z, 1.2); q.t = 0; }
    if (q.t <= 0) { scene.remove(q.m); q.m.material.dispose(); COND.zones.splice(i, 1); }
  }
  const storm = typeof WX !== 'undefined' && WX && WX.k === 'storm' && (WX.a || 0) > .2;
  for (const b of boats.slice()) {
    const lv = condLive(b); condIcon(b, lv); if (!lv) continue;
    if (b.burnT > 0) { if (!b._bx) { b._bx = 1; if (m.rxFireP) b.burnT *= 1 + m.rxFireP; } } else b._bx = 0;
    if (m.rxWet && (storm || b.mael)) b.wetT = Math.max(b.wetT || 0, 8);
    if (m.rxSteam && b.burnT > 0 && (b.chillT > 0 || b.frzT > 0)) { condSteam(b); continue; }
    if (m.oil && b.state === 'go' && b.z - landZ(b.x) < 25) { if (R() < dt * 12) FXA.add(b.x + rr(-1, 1), 1.2, b.z + rr(-1, 1), rr(-.4, .4), rr(1.5, 3), rr(-.4, .4), rr(.3, .6), .6, .3, 1, .6, .15, 1, 0, 0); b.damage(b.maxhp * (condBig(b) ? .01 : .05) * dt, 'oil'); if (!condLive(b)) continue; }
    /* a small tell for each condition */
    if (b.markT > 0 && R() < dt * 7) FXA.add(b.x, 3.2 + b.r * .2, b.z, 0, .4, 0, .35, .7, .2, 1, .25, .2, 1, 0, 0);
    if (b.wetT > 0 && R() < dt * 6) FX.add(b.x + rr(-1, 1) * b.r * .4, 1.6, b.z + rr(-1, 1) * b.r * .4, 0, -1, 0, .5, .18, .1, .5, .75, 1, .9, 1, 6);
    if (b.shockT > 0 && R() < dt * 10) FXA.add(b.x + rr(-1, 1) * b.r * .4, rr(.8, 2), b.z + rr(-1, 1) * b.r * .4, rr(-3, 3), rr(-1, 3), rr(-3, 3), .12, .3, .1, .7, .9, 1, 1, 0, 0);
    if (b.tarT > 0 && R() < dt * 5) FX.add(b.x + rr(-1, 1) * b.r * .4, .8, b.z + rr(-1, 1) * b.r * .4, 0, .3, 0, .7, .4, .6, .06, .05, .04, .8, .5, 0);
  }
}
/* ---- dev panel ---- */
function condDev(sel, num, row) {
  const C = [['burn', 'Burning'], ['chill', 'Chilled'], ['frz', 'Frozen'], ['wet', 'Soaked'], ['tar', 'Tarred'], ['shock', 'Shocked'], ['mark', 'Marked']];
  const NEW = NODES.filter(n => n.fix || BR[n.br].n === 'Alchemy' || /^(teslaShock|stormRock|stormArc|fieldArc|gatMark|mortCryo|rockStorm)$/.test(n.stat)), seen = new Set(), opts = [['', 'Pick a skill to switch on or off for this run']];
  for (const n of NEW) { if (seen.has(n.stat + n.v)) continue; seen.add(n.stat + n.v); opts.push([n.id, `${BR[n.br].n} · ${n.name}${RUN && RUN.mod && n.v === 1 && RUN.mod[n.stat] ? ' (on)' : ''}`]); }
  let h = '<h3>V4 · Tiers 4 to 6 and Alchemy</h3>';
  h += row('Skills this run', sel('condSk', opts, '') + ` <button class="btn2" data-cond="all" style="margin:2px">Switch on all ${NEW.length} new skills</button><button class="btn2" data-cond="none" style="margin:2px">Back to my own tree</button> <span class="note">For this run only. Forks are both switched on by the first button. Your saved tree is not changed.</span>`);
  h += row('Put on every boat', C.map(c => `<button class="btn2" data-cond="c:${c[0]}" style="margin:2px">${c[1]}</button>`).join(''));
  h += row('Patches', `<button class="btn2" data-cond="z:chill" style="margin:2px">Freezing water</button><button class="btn2" data-cond="z:tar" style="margin:2px">Tar slick</button> <span class="note">dropped among the boats nearest the shore</span>`);
  h += row('Skill points', `<button class="btn2" data-cond="pts" style="margin:2px">+100 skill points</button> <span class="note">${NODES.length} skills in the tree, ${save.owned.length} owned</span>`);
  return h;
}
function condDevWire(e) {
  const s = e.querySelector('[data-dv="condSk"]'); if (s) s.onchange = () => { const n = NODE[s.value]; if (!n || !RUN || !RUN.mod) return; const on = n.v === 1 && RUN.mod[n.stat] >= 1; RUN.mod[n.stat] += on ? -n.v : n.v; if (n.stat === 'hp') recalcHP(); if (n.stat === 'slow') RUN.mod.boatSpd = 1 - RUN.mod.slow; bannerText(n.name, on ? 'Switched off for this run' : 'Switched on for this run'); devPanel(); };
  e.querySelectorAll('[data-cond]').forEach(b => b.onclick = () => { const a = b.dataset.cond;
    if (a === 'pts') { save.points += 100; persist(); }
    else if (!RUN || !RUN.mod) return;
    else if (a === 'all') { const seen = new Set(); for (const n of NODES) if ((n.fix || BR[n.br].n === 'Alchemy' || /^(teslaShock|stormRock|stormArc|fieldArc|gatMark|mortCryo|rockStorm)$/.test(n.stat)) && !save.owned.includes(n.id) && !seen.has(n.id)) { seen.add(n.id); RUN.mod[n.stat] += n.v; } RUN.mod.reload = Math.max(.35, RUN.mod.reload); RUN.mod.price = Math.max(.5, RUN.mod.price); RUN.mod.turCost = Math.max(.4, RUN.mod.turCost); RUN.mod.boatSpd = 1 - RUN.mod.slow; recalcHP(); }
    else if (a === 'none') { const keep = RUN.mod, pm = permMods(); for (const n of NODES) if (n.fix || BR[n.br].n === 'Alchemy') keep[n.stat] = pm[n.stat]; for (const k of ['teslaShock', 'stormRock', 'stormArc', 'fieldArc', 'gatMark', 'mortCryo', 'rockStorm']) keep[k] = pm[k]; keep.boatSpd = 1 - keep.slow; recalcHP(); }
    else if (a[0] === 'c') { const k = a.slice(2); for (const o of boats) if (condLive(o)) { if (k === 'burn') condBurn(o, 6, o.maxhp * .03); if (k === 'chill') o.chillT = 6; if (k === 'frz') o.frzT = 4; if (k === 'wet') o.wetT = 8; if (k === 'tar') o.tarT = 6; if (k === 'shock') o.shockT = 4; if (k === 'mark') o.markT = 6; } }
    else if (a[0] === 'z') { const nb = boats.filter(condLive).sort((p, q) => p.z - q.z)[0], x = nb ? nb.x : 0, z = nb ? nb.z : 80; condZone(x, z, 9, a === 'z:tar' ? 12 : 8, a.slice(2), 20); }
    devPanel(); });
}
Object.assign(window.REFORT, { condAmmoNext, condAmmo, condTypeDmg, condRngK, condRod, condVane, COND, condZone, condBurn, condTick, explode, PROJ, FIRES, gunDmg, gunReload, turDmgMul, condStorm, condImpact, condWave, condCoins, condSpeed, condRateK, condSunk, V4T, endWave, landZ });
/* the casino is hundreds of small fixed parts. Everything but its chasing bulbs, flags, door, searchlights and sign is baked down to one mesh per material */
try { if (typeof CASINO !== 'undefined' && CASINO.door && CASINO.door.parent) bakeStatic(CASINO.door.parent, [CASINO.door, CASINO.hit, CASINO.label].concat(CASINO.bulbs || [], CASINO.flags || [], CASINO.beams || []).filter(Boolean)); } catch (e) { console.warn('bake casino', e); }
