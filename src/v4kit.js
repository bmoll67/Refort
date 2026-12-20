/* ================= V4 (dev only until V4_LIVE): the Wonders =================
   Three turrets (Frost tower, Sun lance, Great ballista) and three call-ins (Flash freeze, Longbow volley, Sky lance), all unlocked in
   the Wonders slice of the skill tree, plus the small hooks the Elements slice needs (chilled hulls, the night watch). */
var V4T = { make: {}, fire: {} }, V4K = { bolts: [], zones: [], vol: [], lance: [] };
const v4m = () => (RUN && RUN.mod) || DEF;
const isNight = () => typeof DAY !== 'undefined' && DAY && typeof seasonKey === 'function' && seasonKey() !== 'base' && DAY.k < .45;
function v4Speed(b, dt) { let k = 1; if (b.frzT > 0) { b.frzT -= dt; k *= .02; } if (b.chillT > 0) { b.chillT -= dt * (v4m().rxChill ? .5 : 1); k *= Math.max(.25, .55 - (v4m().frostTSlow || 0)); } if (typeof condSpeed === 'function') k *= condSpeed(b, dt); return k; }
function v4Dmg(b, src) { let k = 1; const m = v4m(); if ((b.chillT > 0 || b.frzT > 0) && m.frostTBrittle) k *= 1 + m.frostTBrittle; if (b.frzT > 0) k *= 1.15; if (m.nightDmg && isNight()) k *= 1 + m.nightDmg; if (typeof heroDmg === 'function') k *= heroDmg(b, src); if (typeof condDmg === 'function') k *= condDmg(b, src); return k; }
function v4Coins(b) { let k = 1; const m = v4m(); if (m.nightCoins && isNight()) k *= 1 + m.nightCoins; if (typeof heroCoins === 'function') k *= heroCoins(b); if (typeof condCoins === 'function') k *= condCoins(b); return k; }
function v4Sunk(b) { if (b.frzT > 0 && v4m().frostShatter) { for (let i = 0; i < 26; i++) { const a = R() * TAU, s = rr(4, 14); FX.add(b.x, 1.5, b.z, Math.cos(a) * s, rr(3, 10), Math.sin(a) * s, rr(.5, 1), .6, .2, .8, .95, 1, 1, 1, 14); }
    for (const o of boats) if (o !== b && !o.dead && Math.hypot(o.x - b.x, o.z - b.z) < 12 + o.r) o.damage(b.maxhp * .35, 'frost'); try { AU.tone(1800, 600, .2, .12, 'triangle'); } catch (_) { } }
  if (typeof heroSunk === 'function') heroSunk(b); if (typeof condSunk === 'function') condSunk(b); }
if (typeof v4On === 'function' && v4On()) {
  Object.assign(TT, {
    frost: { name: 'Frost tower', short: 'Frost', cost: [200, 260, 380], range: 80, dmg: [5, 7.5, 11], rate: [2.5, 2.8, 3.2], desc: 'Freezing mist: chills a boat and its neighbours, slowing them by 45%', lock: 'frostTU' },
    laser: { name: 'Sun lance', short: 'Sun lance', cost: [320, 400, 560], range: 120, dmg: [5, 7, 10], rate: [6, 6, 6], desc: 'A burning beam that grows up to four times hotter the longer it holds one boat', lock: 'laserTU' },
    ballista: { name: 'Great ballista', short: 'Ballista', cost: [240, 300, 420], range: 130, dmg: [70, 100, 140], rate: [.45, .52, .6], desc: 'A huge bolt that goes through the first boat and into those behind it', lock: 'ballTU' },
  });
  Object.assign(SUP, { frz: { name: 'Flash freeze', u: 'supFrostU', x: 'supFrost', rad: 38 }, bow: { name: 'Longbow volley', u: 'supBowU', x: 'supBow', rad: 30 }, lance: { name: 'Sky lance', u: 'supLanceU', x: 'supLance', rad: 10 } });
}
/* ---------- models ---------- */
function v4Base(g, lvl, col) {
  const dark = MT.iron, armour = matC([0x5d6670, 0x4a5a6a, 0x3c4a5c][lvl], { roughness: .45, metalness: .65 }), accent = matC(col, { roughness: .35, metalness: .6 });
  mesh(G2.cyl, dark, 0, .15, 0, 2.6, .3, 2.6, 0, 0, 0, g); mesh(G2.cyl, armour, 0, .38, 0, 2.2, .2, 2.2, 0, 0, 0, g);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(G.box, accent, Math.sin(a) * 1.22, .2, Math.cos(a) * 1.22, .14, .2, .14, 0, a, 0, g); }
  return { dark, armour, accent };
}
V4T.make.frost = lvl => {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw); const M = v4Base(g, lvl, 0x9fe0f4);
  const ice = new THREE.MeshStandardMaterial({ color: 0xbfeaff, roughness: .12, metalness: .2, transparent: true, opacity: .82, emissive: 0x2a6a88, emissiveIntensity: .5 }), frostM = matC(0xe8f6ff, { roughness: .6 });
  mesh(G2.cyl, M.armour, 0, 1, 0, 1.3, 1.1, 1.3, 0, 0, 0, yaw); mesh(G.sph, M.armour, 0, 1.6, 0, 1.3, .7, 1.3, 0, 0, 0, yaw);
  for (const s of [-1, 1]) { mesh(G2.cyl, frostM, s * .82, 1.15, -.25, .5, 1.3, .5, 0, 0, 0, yaw); mesh(G.sph, frostM, s * .82, 1.8, -.25, .5, .4, .5, 0, 0, 0, yaw); mesh(G2.torus, M.dark, s * .82, 1.2, -.25, .56, .56, .8, Math.PI / 2, 0, 0, yaw); } // coolant tanks
  pitch.position.set(0, 1.55, .35); yaw.add(pitch);
  mesh(G.cyl, M.dark, 0, 0, .7, .3, 1.4, .3, Math.PI / 2, 0, 0, pitch); mesh(G2.cone, M.armour, 0, 0, 1.6, .75, .7, .75, -Math.PI / 2, 0, 0, pitch);
  for (let i = 0; i < 5 + lvl * 2; i++) { const a = i / (5 + lvl * 2) * TAU; mesh(G.cone4, ice, Math.sin(a) * .34, Math.cos(a) * .34, 1.95, .14, .55 + (i % 2) * .25, .14, Math.PI / 2 + Math.cos(a) * .35, 0, -Math.sin(a) * .35, pitch); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; mesh(G.cone4, ice, Math.sin(a) * 1.05, .62, Math.cos(a) * 1.05, .22, rr(.4, .8), .22, 0, a, 0, g); } // rime round the base
  const o = new THREE.Object3D(); o.position.set(0, 0, 2.05); pitch.add(o); g.traverse(q => { if (q.isMesh && !q.material.transparent) q.castShadow = true; });
  return { g, yaw, pitch, muzzles: [o] };
};
V4T.make.laser = lvl => {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw); const M = v4Base(g, lvl, 0xf2b030);
  const brass = matC(0xc9a03a, { roughness: .25, metalness: .9 }), mirror = matC(0xf4f6f8, { roughness: .03, metalness: 1 }), lens = new THREE.MeshStandardMaterial({ color: 0xffd070, roughness: .05, metalness: .3, emissive: 0xff8a20, emissiveIntensity: 1.2, transparent: true, opacity: .9 });
  mesh(G2.cyl, M.armour, 0, 1.3, 0, .7, 1.8, .7, 0, 0, 0, yaw); for (const y of [.7, 1.9]) mesh(G2.torus, brass, 0, y, 0, .86, .86, 1.2, Math.PI / 2, 0, 0, yaw);
  mesh(G.box, brass, 0, 2.3, 0, 1.9, .16, .3, 0, 0, 0, yaw); for (const s of [-1, 1]) mesh(G.box, brass, s * .9, 2.75, 0, .14, 1, .3, 0, 0, 0, yaw); // yoke
  pitch.position.set(0, 2.9, 0); yaw.add(pitch);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(.95 + lvl * .12, 24, 10, 0, TAU, 0, 1.05), mirror); dish.rotation.x = -Math.PI / 2; dish.position.z = -.75; dish.material = new THREE.MeshStandardMaterial({ color: 0xeef3f6, roughness: .22, metalness: .35, side: THREE.DoubleSide, emissive: 0x6a5a30, emissiveIntensity: .35 }); pitch.add(dish);
  mesh(G2.torus, brass, 0, 0, .08, 1.68 + lvl * .2, 1.68 + lvl * .2, 1.2, 0, 0, 0, pitch);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mesh(G.cyl, brass, Math.sin(a) * .42, Math.cos(a) * .42, .75, .04, 1.5, .04, Math.PI / 2 - Math.cos(a) * .5, 0, Math.sin(a) * .5, pitch); }
  const core = mesh(G.sph, lens, 0, 0, 1.5, .34, .34, .44, 0, 0, 0, pitch); core.castShadow = false;
  const o = new THREE.Object3D(); o.position.set(0, 0, 1.75); pitch.add(o); g.traverse(q => { if (q.isMesh && !q.material.transparent) q.castShadow = true; });
  return { g, yaw, pitch, muzzles: [o], core };
};
V4T.make.ballista = lvl => {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw); const M = v4Base(g, lvl, 0xa8743a);
  const oak = std({ map: TX.wood, color: 0x9a7448, roughness: .8 }), rope = matC(0xd8c9a0, { roughness: 1 }), iron = MT.iron;
  for (const s of [-1, 1]) { mesh(G.box, oak, s * .7, 1, -.2, .22, 1.5, .26, .2, 0, s * -.12, yaw); mesh(G.box, oak, s * .7, 1, .45, .22, 1.5, .26, -.25, 0, s * -.12, yaw); }
  mesh(G.box, oak, 0, .62, .1, 1.7, .2, 1.5, 0, 0, 0, yaw); mesh(G.cyl, iron, 0, 1.7, .1, .16, 1.7, .16, 0, 0, Math.PI / 2, yaw);
  pitch.position.set(0, 1.75, .1); yaw.add(pitch);
  mesh(G.box, oak, 0, 0, .2, .34, .3, 4.2, 0, 0, 0, pitch); mesh(G.box, iron, 0, .17, .2, .12, .04, 4, 0, 0, 0, pitch); // stock and slide
  for (const s of [-1, 1]) { mesh(G.box, oak, s * .38, 0, 1.75, .3, .95, .3, 0, 0, 0, pitch); mesh(G.cyl, rope, s * .38, 0, 1.75, .22, .7, .22, 0, 0, 0, pitch); // torsion springs
    const arm = new THREE.Group(); arm.position.set(s * .38, 0, 1.75); arm.rotation.y = s * -.5; pitch.add(arm); mesh(G.box, oak, s * (1 + lvl * .12), 0, 0, 2 + lvl * .24, .16, .2, 0, 0, 0, arm); mesh(G.sph, iron, s * (2 + lvl * .24), 0, 0, .2, .2, .2, 0, 0, 0, arm);
    const tip = new THREE.Vector3(s * (.38 + (2 + lvl * .24) * Math.cos(.5)), 0, 1.75 - (2 + lvl * .24) * Math.sin(.5)), back = new THREE.Vector3(0, .12, -1.2), d = back.clone().sub(tip), st = mesh(G.cyl, rope, 0, 0, 0, .035, d.length(), .035, 0, 0, 0, pitch);
    st.position.copy(tip).add(back).multiplyScalar(.5); st.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
  const bolt = new THREE.Group(); bolt.position.set(0, .26, .4); pitch.add(bolt); mesh(G.cyl, oak, 0, 0, 0, .09, 3.6, .09, Math.PI / 2, 0, 0, bolt); mesh(G.cone, iron, 0, 0, 2, .26, .6, .26, Math.PI / 2, 0, 0, bolt); for (let i = 0; i < 3; i++) mesh(G.box, matC(0xc8202f), 0, 0, -1.5, .02, .4, .6, 0, 0, i * TAU / 3, bolt);
  mesh(G.cyl, iron, .5, -.1, -1.6, .5, .12, .5, 0, 0, Math.PI / 2, pitch); // windlass
  const o = new THREE.Object3D(); o.position.set(0, .26, 2.4); pitch.add(o); g.traverse(q => { if (q.isMesh) q.castShadow = true; });
  return { g, yaw, pitch, muzzles: [o], bolt };
};
/* ---------- how they fire ---------- */
V4T.fire.frost = (t, m, b, dmg, crit) => {
  const mz = m.muzzles[0].getWorldPosition(new THREE.Vector3()), md = RUN.mod, d = dmg * (1 + (md.frostTDmg || 0)) * (crit ? 2 : 1);
  for (let k = 0; k < 9; k++) { const u = (k + R()) / 9; FX.add(lerp(mz.x, b.x, u) + rr(-.5, .5) * u * 3, lerp(mz.y, 1.2, u) + rr(-.3, .3), lerp(mz.z, b.z, u) + rr(-.5, .5) * u * 3, (b.x - mz.x) * .2, rr(-.2, .6), (b.z - mz.z) * .2, rr(.25, .5), .5 + u * 1.4, 1 + u * 2.4, .85, .96, 1, .55, 1, 0); }
  for (const o of boats) if (!o.dead && (o === b || Math.hypot(o.x - b.x, o.z - b.z) < (md.frostBliz ? 14 : 7) + o.r * .5) && (o.state === 'go' || o.state === 'retreat')) { o.chillT = 2.5; o.damage(o === b ? d : d * .5, 'frost'); }
  if (typeof condFrostTrail === 'function') condFrostTrail(t, mz, b);
  if (md.frostLance && (t.fl = (t.fl || 0) + 1) % 4 === 0 && !b.dead && typeof condFreeze === 'function') condFreeze(b, 2, .5); // Ice lance
  if (R() < .25) try { AU.noise(.25, 'highpass', 3000, .05, .6); } catch (_) { }
};
V4T.fire.laser = (t, m, b, dmg, crit, T) => {
  const mz = m.muzzles[0].getWorldPosition(new THREE.Vector3()), md = RUN.mod;
  if (t.lz !== b) { t.lz = b; t.heat = md.laserKeep ? (t.heat || 0) * .5 : 0; } t.heat = Math.min(3, (t.heat || 0) + (1 / 6) * .55 * (1 + (md.laserTRamp || 0)));
  const k = 1 + t.heat, d = dmg * k * (1 + (md.laserTDmg || 0)) * (crit ? 2 : 1), hot = t.heat / 3;
  const beam = (o, f) => { for (let i = 0; i < 12; i++) { const u = (i + R()) / 12; FXA.add(lerp(mz.x, o.x, u), lerp(mz.y, 1.4, u), lerp(mz.z, o.z, u), 0, 0, 0, .09, (.35 + hot * .5) * f, .1, 1, lerp(.75, .35, hot), lerp(.3, .1, hot), 1, 0, 0); }
    FXA.add(o.x + rr(-.4, .4), 1.5, o.z + rr(-.4, .4), rr(-2, 2), rr(1, 4), rr(-2, 2), .25, (1 + hot * 1.6) * f, .2, 1, .7, .3, 1, 1, 4); if (R() < .3) FX.add(o.x, 2, o.z, 0, rr(1, 2), 0, .8, .5, 1.6, .25, .25, .25, .5, .5, 0); o.damage(d * f, 'laser'); };
  beam(b, 1); if (typeof condBeam === 'function') condBeam(mz, b, d); if (m.core) m.core.material.emissiveIntensity = 1.2 + hot * 3;
  if (md.laserTSplit) { let o2 = null, bd = 30; for (const o of boats) if (o !== b && !o.dead && o.state === 'go') { const dd = Math.hypot(o.x - b.x, o.z - b.z); if (dd < bd) { bd = dd; o2 = o; } } if (o2) beam(o2, .5); }
  if (R() < .12) try { AU.tone(1400 + hot * 900, 1500 + hot * 900, .08, .025, 'sawtooth'); } catch (_) { }
};
V4T.fire.ballista = (t, m, b, dmg, crit, T, range) => {
  const mz = m.muzzles[0].getWorldPosition(new THREE.Vector3()), md = RUN.mod, dx = b.x - mz.x, dz = b.z - mz.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L, reach = range * 1.15;
  const hits = []; for (const o of boats) { if (o.dead || (o.state !== 'go' && o.state !== 'retreat')) continue; const px = o.x - mz.x, pz = o.z - mz.z, al = px * ux + pz * uz; if (al < 0 || al > reach) continue; if (Math.abs(px * uz - pz * ux) < o.r * .7 + 1) hits.push([al, o]); }
  hits.sort((a, c) => a[0] - c[0]); const n = 2 + (md.ballTPierce || 0); let d = dmg * (1 + (md.ballTDmg || 0)) * (md.ballScorp ? .85 : 1) * (crit ? 2 : 1), end = reach;
  hits.slice(0, n).forEach(([al, o], i) => { o.damage(d, 'ballista'); d *= .85; if (i === 0 && md.ballHarp && !o.dead && !o.T.boss && !o.T.ship && o.state === 'go') { o.z = Math.min(330, o.z + 12); o.vz = Math.max(o.vz || 0, 0); } if (md.ballTFire) { o.burnT = 4; o.burnD = dmg * .3; } FX.add(o.x, 1.5, o.z, rr(-3, 3), rr(2, 5), rr(-3, 3), .5, .5, .2, .5, .38, .22, 1, 1, 12); if (i === n - 1) end = al; });
  const bm = new THREE.Group(); mesh(G.cyl, matC(0x9a7448), 0, 0, 0, .1, 3.6, .1, Math.PI / 2, 0, 0, bm); mesh(G.cone, MT.iron, 0, 0, 2, .26, .6, .26, Math.PI / 2, 0, 0, bm); bm.position.copy(mz); bm.rotation.y = Math.atan2(ux, uz); scene.add(bm);
  V4K.bolts.push({ m: bm, x0: mz.x, y0: mz.y, z0: mz.z, ux, uz, L: end, t: 0, T: end / 160, fire: !!md.ballTFire });
  if (m.bolt) { m.bolt.visible = false; setTimeout(() => { if (m.bolt) m.bolt.visible = true; }, 900); }
  try { AU.tone(180, 60, .18, .14, 'square'); AU.noise(.12, 'bandpass', 900, .12, 2); } catch (_) { }
};
/* ---------- call-ins ---------- */
if (typeof ARS_SUP !== 'undefined') {
  ARS_SUP.frz = (x, z) => { const md = RUN.mod, T = 8 + (md.frostDur || 0), r = 38;
    const tx = tex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(235,248,255,.95)'); gr.addColorStop(.8, 'rgba(190,228,246,.9)'); gr.addColorStop(1, 'rgba(190,228,246,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(120,170,200,.55)'; g.lineWidth = 1.2; for (let i = 0; i < 26; i++) { let px = w / 2 + rr(-30, 30), py = h / 2 + rr(-30, 30), a = R() * TAU; g.beginPath(); g.moveTo(px, py); for (let k = 0; k < 9; k++) { a += rr(-.7, .7); px += Math.cos(a) * rr(8, 18); py += Math.sin(a) * rr(8, 18); g.lineTo(px, py); } g.stroke(); } });
    const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: tx, transparent: true, opacity: 0, roughness: .15, metalness: .1, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, .75, z); m.renderOrder = 2; scene.add(m);
    V4K.zones.push({ m, x, z, r, t: 0, T }); bannerText('Flash freeze', `The sea is frozen solid for ${T} seconds`); try { AU.tone(2400, 300, .6, .14, 'triangle'); AU.noise(.8, 'highpass', 2500, .12, .7); } catch (_) { }
    for (let i = 0; i < 60; i++) { const a = R() * TAU, d = Math.sqrt(R()) * r; FX.add(x + Math.cos(a) * d, 1, z + Math.sin(a) * d, 0, rr(1, 5), 0, rr(.6, 1.4), .4, 1.6, .9, .97, 1, .7, .6, 0); } };
  ARS_SUP.bow = (x, z) => { const md = RUN.mod; V4K.vol.push({ x, z, r: 30, t: -.9, T: 3, dmg: 110 * (1 + (md.bowDmg || 0)) * md.supDmg, fire: !!md.bowFire, tick: 0 }); bannerText('Longbow volley', 'Nock. Draw. Loose!'); try { AU.noise(1.2, 'bandpass', 1800, .16, 1.2); } catch (_) { } };
  ARS_SUP.lance = (x, z) => { const md = RUN.mod, g = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.6, 260, 16, 1, true), glowMat(0xffffff, .9)), c2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.4, 260, 20, 1, true), glowMat(0xff9a4a, .35)), c3 = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 8, 260, 20, 1, true), glowMat(0xff5a2a, .12));
    for (const c of [c1, c2, c3]) { c.position.y = 130; c.material.side = THREE.DoubleSide; c.material.fog = false; g.add(c); } const ring = new THREE.Mesh(new THREE.RingGeometry(6, 11, 40), glowMat(0xffc070, .5)); ring.rotation.x = -Math.PI / 2; ring.position.y = .9; g.add(ring);
    g.position.set(x, 0, z); g.scale.set(.01, 1, .01); scene.add(g); V4K.lance.push({ g, x, z, z0: z, len: 95 * (1 + (md.lanceLen || 0)), t: -.7, T: 3.6, dps: 300 * (1 + (md.lanceDmg || 0)) * md.supDmg });
    bannerText('Sky lance', 'Stand clear of the light'); try { AU.tone(90, 60, 4, .2, 'sawtooth'); AU.tone(1800, 2400, 4, .04, 'sine'); } catch (_) { } };
}
function v4KitTick(dt, t) {
  if (!V4K) return;
  for (let i = V4K.bolts.length - 1; i >= 0; i--) { const b = V4K.bolts[i]; b.t += dt; const u = Math.min(1, b.t / b.T), d = b.L * u; b.m.position.set(b.x0 + b.ux * d, lerp(b.y0, 1.2, u), b.z0 + b.uz * d);
    if (b.fire) FXA.add(b.m.position.x, b.m.position.y, b.m.position.z, 0, 1, 0, .3, .8, .1, 1, .6, .2, 1, 0, 0); if (u >= 1) { waterSplash(b.m.position.x, b.m.position.z, .8); scene.remove(b.m); V4K.bolts.splice(i, 1); } }
  for (let i = V4K.zones.length - 1; i >= 0; i--) { const q = V4K.zones[i]; q.t += dt; const left = q.T - q.t; q.m.material.opacity = clamp(Math.min(q.t * 2.5, left * 1.5), 0, 1) * .92;
    if (left > 0) for (const b of boats) if (!b.dead && (b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - q.x, b.z - q.z) < q.r + b.r * .4) { if (!(b.frzT > 0)) FX.add(b.x, 2, b.z, 0, 2, 0, .6, .8, 2, .9, .97, 1, .8, .5, 0); b.frzT = Math.min(left, .4) + .05; }
    if (R() < dt * 10) { const a = R() * TAU, d = Math.sqrt(R()) * q.r; FXA.add(q.x + Math.cos(a) * d, 1.2, q.z + Math.sin(a) * d, 0, .4, 0, .5, .5, .1, .8, .95, 1, .8, 0, 0); }
    if (left <= -.7) { scene.remove(q.m); q.m.material.map.dispose(); V4K.zones.splice(i, 1); try { AU.noise(.5, 'highpass', 1800, .12, .8); } catch (_) { } } }
  for (let i = V4K.vol.length - 1; i >= 0; i--) { const v = V4K.vol[i]; v.t += dt;
    /* the flight comes over from the cliffs, then the arrows fall */
    const n = Math.round(46 * dt * 60 / 60 * SET.fx) + 1; for (let k = 0; k < n * 3; k++) { const a = R() * TAU, d = Math.sqrt(R()) * v.r, ax = v.x + Math.cos(a) * d, az = v.z + Math.sin(a) * d, h = rr(14, 46); FX.add(ax, h, az - h * .35, 0, -62, 22, h / 62, .22, .22, v.fire ? 1 : .42, v.fire ? .55 : .3, v.fire ? .15 : .16, 1, 0, 0); }
    if (v.t > 0) { v.tick -= dt; if (v.tick <= 0) { v.tick = .2; for (const b of boats) if (!b.dead && (b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - v.x, b.z - v.z) < v.r + b.r * .4) { b.damage(v.dmg * .2, 'bow'); if (v.fire) { b.burnT = 4; b.burnD = v.dmg * .12; } }
        for (let k = 0; k < 5; k++) { const a = R() * TAU, d = Math.sqrt(R()) * v.r; FX.add(v.x + Math.cos(a) * d, .3, v.z + Math.sin(a) * d, 0, rr(2, 4), 0, .35, .25, .7, .95, .97, 1, .8, 0, 10); } if (R() < .5) try { AU.tone(900, 300, .05, .03, 'triangle'); } catch (_) { } } }
    if (v.t >= v.T) V4K.vol.splice(i, 1); }
  for (let i = V4K.lance.length - 1; i >= 0; i--) { const l = V4K.lance[i]; l.t += dt; const u = clamp(l.t / l.T, 0, 1), w = clamp(Math.min((l.t + .7) * 2.2, (l.T - l.t) * 3), 0, 1) * (1 + Math.sin(t * 40) * .06);
    l.z = l.z0 + l.len * u; l.g.position.z = l.z; l.g.scale.set(Math.max(.01, w), 1, Math.max(.01, w)); l.g.children[3].rotation.z += dt * 3;
    if (l.t > 0 && l.t < l.T) { for (const b of boats) if (!b.dead && (b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - l.x, b.z - l.z) < 9 + b.r * .6) b.damage(l.dps * dt, 'lance');
      for (let k = 0; k < 3; k++) { const a = R() * TAU; FX.add(l.x + Math.cos(a) * rr(0, 7), .6, l.z + Math.sin(a) * rr(0, 7), Math.cos(a) * 3, rr(4, 11), Math.sin(a) * 3, rr(.6, 1.2), 1.2, 3.4, .96, .97, 1, .55, .8, 0); } FXA.add(l.x + rr(-3, 3), 1, l.z + rr(-3, 3), rr(-6, 6), rr(3, 12), rr(-6, 6), .5, 1.6, .2, 1, .7, .3, 1, 1, 8); CAM.shake = Math.max(CAM.shake, .12); }
    if (l.t >= l.T + .3) { scene.remove(l.g); V4K.lance.splice(i, 1); } }
}
function v4KitClear() { for (const b of V4K.bolts) scene.remove(b.m); for (const q of V4K.zones) scene.remove(q.m); for (const l of V4K.lance) scene.remove(l.g); V4K.bolts.length = V4K.zones.length = V4K.vol.length = V4K.lance.length = 0; }
Object.assign(window.REFORT, { V4T, V4K, TT, SUP, v4KitClear });
