// ================= the fortress: six tiers, built course by course =================
/* Big surfaces are swept from a cross-section (mrun along a straight wall, mrev round a tower) and carry their texture at true size; the
   small dressed stones, loops, windows and corbels are instanced. The surfaces themselves are in stone.js */
const G2 = { cone: new THREE.ConeGeometry(.5, 1, 22), cyl: new THREE.CylinderGeometry(.5, .5, 1, 22), torus: new THREE.TorusGeometry(.5, .06, 5, 20) };
const STONES = [0xcbc0a6, 0xc2b698, 0xb9ad91, 0xd2c8b0, 0xb3a78c, 0xbfb396];
const stoneCol = () => STONES[Math.floor(srnd() * STONES.length)];
const woodCol = () => [0x8d7a62, 0x7f6c55, 0x988468, 0x74624d, 0x877158][Math.floor(srnd() * 5)];
const FLAGS = [], TORCHES = [], BANNERS = [];
const Y = CLIFF;
const PLAT = 1.6; // guns stand on a drum this far above a tower's roof, so they fire over the battlements
{ /* small instanced pieces. Each faces +z, stands on y = 0 or is centred as noted, and is one unit big */
  const ext = (s, d, bev = 0) => { const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 1, curveSegments: 7 }); return g; };
  const poly = p => { const s = new THREE.Shape(); p.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath(); return s; };
  /* arrow loop: a dressed surround with a cross-shaped slot, .56 wide and 1.7 high, centred */
  { const s = poly([[-.28, -.85], [.28, -.85], [.28, .85], [-.28, .85]]), a = .045, b = .19; s.holes.push(poly([[-a, -.66], [-a, .06], [-b, .06], [-b, .15], [-a, .15], [-a, .62], [a, .62], [a, .15], [b, .15], [b, .06], [a, .06], [a, -.66]])); G2.loop = ext(s, .1); }
  /* two-light window under a round arch, 1.1 wide and 1.9 high, centred */
  { const s = new THREE.Shape(); s.moveTo(-.55, -.95); s.lineTo(.55, -.95); s.lineTo(.55, .4); s.absarc(0, .4, .55, 0, Math.PI, false); s.closePath();
    for (const m of [-1, 1]) { const h = new THREE.Path(), c = m * .2, r = .155; h.moveTo(c - r, -.78); h.lineTo(c - r, .3); h.absarc(c, .3, r, Math.PI, 0, true); h.lineTo(c + r, -.78); h.closePath(); s.holes.push(h); }
    G2.win = ext(s, .13); G2.winB = new THREE.ShapeGeometry(poly([[-.42, -.82], [.42, -.82], [.42, .5], [-.42, .5]])); }
  /* corbel: a quarter-round bracket, 1 wide, 1 high and 1 deep, its top at y = 0 and its back at z = 0 */
  { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, 0); s.lineTo(1, -.3); s.quadraticCurveTo(.9, -.52, .55, -.58); s.quadraticCurveTo(.45, -.9, 0, -1); s.closePath(); const g = ext(s, 1); g.translate(0, 0, -.5); g.rotateY(-Math.PI / 2); G2.corbel = g; }
}
G2.rivet = new THREE.SphereGeometry(.5, 6, 4);
MT.pane = std({ color: 0x141c22, roughness: .16, metalness: .5 });
const tileSize = (mat, ts) => (mat.userData && mat.userData.ts) || ts || 2.4;
/* adds quads to a merger: v is a list of [p0, p1, p2, p3, uv0..uv3], corners anticlockwise seen from outside; nrm gives each corner's normal (flat when left out) */
function mquads(M, mat, list) {
  const n = list.length * 6, P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2); let i = 0; const e = [0, 0, 0], f = [0, 0, 0];
  for (const [p, uv, nr] of list) { let fn = null; if (!nr) { for (let k = 0; k < 3; k++) { e[k] = p[2][k] - p[0][k]; f[k] = p[3][k] - p[1][k]; } fn = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = Math.hypot(...fn) || 1; fn = fn.map(a => a / l); }
    for (const c of [0, 1, 2, 0, 2, 3]) { const a = nr ? nr[c] : fn; P.set(p[c], i * 3); N.set(a, i * 3); U.set(uv[c], i * 2); i++; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); return M.push(mat, g);
}
/* sweeps a cross-section along a straight line. pts are [out, y]: up the outside, over the top and down the inside, so faces look outward.
   (nx, nz) points out of the wall. caps closes the two ends */
function mrun(M, mat, x1, z1, x2, z2, nx, nz, pts, o = {}) {
  const ts = tileSize(mat, o.ts), dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), flip = (dx * nz - dz * nx) < 0, u0 = (o.u || 0) / ts, u1 = u0 + L / ts, q = []; let v = o.v == null ? pts[0][1] / ts : o.v;
  for (let i = 1; i < pts.length; i++) { const [a, ya] = pts[i - 1], [b, yb] = pts[i], v1 = v + Math.hypot(b - a, yb - ya) / ts, A = [x1 + nx * a, ya, z1 + nz * a], B = [x2 + nx * a, ya, z2 + nz * a], C = [x2 + nx * b, yb, z2 + nz * b], D = [x1 + nx * b, yb, z1 + nz * b];
    q.push(flip ? [[B, A, D, C], [[u1, v], [u0, v], [u0, v1], [u1, v1]]] : [[A, B, C, D], [[u0, v], [u1, v], [u1, v1], [u0, v1]]]); v = v1; }
  if (o.caps) { const yb = Math.min(...pts.map(p => p[1])); for (const [x, z, e] of [[x1, z1, 0], [x2, z2, 1]]) for (let i = 1; i < pts.length; i++) { const [a, ya] = pts[i - 1], [b, y2] = pts[i]; if (Math.abs(a - b) < 1e-4) continue; const T = [[x + nx * a, yb, z + nz * a], [x + nx * b, yb, z + nz * b], [x + nx * b, y2, z + nz * b], [x + nx * a, ya, z + nz * a]], w = [[a / ts, yb / ts], [b / ts, yb / ts], [b / ts, y2 / ts], [a / ts, ya / ts]]; if ((e === 1) === flip) { q.push([T.reverse(), w.reverse()]); } else q.push([T, w]); } }
  return mquads(M, mat, q);
}
/* sweeps a cross-section round a centre. pts are [radius, y] in the same order as mrun; a0 to a1 is the arc (0 faces the sea, +z) */
function mrev(M, mat, x, z, pts, o = {}) {
  const ts = tileSize(mat, o.ts), a0 = o.a0 || 0, a1 = o.a1 == null ? a0 + TAU : o.a1, full = Math.abs(a1 - a0 - TAU) < .001, R0 = Math.max(...pts.map(p => p[0])), seg = o.seg || Math.max(o.a1 == null ? 20 : 2, Math.round((a1 - a0) * Math.sqrt(R0) * (MOBILE ? 2.6 : 3.7)));
  const U = full ? Math.max(1, Math.round(TAU * R0 / ts)) : (a1 - a0) * R0 / ts, uo = o.u || 0, q = []; let v = o.v == null ? pts[0][1] / ts : o.v;
  for (let i = 1; i < pts.length; i++) { const [ra, ya] = pts[i - 1], [rb, yb] = pts[i], l = Math.hypot(rb - ra, yb - ya) || 1, nr = (yb - ya) / l, ny = -(rb - ra) / l, v1 = v + l / ts;
    for (let s = 0; s < seg; s++) { const t0 = a0 + (a1 - a0) * s / seg, t1 = a0 + (a1 - a0) * (s + 1) / seg, s0 = Math.sin(t0), c0 = Math.cos(t0), s1 = Math.sin(t1), c1 = Math.cos(t1), n0 = [s0 * nr, ny, c0 * nr], n1 = [s1 * nr, ny, c1 * nr], u0 = uo + U * s / seg, u1 = uo + U * (s + 1) / seg;
      q.push([[[x + s0 * ra, ya, z + c0 * ra], [x + s1 * ra, ya, z + c1 * ra], [x + s1 * rb, yb, z + c1 * rb], [x + s0 * rb, yb, z + c0 * rb]], [[u0, v], [u1, v], [u1, v1], [u0, v1]], [n0, n1, n1, n0]]); }
    v = v1; }
  if (o.caps && !full) { const yb = Math.min(...pts.map(p => p[1])); for (const [t, e] of [[a0, 0], [a1, 1]]) { const s = Math.sin(t), c = Math.cos(t); for (let i = 1; i < pts.length; i++) { const [a, ya] = pts[i - 1], [b, y2] = pts[i]; if (Math.abs(a - b) < 1e-4) continue; const T = [[x + s * a, yb, z + c * a], [x + s * b, yb, z + c * b], [x + s * b, y2, z + c * b], [x + s * a, ya, z + c * a]], w = [[a / ts, yb / ts], [b / ts, yb / ts], [b / ts, y2 / ts], [a / ts, ya / ts]]; if (e) q.push([T, w]); else q.push([T.reverse(), w.reverse()]); } } }
  return mquads(M, mat, q);
}
function prism(k, mat, x, y, z, w, l, h, ry = 0, col = 0xffffff) { mroof(k.M, mat, x, y, z, w, l, h, ry, 2); }

const COPE = (h, y) => [[h + .04, y], [h + .04, y + .05], [0, y + .24], [-h - .04, y + .05], [-h - .04, y]]; // the weathered cap on a merlon: overhangs, and sheds rain both ways
/* battlements along a straight wall top. (nx, nz) points out; out is the middle of the parapet, y the wall walk. gap leaves an embrasure for a gun.
   A merlon always stands at each end, and the rest are spaced evenly between */
function parapet(k, x1, z1, x2, z2, nx, nz, y, o = {}) {
  const M = k.M, L = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / L, uz = (z2 - z1) / L, t = o.t || .44, out = o.out || 0, sill = o.sill == null ? .5 : o.sill, mh = o.mh || .92, at = (s, n) => [x1 + ux * s + nx * n, z1 + uz * s + nz * n], ry = Math.atan2(nx, nz);
  const segs = []; { let s0 = 0; for (const g of o.emb ? (Array.isArray(o.emb[0]) ? o.emb : [o.emb]) : []) { segs.push([s0, g[0]]); s0 = g[1]; } segs.push([s0, L]); }
  for (const [a, b] of segs) { if (b - a < .25) continue; const A = at(a, out), B = at(b, out); mrun(M, FS.ash, A[0], A[1], B[0], B[1], nx, nz, [[t / 2, y], [t / 2, y + sill], [-t / 2, y + sill], [-t / 2, y]], { u: a, caps: true });
    if (o.low) continue;
    const mw = o.mw || .95, n = Math.max(1, Math.round((b - a - mw) / (mw * 1.62))), step = n ? (b - a - mw) / n : 0;
    for (let i = 0; i <= n; i++) { const s = a + i * step, P = at(s, out), Q = at(s + mw, out), y0 = y + sill, u = Math.floor(srnd() * 9) * .4 + s;
      mrun(M, FS.ash, P[0], P[1], Q[0], Q[1], nx, nz, [[t / 2, y0], [t / 2, y0 + mh], [-t / 2, y0 + mh], [-t / 2, y0]], { u, caps: true });
      const e = .05, P2 = at(s - e, out), Q2 = at(s + mw + e, out); mrun(M, FS.ash, P2[0], P2[1], Q2[0], Q2[1], nx, nz, COPE(t / 2, y0 + mh), { u: u + 1.3, caps: true });
      if (i % 2 && mh > .8) { const c = at(s + mw / 2, out + t / 2 + .004); k.box(MT.dark, c[0], y0 + mh * .52, c[1], .07, mh * .56, .02, ry); k.box(MT.dark, c[0], y0 + mh * .56, c[1], .24, .07, .02, ry); } } }
}
function wall(k, x1, z1, x2, z2, y0, h, th, o = {}) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, M = k.M, mat = o.mat || FS.rag;
  let nx = uz, nz = -ux;
  if (o.c) { const mx = (x1 + x2) / 2 - o.c[0], mz = (z1 + z2) / 2 - o.c[1]; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; } }
  const ry = Math.atan2(nx, nz), a = th / 2, at = (s, n) => [x1 + ux * s + nx * n, z1 + uz * s + nz * n], run = (s0, s1, mt, pts, q) => { const A = at(s0, 0), B = at(s1, 0); mrun(M, mt, A[0], A[1], B[0], B[1], nx, nz, pts, Object.assign({ u: s0 }, q)); };
  /* the body, split round any gateway: whole height either side, and only the part over the arch in the middle */
  const cuts = [[0, len, 0]]; for (const g of o.gaps || []) { const c = cuts.pop(), s0 = Math.max(g[0], 0), s1 = Math.min(g[1], len); if (s0 > c[0]) cuts.push([c[0], s0, 0]); if (g[2] < h) cuts.push([s0, s1, g[2]]); if (s1 < c[1]) cuts.push([s1, c[1], 0]); }
  for (const [s0, s1, lo] of cuts) {
    run(s0, s1, mat, [[a, y0 + lo], [a, y0 + h], [-a, y0 + h], [-a, y0 + lo]], { caps: true });
    if (lo) { const A = at(s0, 0), B = at(s1, 0); mrun(M, FS.ash, A[0], A[1], B[0], B[1], nx, nz, [[-a, y0 + lo], [a, y0 + lo]]); continue; }
    if (o.plinth) { run(s0, s1, FS.ash, [[a + .36, y0], [a + .36, y0 + .3], [a + .02, y0 + 1.05]], { caps: true }); run(s0, s1, FS.ash, [[-a - .02, y0 + .5], [-a - .14, y0 + .4], [-a - .14, y0]]); }
    if (o.band) { const y = y0 + h * o.band; run(s0, s1, FS.ash, [[a, y - .1], [a + .1, y - .03], [a + .1, y + .07], [a, y + .17]], { caps: true }); }
  }
  if (o.crenel) {
    const y = y0 + h, over = o.corbel ? .16 : .02;
    run(0, len, FS.flag, [[a, y + .05], [-a - .02, y + .05]]); run(0, len, FS.ash, [[-a + .22, y + .05], [-a + .22, y + .3], [-a - .06, y + .3], [-a - .06, y - .1]], { caps: true }); // the wall walk and its kerb
    run(0, len, FS.ash, o.corbel ? [[a, y - .2], [a + over, y - .14], [a + over, y + .06], [a - .3, y + .06]] : [[a, y - .1], [a + .07, y - .04], [a + .07, y + .04], [a, y + .1]], { caps: true });
    if (o.corbel) { const n = Math.round(len / .78); for (let i = 0; i < n; i++) { const p = at((i + .5) * len / n, a); k.add(G2.corbel, MT.stone, p[0], y - .16, p[1], .34, .46, .22, 0, ry, 0, 0xc4b89c); } }
    parapet(k, x1, z1, x2, z2, nx, nz, y, { out: a + over - .22, emb: o.emb });
  }
  if (o.slits) for (let s = 1.6; s < len - 1; s += o.slits) { if ((o.gaps || []).some(g => s > g[0] - .5 && s < g[1] + .5)) continue; for (const yy of o.slitY || [h * .55]) loop(k, ...at(s, a), y0 + yy, ry); }
  /* putlog holes, where the masons' scaffolding was socketed into the wall */
  if (h > 3.4 && !o.bare) for (let yy = 1.9, r = 0; yy < h - .9; yy += 1.75, r++) for (let s = .9 + (r % 2) * 1.1; s < len - .5; s += 2.2) { if (srnd() < .25 || (o.gaps || []).some(g => s > g[0] && s < g[1])) continue; const q = at(s + srr(-.1, .1), a + .003); k.box(MT.dark, q[0], y0 + yy, q[1], .13, .15, .02, ry); }
  return { len, ry, at };
}
/* an arrow loop on a wall face at (x, z), facing ry */
function loop(k, x, z, y, ry, s = 1) { const nx = Math.sin(ry), nz = Math.cos(ry); k.add(G2.loop, MT.stone, x - nx * .03, y, z - nz * .03, s, s, 1, 0, ry, 0, 0xcabfa4); k.box(MT.dark, x + nx * .012, y, z + nz * .012, .42 * s, 1.4 * s, .02, ry); }
/* a two-light window with a sill, facing ry */
function window2(k, x, z, y, ry, w = 1, h = 1, lit) {
  const nx = Math.sin(ry), nz = Math.cos(ry); k.add(G2.win, MT.stone, x - nx * .02, y, z - nz * .02, w, h, 1, 0, ry, 0, 0xcfc4aa); k.add(G2.winB, lit ? MT.glow : MT.pane, x + nx * .02, y, z + nz * .02, w, h, 1, 0, ry, 0);
  k.box(MT.stone, x + nx * .09, y - .98 * h, z + nz * .09, 1.3 * w, .13, .24, ry, 0xc6ba9e); k.box(MT.iron, x + nx * .03, y - .3 * h, z + nz * .03, .8 * w, .03, .02, ry); k.box(MT.iron, x + nx * .03, y + .1 * h, z + nz * .03, .8 * w, .03, .02, ry);
}
/* round battlements: a sill ring, then merlons with weathered caps. r is the inside face; a0 to a1 leaves the rest open for a gun */
function ringParapet(k, x, z, y, r, o = {}) {
  const M = k.M, t = o.t || .44, sill = o.sill == null ? .5 : o.sill, mh = o.mh || .92, full = o.a1 == null, a0 = o.a0 || 0, a1 = full ? TAU : o.a1;
  mrev(M, FS.ash, x, z, [[r + t, y], [r + t, y + sill], [r, y + sill], [r, y]], full ? {} : { a0, a1, caps: true }); if (o.low) return;
  const n = Math.max(full ? 6 : 1, Math.round((a1 - a0) * (r + t / 2) / 1.5)), st = (a1 - a0) / n, mw = full ? st * .6 : Math.min(st * .62, .95 / r);
  for (let i = 0; i < n; i++) { const c = a0 + (i + .5) * st, b0 = c - mw / 2, b1 = c + mw / 2, y1 = y + sill, e = .05 / r, u = Math.floor(srnd() * 9) * .4;
    mrev(M, FS.ash, x, z, [[r + t, y1], [r + t, y1 + mh], [r, y1 + mh], [r, y1]], { a0: b0, a1: b1, caps: true, u, seg: 2 });
    mrev(M, FS.ash, x, z, [[r + t + .04, y1 + mh], [r + t + .04, y1 + mh + .05], [r + t / 2, y1 + mh + .24], [r - .04, y1 + mh + .05], [r - .04, y1 + mh]], { a0: b0 - e, a1: b1 + e, caps: true, u: u + .6, seg: 2 });
    if (i % 2) { const s = Math.sin(c), q = Math.cos(c); k.box(MT.dark, x + s * (r + t + .004), y1 + mh * .52, z + q * (r + t + .004), .07, mh * .56, .02, c); k.box(MT.dark, x + s * (r + t + .004), y1 + mh * .56, z + q * (r + t + .004), .22, .07, .02, c); } }
}
/* the drum a gun stands on: dressed stone with an iron traversing ring, and steps up from the roof behind it */
function gunDrum(k, x, z, y, r = 1.6, h = PLAT, mat, steps) {
  mrev(k.M, mat || FS.ash, x, z, [[r + .06, y], [r + .06, y + .2], [r - .04, y + .28], [r - .04, y + h - .2], [r + .1, y + h - .12], [r + .1, y + h]]); mrev(k.M, mat || FS.flag, x, z, [[r + .1, y + h], [0, y + h]], { v: 0 });
  k.add(G2.torus, MT.iron, x, y + h + .01, z, r * 1.86, r * 1.86, .7, Math.PI / 2, 0, 0);
  for (let i = 0; i < 4; i++) if (steps) k.box(MT.stone, x, y + h * (i + 1) / 10, z - r - .1 - (3 - i) * .2, .8, h * (i + 1) / 5, .22, 0, 0xb6aa8e);
}
function roundTower(k, x, z, y0, r, h, o = {}) {
  const M = k.M, top = y0 + h, bt = Math.min(1.9, h * .22), low = o.low;
  if (o.hang) mrev(M, FS.ash, x, z, [[.12, y0 - r * 1.25], [r * .42, y0 - r * .8], [r * .46, y0 - r * .72], [r * .74, y0 - r * .42], [r * .78, y0 - r * .34], [r + .08, y0 - .06], [r + .08, y0 + .1], [r, y0 + .16]]); // a turret carried on moulded corbels
  else mrev(M, FS.ash, x, z, [[r + .5, y0], [r + .5, y0 + .3], [r + .26, y0 + bt * .72], [r + .02, y0 + bt]]); // battered foot
  mrev(M, FS.rag, x, z, [[r, y0], [r, top - .1]]);
  for (const f of h > 11 ? [.42, .74] : h > 6.5 ? [.56] : []) { const y = y0 + h * f; mrev(M, FS.ash, x, z, [[r, y - .1], [r + .1, y - .03], [r + .1, y + .07], [r, y + .17]]); }
  mrev(M, FS.ash, x, z, [[r, top - .22], [r + .36, top - .14], [r + .36, top + .04], [r + .44, top + .08], [r + .44, top + .2], [r, top + .2]]);
  mrev(M, FS.flag, x, z, [[r + .3, top + .205], [0, top + .205]], { v: 0 });
  const n = Math.max(10, Math.round(TAU * r / .72)); for (let i = 0; i < n; i++) { const a = i / n * TAU; k.add(G2.corbel, MT.stone, x + Math.sin(a) * (r - .02), top - .15, z + Math.cos(a) * (r - .02), .32, .62, .38, 0, a, 0, 0xc4b89c); }
  if (o.roof === 'cone') {
    const rh = r * (o.tall || 2.3), R0 = r + .62; ringParapet(k, x, z, top + .2, r - .02, { low: true, sill: .34 });
    const e = top + .5, prof = [[R0, e], [R0 * .86, e + rh * .1], [R0 * .62, e + rh * .32], [R0 * .3, e + rh * .66], [.06, e + rh]]; mrev(M, FS.slate, x, z, prof, { v: 0 });
    mrev(M, FS.oak, x, z, [[r, e - .14], [R0 - .02, e - .1], [R0 - .02, e]], { v: 0 }); mrev(M, FS.lead, x, z, [[.32, e + rh * .9], [.3, e + rh * .93], [.09, e + rh + .06], [0, e + rh + .1]]);
    k.add(G.sph, MT.gold, x, e + .16 + rh, z, .3, .3, .3); k.add(G.cyl, MT.iron, x, top + rh + 1.35, z, .07, 2.1, .07);
    if (r > 1.6) for (const a of [Math.PI * .75, Math.PI * 1.75]) { const d = R0 * .62, dx = x + Math.sin(a) * d, dz = z + Math.cos(a) * d, dy = e + rh * .3; mbox(M, FS.oak, dx, dy + .2, dz, .62, .7, .8, a); mroof(M, FS.slate, dx, dy + .54, dz, .84, 1, .46, a); k.box(MT.pane, dx + Math.sin(a) * .41, dy + .24, dz + Math.cos(a) * .41, .38, .42, .02, a); } // lucarnes
    if (o.flag !== false) makeFlag(k, x, top + rh + 2.3, z, 1.8, 1.1, o.flagMat || MT.flag, 0, true);
  } else {
    if (o.gun) { ringParapet(k, x, z, top + .2, r, { a0: -1.95, a1: 1.95, mh: .3, sill: .3 }); ringParapet(k, x, z, top + .2, r, { a0: 1.95, a1: TAU - 1.95 }); } // cut down to sea so the gun can point below the horizon, full height behind it
    else ringParapet(k, x, z, top + .2, r, low ? { mh: .3, sill: .3 } : {});
    if (o.gun) gunDrum(k, x, z + Math.max(0, r - 2.5), top + .2, Math.min(1.6, r - .5), PLAT, null, r > 2.8);
    if (o.flag) { k.add(G.cyl, MT.iron, x - r * .5, top + 2.2, z - r * .5, .08, 4, .08); makeFlag(k, x - r * .5, top + 4, z - r * .5, 2, 1.25, o.flagMat || MT.flag, 0, true); }
    if (r > 2 && !o.gun) { mbox(M, FS.oak, x - r * .3, top + .42, z - r * .3, 1, .12, 1, .4); k.box(MT.iron, x - r * .3, top + .5, z - r * .3, .9, .03, .08, .4); } // trapdoor to the stair
  }
  const sl = o.slits || 5;
  for (let i = 0; i < sl; i++) { const a = i / sl * TAU + .3; for (let lv = 0; lv < Math.floor(h / 3.5); lv++) { const yy = y0 + 2.3 + lv * 3.4 + (i % 2) * .8; if (yy > top - 1.5) continue; loop(k, x + Math.sin(a) * r, z + Math.cos(a) * r, yy, a, .9); } }
  if (o.door != null) { const a = o.door; k.box(MT.wood, x + Math.sin(a) * (r + .3), y0 + 1.2, z + Math.cos(a) * (r + .3), 1.2, 2.4, .15, a, 0x6b4428); }
  return top + .2;
}
function sqTower(k, cx, cz, y0, w, d, h, o = {}) {
  const M = k.M, x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2, y = y0 + h, wo = o.wo || {}, crenel = wo.crenel !== false, S = [[x0, z0, x1, z0, 0, -1], [x1, z0, x1, z1, 1, 0], [x1, z1, x0, z1, 0, 1], [x0, z1, x0, z0, -1, 0]];
  S.forEach(([a, b, c, e, nx, nz], i) => { const len = i % 2 ? d : w, ry = Math.atan2(nx, nz);
    mrun(M, FS.rag, a, b, c, e, nx, nz, [[0, y0], [0, y]], { u: i * 1.7 });
    const E = .36, ux = (c - a) / len, uz = (e - b) / len, ex = (s, n0, n1) => [a - ux * n0 * s, b - uz * n0 * s, c + ux * n1 * s, e + uz * n1 * s];
    if (o.plinth) mrun(M, FS.ash, ...ex(1, E, E), nx, nz, [[E, y0], [E, y0 + .3], [.02, y0 + 1.05]]);
    if (o.band) mrun(M, FS.ash, ...ex(1, .1, .1), nx, nz, [[0, y0 + h * o.band - .1], [.1, y0 + h * o.band - .03], [.1, y0 + h * o.band + .07], [0, y0 + h * o.band + .17]]);
    if (crenel) {
      const ov = o.corbel ? .16 : .04; mrun(M, FS.ash, ...ex(1, ov, ov), nx, nz, [[0, y - .2], [ov, y - .14], [ov, y + .06], [-.4, y + .06]]);
      if (o.corbel) { const n = Math.round(len / .78); for (let j = 0; j < n; j++) { const s = (j + .5) * len / n; k.add(G2.corbel, MT.stone, a + ux * s, y - .16, b + uz * s, .34, .46, .22, 0, ry, 0, 0xc4b89c); } }
      const t = .44, tr = i % 2 ? t - ov : -ov; parapet(k, a + ux * tr, b + uz * tr, c - ux * tr, e - uz * tr, nx, nz, y, { out: ov - t / 2, mh: o.low || (o.gun && i) ? .3 : .92, sill: o.low || (o.gun && i) ? .3 : .5 }); // a tower with guns has its battlements cut down on every side but the landward one
    }
    if (h > 5 && !o.bare) for (let yy = 2, r = 0; yy < h - .9; yy += 1.75, r++) for (let s = 1.3 + (r % 2) * 1.1; s < len - 1; s += 2.2) { if (srnd() < .3) continue; k.box(MT.dark, a + ux * s + nx * .003, y0 + yy, b + uz * s + nz * .003, .13, .15, .02, ry); }
  });
  mbox(M, FS.flag, cx, y - .02, cz, w - .1, .1, d - .1);
  /* long-and-short quoins, or on the great keeps clasping buttresses with a pilaster up the middle of each face */
  if (o.pilaster) {
    const B = 1.9, pr = .34, hb = h - .55; for (const [qx, qz] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) { const sx = qx < cx ? -1 : 1, sz = qz < cz ? -1 : 1; mbox(M, FS.ash, qx - sx * (B / 2 - pr), y0 + hb / 2, qz - sz * (B / 2 - pr), B, hb, B); mhip(M, FS.ash, qx - sx * (B / 2 - pr), y0 + hb, qz - sz * (B / 2 - pr), B, B, .6); mbox(M, FS.ash, qx - sx * (B / 2 - pr), y0 + .55, qz - sz * (B / 2 - pr), B + .36, 1.1, B + .36); }
    for (const [px, pz, ry] of [[cx, z0, 0], [cx, z1, 0], [x0, cz, 1], [x1, cz, 1]]) { mbox(M, FS.ash, px, y0 + hb / 2, pz, ry ? .5 : 1.5, hb, ry ? 1.5 : .5); mbox(M, FS.ash, px, y0 + .55, pz, ry ? .86 : 1.86, 1.1, ry ? 1.86 : .86); }
  } else if (h > 1.5) { const n = Math.round(h / .42), bh = h / n; for (const [qx, qz] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) for (let i = 0; i < n; i++) { const a = i % 2 ? .82 : .46, b = i % 2 ? .46 : .82, sx = qx < cx ? -1 : 1, sz = qz < cz ? -1 : 1; k.box(MT.stone, qx - sx * (a / 2 - .035), y0 + bh * (i + .5), qz - sz * (b / 2 - .035), a, bh - .025, b, 0, stoneCol()); } }
  return y;
}
function makeFlag(k, x, y, z, w, h, mat, ry, pole, list = FLAGS) {
  const g = new THREE.PlaneGeometry(w, h, 12, 6); g.translate(w / 2, -h / 2, 0);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true;
  m.userData.base = Float32Array.from(g.attributes.position.array); m.userData.ph = srnd() * 6; m.userData.w = w;
  list.push(m); k.obj(m); return m;
}
function makeBanner(k, x, y, z, w, h, ry) {
  const g = new THREE.PlaneGeometry(w, h, 4, 10); g.translate(0, -h / 2, 0);
  const m = new THREE.Mesh(g, MT.banner); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true;
  m.userData.base = Float32Array.from(g.attributes.position.array); m.userData.ph = srnd() * 6; m.userData.h = h;
  BANNERS.push(m); k.obj(m);
  k.add(G.cyl, MT.iron, x, y + .05, z, .06, w + .4, .06, 0, ry, Math.PI / 2);
  return m;
}
function torch(k, x, y, z, ry) {
  k.box(MT.iron, x, y - .25, z, .1, .5, .1, ry);
  k.add(G.cyl, MT.wood, x, y, z, .14, .45, .14, 0, 0, 0, 0x4a2f1a);
  TORCHES.push([x, y + .3, z]);
}
function crate(k, x, y, z, s = 1, ry = 0) {
  k.box(MT.wood, x, y + s / 2, z, s, s, s, ry, woodCol());
  for (const dy of [-.45, .45]) k.box(MT.wood, x, y + s / 2 + dy * s, z, s * 1.04, s * .1, s * 1.04, ry, 0x5b3d24);
  k.box(MT.wood, x, y + s / 2, z, s * 1.03, s * .12, s * .12, ry + Math.PI / 4, 0x5b3d24);
}
function barrel(k, x, y, z, s = 1) {
  k.add(G.cyl, MT.wood, x, y + .55 * s, z, .75 * s, 1.1 * s, .75 * s, 0, srnd() * 3, 0, woodCol());
  k.add(G.cyl, MT.wood, x, y + .55 * s, z, .82 * s, .5 * s, .82 * s, 0, 0, 0, woodCol());
  for (const dy of [.12, .5, .98]) k.add(G.cyl, MT.iron, x, y + dy * s, z, .8 * s, .06 * s, .8 * s);
}
function shotPile(k, x, y, z, s = 1) {
  const r = .23 * s; for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) for (let j = 0; j < 3 - l; j++)
    k.add(G.sph, MT.iron, x + (i - (2 - l) / 2) * r * 2, y + r + l * r * 1.5, z + (j - (2 - l) / 2) * r * 2, r * 2, r * 2, r * 2);
}
function sandbagArc(k, cx, cz, R0, a0, a1, rows, emb = 1) { // bags laid end to end round the arc, each course half a bag along from the one below
  for (let row = 0; row < rows; row++) {
    const rad = R0 - row * .07, n = Math.round((a1 - a0) * rad / .86);
    for (let i = 0; i < n + (row % 2 ? -1 : 0) + 1; i++) {
      const a = a0 + (i + (row % 2) * .5) / n * (a1 - a0); if (a > a1 + .01) continue; if (row >= emb && Math.abs(a) < .55) continue;
      k.add(G.bag, MT.bag, cx + Math.sin(a) * rad, Y + .2 + row * .34, cz + Math.cos(a) * rad, 1.02, .44, .62, srr(-.05, .05), a + srr(-.06, .06), srr(-.04, .04), [0xc9b98f, 0xb9a97f, 0xd2c39c, 0xab9b72][Math.floor(srnd() * 4)]);
    }
  }
}
function sandbagLine(k, x1, z1, x2, z2, rows) {
  const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(x2 - x1, z2 - z1), n = Math.round(len / .95);
  for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
    const t = (i + .5 + (row % 2) * .5) / n; if (t > 1) continue;
    k.add(G.bag, MT.bag, lerp(x1, x2, t), Y + .2 + row * .34, lerp(z1, z2, t), .62, .44, 1.02, srr(-.05, .05), ry, 0, [0xc9b98f, 0xb9a97f, 0xd2c39c][Math.floor(srnd() * 3)]);
  }
}
/* concertina wire: coils of barbed wire along a line, on angle-iron pickets */
function wire(k, x1, z1, x2, z2, r = .5) {
  const M = k.M, L = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / L, uz = (z2 - z1) / L, turns = Math.round(L / .42), n = turns * 9; let p0 = null;
  for (let i = 0; i <= n; i++) { const s = i / n * L, a = i / 9 * TAU, p = new THREE.Vector3(x1 + ux * s - uz * Math.cos(a) * r, Y + r + Math.sin(a) * r, z1 + uz * s + ux * Math.cos(a) * r); if (p0) mseg(M, MT.iron, p0, p.clone(), .016, 3); p0 = p; if (i % 3 === 0) k.box(MT.iron, p.x, p.y, p.z, .13, .02, .02, srnd() * 6); }
  for (let s = 0; s <= L + .01; s += L / Math.max(1, Math.round(L / 3))) { k.box(MT.iron, x1 + ux * s, Y + .65, z1 + uz * s, .07, 1.35, .07, .6); }
}
function tent(k, x, z, ry, w = 3.2, l = 4) { // a ridge tent: sagging canvas, doors tied back, guys and pegs
  const fx = Math.sin(ry), fz = Math.cos(ry), sx = Math.cos(ry), sz = -Math.sin(ry), h = 2.1, P = (u, y, v) => [x + sx * u + fx * v, Y + y, z + sz * u + fz * v], q = [], N = 6, sag = (a, b) => .16 * Math.sin(a * Math.PI) * (.55 + .45 * Math.abs(Math.cos(b * Math.PI)));
  for (const s of [-1, 1]) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const pt = (a, b) => { const rg = h - .1 * Math.sin(b * Math.PI); return P(s * (w / 2 * (1 - a) - sag(a, b) * .5), rg * a + .02 - sag(a, b) * .6 * a, (b - .5) * l); }, a0 = i / N, a1 = (i + 1) / N, b0 = j / N, b1 = (j + 1) / N, c = [pt(a0, b0), pt(a0, b1), pt(a1, b1), pt(a1, b0)], w4 = [[b0 * 2, a0], [b1 * 2, a0], [b1 * 2, a1], [b0 * 2, a1]]; q.push([s > 0 ? c.reverse() : c, s > 0 ? w4.reverse() : w4]); }
  for (const e of [-1, 1]) for (const s of [-1, 1]) { const c = [P(s * w / 2, 0, e * l / 2), P(s * .32, 0, e * (l / 2 + .02)), P(s * .08, h * .82, e * l / 2), P(0, h, e * l / 2)]; q.push([e * s < 0 ? c.reverse() : c, [[0, 0], [.6, 0], [.8, .9], [1, 1]]]); }
  mquads(k.M, MT.cloth, q);
  for (const e of [-1, 1]) { const a = P(0, h / 2 + .1, e * l / 2); k.add(G.cyl, MT.wood, ...a, .08, h + .3, .08, 0, 0, 0, 0x7d6a52); const t = P(0, h + .05, e * l / 2);
    for (const s of [-1, 1]) { const g = P(s * 1.1, .02, e * (l / 2 + 1.5)); mseg(k.M, MT.cloth, new THREE.Vector3(...t), new THREE.Vector3(...g), .014, 3); k.box(MT.wood, g[0], Y + .1, g[2], .06, .26, .06, ry, 0x6b5842); } }
  k.box(MT.dark, ...P(0, .55, l / 2 - .12), .5, 1.1, .02, ry); k.box(MT.dark, ...P(0, .55, -l / 2 + .12), .5, 1.1, .02, ry);
}
function logCabin(k, cx, cz, w, d, h, roof, gun) {
  const M = k.M, lr = .34, courses = Math.round(h / (lr * 1.7));
  mbox(M, MT.dark, cx, Y + courses * lr * .85, cz, w - .3, courses * lr * 1.7 - .1, d - .3);
  for (let ci = 0; ci < courses; ci++) {
    const y = Y + lr + ci * lr * 1.7, e = ci % 2 ? .62 : .78;
    for (const zz of [cz - d / 2, cz + d / 2]) k.add(G.cyl, MT.wood, cx, y, zz, lr * 2, w + e, lr * 2, 0, 0, Math.PI / 2, woodCol());
    for (const xx of [cx - w / 2, cx + w / 2]) k.add(G.cyl, MT.wood, xx, y + lr * .85, cz, lr * 2, d + e, lr * 2, Math.PI / 2, 0, 0, woodCol());
  }
  const top = Y + courses * lr * 1.7 + (roof === 'flat' ? 0 : .3);
  if (roof === 'gable') { // split oak shingles on both slopes, a log ridge, plank gables and a stone chimney
    const rh = w * .42, hw = w / 2 + .55, hl = d / 2 + .5; mroof(M, FS.oak, cx, top - .12, cz, w + .1, d, rh * w / (w + 1.1));
    for (const s of [-1, 1]) mrun(M, FS.shake, cx, cz - hl, cx, cz + hl, s, 0, [[hw, top - .24], [hw, top - .12], [0, top + rh]], { v: 0, caps: true });
    k.add(G.cyl, MT.wood, cx, top + rh + .02, cz, .24, d + 1.2, .24, Math.PI / 2, 0, 0, 0x6d5c48);
    mbox(M, FS.rag, cx - w * .24, top + rh * .75, cz - d * .22, .8, rh * 1.4, .8); mbox(M, FS.ash, cx - w * .24, top + rh * 1.47, cz - d * .22, .96, .14, .96); k.box(MT.dark, cx - w * .24, top + rh * 1.55, cz - d * .22, .44, .04, .44);
  } else if (roof === 'flat') {
    mbox(M, FS.oak, cx, top + .16, cz, w + .9, .2, d + .9);
    for (const [a, b2, c2, dd] of [[cx - w / 2 - .3, cz - d / 2 - .3, cx + w / 2 + .3, cz - d / 2 - .3], [cx + w / 2 + .3, cz - d / 2 - .3, cx + w / 2 + .3, cz + d / 2 + .3], [cx + w / 2 + .3, cz + d / 2 + .3, cx - w / 2 - .3, cz + d / 2 + .3], [cx - w / 2 - .3, cz + d / 2 + .3, cx - w / 2 - .3, cz - d / 2 - .3]]) {
      const len = Math.hypot(c2 - a, dd - b2), ry = Math.atan2(c2 - a, dd - b2), nx = Math.cos(ry), nz = -Math.sin(ry);
      for (const yy of [.5, .85, 1.2]) k.add(G.box, MT.wood, (a + c2) / 2, top + yy, (b2 + dd) / 2, .1, .2, len + .16, 0, ry, 0, woodCol()); // a planked breastwork
      for (let t = 0; t <= 1; t += .25) k.box(MT.wood, lerp(a, c2, t) - nx * .1, top + .75, lerp(b2, dd, t) - nz * .1, .15, 1.15, .15, 0, 0x6d5c48);
    }
    if (gun) timberDrum(k, cx, cz, top + .26, 1.35);
  }
  k.box(MT.wood, cx + w / 2 + .34, Y + 1.1, cz, .1, 2.1, 1.1, 0, 0x5e4e3c); for (const s of [-1, 1]) k.box(MT.wood, cx + w / 2 + .36, Y + 1.15, cz + s * .62, .16, 2.4, .16, 0, 0x7d6a52); k.box(MT.wood, cx + w / 2 + .36, Y + 2.3, cz, .16, .18, 1.5, 0, 0x7d6a52); k.box(MT.iron, cx + w / 2 + .41, Y + 1.1, cz + .38, .03, .16, .05);
  k.box(MT.pane, cx, Y + 1.6, cz + d / 2 + .35, .8, .6, .05); for (const s of [-1, 1]) k.box(MT.wood, cx + s * .62, Y + 1.6, cz + d / 2 + .36, .4, .74, .06, 0, 0x5f6f5a); k.box(MT.wood, cx, Y + 1.25, cz + d / 2 + .38, .96, .08, .12, 0, 0x7d6a52);
  return top;
}
/* a crib of squared timber filled with earth, for a gun on a wooden tower */
function timberDrum(k, x, z, y, r = 1.35, h = 1.3) {
  mrev(k.M, FS.oak, x, z, [[r, y], [r, y + h - .1], [r + .1, y + h - .08], [r + .1, y + h], [0, y + h]], { seg: 12 }); for (const f of [.22, .72]) mrev(k.M, MT.iron, x, z, [[r + .03, y + h * f], [r + .03, y + h * f + .1]], { seg: 12 });
  k.add(G2.torus, MT.iron, x, y + h + .01, z, r * 1.86, r * 1.86, .7, Math.PI / 2, 0, 0);
}
function palisade(k, x1, z1, x2, z2, h = 4.3, gap) {
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.round(len / .52), ry = Math.atan2(x2 - x1, z2 - z1), nx = Math.cos(ry), nz = -Math.sin(ry);
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = t * len; if (gap && s > gap[0] && s < gap[1]) continue;
    const x = lerp(x1, x2, t), z = lerp(z1, z2, t), hh = h + srr(-.28, .28), w = srr(.5, .6);
    k.add(G.cyl, MT.wood, x, Y + hh / 2, z, w, hh, w, srr(-.025, .025), srnd() * 3, srr(-.025, .025), woodCol());
    k.add(G.cone, MT.wood, x, Y + hh + .33, z, w, .68, w, 0, srnd(), 0, 0xb39c7c);
    if (s < len) for (const yy of [1, h - .8]) k.add(G.box, MT.cloth, x - nx * .2, Y + yy, z - nz * .2, .5, .16, .07, 0, ry, 0, 0xa08c66); // rope lashings
  }
  for (const [a, b] of gap ? [[0, gap[0]], [gap[1], len]] : [[0, len]]) if (b - a > .4) { const c = (a + b) / 2 / len; for (const yy of [1, h - .8]) k.box(MT.wood, lerp(x1, x2, c) - nx * .4, Y + yy, lerp(z1, z2, c) - nz * .4, .2, .24, b - a, ry, 0x74624d); }
  /* an earth bank thrown up against the foot, outside */
  for (const [a, b] of gap ? [[0, gap[0]], [gap[1], len]] : [[0, len]]) if (b - a > .4) mrun(k.M, FS.turf, lerp(x1, x2, a / len), lerp(z1, z2, a / len), lerp(x1, x2, b / len), lerp(z1, z2, b / len), nx, nz, [[1.15, Y], [.7, Y + .4], [.2, Y + .62]], { caps: true });
}
function watchtower(k, x, z, h) {
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { mseg(k.M, FS.oak, new THREE.Vector3(x + dx * 1.62, Y, z + dz * 1.62), new THREE.Vector3(x + dx * 1.3, Y + h + .1, z + dz * 1.3), .17, 8); mbox(k.M, FS.rag, x + dx * 1.62, Y + .15, z + dz * 1.62, .7, .4, .7); }
  for (let l = 0; l < 3; l++) { const f0 = (l + .15) / 3.05, f1 = (l + 1) / 3.05, w0 = lerp(1.62, 1.3, f0), w1 = lerp(1.62, 1.3, f1), y0 = Y + h * f0, y1 = Y + h * f1;
    for (const [ax, az, bx, bz] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) { const V = (a, b, w, y) => new THREE.Vector3(x + a * w, y, z + b * w); mseg(k.M, FS.oak, V(ax, az, w0, y0), V(bx, bz, w1, y1), .07, 6); mseg(k.M, FS.oak, V(bx, bz, w0, y0), V(ax, az, w1, y1), .07, 6); mseg(k.M, FS.oak, V(ax, az, w1, y1), V(bx, bz, w1, y1), .1, 6); } }
  mbox(k.M, FS.oak, x, Y + h, z, 3.9, .22, 3.9); for (const s of [-1, 1]) mbox(k.M, FS.oak, x + s * 1.3, Y + h - .2, z, .22, .24, 4.1);
  for (const [dx, dz] of [[-1.85, 0], [1.85, 0], [0, -1.85], [0, 1.85]]) for (const yy of [.35, .7, 1.05]) k.box(MT.wood, x + dx, Y + h + yy, z + dz, dx ? .09 : 3.8, .2, dz ? .09 : 3.8, 0, woodCol());
  for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) k.box(MT.wood, x + dx, Y + h + .65, z + dz, .16, 1.3, .16, 0, 0x6d5c48);
  timberDrum(k, x, z, Y + h + .11, 1.35, 1.25);
  for (const s of [-1, 1]) mseg(k.M, FS.oak, new THREE.Vector3(x + 2.5, Y, z + s * .3), new THREE.Vector3(x + 2.0, Y + h + .9, z + s * .3), .05, 5);
  for (let y = .4; y < h + .7; y += .4) k.box(MT.wood, x + 2.5 - y / (h + .9) * .5, Y + y, z, .06, .06, .62, 0, 0x8d7a62);
  return h + .25;
}
function fieldCamp(k) {
  // a sleeper platform for the gun, on a bed of rubble
  mrev(k.M, FS.gravel, 0, -4.6, [[2.7, Y], [2.2, Y + .3], [0, Y + .32]], { seg: 18 }); for (let i = 0; i < 9; i++) { const u = (i - 4) * .41, w = 2 * Math.sqrt(Math.max(.6, 3.9 - u * u)); mbox(k.M, FS.oak, u, Y + .5, -4.6, .38, .24, w); }
  crate(k, -3.2, Y, -8, 1); crate(k, -4.4, Y, -8.3, .9, .3); crate(k, -3.7, Y + 1, -8.1, .8, .5);
  barrel(k, -2.2, Y, -9.2); barrel(k, -1.4, Y, -9.6, .9);
  shotPile(k, 2.6, Y, -7.2);
  // flagpole with St George's cross
  k.add(G.cyl, MT.wood, 3, Y + 4, -11.5, .14, 8, .14, 0, 0, 0, 0xe8e2d4);
  k.add(G.sph, MT.gold, 3, Y + 8.05, -11.5, .25, .25, .25);
  makeFlag(k, 3.05, Y + 7.8, -11.5, 2.4, 1.5, MT.cross, -.2, true);
  // campfire with a pot on a tripod
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; k.add(G.rock, MT.stone, 6.5 + Math.sin(a) * .7, Y + .12, -12 + Math.cos(a) * .7, .4, .3, .4, srnd(), srnd(), 0, 0x8c867a); }
  for (let i = 0; i < 4; i++) k.add(G.cyl6, MT.wood, 6.5, Y + .2, -12, .14, 1.1, .14, Math.PI / 2 - .2, i * .8, 0, 0x4a3826);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; mseg(k.M, MT.iron, new THREE.Vector3(6.5 + Math.sin(a) * .95, Y, -12 + Math.cos(a) * .95), new THREE.Vector3(6.5, Y + 1.75, -12), .025, 5); } k.add(G.sph, MT.iron, 6.5, Y + .95, -12, .5, .44, .5); mseg(k.M, MT.iron, new THREE.Vector3(6.5, Y + 1.1, -12), new THREE.Vector3(6.5, Y + 1.75, -12), .012, 3);
  TORCHES.push([6.5, Y + .3, -12]);
  // tarp lean-to
  k.add(G.box, MT.cloth, -6.5, Y + 1, -7, 3, .04, 2.6, 0, .4, -.45, 0x7c7357);
  k.add(G.cyl, MT.wood, -5.2, Y + .9, -6, .08, 1.8, .08, 0, 0, 0, 0x6d5c48);
  k.add(G.cyl, MT.wood, -5.6, Y + .9, -8.3, .08, 1.8, .08, 0, 0, 0, 0x6d5c48);
}
function bastion(k, x, z, r, h, y0 = Y) { // half-round gun bastion facing the sea (+z): battered, with a moulded cordon and a breast wall either side of the gun
  const M = k.M, t = y0 + h; mrev(M, FS.ash, x, z, [[r + .42, y0], [r + .42, y0 + .35], [r + .18, y0 + 1.1]]); mrev(M, FS.rag, x, z, [[r + .18, y0 + 1.1], [r, t - .45]]);
  mrev(M, FS.ash, x, z, [[r, t - .45], [r + .12, t - .4], [r + .12, t - .25], [r + .35, t - .1], [r + .35, t + .15], [r - .2, t + .15]]); mrev(M, FS.flag, x, z, [[r - .1, t + .15], [0, t + .15]], { v: 0 });
  for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; k.add(G2.corbel, MT.stone, x + Math.sin(a) * (r - .02), t - .12, z + Math.cos(a) * (r - .02), .34, .5, .32, 0, a, 0, 0xc4b89c); }
  mrev(M, FS.ash, x, z, [[r + .32, t + .15], [r + .3, t + .27], [r + .1, t + .34], [r - .16, t + .3], [r - .16, t + .15]], { a0: -1.62, a1: 1.62, caps: true }); // a low rounded breast wall, below the barrel wherever it points
  const gz = z + r - 3; mrev(M, FS.ash, x, gz, [[1.75, t + .15], [1.75, t + .42], [1.65, t + .5]]); mrev(M, FS.flag, x, gz, [[1.65, t + .5], [0, t + .5]], { v: 0 }); // the step the gun stands on
  if (h > 3) for (let i = -2; i <= 2; i++) loop(k, x + Math.sin(i * .5) * (r + .08), z + Math.cos(i * .5) * (r + .08), y0 + h * .55, i * .5, .85);
  return t + .5;
}
function keepDetails(k, cx, cz, w, d, h, tier) {
  // two-light windows, banners, and a forebuilding with steps up to the door
  const pr = .02; for (const side of [0, 1, 2, 3]) {
    const ang = side * Math.PI / 2, nx = Math.sin(ang), nz = Math.cos(ang), hw = side % 2 ? d / 2 : w / 2, ext = side % 2 ? w / 2 : d / 2;
    for (let lv = 0; lv < Math.floor((h - 3) / 3.6); lv++) for (const off of [-hw * .46, hw * .46]) window2(k, cx + nx * (ext + pr) + Math.cos(ang) * off, cz + nz * (ext + pr) - Math.sin(ang) * off, Y + 4 + lv * 3.6, ang, 1, .95, srnd() < .18);
  }
  const dx = cx + w / 2, M = k.M; // door facing +x
  mbox(M, FS.rag, dx + .9, Y + 1.05, cz, 1.8, 2.1, 3.2); mbox(M, FS.flag, dx + .9, Y + 2.13, cz, 1.96, .12, 3.36); for (const s of [-1, 1]) mbox(M, FS.ash, dx + .95, Y + 2.55, cz + s * 1.5, 1.7, .8, .24);
  for (let i = 0; i < 7; i++) mbox(M, FS.ash, dx + 2.0 + i * .34, Y + (2.1 - i * .3) / 2, cz, .36, 2.1 - i * .3, 1.9);
  k.box(MT.wood, dx + .3, Y + 3.3, cz, .12, 2.2, 1.4, 0, 0x5e4e3c); for (let i = 0; i < 5; i++) k.box(MT.iron, dx + .37, Y + 2.6 + i * .36, cz, .03, .06, 1.3);
  for (const s of [-1, 1]) k.box(MT.stone, dx + .34, Y + 3.25, cz + s * .86, .3, 2.3, .34, 0, 0xcfc4aa); for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + i / 8 * Math.PI; k.add(G.box, MT.stone, dx + .34, Y + 4.4 + Math.cos(a) * .86, cz + Math.sin(a) * .86, .3, .34, .3, a, 0, 0, 0xcfc4aa); }
  makeBanner(k, cx + w / 2 + .45, Y + h - 1.6, cz - w * .23, 1.4, 4, Math.PI / 2);
  makeBanner(k, cx + w / 2 + .45, Y + h - 1.6, cz + w * .23, 1.4, 4, Math.PI / 2);
  torch(k, dx + .5, Y + 3.7, cz - 1.25, Math.PI / 2); torch(k, dx + .5, Y + 3.7, cz + 1.25, Math.PI / 2);
}
/* a gateway facing +x: a wall with a real arched passage through it, studded doors standing open and a portcullis */
function archway(k, x, z, y0, gap, h, th, o = {}) {
  const M = k.M, r = gap / 2, sp = Math.min(h - r - .5, o.spring || r * 1.35), s = new THREE.Shape(), W = gap / 2 + (o.side || .5); s.moveTo(-W, 0); s.lineTo(-r, 0); s.lineTo(-r, sp); s.absarc(0, sp, r, Math.PI, 0, true); s.lineTo(r, 0); s.lineTo(W, 0); s.lineTo(W, h); s.lineTo(-W, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 14 }); g.translate(0, 0, -th / 2); uvMul(g, 1 / FS.rag.userData.ts, 1 / FS.rag.userData.ts); M.push(FS.rag, g, TM(x, y0, z, 0, Math.PI / 2, 0));
  const fx = x + th / 2, n = 13; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + .5) / n * Math.PI; k.add(G.box, MT.stone, fx + .03, y0 + sp + Math.cos(a) * (r + .24), z + Math.sin(a) * (r + .24), .2, .52, (r + .24) * Math.PI / n - .03, a, 0, 0, i === (n >> 1) ? 0xdcd2ba : stoneCol()); }
  for (const s2 of [-1, 1]) for (let y = 0, i = 0; y < sp - .1; y += .42, i++) k.box(MT.stone, fx + .03, y0 + y + .2, z + s2 * (r + (i % 2 ? .2 : .28)), .2, .4, i % 2 ? .42 : .58, 0, stoneCol());
  for (const s2 of [-1, 1]) { k.box(MT.wood, x - th / 2 + .1 - r * .45, y0 + sp * .55, z + s2 * (r - .06), r * .95, sp * 1.1, .12, 0, 0x6b5a46); for (let i = 0; i < 3; i++) k.box(MT.iron, x - th / 2 + .1 - r * .45, y0 + sp * (.2 + i * .34), z + s2 * (r - .13), r * .9, .09, .03); }
  if (o.port) { const px = x + th * .12, top = sp + r * .8, lift = sp * .52; for (let i = 0; i < 8; i++) { const u = -r + .12 + i * (gap - .24) / 7, t2 = sp + Math.sqrt(Math.max(0, r * r - u * u)); k.box(MT.iron, px, y0 + (lift + t2) / 2, z + u, .09, t2 - lift, .09); k.add(G.cone4, MT.iron, px, y0 + lift - .12, z + u, .14, .28, .14, Math.PI, 0, 0); } for (let y = lift + .15; y < top; y += .42) { const w = y < sp ? gap : 2 * Math.sqrt(Math.max(0, r * r - (y - sp) * (y - sp))); k.box(MT.iron, px, y0 + y, z, .1, .09, w - .06); } }
}
function gatehouse(k, gx, gz, y0, r, h, gap, tier) {
  // twin drum towers on the +x face, with the gate passage between them and a chamber over it
  const dz = gap / 2 + r * .72, ah = h - .9, th = 2.2;
  roundTower(k, gx, gz - dz, y0, r, h, { flag: false, slits: 4 }); roundTower(k, gx, gz + dz, y0, r, h, { flag: false, slits: 4 });
  archway(k, gx + r * .1, gz, y0, gap, ah, th, { side: .7, port: true });
  const fx = gx + r * .1 + th / 2; mrun(k.M, FS.ash, fx - th / 2, gz - gap / 2 - .5, fx - th / 2, gz + gap / 2 + .5, 1, 0, [[th / 2, y0 + ah - .2], [th / 2 + .2, y0 + ah - .1], [th / 2 + .2, y0 + ah + .06], [-th / 2, y0 + ah + .06]]);
  parapet(k, fx - th / 2, gz - gap / 2 - .1, fx - th / 2, gz + gap / 2 + .1, 1, 0, y0 + ah + .06, { out: th / 2 - .06 }); for (let i = 0; i < 4; i++) k.add(G2.corbel, MT.stone, fx, y0 + ah - .12, gz + (i - 1.5) * gap * .28, .32, .44, .26, 0, Math.PI / 2, 0, 0xc4b89c);
  if (h > 6.5) for (const s of [-1, 1]) window2(k, fx, gz + s * gap * .33, y0 + ah - 1.55, Math.PI / 2, .72, .72, true);
  torch(k, fx + .1, y0 + 2.6, gz - gap / 2 - .75, Math.PI / 2); torch(k, fx + .1, y0 + 2.6, gz + gap / 2 + .75, Math.PI / 2);
  makeBanner(k, fx + .16, y0 + ah - .3, gz, 1.1, 2.2, Math.PI / 2);
}
function hall(k, cx, cz, w, d, h, ry, roofMat = FS.tile) {
  // stone hall with a steep roof (axis along z), coped gables, tall windows and a chimney
  const M = k.M, rh = w * .62; sqTower(k, cx, cz, Y, w, d, h, { th: .7, bare: true, plinth: true, wo: { crenel: false } });
  mroof(M, FS.rag, cx, Y + h, cz, w, d, rh); for (const s of [-1, 1]) mrun(M, roofMat, cx, cz - d / 2 - .12, cx, cz + d / 2 + .12, s, 0, [[w / 2 + .3, Y + h - .3], [w / 2 + .3, Y + h - .18], [0, Y + h + rh + .06]], { v: 0 });
  for (const e of [-1, 1]) for (const s of [-1, 1]) mrun(M, FS.ash, cx, cz + e * (d / 2 + .02), cx, cz + e * (d / 2 + .3), s, 0, [[w / 2 + .36, Y + h - .36], [w / 2 + .36, Y + h - .1], [0, Y + h + rh + .22]], { caps: true });
  k.add(G.cyl, MT.stone, cx, Y + h + rh + .06, cz, .24, d, .24, Math.PI / 2, 0, 0, roofMat === FS.tile ? 0x9a5a42 : 0x7a7e86);
  for (let i = 0; i < 3; i++) window2(k, cx + w / 2 + .02, cz - d * .3 + i * d * .3, Y + h * .52, Math.PI / 2, .8, .85, i === 1); window2(k, cx, cz - d / 2 - .02, Y + h * .7, Math.PI, .9, .95, true);
  mbox(M, FS.rag, cx + w * .22, Y + h + w * .5, cz - d / 2 + .8, .8, 2.2, .8); mbox(M, FS.ash, cx + w * .22, Y + h + w * .5 + 1.15, cz - d / 2 + .8, .98, .16, .98); for (const s of [-1, 1]) k.add(G.cyl, MT.tile, cx + w * .22 + s * .2, Y + h + w * .5 + 1.42, cz - d / 2 + .8, .26, .45, .26, 0, 0, 0, 0xb06a4c);
}
function well(k, x, z) {
  mrev(k.M, FS.ash, x, z, [[1, Y], [1, Y + .75], [1.08, Y + .8], [1.08, Y + .92], [.72, Y + .92], [.72, Y + .4]], { seg: 16 }); k.add(G.cyl, MT.water, x, Y + .5, z, 1.45, .05, 1.45);
  for (const s of [-1, 1]) k.box(MT.wood, x + s * .9, Y + 1.7, z, .16, 1.7, .16, 0, 0x74624d);
  k.add(G.cyl, MT.wood, x, Y + 1.9, z, .2, 1.9, .2, 0, 0, Math.PI / 2, 0x84715a); k.add(G.cyl, MT.cloth, x, Y + 1.9, z, .3, .5, .3, 0, 0, Math.PI / 2, 0xb09a70); k.box(MT.iron, x + 1.08, Y + 1.78, z, .05, .3, .05); k.add(G.cyl, MT.wood, x + .1, Y + 1.12, z, .34, .36, .34, 0, 0, 0, 0x8d7a62);
  mroof(k.M, FS.shake, x, Y + 2.5, z, 1.7, 2.4, .85, Math.PI / 2);
}
function stairsTo(k, x, z, h, ry) { const n = Math.round(h / .3); for (let i = 0; i < n; i++) mbox(k.M, FS.ash, x + Math.sin(ry) * i * .35, Y + .15 * (i + 1), z + Math.cos(ry) * i * .35, 1.3, .3 * (i + 1), .36, ry); }

// ---------- tier definitions ----------
/* Slot heights are the tops of gun drums (PLAT above a tower roof), so a turret's lowest line of fire clears the battlements round it */
const TIERS = [
  { name: 'Bare clifftop', hp: 100, gun: [0, .62, -4.6], slots: [] },
  { name: 'Sandbag outpost', hp: 150, gun: [0, .62, -4.6], slots: [[7.5, 7.46, -10.5]] },
  { name: 'Timber fort', hp: 230, gun: [0, 1.4, -4.4], slots: [[-12.5, 7.92, -3.6], [12.5, 7.92, -3.6]] },
  { name: 'Stone keep', hp: 340, gun: [0, 4.7, -4], slots: [[-13.4, 8.63, -4.6], [13.4, 8.63, -4.6], [0, 13.63, -16.2]] },
  { name: 'Curtain walls', hp: 480, gun: [0, 6.7, -3.6], slots: [[-15, 11.8, -3.9], [15, 11.8, -3.9], [-3.7, 16.63, -15.7], [3.7, 16.63, -15.7]] },
  { name: 'Castle Refort', hp: 680, gun: [0, 5.3, -3.5], slots: [[-13, 15.8, -9.6], [13, 15.8, -9.6], [-4.1, 20.63, -17.6], [4.1, 20.63, -17.6], [-19, 9.4, -5.6], [19, 9.4, -5.6]] },
];
const BUILD = [
  k => { fieldCamp(k); },
  k => {
    fieldCamp(k);
    sandbagArc(k, 0, -4.6, 3.3, -1.75, 1.75, 2);
    tent(k, -7.5, -12.5, .2); tent(k, -2.8, -15.5, -.1, 2.8, 3.4);
    watchtower(k, 7.5, -10.5, 6.1);
    wire(k, -12, -1.9, -3.4, -1.7); wire(k, 3.4, -1.2, 12, -1.4); sandbagLine(k, -9.5, -3.4, -5, -3.2, 2); sandbagLine(k, 5, -3, 9.5, -3.2, 2);
    crate(k, 10.6, Y, -7.6, 1.1); barrel(k, 10.8, Y, -12.8);
  },
  k => {
    palisade(k, -13, -3, 13, -3, 4.3, [8.5, 17.5]); palisade(k, 13, -3, 13, -28, 4.3, [10.2, 14.8]); palisade(k, 13, -28, -13, -28); palisade(k, -13, -28, -13, -3);
    logCabin(k, -12.5, -3.6, 3.6, 3.6, 6.4, 'flat', true); logCabin(k, 12.5, -3.6, 3.6, 3.6, 6.4, 'flat', true);
    logCabin(k, -6, -21, 6, 4, 3, 'gable'); logCabin(k, 3, -23.5, 5, 3.6, 2.8, 'gable');
    // gate: two great posts, a plank fighting deck over them, and leaves braced with iron
    for (const s of [-1, 1]) { k.add(G.cyl, MT.wood, 13, Y + 3.1, -15.5 + s * 2.35, .74, 6.2, .74, 0, 0, 0, 0x74624d); k.add(G.cone, MT.wood, 13, Y + 6.55, -15.5 + s * 2.35, .74, .7, .74, 0, 0, 0, 0xb39c7c); }
    for (const y of [4.55, 5.75]) k.box(MT.wood, 13, Y + y, -15.5, .42, .42, 5.6, 0, 0x6d5c48); for (let i = 0; i < 8; i++) k.box(MT.wood, 13.24, Y + 5.15, -17.4 + i * .54, .1, 1, .5, 0, woodCol());
    for (const s of [-1, 1]) { mbox(k.M, FS.oak, 13.05, Y + 2.15, -15.5 + s * 1, .16, 4.2, 1.95); for (const y of [.8, 2.1, 3.5]) k.box(MT.iron, 13.15, Y + y, -15.5 + s * 1, .05, .13, 1.85); k.add(G.box, MT.wood, 13.16, Y + 2.1, -15.5 + s * 1, .08, 4.1, .2, s * .42, 0, 0, 0x6d5c48); }
    torch(k, 13.6, Y + 3, -18.5, 0); torch(k, 13.6, Y + 3, -12.5, 0);
    // gun platform
    mbox(k.M, FS.oak, 0, Y + .65, -4.4, 5.6, 1.3, 4.6); mbox(k.M, FS.oak, 0, Y + 1.35, -4.4, 5.8, .1, 4.8); for (const sx of [-1, 1]) for (const z of [-6.5, -4.4, -2.3]) k.box(MT.wood, sx * 2.84, Y + .66, z, .2, 1.34, .26, 0, 0x6d5c48);
    sandbagArc(k, 0, -4.4, 2.6, -1.4, 1.4, 1, 0);
    for (let i = 0; i < 4; i++) k.box(MT.wood, 3.1 + i * .38, Y + 1.15 - i * .32, -5.5, .38, .25, 1.3, 0, 0x8d7a62);
    // walkway along the sea wall
    for (let x = -10; x <= 10; x += 2) { if (Math.abs(x) < 4) continue; k.box(MT.wood, x, Y + 1.4, -4.5, .18, 2.8, .18, 0, 0x6d5c48); k.add(G.box, MT.wood, x, Y + 2.3, -4.1, .12, 1, .12, .7, 0, 0, 0x6d5c48); }
    for (const sx of [-1, 1]) mbox(k.M, FS.oak, sx * 7.1, Y + 2.85, -4.1, 7, .12, 1.2);
    tent(k, 5, -12, 0, 3, 3.6); fieldCampLite(k);
  },
  k => {
    const c = [0, -17];
    wall(k, -13.5, -4, 13.5, -4, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true, gaps: [[11.4, 15.6, 99]], emb: [9.9, 17.1] });
    wall(k, 14, -4.5, 14, -29.5, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true, gaps: [[8.8, 12.2, 99]], emb: [8.6, 12.4] });
    wall(k, 13.5, -30, -13.5, -30, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true });
    wall(k, -14, -29.5, -14, -4.5, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true });
    for (const s of [-1, 1]) { sqTower(k, s * 13.4, -4.6, Y, 4.4, 4.4, 7, { gun: true, corbel: true, plinth: true, band: .55 }); gunDrum(k, s * 13.4, -4.6, Y + 7.03, 1.5); loop(k, s * 13.4, -2.4, Y + 4.8, 0); loop(k, s * 13.4, -2.4, Y + 2.4, 0); loop(k, s * 15.6, -4.6, Y + 4.8, s * Math.PI / 2); loop(k, s * 13.4, -6.8, Y + 4.8, Math.PI); }
    for (const s of [-1, 1]) { sqTower(k, s * 13.6, -29.4, Y, 3.4, 3.4, 5.6, { plinth: true }); loop(k, s * 13.6, -31.1, Y + 3.6, Math.PI); loop(k, s * 15.3, -29.4, Y + 3.6, s * Math.PI / 2); }
    sqTower(k, 0, -19, Y, 10, 10, 12, { gun: true, corbel: true, band: .45, plinth: true, pilaster: true });
    keepDetails(k, 0, -19, 10, 10, 12, 3); gunDrum(k, 0, -16.2, Y + 12.03, 1.6, PLAT, null, true);
    makeFlagPole(k, -3.5, Y + 12, -22.5, 4);
    bastion(k, 0, -4, 3, 4.2);
    archway(k, 14, -15, Y, 2.6, 4.7, 1.5, { side: .5 }); parapet(k, 14, -13.2, 14, -16.8, 1, 0, Y + 4.7, { out: .5 });
    torch(k, 14.9, Y + 2.4, -17, 0); torch(k, 14.9, Y + 2.4, -13, 0);
    // a lean-to stable against the north wall
    for (let i = 0; i < 5; i++) k.box(MT.wood, -11 + i * 2.6, Y + 1.1, -26.2, .18, 2.2, .18, 0, 0x74624d); mbox(k.M, FS.oak, -5.8, Y + 1.1, -29.2, 10.6, 2.2, .14); mrun(k.M, FS.shake, -11.4, -29.3, -.2, -29.3, 0, 1, [[3.6, Y + 2], [3.6, Y + 2.12], [0, Y + 3.3]], { v: 0, caps: true });
    well(k, 7, -24); fieldCampLite(k);
    barrel(k, 9, Y, -11.6); barrel(k, 9.9, Y, -12); crate(k, 8, Y, -10.8, 1);
    stairsTo(k, 0, -11.6, 4.2, 0);
  },
  k => {
    const c = [0, -17.5];
    wall(k, -15, -4.4, 15, -4.4, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5, emb: [11.2, 18.8] });
    wall(k, 15, -4.4, 15, -31, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5, gaps: [[10.4, 16.2, 99]] });
    wall(k, 15, -31, -15, -31, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5 });
    wall(k, -15, -31, -15, -4.4, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5 });
    roundTower(k, -15, -4.4, Y, 3, 10, { slits: 6, gun: true }); roundTower(k, 15, -4.4, Y, 3, 10, { slits: 6, gun: true });
    roundTower(k, -15, -31, Y, 3, 10, { roof: 'cone', slits: 6 }); roundTower(k, 15, -31, Y, 3, 10, { roof: 'cone', slits: 6 });
    gatehouse(k, 15.3, -17.7, Y, 2.2, 9, 3.2, 4);
    sqTower(k, 0, -19, Y, 11, 11, 15, { gun: true, corbel: true, band: .4, plinth: true, pilaster: true });
    keepDetails(k, 0, -19, 11, 11, 15, 4); for (const s of [-1, 1]) gunDrum(k, s * 3.7, -15.7, Y + 15.03, 1.6, PLAT, null, true);
    makeFlagPole(k, -4, Y + 15, -23, 5);
    bastion(k, 0, -3.9, 3.3, 6.2);
    hall(k, -9, -24.5, 5, 7, 4.2);
    well(k, 9.5, -26); fieldCampLite(k);
    shotPile(k, 3.4, Y, -9.4); shotPile(k, -3.4, Y, -9.4);
    for (const x of [-9, 9]) stairsTo(k, x, -11.9, 6, 0);
  },
  k => {
    const c = [0, -21], t = k.tier || 5;
    // outer ward
    wall(k, -19, -5.6, 19, -5.6, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true, emb: [14.7, 23.3] });
    wall(k, 19, -5.6, 19, -37, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true, gaps: [[12.8, 18.8, 99]] });
    wall(k, 19, -37, -19, -37, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true });
    wall(k, -19, -37, -19, -5.6, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true });
    roundTower(k, -19, -5.6, Y, 2.4, 7.6, { slits: 4, gun: true }); roundTower(k, 19, -5.6, Y, 2.4, 7.6, { slits: 4, gun: true });
    roundTower(k, -19, -37, Y, 2.4, 7.4, { roof: 'cone', slits: 4 }); roundTower(k, 19, -37, Y, 2.4, 7.4, { roof: 'cone', slits: 4 });
    gatehouse(k, 19.3, -21.4, Y, 2.3, 8, 3.4, 5);
    // inner ward. Later forts carry gun turrets on the middle of its sea wall, and leave the battlements open for them
    const c2 = [0, -20.5], open = []; if (t >= 7) open.push([5, 9.8]); if (t >= 9) open.push([16.2, 21]);
    wall(k, -13, -10.5, 13, -10.5, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55, emb: open.length ? open : null });
    wall(k, 13, -10.5, 13, -31, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55, gaps: [[7.6, 12.6, 99]] });
    wall(k, 13, -31, -13, -31, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55 });
    wall(k, -13, -31, -13, -10.5, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55 });
    for (const s of [-1, 1]) { roundTower(k, s * 13, -10.5, Y, 3.4, 14, { slits: 7, gun: true }); roundTower(k, s * 13, -31, Y, 3.4, 13, { slits: 7, roof: 'cone', tall: 2 }); }
    gatehouse(k, 13.4, -20.6, Y, 2, 11, 3, 5);
    // great keep: Norman, with clasping buttresses, open gun turrets to the sea and roofed ones behind
    sqTower(k, 0, -21, Y, 12, 12, 19, { gun: true, corbel: true, band: .35, plinth: true, pilaster: true });
    keepDetails(k, 0, -21, 12, 12, 19, 5); for (const s of [-1, 1]) gunDrum(k, s * 4.1, -17.6, Y + 19.03, 1.6, PLAT, null, true);
    for (const s of [-1, 1]) { roundTower(k, s * 6, -15, Y + 15.5, 1.3, 3.2, { hang: true, slits: 3, low: true }); roundTower(k, s * 6, -27, Y + 15.5, 1.3, 5.2, { hang: true, roof: 'cone', tall: 2.8, slits: 3, flagMat: MT.flag }); }
    makeFlagPole(k, 0, Y + (t >= 11 ? 23.4 : 19), t >= 11 ? -25.6 : -23.5, 7, true);
    bastion(k, 0, -4.1, 3.6, 4.8);
    // inner buildings
    hall(k, -9.4, -15.8, 3.8, 4.6, 3.6); hall(k, 9.2, -26.6, 3.6, 4.6, 3.4);
    // chapel with a bellcote and spire
    hall(k, -9.4, -25.6, 3.6, 5.2, 4, FS.slate);
    mbox(k.M, FS.ash, -9.4, Y + 6.6, -27.7, 1.3, 2.6, 1.3); mcone(k.M, FS.lead, -9.4, Y + 9.6, -27.7, 1.05, 3.4, 4, 1, Math.PI / 4); for (const a of [0, 1, 2, 3]) k.box(MT.dark, -9.4 + Math.sin(a * Math.PI / 2) * .66, Y + 7.1, -27.7 + Math.cos(a * Math.PI / 2) * .66, .5, .9, .02, a * Math.PI / 2);
    k.add(G.sph, MT.gold, -9.4, Y + 11.35, -27.7, .22, .22, .22); k.box(MT.gold, -9.4, Y + 11.8, -27.7, .06, .8, .06); k.box(MT.gold, -9.4, Y + 11.95, -27.7, .4, .06, .06);
    well(k, 9, -15);
    // outer ward life
    tent(k, 16, -29.5, Math.PI / 2, 2.4, 2.8); shotPile(k, 6, Y, -8.6); shotPile(k, -6, Y, -8.6); shotPile(k, 16.4, Y, -10.4);
    crate(k, -16.4, Y, -17, 1.1); crate(k, -16.2, Y + 1.1, -17.1, .9, .4); barrel(k, -16.7, Y, -19); barrel(k, -15.9, Y, -19.6);
    // banners on inner east wall
    for (const z of [-15, -26.4]) makeBanner(k, 14.05, Y + 8.4, z, 1.6, 4.6, Math.PI / 2);
    for (const z of [-11, -32]) torch(k, 19.85, Y + 3.2, z, 0);
    // stone causeway to the gate
    mbox(k.M, FS.flag, 26.4, Y + .06, -21.4, 12, .12, 3.6); for (const s of [-1, 1]) mbox(k.M, FS.ash, 26.4, Y + .12, -21.4 + s * 1.9, 12, .24, .3);
  },
];
function fieldCampLite(k) {
  crate(k, -9, Y, -9, 1); crate(k, -9.8, Y, -10, .9, .4); barrel(k, -8, Y, -11); barrel(k, -7.2, Y, -10.4, .9);
  shotPile(k, 3, Y, -8.5);
}
function makeFlagPole(k, x, y, z, h, big) {
  k.add(G.cyl, MT.iron, x, y + h / 2, z, .12, h, .12);
  k.add(G.sph, MT.gold, x, y + h + .1, z, .3, .3, .3);
  makeFlag(k, x + .06, y + h - .15, z, big ? 4.2 : 2.6, big ? 2.6 : 1.6, MT.flag, Math.PI * .1, true);
}

// ---------- main gun & turret models ----------
function makeGun(lvl, twin) {
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const steel = matC(0x4d5560, { roughness: .45, metalness: .7 }), olive = matC(0x58604a, { roughness: .6, metalness: .3 }), dark = MT.iron;
  // turntable
  mesh(G2.cyl, dark, 0, .12, 0, 3, .24, 3, 0, 0, 0, g);
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; mesh(G.cyl, MT.gold, Math.sin(a) * 1.38, .26, Math.cos(a) * 1.38, .08, .06, .08, 0, 0, 0, g); }
  // carriage & wheels
  mesh(G.box, olive, 0, .6, 0, 1.6, .7, 2, 0, 0, 0, yaw);
  for (const s of [-1, 1]) {
    mesh(new THREE.TorusGeometry(.55, .1, 6, 18), dark, s * 1.05, .62, .1, 1, 1, 1, 0, Math.PI / 2, 0, yaw);
    for (let i = 0; i < 8; i++) mesh(G.box, matC(0x6d482d), s * 1.05, .62, .1, .06, 1.05, .06, i * Math.PI / 8, 0, 0, yaw).rotation.set(i * Math.PI / 8, 0, 0);
    mesh(G.cyl, dark, s * 1.05, .62, .1, .25, .2, .25, 0, 0, Math.PI / 2, yaw);
    mesh(G.box, olive, s * .5, .45, -1.5, .22, .22, 2.2, .2, s * .25, 0, yaw); // trail legs
  }
  // shield
  mesh(G.box, olive, 0, 1.3, .55, 2.1, 1.3, .08, -.12, 0, 0, yaw);
  mesh(G.box, olive, 0, 2, .5, 1.6, .3, .08, -.4, 0, 0, yaw);
  for (let i = 0; i < 6; i++) mesh(G.sph, dark, -.9 + i * .36, 1.85, .58, .06, .06, .06, 0, 0, 0, yaw);
  pitch.position.set(0, 1.05, .1); yaw.add(pitch);
  const len = 2.6 + lvl * .12, rad = .17 + lvl * .01;
  const mk = (x) => {
    mesh(G.cyl, steel, x, 0, len / 2, rad * 2, len, rad * 2, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, steel, x, 0, .1, rad * 3.4, 1, rad * 3.4, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, dark, x, 0, len + .05, rad * 2.8, .4, rad * 2.8, Math.PI / 2, 0, 0, pitch);
    for (const s of [-1, 1]) mesh(G.box, dark, x + s * rad * 1.5, 0, len + .05, .06, .2, .3, 0, 0, 0, pitch);
    mesh(G.cyl, MT.gold, x, 0, len * .45, rad * 2.3, .12, rad * 2.3, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, steel, x, rad * 1.8, .4, .14, 1.1, .14, Math.PI / 2, 0, 0, pitch); // recoil cylinder
  };
  const muzzles = [];
  if (twin) { mk(-.32); mk(.32); } else mk(0);
  for (const x of twin ? [-.32, .32] : [0]) { const o = new THREE.Object3D(); o.position.set(x, 0, len + .3); pitch.add(o); muzzles.push(o); }
  // ammo crate & ready rounds
  mesh(G.box, matC(0x6d4a2a), -1.3, .35, -1.1, .8, .5, .6, 0, .3, 0, g);
  for (let i = 0; i < 4; i++) mesh(G.cyl, MT.gold, -1.55 + i * .17, .75, -1.1, .12, .5, .12, 0, 0, 0, g);
  return { g, yaw, pitch, muzzles };
}
function makeMainWeapon(kind, lvl, twin) {
  if (typeof GN_MODEL !== 'undefined' && GN_MODEL[kind]) return GN_MODEL[kind](lvl, twin);
  if (typeof ARS_MODEL !== 'undefined' && ARS_MODEL && ARS_MODEL[kind]) return ARS_MODEL[kind](lvl, twin);
  if (kind === 'field') return makeGun(lvl, twin);
  if (kind === 'gatling') { const t = makeTurret('mg', twin ? 2 : 1); t.g.scale.setScalar(1.25); return t; }
  if (kind === 'rocket') { const t = makeTurret('rocket', 2); t.g.scale.setScalar(1.2); return t; }
  // mortar: base plate, bipod and a fat short tube
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const steel = matC(0x4d5560, { roughness: .45, metalness: .7 }), olive = matC(0x58604a, { roughness: .6, metalness: .3 });
  mesh(G2.cyl, MT.iron, 0, .12, 0, 3, .24, 3, 0, 0, 0, g);
  mesh(G2.cyl, olive, 0, .35, 0, 2.2, .25, 2.2, 0, 0, 0, yaw);
  for (const s of [-1, 1]) mesh(G.cyl, steel, s * .7, .9, .9, .1, 1.5, .1, .4, 0, s * .3, yaw);
  pitch.position.set(0, .6, 0); yaw.add(pitch);
  const muzzles = [];
  const mk = x => {
    mesh(G.cyl, olive, x, 0, 1.1, .7 + lvl * .03, 2.4 + lvl * .08, .7 + lvl * .03, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, MT.iron, x, 0, 2.3 + lvl * .04, .82, .25, .82, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, MT.gold, x, 0, .8, .78, .1, .78, Math.PI / 2, 0, 0, pitch);
    const o = new THREE.Object3D(); o.position.set(x, 0, 2.5 + lvl * .05); pitch.add(o); muzzles.push(o);
  };
  if (twin) { mk(-.5); mk(.5); } else mk(0);
  for (let i = 0; i < 5; i++) mesh(G.cyl, MT.gold, -1.3 + i * .2, .55, -1, .16, .6, .16, 0, 0, 0, g);
  mesh(G.box, matC(0x6d4a2a), -1, .3, -1, 1.2, .4, .6, 0, 0, 0, g);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, yaw, pitch, muzzles };
}
const TT = {
  mg: { name: 'Gatling turret', short: 'Gatling', cost: [90, 120, 180], range: 75, dmg: [3.2, 4.6, 6.6], rate: [7, 9, 12], desc: 'Fast, short range, shreds small boats' },
  cannon: { name: 'Cannon turret', short: 'Cannon', cost: [160, 200, 290], range: 100, dmg: [30, 42, 60], rate: [.7, .85, 1.05], splash: [3.5, 4, 5], desc: 'Heavy splash shells, mid range' },
  rocket: { name: 'Rocket battery', short: 'Rockets', cost: [260, 310, 430], range: 140, dmg: [40, 55, 78], rate: [.42, .5, .6], splash: [4.5, 5, 6], salvo: [2, 3, 4], desc: 'Long range homing salvos' },
};
function makeTurret(type, lvl) {
  if (type === 'tesla') return makeTesla(lvl);
  if (typeof V4T !== 'undefined' && V4T && V4T.make[type]) return V4T.make[type](lvl);
  if (typeof GN_TURRET !== 'undefined' && GN_TURRET[type]) return GN_TURRET[type](lvl);
  const g = new THREE.Group(), yaw = new THREE.Group(), pitch = new THREE.Group(); g.add(yaw);
  const armour = matC([0x5d6670, 0x4a5a6a, 0x3c4a5c][lvl], { roughness: .45, metalness: .65 }), dark = MT.iron, accent = matC([0xc9a23a, 0xc0c4c8, 0xd94a2c][lvl], { roughness: .35, metalness: .7 });
  mesh(G2.cyl, dark, 0, .15, 0, 2.6, .3, 2.6, 0, 0, 0, g);
  mesh(G2.cyl, armour, 0, .38, 0, 2.2, .2, 2.2, 0, 0, 0, g);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; mesh(G.box, accent, Math.sin(a) * 1.22, .2, Math.cos(a) * 1.22, .14, .2, .14, 0, a, 0, g); }
  const muzzles = []; let spin = null;
  if (type === 'mg') {
    mesh(G.box, armour, 0, .85, -.1, 1.3, .8, 1.3, 0, 0, 0, yaw);
    mesh(G.box, armour, 0, 1.15, .55, 1.5, 1.1, .1, -.25, 0, 0, yaw);
    mesh(G.box, accent, 0, 1.33, -.1, 1.32, .06, 1.32, 0, 0, 0, yaw);
    mesh(G.box, matC(0x5a6040), .85, .9, -.2, .45, .5, .7, 0, 0, 0, yaw); // ammo box
    pitch.position.set(0, 1, .4); yaw.add(pitch);
    spin = new THREE.Group(); spin.position.z = .2; pitch.add(spin);
    const nb = 6; for (let i = 0; i < nb; i++) { const a = i / nb * TAU; mesh(G.cyl, dark, Math.sin(a) * .13, Math.cos(a) * .13, .9, .07, 1.7, .07, Math.PI / 2, 0, 0, spin); }
    mesh(G.cyl, armour, 0, 0, .25, .42, .5, .42, Math.PI / 2, 0, 0, spin);
    mesh(G.cyl, dark, 0, 0, 1.55, .36, .1, .36, Math.PI / 2, 0, 0, spin);
    if (lvl >= 1) mesh(G.cyl, dark, 0, 0, 1.1, .34, .08, .34, Math.PI / 2, 0, 0, spin);
    const o = new THREE.Object3D(); o.position.set(0, 0, 1.9); pitch.add(o); muzzles.push(o);
    if (lvl >= 2) { // twin mount
      const s2 = spin.clone(); s2.position.x = .5; pitch.add(s2); spin.position.x = -.5; const o2 = new THREE.Object3D(); o2.position.set(.5, 0, 1.9); pitch.add(o2); muzzles.push(o2); o.position.x = -.5; spin.userData.twin = s2;
    }
  } else if (type === 'cannon') {
    const hull = new THREE.CylinderGeometry(.7, 1, 1, 8); mesh(hull, armour, 0, .95, 0, 1.4, 1.1, 1.6, 0, Math.PI / 8, 0, yaw);
    mesh(G.box, accent, 0, 1.55, -.3, .5, .1, .5, 0, 0, 0, yaw);
    mesh(G.cyl, dark, .4, 1.6, -.3, .3, .2, .3, 0, 0, 0, yaw); // hatch
    pitch.position.set(0, 1.1, .4); yaw.add(pitch);
    const L = 2.2 + lvl * .3;
    mesh(G.cyl, armour, 0, 0, .2, .6, .7, .6, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, dark, 0, 0, L / 2 + .3, .28, L, .28, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, dark, 0, 0, L + .3, .42, .35, .42, Math.PI / 2, 0, 0, pitch);
    mesh(G.cyl, accent, 0, 0, L * .6, .34, .1, .34, Math.PI / 2, 0, 0, pitch);
    if (lvl >= 2) mesh(G.cyl, dark, 0, 0, L * .35, .38, .5, .38, Math.PI / 2, 0, 0, pitch);
    const o = new THREE.Object3D(); o.position.set(0, 0, L + .5); pitch.add(o); muzzles.push(o);
  } else {
    mesh(G.box, armour, 0, .7, 0, .9, .6, .9, 0, 0, 0, yaw);
    pitch.position.set(0, 1.3, 0); yaw.add(pitch);
    const cols = lvl + 2;
    mesh(G.box, armour, 0, 0, .1, .5 + cols * .38, 1.1, 1.8, 0, 0, 0, pitch);
    mesh(G.box, accent, 0, .58, .1, .5 + cols * .38, .06, 1.82, 0, 0, 0, pitch);
    for (let c = 0; c < cols; c++) for (let r = 0; r < 2; r++) {
      const x = (c - (cols - 1) / 2) * .38, y = (r - .5) * .44;
      mesh(G.cyl, dark, x, y, 1.01, .3, .05, .3, Math.PI / 2, 0, 0, pitch);
      mesh(G.cone, matC(0xd94a2c), x, y, .98, .18, .2, .18, Math.PI / 2, 0, 0, pitch);
      const o = new THREE.Object3D(); o.position.set(x, y, 1.1); pitch.add(o); muzzles.push(o);
    }
    // radar dish
    const dish = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 6, 0, TAU, 0, 1.1), matC(0xe8e8e2, { side: THREE.DoubleSide }));
    dish.position.set(.7, .9, -.5); dish.rotation.x = -1.2; yaw.add(dish); spin = dish;
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return { g, yaw, pitch, muzzles, spin };
}

// free radius round the main gun on the first forts, where it stands on open ground among sandbags. Turrets stand on drums above
// everything near them, so they are never scaled down.
const GUN_CLR = [2.46, 2.24, 2.3, 2.63, 2.93];
const _reachC = new Map();
function modelReach(m, key) {
  if (key && _reachC.has(key)) return _reachC.get(key);
  m.g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(m.g.matrixWorld).invert(), v = new THREE.Vector3(), mw = new THREE.Matrix4(); let r = 0;
  const s = m.g.scale.x;
  m.g.traverse(o => {
    if (!o.isMesh || (o.material && o.material.transparent)) return;
    let inPitch = false; for (let q = o.parent; q; q = q.parent) if (q === m.pitch) { inPitch = true; break; }
    mw.multiplyMatrices(inv, o.matrixWorld); const p = o.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const lx = v.x; v.applyMatrix4(mw); if (inPitch && Math.abs(lx) < .5) continue; if (v.y < .25) continue; const d = Math.hypot(v.x, v.z) * s; if (d > r) r = d; }
  });
  if (key) _reachC.set(key, r); return r;
}
function fitModel(m, clr, key, min = .6) { if (!clr || clr >= 8) return; const r = modelReach(m, key); if (r > clr - .1) m.g.scale.multiplyScalar(clamp((clr - .1) / r, min, 1)); }
// ---------- build / swap the base ----------
const BASE = { root: new THREE.Group(), cur: null, tier: -1, gun: null, anim: 0, markers: [], dyn: [] };
scene.add(BASE.root);
function buildBase(tier, animate) {
  if (BASE.cur) {
    BASE.root.remove(BASE.cur);
    BASE.cur.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh && (FLAGS.includes(o) || BANNERS.includes(o) || o.userData.own)) o.geometry.dispose(); });
  }
  FLAGS.length = 0; BANNERS.length = 0; TORCHES.length = 0; BASE.dyn = [];
  seed = 1000 + tier * 77;
  if (typeof fortEnv === 'function') fortEnv(); const k = new Kit(); k.M = new Merger(); k.tier = tier; BUILD[tier](k); k.obj(k.M.build());
  BASE.cur = k.build(); BASE.root.add(BASE.cur); BASE.tier = tier; fortHeightMap();
  // main gun
  if (BASE.gun) BASE.root.remove(BASE.gun.g);
  const gp = TIERS[tier].gun;
  BASE.gun = makeMainWeapon((RUN && RUN.weapon) || 'field', RUN ? RUN.gunLv.dmg : 0, RUN && RUN.mod.twin);
  BASE.gun.pz = BASE.gun.pitch.position.z;
  { const cl = GUN_CLR[tier] || 3.45; if (cl) fitModel(BASE.gun, cl, 'gun:' + ((RUN && RUN.weapon) || 'field') + (RUN && RUN.mod.twin ? 't' : '') + (RUN ? RUN.gunLv.dmg : 0)); }
  BASE.gun.g.position.set(gp[0], Y + gp[1], gp[2]); BASE.root.add(BASE.gun.g);
  BASE.gun.g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  if (animate) { BASE.anim = 1; AU.build(); }
  placeTurrets();
  if (typeof buildExtra === 'function') buildExtra();
}
function placeTurrets() {
  if (!RUN) return;
  for (const t of RUN.turrets) if (t && t.m) BASE.root.remove(t.m.g);
  for (let i = BASE.root.children.length - 1; i >= 0; i--) { const o = BASE.root.children[i]; if (o.userData.turret) BASE.root.remove(o); }
  const sl = TIERS[BASE.tier].slots;
  RUN.turrets.forEach((t, i) => {
    if (!t) return;
    if (i >= sl.length) return;
    t.m = makeTurret(t.type, t.lvl);
    t.m.g.position.set(sl[i][0], Y + sl[i][1], sl[i][2]); t.m.yawA = Math.PI * 0; t.m.g.userData.turret = true; BASE.root.add(t.m.g);
  });
  // slot markers
  for (const m of BASE.markers) BASE.root.remove(m); BASE.markers = [];
  sl.forEach((p, i) => {
    const r = new THREE.Mesh(new THREE.RingGeometry(1.1, 1.45, 28), new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }));
    r.rotation.x = -Math.PI / 2; r.position.set(p[0], Y + p[1] + .08, p[2]); r.userData.slot = i; r.renderOrder = 6;
    BASE.root.add(r); BASE.markers.push(r);
  });
  if (typeof placeCliff === 'function') placeCliff();
}
function updateBase(t, dt) {
  if (BASE.anim > 0) {
    BASE.anim = Math.max(0, BASE.anim - dt * .8);
    const u = 1 - BASE.anim, e = 1 - Math.pow(1 - u, 3);
    BASE.cur.scale.set(1, Math.max(.02, e), 1);
    if (R() < .7) puff(rr(-16, 16), Y + .5, rr(-34, -4), 2, { sp0: .5, sp1: 2, up0: .5, up1: 2, l0: 1, l1: 2, s0: 2, s1: 5, r: .85, g: .82, b: .75, a: .6, drag: .8 });
  }
  fortSky(dt); for (const f of BASE.dyn) f(t, dt);
  if (!POTATO) for (const f of FLAGS.concat(CFLAGS)) { /* potato quality: the flags hang still */
    const p = f.geometry.attributes.position, b = f.userData.base, w = f.userData.w;
    for (let i = 0; i < p.count; i++) { const x = b[i * 3], y = b[i * 3 + 1]; const a = x / w; p.setZ(i, Math.sin(x * 2.4 - t * 7 + f.userData.ph + y * .4) * .22 * a + a * a * .15); p.setY(i, y - a * a * .12); }
    p.needsUpdate = true; f.geometry.computeVertexNormals();
  }
  for (const f of BANNERS) {
    const p = f.geometry.attributes.position, b = f.userData.base, h = f.userData.h;
    for (let i = 0; i < p.count; i++) { const y = b[i * 3 + 1], a = -y / h; p.setZ(i, Math.sin(t * 1.6 + f.userData.ph + y * .8) * .12 * a + .05); }
    p.needsUpdate = true;
  }
  for (const tp of TORCHES) {
    if (R() < dt * 30) FXA.add(tp[0] + rr(-.08, .08), tp[1], tp[2] + rr(-.08, .08), rr(-.1, .1), rr(1, 2), rr(-.1, .1), rr(.25, .45), .55, .15, 1, rr(.45, .7), .12, .9, 1, 0);
    if (R() < dt * 6) FX.add(tp[0], tp[1] + .6, tp[2], rr(-.2, .2), rr(.8, 1.4), rr(-.2, .2), rr(1, 2), .3, 1.2, .3, .3, .3, .25, .3, 0);
  }
  const show = GAME.state === 'shop';
  if (typeof updateCliff === 'function') updateCliff(t);
  BASE.markers.forEach((m, i) => { m.visible = show && RUN && !RUN.turrets[i]; m.material.opacity = .45 + Math.sin(t * 5) * .35; });
}

// ---------- St George's flags along the clifftop ----------
const CFLAGS = [], CLIFF_SLOTS = []; // the flag stations along the clifftop: turret slots in the Cliff defence update (wave 20)
{
  const k = new Kit(); seed = 4242;
  for (let x = -120; x <= 110; x += 12) {
    if (Math.abs(x) < 27) continue;
    const xx = x + srr(-2, 2), z = edgeZ(xx) - srr(3, 5), h = srr(5, 6.5);
    k.add(G.cyl, MT.wood, xx, Y + h / 2, z, .14, h, .14, 0, 0, 0, 0xe8e2d4);
    k.add(G.sph, MT.gold, xx, Y + h + .05, z, .24, .24, .24);
    k.add(G.cyl, MT.stone, xx, Y + .15, z, .9, .3, .9, 0, 0, 0, 0xcfc8b8);
    makeFlag(k, xx + .05, Y + h - .2, z, 2.2, 1.35, MT.cross, srr(-.4, .4), true, CFLAGS); CLIFF_SLOTS.push({ x: xx, z });
  }
  scene.add(k.build());
}
