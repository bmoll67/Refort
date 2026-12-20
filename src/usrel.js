const USHD = false; // the realistic statesman remodel was tried for V4 and turned down: the original model stays
// ================= the special relationship (every 3 waves) and the nuke =================
// An original cartoon: an elderly American statesman in his late 70s. Blonde wig, wrinkles, pot belly, mouth wide open.
const USR = { built: false };
function usSkinTex() {
  // colour map in sphere UV space: front of the face is at u = .25 (canvas x = 256 of 1024), v grows downward
  const W = 1024, H = 512, FX = 256;
  const col = tex(W, H, (c) => {
    c.fillStyle = '#e2a47c'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < .5 ? '120,60,40' : '255,230,210'},${R() * .05})`; c.fillRect(R() * W, R() * H, 2, 2); }
    const blob = (x, y, rx, ry, col) => { const g = c.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry)); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.translate(x, y); c.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); c.translate(-x, -y); c.fillStyle = g; c.beginPath(); c.arc(x, y, Math.max(rx, ry), 0, TAU); c.fill(); c.restore(); };
    // ruddy cheeks and nose, darker eye sockets, under-eye bags, age spots on the forehead and temples
    for (const s of [-1, 1]) { blob(FX + s * 62, 300, 50, 34, 'rgba(220,90,80,.35)'); blob(FX + s * 46, 238, 30, 16, 'rgba(110,50,50,.28)'); blob(FX + s * 46, 262, 28, 12, 'rgba(120,70,80,.25)'); }
    blob(FX, 300, 26, 22, 'rgba(225,95,85,.3)');
    for (let i = 0; i < 34; i++) blob(FX + rr(-130, 130), rr(110, 210), rr(3, 8), rr(3, 7), `rgba(150,90,50,${rr(.18, .4)})`);
    // wrinkle lines darkened into the colour too
    c.strokeStyle = 'rgba(120,60,40,.35)'; c.lineWidth = 2; usWrinkles(c, FX);
  });
  const bump = tex(W, H, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 16000; i++) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.06)' : 'rgba(255,255,255,.05)'; c.fillRect(R() * W, R() * H, 1.5, 1.5); } // pores
    c.filter = 'blur(1.4px)'; c.strokeStyle = 'rgba(0,0,0,.85)'; c.lineWidth = 3.2; usWrinkles(c, FX); c.filter = 'none'; });
  col.wrapS = bump.wrapS = THREE.ClampToEdgeWrapping; col.repeat.set(1, 1); bump.repeat.set(1, 1);
  return { col, bump };
}
function usWrinkles(c, FX) {
  const L = (pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); c.stroke(); };
  // forehead: four long, slightly wavy lines
  for (let k = 0; k < 4; k++) { const y = 150 + k * 17; L([FX - 110 + k * 8, y + 6, FX - 50, y - 6, FX, y + 2, FX + 50, y + 9, FX + 110 - k * 8, y]); }
  // frown lines between the brows
  for (const s of [-1, 1]) L([FX + s * 8, 202, FX + s * 12, 214, FX + s * 9, 226]);
  for (const s of [-1, 1]) {
    // crow's feet fanning from the outer corner of each eye
    for (let k = -2; k <= 2; k++) L([FX + s * 78, 246 + k * 3, FX + s * 92, 246 + k * 7, FX + s * 104, 244 + k * 12]);
    // bags: two arcs under each eye
    L([FX + s * 24, 262, FX + s * 46, 276, FX + s * 70, 260]); L([FX + s * 26, 272, FX + s * 48, 288, FX + s * 72, 270]);
    // deep nasolabial folds from the nose down past the mouth corners, and marionette lines to the jowls
    L([FX + s * 24, 286, FX + s * 44, 318, FX + s * 50, 352]); L([FX + s * 52, 356, FX + s * 56, 378, FX + s * 52, 398]);
    // cheek creases and neck rings
    L([FX + s * 80, 300, FX + s * 88, 330, FX + s * 82, 360]);
  }
  for (let k = 0; k < 3; k++) L([FX - 70, 430 + k * 18, FX, 440 + k * 18, FX + 70, 430 + k * 18]);
}
// unit-sphere direction → deformed head surface (head-local metres)
const US_HS = .134;
function usHeadAt(x, y, z) {
  const g = (cx, cy, cz, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (s * s));
  let r = 1;
  r += .15 * g(.55, -.55, .55, .34) + .15 * g(-.55, -.55, .55, .34); // jowls
  r += .07 * g(0, -.86, .45, .3); // chin
  r += .12 * g(0, -.92, .1, .34); // double chin
  r += .06 * g(.5, -.12, .76, .28) + .06 * g(-.5, -.12, .76, .28); // cheeks
  r += .05 * g(.32, .24, .9, .2) + .05 * g(-.32, .24, .9, .2); // brow ridge
  r -= .07 * g(.33, .08, .92, .16) + .07 * g(-.33, .08, .92, .16); // eye sockets
  r -= .03 * g(.78, .28, .4, .25) + .03 * g(-.78, .28, .4, .25); // temples
  if (z > 0) for (const s of [-1, 1]) { const ax = s * .2, ay = -.08, bx = s * .38, by = -.46, t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); const d = Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t); r -= .028 * Math.exp(-d * d / .0035) * z; }
  let X = x * .84 * r, Y = y * r, Z = z * .92 * r;
  if (y < -.1) X *= 1 + .22 * Math.min(1, (-y - .1) / .5); // a heavier lower face
  if (z < 0) Z *= 1.06;
  return new THREE.Vector3(X * US_HS, Y * US_HS * 1.08, Z * US_HS);
}
const US_MOUTH = { x: 0, y: -.46, rx: .34, ry: .24 };
function usMouthDir() { const y = US_MOUTH.y; return new THREE.Vector3(0, y, Math.sqrt(1 - y * y)); }
function makeUSMan() {
  const g = new THREE.Group(), U = g.userData = {};
  const sk = usSkinTex();
  const skin = new THREE.MeshStandardMaterial({ map: sk.col, bumpMap: sk.bump, bumpScale: .0022, roughness: .62 });
  const skinP = new THREE.MeshStandardMaterial({ color: 0xdf9f78, roughness: .6 });
  const suitT = tex(1024, 512, (c) => {
    c.fillStyle = '#1b2440'; c.fillRect(0, 0, 1024, 512);
    for (let x = 0; x < 1024; x += 9) { c.fillStyle = 'rgba(255,255,255,.035)'; c.fillRect(x, 0, 1, 512); } // pinstripes
    for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(0,0,0,${R() * .08})`; c.fillRect(R() * 1024, R() * 512, 2, 2); }
    // the jacket opens in a V over a white shirt; the tie runs down the middle and disappears under the buttoned belly
    const cx = 512; c.fillStyle = '#f3f1ea'; c.beginPath(); c.moveTo(cx - 92, 0); c.lineTo(cx + 92, 0); c.lineTo(cx + 8, 292); c.lineTo(cx - 8, 292); c.closePath(); c.fill();
    c.fillStyle = 'rgba(0,0,0,.08)'; for (let k = 0; k < 6; k++) c.fillRect(cx - 70 + k * 26, 0, 2, 200);
    // tie: navy with small white stars, widening toward the tip
    c.fillStyle = '#1f3b8f'; c.beginPath(); c.moveTo(cx - 16, 10); c.lineTo(cx + 16, 10); c.lineTo(cx + 26, 290); c.lineTo(cx, 312); c.lineTo(cx - 26, 290); c.closePath(); c.fill();
    c.fillStyle = '#fff'; for (let y = 30; y < 290; y += 22) for (let k = -1; k <= 1; k++) { const sx = cx + k * 11 + (y % 44 ? 5 : 0); if (Math.abs(sx - cx) < 10 + y * .05) usStar(c, sx, y, 3.4); }
    // lapels: darker satin facing along the V, with stitched edges
    c.lineWidth = 26; c.strokeStyle = '#141b33'; c.beginPath(); c.moveTo(cx - 104, 0); c.lineTo(cx - 14, 300); c.moveTo(cx + 104, 0); c.lineTo(cx + 14, 300); c.stroke();
    c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(cx - 92, 0); c.lineTo(cx - 6, 300); c.moveTo(cx + 92, 0); c.lineTo(cx + 6, 300); c.stroke();
    // strain lines pulling out from the buttons across the belly
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; for (const y of [330, 400]) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(cx + s * 8, y); c.quadraticCurveTo(cx + s * (50 + k * 20), y - 20 + k * 18, cx + s * (110 + k * 26), y - 30 + k * 26); c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, 300); c.lineTo(cx, 512); c.stroke();
    // flag pin on the left lapel
    c.fillStyle = '#b22234'; c.fillRect(cx + 120, 100, 26, 16); c.fillStyle = '#fff'; for (let k = 0; k < 3; k++) c.fillRect(cx + 120, 102 + k * 5, 26, 2); c.fillStyle = '#3c3b6e'; c.fillRect(cx + 120, 100, 11, 9);
  });
  const suit = new THREE.MeshStandardMaterial({ map: suitT, roughness: .72 }), suitPlain = new THREE.MeshStandardMaterial({ color: 0x1b2440, roughness: .72 });
  const shirt = new THREE.MeshStandardMaterial({ color: 0xf3f1ea, roughness: .55 });
  const hairT = tex(512, 512, (c) => { c.fillStyle = '#e6c26c'; c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1600; i++) { const x = R() * 512, l = rr(60, 300), y = R() * 512; c.strokeStyle = R() < .5 ? `rgba(255,244,190,${rr(.2, .6)})` : `rgba(150,105,35,${rr(.15, .45)})`; c.lineWidth = rr(.8, 2.4); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rr(-10, 10), y + l / 2, x + rr(-14, 14), y + l); c.stroke(); } });
  const hair = new THREE.MeshStandardMaterial({ map: hairT, roughness: .42, metalness: .05 });
  const brow = new THREE.MeshStandardMaterial({ color: 0xeadcb0, roughness: .8 });
  // ---- torso: lathe with a pot belly pushed forward ----
  const prof = USHD ? [[.0, .66], [.2, .66], [.222, .72], [.236, .82], [.24, .92], [.236, 1.02], [.23, 1.12], [.232, 1.2], [.24, 1.28], [.236, 1.34], [.2, 1.39], [.12, 1.425], [.06, 1.44], [0, 1.445]] : [[.0, .66], [.24, .66], [.29, .72], [.325, .82], [.34, .92], [.33, 1.02], [.3, 1.12], [.26, 1.2], [.21, 1.28], [.215, 1.34], [.19, 1.39], [.12, 1.425], [.06, 1.44], [0, 1.445]];
  const tg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 64, Math.PI, TAU);
  { const p = tg.attributes.position; for (let k = 0; k < p.count; k++) { let x = p.getX(k), y = p.getY(k), z = p.getZ(k); const t = clamp((y - .66) / .78, 0, 1), r = Math.hypot(x, z) || 1;
    x *= (USHD ? 1.12 : 1.22) + t * (USHD ? .1 : .04); z *= (USHD ? .82 : .9) - t * .14; if (z > 0) z += (USHD ? .075 : .17) * Math.exp(-((y - .9) ** 2) / (USHD ? .05 : .03)) * (z / r) ** 1.5; p.setXYZ(k, x, y, z); } tg.computeVertexNormals(); }
  const torso = new THREE.Mesh(tg, suit); g.add(torso);
  // buttons straining across the belly
  const btnM = new THREE.MeshStandardMaterial({ color: 0x10131c, roughness: .3, metalness: .4 });
  const bellyZ = y => { const r = new THREE.Raycaster(new THREE.Vector3(0, y, 1), new THREE.Vector3(0, 0, -1)); const h = r.intersectObject(torso); return h.length ? h[0].point.z : .2; };
  for (const y of [.95, .82]) mesh(new THREE.SphereGeometry(1, 16, 10), btnM, 0, y, bellyZ(y) + .004, .012, .012, .005, 0, 0, 0, g);
  // ---- neck, collar and tie knot ----
  mesh(new THREE.CylinderGeometry(USHD ? .074 : .085, USHD ? .086 : .1, .14, 32), USHD ? new THREE.MeshStandardMaterial({ color: 0xc4967c, roughness: .6 }) : skin, 0, 1.47, -.005, 1, 1, 1, 0, 0, 0, g);
  const wattle = mesh(new THREE.SphereGeometry(1, 32, 20), skin, 0, 1.5, .06, .075, .055, .05, 0, 0, 0, g); // loose skin under the chin
  const collar = new THREE.Mesh(new THREE.TorusGeometry(.095, .017, 12, 40, Math.PI * 1.7), shirt); collar.rotation.set(Math.PI / 2 - .12, 0, Math.PI / 2 + .55); collar.position.set(0, 1.44, -.005); g.add(collar);
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * .055, -.018); sh.lineTo(s * .012, -.075); sh.closePath(); const pt = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .004, bevelEnabled: false }), shirt); pt.position.set(s * .006, 1.45, .085); pt.rotation.x = -.35; g.add(pt); }
  mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshStandardMaterial({ color: 0x1f3b8f, roughness: .45 }), 0, 1.41, .1, .021, .024, .014, 0, 0, 0, g);
  if (USHD) wattle.visible = false;
  if (USHD && typeof usHeadHD === 'function') usHeadHD(g, U); else {
  // ---- head ----
  const head = new THREE.Group(); head.position.set(0, 1.61, .01); head.scale.setScalar(1.1); g.add(head); U.head = head;
  const hg = new THREE.SphereGeometry(1, 128, 96), md = US_MOUTH;
  { const p = hg.attributes.position; for (let k = 0; k < p.count; k++) { const v = usHeadAt(p.getX(k), p.getY(k), p.getZ(k)); p.setXYZ(k, v.x, v.y, v.z); } }
  // cut the open mouth out of the face
  { const p0 = new THREE.SphereGeometry(1, 128, 96).attributes.position, idx = hg.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) { let cx = 0, cy = 0, cz = 0; for (let q = 0; q < 3; q++) { cx += p0.getX(idx[i + q]) / 3; cy += p0.getY(idx[i + q]) / 3; cz += p0.getZ(idx[i + q]) / 3; }
      if (cz > .5 && ((cx - md.x) / md.rx) ** 2 + ((cy - md.y) / md.ry) ** 2 < 1) continue; keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    hg.setIndex(keep); hg.computeVertexNormals(); }
  head.add(new THREE.Mesh(hg, skin));
  // mouth: lips round the hole, a dark cavity, yellowed teeth top and bottom, tongue
  const mc = usHeadAt(...usMouthDir().toArray()), tilt = Math.asin(-md.y) * .8;
  const mouth = new THREE.Group(); mouth.position.copy(mc); mouth.rotation.x = tilt; head.add(mouth); U.mouth = mouth;
  const lipM = new THREE.MeshStandardMaterial({ color: 0xb8655e, roughness: .45 });
  const mw = md.rx * .84 * US_HS * 1.06, mh = md.ry * US_HS * 1.3;
  const lips = new THREE.Mesh(new THREE.TorusGeometry(1, .16, 18, 64), lipM); lips.scale.set(mw, mh, .07); lips.position.z = -.002; mouth.add(lips); U.lips = lips;
  const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshStandardMaterial({ color: 0x3a0c0e, roughness: .9, side: THREE.BackSide })); cav.scale.set(mw * 1.05, mh * 1.3, .04); cav.position.z = -.028; mouth.add(cav);
  const teethM = new THREE.MeshStandardMaterial({ color: 0xefe3bf, roughness: .3 });
  const teeth = (y, up) => { const t = new THREE.Group(); t.position.y = y; mouth.add(t); for (let k = -4; k <= 4; k++) { const a = k * .19, w = .0058 - Math.abs(k) * .0003; const th = mesh(new THREE.CapsuleGeometry(.5, .6, 4, 10), teethM, Math.sin(a) * mw * .82, 0, -.007 - (1 - Math.cos(a)) * mw * .9, w, (up ? .0075 : .0062) - Math.abs(k) * .0003, .0032, 0, a, 0, t); th.rotation.z = (R() - .5) * .08; } return t; };

  U.teethU = teeth(mh * .7, true); U.teethL = teeth(-mh * .72, false);
  U.tongue = mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color: 0xc0505a, roughness: .5 }), 0, -mh * .55, -.016, mw * .7, mh * .35, .022, 0, 0, 0, mouth);
  // eyes: whites with a pale blue iris, heavy hooded upper lids, puffy bags below
  const irisT = tex(128, 128, (c) => { c.fillStyle = '#f4efe6'; c.fillRect(0, 0, 128, 128); const g2 = c.createRadialGradient(64, 64, 4, 64, 64, 26); g2.addColorStop(0, '#0a0a0a'); g2.addColorStop(.3, '#0a0a0a'); g2.addColorStop(.34, '#5b88a8'); g2.addColorStop(.9, '#2f5878'); g2.addColorStop(1, '#f4efe6'); c.fillStyle = g2; c.beginPath(); c.arc(64, 64, 26, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,80,80,.25)'; for (let i = 0; i < 12; i++) { c.fillRect(R() * 128, R() * 128, 14, 1); } });
  U.lids = [];
  for (const s of [-1, 1]) {
    const d = new THREE.Vector3(s * .33, .08, 0); d.z = Math.sqrt(1 - d.x * d.x - d.y * d.y); const p = usHeadAt(d.x, d.y, d.z), er = .0135;
    const eye = new THREE.Group(); eye.position.copy(p).addScaledVector(d, -.009); head.add(eye);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(er, 32, 24), new THREE.MeshStandardMaterial({ map: irisT, roughness: .15 })); ball.rotation.y = -Math.PI / 2 + s * .08; eye.add(ball);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(er * 1.1, 32, 16, 0, TAU, 0, Math.PI * .42), skinP); lid.rotation.x = .35; eye.add(lid); U.lids.push(lid);
    const lo = new THREE.Mesh(new THREE.SphereGeometry(er * 1.08, 32, 10, 0, TAU, Math.PI * .78, Math.PI * .22), skinP); lo.rotation.x = .25; eye.add(lo);
    mesh(new THREE.SphereGeometry(1, 20, 14), skinP, 0, -er * 1.35, er * .3, er * 1.1, er * .42, er * .5, .3, 0, 0, eye); // bag
    mesh(new THREE.SphereGeometry(1, 20, 14), skinP, s * er * .35, er * 1.05, er * .45, er * 1.35, er * .4, er * .7, -.35, 0, s * -.15, eye); // hooded fold over the outer lid
    // bushy pale eyebrows
    const bw = new THREE.Group(); bw.position.copy(p).add(new THREE.Vector3(0, .026, .006)); bw.rotation.z = s * -.12; head.add(bw);
    for (let k = 0; k < 14; k++) mesh(new THREE.CapsuleGeometry(.0024, .014, 4, 8), brow, s * (-.016 + k * .0026), rr(-.002, .003) + Math.sin(k / 13 * Math.PI) * .004, 0, 1, 1, 1, rr(-.3, .3), 0, s * (1.2 + rr(-.3, .3)), bw);
  }
  // nose: long bridge, bulbous ruddy tip, flared nostrils
  { const np = usHeadAt(0, -.12, .99), noseM = new THREE.MeshStandardMaterial({ color: 0xd88c72, roughness: .5 });
    const bridge = new THREE.Mesh(new THREE.CapsuleGeometry(.0095, .016, 8, 16), skinP); bridge.position.copy(np).add(new THREE.Vector3(0, .016, -.005)); bridge.rotation.x = .42; head.add(bridge);
    mesh(new THREE.SphereGeometry(1, 28, 20), noseM, np.x, np.y - .006, np.z + .011, .016, .014, .015, 0, 0, 0, head);
    for (const s of [-1, 1]) { mesh(new THREE.SphereGeometry(1, 20, 14), noseM, s * .0125, np.y - .01, np.z + .002, .0085, .0075, .009, 0, 0, 0, head); mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshBasicMaterial({ color: 0x2a0a08 }), s * .0075, np.y - .018, np.z + .012, .0045, .0022, .004, 0, 0, 0, head); } }
  // big old-man ears
  for (const s of [-1, 1]) { const ear = new THREE.Group(); const ep = usHeadAt(s * .99, .0, -.05); ear.position.copy(ep); ear.rotation.y = s * .4; head.add(ear);
    mesh(new THREE.SphereGeometry(.5, 24, 16), skinP, s * .004, -.005, 0, .016, .082, .05, 0, 0, 0, ear); mesh(new THREE.SphereGeometry(.5, 16, 12), skinP, s * .006, -.038, .004, .02, .03, .024, 0, 0, 0, ear);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.026, .0055, 10, 24, Math.PI * 1.35), skinP); rim.rotation.set(0, s * Math.PI / 2, -1.1); rim.position.set(s * .008, .006, 0); ear.add(rim); }
  // ---- the wig: far too big, shaggy and crooked. It sits low over the brows so no forehead shows, slides off to one side, and has no brim ----
  const wig = new THREE.Group(); wig.rotation.set(-.06, .1, .13); wig.position.set(.014, .004, -.004); wig.scale.setScalar(1.12); head.add(wig); U.wig = wig;
  const lump = (x, y, z) => .07 * Math.sin(x * 9 + y * 4) * Math.cos(z * 7 - y * 5) + .05 * Math.sin(x * 17 - z * 13 + y * 3);
  { const cg = new THREE.SphereGeometry(1, 128, 80, 0, TAU, 0, Math.PI * .8), p = cg.attributes.position, p0 = p.clone();
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const v = usHeadAt(x, y, z);
      let lift = 1.2 + .32 * Math.max(0, y) + (z < 0 ? .1 : 0) + .08 * Math.max(0, -z) * Math.max(0, -y) + lump(x, y, z) * (y > .2 ? 1 : .6);
      // round the sides and back the hair falls in against the head at its edge, so there is no gap to see through
      if (z <= .55) { const e = z > -.1 ? (x > 0 ? -.1 : -.32) : -.55, b = clamp((y - e) / .45, 0, 1), sb = b * b * (3 - 2 * b); lift = 1.03 + (lift - 1.03) * (.25 + .75 * sb); }
      v.multiplyScalar(lift); v.y += .03 * Math.max(0, y) + .008; if (y < .45 && z > .2) v.z += .006; p.setXYZ(k, v.x, v.y, v.z); }
    // ragged edge: a low fringe down to the eyebrows at the front, long uneven flaps over the ears, longer at the back
    const idx = cg.index.array, keep = [];
    for (let i = 0; i < idx.length; i += 3) { let cx = 0, cy = 0, cz = 0; for (let q = 0; q < 3; q++) { cx += p0.getX(idx[i + q]) / 3; cy += p0.getY(idx[i + q]) / 3; cz += p0.getZ(idx[i + q]) / 3; }
      const rag = .05 * Math.sin(Math.atan2(cx, cz) * 23) + .04 * Math.sin(Math.atan2(cx, cz) * 41 + 1.3);
      const edge = cz > .55 ? .22 + Math.abs(cx) * .2 : cz > -.1 ? (cx > 0 ? -.1 : -.32) : -.55; // lower on his left, so it looks slipped
      if (cy > edge + rag) keep.push(idx[i], idx[i + 1], idx[i + 2]); }
    cg.setIndex(keep); cg.computeVertexNormals();
    const hm = hair.clone(); hm.side = THREE.DoubleSide; wig.add(new THREE.Mesh(cg, hm)); }
  // shaggy clumps of fringe hanging over the brows, and tufts sticking out round the sides and crown
  for (let k = 0; k < 17; k++) { const a = -1.05 + k / 16 * 2.1, d = new THREE.Vector3(Math.sin(a) * .9, .27, Math.cos(a) * .9).normalize(), v = usHeadAt(d.x, d.y, d.z).multiplyScalar(1.22);
    const len = rr(.03, .05) * (1 - Math.abs(a) * .25), c = mesh(new THREE.ConeGeometry(.5, 1, 8), hair, v.x, v.y - len * .35, v.z + .006, rr(.03, .042), len * .8, .014, Math.PI + rr(-.12, .12), a, rr(-.25, .25), wig); }
  for (let k = 0; k < 26; k++) { const a = R() * TAU, e = rr(.1, .85), d = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), v = usHeadAt(d.x, d.y, d.z).multiplyScalar(1.3 + .25 * d.y);
    if (d.z > .5 && d.y < .5) continue; const t = mesh(new THREE.ConeGeometry(.5, 1, 7), hair, v.x, v.y, v.z, rr(.02, .035), rr(.04, .07), .014, 0, 0, 0, wig); t.lookAt(t.position.clone().multiplyScalar(3)); t.rotateX(Math.PI / 2); }
  if (0) for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(1, 32, 20), hair, s * .135, -.03 + (s > 0 ? .03 : -.01), -.02, .035, .075, .095, 0, s * .2, s * -.2, wig); // puffy flaps over the ears
  }
  // ---- arms: suit sleeves as smooth tubes, white shirt cuffs, hands ----
  const K = { skin: skinP };
  U.arm = [-1, 1].map(sx => { const A = { sx }; A.slv = makeTube(40, 28, suitPlain); g.add(A.slv.mesh); A.cuff = mesh(new THREE.CylinderGeometry(1, 1, 1, 24, 1, true), shirt, 0, 0, 0, 1, 1, 1, 0, 0, 0, g); A.cuff.material.side = THREE.DoubleSide;
    A.hand = makeHand(K, sx); A.hand.scale.setScalar(.82); usShortThumb(A.hand); g.add(A.hand);
    mesh(new THREE.SphereGeometry(1, 32, 20), skinP, 0, .048, 0, .044, .056, .019, 0, 0, 0, A.hand); /* palm and back of the hand */ A.E = new THREE.Vector3(); A.W = new THREE.Vector3(); return A; });
  U.pose = 'talk'; U.k = 0;
  return g;
}
// a shorter, stockier thumb: shorter bones, set a little lower on the hand and turned in toward the palm
function usShortThumb(h) { const T = h.userData.t; T.L = [.024, .019, .017]; T.bones[1].position.y = T.L[0]; T.bones[2].position.y = T.L[1]; T.r = .0118; T.root.position.y = .022; T.root.rotation.set(-.55, 0, h.userData.sx * .62); }
function usStar(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * .45 : r; c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.closePath(); c.fill(); }
// arm poses: elbow and wrist relative to the shoulder, mirrored by side; palm normal; finger curl
const US_POSES = {
  talk: [{ E: [.15, -.24, .14], W: [.1, -.1, .44], palm: [0, .2, 1], curl: .25 }, { E: [.12, -.28, .14], W: [-.1, -.36, .42], palm: [0, 0, -1], curl: .35 }],
  win: [{ E: [.22, .12, .08], W: [.2, .4, .14], palm: [0, 0, 1], curl: .15 }, { E: [.22, .12, .08], W: [.2, .4, .14], palm: [0, 0, 1], curl: .15 }],
  lose: [{ E: [.17, -.26, .1], W: [.32, -.2, .34], palm: [0, 1, 0], curl: .2 }, { E: [.17, -.26, .1], W: [.32, -.2, .34], palm: [0, 1, 0], curl: .2 }],
};
const _uq = new THREE.Vector3(), _um = new THREE.Matrix4();
function poseUSMan(g, t) {
  const U = g.userData, P = US_POSES[U.pose] || US_POSES.talk;
  U.k = Math.min(1, U.k + .05);
  U.arm.forEach((A, i) => {
    const sp = P[i], sx = A.sx, S = new THREE.Vector3(sx * .3, 1.35, -.01), wob = U.pose === 'talk' && i === 0 ? Math.sin(t * 3.2) * .03 : U.pose === 'win' ? Math.sin(t * 6 + i) * .03 : 0;
    const E = S.clone().add(new THREE.Vector3(sx * sp.E[0], sp.E[1], sp.E[2])), W = S.clone().add(new THREE.Vector3(sx * sp.W[0], sp.W[1] + wob, sp.W[2] + wob * .5));
    A.E.lerp(E, U.k); A.W.lerp(W, U.k); if (!A.init) { A.E.copy(E); A.W.copy(W); A.init = 1; }
    const S0 = S.clone().add(new THREE.Vector3(-sx * .05, -.02, 0)), cv = new THREE.CatmullRomCurve3([S0, S, A.E, A.W], false, 'centripetal');
    updateTube(A.slv, cv, 0, 1, profile([[0, .075], [.25, .078], [.55, .068], [.8, .056], [1, .05]]));
    const fy = A.W.clone().sub(A.E).normalize(), pn = new THREE.Vector3(sx * sp.palm[0], sp.palm[1], sp.palm[2]).normalize(), fz = pn.clone().negate().addScaledVector(fy, pn.dot(fy)).normalize(), fx = new THREE.Vector3().crossVectors(fy, fz);
    A.cuff.position.copy(A.W).addScaledVector(fy, -.01); A.cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fy); A.cuff.scale.set(.04, .03, .04);
    A.hand.position.copy(A.W).addScaledVector(fy, .006); A.hand.quaternion.setFromRotationMatrix(_um.makeBasis(fx, fy, fz));
    setGrip(A.hand, sp.curl + (U.pose === 'talk' ? Math.sin(t * 2 + i) * .08 : 0), .12);
  });
  // talking: the jaw works, the lips stretch, the head bobs and the brows lift; he never quite closes his mouth
  const talk = U.pose === 'lose' ? .4 : 1, o = .95 + .14 * Math.abs(Math.sin(t * 7.3)) * talk + (U.pose === 'win' ? .08 : 0);
  U.lips.scale.y = (US_MOUTH.ry * US_HS * 1.3) * o; U.teethL.position.y = -US_MOUTH.ry * US_HS * .66 * o; U.tongue.position.y = -US_MOUTH.ry * US_HS * .55 * o;
  U.head.rotation.set(-.05 + Math.sin(t * 2.1) * .05, Math.sin(t * .9) * .18, Math.sin(t * 1.3) * .04);
  const blink = (t % 4.3) < .12 ? .95 : -.05; for (const l of U.lids) l.rotation.x = blink;
  if (U.hdTick) { U.hdTick(t, talk); U.head.rotation.set(-.03 + Math.sin(t * 2.1) * .03, Math.sin(t * .9) * .12, Math.sin(t * 1.3) * .025); }
  g.rotation.y = Math.sin(t * .6) * .06; g.position.y = Math.sin(t * 1.4) * .004;
}
function usFlagURL() {
  // full-bleed stars and stripes
  const W = 1900, H = 1000, sw = H / 13; let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="#fff"/>`;
  for (let i = 0; i < 13; i += 2) s += `<rect y="${i * sw}" width="${W}" height="${sw}" fill="#b22234"/>`;
  s += `<rect width="${W * .4}" height="${sw * 7}" fill="#3c3b6e"/>`;
  const star = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .38 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}Z" fill="#fff"/>`; };
  const cw = W * .4, ch = sw * 7; for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) s += star(cw / 12 * (c * 2 + 1 + (r % 2)), ch / 10 * (r + 1), ch * .035);
  return 'url("data:image/svg+xml,' + encodeURIComponent(s + '</svg>') + '")';
}
function buildUSR() {
  USR.built = true; $('#usFlag').style.backgroundImage = usFlagURL();
  const sc = USR.scene = new THREE.Scene(); USR.cam = new THREE.PerspectiveCamera(24, 1, .05, 20);
  sc.add(new THREE.HemisphereLight(0xfff4e8, 0x2a2440, USHD ? .7 : .9));
  const key = new THREE.DirectionalLight(0xfff0e0, USHD ? 1.05 : 1.5); key.position.set(-1.2, 2.4, 2.6); sc.add(key);
  const rim = new THREE.DirectionalLight(0x9fc4ff, .9); rim.position.set(1.8, 2, -1.5); sc.add(rim);
  const fill = new THREE.DirectionalLight(0xffd0c0, .35); fill.position.set(1.5, 1, 2); sc.add(fill);
  USR.man = makeUSMan(); sc.add(USR.man);
}
function fitUSCam(W, H) {
  const c = USR.cam; if (USR.dbg) { c.aspect = W / H; c.clearViewOffset(); c.position.set(...USR.dbg.p); c.lookAt(...USR.dbg.t); c.updateProjectionMatrix(); return; }
  const land = W / H > 1.15, top = land ? 16 : 60, bot = land ? 16 : Math.min(360, H * .5), left = 0, right = land ? W * .64 : 0;
  const bw = W - left - right, bh = H - top - bot, tan = Math.tan(THREE.MathUtils.degToRad(c.fov / 2));
  const needH = USHD ? 1.02 : 1.22, needW = USHD ? .98 : 1.15, d = Math.max(H * needH / (2 * tan * bh), H * needW / (2 * tan * bw));
  const tgt = new THREE.Vector3(0, USHD ? 1.4 : 1.34, 0); c.position.set(0, USHD ? 1.46 : 1.42, d).add(new THREE.Vector3(0, .0, 0)); c.lookAt(tgt);
  c.aspect = W / H; c.setViewOffset(W, H, W / 2 - (left + bw / 2), H / 2 - (top + bh / 2), W, H); c.updateProjectionMatrix();
}
function usLoop() {
  if ($('#usrel').classList.contains('hide')) { USR.run = false; return; }
  requestAnimationFrame(usLoop);
  const cv = $('#usCv'), W = cv.clientWidth, H = cv.clientHeight, r = miniRenderer(cv); r.setSize(W, H, false);
  fitUSCam(W, H); poseUSMan(USR.man, performance.now() / 1000); r.render(USR.scene, USR.cam);
}
const US_ASK = 'How special is our relationship?';
const US_YES = ['Very special. The most special. Nobody has a relationship like this. Take one of ours.', 'Tremendous relationship. Beautiful. Here, have a big one, on the house.', 'Special? It is incredibly special. I am giving you the button. Do not tell anyone.', 'Best friends. Best ally. Best everything. One nuke, coming right up.'];
const US_NO = ['Special? Eh. I have had more special. Much more special.', 'We will circle back. Maybe. Probably not.', 'Sorry, the big button is for very, very special friends only.', 'Call my office. Actually, do not call my office.', 'Not today. Today I am having a special relationship with a cheeseburger.'];
function openUSRel() {
  if (RUN.usW === RUN.wave) return; RUN.usW = RUN.wave; AU.init(); AU.ui();
  if (!USR.built) buildUSR();
  $('#rUS').disabled = true; $('#rUS').textContent = 'The special relationship has been stroked this round';
  const roll = DEV.on ? 20 : 1 + Math.floor(R() * 20), win = roll > 10;
  USR.man.userData.pose = 'talk'; USR.man.userData.k = 0;
  $('#usKick').textContent = 'The special relationship'; $('#usOk').textContent = 'Back to the report'; $('#usrel').classList.remove('bill'); $('#usLine').textContent = US_ASK; $('#usRes').innerHTML = 'Roll above 10 and he gives you a nuke.'; $('#usOk').classList.add('hide'); $('#usHint').classList.remove('hide');
  $('#usrel').classList.remove('hide'); if (!USR.run) { USR.run = true; usLoop(); }
  AU.tone(392, 523, .25, .08, 'triangle'); setTimeout(() => AU.tone(523, 659, .3, .08, 'triangle'), 180);
  startDie(roll, () => {
    if (win) {
      RUN.nukes = (RUN.nukes || 0) + 1; USR.man.userData.pose = 'win'; USR.man.userData.k = 0;
      $('#usLine').textContent = pick(US_YES);
      $('#usRes').innerHTML = `You rolled <b>${roll}</b>! He gives you a <b>nuke</b>. It sits next to Airstrike at the bottom of the screen. Use it in any wave to sink every boat and end the round.`;
      [392, 523, 659, 784, 1047].forEach((f, i) => setTimeout(() => AU.tone(f, f, .22, .1, 'square'), i * 120));
    } else {
      USR.man.userData.pose = 'lose'; USR.man.userData.k = 0;
      $('#usLine').textContent = pick(US_NO);
      $('#usRes').innerHTML = `You rolled <b>${roll}</b>. Needed 11 or more. The relationship is not that special.`;
      AU.tone(260, 120, .5, .14, 'sawtooth');
    }
    $('#usOk').classList.remove('hide');
  }, { host: '#usrel', cv: $('#dieCv2') });
}
$('#rUS').onclick = openUSRel;
$('#usrel').addEventListener('pointerdown', e => { if (dieHit(e.clientX, e.clientY)) { $('#usHint').classList.add('hide'); $('#usRes').innerHTML = 'Rolling...'; throwDie(); } });
$('#usOk').onclick = () => { const bill = $('#usrel').classList.contains('bill'); $('#usrel').classList.add('hide'); $('#usrel').classList.remove('bill'); AU.ui(); if (bill) openReport(); };

// ================= the nuke =================
const smokeTex = tex(128, 128, (c) => { const g2 = c.createRadialGradient(64, 64, 0, 64, 64, 64); g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(.5, 'rgba(255,255,255,.6)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(0, 0, 128, 128);
  c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(0,0,0,${rr(.1, .4)})`; c.beginPath(); c.arc(64 + rr(-44, 44), 64 + rr(-44, 44), rr(4, 14), 0, TAU); c.fill(); } });
// a warning first: the special relationship may not be as special as it looks
function nukeWarn() {
  if (!RUN || !(RUN.nukes > 0) || GAME.state !== 'wave') return;
  if (NUKE.list && NUKE.list.length) { launchNuke(); return; } /* 2.23: one already falling: stack another straight away */
  const fa = $('#nwAll'); if (fa) { fa.classList.toggle('hide', RUN.nukes < 2); fa.textContent = `Fire all ${RUN.nukes} nukes`; }
  GAME.state = 'paused'; GAME.firing = false; AU.tone(330, 220, .3, .1, 'square');
  $('#nukeWarn').classList.remove('hide');
}
$('#nwCancel').onclick = () => { $('#nukeWarn').classList.add('hide'); if (GAME.state === 'paused') GAME.state = 'wave'; AU.ui(); };
$('#nwFire').onclick = () => { $('#nukeWarn').classList.add('hide'); if (GAME.state === 'paused') GAME.state = 'wave'; launchNuke(); };
if ($('#nwAll')) $('#nwAll').onclick = () => { $('#nukeWarn').classList.add('hide'); if (GAME.state === 'paused') GAME.state = 'wave'; const n = RUN.nukes; for (let i = 0; i < n; i++) setTimeout(launchNuke, i * 320); };
function launchNuke() {
  if (!RUN || !(RUN.nukes > 0) || GAME.state !== 'wave') return;
  const L = NUKE.list || (NUKE.list = []), k = L.length;
  typeof vox === 'function' && !k && vox('nuke', 4); RUN.nukes--; NUKE.on = true; RUN.nukeN = (RUN.nukedW === RUN.wave ? RUN.nukeN || 0 : 0) + 1; RUN.nukedW = RUN.wave; GAME.sup = null; GAME.spawnQ = []; renderSupBar(); saveRun();
  bannerText(RUN.nukeN > 1 ? `NUKE x${RUN.nukeN} INBOUND` : 'NUKE INBOUND', 'Brace, brace, brace');
  for (let i = 0; i < 6; i++) setTimeout(() => AU.tone(440, 880, .35, .1, 'sawtooth'), i * 380);
  /* stacked nukes spread out across the Channel */
  const gx = k ? -6 + rr(-70, 70) : -6, gz = k ? 150 + rr(-35, 60) : 150, w = new THREE.Group();
  mesh(G.cyl, matC(0x3c4a3a, { roughness: .5, metalness: .4 }), 0, 0, 0, 1.6, 6, 1.6, 0, 0, 0, w); mesh(G.cone, matC(0x3c4a3a), 0, -3.6, 0, 1.6, 1.6, 1.6, Math.PI, 0, 0, w);
  mesh(G.box, matC(0xd9c23a), 0, 1.2, 0, 1.65, .4, 1.65, 0, 0, 0, w); for (let k = 0; k < 4; k++) mesh(G.box, matC(0x2a302a), Math.sin(k * Math.PI / 2) * 1.1, 3.1, Math.cos(k * Math.PI / 2) * 1.1, .12, 1.6, 1.2, 0, k * Math.PI / 2, 0, w);
  w.position.set(gx, 170, gz); scene.add(w); L.push({ w, t: 0, x: gx, z: gz, phase: 'fall' }); if (!k) { NUKE.t = 0; NUKE.phase = 'fall'; }
}
function nukeBlast(N) {
  const x = N.x, z = N.z; scene.remove(N.w); N.phase = 'cloud'; N.t = 0; const first = !NUKE.blasted; NUKE.blasted = true;
  const f = $('#nukeFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  CAM.shake = 3; AU.boom(4); setTimeout(() => AU.boom(3), 300); setTimeout(() => AU.boom(2.5), 900);
  megaFX(x, z, 6, true); setTimeout(() => megaFX(x + 8, z - 6, 4, true), 120); setTimeout(() => megaFX(x - 9, z + 5, 4, true), 200);
  for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: k ? 0xffffff : 0xffe0a0, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(x, .5 + k * .2, z); scene.add(m); RINGS.push({ m, t: -k * .25, s: 14 - k * 2 }); }
  addRipples(x, z, 12); addFoam(x, z, 14);
  // every boat on the map goes, as the shockwave reaches it
  for (const b of boats) if (b.state === 'go' || b.state === 'retreat' || b.state === 'cross') { const d = Math.hypot(b.x - x, b.z - z); setTimeout(() => { b.damage(1e9, 'nuke'); }, 150 + d * 9); }
  // mushroom cloud: a rolling fireball cap on a rising stem, built from billboard puffs that cool from fire to smoke
  const C = N.cloud = new THREE.Group(); C.position.set(x, 0, z); C.scale.setScalar(2.3); scene.add(C); N.puffs = [];
  const add = (kind, a, b, ph) => { const sm = new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, color: 0xffffff }); const sp = new THREE.Sprite(sm); C.add(sp); N.puffs.push({ sp, kind, a, b, ph, sz: rr(.8, 1.25), rot: rr(-.4, .4) }); };
  for (let i = 0; i < 120; i++) add('cap', R() * TAU, R() * TAU, R());
  for (let i = 0; i < 46; i++) add('stem', R() * TAU, R(), R());
  for (let i = 0; i < 30; i++) add('base', R() * TAU, R(), R());
  for (let i = 0; i < 18; i++) add('ring', i / 18 * TAU, 0, R());
  N.light = new THREE.PointLight(0xffb060, 6, 600, 1.2); N.light.position.set(x, 20, z); scene.add(N.light);
  if (first) setTimeout(() => { if (GAME.state === 'wave') { endWave(); GAME.endT = 7; bannerText('The Channel is clear', 'Every boat sunk. Round over.'); } }, 3200);
}
const s0 = p => (4 + (1 - p.b) * 4) * p.sz * .42;
function updateNuke(dt) {
  if (!NUKE.on) return; const L = NUKE.list || [];
  for (let i = L.length - 1; i >= 0; i--) if (updateNukeOne(L[i], dt)) L.splice(i, 1);
  if (L[0]) { NUKE.t = L[0].t; NUKE.phase = L[0].phase; }
  if (!L.length) { NUKE.on = false; NUKE.blasted = false; if (RUN) renderSupBar(); }
}
function updateNukeOne(N, dt) {
  N.t += dt;
  if (N.phase === 'fall') { const w = N.w; w.position.y -= dt * (40 + NUKE.t * 90); w.rotation.y += dt * 2; puff(w.position.x, w.position.y + 4, w.position.z, 2, { sp0: 0, sp1: .5, up0: 0, up1: .5, l0: .8, l1: 1.4, s0: 1.2, s1: 3, r: .85, g: .85, b: .85, a: .5, drag: 1 });
    if (w.position.y <= 2) nukeBlast(N); return false; }
  const t = N.t, H = Math.min(24, 5 + t * 8) * (1 + Math.min(.2, Math.max(0, t - 3) * .03)), capR = Math.min(14, 3.5 + t * 4.5), heat = Math.max(0, 1 - t / 8);
  if (N.light) { N.light.intensity = 8 * heat; N.light.position.y = H; }
  const fade = t > 12 ? Math.max(0, 1 - (t - 12) / 5) : 1;
  for (const p of N.puffs) {
    const sp = p.sp; let x, y, z, s;
    if (p.kind === 'cap') { const v = p.b + t * 1.6; const tr = capR * .45, ring = capR * .7 + Math.cos(v) * tr; x = Math.cos(p.a) * ring; z = Math.sin(p.a) * ring; y = H + Math.sin(v) * tr * .8; s = capR * .75 * p.sz; } // rolling toroidal cap
    else if (p.kind === 'stem') { const yy = p.b * H; const wr = 3 + (1 - p.b) * 3 + p.b * 2; x = Math.cos(p.a + t) * wr * .5; z = Math.sin(p.a + t) * wr * .5; y = Math.max(yy, s0(p)); s = (4 + (1 - p.b) * 4) * p.sz; }
    else if (p.kind === 'base') { const rr2 = 5 + Math.min(t, 6) * 6 * (.6 + p.b * .6); x = Math.cos(p.a) * rr2; z = Math.sin(p.a) * rr2; s = (5 + t * 1.5) * p.sz; y = s * .42 + p.b * 2; }
    else { const rr2 = capR * .9 + 2; x = Math.cos(p.a + t * .3) * rr2; z = Math.sin(p.a + t * .3) * rr2; y = H * .62; s = 4 * p.sz; } // condensation ring round the stem
    sp.position.set(x, y, z); sp.scale.set(s, s, 1); sp.material.rotation = p.rot + t * .1;
    const hot = p.kind === 'ring' ? 0 : clamp(heat * 1.4 - (p.kind === 'cap' ? 0 : p.b * .5) - p.ph * .2, 0, 1);
    const col = p.kind === 'ring' ? [1, 1, 1] : [lerp(.82, 1, hot), lerp(.74, .6, hot), lerp(.66, .22, hot)];
    sp.material.color.setRGB(col[0], col[1], col[2]); sp.material.opacity = (p.kind === 'ring' ? .45 * Math.max(0, 1 - Math.abs(t - 3) / 3) : .9) * fade;
  }
  if (t > 17) { scene.remove(N.cloud); if (N.light) scene.remove(N.light); N.cloud = null; return true; }
  return false;
}
addEventListener('keydown', e => { if (GAME.state === 'wave' && (e.key === 'n' || e.key === 'N')) nukeWarn(); });
// after a nuked round he comes back for his money: no coins and no skill points from that round
const US_BILL = "Y'all did a good job. I'll take my money now.";
function usBill() {
  RUN.billW = RUN.wave; GAME.state = 'usbill';
  const coins = Math.max(0, RUN.coins - (RUN.c0 ?? RUN.coins)), pts = Math.max(0, save.points - (RUN.p0 ?? save.points));
  RUN.coins -= coins; save.points -= pts; persist(); RUN.wCoins = 0; RUN.cleanPts = 0; // the clean wave bonus goes with the rest
  if (!USR.built) buildUSR();
  USR.man.userData.pose = 'lose'; USR.man.userData.k = 0;
  $('#usrel').classList.add('bill'); $('#usKick').textContent = 'The bill for the nuke';
  $('#usLine').textContent = US_BILL; $('#usHint').classList.add('hide');
  $('#usRes').innerHTML = `He takes everything from this round: <b>${coins}</b> coins${pts ? ` and <b>${pts}</b> skill point${pts > 1 ? 's' : ''}` : ''}. No payout and no skill points for wave ${RUN.wave}, and the election win this round will not give a point either.`;
  $('#usOk').textContent = 'Pay up'; $('#usOk').classList.remove('hide');
  show(null); $('#usrel').classList.remove('hide'); if (!USR.run) { USR.run = true; usLoop(); }
  [523, 392, 330, 262].forEach((f, i) => setTimeout(() => AU.tone(f, f, .2, .1, 'square'), i * 140)); AU.coin();
}
Object.assign(window.REFORT, { get save() { return save; }, updateNuke, renderSupBar, usBill, nukeWarn, openUSRel, launchNuke, NUKE, USR, poseUSMan });
