/* =====================================================================================================================
   Dev-mode jet, part two: the detailed flyable airframe, the world beyond the play area, whole-airframe collision
   against a height map of everything on the ground, and the jet's own stores (missiles, bombs, rocket pods) from the
   Aircraft branch of the skill tree. Only one weapon is armed at a time; 1 to 4 (or R, or the weapon box) switch.
   ===================================================================================================================== */

/* ---------- smooth geometry helpers ---------- */
/* loft: a body built from superellipse cross sections along z. secs: [z, halfWidth, top, bottom, centreY, exponent] */
function jgLoft(secs, seg, opt = {}) {
  const pos = [], uv = [], col = [], idx = [], z0 = secs[0][0], z1 = secs[secs.length - 1][0];
  const sgnp = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  secs.forEach(([z, w, ht, hb, y0, n]) => {
    let arc = 0, px = null, py = null;
    for (let i = 0; i <= seg; i++) {
      const a = i / seg * TAU - Math.PI / 2, c = Math.cos(a), s = Math.sin(a), e = 2 / (n || 2); // start under the belly, so the texture seam is hidden
      const x = w * sgnp(c, e), y = y0 + (s >= 0 ? ht : hb) * sgnp(s, e);
      if (px !== null) arc += Math.hypot(x - px, y - py); px = x; py = y;
      pos.push(x, y, z); uv.push(arc / JG_TILE + (opt.u0 || 0), z / JG_TILE); // texture laid on in metres, so camo and panels keep their size
      const belly = clamp(-s * 1.4, 0, 1), soot = clamp((-z - 4.6) / 1.6, 0, 1) * (opt.soot ? 1 : 0);
      col.push((1 + belly * .3) * (1 - soot * .45), (1 + belly * .32) * (1 - soot * .5), (1 + belly * .3) * (1 - soot * .55)); // paler belly; exhaust soot near the nozzle
    }
  });
  const R = seg + 1;
  for (let k = 0; k < secs.length - 1; k++) for (let i = 0; i < seg; i++) {
    const a = k * R + i, b = a + 1, d = a + R, e = d + 1;
    if (opt.inside) idx.push(a, d, b, b, d, e); else idx.push(a, b, d, b, e, d);
  }
  /* close both ends with a cap fanned from the section centre, so the body is solid from every angle */
  for (const [k, flip] of [[0, true], [secs.length - 1, false]]) { if (opt.open && opt.open.includes(k ? 'tail' : 'nose')) continue;
    const [z, , , , y0] = secs[k], c = pos.length / 3; pos.push(0, y0, z); uv.push(.5, k ? 0 : 1); col.push(1, 1, 1);
    for (let i = 0; i < seg; i++) { const a = k * R + i, b = a + 1; if (flip) idx.push(c, b, a); else idx.push(c, a, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* a tapered, swept lifting surface with a real aerofoil section (NACA-style thickness), thinning toward the tip.
   x runs out along the span, the leading edge points to +z. */
function jgFoil(span, cR, cT, zR, zT, t, nS = 10, nC = 18) {
  const pos = [], idx = [], R = nC + 1;
  const th = u => 5 * t * (.2969 * Math.sqrt(u) - .126 * u - .3516 * u * u + .2843 * u * u * u - .1036 * u * u * u * u);
  for (const side of [1, -1]) for (let i = 0; i <= nS; i++) {
    const s = i / nS, c = lerp(cR, cT, s), zl = lerp(zR, zT, s), taper = 1 - .45 * s;
    for (let j = 0; j <= nC; j++) { const u = (1 - Math.cos(Math.PI * j / nC)) / 2; pos.push(s * span, side * th(u) * c * taper, zl - u * c); }
  }
  const B = (nS + 1) * R;
  for (let i = 0; i < nS; i++) for (let j = 0; j < nC; j++) {
    const a = i * R + j, b = a + 1, c = a + R, d = c + 1;
    idx.push(a, c, b, b, c, d); // top faces up
    idx.push(B + a, B + b, B + c, B + b, B + d, B + c); // bottom faces down
  }
  for (let j = 0; j < nC; j++) { const a = nS * R + j, b = a + 1; idx.push(a, b, B + a, b, B + b, B + a); } // tip cap
  for (let j = 0; j < nC; j++) { const a = j, b = a + 1; idx.push(a, B + a, b, b, B + a, B + b); } // root cap
  const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / JG_TILE + .31, pos[i + 2] / JG_TILE);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* ---------- camouflage skin: a high-resolution, tiling disruptive scheme with panel detail ----------
   One tile covers JG_TILE metres of airframe. The colour map is three-tone temperate camouflage (olive, dark green and
   grey-brown) with soft organic edges from a domain-warped noise field, then per-panel tonal variation, recessed panel
   lines, rivet rows, access hatches with fasteners, small stencils, airflow grime streaks and chipped paint. A matching
   bump map recesses the panel lines and raises the rivets, and a roughness map makes the grime duller than clean paint. */
const JG_TILE = 6;
let JG_CAMO = null;
function jgCamoTex() {
  if (JG_CAMO) return JG_CAMO;
  const N = MOBILE ? 1024 : 2048, F = 512, sc = N / 2048;
  let seed = 20261218; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  /* periodic value noise, so the tile repeats without seams */
  const grid = n => { const a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = rnd(); return { a, n }; };
  const samp = (G, x, y) => { const n = G.n, fx = x * n, fy = y * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const i0 = ((x0 % n) + n) % n, i1 = (i0 + 1) % n, j0 = ((y0 % n) + n) % n, j1 = (j0 + 1) % n, A = G.a;
    return lerp(lerp(A[j0 * n + i0], A[j0 * n + i1], sx), lerp(A[j1 * n + i0], A[j1 * n + i1], sx), sy); };
  const oct = [grid(5), grid(10), grid(20), grid(40)], oct2 = [grid(4), grid(8), grid(16), grid(32)], warp = [grid(6), grid(12)];
  const fbm = (O, x, y) => samp(O[0], x, y) * .52 + samp(O[1], x, y) * .26 + samp(O[2], x, y) * .14 + samp(O[3], x, y) * .08;
  /* two warped fields at 512, upsampled per pixel below */
  const fA = new Float32Array(F * F), fB = new Float32Array(F * F);
  for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const x = i / F, y = j / F, wx = (samp(warp[0], x, y) - .5) * .12 + (samp(warp[1], x, y) - .5) * .05, wy = (samp(warp[1], y, x) - .5) * .12;
    fA[j * F + i] = fbm(oct, x + wx, y + wy * 1.6); fB[j * F + i] = fbm(oct2, x * 1.0 - wy, y + wx + .37); }
  const up = (f, x, y) => { const fx = x * F - .5, fy = y * F - .5, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, i0 = (x0 + F) % F, i1 = (i0 + 1) % F, j0 = (y0 + F) % F, j1 = (j0 + 1) % F;
    return lerp(lerp(f[j0 * F + i0], f[j0 * F + i1], tx), lerp(f[j1 * F + i0], f[j1 * F + i1], tx), ty); };
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const hex = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255], OL = hex(0x5c6448), DG = hex(0x2d3628), GB = hex(0x726e5a);
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), img = c.createImageData(N, N), d = img.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / N, y = j / N, a = up(fA, x, y), b = up(fB, x, y), e = .006;
    const kd = ss(.555 - e, .555 + e, a), kb = ss(.56 - e, .56 + e, b) * (1 - kd);
    const grain = (rnd() - .5) * 7, o = (j * N + i) * 4;
    for (let ch = 0; ch < 3; ch++) d[o + ch] = clamp(OL[ch] * (1 - kd - kb) + DG[ch] * kd + GB[ch] * kb + grain, 0, 255);
    d[o + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  /* bump and roughness canvases share the panel layout */
  const bv = document.createElement('canvas'); bv.width = bv.height = N; const b = bv.getContext('2d'); b.fillStyle = '#808080'; b.fillRect(0, 0, N, N);
  const rv = document.createElement('canvas'); rv.width = rv.height = N; const r = rv.getContext('2d'); r.fillStyle = 'rgb(138,138,138)'; r.fillRect(0, 0, N, N);
  /* panel layout: frames across the airflow (rows), stringer breaks along it (columns), every one wrapping the tile */
  const rows = [0], cols = []; let yy = 0; while (yy < N - 120 * sc) { yy += (150 + rnd() * 210) * sc; if (yy < N - 60 * sc) rows.push(Math.round(yy)); }
  const panels = [];
  rows.forEach((y0, k) => { const y1 = k + 1 < rows.length ? rows[k + 1] : N; let x = rnd() * 200 * sc; const xs = [];
    while (x < N) { xs.push(Math.round(x)); x += (180 + rnd() * 320) * sc; }
    xs.forEach((x0, q) => { const x1 = q + 1 < xs.length ? xs[q + 1] : xs[0] + N; panels.push([x0, y0, x1, y1]); }); });
  const wrapDo = (fn) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) fn(ox, oy); };
  /* per-panel tonal shift: a slightly different batch of paint on each skin panel */
  for (const [x0, y0, x1, y1] of panels) { const v = rnd() - .5; c.fillStyle = v > 0 ? `rgba(255,255,240,${v * .07})` : `rgba(0,0,0,${-v * .09})`; wrapDo((ox, oy) => c.fillRect(x0 + ox, y0 + oy, x1 - x0, y1 - y0));
    r.fillStyle = `rgba(${v > 0 ? 160 : 120},${v > 0 ? 160 : 120},${v > 0 ? 160 : 120},.25)`; wrapDo((ox, oy) => r.fillRect(x0 + ox, y0 + oy, x1 - x0, y1 - y0)); }
  /* airflow grime: thin streaks running back along the skin from panel edges and fasteners */
  for (let k = 0; k < 900; k++) { const x = rnd() * N, y = rnd() * N, L = (40 + rnd() * 260) * sc, w = (1 + rnd() * 5) * sc, al = .03 + rnd() * .07;
    const gr = c.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, `rgba(25,24,18,${al})`); gr.addColorStop(1, 'rgba(25,24,18,0)');
    c.fillStyle = gr; wrapDo((ox, oy) => c.fillRect(x + ox, y + oy, w, L));
    r.fillStyle = `rgba(200,200,200,${al * 2})`; wrapDo((ox, oy) => r.fillRect(x + ox, y + oy, w, L * .7)); }
  /* sun-faded and touched-up patches */
  for (let k = 0; k < 60; k++) { const x = rnd() * N, y = rnd() * N, s = (30 + rnd() * 120) * sc, gr = c.createRadialGradient(x, y, 0, x, y, s), lt = rnd() < .6;
    gr.addColorStop(0, lt ? 'rgba(230,230,210,.07)' : 'rgba(20,25,15,.08)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; wrapDo((ox, oy) => c.fillRect(x - s + ox, y - s + oy, s * 2, s * 2)); }
  /* recessed panel lines, with a light catch along one side */
  const line = (ctx, st, lw, x0, y0, x1, y1) => { ctx.strokeStyle = st; ctx.lineWidth = lw; wrapDo((ox, oy) => { ctx.beginPath(); ctx.moveTo(x0 + ox, y0 + oy); ctx.lineTo(x1 + ox, y1 + oy); ctx.stroke(); }); };
  for (const y of rows) { line(c, 'rgba(18,20,15,.55)', 2 * sc, 0, y, N, y); line(c, 'rgba(230,230,210,.12)', 1 * sc, 0, y + 2 * sc, N, y + 2 * sc); line(b, '#3c3c3c', 3 * sc, 0, y, N, y); line(r, 'rgba(190,190,190,.8)', 3 * sc, 0, y, N, y); }
  for (const [x0, y0, x1, y1] of panels) { line(c, 'rgba(18,20,15,.5)', 2 * sc, x0, y0, x0, y1); line(c, 'rgba(230,230,210,.1)', 1 * sc, x0 + 2 * sc, y0, x0 + 2 * sc, y1); line(b, '#3c3c3c', 3 * sc, x0, y0, x0, y1); }
  /* rivet rows beside every seam */
  const dot = (ctx, st, x, y, rr) => { ctx.fillStyle = st; wrapDo((ox, oy) => { ctx.beginPath(); ctx.arc(x + ox, y + oy, rr, 0, TAU); ctx.fill(); }); };
  for (const y of rows) for (const sy of [-7, 7]) for (let x = rnd() * 12 * sc; x < N; x += 13 * sc) { dot(c, 'rgba(15,15,10,.32)', x, y + sy * sc, 1.3 * sc); dot(c, 'rgba(240,240,220,.14)', x - .6 * sc, y + sy * sc - .6 * sc, .7 * sc); dot(b, '#c8c8c8', x, y + sy * sc, 1.6 * sc); }
  for (const [x0, y0, x1, y1] of panels) for (let y = y0 + 9 * sc; y < y1 - 6 * sc; y += 13 * sc) { dot(c, 'rgba(15,15,10,.3)', x0 + 7 * sc, y, 1.2 * sc); dot(b, '#c8c8c8', x0 + 7 * sc, y, 1.5 * sc); }
  /* access hatches with corner fasteners */
  for (let k = 0; k < 46; k++) { const w = (36 + rnd() * 90) * sc, h = (28 + rnd() * 70) * sc, x = rnd() * N, y = rnd() * N, rad = 6 * sc;
    const rr = (ctx, st, lw) => { ctx.strokeStyle = st; ctx.lineWidth = lw; wrapDo((ox, oy) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x + ox, y + oy, w, h, rad); else ctx.rect(x + ox, y + oy, w, h); ctx.stroke(); }); };
    rr(c, 'rgba(18,20,15,.5)', 1.8 * sc); rr(b, '#404040', 2.6 * sc);
    for (const [fx, fy] of [[4, 4], [w - 4 * sc, 4], [4, h - 4 * sc], [w - 4 * sc, h - 4 * sc]]) { dot(c, 'rgba(15,15,10,.45)', x + fx, y + fy, 1.6 * sc); dot(b, '#d0d0d0', x + fx, y + fy, 1.8 * sc); } }
  /* small stencils */
  c.textAlign = 'left';
  for (let k = 0; k < 22; k++) { const x = rnd() * (N - 120 * sc), y = rnd() * N, t = ['NO STEP', 'GND', 'RESCUE', 'DANGER', 'FUEL', '28V DC', 'JACK'][k % 7]; c.font = `bold ${Math.round((9 + rnd() * 5) * sc)}px Arial`; c.fillStyle = 'rgba(30,30,24,.55)'; c.fillText(t, x, y); }
  /* chipped paint along the seams */
  for (let k = 0; k < 2600; k++) { const y = rows[Math.floor(rnd() * rows.length)] + (rnd() - .5) * 14 * sc, x = rnd() * N; c.fillStyle = `rgba(${150 + rnd() * 40},${150 + rnd() * 40},${140 + rnd() * 30},${.25 + rnd() * .35})`; c.fillRect(x, y, (1 + rnd() * 2.5) * sc, (1 + rnd() * 2) * sc); }
  /* fine grain in the bump map so the paint isn't glassy */
  { const bi = b.getImageData(0, 0, N, N), bd = bi.data; for (let i = 0; i < bd.length; i += 4) { const n = (rnd() - .5) * 10; bd[i] += n; bd[i + 1] += n; bd[i + 2] += n; } b.putImageData(bi, 0, 0); }
  const mk = (canvas, srgb) => { const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4; if (srgb) t.encoding = THREE.sRGBEncoding; return t; };
  return JG_CAMO = { map: mk(cv, true), bump: mk(bv, false), rough: mk(rv, false) };
}
/* ---------- the stores themselves (also used as the projectiles) ---------- */
function jgMissile(scale = 1) {
  const g = new THREE.Group(), w = matC(0xe6e8e4, { roughness: .35, metalness: .3 }), d = matC(0x2b2e31, { roughness: .4 });
  mesh(G.cyl, w, 0, 0, 0, .2, 2.1, .2, Math.PI / 2, 0, 0, g); mesh(G.cone, d, 0, 0, 1.2, .2, .32, .2, Math.PI / 2, 0, 0, g);
  mesh(G.box, matC(0xd9b02a), 0, 0, .75, .21, .21, .05, 0, 0, 0, g);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; mesh(G.box, w, Math.cos(a) * .17, Math.sin(a) * .17, -.85, .02, .24, .3, 0, 0, a + Math.PI / 2, g); mesh(G.box, w, Math.cos(a) * .13, Math.sin(a) * .13, .45, .015, .14, .2, 0, 0, a + Math.PI / 2, g); }
  g.scale.setScalar(scale); return g;
}
function jgBomb(scale = 1) {
  const g = new THREE.Group(), o = matC(0x4c5641, { roughness: .6, metalness: .2 }), d = matC(0x23262a, { roughness: .5 });
  const lg = new THREE.LatheGeometry([[0, .95], [.12, .88], [.2, .65], [.22, .3], [.22, -.4], [.17, -.7], [.08, -.85], [0, -.86]].map(([r, z]) => new THREE.Vector2(r, z)), 14); lg.rotateX(Math.PI / 2);
  const b = new THREE.Mesh(lg, o); b.castShadow = true; g.add(b);
  mesh(G.box, matC(0xd9c23a), 0, 0, .55, .45, .03, .06, 0, 0, 0, g); mesh(G.box, matC(0xd9c23a), 0, 0, .55, .03, .45, .06, 0, 0, 0, g);
  for (let k = 0; k < 4; k++) mesh(G.box, d, 0, 0, -.78, .02, .5, .3, 0, 0, k * Math.PI / 2 + Math.PI / 4, g);
  g.scale.setScalar(scale); return g;
}
function jgRocketPod(scale = 1) {
  const g = new THREE.Group(), o = matC(0x59604f, { roughness: .55, metalness: .3 }), d = matC(0x101112);
  mesh(G.cyl, o, 0, 0, 0, .52, 1.5, .52, Math.PI / 2, 0, 0, g); mesh(G.cone, o, 0, 0, .95, .52, .4, .52, -Math.PI / 2, 0, 0, g);
  for (let k = 0; k < 7; k++) { const a = k / 6 * TAU, r = k ? .15 : 0; mesh(G.cyl, d, Math.cos(a) * r, Math.sin(a) * r, .76, .09, .04, .09, Math.PI / 2, 0, 0, g); }
  g.scale.setScalar(scale); return g;
}
function jgRocket() {
  const g = new THREE.Group(); mesh(G.cyl, matC(0xc9cbc6, { roughness: .4 }), 0, 0, 0, .09, .9, .09, Math.PI / 2, 0, 0, g); mesh(G.cone, matC(0x8a2b22), 0, 0, .52, .09, .16, .09, Math.PI / 2, 0, 0, g);
  return g;
}

/* ---------- the flyable airframe: an original single-seat multirole jet, built from smooth lofts and aerofoils ----------
   Every control surface hangs on its own hinge and is driven by the flight controls (see jgSurfaces): ailerons and
   flaperons on the wings, all-moving tailplanes (pitch, plus a little roll), rudders on both fins, a dorsal airbrake,
   leading-edge flaps and a variable exhaust nozzle that opens up in afterburner. */
function jgHinge(parent, x, y, z, yaw, mirror) { const p = new THREE.Group(); p.position.set(x, y, z); p.rotation.order = 'YXZ'; p.rotation.y = yaw; parent.add(p); return p; }
function jgSkinMat(col, T, vc) { return new THREE.MeshStandardMaterial({ color: 0xffffff, map: T.map, bumpMap: T.bump, bumpScale: .012, roughnessMap: T.rough, roughness: .95, metalness: .18, vertexColors: !!vc, side: THREE.DoubleSide }); }
/* the nozzle petals: a fluted, converging ring of overlapping plates with a heat-tinted titanium finish */
function jgNozzleGeo(r0, r1, len, n) {
  const seg = n * 4, pos = [], col = [], idx = [], rows = 8, c = new THREE.Color();
  for (let k = 0; k <= rows; k++) { const t = k / rows, r = lerp(r0, r1, t * t * .3 + t * .7), z = -t * len;
    for (let i = 0; i <= seg; i++) { const a = i / seg * TAU, q = i % 4, f = q === 0 ? .975 : q === 2 ? 1.012 : 1; // petal ridges and seams
      pos.push(Math.cos(a) * r * f, Math.sin(a) * r * f, z);
      c.setRGB(.55, .52, .5).lerp(new THREE.Color(.42, .36, .52), clamp((t - .25) * 1.6, 0, 1) * .8).lerp(new THREE.Color(.62, .48, .3), clamp((t - .7) * 3, 0, 1) * .6); // straw and blue heat tint toward the lip
      if (q === 0) c.multiplyScalar(.6); col.push(c.r, c.g, c.b); } }
  const R = seg + 1; for (let k = 0; k < rows; k++) for (let i = 0; i < seg; i++) { const a = k * R + i, b = a + 1, d = a + R, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/* afterburner: layered additive plumes in a flicker shader (blue-white core, yellow-orange sheath), plus shock diamonds */
const JG_FLAME_VS = 'varying vec2 vUv; varying float vEdge; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position, 1.0); vec3 n = normalize(normalMatrix * normal); vEdge = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }';
const JG_FLAME_FS = `uniform float t, k, core, nb; uniform vec3 c0, c1; varying vec2 vUv; varying float vEdge;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float v = 1.0 - vUv.y; // 0 at the nozzle, 1 at the tip
  float turb = n(vec2(vUv.x * 9.0, v * 6.0 - t * 22.0)) * .6 + n(vec2(vUv.x * 21.0, v * 13.0 - t * 41.0)) * .4;
  float len = mix(.35, 1.0, k); float fade = 1.0 - smoothstep(len * .45, len, v + turb * .18 * v);
  float a = fade * pow(vEdge, core) * (0.55 + turb * .6) * k;
  vec3 col = mix(c0, c1, smoothstep(0.0, .75, v + turb * .15));
  gl_FragColor = nb > .5 ? vec4(col * 1.15, clamp(a * .9, 0.0, 1.0)) : vec4(col * a * 1.6, a); }`; // nb: normal blending so the flame still shows against a bright sky
let JG_GLOW_TEX = null;
function jgGlowTex() { return JG_GLOW_TEX || (JG_GLOW_TEX = tex(64, 64, (c, w, h) => { const gr = c.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); })); }
function jgAfterburner() {
  const ab = new THREE.Group(), mats = [];
  const layer = (r0, r1, len, c0, c1, core, nb) => {
    const geo = new THREE.CylinderGeometry(r0, r1, len, 28, 12, true); geo.translate(0, -len / 2, 0); geo.rotateX(Math.PI / 2); // runs back from z = 0 along -z
    const m = new THREE.ShaderMaterial({ vertexShader: JG_FLAME_VS, fragmentShader: JG_FLAME_FS, uniforms: { t: { value: 0 }, k: { value: 0 }, core: { value: core }, nb: { value: nb ? 1 : 0 }, c0: { value: new THREE.Color(c0) }, c1: { value: new THREE.Color(c1) } }, transparent: true, depthWrite: false, blending: nb ? THREE.NormalBlending : THREE.AdditiveBlending, side: THREE.DoubleSide });
    const me = new THREE.Mesh(geo, m); ab.add(me); mats.push(m); return me; };
  layer(.52, .16, 5.2, 0xffc070, 0xff5a14, 1.6, true);  // outer sheath: yellow to deep orange
  layer(.44, .09, 3.4, 0xfff4e0, 0xffa040, 1.2);   // body of the flame
  layer(.34, .05, 1.9, 0xd8ecff, 0x6aa8ff, .8);   // hot blue-white core
  const diam = [], gm = (c) => new THREE.SpriteMaterial({ map: jgGlowTex(), color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  for (let i = 0; i < 4; i++) { const s = new THREE.Sprite(gm(i ? 0xffc890 : 0xffffff)); s.position.z = -.75 - i * .78; ab.add(s); diam.push(s); }
  const glow = new THREE.Sprite(gm(0xff9a50)); glow.position.z = -.1; ab.add(glow);
  ab.userData = { mats, diam, glow }; ab.visible = false; return ab;
}
function makeJetHD(col, o = {}) {
  const g = new THREE.Group(), pt = jgCamoTex();
  const skin = jgSkinMat(col, pt, true), skinF = jgSkinMat(col, pt, false);
  const dark = matC(0x202326, { roughness: .4, metalness: .7 }), steel = matC(0x9aa1a8, { roughness: .28, metalness: .9 }), black = matC(0x0a0b0c, { roughness: .8 }), gun = matC(0x3a3c3e, { roughness: .35, metalness: .85 });
  const glass = new THREE.MeshPhysicalMaterial ? new THREE.MeshPhysicalMaterial({ color: 0xb8a77a, roughness: .03, metalness: .3, transparent: true, opacity: .5, clearcoat: 1 }) : new THREE.MeshStandardMaterial({ color: 0x2a3d52, roughness: .04, metalness: .9, transparent: true, opacity: .7 });
  const add = (geo, mat, x = 0, y = 0, z = 0, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const cs = { ail: [], flap: [], lef: [], rud: [], stab: [] };
  /* fuselage: pointed radome, cockpit hump, wide intake shoulders, then rounding off to meet the engine nozzle */
  add(jgLoft([
    [7.2, .01, .01, .01, -.08, 2], [6.85, .17, .17, .15, -.08, 2], [6.3, .36, .36, .32, -.07, 2], [5.5, .56, .56, .48, -.05, 2.1], [4.6, .74, .74, .6, -.02, 2.2],
    [3.6, .86, .9, .7, .02, 2.3], [2.5, .98, .98, .76, .05, 2.4], [1.4, 1.2, .95, .8, .05, 2.7], [.2, 1.42, .9, .82, .05, 3], [-1.2, 1.45, .86, .82, .05, 3],
    [-2.6, 1.36, .82, .8, .05, 2.8], [-3.9, 1.16, .8, .78, .05, 2.5], [-4.9, .98, .82, .82, .04, 2.2], [-5.6, .88, .84, .84, .03, 2.05], [-6.0, .84, .83, .83, .03, 2]
  ], 44, { open: ['tail'], soot: true }), skin);
  add(new THREE.ConeGeometry(.17, .45, 16).rotateX(Math.PI / 2), matC(0x3a3d40, { roughness: .45 }), 0, -.08, 7.1); // radome tip
  { const p = new THREE.Mesh(new THREE.CylinderGeometry(.015, .03, 1.1, 6).rotateX(Math.PI / 2), steel); p.position.set(0, -.08, 7.7); g.add(p); } // pitot
  { const s = new THREE.Mesh(new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a20, roughness: .05, metalness: .9 })); s.position.set(.12, .55, 4.4); g.add(s); } // sensor ball
  for (const sx of [-1, 1]) mesh(G.box, steel, sx * .5, -.05, 5.6, .02, .12, .22, 0, 0, 0, g); // angle-of-attack vanes
  /* bubble canopy with a gold tint, frame bows, seat and instrument coaming */
  { const cg = new THREE.SphereGeometry(1, 32, 16, 0, TAU, 0, Math.PI / 2); const c = add(cg, glass, 0, .78, 2.75); c.scale.set(.6, .62, 1.95); c.renderOrder = 2; c.castShadow = false;
    const bow = new THREE.TorusGeometry(1, .04, 6, 24, Math.PI);
    for (const [z, k] of [[3.75, .55], [2.55, 1]]) { const b = new THREE.Mesh(bow, dark); b.position.set(0, .78, z); b.scale.set(.6 * k + .02, .62 * k + .02, 1); g.add(b); }
    const rail = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 30, Math.PI), dark); rail.rotation.set(0, Math.PI / 2, 0); rail.position.set(0, .78, 2.75); rail.scale.set(1.95, .64, 1); g.add(rail);
    mesh(G.box, dark, 0, .95, 2.2, .42, .5, .25, 0, 0, 0, g); mesh(G.box, matC(0x3a3226), 0, 1.15, 2.15, .3, .22, .18, 0, 0, 0, g); mesh(G.box, matC(0xd0c040), 0, 1.0, 2.33, .2, .12, .02, 0, 0, 0, g);
    mesh(G.box, dark, 0, .82, 3.5, .7, .14, .5, 0, 0, 0, g); mesh(G.box, matC(0x5ad88a, { emissive: 0x2a8050 }), 0, .92, 3.62, .26, .2, .01, -.5, 0, 0, g); // coaming and head-up display glass
  }
  /* dorsal spine running back from the canopy */
  add(jgLoft([[1.2, .01, .01, .01, .7, 2], [.6, .32, .28, .05, .78, 2], [-1.6, .42, .3, .05, .8, 2], [-3.2, .36, .22, .05, .76, 2], [-4.1, .02, .02, .02, .72, 2]], 20), skin);
  /* side intakes: D-shaped ducts with splitter plates; the throats fade into darkness rather than a flat black disc */
  for (const sx of [-1, 1]) {
    const duct = new THREE.Mesh(jgLoft([[2.5, .44, .5, .5, 0, 3.4], [1.6, .48, .54, .54, 0, 3.4], [.2, .42, .5, .5, .02, 3], [-1.2, .2, .3, .3, .05, 2.5]], 24), skin); duct.position.set(sx * 1.2, -.12, 0); duct.castShadow = true; g.add(duct);
    const th = new THREE.Mesh(jgLoft([[2.46, .4, .46, .46, 0, 3.4], [1.6, .3, .36, .36, 0, 3], [.9, .02, .02, .02, 0, 2]], 20, { inside: true }), matC(0x16181a, { roughness: .9 })); th.position.set(sx * 1.2, -.12, 0); g.add(th);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1, .035, 6, 28), dark); lip.scale.set(.44, .5, 1); lip.position.set(sx * 1.2, -.12, 2.5); g.add(lip);
    mesh(G.box, skinF, sx * .8, -.12, 2.1, .03, .9, 1.0, 0, 0, 0, g); // splitter plate
    /* leading-edge root extension */
    const l = new THREE.Mesh(jgFoil(.75, 3.6, .3, 4.6, 1.5, .03, 4, 12), skinF); l.position.set(sx * .95, -.12, 0); l.scale.x = sx; g.add(l);
  }
  /* wings: the fixed box, then hinged leading-edge flaps, flaperons inboard and ailerons outboard */
  const W = { span: 4.9, cR: 5.2, cT: .95, zR: 2.1, zT: -2.7, lefC: .45 }, wte = x => { const s = x / W.span; return lerp(W.zR, W.zT, s) - lerp(W.cR, W.cT, s); }, wle = x => lerp(W.zR, W.zT, x / W.span);
  const teYaw = Math.atan2(-(wte(W.span) - wte(0)), W.span), leYaw = Math.atan2(-(wle(W.span) - wle(0)), W.span);
  const wingBox = jgFoil(W.span, W.cR - W.lefC, W.cT - W.lefC * .4, W.zR - W.lefC, W.zT - W.lefC * .4, .055);
  const marks = tex(64, 64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.fillStyle = '#c8202f'; c.fillRect(26, 4, 12, 56); c.fillRect(4, 26, 56, 12); });
  const markM = new THREE.MeshStandardMaterial({ map: marks, roughness: .6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 });
  const lights = [];
  for (const sx of [-1, 1]) {
    const wg = new THREE.Group(); wg.position.set(sx * 1.25, -.2, 0); wg.scale.x = sx; wg.rotation.z = sx * .035; g.add(wg);
    add(wingBox, skinF, 0, 0, 0, wg);
    /* leading-edge flap: one long hinged strip along the front of the wing */
    { const len = Math.hypot(W.span * .92, wle(W.span * .92) - wle(.1)), p = jgHinge(wg, .1, 0, wle(.1) - W.lefC, leYaw);
      add(jgFoil(len, W.lefC, W.lefC * .45, W.lefC, W.lefC * .45, .09, 6, 8), skinF, 0, 0, 0, p); cs.lef.push({ p, sx }); }
    /* flaperon (inboard) and aileron (outboard) on the trailing edge */
    for (const [x0, x1, c, list] of [[.15, 2.3, .62, cs.flap], [2.4, 4.75, .5, cs.ail]]) {
      const len = Math.hypot(x1 - x0, wte(x1) - wte(x0)), p = jgHinge(wg, x0, 0, wte(x0), teYaw);
      add(jgFoil(len, c, c * .85, 0, 0, .07, 6, 8), skinF, 0, 0, 0, p); mesh(G.cyl, dark, len / 2, 0, 0, .05, len, .05, 0, 0, Math.PI / 2, p); list.push({ p, sx });
    }
    const mk = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), markM); mk.rotation.x = -Math.PI / 2; mk.position.set(2.45, .08, -1.9); wg.add(mk);
    const nav = new THREE.Mesh(new THREE.SphereGeometry(.09, 8, 6), new THREE.MeshBasicMaterial({ color: sx < 0 ? 0xff2020 : 0x20ff40 })); nav.position.set(4.85, .05, -2.5); wg.add(nav); lights.push(nav);
    mesh(G.box, dark, 4.97, -.05, -2.3, .28, .07, 1.8, 0, 0, 0, wg); // wingtip launch rail
  }
  /* all-moving tailplanes: each pivots on a spigot at about a third of its root chord */
  for (const sx of [-1, 1]) {
    const tg = new THREE.Group(); tg.position.set(sx * .95, -.05, 0); tg.scale.x = sx; tg.rotation.z = -.05 * sx; g.add(tg);
    const p = jgHinge(tg, 0, 0, -4.65, 0); add(jgFoil(2.55, 2.7, .95, .85, -.9, .05, 6, 12), skinF, 0, 0, 0, p); mesh(G.cyl, dark, -.05, 0, 0, .12, .25, .12, 0, 0, Math.PI / 2, p); cs.stab.push({ p, sx });
  }
  /* canted twin fins with hinged rudders and fin flashes */
  const F = { span: 2.75, cR: 2.6, cT: .75, zR: -2.45, zT: -4.85 }, fte = x => { const s = x / F.span; return lerp(F.zR, F.zT, s) - lerp(F.cR, F.cT, s); }, fYaw = Math.atan2(-(fte(F.span) - fte(0)), F.span);
  const finGeo = jgFoil(F.span, F.cR, F.cT, F.zR, F.zT, .05, 8, 12);
  const flash = tex(64, 64, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#c8202f'; c.fillRect(26, 0, 12, 64); c.fillRect(0, 26, 64, 12); });
  const flashM = new THREE.MeshStandardMaterial({ map: flash, roughness: .6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 });
  for (const sx of [-1, 1]) {
    const fg = new THREE.Group(); fg.position.set(sx * .62, .45, 0); fg.scale.x = sx; fg.rotation.z = sx * (Math.PI / 2 - .36); g.add(fg);
    add(finGeo, skinF, 0, 0, 0, fg);
    const x0 = .25, x1 = F.span, len = Math.hypot(x1 - x0, fte(x1) - fte(x0)), p = jgHinge(fg, x0, 0, fte(x0), fYaw);
    add(jgFoil(len, .58, .45, 0, 0, .07, 6, 8), skinF, 0, 0, 0, p); cs.rud.push({ p, sx });
    for (const sy of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), flashM); f.position.set(1.65, sy * .04, -4.7); f.rotation.set(sy * -Math.PI / 2, 0, 0); fg.add(f); }
    mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), F.span - .06, 0, F.zT - .25, .08, .08, .08, 0, 0, 0, fg); // fin-tip position light
    /* ventral fin under the rear fuselage */
    const vf = new THREE.Mesh(jgFoil(.75, 1.4, .7, -3.3, -3.8, .05, 4, 8), skinF); vf.position.set(sx * .55, -.6, 0); vf.scale.x = sx; vf.rotation.z = -sx * (Math.PI / 2 + .45); g.add(vf);
  }
  /* dorsal airbrake: a panel between the fins, hinged at its front edge */
  const brake = jgHinge(g, 0, .86, -3.1, 0); mesh(G.box, skinF, 0, .02, -.65, .78, .04, 1.3, 0, 0, 0, brake); mesh(G.box, dark, 0, -.02, -.65, .7, .03, 1.2, 0, 0, 0, brake); mesh(G.box, steel, 0, -.06, -.5, .06, .1, .5, 0, 0, 0, brake);
  /* engine: a fluted variable nozzle of overlapping heat-tinted petals, an inner liner that glows with the throttle,
     flame-holder rings and the turbine face deep inside */
  const nozzle = new THREE.Group(); nozzle.position.set(0, .03, -6.0); g.add(nozzle);
  const ti = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .9, side: THREE.DoubleSide });
  { const shroud = new THREE.Mesh(jgNozzleGeo(.84, .8, .35, 12), ti); nozzle.add(shroud); } // fixed outer shroud
  const petals = new THREE.Group(); petals.position.z = -.33; nozzle.add(petals);
  { const pg = new THREE.Mesh(jgNozzleGeo(.79, .52, .95, 16), ti); petals.add(pg); }
  const linerM = new THREE.MeshStandardMaterial({ color: 0x3a302a, roughness: .6, metalness: .6, emissive: 0xff5a1a, emissiveIntensity: .15, side: THREE.BackSide });
  { const lg = new THREE.CylinderGeometry(.66, .49, 2.2, 28, 1, true); lg.rotateX(Math.PI / 2); const ln = new THREE.Mesh(lg, linerM); ln.position.z = -.15; nozzle.add(ln); }
  for (const [z, r] of [[.2, .5], [.45, .36]]) { const fh = new THREE.Mesh(new THREE.TorusGeometry(r, .03, 6, 28), matC(0x5c524a, { roughness: .4, metalness: .9 })); fh.position.z = z; nozzle.add(fh); } // flame holders
  { const fan = new THREE.Group(); fan.position.z = .9; nozzle.add(fan);
    mesh(G.cyl, matC(0x47433f, { roughness: .4, metalness: .9 }), 0, 0, 0, 1.25, .05, 1.25, Math.PI / 2, 0, 0, fan);
    for (let k = 0; k < 18; k++) mesh(G.box, matC(0x6b655e, { roughness: .35, metalness: .95 }), Math.cos(k / 18 * TAU) * .33, Math.sin(k / 18 * TAU) * .33, -.04, .06, .5, .02, .35, 0, k / 18 * TAU - Math.PI / 2, fan);
    const tc = new THREE.Mesh(new THREE.ConeGeometry(.22, .7, 18).rotateX(-Math.PI / 2), matC(0x5a554f, { roughness: .35, metalness: .9 })); tc.position.z = -.35; fan.add(tc); } // turbine and tail cone
  const ab = jgAfterburner(); ab.position.set(0, .03, -7.25); g.add(ab);
  const strobe = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); strobe.position.set(0, .95, -3.0); g.add(strobe);
  /* gun port with blast plate, antennas */
  mesh(G.box, black, .55, -.15, 5.2, .12, .12, .4, 0, 0, 0, g); mesh(G.box, gun, .55, -.08, 4.9, .3, .02, .9, 0, 0, 0, g);
  mesh(G.box, dark, 0, -.86, 1.4, .04, .32, .5, -.3, 0, 0, g); mesh(G.box, dark, 0, 1.0, -1.2, .04, .3, .45, -.4, 0, 0, g);
  /* pylons and the stores the Aircraft branch has unlocked (hidden as they are used) */
  const stores = { msl: [], bomb: [], rkt: [] }, pyl = (x, y, z, l) => mesh(G.box, dark, x, y, z, .1, .3, l, 0, 0, 0, g);
  const m = !o.parked && RUN && RUN.mod ? jwMods() : {};
  for (const sx of [-1, 1]) {
    pyl(sx * 4.4, -.42, -1.6, 1.3); mesh(G.box, dark, sx * 4.4, -.6, -1.5, .08, .1, 1.1, 0, 0, 0, g); // launcher rail pyl(sx * 2.75, -.42, -.9, 1.6);
    if (m.jMslU) { for (const [x, y, z] of [[sx * 6.38, -.12, -2.3], [sx * 4.4, -.8, -1.4]]) { const s = jgMissile(1); s.position.set(x, y, z); g.add(s); stores.msl.push(s); } }
    if (m.jRktU) { const s = jgRocketPod(1); s.position.set(sx * 2.75, -.95, -.7); g.add(s); stores.rkt.push(s); }
  }
  if (m.jBombU) for (const [x, z] of [[-.55, .9], [.55, .9], [-.55, -1.3], [.55, -1.3]]) { const s = jgBomb(1); s.position.set(x, -1.1, z); g.add(s); stores.bomb.push(s); mesh(G.box, dark, x, -.85, z, .08, .2, .9, 0, 0, 0, g); }
  /* landing gear: oleo legs, torque links, twin-wall wheels, and doors; dark bays show when it is down */
  const gear = [], tyre = matC(0x141414, { roughness: .9 }), bayM = matC(0x2a2d2f, { roughness: .8 }), bays = [];
  const leg = (x, z, h, fold) => { const p = new THREE.Group(); p.position.set(x, -.62, z); g.add(p);
    mesh(G.cyl, steel, 0, -h / 2, 0, .1, h, .1, 0, 0, 0, p); mesh(G.cyl, dark, 0, -h * .3, 0, .17, h * .3, .17, 0, 0, 0, p); mesh(G.box, steel, 0, -h * .62, -.12, .05, .05, .3, .6, 0, 0, p); mesh(G.box, steel, 0, -h * .4, .1, .04, .3, .04, -.5, 0, 0, p);
    mesh(G.cyl, tyre, 0, -h, 0, .52, .26, .52, 0, 0, Math.PI / 2, p); mesh(G.cyl, steel, 0, -h, 0, .3, .28, .3, 0, 0, Math.PI / 2, p);
    mesh(G.box, skinF, x > 0 ? .3 : x < 0 ? -.3 : .25, -.25, 0, .04, .55, .9, 0, 0, 0, p); gear.push({ p, fold });
    const bay = mesh(G.box, bayM, x * .9, -.6, z, .5, .02, 1.0, 0, 0, 0, g); bays.push(bay); };
  leg(0, 4.0, 1.2, -1.5); leg(-1.3, -1.2, 1.2, 1.45); leg(1.3, -1.2, 1.2, -1.45);
  g.traverse(o => { if (o.isMesh && !o.material.transparent && !o.material.isShaderMaterial) o.castShadow = true; });
  g.userData = { glass, skins: [skin, skinF], ab, abM: { opacity: 0 }, abM2: { opacity: 0 }, gear, bombs: [], lights, strobe, gearK: 1, stores, hd: true, cs, brake, petals, linerM, bays,
    burn: (k, t) => jgBurn(g, k, t) };
  g.scale.setScalar(.95);
  return g;
}
/* engine and afterburner state: k is 0 (idle) to 1 (full afterburner) as setBurner gives it */
function jgBurn(j, k, t) {
  const u = j.userData, ab = u.ab, d = ab.userData, thr = JF.on && JF.m === j ? JF.thr : k;
  u.linerM.emissiveIntensity = .01 + thr * .1 + k * .9; // the liner glows hotter with the throttle
  u.petals.scale.set(.9 + k * .16, .9 + k * .16, 1); // the nozzle opens up in afterburner
  ab.visible = k > .02;
  if (!ab.visible) return;
  const fl = .9 + .1 * Math.sin(t * 53) * Math.sin(t * 31), kk = clamp(k, 0, 1);
  for (const m of d.mats) { m.uniforms.t.value = t; m.uniforms.k.value = kk * fl; }
  ab.scale.set(.9 + kk * .2, .9 + kk * .2, .55 + kk * .45);
  d.diam.forEach((s, i) => { const a = kk * (1 - i * .2) * (.75 + .25 * Math.sin(t * 40 + i * 2)); s.material.opacity = a; const sz = (.5 - i * .07) * (.8 + kk * .4); s.scale.set(sz, sz, 1); s.visible = kk > .45; });
  d.glow.material.opacity = .12 + kk * .25; d.glow.scale.setScalar(1.0 + kk * .7);
}
/* wingtip vortices: under a hard pull or a fast roll, thin wisps of vapour stream back from both wingtips */
const JG_TIPS = [new THREE.Vector3(6.15, -.05, -3.0), new THREE.Vector3(-6.15, -.05, -3.0)], _jgT = new THREE.Vector3();
function jgVortex(j, dt) {
  const load = Math.abs(JF.rate.x) * 1.1 + Math.abs(JF.rate.z) * .35 + Math.abs(JF.rate.y) * .4, k = clamp((load - .55) / 1.1, 0, 1);
  if (k <= 0 || JF.vel.length() < 45) return;
  const n = clamp(Math.ceil(JF.vel.length() * jfPaceNow() * dt / .5), 1, MOBILE ? 3 : 6); // close the gaps at any frame rate
  for (const tip of JG_TIPS) for (let i = 0; i < n; i++) {
    const p = j.localToWorld(_jgT.copy(tip)); p.addScaledVector(JF.vel, -jfPaceNow() * dt * i / n); // fill the gap the jet covered this frame
    FX.add(p.x, p.y, p.z, rr(-.3, .3), rr(-.3, .3), rr(-.3, .3), .35 + k * .45, .12, .55 + k * .5, .96, .97, 1, .18 + k * .3, 1.5, 0);
  }
}
/* control surfaces follow the pilot's (eased) stick, rudder, throttle and the gear */
function jgSurfaces(j, S, dt) {
  const u = j.userData; if (!u.cs) return;
  const c = u.cs, r = clamp(S.r, -1, 1), p = clamp(S.p, -1, 1), y = clamp(S.y, -1, 1), gk = u.gearK || 0, k = 1 - Math.exp(-dt * 14);
  const go = (q, v) => { q.p.rotation.x += (v - q.p.rotation.x) * k; };
  for (const q of c.ail) go(q, -q.sx * .38 * r);                    // roll right: left aileron down, right aileron up
  for (const q of c.flap) go(q, -.5 * gk - .12 * p - q.sx * .14 * r); // flaperons: down for take-off, help pitch and roll
  for (const q of c.lef) go(q, .35 * gk + .12 * Math.max(0, p));     // leading-edge flaps droop slow and in hard pulls
  for (const q of c.stab) go(q, .3 * p - q.sx * .12 * r);            // tailplanes: leading edge down to pull up, split for roll
  for (const q of c.rud) go(q, -q.sx * .42 * y);                     // both rudders swing toward the turn
  const brakeOn = JF_KEYS.has('ControlLeft') || JF_KEYS.has('ControlRight') || (JF.thr < .2 && JF.ph === 'fly');
  u.brake.rotation.x += ((brakeOn ? -.85 : 0) - u.brake.rotation.x) * (1 - Math.exp(-dt * 4));
  for (const b of u.bays) b.visible = gk > .05;
}
/* points on the airframe (model space) tested for collisions: nose, canopy, wingtips, both fins, tailplanes, belly, nozzle */
const JG_HULL = [[0, -.08, 7.4], [0, 1.4, 2.6], [6.1, -.05, -3.4], [-6.1, -.05, -3.4], [3.4, -.15, -.6], [-3.4, -.15, -3.4], [3.4, -.15, -3.4], [-3.4, -.15, -.6],
  [1.55, 2.9, -4.9], [-1.55, 2.9, -4.9], [3.5, -.1, -5.4], [-3.5, -.1, -5.4], [0, -1.0, 0], [0, -1.0, 3.5], [0, .03, -6.9], [1.3, -.6, 1.5], [-1.3, -.6, 1.5]].map(a => new THREE.Vector3(...a));

/* ---------- the world beyond the play area: farmland, chalk cliffs and open sea out to the horizon ---------- */
let JG_WORLD = null;
function jgFarEdge(x) { return x < -450 ? edgeZ(-450) : x > 450 ? edgeZ(450) - (x - 450) * .15 : edgeZ(x); }
function jgNoise(x, z) { return Math.sin(x * .05) * Math.cos(z * .04) * 2.2 + Math.sin(x * .013 + z * .02) * 3; }
function jgLandH(x, z) {
  const ez = jgFarEdge(x), v = clamp((z + 260) / (ez + 260), 0, 1), out = Math.max(Math.abs(x) - 260, -260 - z, 0);
  const big = (Math.sin(x * .006 + 1.3) * Math.cos(z * .007) * 14 + Math.sin(x * .0023 - z * .003) * 10 + 9) * smoothF(out, 0, 220);
  return CLIFF + (jgNoise(x, z) + big) * (1 - v) * (1 - flatAt(x, z));
}
/* open water out to where the boats now start, with the French coast pushed back behind it while flying */
let JG_FRANCE = null, JG_FARSEA = null;
function jgFarSea(on) {
  if (!JG_FRANCE) scene.traverse(o => { if (!JG_FRANCE && o.isMesh && o.geometry && o.geometry.type === 'ShapeGeometry' && o.material && o.material.isMeshBasicMaterial && o.position.z > 600) JG_FRANCE = o; });
  if (!JG_FARSEA) { const g = new THREE.PlaneGeometry(4000, 1400, 1, 1); g.rotateX(-Math.PI / 2); JG_FARSEA = new THREE.Mesh(g, std({ color: 0x1d4f63, roughness: .3, metalness: .05 })); JG_FARSEA.position.set(0, -.25, 650 + 700); JG_FARSEA.userData.jgSea = true; scene.add(JG_FARSEA); }
  JG_FARSEA.position.y = typeof S6 !== 'undefined' && S6 && S6.on ? -2.2 : -.25;
  JG_FARSEA.visible = on; if (JG_FRANCE) { if (JG_FRANCE.userData.z0 == null) { JG_FRANCE.userData.z0 = JG_FRANCE.position.z; JG_FRANCE.userData.s0 = JG_FRANCE.scale.clone(); } JG_FRANCE.position.z = on ? Math.max(1500, JG_FRANCE.userData.z0) : JG_FRANCE.userData.z0; JG_FRANCE.scale.copy(JG_FRANCE.userData.s0); }
}
let JG_SKY = null;
/* the sky dome is 1200 m round the origin, and the camera only draws 1500 m: out at the edges of the play area the far side of
   the dome fell outside that range and showed as black shapes. While flying, the dome rides with the camera instead. */
function jgSkyFollow(on) {
  if (!JG_SKY) scene.traverse(o => { if (!JG_SKY && o.isMesh && o.material && o.material.isShaderMaterial && o.geometry && o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius >= 1000) JG_SKY = o; });
  if (JG_SKY) { if (on) JG_SKY.position.copy(camera.position); else JG_SKY.position.set(0, 0, 0); }
}
function jgWorld() {
  if (JG_WORLD) return;
  JG_WORLD = new THREE.Group(); scene.add(JG_WORLD);
  /* farmland: a 10 m grid from the horizon in to the coast, leaving a hole where the detailed clifftop already is */
  { const S = 10, X0 = -1500, X1 = 1500, Z0 = -1500, Z1 = 460, NX = (X1 - X0) / S, NZ = (Z1 - Z0) / S, pos = [], col = [], uv = [], idx = [], c = new THREE.Color();
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = X0 + i * S; let z = Z0 + j * S; const ez = jgFarEdge(x); if (z > ez) z = ez;
      pos.push(x, jgLandH(x, z), z); uv.push(x / 9, z / 9);
      const cell = Math.sin(Math.floor(x / 70) * 12.9898 + Math.floor((z + x * .3) / 55) * 78.233) * 43758.5453, f = cell - Math.floor(cell); // patchwork of fields
      c.setHSL(.2 + f * .09 + rr(-.01, .01), .3 + f * .15, .42 + f * .14 + rr(-.03, .03)); if (f > .86) c.setHSL(.13, .4, .6); // the odd stubble field
      c.convertSRGBToLinear(); col.push(c.r, c.g, c.b);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const x0 = X0 + i * S, z0 = Z0 + j * S; if (x0 >= -260 && x0 + S <= 260 && z0 >= -260) continue; // the hand-built clifftop covers this
      if (z0 > jgFarEdge(x0) && z0 > jgFarEdge(x0 + S)) continue;
      const a = j * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, d, b, b, d, e);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, std({ map: TX.grass, color: 0xd2dcc4, vertexColors: true, roughness: .95 })); m.receiveShadow = true; JG_WORLD.add(m);
    /* hedgerow trees dotted over the far fields */
    const tg = new THREE.SphereGeometry(1, 8, 6), tm = std({ color: 0x56763a, roughness: 1 }), N = MOBILE ? 600 : 1600, inst = new THREE.InstancedMesh(tg, tm, N);
    let n = 0; for (let k = 0; k < N * 4 && n < N; k++) {
      let x = rr(-1300, 1300), z = rr(-1300, 400);
      if (k % 5 < 3) x = Math.round(x / 70) * 70 + rr(-2, 2); // most stand in hedgerows along the field edges
      if ((Math.abs(x) < 275 && z > -275) || z > jgFarEdge(x) - 25) continue; const s = rr(2.5, 5);
      _m4.compose(_v.set(x, jgLandH(x, z) + s * .45, z), _q.setFromEuler(_e.set(0, rr(0, 6), 0)), _s.set(s * rr(.9, 1.4), s * rr(.7, 1), s * rr(.9, 1.4))); inst.setMatrixAt(n++, _m4); }
    inst.count = n; inst.userData.jgTrees = true; JG_WORLD.add(inst);
  }
  /* chalk cliffs carrying on past each end of the hand-built ones */
  for (const [A, B] of [[-1500, -258], [258, 1500]]) {
    const NX = Math.round((B - A) / 3), NY = 8, pos = [], col = [], uv = [], idx = [], c = new THREE.Color();
    for (let k = 0; k <= NY; k++) for (let i = 0; i <= NX; i++) {
      const x = lerp(A, B, i / NX), t = k / NY, y = lerp(-2, CLIFF, t), ez = jgFarEdge(x), gul = Math.sin(x * .7 + Math.sin(x * .23) * 3) * .55;
      pos.push(x, y, ez + (1 - t) * (1.6 + Math.sin(x * .11) * .8) + (k < NY ? gul * (.4 + (1 - t) * .6) : 0)); uv.push(x / 12, y / 12);
      const band = Math.sin(y * 1.9 + Math.sin(x * .05) * 1.5); c.setRGB(.95, .94, .9); if (band > .9) c.setRGB(.55, .55, .53); else if (band > .75) c.setRGB(.82, .81, .77);
      if (y < 1.4) c.lerp(new THREE.Color(0x5d6a4c), clamp((1.4 - y) / 2.5, 0, .8)); if (k === NY) c.lerp(new THREE.Color(0x7f9a5a), .9); col.push(c.r, c.g, c.b);
    }
    for (let k = 0; k < NY; k++) for (let i = 0; i < NX; i++) { const a = k * (NX + 1) + i, b = a + 1, d = a + NX + 1, e = d + 1; idx.push(a, b, d, b, e, d); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
    const m = new THREE.Mesh(g, std({ map: TX.chalk, vertexColors: true, roughness: .97, flatShading: true, side: THREE.DoubleSide })); JG_WORLD.add(m);
  }
  /* open sea to the horizon, just under the animated water */
  { const g = new THREE.PlaneGeometry(4000, 4000, 1, 1); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, std({ color: 0x1d4f63, roughness: .3, metalness: .05 })); m.position.set(0, -.9, 0); m.receiveShadow = true; m.userData.jgSea = true; JG_WORLD.add(m); }
}

/* ---------- collision: a top-down height map of everything standing on the ground, made once per sortie ---------- */
const JG_HM_SPAN = 900, JG_HM_RES = 1.25, JG_HM_CX = 0, JG_HM_CZ = 40, JG_HM_Y0 = -20, JG_HM_RANGE = 256;
const JG_HM_MAT = new THREE.ShaderMaterial({
  vertexShader: 'varying float vY;\nvoid main(){ vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n vec4 w = modelMatrix * p; vY = w.y; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: 'varying float vY; uniform float y0, rg;\nvoid main(){ float v = clamp((vY - y0) / rg, 0.0, 1.0) * 65535.0; float hi = floor(v / 256.0); gl_FragColor = vec4(hi / 255.0, (v - hi * 256.0) / 255.0, 1.0, 1.0); }',
  uniforms: { y0: { value: JG_HM_Y0 }, rg: { value: JG_HM_RANGE } }, side: THREE.DoubleSide
});
let JG_HM = null;
function jgHeights() {
  const n = Math.round(JG_HM_SPAN / JG_HM_RES), h = JG_HM_SPAN / 2;
  const cam = new THREE.OrthographicCamera(-h, h, h, -h, .1, 800); cam.position.set(JG_HM_CX, 500, JG_HM_CZ); cam.up.set(0, 0, -1); cam.lookAt(JG_HM_CX, 0, JG_HM_CZ); cam.updateMatrixWorld();
  /* leave out anything that moves or isn't solid: boats, birds, effects, other aircraft, the sky, clouds, glass and flags */
  const moving = new Set(); for (const b of boats) if (b.g) moving.add(b.g);
  for (const q of GULLS) moving.add(q); for (const q of SUPS) moving.add(q.m); for (const q of PROJ) moving.add(q.m); if (JF.m) moving.add(JF.m);
  const hid = [], s6v = SEA.m.visible; SEA.m.visible = true; // the sea counts as ground, whichever one is showing
  scene.traverse(o => { if (!o.visible) return;
    let skip = moving.has(o) || o.isPoints || o.isLine || o.isSprite || o.userData.jgSea;
    if (!skip && o.isMesh) { const mt = o.material; if (!mt || mt.transparent || mt.wireframe || mt.isShaderMaterial || mt.isMeshBasicMaterial) skip = true; }
    if (skip) { o.visible = false; hid.push(o); } });
  const rt = new THREE.WebGLRenderTarget(n, n), ov = scene.overrideMaterial, cc = renderer.getClearColor(new THREE.Color()), ca = renderer.getClearAlpha(), sh = renderer.shadowMap.autoUpdate, fog = scene.fog, bg = scene.background;
  renderer.shadowMap.autoUpdate = false; scene.overrideMaterial = JG_HM_MAT; scene.fog = null; scene.background = null;
  renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, cam);
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); renderer.shadowMap.autoUpdate = sh; scene.overrideMaterial = ov; scene.fog = fog; scene.background = bg;
  for (const o of hid) o.visible = true; SEA.m.visible = s6v;
  const px = new Uint8Array(n * n * 4); renderer.readRenderTargetPixels(rt, 0, 0, n, n, px); rt.dispose();
  const H = new Float32Array(n * n);
  for (let i = 0; i < n * n; i++) H[i] = px[i * 4 + 2] ? JG_HM_Y0 + (px[i * 4] * 256 + px[i * 4 + 1]) / 65535 * JG_HM_RANGE : -50;
  JG_HM = { H, n, x0: JG_HM_CX - h, z0: JG_HM_CZ - h };
}
function jgGroundAt(x, z) {
  const M = JG_HM; let y = -50;
  if (M) { const c = Math.floor((x - M.x0) / JG_HM_RES), r = Math.floor((M.z0 + JG_HM_SPAN - z) / JG_HM_RES); if (c >= 0 && r >= 0 && c < M.n && r < M.n) y = M.H[r * M.n + c]; else y = z < jgFarEdge(x) ? jgLandH(x, z) : -50; }
  return Math.max(y, z < edgeZ(x) && Math.abs(x) < 260 ? CLIFF - 6 : .35); // never below the sea, wherever the map has a gap
}
const _jgP = new THREE.Vector3();
/* every hull point is checked against the ground and buildings, and against any boat it passes through */
function jgCollide() {
  const j = JF.m; j.updateMatrixWorld();
  for (const q of (JF.hull || JG_HULL)) {
    const p = _jgP.copy(q).applyMatrix4(j.matrixWorld);
    if (p.y < jgGroundAt(p.x, p.z) + .1) return p.clone();
    if (p.y < 5) for (const b of boats) if ((b.state === 'go' || b.state === 'retreat' || b.state === 'cross') && Math.hypot(b.x - p.x, b.z - p.z) < b.r * .8) { b.damage(9999, 'main'); return p.clone(); }
  }
  return null;
}

/* ---------- jet weapons: cannon always, plus whichever stores the Aircraft branch has unlocked; one armed at a time ---------- */
const JW = { gun: { n: 'Cannon', k: '1' }, msl: { n: 'Missiles', k: '2' }, bomb: { n: 'Bombs', k: '3' }, rkt: { n: 'Rockets', k: '4' } };
function jwMods() { const m = Object.assign({}, RUN.mod || {}); if (typeof DEV !== 'undefined' && DEV.on) { m.jMslU = m.jBombU = m.jRktU = 1; } return m; } // dev mode: every jet weapon
function jwList() { const m = jwMods(); return ['gun'].concat(m.jMslU ? ['msl'] : [], m.jBombU && JF.kind !== 'heli' ? ['bomb'] : [], m.jRktU ? ['rkt'] : []); }
function jwArm() {
  const m = RUN.mod || {};
  JF.ammo = { gun: Infinity, msl: 4 + (m.jMslN || 0), bomb: 4 + (m.jBombN || 0), rkt: 3 + (m.jRktN || 0) };
  JF.ammo0 = Object.assign({}, JF.ammo); JF.wsel = 'gun'; JF.wcd = 0; JF.ord = []; JF.wasFiring = false; JF.ripple = 0;
}
function jwSelect(k) { const L = jwList(); if (!L.includes(k)) return; if (JF.wsel !== k) { JF.wsel = k; try { AU.ui(); } catch (e) { } jfMsg(JW[k].n + (k === 'gun' ? '' : ' · ' + JF.ammo[k] + ' left'), 1.2); } jwHud(); }
function jwCycle() { const L = jwList(), i = L.indexOf(JF.wsel); jwSelect(L[(i + 1) % L.length]); }
addEventListener('keydown', e => {
  if (!JF.on || JF.kind === 'ship' || JF.kind === 'sub' || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return;
  const map = { Digit1: 'gun', Digit2: 'msl', Digit3: 'bomb', Digit4: 'rkt' };
  if (map[e.code]) { jwSelect(map[e.code]); e.preventDefault(); e.stopImmediatePropagation(); }
  else if (e.code === 'KeyR') { jwCycle(); e.preventDefault(); }
}, true);
function jwHideStore(k) { // the visible stores run down in step with what is left
  const s = JF.m && JF.m.userData.stores && JF.m.userData.stores[k]; if (!s || !s.length) return;
  const vis = Math.ceil(s.length * JF.ammo[k] / JF.ammo0[k]); s.forEach((o, i) => o.visible = i < vis);
}
function jwTarget(P, fwd, maxAng) { // the boat closest to the gunsight line
  let best = null, ba = maxAng;
  for (const b of boats) { if (b.gold || (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross')) continue; /* missiles never lock on to the golden dinghy */ const d = _jfV.set(b.x - P.x, 1 - P.y, b.z - P.z), L = d.length(); if (L > 700) continue; const a = Math.acos(clamp(d.dot(fwd) / L, -1, 1)); if (a < ba) { ba = a; best = b; } }
  return best;
}
/* the jet's weapons point down its nose; the helicopter's follow the sight line */
function jwAimDir(from) { return JF.kind === 'heli' ? _jfF.copy(JF.camL).sub(from).normalize() : _jfF.set(0, 0, 1).applyQuaternion(JF.q); }
function jwFire() {
  const k = JF.wsel, j = JF.m, m = RUN.mod || {}, fwd = jwAimDir(JF.m.position).clone(), P = j.position, pace = jfPaceNow();
  if (!(JF.ammo[k] > 0)) { jfMsg(JW[k].n + ' empty · press 1 for the cannon', 1.4); return; }
  const PP = typeof pilotPow === 'function' && pilotPow(); // V4: flown by you, the jet's weapons match a hired pilot's
  if (k === 'msl') {
    JF.ammo.msl--; JF.wcd = .55; const side = JF.ammo.msl % 2 ? 1 : -1, o = j.localToWorld(JF.hard ? new THREE.Vector3(...JF.hard.msl[side > 0 ? 0 : 1]) : new THREE.Vector3(side * 4.4, -.7, -1.4)), mm = jgMissile(1.1); mm.position.copy(o); scene.add(mm);
    const tgt = jwTarget(P, fwd, .5);
    JF.ord.push({ k: 'msl', m: mm, v: fwd.clone().multiplyScalar(JF.vel.length() * pace + 20), tgt, t: 0, life: 6, dmg: (PP ? CREW_JET.mslDmg : 230) * (1 + (m.jMslDmg || 0)), rad: PP ? CREW_JET.mslRad : 6 });
    jwHideStore('msl'); try { AU.noise(1.2, 'bandpass', 1200, .25, .3); } catch (e) { }
    jfMsg(tgt ? 'Missile away · locked' : 'Missile away · no lock', 1);
  } else if (k === 'bomb') {
    JF.ammo.bomb--; JF.wcd = .35; const o = j.localToWorld(new THREE.Vector3((JF.ammo.bomb % 2 ? .55 : -.55), -1.3, JF.ammo.bomb > 1 ? .9 : -1.3)), bm = jgBomb(1.1); bm.position.copy(o); scene.add(bm);
    JF.ord.push({ k: 'bomb', m: bm, v: JF.vel.clone().multiplyScalar(pace).add(new THREE.Vector3(0, -2, 0)), t: 0, life: 12, dmg: PP ? CREW_JET.bombDmg : 260, rad: (PP ? CREW_JET.bombRad : 10) * (1 + (m.jBombBlast || 0)), cl: !!m.jBombCl });
    jwHideStore('bomb'); try { AU.tone(300, 160, .25, .06, 'sine'); } catch (e) { }
  } else if (k === 'rkt') {
    JF.ammo.rkt--; JF.wcd = 1.1; JF.ripple = 6;
    jwHideStore('rkt');
  }
  jwHud();
}
function jwRocket() {
  const j = JF.m, m = RUN.mod || {}, side = JF.ripple % 2 ? 1 : -1, o = j.localToWorld(JF.hard ? new THREE.Vector3(...JF.hard.rkt[side > 0 ? 0 : 1]) : new THREE.Vector3(side * 2.75, -.95, .2)), fwd = jwAimDir(o);
  const r = jgRocket(); r.position.copy(o); scene.add(r);
  const v = fwd.clone().multiplyScalar(320).addScaledVector(JF.vel, jfPaceNow()); v.x += rr(-5, 5); v.y += rr(-5, 5); v.z += rr(-5, 5);
  JF.ord.push({ k: 'rkt', m: r, v, t: 0, life: 3, dmg: 75 * (typeof pilotPow === 'function' && pilotPow() && JF.kind !== 'heli' ? 1.8 : 1) * (1 + (m.jRktDmg || 0)), rad: 4.5 });
  FXA.add(o.x, o.y, o.z, 0, 0, 0, .08, 1.6, .7, 1, .7, .3, 1, 0, 0); try { AU.noise(.4, 'bandpass', 1600, .15, .1); } catch (e) { }
}
function jwBoom(o, x, y, z) {
  const land = z < edgeZ(x);
  JF.byAir = true; try { explode(x, z, o.rad, o.dmg, false, 'main', land ? y : undefined); } finally { JF.byAir = false; } // hits from the aircraft's own weapons start the fuel clock
  CAM.shake = Math.max(CAM.shake, o.k === 'bomb' ? .5 : .25); try { AU.boom(o.k === 'bomb' ? 1.6 : 1); } catch (e) { }
}
function jwTick(dt) {
  JF.wcd -= dt;
  const firing = GAME.firing && JF.ph === 'fly';
  if (JF.wsel !== 'gun' && firing && JF.wcd <= 0 && (!JF.wasFiring || JF.wsel === 'bomb' || JF.wsel === 'msl')) jwFire();
  JF.wasFiring = firing;
  if (JF.ripple > 0 && JF.ph === 'fly') { JF.rcd = (JF.rcd || 0) - dt; if (JF.rcd <= 0) { JF.rcd = .07; JF.ripple--; jwRocket(); } }
  for (let i = JF.ord.length - 1; i >= 0; i--) {
    const o = JF.ord[i], p = o.m.position, p0 = p.clone(); o.t += dt; o.life -= dt; let done = o.life <= 0;
    if (o.k === 'msl') { // boost, then proportional steering onto the locked boat
      const sp = Math.min(240, o.v.length() + 160 * dt);
      if (o.tgt && (o.tgt.state === 'go' || o.tgt.state === 'retreat' || o.tgt.state === 'cross') && o.t > .25) { const want = _jfA.set(o.tgt.x - p.x, 1 - p.y, o.tgt.z - p.z).normalize().multiplyScalar(sp); o.v.lerp(want, Math.min(1, dt * 4)); }
      else if (o.t < .25) o.v.y -= 9.8 * dt;
      o.v.setLength(sp); if (R() < .9) FX.add(p.x, p.y, p.z, 0, 0, 0, .9, .5, 1.4, .9, .9, .9, .3, 0, 0);
    } else if (o.k === 'bomb') { o.v.y -= 9.8 * dt; o.v.multiplyScalar(1 - .03 * dt);
      if (o.cl && !o.split && p.y < jgGroundAt(p.x, p.z) + 22 && o.t > .6) { o.split = true; done = true; // cluster: six bomblets fan out
        for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, b = jgBomb(.45); b.position.copy(p); scene.add(b); JF.ord.push({ k: 'bomb', m: b, v: o.v.clone().add(new THREE.Vector3(Math.cos(a) * 9, 0, Math.sin(a) * 9)), t: 1, life: 8, dmg: o.dmg * .45, rad: o.rad * .6 }); }
        FXA.add(p.x, p.y, p.z, 0, 0, 0, .3, 3, 1, 1, .8, .4, 1, 0, 0); }
    } else o.v.y -= 9.8 * dt * .2;
    p.addScaledVector(o.v, dt); o.m.lookAt(_jfV.copy(p).add(o.v));
    if (!done && o.k !== 'bomb') for (const b of boats) { if (b.state !== 'go' && b.state !== 'retreat' && b.state !== 'cross') continue; if (Math.hypot(b.x - p.x, b.z - p.z) < b.r * .8 + 1 && p.y < 4) { jwBoom(o, p.x, p.y, p.z); done = true; break; } }
    if (!done) { const gy = jgGroundAt(p.x, p.z); if (p.y <= gy) { jwBoom(o, p.x, gy, p.z); done = true; } }
    if (done || o.life <= 0) { scene.remove(o.m); JF.ord.splice(i, 1); }
  }
}
/* where a bomb dropped now would land: the pipper drawn on the HUD */
function jwBombPoint() {
  const p = JF.m.position.clone(), v = JF.vel.clone().multiplyScalar(jfPaceNow()); v.y -= 2;
  for (let t = 0; t < 12; t += .05) { v.y -= 9.8 * .05; v.multiplyScalar(1 - .03 * .05); p.addScaledVector(v, .05); if (p.y <= jgGroundAt(p.x, p.z)) return p; }
  return null;
}
function jwHud() {
  const e = document.getElementById('jfHud'); if (!e) return;
  let w = e.querySelector('.jfWpn');
  if (!w) { w = document.createElement('div'); w.className = 'jfWpn'; e.appendChild(w); w.addEventListener('pointerdown', ev => { ev.stopPropagation(); ev.preventDefault(); const b = ev.target.closest('[data-w]'); if (b) jwSelect(b.dataset.w); else jwCycle(); }); }
  w.innerHTML = jwList().map(k => `<b data-w="${k}" class="${JF.wsel === k ? 'on' : ''}${k !== 'gun' && !(JF.ammo[k] > 0) ? ' out' : ''}"><i>${typeof PAD !== 'undefined' && PAD.ui ? xg(PAD_WDIR[k] || 'DP') : JW[k].k}</i>${JW[k].n}<em>${k === 'gun' ? '∞' : JF.ammo[k]}</em></b>`).join('');
}
/* the sight changes with the armed weapon, in both aircraft and both views: a gun ring with a centre dot, a rocket
   triangle, a wide missile seeker circle with a lock box over the boat the missile will chase, and for bombs a small
   boresight cross joined by a fall line to the impact pipper */
function jwHudTick() {
  const e = document.getElementById('jfHud'); if (!e) return;
  const pip = e.querySelector('.jfPip'); if (pip) pip.className = 'jfPip w-' + (JF.wsel || 'gun');
  let lk = e.querySelector('.jfLock'); if (!lk) { lk = document.createElement('div'); lk.className = 'jfLock'; lk.innerHTML = '<b>LOCK</b>'; e.appendChild(lk); }
  let fl = e.querySelector('.jfFall'); if (!fl) { fl = document.createElement('div'); fl.className = 'jfFall'; e.appendChild(fl); }
  lk.style.display = 'none'; fl.style.display = 'none';
  if (JF.ph === 'fly' && JF.wsel === 'msl' && JF.m) {
    const P = JF.m.position, f = jwAimDir(P).clone(), b = jwTarget(P, f, .5);
    if (b) { const q = new THREE.Vector3(b.x, (b.y || 0) + 1, b.z).project(camera); if (q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) { lk.style.display = ''; lk.style.left = ((q.x + 1) / 2 * 100) + '%'; lk.style.top = ((1 - q.y) / 2 * 100) + '%'; if (JF.lockB !== b) { JF.lockB = b; try { AU.tone(1200, 1400, .06, .05, 'square'); } catch (_) { } } } }
    else JF.lockB = null;
  }
  let bp = e.querySelector('.jfBomb'); if (!bp) { bp = document.createElement('div'); bp.className = 'jfBomb'; e.appendChild(bp); }
  const show = JF.ph === 'fly' && JF.wsel === 'bomb';
  if (show) { const q = jwBombPoint(); if (q) { q.project(camera); if (q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) { bp.style.display = ''; const X = (q.x + 1) / 2 * innerWidth, Y = (1 - q.y) / 2 * innerHeight; bp.style.left = X + 'px'; bp.style.top = Y + 'px';
      if (pip) { const r = pip.getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, L = Math.hypot(X - x0, Y - y0); fl.style.display = ''; fl.style.left = x0 + 'px'; fl.style.top = y0 + 'px'; fl.style.width = L + 'px'; fl.style.transform = `rotate(${Math.atan2(Y - y0, X - x0)}rad)`; }
      return; } } }
  bp.style.display = 'none';
}
function jwClear() { if (JF.ord) for (const o of JF.ord) scene.remove(o.m); JF.ord = []; }

Object.assign(window.REFORT, { renderer, makeJetHD, jgGroundAt, jgCollide, jgSurfaces, jgBurn, setGear, jwTarget });

/* the airfield's parked and waiting jets were built before the detailed airframe existed: swap them in now */
function jgAirfieldHD() {
  const swap = (old, parent) => { const j = makeJetHD(0x8a949e, { parked: true }); j.position.copy(old.position); j.quaternion.copy(old.quaternion); j.scale.multiplyScalar(old.scale.x / .95); j.visible = old.visible; setGear(j, 1); parent.add(j); parent.remove(old); return j; };
  AIRF.jets = AIRF.jets.map(o => swap(o, o.parent || scene));
  /* the detailed jets are full size: give them a hardstanding of their own, side by side with a wingspan of clear space */
  AIRF.hold = [[-13.5, 53.5], [-13.5, 68.5]];
  AIRF.jets.forEach((j, i) => { const p = AIRF.L(AIRF.hold[i][0], AIRF.hold[i][1]); j.position.x = p.x; j.position.z = p.z; });
  { const c = AIRF.L(-13, 61), pad = new THREE.Mesh(new THREE.BoxGeometry(19, .06, 30), new THREE.MeshStandardMaterial({ color: 0x8d8b84, roughness: .92 }));
    pad.position.set(c.x, CLIFF + .025, c.z); pad.rotation.y = AF.ry; pad.receiveShadow = true; scene.add(pad);
    for (const z of [53.5, 68.5]) { const q = AIRF.L(-13.5, z), ln = new THREE.Mesh(new THREE.BoxGeometry(14, .02, .25), new THREE.MeshBasicMaterial({ color: 0xe8c547 })); ln.position.set(q.x, CLIFF + .06, q.z); ln.rotation.y = AF.ry + Math.PI / 2; scene.add(ln); } } // lead-in lines
  if (AIRF.parked) AIRF.parked = AIRF.parked.map(o => swap(o, o.parent));
}
try { jgAirfieldHD(); } catch (e) { console.warn('airfield jets', e); }
/* the jets parked on the airfield never move a part, so each is baked down to a handful of meshes */
try { if (typeof bakeStatic === 'function') for (const j of AIRF.jets.concat(AIRF.parked || [])) bakeStatic(j); } catch (e) { console.warn('bake jets', e); }
