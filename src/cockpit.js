// ================= cockpits and first-person view (dev mode, held for 2.0) =================
// Press C (controller: View/Share, touch: the Cockpit button) while flying to sit in the seat.
// Jet: a single-seat fighter office. A tilted main panel carries two live multifunction displays (a radar map with
// every boat as a contact, and a stores and engine page), an attitude ball, a turning compass card, airspeed,
// altimeter, climb, G, engine and fuel gauges with moving needles, and caution lamps that light for real conditions.
// A glareshield, a head-up display that draws a live pitch ladder, heading tape, speed and height, side consoles with
// switch rows, a centre stick that moves with your pitch and roll, a throttle that follows the power and rudder pedals.
// Helicopter: the front gunner's seat of the gunship, with its own panel (map and rotor/engine displays, attitude,
// compass, airspeed, altimeter, climb, rotor RPM and torque), a cyclic between the knees, a collective lever, pedals.
// Every surface uses high-resolution canvas textures: worn anti-glare paint, engraved labels, screws and switch guards.
const CK = { kit: null, near0: .5, t: 0, mfdT: 0 };
const ckHi = () => (typeof MOBILE !== 'undefined' && MOBILE) ? 1 : 2; // texture scale: double resolution on desktop
function ckCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ckTexOf(c, srgb = true) { const t = new THREE.CanvasTexture(c); t.anisotropy = renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4; if (srgb) t.encoding = THREE.sRGBEncoding; return t; }
/* ---------- textures ---------- */
/* worn anti-glare paint: dark grey with fine speckle, rub marks and edge wear */
function ckPaint(g, w, h, base = [46, 49, 52]) {
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 9; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
  for (let k = 0; k < 90; k++) { const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 60, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},.035)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
}
function ckScrew(g, x, y, r) {
  const gr = g.createRadialGradient(x - r * .3, y - r * .3, 0, x, y, r); gr.addColorStop(0, '#9aa0a4'); gr.addColorStop(1, '#3a3e42'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(10,10,10,.8)'; g.lineWidth = r * .25; const a = Math.random() * Math.PI; g.beginPath(); g.moveTo(x - Math.cos(a) * r * .7, y - Math.sin(a) * r * .7); g.lineTo(x + Math.cos(a) * r * .7, y + Math.sin(a) * r * .7); g.stroke();
}
function ckLabel(g, t, x, y, px, col = 'rgba(235,235,225,.92)', al = 'center') { g.font = `bold ${px}px Arial`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t, x, y); }
/* the main panel: engraved rings and labels around each instrument, screws, MFD wells and a lamp strip, drawn from the
   same layout the 3D instruments sit on */
function ckPanelTex(W, H, L) {
  const s = ckHi(), c = ckCanvas(1024 * s, Math.round(1024 * s * H / W)), g = c.getContext('2d'), cw = c.width, chh = c.height;
  ckPaint(g, cw, chh); const px = v => (v / W + .5) * cw, py = v => (.5 - v / H) * chh, pr = v => v / W * cw;
  /* sub-panel seams with screws in the corners */
  g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = 3 * s;
  for (const p of L.sub) { g.strokeRect(px(p[0]), py(p[3]), pr(p[2] - p[0]), pr(p[3] - p[1])); g.strokeStyle = 'rgba(255,255,255,.07)'; g.strokeRect(px(p[0]) + 2 * s, py(p[3]) + 2 * s, pr(p[2] - p[0]), pr(p[3] - p[1])); g.strokeStyle = 'rgba(0,0,0,.65)';
    for (const [x, y] of [[p[0], p[1]], [p[0], p[3]], [p[2], p[1]], [p[2], p[3]]]) ckScrew(g, px(x) + (x === p[0] ? 9 : -9) * s, py(y) + (y === p[3] ? 9 : -9) * s, 5 * s); }
  for (const it of L.items) {
    const x = px(it.x), y = py(it.y);
    if (it.t === 'g') { // gauge well and label
      const r = pr(it.r); g.fillStyle = '#121416'; g.beginPath(); g.arc(x, y, r * 1.16, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2 * s; g.beginPath(); g.arc(x, y, r * 1.2, Math.PI * .9, Math.PI * 1.9); g.stroke();
      for (const a of [.8, 2.4, 3.9, 5.5]) ckScrew(g, x + Math.cos(a) * r * 1.32, y + Math.sin(a) * r * 1.32, 3.4 * s);
      if (it.lab) ckLabel(g, it.lab, x, y + r * 1.48, 13 * s);
    } else if (it.t === 'm') { // MFD well, with labels under the push buttons
      const hw = pr(it.w / 2 + .03); g.fillStyle = '#16181a'; g.fillRect(x - hw, y - hw, hw * 2, hw * 2);
      g.strokeStyle = 'rgba(255,255,255,.1)'; g.lineWidth = 2 * s; g.strokeRect(x - hw, y - hw, hw * 2, hw * 2);
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ckScrew(g, x + dx * (hw - 7 * s), y + dy * (hw - 7 * s), 3.6 * s);
      ckLabel(g, it.lab, x, y + hw + 11 * s, 12 * s);
    } else if (it.t === 'l') { // caution lamp cell
      const w = pr(it.w), h = pr(it.h); g.fillStyle = '#0b0c0d'; g.fillRect(x - w / 2 - 3 * s, y - h / 2 - 3 * s, w + 6 * s, h + 6 * s);
    } else if (it.t === 'sw') { // toggle switch plate with ON/OFF engraving and guard outline
      ckLabel(g, it.lab, x, y - pr(.022), 10 * s); ckLabel(g, 'ON', x, y - pr(.011), 8 * s, 'rgba(235,235,225,.7)'); ckLabel(g, 'OFF', x, y + pr(.016), 8 * s, 'rgba(235,235,225,.7)');
      g.strokeStyle = 'rgba(200,40,30,.0)';
    } else if (it.t === 'txt') ckLabel(g, it.lab, x, y, (it.px || 12) * s, it.col);
  }
  /* yellow and black striped ejection/fire handles drawn as warning bands */
  for (const b of L.stripes || []) { const x0 = px(b[0]), y0 = py(b[1]), w = pr(b[2]), h = pr(b[3]); g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); g.fillStyle = '#d8b020'; g.fillRect(x0, y0, w, h); g.fillStyle = '#111'; for (let k = -h; k < w + h; k += 14 * s) { g.beginPath(); g.moveTo(x0 + k, y0); g.lineTo(x0 + k + 7 * s, y0); g.lineTo(x0 + k + 7 * s - h, y0 + h); g.lineTo(x0 + k - h, y0 + h); g.fill(); } g.restore(); }
  return ckTexOf(c);
}
/* side console: rows of switch panels with engraved titles */
function ckConsoleTex(titles) {
  const s = ckHi(), c = ckCanvas(512 * s, 1024 * s), g = c.getContext('2d'), w = c.width, h = c.height; ckPaint(g, w, h, [40, 43, 46]);
  const n = titles.length, ph = h / n;
  titles.forEach((t, i) => { const y = i * ph; g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 3 * s; g.strokeRect(8 * s, y + 6 * s, w - 16 * s, ph - 12 * s); g.strokeStyle = 'rgba(255,255,255,.08)'; g.strokeRect(10 * s, y + 8 * s, w - 16 * s, ph - 12 * s);
    ckLabel(g, t[0], w / 2, y + 22 * s, 17 * s);
    const k = t[1].length; t[1].forEach((l, j) => { const x = (j + .5) / k * w; ckLabel(g, l, x, y + ph - 26 * s, 11 * s); g.fillStyle = '#0e0f10'; g.beginPath(); g.arc(x, y + ph * .55, 10 * s, 0, TAU); g.fill(); });
    for (const [x, yy] of [[18, 16], [w / s - 18, 16], [18, ph / s - 16], [w / s - 18, ph / s - 16]]) ckScrew(g, x * s, y + yy * s, 4 * s); });
  return ckTexOf(c);
}
/* a gauge face: black dial, white graduations and numbers, an engraved title */
function ckFaceTex(D) {
  const s = ckHi(), N = 256 * s, c = ckCanvas(N, N), g = c.getContext('2d'), R = N / 2;
  const gr = g.createRadialGradient(R, R * .8, 0, R, R, R); gr.addColorStop(0, '#1c1e20'); gr.addColorStop(1, '#0a0b0c'); g.fillStyle = gr; g.fillRect(0, 0, N, N);
  const ang = v => D.a0 + (v - D.min) / (D.max - D.min) * D.sw; // clockwise from 12 o'clock
  for (const b of D.bands || []) { g.strokeStyle = b[2]; g.lineWidth = 10 * s; g.beginPath(); g.arc(R, R, R * .8, ang(b[0]) - Math.PI / 2, ang(b[1]) - Math.PI / 2); g.stroke(); }
  for (let v = D.min, k = 0; v <= D.max + 1e-6; v += D.step / D.sub, k++) {
    const a = ang(v) - Math.PI / 2, maj = k % D.sub === 0, r0 = R * (maj ? .74 : .8), r1 = R * .88;
    g.strokeStyle = '#eeeee4'; g.lineWidth = (maj ? 4 : 2) * s; g.beginPath(); g.moveTo(R + Math.cos(a) * r0, R + Math.sin(a) * r0); g.lineTo(R + Math.cos(a) * r1, R + Math.sin(a) * r1); g.stroke();
    if (maj && !(D.sw >= TAU - .01 && v === D.max)) ckLabel(g, D.fmt ? D.fmt(v) : String(v), R + Math.cos(a) * R * .58, R + Math.sin(a) * R * .58, 22 * s, '#f2f2ea');
  }
  ckLabel(g, D.lab, R, R * 1.34, 15 * s, '#f2f2ea'); if (D.unit) ckLabel(g, D.unit, R, R * .66, 12 * s, '#c8c8be');
  return ckTexOf(c);
}
function ckBallTex() { // the attitude ball: sky above, earth below, pitch lines every 10 degrees
  const s = ckHi(), c = ckCanvas(256 * s, 512 * s), g = c.getContext('2d'), w = c.width, h = c.height;
  let gr = g.createLinearGradient(0, 0, 0, h / 2); gr.addColorStop(0, '#1d4f8f'); gr.addColorStop(1, '#4b8fd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h / 2);
  gr = g.createLinearGradient(0, h / 2, 0, h); gr.addColorStop(0, '#7a5530'); gr.addColorStop(1, '#3e2a16'); g.fillStyle = gr; g.fillRect(0, h / 2, w, h / 2);
  g.fillStyle = '#fff'; g.fillRect(0, h / 2 - 2 * s, w, 4 * s);
  for (let p = -80; p <= 80; p += 10) { if (!p) continue; const y = h / 2 - p / 180 * h; g.fillRect(0, y - 1 * s, w, 2 * s); for (let k = 0; k < 4; k++) ckLabel(g, String(Math.abs(p)), (k + .5) / 4 * w, y - 9 * s, 12 * s, '#fff'); }
  return ckTexOf(c);
}
function ckCardTex() { // compass card for the heading indicator
  const s = ckHi(), N = 256 * s, c = ckCanvas(N, N), g = c.getContext('2d'), R = N / 2; g.fillStyle = '#0d0e0f'; g.fillRect(0, 0, N, N);
  for (let d = 0; d < 360; d += 5) { const a = d / 180 * Math.PI - Math.PI / 2, maj = d % 30 === 0; g.strokeStyle = '#eee'; g.lineWidth = (d % 10 ? 1.5 : 3) * s; g.beginPath(); g.moveTo(R + Math.cos(a) * R * (d % 10 ? .86 : .8), R + Math.sin(a) * R * (d % 10 ? .86 : .8)); g.lineTo(R + Math.cos(a) * R * .94, R + Math.sin(a) * R * .94); g.stroke();
    if (maj) { g.save(); g.translate(R + Math.cos(a) * R * .66, R + Math.sin(a) * R * .66); g.rotate(a + Math.PI / 2); ckLabel(g, ({ 0: 'N', 90: 'E', 180: 'S', 270: 'W' })[d] || String(d / 10), 0, 0, (d % 90 ? 17 : 24) * s, d % 90 ? '#eee' : '#ffcf40'); g.restore(); } }
  return ckTexOf(c);
}
/* the grips: black rubberised moulding with a diamond knurl, finger-groove highlights and moulded part numbers */
function ckGripMat() {
  const s = ckHi(), N = 512 * s, c = ckCanvas(N, N), g = c.getContext('2d'); g.fillStyle = '#1b1c1a'; g.fillRect(0, 0, N, N);
  const im = g.getImageData(0, 0, N, N), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - .5) * 10; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
  const b = ckCanvas(N, N), bg = b.getContext('2d'); bg.fillStyle = '#808080'; bg.fillRect(0, 0, N, N);
  const st = 9 * s; bg.strokeStyle = '#4a4a4a'; bg.lineWidth = 1.6 * s; g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.2 * s;
  for (let k = -N; k < N * 2; k += st) for (const ctx of [bg, g]) { ctx.beginPath(); ctx.moveTo(k, N * .18); ctx.lineTo(k + N * .64, N * .82); ctx.moveTo(k, N * .82); ctx.lineTo(k + N * .64, N * .18); ctx.stroke(); } // knurl band across the palm
  for (const y of [.12, .88]) { g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, y * N - 6 * s, N, 12 * s); bg.fillStyle = '#9a9a9a'; bg.fillRect(0, y * N - 6 * s, N, 12 * s); }
  for (let k = 0; k < 3; k++) { const y = (.3 + k * .2) * N; g.fillStyle = 'rgba(255,255,255,.04)'; g.fillRect(0, y - 3 * s, N, 6 * s); }
  g.font = `bold ${10 * s}px Arial`; g.fillStyle = 'rgba(120,120,110,.6)'; g.fillText('MS-24-3', N * .05, N * .95);
  return new THREE.MeshStandardMaterial({ map: ckTexOf(c), bumpMap: ckTexOf(b, false), bumpScale: .0012, roughness: .78, metalness: .05 });
}
function ckBrushed() { // brushed steel for the stick column
  const s = ckHi(), c = ckCanvas(64 * s, 512 * s), g = c.getContext('2d'); g.fillStyle = '#8a9096'; g.fillRect(0, 0, c.width, c.height);
  for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(${Math.random() < .5 ? '255,255,255' : '0,0,0'},${Math.random() * .12})`; g.fillRect(Math.random() * c.width, 0, 1 * s, c.height); }
  return new THREE.MeshStandardMaterial({ map: ckTexOf(c), roughness: .35, metalness: .9 });
}
/* ---------- shared kit ---------- */
function ckKit() {
  if (CK.kit) return CK.kit; const K = {};
  K.metal = matC(0x2c2f33, { roughness: .55, metalness: .5 }); K.black = matC(0x0c0d0e, { roughness: .7 }); K.rubber = matC(0x161616, { roughness: .95 });
  K.bezel = matC(0x1b1d1f, { roughness: .4, metalness: .6 }); K.chrome = matC(0xb8bec4, { roughness: .2, metalness: 1 }); K.yel = matC(0xd8b020, { roughness: .5 });
  K.needle = new THREE.MeshBasicMaterial({ color: 0xf4f4ea }); K.needleR = new THREE.MeshBasicMaterial({ color: 0xff7a2a });
  K.glass = new THREE.MeshStandardMaterial({ color: 0x8899aa, roughness: .02, metalness: .9, transparent: true, opacity: .1, depthWrite: false });
  K.ball = new THREE.MeshBasicMaterial({ map: ckBallTex() }); K.card = new THREE.MeshBasicMaterial({ map: ckCardTex() });
  K.brushed = ckBrushed(); K.leather = matC(0x3b3a36, { roughness: .95 }); K.mirror = matC(0x9aa6b0, { roughness: .15, metalness: .4 }); K.grip = ckGripMat();
  CK.kit = K; return K;
}
const CK_DIALS = {
  asi: { lab: 'AIRSPEED', unit: 'KNOTS', min: 0, max: 800, step: 100, sub: 5, a0: .35, sw: 5.6, bands: [[650, 800, '#c22']] },
  asiH: { lab: 'AIRSPEED', unit: 'KNOTS', min: 0, max: 200, step: 20, sub: 4, a0: .35, sw: 5.6, bands: [[0, 140, 'rgba(40,180,70,.9)'], [170, 200, '#c22']] },
  alt: { lab: 'ALTITUDE', unit: 'FEET ×100', min: 0, max: 10, step: 1, sub: 5, a0: 0, sw: TAU },
  vsi: { lab: 'VERTICAL SPEED', unit: '×1000 FT/MIN', min: -6, max: 6, step: 2, sub: 4, a0: -Math.PI / 2 - 2.6, sw: 5.2, fmt: v => String(Math.abs(v)) },
  g: { lab: 'G', unit: 'ACCEL', min: -3, max: 9, step: 1, sub: 2, a0: -2.6, sw: 5.2, bands: [[7.5, 9, '#c22']] },
  rpm: { lab: 'ENGINE RPM', unit: '%', min: 0, max: 110, step: 10, sub: 2, a0: -2.6, sw: 5.2, bands: [[100, 110, '#c22'], [60, 100, 'rgba(40,180,70,.9)']] },
  fuel: { lab: 'FUEL', unit: '×1000 LB', min: 0, max: 12, step: 2, sub: 4, a0: -2.2, sw: 4.4, bands: [[0, 1.5, '#c22']] },
  nr: { lab: 'ROTOR', unit: 'NR %', min: 0, max: 120, step: 20, sub: 4, a0: -2.6, sw: 5.2, bands: [[95, 105, 'rgba(40,180,70,.9)'], [110, 120, '#c22']] },
  tq: { lab: 'TORQUE', unit: '%', min: 0, max: 120, step: 20, sub: 4, a0: -2.6, sw: 5.2, bands: [[0, 100, 'rgba(40,180,70,.9)'], [110, 120, '#c22']] },
};
/* a round gauge in panel space: face, bezel, glass and a pivoting needle */
function ckGauge(P, it) {
  const K = ckKit(), g = new THREE.Group(); g.position.set(it.x, it.y, .004); P.add(g); const r = it.r;
  const bz = new THREE.Mesh(new THREE.TorusGeometry(r * 1.06, r * .09, 10, 48), K.bezel); bz.position.z = .006; g.add(bz);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, .02, 48, 1, true), K.bezel); cup.rotation.x = Math.PI / 2; cup.position.z = -.004; g.add(cup);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r * 1.02, 40), K.glass); glass.position.z = .012; g.add(glass);
  const G0 = { g };
  if (it.d === 'adi') { // attitude ball behind a mask with a fixed aircraft symbol
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), K.ball); ball.position.z = -r * .55; g.add(ball); G0.ball = ball;
    const m = new THREE.Mesh(new THREE.RingGeometry(r * .97, r * 1.25, 48), K.black); m.position.z = .002; g.add(m);
    for (const sx of [-1, 1]) mesh(G.box, K.needleR, sx * r * .38, 0, .006, r * .42, r * .06, .002, 0, 0, 0, g);
    mesh(G.box, K.needleR, 0, 0, .006, r * .08, r * .08, .002, 0, 0, 0, g);
    const bank = new THREE.Mesh(new THREE.ConeGeometry(r * .07, r * .14, 3), K.needle); bank.rotation.z = Math.PI; bank.position.set(0, r * .86, .006); g.add(bank);
  } else if (it.d === 'hsi') { // rotating compass card under a fixed lubber line and aircraft
    const card = new THREE.Mesh(new THREE.CircleGeometry(r, 48), K.card); card.position.z = .001; g.add(card); G0.card = card;
    mesh(G.box, K.needleR, 0, r * .9, .004, r * .05, r * .2, .002, 0, 0, 0, g);
    mesh(G.box, K.needle, 0, 0, .004, r * .5, r * .06, .002, 0, 0, 0, g); mesh(G.box, K.needle, 0, -r * .05, .004, r * .06, r * .5, .002, 0, 0, 0, g);
  } else { // needle dial
    const D = CK_DIALS[it.d], face = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: ckFaceTex(D), roughness: .6, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0 }));
    face.material.emissiveMap = face.material.map; face.material.emissiveIntensity = .35; g.add(face);
    const mk = (len, wid, mat) => { const p = new THREE.Group(); p.position.z = .005; g.add(p); const n = new THREE.Mesh(new THREE.BoxGeometry(wid, len, .002), mat); n.position.y = len * .38; p.add(n); return p; };
    G0.nd = mk(r * .92, r * .07, K.needle); if (it.d === 'alt') G0.nd2 = mk(r * .55, r * .11, K.needle);
    mesh(G.cyl, K.bezel, 0, 0, .008, r * .16, .004, r * .16, Math.PI / 2, 0, 0, g); G0.D = D;
  }
  G0.set = v => { if (!G0.nd) return; const D = G0.D, a = D.a0 + (clamp(v, D.min, D.max) - D.min) / (D.max - D.min) * D.sw; G0.nd.rotation.z = -a; };
  return G0;
}
/* a multifunction display: bezel with push buttons and a live canvas screen */
function ckMFD(P, it) {
  const K = ckKit(), g = new THREE.Group(); g.position.set(it.x, it.y, .004); P.add(g); const w = it.w, b = w * 1.28;
  mesh(G.box, K.bezel, 0, 0, -.006, b, b, .03, 0, 0, 0, g);
  for (let k = 0; k < 5; k++) { const o = (k - 2) / 4 * w * .86; for (const [x, y] of [[o, b / 2 - .012], [o, -b / 2 + .012], [-b / 2 + .012, o], [b / 2 - .012, o]]) mesh(G.box, K.black, x, y, .012, .016, .011, .008, 0, 0, 0, g); }
  const N = 256 * ckHi(), c = ckCanvas(N, N), t = ckTexOf(c), scr = new THREE.Mesh(new THREE.PlaneGeometry(w, w), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); scr.position.z = .0095; g.add(scr);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, w), K.glass); gl.position.z = .011; g.add(gl);
  return { g, c, ctx: c.getContext('2d'), t, kind: it.k };
}
function ckLamp(P, it) {
  const m = new THREE.MeshBasicMaterial({ color: 0x221a10, toneMapped: false }), l = mesh(G.box, m, it.x, it.y, .004, it.w, it.h, .004, 0, 0, 0, P);
  const N = 64 * ckHi(), c = ckCanvas(N * 2, N), g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, N * 2, N); ckLabel(g, it.lab, N, N / 2, N * .34, '#000');
  m.map = ckTexOf(c); m.needsUpdate = true; return { m, on: it.on, col: it.col || 0xffa020 };
}
function ckToggle(P, x, y, z) { // a real toggle switch: hex nut, bat-handle lever
  const K = ckKit(); mesh(G.cyl, K.chrome, x, y, z + .004, .007, .006, .007, Math.PI / 2, 0, 0, P);
  const lv = mesh(G.cyl, K.chrome, x, y + .006, z + .016, .0028, .024, .0028, Math.PI / 2 - .5, 0, 0, P); lv.castShadow = false;
}
function ckKnob(P, x, y, z, r) { const K = ckKit(); mesh(G.cyl, K.black, x, y, z + .008, r, .016, r, Math.PI / 2, 0, 0, P); mesh(G.box, K.chrome, x, y + r * .5, z + .0165, r * .12, r * .7, .001, 0, 0, 0, P); }
/* ---------- building a cockpit ---------- */
function ckBuild(kind) {
  const K = ckKit(), jet = kind === 'jet', root = new THREE.Group(); root.name = 'cockpit';
  /* the main panel: built facing the pilot (local +z toward the seat, x to the pilot's right) */
  const W = jet ? 1.04 : .88, H = jet ? .44 : .38;
  const items = jet ? [
    { t: 'm', x: -.335, y: -.02, w: .2, lab: 'LEFT MFD', k: 'radar' }, { t: 'm', x: .335, y: -.02, w: .2, lab: 'RIGHT MFD', k: 'sms' },
    { t: 'g', d: 'adi', x: 0, y: .085, r: .062, lab: '' }, { t: 'g', d: 'hsi', x: 0, y: -.1, r: .058, lab: 'HEADING' },
    { t: 'g', d: 'asi', x: -.152, y: .1, r: .042, lab: '' }, { t: 'g', d: 'vsi', x: -.152, y: -.015, r: .042, lab: '' }, { t: 'g', d: 'g', x: -.152, y: -.13, r: .038, lab: '' },
    { t: 'g', d: 'alt', x: .152, y: .1, r: .042, lab: '' }, { t: 'g', d: 'rpm', x: .152, y: -.015, r: .042, lab: '' }, { t: 'g', d: 'fuel', x: .152, y: -.13, r: .038, lab: '' },
    { t: 'l', x: -.44, y: .178, w: .06, h: .026, lab: 'GEAR', col: 0x40ff60, on: () => JF.ph !== 'fly' || (JF.m.userData.gearK || 0) > .5 },
    { t: 'l', x: -.37, y: .178, w: .06, h: .026, lab: 'BRAKE', on: () => JF_KEYS.has('ControlLeft') || JF_KEYS.has('ControlRight') || JF.thr < .2 },
    { t: 'l', x: -.30, y: .178, w: .06, h: .026, lab: 'A/B', col: 0xff7030, on: () => JF.thr > .85 },
    { t: 'l', x: -.23, y: .178, w: .06, h: .026, lab: 'LOW ALT', col: 0xff3020, on: () => ckAlt() < 150 && JF.ph === 'fly' },
    { t: 'l', x: .23, y: .178, w: .06, h: .026, lab: 'M ARM', col: 0x40ff60, on: () => true },
    { t: 'l', x: .30, y: .178, w: .06, h: .026, lab: 'GUN', col: 0x40ff60, on: () => JF.wsel === 'gun' },
    { t: 'l', x: .37, y: .178, w: .06, h: .026, lab: 'MSL', col: 0x40ff60, on: () => JF.wsel === 'msl' || JF.wsel === 'rkt' },
    { t: 'l', x: .44, y: .178, w: .06, h: .026, lab: 'BOMB', col: 0x40ff60, on: () => JF.wsel === 'bomb' },
  ] : [
    { t: 'm', x: -.29, y: -.03, w: .17, lab: 'TSD', k: 'map' }, { t: 'm', x: .29, y: -.03, w: .17, lab: 'ENG', k: 'eng' },
    { t: 'g', d: 'adi', x: 0, y: .07, r: .052, lab: '' }, { t: 'g', d: 'hsi', x: 0, y: -.085, r: .05, lab: 'HEADING' },
    { t: 'g', d: 'asiH', x: -.125, y: .085, r: .036, lab: '' }, { t: 'g', d: 'vsi', x: -.125, y: -.015, r: .036, lab: '' }, { t: 'g', d: 'nr', x: -.125, y: -.115, r: .034, lab: '' },
    { t: 'g', d: 'alt', x: .125, y: .085, r: .036, lab: '' }, { t: 'g', d: 'tq', x: .125, y: -.015, r: .036, lab: '' }, { t: 'g', d: 'fuel', x: .125, y: -.115, r: .034, lab: '' },
    { t: 'l', x: -.37, y: .155, w: .055, h: .024, lab: 'ROTOR', col: 0x40ff60, on: () => JF.rs > .95 },
    { t: 'l', x: -.305, y: .155, w: .055, h: .024, lab: 'LOW ALT', col: 0xff3020, on: () => ckAlt() < 40 && JF.ph === 'fly' },
    { t: 'l', x: -.24, y: .155, w: .055, h: .024, lab: 'HOVER', col: 0x40c0ff, on: () => JF.vel.length() < 2 && JF.ph === 'fly' },
    { t: 'l', x: .24, y: .155, w: .055, h: .024, lab: 'GUN', col: 0x40ff60, on: () => JF.wsel === 'gun' },
    { t: 'l', x: .305, y: .155, w: .055, h: .024, lab: 'MSL', col: 0x40ff60, on: () => JF.wsel === 'msl' },
    { t: 'l', x: .37, y: .155, w: .055, h: .024, lab: 'RKT', col: 0x40ff60, on: () => JF.wsel === 'rkt' },
  ];
  const sub = jet ? [[-.5, -.2, -.215, .2], [-.21, -.2, .21, .2], [.215, -.2, .5, .2]] : [[-.42, -.17, -.185, .17], [-.18, -.17, .18, .17], [.185, -.17, .42, .17]];
  const panTex = ckPanelTex(W, H, { items, sub, stripes: [] });
  /* the panel outline follows the canopy: a rounded arch across the top, sides that taper in toward the knees */
  const topY = x => H / 2 * .45 + (H / 2 * .55 + .02) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / (W / 2), 4)), .25);
  const sh = new THREE.Shape(), NS = 40; sh.moveTo(-W / 2 * .9, -H / 2); sh.lineTo(W / 2 * .9, -H / 2);
  for (let i = 0; i <= NS; i++) { const x = W / 2 - i / NS * W; sh.lineTo(x, topY(x)); }
  sh.lineTo(-W / 2 * .9, -H / 2);
  const pg = new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 3, curveSegments: 24 });
  { const p = pg.attributes.position, uv = pg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + .5, p.getY(i) / H + .5); } // the texture laid on in panel space
  const pan = new THREE.Mesh(pg, [new THREE.MeshStandardMaterial({ map: panTex, roughness: .82, metalness: .25, emissive: 0xffffff, emissiveMap: panTex, emissiveIntensity: .3 }), K.metal]); pan.position.z = -.036;
  const P = new THREE.Group(); P.add(pan);
  const outer = new THREE.Group(); outer.rotation.y = Math.PI; outer.add(P); root.add(outer);
  P.rotation.x = -.26; // the top leans away from the pilot
  const ck = { root, kind, gauges: {}, mfd: [], lamps: [] };
  for (const it of items) { if (it.t === 'g') ck.gauges[it.d] = ckGauge(P, it); else if (it.t === 'm') ck.mfd.push(ckMFD(P, it)); else if (it.t === 'l') ck.lamps.push(ckLamp(P, it)); }
  /* a few real switches and knobs along the bottom edge of the panel */
  for (let k = 0; k < 6; k++) ckToggle(P, (k - 2.5) * .05, -H / 2 + .03, 0);
  for (const x of [-.44, .44]) ckKnob(P, x * W / 1.04, -H / 2 + .035, 0, .012);
  /* glareshield: a padded hood over the panel that stops reflections on the canopy */
  /* it runs forward from the panel's curved top edge (away from the pilot), so it never hangs over the lamps, with a
     padded roll along the edge */
  { const pos = [], idx = [], NC = 48, depth = jet ? .34 : .28;
    for (let i = 0; i <= NC; i++) { const x = -W / 2 + i / NC * W, y = topY(x) + .006; pos.push(x * 1.01, y, .004, x * .96, y + .05, -depth); if (i) { const a = (i - 1) * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); hg.setIndex(idx); hg.computeVertexNormals();
    const hm = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: 0x2f2e2b, roughness: .97, side: THREE.DoubleSide })); P.add(hm);
    const pts = []; for (let i = 0; i <= NC; i++) { const x = -W / 2 + i / NC * W; pts.push(new THREE.Vector3(x * 1.005, topY(x) + .012, .006)); }
    P.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, .011, 10), K.leather)); }
  /* lower panel and knee well */
  mesh(G.box, K.metal, 0, -H / 2 - .1, .06, W * .98, .2, .03, .5, 0, 0, P);
  /* side consoles with switch rows, a throttle or collective on the left */
  const conTex = jet ? [ckConsoleTex([['ENGINE', ['START', 'FUEL', 'IGN']], ['FLT CONTROL', ['GAIN', 'TRIM', 'FLAP']], ['LIGHTS', ['NAV', 'FORM', 'STRB']], ['RADIO', ['VOL', 'SQL', 'CHAN']]]), ckConsoleTex([['ELECTRICAL', ['BATT', 'GEN 1', 'GEN 2']], ['OXYGEN', ['ON', 'NORM', '100%']], ['ENV CONTROL', ['TEMP', 'FLOW', 'DEFOG']], ['SENSORS', ['RDR', 'FLIR', 'IFF']]])]
    : [ckConsoleTex([['ENGINES', ['ENG 1', 'ENG 2', 'APU']], ['FUEL', ['XFEED', 'BOOST', 'TRANS']], ['RADIO', ['VHF', 'UHF', 'FM']]]), ckConsoleTex([['WEAPONS', ['ARM', 'SAFE', 'GUN']], ['SIGHT', ['TADS', 'FLIR', 'LASER']], ['LIGHTS', ['NAV', 'ANTI', 'PNL']]])];
  const side = jet ? .4 : .37, cy = jet ? -.38 : -.36, len = jet ? .75 : .55;
  [1, -1].forEach((sx, i) => { const con = new THREE.Group(); con.position.set(sx * side, cy, .05); root.add(con); // +x is the pilot's left
    mesh(G.box, K.metal, 0, -.12, 0, .16, .24, len, 0, 0, 0, con);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(.15, len), new THREE.MeshStandardMaterial({ map: conTex[i], roughness: .85, metalness: .2, emissive: 0xffffff, emissiveMap: conTex[i], emissiveIntensity: .3 })); top.rotation.x = -Math.PI / 2; top.rotation.z = Math.PI; top.position.y = .001; con.add(top);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) ckToggle(con, (k - 1) * .045 * (sx < 0 ? 1 : -1), 0, 0), con.children[con.children.length - 1].position.set((k - 1) * .045, .012, (r + .5) / 4 * len - len / 2), con.children[con.children.length - 2].position.set((k - 1) * .045, .004, (r + .5) / 4 * len - len / 2);
  });
  ck.cockpitW = side;
  /* centre stick (jet) or cyclic (helicopter): a boot, a pivot and a grip with trigger, hat switches and a pickle button */
  const stick = new THREE.Group(); stick.position.set(0, jet ? -.7 : -.66, jet ? .42 : .36); root.add(stick);
  { const bp = []; for (let i = 0; i <= 12; i++) bp.push(new THREE.Vector2(.075 - i * .004 + (i % 2 ? .008 : 0), i * .008)); // a ribbed rubber boot
    const boot = new THREE.Mesh(new THREE.LatheGeometry(bp, 32), K.rubber); boot.position.copy(stick.position); root.add(boot); }
  const sp = new THREE.Group(); stick.add(sp); ck.stick = sp;
  mesh(new THREE.CylinderGeometry(.5, .5, 1, 24), K.brushed, 0, .14, 0, .022, .28, .022, 0, 0, 0, sp);
  const grip = new THREE.Group(); grip.position.y = .3; grip.rotation.x = -.18; sp.add(grip);
  { const gp = [[0, -.06], [.022, -.058], [.027, -.04], [.024, -.02], [.028, 0], [.025, .02], [.029, .04], [.027, .065], [.022, .085], [.012, .097], [0, .1]].map(([r, y]) => new THREE.Vector2(r, y)); // finger grooves
    const gm = new THREE.Mesh(new THREE.LatheGeometry(gp, 40), K.grip); gm.position.y = .04; gm.scale.set(1, 1, 1.25); grip.add(gm); }
  mesh(G.box, K.black, 0, .02, -.03, .012, .03, .02, 0, 0, 0, grip); // trigger
  mesh(G.cyl, K.needleR, 0, .1, .012, .009, .012, .009, .3, 0, 0, grip); // weapon release
  mesh(G.cyl, K.chrome, -.012, .095, -.012, .006, .01, .006, 0, 0, 0, grip); mesh(G.cyl, K.chrome, .012, .095, -.012, .006, .01, .006, 0, 0, 0, grip); // hat switches
  /* throttle quadrant (jet) or collective lever (helicopter) on the left */
  const thrG = new THREE.Group(); root.add(thrG);
  if (jet) { thrG.position.set(side, cy + .03, .1); mesh(G.box, K.metal, 0, 0, 0, .06, .05, .28, 0, 0, 0, thrG); mesh(G.box, K.black, 0, .03, 0, .015, .01, .26, 0, 0, 0, thrG);
    const lv = new THREE.Group(); lv.position.y = .02; thrG.add(lv); ck.thr = lv;
    mesh(G.box, K.metal, 0, .05, 0, .014, .1, .02, 0, 0, 0, lv); const h = mesh(G.box, K.grip, -.01, .12, 0, .06, .05, .07, 0, 0, .25, lv); mesh(G.cyl, K.needleR, -.03, .15, .02, .006, .01, .006, 0, 0, 0, lv); h.castShadow = false;
  } else { thrG.position.set(side - .02, cy - .02, -.25); const lv = new THREE.Group(); thrG.add(lv); ck.col = lv; // pivots by the seat, handle forward
    const arm = mesh(G.cyl, K.metal, 0, 0, .2, .016, .42, .016, Math.PI / 2, 0, 0, lv); arm.castShadow = false;
    mesh(G.cyl, K.grip, 0, 0, .43, .022, .1, .022, Math.PI / 2, 0, 0, lv); mesh(G.box, K.black, 0, .03, .4, .04, .03, .05, 0, 0, 0, lv); mesh(G.cyl, K.needleR, -.015, .045, .4, .005, .01, .005, 0, 0, 0, lv); }
  /* rudder pedals */
  ck.ped = [];
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * .13, jet ? -.62 : -.6, jet ? .95 : .8); root.add(p); mesh(G.box, K.metal, 0, .06, 0, .09, .14, .02, .4, 0, 0, p); mesh(G.box, K.rubber, 0, .07, -.012, .08, .1, .006, -.4, 0, 0, p); mesh(G.box, K.metal, 0, -.02, .05, .02, .02, .12, 0, 0, 0, p); ck.ped.push(p); }
  /* jet: canopy bow mirrors and the head-up display combiner; helicopter: sight unit on the coaming */
  if (jet) {
    for (const x of [-.28, 0, .28]) { const m = mesh(G.box, K.metal, x, .23, 1.18, .14, .05, .01, -.25, 0, 0, root); mesh(G.box, K.mirror, x, .23, 1.174, .13, .042, .002, -.25, 0, 0, root); m.castShadow = false; }
    const N = 512 * ckHi(), c = ckCanvas(N, N), t = ckTexOf(c, false), hm = new THREE.MeshBasicMaterial({ map: t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const hw = .30, hud = new THREE.Mesh(new THREE.PlaneGeometry(hw, hw), hm); hud.position.set(0, 0, .8); hud.rotation.y = Math.PI; hud.renderOrder = 5; root.add(hud);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(hw * 1.04, hw * 1.04), new THREE.MeshStandardMaterial({ color: 0x9fe0c0, roughness: 0, metalness: .5, transparent: true, opacity: .06, depthWrite: false })); gl.position.set(0, 0, .802); gl.rotation.y = Math.PI; root.add(gl);
    mesh(G.box, K.metal, 0, -hw / 2 - .02, .83, hw * .9, .04, .1, 0, 0, 0, root); for (const sx of [-1, 1]) mesh(G.box, K.metal, sx * hw * .52, -hw * .2, .8, .012, hw * .65, .012, 0, 0, 0, root);
    ck.hud = { c, ctx: c.getContext('2d'), t, fovDeg: 2 * Math.atan(hw / 2 / .8) * 180 / Math.PI };
  } else {
    /* the helicopter's sight is the gun pipper on the screen, so the coaming stays clear */
  }
  root.traverse(o => { if (o.isMesh) { o.receiveShadow = false; o.castShadow = false; } });
  /* where the panel sits relative to the eye */
  P.position.set(0, jet ? -.36 : -.32, jet ? -.72 : -.6); // local to `outer`, which faces back toward the seat, so -z here is forward of the eye
  ck.panel = P; return ck;
}
/* ---------- live instruments ---------- */
function ckAlt() { const P = JF.m.position; return Math.max(0, (P.y - (P.z < edgeZ(P.x) ? CLIFF : 0)) * 3.28); }
function ckAtt() { // pitch, roll and heading of the airframe
  const q = JF.m.quaternion, f = new THREE.Vector3(0, 0, 1).applyQuaternion(q), r = new THREE.Vector3(-1, 0, 0).applyQuaternion(q), u = new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  return { pitch: Math.asin(clamp(f.y, -1, 1)), roll: Math.atan2(-r.y, u.y), hdg: Math.atan2(-f.x, f.z), f };
}
function ckMfdDraw(M, A) {
  const g = M.ctx, N = M.c.width, s = N / 256, P = JF.m.position; g.fillStyle = '#020604'; g.fillRect(0, 0, N, N);
  const G1 = '#38ff7a', AMB = '#ffb030'; g.lineWidth = 1.4 * s; g.strokeStyle = G1; g.fillStyle = G1;
  const txt = (t, x, y, px = 11, c = G1, al = 'center') => { g.font = `bold ${px * s}px monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x * s, y * s); };
  if (M.kind === 'radar' || M.kind === 'map') { // a top-down plot of every boat, heading up
    const rng = M.kind === 'radar' ? 1600 : 700, ox = 128, oy = M.kind === 'radar' ? 230 : 150, sc = (M.kind === 'radar' ? 210 : 120) / rng;
    g.globalAlpha = .45; for (const k of [1, 2, 3, 4]) { g.beginPath(); g.arc(ox * s, oy * s, k / 4 * rng * sc * s, M.kind === 'radar' ? Math.PI * 1.17 : 0, M.kind === 'radar' ? Math.PI * 1.83 : TAU); g.stroke(); } g.globalAlpha = 1;
    const fx = Math.sin(-A.hdg), fz = Math.cos(A.hdg), hx = -fx, hz = fz; // flat forward (model +z) and right
    const fwx = -Math.sin(A.hdg) * -1, fwz = Math.cos(A.hdg); const F = new THREE.Vector2(A.f.x, A.f.z).normalize(), Rt = new THREE.Vector2(-F.y, F.x);
    /* the coastline */
    g.strokeStyle = '#2a8f5a'; g.beginPath(); for (let x = -300; x <= 300; x += 20) { const z = edgeZ(x), dx = x - P.x, dz = z - P.z, a = dx * F.x + dz * F.y, b = dx * Rt.x + dz * Rt.y; const X = ox - b * sc, Y = oy - a * sc; x === -300 ? g.moveTo(X * s, Y * s) : g.lineTo(X * s, Y * s); } g.stroke();
    let n = 0; for (const bt of boats) { if (bt.dead || bt.state === 'cross') continue; const dx = bt.x - P.x, dz = bt.z - P.z, a = dx * F.x + dz * F.y, b = dx * Rt.x + dz * Rt.y; const X = ox - b * sc, Y = oy - a * sc; if (X < 4 || X > 252 || Y < 16 || Y > 252) continue; n++;
      g.fillStyle = bt.T && bt.T.boss ? '#ff4030' : AMB; g.beginPath(); g.moveTo(X * s, (Y - 4) * s); g.lineTo((X + 3.5) * s, (Y + 3) * s); g.lineTo((X - 3.5) * s, (Y + 3) * s); g.fill(); }
    g.strokeStyle = G1; g.beginPath(); g.moveTo(ox * s, (oy - 7) * s); g.lineTo((ox + 5) * s, (oy + 5) * s); g.lineTo(ox * s, (oy + 2) * s); g.lineTo((ox - 5) * s, (oy + 5) * s); g.closePath(); g.stroke();
    txt(M.kind === 'radar' ? 'RDR  RWS' : 'TSD  NAV', 8, 12, 11, G1, 'left'); txt(String(Math.round(((A.hdg * 180 / Math.PI) + 360) % 360)).padStart(3, '0'), 128, 12, 13);
    txt(`CONTACTS ${n}`, 248, 12, 10, AMB, 'right'); txt(`${rng} M`, 248, 244, 10, G1, 'right');
  } else if (M.kind === 'sms') { // stores page with the selected weapon boxed, plus engine readouts
    txt('SMS', 128, 14, 13); const L = ['gun', 'msl', 'bomb', 'rkt']; L.forEach((k, i) => { const x = 40 + i * 58, y = 70, sel = JF.wsel === k, av = (typeof jwList === 'function' ? jwList() : ['gun']).includes(k);
      g.strokeStyle = sel ? '#fff' : G1; g.lineWidth = (sel ? 2.4 : 1.2) * s; g.strokeRect((x - 25) * s, (y - 22) * s, 50 * s, 44 * s); txt(({ gun: 'GUN', msl: 'MSL', bomb: 'BOMB', rkt: 'RKT' })[k], x, y - 8, 11, av ? (sel ? '#fff' : G1) : '#245'); txt(k === 'gun' ? '∞' : String(JF.ammo ? JF.ammo[k] : 0), x, y + 10, 13, av ? AMB : '#245'); });
    const spd = Math.round(JF.vel.length() * jfPaceNow() * 1.94);
    txt('ENGINE', 128, 128, 12); txt(`RPM ${Math.round(60 + JF.thr * 45)}%`, 20, 152, 12, G1, 'left'); txt(`EGT ${Math.round(480 + JF.thr * 380)}°C`, 20, 172, 12, G1, 'left'); txt(`FF ${Math.round(2000 + JF.thr * JF.thr * 30000)} PPH`, 20, 192, 12, G1, 'left');
    txt(`NOZ ${Math.round(JF.thr > .85 ? 80 : 20)}%`, 150, 152, 12, G1, 'left'); txt(`OIL 48 PSI`, 150, 172, 12, G1, 'left'); txt(`IAS ${spd}`, 150, 192, 12, AMB, 'left');
    g.fillStyle = '#123'; g.fillRect(20 * s, 214 * s, 216 * s, 12 * s); g.fillStyle = JF.thr > .85 ? '#ff7030' : G1; g.fillRect(20 * s, 214 * s, 216 * JF.thr * s, 12 * s); txt('THROTTLE', 128, 240, 10);
  } else if (M.kind === 'eng') { // helicopter engine and rotor page
    txt('ENG  ROTOR', 128, 14, 13); const nr = Math.round(JF.rs * 100), tq = Math.round(clamp(JF.thr, 0, 1) * 100);
    const bar = (x, v, lab) => { g.strokeStyle = G1; g.lineWidth = 1.2 * s; g.strokeRect((x - 14) * s, 40 * s, 28 * s, 150 * s); g.fillStyle = v > 100 ? '#ff4030' : G1; g.fillRect((x - 12) * s, (188 - 1.46 * Math.min(v, 100)) * s, 24 * s, 1.46 * Math.min(v, 100) * s); txt(lab, x, 204, 11); txt(String(v), x, 220, 12, AMB); };
    bar(40, nr, 'NR'); bar(92, tq, 'TQ 1'); bar(144, tq, 'TQ 2'); bar(196, Math.round(70 + tq * .3), 'TGT');
    txt(`WPN ${({ gun: 'GUN', msl: 'MSL', rkt: 'RKT' })[JF.wsel] || ''}`, 128, 242, 11, '#fff');
  }
  M.t.needsUpdate = true;
}
function ckHudDraw(H, A) {
  const g = H.ctx, N = H.c.width, s = N / 512, ppd = N / H.fovDeg, c = N / 2; g.clearRect(0, 0, N, N);
  const GR = 'rgba(80,255,140,.95)'; g.strokeStyle = GR; g.fillStyle = GR; g.lineWidth = 2.2 * s;
  const txt = (t, x, y, px = 20, al = 'center') => { g.font = `bold ${px * s}px monospace`; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(t, x, y); };
  /* pitch ladder, rolled with the jet */
  g.save(); g.beginPath(); g.rect(40 * s, 60 * s, N - 80 * s, N - 120 * s); g.clip(); g.translate(c, c); g.rotate(-A.roll);
  const pd = A.pitch * 180 / Math.PI;
  for (let p = -90; p <= 90; p += 5) { const y = (pd - p) * ppd; if (Math.abs(y) > N) continue; const w = p ? 70 * s : 200 * s;
    if (p < 0) g.setLineDash([10 * s, 8 * s]); g.beginPath(); g.moveTo(-w, y); g.lineTo(-24 * s, y); g.moveTo(24 * s, y); g.lineTo(w, y); g.stroke(); g.setLineDash([]);
    if (p) { g.beginPath(); g.moveTo(-w, y); g.lineTo(-w, y + (p > 0 ? 10 : -10) * s); g.moveTo(w, y); g.lineTo(w, y + (p > 0 ? 10 : -10) * s); g.stroke(); txt(String(Math.abs(p)), -w - 22 * s, y, 18); txt(String(Math.abs(p)), w + 22 * s, y, 18); } }
  g.restore();
  /* gun cross on the boresight, flight path marker where the jet is really going */
  /* the weapon sight itself is drawn over the view (the same one as outside), so the HUD only marks the waterline */
  g.beginPath(); g.moveTo(c - 40 * s, c); g.lineTo(c - 26 * s, c); g.moveTo(c + 26 * s, c); g.lineTo(c + 40 * s, c); g.stroke();
  { const v = JF.vel.clone(); if (v.lengthSq() > 1) { const inv = JF.m.quaternion.clone().invert(); v.applyQuaternion(inv).normalize(); const x = c - Math.atan2(v.x, v.z) * 180 / Math.PI * ppd * -1 * -1, y = c - Math.atan2(v.y, v.z) * 180 / Math.PI * ppd;
    const X = c + Math.atan2(-v.x, v.z) * 180 / Math.PI * ppd; if (Math.abs(X - c) < N / 2 - 40 && Math.abs(y - c) < N / 2 - 60) { g.beginPath(); g.arc(X, y, 10 * s, 0, TAU); g.moveTo(X - 26 * s, y); g.lineTo(X - 10 * s, y); g.moveTo(X + 10 * s, y); g.lineTo(X + 26 * s, y); g.moveTo(X, y - 10 * s); g.lineTo(X, y - 20 * s); g.stroke(); } } }
  /* heading tape */
  const hd = ((A.hdg * 180 / Math.PI) + 360) % 360; g.save(); g.beginPath(); g.rect(110 * s, 10 * s, N - 220 * s, 50 * s); g.clip();
  for (let d = Math.floor(hd / 5) * 5 - 30; d <= hd + 30; d += 5) { const x = c + (d - hd) * 6 * s; g.beginPath(); g.moveTo(x, 44 * s); g.lineTo(x, (d % 10 ? 50 : 54) * s); g.stroke(); if (d % 10 === 0) txt(String(((d % 360) + 360) % 360 / 10 | 0).padStart(2, '0'), x, 30 * s, 17); } g.restore();
  g.beginPath(); g.moveTo(c, 58 * s); g.lineTo(c - 7 * s, 66 * s); g.lineTo(c + 7 * s, 66 * s); g.closePath(); g.stroke();
  /* speed and height boxes, G, Mach-ish, selected weapon */
  const spd = Math.round(JF.vel.length() * jfPaceNow() * 1.94), alt = Math.round(ckAlt());
  g.strokeRect(14 * s, c - 18 * s, 92 * s, 36 * s); txt(String(spd), 60 * s, c, 24); g.strokeRect(N - 106 * s, c - 18 * s, 92 * s, 36 * s); txt(String(alt), N - 60 * s, c, 24);
  txt(`G ${(CK.g || 1).toFixed(1)}`, 30 * s, c + 60 * s, 17, 'left'); txt(({ gun: 'GUN', msl: 'MSL ' + (JF.ammo ? JF.ammo.msl : ''), bomb: 'BOMB ' + (JF.ammo ? JF.ammo.bomb : ''), rkt: 'RKT ' + (JF.ammo ? JF.ammo.rkt : '') })[JF.wsel] || '', N - 30 * s, c + 60 * s, 17, 'right');
  txt(`THR ${Math.round(JF.thr * 100)}`, 30 * s, c + 86 * s, 15, 'left'); if (JF.thr > .85) txt('AB', N - 30 * s, c + 86 * s, 17, 'right');
  if (alt < 150 && JF.ph === 'fly') txt('PULL UP', c, N - 70 * s, 30);
  H.t.needsUpdate = true;
}
/* ---------- the first-person mode ---------- */
const _ckQ = new THREE.Quaternion(), _ckY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), _ckX = new THREE.Quaternion(), _ckE = new THREE.Vector3(), _ckV = new THREE.Vector3();
function ckAttach() { // build the cockpit into the aircraft the first time first-person view is used
  const m = JF.m; if (!m || m.userData.ck) return m && m.userData.ck;
  const jet = JF.kind !== 'heli', ck = ckBuild(jet ? 'jet' : 'heli'), host = jet ? m : m.userData.hull;
  ck.eye = jet ? new THREE.Vector3(0, 1.2, 2.5) : new THREE.Vector3(0, .9, 2.68);
  ck.root.position.copy(ck.eye); host.add(ck.root); ck.host = host;
  /* hide the simple outside-view interior that the cockpit replaces (and, in the helicopter, the gunner we sit in) */
  const near = (o, x, y, z) => o.isMesh && Math.abs(o.position.x - x) < .02 && Math.abs(o.position.y - y) < .02 && Math.abs(o.position.z - z) < .02;
  ck.hide = []; host.children.forEach(o => { if (jet ? (near(o, 0, .82, 3.5) || near(o, 0, .92, 3.62) || (o.isMesh && o.geometry.type === 'TorusGeometry' && Math.abs(o.position.x) < .01 && Math.abs(o.position.y - .78) < .01 && o.position.z > 2.7)) : (near(o, 0, .78, 2.75) || near(o, 0, .76, 2.91) || near(o, 0, .44, 2.7) || near(o, 0, .58, 3.35) || (o.isMesh && o.geometry.type === 'TubeGeometry' && o.geometry.parameters.path.points[0].z > 2.65))) ck.hide.push(o); });
  /* the airframe skin is one closed surface: cut a box-shaped hole in it around the cockpit tub, so from the seat you
     see the cockpit instead of the inside of the fuselage */
  ck.box = jet ? [-.52, .52, .55, 1.7, 1.55, 3.42] : [-.5, .5, .25, 1.45, 2.05, 3.3];
  ck.planes = [0, 1, 2, 3, 4, 5].map(() => new THREE.Plane());
  ck.skins = jet ? (m.userData.skins || []) : [HELI_KIT.paint, HELI_KIT.paint2];
  m.userData.ck = ck; return ck;
}
function ckClip(ck, on) {
  renderer.localClippingEnabled = true;
  for (const mt of ck.skins) { mt.clippingPlanes = on ? ck.planes : null; mt.clipIntersection = true; mt.needsUpdate = true; }
}
function ckClipUpdate(ck) {
  const [x0, x1, y0, y1, z0, z1] = ck.box, M = ck.host.matrixWorld, N = [[1, 0, 0, -x1], [-1, 0, 0, x0], [0, 1, 0, -y1], [0, -1, 0, y0], [0, 0, 1, -z1], [0, 0, -1, z0]];
  N.forEach((n, i) => ck.planes[i].set(_ckV.set(n[0], n[1], n[2]), n[3]).applyMatrix4(M));
}
function ckSet(on) {
  if (!JF.on || !JF.m) return; JF.fp = on; const ck = on ? ckAttach() : JF.m.userData.ck;
  if (ck) { ck.root.visible = on; ck.hide.forEach(o => o.visible = !on); ckClip(ck, on); }
  const gm = JF.kind === 'heli' ? HELI_KIT && HELI_KIT.glass : JF.m.userData.glass; if (gm) { if (gm._op0 == null) gm._op0 = gm.opacity; gm.opacity = on ? Math.min(.14, gm._op0) : gm._op0; }
  camera.near = on ? .06 : CK.near0; camera.updateProjectionMatrix();
  document.body.classList.toggle('jfCock', on);
  jfMsg(on ? 'Cockpit view · C to leave' : 'Chase view', 1.2);
}
function ckToggleView() { if (!JF.on || JF.ph === 'crash') return; ckSet(!JF.fp); }
addEventListener('keydown', e => { if (!JF.on || e.repeat || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if (e.code === 'KeyC' || e.code === 'KeyV') { ckToggleView(); e.preventDefault(); } });
function ckTick(dt) {
  const ck = JF.m && JF.m.userData.ck; if (!JF.fp || !ck) { JF.pipX = JF.pipY = null; return; }
  if (JF.ph === 'crash') { ckSet(false); return; }
  CK.t += dt; const S = JF.inp || { p: 0, r: 0, y: 0, c: 0 }, A = ckAtt();
  /* camera at the pilot's eye, looking down the nose with the view tipped 9 degrees down so the panel shows */
  ck.root.updateWorldMatrix(true, false); ckClipUpdate(ck); ck.root.getWorldPosition(camera.position); ck.host.getWorldQuaternion(_ckQ);
  camera.quaternion.copy(_ckQ).multiply(_ckY).multiply(_ckX.setFromAxisAngle(_ckV.set(1, 0, 0), -.16)); camera.up.set(0, 1, 0).applyQuaternion(_ckQ);
  const fov = (JF.kind === 'heli' ? 72 : 74) * jfZoomF(); if (Math.abs(camera.fov - fov) > .05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  /* the sight line: straight out of the nose; the helicopter's gun follows it */
  _ckE.set(0, 0, 1).applyQuaternion(_ckQ); JF.camP.copy(camera.position); JF.camL.copy(camera.position).addScaledVector(_ckE, 250); JF.camUp.copy(camera.up);
  camera.updateMatrixWorld(true); const pv = JF.camL.clone().project(camera); JF.pipX = (pv.x + 1) / 2 * 100; JF.pipY = (1 - pv.y) / 2 * 100;
  /* controls move with the pilot's inputs */
  ck.stick.rotation.set(-S.p * .28, 0, S.r * .3); // pull back: the grip comes toward you; roll right: it leans to your right
  if (ck.thr) ck.thr.position.z = -.1 + JF.thr * .2; if (ck.col) ck.col.rotation.x = -.05 - S.c * .25;
  const pz = JF.kind === 'heli' ? .8 : .95; ck.ped[0].position.z = pz - S.y * .05; ck.ped[1].position.z = pz + S.y * .05; // left pedal forward to yaw left
  /* gauges */
  const Gg = ck.gauges, spd = JF.vel.length() * jfPaceNow() * 1.94, alt = ckAlt();
  CK.vy = lerp(CK.vy || 0, JF.vel.y * jfPaceNow() * 196.85 / 1000, Math.min(1, dt * 3)); // ft/min ×1000
  if (Gg.asi) Gg.asi.set(spd); if (Gg.asiH) Gg.asiH.set(spd);
  if (Gg.alt) { Gg.alt.set((alt / 100) % 10); Gg.alt.nd2.rotation.z = -((alt / 1000) % 10) / 10 * TAU; }
  if (Gg.vsi) Gg.vsi.set(CK.vy);
  const gl = JF.rate ? 1 + Math.abs(JF.rate.x) * spd / 120 : 1; CK.g = lerp(CK.g || 1, gl * Math.cos(A.roll) + (1 - Math.cos(A.roll)), Math.min(1, dt * 4)); if (Gg.g) Gg.g.set(CK.g);
  if (Gg.rpm) Gg.rpm.set(62 + JF.thr * 42 + Math.sin(CK.t * 7) * .3); if (Gg.nr) Gg.nr.set(JF.rs * 100 + Math.sin(CK.t * 5) * .4); if (Gg.tq) Gg.tq.set(clamp(JF.thr, 0, 1.2) * 100);
  CK.fuel = clamp((CK.fuel ?? 11) - dt * (.004 + JF.thr * JF.thr * .02), 2.5, 12); if (Gg.fuel) Gg.fuel.set(CK.fuel);
  if (Gg.adi) Gg.adi.ball.rotation.set(A.pitch, 0, A.roll, 'ZXY');
  if (Gg.hsi) Gg.hsi.card.rotation.z = A.hdg;
  for (const L of ck.lamps) { const on = !!L.on(); L.m.color.setHex(on ? L.col : 0x30281c); }
  /* screens refresh ten times a second, the head-up display twenty */
  CK.mfdT -= dt; if (CK.mfdT <= 0) { CK.mfdT = .1; for (const M of ck.mfd) ckMfdDraw(M, A); }
  CK.hudT = (CK.hudT || 0) - dt; if (ck.hud && CK.hudT <= 0) { CK.hudT = .05; ckHudDraw(ck.hud, A); }
}
CK.near0 = camera.near;
