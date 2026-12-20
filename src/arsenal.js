// ================= Arsenal: railgun, water cannon, trebuchet, harpoon, gull squadron, Channel surge, tesla tower =================
var ARS = { bolts: [], harps: [], gulls: [], surges: [] };
const glowMat = (c, o = .9) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
const crateTex = tex(128, 128, (c) => { c.fillStyle = '#a0743e'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#5e3e1c'; c.lineWidth = 6; c.strokeRect(3, 3, 122, 122); c.beginPath(); c.moveTo(0, 0); c.lineTo(128, 128); c.stroke();
  for (let y = 0; y < 128; y += 32) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y, 128, 2); } c.fillStyle = '#1d3d8f'; c.font = '900 30px Georgia'; c.textAlign = 'center'; c.fillText('TEA', 64, 52); c.fillStyle = '#b0202a'; c.font = '800 16px Arial'; c.fillText('FISH & CHIPS', 64, 92); });
const crateMat = new THREE.MeshStandardMaterial({ map: crateTex, roughness: .8 });

// ---------- models ----------
var ARS_MODEL = {
  rail(lvl, twin) {
    const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
    const armour = matC(0x39424c, { roughness: .35, metalness: .75 }), dark = matC(0x16191d, { roughness: .4, metalness: .8 }), cu = matC(0xb87333, { roughness: .3, metalness: .95 });
    mesh(G2.cyl, dark, 0, .2, 0, 3.2, .4, 3.2, 0, 0, 0, g);
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(G.box, armour, Math.sin(a) * 1.5, .28, Math.cos(a) * 1.5, .16, .16, .3, 0, a, 0, g); }
    const hull = new THREE.CylinderGeometry(.9, 1.35, 1, 6); mesh(hull, armour, 0, 1, 0, 1.6, 1.2, 1.8, 0, Math.PI / 6, 0, yaw);
    for (const s of [-1, 1]) { mesh(G.box, armour, s * 1.15, 1.1, -.6, .5, .9, 1.6, 0, 0, 0, yaw); for (let k = 0; k < 3; k++) mesh(G.cyl, glowMat(0x5ad1ff, .8), s * 1.42, .85 + k * .25, -.6, .08, 1.4, .08, Math.PI / 2, 0, 0, yaw); } // capacitor banks
    pitch.position.set(0, 1.5, .2); yaw.add(pitch);
    const muzzles = [], coils = [];
    const mk = x => {
      mesh(G.box, armour, x, 0, .1, .9, .8, 1.6, 0, 0, 0, pitch); // breech
      for (const s of [-1, 1]) mesh(G.box, dark, x + s * .22, 0, 2.6, .14, .5, 4.4, 0, 0, 0, pitch); // the two rails
      mesh(G.box, armour, x, .3, 2.4, .6, .08, 4.0, 0, 0, 0, pitch); mesh(G.box, armour, x, -.3, 2.4, .6, .08, 4.0, 0, 0, 0, pitch);
      for (let k = 0; k < 5 + lvl; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(.42, .07, 10, 28), cu); c.position.set(x, 0, 1.1 + k * .62); pitch.add(c); }
      const core = mesh(G.box, glowMat(0x7fe3ff, .6), x, 0, 2.6, .12, .12, 4.3, 0, 0, 0, pitch); coils.push(core);
      mesh(G.cyl, dark, x, 0, 4.9, .55, .3, .55, Math.PI / 2, 0, 0, pitch);
      const o = new THREE.Object3D(); o.position.set(x, 0, 5.1); pitch.add(o); muzzles.push(o);
    };
    if (twin) { mk(-.55); mk(.55); } else mk(0);
    g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
    g.scale.setScalar(1.15); return { g, yaw, pitch, muzzles, coils };
  },
  water(lvl, twin) {
    const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
    const red = matC(0xb3221c, { roughness: .45, metalness: .4 }), brass = matC(0xc9a23a, { roughness: .28, metalness: .95 }), steel = matC(0x8a9198, { roughness: .3, metalness: .85 }), hose = matC(0x7a1712, { roughness: .8 });
    mesh(G2.cyl, matC(0x2a2d31, { roughness: .6 }), 0, .2, 0, 2.6, .4, 2.6, 0, 0, 0, g);
    mesh(G.box, red, -1.3, .75, -.8, 1, 1.1, 1.4, 0, 0, 0, g); // pump housing
    mesh(G.cyl, steel, -1.3, 1.4, -.8, .3, .3, .3, 0, 0, 0, g); const gauge = mesh(G.cyl, matC(0xf2f2f2), -.78, 1, -.8, .32, .04, .32, 0, 0, Math.PI / 2, g);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(.6, .14, 10, 30), hose); coil.rotation.x = Math.PI / 2; coil.position.set(1.2, .5, -.8); g.add(coil);
    const coil2 = coil.clone(); coil2.position.y = .78; g.add(coil2);
    mesh(G.cyl, red, 0, .9, 0, .5, 1.2, .5, 0, 0, 0, yaw); mesh(G.cyl, brass, 0, 1.5, 0, .7, .2, .7, 0, 0, 0, yaw);
    pitch.position.set(0, 1.7, 0); yaw.add(pitch);
    const muzzles = [];
    const mk = x => {
      const elbow = new THREE.Mesh(new THREE.TorusGeometry(.35, .2, 12, 20, Math.PI / 2), brass); elbow.rotation.set(0, Math.PI / 2, 0); elbow.position.set(x, -.35, 0); pitch.add(elbow);
      mesh(G.cyl, brass, x, 0, .9, .36, 1.4, .36, Math.PI / 2, 0, 0, pitch);
      mesh(new THREE.CylinderGeometry(.5, 1, 1, 20), brass, x, 0, 2.1, .22, 1.1, .22, Math.PI / 2, 0, 0, pitch); // tapered nozzle
      mesh(G.cyl, steel, x, 0, 2.7, .2, .1, .2, Math.PI / 2, 0, 0, pitch);
      for (const s of [-1, 1]) mesh(G.cyl, steel, x + s * .3, .1, .6, .06, .5, .06, 0, 0, s * .6, pitch); // handles
      const o = new THREE.Object3D(); o.position.set(x, 0, 2.8); pitch.add(o); muzzles.push(o);
    };
    if (twin) { mk(-.45); mk(.45); } else mk(0);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    g.scale.setScalar(1.25); return { g, yaw, pitch, muzzles };
  },
  treb(lvl, twin) {
    const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
    const oak = new THREE.MeshStandardMaterial({ map: tex(128, 32, (c) => { c.fillStyle = '#7a5530'; c.fillRect(0, 0, 128, 32); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(40,20,5,${rr(.15, .4)})`; c.beginPath(); c.moveTo(0, R() * 32); c.lineTo(128, R() * 32); c.stroke(); } }), roughness: .85 });
    const iron = matC(0x2b2b2b, { roughness: .5, metalness: .7 }), rope = matC(0xc9b58a, { roughness: .9 });
    for (const s of [-1, 1]) { mesh(G.box, oak, s * 1.1, .25, 0, .35, .35, 5.2, 0, 0, 0, yaw); for (const z of [-1.5, 1.5]) mesh(G.cyl, iron, s * 1.1, .2, z * 1.5, .4, .4, .4, 0, 0, Math.PI / 2, yaw); }
    for (const z of [-2.3, 0, 2.3]) mesh(G.box, oak, 0, .3, z, 2.5, .28, .3, 0, 0, 0, yaw);
    for (const s of [-1, 1]) { mesh(G.box, oak, s * 1, 2.1, -.9, .28, 4, .28, .42, 0, 0, yaw); mesh(G.box, oak, s * 1, 2.1, .9, .28, 4, .28, -.42, 0, 0, yaw); mesh(G.box, oak, s * 1.35, 1.6, 0, .2, 3.2, .2, 0, 0, s * .35, yaw); }
    mesh(G.cyl, iron, 0, 3.9, 0, .22, 2.4, .22, 0, 0, Math.PI / 2, yaw); // axle
    const arm = new THREE.Group(); arm.position.set(0, 3.9, 0); yaw.add(arm);
    mesh(G.box, oak, 0, 0, .9, .3, .3, 7.2, 0, 0, 0, arm); // long throwing beam toward the sea
    const cw = new THREE.Group(); cw.position.set(0, 0, -2.3); arm.add(cw);
    mesh(G.box, oak, 0, -1, 0, 1.6, 1.4, 1.2, 0, 0, 0, cw); for (let k = 0; k < 4; k++) mesh(G.box, iron, 0, -1.6 + k * .4, 0, 1.65, .06, 1.25, 0, 0, 0, cw); // counterweight box
    for (const s of [-1, 1]) mesh(G.box, iron, s * .35, -.3, 0, .08, .9, .08, 0, 0, 0, cw);
    mesh(G.cyl, rope, 0, -.9, 4.4, .05, 1.8, .05, 0, 0, 0, arm); const pouch = mesh(G.box, crateMat, 0, -1.9, 4.4, .7, .7, .7, 0, 0, 0, arm);
    pitch.position.set(0, 3.9, 0); yaw.add(pitch);
    const o = new THREE.Object3D(); o.position.set(0, 4, 3); pitch.add(o);
    g.traverse(q => { if (q.isMesh) q.castShadow = true; });
    g.scale.setScalar(.85);
    return { g, yaw, pitch, muzzles: [o], arm, armRest: 2.5, pouch };
  },
  harp(lvl, twin) {
    const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
    const grey = matC(0x6f7880, { roughness: .45, metalness: .6 }), dark = matC(0x23272b, { roughness: .4, metalness: .8 }), rope = matC(0xd8c9a0, { roughness: .9 });
    mesh(G2.cyl, dark, 0, .2, 0, 2.4, .4, 2.4, 0, 0, 0, g);
    mesh(G.cyl, grey, 0, .9, 0, .55, 1.2, .55, 0, 0, 0, yaw);
    const drum = mesh(G.cyl, rope, 1.05, .9, -.4, .7, .8, .7, 0, 0, Math.PI / 2, yaw); mesh(G.cyl, dark, 1.05, .9, -.4, .9, .06, .9, 0, 0, Math.PI / 2, yaw); mesh(G.cyl, dark, 1.45, .9, -.4, .9, .06, .9, 0, 0, Math.PI / 2, yaw); // winch drum
    pitch.position.set(0, 1.6, 0); yaw.add(pitch);
    const muzzles = [];
    const mk = x => {
      mesh(G.box, grey, x, .7, .9, 1.5, 1.1, .08, -.15, 0, 0, pitch); // gun shield
      mesh(G.cyl, dark, x, 0, .9, .22, 2.6, .22, Math.PI / 2, 0, 0, pitch);
      mesh(G.cyl, grey, x, 0, -.3, .42, .8, .42, Math.PI / 2, 0, 0, pitch);
      mesh(G.cyl, matC(0xb9bec4, { metalness: .9, roughness: .2 }), x, 0, 2.35, .06, .9, .06, Math.PI / 2, 0, 0, pitch); // harpoon shaft sticking out
      mesh(G.cone, matC(0xb9bec4, { metalness: .9, roughness: .2 }), x, 0, 2.9, .16, .35, .16, Math.PI / 2, 0, 0, pitch);
      for (const s of [-1, 1]) mesh(G.box, dark, x + s * .4, -.15, -.9, .06, .6, .06, .5, 0, 0, pitch); // grips
      const o = new THREE.Object3D(); o.position.set(x, 0, 3); pitch.add(o); muzzles.push(o);
    };
    if (twin) { mk(-.5); mk(.5); } else mk(0);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    g.scale.setScalar(1.3); return { g, yaw, pitch, muzzles };
  },
};
function makeTesla(lvl) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw); yaw.add(pitch);
  const steel = matC(0x4a525a, { roughness: .4, metalness: .8 }), cu = matC(0xc07a3a, { roughness: .3, metalness: .95 }), cer = matC(0xece6da, { roughness: .3 });
  mesh(G2.cyl, matC(0x2a2d31), 0, .2, 0, 2.8, .4, 2.8, 0, 0, 0, g);
  const H = 4.2 + lvl * .7;
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; mesh(G.box, steel, Math.sin(a) * .7, H / 2, Math.cos(a) * .7, .12, H, .12, Math.cos(a) * .12, 0, -Math.sin(a) * .12, g); }
  for (let y = .8; y < H; y += .8) mesh(G.box, steel, 0, y, 0, 1.4 - y / H * .7, .06, 1.4 - y / H * .7, 0, Math.PI / 4, 0, g);
  for (let k = 0; k < 6; k++) mesh(G.cyl, cer, 0, H + .2 + k * .2, 0, .5 - k * .02, .14, .5 - k * .02, 0, 0, 0, g); // ceramic insulator stack
  const coil = mesh(G.cyl, cu, 0, H + 1.6, 0, .35, 1.2, .35, 0, 0, 0, g);
  const torus = new THREE.Mesh(new THREE.TorusGeometry(.9, .28, 16, 40), steel); torus.rotation.x = Math.PI / 2; torus.position.y = H + 2.4; g.add(torus);
  const orb = mesh(G.sph, glowMat(0x9fe8ff, .75), 0, H + 2.4, 0, .7, .7, .7, 0, 0, 0, g);
  const o = new THREE.Object3D(); o.position.set(0, H + 2.4, 0); g.add(o);
  g.traverse(q => { if (q.isMesh && !q.material.transparent) q.castShadow = true; });
  return { g, yaw, pitch, muzzles: [o], orb };
}
Object.assign(TT, { tesla: { name: 'Tesla tower', short: 'Tesla', cost: [220, 280, 400], range: 70, dmg: [30, 44, 64], rate: [.8, .95, 1.15], desc: 'Lightning that jumps between nearby boats', lock: 'teslaU' } });

// ---------- lightning ----------
function bolt(a, b, col = 0xaef0ff, w = 1) {
  const pts = [], n = Math.max(4, Math.round(a.distanceTo(b) / 2)), side = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); if (i && i < n) p.add(side.set(rr(-1, 1), rr(-1, 1), rr(-1, 1)).multiplyScalar(.9 * w)); pts.push(p); }
  for (const lw of [1, .4]) { const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: lw === 1 ? col : 0xffffff, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false })); scene.add(ln); ARS.bolts.push({ m: ln, t: 0, life: .18 }); }
  FXA.add(b.x, b.y, b.z, 0, 0, 0, .15, 2.4, 3.5, .6, .9, 1, 1, 0, 0);
}
function teslaFire(t, m, b, dmg, crit) {
  const top = m.muzzles[0].getWorldPosition(new THREE.Vector3()), hit = new Set(), ice = new Set(); let from = top, d = dmg * RUN.mod.teslaDmg * (crit ? 2 : 1);
  /* V4: lightning bounces off icebergs. An arc that meets one on its way strikes the ice instead, then jumps on: to a boat close by,
     or across to the next iceberg and on from there. The ice takes no harm and the bounce costs the arc nothing. */
  const sight = Math.min(typeof wxSight === 'function' && v4On() ? wxSight() : Infinity, typeof TESLA_MAX === 'number' ? TESLA_MAX : Infinity);
  const bergs = typeof SEASON !== 'undefined' && SEASON && SEASON.bergs && SEASON.bergs.length ? SEASON.bergs : null;
  const next = (x, z, boatR, iceR) => {
    let nb = null, bd = boatR; for (const o of boats) { if (hit.has(o) || (o.state !== 'go' && o.state !== 'retreat')) continue; if (sight < 1e9 && Math.hypot(o.x - top.x, o.z - top.z) > sight) continue; /* no jumping on to boats lost in the fog */ const dd = Math.hypot(o.x - x, o.z - z); if (dd < bd) { bd = dd; nb = o; } }
    if (nb) { const g = bergs && bergLine(from.x, from.y, from.z, nb.x, 1.2, nb.z); return g && !ice.has(g) ? { g } : { b: nb }; } // an iceberg in the way catches the arc first
    if (!bergs) return null; let ng = null, gd = iceR; for (const g of bergs) { if (g.dead || ice.has(g)) continue; const dd = Math.hypot(g.x - x, g.z - z) - g.r; if (dd < gd) { gd = dd; ng = g; } }
    return ng ? { g: ng } : null; };
  let cur = { b }, n = 3 + RUN.mod.teslaChain, bounces = 0;
  { const g = bergs && bergLine(top.x, top.y, top.z, b.x, 1.2, b.z); if (g) cur = { g }; }
  while (cur && n > 0) {
    if (cur.g) { if (bounces++ >= 5) break; const g = cur.g, to = new THREE.Vector3(g.x + rr(-.25, .25) * g.r, g.r * rr(.5, .8), g.z + rr(-.25, .25) * g.r); bolt(from, to); ice.add(g); g.hitT = .25; if (typeof bergChips === 'function') bergChips(to.x, to.y, to.z); from = to; cur = next(g.x, g.z, 18 + g.r, 75); }
    else { const c = cur.b, to = new THREE.Vector3(c.x, (c.y || 0) + 1.2, c.z); bolt(from, to); c.damage(d, 'tesla'); hit.add(c); d *= .8; n--; from = to; cur = next(c.x, c.z, 18, 30); }
  }
  AU.noise(.25, 'highpass', 2400, .2); AU.tone(1800, 600, .12, .06, 'sawtooth');
}

// ---------- main weapon firing ----------
var ARS_FIRE = {
  rail(W, g, mz, tx, tz, crit, twin) {
    const md = RUN.mod, d = new THREE.Vector2(tx - mz.x, tz - mz.z).normalize(), ex = tx + d.x * 45, ez = tz + d.y * 45, bl = gunBlast() * (md.railWide ? 1.6 : 1), dmg = gunDmg() * (crit ? 2 : 1), hitR = [];
    const segD = (px, pz) => { const vx = ex - mz.x, vz = ez - mz.z, u = clamp(((px - mz.x) * vx + (pz - mz.z) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(px - mz.x - vx * u, pz - mz.z - vz * u); };
    const ice = typeof bergShot === 'function' ? bergShot(mz.x, mz.y, mz.z, ex, .5, ez, dmg) : null, iceD = ice ? Math.hypot(ice.x - mz.x, ice.z - mz.z) - ice.r : 1e9; // V4: the slug stops in an iceberg
    for (const b of boats) if ((b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && segD(b.x, b.z) < b.r * .6 + bl && Math.hypot(b.x - mz.x, b.z - mz.z) < iceD) { b.damage(dmg, 'main'); hitR.push(b); FXA.add(b.x, 1.4, b.z, 0, 0, 0, .25, 3, 5, .6, .9, 1, 1, 0, 0); puff(b.x, 1.2, b.z, 10, { add: true, sp0: 3, sp1: 9, up0: 1, up1: 5, l0: .2, l1: .5, s0: .5, s1: .1, r: .6, g: .9, b: 1, a: 1, grav: 10, drag: .5 }); }
    for (const a of MARINE) if (a.up > .3 && !a.dead && segD(a.x, a.z) < a.r + bl) hurtMarine(a, dmg);
    // the slug's trail: a bright cyan beam with a white core that fades, plus sparks along it
    const a3 = mz.clone(), b3 = new THREE.Vector3(tx, .6, tz), len = a3.distanceTo(b3);
    for (const [r, c, o] of [[.55, 0x3fc8ff, .55], [.18, 0xffffff, .95]]) { const bm = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 8, 1, true), glowMat(c, o)); bm.position.copy(a3).lerp(b3, .5); bm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b3.clone().sub(a3).normalize()); scene.add(bm); ARS.bolts.push({ m: bm, t: 0, life: .45, grow: 1 }); }
    for (let k = 0; k < 24; k++) { const u = R(); FXA.add(lerp(a3.x, b3.x, u), lerp(a3.y, b3.y, u), lerp(a3.z, b3.z, u), rr(-1, 1), rr(-.5, 1.5), rr(-1, 1), rr(.2, .5), .5, .1, .6, .9, 1, 1, .5, 2); }
    FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .18, 4, 7, .6, .9, 1, 1, 0, 0);
    /* railgun mastery: each boat struck arcs lightning to its nearest neighbour, and twin rails fire a second slug */
    if (md.railArc) for (const b of hitR) { let o = null, od = 18; for (const c of boats) { if (hitR.includes(c) || c.dead || (c.state !== 'go' && c.state !== 'retreat' && c.state !== 'cross')) continue; const dd = Math.hypot(c.x - b.x, c.z - b.z); if (dd < od) { od = dd; o = c; } }
      if (o) { bolt(new THREE.Vector3(b.x, 1.4, b.z), new THREE.Vector3(o.x, 1.2, o.z)); o.damage(dmg * .4, 'main'); } }
    if (md.railTwin && !twin) setTimeout(() => { if (GAME.state === 'wave' && RUN) ARS_FIRE.rail(W, g, mz, tx, tz, false, true); }, 220);
    waterSplash(tx, tz, .9);
    if (g.coils) for (const c of g.coils) c.material.opacity = .05;
    g.recoil = 1.2; CAM.shake = Math.max(CAM.shake, .55); AU.tone(2600, 90, .4, .16, 'sawtooth'); AU.boom(.5);
  },
  water(W, g, mz, tx, tz, crit) {
    let T = .55 + Math.hypot(tx - mz.x, tz - mz.z) / 160, hy = 0; const gv = 16;
    /* V4: the jet only splashes against an iceberg in its way. It stops there, and does the ice and the boats behind it no harm */
    const ice = typeof bergArc === 'function' ? bergArc(mz, tx, tz, T, gv) : null; if (ice) { tx = ice.x; tz = ice.z; hy = ice.y; T *= ice.u; }
    for (let k = 0; k < 7; k++) { const jx = rr(-.8, .8), jz = rr(-.8, .8), vx = (tx + jx - mz.x) / T, vz = (tz + jz - mz.z) / T, vy = (hy - mz.y) / T + .5 * gv * T;
      FX.add(mz.x, mz.y, mz.z, vx, vy, vz, T * rr(.95, 1.05), rr(.5, .8), rr(1.6, 2.6), .9, .96, 1, .9, 0, gv); }
    const bl = gunBlast(), push = .5 * RUN.mod.waterPush, dmg = gunDmg() * (crit ? 2 : 1);
    setTimeout(() => {
      if (ice) { for (let q = 0; q < 5; q++) FX.add(tx + rr(-.6, .6), hy + .2, tz + rr(-.6, .6), rr(-4, 4), rr(2, 7), rr(-4, 4), rr(.5, .9), .5, 1.6, .92, .97, 1, .8, .5, 14); if (!ice.b.dead) ice.b.hitT = .12; return; }
      for (const b of boats) if ((b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - tx, b.z - tz) < b.r * .6 + bl) { b.wetT = 8; b.damage(dmg, 'main'); b.z += push * (b.T.ship ? .2 : 1); b.vz = Math.max(b.vz, 0); const md = RUN.mod; if (md.waterSlow) b.slowT = 2; if (md.waterCap && !b.dead && !b.T.ship && !b.T.boss && b.hp < b.maxhp * .25) b.damage(b.hp + 1, 'main'); } // water cannon mastery: waterlogged, and capsizing small boats
      FX.add(tx + rr(-.5, .5), .3, tz + rr(-.5, .5), rr(-2, 2), rr(3, 6), rr(-2, 2), rr(.5, .9), .6, 1.8, .92, .97, 1, .75, .5, 12);
    }, T * 1000);
    g.recoil = .15; if (R() < .35) AU.noise(.12, 'bandpass', 1200, .08);
  },
  treb(W, g, mz, tx, tz, crit) {
    if (g.arm) { g.throwT = 0; if (g.pouch) g.pouch.visible = false; }
    const rel = mz.clone(); rel.y += 2; const d = Math.hypot(tx - rel.x, tz - rel.z), T = .9 + d / W.speed;
    const m = new THREE.Mesh(G.box, crateMat); m.scale.setScalar(1.3); m.position.copy(rel); scene.add(m);
    PROJ.push({ k: 'shell', m, p0: rel, p1: new THREE.Vector3(tx, 0, tz), t: -.25, T, arc: 10 + d * W.arc, dmg: gunDmg(), rad: gunBlast(), crit, spin: 1, wk: 'treb' });
    if (RUN.mod.trebDouble) { const m2 = new THREE.Mesh(G.box, crateMat); m2.scale.setScalar(1.3); m2.position.copy(rel); scene.add(m2); // second arm: another crate just behind the first
      PROJ.push({ k: 'shell', m: m2, p0: rel.clone(), p1: new THREE.Vector3(tx + rr(-2.5, 2.5), 0, tz + rr(-2.5, 2.5)), t: -.6, T, arc: 10 + d * W.arc, dmg: gunDmg(), rad: gunBlast(), crit: false, spin: 1, wk: 'treb' }); }
    setTimeout(() => AU.noise(.5, 'lowpass', 300, .3), 200); CAM.shake = Math.max(CAM.shake, .3);
  },
  harp(W, g, mz, tx, tz, crit) {
    let tg = null, best = 12; for (const b of boats) { if (b.state !== 'go' && b.state !== 'retreat') continue; const dd = Math.hypot(b.x - tx, b.z - tz); if (dd < best) { best = dd; tg = b; } }
    const h = new THREE.Group(); mesh(G.cyl, matC(0xb9bec4, { metalness: .9, roughness: .2 }), 0, 0, 0, .1, 2.4, .1, Math.PI / 2, 0, 0, h); mesh(G.cone, matC(0xb9bec4, { metalness: .9, roughness: .2 }), 0, 0, 1.4, .3, .6, .3, Math.PI / 2, 0, 0, h);
    for (const s of [-1, 1]) mesh(G.box, MT.iron, s * .18, 0, .9, .06, .06, .4, 0, s * .5, 0, h);
    h.position.copy(mz); scene.add(h);
    const rope = new THREE.Line(new THREE.BufferGeometry().setFromPoints([mz.clone(), mz.clone()]), new THREE.LineBasicMaterial({ color: 0xe8dcb5 })); scene.add(rope);
    ARS.harps.push({ h, rope, tg, dest: new THREE.Vector3(tx, .4, tz), st: 'fly', t: 0, dmg: gunDmg() * (crit ? 2 : 1), gun: g });
    g.recoil = 1; CAM.shake = Math.max(CAM.shake, .3); AU.noise(.3, 'bandpass', 700, .3); AU.tone(220, 140, .2, .1, 'square');
  },
};

// ---------- supports ----------
Object.assign(SUP, {
  gull: { get name() { return RUN && RUN.mod && RUN.mod.gullQuad > 0 ? 'Quadcopter squadron' : 'Gull squadron'; }, u: 'supGullU', x: 'supGull', rad: 30 },
  surge: { name: 'Channel surge', u: 'supSurgeU', x: 'supSurge', rad: 26 },
});
/* the gull squadron flies in woodland camouflage: olive, khaki, brown and black blotches */
let GULL_CAMO = null;
function gullCamo() {
  if (GULL_CAMO) return GULL_CAMO;
  const t = tex(128, 128, c => {
    c.fillStyle = '#6b6f3a'; c.fillRect(0, 0, 128, 128);
    for (const [col, n, s0, s1] of [['#8a7a4e', 14, 10, 22], ['#4a3b26', 12, 8, 18], ['#3c4a26', 12, 8, 20], ['#1d1f16', 9, 5, 12]])
      for (let i = 0; i < n; i++) { c.fillStyle = col; c.beginPath(); const x = Math.random() * 128, y = Math.random() * 128; for (let a = 0; a < 7; a++) { const r = s0 + Math.random() * (s1 - s0), q = a / 7 * Math.PI * 2; c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r * .7); } c.fill(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  GULL_CAMO = { wing: new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide }), body: new THREE.MeshLambertMaterial({ map: t }) };
  return GULL_CAMO;
}
function makeGullBird() { const g = makeGull({ camo: gullCamo() }); g.scale.setScalar(1.3); return g; }
/* a small armed quadcopter: an X-frame carbon body, four arms with motors and spinning props, landing skids, a gimbal camera and a charge slung underneath */
function makeQuad() {
  const g = new THREE.Group(), body = matC(0x2a2e33, { roughness: .45, metalness: .4 }), arm = matC(0x1a1c1f, { roughness: .5 }), mot = matC(0x9aa0a6, { roughness: .3, metalness: .8 }), led = new THREE.MeshBasicMaterial({ color: 0xff3a2a });
  mesh(G.box, body, 0, 0, 0, .55, .16, .75, 0, 0, 0, g); mesh(G.box, matC(0x3b4148, { roughness: .4 }), 0, .1, .05, .4, .06, .5, 0, 0, 0, g); // hull and lid
  const rot = [];
  for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const a = Math.atan2(x, z), L = .78; mesh(G.box, arm, x * .28, 0, z * .28, .07, .06, L, 0, a, 0, g);
    const px = x * .55, pz = z * .55; mesh(G.cyl, mot, px, .07, pz, .12, .12, .12, 0, 0, 0, g);
    const pr = new THREE.Group(); pr.position.set(px, .15, pz); g.add(pr); mesh(G.box, arm, 0, 0, 0, .62, .015, .06, 0, 0, 0, pr); mesh(G.box, arm, 0, 0, 0, .06, .015, .62, 0, 0, 0, pr);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(.33, 20), new THREE.MeshBasicMaterial({ color: 0x888888, transparent: true, opacity: .18, depthWrite: false, side: THREE.DoubleSide })); disc.rotation.x = -Math.PI / 2; disc.position.set(px, .15, pz); g.add(disc); // prop blur
    rot.push(pr); mesh(G.sph, x * z > 0 ? led : new THREE.MeshBasicMaterial({ color: 0x40ff60 }), px, -.02, pz, .04, .04, .04, 0, 0, 0, g);
  }
  for (const s of [-1, 1]) { mesh(G.box, arm, s * .22, -.2, 0, .04, .04, .7, 0, 0, 0, g); mesh(G.box, arm, s * .22, -.12, .18, .03, .16, .03, 0, 0, 0, g); mesh(G.box, arm, s * .22, -.12, -.18, .03, .16, .03, 0, 0, 0, g); } // skids
  mesh(G.sph, matC(0x111214, { roughness: .2, metalness: .6 }), 0, -.1, .34, .09, .09, .09, 0, 0, 0, g); // camera
  mesh(G.cyl, matC(0x4a5a3a, { roughness: .6 }), 0, -.2, 0, .14, .34, .14, Math.PI / 2, 0, 0, g); // the charge
  g.scale.setScalar(1.7); g.userData = { rot, quad: true }; return g;
}
/* ---------- Channel surge: a deforming breaking wave ----------
   One long strip of water the width of the sea, reshaped every frame: a gentle back slope, a glassy crest, a face that
   pitches forward into a curling lip and whitewater at its foot. The height rolls along its length so it never looks like a
   tube, foam is painted where the lip breaks, and a fading wash of foam trails behind it. */
const SURGE_NX = 300, SURGE_NU = 36, SURGE_W = 900;
let SURGE_TEX = null;
function surgeTextures() {
  if (SURGE_TEX) return SURGE_TEX;
  const water = tex(512, 128, c => { // light ripple and bubble detail, multiplied over the vertex colours
    c.fillStyle = '#e9f1f2'; c.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${R() < .5 ? '255,255,255' : '160,190,196'},${.25 + R() * .35})`; c.lineWidth = .6 + R() * 1.6; c.beginPath(); const x = R() * 512, y = R() * 128, l = 8 + R() * 40; c.moveTo(x, y); c.bezierCurveTo(x + l * .3, y - 3 + R() * 6, x + l * .7, y - 3 + R() * 6, x + l, y + R() * 4 - 2); c.stroke(); }
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(255,255,255,${.2 + R() * .5})`; c.beginPath(); c.arc(R() * 512, R() * 128, .4 + R() * 1.6, 0, TAU); c.fill(); }
  });
  water.wrapS = water.wrapT = THREE.RepeatWrapping; water.repeat.set(110, 5); // fine detail, not stretched streaks
  const foam = tex(512, 256, c => { // lacy foam on transparent, for the wash behind the wave
    c.clearRect(0, 0, 512, 256);
    for (let i = 0; i < 900; i++) { const x = R() * 512, y = R() * 256, r = 1 + R() * 7; c.fillStyle = `rgba(255,255,255,${.15 + R() * .5})`; c.beginPath(); c.ellipse(x, y, r * 1.8, r, 0, 0, TAU); c.fill(); }
    c.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(0,0,0,${.4 + R() * .6})`; c.beginPath(); c.arc(R() * 512, R() * 256, 1 + R() * 4, 0, TAU); c.fill(); }
  });
  foam.wrapS = foam.wrapT = THREE.RepeatWrapping; foam.repeat.set(30, 1);
  return SURGE_TEX = { water, foam };
}
function surgeWave() {
  const T = surgeTextures(), n = SURGE_NX * SURGE_NU, pos = new Float32Array(n * 3), col = new Float32Array(n * 4), uv = new Float32Array(n * 2), idx = [];
  for (let i = 0; i < SURGE_NX; i++) for (let j = 0; j < SURGE_NU; j++) { const v = i * SURGE_NU + j; uv[v * 2] = i / (SURGE_NX - 1); uv[v * 2 + 1] = j / (SURGE_NU - 1); }
  for (let i = 0; i < SURGE_NX - 1; i++) for (let j = 0; j < SURGE_NU - 1; j++) { const a = i * SURGE_NU + j, b = a + SURGE_NU; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setIndex(idx);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: T.water, roughness: .07, metalness: .1, envMapIntensity: 1.4, transparent: true, opacity: .8, side: THREE.DoubleSide, depthWrite: false });
  /* light passing through the thin water and bright foam: a share of each vertex's colour glows on its own, so the face and the
     whitewater still read when the wave stands between you and the sun */
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance += vColor.rgb * vColor.rgb * .4;\n#endif'); };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.receiveShadow = true;
  return { mesh, seed: R() * 100 };
}
function surgeTrail() {
  const T = surgeTextures(), m = new THREE.Mesh(new THREE.PlaneGeometry(SURGE_W, 34), new THREE.MeshBasicMaterial({ map: T.foam.clone(), transparent: true, opacity: .8, depthWrite: false }));
  m.material.map.needsUpdate = true; m.rotation.x = -Math.PI / 2; m.position.set(0, .35, -38); m.renderOrder = 1; return m;
}
const _sc = [new THREE.Color(0x0d3f4f), new THREE.Color(0x1b6577), new THREE.Color(0x3a9499), new THREE.Color(0x6bbfb9), new THREE.Color(0xeef5f6)];
function surgeShape(S, H0) {
  const g = S.wv.mesh.geometry, P = g.attributes.position.array, C = g.attributes.color.array, t = S.t, sd = S.wv.seed, spent = S.spent != null ? Math.min(1, S.spent / 1.1) : 0;
  const curl = Math.min(1, t * .6) * (1 - spent), tmp = new THREE.Color();
  for (let i = 0; i < SURGE_NX; i++) {
    const SW = S.w || SURGE_W, x = -SW / 2 + i / (SURGE_NX - 1) * SW, env = S.w ? Math.pow(Math.sin(Math.PI * i / (SURGE_NX - 1)), .6) : 1;
    /* the height rolls along the wave: long swells, shorter peaks, and sections that break ahead of the rest */
    const A = 1 + .22 * Math.sin(x * .021 + t * .9 + sd) + .14 * Math.sin(x * .067 - t * 1.7 + sd * 2) + .07 * Math.sin(x * .19 + t * 3.1);
    const H = Math.max(0, H0 * A * env), brk = clamp(.35 + (A - 1.02) * 3 + curl * .4, 0, 1), lip = H * (.35 + .45 * brk) * curl, Lb = 18 + H * 2.2;
    for (let j = 0; j < SURGE_NU; j++) {
      const u = j / (SURGE_NU - 1), v = (i * SURGE_NU + j) * 3; let zl, yl, foam = 0, c;
      if (u < .6) { // the long back slope, rising to a rounded crest
        const q = u / .6, s = q * q * (3 - 2 * q); zl = -Lb + q * Lb; yl = H * Math.pow(s, 1.5);
        c = q < .7 ? 0 : q < .9 ? 1 : 2; tmp.copy(_sc[0]).lerp(_sc[1], Math.min(1, q * 1.4)); if (q > .75) tmp.lerp(_sc[2], (q - .75) * 4 * .8);
        foam = Math.max(0, q - .92) * 6 * brk;
      } else { // the face: pitches forward into a lip at the top, then drops steeply to whitewater at its foot
        const q = (u - .6) / .4; zl = q * (1.2 + H * .35) + lip * Math.sin(Math.min(1, q * 1.8) * Math.PI) * (1 - q * .6); yl = H * Math.pow(1 - q, 1.25);
        tmp.copy(_sc[2]).lerp(_sc[3], Math.sin(q * Math.PI) * .7); // light shines through the thin face
        foam = (q < .35 ? Math.pow(1 - q / .35, .7) * brk : 0) + (q > .6 ? Math.pow((q - .6) / .4, .8) * 1.2 : 0);
      }
      /* patchy foam: break it up with a cheap moving noise so it reads as spray and lace, not paint */
      const nz = .5 + .5 * Math.sin(x * .16 + u * 9 + t * 2.2 + sd) * Math.sin(x * .061 - u * 5 - t * 1.3);
      foam = clamp(foam * (.55 + nz * .9) + spent * .5 * (u > .4 ? 1 : .3), 0, 1);
      tmp.lerp(_sc[4], foam);
      P[v] = x; P[v + 1] = yl + .22 + Math.sin(x * .11 + t * 3 + u * 9) * .06 * H; // sits just proud of the sea so the whitewater at its foot shows P[v + 2] = zl;
      const c4 = (i * SURGE_NU + j) * 4; C[c4] = tmp.r; C[c4 + 1] = tmp.g; C[c4 + 2] = tmp.b;
      /* see-through water: the back slope is thin and clear, the face a little denser, the foam nearly solid; the edges fade out */
      C[c4 + 3] = clamp((u < .6 ? .28 + .3 * Math.pow(u / .6, 2) : .55) * Math.min(1, u * 6) + foam * .45, 0, .92) * Math.min(1, Math.min(i, SURGE_NX - 1 - i) / (S.w ? SURGE_NX * .14 : 12));
    }
  }
  g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  const m = S.wv.mesh.material; m.opacity = clamp(H0 / 1.2, 0, .8); m.map.offset.set(t * .015, t * -.35);
  const tr = S.trail.material; tr.opacity = clamp(Math.min(t * .8, 1) * (1 - spent * .7) * Math.min(1, H0 / 2), 0, .55); tr.map.offset.y = -t * .05;
}
var ARS_SUP = {
  gull(x, z) {
    const quad = RUN.mod.gullQuad > 0, n = 8 + (RUN.mod.supGull > 0 ? 2 : 0), tg = boats.filter(b => b.state === 'go').sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z)).slice(0, n);
    for (let i = 0; i < n; i++) { const m = quad ? makeQuad() : makeGullBird(); m.position.set(rr(-40, 20), rr(18, 30), rr(-20, -5)); scene.add(m);
      ARS.gulls.push({ m, quad, tg: tg.length ? tg[i % tg.length] : null, x, z, t: -i * .18, st: 'fly', ph: R() * TAU, dmg: 70 * RUN.mod.gullDmg * RUN.mod.supDmg * (quad ? 1.6 : 1) }); }
    if (quad) { AU.noise(2.5, 'bandpass', 900, .12, .8); bannerText('Quadcopter squadron', 'Drones away'); }
    else { for (let i = 0; i < 6; i++) setTimeout(() => AU.tone(rr(900, 1400), rr(500, 800), .18, .05, 'triangle'), i * 90); bannerText('Gull squadron', 'Chips are on the line'); }
  },
  surge(x, z) {
    /* 2.18: the surge rises only under the circle you aimed. Every boat inside the circle when you call it is caught and carried
       all the way back out to sea, as hard as ever; boats outside the circle are left alone */
    const rad = SUP.surge.rad, w = rad * 2.6, z0 = Math.max(14, z - rad - 6);
    const W = new THREE.Group(), wv = surgeWave(), trail = surgeTrail(); W.add(wv.mesh, trail); trail.scale.x = w / SURGE_W;
    W.position.set(x, 0, z0); scene.add(W);
    const tag = new Set(boats.filter(b => !b.dead && (b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - x, b.z - z) < rad + 2));
    ARS.surges.push({ W, wv, trail, z: z0, x, w, tag, t: 0, hit: new Set(), push: 1 * RUN.mod.surgePush, dmg: 60 * RUN.mod.surgeDmg * RUN.mod.supDmg });
    AU.noise(3.5, 'lowpass', 220, .35, 1); CAM.shake = Math.max(CAM.shake, .6); bannerText('Channel surge', 'Back you go'); typeof vox === 'function' && vox('surge', 3);
  },
};

// ---------- per-frame updates ----------
function updateArsenal(dt) {
  if (!ARS) return; // the first frame can run before this file has loaded
  const t = GAME.time;
  for (let i = ARS.bolts.length - 1; i >= 0; i--) { const b = ARS.bolts[i]; b.t += dt; const k = b.t / b.life; b.m.material.opacity = Math.max(0, 1 - k) * (b.grow ? .8 : 1); if (b.grow) b.m.scale.x = b.m.scale.z = 1 + k * 2;
    if (k >= 1) { scene.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); ARS.bolts.splice(i, 1); } }
  const g = BASE.gun;
  if (g && g.coils) for (const c of g.coils) c.material.opacity = Math.min(.75, c.material.opacity + dt * .4) * (.85 + Math.sin(t * 20) * .15);
  if (g && g.arm) { // trebuchet: the beam whips over, then is winched back down and reloaded
    g.throwT = (g.throwT ?? 9) + dt; const T = g.throwT; let a;
    if (T < .4) { const u = T / .4; a = g.armRest - u * u * 3.65; } else if (T < 2.6) { const u = (T - .4) / 2.2; a = g.armRest - 3.65 + (u * u * (3 - 2 * u)) * 3.65; } else a = g.armRest;
    g.arm.rotation.x = a; if (g.pouch && T > 2.4) g.pouch.visible = true;
  }
  for (let i = ARS.harps.length - 1; i >= 0; i--) {
    const H = ARS.harps[i]; H.t += dt; const mz = H.gun.muzzles[0].getWorldPosition(new THREE.Vector3()); let done = false;
    if (H.st === 'fly') {
      const dest = H.tg && !H.tg.dead && H.tg.state !== 'sink' ? new THREE.Vector3(H.tg.x, (H.tg.y || 0) + .8, H.tg.z) : H.dest, dir = dest.clone().sub(H.h.position), d = dir.length();
      H.h.lookAt(dest); const step = 130 * dt;
      if (typeof bergPoint === 'function' && bergPoint(H.h.position, H.dmg)) { H.st = 'reel'; H.t = 0; } // V4: stuck in the ice
      else if (d <= step) { H.h.position.copy(dest);
        if (H.tg && !H.tg.dead && (H.tg.state === 'go' || H.tg.state === 'retreat')) { H.tg.damage(H.dmg, 'main'); H.tg.tow = 2.6 * RUN.mod.harpTow; H.tg.towSp = H.tg.T.ship ? 5 : 17; H.st = 'tow'; H.t = 0; FXA.add(dest.x, dest.y, dest.z, 0, 0, 0, .15, 2, 3, 1, .8, .4, 1, 0, 0); AU.tone(160, 90, .25, .14, 'square'); }
        else { waterSplash(dest.x, dest.z, .5); H.st = 'reel'; H.t = 0; } }
      else H.h.position.addScaledVector(dir.normalize(), step);
    } else if (H.st === 'tow') {
      const b = H.tg; if (!b || b.dead || b.state === 'sink' || !(b.tow > 0)) { H.st = 'reel'; H.t = 0; } else H.h.position.set(b.x, (b.y || 0) + .8, b.z);
    } else { H.h.position.lerp(mz, Math.min(1, dt * 6)); if (H.t > .8) done = true; }
    const p = H.rope.geometry.attributes.position; p.setXYZ(0, mz.x, mz.y, mz.z); p.setXYZ(1, H.h.position.x, H.h.position.y, H.h.position.z); p.needsUpdate = true; H.rope.geometry.computeBoundingSphere();
    if (done) { scene.remove(H.h); scene.remove(H.rope); ARS.harps.splice(i, 1); }
  }
  for (let i = ARS.gulls.length - 1; i >= 0; i--) {
    const G1 = ARS.gulls[i], m = G1.m; G1.t += dt; if (G1.t < 0) { m.visible = false; continue; } m.visible = true;
    const u = m.userData; if (u.quad) { for (const r of u.rot) r.rotation.y += dt * 60; } else if (G1.st === 'dive') gullPose(u, .5, -1.05); /* wings folded back for the stoop */ else gullFlap(u, t * 14 + G1.ph, .6);
    if (!G1.tg || G1.tg.dead || G1.tg.state === 'sink') G1.tg = boats.find(b => b.state === 'go') || null;
    const tx = G1.tg ? G1.tg.x : G1.x, tz = G1.tg ? G1.tg.z : G1.z, hd = Math.hypot(tx - m.position.x, tz - m.position.z);
    let ty = G1.st === 'dive' ? (G1.tg ? (G1.tg.y || 0) + .8 : 0) : 22;
    if (G1.st === 'fly' && hd < 16) G1.st = 'dive';
    const dir = new THREE.Vector3(tx - m.position.x, ty - m.position.y, tz - m.position.z), d = dir.length(), sp = (G1.st === 'dive' ? 48 : 34) * (G1.quad ? 1.35 : 1);
    m.position.addScaledVector(dir.normalize(), Math.min(d, sp * dt));
    if (G1.quad) { m.rotation.set(0, Math.atan2(dir.x, dir.z), 0); m.rotateX(G1.st === 'dive' ? .7 : .3); } // a drone stays level and tilts into its run
    else m.lookAt(m.position.clone().add(dir));
    if (G1.st === 'dive' && d < 1.6) {
      if (G1.tg) G1.tg.damage(G1.dmg, 'gull'); explodeFX(m.position.x, m.position.y, m.position.z, .8, !G1.tg);
      if (G1.quad) puff(m.position.x, m.position.y, m.position.z, 10, { sp0: 2, sp1: 6, up0: 1, up1: 4, l0: .6, l1: 1.2, s0: .12, s1: .06, r: .2, g: .2, b: .22, a: 1, grav: 9, drag: .6 }); // bits of drone
      else puff(m.position.x, m.position.y, m.position.z, 14, { sp0: 1, sp1: 4, up0: 1, up1: 3, l0: .8, l1: 1.6, s0: .25, s1: .15, r: 1, g: 1, b: .98, a: 1, grav: 2, drag: 1.2 }); // feathers
      AU.boom(.4); scene.remove(m); ARS.gulls.splice(i, 1); continue;
    }
    if (G1.t > 14) { scene.remove(m); ARS.gulls.splice(i, 1); }
  }
  for (let i = ARS.surges.length - 1; i >= 0; i--) {
    const S = ARS.surges[i]; S.t += dt; S.z += dt * 34; let k = S.t / 7.5, hgt = 6.5 * Math.min(1, S.t * 2) * Math.max(0, 1 - Math.max(0, k - .6) / .4);
    /* it carries the first 30 boats it meets, then spends itself and dissipates over about a second */
    if (S.spent != null) { S.spent += dt; hgt *= Math.max(0, 1 - S.spent / 1.1); if (S.spent >= 1.1) k = 1; }
    S.W.position.z = S.z; surgeShape(S, hgt);
    /* 2.21: carries the boats circled when it was called, plus any boat it meets inside the circle's width on its way out, so a
       surge aimed just ahead of incoming boats still catches them */
    if (S.spent == null) for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat')) continue;
      if (S.w && !(S.tag && S.tag.has(b)) && Math.abs(b.x - S.x) > S.w * .42) continue; if (!S.w && S.hit.size >= 30) { S.spent = 0; break; }
      if (b.z > S.z - 3 && b.z < S.z + 5) { b.z = Math.max(b.z, S.z + 4 * S.push); b.vz = Math.max(b.vz, 0); if (!S.hit.has(b)) { S.hit.add(b); b.wetT = 8; if (S.dmg > 0) b.damage(S.dmg, 'surge'); puff(b.x, 1, b.z, 16, { sp0: 2, sp1: 6, up0: 3, up1: 8, l0: .6, l1: 1.2, s0: .8, s1: 2.2, r: .95, g: .98, b: 1, a: .85, grav: 9, drag: .5 }); } } }
    for (let q = 0; q < (S.spent != null ? 2 : 6); q++) FX.add(S.w ? S.x + rr(-S.w * .4, S.w * .4) : rr(-320, 320), hgt + .3, S.z + rr(-.5, 1), rr(-1, 1), rr(1, 4), rr(1, 4), rr(.5, 1), .8, 2.4, .95, .98, 1, .8, .5, 6);
    if (k >= 1) { scene.remove(S.W); S.wv.mesh.geometry.dispose(); S.wv.mesh.material.dispose(); S.trail.material.dispose(); ARS.surges.splice(i, 1); }
  }
}
Object.assign(window.REFORT, { fireMain, AIM, ARS, ARS_SUP, ARS_FIRE, teslaFire, makeTesla, makeGull, makeGullBird, GULLS, gullPose, gullFlap });
