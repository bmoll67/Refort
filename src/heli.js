// ================= gunship helicopter =================
// An original tandem-seat attack helicopter: a lofted, slab-sided armoured fuselage that tapers into a slim tail boom,
// a stepped two-seat canopy with framed flat panels and helmeted crew, twin engine nacelles with intakes and angled
// exhaust suppressors, stub wings with rocket pods and missile racks, a chin gun turret, a nose sensor ball, a swept
// fin with a four-blade tail rotor, a tail-wheel undercarriage and a four-blade main rotor with grips, pitch links and
// tapered, drooping blades. Worn olive paint with panel lines, rivets, scuffs and exhaust staining.
var HELI_KIT = null, HELI_HD = false; // HD skin switches on once the camo generator has loaded (end of helifly.js)
const HELI_TILE = 3.2; // metres of airframe per camo tile: about twice the jets' texel density (640 px a metre), so the skin stays sharp up close
function heliKit() {
  if (HELI_KIT) return HELI_KIT;
  const K = {};
  /* paint: mottled olive with panel lines, rivet rows, scuffs and soot */
  K.paintTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#4b5640'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = (Math.random() - .5) * 26; g.fillStyle = `rgba(${78 + v},${90 + v},${66 + v},${.25 + Math.random() * .35})`; const s = 2 + Math.random() * 14; g.fillRect(Math.random() * w, Math.random() * h, s, s * (.3 + Math.random())); }
    g.strokeStyle = 'rgba(20,24,16,.55)'; g.lineWidth = 1.4;
    for (let x = 0; x < w; x += 64) { g.beginPath(); g.moveTo(x + (x % 128 ? 6 : 0), 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 4); g.stroke(); }
    g.fillStyle = 'rgba(25,28,20,.6)'; for (let x = 8; x < w; x += 64) for (let y = 3; y < h; y += 7) g.fillRect(x, y, 1.4, 1.4);
    g.fillStyle = 'rgba(150,150,130,.18)'; for (let i = 0; i < 160; i++) g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 1);
    for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(30,32,26,${.08 + Math.random() * .1})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 30, 3 + Math.random() * 10, 0, 0, TAU); g.fill(); }
  });
  K.paintBump = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3c3c3c'; g.lineWidth = 1.5;
    for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 2); g.stroke(); }
    g.fillStyle = '#b0b0b0'; for (let x = 4; x < w; x += 32) for (let y = 2; y < h; y += 4) g.fillRect(x, y, 1, 1);
  }, 1, 1, false);
  if (HELI_HD) { // the high-resolution camouflage skin: panel lines, rivets, hatches, stencils, grime and chipped paint
    const T = jgCamoTex(), D = heliDetailTex();
    const PM = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
    K.paint = heliShade(new PM({ map: T.map, bumpMap: T.bump, bumpScale: .014, roughnessMap: T.rough, roughness: .97, metalness: .14, clearcoat: .22, clearcoatRoughness: .55, side: THREE.DoubleSide }), D);
    K.paint2 = heliShade(new PM({ map: T.map, bumpMap: T.bump, bumpScale: .014, roughnessMap: T.rough, color: 0xb8bcae, roughness: .97, metalness: .12, clearcoat: .18, clearcoatRoughness: .6, side: THREE.DoubleSide }), D);
    K.blade = new THREE.MeshStandardMaterial({ map: T.map, bumpMap: T.bump, bumpScale: .006, roughnessMap: T.rough, color: 0x50544c, roughness: .8, metalness: .3, side: THREE.DoubleSide });
  } else {
    K.paint = new THREE.MeshStandardMaterial({ map: K.paintTex, bumpMap: K.paintBump, bumpScale: .02, roughness: .62, metalness: .25 });
    K.paint2 = new THREE.MeshStandardMaterial({ map: K.paintTex, bumpMap: K.paintBump, bumpScale: .02, color: 0xc8ccc0, roughness: .66, metalness: .2 });
    K.blade = matC(0x2b2f31, { roughness: .45, metalness: .35 });
  }
  K.dark = matC(0x23272a, { roughness: .5, metalness: .6 });
  K.black = matC(0x121416, { roughness: .7, metalness: .3 });
  K.steel = matC(0x9aa1a8, { roughness: .28, metalness: .9 });
  K.rubber = matC(0x141414, { roughness: .95 });
  K.soot = matC(0x1d1c1a, { roughness: .9, metalness: .1 });
  K.glass = new THREE.MeshStandardMaterial({ color: 0x2a3d4e, roughness: .04, metalness: .85, transparent: true, opacity: .58, side: THREE.DoubleSide, depthWrite: false });
  K.lens = matC(0x0b1620, { roughness: .05, metalness: 1, emissive: 0x0c1a28 });
  K.helmet = matC(0x3c4434, { roughness: .5 });
  K.visor = matC(0x101820, { roughness: .1, metalness: .8 });
  K.tip = matC(0xe8e2c8, { roughness: .5 });
  K.missile = matC(0x6c705c, { roughness: .5, metalness: .3 });
  K.warn = matC(0xc9a227, { roughness: .5 });
  K.cross = new THREE.MeshStandardMaterial({ map: tex(64, 64, (c) => { c.fillStyle = '#f2f2ee'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#c8202f'; c.fillRect(26, 0, 12, 64); c.fillRect(0, 26, 64, 12); }), roughness: .7 });
  K.serial = new THREE.MeshStandardMaterial({ map: tex(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(20,20,16,.9)'; c.font = 'bold 40px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RFT 01', w / 2, h / 2 + 2); }), transparent: true, roughness: .7, depthWrite: false });
  HELI_KIT = K; return K;
}
/* a fine detail texture laid over the camo at about half a metre a tile: paint grain, micro scratches, dust and tiny
   chips, so the skin stays crisp right up to the canopy instead of going soft */
var HELI_DT = null;
function heliDetailTex() {
  if (HELI_DT) return HELI_DT; const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const im = g.createImageData(N, N), d = im.data; for (let i = 0; i < d.length; i += 4) { const v = 128 + (Math.random() - .5) * 18; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(im, 0, 0);
  const wrap = fn => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) fn(ox, oy); };
  for (let k = 0; k < 420; k++) { const x = Math.random() * N, y = Math.random() * N, a = Math.random() * Math.PI, L = 4 + Math.random() * 28, l = Math.random() < .5; g.strokeStyle = l ? 'rgba(200,200,200,.35)' : 'rgba(60,60,60,.3)'; g.lineWidth = .6 + Math.random() * .8;
    wrap((ox, oy) => { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + Math.cos(a) * L, y + oy + Math.sin(a) * L); g.stroke(); }); }
  for (let k = 0; k < 900; k++) { const x = Math.random() * N, y = Math.random() * N, r = .5 + Math.random() * 1.6; g.fillStyle = Math.random() < .6 ? 'rgba(175,175,175,.45)' : 'rgba(70,70,70,.4)'; wrap((ox, oy) => { g.beginPath(); g.arc(x + ox, y + oy, r, 0, TAU); g.fill(); }); }
  for (let k = 0; k < 60; k++) { const x = Math.random() * N, y = Math.random() * N, r = 10 + Math.random() * 40, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, Math.random() < .5 ? 'rgba(150,150,150,.25)' : 'rgba(105,105,105,.25)'); gr.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = gr; wrap((ox, oy) => g.fillRect(x - r + ox, y - r + oy, r * 2, r * 2)); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4; return HELI_DT = t;
}
/* shader additions for the skin: the detail texture modulates colour and roughness, and a Fresnel term adds the cool
   sky sheen that paint picks up at grazing angles, so the shape reads clearly from every side */
function heliShade(m, D) {
  m.onBeforeCompile = sh => {
    sh.uniforms.detailMap = { value: D };
    sh.fragmentShader = 'uniform sampler2D detailMap;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\n  vec3 hdT = texture2D( detailMap, vUv * 6.4 ).rgb;\n  diffuseColor.rgb *= hdT * 2.0;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = clamp( roughnessFactor * ( 1.6 - hdT.r * 1.2 ), 0.3, 1.0 );')
      .replace('#include <output_fragment>', '  float hdF = pow( 1.0 - abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 3.0 );\n  outgoingLight += hdF * 0.16 * vec3( 0.72, 0.84, 1.0 ) * ( 0.4 + 0.6 * diffuseColor.g * 3.0 );\n#include <output_fragment>');
  };
  m.customProgramCacheKey = () => 'heliSkin'; return m;
}
/* loft a closed body through rounded-rectangle sections: [z, half width, height above centre, depth below centre, centre y] */
function heliLoft(secs, n = 4, seg = 24, caps = true) {
  if (HELI_HD) seg *= 2; // twice the sections round the body in high detail
  const pos = [], uv = [], idx = [], R = seg + 1;
  secs.forEach(([z, w, t, b, yc]) => {
    let arc = 0, px = null, py = null;
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), e = 2 / n; // starts under the belly, so the texture seam is hidden
      const x = w * Math.sign(c) * Math.pow(Math.abs(c), e), y = yc + (s > 0 ? t : b) * Math.sign(s) * Math.pow(Math.abs(s), e);
      if (px !== null) arc += Math.hypot(x - px, y - py); px = x; py = y;
      pos.push(x, y, z); uv.push(arc / HELI_TILE, z / HELI_TILE); // laid on in metres, so camo and panels keep their size
    }
  });
  for (let k = 0; k < secs.length - 1; k++) for (let i = 0; i < seg; i++) { const a = k * R + i, b = a + R; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  if (caps) for (const [k, flip] of [[0, false], [secs.length - 1, true]]) { // close both ends, so nothing is see-through
    const [z, , , , yc] = secs[k], c = pos.length / 3; pos.push(0, yc, z); uv.push(.5, z / HELI_TILE);
    for (let i = 0; i < seg; i++) { const a = k * R + i, b = a + 1; if (flip) idx.push(c, b, a); else idx.push(c, a, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  g.userData.uvOK = true; return g;
}
/* box-project the camo onto any painted part that wasn't lofted (boxes, fins, cylinders), in metres in the hull's own
   space, one projection per triangle so it never smears */
function heliSkinUV(hull, mats) {
  hull.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(hull.matrixWorld).invert(), m = new THREE.Matrix4(), nm = new THREE.Matrix3();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  hull.traverse(o => {
    if (!o.isMesh || !mats.includes(o.material) || o.geometry.userData.uvOK) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); m.multiplyMatrices(inv, o.matrixWorld);
    const P = g.attributes.position, uv = new Float32Array(P.count * 2);
    for (let i = 0; i < P.count; i += 3) {
      a.fromBufferAttribute(P, i).applyMatrix4(m); b.fromBufferAttribute(P, i + 1).applyMatrix4(m); c.fromBufferAttribute(P, i + 2).applyMatrix4(m);
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)); const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
      [a, b, c].forEach((v, k) => { const j = (i + k) * 2;
        if (ax >= ay && ax >= az) { uv[j] = v.z / HELI_TILE; uv[j + 1] = v.y / HELI_TILE + .37; }
        else if (ay >= az) { uv[j] = v.x / HELI_TILE + .13; uv[j + 1] = v.z / HELI_TILE; }
        else { uv[j] = v.x / HELI_TILE + .61; uv[j + 1] = v.y / HELI_TILE + .21; } });
    }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData.uvOK = true; o.geometry = g;
  });
}
/* rounder primitives for the high-detail model (same sizes as the shared low-poly ones) */
var HELI_G = null;
function heliG() {
  if (!HELI_HD) return G;
  return HELI_G || (HELI_G = { box: G.box, cyl: new THREE.CylinderGeometry(.5, .5, 1, 32), cone: new THREE.ConeGeometry(.5, 1, 32), sph: new THREE.SphereGeometry(.5, 32, 22) });
}
/* flat panel extruded sideways from a (z, y) outline */
function heliFin(pts, th) {
  const sh = new THREE.Shape(); pts.forEach(([z, y], i) => i ? sh.lineTo(z, y) : sh.moveTo(z, y));
  const g = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: true, bevelThickness: th * .3, bevelSize: th * .3, bevelSegments: 1 }); g.translate(0, 0, -th / 2); g.rotateY(-Math.PI / 2); return g;
}
function makeHeli() {
  const G = heliG(), K = heliKit(), g = new THREE.Group(), hull = new THREE.Group(); g.add(hull);
  const M = (geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => mesh(geo, mat, x, y, z, sx, sy, sz, rx, ry, rz, hull);
  // ---- fuselage: narrow armoured nose, widest under the engines, then a long tapering boom ----
  const fus = new THREE.Mesh(heliLoft([
    [4.75, .04, .04, .04, -.22], [4.55, .3, .26, .32, -.22], [4.15, .5, .45, .5, -.18], [3.5, .6, .55, .68, -.12], [2.6, .64, .58, .82, -.06],
    [1.6, .7, .6, .92, 0], [.6, .76, .66, 1.0, .04], [-.5, .8, .7, 1.02, .08], [-1.5, .76, .66, .92, .14], [-2.4, .58, .52, .66, .3],
    [-3.3, .36, .38, .38, .5], [-4.6, .26, .28, .27, .62], [-6.2, .2, .23, .21, .72], [-7.25, .16, .2, .18, .78], [-7.45, .03, .03, .03, .78]
  ], 4.5, 28), K.paint); fus.castShadow = true; hull.add(fus);
  // engine deck between the nacelles and the mast fairing
  hull.add(new THREE.Mesh(heliLoft([[1.3, .02, .02, .02, .72], [1.0, .45, .3, .1, .72], [-.6, .55, .45, .1, .76], [-2.2, .45, .3, .1, .76], [-2.9, .04, .04, .04, .7]], 4, 18), K.paint));
  M(G.cyl, K.paint, 0, 1.45, -.3, .55, .7, .55);
  M(G.cyl, K.dark, 0, 1.95, -.3, .22, .5, .22);
  // ---- stepped tandem canopy: flat tinted panels with frames, gunner in front, pilot higher behind ----
  const can = new THREE.Mesh(heliLoft([[4.0, .05, .02, .1, .42], [3.6, .45, .42, .1, .42], [2.6, .55, .55, .1, .42], [2.05, .56, .58, .1, .42], [1.8, .58, .86, .1, .42], [.7, .6, .92, .1, .42], [.1, .5, .62, .1, .5], [-.25, .3, .2, .1, .55]], 2.6, 16, false), K.glass);
  can.renderOrder = 2; hull.add(can);
  for (const [z, w, hh] of [[3.6, .45, .42], [2.6, .55, .55], [2.05, .56, .58], [1.8, .58, .86], [.7, .6, .92], [.1, .5, .62]]) {
    if (HELI_HD) { // frames follow the canopy's own section, so they sit flush on the glass
      const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI, c = Math.cos(a), sn = Math.sin(a), e = 2 / 2.6;
        pts.push(new THREE.Vector3(w * 1.012 * Math.sign(c) * Math.pow(Math.abs(c), e), .42 + hh * 1.012 * Math.pow(sn, e), z)); }
      pts[0].y = pts[24].y = .32; hull.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, .03, 6), K.dark));
    } else { const fr = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 5, 18, Math.PI), K.dark); fr.scale.set(w, hh, 1); fr.position.set(0, .42, z); hull.add(fr); }
  }
  M(G.box, K.dark, 0, .42 + .57, 2.3, .05, .05, 1.0); M(G.box, K.dark, 0, .42 + .92, 1.25, .05, .05, 1.1);
  for (const sx of [-1, 1]) { M(G.box, K.dark, sx * .58, .62, 2.6, .04, .04, 2.0); M(G.box, K.dark, sx * .6, .8, 1.0, .04, .04, 1.6); }
  // crew: helmets with visors and shoulders
  for (const [z, y] of [[2.75, .78], [1.15, 1.08]]) {
    M(G.sph, K.helmet, 0, y, z, .34, .36, .38); M(G.box, K.visor, 0, y - .02, z + .16, .26, .12, .08);
    M(G.box, K.helmet, 0, y - .34, z - .05, .5, .26, .3); M(G.box, K.black, 0, y - .2, z + .6, .5, .22, .14); // instrument coaming
  }
  // wire cutters above the canopy and under the nose
  M(G.box, K.steel, 0, 1.42, 1.85, .03, .5, .06, .5, 0, 0); M(G.box, K.steel, 0, -1.0, 3.9, .03, .4, .06, -.6, 0, 0);
  // ---- nose sensor ball with flat windows, and twin pitot tubes ----
  const sens = new THREE.Group(); sens.position.set(0, -.36, 4.5); hull.add(sens);
  mesh(G.sph, K.dark, 0, 0, 0, .62, .62, .62, 0, 0, 0, sens); mesh(G.cyl, K.dark, 0, .3, 0, .4, .25, .4, 0, 0, 0, sens);
  mesh(G.box, K.lens, -.13, .02, .27, .22, .22, .06, 0, 0, 0, sens); mesh(G.box, K.lens, .15, .05, .28, .16, .16, .05, 0, 0, 0, sens); mesh(G.box, K.lens, .02, -.18, .27, .3, .08, .05, 0, 0, 0, sens);
  for (const sx of [-1, 1]) M(G.cyl, K.steel, sx * .35, .1, 4.65, .025, .9, .025, Math.PI / 2, 0, 0);
  // ---- chin gun turret: six-barrel gun on a yoke with a feed chute ----
  const yaw = new THREE.Group(); yaw.position.set(0, -1.02, 3.05); hull.add(yaw);
  mesh(G.cyl, K.dark, 0, .12, 0, .62, .22, .62, 0, 0, 0, yaw); mesh(G.sph, K.dark, 0, -.08, 0, .55, .4, .55, 0, 0, 0, yaw);
  for (const sx of [-1, 1]) mesh(G.box, K.dark, sx * .24, -.2, .1, .08, .35, .4, 0, 0, 0, yaw);
  const pitch = new THREE.Group(); pitch.position.set(0, -.24, .2); yaw.add(pitch);
  mesh(G.box, K.dark, 0, 0, .05, .34, .28, .55, 0, 0, 0, pitch); mesh(G.cyl, K.black, 0, .14, -.25, .14, .5, .14, .9, 0, 0, pitch);
  const barrels = new THREE.Group(); barrels.position.z = .3; pitch.add(barrels);
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; mesh(G.cyl, K.steel, Math.cos(a) * .085, Math.sin(a) * .085, .85, .045, 1.5, .045, Math.PI / 2, 0, 0, barrels); }
  for (const z of [.15, .9, 1.55]) mesh(G.cyl, K.dark, 0, 0, z, .27, .06, .27, Math.PI / 2, 0, 0, barrels);
  const muzzle = new THREE.Object3D(); muzzle.position.set(0, 0, 1.65); barrels.add(muzzle);
  // ---- engines: nacelles with intakes and spinners, louvres, angled exhaust suppressors and soot ----
  for (const sx of [-1, 1]) {
    const nac = new THREE.Mesh(heliLoft([[1.05, .3, .3, .3, 0], [.85, .5, .5, .5, 0], [.4, .56, .56, .56, 0], [-1.4, .54, .54, .54, 0], [-2.1, .4, .4, .4, 0], [-2.3, .3, .3, .3, 0]], 2.4, 20), K.paint);
    nac.position.set(sx * 1.0, .78, -.25); hull.add(nac);
    M(G.cyl, K.black, sx * 1.0, .78, .83, .46, .06, .46, Math.PI / 2, 0, 0); M(G.cone, K.steel, sx * 1.0, .78, .9, .16, .22, .16, Math.PI / 2, 0, 0);
    for (let k = 0; k < 4; k++) M(G.box, K.dark, sx * 1.54, .8, -.3 - k * .32, .02, .38, .06);
    M(G.box, K.dark, sx * 1.0, 1.3, -.6, .5, .04, .7); // access panel with hinge line
    const ex = M(G.cyl, K.soot, sx * 1.25, .85, -2.75, .5, .9, .4, Math.PI / 2 - .2, 0, sx * .45);
    M(G.cyl, K.black, sx * 1.44, .92, -3.15, .4, .12, .32, Math.PI / 2 - .2, 0, sx * .45);
  }
  // ---- stub wings with inner rocket pods and outer missile racks ----
  const pods = [];
  for (const sx of [-1, 1]) {
    M(G.box, K.paint, sx * 1.85, -.02, -.75, 2.2, .14, .95, 0, 0, sx * -.06); M(G.box, K.paint, sx * 1.05, .0, -.7, .6, .22, 1.25, 0, 0, 0); M(G.box, K.dark, sx * 1.85, -.1, -.28, 2.1, .03, .05, 0, 0, sx * -.06);
    M(G.box, K.dark, sx * 2.98, -.08, -.75, .12, .3, 1.0); // wingtip countermeasure pod
    // rocket pod
    const pod = new THREE.Group(); pod.position.set(sx * 1.6, -.62, -.6); hull.add(pod);
    const pg = new THREE.LatheGeometry([[0, -1.05], [.3, -1.0], [.38, -.8], [.38, .85], [.34, .95], [0, .95]].map(([r, z]) => new THREE.Vector2(r, z)), HELI_HD ? 40 : 18); pg.rotateX(Math.PI / 2);
    mesh(pg, K.missile, 0, 0, 0, 1, 1, 1, 0, 0, 0, pod);
    for (const z of [-.6, .5]) mesh(G.cyl, K.dark, 0, 0, z, .8, .05, .8, Math.PI / 2, 0, 0, pod);
    for (let k = 0; k < 13; k++) { const ring = k ? (k < 7 ? .14 : .26) : 0, a = (k < 7 ? (k - 1) / 6 : (k - 7) / 6) * TAU + (k < 7 ? 0 : .5); mesh(G.cyl, K.black, Math.cos(a) * ring, Math.sin(a) * ring, .96, .1, .03, .1, Math.PI / 2, 0, 0, pod); }
    mesh(G.box, K.dark, 0, .4, 0, .1, .22, 1.0, 0, 0, 0, pod);
    pods.push(pod);
    // missile rack: rail with four missiles
    const rack = new THREE.Group(); rack.position.set(sx * 2.55, -.5, -.6); hull.add(rack);
    mesh(G.box, K.dark, 0, .22, 0, .1, .2, 1.2, 0, 0, 0, rack); mesh(G.box, K.dark, 0, 0, 0, .55, .06, 1.25, 0, 0, 0, rack);
    for (const mx of [-.17, .17]) for (const my of [-.17, -.5]) {
      mesh(G.cyl, K.missile, mx, my, .05, .16, 1.4, .16, Math.PI / 2, 0, 0, rack); mesh(G.cone, K.dark, mx, my, .85, .16, .3, .16, Math.PI / 2, 0, 0, rack);
      mesh(G.box, K.warn, mx, my, .45, .165, .03, .165, 0, 0, 0, rack);
      for (let f = 0; f < 4; f++) mesh(G.box, K.dark, mx, my, -.5, f % 2 ? .3 : .02, f % 2 ? .02 : .3, .2, 0, 0, f * .0, rack);
    }
  }
  // ---- tail: ventral fin, swept fin, stabilator, tail wheel, markings ----
  M(heliFin([[-6.0, .55], [-7.3, .55], [-7.75, 2.55], [-7.25, 2.6], [-6.7, 1.1]], .12), K.paint);
  M(heliFin([[-6.3, .5], [-7.0, .5], [-7.15, -.25], [-6.85, -.25]], .1), K.paint);
  M(G.box, K.paint, 0, .62, -6.45, 3.0, .08, .7);
  for (const sx of [-1, 1]) M(G.box, K.paint, sx * 1.5, .62, -6.5, .06, .4, .75);
  for (const sx of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.62, .62), K.cross); f.position.set(sx * .1, 1.55, -7.05); f.rotation.y = sx * Math.PI / 2; hull.add(f);
    const sn = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .4), K.serial); sn.position.set(sx * .25, .72, -4.4); sn.rotation.y = sx * Math.PI / 2; sn.rotation.x = 0; hull.add(sn); }
  M(G.box, K.dark, 0, -.42, -6.95, .07, .5, .08, .25, 0, 0); M(G.cyl, K.rubber, 0, -.66, -6.85, .3, .14, .3, 0, 0, Math.PI / 2); M(G.cyl, K.steel, 0, -.66, -6.85, .14, .16, .14, 0, 0, Math.PI / 2);
  // tail rotor on the right of the fin: gearbox, hub, four blades in an X
  M(G.cyl, K.dark, .12, 2.15, -7.45, .3, .3, .3, 0, 0, Math.PI / 2);
  const tr = new THREE.Group(); tr.position.set(.3, 2.15, -7.45); hull.add(tr);
  mesh(G.cyl, K.dark, 0, 0, 0, .22, .14, .22, 0, 0, Math.PI / 2, tr);
  for (let k = 0; k < 4; k++) { const b = new THREE.Group(); b.rotation.x = k * Math.PI / 2 + (k % 2 ? .35 : 0); tr.add(b); mesh(G.box, K.dark, .05, .62, 0, .03, 1.15, .16, 0, 0, 0, b); mesh(G.box, K.tip, .05, 1.15, 0, .035, .12, .165, 0, 0, 0, b); }
  // ---- main undercarriage: trailing arms, shock struts, wheels with hubs ----
  for (const sx of [-1, 1]) {
    M(G.box, K.dark, sx * .9, -.85, 1.7, .1, .55, .1, -.3, 0, sx * .5);
    M(G.cyl, K.steel, sx * 1.05, -1.05, 1.5, .07, .55, .07, .5, 0, sx * .25);
    M(G.box, K.dark, sx * 1.15, -1.28, 1.35, .09, .09, .55, .25, 0, 0);
    M(G.cyl, K.rubber, sx * 1.22, -1.48, 1.2, .52, .2, .52, 0, 0, Math.PI / 2); M(G.cyl, K.steel, sx * 1.33, -1.48, 1.2, .25, .04, .25, 0, 0, Math.PI / 2);
  }
  // boarding steps, antennae, IR jammer, beacon and nav lights
  for (const sx of [-1, 1]) for (const z of [2.3, .9]) M(G.box, K.dark, sx * .74, -.45, z, .06, .04, .25);
  M(G.box, K.dark, 0, -1.08, -.8, .04, .45, .25, .5, 0, 0); M(G.box, K.dark, 0, .98, -4.2, .04, .5, .2, -.5, 0, 0);
  M(G.box, K.dark, 0, 1.28, -2.15, .32, .32, .32); M(G.sph, K.lens, 0, 1.3, -1.98, .2, .2, .2);
  const lr = mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xff2222 }), -3.05, -.08, -.25, .13, .13, .13, 0, 0, 0, hull);
  const lgn = mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0x22ff44 }), 3.05, -.08, -.25, .13, .13, .13, 0, 0, 0, hull);
  const beacon = mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xff3322 }), 0, 1.0, -3.2, .17, .17, .17, 0, 0, 0, hull);
  // ---- main rotor: hub, blade grips, pitch links, tapered twisted blades with tip caps, plus a faint blur disc ----
  const rot = new THREE.Group(); rot.position.set(0, 2.25, -.3); hull.add(rot);
  mesh(G.cyl, K.steel, 0, -.12, 0, .55, .14, .55, 0, 0, 0, rot); mesh(G.cyl, K.dark, 0, .05, 0, .42, .22, .42, 0, 0, 0, rot); mesh(G.cyl, K.dark, 0, .22, 0, .2, .2, .2, 0, 0, 0, rot);
  let bg;
  if (HELI_HD) { // a real aerofoil blade: tapered, twisted toward the tip and drooping under its own weight
    bg = jgFoil(7.6, .52, .4, .26, .2, .12, 24, 16); bg.rotateY(-Math.PI / 2); bg.rotateZ(Math.PI); // span out along +z, leading edge toward +x (the way the rotor turns)
    const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), x = p.getX(i), tw = -.12 * z / 7.6; p.setY(i, p.getY(i) + x * tw - z * z * .9 / (7.6 * 7.6)); }
    bg.computeVertexNormals();
  } else {
    bg = new THREE.BoxGeometry(1, 1, 1, 1, 1, 8); bg.translate(0, 0, .5);
    { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), ch = 1 - z * .32; p.setX(i, p.getX(i) * ch); p.setY(i, p.getY(i) - z * z * .9 / 7.6); } bg.computeVertexNormals(); }
  }
  for (let k = 0; k < 4; k++) { const b = new THREE.Group(); b.rotation.y = k * Math.PI / 2 + .02; rot.add(b);
    mesh(G.box, K.dark, 0, 0, .45, .3, .16, .6, 0, 0, 0, b); mesh(G.cyl, K.steel, .17, -.12, .35, .04, .28, .04, 0, 0, 0, b);
    if (HELI_HD) { mesh(bg, K.blade, 0, -.02, .75, 1, 1, 1, 0, 0, 0, b); mesh(G.box, K.tip, 0, -.14, 8.12, .44, .085, .28, 0, 0, .06, b); mesh(G.box, K.steel, .22, -.03, 4.6, .04, .1, 6.6, 0, 0, 0, b); } // tip cap and the steel erosion strip along the leading edge
    else { mesh(bg, K.blade, 0, -.02, .75, .48, .07, 7.6, 0, 0, .06, b); mesh(G.box, K.tip, 0, -.14, 8.18, .34, .075, .3, 0, 0, .06, b); } }
  const disc = new THREE.Mesh(new THREE.RingGeometry(.8, 8.4, 48), new THREE.MeshBasicMaterial({ color: 0x1e1e1e, transparent: true, opacity: .06, depthWrite: false, side: THREE.DoubleSide }));
  disc.rotation.x = -Math.PI / 2; disc.position.set(0, 2.18, -.3); hull.add(disc);
  hull.traverse(o => { if (o.isMesh && o !== disc && o.material !== K.glass) { o.castShadow = true; o.receiveShadow = true; } });
  if (HELI_HD) heliSkinUV(hull, [K.paint, K.paint2]);
  g.scale.setScalar(1.05);
  g.userData = { rot, tr, hull, yaw, pitch, barrels, muzzle, pods, beacon, lr, lgn, exh: [new THREE.Vector3(-1.45, .92, -3.15), new THREE.Vector3(1.45, .92, -3.15)] };
  return g;
}
