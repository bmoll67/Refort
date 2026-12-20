// ================= twenty more fortress tiers beyond Castle Refort =================
// Each tier keeps everything below it and adds a new layer of history: moat and barbican, concentric walls,
// Tudor artillery lobes, star-fort outworks, Martello towers, a brick redoubt, a Victorian granite battery,
// a lighthouse, concrete coastal guns, radar masts, a cathedral, a palace with a working clock, a walled town,
// a great donjon, ironclad cupolas, a dreadnought turret, an airship harbour, an energy shield, Britannia,
// and finally gold.
// Big surfaces use world-scaled UVs (so stone, brick and concrete keep a true size) and are merged per material.
const TX2 = {};
{
  let s2 = 99; const q = () => ((s2 = (s2 * 16807) % 2147483647) / 2147483647);
  const jit = (c, a) => { const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16), d = (q() - .5) * a; return `rgb(${clamp(r + d, 0, 255) | 0},${clamp(g + d, 0, 255) | 0},${clamp(b + d * .9, 0, 255) | 0})`; };
  const grain = (g, w, h, n, a, cols) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * q(); g.fillStyle = cols[(q() * cols.length) | 0]; g.fillRect(q() * w, q() * h, 1 + q() * 2, 1 + q() * 2); } g.globalAlpha = 1; };
  // dressed ashlar: four courses of long blocks with recessed joints
  TX2.ashlar = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#8f887a'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) { let x = -(r % 2) * 40 - q() * 20; while (x < w) { const bw = 60 + q() * 50; g.fillStyle = jit('#d6cfbf', 34); g.fillRect(x + 2, r * 64 + 2, bw - 4, 60); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, r * 64 + 2, bw - 4, 3); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x + 2, r * 64 + 59, bw - 4, 3); x += bw; } }
    grain(g, w, h, 4000, .25, ['#fff', '#6e675b', '#b5ad9c']);
    for (let i = 0; i < 14; i++) { const x = q() * w; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(60,55,45,0)'); gr.addColorStop(1, 'rgba(60,55,45,.18)'); g.fillStyle = gr; g.fillRect(x, q() * h * .5, 3 + q() * 8, h); }
  });
  TX2.brick = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#b9ad98'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 10; r++) { const off = (r % 2) * 32; for (let x = -off; x < w; x += 64) { g.fillStyle = jit(q() < .1 ? '#6e3326' : '#9b4b36', 40); g.fillRect(x + 2, r * 25.6 + 2, 60, 22); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(x + 2, r * 25.6 + 21, 60, 3); } }
    grain(g, w, h, 3000, .3, ['#3a1a10', '#d08a6a', '#e0c0a0']);
  });
  TX2.concrete = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#a7a59c'; g.fillRect(0, 0, w, h); grain(g, w, h, 9000, .22, ['#8a887f', '#c5c3ba', '#6f6d66']);
    for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(60,58,52,.25)'; g.fillRect(0, y, w, 1.5); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(90,88,80,.2)'; g.fillRect(q() * w, y + 2, 1, 28); } }
    for (let i = 0; i < 10; i++) { const x = q() * w, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,60,40,.25)'); gr.addColorStop(1, 'rgba(70,60,40,0)'); g.fillStyle = gr; g.fillRect(x, 0, 4 + q() * 10, h * (.3 + q() * .6)); }
  });
  TX2.camo = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#8c8a74'; g.fillRect(0, 0, w, h);
    for (const c of ['#5d6540', '#6e5a3e', '#3f4530']) for (let i = 0; i < 9; i++) { g.fillStyle = c; g.beginPath(); const x = q() * w, y = q() * h; g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x + Math.cos(k / 9 * TAU) * (20 + q() * 40), y + Math.sin(k / 9 * TAU) * (14 + q() * 30)); g.fill(); }
    grain(g, w, h, 6000, .25, ['#2a2a22', '#bcb8a2']);
    for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(40,40,30,.25)'; g.fillRect(0, y, w, 1.5); }
  });
  TX2.granite = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#5b5650'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) { const x = c * 128 + (r % 2) * 64; for (const xx of [x, x - 256]) { g.fillStyle = jit('#a49c94', 26); g.fillRect(xx + 3, r * 128 + 3, 122, 122); } }
    grain(g, w, h, 14000, .4, ['#2c2a28', '#e8e2dc', '#c9a8a0', '#7a7470']);
    g.fillStyle = 'rgba(255,255,255,.08)'; for (let r = 0; r < 2; r++) g.fillRect(0, r * 128 + 3, w, 6);
  });
  TX2.render = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#ddd5c3'; g.fillRect(0, 0, w, h); grain(g, w, h, 6000, .18, ['#fff', '#a89f8c', '#c4b9a2']);
    for (let i = 0; i < 18; i++) { const x = q() * w, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(90,80,60,.22)'); gr.addColorStop(1, 'rgba(90,80,60,0)'); g.fillStyle = gr; g.fillRect(x, 0, 2 + q() * 6, h * q()); }
  });
  TX2.patina = tex(128, 128, (g, w, h) => {
    g.fillStyle = '#5f9c86'; g.fillRect(0, 0, w, h); grain(g, w, h, 3000, .35, ['#3f7a64', '#8cc4ae', '#4a6a50', '#b08a52']);
    for (let x = 0; x < w; x += 16) { g.fillStyle = 'rgba(30,60,50,.35)'; g.fillRect(x, 0, 1.5, h); }
  });
  TX2.steel = tex(128, 128, (g, w, h) => {
    g.fillStyle = '#6a7076'; g.fillRect(0, 0, w, h); grain(g, w, h, 2500, .25, ['#4a5056', '#8a9096', '#6a4a32']);
    g.strokeStyle = 'rgba(30,34,38,.7)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2);
    g.fillStyle = '#3a3e42'; for (let i = 8; i < w; i += 14) for (const y of [6, h - 6]) { g.beginPath(); g.arc(i, y, 2.2, 0, TAU); g.fill(); g.beginPath(); g.arc(y, i, 2.2, 0, TAU); g.fill(); }
  });
  TX2.gravel = tex(128, 128, (g, w, h) => { g.fillStyle = '#a69f8f'; g.fillRect(0, 0, w, h); grain(g, w, h, 5000, .5, ['#7d7668', '#cfc8b8', '#5d574d', '#e8e2d4']); });
  TX2.cobble = tex(128, 128, (g, w, h) => { g.fillStyle = '#4e4a44'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 12) for (let x = -(y / 12 % 2) * 7; x < w; x += 14) { g.fillStyle = jit('#8a8478', 40); g.beginPath(); g.ellipse(x + 7, y + 6, 6, 5, 0, 0, TAU); g.fill(); } });
  TX2.lead = tex(128, 128, (g, w, h) => { g.fillStyle = '#5c6068'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 21) { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x, 0, 2, h); g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(x + 2, 0, 2, h); } grain(g, w, h, 1500, .2, ['#fff', '#30343a']); });
  // a clock dial, a rose window and a stone-mullioned lancet
  TX2.clock = tex(256, 256, (g, w, h) => {
    const c = w / 2; g.fillStyle = '#1d2433'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2ead2'; g.beginPath(); g.arc(c, c, c - 8, 0, TAU); g.fill();
    g.strokeStyle = '#b8902e'; g.lineWidth = 8; g.stroke(); g.fillStyle = '#1b1b1b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 26px Georgia,serif';
    const RN = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; g.fillText(RN[i], c + Math.cos(a) * (c - 36), c + Math.sin(a) * (c - 36)); }
    for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.fillRect(c + Math.cos(a) * (c - 16) - 1.5, c + Math.sin(a) * (c - 16) - 1.5, 3, 3); }
    g.strokeStyle = '#b8902e'; g.lineWidth = 2; g.beginPath(); g.arc(c, c, c * .45, 0, TAU); g.stroke();
  });
  TX2.rose = tex(256, 256, (g, w, h) => {
    const c = w / 2; g.fillStyle = '#2a2420'; g.fillRect(0, 0, w, h);
    const cols = ['#2a4fa8', '#b0262c', '#d9a72e', '#2e7a46', '#6a2a8a'];
    for (let ring = 3; ring >= 0; ring--) { const n = 8 + ring * 4, r0 = 18 + ring * 26; for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU; g.fillStyle = cols[(i + ring) % cols.length]; g.beginPath(); g.moveTo(c, c); g.arc(c, c, r0 + 24, a0 + .03, a1 - .03); g.fill(); } }
    g.strokeStyle = '#d8d0bd'; g.lineWidth = 5; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * 124, c + Math.sin(a) * 124); g.stroke(); }
    for (const r of [20, 46, 72, 98, 124]) { g.beginPath(); g.arc(c, c, r, 0, TAU); g.stroke(); }
    g.globalCompositeOperation = 'destination-in'; g.beginPath(); g.arc(c, c, 126, 0, TAU); g.fill();
  });
  TX2.lancet = tex(64, 160, (g, w, h) => { g.fillStyle = '#1e2a3a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.fillStyle = ['#2a4fa8', '#b0262c', '#d9a72e', '#2e7a46'][i % 4]; g.globalAlpha = .5; g.fillRect((i % 4) * 16, Math.floor(i / 4) * 16, 15, 15); } g.globalAlpha = 1; g.strokeStyle = '#8a8478'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); for (let y = 30; y < h; y += 30) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, 1, 1);
  TX2.hex = null;
}
const M2 = {
  ashlar: std({ map: TX2.ashlar, roughness: .9 }), brick: std({ map: TX2.brick, roughness: .92 }), concrete: std({ map: TX2.concrete, roughness: .95 }),
  camo: std({ map: TX2.camo, roughness: .95 }), granite: std({ map: TX2.granite, roughness: .7, metalness: .05 }), render: std({ map: TX2.render, roughness: .95 }),
  patina: std({ map: TX2.patina, roughness: .6, metalness: .3 }), steel: std({ map: TX2.steel, roughness: .5, metalness: .55 }), gravel: std({ map: TX2.gravel, roughness: 1 }),
  cobble: std({ map: TX2.cobble, roughness: .95 }), lead: std({ map: TX2.lead, roughness: .55, metalness: .4 }), slate: std({ map: TX.slate, roughness: .7, metalness: .05 }),
  tile: std({ map: TX.tile, roughness: .8 }), wood: std({ map: TX.wood, roughness: .85 }), grass: std({ map: TX.grass, color: 0xb8c8a0, roughness: 1 }),
  white: std({ color: 0xf2efe8, roughness: .6 }), red: std({ color: 0xb8262c, roughness: .55 }), iron: MT.iron, gold: MT.gold, dark: MT.dark,
  bronze: std({ color: 0xc9a050, roughness: .32, metalness: .9 }), glass: std({ color: 0x9fd0ff, emissive: 0xffe9a8, emissiveIntensity: .7, roughness: .1, metalness: .2, transparent: true, opacity: .75 }),
  blackIron: std({ color: 0x1e2124, roughness: .45, metalness: .7 }), water: MT.water,
  clock: std({ map: TX2.clock, roughness: .5 }), rose: std({ map: TX2.rose, emissive: 0x332211, roughness: .4, transparent: true, alphaTest: .5 }), lancet: std({ map: TX2.lancet, roughness: .4 }),
};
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
      const m = new THREE.Mesh(mg, mat); m.castShadow = true; m.receiveShadow = true; out.add(m);
    }
    return out;
  }
}
const _tm = new THREE.Matrix4(), _tq = new THREE.Quaternion(), _te = new THREE.Euler(), _tv = new THREE.Vector3(), _ts = new THREE.Vector3(1, 1, 1);
const TM = (x, y, z, rx = 0, ry = 0, rz = 0) => _tm.compose(_tv.set(x, y, z), _tq.setFromEuler(_te.set(rx, ry, rz, 'YXZ')), _ts.set(1, 1, 1));
function uvMul(g, su, sv) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * su, u.getY(i) * sv); return g; }
// box with texture at its true size (ts = world units per texture tile)
function mbox(M, mat, x, y, z, sx, sy, sz, ry = 0, ts = 2.4, rx = 0, rz = 0) {
  const g = new THREE.BoxGeometry(sx, sy, sz), u = g.attributes.uv, f = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let i = 0; i < 24; i++) { const s = f[i >> 2]; u.setXY(i, u.getX(i) * s[0] / ts, u.getY(i) * s[1] / ts); }
  return M.push(mat, g, TM(x, y, z, rx, ry, rz));
}
function mcyl(M, mat, x, y, z, rt, rb, h, seg = 24, ts = 2.4, o = {}) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, o.hs || 1, !!o.open, o.t0 || 0, o.tl || TAU); uvMul(g, Math.round(TAU * Math.max(rt, rb) / ts) || 1, h / ts);
  return M.push(mat, g, TM(x, y, z, o.rx || 0, o.ry || 0, o.rz || 0));
}
function mcone(M, mat, x, y, z, r, h, seg = 16, ts = 2, ry = 0) { const g = new THREE.ConeGeometry(r, h, seg); uvMul(g, Math.round(TAU * r / ts) || 1, h / ts); return M.push(mat, g, TM(x, y, z, 0, ry, 0)); }
function mlathe(M, mat, pts, x, y, z, seg = 32, ts = 2.4, ry = 0) {
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const R0 = Math.max(...pts.map(p => p[0])), g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg); uvMul(g, Math.round(TAU * R0 / ts) || 1, L / ts);
  return M.push(mat, g, TM(x, y, z, 0, ry, 0));
}
function msph(M, mat, x, y, z, sx, sy, sz, seg = 20, part) { const g = part ? new THREE.SphereGeometry(1, seg, seg >> 1, 0, TAU, 0, part) : new THREE.SphereGeometry(1, seg, seg >> 1); g.scale(sx, sy, sz); return M.push(mat, g, TM(x, y, z)); }
// a strut from a to b
function mseg(M, mat, a, b, r, seg = 5) { const d = _tv.subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r, r, L, seg); g.translate(0, L / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); return M.push(mat, g); }
// prism roof (ridge along z before rotation)
function mroof(M, mat, x, y, z, w, l, h, ry = 0, ts = 2) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: l, bevelEnabled: false }); g.translate(0, 0, -l / 2); uvMul(g, 1 / ts, 1 / ts);
  return M.push(mat, g, TM(x, y, z, 0, ry, 0));
}
function mhip(M, mat, x, y, z, w, l, h, ts = 2) { // hipped roof: 4-sided pyramid stretched
  const g = new THREE.ConeGeometry(Math.SQRT1_2, 1, 4, 1); g.rotateY(Math.PI / 4); g.scale(w, h, l); g.translate(0, h / 2, 0); uvMul(g, w / ts * 2, h / ts * 2); return M.push(mat, g, TM(x, y, z));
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
    k.box(o.mat || MT.dark, px, y, pz, w, h, .06, ry, o.col || 0xffffff);
    if (o.lit && srnd() < o.lit) k.box(MT.glow, px + nx * .01, y, pz + nz * .01, w * .8, h * .85, .04, ry);
    k.box(MT.stone, px + nx * .05, y - h / 2 - .08, pz + nz * .05, w + .25, .12, .18, ry, o.sill || 0xe8e3d6);
    if (o.lintel !== false) k.box(MT.stone, px + nx * .05, y + h / 2 + .1, pz + nz * .05, w + .2, .18, .14, ry, o.sill || 0xe8e3d6);
    if (o.pane) { k.box(MT.stone, px + nx * .04, y, pz + nz * .04, .05, h, .05, ry, 0xf2efe8); k.box(MT.stone, px + nx * .04, y + h * .1, pz + nz * .04, w, .05, .05, ry, 0xf2efe8); }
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
function moatRun(k, M, x1, z1, x2, z2, w = 3) {
  const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(x2 - x1, z2 - z1), nx = Math.cos(ry), nz = -Math.sin(ry), cx = (x1 + x2) / 2, cz = (z1 + z2) / 2;
  mbox(M, M2.water, cx, Y + .07, cz, w, .1, len + w, ry, 4);
  for (const s of [-1, 1]) { mbox(M, M2.ashlar, cx + nx * s * (w / 2 + .3), Y + .2, cz + nz * s * (w / 2 + .3), .6, .4, len + w + .6, ry, 2); mbox(M, M2.ashlar, cx + nx * s * (w / 2 + .3), Y + .43, cz + nz * s * (w / 2 + .3), .72, .08, len + w + .72, ry, 2); }
  // reeds and lily pads for life
  for (let i = 0; i < len / 3; i++) { const t = srnd(), s = srnd() < .5 ? -1 : 1, px = lerp(x1, x2, t) + nx * s * (w / 2 - .25), pz = lerp(z1, z2, t) + nz * s * (w / 2 - .25); for (let j = 0; j < 4; j++) k.add(G.cyl, MT.wood, px + srr(-.2, .2), Y + .45, pz + srr(-.2, .2), .04, .7 + srnd() * .4, .04, srr(-.2, .2), 0, srr(-.2, .2), 0x6f8a3a); }
  for (let i = 0; i < len / 5; i++) { const t = srnd(), px = lerp(x1, x2, t) + nx * srr(-1, 1), pz = lerp(z1, z2, t) + nz * srr(-1, 1); k.add(G.cyl, MT.wood, px, Y + .13, pz, .5, .02, .5, 0, 0, 0, 0x4f7a32); }
}
function artilleryLobe(k, M, x, z, r, h) { // Tudor device-fort bastion: battered base, rolled parapet, gun ports
  mlathe(M, M2.ashlar, [[0, 0], [r + .5, 0], [r + .5, .3], [r, h * .9], [r + .15, h * .95], [r + .2, h + .3], [r, h + .75], [r - .7, h + .85], [r - .9, h + .4], [0, h + .4]], x, Y, z, 40, 2.4);
  mlathe(M, M2.ashlar, [[r + .25, h * .45], [r + .4, h * .48], [r + .4, h * .54], [r + .25, h * .57]].map(p => [p[0] - (p[1] / h) * .5 * 0, p[1]]), x, Y, z, 40, 1); // cordon
  for (let i = 0; i < 7; i++) { const a = -1.35 + i / 6 * 2.7, cx = x + Math.sin(a) * (r + .05), cz = z + Math.cos(a) * (r + .05);
    k.box(MT.dark, cx, Y + h + .35, cz, 1, .55, .9, a);
    k.add(G.cyl, MT.iron, x + Math.sin(a) * (r + .3), Y + h + .35, z + Math.cos(a) * (r + .3), .32, 1.3, .32, Math.PI / 2, a, 0);
    k.add(G.cyl, MT.iron, x + Math.sin(a) * (r + .9), Y + h + .35, z + Math.cos(a) * (r + .9), .4, .14, .4, Math.PI / 2, a, 0);
    k.box(MT.dark, x + Math.sin(a) * (r + .05), Y + h * .5, z + Math.cos(a) * (r + .05), .7, .5, .6, a); }
  mcyl(M, M2.gravel, x, Y + h + .42, z, r - .85, r - .85, .04, 32, 2);
}
function ravelin(k, M, x, z, ry, L, W, h) { // triangular outwork with a sloped scarp, grass top and a parapet
  // the shapes are drawn with the tip at -y: after rotateX(-PI/2) that puts it at +z, so the stone body points the same way as the parapets, guns and tip below
  const s = new THREE.Shape(); s.moveTo(0, -L); s.lineTo(W / 2, 0); s.lineTo(-W / 2, 0); s.closePath();
  const ext = (sh, d, y, mat, sc = 1) => { const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: .01, bevelSize: sc, bevelSegments: 1 }); g.rotateX(-Math.PI / 2); uvMul(g, .4, .4); M.push(mat, g, TM(x, Y + y, z, 0, ry, 0)); };
  ext(s, h - .9, .9 + 0, M2.ashlar, .01);
  const s2 = new THREE.Shape(); s2.moveTo(0, -L - 1.4); s2.lineTo(W / 2 + 1.2, .5); s2.lineTo(-W / 2 - 1.2, .5); s2.closePath(); ext(s2, .9, 0, M2.ashlar, .01); // battered foot
  const s3 = new THREE.Shape(); s3.moveTo(0, -L + 1.6); s3.lineTo(W / 2 - 1.1, -.6); s3.lineTo(-W / 2 + 1.1, -.6); s3.closePath(); ext(s3, .05, h + .02, M2.grass, .01);
  const tip = [x + Math.sin(ry) * L, z + Math.cos(ry) * L], c1 = [x + Math.cos(ry) * W / 2, z - Math.sin(ry) * W / 2], c2 = [x - Math.cos(ry) * W / 2, z + Math.sin(ry) * W / 2];
  return { tip, c1, c2 };
}
function martello(k, M, x, z) {
  const h = 7;
  mlathe(M, M2.render, [[0, 0], [3.7, 0], [3.7, .3], [3.05, h - .6], [3.25, h - .5], [3.25, h - .2], [3.1, h + .6], [2.85, h + .7], [2.75, h - .1], [0, h - .1]], x, Y, z, 44, 3);
  mcyl(M, M2.ashlar, x, Y + h - .35, z, 3.3, 3.3, .22, 44, 1.5);
  mcyl(M, M2.gravel, x, Y + h - .08, z, 2.7, 2.7, .04, 30, 2);
  k.add(G2.torus, MT.iron, x, Y + h - .02, z, 3.4, 3.4, 3.4, Math.PI / 2, 0, 0); // traversing rail
  // door high on the landward (camera) side with a ladder, and windows
  const a = Math.PI; k.box(MT.wood, x + Math.sin(a) * 3.25, Y + 3.6, z + Math.cos(a) * 3.25, 1.1, 1.9, .12, a, 0x4a3020);
  for (let i = 0; i < 9; i++) k.box(MT.wood, x + Math.sin(a) * 3.8, Y + .3 + i * .33, z + Math.cos(a) * 3.8, 1, .06, .08, a, 0x6d482d);
  for (const s of [-1, 1]) k.box(MT.wood, x + Math.sin(a) * 3.8 + s * .5, Y + 1.5, z + Math.cos(a) * 3.8, .08, 3, .08, a, 0x5b3d24);
  for (const b of [a + .9, a - .9]) k.box(MT.dark, x + Math.sin(b) * 3.2, Y + 4.4, z + Math.cos(b) * 3.2, .45, .9, .1, b);
}
function casemateGranite(k, M, x, z, w, d, h) { // Victorian granite battery with iron-shielded gun ports facing the sea
  mbox(M, M2.granite, x, Y + h / 2, z, w, h, d, 0, 3);
  mbox(M, M2.granite, x, Y + h + .15, z, w + .4, .3, d + .4, 0, 3);
  mbox(M, M2.grass, x, Y + h + .45, z - .5, w - .8, .4, d - 1.6, 0, 3);
  for (const s of [-1, 1]) { // shields on the sea face
    const px = x + s * w * .24, pz = z + d / 2 + .06;
    mbox(M, M2.steel, px, Y + h * .5, pz, 2.2, 2, .3, 0, 1.2);
    k.add(G.cyl, MT.dark, px, Y + h * .52, pz + .16, .7, .05, .7, Math.PI / 2, 0, 0);
    k.add(G.cyl, MT.iron, px, Y + h * .52, pz + .8, .36, 1.4, .36, Math.PI / 2, 0, 0);
    for (let i = 0; i < 4; i++) for (const yy of [-.85, .85]) k.add(G.sph, MT.iron, px - .9 + i * .6, Y + h * .5 + yy, pz + .17, .12, .12, .07);
  }
  // landward side (camera): magazine doors, lamp, steps
  for (const s of [-1, 0, 1]) { k.box(MT.wood, x + s * w * .3, Y + 1.1, z - d / 2 - .05, .9, 2, .1, 0, 0x2e3a28); k.box(MT.stone, x + s * w * .3, Y + 2.25, z - d / 2 - .1, 1.3, .25, .2, 0, 0xcfc8bb); }
  for (let i = 0; i < 6; i++) k.box(MT.stone, x - w / 2 - .5, Y + .15 + i * .35 * .9, z - d / 2 + .4 + i * .45, .9, .3, .45, 0, 0xb8b1a5);
}
function lighthouse(k, M, x, z, h) {
  const bands = 6; mcyl(M, M2.ashlar, x, Y + .6, z, 3.4, 3.6, 1.2, 36, 2);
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
  for (let i = 0; i < 6; i++) { const yy = 3 + i * (h - 5) / 6, a = Math.PI + (i % 2 ? .35 : -.35), r = lerp(2.6, 1.7, (yy - 1.2) / (h - 1.2)) + .02; k.box(MT.dark, x + Math.sin(a) * r, Y + yy, z + Math.cos(a) * r, .5, .9, .06, a); }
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
function concreteBattery(k, M, x, z, ry) { // WW2-style casemate with a long naval gun
  mbox(M, M2.camo, x, Y + 1.7, z, 6, 3.4, 6, ry, 3);
  mbox(M, M2.camo, x, Y + 3.8, z, 7.6, .9, 7.6, ry, 3);
  const fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry);
  mbox(M, M2.dark, x + fx * 3.02, Y + 2.1, z + fz * 3.02, .2, 1.4, 4, ry + Math.PI / 2, 2);
  const gun = new THREE.Group(); gun.position.set(x + fx * 2.4, Y + 2.1, z + fz * 2.4); gun.rotation.y = ry; k.obj(gun);
  const st = std({ color: 0x5d6347, roughness: .6, metalness: .4 });
  mesh(new THREE.CylinderGeometry(.22, .28, 7.5, 18), st, 0, 0, 3.75, 1, 1, 1, Math.PI / 2, 0, 0, gun);
  mesh(new THREE.CylinderGeometry(.33, .33, .6, 18), st, 0, 0, 7.3, 1, 1, 1, Math.PI / 2, 0, 0, gun);
  mesh(new THREE.BoxGeometry(1.6, 1.2, 1.4), st, 0, 0, 0, 1, 1, 1, 0, 0, 0, gun);
  dyn(() => { const ay = aimYaw(gun.position.x, gun.position.z, ry); let d = ay - ry; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; gun.rotation.y = lerp(gun.rotation.y, ry + clamp(d, -.45, .45), .05); });
  // sandbags, ammo lockers, a periscope hood and stencils on the camera side
  for (let i = 0; i < 9; i++) { const a = ry + Math.PI + (i - 4) * .22; k.add(G.bag, MT.bag, x + Math.sin(a) * 4.6, Y + .22, z + Math.cos(a) * 4.6, 1, .44, .6, 0, a + Math.PI / 2, 0, 0xc9b98f); k.add(G.bag, MT.bag, x + Math.sin(a + .11) * 4.6, Y + .6, z + Math.cos(a + .11) * 4.6, 1, .44, .6, 0, a + Math.PI / 2, 0, 0xd8c9a2); }
  mbox(M, M2.steel, x - fx * 3.3 + sx * 1.6, Y + .6, z - fz * 3.3 + sz * 1.6, 1.4, 1.2, .8, ry, 1);
  mcyl(M, M2.steel, x - fx * 1.5, Y + 4.55, z - fz * 1.5, .35, .35, .6, 12, 1);
}
function chainMast(k, M, x, z, h) {
  lattice(M, M2.steel, x, z, Y, h, 3.2, .9, 8, .06);
  for (let i = 1; i <= 4; i++) { const y = Y + h * (.35 + i * .14); mseg(M, M2.steel, new THREE.Vector3(x - 3.4, y, z), new THREE.Vector3(x + 3.4, y, z), .07); for (let j = -3; j <= 3; j++) mseg(M, M2.blackIron, new THREE.Vector3(x + j, y, z), new THREE.Vector3(x + j, y - 1.6, z), .02, 3); }
  k.add(G.sph, MT.glow, x, Y + h + .2, z, .5, .5, .5);
  for (const s of [-1, 1]) for (const t of [-1, 1]) mseg(M, M2.blackIron, new THREE.Vector3(x + s * .5, Y + h * .8, z + t * .5), new THREE.Vector3(x + s * 9, Y + .1, z + t * 9), .025, 3); // guy wires
  mbox(M, M2.concrete, x, Y + .3, z, 4, .6, 4, 0, 2);
}
function cathedral(k, M, x, z) { // nave along x, tower and spire at the -x end; the rose window and doors face the camera (-z)
  const L = 14, W = 6, H = 8.5;
  mbox(M, M2.ashlar, x, Y + H / 2, z, L, H, W, 0, 2.4);
  mroof(M, M2.lead, x, Y + H, z, W + .6, L + .2, 4.2, Math.PI / 2, 1.5);
  for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) { const bx = x - L / 2 + .3 + i * (L - .6) / 6; mbox(M, M2.ashlar, bx, Y + H * .42, z + s * (W / 2 + .45), .7, H * .84, .9, 0, 2); mcone(M, M2.ashlar, bx, Y + H * .84 + .9, z + s * (W / 2 + .45), .45, 1.8, 4, 1, Math.PI / 4); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const wx = x - L / 2 + 1.4 + i * (L - 2.8) / 5.3; const m = new THREE.Mesh(new THREE.PlaneGeometry(.9, 3.2), M2.lancet); m.position.set(wx, Y + H * .55, z + s * (W / 2 + .01)); m.rotation.y = s > 0 ? 0 : Math.PI; k.obj(m); }
  // tower
  const tx = x - L / 2 - 2.2; mbox(M, M2.ashlar, tx, Y + 8, z, 5, 16, 5, 0, 2.4);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { mbox(M, M2.ashlar, tx + a * 2.5, Y + 8, z + b * 2.5, .8, 16.4, .8, 0, 2); mcone(M, M2.ashlar, tx + a * 2.5, Y + 17.4, z + b * 2.5, .5, 2.4, 6, 1); k.add(G.sph, MT.gold, tx + a * 2.5, Y + 18.7, z + b * 2.5, .22, .22, .22); }
  merlons(k, tx - 2.4, z - 2.5, tx + 2.4, z - 2.5, Y + 16, .3, 0xd8d0be, MT.stone, .9); merlons(k, tx - 2.4, z + 2.5, tx + 2.4, z + 2.5, Y + 16, .3, 0xd8d0be, MT.stone, .9);
  mcone(M, M2.ashlar, tx, Y + 16 + 6.5, z, 2.4, 13, 8, 2, Math.PI / 8);
  k.add(G.cyl, MT.gold, tx, Y + 29.6, z, .1, 1.6, .1); k.add(G.box, MT.gold, tx, Y + 30, z, .9, .12, .12);
  for (const s of [-1, 1]) for (let lv = 0; lv < 2; lv++) k.box(MT.dark, tx, Y + 10 + lv * 3, z + s * 2.52, .7, 2.2, .06, 0); // belfry openings
  const rose = new THREE.Mesh(new THREE.CircleGeometry(1.6, 32), M2.rose); rose.position.set(tx, Y + 12, z - 2.53); rose.rotation.y = Math.PI; k.obj(rose);
  const rose2 = new THREE.Mesh(new THREE.CircleGeometry(2.2, 32), M2.rose); rose2.position.set(x + L / 2 + .01, Y + H * .62, z); rose2.rotation.y = Math.PI / 2; k.obj(rose2);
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
  for (let i = 0; i < 6; i++) k.box(MT.stone, x - 1.6 + i * .64, Y + .3 + (i < 3 ? 0 : 0), pz - 2.2 - i * 0, .1, .1, .1); // (studs)
  for (let i = 0; i < 4; i++) k.box(MT.stone, x, Y + .1 + i * .15, pz - 2.1 - i * .35, 5, .15, .4, 0, 0xd8d2c4); // steps
  // balustrade with urns
  for (let i = 0; i < 36; i++) { const bx = x - L / 2 + .3 + i * (L - .6) / 35; k.add(G.cyl, MT.stone, bx, Y + H + .75, z - D / 2 - .05, .14, .7, .14, 0, 0, 0, 0xece7da); }
  k.box(MT.stone, x, Y + H + 1.15, z - D / 2 - .05, L, .12, .3, 0, 0xe8e3d6);
  for (const s of [-1, 1]) for (const u of [.3, .8]) { k.add(G.sph, MT.stone, x + s * L / 2 * u, Y + H + 1.55, z - D / 2 - .05, .45, .55, .45, 0, 0, 0, 0xe8e3d6); }
  // dome
  mcyl(M, M2.ashlar, x, Y + H + 1.6, z + .4, 2.4, 2.4, 2.4, 32, 2);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mcyl(M, M2.white, x + Math.sin(a) * 2.45, Y + H + 1.6, z + .4 + Math.cos(a) * 2.45, .14, .14, 2.4, 8, 1); }
  msph(M, M2.patina, x, Y + H + 2.8, z + .4, 2.5, 2.7, 2.5, 28, Math.PI / 2);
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
  mbox(M, M2.ashlar, x, Y + h + 1.7, z, 3.8, 3.4, 3.8, 0, 2.4);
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
  mroof(M, style === 'brick' ? M2.slate : M2.tile, x, Y + h, z, d + .5, w + .2, d * .55, ry + Math.PI / 2, 1.6);
  for (const s of [-1, 1]) windows(k, x, z, ry + (s > 0 ? 0 : Math.PI), w * .28, d / 2 + .02, Y + 1.5, Math.max(1, Math.floor((h - 1) / 2.2)), 2, { w: .55, h: .9, dy: 2.2, pane: true, lit: .3, sill: 0xf2efe8 });
  k.box(MT.wood, x - fx * (d / 2 + .03), Y + .9, z - fz * (d / 2 + .03), .7, 1.8, .06, ry, [0x2e4a6a, 0x6a2020, 0x2a5a3a, 0x1d1d1d][Math.floor(srnd() * 4)]);
  mbox(M, M2.brick, x + Math.cos(ry) * w * .3, Y + h + d * .45, z - Math.sin(ry) * w * .3, .6, 1.8, .6, ry, 1.6);
  k.add(G.cyl, MT.tile, x + Math.cos(ry) * w * .3, Y + h + d * .45 + 1.05, z - Math.sin(ry) * w * .3, .22, .4, .22, 0, 0, 0, 0xa0583c);
}
function donjon(k, M, x, z, r, h) {
  mcyl(M, M2.ashlar, x, Y + h / 2, z, r, r + .25, h, 36, 2.2);
  for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; k.box(MT.stone, x + Math.sin(a) * (r + .25), Y + h - .3, z + Math.cos(a) * (r + .25), .3, .6, .35, a, 0xc7bfae); }
  mcyl(M, M2.ashlar, x, Y + h + .6, z, r + .45, r + .45, 1.2, 36, 2);
  mcone(M, M2.slate, x, Y + h + 1.2 + 3.2, z, r + .7, 6.4, 28, 1.2);
  k.add(G.sph, MT.gold, x, Y + h + 7.8, z, .45, .45, .45);
  for (let lv = 0; lv < 6; lv++) for (const a of [Math.PI - .6, Math.PI + .6, Math.PI]) k.box(MT.dark, x + Math.sin(a) * (r + .03), Y + 3 + lv * 3.2 + (a === Math.PI ? 1.4 : 0), z + Math.cos(a) * (r + .03), .2, 1, .06, a);
}
function gruson(k, M, x, z) { // chilled-iron cupola on a granite drum, twin guns that follow your aim
  mcyl(M, M2.granite, x, Y + .7, z, 1.9, 2.1, 1.4, 32, 2);
  const g = new THREE.Group(); g.position.set(x, Y + 1.4, z); k.obj(g);
  mesh(new THREE.SphereGeometry(1.6, 32, 12, 0, TAU, 0, Math.PI / 2), M2.blackIron, 0, 0, 0, 1, .6, 1, 0, 0, 0, g);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(.14, .17, 2.6, 14), M2.blackIron, s * .3, .35, 1.6, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(G.box, MT.dark, s * .3, .35, 1.38, .45, .4, .1, 0, 0, 0, g); }
  mesh(new THREE.CylinderGeometry(.25, .3, .35, 12), M2.blackIron, 0, .95, -.3, 1, 1, 1, 0, 0, 0, g);
  dyn(() => { g.rotation.y = lerp(g.rotation.y, aimYaw(x, z, 0), .06); });
}
function dreadnought(k, M, x, y, z) { // a battleship's triple turret that tracks your aim point
  mcyl(M, M2.steel, x, y + .5, z, 3.4, 3.6, 1, 40, 1.4);
  const g = new THREE.Group(); g.position.set(x, y + 1, z); k.obj(g);
  const s = new THREE.Shape(); s.moveTo(-2.8, 0); s.lineTo(2.6, 0); s.lineTo(3.2, 1.4); s.lineTo(2.4, 2.6); s.lineTo(-2.8, 2.6); s.closePath();
  const tg = new THREE.ExtrudeGeometry(s, { depth: 5.4, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2 }); tg.translate(0, 0, -2.7); tg.rotateY(-Math.PI / 2); uvMul(tg, .6, .6);
  const tm = new THREE.Mesh(tg, std({ map: TX2.steel, color: 0x9aa2aa, roughness: .45, metalness: .55 })); tm.castShadow = true; g.add(tm);
  for (let i = -1; i <= 1; i++) { mesh(new THREE.CylinderGeometry(.22, .3, 9, 18), M2.blackIron, i * 1.3, 1.1, 7.2, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.42, .42, .7, 14), std({ color: 0x9a9070, roughness: .95 }), i * 1.3, 1.1, 3.1, 1, 1, 1, Math.PI / 2, 0, 0, g); mesh(new THREE.CylinderGeometry(.27, .27, .4, 14), M2.blackIron, i * 1.3, 1.1, 11.6, 1, 1, 1, Math.PI / 2, 0, 0, g); }
  mesh(new THREE.CylinderGeometry(.18, .18, 7, 10), M2.blackIron, 0, 2.9, -1.4, 1, 1, 1, 0, 0, Math.PI / 2, g); // rangefinder arms
  for (const sx of [-1, 1]) mesh(new THREE.CylinderGeometry(.35, .35, .5, 12), M2.blackIron, sx * 3.5, 2.9, -1.4, 1, 1, 1, 0, 0, Math.PI / 2, g);
  mesh(new THREE.BoxGeometry(1, .9, 1), M2.blackIron, 0, 3, -2, 1, 1, 1, 0, 0, 0, g);
  dyn(() => { g.rotation.y = lerp(g.rotation.y, aimYaw(x, z, 0), .04); });
}
function airshipHarbour(k, M, x, z) {
  lattice(M, M2.steel, x, z, Y, 20, 4, 1.4, 6, .08);
  mcyl(M, M2.steel, x, Y + 20.5, z, 1.2, 1.2, 1, 16, 1); mcone(M, M2.steel, x, Y + 21.6, z, 1.1, 1.4, 12, 1);
  for (let i = 0; i < 8; i++) mbox(M, M2.wood, x, Y + .5 + i * 2.4, z - 2.1, 1.2, .1, .5, 0, 1); // ladder platforms
  const ship = new THREE.Group(); k.obj(ship); const sp = new THREE.Group(); ship.add(sp);
  const env = std({ color: 0xd6d3ca, roughness: .7 }), ribs = std({ color: 0xa9a598, roughness: .7 });
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), env); hull.scale.set(3.6, 3.6, 13); sp.add(hull);
  for (let i = -5; i <= 5; i++) { const t = i / 6.5, rr2 = Math.sqrt(Math.max(0, 1 - t * t)) * 3.62; const rg = new THREE.Mesh(new THREE.TorusGeometry(rr2, .05, 6, 40), ribs); rg.position.z = t * 13; sp.add(rg); }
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
  const pts = xs.map(x => new THREE.Vector3(x, Y, Math.min(edgeZ(x) - 1.4, 1.2)));
  const crys = std({ color: 0x7ad8ff, emissive: 0x3ab8ff, emissiveIntensity: 1.4, roughness: .1, metalness: .3, transparent: true, opacity: .9 });
  for (const p of pts) {
    mcyl(M, M2.steel, p.x, Y + .3, p.z, .9, 1.1, .6, 16, 1);
    mcyl(M, M2.steel, p.x, Y + 3.4, p.z, .22, .38, 6, 12, 1);
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; mseg(M, M2.steel, new THREE.Vector3(p.x + Math.sin(a) * .9, Y + .5, p.z + Math.cos(a) * .9), new THREE.Vector3(p.x + Math.sin(a) * .2, Y + 5.6, p.z + Math.cos(a) * .2), .08, 6); }
    for (const yy of [2.2, 3.4, 4.6]) k.add(G2.torus, MT.gold, p.x, Y + yy, p.z, 1.2, 1.2, 1.2, Math.PI / 2, 0, 0);
    const c = new THREE.Mesh(new THREE.OctahedronGeometry(.6, 0), crys); c.position.set(p.x, Y + 7, p.z); c.scale.y = 1.8; k.obj(c);
    dyn(t => { c.rotation.y = t * 1.3; c.position.y = Y + 7 + Math.sin(t * 2 + p.x) * .12; });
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
  const sh = new THREE.Mesh(g, mat); sh.renderOrder = 3; sh.castShadow = false; k.obj(sh);
  // crackling arcs between crystals
  const arcs = [];
  for (let i = 1; i < N; i++) { const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(16 * 3), 3)); const l = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0xbfeaff, transparent: true, opacity: .8, blending: THREE.AdditiveBlending })); k.obj(l); arcs.push([l, pts[i - 1], pts[i]]); }
  dyn(t => {
    mat.uniforms.t.value = t;
    for (const [l, a, b] of arcs) { const p = l.geometry.attributes.position; for (let j = 0; j < 16; j++) { const u = j / 15; p.setXYZ(j, lerp(a.x, b.x, u) + (j && j < 15 ? srr(-.25, .25) : 0), Y + 7 + Math.sin(u * Math.PI) * -.8 + (j && j < 15 ? srr(-.35, .35) : 0), lerp(a.z, b.z, u) + (j && j < 15 ? srr(-.25, .25) : 0)); } p.needsUpdate = true; l.visible = R() < .7; }
  });
}
function britannia(k, M, x, z) { // a bronze-gilt Britannia on a granite plinth, facing the sea
  mbox(M, M2.granite, x, Y + .5, z, 9, 1, 9, 0, 3); mbox(M, M2.granite, x, Y + 1.4, z, 7.4, .8, 7.4, 0, 3);
  mbox(M, M2.granite, x, Y + 4.2, z, 5.4, 4.8, 5.4, 0, 3); mbox(M, M2.granite, x, Y + 6.8, z, 6, .5, 6, 0, 3);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; mbox(M, M2.bronze, x + Math.sin(a) * 2.72, Y + 4.4, z + Math.cos(a) * 2.72, 3.6, 1.2, .1, a, 1); }
  const B = new THREE.Group(); B.position.set(x, Y + 7.05, z); k.obj(B); const S = 1.55; B.scale.setScalar(S);
  const gilt = std({ color: 0xd2a447, roughness: .3, metalness: .95 }), robe = gilt;
  // gown: a flowing lathe with folds
  const prof = [[0, 0], [2.1, 0], [2.0, .3], [1.75, 2], [1.35, 4.2], [1.05, 5.4], [1.15, 6.4], [1.25, 7.1], [.95, 7.7], [.55, 8.1], [.42, 8.4], [0, 8.4]].map(p => new THREE.Vector2(p[0], p[1]));
  const gg = new THREE.LatheGeometry(prof, 48); { const P = gg.attributes.position; for (let i = 0; i < P.count; i++) { const px = P.getX(i), py = P.getY(i), pz = P.getZ(i), a = Math.atan2(px, pz), f = 1 + Math.sin(a * 9) * .045 * Math.max(0, 1 - py / 6); P.setX(i, px * f); P.setZ(i, pz * f); } gg.computeVertexNormals(); }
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
  moatRun(k, M, -23.5, -13, -23.5, -41.5); moatRun(k, M, -23.5, -41.5, 23.5, -41.5); moatRun(k, M, 23.5, -41.5, 23.5, -10.5);
  // drawbridge over the east moat, chains up to the gatehouse
  mbox(M, M2.wood, 23.5, Y + .55, -21.4, 4.4, .25, 3.4, 0, 1.2);
  for (let i = 0; i < 9; i++) k.box(MT.wood, 21.6 + i * .48, Y + .7, -21.4, .06, .05, 3.3, 0, 0x4a2f1a);
  for (const s of [-1, 1]) { mseg(M, M2.blackIron, new THREE.Vector3(25.6, Y + .7, -21.4 + s * 1.5), new THREE.Vector3(20, Y + 6.5, -21.4 + s * 1.5), .06, 4); }
  // barbican: twin drums across the moat, an arch and a fighting gallery
  roundTower(k, 28.2, -24.8, Y, 1.7, 6.2, { slits: 3 }); roundTower(k, 28.2, -18, Y, 1.7, 6.2, { slits: 3 });
  wall(k, 28.4, -23.2, 28.4, -19.6, Y + 3.6, 2.4, 1.8, { crenel: true, c: [20, -21.4] });
  k.box(MT.dark, 28.4, Y + 1.8, -21.4, 1.8, 3.6, 3); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; k.box(MT.stone, 29.35, Y + 2.2 + Math.cos(a) * 1.3, -21.4 + Math.sin(a) * 1.5, .3, .45, .45, 0, 0xe6e0d2); }
  for (const s of [-1, 1]) { mwall(M, M2.ashlar, 26.6, -21.4 + s * 3.4, 25.4, -21.4 + s * 2.4, Y, 3, 1, 2.4); }
  makeBanner(k, 29.4, Y + 5.6, -21.4, 1.2, 2.2, Math.PI / 2); torch(k, 29.6, Y + 2.6, -23.2, Math.PI / 2); torch(k, 29.6, Y + 2.6, -19.6, Math.PI / 2);
};
ADD[7] = (k, M) => { // concentric: mural towers along the outer curtain, walkway hoardings
  roundTower(k, -19, -14, Y, 2.1, 6.8, { slits: 4 }); roundTower(k, -19, -28.5, Y, 2.1, 6.8, { roof: 'cone', slits: 4 });
  roundTower(k, -8.5, -37, Y, 2.1, 6.8, { roof: 'cone', slits: 4 }); roundTower(k, 8.5, -37, Y, 2.1, 6.8, { roof: 'cone', slits: 4 });
  // timber hoarding along the west curtain
  for (let z = -8; z > -35; z -= 1.2) { if (Math.abs(z + 14) < 2.6 || Math.abs(z + 28.5) < 2.6) continue; k.box(MT.wood, -20.1, Y + 4.9, z, .9, .9, 1.1, 0, woodCol()); }
  mwall(M, M2.wood, -20.1, -7.5, -20.1, -35, Y + 5.45, .12, 1.1, 1);
  for (const z of [-19, -24]) makeBanner(k, -19.75, Y + 4.4, z, 1.2, 3.2, -Math.PI / 2);
};
ADD[8] = (k, M) => { // Tudor artillery lobes on the cliff edge
  for (const s of [-1, 1]) {
    artilleryLobe(k, M, s * 11.5, -2.4, 3.3, 3);
    mwall(M, M2.ashlar, s * 8.4, -2.8, s * 4, -3.8, Y, 2.4, 1.2, 2.4);
    mwall(M, M2.ashlar, s * 14.4, -3.6, s * 17, -5, Y, 2.4, 1.2, 2.4);
    shotPile(k, s * 9.2, Y + 3.4, -2.6);
  }
};
ADD[9] = (k, M) => { // star-fort outworks: arrowhead bastions and ravelins beyond the moat
  ravelin(k, M, -26.5, -30, -Math.PI / 2, 7, 13, 3.2);
  ravelin(k, M, 0, -44.2, Math.PI, 6.5, 13, 3.2);
  for (const s of [-1, 1]) { // arrowhead bastions at the back corners, angled outward
    const r = ravelin(k, M, s * 26.5, -45.5, s * Math.PI * .75, 8, 12, 3.6);
    const cx = (r.tip[0] + r.c1[0] + r.c2[0]) / 3, cz = (r.tip[1] + r.c1[1] + r.c2[1]) / 3;
    for (const c of [r.c1, r.c2]) { k.add(G.cyl, MT.iron, (c[0] + r.tip[0]) * .35 + cx * .3, Y + 3.95, (c[1] + r.tip[1]) * .35 + cz * .3, .3, 1.6, .3, Math.PI / 2, s * Math.PI * .75, 0); }
    k.box(MT.wood, r.tip[0] - Math.sin(s * Math.PI * .75) * 2.2, Y + 4.1, r.tip[1] - Math.cos(s * Math.PI * .75) * 2.2, .8, 1, .8, 0, 0x6b4428); // sentry box
  }
};
ADD[10] = (k, M) => { martello(k, M, 27, -5.6); martello(k, M, -45, -12); };
ADD[11] = (k, M) => { // Napoleonic brick redoubt: barracks, a parade ground and a guardhouse
  const x = 13.5, z = -50, L = 14, D = 4.6, H = 6;
  mbox(M, M2.gravel, x, Y + .03, z + 4.6, L + 2, .06, 4.6, 0, 3);
  mbox(M, M2.brick, x, Y + H / 2, z, L, H, D, 0, 1.6);
  mbox(M, M2.ashlar, x, Y + 3.1, z, L + .1, .2, D + .1, 0, 2); mbox(M, M2.ashlar, x, Y + H + .12, z, L + .3, .25, D + .3, 0, 2);
  mhip(M, M2.slate, x, Y + H + .25, z, L, D, 2, 1.6);
  windows(k, x, z, Math.PI, L / 2 - .8, D / 2 + .02, Y + 1.6, 2, 8, { w: .7, h: 1.4, dy: 2.8, pane: true, lit: .2 });
  windows(k, x, z, 0, L / 2 - .8, D / 2 + .02, Y + 1.6, 2, 8, { w: .7, h: 1.4, dy: 2.8, pane: true });
  mroof(M, M2.ashlar, x, Y + H, z - D / 2 - .05, 3.4, .5, 1.3, 0, 2); // pediment
  for (const s of [-1, 0, 1]) { mbox(M, M2.brick, x + s * 5, Y + H + 1.8, z, .9, 2.6, .9, 0, 1.6); for (let i = 0; i < 2; i++) k.add(G.cyl, MT.tile, x + s * 5 - .2 + i * .4, Y + H + 3.3, z, .22, .45, .22, 0, 0, 0, 0xa0583c); }
  k.box(MT.wood, x, Y + 1.1, z - D / 2 - .03, 1.2, 2.2, .06, 0, 0x2a3a5a);
  mbox(M, M2.brick, x - L / 2 - 2.2, Y + 1.5, z + 1, 2.6, 3, 2.6, 0, 1.6); mhip(M, M2.slate, x - L / 2 - 2.2, Y + 3, z + 1, 2.8, 2.8, 1.2, 1.6);
  k.box(MT.wood, x + L / 2 - .5, Y + 1.2, z + 4.5, .9, 2.4, .9, 0, 0xb8262c); k.box(MT.wood, x + L / 2 - .5, Y + 2.5, z + 4.5, 1.1, .2, 1.1, 0, 0x1d1d1d); // sentry box
  makeFlagPole(k, x + 4, Y, z + 6.5, 6);
  // brick perimeter wall on the camera side
  mwall(M, M2.brick, x - L / 2 - 4, z - 4, x + L / 2 + 2, z - 4, Y, 1.6, .5, 1.6);
};
ADD[12] = (k, M) => { casemateGranite(k, M, 27.6, -13.4, 6.4, 4.6, 3.8); };
ADD[13] = (k, M) => { lighthouse(k, M, 33, -55, 22); };
ADD[14] = (k, M) => { concreteBattery(k, M, 28.5, -31.5, .55); concreteBattery(k, M, 28.5, -38.5, .45); };
ADD[15] = (k, M) => { // radar station: three lattice masts with aerial curtains and a receiver hut
  chainMast(k, M, -36.5, -23.5, 26); chainMast(k, M, -36.5, -34.5, 26); chainMast(k, M, -44, -29, 22);
  mbox(M, M2.brick, -38, Y + 1.4, -38, 4, 2.8, 3, 0, 1.6); mbox(M, M2.concrete, -38, Y + 2.9, -38, 4.4, .25, 3.4, 0, 2);
  windows(k, -38, -38, Math.PI, 1, 1.52, Y + 1.6, 1, 2, { w: .7, h: .8, lit: .8 });
  mcyl(M, M2.white, -38, Y + 3.9, -38, .8, .8, 1.6, 16, 1); msph(M, M2.white, -38, Y + 4.7, -38, 1.1, 1.1, 1.1, 20, Math.PI / 2);
};
ADD[16] = (k, M) => { cathedral(k, M, -10, -53); };
ADD[17] = (k, M) => { palace(k, M, 14.5, -60); clockTower(k, M, 26, -63, 14); };
ADD[18] = (k, M) => { // a walled town of brick, render and timber-framed houses
  const styles = ['tudor', 'brick', 'render', 'brick', 'tudor', 'render'];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) {
    const x = -27.5 - i * 3.6, z = -48 - r * 6.2, h = 4.6 + srnd() * 2.4;
    townhouse(k, M, x, z, 3.4, 4.4, h, styles[(i + r * 2) % styles.length], 0);
  }
  for (let r = 0; r < 3; r++) mbox(M, M2.cobble, -33, Y + .03, -51.1 - r * 6.2, 16, .06, 1.8, 0, 2);
  mbox(M, M2.cobble, -25.4, Y + .03, -54, 1.6, .06, 18, 0, 2);
  // town wall and gate
  wall(k, -42.5, -44, -42.5, -66, Y, 4, 1.1, { c: [-30, -55], crenel: true, slits: 3 }); wall(k, -42.5, -66, -24, -66, Y, 4, 1.1, { c: [-30, -55], crenel: true, slits: 3 });
  roundTower(k, -42.5, -44, Y, 1.8, 6, { roof: 'cone', slits: 3 }); roundTower(k, -42.5, -66, Y, 1.8, 6, { roof: 'cone', slits: 3 }); roundTower(k, -24, -66, Y, 1.8, 6, { roof: 'cone', slits: 3 });
  // market cross and a well in the square
  mcyl(M, M2.ashlar, -33, Y + .3, -57, 1.4, 1.6, .6, 8, 2); mcyl(M, M2.ashlar, -33, Y + 2.2, -57, .25, .3, 3.4, 8, 1); k.add(G.box, MT.stone, -33, Y + 3.9, -57, .9, .2, .2, 0, 0, 0, 0xe8e3d6);
};
ADD[19] = (k, M) => { donjon(k, M, 0, -34, 2.2, 22); makeBanner(k, 0, Y + 20, -36.3, 1.4, 4.2, Math.PI); };
ADD[20] = (k, M) => { // ironclad: armour plate along the sea front and two iron cupolas
  for (const s of [-1, 1]) gruson(k, M, s * 6.2, -1.6);
  mwall(M, M2.steel, -18, -4.8, -8.5, -4.8, Y + .2, 3.6, .2, 1.4); mwall(M, M2.steel, 8.5, -4.8, 18, -4.8, Y + .2, 3.6, .2, 1.4);
  mlathe(M, M2.steel, [[3.75, 0], [3.95, 0], [3.95, 3.6], [3.75, 3.6]], 0, Y + .3, -4.1, 40, 1.4);
};
ADD[21] = (k, M) => { dreadnought(k, M, 0, Y + 3.25, -43.2); };
ADD[22] = (k, M) => { airshipHarbour(k, M, -44, -40); };
ADD[23] = (k, M) => { aegisLine(k, M, [-21.5, -17, -7.5, 7.5, 17, 21.5, 27.5]); };
ADD[24] = (k, M) => { britannia(k, M, 0, -57.5); };
ADD[25] = (k, M) => { // Eternal Refort: gold leaf, beacons and a vast St George's cross over the donjon
  for (const [x1, z1, x2, z2] of [[-19, -5.6, 19, -5.6], [19, -5.6, 19, -37], [19, -37, -19, -37], [-19, -37, -19, -5.6]]) mwall(M, M2.gold, x1, z1, x2, z2, Y + 4.65, .12, 1.3, 2);
  for (const [x1, z1, x2, z2] of [[-13, -10.5, 13, -10.5], [13, -10.5, 13, -31], [13, -31, -13, -31], [-13, -31, -13, -10.5]]) mwall(M, M2.gold, x1, z1, x2, z2, Y + 9.05, .12, 1.7, 2);
  for (const [x, z] of [[-13, -10.5], [13, -10.5], [-13, -31], [13, -31]]) mcyl(M, M2.gold, x, Y + 14.1, z, 3.65, 3.65, .14, 40, 2);
  mbox(M, M2.gold, 0, Y + 19.2, -21, 12.6, .15, 12.6, 0, 2);
  k.add(G.cyl, MT.iron, 0, Y + 33, -34, .12, 8, .12); k.add(G.sph, MT.gold, 0, Y + 37.1, -34, .4, .4, .4);
  makeFlag(k, 0, Y + 36.6, -34, 4.6, 2.8, MT.cross, -Math.PI / 2, true);
  for (const [x, z] of [[-19, -5.6], [19, -5.6], [-19, -37], [19, -37], [28.2, -24.8], [28.2, -18], [-11.5, -2.4], [11.5, -2.4]]) brazier(k, x, Y + (x === 28.2 ? 6.9 : Math.abs(x) === 11.5 ? 3.9 : 8.4), z + (Math.abs(x) === 11.5 ? -3.4 : (z === -5.6 || z === -24.8) ? -2.6 : 0)); /* kept clear of the turret slots */
  brazier(k, 33, Y + 27.6, -55);
  for (const s of [-1, 1]) makeBanner(k, s * 19.95, Y + 4.2, -21, 1.6, 3.6, s * Math.PI / 2);
};
const NEW_TIERS = [
  ['Barbican and moat', [[28.2, 6.65, -24.8]]], ['Concentric castle', [[-19, 7.25, -14]]], ['Tudor device fort', [[-11.5, 3.45, -2.4], [11.5, 3.45, -2.4]]],
  ['Star-fort outworks', [[-28.9, 3.45, -30]]], ['Martello line', [[27, 7.05, -5.6], [-45, 7.05, -12]]], ['Napoleonic redoubt', [[23.6, 15.68, -44.9]]], ['Victorian sea battery', [[27.6, 4.75, -13.9]]],
  ['Lighthouse battery', [[-22.9, 15.68, -43.9]]], ['Coastal gun battery', [[28.5, 4.25, -31.5], [28.5, 4.25, -38.5]]], ['Radar station', [[9.6, 12.06, -45.9]]], ['Cathedral close', []], ['Palace of Refort', [[16.6, 12.06, -45.9]]],
  ['Walled fortress town', []], ['Great donjon', []], ['Ironclad front', []], ['Dreadnought turret', []], ['Sky harbour', []], ['Aegis shield line', []], ["Britannia's watch", []], ['Eternal Refort', []],
];
NEW_TIERS.forEach(([name, add], i) => {
  const n = 6 + i, prev = TIERS[n - 1];
  TIERS[n] = { name, hp: 680 + (i + 1) * 150, gun: prev.gun, slots: prev.slots.concat(add) };
  BUILD[n] = k => { BUILD[5](k); const M = new Merger(); for (let j = 6; j <= n; j++) ADD[j](k, M); k.obj(M.build()); };
});
