// ================= casino (left cliff), 3D slot machine, 3D d20 =================
// shared overlay renderer (one extra WebGL context, moved between overlays)
const MINI = new Map();
function miniRenderer(canvas) {
  let r = MINI.get(canvas);
  if (!r) { r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); r.outputEncoding = THREE.sRGBEncoding; r.setPixelRatio(Math.min(2, devicePixelRatio || 1)); MINI.set(canvas, r); }
  return r;
}
// ---------- casino building ----------
const CASINO = { g: new THREE.Group(), bulbs: [], t: 0 };
{
  const C = CASINO.g; C.position.set(CAS.x, CLIFF, CAS.z); C.rotation.y = Math.PI + .45; C.scale.setScalar(.62); scene.add(C);
  /* 2.29: a streamline-moderne seaside casino. A rusticated ground floor with rounded ends and ribbon windows, a set-back upper floor with
     a terrace, faience speed bands, a tall finned entrance tower with a ribbed gold dome, a sunburst over the revolving door, a marquee and
     a blade sign full of bulbs, neon along the rooflines, palms and fountains on a terrazzo forecourt. Surfaces are box-projected in
     their own metres with high-resolution painted textures. */
  const TR = MOBILE ? 1024 : 2048, TS = MOBILE ? 512 : 1024; let sd = 515; const cR = () => (sd = (sd * 16807) % 2147483647) / 2147483647, cr = (a, b) => a + cR() * (b - a);
  const pairT = (W, H, draw) => { const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = W; a.height = b.height = H; draw(a.getContext('2d'), b.getContext('2d'), W, H); const mk = (c, s) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (s) t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; return t; }; return { map: mk(a, true), bump: mk(b, false) }; };
  const spk = (c, W, H, n, cols, s) => { for (let i = 0; i < n; i++) { c.fillStyle = cols[(cR() * cols.length) | 0]; c.fillRect(cR() * W, cR() * H, s, s); } };
  const blob = (c, x, y, r, col) => { const q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); };
  /* cream render: smooth for the upper storey, rusticated with deep horizontal joints for the ground floor */
  const stucco = groove => pairT(TR, TR, (c, b, W, H) => { const pm = W / 6; c.fillStyle = '#efe3c6'; c.fillRect(0, 0, W, H); b.fillStyle = '#909090'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 300; i++) blob(c, cR() * W, cR() * H, pm * cr(.1, .5), `rgba(${cR() < .5 ? '220,205,175' : '250,243,225'},.25)`);
    for (let i = 0; i < 160; i++) { c.strokeStyle = 'rgba(190,175,145,.08)'; c.lineWidth = pm * .02; c.beginPath(); const x = cR() * W, y = cR() * H, r = pm * cr(.2, .5); c.arc(x, y, r, cR() * 3, cR() * 3 + 1.4); c.stroke(); b.strokeStyle = 'rgba(255,255,255,.08)'; b.lineWidth = pm * .02; b.beginPath(); b.arc(x, y, r, 0, 1.4); b.stroke(); } // trowel sweeps
    spk(c, W, H, W * 40, ['rgba(160,145,120,.2)', 'rgba(255,250,240,.3)'], 2); spk(b, W, H, W * 40, ['rgba(0,0,0,.2)', 'rgba(255,255,255,.2)'], 2);
    if (groove) for (let y = 0; y < H; y += pm * .5) { c.fillStyle = 'rgba(120,105,80,.55)'; c.fillRect(0, y, W, pm * .035); c.fillStyle = 'rgba(255,250,235,.6)'; c.fillRect(0, y + pm * .035, W, pm * .012); b.fillStyle = '#000'; b.fillRect(0, y, W, pm * .04); }
    for (let i = 0; i < 26; i++) { const x = cR() * W, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(150,135,110,.12)'); g.addColorStop(1, 'rgba(150,135,110,0)'); c.fillStyle = g; c.fillRect(x, cR() * H * .4, pm * cr(.04, .12), H * cr(.2, .5)); } });
  const RUST = stucco(true), SMTH = stucco(false);
  /* glazed faience tiles in deep teal, each glaze a little different, fine pale grout */
  const FAI = pairT(TS, TS, (c, b, W, H) => { const n = 4, s = W / n; c.fillStyle = '#e8e4da'; c.fillRect(0, 0, W, H); b.fillStyle = '#202020'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = cr(-12, 12), g = c.createLinearGradient(i * s, j * s, i * s + s, j * s + s); g.addColorStop(0, `rgb(${22 + v},${110 + v},${112 + v})`); g.addColorStop(1, `rgb(${14 + v},${84 + v},${90 + v})`); c.fillStyle = g; c.fillRect(i * s + 3, j * s + 3, s - 6, s - 6); b.fillStyle = '#d8d8d8'; b.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(i * s + 8, j * s + 8, s * .5, s * .08); } });
  /* terrazzo forecourt: cream ground with marble chips, brass strips and a brass compass star */
  const TER = pairT(TR, TR, (c, b, W, H) => { const pm = W / 4; c.fillStyle = '#e3dccb'; c.fillRect(0, 0, W, H); b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < W * 9; i++) { const col = ['#b8aa92', '#7d6f5e', '#f6f1e6', '#a7463a', '#2f5d5a', '#c9b48a'][(cR() * 6) | 0], s = cr(1.5, 7); c.fillStyle = col; c.beginPath(); c.ellipse(cR() * W, cR() * H, s, s * cr(.5, 1), cR() * 3, 0, TAU); c.fill(); }
    c.fillStyle = '#b8902e'; for (const k of [0, 2]) { c.fillRect(k * pm - 3, 0, 6, H); c.fillRect(0, k * pm - 3, W, 6); } b.fillStyle = '#b0b0b0'; for (const k of [0, 2]) { b.fillRect(k * pm - 3, 0, 6, H); b.fillRect(0, k * pm - 3, W, 6); }
    c.strokeStyle = '#b8902e'; c.lineWidth = 5; c.beginPath(); c.arc(pm, pm, pm * .6, 0, TAU); c.stroke(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; c.beginPath(); c.moveTo(pm + Math.cos(a) * pm * .2, pm + Math.sin(a) * pm * .2); c.lineTo(pm + Math.cos(a) * pm * .6, pm + Math.sin(a) * pm * .6); c.stroke(); } });
  /* white marble with grey veins */
  const MAR = pairT(TS, TS, (c, b, W, H) => { c.fillStyle = '#f1eee8'; c.fillRect(0, 0, W, H); b.fillStyle = '#909090'; b.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { c.strokeStyle = `rgba(110,110,115,${cr(.08, .3)})`; c.lineWidth = cr(.6, 2.5); c.beginPath(); let x = cR() * W, y = cR() * H; c.moveTo(x, y); for (let k = 0; k < 20; k++) { x += cr(-30, 40); y += cr(-15, 15); c.lineTo(x, y); } c.stroke(); } });
  const tri = (g, S) => typeof nvTri === 'function' ? nvTri(g, S, null) : g;
  const PM = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, S) => { geo.rotateX(rx); geo.rotateY(ry); geo.rotateZ(rz); geo.translate(x, y, z); const m = new THREE.Mesh(S ? tri(geo, S) : geo, mat); C.add(m); return m; };
  const rust = std({ map: RUST.map, bumpMap: RUST.bump, bumpScale: 1.2, roughness: .85 }), smooth = std({ map: SMTH.map, bumpMap: SMTH.bump, bumpScale: .5, roughness: .8 });
  const fai = std({ map: FAI.map, bumpMap: FAI.bump, bumpScale: .5, roughness: .18, metalness: .1 }), ter = std({ map: TER.map, bumpMap: TER.bump, bumpScale: .2, roughness: .35 }), mar = std({ map: MAR.map, bumpMap: MAR.bump, bumpScale: .3, roughness: .25 });
  const gold = matC(0xd4a63a, { metalness: .9, roughness: .22 }), red = matC(0x8e1420, { roughness: .6 }), black = matC(0x15161a, { roughness: .35, metalness: .4 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x35546e, roughness: .06, metalness: .7 });
  const neonP = new THREE.MeshBasicMaterial({ color: 0xff4fd8 }), neonC = new THREE.MeshBasicMaterial({ color: 0x4ff2ff });
  // forecourt, marble steps, red carpet with brass rope posts
  PM(new THREE.BoxGeometry(26, .8, 20), ter, 0, .4, 0, 0, 0, 0, 6.5);
  for (let k = 0; k < 3; k++) PM(new THREE.BoxGeometry(10 - k, .3, 1.4), mar, 0, .15 + k * .25, 10.3 + (2 - k) * .7 - 1.4, 0, 0, 0, 3);
  mesh(G.box, red, 0, .82, 8.8, 3.4, .04, 5.4, 0, 0, 0, C);
  for (let k = 0; k < 6; k++) for (const sx of [-1, 1]) { mesh(G.cyl, gold, sx * 2.3, 1.3, 6.8 + k * .9, .1, 1.2, .1, 0, 0, 0, C); mesh(G.sph, gold, sx * 2.3, 1.95, 6.8 + k * .9, .2, .2, .2, 0, 0, 0, C); }
  for (const sx of [-1, 1]) mesh(G.box, red, sx * 2.3, 1.75, 9.05, .06, .06, 4.5, 0, 0, 0, C);
  // ground floor: a long rusticated block with fully rounded ends
  PM(new THREE.BoxGeometry(16, 5, 12), rust, 0, 3.3, -1, 0, 0, 0, 9);
  for (const sx of [-1, 1]) PM(new THREE.CylinderGeometry(6, 6, 5, 48, 4), rust, sx * 8, 3.3, -1, 0, 0, 0, 9);
  // ribbon windows round the ground floor: front panes and curved glass round both ends, with gold mullions
  for (const sx of [-1, 1]) { PM(new THREE.BoxGeometry(4.6, 2.6, .12), glassM, sx * 5.1, 3.3, 5.02); for (let k = 0; k <= 4; k++) mesh(G.box, gold, sx * (2.8 + k * 1.15), 3.3, 5.1, .08, 2.6, .08, 0, 0, 0, C);
    PM(new THREE.CylinderGeometry(6.04, 6.04, 2.6, 48, 1, true, sx > 0 ? 0 : Math.PI, Math.PI), glassM, sx * 8, 3.3, -1);
    for (let k = 0; k <= 12; k++) { const a = (sx > 0 ? 0 : Math.PI) + k / 12 * Math.PI; mesh(G.box, gold, sx * 8 + Math.sin(a) * 6.08, 3.3, -1 + Math.cos(a) * 6.08, .08, 2.6, .08, 0, a, 0, C); }
    for (const y of [1.95, 4.65]) PM(new THREE.CylinderGeometry(6.1, 6.1, .12, 48, 1, true, sx > 0 ? 0 : Math.PI, Math.PI), gold, sx * 8, y, -1); }
  for (const y of [1.95, 4.65]) mesh(G.box, gold, 0, y, 5.06, 16, .12, .1, 0, 0, 0, C);
  // the speed band: teal faience, with a cyan neon line under it
  PM(new THREE.BoxGeometry(16.1, .6, 12.1), fai, 0, 6.1, -1, 0, 0, 0, 1); for (const sx of [-1, 1]) PM(new THREE.CylinderGeometry(6.06, 6.06, .6, 48), fai, sx * 8, 6.1, -1, 0, 0, 0, 1);
  mesh(G.box, neonC, 0, 5.78, 5.1, 16, .07, .07, 0, 0, 0, C); for (const sx of [-1, 1]) PM(new THREE.TorusGeometry(6.1, .04, 6, 48, Math.PI), neonC, sx * 8, 5.78, -1, Math.PI / 2, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
  // upper storey, set back behind a terrace with a brass balustrade
  PM(new THREE.BoxGeometry(14, 3.6, 9.5), smooth, 0, 8.2, -1.75, 0, 0, 0, 9); for (const sx of [-1, 1]) PM(new THREE.CylinderGeometry(4.75, 4.75, 3.6, 48, 3), smooth, sx * 7, 8.2, -1.75, 0, 0, 0, 9);
  for (const sx of [-1, 1]) { PM(new THREE.BoxGeometry(3.8, 2, .12), glassM, sx * 4.6, 8.3, 3.02); PM(new THREE.CylinderGeometry(4.79, 4.79, 2, 48, 1, true, sx > 0 ? 0 : Math.PI, Math.PI), glassM, sx * 7, 8.3, -1.75); for (let k = 0; k <= 10; k++) { const a = (sx > 0 ? 0 : Math.PI) + k / 10 * Math.PI; mesh(G.box, gold, sx * 7 + Math.sin(a) * 4.82, 8.3, -1.75 + Math.cos(a) * 4.82, .07, 2, .07, 0, a, 0, C); } }
  for (let x = -7.6; x <= 7.6; x += .5) if (Math.abs(x) > 2.8) mesh(G.cyl, gold, x, 6.95, 4.75, .05, .8, .05, 0, 0, 0, C); for (const sx of [-1, 1]) mesh(G.box, gold, sx * 5.25, 7.4, 4.75, 4.8, .1, .1, 0, 0, 0, C);
  PM(new THREE.BoxGeometry(14.2, .35, 9.7), fai, 0, 10.15, -1.75, 0, 0, 0, 1); for (const sx of [-1, 1]) PM(new THREE.CylinderGeometry(4.85, 4.85, .35, 48), fai, sx * 7, 10.15, -1.75, 0, 0, 0, 1); // parapet band
  mesh(G.box, neonP, 0, 10.38, 3.15, 14, .07, .07, 0, 0, 0, C); for (const sx of [-1, 1]) PM(new THREE.TorusGeometry(4.86, .04, 6, 48, Math.PI), neonP, sx * 7, 10.38, -1.75, Math.PI / 2, sx > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
  // the entrance tower: finned, stepped, crowned with a ribbed gold dome and a spire
  PM(new THREE.BoxGeometry(5.4, 14.4, 3.4), smooth, 0, 7.8, 3.9, 0, 0, 0, 9);
  for (let k = -2; k <= 2; k++) { PM(new THREE.BoxGeometry(.32, 8.4, .5), smooth, k * 1.05, 10.6, 5.8, 0, 0, 0, 3); mesh(G.box, gold, k * 1.05, 14.85, 5.85, .36, .2, .56, 0, 0, 0, C); }
  PM(new THREE.BoxGeometry(4.4, 1.2, 2.8), fai, 0, 15.6, 3.9, 0, 0, 0, 1); PM(new THREE.BoxGeometry(3.2, 1, 2.2), smooth, 0, 16.7, 3.9, 0, 0, 0, 3);
  { const pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI / 2; pts.push(new THREE.Vector2(Math.cos(a) * 1.5, Math.sin(a) * 2.1)); } PM(new THREE.LatheGeometry(pts, 24), gold, 0, 17.2, 3.9);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI; const rib = new THREE.TorusGeometry(1.52, .05, 6, 24, Math.PI); rib.scale(1, 2.1 / 1.5, 1); PM(rib, gold, 0, 17.2, 3.9, 0, a, 0); } }
  mesh(G.cyl, gold, 0, 20.3, 3.9, .1, 2.4, .1, 0, 0, 0, C); mesh(G.sph, matC(0xff3df0, { emissive: 0xff3df0, emissiveIntensity: 1.2 }), 0, 21.6, 3.9, .3, .3, .3, 0, 0, 0, C);
  // the entrance: black glass, a gold arch, the revolving door, and a sunburst over it
  mesh(G.box, black, 0, 3.2, 5.62, 4, 4.8, .1, 0, 0, 0, C);
  const door = new THREE.Group(); door.position.set(0, .8, 6.2); C.add(door); CASINO.door = door;
  mesh(G.cyl, new THREE.MeshStandardMaterial({ color: 0x9ab8c8, roughness: .05, metalness: .6, transparent: true, opacity: .35 }), 0, 1.7, 0, 3.2, 3.4, 3.2, 0, 0, 0, door);
  for (let k = 0; k < 4; k++) mesh(G.box, gold, 0, 1.7, 0, .06, 3.3, 1.5, 0, k * Math.PI / 4, 0, door);
  mesh(G.cyl, gold, 0, 3.5, 0, 3.4, .25, 3.4, 0, 0, 0, door);
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.3, .22, 10, 32, Math.PI), gold); arch.position.set(0, 4.3, 5.7); C.add(arch);
  { const sb = tex(1024, 512, c => { c.fillStyle = '#0e0b12'; c.fillRect(0, 0, 1024, 512); for (let k = 0; k <= 22; k++) { const a = Math.PI + k / 22 * Math.PI, g = c.createLinearGradient(512, 512, 512 + Math.cos(a) * 520, 512 + Math.sin(a) * 520); g.addColorStop(0, '#fff0b0'); g.addColorStop(1, '#a87a1e'); c.fillStyle = g; c.beginPath(); c.moveTo(512, 512); c.lineTo(512 + Math.cos(a - .045) * 520, 512 + Math.sin(a - .045) * 520); c.lineTo(512 + Math.cos(a + .045) * 520, 512 + Math.sin(a + .045) * 520); c.fill(); } c.fillStyle = '#e8c45a'; c.beginPath(); c.arc(512, 512, 90, Math.PI, 0); c.fill(); });
    const s = new THREE.Mesh(new THREE.CircleGeometry(2.08, 32, 0, Math.PI), new THREE.MeshStandardMaterial({ map: sb, metalness: .6, roughness: .3 })); s.position.set(0, 4.3, 5.68); C.add(s); }
  // canopy with a bulb-lit marquee on it
  mesh(G.box, red, 0, 6.5, 8, 7.4, .4, 4.4, 0, 0, 0, C); mesh(G.box, gold, 0, 6.25, 10.2, 7.6, .3, .15, 0, 0, 0, C); for (const sx of [-1, 1]) mesh(G.cyl, gold, sx * 3.5, 3.5, 9.9, .09, 6, .09, 0, 0, 0, C);
  const signC = tex(1024, 256, (c) => {
    const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#2a0a3a'); gr.addColorStop(1, '#120318'); c.fillStyle = gr; c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = '#d4a63a'; c.lineWidth = 10; c.strokeRect(10, 10, 1004, 236);
    c.font = '900 110px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff3df0'; c.shadowBlur = 30; c.fillStyle = '#ffe9a8'; c.fillText('ROYAL FLUSH', 512, 110);
    c.shadowColor = '#3df0ff'; c.font = '700 48px Georgia'; c.fillStyle = '#bff6ff'; c.fillText('★ CASINO · DOVER ★', 512, 200);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), new THREE.MeshBasicMaterial({ map: signC })); sign.position.set(0, 7.75, 10.12); C.add(sign);
  mesh(G.box, black, 0, 7.75, 9.98, 7.5, 2.15, .22, 0, 0, 0, C);
  // a vertical blade sign up the tower
  { const bl = tex(256, 1024, c => { c.fillStyle = '#14061c'; c.fillRect(0, 0, 256, 1024); c.strokeStyle = '#d4a63a'; c.lineWidth = 12; c.strokeRect(8, 8, 240, 1008); c.font = '900 150px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff3df0'; c.shadowBlur = 26; c.fillStyle = '#ffe9a8'; [...'CASINO'].forEach((ch, i) => c.fillText(ch, 128, 110 + i * 162)); });
    for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 6), new THREE.MeshBasicMaterial({ map: bl })); b.position.set(sx * .13, 10.6, 7.3); b.rotation.y = sx * Math.PI / 2; C.add(b); } mesh(G.box, black, 0, 10.6, 7.3, .22, 6.2, 1.7, 0, 0, 0, C); mesh(G.box, gold, 0, 10.6, 6.25, .4, 5, .5, 0, 0, 0, C); }
  // bulb chase lights round the marquee, the blade sign and the canopy
  const bulbM = [new THREE.MeshBasicMaterial({ color: 0xfff1b0 }), new THREE.MeshBasicMaterial({ color: 0x6b5a2a })];
  const addBulb = (x, y, z) => { const b = new THREE.Mesh(G.sph, bulbM[0]); b.position.set(x, y, z); b.scale.setScalar(.16); C.add(b); CASINO.bulbs.push(b); };
  for (let k = 0; k <= 20; k++) { const x = -3.6 + k * 7.2 / 20; addBulb(x, 8.85, 10.12); addBulb(x, 6.65, 10.3); }
  for (let k = 1; k < 6; k++) { const y = 6.65 + k * 2.2 / 6; addBulb(-3.7, y, 10.12); addBulb(3.7, y, 10.12); }
  for (let k = 0; k <= 16; k++) for (const sx of [-1, 1]) addBulb(sx * .9, 7.6 + k * 6 / 16, 7.3);
  // rooftop flags
  CASINO.flags = [];
  for (const sx of [-1, 1]) { mesh(G.cyl, gold, sx * 6.5, 12.8, -1.75, .1, 5, .1, 0, 0, 0, C); const geo = new THREE.PlaneGeometry(2.2, 1.4, 8, 4); geo.translate(1.1, 0, 0); const f = new THREE.Mesh(geo, MT.cross); f.position.set(sx * 6.5, 14.5, -1.75); f.userData.base = Float32Array.from(geo.attributes.position.array); C.add(f); CASINO.flags.push(f); }
  // fountains on the forecourt, palms in brass planters, deco lamp standards
  for (const sx of [-1, 1]) { const fx = sx * 8.5, fz = 7.5;
    PM(new THREE.CylinderGeometry(1.9, 2, .6, 40), mar, fx, 1.1, fz, 0, 0, 0, 2); const w = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, .05, 40), new THREE.MeshStandardMaterial({ color: 0x3f8fa0, roughness: .05, metalness: .3 })); w.position.set(fx, 1.37, fz); C.add(w);
    PM(new THREE.CylinderGeometry(.18, .3, 1.6, 16), mar, fx, 1.9, fz, 0, 0, 0, 1); PM(new THREE.CylinderGeometry(.8, .5, .25, 32), mar, fx, 2.75, fz, 0, 0, 0, 1); mesh(G.sph, new THREE.MeshStandardMaterial({ color: 0xcfefff, transparent: true, opacity: .45, roughness: 0 }), fx, 3.2, fz, .5, .8, .5, 0, 0, 0, C);
    const px = sx * 11.6, pz = 4; PM(new THREE.CylinderGeometry(.8, .65, 1.2, 24), gold, px, 1.4, pz); const bark = matC(0x6b5236, { roughness: .95 }); for (let k = 0; k < 9; k++) mesh(G.cyl, bark, px + Math.sin(k * .35) * .25 * sx, 2 + k * .6, pz, .32 - k * .02, .62, .32 - k * .02, 0, 0, 0, C);
    const leaf = matC(0x3b6b2a, { roughness: .8, side: THREE.DoubleSide }); for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, fr = new THREE.Mesh(new THREE.PlaneGeometry(.7, 3.2, 1, 4), leaf); const p = fr.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1.6) / 3.2; p.setZ(i, -v * v * 1.2); p.setX(i, p.getX(i) * (1 - v * .7)); } fr.geometry.translate(0, 1.6, 0); fr.position.set(px + Math.sin(2.8) * .25 * sx, 7.3, pz); fr.rotation.set(-1.05, a, 0, 'YXZ'); C.add(fr); }
    for (const lz of [-6, 1.5]) { const lx = sx * 12.4; mesh(G.cyl, black, lx, 2.9, lz, .1, 4.2, .1, 0, 0, 0, C); mesh(G.cyl, gold, lx, 1.1, lz, .3, .6, .3, 0, 0, 0, C); for (let k = 0; k < 3; k++) mesh(G.cyl, gold, lx, 5.1 + k * .16, lz, .26 - k * .06, .1, .26 - k * .06, 0, 0, 0, C); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), lx, 5.7, lz, .32, .42, .32, 0, 0, 0, C); } }
  CASINO.beams = [];
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(1.6, 30, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xbfe8ff, transparent: true, opacity: .12, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); b.geometry.translate(0, -15, 0); b.position.set(sx * 9, .9, -6); C.add(b); CASINO.beams.push(b); }
  // invisible hit box for clicking
  CASINO.hit = new THREE.Mesh(new THREE.BoxGeometry(24, 18, 20), new THREE.MeshBasicMaterial({ visible: false })); CASINO.hit.position.set(0, 7, 1); C.add(CASINO.hit);
  C.traverse(o => { if (o.isMesh && o.material && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  CASINO.label = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(512, 112, 'CLICK TO GAMBLE', { bg: 'rgba(20,6,30,.85)', fg: '#ffe9a8', size: .5, font: 'Arial', border: '#d4a63a' }), transparent: true, depthTest: false }));
  CASINO.label.scale.set(11, 2.4, 1); CASINO.label.position.set(0, 19, 2); C.add(CASINO.label);
}
function updateCasino(t, dt) {
  CASINO.door.rotation.y += dt * .6;
  const ph = Math.floor(t * 8);
  CASINO.bulbs.forEach((b, i) => { b.material = (i + ph) % 3 === 0 ? MINI_BULB_OFF : MINI_BULB_ON; });
  CASINO.beams.forEach((b, i) => { b.rotation.z = Math.sin(t * .7 + i * 2) * .5; b.rotation.x = -.3 + Math.cos(t * .5 + i) * .25; });
  for (const f of CASINO.flags) { const p = f.geometry.attributes.position, b = f.userData.base; for (let k = 0; k < p.count; k++) { const x = b[k * 3]; p.setZ(k, Math.sin(x * 3 - t * 6) * .12 * (x / 2.2)); } p.needsUpdate = true; }
  CASINO.label.visible = GAME.state === 'wave'; CASINO.label.position.y = 19 + Math.sin(t * 2.5) * .4;
}
const MINI_BULB_ON = new THREE.MeshBasicMaterial({ color: 0xfff1b0 }), MINI_BULB_OFF = new THREE.MeshBasicMaterial({ color: 0x5a4a20 });
function casinoHit(cx, cy) { ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObject(CASINO.hit, false).length > 0; }

// ---------- 3D slot machine ----------
// ---------- casino floor: full-screen 3D scene, a row of fruit machines, you on a stool at the middle one ----------
const SLOT = {
  built: false, busy: false, reels: [], pull: 0, pct: .25, symRot: Math.PI / 2, dir: 1,
  sym: ['FLAG', 'MELON', 'GRAPES', 'PLUM', 'ORANGE', 'LEMON', 'CHERRY'],
  name: { FLAG: 'England flag', MELON: 'watermelon', GRAPES: 'grape', PLUM: 'plum', ORANGE: 'orange', LEMON: 'lemon', CHERRY: 'cherry' },
  pay3: { FLAG: 12, MELON: 8, GRAPES: 5, PLUM: 4, ORANGE: 3, LEMON: 2, CHERRY: 2 }, w3: [.03, .07, .12, .16, .2, .2, .22], pay2: 1.1
};
SLOT.N = SLOT.sym.length; SLOT.step = TAU / SLOT.N; SLOT.off = SLOT.step / 2;
// fruit (and the England flag jackpot) painted at about 200px, centred on 0,0
function drawSym(c, k) {
  const shine = (x, y, rx, ry, a = .55) => { c.save(); c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.ellipse(x, y, rx, ry, -.6, 0, TAU); c.fill(); c.restore(); };
  const leaf = (x, y, l, w, rot) => { c.save(); c.translate(x, y); c.rotate(rot); const g = c.createLinearGradient(0, -w, 0, w); g.addColorStop(0, '#8fd14a'); g.addColorStop(1, '#2f7a1c'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * .5, -w, l, 0); c.quadraticCurveTo(l * .5, w, 0, 0); c.fill(); c.strokeStyle = 'rgba(20,60,10,.7)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(2, 0); c.lineTo(l * .9, 0); c.stroke(); c.restore(); };
  const ball = (x, y, r, c0, c1, c2) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, c0); g.addColorStop(.55, c1); g.addColorStop(1, c2); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  c.save(); c.lineJoin = c.lineCap = 'round';
  c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 5;
  if (k === 'CHERRY') {
    c.strokeStyle = '#5b3a12'; c.lineWidth = 7; c.beginPath(); c.moveTo(-36, 30); c.quadraticCurveTo(-20, -30, 14, -70); c.moveTo(36, 44); c.quadraticCurveTo(30, -20, 14, -70); c.stroke();
    c.shadowColor = 'transparent'; leaf(14, -70, 58, 20, -.35);
    c.shadowColor = 'rgba(0,0,0,.35)';
    ball(-38, 46, 40, '#ff9a9a', '#d4102a', '#6a0010'); ball(36, 58, 40, '#ff9a9a', '#d4102a', '#6a0010');
    c.shadowColor = 'transparent'; shine(-50, 32, 11, 7); shine(24, 44, 11, 7);
  } else if (k === 'LEMON') {
    const g = c.createRadialGradient(-24, -22, 8, 0, 0, 96); g.addColorStop(0, '#fffbc2'); g.addColorStop(.45, '#ffe02a'); g.addColorStop(1, '#c48d00');
    c.fillStyle = g; c.beginPath(); c.moveTo(-92, 6); c.bezierCurveTo(-80, -64, 74, -76, 92, -6); c.bezierCurveTo(80, 64, -74, 76, -92, 6); c.fill();
    c.shadowColor = 'transparent'; c.fillStyle = 'rgba(160,110,0,.25)'; for (let i = 0; i < 40; i++) { const a = i * 2.4, r = 20 + (i * 37 % 50); c.beginPath(); c.arc(Math.cos(a) * r * 1.3, Math.sin(a) * r * .8, 1.6, 0, TAU); c.fill(); }
    c.fillStyle = '#9a7a00'; c.beginPath(); c.arc(-92, 6, 5, 0, TAU); c.arc(92, -6, 5, 0, TAU); c.fill();
    shine(-28, -26, 30, 12, .5); leaf(60, -40, 50, 16, -.9);
  } else if (k === 'ORANGE') {
    ball(0, 8, 76, '#ffd59a', '#ff8c12', '#a84a00');
    c.shadowColor = 'transparent'; c.fillStyle = 'rgba(150,60,0,.22)'; for (let i = 0; i < 70; i++) { const a = i * 2.39996, r = 70 * Math.sqrt((i + .5) / 70); c.beginPath(); c.arc(Math.cos(a) * r, 8 + Math.sin(a) * r, 1.8, 0, TAU); c.fill(); }
    shine(-26, -22, 24, 13, .5); c.fillStyle = '#5a7a1a'; c.beginPath(); c.arc(0, -66, 7, 0, TAU); c.fill(); leaf(2, -68, 56, 18, -.45);
  } else if (k === 'PLUM') {
    const g = c.createRadialGradient(-22, -18, 6, 0, 10, 86); g.addColorStop(0, '#d4a6f0'); g.addColorStop(.45, '#7a2fae'); g.addColorStop(1, '#2a0848');
    c.fillStyle = g; c.beginPath(); c.ellipse(0, 10, 68, 78, 0, 0, TAU); c.fill();
    c.shadowColor = 'transparent'; c.strokeStyle = 'rgba(40,0,60,.45)'; c.lineWidth = 5; c.beginPath(); c.moveTo(4, -64); c.bezierCurveTo(-26, -20, -20, 40, 6, 86); c.stroke();
    c.fillStyle = 'rgba(230,220,255,.18)'; c.beginPath(); c.ellipse(20, 20, 40, 52, 0, 0, TAU); c.fill(); shine(-28, -24, 18, 12, .45);
    c.strokeStyle = '#5b3a12'; c.lineWidth = 7; c.beginPath(); c.moveTo(4, -64); c.quadraticCurveTo(8, -84, 20, -92); c.stroke(); leaf(18, -86, 46, 15, -.2);
  } else if (k === 'GRAPES') {
    const pts = []; [[4, -36], [3, -6], [3, 22], [2, 50], [1, 76]].forEach(([n, y]) => { for (let i = 0; i < n; i++) pts.push([(i - (n - 1) / 2) * 34 + (y % 2 ? 4 : 0), y]); });
    c.strokeStyle = '#4a3a12'; c.lineWidth = 6; c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(4, -70, 18, -86); c.stroke();
    c.shadowColor = 'transparent'; leaf(-8, -60, 64, 26, -2.6);
    for (const [x, y] of pts) { c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 6; ball(x, y, 19, '#c6a4ff', '#6a2fb0', '#260a52'); c.shadowColor = 'transparent'; shine(x - 6, y - 7, 5, 3.5, .6); }
  } else if (k === 'MELON') {
    c.save(); c.translate(0, -18);
    c.fillStyle = '#1f6b1f'; c.beginPath(); c.arc(0, 0, 96, 0, Math.PI); c.closePath(); c.fill();
    c.shadowColor = 'transparent'; c.fillStyle = '#d8f0b0'; c.beginPath(); c.arc(0, 0, 86, 0, Math.PI); c.closePath(); c.fill();
    const g = c.createRadialGradient(0, -10, 10, 0, 0, 82); g.addColorStop(0, '#ff8a8a'); g.addColorStop(1, '#e2203a'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 78, 0, Math.PI); c.closePath(); c.fill();
    c.fillStyle = '#1a1010'; for (const [x, y, r] of [[-44, 22, .4], [-14, 36, .1], [18, 30, -.2], [46, 20, -.5], [-26, 54, .2], [8, 58, 0], [34, 48, -.3]]) { c.save(); c.translate(x, y); c.rotate(r); c.beginPath(); c.ellipse(0, 0, 4.5, 8, 0, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-70, 6); c.lineTo(70, 6); c.stroke();
    c.restore();
  } else if (k === 'FLAG') {
    // jackpot: a waving St George's cross in a gold starburst
    c.shadowColor = 'transparent';
    c.fillStyle = '#ffd34d'; c.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 2 ? 70 : 100; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;
    const W = 150, H = 96, x0 = -W / 2, y0 = -H / 2, S = 30;
    for (let i = 0; i < S; i++) { const u = i / S, x = x0 + u * W, dy = Math.sin(u * 5.5) * 7, sh = .82 + .18 * Math.cos(u * 5.5);
      c.fillStyle = `rgb(${Math.round(255 * sh)},${Math.round(255 * sh)},${Math.round(255 * sh)})`; c.fillRect(x, y0 + dy, W / S + 1, H);
      c.fillStyle = `rgb(${Math.round(206 * sh)},${Math.round(17 * sh)},${Math.round(38 * sh)})`; c.fillRect(x, y0 + dy + H * .4, W / S + 1, H * .2);
      if (u >= .41 && u < .59) c.fillRect(x, y0 + dy, W / S + 1, H); }
    c.strokeStyle = '#b8860b'; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 - 4, y0 - 12); c.lineTo(x0 - 4, y0 + H + 22); c.stroke();
    c.fillStyle = '#ffd34d'; c.beginPath(); c.arc(x0 - 4, y0 - 14, 7, 0, TAU); c.fill();
    c.font = '900 24px Arial'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#5a0000'; c.strokeText('JACKPOT', 0, 82); c.fillStyle = '#ffe58a'; c.fillText('JACKPOT', 0, 82);
  }
  c.restore();
}
const symURL = {};
function symIcon(k) { if (!symURL[k]) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'); c.translate(32, 32); c.scale(.28, .28); drawSym(c, k); symURL[k] = cv.toDataURL(); } return symURL[k]; }
function makeSlotMachine(o) {
  const M = new THREE.Group(), U = { reels: [], bulbs: [] };
  const rr2 = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  const box = (m, x, y, z, w, h, d, rx = 0) => { const b = new THREE.Mesh(SLOT.G.box, m); b.position.set(x, y, z); b.scale.set(w, h, d); b.rotation.x = rx; M.add(b); return b; };
  const K = SLOT.K, body = new THREE.MeshStandardMaterial({ color: o.col, metalness: .55, roughness: .28 });
  // pedestal with chrome kick plate and a gold stripe
  box(K.base, 0, .37, -.02, .72, .74, .5); box(K.chrome, 0, .04, .235, .72, .08, .02); box(K.gold, 0, .7, .235, .72, .015, .02);
  // cabinet: rounded, bevelled shell with the reel window cut through it
  const cab = rr2(.7, 1.0, .05); { const h = new THREE.Path(); h.moveTo(-.26, .045); h.lineTo(.26, .045); h.lineTo(.26, .295); h.lineTo(-.26, .295); h.lineTo(-.26, .045); cab.holes.push(h); }
  const cm = new THREE.Mesh(SLOT.G.cab || (SLOT.G.cab = new THREE.ExtrudeGeometry(cab, { depth: .46, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 3, curveSegments: 8 })), body); cm.position.set(0, 1.25, -.24); M.add(cm);
  for (const sx of [-1, 1]) box(K.chrome, sx * .352, 1.25, .23, .012, .98, .012); // side chrome trims
  // three reels behind the window, with dark shading top and bottom and a sheen of glass
  for (let i = 0; i < 3; i++) {
    const r = new THREE.Mesh(SLOT.G.reel, o.main ? K.stripMain : K.strip); r.position.set((i - 1) * .168, 1.42, .065); M.add(r);
    for (const sx of [-1, 1]) { const d = new THREE.Mesh(SLOT.G.disc, K.chrome); d.position.set((i - 1) * .168 + sx * .073, 1.42, .065); d.rotation.z = Math.PI / 2; M.add(d); }
    const a = o.main ? 0 : Math.floor(R() * SLOT.N) * SLOT.step + SLOT.off; r.rotation.x = a; U.reels.push({ m: r, a, spinning: false });
  }
  const shade = new THREE.Mesh(SLOT.G.win, K.shade); shade.position.set(0, 1.42, .232); M.add(shade);
  const glass = new THREE.Mesh(SLOT.G.win, K.glass); glass.position.set(0, 1.42, .245); M.add(glass);
  for (const [x, y, w, h] of [[0, 1.552, .56, .018], [0, 1.288, .56, .018], [-.27, 1.42, .018, .28], [.27, 1.42, .018, .28], [-.084, 1.42, .008, .25], [.084, 1.42, .008, .25]]) box(K.chrome, x, y, .242, w, h, .02);
  const pay = box(K.payline, 0, 1.42, .249, .54, .006, .004); U.payline = pay;
  // LED credit display
  U.ledC = document.createElement('canvas'); U.ledC.width = 512; U.ledC.height = 80; U.led = new THREE.CanvasTexture(U.ledC); U.led.encoding = THREE.sRGBEncoding;
  const led = new THREE.Mesh(new THREE.PlaneGeometry(.44, .07), new THREE.MeshBasicMaterial({ map: U.led })); led.position.set(0, 1.215, .242); M.add(led);
  box(K.chrome, 0, 1.215, .236, .46, .085, .01);
  // sloped button deck with lit buttons and the big SPIN button
  box(K.deck, 0, 1.08, .33, .68, .045, .22, .28);
  U.btns = [];
  [[-.24, 0xffd34d, .028], [-.15, 0x3aff7a, .028], [-.06, 0x3a9aff, .028], [.03, 0xff7ad8, .028], [.17, 0xff2a2a, .045]].forEach(([x, col, r], i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(r, r, .02, 24), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: .6, roughness: .25 }));
    b.position.set(x, 1.108, .35); b.rotation.x = .28; M.add(b); U.btns.push(b); if (i === 4) U.spin = b; });
  // belly glass with the pay table
  const belly = new THREE.Mesh(new THREE.PlaneGeometry(.6, .2), new THREE.MeshBasicMaterial({ map: SLOT.payTex })); belly.position.set(0, .9, .241); M.add(belly);
  for (const [y, h] of [[1.003, .012], [.797, .012]]) box(K.chrome, 0, y, .243, .62, h, .012);
  // coin tray
  box(K.chrome, 0, .775, .31, .44, .05, .14); box(K.base, 0, .79, .31, .4, .03, .11);
  // arched topper with a lit marquee and chasing bulbs
  const top = new THREE.Shape(); top.moveTo(-.35, 0); top.lineTo(.35, 0); top.lineTo(.35, .16); top.absellipse(0, .16, .35, .22, 0, Math.PI, false); top.lineTo(-.35, 0);
  const tm = new THREE.Mesh(SLOT.G.top || (SLOT.G.top = new THREE.ExtrudeGeometry(top, { depth: .3, bevelEnabled: true, bevelSize: .01, bevelThickness: .01, bevelSegments: 2, curveSegments: 20 })), K.dark); tm.position.set(0, 1.76, -.16); M.add(tm);
  const mqG = SLOT.G.mq || (SLOT.G.mq = (() => { const g = new THREE.ShapeGeometry(top, 20), p = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < p.count; k++) uv.setXY(k, (p.getX(k) + .35) / .7, p.getY(k) / .38); return g; })());
  const mq = tex(512, 280, (c) => {
    const g = c.createRadialGradient(256, 240, 10, 256, 240, 320); g.addColorStop(0, o.glow); g.addColorStop(1, o.dark); c.fillStyle = g; c.fillRect(0, 0, 512, 280);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 14; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(256, 300); const a = Math.PI + i / 11 * Math.PI; c.lineTo(256 + Math.cos(a) * 500, 300 + Math.sin(a) * 500); c.stroke(); }
    c.save(); c.translate(256, 86); c.scale(.46, .46); drawSym(c, o.icon); c.restore();
    // title on two lines, each shrunk to fit inside the arch so nothing is cropped
    const words = o.title.split(' '), lines = words.length > 1 ? [words[0], words.slice(1).join(' ')] : [o.title];
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineWidth = 9; c.strokeStyle = '#2a0a00';
    lines.forEach((ln, i) => { const y = lines.length > 1 ? 196 + i * 56 : 236; let fs = 54; c.font = `900 ${fs}px Georgia`; const maxW = i === 0 && lines.length > 1 ? 340 : 410; while (c.measureText(ln).width > maxW && fs > 24) { fs -= 2; c.font = `900 ${fs}px Georgia`; }
      c.strokeText(ln, 256, y); const tg = c.createLinearGradient(0, y - fs, 0, y); tg.addColorStop(0, '#fff6c8'); tg.addColorStop(1, '#e0a527'); c.fillStyle = tg; c.fillText(ln, 256, y); });
  });
  const mqM = new THREE.Mesh(mqG, new THREE.MeshBasicMaterial({ map: mq })); mqM.position.set(0, 1.76, .153); M.add(mqM);
  for (let k = 0; k <= 16; k++) { const a = Math.PI - k / 16 * Math.PI, b = new THREE.Mesh(SLOT.G.bulb, K.bulbOn); b.position.set(Math.cos(a) * .345, 1.92 + Math.sin(a) * .215, .16); M.add(b); U.bulbs.push(b); }
  // lever on the right side
  const hb = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, .11, 24), K.chrome); hb.rotation.z = Math.PI / 2; hb.position.set(.4, 1.1, .17); M.add(hb);
  const lever = new THREE.Group(); lever.position.set(.47, 1.1, .17); M.add(lever); U.lever = lever;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(.011, .014, .32, 14), K.chrome); rod.position.y = .16; lever.add(rod);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(.045, 24, 16), K.knob); knob.position.y = .34; lever.add(knob); U.knob = knob;
  if (o.main) { U.leverHit = new THREE.Mesh(new THREE.BoxGeometry(.24, .56, .26), new THREE.MeshBasicMaterial({ visible: false })); U.leverHit.position.y = .22; lever.add(U.leverHit); }
  // stool
  const st = new THREE.Group(); st.position.set(o.stoolX || 0, 0, .52); M.add(st);
  mesh(G.cyl, K.chrome, 0, .015, 0, .38, .03, .38, 0, 0, 0, st); mesh(G.cyl, K.chrome, 0, .33, 0, .05, .62, .05, 0, 0, 0, st);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.15, .01, 8, 28), K.chrome); ring.rotation.x = Math.PI / 2; ring.position.y = .3; st.add(ring);
  mesh(G.cyl, K.seat, 0, .66, 0, .38, .07, .38, 0, 0, 0, st);
  M.userData = U; return M;
}
function drawLED(U, a, b) {
  const c = U.ledC.getContext('2d'); c.fillStyle = '#0a0202'; c.fillRect(0, 0, 512, 80);
  c.font = '700 40px "Courier New",monospace'; c.textBaseline = 'middle'; c.shadowColor = '#ff3a1a'; c.shadowBlur = 12; c.fillStyle = '#ff5a2a';
  c.textAlign = 'left'; c.fillText(a, 16, 42); c.textAlign = 'right'; c.fillStyle = '#ffd34d'; c.shadowColor = '#ffb000'; c.fillText(b, 496, 42); U.led.needsUpdate = true;
}
// seated player model, built smooth and detailed because the camera sits right behind it
const GAMB = {};
function gamblerMats(o) {
  const skin = new THREE.MeshStandardMaterial({ color: o.skin || 0xe2ae8c, roughness: .55, metalness: 0 });
  const shirtT = tex(1024, 512, (c) => {
    c.fillStyle = o.shirtCol; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .035})`; c.fillRect(Math.random() * 1024, Math.random() * 512, 2, 2); }
    // soft folds
    for (let i = 0; i < 9; i++) { const x = 380 + i * 32 + Math.sin(i) * 10, g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.5, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - 14, 300, 28, 212); }
    if (o.panel) { c.fillStyle = o.panel; c.fillRect(220, 0, 60, 512); c.fillRect(744, 0, 60, 512); }
    c.fillStyle = o.trim; c.fillRect(0, 0, 1024, 22); c.fillRect(0, 490, 1024, 22); // collar band and hem
    if (o.name) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 54px Arial'; c.fillStyle = o.trim; c.fillText(o.name, 512, 110);
      c.font = '900 190px Arial'; c.lineWidth = 10; c.strokeStyle = '#0b1f4a'; c.strokeText(o.num, 512, 270); c.fillStyle = o.trim; c.fillText(o.num, 512, 270); }
  });
  const shirt = new THREE.MeshStandardMaterial({ map: shirtT, roughness: .82 });
  const sleeve = new THREE.MeshStandardMaterial({ color: o.shirtCol, roughness: .82 });
  const trim = new THREE.MeshStandardMaterial({ color: o.trim, roughness: .7 });
  const hairT = tex(512, 256, (c) => { c.fillStyle = o.hair; c.fillRect(0, 0, 512, 256);
    for (let i = 0; i < 5000; i++) { const x = Math.random() * 512, y = Math.random() * 256, l = 6 + Math.random() * 12, a = Math.random() < .5 ? 'rgba(255,240,210,' : 'rgba(0,0,0,'; c.strokeStyle = a + (Math.random() * .16) + ')'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.random() * 3 - 1.5, y + l); c.stroke(); } });
  const hair = new THREE.MeshStandardMaterial({ map: hairT, roughness: .9 });
  const denimT = tex(256, 256, (c) => { c.fillStyle = o.legs || '#2c3e5c'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 2) { c.fillStyle = `rgba(255,255,255,${.03 + Math.random() * .03})`; c.fillRect(0, y, 256, 1); } for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .1})`; c.fillRect(Math.random() * 256, Math.random() * 256, 3, 1); } }, 2, 3);
  const jeans = new THREE.MeshStandardMaterial({ map: denimT, roughness: .92 });
  return { skin, shirt, sleeve, trim, hair, jeans, shoe: new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: .5 }), sole: new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: .8 }), belt: new THREE.MeshStandardMaterial({ color: 0x3a2414, roughness: .5, metalness: .2 }), buckle: new THREE.MeshStandardMaterial({ color: 0xc8c8c8, metalness: 1, roughness: .2 }) };
}
const _ya = new THREE.Vector3(0, 1, 0);
function seg(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(_ya, d.normalize()); m.scale.set(1, L, 1); }
function makeGambler(o) {
  const g = new THREE.Group(), K = gamblerMats(o), U = g.userData = { K };
  const cap = (r, l, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 20), m);
  // ---- legs (seated) ----
  for (const sx of [-1, 1]) {
    const hip = new THREE.Vector3(sx * .095, .77, .0), knee = new THREE.Vector3(sx * .11, .76, -.4), ankle = new THREE.Vector3(sx * .1, .34, -.24);
    const th = new THREE.Mesh(new THREE.CylinderGeometry(.068, .078, 1, 24), K.jeans); seg(th, hip, knee); g.add(th);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(.066, 24, 16), K.jeans); kn.position.copy(knee); g.add(kn);
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(.058, .046, 1, 24), K.jeans); seg(sh, knee, ankle); g.add(sh);
    const shoe = new THREE.Group(); shoe.position.copy(ankle); shoe.rotation.y = sx * .1; g.add(shoe);
    mesh(new THREE.SphereGeometry(.5, 24, 16), K.shoe, 0, -.02, -.05, .1, .08, .24, 0, 0, 0, shoe); mesh(G.box, K.sole, 0, -.055, -.05, .1, .025, .25, 0, 0, 0, shoe);
  }
  // ---- torso: lathe body with an oval section, leaning toward the machine ----
  const prof = [[.0, .7], [.15, .705], [.175, .74], [.18, .8], [.17, .9], [.163, .98], [.168, 1.06], [.182, 1.14], [.19, 1.2], [.18, 1.26], [.13, 1.3], [.07, 1.325], [.0, 1.33]];
  const tg = new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48, Math.PI, TAU);
  { const p = tg.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), t = (y - .7) / .63; p.setX(k, p.getX(k) * (1.02 + t * .32)); p.setZ(k, p.getZ(k) * (.66 - t * .06) - t * .07); } tg.computeVertexNormals(); }
  g.add(new THREE.Mesh(tg, K.shirt));
  // belt
  const belt = new THREE.Mesh(new THREE.TorusGeometry(.18, .014, 8, 40), K.belt); belt.rotation.x = Math.PI / 2; belt.scale.set(1.04, .66, 1); belt.position.set(0, .745, 0); g.add(belt);
  // collar ring
  const col = new THREE.Mesh(new THREE.TorusGeometry(.062, .013, 10, 32), K.trim); col.rotation.x = Math.PI / 2 - .1; col.position.set(0, 1.322, -.075); g.add(col);
  // ---- neck and head ----
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.048, .056, .11, 24), K.skin); neck.position.set(0, 1.36, -.08); neck.rotation.x = -.15; g.add(neck);
  const head = new THREE.Group(); head.position.set(0, 1.47, -.1); g.add(head); U.head = head;
  const hg = new THREE.SphereGeometry(.1, 48, 36); { const p = hg.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); const jaw = y < 0 ? 1 - Math.min(1, -y / .1) * .22 : 1; p.setXYZ(k, x * .9 * jaw, y * 1.14, z * (z > 0 ? 1.06 : 1) * (y < 0 ? 1 - Math.min(1, -y / .1) * .1 : 1)); } hg.computeVertexNormals(); }
  head.add(new THREE.Mesh(hg, K.skin));
  const hairG = new THREE.SphereGeometry(.104, 48, 32, 0, TAU, 0, 1.92); { const p = hairG.attributes.position; for (let k = 0; k < p.count; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k); p.setXYZ(k, x * .92, y * 1.13 + .006, z * (z > 0 ? 1.07 : 1)); } hairG.computeVertexNormals(); }
  const hairM = new THREE.Mesh(hairG, K.hair); hairM.rotation.x = .38; head.add(hairM);
  for (const sx of [-1, 1]) { const ear = new THREE.Group(); ear.position.set(sx * .089, -.008, -.004); ear.rotation.y = sx * .35; head.add(ear);
    mesh(new THREE.SphereGeometry(.5, 20, 14), K.skin, 0, 0, 0, .014, .058, .036, 0, 0, 0, ear); const rim = new THREE.Mesh(new THREE.TorusGeometry(.019, .005, 8, 20, Math.PI * 1.4), K.skin); rim.rotation.set(0, Math.PI / 2, -1.2); rim.position.x = sx * .004; ear.add(rim); }
  // ---- arms: one smooth skin tube per arm (deltoid → bicep → elbow → forearm → wrist), a sleeve tube over it, and a jointed hand ----
  U.arm = [-1, 1].map(sx => {
    const A = { sx };
    A.skinT = makeTube(64, 32, K.skin); g.add(A.skinT.mesh);
    A.slvT = makeTube(16, 26, K.sleeve, true); g.add(A.slvT.mesh);
    A.cuff = new THREE.Mesh(new THREE.TorusGeometry(1, .09, 10, 32), K.trim); g.add(A.cuff);
    A.hand = makeHand(K, sx); g.add(A.hand); hideThumb(A.hand);
    return A;
  });
  return g;
}
// a tube whose radius varies along a curve; vertices are rewritten every frame as the arm moves
function makeTube(N, Rs, mat, open) {
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((N + 1) * (Rs + 1) * 3 + (open ? 0 : 6)), uv = new Float32Array((N + 1) * (Rs + 1) * 2 + (open ? 0 : 4)), idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < Rs; j++) { const a = i * (Rs + 1) + j, b = a + Rs + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } // wound so faces point outward
  const capA = (N + 1) * (Rs + 1), capB = capA + 1;
  if (!open) for (let j = 0; j < Rs; j++) { idx.push(capA, j + 1, j); const o = N * (Rs + 1); idx.push(capB, o + j, o + j + 1); }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= Rs; j++) { uv[(i * (Rs + 1) + j) * 2] = j / Rs; uv[(i * (Rs + 1) + j) * 2 + 1] = i / N; }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const mesh = new THREE.Mesh(geo, mat); mesh.frustumCulled = false; if (open) mat.side = THREE.DoubleSide;
  return { mesh, geo, N, Rs, open };
}
const _tp = new THREE.Vector3(), _tn = new THREE.Vector3(), _tb = new THREE.Vector3();
function updateTube(T, curve, t0, t1, rad, ends) {
  const { N, Rs, geo } = T, p = geo.attributes.position.array, C = [], TG = [], NR = [];
  for (let i = 0; i <= N; i++) { const t = t0 + (t1 - t0) * i / N; C.push(curve.getPointAt(t)); TG.push(curve.getTangentAt(t)); }
  // parallel-transport frames so the tube never twists. With `ends`, transport backward from the hand so the
  // last rings line up with the hand's width (ends.n) and thickness (ends.z) axes and can flatten into a palm
  const transport = (n, from, to) => { const ax = new THREE.Vector3().crossVectors(from, to); if (ax.lengthSq() > 1e-12) n.applyAxisAngle(ax.normalize(), Math.acos(clamp(from.dot(to), -1, 1))); n.addScaledVector(to, -n.dot(to)).normalize(); return n; };
  if (ends) { let n = ends.n.clone().addScaledVector(TG[N], -ends.n.dot(TG[N])).normalize(); NR[N] = n.clone(); for (let i = N - 1; i >= 0; i--) { n = transport(n, TG[i + 1], TG[i]); NR[i] = n.clone(); } }
  else { let n = new THREE.Vector3().crossVectors(TG[0], Math.abs(TG[0].y) < .9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize(); NR[0] = n.clone(); for (let i = 1; i <= N; i++) { n = transport(n, TG[i - 1], TG[i]); NR[i] = n.clone(); } }
  for (let i = 0; i <= N; i++) {
    const t = t0 + (t1 - t0) * i / N, tan = TG[i], n = NR[i], bn = new THREE.Vector3().crossVectors(tan, n), r = rad(t), rx = r.length ? r[0] : r, rz = r.length ? r[1] : r, c = C[i].clone();
    if (r.length && ends && r[2]) c.addScaledVector(ends.z, r[2]);
    for (let j = 0; j <= Rs; j++) { const a = j / Rs * TAU, cs = Math.cos(a), sn = Math.sin(a), k = (i * (Rs + 1) + j) * 3;
      p[k] = c.x + n.x * cs * rx + bn.x * sn * rz; p[k + 1] = c.y + n.y * cs * rx + bn.y * sn * rz; p[k + 2] = c.z + n.z * cs * rx + bn.z * sn * rz; }
    if (!T.open) { const k = (N + 1) * (Rs + 1) * 3; if (i === 0) { p[k] = c.x; p[k + 1] = c.y; p[k + 2] = c.z; } if (i === N) { p[k + 3] = c.x; p[k + 4] = c.y; p[k + 5] = c.z; } }
  }
  geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  // weld the seam: the first and last vertex of each ring share a position, so give them the same normal
  const nm = geo.attributes.normal.array; for (let i = 0; i <= N; i++) { const a = i * (Rs + 1) * 3, b = (i * (Rs + 1) + Rs) * 3; for (let q = 0; q < 3; q++) { const v = (nm[a + q] + nm[b + q]) / 2; nm[a + q] = nm[b + q] = v; } }
}
// smooth step between radius keys
function profile(keys) { const V = r => r.length ? [r[0], r[1], r[2] || 0] : [r, r, 0]; return t => { for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [t0, r0] = keys[i - 1], [t1, r1] = keys[i], u = (t - t0) / (t1 - t0), s = u * u * (3 - 2 * u); if (!r0.length && !r1.length) return r0 + (r1 - r0) * s; const A = V(r0), B = V(r1); return [0, 1, 2].map(q => A[q] + (B[q] - A[q]) * s); } return keys[keys.length - 1][1]; }; }
// a jointed hand. Each finger and the thumb is one smooth tube bent through its joints, growing out of the palm, with a rounded tip and a nail
// frame: +y from wrist toward the knuckles, +z is the back of the hand, -z the palm
function makeHand(K, sx) {
  const h = new THREE.Group(), nail = new THREE.MeshStandardMaterial({ color: 0xf0c8b8, roughness: .28 });
  // the palm is the end of the arm tube (see poseArm); the hand group only carries the fingers and thumb
  const spec = [[-.028, [.043, .025, .02], .0098], [-.0095, [.048, .029, .021], .0102], [.0095, [.045, .027, .02], .0099], [.027, [.035, .021, .018], .0088]];
  const digit = (root, L, r) => { const bones = []; let par = root; L.forEach((len, bi) => { const j = new THREE.Group(); if (bi) j.position.y = L[bi - 1]; par.add(j); bones.push(j); par = j; });
    const tip = bones[2], rt = r * .82, nl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), nail); nl.scale.set(rt * .78, L[2] * .4, rt * .28); nl.position.set(0, L[2] * .55, rt * .86); tip.add(nl);
    const tube = makeTube(26, 14, K.skin); h.add(tube.mesh); return { root, bones, L, r, tube }; };
  h.userData.f = spec.map(([x, L, r]) => { const fx = x * sx, root = new THREE.Group(); root.position.set(fx, .09 - Math.abs(x) * .22, 0); root.rotation.z = -fx * 1.6; h.add(root); return digit(root, L, r); });
  const th = new THREE.Group(); th.position.set(-sx * .032, .03, -.008); th.rotation.set(-.35, 0, sx * .75); h.add(th);
  h.userData.t = digit(th, [.034, .03, .025], .0122); h.userData.sx = sx;
  return h;
}
// the casino player's thumbs are hidden: the thumb tube and its bones (with the nail) are switched off
function hideThumb(h) { const T = h.userData.t; T.tube.mesh.visible = false; T.root.visible = false; }
const _hv = new THREE.Vector3();
function digitTube(h, D, inside) {
  const P = (node, y) => h.worldToLocal(node.localToWorld(_hv.set(0, y, 0)).clone());
  const pts = [P(D.root, -inside), P(D.root, 0), P(D.bones[1], 0), P(D.bones[2], 0), P(D.bones[2], D.L[2] - D.r * .2)];
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), tot = curve.getLength(), dome = D.r * .85, ext = curve.getPointAt(1).clone().addScaledVector(curve.getTangentAt(1), dome);
  const c2 = new THREE.CatmullRomCurve3([...pts, ext], false, 'centripetal'), T = c2.getLength(), tTip = (T - dome) / T, tK = inside / T, r0 = D.r * 1.05, rt = D.r * .82;
  updateTube(D.tube, c2, 0, 1, t => t < tK ? r0 : t < tTip ? r0 + (rt - r0) * ((t - tK) / (tTip - tK)) + Math.sin((t - tK) / (tTip - tK) * Math.PI * 2) * D.r * .03 : rt * Math.sqrt(Math.max(0, 1 - Math.pow((t - tTip) / (1 - tTip), 2))));
}
// curl 0 = flat hand, 1 = fist round a ball
function setGrip(h, curl, spread = .05, ball) {
  h.userData.f.forEach((D, i) => { const k = curl * (1 - i * .03), b = D.bones, m = ball ? [1.1, 1.05, .8] : [1.05, 1.35, .95]; b[0].rotation.x = -k * m[0]; b[1].rotation.x = -k * m[1]; b[2].rotation.x = -k * m[2]; b[0].rotation.z = (i - 1.5) * spread * h.userData.sx; });
  const t = h.userData.t.bones; t[0].rotation.x = -.2 - curl * .5; t[1].rotation.x = -curl * .55; t[2].rotation.x = -curl * .6; t[1].rotation.z = h.userData.sx * curl * .35;
  h.updateMatrixWorld(true);
  h.userData.f.forEach(D => digitTube(h, D, .032)); digitTube(h, h.userData.t, .02);
}
// pose an arm so the palm sits on `gripW` (world). opts.palm: world direction the palm faces; opts.fingers: world direction the fingers point
const DOWN = new THREE.Vector3(0, -1, 0), FWD = new THREE.Vector3(0, 0, -1);
function poseArm(g, side, gripW, opts = {}) {
  g.updateMatrixWorld(true);
  const A = g.userData.arm[side], sx = A.sx, S = new THREE.Vector3(sx * .19, 1.245, -.075), S0 = new THREE.Vector3(sx * .1, 1.275, -.07), Gp = g.worldToLocal(gripW.clone());
  const inv = new THREE.Matrix3().getNormalMatrix(new THREE.Matrix4().copy(g.matrixWorld).invert());
  const palmN = (opts.palm ? opts.palm.clone().applyMatrix3(inv) : S.clone().sub(Gp).multiplyScalar(-1)).normalize(); // direction the palm faces (toward the grip)
  let fy = (opts.fingers ? opts.fingers.clone().applyMatrix3(inv) : new THREE.Vector3(0, 1, 0)); fy.addScaledVector(palmN, -fy.dot(palmN)).normalize();
  const fz = palmN.clone().multiplyScalar(-1), fx = new THREE.Vector3().crossVectors(fy, fz).normalize();
  // palm centre sits just off the grip surface; the wrist is half a palm back from there
  const palmC = Gp.clone().addScaledVector(palmN, -(opts.off ?? .062)).addScaledVector(fy, -(opts.lift ?? 0)), W = palmC.clone().addScaledVector(fy, -.046).addScaledVector(fz, .004);
  const a = .3, b = .265, d = W.clone().sub(S), L = Math.min(d.length(), a + b - .003), dir = d.clone().normalize(), along = (a * a - b * b + L * L) / (2 * L), hh = Math.sqrt(Math.max(0, a * a - along * along));
  const pole = new THREE.Vector3(sx * .9, -.75, .35); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
  const E = S.clone().addScaledVector(dir, along).addScaledVector(pole, hh), Wr = S.clone().addScaledVector(dir, L);
  A.reach = W.distanceTo(S);
  const curve = new THREE.CatmullRomCurve3([S0, S, S.clone().lerp(E, .5), S.clone().lerp(E, .86), E.clone().lerp(Wr, .14), E.clone().lerp(Wr, .5), Wr, Wr.clone().addScaledVector(fy, .03), Wr.clone().addScaledVector(fy, .06), Wr.clone().addScaledVector(fy, .084)], false, 'centripetal'); // rounds the elbow, then carries on through the wrist to form the palm
  const HL = .084, len = [S0.distanceTo(S), a, b], tot = len[0] + len[1] + len[2] + HL, tS = len[0] / tot, tE = (len[0] + len[1]) / tot, tW = (len[0] + len[1] + len[2]) / tot, hk = d => tW + d / tot;
  // round arm → slightly oval wrist → flat, wide palm (centre nudged toward the palm side for the fleshy heel)
  const rad = profile([[0, .056], [tS * .6, .062], [tS + (tE - tS) * .18, .057], [tS + (tE - tS) * .45, .047], [tS + (tE - tS) * .7, .043], [tE - .01, .038], [tE + .02, .039], [tE + (tW - tE) * .25, .04], [tE + (tW - tE) * .7, .031], [hk(-.03), [.029, .026, 0]], [hk(0), [.03, .021, -.001]], [hk(.02), [.036, .021, -.003]], [hk(.045), [.042, .019, -.002]], [hk(.07), [.044, .017, 0]], [1, [.04, .014, 0]]]);
  updateTube(A.skinT, curve, 0, 1, rad, { n: fx, z: fz });
  const tSl = tS + (tE - tS) * .5; updateTube(A.slvT, curve, 0, tSl, t => rad(t) + .009 + Math.pow(t / tSl, 6) * .007);
  const cp = curve.getPointAt(tSl), ct = curve.getTangentAt(tSl), cr = rad(tSl) + .0125; A.cuff.position.copy(cp); A.cuff.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ct); A.cuff.scale.set(cr, cr, cr * .6);
  A.hand.position.copy(Wr); A.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(fx, fy, fz));
  setGrip(A.hand, opts.curl ?? 1, opts.spread ?? .05, opts.grip);
}
function buildSlot() {
  SLOT.built = true;
  const sc = SLOT.scene = new THREE.Scene(); sc.background = new THREE.Color(0x14061e); sc.fog = new THREE.Fog(0x14061e, 3.2, 9.5);
  SLOT.cam = new THREE.PerspectiveCamera(38, 1, .05, 40);
  sc.add(new THREE.HemisphereLight(0xffe2c8, 0x2a1030, .75));
  const key = new THREE.SpotLight(0xfff0d8, 1.6, 9, .55, .6); key.position.set(.5, 3.2, 1.9); key.target.position.set(0, 1.2, 0); sc.add(key, key.target);
  const p1 = new THREE.PointLight(0xff3df0, .9, 6); p1.position.set(-2.4, 2.5, 1); const p2 = new THREE.PointLight(0x3dd8ff, .8, 6); p2.position.set(2.6, 2.5, 1); sc.add(p1, p2);
  SLOT.G = { box: new THREE.BoxGeometry(1, 1, 1), reel: (() => { const g = new THREE.CylinderGeometry(.16, .16, .14, 56, 1, true); g.rotateZ(Math.PI / 2); return g; })(), disc: new THREE.CylinderGeometry(.163, .163, .006, 48), win: new THREE.PlaneGeometry(.52, .25), bulb: new THREE.SphereGeometry(.014, 10, 8) };
  // reel strip (sharp and motion-blurred), window shading and pay table textures
  const strip = tex(256 * SLOT.N, 256, (c) => { SLOT.sym.forEach((k, i) => { const g = c.createLinearGradient(i * 256, 0, i * 256 + 256, 0); g.addColorStop(0, '#e9e2cc'); g.addColorStop(.5, '#fffdf6'); g.addColorStop(1, '#e9e2cc'); c.fillStyle = g; c.fillRect(i * 256, 0, 256, 256); c.save(); c.translate(i * 256 + 128, 128); c.rotate(SLOT.symRot); c.scale(.92, .92); drawSym(c, k); c.restore(); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(i * 256, 0, 2, 256); }); });
  const blur = tex(256 * SLOT.N, 256, (c, w, h) => { c.fillStyle = '#f4efe0'; c.fillRect(0, 0, w, h); c.globalAlpha = 1 / 9; for (let k = -4; k <= 4; k++) { c.drawImage(strip.image, k * 22, 0); c.drawImage(strip.image, k * 22 + w * (k < 0 ? 1 : -1), 0); } });
  const shadeT = tex(8, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(0,0,0,.92)'); g.addColorStop(.3, 'rgba(0,0,0,.05)'); g.addColorStop(.7, 'rgba(0,0,0,.05)'); g.addColorStop(1, 'rgba(0,0,0,.92)'); c.fillStyle = g; c.fillRect(0, 0, 8, 128); });
  const glassT = tex(256, 128, (c) => { c.clearRect(0, 0, 256, 128); const g = c.createLinearGradient(0, 0, 256, 128); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); g.addColorStop(.42, 'rgba(255,255,255,.22)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(.58, 'rgba(255,255,255,.1)'); g.addColorStop(.62, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 128); });
  SLOT.payTex = tex(600, 200, (c) => {
    c.fillStyle = '#120318'; c.fillRect(0, 0, 600, 200); c.strokeStyle = '#d4a63a'; c.lineWidth = 4; c.strokeRect(4, 4, 592, 192);
    c.textBaseline = 'middle'; c.font = '700 22px Arial';
    SLOT.sym.forEach((k, i) => { const x = 14 + (i % 4) * 146, y = 36 + Math.floor(i / 4) * 66; for (let q = 0; q < 3; q++) { c.save(); c.translate(x + 16 + q * 28, y); c.scale(.13, .13); drawSym(c, k); c.restore(); } c.fillStyle = k === 'FLAG' ? '#ffd34d' : '#ffe9a8'; c.fillText('×' + SLOT.pay3[k], x + 100, y); });
    c.fillStyle = '#bff6ff'; c.font = '700 20px Arial'; c.fillText('ANY PAIR ×' + SLOT.pay2, 452, 102); c.fillStyle = '#ff9a9a'; c.textAlign = 'center'; c.font = '900 22px Georgia'; c.fillText('★ 3 ENGLAND FLAGS PAYS THE JACKPOT ★', 300, 172);
  });
  SLOT.K = {
    chrome: new THREE.MeshStandardMaterial({ color: 0xe8ecf0, metalness: 1, roughness: .14 }), gold: new THREE.MeshStandardMaterial({ color: 0xd4a63a, metalness: 1, roughness: .22 }),
    base: new THREE.MeshStandardMaterial({ color: 0x15121a, roughness: .5, metalness: .3 }), dark: new THREE.MeshStandardMaterial({ color: 0x1c1024, roughness: .4, metalness: .4 }), deck: new THREE.MeshStandardMaterial({ color: 0x101014, roughness: .35, metalness: .4 }),
    strip: new THREE.MeshStandardMaterial({ map: strip, roughness: .45 }), stripMain: new THREE.MeshStandardMaterial({ map: strip, roughness: .45 }), sharp: strip, blur,
    shade: new THREE.MeshBasicMaterial({ map: shadeT, transparent: true, depthWrite: false }), glass: new THREE.MeshBasicMaterial({ map: glassT, transparent: true, depthWrite: false, opacity: .9 }),
    payline: new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: .75 }), knob: new THREE.MeshPhysicalMaterial({ color: 0xd0101e, roughness: .12, clearcoat: 1, clearcoatRoughness: .05 }),
    seat: new THREE.MeshStandardMaterial({ color: 0x8e1420, roughness: .45 }), bulbOn: new THREE.MeshBasicMaterial({ color: 0xfff1b0 }), bulbOff: new THREE.MeshBasicMaterial({ color: 0x5a4a20 })
  };
  // the room: patterned carpet, damask wall, neon strip, ceiling lights
  const carpet = tex(256, 256, (c) => { c.fillStyle = '#5a0c1c'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#d4a63a'; c.lineWidth = 3; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256], [128, 128]]) { c.beginPath(); c.arc(x, y, 60, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, y, 34, 0, TAU); c.stroke(); }
    c.fillStyle = '#1f6a6a'; for (const [x, y] of [[128, 0], [0, 128], [256, 128], [128, 256]]) { c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x + 26, y); c.lineTo(x, y + 26); c.lineTo(x - 26, y); c.fill(); }
    c.fillStyle = '#ffcf5a'; for (const [x, y] of [[64, 64], [192, 64], [64, 192], [192, 192]]) { c.beginPath(); c.arc(x, y, 7, 0, TAU); c.fill(); } }, 14, 8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 16), new THREE.MeshStandardMaterial({ map: carpet, roughness: .95 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 4; sc.add(floor);
  const wallT = tex(256, 256, (c) => { c.fillStyle = '#3a0a1a'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(212,166,58,.22)'; for (const [x, y] of [[64, 64], [192, 192], [64, 192 + 64 - 64], [192, 64]]) { c.save(); c.translate(x, y); c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(30, -30, 30, 30, 0, 46); c.bezierCurveTo(-30, 30, -30, -30, 0, -46); c.fill(); c.restore(); } c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(0, 0, 3, 256); }, 30, 4);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(28, 3.6), new THREE.MeshStandardMaterial({ map: wallT, roughness: .8 })); wall.position.set(0, 1.8, -.36); sc.add(wall);
  mesh(G.box, SLOT.K.gold, 0, 3.4, -.33, 28, .08, .06, 0, 0, 0, sc);
  mesh(G.box, new THREE.MeshBasicMaterial({ color: 0xff4ad8 }), 0, 2.45, -.32, 28, .025, .025, 0, 0, 0, sc); mesh(G.box, new THREE.MeshBasicMaterial({ color: 0x3ae0ff }), 0, 2.38, -.32, 28, .015, .015, 0, 0, 0, sc);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(28, 16), new THREE.MeshStandardMaterial({ color: 0x1a0c20, roughness: .9 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.6, 4); sc.add(ceil);
  for (let x = -12; x <= 12; x += 1.6) for (const z of [.6, 2.6, 4.6]) mesh(G.cyl, new THREE.MeshBasicMaterial({ color: 0xfff0c8 }), x, 3.59, z, .22, .02, .22, 0, 0, 0, sc);
  // the row of machines; yours is in the middle
  const designs = [['FRUIT FRENZY', 'CHERRY', 0x1c4fa0, '#7ad0ff', '#0a1a50'], ['LUCKY LEMONS', 'LEMON', 0xb07a10, '#fff3a0', '#5a3a00'], ['MELON MANIA', 'MELON', 0x1f7a3a, '#a8ffb8', '#063010'], ['GRAPE ESCAPE', 'GRAPES', 0x5a1f8e, '#e0b0ff', '#240640'],
    ['ENGLAND JACKPOT', 'FLAG', 0x8e1420, '#ffef9a', '#7a0010'], ['ORANGE RUSH', 'ORANGE', 0xc0500a, '#ffd08a', '#5a1a00'], ['PLUM CRAZY', 'PLUM', 0x4a1460, '#f0b8ff', '#200030'], ['CHERRY BOMB', 'CHERRY', 0x9a1030, '#ffb0c0', '#400010'], ['FRUIT FRENZY', 'GRAPES', 0x1c4fa0, '#7ad0ff', '#0a1a50']];
  SLOT.gap = .98; // room between cabinets for the side-mounted levers and a hand round the knob
  SLOT.row = designs.map((d, i) => { const k = i - 4, m = makeSlotMachine({ title: d[0], icon: d[1], col: d[2], glow: d[3], dark: d[4], main: k === 0, stoolX: k === 0 ? .08 : 0 }); m.position.x = k * SLOT.gap; sc.add(m); drawLED(m.userData, k === 0 ? '' : 'INSERT COIN', k === 0 ? '' : ''); return m; });
  SLOT.m = SLOT.row[4]; const U = SLOT.U = SLOT.m.userData; SLOT.reels = U.reels; SLOT.lever = U.lever; SLOT.leverHit = U.leverHit; SLOT.bulbs = U.bulbs; SLOT.payline = U.payline;
  // you, on the stool at the middle machine, one hand on the lever
  SLOT.you = makeGambler({ shirtCol: '#f6f6f4', trim: '#c8102e', panel: '#e9e9ee', name: 'REFORT', num: '1', hair: '#4a3020' }); SLOT.you.position.set(.08, 0, .52); sc.add(SLOT.you);
  // another punter two machines along
  SLOT.them = makeGambler({ shirtCol: '#1e3a6a', trim: '#0a1a3a', hair: '#cfa860', legs: '#3a3a3a', skin: 0xd8a080 }); SLOT.them.position.set(2 * SLOT.gap, 0, .52); SLOT.them.rotation.y = .1; sc.add(SLOT.them);
  SLOT.coins = new THREE.Group(); sc.add(SLOT.coins);
  SLOT.coinGeo = new THREE.CylinderGeometry(.018, .018, .004, 16); SLOT.coinMat = new THREE.MeshStandardMaterial({ color: 0xffd34d, metalness: 1, roughness: .2 });
}
function spinTo(r, idx, i) { const base = SLOT.off + idx * SLOT.step * SLOT.dir; let tg = base; while (tg > r.a - TAU * (3 + i)) tg -= TAU; r.target = tg; }
function slotOutcome() {
  const N = SLOT.N; if (SLOT.force) { const f = SLOT.force; SLOT.force = null; return f; }
  const x = R(), pickW = () => { let q = R(), i = 0; for (; i < N - 1; i++) { if ((q -= SLOT.w3[i]) <= 0) break; } return i; };
  if (x < .15) { const i = pickW(); return [i, i, i]; }
  if (x < .55) { const i = Math.floor(R() * N); let j; do j = Math.floor(R() * N); while (j === i); const pos = Math.floor(R() * 3), a = [i, i, i]; a[pos] = j; return a; }
  let a; do a = [0, 0, 0].map(() => Math.floor(R() * N)); while (a[0] === a[1] || a[1] === a[2] || a[0] === a[2]); return a;
}
function openCasino() {
  if (GAME.state !== 'wave') return;
  GAME.state = 'paused'; GAME.casino = true; GAME.firing = false; AU.ui();
  if (!SLOT.built) buildSlot();
  $('#casino').classList.remove('hide'); $('#casino').classList.remove('in'); void $('#casino').offsetWidth; $('#casino').classList.add('in');
  $('#slPays').classList.add('hide'); $('#slSplash').classList.add('hide'); $('#slView').classList.add('hide'); SLOT.splash = false; SLOT.visit0 = RUN.coins; renderBets(); $('#slMsg').innerHTML = 'Pick your stake, then pull the handle.';
  SLOT.last = 0; slotLoop();
}
function closeCasino() { if (SLOT.busy) return; hideSplash(); $('#casino').classList.add('hide'); GAME.casino = false; if (GAME.state === 'paused') GAME.state = 'wave'; AU.ui(); }
function stake() { return Math.max(1, Math.floor(RUN.coins * SLOT.pct)); }
function renderBets() {
  $('#slBets').innerHTML = [.1, .25, .5, .75, 1].map(p => `<button class="bet${SLOT.pct === p ? ' on' : ''}" data-p="${p}">${Math.round(p * 100)}%<small>${Math.max(1, Math.floor(RUN.coins * p))}</small></button>`).join('');
  $('#slCoins').textContent = RUN.coins; $('#slSpin').disabled = SLOT.busy;
  if (SLOT.U) drawLED(SLOT.U, 'CREDIT ' + RUN.coins, 'BET ' + stake());
}
function pullHandle() {
  if (SLOT.busy || SLOT.splash) return; const bet = stake();
  if (RUN.coins < 1) { $('#slMsg').textContent = 'You are skint. Come back with coins.'; return; }
  SLOT.busy = true; RUN.coins -= bet; renderBets(); SLOT.bet = bet; SLOT.pull = 0.0001; SLOT.win = 0;
  SLOT.res = slotOutcome(); $('#slMsg').innerHTML = `Staked <b>${bet}</b> coins. Spinning...`;
  try { AU.tone(180, 90, .25, .12, 'sawtooth'); } catch (_) {}
  SLOT.reels.forEach((r, i) => { r.spinning = true; r.stopAt = 1.0 + i * .6; spinTo(r, SLOT.res[i], i); r.from = r.a; r.t = 0; });
  showView();
}
function settleSlot() {
  const a = SLOT.res, names = a.map(i => SLOT.sym[i]); let mult = 0, msg;
  if (a[0] === a[1] && a[1] === a[2]) { mult = SLOT.pay3[names[0]]; msg = names[0] === 'FLAG' ? `JACKPOT! Three England flags! ×${mult}` : `Three ${SLOT.name[names[0]]}s! ×${mult}`; }
  else if (a[0] === a[1] || a[1] === a[2] || a[0] === a[2]) { mult = SLOT.pay2; msg = `A pair. ×${mult}`; }
  const win = Math.round(SLOT.bet * mult); RUN.coins += win; SLOT.win = win; SLOT.flash = mult >= 2 ? 2.5 : 0;
  if (win > 0) { $('#slMsg').innerHTML = `${msg} You win <b>${win}</b> coins!`; const n = mult >= 8 ? 60 : mult >= 2 ? 30 : 10; for (let k = 0; k < n; k++) setTimeout(() => { try { AU.tone(900 + R() * 600, 1400, .06, .06, 'triangle'); } catch (_) {} dropCoin(); }, k * 50); }
  else { $('#slMsg').innerHTML = `No luck. The house thanks you for your <b>${SLOT.bet}</b> coins.`; try { AU.tone(200, 100, .4, .12, 'sawtooth'); } catch (_) {} }
  SLOT.busy = false; renderBets(); if (win > 0) drawLED(SLOT.U, 'CREDIT ' + RUN.coins, 'WIN ' + win);
  $('#svTxt').textContent = win > 0 ? 'WIN' : 'NO WIN'; SLOT.splash = true; $('#slSpin').disabled = true;
  setTimeout(() => showSplash(win, mult, names), 650);
}
function dropCoin() { if (!SLOT.coins) return; const c = new THREE.Mesh(SLOT.coinGeo, SLOT.coinMat); c.position.set(rr(-.12, .12), .86, .3); c.rotation.set(rr(-1, 1), 0, rr(-1, 1)); c.userData.v = new THREE.Vector3(rr(-.2, .2), rr(.3, .8), rr(.05, .3)); c.userData.t = 0; SLOT.coins.add(c); }
// frame the machine in the space left between the top bar and the stake panel, for any screen shape
function fitSlotCam(W, H) {
  if (SLOT.camHold) { SLOT.cam.aspect = W / H; SLOT.cam.clearViewOffset(); SLOT.cam.updateProjectionMatrix(); return; }
  const cam = SLOT.cam, top = $('#casino .castop').offsetHeight, bot = $('#casino .casbot').offsetHeight, Hf = Math.max(80, H - top - bot), t = Math.tan(cam.fov * D2R / 2);
  const needH = H < 500 ? 1.15 : 1.5, needW = 1.25, dist = Math.max(needH * H / Hf / (2 * t), needW * H / (W * 2 * t));
  const tgt = new THREE.Vector3(.06, 1.42, 0), dir = new THREE.Vector3(-.08, .82, 1).normalize();
  cam.aspect = W / H; cam.position.copy(tgt).addScaledVector(dir, dist); cam.lookAt(tgt);
  cam.setViewOffset(W, H, 0, H / 2 - (top + Hf / 2), W, H); cam.updateProjectionMatrix();
}
function slotLoop() {
  if ($('#casino').classList.contains('hide')) return;
  requestAnimationFrame(slotLoop);
  const cv = $('#slCv'), w = cv.clientWidth, h = cv.clientHeight; const r = miniRenderer(cv);
  if (r.domElement !== cv) return;
  r.setSize(w, h, false); fitSlotCam(w, h);
  const now = performance.now() / 1000, dt = Math.min(.05, now - (SLOT.last || now)); SLOT.last = now; SLOT.t = (SLOT.t || 0) + dt;
  // handle: pull down then spring back
  if (SLOT.pull > 0) { SLOT.pull += dt; const k = SLOT.pull < .28 ? SLOT.pull / .28 : Math.max(0, 1 - (SLOT.pull - .28) / .5); SLOT.lever.rotation.x = k * 1.2; if (SLOT.pull > .8) { SLOT.pull = 0; SLOT.lever.rotation.x = 0; } }
  let allStopped = SLOT.busy, fast = false;
  for (const rl of SLOT.reels) {
    if (rl.spinning) { rl.t += dt; const T = rl.stopAt + .6; const k = Math.min(1, rl.t / T), e = 1 - Math.pow(1 - k, 3); rl.a = rl.from + (rl.target - rl.from) * e; if (k < .72) fast = true;
      if (k >= 1) { rl.spinning = false; rl.a = rl.target; try { AU.tone(420, 300, .08, .1, 'square'); } catch (_) {} } else allStopped = false; }
    rl.m.rotation.x = rl.a;
  }
  // blurred strip only while the reels are a blur
  const map = fast ? SLOT.K.blur : SLOT.K.sharp; if (SLOT.K.stripMain.map !== map) { SLOT.K.stripMain.map = map; SLOT.K.stripMain.needsUpdate = true; }
  // neighbours keep the same strip, so park their reels on symbols
  updateView();
  if (SLOT.busy && allStopped && SLOT.reels.every(q => !q.spinning)) settleSlot();
  if (SLOT.flash > 0) SLOT.flash -= dt;
  SLOT.row.forEach((m, j) => { const B = m.userData.bulbs, sp = m === SLOT.m ? (SLOT.busy ? 16 : SLOT.flash > 0 ? 0 : 5) : 3 + j % 3;
    B.forEach((b, i) => { b.material = (sp === 0 ? Math.floor(now * 8) % 2 : ((i + Math.floor(now * sp + j)) % 3)) ? SLOT.K.bulbOn : SLOT.K.bulbOff; }); });
  SLOT.payline.material.opacity = SLOT.flash > 0 ? (Math.floor(now * 10) % 2 ? 1 : .2) : .75;
  SLOT.U.spin.material.emissiveIntensity = SLOT.busy ? .2 : .5 + Math.sin(now * 5) * .35;
  // your hands: right on the lever knob, left resting on the deck; a little head bob
  SLOT.m.updateMatrixWorld(true); SLOT.knobW = SLOT.knobW || new THREE.Vector3(); SLOT.U.knob.getWorldPosition(SLOT.knobW);
  { // right hand wrapped over the top of the knob the whole time: palm down-and-forward onto the ball, fingers curling over its front
    const sh = SLOT.you.localToWorld(new THREE.Vector3(.19, 1.245, -.075)), toK = SLOT.knobW.clone().sub(sh).normalize();
    const G = SLOT.grip || (SLOT.grip = { pk: .4, pd: .9, off: .054, lift: .03, curl: .88 });
    const palm = toK.clone().multiplyScalar(G.pk).add(new THREE.Vector3(0, -G.pd, 0)).normalize(), fw = new THREE.Vector3(toK.x, 0, toK.z).normalize();
    poseArm(SLOT.you, 1, SLOT.knobW, { palm, fingers: fw, off: G.off, lift: G.lift, curl: G.curl, spread: .02, grip: true }); }
  poseArm(SLOT.you, 0, new THREE.Vector3(-.23, .835, .3), { palm: DOWN, fingers: FWD, off: .024, curl: .32, spread: .09 }); // left hand resting on the thigh
  SLOT.you.userData.head.rotation.set(-.08 + (SLOT.busy ? .05 : 0), Math.sin(now * .7) * .06, 0);
  const tk = SLOT.them.userData, tb = (Math.sin(now * 1.3) + 1) / 2; SLOT.row[6].userData.lever.rotation.x = 0;
  poseArm(SLOT.them, 1, new THREE.Vector3(2 * SLOT.gap + .17, 1.115, .36), { palm: DOWN, fingers: FWD, off: .024, curl: .35 + tb * .15 }); poseArm(SLOT.them, 0, new THREE.Vector3(2 * SLOT.gap - .13, .835, .3), { palm: DOWN, fingers: FWD, off: .024, curl: .3 }); tk.head.rotation.y = Math.sin(now * .5) * .15;
  if ((SLOT.tn = (SLOT.tn || 0) + dt) > 2.4) { SLOT.tn = 0; const m = SLOT.row[6].userData; m.reels.forEach(q => { q.a = Math.floor(R() * SLOT.N) * SLOT.step + SLOT.off; q.m.rotation.x = q.a; }); }
  for (const c of [...SLOT.coins.children]) { const u = c.userData; u.t += dt; u.v.y -= 4 * dt; c.position.addScaledVector(u.v, dt); c.rotation.x += dt * 9; if (c.position.y < .79) { c.position.y = .79; u.v.set(0, 0, 0); } if (c.position.z > .37) c.position.z = .37; if (u.t > 3) SLOT.coins.remove(c); }
  r.render(SLOT.scene, SLOT.cam);
}

// ---------- live reel readout above the machine ----------
let STRIP_URL = null;
function stripURL() { if (STRIP_URL) return STRIP_URL; const cv = document.createElement('canvas'), S = 96; cv.width = S; cv.height = S * SLOT.N; const c = cv.getContext('2d');
  SLOT.sym.forEach((k, i) => { c.fillStyle = i % 2 ? '#f4eedc' : '#fbf7ec'; c.fillRect(0, i * S, S, S); c.save(); c.translate(S / 2, i * S + S / 2); c.scale(.4, .4); drawSym(c, k); c.restore(); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, i * S, S, 1); });
  return STRIP_URL = cv.toDataURL(); }
function showView() { const v = $('#slView'); v.classList.remove('hide'); $('#svTxt').textContent = 'SPINNING'; v.querySelectorAll('.svR').forEach(e => { e.style.backgroundImage = `url(${stripURL()})`; }); updateView(); }
function updateView() {
  const v = $('#slView'); if (v.classList.contains('hide')) return;
  const els = v.querySelectorAll('.svR'), sz = els[0].clientWidth, N = SLOT.N;
  SLOT.reels.forEach((r, i) => { const f = (((r.a - SLOT.off) / SLOT.step) % N + N) % N, e = els[i];
    e.style.backgroundSize = `${sz}px ${sz * N}px`; e.style.backgroundPosition = `0 ${(-f * sz + sz * .25).toFixed(1)}px`; e.classList.toggle('fast', !!r.spinning && r.t / (r.stopAt + .6) < .7); });
}
// ---------- win / loss splash ----------
function showSplash(win, mult, names) {
  const sp = $('#slSplash'), loss = win <= 0, bet = SLOT.bet, profit = win - bet, visit = RUN.coins - (SLOT.visit0 ?? RUN.coins), jack = names.every(n => n === 'FLAG') && names.length === 3 && mult > 0;
  clearConf(); sp.classList.remove('hide'); sp.classList.toggle('loss', loss);
  $('#spSyms').innerHTML = names.map(k => `<img src="${symIcon(k)}" alt="${SLOT.name[k]}">`).join('');
  const fmt = n => Math.abs(n).toLocaleString('en-GB'), vis = `This visit: <b>${visit >= 0 ? '+' : '−'}${fmt(visit)}</b>`;
  if (loss) {
    $('#spKick').textContent = 'Royal Flush Casino'; $('#spTitle').textContent = 'NO WIN';
    $('#spAmt').innerHTML = `−${fmt(bet)} <span class="coin"></span>`;
    $('#spSub').innerHTML = `You lost <b>${fmt(bet)}</b> coins on that spin.<br>${vis} · Coins left: <b>${fmt(RUN.coins)}</b>`;
    try { [392, 370, 349, 330].forEach((f, i) => setTimeout(() => AU.tone(f, f * .97, .28, .1, 'triangle'), i * 260)); } catch (_) {}
  } else {
    $('#spKick').textContent = jack ? '★ England Jackpot ★' : mult >= 2 ? `Three ${SLOT.name[names[0]]}s · ×${mult}` : `A pair · ×${mult}`;
    $('#spTitle').textContent = jack ? 'JACKPOT!' : mult >= 5 ? 'BIG WIN!' : 'WINNER!';
    $('#spAmt').innerHTML = `+${fmt(win)} <span class="coin"></span>`;
    $('#spSub').innerHTML = `Stake <b>${fmt(bet)}</b> × ${mult} · Profit <b>${profit >= 0 ? '+' : '−'}${fmt(profit)}</b><br>${vis} · Coins now: <b>${fmt(RUN.coins)}</b>`;
    try { (jack ? [523, 659, 784, 1047, 784, 1047, 1319] : [523, 659, 784, 1047]).forEach((f, i) => setTimeout(() => AU.tone(f, f, .16, .1, 'square'), i * 110)); } catch (_) {}
    confetti(jack ? 260 : mult >= 2 ? 170 : 90, jack);
  }
}
function clearConf() { CONF.on = false; CONF.p = []; const cv = $('#slConf'); cv.getContext('2d').clearRect(0, 0, cv.width, cv.height); }
function hideSplash() { $('#slSplash').classList.add('hide'); $('#slView').classList.add('hide'); SLOT.splash = false; clearConf(); renderBets(); }
$('#spOk').onclick = () => { AU.ui(); hideSplash(); };
$('#spAgain').onclick = () => { AU.ui(); hideSplash(); pullHandle(); };
const CONF = { p: [], on: false };
function confetti(n, flags) {
  const cv = $('#slConf'), W = cv.clientWidth, H = cv.clientHeight, cols = ['#ffd34d', '#c8102e', '#ffffff', '#b36bff', '#3ad0ff', '#ff9a3a'];
  cv.width = W * Math.min(2, devicePixelRatio || 1); cv.height = H * Math.min(2, devicePixelRatio || 1);
  CONF.p = []; for (let i = 0; i < n; i++) CONF.p.push({ x: W / 2 + rr(-40, 40), y: H * .42, vx: rr(-1, 1) * rr(120, 420), vy: rr(-620, -220), r: rr(0, TAU), vr: rr(-9, 9), w: rr(6, 11), h: rr(9, 16), c: cols[i % cols.length], flag: flags && i % 5 === 0, sw: rr(0, TAU) });
  if (!CONF.on) { CONF.on = true; CONF.last = 0; requestAnimationFrame(confLoop); }
}
function confLoop(ts) {
  if (!CONF.on || $('#slSplash').classList.contains('hide')) { CONF.on = false; return; }
  requestAnimationFrame(confLoop); const dt = Math.min(.05, CONF.last ? (ts - CONF.last) / 1000 : .016); CONF.last = ts;
  const cv = $('#slConf'), c = cv.getContext('2d'), k = cv.width / cv.clientWidth; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, cv.clientWidth, cv.clientHeight);
  for (const q of CONF.p) { q.vy += 520 * dt; q.vx *= .99; q.sw += dt * 5; q.x += (q.vx + Math.sin(q.sw) * 40) * dt; q.y += q.vy * dt; q.r += q.vr * dt;
    c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(1, Math.cos(q.sw * 1.3));
    if (q.flag) { c.fillStyle = '#fff'; c.fillRect(-10, -7, 20, 14); c.fillStyle = '#c8102e'; c.fillRect(-10, -1.6, 20, 3.2); c.fillRect(-1.6, -7, 3.2, 14); }
    else { c.fillStyle = q.c; c.fillRect(-q.w / 2, -q.h / 2, q.w, q.h); }
    c.restore(); }
  CONF.p = CONF.p.filter(q => q.y < cv.clientHeight + 40);
}
$('#slBets').addEventListener('click', e => { const b = e.target.closest('.bet'); if (!b || SLOT.busy) return; SLOT.pct = +b.dataset.p; AU.ui(); renderBets(); });
$('#slClose').onclick = closeCasino;
$('#slSpin').onclick = () => { AU.init(); pullHandle(); };
$('#slPay').onclick = () => { const p = $('#slPays'); if (p.classList.contains('hide')) { p.innerHTML = '<h3>Pays</h3>' + SLOT.sym.map(k => `<div class="pr${k === 'FLAG' ? ' jp' : ''}"><span>${[0, 1, 2].map(() => `<img src="${symIcon(k)}" alt="">`).join('')}</span><b>×${SLOT.pay3[k]}</b></div>`).join('') + `<div class="pr"><span>Any pair</span><b>×${SLOT.pay2}</b></div>`; p.classList.remove('hide'); } else p.classList.add('hide'); AU.ui(); };
function slotRay(e) { const cv = $('#slCv'), r = cv.getBoundingClientRect(); const v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); const rc = new THREE.Raycaster(); rc.setFromCamera(v, SLOT.cam); return rc.intersectObjects([SLOT.leverHit, SLOT.U.spin], false).length > 0; }
$('#slCv').addEventListener('pointerdown', e => { if (SLOT.built && slotRay(e)) pullHandle(); });
$('#slCv').addEventListener('pointermove', e => { if (SLOT.built) $('#slCv').style.cursor = slotRay(e) ? 'grab' : 'default'; });
addEventListener('keydown', e => { if (!GAME.casino) return; if (e.code === 'Escape') { if (SLOT.splash && !SLOT.busy) { hideSplash(); return; } closeCasino(); } if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); pullHandle(); } });
// ---------- 3D d20 for the Rich Melon Man persuasion check ----------
const DIE = { built: false, st: 'idle' };
function buildDie() {
  DIE.built = true;
  const sc = DIE.scene = new THREE.Scene(); DIE.cam = new THREE.OrthographicCamera(-10, 10, 6, -6, .1, 100); DIE.cam.position.set(0, 0, 30);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x402060, 1)); const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(-4, 8, 10); sc.add(dl);
  const geo = new THREE.IcosahedronGeometry(1.5, 0), pos = geo.attributes.position;
  const m = DIE.m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x7a2bd1, roughness: .25, metalness: .2, flatShading: true }));
  sc.add(m); DIE.normals = [];
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xe8d4ff })); m.add(edges);
  for (let f = 0; f < 20; f++) {
    const a = new THREE.Vector3().fromBufferAttribute(pos, f * 3), b = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 1), c = new THREE.Vector3().fromBufferAttribute(pos, f * 3 + 2);
    const cen = a.clone().add(b).add(c).multiplyScalar(1 / 3), n = cen.clone().normalize(); DIE.normals.push(n);
    const t = tex(64, 64, (g) => { g.font = '900 34px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe58a'; g.fillText(String(f + 1), 32, 34); if (f === 5 || f === 8) g.fillRect(20, 52, 24, 3); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
    p.position.copy(cen.clone().multiplyScalar(1.02)); p.lookAt(cen.clone().multiplyScalar(3)); m.add(p);
  }
  DIE.glow = new THREE.Mesh(new THREE.RingGeometry(1.9, 2.3, 40), new THREE.MeshBasicMaterial({ color: 0xffd34d, transparent: true, opacity: .6 })); sc.add(DIE.glow);
}
function dieLoop() {
  if ($(DIE.host || '#melon').classList.contains('hide')) { DIE.run = false; return; }
  requestAnimationFrame(dieLoop);
  const cv = DIE.cv || $('#dieCv'), W = cv.clientWidth, H = cv.clientHeight, r = miniRenderer(cv); if (r.domElement !== cv) return;
  r.setSize(W, H, false); const hw = W / 70, hh = H / 70; Object.assign(DIE.cam, { left: -hw, right: hw, top: hh, bottom: -hh }); DIE.cam.updateProjectionMatrix();
  const now = performance.now() / 1000, dt = Math.min(.04, now - (DIE.last || now)); DIE.last = now; const m = DIE.m, floor = -hh + 1.8;
  if (DIE.st === 'idle') { m.position.set((DIE.ix ? DIE.ix() : 0) * hw, floor + .2 + Math.sin(now * 3) * .15, 0); m.rotation.x += dt * .6; m.rotation.y += dt * .9; DIE.glow.visible = true; DIE.glow.position.copy(m.position); DIE.glow.scale.setScalar(1 + Math.sin(now * 5) * .08); }
  else if (DIE.st === 'fly') {
    DIE.glow.visible = false; DIE.t += dt; DIE.v.y -= 38 * dt; m.position.addScaledVector(DIE.v, dt);
    m.rotateOnWorldAxis(DIE.w.clone().normalize(), DIE.w.length() * dt);
    if (m.position.y < floor) { m.position.y = floor; DIE.v.y = Math.abs(DIE.v.y) * .55; DIE.v.x *= .78; DIE.w.multiplyScalar(.7); if (DIE.v.y > 2) { try { AU.tone(140, 90, .05, .12, 'square'); } catch (_) {} } }
    if (m.position.x > hw - 1.8) { m.position.x = hw - 1.8; DIE.v.x = -Math.abs(DIE.v.x) * .6; }
    if (m.position.x < -hw + 1.8) { m.position.x = -hw + 1.8; DIE.v.x = Math.abs(DIE.v.x) * .6; }
    if (DIE.t > 1.9 && Math.abs(DIE.v.y) < 3) { DIE.st = 'settle'; DIE.t = 0; DIE.q0 = m.quaternion.clone();
      DIE.q1 = new THREE.Quaternion().setFromUnitVectors(DIE.normals[DIE.roll - 1], new THREE.Vector3(0, 0, 1)); DIE.p0 = m.position.clone(); }
  } else if (DIE.st === 'settle') {
    DIE.t += dt; const k = Math.min(1, DIE.t / .45), e = 1 - Math.pow(1 - k, 3);
    m.quaternion.slerpQuaternions(DIE.q0, DIE.q1, e); m.position.y = DIE.p0.y + Math.sin(k * Math.PI) * .6; m.position.x = DIE.p0.x * (1 - e * .3);
    if (k >= 1) { DIE.st = 'done'; DIE.cb && DIE.cb(); }
  } else if (DIE.st === 'done') { m.scale.setScalar(1 + Math.max(0, .3 - (DIE.t += dt) * .6)); }
  r.render(DIE.scene, DIE.cam);
}
function startDie(roll, cb, o = {}) {
  if (!DIE.built) buildDie(); DIE.host = o.host || '#melon'; DIE.cv = o.cv || $('#dieCv'); DIE.ix = o.ix || null; DIE.roll = roll; DIE.cb = cb; DIE.st = 'idle'; DIE.m.scale.setScalar(1); DIE.m.quaternion.identity();
  if (!DIE.run) { DIE.run = true; DIE.last = 0; dieLoop(); }
}
function throwDie() {
  const cv = DIE.cv || $('#dieCv'), hw = cv.clientWidth / 70; DIE.st = 'fly'; DIE.t = 0;
  DIE.m.position.set(Math.min(DIE.m.position.x, -hw + 2), DIE.m.position.y, 0); DIE.v = new THREE.Vector3(hw * 1.5 + rr(0, 3), rr(16, 20), 0); DIE.w = new THREE.Vector3(rr(-14, 14), rr(-14, 14), rr(-10, 10));
  try { AU.tone(300, 600, .15, .08, 'triangle'); } catch (_) {}
}
function dieHit(cx, cy) {
  if (!DIE.built || DIE.st !== 'idle') return false;
  const cv = DIE.cv || $('#dieCv'), r = cv.getBoundingClientRect(); const v = new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  const rc = new THREE.Raycaster(); rc.setFromCamera(v, DIE.cam); return rc.intersectObject(DIE.m, false).length > 0;
}
Object.assign(window.REFORT, { CASINO, SLOT, openCasino, closeCasino, pullHandle, DIE, startDie, throwDie, updateCasino });
