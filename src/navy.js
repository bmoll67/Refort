// ================= dev: the attack boat (patrol skiff -> fast attack craft -> destroyer) =================
/* Sailable like the submarine. Three hulls you upgrade through in the Harbour master, each with one main gun and blank
   mounts for extra weapons (skiff 2, attack craft 4, destroyer 8), fitted from the Navy fork of the skill tree. Guns lock on to boats
   in a 20 degree arc off the bow. Built from the ships2.js kit (lofted hulls, painted plating textures, window panels, rails). */
var NV = { hulls: null };
const NV_HULLS = [
  { k: 'skiff', name: 'Patrol skiff', L: 13, B: 3.4, top: 21, acc: 5.5, turn: .62, hp: 400, mounts: 2, gun: 'rws', cost: 0, planing: true, desc: 'A deep-V planing interceptor on twin waterjets. Quick, nimble and lightly armed: one remote 30 mm cannon and two blank mounts.' },
  { k: 'fac', name: 'Fast attack craft', L: 31, B: 6.4, top: 17, acc: 2.6, turn: .34, hp: 1600, mounts: 4, gun: 'g57', cost: 2500, desc: 'A sharp-bowed, stealthy patrol craft with a 57 mm gun forward and four mounts. Steadier in a seaway, slower to turn.' },
  { k: 'dd', name: 'Destroyer', L: 66, B: 9.6, top: 13.5, acc: 1.1, turn: .17, hp: 6000, mounts: 8, gun: 'g114', cost: 9000, desc: 'An air-defence destroyer with a 4.5-inch gun, a big radar mast, a hangar and a flight deck, and eight mounts for extra weapons.' },
];
/* ---------- textures ---------- */
/* ---------- high-resolution navy textures: colour maps with matching bump maps, so plating seams, welds and non-slip catch the light ---------- */
/* Superstructure and gun plating. The textures are laid out for a 4 m x 4 m patch of steel and every surface that uses them is box-projected
   in world metres (nvTri), so panels, welds and fittings keep one true size on every face whatever its shape: 2048 px over 4 m, ~500 px per metre. */
const NV_TRI = 4;
function nvGreyTex(col, rust) {
  const key = col + '|' + rust; NV.tc = NV.tc || {}; if (NV.tc[key]) return NV.tc[key];
  const T = tex(2048, 2048, (c, w, h) => {
    const P = w / NV_TRI; // pixels per metre
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    /* paint: broad cloudy variation from touch-ups, then fine speckle */
    for (let i = 0; i < 160; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(60, 260), q = c.createRadialGradient(x, y, 0, x, y, r), lt = sh2R() < .5; q.addColorStop(0, `rgba(${lt ? '255,255,255' : '0,0,0'},${sh2rr(.015, .045)})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let i = 0; i < 90000; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.006, .024)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 2.2), sh2rr(1, 2.2)); }
    /* every plate is a slightly different shade, as plates are from different batches and repainted at different times */
    for (let r = 0; r < NV_TRI; r++) { const off = r % 2 ? P : 0; for (let x = off - 2 * P; x < w; x += 2 * P) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(0, .035)})`; c.fillRect(x + 2, r * P + 2, 2 * P - 4, P - 4); } }
    /* rain streaks: thin dark runs down the plating from the seams, and paler dried-salt runs */
    for (let i = 0; i < 260; i++) { const x = sh2R() * w, y = Math.floor(sh2R() * NV_TRI) * P + sh2rr(0, 12), l = sh2rr(40, 300), wd = sh2rr(1.5, 5), lt = sh2R() < .35; const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(${lt ? '236,238,236' : '20,24,26'},${sh2rr(.05, .13)})`); g.addColorStop(1, `rgba(${lt ? '236,238,236' : '20,24,26'},0)`); c.fillStyle = g; c.fillRect(x, y, wd, l); }
    /* touch-up patches: slightly different grey rectangles where the paint has been redone */
    for (let i = 0; i < 14; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.03, .06)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(.3, 1.2) * P, sh2rr(.2, .8) * P); }
    /* plating: 2 m x 1 m plates (welded butts and seams), with a weld bead either side of each line */
    const seam = (x0, y0, x1, y1) => { c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.1)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + 3, y0 + 3); c.lineTo(x1 + 3, y1 + 3); c.stroke(); };
    for (let y = 0; y <= h; y += P) seam(0, y, w, y);
    for (let r = 0; r < NV_TRI; r++) { const off = r % 2 ? P : 0; for (let x = off; x <= w + P; x += 2 * P) seam(x, r * P, x, (r + 1) * P); }
    /* stiffeners behind the plate: soft vertical shadows every 0.5 m, slight oil-canning between them */
    for (let x = P / 4; x < w; x += P / 2) { const g = c.createLinearGradient(x - 18, 0, x + 18, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.025)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 18, 0, 36, h); }
    /* fittings: a louvred vent grille, a bolted access plate, a cable tray and a pipe bracket, each placed once in the 4 m patch */
    const vx = sh2rr(.3, 2.6) * P, vy = sh2rr(.4, 2.8) * P, vw = .6 * P, vh = .45 * P;
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(vx - 4, vy - 4, vw + 8, vh + 8); c.fillStyle = 'rgba(30,33,36,.9)'; c.fillRect(vx, vy, vw, vh);
    for (let y = vy + 6; y < vy + vh - 4; y += 14) { c.fillStyle = 'rgba(160,166,170,.55)'; c.fillRect(vx + 4, y, vw - 8, 5); c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(vx + 4, y + 5, vw - 8, 3); }
    const ax = sh2rr(.2, 2.4) * P + 2 * P, ay = sh2rr(.3, 2.4) * P, aw = .7 * P, ah = .55 * P;
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.strokeRect(ax, ay, aw, ah); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.strokeRect(ax + 4, ay + 4, aw - 8, ah - 8);
    c.fillStyle = 'rgba(20,20,20,.7)'; for (let i = 0; i <= 6; i++) for (const [bx, by] of [[ax + i * aw / 6, ay + 10], [ax + i * aw / 6, ay + ah - 10]]) { c.beginPath(); c.arc(bx, by, 5, 0, TAU); c.fill(); }
    const ty = sh2rr(.1, 3.6) * P; c.fillStyle = 'rgba(0,0,0,.22)'; c.fillRect(0, ty, w, 22); c.fillStyle = 'rgba(255,255,255,.08)'; c.fillRect(0, ty, w, 4); for (let x = 0; x < w; x += .5 * P) { c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(x, ty - 6, 10, 34); }
    /* stencilled markings, as on a real warship's bulkheads: frame numbers and compartment labels in small black letters */
    c.textBaseline = 'middle'; c.textAlign = 'left';
    for (const [t, sz] of [['FR 24', 30], ['2-G-1', 26], ['FIRE MAIN', 24], ['NO STEP', 24], ['FR 31', 30], ['3 DECK', 26], ['WT DOOR 2F', 22], ['VENT 4', 24]]) { c.font = `bold ${sz}px Arial, sans-serif`; c.fillStyle = `rgba(18,20,22,${sh2rr(.5, .75)})`; c.fillText(t, sh2rr(.1, 3.3) * P, (Math.floor(sh2R() * NV_TRI) + sh2rr(.25, .8)) * P); }
    /* weathering: rust weeping from welds and fittings, salt staining in soft white tide-marks, scuffs */
    for (let i = 0; i < 55 * (rust || 0); i++) { const x = sh2R() * w, y = Math.floor(sh2R() * NV_TRI) * P + sh2rr(-4, 4), l = sh2rr(60, 380), wd = sh2rr(2, 9); const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(128,58,24,${sh2rr(.35, .7)})`); g.addColorStop(.3, `rgba(128,62,28,${sh2rr(.15, .3)})`); g.addColorStop(1, 'rgba(128,62,28,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - wd / 2, y); c.lineTo(x + wd / 2, y); c.lineTo(x + wd * .2, y + l); c.lineTo(x - wd * .2, y + l); c.fill(); }
    for (let i = 0; i < 22; i++) { const y = sh2R() * h, g = c.createLinearGradient(0, y, 0, y + sh2rr(20, 70)); g.addColorStop(0, 'rgba(235,238,236,.1)'); g.addColorStop(1, 'rgba(235,238,236,0)'); c.fillStyle = g; c.fillRect(sh2R() * w, y, sh2rr(80, 500), 70); }
    for (let i = 0; i < 160; i++) { c.strokeStyle = `rgba(0,0,0,${sh2rr(.05, .14)})`; c.lineWidth = sh2rr(1, 3); c.beginPath(); const x = sh2R() * w, y = sh2R() * h; c.moveTo(x, y); c.lineTo(x + sh2rr(-90, 90), y + sh2rr(-12, 12)); c.stroke(); }
    for (let i = 0; i < 90 * (rust || 0); i++) { c.fillStyle = `rgba(${sh2rr(105, 140) | 0},${sh2rr(48, 66) | 0},22,${sh2rr(.3, .65)})`; c.beginPath(); c.ellipse(sh2R() * w, sh2R() * h, sh2rr(2, 8), sh2rr(2, 6), sh2R() * 3, 0, TAU); c.fill(); } // paint chips
  }, 1, 1);
  T.anisotropy = 8; return NV.tc[key] = T;
}
/* the matching height map: seams and weld beads raised and grooved, stiffeners, the vent louvres and access-plate rim, and a fine orange-peel */
function nvGreyBump() { return NV.gb || (NV.gb = tex(1024, 1024, (c, w, h) => { const P = w / NV_TRI; c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 26000; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(2.5, 6), v = sh2R() < .5 ? 112 : 146, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.14)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } /* a soft orange-peel, not per-pixel noise: sharp noise in a bump map turns to grit up close */
  for (let x = P / 4; x < w; x += P / 2) { const g = c.createLinearGradient(x - 20, 0, x + 20, 0); g.addColorStop(0, 'rgba(128,128,128,0)'); g.addColorStop(.5, 'rgba(150,150,150,.6)'); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.fillRect(x - 20, 0, 40, h); }
  const bead = (x0, y0, x1, y1) => { c.strokeStyle = '#b4b4b4'; c.lineWidth = 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = '#505050'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
  for (let y = 0; y <= h; y += P) bead(0, y, w, y); for (let r = 0; r < NV_TRI; r++) { const off = r % 2 ? P : 0; for (let x = off; x <= w + P; x += 2 * P) bead(x, r * P, x, (r + 1) * P); }
}, 1, 1, false)); }
function nvRoughTex() { return NV.rt || (NV.rt = tex(512, 512, (c, w, h) => { c.fillStyle = 'rgb(128,128,128)'; c.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(20, 90), v = sh2R() < .5 ? 90 : 190, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.5)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } for (let i = 0; i < 20000; i++) { const v = 128 + sh2rr(-30, 30) | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(sh2R() * w, sh2R() * h, 1, 1); } }, 1, 1, false)); }
function nvStd(o) { const m = new THREE.MeshStandardMaterial(Object.assign({ bumpMap: nvGreyBump(), bumpScale: .16, roughnessMap: nvRoughTex() }, o)); m.userData.tri = NV_TRI; return m; }
/* fine detail for the untextured parts (rails, masts, gun barrels, fittings): scratches, grime and a light grain, also box-projected */
function nvGrainTex() { return NV.gt || (NV.gt = tex(1024, 1024, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 50000; i++) { const v = 255 - sh2rr(0, 16) | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(sh2R() * w, sh2R() * h, 1.5, 1.5); } for (let i = 0; i < 260; i++) { c.strokeStyle = `rgba(${sh2R() < .6 ? '255,255,255' : '90,90,90'},${sh2rr(.1, .25)})`; c.lineWidth = sh2rr(.6, 1.6); c.beginPath(); const x = sh2R() * w, y = sh2R() * h; c.moveTo(x, y); c.lineTo(x + sh2rr(-60, 60), y + sh2rr(-20, 20)); c.stroke(); } for (let i = 0; i < 60; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(20, 80), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(120,110,95,.12)'); q.addColorStop(1, 'rgba(120,110,95,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } }, 1, 1)); }
/* box projection: for each triangle pick the axis its normal faces most and use the other two world coordinates (metres / S) as uv */
function nvTri(geo, S, M) {
  const g = geo.index ? geo.toNonIndexed() : geo; const p = g.attributes.position, n = g.attributes.normal || (g.computeVertexNormals(), g.attributes.normal); const uv = new Float32Array(p.count * 2), v = new THREE.Vector3(), nn = new THREE.Vector3(), nm = M ? new THREE.Matrix3().getNormalMatrix(M) : null;
  for (let i = 0; i < p.count; i += 3) {
    nn.set(0, 0, 0); for (let k = 0; k < 3; k++) { const t = new THREE.Vector3(n.getX(i + k), n.getY(i + k), n.getZ(i + k)); if (nm) t.applyMatrix3(nm); nn.add(t); }
    const ax = Math.abs(nn.x), ay = Math.abs(nn.y), az = Math.abs(nn.z);
    for (let k = 0; k < 3; k++) { v.set(p.getX(i + k), p.getY(i + k), p.getZ(i + k)); if (M) v.applyMatrix4(M);
      let a, b; if (ay >= ax && ay >= az) { a = v.x; b = v.z; } else if (ax >= az) { a = v.z * Math.sign(nn.x || 1); b = v.y; } else { a = -v.x * Math.sign(nn.z || 1); b = v.y; }
      uv[(i + k) * 2] = a / S; uv[(i + k) * 2 + 1] = b / S; }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); return g;
}
/* after a craft is built: re-project every plated surface in world metres, and give the plain parts grain and grime */
function nvDetail(root) {
  const clones = new Map(); root.updateMatrixWorld(true);
  root.traverse(o => {
    if (!o.isMesh || o.userData.noTri || Array.isArray(o.material)) return;
    let m = o.material; if (!m.isMeshStandardMaterial) return;
    if (!m.userData.tri && !m.map && !m.transparent) { if (!clones.has(m)) { const c = m.clone(); c.map = nvGrainTex(); c.bumpMap = nvGrainTex(); c.bumpScale = .03; c.roughnessMap = nvRoughTex(); c.userData.tri = 1.5; clones.set(m, c); } o.material = m = clones.get(m); }
    if (!m.userData.tri) return;
    const M = new THREE.Matrix4().copy(root.matrixWorld).invert().multiply(o.matrixWorld); // projected in the craft's own frame, so it stays put as the craft moves
    o.geometry = nvTri(o.geometry, m.userData.tri, M);
  });
}
function nvHullBump(o) { // strakes and butts of the shell plating, laid out to match the hull colour map
  const W = o.W || 2048, Hh = o.Hh || 512, py = y => Hh - (y + o.D) / o.H * Hh;
  return tex(W, Hh, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, W, Hh); 
    c.fillStyle = '#6c6c6c'; for (let y = -o.D + .9; y < o.H - o.D; y += 1.1) c.fillRect(0, py(y) - 1, W, 3);
    for (let x = 0; x < o.L; x += o.plate || 2.4) c.fillRect(x / o.L * W - 1, 0, 3, Hh);
    for (let i = 0; i < 25; i++) { const x = sh2R() * W, y = sh2R() * py(.5), r = sh2rr(30, 80); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(90,90,90,.35)'); g.addColorStop(1, 'rgba(128,128,128,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); } }, 1, 1, false);
}
function nvHullM0(o) { const m = new THREE.MeshStandardMaterial(o); m.userData.hull = true; return m; }
/* fine detail for the hull: the big hull map covers the whole ship, so up close it is multiplied by a small tiling map (2 m a tile) of
   paint grain, brush marks, fine scratches and faint runs, which keeps the plating crisp at any distance */
function nvHullDetail() { return NV.hd || (NV.hd = (() => { const T = tex(1024, 1024, (c, w, h) => { c.fillStyle = '#808080'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 120000; i++) { const v = 128 + sh2rr(-14, 14) | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 2), sh2rr(1, 2)); }
  for (let i = 0; i < 500; i++) { c.strokeStyle = `rgba(${sh2R() < .5 ? '170,170,170' : '90,90,90'},${sh2rr(.1, .3)})`; c.lineWidth = sh2rr(.6, 1.4); c.beginPath(); const x = sh2R() * w, y = sh2R() * h; c.moveTo(x, y); c.lineTo(x + sh2rr(-70, 70), y + sh2rr(-10, 10)); c.stroke(); }
  for (let i = 0; i < 160; i++) { const x = sh2R() * w, y = sh2R() * h, l = sh2rr(40, 260), g = c.createLinearGradient(0, y, 0, y + l), v = sh2R() < .5 ? 100 : 156; g.addColorStop(0, `rgba(${v},${v},${v},${sh2rr(.1, .25)})`); g.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = g; c.fillRect(x, y, sh2rr(1.5, 5), l); }
  for (let i = 0; i < 50; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(30, 110), q = c.createRadialGradient(x, y, 0, x, y, r), v = sh2R() < .5 ? 108 : 148; q.addColorStop(0, `rgba(${v},${v},${v},.3)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
}, 1, 1, false); T.anisotropy = 8; return T; })()); }
function nvHullShade(m, L, H) {
  m.onBeforeCompile = sh => { sh.uniforms.nvDet = { value: nvHullDetail() }; sh.uniforms.nvDetS = { value: new THREE.Vector2(L / 2, H / 2) };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D nvDet; uniform vec2 nvDetS;').replace('#include <map_fragment>', '#include <map_fragment>\n#ifdef USE_UV\n diffuseColor.rgb *= 0.6 + 0.8 * texture2D(nvDet, vUv * nvDetS).g;\n#endif'); };
  m.customProgramCacheKey = () => 'nvhull' + L + '_' + H; return m;
}
function nvHullMat(o) { o = Object.assign({ hd: 1 }, o); const T = sh2HullTex(o); T.anisotropy = 8; const m = nvHullM0({ map: T, bumpMap: nvHullBump(Object.assign({}, o, { W: o.W / 2, Hh: o.Hh / 2 })), bumpScale: .3, roughnessMap: nvRoughTex(), roughness: .45, metalness: .15, side: THREE.DoubleSide }); return nvHullShade(m, o.L, o.H); }
function nvDeckTex(col) { // non-slip naval deck over a 6 m patch at 2048 px: grit panels between smooth walkways, plate seams, cloverleaf tie-downs, wear and staining
  return tex(2048, 2048, (c, w, h) => {
    const P = w / 6; c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2 * P) { c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x + .15 * P, 0, 1.7 * P, h); } // the gritty non-slip panels are darker
    for (let i = 0; i < 260000; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.02, .07)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 1.8), sh2rr(1, 1.8)); } // grit
    for (let i = 0; i < 70; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(60, 240), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.03, .07)})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.fillStyle = 'rgba(0,0,0,.4)'; for (let x = 0; x <= w; x += 2 * P) c.fillRect(x - 2, 0, 4, h); for (let y = 0; y <= h; y += 3 * P) c.fillRect(0, y - 2, w, 4); // plate seams
    c.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 0; x <= w; x += 2 * P) c.fillRect(x + 2, 0, 2, h);
    for (let x = P; x < w; x += 2 * P) for (let y = .75 * P; y < h; y += 1.5 * P) { // cloverleaf tie-down points in the walkways
      c.fillStyle = 'rgba(0,0,0,.55)'; for (let k = 0; k < 4; k++) { const a = k * TAU / 4; c.beginPath(); c.arc(x + Math.cos(a) * 9, y + Math.sin(a) * 9, 9, 0, TAU); c.fill(); }
      c.strokeStyle = 'rgba(220,220,220,.22)'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 24, 0, TAU); c.stroke(); }
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(70,50,30,${sh2rr(.05, .15)})`; c.beginPath(); c.ellipse(sh2R() * w, sh2R() * h, sh2rr(20, 120), sh2rr(10, 40), sh2R() * 3, 0, TAU); c.fill(); } // oil and rust stains
    for (let i = 0; i < 400; i++) { c.strokeStyle = `rgba(255,255,255,${sh2rr(.04, .1)})`; c.lineWidth = sh2rr(1, 2); c.beginPath(); const x = sh2R() * w, y = sh2R() * h; c.moveTo(x, y); c.lineTo(x + sh2rr(-80, 80), y + sh2rr(-15, 15)); c.stroke(); } // scuffs
  }, 1, 1);
}
function nvDeckBump() { return NV.db || (NV.db = tex(1024, 1024, (c, w, h) => { const P = w / 6; c.fillStyle = '#8c8c8c'; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 2 * P) { c.fillStyle = '#7a7a7a'; c.fillRect(x + .15 * P, 0, 1.7 * P, h); } for (let i = 0; i < 60000; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(1.6, 3.2), v = sh2R() < .5 ? 92 : 156, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${v},${v},${v},.3)`); q.addColorStop(1, `rgba(${v},${v},${v},0)`); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } c.fillStyle = '#4a4a4a'; for (let x = 0; x <= w; x += 2 * P) c.fillRect(x - 1, 0, 2, h); for (let y = 0; y <= h; y += 3 * P) c.fillRect(0, y - 1, w, 2); }, 1, 1, false)); }
function nvDeckMat(col) { NV.dm = NV.dm || {}; const T = NV.dm[col] || (NV.dm[col] = nvDeckTex(col)); T.anisotropy = 8; const m = new THREE.MeshStandardMaterial({ map: T, bumpMap: nvDeckBump(), bumpScale: .2, roughness: .92, roughnessMap: nvRoughTex() }); m.userData.tri = 6; m.userData.deck = true; return m; }
function nvMountTex() { // a blank weapon mount: a bolted deck ring with its number stencilled on
  return tex(256, 256, (c, w, h) => {
    c.fillStyle = '#5c6166'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.03, .08)})`; c.fillRect(sh2R() * w, sh2R() * h, 2, 2); }
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 8; c.beginPath(); c.arc(w / 2, h / 2, w * .42, 0, TAU); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 3; c.beginPath(); c.arc(w / 2, h / 2, w * .36, 0, TAU); c.stroke();
    c.fillStyle = '#222'; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.arc(w / 2 + Math.cos(a) * w * .42, h / 2 + Math.sin(a) * w * .42, 5, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(232,210,74,.8)'; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.save(); c.translate(w / 2 + Math.cos(a) * w * .3, h / 2 + Math.sin(a) * w * .3); c.rotate(a); c.fillRect(-10, -3, 20, 6); c.restore(); }
  }, 1, 1);
}
/* ---------- a deep-V planing hull with hard chines and spray rails ---------- */
function nvPlaneHull(o) {
  const NZ = 110, L = o.L, hb0 = o.B / 2, D = o.D;
  const halfB = t => hb0 * (t < .56 ? (t < .04 ? .94 + t * 1.5 : 1) : Math.max(0, 1 - Math.pow((t - .56) / .44, 1.75)));
  const yk = t => -D + (t > .58 ? D * 1.25 * Math.pow((t - .58) / .42, 2) : 0);
  const yc = t => -D * .32 + (t > .48 ? D * 1.05 * Math.pow((t - .48) / .52, 1.6) : 0);
  const ys = t => o.fb + (t > .45 ? o.bowRise * Math.pow((t - .45) / .55, 2) : 0);
  const H = o.fb + o.bowRise + D + .1, top = [];
  const pos = [], uv = [], idx = [];
  const strip = (pts) => { // pts(t) -> list of [x,y]; mirrored both sides
    for (const side of [-1, 1]) {
      const base = pos.length / 3; let n = 0;
      for (let i = 0; i <= NZ; i++) { const t = i / NZ, z = (t - .5) * L + (o.rake || 0) * Math.max(0, (t - .85) / .15), P = pts(t); n = P.length; for (const [x, y] of P) { pos.push(side * x, y, z); uv.push(t, (y + D) / H); } }
      for (let i = 0; i < NZ; i++) for (let j = 0; j < n - 1; j++) { const a = base + i * n + j, b = a + n; if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
    }
  };
  const cB = t => Math.min(halfB(t) * .9, halfB(t) - .05), zt = t => (t - .5) * L + (o.rake || 0) * Math.max(0, (t - .85) / .15);
  const bot = t => { const c = cB(t), k = yk(t), ch = yc(t); return [[0, k], [c * .33, k + (ch - k) * .3 - .02], [c * .66, k + (ch - k) * .63 - .02], [c, ch]]; }; // bottom: keel to chine, slightly concave
  const tops = t => { const c = cB(t), ch = yc(t), s = ys(t), hb = halfB(t); return [[c, ch], [c * 1.04 + .04, ch + .02], [hb, ch + (s - ch) * .45], [hb * .985, s]]; }; // topsides: from the chine itself (no slit between bottom and sides), the chine flat, up to the sheer with a little flare
  strip(bot); strip(tops);
  for (let i = 0; i <= NZ; i++) { const t = i / NZ; top.push([halfB(t) * .985, ys(t), zt(t), t]); } // the sheer, following the raked stem so the deck meets the bow
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // transom: the exact stern section (keel, bottom, chine, flared topsides up to the sheer) so it seals the hull with no gaps
  const sec = [...bot(0), ...tops(0)], ring = [...sec.map(([x, y]) => [x, y]), ...sec.slice().reverse().map(([x, y]) => [-x, y])];
  const tri = THREE.ShapeUtils.triangulateShape(ring.map(([x, y]) => new THREE.Vector2(x, y)), []), tp = [], tuv = [];
  for (const [x, y] of ring) { tp.push(x, y, -L / 2); tuv.push(.004 + Math.abs(x) * .002, (y + D) / H); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2)); tg.setIndex(tri.flat()); tg.computeVertexNormals();
  // deck
  const dp = [], du = [], di = []; top.forEach(([x, y, z], i) => { dp.push(-x, y, z, x, y, z); du.push(-x / 4, z / 4, x / 4, z / 4); if (i) { const a = (i - 1) * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(du, 2)); dg.setIndex(di); dg.computeVertexNormals();
  return { g, tg, dg, edge: top, H, halfB, ys, yk, yc, cB, deckY: ys, zAt: t => (t - .5) * L };
}


/* a stockless anchor stowed in its hawse pocket, fitted to the real hull surface by a ray cast */
const _nvRc = new THREE.Raycaster();
function nvAnchor(root, hull, z, y, S, mat) {
  hull.updateMatrixWorld(true);
  for (const s of [-1, 1]) {
    _nvRc.set(new THREE.Vector3(s * 40, y, z), new THREE.Vector3(-s, 0, 0)); const h = _nvRc.intersectObject(hull, false)[0]; if (!h) continue;
    const a = new THREE.Group(), x = h.point.x;
    mesh(G.box, mat, 0, -S * .55, 0, S * .16, S * 1.1, S * .12, 0, 0, 0, a);                       // shank
    mesh(G.box, mat, 0, -S * 1.1, 0, S * .75, S * .18, S * .2, 0, 0, 0, a);                         // crown
    for (const k of [-1, 1]) mesh(G.box, mat, k * S * .34, -S * .85, S * .05, S * .14, S * .55, S * .2, 0, 0, k * .35, a); // flukes
    mesh(G.cyl, mat, 0, 0, 0, S * .14, S * .2, S * .14, 0, 0, Math.PI / 2, a);                     // the shackle at the pipe
    a.position.set(x + s * S * .06, y, z); a.rotation.y = s * Math.PI / 2; a.rotation.z = 0; root.add(a);
  }
}
/* ---------- guns ---------- */
/* every gun: a yaw group (trains round), a pitch group (elevates), muzzles to fire from. Not merged, so they can move. */
function nvGun(kind, S = 1, side = 1, drop = 1.2) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw); g.userData.keep = true;
  const grey = nvStd({ map: nvGreyTex('#8c9398', .3), roughness: .5, metalness: .2 }), dark = matC(0x2a2d30, { roughness: .45, metalness: .6 }), steel = matC(0x9aa0a6, { roughness: .3, metalness: .8 }), glass = matC(0x0f1a24, { roughness: .05, metalness: .8 });
  const muz = [];
  const barrel = (len, r, x = 0, y = 0, brake = true) => { const b = new THREE.Group(); b.position.set(x, y, 0); pitch.add(b);
    mesh(G.cyl, dark, 0, 0, len / 2, r * 2, len, r * 2, Math.PI / 2, 0, 0, b); mesh(G.cyl, dark, 0, 0, len * .12, r * 3.2, len * .24, r * 3.2, Math.PI / 2, 0, 0, b);
    if (brake) { mesh(G.cyl, dark, 0, 0, len + r * 1.5, r * 3, r * 3, r * 3, Math.PI / 2, 0, 0, b); for (const s of [-1, 1]) mesh(G.box, matC(0x111214), s * r * 1.3, 0, len + r * 1.5, r * .4, r * 1.6, r * 1.8, 0, 0, 0, b); }
    const m = new THREE.Object3D(); m.position.set(0, 0, len + r * 3); b.add(m); muz.push(m); return b; };
  if (kind === 'rws') { // remote weapon station: a 30 mm cannon on a stabilised cradle with a sensor box
    mesh(G.cyl, grey, 0, .2, 0, 1.3, .4, 1.3, 0, 0, 0, g); mesh(G.cyl, dark, 0, .42, 0, 1.1, .06, 1.1, 0, 0, 0, g);
    mesh(G.box, grey, 0, .75, -.1, .9, .6, 1.1, 0, 0, 0, yaw); pitch.position.set(0, 1.0, .1); yaw.add(pitch);
    mesh(G.box, grey, -.32, 0, .2, .36, .42, 1.1, 0, 0, 0, pitch); mesh(G.box, dark, .26, .05, .3, .3, .3, .6, 0, 0, 0, pitch); mesh(G.box, glass, .26, .05, .61, .24, .18, .02, 0, 0, 0, pitch); // ammo can and sights
    barrel(2.2, .06, -.32, 0, false); mesh(G.cyl, dark, -.32, 0, 1.6, .2, .9, .2, Math.PI / 2, 0, 0, pitch);
    g.userData.rate = 4; g.userData.dmg = 18; g.userData.blast = 2.2; g.userData.spd = 260; g.userData.k = 'tracer';
  } else if (kind === 'g57' || kind === 'gun') { // faceted stealth turret with a long barrel
    const sh = new THREE.Shape(); sh.moveTo(-1, -1.2); sh.lineTo(1, -1.2); sh.lineTo(1.1, .2); sh.lineTo(.5, 1.6); sh.lineTo(-.5, 1.6); sh.lineTo(-1.1, .2); sh.lineTo(-1, -1.2);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 1.1, bevelEnabled: true, bevelSize: .12, bevelThickness: .15, bevelSegments: 1 }); eg.rotateX(Math.PI / 2); eg.translate(0, 1.25, 0);
    // taper the top: scale vertices by height so the sides slope in
    const p = eg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - y * .22; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (1 - y * .08)); } eg.computeVertexNormals();
    mesh(G.cyl, grey, 0, .15, 0, 2.3, .3, 2.3, 0, 0, 0, g);
    const tur = new THREE.Mesh(eg, grey); tur.position.y = .05; yaw.add(tur); pitch.position.set(0, .75, .9); yaw.add(pitch);
    mesh(G.box, grey, 0, 0, .1, .7, .55, .5, 0, 0, 0, pitch); barrel(kind === 'gun' ? 3.2 : 3.8, .1);
    mesh(G.box, dark, .55, 1.32, -.4, .35, .1, .35, 0, 0, 0, yaw);
    g.userData.rate = kind === 'gun' ? .8 : 1.6; g.userData.dmg = kind === 'gun' ? 70 : 42; g.userData.blast = kind === 'gun' ? 5 : 3.6; g.userData.spd = 190; g.userData.k = 'shell';
  } else if (kind === 'g114') { // the destroyer's 4.5-inch gun: a big angular shield on a raised drum
    const sh = new THREE.Shape(); sh.moveTo(-1.6, -2.4); sh.lineTo(1.6, -2.4); sh.lineTo(1.7, .6); sh.lineTo(.9, 2.8); sh.lineTo(-.9, 2.8); sh.lineTo(-1.7, .6); sh.lineTo(-1.6, -2.4);
    const eg = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: true, bevelSize: .15, bevelThickness: .2, bevelSegments: 1 }); eg.rotateX(Math.PI / 2); eg.translate(0, 1.9, 0);
    const p = eg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), k = 1 - y * .16; p.setX(i, p.getX(i) * k); } eg.computeVertexNormals();
    mesh(G.cyl, grey, 0, .25, 0, 3.6, .5, 3.6, 0, 0, 0, g); mesh(G.cyl, dark, 0, .52, 0, 3.4, .06, 3.4, 0, 0, 0, g);
    const tur = new THREE.Mesh(eg, grey); tur.position.y = .3; yaw.add(tur); pitch.position.set(0, 1.25, 2.4); yaw.add(pitch);
    mesh(G.box, grey, 0, 0, 0, .9, .75, .6, 0, 0, 0, pitch); barrel(6.2, .16);
    mesh(G.box, dark, 0, 2.2, -1.2, .6, .2, .5, 0, 0, 0, yaw); mesh(G.cyl, dark, 1, 2.1, -1.5, .12, .5, .12, 0, 0, 0, yaw);
    g.userData.rate = .6; g.userData.dmg = 150; g.userData.blast = 7; g.userData.spd = 170; g.userData.k = 'shell';
  } else if (kind === 'ac') { // twin 30 mm autocannon on an open mount with ammo boxes
    mesh(G.cyl, grey, 0, .2, 0, 1.4, .4, 1.4, 0, 0, 0, g); mesh(G.box, grey, 0, .65, -.1, 1.1, .5, 1, 0, 0, 0, yaw);
    for (const s of [-1, 1]) mesh(G.box, matC(0x4a5a3a, { roughness: .7 }), s * .7, .7, -.2, .3, .5, .7, 0, 0, 0, yaw);
    pitch.position.set(0, 1.05, .1); yaw.add(pitch); mesh(G.box, grey, 0, 0, .15, .8, .35, .8, 0, 0, 0, pitch);
    barrel(2.3, .06, -.22, 0, false); barrel(2.3, .06, .22, 0, false); mesh(G.box, steel, 0, .35, 0, .5, .3, .4, 0, 0, 0, pitch); // gunner's shield
    g.userData.rate = 8; g.userData.dmg = 10; g.userData.blast = 1.6; g.userData.spd = 280; g.userData.k = 'tracer';
  } else if (kind === 'torp') {
    /* a side launcher slung over the ship's side: a deck foot with two davit arms reaching outboard, hangers down to a cradle and a twin tube pack
       lying fore and aft just above the water. The tubes don't train: each torpedo drops into the sea and steers itself to the aim point.
       Built in ship-side coordinates (+x outboard, +z forward), then mirrored by the side it hangs on. */
    const sx = side, h = drop / S, tx = 1.25 * sx, ty = -h;
    mesh(G.box, grey, .05 * sx, .06, 0, .9, .12, 2.6, 0, 0, 0, g); // the deck foot
    for (const z of [-.85, .85]) {
      mesh(G.box, grey, -.05 * sx, .5, z, .18, 1, .18, 0, 0, 0, g); // davit post
      mesh(G.box, grey, (.55) * sx, .98, z, 1.3, .16, .16, 0, 0, sx * .12, g); // arm reaching outboard
      mesh(G.box, steel, tx, .3 - h / 2 + .3, z, .07, h + .7, .07, 0, 0, 0, g); // hanger rod down to the cradle
      mesh(G.cyl, steel, tx, ty + .52, z, .9, .1, .9, 0, 0, 0, g); // cradle band over the pack
      mesh(G.box, dark, tx - .42 * sx, ty, z, .1, .7, .16, 0, 0, 0, g); // standoff against the hull
    }
    mesh(G.box, steel, .2 * sx, .98, 0, .12, .12, 1.9, 0, 0, 0, g); // spreader between the arms
    const pk = new THREE.Group(); pk.position.set(tx, ty, 0); pk.rotation.set(.06, sx * .1, 0); g.add(pk); // the pack: nose a touch down and out
    for (const y of [.2, -.2]) {
      mesh(G.cyl, grey, 0, y, 0, .4, 4.2, .4, Math.PI / 2, 0, 0, pk); // tube
      for (const z of [-1.6, 0, 1.6]) mesh(G.cyl, dark, 0, y, z, .45, .07, .45, Math.PI / 2, 0, 0, pk); // stiffening rings
      mesh(G.cyl, dark, 0, y, -2.15, .44, .14, .44, Math.PI / 2, 0, 0, pk); // breech cap
      mesh(G.cyl, matC(0x0c0d0e), 0, y, 2.11, .32, .02, .32, Math.PI / 2, 0, 0, pk); // the dark bore
      mesh(G.cyl, dark, 0, y, 2.08, .46, .08, .46, Math.PI / 2, 0, 0, pk); // muzzle ring
      const m = new THREE.Object3D(); m.position.set(0, y, 2.3); pk.add(m); muz.push(m);
    }
    mesh(G.box, matC(0xd8b23a, { roughness: .6 }), .22 * sx, 0, -1.2, .02, .16, .7, 0, 0, 0, pk); // yellow warning band
    g.userData.rate = 1 / 6; g.userData.dmg = 320; g.userData.blast = 12; g.userData.spd = 30; g.userData.k = 'torp'; g.userData.fixedYaw = true; g.userData.fixedPitch = true; g.userData.side = sx;
  } else if (kind === 'msl') { // quad canister anti-ship missiles, angled up
    /* a trainable launcher with four round launch tubes in a 2 x 2 pack, held in two saddle frames, each tube capped by a frangible cover ring */
    mesh(G.cyl, grey, 0, .22, 0, 1.5, .44, 1.5, 0, 0, 0, g); mesh(G.cyl, dark, 0, .46, 0, 1.2, .06, 1.2, 0, 0, 0, yaw); mesh(G.cyl, grey, 0, .65, -.3, .5, .4, .5, 0, 0, 0, yaw);
    pitch.position.set(0, .95, -.2); pitch.rotation.x = -.6; yaw.add(pitch); // launched at 35 degrees, to clear the superstructure
    for (const [x, y] of [[-.22, -.11], [.22, -.11], [-.22, .33], [.22, .33]]) {
      mesh(G.cyl, grey, x, y, .3, .4, 2.8, .4, Math.PI / 2, 0, 0, pitch); // the tube
      mesh(G.cyl, dark, x, y, 1.7, .43, .06, .43, Math.PI / 2, 0, 0, pitch); mesh(G.cyl, dark, x, y, -1.1, .43, .06, .43, Math.PI / 2, 0, 0, pitch); // end rings
      mesh(G.cyl, matC(0x0c0d0e), x, y, 1.73, .32, .02, .32, Math.PI / 2, 0, 0, pitch); // the dark bore
      const m = new THREE.Object3D(); m.position.set(x, y, 1.8); pitch.add(m); muz.push(m); }
    for (const z of [-.6, 1.1]) { mesh(G.box, steel, 0, .11, z, .98, .08, .1, 0, 0, 0, pitch); mesh(G.box, steel, 0, -.33, z, .98, .08, .1, 0, 0, 0, pitch); mesh(G.box, steel, -.47, .11, z, .06, .9, .1, 0, 0, 0, pitch); mesh(G.box, steel, .47, .11, z, .06, .9, .1, 0, 0, 0, pitch); } // saddle frames
    mesh(G.box, dark, 0, -.45, -.4, .5, .12, 1.2, 0, 0, 0, pitch);
    g.userData.rate = 1 / 4; g.userData.dmg = 220; g.userData.blast = 26; g.userData.spd = 90; g.userData.k = 'msl'; g.userData.fixedPitch = true;
  }
  g.scale.setScalar(S); g.userData.yaw = yaw; g.userData.pitch = pitch; g.userData.muz = muz; g.userData.kind = kind;
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
function nvMountPlate(root, x, y, z, r, mat) { // a blank mount: a raised ring of deck plate, ready for a weapon
  mesh(G.cyl, mat.ring, x, y + .08, z, r * 2, .16, r * 2, 0, 0, 0, root);
  const top = new THREE.Mesh(new THREE.CircleGeometry(r * .97, 32), mat.top); top.rotation.x = -Math.PI / 2; top.position.set(x, y + .165, z); root.add(top);
}

/* a tube along a curve with its frames kept level (no Frenet twist), so it never pinches into a ribbon on a nearly straight run */
function nvTube(curve, r, mat, segs, rad) {
  const pos = [], uv = [], idx = [], up = new THREE.Vector3(0, 1, 0), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
  for (let i = 0; i <= segs; i++) { const u = i / segs, P = curve.getPointAt(u); curve.getTangentAt(u, T); N.crossVectors(T, up).normalize(); B.crossVectors(N, T).normalize();
    for (let j = 0; j <= rad; j++) { const a = j / rad * TAU, cx = Math.cos(a) * r, cy = Math.sin(a) * r; pos.push(P.x + N.x * cx + B.x * cy, P.y + N.y * cx + B.y * cy, P.z + N.z * cx + B.z * cy); uv.push(u * 8, j / rad); } }
  for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.material.side = THREE.DoubleSide; return m;
}
/* rails and bulwark caps get their own flagged material: guns fire over and through rails, so the line-of-fire checks ignore them */
function nvRailM(m) { const c = (NV.railM = NV.railM || new Map()); if (!c.has(m)) { const r = m.clone(); r.userData.rail = 1; c.set(m, r); } return c.get(m); }
/* ---------- hull 1: the patrol skiff ---------- */
function nvMakeSkiff() {
  const H0 = NV_HULLS[0], L = H0.L, B = H0.B, root = new THREE.Group();
  const hl = nvPlaneHull({ L, B, fb: .95, D: .75, bowRise: .95, rake: .9 });
  const hullM = nvHullMat({ L, H: hl.H, D: .75, W: 2048, Hh: 1024, top: '#6f777d', boot: '#1c1e20', anti: '#262a2e', rust: .15, plate: 1.6, stripe: [{ y0: .55, y1: 2.2, col: '#80888e' }] });
  root.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, nvStd({ map: nvGreyTex('#666e74', .2), roughness: .5, side: THREE.DoubleSide })), new THREE.Mesh(hl.dg, nvDeckMat('#4d5257')));
  const grey = nvStd({ map: nvGreyTex('#8a9196', .2), roughness: .5 }), dark = matC(0x1c1e20, { roughness: .6 }), steel = matC(0x9aa0a6, { roughness: .3, metalness: .8 }), glass = matC(0x0f1a24, { roughness: .05, metalness: .8 }), rub = matC(0x151617, { roughness: .8 });
  // rubbing strake along the sheer and spray rails under the bow
  /* a foam fendering collar along the sheer, like a navy interceptor, with darker wear pads */
  const collar = new THREE.MeshStandardMaterial({ color: 0x3a3f44, map: sh2TubeTex(), roughness: .7 });
  for (const s of [-1, 1]) { const c = hl.edge.filter(e => e[3] < .93).map(e => new THREE.Vector3(s * (e[0] + .16), e[1] - .2, e[2])); c.unshift(new THREE.Vector3(c[0].x, c[0].y, -L / 2 - .35)); root.add(nvTube(new THREE.CatmullRomCurve3(c, false, 'centripetal'), .24, collar, 200, 24)); // runs the full length and past the transom, like a RIB's sponson ends
    for (const e of [c[0], c[c.length - 1]]) mesh(G.sph, collar, e.x, e.y, e.z, .24, .24, .24, 0, 0, 0, root); // rounded tube ends
    for (const f of [.4, .7]) { const r = []; for (let i = 0; i <= 12; i++) { const t = .35 + i * .05; if (t > .95) break; const cb = hl.cB(t) * f, y = hl.yk(t) + (hl.yc(t) - hl.yk(t)) * f; r.push(new THREE.Vector3(s * cb, y - .02, hl.zAt(t))); } root.add(tubeAlong(new THREE.CatmullRomCurve3(r), .035, hullM, 20, 4)); } }
  const num = nvPennant('P 11'); for (const s of [-1, 1]) { const t = .78, p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), num); p.position.set(s * (hl.halfB(t) * .99 + .03), hl.ys(t) - .45, hl.zAt(t)); p.rotation.y = s * Math.PI / 2 - s * .12; root.add(p); }
  // the cabin: a low wheelhouse with a raked windscreen, a radar arch and a mast
  const cz = hl.zAt(.47), cy = hl.ys(.47), cw = B * .66, cd = 3.2;
  const cs = new THREE.Shape(); cs.moveTo(-cd / 2, 0); cs.lineTo(cd / 2, 0); cs.lineTo(cd / 2 - .9, 1.45); cs.lineTo(-cd / 2 + .2, 1.5); cs.lineTo(-cd / 2, 0);
  const cg = new THREE.ExtrudeGeometry(cs, { depth: cw, bevelEnabled: true, bevelSize: .06, bevelThickness: .06, bevelSegments: 1 }); cg.translate(0, 0, -cw / 2); cg.rotateY(-Math.PI / 2);
  const cab = new THREE.Mesh(cg, grey); cab.position.set(0, cy, cz); root.add(cab);
  nvWindowBand(root, 0, cy + .82, cz + cd / 2 - .43, cw * .9, 1.12, 0, -.56, null, null, 3, { wipe: 1 });
  for (const s of [-1, 1]) nvWindowBand(root, s * (cw / 2 + .068), cy + 1.0, cz + .1, 1.6, .6, s * Math.PI / 2, 0, null, null, 2);
  const az = cz - cd / 2 + .3; for (const s of [-1, 1]) mesh(G.box, steel, s * cw * .48, cy + 1.6, az, .1, 1.5, .14, 0, 0, s * -.1, root);
  mesh(G.box, steel, 0, cy + 2.32, az, cw * 1.04, .12, .24, 0, 0, 0, root);
  sh2Radar(root, 0, cy + 2.55, az, 1.6); mesh(G.cyl, steel, cw * .35, cy + 3.1, az, .04, 1.6, .04, 0, 0, 0, root); mesh(G.cyl, steel, -cw * .35, cy + 2.9, az, .04, 1.2, .04, 0, 0, 0, root);
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, cy + 2.4, az, .1, .1, .1, 0, 0, 0, root);
  mesh(G.cyl, steel, 0, cy + 1.6, cz + .4, .26, .3, .26, Math.PI / 2, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), 0, cy + 1.6, cz + .56, .22, .22, .04, 0, 0, 0, root);
  // grab rails round the foredeck and the aft deck
  for (const s of [-1, 1]) { sh2Rail(Array.from({ length: 5 }, (_, i) => { const t = .6 + i * .08; return [s * hl.halfB(t) * .9, hl.ys(t), hl.zAt(t)]; }), .55, nvRailM(steel), root, .8); sh2Rail(Array.from({ length: 4 }, (_, i) => { const t = .04 + i * .1; return [s * hl.halfB(t) * .92, hl.ys(t), hl.zAt(t)]; }), .6, nvRailM(steel), root, .9); }
  // transom: twin waterjet nozzles with reversing buckets, a swim platform
  for (const s of [-1, 1]) { mesh(G.cyl, steel, s * .6, hl.yc(0) + .1, -L / 2 - .3, .55, .6, .55, Math.PI / 2, 0, 0, root); mesh(G.cyl, dark, s * .6, hl.yc(0) + .1, -L / 2 - .61, .4, .02, .4, Math.PI / 2, 0, 0, root); mesh(G.box, steel, s * .6, hl.yc(0) + .35, -L / 2 - .7, .6, .12, .3, .4, 0, 0, root); }
  mesh(G.box, rub, 0, hl.yc(0) + .45, -L / 2 - .25, B * .8, .08, .5, 0, 0, 0, root);
  // jockey seats for the crew aft of the cabin
  for (const x of [-.55, .55]) { mesh(G.box, matC(0x23272b, { roughness: .8 }), x, hl.ys(.36) + .45, hl.zAt(.36), .45, .9, .5, 0, 0, 0, root); mesh(G.box, matC(0x23272b, { roughness: .8 }), x, hl.ys(.36) + 1, hl.zAt(.36) - .2, .45, .5, .12, -.2, 0, 0, root); }
  // liferaft and kit aft of the cabin
  nvdRaft(root, 0, hl.ys(.25), hl.zAt(.25), 0, .9);
  nvDressSkiff({ root, hl, L, B, cz, cy, cw, cd, az });
  const mounts = [[-.85, hl.ys(.12), hl.zAt(.12)], [.85, hl.ys(.12), hl.zAt(.12)]];
  const gunAt = [0, hl.ys(.7), hl.zAt(.7)];
  return { root, mounts, gunAt, mountR: .62, deckY: hl.ys, sternZ: -L / 2, bowZ: L / 2, jets: [[-.6, hl.yc(0) + .1, -L / 2 - .6], [.6, hl.yc(0) + .1, -L / 2 - .6]], draft: .75, H0 };
}

/* ---------- hull 2: the fast attack craft ---------- */
function nvSlopeBlock(w, h, d, slope, mat, root, x, y, z, front = .4) {
  /* a stealthy deckhouse: sides lean in, the front is raked */
  const bw = w / 2, tw = w / 2 - h * slope, sh = new THREE.Shape(); sh.moveTo(-bw, 0); sh.lineTo(bw, 0); sh.lineTo(tw, h); sh.lineTo(-tw, h); sh.lineTo(-bw, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2);
  const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const yy = p.getY(i), zz = p.getZ(i); if (zz > 0) p.setZ(i, zz - yy / h * front * h); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); root.add(m); return m;
}
function nvMakeFAC() {
  const H0 = NV_HULLS[1], L = H0.L, B = H0.B, root = new THREE.Group();
  const hl = sh2Hull({ NZ: 120, NS: 28, L, B, fb: 2.1, D: 1.5, sheerF: 1.1, sheerA: 0, rake: 2.6, transom: .94, bilge: .45, flare: .3, fine: 1.3 });
  const hullM = nvHullMat({ L, H: hl.H, D: 1.5, W: 4096, Hh: MOBILE ? 1024 : 1536, top: '#7d858b', boot: '#1c1e20', anti: '#4a2a26', rust: .35, plate: 2.4, ports: [{ y: 1.25, u0: .42, u1: .7, step: .028, r: .13 }], hawse: { u: .9, y: 2.3, r: .28 } });
  root.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, nvStd({ map: nvGreyTex('#7a8288', .3), roughness: .5, side: THREE.DoubleSide })), new THREE.Mesh(hl.dg, nvDeckMat('#4d5257')));
  nvAnchor(root, root.children[0], hl.zAt(.9), 2.3, .9, matC(0x2b2e31, { roughness: .5, metalness: .6 }));
  const grey = nvStd({ map: nvGreyTex('#878e93', .3), roughness: .5 }), dark = matC(0x1c1e20, { roughness: .6 }), steel = matC(0x9aa0a6, { roughness: .3, metalness: .8 }), glass = matC(0x0f1a24, { roughness: .05, metalness: .8 });
  { const bw = grey.clone(); bw.userData.bulwark = 1; sh2Bulwark(hl, .62, 1, .7, bw, root, nvRailM(steel)); } // its own material, so the guns know they fire over it
  for (const s of [-1, 1]) sh2Rail(Array.from({ length: 6 }, (_, i) => { const t = .02 + i * .115; return [s * hl.halfB(t) * .97, hl.deckY(t), hl.zAt(t)]; }), .9, nvRailM(steel), root, 1.1);
  const num = nvPennant('P 247'); for (const s of [-1, 1]) { const t = .8, p = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .8), num); p.position.set(s * (hl.halfB(t) * 1.05 + .05), hl.deckY(t) - .9, hl.zAt(t)); p.rotation.y = s * Math.PI / 2 - s * .28; root.add(p); }
  // superstructure: a long stealthy deckhouse, a raked bridge on top, a pyramid mast
  const sz = hl.zAt(.5), sy = hl.deckY(.5), sw = B * .78, sd = L * .34;
  nvSlopeBlock(sw, 2.3, sd, .12, grey, root, 0, sy, sz, .5);
  nvSlopeBlock(sw * .82, 1.9, sd * .45, .16, grey, root, 0, sy + 2.3, sz + sd * .12, .7);
  nvWindowBand(root, 0, sy + 3.3, sz + sd * .12 + sd * .225 - .55, sw * .62, .7, 0, -.6, glass, dark, 6, { wipe: 1, visor: 1 });
  for (const s of [-1, 1]) nvWindowBand(root, s * sw * .33, sy + 3.35, sz + sd * .12, sd * .3, .55, s * Math.PI / 2, -.15, glass, dark, 4);
  const mz = sz - sd * .02, my = sy + 4.2;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(.4, 1.3, 4.6, 4), grey); mast.rotation.y = Math.PI / 4; mast.position.set(0, my + 2.3, mz); root.add(mast);
  mesh(G.box, grey, 0, my + 4.2, mz, 3.6, .14, .6, 0, 0, 0, root); sh2Radar(root, 0, my + 4.9, mz, 2.8); mesh(G.sph, matC(0xf2f2ee), 0, my + 5.8, mz - .3, .9, .9, .9, 0, 0, 0, root);
  for (const s of [-1, 1]) { mesh(G.cyl, steel, s * 1.6, my + 5, mz, .05, 1.8, .05, 0, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: s > 0 ? 0xff3030 : 0x30ff60 }), s * 1.7, my + 4.3, mz, .16, .16, .16, 0, 0, 0, root); }
  // exhaust grilles low on the hull sides aft
  for (const s of [-1, 1]) mesh(G.box, dark, s * (hl.halfB(.18) + .02), hl.deckY(.18) - 1.1, hl.zAt(.18), .05, .6, 1.6, 0, 0, 0, root);
  // a RHIB in a stern davit, liferafts on the house sides
  const rib = PROTO.dinghy.clone(); rib.scale.setScalar(.8); rib.position.set(B * .25, hl.deckY(.2) + .4, hl.zAt(.24)); root.add(rib);
  mesh(G.cyl, steel, 0, hl.deckY(0) + 1.3, hl.zAt(.01), .05, 2.6, .05, 0, 0, 0, root);
  nvDressFAC({ root, hl, L, B, sz, sy, sw, sd, mz, my });
  const mounts = [[-1.6, sy + 2.3, sz - sd * .3], [1.6, sy + 2.3, sz - sd * .3], [-1.5, hl.deckY(.12), hl.zAt(.12)], [1.5, hl.deckY(.12), hl.zAt(.12)]];
  const gunAt = [0, hl.deckY(.74), hl.zAt(.74)];
  return { root, mounts, gunAt, mountR: 1.1, deckY: hl.deckY, sternZ: -L / 2, bowZ: L / 2, jets: [[-1.4, -1, -L / 2 + .5], [1.4, -1, -L / 2 + .5]], draft: 1.5, H0 };
}

/* ---------- hull 3: the destroyer ---------- */
function nvMakeDD() {
  const H0 = NV_HULLS[2], L = H0.L, B = H0.B, root = new THREE.Group();
  const hl = sh2Hull({ NZ: 160, NS: 32, L, B, fb: 3.2, D: 2.6, sheerF: 2.4, sheerA: 0, rake: 4.5, transom: .9, bilge: .4, flare: .36, fine: 1.35 });
  const hullM = nvHullMat({ L, H: hl.H, D: 2.6, W: MOBILE ? 4096 : 8192, Hh: MOBILE ? 1024 : 1536, top: '#7e868c', boot: '#1c1e20', anti: '#4a2622', rust: .5, plate: 3.2, stripe: [{ y0: 2.9, y1: 2.98, col: 'rgba(0,0,0,.25)' }], ports: [{ y: 1.6, u0: .3, u1: .46, step: .016, r: .16 }, { y: 1.6, u0: .6, u1: .78, step: .016, r: .16 }], hawse: { u: .93, y: 4.2, r: .5 } });
  root.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, nvStd({ map: nvGreyTex('#7b838a', .4), roughness: .5, side: THREE.DoubleSide })), new THREE.Mesh(hl.dg, nvDeckMat('#4a4f54')));
  nvAnchor(root, root.children[0], hl.zAt(.93), 4.2, 1.5, matC(0x2b2e31, { roughness: .5, metalness: .6 }));
  const grey = nvStd({ map: nvGreyTex('#878e93', .35), roughness: .5 }), lgrey = nvStd({ map: nvGreyTex('#959ca1', .2), roughness: .5 }), dark = matC(0x1c1e20, { roughness: .6 }), steel = matC(0x9aa0a6, { roughness: .3, metalness: .8 }), glass = matC(0x0f1a24, { roughness: .05, metalness: .8 }), white = matC(0xeeeeea, { roughness: .4 });
  { const bw = grey.clone(); bw.userData.bulwark = 1; sh2Bulwark(hl, .7, 1, 1, bw, root, nvRailM(steel)); }
  for (const s of [-1, 1]) sh2Rail(Array.from({ length: 9 }, (_, i) => { const t = .02 + i * .085; return [s * hl.halfB(t) * .975, hl.deckY(t), hl.zAt(t)]; }), 1, nvRailM(steel), root, 1.3);
  const num = nvPennant('D 91'); for (const s of [-1, 1]) { const t = .82, p = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.4), num); p.position.set(s * (hl.halfB(t) * 1.06 + .06), hl.deckY(t) - 1.5, hl.zAt(t)); p.rotation.y = s * Math.PI / 2 - s * .26; root.add(p); }
  // forecastle gear: breakwater, capstans, anchor
  mesh(G.box, grey, 0, hl.deckY(.8) + .5, hl.zAt(.8), B * .7, 1, .15, -.3, 0, 0, root);
  for (const s of [-1, 1]) { mesh(G.box, dark, s * (hl.halfB(.92) + .02), hl.deckY(.92) - 1.4, hl.zAt(.92), .12, .9, 1, 0, s * .4, 0, root); }
  // the main superstructure: a tall faceted block, the bridge with its window band, bridge wings
  const fz = hl.zAt(.6), fy = hl.deckY(.6), fw = B * .82, fd = 11;
  nvSlopeBlock(fw, 3, fd, .1, grey, root, 0, fy, fz, .35);
  nvSlopeBlock(fw * .9, 2.6, fd * .7, .12, grey, root, 0, fy + 3, fz + 1, .55);
  nvWindowBand(root, 0, fy + 4.3, fz + 1 + fd * .35 - .7, fw * .66, .9, 0, -.5, glass, dark, 8, { wipe: 1, visor: 1 });
  for (const s of [-1, 1]) { mesh(G.box, grey, s * fw * .55, fy + 5.25, fz + 2.8, 2.2, .2, 2, 0, 0, 0, root); sh2Rail([[s * fw * .45, fy + 5.35, fz + 3.8], [s * fw * .66, fy + 5.35, fz + 3.8], [s * fw * .66, fy + 5.35, fz + 1.8]], .9, nvRailM(steel), root, .7); }
  // the big pyramid mast with its spherical radar dome on top: the destroyer's signature
  const mz = fz - 1.5, my = fy + 5.6;
  const pm = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 3.2, 9, 4, 1), lgrey); pm.rotation.y = Math.PI / 4; pm.position.set(0, my + 4.5, mz); root.add(pm);
  for (let k = 1; k < 4; k++) mesh(G.box, dark, 0, my + k * 2.2, mz + (3.2 - k * .5) * .7 + .02, 1.6 - k * .2, .6, .05, -.2, 0, 0, root); // flat-faced panels on the mast front
  mesh(G.cyl, lgrey, 0, my + 9.3, mz, 1.8, .6, 1.8, 0, 0, 0, root);
  const dome = mesh(new THREE.SphereGeometry(1, 24, 16), white, 0, my + 10.9, mz, 2.4, 2.4, 2.4, 0, 0, 0, root);
  mesh(G.cyl, steel, 0, my + 12.6, mz, .08, 1.6, .08, 0, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, my + 13.4, mz, .16, .16, .16, 0, 0, 0, root);
  for (const s of [-1, 1]) mesh(G.sph, new THREE.MeshBasicMaterial({ color: s > 0 ? 0xff3030 : 0x30ff60 }), s * 1.7, my + 9.4, mz, .2, .2, .2, 0, 0, 0, root);
  // midships: two raked funnels with grilles, boat bays with RHIBs either side
  for (const [t, w] of [[.47, 2.8], [.36, 2.6]]) sh2Funnel(w, 4, 5.4, grey, lgrey, matC(0x3a3e42, { roughness: .7 }), root, 0, hl.deckY(t) + .6, hl.zAt(t), .18);
  mesh(G.box, grey, 0, hl.deckY(.42) + 1.4, hl.zAt(.42), fw * .9, 2.8, 12, 0, 0, 0, root);
  for (const s of [-1, 1]) { const rib = PROTO.dinghy.clone(); rib.scale.setScalar(.85); rib.position.set(s * (fw * .45 + 1), hl.deckY(.42) + 1.6, hl.zAt(.42)); root.add(rib); mesh(G.box, dark, s * fw * .45, hl.deckY(.42) + 1.4, hl.zAt(.42), .06, 2.4, 9, 0, 0, 0, root); }
  // the aft mast: a lattice-free tower with the long-range radar turning on top
  const az = hl.zAt(.3), ay = hl.deckY(.3);
  const am = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.6, 7, 4), lgrey); am.rotation.y = Math.PI / 4; am.position.set(0, ay + 6.3, az); root.add(am);
  const r2 = sh2Radar(root, 0, ay + 10.2, az, 5.5);
  // the hangar and the flight deck at the stern
  const hz = hl.zAt(.21), hy = hl.deckY(.21);
  nvSlopeBlock(fw, 4.4, 9, .06, grey, root, 0, hy, hz, .0);
  for (const k of [-1, 1]) mesh(G.box, dark, k * (fw * .3 + .08), hy + 2, hz - 4.56, .16, 3.9, .14, 0, 0, 0, root); mesh(G.box, dark, 0, hy + 3.98, hz - 4.56, fw * .6 + .32, .18, .2, 0, 0, 0, root); // the roller door's guides and hood (the door itself is painted on in nvDressDD)
  const fd2 = new THREE.Mesh(new THREE.PlaneGeometry(B * .86, L * .15), new THREE.MeshStandardMaterial({ map: nvFlightTex(), roughness: .9, polygonOffset: true, polygonOffsetFactor: -2 })); fd2.rotation.x = -Math.PI / 2; fd2.position.set(0, hl.deckY(.08) + .03, hl.zAt(.085)); root.add(fd2);
  mesh(G.cyl, steel, 0, hl.deckY(0) + 1.8, hl.zAt(.005), .06, 3.6, .06, 0, 0, 0, root);
  nvDressDD({ root, hl, L, B, fz, fy, fw, fd, mz, my, az, ay, hz, hy });
  // eight blank mounts: two ahead of the bridge, two on the house roof, two amidships, two on the hangar roof
  const mounts = [[-1.8, hl.deckY(.7), hl.zAt(.7)], [1.8, hl.deckY(.7), hl.zAt(.7)], [-fw * .32, fy + 3, fz - 3.8], [fw * .32, fy + 3, fz - 3.8],
    [-fw * .3, hl.deckY(.42) + 2.8, hl.zAt(.42) - 3.6], [fw * .3, hl.deckY(.42) + 2.8, hl.zAt(.42) + 3.6], [-fw * .28, hy + 4.4, hz - 2], [fw * .28, hy + 4.4, hz - 2]];
  const gunAt = [0, hl.deckY(.8), hl.zAt(.8)];
  return { root, mounts, gunAt, mountR: 1.4, deckY: hl.deckY, sternZ: -L / 2, bowZ: L / 2, jets: [[-2.2, -2, -L / 2 + 2], [2.2, -2, -L / 2 + 2]], draft: 2.6, H0, radars: [r2] };
}

/* where a side launcher hangs: cast level rays in from outboard at the mount's station along the hull, and take the deck edge (the
   highest point still out at the hull's full width). The launcher is slung from there, its tubes hanging about half way to the water */
function nvSideEdge(ship, p) {
  const side = p[0] < 0 ? -1 : 1, rc = new THREE.Raycaster(), O = new THREE.Vector3(), D = new THREE.Vector3(-side, 0, 0); ship.updateMatrixWorld(true);
  const hits = []; for (let y = .1; y <= p[1] + .6; y += .12) { O.set(side * 60, y, p[2]); rc.set(O, D); const h = rc.intersectObject(ship, true)[0]; if (h) hits.push([y, Math.abs(h.point.x)]); }
  if (!hits.length) return { side, x: p[0], y: p[1], drop: 1 };
  const w = Math.max(...hits.map(h => h[1])); let y = hits[0][0]; for (const h of hits) if (h[1] > w - .25 && h[0] <= p[1] + .1) y = h[0];
  return { side, x: side * (w - .05), y, drop: clamp(y * .5, .5, 2.6) };
}
/* ---------- assemble a ship: static hull merged, guns and moving parts kept ---------- */
function nvBuild(tier, fit) {
  const mk = [nvMakeSkiff, nvMakeFAC, nvMakeDD][tier]();
  const mat = { ring: nvStd({ map: nvGreyTex('#6a7075', .2), roughness: .6, metalness: .2 }), top: new THREE.MeshStandardMaterial({ map: nvMountTex(), roughness: .7 }) };
  const guns = [], slots = [];
  mk.mounts.forEach((m, i) => { const w = fit && fit[i]; if (!w) nvMountPlate(mk.root, m[0], m[1], m[2], mk.mountR, mat); slots.push({ p: m, w }); });
  nvDetail(mk.root);
  const ship = sh2Merge(mk.root);
  const main = nvGun(mk.H0.gun, 1); nvDetail(main); main.position.set(...mk.gunAt); ship.add(main); guns.push({ g: main, main: true, cd: 0 });
  slots.forEach((s, i) => { if (!s.w) return; const sc = { skiff: .55, fac: .75, dd: 1 }[mk.H0.k];
    if (s.w === 'torp') { const e = nvSideEdge(ship, s.p), g = nvGun('torp', sc, e.side, e.drop); nvDetail(g); g.position.set(e.x, e.y, s.p[2]); ship.add(g); guns.push({ g, main: false, cd: 0, slot: i }); return; } // torpedo launchers hang over the side
    const g = nvGun(s.w, sc); nvDetail(g); g.position.set(...s.p); ship.add(g); guns.push({ g, main: false, cd: 0, slot: i }); });
  ship.userData.nv = { tier, guns, mk, H0: mk.H0 };
  ship.traverse(o => { if (o.userData.radar) (ship.userData.nv.radars = ship.userData.nv.radars || []).push(o); });
  return ship;
}
Object.assign(window.REFORT, { nvBuild, nvGun, NV_HULLS });

/* ================= sailing ================= */
function nvState() { const d = { tier: 0, eng: 0, rud: 0, arm: 0, cal: 0, arc: 0, tgt: 'near', fit: [] }; save.navy = Object.assign(d, save.navy || {}); return save.navy; }
const NV_W = { // weapons for the blank mounts, unlocked in the Navy fork of the skill tree
  ac: { name: 'Twin autocannon', u: 'nAcU', cost: 600, dm: 'nAcDmg', rm: 'nAcRate', desc: 'Twin 30 mm barrels. Fast, light, tracer rounds.' },
  gun: { name: 'Naval gun', u: 'nGunU', cost: 1400, dm: 'nGunDmg', bm: 'nGunBlast', desc: 'A stealth-shielded medium gun with a big shell.' },
  torp: { name: 'Torpedo tubes', u: 'nTorpU', cost: 1800, dm: 'nTorpDmg', rm: 'nTorpRel', desc: 'Twin tubes slung over the side. Each torpedo drops into the sea and steers itself under the water to where you aim.' },
  msl: { name: 'Anti-ship missiles', u: 'nMslU', cost: 2600, dm: 'nMslDmg', rm: 'nMslRel', desc: 'Four canisters. Missiles arc up and dive onto your aim point.' },
};
const NV_KEYS = 'W/S telegraph · A/D rudder · Point at a boat or Tab: target · Left click or Space: fire · Hold right button and drag, or Q/E: look round · R: centre view · 1 to 7: supports';
const _nvF = new THREE.Vector3(), _nvV = new THREE.Vector3(), _nvE = new THREE.Euler(0, 0, 0, 'YXZ'), _nvQ = new THREE.Quaternion(), _nvM = new THREE.Matrix4();
function nvSpawn() {
  jfClear(); const st = nvState();
  const s = nvBuild(st.tier, st.fit), H = s.userData.nv.H0; scene.add(s);
  const hs = typeof harbStart === 'function' && harbStart(H.L), x = hs ? hs.x : -10, z = hs ? hs.z : 70 + H.L * .6, yaw = 0; s.position.set(x, 0, z); // V3: she puts out from the harbour // bow out to sea, to meet the boats
  Object.assign(JF, { on: true, kind: 'ship', m: s, H, st, ph: 'sail', t: 0, spd: 0, tel: 0, hy: yaw, hyr: 0, vx: 0, vz: 0, rud: 0, mode: 'pilot', rounds: [], cd: 0,
    hv: 0, pw: 0, rw: 0, trim: 0, roll: 0, rise: 0, dsp: 0, lastSp: 0, look: 0, hp: H.hp * (1 + .2 * st.arm), hpMax: H.hp * (1 + .2 * st.arm),
    camP: s.position.clone().add(new THREE.Vector3(0, H.L * .4 + 6, -(H.L * 1.3 + 14))), camL: s.position.clone(), fov: camera.fov, q: new THREE.Quaternion(), vel: new THREE.Vector3(), hard: null });
  nvWakeInit(); nvAimRing(true); NV_ARC = nvArcDeg() * Math.PI / 180; nvClearArcs(s);
  if (!NV.fog0) NV.fog0 = [scene.fog.near, scene.fog.far]; scene.fog.near = 260; scene.fog.far = 1000; // a long view out to sea, so boats come over a clear horizon
  document.body.classList.add('jfOn', 'nvOn'); jfHud(false); nvHud(true); nvMsg(H.name, 4);
  try { AU.noise(2, 'lowpass', 160, .2, 1); } catch (e) { }
}
/* dev: swap the ship you are sailing for one built from the current Harbour master settings, in place, keeping position, heading and damage */
function nvRebuild() {
  if (!JF.on || JF.kind !== 'ship' || !JF.m) return; const old = JF.m, st = nvState(), s = nvBuild(st.tier, st.fit), H = s.userData.nv.H0;
  s.position.copy(old.position); s.quaternion.copy(old.quaternion); s.rotation.copy(old.rotation); scene.remove(old); scene.add(s);
  const f = JF.hpMax ? JF.hp / JF.hpMax : 1; Object.assign(JF, { m: s, H, st, hpMax: H.hp * (1 + .2 * st.arm) }); JF.hp = JF.hpMax * f;
  NV_ARC = nvArcDeg() * Math.PI / 180; nvClearArcs(s);
}
function nvStop() { if (NV.fog0) { scene.fog.near = NV.fog0[0]; scene.fog.far = NV.fog0[1]; scene.fog.color.copy(FOG); NV.fog0 = null; } if (NV.storm) NV.storm.visible = false; if (NV.cone) NV.cone.visible = false; if (NV.rings) NV.rings.visible = false; if (NV.sun0) { sun.intensity = NV.sun0[0]; hemi.intensity = NV.sun0[1]; NV.sun0 = null; } document.body.classList.remove('nvOn', 'nvShoot'); nvHud(false); nvAimRing(false); if (typeof JF_ARROW !== 'undefined' && JF_ARROW) JF_ARROW.visible = false; if (NV.wake) { scene.remove(NV.wake.mesh); NV.wake = null; } }
function nvMsg(s, d) { JF.nvMsg = s; JF.nvMsgT = d; }
function nvMode() { } // shooting mode was removed: you always steer, and Space fires at whatever is in the bow arc
/* the mouse crosshair: wherever the pointer is (or the middle of the screen while the mouse is captured for looking round),
   a ray from the camera; a boat or dolphin inside the attack cone close to that ray becomes the target, over the automatic choice */
const _nvMRc = new THREE.Raycaster(), _nvMNdc = new THREE.Vector2(), _nvMHit = new THREE.Vector3();
addEventListener('mousemove', e => { if (JF.on && JF.kind === 'ship' && document.pointerLockElement !== cv) { JF.msx = e.clientX; JF.msy = e.clientY; } });
function nvMouseTarget(c) {
  const xh = document.getElementById('nvXh'); if (xh) xh.classList.remove('on');
  if (GAME.touch || !c || !c.length) return null; const lk = document.pointerLockElement === cv;
  const x = lk ? innerWidth / 2 : JF.msx, y = lk ? innerHeight / 2 : JF.msy; if (x === undefined) return null;
  const r = cv.getBoundingClientRect(); _nvMNdc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); _nvMRc.setFromCamera(_nvMNdc, camera);
  let best = null, bd = 1e9;
  for (const [, b] of c) { /* distance from the boat to the pointer's ray, so a boat or a leaping dolphin is picked where you see it */
    const p = _nvMHit.set(b.x, (b.y || 0) + 1, b.z), d = _nvMRc.ray.distanceToPoint(p), lim = Math.max(6, (b.r || 2) * 1.6) * Math.max(1, camera.position.distanceTo(p) / 120);
    if (d < lim && d / lim < bd) { bd = d / lim; best = b; } }
  if (xh) xh.classList.toggle('on', !!best); return best;
}
/* where a point on the screen meets the sea, at any distance: the supports (airstrike and the rest) are called in there */
function nvSeaAt(cx, cy) { const r = cv.getBoundingClientRect(); _nvMNdc.set((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); _nvMRc.setFromCamera(_nvMNdc, camera);
  const ry = _nvMRc.ray; if (ry.direction.y > -.01) return null; const k = -ry.origin.y / ry.direction.y; return { x: ry.origin.x + ry.direction.x * k, z: ry.origin.z + ry.direction.z * k }; }
/* keep the crosshair on the pointer every frame */
function nvXhTick() { JF.aimPt = null; JF.seaPt = !GAME.touch && JF.on && JF.kind === 'ship' && JF.msx !== undefined ? nvSeaAt(document.pointerLockElement === cv ? innerWidth / 2 : JF.msx, document.pointerLockElement === cv ? innerHeight / 2 : JF.msy) : null;
  if (!GAME.touch && JF.on && JF.kind === 'ship' && JF.m) { const lk = document.pointerLockElement === cv, x = lk ? innerWidth / 2 : JF.msx, y = lk ? innerHeight / 2 : JF.msy;
    if (x !== undefined) { const r = cv.getBoundingClientRect(); _nvMNdc.set((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1); _nvMRc.setFromCamera(_nvMNdc, camera);
      const ry = _nvMRc.ray; if (ry.direction.y < -.01) { const k = -ry.origin.y / ry.direction.y, px = ry.origin.x + ry.direction.x * k, pz = ry.origin.z + ry.direction.z * k, P = JF.m.position;
        let a = Math.atan2(px - P.x, pz - P.z) - JF.hy; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) <= NV_ARC && Math.hypot(px - P.x, pz - P.z) <= nvRange()) JF.aimPt = { x: px, z: pz }; } } }
  const xh = document.getElementById('nvXh'); if (!xh) return; xh.classList.toggle('hide', !(JF.on && JF.kind === 'ship') || !!GAME.touch); const lk = document.pointerLockElement === cv; const x = lk ? innerWidth / 2 : JF.msx, y = lk ? innerHeight / 2 : JF.msy; xh.style.display = x === undefined ? 'none' : ''; if (x !== undefined) { xh.style.left = x + 'px'; xh.style.top = y + 'px'; } }
/* Tab: move to the next boat in the bow arc */
/* mouse look: click the sea to capture the mouse (or drag with the button held) and swing the camera right round the ship and up or down;
   Q / E and a pad's right stick do the same; R or the middle button puts it back behind the ship; Esc frees the mouse and pauses */
const nvLooking = () => JF.on && JF.kind === 'ship' && GAME.state === 'wave' && !GAME.touch && !JF.camOv;
addEventListener('mousemove', e => {
  if (!nvLooking() || (document.pointerLockElement !== cv && !(e.buttons & 2))) return; // the right button held and dragged swings the view (the left one fires)
  const s = .0026 * ((typeof SET !== 'undefined' && SET.sens) || 1);
  JF.cy = (JF.cy || 0) - e.movementX * s; JF.cp = clamp((JF.cp || 0) + e.movementY * s * .8 * (typeof SET !== 'undefined' && SET.invY ? -1 : 1), -.45, .9);
});
addEventListener('mousedown', e => { if (!nvLooking() || e.target !== cv) return; if (e.button === 1) { JF.cy = 0; JF.cp = 0; e.preventDefault(); return; } if (e.button === 2) { e.preventDefault(); return; } /* right button: held and dragged it pans the view (see mousemove) */ /* the mouse is never captured: the crosshair follows the pointer anywhere on screen, and holding the left button and dragging swings the view */ });
addEventListener('contextmenu', e => { if (JF.on && JF.kind === 'ship') e.preventDefault(); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && JF.on && JF.kind === 'ship' && GAME.state === 'wave' && typeof togglePause === 'function') togglePause(); });
addEventListener('keydown', e => { if (JF.on && JF.kind === 'ship' && e.code === 'KeyR' && !e.repeat && !(e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) { JF.cy = 0; JF.cp = 0; } });
addEventListener('keydown', e => { if (JF.on && JF.kind === 'ship' && e.code === 'Tab') { e.preventDefault(); if (!e.repeat) JF.tgNext = true; } });
function nvInput() {
  const K = c => JF_KEYS.has(c) ? 1 : 0;
  let r = K('KeyD') - K('KeyA') + K('ArrowRight') - K('ArrowLeft'), th = K('KeyW') + K('ArrowUp') - K('KeyS') - K('ArrowDown'), lk = K('KeyE') - K('KeyQ');
  if (GAME.touch && typeof JOY !== 'undefined' && JOY.on) { r = JOY.dx; th = -JOY.dy; }
  if (PADI.on) { r += PADI.lx; th += PADI.a - PADI.b; lk += PADI.rx || 0; }
  return { r: clamp(r, -1, 1), th: clamp(th, -1, 1), lk: clamp(lk, -1, 1) };
}
/* damage to your own ship (ramming, running onto the cliffs). At nothing left she founders, and a fresh one puts out from the harbour */
function nvHurt(d, why) {
  if (JF.nvDown > 0 || d <= 0) return; JF.hp -= d; JF.hurtT = .35; CAM.shake = Math.max(CAM.shake, Math.min(.6, .1 + d / 200));
  if (JF.hp <= 0) { JF.hp = 0; JF.nvDown = 4; const P = JF.m.position; explodeFX(P.x, P.y + 1.5, P.z, 2.4, false); try { AU.boom(1.6); } catch (e) { } nvMsg('Your ship is lost · a new one is putting out from the harbour', 3.6); }
  else if (why && (!JF.hurtMsgT || GAME.time > JF.hurtMsgT)) { JF.hurtMsgT = GAME.time + 2.5; nvMsg(why, 1.4); }
}
function nvTick(dt, t) {
  const s = JF.m, P = s.position, H = JF.H, st = JF.st, I = nvInput(), pl = !!H.planing;
  if (JF.nvDown > 0) { // foundering: she settles by the stern and slips under, then a fresh ship takes her place
    JF.nvDown -= dt; JF.spd *= 1 - dt; P.x += JF.vx * dt * .3; P.z += JF.vz * dt * .3; P.y -= dt * (H.L * .05 + .4); _nvE.set(-(4 - JF.nvDown) * .08, JF.hy, (4 - JF.nvDown) * .05); s.quaternion.setFromEuler(_nvE);
    if (Math.random() < .6) FX.add(P.x + rr(-2, 2), .5, P.z + rr(-2, 2), rr(-1, 1), rr(2, 5), rr(-1, 1), rr(1, 2), 1, 3, .25, .25, .25, .6, .3, 0);
    if (JF.nvDown <= 0) { const hs = typeof harbStart === 'function' && harbStart(H.L); P.set(hs ? hs.x : -10, 0, hs ? hs.z : 70 + H.L * .6); Object.assign(JF, { hy: 0, hyr: 0, spd: 0, tel: 0, vx: 0, vz: 0, rud: 0, hp: JF.hpMax, autoT: false }); JF.camP.set(P.x, P.y + H.L * .4 + 6, P.z - (H.L * 1.3 + 14)); }
    nvStormTick(dt, t, P); nvRounds(dt, t); nvCamera(dt, t); return; }
  const top = H.top * (1 + .08 * st.eng), acc = H.acc * (1 + .06 * st.eng), turn = H.turn * (1 + .12 * st.rud);
  /* engine telegraph: W / S step it through astern, stop and ahead, and it stays where you leave it */
  /* the throttle is held, not set: let go of W or S and it eases back to stop, so the ship slowly coasts to a halt */
  if (I.th) JF.tel = clamp(JF.tel + I.th * dt * (pl ? .8 : .5), -.3, 1); else JF.tel -= Math.sign(JF.tel) * Math.min(Math.abs(JF.tel), dt * .35);
  const want = JF.tel * top, d = want - JF.spd; JF.spd += clamp(d, -acc * 1.4 * dt, acc * dt) * (Math.abs(d) < 1 ? Math.abs(d) : 1);
  JF.dsp += ((JF.spd - JF.lastSp) / Math.max(dt, 1e-3) - JF.dsp) * Math.min(1, dt * 3); JF.lastSp = JF.spd;
  /* rudder: needs water flowing past it, so a stopped hull barely turns; heavier hulls answer slowly */
  const k = pl ? 3 : H.k === 'fac' ? 1.4 : .7;
  JF.rud += ((JF.autoT ? 0 : I.r) - JF.rud) * Math.min(1, dt * (pl ? 5 : 2));
  const bite = clamp(Math.abs(JF.spd) / (top * .3), .12, 1) * Math.sign(JF.spd || 1);
  JF.hyr += (-JF.rud * turn * bite - JF.hyr) * Math.min(1, dt * k); JF.hy += JF.hyr * dt;
  /* the hull carves: velocity swings round towards the heading, so fast turns skid a little (more on the planing skiff) */
  const fx = Math.sin(JF.hy), fz = Math.cos(JF.hy), grip = pl ? 2.2 : 1.6;
  JF.vx += (fx * JF.spd - JF.vx) * Math.min(1, dt * grip); JF.vz += (fz * JF.spd - JF.vz) * Math.min(1, dt * grip);
  P.x += JF.vx * dt; P.z += JF.vz * dt;
  /* keep off the cliffs and inside the play area */
  /* the cliffs: test the bow, the stern and the four quarters against the shoreline. Touching it stops the ship dead, bounces her back
     off the rocks and damages her in proportion to her speed */
  { const hx = Math.sin(JF.hy), hz = Math.cos(JF.hy), sx = Math.cos(JF.hy), sz = -Math.sin(JF.hy), Lh = H.L * .5, Bh = H.B * .5; let pen = 0;
    for (const [a, b] of [[1, 0], [-1, 0], [.6, 1], [.6, -1], [-.6, 1], [-.6, -1]]) { const x = P.x + hx * Lh * a + sx * Bh * b, z = P.z + hz * Lh * a + sz * Bh * b, e = edgeZ(x) + 3; if (z < e) pen = Math.max(pen, e - z); }
    if (pen > 0) { const v = Math.hypot(JF.vx, JF.vz); P.z += pen; if (JF.vz < 0 || JF.spd > 0) { if (v > 2 && (!JF.rockT || t > JF.rockT)) { JF.rockT = t + .6; nvHurt(v * v * .35 + v * 3, 'Aground on the rocks · hull damaged'); for (let k = 0; k < 16; k++) FX.add(P.x + hx * Lh, 1, P.z + hz * Lh, rr(-3, 3), rr(2, 7), rr(0, 3), rr(.6, 1.2), .8, 2.4, .9, .92, .95, .8, .5, 10); try { AU.boom(.5); } catch (e) { } }
      JF.vz = Math.abs(JF.vz) * .35; JF.vx *= .5; JF.spd = -Math.abs(JF.spd) * .25; JF.tel = Math.min(JF.tel, 0); } } }
  /* the harbour: quays, piers, pontoons and moored boats are solid. A knock at speed dents the hull and kills her way */
  if (typeof harbCollide === 'function') { const h = harbCollide(P, JF.hy, H.L, H.B); if (h) { const vn = JF.vx * h.nx + JF.vz * h.nz; if (vn < 0) { JF.vx -= vn * h.nx * 1.3; JF.vz -= vn * h.nz * 1.3; }
      const v = Math.abs(vn); if (v > 2.5 && (!JF.dockT || t > JF.dockT)) { JF.dockT = t + .6; nvHurt(v * v * .3 + v * 2, h.kind === 'boat' ? 'Collided with a moored boat · hull damaged' : 'Struck the harbour wall · hull damaged'); try { AU.boom(.35); } catch (e) { } }
      const fwd = Math.sin(JF.hy) * h.nx + Math.cos(JF.hy) * h.nz; if (fwd < -.5 && JF.spd > 0) JF.spd *= Math.max(0, 1 - dt * 6); else if (fwd > .5 && JF.spd < 0) JF.spd *= Math.max(0, 1 - dt * 6); } }
  /* the edge of the sea: from 90 m out the helm is taken and the boat swings back towards the coast, then hands back once it points home */
  const XL = NV_XL, ZL = NV_ZL, M = 120, out = Math.max(Math.abs(P.x) - (XL - M), P.z - (ZL - M));
  if (out > 0 || JF.autoT) {
    const back = Math.atan2(-P.x * .8, 260 - P.z); let a = back - JF.hy; a = Math.atan2(Math.sin(a), Math.cos(a));
    if (out > 0) JF.autoT = true; if (out <= 0 && Math.abs(a) < .35) JF.autoT = false;
    if (JF.autoT) { const rate = Math.max(turn * 1.3, .35) * (1 + Math.max(0, out) / M); JF.hy += clamp(a, -rate * dt, rate * dt); JF.hyr = 0; JF.rud = 0; if (JF.tel < .3) JF.tel = .3; nvMsg('Storm ahead · turning back', .4); }
  }
  P.x = clamp(P.x, -XL, XL); P.z = Math.min(P.z, ZL);
  nvStormTick(dt, t, P);
  /* sea-keeping: sample the waves at bow, stern and both sides; a long hull averages them out and moves slowly */
  const hl = H.L * .42, hb = H.B * .5, rx = Math.cos(JF.hy), rz = -Math.sin(JF.hy);
  const wb = waveH(P.x + fx * hl, P.z + fz * hl, t), ws = waveH(P.x - fx * hl, P.z - fz * hl, t), wp = waveH(P.x - rx * hb, P.z - rz * hb, t), wsb = waveH(P.x + rx * hb, P.z + rz * hb, t);
  const lag = Math.min(1, dt * (pl ? 6 : 14 / Math.sqrt(H.L)));
  JF.hv += ((wb + ws + wp + wsb) / 4 - JF.hv) * lag;
  JF.pw += (Math.atan2(wb - ws, hl * 2) - JF.pw) * lag; JF.rw += (Math.atan2(wsb - wp, hb * 2) * (pl ? 1 : .6) - JF.rw) * lag;
  /* speed trim: a planing hull climbs its bow wave (bow up near hump speed), then gets on the plane and levels, riding higher;
     a displacement hull squats a little by the stern and lifts its bow at speed. Acceleration adds a little squat. */
  const f = Math.abs(JF.spd) / top;
  const trimW = pl ? (f < .38 ? .13 * f / .38 : .13 - (f - .38) / .62 * .08) : .012 * f + .006 * f * f, rise = pl ? .35 * smooth01((f - .3) / .4) : -.15 * f;
  JF.trim += (trimW + clamp(JF.dsp, -3, 3) * (pl ? .012 : .004) - JF.trim) * Math.min(1, dt * (pl ? 2.5 : 1.2));
  JF.rise += (rise - JF.rise) * Math.min(1, dt * 2);
  /* heel: a planing boat banks into the turn; a displacement ship heels outwards, then settles */
  const heelW = (pl ? -1 : .35) * JF.hyr * Math.abs(JF.spd) * (pl ? .045 : .02);
  JF.roll += (clamp(heelW, -.35, .35) - JF.roll) * Math.min(1, dt * (pl ? 3 : 1));
  /* the skiff slams through wave crests at speed: a small hop and a burst of spray */
  if (pl && f > .55 && wb - JF.hv > .25 && (!JF.slamT || t > JF.slamT)) { JF.slamT = t + .6; JF.trim += .05; nvSpray(s, H, 1.4); }
  P.y = JF.hv + JF.rise;
  _nvE.set(-(JF.pw + JF.trim), JF.hy, JF.rw + JF.roll); s.quaternion.setFromEuler(_nvE);
  JF.q.copy(s.quaternion); JF.vel.set(JF.vx, 0, JF.vz);
  /* radars turn */
  for (const r of s.userData.nv.radars || []) r.rotation.y += dt * 2.4;
  /* ram: running into a boat at speed hurts it */
  for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat')) continue; const dx = b.x - P.x, dz = b.z - P.z, along = dx * fx + dz * fz, side = Math.abs(dx * rx + dz * rz);
    if (Math.abs(along) < H.L * .5 && side < hb + b.r * .6) { const sp = Math.abs(JF.spd); nvHurt((b.r * 5 + sp * 2 + (b.T && b.T.boss ? 60 : 0)) * dt * 6, 'Ramming · hull damaged'); const k = Math.sign(dx * rx + dz * rz || 1); b.x += k * rx * dt * 4; b.z += k * rz * dt * 4; } // she takes damage from every boat she hits, bosses most
    if (Math.abs(along) < H.L * .5 && side < hb + b.r * .6 && Math.abs(JF.spd) > 2) { JF.byAir = true; b.damage(Math.abs(JF.spd) * (pl ? 6 : 25) * dt * 10, 'main'); JF.byAir = false; b.x += Math.sign(dx * rx + dz * rz || 1) * rx * dt * 6; b.z += Math.sign(dx * rx + dz * rz || 1) * rz * dt * 6; } }
  nvWakeTick(dt, t, s, H, f);
  nvCamera(dt, t); camera.updateMatrixWorld(); /* the view is set first and its matrix brought up to date, so everything that works from the pointer (picking a boat, the crosshair on the sea, calling a support) uses the view you actually see */
  nvGuns(dt, t);
  if (typeof jfGuide === 'function') jfGuide(document.body); // the blue arrow towards the boats, as in the aircraft
  nvHudTick();
}
/* ---------- the storm line: a wall of squalls round the edge of the sea. You can't sail into it, and the boats come out of it ---------- */
const NV_XL = 700, NV_ZL = 900, NV_SX = 900, NV_SZ = 1110; // sailing limits, and where the storm wall stands
function nvStormTex() {
  return tex(512, 512, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = 'rgba(74,82,92,.42)'; c.fillRect(0, 0, w, h); // the fade from clear sky to thick rain is in the wall's vertex alpha, so it doesn't scroll with the rain
    for (let i = 0; i < 26; i++) { const x = Math.random() * w, wd = 30 + Math.random() * 90, q = c.createLinearGradient(x - wd, 0, x + wd, 0); q.addColorStop(0, 'rgba(40,46,54,0)'); q.addColorStop(.5, `rgba(40,46,54,${.1 + Math.random() * .2})`); q.addColorStop(1, 'rgba(40,46,54,0)'); c.fillStyle = q; for (const ox of [-w, 0, w]) c.fillRect(x - wd + ox, 0, wd * 2, h); } // heavier shafts of rain, full height so no edge scrolls down
    for (let i = 0; i < 900; i++) { const x = Math.random() * w, y = Math.random() * h, l = 20 + Math.random() * 60; c.strokeStyle = `rgba(190,200,210,${.05 + Math.random() * .12})`; c.lineWidth = 1; c.beginPath(); for (const ox of [-w, 0, w]) for (const oy of [-h, 0]) { c.moveTo(x + ox, y + oy); c.lineTo(x + ox - l * .12, y + oy + l); } c.stroke(); } // rain, wrapped top-to-bottom and side-to-side so the tile has no seam
  }, 1, 1, true);
}
function nvStormBuild() {
  const T = nvStormTex(); T.wrapS = T.wrapT = THREE.RepeatWrapping;
  const mat = new THREE.MeshBasicMaterial({ map: T, vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, color: 0xffffff });
  const G2 = new THREE.Group(), Hh = 170;
  /* rain: many overlapping sheets rather than one wall. Each is a different length, height and depth, its rain fades in at both ends and
     towards the top, so the edges melt into each other (and into the corners) instead of showing straight cut lines */
  const sheet = (len, h, x, z, ry) => { const g = new THREE.PlaneGeometry(len, h, 12, 10); const uv = g.attributes.uv, cl = new Float32Array(uv.count * 4);
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i), lo = 1 - v, ends = Math.min(1, Math.min(u, 1 - u) / .28); uv.setX(i, u * len / 260 + x * .003); uv.setY(i, v * h / Hh);
      cl[i * 4] = cl[i * 4 + 1] = cl[i * 4 + 2] = .9; cl[i * 4 + 3] = Math.pow(lo, 1.4) * .55 * Math.min(1, .55 + v * 6) * ends * ends * (3 - 2 * ends); }
    g.setAttribute('color', new THREE.BufferAttribute(cl, 4)); const m = new THREE.Mesh(g, mat); m.position.set(x, h / 2 - 6, z); m.rotation.y = ry; m.frustumCulled = false; G2.add(m); };
  const R2 = (a, b) => a + Math.random() * (b - a);
  for (let k = 0; k < 3; k++) { // three staggered rows of sheets along each edge
    const dz = k * 45 - 30;
    for (let x = -NV_SX - 150; x < NV_SX + 150;) { const len = R2(260, 460); sheet(len, R2(120, 190), x + len / 2, NV_SZ + dz + R2(-20, 20), 0); x += len * R2(.45, .7); }
    for (const sd of [-1, 1]) for (let z = sd > 0 ? edgeZ(NV_SX) - 60 : 60; z < NV_SZ + 120;) { const len = R2(260, 460); sheet(len, R2(120, 190), sd * (NV_SX + dz + R2(-20, 20)), z + len / 2, Math.PI / 2); z += len * R2(.45, .7); }
  }
  /* storm clouds: three decks of heavy cumulus over the squall line - a low dark ragged base, a middle layer and towering grey tops -
     each a field of soft sprites at its own height and depth, so they overlap and part with parallax as you move */
  const cloudTex = NV.stormCloud || (NV.stormCloud = tex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const x = w * (.2 + Math.random() * .6), y = h * (.35 + Math.random() * .35), r = w * (.12 + Math.random() * .2); const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(.6, 'rgba(255,255,255,.25)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } const g = c.createLinearGradient(0, h * .45, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.35)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 0, w, h); }, 1, 1));
  const layers = [{ y: 62, sx: 170, sy: 55, col: 0x353d47, op: .9, dz: -120, gap: .35 }, { y: 105, sx: 280, sy: 105, col: 0x46505b, op: .88, dz: 0, gap: .1 }, { y: 165, sx: 360, sy: 170, col: 0x67717d, op: .8, dz: 130, gap: .2 }, { y: 255, sx: 300, sy: 230, col: 0xa3adb8, op: .7, dz: 230, gap: .55 }]; // scud, base, body, towering sunlit tops
  G2.userData.clouds = [];
  for (const L of layers) {
    const m = new THREE.SpriteMaterial({ map: cloudTex, color: L.col, transparent: true, depthWrite: false, fog: false, opacity: L.op }); m.userData.c0 = new THREE.Color(L.col); (G2.userData.cm = G2.userData.cm || []).push(m);
    const put = (x, z) => { if (Math.random() < L.gap) return; const s = new THREE.Sprite(m); s.scale.set(L.sx * (.8 + Math.random() * .5), L.sy * (.8 + Math.random() * .5), 1); s.position.set(x, L.y + (Math.random() - .5) * L.y * .25, z); s.userData.x0 = x; s.userData.sp = (Math.random() - .5) * 3; s.renderOrder = 1; G2.add(s); G2.userData.clouds.push(s); };
    for (let x = -NV_SX - 200; x <= NV_SX + 200; x += L.sx * .45) put(x + (Math.random() - .5) * 40, NV_SZ + L.dz + (Math.random() - .5) * 60);
    for (const sd of [-1, 1]) for (let z = sd > 0 ? edgeZ(NV_SX) - 40 : 80; z <= NV_SZ + 100; z += L.sx * .45) put(sd * (NV_SX + L.dz) + (Math.random() - .5) * 60, z + (Math.random() - .5) * 40);
  }
  G2.userData.mat = mat; G2.renderOrder = 2; scene.add(G2); NV.storm = G2; return G2;
}
const _nvFogStorm = new THREE.Color(0x56606b);
function nvStormTick(dt, t, P) {
  const S = NV.storm || nvStormBuild(); S.visible = true;
  for (const c of S.userData.clouds) c.position.x = c.userData.x0 + Math.sin(t * .02 + c.userData.x0) * 30 + c.userData.sp * Math.sin(t * .05) * 20; // slow churn
  const m = S.userData.mat; m.map.offset.y = (t * .9) % 1; for (const c of S.children) if (c.userData.far) { c.material.map.offset.y = (t * .6) % 1; c.material.map.offset.x = t * .004; } // the rain falls, the far squalls drift
  /* lightning: now and then the storm lights up */
  if (!NV.ltT || t > NV.ltT) { NV.ltT = t + 3 + Math.random() * 7; NV.lt = .25; try { if (Math.min(NV_XL - Math.abs(P.x), NV_ZL - P.z) < 400) AU.noise(1.6, 'lowpass', 120, .12, 1); } catch (e) { } }
  NV.lt = Math.max(0, (NV.lt || 0) - dt); const f = NV.lt > 0 && (NV.lt > .18 || NV.lt < .08) ? 1.8 : 1; m.color.setScalar(f); for (const cm of S.userData.cm) cm.color.copy(cm.userData.c0).multiplyScalar(f > 1 ? 2.2 : 1); for (const c of S.children) if (c.userData.far) c.material.color.setScalar(f > 1 ? 1.5 : 1);
  /* close to the storm the light goes grey and the view shortens */
  const d = Math.min(NV_XL - Math.abs(P.x), NV_ZL - P.z), k = clamp(1 - d / 300, 0, 1);
  scene.fog.color.copy(FOG).lerp(_nvFogStorm, k * .75); scene.fog.near = 260 - 180 * k; scene.fog.far = 1000 - 450 * k;
  if (typeof WX !== 'undefined' && WX && WX.fogK > 0) { scene.fog.near = lerp(scene.fog.near, 35, WX.fogK); scene.fog.far = lerp(scene.fog.far, 230, WX.fogK); } // V4: sea fog and blizzards close in round the ship too
  if (NV.sun0 == null) NV.sun0 = [sun.intensity, hemi.intensity]; sun.intensity = NV.sun0[0] * (1 - .65 * k); hemi.intensity = NV.sun0[1] * (1 - .45 * k); // the light dims under the storm clouds
}
/* ---------- spray ---------- */
function nvSpray(s, H, k) {
  const pl = !!H.planing, bz = H.L * (pl ? .18 : .4), sp = Math.abs(JF.spd);
  for (const side of [-1, 1]) for (let i = 0; i < 8 * k; i++) { const p = s.localToWorld(_nvV.set(side * H.B * .45, -.2, bz + rr(-1, 1))); const out = s.localToWorld(new THREE.Vector3(side * 1, 0, 0)).sub(s.position);
    FX.add(p.x, p.y, p.z, out.x * rr(2, 5) * k + JF.vx * .3, rr(2, 5) * k, out.z * rr(2, 5) * k + JF.vz * .3, rr(.6, 1.2), .5, 2.2, .95, .98, 1, .75, .6, 9); }
}
/* ---------- the wake: churned prop wash down the middle, Kelvin wave arms spreading at 19.5 degrees, a foam fade ---------- */
function nvFoamTex() {
  return tex(256, 256, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const x = Math.random() * w, y = Math.random() * h, r = 1 + Math.random() * 9; c.fillStyle = `rgba(255,255,255,${.12 + Math.random() * .5})`; c.beginPath(); c.ellipse(x, y, r * 1.6, r, Math.random() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 300; i++) { const x = Math.random() * w, y = Math.random() * h; c.strokeStyle = `rgba(255,255,255,${.2 + Math.random() * .4})`; c.lineWidth = 1 + Math.random() * 2; c.beginPath(); c.arc(x, y, 3 + Math.random() * 14, 0, Math.random() * 4); c.stroke(); }
  }, 1, 1);
}
const NV_WN = 260;
function nvWakeInit() {
  const n = NV_WN, V = n * 6, g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(V * 4), 4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(V * 2), 2).setUsage(THREE.DynamicDrawUsage));
  const idx = []; for (let i = 0; i < n - 1; i++) for (let r = 0; r < 3; r++) { const a = i * 6 + r * 2, b = a + 6; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setIndex(idx); g.setDrawRange(0, 0);
  const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: NV.foam || (NV.foam = nvFoamTex()), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false; mesh.renderOrder = 3; scene.add(mesh);
  NV.wake = { mesh, pts: [], acc: 0, dist: 0 };
}
function nvWakeTick(dt, t, s, H, f) {
  const W = NV.wake; if (!W) return; const sp = Math.abs(JF.spd), pl = !!H.planing;
  /* drop a sample at the stern every metre or so */
  const st = s.localToWorld(_nvV.set(0, 0, -H.L * .5)); W.acc += sp * dt;
  if (!W.pts.length || W.acc > Math.max(.8, H.L * .03)) { W.dist += W.acc; W.acc = 0; W.pts.unshift({ x: st.x, z: st.z, hx: Math.sin(JF.hy), hz: Math.cos(JF.hy), sp, t, d: W.dist }); if (W.pts.length > NV_WN) W.pts.length = NV_WN; }
  else { const p = W.pts[0]; p.x = st.x; p.z = st.z; } // the newest sample rides on the stern
  while (W.pts.length && t - W.pts[W.pts.length - 1].t > 32) W.pts.pop();
  const pos = W.mesh.geometry.attributes.position.array, col = W.mesh.geometry.attributes.color.array, uv = W.mesh.geometry.attributes.uv.array, KT = Math.tan(19.47 * D2R);
  W.pts.forEach((p, i) => {
    const age = t - p.t, rx = p.hz, rz = -p.hx, y = waveH(p.x, p.z, t) + .07, fs = Math.min(1, p.sp / 5);
    /* prop wash: as wide as the hull at the stern, spreading as it ages, fading over ~20 s; stronger when the skiff's jets dig in */
    const cw = H.B * (pl ? .45 : .4) + age * (pl ? .9 : .7), ca = fs * Math.pow(Math.max(0, 1 - age / (pl ? 16 : 22)), 1.5) * (i ? 1 : 0) * (pl ? 1 : .85);
    /* Kelvin arms: each sample's divergent wave sits age * speed * tan(19.5 deg) out from the track, a band of broken water */
    const ko = H.B * .5 + age * p.sp * KT, kw = .7 + age * .35, ka = Math.min(1, p.sp / 7) * Math.pow(Math.max(0, 1 - age / 12), 2) * .7 * (i ? 1 : 0);
    const o = i * 6;
    const put = (j, x, z, a, u) => { pos[(o + j) * 3] = x; pos[(o + j) * 3 + 1] = y; pos[(o + j) * 3 + 2] = z; col[(o + j) * 4] = col[(o + j) * 4 + 1] = col[(o + j) * 4 + 2] = 1; col[(o + j) * 4 + 3] = a; uv[(o + j) * 2] = u; uv[(o + j) * 2 + 1] = p.d / 14; };
    put(0, p.x - rx * cw, p.z - rz * cw, ca * .6, 0); put(1, p.x + rx * cw, p.z + rz * cw, ca * .6, 1);
    put(2, p.x - rx * (ko - kw), p.z - rz * (ko - kw), ka, 0); put(3, p.x - rx * (ko + kw), p.z - rz * (ko + kw), ka * .2, 1);
    put(4, p.x + rx * (ko - kw), p.z + rz * (ko - kw), ka, 0); put(5, p.x + rx * (ko + kw), p.z + rz * (ko + kw), ka * .2, 1);
  });
  const g = W.mesh.geometry; g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.uv.needsUpdate = true; g.setDrawRange(0, Math.max(0, W.pts.length - 1) * 18);
  /* particles: bow wave peeling off both shoulders, foam boiling at the stern, the skiff's rooster tail */
  if (sp > 1.5) {
    const bzz = H.L * (pl ? .15 - .1 * smooth01((f - .3) / .4) : .42);
    for (const side of [-1, 1]) if (R() < Math.min(1, sp / 6)) { const p = s.localToWorld(_nvV.set(side * H.B * .48, .1, bzz)); const ox = Math.cos(JF.hy) * side, oz = -Math.sin(JF.hy) * side;
      FX.add(p.x, p.y, p.z, ox * rr(1.5, 3.5) * (pl ? 1.4 : 1) + JF.vx * .2, rr(.6, 2.2) * (pl ? 1.4 : 1), oz * rr(1.5, 3.5) * (pl ? 1.4 : 1) + JF.vz * .2, rr(.8, 1.6), .5, H.L * .05 + 1.4, .95, .98, 1, .6, .4, 6); }
    for (let k2 = 0; k2 < (pl ? 2 : 3); k2++) { const p = s.localToWorld(_nvV.set(rr(-.4, .4) * H.B, .2, -H.L * .5 - rr(0, 1.5))); FX.add(p.x, Math.max(p.y, .2), p.z, rr(-.6, .6), rr(.2, .8), rr(-.6, .6), rr(1.2, 2.4), H.B * .3, H.B * .9, .95, .97, 1, .55, .8, 1); }
    if (pl && f > .45) for (const j of H.k === 'skiff' ? [-.6, .6] : []) { const p = s.localToWorld(_nvV.set(j, .1, -H.L * .5 - .4)); const bx = -Math.sin(JF.hy), bz2 = -Math.cos(JF.hy);
      for (let q = 0; q < 2; q++) FX.add(p.x, p.y, p.z, bx * rr(4, 9) + rr(-.8, .8), rr(3, 7) * f, bz2 * rr(4, 9) + rr(-.8, .8), rr(.6, 1.1), .35, 1.8, .96, .98, 1, .7, .5, 12); } // rooster tail
  }
}
/* ---------- guns: every gun trains on the locked boat (or dead ahead) and fires while Space is held ---------- */
function nvAimRing(on) {
  if (!on) { if (NV.ring) { scene.remove(NV.ring); NV.ring = null; } return; }
  const r = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 32), new THREE.MeshBasicMaterial({ color: 0xffd25a, transparent: true, opacity: .8, depthTest: false })); r.rotation.x = -Math.PI / 2; r.renderOrder = 9; r.visible = false; scene.add(r); NV.ring = r;
}
function nvGunStats(gn) {
  const u = gn.g.userData, m = (RUN && RUN.mod) || {}, st = JF.st;
  const W = NV_W[u.kind] || {}, S = gn.main ? { dmg: u.dmg * (1 + .2 * st.cal) * (1 + (m.nDeckDmg || 0)), rate: u.rate * (1 + (m.nDeckRate || 0)), blast: u.blast } : { dmg: u.dmg * (1 + (m[W.dm] || 0)), rate: u.rate * (1 + (m[W.rm] || 0)), blast: u.blast * (1 + (m[W.bm] || 0)) };
  if (typeof pilotPow === 'function' && pilotPow()) { const X = CREW_SHIP, ms = u.k === 'msl'; S.dmg *= ms ? X.mslDmg : X.dmg; S.rate *= ms ? X.mslRate : u.k === 'torp' ? X.torpRate : X.rate; S.blast *= ms ? 1 : X.blast; } /* V4: at the helm yourself, her guns hit as hard as a hired captain's */
  return S;
}
/* each gun's clear arcs: at sailing time cast rays all round each mount at barrel height (rising 3 degrees) against the ship's own
   hull and superstructure. Any bearing that meets the ship within its length is a blind arc: the gun will not fire through its own ship. */
const NV_BN = 120, _nvRay = new THREE.Raycaster();
function nvClearArcs(s) {
  s.updateMatrixWorld(true); const own = []; const guns = new Set(s.userData.nv.guns.map(g => g.g));
  s.traverse(o => { if (!o.isMesh || (o.material && (o.material.userData.hull || o.material.userData.deck || o.material.userData.bulwark || o.material.userData.rail))) return; let p = o; while (p && p !== s) { if (guns.has(p)) return; p = p.parent; } own.push(o); }); // the superstructure, masts and fittings; guns fire over their own deck and bow
  const L = s.userData.nv.H0.L, inv = new THREE.Quaternion().copy(s.quaternion).invert();
  /* for the line-of-fire check on every shot: the whole ship, hull and deck included, and each gun's meshes (a gun may fire past its own mount but not through another) */
  const all = [], gm = new Map(); s.traverse(o => { if (!o.isMesh || (o.material && (o.material.transparent || o.material.userData.bulwark || o.material.userData.rail))) return; let p = o; while (p && p !== s) { if (guns.has(p)) { (gm.get(p) || gm.set(p, []).get(p)).push(o); return; } p = p.parent; } all.push(o); });
  for (const gn of s.userData.nv.guns) { gn.lofM = all.concat(...[...gm].filter(([g]) => g !== gn.g).map(([, v]) => v)); gn.lof = new Map(); }
  for (const gn of s.userData.nv.guns) {
    const o = (gn.g.userData.pitch || gn.g).getWorldPosition(new THREE.Vector3()); o.y += .15; gn.blk = new Uint8Array(NV_BN);
    const rad = (gn.main ? 1.4 : .9) * (gn.g.scale.x || 1);
    for (let i = 0; i < NV_BN; i++) { const a = i / NV_BN * TAU, d = new THREE.Vector3(Math.sin(a), Math.tan((gn.g.userData.k === 'msl' ? 33 : 4) * Math.PI / 180), Math.cos(a)).normalize().applyQuaternion(s.quaternion);
      _nvRay.set(o.clone().addScaledVector(d, rad), d); _nvRay.far = L * 1.1; gn.blk[i] = _nvRay.intersectObjects(own, false).length ? 1 : 0; }
  }
}
/* the actual shot: does the line from this muzzle towards the aim point pass through any part of our own ship? Cached by bearing and range,
   so the ray is cast once per 3 degrees and 10 m, not every round */
const _nvRay2 = new THREE.Raycaster();
function nvLineBlocked(gn, p0, p1, localYaw, k) {
  if (!gn.lofM) return false; const d = Math.hypot(p1.x - p0.x, p1.z - p0.z), key = (Math.round(((localYaw % TAU) + TAU) % TAU / TAU * NV_BN) % NV_BN) * 1000 + Math.min(999, d / 10 | 0);
  if (gn.lof.has(key)) return gn.lof.get(key);
  const arc = k === 'shell' ? Math.min(25, d * .1) * 4 / Math.max(d, 1) : k === 'msl' ? .7 : 0; // a shell leaves on a climb; a missile leaves its tube angled 35 degrees up
  const dir = new THREE.Vector3(p1.x - p0.x, 0, p1.z - p0.z).normalize(); dir.y = Math.max((p1.y - p0.y) / Math.max(d, 1) + arc, .035); dir.normalize(); // a gun can always lift its barrel a couple of degrees to clear the deck edge
  _nvRay2.set(p0, dir); _nvRay2.far = Math.min(d, JF.H.L * 1.4); const hit = _nvRay2.intersectObjects(gn.lofM, false).length > 0;
  if (gn.lof.size > 4000) gn.lof.clear(); gn.lof.set(key, hit); return hit;
}
function nvBlocked(gn, localYaw) { if (!gn.blk || gn.g.userData.k === 'torp') return false; /* torpedoes run under the water: nothing on deck is in their way */ const i = Math.round(((localYaw % TAU) + TAU) % TAU / TAU * NV_BN) % NV_BN; return !!(gn.blk[i] || gn.blk[(i + 1) % NV_BN] || gn.blk[(i + NV_BN - 1) % NV_BN]); }
/* auto-aim: the guns lock on to a boat inside a 20 degree arc either side of the bow and in range; Tab moves to the next one */
/* arc of fire, bought in the Harbour master: the lock-on arc either side of the bow, from 20 degrees up to all the way round */
const NV_ARCS = [20, 30, 45, 60, 90, 120, 150, 180];
function nvArcDeg() { const st = JF.st || nvState(); return NV_ARCS[Math.min(NV_ARCS.length - 1, st.arc | 0)]; }
let NV_ARC = 20 * Math.PI / 180;
/* every weapon has its own reach: the hull's main gun, and each mount weapon. The lock-on arc reaches as far as the longest-ranged gun aboard;
   each gun picks its own boat within its own reach */
const NV_MAINR = { skiff: 260, fac: 340, dd: 420 }, NV_WR = { ac: 240, gun: 360, torp: 300, msl: 650 };
function nvGunRange(gn) { return gn.main ? NV_MAINR[JF.H.k] || 300 : NV_WR[gn.g.userData.kind] || 300; }
function nvRange() { let r = NV_MAINR[JF.H.k] || 300; if (JF.m && JF.m.userData.nv) for (const gn of JF.m.userData.nv.guns) r = Math.max(r, nvGunRange(gn)); return r; }
function nvInArc(b) {
  if (!b || b.dead || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) return 0;
  const P = JF.m.position, dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz); if (d > nvRange() || d < 2) return 0;
  let a = Math.atan2(dx, dz) - JF.hy; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.abs(a) <= NV_ARC ? d : 0;
}
/* targeting priority, chosen in the Harbour master: the closest boat (the default), the most powerful (most health left) or the furthest */
const NV_TG = { near: 'Closest', strong: 'Most powerful', far: 'Furthest' };
function nvTarget() {
  const mode = (JF.st && JF.st.tgt) || 'near', c = [];
  for (const b of boats) { if (b.gold) continue; const d = nvInArc(b); if (d) c.push([mode === 'far' ? -d : mode === 'strong' ? -(b.hp + (b.T && b.T.boss ? 1e6 : 0)) + d * 1e-3 : d, b]); }
  c.sort((a, b) => a[0] - b[0]);
  if (typeof dolTargets === 'function') for (const b of dolTargets()) { const d = nvInArc(b); if (d) c.push([1e9 + d, b]); } /* a bonus dolphin joins the end of the list: Tab or right click to lock on to it */
  JF.tgList = c;
  if (!c.length) { JF.tg = null; JF.tgNext = false; JF.tgMan = false; return null; }
  { const mb = nvMouseTarget(c); if (mb && !JF.tgNext) { if (JF.tg !== mb) { try { AU.ui(); } catch (e) { } } JF.tg = mb; JF.tgMan = true; return mb; } } // the mouse crosshair over a boat in the cone designates it
  if (JF.tgNext) { JF.tgNext = false; const i = c.findIndex(e => e[1] === JF.tg); JF.tg = c[(i + 1) % c.length][1]; JF.tgMan = true; try { AU.ui(); } catch (e) { } } // Tab: pick by hand, held while it stays in the arc
  else if (!(JF.tgMan && c.some(e => e[1] === JF.tg))) { JF.tgMan = false; JF.tg = c[0][1]; } // otherwise always the best boat for the chosen priority
  return JF.tg;
}
/* the attack cone: a faint yellow wedge on the water showing the 20 degree lock-on arc, fading out to nothing at the guns' range */
const NV_CA = 36, NV_CR = 10;
function nvConeInit() {
  const g = new THREE.BufferGeometry(), n = (NV_CA + 1) * (NV_CR + 1), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  const col = new Float32Array(n * 4); for (let r = 0; r <= NV_CR; r++) for (let a = 0; a <= NV_CA; a++) { const k = (r * (NV_CA + 1) + a) * 4, u = r / NV_CR, edge = Math.abs(a / NV_CA - .5) * 2; col[k] = 1; col[k + 1] = .84; col[k + 2] = .25; col[k + 3] = .13 * Math.pow(1 - u, 1.6) * (edge > .9 ? 1.6 : 1); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  for (let r = 0; r < NV_CR; r++) for (let a = 0; a < NV_CA; a++) { const p = r * (NV_CA + 1) + a, q = p + NV_CA + 1; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending }));
  m.frustumCulled = false; m.renderOrder = 4; scene.add(m); NV.cone = m; return m;
}
/* range rings across the cone: thin bars every 50 m (a brighter one each 100 m), fading with the cone, like the range marks on a fire-control plot */
const NV_RS = 50, NV_RN = 10, NV_RA = 40;
function nvRingsInit() {
  const n = NV_RN * (NV_RA + 1) * 2, g = new THREE.BufferGeometry(), idx = [];
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage));
  for (let r = 0; r < NV_RN; r++) for (let a = 0; a < NV_RA; a++) { const p = (r * (NV_RA + 1) + a) * 2; idx.push(p, p + 2, p + 1, p + 1, p + 2, p + 3); }
  g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.frustumCulled = false; m.renderOrder = 5; scene.add(m); NV.rings = m; return m;
}
function nvRingsTick(t) {
  const m = NV.rings || nvRingsInit(); m.visible = true;
  const P = JF.m.position, pos = m.geometry.attributes.position.array, col = m.geometry.attributes.color.array, R0 = JF.H.L * .5, R1 = nvRange();
  for (let r = 0; r < NV_RN; r++) {
    const d = (r + 1) * NV_RS, on = d > R0 && d < R1, u = (d - R0) / (R1 - R0), big = (r + 1) % 2 === 0, w = big ? .9 : .5, al = on ? (big ? .42 : .26) * Math.pow(1 - u, 1.3) : 0;
    for (let a = 0; a <= NV_RA; a++) { const ang = JF.hy + (a / NV_RA * 2 - 1) * NV_ARC * .985, sx = Math.sin(ang), cz = Math.cos(ang), mid = 1 - Math.abs(a / NV_RA * 2 - 1) * .25;
      for (let e = 0; e < 2; e++) { const rr2 = d + (e ? w : -w) / 2, x = P.x + sx * rr2, z = P.z + cz * rr2, k = (r * (NV_RA + 1) + a) * 2 + e; pos[k * 3] = x; pos[k * 3 + 1] = waveH(x, z, t) + .24; pos[k * 3 + 2] = z; col[k * 4] = 1; col[k * 4 + 1] = .86; col[k * 4 + 2] = .3; col[k * 4 + 3] = al * mid; } }
  }
  m.geometry.attributes.position.needsUpdate = m.geometry.attributes.color.needsUpdate = true;
}
function nvConeTick(t) {
  nvRingsTick(t);
  const m = NV.cone || nvConeInit(); m.visible = true; m.material.opacity = Math.min(1, Math.sqrt(20 / (NV_ARC * 180 / Math.PI))) * .85; // a wide arc is spread thinner
  const P = JF.m.position, pos = m.geometry.attributes.position.array, R0 = JF.H.L * .5 * Math.max(0, 1 - (NV_ARC - .35) / 1.2), R1 = nvRange(); // a wide arc fills right in to the ship, so there's no hole round it
  for (let r = 0; r <= NV_CR; r++) { const d = R0 + (R1 - R0) * r / NV_CR; for (let a = 0; a <= NV_CA; a++) { const ang = JF.hy + (a / NV_CA * 2 - 1) * NV_ARC, x = P.x + Math.sin(ang) * d, z = P.z + Math.cos(ang) * d, k = (r * (NV_CA + 1) + a) * 3; pos[k] = x; pos[k + 1] = waveH(x, z, t) + .2; pos[k + 2] = z; } }
  m.geometry.attributes.position.needsUpdate = true;
}
function nvGuns(dt, t) {
  const s = JF.m, nv = s.userData.nv, P = s.position, tg = nvTarget(); nvConeTick(t);
  /* with no boat in the arc the guns look dead ahead and fire 140 m out along the bow */
  const ok = true;
  const fire = GAME.firing || JF_KEYS.has('Space') || (PADI.on && (PADI.rt || 0) > .5);
  if (NV.ring) { NV.ring.visible = !!tg; if (tg) { NV.ring.position.set(tg.x, waveH(tg.x, tg.z, t) + .4, tg.z); NV.ring.scale.setScalar(Math.max(1, (tg.r || 2) * .7)); } }
  s.updateMatrixWorld(); _nvM.copy(s.matrixWorld).invert();
  for (const gn of nv.guns) {
    const u = gn.g.userData; gn.cd -= dt;
    /* this gun's boat: the one picked by hand with Tab if it can reach it, otherwise the best by the targeting priority within its own range */
    /* a boat this mount can actually shoot at: in its range and not behind its own ship's superstructure (so with a wide arc,
       the rear guns take boats astern and the bow guns those ahead, instead of every gun waiting on one boat it can't see) */
    const rg = nvGunRange(gn), inR = b => Math.hypot(b.x - P.x, b.z - P.z) <= rg, canSee = b => { const lp = _nvV.set(b.x, 0, b.z).applyMatrix4(_nvM).sub(gn.g.position); return !nvBlocked(gn, Math.atan2(lp.x, lp.z)); };
    let gt = JF.tgMan && tg && inR(tg) && canSee(tg) ? tg : null;
    if (!gt && JF.tgList) for (const e of JF.tgList) if (inR(e[1]) && canSee(e[1])) { gt = e[1]; break; }
    if (!gt && JF.tgMan && tg && inR(tg)) gt = tg; // nothing clear: train on the chosen boat anyway and hold
    gn.tgt = gt; const far = u.k === 'msl' || (typeof DOLP !== 'undefined' && DOLP.k === 'msl') ? Math.min(rg, nvRange()) : Math.min(140, rg); /* no boat: missiles go to the end of the cone */
    let tx = gt ? gt.x : P.x + Math.sin(JF.hy) * far, tz = gt ? gt.z : P.z + Math.cos(JF.hy) * far;
    if (!gt && JF.aimPt && Math.hypot(JF.aimPt.x - P.x, JF.aimPt.z - P.z) <= rg) { tx = JF.aimPt.x; tz = JF.aimPt.z; } // no boat but the crosshair is on the sea in the cone: fire there
    /* lead the target: aim where it will be when the round gets there (two passes, since the flight time depends on the range) */
    if (gt) for (let it = 0; it < 2; it++) { const d = Math.hypot(tx - P.x, tz - P.z), k = u.k, T = k === 'tracer' ? d / 260 : k === 'shell' ? Math.max(.3, d / 190) : k === 'torp' ? d / 26 : k === 'msl' ? 0 : 0; tx = gt.x + (gt.vx || 0) * T; tz = gt.z + (gt.vz || 0) * T; }
    /* train and elevate towards the aim point (or back to the centreline when piloting) */
    const lp = _nvV.set(tx, 0, tz).applyMatrix4(_nvM).sub(gn.g.position);
    const wantY = ok ? Math.atan2(lp.x, lp.z) : 0, dist = Math.hypot(lp.x, lp.z);
    let dy = wantY - u.yaw.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const trn = gn.main ? (JF.H.k === 'dd' ? 1.2 : 2.2) : 2.6;
    if (u.fixedYaw) dy = 0; else u.yaw.rotation.y += clamp(dy, -trn * dt, trn * dt); // side torpedo launchers don't train: the torpedo steers itself
    if (!u.fixedPitch) { const el = ok ? clamp(Math.atan2(4 + dist * (u.k === 'shell' ? .12 : .02), Math.max(dist, 1)) * .8, .02, .6) : .05; u.pitch.rotation.x += (-el - u.pitch.rotation.x) * Math.min(1, dt * 4); }
    if (gn.recoil) { gn.recoil = Math.max(0, gn.recoil - dt * 4); u.pitch.position.z = (u.pz0 ?? (u.pz0 = u.pitch.position.z)) - gn.recoil * .4; }
    gn.hold = !!gt && nvBlocked(gn, wantY); // this mount can't see the target past its own ship
    /* missile launchers fire a ripple of all four tubes, one every 0.3 s, then reload */
    if (gn.vq > 0 && typeof DOLP !== 'undefined' && DOLP.k === 'rapid') { gn.vq = 0; gn.cd = 0; }
    if (gt) gn.lastT = { x: tx, z: tz }; // remember where the last boat was
    if (gn.vq > 0 && !gt && !JF.aimPt && gn.lastT && Math.hypot(gn.lastT.x - P.x, gn.lastT.z - P.z) <= rg) { tx = gn.lastT.x; tz = gn.lastT.z; } // the rest of the ripple goes to the last target's spot, and each missile then finds the nearest boat
    else if (gn.vq > 0 && ((!gt && !JF.aimPt) || Math.hypot(tx - P.x, tz - P.z) > rg)) gn.vq = 0; // the boat went before the ripple finished and there's nothing else: keep the rest
    if (gn.vq > 0) { gn.vt -= dt; if (gn.vt <= 0 && GAME.state === 'wave') { const S = nvGunStats(gn), mz = u.muz[(gn.mi = ((gn.mi || 0) + 1) % u.muz.length)], p0 = mz.getWorldPosition(new THREE.Vector3()), p1 = new THREE.Vector3(tx + rr(-1, 1) * 2, 0, tz + rr(-1, 1) * 2);
      if (!gn.hold && !nvLineBlocked(gn, p0, p1, wantY, u.k)) { nvFire(u.k, p0, p1, S, gn); gn.recoil = .5; } gn.vq--; gn.vt = .3; } continue; }
    if (!(ok && fire && !gn.hold && gn.cd <= 0 && Math.abs(dy) < .25 && GAME.state === 'wave')) continue;
    if (!gt && !(JF.aimPt && Math.hypot(JF.aimPt.x - P.x, JF.aimPt.z - P.z) <= rg)) continue; // no gun fires at what it can't reach: each needs a boat (or the crosshair on the water) within its own range
    const S = nvGunStats(gn), pk = typeof DOLP !== 'undefined' ? DOLP.k : null, rapid = pk === 'rapid'; gn.cd = rapid ? (u.k === 'msl' ? .12 : Math.min(1 / S.rate, .06)) : 1 / S.rate; // dolphin No reload: no reloading at all
    const fk = pk === 'msl' && u.k !== 'torp' ? 'msl' : u.k, FS = fk === 'msl' && u.k !== 'msl' ? Object.assign({}, S, { dmg: Math.max(S.dmg * 2, 120), blast: Math.max(S.blast, 12) }) : S; // dolphin Missile mode: every gun fires missiles
    if (u.k === 'msl' && !rapid) gn.mi = u.muz.length - 1; // a ripple starts from the first tube
    const mz = u.muz[(gn.mi = ((gn.mi || 0) + 1) % u.muz.length)]; const p0 = mz.getWorldPosition(new THREE.Vector3());
    const p1 = new THREE.Vector3(tx + rr(-1, 1) * (u.k === 'tracer' ? 1.2 : .6), 0, tz + rr(-1, 1) * (u.k === 'tracer' ? 1.2 : .6));
    if (u.k !== 'torp' && nvLineBlocked(gn, p0, p1, wantY, u.k)) { gn.hold = true; continue; } // the shot would go through our own ship: hold fire
    nvFire(fk, p0, p1, FS, gn); gn.recoil = 1; if (u.k === 'msl' && !rapid) { gn.vq = u.muz.length - 1; gn.vt = .3; gn.cd = 1 / S.rate + .3 * gn.vq; } // with No reload the tubes fire one after another, nonstop
  }
  nvRounds(dt, t);
}
/* ---------- munitions: real rounds, built once and cloned. Every model points down its own +z (nose first) ---------- */
function nvLathe(pts, mat, seg = 14) { const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg); g.rotateX(Math.PI / 2); return new THREE.Mesh(g, mat); } // profile along +y becomes +z
function nvRoundProto(k) {
  NV.rp = NV.rp || {}; if (NV.rp[k]) return NV.rp[k];
  const g = new THREE.Group();
  if (k === 'tracer') { // a 30 mm-style round: brass-steel body, ogive nose, and the burning tracer element trailing a streak of light
    g.add(nvLathe([[0, -.18], [.05, -.18], [.055, -.14], [.055, .08], [.045, .14], [.025, .2], [0, .23]], matC(0x8a7a52, { roughness: .35, metalness: .8 }), 10));
    g.add(nvLathe([[0, -.16], [.058, -.16], [.058, -.12], [0, -.12]], matC(0xb06a3a, { roughness: .4, metalness: .7 }), 10)); // driving band
    const glow = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })); glow.scale.set(.09, .09, 3.2); glow.position.z = -1.8; g.add(glow);
    const core = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false })); core.scale.set(.04, .04, 1.6); core.position.z = -.95; g.add(core);
    g.scale.setScalar(1.6);
  } else if (k === 'shell') { // a naval HE shell: boat-tail base, copper driving band, olive body with a yellow HE band, a long ogive to the fuze
    const body = matC(0x5b6240, { roughness: .5, metalness: .4 });
    g.add(nvLathe([[0, -.5], [.11, -.5], [.15, -.4], [.15, .12], [.13, .3], [.09, .45], [.04, .56], [0, .6]], body, 16));
    g.add(nvLathe([[0, -.36], [.158, -.36], [.158, -.3], [0, -.3]], matC(0xb8703c, { roughness: .35, metalness: .85 }), 16)); // driving band
    g.add(nvLathe([[0, .14], [.152, .14], [.148, .22], [0, .22]], matC(0xd8b52a, { roughness: .5 }), 16)); // yellow HE band
    g.add(nvLathe([[0, .5], [.06, .5], [.045, .6], [.02, .66], [0, .68]], matC(0x9a9ea2, { roughness: .3, metalness: .8 }), 12)); // nose fuze
    const tr = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffa050, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); tr.scale.set(.18, .18, .3); tr.position.z = -.55; g.add(tr); // base tracer
    g.scale.setScalar(1.8);
  } else if (k === 'msl') {
    /* a subsonic sea-skimming anti-ship missile (about 4.6 m with its booster): a long grey airframe with an ogive radome, a turbojet intake
       under the belly, four swept cropped-delta wings mid-body and four tail control fins, then a stubby solid-rocket booster with its own
       fins that burns for the launch and falls away */
    const w = matC(0xc9cdd0, { roughness: .45, metalness: .25 }), d = matC(0x2b2d30, { roughness: .5 }), rad = matC(0xe8e4d8, { roughness: .6 }), bst = matC(0x7c8086, { roughness: .5, metalness: .3 });
    const sweptFin = (rootL, tipL, span, sweep, th) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(-rootL, 0); sh.lineTo(-sweep - tipL, span); sh.lineTo(-sweep, span); sh.lineTo(0, 0); const eg = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }); eg.translate(0, 0, -th / 2); return eg; }; // in x (along the body, nose +x) and y (span)
    const fin = (geo, mat, z, roll, r0) => { const m = new THREE.Mesh(geo, mat); const p = new THREE.Group(); m.rotation.y = -Math.PI / 2; m.position.z = z; m.position.y = r0; p.add(m); p.rotation.z = roll; g.add(p); return p; };
    g.add(nvLathe([[0, -1.25], [.17, -1.25], [.17, 1.0], [.16, 1.25], [.12, 1.48], [.06, 1.62], [0, 1.66]], w, 20)); // airframe
    g.add(nvLathe([[0, 1.2], [.163, 1.2], [.12, 1.48], [.06, 1.62], [0, 1.66]], rad, 20)); // the radome
    g.add(nvLathe([[0, .55], [.172, .55], [.172, .6], [0, .6]], d, 20)); g.add(nvLathe([[0, -.55], [.172, -.55], [.172, -.5], [0, -.5]], d, 20)); // section joins
    { const it = nvLathe([[0, -.3], [.07, -.3], [.09, .1], [.09, .45], [.0, .55]], d, 10); it.scale.set(1.2, .8, 1); it.position.set(0, -.17, 0); g.add(it); } // belly intake
    const wg = sweptFin(.55, .25, .42, .28, .02), tf = sweptFin(.32, .16, .3, .14, .02);
    for (let a = 0; a < 4; a++) { const r = a * Math.PI / 2 + Math.PI / 4; fin(wg, w, .45, r, .15); fin(tf, d, -.95, r, .15); }
    const boost = new THREE.Group(); boost.add(nvLathe([[0, -2.1], [.14, -2.1], [.19, -1.95], [.19, -1.3], [.17, -1.25], [0, -1.25]], bst, 16)); // the booster
    { const bf = sweptFin(.3, .2, .26, .08, .02); for (let a = 0; a < 4; a++) { const m = new THREE.Mesh(bf, d), p = new THREE.Group(); m.rotation.y = -Math.PI / 2; m.position.set(0, .18, -1.8); p.add(m); p.rotation.z = a * Math.PI / 2; boost.add(p); } }
    const fl = new THREE.Mesh(G.cone, new THREE.MeshBasicMaterial({ color: 0xffc060, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false })); fl.rotation.x = -Math.PI / 2; fl.scale.set(.34, 2.2, .34); fl.position.z = -3.2; boost.add(fl);
    const core = new THREE.Mesh(G.cone, new THREE.MeshBasicMaterial({ color: 0xfff4d0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false })); core.rotation.x = -Math.PI / 2; core.scale.set(.18, 1.1, .18); core.position.z = -2.6; boost.add(core);
    boost.name = 'boost'; g.add(boost);
    const jet = new THREE.Mesh(G.cone, new THREE.MeshBasicMaterial({ color: 0xff9a40, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })); jet.rotation.x = -Math.PI / 2; jet.scale.set(.12, .5, .12); jet.position.z = -1.5; jet.name = 'jet'; jet.visible = false; g.add(jet); // the cruise turbojet's faint glow
    g.scale.setScalar(.72); // a slim 2.7 m round, small enough to come out of the tube
  }
  return NV.rp[k] = g;
}
function nvRound(k) { const m = nvRoundProto(k).clone(); scene.add(m); return m; }
/* a round landing in the sea throws up a column of white water: tall and thin for cannon rounds, a towering plume for shells and warheads */
function nvSpout(x, z, big) {
  const n = big ? 14 : 5, v0 = big ? 20 : 11, v1 = big ? 30 : 17, sz = big ? 2.2 : 1;
  for (let k = 0; k < n; k++) FX.add(x + rr(-.4, .4) * sz, .2, z + rr(-.4, .4) * sz, rr(-.9, .9) * sz, rr(v0, v1), rr(-.9, .9) * sz, rr(.9, 1.3), .9 * sz, 2.6 * sz, .96, .98, 1, .9, 0, 16); // the column
  for (let k = 0; k < (big ? 10 : 3); k++) { const a = R() * TAU, v = rr(2.5, 5.5) * (big ? 1.6 : 1); FX.add(x, .3, z, Math.cos(a) * v, rr(5, 10) * (big ? 1.5 : 1), Math.sin(a) * v, rr(.8, 1.2), .4 * sz, 1.2 * sz, .95, .97, 1, .8, 0, 14); } // droplets falling back
  FX.add(x, .6, z, 0, rr(3, 5), 0, big ? 2.2 : 1.4, 1.2 * sz, 4 * sz, .92, .95, .98, .35, 0, 2); // hanging mist
  if (big) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; FX.add(x + Math.cos(a) * 2, .3, z + Math.sin(a) * 2, Math.cos(a) * 7, rr(1, 2.5), Math.sin(a) * 7, 1.1, 1.4, 3, .95, .97, 1, .6, .5, 4); } // the base surge ring
}
function nvFire(k, p0, p1, S, gn) {
  const d = p0.distanceTo(p1);
  if (k === 'tracer') {
    const m = nvRound('tracer'); m.position.copy(p0); m.lookAt(p1);
    JF.rounds.push({ m, k, p0, p1, t: 0, T: d / 260, arc: 0, dmg: S.dmg, rad: S.blast, tg: gn && gn.tgt || null });
    FXA.add(p0.x, p0.y, p0.z, 0, 0, 0, .06, .8, .2, 1, .8, .4, 1, 0, 0); try { AU.tone(180, 90, .05, .06, 'square'); } catch (e) { }
  } else if (k === 'shell') {
    const m = nvRound('shell'); m.position.copy(p0); m.lookAt(p1);
    JF.rounds.push({ m, k, p0, p1, t: 0, T: Math.max(.3, d / 190), arc: Math.min(25, d * .1), dmg: S.dmg, rad: S.blast, tg: gn && gn.tgt || null });
    for (let i = 0; i < 10; i++) FX.add(p0.x, p0.y, p0.z, rr(-2, 2) + (p1.x - p0.x) / d * 8, rr(0, 2), rr(-2, 2) + (p1.z - p0.z) / d * 8, rr(.4, 1), .8, 3, .7, .7, .68, .5, 1.5, 0);
    FXA.add(p0.x, p0.y, p0.z, 0, 0, 0, .1, 2.4, .5, 1, .75, .35, 1, 0, 0); try { AU.boom(.35); } catch (e) { } CAM.shake = Math.max(CAM.shake, .12);
  } else if (k === 'torp') {
    /* it leaves the tube along the tube's own line, drops into the sea with a splash, sinks to its running depth and steers round to the aim point */
    const m = typeof makeTorpedo === 'function' ? makeTorpedo() : new THREE.Mesh(G.cyl, matC(0x333333)); m.position.copy(p0); scene.add(m);
    const sh = JF.m ? JF.hy : Math.atan2(p1.x - p0.x, p1.z - p0.z), sd = gn && gn.g.userData.side || 0, hy = sh + sd * .1;
    JF.rounds.push({ m, k, p0: p0.clone(), p1, t: 0, hy, sp: 30, vy: 0, wet: false, dmg: S.dmg, rad: S.blast, tg: gn && gn.tgt || null, sh: nvTorpShadow(m) });
    try { AU.noise(.4, 'lowpass', 600, .2, .8); } catch (e) { }
  } else if (k === 'msl') {
    const m = nvRound('msl'); m.position.copy(p0); m.lookAt(p1.x, p0.y + 10, p1.z);
    JF.rounds.push({ m, k, p0: p0.clone(), p1, t: 0, T: .9 + d / 105, dmg: S.dmg, rad: S.blast, last: p0.clone(), tg: gn && gn.tgt || null });
    for (let i = 0; i < 16; i++) FX.add(p0.x, p0.y, p0.z, rr(-2, 2), rr(0, 3), rr(-2, 2), rr(.6, 1.4), 1, 4, .8, .8, .78, .6, 1, 0); try { AU.noise(1.2, 'bandpass', 700, .25, .6); } catch (e) { }
  }
}
/* the warhead going off in the sea: a fireball, a wide dome of spray, a towering column and a shock ring racing out across the water to the edge
   of the blast, so you can see which boats it caught */
function nvMslBlast(x, z, rad) {
  for (let k = 0; k < 26; k++) { const a = R() * TAU, v = rr(4, 14); FXA.add(x, rr(1, 4), z, Math.cos(a) * v, rr(3, 12), Math.sin(a) * v, rr(.4, .8), rr(3, 6), rr(6, 10), 1, rr(.45, .7), .2, 1, 2, 0); } // fireball
  for (let k = 0; k < 22; k++) { const a = R() * TAU, v = rr(8, 16); FX.add(x, 1, z, Math.cos(a) * v, rr(1, 4), Math.sin(a) * v, rr(1.6, 2.6), 2, 7, .2, .2, .2, .6, .5, 0); } // black smoke rolling out
  for (let k = 0; k < 36; k++) { const a = k / 36 * TAU, v = rad * rr(.9, 1.2); FX.add(x + Math.cos(a) * 2, .4, z + Math.sin(a) * 2, Math.cos(a) * v, rr(6, 14), Math.sin(a) * v, rr(1.1, 1.6), 2, 5, .95, .97, 1, .8, 1, 12); } // the spray dome
  for (let k = 0; k < 18; k++) FX.add(x + rr(-2, 2), .3, z + rr(-2, 2), rr(-2, 2), rr(30, 48), rr(-2, 2), rr(1.4, 2), 3, 7, .96, .98, 1, .9, 0, 16); // the column
  const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, waveH(x, z, GAME.time) + .3, z); scene.add(ring);
  (NV.rings2 = NV.rings2 || []).push({ m: ring, t: 0, rad }); CAM.shake = Math.max(CAM.shake, .5); try { AU.boom(2); } catch (e) { }
}
function nvRings2Tick(dt) { if (!NV.rings2) return; for (let i = NV.rings2.length - 1; i >= 0; i--) { const r = NV.rings2[i]; r.t += dt; const u = Math.min(1, r.t / .7); r.m.scale.setScalar(Math.max(.1, r.rad * Math.sqrt(u))); r.m.material.opacity = .7 * (1 - u); if (u >= 1) { scene.remove(r.m); r.m.geometry.dispose(); NV.rings2.splice(i, 1); } } }
/* the torpedo's dark shape seen through the water: a soft cigar of shadow lying just on the surface */
function nvTorpShadow(parent) {
  NV.tsTex = NV.tsTex || tex(32, 128, g => { const gr = g.createRadialGradient(16, 64, 0, 16, 64, 64); gr.addColorStop(0, 'rgba(6,18,24,1)'); gr.addColorStop(.6, 'rgba(6,18,24,.55)'); gr.addColorStop(1, 'rgba(6,18,24,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 128); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 7.5), new THREE.MeshBasicMaterial({ map: NV.tsTex, transparent: true, opacity: 0, depthWrite: false })); m.geometry.rotateX(-Math.PI / 2); m.visible = false; m.renderOrder = 2; parent.add(m); return m;
}
/* a torpedo going off under the water: the sea heaves into a white boil, then a tall narrow column of water shoots straight up and falls back,
   while a thick cloud of mist rolls out from its foot and hangs over the spot */
function nvTorpBlast(x, z, S) {
  JF.byAir = true; try { explode(x, z, S.rad, S.dmg, false, 'main'); } finally { JF.byAir = false; }
  if (z <= edgeZ(x)) { try { AU.boom(1.4); } catch (e) { } return; }
  for (let k = 0; k < 40; k++) { const rr0 = rr(0, 1.6); FX.add(x + rr(-1, 1) * rr0, .3, z + rr(-1, 1) * rr0, rr(-1.2, 1.2), rr(38, 66), rr(-1.2, 1.2), rr(2.6, 3.6), rr(1.6, 2.6), rr(5, 8), .97, .98, 1, .95, .15, 15); } // the column, straight up
  for (let k = 0; k < 16; k++) FX.add(x + rr(-.6, .6), 2, z + rr(-.6, .6), rr(-.5, .5), rr(55, 75), rr(-.5, .5), rr(3, 3.8), 1.2, 4, 1, 1, 1, .9, .1, 15); // the spike at its core
  for (let k = 0; k < 18; k++) { const a = R() * TAU, v = rr(3, 7); FX.add(x, .5, z, Math.cos(a) * v, rr(10, 20), Math.sin(a) * v, rr(1.4, 2), 1, 3, .95, .97, 1, .85, .3, 13); } // a short skirt round its foot
  for (let k = 0; k < 22; k++) { const a = R() * TAU, v = rr(1.5, 5); FX.add(x + Math.cos(a) * 2, rr(1, 6), z + Math.sin(a) * 2, Math.cos(a) * v, rr(1, 4), Math.sin(a) * v, rr(6, 9), rr(4, 6), rr(14, 22), .9, .93, .96, .32, .35, -0.15); } // the mist, rolling out and hanging
  for (let k = 0; k < 10; k++) FX.add(x + rr(-3, 3), rr(15, 40), z + rr(-3, 3), rr(-1, 1), rr(0, 2), rr(-1, 1), rr(5, 7), rr(5, 8), rr(14, 20), .93, .95, .98, .22, .4, .6); // mist up the column as it falls
  for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; FX.add(x + Math.cos(a) * 3, .2, z + Math.sin(a) * 3, Math.cos(a) * 3, .3, Math.sin(a) * 3, 2.5, 3, 7, .95, .98, 1, .6, .6, 0); } // the white boil on the surface
  const ring = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; ring.position.set(x, waveH(x, z, GAME.time) + .3, z); scene.add(ring);
  (NV.rings2 = NV.rings2 || []).push({ m: ring, t: 0, rad: S.rad * 1.8 }); CAM.shake = Math.max(CAM.shake, .45); try { AU.boom(2.2); } catch (e) { }
}
function nvBoom(x, z, S, big) {
  JF.byAir = true; try { explode(x, z, S.rad, S.dmg, false, 'main'); } finally { JF.byAir = false; }
  if (S.k === 'msl') { nvMslBlast(x, z, S.rad); return; }
  if (z > edgeZ(x)) nvSpout(x, z, big || S.rad > 3); // the sea throws up a column of water
  try { AU.boom(big ? 1.2 : .5); } catch (e) { }
}
/* a round in flight hits the first boat it meets, not only the one it was aimed at: test the stretch it flew this frame against every boat
   low enough to be struck (a shell on its climb or a missile on its boost passes over) */
function nvHitBoat(a, b) {
  const sx = b.x - a.x, sz = b.z - a.z, L2 = sx * sx + sz * sz; let best = null, bu = 2;
  for (const o of (typeof dolTargets === 'function' ? boats.concat(dolTargets()) : boats)) {
    if (o.dead || (o.state !== 'go' && o.state !== 'retreat' && o.state !== 'cross')) continue;
    const u = L2 > 1e-6 ? clamp(((o.x - a.x) * sx + (o.z - a.z) * sz) / L2, 0, 1) : 0, x = a.x + sx * u, z = a.z + sz * u, y = a.y + (b.y - a.y) * u;
    if (Math.hypot(o.x - x, o.z - z) < o.r * .85 && y < (o.y || 0) + o.r * .45 + 1.6 && u < bu) { bu = u; best = { o, x, z }; }
  }
  return best;
}
function nvRounds(dt, t) {
  nvRings2Tick(dt);
  for (let i = JF.rounds.length - 1; i >= 0; i--) {
    const r = JF.rounds[i]; r.t += dt; let done = false;
    if (r.k === 'tracer' || r.k === 'shell') {
      const u = Math.min(1, r.t / r.T); r.last = r.last || r.m.position.clone(); r.m.position.lerpVectors(r.p0, r.p1, u); r.m.position.y += r.arc * 4 * u * (1 - u);
      if (typeof bergPoint === 'function' && bergPoint(r.m.position, r.dmg || 40)) { explodeFX(r.m.position.x, r.m.position.y, r.m.position.z, .8, true); scene.remove(r.m); JF.rounds.splice(i, 1); continue; } // V4: stopped by an iceberg
      { const h = nvHitBoat(r.last, r.m.position); if (h) { nvBoom(h.x, h.z, r, r.k === 'shell' && r.rad > 6); scene.remove(r.m); JF.rounds.splice(i, 1); continue; } } // struck a boat on the way
      if (r.m.position.distanceToSquared(r.last) > 1e-4) { _nvV.copy(r.m.position).multiplyScalar(2).sub(r.last); r.m.lookAt(_nvV); } r.last.copy(r.m.position); // nose follows the arc
      if (r.k === 'shell' && R() < .6) FX.add(r.m.position.x, r.m.position.y, r.m.position.z, 0, 0, 0, .5, .3, .9, .75, .75, .72, .35, 0, 0);
      if (u >= 1) { const g = r.tg, lv = g && !g.dead && (g.state === 'go' || g.state === 'retreat' || g.state === 'cross'); /* a round fired at a locked target that lands by it hits it */
        if (lv && Math.hypot(g.x - r.p1.x, g.z - r.p1.z) < (g.r || 2) + r.rad + 5) nvBoom(g.x, g.z, r, r.k === 'shell' && r.rad > 6); else nvBoom(r.p1.x, r.p1.z, r, r.k === 'shell' && r.rad > 6); done = true; }
    } else if (r.k === 'torp') {
      const P = r.m.position, sea = waveH(P.x, P.z, t), D = -1.1; // running depth below the surface
      /* steering: a locked boat is chased (wire-guided, aiming where it will be), otherwise it turns towards the aim point */
      { const g = r.tg; if (g && !g.dead && (g.state === 'go' || g.state === 'retreat' || g.state === 'cross')) { const lt = Math.hypot(g.x - P.x, g.z - P.z) / r.sp; r.p1.set(g.x + (g.vx || 0) * lt, 0, g.z + (g.vz || 0) * lt); } }
      if (r.wet) { let da = Math.atan2(r.p1.x - P.x, r.p1.z - P.z) - r.hy; da = Math.atan2(Math.sin(da), Math.cos(da)); r.hy += clamp(da, -dt * 1.3, dt * 1.3); }
      const sp = r.wet ? r.sp : 12; P.x += Math.sin(r.hy) * sp * dt; P.z += Math.cos(r.hy) * sp * dt;
      if (r.wet && typeof bergPoint === 'function' && bergPoint(P, r.dmg || 200, true)) { megaFX(P.x, P.z, 1.6); done = true; } // V4: a torpedo runs into the ice
      if (!r.wet) { r.vy -= 16 * dt; P.y += r.vy * dt; r.m.rotation.set(Math.min(.6, -r.vy * .06), r.hy, 0, 'YXZ'); // falling from the tube
        if (P.y <= sea) { r.wet = true; r.vy = 0; for (let k = 0; k < 14; k++) { const a = R() * TAU, v = rr(1, 3.5); FX.add(P.x, sea + .2, P.z, Math.cos(a) * v, rr(3, 7), Math.sin(a) * v, rr(.6, 1), .5, 1.6, .95, .97, 1, .85, .5, 12); } try { AU.noise(.35, 'lowpass', 900, .2, 1); } catch (e) { } } }
      else { P.y += (sea + D - P.y) * Math.min(1, dt * 3); r.m.rotation.set(0, r.hy, 0); }
      if (r.m.userData.pr) r.m.userData.pr.rotation.z += dt * 50;
      /* under the water you see it only as a dark shape just below the surface and a line of bubbles breaking behind it */
      if (r.sh) { r.sh.visible = r.wet; r.sh.position.y = sea + .06 - P.y; r.sh.material.opacity = .34; }
      if (r.wet && R() < .8) FX.add(P.x - Math.sin(r.hy) * 4.5 + rr(-.3, .3), sea + .05, P.z - Math.cos(r.hy) * 4.5 + rr(-.3, .3), rr(-.2, .2), rr(.1, .4), rr(-.2, .2), rr(1.2, 2), .3, 1.1, .9, .95, .97, .4, .6, 0);
      let hit = null; if (r.wet) for (const b of (typeof dolTargets === 'function' ? boats.concat(dolTargets()) : boats)) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) continue; if (Math.hypot(b.x - P.x, b.z - P.z) < b.r * .9 + 1) { hit = b; break; } }
      if (hit || (r.wet && Math.hypot(P.x - r.p1.x, P.z - r.p1.z) < 2.5) || r.t > 16 || P.z < edgeZ(P.x) + 3) { nvTorpBlast(hit ? hit.x : P.x, hit ? hit.z : P.z, r); done = true; }
    } else if (r.k === 'msl') {
      /* the booster kicks it up out of the tube, burns out and falls away; the missile carries on climbing
         on its turbojet in one long upward arc and tips over into a steep dive onto the target */
      const u = Math.min(1, r.t / r.T), P = r.m.position, a = r.p0, b = r.p1;
      if (u > .05 && typeof bergPoint === 'function' && bergPoint(P, r.dmg || 200)) { explodeFX(P.x, P.y, P.z, 1.2, true); done = true; } // V4: flew into an iceberg
      const s1 = (x, e0, e1) => { const v = clamp((x - e0) / (e1 - e0), 0, 1); return v * v * (3 - 2 * v); };
      const hz = u < .12 ? .25 * (u / .12) * (u / .12) * .12 : .03 + (u - .12) / .88 * .97; // slow off the rail, then a steady cruise
      const live = o => o && !o.dead && (o.state === 'go' || o.state === 'retreat' || o.state === 'cross');
      /* its boat sinks while it's in the air: it keeps flying the same path as the first missile, to the same spot, and only as it tips
         over into the dive does it look for the boat nearest to where it is now and dive onto that (or onto the spot if there's none) */
      if (r.tg && !live(r.tg)) r.tg = null;
      if (!r.tg && !r.rechk && u >= .62) { r.rechk = true; let nb = null, nd = 260; for (const o of boats) { if (!live(o)) continue; const dd = Math.hypot(o.x - P.x, o.z - P.z); if (dd < nd) { nd = dd; nb = o; } } r.tg = nb; }
      /* the seeker tracks its boat all the way into the dive, so a locked target is a hit. The path is re-based from where the missile
         would be this frame on its old path, so it carries on moving with no jump and no stall */
      if (r.tg && live(r.tg) && u < .95 && hz < .97) { const nb = r.tg, left = Math.max(0, (1 - u) * r.T), nx = nb.x + (nb.vx || 0) * left, nz = nb.z + (nb.vz || 0) * left, px = a.x + (b.x - a.x) * hz, pz = a.z + (b.z - a.z) * hz;
        a.x = (px - nx * hz) / (1 - hz); a.z = (pz - nz * hz) / (1 - hz); b.x = nx; b.z = nz; }
      const top = r.top || (r.top = clamp(a.y + 6 + Math.hypot(b.x - a.x, b.z - a.z) * .1, a.y + 8, 62)); // the arc fits the range: a low hop onto a boat close by, a high lob for a long shot (fixed at launch)
      let y; if (u < .62) { const v = u / .62; y = a.y + (top - a.y) * Math.sin(v * Math.PI / 2); } else { const v = (u - .62) / .38; y = top - (top - b.y) * v * v; } // one continuous arc: up out of the tube, over the apex, down onto the target
      P.set(a.x + (b.x - a.x) * hz, Math.max(y, b.y), a.z + (b.z - a.z) * hz);
      const bo = r.m.getObjectByName('boost'); if (bo && bo.visible && u > .13) { bo.visible = false; const jt = r.m.getObjectByName('jet'); if (jt) jt.visible = true; for (let k = 0; k < 8; k++) FX.add(P.x, P.y, P.z, rr(-2, 2), rr(-1, 2), rr(-2, 2), rr(.8, 1.6), 1.2, 3.5, .85, .85, .83, .6, .8, 0); } // booster separation
      if (bo && bo.visible) { for (let k = 0; k < 2; k++) FX.add(P.x + rr(-.3, .3), P.y, P.z + rr(-.3, .3), rr(-.5, .5), rr(0, 1), rr(-.5, .5), rr(1.6, 2.8), 1.1, 4.5, .9, .9, .88, .7, .3, 0); } // a thick white booster trail
      r.m.lookAt(P.clone().add(P.clone().sub(r.last))); { const h = u > .66 && nvHitBoat(r.last, P); if (h) { nvBoom(h.x, h.z, r, true); scene.remove(r.m); JF.rounds.splice(i, 1); continue; } } r.last.copy(P);
      if (!(bo && bo.visible)) { FXA.add(P.x, P.y, P.z, 0, 0, 0, .06, .5, .2, 1, .7, .35, .7, 0, 0); if (R() < .5) FX.add(P.x, P.y, P.z, rr(-.2, .2), rr(0, .3), rr(-.2, .2), rr(.6, 1.1), .35, 1.4, .82, .82, .8, .3, .4, 0); } // the turbojet leaves only a faint haze
      if (u >= 1) { nvBoom(b.x, b.z, r, true); done = true; }
    }
    if (done) { scene.remove(r.m); JF.rounds.splice(i, 1); }
  }
}
/* ---------- camera ---------- */
function nvCamera(dt, t) {
  if (JF.camOv) { camera.position.copy(JF.camOv.p); camera.lookAt(JF.camOv.l); return; }
  const s = JF.m, P = s.position, H = JF.H, I = nvInput();
  {
    /* high and behind, looking down over the boat so it sits low in the frame and the sea and horizon stay clear ahead */
    if (I.lk) JF.cy = (JF.cy || 0) - I.lk * dt * 2.2; // Q / E or the right stick swing the view
    const cy = JF.cy || 0, cp = JF.cp || 0, ya = JF.hy + cy;
    const f = _nvF.set(Math.sin(ya), 0, Math.cos(ya)), back = (H.L * .95 + 12 + Math.abs(JF.spd) * .4) * (1 - Math.max(0, cp) * .25), up = (H.L * .55 + 9) * (1 + cp * 1.6);
    const want = _nvV.copy(P).addScaledVector(f, -back); want.y = P.y + up;
    /* while the mouse is swinging the view the camera follows it tightly; otherwise it eases along behind */
    const k = JF.cyL === undefined || Math.abs(cy - JF.cyL) + Math.abs(cp - (JF.cpL || 0)) > 1e-4 ? 9 : 2.5; JF.cyL = cy; JF.cpL = cp;
    if (k > 3) { /* swing round the ship on a circle rather than cutting across it */
      const dx = JF.camP.x - P.x, dz = JF.camP.z - P.z, a0 = Math.atan2(dx, dz), a1 = Math.atan2(want.x - P.x, want.z - P.z);
      let da = ((a1 - a0 + Math.PI) % TAU + TAU) % TAU - Math.PI; const a = a0 + da * (1 - Math.exp(-dt * k)), r = Math.hypot(dx, dz) + (back - Math.hypot(dx, dz)) * (1 - Math.exp(-dt * k));
      JF.camP.set(P.x + Math.sin(a) * r, JF.camP.y + (want.y - JF.camP.y) * (1 - Math.exp(-dt * k)), P.z + Math.cos(a) * r);
    } else JF.camP.lerp(want, 1 - Math.exp(-dt * 2.5));
    JF.camL.lerp(_nvV.copy(P).addScaledVector(f, (H.L * .75 + 26) * (1 - Math.max(0, cp) * .7)).setY(0), 1 - Math.exp(-dt * (k > 3 ? 12 : 3.5)));
  }
  const wy = waveH(JF.camP.x, JF.camP.z, t) + 1.5; if (JF.camP.y < wy) JF.camP.y = wy;
  camera.position.copy(JF.camP); camera.up.set(0, 1, 0); camera.lookAt(JF.camL);
  const fv = 58 * (typeof jfZoomF === 'function' ? jfZoomF() : 1); if (Math.abs(camera.fov - fv) > .05) { camera.fov += (fv - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix(); }
}
/* ---------- HUD ---------- */
function nvHud(on) {
  let e = document.getElementById('nvHud');
  if (!e && on) { e = document.createElement('div'); e.id = 'nvHud'; e.innerHTML = '<div id="nvMsg" class="sbMsg"></div><div class="sbG"><div><small>Speed</small><b id="nvSpd">0</b><i>kn</i></div></div><div id="nvKeys" class="sbTubes nvKeys"></div>' /* only the speed and the instructions: the supports bar sits underneath (shell.html) */;
    document.body.appendChild(e); }
  if (e) e.classList.toggle('hide', !on);
  { let x = document.getElementById('nvXh'); if (!x && on) { x = document.createElement('div'); x.id = 'nvXh'; x.innerHTML = '<i></i><b></b>'; document.body.appendChild(x); } if (x) x.classList.toggle('hide', !on || GAME.touch); }
  const k = document.getElementById('nvKeys'); if (k) k.textContent = GAME.touch ? 'Stick: telegraph and rudder · FIRE to shoot' : NV_KEYS;
}
function nvHudTick() {
  nvXhTick();
  { const b = document.getElementById('nvHpBar'); if (b && JF.hpMax) { const f = clamp(JF.hp / JF.hpMax, 0, 1); b.style.width = (f * 100).toFixed(1) + '%'; b.classList.toggle('crit', f < .3); const tx = `${JF.H.name} hull · ${Math.ceil(Math.max(0, JF.hp))} / ${Math.round(JF.hpMax)}`, te = document.getElementById('nvHpTxt'); if (te._t !== tx) { te.textContent = tx; te._t = tx; } } } // armour upgrades raise the maximum
  const set = (id, v) => { const e = document.getElementById(id); if (e && e.textContent !== v) e.textContent = v; };
  set('nvSpd', (Math.abs(JF.spd) * 1.94).toFixed(1)); set('nvHdg', ((Math.round((-JF.hy * 180 / Math.PI) + 3600) % 360) + '').padStart(3, '0'));
  set('nvTel', JF.tel < -.05 ? 'Astern' : JF.tel < .05 ? 'Stop' : JF.tel < .4 ? 'Slow ahead' : JF.tel < .75 ? 'Half ahead' : 'Full ahead'); set('nvHp', Math.round(JF.hp / JF.hpMax * 100) + '');
  const gl = document.getElementById('nvGunsL'); if (gl) { const h = JF.m.userData.nv.guns.map(g => { const n = g.main ? 'Main gun' : (NV_W[g.g.userData.kind] || {}).name, r = g.cd > 0 && 1 / nvGunStats(g).rate > .6; return `<span class="${g.hold ? 'ld' : r ? 'ld' : 'rd'}">${n}${g.hold ? ' · blocked' : r ? ' · loading' : JF.tg && !g.tgt ? ' · out of range' : ''}</span>`; }).join(''); if (gl._h !== h) { gl.innerHTML = h; gl._h = h; } }
  set('nvTg', JF.tg ? `${JF.tg.isDol ? 'Dolphin · ' + ((typeof DOL_PERKS !== 'undefined' && DOLP.a && DOL_PERKS[DOLP.a.perk] || {}).n || 'bonus') + ' · ' : ''}Locked on · ${Math.round(Math.hypot(JF.tg.x - JF.m.position.x, JF.tg.z - JF.m.position.z))} m · Space to fire · Tab to switch target` : (NV_ARC > 3.1 ? 'No boat in range' : 'No boat in the bow arc · steer onto one'));
  if (JF.nvMsgT > 0) { JF.nvMsgT -= 1 / 60; set('nvMsg', JF.nvMsg); } else set('nvMsg', '');
}

/* ================= the Harbour master: the attack boat's own shop ================= */
const NV_UP = [
  ['eng', 'Engines', 'more top speed and quicker acceleration', 'top speed', 8, 320],
  ['rud', 'Rudder and trim tabs', 'a tighter, quicker turn', 'turn rate', 12, 260],
  ['arm', 'Armour plating', 'more hull health (the bar under Englishness), ready for boats that fire back', 'ship health', 20, 380],
  ['cal', 'Main gun calibre', 'heavier rounds for the main gun', 'main gun damage', 20, 340],
];
const nvUpCost = (base, n) => Math.round(base * Math.pow(1.6, n));
function openHarbour(from) {
  if (!RUN) return; NV.from = from || NV.from || 'menu'; GAME.state = 'harbour'; nvState(); show('#harbour'); renderHarbour();
}
function renderHarbour() {
  const st = nvState(), H = NV_HULLS[st.tier], nx = NV_HULLS[st.tier + 1], m = RUN.mod || {};
  { const e = document.getElementById('hbCoins'); if (e) e.textContent = Math.round(RUN.coins).toLocaleString('en-GB'); } /* coins live in the header, above the scrolling list */
  let h = '';
  h += `<h3>Hull</h3><div class="row tw"><div><b>${H.name}</b><small>${H.desc} Main gun range ${NV_MAINR[H.k]} m.</small></div></div>`;
  if (nx) h += `<div class="row tw"><div><b>Upgrade to ${nx.name}</b><small>${nx.desc} Main gun range ${NV_MAINR[nx.k]} m. Your engine, rudder, armour and calibre upgrades carry over; fitted weapons move to the new mounts.</small></div><div class="bx">${btn('nvHull', nx.cost)}</div></div>`;
  else h += `<p class="note">This is the biggest hull. Automated turrets for the destroyer are coming in a later update.</p>`;
  h += `<h3>Upgrades</h3>`;
  for (const [k, n, d, what, pc, base] of NV_UP) { const lv = st[k] | 0; h += `<div class="row tw"><div><b>${n} ${lv ? ROMAN[lv] || lv : ''}</b><small>+${pc}% ${what} per level: ${d}. Now +${pc * lv}%.</small></div><div class="bx">${lv < 8 ? btn('nvUp:' + k, nvUpCost(base, lv)) : '<small>Max</small>'}</div></div>`; }
  { const lv = st.arc | 0, now = NV_ARCS[lv], nxA = NV_ARCS[lv + 1], fmt = a => a >= 180 ? '360° all round' : `${a}° either side of the bow`;
    h += `<div class="row tw"><div><b>Arc of fire ${lv ? ROMAN[lv] || lv : ''}</b><small>How far off the bow the guns lock on to boats. Now ${fmt(now)}${nxA ? `; next ${fmt(nxA)}` : ''}. Guns never fire through your own ship: a mount holds fire when its own superstructure is in the way.</small></div><div class="bx">${nxA ? btn('nvArc', nvUpCost(450, lv * 1.3)) : '<small>Max</small>'}</div></div>`; }
  { const cur = st.tgt || 'near'; h += `<div class="row tw"><div><b>Turret targeting</b><small>Which boat in the arc the guns go for: ${NV_TG[cur].toLowerCase()} now. Closest is the default. Tab still picks a boat by hand.</small></div></div><div class="taim">${Object.keys(NV_TG).map(k => `<button class="buy${k === cur ? ' on' : ''}" data-a="nvTg:${k}"${k === cur ? ' disabled' : ''}>${NV_TG[k]}${k === cur ? ' ✓' : ''}</button>`).join('')}</div>`; }
  h += `<h3>Weapon mounts (${H.mounts})</h3>`;
  const avail = Object.keys(NV_W).filter(k => (m[NV_W[k].u] || 0) > 0);
  if (!avail.length) h += `<p class="note">No weapons for the mounts yet. Unlock them in the Navy fork of the skill tree.</p>`;
  for (let i = 0; i < H.mounts; i++) {
    const w = st.fit[i];
    h += `<div class="row tw"><div><b>Mount ${i + 1}: ${w ? NV_W[w].name : 'Empty'}</b><small>${w ? NV_W[w].desc + ` Range ${NV_WR[w]} m.` : 'A blank mount, ready for a weapon.'}</small></div><div class="bx">${w ? `<button class="buy" data-a="nvRm:${i}">Remove</button>` : ''}</div></div>`;
    if (!w && avail.length) h += `<div class="taim">${avail.map(k => btn('nvFit:' + i + ':' + k, NV_W[k].cost, `${NV_W[k].name} · ${NV_WR[k]} m`)).join('')}</div>`;
  }
  $('#harbourBody').innerHTML = h;
}
function harbourAct(a) {
  const st = nvState();
  if (a === 'nvHull') { const nx = NV_HULLS[st.tier + 1]; if (!nx || RUN.coins < nx.cost) return; RUN.coins -= nx.cost; st.tier++; st.fit.length = Math.min(st.fit.length, nx.mounts); AU.coin(); }
  else if (a.startsWith('nvUp:')) { const k = a.slice(5), u = NV_UP.find(x => x[0] === k), c = nvUpCost(u[5], st[k] | 0); if (RUN.coins < c) return; RUN.coins -= c; st[k] = (st[k] | 0) + 1; AU.coin(); }
  else if (a === 'nvArc') { const lv = st.arc | 0; if (lv >= NV_ARCS.length - 1) return; const c = nvUpCost(450, lv * 1.3); if (RUN.coins < c) return; RUN.coins -= c; st.arc = lv + 1; AU.coin(); }
  else if (a.startsWith('nvFit:')) { const [, i, k] = a.split(':'), c = NV_W[k].cost; if (RUN.coins < c) return; RUN.coins -= c; st.fit[+i] = k; AU.coin(); }
  else if (a.startsWith('nvTg:')) { const k = a.slice(5); if (NV_TG[k]) st.tgt = k; AU.ui(); }
  else if (a.startsWith('nvRm:')) { st.fit[+a.slice(5)] = null; AU.ui(); }
  persist(); if (typeof saveRun === 'function') try { saveRun(); } catch (e) { } renderHarbour();
}
if ($('#harbourBody')) $('#harbourBody').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; harbourAct(b.dataset.a); });
if ($('#hbSail')) $('#hbSail').onclick = () => { if (!RUN) return; AU.ui(); RUN.useJet = true; RUN.flyKind = 'boat'; show(null); $('#hud').classList.remove('hide'); startWave(); };
if ($('#hbBack')) $('#hbBack').onclick = () => { AU.ui(); if (NV.from === 'shop') { openShop(); return; } clearRun(); openMenu(); };
Object.assign(window.REFORT, { openHarbour, nvSpawn, nvMode, NV, nvState, nvRebuild, nvLineBlocked, nvBlocked, nvFire, nvMouseTarget, nvSeaAt });

/* dev buttons: sail straight out from the menu, or open the Harbour master with dev coins */
if ($('#mBoat')) $('#mBoat').onclick = () => { if (!DEV.on) return; AU.init(); AU.ui(); clearRun(); newRun(); RUN.weapon = 'field'; RUN.useJet = true; RUN.flyKind = 'boat'; RUN.wave = Math.max(0, (parseInt($('#mDevW') && $('#mDevW').value) || DEV.wave || 1) - 1); buildBase(RUN.tier, false); show(null); $('#hud').classList.remove('hide'); startWave(); };
if ($('#mHarb')) $('#mHarb').onclick = () => { if (!DEV.on) return; AU.init(); AU.ui(); clearRun(); newRun(); RUN.weapon = 'field'; RUN.coins = 9999999; RUN.wave = Math.max(0, (parseInt($('#mDevW') && $('#mDevW').value) || DEV.wave || 1) - 1); buildBase(RUN.tier, false); openHarbour('menu'); };
if ($('#shopHarb')) $('#shopHarb').onclick = () => { if (!(typeof flyOpts === 'function' && flyOpts().boat)) return; AU.ui(); openHarbour('shop'); };
