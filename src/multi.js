// ================= extra main guns =================
// Permanent skill-tree purchase (100 points each, up to 3): extra main guns mounted beside the main gun. Each fires its own
// weapon at your aim with its own reload and that weapon's mastery skills, whenever you fire.
var XG = { cost: 100, max: 3, guns: [], peds: [], pend: [] };
const XG_OFF = [[-2.5, 0, -1.3], [2.5, 0, -1.3], [0, 0, -2.9]];
function xgOpts(skip) { // weapons a gun can mount: unlocked, and not already used by the main gun or another extra gun
  const used = new Set([RUN.weapon].concat(RUN.extra || [])); if (skip) used.delete(skip);
  return Object.keys(WP).filter(k => !used.has(k) && !(WP[k].lock && !RUN.mod[WP[k].lock]));
}
function xgEnsure() {
  if (!RUN) return; RUN.extra = (RUN.extra || []).filter(k => WP[k]);
  const n = Math.min(XG.max, save.extraGuns | 0); if (RUN.extra.length > n) RUN.extra.length = n;
  while (RUN.extra.length < n) { const o = xgOpts(); RUN.extra.push(o.length ? o[0] : RUN.weapon); } /* 2.21: guns may share a weapon */
}
function buildExtra() {
  if (!XG) return; // the boot preview builds the fort before this file has run
  for (const e of XG.guns) BASE.root.remove(e.gun.g); XG.guns = [];
  for (const p of XG.peds) BASE.root.remove(p); XG.peds = [];
  if (!RUN || !RUN.weapon) return; xgEnsure();
  if (!RUN.extra.length) return;
  const gp = TIERS[BASE.tier].gun, cl = SLOT_CLR[BASE.tier], c0 = cl ? cl[0] : 3;
  const spot = xgSpots(BASE.tier);
  RUN.extra.forEach((k, i) => {
    const gun = makeMainWeapon(k, RUN.gunLv.dmg, false); gun.pz = gun.pitch.position.z;
    const sp = spot(gun, i);
    gun.g.position.set(sp.x, sp.y, sp.z); gun.g.userData.xgun = true;
    if (sp.ped && sp.y > Y + .3) { const pd = xgPedestal(sp.x, sp.z, sp.r, sp.y); BASE.root.add(pd); XG.peds.push(pd); }
    gun.g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    BASE.root.add(gun.g); XG.guns.push({ k, gun, cd: .2 + i * .15 });
  });
}
/* finds a clear, flat bit of floor near the main gun for each extra gun on this fort: every point under the gun's footprint must be
   solid floor at the same height, nothing may stand inside the footprint (walls, merlons, roofs), and guns keep clear of each other and of turret slots */
/* the fort's roof heights come from one top-down render per fort level (a raycast per point was far too slow on the big forts) */
const XG_HM = {}, XG_RES = .2, XG_SPAN = 34;
const XG_MAT = new THREE.ShaderMaterial({
  vertexShader: 'varying float vY;\nvoid main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: 'varying float vY; uniform float y0;\nvoid main(){ float v = clamp((vY - y0 + 20.0) / 80.0, 0.0, 1.0) * 65535.0; float hi = floor(v / 256.0); gl_FragColor = vec4(hi / 255.0, (v - hi * 256.0) / 255.0, 1.0, 1.0); }',
  uniforms: { y0: { value: 0 } }, side: THREE.DoubleSide
});
function xgHeights(tier) {
  if (XG_HM[tier]) return XG_HM[tier];
  const gp = TIERS[tier].gun, cx = gp[0], cz = gp[2] - 6, n = Math.round(XG_SPAN / XG_RES), h = XG_SPAN / 2;
  const cam = new THREE.OrthographicCamera(-h, h, h, -h, .1, 200); cam.position.set(cx, Y + 90, cz); cam.up.set(0, 0, -1); cam.lookAt(cx, Y, cz); cam.updateMatrixWorld();
  const rt = new THREE.WebGLRenderTarget(n, n), hid = [];
  BASE.root.updateMatrixWorld(true);
  BASE.root.traverse(o => { if (!o.visible) return; let skip = o.userData.xgun || o.userData.turret || (BASE.gun && o === BASE.gun.g) || ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && (!o.isMesh || (o.material && (o.material.transparent || o.material.wireframe)))); if (skip) { o.visible = false; hid.push(o); } });
  XG_MAT.uniforms.y0.value = Y;
  const ov = scene.overrideMaterial, bg = scene.background, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear();
  const sc = new THREE.Scene(); sc.overrideMaterial = XG_MAT; const par = BASE.root.parent; sc.add(BASE.root);
  renderer.render(sc, cam);
  par.add(BASE.root); renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sh;
  for (const o of hid) o.visible = true;
  const px = new Uint8Array(n * n * 4); renderer.readRenderTargetPixels(rt, 0, 0, n, n, px); rt.dispose();
  const H = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) H[i] = px[i * 4 + 2] ? Y - 20 + (px[i * 4] * 256 + px[i * 4 + 1]) / 65535 * 80 : Y;
  return XG_HM[tier] = { H, n, x0: cx - h, z0: cz - h };
}
function xgSpots(tier) {
  const T = TIERS[tier], gp = T.gun, cl = SLOT_CLR[tier] || [3], gx = gp[0], gz = gp[2], gy = Y + gp[1];
  const M = xgHeights(tier);
  /* with cam.up = -z, image rows run from -z (top) to +z; readPixels starts at the bottom row, so row 0 is the +z edge */
  const floorAt = (x, z) => { const c = Math.floor((x - M.x0) / XG_RES), r = Math.floor((M.z0 + XG_SPAN - z) / XG_RES); if (c < 0 || r < 0 || c >= M.n || r >= M.n) return -1e9; return M.H[r * M.n + c]; };
  const mainR = BASE.gun ? modelReach(BASE.gun) : cl[0];
  const taken = [{ x: gx, z: gz, r: mainR }].concat(T.slots.map((s, i) => ({ x: s[0], z: s[2], r: (cl[i + 1] || 2) * .8, y: Y + s[1] })));
  const cand = [];
  for (let x = gx - 15; x <= gx + 15; x += .4) for (let z = gz - 15; z <= gz + 1; z += .4) { const d = Math.hypot(x - gx, z - gz); if (d >= 1.5 && d <= 15) cand.push([x, z, d]); }
  /* a spot works when nothing inside the gun's footprint stands above the main gun's floor. Where the floor underneath is lower
     (a courtyard, a wall walk, open ground) the gun gets its own stone drum built up to that height, so every gun shares one level */
  const look = (x, z, r) => {
    const k = Math.ceil((r + .35) / XG_RES); let hi = -1e9, lo = 1e9;
    for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) { if (a * a + b * b > k * k) continue; const h = floorAt(x + a * XG_RES, z + b * XG_RES); if (h < -1e8) return null; hi = Math.max(hi, h); lo = Math.min(lo, h); }
    if (hi > gy + .15) return null;
    for (const q of taken) if (Math.hypot(x - q.x, z - q.z) < q.r + r + .25) return null;
    return { ped: lo < gy - .15 };
  };
  return (gun, i) => { // bigger guns score better; a gun that needs its own drum, or sits out in front, scores worse
    let best = null;
    for (const sc of [.62, .52, .44, .36]) {
      gun.g.scale.setScalar(sc); const r = modelReach(gun) + .15;
      for (const [x, z, rad] of cand) { const L = look(x, z, r); if (!L) continue; const score = rad + (L.ped ? 2.5 : 0) + (z > gz ? 2 + (z - gz) * 2 : 0) - sc * 12; if (!best || score < best.s) best = { x, z, y: gy, s: score, sc, r, ped: L.ped }; }
    }
    if (best) { gun.g.scale.setScalar(best.sc); taken.push({ x: best.x, z: best.z, r: best.r }); return best; }
    gun.g.scale.setScalar(.36); const o = XG_OFF[i]; return { x: gx + o[0], y: gy, z: gz + o[2], ped: true, r: 1 }; // nowhere clear at all: the old spot, on a drum
  };
}
function xgPedestal(x, z, r, top) { // a round stone gun drum from the ground up to the gun floor, with a parapet ring
  const g = new THREE.Group(), h = top - Y + 1, R = r + .35; g.userData.xgun = true;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R + .15, h, 20), MT.stone); body.position.set(x, top - h / 2, z); body.castShadow = body.receiveShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(R + .12, R + .12, .22, 20), MT.stone); cap.position.set(x, top - .11, z); cap.receiveShadow = true;
  g.add(body, cap); return g;
}
function xgWith(e, fn) { const w0 = RUN.weapon, g0 = BASE.gun; RUN.weapon = e.k; BASE.gun = e.gun; try { return fn(); } finally { RUN.weapon = w0; BASE.gun = g0; } }
/* synchronised volleys: every main gun that fires a single round (shells, mortar bombs, rockets, trebuchet crates, railgun)
   fires together and its rounds are timed to land on the target at the same moment. Shells fly a longer, higher arc, rockets
   wait a beat in the tube, and the railgun's instant slug fires last. The hosepipe guns (Gatling, Water cannon) keep spraying freely. */
const xgCont = k => { const w = WP[k]; return !w || w.kind === 'hitscan' || w.kind === 'water'; };
const xgInstant = k => WP[k] && WP[k].kind === 'rail';
function xgArrive(p) {
  if (p.k === 'rocket') return -p.t + Math.hypot(p.dest.x - p.m.position.x, p.dest.z - p.m.position.z) / 55 + .35;
  if (p.T != null) return p.T - p.t;
  return null;
}
function volleyGo(members) { // members: [{ e (extra gun, or null for the main gun) }]
  const np0 = PROJ.length, ax = AIM.x, az = AIM.z, later = [];
  for (const m of members) {
    const k = m.e ? m.e.k : RUN.weapon;
    if (xgInstant(k)) { later.push(m); continue; }
    if (m.e) xgWith(m.e, () => fireMain(true)); else fireMain();
  }
  const ps = PROJ.slice(np0).filter(p => xgArrive(p) != null);
  let Ti = 0; for (const p of ps) Ti = Math.max(Ti, xgArrive(p));
  for (const p of ps) {
    const a = xgArrive(p), w = Ti - a; if (w <= .02) continue;
    if (p.k === 'rocket') p.t -= w;
    else { const T0 = p.T; p.T = Ti + p.t; p.arc *= Math.min(2.2, Math.sqrt(p.T / T0)); }
  }
  for (const m of later) XG.pend.push({ at: GAME.time + Math.max(0, Ti - .05), e: m.e, x: ax, z: az });
}
function volleyFire() { // the main gun is ready: fire it with every ready single-shot extra gun as one volley
  if (!XG || !RUN || !XG.guns.length || xgCont(RUN.weapon) || (typeof gullAt === 'function' && gullAt())) return false;
  const mem = [{ e: null }]; for (const e of XG.guns) if (!xgCont(e.k) && e.cd <= 0) mem.push({ e });
  if (mem.length < 2) return false;
  volleyGo(mem); for (const m of mem) if (m.e) m.e.cd = xgWith(m.e, () => gunReload());
  return true;
}
function fireExtras(dt) {
  if (!XG) return;
  if (!RUN) return;
  for (let i = XG.pend.length - 1; i >= 0; i--) { const q = XG.pend[i]; if (GAME.time < q.at) continue; XG.pend.splice(i, 1);
    if (GAME.state !== 'wave') continue; const ox = AIM.x, oz = AIM.z, ok = AIM.ok; AIM.x = q.x; AIM.z = q.z; AIM.ok = true;
    try { if (q.e) { if (XG.guns.includes(q.e)) xgWith(q.e, () => fireMain(true)); } else fireMain(); } finally { AIM.x = ox; AIM.z = oz; AIM.ok = ok; } }
  if (!XG.guns.length) return;
  const mainCont = xgCont(RUN.weapon), group = [];
  for (const e of XG.guns) {
    e.cd -= dt;
    if (!xgCont(e.k)) { if (mainCont) group.push(e); continue; } // single-shot extras fire in volleys
    if (GAME.firing && e.cd <= 0 && AIM.ok && !GAME.sup) xgWith(e, () => { fireMain(true); e.cd = gunReload(); });
  }
  /* with a hosepipe main gun, the single-shot extras volley together once they are all reloaded */
  if (group.length && GAME.firing && AIM.ok && !GAME.sup && group.every(e => e.cd <= 0)) {
    volleyGo(group.map(e => ({ e }))); for (const e of group) e.cd = xgWith(e, () => gunReload());
  }
}
function aimExtras(dt) {
  if (!XG) return;
  if (!RUN) return; const t = GAME.time;
  for (const e of XG.guns) {
    const g = e.gun, gp = g.g.position, tx = AIM.has ? AIM.x : 0, tz = AIM.has ? AIM.z : 60, W = WP[e.k];
    let d = Math.atan2(tx - gp.x, tz - gp.z) - g.yaw.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    const flat = W.kind === 'hitscan' || W.kind === 'rail' || W.kind === 'water', dist = Math.hypot(tx - gp.x, tz - gp.z);
    g.yaw.rotation.y += d * Math.min(1, dt * (flat ? 18 : 8));
    g.pitch.rotation.x = lerp(g.pitch.rotation.x, flat ? Math.atan2(gp.y + g.pitch.position.y * g.g.scale.y - .5, dist) : -(e.k === 'mortar' ? .85 : e.k === 'rocket' ? .35 : .12 + dist * .0025), Math.min(1, dt * (flat ? 18 : 6)));
    g.recoil = Math.max(0, (g.recoil || 0) - dt * 4); g.pitch.position.z = (g.pz || 0) - g.recoil * .45;
    if (g.spin && e.k === 'gatling' && GAME.firing && GAME.state === 'wave') g.spin.rotation.z += dt * 40;
    if (g.coils) for (const c of g.coils) c.material.opacity = Math.min(.75, c.material.opacity + dt * .4) * (.85 + Math.sin(t * 20) * .15);
    if (g.arm) { g.throwT = (g.throwT ?? 9) + dt; const T = g.throwT; let a;
      if (T < .4) { const u = T / .4; a = g.armRest - u * u * 3.65; } else if (T < 2.6) { const u = (T - .4) / 2.2; a = g.armRest - 3.65 + (u * u * (3 - 2 * u)) * 3.65; } else a = g.armRest;
      g.arm.rotation.x = a; if (g.pouch && T > 2.4) g.pouch.visible = true; }
  }
}
Object.assign(window.REFORT, { volleyFire, xgArrive, modelReach, xgSpots, XG, xgHeights, XG_HM, buildExtra, aimAt, camera, FPV, toggleFPV, WP });
