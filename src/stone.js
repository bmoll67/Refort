// ================= fort surfaces: masonry, brick, slate, timber and metal, with one weathering shader for all of them =================
/* Every surface here is worked out as a height field first. The colours, the normal map and the depth of the joints all come from that one
   field, so light, dirt and shadow agree with each other. FS holds the materials. Each knows the true size of its texture tile (userData.ts,
   in world units), and the mesh builders in tiers.js use that size, so a course of stone is the same height on every wall.
   fortify() then adds what a flat texture cannot: slow changes of tone across a wall, rain streaks, damp and moss near the ground, soft shadow
   where walls meet the ground or each other, snow on the ledges in winter and a wet sheen in the rain. */
const FS = {}, FSU = { uFH: { value: null }, uFBox: { value: new THREE.Vector4(-78, -80, 126, 104) }, uFNz: { value: null }, uFAO: { value: 1 }, uSnow: { value: 0 }, uWet: { value: 0 } };
const FSN = MOBILE ? 512 : 1024; // the main masonry; everything else is half this
{
  let s3 = 1234567; const q = () => ((s3 = (s3 * 16807) % 2147483647) / 2147483647), qr = (a, b) => a + q() * (b - a), ss = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  const hex = c => [c >> 16 & 255, c >> 8 & 255, c & 255];
  /* smooth noise that tiles: a 256 x 256 field, read back with sm() at any whole-number repeat */
  const field = (cells, oct) => { const N = 256, F = new Float32Array(N * N); let amp = 1, tot = 0;
    for (let o = 0; o < oct; o++) { const c = cells << o, L = new Float32Array(c * c); for (let i = 0; i < L.length; i++) L[i] = q();
      for (let y = 0; y < N; y++) { const v = y / N * c, j = v | 0, b = v - j, B = b * b * (3 - 2 * b), r0 = j * c, r1 = ((j + 1) % c) * c; for (let x = 0; x < N; x++) { const u = x / N * c, i = u | 0, a = u - i, A = a * a * (3 - 2 * a), i1 = (i + 1) % c; F[y * N + x] += amp * ((L[r0 + i] * (1 - A) + L[r0 + i1] * A) * (1 - B) + (L[r1 + i] * (1 - A) + L[r1 + i1] * A) * B); } }
      tot += amp; amp *= .5; }
    let lo = 9, hi = -9; for (const v of F) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < F.length; i++) F[i] = (F[i] - lo) / (hi - lo); return F; };
  const sm = (F, u, v) => { u = (u - Math.floor(u)) * 256; v = (v - Math.floor(v)) * 256; const i = u | 0, j = v | 0, a = u - i, b = v - j, i1 = (i + 1) & 255, r0 = (j & 255) << 8, r1 = ((j + 1) & 255) << 8; return (F[r0 + (i & 255)] * (1 - a) + F[r0 + i1] * a) * (1 - b) + (F[r1 + (i & 255)] * (1 - a) + F[r1 + i1] * a) * b; };
  const F4 = field(4, 5), F8 = field(8, 5), F16 = field(16, 4), F32 = field(32, 3);
  { const d = new Uint8Array(256 * 256 * 4); for (let i = 0; i < 65536; i++) { d[i * 4] = F4[i] * 255; d[i * 4 + 1] = F8[i] * 255; d[i * 4 + 2] = F16[i] * 255; d[i * 4 + 3] = F32[i] * 255; }
    const t = new THREE.DataTexture(d, 256, 256); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; FSU.uFNz.value = t; }
  const dataTex = (d, N, srgb) => { const t = new THREE.DataTexture(d, N, N); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = MOBILE ? 4 : 8; if (srgb) t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; return t; };
  /* px(u, v, x, y, out) writes out = [height 0..1, r, g, b]. deep: how far the height stands out, in pixels */
  const surf = (N, px, deep) => {
    const H = new Float32Array(N * N), C = new Uint8Array(N * N * 4), D = new Uint8Array(N * N * 4), o = [0, 0, 0, 0];
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { px(x / N, y / N, x, y, o); H[i] = o[0]; const k = i * 4, g = (q() - .5) * 9; C[k] = clamp(o[1] + g, 0, 255); C[k + 1] = clamp(o[2] + g, 0, 255); C[k + 2] = clamp(o[3] + g, 0, 255); C[k + 3] = 255; }
    const m = N - 1; for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { const dx = (H[y * N + ((x - 1) & m)] - H[y * N + ((x + 1) & m)]) * deep, dy = (H[((y - 1) & m) * N + x] - H[((y + 1) & m) * N + x]) * deep, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), k = i * 4; D[k] = (dx * l * .5 + .5) * 255; D[k + 1] = (dy * l * .5 + .5) * 255; D[k + 2] = (l * .5 + .5) * 255; D[k + 3] = clamp(H[i], 0, 1) * 255; }
    return { map: dataTex(C, N, true), normalMap: dataTex(D, N) };
  };
  /* coursed stone or brick. rows: how many courses in the tile; wide: stone width in courses, from and to; joint and round in pixels at 1024 */
  const courses = (N, o) => {
    const k = N / 1024, rows = [], rowAt = new Uint16Array(N); let t = 0; for (let r = 0; r < o.rows; r++) { const h = qr(1 - (o.vary || 0), 1 + (o.vary || 0)); rows.push(h); t += h; } let y0 = 0;
    const R2 = rows.map((h, r) => { const y1 = r === o.rows - 1 ? N : Math.round(y0 + h / t * N), st = [], at = new Uint16Array(N); let x = 0; const rh = N / o.rows;
      if (o.bond) { const n = o.bond, off = (r % 2) * .5 / n * N; for (let i = 0; i < n; i++) st.push(off + i / n * N); }
      else { const list = []; while (x < N) { const w = qr(o.wide[0], o.wide[1]) * rh; list.push(w); x += w; } const f = N / x; let a = 0; const off = q() * N; for (const w of list) { st.push(off + a); a += w * f; } }
      const S = st.map((a, i) => { const b = i + 1 < st.length ? st[i + 1] : st[0] + N, c = hex(o.cols[(q() * o.cols.length) | 0]), v = qr(-1, 1) * (o.tone || 12); return { a, b, c: [c[0] + v, c[1] + v, c[2] + v * .9], h: q(), tx: qr(-1, 1), ty: qr(-1, 1), p: q() }; });
      for (let px = 0; px < N; px++) { let i = S.findIndex(s => (px >= s.a && px < s.b) || (px + N >= s.a && px + N < s.b)); at[px] = i < 0 ? 0 : i; }
      const o2 = { y0, y1, S, at }; for (let y = Math.round(y0); y < y1; y++) rowAt[y] = r; y0 = y1; return o2; });
    const mo = hex(o.mortar), J = o.joint * k, B = o.bevel * k, RD = o.round * k, wob = (o.wob || 0) * k, m = N - 1;
    return surf(N, (u, v, x, y, out) => {
      const n1 = sm(F16, u, v), n2 = sm(F16, u + .37, v + .61), f = sm(F32, u * 2, v * 2), g = sm(F8, u + .2, v), wx = (x + (n1 - .5) * wob + N) % N, wy = (y + (n2 - .5) * wob + N) % N, r = R2[rowAt[wy | 0]], s = r.S[r.at[wx | 0]];
      let xx = wx; if (xx < s.a) xx += N; const dx = Math.min(xx - s.a, s.b - xx), dy = Math.min(wy - r.y0, r.y1 - wy), d = dx < RD && dy < RD ? RD - Math.hypot(RD - dx, RD - dy) : Math.min(dx, dy);
      const p = ss(J * .5, J * .5 + B, d + (f - .5) * J * .8), lx = (xx - s.a) / (s.b - s.a) - .5, ly = (wy - r.y0) / (r.y1 - r.y0) - .5;
      const face = (g - .5) * o.rough + (f - .5) * o.rough * .7 + (lx * s.tx + ly * s.ty) * (o.tilt || 0);
      out[0] = p * (.62 + s.h * (o.proud || .12) + face) + (1 - p) * (.22 + (f - .5) * .12);
      const sh = .86 + f * .16 + (g - .5) * .22 + face * .5 - (1 - ss(J * .5, J * .5 + B * 2.2, d)) * .16, mt = .82 + f * .3 + (n1 - .5) * .2;
      const st = o.iron && s.p < o.iron ? ss(.45, .8, n2) * .5 : 0; // iron stains bleeding out of some stones
      for (let c = 0; c < 3; c++) { let a = s.c[c] * sh; if (st) a = a * (1 - st) + [150, 112, 66][c] * sh * st; out[c + 1] = a * p + mo[c] * mt * (1 - p); }
    }, o.deep * k);
  };
  const N2 = FSN >> 1, FSM = (name, S, ts, o = {}) => { const m = new THREE.MeshStandardMaterial(Object.assign({ map: S.map, normalMap: S.normalMap, roughness: .92 }, o)); m.userData.ts = ts; FS[name] = m; return m; };
  // Kentish ragstone, laid in rough courses in lime mortar: the body of every castle wall
  FSM('rag', courses(FSN, { rows: 13, vary: .28, wide: [.9, 2.3], joint: 9, bevel: 15, round: 20, wob: 26, rough: .34, tilt: .16, proud: .2, iron: .16, tone: 15, deep: 15, mortar: 0xa99f88, cols: [0x918b7c, 0x9d9684, 0x868074, 0xa59c87, 0x7b776c, 0x969079, 0xaca38f, 0x8d8a80] }), 4);
  // dressed Caen stone: quoins, parapets, string courses, plinths
  FSM('ash', courses(FSN, { rows: 9, vary: .06, wide: [1.3, 2.6], joint: 4, bevel: 7, round: 5, wob: 5, rough: .13, tilt: .05, proud: .08, iron: .05, tone: 9, deep: 10, mortar: 0x8f8571, cols: [0xc9bda2, 0xc1b598, 0xd1c6ad, 0xbcb196, 0xc6bca6] }), 3.6);
  FSM('brick', courses(FSN, { rows: 20, vary: .02, bond: 7, wide: [2, 2], joint: 8, bevel: 5, round: 4, wob: 5, rough: .2, tilt: .1, proud: .18, tone: 16, deep: 9, mortar: 0xa89c88, cols: [0x94503c, 0x8a4634, 0x9e5a42, 0x7c3e30, 0x96543a, 0x6e3a30] }), 2.4);
  FSM('granite', courses(N2, { rows: 6, vary: .04, wide: [1.5, 2.4], joint: 7, bevel: 22, round: 10, wob: 5, rough: .3, tilt: .06, proud: .1, tone: 9, deep: 16, mortar: 0x5a5650, cols: [0x918c86, 0x9a948c, 0x88837e, 0xa09a92] }), 4, { roughness: .78 });
  FSM('flag', courses(N2, { rows: 6, vary: .15, wide: [1, 1.9], joint: 9, bevel: 6, round: 8, wob: 8, rough: .12, tilt: .08, proud: .12, tone: 11, deep: 8, mortar: 0x6f6858, cols: [0xa39a86, 0x9a917e, 0xaea591, 0x918978] }), 3.6);
  FSM('cobble', courses(N2, { rows: 14, vary: .1, wide: [.8, 1.3], joint: 10, bevel: 20, round: 26, wob: 14, rough: .16, tilt: .06, proud: .2, tone: 14, deep: 14, mortar: 0x4c4740, cols: [0x847d70, 0x78726a, 0x8f887a, 0x6d6860] }), 2.4);
  // board-marked concrete: the grain of the shuttering, tie holes, a few pours that took differently
  const concrete = (cols, blot) => surf(N2, (u, v, x, y, out) => { const b = v * 10, bi = b | 0, bd = Math.min(b - bi, 1 - b + bi), l = ss(.0, .05, bd), g = sm(F32, u * 1, v * 6), n = sm(F4, u, v), f = sm(F16, u + bi * .37, v * 3);
    const tx = (u * 4) % 1 - .5, ty = (v * 2.5) % 1 - .5, tie = 1 - ss(.02, .035, Math.hypot(tx / 4, ty / 2.5)), pit = ss(.8, .9, sm(F32, u * 3, v * 3)); out[0] = .6 + (g - .5) * .14 + ((bi * 37 % 11) / 11 - .5) * .12 - (1 - l) * .3 - tie * .4 - pit * .16;
    const s = (.84 + n * .2 + (f - .5) * .1 + ((bi * 53 % 7) / 7 - .5) * .06) * (1 - (1 - l) * .22 - tie * .5 - pit * .2), c = blot ? blot(u, v) : cols; for (let k = 0; k < 3; k++) out[k + 1] = c[k] * s; }, 6);
  FSM('concrete', concrete(hex(0xa3a096)), 4, { roughness: .95 });
  { const A = hex(0x8b8971), B = hex(0x59613f), C = hex(0x6b583e), D = hex(0x3e4431); FSM('camo', concrete(null, (u, v) => { const a = sm(F4, u, v), b = sm(F4, u + .5, v + .31), c = sm(F4, v + .13, u + .77); return a > .6 ? B : b > .62 ? C : c > .7 ? D : A; }), 8, { roughness: .95 }); }
  FSM('render', surf(N2, (u, v, x, y, out) => { const n = sm(F4, u, v), f = sm(F32, u * 3, v * 3), g = sm(F16, u, v), cr = 1 - ss(.0, .018, Math.abs(sm(F8, u + .4, v + .2) - .5)), cc = cr * ss(.55, .75, sm(F4, u + .3, v + .7)); out[0] = .6 + (f - .5) * .2 + (g - .5) * .16 - cc * .3; const s = .86 + n * .16 + (f - .5) * .06 - cc * .22; out[1] = 214 * s; out[2] = 206 * s; out[3] = 188 * s; }, 5), 4, { roughness: .95 });
  // roofs
  const roof = (rows, cols, fn) => surf(N2, (u, v, x, y, out) => { const r = v * rows, ri = Math.floor(r), rv = r - ri, c = u * cols + (ri % 2) * .5, ci = ((Math.floor(c) % cols) + cols) % cols, cu = c - Math.floor(c), h1 = (Math.sin(ri * 127.1 + ci * 311.7) * 43758.5) % 1, h = Math.abs(h1); fn(out, rv, cu, h, sm(F32, u * 2, v * 2), sm(F8, u, v), Math.abs((h1 * 71.3) % 1)); }, 9);
  FSM('slate', roof(14, 9, (o, v, u, h, f, g, h2) => { const e = Math.min(ss(.0, .05, u), ss(.0, .05, 1 - u)), lap = 1 - v; o[0] = e * (.3 + lap * .5 + h * .1 + (f - .5) * .12); const s = (.72 + h * .34 + (f - .5) * .14) * (.62 + .38 * e) * (1 - ss(.9, 1, v) * .45), m = ss(.58, .85, g) * .3; o[1] = (92 + h2 * 14) * s * (1 - m) + 104 * m * s; o[2] = (100 + h2 * 8) * s * (1 - m) + 112 * m * s; o[3] = 112 * s * (1 - m) + 78 * m * s; }), 2.4, { roughness: .62, metalness: .04 });
  FSM('tile', roof(12, 9, (o, v, u, h, f, g, h2) => { const cv = Math.sin(u * Math.PI), lap = 1 - v, e = ss(.0, .08, u) * ss(.0, .08, 1 - u); o[0] = e * (.2 + lap * .4 + cv * .34 + (f - .5) * .1); const s = (.7 + h * .4 + (f - .5) * .16) * (.55 + .45 * cv * e + .1) * (1 - ss(.88, 1, v) * .5), m = ss(.62, .88, g) * .35; o[1] = (162 + h2 * 22) * s * (1 - m) + 112 * m * s; o[2] = (82 + h2 * 16) * s * (1 - m) + 104 * m * s; o[3] = (58 + h2 * 10) * s * (1 - m) + 70 * m * s; }), 2.2, { roughness: .82 });
  FSM('shake', roof(8, 8, (o, v, u, h, f, g, h2) => { const e = ss(.0, .07, u) * ss(.0, .07, 1 - u), gr = Math.sin((u + h) * 46 + f * 5) * .5 + .5; o[0] = e * (.25 + (1 - v) * .5 + h * .14 + gr * .07); const s = (.62 + h * .42 + (f - .5) * .2 + gr * .07) * (.5 + .5 * e) * (1 - ss(.9, 1, v) * .5); o[1] = 138 * s; o[2] = (122 + h2 * 8) * s; o[3] = (100 + h2 * 14) * s; }), 2.6, { roughness: .95 });
  FSM('lead', surf(N2, (u, v, x, y, out) => { const c = u * 4 % 1, roll = 1 - ss(.0, .06, Math.min(c, 1 - c)), r = (v * 2 + Math.floor(u * 4) * .5) % 1, lap = 1 - ss(.0, .015, r), n = sm(F4, u, v), f = sm(F16, u, v); out[0] = .4 + roll * .5 - lap * .2 + (f - .5) * .12; const s = .82 + n * .22 + roll * .12 - lap * .3; out[1] = 112 * s; out[2] = 118 * s; out[3] = 124 * s; }, 9), 2.6, { roughness: .5, metalness: .35 });
  FSM('patina', surf(N2, (u, v, x, y, out) => { const c = u * 8 % 1, seam = 1 - ss(.0, .07, Math.min(c, 1 - c)), n = sm(F4, u, v * 2), f = sm(F16, u * 2, v), dk = ss(.62, .9, f); out[0] = .45 + seam * .4 + (f - .5) * .12; const s = .82 + n * .28 - seam * .06; out[1] = (104 - dk * 22) * s; out[2] = (158 - dk * 46) * s; out[3] = (138 - dk * 46) * s; }, 7), 3, { roughness: .6, metalness: .2 });
  // metal plate with butt straps and rivets, rust weeping from the seams
  const plate = (r, g, b, rust) => surf(N2, (u, v, x, y, out) => { const pu = u * 2 % 1, pv = (v * 2 + Math.floor(u * 2) * .5) % 1, du = Math.min(pu, 1 - pu), dv = Math.min(pv, 1 - pv), d = Math.min(du, dv), seam = 1 - ss(.0, .012, d), strap = 1 - ss(.075, .085, d); const along = du < dv ? pv : pu, off = du < dv ? du : dv, ra = (along * 12) % 1 - .5, rv = 1 - ss(.018, .03, Math.hypot(ra / 12, off - .045));
    const n = sm(F4, u, v), f = sm(F16, u, v), run = ss(.62, .95, sm(F16, u * 3, v * .5)) * rust; out[0] = .45 + strap * .14 + rv * .4 - seam * .4 + (f - .5) * .07; const s = .84 + n * .24 - seam * .4 + rv * .1; out[1] = (r * (1 - run) + 116 * run) * s; out[2] = (g * (1 - run) + 74 * run) * s; out[3] = (b * (1 - run) + 46 * run) * s; }, 8);
  FSM('steel', plate(104, 111, 118, .55), 2.8, { roughness: .5, metalness: .55 }); FSM('gunshield', plate(58, 62, 66, .3), 2.8, { roughness: .46, metalness: .6 });
  FSM('gravel', surf(N2, (u, v, x, y, out) => { const a = sm(F32, u * 4, v * 4), b = sm(F32, u * 7 + .3, v * 7), n = sm(F8, u, v); out[0] = a * .5 + b * .5; const s = .68 + a * .3 + b * .2 + (n - .5) * .2; out[1] = 164 * s; out[2] = 156 * s; out[3] = 138 * s; }, 5), 3, { roughness: 1 });
  FSM('turf', surf(N2, (u, v, x, y, out) => { const a = sm(F32, u * 5, v * 3), b = sm(F32, u * 3 + .2, v * 7), n = sm(F4, u, v), d = ss(.6, .9, sm(F8, u + .1, v + .6)); out[0] = a * .5 + b * .5; const s = .6 + a * .32 + b * .24; out[1] = (98 + n * 34 + d * 24) * s; out[2] = (132 + n * 22) * s; out[3] = (62 + n * 8 + d * 16) * s; }, 4), 4, { roughness: 1 });
  // weathered oak: planks with grain, shakes and nail heads
  FSM('oak', surf(N2, (u, v, x, y, out) => { const p = u * 6, pi = Math.floor(p), pu = p - pi, e = ss(.0, .035, Math.min(pu, 1 - pu)), h = Math.abs(Math.sin(pi * 91.7) * 4375.5) % 1, w = sm(F8, u, v * .5 + h) * 9, gr = Math.sin((pu * 7 + w + h * 20) * 6.283 * .5) * .5 + .5, f = sm(F32, u * 6, v), sh = ss(.93, .99, gr) * ss(.5, .7, sm(F8, u + h, v)); const be = (v * 2 + h) % 1, butt = 1 - ss(.0, .006, Math.min(be, 1 - be)), nail = 1 - ss(.006, .011, Math.hypot((Math.abs(pu - .5) - .32) / 6, (Math.abs(be - .5) - .48) / 2));
    out[0] = e * (.5 + gr * .12 + (f - .5) * .12 + h * .12 - sh * .3 - butt * .4 + nail * .1); const s = (.66 + h * .26 + gr * .12 + (f - .5) * .16) * (.45 + .55 * e) * (1 - butt * .5) * (1 - sh * .4) * (1 - nail * .55); out[1] = 150 * s; out[2] = 130 * s; out[3] = 104 * s; }, 6), 2.4, { roughness: .9 });
}
/* the weathering shader. o.w: how much rain, damp and moss take hold (0 to 1). Masonry gets it all, metal and glass only the shadow and the snow */
const FORT_AO = (renderer.capabilities.isWebGL2 ? '' : '#define textureLod(a, b, c) texture2D(a, b)\n') + (MOBILE ? '#define FORT_LITE\n' : '') + `
uniform sampler2D uFH; uniform vec4 uFBox; uniform float uFAO;
float fortH(vec2 p, float l){ vec2 u = (p - uFBox.xy) / uFBox.zw; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 12.; return 12. + textureLod(uFH, u, l).r * 48.; }
float fortAO(vec3 p, vec3 n){
  if (uFAO < .02 || p.y < 11.7) return 1.; // the map starts at the clifftop
  float occ = 0., wt = 0., wall = 1. - abs(n.y); vec2 q = p.xz + n.xz * .35;
  for (int i = 0; i < 6; i++) { float a = float(i) * 1.0472 + .4; vec2 d = vec2(cos(a), sin(a)); float w = clamp(dot(d, n.xz) + max(n.y, 0.) + .08, 0., 1.);
    occ += w * clamp((fortH(q + d * 1.1, 1.2) - p.y - .1) / 1.6, 0., 1.) * .55;
#ifndef FORT_LITE
    occ += w * clamp((fortH(q + d * 3.6, 3.2) - p.y - .2) / 5., 0., 1.) * .75;
#endif
    wt += w; }
  occ /= max(wt, .001);
  float below = p.y - fortH(p.xz + n.xz * .9, 1.); occ += wall * .42 * exp(-max(below, 0.) / 1.1); // the foot of a wall
  float over = fortH(p.xz + n.xz * .12, 0.) - p.y; occ += step(.25, over) * wall * .34 * exp(-over / .7); // tucked under a cornice or parapet
  return clamp(1. - occ * uFAO, .22, 1.);
}`;
function fortify(m, o = {}) {
  const w = o.w == null ? 1 : o.w, key = 'fort' + w + (o.str || 0);
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, FSU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFW; varying vec3 vFN;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        vec4 fwp = vec4(transformed, 1.); vec3 fwn = objectNormal;
        #ifdef USE_INSTANCING
          fwp = instanceMatrix * fwp; mat3 fim = mat3(instanceMatrix); fwn /= vec3(dot(fim[0], fim[0]), dot(fim[1], fim[1]), dot(fim[2], fim[2])); fwn = fim * fwn;
        #endif
        vFW = (modelMatrix * fwp).xyz; vFN = mat3(modelMatrix) * fwn;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vFW; varying vec3 vFN; uniform sampler2D uFNz; uniform float uSnow; uniform float uWet; float fSnow = 0.; float fAO = 1.;
      ${FORT_AO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 n = normalize(vFN); float up = n.y, wall = 1. - abs(up), y = vFW.y - 12.; vec2 p = vec2(vFW.x + vFW.z * .71, vFW.y + vFW.z * .37);
        vec4 a = texture2D(uFNz, p * .031), b = texture2D(uFNz, p * .17);
        #ifdef USE_NORMALMAP
          float cav = texture2D(normalMap, vUv).a; diffuseColor.rgb *= mix(.72, 1.08, smoothstep(.12, .7, cav));
        #endif
        float W = ${w.toFixed(2)};
        diffuseColor.rgb *= 1. + ((a.r - .5) * .42 + (b.g - .5) * .2) * W;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.09, 1., .86), W * smoothstep(.45, .8, a.g) * .55); // warmer patches
        float st = texture2D(uFNz, vec2((vFW.x + vFW.z * .73) * .21, vFW.y * .018)).b, st2 = texture2D(uFNz, vec2((vFW.x + vFW.z * .73) * .63, vFW.y * .03)).a;
        diffuseColor.rgb *= 1. - W * wall * (smoothstep(.5, .85, st) * .26 + smoothstep(.6, .9, st2) * .16); // rain streaks
        float damp = W * (1. - smoothstep(.1, 1.6 + a.b * 2.4, y)) * step(-.6, y); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.62, .67, .47), damp * .75); // damp and moss
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.27, .27, .13) * (.7 + b.a * .6), W * smoothstep(.5, .9, up) * smoothstep(.52, .8, b.r) * .5); // lichen on the ledges
        fAO = fortAO(vFW, n);
        diffuseColor.rgb *= 1. - uWet * .3 * W;
        fSnow = uSnow * smoothstep(.42, .7, up + (b.g - .5) * .5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.82, .86, .93), fSnow * .94);
      }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor * (1. - uWet * .5), .85, fSnow);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - fSnow;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse *= fAO; reflectedLight.indirectSpecular *= fAO; reflectedLight.directDiffuse *= mix(1., fAO, .45); reflectedLight.directSpecular *= fAO;');
  };
  m.customProgramCacheKey = () => key; m.needsUpdate = true; return m;
}
for (const k in FS) fortify(FS[k], { w: { steel: .35, gunshield: .3, lead: .5, patina: .4, turf: .3, gravel: .4, flag: .7, camo: .8 }[k] || 1 });
fortify(MT.stone); fortify(MT.wood, { w: .6 }); fortify(MT.iron, { w: .2 }); fortify(MT.dark, { w: 0 });
/* a top-down picture of the fort's heights, taken once each time it is built. The shader reads it to find the corners that light does not reach */
const FORT_HM = { rt: null, cam: null, mat: null };
function fortHeightMap() {
  if (!FORT_HM.rt) {
    const N = MOBILE ? 512 : 1024, half = renderer.capabilities.isWebGL2 && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float'));
    FORT_HM.rt = new THREE.WebGLRenderTarget(N, N, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true });
    const B = FSU.uFBox.value, c = FORT_HM.cam = new THREE.OrthographicCamera(-B.z / 2, B.z / 2, B.w / 2, -B.w / 2, 1, 200);
    /* looking straight down with +z at the top of the picture mirrors x, so the picture is flipped back in the vertex shader */
    c.position.set(B.x + B.z / 2, CLIFF + 100, B.y + B.w / 2); c.up.set(0, 0, 1); c.lookAt(c.position.x, 0, c.position.z); c.updateMatrixWorld();
    FORT_HM.mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
      vertexShader: 'varying float vY; void main(){ vec4 p = vec4(position, 1.);\n#ifdef USE_INSTANCING\np = instanceMatrix * p;\n#endif\np = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; gl_Position.x *= -1.; }',
      fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(clamp((vY - 12.) / 48., 0., 1.), 0., 0., 1.); }' });
  }
  if (!BASE.cur) return; FORT_HM.cpu = null; fortHeightDraw(FORT_HM.rt);
  FSU.uFH.value = FORT_HM.rt.texture;
}
/* the ground round the fort takes the same soft shade at the foot of the walls. Used by season.js in the grass and sand shaders */
function fortGround(sh) {
  sh.uniforms.uFH = FSU.uFH; sh.uniforms.uFBox = FSU.uFBox; sh.uniforms.uFAO = FSU.uFAO;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vFW;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvFW = (modelMatrix * vec4(transformed, 1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vFW;\n' + FORT_AO).replace('#include <aomap_fragment>', '#include <aomap_fragment>\nif (vFW.x > -78. && vFW.x < 48. && vFW.z > -80. && vFW.z < 24.) { float ga = fortAO(vFW, vec3(0., 1., 0.)); reflectedLight.indirectDiffuse *= ga; reflectedLight.directDiffuse *= mix(1., ga, .45); }');
}
/* snow, rain, quality and the build animation, once a frame */
function fortSky(dt) {
  if (!WX) return; // the weather and settings files load after the first frame is drawn
  FSU.uSnow.value = SEASON ? SEASON.uSnow.value : 0;
  if (BASE.anim === 0 && FORT_HM.trim !== BASE.tier && HDS.on) { FORT_HM.trim = BASE.tier; fortTrim(); }
  const E = wxE(), rain = E && E.rain ? WX.a : 0; FSU.uWet.value += (rain - FSU.uWet.value) * Math.min(1, dt * (rain ? .5 : .08)); // walls wet quickly and dry slowly
  const q = SET.quality; FSU.uFAO.value = q === 'potato' || q === 'low' ? 0 : Math.pow(1 - BASE.anim, 4);
}
/* the height picture as numbers, 252 by 208 over the fort's ground: the red byte is the height above y = 12 in steps of 48 / 255 */
function fortHeights() {
  if (!FORT_HM.cpu) { FORT_HM.cpu = new Uint8Array(252 * 208 * 4); const rt = new THREE.WebGLRenderTarget(252, 208); fortHeightDraw(rt); renderer.readRenderTargetPixels(rt, 0, 0, 252, 208, FORT_HM.cpu); rt.dispose(); }
  return FORT_HM.cpu;
}
/* clears the grass, flowers and gorse that would poke through whatever has been built, and puts them back if it goes */
function fortTrim() {
  const c = fortHeights(), B = FSU.uFBox.value, m = new THREE.Matrix4(), z = new THREE.Matrix4().makeScale(0, 0, 0);
  const built = (x, y, r) => { for (let j = Math.floor((y - r - B.y) / B.w * 208), j1 = Math.floor((y + r - B.y) / B.w * 208); j <= j1; j++) for (let i = Math.floor((x - r - B.x) / B.z * 252), i1 = Math.floor((x + r - B.x) / B.z * 252); i <= i1; i++) if (i >= 0 && j >= 0 && i < 252 && j < 208 && c[(j * 252 + i) * 4]) return true; return false; };
  for (const [im, rad] of HDS.trim) { const a0 = im.userData.home || (im.userData.home = im.instanceMatrix.array.slice()); let ch = false;
    for (let i = 0; i < im.count; i++) { const x = a0[i * 16 + 12], y = a0[i * 16 + 14]; if (x < B.x || y < B.y || x > B.x + B.z || y > B.y + B.w) continue; im.setMatrixAt(i, built(x, y, rad) ? z : m.fromArray(a0, i * 16)); ch = true; }
    if (ch) im.instanceMatrix.needsUpdate = true; }
}
/* whether a turret at wp has a straight line to a boat at (x, z), or whether walls, towers or another gun's drum are in the way.
   Reads a small copy of the height picture, made the first time it is asked for after a build */
function fortClear(wp, h, x, z) {
  const W = 252, H = 208, B = FSU.uFBox.value, c = fortHeights();
  const dx = x - wp.x, dz = z - wp.z, L = Math.hypot(dx, dz), y0 = wp.y + h, sl = (1 - y0) / L; // the shot falls from the muzzle to just above the water
  for (let d = 2.2; d < L; d += .5) { const y = y0 + sl * d; if (y < CLIFF + .3) break; const i = Math.floor((wp.x + dx / L * d - B.x) / B.z * W), j = Math.floor((wp.z + dz / L * d - B.y) / B.w * H); if (i < 0 || j < 0 || i >= W || j >= H) break; if (12 + c[(j * W + i) * 4] / 255 * 48 > y + .1) return false; }
  return true;
}
function fortHeightDraw(rt) {
  const sc = new THREE.Scene(), par = BASE.cur.parent, hid = [], cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), au = renderer.shadowMap.autoUpdate, rt0 = renderer.getRenderTarget();
  BASE.cur.traverse(o => { if (o.visible && (o.isLine || (o.isMesh && (o.material.transparent || o.userData.noAO || FLAGS.includes(o) || BANNERS.includes(o))))) { o.visible = false; hid.push(o); } });
  sc.add(BASE.cur); sc.overrideMaterial = FORT_HM.mat; renderer.shadowMap.autoUpdate = false;
  try { renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(sc, FORT_HM.cam); }
  finally { renderer.setRenderTarget(rt0); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = au; if (par) par.add(BASE.cur); for (const o of hid) o.visible = true; }
}
