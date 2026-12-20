/* ================= V4 (dev only until V4_LIVE): special drops =================
   When a boss goes down it leaves salvage bobbing on the water: a crate from a trawler or a cutter, a spill of shipping containers
   from a cargo ship, now and then one from a mothership. Click or tap a crate to claim what is inside before it sinks. Crates cannot be shot: guns, turrets and crews ignore them. */
var DROPS = { list: [], anchorT: 0 };
const DROP_LIFE = 16;
const DROP_T = {
  pts: { n: 'Skill points', i: '★', col: 0xffd24a, w: 20, d: 'Skill points to spend in the tree' },
  coins: { n: 'Strongbox', i: '💰', col: 0xf2b632, w: 26, d: 'A chest of coins' },
  tea: { n: 'Crate of tea', i: '🫖', col: 0x7fd89a, w: 16, d: '+20 Englishness' },
  ammo: { n: 'Ordnance crate', i: '📦', col: 0x5dff6a, w: 12, d: 'Everything reloaded, call-ins free for 10 s' },
  rum: { n: 'Rum ration', i: '🥃', col: 0x3ef0ff, w: 10, d: 'The gunners fire flat out for 10 s' },
  keg: { n: 'Powder keg', i: '💥', col: 0xff5a3c, w: 10, d: 'Blows up everything near it' },
  anchor: { n: 'Golden anchor', i: '⚓', col: 0xffe9a0, w: 4, d: 'Every boat stops dead for 6 s' },
  flare: { n: 'Distress flare', i: '🎆', col: 0xff7ad9, w: 6, d: 'Calls a free airstrike on the nearest boats' },
};
function dropPick() { let s = 0; for (const k in DROP_T) s += DROP_T[k].w; let r = R() * s; for (const k in DROP_T) { r -= DROP_T[k].w; if (r <= 0) return k; } return 'coins'; }
const DROP_ICON = {};
function dropIcon(k) {
  if (DROP_ICON[k]) return DROP_ICON[k]; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'), T = DROP_T[k], col = '#' + new THREE.Color(T.col).getHexString();
  x.beginPath(); x.arc(48, 48, 42, 0, TAU); x.fillStyle = 'rgba(12,20,32,.82)'; x.fill(); x.lineWidth = 6; x.strokeStyle = col; x.stroke();
  x.font = (T.i === '★' ? '700 56px' : '50px') + ' system-ui,"Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(T.i, 48, 52);
  return (DROP_ICON[k] = new THREE.CanvasTexture(c));
}
function dropMake(k, box) {
  const T = DROP_T[k], g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  if (box) { /* a shipping container off the cargo ship */
    const cols = [0xb5412c, 0x2c6fb5, 0x2f8f57, 0xc98a1f], m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 3.6), std({ color: cols[Math.floor(R() * cols.length)], roughness: .7, metalness: .25 })); m.castShadow = true; body.add(m);
    for (let i = -3; i <= 3; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.4, .08), std({ color: 0x1a1d22, roughness: .8 })); r.position.z = i * .5; r.material.transparent = true; r.material.opacity = .35; body.add(r); }
  } else if (k === 'keg') { const m = new THREE.Mesh(new THREE.CylinderGeometry(.75, .75, 1.5, 12), std({ color: 0x5a3a22, roughness: .85 })); m.castShadow = true; body.add(m); for (const y of [-.5, .5]) { const h = new THREE.Mesh(new THREE.TorusGeometry(.77, .06, 6, 16), std({ color: 0x2a2a2a, metalness: .6, roughness: .5 })); h.rotation.x = Math.PI / 2; h.position.y = y; body.add(h); } }
  else { const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 1.7), std({ color: 0x9a6b3c, roughness: .9 })); m.castShadow = true; body.add(m);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.76, .16, 1.76), std({ color: 0x6d4826, roughness: .9 })); p.position.y = s * .45; body.add(p); } }
  const band = new THREE.Mesh(new THREE.BoxGeometry(box ? 1.58 : 1.78, .3, box ? 3.66 : 1.78), new THREE.MeshBasicMaterial({ color: T.col })); body.add(band);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.6, 28), new THREE.MeshBasicMaterial({ color: T.col, transparent: true, opacity: .7, side: THREE.DoubleSide, depthWrite: false, fog: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .1; g.add(ring);
  const ic = new THREE.Sprite(new THREE.SpriteMaterial({ map: dropIcon(k), transparent: true, depthWrite: false, depthTest: false })); ic.scale.set(2.6, 2.6, 1); ic.position.y = 3.6; ic.renderOrder = 5; g.add(ic);
  g.userData = { body, ring, ic }; return g;
}
function dropAdd(k, x, z, opt) {
  opt = opt || {}; k = DROP_T[k] ? k : dropPick(); const g = dropMake(k, opt.box); scene.add(g);
  const a = { type: 'crate', k, g, x, z, r: opt.box ? 2.8 : 2.3, up: 1, dead: false, hp: 1, max: 1, age: 0, vx: opt.vx || rr(-1.2, 1.2), vz: opt.vz || rr(-.3, 1), ph: rr(0, 6), n: opt.n || 1, box: !!opt.box, y: -2 };
  g.position.set(x, -2, z); DROPS.list.push(a); return a;
}
/* what a sinking boat leaves behind */
function dropFrom(b) {
  if (typeof v4On !== 'function' || !v4On() || !b || !b.T) return; const w = RUN ? RUN.wave : 1;
  if (b.T.ship === 'cargo') { /* the containers go over the side: one always holds skill points */
    const n = 3 + (RUN.mod.dropMore || 0); for (let i = 0; i < n; i++) dropAdd(i ? null : 'pts', b.x + rr(-7, 7), b.z + rr(-5, 8), { box: true, vx: rr(-2.2, 2.2), vz: rr(-.2, 1.6), n: i ? 1 : 2 + (R() < .35 ? 1 : 0) + (RUN.mod.dropPts || 0) });
    bannerText('Cargo overboard!', MOBILE ? 'Tap the containers before they sink' : 'Click the containers before they sink'); }
  else if (b.T.boss) { const n = (b.T.ship === 'patrol' ? 2 : 1) + (RUN.mod.dropBoss || 0); for (let i = 0; i < n; i++) dropAdd(null, b.x + rr(-4, 4), b.z + rr(-3, 5), { n: 1 + (R() < .3 ? 1 : 0) }); }
  else if (b.type === 'mother' && R() < .35) dropAdd(null, b.x, b.z + 2, {});
}
function dropRemove(a) { scene.remove(a.g); let i = MARINE.indexOf(a); if (i >= 0) MARINE.splice(i, 1); i = DROPS.list.indexOf(a); if (i >= 0) DROPS.list.splice(i, 1); }
function dropHit(a) {
  if (a.dead) return; a.dead = true; if (typeof achEv === 'function') achEv('crates'); const T = DROP_T[a.k], c = new THREE.Color(T.col), w = RUN ? RUN.wave : 1; let txt = T.n;
  puff(a.x, 1.5, a.z, 30, { sp0: 2, sp1: 9, up0: 3, up1: 10, l0: .5, l1: 1.1, s0: .45, s1: .15, r: c.r, g: c.g, b: c.b, a: 1, drag: .8, grav: 9 });
  puff(a.x, 1, a.z, 10, { sp0: 2, sp1: 6, up0: 2, up1: 7, l0: .5, l1: 1, s0: .4, s1: .2, r: .55, g: .38, b: .2, a: 1, drag: .5, grav: 14 }); // splinters
  try { AU.tone(520, 1040, .25, .14, 'triangle'); setTimeout(() => AU.tone(780, 1560, .3, .12, 'triangle'), 110); } catch (e) { }
  if (RUN) {
    if (a.k === 'pts') { const n = Math.max(1, a.n | 0); save.points += n; persist(); txt = `+${n} skill point${n === 1 ? '' : 's'}`; }
    else if (a.k === 'coins') { const n = Math.round((120 + 35 * w) * (a.box ? 1.5 : 1) / 10) * 10; RUN.coins += n; txt = `+${n} coins`; }
    else if (a.k === 'tea') { const h0 = RUN.hp; RUN.hp = Math.min(RUN.hpMax, RUN.hp + 20); txt = RUN.hp > h0 ? `Tea! +${Math.round(RUN.hp - h0)} Englishness` : 'Tea! Englishness already full'; }
    else if (a.k === 'ammo') { if (typeof dolPerk === 'function') dolPerk('reload'); txt = 'Ordnance crate!'; }
    else if (a.k === 'rum') { if (typeof dolPerk === 'function') dolPerk('rapid'); txt = 'Rum ration!'; }
    else if (a.k === 'keg') { const x = a.x, z = a.z; setTimeout(() => { if (GAME.state !== 'wave') return; megaFX(x, z, 3); explode(x, z, 26, 500 + 70 * w, false, 'main'); CAM.shake = Math.max(CAM.shake, 1.2); try { AU.boom(1.6); } catch (e) { } }, 60); txt = 'Powder keg!'; }
    else if (a.k === 'anchor') { DROPS.anchorT = 6; bannerText('⚓ Golden anchor', 'Every boat stops dead for 6 seconds'); txt = 'Golden anchor!'; }
    else if (a.k === 'flare') { const L = boats.filter(b => !b.dead && (b.state === 'go' || b.state === 'retreat')).sort((p, q) => p.z - q.z).slice(0, 6), dm = 260 + 45 * w;
      FXA.add(a.x, 3, a.z, 0, 26, 0, 1.4, 1.2, .4, 1, .4, .8, 1, 0, 0);
      L.forEach((b, i) => setTimeout(() => { if (GAME.state !== 'wave' || b.dead) return; explode(b.x, b.z, 7, dm, false, 'main'); try { AU.boom(.8); } catch (e) { } }, 900 + i * 220)); txt = 'Distress flare!'; }
  }
  floatText(a.x, 4, a.z, txt, '#' + c.getHexString()); dropRemove(a);
}
/* a click or tap that lands on a crate claims it (and the gun does not fire). Returns true when a crate was claimed. */
const _dv = new THREE.Vector3();
function dropClick(cx, cy) {
  if (!DROPS.list.length || GAME.state !== 'wave') return false; let best = null, bd = 1e9;
  for (const a of DROPS.list) { if (a.dead || a.up <= 0) continue;
    _dv.set(a.x, a.y + 1, a.z).project(camera); if (_dv.z > 1) continue; const sx = (_dv.x * .5 + .5) * innerWidth, sy = (-_dv.y * .5 + .5) * innerHeight;
    _dv.set(a.x, a.y + 1 + a.r, a.z).project(camera); const pr = Math.abs((-_dv.y * .5 + .5) * innerHeight - sy); /* its size on screen */
    _dv.set(a.x, a.y + 3.6, a.z).project(camera); const iy = (-_dv.y * .5 + .5) * innerHeight; /* the icon floating above it counts too */
    const rad = Math.max(MOBILE ? 44 : 30, pr * 1.25), d = Math.min(Math.hypot(cx - sx, cy - sy), Math.hypot(cx - sx, cy - iy));
    if (d < rad && d < bd) { bd = d; best = a; } }
  if (!best) return false; dropHit(best); return true;
}
function dropsClear() { for (const a of DROPS.list.slice()) dropRemove(a); DROPS.anchorT = 0; }
function dropsTick(dt, t) {
  if (DROPS.anchorT > 0) DROPS.anchorT -= dt;
  if (!DROPS.list.length) return;
  if (!RUN || (GAME.state !== 'wave' && GAME.state !== 'paused' && GAME.state !== 'cleared')) { dropsClear(); return; }
  const ships = []; if (JF.on && JF.kind === 'ship' && JF.m) ships.push(JF.m.position);
  for (let i = DROPS.list.length - 1; i >= 0; i--) { const a = DROPS.list[i]; a.age += dt; const left = DROP_LIFE + ((RUN && RUN.mod.dropLife) || 0) - a.age, g = a.g, U = g.userData;
    if (left <= -2) { dropRemove(a); continue; }
    a.vx *= 1 - dt * .5; a.vz *= 1 - dt * .5; a.x = clamp(a.x + a.vx * dt, -80, 80); a.z = Math.max(a.z + a.vz * dt, (typeof edgeZ === 'function' ? edgeZ(a.x) : 0) + 14);
    a.up = left > 0 ? 1 : 0; const wy = waveH(a.x, a.z, t), ty = left > 0 ? wy + (a.box ? .15 : .2) : wy - 3; a.y += (ty - a.y) * Math.min(1, dt * (left > 0 ? 3 : 1.2));
    g.position.set(a.x, a.y, a.z); U.body.rotation.set(Math.sin(t * 1.1 + a.ph) * .14, a.ph + t * .15, Math.cos(t * .9 + a.ph) * .14);
    const blink = left < 5 ? (Math.sin(t * (left < 2 ? 22 : 11)) > 0 ? 1 : .25) : 1; U.ring.material.opacity = .7 * blink * (left > 0 ? 1 : 0); U.ring.scale.setScalar(1 + Math.sin(t * 3 + a.ph) * .08); U.ic.material.opacity = left > 0 ? blink : 0;
    U.ic.position.y = 3.6 + Math.sin(t * 2 + a.ph) * .25;
    for (const s of ships) if (left > 0 && Math.hypot(s.x - a.x, s.z - a.z) < a.r + 6) { dropHit(a); break; } } // sailing over a crate picks it up
}
function dropsDev(sel, num, row) {
  return '<h3>V4 · Special drops</h3>' + row('Drop a crate', Object.keys(DROP_T).map(k => `<button class="btn2" data-drop="${k}" style="margin:2px;border-color:#${new THREE.Color(DROP_T[k].col).getHexString()}">${DROP_T[k].i} ${DROP_T[k].n}</button>`).join(''))
    + row('From a boss', '<button class="btn2" data-drop="@cargo" style="margin:2px">Cargo ship spill</button><button class="btn2" data-drop="@boss" style="margin:2px">Trawler drop</button><button class="btn2" data-drop="@sink" style="margin:2px">Sink the bosses on screen</button>')
    + row('How it works', `<span class="note">${DROPS.list.length} afloat · click a crate to claim it · they sink after ${DROP_LIFE} s</span>`);
}
function dropsDevWire(e) {
  e.querySelectorAll('[data-drop]').forEach(b => b.onclick = () => { const k = b.dataset.drop;
    if (GAME.state === 'paused' && typeof togglePause === 'function') togglePause();
    if (GAME.state !== 'wave') { bannerText('Start a wave first', 'Drops only appear during a wave'); return; }
    if (k === '@cargo') dropFrom({ T: { ship: 'cargo', boss: true }, x: rr(-20, 30), z: rr(70, 110) });
    else if (k === '@boss') dropFrom({ T: { ship: 'trawler', boss: true }, x: rr(-20, 30), z: rr(60, 100) });
    else if (k === '@sink') { for (const o of boats) if (o.T.boss && !o.dead) o.damage(1e9, 'main'); }
    else dropAdd(k, rr(-25, 30), rr(55, 95), {}); });
}
Object.assign(window.REFORT, { DROPS, DROP_T, dropAdd, dropHit, dropFrom, dropsClear, dropPick, dropClick, camera });
