// ================= 2.24: high-detail boss ships =================
/* Lofted, textured hulls (plating, boot-top, antifouling, rust and weld seams painted by height so the lines stay level),
   proper decks, bulwarks, railings, superstructures with window panels, and a lot of deck gear. Built once into PROTO,
   replacing the boxy boss models from boats.js. Bow is +z, the waterline is y = 0. */
var SH2 = { tex: {} };
function sh2Merge(root) { // like mergeByMaterial, but keeps uvs so the painted textures survive
  root.updateMatrixWorld(true);
  const buckets = new Map(), keep = [];
  root.traverse(o => {
    if (o === root) return;
    if (o.userData.keep) { keep.push(o); return; }
    if (!o.isMesh) return;
    let p = o.parent; while (p && p !== root) { if (p.userData.keep) return; p = p.parent; }
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); g.applyMatrix4(o.matrixWorld);
    const put = (m, gg) => { if (!buckets.has(m)) buckets.set(m, []); buckets.get(m).push(gg); };
    if (!Array.isArray(o.material)) { put(o.material, g); return; }
    /* multi-material meshes (boxes with different faces): split the triangles by group */
    for (const gr of o.geometry.groups) {
      const part = new THREE.BufferGeometry();
      for (const k of ['position', 'normal', 'uv']) { const at = g.attributes[k]; if (!at) continue; part.setAttribute(k, new THREE.BufferAttribute(at.array.slice(gr.start * at.itemSize, (gr.start + gr.count) * at.itemSize), at.itemSize)); }
      put(o.material[gr.materialIndex], part);
    }
  });
  const out = new THREE.Group();
  for (const [mat, gs] of buckets) {
    let n = 0; for (const g of gs) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
    for (const g of gs) {
      const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3);
      if (!g.attributes.normal) g.computeVertexNormals(); nor.set(g.attributes.normal.array, o * 3);
      if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
      o += c; g.dispose();
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); mg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); mg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    mg.computeBoundingSphere();
    const m = new THREE.Mesh(mg, mat); m.castShadow = true; out.add(m);
  }
  for (const k of keep) { k.matrixWorld.decompose(k.position, k.quaternion, k.scale); out.add(k); }
  return out;
}
const sh2R = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(); // seeded, so every boss looks the same each run
const sh2rr = (a, b) => a + sh2R() * (b - a);

/* ---------- textures ---------- */
function sh2HullTex(o) {
  /* o: L, H (top of hull above keel), D (draft), top colour, boot, anti, stripe {y0,y1,col}, rust 0..1, plate */
  const W = o.W || 2048, Hh = o.Hh || 512, py = y => Hh - (y + o.D) / o.H * Hh; // canvas row for a height in metres
  const k = Hh / 512, A = W * Hh / (2048 * 512); // feature scale and area factor for higher-resolution versions
  return tex(W, Hh, (c) => {
    c.fillStyle = o.top; c.fillRect(0, 0, W, Hh);
    // subtle paint mottling
    if (o.hd) for (let i = 0; i < 60 * A / k; i++) { const x = sh2R() * W, y = sh2R() * Hh, r = sh2rr(40, 160) * k, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.02, .05)})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
    else for (let i = 0; i < 1400 * A; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.015, .05)})`; c.fillRect(sh2R() * W, sh2R() * Hh, sh2rr(10, 70) * k, sh2rr(4, 20) * k); }
    if (k > 1 && !o.hd) for (let i = 0; i < 90000 * A / k; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.02, .05)})`; c.fillRect(sh2R() * W, sh2R() * Hh, 2, 2); } // fine paint speckle at close range
    /* slanted bands (the cutter's racing stripes): lean back towards the stern as they rise */
    if (o.slash) for (const s of o.slash) { c.fillStyle = s.col; const x0 = s.u * W, wd = s.w * W, lean = s.lean * W; c.beginPath(); c.moveTo(x0, py(-.3)); c.lineTo(x0 + wd, py(-.3)); c.lineTo(x0 + wd - lean, 0); c.lineTo(x0 - lean, 0); c.fill(); }
    if (o.stripe) for (const s of o.stripe) { c.fillStyle = s.col; c.fillRect(0, py(s.y1), W, py(s.y0) - py(s.y1)); }
    // boot-top and antifouling
    c.fillStyle = o.boot; c.fillRect(0, py(.45), W, py(-.25) - py(.45));
    c.fillStyle = o.anti; c.fillRect(0, py(-.25), W, Hh);
    for (let i = 0; i < 500 * A; i++) { c.fillStyle = `rgba(30,20,15,${sh2rr(.04, .12)})`; c.fillRect(sh2R() * W, py(-.25) + sh2R() * (Hh - py(-.25)), sh2rr(8, 40) * k, sh2rr(2, 6) * k); } // weed and scuffs below the line
    // plating: strakes and butts
    const pl = o.plate || 2.4;
    c.lineWidth = 2 * k;
    for (let y = -o.D + .9; y < o.H - o.D; y += 1.1) { c.strokeStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.moveTo(0, py(y)); c.lineTo(W, py(y)); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.07)'; c.beginPath(); c.moveTo(0, py(y) + 2); c.lineTo(W, py(y) + 2); c.stroke(); }
    for (let x = 0; x < o.L; x += pl) { const X = x / o.L * W; c.strokeStyle = 'rgba(0,0,0,.1)'; c.beginPath(); c.moveTo(X, 0); c.lineTo(X + sh2rr(-2, 2), Hh); c.stroke(); }
    // dents (soft highlights and shadows)
    for (let i = 0; i < 40 * A / k; i++) { const x = sh2R() * W, y = sh2R() * py(.5), r = sh2rr(10, 30) * k; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,.09)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
    // rust: weeping streaks from scuppers and chain, patches where paint has gone
    const rust = o.rust || 0;
    for (let i = 0; i < 70 * rust * A / k; i++) {
      const x = sh2R() * W, y0 = sh2rr(0, py(o.H - o.D - .6)), len = sh2rr(30, 160) * k, wd = sh2rr(2, 7) * k;
      const g = c.createLinearGradient(0, y0, 0, y0 + len); g.addColorStop(0, `rgba(122,58,26,${sh2rr(.45, .8)})`); g.addColorStop(1, 'rgba(122,58,26,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x - wd / 2, y0); c.lineTo(x + wd / 2, y0); c.lineTo(x + wd * .2 + sh2rr(-4, 4), y0 + len); c.lineTo(x - wd * .2, y0 + len); c.fill();
    }
    if (o.hd) { const mX = W / o.L, mY = Hh / o.H; // pixels per metre each way
      { const g = c.createLinearGradient(0, py(1.5), 0, py(.45)); g.addColorStop(0, 'rgba(40,36,30,0)'); g.addColorStop(1, 'rgba(40,36,30,.3)'); c.fillStyle = g; c.fillRect(0, py(1.5), W, py(.45) - py(1.5)); } // grime creeping up from the waterline
      for (let i = 0; i < o.L * 5; i++) { const x = sh2R() * W, y0 = py(sh2rr(.5, 1.3)), l = sh2rr(.2, .9) * mY; const g = c.createLinearGradient(0, y0 - l, 0, y0); g.addColorStop(0, 'rgba(225,228,224,0)'); g.addColorStop(1, `rgba(225,228,224,${sh2rr(.05, .16)})`); c.fillStyle = g; c.fillRect(x, y0 - l, sh2rr(.03, .2) * mX, l); } // dried salt lifting off the boot-top
      for (let i = 0; i < o.L * 7; i++) { const x = sh2R() * W, y0 = sh2rr(4, py(.8)), l = sh2rr(.3, 1.8) * mY, wd = sh2rr(.015, .06) * mX; const g = c.createLinearGradient(0, y0, 0, y0 + l); g.addColorStop(0, `rgba(24,26,28,${sh2rr(.06, .16)})`); g.addColorStop(1, 'rgba(24,26,28,0)'); c.fillStyle = g; c.fillRect(x, y0, wd, l); } // dirty runs from the deck edge and every fitting
      { const g = c.createLinearGradient(W * .78, 0, W, 0); g.addColorStop(0, 'rgba(232,236,234,0)'); g.addColorStop(1, 'rgba(232,236,234,.1)'); c.fillStyle = g; c.fillRect(W * .78, 0, W * .22, py(.4)); } // salt spray bleaching the bow
      for (let i = 0; i < o.L * 1.2; i++) { const x = sh2rr(.15, .75) * W, y = py(sh2rr(.8, o.H - o.D - .5)); c.strokeStyle = `rgba(${sh2R() < .5 ? '20,20,20' : '200,204,206'},${sh2rr(.06, .16)})`; c.lineWidth = sh2rr(1, 3); c.beginPath(); c.moveTo(x, y); c.lineTo(x + sh2rr(.3, 2.2) * mX, y + sh2rr(-.05, .05) * mY); c.stroke(); } // long scuffs from fenders and the jetty
      for (let i = 0; i < o.L * 2.5 * rust; i++) { const x = sh2R() * W, y = sh2rr(py(o.H - o.D - .4), py(.6)), rx = sh2rr(.02, .07) * mX, ry = sh2rr(.02, .06) * mY; c.fillStyle = `rgba(${sh2rr(92, 124) | 0},${sh2rr(46, 60) | 0},26,${sh2rr(.35, .7)})`; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); const g = c.createLinearGradient(0, y, 0, y + ry * 9); g.addColorStop(0, 'rgba(112,56,26,.4)'); g.addColorStop(1, 'rgba(112,56,26,0)'); c.fillStyle = g; c.fillRect(x - rx * .5, y, rx, ry * 9); } // small chips, each weeping a thin rust run
    }
    for (let i = 0; i < (o.hd ? 0 : 30 * rust * A / k); i++) { const x = sh2R() * W, y = sh2rr(py(o.H - o.D - .4), py(.6)); c.fillStyle = `rgba(${sh2rr(100, 140)},${sh2rr(45, 65)},20,${sh2rr(.3, .6)})`; c.beginPath(); c.ellipse(x, y, sh2rr(3, 14) * k, sh2rr(2, 8) * k, sh2R() * 3, 0, TAU); c.fill(); }
    // draught marks at the stem and stern (white ticks)
    c.fillStyle = 'rgba(245,245,240,.95)';
    for (const u of [.02, .965]) for (let y = -o.D + .2; y < .9; y += .2) { const X = u * W; c.fillRect(X, py(y) - 3 * k, (Math.round(y * 5) % 5 ? 10 : 22) * k, 4 * k); }
    /* scuttles: rows of round ports with a dark glass and a pale rim (u0..u1 along the hull, at height y) */
    if (o.ports) for (const r of o.ports) for (let u = r.u0; u <= r.u1; u += r.step) { const X = u * W, Y = py(r.y), rr0 = r.r * Hh / o.H, rx0 = o.hd ? r.r * W / o.L : rr0; /* hd: true circles on the hull, whatever the map's aspect */
      const el = (k, dx = 0, dy = 0) => { c.beginPath(); c.ellipse(X + dx * rx0, Y + dy * rr0, rx0 * k, rr0 * k, 0, 0, TAU); c.fill(); };
      if (o.hd) { c.fillStyle = 'rgba(40,44,48,.55)'; el(1.6); c.fillStyle = '#9aa1a6'; el(1.42); c.fillStyle = '#5a6066'; el(1.18); c.fillStyle = '#10161b'; el(1); c.fillStyle = 'rgba(120,160,190,.35)'; el(.8, 0, -.12); c.fillStyle = '#10161b'; el(.78, 0, .12); c.fillStyle = 'rgba(255,255,255,.4)'; el(.22, -.38, -.4);
        c.fillStyle = '#2a2e32'; for (let q = 0; q < 8; q++) { const a = q / 8 * TAU; c.beginPath(); c.ellipse(X + Math.cos(a) * rx0 * 1.3, Y + Math.sin(a) * rr0 * 1.3, rx0 * .07, rr0 * .07, 0, 0, TAU); c.fill(); } }
      else { c.fillStyle = 'rgba(210,214,216,.9)'; el(1.35); c.fillStyle = '#14191e'; el(1); c.fillStyle = 'rgba(255,255,255,.35)'; el(.3, -.3, -.3); } const g = c.createLinearGradient(0, Y + rr0, 0, Y + rr0 * 6); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(X - rr0 * .4, Y + rr0, rr0 * .8, rr0 * 5); }
    /* hawse pipes near the bow: a recessed dark oval with a rust weep below */
    if (o.hawse) for (const u of [o.hawse.u]) { const X = u * W, Y = py(o.hawse.y), rx = o.hawse.r * W / o.L, ry = o.hawse.r * Hh / o.H; const g = c.createLinearGradient(0, Y, 0, Y + ry * 8); g.addColorStop(0, 'rgba(122,58,26,.55)'); g.addColorStop(1, 'rgba(122,58,26,0)'); c.fillStyle = g; c.fillRect(X - rx * .3, Y, rx * .6, ry * 8); c.fillStyle = '#505559'; c.beginPath(); c.ellipse(X, Y, rx * 1.3, ry * 1.3, 0, 0, TAU); c.fill(); c.fillStyle = '#0d0f11'; c.beginPath(); c.ellipse(X, Y, rx, ry, 0, 0, TAU); c.fill(); }
    // top edge: a dark sheer line where the deck meets the side
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, W, Math.max(5, Hh / 100));
  });
}
function sh2DeckTex(col, kind) {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    if (kind === 'steel') { // anti-slip steel deck with weld lines and scuffs
      for (let i = 0; i < 4000; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.03, .08)})`; c.fillRect(sh2R() * w, sh2R() * h, 2, 2); }
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 128) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 256) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(110,55,25,${sh2rr(.08, .25)})`; c.beginPath(); c.ellipse(sh2R() * w, sh2R() * h, sh2rr(6, 30), sh2rr(4, 18), sh2R() * 3, 0, TAU); c.fill(); }
    } else { // wooden planks
      for (let x = 0; x < w; x += 32) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,240,210' : '40,25,10'},${sh2rr(.04, .12)})`; c.fillRect(x, 0, 32, h); c.fillStyle = 'rgba(20,14,8,.6)'; c.fillRect(x, 0, 2, h); for (let y = sh2R() * 200; y < h; y += sh2rr(180, 320)) c.fillRect(x, y, 32, 2); }
    }
  }, 1, 1);
}
function sh2WinTex(wall, kind) {
  /* one bay of a superstructure wall: a window (or porthole) with frame, glare and a little rust weeping below it */
  return tex(128, 128, (c, w, h) => {
    c.fillStyle = wall; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 200; i++) { c.fillStyle = `rgba(0,0,0,${sh2rr(.01, .04)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(4, 20), sh2rr(2, 8)); }
    const g = c.createLinearGradient(0, 30, 0, 90); g.addColorStop(0, '#2a3a48'); g.addColorStop(.5, '#0f1820'); g.addColorStop(1, '#1d2a36');
    if (kind === 'port') { c.fillStyle = '#8a8f94'; c.beginPath(); c.arc(64, 58, 30, 0, TAU); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(64, 58, 24, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(56, 48, 10, 5, -.6, 0, TAU); c.fill(); }
    else if (kind === 'bridge') { c.fillStyle = '#1b1f24'; c.fillRect(4, 18, w - 8, 84); c.fillStyle = g; c.fillRect(10, 24, w - 20, 72); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.moveTo(14, 90); c.lineTo(60, 26); c.lineTo(84, 26); c.lineTo(38, 90); c.fill(); c.fillStyle = 'rgba(255,220,150,.35)'; c.fillRect(20, 70, 30, 6); }
    else { c.fillStyle = '#5e6368'; c.fillRect(22, 28, 84, 56); c.fillStyle = g; c.fillRect(27, 33, 74, 46); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(30, 74); c.lineTo(58, 36); c.lineTo(70, 36); c.lineTo(42, 74); c.fill(); if (sh2R() < .4) { c.fillStyle = 'rgba(255,214,140,.45)'; c.fillRect(27, 60, 74, 19); } }
    const rg = c.createLinearGradient(0, 90, 0, 128); rg.addColorStop(0, 'rgba(120,60,25,.35)'); rg.addColorStop(1, 'rgba(120,60,25,0)'); c.fillStyle = rg; c.fillRect(40, 88, 6, 40); c.fillRect(84, 88, 4, 30);
  }, 1, 1);
}
function sh2PlainTex(col, rust) {
  return tex(256, 256, (c, w, h) => {
    c.fillStyle = col; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 500; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.015, .05)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(4, 30), sh2rr(2, 12)); }
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let i = 0; i < 14 * (rust || 0); i++) { const x = sh2R() * w, y = sh2R() * h * .7, l = sh2rr(20, 90); const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(125,60,25,.55)'); g.addColorStop(1, 'rgba(125,60,25,0)'); c.fillStyle = g; c.fillRect(x, y, sh2rr(2, 5), l); }
  }, 1, 1);
}
function sh2ContTex() { // corrugated container side, greyscale so a colour tints it; markings and a little rust
  return tex(256, 128, (c, w, h) => {
    c.fillStyle = '#dcdcdc'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { const g = c.createLinearGradient(x, 0, x + 8, 0); g.addColorStop(0, 'rgba(0,0,0,.22)'); g.addColorStop(.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); c.fillStyle = g; c.fillRect(x, 6, 8, h - 12); }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6); c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.fillRect(14, 16, 46, 7); c.fillRect(14, 27, 30, 5); // stencilled box number blocks
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(110,55,25,${sh2rr(.1, .3)})`; c.fillRect(sh2R() * w, sh2rr(h * .6, h), sh2rr(2, 8), sh2rr(6, 30)); }
  }, 1, 1, true);
}
function sh2DoorTex() {
  return tex(128, 128, (c, w, h) => {
    c.fillStyle = '#d0d0d0'; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(63, 0, 2, h); c.fillRect(0, 0, w, 6); c.fillRect(0, h - 6, w, 6);
    c.fillStyle = 'rgba(0,0,0,.35)'; for (const x of [22, 44, 84, 106]) c.fillRect(x, 6, 4, h - 12);
    c.fillStyle = 'rgba(0,0,0,.5)'; for (const x of [30, 52, 76, 98]) { c.fillRect(x, 54, 8, 4); c.fillRect(x, 70, 8, 4); }
  }, 1, 1, true);
}
function sh2Text(txt, w, h, col, bg, font) {
  const t = tex(w, h, (c) => { c.clearRect(0, 0, w, h); if (bg) { c.fillStyle = bg; c.fillRect(0, 0, w, h); } c.fillStyle = col; c.font = font || `bold ${h * .7}px Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 2); });
  return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
}

/* ---------- hull ---------- */
function sh2Hull(o) {
  /* o: L, B, fb, D, sheerF, sheerA, rake (stem rake), transom (0..1 width at the stern), bilge, flare, fine (bow fineness) */
  const NZ = o.NZ || 56, NS = o.NS || 16, L = o.L, hb0 = o.B / 2;
  const deckY = t => o.fb + (o.sheerA || 0) * Math.pow(Math.max(0, 1 - t / .3), 2) + (o.sheerF || 0) * Math.pow(Math.max(0, (t - .55) / .45), 2);
  const keelD = t => o.D * Math.min(1, .35 + t / .14 * .65) * (t > .88 ? Math.max(0, 1 - Math.pow((t - .88) / .12, 1.6)) : 1);
  const halfB = (t, yn) => {
    let f = 1;
    if (t < .16) f = (o.transom ?? .86) + (1 - (o.transom ?? .86)) * Math.sin(t / .16 * Math.PI / 2);
    if (t > .55) { const k = (t - .55) / .45, e = (o.fine || 1.6) + yn * .9; f *= Math.max(0, 1 - Math.pow(k, e)); }
    return hb0 * f;
  };
  const sec = (yn) => { const kb = o.bilge || .28; return 1 - Math.pow(1 - Math.min(1, yn / kb), 2.4); }; // rounded bilge, near-vertical sides
  const top = o.fb + Math.max(o.sheerF || 0, o.sheerA || 0), H = top + o.D + .1;
  const pos = [], uv = [], idx = [], edge = [];
  for (const side of [-1, 1]) {
    const base = pos.length / 3;
    for (let i = 0; i <= NZ; i++) {
      const t = i / NZ, dY = deckY(t), kD = keelD(t);
      for (let j = 0; j <= NS; j++) {
        const yn = j / NS, y = -kD + (dY + kD) * yn;
        let x = halfB(t, yn) * sec(yn) * (1 + (o.flare || 0) * Math.max(0, y / o.fb) * Math.max(0, (t - .5) / .5));
        if (t >= 1) x = 0;
        const z = (t - .5) * L + (o.rake || 0) * Math.max(0, (t - .8) / .2) * yn;
        pos.push(side * x, y, z); uv.push(t, (y + o.D) / H);
        if (j === NS && side > 0) edge.push([x, y, z, t]);
      }
    }
    for (let i = 0; i < NZ; i++) for (let j = 0; j < NS; j++) {
      const a = base + i * (NS + 1) + j, b = a + NS + 1;
      if (side > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  // transom: a flat stern plate from the section at t = 0
  const tp = [], tu = [], ti = []; const kd0 = keelD(0), dy0 = deckY(0);
  for (let j = 0; j <= NS; j++) { const yn = j / NS, y = -kd0 + (dy0 + kd0) * yn, x = halfB(0, yn) * sec(yn); tp.push(-x, y, -L / 2, x, y, -L / 2); tu.push(0, (y + o.D) / H, 1, (y + o.D) / H); }
  for (let j = 0; j < NS; j++) { const a = j * 2; ti.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); tg.setIndex(ti); tg.computeVertexNormals();
  // deck: a strip between the two deck edges, uv in metres for the plank/plate texture
  const dp = [], du = [], di = [];
  edge.forEach(([x, y, z], i) => { dp.push(-x, y, z, x, y, z); du.push(-x / 4, z / 4, x / 4, z / 4); if (i) { const a = (i - 1) * 2; di.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); dg.setAttribute('uv', new THREE.Float32BufferAttribute(du, 2)); dg.setIndex(di); dg.computeVertexNormals();
  return { g, tg, dg, edge, deckY, halfB: t => halfB(t, 1) * sec(1), H, top, zAt: t => (t - .5) * L };
}
/* bulwark: a thin wall along the deck edge from t0 to t1, both sides (and round the bow if it runs to 1) */
function sh2Bulwark(hl, t0, t1, h, mat, root, capMat) {
  const pts = hl.edge.filter(e => e[3] >= t0 - 1e-6 && e[3] <= t1 + 1e-6);
  const pos = [], idx = [], uv = [];
  const pushWall = (list) => {
    const b = pos.length / 3;
    list.forEach(([x, y, z], i) => { pos.push(x, y - .02, z, x, y + h, z); uv.push(i / list.length, 0, i / list.length, 1); if (i) { const a = b + (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } });
  };
  const right = pts.map(p => [p[0], p[1], p[2]]), left = pts.map(p => [-p[0], p[1], p[2]]).reverse();
  pushWall(t1 >= 1 ? left.concat(right.slice(1).reverse().reverse()) : right); if (t1 < 1) pushWall(left);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (mat.side !== THREE.DoubleSide) { mat = mat.clone(); mat.side = THREE.DoubleSide; } // a thin wall is seen from both sides: from outboard as well as from the deck
  root.add(new THREE.Mesh(g, mat));
  if (capMat) { // a rounded capping rail on top
    for (const s of [1, -1]) { const c = pts.map(p => new THREE.Vector3(s * p[0], p[1] + h, p[2])); if (c.length > 1) root.add(tubeAlong(new THREE.CatmullRomCurve3(c), .06, capMat, c.length * 2, 5)); }
  }
}
/* railing along a polyline: posts, a top rail and a mid rail */
function sh2Rail(pts, h, mat, root, gap = 1.1) {
  const V = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
  for (let i = 0; i < V.length - 1; i++) {
    const a = V[i], b = V[i + 1], d = a.distanceTo(b), n = Math.max(1, Math.round(d / gap));
    for (let k = 0; k <= n; k++) { if (k === 0 && i > 0) continue; const p = a.clone().lerp(b, k / n); mesh(G.cyl6, mat, p.x, p.y + h / 2, p.z, .05, h, .05, 0, 0, 0, root); }
  }
  for (const f of [1, .5]) { const c = V.map(v => new THREE.Vector3(v.x, v.y + h * f, v.z)); root.add(tubeAlong(new THREE.CatmullRomCurve3(c, false, 'catmullrom', 0), f === 1 ? .045 : .03, mat, Math.max(2, c.length * 3), 5)); }
}
/* a superstructure block: walls carry repeated window bays, a darker roof */
function sh2Block(w, h, d, wallTex, roofM, root, x, y, z, bays) {
  const g = new THREE.Group(); g.position.set(x, y, z); root.add(g);
  const nx = Math.max(1, Math.round(bays ? bays * w / Math.max(w, d) : w / 1.6)), nz = Math.max(1, Math.round(bays ? bays * d / Math.max(w, d) : d / 1.6)), ny = Math.max(1, Math.round(h / 1.6));
  const mk = (rx, ry) => { const t = wallTex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return new THREE.MeshStandardMaterial({ map: t, roughness: .55, metalness: .1 }); };
  const mF = mk(nx, ny), mS = mk(nz, ny);
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [mS, mS, roofM, roofM, mF, mF]); box.position.y = h / 2; g.add(box);
  return g;
}
function sh2Funnel(w, d, h, mat, band, cap, root, x, y, z, rake = .12) {
  const sh = new THREE.Shape(), r = Math.min(w, d) * .45;
  sh.moveTo(-w / 2 + r, -d / 2); sh.lineTo(w / 2 - r, -d / 2); sh.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r); sh.lineTo(w / 2, d / 2 - r); sh.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  sh.lineTo(-w / 2 + r, d / 2); sh.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r); sh.lineTo(-w / 2, -d / 2 + r); sh.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  const part = (y0, y1, m, s) => { const eg = new THREE.ExtrudeGeometry(sh, { depth: y1 - y0, bevelEnabled: false, curveSegments: 6 }); eg.rotateX(-Math.PI / 2); eg.scale(s, 1, s); const mm = new THREE.Mesh(eg, m); mm.position.set(0, y0, 0); return mm; };
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = -rake; root.add(g);
  g.add(part(0, h * .62, mat, 1)); g.add(part(h * .62, h * .82, band, 1.01)); g.add(part(h * .82, h, cap, 1.015));
  for (const sx of [-1, 1]) mesh(G.cyl, cap, sx * w * .18, h + .35, -d * .1, .32, .8, .32, 0, 0, 0, g); // exhaust pipes
  return g;
}
const sh2Line = (root, a, b, r, m) => root.add(tubeAlong(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), r, m, 1, 4));
function sh2Lights(root, hl, zL, yL) { // nav lights with small hoods
  for (const [sx, c] of [[-1, 0xff3030], [1, 0x30ff60]]) mesh(G.sph, new THREE.MeshBasicMaterial({ color: c }), sx * (hl ? hl : 1), yL, zL, .22, .22, .22, 0, 0, 0, root);
}
function sh2Liferaft(root, x, y, z, rz = 0) {
  const w = matC(0xf2f2ee, { roughness: .4 }), band = matC(0x2b2d30);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.z = rz; root.add(g);
  mesh(G.cyl, w, 0, 0, 0, .75, 1.3, .75, 0, 0, Math.PI / 2, g); for (const k of [-.35, .35]) mesh(G.cyl, band, k, 0, 0, .78, .08, .78, 0, 0, Math.PI / 2, g);
  mesh(G.box, matC(0x6c7074, { metalness: .6, roughness: .4 }), 0, -.42, 0, 1.4, .1, .8, 0, 0, 0, g);
}
function sh2Buoy(root, x, y, z, ry) { mesh(new THREE.TorusGeometry(.36, .1, 8, 16), matC(0xf0602a, { roughness: .5 }), x, y, z, 1, 1, 1, 0, ry, 0, root); for (let k = 0; k < 4; k++) mesh(G.box, matC(0xf2f2ee), x + Math.sin(ry) * 0, y + Math.sin(k * Math.PI / 2) * .36, z + Math.cos(k * Math.PI / 2) * .36 * Math.cos(ry), .2, .08, .08, 0, ry, k * Math.PI / 2, root); }
function sh2Radar(root, x, y, z, w) { const r = new THREE.Group(); r.position.set(x, y, z); r.userData.keep = true; r.userData.radar = true; const m = matC(0xf2f2ee, { roughness: .4 }); mesh(G.box, m, 0, 0, 0, w, .18, .26, 0, 0, 0, r); mesh(G.box, matC(0x2b2d30), 0, -.05, .14, w * .96, .08, .02, 0, 0, 0, r); mesh(G.cyl, m, 0, -.3, 0, .3, .5, .3, 0, 0, 0, r); root.add(r); return r; }

/* ---------- the trawler ---------- */
function sh2Trawler(T) {
  const root = new THREE.Group(), L = T.len, B = T.beam;
  const hl = sh2Hull({ L, B, fb: 1.5, D: 1.5, sheerF: 1.6, sheerA: .25, rake: 1.6, transom: .82, bilge: .4, flare: .18, fine: 1.4 });
  const hullT = sh2HullTex({ L, H: hl.H, D: 1.5, top: '#1f466e', boot: '#e9e6dc', anti: '#8e2a1f', stripe: [{ y0: 1.2, y1: 1.45, col: '#e9e6dc' }], rust: 1.2, plate: 1.8 });
  const hullM = new THREE.MeshStandardMaterial({ map: hullT, roughness: .5, metalness: .15, side: THREE.DoubleSide });
  root.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, hullM));
  const deckM = new THREE.MeshStandardMaterial({ map: sh2DeckTex('#6a6b66', 'steel'), roughness: .85 }); root.add(new THREE.Mesh(hl.dg, deckM));
  const white = new THREE.MeshStandardMaterial({ map: sh2PlainTex('#ecebe4', 1), roughness: .5 }), steel = matC(0x8a9096, { roughness: .4, metalness: .65 }), dark = matC(0x1a1c1e, { roughness: .6 });
  const yel = matC(0xf2c230, { roughness: .45, metalness: .25 }), orange = matC(0xe4602a, { roughness: .55 }), net = matC(0x2f6a46, { roughness: 1 }), rope = matC(0xd9cfb4, { roughness: .9 }), blue = new THREE.MeshStandardMaterial({ map: sh2PlainTex('#1f466e', 1.4), roughness: .5 });
  const bulM = new THREE.MeshStandardMaterial({ map: hullT, roughness: .5, side: THREE.DoubleSide });
  sh2Bulwark(hl, .02, 1, .85, blue, root, matC(0xe9e6dc, { roughness: .4 }));
  // freeing ports (dark slots low in the bulwark)
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = .12 + i * .07, z = hl.zAt(t), x = hl.halfB(t), y = hl.deckY(t); mesh(G.box, dark, s * (x + .005), y + .12, z, .04, .22, .55, 0, 0, 0, root); }
  // registration plates on the bow, both sides, reading the right way
  const reg = sh2Text('DV 172', 256, 64, '#111', '#f4f2ea');
  for (const s of [-1, 1]) { const t = .84, z = hl.zAt(t), x = hl.halfB(t) * 1.08, y = hl.deckY(t) - .5; const p = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .55), reg); p.position.set(s * x, y, z); p.rotation.y = s * Math.PI / 2 - s * .22; root.add(p); }
  // whaleback / forecastle
  const fcT = .74, fcZ = hl.zAt(.86);
  const fc = new THREE.Mesh(new THREE.CylinderGeometry(B * .38, B * .4, 3.4, 18, 1, false, -Math.PI / 2, Math.PI), blue); fc.rotation.set(Math.PI / 2, 0, 0); fc.scale.set(1, 1, .45); fc.position.set(0, hl.deckY(fcT) + .2, fcZ - .4); root.add(fc);
  mesh(G.box, steel, 0, hl.deckY(.92) + .6, hl.zAt(.92), .6, .4, .8, 0, 0, 0, root); // windlass
  for (const s of [-1, 1]) { mesh(G.cyl, steel, s * .55, hl.deckY(.92) + .6, hl.zAt(.92), .5, .25, .5, 0, 0, Math.PI / 2, root); mesh(G.cyl, dark, s * .6, hl.deckY(.95) - .3, hl.zAt(.95), .25, .5, .25, Math.PI / 2, 0, 0, root); }
  // wheelhouse: lower deckhouse with portholes, raked bridge with big windows, a roof with a flying bridge rail
  const wz = hl.zAt(.58), wy = hl.deckY(.58), ww = B * .7, wd = 3.6;
  const portT = sh2WinTex('#ecebe4', 'port'), brT = sh2WinTex('#ecebe4', 'bridge'), roofM = matC(0xc9c8c0, { roughness: .7 });
  sh2Block(ww, 1.9, wd, portT, roofM, root, 0, wy, wz);
  const br = sh2Block(ww * .9, 1.7, wd * .78, brT, roofM, root, 0, wy + 1.9, wz + .2, 4); br.children[0].rotation.x = 0;
  mesh(G.box, roofM, 0, wy + 3.66, wz + .35, ww * .98, .12, wd * .92, 0, 0, 0, root); // roof overhang (visor)
  mesh(G.box, dark, 0, wy + 3.5, wz + .2 + wd * .39 + .12, ww * .9, .1, .25, .35, 0, 0, root); // sun visor over the windows
  sh2Rail([[-ww * .47, wy + 3.72, wz - wd * .38], [-ww * .47, wy + 3.72, wz + wd * .42], [ww * .47, wy + 3.72, wz + wd * .42], [ww * .47, wy + 3.72, wz - wd * .38]], .8, steel, root, .8);
  for (const s of [-1, 1]) { mesh(G.box, matC(0x8e3a20, { roughness: .6 }), s * ww * .5 * 1.01, wy + .9, wz - .5, .05, 1.6, .7, 0, 0, 0, root); // wing doors
    sh2Buoy(root, s * ww * .5 * 1.04, wy + 2.6, wz - .6, Math.PI / 2); sh2Liferaft(root, s * (ww * .5 + .55), wy + 1.1, wz - 1.9, 0);
    mesh(G.cyl, steel, s * ww * .32, wy + 4.0, wz + wd * .36, .32, .36, .32, Math.PI / 2, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), s * ww * .32, wy + 4.0, wz + wd * .36 + .2, .26, .26, .04, 0, 0, 0, root); }
  // mast with crosstree, lights, radar and aerials
  const mz = wz - .2, my = wy + 3.7;
  mesh(G.cyl, steel, 0, my + 2.6, mz, .2, 5.2, .2, 0, 0, 0, root); mesh(G.box, steel, 0, my + 2.2, mz, 3, .12, .14, 0, 0, 0, root); mesh(G.box, steel, 0, my + 3.8, mz, 1.8, .1, .12, 0, 0, 0, root);
  sh2Radar(root, 0, my + .9, mz - 1.2, 2.4); for (const s of [-1, 1]) mesh(G.cyl, matC(0xf2f2ee), s * 1.3, my + 3.4, mz, .05, 2.2, .05, 0, 0, 0, root);
  for (const [x, c, y] of [[-1.4, 0xff3030, 2.3], [1.4, 0x30ff60, 2.3], [0, 0xffffff, 5.3], [0, 0xffffff, 4.4]]) mesh(G.sph, new THREE.MeshBasicMaterial({ color: c }), x, my + y, mz, .18, .18, .18, 0, 0, 0, root);
  mesh(G.cone, dark, 0, my + 4.9, mz, .5, .7, .5, Math.PI, 0, 0, root); // day shape cone
  // funnel aft of the wheelhouse
  sh2Funnel(1.2, 1.6, 2.6, blue, matC(0xc4261c, { roughness: .5 }), dark, root, 0, wy + 1.9, wz - wd * .62, .14);
  // foremast with a derrick, rigging
  const fz = hl.zAt(.74), fy = hl.deckY(.74);
  mesh(G.cyl, steel, 0, fy + 3.4, fz, .16, 6.8, .16, 0, 0, 0, root); mesh(G.cyl, yel, 0, fy + 1.6, fz - 1.9, .14, 4.4, .14, -1.1, 0, 0, root);
  for (const s of [-1, 1]) { sh2Line(root, [0, fy + 6.6, fz], [s * hl.halfB(.7) * .95, hl.deckY(.7) + .85, hl.zAt(.7)], .03, dark); sh2Line(root, [0, my + 4, mz], [s * hl.halfB(.4) * .95, hl.deckY(.4) + .85, hl.zAt(.4)], .03, dark); }
  sh2Line(root, [0, fy + 6.6, fz], [0, hl.deckY(.99) + .9, hl.zAt(.99) + 1.2], .03, dark); sh2Line(root, [0, fy + 6.6, fz], [0, my + 4.4, mz], .03, dark);
  // outrigger booms, raised, with stabiliser chains
  for (const s of [-1, 1]) { const by = hl.deckY(.5) + .9, bz = hl.zAt(.5); mesh(G.cyl, yel, s * (hl.halfB(.5) + 2.2), by + 3.6, bz, .2, 8.4, .2, 0, 0, s * -.55, root); sh2Line(root, [s * (hl.halfB(.5) + 4.4), by + 7.2, bz], [0, my + 2.2, mz], .03, dark); }
  // work deck: hatch, fish boxes, a sorting table, winches
  const hz = hl.zAt(.36), hy = hl.deckY(.36);
  mesh(G.box, steel, 0, hy + .25, hz, 2.2, .5, 2.2, 0, 0, 0, root); mesh(G.box, dark, 0, hy + .52, hz, 2, .05, 2, 0, 0, 0, root);
  for (let i = 0; i < 10; i++) { const m = matC([0x3c78b8, 0xe4602a, 0x2f8a4a, 0xd8d4c8][i % 4], { roughness: .7 }); mesh(G.box, m, sh2rr(-1.6, 1.6), hy + .22 + Math.floor(i / 5) * .4, hl.zAt(.43) + sh2rr(-.8, .8), .85, .38, .55, 0, sh2rr(0, 1.5), 0, root); }
  for (const s of [-1, 1]) { const z = hl.zAt(.3); mesh(G.cyl, steel, s * B * .25, hy + .8, z, 1.2, 1.4, 1.2, 0, 0, Math.PI / 2, root); mesh(G.cyl, rope, s * B * .25, hy + .8, z, 1.0, 1.2, 1.0, 0, 0, Math.PI / 2, root); mesh(G.box, steel, s * B * .25, hy + .25, z, 1.6, .5, .9, 0, 0, 0, root); }
  // stern: gantry, net drum, ramp, trawl doors hung on the gantry legs
  const gz = hl.zAt(.06), gy = hl.deckY(.06);
  for (const s of [-1, 1]) { mesh(G.box, yel, s * B * .4, gy + 2.3, gz, .32, 4.6, .32, -.1, 0, s * -.05, root); mesh(G.cyl, dark, s * B * .25, gy + 4.3, gz - .35, .55, .28, .55, 0, 0, Math.PI / 2, root);
    sh2Line(root, [s * B * .25, gy + 4.1, gz - .4], [s * B * .25, hy + .9, hl.zAt(.3)], .04, steel); sh2Line(root, [s * B * .25, gy + 4.1, gz - .6], [s * B * .2, -1.2, gz - 6], .04, steel);
    const door = new THREE.Group(); door.position.set(s * (hl.halfB(.12) + .12), gy + .3, hl.zAt(.12)); door.rotation.z = s * .12; root.add(door);
    mesh(G.box, matC(0x3a3d40, { roughness: .6, metalness: .5 }), 0, 0, 0, .18, 1.5, 2.4, 0, 0, 0, door); mesh(G.box, orange, s * .1, 0, 0, .04, 1.2, .3, 0, 0, 0, door); }
  mesh(G.box, yel, 0, gy + 4.65, gz - .15, B * .88, .38, .42, 0, 0, 0, root);
  const dz = hl.zAt(.16); mesh(G.cyl, steel, 0, gy + 1.15, dz, 2, B * .62, 2, 0, 0, Math.PI / 2, root); mesh(G.cyl, net, 0, gy + 1.15, dz, 2.35, B * .56, 2.35, 0, 0, Math.PI / 2, root);
  for (const s of [-1, 1]) mesh(G.cyl, steel, s * B * .3, gy + 1.15, dz, 2.6, .12, 2.6, 0, 0, Math.PI / 2, root);
  mesh(G.box, net, 0, gy - .2, gz - .5, B * .36, .22, 2.4, -.5, 0, 0, root);
  for (let i = 0; i < 6; i++) mesh(G.sph, orange, -1.1 + i * .45, gy - .7 - i * .04, gz - 1.6 - (i % 2) * .3, .4, .4, .4, 0, 0, 0, root);
  // tyre fenders along the sides
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = .25 + i * .14; mesh(new THREE.TorusGeometry(.32, .13, 6, 12), dark, s * (hl.halfB(t) + .1), hl.deckY(t) - .25, hl.zAt(t), 1, 1, 1, 0, Math.PI / 2, 0, root); }
  mesh(G.cyl, steel, 0, gy + 2.6, hl.zAt(.01), .05, 2.2, .05, 0, 0, 0, root);
  return sh2Merge(root);
}

/* ---------- the container ship ---------- */
function sh2Cargo(T) {
  const root = new THREE.Group(), L = T.len, B = T.beam;
  const hl = sh2Hull({ L, B, fb: 2.8, D: 1.8, sheerF: 1.2, sheerA: .1, rake: 2.2, transom: .9, bilge: .22, flare: .22, fine: 1.7 });
  const hullT = sh2HullTex({ L, H: hl.H, D: 1.8, top: '#22262b', boot: '#141414', anti: '#9a2b22', stripe: [{ y0: 2.45, y1: 2.65, col: '#e9e6dc' }], rust: 1.6, plate: 3 });
  const hullM = new THREE.MeshStandardMaterial({ map: hullT, roughness: .5, metalness: .2, side: THREE.DoubleSide });
  root.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, hullM));
  root.add(new THREE.Mesh(hl.dg, new THREE.MeshStandardMaterial({ map: sh2DeckTex('#5a5f55', 'steel'), roughness: .85 })));
  // bulbous bow below the waterline
  const bulb = mesh(G.sph, hullM, 0, -1.35, L / 2 - 1, 1.5, 1.1, 2.8, 0, 0, 0, root); bulb.material = matC(0x9a2b22, { roughness: .6 });
  const steel = matC(0x8a9096, { roughness: .4, metalness: .65 }), dark = matC(0x1a1c1e, { roughness: .6 }), white = matC(0xecebe4, { roughness: .5 }), yel = matC(0xf2c230, { roughness: .45, metalness: .25 }), green = matC(0x3d6e4a, { roughness: .7 });
  const bulM = new THREE.MeshStandardMaterial({ map: sh2PlainTex('#22262b', 1.4), roughness: .5, side: THREE.DoubleSide });
  sh2Bulwark(hl, .72, 1, 1.1, bulM, root, white); // forecastle bulwark
  for (const s of [-1, 1]) sh2Rail(Array.from({ length: 7 }, (_, i) => { const t = .03 + i * .115; return [s * hl.halfB(t) * .98, hl.deckY(t), hl.zAt(t)]; }), 1, steel, root, 1.4);
  // name on the bow and stern, both sides, the right way round
  const nm = sh2Text('NORTHERN TIDE', 512, 64, '#f2f0e8');
  for (const s of [-1, 1]) { const t = .9, z = hl.zAt(t), x = hl.halfB(t) * 1.12; const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, .55), nm); p.position.set(s * x, hl.deckY(t) - .7, z); p.rotation.y = s * Math.PI / 2 - s * .3; root.add(p); }
  { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.4, .6), nm); p.position.set(0, hl.deckY(0) - .9, -L / 2 - .02); p.rotation.y = Math.PI; root.add(p); }
  // anchors in their hawse pockets, mooring winches and bitts on the forecastle
  for (const s of [-1, 1]) { const t = .93, z = hl.zAt(t), x = hl.halfB(t); mesh(G.box, dark, s * (x + .03), hl.deckY(t) - 1, z, .12, .8, .9, 0, s * .4, 0, root); mesh(G.box, matC(0x2b2d30, { metalness: .5 }), s * (x + .1), hl.deckY(t) - 1.1, z, .14, .9, .45, 0, s * .4, .2, root);
    mesh(G.cyl, green, s * 1.4, hl.deckY(.88) + .55, hl.zAt(.88), .9, 1.1, .9, 0, 0, Math.PI / 2, root); mesh(G.box, green, s * 1.4, hl.deckY(.88) + .2, hl.zAt(.88), 1.2, .4, 1.2, 0, 0, 0, root);
    for (const t2 of [.8, .96]) { mesh(G.cyl, dark, s * 1.8, hl.deckY(t2) + .3, hl.zAt(t2), .3, .6, .3, 0, 0, 0, root); mesh(G.cyl, dark, s * 1.8, hl.deckY(t2) + .3, hl.zAt(t2) + .5, .3, .6, .3, 0, 0, 0, root); } }
  // foremast with lights and a bell
  mesh(G.cyl, yel, 0, hl.deckY(.9) + 2.6, hl.zAt(.9), .2, 5, .2, 0, 0, 0, root); mesh(G.box, yel, 0, hl.deckY(.9) + 4, hl.zAt(.9), 1.6, .12, .12, 0, 0, 0, root);
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, hl.deckY(.9) + 5.2, hl.zAt(.9), .25, .25, .25, 0, 0, 0, root);
  // breakwater
  mesh(G.box, bulM, 0, hl.deckY(.78) + .7, hl.zAt(.78), B * .82, 1.4, .12, -.25, 0, 0, root);
  // accommodation block aft: five decks with window bays, bridge with wings and a wraparound window band
  const sz = hl.zAt(.13), sy = hl.deckY(.13), sw = B * .84, sd = 4.6;
  const winT = sh2WinTex('#ecebe4', 'win'), brT = sh2WinTex('#ecebe4', 'bridge'), roofM = matC(0xbdbcb4, { roughness: .7 });
  for (let lv = 0; lv < 4; lv++) sh2Block(sw - lv * .25, 1.8, sd - lv * .2, winT, roofM, root, 0, sy + lv * 1.8, sz - lv * .05);
  const by = sy + 7.2; sh2Block(sw * .7, 2, sd * .7, brT, roofM, root, 0, by, sz + .2, 5);
  mesh(G.box, roofM, 0, by + 2.06, sz + .3, B * 1.1, .14, sd * .78, 0, 0, 0, root); // bridge roof with overhang
  for (const s of [-1, 1]) { mesh(G.box, white, s * B * .42, by + .1, sz + .9, B * .3, .14, 1.6, 0, 0, 0, root); mesh(G.box, white, s * B * .52, by + .9, sz + .9, .9, 1.7, 1.2, 0, 0, 0, root); // bridge wing and cab
    mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), s * B * .52, by + 1.2, sz + 1.52, .8, .7, .04, 0, 0, 0, root);
    sh2Rail([[s * B * .28, by + .17, sz + 1.7], [s * B * .57, by + .17, sz + 1.7], [s * B * .57, by + .17, sz + .1]], .9, steel, root, .7);
    // lifeboat davits and lifeboats either side of the house
    const lz = sz - .2, lx = s * (sw / 2 + .7), ly = sy + 3.2;
    mesh(G.box, steel, lx, ly - .6, lz - 1.6, .15, 2.4, .15, 0, 0, s * .2, root); mesh(G.box, steel, lx, ly - .6, lz + 1.6, .15, 2.4, .15, 0, 0, s * .2, root);
    const lb = new THREE.Group(); lb.position.set(lx + s * .2, ly - .5, lz); root.add(lb);
    mesh(G.sph, matC(0xf06a1e, { roughness: .45 }), 0, 0, 0, 1.4, 1, 4.2, 0, 0, 0, lb); mesh(G.box, matC(0xf06a1e, { roughness: .45 }), 0, .45, 0, 1.1, .5, 2.6, 0, 0, 0, lb); mesh(G.box, white, 0, -.05, 0, 1.42, .1, 3.6, 0, 0, 0, lb);
    for (let i = 0; i < 4; i++) mesh(G.box, matC(0x14191e), s * .56, .45, -.9 + i * .6, .02, .22, .35, 0, 0, 0, lb); }
  // ladders up the back of the house
  for (let lv = 0; lv < 4; lv++) { const ly = sy + lv * 1.8; sh2Line(root, [-sw * .3, ly, sz - sd / 2 - .5], [-sw * .3, ly + 1.8, sz - sd / 2 - .05], .05, steel); sh2Line(root, [-sw * .3 + .5, ly, sz - sd / 2 - .5], [-sw * .3 + .5, ly + 1.8, sz - sd / 2 - .05], .05, steel); mesh(G.box, steel, 0, ly + 1.8, sz - sd / 2 - .35, sw * .9, .06, .7, 0, 0, 0, root); }
  // radar mast on the bridge roof
  const rmY = by + 2.13; mesh(G.box, white, 0, rmY + 1.6, sz, .5, 3.2, .5, 0, 0, 0, root); mesh(G.box, white, 0, rmY + 2.6, sz, 3.4, .14, .5, 0, 0, 0, root);
  sh2Radar(root, -1.2, rmY + 2.9, sz, 2.6); sh2Radar(root, 1.2, rmY + 3.3, sz + .2, 2.2); mesh(G.sph, white, 0, rmY + 3.6, sz - .4, .7, .7, .7, 0, 0, 0, root);
  for (const [x, c, y] of [[-1.7, 0xff3030, 2.8], [1.7, 0x30ff60, 2.8], [0, 0xffffff, 4.2]]) mesh(G.sph, new THREE.MeshBasicMaterial({ color: c }), x, rmY + y, sz, .2, .2, .2, 0, 0, 0, root);
  // funnel behind the house with a band and dark top
  sh2Funnel(2.2, 3, 4.2, new THREE.MeshStandardMaterial({ map: sh2PlainTex('#2a4a7a', 1), roughness: .5 }), matC(0xf2f0e8, { roughness: .5 }), dark, root, 0, sy + 5.4, sz - sd * .62, .1);
  // hatch covers with coamings, container bays with lashing bridges between them
  const cT = sh2ContTex(), dT = sh2DoorTex(), cols = [0xc4261c, 0x2f6fb0, 0x2f8a4a, 0xe08a1e, 0x8a8f96, 0x6a3d8c, 0xd9c23a, 0x8a4a2a, 0xe6e6e0];
  const cM = cols.map(c => new THREE.MeshStandardMaterial({ color: c, map: cT, roughness: .6, metalness: .2 })), dM = cols.map(c => new THREE.MeshStandardMaterial({ color: c, map: dT, roughness: .6, metalness: .2 }));
  const bayL = 3.0, bays = 6, z0 = sz + sd / 2 + 1.2, cw = B * .27, ch = 1.15;
  for (let r = 0; r < bays; r++) {
    const z = z0 + r * (bayL + .45) + bayL / 2, t = (z + L / 2) / L; if (t > .8) break;
    const dy = hl.deckY(t);
    mesh(G.box, matC(0x3f4a52, { roughness: .6 }), 0, dy + .25, z, B * .86, .5, bayL + .2, 0, 0, 0, root); // hatch cover
    const tiers = [4, 5, 4, 5, 3, 2][r];
    for (let c = 0; c < 3; c++) for (let lv = 0; lv < tiers; lv++) {
      if (lv === tiers - 1 && sh2R() < .3) continue; // a gap or two on top
      const k = (sh2R() * cols.length) | 0, x = (c - 1) * (cw + .08), y = dy + .5 + lv * (ch + .04) + ch / 2;
      const bx = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, bayL), [cM[k], cM[k], cM[k], cM[k], dM[k], dM[k]]); bx.position.set(x, y, z); root.add(bx);
    }
    if (r < bays - 1) { const lz = z + bayL / 2 + .22; for (const s of [-1, 1]) mesh(G.box, yel, s * B * .4, dy + 1.5, lz, .12, 3, .12, 0, 0, 0, root); mesh(G.box, yel, 0, dy + 3, lz, B * .82, .1, .5, 0, 0, 0, root); sh2Rail([[-B * .4, dy + 3.05, lz], [B * .4, dy + 3.05, lz]], .9, yel, root, .9); }
  }
  // two deck cranes between the bays, with lattice-like jibs
  for (const t of [.38, .6]) {
    const z = hl.zAt(t), y = hl.deckY(t), sx = B * .44;
    const cr = new THREE.Group(); cr.position.set(sx, y, z); root.add(cr);
    mesh(G.cyl, yel, 0, 2.6, 0, 1, 5.2, 1, 0, 0, 0, cr); mesh(G.box, yel, 0, 5.6, 0, 1.6, 1.2, 1.8, 0, 0, 0, cr); mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), -.81, 5.7, .3, .02, .6, .9, 0, 0, 0, cr);
    const jib = new THREE.Group(); jib.position.set(0, 5.4, 0); jib.rotation.set(0, Math.PI / 2 + (t > .5 ? .35 : -.25), 0); cr.add(jib);
    const jl = 9; for (const s of [-1, 1]) { sh2Line(jib, [s * .3, 0, 0], [s * .12, jl * .38, jl * .92], .07, yel); sh2Line(jib, [s * .3, -.3, 0], [s * .12, jl * .36, jl * .92], .05, yel); }
    for (let k = 1; k < 8; k++) { const f = k / 8; sh2Line(jib, [-.3 + .18 * f, jl * .38 * f, jl * .92 * f], [.3 - .18 * f, jl * .38 * f, jl * .92 * f], .03, yel); sh2Line(jib, [-.3 + .18 * f, jl * .38 * f, jl * .92 * f], [.3 - .18 * (f + .06), jl * .38 * (f + .06), jl * .92 * (f + .06)], .025, yel); }
    sh2Line(jib, [0, jl * .38, jl * .92], [0, 1.2, jl * .9], .02, dark); mesh(G.box, dark, 0, 1.0, jl * .9, .5, .3, .5, 0, 0, 0, jib);
    sh2Line(cr, [0, 6.4, 0], [0, 5.4 + jl * .38, 0], .03, dark);
  }
  // stern: mooring deck, bitts, ensign staff
  for (const s of [-1, 1]) { mesh(G.cyl, green, s * 1.8, hl.deckY(.04) + .5, hl.zAt(.04), .8, 1, .8, 0, 0, Math.PI / 2, root); mesh(G.cyl, dark, s * 2.6, hl.deckY(.02) + .3, hl.zAt(.02), .3, .6, .3, 0, 0, 0, root); }
  mesh(G.cyl, steel, 0, hl.deckY(0) + 1.4, hl.zAt(.005), .06, 2.8, .06, 0, 0, 0, root);
  sh2Lights(root, B * .56, sz + .9, by + 1.9);
  return sh2Merge(root);
}

/* ---------- the patrol cutter ---------- */
function sh2Patrol(T) {
  const root = new THREE.Group(), L = T.len, B = T.beam;
  const hl = sh2Hull({ L, B, fb: 2, D: 1.3, sheerF: 1.4, sheerA: 0, rake: 2.4, transom: .92, bilge: .5, flare: .3, fine: 1.25 });
  const hullT = sh2HullTex({ L, H: hl.H, D: 1.3, top: '#eef0f1', boot: '#1d1f22', anti: '#2c2f33', rust: .35, plate: 2.6, slash: [{ u: .66, w: .05, lean: .06, col: '#1f3f8f' }, { u: .72, w: .022, lean: .06, col: '#eef0f1' }, { u: .745, w: .03, lean: .06, col: '#d0262f' }] });
  const hullM = new THREE.MeshStandardMaterial({ map: hullT, roughness: .4, metalness: .1, side: THREE.DoubleSide });
  root.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, hullM));
  root.add(new THREE.Mesh(hl.dg, new THREE.MeshStandardMaterial({ map: sh2DeckTex('#6b6f72', 'steel'), roughness: .85 })));
  const steel = matC(0x9aa0a6, { roughness: .35, metalness: .7 }), dark = matC(0x1a1c1e, { roughness: .6 }), grey = new THREE.MeshStandardMaterial({ map: sh2PlainTex('#d6d9dc', .3), roughness: .45 }), white = matC(0xf2f3f4, { roughness: .4 });
  const blue = matC(0x1f3f8f, { roughness: .45 }), red = matC(0xd0262f, { roughness: .45 }), glass = matC(0x101820, { roughness: .06, metalness: .7 });
  // hull number, both sides, the right way round
  const num = sh2Text('P 714', 256, 80, '#16181c');
  for (const s of [-1, 1]) { const t = .55, p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1), num); p.position.set(s * (hl.halfB(t) * 1.012 + .06), hl.deckY(t) - .9, hl.zAt(t)); p.rotation.y = s * Math.PI / 2; root.add(p); }
  sh2Bulwark(hl, .6, 1, .9, grey, root, steel);
  for (const s of [-1, 1]) sh2Rail(Array.from({ length: 6 }, (_, i) => { const t = .03 + i * .11; return [s * hl.halfB(t) * .97, hl.deckY(t), hl.zAt(t)]; }), .95, steel, root, 1);
  // superstructure: a long raked deckhouse, a bridge with angled windows, a lattice-free enclosed mast
  const sz = hl.zAt(.5), sy = hl.deckY(.5), sw = B * .74, sd = L * .3;
  const winT = sh2WinTex('#d6d9dc', 'win'), roofM = matC(0xbfc3c7, { roughness: .6 });
  sh2Block(sw, 2.2, sd, winT, roofM, root, 0, sy, sz);
  // the bridge: a sloping front built from a trapezoid extrude
  const bs = new THREE.Shape(); bs.moveTo(-sd * .32, 0); bs.lineTo(sd * .3, 0); bs.lineTo(sd * .22, 2); bs.lineTo(-sd * .3, 2); bs.lineTo(-sd * .32, 0);
  const bg = new THREE.ExtrudeGeometry(bs, { depth: sw * .9, bevelEnabled: false }); bg.translate(0, 0, -sw * .45); bg.rotateY(-Math.PI / 2);
  const bm = new THREE.Mesh(bg, grey); bm.position.set(0, sy + 2.2, sz + sd * .12); root.add(bm);
  // raked window band round the front and sides
  const wf = new THREE.Mesh(new THREE.PlaneGeometry(sw * .86, .9), glass); wf.position.set(0, sy + 3.25, sz + sd * .12 + sd * .265); wf.rotation.x = -.24; root.add(wf);
  for (let i = 0; i <= 6; i++) mesh(G.box, grey, -sw * .43 + i * sw * .86 / 6, sy + 3.25, sz + sd * .12 + sd * .27, .08, .95, .06, -.24, 0, 0, root);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(sd * .42, .8), glass); p.position.set(s * sw * .451, sy + 3.25, sz + sd * .08); p.rotation.y = s * Math.PI / 2; root.add(p); }
  mesh(G.box, roofM, 0, sy + 4.25, sz + sd * .1, sw * .96, .14, sd * .66, 0, 0, 0, root);
  mesh(G.box, new THREE.MeshBasicMaterial({ color: 0x3a7bff }), 0, sy + 4.42, sz + sd * .3, 1.8, .2, .3, 0, 0, 0, root); // blue light bar
  for (const s of [-1, 1]) { mesh(G.cyl, steel, s * sw * .38, sy + 4.5, sz + sd * .32, .32, .34, .32, Math.PI / 2, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), s * sw * .38, sy + 4.5, sz + sd * .32 + .19, .26, .26, .04, 0, 0, 0, root); }
  // the mast: a tapered enclosed tower with a radome, radar and aerials
  const mzz = sz - sd * .05, my = sy + 4.3;
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(.35, .75, 3.2, 4), grey); tw.rotation.y = Math.PI / 4; tw.position.set(0, my + 1.6, mzz); root.add(tw);
  mesh(G.box, grey, 0, my + 2.9, mzz, 3.2, .15, .5, 0, 0, 0, root); mesh(G.sph, white, 0, my + 3.9, mzz, 1.1, 1.1, 1.1, 0, 0, 0, root); mesh(G.cyl, white, 0, my + 3.4, mzz, .9, .4, .9, 0, 0, 0, root);
  sh2Radar(root, 0, my + 2.3, mzz + .9, 2.6);
  for (const s of [-1, 1]) { mesh(G.cyl, white, s * 1.4, my + 3.6, mzz, .05, 1.6, .05, 0, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: s < 0 ? 0xff3030 : 0x30ff60 }), s * 1.5, my + 2.95, mzz, .17, .17, .17, 0, 0, 0, root); }
  for (const [m, dx] of [[blue, -.45], [white, 0], [red, .45]]) mesh(G.box, m, dx, my + 3.1, mzz - 1, .45, .6, .03, 0, 0, 0, root);
  // twin uptakes aft
  for (const s of [-1, 1]) sh2Funnel(.8, 1.2, 1.6, grey, blue, dark, root, s * sw * .28, sy + 2.2, sz - sd * .4, .16);
  // bow: water cannon on a pedestal, capstan, bitts
  const cz = hl.zAt(.76), cy = hl.deckY(.76);
  mesh(G.cyl, grey, 0, cy + .5, cz, .9, 1, .9, 0, 0, 0, root); const wc = new THREE.Group(); wc.position.set(0, cy + 1.1, cz); root.add(wc);
  mesh(G.box, steel, 0, .2, 0, .6, .5, .7, 0, 0, 0, wc); mesh(G.cyl, steel, 0, .45, .9, .16, 1.6, .16, Math.PI / 2 - .25, 0, 0, wc); mesh(G.cyl, dark, 0, .64, 1.68, .22, .2, .22, Math.PI / 2 - .25, 0, 0, wc);
  for (const t of [.86, .93]) for (const s of [-1, 1]) mesh(G.cyl, dark, s * 1.1, hl.deckY(t) + .3, hl.zAt(t), .28, .6, .28, 0, 0, 0, root);
  // stern: a launch ramp with a rescue RHIB sitting in it, davit crane
  const rz = hl.zAt(.12), ry = hl.deckY(.12);
  mesh(G.box, matC(0x4a4e52, { roughness: .9 }), 0, ry - .3, hl.zAt(.06), B * .46, .1, L * .2, .12, 0, 0, root);
  const rib = PROTO.dinghy.clone(); rib.scale.setScalar(.95); rib.position.set(0, ry - .05, rz); rib.rotation.x = .12; root.add(rib);
  const dv = new THREE.Group(); dv.position.set(B * .34, ry, hl.zAt(.24)); root.add(dv);
  mesh(G.cyl, steel, 0, 1.3, 0, .3, 2.6, .3, 0, 0, 0, dv); mesh(G.box, steel, -1.2, 2.6, -.4, 2.8, .25, .25, 0, .4, -.2, dv); sh2Line(dv, [-2.4, 2.3, -.9], [-2.4, .6, -.9], .02, dark);
  for (const s of [-1, 1]) { sh2Liferaft(root, s * (sw / 2 + .4), sy + .6, sz - sd * .2, 0); sh2Buoy(root, s * sw * .5 * 1.03, sy + 1.6, sz + sd * .3, Math.PI / 2); }
  mesh(G.cyl, steel, 0, hl.deckY(0) + 1.3, hl.zAt(.01), .05, 2.6, .05, 0, 0, 0, root);
  return sh2Merge(root);
}

/* ---------- the mothership: a big RIB, given a proper wheelhouse, radar arch and kit ---------- */
function sh2Mother(T) {
  const base = makeRIB(T), root = new THREE.Group(); root.add(base);
  const L = T.len, s = L / 6, yT = base.userData.yT || .44 * s, steel = matC(0xb0b5ba, { roughness: .3, metalness: .85 }), dark = matC(0x16181a, { roughness: .6 }), glass = matC(0x101820, { roughness: .06, metalness: .7 });
  const cab = matC(0xd8dadc, { roughness: .45 });
  const wz = L * .08, wy = yT;
  // a hardtop canopy over the aft deck on four poles, with a rolled cover along its edge
  const cz0 = -L * .2, cw = T.beam * .62, cdp = L * .26, ch = 2.5;
  for (const sx of [-1, 1]) for (const dz of [-.5, .5]) mesh(G.cyl, steel, sx * cw * .45, wy + ch / 2, cz0 + dz * cdp, .1, ch, .1, 0, 0, 0, root);
  mesh(G.box, matC(0x2b3a4a, { roughness: .8 }), 0, wy + ch + .05, cz0, cw * 1.05, .12, cdp * 1.08, 0, 0, 0, root);
  for (const sx of [-1, 1]) mesh(G.cyl, matC(0x3c4a3a, { roughness: .9 }), sx * cw * .53, wy + ch - .1, cz0, .22, cdp * 1.05, .22, Math.PI / 2, 0, 0, root);
  // crates and a tarp-covered stack under the canopy
  for (let i = 0; i < 4; i++) mesh(G.box, matC(0x7a5133, { roughness: .85 }), (i % 2 - .5) * .9, yT + .4 + Math.floor(i / 2) * .62, cz0 + .9, .8, .6, .8, 0, sh2rr(-.2, .2), 0, root);
  mesh(G.sph, matC(0x3c5a7a, { roughness: .9 }), 0, yT + .55, cz0 - .7, 1.8, 1, 1.4, 0, 0, 0, root);
  // radar arch with lights, a radome and twin searchlights
  const az = -L * .36;
  for (const sx of [-1, 1]) mesh(G.box, steel, sx * T.beam * .36, wy + 1.7, az, .12, 3.4, .16, 0, 0, sx * -.1, root);
  mesh(G.box, steel, 0, wy + 3.4, az, T.beam * .62, .16, .34, 0, 0, 0, root);
  mesh(G.cyl, matC(0xf2f2ee), 0, wy + 3.7, az, .9, .35, .9, 0, 0, 0, root);
  for (const sx of [-1, 1]) { mesh(G.cyl, steel, sx * .8, wy + 3.58, az + .15, .26, .3, .26, Math.PI / 2, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), sx * .8, wy + 3.58, az + .32, .22, .22, .04, 0, 0, 0, root); }
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, wy + 4.0, az, .16, .16, .16, 0, 0, 0, root);
  // fuel drums and a cargo net aft

  return sh2Merge(root);
}

/* ---------- small boats: textured tubes (panel seams, handles, scuffs) and hulls, rebuilt with uvs kept ---------- */
function sh2TubeTex() {
  return tex(1024, 64, (c, w, h) => {
    c.fillStyle = '#d6d6d6'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.02, .07)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(4, 30), sh2rr(1, 4)); }
    for (let x = 0; x < w; x += 64) { c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(x, 0, 4, h); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x + 4, 0, 3, h); } // glued panel seams
    c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, h * .44, w, h * .14); c.fillStyle = 'rgba(255,255,255,.1)'; c.fillRect(0, h * .45, w, 2); // rubbing strake
    for (let x = 40; x < w; x += 128) { c.fillStyle = 'rgba(15,15,15,.9)'; c.fillRect(x, h * .12, 30, 8); c.fillRect(x, h * .78, 30, 8); } // grab handles
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(60,50,40,${sh2rr(.06, .2)})`; c.beginPath(); c.ellipse(sh2R() * w, sh2rr(h * .5, h), sh2rr(6, 30), sh2rr(2, 6), 0, 0, TAU); c.fill(); } // grime along the waterline
  }, 1, 1);
}
function sh2RibHullTex() {
  return tex(256, 256, (c, w, h) => {
    c.fillStyle = '#d8d8d8'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.02, .07)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(4, 30), sh2rr(2, 6)); }
    for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(0,0,0,${sh2rr(.1, .25)})`; c.lineWidth = 1; c.beginPath(); const x = sh2R() * w, y = sh2R() * h; c.moveTo(x, y); c.lineTo(x + sh2rr(-30, 30), y + sh2rr(-4, 4)); c.stroke(); } // scratches
  }, 2, 2);
}
try {
  const tt = sh2TubeTex(), ht = sh2RibHullTex();
  BT.mother.aframe = false; /* the mothership gets its own radar arch */
  for (const k of ['dinghy', 'runner', 'cargo', 'armour', 'mother']) { BT[k].tubeMap = tt; BT[k].hullMap = ht; PROTO[k] = makeRIB(BT[k]); }
} catch (e) { console.warn('ships2 ribs', e); }

/* swap the boss prototypes in (Boat clones PROTO when it spawns, so this takes effect for every boss) */
try {
  PROTO.trawler = sh2Trawler(BT.trawler);
  PROTO.cargoship = sh2Cargo(BT.cargoship);
  PROTO.coastguard = sh2Patrol(BT.coastguard);
  PROTO.mother = sh2Mother(BT.mother);
} catch (e) { console.warn('ships2', e); }
