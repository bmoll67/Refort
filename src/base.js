// ================= the fortress: six tiers, built block by block =================
const BH = MOBILE ? .62 : .5;
const G2 = { cone: new THREE.ConeGeometry(.5, 1, 22), cyl: new THREE.CylinderGeometry(.5, .5, 1, 22), torus: new THREE.TorusGeometry(.5, .06, 5, 20) };
const STONES = [0xdcd6c8, 0xd0c9b9, 0xc5bdab, 0xe5e0d3, 0xbab2a1, 0xaba393, 0xcfc3a8, 0xd8d0be];
const stoneCol = () => STONES[Math.floor(srnd() * STONES.length)];
const woodCol = () => [0x8a5d3b, 0x7a5133, 0x956842, 0x6d482d, 0x845a37][Math.floor(srnd() * 5)];
const FLAGS = [], TORCHES = [], BANNERS = [];
const Y = CLIFF;
function prism(k, mat, x, y, z, w, l, h, ry = 0, col = 0xffffff) { k.add(G.prism, mat, x, y + h / 3, z, w / .866, l, h / .75, -Math.PI / 2, ry, 0, col); }

function wall(k, x1, z1, x2, z2, y0, h, th, o = {}) {
  const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz), ux = dx / len, uz = dz / len, ry = Math.atan2(ux, uz);
  let nx = uz, nz = -ux;
  if (o.c) { const mx = (x1 + x2) / 2 - o.c[0], mz = (z1 + z2) / 2 - o.c[1]; if (nx * mx + nz * mz < 0) { nx = -nx; nz = -nz; } }
  const at = (s, n) => [x1 + ux * s + nx * n, z1 + uz * s + nz * n];
  const c = at(len / 2, 0);
  k.box(MT.mortar, c[0], y0 + h / 2, c[1], th - .12, h, len, ry);
  const courses = Math.max(1, Math.round(h / BH)), bh = h / courses;
  const gaps = o.gaps || [];
  for (let ci = 0; ci < courses; ci++) {
    let s = -(ci % 2) * .55; const yy = y0 + bh * (ci + .5);
    while (s < len) {
      const bl = srr(.75, 1.45); const a = Math.max(s, 0), e = Math.min(s + bl, len);
      let skip = false; for (const gp of gaps) if ((a + e) / 2 > gp[0] && (a + e) / 2 < gp[1] && yy < gp[2]) skip = true;
      if (e - a > .18 && !skip) { const p = at((a + e) / 2, srr(-.025, .025)); k.box(MT.stone, p[0], yy, p[1], th, bh - .05, e - a - .06, ry, stoneCol()); }
      s += bl;
    }
  }
  if (o.plinth) { const p = at(len / 2, 0); k.box(MT.stone, p[0], y0 + .35, p[1], th + .4, .7, len + .2, ry, 0xb5ad9c); }
  if (o.band) { const p = at(len / 2, 0); k.box(MT.stone, p[0], y0 + h * o.band, p[1], th + .16, .2, len + .1, ry, 0xe2dccd); }
  if (o.crenel) {
    const p = at(len / 2, 0); k.box(MT.stone, p[0], y0 + h + .06, p[1], th + .14, .12, len + .1, ry, 0x9d968a);
    const out = th / 2 - .2;
    const segs = o.emb ? [[0, o.emb[0]], [o.emb[1], len]] : [[0, len]];
    for (const [a0, a1] of segs) if (a1 - a0 > .2) { const pp = at((a0 + a1) / 2, out); k.box(MT.stone, pp[0], y0 + h + .32, pp[1], .42, .4, a1 - a0, ry, stoneCol()); }
    const inn = at(len / 2, -th / 2 + .12); k.box(MT.stone, inn[0], y0 + h + .2, inn[1], .22, .28, len, ry, 0xb9b1a0);
    for (let s = .5; s < len - .3; s += 1.45) {
      if (o.emb && s + .2 > o.emb[0] - .5 && s + .2 < o.emb[1] + .5) continue;
      const q = at(s + .2, out); k.box(MT.stone, q[0], y0 + h + .52 + .45, q[1], .44, .9, .85, ry, stoneCol());
      k.box(MT.stone, q[0], y0 + h + 1.46, q[1], .5, .08, .92, ry, 0xe4dfd2);
    }
    // corbels under parapet
    if (o.corbel) for (let s = .4; s < len; s += .9) { const q = at(s, th / 2 + .05); k.box(MT.stone, q[0], y0 + h - .25, q[1], .3, .4, .35, ry, 0xc9c1b0); }
  }
  if (o.slits) for (let s = 1.6; s < len - 1; s += o.slits) {
    for (const yy of o.slitY || [h * .55]) { const q = at(s, th / 2 + .02); k.box(MT.dark, q[0], y0 + yy, q[1], .06, .95, .16, ry); }
  }
  if (o.walk) { const q = at(len / 2, -th / 2 - .6); k.box(MT.wood, q[0], y0 + h - .1, q[1], 1.2, .14, len, ry, 0x7a5133); for (let s = 1; s < len; s += 2.5) { const r = at(s, -th / 2 - 1.05); k.box(MT.wood, r[0], y0 + (h - .2) / 2, r[1], .18, h - .2, .18, ry, 0x6d482d); } }
  return { len, ry, at };
}
function roundTower(k, x, z, y0, r, h, o = {}) {
  const n = Math.max(9, Math.round(TAU * r / 1.0)), courses = Math.max(2, Math.round(h / BH)), bh = h / courses;
  k.add(G2.cyl, MT.mortar, x, y0 + h / 2, z, (r - .12) * 2, h, (r - .12) * 2);
  for (let ci = 0; ci < courses; ci++) {
    const off = (ci % 2) * .5, rad = r + (ci < 3 ? (3 - ci) * .1 : 0), yy = y0 + bh * (ci + .5);
    for (let i = 0; i < n; i++) {
      const a = (i + off + srr(-.04, .04)) / n * TAU;
      if (o.door && ci < 5 && Math.abs(((a - o.door + Math.PI * 3) % TAU) - Math.PI) < .22) continue;
      k.box(MT.stone, x + Math.sin(a) * rad, yy, z + Math.cos(a) * rad, TAU * rad / n - .07, bh - .05, .5, a, stoneCol());
    }
  }
  // corbelled top
  const top = y0 + h;
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * TAU; k.box(MT.stone, x + Math.sin(a) * (r + .18), top - .25, z + Math.cos(a) * (r + .18), .3, .45, .5, a, 0xc7bfae); }
  k.add(G2.cyl, MT.stone, x, top + .05, z, (r + .4) * 2, .2, (r + .4) * 2, 0, 0, 0, 0xd8d2c4);
  k.add(G2.cyl, MT.stone, x, top + .17, z, (r + .1) * 2, .06, (r + .1) * 2, 0, 0, 0, 0x8f897d);
  if (o.roof === 'cone') {
    const rh = r * (o.tall || 2.3);
    k.add(G2.cone, MT.slate, x, top + .15 + rh / 2, z, (r + .55) * 2, rh, (r + .55) * 2, 0, srnd(), 0);
    k.add(G2.cyl, MT.wood, x, top + .1, z, (r + .5) * 2, .2, (r + .5) * 2, 0, 0, 0, 0x5b3d24);
    k.add(G.sph, MT.gold, x, top + .2 + rh, z, .35, .35, .35);
    k.add(G.cyl, MT.iron, x, top + rh + 1.2, z, .08, 2.2, .08);
    if (o.flag !== false) makeFlag(k, x, top + rh + 2.2, z, 1.8, 1.1, o.flagMat || MT.flag, 0, true);
  } else {
    const m = Math.max(8, Math.round(n * .9));
    for (let i = 0; i < m; i++) {
      const a = i / m * TAU;
      k.box(MT.stone, x + Math.sin(a) * (r + .22), top + .38, z + Math.cos(a) * (r + .22), TAU * (r + .22) / m - .04, .45, .42, a, stoneCol());
      if (i % 2 === 0) { k.box(MT.stone, x + Math.sin(a) * (r + .22), top + 1.05, z + Math.cos(a) * (r + .22), TAU * (r + .22) / m - .04, .9, .44, a, stoneCol()); k.box(MT.stone, x + Math.sin(a) * (r + .22), top + 1.53, z + Math.cos(a) * (r + .22), TAU * (r + .22) / m + .02, .07, .5, a, 0xe4dfd2); }
    }
    if (o.flag) { k.add(G.cyl, MT.iron, x - r * .5, top + 2.2, z - r * .5, .08, 4, .08); makeFlag(k, x - r * .5, top + 4, z - r * .5, 2, 1.25, o.flagMat || MT.flag, 0, true); }
  }
  // arrow slits & windows
  const sl = o.slits || 5;
  for (let i = 0; i < sl; i++) {
    const a = i / sl * TAU + .3;
    for (let lv = 0; lv < Math.floor(h / 3.5); lv++) {
      const yy = y0 + 2 + lv * 3.4 + (i % 2) * .8;
      if (yy > top - 1) continue;
      k.box(MT.dark, x + Math.sin(a) * (r + .26), yy, z + Math.cos(a) * (r + .26), .16, .95, .06, a);
      k.box(MT.stone, x + Math.sin(a) * (r + .27), yy - .55, z + Math.cos(a) * (r + .27), .4, .1, .1, a, 0xe0dacb);
    }
  }
  if (o.door != null) {
    const a = o.door, dx = Math.sin(a), dz = Math.cos(a);
    k.box(MT.wood, x + dx * (r + .1), y0 + 1.2, z + dz * (r + .1), 1.2, 2.4, .15, a, 0x6b4428);
  }
  return top + .2;
}
function sqTower(k, cx, cz, y0, w, d, h, o = {}) {
  const c = [cx, cz], th = o.th || .9, x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const opt = Object.assign({ c, crenel: true, corbel: o.corbel, band: o.band, plinth: o.plinth }, o.wo || {});
  wall(k, x0, z0 + th / 2, x1, z0 + th / 2, y0, h, th, Object.assign({}, opt, o.s0 || {}));
  wall(k, x1 - th / 2, z0, x1 - th / 2, z1, y0, h, th, Object.assign({}, opt, o.s1 || {}));
  wall(k, x1, z1 - th / 2, x0, z1 - th / 2, y0, h, th, Object.assign({}, opt, o.s2 || {}));
  wall(k, x0 + th / 2, z1, x0 + th / 2, z0, y0, h, th, Object.assign({}, opt, o.s3 || {}));
  k.box(MT.stone, cx, y0 + h - .05, cz, w - th, .25, d - th, 0, 0x8e887c);
  // quoins
  const courses = Math.round(h / BH), bh = h / courses;
  for (const [qx, qz] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) for (let ci = 0; ci < courses; ci += 1) {
    const alt = ci % 2; k.box(MT.stone, qx + (qx < cx ? .05 : -.05), y0 + bh * (ci + .5), qz + (qz < cz ? .05 : -.05), alt ? 1.1 : .95, bh - .04, alt ? .95 : 1.1, 0, 0xece7da);
  }
  if (o.pilaster) for (const [px, pz, ry] of [[cx, z0 - .15, 0], [cx, z1 + .15, 0], [x0 - .15, cz, Math.PI / 2], [x1 + .15, cz, Math.PI / 2]]) k.box(MT.stone, px, y0 + h / 2 - .3, pz, 1.4, h - .6, .3, ry, 0xd5cfbf);
  return y0 + h;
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
function shotPile(k, x, y, z) {
  const r = .32; for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) for (let j = 0; j < 3 - l; j++)
    k.add(G.sph, MT.iron, x + (i - (2 - l) / 2) * r * 2, y + r + l * r * 1.5, z + (j - (2 - l) / 2) * r * 2, r * 2, r * 2, r * 2);
}
function sandbagArc(k, cx, cz, R0, a0, a1, rows, emb = 1) {
  for (let row = 0; row < rows; row++) {
    const rad = R0 - row * .06, n = Math.round((a1 - a0) * rad / .95);
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i + (row % 2) * .5) / n * (a1 - a0); if (a > a1) continue; if (row >= emb && Math.abs(a) < .55) continue;
      k.add(G.bag, MT.bag, cx + Math.sin(a) * rad, Y + .2 + row * .38, cz + Math.cos(a) * rad, 1.0, .44, .6, srr(-.05, .05), a + Math.PI / 2, 0, [0xd8c9a2, 0xc9b98f, 0xe0d2ae, 0xbfae84][Math.floor(srnd() * 4)]);
    }
  }
}
function sandbagLine(k, x1, z1, x2, z2, rows) {
  const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(x2 - x1, z2 - z1), n = Math.round(len / .95);
  for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) {
    const t = (i + .5 + (row % 2) * .5) / n; if (t > 1) continue;
    k.add(G.bag, MT.bag, lerp(x1, x2, t), Y + .2 + row * .38, lerp(z1, z2, t), .6, .44, 1, srr(-.05, .05), ry, 0, [0xd8c9a2, 0xc9b98f, 0xe0d2ae][Math.floor(srnd() * 3)]);
  }
}
function tent(k, x, z, ry, w = 3.2, l = 4) {
  prism(k, MT.cloth, x, Y, z, w, l, 2.1, ry, 0xe3dcc6);
  const fx = Math.sin(ry), fz = Math.cos(ry);
  for (const e of [-1, 1]) {
    k.add(G.cyl, MT.wood, x + fx * e * l / 2, Y + 1.15, z + fz * e * l / 2, .08, 2.3, .08, 0, 0, 0, 0x6d482d);
    for (const sd of [-1, 1]) k.add(G.cyl, matC(0xcbbf9a), x + fx * e * (l / 2 + .8) + fz * sd * 1.2, Y + .9, z + fz * e * (l / 2 + .8) - fx * sd * 1.2, .03, 2.2, .03, .7 * e, ry, .35 * sd);
  }
  k.box(MT.dark, x + fx * l / 2 * 1.005, Y + .6, z + fz * l / 2 * 1.005, .9, 1.1, .02, ry);
}
function logCabin(k, cx, cz, w, d, h, roof) {
  const lr = .34, courses = Math.round(h / (lr * 1.7));
  for (let ci = 0; ci < courses; ci++) {
    const y = Y + lr + ci * lr * 1.7;
    if (ci % 2 === 0) for (const zz of [cz - d / 2, cz + d / 2]) k.add(G.cyl6, MT.wood, cx, y, zz, lr * 2, w + .7, lr * 2, 0, 0, Math.PI / 2, woodCol());
    else for (const xx of [cx - w / 2, cx + w / 2]) k.add(G.cyl6, MT.wood, xx, y, cz, lr * 2, d + .7, lr * 2, Math.PI / 2, 0, 0, woodCol());
  }
  const top = Y + courses * lr * 1.7;
  if (roof === 'gable') {
    prism(k, MT.wood, cx, top, cz, w + 1, d + 1, 1.9, 0, 0x8a6a4a);
    k.box(MT.wood, cx, top + 1.92, cz, .25, .25, d + 1.1, 0, 0x3d2817);
  } else if (roof === 'flat') {
    k.box(MT.wood, cx, top + .1, cz, w + .8, .2, d + .8, 0, 0x6d482d);
    for (let i = 0; i < Math.round(w); i++) k.box(MT.wood, cx - w / 2 + i + .5, top + .25, cz, .9, .1, d + .7, 0, woodCol());
    // railing
    for (const [a, b2, c2, dd] of [[cx - w / 2 - .3, cz - d / 2 - .3, cx + w / 2 + .3, cz - d / 2 - .3], [cx + w / 2 + .3, cz - d / 2 - .3, cx + w / 2 + .3, cz + d / 2 + .3], [cx + w / 2 + .3, cz + d / 2 + .3, cx - w / 2 - .3, cz + d / 2 + .3], [cx - w / 2 - .3, cz + d / 2 + .3, cx - w / 2 - .3, cz - d / 2 - .3]]) {
      const len = Math.hypot(c2 - a, dd - b2), ry = Math.atan2(c2 - a, dd - b2);
      k.box(MT.wood, (a + c2) / 2, top + 1.1, (b2 + dd) / 2, .12, .12, len, ry, 0x6d482d);
      for (let t = 0; t <= 1; t += .25) k.box(MT.wood, lerp(a, c2, t), top + .7, lerp(b2, dd, t), .14, .9, .14, 0, 0x5b3d24);
    }
  }
  // door + window
  k.box(MT.wood, cx + w / 2 + .3, Y + 1.1, cz, .1, 2.1, 1.1, 0, 0x4a2f1a);
  k.box(MT.dark, cx, Y + 1.6, cz + d / 2 + .3, .8, .6, .05);
  return top;
}
function palisade(k, x1, z1, x2, z2, h = 4.3, gap) {
  const len = Math.hypot(x2 - x1, z2 - z1), n = Math.round(len / .6), ry = Math.atan2(x2 - x1, z2 - z1);
  for (let i = 0; i <= n; i++) {
    const t = i / n, s = t * len; if (gap && s > gap[0] && s < gap[1]) continue;
    const x = lerp(x1, x2, t), z = lerp(z1, z2, t), hh = h + srr(-.3, .3);
    k.add(G.cyl6, MT.wood, x, Y + hh / 2, z, .56, hh, .56, srr(-.03, .03), srnd() * 3, srr(-.03, .03), woodCol());
    k.add(G.cone, MT.wood, x, Y + hh + .35, z, .56, .7, .56, 0, 0, 0, 0xa07b52);
  }
  // binding rails (inside)
  const nx = Math.cos(ry), nz = -Math.sin(ry);
  for (const yy of [1, h - .8]) k.box(MT.wood, (x1 + x2) / 2 - nx * .4, Y + yy, (z1 + z2) / 2 - nz * .4, .18, .22, len, ry, 0x5b3d24);
}
function watchtower(k, x, z, h) {
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.add(G.cyl6, MT.wood, x + dx * 1.2, Y + h / 2, z + dz * 1.2, .3, h + .2, .3, dz * .03, 0, -dx * .03, woodCol());
  for (let l = 0; l < 2; l++) {
    const y = Y + 1 + l * (h - 1.5) / 2 + (h - 1.5) / 4, ln = Math.hypot(2.4, (h - 1.5) / 2);
    const ang = Math.atan2(2.4, (h - 1.5) / 2);
    for (const [px, pz, ry] of [[x, z - 1.2, Math.PI / 2], [x, z + 1.2, Math.PI / 2], [x - 1.2, z, 0], [x + 1.2, z, 0]]) {
      k.add(G.box, MT.wood, px, y, pz, .1, ln, .14, ang, ry, 0, 0x6d482d);
      k.add(G.box, MT.wood, px, y, pz, .1, ln, .14, -ang, ry, 0, 0x6d482d);
    }
  }
  k.box(MT.wood, x, Y + h, z, 3.4, .22, 3.4, 0, 0x7a5133);
  for (let i = 0; i < 6; i++) k.box(MT.wood, x - 1.5 + i * .6, Y + h + .14, z, .55, .06, 3.3, 0, woodCol());
  for (const [dx, dz] of [[-1.6, 0], [1.6, 0], [0, -1.6], [0, 1.6]]) {
    k.box(MT.wood, x + dx, Y + h + .95, z + dz, dx ? .1 : 3.3, .1, dz ? .1 : 3.3, 0, 0x6d482d);
    k.box(MT.wood, x + dx, Y + h + .5, z + dz, dx ? .08 : 3.3, .08, dz ? .08 : 3.3, 0, 0x6d482d);
  }
  for (const [dx, dz] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) k.box(MT.wood, x + dx, Y + h + .6, z + dz, .14, 1.2, .14, 0, 0x5b3d24);
  // ladder
  k.box(MT.wood, x + 1.7, Y + h / 2, z - .3, .08, h, .08, 0, 0x6d482d); k.box(MT.wood, x + 1.7, Y + h / 2, z + .3, .08, h, .08, 0, 0x6d482d);
  for (let y = .4; y < h; y += .45) k.box(MT.wood, x + 1.7, Y + y, z, .06, .06, .6, 0, 0x8a5d3b);
  return h + .25;
}
function fieldCamp(k) {
  crate(k, -3.2, Y, -8, 1); crate(k, -4.4, Y, -8.3, .9, .3); crate(k, -3.7, Y + 1, -8.1, .8, .5);
  barrel(k, -2.2, Y, -9.2); barrel(k, -1.4, Y, -9.6, .9);
  shotPile(k, 2.6, Y, -7.2);
  // flagpole with St George's cross
  k.add(G.cyl, MT.wood, 4.5, Y + 4, -9, .14, 8, .14, 0, 0, 0, 0xe8e2d4);
  k.add(G.sph, MT.gold, 4.5, Y + 8.05, -9, .25, .25, .25);
  makeFlag(k, 4.55, Y + 7.8, -9, 2.4, 1.5, MT.cross, -.2, true);
  // campfire
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.add(G.rock, MT.stone, 6.5 + Math.sin(a) * .7, Y + .12, -12 + Math.cos(a) * .7, .4, .3, .4, srnd(), srnd(), 0, 0x8c867a); }
  for (let i = 0; i < 4; i++) k.add(G.cyl6, MT.wood, 6.5, Y + .2, -12, .14, 1.1, .14, Math.PI / 2 - .2, i * .8, 0, 0x4a2f1a);
  TORCHES.push([6.5, Y + .3, -12]);
  // tarp lean-to
  k.add(G.box, MT.cloth, -6.5, Y + 1, -7, 3, .04, 2.6, 0, .4, -.45, 0x7c7357);
  k.add(G.cyl, MT.wood, -5.2, Y + .9, -6, .08, 1.8, .08, 0, 0, 0, 0x6d482d);
  k.add(G.cyl, MT.wood, -5.6, Y + .9, -8.3, .08, 1.8, .08, 0, 0, 0, 0x6d482d);
}
function bastion(k, x, z, r, h, y0 = Y) {
  // half-round gun bastion facing the sea (+z)
  const n = Math.round(Math.PI * r / .95), courses = Math.round(h / BH), bh = h / courses;
  k.add(G2.cyl, MT.mortar, x, y0 + h / 2, z, (r - .1) * 2, h, (r - .1) * 2);
  for (let ci = 0; ci < courses; ci++) for (let i = 0; i <= n * 2; i++) {
    const a = (i + (ci % 2) * .5) / (n * 2) * TAU; const rad = r + (ci < 2 ? .15 : 0);
    k.box(MT.stone, x + Math.sin(a) * rad, y0 + bh * (ci + .5), z + Math.cos(a) * rad, TAU * rad / (n * 2) - .06, bh - .05, .5, a, stoneCol());
  }
  k.add(G2.cyl, MT.stone, x, y0 + h + .05, z, (r + .35) * 2, .2, (r + .35) * 2, 0, 0, 0, 0x9d968a);
  for (let i = 0; i < 14; i++) { const a = -1.4 + i / 13 * 2.8; if (Math.abs(a) < 1.05) continue; k.box(MT.stone, x + Math.sin(a) * (r + .1), y0 + h + .5, z + Math.cos(a) * (r + .1), .9, .8, .5, a, stoneCol()); }
  return y0 + h + .15;
}
function keepDetails(k, cx, cz, w, d, h, tier) {
  // windows with stone surrounds, banner, door with steps
  for (const side of [0, 1, 2, 3]) {
    const ang = side * Math.PI / 2, nx = Math.sin(ang), nz = Math.cos(ang), hw = side % 2 ? d / 2 : w / 2, ext = side % 2 ? w / 2 : d / 2;
    for (let lv = 0; lv < Math.floor((h - 3) / 3.6); lv++) for (const off of [-hw * .5, hw * .5]) {
      const px = cx + nx * (ext + .47) + Math.cos(ang) * off, pz = cz + nz * (ext + .47) - Math.sin(ang) * off, yy = Y + 3.4 + lv * 3.6;
      k.box(MT.dark, px, yy, pz, .55, 1.1, .05, ang);
      k.box(MT.stone, px + nx * .03, yy + .66, pz + nz * .03, .8, .22, .1, ang, 0xe8e3d6);
      k.box(MT.stone, px + nx * .03, yy - .62, pz + nz * .03, .75, .12, .16, ang, 0xe8e3d6);
      k.box(MT.stone, px + nx * .03, yy, pz + nz * .03, .08, 1.1, .1, ang, 0xe8e3d6);
    }
  }
  // door facing +x with stairs
  const dx = cx + w / 2 + .46;
  k.box(MT.wood, dx, Y + 2.4, cz, .1, 2.2, 1.4, 0, 0x5b3d24);
  for (let i = 0; i < 5; i++) k.box(MT.stone, dx + .6 + i * .45, Y + 1.25 - i * .27, cz, .5, .27 * (5 - i) * .9, 1.8, 0, 0xc9c1b0);
  for (let i = 0; i < 5; i++) k.box(MT.iron, dx + .02, Y + 2.4, cz - .55 + i * .27, .03, 2.1, .05);
  makeBanner(k, cx + w / 2 + .55, Y + h - 1.4, cz - w * .28, 1.4, 4, Math.PI / 2);
  makeBanner(k, cx + w / 2 + .55, Y + h - 1.4, cz + w * .28, 1.4, 4, Math.PI / 2);
  torch(k, dx + .1, Y + 3, cz - 1.1, Math.PI / 2); torch(k, dx + .1, Y + 3, cz + 1.1, Math.PI / 2);
}
function gatehouse(k, gx, gz, y0, r, h, gap, tier) {
  // twin drum towers on the +x face with an arch, doors and portcullis
  roundTower(k, gx, gz - gap / 2 - r * .6, y0, r, h, { flag: false, slits: 4 });
  roundTower(k, gx, gz + gap / 2 + r * .6, y0, r, h, { flag: false, slits: 4 });
  const ah = h * .55;
  wall(k, gx - .2, gz - gap / 2 - .2, gx - .2, gz + gap / 2 + .2, y0 + ah, h - ah, 1.6, { crenel: true, c: [gx - 10, gz] });
  // voussoirs
  const ar = gap / 2, cy = y0 + ah - ar - .1;
  for (let i = 0; i <= 9; i++) { const a = -Math.PI / 2 + i / 9 * Math.PI; k.box(MT.stone, gx + .7, cy + Math.cos(a) * (ar + .25), gz + Math.sin(a) * (ar + .25), .3, .55, .45, 0, 0xe6e0d2); }
  for (const s of [-1, 1]) k.box(MT.stone, gx + .5, y0 + (cy - y0) / 2, gz + s * (ar + .25), 1.3, cy - y0, .5, 0, 0xd5cfbf);
  // dark passage, doors, portcullis
  k.box(MT.dark, gx - .3, y0 + (cy - y0 + ar) / 2, gz, 1.2, cy - y0 + ar, gap - .1);
  k.box(MT.wood, gx - .1, y0 + (cy - y0) / 2 + .1, gz - gap * .25, .15, cy - y0 + .2, gap * .48, 0, 0x5b3d24);
  k.box(MT.wood, gx - .1, y0 + (cy - y0) / 2 + .1, gz + gap * .25, .15, cy - y0 + .2, gap * .48, 0, 0x6d482d);
  const pc = tier >= 4;
  if (pc) {
    for (let i = 0; i < 7; i++) k.box(MT.iron, gx + .62, y0 + (cy - y0) * .65 + ar * .3, gz - gap / 2 + .25 + i * (gap - .5) / 6, .08, (cy - y0) * .7 + ar * .6, .08);
    for (let j = 0; j < 5; j++) k.box(MT.iron, gx + .62, y0 + 1 + j * ((cy - y0) * .7 + ar * .3) / 4, gz, .08, .08, gap - .3);
    for (let i = 0; i < 7; i++) k.add(G.cone4, MT.iron, gx + .62, y0 + (cy - y0) * .3 + ar * .06, gz - gap / 2 + .25 + i * (gap - .5) / 6, .12, .25, .12, Math.PI, 0, 0);
  }
  torch(k, gx + .9, y0 + 2.6, gz - gap / 2 - .7, Math.PI / 2); torch(k, gx + .9, y0 + 2.6, gz + gap / 2 + .7, Math.PI / 2);
  makeBanner(k, gx + .95, y0 + h - .6, gz, 1.2, 2.6, Math.PI / 2);
}
function hall(k, cx, cz, w, d, h, ry, roofMat = MT.tile) {
  // stone hall with tiled roof (axis along z)
  sqTower(k, cx, cz, Y, w, d, h, { th: .7, wo: { crenel: false } });
  prism(k, roofMat, cx, Y + h, cz, w + .9, d + .6, w * .6);
  k.box(MT.stone, cx, Y + h + w * .6, cz, .3, .2, d + .7, 0, 0x8c4a32);
  for (let i = 0; i < 3; i++) { k.box(MT.dark, cx + w / 2 + .36, Y + 2, cz - d / 3 + i * d / 3, .05, 1.6, .5); k.add(G.cyl, MT.stone, cx + w / 2 + .38, Y + 2.8, cz - d / 3 + i * d / 3, .5, .05, .5, Math.PI / 2, 0, 0, 0xe6e0d2); }
  k.box(MT.stone, cx + w * .2, Y + h + w * .5, cz - d / 2 + .6, .7, 2, .7, 0, 0xbab2a1); // chimney
}
function well(k, x, z) {
  const n = 12; for (let i = 0; i < n; i++) { const a = i / n * TAU; k.box(MT.stone, x + Math.sin(a) * .8, Y + .4, z + Math.cos(a) * .8, .45, .8, .3, a, stoneCol()); }
  k.add(G.cyl, MT.water, x, Y + .55, z, 1.3, .05, 1.3);
  for (const s of [-1, 1]) k.box(MT.wood, x + s * .9, Y + 1.2, z, .14, 2.2, .14, 0, 0x5b3d24);
  k.add(G.cyl, MT.wood, x, Y + 1.9, z, .18, 2, .18, 0, 0, Math.PI / 2, 0x6d482d);
  prism(k, MT.tile, x, Y + 2.7, z, 2.2, 1.6, .9, Math.PI / 2);
}
function stairsTo(k, x, z, h, ry) { const n = Math.round(h / .3); for (let i = 0; i < n; i++) k.box(MT.stone, x + Math.sin(ry) * i * .35, Y + (i + .5) * .3 - .15 + .15, z + Math.cos(ry) * i * .35, 1.2, .3 * (i + 1), .35, ry, 0xc7bfae); }

// ---------- tier definitions ----------
const TIERS = [
  { name: 'Bare clifftop', hp: 100, gun: [0, 0, -4.6], slots: [] },
  { name: 'Sandbag outpost', hp: 150, gun: [0, 0, -4.6], slots: [[7.5, 6.4, -10.5]] },
  { name: 'Timber fort', hp: 230, gun: [0, 1.4, -4.4], slots: [[-12.5, 6.9, -3.6], [12.5, 6.9, -3.6]] },
  { name: 'Stone keep', hp: 340, gun: [0, 4.35, -3.4], slots: [[-13.4, 8.15, -4.6], [13.4, 8.15, -4.6], [2, 12.45, -17.6]] },
  { name: 'Curtain walls', hp: 480, gun: [0, 6.35, -3.3], slots: [[-15, 10.5, -4.4], [15, 10.5, -4.4], [-2.8, 15.45, -17], [2.8, 15.45, -17]] },
  { name: 'Castle Refort', hp: 680, gun: [0, 4.95, -4.1], slots: [[-13, 14.55, -10.5], [13, 14.55, -10.5], [-13, 14.55, -31], [13, 14.55, -31], [-19, 8.05, -5.6], [19, 8.05, -5.6]] },
];
const BUILD = [
  k => { fieldCamp(k); },
  k => {
    fieldCamp(k);
    sandbagArc(k, 0, -4.6, 3.1, -1.75, 1.75, 3);
    tent(k, -7.5, -12.5, .2); tent(k, -3.5, -14, -.1, 2.8, 3.4);
    watchtower(k, 7.5, -10.5, 6.1);
    for (let i = 0; i < 9; i++) k.add(G2.torus, MT.iron, -10 + i * 2.5, Y + .45, -1.8, 1, 1, 1, 0, Math.PI / 2 + srr(-.2, .2), 0);
    for (let i = 0; i < 6; i++) k.add(G.cyl, MT.wood, -10 + i * 4.5, Y + .5, -1.9, .1, 1, .1, 0, 0, 0, 0x5b3d24);
    crate(k, 9.6, Y, -8, 1.1); barrel(k, 9, Y, -12.8);
  },
  k => {
    palisade(k, -13, -3, 13, -3, 4.3, [9.5, 16.5]); palisade(k, 13, -3, 13, -28, 4.3, [10.5, 14.5]); palisade(k, 13, -28, -13, -28); palisade(k, -13, -28, -13, -3);
    logCabin(k, -12.5, -3.6, 3.6, 3.6, 6.4, 'flat'); logCabin(k, 12.5, -3.6, 3.6, 3.6, 6.4, 'flat');
    logCabin(k, -6, -21, 6, 4, 3, 'gable'); logCabin(k, 3, -23.5, 5, 3.6, 2.8, 'gable');
    // gate
    for (const s of [-1, 1]) { k.add(G.cyl6, MT.wood, 13, Y + 3.2, -15.5 + s * 2.2, .7, 6.4, .7, 0, 0, 0, 0x6d482d); }
    k.box(MT.wood, 13.2, Y + 5.6, -15.5, .5, .5, 5.2, 0, 0x5b3d24);
    for (const s of [-1, 1]) { k.box(MT.wood, 13.2, Y + 2.1, -15.5 + s * 1, .2, 4.2, 1.95, 0, 0x7a5133); k.box(MT.iron, 13.32, Y + 1.2, -15.5 + s * 1, .05, .14, 1.9); k.box(MT.iron, 13.32, Y + 3.2, -15.5 + s * 1, .05, .14, 1.9); }
    torch(k, 13.6, Y + 3, -18.3, 0); torch(k, 13.6, Y + 3, -12.7, 0);
    // gun platform
    k.box(MT.wood, 0, Y + .65, -4.4, 5.2, 1.3, 4.2, 0, 0x7a5133);
    for (let i = 0; i < 7; i++) k.box(MT.wood, -2.4 + i * .8, Y + 1.33, -4.4, .75, .06, 4.1, 0, woodCol());
    sandbagArc(k, 0, -4.4, 2.6, -1.4, 1.4, 1, 0);
    for (let i = 0; i < 4; i++) k.box(MT.wood, 3.1 + i * .38, Y + 1.15 - i * .32, -5.5, .38, .25, 1.3, 0, 0x8a5d3b);
    // walkway posts along sea wall
    for (let x = -10; x <= 10; x += 2.5) { if (Math.abs(x) < 4) continue; k.box(MT.wood, x, Y + 1.4, -3.9, .18, 2.8, .18, 0, 0x5b3d24); }
    for (const sx of [-1, 1]) k.box(MT.wood, sx * 7.3, Y + 2.8, -4.2, 7.4, .14, 1.2, 0, 0x7a5133);
    for (const sx of [-1, 1]) k.box(MT.wood, sx * 3.6, Y + 1.3, -3.1, .5, 2.6, .5, 0, 0x5b3d24);
    tent(k, 5, -12, 0, 3, 3.6); fieldCampLite(k);
  },
  k => {
    const c = [0, -17];
    wall(k, -13.5, -4, 13.5, -4, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true, gaps: [[12.6, 14.4, 99]], emb: [9.5, 17.5] });
    wall(k, 14, -4.5, 14, -29.5, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true, gaps: [[9.6, 12.4, 3.2]] });
    wall(k, 13.5, -30, -13.5, -30, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true });
    wall(k, -14, -29.5, -14, -4.5, Y, 4, 1.1, { c, crenel: true, slits: 3, plinth: true });
    sqTower(k, -13.4, -4.6, Y, 4.4, 4.4, 7, { corbel: true, plinth: true });
    sqTower(k, 13.4, -4.6, Y, 4.4, 4.4, 7, { corbel: true, plinth: true });
    sqTower(k, -13.6, -29.4, Y, 3.4, 3.4, 5.6, {}); sqTower(k, 13.6, -29.4, Y, 3.4, 3.4, 5.6, {});
    sqTower(k, 0, -19, Y, 10, 10, 12, { th: 1.1, corbel: true, band: .45, plinth: true, pilaster: true });
    keepDetails(k, 0, -19, 10, 10, 12, 3);
    makeFlagPole(k, -3.5, Y + 12.2, -22.5, 4);
    bastion(k, 0, -4, 3, 4.2);
    // simple gate: arch in east wall
    k.box(MT.dark, 14, Y + 1.5, -15, 1.2, 3, 2.6); k.box(MT.wood, 14.5, Y + 1.5, -15, .15, 3, 2.5, 0, 0x5b3d24);
    for (let i = 0; i <= 7; i++) { const a = -Math.PI / 2 + i / 7 * Math.PI; k.box(MT.stone, 14.6, Y + 3 + Math.cos(a) * .2, -15 + Math.sin(a) * 1.5, .3, .45, .5, 0, 0xe6e0d2); }
    torch(k, 14.8, Y + 2.4, -17, 0); torch(k, 14.8, Y + 2.4, -13, 0);
    for (let i = 0; i < 4; i++) k.box(MT.wood, -10 + i * 2.6, Y + 1.4, -27.6, 2.4, .12, 2.6, 0, 0x6d482d);
    k.box(MT.wood, -6, Y + 1.8, -27.2, 10.6, .15, 3.4, -.0, 0x5b3d24);
    well(k, 7, -24); fieldCampLite(k);
    barrel(k, 9, Y, -9); barrel(k, 9.9, Y, -9.4); crate(k, 8, Y, -8, 1);
    stairsTo(k, 0, -9, 4.2, Math.PI);
  },
  k => {
    const c = [0, -17.5];
    wall(k, -15, -4.4, 15, -4.4, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5, emb: [11, 19] });
    wall(k, 15, -4.4, 15, -31, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5, gaps: [[10, 16.5, 99]] });
    wall(k, 15, -31, -15, -31, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5 });
    wall(k, -15, -31, -15, -4.4, Y, 6, 1.4, { c, crenel: true, corbel: true, slits: 3.2, plinth: true, band: .5 });
    roundTower(k, -15, -4.4, Y, 3, 10, { slits: 6 }); roundTower(k, 15, -4.4, Y, 3, 10, { slits: 6 });
    roundTower(k, -15, -31, Y, 3, 10, { roof: 'cone', slits: 6 }); roundTower(k, 15, -31, Y, 3, 10, { roof: 'cone', slits: 6 });
    gatehouse(k, 15.3, -17.7, Y, 2.2, 9, 3.2, 4);
    sqTower(k, 0, -19, Y, 11, 11, 15, { th: 1.2, corbel: true, band: .4, plinth: true, pilaster: true });
    keepDetails(k, 0, -19, 11, 11, 15, 4);
    makeFlagPole(k, -4, Y + 15.2, -23, 5);
    bastion(k, 0, -3.9, 3.3, 6.2);
    hall(k, -8.5, -26, 5, 7, 4.2);
    well(k, 8, -26); fieldCampLite(k);
    shotPile(k, 6, Y, -8); shotPile(k, -6, Y, -8);
    for (const x of [-9, 9]) stairsTo(k, x, -10, 6, Math.PI);
  },
  k => {
    const c = [0, -21];
    // outer ward
    wall(k, -19, -5.6, 19, -5.6, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true, gaps: [[16, 22, 99]], emb: [14.5, 23.5] });
    wall(k, 19, -5.6, 19, -37, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true, gaps: [[12.4, 18.4, 99]] });
    wall(k, 19, -37, -19, -37, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true });
    wall(k, -19, -37, -19, -5.6, Y, 4.6, 1.2, { c, crenel: true, slits: 3, plinth: true });
    roundTower(k, -19, -5.6, Y, 2.4, 7.6, { slits: 4 }); roundTower(k, 19, -5.6, Y, 2.4, 7.6, { slits: 4 });
    roundTower(k, -19, -37, Y, 2.4, 7.4, { roof: 'cone', slits: 4 }); roundTower(k, 19, -37, Y, 2.4, 7.4, { roof: 'cone', slits: 4 });
    gatehouse(k, 19.3, -21.4, Y, 2.3, 8, 3.4, 5);
    // inner ward
    const c2 = [0, -20.5];
    wall(k, -13, -10.5, 13, -10.5, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55 });
    wall(k, 13, -10.5, 13, -31, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55, gaps: [[8.4, 12.2, 99]] });
    wall(k, 13, -31, -13, -31, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55 });
    wall(k, -13, -31, -13, -10.5, Y, 9, 1.6, { c: c2, crenel: true, corbel: true, slits: 3, slitY: [3, 6.5], plinth: true, band: .55 });
    for (const [x, z] of [[-13, -10.5], [13, -10.5], [-13, -31], [13, -31]]) roundTower(k, x, z, Y, 3.4, 14, { slits: 7 });
    gatehouse(k, 13.4, -20.6, Y, 2, 11, 3, 5);
    // great keep
    sqTower(k, 0, -21, Y, 12, 12, 19, { th: 1.3, corbel: true, band: .35, plinth: true, pilaster: true });
    keepDetails(k, 0, -21, 12, 12, 19, 5);
    for (const [x, z] of [[-6, -15], [6, -15], [-6, -27], [6, -27]]) {
      roundTower(k, x, z, Y + 15.5, 1.3, 4.6, { roof: 'cone', tall: 2.8, slits: 3, flagMat: MT.flag });
      for (let i = 0; i < 3; i++) k.add(G.cone, MT.stone, x, Y + 15.2 - i * .4, z, 2.7 - i * .5, .4, 2.7 - i * .5, Math.PI, 0, 0, 0xc9c1b0);
    }
    makeFlagPole(k, 0, Y + 19.3, -21, 6, true);
    bastion(k, 0, -4.1, 3.6, 4.8);
    // inner buildings
    hall(k, -8.4, -14.5, 4.2, 5, 3.6); hall(k, 8.2, -27.5, 4, 5, 3.4);
    // chapel with spire
    hall(k, -7.8, -26.8, 3.6, 5.2, 4, MT.slate);
    k.add(G.cone4, MT.slate, -7.8, Y + 8.6, -29, 1.2, 3.4, 1.2, 0, Math.PI / 4, 0);
    k.add(G.box, MT.stone, -7.8, Y + 5.6, -29, 1.3, 3, 1.3, 0, 0, 0, 0xd8d2c4);
    k.add(G.sph, MT.gold, -7.8, Y + 10.4, -29, .25, .25, .25);
    well(k, 8, -14.5);
    // outer ward life
    tent(k, 16, -29, Math.PI / 2, 2.6, 3); shotPile(k, 6, Y, -8); shotPile(k, -6, Y, -8); shotPile(k, 16, Y, -10);
    crate(k, -16, Y, -9, 1.1); crate(k, -15.8, Y + 1.1, -9.1, .9, .4); barrel(k, -16.5, Y, -11); barrel(k, -15.7, Y, -11.6);
    for (const x of [-9, 9]) stairsTo(k, x, -6.4, 4.6, Math.PI);
    // banners on inner east wall
    for (const z of [-14, -27]) makeBanner(k, 13.95, Y + 8.4, z, 1.6, 4.6, Math.PI / 2);
    for (const z of [-11, -32]) torch(k, 19.8, Y + 3.2, z, 0);
    // stone causeway to the gate
    for (let i = 0; i < 10; i++) k.box(MT.stone, 21 + i * 1.2, Y + .06, -21.4, 1.15, .12, 3.6, 0, stoneCol());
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

// measured free radius around the main gun (first) and each turret slot, per fortress level, between floor height and
// 3.2 above it. Models wider than this are scaled down to fit, so nothing pokes through walls, merlons or towers.
const SLOT_CLR = [[2.46], [2.24, 1.55], [1.71, 2.03, 2.03], [2.63, 1.75, 1.75, 2.55], [2.93, 2.97, 2.97, 2.25, 2.25], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 2.71], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 2.71, 2.84, 2.84], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 2.71, 2.84, 2.84, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 2.71, 2.84, 2.84, 9, 1.93], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 2.71, 2.84, 2.84, 9, 1.93, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 2.71, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.37, 2.37, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9], [3.45, 3.37, 3.37, 3.37, 3.37, 2.15, 2.15, 1.67, 2.07, 1.35, 1.35, 1.39, 2.84, 2.84, 9, 1.93, 9, 1.15, 1.15, 9, 9]];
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
    BASE.cur.traverse(o => { if (o.isInstancedMesh) o.dispose(); if (o.isMesh && (FLAGS.includes(o) || BANNERS.includes(o))) o.geometry.dispose(); });
  }
  FLAGS.length = 0; BANNERS.length = 0; TORCHES.length = 0; BASE.dyn = [];
  seed = 1000 + tier * 77;
  const k = new Kit(); BUILD[tier](k);
  BASE.cur = k.build(); BASE.root.add(BASE.cur); BASE.tier = tier;
  // main gun
  if (BASE.gun) BASE.root.remove(BASE.gun.g);
  const gp = TIERS[tier].gun;
  BASE.gun = makeMainWeapon((RUN && RUN.weapon) || 'field', RUN ? RUN.gunLv.dmg : 0, RUN && RUN.mod.twin);
  BASE.gun.pz = BASE.gun.pitch.position.z;
  { const cl = SLOT_CLR[tier]; if (cl) fitModel(BASE.gun, cl[0], 'gun:' + ((RUN && RUN.weapon) || 'field') + (RUN && RUN.mod.twin ? 't' : '') + (RUN ? RUN.gunLv.dmg : 0)); }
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
    { const cl = SLOT_CLR[BASE.tier]; if (cl) fitModel(t.m, cl[i + 1], 'tur:' + t.type + t.lvl); }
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
  for (const f of BASE.dyn) f(t, dt);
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
