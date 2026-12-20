// ================= V4 (dev): the frog man in 3D =================
/* An original character, as before: a stout frog lounging on a Union Jack lily pad with a cigar and a glass of wine. Now a lit 3D model
   with wet, mottled skin, a pale belly, golden eyes with slot pupils, long-fingered hands and folded, webbed back legs. */
const FROG3 = { built: false, run: false, happy: true };
function frogSkinTex(pale) {
  const W = 1024, H = 512;
  const col = tex(W, H, c => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#44742a'); gr.addColorStop(.5, '#52852f'); gr.addColorStop(1, '#5f9236'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${R() < .5 ? '40,80,20' : '150,200,90'},${R() * .08})`; c.fillRect(R() * W, R() * H, rr(1, 4), rr(1, 4)); }
    for (let i = 0; i < 150; i++) { const x = R() * W, y = R() * H * .85, r0 = rr(8, 34), g2 = c.createRadialGradient(x, y, 0, x, y, r0); g2.addColorStop(0, 'rgba(34,62,22,.75)'); g2.addColorStop(.6, 'rgba(40,72,24,.55)'); g2.addColorStop(1, 'rgba(40,72,24,0)'); c.fillStyle = g2; c.beginPath(); c.ellipse(x, y, r0, r0 * rr(.6, 1), R() * 3, 0, TAU); c.fill(); if (x < r0) { c.beginPath(); c.ellipse(x + W, y, r0, r0, 0, 0, TAU); c.fill(); } }
    for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(190,220,120,${rr(.1, .3)})`; c.beginPath(); c.arc(R() * W, R() * H, rr(1, 3), 0, TAU); c.fill(); }
    /* the pale front: throat and belly, cream with faint grey marbling, fading into the green at the flanks */
    if (pale) { const cx = W / 2, g3 = c.createRadialGradient(cx, H * pale[1], 0, cx, H * pale[1], W * pale[0]); g3.addColorStop(0, 'rgba(232,230,186,1)'); g3.addColorStop(.6, 'rgba(214,220,160,.95)'); g3.addColorStop(1, 'rgba(160,196,100,0)'); c.save(); c.translate(cx, H * pale[1]); c.scale(1, pale[2]); c.translate(-cx, -H * pale[1]); c.fillStyle = g3; c.fillRect(0, -H, W, H * 3); c.restore();
      for (let i = 0; i < 120; i++) { c.fillStyle = `rgba(120,130,90,${rr(.04, .12)})`; c.beginPath(); c.ellipse(cx + rr(-1, 1) * W * pale[0] * .6, H * pale[1] + rr(-1, 1) * H * .3 * pale[2], rr(3, 12), rr(2, 7), R() * 3, 0, TAU); c.fill(); } } });
  const bump = tex(W, H, c => { c.fillStyle = '#707070'; c.fillRect(0, 0, W, H); for (let i = 0; i < 2600; i++) { const x = R() * W, y = R() * H, r0 = rr(2, 7), g2 = c.createRadialGradient(x, y, 0, x, y, r0); g2.addColorStop(0, 'rgba(255,255,255,.7)'); g2.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g2; c.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); } });
  for (const t of [col, bump]) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); t.anisotropy = 4; }
  return new THREE.MeshStandardMaterial({ map: col, bumpMap: bump, bumpScale: .003, roughness: .34, metalness: .02 });
}
function frogBuild() {
  FROG3.built = true; const sc = FROG3.scene = new THREE.Scene(); FROG3.cam = new THREE.PerspectiveCamera(26, 1.15, .1, 30);
  sc.add(new THREE.HemisphereLight(0xdff2ff, 0x2a4a30, .75)); const key = new THREE.DirectionalLight(0xfff2dc, 1.25); key.position.set(-2, 4, 4); sc.add(key); const rim = new THREE.DirectionalLight(0x9fd0ff, .7); rim.position.set(3, 2.5, -3); sc.add(rim);
  const F = FROG3.g = new THREE.Group(); sc.add(F);
  const skin = frogSkinTex([.2, .62, 1.5]), skinH = frogSkinTex([.19, .86, .55]), limb = frogSkinTex(null), pad = new THREE.MeshStandardMaterial({ color: 0xb8d47a, roughness: .35 }), dark = new THREE.MeshStandardMaterial({ color: 0x35591f, roughness: .4, side: THREE.DoubleSide });
  const th = n => { const a = []; for (let j = 0; j <= n; j++) a.push(.0001 + j / n * (Math.PI - .0002)); return a; };
  /* body: squat and pear-shaped, belly forward */
  const body = new THREE.Mesh(uhGrid(72, th(48), (x, y, z, v) => { const lo = uhS(.6, -.7, y), g = (cx, cy, cz, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (s * s));
    let r = 1 + .16 * g(0, -.25, .9, .6) + .06 * (g(.8, -.5, 0, .5) + g(-.8, -.5, 0, .5)); v.set(x * (.36 + .2 * lo) * r, .5 + y * .5 * (y < 0 ? .92 : 1), z * (.33 + .16 * lo) * r + .03); }), skin); F.add(body); FROG3.body = body;
  /* head: wide and flat, with a blunt snout, a mouth line right round the front and two domes for the eyes */
  const head = FROG3.head = new THREE.Group(); head.position.set(0, 1.02, .06); F.add(head);
  const hAt = (x, y, z, v) => { const f = z > 0 ? uhS(0, .4, z) : 0, g = (cx, cy, cz, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (s * s));
    let r = 1 + .3 * (g(.42, .8, .12, .3) + g(-.42, .8, .12, .3)) - .035 * f * Math.exp(-(((y + .12) / .035) ** 2)) + .05 * f * Math.exp(-(((y - .05) / .12) ** 2)) + .06 * g(0, -.7, .5, .5);
    return (v || new THREE.Vector3()).set(x * .5 * r, y * .3 * r, z * .4 * r + f * .13 * Math.exp(-(y * y) / .35)); };
  head.add(new THREE.Mesh(uhGrid(96, th(64), (x, y, z, v) => hAt(x, y, z, v)), skinH));
  /* lips: two soft rolls along the mouth line; the corners lift when he is pleased and drop when he is not */
  const lipM = new THREE.MeshStandardMaterial({ color: 0xc8687a, roughness: .28 }), lipG = new THREE.Group(); head.add(lipG); FROG3.lipG = lipG;
  FROG3.setLips = k => { while (lipG.children.length) { const m = lipG.children.pop(); m.geometry.dispose(); } const mk = (dy, r0, w) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24 - .5) * 2.15, y = -.12 + dy / .3 + k * .26 * Math.pow(Math.abs(a) / 1.08, 2.2), st = Math.sqrt(1 - y * y), p = hAt(Math.sin(a) * st, y, Math.cos(a) * st); p.z += .012; p.multiplyScalar(1.02); pts.push(p); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r0, 10), lipM); m.scale.set(1, w, 1); lipG.add(m); for (const e of [pts[0], pts[pts.length - 1]]) { const cap = new THREE.Mesh(new THREE.SphereGeometry(r0, 10, 8), lipM); cap.position.copy(e); lipG.add(cap); } }; mk(.02, .021, 1); mk(-.026, .027, 1); };
  /* nostrils and eardrums */
  for (const s of [-1, 1]) { const n = hAt(s * .1, .22, .97); mesh(new THREE.SphereGeometry(.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0x18280e }), n.x, n.y, n.z + .004, 1, .7, .6, 0, 0, 0, head);
    const e = hAt(s * .93, .1, -.2), d = mesh(new THREE.CircleGeometry(.06, 20), new THREE.MeshStandardMaterial({ color: 0x8a7a46, roughness: .5 }), e.x * 1.01, e.y, e.z, 1, 1, 1, 0, s * 1.35, 0, head); d.castShadow = false; }
  /* eyes: gold with a black slot, a glossy ball in each dome, lids above and below */
  const eyeT = tex(256, 256, c => { c.fillStyle = '#b8862a'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${R() < .5 ? '240,200,90' : '90,50,10'},${rr(.1, .4)})`; c.fillRect(R() * 256, R() * 256, 2, rr(2, 8)); }
    c.fillStyle = '#0a0a08'; c.beginPath(); c.ellipse(128, 128, 30, 13, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,225,130,.9)'; c.lineWidth = 2; c.stroke(); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(112, 114, 6, 0, TAU); c.fill(); });
  eyeT.repeat.set(2, 1); eyeT.offset.set(.5, 0); eyeT.wrapS = THREE.RepeatWrapping;
  FROG3.lids = []; FROG3.brows = [];
  for (const s of [-1, 1]) { const p = hAt(s * .42, .8, .12), eye = new THREE.Group(); eye.position.set(p.x * .96, p.y * .9, p.z + .04); head.add(eye);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(.105, 28, 20), new THREE.MeshStandardMaterial({ map: eyeT, roughness: .05, metalness: .1 })); ball.rotation.y = -Math.PI / 2 + s * .25; const bg = new THREE.Group(); bg.rotation.x = -.32; bg.add(ball); eye.add(bg);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(.112, 24, 14, 0, TAU, 0, Math.PI * .5), limb); lid.rotation.x = -.6; eye.add(lid); FROG3.lids.push(lid);
    const lo = new THREE.Mesh(new THREE.SphereGeometry(.111, 24, 10, 0, TAU, Math.PI * .68, Math.PI * .32), limb); lo.rotation.x = .1; eye.add(lo);
    const br = mesh(new THREE.CapsuleGeometry(.014, .12, 4, 8), new THREE.MeshStandardMaterial({ color: 0x24401a, roughness: .5 }), 0, .1, .1, 1, 1, 1, 0, 0, Math.PI / 2 + s * .5, eye); FROG3.brows.push(br); }
  /* limbs: tapered segments with round joints */
  const seg = (a, b, r0, r1, m = limb, par = F) => { const d = b.clone().sub(a), L = d.length(), g = new THREE.CylinderGeometry(r1, r0, L, 14), q = new THREE.Mesh(g, m); q.position.copy(a).add(b).multiplyScalar(.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); par.add(q); const j = new THREE.Mesh(new THREE.SphereGeometry(r1, 14, 10), m); j.position.copy(b); par.add(j); const j0 = new THREE.Mesh(new THREE.SphereGeometry(r0, 14, 10), m); j0.position.copy(a); par.add(j0); return q; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const hand = (w, dir, up, n = 4) => { const g = new THREE.Group(); g.position.copy(w); F.add(g); mesh(new THREE.SphereGeometry(.05, 14, 10), limb, 0, 0, 0, 1, .7, 1, 0, 0, 0, g); const side = new THREE.Vector3().crossVectors(dir, up).normalize();
    for (let i = 0; i < n; i++) { const sp = (i - (n - 1) / 2) * .38, d = dir.clone().addScaledVector(side, sp).normalize(), a = V(0, 0, 0), b = d.clone().multiplyScalar(.1), c2 = b.clone().addScaledVector(d, .08).addScaledVector(up, -.03); seg(a, b, .017, .014, limb, g); seg(b, c2, .014, .012, limb, g); mesh(new THREE.SphereGeometry(.021, 10, 8), pad, c2.x, c2.y, c2.z, 1, .8, 1, 0, 0, 0, g); } return g; };
  /* right arm: cigar held up near the mouth. left arm: the wine glass, raised */
  const S1 = V(-.36, .82, .08), E1 = V(-.6, .6, .3), W1 = V(-.42, .78, .52); seg(S1, E1, .075, .055); seg(E1, W1, .055, .04); hand(W1, V(.5, .4, .3).normalize(), V(0, 1, 0));
  const S2 = V(.36, .82, .08), E2 = V(.66, .62, .26), W2 = V(.72, .86, .46); seg(S2, E2, .075, .055); seg(E2, W2, .055, .04); hand(W2, V(0, .9, .3).normalize(), V(0, 0, 1));
  const cig = new THREE.Group(); cig.position.set(-.3, .86, .6); cig.rotation.set(.2, .5, Math.PI / 2 - .35); F.add(cig); mesh(new THREE.CylinderGeometry(.024, .02, .26, 12), new THREE.MeshStandardMaterial({ color: 0x7a4a22, roughness: .8 }), 0, 0, 0, 1, 1, 1, 0, 0, 0, cig); mesh(new THREE.CylinderGeometry(.0245, .0245, .03, 12), new THREE.MeshStandardMaterial({ color: 0xd9a63a, roughness: .4, metalness: .5 }), 0, -.05, 0, 1, 1, 1, 0, 0, 0, cig);
  FROG3.ember = mesh(new THREE.SphereGeometry(.022, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff7a2a }), 0, .13, 0, 1, .6, 1, 0, 0, 0, cig); mesh(new THREE.CylinderGeometry(.0235, .0235, .025, 12), new THREE.MeshStandardMaterial({ color: 0xb8b8b4, roughness: 1 }), 0, .118, 0, 1, 1, 1, 0, 0, 0, cig); FROG3.cig = cig;
  const glass = new THREE.Group(); glass.position.set(.74, .98, .5); glass.rotation.z = -.08; F.add(glass); const gm = new THREE.MeshStandardMaterial({ color: 0xeaf4f8, roughness: .05, metalness: .2, transparent: true, opacity: .35, side: THREE.DoubleSide });
  glass.add(new THREE.Mesh(new THREE.LatheGeometry([[.0, .0], [.06, .0], [.062, .008], [.012, .016], [.009, .15], [.03, .17], [.075, .23], [.082, .3], [.07, .37]].map(a => new THREE.Vector2(a[0], a[1])), 24), gm)); glass.add(new THREE.Mesh(new THREE.LatheGeometry([[0, .168], [.028, .172], [.072, .23], [.078, .285], [0, .285]].map(a => new THREE.Vector2(a[0], a[1])), 24), new THREE.MeshStandardMaterial({ color: 0x6a0f22, roughness: .1 })));
  /* back legs folded at his sides, long webbed feet out in front */
  for (const s of [-1, 1]) { const hip = V(s * .34, .2, 0), knee = V(s * .78, .34, .34), ank = V(s * .55, .08, .62), toe0 = V(s * .62, .035, .98); seg(hip, knee, .15, .1); seg(knee, ank, .1, .06); seg(ank, toe0.clone().lerp(ank, .55), .06, .05);
    const base = toe0.clone().lerp(ank, .55), tips = []; for (let i = 0; i < 5; i++) { const a = (i - 2) * .3 + s * .1, tip = base.clone().add(V(Math.sin(a) * .34, -.03, Math.cos(a) * .34)); tip.y = .03; seg(base, tip, .022, .014); mesh(new THREE.SphereGeometry(.026, 10, 8), pad, tip.x, tip.y, tip.z, 1, .7, 1, 0, 0, 0, F); tips.push(tip); }
    const wg = new THREE.BufferGeometry(), wp = []; for (let i = 0; i < 4; i++) { const m0 = tips[i].clone().lerp(base, .25), m1 = tips[i + 1].clone().lerp(base, .25); wp.push(base.x, base.y, base.z, m0.x, m0.y, m0.z, m1.x, m1.y, m1.z); } wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.computeVertexNormals(); F.add(new THREE.Mesh(wg, dark)); }
  /* the lily pad with its Union Jack, on rippling water, and the St George's flag on its pole */
  const ujT = tex(512, 512, c => { c.fillStyle = '#1e3a78'; c.fillRect(0, 0, 512, 512); c.strokeStyle = '#f7f4ec'; c.lineWidth = 60; c.beginPath(); c.moveTo(0, 0); c.lineTo(512, 512); c.moveTo(512, 0); c.lineTo(0, 512); c.stroke(); c.strokeStyle = '#c8202f'; c.lineWidth = 22; c.stroke(); c.fillStyle = '#f7f4ec'; c.fillRect(206, 0, 100, 512); c.fillRect(0, 206, 512, 100); c.fillStyle = '#c8202f'; c.fillRect(226, 0, 60, 512); c.fillRect(0, 226, 512, 60);
    for (let i = 0; i < 40; i++) { c.strokeStyle = 'rgba(0,40,0,.12)'; c.lineWidth = 2; c.beginPath(); c.moveTo(256, 256); const a = i / 40 * TAU; c.lineTo(256 + Math.cos(a) * 256, 256 + Math.sin(a) * 256); c.stroke(); } }); ujT.repeat.set(1, 1);
  const padG = new THREE.CylinderGeometry(1.25, 1.2, .05, 48); const padM = new THREE.Mesh(padG, [new THREE.MeshStandardMaterial({ color: 0x3f7a2a, roughness: .5 }), new THREE.MeshStandardMaterial({ map: ujT, roughness: .45 }), new THREE.MeshStandardMaterial({ color: 0x2f5a20, roughness: .6 })]); padM.position.y = -.02; F.add(padM);
  const water = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ color: 0x1f5f78, roughness: .12, metalness: .3 })); water.rotation.x = -Math.PI / 2; water.position.y = -.06; sc.add(water);
  FROG3.rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.34, 48), new THREE.MeshBasicMaterial({ color: 0xbfe6f4, transparent: true, opacity: .4 })); r.rotation.x = -Math.PI / 2; r.position.y = -.05; sc.add(r); FROG3.rings.push(r); }
  mesh(new THREE.CylinderGeometry(.015, .015, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0xbfbab0, roughness: .4, metalness: .6 }), -1.02, .8, -.3, 1, 1, 1, 0, 0, 0, F); mesh(new THREE.SphereGeometry(.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd9a63a, metalness: .7, roughness: .3 }), -1.02, 1.62, -.3, 1, 1, 1, 0, 0, 0, F);
  const fg = new THREE.PlaneGeometry(.6, .38, 12, 4); fg.translate(.3, 0, 0); FROG3.flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: MT.cross.map, side: THREE.DoubleSide, roughness: .8 })); FROG3.flag.position.set(-1.0, 1.38, -.3); FROG3.flag.userData.base = Float32Array.from(fg.attributes.position.array); F.add(FROG3.flag);
  /* smoke from the cigar, and sweat for the bad days */
  FROG3.smoke = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8dcde, transparent: true, opacity: 0, depthWrite: false })); m.userData.t = i / 14; sc.add(m); FROG3.smoke.push(m); }
  FROG3.sweat = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), new THREE.MeshStandardMaterial({ color: 0x9fd4f5, roughness: .05, transparent: true, opacity: .85 })); m.scale.set(.8, 1.3, .8); m.userData.t = i / 4; head.add(m); FROG3.sweat.push(m); }
  FROG3.sac = mesh(new THREE.SphereGeometry(.2, 24, 16), frogSkinTex([.5, .5, 2]), 0, .86, .22, 1.3, .7, 1, 0, 0, 0, F);
}
function frogLoop() {
  if ($('#frog').classList.contains('hide') || !FROG3.cv || !FROG3.cv.isConnected) { FROG3.run = false; return; } requestAnimationFrame(frogLoop);
  const cv = FROG3.cv, W = cv.clientWidth || 340, H = cv.clientHeight || 290, r = miniRenderer(cv); r.setSize(W, H, false); const t = performance.now() / 1000, hp = FROG3.happy, c = FROG3.cam;
  if (FROG3.dbg) { c.position.set(...FROG3.dbg.p); c.lookAt(...FROG3.dbg.t); } else { c.position.set(Math.sin(t * .25) * .5, 1.15, 4.6); c.lookAt(0, .62, 0); } c.aspect = W / H; c.updateProjectionMatrix();
  FROG3.g.rotation.y = Math.sin(t * .5) * .08; FROG3.g.position.y = Math.sin(t * 1.2) * .012; FROG3.g.rotation.z = Math.sin(t * .8) * .012;
  FROG3.body.scale.set(1 + Math.sin(t * 2.2) * .012, 1, 1 + Math.sin(t * 2.2) * .02); FROG3.sac.scale.set(1.3 + Math.max(0, Math.sin(t * (hp ? 3 : 6))) * .22, .7 + Math.max(0, Math.sin(t * (hp ? 3 : 6))) * .16, 1 + Math.max(0, Math.sin(t * (hp ? 3 : 6))) * .25);
  FROG3.head.rotation.set(hp ? -.06 + Math.sin(t * 1.1) * .03 : .08 + Math.sin(t * 9) * .008, Math.sin(t * .7) * .12, hp ? Math.sin(t * .9) * .03 : 0);
  const blink = (t % 3.7) < .14; FROG3.lids.forEach(l => l.rotation.x = lerp(l.rotation.x, blink ? .75 : hp ? -.5 : -.95, .4)); FROG3.brows.forEach((b, i) => { b.visible = !hp; });
  FROG3.ember.material.color.setHSL(.06, 1, .5 + Math.sin(t * 5) * .12);
  const tip = FROG3.ember.getWorldPosition(new THREE.Vector3()); FROG3.smoke.forEach(m => { const u = (t * .22 + m.userData.t) % 1; m.position.set(tip.x + Math.sin(u * 9 + m.userData.t * 20) * .06 * u, tip.y + u * .9, tip.z + Math.cos(u * 7) * .03); m.scale.setScalar(1 + u * 5); m.material.opacity = (1 - u) * .32 * Math.min(1, u * 8); });
  FROG3.sweat.forEach((m, i) => { m.visible = !hp; const u = (t * .6 + m.userData.t) % 1, s = i % 2 ? 1 : -1; m.position.set(s * (.3 + (i > 1 ? .14 : 0)), .28 - u * .35, .32 - (i > 1 ? .2 : 0) - u * .04); m.material.opacity = .85 * (1 - u); });
  FROG3.rings.forEach((q, i) => { const u = (t * .25 + i / 3) % 1; q.scale.setScalar(1 + u * 1.6); q.material.opacity = .4 * (1 - u); });
  const p = FROG3.flag.geometry.attributes.position, b = FROG3.flag.userData.base; for (let i = 0; i < p.count; i++) { const x = b[i * 3]; p.setZ(i, Math.sin(x * 9 - t * 6) * .04 * (x / .6)); } p.needsUpdate = true;
  r.render(FROG3.scene, c);
}
function frog3D(happy) {
  if (!FROG3.built) frogBuild(); FROG3.happy = !!happy; FROG3.setLips(happy ? 1 : -1);
  const art = $('#frogArt'); art.innerHTML = ''; const cv = FROG3.cv = FROG3.cv || document.createElement('canvas'); cv.style.cssText = 'width:min(340px,80vw);height:290px;display:block;border-radius:14px;background:linear-gradient(#9fc8e6,#d8ecf4 55%,#3d7f98 56%,#1f5f78)'; art.appendChild(cv);
  if (!FROG3.run) { FROG3.run = true; setTimeout(frogLoop, 30); }
}
Object.assign(window.REFORT, { FROG3, frog3D });
