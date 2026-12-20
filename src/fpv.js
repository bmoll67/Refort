// ================= first-person gunner view =================
// C or the HUD button toggles it. The camera sits behind the main gun's shield; a detailed gun deck is attached to the camera.
// Mouse (pointer lock) or the joystick traverses, click/Space/FIRE shoots, right mouse or Z looks through the sight (zoom).
Object.assign(FPV, { yaw: 0, pitch: -.1, zoom: 0, wz: 0, zh: false, rig: null, kind: '', t: 0, hudT: 0, glassDone: false });
const _fv = new THREE.Vector3(), _fv2 = new THREE.Vector3(), _fq = new THREE.Vector3();
let _fseed = 7; const fr = () => ((_fseed = (_fseed * 16807) % 2147483647) / 2147483647);
const FPV_TX = {};
function fpvTex() {
  if (FPV_TX.done) return FPV_TX; FPV_TX.done = true;
  // chipped, salt-stained olive paint on armour plate
  const paint = (g, w, h, bump) => {
    _fseed = 11;
    g.fillStyle = bump ? '#808080' : '#4d5440'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const s = 2 + fr() * 26; g.globalAlpha = .05 + fr() * .08; g.fillStyle = bump ? (fr() < .5 ? '#868686' : '#7a7a7a') : (fr() < .5 ? '#5a624b' : '#3f4535'); g.beginPath(); g.arc(fr() * w, fr() * h, s, 0, TAU); g.fill(); }
    // grime collects toward the bottom
    if (!bump) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(25,20,10,.35)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    // rust streaks running down from chips, then the chips (bare steel with a dark rim)
    for (let i = 0; i < 70; i++) {
      const x = fr() * w, y = fr() * h, r = 1.5 + fr() * 5, n = 5 + (fr() * 5 | 0), pts = [];
      for (let k = 0; k < n; k++) { const a = k / n * TAU, rr2 = r * (.5 + fr() * .8); pts.push([x + Math.cos(a) * rr2 * 1.4, y + Math.sin(a) * rr2]); }
      if (!bump && fr() < .6) { g.globalAlpha = .1 + fr() * .14; const L = 30 + fr() * 120, gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, '#7a3d14'); gr.addColorStop(1, 'rgba(122,61,20,0)'); g.fillStyle = gr; g.fillRect(x - r * .6, y, r * 1.2 * (.4 + fr()), L); }
      g.globalAlpha = 1; g.beginPath(); pts.forEach((p, k) => k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
      g.fillStyle = bump ? '#5a5a5a' : '#2c2a24'; g.fill(); g.save(); g.translate(x, y); g.scale(.72, .72); g.translate(-x, -y); g.fillStyle = bump ? '#4a4a4a' : (fr() < .5 ? '#6a6e66' : '#5a4430'); g.fill(); g.restore();
    }
    // scratches and salt bloom
    for (let i = 0; i < 160; i++) { g.globalAlpha = .08 + fr() * .2; g.strokeStyle = bump ? '#6a6a6a' : '#9aa08c'; g.lineWidth = .6 + fr(); const x = fr() * w, y = fr() * h, a = fr() * TAU, L = 6 + fr() * 50; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * L * .5 + fr() * 6, y + Math.sin(a) * L * .5, x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    if (!bump) for (let i = 0; i < 900; i++) { g.globalAlpha = .04 + fr() * .1; g.fillStyle = '#e8e6d8'; g.fillRect(fr() * w, fr() * h, 1 + fr() * 2, 1 + fr() * 2); }
    g.globalAlpha = 1;
  };
  FPV_TX.paint = tex(512, 512, (g, w, h) => paint(g, w, h, false));
  FPV_TX.paintB = tex(512, 512, (g, w, h) => paint(g, w, h, true), 1, 1, false);
  // gunmetal with lengthwise machining marks (u runs round the barrel, v along it)
  FPV_TX.gm = tex(256, 512, (g, w, h) => { g.fillStyle = '#34383d'; g.fillRect(0, 0, w, h); _fseed = 3; for (let i = 0; i < 900; i++) { g.globalAlpha = .05 + fr() * .1; g.fillStyle = fr() < .5 ? '#4a5056' : '#22252a'; g.fillRect(fr() * w, fr() * h, .7 + fr() * 1.5, 20 + fr() * 120); } for (let i = 0; i < 40; i++) { g.globalAlpha = .12; g.fillStyle = '#5a3c22'; g.beginPath(); g.arc(fr() * w, fr() * h, 2 + fr() * 6, 0, TAU); g.fill(); } g.globalAlpha = 1; });
  // leather glove
  FPV_TX.glove = tex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); _fseed = 5; for (let i = 0; i < 3000; i++) { g.globalAlpha = .2; g.fillStyle = fr() < .5 ? '#6a6a6a' : '#999'; g.fillRect(fr() * w, fr() * h, 1 + fr() * 2, 1 + fr() * 2); } g.globalAlpha = 1; }, 3, 3, false);
  // khaki wool sleeve weave
  FPV_TX.wool = tex(128, 128, (g, w, h) => { g.fillStyle = '#6b6243'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) { g.fillStyle = ((x + y) / 3) % 2 ? '#7a7050' : '#5d5539'; g.fillRect(x, y, 2, 2); } }, 4, 4);
  // range dial face
  FPV_TX.dial = tex(512, 512, (g, w, h) => {
    const c = w / 2; g.fillStyle = '#e9e1c8'; g.beginPath(); g.arc(c, c, c, 0, TAU); g.fill();
    const gr = g.createRadialGradient(c, c, c * .2, c, c, c); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(90,70,30,.35)'); g.fillStyle = gr; g.fill();
    g.strokeStyle = '#1b1a16'; g.fillStyle = '#1b1a16'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i <= 60; i++) { const a = -Math.PI * .75 + i / 60 * Math.PI * 1.5, L = i % 10 ? (i % 5 ? 22 : 36) : 50; g.lineWidth = i % 10 ? 3 : 6; g.beginPath(); g.moveTo(c + Math.cos(a) * (c - 18), c + Math.sin(a) * (c - 18)); g.lineTo(c + Math.cos(a) * (c - 18 - L), c + Math.sin(a) * (c - 18 - L)); g.stroke();
      if (i % 10 === 0) { g.font = 'bold 44px Georgia,serif'; g.fillText(String(i / 2), c + Math.cos(a) * (c - 105), c + Math.sin(a) * (c - 105)); } }
    g.font = 'bold 30px Georgia,serif'; g.fillText('RANGE', c, c + 90); g.font = '22px Georgia,serif'; g.fillText('× 100 YDS', c, c + 124);
    g.strokeStyle = '#b0302a'; g.lineWidth = 10; g.beginPath(); g.arc(c, c, c - 30, Math.PI * .35, Math.PI * .75); g.stroke();
    g.lineWidth = 8; g.strokeStyle = '#3a3122'; g.beginPath(); g.arc(c, c, c - 5, 0, TAU); g.stroke();
  }, 1, 1);
  // stencil lettering and a laminated range card
  FPV_TX.sten = (txt) => tex(512, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'bold 86px Impact,Arial Black,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(232,228,210,.85)'; g.fillText(txt, w / 2, h / 2); g.globalCompositeOperation = 'destination-out'; for (let x = 18; x < w; x += 46) g.fillRect(x, 0, 5, h); _fseed = 9; for (let i = 0; i < 400; i++) { g.globalAlpha = fr(); g.fillRect(fr() * w, fr() * h, 2 + fr() * 6, 2 + fr() * 3); } }, 1, 1);
  FPV_TX.card = tex(256, 180, (g, w, h) => { g.fillStyle = '#efe6c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d2a55'; g.font = 'bold 15px Courier New,monospace'; g.fillText('RANGE CARD  No.1 GUN', 14, 22); g.fillRect(12, 28, w - 24, 2); g.font = '13px Courier New,monospace';
    [['YDS', 'ELEV', 'FUZE'], ['1000', '1°10', '3.2'], ['2000', '2°35', '6.6'], ['3000', '4°20', '10.1'], ['4000', '6°25', '14.0'], ['5000', '8°50', '18.2']].forEach((r, i) => r.forEach((s, k) => g.fillText(s, 18 + k * 78, 48 + i * 21)));
    g.strokeStyle = 'rgba(180,40,30,.8)'; g.lineWidth = 2; g.beginPath(); g.ellipse(120, 89, 46, 11, -.05, 0, TAU); g.stroke(); g.fillStyle = 'rgba(120,90,40,.15)'; g.fillRect(0, 0, w, h); }, 1, 1);
  return FPV_TX;
}
// a brass shell: lathe profile of case, rim and ogive projectile
function fpvShellGeo() {
  const P = [[0, 0], [.05, 0], [.05, .012], [.044, .016], [.046, .02], [.046, .26], [.04, .275], [.04, .3], [.04, .33], [.036, .38], [.024, .43], [.008, .46], [0, .462]].map(p => new THREE.Vector2(p[0], p[1]));
  return new THREE.LatheGeometry(P, 24);
}
function fpvHand(sx, glove, cuffMat, sleeve) {
  const g = new THREE.Group(), h = makeHand({ skin: glove }, sx); g.add(h);
  h.traverse(o => { if (o.isMesh && o.material !== glove) o.visible = false; }); // no fingernails on a glove
  mesh(new THREE.SphereGeometry(1, 20, 14), glove, 0, .045, -.002, .05, .058, .024, 0, 0, 0, g);
  mesh(new THREE.SphereGeometry(1, 14, 10), glove, -sx * .03, .03, -.012, .022, .035, .018, 0, 0, sx * .5, g); // thumb pad
  mesh(new THREE.CylinderGeometry(.05, .038, .1, 20, 1, true), cuffMat, 0, -.035, 0, 1, 1, .72, 0, 0, 0, g); // gauntlet cuff
  mesh(new THREE.TorusGeometry(.049, .005, 6, 24), cuffMat, 0, -.085, 0, 1, .72, 1, Math.PI / 2, 0, 0, g);
  mesh(new THREE.CylinderGeometry(.058, .046, .5, 18), sleeve, 0, -.33, .005, 1, 1, .85, 0, 0, 0, g);
  mesh(new THREE.TorusGeometry(.05, .009, 6, 20), sleeve, 0, -.09, 0, 1, .8, 1, Math.PI / 2, 0, 0, g); // rolled cuff
  g.userData.hand = h; return g;
}
function fpvBuildRig(kind) {
  const T = fpvTex(), rig = new THREE.Group(); rig.userData.kind = kind;
  const armour = new THREE.MeshStandardMaterial({ map: T.paint, bumpMap: T.paintB, bumpScale: .012, roughness: .78, metalness: .25 });
  const gm = new THREE.MeshStandardMaterial({ map: T.gm, color: 0xe8ecf0, roughness: .4, metalness: .5 });
  const blued = matC(0x4a5058, { roughness: .42, metalness: .45 }), brass = matC(0xc9973c, { roughness: .28, metalness: .92 }), rubber = matC(0x141414, { roughness: .9 });
  const glove = new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: .62, bumpMap: T.glove, bumpScale: .004 }), cuff = matC(0x2c1f15, { roughness: .7 });
  const sleeve = new THREE.MeshStandardMaterial({ map: T.wool, roughness: 1 }), wood = matC(0x6b4a2c, { roughness: .85 });
  const Yb = -.43, gun = new THREE.Group(); rig.add(gun); rig.userData.gun = gun;
  const along = (geo, mat, x, y, z0, z1, sx = 1, sy = 1, par = gun) => { const m = mesh(geo, mat, x, y, (z0 + z1) / 2, sx, Math.abs(z1 - z0), sy, Math.PI / 2, 0, 0, par); return m; };
  // ---- armoured shield with a sighting window ----
  const S = new THREE.Shape(); S.moveTo(-2.8, -2.2); S.lineTo(2.8, -2.2); S.lineTo(2.8, 1.6); S.lineTo(-2.8, 1.6); S.closePath();
  const Hh = new THREE.Path(), wx = 1.16, wy0 = -.5, wy1 = .7, ch = .12;
  Hh.moveTo(-wx + ch, wy0); Hh.lineTo(-.3, wy0); Hh.absarc(0, wy0 + .02, .3, Math.PI, 0, false); Hh.lineTo(wx - ch, wy0); Hh.lineTo(wx, wy0 + ch); Hh.lineTo(wx, wy1 - ch); Hh.lineTo(wx - ch, wy1); Hh.lineTo(-wx + ch, wy1); Hh.lineTo(-wx, wy1 - ch); Hh.lineTo(-wx, wy0 + ch); Hh.closePath();
  S.holes.push(Hh);
  const sg = new THREE.ExtrudeGeometry(S, { depth: .045, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 18 });
  T.paint.repeat.set(.55, .55); T.paint.offset.set(.5, .6); T.paintB.repeat.copy(T.paint.repeat); T.paintB.offset.copy(T.paint.offset);
  const shield = mesh(sg, armour, 0, 0, -1.66, 1, 1, 1, -.06, 0, 0, rig);
  // window frame: angle iron round the slit, rivets, a sight notch on top
  const frame = new THREE.Group(); frame.position.z = -1.6; frame.rotation.x = -.06; rig.add(frame);
  mesh(G.box, armour, -wx - .03, (wy0 + wy1) / 2, .02, .06, wy1 - wy0, .07, 0, 0, 0, frame); mesh(G.box, armour, wx + .03, (wy0 + wy1) / 2, .02, .06, wy1 - wy0, .07, 0, 0, 0, frame);
  mesh(G.box, armour, 0, wy1 + .03, .02, wx * 2 + .1, .06, .07, 0, 0, 0, frame);
  for (const s of [-1, 1]) { mesh(G.box, armour, s * (wx - .32), wy0 - .03, .02, .55, .06, .07, 0, 0, 0, frame); }
  const rv = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 10, 6), matC(0x3d4335, { roughness: .6, metalness: .4 }), 120); let ri = 0; const _m = new THREE.Matrix4();
  const rivet = (x, y) => { if (ri < 120) { _m.makeScale(1, 1, .55).setPosition(x, y, .06); rv.setMatrixAt(ri++, _m); } };
  for (let y = wy0 + .06; y < wy1; y += .12) { rivet(-wx - .03, y); rivet(wx + .03, y); }
  for (let x = -wx + .05; x < wx; x += .13) rivet(x, wy1 + .03);
  for (let x = -2.6; x < 2.7; x += .2) { rivet(x, -1.05); if (Math.abs(x) > .45) rivet(x, wy0 - .1); }
  for (let x = -2.6; x < 2.7; x += .2) rivet(x, wy1 + .22);
  rv.count = ri; frame.add(rv);
  mesh(G.box, armour, 0, wy1 + .1, .03, .08, .1, .04, 0, 0, 0, frame); // sight vane
  // horizontal stiffener and stencilling on the lower plate
  mesh(G.box, armour, 0, -1.0, .03, 5.4, .07, .06, 0, 0, 0, frame);
  const sten = (txt, x, y, w) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), new THREE.MeshStandardMaterial({ map: T.sten(txt), transparent: true, roughness: .8, depthWrite: false })); m.position.set(x, y, .05); frame.add(m); };
  sten('No.1 GUN', -.78, -.72, .62); sten('DOVER BTY', .82, -.75, .62);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(.3, .21), new THREE.MeshStandardMaterial({ map: T.card, roughness: .5 })); card.position.set(1.02, -.33, .06); card.rotation.z = -.05; frame.add(card);
  for (const [x, y] of [[.88, -.24], [1.16, -.25], [.88, -.43], [1.16, -.42]]) mesh(G.box, matC(0xd8d0b0, { roughness: .9, transparent: true, opacity: .8 }), x, y, .065, .06, .02, .002, 0, 0, .7, frame); // tape
  // mantlet where the barrel passes through
  mesh(new THREE.SphereGeometry(.3, 28, 18, 0, TAU, 0, Math.PI / 2), armour, 0, Yb, -1.62, 1, 1, .55, -Math.PI / 2, 0, 0, gun);
  // ---- the gun itself, by weapon ----
  const muzzle = new THREE.Object3D(); gun.add(muzzle); rig.userData.muzzle = muzzle;
  const barrel = (len, r0, r1) => {
    const B = new THREE.Group(); gun.add(B);
    along(new THREE.CylinderGeometry(r1, r0, 1, 32), gm, 0, Yb, -1.25, -len);
    along(new THREE.CylinderGeometry(r0 * 1.4, r0 * 1.4, 1, 32), blued, 0, Yb, -1.25, -1.9); // jacket
    for (const z of [-2.2, -3.4]) along(new THREE.CylinderGeometry(r0 * 1.22, r0 * 1.22, 1, 28), blued, 0, Yb, z, z - .08);
    along(new THREE.CylinderGeometry(r1 * 1.25, r1 * 1.25, 1, 28), blued, 0, Yb, -len + .55, -len + .1); // muzzle swell
    // muzzle brake: a slotted block
    const mb = new THREE.Group(); mb.position.set(0, Yb, -len - .1); gun.add(mb);
    mesh(G.box, blued, 0, 0, -.16, r1 * 3.2, r1 * 2.2, .36, 0, 0, 0, mb);
    for (const z of [-.06, -.16, -.26]) for (const s of [-1, 1]) mesh(G.box, MT.dark, s * r1 * 1.62, 0, z, .02, r1 * 1.5, .05, 0, 0, 0, mb);
    muzzle.position.set(0, Yb, -len - .4);
    // recoil buffer and recuperator cylinders over the barrel
    for (const s of [-1, 1]) { along(new THREE.CylinderGeometry(.04, .04, 1, 20), gm, s * .1, Yb - .13, -1.2, -2.6); along(new THREE.CylinderGeometry(.046, .046, 1, 20), blued, s * .1, Yb - .13, -2.55, -2.65); }
    return B;
  };
  const breech = () => {
    mesh(G.box, blued, 0, Yb - .02, -1.08, .28, .24, .4, 0, 0, 0, gun);
    mesh(G.box, gm, 0, Yb - .02, -.875, .24, .2, .015, 0, 0, 0, gun); // breech face
    mesh(G.box, blued, .07, Yb - .04, -.865, .05, .15, .02, 0, 0, 0, gun); // sliding wedge
    const lever = mesh(G.box, brass, .16, Yb - .04, -.92, .02, .02, .16, 0, .35, 0, gun);
    mesh(G.sph, brass, .19, Yb - .04, -.85, .035, .035, .035, 0, 0, 0, gun);
    // cradle side plates
    for (const s of [-1, 1]) mesh(G.box, armour, s * .165, Yb - .1, -1.25, .025, .2, .7, 0, 0, 0, gun);
  };
  const handwheel = (x, axisSide) => {
    const w = new THREE.Group(); w.position.set(x, Yb - .06, -1.1); w.rotation.z = Math.PI / 2; gun.add(w);
    mesh(new THREE.TorusGeometry(.1, .01, 10, 40), brass, 0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0, w);
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, sp = mesh(G.cyl, brass, Math.cos(a) * .05, 0, Math.sin(a) * .05, .01, .1, .01, 0, -a, Math.PI / 2, w); sp.rotation.set(0, -a, Math.PI / 2); }
    mesh(G2.cyl, gm, 0, 0, 0, .045, .04, .045, 0, 0, 0, w);
    mesh(G2.cyl, wood, 0, -axisSide * .045, .09, .02, .07, .02, 0, 0, 0, w); // spinner knob
    mesh(G.box, armour, x - axisSide * .08, Yb - .06, -1.1, .14, .035, .035, 0, 0, 0, gun); // axle housing
    return w;
  };
  rig.userData.ew = null; rig.userData.tw = null; rig.userData.spin = null;
  if (kind === 'gatling') {
    mesh(G.box, blued, 0, Yb, -1.05, .34, .3, .55, 0, 0, 0, gun);
    mesh(G.box, armour, 0, Yb + .17, -1.05, .3, .04, .5, 0, 0, 0, gun);
    const sp = new THREE.Group(); sp.position.set(0, Yb, 0); gun.add(sp); rig.userData.spin = sp;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; along(new THREE.CylinderGeometry(.026, .03, 1, 16), gm, Math.cos(a) * .075, Math.sin(a) * .075, -1.2, -4.4, 1, 1, sp); }
    for (const z of [-1.4, -2.6, -4.3]) along(new THREE.CylinderGeometry(.115, .115, 1, 28), blued, 0, 0, z, z - .07, 1, 1, sp);
    along(new THREE.CylinderGeometry(.06, .06, 1, 18), gm, 0, 0, -1.2, -4.35, 1, 1, sp);
    muzzle.position.set(0, Yb, -4.5);
    // ammo can and a drooping belt of brass rounds
    mesh(G.box, matC(0x4e5638, { roughness: .7 }), -.55, Yb - .28, -1.1, .26, .3, .4, 0, 0, 0, gun);
    const rd = new THREE.InstancedMesh(new THREE.CylinderGeometry(.012, .012, .1, 10), brass, 26);
    for (let i = 0; i < 26; i++) { const u = i / 25, x = lerp(-.5, -.16, u), y = Yb - .12 - Math.sin(u * Math.PI) * .12 + u * .05; _m.makeRotationZ(Math.PI / 2 * 0).setPosition(x, y, -1.05); rd.setMatrixAt(i, _m); }
    gun.add(rd);
  } else if (kind === 'rocket') {
    breech();
    for (const s of [-1, 1]) { // a 2x2 pod either side
      const pod = new THREE.Group(); pod.position.set(s * .82, Yb - .12, -2.3); pod.scale.setScalar(.62); gun.add(pod);
      mesh(G.box, armour, 0, 0, 0, .42, .42, 1.6, 0, 0, 0, pod);
      for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
        mesh(new THREE.CylinderGeometry(.085, .085, .04, 20, 1, true), blued, a * .1, b * .1, .8, 1, 1, 1, Math.PI / 2, 0, 0, pod);
        mesh(new THREE.CircleGeometry(.08, 20), MT.dark, a * .1, b * .1, .79, 1, 1, 1, 0, 0, 0, pod);
        mesh(new THREE.ConeGeometry(.045, .07, 16, 1, true), gm, a * .1, b * .1, .72, 1, 1, 1, -Math.PI / 2, 0, 0, pod); // rocket nozzle
      }
      for (const z of [-.6, 0, .6]) mesh(G.box, blued, 0, 0, z, .44, .44, .04, 0, 0, 0, pod);
    }
    muzzle.position.set(0, Yb, -2.8);
    along(new THREE.CylinderGeometry(.05, .05, 1, 18), gm, 0, Yb, -1.2, -2.6);
  } else if (kind === 'mortar') {
    mesh(G.box, armour, 0, Yb - .2, -1.15, .5, .12, .7, 0, 0, 0, gun);
    const tb = new THREE.Group(); tb.position.set(.78, Yb - .4, -1.9); tb.rotation.set(.9, 0, -.12); tb.scale.setScalar(.6); gun.add(tb);
    mesh(new THREE.CylinderGeometry(.16, .17, 2.2, 32), gm, 0, 1.1, 0, 1, 1, 1, 0, 0, 0, tb);
    mesh(new THREE.CylinderGeometry(.2, .2, .14, 32), blued, 0, 2.15, 0, 1, 1, 1, 0, 0, 0, tb);
    mesh(new THREE.CylinderGeometry(.19, .19, .1, 32), brass, 0, .7, 0, 1, 1, 1, 0, 0, 0, tb);
    for (const s of [-1, 1]) mesh(G.cyl, blued, s * .28, -.1, .3, .04, 1.2, .04, -.5, 0, s * .3, tb);
    const mo = new THREE.Object3D(); mo.position.set(0, 2.4, 0); tb.add(mo); rig.userData.muzzle = mo;
    rig.userData.mbomb = true;
  } else if (kind === 'rail') {
    breech();
    for (const s of [-1, 1]) mesh(G.box, gm, 0, Yb + s * .11, -3.4, .14, .05, 4.8, 0, 0, 0, gun);
    const glow = new THREE.MeshStandardMaterial({ color: 0xb06030, emissive: 0x3aa8ff, emissiveIntensity: .4, roughness: .3, metalness: .9 }); rig.userData.glow = glow;
    for (let z = -1.4; z > -5.6; z -= .32) mesh(new THREE.TorusGeometry(.12, .02, 10, 28), glow, 0, Yb, z, 1, 1, 1, 0, 0, 0, gun);
    mesh(G.box, armour, -.55, Yb - .2, -1.1, .3, .3, .5, 0, 0, 0, gun); // capacitor bank
    for (let i = 0; i < 4; i++) mesh(G2.cyl, matC(0x30405a, { metalness: .6, roughness: .4 }), -.6 + (i % 2) * .1, Yb - .02, -1.0 - (i >> 1) * .14, .08, .08, .08, 0, 0, 0, gun);
    muzzle.position.set(0, Yb, -5.9);
  } else if (kind === 'water') {
    const nz = new THREE.Group(); nz.position.set(0, Yb, 0); gun.add(nz);
    mesh(G.sph, brass, 0, -.08, -1.35, .2, .2, .2, 0, 0, 0, nz); // swivel ball
    along(new THREE.CylinderGeometry(.05, .09, 1, 32), brass, 0, 0, -1.4, -3.2, 1, 1, nz);
    along(new THREE.CylinderGeometry(.075, .075, 1, 28), matC(0x2a2a2a, { roughness: .5 }), 0, 0, -3.2, -3.4, 1, 1, nz);
    for (const z of [-1.7, -2.2, -2.8]) along(new THREE.CylinderGeometry(.085, .085, 1, 28), brass, 0, 0, z, z - .04, 1, 1, nz);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, Yb - .2, -1.15), new THREE.Vector3(.2, Yb - .55, -1.0), new THREE.Vector3(.6, Yb - .6, -.7), new THREE.Vector3(.9, Yb - .5, -.3)]), 30, .07, 14), matC(0x9c2a1e, { roughness: .8 })); gun.add(hose);
    muzzle.position.set(0, Yb, -3.5);
  } else if (kind === 'harp') {
    breech(); barrel(3.2, .1, .085);
    along(new THREE.CylinderGeometry(.022, .022, 1, 12), gm, 0, Yb + .12, -1.4, -4.1);
    const head = new THREE.Group(); head.position.set(0, Yb + .12, -4.1); gun.add(head);
    mesh(new THREE.ConeGeometry(.06, .3, 18), gm, 0, 0, -.15, 1, 1, 1, -Math.PI / 2, 0, 0, head);
    for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; const b = mesh(G.box, gm, Math.cos(a) * .06, Math.sin(a) * .06, .02, .015, .015, .16, 0, 0, 0, head); b.rotation.set(Math.sin(a) * .5, -Math.cos(a) * .5, 0); }
    const rope = new THREE.Mesh(new THREE.TorusGeometry(.16, .022, 8, 40), matC(0xb59a64, { roughness: 1 })); rope.position.set(.6, Yb - .32, -1.1); rope.rotation.x = Math.PI / 2; gun.add(rope);
    const rope2 = rope.clone(); rope2.position.y += .04; rope2.scale.setScalar(.85); gun.add(rope2);
    muzzle.position.set(0, Yb + .12, -4.4);
  } else if (kind === 'treb') {
    for (const s of [-1, 1]) mesh(G.box, wood, s * .62, Yb - .14, -2.4, .1, .1, 3, 0, 0, 0, gun);
    mesh(G.box, wood, 0, Yb - .1, -3.7, 1.34, .09, .09, 0, 0, 0, gun);
    mesh(G.box, wood, 0, Yb + .3, -3.5, .04, .5, .04, 0, 0, 0, gun); // sight stick
    const rope = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-.5, Yb + .05, -1.0), new THREE.Vector3(0, Yb - .1, -2.0), new THREE.Vector3(.5, Yb + .05, -3.4)]), 24, .012, 6), matC(0xb59a64, { roughness: 1 })); gun.add(rope);
    muzzle.position.set(0, Yb + .6, -4);
  } else { // field gun (and cannon-style shells)
    breech(); barrel(6.2, .095, .07);
  }
  if (kind !== 'water' && kind !== 'treb') { rig.userData.ew = handwheel(.3, 1); rig.userData.tw = handwheel(-.3, -1); }
  // telescopic sight on the left of the breech, with a rubber eyecup
  const ts = new THREE.Group(); ts.position.set(-.2, Yb + .12, 0); ts.scale.setScalar(.75); gun.add(ts);
  along(new THREE.CylinderGeometry(.03, .03, 1, 24), blued, 0, 0, -1.3, -1.8, 1, 1, ts);
  along(new THREE.CylinderGeometry(.04, .034, 1, 24), rubber, 0, 0, -1.22, -1.32, 1, 1, ts);
  along(new THREE.CylinderGeometry(.038, .038, 1, 24), blued, 0, 0, -1.78, -1.88, 1, 1, ts);
  mesh(new THREE.CircleGeometry(.03, 24), new THREE.MeshStandardMaterial({ color: 0x1a3550, roughness: .05, metalness: 1 }), 0, 0, -1.219, 1, 1, 1, 0, 0, 0, ts);
  for (const z of [-1.45, -1.7]) mesh(G.box, blued, 0, -.06, z, .04, .1, .04, 0, 0, 0, ts);
  // range dial facing the gunner, with a needle
  const dl = new THREE.Group(); dl.position.set(.3, Yb + .13, -1.15); dl.rotation.x = -.15; dl.scale.setScalar(.8); gun.add(dl);
  mesh(new THREE.CylinderGeometry(.075, .08, .03, 36), brass, 0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0, dl);
  mesh(new THREE.CircleGeometry(.066, 36), new THREE.MeshStandardMaterial({ map: T.dial, roughness: .4 }), 0, 0, .016, 1, 1, 1, 0, 0, 0, dl);
  mesh(new THREE.CircleGeometry(.067, 36), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0, metalness: .2, transparent: true, opacity: .12 }), 0, 0, .021, 1, 1, 1, 0, 0, 0, dl);
  const ndl = new THREE.Group(); ndl.position.z = .019; dl.add(ndl); mesh(G.box, matC(0xa01e18), 0, .025, 0, .004, .05, .002, 0, 0, 0, ndl); rig.userData.needle = ndl;
  mesh(G.box, blued, .3, Yb + .05, -1.16, .025, .1, .025, 0, 0, 0, gun);
  // ready-use ammunition in a wooden rack on the left
  if (kind === 'field' || kind === 'harp' || kind === 'rail') {
    const sh = fpvShellGeo();
    const rk = new THREE.Group(); rk.position.set(-.62, Yb - .2, -1.3); rk.scale.setScalar(.7); gun.add(rk);
    mesh(G.box, wood, 0, -.08, 0, .46, .04, .55, 0, 0, 0, rk);
    for (const s of [-.32, .32]) mesh(G.box, wood, 0, -.03, s * .7, .46, .1, .035, 0, 0, 0, rk);
    for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(sh, brass); m.rotation.x = -Math.PI / 2; m.position.set(-.16 + i * .105, -.01, .24); rk.add(m); }
  }
  // spade grips, butterfly trigger and the gunner's gloved hands
  const grips = new THREE.Group(); grips.position.set(0, Yb + .13, -.7); gun.add(grips);
  for (const s of [-1, 1]) {
    mesh(new THREE.CylinderGeometry(.021, .021, .17, 20), rubber, s * .15, 0, 0, 1, 1, 1, 0, 0, 0, grips);
    for (let i = 0; i < 6; i++) mesh(new THREE.TorusGeometry(.021, .003, 6, 18), rubber, s * .15, -.06 + i * .024, 0, 1, 1, 1, Math.PI / 2, 0, 0, grips);
    mesh(G.cyl, gm, s * .15, .1, -.06, .025, .03, .14, Math.PI / 2, 0, 0, grips);
    mesh(G.cyl, gm, s * .15, -.1, -.06, .025, .03, .14, Math.PI / 2, 0, 0, grips);
  }
  mesh(G.cyl, gm, 0, .1, -.12, .025, .3, .025, 0, 0, Math.PI / 2, grips); mesh(G.cyl, gm, 0, -.1, -.12, .025, .3, .025, 0, 0, Math.PI / 2, grips);
  const trig = mesh(G.box, brass, 0, .075, -.03, .1, .012, .05, .2, 0, 0, grips); rig.userData.trig = trig;
  const hands = [];
  for (const sx of [-1, 1]) {
    const H = fpvHand(sx, glove, cuff, sleeve); grips.add(H);
    // palm faces the grip, fingers forward and wrapping round, thumb on top by the trigger
    const X = new THREE.Vector3(0, -sx, 0), Y = new THREE.Vector3(sx * .12, -.08, -1).normalize(), Z = new THREE.Vector3(sx, 0, 0);
    H.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z.crossVectors(X, Y).normalize()));
    H.position.set(sx * .15 + sx * .032, .0, .066); H.scale.setScalar(1.08);
    hands.push(H);
  }
  rig.userData.hands = hands;
  rig.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } });
  const pl = new THREE.PointLight(0xffe2b8, .55, 3.2); pl.position.set(0, .4, -.2); rig.add(pl);
  return rig;
}
function fpvPose() { // fingers wrap the grips once the rig is in the scene graph
  const R = FPV.rig; if (!R || R.userData.posed) return; R.updateMatrixWorld(true);
  for (const H of R.userData.hands) { const gp = H.userData.grip || [.92, .02]; setGrip(H.userData.hand, gp[0], gp[1], gp[2]); }
  R.userData.posed = true;
}
// ---------- overlay ----------
function fpvGlass() {
  if (FPV.glassDone) return; FPV.glassDone = true;
  const c = $('#fpvGlass'), g = c.getContext('2d'), w = c.width = 1024, h = c.height = 1024; _fseed = 21;
  for (let i = 0; i < 70; i++) { g.globalAlpha = .05 + fr() * .12; g.strokeStyle = '#fff'; g.lineWidth = .5 + fr(); const x = fr() * w, y = fr() * h, a = fr() * TAU, L = 20 + fr() * 160; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = fr() * w, y = fr() * h, r = 20 + fr() * 90, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.05)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < 260; i++) { g.globalAlpha = .1 + fr() * .3; g.fillStyle = fr() < .5 ? '#fff' : '#ccc'; g.beginPath(); g.arc(fr() * w, fr() * h, .5 + fr() * 1.6, 0, TAU); g.fill(); }
  // salt spray droplets
  for (let i = 0; i < 60; i++) { const x = fr() * w, y = fr() * h * .5 + (fr() < .5 ? 0 : h * .5), r = 3 + fr() * 9; g.globalAlpha = .18; g.strokeStyle = '#fff'; g.lineWidth = 1; g.beginPath(); g.arc(x, y, r, 0, TAU); g.stroke(); g.globalAlpha = .06; g.fillStyle = '#dff'; g.fill(); }
}
function fpvCompass(bearing) {
  const c = $('#fpvComp'); if (!c) return; const g = c.getContext('2d'), w = c.width, h = c.height;
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,14,10,.55)'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b8f0a0'; g.fillStyle = '#b8f0a0'; g.textAlign = 'center'; g.font = 'bold 13px ui-monospace,Consolas,monospace';
  const span = 90, px = w / span;
  for (let d = Math.floor(bearing - span / 2); d <= bearing + span / 2; d++) {
    if (d % 5) continue; const x = w / 2 + (d - bearing) * px, dd = ((d % 360) + 360) % 360;
    g.globalAlpha = 1 - Math.abs(x - w / 2) / (w / 2) * .7; g.lineWidth = dd % 15 ? 1 : 2; g.beginPath(); g.moveTo(x, h); g.lineTo(x, h - (dd % 15 ? 7 : 13)); g.stroke();
    if (dd % 15 === 0) g.fillText({ 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' }[dd] || String(dd).padStart(3, '0'), x, h - 17);
  }
  g.globalAlpha = 1; g.fillStyle = '#ffcf5a'; g.beginPath(); g.moveTo(w / 2 - 7, 0); g.lineTo(w / 2 + 7, 0); g.lineTo(w / 2, 9); g.fill();
}
function fpvSetUI(on) {
  document.body.classList.toggle('fpv', on); const b = $('#bFPV'); if (b) b.classList.toggle('on', on);
  if (on) fpvGlass();
}
// ---------- enter / leave ----------
function fpvAllowed() { return RUN && BASE.gun && ['wave', 'paused', 'cleared'].includes(GAME.state) && !GAME.casino; }
function enterFPV() {
  if (FPV.on || !fpvAllowed()) return;
  const gp = BASE.gun.g.getWorldPosition(_fv);
  FPV.yaw = clamp(AIM.has ? Math.atan2(AIM.x - gp.x, AIM.z - gp.z) : 0, -1.75, 1.75);
  FPV.pitch = AIM.has ? clamp(-Math.atan2(gp.y + 2.3, Math.hypot(AIM.x - gp.x, AIM.z - gp.z)), -.6, .5) : -.12;
  FPV.on = true; FPV.zoom = FPV.wz = 0; FPV.zh = false;
  camera.near = .03; camera.updateProjectionMatrix();
  if (!camera.parent) scene.add(camera);
  fpvSetUI(true); AU.ui && AU.ui();
}
function exitFPV() {
  if (!FPV.on) return; FPV.on = false;
  if (FPV.rig) FPV.rig.visible = false;
  if (BASE.gun) { BASE.gun.g.visible = true; fpvRestoreMuzzles(); }
  camera.near = .5; camera.fov = 42; camera.updateProjectionMatrix();
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (_) { }
  fpvSetUI(false); GAME.firing = false; AIM.sx = null; if (typeof layoutCamera === 'function') try { layoutCamera(); } catch (_) { }
}
function toggleFPV() { FPV.on ? exitFPV() : enterFPV(); }
function fpvLock() { if (GAME.touch) return; try { if (document.pointerLockElement !== cv && cv.requestPointerLock) cv.requestPointerLock(); } catch (_) { } }
function fpvWheel(dy) { FPV.wz = clamp(FPV.wz - dy * .0012, 0, 1); }
function fpvRestoreMuzzles() { const g = BASE.gun; if (g && g._mz0) { g.muzzles.forEach((m, i) => m.position.copy(g._mz0[i])); g._mz0 = null; } }
addEventListener('mousemove', e => {
  if (!FPV.on || GAME.touch || GAME.state !== 'wave') return;
  const locked = document.pointerLockElement === cv; if (!locked && !(e.buttons & 1)) return; // without the lock, drag to look
  if (typeof KC !== 'undefined' && KC.on) return;
  const s = .0021 * camera.fov / 55 * ((typeof SET !== 'undefined' && SET.sens) || 1);
  FPV.yaw = clamp(FPV.yaw - e.movementX * s, -1.75, 1.75); FPV.pitch = clamp(FPV.pitch - e.movementY * s * (SET.invY ? -1 : 1), -.62, .5);
});
addEventListener('keydown', e => {
  if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.code === 'KeyC' && !JF.on && !e.ctrlKey && !e.metaKey && !e.altKey && !e.repeat) { toggleFPV(); e.preventDefault(); }
  if (e.code === 'KeyZ' && FPV.on) FPV.zh = true;
});
addEventListener('keyup', e => { if (e.code === 'KeyZ') FPV.zh = false; });
addEventListener('mouseup', e => { if (e.button === 2) FPV.zh = false; });
document.addEventListener('pointerlockchange', () => { const l = document.pointerLockElement === cv; document.body.classList.toggle('fpvLocked', l); });
if ($('#bFPV')) $('#bFPV').onclick = e => { e.stopPropagation(); e.currentTarget.blur(); if (e.detail === 0) return; /* a real click or tap only: Space or Enter on a focused button must not switch views */ AU.init(); toggleFPV(); };
/* HUD buttons keep no keyboard focus, so Space (fire) never presses one by accident */
for (const b of document.querySelectorAll('#hBtns button')) b.addEventListener('mouseup', () => b.blur());
addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && e.target && e.target.closest && e.target.closest('#hBtns')) { e.preventDefault(); e.target.blur(); } }, true);
// ---------- per-frame ----------
function fpvTick(dt) { if (FPV.on && !fpvAllowed()) exitFPV(); }
function fpvCamera(dt) {
  const g = BASE.gun; if (!g) return;
  FPV.t += dt;
  const rdt = Math.min(dt, .05) / (GAME.ts || 1);
  if (GAME.state === 'wave') {
    // keyboard and joystick traverse
    const kx = (WASD.has('a') || WASD.has('q') ? 1 : 0) - (WASD.has('d') || WASD.has('e') ? 1 : 0), ky = (WASD.has('w') ? 1 : 0) - (WASD.has('s') ? 1 : 0), zs = camera.fov / 55;
    FPV.yaw = clamp(FPV.yaw + kx * 1.1 * zs * rdt, -1.75, 1.75); FPV.pitch = clamp(FPV.pitch + ky * .7 * zs * rdt, -.62, .5);
    const m = Math.hypot(JOY.dx, JOY.dy);
    if (GAME.touch && m > .08) { const v = 1.5 * Math.pow(m, 2) * zs; FPV.yaw = clamp(FPV.yaw - JOY.dx / m * v * rdt, -1.75, 1.75); FPV.pitch = clamp(FPV.pitch - JOY.dy / m * v * .6 * rdt, -.62, .5); }
  }
  FPV.zoom = lerp(FPV.zoom, FPV.zh ? 1 : FPV.wz, Math.min(1, rdt * 9));
  // rig
  const kind = (RUN && RUN.weapon) || 'field';
  if (!FPV.rig || FPV.rig.userData.kind !== kind) { if (FPV.rig) camera.remove(FPV.rig); FPV.rig = (typeof fpvRigFor === 'function' && fpvRigFor(kind)) || fpvBuildRig(kind); camera.add(FPV.rig); }
  const R = FPV.rig; R.visible = FPV.zoom < .55; fpvPose();
  g.g.visible = false;
  // camera at the gunner's eye, behind the shield
  const gp = g.g.getWorldPosition(_fv), cy = Math.cos(FPV.pitch), dir = _fv2.set(Math.sin(FPV.yaw) * cy, Math.sin(FPV.pitch), Math.cos(FPV.yaw) * cy);
  const rec = g.recoil || 0, bob = Math.sin(FPV.t * 1.4) * .006, sh = CAM.shake || 0;
  camera.position.set(gp.x - Math.sin(FPV.yaw) * .9, gp.y + 2.25 + bob, gp.z - Math.cos(FPV.yaw) * .9);
  if (sh > 0) { camera.position.x += rr(-1, 1) * sh * .15; camera.position.y += rr(-1, 1) * sh * .15; }
  _fq.copy(camera.position).add(dir); _fq.y += rec * .035 + (sh > 0 ? rr(-1, 1) * sh * .01 : 0);
  camera.lookAt(_fq);
  FPV.base = camera.aspect < 1 ? 55 + (1 - Math.max(.45, camera.aspect)) * 45 : 55; camera.fov = lerp(FPV.base, 14, FPV.zoom); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // the gun recoils into the gunner; wheels and dial follow the lay
  const u = R.userData; u.gun.position.z = rec * .16; u.gun.position.y = -rec * .02;
  if (u.ew) u.ew.rotation.y = FPV.pitch * 14; if (u.tw) u.tw.rotation.y = FPV.yaw * 9;
  if (u.spin && kind === 'gatling' && GAME.firing && GAME.state === 'wave') u.spin.rotation.z += dt * 40;
  if (u.glow) u.glow.emissiveIntensity = .15 + clamp(1 - GAME.cd / gunReload(), 0, 1) * .75 + Math.sin(FPV.t * 9) * .08;
  if (u.trig) u.trig.rotation.x = .2 + (GAME.firing ? .35 : 0);
  if (u.tickers) { const ch = clamp(1 - GAME.cd / gunReload(), 0, 1), st = { firing: GAME.firing && GAME.state === 'wave', ready: GAME.cd <= 0, charge: ch, rel: ch }; for (const f of u.tickers) f(dt, st); }
  // aim is wherever the centre of the sight lands
  const r = cv.getBoundingClientRect(); aimAt(r.left + r.width / 2, r.top + r.height / 2);
  const dist = Math.hypot(AIM.x - gp.x, AIM.z - gp.z);
  if (u.needle) u.needle.rotation.z = -(-Math.PI * .75 + clamp(dist / 520, 0, 1) * Math.PI * 1.5) + Math.PI / 2 - Math.PI / 2;
  // shots leave from the muzzle you can see
  R.updateMatrixWorld(true);
  const mw = u.muzzle.getWorldPosition(_fq);
  if (!g._mz0) g._mz0 = g.muzzles.map(m => m.position.clone());
  g.pitch.updateMatrixWorld(true); const lp = g.pitch.worldToLocal(mw.clone()); g.muzzles.forEach((m, i) => m.position.set(lp.x + (g.muzzles.length > 1 ? (i ? .25 : -.25) : 0), lp.y, lp.z));
  // HUD readouts, ten times a second
  fpvCompass((((135 - FPV.yaw * 180 / Math.PI) % 360) + 360) % 360);
  const ring = $('#fpvRing'); if (ring) { const f = clamp(1 - GAME.cd / gunReload(), 0, 1); ring.style.strokeDashoffset = String(289 * (1 - f)); ring.classList.toggle('rdy', f >= 1); }
  $('#fpvScopeMask').style.opacity = String(clamp((FPV.zoom - .4) / .3, 0, 1));
  FPV.hudT -= dt; if (FPV.hudT > 0) return; FPV.hudT = .1;
  let tg = null, best = 1e9; for (const b of boats) { if (b.state !== 'go' && b.state !== 'cross') continue; const d = Math.hypot(b.x - AIM.x, b.z - AIM.z); if (d < b.r + 4 && d < best) { best = d; tg = b; } }
  const W = curW(), ready = GAME.cd <= 0;
  $('#fpvRng').textContent = AIM.ok ? String(Math.round(dist * 9)).padStart(4, '0') + ' m' : '----';
  $('#fpvElv').textContent = (FPV.pitch >= 0 ? '+' : '') + (FPV.pitch * 180 / Math.PI).toFixed(1) + '°';
  $('#fpvBrg').textContent = String(Math.round((((135 - FPV.yaw * 180 / Math.PI) % 360) + 360) % 360)).padStart(3, '0') + '°';
  $('#fpvMag').textContent = (FPV.base / camera.fov).toFixed(1) + '×';
  $('#fpvWpn').textContent = W.name.toUpperCase();
  $('#fpvSt').textContent = !AIM.ok ? 'NO FIRING SOLUTION' : ready ? 'READY' : 'RELOADING';
  $('#fpvSt').className = !AIM.ok ? 'bad' : ready ? 'ok' : 'wait';
  const tb = $('#fpvTgt');
  if (tg) { tb.classList.add('on'); tb.innerHTML = `<b>TARGET</b> ${tg.T.name.toUpperCase()}<i><u style="width:${Math.round(clamp(tg.hp / tg.maxhp, 0, 1) * 100)}%"></u></i>`; } else tb.classList.remove('on');
  $('#fpv').classList.toggle('lock', !!tg);
}
