// ================= realistic gun and turret models (v1.42) =================
// Replaces the blocky main guns and turrets with detailed, merged models: worn paint with chips, scratches and rust,
// chamfered armour, rivets and bolts, rubber tyres, brass, optics and stencilled crates. Static parts are merged per
// material for each moving group (base, traverse, elevation, spinning parts), so a full set of turrets stays cheap to draw.
var GN = {};
{
  let gs = 4711; const q = () => ((gs = (gs * 16807) % 2147483647) / 2147483647), qr = (a, b) => a + q() * (b - a);
  // ---- a soft reflection map so metal and paint pick up the sky ----
  try {
    const es = new THREE.Scene(), sm = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
      fragmentShader: 'varying vec3 vP; void main(){ float y = vP.y; vec3 sky = mix(vec3(.82,.88,.95), vec3(.38,.56,.82), clamp(y*1.4,0.,1.)); vec3 gr = mix(vec3(.42,.46,.36), vec3(.2,.24,.18), clamp(-y*2.,0.,1.)); vec3 c = y > 0. ? sky : gr; c += vec3(1.,.95,.85) * pow(max(0., dot(vP, normalize(vec3(.4,.7,-.5)))), 40.) * 3.; gl_FragColor = vec4(c,1.); }' });
    es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), sm));
    const pm = new THREE.PMREMGenerator(renderer); GN.env = pm.fromScene(es, .02).texture; pm.dispose();
  } catch (e) { GN.env = null; }
  // ---- worn paint: mottling, grain, scratches, chips showing bare metal, rust runs; plus a matching bump map ----
  function paint(base, o = {}) {
    const W = 256, f = { scr: [], chip: [], rust: [] };
    for (let i = 0; i < (o.scr ?? 18); i++) f.scr.push([q() * W, q() * W, qr(-1, 1), qr(4, 22), qr(.6, 1.4)]);
    for (let i = 0; i < (o.chip ?? 16); i++) { const pts = [], n = 6 + (q() * 4 | 0), r = qr(.8, o.chipR || 2.6); for (let k = 0; k < n; k++) { const a = k / n * TAU; pts.push([Math.cos(a) * r * qr(.5, 1.3), Math.sin(a) * r * qr(.5, 1.3)]); } f.chip.push([q() * W, q() * W, pts]); }
    for (let i = 0; i < (o.rust ?? 6); i++) f.rust.push([q() * W, q() * W, qr(.8, 2.6), qr(10, 50)]);
    const map = tex(W, W, (g) => {
      g.fillStyle = base; g.fillRect(0, 0, W, W);
      for (let i = 0; i < 70; i++) { const x = q() * W, y = q() * W, r = qr(12, 60), d = q() < .5, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, d ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      for (let i = 0; i < 2600; i++) { g.globalAlpha = q() * .08; g.fillStyle = q() < .5 ? '#000' : '#fff'; g.fillRect(q() * W, q() * W, 1, 1); } g.globalAlpha = 1;
      if (o.camo) for (let i = 0; i < 26; i++) { g.fillStyle = o.camo[i % o.camo.length]; g.globalAlpha = .55; g.beginPath(); const x = q() * W, y = q() * W; g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x + qr(-30, 30), y + qr(-18, 18)); g.closePath(); g.fill(); } g.globalAlpha = 1;
      for (const [x, y, a, L, w] of f.rust) { const gr = g.createLinearGradient(x, y, x, y + L); gr.addColorStop(0, 'rgba(120,62,24,.42)'); gr.addColorStop(1, 'rgba(120,62,24,0)'); g.fillStyle = gr; g.fillRect(x, y, a, L); }
      g.lineCap = 'round';
      for (const [x, y, a, L, w] of f.scr) { g.strokeStyle = 'rgba(190,190,180,.15)'; g.lineWidth = w * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      for (const [x, y, p] of f.chip) { g.fillStyle = 'rgba(60,40,26,.55)'; g.beginPath(); p.forEach(([u, v], k) => k ? g.lineTo(x + u * 1.35, y + v * 1.35) : g.moveTo(x + u * 1.35, y + v * 1.35)); g.fill(); g.fillStyle = o.metal || '#8e9092'; g.beginPath(); p.forEach(([u, v], k) => k ? g.lineTo(x + u, y + v) : g.moveTo(x + u, y + v)); g.fill(); }
      if (o.text) { g.fillStyle = 'rgba(235,232,220,.75)'; g.font = '700 13px "Courier New",monospace'; g.fillText(o.text, 14, 228); }
    }, 1, 1);
    const bump = tex(W, W, (g) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, W, W);
      for (let i = 0; i < 1200; i++) { g.globalAlpha = q() * .12; g.fillStyle = q() < .5 ? '#000' : '#fff'; g.fillRect(q() * W, q() * W, 1, 1); } g.globalAlpha = 1;
      g.lineCap = 'round'; for (const [x, y, a, L, w] of f.scr) { g.strokeStyle = '#4a4a4a'; g.lineWidth = w * .7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
      for (const [x, y, p] of f.chip) { g.fillStyle = '#404040'; g.beginPath(); p.forEach(([u, v], k) => k ? g.lineTo(x + u, y + v) : g.moveTo(x + u, y + v)); g.fill(); }
    }, 1, 1, false);
    return { map, bump };
  }
  const pm = (base, o, m) => { const t = paint(base, o); return std(Object.assign({ map: t.map, bumpMap: t.bump, bumpScale: .3, roughness: .72, metalness: .22, envMap: GN.env, envMapIntensity: .55 }, m || {})); };
  GN.olive = pm('#5a5f40', {}); GN.grey = pm('#6d757d', { metal: '#a2a6a8' }); GN.navy = pm('#46525d', { metal: '#9aa0a4' }); GN.sand = pm('#a08f68', { metal: '#8a8880' });
  GN.camoP = pm('#5d6244', { camo: ['#3d4230', '#7a6c4c', '#2c2e26'] });
  GN.paint = [GN.olive, GN.grey, GN.navy];
  // gunmetal: dark blued steel, finely brushed
  const brushed = (base, n) => { const map = tex(128, 128, (g) => { g.fillStyle = base; g.fillRect(0, 0, 128, 128); for (let i = 0; i < n; i++) { g.globalAlpha = q() * .12; g.fillStyle = q() < .5 ? '#000' : '#fff'; g.fillRect(0, q() * 128, 128, 1); } g.globalAlpha = 1; for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(110,70,40,.12)'; g.fillRect(q() * 128, q() * 128, qr(2, 9), qr(2, 6)); } }, 1, 1); return map; };
  GN.gm = std({ map: brushed('#33373c', 260), roughness: .38, metalness: .78, envMap: GN.env, envMapIntensity: .9 });
  GN.steel = std({ map: brushed('#6c7177', 200), roughness: .3, metalness: .85, envMap: GN.env, envMapIntensity: 1 });
  GN.black = std({ color: 0x141618, roughness: .55, metalness: .4, envMap: GN.env, envMapIntensity: .4 });
  GN.bore = new THREE.MeshBasicMaterial({ color: 0x050505 });
  GN.brass = std({ color: 0xc49a45, roughness: .26, metalness: .95, envMap: GN.env, envMapIntensity: 1.2 });
  GN.copper = std({ color: 0xb87333, roughness: .3, metalness: .95, envMap: GN.env, envMapIntensity: 1.1 });
  GN.rubber = std({ map: tex(64, 128, (g) => { g.fillStyle = '#1c1c1c'; g.fillRect(0, 0, 64, 128); for (let y = 0; y < 128; y += 8) { g.fillStyle = '#0c0c0c'; g.fillRect(0, y, 26, 3); g.fillRect(38, y + 4, 26, 3); } }, 1, 1), roughness: .95, metalness: 0 });
  GN.tyreSide = std({ color: 0x222222, roughness: .9 });
  GN.lens = std({ color: 0x1b3a5c, roughness: .04, metalness: 1, envMap: GN.env, envMapIntensity: 2.2, emissive: 0x0a1a2a });
  GN.lensG = std({ color: 0x2a5c3a, roughness: .04, metalness: 1, envMap: GN.env, envMapIntensity: 2, emissive: 0x16ff6a, emissiveIntensity: .35 });
  GN.red = std({ color: 0xa3201c, roughness: .5, metalness: .2, envMap: GN.env, envMapIntensity: .5 });
  GN.redP = pm('#a52520', { metal: '#b8b8b0', chip: 16 }, { roughness: .5 });
  GN.yellow = std({ color: 0xd9a92a, roughness: .55, envMap: GN.env, envMapIntensity: .4 });
  GN.white = std({ color: 0xe6e2d6, roughness: .6, envMap: GN.env, envMapIntensity: .4 });
  GN.concrete = typeof M2 !== 'undefined' ? M2.concrete : std({ color: 0x9a978e, roughness: .95 });
  GN.gravel = typeof M2 !== 'undefined' ? M2.gravel : std({ color: 0x8a8274, roughness: 1 });
  GN.dirt = std({ map: tex(128, 128, (g) => { g.fillStyle = '#6a5d47'; g.fillRect(0, 0, 128, 128); for (let i = 0; i < 2500; i++) { g.globalAlpha = q() * .5; g.fillStyle = ['#4a3f2e', '#8a7c62', '#5a5040', '#9a8e74'][i % 4]; g.fillRect(q() * 128, q() * 128, 1 + q() * 2, 1 + q() * 2); } g.globalAlpha = 1; }, 1, 1), roughness: 1 });
  GN.wood = std({ map: TX.wood, color: 0xb08a60, roughness: .8 });
  GN.hazard = std({ map: tex(128, 32, (g) => { g.fillStyle = '#e0b020'; g.fillRect(0, 0, 128, 32); g.fillStyle = '#151515'; for (let x = -32; x < 160; x += 24) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 12, 32); g.lineTo(x + 44, 0); g.lineTo(x + 32, 0); g.fill(); } }, 1, 1), roughness: .6 });
  GN.sandbag = std({ map: tex(128, 128, (g) => { g.fillStyle = '#9b8a62'; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 3) { g.fillStyle = 'rgba(60,45,20,.14)'; g.fillRect(0, y, 128, 1); } for (let x = 0; x < 128; x += 3) { g.fillStyle = 'rgba(255,240,200,.08)'; g.fillRect(x, 0, 1, 128); } for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(70,55,30,.18)'; g.beginPath(); g.arc(q() * 128, q() * 128, qr(4, 14), 0, TAU); g.fill(); } }, 1, 1), roughness: .98 });
  GN.rope = std({ map: tex(32, 64, (g) => { g.fillStyle = '#c8b486'; g.fillRect(0, 0, 32, 64); g.strokeStyle = 'rgba(90,70,40,.6)'; g.lineWidth = 2; for (let y = -32; y < 96; y += 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(32, y + 14); g.stroke(); } }, 1, 1), roughness: .95 });
  const crateT = (txt, sub, col) => std({ map: tex(256, 128, (g) => {
    g.fillStyle = col || '#4f5634'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 1800; i++) { g.globalAlpha = q() * .14; g.fillStyle = q() < .5 ? '#000' : '#fff'; g.fillRect(q() * 256, q() * 128, 2, 1); } g.globalAlpha = 1;
    g.fillStyle = 'rgba(0,0,0,.35)'; for (const y of [42, 86]) g.fillRect(0, y, 256, 2); g.fillStyle = '#2b2e22'; g.fillRect(0, 0, 14, 128); g.fillRect(242, 0, 14, 128);
    g.fillStyle = 'rgba(240,236,220,.85)'; g.font = '700 24px "Courier New",monospace'; g.textAlign = 'center'; g.fillText(txt, 128, 34); g.font = '700 15px "Courier New",monospace'; g.fillText(sub, 128, 74); g.fillStyle = '#d0a62a'; g.fillRect(40, 96, 176, 10);
  }, 1, 1), roughness: .75, metalness: .15, envMap: GN.env, envMapIntensity: .4 });
  GN.crateAmmo = crateT('AMMUNITION', 'CTG HE  L/14  LOT 42', '#4f5634');
  GN.crateMortar = crateT('BOMB, MORTAR', 'HE  M57  x4  LOT 7', '#525a37');
  GN.podSide = std({ map: tex(256, 128, (g) => {
    g.fillStyle = '#58603f'; g.fillRect(0, 0, 256, 128); for (let i = 0; i < 2000; i++) { g.globalAlpha = q() * .12; g.fillStyle = q() < .5 ? '#000' : '#fff'; g.fillRect(q() * 256, q() * 128, 2, 1); } g.globalAlpha = 1;
    g.fillStyle = '#d6aa2a'; g.fillRect(0, 100, 256, 10); g.fillStyle = 'rgba(240,236,220,.85)'; g.font = '700 18px "Courier New",monospace'; g.fillText('DANGER  BACKBLAST', 18, 34); g.font = '700 13px "Courier New",monospace'; g.fillText('LAUNCH POD CONTAINER  6x', 18, 60); g.fillText('RKT 70MM  HE', 18, 80);
    g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.strokeRect(6, 6, 244, 116);
  }, 1, 1), roughness: .7, metalness: .2, envMap: GN.env, envMapIntensity: .5 });
  GN.dial = std({ map: tex(64, 64, (g) => { g.fillStyle = '#f0ede2'; g.beginPath(); g.arc(32, 32, 31, 0, TAU); g.fill(); g.strokeStyle = '#222'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(32 + Math.cos(a) * 24, 32 + Math.sin(a) * 24); g.lineTo(32 + Math.cos(a) * 29, 32 + Math.sin(a) * 29); g.stroke(); } g.strokeStyle = '#c21'; g.lineWidth = 3; g.beginPath(); g.moveTo(32, 32); g.lineTo(48, 18); g.stroke(); g.fillStyle = '#c21'; g.fillRect(36, 6, 24, 4); }, 1, 1), roughness: .3 });
  GN.accent = [std({ color: 0xc9a23a, roughness: .35, metalness: .8, envMap: GN.env }), std({ color: 0xc0c4c8, roughness: .3, metalness: .85, envMap: GN.env }), std({ color: 0xc23a26, roughness: .45, metalness: .3, envMap: GN.env })];
  GN.glow = (c, o = .85) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
  GN.q = q; GN.qr = qr;
}

// ---------- geometry helpers: everything goes into a merger (per moving group) ----------
const _gm4 = new THREE.Matrix4(), _gq = new THREE.Quaternion(), _ge = new THREE.Euler(), _gv = new THREE.Vector3(), _gs1 = new THREE.Vector3(1, 1, 1);
const gnM = (x, y, z, rx = 0, ry = 0, rz = 0) => _gm4.compose(_gv.set(x, y, z), _gq.setFromEuler(_ge.set(rx, ry, rz, 'YXZ')), _gs1);
const GTS = 1.6; // world units per texture tile on guns
function gnUV(g, s) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * s, u.getY(i) * s); return g; }
// chamfered box
function gB(M, mat, x, y, z, w, h, d, r = .03, rx = 0, ry = 0, rz = 0) {
  r = Math.min(r, w * .45, h * .45, d * .45);
  const s = new THREE.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelEnabled: r > .001, bevelThickness: r, bevelSize: r, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, -(d - 2 * r) / 2); gnUV(g, 1 / GTS); return M.push(mat, g, gnM(x, y, z, rx, ry, rz));
}
// side-profile extrusion: pts are [z, y] pairs, extruded w wide along x, centred
function gP(M, mat, pts, x, y, z, w, r = .04) {
  const s = new THREE.Shape(); pts.forEach(([u, v], i) => i ? s.lineTo(u, v) : s.moveTo(u, v)); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, w - 2 * r), bevelEnabled: r > .001, bevelThickness: r, bevelSize: r, bevelSegments: 1, curveSegments: 1 });
  g.translate(0, 0, -(w - 2 * r) / 2); g.rotateY(-Math.PI / 2); gnUV(g, 1 / GTS); return M.push(mat, g, gnM(x, y, z));
}
// cylinder along an axis ('x', 'y' or 'z')
function gC(M, mat, x, y, z, r, h, ax = 'y', seg = 16, rt, open) {
  const g = new THREE.CylinderGeometry(rt ?? r, r, h, seg, 1, !!open); const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(1, Math.round(TAU * r / GTS)), u.getY(i) * h / GTS);
  if (ax === 'z') g.rotateX(Math.PI / 2); else if (ax === 'x') g.rotateZ(-Math.PI / 2);
  return M.push(mat, g, gnM(x, y, z));
}
// lathe along +z (pts are [radius, z])
function gL(M, mat, pts, x, y, z, seg = 20, ax = 'z') {
  const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(0.0001, p[0]), p[1])), seg); let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const R0 = Math.max(...pts.map(p => p[0])), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * Math.max(1, Math.round(TAU * R0 / GTS)), u.getY(i) * L / GTS);
  if (ax === 'z') g.rotateX(Math.PI / 2); else if (ax === 'x') { g.rotateZ(-Math.PI / 2); }
  return M.push(mat, g, gnM(x, y, z));
}
function gT(M, mat, x, y, z, R, r, rx = 0, ry = 0, rz = 0, arc = TAU, seg = 24) { const g = new THREE.TorusGeometry(R, r, 8, seg, arc); return M.push(mat, g, gnM(x, y, z, rx, ry, rz)); }
function gS(M, mat, x, y, z, sx, sy, sz, seg = 10) { const g = new THREE.SphereGeometry(1, seg, Math.max(4, seg >> 1)); g.scale(sx, sy, sz); return M.push(mat, g, gnM(x, y, z)); }
function gSeg(M, mat, a, b, r, seg = 8) { const d = new THREE.Vector3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, seg); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z); return M.push(mat, g); }
function gDisc(M, mat, x, y, z, r, rx = 0, ry = 0) { const g = new THREE.CircleGeometry(r, 16); return M.push(mat, g, gnM(x, y, z, rx, ry, 0)); }
function gPlane(M, mat, x, y, z, w, h, rx = 0, ry = 0, rz = 0) { const g = new THREE.PlaneGeometry(w, h); return M.push(mat, g, gnM(x, y, z, rx, ry, rz)); }
// a row of rivet heads from a to b
function gRiv(M, mat, a, b, n, r = .025) { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : .5; gS(M, mat, lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t), r, r, r, 6); } }
// a ring of bolts on a horizontal circle
function gBolts(M, mat, x, y, z, R, n, r = .035, h = .04) { for (let i = 0; i < n; i++) { const a = i / n * TAU; gC(M, mat, x + Math.sin(a) * R, y, z + Math.cos(a) * R, r, h, 'y', 6); } }
// a lumpy sandbag
function gBag(M, x, y, z, ry, s = 1) { const g = new THREE.SphereGeometry(1, 10, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); p.setXYZ(i, Math.sign(X) * Math.pow(Math.abs(X), .55) * .3 * s, Math.sign(Y) * Math.pow(Math.abs(Y), .9) * .1 * s, Math.sign(Z) * Math.pow(Math.abs(Z), .55) * .17 * s); } g.computeVertexNormals(); return M.push(GN.sandbag, g, gnM(x, y, z, 0, ry, 0)); }
// build a merger into a group
function gnBuild(M, parent) { const o = M.build(); while (o.children.length) { const c = o.children[0]; c.castShadow = true; c.receiveShadow = true; parent.add(c); } return parent; }
// armoured ring mount shared by the turrets
function gnRing(M, paint, accent) {
  gL(M, GN.concrete, [[0, 0], [1.42, 0], [1.42, .1], [1.32, .14], [0, .14]], 0, 0, 0, 28, 'y');
  gL(M, paint, [[0, .14], [1.28, .14], [1.28, .3], [1.18, .36], [1.02, .38], [0, .38]], 0, 0, 0, 28, 'y');
  gC(M, accent, 0, .22, 0, 1.29, .07, 'y', 28, undefined, true);
  gBolts(M, GN.gm, 0, .4, 0, 1.1, 22, .035, .05);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; gB(M, GN.gm, Math.sin(a) * 1.33, .2, Math.cos(a) * 1.33, .22, .2, .1, .02, 0, a, 0); }
}
function gnMuz(pitch, x, y, z) { const o = new THREE.Object3D(); o.position.set(x, y, z); pitch.add(o); return o; }

// ================= field gun =================
function gnField(lvl, twin) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger(), P = GN.olive;
  // emplacement: concrete pad with a steel firing platform
  gL(MB, GN.concrete, [[0, 0], [1.85, 0], [1.85, .1], [1.72, .16], [0, .16]], 0, 0, 0, 32, 'y');
  gL(MB, GN.gm, [[0, .16], [1.42, .16], [1.42, .22], [1.34, .26], [0, .26]], 0, 0, 0, 32, 'y');
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; gB(MB, GN.gm, Math.sin(a) * .75, .28, Math.cos(a) * .75, .08, .05, 1.2, .01, 0, a, 0); }
  gBolts(MB, GN.steel, 0, .27, 0, 1.3, 28, .03, .04);
  // ammo: open crate and ready rounds
  gB(MB, GN.crateAmmo, -1.55, .42, -1.25, .95, .42, .55, .02, 0, .3, 0);
  gB(MB, GN.gm, -1.55, .2, -1.25, 1.0, .06, .6, .01, 0, .3, 0);
  for (let i = 0; i < 4; i++) { const x = -1.85 + i * .2, z = -1.25 + Math.sin(i) * .05; gC(MB, GN.brass, x, .74, z - (x + 1.55) * .3, .065, .36, 'y', 12); gL(MB, GN.olive, [[.06, 0], [.06, .1], [.045, .2], [.0, .3]], x, .92, z - (x + 1.55) * .3, 10, 'y'); gC(MB, GN.red, x, .97, z - (x + 1.55) * .3, .061, .03, 'y', 10); }
  // carriage saddle, axle and wheels
  gB(MY, P, 0, .66, .05, .95, .42, 1.25, .05);
  gB(MY, P, 0, .95, .15, .62, .22, .8, .04);
  gC(MY, GN.gm, 0, .58, .1, .07, 2.15, 'x', 12);
  for (const s of [-1, 1]) {
    const wx = s * 1.08;
    const tg = new THREE.TorusGeometry(.48, .14, 10, 30); const tu = tg.attributes.uv; for (let i = 0; i < tu.count; i++) tu.setXY(i, tu.getX(i) * 6, tu.getY(i)); MY.push(GN.rubber, tg, gnM(wx, .62, .1, 0, Math.PI / 2, 0));
    gL(MY, P, [[0, -.1], [.36, -.1], [.38, -.06], [.38, .06], [.36, .1], [.12, .1], [.1, .16], [0, .16]], wx, .62, .1, 24, 'x');
    gC(MY, GN.gm, wx + s * .14, .62, .1, .1, .1, 'x', 10);
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; gC(MY, GN.steel, wx + s * .12, .62 + Math.sin(a) * .2, .1 + Math.cos(a) * .2, .025, .05, 'x', 6); }
  }
  // box trail with spade and handspike
  gB(MY, P, 0, .5, -1.25, .5, .3, 2.1, .04, .13);
  gB(MY, P, 0, .34, -2.28, .62, .24, .3, .03, .13);
  gB(MY, GN.gm, 0, .18, -2.48, .95, .42, .06, .02, -.45);
  for (const s of [-1, 1]) { gT(MY, GN.gm, s * .33, .46, -1.9, .1, .022, 0, Math.PI / 2, 0, Math.PI, 12); gSeg(MY, GN.gm, new THREE.Vector3(s * .1, .62, -.6), new THREE.Vector3(s * .22, .48, -2.1), .03); }
  gT(MY, GN.gm, 0, .48, -2.45, .09, .025, Math.PI / 2, 0, 0, TAU, 12);
  // armoured shield with sloped top and swept wings
  gB(MY, P, 0, 1.28, .64, 2.25, 1.15, .05, .015, -.1);
  gB(MY, P, 0, 1.95, .76, 2.25, .34, .05, .015, -.55);
  for (const s of [-1, 1]) gB(MY, P, s * 1.2, 1.28, .5, .05, 1.1, .4, .015, -.1, s * .45);
  gB(MY, GN.black, 0, 1.08, .675, .36, .5, .02, .01, -.1);
  gB(MY, GN.black, -.62, 1.55, .66, .2, .09, .02, .005, -.1);
  gRiv(MY, GN.gm, [-1.05, 1.82, .69], [1.05, 1.82, .69], 14, .022); gRiv(MY, GN.gm, [-1.05, .76, .59], [1.05, .76, .59], 14, .022);
  gB(MY, P, 0, .74, .62, 2.3, .07, .14, .02);
  // handwheels and dial sight
  for (const [s, y] of [[1, 1.0], [-1, .82]]) { gT(MY, GN.gm, s * .58, y, -.15, .16, .018, 0, Math.PI / 2, 0); for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; gSeg(MY, GN.gm, new THREE.Vector3(s * .58, y, -.15), new THREE.Vector3(s * .58, y + Math.sin(a) * .16, -.15 + Math.cos(a) * .16), .012, 5); } gC(MY, GN.gm, s * .52, y, -.15, .03, .12, 'x', 8); gC(MY, GN.black, s * .64, y + .13, -.15, .018, .09, 'x', 6); }
  gB(MY, GN.gm, -.48, 1.32, -.12, .16, .22, .2, .02); gC(MY, GN.gm, -.48, 1.48, -.12, .05, .14, 'y', 10); gC(MY, GN.gm, -.48, 1.55, -.06, .045, .22, 'z', 10); gDisc(MY, GN.lens, -.48, 1.55, -.17, .035, 0, Math.PI);
  gC(MY, GN.dial, -.57, 1.32, -.12, .07, .01, 'x', 14);
  // barrel group: cradle, recuperator, breech, tapered barrel and muzzle brake
  pitch.position.set(0, 1.08, .12); yaw.add(pitch);
  const len = 2.7 + lvl * .12, muzzles = [], xs = twin ? [-.32, .32] : [0];
  for (const x of xs) {
    gB(MP, P, x, -.18, .45, .4, .22, 1.5, .04);
    gC(MP, GN.steel, x, .2, .45, .085, 1.3, 'z', 14); gC(MP, GN.gm, x, .2, 1.12, .1, .08, 'z', 14); gC(MP, GN.gm, x, .2, -.22, .1, .08, 'z', 14);
    gC(MP, GN.steel, x, -.33, .4, .07, 1.0, 'z', 12);
    gB(MP, GN.gm, x, 0, -.3, .44, .44, .5, .04); gB(MP, GN.steel, x, 0, -.56, .3, .3, .04, .01); gB(MP, GN.gm, x + .25, .02, -.38, .05, .05, .3, .01); gS(MP, GN.black, x + .25, .02, -.55, .04, .04, .04, 8);
    gL(MP, GN.gm, [[.2, -.05], [.2, .18], [.165, .24], [.15, len * .35], [.13, len * .92], [.135, len], [.0, len]], x, 0, 0, 20);
    gC(MP, GN.gm, x, 0, len * .36, .175, .05, 'z', 16);
    gB(MP, GN.gm, x, 0, len + .15, .4, .26, .32, .03);
    for (const sx of [-1, 1]) for (const dz of [.07, .21]) gB(MP, GN.bore, x + sx * .2, 0, len + dz, .012, .16, .07, .002);
    gDisc(MP, GN.bore, x, 0, len + .312, .075);
    muzzles.push(gnMuz(pitch, x, 0, len + .32));
  }
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  return { g, yaw, pitch, muzzles };
}

// ================= rotary cannon turret (gatling) =================
function gnMG(lvl) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger(), P = GN.paint[lvl], A = GN.accent[lvl];
  gnRing(MB, P, A);
  gC(MY, GN.gm, 0, .44, 0, .95, .1, 'y', 28);
  gL(MY, P, [[0, .48], [.55, .48], [.48, .6], [.34, .66], [.3, .98], [.38, 1.02], [0, 1.02]], 0, 0, 0, 20, 'y');
  const xs = lvl >= 2 ? [-.42, .42] : [0], W = lvl >= 2 ? 1.55 : 1.05;
  // trunnion yoke
  for (const s of [-1, 1]) { gB(MY, P, s * (W / 2 + .05), 1.08, .1, .1, .45, .55, .03); gC(MY, GN.gm, s * (W / 2 + .12), 1.18, .2, .09, .06, 'x', 14); }
  gB(MY, P, 0, .95, .1, W + .2, .12, .6, .03);
  // armour: sloped glacis, cheeks and a vision block
  gB(MY, P, 0, .9, .58, W + .6, .55, .06, .015, -.55);
  for (const s of [-1, 1]) { gB(MY, P, s * (W / 2 + .32), 1.02, .15, .06, .62, .95, .015, 0, s * .18); gRiv(MY, GN.gm, [s * (W / 2 + .36), 1.28, -.25], [s * (W / 2 + .3), 1.28, .55], 6, .02); }
  // ammunition can with a flexible feed chute
  gB(MY, GN.olive, W / 2 + .6, .8, -.3, .42, .55, .7, .03); gB(MY, A, W / 2 + .6, 1.02, -.3, .43, .05, .71, .01);
  gB(MY, GN.gm, W / 2 + .6, 1.1, -.3, .1, .06, .28, .01);
  for (let k = 0; k < 8; k++) { const t = k / 7, x = lerp(W / 2 + .5, W / 2 - .05, t), y = 1.0 + Math.sin(t * Math.PI) * .22, z = lerp(-.3, .05, t); gB(MY, GN.gm, x, y, z, .12, .08, .16, .015, 0, .4, t * .6); }
  // remote sight on top of the left cheek
  gB(MY, GN.gm, -(W / 2 + .3), 1.45, .05, .26, .24, .4, .03); gDisc(MY, GN.lens, -(W / 2 + .3), 1.49, .255, .06); gDisc(MY, GN.lensG, -(W / 2 + .3), 1.4, .255, .035); gC(MY, GN.black, -(W / 2 + .2), 1.75, -.15, .008, .55, 'y', 4);
  // gun group
  pitch.position.set(0, 1.18, .2); yaw.add(pitch);
  const muzzles = []; let spin = null, s2 = null;
  for (const x of xs) {
    gB(MP, GN.gm, x, 0, -.08, .42, .38, .7, .04); gC(MP, GN.gm, x + .12, .16, -.36, .1, .3, 'z', 12); gB(MP, GN.gm, x - .24, -.04, -.02, .1, .24, .36, .02);
    gB(MP, GN.black, x, .2, .02, .12, .04, .3, .01);
    const sp = new THREE.Group(); sp.position.set(x, 0, .27); pitch.add(sp); const MS = new Merger();
    gC(MS, GN.gm, 0, 0, .05, .19, .3, 'z', 18);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, bx = Math.sin(a) * .115, by = Math.cos(a) * .115; gC(MS, GN.gm, bx, by, .92, .036, 1.45, 'z', 8, .032); gC(MS, GN.bore, bx, by, 1.646, .022, .01, 'z', 6); }
    gC(MS, GN.steel, 0, 0, .9, .03, 1.5, 'z', 8);
    gL(MS, GN.gm, [[.0, .6], [.18, .6], [.18, .66], [0, .66]], 0, 0, 0, 18); gL(MS, GN.gm, [[.0, 1.48], [.175, 1.48], [.175, 1.55], [0, 1.55]], 0, 0, 0, 18);
    gnBuild(MS, sp); if (!spin) spin = sp; else s2 = sp;
    muzzles.push(gnMuz(pitch, x, 0, 1.95));
  }
  if (s2) spin.userData.twin = s2;
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  return { g, yaw, pitch, muzzles, spin };
}

// ================= cannon turret =================
function gnCannon(lvl) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger(), P = GN.paint[lvl], A = GN.accent[lvl];
  gnRing(MB, P, A);
  // faceted gunhouse
  gP(MY, P, [[-1.05, .38], [.92, .38], [1.08, .58], [.62, 1.42], [-.82, 1.5], [-1.08, 1.28]], 0, 0, 0, 1.75, .06);
  for (const s of [-1, 1]) gP(MY, P, [[-.95, .44], [.82, .44], [.95, .6], [.55, 1.32], [-.75, 1.4], [-.98, 1.2]], s * .92, 0, 0, .14, .03);
  gB(MY, A, 0, .47, .0, 1.95, .05, 2.05, .01);
  // commander's cupola and hatch, periscopes, sight
  gL(MY, P, [[0, 1.5], [.3, 1.5], [.3, 1.62], [.26, 1.66], [0, 1.66]], -.35, 0, -.35, 18, 'y');
  gL(MY, GN.gm, [[0, 1.66], [.25, 1.66], [.22, 1.72], [0, 1.74]], -.35, 0, -.35, 18, 'y');
  for (let k = 0; k < 5; k++) { const a = k / 5 * TAU; gB(MY, GN.black, -.35 + Math.sin(a) * .29, 1.58, -.35 + Math.cos(a) * .29, .1, .06, .04, .01, 0, a, 0); }
  gB(MY, GN.gm, .42, 1.55, .18, .3, .24, .36, .04); gDisc(MY, GN.lens, .42, 1.58, .365, .07); gB(MY, GN.gm, .42, 1.69, .22, .34, .03, .4, .01);
  // smoke dischargers, grab rails, stowage bin, vents
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { gC(MY, GN.gm, s * .82, 1.18 + k * .1, .55, .045, .22, 'z', 8); gDisc(MY, GN.black, s * .82, 1.18 + k * .1, .665, .035); }
  for (const s of [-1, 1]) { gSeg(MY, GN.gm, new THREE.Vector3(s * 1.0, 1.0, -.7), new THREE.Vector3(s * 1.0, 1.08, .3), .02, 5); for (const z of [-.7, .3]) gSeg(MY, GN.gm, new THREE.Vector3(s * .9, 1.0 + (z + .7) * .06, z), new THREE.Vector3(s * 1.0, 1.0 + (z + .7) * .08, z), .02, 5); }
  gB(MY, GN.olive, 0, .95, -1.2, 1.5, .5, .36, .04); for (const x of [-.45, .45]) gB(MY, GN.black, x, .95, -1.39, .06, .52, .02, .005);
  gB(MY, GN.black, 0, 1.52, -.85, .5, .02, .3, .005); for (let k = 0; k < 5; k++) gB(MY, GN.gm, 0, 1.535, -.97 + k * .06, .5, .015, .02, .002);
  gC(MY, GN.black, .55, 1.82, -.75, .01, .7, 'y', 4);
  // gun: mantlet, rubber boot, barrel with fume extractor and muzzle brake
  pitch.position.set(0, 1.0, .72); yaw.add(pitch);
  const L = 2.3 + lvl * .3;
  gB(MP, P, 0, 0, .02, .8, .62, .4, .09);
  gL(MP, GN.black, [[.25, .2], [.22, .34], [.2, .38]], 0, 0, 0, 16);
  gL(MP, GN.gm, [[.18, .2], [.17, L * .3], [.15, L + .3], [0, L + .3]], 0, 0, 0, 18);
  for (let k = 1; k < 4; k++) gC(MP, GN.gm, 0, 0, .2 + k * L * .12, .19, .04, 'z', 16);
  if (lvl >= 1) gL(MP, GN.gm, [[.16, L * .5], [.24, L * .55], [.24, L * .72], [.16, L * .77]], 0, 0, 0, 18);
  gB(MP, GN.gm, 0, 0, L + .42, .36, .26, .3, .03); for (const sx of [-1, 1]) for (const dz of [.35, .49]) gB(MP, GN.bore, sx * .18, 0, L + dz, .012, .16, .07, .002);
  gDisc(MP, GN.bore, 0, 0, L + .572, .08);
  if (lvl >= 2) { gB(MP, GN.gm, 0, .2, L + .2, .1, .08, .14, .02); gB(MP, GN.gm, .42, .12, .1, .26, .3, .46, .04); gDisc(MP, GN.lens, .42, .14, .335, .07); gDisc(MP, GN.lensG, .42, .03, .335, .03); }
  const muzzles = [gnMuz(pitch, 0, 0, L + .6)];
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  return { g, yaw, pitch, muzzles };
}

// ================= rocket battery =================
function gnRocket(lvl) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger(), P = GN.paint[lvl], A = GN.accent[lvl];
  gnRing(MB, P, A);
  gC(MY, GN.gm, 0, .44, 0, .95, .1, 'y', 28);
  const cols = lvl + 2, Wd = .5 + cols * .38, fx = Wd / 2 + .1;
  gB(MY, P, 0, .6, 0, Math.max(1.45, Wd + .3), .26, 1.45, .05);
  for (const s of [-1, 1]) { gP(MY, P, [[-.45, .7], [.35, .7], [.12, 1.36], [-.2, 1.36]], s * fx, 0, 0, .12, .02); gC(MY, GN.gm, s * (fx - .05), 1.3, 0, .12, .2, 'x', 14); }
  gB(MY, GN.hazard, 0, .74, .74, Math.max(1.45, Wd + .3), .06, .02, .005);
  // hydraulic elevation rams (cylinders on the deck)
  for (const s of [-1, 1]) { gC(MY, GN.gm, s * .32, .82, .35, .07, .32, 'y', 10); gC(MY, GN.steel, s * .32, 1.03, .35, .04, .2, 'y', 8); }
  // surveillance radar mast
  gC(MY, GN.gm, -.72, 1.1, -.62, .06, 1.0, 'y', 10); gC(MY, GN.gm, -.72, .7, -.62, .12, .14, 'y', 10);
  // pods
  pitch.position.set(0, 1.3, 0); yaw.add(pitch);
  const muzzles = [];
  gB(MP, P, 0, 0, .05, Wd, 1.1, 1.9, .05);
  for (const s of [-1, 1]) gPlane(MP, GN.podSide, s * (Wd / 2 + .003), -.05, .05, 1.4, .7, 0, s * Math.PI / 2, 0);
  for (const z of [-.7, .05, .8]) gB(MP, GN.gm, 0, 0, z, Wd + .05, 1.15, .07, .02);
  gB(MP, GN.black, 0, 0, 1.005, Wd - .04, 1.04, .02, .005);
  for (const s of [-1, 1]) { gT(MP, GN.gm, s * (Wd / 2 - .15), .6, -.5, .07, .015, 0, 0, 0, Math.PI, 10); gT(MP, GN.gm, s * (Wd / 2 - .15), .6, .6, .07, .015, 0, 0, 0, Math.PI, 10); }
  for (let c = 0; c < cols; c++) for (let r = 0; r < 2; r++) {
    const x = (c - (cols - 1) / 2) * .38, y = (r - .5) * .46;
    gT(MP, GN.gm, x, y, 1.02, .15, .028, 0, 0, 0, TAU, 16);
    gDisc(MP, GN.bore, x, y, 1.0, .15);
    gL(MP, GN.olive, [[.1, .7], [.1, .82], [.06, .92], [0, .97]], x, y, 0, 12);
    gC(MP, GN.red, x, y, .79, .102, .03, 'z', 12);
    muzzles.push(gnMuz(pitch, x, y, 1.1));
  }
  // rotating radar: holder turns the spin group so its z axis is world up
  const hold = new THREE.Group(); hold.position.set(-.72, 1.62, -.62); hold.rotation.x = -Math.PI / 2; yaw.add(hold);
  const spin = new THREE.Group(); hold.add(spin); const inner = new THREE.Group(); inner.rotation.x = Math.PI / 2; spin.add(inner);
  const MS = new Merger(); gB(MS, GN.grey, 0, .2, 0, .82, .36, .07, .03, -.15); gB(MS, GN.gm, 0, .2, -.07, .6, .2, .1, .02, -.15); gC(MS, GN.gm, 0, .04, 0, .05, .12, 'y', 8);
  for (let k = 0; k < 6; k++) gB(MS, GN.black, -.33 + k * .132, .2, .038, .02, .3, .01, .003, -.15);
  gnBuild(MS, inner);
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  return { g, yaw, pitch, muzzles, spin };
}

// ================= mortar =================
function gnMortar(lvl, twin) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger(), P = GN.olive;
  // dug-in pit: gravel floor and a low ring of sandbags open at the front
  gL(MB, GN.dirt, [[0, 0], [1.75, 0], [1.75, .06], [0, .06]], 0, 0, 0, 28, 'y');
  for (let layer = 0; layer < 2; layer++) for (let i = 0; i < 14; i++) { const a = Math.PI * .32 + (i + layer * .5) / 14 * Math.PI * 1.36; gBag(MB, Math.sin(a) * 1.68, .14 + layer * .2, Math.cos(a) * 1.68 - .15, a + Math.PI / 2 + GN.qr(-.1, .1)); }
  // bombs: an open crate and transport tubes
  gB(MB, GN.crateMortar, -1.15, .28, -.95, .9, .4, .5, .02, 0, .4, 0);
  for (let i = 0; i < 3; i++) { const x = -1.35 + i * .2, z = -.95 + (x + 1.15) * -.4; gL(MB, GN.olive, [[0, 0], [.07, .05], [.08, .22], [.06, .34], [0, .42]], x, .48, z, 10, 'y'); gC(MB, GN.gm, x, .42, z, .03, .14, 'y', 6); gC(MB, GN.yellow, x, .7, z, .081, .02, 'y', 10); }
  for (let i = 0; i < 2; i++) { gC(MB, GN.black, 1.1 + i * .2, .12, -1.1, .09, .6, 'z', 10); gC(MB, GN.gm, 1.1 + i * .2, .12, -.79, .095, .04, 'z', 10); }
  // baseplate
  const pz = -.62, py = .2;
  gL(MY, GN.gm, [[0, .06], [.66, .06], [.66, .12], [.5, .2], [0, .22]], 0, 0, pz, 24, 'y');
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; gB(MY, GN.gm, Math.sin(a) * .34, .17, pz + Math.cos(a) * .34, .06, .1, .62, .01, 0, a, 0); }
  for (const s of [-1, 1]) gT(MY, GN.gm, s * .58, .16, pz, .1, .018, 0, Math.PI / 2, 0, Math.PI, 10);
  gS(MY, GN.gm, 0, py, pz, .13, .13, .13, 12);
  // bipod sized for the firing elevation the game uses (about 49 degrees)
  const el = .85, cd = 1.3, cy = py + Math.sin(el) * cd, cz = pz + Math.cos(el) * cd;
  for (const s of [-1, 1]) { gSeg(MY, GN.gm, new THREE.Vector3(s * .12, cy - .2, cz + .08), new THREE.Vector3(s * .6, .06, cz + .42), .035); gB(MY, GN.gm, s * .6, .04, cz + .42, .14, .04, .16, .01); }
  gSeg(MY, GN.black, new THREE.Vector3(-.42, .38, cz + .32), new THREE.Vector3(.42, .38, cz + .32), .008, 4);
  gC(MY, GN.gm, 0, cy - .42, cz + .1, .05, .5, 'y', 10); gC(MY, GN.steel, 0, cy - .14, cz + .1, .03, .2, 'y', 8);
  gB(MY, GN.gm, 0, cy - .18, cz + .08, .44, .08, .1, .02);
  for (const s of [-1, 1]) { gT(MY, GN.gm, s * .3, cy - .18, cz + .08, .09, .013, 0, Math.PI / 2, 0); gC(MY, GN.black, s * .34, cy - .1, cz + .08, .015, .07, 'x', 6); }
  gB(MY, GN.gm, -.3, cy + .03, cz - .02, .1, .14, .16, .02); gC(MY, GN.gm, -.3, cy + .12, cz - .1, .03, .14, 'z', 8); gDisc(MY, GN.lensG, -.3, cy + .12, cz - .171, .024, 0, Math.PI);
  // tube
  pitch.position.set(0, py, pz); yaw.add(pitch);
  const TL = 2.25 + lvl * .08, muzzles = [], xs = twin ? [-.36, .36] : [0];
  for (const x of xs) {
    gL(MP, P, [[0, -.14], [.12, -.1], [.15, .0], [.12, .1], [.11, TL - .1], [.135, TL - .06], [.135, TL], [.0, TL]], x, 0, 0, 18);
    for (let k = 0; k < 9; k++) gC(MP, GN.gm, x, 0, .22 + k * .07, .155, .025, 'z', 16);
    gC(MP, GN.gm, x, 0, cd - .02, .15, .16, 'z', 16);
    for (const s of [-1, 1]) { gC(MP, GN.steel, x + s * .19, .1, cd + .12, .045, .4, 'z', 10); gC(MP, GN.gm, x + s * .19, .1, cd + .36, .05, .08, 'z', 10); }
    gC(MP, GN.yellow, x, 0, TL * .62, .114, .03, 'z', 14);
    gDisc(MP, GN.bore, x, 0, TL - .002, .1);
    muzzles.push(gnMuz(pitch, x, 0, TL + .05));
  }
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  return { g, yaw, pitch, muzzles };
}

// ================= harpoon gun =================
function gnHarp(lvl, twin) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger(), P = GN.grey;
  gL(MB, GN.wood, [[0, 0], [1.25, 0], [1.25, .12], [0, .12]], 0, 0, 0, 24, 'y');
  gL(MB, GN.gm, [[0, .12], [.55, .12], [.55, .2], [.38, .26], [.26, .3], [0, .3]], 0, 0, 0, 20, 'y'); gBolts(MB, GN.steel, 0, .2, 0, .46, 10, .03, .06);
  // rope tub with coiled line
  gL(MB, GN.wood, [[.0, .12], [.42, .12], [.46, .7], [.42, .7], [.38, .16], [0, .16]], -.95, 0, -.7, 18, 'y');
  for (let k = 0; k < 6; k++) gT(MB, GN.rope, -.95, .5 + k * .035, -.7, .3 - (k % 2) * .06, .03, Math.PI / 2, 0, 0);
  gL(MY, P, [[0, .3], [.22, .3], [.18, .45], [.15, .9], [.2, 1.0], [.2, 1.12], [0, 1.12]], 0, 0, 0, 18, 'y');
  for (const s of [-1, 1]) gB(MY, P, s * .26, 1.28, 0, .07, .38, .3, .02);
  // winch drum on the pedestal
  gC(MY, GN.rope, .5, .7, -.2, .2, .34, 'x', 16); for (const s of [-1, 1]) gC(MY, GN.gm, .5 + s * .18, .7, -.2, .27, .03, 'x', 16); gC(MY, GN.gm, .5, .7, -.2, .04, .62, 'x', 8);
  pitch.position.set(0, 1.4, 0); yaw.add(pitch);
  const muzzles = [], xs = twin ? [-.42, .42] : [0];
  for (const x of xs) {
    gC(MP, GN.gm, x, 0, 0, .11, .5, 'x', 12);
    gL(MP, GN.gm, [[.0, -.55], [.16, -.52], [.19, -.3], [.15, -.15], [.12, .2], [.1, 1.5], [.12, 1.52], [.12, 1.62], [0, 1.62]], x, 0, 0, 18);
    for (const z of [.35, .9]) gC(MP, GN.steel, x, 0, z, .125, .05, 'z', 14);
    gB(MP, GN.wood, x, -.17, -.75, .1, .2, .45, .03, .35); gB(MP, GN.wood, x, -.32, -.5, .08, .26, .1, .02, .3); gT(MP, GN.gm, x, -.22, -.48, .06, .01, 0, Math.PI / 2, 0, Math.PI, 8);
    gB(MP, GN.gm, x, .19, -.1, .03, .1, .03, .005); gB(MP, GN.gm, x, .16, 1.45, .03, .07, .03, .005);
    // the harpoon: shaft, folded flukes and grenade head
    gC(MP, GN.steel, x, 0, 1.95, .035, .7, 'z', 8);
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + .78; gB(MP, GN.steel, x + Math.sin(a) * .05, Math.cos(a) * .05, 2.25, .015, .03, .32, .005, 0, 0, a); }
    gL(MP, GN.gm, [[.04, 2.3], [.075, 2.36], [.07, 2.5], [.0, 2.68]], x, 0, 0, 12);
    gSeg(MP, GN.rope, new THREE.Vector3(x, -.04, 1.62), new THREE.Vector3(x, -.35, .6), .018, 5);
    muzzles.push(gnMuz(pitch, x, 0, 2.6));
  }
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  return { g, yaw, pitch, muzzles };
}

// ================= water cannon (fire monitor on a pump skid) =================
function gnWater(lvl, twin) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const MB = new Merger(), MY = new Merger(), MP = new Merger();
  gB(MB, GN.gm, 0, .1, -.2, 2.6, .2, 2.2, .03);
  for (let k = 0; k < 9; k++) gB(MB, GN.steel, -1.2 + k * .3, .205, -.2, .02, .01, 2.1, .002);
  gB(MB, GN.redP, -.95, .72, -.85, .85, .95, 1.0, .06); gB(MB, GN.gm, -.95, 1.22, -.85, .9, .05, 1.05, .01);
  for (let k = 0; k < 5; k++) gB(MB, GN.black, -.52, .55 + k * .1, -.85, .02, .04, .7, .005);
  gC(MB, GN.gm, -.95, .72, -.32, .12, .12, 'z', 12); gC(MB, GN.dial, -.95, .72, -.255, .1, .01, 'z', 16);
  gC(MB, GN.gm, -.55, .9, -.32, .08, .08, 'z', 10); gC(MB, GN.dial, -.55, .9, -.275, .065, .01, 'z', 14);
  gC(MB, GN.steel, -.45, .4, -.2, .09, .9, 'x', 12); gC(MB, GN.steel, 0, .4, -.2, .12, .18, 'x', 14); gT(MB, GN.redP, .0, .4, -.2, .15, .025, 0, Math.PI / 2, 0, TAU, 14);
  gT(MB, GN.gm, -.32, .62, -.2, .13, .02, 0, Math.PI / 2, 0); gC(MB, GN.gm, -.32, .52, -.2, .02, .2, 'y', 6);
  for (let k = 0; k < 3; k++) { const ht = new THREE.TorusGeometry(.46 - k * .04, .09, 10, 30); MB.push(GN.redP, ht, gnM(.85, .3 + k * .17, -.85, Math.PI / 2, 0, 0)); }
  gB(MB, GN.hazard, 0, .21, .9, 2.6, .02, .14, .005);
  gC(MY, GN.redP, 0, .62, 0, .16, .8, 'y', 16); gL(MY, GN.gm, [[0, .22], [.3, .22], [.3, .3], [.18, .34], [0, .34]], 0, 0, 0, 16, 'y'); gBolts(MY, GN.steel, 0, .32, 0, .25, 8, .025, .04);
  gL(MY, GN.brass, [[0, .98], [.24, .98], [.24, 1.08], [.18, 1.12], [0, 1.12]], 0, 0, 0, 18, 'y');
  for (const s of [-1, 1]) gB(MY, GN.redP, s * .22, 1.3, 0, .06, .42, .26, .02);
  pitch.position.set(0, 1.42, 0); yaw.add(pitch);
  const muzzles = [], xs = twin ? [-.36, .36] : [0];
  for (const x of xs) {
    gC(MP, GN.brass, x, 0, 0, .14, .5, 'x', 14);
    gT(MP, GN.brass, x, -.02, .0, .22, .1, 0, Math.PI / 2, Math.PI, Math.PI / 2, 14);
    gL(MP, GN.brass, [[.1, -.1], [.12, .1], [.12, .5], [.14, .52], [.14, .6], [.11, .62], [.1, 1.2], [.13, 1.24], [.13, 1.3], [.06, 1.9], [.07, 2.0], [0, 2.0]], x, 0, 0, 18);
    gL(MP, GN.black, [[.07, 1.98], [.095, 2.0], [.095, 2.1], [.065, 2.13]], x, 0, 0, 16);
    gDisc(MP, GN.bore, x, 0, 2.125, .05);
    for (const s of [-1, 1]) { gSeg(MP, GN.steel, new THREE.Vector3(x, .05, .4), new THREE.Vector3(x + s * .32, -.25, .1), .022, 6); gC(MP, GN.black, x + s * .32, -.3, .08, .035, .16, 'y', 8); }
    muzzles.push(gnMuz(pitch, x, 0, 2.25));
  }
  gnBuild(MB, g); gnBuild(MY, yaw); gnBuild(MP, pitch);
  g.scale.setScalar(1.18);
  return { g, yaw, pitch, muzzles };
}

// hook the new models in: base.js asks GN_MODEL first
var GN_MODEL = {
  field: (l, t) => gnField(l, t),
  gatling: (l, t) => { const m = gnMG(t ? 2 : 1); m.g.scale.setScalar(1.22); return m; },
  rocket: (l, t) => { const m = gnRocket(2); m.g.scale.setScalar(1.2); return m; },
  mortar: (l, t) => gnMortar(l, t),
  harp: (l, t) => { const m = gnHarp(l, t); m.g.scale.setScalar(1.25); return m; },
  water: (l, t) => gnWater(l, t),
};
var GN_TURRET = { mg: gnMG, cannon: gnCannon, rocket: gnRocket };
