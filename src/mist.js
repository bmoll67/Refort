/* ================= V5 "Friends in the mist" (dev only): sea stacks =================
   The first step towards multiplayer. Each friend who joins will bring a sea stack: a pillar of chalk that rises out of the water
   well in front of the fort, tinted in their colour, with gun pits of their own on top. This prototype is single player: you build
   on the stacks yourself, so the look, the long view and the forward line can be judged before any networking exists. */
var MIST = { n: 0, root: new THREE.Group(), st: [], view: false, fog: false, el: null };
/* test mode: typing "testmode" (or opening the page with #testmode) switches on the multiplayer parts alone, with a small panel for them. Nothing else from dev mode comes with it. */
function testOn() { try { return localStorage.getItem('refort.test') === '1'; } catch (e) { return false; } }
var mistReady = false; /* set once this file and net.js have loaded: the game can tick once before then */
function mpOn() { try { return localStorage.getItem('refort.mp') === '1'; } catch (e) { return false; } } /* set when a player opens Play with friends: the multiplayer parts switch on for them, without the test panel */
function v5On() { return mistReady && (devSave() || testOn() || mpOn()); }
const TESTM = { btn: null, el: null, open: false };
function mistRe() { if (typeof devPanel === 'function') devPanel(); if (TESTM.open) testPanel(); }
function testSet(on) {
  if (!on && !devSave()) { MATE.seat = -1; lsSet('refort.v5seat', '-1'); MIST.view = false; try { if (RUN) mistTick(.016, 0); } catch (e) { } } /* one last tick as the host hands the camera back */
  try { if (on) localStorage.setItem('refort.test', '1'); else localStorage.removeItem('refort.test'); } catch (e) { }
  if (on) { try { const q = lsGet('refort.v5in'); if (q) for (let i = 0; i < 3; i++) MIST.in[i] = q[i] === '1'; } catch (e) { } if (RUN) { mistPlace(); if (GAME.state === 'shop') { mistRise(); renderShop(); } } TESTM.open = true; }
  else { TESTM.open = false; if (!devSave()) { if (typeof netClose === 'function') netClose(); if (typeof mateClose === 'function') mateClose(); MATE.seat = -1; MATE.cam = false; MIST.view = false; mistPlace(); if (MIST.el) MIST.el.style.display = 'none'; if (MATE.hud) MATE.hud.style.display = 'none'; if (RUN && GAME.state === 'shop') renderShop(); } }
  MIST.key = ''; testUI(); try { bannerText(on ? 'Test mode on' : 'Test mode off', on ? 'The multiplayer test panel is at the top of the screen' : 'Back to the normal game'); } catch (e) { }
}
function testUI() {
  const on = testOn();
  if (!TESTM.btn) { if (!on) return; const b = TESTM.btn = document.createElement('button'); b.id = 'testB'; b.textContent = '🧪 Multiplayer test'; b.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:90;padding:6px 12px;border-radius:12px;border:2px solid #ffd76a;background:rgba(14,24,38,.9);color:#fff;font:700 13px system-ui;cursor:pointer'; b.addEventListener('pointerdown', v => v.stopPropagation()); b.addEventListener('click', v => { v.stopPropagation(); TESTM.open = !TESTM.open; testUI(); }); document.body.appendChild(b);
    const e = TESTM.el = document.createElement('div'); e.id = 'testP'; e.style.cssText = 'position:fixed;left:50%;top:44px;transform:translateX(-50%);z-index:90;width:min(620px,94vw);max-height:calc(100vh - 60px);overflow:auto;box-sizing:border-box;padding:12px 16px;border-radius:14px;border:2px solid #ffd76a;background:rgba(14,24,38,.96);color:#fff;font:500 14px system-ui;text-align:left'; for (const k of ['pointerdown', 'pointerup', 'click', 'wheel', 'mousedown', 'touchstart']) e.addEventListener(k, v => v.stopPropagation()); document.body.appendChild(e); }
  TESTM.btn.style.display = on ? 'block' : 'none'; TESTM.el.style.display = on && TESTM.open ? 'block' : 'none'; if (on && TESTM.open) testPanel();
}
function testPanel() {
  const e = TESTM.el; if (!e) return;
  const sel = (id, opts, cur) => `<select data-dv="${id}" style="background:#1d232a;color:#eee;border:1px solid #3a434d;border-radius:6px;padding:4px 6px;font:inherit;max-width:100%">${opts.map(([v, n]) => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
  const row = (n, c) => `<div style="padding:7px 0;border-bottom:1px solid rgba(255,255,255,.08)"><div style="margin-bottom:3px"><b>${n}</b></div><div>${c}</div></div>`;
  e.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b style="font-size:17px">Multiplayer test mode</b><span><button class="btn2" data-test="hide" style="margin:2px">Hide</button><button class="btn2" data-test="off" style="margin:2px">Leave test mode</button></span></div><div class="note" style="margin:4px 0 2px">Only the multiplayer parts are switched on here. ' + (RUN ? '' : 'Start a run to see the stacks. ') + 'Type testmode again to leave.</div>' + mistDev(sel, null, row, true);
  e.querySelectorAll('.btn2').forEach(b => { b.style.fontSize = '13px'; b.style.padding = '6px 10px'; b.style.height = 'auto'; b.style.minHeight = '0'; b.style.lineHeight = '1.25'; });
  e.querySelector('[data-test="hide"]').onclick = () => { TESTM.open = false; testUI(); };
  e.querySelector('[data-test="off"]').onclick = () => testSet(false);
  mistDevWire(e);
}
{ let buf = ''; const W = 'testmode';
  addEventListener('keydown', e => { const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return; if (!e.key || e.key.length !== 1) return; buf = (buf + e.key.toLowerCase()).slice(-W.length); if (buf !== W) return; buf = ''; testSet(!testOn()); });
  try { if (/testmode/i.test(location.hash + location.search) && !testOn()) localStorage.setItem('refort.test', '1'); } catch (e) { }
  setTimeout(testUI, 0); }
const MIST_POS = [[-95, 330], [95, 330], [0, 405]], MIST_COL = [0x3a8dde, 0x3ab86a, 0xa064d8], MIST_NAME = ['Player 2 · blue', 'Player 3 · green', 'Player 4 · purple'];
const MIST_TOP = 15, MIST_PITS = [[0, 6.4], [-5.55, -3.2], [5.55, -3.2]], MIST_GUN = [0, 0], MIST_GUN_Y = 15 + 6.5, MIST_HP = 400, MIST_SPAWN = 1050; /* boats come over the horizon, as they do when you sail */
/* who is here: a stack exists only for a friend who has joined. It rises out of the sea when they arrive and sinks back when they go */
MIST.in = [false, false, false];
Object.defineProperty(MIST, 'n', { get() { return MIST.in.filter(Boolean).length; }, set(v) { for (let i = 0; i < 3; i++) MIST.in[i] = i < v; } });
try { if (v5On()) { const q = lsGet('refort.v5in'); if (q) for (let i = 0; i < 3; i++) MIST.in[i] = q[i] === '1'; else MIST.n = clamp(+(lsGet('refort.v5stacks') || 0) | 0, 0, 3); } } catch (e) { }
const mSt = i => MIST.st.find(S => S.i === i && !S.gone);
const mistStale = () => { for (let i = 0; i < 3; i++) if (!!MIST.in[i] !== !!mSt(i)) return true; return false; };
function mistJoin(i, on) {
  on = !!on; if (MIST.in[i] === on) return; MIST.in[i] = on; try { lsSet('refort.v5in', MIST.in.map(x => x ? '1' : '0').join('')); } catch (e) { }
  const who = MIST_NAME[i].split(' · ')[0]; MIST.key = ''; if (!RUN) return;
  if (on) { mistPlace(); if (GAME.state !== 'menu') { bannerText(who + ' has joined', 'Their sea stack is rising out of the Channel'); try { AU.boom(.7); } catch (_) { } } }
  else { const S = mSt(i); if (S) { S.gone = true; if (GAME.state !== 'menu') bannerText(who + ' has left', 'Their sea stack sinks back under the waves'); } if (MATE.el && MATE.i === i) MATE.el.style.display = 'none'; }
}
scene.add(MIST.root);
function mistOn() { return v5On() && MIST.n > 0 && !!RUN; }
function mistDefs() { const g = RUN.gunLv; if (!g.mist) g.mist = []; if (!g.mistO) g.mistO = []; if (!g.mistC) g.mistC = [];
  if (!g.mistG) g.mistG = [0, 0, 0];
  for (let i = 0; i < 3; i++) { if (!g.mist[i]) g.mist[i] = []; while (g.mist[i].length < 6) g.mist[i].push(null); if (g.mistO[i] == null) g.mistO[i] = mL(i, 'found') ? 1 : 0; if (g.mistC[i] == null) g.mistC[i] = 250 + 100 * mL(i, 'start'); } return g.mist; }
/* where a gun pit sits on its stack: three on the top, then one on each outcropping, which are ledges lower down the side */
const MIST_OUT_Y = [9.5, 7.6, 10.6];
function mistOutAt(i, k) { const a = 2.2 + i * 1.7 + 2.3 + k * 1.25; return [Math.cos(a) * 12.6, Math.sin(a) * 12.6, MIST_OUT_Y[k]]; }
function mistPit(i, n) { return n < 3 ? [MIST_PITS[n][0], MIST_PITS[n][1], MIST_TOP] : mistOutAt(i, n - 3); }
function mistOuts(i) { return RUN && RUN.gunLv.mistO ? RUN.gunLv.mistO[i] || 0 : 0; }
/* ---- the stack itself: a chalk pillar with a grass cap, a band and a pennant in the player's colour ---- */
/* one chalk mass, built the way the mainland cliff face is: rows of vertices from under the water to the top, pushed in and out into
   gullies, coloured white with grey flint seams, weed at the waterline and turf at the lip. The player's colour is a broad seam of
   the rock itself, painted into those same vertex colours, so it follows every gully and never stands proud of the face. */
function mistRock(R0, top, seed, col, capR) {
  const NA = 44, NY = 24, y0 = -9, pos = [], cl = [], uv = [], idx = [], c = new THREE.Color(), weed = new THREE.Color(0x5d6a4c), turf = new THREE.Color(0x7f9a5a), pc = col ? new THREE.Color(col) : null;
  const plan = a => 1 + Math.sin(a * 2 + seed) * .1 + Math.sin(a * 3 + seed * 2.3) * .07 + Math.sin(a * 5 + seed * .7) * .04; /* the outline seen from above: not a circle */
  for (let k = 0; k <= NY; k++) for (let q = 0; q <= NA; q++) {
    const a = q / NA * TAU, t = k / NY, y = lerp(y0, top, t), aw = a * R0;
    const gul = Math.sin(aw * .7 + Math.sin(aw * .23 + seed) * 3) * .55 + Math.sin(aw * 2.1 + y * .3) * .25;
    const flare = Math.pow(1 - t, 2.2) * R0 * .42 + (t > .86 ? (t - .86) * R0 * .25 : 0); /* a wide foot under the water, and a slight overhang under the lip */
    let r = R0 * plan(a) + flare + (k < NY ? gul * (.5 + (1 - t) * .9) + (q % NA ? Math.sin(q * 12.9898 + k * 78.233 + seed) * .28 : 0) : 0);
    if (k === NY) r = (capR || R0 * .97) * plan(a) + R0 * .035;
    pos.push(Math.cos(a) * r, y, Math.sin(a) * r); uv.push(aw / 12, y / 12);
    const band = Math.sin(y * 1.9 + Math.sin(aw * .05 + seed) * 1.5);
    c.setRGB(.95, .94, .9); if (band > .9) c.setRGB(.55, .55, .53); else if (band > .75) c.setRGB(.82, .81, .77);
    c.multiplyScalar(.95 + Math.sin(q * 3.7 + k * 5.1 + seed) * .04);
    if (pc) { const yb = top - 4.6 + Math.sin(aw * .16 + seed) * .7 + gul * .25, d = Math.abs(y - yb); if (d < 2.5) c.lerp(pc, d < 1.7 ? .85 : .85 * (2.5 - d) / .8); } /* the seam of colour */
    if (y < 1.4) c.lerp(weed, clamp((1.4 - y) / 2.5, 0, .8));
    if (k >= NY - 1) c.lerp(turf, k === NY ? .9 : .35);
    cl.push(c.r, c.g, c.b);
  }
  for (let k = 0; k < NY; k++) for (let q = 0; q < NA; q++) { const A = k * (NA + 1) + q, B = A + 1, D = A + NA + 1, E = D + 1; idx.push(A, D, B, B, D, E); }
  /* the turf on top: the lip ring joined to the middle, very slightly domed */
  const ring = NY * (NA + 1), mid = pos.length / 3; pos.push(0, top + .12, 0); uv.push(0, 0); cl.push(turf.r * .98, turf.g * 1.02, turf.b * .95);
  for (let q = 0; q < NA; q++) idx.push(ring + q, mid, ring + q + 1);
  let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  const m = new THREE.Mesh(g, MIST.mat || (MIST.mat = std({ map: TX.chalk, vertexColors: true, roughness: .97, flatShading: true }))); m.castShadow = m.receiveShadow = true; return m;
}
function mistModel(i, nOut) {
  const g = new THREE.Group(), col = new THREE.Color(MIST_COL[i]);
  g.add(mistRock(10.6, MIST_TOP, 1.3 + i * 2.1, MIST_COL[i]));
  /* a needle and a stump beside it, and fallen chalk in the shallows, as off any chalk headland */
  { const a = 2.2 + i * 1.7, n = mistRock(3.4, MIST_TOP * .62, 5 + i, MIST_COL[i], 2.2); n.position.set(Math.cos(a) * 17.5, 0, Math.sin(a) * 17.5 - 2); g.add(n);
    const s2 = mistRock(2.6, 3.4, 9 + i, null, 2.1); s2.position.set(Math.cos(a + 1.1) * 19, 0, Math.sin(a + 1.1) * 19 - 2); g.add(s2); }
  if (!MIST.bGeo) { MIST.bGeo = new THREE.IcosahedronGeometry(1, 0); const n = MIST.bGeo.attributes.position.count, cc = []; for (let k = 0; k < n; k++) { const v = .8 + ((k * 7) % 5) * .035; cc.push(v, v * .99, v * .95); } MIST.bGeo.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); }
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + i * .8, r = rr(14.5, 21), sc = rr(.8, 2.4), b = new THREE.Mesh(MIST.bGeo, MIST.mat); b.position.set(Math.cos(a) * r, rr(-.5, .5), Math.sin(a) * r); b.scale.set(sc * 1.3, sc * .8, sc * 1.1); b.rotation.set(rr(0, 3), rr(0, 3), rr(0, 3)); b.castShadow = true; g.add(b); }
  mesh(G.cyl, matC(0xe8e2d4), 0, MIST_TOP + 4, -5.4, .18, 8, .18, 0, 0, 0, g);
  const fg = new THREE.PlaneGeometry(4.4, 2.6, 8, 3); fg.translate(2.2, 0, 0); const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: col, roughness: .8, side: THREE.DoubleSide, emissive: col, emissiveIntensity: .15 })); flag.position.set(0, MIST_TOP + 6.6, -5.4); flag.scale.setScalar(.8); flag.userData.base = Float32Array.from(fg.attributes.position.array); g.add(flag);
  /* the main gun's pinnacle: a spire of the same chalk in the middle of the top, higher than every pit, so the gun can turn all the
     way round and fire down over the edge without anything of its own stack in the way */
  { const pn = mistRock(3.1, MIST_GUN_Y, 21 + i * 1.7, null, 2.75); g.add(pn);
    mesh(G.cyl, matC(0x6f7278, { roughness: .85 }), 0, MIST_GUN_Y + .2, 0, 4.6, .3, 4.6, 0, 0, 0, g).receiveShadow = true;
    for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; mesh(G.box, matC(0xb9a57a, { roughness: .95 }), Math.cos(a) * 2.35, MIST_GUN_Y + .5, Math.sin(a) * 2.35, 1.2, .42, .6, 0, -a + Math.PI / 2, 0, g); } }
  /* outcroppings: ledges of the same chalk, lower down the side, each with a gun pit of its own */
  for (let k = 0; k < (nOut || 0); k++) { const [ox, oz, oy] = mistOutAt(i, k), o = mistRock(5.2, oy, 14 + i * 3 + k * 1.9, null, 4.7); o.position.set(ox, 0, oz); g.add(o); }
  for (let n = 0; n < 3 + (nOut || 0); n++) { const [px, pz, py] = mistPit(i, n); mesh(G.cyl, matC(0x8d8b84, { roughness: .9 }), px, py + .28, pz, 6.4, .3, 6.4, 0, 0, 0, g).receiveShadow = true; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; mesh(G.box, matC(0xb9a57a, { roughness: .95 }), px + Math.cos(a) * 2.95, py + .62, pz + Math.sin(a) * 2.95, 1.5, .5, .7, 0, -a + Math.PI / 2, 0, g); } }
  /* a health bar that floats above it */
  const bg = new THREE.Sprite(new THREE.SpriteMaterial({ color: 0x101828, depthTest: false, fog: false })), fgS = new THREE.Sprite(new THREE.SpriteMaterial({ color: MIST_COL[i], depthTest: false, fog: false }));
  bg.scale.set(15, 1.3, 1); bg.position.y = MIST_TOP + 21; bg.renderOrder = 7; fgS.position.set(0, MIST_TOP + 21, 0); fgS.scale.set(14.4, .8, 1); fgS.renderOrder = 8; g.add(bg, fgS);
  return { g, flag, bar: fgS, barBg: bg };
}
/* build (or rebuild) the stacks and the turrets on them from the run's saved pits */
function mistPlace() {
  const oldY = {}; for (const S of MIST.st) if (!S.gone) oldY[S.i] = S.y;
  for (const S of MIST.st) { MIST.root.remove(S.g); if (S.gun) MIST.root.remove(S.gun.m.g); for (const t of S.tur) if (t && t.m) MIST.root.remove(t.m.g); } MIST.st = [];
  if (!mistOn()) return; const D = mistDefs();
  for (let i = 0; i < 3; i++) { if (!MIST.in[i]) continue; const nO = mistOuts(i), M = mistModel(i, nO), S = { i, x: MIST_POS[i][0], z: MIST_POS[i][1], g: M.g, flag: M.flag, bar: M.bar, barBg: M.barBg, y: oldY[i] != null ? oldY[i] : -26, hp: MIST_HP, max: MIST_HP, down: false, tur: [] };
    S.g.position.set(S.x, S.y, S.z); MIST.root.add(S.g);
    D[i].forEach((d, pi) => { if (pi >= 3 + nO) return; if (!d || !TT[d.type]) { S.tur.push(null); return; } const t = { type: d.type, lvl: d.lvl, aim: d.aim, def: d, mist: S, off: mistPit(i, pi) }; t.m = makeTurret(d.type, d.lvl); t.m.g.userData.turret = true; t.m.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); MIST.root.add(t.m.g); S.tur.push(t); });
    { const gm = makeMainWeapon(mateW(i), 0, !!mL(i, 'gtwin')); gm.g.scale.setScalar(.95); gm.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); MIST.root.add(gm.g); S.gun = { m: gm, cd: 0, mi: 0 }; }
    S.hp = S.max = mistMax(S); MIST.st.push(S); }
  mistSync();
}
function mistSync() { for (const S of MIST.st) { S.g.position.y = S.y; if (S.gun) S.gun.m.g.position.set(S.x + MIST_GUN[0], S.y + MIST_GUN_Y + .36, S.z + MIST_GUN[1]); for (const t of S.tur) if (t && t.m) t.m.g.position.set(S.x + t.off[0], S.y + t.off[2] + .45, S.z + t.off[1]); } }
/* the turrets the main turret loop should run: only those on a stack that is up */
function mistTurrets() { if (!mistOn()) return []; const out = []; for (const S of MIST.st) if (!S.down && !S.gone && S.y > -1) for (const t of S.tur) if (t) { t.aim = t.def.aim; out.push(t); } return out; }
function mistWave() { mistShellsClear(); if (!mistOn()) return; if (mistStale()) mistPlace(); let up = 0; for (const S of MIST.st) { if (S.down) { S.y = Math.min(S.y, -26); up++; } S.down = false; S.downT = 0; S.hp = S.max = mistMax(S); } if (up) bannerText('Friends in the mist', `${up} fallen sea stack${up > 1 ? 's rise' : ' rises'} again`); }
/* boats: they come from further out, hurry across the open water, steer round the stacks and wear them down as they pass */
function mistSpawnZ() { return mistOn() ? rr(MIST_SPAWN, MIST_SPAWN + 30) : 0; }
function mistBoat(b, dt) {
  if (!mistOn() || b.state !== 'go') return 1; let k = b.z > 640 ? 5 : b.z > 300 ? 2 : b.z > 140 ? 1.5 : 1, slow = 0; /* a fast run in from the horizon, easing off as they come into the stacks' reach */
  for (const S of MIST.st) { if (S.down || S.gone) continue; const dx = b.x - S.x, dz = b.z - S.z, d = Math.hypot(dx, dz), RD = 21 + b.r * .5;
    if (d < RD + 14 && dz > -6) { const side = dx === 0 ? (S.i % 2 ? 1 : -1) : Math.sign(dx); b.vx += side * dt * 20 * clamp((RD + 14 - d) / 14, 0, 1); /* steered round through its heading, so the bow turns with it and it never slides sideways */ if (b.lane != null && Math.abs(b.lane - S.x) < RD) b.lane = S.x + side * (RD + 2); }
    if (d < RD + 30) slow = Math.max(slow, .08 * mL(S.i, 'brk')); /* Breakwater */
    if (d < RD + 16) { S.hp -= (b.T.dmg || 5) * .12 * dt * (b.T.boss ? 1.5 : 1); if (R() < dt * 2) FX.add(S.x + dx / d * 12, 3 + R() * 6, S.z + dz / d * 12, rr(-1, 1), rr(1, 3), rr(-1, 1), .8, .6, 1.8, .9, .9, .86, .7, .3, 0); } }
  if (b.T.boss || (b.type === 'dinghy' && typeof vladSmall === 'function' && vladSmall())) mistBossGun(b, dt); /* from wave 40 the dinghies fire on the stacks too */
  return k * (1 - slow);
}
function mistTick(dt, t) {
  if (!v5On()) return; if (typeof netTick === 'function') netTick(dt); mistUI();
  const on = mistOn() && GAME.state !== 'menu';
  /* the long view: with stacks out at sea the fog is pushed right back, as it is when you sail */
  const far = on && !(typeof JF !== 'undefined' && JF.on) && !(typeof WX !== 'undefined' && WX && WX.fogK > 0) && !(typeof UW !== 'undefined' && UW && UW.on);
  if (far) { scene.fog.near = 320; scene.fog.far = 1300; if (!MIST.fog && typeof jgFarSea === 'function') jgFarSea(true); MIST.fog = true; if (camera.far < 1700) { camera.far = 1700; camera.updateProjectionMatrix(); } } else if (MIST.fog) { MIST.fog = false; if (typeof jgFarSea === 'function' && !(typeof JF !== 'undefined' && JF.on)) jgFarSea(false); if (!(typeof JF !== 'undefined' && JF.on)) { scene.fog.near = 170; scene.fog.far = 440; } }
  /* sitting in as a helper: you stand behind their main gun and turning your aim turns the whole view */
  const seatS = on && mateSeated() && !MIST.view && !(typeof JF !== 'undefined' && JF.on) && (GAME.state === 'wave' || GAME.state === 'cleared') ? mSt(MATE.seat) : null, wantV = !!seatS || (MIST.view && on && !(typeof JF !== 'undefined' && JF.on));
  MATE.cam = !!seatS && !seatS.down; mateHud();
  if (MATE.cam) { /* the landing ring is faint close in, where it would hide the target, and grows solid and fat with distance so it can still be found far out; it is drawn over the waves */
    const rd = Math.hypot(camera.position.x - reticle.position.x, camera.position.y - reticle.position.y, camera.position.z - reticle.position.z), far = clamp((rd - 60) / 200, 0, 1);
    if (MATE.ret0 == null) MATE.ret0 = reticle.material.opacity; reticle.material.opacity = .2 + .7 * far; reticle.material.depthTest = false; reticle.renderOrder = reticleDot.renderOrder = 8;
    reticleDot.scale.setScalar(Math.max(1, rd / 30)); MATE.retFat = true;
    /* seen from the stack the ring is nearly edge-on far out, so a slim marker post stands on the landing point */
    if (!MATE.pole) { MATE.pole = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, 1, 6), new THREE.MeshBasicMaterial({ color: 0xff5a3c, transparent: true, opacity: .6, depthTest: false, depthWrite: false, fog: false })); MATE.pole.renderOrder = 8; scene.add(MATE.pole); }
    const ph = rd / 26; MATE.pole.visible = reticle.visible && rd > 70; MATE.pole.scale.set(rd / 320, ph, rd / 320); MATE.pole.position.set(reticle.position.x, reticle.position.y + ph / 2, reticle.position.z); MATE.pole.material.opacity = .25 + .45 * far; }
  else if (MATE.ret0 != null || MATE.retFat) { if (MATE.pole) MATE.pole.visible = false; if (MATE.ret0 != null) reticle.material.opacity = MATE.ret0; MATE.ret0 = null; MATE.retFat = false; reticle.material.depthTest = true; reticleDot.scale.setScalar(1); } /* the landing ring is faint from the helper's seat */
  /* a wide lens from the gunner's seat: 110 degrees across the screen */
  if (MATE.cam) { const vf = clamp(2 * Math.atan(Math.tan(55 * Math.PI / 180) / Math.max(.5, camera.aspect)) * 180 / Math.PI, 50, 100); if (Math.abs(camera.fov - vf) > .05) { camera.fov = vf; camera.updateProjectionMatrix(); } MATE.fovOn = true; }
  else if (MATE.fovOn) { MATE.fovOn = false; if (!(typeof JF !== 'undefined' && JF.on) && !(typeof FPV !== 'undefined' && FPV.on)) { layoutCamera(); camera.updateProjectionMatrix(); } }
  if (MATE.cam) mateCam(seatS); else if (wantV) GAME.dbgCam = { p: [0, 150, 95], t: [0, 0, 330] }; else if (MIST.viewWas) GAME.dbgCam = null; MIST.viewWas = wantV;
  if (!on) { if (MIST.st.length && !mistOn()) mistPlace(); return; }
  if (mistStale()) mistPlace();
  for (const S of MIST.st) {
    if (!S.down && !S.gone && S.hp <= 0) { S.down = true; bannerText(MIST_NAME[S.i].split(' · ')[0] + '\'s stack has fallen', 'It will rise again next wave'); explodeFX(S.x, 6, S.z, 3); try { AU.boom(1.2); } catch (_) { } CAM.shake = Math.max(CAM.shake, .8); }
    if (S.down && mL(S.i, 'wind') && GAME.state === 'wave' && (S.downT = (S.downT || 0) + dt) > 30) { S.down = false; S.downT = 0; S.hp = S.max * .5; bannerText(MIST_NAME[S.i].split(' · ')[0] + '\'s stack rises again', 'Second wind'); }
    if (!S.down && S.hp < S.max && GAME.state === 'wave') S.hp = Math.min(S.max, S.hp + S.max * .005 * mL(S.i, 'mend') * dt); /* Masons */
    const ty = S.down || S.gone ? -30 : 0; if (Math.abs(S.y - ty) > .01) { const up = ty > S.y; S.y += clamp(ty - S.y, -dt * 5, dt * 7); if (R() < dt * 30) waterSplash(S.x + rr(-14, 14), S.z + rr(-14, 14), rr(.5, 1.1)); if (up && Math.abs(S.y - ty) < .05) S.y = ty; }
    const f = clamp(S.hp / S.max, 0, 1); S.bar.scale.x = 14.4 * f; S.bar.visible = S.barBg.visible = !S.down && !S.gone && S.y > -2 && !(MATE.cam && MATE.seat === S.i); /* your own stack's health is shown on screen instead, out of the line of fire */
    if (MATE.cam && MATE.seat === S.i && MATE.hpI) MATE.hpI.style.width = (f * 100).toFixed(1) + '%';
    const p = S.flag.geometry.attributes.position, b = S.flag.userData.base; for (let k = 0; k < p.count; k++) { const x = b[k * 3]; p.setZ(k, Math.sin(x * 2 - t * 5 + S.i) * .28 * (x / 4.4)); } p.needsUpdate = true;
  }
  mateGunTick(dt); mistShots(); mistShells(dt);
  for (let k = MIST.st.length - 1; k >= 0; k--) { const S = MIST.st[k]; if (S.gone && S.y <= -29.5) { MIST.root.remove(S.g); if (S.gun) MIST.root.remove(S.gun.m.g); for (const t of S.tur) if (t && t.m) MIST.root.remove(t.m.g); MIST.st.splice(k, 1); } }
  mistSync();
}
/* ================= the helpers' own side: a save of their own, a skill tree, a purse and a Quartermaster =================
   Each friend keeps a small profile that is theirs, not the host's: the points they have earned helping and what they spent them
   on. In multiplayer it will live on the friend's device and travel with them to any host. In this prototype all three sit in this
   browser. Coins and outcroppings are for one run, like the fort's own; the skill tree is for keeps. */
var MATE = { p: [], el: null, i: 0, tab: 'qm', seat: -1 }; /* seat: who is sitting at this screen. -1 is the host; 0 to 2 is that helper (a dev switch until friends can really join) */
try { MATE.seat = clamp(+(lsGet('refort.v5seat') || -1) | 0, -1, 2); } catch (e) { }
const mateMine = i => MATE.seat === i; /* only the helper themselves may spend their points or their purse; the host may look */
const MATE_T = [
  ['Main gun', '💥', [['gdmg', 'Heavier shell', 5, 1, '+15% main gun damage per level'], ['arm', 'Royal armoury', 3, 2, 'Unlocks the Railgun, then the Water cannon, then the Trebuchet for your main gun'], ['grel', 'Quick hands', 5, 1, 'The main gun reloads 8% faster per level'], ['gbl', 'Wide burst', 3, 1, '+10% blast size per level'], ['grng', 'Long barrel', 3, 1, '+12% main gun range per level'], ['gtwin', 'Twin barrels', 1, 3, 'A second barrel: every shot fires two shells']]],
  ['Guns', '🎯', [['dmg', 'Sharper shot', 5, 1, '+8% damage from this stack\'s turrets per level'], ['rate', 'Drilled crews', 5, 1, '+6% rate of fire per level'], ['rng', 'Long glass', 5, 1, '+6% range per level'], ['boss', 'Marked hulls', 2, 2, '+25% damage to boss ships per level'], ['vet', 'Veteran crews', 1, 3, 'New turrets on this stack are built at level II']]],
  ['Rock', '🪨', [['hp', 'Hard chalk', 5, 1, '+120 stack health per level'], ['mend', 'Masons', 3, 1, 'The stack mends 0.5% of its health a second per level'], ['brk', 'Breakwater', 3, 2, 'Boats passing the stack are slowed by 8% per level'], ['wind', 'Second wind', 1, 3, 'A fallen stack rises again after 30 seconds, at half health']]],
  ['Ledges', '⛰️', [['out2', 'Surveyor', 1, 2, 'Unlocks a second outcropping in your Quartermaster'], ['out3', 'Quarrymen', 1, 3, 'Unlocks a third outcropping'], ['cheap', 'Chalk cutters', 3, 1, 'Outcroppings cost 15% less per level'], ['found', 'Founding ledge', 1, 3, 'Start every run with the first outcropping already built']]],
  ['Purse', '💰', [['share', 'Prize money', 5, 1, '+6% of every bounty into your purse per level'], ['start', 'Deep pockets', 3, 1, 'Start each run with 100 more coins per level']]]
];
const MATE_OUT_COST = [250, 450, 700];
function mP(i) { if (!MATE.p[i]) { let o = null; try { o = JSON.parse(lsGet('refort.v5mate' + i) || 'null'); } catch (e) { } MATE.p[i] = o && typeof o === 'object' ? o : {}; const P = MATE.p[i]; P.pts = P.pts | 0; P.got = P.got | 0; if (!P.own) P.own = {}; } return MATE.p[i]; }
function mSave(i) { if (typeof netRemote === 'function' && netRemote(i)) return; /* a friend's save is theirs: the host never keeps it */ try { lsSet(typeof netGuest === 'function' && netGuest() && i === NET.seat ? 'refort.v5me' : 'refort.v5mate' + i, JSON.stringify(mP(i))); } catch (e) { } if (typeof netGuest === 'function' && netGuest() && i === NET.seat) netProfSend(); }
function mL(i, id) { return v5On() ? mP(i).own[id] | 0 : 0; }
function mistMax(S) { return MIST_HP + S.tur.filter(Boolean).length * 150 + 120 * mL(S.i, 'hp'); }
/* what the tree does to that stack's own turrets (the main turret loop asks) */
function mateDmg(t) { const i = t.mist.i; return (1 + .08 * mL(i, 'dmg')) * (t.tg && t.tg.T && t.tg.T.boss ? 1 + .25 * mL(i, 'boss') : 1); }
function mateRate(t) { return 1 + .06 * mL(t.mist.i, 'rate'); }
function mateRng(t) { return 1 + .06 * mL(t.mist.i, 'rng'); }
/* a share of every bounty goes into the purse of each helper whose stack is standing; the host's own takings are untouched */
/* ---- the stacks are solid: nothing fired passes through one. A shot that meets somebody else's chalk bursts on it and hurts that
   stack. A player's own shots are let through their own stack, so the gun on the pinnacle can still fire down over its own edge. ---- */
function mistParts(S) { /* [x, z, radius, top] of each mass of rock, in world space */
  if (S.pv && S.pvy === S.y && S.pvo === mistOuts(S.i)) return S.pv; const a = 2.2 + S.i * 1.7, o = [[S.x, S.z, 11.6, S.y + MIST_TOP], [S.x, S.z, 3.4, S.y + MIST_GUN_Y], [S.x + Math.cos(a) * 17.5, S.z + Math.sin(a) * 17.5 - 2, 3.7, S.y + MIST_TOP * .62]];
  for (let k = 0; k < mistOuts(S.i); k++) { const [ox, oz, oy] = mistOutAt(S.i, k); o.push([S.x + ox, S.z + oz, 5.5, S.y + oy]); } S.pv = o; S.pvy = S.y; S.pvo = mistOuts(S.i); return o;
}
function mistAt(x, y, z, skip) { for (const S of MIST.st) { if (S.i === skip || S.down || S.gone || S.y < -6) continue; if (Math.abs(x - S.x) > 24 || Math.abs(z - S.z) > 24) continue; for (const q of mistParts(S)) if (y < q[3] && (x - q[0]) * (x - q[0]) + (z - q[1]) * (z - q[1]) < q[2] * q[2]) return S; } return null; }
function mistSeg(x0, y0, z0, x1, y1, z1, skip) { /* the first point along a line that is inside a stack */
  if (!MIST.st.length) return null; let near = false; for (const S of MIST.st) { if (S.i === skip || S.down || S.gone) continue; const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1, u = clamp(((S.x - x0) * dx + (S.z - z0) * dz) / l2, 0, 1); if (Math.hypot(x0 + dx * u - S.x, z0 + dz * u - S.z) < 24) { near = true; break; } } if (!near) return null;
  const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(1, Math.ceil(L / 1.5)); for (let k = 1; k <= n; k++) { const u = k / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u, z = z0 + (z1 - z0) * u, S = mistAt(x, y, z, skip); if (S) return { S, x, y, z }; } return null;
}
function mistOwner(x, z) { for (const S of MIST.st) if (Math.hypot(x - S.x, z - S.z) < 22) return S.i; return -1; } /* whose stack a shot was fired from */
function mistHurt(S, dmg, h, size) {
  S.hp -= dmg; explodeFX(h.x, Math.max(1, h.y), h.z, size || 1.2); for (let k = 0; k < 10; k++) FX.add(h.x, h.y, h.z, rr(-4, 4), rr(1, 6), rr(-4, 4), 1.1, .5, 2.2, .93, .92, .88, .8, .4, 6);
  if (dmg >= 1 && (!S.ftT || GAME.time - S.ftT > .5)) { S.ftT = GAME.time; floatText(h.x, h.y + 3, h.z, 'Friendly fire −' + Math.round(dmg), '#ffb38a'); }
}
const MIST_FF = .5; /* how much of a shot's damage a friend's stack takes */
function mistShots() {
  if (!MIST.st.length || typeof PROJ === 'undefined') return;
  for (let n = PROJ.length - 1; n >= 0; n--) { const p = PROJ[n]; if (!p.m || p.t < 0 || p.k === 'gshell') continue; const P = p.m.position;
    if (p.mo === undefined) { p.mo = mistOwner(P.x, P.z); p.ml = [P.x, P.y, P.z]; continue; }
    const l = p.ml, h = mistSeg(l[0], l[1], l[2], P.x, P.y, P.z, p.mo); l[0] = P.x; l[1] = P.y; l[2] = P.z; if (!h) continue;
    scene.remove(p.m); PROJ.splice(n, 1); mistHurt(h.S, (p.dmg || 0) * (p.crit ? 2 : 1) * MIST_FF, h, clamp((p.rad || 3) / 3.4, .7, 2.4)); try { AU.boom(.6); } catch (_) { } }
}
/* the guns that hit at once (Gatling, Railgun, Water cannon): if a friend's stack stands on the line from the muzzle to the aim point,
   the shot ends on the chalk */
{ const fm0 = fireMain; fireMain = function (extra) {
    if (typeof mistOn !== 'function' || !mistOn() || !MIST.st.length || !AIM.ok || !BASE.gun || !BASE.gun.muzzles) return fm0(extra);
    const W = curW(); if (W.kind !== 'hitscan' && W.kind !== 'rail' && W.kind !== 'water') return fm0(extra);
    const mz = BASE.gun.muzzles[0].getWorldPosition(new THREE.Vector3()), h = mistSeg(mz.x, mz.y, mz.z, AIM.x, .5, AIM.z, mistOwner(mz.x, mz.z)); if (!h) return fm0(extra);
    const ax = AIM.x, az = AIM.z, ab = AIM.boat; AIM.x = h.x; AIM.z = h.z; AIM.boat = null; mistHurt(h.S, gunDmg() * MIST_FF, h, W.kind === 'rail' ? 1.4 : .5);
    try { return fm0(extra); } finally { AIM.x = ax; AIM.z = az; AIM.boat = ab; } }; }
/* ---- the boss ships shoot back, at the stacks only: a deck gun lobs a slow shell at the nearest stack in reach. A ring marks where
   each one will come down. Like every other shot it bursts on whatever chalk it meets first. ---- */
MIST.sh = [];
const MIST_BG_RANGE = 150;
function mistBossGun(b, dt) {
  const sm = !b.T.boss; b.mgT = (b.mgT == null ? rr(1.5, sm ? 7 : 4) : b.mgT) - dt; if (b.mgT > 0 || GAME.state !== 'wave') return;
  let S = null, bd = sm ? 90 : MIST_BG_RANGE; for (const q of MIST.st) { if (q.down || q.gone || q.y < -2) continue; const d = Math.hypot(q.x - b.x, q.z - b.z); if (d < bd) { bd = d; S = q; } } if (!S) { b.mgT = .5; return; }
  b.mgT = sm ? rr(6, 9) : rr(4, 5.5); if (MIST.sh.length >= 36) return; const a = R() * TAU, r = Math.sqrt(R()) * 15, tx = S.x + Math.cos(a) * r, tz = S.z + Math.sin(a) * r, onTop = mistAt(tx, 1, tz, -1), ty = onTop ? S.y + MIST_TOP : 0;
  const m = PJ.shell(); m.scale.setScalar(sm ? .9 : 1.9); const p0 = typeof vladMuz === 'function' ? vladMuz(b, sm ? 1.6 : 4.5) : new THREE.Vector3(b.x, sm ? 1.6 : 4.5, b.z); m.position.copy(p0); scene.add(m);
  if (!MIST.rGeo) { MIST.rGeo = new THREE.RingGeometry(.82, 1, 40); MIST.rGeo.rotateX(-Math.PI / 2); }
  const ring = new THREE.Mesh(MIST.rGeo, new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .75, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false })); ring.renderOrder = 9; ring.position.set(tx, ty + .5, tz); ring.scale.setScalar(sm ? 2 : 4.5); scene.add(ring);
  MIST.sh.push({ m, ring, p0, p1: new THREE.Vector3(tx, ty, tz), t: 0, T: (sm ? 1.8 : 2.4) + bd / 70, arc: 20 + bd * .1, rs: sm ? 2 : 4.5, dmg: sm ? (10 + RUN.wave) * .2 : (10 + RUN.wave) * (b.T.ship ? 1.25 : 1) });
  FX.add(b.x, 5, b.z, 0, 2, 0, .6, .8, 2.6, .95, .9, .8, .7, .3, 0); try { AU.cannon(); } catch (_) { }
}
function mistShellsClear() { for (const p of MIST.sh) { scene.remove(p.m); scene.remove(p.ring); p.ring.material.dispose(); } MIST.sh.length = 0; }
function mistShells(dt) {
  if (!MIST.sh.length) return; if (GAME.state !== 'wave') { mistShellsClear(); return; }
  for (let n = MIST.sh.length - 1; n >= 0; n--) { const p = MIST.sh[n]; p.t += dt; const u = Math.min(1, p.t / p.T), P = p.m.position, lx = P.x, ly = P.y, lz = P.z;
    P.lerpVectors(p.p0, p.p1, u); P.y += Math.sin(u * Math.PI) * p.arc; p.m.lookAt(P.x * 2 - lx, P.y * 2 - ly, P.z * 2 - lz); p.ring.material.opacity = .45 + .4 * Math.abs(Math.sin(p.t * 7)); p.ring.scale.setScalar(p.rs * (1.5 - .5 * u));
    if (R() < .5) FX.add(P.x, P.y, P.z, 0, .2, 0, .6, .6, 1.5, .35, .33, .3, .5, 0, 0);
    const h = u > .15 ? mistSeg(lx, ly, lz, P.x, P.y, P.z, -1) : null;
    if (h || u >= 1) { scene.remove(p.m); scene.remove(p.ring); p.ring.material.dispose(); MIST.sh.splice(n, 1);
      if (h) { h.S.hp -= p.dmg; explodeFX(h.x, Math.max(1, h.y), h.z, 1.7); for (let k = 0; k < 12; k++) FX.add(h.x, h.y, h.z, rr(-5, 5), rr(2, 8), rr(-5, 5), 1.2, .5, 2.4, .93, .92, .88, .8, .4, 7); floatText(h.x, h.y + 3, h.z, '−' + Math.round(p.dmg), '#ff9a7a'); try { AU.boom(.9); } catch (_) { } if (MATE.cam && MATE.seat === h.S.i) CAM.shake = Math.max(CAM.shake, .5); }
      else { waterSplash(p.p1.x, p.p1.z, 1.6); try { AU.splash(); } catch (_) { } } } }
}
/* ---- the helper's own main gun: aimed by hand by the friend on that stack. With nobody at it, a stand-in gunner fires at half speed ---- */
const mateSeated = () => mistOn() && MATE.seat >= 0 && MIST.in[MATE.seat] && !!mSt(MATE.seat);
const MATE_BORE = 8, mateBoreCost = i => price(Math.round(140 * Math.pow(1.6, RUN.gunLv.mistG[i] || 0)));
/* the helper's gun is one of the fort's own main weapons, fired through the fort's own firing code so each behaves exactly as it does
   there. For the length of the shot the run is looked at through the helper's eyes: their weapon, their gun on their stack, their
   bore level and their skill tree, and none of the host's. */
const MATE_ARM = ['rail', 'water', 'treb'];
function mateW(i) { const g = RUN.gunLv; if (!g.mistW) g.mistW = []; let k = g.mistW[i] || mP(i).w || 'field'; if (!WP[k] || !mateWOk(i, k)) k = 'field'; return k; }
function mateWOk(i, k) { const n = MATE_ARM.indexOf(k); return n < 0 || mL(i, 'arm') > n; }
function mateWith(i, S, fn) {
  const m0 = RUN.mod, g0 = RUN.gunLv, w0 = RUN.weapon, b0 = BASE.gun, lv = (g0.mistG && g0.mistG[i]) || 0;
  RUN.weapon = mateW(i); RUN.mod = Object.assign({}, DEF, { gunDmg: 1 + .15 * mL(i, 'gdmg'), reload: Math.pow(.92, mL(i, 'grel')), blast: 1 + .1 * mL(i, 'gbl'), twin: mL(i, 'gtwin') ? 1 : 0, crit: m0.crit });
  RUN.gunLv = Object.assign(Object.create(g0), { dmg: lv, rel: 0, blast: 0 }); if (S && S.gun) BASE.gun = S.gun.m;
  try { return fn(); } finally { RUN.mod = m0; RUN.gunLv = g0; RUN.weapon = w0; BASE.gun = b0; }
}
function mateGun(i) { return mateWith(i, null, () => { const W = curW(); return { k: RUN.weapon, name: W.name, dmg: gunDmg(), rel: gunReload(), blast: gunBlast(), range: 190 * (W.kind === 'treb' || RUN.weapon === 'mortar' ? 1.25 : 1) * (1 + .12 * mL(i, 'grng')), twin: !!mL(i, 'gtwin') }; }); }
function mateGunTick(dt) {
  if (GAME.state !== 'wave') return;
  for (const S of MIST.st) { const G0 = S.gun; if (!G0 || S.down || S.gone || S.y < -1) continue; G0.cd -= dt;
    const st = mateGun(S.i), wp = G0.m.g.position, mine = MATE.seat === S.i; let tx = null, tz = 0, shoot = false;
    const rem = typeof netAim === 'function' ? netAim(S.i) : null; /* a friend is at this gun: it does what their hands do */
    if (rem) { if (rem.on) { tx = rem.ax; tz = rem.az; shoot = !!rem.f; if (G0.m.yaw) G0.m.yaw.rotation.y = +rem.yaw || 0; if (G0.m.pitch) G0.m.pitch.rotation.x = Math.min(+rem.pit || 0, .95); } }
    else if (mine) { if (MATE.cam) { tx = MATE.ax; tz = MATE.az; shoot = GAME.firing && !GAME.sup; if (G0.m.yaw) G0.m.yaw.rotation.y = MATE.yaw; if (G0.m.pitch) G0.m.pitch.rotation.x = Math.min(MATE.pit, .95); } }
    else { let best = null, bd = st.range; for (const b of boats) { if (b.dead || b.state !== 'go') continue; const d = Math.hypot(b.x - wp.x, b.z - wp.z); if (d < bd) { bd = d; best = b; } } if (best) { const lead = .35 + bd / 150; tx = best.x + (best.vx || 0) * lead; tz = best.z + (best.vz || 0) * lead; shoot = true; } }
    if (tx == null) continue;
    const yawT = Math.atan2(tx - wp.x, tz - wp.z); let d = yawT - (G0.m.yaw ? G0.m.yaw.rotation.y : yawT); while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; if (!mine && !rem && G0.m.yaw) { G0.m.yaw.rotation.y += clamp(d, -dt * 5, dt * 5); if (G0.m.pitch) G0.m.pitch.rotation.x = lerp(G0.m.pitch.rotation.x, -.16, dt * 6); } else d = 0;
    if (!shoot || G0.cd > 0 || Math.abs(d) > .25) continue; G0.cd = st.rel * (mine || rem ? 1 : 2);
    { const ax = AIM.x, az = AIM.z, ok = AIM.ok, ab = AIM.boat, ah = AIM.has; AIM.x = tx; AIM.z = tz; AIM.ok = AIM.has = true; AIM.boat = null;
      try { mateWith(S.i, S, () => fireMain()); } catch (err) { if (!MATE.err) { MATE.err = 1; console.error(err); } } finally { if (!mine) { AIM.x = ax; AIM.z = az; AIM.ok = ok; AIM.boat = ab; AIM.has = ah; } } }
  }
}
/* the view from behind the gun. yaw 0 looks straight out to sea; pit is how far the barrel is tipped down. The shell lands where the
   middle of the screen meets the water, pulled in to the gun's range. */
MATE.yaw = 0; MATE.pit = .2; MATE.zoom = 1.3;
try { const z = +lsGet('refort.v5zoom'); if (z >= 0 && z <= 3 && lsGet('refort.v5zoom') != null) MATE.zoom = z; } catch (e) { }
addEventListener('wheel', e => { if (!MATE.cam || GAME.state !== 'wave' || (MATE.el && MATE.el.style.display === 'flex')) return; e.stopPropagation(); MATE.zoom = clamp(MATE.zoom + Math.sign(e.deltaY) * .2, 0, 3); try { lsSet('refort.v5zoom', String(MATE.zoom)); } catch (_) { } }, true);
function mateCam(S) {
  const st = mateGun(S.i), gx = S.x + MIST_GUN[0], gy = S.y + MIST_GUN_Y + 1.4, gz = S.z + MIST_GUN[1], cy = Math.cos(MATE.pit), sy = Math.sin(MATE.pit), sx = Math.sin(MATE.yaw), cx = Math.cos(MATE.yaw);
  const zm = MATE.zoom, fwd = Math.max(0, sy - .6) * 20 - 11 * zm * cy, px = gx + sx * fwd, py = gy + 3.6 + 7.5 * zm, pz = gz + cx * fwd, len = (py - .4) / Math.max(.02, sy); /* zm pulls the view back and up behind the gun: the mouse wheel sets it */ /* straight above the gun; only when the barrel is tipped steeply down do you lean out over the edge with it */
  let ax = px + sx * cy * len, az = pz + cx * cy * len; const d = Math.hypot(ax - gx, az - gz); MATE.far = d > st.range; if (MATE.far) { ax = gx + (ax - gx) / d * st.range; az = gz + (az - gz) / d * st.range; }
  MATE.ax = ax; MATE.az = az; AIM.x = ax; AIM.z = az; AIM.has = AIM.ok = true; AIM.boat = null;
  GAME.dbgCam = { p: [px, py, pz], t: [px + sx * cy * 50, py - sy * 50, pz + cx * cy * 50] };
}
function mateTurn(dx, dy) { MATE.yaw -= dx * .0026; while (MATE.yaw > Math.PI) MATE.yaw -= TAU; while (MATE.yaw < -Math.PI) MATE.yaw += TAU; MATE.pit = clamp(MATE.pit + dy * .0022 * (typeof SET !== 'undefined' && SET.invY ? -1 : 1), .05, 1.3); }
/* mouse: click the sea to capture the pointer, then move to turn. Without capture (or on a touch screen) drag to turn */
addEventListener('pointermove', e => { if (!MATE.cam || GAME.state !== 'wave') { MATE.lp = null; return; }
  if (document.pointerLockElement === cv) { mateTurn(e.movementX || 0, e.movementY || 0); return; }
  if (!(e.buttons & 1) && e.pointerType === 'mouse') { MATE.lp = null; return; }
  if (e.target !== cv) return; const L = MATE.lp; if (L && L.id === e.pointerId) mateTurn((e.clientX - L.x) * -1.6, (e.clientY - L.y) * -1.6); MATE.lp = { id: e.pointerId, x: e.clientX, y: e.clientY }; }, true);
addEventListener('pointerup', () => { MATE.lp = null; }, true);
cv.addEventListener('pointerdown', e => { if (MATE.cam && GAME.state === 'wave' && e.pointerType === 'mouse' && typeof fpvLock === 'function') fpvLock(); });
function mateHud() {
  let e = MATE.hud; if (!e) { e = MATE.hud = document.createElement('div'); e.style.cssText = 'position:fixed;left:50%;top:50%;z-index:29;pointer-events:none;display:none;transform:translate(-50%,-50%);text-align:center;color:#fff;font:600 12px system-ui;text-shadow:0 1px 3px #000';
    e.innerHTML = '<div style="width:20px;height:20px;margin:0 auto;border:1.5px solid currentColor;border-radius:50%;position:relative;box-shadow:0 0 0 1px rgba(0,0,0,.5)"><i style="position:absolute;left:50%;top:50%;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:currentColor"></i></div><div id="mateHt" style="margin-top:6px"></div>'; document.body.appendChild(e);
    const hb = MATE.hpEl = document.createElement('div'); hb.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:29;pointer-events:none;display:none;width:min(300px,46vw);text-align:center;color:#fff;font:700 12px system-ui;text-shadow:0 1px 3px #000'; hb.innerHTML = '<div id="mateHn" style="margin-bottom:3px"></div><div style="height:10px;border-radius:6px;background:rgba(10,18,30,.8);border:1px solid rgba(255,255,255,.5);overflow:hidden"><i style="display:block;height:100%;width:100%"></i></div>'; document.body.appendChild(hb); MATE.hpI = hb.querySelector('i'); }
  const on = MATE.cam && GAME.state === 'wave', key = on + '|' + MATE.far + '|' + MATE.seat; if (key === MATE.hk) return; MATE.hk = key; e.style.display = on ? 'block' : 'none'; MATE.hpEl.style.display = on ? 'block' : 'none'; if (on) { MATE.hpI.style.background = '#' + MIST_COL[MATE.seat].toString(16).padStart(6, '0'); MATE.hpEl.querySelector('#mateHn').textContent = MIST_NAME[MATE.seat].split(' · ')[0] + '\'s stack · scroll to zoom'; } if (!on) { try { if (document.pointerLockElement === cv && !(typeof FPV !== 'undefined' && FPV.on) && !(typeof JF !== 'undefined' && JF.on)) document.exitPointerLock(); } catch (_) { } return; }
  e.style.color = MATE.far ? '#ffb38a' : '#' + MIST_COL[MATE.seat].toString(16).padStart(6, '0'); e.querySelector('#mateHt').textContent = MATE.far ? 'Out of range: the shell falls short' : '';
}
function mateSunk(g) { if (!mistOn() || !(g > 0)) return; mistDefs(); for (const S of MIST.st) if (!S.down && !S.gone) RUN.gunLv.mistC[S.i] += Math.max(1, Math.round(g * (.3 + .06 * mL(S.i, 'share')))); }
/* a point for every wave the stack is still standing at the end of, and one more on every fifth wave */
function mateWaveEnd() { if (!mistOn()) return; if (typeof NET !== 'undefined' && NET.role === 'host') for (const i in NET.peers) NET.peers[i].ready = false; /* everyone readies up again in the break */ for (const S of MIST.st) if (!S.down && !S.gone) { const P = mP(S.i), n = 1 + (RUN.wave % 5 === 0 ? 1 : 0); P.pts += n; P.got += n; mSave(S.i); if (typeof netPts === 'function') netPts(S.i, n); } }
function mateOutMax(i) { return 1 + (mL(i, 'out2') ? 1 : 0) + (mL(i, 'out3') ? 1 : 0); }
function mateOutCost(i) { return price(Math.round(MATE_OUT_COST[mistOuts(i)] * (1 - .15 * mL(i, 'cheap')))); }
function mateSpent(i) { const P = mP(i); let n = 0; for (const B of MATE_T) for (const N of B[2]) n += (P.own[N[0]] | 0) * N[3]; return n; }
/* ---- in the host's Quartermaster: one line per helper, with the doors to their own shop and tree ---- */
/* ---- the helper's own screens: a ready-up splash on joining and at every break, and a small bar to get back to it ---- */
var MLOB = { el: null, bar: null, ready: false, open: false };
function mateLobby(open) {
  const gst = typeof netGuest === 'function' && netGuest() && NET.seat >= 0 && RUN; if (!gst) open = false; MLOB.open = !!open;
  if (!MLOB.el) { if (!open) { mateBar(); return; } const e = MLOB.el = document.createElement('div'); e.id = 'mateLob'; e.style.cssText = 'position:fixed;inset:0;z-index:71;background:rgba(6,10,18,.86);display:none;align-items:center;justify-content:center;padding:12px'; for (const k of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'wheel']) e.addEventListener(k, v => v.stopPropagation());
    e.addEventListener('click', v => { v.stopPropagation(); const b = v.target.closest('[data-lb]'); if (!b || b.disabled) return; const a = b.dataset.lb; try { AU.init(); AU.ui(); } catch (_) { }
      if (a.indexOf('w:') === 0) { const k = a.slice(2); MATE.i = NET.seat; mateDo('wpn:' + k); if (WP[k] && mateWOk(NET.seat, k)) { mateW(NET.seat); RUN.gunLv.mistW[NET.seat] = k; } mateLobby(true); }
      else if (a === 'qm' || a === 'tr') { MLOB.open = false; e.style.display = 'none'; mateOpen(NET.seat, a); mateBar(); }
      else if (a === 'go') { MLOB.ready = true; netSend('ready', { r: 1 }, NET.host); mateLobby(false); bannerText('Ready', 'Click the sea to take the gun. Esc frees the mouse.'); }
      else if (a === 'leave') { netClose(); } });
    document.body.appendChild(e); }
  const e = MLOB.el; e.style.display = open ? 'flex' : 'none'; mateBar(); if (!open) return; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) { }
  const i = NET.seat, c = '#' + MIST_COL[i].toString(16).padStart(6, '0'), cur = mateW(i), P = mP(i), brk = NET.hostState && NET.hostState !== 'wave' && NET.hostState !== 'cleared';
  e.innerHTML = `<div style="width:min(560px,96vw);max-height:94vh;overflow:auto;box-sizing:border-box;background:#101a28;border:2px solid ${c};border-radius:16px;padding:18px 20px;color:#fff;font:500 15px system-ui;text-align:left">
    <div style="font:700 12px system-ui;letter-spacing:.08em;text-transform:uppercase;color:${c}">Friends in the mist · game ${NET.code}</div>
    <h2 style="margin:4px 0 6px">You are ${MIST_NAME[i].split(' · ')[0]}</h2>
    <p class="note" style="margin:0 0 12px">You hold a sea stack out in the Channel. Sink boats before they reach the host's fort. ${brk ? 'The host is between waves, so this is the time to shop.' : 'Wave ' + (RUN.wave || 1) + ' is under way.'}</p>
    <div style="font:700 13px system-ui;margin-bottom:6px">Choose your main gun</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${Object.keys(WP).map(k => { const ok = mateWOk(i, k), on = k === cur; return `<button data-lb="w:${k}" ${ok ? '' : 'disabled'} style="text-align:left;padding:9px 11px;border-radius:10px;cursor:${ok ? 'pointer' : 'default'};color:#fff;font:600 14px system-ui;background:${on ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.06)'};border:2px solid ${on ? c : 'rgba(255,255,255,.18)'};opacity:${ok ? 1 : .45}">${WP[k].name}<br><small style="font-weight:500;opacity:.8">${on ? 'Selected' : ok ? 'Tap to take it' : 'Locked: Royal armoury skill'}</small></button>`; }).join('')}</div>
    <p class="note" style="margin:10px 0 12px">Purse: <b>${fmtCoin((RUN.gunLv.mistC && RUN.gunLv.mistC[i]) | 0)}</b> coins · Skill points: <b>${P.pts}</b>. Your skills are saved on your own device.</p>
    <div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn" data-lb="go" style="flex:1 1 200px;white-space:nowrap">${MLOB.ready ? 'Back to the gun' : 'Ready'}</button><button class="btn2" data-lb="qm" style="flex:1 1 auto;white-space:nowrap">My Quartermaster</button><button class="btn2" data-lb="tr" style="flex:1 1 auto;white-space:nowrap">My skill tree</button><button class="btn2" data-lb="leave" style="flex:1 1 auto;white-space:nowrap">Leave game</button></div></div>`;
}
function mateBar() {
  const gst = typeof netGuest === 'function' && netGuest() && NET.seat >= 0 && !!RUN, show = gst && !MLOB.open;
  if (!MLOB.bar) { if (!show) return; const b = MLOB.bar = document.createElement('button'); b.id = 'mateBarB'; b.style.cssText = 'position:fixed;left:12px;top:calc(42% - 170px);z-index:30;width:150px;padding:6px 9px;border-radius:12px;border:2px solid #9fd0ff;background:rgba(14,24,38,.88);color:#fff;font:600 12px system-ui;text-align:left;cursor:pointer'; b.addEventListener('pointerdown', v => v.stopPropagation()); b.addEventListener('click', v => { v.stopPropagation(); mateLobby(true); }); document.body.appendChild(b); }
  MLOB.bar.style.display = show ? 'block' : 'none'; if (show) { MLOB.bar.style.borderColor = '#' + MIST_COL[NET.seat].toString(16).padStart(6, '0'); MLOB.bar.textContent = MLOB.ready ? '🛡️ Gun, shop and skills' : '🛡️ Ready up'; }
}
function mistShop() {
  if (!mistOn()) return ''; const D = mistDefs(); let h = `<h3>Sea stacks <span class="hst">(V5 prototype: each friend runs their own stack, with their own purse and skill tree)</span></h3>`;
  for (let i = 0; i < 3; i++) { if (!MIST.in[i]) continue; const c = '#' + MIST_COL[i].toString(16).padStart(6, '0'), n = D[i].filter((d, k) => d && k < 3 + mistOuts(i)).length;
    h += `<div class="row"><div><b><span style="color:${c}">●</span> ${MIST_NAME[i].split(' · ')[0]}</b><small>${n} of ${3 + mistOuts(i)} gun pits filled · ${mistOuts(i)} outcropping${mistOuts(i) === 1 ? '' : 's'} · purse ${fmtCoin(RUN.gunLv.mistC[i])} coins · ${mP(i).pts} point${mP(i).pts === 1 ? '' : 's'} to spend${typeof netRemote === 'function' && netRemote(i) ? (NET.peers[i].ready ? ' · <b style="color:#8fe08f">ready</b>' : ' · <b style="color:#ffcf6a">not ready yet</b>') : ''}</small></div><div class="bx" style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end"><button class="buy" data-a="mqm${i}">${mateMine(i) ? 'Quartermaster' : 'View shop'}</button><button class="buy" data-a="mtr${i}">${mateMine(i) ? 'Skill tree' : 'View skills'}</button></div></div>`; }
  return h;
}
function mistAct(a) { const m = a.match(/^m(qm|tr)(\d)$/); if (!m || !mistOn()) return false; mateOpen(+m[2], m[1]); return true; }
/* ---- the helper's own screen ---- */
function mateOpen(i, tab) {
  if (!mistOn() || !MIST.in[i]) return; MATE.i = i; MATE.tab = tab || MATE.tab; let e = MATE.el;
  if (!e) { e = MATE.el = document.createElement('div'); e.id = 'mateOv'; e.style.cssText = 'position:fixed;inset:0;z-index:72;background:rgba(6,10,18,.84);display:flex;align-items:center;justify-content:center;padding:10px'; e.addEventListener('pointerdown', v => v.stopPropagation());
    e.addEventListener('click', v => { if (v.target === e) return mateClose(); const b = v.target.closest('[data-m]'); if (b && !b.disabled) { mateDo(b.dataset.m); } }); document.body.appendChild(e); }
  const D = mistDefs(), P = mP(i), c = '#' + MIST_COL[i].toString(16).padStart(6, '0'), who = MIST_NAME[i].split(' · ')[0], purse = RUN.gunLv.mistC[i], qm = MATE.tab === 'qm', ro = !mateMine(i);
  const tabB = (k, nm) => `<button data-m="tab:${k}" style="height:34px;padding:0 14px;border-radius:999px;border:1px solid ${MATE.tab === k ? c : 'rgba(255,255,255,.2)'};background:${MATE.tab === k ? c : 'rgba(255,255,255,.06)'};color:#fff;font:700 14px system-ui;cursor:pointer">${nm}</button>`;
  const mb = (act, cost, label) => `<button class="buy stack" data-m="${act}" ${purse >= cost ? '' : 'disabled'}><span class="lb">${label}</span><span class="cv"><span class="coin"></span>${fmtCoin(cost)}</span></button>`;
  let h = `<div style="width:min(1060px,97vw);max-height:94vh;overflow:auto;background:#101a2b;border:2px solid ${c};border-radius:16px;padding:14px 18px;color:#fff;font:500 14px system-ui">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px"><h2 style="margin:0;font:700 22px Georgia,serif;flex:1;min-width:180px"><span style="color:${c}">●</span> ${who}'s ${qm ? 'Quartermaster' : 'skill tree'}</h2>${MIST.n > 1 ? [0, 1, 2].filter(k => MIST.in[k]).map(k => `<button data-m="who:${k}" title="${MIST_NAME[k]}" style="width:30px;height:30px;border-radius:50%;cursor:pointer;border:2px solid ${k === i ? '#fff' : 'transparent'};background:#${MIST_COL[k].toString(16).padStart(6, '0')}"></button>`).join('') : ''}${tabB('qm', 'Quartermaster')}${tabB('tr', 'Skill tree')}<button data-m="x" class="btn2" style="margin:0;height:34px;font-size:14px;padding:0 14px">Close</button></div>
    <div style="display:flex;gap:16px;flex-wrap:wrap;padding:6px 0 8px;border-bottom:1px solid rgba(255,255,255,.14);font-weight:700"><span><span class="coin"></span>${fmtCoin(purse)} coins in ${who}'s purse</span><span style="color:#ffd65a">★ ${P.pts} skill point${P.pts === 1 ? '' : 's'} to spend</span><span style="opacity:.6;font-weight:500">${P.got} earned so far</span></div>${ro ? `<div style="margin-top:8px;padding:7px 11px;border-radius:10px;background:rgba(255,214,90,.12);border:1px solid rgba(255,214,90,.5);color:#ffe9a8;font-weight:600">👁 View only. This is ${who}'s to run: only they can spend their points and their purse.</div>` : ''}`;
  if (qm) {
    h += `<p class="note" style="margin:8px 0 10px">The purse fills with a share of every boat sunk while this stack is standing (${Math.round(30 + 6 * mL(i, 'share'))}%). It is spent here and nowhere else.</p><h3>Main gun</h3>`;
    { const st = mateGun(i), lv = RUN.gunLv.mistG[i] || 0, hose = st.rel < .2;
      h += `<div class="row"><div><b>${st.twin ? 'Twin ' : ''}${st.name}, bore ${lv + 1} <span class="hst">(${hose ? fmtN(st.dmg / st.rel) + ' damage a second' : fmtN(st.dmg) + ' damage a shot, ' + st.rel.toFixed(2) + 's reload'}, ${Math.round(st.range)}m range)</span></b><small>${who}'s own gun, up on its pinnacle. It turns all the way round and is aimed by turning the view. ${lv < MATE_BORE ? 'Boring it out adds 20% of its base damage for this run.' : 'Bored out as far as it will go.'}</small></div>${lv < MATE_BORE ? mb('bore', mateBoreCost(i), 'Bore out') : ''}</div>`;
      h += `<div class="row col"><div><b>Choose the gun</b><small>${WP[st.k].desc} Changing it is free.</small></div><div class="bx" style="display:flex;flex-wrap:wrap;gap:6px">${Object.keys(WP).map(k => { const ok = mateWOk(i, k); return `<button class="buy" data-m="wpn:${k}" ${ok && k !== st.k ? '' : 'disabled'} style="${k === st.k ? 'outline:2px solid ' + c + ';opacity:1' : ''}" title="${WP[k].desc}">${ok ? '' : '🔒 '}${WP[k].name}${k === st.k ? ' ✓' : ''}</button>`; }).join('')}</div>${MATE_ARM.some(k => !mateWOk(i, k)) ? '<small style="opacity:.7">The locked guns open with Royal armoury in the skill tree.</small>' : ''}</div>`; }
    h += `<h3>Gun pits</h3>`;
    for (let n = 0; n < 3 + mistOuts(i); n++) { const tu = D[i][n], tag = n < 3 ? `Top pit ${n + 1}` : `Outcropping ${n - 2}`;
      if (tu && TT[tu.type]) { const T = TT[tu.type], dps = turDps(tu) * (1 + .08 * mL(i, 'dmg')) * (1 + .06 * mL(i, 'rate'));
        h += `<div class="row tw"><div><b>${tag}: ${T.short} ${ROMAN[tu.lvl]}${dps ? ` <span class="hst">(${fmtN(dps)} damage/s, ${Math.round(turRange(tu) * (1 + .06 * mL(i, 'rng')))}m range)</span>` : ''}</b><small>${T.desc}</small></div><div class="bx">${tu.lvl < 2 ? mb('up:' + n, turCost(tu.type, tu.lvl + 1), 'Up') : ''}<button class="buy ghost" data-m="sell:${n}">Sell</button></div><div class="taim">Target: ${TAIM.map(([k, nm]) => `<button class="${(tu.aim || 'shore') === k ? 'on' : ''}" data-m="aim:${n}:${k}">${nm}</button>`).join('')}</div></div>`; }
      else h += `<div class="row col"><div><b>${tag}: empty</b><small>Pick a turret for this pit${mL(i, 'vet') ? '. Veteran crews: it is built at level II.' : '.'}</small></div><div class="bx">${Object.keys(TT).filter(k => !TT[k].lock || RUN.mod[TT[k].lock]).map(k => mb('new:' + n + ':' + k, turCost(k, 0), TT[k].short)).join('')}</div></div>`; }
    const no = mistOuts(i), mx = mateOutMax(i);
    h += `<h3>Outcroppings <span class="hst">(${no} of 3 built)</span></h3><div class="row"><div><b>${no >= 3 ? 'Every ledge is cut' : `Cut outcropping ${no + 1}`}</b><small>${no >= 3 ? 'The stack carries six gun pits, the most it can hold.' : no >= mx ? `Locked. Learn ${no === 1 ? 'Surveyor' : 'Quarrymen'} in the skill tree to cut another ledge.` : 'A ledge of chalk is cut out of the side of the stack, with one more gun pit on it. It lasts for this run.'}</small></div>${no < mx && no < 3 ? mb('out', mateOutCost(i), 'Cut') : no < 3 ? '<button class="buy" disabled>🔒</button>' : ''}</div>`;
  } else {
    h += `<p class="note" style="margin:8px 0 0">${who} earns a point for every wave their stack is still standing at the end of, and one more on every fifth wave. The tree is theirs to keep: it comes with them into every run and to any host.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(172px,1fr));gap:12px;margin-top:10px">`;
    for (const [bn, ic, L] of MATE_T) { h += `<div><div style="text-align:center;font:700 16px Georgia,serif;margin-bottom:8px">${ic} ${bn}</div>`;
      L.forEach((N, k) => { const lv = P.own[N[0]] | 0, open = k === 0 || (P.own[L[k - 1][0]] | 0) > 0, full = lv >= N[2], can = open && !full && P.pts >= N[3], st = full ? 'own' : lv ? 'part' : open ? 'open' : 'lock';
        const ring = st === 'own' ? '#ffd65a' : st === 'part' ? c : st === 'open' ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.16)';
        if (k) h += `<div style="width:3px;height:14px;margin:0 auto;background:${(P.own[L[k - 1][0]] | 0) ? c : 'rgba(255,255,255,.16)'}"></div>`;
        h += `<button data-m="node:${N[0]}" ${can ? '' : 'disabled'} title="${N[4]}" style="display:block;width:100%;text-align:center;padding:8px 8px 9px;border-radius:14px;border:2px solid ${ring};background:${st === 'own' ? 'rgba(255,214,90,.1)' : lv ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.03)'};color:#fff;font:500 12.5px system-ui;cursor:${can ? 'pointer' : 'default'};opacity:${st === 'lock' ? .45 : 1}"><b style="display:block;font-size:14px">${st === 'lock' ? '🔒 ' : ''}${N[1]}</b><span style="display:block;margin:3px 0 5px;letter-spacing:2px;color:${ring}">${'●'.repeat(lv)}${'○'.repeat(N[2] - lv)}</span><span style="display:block;opacity:.85;line-height:1.3">${N[4]}</span><span style="display:block;margin-top:5px;font-weight:700;color:${full ? '#ffd65a' : can ? '#8fe08a' : '#ff9f8a'}">${full ? 'Mastered' : `★ ${N[3]} point${N[3] > 1 ? 's' : ''}`}</span></button>`; });
      h += '</div>'; }
    h += `</div><div style="display:flex;align-items:center;gap:10px;margin-top:12px"><span class="note" style="flex:1">${mateSpent(i)} point${mateSpent(i) === 1 ? '' : 's'} spent. Each skill opens the one below it.</span><button data-m="reset" class="btn2" style="margin:0;height:34px;font-size:14px;padding:0 14px" ${mateSpent(i) ? '' : 'disabled'}>Take every point back</button></div>`;
  }
  e.innerHTML = h + '</div>'; e.style.display = 'flex';
  if (ro) e.querySelectorAll('[data-m]').forEach(b => { if (!/^(x|tab:|who:)/.test(b.dataset.m)) { b.disabled = true; b.style.cursor = 'default'; if (b.classList.contains('buy')) b.style.opacity = .55; } });
}
function mateClose() { if (MATE.el) MATE.el.style.display = 'none'; if (RUN && GAME.state === 'shop' && typeof renderShop === 'function') renderShop(); }
function mateDo(a) {
  const i = MATE.i, q = a.split(':'), D = mistDefs(), C = RUN.gunLv.mistC, P = mP(i), n = +q[1], tu = D[i][n], pay = c => { if (C[i] < c) return false; C[i] -= c; return true; }; let re = false;
  if (q[0] === 'x') return mateClose();
  if (typeof netGuest === 'function' && netGuest() && mateMine(i) && /^(new|up|sell|aim|out|bore|wpn)$/.test(q[0])) { netAct(a); if (q[0] === 'wpn' && WP[q[1]] && mateWOk(i, q[1])) { P.w = q[1]; mSave(i); } return; } /* the host makes the purchase; the screen follows when its word comes back */
  if (!mateMine(i) && q[0] !== 'tab' && q[0] !== 'who') return mateOpen(MATE.i); /* the host can look but not touch */
  if (q[0] === 'tab') MATE.tab = q[1];
  else if (q[0] === 'who') { if (MIST.in[n]) MATE.i = n; }
  else if (q[0] === 'new') { const k = q[2]; if (TT[k] && !tu && n < 3 + mistOuts(i) && pay(turCost(k, 0))) { D[i][n] = { type: k, lvl: mL(i, 'vet') ? 1 : 0, paid: turCost(k, 0) }; re = true; } }
  else if (q[0] === 'up') { if (tu && tu.lvl < 2) { const c = turCost(tu.type, tu.lvl + 1); if (pay(c)) { tu.lvl++; tu.paid += c; re = true; } } }
  else if (q[0] === 'sell') { if (tu) { C[i] += Math.round(tu.paid * .5); D[i][n] = null; re = true; } }
  else if (q[0] === 'aim') { if (tu) tu.aim = q[2]; }
  else if (q[0] === 'wpn') { if (WP[q[1]] && mateWOk(i, q[1])) { mateW(i); RUN.gunLv.mistW[i] = q[1]; P.w = q[1]; mSave(i); re = true; } }
  else if (q[0] === 'bore') { if ((RUN.gunLv.mistG[i] || 0) < MATE_BORE && pay(mateBoreCost(i))) { RUN.gunLv.mistG[i] = (RUN.gunLv.mistG[i] || 0) + 1; try { AU.build(); } catch (_) { } } }
  else if (q[0] === 'out') { if (mistOuts(i) < mateOutMax(i) && mistOuts(i) < 3 && pay(mateOutCost(i))) { RUN.gunLv.mistO[i]++; re = true; } }
  else if (q[0] === 'node') { let N = null, L = null, k = 0; for (const B of MATE_T) B[2].forEach((x, j) => { if (x[0] === q[1]) { N = x; L = B[2]; k = j; } });
    if (N && (P.own[N[0]] | 0) < N[2] && P.pts >= N[3] && (k === 0 || (P.own[L[k - 1][0]] | 0) > 0)) { P.pts -= N[3]; P.own[N[0]] = (P.own[N[0]] | 0) + 1; mSave(i); try { AU.ui(); } catch (_) { } if (N[0] === 'gtwin') re = true; if (N[0] === 'arm') { /* nothing to rebuild: the new gun is chosen in the Quartermaster */ } for (const S of MIST.st) if (S.i === i) { const f = S.hp / S.max; S.max = mistMax(S); S.hp = S.max * f; } } }
  else if (q[0] === 'reset') { P.pts += mateSpent(i); P.own = {}; mSave(i); re = true; }
  if (re) { mistPlace(); mistRise(); try { AU.build(); } catch (_) { } if (typeof saveRun === 'function' && GAME.state === 'shop') saveRun(); }
  if (!(typeof NET !== 'undefined' && NET.quiet)) mateOpen(MATE.i);
}
function mistRise() { for (const S of MIST.st) S.y = 0; mistSync(); } /* after a rebuild in the shop the stacks are shown standing */
/* ---- a Sea view button, and the dev panel ---- */
function mistUI() {
  if (!MIST.el) { const e = MIST.el = document.createElement('button'); e.id = 'mistB'; e.style.cssText = 'position:fixed;left:12px;top:calc(42% - 126px);z-index:30;display:none;width:150px;padding:6px 9px;border-radius:12px;border:2px solid #9fd0ff;background:rgba(14,24,38,.88);color:#fff;font:600 12px system-ui;text-align:left;cursor:pointer'; e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', v => { v.stopPropagation(); MIST.view = !MIST.view; MIST.key = ''; }); document.body.appendChild(e); }
  const show = mistOn() && (GAME.state === 'wave' || GAME.state === 'cleared' || GAME.state === 'build') && !(typeof JF !== 'undefined' && JF.on), key = show + '|' + MIST.view; if (key === MIST.key) return; MIST.key = key;
  MIST.el.style.display = show ? 'block' : 'none'; MIST.el.textContent = MIST.view ? '🏰 Back to the fort' : '🌫️ Sea view';
}
function mistDev(sel, num, row, test) {
  let h = (test ? '' : '<h3>V5 · Friends in the mist</h3>') + row('Who has joined', [0, 1, 2].map(i => `<button class="btn2" data-join="${i}" style="margin:2px;border-color:#${MIST_COL[i].toString(16).padStart(6, '0')}">${MIST_NAME[i].split(' · ')[0]}: ${MIST.in[i] ? 'here · click to leave' : 'away · click to join'}</button>`).join('') + ' <span class="note">A stack only exists while its player is here. It rises when they join and sinks when they leave.</span>');
  h += row('Fill them', '<button class="btn2" data-mist="fill" style="margin:2px">Put a turret in every pit</button><button class="btn2" data-mist="clear" style="margin:2px">Empty every pit</button><button class="btn2" data-mist="view" style="margin:2px">Sea view on or off</button> <span class="note">Boats start out on the horizon and the fog is pushed back. Build on the stacks in the Quartermaster.</span>');
  if (typeof netDev === 'function') h += netDev(sel, num, row);
  if (!test) h += row('Armed bosses (V4)', `<button class="btn2" data-mist="vlad" style="margin:2px">${['As designed: bosses from wave 21, dinghies from wave 40', 'Bosses armed on every wave', 'Bosses and dinghies armed on every wave'][VLAD.dev]} · click to change</button><button class="btn2" data-mist="vwarn" style="margin:2px">Show the boss warning</button><button class="btn2" data-mist="vwarn2" style="margin:2px">Show the dinghy warning</button>`);
  h += row('Sit in as', sel('v5seat', [['-1', 'The host (helper screens are view only)'], ['0', 'Player 2'], ['1', 'Player 3'], ['2', 'Player 4']], String(MATE.seat)));
  h += row('Helpers', '<button class="btn2" data-mist="pts" style="margin:2px">+5 skill points each</button><button class="btn2" data-mist="coin" style="margin:2px">+1,000 purse coins each</button><button class="btn2" data-mist="maxt" style="margin:2px">Max every helper tree</button><button class="btn2" data-mist="wipe" style="margin:2px">Wipe helper saves</button><button class="btn2" data-mist="qm" style="margin:2px">Open player 2\'s Quartermaster</button><button class="btn2" data-mist="tr" style="margin:2px">Open player 2\'s skill tree</button> <span class="note">Points: ' + [0, 1, 2].map(i => mP(i).pts).join(' / ') + '. Each helper has a save of their own, kept apart from yours.</span>');
  return h;
}
function mistDevWire(e) {
  e.querySelectorAll('[data-join]').forEach(b => b.onclick = () => { const i = +b.dataset.join; mistJoin(i, !MIST.in[i]); if (RUN && GAME.state === 'shop') { mistRise(); renderShop(); } mistRe(); });
  if (typeof netDevWire === 'function') netDevWire(e);
  const st = e.querySelector('[data-dv="v5seat"]'); if (st) st.onchange = () => { MATE.seat = clamp(+st.value | 0, -1, 2); lsSet('refort.v5seat', String(MATE.seat)); if (RUN && GAME.state === 'shop') renderShop(); mistRe(); };
  e.querySelectorAll('[data-mist]').forEach(b => b.onclick = () => { const a = b.dataset.mist; if (a === 'view') MIST.view = !MIST.view;
    else if (a === 'vlad') VLAD.dev = (VLAD.dev + 1) % 3;
    else if (a === 'vwarn') { vladWarn(); return; }
    else if (a === 'vwarn2') { vladWarn(true); return; }
    else if (a === 'pts') { for (let i = 0; i < 3; i++) { mP(i).pts += 5; mP(i).got += 5; mSave(i); } }
    else if (a === 'wipe') { for (let i = 0; i < 3; i++) { MATE.p[i] = { pts: 0, got: 0, own: {} }; mSave(i); } if (RUN && mistOn()) { mistPlace(); mistRise(); } }
    else if (a === 'maxt') { for (let i = 0; i < 3; i++) { for (const B of MATE_T) for (const N of B[2]) mP(i).own[N[0]] = N[2]; mSave(i); } if (RUN && mistOn()) { mistPlace(); mistRise(); } }
    else if (a === 'coin') { if (RUN && mistOn()) { mistDefs(); for (let i = 0; i < 3; i++) RUN.gunLv.mistC[i] += 1000; } }
    else if (a === 'qm' || a === 'tr') { if (RUN && mistOn()) { mateOpen(0, a); return; } }
    else if (RUN && mistOn()) { const D = mistDefs(), ks = Object.keys(TT).filter(k => !TT[k].lock || RUN.mod[TT[k].lock]); for (let i = 0; i < 3; i++) if (MIST.in[i]) for (let n = 0; n < 3 + mistOuts(i); n++) D[i][n] = a === 'fill' ? { type: ks[(i * 3 + n) % ks.length], lvl: 1, paid: 0 } : null; mistPlace(); mistRise(); } MIST.key = ''; mistRe(); });
}
Object.assign(window.REFORT, { testOn, testSet, TESTM, MIST, mistPlace, mistTurrets, mistWave, mistOn, mistRise, mistDefs, mistShop, mistAct, mistJoin, mSt, mistSeg, mistAt, mistShots, mistBossGun, MIST_POS, MATE, MATE_T, mP, mL, mateOpen, mateDo, mateGun, mateW, mateWith, mateSeated, mateCam, mateTurn, mateSunk, mateWaveEnd, mistOuts });
