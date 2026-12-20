// ================= projectile models and trails (v1.46) =================
// Detailed shells, mortar bombs, rockets, aircraft bombs and tracer rounds, plus camera-facing ribbon trails:
// rockets leave a thick billowing smoke trail behind a flickering exhaust flame, shells a faint vapour wake and
// tracer rounds a hot streak. Trails live in game time, so they hang in the air during the slow-motion bullet cam.
var PJ = {};
{
  const env = (typeof GN !== 'undefined' && GN.env) || null;
  const sm = (c, r, m, o) => std(Object.assign({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: .9 }, o || {}));
  const paintTex = (base, band) => tex(64, 128, (g) => { g.fillStyle = base; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 500; i++) { g.globalAlpha = R() * .12; g.fillStyle = R() < .5 ? '#000' : '#fff'; g.fillRect(R() * 64, R() * 128, 1, 1); } g.globalAlpha = 1; if (band) { g.fillStyle = band; g.fillRect(0, 70, 64, 10); } g.fillStyle = 'rgba(240,236,220,.7)'; g.fillRect(8, 30, 20, 3); g.fillRect(8, 36, 14, 3); }, 1, 1);
  PJ.olive = sm(0xffffff, .55, .3, { map: paintTex('#5a6040', '#d8b22a') });
  PJ.oliveM = sm(0xffffff, .6, .25, { map: paintTex('#4d5536', '#d8b22a') });
  PJ.grey = sm(0xffffff, .5, .35, { map: paintTex('#7b8288', '#c9302a') });
  PJ.white = sm(0xe9e6dc, .45, .2);
  PJ.dark = sm(0x2a2d31, .4, .7);
  PJ.brass = sm(0xc9a048, .25, .95, { envMapIntensity: 1.3 });
  PJ.copper = sm(0xb8683a, .28, .95, { envMapIntensity: 1.3 });
  PJ.red = sm(0xb3241e, .45, .3);
  PJ.yellow = sm(0xd9b02a, .5, .2);
  PJ.glowO = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  PJ.glowY = new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
  PJ.glowR = new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false });
  // geometry helpers: a lathe along +z and a fin plate
  const lz = (pts, seg = 18) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(.0005, p[0]), p[1])), seg); g.rotateX(Math.PI / 2); return g; };
  const fin = (h, l, t, sweep) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(l, 0); s.lineTo(l - sweep, h); s.lineTo(l - sweep - l * .35, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); g.rotateY(-Math.PI / 2); return g; };
  const add = (grp, geo, mat, x = 0, y = 0, z = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; grp.add(m); return m; };
  // ---- artillery shell (field gun and cannon turret): ogive nose, fuze, copper driving band, boat tail ----
  const shellBody = lz([[.0, -.42], [.1, -.42], [.13, -.36], [.13, .06], [.12, .2], [.095, .32], [.06, .41], [.035, .45]]);
  const shellFuze = lz([[.036, .445], [.03, .5], [.016, .55], [0, .565]], 12);
  const shellBand = lz([[.137, -.3], [.137, -.22]], 18);
  const shellBase = new THREE.CircleGeometry(.1, 14); shellBase.rotateY(Math.PI); shellBase.translate(0, 0, -.42);
  PJ.shell = () => { const g = new THREE.Group(); add(g, shellBody, PJ.olive); add(g, shellFuze, PJ.brass); add(g, shellBand, PJ.copper); add(g, shellBase, PJ.dark); return g; };
  // ---- mortar bomb: teardrop body, tail boom with fins, fuze ----
  const mbBody = lz([[0, -.15], [.09, -.12], [.17, .05], [.18, .2], [.15, .38], [.09, .5], [.04, .56]]);
  const mbFuze = lz([[.042, .555], [.036, .62], [.02, .66], [0, .67]], 12);
  const mbBoom = lz([[.05, -.6], [.05, -.13]], 10);
  const mbFin = fin(.17, .3, .012, .05);
  PJ.mortar = () => { const g = new THREE.Group(); add(g, mbBody, PJ.oliveM); add(g, mbFuze, PJ.brass); add(g, mbBoom, PJ.dark); for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(mbFin, PJ.dark); f.rotation.z = i / 6 * TAU; f.position.z = -.6; g.add(f); } return g; };
  // ---- rocket: slim body, nose cone, canards, tail fins, nozzle and a flickering exhaust flame ----
  const rkBody = lz([[.0, -.5], [.055, -.5], [.06, -.46], [.06, .3], [.045, .42], [.02, .5], [0, .52]], 14);
  const rkBand = lz([[.062, .18], [.062, .25]], 14);
  const rkNoz = lz([[.03, -.5], [.045, -.58], [.05, -.6], [.035, -.6], [.022, -.52]], 12);
  const rkFin = fin(.12, .17, .008, .06), rkCan = fin(.06, .07, .006, .025);
  const flameG = new THREE.ConeGeometry(.045, .5, 10, 1, true); flameG.rotateX(-Math.PI / 2); flameG.translate(0, 0, -.85);
  const flameC = new THREE.ConeGeometry(.025, .26, 8, 1, true); flameC.rotateX(-Math.PI / 2); flameC.translate(0, 0, -.73);
  PJ.rocket = () => {
    const g = new THREE.Group(); add(g, rkBody, PJ.white); add(g, rkBand, PJ.red); add(g, rkNoz, PJ.dark);
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(rkFin, PJ.dark); f.rotation.z = i / 4 * TAU + Math.PI / 4; f.position.z = -.5; g.add(f); }
    for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(rkCan, PJ.dark); f.rotation.z = i / 4 * TAU + Math.PI / 4; f.position.z = .22; g.add(f); }
    const fl = add(g, flameG, PJ.glowO), fc = add(g, flameC, PJ.glowY); g.userData.flame = [fl, fc];
    return g;
  };
  // ---- aircraft bomb: long body, ogive nose, box fin tail ----
  const abBody = lz([[0, -.7], [.12, -.6], [.2, -.3], [.22, .25], [.18, .55], [.09, .75], [0, .8]]);
  const abFin = new THREE.BoxGeometry(.02, .24, .34);
  PJ.bomb = () => { const g = new THREE.Group(); add(g, abBody, PJ.oliveM); for (let i = 0; i < 4; i++) { const w = new THREE.Group(); w.rotation.z = i / 4 * TAU; const f = new THREE.Mesh(abFin, PJ.dark); f.position.set(0, .2, -.76); w.add(f); g.add(w); } add(g, lz([[.23, -.95], [.23, -.85]], 16), PJ.dark); g.scale.setScalar(1.15); return g; };
  // ---- tracer round for the critical bullet cam: copper bullet with a burning tracer base ----
  const buBody = lz([[0, -.16], [.05, -.16], [.055, -.12], [.055, .02], [.045, .1], [.025, .17], [0, .2]], 14);
  const buBase = new THREE.SphereGeometry(.03, 10, 6); buBase.scale(1, 1, 1.5); buBase.translate(0, 0, -.17);
  const buHalo = new THREE.SphereGeometry(.045, 10, 6); buHalo.scale(1, 1, 2.6); buHalo.translate(0, 0, -.26);
  PJ.bullet = () => { const g = new THREE.Group(); add(g, buBody, PJ.copper); add(g, buBase, PJ.glowY); const h = add(g, buHalo, PJ.glowR); g.userData.flame = [h]; g.scale.setScalar(2.4); return g; };
}

// ================= ribbon trails =================
var TRAILS = [];
var trailTex = tex(64, 256, (g) => {
  // soft across the width, lumpy along the length
  for (let x = 0; x < 64; x++) { const e = Math.sin(x / 63 * Math.PI); g.fillStyle = `rgba(255,255,255,${(e * e).toFixed(3)})`; g.fillRect(x, 0, 1, 256); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 160; i++) { const r = 4 + R() * 14, x = R() * 64, y = R() * 256, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
}, 1, 1, false);
var TRAIL_T = {
  smoke: { life: 2.6, w0: .35, w1: 2.6, c: [.86, .86, .84], a: .62, add: false, step: .35 },
  wake: { life: .8, w0: .12, w1: .7, c: [.92, .93, .95], a: .28, add: false, step: .5 },
  hot: { life: .25, w0: .09, w1: .05, c: [1, .62, .25], a: .95, add: true, step: .3 },
  tracer: { life: .32, w0: .08, w1: .03, c: [1, .55, .2], a: 1, add: true, step: .25 },
};
class Trail {
  constructor(type, owner) {
    const T = TRAIL_T[type]; this.T = T; this.owner = owner; this.pts = []; this.dead = false; this.N = 90; this.vlen = 0;
    const g = new THREE.BufferGeometry(), n = this.N * 2;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2).setUsage(THREE.DynamicDrawUsage));
    const idx = []; for (let i = 0; i < this.N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(idx);
    this.mat = new THREE.MeshBasicMaterial({ map: trailTex, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: T.add ? THREE.AdditiveBlending : THREE.NormalBlending, fog: true });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; scene.add(this.mesh);
    TRAILS.push(this);
  }
  push(p, t) {
    const L = this.pts[this.pts.length - 1];
    if (L) { const d = L.p.distanceTo(p); if (d < this.T.step) { L.p.copy(p); L.t = t; return; } this.vlen += d; }
    this.pts.push({ p: p.clone(), t, v: this.vlen, s: .8 + R() * .4 }); if (this.pts.length > this.N) this.pts.shift();
  }
  update(t) {
    const T = this.T; while (this.pts.length && t - this.pts[0].t > T.life) this.pts.shift();
    const n = this.pts.length, pos = this.mesh.geometry.attributes.position, col = this.mesh.geometry.attributes.color, uv = this.mesh.geometry.attributes.uv;
    if (n < 2) { this.mesh.visible = false; return; } this.mesh.visible = true;
    const cp = camera.position, tan = _tv1, side = _tv2, view = _tv3;
    for (let i = 0; i < this.N; i++) {
      const k = Math.min(i, n - 1), P = this.pts[k], a = this.pts[Math.max(0, k - 1)].p, b = this.pts[Math.min(n - 1, k + 1)].p;
      tan.subVectors(b, a); if (tan.lengthSq() < 1e-8) tan.set(0, 0, 1); tan.normalize(); view.subVectors(cp, P.p).normalize(); side.crossVectors(tan, view); if (side.lengthSq() < 1e-8) side.set(1, 0, 0); side.normalize();
      const age = clamp((t - P.t) / T.life, 0, 1), head = k === n - 1 ? 0 : 1, w = lerp(T.w0, T.w1, Math.sqrt(age)) * P.s * (k >= n - 2 ? .5 : 1);
      const al = T.a * (1 - age) * (1 - age) * head * (i < n ? 1 : 0) * Math.min(1, k / 2);
      for (const s of [0, 1]) { const j = i * 2 + s, sg = s ? 1 : -1; pos.setXYZ(j, P.p.x + side.x * w * sg, P.p.y + side.y * w * sg + (T.add ? 0 : age * .8), P.p.z + side.z * w * sg); col.setXYZ(j, T.c[0], T.c[1], T.c[2]); col.setW(j, al); uv.setXY(j, s, P.v / 6); }
    }
    pos.needsUpdate = col.needsUpdate = uv.needsUpdate = true;
  }
}
var _tv1 = new THREE.Vector3(), _tv2 = new THREE.Vector3(), _tv3 = new THREE.Vector3();
// which trails a projectile gets
function pjTrails(p) {
  if (p.trs) return p.trs;
  const k = p.k, m = p.m; p.trs = [];
  if (p.lite) return p.trs;
  if (k === 'rocket' || (k === 'shell' && p.orient)) { p.trs.push(new Trail('smoke', p), new Trail('hot', p)); }
  else if (k === 'kcb') { p.trs.push(new Trail('tracer', p), new Trail('wake', p)); }
  else if ((k === 'shell' || k === 'cshell' || k === 'gshell') && !p.spin) { p.trs.push(new Trail('wake', p)); if (p.kc) p.trs.push(new Trail('hot', p)); }
  return p.trs;
}
// called every frame from updateProj with game time
function updateTrails(dt) {
  if (!TRAILS || !TRAIL_T) return;
  const t = GAME.time || 0;
  for (const p of PROJ) {
    if (!p.m || !p.m.visible || p.k === 'torp' || p.k === 'sub' || p.k === 'jet' || p.k === 'ajet' || p.k === 'chop') continue;
    for (const tr of pjTrails(p)) tr.push(p.m.position, t);
    const fl = p.m.userData && p.m.userData.flame; if (fl) for (const f of fl) { const s = .75 + R() * .5; f.scale.set(1 + R() * .3, 1 + R() * .3, s); }
  }
  for (let i = TRAILS.length - 1; i >= 0; i--) {
    const tr = TRAILS[i]; if (!tr.dead && !PROJ.includes(tr.owner)) tr.dead = true;
    tr.update(t);
    if (tr.dead && tr.pts.length < 2) { scene.remove(tr.mesh); tr.mesh.geometry.dispose(); tr.mat.dispose(); TRAILS.splice(i, 1); }
  }
}
// point a projectile model along its flight
var _pjPrev = new THREE.Vector3();
function pjAim(p, prevX, prevY, prevZ) { const q = p.m.position; if (Math.abs(q.x - prevX) + Math.abs(q.y - prevY) + Math.abs(q.z - prevZ) < 1e-5) return; _pjPrev.set(q.x * 2 - prevX, q.y * 2 - prevY, q.z * 2 - prevZ); p.m.lookAt(_pjPrev); }

/* ---- contact test: does a segment (last frame to this frame, plus the nose) touch a live boat's hull? ---- */
var _pjRc = null, _pjPrev = new THREE.Vector3(), _pjDir = new THREE.Vector3();
function pjHitBoat(a, b, nose) {
  if (!_pjRc) { _pjRc = new THREE.Raycaster(); _pjRc.camera = camera; }
  _pjDir.subVectors(b, a); const len = _pjDir.length(); if (len < 1e-5) return null; _pjDir.divideScalar(len);
  let best = null, bd = len + nose;
  for (const bt of boats) {
    if (bt.dead || (bt.state !== 'go' && bt.state !== 'retreat' && bt.state !== 'cross')) continue;
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    if (Math.hypot(bt.x - mx, bt.z - mz) > bt.r * 1.3 + len / 2 + nose + 2) continue;
    if (Math.min(a.y, b.y) > 14) continue;
    bt.g.updateMatrixWorld(true); _pjRc.set(a, _pjDir); _pjRc.near = 0; _pjRc.far = bd;
    const hs = _pjRc.intersectObject(bt.g, true);
    for (const h of hs) { if (!h.object.isMesh || !h.object.visible) continue; if (h.distance < bd) { bd = h.distance; best = { pt: h.point.clone(), dir: _pjDir.clone(), boat: bt }; } break; }
  }
  return best;
}
