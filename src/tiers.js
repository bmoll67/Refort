// ================= twenty more fortress tiers beyond Castle Refort =================
// Each tier keeps everything below it and adds a new layer of history: moat and barbican, concentric walls,
// Tudor artillery lobes, star-fort outworks, Martello towers, a brick redoubt, a Victorian granite battery,
// a lighthouse, concrete coastal guns, radar masts, a cathedral, a palace with a working clock, a walled town,
// a great donjon, ironclad cupolas, a dreadnought turret, an airship harbour, an energy shield, Britannia,
// and finally gold.
// Big surfaces use world-scaled UVs (so stone, brick and concrete keep a true size) and are merged per material.
const TX2 = {};
{
  const fine = (w, h, k, fn) => tex(w * k, h * k, g => { g.scale(k, k); fn(g, w, h); }); // drawn at k times the size, so it stays sharp close up
  // a clock dial, a rose window and a stone-mullioned lancet
  TX2.clock = fine(256, 256, 4, (g, w, h) => {
    const c = w / 2; g.fillStyle = '#1d2433'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2ead2'; g.beginPath(); g.arc(c, c, c - 8, 0, TAU); g.fill();
    g.strokeStyle = '#b8902e'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 26px Georgia,serif';
    const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; g.fillText(RN[i], c + Math.cos(a) * (c - 36), c + Math.sin(a) * (c - 36)); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.fillRect(c + Math.cos(a) * (c - 16) - 1.5, c + Math.sin(a) * (c - 16) - 1.5, 3, 3); }
    g.strokeStyle = '#b8902e'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, c * .45, 0, TAU); g.stroke();
  });
  TX2.rose = fine(256, 256, 2, (g, w, h) => {
    const c = w / 2; g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h);
    const cols = ['#2a4fa8', '#b0262c', '#d9a72e', '#2e7a46', '#6a2a8a'];
    for (let ring = 3; ring >= 0; ring--) { const n = 8 + ring * 4, r0 = 18 + ring * 26; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; g.fillStyle = cols[(i + ring) % cols.length]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r0 + 24, a0 + .03, a1 - .03); g.fill(); } }
    g.strokeStyle = '#d8d0bd'; g.lineWidth = 5; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * 124, c + Math.sin(a) * 124); g.stroke(); }
    for (const r of [20, 46, 72, 98, 124]) { g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(c, c, 126, 0, TAU); g.fill();
  });
  TX2.lancet = fine(64, 160, 4, (g, w, h) => { g.fillStyle = '#1e2a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = ['#2a4fa8', '#b0262c', '#d9a72e', '#2e7a46'][i % 4]; g.globalAlpha = .5; g.fillRect((i % 4) * 16, Math.floor(i / 4) * 16, 15, 15); } g.globalAlpha = 1; g.strokeStyle = '#8a8478'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); for (let y = 30; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
}
const tinted = (m, col, o = {}) => { const n = m.clone(); n.color.set(col); n.userData.ts = m.userData.ts; for (const k in o) n[k] = o[k]; return fortify(n, { w: o.wear == null ? .7 : o.wear }); };
const M2 = {
  ashlar: FS.ash, rag: FS.rag, brick: FS.brick, concrete: FS.concrete, camo: FS.camo, granite: FS.granite, render: FS.render, patina: FS.patina, steel: FS.steel, shield: FS.gunshield, gravel: FS.gravel,
  cobble: FS.cobble, lead: FS.lead, slate: FS.slate, tile: FS.tile, wood: FS.oak, grass: FS.turf, white: tinted(FS.render, 0xffffff), stucco: tinted(FS.ash, 0xf2ece0), red: tinted(FS.render, 0xc23a34), iron: MT.iron, gold: MT.gold, dark: MT.dark,
  bronze: std({ color: 0xc9a050, roughness: .32, metalness: .9 }), glass: std({ color: 0x9fd0ff, emissive: 0xffe9a8, emissiveIntensity: .7, roughness: .1, metalness: .2, transparent: true, opacity: .75 }),
  blackIron: tinted(FS.gunshield, 0x8a8f96, { wear: .2 }), water: new THREE.MeshStandardMaterial({ color: 0x20413c, normalMap: null, roughness: .07, metalness: .25 }),
  clock: std({ map: TX2.clock, roughness: .5 }), rose: std({ map: TX2.rose, emissive: 0x332211, roughness: .4, transparent: true, alphaTest: .5 }), lancet: std({ map: TX2.lancet, roughness: .3, emissive: 0x181410 }),
};
M2.water.userData.ts = 5;
{ /* ripples for the moat: a tiling normal map that drifts slowly */
  const N = 256, d = new Uint8Array(N * N * 4), W = []; for (let i = 0; i < 14; i++) W.push([ri(-7, 7), ri(-7, 7), R() * TAU]); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let dx = 0, dy = 0; for (const [a, b, p] of W) { const c = Math.cos((a * x + b * y) / N * TAU + p); dx += a * c; dy += b * c; } const k = (y * N + x) * 4; d[k] = clamp(128 + dx * 2.2, 0, 255); d[k + 1] = clamp(128 + dy * 2.2, 0, 255); d[k + 2] = 235; d[k + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; M2.water.normalMap = t; M2.water.normalScale.setScalar(.35); fortify(M2.water, { w: 0 });
}
/* polished metal and water need something to reflect: the soft sky the gun models use (guns.js), handed over the first time a fort is built */
function fortEnv() { if (M2.env || typeof GN === 'undefined' || !GN || !GN.env) return; M2.env = true; for (const [m, k] of [[M2.steel, .7], [M2.shield, .8], [M2.blackIron, .8], [M2.bronze, 1], [MT.gold, .9], [M2.water, .9], [M2.lead, .4], [M2.patina, .35], [MT.pane, .9], [MT.iron, .5], [FS.slate, .18]]) { m.envMap = GN.env; m.envMapIntensity = k; m.needsUpdate = true; } }
// ---------- a merger that keeps world-scaled UVs ----------
class Merger {
  constructor() { this.b = new Map(); }
  push(mat, g, m4) { let a = this.b.get(mat); if (!a) this.b.set(mat, a = []); const n = g.index ? g.toNonIndexed() : g; if (n !== g) g.dispose(); if (m4) n.applyMatrix4(m4); a.push(n); return n; }
  build() {
    const out = new THREE.Group();
    for (const [mat, gs] of this.b) {
      let n = 0; for (const g of gs) n += g.attributes.position.count;
      const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let o = 0;
      for (const g of gs) { P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, o * 2); o += g.attributes.position.count; g.dispose(); }
      const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(P, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); mg.setAttribute('uv', new THREE.BufferAttribute(U, 2)); mg.computeBoundingSphere();
      const m = new THREE.Mesh(mg, mat); m.castShadow = true; m.receiveShadow = true; m.userData.own = true; out.add(m);
    }
    return out;
  }
}
const _tm = new THREE.Matrix4(), _tq = new THREE.Quaternion(), _te = new THREE.Euler(), _tv = new THREE.Vector3(), _ts = new THREE.Vector3(1, 1, 1);
const TM = (x, y, z, rx = 0, ry = 0, rz = 0) => _tm.compose(_tv.set(x, y, z), _tq.setFromEuler(_te.set(rx, ry, rz, 'YXZ')), _ts.set(1, 1, 1));
function uvMul(g, su, sv) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); return g; }
// box with texture at its true size (ts = world units per texture tile)
function mbox(M, mat, x, y, z, sx, sy, sz, ry = 0, ts = 2.4, rx = 0, rz = 0) {
  ts = tileSize(mat, ts);
  const g = new THREE.BoxGeometry(sx, sy, sz), u = g.attributes.uv, f = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let i = 0; i < 24; i++) { const s = f[i >> 2]; u.setXY(i, u.getX(i) * s[0] / ts, u.getY(i) * s[1] / ts); }
  return M.push(mat, g, TM(x, y, z, rx, ry, rz));
}
function mcyl(M, mat, x, y, z, rt, rb, h, seg = 24, ts = 2.4, o = {}) {
  ts = tileSize(mat, ts);
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, o.hs || 1, !!o.open, o.t0 || 0, o.tl || TAU); uvMul(g, Math.round(TAU * Math.max(rt, rb) / ts) || 1, h / ts);
  return M.push(mat, g, TM(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0));
}
function mcone(M, mat, x, y, z, r, h, seg = 16, ts = 2, ry = 0) { ts = tileSize(mat, ts); const g = new THREE.ConeGeometry(r, h, seg); uvMul(g, Math.round(TAU * r / ts) || 1, h / ts); return M.push(mat, g, TM(x, y, z, 0, ry, 0)); }
function mlathe(M, mat, pts, x, y, z, seg = 32, ts = 2.4, ry = 0) {
  ts = tileSize(mat, ts);
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const R0 = Math.max(...pts.map(p => p[0])), g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); uvMul(g, Math.round(TAU * R0 / ts) || 1, L / ts);
  return M.push(mat, g, TM(x, y, z, 0, ry, 0));
}
function msph(M, mat, x, y, z, sx, sy, sz, seg = 20, part) { const g = part ? new THREE.SphereGeometry(1, seg, seg >> 1, 0, TAU, 0, part) : new THREE.SphereGeometry(1, seg, seg >> 1); g.scale(sx, sy, sz); return M.push(mat, g, TM(x, y, z)); }
// a strut from a to b
function mseg(M, mat, a, b, r, seg = 5) { const d = _tv.subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, seg); g.translate(0, L / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); return M.push(mat, g); }
// prism roof (ridge along z before rotation)
function mroof(M, mat, x, y, z, w, l, h, ry = 0, ts = 2) {
  ts = tileSize(mat, ts); const c = Math.cos(ry), n = Math.sin(ry), P = (u, yy, v) => [x + c * u + n * v, y + yy, z - n * u + c * v], sl = Math.hypot(w / 2, h) / ts, q = [], a = -w / 2, b = w / 2, e = l / 2;
  q.push([[P(b, 0, e), P(b, 0, -e), P(0, h, -e), P(0, h, e)], [[0, 0], [l / ts, 0], [l / ts, sl], [0, sl]]], [[P(a, 0, -e), P(a, 0, e), P(0, h, e), P(0, h, -e)], [[0, 0], [l / ts, 0], [l / ts, sl], [0, sl]]]);
  q.push([[P(a, 0, e), P(b, 0, e), P(0, h, e), P(0, h, e)], [[0, 0], [w / ts, 0], [w / ts / 2, h / ts], [w / ts / 2, h / ts]]], [[P(b, 0, -e), P(a, 0, -e), P(0, h, -e), P(0, h, -e)], [[0, 0], [w / ts, 0], [w / ts / 2, h / ts], [w / ts / 2, h / ts]]], [[P(a, 0, -e), P(b, 0, -e), P(b, 0, e), P(a, 0, e)], [[0, 0], [w / ts, 0], [w / ts, l / ts], [0, l / ts]]]);
  return mquads(M, mat, q);
}
function mhip(M, mat, x, y, z, w, l, h, ts = 2) { // hipped roof: a ridge along the longer side, or a point when it is square
  ts = tileSize(mat, ts); const a = w / 2, b = l / 2, r = Math.max(0, a - b), t = Math.max(0, b - a), P = (u, yy, v) => [x + u, y + yy, z + v], sx = Math.hypot(a - r, h) / ts, sz = Math.hypot(b - t, h) / ts, W = w / ts, L = l / ts, R1 = r / ts, T1 = t / ts;
  return mquads(M, mat, [[[P(-a, 0, b), P(a, 0, b), P(r, h, t), P(-r, h, t)], [[0, 0], [W, 0], [W / 2 + R1, sz], [W / 2 - R1, sz]]], [[P(a, 0, -b), P(-a, 0, -b), P(-r, h, -t), P(r, h, -t)], [[0, 0], [W, 0], [W / 2 + R1, sz], [W / 2 - R1, sz]]],
    [[P(a, 0, b), P(a, 0, -b), P(r, h, -t), P(r, h, t)], [[0, 0], [L, 0], [L / 2 + T1, sx], [L / 2 - T1, sx]]], [[P(-a, 0, -b), P(-a, 0, b), P(-r, h, t), P(-r, h, -t)], [[0, 0], [L, 0], [L / 2 + T1, sx], [L / 2 - T1, sx]]]]);
}
// merlons along a straight run of wall top
function merlons(k, x1, z1, x2, z2, y, th, col = 0xd8d0be, mat = MT.stone, step = 1.35) {
  const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(x2 - x1, z2 - z1);
  for (let s = step / 2; s < len; s += step) { const t = s / len; k.box(mat, lerp(x1, x2, t), y + .45, lerp(z1, z2, t), th, .9, step * .55, ry, col); }
}
// a wall slab between two points with world-scaled texture
function mwall(M, mat, x1, z1, x2, z2, y0, h, th, ts = 2.4) { const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(x2 - x1, z2 - z1); return mbox(M, mat, (x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2, th, h, len, ry, ts); }
// windows on a facade that faces direction ry (0 = +z). Picks the camera side automatically when asked.
function windows(k, cx, cz, ry, half, out, y0, rows, cols, o = {}) {
  const nx = Math.sin(ry), nz = Math.cos(ry), tx = Math.cos(ry), tz = -Math.sin(ry), w = o.w || .7, h = o.h || 1.3;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const u = cols > 1 ? -half + (c + .5) * (2 * half / cols) : 0, y = y0 + r * (o.dy || 2.6);
    const px = cx + nx * out + tx * u, pz = cz + nz * out + tz * u;
    k.box(o.mat || MT.pane, px, y, pz, w, h, .06, ry, o.col || 0xffffff);
    if (o.lit && srnd() < o.lit) k.box(MT.glow, px + nx * .01, y, pz + nz * .01, w * .8, h * .85, .04, ry);
    k.box(MT.stone, px + nx * .05, y - h / 2 - .08, pz + nz * .05, w + .25, .12, .18, ry, o.sill || 0xcfc4aa);
    if (o.lintel !== false) k.box(MT.stone, px + nx * .05, y + h / 2 + .1, pz + nz * .05, w + .2, .18, .14, ry, o.sill || 0xcfc4aa);
    if (o.pane) { for (const s of [-1, 1]) k.box(MT.stone, px + nx * .04 + tx * s * w * .5, y, pz + nz * .04 + tz * s * w * .5, .07, h, .07, ry, 0xf2efe8); for (const f of [-.24, .34]) k.box(MT.stone, px + nx * .04, y + h * f, pz + nz * .04, w, .035, .04, ry, 0xf2efe8); k.box(MT.stone, px + nx * .04, y, pz + nz * .04, .05, h, .05, ry, 0xf2efe8); k.box(MT.stone, px + nx * .04, y + h * .1, pz + nz * .04, w, .05, .05, ry, 0xf2efe8); }
  }
}
// lattice mast: four tapering legs with X bracing per panel
function lattice(M, mat, x, z, y0, h, w0, w1, panels, r = .07) {
  const P = (i, lv) => { const t = lv / panels, w = lerp(w0, w1, t) / 2, s = [[-1, -1], [1, -1], [1, 1], [-1, 1]][i]; return new THREE.Vector3(x + s[0] * w, y0 + h * t, z + s[1] * w); };
  for (let i = 0; i < 4; i++) for (let lv = 0; lv < panels; lv++) {
    mseg(M, mat, P(i, lv), P(i, lv + 1), r * 1.6);
    const j = (i + 1) % 4; mseg(M, mat, P(i, lv), P(j, lv + 1), r); mseg(M, mat, P(j, lv), P(i, lv + 1), r); mseg(M, mat, P(i, lv + 1), P(j, lv + 1), r);
  }
}
const dyn = f => { BASE.dyn.push(f); };
const aimYaw = (x, z, fb) => (typeof AIM !== 'undefined' && AIM.has) ? Math.atan2(AIM.x - x, AIM.z - z) : fb;

// ---------- individual structures ----------
function moat(k, M) { // a U round three sides: still water between dressed kerbs, with reeds and lilies
  const a = -23.5, b = 23.5, zn = -41.5, w = 1.5, zw = -13, ze = -12.4; // centre lines, half width, and where the west and east arms stop
  mbox(M, M2.water, (a + b) / 2, Y + .07, zn, b - a + w * 2, .1, w * 2); mbox(M, M2.water, a, Y + .07, (zw + zn + w) / 2, w * 2, .1, zw - zn - w); mbox(M, M2.water, b, Y + .07, (ze + zn + w) / 2, w * 2, .1, ze - zn - w);
  const kerb = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1), nx = -(z2 - z1) / L, nz = (x2 - x1) / L; mrun(M, M2.ashlar, x1, z1, x2, z2, nx, nz, [[.32, Y], [.32, Y + .34], [.4, Y + .38], [.4, Y + .5], [-.4, Y + .5], [-.4, Y + .38], [-.32, Y + .34], [-.32, Y]], { caps: true }); };
  const e = w + .3; kerb(a - e, zw + .3, a - e, zn - e - .4); kerb(a - e - .4, zn - e, b + e + .4, zn - e); kerb(b + e, zn - e - .4, b + e, ze + .3); kerb(a + e, zw + .3, a + e, zn + e - .4); kerb(a + e - .4, zn + e, b - e + .4, zn + e); kerb(b - e, zn + e - .4, b - e, ze + .3); kerb(a - e, zw, a + e, zw); kerb(b - e, ze, b + e, ze);
  for (const [x1, z1, x2, z2] of [[a, zw - 1, a, zn], [a, zn, b, zn], [b, zn, b, -25], [b, -18, b, ze - 1]]) { const L = Math.hypot(x2 - x1, z2 - z1), nx = Math.abs(z2 - z1) / L, nz = Math.abs(x2 - x1) / L;
    for (let i = 0; i < L / 2.2; i++) { const t = srnd(), s = srnd() < .5 ? -1 : 1, px = lerp(x1, x2, t) + nx * s * (w - .25), pz = lerp(z1, z2, t) + nz * s * (w - .25); for (let j = 0; j < 5; j++) { const h = .6 + srnd() * .6, qx = px + srr(-.25, .25), qz = pz + srr(-.25, .25); k.add(G.cone, MT.cloth, qx, Y + .1 + h / 2, qz, .05, h, .05, srr(-.18, .18), 0, srr(-.18, .18), 0x6f8a3a); if (j < 2) k.add(G.cyl, MT.cloth, qx, Y + .1 + h, qz, .07, .2, .07, 0, 0, 0, 0x5a3d22); } }
    for (let i = 0; i < L / 2.6; i++) { const t = srnd(), px = lerp(x1, x2, t) + nx * srr(-1, 1), pz = lerp(z1, z2, t) + nz * srr(-1, 1), r = srr(.34, .6); k.add(G.cyl, MT.cloth, px, Y + .135, pz, r, .02, r, 0, 0, 0, 0x4f7a32); if (srnd() < .3) k.add(G.cone, MT.cloth, px, Y + .2, pz, .2, .14, .2, Math.PI, 0, 0, 0xf6e4ee); } }
  dyn((t, dt) => { M2.water.normalMap.offset.set(t * .012 % 1, t * .007 % 1); });
}
/* a smooth-bore cannon on a wooden garrison carriage. y is the floor it stands on, ry the way it points */
function shipGun(k, M, x, y, z, ry, s = 1) {
  const c = Math.cos(ry), n = Math.sin(ry), P = (u, v) => [x + (c * u + n * v) * s, z + (-n * u + c * v) * s], q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.05, ry, 0, 'YXZ')), g = new THREE.LatheGeometry([[0, -1.12], [.07, -1.1], [.09, -1.02], [.05, -.97], [.2, -.9], [.22, -.84], [.2, -.8], [.185, -.3], [.2, -.27], [.2, -.2], [.17, -.17], [.125, 1.05], [.15, 1.12], [.165, 1.2], [.13, 1.25], [.07, 1.25], [.07, 1]].map(p => new THREE.Vector2(p[0], p[1])), 14);
  g.rotateX(Math.PI / 2); g.scale(s, s, s); g.applyQuaternion(q); g.translate(x, y + .78 * s, z); M.push(M2.blackIron, g);
  for (const sd of [-1, 1]) { const a = P(sd * .27, -.35), b = P(sd * .27, -.62); k.add(G.box, MT.wood, a[0], y + .46 * s, a[1], .1 * s, .44 * s, 1.1 * s, 0, ry, 0, 0x7a5a40); k.add(G.box, MT.wood, b[0], y + .34 * s, b[1], .1 * s, .24 * s, .7 * s, 0, ry, 0, 0x7a5a40); for (const v of [-.78, .02]) { const w = P(sd * .4, v); k.add(G.cyl, MT.wood, w[0], y + .17 * s, w[1], .34 * s, .12 * s, .34 * s, 0, ry, Math.PI / 2, 0x6a4c34); } }
}
function artilleryLobe(k, M, x, z, r, h) { // Tudor device-fort bastion: battered base, a gun gallery in the wall and a rounded parapet to throw off shot
  mrev(M, M2.ashlar, x, z, [[r + .75, Y], [r + .75, Y + .35], [r + .3, Y + h * .4]]); mrev(M, M2.rag, x, z, [[r + .3, Y + h * .4], [r + .12, Y + h * .92]]);
  mrev(M, M2.ashlar, x, z, [[r + .12, Y + h * .92], [r + .26, Y + h * .95], [r + .26, Y + h * 1.02], [r + .16, Y + h * 1.04], [r + .2, Y + h + .42], [r + .02, Y + h + .68], [r - .32, Y + h + .82], [r - .66, Y + h + .74], [r - .82, Y + h + .5], [r - .86, Y + h + .3]]); mrev(M, FS.flag, x, z, [[r - .8, Y + h + .32], [0, Y + h + .32]], { v: 0 });
  for (let i = 0; i < 5; i++) { const a = -1.3 + i / 4 * 2.6, s = Math.sin(a), c = Math.cos(a), R0 = r + .24, y = Y + h * .62; // splayed ports with a dressed frame, each with its gun run out
    k.box(MT.dark, x + s * (R0 - .02), y, z + c * (R0 - .02), .82, .62, .14, a); k.box(MT.stone, x + s * (R0 + .02), y + .4, z + c * (R0 + .02), 1.16, .22, .24, a, 0xcfc4aa); k.box(MT.stone, x + s * (R0 + .04), y - .38, z + c * (R0 + .04), 1.16, .18, .3, a, 0xc3b79b); for (const e of [-1, 1]) k.box(MT.stone, x + s * R0 + c * e * .5, y, z + c * R0 - s * e * .5, .2, .62, .22, a, 0xcabfa4);
    const g = new THREE.CylinderGeometry(.11, .15, 1.1, 12); g.rotateX(Math.PI / 2); g.rotateY(a); g.translate(x + s * (R0 + .35), y - .02, z + c * (R0 + .35)); M.push(M2.blackIron, g); const f = new THREE.CylinderGeometry(.15, .15, .1, 12); f.rotateX(Math.PI / 2); f.rotateY(a); f.translate(x + s * (R0 + .86), y - .02, z + c * (R0 + .86)); M.push(M2.blackIron, f); }
  gunDrum(k, x, z, Y + h + .32, 1.55, 1);
}
function ravelin(k, M, x, z, ry, L, W, h, guns = 2) { // triangular outwork: a brick-coped stone scarp, a turf rampart with an infantry step, and guns behind it
  const c = Math.cos(ry), n = Math.sin(ry), P = (u, v) => [x + c * u + n * v, z - n * u + c * v], T = P(0, L), A = P(W / 2, 0), B = P(-W / 2, 0), mid = [(T[0] + A[0] + B[0]) / 3, (T[1] + A[1] + B[1]) / 3];
  for (const [p, q] of [[A, T], [T, B], [B, A]]) { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); let nx = dz / l, nz = -dx / l; if (nx * (p[0] - mid[0]) + nz * (p[1] - mid[1]) < 0) { nx = -nx; nz = -nz; } const back = p === B, ux = dx / l, uz = dz / l, e = .55;
    mrun(M, M2.rag, p[0] - ux * e, p[1] - uz * e, q[0] + ux * e, q[1] + uz * e, nx, nz, [[.62, Y], [.1, Y + h - .5]]); mrun(M, M2.ashlar, p[0] - ux * .2, p[1] - uz * .2, q[0] + ux * .2, q[1] + uz * .2, nx, nz, [[.1, Y + h - .52], [.26, Y + h - .46], [.26, Y + h - .3], [.1, Y + h - .24], [.1, Y + h + (back ? .02 : .5)], [-.45, Y + h + (back ? .02 : .5)]]);
    if (!back) mrun(M, M2.grass, p[0], p[1], q[0], q[1], nx, nz, [[-.4, Y + h + .5], [-.9, Y + h + .46], [-1.5, Y + h + .04]]); }
  const g = Y + h; mquads(M, M2.grass, [[[[A[0], g, A[1]], [B[0], g, B[1]], [T[0], g, T[1]], [T[0], g, T[1]]].reverse(), [[0, 0], [0, 0], [W / 4, 0], [0, L / 4]]]]); for (const p of [T, A, B]) mrev(M, M2.ashlar, p[0], p[1], [[.78, Y], [.42, Y + h - .5], [.5, Y + h - .44], [.5, Y + h - .3], [.4, Y + h - .24], [.4, Y + h + .54], [0, Y + h + .6]], { seg: 10 }); // dressed at the three corners
  for (let i = 0; i < guns; i++) { const s = i % 2 ? -1 : 1, q = P(s * W * .2, L * .3), a = ry + s * Math.atan2(L, W / 2) * .92; shipGun(k, M, q[0], g + .06, q[1], a, 1.15); const d = P(s * W * .1, L * .2); if (guns > 1) shotPile(k, d[0], g, d[1], .55); }
  const b = P(0, L * .1), sx = P(0, L * .62); if (guns > 1) { mbox(M, M2.stucco, b[0], g + 1, b[1], .95, 2, .95, ry); mhip(M, M2.lead, b[0], g + 2, b[1], 1.2, 1.2, .6); k.box(MT.dark, b[0] - n * .49, g + .9, b[1] - c * .49, .5, 1.6, .02, ry); } // sentry box
  return { tip: T, c1: A, c2: B, mid };
}
function martello(k, M, x, z) { // battered drum of rendered brick, a high door facing inland, and a gun on the roof
  const h = 7; mrev(M, M2.ashlar, x, z, [[3.95, Y], [3.95, Y + .3], [3.72, Y + .5]]); mrev(M, M2.render, x, z, [[3.72, Y + .5], [3.2, Y + h - .7]]);
  mrev(M, M2.ashlar, x, z, [[3.2, Y + h - .7], [3.36, Y + h - .62], [3.36, Y + h - .42], [3.22, Y + h - .36], [3.22, Y + h + .34], [3.3, Y + h + .38], [3.3, Y + h + .52], [2.62, Y + h + .52], [2.62, Y + h - .08]]); mrev(M, FS.flag, x, z, [[2.7, Y + h - .08], [0, Y + h - .08]], { v: 0 });
  gunDrum(k, x, z, Y + h - .08, 1.6, 1.28, M2.granite); k.add(G2.torus, MT.iron, x, Y + h - .05, z, 4.7, 4.7, 1, Math.PI / 2, 0, 0); // traversing rail
  const a = Math.PI, dr = 3.38; mbox(M, M2.ashlar, x, Y + 3.75, z - dr, 1.6, 2.5, .3); k.box(MT.wood, x, Y + 3.6, z - dr - .16, 1.05, 1.95, .06, 0, 0x5e4e3c); for (const y of [3, 4.2]) k.box(MT.iron, x, Y + y, z - dr - .2, .95, .09, .03); mbox(M, M2.ashlar, x, Y + 2.5, z - dr - .3, 1.7, .16, .8);
  for (let i = 0; i < 8; i++) k.add(G.box, MT.wood, x, Y + .25 + i * .3, z - 4.5 + i * .06, .9, .06, .1, 0, 0, 0, 0x8d7a62); for (const s of [-1, 1]) mseg(M, M2.wood, new THREE.Vector3(x + s * .48, Y, z - 4.58), new THREE.Vector3(x + s * .48, Y + 2.6, z - 4.02), .05, 6);
  for (const b of [a + .9, a - .9, .7, -.7]) { const s = Math.sin(b), c = Math.cos(b), R0 = 3.4; k.box(MT.stone, x + s * R0, Y + 4.4, z + c * R0, .82, 1.25, .16, b, 0xcabfa4); k.box(MT.pane, x + s * (R0 + .07), Y + 4.4, z + c * (R0 + .07), .46, .9, .04, b); k.box(MT.iron, x + s * (R0 + .1), Y + 4.4, z + c * (R0 + .1), .04, .9, .02, b); }
}
/* Victorian sea battery: granite casemates built into the face of the cliff below the fort, with iron-shielded guns and a turret on the roof.
   It stands in front of and below every other gun, so nothing it does gets in their way */
function seaBattery(k, M, x) {
  const e = edgeZ(x), z = e + 1.2, w = 7.4, d = 6.4, top = Y - 1.7, h = 13, zf = z + d / 2;
  mbox(M, M2.granite, x, top - h / 2, z, w, h, d); for (const s of [-1, 1]) mbox(M, M2.granite, x + s * (w / 2 - .3), top - h / 2, z + .25, 1.1, h, d);
  for (const y of [-4.3, -8.4]) mrun(M, M2.ashlar, x - w / 2 - .3, z, x + w / 2 + .3, z, 0, 1, [[d / 2, top + y - .14], [d / 2 + .34, top + y - .05], [d / 2 + .34, top + y + .15], [d / 2, top + y + .22]], { caps: true });
  mbox(M, M2.ashlar, x, top + .1, z, w + .7, .3, d + .7); for (const [a, b, c, f, nx, nz] of [[-1, 1, 1, 1, 0, 1], [-1, -1, -1, 1, -1, 0], [1, -1, 1, 1, 1, 0]]) mrun(M, M2.granite, x + a * (w / 2 + .1), z + b * (d / 2 + .1), x + c * (w / 2 + .1), z + f * (d / 2 + .1), nx, nz, [[.12, top + .25], [.12, top + .68], [-.3, top + .68], [-.3, top + .25]], { caps: true });
  for (const y of [-2.5, -6.6]) for (const s of [-1, 1]) { const px = x + s * w * .23, py = top + y; // iron shields with the guns run out
    mbox(M, M2.shield, px, py, zf + .1, 2.3, 2.1, .3); mbox(M, M2.ashlar, px, py + 1.2, zf + .1, 2.9, .3, .4); k.box(MT.dark, px, py + .05, zf + .27, .9, .8, .03); for (let i = 0; i < 5; i++) for (const yy of [-.9, .9]) k.add(G.sph, MT.iron, px - .96 + i * .48, py + yy, zf + .26, .13, .13, .09);
    const g = new THREE.CylinderGeometry(.17, .25, 2, 16); g.rotateX(Math.PI / 2); g.translate(px, py + .05, zf + 1); M.push(M2.blackIron, g); }
  mbox(M, M2.steel, x, top - 11, zf + .08, 1.8, 3, .12); k.box(MT.dark, x, top - 11, zf + .15, .06, 2.8, .02);
  gunDrum(k, x, z + .7, top + .25, 1.6, 1.25, M2.granite); for (const s of [-1, 1]) { shotPile(k, x + s * 2.7, top + .25, z - 1.4, .7); k.add(G.cyl, MT.iron, x + s * 3.2, top + .7, z + 2.4, .22, .9, .22); }
  for (let i = 0; i < 5; i++) mbox(M, M2.ashlar, x, lerp(Y, top + .25, (i + .5) / 5) - .3, e - .3 - 1.9 + i * .36, 1.6, .9, .4); // steps down from the clifftop
}
/* a gun tower of board-marked concrete, as built for anti-aircraft guns: a splayed foot, slit windows, a cantilevered gun deck */
function flakTower(k, M, x, z, w, d, h, drums, mat = M2.concrete) {
  mbox(M, mat, x, Y + .5, z, w + 1, 1, d + 1); mbox(M, mat, x, Y + h / 2, z, w, h, d); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mbox(M, mat, x + a * w / 2, Y + h / 2 - .3, z + b * d / 2, .9, h - .6, .9);
  for (const [sx, sz, L, nx, nz] of [[-1, 1, w, 0, 1], [-1, -1, w, 0, -1], [-1, -1, d, -1, 0], [1, -1, d, 1, 0]]) { const hor = nx === 0, x1 = hor ? x - w / 2 - .9 : x + nx * w / 2, z1 = hor ? z + nz * d / 2 : z - d / 2 - .9, x2 = hor ? x + w / 2 + .9 : x1, z2 = hor ? z1 : z + d / 2 + .9; mrun(M, mat, x1, z1, x2, z2, nx, nz, [[0, Y + h - 1.4], [.95, Y + h - .5], [.95, Y + h + .5], [.65, Y + h + .5], [.65, Y + h - .02]], { caps: false }); }
  mbox(M, FS.concrete, x, Y + h - .1, z, w + 1.5, .2, d + 1.5);
  for (const [px, pz] of drums) gunDrum(k, px, pz, Y + h, 1.6, 1.7, FS.concrete);
  for (const a of [0, 1, 2, 3]) { const nx = Math.sin(a * Math.PI / 2), nz = Math.cos(a * Math.PI / 2), L = a % 2 ? d : w, D = a % 2 ? w : d; for (let y = 3; y < h - 2; y += 3.1) for (let s = -L / 2 + 1.5; s <= L / 2 - 1.4; s += 1.9) { const px = x + nx * (D / 2 + .01) + nz * s, pz = z + nz * (D / 2 + .01) - nx * s; k.box(MT.dark, px, Y + y, pz, 1, .34, .04, a * Math.PI / 2); k.box(MT.stone, px + nx * .1, Y + y + .26, pz + nz * .1, 1.3, .12, .26, a * Math.PI / 2, 0xa8a59c); } }
  mbox(M, M2.steel, x, Y + 1.5, z - d / 2 - .06, 1.3, 2.2, .12); for (let y = 1.6; y < h; y += .42) k.box(MT.iron, x + w / 2 + .12, Y + y, z - d * .3, .06, .05, .5); for (const s of [-1, 1]) k.box(MT.iron, x + w / 2 + .12, Y + h / 2 + .6, z - d * .3 + s * .26, .05, h - 1, .05); // door, and a ladder up the side
}
function lighthouse(k, M, x, z, h) {
  const bands = 6; mrev(M, M2.granite, x, z, [[3.7, Y], [3.7, Y + .3], [3.2, Y + 1.2], [2.55, Y + 1.24]]);
  for (let i = 0; i < bands; i++) { const y0 = 1.2 + i * (h - 1.2) / bands, y1 = y0 + (h - 1.2) / bands, r0 = lerp(2.6, 1.7, (y0 - 1.2) / (h - 1.2)), r1 = lerp(2.6, 1.7, (y1 - 1.2) / (h - 1.2)); mcyl(M, i % 2 ? M2.red : M2.white, x, Y + (y0 + y1) / 2, z, r1, r0, y1 - y0, 36, 2); }
  mcyl(M, M2.blackIron, x, Y + h + .1, z, 2.5, 2.5, .2, 36, 1); // gallery
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.add(G.cyl, MT.iron, x + Math.sin(a) * 2.4, Y + h + .7, z + Math.cos(a) * 2.4, .05, 1, .05); }
  k.add(G2.torus, MT.iron, x, Y + h + 1.2, z, 4.8, 4.8, 4.8, Math.PI / 2, 0, 0);
  mcyl(M, M2.blackIron, x, Y + h + .55, z, 1.5, 1.5, .7, 24, 1);
  mcyl(M, M2.glass, x, Y + h + 1.85, z, 1.4, 1.4, 1.9, 16, 4);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.add(G.box, MT.iron, x + Math.sin(a) * 1.42, Y + h + 1.85, z + Math.cos(a) * 1.42, .08, 1.9, .08, 0, a, 0); }
  mcone(M, M2.blackIron, x, Y + h + 3.4, z, 1.75, 1.3, 24, 1); k.add(G.sph, MT.gold, x, Y + h + 4.2, z, .5, .5, .5);
  k.add(G.cyl, MT.iron, x, Y + h + 4.8, z, .06, 1.2, .06);
  // windows spiralling up on the camera side
  for (let i = 0; i < 6; i++) { const yy = 3 + i * (h - 5) / 6, a = Math.PI + (i % 2 ? .35 : -.35), r = lerp(2.6, 1.7, (yy - 1.2) / (h - 1.2)) + .02; k.box(MT.stone, x + Math.sin(a) * r, Y + yy, z + Math.cos(a) * r, .78, 1.2, .1, a, 0xf2efe8); k.box(MT.pane, x + Math.sin(a) * (r + .05), Y + yy, z + Math.cos(a) * (r + .05), .46, .86, .04, a); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; k.add(G2.corbel, MT.stone, x + Math.sin(a) * 1.7, Y + h, z + Math.cos(a) * 1.7, .2, .6, .7, 0, a, 0, 0xe8e4da); }
  // keeper's cottage
  mbox(M, M2.white, x - 4.6, Y + 1.5, z - .5, 4.2, 3, 3.6, 0, 2); mroof(M, M2.slate, x - 4.6, Y + 3, z - .5, 3.9, 4.6, 1.6, Math.PI / 2, 2);
  windows(k, x - 4.6, z - .5, Math.PI, 1.3, 1.83, Y + 1.6, 1, 2, { w: .6, h: .9, pane: true });
  k.box(MT.wood, x - 4.6, Y + 1, z - 2.32, .8, 1.8, .06, 0, 0x2e4a6a);
  // the beam: two soft cones from the lamp, turning slowly
  const pivot = new THREE.Group(); pivot.position.set(x, Y + h + 1.85, z); k.obj(pivot);
  const bm = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .045, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (const s of [0, Math.PI]) { const cg = new THREE.ConeGeometry(3, 46, 24, 1, true); cg.translate(0, -23, 0); cg.rotateZ(Math.PI / 2); const c = new THREE.Mesh(cg, bm); c.rotation.y = s; c.position.x = 0; pivot.add(c); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(.7, 16, 10), new THREE.MeshBasicMaterial({ color: 0xfff6d0 })); pivot.add(lamp);
  dyn((t) => { pivot.rotation.y = t * .6; });
}
function coastalBattery(k, M, x) { // a wartime battery cast into the cliff edge: long guns in deep casemates, camouflage paint, and two turret positions on the roof
  const e = edgeZ(x), w = 11, d = 7, h = 13, top = Y - 1.7, z = e + 1.1, zf = z + d / 2, gy = top - 3.3, st = M2.shield;
  mbox(M, M2.camo, x, top - h / 2, z, w, h, d); for (const s of [-1, 0, 1]) mbox(M, M2.camo, x + s * (w / 2 - .4), top - h / 2 - .4, zf + .1, s ? 1.3 : .9, h, 1.2);
  mbox(M, M2.concrete, x, top + .12, z, w + .9, .5, d + .9); mbox(M, M2.camo, x, gy + 1.75, zf + .5, w - .2, .55, 1.7); // roof slab, and a canopy over the guns
  for (const [a, b, c, f, nx, nz] of [[-1, 1, 1, 1, 0, 1], [-1, -1, -1, 1, -1, 0], [1, -1, 1, 1, 1, 0]]) mrun(M, M2.camo, x + a * (w / 2 + .2), z + b * (d / 2 + .2), x + c * (w / 2 + .2), z + f * (d / 2 + .2), nx, nz, [[.22, top + .3], [.16, top + .72], [-.2, top + .72], [-.2, top + .3]], { caps: true });
  for (const s of [-1, 1]) { const px = x + s * 2.45; k.box(MT.dark, px, gy, zf + .02, 3.3, 2.5, .06); for (let i = 0; i < 3; i++) mbox(M, M2.concrete, px, gy - 1.45 - i * .22, zf + .55 - i * .02, 3.6, .18, 1.1 + i * .3); // a stepped sill, so shot can't be funnelled in
    const gun = new THREE.Group(); gun.position.set(px, gy, zf - .3); k.obj(gun); gun.userData.noAO = true;
    mesh(new THREE.CylinderGeometry(.2, .28, 5.4, 28), M2.blackIron, 0, 0, 3.1, 1, 1, 1, Math.PI / 2, 0, 0, gun); mesh(new THREE.CylinderGeometry(.35, .4, 1.6, 28), st, 0, 0, 1.2, 1, 1, 1, Math.PI / 2, 0, 0, gun); mesh(new THREE.CylinderGeometry(.27, .27, .3, 28), M2.blackIron, 0, 0, 5.75, 1, 1, 1, Math.PI / 2, 0, 0, gun); mesh(new THREE.CylinderGeometry(.14, .14, .04, 18), MT.dark, 0, 0, 5.92, 1, 1, 1, Math.PI / 2, 0, 0, gun); mesh(new THREE.SphereGeometry(1, 28, 18), st, 0, 0, .1, 1.25, 1, .8, 0, 0, 0, gun);
    dyn(() => { let a = aimYaw(gun.position.x, gun.position.z, 0); while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; gun.rotation.y = lerp(gun.rotation.y, clamp(a, -.3, .3), .05); });
    gunDrum(k, x + s * 2.7, z + .9, top + .35, 1.6, 1.15, M2.concrete); }
  for (let i = 0; i < 5; i++) { k.box(MT.dark, x - 4 + i * 2, top - 7.4, zf + .02, 1.1, .34, .05); mbox(M, M2.concrete, x - 4 + i * 2, top - 7.1, zf + .16, 1.5, .16, .4); } // rifle slits below
  mbox(M, M2.concrete, x, top + .85, e - 1.9, 2.6, 1.5, 1.8); k.box(MT.dark, x, top + .95, e - 2.83, 1.1, 1.3, .06); for (let i = 0; i < 9; i++) for (let r = 0; r < 2; r++) k.add(G.bag, MT.bag, x - 4.6 + i * .9 + (r ? .4 : 0), Y + .2 + r * .34, e - 3.4, 1, .44, .6, srr(-.04, .04), srr(-.06, .06), 0, r ? 0xb9a97f : 0xc9b98f);
}
function chainMast(k, M, x, z, h) {
  lattice(M, M2.steel, x, z, Y, h, 3.2, .9, 8, .06);
  for (let i = 1; i <= 4; i++) { const y = Y + h * (.35 + i * .14); mseg(M, M2.steel, new THREE.Vector3(x - 3.4, y, z), new THREE.Vector3(x + 3.4, y, z), .07); for (let j = -3; j <= 3; j++) mseg(M, M2.blackIron, new THREE.Vector3(x + j, y, z), new THREE.Vector3(x + j, y - 1.6, z), .02, 3); }
  k.add(G.sph, MT.glow, x, Y + h + .2, z, .5, .5, .5);
  for (const s of [-1, 1]) for (const t of [-1, 1]) mseg(M, M2.blackIron, new THREE.Vector3(x + s * .5, Y + h * .8, z + t * .5), new THREE.Vector3(x + s * 9, Y + .1, z + t * 9), .025, 3); // guy wires
  for (const a of [-1, 1]) for (const b of [-1, 1]) { mbox(M, M2.concrete, x + a * 1.6, Y + .3, z + b * 1.6, 1.1, .6, 1.1); mbox(M, M2.concrete, x + a * 9, Y + .12, z + b * 9, .7, .3, .7); }
}
function cathedral(k, M, x, z) { // nave along x, tower and spire at the -x end; the rose window and doors face the camera (-z)
  const L = 14, W = 6, H = 8.5;
  mbox(M, M2.ashlar, x, Y + H / 2, z, L, H, W, 0, 2.4);
  mroof(M, M2.lead, x, Y + H, z, W + .6, L + .2, 4.2, Math.PI / 2, 1.5);
  for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) { const bx = x - L / 2 + .3 + i * (L - .6) / 6; mbox(M, M2.ashlar, bx, Y + H * .42, z + s * (W / 2 + .3), .7, H * .84, .6); mbox(M, M2.ashlar, bx, Y + H * .24, z + s * (W / 2 + .6), .7, H * .48, 1.2); mrun(M, M2.ashlar, bx - .35, z, bx + .35, z, 0, s, [[W / 2 + 1.2, Y + H * .48], [W / 2 + .6, Y + H * .56]]); mcone(M, M2.ashlar, bx, Y + H * .84 + .9, z + s * (W / 2 + .45), .45, 1.8, 4, 1, Math.PI / 4); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const wx = x - L / 2 + 1.4 + i * (L - 2.8) / 5.3; M.push(M2.lancet, new THREE.PlaneGeometry(.9, 3.2), TM(wx, Y + H * .55, z + s * (W / 2 + .02), 0, s > 0 ? 0 : Math.PI, 0)); k.box(MT.stone, wx, Y + H * .55 - 1.7, z + s * (W / 2 + .08), 1.2, .16, .3, 0, 0xcfc4aa); }
  // tower
  const tx = x - L / 2 - 2.2; mbox(M, M2.ashlar, tx, Y + 8, z, 5, 16, 5, 0, 2.4);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { mbox(M, M2.ashlar, tx + a * 2.5, Y + 8, z + b * 2.5, .8, 16.4, .8, 0, 2); mcone(M, M2.ashlar, tx + a * 2.5, Y + 17.4, z + b * 2.5, .5, 2.4, 6, 1); k.add(G.sph, MT.gold, tx + a * 2.5, Y + 18.7, z + b * 2.5, .22, .22, .22); }
  merlons(k, tx - 2.4, z - 2.5, tx + 2.4, z - 2.5, Y + 16, .3, 0xd8d0be, MT.stone, .9); merlons(k, tx - 2.4, z + 2.5, tx + 2.4, z + 2.5, Y + 16, .3, 0xd8d0be, MT.stone, .9);
  mcone(M, M2.ashlar, tx, Y + 16 + 6.5, z, 2.4, 13, 8, 2, Math.PI / 8);
  k.add(G.cyl, MT.gold, tx, Y + 29.6, z, .1, 1.6, .1); k.add(G.box, MT.gold, tx, Y + 30, z, .9, .12, .12);
  for (const s of [-1, 1]) for (let lv = 0; lv < 2; lv++) k.box(MT.dark, tx, Y + 10 + lv * 3, z + s * 2.52, .7, 2.2, .06, 0); // belfry openings
  M.push(M2.rose, new THREE.CircleGeometry(1.6, 40), TM(tx, Y + 7, z - 2.54, 0, Math.PI, 0)); k.add(new THREE.TorusGeometry(1.66, .13, 8, 40), MT.stone, tx, Y + 7, z - 2.54, 1, 1, 1, 0, 0, 0, 0xcfc4aa);
  M.push(M2.rose, new THREE.CircleGeometry(2.1, 40), TM(x + L / 2 + .03, Y + H * .62, z, 0, Math.PI / 2, 0)); k.add(new THREE.TorusGeometry(2.16, .15, 8, 40), MT.stone, x + L / 2 + .03, Y + H * .62, z, 1, 1, 1, 0, Math.PI / 2, 0, 0xcfc4aa);
  for (const y of [.5, H - .15]) for (const s of [-1, 1]) mrun(M, M2.ashlar, x - L / 2, z, x + L / 2, z, 0, s, [[W / 2, Y + y - .15], [W / 2 + .14, Y + y], [W / 2, Y + y + .15]]); for (const y of [5.2, 9.3, 15.7]) mbox(M, M2.ashlar, tx, Y + y, z, 5.3, .22, 5.3);
  k.box(MT.wood, tx, Y + 1.6, z - 2.55, 1.6, 3.2, .1, 0, 0x4a2f1a); k.box(MT.stone, tx, Y + 3.5, z - 2.6, 2.4, .4, .3, 0, 0xe8e3d6);
  // graveyard on the camera side
  for (let i = 0; i < 12; i++) k.box(MT.stone, x - L / 2 + 1 + (i % 6) * 2.2 + srr(-.2, .2), Y + .45, z - W / 2 - 2.5 - Math.floor(i / 6) * 1.6, .7, .9, .16, srr(-.1, .1), 0xb5ad9c);
}
function palace(k, M, x, z) { // facade toward the camera (-z): rusticated ground floor, two storeys, portico and a copper dome
  const L = 18, D = 6, H = 8;
  mbox(M, M2.ashlar, x, Y + H / 2, z, L, H, D, 0, 2.4);
  mbox(M, M2.ashlar, x, Y + 1.4, z - .05, L + .2, 2.8, D + .1, 0, 1.2); // rusticated base
  mbox(M, M2.ashlar, x, Y + H + .2, z, L + .4, .4, D + .4, 0, 2); // cornice
  mhip(M, M2.slate, x, Y + H + .4, z, L - .2, D - .2, 2.4, 1.6);
  windows(k, x, z, Math.PI, L / 2 - 1, D / 2 + .02, Y + 1.5, 3, 9, { w: .8, h: 1.5, dy: 2.5, pane: true, lit: .25 });
  windows(k, x, z, 0, L / 2 - 1, D / 2 + .02, Y + 1.5, 3, 9, { w: .8, h: 1.5, dy: 2.5, pane: true });
  // portico
  const pz = z - D / 2 - 1.6;
  mbox(M, M2.ashlar, x, Y + .3, pz, 7.4, .6, 3.4, 0, 2);
  for (let i = 0; i < 6; i++) { const cx = x - 3 + i * 1.2; mcyl(M, M2.white, cx, Y + .6 + 2.9, pz - .9, .26, .3, 5.8, 16, 2); mbox(M, M2.white, cx, Y + .7, pz - .9, .75, .2, .75, 0, 1); mbox(M, M2.white, cx, Y + 6.45, pz - .9, .7, .3, .7, 0, 1); }
  mbox(M, M2.white, x, Y + 6.8, pz - .2, 7.6, .5, 3.4, 0, 2);
  mroof(M, M2.white, x, Y + 7.05, pz - .2, 7.6, 3.4, 1.6, 0, 2); // pediment
  k.box(MT.gold, x, Y + 7.6, pz - 1.93, 1.4, .7, .05, 0);
  for (let i = 0; i < 4; i++) k.box(MT.stone, x, Y + .1 + i * .15, pz - 2.1 - i * .35, 5, .15, .4, 0, 0xd8d2c4); // steps
  // balustrade with urns
  for (let i = 0; i < 36; i++) { const bx = x - L / 2 + .3 + i * (L - .6) / 35; k.add(G.cyl, MT.stone, bx, Y + H + .75, z - D / 2 - .05, .14, .7, .14, 0, 0, 0, 0xece7da); }
  k.box(MT.stone, x, Y + H + 1.15, z - D / 2 - .05, L, .12, .3, 0, 0xe8e3d6);
  for (const s of [-1, 1]) for (const u of [.3, .8]) { k.add(G.sph, MT.stone, x + s * L / 2 * u, Y + H + 1.55, z - D / 2 - .05, .45, .55, .45, 0, 0, 0, 0xe8e3d6); }
  // rusticated corners, string course and a bracketed cornice
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 12; i++) mbox(M, M2.ashlar, x + a * (L / 2 - (i % 2 ? .3 : .45)), Y + 3.05 + i * .42, z + b * (D / 2 - .2), i % 2 ? .7 : 1, .38, .52); mbox(M, M2.ashlar, x, Y + 2.86, z, L + .24, .16, D + .24);
  for (let i = 0; i < 34; i++) for (const b of [-1, 1]) k.add(G2.corbel, MT.stone, x - L / 2 + .27 + i * (L - .54) / 33, Y + H, z + b * D / 2, .2, .3, .2, 0, b > 0 ? 0 : Math.PI, 0, 0xe2d9c4);
  // dome
  mcyl(M, M2.ashlar, x, Y + H + 1.6, z + .4, 2.4, 2.4, 2.4, 32, 2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mcyl(M, M2.white, x + Math.sin(a) * 2.45, Y + H + 1.6, z + .4 + Math.cos(a) * 2.45, .14, .14, 2.4, 8, 1); }
  msph(M, M2.patina, x, Y + H + 2.8, z + .4, 2.5, 2.7, 2.5, 48, Math.PI / 2); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; for (let j = 0; j < 7; j++) { const p = b => new THREE.Vector3(x + Math.sin(a) * 2.52 * Math.cos(b), Y + H + 2.8 + 2.72 * Math.sin(b), z + .4 + Math.cos(a) * 2.52 * Math.cos(b)); mseg(M, M2.patina, p(j * .21), p(j * .21 + .21), .045, 5); } }
  mcyl(M, M2.white, x, Y + H + 5.9, z + .4, .5, .5, 1, 12, 1); mcone(M, M2.patina, x, Y + H + 6.8, z + .4, .6, .8, 12, 1); k.add(G.sph, MT.gold, x, Y + H + 7.4, z + .4, .4, .4, .4);
  // chimneys
  for (const s of [-1, 1]) { mbox(M, M2.brick, x + s * 6.5, Y + H + 2.2, z + 1.4, .8, 2.2, 1.6, 0, 1.6); for (let i = 0; i < 3; i++) k.add(G.cyl, MT.tile, x + s * 6.5, Y + H + 3.5, z + .9 + i * .5, .26, .5, .26, 0, 0, 0, 0xa0583c); }
  // formal garden on the camera side
  mbox(M, M2.gravel, x, Y + .03, z - D / 2 - 6, L, .06, 6, 0, 2);
  for (let i = 0; i < 8; i++) k.add(G.cone, MT.paint, x - 7 + i * 2, Y + 1, z - D / 2 - 8.2, .9, 2, .9, 0, 0, 0, 0x2f5a2a);
  for (let i = 0; i < 4; i++) k.add(G.box, MT.paint, x - 6 + i * 4, Y + .35, z - D / 2 - 5.2, 2.8, .7, .9, 0, 0, 0, 0x3d6a32);
}
function clockTower(k, M, x, z, h) {
  mbox(M, M2.ashlar, x, Y + h / 2, z, 3.4, h, 3.4, 0, 2.4);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) mbox(M, M2.ashlar, x + a * 1.7, Y + h / 2, z + b * 1.7, .5, h, .5, 0, 2);
  mbox(M, M2.ashlar, x, Y + h + 1.7, z, 3.8, 3.4, 3.8); for (const [y, w] of [[.12, 4.2], [3.4, 4.2]]) mbox(M, M2.ashlar, x, Y + h + y, z, w, .24, w); for (const f of [.3, .62]) mbox(M, M2.ashlar, x, Y + h * f, z, 4.1, .2, 4.1); mbox(M, M2.ashlar, x, Y + .5, z, 4.6, 1, 4.6);
  const hands = [];
  for (let i = 0; i < 4; i++) {
    const ry = i * Math.PI / 2, nx = Math.sin(ry), nz = Math.cos(ry);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), M2.clock); f.position.set(x + nx * 1.92, Y + h + 1.7, z + nz * 1.92); f.rotation.y = ry; k.obj(f);
    const hg = new THREE.Group(); hg.position.copy(f.position).add(new THREE.Vector3(nx * .03, 0, nz * .03)); hg.rotation.y = ry; k.obj(hg);
    const hr = new THREE.Group(), mn = new THREE.Group(); hg.add(hr); hg.add(mn);
    mesh(G.box, MT.dark, 0, .32, 0, .09, .64, .02, 0, 0, 0, hr); mesh(G.box, MT.dark, 0, .5, .01, .06, 1, .02, 0, 0, 0, mn);
    hands.push([hr, mn]);
  }
  dyn(() => { const d = new Date(), hh = (d.getHours() % 12) + d.getMinutes() / 60, mm = d.getMinutes() + d.getSeconds() / 60; for (const [hr, mn] of hands) { hr.rotation.z = -hh / 12 * TAU; mn.rotation.z = -mm / 60 * TAU; } });
  // belfry, then a lead spire with a gold finial
  for (let i = 0; i < 4; i++) { const ry = i * Math.PI / 2; k.box(MT.dark, x + Math.sin(ry) * 1.72, Y + h + 4.6, z + Math.cos(ry) * 1.72, 1.4, 1.8, .06, ry); }
  mbox(M, M2.ashlar, x, Y + h + 4.6, z, 3.2, 2.4, 3.2, 0, 2);
  mbox(M, M2.ashlar, x, Y + h + 5.95, z, 4, .3, 4, 0, 2);
  mcone(M, M2.lead, x, Y + h + 9.6, z, 2.4, 7, 4, 1.2, Math.PI / 4);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { mcone(M, M2.lead, x + a * 1.8, Y + h + 6.9, z + b * 1.8, .35, 1.6, 4, 1, Math.PI / 4); k.add(G.sph, MT.gold, x + a * 1.8, Y + h + 7.8, z + b * 1.8, .16, .16, .16); }
  k.add(G.cyl, MT.gold, x, Y + h + 13.6, z, .08, 1.2, .08); k.add(G.sph, MT.gold, x, Y + h + 14.2, z, .3, .3, .3);
  for (let lv = 0; lv < 4; lv++) k.box(MT.dark, x, Y + 3 + lv * (h - 5) / 4, z - 1.72, .5, 1.3, .06, 0);
}
function townhouse(k, M, x, z, w, d, h, style, ry) {
  const fx = Math.sin(ry), fz = Math.cos(ry);
  const wallMat = style === 'brick' ? M2.brick : M2.render;
  mbox(M, wallMat, x, Y + h / 2, z, w, h, d, ry, style === 'brick' ? 1.6 : 2.4);
  if (style === 'tudor') { // timber framing
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const u = -w / 2 + .1 + i * (w - .2) / 4; k.box(MT.wood, x + Math.cos(ry) * u + fx * s * (d / 2 + .02), Y + h / 2, z - Math.sin(ry) * u + fz * s * (d / 2 + .02), .14, h, .05, ry, 0x2e2018); }
    for (const s of [-1, 1]) for (const yy of [h * .33, h * .66, h - .1]) k.box(MT.wood, x + fx * s * (d / 2 + .03), Y + yy, z + fz * s * (d / 2 + .03), w, .14, .05, ry, 0x2e2018);
  }
  mbox(M, M2.rag, x, Y + .25, z, w + .16, .5, d + .16, ry); for (const s of [-1, 1]) k.box(MT.wood, x + fx * s * (d / 2 + .27), Y + h - .02, z + fz * s * (d / 2 + .27), w + .3, .16, .06, ry, style === 'tudor' ? 0x3a2a1e : 0xe8e2d4);
  mroof(M, style === 'brick' ? M2.slate : M2.tile, x, Y + h, z, d + .6, w + .2, d * .55, ry + Math.PI / 2, 1.6);
  for (const s of [-1, 1]) windows(k, x, z, ry + (s > 0 ? 0 : Math.PI), w * .28, d / 2 + .02, Y + 1.5, Math.max(1, Math.floor((h - 1) / 2.2)), 2, { w: .55, h: .9, dy: 2.2, pane: true, lit: .3, sill: 0xf2efe8 });
  k.box(MT.wood, x - fx * (d / 2 + .03), Y + .9, z - fz * (d / 2 + .03), .7, 1.8, .06, ry, [0x2e4a6a, 0x6a2020, 0x2a5a3a, 0x1d1d1d][Math.floor(srnd() * 4)]);
  mbox(M, M2.brick, x + Math.cos(ry) * w * .3, Y + h + d * .45, z - Math.sin(ry) * w * .3, .6, 1.8, .6, ry, 1.6);
  k.add(G.cyl, MT.tile, x + Math.cos(ry) * w * .3, Y + h + d * .45 + 1.05, z - Math.sin(ry) * w * .3, .22, .4, .22, 0, 0, 0, 0xa0583c);
}
function donjon(k, M, x, z, r, h) { // a round great tower behind the keep: string courses, hoarding brackets, a steep slate cone
  mrev(M, M2.ashlar, x, z, [[r + .7, Y], [r + .7, Y + .4], [r + .1, Y + 3]]); mrev(M, FS.rag, x, z, [[r + .1, Y + 3], [r, Y + h - .4]]);
  for (const f of [.3, .5, .7, .86]) mrev(M, M2.ashlar, x, z, [[r, Y + h * f - .12], [r + .14, Y + h * f - .03], [r + .14, Y + h * f + .08], [r, Y + h * f + .2]]);
  mrev(M, M2.ashlar, x, z, [[r, Y + h - .3], [r + .5, Y + h - .2], [r + .5, Y + h + 1], [r + .1, Y + h + 1]]); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; k.add(G2.corbel, MT.stone, x + Math.sin(a) * (r - .02), Y + h - .2, z + Math.cos(a) * (r - .02), .32, .8, .5, 0, a, 0, 0xc4b89c); }
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.box(MT.pane, x + Math.sin(a) * (r + .5), Y + h + .45, z + Math.cos(a) * (r + .5), .5, .6, .05, a); k.box(MT.stone, x + Math.sin(a) * (r + .53), Y + h + .1, z + Math.cos(a) * (r + .53), .7, .12, .16, a, 0xcfc4aa); }
  const R0 = r + .8, e = Y + h + 1; mrev(M, FS.slate, x, z, [[R0, e], [R0 * .84, e + .7], [R0 * .6, e + 2.2], [R0 * .28, e + 4.7], [.06, e + 6.8]], { v: 0 }); mrev(M, FS.oak, x, z, [[r + .3, e - .12], [R0 - .03, e - .08], [R0 - .03, e]], { v: 0 }); mrev(M, FS.lead, x, z, [[.36, e + 6.1], [.34, e + 6.2], [0, e + 7]]);
  k.add(G.sph, MT.gold, x, e + 7.05, z, .45, .45, .45);
  for (let lv = 0; lv < 6; lv++) for (const a of [Math.PI - .7, Math.PI + .7, Math.PI, .8, -.8]) loop(k, x + Math.sin(a) * (r + .05), z + Math.cos(a) * (r + .05), Y + 3.4 + lv * 2.9 + (a === Math.PI ? 1.4 : 0), a);
}
function gruson(k, M, x, z) { // chilled-iron cupola: a dome of cast segments on a granite glacis, twin guns that follow your aim
  mrev(M, M2.granite, x, z, [[2.3, Y], [2.3, Y + .3], [1.98, Y + 1.3], [1.8, Y + 1.4], [1.6, Y + 1.3]], { seg: 36 }); mrev(M, M2.blackIron, x, z, [[1.82, Y + 1.36], [1.84, Y + 1.46], [1.6, Y + 1.5]], { seg: 36 });
  const g = new THREE.Group(); g.position.set(x, Y + 1.4, z); g.userData.noAO = true; k.obj(g);
  mesh(new THREE.SphereGeometry(1.6, 48, 16, 0, TAU, 0, Math.PI / 2), M2.blackIron, 0, 0, 0, 1, .62, 1, 0, 0, 0, g);
  for (let i = 0; i < 8; i++) { const t = new THREE.TorusGeometry(1.6, .035, 6, 16, Math.PI / 2 - .3); mesh(t, M2.blackIron, 0, 0, 0, 1, .62, 1, 0, (i + .5) / 8 * TAU, 0, g); } // joints between the castings
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.13, .19, 2.6, 24), M2.blackIron, s * .4, .35, 1.6, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.17, .17, .2, 24), M2.blackIron, s * .4, .35, 2.85, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.TorusGeometry(.26, .07, 8, 24), M2.blackIron, s * .4, .35, 1.42, 1, 1, 1, -.35, 0, 0, g); mesh(new THREE.CylinderGeometry(.09, .09, .02, 16), MT.dark, s * .4, .35, 2.96, 1, 1, 1, Math.PI / 2, 0, 0, g); }
  mesh(new THREE.CylinderGeometry(.25, .3, .35, 20), M2.blackIron, 0, .95, -.3, 1, 1, 1, 0, 0, 0, g);
  dyn(() => { g.rotation.y = lerp(g.rotation.y, aimYaw(x, z, 0), .06); });
}
function dreadnought(k, M, x, y, z) { // a battleship's triple turret that tracks your aim point
  mrev(M, M2.granite, x, z, [[4.6, Y], [4.6, Y + .5], [4.1, Y + 1.4], [3.9, y - .3], [4.2, y - .15], [4.2, y + .2], [3.5, y + .3]], { seg: 48 }); mrev(M, M2.shield, x, z, [[3.4, y + .2], [3.4, y + 1], [0, y + 1]], { seg: 48 }); // an armoured barbette on a granite drum
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; k.box(MT.iron, x + Math.sin(a) * 4.05, y + .75, z + Math.cos(a) * 4.05, .05, 1.1, .05, a); } for (const h of [.8, 1.28]) k.add(new THREE.TorusGeometry(4.05, .03, 5, 48), MT.iron, x, y + h, z, 1, 1, 1, Math.PI / 2, 0, 0); mbox(M, M2.steel, x, Y + 1.3, z - 4.25, 1.2, 2.1, .3);
  for (let i = 0; i < 12; i++) k.box(MT.iron, x + 4.02, Y + .5 + i * .42, z, .06, .05, .5);
  const g = new THREE.Group(); g.position.set(x, y + 1, z); g.userData.noAO = true; k.obj(g);
  const s = new THREE.Shape(); s.moveTo(-2.8, 0); s.lineTo(2.6, 0); s.lineTo(3.2, 1.4); s.lineTo(2.4, 2.6); s.lineTo(-2.8, 2.6); s.closePath();
  const tg = new THREE.ExtrudeGeometry(s, { depth: 5.4, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); tg.translate(0, 0, -2.7); tg.rotateY(-Math.PI / 2); uvMul(tg, 1 / M2.shield.userData.ts, 1 / M2.shield.userData.ts);
  const tm = new THREE.Mesh(tg, M2.shield); tm.castShadow = true; g.add(tm);
  for (let i = -1; i <= 1; i++) { mesh(new THREE.CylinderGeometry(.22, .32, 9, 28), M2.blackIron, i * 1.3, 1.1, 7.2, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.42, .5, .7, 24), std({ color: 0x9a9070, roughness: .95 }), i * 1.3, 1.1, 3.1, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.27, .27, .4, 14), M2.blackIron, i * 1.3, 1.1, 11.6, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.16, .16, .04, 18), MT.dark, i * 1.3, 1.1, 11.79, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.35, .4, 2.4, 28), M2.blackIron, i * 1.3, 1.1, 4.3, 1, 1, 1, Math.PI / 2, 0, 0, g); }
  mesh(new THREE.CylinderGeometry(.18, .18, 7, 10), M2.blackIron, 0, 2.9, -1.4, 1, 1, 1, 0, 0, Math.PI / 2, g); // rangefinder arms
  for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(.35, .35, .5, 12), M2.blackIron, sx * 3.5, 2.9, -1.4, 1, 1, 1, 0, 0, Math.PI / 2, g);
  mesh(new THREE.BoxGeometry(1, .9, 1), M2.blackIron, 0, 3, -2, 1, 1, 1, 0, 0, 0, g);
  dyn(() => { g.rotation.y = lerp(g.rotation.y, aimYaw(x, z, 0), .04); });
}
function airshipHarbour(k, M, x, z) {
  lattice(M, M2.steel, x, z, Y, 20, 4, 1.4, 6, .08);
  mcyl(M, M2.steel, x, Y + 20.5, z, 1.2, 1.2, 1, 16, 1); mcone(M, M2.steel, x, Y + 21.6, z, 1.1, 1.4, 12, 1);
  for (let i = 0; i < 8; i++) mbox(M, M2.wood, x, Y + .5 + i * 2.4, z - 2.1, 1.2, .1, .5, 0, 1); // ladder platforms
  const ship = new THREE.Group(); ship.userData.noAO = true; k.obj(ship); const sp = new THREE.Group(); ship.add(sp);
  const env = std({ color: 0xd6d3ca, roughness: .7 }), ribs = std({ color: 0xa9a598, roughness: .7 });
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), env); hull.scale.set(3.6, 3.6, 13); sp.add(hull);
  for (let i = -5; i <= 5; i++) { const t = i / 6.5, rr2 = Math.sqrt(Math.max(0, 1 - t * t)) * 3.62; const rg = new THREE.Mesh(new THREE.TorusGeometry(rr2, .05, 6, 72), ribs); rg.position.z = t * 13; sp.add(rg); }
  for (let i = 0; i < 4; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(.15, 3.4, 3.6), std({ color: 0xc8202f, roughness: .6 })); const a = i * Math.PI / 2; f.position.set(Math.sin(a) * 2.6, Math.cos(a) * 2.6, -10.6); f.rotation.z = -a; sp.add(f); }
  const gond = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.2, 5), std({ color: 0x3a3e44, roughness: .5, metalness: .4 })); gond.position.set(0, -4, 1); sp.add(gond);
  for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.BoxGeometry(.05, .5, .6), MT.glow); w.position.set(.82, -3.9, -.8 + i * .9); sp.add(w); }
  const props = [];
  for (const s of [-1, 1]) { const pod = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 1.6, 12), std({ color: 0x3a3e44, metalness: .4, roughness: .5 })); pod.rotation.x = Math.PI / 2; pod.position.set(s * 2.9, -2.6, -2.5); sp.add(pod); const p = new THREE.Mesh(new THREE.BoxGeometry(.12, 2, .08), MT.iron); p.position.set(s * 2.9, -2.6, -3.35); sp.add(p); props.push(p); }
  // a big St George's cross on the envelope, on the camera side and on top
  for (const [px, py, rz] of [[0, 3.58, 0], [-3.58, 0, Math.PI / 2]]) { const c1 = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 8), std({ color: 0xc8202f, roughness: .6, side: THREE.DoubleSide })); c1.position.set(px * 1.005, py * 1.005, 2); c1.rotation.set(-Math.PI / 2 * (py ? 1 : 0), py ? 0 : -Math.PI / 2, 0); sp.add(c1); }
  ship.position.set(x - 1, Y + 20.6, z - 13.4); sp.position.z = 0; ship.rotation.y = .25;
  ship.traverse(o => { if (o.isMesh) o.castShadow = true; });
  dyn(t => { sp.rotation.z = Math.sin(t * .4) * .03; sp.position.y = Math.sin(t * .5) * .25; ship.rotation.y = .25 + Math.sin(t * .13) * .12; for (const p of props) p.rotation.z += .5; });
}
function aegisLine(k, M, xs) {
  const pts = xs.map(x => new THREE.Vector3(x, Y, Math.min(edgeZ(x) - 1.3, 1.6)));
  const crys = std({ color: 0x7ad8ff, emissive: 0x3ab8ff, emissiveIntensity: 1.4, roughness: .1, metalness: .3, transparent: true, opacity: .9 });
  for (const p of pts) { // squat emitters, low enough for every gun to fire over; the curtain of light rises above them and stops nothing of ours
    mrev(M, M2.granite, p.x, p.z, [[1.05, Y], [1.05, Y + .25], [.8, Y + .45], [0, Y + .45]], { seg: 20 }); mrev(M, M2.shield, p.x, p.z, [[.7, Y + .45], [.62, Y + .6], [.3, Y + .85], [.22, Y + 1.25], [.36, Y + 1.4], [.36, Y + 1.5], [0, Y + 1.5]], { seg: 20 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; mseg(M, M2.steel, new THREE.Vector3(p.x + Math.sin(a) * .75, Y + .5, p.z + Math.cos(a) * .75), new THREE.Vector3(p.x + Math.sin(a) * .42, Y + 1.9, p.z + Math.cos(a) * .42), .05, 8); }
    for (const [yy, d] of [[.95, 1.1], [1.55, 1]]) k.add(G2.torus, MT.gold, p.x, Y + yy, p.z, d, d, 1, Math.PI / 2, 0, 0);
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(.3, 0), crys); c.position.set(p.x, Y + 2, p.z); c.scale.y = 1.6; k.obj(c); c.userData.noAO = true;
    dyn(t => { c.rotation.y = t * 1.3; c.position.y = Y + 2 + Math.sin(t * 2 + p.x) * .06; });
  }
  // the shield: a shimmering hex curtain strung between the pylons
  const N = pts.length, segs = [];
  const pos = [], uv = [], idx = []; let acc = 0;
  for (let i = 0; i < N; i++) { if (i) acc += pts[i].distanceTo(pts[i - 1]); for (const [yy, v] of [[.4, 0], [7, 1]]) { pos.push(pts[i].x, Y + yy, pts[i].z + .4); uv.push(acc / 7, v); } if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec2 vU; uniform float t;
      float hex(vec2 p){ p.x *= 1.1547; p.y += mod(floor(p.x),2.)*.5; p = abs(fract(p)-.5); return abs(max(p.x*1.5+p.y, p.y*2.)-1.); }
      void main(){ vec2 p = vU*vec2(6.,4.); float h = smoothstep(.0,.08,hex(p)); float edge = 1.-h;
        float scan = smoothstep(.0,.05, .05-abs(fract(vU.y*.5 - t*.15)-.5)*0.1);
        float fade = smoothstep(0.,.25,vU.y)*smoothstep(1.,.55,vU.y);
        float pulse = .5+.5*sin(t*2.+vU.x*3.);
        vec3 c = vec3(.35,.8,1.)*(edge*.55 + .06 + scan*.4) * (0.6+0.4*pulse);
        gl_FragColor = vec4(c, (edge*.35+.05)*fade); }` });
  const sh = new THREE.Mesh(g, mat); sh.renderOrder = 3; sh.castShadow = false; sh.userData.noAO = true; k.obj(sh);
  // crackling arcs between crystals
  const arcs = [];
  for (let i = 1; i < N; i++) { const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3)); const l = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); k.obj(l); arcs.push([l, pts[i - 1], pts[i]]); }
  dyn(t => {
    mat.uniforms.t.value = t;
    for (const [l, a, b] of arcs) { const p = l.geometry.attributes.position; for (let j = 0; j < 16; j++) { const u = j / 15; p.setXYZ(j, lerp(a.x, b.x, u) + (j && j < 15 ? srr(-.25, .25) : 0), Y + 2 + Math.sin(u * Math.PI) * -.4 + (j && j < 15 ? srr(-.35, .35) : 0), lerp(a.z, b.z, u) + (j && j < 15 ? srr(-.25, .25) : 0)); } p.needsUpdate = true; l.visible = R() < .7; }
  });
}
function britannia(k, M, x, z) { // a bronze-gilt Britannia on a granite plinth, facing the sea
  mbox(M, M2.granite, x, Y + .5, z, 9, 1, 9, 0, 3); mbox(M, M2.granite, x, Y + 1.4, z, 7.4, .8, 7.4, 0, 3);
  mbox(M, M2.granite, x, Y + 4.2, z, 5.4, 4.8, 5.4, 0, 3); for (const [y, w, h] of [[1.95, 5.9, .3], [6.5, 5.8, .2], [6.8, 6.2, .4]]) mbox(M, M2.granite, x, Y + y, z, w, h, w);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; mbox(M, M2.bronze, x + Math.sin(a) * 2.72, Y + 4.4, z + Math.cos(a) * 2.72, 3.6, 1.2, .1, a, 1); }
  const B = new THREE.Group(); B.position.set(x, Y + 7.05, z); k.obj(B); const S = 1.55; B.scale.setScalar(S);
  const gilt = M2.bronze, robe = gilt;
  // gown: a flowing lathe with folds
  const prof = [[0, 0], [2.1, 0], [2.0, .3], [1.75, 2], [1.35, 4.2], [1.05, 5.4], [1.15, 6.4], [1.25, 7.1], [.95, 7.7], [.55, 8.1], [.42, 8.4], [0, 8.4]].map(p => new THREE.Vector2(p[0], p[1]));
  const gg = new THREE.LatheGeometry(prof, 96); { const P = gg.attributes.position; for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i), pz = P.getZ(i), a = Math.atan2(px, pz), f = 1 + Math.sin(a * 9) * .045 * Math.max(0, 1 - py / 6); P.setX(i, px * f); P.setZ(i, pz * f); } gg.computeVertexNormals(); }
  mesh(gg, robe, 0, 0, 0, 1, 1, .8, 0, 0, 0, B);
  mesh(new THREE.SphereGeometry(.62, 24, 18), gilt, 0, 9.05, 0, 1, 1.12, 1, 0, 0, 0, B); // head
  mesh(new THREE.SphereGeometry(.68, 24, 12, 0, TAU, 0, Math.PI * .55), gilt, 0, 9.22, -.02, 1, 1.1, 1.05, -.15, 0, 0, B); // helmet bowl
  mesh(new THREE.TorusGeometry(.7, .09, 8, 24, Math.PI), gilt, 0, 9.4, -.05, 1, 1.35, 1, 0, Math.PI / 2, 0, B); // crest
  mesh(G.box, gilt, 0, 9.98, -.05, .12, .5, 1.3, 0, 0, 0, B);
  mesh(new THREE.CylinderGeometry(.3, .34, .5, 16), gilt, 0, 8.45, 0, 1, 1, 1, 0, 0, 0, B); // neck
  // right arm raised with the trident
  const ra = new THREE.Group(); ra.position.set(-.95, 7.6, 0); ra.rotation.set(0, 0, -2.75); B.add(ra);
  mesh(new THREE.CylinderGeometry(.24, .3, 2.6, 14), gilt, 0, 1.2, 0, 1, 1, 1, 0, 0, 0, ra);
  mesh(new THREE.SphereGeometry(.3, 12, 10), gilt, 0, 2.55, 0, 1, 1, 1, 0, 0, 0, ra);
  const tr = new THREE.Group(); tr.position.set(-1.65, 5.2, .1); B.add(tr);
  mesh(new THREE.CylinderGeometry(.08, .08, 13, 10), gilt, 0, 4.6, 0, 1, 1, 1, 0, 0, 0, tr);
  for (const s of [-1, 0, 1]) mesh(new THREE.ConeGeometry(.14, 1.8, 8), gilt, s * .45, 11.6 + (s ? -.2 : 0), 0, 1, 1, 1, 0, 0, 0, tr);
  mesh(new THREE.TorusGeometry(.45, .07, 6, 16, Math.PI), gilt, 0, 10.75, 0, 1, 1, 1, Math.PI, 0, 0, tr);
  // left arm resting on a great round shield with St George's cross
  const la = new THREE.Group(); la.position.set(.95, 7.6, 0); la.rotation.z = .55; B.add(la);
  mesh(new THREE.CylinderGeometry(.24, .3, 2.6, 14), gilt, 0, -1.2, 0, 1, 1, 1, 0, 0, 0, la);
  const sg = new THREE.Group(); sg.position.set(2.5, 2.7, .3); sg.rotation.set(0, -.35, .08); B.add(sg);
  mesh(new THREE.CylinderGeometry(2.3, 2.3, .25, 48), gilt, 0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0, sg);
  const crossM = std({ color: 0xc8202f, roughness: .4, metalness: .3 }), whiteM = std({ color: 0xf3f0e6, roughness: .5 });
  mesh(new THREE.CylinderGeometry(2.05, 2.05, .27, 48), whiteM, 0, 0, 0, 1, 1, 1, Math.PI / 2, 0, 0, sg);
  mesh(G.box, crossM, 0, 0, .15, .7, 4, .05, 0, 0, 0, sg); mesh(G.box, crossM, 0, 0, .15, 4, .7, .05, 0, 0, 0, sg);
  mesh(new THREE.TorusGeometry(2.18, .12, 8, 48), gilt, 0, 0, .14, 1, 1, 1, 0, 0, 0, sg);
  B.rotation.y = Math.PI; // she faces out to sea; the camera sees her from behind with shield and trident clear
  B.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // floodlights
  for (const [a, b] of [[-1, -1], [1, -1]]) { k.add(G.box, MT.iron, x + a * 4.1, Y + 1.3, z + b * 4.1, .5, .4, .5); k.add(G.sph, MT.glow, x + a * 4.1, Y + 1.55, z + b * 4.1, .3, .3, .3); }
}
function brazier(k, x, y, z) { k.add(G.cone, MT.iron, x, y + .35, z, .9, .7, .9, Math.PI, 0, 0); k.add(G.cyl, MT.iron, x, y - .2, z, .12, .8, .12); TORCHES.push([x, y + .5, z]); TORCHES.push([x + .2, y + .5, z - .1]); }

// ---------- the tiers ----------
const ADD = [];
ADD[6] = (k, M) => { // Barbican and moat
  moat(k, M);
  // drawbridge over the east moat, chains up to the gatehouse
  mbox(M, M2.wood, 23.5, Y + .55, -21.4, 4.6, .22, 3.3); for (let i = 0; i < 9; i++) k.box(MT.wood, 21.6 + i * .48, Y + .68, -21.4, .08, .05, 3.3, 0, 0x5e4e3c);
  for (const s of [-1, 1]) { mseg(M, M2.blackIron, new THREE.Vector3(25.6, Y + .7, -21.4 + s * 1.5), new THREE.Vector3(20.6, Y + 5.6, -21.4 + s * 1.5), .05, 6); mbox(M, M2.wood, 23.5, Y + .4, -21.4 + s * 1.3, 4.7, .3, .24); mbox(M, M2.ashlar, 25.9, Y + .3, -21.4 + s * 1.9, .7, 1.1, .5); }
  // the sluice tower, which holds the head of the moat and carries a gun
  roundTower(k, 23.4, -9.6, Y, 1.95, 11, { slits: 5, gun: true }); mbox(M, M2.ashlar, 23.5, Y + .6, -12.1, 3, 1.4, .9); k.box(MT.dark, 23.5, Y + .45, -12.58, 1.3, .7, .04); for (let i = 0; i < 5; i++) k.box(MT.iron, 23 + i * .25, Y + .45, -12.62, .06, .7, .04);
  // barbican: twin drums across the moat, with a gate between them and a fighting gallery over it
  roundTower(k, 28.2, -18, Y, 1.9, 7.4, { slits: 4 }); roundTower(k, 28.2, -24.8, Y, 1.9, 7.4, { slits: 4 });
  archway(k, 28.4, -21.4, Y, 2.9, 5.6, 1.9, { side: .8, port: true }); parapet(k, 28.4, -19.3, 28.4, -23.5, 1, 0, Y + 5.6, { out: .74 }); parapet(k, 28.4, -23.5, 28.4, -19.3, -1, 0, Y + 5.6, { out: .74, low: true });
  makeBanner(k, 29.45, Y + 5.4, -21.4, 1.1, 1.9, Math.PI / 2); torch(k, 29.5, Y + 2.6, -23.35, Math.PI / 2); torch(k, 29.5, Y + 2.6, -19.45, Math.PI / 2);
};
ADD[7] = (k, M) => { // concentric: mural towers along the outer curtain, walkway hoardings, and a turret on the inner sea wall
  roundTower(k, -19, -14, Y, 2.1, 6.8, { roof: 'cone', slits: 4, flag: false }); roundTower(k, -19, -28.5, Y, 2.1, 6.8, { roof: 'cone', slits: 4 });
  roundTower(k, -8.5, -37, Y, 2.1, 6.8, { roof: 'cone', slits: 4 }); roundTower(k, 8.5, -37, Y, 2.1, 6.8, { roof: 'cone', slits: 4 });
  roundTower(k, -5.6, -10.2, Y + 7, 1.95, 2.2, { hang: true, slits: 5, gun: true });
  // timber hoarding: a roofed gallery carried on beams outside the west battlements, with slots to drop stones through
  for (const [a, b] of [[-16.6, -25.9], [-31.1, -34.1], [-8.6, -11.4]]) { const n = Math.max(2, Math.round((a - b) / 1.1)), x = -20.35; mbox(M, M2.wood, x, Y + 4.35, (a + b) / 2, 1.3, .1, a - b); mbox(M, M2.wood, x - .62, Y + 5.2, (a + b) / 2, .1, 1.6, a - b); mrun(M, FS.shake, -20.35, a, -20.35, b, -1, 0, [[.95, Y + 6.2], [.95, Y + 6.3], [-.9, Y + 7.2]], { v: 0, caps: true });
    for (let i = 0; i <= n; i++) { const z = lerp(a - .1, b + .1, i / n); k.box(MT.wood, x - .1, Y + 4.24, z, 1.9, .16, .18, 0, 0x6d5c48); k.box(MT.wood, x - .68, Y + 5.3, z, .1, 2, .16, 0, 0x74624d); k.add(G.box, MT.wood, x - .1, Y + 3.8, z, .12, 1.3, .12, 0, 0, .75, 0x6d5c48); if (i < n) k.box(MT.dark, x - .68, Y + 5.45, z - (a - b) / n / 2, .04, .5, .12); } }
  for (const z of [-19, -24]) makeBanner(k, -19.75, Y + 4.05, z, 1.2, 3, -Math.PI / 2);
};
ADD[8] = (k, M) => { // Tudor artillery lobes on the cliff edge
  for (const s of [-1, 1]) {
    artilleryLobe(k, M, s * 11.5, -2.4, 3.3, 3);
    for (const [x1, z1, x2, z2] of [[8.6, -2.9, 3.9, -3.9], [14.4, -3.4, 17, -4.8]]) wall(k, s * x1, z1, s * x2, z2, Y, 2.2, 1.1, { c: [0, -20], mat: M2.rag, bare: true, plinth: true }), mrun(M, M2.ashlar, s * x1, z1, s * x2, z2, ...(() => { const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), f = dz * 0 + (dx < 0 ? 1 : -1); return [s * dz * f / L, -dx * f / L]; })(), [[.55, Y + 2.05], [.68, Y + 2.15], [.6, Y + 2.4], [0, Y + 2.62], [-.6, Y + 2.4], [-.6, Y + 2.1]], { caps: true });
    shotPile(k, s * 9.4, Y, -7); mbox(M, M2.ashlar, s * 11.5, Y + 1.6, -5.9, 1.4, 3.2, 1); k.box(MT.wood, s * 11.5, Y + 1.1, -6.42, .9, 2, .05, 0, 0x5e4e3c);
  }
};
ADD[9] = (k, M) => { // star-fort outworks: arrowhead bastions and ravelins beyond the moat
  ravelin(k, M, -26.5, -30, -Math.PI / 2, 7, 13, 3.2); ravelin(k, M, 0, -44.2, Math.PI, 6.5, 13, 3.2);
  for (const s of [-1, 1]) ravelin(k, M, s * 26.5, -45.5, s * Math.PI * .75, 8, 12, 3.6);
  roundTower(k, 5.6, -10.2, Y + 7, 1.95, 2.2, { hang: true, slits: 5, gun: true }); // the second turret on the inner sea wall
};
ADD[10] = (k, M) => { martello(k, M, 27, -5.6); martello(k, M, -45, -12); };
/* a rear gallery raised on the keep roof, so guns behind can fire over the ones in front */
function capHouse(k, M) { sqTower(k, 0, -24.4, Y + 19, 9.2, 4.6, 4.4, { bare: true, low: true, corbel: true }); for (const u of [-2.9, 0, 2.9]) { window2(k, u, -22.08, Y + 21.6, 0, .8, .8, u === 0); window2(k, u, -26.72, Y + 21.6, Math.PI, .8, .8); } }
ADD[11] = (k, M) => { // Napoleonic brick redoubt: barracks, a parade ground and a guardhouse
  const x = 13.5, z = -50, L = 14, D = 4.6, H = 6;
  capHouse(k, M); gunDrum(k, 3.2, -24.2, Y + 23.43, 1.6, PLAT, null, true);
  mbox(M, M2.gravel, x, Y + .03, z + 4.6, L + 2, .06, 4.6, 0, 3);
  mbox(M, M2.brick, x, Y + H / 2, z, L, H, D, 0, 1.6);
  mbox(M, M2.ashlar, x, Y + 3.1, z, L + .1, .2, D + .1, 0, 2); mbox(M, M2.ashlar, x, Y + H + .12, z, L + .3, .25, D + .3, 0, 2);
  mhip(M, M2.slate, x, Y + H + .25, z, L, D, 2, 1.6);
  windows(k, x, z, Math.PI, L / 2 - .8, D / 2 + .02, Y + 1.6, 2, 8, { w: .7, h: 1.4, dy: 2.8, pane: true, lit: .2 });
  windows(k, x, z, 0, L / 2 - .8, D / 2 + .02, Y + 1.6, 2, 8, { w: .7, h: 1.4, dy: 2.8, pane: true });
  mroof(M, M2.ashlar, x, Y + H, z - D / 2 - .05, 3.4, .5, 1.3, 0, 2); // pediment
  for (const s of [-1, 0, 1]) { mbox(M, M2.brick, x + s * 5, Y + H + 1.8, z, .9, 2.6, .9, 0, 1.6); for (let i = 0; i < 2; i++) k.add(G.cyl, MT.tile, x + s * 5 - .2 + i * .4, Y + H + 3.3, z, .22, .45, .22, 0, 0, 0, 0xa0583c); }
  k.box(MT.wood, x, Y + 1.1, z - D / 2 - .03, 1.2, 2.2, .06, 0, 0x2a3a5a);
  mbox(M, M2.brick, x - L / 2 - 2.2, Y + 1.5, z - 2.2, 2.6, 3, 2.6); mhip(M, M2.slate, x - L / 2 - 2.2, Y + 3, z - 2.2, 3.1, 3.1, 1.2); mbox(M, M2.ashlar, x - L / 2 - 2.2, Y + 2.9, z - 2.2, 2.8, .18, 2.8);
  for (const a of [-1, 1]) for (const b of [-1, 1]) for (let i = 0; i < 14; i++) mbox(M, M2.ashlar, x + a * (L / 2 - (i % 2 ? .18 : .3)), Y + .2 + i * .42, z + b * (D / 2 - (i % 2 ? .3 : .18)), i % 2 ? .4 : .64, .38, i % 2 ? .64 : .4);
  k.box(MT.wood, x + L / 2 - .5, Y + 1.2, z + 4.5, .9, 2.4, .9, 0, 0xb8262c); k.box(MT.wood, x + L / 2 - .5, Y + 2.5, z + 4.5, 1.1, .2, 1.1, 0, 0x1d1d1d); // sentry box
  makeFlagPole(k, x + 4, Y, z + 5.4, 6);
  // brick perimeter wall on the camera side
  mwall(M, M2.brick, x - L / 2 - 4, z - 4, x + L / 2 + 2, z - 4, Y, 1.6, .5, 1.6); mrun(M, M2.ashlar, x - L / 2 - 4.1, z - 4, x + L / 2 + 2.1, z - 4, 0, -1, [[.34, Y + 1.6], [.34, Y + 1.72], [0, Y + 1.86], [-.34, Y + 1.72], [-.34, Y + 1.6]], { caps: true }); for (let i = 0; i <= 6; i++) mbox(M, M2.brick, x - L / 2 - 4 + i * (L + 6) / 6, Y + .95, z - 4, .8, 1.9, .8);
};
ADD[12] = (k, M) => { seaBattery(k, M, 16.8); };
ADD[13] = (k, M) => { lighthouse(k, M, 33.4, -57.5, 22); gunDrum(k, -3.2, -24.2, Y + 23.43, 1.6, PLAT, null, true); };
ADD[14] = (k, M) => { coastalBattery(k, M, 28); };
ADD[15] = (k, M) => { // radar station: an observation tower with a gun on it, three lattice masts with aerial curtains, and a receiver hut
  flakTower(k, M, -37, -24.5, 5, 4.6, 17.5, [[-37, -24.5]]);
  chainMast(k, M, -60, -24, 26); chainMast(k, M, -60, -37, 26); chainMast(k, M, -68, -30, 22);
  const x = -55, z = -42; mbox(M, M2.brick, x, Y + 1.4, z, 4, 2.8, 3); mbox(M, M2.concrete, x, Y + 2.95, z, 4.6, .3, 3.6); mbox(M, M2.concrete, x, Y + .2, z, 4.3, .4, 3.3);
  windows(k, x, z, Math.PI, 1, 1.52, Y + 1.6, 1, 2, { w: .7, h: .8, lit: .8 }); k.box(MT.wood, x + 2.03, Y + 1.2, z, .06, 2, .95, 0, 0x4d5a48);
  mcyl(M, M2.white, x, Y + 3.9, z, .8, .8, 1.6, 24, 1); msph(M, M2.white, x, Y + 4.7, z, 1.1, 1.1, 1.1, 28, Math.PI / 2);
};
ADD[16] = (k, M) => { cathedral(k, M, -10, -53); };
ADD[17] = (k, M) => { seaBattery(k, M, -18.7); palace(k, M, 14.5, -60); clockTower(k, M, 26, -63, 14); };
ADD[18] = (k, M) => { // a walled town of brick, render and timber-framed houses
  const styles = ['tudor', 'brick', 'render', 'brick', 'tudor', 'render'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
    const x = -27.5 - i * 3.6, z = -53.5 - r * 6.2, h = 4.6 + srnd() * 2.4;
    townhouse(k, M, x, z, 3.4, 4.4, h, styles[(i + r * 2) % styles.length], 0);
  }
  for (let r = 0; r < 3; r++) mbox(M, M2.cobble, -33, Y + .03, -56.6 - r * 6.2, 16, .06, 1.8, 0, 2);
  mbox(M, M2.cobble, -25.4, Y + .03, -59.5, 1.6, .06, 18, 0, 2);
  // town wall and gate
  wall(k, -42.5, -49.5, -42.5, -71.5, Y, 4, 1.1, { c: [-30, -60], crenel: true, slits: 3 }); wall(k, -42.5, -71.5, -24, -71.5, Y, 4, 1.1, { c: [-30, -60], crenel: true, slits: 3 });
  roundTower(k, -42.5, -49.5, Y, 1.8, 6, { roof: 'cone', slits: 3 }); roundTower(k, -42.5, -71.5, Y, 1.8, 6, { roof: 'cone', slits: 3 }); roundTower(k, -24, -71.5, Y, 1.8, 6, { roof: 'cone', slits: 3 });
  // market cross and a well in the square
  for (let i = 0; i < 4; i++) mcyl(M, M2.ashlar, -33, Y + .12 + i * .22, -62.5, 1.7 - i * .3, 1.7 - i * .3, .24, 8); mcyl(M, M2.ashlar, -33, Y + 2.2, -62.5, .25, .3, 3.4, 8, 1); k.add(G.box, MT.stone, -33, Y + 3.9, -62.5, .9, .2, .2, 0, 0, 0, 0xe8e3d6);
};
ADD[19] = (k, M) => { donjon(k, M, 0, -34, 2.2, 22); makeBanner(k, 0, Y + 20, -36.3, 1.4, 4.2, Math.PI); };
ADD[20] = (k, M) => { // ironclad: bolted armour plate along the sea front and two iron cupolas
  for (const s of [-1, 1]) { gruson(k, M, s * 6.4, -1.5);
    const a = s > 0 ? 5 : -16.4, b = a + 11.4; mrun(M, M2.shield, a, -5.6, b, -5.6, 0, 1, [[.62, Y + 1.05], [.76, Y + 1.12], [.76, Y + 3.9], [.62, Y + 3.97]], { caps: true });
    for (let i = 0; i <= 6; i++) { const px = lerp(a + .12, b - .12, i / 6); k.box(M2.blackIron, px, Y + 2.5, -4.82, .24, 2.8, .08); for (let j = 0; j < 7; j++) k.add(G.sph, MT.iron, px, Y + 1.3 + j * .4, -4.77, .1, .1, .07); } }
  mrev(M, M2.shield, 0, -4.1, [[3.74, Y + 1.15], [3.9, Y + 1.2], [3.84, Y + 3.95], [3.66, Y + 4]], { a0: -1.5, a1: 1.5, caps: true, seg: 32 }); for (let i = 0; i <= 10; i++) { const a = -1.45 + i * .29; k.box(M2.blackIron, Math.sin(a) * 3.87, Y + 2.58, -4.1 + Math.cos(a) * 3.87, .2, 2.7, .09, a); for (let j = 0; j < 7; j++) k.add(G.sph, MT.iron, Math.sin(a) * 3.93, Y + 1.4 + j * .39, -4.1 + Math.cos(a) * 3.93, .1, .1, .1); }
};
ADD[21] = (k, M) => { dreadnought(k, M, -49, Y + 5.2, -29); };
ADD[22] = (k, M) => { airshipHarbour(k, M, -47, -45); };
ADD[23] = (k, M) => { aegisLine(k, M, [-28, -24.2, -8.7, -3.4, 3.4, 8.7, 20.9]); };
ADD[24] = (k, M) => { britannia(k, M, 0, -61.8); };
ADD[25] = (k, M) => { // Eternal Refort: gold leaf, beacons and a vast St George's cross over the donjon
  const gild = (x0, z0, x1, z1, o, y, h) => { const e = o + .07; for (const [a, b, c, d, nx, nz] of [[x0, z1, x1, z1, 0, 1], [x0, z0, x1, z0, 0, -1], [x0, z0, x0, z1, -1, 0], [x1, z0, x1, z1, 1, 0]]) mrun(M, M2.gold, a - (nz ? e : 0), b - (nx ? e : 0), c + (nz ? e : 0), d + (nx ? e : 0), nx, nz, [[o - .01, Y + y - .04], [e, Y + y], [e, Y + y + h], [o - .01, Y + y + h + .04]]); };
  gild(-19, -37, 19, -5.6, .6, 4.1, .16); gild(-13, -31, 13, -10.5, .8, 7.95, .2); gild(-6, -27, 6, -15, .36, 17.9, .22);
  const ring = (x, z, r, y) => mrev(M, M2.gold, x, z, [[r, Y + y - .05], [r + .1, Y + y], [r + .1, Y + y + .2], [r, Y + y + .25]]);
  for (const [x, z, r, y] of [[-13, -10.5, 3.4, 12.8], [13, -10.5, 3.4, 12.8], [-13, -31, 3.4, 11.8], [13, -31, 3.4, 11.8], [-19, -5.6, 2.4, 6.5], [19, -5.6, 2.4, 6.5], [-19, -37, 2.4, 6.3], [19, -37, 2.4, 6.3], [23.4, -9.6, 1.95, 9.8], [28.2, -18, 1.9, 6.2], [28.2, -24.8, 1.9, 6.2], [0, -34, 2.2, 20.6], [0, -34, 2.7, 22.6]]) ring(x, z, r, y);
  for (const s of [-1, 1]) mrev(M, M2.gold, s * 11.5, -2.4, [[3.45, Y + 3.07], [3.56, Y + 3.1], [3.56, Y + 3.22], [3.45, Y + 3.25]]);
  k.add(G.cyl, MT.iron, 0, Y + 33, -34, .12, 8, .12); k.add(G.sph, MT.gold, 0, Y + 37.1, -34, .4, .4, .4); makeFlag(k, 0, Y + 36.6, -34, 4.6, 2.8, MT.cross, -Math.PI / 2, true);
  for (const [x, y, z] of [[-19, 8.2, -7.7], [19, 8.2, -7.7], [-13, 14.6, -13.5], [13, 14.6, -13.5], [-11.5, 3.7, -4.6], [11.5, 3.7, -4.6], [31, 1, -18.6], [31, 1, -24.2], [33.4, 27.6, -57.5]]) brazier(k, x, Y + y, z); // behind the gun drums and lower than them
  for (const s of [-1, 1]) makeBanner(k, s * 19.95, Y + 4.05, s > 0 ? -12 : -21.5, 1.6, 3.4, s * Math.PI / 2);
};
/* turrets added at each stage. How many each stage adds never changes, because saved games remember their turrets by number */
const NEW_TIERS = [
  ['Barbican and moat', [[23.4, 12.8, -9.6]]], ['Concentric castle', [[-5.6, 11, -10.2]]], ['Tudor device fort', [[-11.5, 4.32, -2.4], [11.5, 4.32, -2.4]]],
  ['Star-fort outworks', [[5.6, 11, -10.2]]], ['Martello line', [[27, 8.2, -5.6], [-45, 8.2, -12]]], ['Napoleonic redoubt', [[3.2, 25.03, -24.2]]], ['Victorian sea battery', [[16.8, -.2, edgeZ(16.8) + 1.9]]],
  ['Lighthouse battery', [[-3.2, 25.03, -24.2]]], ['Coastal gun battery', [[25.3, -.2, edgeZ(28) + 2], [30.7, -.2, edgeZ(28) + 2]]], ['Radar station', [[-37, 19.2, -24.5]]], ['Cathedral close', []], ['Palace of Refort', [[-18.7, -.2, edgeZ(-18.7) + 1.9]]],
  ['Walled fortress town', []], ['Great donjon', []], ['Ironclad front', []], ['Dreadnought turret', []], ['Sky harbour', []], ['Aegis shield line', []], ["Britannia's watch", []], ['Eternal Refort', []],
];
NEW_TIERS.forEach(([name, add], i) => {
  const n = 6 + i, prev = TIERS[n - 1];
  TIERS[n] = { name, hp: 680 + (i + 1) * 150, gun: prev.gun, slots: prev.slots.concat(add) };
  BUILD[n] = k => { BUILD[5](k); for (let j = 6; j <= n; j++) ADD[j](k, k.M); };
});
