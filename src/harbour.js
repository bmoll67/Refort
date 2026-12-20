// ================= V3 (dev): the harbour =================
/* A small working harbour cut into the chalk to the left of the casino: a stone-lined notch with a quay at its foot, two breakwaters
   reaching out to sea round an outer basin, timber pontoons with boats moored, a harbour master's office, a boat shed, stairs up the cut
   to the clifftop and a sign facing inland. The navy's ships put out from here. Everything is built only in dev mode (the V3 Navy update),
   every surface is box-projected in world metres with high-resolution painted textures, and every hull collides with the stonework,
   the pontoons and the moored boats. */
var HB = { col: [], moored: [], lamps: [], beacons: [], g: null }; // var: other files may ask before this one has run
if (HARB.on) (() => {
  const X0 = HARB.x0, X1 = HARB.x1, ZB = HARB.zb, QY = 2.6, CL = CLIFF;
  const RF = ZB + 2.8, AF = ZB + 13, WIN = X0 + 4.2, EIN = X1 - 4.2, ZE = 72, HE0 = 92, HE1 = 120;
  const zw0 = edgeZ0(X0) + 2, ze0 = edgeZ0(X1) + 2;
  Object.assign(HB, { X0, X1, ZB, QY, RF, AF, WIN, EIN, ZE, HE0, HE1 });
  const TR = MOBILE ? 1024 : 2048, TS = MOBILE ? 512 : 1024;
  let seed = 911; const hR = () => (seed = (seed * 16807) % 2147483647) / 2147483647, hr = (a, b) => a + hR() * (b - a);

  /* ---------- textures: each a colour map and a matching bump map drawn with the same layout ---------- */
  const pair = (W, H, draw) => {
    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = W; a.height = b.height = H;
    draw(a.getContext('2d'), b.getContext('2d'), W, H);
    const mk = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; };
    return { map: mk(a, true), bump: mk(b, false) };
  };
  const speck = (c, W, H, n, cols, sz) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[(hR() * cols.length) | 0]; const s = sz * hr(.4, 1.4); c.fillRect(hR() * W, hR() * H, s, s); } };
  const blot = (c, x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const wrapRect = (c, x, y, w, h, W) => { c.fillRect(x, y, w, h); if (x + w > W) c.fillRect(x - W, y, w, h); };

  /* dressed Portland-type ashlar: 4 m square, courses of 0.38-0.52 m, blocks 0.6-1.4 m, pale buff stone with tooling, chips, weather streaks and lichen */
  const STONE = pair(TR, TR, (c, b, W, H) => {
    const pm = W / 4; c.fillStyle = '#8f8a80'; c.fillRect(0, 0, W, H); b.fillStyle = '#2a2a2a'; b.fillRect(0, 0, W, H);
    const nC = 9, hs = Array.from({ length: nC }, () => hr(.38, .52)), sum = hs.reduce((a, v) => a + v, 0); let y = 0; const mor = Math.max(3, pm * .012);
    for (let r = 0; r < nC; r++) {
      const h = hs[r] / sum * H; let x = hr(0, W);
      const x0 = x; let first = true;
      while (first || x < x0 + W - pm * .5) { first = false; let w = hr(.6, 1.4) * pm; if (x + w > x0 + W - pm * .5) w = x0 + W - x; const bx = x % W;
        const v = hr(-14, 14), base = [196 + v, 189 + v, 172 + v * .8].map(n => Math.round(n)); c.fillStyle = `rgb(${base})`;
        wrapRect(c, bx + mor / 2, y + mor / 2, w - mor, h - mor, W); b.fillStyle = `rgb(${170 + v},${170 + v},${170 + v})`; wrapRect(b, bx + mor / 2, y + mor / 2, w - mor, h - mor, W);
        // arris shading: a darker, rounded edge on every block
        for (const [cx, cb] of [[c, 'rgba(60,55,45,.18)'], [b, 'rgba(0,0,0,.35)']]) { cx.strokeStyle = cb; cx.lineWidth = pm * .025; for (const ox of [0, -W]) cx.strokeRect(bx + ox + mor / 2 + pm * .012, y + mor / 2 + pm * .012, w - mor - pm * .024, h - mor - pm * .024); }
        // tooling: fine diagonal chisel marks
        c.strokeStyle = 'rgba(90,84,70,.07)'; c.lineWidth = 1; for (let k = 0; k < w / 3; k++) { const tx = bx + hR() * w, ty = y + hR() * h; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + pm * .05, ty + pm * .05); c.stroke(); }
        if (hR() < .25) { const cx = bx + (hR() < .5 ? mor : w - mor), cy = y + (hR() < .5 ? mor : h - mor), r = pm * hr(.03, .08); c.fillStyle = 'rgba(120,112,98,.9)'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); b.fillStyle = 'rgba(40,40,40,1)'; b.beginPath(); b.arc(cx, cy, r, 0, TAU); b.fill(); } // chipped corners
        if (hR() < .3) { c.globalAlpha = .25; blot(c, bx + w / 2, y + h / 2, w * .6, `rgba(${hR() < .5 ? '120,110,90' : '215,210,195'},.6)`); c.globalAlpha = 1; } // a weathered or a fresh block
        x += w; }
      y += h;
    }
    speck(c, W, H, W * 60, ['rgba(80,75,65,.25)', 'rgba(230,225,210,.25)', 'rgba(120,115,100,.2)'], pm * .006); speck(b, W, H, W * 40, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.18)'], pm * .006);
    for (let i = 0; i < 40; i++) { const sx = hR() * W, sw = hr(.05, .25) * pm, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(70,66,58,.16)'); g.addColorStop(1, 'rgba(70,66,58,0)'); c.fillStyle = g; c.fillRect(sx, hR() * H * .5, sw, H * hr(.2, .6)); } // rain streaks
    for (let i = 0; i < 90; i++) blot(c, hR() * W, hR() * H, pm * hr(.03, .12), hR() < .6 ? 'rgba(170,165,80,.45)' : 'rgba(225,215,160,.45)'); // lichen
  });
  /* granite coping and quay edge stones: darker, speckled, big blocks with tooled faces */
  const GRAN = pair(TS, TS, (c, b, W, H) => {
    const pm = W / 2; c.fillStyle = '#5f6266'; c.fillRect(0, 0, W, H); b.fillStyle = '#202020'; b.fillRect(0, 0, W, H);
    for (let x = 0; x < W;) { const w = hr(.7, 1.1) * pm, v = hr(-10, 10); c.fillStyle = `rgb(${120 + v},${122 + v},${126 + v})`; c.fillRect(x + 3, 0, w - 6, H); b.fillStyle = `rgb(${165 + v},${165 + v},${165 + v})`; b.fillRect(x + 3, 0, w - 6, H); x += w; }
    speck(c, W, H, W * 50, ['#2b2c2e', '#d9d6d0', '#8a8c90', '#a0835e'], 2); speck(b, W, H, W * 30, ['rgba(0,0,0,.3)', 'rgba(255,255,255,.3)'], 2);
  });
  /* cast concrete for the quay and pier decks: 6 m square, board marks, joints every 3 m, aggregate, oil and rust stains, tyre polish */
  const CONC = pair(TR, TR, (c, b, W, H) => {
    const pm = W / 6; c.fillStyle = '#a4a29b'; c.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 260; i++) blot(c, hR() * W, hR() * H, pm * hr(.2, .9), `rgba(${hR() < .5 ? '120,118,110' : '190,188,180'},.22)`);
    speck(c, W, H, W * 90, ['rgba(70,68,62,.35)', 'rgba(220,218,210,.3)', 'rgba(140,120,95,.3)'], pm * .01); speck(b, W, H, W * 70, ['rgba(0,0,0,.25)', 'rgba(255,255,255,.2)'], pm * .01);
    c.strokeStyle = 'rgba(90,88,82,.12)'; c.lineWidth = 1; for (let y = 0; y < H; y += pm * .15) { c.beginPath(); c.moveTo(0, y + hr(-1, 1)); c.lineTo(W, y + hr(-1, 1)); c.stroke(); } // board marks
    for (const k of [0, 3]) { const p = k * pm; c.fillStyle = 'rgba(40,38,34,.55)'; c.fillRect(p - 3, 0, 6, H); c.fillRect(0, p - 3, W, 6); b.fillStyle = '#202020'; b.fillRect(p - 3, 0, 6, H); b.fillRect(0, p - 3, W, 6); } // expansion joints
    for (let i = 0; i < 14; i++) blot(c, hR() * W, hR() * H, pm * hr(.15, .5), 'rgba(30,28,25,.35)'); // oil
    for (let i = 0; i < 8; i++) blot(c, hR() * W, hR() * H, pm * hr(.1, .3), 'rgba(140,80,40,.3)'); // rust
    for (let i = 0; i < 6; i++) { c.strokeStyle = 'rgba(50,48,45,.12)'; c.lineWidth = pm * .2; c.beginPath(); const y0 = hR() * H; c.moveTo(0, y0); c.bezierCurveTo(W * .3, y0 + hr(-200, 200), W * .7, y0 + hr(-200, 200), W, y0); c.stroke(); } // tyre polish
    for (let i = 0; i < 30; i++) { c.strokeStyle = 'rgba(50,48,44,.35)'; c.lineWidth = 1.5; c.beginPath(); let x = hR() * W, y = hR() * H; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += hr(-20, 20); y += hr(-20, 20); c.lineTo(x, y); } c.stroke(); } // hairline cracks
  });
  /* weathered hardwood decking: planks 0.2 m wide running along u, grain, gaps, iron nails */
  const WOOD = pair(TS, TS, (c, b, W, H) => {
    const pm = W / 2, pw = pm * .2; c.fillStyle = '#1a1410'; c.fillRect(0, 0, W, H); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += pw) { const v = hr(-15, 15); c.fillStyle = `rgb(${118 + v},${100 + v},${80 + v})`; c.fillRect(0, y + 2, W, pw - 4); b.fillStyle = `rgb(${180 + v},${180 + v},${180 + v})`; b.fillRect(0, y + 2, W, pw - 4);
      for (let k = 0; k < 14; k++) { c.strokeStyle = `rgba(${hR() < .5 ? '60,48,36' : '160,145,120'},.25)`; c.lineWidth = hr(.6, 1.6); c.beginPath(); const yy = y + 4 + hR() * (pw - 8); c.moveTo(0, yy); for (let x = 0; x <= W; x += 32) c.lineTo(x, yy + Math.sin(x * .02 + k) * 2.5); c.stroke(); }
      const cut = hR() * W; c.fillStyle = '#1a1410'; c.fillRect(cut, y, 3, pw); b.fillStyle = '#000'; b.fillRect(cut, y, 3, pw); // butt joint
      for (const nx of [cut + 10, cut - 12, cut + W / 2]) for (const ny of [y + pw * .3, y + pw * .7]) { c.fillStyle = '#3a3634'; c.fillRect((nx + W) % W, ny, 4, 4); } }
    for (let i = 0; i < 40; i++) blot(c, hR() * W, hR() * H, pm * hr(.05, .2), 'rgba(200,200,190,.2)'); // salt bloom
  });
  /* red brick, Flemish bond, with burnt headers and lime mortar */
  const BRICK = pair(TS, TS, (c, b, W, H) => {
    const rows = 26, rh = H / rows, L = W / 9, hd = L / 2; c.fillStyle = '#b5ab98'; c.fillRect(0, 0, W, H); b.fillStyle = '#303030'; b.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) { let x = r % 2 ? -hd * .75 : 0; let k = 0; while (x < W) { const hdr = k % 2 === 1, w = hdr ? hd : L, v = hr(-18, 18), burnt = hdr && hR() < .6;
      c.fillStyle = burnt ? `rgb(${88 + v},${48 + v * .5},${38 + v * .4})` : `rgb(${150 + v},${70 + v * .6},${52 + v * .5})`; wrapRect(c, x + 2, r * rh + 2, w - 4, rh - 4, W); b.fillStyle = `rgb(${175 + v},${175 + v},${175 + v})`; wrapRect(b, x + 2, r * rh + 2, w - 4, rh - 4, W); x += w; k++; } }
    speck(c, W, H, W * 25, ['rgba(40,20,15,.3)', 'rgba(220,180,150,.25)'], 2);
  });
  /* blue-grey Welsh slate in staggered courses */
  const SLATE = pair(TS, TS, (c, b, W, H) => {
    const rows = 8, rh = H / rows, sw = W / 6; c.fillStyle = '#1e2328'; c.fillRect(0, 0, W, H); b.fillStyle = '#000'; b.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) for (let x = (r % 2) * sw / 2 - sw; x < W; x += sw) { const v = hr(-10, 10); c.fillStyle = `rgb(${66 + v},${72 + v},${80 + v})`; wrapRect(c, x + 2, r * rh, sw - 4, rh - 3, W);
      const g = b.createLinearGradient(0, r * rh, 0, r * rh + rh); g.addColorStop(0, '#606060'); g.addColorStop(1, '#d0d0d0'); b.fillStyle = g; wrapRect(b, x + 2, r * rh, sw - 4, rh - 3, W); }
    speck(c, W, H, W * 20, ['rgba(150,160,170,.2)', 'rgba(20,24,28,.3)'], 2);
  });
  /* corrugated steel cladding, painted, with rust runs */
  const CORR = pair(TS, TS, (c, b, W, H) => {
    const p = W / 24; for (let x = 0; x < W; x++) { const s = Math.sin(x / p * TAU) * .5 + .5; c.fillStyle = `rgb(${Math.round(64 + s * 30)},${Math.round(96 + s * 30)},${Math.round(104 + s * 30)})`; c.fillRect(x, 0, 1, H); b.fillStyle = `rgb(${Math.round(s * 255)},${Math.round(s * 255)},${Math.round(s * 255)})`; b.fillRect(x, 0, 1, H); }
    for (let i = 0; i < 25; i++) { const x = hR() * W, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(140,70,30,.5)'); g.addColorStop(1, 'rgba(140,70,30,0)'); c.fillStyle = g; c.fillRect(x, hR() * H * .4, hr(3, 8), H * hr(.2, .5)); }
    c.fillStyle = 'rgba(40,40,40,.5)'; for (let y = 0; y < H; y += H / 3) for (let x = 0; x < W; x += p) c.fillRect(x + p / 2 - 2, y + 8, 4, 4); // fixings
  });
  const grain = typeof nvGrainTex === 'function' ? nvGrainTex() : null;
  const M = {
    stone: std({ map: STONE.map, bumpMap: STONE.bump, bumpScale: .9, roughness: .9, vertexColors: true }),
    gran: std({ map: GRAN.map, bumpMap: GRAN.bump, bumpScale: .6, roughness: .75, vertexColors: true }),
    conc: std({ map: CONC.map, bumpMap: CONC.bump, bumpScale: .5, roughness: .92 }),
    wood: std({ map: WOOD.map, bumpMap: WOOD.bump, bumpScale: .8, roughness: .85, vertexColors: true }),
    brick: std({ map: BRICK.map, bumpMap: BRICK.bump, bumpScale: .7, roughness: .9 }),
    slate: std({ map: SLATE.map, bumpMap: SLATE.bump, bumpScale: .9, roughness: .6, metalness: .1 }),
    corr: std({ map: CORR.map, bumpMap: CORR.bump, bumpScale: 1.4, roughness: .5, metalness: .5 }),
    white: std({ color: 0xf1efe8, roughness: .55, map: grain }), black: std({ color: 0x1c1d1f, roughness: .45, metalness: .5, map: grain }),
    steel: std({ color: 0x8c949a, roughness: .35, metalness: .85, map: grain }), rust: std({ color: 0x7a4a2e, roughness: .8, metalness: .4, map: grain }),
    yel: std({ color: 0xe4b52a, roughness: .5, map: grain }), red: std({ color: 0xc23128, roughness: .5, map: grain }), green: std({ color: 0x2f8a3e, roughness: .5, map: grain }), navy: std({ color: 0x1f2f4a, roughness: .5, map: grain }),
    glass: std({ color: 0x24313d, roughness: .08, metalness: .9 }), tyre: std({ color: 0x151515, roughness: .9 }), rope: std({ color: 0xb59a6a, roughness: .95, map: grain }),
    lampOn: new THREE.MeshBasicMaterial({ color: 0xfff1c8 }), redL: new THREE.MeshBasicMaterial({ color: 0xff3020 }), grnL: new THREE.MeshBasicMaterial({ color: 0x30ff60 }),
  };
  /* box-projected metres per texture tile, per material */
  const TILE = new Map([[M.stone, 4], [M.gran, 2], [M.conc, 6], [M.wood, 2], [M.brick, 2], [M.slate, 2], [M.corr, 2.4]]);
  const DEF_TILE = 1.2;

  /* ---------- geometry: every piece is placed in world space, given box-projected uvs and (on stone) a tide band, then merged by material ---------- */
  const parts = new Map(); const put = (m, g) => { if (!parts.has(m)) parts.set(m, []); parts.get(m).push(g); };
  const tide = y => y < -.2 ? [.32, .36, .28] : y < .9 ? [.32 + (y + .2) / 1.1 * .3, .36 + (y + .2) / 1.1 * .26, .28 + (y + .2) / 1.1 * .28] : y < 1.8 ? [.62 + (y - .9) / .9 * .38, .62 + (y - .9) / .9 * .38, .56 + (y - .9) / .9 * .44] : [1, 1, 1];
  const add = (geo, m, mat4) => {
    if (mat4) geo.applyMatrix4(mat4);
    let g = typeof nvTri === 'function' ? nvTri(geo, TILE.get(m) || DEF_TILE, null) : geo.toNonIndexed(); if (!g.attributes.normal) g.computeVertexNormals();
    if (m.vertexColors) { const p = g.attributes.position, col = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const t = m === M.wood ? [1, 1, 1] : tide(p.getY(i)); col.set(t, i * 3); } g.setAttribute('color', new THREE.BufferAttribute(col, 3)); }
    put(m, g); return g;
  };
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
  const tr = (x, y, z, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1) => _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz, 'YXZ')), _s.set(sx, sy, sz)).clone();
  /* a box by its extents, subdivided in height so the tide band shades smoothly */
  const box = (m, x0, x1, y0, y1, z0, z1) => { const w = x1 - x0, h = y1 - y0, d = z1 - z0; return add(new THREE.BoxGeometry(w, h, d, 1, Math.max(1, Math.ceil(h / .45)), 1), m, tr((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); };
  const boxR = (m, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) => add(new THREE.BoxGeometry(w, h, d), m, tr(x, y, z, ry, rx, rz));
  const cyl = (m, x, y, z, r0, r1, h, seg = 16, rx = 0, ry = 0, rz = 0) => add(new THREE.CylinderGeometry(r0, r1, h, seg), m, tr(x, y, z, ry, rx, rz));
  const sph = (m, x, y, z, r, seg = 12) => add(new THREE.SphereGeometry(r, seg, Math.max(6, seg / 2)), m, tr(x, y, z));
  const col = (x0, x1, z0, z1, kind) => HB.col.push({ x0, x1, z0, z1, kind });

  /* ---------- the cut: stone-lined walls up both sides and across the back, from below the sea to the clifftop ---------- */
  const wallTop = CL + .55;
  box(M.stone, X0 - 2.6, WIN, -4, wallTop - .35, ZB - 1, zw0); box(M.gran, X0 - 2.7, WIN + .1, wallTop - .35, wallTop, ZB - 1, zw0); // west cut face
  box(M.stone, EIN, X1 + 2.6, -4, wallTop - .35, ZB - 1, ze0); box(M.gran, EIN - .1, X1 + 2.7, wallTop - .35, wallTop, ZB - 1, ze0); // east cut face
  box(M.stone, X0 - 2.6, X1 + 2.6, -4, wallTop - .35, ZB - 2, RF); box(M.gran, X0 - 2.7, X1 + 2.7, wallTop - .35, wallTop, ZB - 2, RF + .12); // the back revetment
  // pilasters and a string course to break up the tall back wall, and relieving arches at quay level
  for (let x = WIN + 6; x < EIN - 3; x += 7.5) { box(M.stone, x - .7, x + .7, QY, wallTop - .35, RF, RF + .45); box(M.gran, x - .85, x + .85, QY, QY + .5, RF, RF + .6); }
  box(M.gran, WIN, EIN, 8.2, 8.6, RF, RF + .3);
  for (const s of [-1, 1]) { const xf = s < 0 ? WIN : EIN; for (let z = ZB + 4; z < (s < 0 ? zw0 : ze0) - 2; z += 7.5) box(M.stone, s < 0 ? xf : xf - .45, s < 0 ? xf + .45 : xf, QY, wallTop - .35, z - .7, z + .7); box(M.gran, s < 0 ? xf : xf - .3, s < 0 ? xf + .3 : xf, 8.2, 8.6, RF, s < 0 ? zw0 : ze0); }
  col(X0 - 2.6, WIN, ZB - 1, zw0, 'wall'); col(EIN, X1 + 2.6, ZB - 1, ze0, 'wall');

  /* ---------- the quay at the foot of the cut: stone face with a granite coping, a concrete apron ---------- */
  box(M.stone, WIN, EIN, -4, QY - .35, RF, AF); box(M.gran, WIN, EIN, QY - .35, QY + .02, AF - .9, AF + .08); box(M.conc, WIN, EIN, QY - .4, QY, RF, AF - .9);
  col(WIN, EIN, RF - 2, AF, 'quay');

  /* ---------- the breakwaters: a stone pier with a concrete deck and a tall seaward parapet, a rubble mound outside, and a head with a beacon ---------- */
  const pier = (xa, xb, za, zb, seaSide) => { // seaSide: 'w', 'e' or 'n' - which edge carries the parapet
    box(M.stone, xa, xb, -4, QY - .35, za, zb); box(M.conc, xa, xb, QY - .4, QY, za, zb);
    if (seaSide === 'w') { box(M.stone, xa, xa + 1.2, QY, QY + 1.2, za, zb); box(M.gran, xa - .05, xa + 1.25, QY + 1.2, QY + 1.5, za, zb); box(M.gran, xb - .6, xb + .05, QY - .35, QY + .05, za, zb); }
    if (seaSide === 'e') { box(M.stone, xb - 1.2, xb, QY, QY + 1.2, za, zb); box(M.gran, xb - 1.25, xb + .05, QY + 1.2, QY + 1.5, za, zb); box(M.gran, xa - .05, xa + .6, QY - .35, QY + .05, za, zb); }
    if (seaSide === 'n') { box(M.stone, xa, xb, QY, QY + 1.2, zb - 1.2, zb); box(M.gran, xa, xb, QY + 1.2, QY + 1.5, zb - 1.25, zb + .05); box(M.gran, xa, xb, QY - .35, QY + .05, za - .05, za + .6); }
    col(xa, xb, za, zb, 'pier');
  };
  pier(X0 - 2.6, WIN, zw0, ZE - 7, 'w'); pier(X0 - 2.6, HE0, ZE - 7, ZE, 'n');
  pier(EIN, X1 + 2.6, ze0, ZE - 7, 'e'); pier(HE1, X1 + 2.6, ZE - 7, ZE, 'n');
  /* rubble mound: big rough blocks of rock tumbled against the seaward faces */
  { /* a handful of distinct rock shapes, each a lumpy, smooth-shaded boulder with a few broken flat faces */
    const rockGs = Array.from({ length: 6 }, () => { const g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position, cuts = Array.from({ length: 8 }, () => new THREE.Vector3(hr(-1, 1), hr(-.5, 1), hr(-1, 1)).normalize()), f = [hr(1, 3), hr(1, 3), hr(1, 3)], v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)); let k = 1 + .1 * Math.sin(v.x * f[0] * 2 + v.y * 3) * Math.cos(v.z * f[1] * 2) + .05 * Math.sin(v.y * f[2] * 7 + v.x * 6); for (const c of cuts) { const d = v.dot(c); if (d > .62) k = Math.min(k, .62 / d); } /* broken faces where the quarry split it */ v.multiplyScalar(k); v.y *= .72; v.x *= 1.15; p.setXYZ(i, v.x, v.y, v.z); }
      g.computeVertexNormals(); { const n = g.attributes.normal, acc = new Map(), key = i => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; // smooth shading: average the normals of coincident vertices
        for (let i = 0; i < p.count; i++) { const k = key(i), a = acc.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); acc.set(k, a); }
        for (let i = 0; i < p.count; i++) { const a = acc.get(key(i)), l = Math.hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); } }
      return g; });
    const rockM = std({ map: GRAN.map, bumpMap: GRAN.bump, bumpScale: 1.6, roughness: 1, color: 0x9a968c, vertexColors: true });
    const rocks = []; const rock = (x, z) => { const s = hr(1, 2.2), y = hr(-1.4, .9); rocks.push([x, y, z, s]); };
    for (let z = zw0 + 2; z < ZE + 3; z += 1.6) for (let k = 0; k < 3; k++) rock(X0 - 3.4 - k * 1.9 + hr(-.5, .5), z + hr(-.6, .6));
    for (let z = ze0 + 2; z < ZE + 3; z += 1.6) for (let k = 0; k < 3; k++) rock(X1 + 3.4 + k * 1.9 + hr(-.5, .5), z + hr(-.6, .6));
    for (const [xa, xb] of [[X0 - 9, HE0 + 2], [HE1 - 2, X1 + 9]]) for (let x = xa; x < xb; x += 1.6) for (let k = 0; k < 3; k++) rock(x + hr(-.5, .5), ZE + .8 + k * 1.9 + hr(-.5, .5));
    for (const [x, y, z, s] of rocks) { const g = rockGs[(hR() * rockGs.length) | 0].clone(); g.applyMatrix4(tr(x, y, z, hr(0, TAU), hr(-.4, .4), hr(-.4, .4), s, s, s)); add(g, rockM); }
    TILE.set(rockM, 2);
    col(X0 - 9.5, X0 - 2.6, zw0, ZE + 6, 'rocks'); col(X1 + 2.6, X1 + 9.5, ze0, ZE + 6, 'rocks'); col(X0 - 9.5, HE0 + 2.5, ZE, ZE + 6.5, 'rocks'); col(HE1 - 2.5, X1 + 9.5, ZE, ZE + 6.5, 'rocks'); }

  /* ---------- pier heads: a small lighthouse on each, red to port and green to starboard as you come in ---------- */
  const beacon = (x, z, lit) => {
    cyl(M.white, x, QY + 3.2, z, .85, 1.15, 6.4, 24); cyl(M.gran, x, QY + .2, z, 1.4, 1.5, .4, 24);
    for (let k = 0; k < 2; k++) cyl(lit === M.redL ? M.red : M.green, x, QY + 1.4 + k * 2.6, z, 1.12 - k * .12, 1.14 - k * .12, .5, 24); // colour bands
    cyl(M.black, x, QY + 6.55, z, 1.3, 1.3, .12, 24); // gallery
    for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; cyl(M.black, x + Math.cos(a) * 1.22, QY + 7, z + Math.sin(a) * 1.22, .03, .03, .8, 6); }
    cyl(M.black, x, QY + 7.4, z, 1.24, 1.24, .05, 24); cyl(M.glass, x, QY + 7.2, z, .6, .6, 1, 16);
    const l = new THREE.Mesh(new THREE.SphereGeometry(.42, 14, 10), lit); l.position.set(x, QY + 7.2, z); HB.beacons.push(l);
    add(new THREE.ConeGeometry(.75, .7, 16), M.black, tr(x, QY + 8.05, z)); sph(M.black, x, QY + 8.5, z, .14, 8);
    add(new THREE.BoxGeometry(.7, 1.9, .06), M.black, tr(x + (x < (X0 + X1) / 2 ? .9 : -.9), QY + 1.4, z + .87)); // door
  };
  beacon(X0 + 1.4, ZE - 3, M.redL); beacon(X1 - 1.4, ZE - 3, M.grnL);

  /* ---------- quayside furniture ---------- */
  const bollard = (x, z) => { cyl(M.black, x, QY + .32, z, .22, .26, .64, 16); cyl(M.black, x, QY + .68, z, .34, .3, .14, 16); cyl(M.black, x, QY + .03, z, .38, .38, .06, 16); };
  const lamp = (x, z) => { cyl(M.black, x, QY + 2.4, z, .07, .1, 4.8, 10); cyl(M.black, x, QY + .25, z, .22, .25, .5, 12); const c = new THREE.Mesh(new THREE.CylinderGeometry(.16, .24, .5, 8), M.glass); c.position.set(x, QY + 5.05, z); HB.g_extra.push(c);
    add(new THREE.ConeGeometry(.34, .32, 8), M.black, tr(x, QY + 5.46, z)); const b = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), M.lampOn); b.position.set(x, QY + 5.0, z); HB.lamps.push(b); };
  const ladder = (x, z, nx, nz) => { const ox = nx * .08, oz = nz * .08, ry = Math.atan2(nx, nz); for (const s of [-.22, .22]) boxR(M.steel, x + ox + Math.cos(ry) * s, QY / 2 - 1.2, z + oz - Math.sin(ry) * s, .05, QY + 2.4, .05, ry); for (let y = -2.2; y < QY; y += .3) boxR(M.steel, x + ox, y, z + oz, .44, .035, .035, ry); };
  const fender = (x, y, z, ry) => { add(new THREE.TorusGeometry(.42, .17, 10, 20), M.tyre, tr(x, y, z, ry)); cyl(M.rope, x, y + .7, z, .02, .02, 1.1, 5); };
  const lifebuoy = (x, z, ry) => { boxR(M.white, x, QY + .9, z, .1, 1.8, .1, ry); boxR(M.white, x, QY + 1.5, z, .9, .9, .05, ry); const r = add(new THREE.TorusGeometry(.32, .08, 8, 24), M.red, tr(x + Math.sin(ry) * .06, QY + 1.5, z + Math.cos(ry) * .06, ry)); };
  HB.g_extra = [];
  for (let x = WIN + 3; x < EIN - 2; x += 7) bollard(x, AF - .6);
  for (let z = zw0 + 4; z < ZE - 8; z += 9) { bollard(WIN - .6, z); fender(WIN + .2, .9, z + 4.5, Math.PI / 2); }
  for (let z = ze0 + 6; z < ZE - 8; z += 9) { bollard(EIN + .6, z); fender(EIN - .2, .9, z + 4.5, Math.PI / 2); }
  for (let x = WIN + 6.5; x < EIN - 3; x += 14) { ladder(x, AF + .04, 0, 1); fender(x + 3.5, .9, AF + .2, 0); }
  for (let z = zw0 + 10; z < ZE - 8; z += 18) ladder(WIN + .04, z, 1, 0); for (let z = ze0 + 10; z < ZE - 8; z += 18) ladder(EIN - .04, z, -1, 0);
  for (let x = WIN + 10; x < EIN - 4; x += 16) lamp(x, AF - 2.2);
  for (let z = zw0 + 8; z < ZE - 6; z += 16) lamp(WIN - 2.2, z); for (let z = ze0 + 8; z < ZE - 6; z += 16) lamp(EIN + 2.2, z);
  lifebuoy(WIN + 1.2, AF - 1.6, 0); lifebuoy(EIN - 1.2, AF - 1.6, 0); lifebuoy(WIN - 1.6, ZE - 14, Math.PI / 2); lifebuoy(EIN + 1.6, ZE - 14, -Math.PI / 2);
  /* painted safety line along every quay edge */
  box(M.yel, WIN + .2, EIN - .2, QY + .005, QY + .02, AF - 1.25, AF - 1.1);
  box(M.yel, WIN - 1.1, WIN - .95, QY + .005, QY + .02, zw0, ZE - 7.5); box(M.yel, EIN + .95, EIN + 1.1, QY + .005, QY + .02, ze0, ZE - 7.5);

  /* ---------- the stairs: two flights up the back wall from the quay to the clifftop, solid masonry with iron railings ---------- */
  { const sx0 = WIN + .2, sx1 = WIN + 15, mid = (QY + wallTop) / 2, w = 2.2;
    const flight = (xa, xb, ya, yb, za, zb) => { const n = Math.round(Math.abs(yb - ya) / .19), dx = (xb - xa) / n, dy = (yb - ya) / n; for (let i = 0; i < n; i++) { const x = xa + dx * (i + .5), y = ya + dy * (i + 1); box(M.stone, Math.min(x - dx / 2, x + dx / 2), Math.max(x - dx / 2, x + dx / 2), QY - .1, y - .06, za, zb); box(M.gran, Math.min(x - dx / 2, x + dx / 2) - .02, Math.max(x - dx / 2, x + dx / 2) + .02, y - .06, y, za - .02, zb + .02); } };
    flight(sx0 + .2, sx1 - 2.4, QY, mid, RF, RF + w); box(M.stone, sx1 - 2.4, sx1, QY - .1, mid - .06, RF, RF + 2 * w + .3); box(M.gran, sx1 - 2.45, sx1 + .05, mid - .06, mid, RF, RF + 2 * w + .35); // first flight and its landing
    flight(sx1 - 2.4, sx0 + 3.2, mid, wallTop, RF + w + .3, RF + 2 * w + .3); box(M.stone, sx0, sx0 + 3.2, QY - .1, wallTop - .06, RF + w + .3, RF + 2 * w + .3); box(M.gran, sx0 - .02, sx0 + 3.22, wallTop - .06, wallTop, RF - 3, RF + 2 * w + .32); // second flight, top landing onto the clifftop
    box(M.stone, sx0, sx1, QY - .1, mid - 1.2, RF + w, RF + w + .3); // the wall under the upper flight
    const rail = (xa, ya, xb, yb, z) => { const n = Math.max(2, Math.round(Math.hypot(xb - xa, yb - ya) / 1.4)); for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, y = ya + (yb - ya) * i / n; cyl(M.black, x, y + .5, z, .025, .025, 1, 6); } const L = Math.hypot(xb - xa, yb - ya), a = Math.atan2(yb - ya, xb - xa); boxR(M.black, (xa + xb) / 2, (ya + yb) / 2 + 1, z, L, .05, .05, 0, 0, a); boxR(M.black, (xa + xb) / 2, (ya + yb) / 2 + .5, z, L, .03, .03, 0, 0, a); };
    rail(sx0 + .4, QY, sx1 - 2.4, mid, RF + w - .05); rail(sx1 - 2.4, mid, sx0 + 3.2, wallTop, RF + 2 * w + .25); rail(sx1 - 2.4, mid, sx1, mid, RF + 2 * w + .25); }
  /* iron railings round the top of the cut, so nobody walks off the clifftop */
  { const run = (xa, za, xb, zb) => { const L = Math.hypot(xb - xa, zb - za), n = Math.ceil(L / 1.8), ry = Math.atan2(xb - xa, zb - za); for (let i = 0; i <= n; i++) cyl(M.black, xa + (xb - xa) * i / n, wallTop + .55, za + (zb - za) * i / n, .03, .03, 1.1, 6); for (const h of [.5, 1.05]) boxR(M.black, (xa + xb) / 2, wallTop + h, (za + zb) / 2, .05, .05, L, ry); };
    run(WIN + 3.6, RF - .25, EIN, RF - .25); run(WIN - .25, ZB, WIN - .25, zw0 - 1); run(EIN + .25, ZB, EIN + .25, ze0 - 1); }

  /* ---------- the harbour master's office: two storeys of brick with stone dressings, sash windows, a slate roof, chimneys and a clock ---------- */
  { const x0 = WIN + 18, x1 = x0 + 12, z0 = RF + .2, z1 = RF + 6.6, h = 7.2, y0 = QY;
    box(M.brick, x0, x1, y0, y0 + h, z0, z1); box(M.gran, x0 - .1, x1 + .1, y0, y0 + .5, z0, z1 + .1); box(M.white, x0 - .08, x1 + .08, y0 + 3.5, y0 + 3.75, z0, z1 + .08); box(M.white, x0 - .15, x1 + .15, y0 + h - .3, y0 + h, z0 - .1, z1 + .15);
    for (const x of [x0, x1]) for (let y = y0 + .5; y < y0 + h - .3; y += .6) { const L = (y / .6 | 0) % 2 ? .55 : .35; box(M.white, x - (x === x0 ? .06 : L - .06), x + (x === x0 ? L - .06 : .06), y, y + .52, z1 - .06, z1 + .06); } // quoins
    const roof = new THREE.Shape(); roof.moveTo(-(z1 - z0) / 2 - .35, 0); roof.lineTo(0, 2.9); roof.lineTo((z1 - z0) / 2 + .35, 0); roof.lineTo(-(z1 - z0) / 2 - .35, 0);
    const rg = new THREE.ExtrudeGeometry(roof, { depth: x1 - x0 + .6, bevelEnabled: false }); rg.rotateY(Math.PI / 2); add(rg, M.slate, tr(x0 - .3, y0 + h, (z0 + z1) / 2));
    boxR(M.gran, (x0 + x1) / 2, y0 + h + 2.92, (z0 + z1) / 2, x1 - x0 + .6, .12, .22); // ridge
    for (const x of [x0 + 1.4, x1 - 1.4]) { box(M.brick, x - .55, x + .55, y0 + h + 1, y0 + h + 4, z0 + 1.6, z0 + 2.6); box(M.gran, x - .62, x + .62, y0 + h + 4, y0 + h + 4.15, z0 + 1.55, z0 + 2.65); for (const dx of [-.25, .25]) cyl(M.rust, x + dx, y0 + h + 4.4, z0 + 2.1, .12, .14, .5, 10); }
    const win = (x, y, w, hh) => { box(M.white, x - w / 2 - .14, x + w / 2 + .14, y - .12, y, z1, z1 + .14); box(M.white, x - w / 2 - .14, x + w / 2 + .14, y + hh, y + hh + .2, z1, z1 + .1); // sill and lintel
      box(M.glass, x - w / 2, x + w / 2, y, y + hh, z1 - .02, z1 + .03); box(M.white, x - w / 2, x + w / 2, y + hh / 2 - .04, y + hh / 2 + .04, z1 + .03, z1 + .09); for (const s of [-1, 0, 1]) box(M.white, x + s * w / 2 - .04, x + s * w / 2 + .04, y, y + hh, z1 + .03, z1 + .08); for (const yy of [y + hh / 4, y + hh * .75]) box(M.white, x - w / 2, x + w / 2, yy - .02, yy + .02, z1 + .03, z1 + .07); };
    for (const x of [x0 + 2, x0 + 4.4, x1 - 4.4, x1 - 2]) { win(x, y0 + 4.2, 1.1, 1.9); } for (const x of [x0 + 2, x1 - 2, x1 - 4.4]) win(x, y0 + 1, 1.1, 1.9);
    // the front door with a fanlight and a canopy, the brass plate beside it
    { const x = x0 + 4.4; box(M.navy, x - .6, x + .6, y0, y0 + 2.3, z1 - .02, z1 + .06); box(M.white, x - .78, x + .78, y0, y0 + 2.75, z1 - .05, z1 + .02); box(M.glass, x - .55, x + .55, y0 + 2.35, y0 + 2.65, z1, z1 + .07); sph(M.yel, x + .4, y0 + 1.1, z1 + .1, .05, 6);
      boxR(M.slate, x, y0 + 2.95, z1 + .55, 2, .08, 1.2, 0, -.25); for (const s of [-1, 1]) boxR(M.black, x + s * .9, y0 + 2.75, z1 + .9, .04, .04, .9, 0, .6); }
    // a clock on the gable end facing the harbour mouth: the east gable
    { const cx = x1 + .07, cy = y0 + h + 1.2, cz = (z0 + z1) / 2; const face = new THREE.Mesh(new THREE.CircleGeometry(.75, 32), sh2Text('XII', 256, 256, '#1a1a1a', '#f3efe2', '700 64px Georgia')); face.position.set(cx + .03, cy, cz); face.rotation.y = Math.PI / 2; HB.g_extra.push(face); cyl(M.black, cx, cy, cz, .82, .82, .08, 32, 0, 0, Math.PI / 2);
      boxR(M.black, cx + .08, cy + .25, cz, .02, .5, .05); boxR(M.black, cx + .08, cy + .05, cz + .22, .02, .05, .45, 0, .7); }
    // a flagstaff with the St George's cross
    col(x0 - .2, x1 + .2, z0, z1 + .3, 'bld'); }
  /* the boat shed: corrugated steel on a brick plinth, a barrel roof and big doors to the quay */
  { const x0 = WIN + 33, x1 = EIN - 6, z0 = RF + .2, z1 = RF + 7.4, h = 5.4, y0 = QY;
    box(M.brick, x0, x1, y0, y0 + 1, z0, z1); box(M.corr, x0 + .05, x1 - .05, y0 + 1, y0 + h, z0, z1 - .05);
    const arc = new THREE.CylinderGeometry((z1 - z0) / 2 + .25, (z1 - z0) / 2 + .25, x1 - x0 + .5, 40, 1, false, -Math.PI / 2, Math.PI); arc.rotateZ(Math.PI / 2); arc.scale(1, .42, 1); add(arc, M.corr, tr((x0 + x1) / 2, y0 + h, (z0 + z1) / 2));
    for (const [xa, xb] of [[x0 + 1, x0 + 7], [x1 - 7, x1 - 1]]) { box(M.red, xa, xb, y0, y0 + 4.3, z1 - .05, z1 + .05); for (let x = xa + .5; x < xb; x += 1) box(M.rust, x - .03, x + .03, y0, y0 + 4.3, z1 + .05, z1 + .08); box(M.black, xa - .1, xb + .1, y0 + 4.3, y0 + 4.5, z1, z1 + .15); }
    const nm = new THREE.Mesh(new THREE.PlaneGeometry(6, .9), sh2Text('DOVER BOATYARD', 1024, 160, '#f3efe2', '#1f2f4a', '700 92px Georgia')); nm.position.set((x0 + x1) / 2, y0 + 4.95, z1 + .07); HB.g_extra.push(nm);
    col(x0 - .2, x1 + .2, z0, z1 + .3, 'bld'); }
  /* a slewing jib crane at the quay edge, and stacks of crates, drums, nets and lobster pots */
  { const cx = EIN - 3, cz = AF - 2.4; cyl(M.yel, cx, QY + .5, cz, 1, 1.1, 1, 20); cyl(M.yel, cx, QY + 4, cz, .32, .4, 7, 16); boxR(M.yel, cx - .6, QY + 7.6, cz + 2.4, .45, .55, 6.4, 0, -.18); boxR(M.yel, cx, QY + 7.6, cz - 1.2, 1.2, 1.2, 1.6); box(M.black, cx - .6, cx + .6, QY + 6.8, QY + 7.4, cz - 2, cz - .6);
    cyl(M.black, cx - .6, QY + 5.2, cz + 5.4, .015, .015, 5, 4); boxR(M.black, cx - .6, QY + 2.6, cz + 5.4, .3, .35, .2); }
  const crate = (x, z, s, rot) => { box(M.wood, x - s / 2, x + s / 2, QY, QY + s, z - s / 2, z + s / 2); };
  for (const [x, z] of [[WIN + 31, AF - 3], [WIN + 32.3, AF - 3.2], [WIN + 31.6, AF - 4.4]]) crate(x, z, 1.2); crate(WIN + 31.7, AF - 3.6, 1.0);
  for (let i = 0; i < 6; i++) cyl(i % 2 ? M.navy : M.red, WIN + 2.5 + (i % 3) * .7, QY + .45, AF - 3 - (i / 3 | 0) * .7, .3, .3, .9, 14);
  for (let i = 0; i < 8; i++) { const x = WIN + 6 + (i % 4) * .9, z = AF - 3.4 - (i / 4 | 0) * .9, y = QY + .3 + (i > 3 ? .62 : 0); add(new THREE.CylinderGeometry(.38, .42, .6, 14, 1, true), M.rope, tr(x, y, z)); }
  add(new THREE.TorusGeometry(.5, .1, 8, 24), M.rope, tr(WIN + 12, QY + .1, AF - 2, 0, Math.PI / 2)); add(new THREE.TorusGeometry(.35, .1, 8, 24), M.rope, tr(WIN + 12, QY + .3, AF - 2, 0, Math.PI / 2));
  // a bench on the quay
  { const x = WIN + 24, z = AF - 2.2; box(M.wood, x - 1, x + 1, QY + .45, QY + .5, z - .25, z + .25); box(M.wood, x - 1, x + 1, QY + .55, QY + 1, z - .27, z - .22); for (const s of [-1, 1]) box(M.black, x + s * .85 - .04, x + s * .85 + .04, QY, QY + .9, z - .25, z + .25); }

  /* ---------- floating timber pontoons with gangways, piles and the boats tied up at them ---------- */
  const pontoon = (x, len) => { const z0 = AF + .6, z1 = AF + .6 + len, y = .45, w = 2.6;
    box(M.wood, x - w / 2, x + w / 2, y - .2, y, z0, z1); box(M.rust, x - w / 2 - .04, x + w / 2 + .04, y - .5, y - .2, z0, z1); // deck and its frame
    for (let z = z0 + 1; z < z1; z += 2) for (const s of [-1, 1]) cyl(M.tyre, x + s * .7, y - .5, z, .4, .4, 1.6, 12, Math.PI / 2); // floats
    for (let z = z0 + 4; z < z1; z += 8) for (const s of [-1, 1]) { cyl(M.steel, x + s * (w / 2 + .3), 1.2, z, .25, .25, 7, 14); cyl(M.black, x + s * (w / 2 + .3), 4.75, z, .3, .3, .12, 14); } // piles
    for (let z = z0 + 2; z < z1; z += 4) for (const s of [-1, 1]) cyl(M.white, x + s * (w / 2 - .15), y + .14, z, .1, .12, .28, 10); // cleats
    // the gangway from the quay down to the pontoon
    const gL = Math.hypot(5, QY - y), a = Math.atan2(QY - y, 5); boxR(M.wood, x, (QY + y) / 2 + .05, AF - .1 + 2.6, 1.2, .08, gL, 0, a); for (const s of [-1, 1]) { boxR(M.steel, x + s * .6, (QY + y) / 2 + .9, AF - .1 + 2.6, .04, .04, gL, 0, a); boxR(M.steel, x + s * .6, (QY + y) / 2 + .5, AF - .1 + 2.6, .03, .03, gL, 0, a); }
    col(x - w / 2 - .5, x + w / 2 + .5, AF - .5, z1, 'pontoon'); return [z0, z1]; };
  const P1 = WIN + 10, P2 = WIN + 34.5; pontoon(P1, 24); pontoon(P2, 22);
  /* moored boats: the game's own models, tied up and riding the swell; each is a solid obstacle */
  const moor = (type, x, z, yaw) => { const P = PROTO[type]; if (!P) return; const g = P.clone(); g.scale.setScalar(BOAT_S); g.position.set(x, 0, z); g.rotation.y = yaw; scene.add(g);
    const T = BT[type], L = T.len * BOAT_S, B = T.beam * BOAT_S, ax = Math.abs(Math.sin(yaw)) > .7; HB.moored.push({ g, x, z, yaw, ph: hR() * TAU, L });
    col(x - (ax ? L : B) / 2, x + (ax ? L : B) / 2, z - (ax ? B : L) / 2, z + (ax ? B : L) / 2, 'boat'); };
  moor('dinghy', P1 - 1.3 - BT.dinghy.beam * BOAT_S / 2 - .3, AF + 7, 0); moor('runner', P1 + 1.3 + BT.runner.beam * BOAT_S / 2 + .3, AF + 9, 0); moor('cargo', P1 - 1.3 - BT.cargo.beam * BOAT_S / 2 - .3, AF + 18.5, Math.PI);
  moor('trawler', P2 + 1.3 + BT.trawler.beam * BOAT_S / 2 + .4, AF + 2 + BT.trawler.len * BOAT_S / 2, 0);
  moor('coastguard', EIN - BT.coastguard.beam * BOAT_S / 2 - 1.2, ZE - 12 - BT.coastguard.len * BOAT_S / 2, Math.PI);

  /* ---------- the sign at the top of the stairs: faces inland, so it reads from the clifftop and shows nothing to the sea ---------- */
  { const sx = WIN + 9, sz = ZB - 5, sy = CL; const T = document.createElement('canvas'); T.width = 2048; T.height = 512; const c = T.getContext('2d');
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#20365a'); g.addColorStop(1, '#142440'); c.fillStyle = g; c.fillRect(0, 0, 2048, 512);
    c.strokeStyle = '#d9b45a'; c.lineWidth = 14; c.strokeRect(22, 22, 2004, 468); c.setLineDash([22, 14]); c.lineWidth = 6; c.strokeStyle = '#c9a24a'; c.strokeRect(48, 48, 1952, 416); c.setLineDash([]); // rope border
    const anchor = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.strokeStyle = '#e8c870'; c.fillStyle = '#e8c870'; c.lineWidth = 10; c.beginPath(); c.arc(0, -70, 16, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, -54); c.lineTo(0, 70); c.stroke(); c.beginPath(); c.moveTo(-40, -30); c.lineTo(40, -30); c.stroke(); c.beginPath(); c.arc(0, 20, 60, .15 * Math.PI, .85 * Math.PI); c.stroke(); for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(s2 * 58, 40); c.lineTo(s2 * 72, 22); c.lineTo(s2 * 44, 30); c.fill(); } c.restore(); };
    anchor(190, 270, 1.4); anchor(1858, 270, 1.4);
    c.fillStyle = '#f3ead2'; c.font = '700 168px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 8; c.fillText('Harbour master', 1024, 236);
    c.shadowBlur = 0; c.font = 'italic 56px Georgia'; c.fillStyle = '#d9b45a'; c.fillText('Dover · steps down to the quay', 1024, 392);
    const ST = new THREE.CanvasTexture(T); ST.encoding = THREE.sRGBEncoding; ST.anisotropy = 8;
    const face = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ map: ST, roughness: .45, metalness: .1 })); // one-sided: from the sea you see nothing
    face.rotation.y = Math.PI; face.position.set(sx, sy + 2.5, sz - .08); HB.g_extra.push(face);
    const frame = new THREE.Mesh(new THREE.PlaneGeometry(6.7, 1.9), new THREE.MeshStandardMaterial({ color: 0x3a2a1a, roughness: .6, map: grain })); frame.rotation.y = Math.PI; frame.position.set(sx, sy + 2.5, sz - .06); HB.g_extra.push(frame);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.08, .09, 3.5, 10), M.black); p.position.set(sx + s * 3.1, sy + 1.75, sz); HB.g_extra.push(p); const f = new THREE.Mesh(new THREE.SphereGeometry(.12, 10, 8), M.yel); f.position.set(sx + s * 3.1, sy + 3.55, sz); HB.g_extra.push(f); } }

  /* ---------- merge everything by material into a few big meshes ---------- */
  const root = new THREE.Group(); root.name = 'harbour';
  for (const [m, gs] of parts) {
    let n = 0; for (const g of gs) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2), cl = m.vertexColors ? new Float32Array(n * 3) : null; let o = 0;
    for (const g of gs) { const c = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2); if (cl) { if (g.attributes.color) cl.set(g.attributes.color.array, o * 3); else cl.fill(1, o * 3, (o + c) * 3); } o += c; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); if (cl) g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
    const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; root.add(me);
  }
  for (const o of HB.g_extra.concat(HB.lamps, HB.beacons)) root.add(o);
  scene.add(root); HB.g = root;
})();
/* where the navy's ships put out from: in the outer basin, stern to the quay, bow to the harbour mouth */
function harbStart(L) { return HARB.on && HB && HB.WIN ? { x: (HB.WIN + HB.EIN) / 2 + 1.5, z: Math.max(HB.AF + 4 + L / 2, 18) } : null; } // far enough out that the camera behind her clears the quay buildings
/* every hull against the stonework, pontoons and moored boats: circles down the hull's length pushed out of each block.
   p has x and z (a Vector3 or a Boat); returns the deepest push, with its direction, or null */
function harbCollide(p, yaw, L, B) {
  if (!HARB.on || !HB || !HB.col.length) return null;
  const fx = Math.sin(yaw), fz = Math.cos(yaw), r = B * .5, n = Math.max(2, Math.ceil(L / Math.max(B, 1.5))); let best = null;
  for (let it = 0; it < 2; it++) for (let i = 0; i <= n; i++) {
    const a = (i / n - .5) * (L - B * .8), cx = p.x + fx * a, cz = p.z + fz * a;
    for (const c of HB.col) {
      if (cx < c.x0 - r || cx > c.x1 + r || cz < c.z0 - r || cz > c.z1 + r) continue;
      const qx = clamp(cx, c.x0, c.x1), qz = clamp(cz, c.z0, c.z1); let dx = cx - qx, dz = cz - qz, d = Math.hypot(dx, dz), pen;
      if (d > 1e-4) { if (d >= r) continue; pen = r - d; dx /= d; dz /= d; }
      else { const o = [[cx - c.x0, -1, 0], [c.x1 - cx, 1, 0], [cz - c.z0, 0, -1], [c.z1 - cz, 0, 1]].sort((u, v) => u[0] - v[0])[0]; pen = o[0] + r; dx = o[1]; dz = o[2]; }
      p.x += dx * pen; p.z += dz * pen; if (!best || pen > best.pen) best = { pen, nx: dx, nz: dz, kind: c.kind };
    }
  }
  return best;
}
/* moored boats ride the swell; the pier-head lights flash (red and green, every few seconds) */
function harbTick(dt, t) {
  if (!HARB.on || !HB || !HB.g) return;
  for (const m of HB.moored) { const h = waveH(m.x, m.z, t); m.g.position.y = h * .6 * Math.min(1, 12 / m.L) + .05; m.g.rotation.z = Math.sin(t * .9 + m.ph) * .03 * Math.min(1, 15 / m.L); m.g.rotation.x = Math.sin(t * .7 + m.ph * 1.3) * .015; }
  for (let i = 0; i < HB.beacons.length; i++) HB.beacons[i].visible = ((t + i * 1.3) % 4) < .9;
}
Object.assign(window.REFORT, { HB, harbCollide, harbStart });

/* ---------- sand paths across the clifftop: the harbour stairs (V3) to the casino, the casino to the main gun, the gun to the airfield,
   and a big blended square of sand under the fort, about the size of the largest castle. They lie on the grass, following its rise and fall,
   with soft edges that fade into the turf ---------- */
function clifftopY(x, z) { // the same height the clifftop grass is built with
  const ez = edgeZ(x), Z0 = Math.min(-260, ez - 150), v = clamp((z - Z0) / (ez - Z0), 0, 1);
  return CLIFF + (Math.sin(x * .05) * Math.cos(z * .04) * 2.2 + Math.sin(x * .013 + z * .02) * 3) * (1 - v) * smoothF(Math.hypot(x, z + 18), 40, 90) * (1 - flatAt(x, z));
}
(() => {
  try {
    const T = tex(512, 512, (c, w, h) => { // packed sand: warm base, grain speckle, darker wheel ruts and foot scuffs
      c.fillStyle = '#cdb27e'; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26000; i++) { const v = Math.random(); c.fillStyle = v < .5 ? `rgba(120,96,58,${.08 + Math.random() * .18})` : `rgba(246,232,196,${.08 + Math.random() * .22})`; c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(110,88,52,${.04 + Math.random() * .06})`; c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, 8 + Math.random() * 30, 4 + Math.random() * 12, Math.random() * 3, 0, TAU); c.fill(); }
      for (const x0 of [.3, .7]) { c.strokeStyle = 'rgba(120,96,60,.14)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x0 * w, 0); for (let y = 0; y <= h; y += 16) c.lineTo(x0 * w + Math.sin(y * .03) * 6, y); c.stroke(); }
      for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(150,140,120,.5)'; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 1.5 + Math.random() * 2.5, 0, TAU); c.fill(); } // pebbles
    });
    T.wrapS = T.wrapT = THREE.RepeatWrapping; T.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: T, color: 0xcbb48e, vertexColors: true, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const pos = [], col = [], uv = [], idx = [];
    /* a ribbon along a smooth curve through the given points: five strands across, faded out at both edges */
    const path = (pts, W) => {
      const cv3 = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', .5), L = cv3.getLength(), n = Math.max(2, Math.ceil(L / 1.2));
      const base = pos.length / 3, A = [0, .35, 1, 1, .35, 0], S = [-.5, -.32, -.12, .12, .32, .5]; let run = 0, prev = null;
      for (let i = 0; i <= n; i++) { const p = cv3.getPointAt(i / n), tn = cv3.getTangentAt(i / n), nx = tn.z, nz = -tn.x; if (prev) run += p.distanceTo(prev); prev = p;
        const endF = Math.min(1, Math.min(i, n - i) / 3); // the ends feather out as well
        for (let k = 0; k < S.length; k++) { const x = p.x + nx * S[k] * W, z = p.z + nz * S[k] * W; pos.push(x, clifftopY(x, z) + .22, z); col.push(1, 1, 1, A[k] * endF * .95); uv.push(S[k] * W / 4, run / 4); } }
      for (let i = 0; i < n; i++) for (let k = 0; k < S.length - 1; k++) { const a = base + i * S.length + k, b = a + S.length; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    };
    /* the square under the fort: a grid whose last few metres fade to nothing, with a slightly ragged edge */
    const square = (cx, cz, hx, hz, fade) => {
      const nx = Math.ceil(hx * 2 / 2), nz = Math.ceil(hz * 2 / 2), base = pos.length / 3;
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = cx - hx + i * 2 * hx / nx, z = cz - hz + j * 2 * hz / nz, ex = hx - Math.abs(x - cx), ez = hz - Math.abs(z - cz);
        const a = clamp(Math.min(ex, ez) / fade + Math.sin(x * .9 + z * .4) * .12, 0, 1); pos.push(x, clifftopY(x, z) + .18, z); col.push(1, 1, 1, a * .95); uv.push(x / 4, z / 4); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i, b = a + nx + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    };
    const W = 4.2, C = CASINO && CASINO.g; if (C) C.updateMatrixWorld(true);
    const cas = C ? C.localToWorld(new THREE.Vector3(0, 0, 17)) : new THREE.Vector3(CAS.x - 4, 0, CAS.z - 9); // the casino forecourt, in front of its doors
    const SQ = { x: 0, z: -21, hx: 27, hz: 21 }; // under the fort: wide enough for Castle Refort's walls and corner towers
    square(SQ.x, SQ.z, SQ.hx, SQ.hz, 6);
    if (HARB.on && HB && HB.WIN) path([[HB.WIN + 1.8, HARB.zb - 1.5], [HB.WIN - 2, HARB.zb - 8], [cas.x + 12, cas.z - 6], [cas.x, cas.z]], W); // harbour stairs to the casino (V3)
    path([[cas.x, cas.z], [cas.x - 6, cas.z - 2], [SQ.x + SQ.hx - 2, SQ.z + 2]], W); // casino to the fort
    { const e = AF, f = [Math.sin(e.ry), Math.cos(e.ry)], end = [e.x - f[0] * (e.hl - 6), e.z - f[1] * (e.hl - 6)]; // the near end of the airfield
      path([[SQ.x - SQ.hx + 2, SQ.z + 1], [(SQ.x - SQ.hx + end[0]) / 2, (SQ.z + end[1]) / 2 - 6], [end[0], end[1]]], W); } // the fort to the airfield
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.renderOrder = 1; scene.add(m); WM.sand = WM.sand || []; WM.sand.push(m);
  } catch (e) { console.warn('paths', e); }
})();
