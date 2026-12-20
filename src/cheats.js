// ================= V4 (dev): cheat codes, typed into Settings. All of them are for fun only: none changes damage, coins or the odds =================
/* A code unlocks once your best run reaches its wave (the first at wave 30, one more each wave after). Dev mode unlocks the lot.
   Typing a code switches it on, typing it again switches it off. The dev code and the coin code also work from the box. */
var CHEAT = { on: {}, gull: null, t: 0, splats: 0, hats: new Set(), ducks: new Set(), fw: [], sheep: null };
const CHEATS = [
  ['shitgull', 'Fly as a seagull', 'Take to the air as a gull during a wave, seen from just behind, and drop your own bombs. Steer with the mouse or WASD, click or Space to poop, L to land.'],
  ['giants', 'Giants on the cliff', 'The cheering crowd grows three times as tall.'],
  ['discosea', 'Disco Channel', 'The sea cycles through every colour there is.'],
  ['rubberduck', 'Bath time', 'Every dinghy turns into a giant rubber duck.'],
  ['confetti', 'Party poppers', 'Every explosion throws confetti.'],
  ['tophat', 'Formal invasion', 'Every boat wears a top hat.'],
  ['gullarmy', 'The birds', 'Five times as many seagulls over the Channel.'],
  ['fireworks', 'Bonfire night', 'Fireworks go up over the fort for every boat sunk.'],
  ['sheeprain', 'Raining sheep', 'Sheep fall from the sky into the sea. Nobody knows why.'],
  ['midnight', 'Night shift', 'Every wave is fought at midnight, by lantern and moonlight.'],
  ['bigwaves', 'Heavy swell', 'The boats pitch and roll as if in a storm.'],
  ['tinyboats', 'Bathtub navy', 'Boats shrink to toy size. They are just as tough and just as easy to hit.'],
];
const CHEAT_W0 = 30;
try { CHEAT.on = JSON.parse(localStorage.getItem('refort.cheats') || '{}') || {}; } catch (e) { CHEAT.on = {}; }
CHEAT.on.shitgull = false;
const CHEAT_GULLS = 50; // the seagull code is earned by its own victims
const cheatWave = i => v4On() ? CHEAT_W0 + i - 1 : CHEAT_W0 + i; /* the live game keeps its wording until V4 is out */
const cheatAch = i => v4On() && typeof ACH_BY_CHEAT !== 'undefined' ? ACH_BY_CHEAT[CHEATS[i][0]] : null; /* V4: each code is the reward for one achievement */
const cheatNeed = i => { const A = cheatAch(i); if (A) { const p = A[3](achS()); return `Earn the achievement "${A[1]}" to unlock this code: ${A[2].charAt(0).toLowerCase() + A[2].slice(1)} (${Math.min(p[0], p[1])} of ${p[1]} so far).`; } return `Survive wave ${cheatWave(i)} to unlock this code.`; };
const cheatOpen = i => DEV.on || devSave() || (cheatAch(i) ? (achCheck(), achHas(cheatAch(i)[0])) : (save.best | 0) >= cheatWave(i));
const cheatOn = k => !!CHEAT && !!CHEAT.on[k] && v4On();
function cheatSave() { try { const o = Object.assign({}, CHEAT.on); delete o.shitgull; localStorage.setItem('refort.cheats', JSON.stringify(o)); } catch (e) { } }
function cheatEnter(raw) {
  const w = String(raw || '').toLowerCase().replace(/[^a-z]/g, ''); if (!w) return ['', ''];
  if (w === 'unlockall') { devOn(); return ['Dev mode on', 'ok']; }
  if (w === 'lockall' && DEV.on) { devOff(); return ['Dev mode off', 'ok']; }
  if (w === 'givemethegold') { if (!RUN) return ['Start a run first', 'no']; RUN.coins += 1000; $('#hCoins').textContent = RUN.coins; saveRun(); return ['+1000 coins', 'ok']; }
  const i = CHEATS.findIndex(c => c[0] === w); if (i < 0) return ['No such code', 'no'];
  if (!cheatOpen(i)) return [cheatAch(i) ? `Locked until you earn the achievement "${cheatAch(i)[1]}"` : `Locked until you survive wave ${cheatWave(i)}`, 'no'];
  if (w === 'shitgull') { if (SET_FROM !== 'wave' && GAME.state !== 'wave' && GAME.state !== 'paused') return ['Enter this one during a wave', 'no']; closeSettings(); setTimeout(gullStart, 60); return ['', 'ok']; }
  CHEAT.on[w] = !CHEAT.on[w]; cheatSave(); cheatApply(w); try { AU.tone(660, 1320, .25, .1, 'triangle'); } catch (_) { }
  return [`${CHEATS[i][1]}: ${CHEAT.on[w] ? 'on' : 'off'}`, 'ok'];
}
function cheatsHTML() {
  if (!v4On()) return '';
  let h = '<h3>Cheats</h3><div class="srow"><div><b>Enter a code</b><small>Cheats are for fun and never change your odds. Each code is the reward for one achievement, and the Achievements page on the main menu shows how close you are to each.</small></div><div class="seg"><input id="chIn" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20" placeholder="type a code" style="font:600 13px system-ui;padding:7px 10px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.35);color:#fff;width:150px"><button id="chGo">Enter</button></div></div><div id="chMsg" style="font:600 12px system-ui;min-height:16px;margin:2px 0 6px;text-align:right"></div>';
  CHEATS.forEach((c, i) => { const open = cheatOpen(i);
    h += `<div class="srow" style="${open ? '' : 'opacity:.5'}"><div><b>${open ? c[1] : 'Locked'}</b><small>${open ? c[2] : cheatNeed(i)}</small></div><div class="seg">${open ? `<button data-cheat="${c[0]}" class="${CHEAT.on[c[0]] ? 'on' : ''}">${c[0]}</button>` : '<button disabled>?????</button>'}</div></div>`; });
  return h;
}
function cheatsWire() {
  const inp = $('#chIn'); if (!inp) return;
  const go = v => { const r = cheatEnter(v); if (r[1] === 'ok' && !$('#settings').classList.contains('hide')) { renderSettings(); } const m = $('#chMsg'); if (m) { m.textContent = r[0]; m.style.color = r[1] === 'ok' ? '#8fe08a' : '#ff9a8a'; } };
  $('#chGo').onclick = () => go(inp.value); inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(inp.value); });
  $('#setBody').querySelectorAll('button[data-cheat]').forEach(b => b.onclick = () => go(b.dataset.cheat));
}
/* ---------- the simple ones ---------- */
function cheatApply(k) {
  if (k === 'giants' || !k) for (const f of CROWD) { const s = f.g.userData.s0 || (f.g.userData.s0 = f.g.scale.x); f.g.scale.setScalar(s * (cheatOn('giants') ? 3 : 1)); }
  if (k === 'gullarmy' || !k) { const on = cheatOn('gullarmy'); CHEAT.army = CHEAT.army || [];
    if (on && !CHEAT.army.length) for (let i = 0; i < 36; i++) { const g = makeGull(); g.scale.setScalar(rr(.9, 1.3)); Object.assign(g.userData, { r: rr(20, 110), h: rr(16, 55), sp: rr(.15, .4) * (R() < .5 ? -1 : 1), ph: R() * TAU, cx: rr(-140, 120), cz: rr(0, 140) }); scene.add(g); GULLS.push(g); CHEAT.army.push(g); }
    if (!on && CHEAT.army.length) { for (const g of CHEAT.army) { scene.remove(g); const i = GULLS.indexOf(g); if (i >= 0) GULLS.splice(i, 1); } CHEAT.army = []; } }
  if (k === 'midnight' || !k) { if (cheatOn('midnight')) { CHEAT.tod0 = DAY.hold; DAY.hold = 0; } else if (k) DAY.hold = CHEAT.tod0 == null ? null : CHEAT.tod0; }
}
const CH_CONF = [[1, .25, .3], [1, .82, .2], [.3, .8, .4], [.3, .6, 1], [.9, .4, .9], [1, 1, 1]];
function cheatBoom(x, y, z, rad) { // from explode(): confetti
  if (!cheatOn('confetti')) return; const n = Math.round(clamp(rad * 5, 10, 40) * SET.fx);
  for (let i = 0; i < n; i++) { const c = CH_CONF[i % 6], a = R() * TAU, s = rr(2, 9); FX.add(x, y + 1, z, Math.cos(a) * s, rr(6, 15), Math.sin(a) * s, rr(1.2, 2.4), .5, .35, c[0], c[1], c[2], 1, 1.6, 9); }
}
function cheatSunk(b) { if (cheatOn('fireworks')) for (let i = 0; i < (b.T.boss ? 6 : 2); i++) CHEAT.fw.push({ x: rr(-26, 30), y: CLIFF + 4, z: rr(-22, -4), vy: rr(24, 32), t: rr(0, .5), top: rr(1, 1.5), c: CH_CONF[Math.floor(R() * 5)] }); }
function duckMake() {
  const g = new THREE.Group(), y = matC(0xf6cf1e, { roughness: .35 }), o = matC(0xf07a1a, { roughness: .4 });
  mesh(G.sph, y, 0, .55, 0, 1.5, 1, 2, 0, 0, 0, g); mesh(G.sph, y, 0, .85, -.95, .7, .5, .9, -.5, 0, 0, g); mesh(G.sph, y, 0, 1.35, .55, .95, .9, .95, 0, 0, 0, g);
  mesh(G.sph, o, 0, 1.28, 1.05, .5, .16, .5, 0, 0, 0, g); for (const s of [-1, 1]) { mesh(G.sph, matC(0x111111), s * .3, 1.5, .88, .12, .14, .08, 0, 0, 0, g); mesh(G.sph, y, s * .72, .6, -.1, .25, .5, 1.1, 0, 0, s * .2, g); }
  return g;
}
function hatMake() { const g = new THREE.Group(), k = matC(0x15151a, { roughness: .35 }); mesh(G.cyl, k, 0, .05, 0, 2, .1, 2, 0, 0, 0, g); mesh(G.cyl, k, 0, .75, 0, 1.25, 1.4, 1.25, 0, 0, 0, g); mesh(G.cyl, matC(0xc8202f), 0, .28, 0, 1.28, .22, 1.28, 0, 0, 0, g); return g; }
const _cb = new THREE.Box3();
function cheatBoats(dt, t) {
  const duck = cheatOn('rubberduck'), hat = cheatOn('tophat'), tiny = cheatOn('tinyboats'), swell = cheatOn('bigwaves');
  for (const b of boats) {
    if (b.dead || !b.g) continue;
    if (duck && b.type === 'dinghy' && !b.duck) { b.duck = duckMake(); const s = b.r * 1.05 / b.g.scale.x; b.duck.scale.setScalar(s); b.duck.rotation.y = 0; b.duckHid = b.g.children.filter(c => c.visible); for (const c of b.duckHid) c.visible = false; b.g.add(b.duck); }
    if (!duck && b.duck) { b.g.remove(b.duck); for (const c of b.duckHid) c.visible = true; b.duck = null; }
    if (hat && !b.hat && b.t > .3) { b.g.updateMatrixWorld(true); _cb.setFromObject(b.g); b.hat = hatMake(); const s = clamp(b.r * .5, 1, 5) / b.g.scale.x; b.hat.scale.setScalar(s); b.hat.position.set(0, (_cb.max.y - b.g.position.y) / b.g.scale.y * (b.duck ? 1 : .96), b.duck ? .55 * b.duck.scale.x : 0); b.hat.rotation.z = .12; b.g.add(b.hat); }
    if (!hat && b.hat) { b.g.remove(b.hat); b.hat = null; }
    if (tiny && !b.tiny) { b.tiny = b.g.scale.x; b.g.scale.setScalar(b.tiny * .4); } if (!tiny && b.tiny) { b.g.scale.setScalar(b.tiny); b.tiny = 0; }
    if (swell && b.state === 'go') { b.g.rotation.z += Math.sin(t * 2.2 + b.ph) * .3; b.g.rotation.x += Math.sin(t * 1.7 + b.ph * 2) * .22; b.g.position.y += Math.sin(t * 1.9 + b.ph) * .8; }
  }
}
function cheatSheep(dt, t) {
  if (!cheatOn('sheeprain')) { if (CHEAT.sheep) CHEAT.sheep.im.visible = false; return; }
  if (!CHEAT.sheep) { const g = hdMerge([[new THREE.IcosahedronGeometry(.62, 1), 0xf2eee2, hdM4(0, 0, 0, 1.25, .9, .85)], [new THREE.SphereGeometry(.22, 7, 5), 0x2c2824, hdM4(.86, .12, 0, 1.25, .95, .85)], ...[[.45, .22], [.45, -.22], [-.45, .22], [-.45, -.22]].map(([x, z]) => [new THREE.CylinderGeometry(.06, .05, .6, 5), 0x2c2824, hdM4(x, -.6, z)])]);
    const im = new THREE.InstancedMesh(g, std({ vertexColors: true, roughness: 1, flatShading: true }), 40); im.frustumCulled = false; im.castShadow = true; scene.add(im); CHEAT.sheep = { im, a: [] };
    for (let i = 0; i < 40; i++) CHEAT.sheep.a.push({ x: 0, y: -99, z: 0, vy: 0, rx: 0, rz: 0, w: rr(0, 6) }); }
  const S = CHEAT.sheep, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), sc = new THREE.Vector3(1.6, 1.6, 1.6); S.im.visible = true;
  S.a.forEach((a, i) => { if (a.y < -3) { a.w -= dt; if (a.w <= 0) { a.x = rr(-150, 150); a.z = rr(20, 220); a.y = rr(70, 110); a.vy = 0; a.rx = R() * 6; a.rz = R() * 6; a.w = rr(.5, 5); a.wet = false; } }
    else { a.vy -= 22 * dt; a.y += a.vy * dt; a.rx += dt * 2.5; a.rz += dt * 1.7; if (a.y < .5 && !a.wet) { a.wet = true; try { splashFX(a.x, a.z, 1.2); } catch (_) { puff(a.x, 1, a.z, 10, { sp0: 1, sp1: 5, up0: 4, up1: 9, r: .9, g: .95, b: 1, a: .8, grav: 12, l0: .5, l1: 1 }); } if (R() < .3) floatText(a.x, 3, a.z, 'BAA', '#fff'); } }
    e.set(a.rx, 0, a.rz); m.compose(p.set(a.x, a.y, a.z), q.setFromEuler(e), sc); S.im.setMatrixAt(i, m); });
  S.im.instanceMatrix.needsUpdate = true;
}
function cheatFireworks(dt) {
  for (let i = CHEAT.fw.length - 1; i >= 0; i--) { const f = CHEAT.fw[i]; f.t -= dt; if (f.t > 0) continue; f.y += f.vy * dt; f.top -= dt; FXA.add(f.x, f.y, f.z, rr(-.4, .4), -2, rr(-.4, .4), .4, .5, .1, 1, .8, .4, 1, 0, 0);
    if (f.top <= 0) { CHEAT.fw.splice(i, 1); const c = f.c, n = Math.round(70 * SET.fx); for (let j = 0; j < n; j++) { const a = R() * TAU, b = Math.acos(rr(-1, 1)), s = rr(9, 13); FXA.add(f.x, f.y, f.z, Math.cos(a) * Math.sin(b) * s, Math.cos(b) * s, Math.sin(a) * Math.sin(b) * s, rr(.9, 1.6), .9, .15, c[0], c[1], c[2], 1, 1.8, 5); } try { AU.boom(.25); } catch (_) { } } }
}
/* ---------- shitgull: first-person seagull ---------- */
function gullStart() {
  if (CHEAT.gull || !RUN) return; if (GAME.state === 'paused') togglePause(); if (GAME.state !== 'wave') { bannerText('Not now', 'You can only fly during a wave'); return; }
  if ((typeof FPV !== 'undefined' && FPV.on) || (typeof JF !== 'undefined' && JF && JF.on) || (typeof NV !== 'undefined' && NV && NV.on)) { bannerText('Not now', 'Land or leave the gun first'); return; }
  const g = CHEAT.gull = { x: 0, y: CLIFF + 14, z: -6, yaw: 0, pitch: -.1, roll: 0, sp: 17, mx: 0, my: 0, keys: {}, poops: [], cd: 0, ph: 0, splats: 0, rig: new THREE.Group() };
  /* what you see of yourself: two wings at the edges of the view and the tip of a yellow bill */
  const w = matC(0xc9cbc8, { roughness: .9 }), gr = matC(0x5f6b76, { roughness: .9 }), bk = matC(0x1c1c1e), bill = matC(0xf2c21a, { roughness: .5 });
  /* feathered wings: a white under-layer with a scalloped trailing edge, a grey mantle laid over it, and black tips */
  const wingG = (len, c0, c1, n, trim, tipIn) => { const sh = new THREE.Shape(), ch = u => c0 + (c1 - c0) * u, lead = u => -ch(u) * .5 - Math.sin(u * 1.5) * .05 * (tipIn ? 1 : 0), trail = u => ch(u) * .5 - trim - (tipIn ? u * u * .16 : 0);
    sh.moveTo(0, lead(0)); for (let k = 1; k <= 8; k++) sh.lineTo(len * k / 8, lead(k / 8));
    if (tipIn) sh.lineTo(len * 1.04, (lead(1) + trail(1)) * .5 + .02);
    for (let k = n; k > 0; k--) { const u1 = k / n, u0 = (k - 1) / n, um = (u0 + u1) / 2; if (trim) sh.lineTo(len * u0, trail(u0)); else sh.quadraticCurveTo(len * um, trail(um) + .075, len * u0, trail(u0)); }
    sh.closePath(); const ge = new THREE.ShapeGeometry(sh, 4); ge.rotateX(Math.PI / 2); return ge; };
  const dbl = m => { m.side = THREE.DoubleSide; return m; }; dbl(w); dbl(gr); dbl(bk);
  const inW = wingG(1.1, .56, .5, 6, 0), inG = wingG(1.1, .56, .5, 6, .09), outW = wingG(1.3, .5, .16, 7, 0, 1), outG = wingG(1.3, .5, .16, 7, .07, 1);
  const tipSh = new THREE.Shape(); tipSh.moveTo(.78, -.2); tipSh.lineTo(1.36, -.06); tipSh.lineTo(.74, .14); tipSh.closePath(); const tipG = new THREE.ShapeGeometry(tipSh); tipG.rotateX(Math.PI / 2);
  g.wings = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .95, -.62, -1.7); const b = new THREE.Group(); b.position.set(s * 1.1, 0, 0);
    const put = (ge, m, y, par) => { const o = new THREE.Mesh(ge, m); o.scale.x = s; o.position.y = y; par.add(o); };
    put(inW, w, 0, a); put(inG, gr, .006, a); put(outW, w, 0, b); put(outG, gr, .006, b); put(tipG, bk, .012, b); a.add(b); g.rig.add(a); g.wings.push([a, b, s]); }
  mesh(G.cone, bill, 0, -.27, -.6, .07, .22, .07, -1.75, 0, 0, g.rig);
  g.rig.traverse(o => { if (o.isMesh) { o.castShadow = false; o.frustumCulled = false; } }); g.rig.visible = false; scene.add(g.rig);
  /* third person: you are a proper gull, seen from just behind and above */
  g.bird = makeGull(); g.bird.scale.setScalar(2.2); g.bird.traverse(o => { if (o.isMesh) { o.frustumCulled = false; o.castShadow = true; } }); scene.add(g.bird); g.cam = null;
  let h = $('#gullHud'); if (!h) { h = document.createElement('div'); h.id = 'gullHud'; h.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:60;font:600 13px system-ui;color:#fff;background:rgba(10,20,30,.6);padding:8px 14px;border-radius:12px;text-align:center;pointer-events:none;text-shadow:0 1px 2px #000'; document.body.appendChild(h);
    const b = document.createElement('button'); b.id = 'gullLand'; b.textContent = 'Land'; b.style.cssText = 'position:fixed;right:14px;bottom:76px;z-index:61;font:700 14px system-ui;color:#fff;background:rgba(160,40,40,.9);border:0;border-radius:12px;padding:12px 18px;cursor:pointer'; b.onclick = e => { e.stopPropagation(); gullStop(); }; document.body.appendChild(b); }
  $('#gullLand').style.display = 'block'; document.body.classList.add('gullOn'); h.style.display = 'block'; gullHud(); GAME.firing = false; bannerText('Seagull mode', MOBILE ? 'Tap to poop. Press Land to finish.' : 'Click or Space to poop. L to land.');
}
function gullHud() { const h = $('#gullHud'), g = CHEAT.gull; if (h && g) h.innerHTML = `Seagull mode &nbsp;·&nbsp; boats splattered: <b>${g.splats}</b><br><span style="opacity:.75;font-weight:500">${MOBILE ? 'Drag to steer · tap to poop · Land button to finish' : 'Steer with the mouse or WASD · Shift to fly faster · click or Space to poop · L to land · Esc for the pause menu'}</span>`; }
function gullStop() { const g = CHEAT.gull; if (!g) return; scene.remove(g.rig); if (g.bird) scene.remove(g.bird); for (const p of g.poops) scene.remove(p.m); CHEAT.gull = null; GAME.dbgCam = null; const h = $('#gullHud'); if (h) h.style.display = 'none'; const b = $('#gullLand'); if (b) b.style.display = 'none'; document.body.classList.remove('gullOn'); }
function gullPoop() { const g = CHEAT.gull; if (!g || g.cd > 0) return; g.cd = .28;
  const m = mesh(G.sph, matC(0xf8f8f2, { roughness: .4 }), g.x, g.y - .6, g.z, .45, .6, .45); m.castShadow = false; g.poops.push({ m, vx: Math.sin(g.yaw) * g.sp * .9, vy: -2, vz: Math.cos(g.yaw) * g.sp * .9 }); try { AU.tone(420, 180, .12, .08, 'sine'); } catch (_) { } }
function gullTick(dt, t) {
  const g = CHEAT.gull; if (!g) return;
  if (GAME.state !== 'wave' && GAME.state !== 'paused') { gullStop(); return; } if (GAME.state === 'paused') { gullCam(g); return; }
  const k = g.keys, tx = clamp(g.mx + (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0), -1, 1), ty = clamp(g.my + (k.KeyS ? 1 : 0) - (k.KeyW ? 1 : 0), -1, 1);
  g.yaw -= tx * 1.5 * dt; g.pitch = clamp(g.pitch - ty * 1.2 * dt, -1.1, .8); g.roll = lerp(g.roll, tx * .55, Math.min(1, dt * 4));
  const sp = g.sp * (k.ShiftLeft || k.ShiftRight ? 1.9 : 1) * (1 - g.pitch * .35), cp = Math.cos(g.pitch);
  g.x += Math.sin(g.yaw) * cp * sp * dt; g.z += Math.cos(g.yaw) * cp * sp * dt; g.y += Math.sin(g.pitch) * sp * dt;
  const floor = g.z < edgeZ(g.x) + 2 ? CLIFF + 2.5 : 2.2; if (g.y < floor) { g.y = floor; g.pitch = Math.max(g.pitch, .05); } if (g.y > 140) { g.y = 140; g.pitch = Math.min(g.pitch, 0); }
  if (Math.abs(g.x) > 255) { g.x = clamp(g.x, -255, 255); g.yaw += dt * 2; } if (g.z > 420 || g.z < -200) { g.z = clamp(g.z, -200, 420); g.yaw += dt * 2; }
  g.cd -= dt; if (k.Space) gullPoop(); g.ph += dt * (g.pitch < -.25 ? 2 : 9);
  for (let i = g.poops.length - 1; i >= 0; i--) { const p = g.poops[i]; p.vy -= 26 * dt; p.m.position.x += p.vx * dt; p.m.position.y += p.vy * dt; p.m.position.z += p.vz * dt; p.vx *= 1 - dt * .6; p.vz *= 1 - dt * .6;
    const P = p.m.position; let hit = null; for (const b of boats) if (!b.dead && P.y < 4.5 + b.r * .5 && Math.hypot(b.x - P.x, b.z - P.z) < b.r + .8) { hit = b; break; }
    const land = P.z < edgeZ(P.x);
    if (hit) { g.splats++; CHEAT.splats++; gullHud(); floatText(P.x, 5, P.z, 'SPLAT!', '#fff'); puff(P.x, P.y, P.z, 12, { sp0: 1, sp1: 4, up0: 1, up1: 4, r: 1, g: 1, b: .96, a: 1, grav: 9, l0: .4, l1: .8, s0: .5, s1: .2 }); try { AU.tone(240, 90, .14, .12, 'square'); } catch (_) { }
      const sp = mesh(G.sph, matC(0xf8f8f2, { roughness: .4 }), (P.x - hit.x) / hit.g.scale.x * .5, (P.y - hit.g.position.y) / hit.g.scale.x + .3, 0, 1.1 / hit.g.scale.x, .25 / hit.g.scale.x, 1.1 / hit.g.scale.x); sp.castShadow = false; hit.g.add(sp); }
    if (hit || P.y < (land ? CLIFF : .3)) { if (!hit) puff(P.x, land ? CLIFF + .2 : .5, P.z, 6, { sp0: .5, sp1: 2.5, up0: 2, up1: 5, r: .95, g: .97, b: 1, a: .8, grav: 10, l0: .3, l1: .7, s0: .4, s1: .2 }); scene.remove(p.m); g.poops.splice(i, 1); } }
  gullCam(g);
}
function gullCam(g) {
  const cp = Math.cos(g.pitch), dx = Math.sin(g.yaw) * cp, dy = Math.sin(g.pitch), dz = Math.cos(g.yaw) * cp, hx = Math.sin(g.yaw), hz = Math.cos(g.yaw);
  /* the chase camera sits behind and a little above, and eases after the bird so turns and dives read clearly */
  const want = [g.x - hx * 9 - dx * 2, Math.max(g.y + 3.2 - dy * 4, (g.z - hz * 9 < edgeZ(g.x - hx * 9) + 2 ? CLIFF : 0) + 1.5), g.z - hz * 9 - dz * 2];
  if (!g.cam) g.cam = want.slice(); else for (let i = 0; i < 3; i++) g.cam[i] += (want[i] - g.cam[i]) * .18;
  GAME.dbgCam = { p: g.cam.slice(), t: [g.x + dx * 7, g.y + dy * 7 + .8, g.z + dz * 7] };
  const b = g.bird; b.position.set(g.x, g.y, g.z); b.rotation.set(0, 0, 0); b.lookAt(g.x + dx, g.y + dy, g.z + dz); b.rotateZ(g.roll * 1.1);
  if (g.pitch < -.45) gullPose(b.userData, .5, -1.05); /* wings folded back for the dive */ else gullFlap(b.userData, g.ph, g.pitch < -.2 ? .12 : .55);
}
addEventListener('keydown', e => { const g = CHEAT.gull; if (!g) return; if (e.code === 'KeyL') { gullStop(); e.stopImmediatePropagation(); e.preventDefault(); return; }
  if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'Space', 'ShiftLeft', 'ShiftRight', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) { g.keys[{ ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' }[e.code] || e.code] = true; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
addEventListener('keyup', e => { const g = CHEAT.gull; if (!g) return; g.keys[{ ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' }[e.code] || e.code] = false; }, true);
addEventListener('pointermove', e => { const g = CHEAT.gull; if (!g) return; const dz = v => Math.abs(v) < .12 ? 0 : (v - Math.sign(v) * .12) / .88; g.mx = dz(clamp((e.clientX / innerWidth - .5) * 2.2, -1, 1)); g.my = dz(clamp((e.clientY / innerHeight - .5) * 2.2, -1, 1)); }, true);
addEventListener('pointerdown', e => { const g = CHEAT.gull; if (!g || e.target !== cv) return; e.stopImmediatePropagation(); e.preventDefault(); gullPoop(); }, true);
function cheatTick(dt, t) {
  if (!CHEAT || !v4On()) return; gullTick(dt, t);
  if (GAME.state !== 'wave') return;
  cheatBoats(dt, t); cheatSheep(dt, t); if (CHEAT.fw.length) cheatFireworks(dt);
  if (cheatOn('discosea') && typeof SEA !== 'undefined') { SEA.m.material.color.setHSL((t * .12) % 1, .75, .6); if (WM.far) WM.far.material.color.setHSL((t * .12 + .08) % 1, .7, .35); }
  if (cheatOn('midnight') && DAY.hold !== 0) DAY.hold = 0;
}
setTimeout(() => { try { cheatApply(); } catch (e) { } }, 0);
Object.assign(window.REFORT, { CHEAT, CHEATS, cheatEnter, gullStart, gullStop, cheatOpen });
