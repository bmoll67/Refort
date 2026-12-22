// ================= world: sky, light, cliffs, sea =================
/* V3 (dev): the harbour is cut into the cliff to the left of the casino. With it, the cliff line steps back into a rectangular notch
   between x0 and x1 (both on a vertex of the clifftop grass, so the cut is clean); the harbour's stone walls line the cut */
const HARB = { on: unlocked('navy'), // dev now; with V3, once wave 15 has been cleared
  x0: -260 + 90 * 520 / 140, x1: -260 + 107 * 520 / 140, zb: -28 };
const edgeZ0 = x => 2.2 * Math.sin(x * .031) + 1.6 * Math.sin(x * .077 + 1.3) + .8 * Math.sin(x * .19) + (x < -28 ? 1.7 * (-28 - x) * (1 - (-28 - x) / 600) : 0) - (x > 50 ? Math.pow(x - 50, 1.2) * .06 : 0);
const edgeZ = x => HARB.on && x > HARB.x0 + .01 && x < HARB.x1 - .01 ? Math.min(edgeZ0(x), HARB.zb) : edgeZ0(x);
const landZ = x => edgeZ(x) + 7.5;
// flattened building plots: the airfield (far right) and the casino (left)
const AF = { x: -128, z: 62, ry: -.532, hw: 34, hl: 72 };
const CAS = { x: 42, z: edgeZ(42) - 11, r: 9 };
function flatAt(x, z) {
  const dx = x - AF.x, dz = z - AF.z, f = [Math.sin(AF.ry), Math.cos(AF.ry)], r = [Math.cos(AF.ry), -Math.sin(AF.ry)];
  const u = dx * r[0] + dz * r[1], v = Math.abs(dx * f[0] + dz * f[1]);
  const a = Math.max(0, Math.min(1, 1 - Math.max(u < 0 ? (-u - 50) / 14 : (u - 13) / 10, (v - AF.hl) / 14)));
  const b = Math.max(0, Math.min(1, 1 - (Math.hypot(x - CAS.x, z - CAS.z) - CAS.r) / 10));
  return Math.max(a, b);
}
var ICE = { on: false, m: null, k: 0, t: 0, T: 0, x: 0, z: 0 }; // Flash freeze (ice.js): k is how still the sea is, 1 when frozen
function waveH(x, z, t) {
  if (typeof S6 !== 'undefined' && S6 && S6.on) return s6Height(x, z) + (DPH && DPH.rings.length ? dphRingH(x, z) : 0); // Update 6: the rolling sea has its own height
  const still = ICE ? 1 - ICE.k : 1; if (still <= 0) return 0;
  return still * (.3 * Math.sin(x * .06 + t * 1.05) + .24 * Math.sin(z * .085 - t * 1.3 + x * .02) + .1 * Math.sin((x + z) * .21 + t * 2.1) + (DPH && DPH.rings.length ? dphRingH(x, z) : 0));
}

/* handles on the big scenery meshes, so the seasons (V4) can re-colour them */
const WM = { grass: [], chalk: [], sky: null, far: null, france: null };
// sky dome
{
  const g = new THREE.SphereGeometry(1200, 32, 16);
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(0x4f86b8) }, mid: { value: new THREE.Color(0x9cc1d8) }, hor: { value: FOG.clone() }, sun: { value: new THREE.Vector3(.45, .8, -.3).normalize() } },
    vertexShader: 'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top,mid,hor,sun;varying vec3 vp;void main(){float h=vp.y;vec3 c=h<0.?hor:mix(mix(hor,mid,smoothstep(0.,.12,h)),top,smoothstep(.1,.6,h));float s=max(dot(vp,sun),0.);c+=vec3(1.,.9,.7)*(pow(s,600.)*2.+pow(s,8.)*.18);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}'
  });
  const sky = new THREE.Mesh(g, m); WM.sky = sky; sky.frustumCulled = false; sky.onBeforeRender = (r, s, cam) => { sky.position.copy(cam.position); sky.updateMatrixWorld(); sky.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, sky.matrixWorld); }; scene.add(sky); // centred on the camera, so it never falls past the far plane
}
// lights
const hemi = new THREE.HemisphereLight(0xe4f0ff, 0x6b7a55, .62); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d8, 2.3);
sun.position.set(60, 120, -50); sun.target.position.set(0, 8, -14);
sun.castShadow = true;
sun.shadow.mapSize.set(MOBILE ? 1024 : 2048, MOBILE ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 55, bottom: -55, near: 10, far: 330 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);

// clifftop grass
/* built twice: the main stretch, then the cliffs carried on round to the left (+x) out to the edge of the map, past the storm line */
for (const [NX, X0, X1] of [[140, -260, 260], [140, 258, 1000]]) {
  const NZ = 50;
  const pos = [], col = [], uv = [], idx = [];
  const c = new THREE.Color();
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
    const x = lerp(X0, X1, i / NX), v = Math.pow(j / NZ, .55), ez = edgeZ(x);
    const z = lerp(Math.min(-260, ez - 150), ez, v);
    let y = CLIFF + (Math.sin(x * .05) * Math.cos(z * .04) * 2.2 + Math.sin(x * .013 + z * .02) * 3) * (1 - v) * smoothF(Math.hypot(x, z + 18), 40, 90) * (1 - flatAt(x, z));
    if (j === NZ) y = CLIFF;
    pos.push(x, y, z); uv.push(x / 9, z / 9);
    c.setHSL(.24 + rr(-.02, .02), .35 + rr(-.05, .05), .55 + rr(-.06, .06));
    if (j >= NZ - 1) c.lerp(new THREE.Color(0xb8b48a), .35);
    c.convertSRGBToLinear();
    col.push(c.r, c.g, c.b);
  }
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, std({ map: TX.grass, color: 0xd2dcc4, vertexColors: true, roughness: .95 }));
  m.receiveShadow = true; scene.add(m); WM.grass.push(m);
}
function smoothF(d, a, b) { return clamp((d - a) / (b - a), 0, 1); }

// chalk cliff face
for (const [NX, X0, X1] of [[220, -260, 260], [300, 258, 1000]]) {
  const NY = 16;
  const pos = [], col = [], uv = [], idx = [];
  const c = new THREE.Color();
  for (let k = 0; k <= NY; k++) for (let i = 0; i <= NX; i++) {
    const x = lerp(X0, X1, i / NX), t = k / NY, y = lerp(-1.5, CLIFF, t);
    const ez = edgeZ(x);
    const gul = Math.sin(x * .7 + Math.sin(x * .23) * 3) * .55 + Math.sin(x * 2.1 + y * .3) * .25;
    let z = ez + (1 - t) * (1.6 + Math.sin(x * .11) * .8) + (k < NY ? gul * (.4 + (1 - t) * .6) + rr(-.25, .25) : 0);
    if (k === NY - 1) z = ez + .15 + gul * .15;
    pos.push(x, y, z); uv.push(x / 12, y / 12);
    const band = Math.sin(y * 1.9 + Math.sin(x * .05) * 1.5);
    c.setRGB(.95, .94, .9);
    if (band > .9) c.setRGB(.55, .55, .53);
    else if (band > .75) c.setRGB(.82, .81, .77);
    c.multiplyScalar(rr(.93, 1.03));
    if (y < 1.4) c.lerp(new THREE.Color(0x5d6a4c), clamp((1.4 - y) / 2.5, 0, .8));
    if (k >= NY - 1) c.lerp(new THREE.Color(0x7f9a5a), k === NY ? .9 : .35);
    col.push(c.r, c.g, c.b);
  }
  for (let k = 0; k < NY; k++) for (let i = 0; i < NX; i++) {
    const a = k * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, b, d, b, e, d);
  }
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  const m = new THREE.Mesh(g, std({ map: TX.chalk, vertexColors: true, roughness: .97, flatShading: true }));
  m.castShadow = m.receiveShadow = true; scene.add(m);
}
// shingle beach
for (const [NX, X0, X1] of [[160, -260, 260], [180, 258, 1000]]) {
  const NZ = 6;
  const pos = [], col = [], uv = [], idx = [];
  const c = new THREE.Color();
  for (let k = 0; k <= NZ; k++) for (let i = 0; i <= NX; i++) {
    const x = lerp(X0, X1, i / NX), t = k / NZ, ez = edgeZ(x);
    const z = ez + 1.2 + t * 9.5, y = lerp(1.1, -1.2, t) + rr(-.08, .08);
    pos.push(x, y, z); uv.push(x / 10, z / 10);
    c.setRGB(.66, .62, .56).multiplyScalar(rr(.85, 1.1)); if (t > .55) c.lerp(new THREE.Color(0x4e5048), .5);
    col.push(c.r, c.g, c.b);
  }
  for (let k = 0; k < NZ; k++) for (let i = 0; i < NX; i++) {
    const a = k * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, d, b, b, d, e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, std({ map: TX.shingle, vertexColors: true, roughness: 1 }));
  (WM.beach || (WM.beach = [])).push(m);
  m.receiveShadow = true; scene.add(m);
}
// fallen chalk boulders
{
  const n = 140, im = new THREE.InstancedMesh(G.rock, std({ color: 0xe9e5da, roughness: .95, flatShading: true }), n);
  for (let i = 0; i < n; i++) {
    let x = rr(-200, 200); const s = rr(.4, 2.4); if (HARB.on && x > HARB.x0 - 4 && x < HARB.x1 + 4) x = rr(-200, 60); // no fallen chalk inside the harbour
    _e.set(R() * 3, R() * 3, R() * 3); _q.setFromEuler(_e);
    _m4.compose(_v.set(x, rr(-.4, .6), edgeZ(x) + rr(1.5, 6)), _q, _s.set(s, s * rr(.6, 1), s));
    im.setMatrixAt(i, _m4); im.setColorAt(i, _c.setHSL(.1, .08, rr(.62, .88)));
  }
  im.castShadow = im.receiveShadow = true; scene.add(im);
}
// sea
const SEA = (() => {
  const W = 1900, Dp = 1320, sx = MOBILE ? 210 : 340, sz = MOBILE ? 150 : 240; // out to the storm line, so the boats can sail far offshore; it starts further in so it meets the cliffs where they curve inland on the left
  const g = new THREE.PlaneGeometry(W, Dp, sx, sz); g.rotateX(-Math.PI / 2); g.translate(0, 0, Dp / 2 - 260);
  const p = g.attributes.position, n = p.count, bx = new Float32Array(n), bz = new Float32Array(n);
  const col = new Float32Array(n * 3), c = new THREE.Color(), deep = new THREE.Color(0x0d3346), shore = new THREE.Color(0x2b7f84), far = new THREE.Color(0x1d4f63);
  for (let i = 0; i < n; i++) {
    bx[i] = p.getX(i); bz[i] = p.getZ(i);
    const d = bz[i] - landZ(bx[i]);
    c.copy(shore).lerp(deep, clamp(d / 45, 0, 1)).lerp(far, clamp((d - 120) / 300, 0, 1));
    c.multiplyScalar(rr(.95, 1.05)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
  }
  const WET = []; for (let i = 0; i < n; i++) { if (bz[i] > landZ(bx[i]) - 14) WET.push(i); else p.setY(i, -3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, std({ vertexColors: true, roughness: .32, metalness: .05, flatShading: true }));
  const HOLES = { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) };
  m.material.onBeforeCompile = sh => {
    sh.uniforms.uHoles = HOLES;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHoleW;').replace('#include <project_vertex>', '#include <project_vertex>\nvHoleW=(modelMatrix*vec4(transformed,1.)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHoleW;uniform vec4 uHoles[4];').replace('void main() {', 'void main() {\nfor(int i=0;i<4;i++){if(uHoles[i].w>0.&&distance(vHoleW,uHoles[i].xy)<uHoles[i].z)discard;}');
  };
  m.receiveShadow = true; scene.add(m);
  return {
    m, update(t) {
      for (let k = 0; k < WET.length; k++) { const i = WET[k]; p.setY(i, waveH(bx[i], bz[i], t)); } // only the water you can see: the part under the cliffs is never moved
      /* holes for whirlpools: the sea is cut away inside each one, and the whirlpool's own finer water mesh fills it */
      const L = typeof MAEL !== 'undefined' && MAEL ? MAEL.list : [], U = HOLES.value; for (let i = 0; i < 4; i++) { const M = L[i]; if (M) U[i].set(M.x, M.z, M.R * .97, 1); else U[i].set(0, 0, 0, 0); }
      p.needsUpdate = true;
    }
  };
})();
// open sea beyond the animated patch, out to the horizon, so a boat far out never sees the water end
{
  const sh = new THREE.Shape(); sh.moveTo(-3000, -400); sh.lineTo(3000, -400); sh.lineTo(3000, 3000); sh.lineTo(-3000, 3000); sh.closePath();
  const hole = new THREE.Path(); hole.moveTo(-949, 1059); hole.lineTo(949, 1059); hole.lineTo(949, -260); hole.lineTo(-949, -260); hole.closePath(); sh.holes.push(hole);
  const g = new THREE.ShapeGeometry(sh); g.rotateX(Math.PI / 2); // shape y becomes +z
  const m = new THREE.Mesh(g, std({ color: 0x1d4f63, roughness: .32, metalness: .05 })); m.position.y = -.05; m.receiveShadow = false; scene.add(m); WM.far = m;
}
// distant coast of France
{
  const pts = []; for (let i = 0; i <= 60; i++) { const x = -700 + i * 1400 / 60; pts.push(new THREE.Vector2(x, 10 + Math.sin(i * .5) * 4 + Math.sin(i * 1.7) * 2 + (i > 18 && i < 40 ? 6 : 0))); }
  const s = new THREE.Shape(); s.moveTo(-700, -5); pts.forEach(p => s.lineTo(p.x, p.y)); s.lineTo(700, -5);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({ color: 0xaec2c8, fog: false }));
  m.scale.set(2.2, 2.2, 1); m.position.set(-260, 0, 1400); m.rotation.y = Math.PI; scene.add(m); WM.france = m; // far enough out that boats come from in front of it
}
// clouds
const CLOUDS = [];
{
  const mat = new THREE.SpriteMaterial({ map: TX.cloud, transparent: true, depthWrite: false, fog: false, opacity: .9 });
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Sprite(mat); const k = rr(80, 200);
    s.scale.set(k * 1.8, k * .8, 1); s.position.set(rr(-500, 400), rr(110, 220), rr(200, 900));
    scene.add(s); CLOUDS.push(s);
  }
}
// gulls
/* herring gull: a turned body with a grey mantle, wings in two parts that bend at the wrist, a fanned tail, a hooked
   yellow bill with its red spot, pale eyes and pink feet tucked under the tail. Geometry and materials are shared. */
const GULLS = [];
var GULLK = null;
function gullKit() {
  if (GULLK) return GULLK;
  const K = GULLK = {}, SPAN = 1.55, WR = .42;
  const LE = [[0, .23], [.2, .3], [.42, .34], [.6, .27], [.8, .08], [.93, -.14], [1, -.3]];
  const TE = [[0, -.25], [.2, -.24], [.42, -.2], [.6, -.2], [.8, -.25], [.93, -.3], [1, -.34]];
  const at = (T, q) => { for (let i = 1; i < T.length; i++) if (q <= T[i][0]) { const f = (q - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * f; } return T[T.length - 1][1]; };
  const panel = (s0, s1, ns, org = s0) => {
    const nc = 5, P = [], U = [], I = [];
    for (let i = 0; i <= ns; i++) { const q = s0 + (s1 - s0) * i / ns, le = at(LE, q), ch = le - at(TE, q);
      for (let j = 0; j <= nc; j++) { const c = j / nc; P.push((q - org) * SPAN, Math.sin(Math.PI * Math.pow(c, .65)) * ch * .12, le - ch * c); U.push(q, 1 - c); } }
    for (let i = 0; i < ns; i++) for (let j = 0; j < nc; j++) { const a0 = i * (nc + 1) + j, b0 = a0 + nc + 1; I.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  };
  K.inner = panel(0, WR, 5); K.outer = panel(WR - .04, 1, 9, WR); /* the hand starts just under the arm, so the fold at the wrist never opens a gap */ K.wx = WR * SPAN;
  /* wing skins: u runs root to tip, the leading edge is the top of the canvas */
  const skin = top => tex(512, 256, (c, W, H) => {
    c.fillStyle = top ? '#6f7b8a' : '#e6e6e1'; c.fillRect(0, 0, W, H);
    const sh = c.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, top ? 'rgba(255,255,255,.18)' : 'rgba(120,130,140,.28)'); sh.addColorStop(.35, 'rgba(0,0,0,0)'); sh.addColorStop(1, top ? 'rgba(40,50,60,.14)' : 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(0, 0, W, H);
    if (top) { c.fillStyle = '#dfe2e4'; c.fillRect(0, 0, W * .62, 7); c.fillRect(0, H * .87, W * .7, H * .13); } /* white leading edge and trailing band */
    /* black wingtip wedge, widest at the leading edge */
    c.fillStyle = top ? '#141518' : 'rgba(46,48,52,.92)'; c.beginPath(); c.moveTo(W * .64, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(W * .86, H); c.lineTo(W * .8, H * .55); c.closePath(); c.fill();
    /* the white "mirrors" near the tip and the white tips of the primaries */
    c.fillStyle = top ? '#e6e6e2' : 'rgba(230,230,226,.8)'; c.beginPath(); c.ellipse(W * .945, H * .34, 13, 26, .1, 0, TAU); c.fill(); c.beginPath(); c.ellipse(W * .905, H * .5, 8, 15, .1, 0, TAU); c.fill();
    for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(W * (.87 + i * .024), H * (.96 - i * .012), 5, 9, 0, 0, TAU); c.fill(); }
    /* covert rows: overlapping scallops */
    c.lineWidth = 1.6;
    for (const [y, r, a] of [[.2, 12, .16], [.34, 15, .2], [.5, 18, .24]]) { c.strokeStyle = top ? `rgba(50,60,72,${a})` : `rgba(120,128,136,${a})`; for (let x = 6; x < W * .78; x += r * 1.5) { c.beginPath(); c.arc(x, H * y - r * .5, r, .25, Math.PI - .25); c.stroke(); } }
    /* flight feathers: secondaries on the arm, primaries fanning out along the hand */
    c.lineWidth = 1.4; c.strokeStyle = top ? 'rgba(40,48,58,.42)' : 'rgba(110,118,126,.4)';
    for (let x = 8; x < W * .46; x += 15) { c.beginPath(); c.moveTo(x + 5, H * .5); c.lineTo(x, H); c.stroke(); }
    for (let i = 0; i < 11; i++) { const f = i / 10; c.beginPath(); c.moveTo(W * (.46 + f * .2), H * .46); c.lineTo(W * (.48 + f * .5), H * (1 - f * .25)); c.stroke(); }
    /* feather tips: small notches nibbled out of the trailing edge */
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
    for (let x = 8; x < W * .86; x += 15) { c.beginPath(); c.moveTo(x - 3.2, H + 1); c.lineTo(x, H - 16); c.lineTo(x + 3.2, H + 1); c.fill(); }
    c.globalCompositeOperation = 'source-over';
  });
  K.mTop = new THREE.MeshStandardMaterial({ map: skin(true), roughness: .82, alphaTest: .5 });
  /* the underside carries a little of its own light, so the grass and sea below do not stain it green */
  { const b = skin(false); K.mBot = new THREE.MeshStandardMaterial({ map: b, color: 0x9a9a9a, emissive: 0x6c6f72, emissiveMap: b, roughness: .88, alphaTest: .5, side: THREE.BackSide }); }
  /* body: lathe turned along z, a touch flatter on top, mantle grey painted into the vertex colours */
  const prof = [[0, -.66], [.035, -.64], [.07, -.56], [.12, -.44], [.18, -.28], [.225, -.08], [.235, .1], [.215, .28], [.17, .42], [.135, .52], [.125, .6], [.137, .68], [.132, .75], [.108, .82], [.072, .87], [.045, .9], [0, .905]];
  const bg = new THREE.LatheGeometry(new THREE.SplineCurve(prof.map(([r, z]) => new THREE.Vector2(r, z))).getPoints(34).map(v => (v.x = Math.max(0, v.x), v)), 24); bg.rotateX(Math.PI / 2);
  { const p = bg.attributes.position, col = [], sm = (x, a, b) => { const q = clamp((x - a) / (b - a), 0, 1); return q * q * (3 - 2 * q); };
    for (let k = 0; k < p.count; k++) {
      let y = p.getY(k); const z = p.getZ(k); if (y > 0) y *= .88; else if (z > -.3 && z < .45) y *= 1.06; p.setY(k, y);
      const m = sm(y, .02, .1) * sm(z, -.56, -.4) * (1 - sm(z, .2, .36)), d = 1 - .16 * clamp(-y / .24, 0, 1);
      col.push(Math.pow((.9 - .46 * m) * d, 2.2), Math.pow((.9 - .42 * m) * d, 2.2), Math.pow((.88 - .34 * m) * d, 2.2)); /* vertex colours are linear */
    }
    bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); bg.computeVertexNormals(); }
  K.body = bg; K.mBody = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 });
  /* tail: a shallow fan of white feathers with a scalloped end */
  { const P = [], I = [], n = 8; for (let i = 0; i <= n; i++) { const f = i / n * 2 - 1, a = f * .42, r = .5 - .05 * f * f - (i % 2 ? 0 : .035); P.push(f * .075, .03, -.44, Math.sin(a) * r, .03 - .02 * (1 - f * f), -.44 - Math.cos(a) * r + .1); }
    for (let i = 0; i < n; i++) { const a0 = i * 2; I.push(a0, a0 + 1, a0 + 2, a0 + 2, a0 + 1, a0 + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); K.tail = g; }
  K.mWhite = new THREE.MeshStandardMaterial({ color: 0xe4e4df, emissive: 0x2c2d2e, roughness: .9, side: THREE.DoubleSide });
  /* bill: turned to a blunt point, narrow from side to side, deepest at the gonys and drooping to a hooked tip */
  { const bp = [[.047, 0], [.045, .05], [.04, .11], [.034, .16], [.026, .2], [.015, .228], [.006, .24], [0, .243]];
    const g = new THREE.LatheGeometry(bp.map(([r, z]) => new THREE.Vector2(r, z)), 12); g.rotateX(Math.PI / 2);
    const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const q = clamp(p.getZ(k) / .243, 0, 1); let y = p.getY(k); if (y < 0) y *= 1 + .3 * Math.sin(Math.PI * Math.min(1, q * 1.25)); p.setXYZ(k, p.getX(k) * .7, y * 1.08 - .04 * Math.pow(q, 2.6), p.getZ(k)); }
    g.computeVertexNormals(); K.bill = g; }
  K.ball = new THREE.SphereGeometry(1, 8, 6);
  K.mBill = new THREE.MeshStandardMaterial({ color: 0xd9a514, roughness: .55 }); K.mRed = new THREE.MeshStandardMaterial({ color: 0xd3281c, roughness: .6 });
  K.mIris = new THREE.MeshStandardMaterial({ color: 0xf0e2a0, roughness: .4 }); K.mPupil = new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: .25 });
  K.mLeg = new THREE.MeshStandardMaterial({ color: 0xe0a498, roughness: .7 });
  return K;
}
function makeGull(o = {}) {
  const K = gullKit(), g = new THREE.Group(), C = o.camo, add = (geo, mat, par) => { const m = new THREE.Mesh(geo, mat); (par || g).add(m); return m; };
  add(K.body, C ? C.body : K.mBody); add(K.tail, C ? C.wing : K.mWhite);
  const up = add(K.bill, C ? K.mPupil : K.mBill); up.position.set(0, -.012, .86); up.rotation.x = .08;
  if (!C) { const spot = add(K.ball, K.mRed); spot.position.set(0, -.073, 1.0); spot.scale.set(.016, .009, .022); } /* red spot on the lower mandible */
  for (const sx of [-1, 1]) {
    const ir = add(K.ball, K.mIris); ir.position.set(sx * .113, .04, .752); ir.scale.setScalar(.021);
    const pu = add(K.ball, K.mPupil); pu.position.set(sx * .124, .04, .756); pu.scale.setScalar(.013);
    const leg = add(G.cyl6, K.mLeg); leg.position.set(sx * .06, -.15, -.36); leg.scale.set(.026, .26, .026); leg.rotation.x = Math.PI / 2 + .08;
    const foot = add(G.cone4, K.mLeg); foot.position.set(sx * .06, -.135, -.55); foot.scale.set(.1, .13, .014); foot.rotation.x = Math.PI / 2 + .08;
  }
  const wing = () => { const sh = new THREE.Group(), wr = new THREE.Group(); wr.position.x = K.wx; sh.add(wr); sh.position.set(.1, .09, .08);
    if (C) { add(K.inner, C.wing, sh); add(K.outer, C.wing, wr); } else { add(K.inner, K.mTop, sh); add(K.inner, K.mBot, sh); add(K.outer, K.mTop, wr); add(K.outer, K.mBot, wr); }
    return [sh, wr]; };
  const [L, L2] = wing(), [Rw, Rw2] = wing(), M = new THREE.Group(); M.scale.x = -1; M.add(Rw); g.add(L, M);
  g.userData = { L, Rw, L2, Rw2 }; gullPose(g.userData, .16, -.26); return g;
}
/* both wings move together: sh is the shoulder angle (up is positive), wr the bend at the wrist */
function gullPose(u, sh, wr) { u.L.rotation.z = sh; u.Rw.rotation.z = sh; u.L2.rotation.z = wr; u.Rw2.rotation.z = wr; }
/* a wingbeat: the hand trails the arm, so the wing rolls through the stroke. amp 0 is a glide on bowed wings */
function gullFlap(u, ph, amp) { gullPose(u, .16 + Math.sin(ph) * amp, -.26 + Math.sin(ph - 1) * amp * .85); }
{
  for (let i = 0; i < 9; i++) {
    const g = makeGull(); g.scale.setScalar(1.05);
    Object.assign(g.userData, { r: rr(25, 70), h: rr(20, 40), sp: rr(.15, .3) * (R() < .5 ? -1 : 1), ph: R() * TAU, cx: rr(-60, 40), cz: rr(10, 60) });
    scene.add(g); GULLS.push(g);
  }
}
function updateWorld(t, dt) {
  const s6 = typeof s6Update === 'function' && s6Update(t, dt); // Update 6: drawn on the graphics card, so the old mesh is left alone
  if (s6 ? (typeof UW !== 'undefined' && UW && UW.on) : (!POTATO || (POTATO_F++ % 3) === 0)) SEA.update(t); /* potato quality: the sea surface is reshaped on every third frame */
  for (const c of CLOUDS) { c.position.x += dt * 2; if (c.position.x > 600) c.position.x = -600; }
  for (const g of GULLS) {
    const u = g.userData; if (!g.visible) continue; /* thinned out in potato quality */
    if (u.dead) {
      u.dt += dt; u.vy -= 18 * dt; g.position.y += u.vy * dt; g.position.x += u.vx * dt; g.rotation.x += dt * 6; g.rotation.z += dt * 4;
      if (g.position.y < 0 && !u.splashed) { u.splashed = true; FX.add(g.position.x, .3, g.position.z, 0, 3, 0, .5, .6, 1.4, .95, .97, 1, .8, 0, 9); if (u.bleed && typeof addStain === 'function' && g.position.z > edgeZ(g.position.x) + 2) addStain(g.position.x, g.position.z, 1.6); }
      if (u.dt > 9) { u.dead = false; u.splashed = false; g.rotation.set(0, 0, 0); }
      continue;
    }
    const a = u.ph + t * u.sp;
    g.position.set(u.cx + Math.cos(a) * u.r, u.h + Math.sin(t * .7 + u.ph) * 3, u.cz + Math.sin(a) * u.r);
    g.rotation.y = -a + (u.sp > 0 ? 0 : Math.PI); g.rotation.z = (u.sp > 0 ? 1 : -1) * .26; /* banked into its circle */
    gullFlap(u, t * 10 + u.ph, .5 * clamp(.45 + Math.sin(t * .5 + u.ph * 3) * 1.3, 0, 1)); /* a few beats, then a glide */
  }
  // surf foam along the beach
  if (!s6 && R() < .9) {
    const x = rr(-90, 70), z = landZ(x) - rr(-.5, 1.5);
    FX.add(x, waveH(x, z, t) + .2, z, 0, .3, rr(-.2, .4), rr(1.2, 2.4), rr(1.4, 2.4), rr(2.5, 4.5), .95, .97, .97, .55, .5, 0);
  }
}
