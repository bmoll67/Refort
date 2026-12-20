// ================= first-person rigs: one distinct gun position per main weapon =================
// The field gun keeps its armoured shield (fpv.js). Every other weapon gets its own place to stand:
// a sandbagged machine-gun nest, a mortar pit, a launcher cab, a railgun console, a fire-monitor platform,
// a trebuchet frame and a whaler's harpoon on a ship's bow.
const FM = {};
function fpvM() {
  if (FM.done) return FM; FM.done = true; const T = fpvTex();
  Object.assign(FM, {
    T, gm: new THREE.MeshStandardMaterial({ map: T.gm, color: 0xe8ecf0, roughness: .4, metalness: .5 }), blued: matC(0x4a5058, { roughness: .42, metalness: .45 }),
    dark: matC(0x24272b, { roughness: .5, metalness: .5 }), brass: matC(0xc9973c, { roughness: .28, metalness: .92 }), rubber: matC(0x141414, { roughness: .9 }),
    glove: new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: .62, bumpMap: T.glove, bumpScale: .004 }), cuff: matC(0x2c1f15, { roughness: .7 }),
    tglove: new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: .7, bumpMap: T.glove, bumpScale: .003 }), tcuff: matC(0x2a2c30, { roughness: .6 }),
    sleeve: new THREE.MeshStandardMaterial({ map: T.wool, roughness: 1 }), tsleeve: matC(0x2e3238, { roughness: .9 }), oilskin: matC(0xd9b22a, { roughness: .45 }),
    wood: new THREE.MeshStandardMaterial({ map: TX.wood, color: 0xb08a64, roughness: .85 }), oak: new THREE.MeshStandardMaterial({ map: TX.wood, color: 0x8a6440, roughness: .8 }),
    bag: new THREE.MeshStandardMaterial({ map: TX.burlap, color: 0xd8c9a2, roughness: 1 }), olive: new THREE.MeshStandardMaterial({ map: T.paint, bumpMap: T.paintB, bumpScale: .01, roughness: .75, metalness: .25 }),
    rope: matC(0xb59a64, { roughness: 1 }), red: matC(0xa8221c, { roughness: .5, metalness: .2 }), yellow: matC(0xe0b020, { roughness: .45, metalness: .3 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1a3550, roughness: .05, metalness: 1 }),
  });
  // extra textures
  FM.net = tex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); let s = 3; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 380; i++) { g.fillStyle = ['#3f4a2a', '#5a5a34', '#6b5a3a', '#2f3a22', '#7a7048'][(q() * 5) | 0]; g.save(); g.translate(q() * w, q() * h); g.rotate(q() * TAU); g.beginPath(); g.ellipse(0, 0, 6 + q() * 10, 3 + q() * 4, 0, 0, TAU); g.fill(); g.restore(); }
    g.strokeStyle = 'rgba(40,40,30,.9)'; g.lineWidth = 1.5; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 16, h); g.stroke(); g.beginPath(); g.moveTo(x + 16, 0); g.lineTo(x, h); g.stroke(); } }, 2, 1);
  FM.netM = new THREE.MeshStandardMaterial({ map: FM.net, transparent: true, alphaTest: .4, side: THREE.DoubleSide, roughness: 1 });
  FM.carbon = tex(128, 128, (g, w, h) => { g.fillStyle = '#16181b'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillStyle = ((x + y) / 8) % 2 ? '#22252a' : '#111316'; g.fillRect(x, y, 8, 8); } }, 6, 6);
  FM.carbonM = new THREE.MeshStandardMaterial({ map: FM.carbon, roughness: .35, metalness: .6 });
  FM.psi = tex(256, 256, (g, w, h) => { const c = w / 2; g.fillStyle = '#f4f0e4'; g.beginPath(); g.arc(c, c, c, 0, TAU); g.fill(); g.strokeStyle = '#b0302a'; g.lineWidth = 16; g.beginPath(); g.arc(c, c, c - 22, Math.PI * .1, Math.PI * .25); g.stroke();
    g.strokeStyle = '#1b1a16'; g.fillStyle = '#1b1a16'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 0; i <= 10; i++) { const a = Math.PI * .75 + i / 10 * Math.PI * 1.5; g.lineWidth = 4; g.beginPath(); g.moveTo(c + Math.cos(a) * (c - 10), c + Math.sin(a) * (c - 10)); g.lineTo(c + Math.cos(a) * (c - 32), c + Math.sin(a) * (c - 32)); g.stroke(); g.font = 'bold 22px Arial'; g.fillText(String(i * 20), c + Math.cos(a) * (c - 56), c + Math.sin(a) * (c - 56)); }
    g.font = 'bold 26px Arial'; g.fillText('PSI', c, c + 60); g.lineWidth = 8; g.strokeStyle = '#555'; g.beginPath(); g.arc(c, c, c - 3, 0, TAU); g.stroke(); });
  // the launcher cab's instrument panel
  FM.panel = tex(512, 256, (g, w, h) => {
    g.fillStyle = '#2c3328'; g.fillRect(0, 0, w, h); let s = 5; const q = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 1200; i++) { g.globalAlpha = .15; g.fillStyle = q() < .5 ? '#3c4538' : '#1e231b'; g.fillRect(q() * w, q() * h, 2, 2); } g.globalAlpha = 1;
    g.strokeStyle = '#11140f'; g.lineWidth = 3; for (const r of [[12, 12, 170, 232], [194, 12, 150, 110], [194, 134, 150, 110], [356, 12, 144, 232]]) g.strokeRect(...r);
    g.fillStyle = '#d8d4c0'; g.font = 'bold 13px monospace'; g.fillText('SALVO', 210, 32); g.fillText('ARM', 372, 32); g.fillText('FUZE', 210, 154); g.fillText('POD L   POD R', 372, 150);
    for (let i = 0; i < 4; i++) { g.fillStyle = '#111'; g.fillRect(214 + i * 32, 52, 16, 40); g.fillStyle = '#ccc'; g.fillRect(216 + i * 32, 54, 12, 16); g.fillStyle = '#d8d4c0'; g.fillText(String(i + 1), 218 + i * 32, 108); }
    for (let i = 0; i < 3; i++) { g.fillStyle = '#222'; g.beginPath(); g.arc(230 + i * 44, 196, 15, 0, TAU); g.fill(); g.strokeStyle = '#aaa'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#d8d4c0'; g.fillRect(229 + i * 44, 182, 2, 12); }
    for (let i = 0; i < 8; i++) { g.fillStyle = i < 6 ? '#3cff6a' : '#552020'; g.beginPath(); g.arc(380 + (i % 4) * 30, 172 + (i >> 2) * 30, 8, 0, TAU); g.fill(); }
    g.fillStyle = '#c8202f'; g.fillRect(380, 52, 60, 60); g.fillStyle = '#ffd040'; g.font = 'bold 12px monospace'; g.fillText('MASTER', 386, 128);
  }, 1, 1);
  // the railgun's holographic readout, redrawn live
  FM.holoC = document.createElement('canvas'); FM.holoC.width = 256; FM.holoC.height = 160; FM.holo = new THREE.CanvasTexture(FM.holoC);
  FM.holoM = new THREE.MeshBasicMaterial({ map: FM.holo, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  FM.radarC = document.createElement('canvas'); FM.radarC.width = 256; FM.radarC.height = 256; FM.radar = new THREE.CanvasTexture(FM.radarC);
  FM.radarM = new THREE.MeshBasicMaterial({ map: FM.radar });
  FM.psiM = new THREE.MeshStandardMaterial({ map: FM.psi, roughness: .3 });
  return FM;
}
// place a hand so that `grip` (in the parent's space) sits in the palm; F = finger direction, B = back-of-hand direction
function fpvGripHand(par, sx, grip, F, B, curl = .92, o = {}) {
  const M = fpvM(), H = fpvHand(sx, o.glove || M.glove, o.cuff || M.cuff, o.sleeve || M.sleeve);
  const Y = F.clone().normalize(), Z = B.clone().sub(Y.clone().multiplyScalar(B.dot(Y))).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); const s = o.s || 1.08; H.scale.setScalar(s);
  H.position.copy(grip).sub(Y.clone().multiplyScalar(.062 * s)).add(Z.clone().multiplyScalar(.032 * s));
  H.userData.grip = [curl, o.spread == null ? .02 : o.spread, o.ball]; par.add(H); return H;
}
function fpvBags(par, cx, cz, Rd, a0, a1, rows, y0, n0 = 14) {
  const M = fpvM(), geo = new THREE.SphereGeometry(1, 14, 8);
  for (let r = 0; r < rows; r++) { const n = n0 + r; for (let i = 0; i <= n; i++) { const a = a0 + (i + (r % 2) * .5) / n * (a1 - a0); if (a > a1 + .01) continue;
    const b = new THREE.Mesh(geo, M.bag); b.scale.set(.3, .11, .16); b.position.set(cx + Math.sin(a) * Rd, y0 + r * .2, cz - Math.cos(a) * Rd); b.rotation.set((R() - .5) * .1, -a, (R() - .5) * .08); b.material = M.bag; par.add(b); } }
}
const along2 = (par, geo, mat, x, y, z0, z1) => mesh(geo, mat, x, y, (z0 + z1) / 2, 1, Math.abs(z1 - z0), 1, Math.PI / 2, 0, 0, par);
function fpvRigFor(kind) {
  const B = FPV_RIGS[kind]; if (!B) return null;
  const M = fpvM(), rig = new THREE.Group(), gun = new THREE.Group(), muzzle = new THREE.Object3D(); rig.add(gun); gun.add(muzzle);
  rig.userData = { kind, gun, muzzle, hands: [], tickers: [] };
  B(rig, gun, muzzle, M);
  rig.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  const pl = new THREE.PointLight(0xffe2b8, .5, 3.2); pl.position.set(0, .4, -.2); rig.add(pl);
  return rig;
}
const FPV_RIGS = {};
// ---------- gatling: a sandbagged nest under camouflage netting ----------
FPV_RIGS.gatling = (rig, gun, mz, M) => {
  const Y0 = -.46;
  fpvBags(rig, 0, .2, 2.1, -.95, .95, 3, -.92, 20);
  fpvBags(rig, 0, .2, 2.0, -1.5, -.95, 4, -.92, 6); fpvBags(rig, 0, .2, 2.0, .95, 1.5, 4, -.92, 6);
  const net = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.2, 12, 4), M.netM); { const p = net.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 1.7) * .12 + Math.cos(p.getY(i) * 3) * .06); net.geometry.computeVertexNormals(); }
  net.position.set(0, 1.18, -1.7); net.rotation.x = -.5; rig.add(net);
  // receiver, feed cover, motor housing and the rotating barrel cluster in a perforated shroud
  mesh(G.box, M.dark, 0, Y0, -1.02, .2, .19, .5, 0, 0, 0, gun);
  mesh(G.box, M.blued, 0, Y0 + .11, -1.0, .19, .03, .44, 0, 0, 0, gun);
  mesh(new THREE.CylinderGeometry(.075, .075, .22, 20), M.gm, 0, Y0, -.74, 1, 1, 1, Math.PI / 2, 0, 0, gun);
  for (let i = 0; i < 8; i++) mesh(G.box, M.blued, Math.cos(i / 8 * TAU) * .078, Y0 + Math.sin(i / 8 * TAU) * .078, -.74, .012, .012, .2, 0, 0, 0, gun);
  const sp = new THREE.Group(); sp.position.set(0, Y0, 0); gun.add(sp); rig.userData.spin = sp;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; along2(sp, new THREE.CylinderGeometry(.026, .03, 1, 14), M.gm, Math.cos(a) * .075, Math.sin(a) * .075, -1.25, -3.3); mesh(new THREE.CircleGeometry(.018, 10), MT.dark, Math.cos(a) * .075, Math.sin(a) * .075, -3.301, 1, 1, 1, 0, Math.PI, 0, sp); }
  for (const z of [-1.3, -2.25, -3.2]) along2(sp, new THREE.CylinderGeometry(.12, .12, 1, 28), M.blued, 0, 0, z, z - .07);
  along2(sp, new THREE.CylinderGeometry(.03, .03, 1, 12), M.dark, 0, 0, -1.25, -3.25);
  const shroud = new THREE.Mesh(new THREE.CylinderGeometry(.14, .14, 1.1, 28, 1, true, Math.PI * .15, Math.PI * 1.1), M.olive); shroud.position.set(0, Y0, -1.85); shroud.rotation.x = Math.PI / 2; gun.add(shroud);
  for (let i = 0; i < 12; i++) mesh(new THREE.CircleGeometry(.014, 8), MT.dark, Math.cos(Math.PI * .3 + (i % 3) * .3) * .101, Y0 + .02 + Math.sin(Math.PI * .3 + (i % 3) * .3) * .06, -1.4 - (i / 3 | 0) * .25, 1, 1, 1, 0, 0, 0, gun);
  mz.position.set(0, Y0, -3.4);
  // ring sight and front bead
  mesh(G.cyl, M.dark, 0, Y0 + .17, -1.15, .012, .14, .012, 0, 0, 0, gun);
  mesh(new THREE.TorusGeometry(.055, .006, 8, 36), M.dark, 0, Y0 + .27, -1.15, 1, 1, 1, 0, 0, 0, gun);
  for (let i = 0; i < 4; i++) mesh(G.box, M.dark, Math.cos(i * Math.PI / 2) * .028, Y0 + .27 + Math.sin(i * Math.PI / 2) * .028, -1.15, i % 2 ? .003 : .05, i % 2 ? .05 : .003, .003, 0, 0, 0, gun);
  mesh(G.cyl, M.dark, 0, Y0 + .1, -2.6, .01, .1, .01, 0, 0, 0, gun); mesh(G.sph, M.brass, 0, Y0 + .155, -2.6, .018, .018, .018, 0, 0, 0, gun);
  // ammo can and a belt of brass rounds feeding in from the left
  mesh(G.box, M.olive, -.5, Y0 - .28, -1.05, .3, .32, .42, 0, 0, 0, gun); mesh(G.box, M.blued, -.5, Y0 - .11, -1.05, .31, .03, .43, 0, 0, 0, gun);
  const cart = new THREE.CylinderGeometry(.009, .009, .085, 8), tip = new THREE.ConeGeometry(.009, .03, 8);
  for (let i = 0; i < 30; i++) { const u = i / 29, x = lerp(-.48, -.1, u), y = Y0 - .12 + Math.sin(u * Math.PI) * -.08 + u * .1; mesh(cart, M.brass, x, y, -1.02, 1, 1, 1, Math.PI / 2, 0, 0, gun); mesh(tip, M.gm, x, y, -1.075, 1, 1, 1, -Math.PI / 2, 0, 0, gun); mesh(G.box, M.dark, x, y, -1.0, .012, .03, .01, 0, 0, 0, gun); }
  // tripod and spade grips with a butterfly trigger
  for (const s of [-1, 1]) { mesh(G.cyl, M.dark, s * .25, -.75, -1.3, .03, .7, .03, -.3, 0, s * .4, gun); mesh(new THREE.CylinderGeometry(.02, .02, .15, 16), M.rubber, s * .11, Y0 + .02, -.66, 1, 1, 1, 0, 0, 0, gun); mesh(G.cyl, M.dark, s * .11, Y0 + .02, -.72, .02, .03, .1, Math.PI / 2, 0, 0, gun); }
  mesh(G.cyl, M.dark, 0, Y0 + .09, -.7, .02, .22, .02, 0, 0, Math.PI / 2, gun);
  const trig = mesh(G.box, M.brass, 0, Y0 + .06, -.66, .08, .01, .035, .2, 0, 0, gun); rig.userData.trig = trig;
  for (const s of [-1, 1]) rig.userData.hands.push(fpvGripHand(gun, s, new THREE.Vector3(s * .11, Y0 + .02, -.66), new THREE.Vector3(-s * .25, 0, -1), new THREE.Vector3(s, .15, 0)));
  // spent brass ejects to the right while firing
  const brass = [], cg = new THREE.CylinderGeometry(.008, .008, .06, 8);
  rig.userData.tickers.push((dt, st) => {
    if (st.firing && R() < dt * 30) { const m = new THREE.Mesh(cg, M.brass); m.position.set(.1, Y0 + .02, -1.0); m.userData.v = new THREE.Vector3(rr(.6, 1.2), rr(.6, 1.2), rr(.1, .4)); rig.add(m); brass.push(m); }
    for (let i = brass.length - 1; i >= 0; i--) { const m = brass[i], v = m.userData.v; v.y -= dt * 6; m.position.addScaledVector(v, dt); m.rotation.x += dt * 20; m.rotation.z += dt * 13; if (m.position.y < -1.2) { rig.remove(m); brass.splice(i, 1); } }
  });
};
// ---------- mortar: a sandbagged pit, the tube, a bomb ready in hand ----------
FPV_RIGS.mortar = (rig, gun, mz, M) => {
  fpvBags(rig, 0, .2, 2.2, -1.1, 1.1, 2, -.95, 18); fpvBags(rig, 0, .2, 2.0, -1.6, -1.1, 3, -.95, 4); fpvBags(rig, 0, .2, 2.0, 1.1, 1.6, 3, -.95, 4);
  mesh(new THREE.CylinderGeometry(.45, .5, .05, 24), M.dark, .55, -.93, -2.0, 1, 1, 1, 0, 0, 0, gun); // base plate
  const tb = new THREE.Group(); tb.position.set(.55, -.9, -2.0); tb.rotation.set(.7, 0, -.08); tb.scale.setScalar(.85); gun.add(tb);
  mesh(new THREE.CylinderGeometry(.075, .08, 1.5, 28), M.olive, 0, .75, 0, 1, 1, 1, 0, 0, 0, tb);
  mesh(new THREE.CylinderGeometry(.088, .088, .08, 28), M.blued, 0, 1.48, 0, 1, 1, 1, 0, 0, 0, tb);
  mesh(new THREE.CircleGeometry(.07, 24), MT.dark, 0, 1.525, 0, 1, 1, 1, -Math.PI / 2, 0, 0, tb);
  mesh(new THREE.CylinderGeometry(.11, .11, .06, 24), M.blued, 0, .1, 0, 1, 1, 1, 0, 0, 0, tb);
  const m0 = new THREE.Object3D(); m0.position.set(0, 1.55, 0); tb.add(m0); rig.userData.muzzle = m0;
  // bipod with elevating screw, traverse crank and a collimator sight
  const bp = new THREE.Group(); bp.position.set(.55, -.45, -2.5); gun.add(bp);
  for (const s of [-1, 1]) mesh(G.cyl, M.blued, s * .2, -.28, .05, .022, .6, .022, .15, 0, s * .35, bp);
  mesh(G.cyl, M.gm, 0, -.05, 0, .03, .35, .03, 0, 0, 0, bp); mesh(new THREE.TorusGeometry(.06, .008, 8, 24), M.blued, .12, -.12, .08, 1, 1, 1, 0, Math.PI / 2, 0, bp);
  const crank = new THREE.Group(); crank.position.set(.12, -.12, .08); bp.add(crank); mesh(G.box, M.blued, 0, .05, 0, .01, .1, .01, 0, 0, 0, crank); mesh(G.cyl, M.wood, .02, .1, 0, .015, .05, .015, 0, 0, Math.PI / 2, crank); rig.userData.ew = crank;
  mesh(G.box, M.olive, .1, -.38, -1.15, .1, .09, .14, 0, 0, 0, gun); mesh(new THREE.CircleGeometry(.03, 16), new THREE.MeshBasicMaterial({ color: 0x5aff7a }), .1, -.38, -1.079, 1, 1, 1, 0, 0, 0, gun);
  mesh(G.cyl, M.dark, .1, -.31, -1.15, .02, .06, .02, 0, 0, 0, gun);
  // open crate of bombs on the left
  mesh(G.box, M.wood, -.62, -.72, -1.15, .42, .16, .5, 0, 0, 0, gun);
  const bomb = () => { const g = new THREE.Group(); mesh(new THREE.LatheGeometry([[0, 0], [.03, .01], [.045, .06], [.045, .13], [.03, .2], [.012, .23], [0, .235]].map(p => new THREE.Vector2(p[0], p[1])), 18), M.olive, 0, 0, 0, 1, 1, 1, 0, 0, 0, g); mesh(G.cyl, M.dark, 0, -.04, 0, .025, .08, .025, 0, 0, 0, g); for (let i = 0; i < 4; i++) mesh(G.box, M.dark, 0, -.06, 0, .07, .05, .004, 0, i * Math.PI / 4, 0, g); mesh(G.cyl, M.brass, 0, .23, 0, .014, .02, .014, 0, 0, 0, g); return g; };
  for (let i = 0; i < 6; i++) { const b = bomb(); b.position.set(-.76 + (i % 3) * .1, -.66, -1.02 - (i / 3 | 0) * .2); b.rotation.x = -Math.PI / 2 + .25; gun.add(b); }
  // right hand holds the next bomb over the tube, left hand steadies the bipod leg
  const held = bomb(); held.position.set(.3, -.47, -1.0); held.rotation.set(-.4, 0, .2); gun.add(held); rig.userData.held = held;
  rig.userData.hands.push(fpvGripHand(gun, 1, new THREE.Vector3(.3, -.4, -1.0), new THREE.Vector3(-.2, -.15, -1), new THREE.Vector3(.3, 1, .1), .7, { ball: true, spread: .1 }));
  rig.userData.hands.push(fpvGripHand(gun, -1, new THREE.Vector3(-.12, -.42, -1.0), new THREE.Vector3(.2, .1, -1), new THREE.Vector3(-1, .3, 0), .85));
  rig.userData.tickers.push((dt, st) => { held.visible = st.ready; });
};
// ---------- rockets: the launcher cab, its panel and radar, a firing stick ----------
FPV_RIGS.rocket = (rig, gun, mz, M) => {
  const cab = matC(0x3d4636, { roughness: .7, metalness: .3 });
  // windscreen frame and roof
  for (const s of [-1, 1]) mesh(G.box, cab, s * 1.12, .05, -1.35, .14, 1.9, .12, 0, 0, s * -.12, rig);
  mesh(G.box, cab, 0, .82, -1.3, 2.6, .16, .4, 0, 0, 0, rig); mesh(G.box, cab, 0, .62, -1.38, 2.4, .05, .05, 0, 0, 0, rig);
  mesh(G.box, cab, 0, -.38, -1.5, 2.6, .06, .1, 0, 0, 0, rig);
  for (let i = 0; i < 3; i++) mesh(G.box, M.dark, -.7 + i * .7, .66, -1.35, .02, .1, .02, 0, 0, 0, rig);
  
  // dashboard with the instrument panel texture
  mesh(G.box, cab, 0, -.6, -1.0, 2.4, .4, .7, 0, 0, 0, rig);
  const pn = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .55), new THREE.MeshStandardMaterial({ map: fpvM().panel, roughness: .6 })); pn.position.set(-.35, -.38, -.82); pn.rotation.x = -.95; rig.add(pn);
  // radar CRT
  mesh(G.box, M.dark, .5, -.34, -.86, .34, .3, .16, -.5, 0, 0, rig);
  const scr = new THREE.Mesh(new THREE.CircleGeometry(.12, 32), M.radarM); scr.position.set(.5, -.31, -.775); scr.rotation.x = -.5; rig.add(scr);
  mesh(new THREE.TorusGeometry(.125, .012, 8, 32), M.dark, .5, -.31, -.773, 1, 1, 1, -.5, 0, 0, rig);
  // toggle switches with a flipped-up red safety cover
  for (let i = 0; i < 4; i++) { mesh(G.cyl, M.gm, -.7 + i * .08, -.36, -.74, .008, .05, .008, -.6, 0, 0, rig); }
  const cover = mesh(G.box, M.red, -.18, -.33, -.78, .06, .004, .08, -1.6, 0, 0, rig);
  // rocket pods outside the screen, tubes and noses visible
  for (const s of [-1, 1]) { const pod = new THREE.Group(); pod.position.set(s * 2.3, -.55, -3.6); pod.scale.setScalar(.8); gun.add(pod);
    mesh(G.box, cab, 0, 0, 0, .7, .7, 2.2, 0, 0, 0, pod);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const px = (a - 1) * .2, py = (b - 1) * .2; mesh(new THREE.CylinderGeometry(.085, .085, .04, 18, 1, true), M.dark, px, py, 1.1, 1, 1, 1, Math.PI / 2, 0, 0, pod); mesh(new THREE.CircleGeometry(.08, 18), MT.dark, px, py, 1.09, 1, 1, 1, 0, 0, 0, pod); mesh(new THREE.ConeGeometry(.05, .08, 14, 1, true), M.gm, px, py, 1.02, 1, 1, 1, -Math.PI / 2, 0, 0, pod); } }
  mz.position.set(0, -.2, -3.6);
  // firing stick in the right hand, left hand on the arming panel
  const st = new THREE.Group(); st.position.set(.28, -.5, -.66); gun.add(st);
  mesh(new THREE.CylinderGeometry(.05, .06, .03, 20), M.dark, 0, 0, 0, 1, 1, 1, 0, 0, 0, st);
  mesh(new THREE.CylinderGeometry(.018, .022, .17, 16), M.rubber, 0, .1, 0, 1, 1, 1, .15, 0, 0, st);
  mesh(G.sph, M.rubber, 0, .19, -.01, .05, .05, .05, 0, 0, 0, st); mesh(G.box, M.red, 0, .2, -.035, .02, .015, .02, 0, 0, 0, st);
  const trig = mesh(G.box, M.dark, 0, .14, -.03, .015, .03, .012, 0, 0, 0, st); rig.userData.trig = trig;
  rig.userData.hands.push(fpvGripHand(st, 1, new THREE.Vector3(0, .11, 0), new THREE.Vector3(-.4, 0, -1), new THREE.Vector3(1, .1, 0)));
  rig.userData.hands.push(fpvGripHand(rig, -1, new THREE.Vector3(-.3, -.36, -.74), new THREE.Vector3(.1, .2, -1), new THREE.Vector3(0, .9, .3), .35, { spread: .08 }));
  rig.userData.tickers.push((dt, s) => { cover.rotation.x = s.firing ? -1.6 : -1.75; fpvRadar(); });
};
function fpvRadar() {
  FM.radarT = (FM.radarT || 0) + .016; if ((FM.rf = (FM.rf || 0) + 1) % 3) return;
  const c = FM.radarC, g = c.getContext('2d'), w = c.width, r = w / 2, a = FM.radarT * 2.2;
  g.fillStyle = 'rgba(0,18,6,.25)'; g.fillRect(0, 0, w, w); g.strokeStyle = 'rgba(80,255,120,.35)'; g.lineWidth = 1; for (const k of [.33, .66, .99]) { g.beginPath(); g.arc(r, r, r * k, 0, TAU); g.stroke(); }
  g.beginPath(); g.moveTo(r, 0); g.lineTo(r, w); g.moveTo(0, r); g.lineTo(w, r); g.stroke();
  const gr = g.createConicGradient ? g.createConicGradient(a, r, r) : null; if (gr) { gr.addColorStop(0, 'rgba(90,255,130,.6)'); gr.addColorStop(.08, 'rgba(90,255,130,0)'); gr.addColorStop(1, 'rgba(90,255,130,0)'); g.fillStyle = gr; g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill(); }
  const gp = BASE.gun ? BASE.gun.g.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3();
  g.fillStyle = '#9cff9c'; for (const b of boats) { if (b.dead) continue; const dx = b.x - gp.x, dz = b.z - gp.z, d = Math.hypot(dx, dz); if (d > 300) continue; const ang = Math.atan2(dx, dz) - FPV.yaw; const px = r - Math.sin(ang) * d / 300 * r, py = r - Math.cos(ang) * d / 300 * r; g.beginPath(); g.arc(px, py, b.T.boss ? 5 : 3, 0, TAU); g.fill(); }
  FM.radar.needsUpdate = true;
}
// ---------- railgun: a dark console, glowing capacitor tubes and holo readouts ----------
FPV_RIGS.rail = (rig, gun, mz, M) => {
  const Yb = -.4, glow = new THREE.MeshStandardMaterial({ color: 0x203040, emissive: 0x3ab8ff, emissiveIntensity: .5, roughness: .3, metalness: .8 }); rig.userData.glow = glow;
  mesh(G.box, M.carbonM, 0, -.72, -1.0, 2.4, .5, .9, 0, 0, 0, rig);
  for (const s of [-1, 1]) { mesh(G.box, M.carbonM, s * .75, -.4, -1.15, .5, .25, .5, 0, s * .3, 0, rig); mesh(G.box, glow, s * .75, -.27, -1.0, .45, .01, .02, 0, s * .3, 0, rig); }
  mesh(G.box, glow, 0, -.465, -.56, 2.2, .01, .02, 0, 0, 0, rig);
  // twin rails with coil rings, a breech block and a plasma lens at the muzzle
  mesh(G.box, M.carbonM, 0, Yb, -1.1, .28, .24, .5, 0, 0, 0, gun);
  for (const s of [-1, 1]) mesh(G.box, M.gm, 0, Yb + s * .085, -3.2, .1, .035, 4.2, 0, 0, 0, gun);
  for (let z = -1.5; z > -5.2; z -= .3) mesh(new THREE.TorusGeometry(.12, .018, 10, 28), glow, 0, Yb, z, 1, 1, 1, 0, 0, 0, gun);
  mesh(new THREE.TorusGeometry(.16, .03, 12, 32), M.carbonM, 0, Yb, -5.3, 1, 1, 1, 0, 0, 0, gun);
  mz.position.set(0, Yb, -5.4);
  // capacitor tubes either side, fluid glows with the charge
  const fluid = new THREE.MeshBasicMaterial({ color: 0x3ab8ff, transparent: true, opacity: .8 }); rig.userData.fluid = fluid;
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const x = s * (.42 + i * .13);
    mesh(new THREE.CylinderGeometry(.045, .045, .3, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0xaaddff, roughness: .05, metalness: .1, transparent: true, opacity: .35 }), x, -.32, -1.05, 1, 1, 1, 0, 0, 0, rig);
    const f = mesh(new THREE.CylinderGeometry(.035, .035, .28, 14), fluid, x, -.32, -1.05, 1, 1, 1, 0, 0, 0, rig); f.userData.base = -.46; rig.userData.tubes = (rig.userData.tubes || []).concat(f);
    for (const y of [-.47, -.17]) mesh(new THREE.CylinderGeometry(.052, .052, .03, 18), M.gm, x, y, -1.05, 1, 1, 1, 0, 0, 0, rig); }
  // holographic readouts
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.PlaneGeometry(.42, .26), M.holoM); h.position.set(s * .55, -.05, -1.0); h.rotation.y = -s * .45; rig.add(h); }
  // tactical pistol grips, black gloves
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.02, .024, .14, 14), M.rubber, s * .16, Yb + .04, -.68, 1, 1, 1, .2, 0, 0, gun); mesh(G.box, M.carbonM, s * .1, Yb + .12, -.74, .14, .03, .12, 0, 0, 0, gun);
    rig.userData.hands.push(fpvGripHand(gun, s, new THREE.Vector3(s * .16, Yb + .04, -.68), new THREE.Vector3(-s * .3, 0, -1), new THREE.Vector3(s, .2, 0), .92, { glove: M.tglove, cuff: M.tcuff, sleeve: M.tsleeve })); }
  // plasma crackle between the rails when charged
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(30 * 3), 3)); const arc = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .9, blending: THREE.AdditiveBlending })); gun.add(arc);
  rig.userData.tickers.push((dt, st) => {
    const ch = st.charge; fluid.opacity = .3 + ch * .6; for (const f of rig.userData.tubes) { f.scale.y = Math.max(.05, ch); f.position.y = -.46 + .14 * Math.max(.05, ch); }
    arc.visible = ch > .95 && R() < .8; if (arc.visible) { const p = lg.attributes.position; for (let i = 0; i < 30; i++) { const u = i / 29; p.setXYZ(i, rr(-.05, .05), Yb + (i % 2 ? .07 : -.07) * (R() < .7 ? 1 : -.4), -1.4 - u * 3.6); } p.needsUpdate = true; }
    if ((FM.hf = (FM.hf || 0) + 1) % 4) return; const c = FM.holoC, g = c.getContext('2d'); g.clearRect(0, 0, 256, 160); g.strokeStyle = '#5fd0ff'; g.fillStyle = '#5fd0ff'; g.lineWidth = 2; g.strokeRect(4, 4, 248, 152);
    g.font = 'bold 16px monospace'; g.fillText('CAPACITOR ' + Math.round(ch * 100) + '%', 14, 28); g.fillRect(14, 40, 228 * ch, 14); g.strokeRect(14, 40, 228, 14);
    g.font = '13px monospace'; g.fillText('FIELD ' + (ch > .95 ? 'STABLE' : 'CHARGING'), 14, 80); g.fillText('VEL 7.4 km/s', 14, 100); g.fillText('TGT ' + (AIM.ok ? Math.round(Math.hypot(AIM.x, AIM.z) * 9) + ' m' : '----'), 14, 120);
    for (let i = 0; i < 24; i++) g.fillRect(150 + i * 4, 140 - Math.abs(Math.sin(FPV.t * 3 + i * .5)) * 50 * ch, 2, 2 + Math.abs(Math.sin(FPV.t * 3 + i * .5)) * 50 * ch);
    FM.holo.needsUpdate = true;
  });
};
// ---------- water cannon: a fire-monitor platform with a brass nozzle and gauges ----------
FPV_RIGS.water = (rig, gun, mz, M) => {
  const Yb = -.38;
  // deck grating and yellow safety railing
  for (let i = 0; i < 14; i++) mesh(G.box, M.dark, -1.3 + i * .2, -.95, -1.2, .03, .03, 1.6, 0, 0, 0, rig);
  for (const y of [-.38, -.62]) mesh(new THREE.CylinderGeometry(.025, .025, 3.4, 12), M.yellow, 0, y, -1.75, 1, 1, 1, 0, 0, Math.PI / 2, rig);
  for (let i = 0; i < 5; i++) mesh(new THREE.CylinderGeometry(.025, .025, .6, 12), M.yellow, -1.4 + i * .7, -.65, -1.75, 1, 1, 1, 0, 0, 0, rig);
  // monitor: swivel, elbow, tapered brass barrel, stream shaper tip
  mesh(new THREE.CylinderGeometry(.12, .14, .3, 24), M.red, 0, Yb - .34, -1.15, 1, 1, 1, 0, 0, 0, gun);
  mesh(new THREE.SphereGeometry(.13, 24, 16), M.brass, 0, Yb - .12, -1.15, 1, 1, 1, 0, 0, 0, gun);
  mesh(new THREE.TorusGeometry(.13, .055, 14, 24, Math.PI / 2), M.brass, 0, Yb, -1.28, 1, 1, 1, 0, Math.PI / 2, Math.PI, gun);
  along2(gun, new THREE.CylinderGeometry(.045, .075, 1, 28), M.brass, 0, Yb, -1.28, -2.9);
  for (const z of [-1.5, -2.0, -2.6]) along2(gun, new THREE.CylinderGeometry(.08, .08, 1, 24), M.brass, 0, Yb, z, z - .04);
  along2(gun, new THREE.CylinderGeometry(.06, .05, 1, 24), M.rubber, 0, Yb, -2.9, -3.05);
  mz.position.set(0, Yb, -3.1);
  // tiller bar with two handles
  mesh(G.cyl, M.brass, 0, Yb + .02, -.9, .025, .5, .025, Math.PI / 2, 0, 0, gun);
  mesh(new THREE.CylinderGeometry(.018, .018, .5, 14), M.brass, 0, Yb + .02, -.66, 1, 1, 1, 0, 0, Math.PI / 2, gun);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.024, .024, .11, 14), M.rubber, s * .19, Yb + .02, -.66, 1, 1, 1, 0, 0, Math.PI / 2, gun);
    rig.userData.hands.push(fpvGripHand(gun, s, new THREE.Vector3(s * .19, Yb + .02, -.66), new THREE.Vector3(0, -.15, -1), new THREE.Vector3(0, 1, -.15), .9, { glove: M.oilskin, cuff: M.oilskin, sleeve: M.oilskin })); }
  // manifold with pressure gauges and red wheel valves
  mesh(G.cyl, M.brass, .62, -.58, -1.05, .07, .6, .07, 0, 0, Math.PI / 2, rig);
  const needles = [];
  for (const [x, y] of [[.5, -.36], [.78, -.38]]) { mesh(new THREE.CylinderGeometry(.075, .075, .04, 28), M.brass, x, y, -1.0, 1, 1, 1, Math.PI / 2 - .3, 0, 0, rig); const f = mesh(new THREE.CircleGeometry(.066, 28), M.psiM, x, y + .006, -.978, 1, 1, 1, -.3, 0, 0, rig);
    const n = new THREE.Group(); n.position.set(x, y + .007, -.975); n.rotation.x = -.3; rig.add(n); mesh(G.box, M.red, 0, .025, 0, .004, .05, .002, 0, 0, 0, n); needles.push(n); mesh(G.cyl, M.brass, x, y - .12, -1.03, .02, .14, .02, 0, 0, 0, rig); }
  for (const x of [-.55, -.8]) { mesh(new THREE.TorusGeometry(.07, .012, 8, 24), M.red, x, -.55, -1.0, 1, 1, 1, -.3, 0, 0, rig); for (let i = 0; i < 4; i++) mesh(G.box, M.red, x, -.55, -1.0, .13, .012, .012, -.3, 0, i * Math.PI / 4, rig); mesh(G.cyl, M.brass, x, -.7, -1.04, .03, .3, .03, 0, 0, 0, rig); }
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, Yb - .48, -1.15), new THREE.Vector3(.1, -1.0, -1.0), new THREE.Vector3(.7, -1.05, -.5), new THREE.Vector3(1.3, -.9, -.1)]), 30, .075, 14), matC(0xb02818, { roughness: .8 })); rig.add(hose);
  rig.userData.tickers.push((dt, st) => { const p = st.firing ? 1 : .35; for (const n of needles) n.rotation.z = lerp(n.rotation.z, -(-Math.PI * .75 + p * Math.PI * 1.3) - Math.PI / 2 + Math.PI / 2 + rr(-.03, .03) * p, dt * 6); });
};
// ---------- trebuchet: the timber frame, axle, throwing arm and a crate in the sling ----------
FPV_RIGS.treb = (rig0, gun, mz, M) => {
  const rig = new THREE.Group(); rig.position.x = 1.75; // the frame stands to your right, so the view down the range is clear rig0.add(rig); rig.userData = rig0.userData;
  for (const s of [-1, 1]) { // A-frame uprights
    mesh(G.box, M.oak, s * 1.0, .1, -1.9, .18, 2.6, .18, -.12, 0, s * .1, rig); mesh(G.box, M.oak, s * 1.05, .1, -1.1, .18, 2.6, .18, .25, 0, s * .1, rig);
    mesh(G.box, M.oak, s * 1.0, -.85, -1.5, .2, .2, 1.8, 0, 0, 0, rig); for (const y of [-.5, .1]) mesh(G.box, M.oak, s * 1.02, y, -1.5, .12, .12, 1.1, 0, 0, 0, rig);
    for (let i = 0; i < 4; i++) mesh(G.cyl, MT.iron, s * 1.11, -.85 + i * .35, -1.5 + (i % 2 ? .3 : -.3), .05, .04, .05, 0, 0, Math.PI / 2, rig);
  }
  mesh(new THREE.CylinderGeometry(.09, .09, 2.3, 18), M.oak, 0, .78, -1.5, 1, 1, 1, 0, 0, Math.PI / 2, rig); // axle
  const arm = new THREE.Group(); arm.position.set(0, .78, -1.5); rig.add(arm); rig.userData.arm = arm;
  mesh(G.box, M.oak, 0, -.9, .45, .16, 2.1, .16, -.45, 0, 0, arm); // long arm swept back toward the gunner
  for (let i = 0; i < 4; i++) mesh(G.box, MT.iron, 0, -.4 - i * .4, .2 + i * .18, .18, .04, .18, -.45, 0, 0, arm);
  mesh(G.box, M.oak, 0, .45, -.25, .22, .8, .22, -.45, 0, 0, arm); // short end with the counterweight box
  const cw = new THREE.Group(); cw.position.set(0, .9, -.5); arm.add(cw); mesh(G.box, M.wood, 0, 0, 0, .6, .42, .42, 0, 0, 0, cw); for (let i = 0; i < 6; i++) mesh(G.rock, matC(0x8a8478, { roughness: .95 }), -.2 + (i % 3) * .2, .22, -.1 + (i >> 1 & 1) * .2, .16, .12, .16, 0, i, 0, cw);
  // sling and a crate of tea at rest on the ground, right in front of you
  const crate = new THREE.Group(); crate.position.set(0, -.78, -.7); rig.add(crate); rig.userData.crate = crate;
  mesh(G.box, M.wood, 0, 0, 0, .34, .26, .28, 0, .2, 0, crate); for (const y of [-.1, .1]) mesh(G.box, M.oak, 0, y, 0, .35, .03, .29, 0, .2, 0, crate);
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1), new THREE.MeshStandardMaterial({ map: FPV_TX.sten('TEA'), transparent: true })); lbl.position.set(.02, 0, .145); lbl.rotation.y = .2; crate.add(lbl);
  const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, -.74, -.65), new THREE.Vector3(0, -.5, -.4), new THREE.Vector3(0, -.35, -.62)]), 16, .008, 6), M.rope); rig.add(rope); rig.userData.rope = rope;
  // release lever and trigger rope in the right hand
  const lv = new THREE.Group(); lv.position.set(.3, -.62, -.72); rig0.add(lv); mesh(G.box, M.oak, 0, .14, 0, .04, .3, .04, .2, 0, 0, lv); mesh(G.cyl, MT.iron, 0, 0, 0, .06, .08, .06, 0, 0, Math.PI / 2, lv); rig.userData.trig = lv;
  rig.userData.hands.push(fpvGripHand(lv, 1, new THREE.Vector3(0, .24, .03), new THREE.Vector3(-1, 0, -.3), new THREE.Vector3(0, .3, 1)));
  rig.userData.hands.push(fpvGripHand(rig0, -1, new THREE.Vector3(-.3, -.55, -1.0), new THREE.Vector3(.1, -.2, -1), new THREE.Vector3(-.3, 1, 0), .5, { spread: .08 }));
  mz.position.set(0, 1.4, -2.4);
  rig.userData.tickers.push((dt, st) => { // the arm whips over when it throws and winds back while reloading
    const f = st.rel; const a = f < .12 ? f / .12 * 1.7 : 1.7 * (1 - clamp((f - .12) / .35, 0, 1));
    arm.rotation.x = a; crate.visible = rope.visible = a < .05;
  });
};
// ---------- harpoon: a whaler's bow gun on a pedestal, rope in a tub ----------
FPV_RIGS.harp = (rig, gun, mz, M) => {
  const Yb = -.33;
  for (let i = 0; i < 12; i++) mesh(G.box, M.wood, -1.6 + i * .28, -.97, -1.6, .26, .04, 2.4, 0, 0, 0, rig); // deck planks
  for (const s of [-1, 1]) { const len = 2.3, a = s * .55; const cx = s * .7, cz = -2.4; mesh(G.box, M.oak, cx, -.62, cz, .12, .7, len, 0, a, 0, rig); mesh(G.box, M.brass, cx, -.25, cz, .16, .04, len, 0, a, 0, rig); }
  mesh(G.box, M.oak, 0, -.4, -3.3, .25, 1.1, .25, 0, 0, 0, rig); // stem post
  mesh(new THREE.CylinderGeometry(.09, .14, .7, 20), M.dark, 0, -.7, -1.25, 1, 1, 1, 0, 0, 0, gun);
  mesh(new THREE.CylinderGeometry(.13, .13, .05, 24), M.brass, 0, -.36, -1.25, 1, 1, 1, 0, 0, 0, gun);
  for (const s of [-1, 1]) mesh(G.box, M.dark, s * .1, -.27, -1.25, .03, .16, .12, 0, 0, 0, gun); // yoke
  along2(gun, new THREE.CylinderGeometry(.07, .085, 1, 28), M.dark, 0, Yb, -.95, -2.2);
  along2(gun, new THREE.CylinderGeometry(.095, .095, 1, 28), M.brass, 0, Yb, -1.15, -1.22);
  along2(gun, new THREE.CylinderGeometry(.09, .09, 1, 28), M.dark, 0, Yb, -2.1, -2.22);
  // the harpoon: shaft, flukes and the grenade head
  const hp = new THREE.Group(); hp.position.set(0, Yb, -2.2); gun.add(hp); rig.userData.harp = hp;
  along2(hp, new THREE.CylinderGeometry(.022, .022, 1, 10), M.gm, 0, 0, 0, -.7);
  mesh(new THREE.ConeGeometry(.05, .28, 16), M.gm, 0, 0, -.82, 1, 1, 1, -Math.PI / 2, 0, 0, hp);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4, f = mesh(G.box, M.gm, Math.cos(a) * .05, Math.sin(a) * .05, -.62, .012, .012, .2, 0, 0, 0, hp); f.rotation.set(Math.sin(a) * .5, -Math.cos(a) * .5, 0); }
  mz.position.set(0, Yb, -3.1);
  // pistol-grip tiller and the rope tub
  mesh(G.cyl, M.dark, 0, Yb - .04, -.75, .025, .45, .025, Math.PI / 2, 0, 0, gun);
  mesh(new THREE.CylinderGeometry(.022, .026, .14, 14), M.oak, .02, Yb - .12, -.56, 1, 1, 1, .3, 0, 0, gun);
  const trig = mesh(G.box, M.brass, .02, Yb - .07, -.61, .012, .04, .02, 0, 0, 0, gun); rig.userData.trig = trig;
  rig.userData.hands.push(fpvGripHand(gun, 1, new THREE.Vector3(.02, Yb - .12, -.56), new THREE.Vector3(-.5, 0, -1), new THREE.Vector3(1, .2, 0)));
  mesh(new THREE.CylinderGeometry(.3, .26, .3, 24, 1, true), M.wood, -.75, -.82, -1.05, 1, 1, 1, 0, 0, 0, rig);
  for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.22 - i * .03, .025, 8, 30), M.rope, -.75, -.7 + i * .02, -1.05, 1, 1, 1, Math.PI / 2, 0, 0, rig);
  const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.7, -.68, -1.1), new THREE.Vector3(-.4, -.55, -1.6), new THREE.Vector3(-.05, Yb - .03, -2.3)]), 20, .01, 6), M.rope); rig.add(line);
  rig.userData.tickers.push((dt, st) => { hp.visible = line.visible = st.ready; });
};
