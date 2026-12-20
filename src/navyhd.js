// ================= navy HD: the fittings kit, glass, markings and dressing for the sailable ships (V3) =================
/* Everything here is extra detail laid over the three hulls in navy.js: watertight doors, ladders, vents, deck gear, lights, aerials,
   liferafts, glazing and painted markings. The fittings share a handful of materials so the ship still merges into a few draw calls,
   and every one is flagged as a rail, so the guns' arc and line-of-fire checks ignore them. */
function nvK() {
  if (NV.K) return NV.K;
  const M = (c, o) => { const m = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: .6 }, o)); m.userData.rail = 1; return m; };
  const L = c => { const m = new THREE.MeshBasicMaterial({ color: c }); m.userData.rail = 1; return m; };
  const K = NV.K = {
    grey: M(0x8a9196, { roughness: .55, metalness: .2 }), dark: M(0x25282b, { roughness: .55, metalness: .5 }), steel: M(0xa6acb2, { roughness: .3, metalness: .85 }),
    black: M(0x0f1011, { roughness: .8 }), red: M(0xb3261e, { roughness: .5 }), orange: M(0xf0602a, { roughness: .5 }), white: M(0xf0f0ec, { roughness: .45 }),
    rope: M(0xb9a987, { roughness: 1 }), brass: M(0xb08d3c, { roughness: .35, metalness: .9 }), yellow: M(0xe2b93b, { roughness: .6 }), blue: M(0x1f4fa8, { roughness: .4 }),
    lens: L(0xfff3c8), redL: L(0xff3030), grnL: L(0x30ff60), whtL: L(0xffffff), bluL: L(0x3a7bff),
  };
  K.atlas = M(0xffffff, { map: nvAtlas(), roughness: .6, metalness: .1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  K.flag = M(0xffffff, { map: nvEnsignTex(), side: THREE.DoubleSide, roughness: .9 });
  K.glass = M(0xffffff, { map: nvGlassTex(), roughness: .06, metalness: .55, emissive: 0x0a141c });
  K.net = M(0xffffff, { map: nvNetTex(), alphaTest: .4, side: THREE.DoubleSide, roughness: .9 });
  K.cyl = new THREE.CylinderGeometry(.5, .5, 1, 16); K.sph = new THREE.SphereGeometry(.5, 18, 12); K.ring = new THREE.TorusGeometry(.5, .11, 8, 22); K.link = new THREE.TorusGeometry(.5, .16, 5, 10);
  K.disc = new THREE.CylinderGeometry(.5, .5, 1, 20);
  return K;
}
/* ---------- the fittings atlas: one 2048 px sheet of painted panels (doors, louvres, hatch lids, placards) ---------- */
const NV_AT = { door: [0, 0, 384, 768], vent: [384, 0, 384, 256], hatch: [768, 0, 384, 384], roller: [1152, 0, 896, 512], fire: [384, 256, 256, 256], jbox: [640, 256, 128, 256],
  plac: [384, 512, 384, 128], lock: [768, 384, 384, 256], name: [0, 768, 768, 192], eng: [0, 960, 384, 384], pad: [384, 960, 384, 384], tally: [768, 640, 384, 128] };
function nvAtlas() {
  return NV.at || (NV.at = (() => { const T = tex(2048, 2048, (c) => {
    c.fillStyle = '#868d92'; c.fillRect(0, 0, 2048, 2048);
    const cell = (k, fn) => { const [x, y, w, h] = NV_AT[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); fn(w, h); c.restore(); };
    const grain = (w, h, n, a) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.01, a)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 2.5), sh2rr(1, 2.5)); } };
    const rr = (x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    const bolt = (x, y, r = 5) => { c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x + 1, y + 1.5, r, 0, TAU); c.fill(); c.fillStyle = '#9aa0a5'; c.beginPath(); c.arc(x, y, r * .8, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x - r * .25, y - r * .25, r * .3, 0, TAU); c.fill(); };
    const weep = (x, y, l, wd, a = .5) => { const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(118,58,26,${a})`); g.addColorStop(1, 'rgba(118,58,26,0)'); c.fillStyle = g; c.fillRect(x - wd / 2, y, wd, l); };
    const hazard = (x, y, w, h, s = 22) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = '#e2b93b'; c.fillRect(x, y, w, h); c.fillStyle = '#17181a'; for (let i = -h; i < w + h; i += s * 2) { c.beginPath(); c.moveTo(x + i, y + h); c.lineTo(x + i + s, y + h); c.lineTo(x + i + s + h, y); c.lineTo(x + i + h, y); c.fill(); } c.restore(); };
    /* a watertight door: a rounded leaf in a heavy frame, eight dogs, a scuttle, hinges, a kick plate and its tally */
    cell('door', (w, h) => {
      c.fillStyle = '#7b8287'; c.fillRect(0, 0, w, h); grain(w, h, 5000, .05);
      c.fillStyle = '#5c6267'; rr(10, 10, w - 20, h - 20, 46); c.fill(); c.fillStyle = '#8f969b'; rr(22, 22, w - 44, h - 44, 38); c.fill();
      { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,.1)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = g; rr(22, 22, w - 44, h - 44, 38); c.fill(); }
      c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 4; rr(22, 22, w - 44, h - 44, 38); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; rr(27, 27, w - 54, h - 54, 34); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; rr(60, 60, w - 120, h - 120, 20); c.stroke(); // the pressed stiffening panel
      for (const [x, y, a] of [[40, 150, 0], [40, 384, 0], [40, 620, 0], [w - 40, 150, Math.PI], [w - 40, 384, Math.PI], [w - 40, 620, Math.PI], [w / 2, 38, Math.PI / 2], [w / 2, h - 38, -Math.PI / 2]]) { // dogs
        c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(-12, -9, 64, 22); c.fillStyle = '#3b3f43'; c.fillRect(-14, -12, 62, 20); c.fillStyle = '#6f757a'; c.fillRect(-14, -12, 62, 5); c.restore(); bolt(x, y, 8); weep(x, y + 10, sh2rr(40, 120), 6, .35); }
      for (const y of [120, h - 120]) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(2, y - 34, 40, 72); c.fillStyle = '#4a4f54'; c.fillRect(0, y - 36, 38, 68); bolt(14, y - 22, 5); bolt(14, y + 18, 5); } // hinges
      c.fillStyle = '#3f4449'; c.beginPath(); c.arc(w / 2, 200, 62, 0, TAU); c.fill(); c.fillStyle = '#9aa1a6'; c.beginPath(); c.arc(w / 2, 200, 54, 0, TAU); c.fill(); // scuttle
      { const g = c.createLinearGradient(0, 150, 0, 250); g.addColorStop(0, '#48667a'); g.addColorStop(.5, '#152632'); g.addColorStop(1, '#0c151c'); c.fillStyle = g; c.beginPath(); c.arc(w / 2, 200, 42, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(w / 2 - 14, 182, 14, 7, -.6, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) bolt(w / 2 + Math.cos(i / 8 * TAU) * 54, 200 + Math.sin(i / 8 * TAU) * 54, 4);
      c.fillStyle = '#f2f0e6'; c.fillRect(w / 2 - 70, 290, 140, 54); c.strokeStyle = '#17181a'; c.lineWidth = 3; c.strokeRect(w / 2 - 70, 290, 140, 54); c.fillStyle = '#17181a'; c.font = 'bold 22px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1-34-2-L', w / 2, 306); c.font = 'bold 16px Arial, sans-serif'; c.fillText('WT DOOR  Z', w / 2, 330);
      hazard(60, h - 118, w - 120, 34); c.fillStyle = 'rgba(40,36,30,.3)'; c.fillRect(60, h - 84, w - 120, 30); // kick plate, scuffed
      for (let i = 0; i < 60; i++) { c.strokeStyle = `rgba(${sh2R() < .5 ? '20,20,20' : '225,225,225'},${sh2rr(.06, .2)})`; c.lineWidth = sh2rr(1, 2.5); c.beginPath(); const x = sh2rr(40, w - 40), y = sh2rr(h * .45, h - 30); c.moveTo(x, y); c.lineTo(x + sh2rr(-30, 30), y + sh2rr(-10, 10)); c.stroke(); }
    });
    /* a louvred ventilation grille in a bolted frame */
    cell('vent', (w, h) => {
      c.fillStyle = '#7d848a'; c.fillRect(0, 0, w, h); c.fillStyle = '#565c61'; c.fillRect(8, 8, w - 16, h - 16); c.fillStyle = '#0e1012'; c.fillRect(26, 26, w - 52, h - 52);
      for (let y = 32; y < h - 34; y += 22) { const g = c.createLinearGradient(0, y, 0, y + 20); g.addColorStop(0, '#aab0b5'); g.addColorStop(.45, '#6e757a'); g.addColorStop(.55, '#23272a'); g.addColorStop(1, '#0e1012'); c.fillStyle = g; c.fillRect(28, y, w - 56, 20); }
      for (const x of [w * .33, w * .66]) { c.fillStyle = '#4a4f54'; c.fillRect(x - 4, 26, 8, h - 52); }
      for (const [x, y] of [[17, 17], [w - 17, 17], [17, h - 17], [w - 17, h - 17], [w / 2, 17], [w / 2, h - 17]]) bolt(x, y, 5);
      for (let i = 0; i < 8; i++) { const x = sh2rr(30, w - 30); const g = c.createLinearGradient(0, h - 26, 0, h); g.addColorStop(0, 'rgba(20,20,20,.4)'); g.addColorStop(1, 'rgba(20,20,20,0)'); c.fillStyle = g; c.fillRect(x, h - 26, sh2rr(3, 9), 26); }
      grain(w, h, 1500, .05);
    });
    /* a deck hatch lid: diamond tread, a rim, hinge lugs, a wheel boss and an escape marking */
    cell('hatch', (w, h) => {
      c.fillStyle = '#5b6166'; c.fillRect(0, 0, w, h); c.fillStyle = '#727a80'; rr(14, 14, w - 28, h - 28, 26); c.fill();
      c.save(); rr(26, 26, w - 52, h - 52, 18); c.clip(); c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3; for (let i = -h; i < w + h; i += 18) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } c.restore();
      c.strokeStyle = '#e2b93b'; c.lineWidth = 8; rr(20, 20, w - 40, h - 40, 22); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; rr(14, 14, w - 28, h - 28, 26); c.stroke();
      c.fillStyle = '#4a4f54'; c.beginPath(); c.arc(w / 2, h / 2, 46, 0, TAU); c.fill(); c.fillStyle = '#7d848a'; c.beginPath(); c.arc(w / 2, h / 2, 38, 0, TAU); c.fill(); bolt(w / 2, h / 2, 10);
      c.fillStyle = '#f2f0e6'; c.font = 'bold 26px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ESCAPE', w / 2, h - 66);
      for (const x of [w * .28, w * .72]) { c.fillStyle = '#3b3f43'; c.fillRect(x - 22, 4, 44, 26); bolt(x, 17, 6); }
      grain(w, h, 3000, .06);
    });
    /* the hangar's roller shutter: slats, side guides, a striped bottom bar and stencils */
    cell('roller', (w, h) => {
      c.fillStyle = '#6f767c'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h - 40; y += 26) { const g = c.createLinearGradient(0, y, 0, y + 26); g.addColorStop(0, '#9299a0'); g.addColorStop(.6, '#737a80'); g.addColorStop(.85, '#4e5459'); g.addColorStop(1, '#2c3033'); c.fillStyle = g; c.fillRect(0, y, w, 26); }
      hazard(0, h - 44, w, 44, 30); c.fillStyle = '#4a4f54'; c.fillRect(0, 0, 26, h); c.fillRect(w - 26, 0, 26, h);
      c.fillStyle = 'rgba(18,20,22,.75)'; c.font = 'bold 64px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BEWARE OF ROTORS', w / 2, 150); c.font = 'bold 40px Arial, sans-serif'; c.fillText('NO SMOKING  ·  FOD HAZARD', w / 2, 230);
      for (let i = 0; i < 40; i++) { const x = sh2rr(30, w - 30), y = sh2rr(0, h - 60), l = sh2rr(40, 200); const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(25,25,25,${sh2rr(.08, .2)})`); g.addColorStop(1, 'rgba(25,25,25,0)'); c.fillStyle = g; c.fillRect(x, y, sh2rr(3, 10), l); }
      grain(w, h, 6000, .05);
    });
    /* a fire station locker */
    cell('fire', (w, h) => {
      c.fillStyle = '#a6221b'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16); c.strokeStyle = 'rgba(255,255,255,.2)'; c.lineWidth = 2; c.strokeRect(14, 14, w - 28, h - 28);
      c.fillStyle = '#f4f2ea'; c.font = 'bold 54px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('FIRE', w / 2, 70); c.font = 'bold 26px Arial, sans-serif'; c.fillText('HOSE  ·  NOZZLE', w / 2, 118);
      c.strokeStyle = '#f4f2ea'; c.lineWidth = 9; c.beginPath(); c.arc(w / 2, 180, 34, 0, TAU); c.stroke(); c.beginPath(); c.arc(w / 2, 180, 16, 0, TAU); c.stroke();
      c.fillStyle = '#2a2d30'; c.fillRect(w - 34, h / 2 - 20, 16, 40); bolt(w - 26, h / 2, 5); grain(w, h, 1500, .07); weep(40, h - 60, 60, 5, .3);
    });
    /* an electrical junction box cover */
    cell('jbox', (w, h) => {
      c.fillStyle = '#7f868b'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 4; c.strokeRect(6, 6, w - 12, h - 12);
      for (const [x, y] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) bolt(x, y, 5);
      c.fillStyle = '#e2b93b'; c.fillRect(24, 60, w - 48, 60); c.fillStyle = '#17181a'; c.beginPath(); c.moveTo(w / 2, 68); c.lineTo(w / 2 + 22, 112); c.lineTo(w / 2 - 22, 112); c.fill(); c.fillStyle = '#e2b93b'; c.font = 'bold 26px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', w / 2, 98);
      c.fillStyle = '#17181a'; c.font = 'bold 15px Arial, sans-serif'; c.fillText('440 V', w / 2, 150); c.fillText('JB 2-41', w / 2, 174); grain(w, h, 600, .06);
    });
    /* a hazard placard */
    cell('plac', (w, h) => { hazard(0, 0, w, h, 18); c.fillStyle = '#e2b93b'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#17181a'; c.font = 'bold 40px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DANGER', w / 2, 46); c.font = 'bold 22px Arial, sans-serif'; c.fillText('RADIATION HAZARD ALOFT', w / 2, 88); });
    /* a deck locker lid */
    cell('lock', (w, h) => {
      c.fillStyle = '#80878d'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 5; c.strokeRect(6, 6, w - 12, h - 12);
      for (let x = 60; x < w - 30; x += 66) { const g = c.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fillRect(x - 10, 16, 20, h - 32); }
      c.fillStyle = 'rgba(18,20,22,.8)'; c.font = 'bold 34px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIFEJACKETS', w / 2, h / 2);
      for (const x of [70, w - 70]) { c.fillStyle = '#3b3f43'; c.fillRect(x - 16, h - 34, 32, 28); bolt(x, h - 20, 5); } grain(w, h, 2500, .06);
    });
    /* the ship's name board for the transom */
    cell('name', (w, h) => {
      c.fillStyle = '#1b1d20'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b08d3c'; c.lineWidth = 8; c.strokeRect(12, 12, w - 24, h - 24);
      c.font = 'bold 112px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(0,0,0,.6)'; c.fillText('REFORT', w / 2 + 4, h / 2 + 8); c.fillStyle = '#c9a54a'; c.fillText('REFORT', w / 2, h / 2 + 4);
      c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(20, 20, w - 40, 30); for (const [x, y] of [[26, 26], [w - 26, 26], [26, h - 26], [w - 26, h - 26]]) bolt(x, y, 6);
    });
    /* an engine-room hatch with a louvred intake, for the skiff's deck */
    cell('eng', (w, h) => {
      c.fillStyle = '#555b60'; c.fillRect(0, 0, w, h); c.fillStyle = '#6c7379'; rr(10, 10, w - 20, h - 20, 16); c.fill(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 4; rr(10, 10, w - 20, h - 20, 16); c.stroke();
      c.fillStyle = '#0e1012'; c.fillRect(60, 70, w - 120, 130); for (let y = 74; y < 196; y += 18) { const g = c.createLinearGradient(0, y, 0, y + 16); g.addColorStop(0, '#9aa0a5'); g.addColorStop(.5, '#5d6368'); g.addColorStop(1, '#101214'); c.fillStyle = g; c.fillRect(62, y, w - 124, 16); }
      for (const x of [80, w - 80]) { c.fillStyle = '#2f3336'; c.fillRect(x - 22, h - 70, 44, 40); bolt(x, h - 50, 7); }
      c.fillStyle = '#f2f0e6'; c.font = 'bold 24px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ENGINE', w / 2, 246); for (const x of [w * .25, w * .75]) { c.fillStyle = '#3b3f43'; c.fillRect(x - 20, 2, 40, 22); }
      grain(w, h, 3000, .07);
    });
    /* a square of deck with a fuel filler and a flush ring */
    cell('pad', (w, h) => { c.fillStyle = '#5f666b'; c.fillRect(0, 0, w, h); grain(w, h, 3000, .07); c.strokeStyle = '#b3261e'; c.lineWidth = 10; c.beginPath(); c.arc(w / 2, h / 2, 120, 0, TAU); c.stroke(); c.fillStyle = '#9aa0a5'; c.beginPath(); c.arc(w / 2, h / 2, 70, 0, TAU); c.fill(); c.fillStyle = '#3b3f43'; c.beginPath(); c.arc(w / 2, h / 2, 50, 0, TAU); c.fill(); for (let i = 0; i < 6; i++) bolt(w / 2 + Math.cos(i / 6 * TAU) * 60, h / 2 + Math.sin(i / 6 * TAU) * 60, 6); c.fillStyle = '#f2f0e6'; c.font = 'bold 30px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('DIESEL', w / 2, h - 40); });
    /* a small white tally plate */
    cell('tally', (w, h) => { c.fillStyle = '#f2f0e6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#17181a'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#b3261e'; c.font = 'bold 44px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIFERAFT', w / 2, 44); c.fillStyle = '#17181a'; c.font = 'bold 26px Arial, sans-serif'; c.fillText('25 PERSON  ·  SOLAS', w / 2, 94); });
  }, 1, 1); T.anisotropy = 8; return T; })());
}
/* bridge glass: the sky and sea mirrored in tinted glass, with a glare band, dried salt and the sweep of a wiper */
function nvGlassTex() {
  return NV.glT || (NV.glT = (() => { const T = tex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fa3ba'); g.addColorStop(.28, '#46677d'); g.addColorStop(.5, '#1a2c3a'); g.addColorStop(.56, '#243c48'); g.addColorStop(1, '#0a1218'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) { const x = sh2R() * w, wd = sh2rr(30, 110); c.fillStyle = `rgba(255,255,255,${sh2rr(.04, .1)})`; c.beginPath(); c.moveTo(x, h); c.lineTo(x + wd, h); c.lineTo(x + wd + h * .6, 0); c.lineTo(x + h * .6, 0); c.fill(); } // glare
    for (let i = 0; i < 9; i++) { const x = sh2R() * w, y = sh2rr(.02, .25) * h, r = sh2rr(40, 120), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.16)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } // clouds
    c.fillStyle = 'rgba(6,10,14,.5)'; for (let i = 0; i < 7; i++) { const x = sh2R() * w; c.fillRect(x, h * sh2rr(.72, .82), sh2rr(40, 120), h * .3); } // the dark shapes of consoles inside
    for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(235,240,240,${sh2rr(.03, .12)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 2.5), sh2rr(1, 2.5)); } // salt
    for (let i = 0; i < 40; i++) { const x = sh2R() * w, y = sh2R() * h * .6, l = sh2rr(20, 120); const q = c.createLinearGradient(0, y, 0, y + l); q.addColorStop(0, 'rgba(235,240,240,.1)'); q.addColorStop(1, 'rgba(235,240,240,0)'); c.fillStyle = q; c.fillRect(x, y, 2, l); } // runs
  }, 1, 1); T.anisotropy = 8; return T; })());
}
function nvNetTex() { return NV.netT || (NV.netT = (() => { const T = tex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#2c2f31'; c.lineWidth = 5; for (let i = -h; i <= w + h; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke(); c.beginPath(); c.moveTo(i + h, 0); c.lineTo(i, h); c.stroke(); } }, 1, 1); T.anisotropy = 8; return T; })()); }
function nvEnsignTex() {
  return NV.enT || (NV.enT = tex(512, 256, (c, w, h) => {
    c.fillStyle = '#f4f2ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8202f'; c.fillRect(w / 2 - 16, 0, 32, h); c.fillRect(0, h / 2 - 16, w, 32);
    const cw = w / 2 - 16, ch = h / 2 - 16; c.save(); c.beginPath(); c.rect(0, 0, cw, ch); c.clip(); c.fillStyle = '#1c2f6e'; c.fillRect(0, 0, cw, ch);
    c.strokeStyle = '#f4f2ea'; c.lineWidth = 22; c.beginPath(); c.moveTo(0, 0); c.lineTo(cw, ch); c.moveTo(cw, 0); c.lineTo(0, ch); c.stroke(); c.strokeStyle = '#c8202f'; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 0); c.lineTo(cw, ch); c.moveTo(cw, 0); c.lineTo(0, ch); c.stroke();
    c.fillStyle = '#f4f2ea'; c.fillRect(cw / 2 - 18, 0, 36, ch); c.fillRect(0, ch / 2 - 18, cw, 36); c.fillStyle = '#c8202f'; c.fillRect(cw / 2 - 10, 0, 20, ch); c.fillRect(0, ch / 2 - 10, cw, 20); c.restore();
    for (let i = 0; i < 16; i++) { const x = i / 16 * w, g = c.createLinearGradient(x, 0, x + w / 16, 0); g.addColorStop(0, 'rgba(0,0,0,.1)'); g.addColorStop(.5, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.1)'); c.fillStyle = g; c.fillRect(x, 0, w / 16, h); }
  }, 1, 1));
}
/* the pennant number, painted big on the bow in black with paint worn thin in places */
function nvPennant(txt) {
  const w = 1024, h = 320, t = tex(w, h, (c) => { c.clearRect(0, 0, w, h); c.fillStyle = '#131518'; c.font = `bold ${h * .86}px "Arial Narrow", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 8, w * .96);
    c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${sh2rr(.15, .6)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 5), sh2rr(1, 3)); }
    for (let i = 0; i < 30; i++) { const x = sh2R() * w, y = sh2R() * h, l = sh2rr(30, 140), g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, sh2rr(2, 7), l); } c.globalCompositeOperation = 'source-over'; });
  t.anisotropy = 8; return new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
}
/* ---------- placing things: rays onto the plating, and a frame standing on the wall where they land ---------- */
const _nvhRc = new THREE.Raycaster();
function nvWalls(root) { root.updateMatrixWorld(true); const W = []; root.traverse(o => { const u = o.isMesh && !Array.isArray(o.material) && o.material.userData; if (u && u.tri === NV_TRI && !u.bulwark && !u.hull && !u.deck) W.push(o); }); return W; }
function nvHit(W, x, y, z, dx, dy, dz, far = 60) { _nvhRc.set(new THREE.Vector3(x, y, z), new THREE.Vector3(dx, dy, dz).normalize()); _nvhRc.far = far; const h = _nvhRc.intersectObjects(W, false)[0]; if (!h || !h.face) return null; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(_nvhRc.ray.direction) > 0) n.negate(); return { p: h.point.clone(), n }; }
function nvAt(root, hit) { const g = new THREE.Group(); root.add(g); g.position.copy(hit.p); g.lookAt(hit.p.clone().add(hit.n)); return g; } // local z out of the wall, y up, x along it
function nvDec(par, cell, w, h, x = 0, y = 0, z = .02, rx = 0, rz = 0) {
  const [cx, cy, cw, ch] = NV_AT[cell], g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (cx + 2 + uv.getX(i) * (cw - 4)) / 2048, 1 - (cy + ch - 2 - uv.getY(i) * (ch - 4)) / 2048);
  const m = new THREE.Mesh(g, nvK().atlas); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.receiveShadow = true; par.add(m); return m;
}
const nvB = (m, par, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => mesh(G.box, m, x, y, z, sx, sy, sz, rx, ry, rz, par);
const nvC = (m, par, x, y, z, r, h, rx = 0, ry = 0, rz = 0) => mesh(nvK().cyl, m, x, y, z, r * 2, h, r * 2, rx, ry, rz, par);
/* ---------- wall fittings (built in the wall's frame: z out, y up) ---------- */
function nvfDoor(g, s = 1) { const K = nvK(); g.scale.setScalar(s);
  nvDec(g, 'door', .92, 1.9, 0, 0, .035);
  for (const x of [-.49, .49]) nvB(K.grey, g, x, 0, .04, .07, 2.02, .09); for (const y of [-.99, .99]) nvB(K.grey, g, 0, y, .04, 1.05, .07, .09); // the coaming
  for (const y of [-.62, .62]) { nvB(K.dark, g, -.52, y, .07, .1, .18, .1); nvC(K.steel, g, -.52, y, .12, .025, .22); } // hinges and pins
  for (const [x, y, a] of [[-.4, .55, 0], [-.4, 0, 0], [-.4, -.58, 0], [.4, .55, 0], [.4, 0, 0], [.4, -.58, 0], [0, .9, Math.PI / 2], [0, -.9, Math.PI / 2]]) nvB(K.dark, g, x, y, .075, .15, .045, .04, 0, 0, a + (x > 0 ? .5 : -.5)); // dog levers
  const wz = .12; mesh(K.ring, K.steel, .12, -.12, wz, .26, .26, .2, 0, 0, 0, g); nvC(K.dark, g, .12, -.12, .08, .03, .1, Math.PI / 2); for (let k = 0; k < 3; k++) nvB(K.steel, g, .12, -.12, wz, .24, .02, .02, 0, 0, k * Math.PI / 3); // the handwheel
  nvB(K.dark, g, 0, -1.06, .16, 1.1, .04, .3); nvB(K.grey, g, 0, 1.07, .07, 1.12, .03, .14, .3); // sill step, drip rail
}
function nvfLadder(g, h) { const K = nvK(); for (const x of [-.2, .2]) { nvC(K.steel, g, x, 0, .15, .022, h); for (let y = -h / 2 + .15; y < h / 2; y += 1.1) nvB(K.steel, g, x, y, .075, .03, .03, .15); } for (let y = -h / 2 + .18; y < h / 2 - .05; y += .28) nvC(K.steel, g, 0, y, .15, .016, .4, 0, 0, Math.PI / 2); }
function nvfRail(g, w) { const K = nvK(); nvC(K.steel, g, 0, 0, .1, .02, w, 0, 0, Math.PI / 2); for (let x = -w / 2 + .08; x <= w / 2; x += Math.max(.5, (w - .16) / Math.max(1, Math.round(w / .9)))) nvB(K.steel, g, x, 0, .05, .025, .025, .1); }
function nvfBuoy(g) { const K = nvK(); mesh(K.ring, K.orange, 0, 0, .1, .62, .62, .62, 0, 0, 0, g); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; nvB(K.white, g, Math.cos(a) * .31, Math.sin(a) * .31, .1, .17, .11, .16, 0, 0, a + Math.PI / 2); }
  nvB(K.dark, g, 0, .33, .04, .12, .06, .08); nvB(K.dark, g, 0, -.33, .04, .3, .05, .08); nvC(K.white, g, .46, -.1, .09, .05, .3); nvC(K.orange, g, .46, .08, .09, .055, .07); }
function nvfFire(g) { const K = nvK(); nvB(K.red, g, 0, 0, .09, .5, .6, .18); nvDec(g, 'fire', .46, .56, 0, 0, .185); nvC(K.brass, g, -.12, -.4, .08, .035, .2); nvC(K.red, g, .12, -.42, .08, .05, .16); mesh(K.ring, K.red, .12, -.33, .1, .16, .16, .1, Math.PI / 2, 0, 0, g); }
function nvfVent(g, w = .75, h = .5) { const K = nvK(); nvDec(g, 'vent', w, h, 0, 0, .03); for (const x of [-w / 2, w / 2]) nvB(K.grey, g, x, 0, .03, .04, h + .04, .06); for (const y of [-h / 2, h / 2]) nvB(K.grey, g, 0, y, .03, w + .04, .04, .06); nvB(K.grey, g, 0, h / 2 + .04, .07, w + .1, .025, .16, .35); }
function nvfJbox(g) { const K = nvK(); nvB(K.grey, g, 0, 0, .06, .2, .38, .12); nvDec(g, 'jbox', .18, .36, 0, 0, .125); nvC(K.dark, g, .05, -.8, .04, .018, 1.24); nvC(K.dark, g, -.04, -.8, .04, .014, 1.24); for (const y of [-.5, -1.1]) nvB(K.steel, g, 0, y, .03, .16, .03, .06); nvC(K.dark, g, 0, -.2, .06, .03, .06); }
function nvfFlood(g) { const K = nvK(); nvB(K.dark, g, 0, 0, .06, .06, .06, .14); nvB(K.dark, g, 0, -.02, .2, .3, .2, .14, .5); nvB(K.lens, g, 0, -.065, .262, .25, .15, .012, .5); nvB(K.dark, g, 0, .1, .22, .34, .02, .2, .5); }
function nvfPipe(g, len) { const K = nvK(); nvC(K.red, g, 0, 0, .09, .04, len, 0, 0, Math.PI / 2); for (let x = -len / 2 + .3; x < len / 2; x += 1.3) { nvB(K.dark, g, x, 0, .05, .05, .12, .1); nvC(K.red, g, x + .5, 0, .09, .055, .05, 0, 0, Math.PI / 2); }
  nvC(K.red, g, len * .22, .1, .09, .03, .2); mesh(K.ring, K.red, len * .22, .22, .09, .18, .18, .12, Math.PI / 2, 0, 0, g); nvC(K.brass, g, -len * .3, 0, .16, .045, .14, Math.PI / 2); nvC(K.red, g, -len * .3, 0, .245, .055, .04, Math.PI / 2); }
function nvfNav(g, lens) { const K = nvK(); nvB(K.black, g, 0, 0, .02, .22, .2, .03); nvB(K.black, g, 0, -.1, .09, .22, .02, .16); nvB(K.black, g, 0, .1, .09, .22, .02, .16); nvC(K.dark, g, 0, -.06, .1, .04, .05); mesh(K.sph, lens, 0, 0, .1, .1, .13, .1, 0, 0, 0, g); }
/* ---------- deck fittings ---------- */
function nvdBitts(root, x, y, z, s = 1, ry = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g);
  nvB(K.dark, g, 0, .03, 0, 1.15, .06, .44); for (const k of [-.32, .32]) { nvC(K.dark, g, k, .28, 0, .1, .46); nvC(K.dark, g, k, .53, 0, .14, .05); nvC(K.dark, g, k, .08, 0, .14, .06); } nvC(K.dark, g, 0, .34, 0, .035, .98, 0, 0, Math.PI / 2); return g; }
function nvdCleat(root, x, y, z, ry = 0, s = 1) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); nvB(K.steel, g, 0, .015, 0, .34, .03, .1); for (const k of [-.08, .08]) nvC(K.steel, g, k, .06, 0, .025, .1); nvC(K.steel, g, 0, .12, 0, .025, .42, 0, 0, Math.PI / 2); for (const k of [-.21, .21]) mesh(K.sph, K.steel, k, .12, 0, .06, .06, .06, 0, 0, 0, g); }
function nvdChock(root, x, y, z, ry = 0, s = 1) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); NV.chG = NV.chG || new THREE.TorusGeometry(.2, .06, 8, 14, Math.PI); mesh(NV.chG, K.dark, 0, .06, 0, 1, 1, 1, 0, 0, 0, g); nvB(K.dark, g, 0, .03, 0, .56, .06, .16); for (const k of [-.2, .2]) nvC(K.steel, g, k, .13, 0, .05, .16); }
function nvdCapstan(root, x, y, z, s = 1) { const K = nvK(); NV.capG = NV.capG || new THREE.LatheGeometry([[.42, 0], [.42, .05], [.3, .07], [.3, .13], [.2, .18], [.16, .38], [.2, .56], [.3, .62], [.31, .7], [.12, .74], [0, .74]].map(p => new THREE.Vector2(p[0], p[1])), 24);
  const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); root.add(g); mesh(NV.capG, K.dark, 0, 0, 0, 1, 1, 1, 0, 0, 0, g); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; nvB(K.dark, g, Math.cos(a) * .2, .38, Math.sin(a) * .2, .05, .4, .03, 0, -a, 0); } nvC(K.brass, g, 0, .75, 0, .1, .02); return g; }
function nvdChain(root, pts, s = 1) { const K = nvK(), V = pts.map(p => new THREE.Vector3(...p)); let n = 0;
  for (let i = 0; i < V.length - 1; i++) { const a = V[i], b = V[i + 1], d = a.distanceTo(b), cnt = Math.max(1, Math.round(d / (.2 * s))); for (let k = 0; k < cnt; k++) { const g = new THREE.Group(); root.add(g); g.position.copy(a).lerp(b, (k + .5) / cnt); g.lookAt(b.x, b.y + (b.y - a.y) * 0, b.z); mesh(K.link, K.dark, 0, 0, 0, .15 * s, .09 * s, .15 * s, 0, Math.PI / 2, (n++ % 2) * Math.PI / 2, g); } } }
function nvdMush(root, x, y, z, s = 1) { const K = nvK(); NV.muG = NV.muG || new THREE.LatheGeometry([[.12, .38], [.14, .42], [.27, .42], [.28, .5], [.2, .6], [0, .64]].map(p => new THREE.Vector2(p[0], p[1])), 20); const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); root.add(g); nvC(K.grey, g, 0, .21, 0, .11, .42); nvC(K.grey, g, 0, .03, 0, .16, .06); mesh(NV.muG, K.grey, 0, 0, 0, 1, 1, 1, 0, 0, 0, g); mesh(K.ring, K.grey, 0, .66, 0, .14, .14, .1, Math.PI / 2, 0, 0, g); }
function nvdGoose(root, x, y, z, ry = 0, s = 1) { const K = nvK(); NV.goG = NV.goG || new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, .5, 0], [0, .68, .1], [0, .66, .28], [0, .5, .34]].map(p => new THREE.Vector3(...p))), 16, .075, 10, false); const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); mesh(NV.goG, K.grey, 0, 0, 0, 1, 1, 1, 0, 0, 0, g); nvC(K.grey, g, 0, .03, 0, .12, .06); nvC(K.dark, g, 0, .47, .34, .085, .04); }
function nvdHatch(root, x, y, z, w = .8, ry = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g); nvB(K.grey, g, 0, .11, 0, w, .22, w); nvB(K.grey, g, 0, .245, 0, w + .07, .05, w + .07); nvDec(g, 'hatch', w, w, 0, .275, 0, -Math.PI / 2);
  mesh(K.ring, K.steel, 0, .33, 0, .26, .26, .18, Math.PI / 2, 0, 0, g); nvC(K.steel, g, 0, .3, 0, .025, .08); for (const k of [-w * .25, w * .25]) { nvB(K.dark, g, k, .2, -w / 2 - .04, .1, .14, .08); nvB(K.dark, g, k, .2, w / 2 + .03, .05, .1, .05, 0, 0, .4); } }
function nvdLocker(root, x, y, z, w, h, d, ry = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g); nvB(K.grey, g, 0, h / 2 + .04, 0, w, h, d); nvB(K.grey, g, 0, h + .06, 0, w + .05, .04, d + .05); nvDec(g, 'lock', w, d, 0, h + .083, 0, -Math.PI / 2);
  for (const k of [-w * .3, w * .3]) { nvB(K.steel, g, k, h * .85, d / 2 + .015, .07, .12, .03); nvB(K.dark, g, k, .02, 0, .08, .04, d); } for (const k of [-1, 1]) nvC(K.steel, g, k * (w / 2 + .02), h * .6, 0, .015, d * .5, Math.PI / 2); }
function nvdHydrant(root, x, y, z, ry = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g); nvC(K.red, g, 0, .35, 0, .07, .7); nvC(K.red, g, 0, .03, 0, .12, .06); for (const k of [-1, 1]) { nvC(K.red, g, k * .12, .5, 0, .05, .16, 0, 0, Math.PI / 2); nvC(K.brass, g, k * .21, .5, 0, .058, .04, 0, 0, Math.PI / 2); } mesh(K.ring, K.red, 0, .76, 0, .22, .22, .14, Math.PI / 2, 0, 0, g); nvC(K.red, g, 0, .72, 0, .02, .1); }
function nvdReel(root, x, y, z, ry = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; root.add(g); for (const k of [-.13, .13]) { nvC(K.red, g, k, .5, 0, .34, .025, 0, 0, Math.PI / 2); nvB(K.dark, g, k * 1.3, .25, 0, .04, .5, .3); } nvC(K.rope, g, 0, .5, 0, .25, .22, 0, 0, Math.PI / 2); nvC(K.brass, g, 0, .5, .26, .03, .2, Math.PI / 2); nvB(K.dark, g, 0, .02, 0, .42, .04, .36); }
function nvdWhip(root, x, y, z, h, rx = 0, rz = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(rx, 0, rz); root.add(g); nvC(K.dark, g, 0, .07, 0, .05, .14); nvC(K.steel, g, 0, .2, 0, .026, .14); const m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .02, h, 6), K.black); m.position.y = .27 + h / 2; g.add(m); }
function nvdRaft(root, x, y, z, ry = 0, s = 1, tilt = 0) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, ry, 0); g.scale.setScalar(s); root.add(g); const c = new THREE.Group(); c.position.y = .52; c.rotation.x = tilt; g.add(c);
  nvC(K.white, c, 0, 0, 0, .32, 1.0, 0, 0, Math.PI / 2); for (const k of [-1, 1]) mesh(K.sph, K.white, k * .5, 0, 0, .3, .64, .64, 0, 0, 0, c); nvC(K.dark, c, 0, 0, 0, .335, .05, 0, 0, Math.PI / 2); for (const k of [-.3, .3]) nvC(K.black, c, k, 0, 0, .328, .05, 0, 0, Math.PI / 2);
  nvDec(c, 'tally', .42, .14, .0, .06, .33); nvB(K.yellow, c, .16, -.24, .26, .1, .07, .07); // tally plate, hydrostatic release
  for (const k of [-.33, .33]) { nvB(K.steel, g, k, .2, 0, .07, .28, .62); nvB(K.steel, g, k, .03, 0, .1, .06, .7); } for (const k of [-.27, .27]) nvB(K.steel, g, 0, .08, k, .76, .04, .05); return g; }
function nvdDome(root, x, y, z, r) { const K = nvK(); nvC(K.grey, root, x, y + r * .45, z, r * .42, r * .9); nvC(K.grey, root, x, y + .03, z, r * .6, .06); nvC(K.dark, root, x, y + r * .92, z, r * .72, .06); mesh(K.sph, K.white, x, y + r * 1.75, z, r * 2, r * 2, r * 2, 0, 0, 0, root); }
function nvdDecoy(root, x, y, z, ry = 0, s = 1) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); nvB(K.grey, g, 0, .08, 0, .9, .16, .8); nvC(K.dark, g, 0, .2, 0, .3, .1);
  for (const kx of [-.24, 0, .24]) for (const ky of [0, .24]) { const t = new THREE.Group(); t.position.set(kx, .42 + ky, -.05 - ky * .5); t.rotation.x = -.75; g.add(t); nvC(K.grey, t, 0, 0, 0, .095, 1.0, Math.PI / 2); nvC(K.red, t, 0, 0, .5, .1, .04, Math.PI / 2); nvC(K.dark, t, 0, 0, -.5, .1, .06, Math.PI / 2); } nvB(K.grey, g, 0, .34, -.32, .8, .5, .06); }
function nvdSearch(root, x, y, z, ry = 0, s = 1) { const K = nvK(), g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); nvC(K.grey, g, 0, .25, 0, .06, .5); nvC(K.grey, g, 0, .02, 0, .12, .04); for (const k of [-.24, .24]) nvB(K.grey, g, k, .66, 0, .03, .36, .06); nvB(K.grey, g, 0, .5, 0, .5, .04, .06);
  nvC(K.dark, g, 0, .72, 0, .2, .34, Math.PI / 2); nvC(K.steel, g, 0, .72, .17, .215, .03, Math.PI / 2); mesh(nvK().disc, K.lens, 0, .72, .19, .37, .01, .37, Math.PI / 2, 0, 0, g); nvB(K.dark, g, 0, .72, -.24, .06, .04, .16); }
function nvdEnsign(root, x, y, z, h, fw, staff = true) { const K = nvK(); if (staff) { nvC(K.steel, root, x, y + h / 2, z, .028, h); nvC(K.dark, root, x, y + .05, z, .07, .1); } mesh(K.sph, K.brass, x, y + h + .04, z, .1, .1, .1, 0, 0, 0, root);
  const g = new THREE.PlaneGeometry(fw, fw * .5, 14, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / fw + .5; p.setZ(i, Math.sin(u * 7) * .07 * fw * u); p.setY(i, p.getY(i) - u * u * fw * .08); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, K.flag); m.position.set(x, y + h - fw * .27, z - fw / 2 - .03); m.rotation.y = Math.PI / 2; root.add(m); }
function nvdCoil(root, x, y, z, r) { const K = nvK(); for (let k = 0; k < 3; k++) mesh(K.ring, K.rope, x, y + .05 + k * .075, z, r * 2 * (1 - k * .14), r * 2 * (1 - k * .14), r * 1.5, Math.PI / 2, 0, 0, root); }
function nvdFender(root, x, y, z, top, s = 1) { const K = nvK(); nvC(K.white, root, x, y, z, .13 * s, .5 * s); for (const k of [-1, 1]) mesh(K.sph, K.white, x, y + k * .25 * s, z, .26 * s, .2 * s, .26 * s, 0, 0, 0, root); nvC(K.blue, root, x, y + .3 * s, z, .07 * s, .12 * s); nvC(K.rope, root, x, (y + .36 * s + top) / 2, z, .012, Math.max(.05, top - y - .36 * s)); }
function nvdDavit(root, x, y, z, ry = 0, s = 1) { const K = nvK(); NV.dvG = NV.dvG || new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, 1.5, 0], [.25, 2.05, 0], [.8, 2.25, 0], [1.3, 2.2, 0]].map(p => new THREE.Vector3(...p))), 20, .075, 10, false);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); mesh(NV.dvG, K.grey, 0, 0, 0, 1, 1, 1, 0, 0, 0, g); nvC(K.grey, g, 0, .05, 0, .16, .1); nvB(K.dark, g, 1.3, 2.08, 0, .1, .2, .08); nvC(K.black, g, 1.3, 1.6, 0, .012, .8); nvB(K.yellow, g, 1.3, 1.16, 0, .08, .1, .04); nvB(K.dark, g, .12, .8, 0, .22, .3, .2); }
/* a safety net panel hung outboard of a deck edge between two points, sloping up and out */
function nvdNet(root, a, b, out, w = 1.1) { const K = nvK(), len = Math.hypot(b[0] - a[0], b[2] - a[2]), g = new THREE.BufferGeometry(), o = [out[0] * w, .3, out[2] * w];
  g.setAttribute('position', new THREE.Float32BufferAttribute([a[0], a[1], a[2], b[0], b[1], b[2], a[0] + o[0], a[1] + o[1], a[2] + o[2], b[0] + o[0], b[1] + o[1], b[2] + o[2]], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, len * 1.6, 0, 0, w * 1.6, len * 1.6, w * 1.6], 2)); g.setIndex([0, 1, 2, 2, 1, 3]); g.computeVertexNormals();
  const m = new THREE.Mesh(g, K.net); m.userData.noTri = true; root.add(m);
  const A = new THREE.Vector3(a[0] + o[0], a[1] + o[1], a[2] + o[2]), Bv = new THREE.Vector3(b[0] + o[0], b[1] + o[1], b[2] + o[2]); root.add(tubeAlong(new THREE.LineCurve3(A, Bv), .03, K.dark, 1, 6));
  for (const [p, q] of [[a, A], [b, Bv]]) root.add(tubeAlong(new THREE.LineCurve3(new THREE.Vector3(...p), q), .03, K.dark, 1, 6)); }
/* ---------- glazing: separate panes in a frame with gaskets, and for a bridge front, wipers and a visor ---------- */
function nvWindowBand(root, x, y, z, w, h, ry, rx, glass, frame, n, opt = {}) {
  const K = nvK(), p = new THREE.Group(); p.position.set(x, y, z); p.rotation.set(rx, ry, 0, 'YXZ'); root.add(p); const pw = w / n, u0 = sh2R() * .5;
  nvB(K.black, p, 0, 0, 0, w + .06, h + .06, .012);
  for (let i = 0; i < n; i++) { const g = new THREE.PlaneGeometry(pw - .09, h - .1), uv = g.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, u0 + (i + uv.getX(k)) / n * .5, .06 + uv.getY(k) * .9); const m = new THREE.Mesh(g, K.glass); m.position.set(-w / 2 + (i + .5) * pw, 0, .012); p.add(m);
    if (opt.wipe) { const a = new THREE.Group(); a.position.set(-w / 2 + (i + .5) * pw, -h / 2 + .04, .03); a.rotation.z = (i % 2 ? -1 : 1) * .55; p.add(a); nvB(K.black, a, 0, h * .3, 0, .018, h * .6, .012); nvB(K.black, a, 0, h * .5, .004, .025, h * .42, .02, 0, 0, -.25 * (i % 2 ? -1 : 1)); nvC(K.dark, a, 0, 0, 0, .025, .03, Math.PI / 2); } }
  for (let i = 0; i <= n; i++) nvB(K.dark, p, -w / 2 + i * pw, 0, .02, .065, h + .08, .05); for (const k of [-1, 1]) nvB(K.dark, p, 0, k * (h / 2 + .01), .02, w + .1, .065, .05);
  if (opt.visor) nvB(K.grey, p, 0, h / 2 + .1, .14, w + .3, .035, .32, .25);
  return p;
}
function nvFlightTex() { // the flight deck: dark non-slip with the landing circle, line-up line, harpoon grid, edge markings, tyre marks and stains
  return NV.flT || (NV.flT = (() => { const T = tex(2048, 2048, (c, w, h) => {
    c.fillStyle = '#3a3e42'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 200000; i++) { c.fillStyle = `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.02, .07)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(1, 2), sh2rr(1, 2)); }
    for (let i = 0; i < 60; i++) { const x = sh2R() * w, y = sh2R() * h, r = sh2rr(60, 260), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${sh2R() < .5 ? '255,255,255' : '0,0,0'},${sh2rr(.03, .07)})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); }
    c.fillStyle = 'rgba(0,0,0,.35)'; for (let x = 0; x <= w; x += w / 4) c.fillRect(x - 2, 0, 4, h); for (let y = 0; y <= h; y += h / 5) c.fillRect(0, y - 2, w, 4);
    const W = '#e6e2cf', Y = '#e0c23e';
    c.strokeStyle = W; c.lineWidth = 34; c.beginPath(); c.arc(w / 2, h * .48, w * .3, 0, TAU); c.stroke(); c.lineWidth = 22; c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2, h - 40); c.stroke();
    c.strokeStyle = Y; c.lineWidth = 20; c.beginPath(); c.moveTo(w * .2, h * .48); c.lineTo(w * .8, h * .48); c.stroke(); c.strokeStyle = W; c.lineWidth = 22; c.strokeRect(40, 40, w - 80, h - 80);
    c.fillStyle = '#2a2d30'; c.beginPath(); c.arc(w / 2, h * .48, 110, 0, TAU); c.fill(); c.strokeStyle = '#8a9095'; c.lineWidth = 5; for (let k = -90; k <= 90; k += 30) { c.beginPath(); c.moveTo(w / 2 + k, h * .48 - 100); c.lineTo(w / 2 + k, h * .48 + 100); c.stroke(); c.beginPath(); c.moveTo(w / 2 - 100, h * .48 + k); c.lineTo(w / 2 + 100, h * .48 + k); c.stroke(); } // the harpoon grid
    c.save(); c.translate(w / 2, h * .13); c.rotate(Math.PI); c.fillStyle = W; c.font = 'bold 190px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('D 91', 0, 0); c.restore(); // read from astern, as a pilot sees it on the approach
    for (let i = 0; i < 24; i++) { c.strokeStyle = `rgba(10,10,10,${sh2rr(.12, .3)})`; c.lineWidth = sh2rr(14, 26); c.beginPath(); const x = w / 2 + sh2rr(-260, 260), y = h * .48 + sh2rr(-200, 200); c.moveTo(x, y); c.quadraticCurveTo(x + sh2rr(-60, 60), y + sh2rr(60, 160), x + sh2rr(-90, 90), y + sh2rr(160, 420)); c.stroke(); } // tyre marks
    for (let i = 0; i < 50; i++) { c.fillStyle = `rgba(25,20,15,${sh2rr(.08, .22)})`; c.beginPath(); c.ellipse(sh2R() * w, sh2R() * h, sh2rr(20, 110), sh2rr(10, 50), sh2R() * 3, 0, TAU); c.fill(); } // oil and hydraulic stains
    c.globalCompositeOperation = 'destination-over'; c.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(58,62,66,${sh2rr(.3, .8)})`; c.fillRect(sh2R() * w, sh2R() * h, sh2rr(2, 9), sh2rr(1, 4)); } // paint chipped off the markings
  }, 1, 1); T.anisotropy = 8; return T; })());
}
/* ---------- dressing each ship ---------- */
function nvDressSkiff(o) {
  const { root, hl, L, B, cz, cy, cw, cd, az } = o, K = nvK(), W = nvWalls(root), side = (s, y, z) => nvHit(W, s * 20, y, z, -s, 0, 0), tAt = t => [hl.ys(t), hl.zAt(t), hl.halfB(t)];
  let h;
  for (const s of [-1, 1]) {
    if ((h = side(s, cy + .64, cz - .98))) nvfDoor(nvAt(root, h), .6);                                   // cabin side doors
    if ((h = side(s, cy + 1.34, cz + .1))) nvfRail(nvAt(root, h), 1.5);                                  // grab rail over the side windows
    if ((h = side(s, cy + 1.02, cz + 1.02))) nvfNav(nvAt(root, h), s > 0 ? K.redL : K.grnL /* port is red, starboard green */);              // side lights in their screens
    nvC(K.steel, root, s * cw * .4, cy + 1.6, cz - .45, .02, 1.7, Math.PI / 2); for (const k of [-.75, 0, .75]) nvC(K.steel, root, s * cw * .4, cy + 1.54, cz - .45 + k, .016, .12); // roof handrails
    for (const t of [.28, .46, .64]) { const [y, z, hb] = tAt(t); nvdFender(root, s * (hb + .52), y - .56, z, y + .02); }   // fenders slung over the collar
    { const [y, z, hb] = tAt(.89); nvdCleat(root, s * hb * .62, y, z, .3 * s); } { const [y, z, hb] = tAt(.035); nvdCleat(root, s * hb * .78, y, z, 0); }
    { const [y, z] = tAt(.195); nvDec(root, 'eng', .78, .7, s * .5, y + .012, z, -Math.PI / 2); nvC(K.steel, root, s * .5, y + .03, z - .3, .012, .3, 0, 0, Math.PI / 2); }      // engine hatches
    { const [y, z] = tAt(.315); nvDec(root, 'pad', .34, .34, s * 1.2, y + .012, z, -Math.PI / 2); }                                                                              // fuel fillers
    for (const x of [-.55, .55]) if (s > 0) { const [y, z] = tAt(.36); nvC(K.steel, root, x, y + 1.08, z + .36, .018, .44, 0, 0, Math.PI / 2); for (const k of [-.21, .21]) nvC(K.steel, root, x + k, y + .56, z + .36, .018, 1.06); nvB(K.dark, root, x, y + .93, z, .47, .06, .52); } // grab hoops and cushions at the jockey seats
    nvdWhip(root, s * cw * .5, cy + 2.36, az, s > 0 ? 2.6 : 1.9, -.12, -s * .08);
  }
  if ((h = nvHit(W, 0, cy + 1.08, cz - 7, 0, 0, 1))) nvfBuoy(nvAt(root, h));                             // lifebuoy on the cabin's after end
  nvB(K.dark, root, 0, cy + 1.56, cz - .15, 1.0, .05, .2); for (const k of [-.34, 0, .34]) nvB(K.bluL, root, k, cy + 1.62, cz - .15, .26, .08, .14); // the blue light bar
  for (const k of [-.72, -.6]) { const c = mesh(G.cone, K.dark, k, cy + 1.6, cz + .25, .1, .22, .1, -Math.PI / 2, 0, 0, root); c.userData.x = 1; } nvB(K.dark, root, -.66, cy + 1.53, cz + .2, .2, .06, .1); // twin horns
  mesh(K.sph, K.white, .55, cy + 2.47, az, .2, .14, .2, 0, 0, 0, root); nvC(K.white, root, .55, cy + 2.4, az, .04, .06);                          // GPS dome on the arch
  { const [y, z] = tAt(.835); nvdHatch(root, 0, y, z, .56); } { const [y, z] = tAt(.062); nvdBitts(root, 0, y, z, .6); nvdCoil(root, .75, y, z + .1, .2); }
  { const [y, z] = tAt(.965); nvB(K.steel, root, 0, y + .06, z, .26, .12, .5); nvC(K.dark, root, 0, y + .14, z + .2, .07, .2, 0, 0, Math.PI / 2); for (const k of [-.1, .1]) nvB(K.steel, root, k, y + .16, z + .2, .02, .16, .14); } // bow roller
  { const [y, z, hb] = tAt(.02); nvdEnsign(root, -hb * .7, y, z, 1.25, .7); }
}
function nvDressFAC(o) {
  const { root, hl, L, B, sz, sy, sw, sd, mz, my } = o, K = nvK(), W = nvWalls(root), side = (s, y, z) => nvHit(W, s * 30, y, z, -s, 0, 0), dk = t => [hl.deckY(t), hl.zAt(t), hl.halfB(t)];
  const bz = sz + sd * .12; let h;
  for (const s of [-1, 1]) {
    for (const z of [sz - sd * .43, sz + sd * .13]) if ((h = side(s, sy + 1.06, z))) nvfDoor(nvAt(root, h));
    if ((h = side(s, sy + 1.17, sz + sd * .31))) nvfLadder(nvAt(root, h), 2.3);
    if ((h = side(s, sy + 1.8, sz + sd * .03))) nvfVent(nvAt(root, h)); if ((h = side(s, sy + 1.85, sz - sd * .37))) nvfVent(nvAt(root, h), .6, .4);
    if ((h = side(s, sy + 1.0, sz + sd * .225))) nvfFire(nvAt(root, h)); if ((h = side(s, sy + 1.25, sz - sd * .055))) nvfBuoy(nvAt(root, h));
    if ((h = side(s, sy + 1.55, sz + sd * .37))) nvfJbox(nvAt(root, h)); for (const z of [sz - sd * .22, sz + sd * .2]) if ((h = side(s, sy + 2.12, z))) nvfFlood(nvAt(root, h));
    if ((h = side(s, sy + .3, sz - sd * .2))) nvfPipe(nvAt(root, h), sd * .42); if ((h = side(s, sy + 1.72, sz - sd * .33))) nvDec(nvAt(root, h), 'plac', .6, .2);
    if ((h = side(s, sy + 3.0, bz - sd * .19))) nvfDoor(nvAt(root, h), .72);                              // bridge doors
    if ((h = side(s, sy + 3.86, bz))) nvfRail(nvAt(root, h), sd * .3);
    for (const z of [sz - sd * .3, sz - sd * .15]) nvdRaft(root, s * (sw / 2 + .22), sy + .0, z, Math.PI / 2, 1, 0);   // liferaft canisters in cradles along the house
    nvdSearch(root, s * sw * .27, sy + 4.2, bz + .25, s * .3, .9); nvdWhip(root, s * sw * .3, sy + 4.2, bz - sd * .19, 3.4, -.1, -s * .1); nvdWhip(root, s * sw * .4, sy + 2.3, sz - sd * .47, 4.2, -.16, -s * .06);
    sh2Line(root, [s * 1.75, my + 4.2, mz], [s * sw * .4, sy + 2.3, mz - sd * .2], .012, K.rope);       // signal halyards
    if ((h = nvHit(W, s * 8, my + 4.6, mz, -s, 0, 0))) nvfNav(nvAt(root, h), s > 0 ? K.redL : K.grnL /* port is red, starboard green */);
    { const [y, z, hb] = dk(.845); nvdBitts(root, s * (hb - .75), y, z, .8, Math.PI / 2); } { const [y, z, hb] = dk(.66); nvdBitts(root, s * (hb - .55), y, z, .8, Math.PI / 2); nvdChock(root, s * (hb - .18), y, z + 1.1, Math.PI / 2, .9); }
    { const [y, z, hb] = dk(.3); nvdBitts(root, s * (hb - .5), y, z, .8, Math.PI / 2); } { const [y, z, hb] = dk(.04); nvdBitts(root, s * (hb - .7), y, z, .8, Math.PI / 2); nvdChock(root, s * (hb - .25), y, z + 1.2, Math.PI / 2, .9); }
    { const [y, z, hb] = dk(.45); nvdHydrant(root, s * (hb - .3), y, z); } { const [y, z, hb] = dk(.26); nvdHydrant(root, s * (hb - .3), y, z); }
    { const [y, z] = dk(.9), e = dk(.935); nvdChain(root, [[s * .32, y + .2, z + .1], [s * e[2] * .55, e[0] + .06, e[1]], [s * e[2] * .92, e[0] + .1, e[1] + .5]], .8); nvB(K.dark, root, s * e[2] * .6, e[0] + .06, e[1] + .05, .3, .12, .4, 0, s * .6, 0); }   // anchor cables to the hawse
    nvdGoose(root, s * 1.5, sy, sz + sd / 2 + .25, 0, .9);
  }
  if ((h = nvHit(W, 1.15, sy + 1.06, sz - sd / 2 - 4, 0, 0, 1))) nvfDoor(nvAt(root, h)); if ((h = nvHit(W, -1.5, sy + 1.17, sz - sd / 2 - 4, 0, 0, 1))) nvfLadder(nvAt(root, h), 2.3);
  if ((h = nvHit(W, 0, sy + 2.08, sz - sd / 2 - 4, 0, 0, 1))) nvfFlood(nvAt(root, h)); if ((h = nvHit(W, -.2, sy + 1.0, sz - sd / 2 - 4, 0, 0, 1))) nvfFire(nvAt(root, h));
  for (const y of [1.3, 3.3]) if ((h = nvHit(W, 0, my + y, mz - 6, 0, 0, 1))) nvfLadder(nvAt(root, h), 1.9);                                          // up the mast
  if ((h = nvHit(W, 0, my + 2.6, mz + 6, 0, 0, -1))) nvDec(nvAt(root, h), 'plac', .7, .23);
  nvdDome(root, 0, sy + 4.2, bz + .9, .38); nvdMush(root, 0, sy + 2.3, sz - sd * .44, .9); nvdMush(root, -.9, sy + 2.3, sz - sd * .16, .8); nvdLocker(root, 0, sy + 2.3, sz - sd * .3, .8, .45, .5);
  nvB(K.steel, root, 0, my + 4.32, mz + .34, .5, .04, .04); for (const k of [-1, 1]) { const c = mesh(K.sph, K.dark, k * .2, my + 4.38, mz + .34, .1, .1, .1, 0, 0, 0, root); c.userData.x = 1; }   // anemometer
  mesh(K.sph, K.whtL, 0, my + 3.6, mz + .75, .16, .2, .16, 0, 0, 0, root); nvB(K.black, root, 0, my + 3.6, mz + .62, .3, .28, .04);                 // steaming light
  { const [y, z] = dk(.9); nvdCapstan(root, 0, y, z, .85); nvdHatch(root, 0, dk(.862)[0], dk(.862)[1], .7); nvdCoil(root, 1.2, dk(.83)[0], dk(.83)[1], .3); }
  { const [y, z] = dk(.985); nvC(K.steel, root, 0, y + 1.5, z - .15, .025, 1.6); mesh(K.sph, K.brass, 0, y + 2.32, z - .15, .09, .09, .09, 0, 0, 0, root); }                                 // jackstaff
  { const [y, z] = dk(.035); nvdCapstan(root, 0, y, z, .7); nvdCoil(root, -1.1, y, z + .3, .32); nvdEnsign(root, 0, hl.deckY(0), hl.zAt(.01), 2.6, 1.3, false); }
  for (const t of [.2, .262]) { const [y, z] = dk(t); nvdLocker(root, -2.15, y, z, 1.3, .6, .6, Math.PI / 2); } { const [y, z] = dk(.285); nvdHatch(root, -.5, y, z, .75); nvdReel(root, .3, y, dk(.325)[1], 0); }
  { const [y, z] = dk(.24); nvdDavit(root, B * .25 + 1.35, y, z - .9, Math.PI, .85); nvB(K.dark, root, B * .25, y + .12, z + .9, 1.5, .24, .12); nvB(K.dark, root, B * .25, y + .12, z - .9, 1.5, .24, .12); }   // the RHIB's davit and chocks
  if ((h = nvHit(W, 0, 1.25, -L / 2 - 6, 0, 0, 1))) nvDec(nvAt(root, h), 'name', 2.4, .6);
}
function nvDressDD(o) {
  const { root, hl, L, B, fz, fy, fw, fd, mz, my, az, ay, hz, hy } = o, K = nvK(), W = nvWalls(root), side = (s, y, z) => nvHit(W, s * 40, y, z, -s, 0, 0), dk = t => [hl.deckY(t), hl.zAt(t), hl.halfB(t)];
  const md = dk(.42); let h;
  for (const s of [-1, 1]) {
    /* the forward superstructure */
    for (const z of [fz - 3.7, fz + 2.2]) if ((h = side(s, fy + 1.06, z))) nvfDoor(nvAt(root, h));
    if ((h = side(s, fy + 1.5, fz - 4.95))) nvfLadder(nvAt(root, h), 2.95);
    for (const z of [fz - 1.7, fz + .35]) if ((h = side(s, fy + 2.3, z))) nvfVent(nvAt(root, h));
    if ((h = side(s, fy + 1.0, fz + 3.7))) nvfFire(nvAt(root, h)); if ((h = side(s, fy + 1.3, fz - .65))) nvfBuoy(nvAt(root, h)); if ((h = side(s, fy + 1.6, fz + 4.5))) nvfJbox(nvAt(root, h));
    for (const z of [fz - 2.7, fz + 1.3]) if ((h = side(s, fy + 2.75, z))) nvfFlood(nvAt(root, h));
    if ((h = side(s, fy + .32, fz))) nvfPipe(nvAt(root, h), 7.5); if ((h = side(s, fy + 1.1, fz + .9))) nvfRail(nvAt(root, h), 1.7); if ((h = side(s, fy + 1.78, fz - 2.85))) nvDec(nvAt(root, h), 'plac', .6, .2);
    if ((h = side(s, fy + 4.02, fz - 1.7))) nvfDoor(nvAt(root, h), .9); if ((h = side(s, fy + 4.9, fz - .2))) nvfVent(nvAt(root, h), .6, .4);
    if ((h = side(s, fy + 4.3, fz + 2.2))) nvWindowBand(root, h.p.x + h.n.x * .03, h.p.y, h.p.z, 2.2, .8, Math.atan2(h.n.x, h.n.z), -Math.asin(clamp(h.n.y, -1, 1)), null, null, 3);   // bridge side windows
    nvC(K.grey, root, s * fw * .6, fy + 5.9, fz + 3.0, .09, 1.1); mesh(K.sph, K.brass, s * fw * .6, fy + 6.5, fz + 3.0, .22, .12, .22, 0, 0, 0, root);                                    // a pelorus on each bridge wing
    nvdSearch(root, s * 2.8, fy + 5.6, fz + 2.5, s * .3, 1.1); nvdDome(root, s * 2.25, fy + 5.6, fz + 1.75, .55); nvdWhip(root, s * 3.0, fy + 5.6, fz - 1.9, 5, -.1, -s * .1); nvdWhip(root, s * 3.3, fy + 3, fz - 5.1, 6, -.16, -s * .06);
    /* the mainmast: yardarm halyards, side lights */
    sh2Line(root, [s * 2.9, my + 7.2, mz], [s * 3.2, fy + 3, mz - 3.6], .014, K.rope); sh2Line(root, [s * 2.2, my + 7.2, mz], [s * 3.0, fy + 3, mz - 3.9], .014, K.rope);
    if ((h = nvHit(W, s * 12, my + 6.2, mz, -s, 0, 0))) nvfNav(nvAt(root, h), s > 0 ? K.redL : K.grnL /* port is red, starboard green */);
    /* the funnels and the midships house */
    for (const t of [.47, .36]) { const [y, z] = dk(t); if ((h = side(s, y + 3.0, z - .3))) nvfVent(nvAt(root, h), 1.3, .9); if ((h = side(s, y + 1.9, z + 1.1))) nvfRail(nvAt(root, h), .8); }
    for (const k of [-5.35, 5.35]) if ((h = side(s, md[0] + 1.06, md[1] + k))) nvfDoor(nvAt(root, h));
    for (const k of [-1.9, 1.9]) nvdDavit(root, s * (fw * .45 - .25), md[0] + 2.8, md[1] + k, s > 0 ? 0 : Math.PI, .8);
    nvdLocker(root, s * 2.7, md[0] + 2.8, md[1], 1.3, .55, .6, Math.PI / 2); nvdMush(root, s * 1.3, md[0] + 2.8, md[1] + .2, 1.1); nvdDecoy(root, s * fw * .3, md[0] + 2.8, md[1] + s * -3.6, s > 0 ? Math.PI / 2 : -Math.PI / 2, 1.1);
    for (const k of [-4.9, 4.9]) nvdWhip(root, s * 3.2, md[0] + 2.8, md[1] + k, 4.5, 0, -s * .12);
    /* the hangar */
    if ((h = side(s, hy + 1.06, hz - 1.6))) nvfDoor(nvAt(root, h)); if ((h = side(s, hy + 2.25, hz + 3.7))) nvfLadder(nvAt(root, h), 4.3);
    for (const z of [hz - 3.1, hz + 1.3]) if ((h = side(s, hy + 3.4, z))) nvfVent(nvAt(root, h), .9, .6);
    if ((h = side(s, hy + 1.0, hz + .5))) nvfFire(nvAt(root, h)); if ((h = side(s, hy + 1.3, hz - 3.5))) nvfBuoy(nvAt(root, h)); if ((h = side(s, hy + 1.6, hz + 2.4))) nvfJbox(nvAt(root, h));
    for (const z of [hz - 2.6, hz + 2.2]) if ((h = side(s, hy + 4.05, z))) nvfFlood(nvAt(root, h)); if ((h = side(s, hy + .32, hz - .4))) nvfPipe(nvAt(root, h), 6.5);
    if ((h = nvHit(W, s * fw * .4, hy + 4.0, hz - 12, 0, 0, 1))) nvfFlood(nvAt(root, h)); if ((h = nvHit(W, s * fw * .41, hy + 1.1, hz - 12, 0, 0, 1))) nvfFire(nvAt(root, h));
    nvdWhip(root, s * 3.4, hy + 4.4, hz + 4.0, 5, .12, -s * .1);
    /* decks: mooring gear, hydrants, liferafts, nets round the flight deck */
    for (const [t, sc] of [[.9, .9], [.665, 1], [.33, 1], [.165, 1], [.022, .9]]) { const [y, z, hb] = dk(t); nvdBitts(root, s * (hb - .75 * sc), y, z, sc, Math.PI / 2); if (t !== .9) nvdChock(root, s * (hb - .22), y, z + 1.4, Math.PI / 2, 1.1); }
    for (const t of [.72, .345, .18]) { const [y, z, hb] = dk(t); nvdHydrant(root, s * (hb - .35), y, z); }
    for (const t of [.262, .284, .306, .328]) { const [y, z, hb] = dk(t); nvdRaft(root, s * (hb - .8), y, z, Math.PI / 2, 1.05); }
    { const a = dk(.88), e = dk(.93); nvdCapstan(root, s * 1.2, a[0], a[1], 1.15); nvdChain(root, [[s * 1.2, a[0] + .28, a[1] + .35], [s * e[2] * .5, e[0] + .08, e[1]], [s * e[2] * .9, e[0] + .12, e[1] + .8]], 1.2); nvB(K.dark, root, s * e[2] * .55, e[0] + .08, e[1] + .1, .44, .16, .6, 0, s * .6, 0); }
    for (let i = 0; i < 6; i++) { const a = dk(.012 + i * .0225), b = dk(.012 + (i + 1) * .0225); nvdNet(root, [s * a[2] * .985, a[0] + .02, a[1]], [s * b[2] * .985, b[0] + .02, b[1]], [s, 0, 0], 1.2); }
    nvdGoose(root, s * 2.4, fy, fz + fd / 2 + .3, 0, 1.1); nvdCoil(root, s * 2.6, dk(.86)[0], dk(.86)[1], .36);
  }
  { const a = dk(.006); nvdNet(root, [-a[2] * .95, a[0] + .02, a[1] - .25], [a[2] * .95, a[0] + .02, a[1] - .25], [0, 0, -1], 1.2); }                                             // the net across the stern
  nvB(K.grey, root, 0, my + 7.2, mz, 6.2, .14, .2); for (const k of [-3.1, 3.1]) nvC(K.dark, root, k, my + 7.2, mz, .05, .3);                                                    // the yardarm
  for (const y of [1.6, 4.2, 6.6]) if ((h = nvHit(W, 0, my + y, mz - 9, 0, 0, 1))) nvfLadder(nvAt(root, h), 2.3);
  for (const y of [1.5, 4]) if ((h = nvHit(W, 0, ay + 3.3 + y, az - 7, 0, 0, 1))) nvfLadder(nvAt(root, h), 2.3);
  mesh(K.sph, K.whtL, 0, my + 5.6, mz + 2.0, .2, .26, .2, 0, 0, 0, root); nvB(K.black, root, 0, my + 5.6, mz + 1.84, .4, .36, .05);                                             // steaming light
  if ((h = nvHit(W, 0, hy + 4.12, hz - 12, 0, 0, 1))) nvDec(nvAt(root, h), 'plac', 1.5, .5);
  if ((h = nvHit(W, 0, hy + 2.0, hz - 12, 0, 0, 1))) nvDec(nvAt(root, h), 'roller', fw * .6, 3.8, 0, 0, .09);                                                                     // the hangar's roller door
  nvdDome(root, 0, hy + 4.4, hz + 2.7, .8); nvdMush(root, 2.2, hy + 4.4, hz + 1.4, 1.2); nvdMush(root, -2.2, hy + 4.4, hz + 1.4, 1.2); nvdLocker(root, 0, hy + 4.4, hz - 3.6, 1.6, .5, .6);
  { const [y, z] = dk(.845); nvdHatch(root, 0, y, z, .9); } { const [y, z] = dk(.93); nvdHatch(root, 0, y, z, .7); }
  { const [y, z] = dk(.99); nvC(K.steel, root, 0, y + 1.9, z - .25, .03, 2.4); mesh(K.sph, K.brass, 0, y + 3.14, z - .25, .11, .11, .11, 0, 0, 0, root); }
  nvdEnsign(root, 0, hl.deckY(0), hl.zAt(.005), 3.6, 1.9, false);
  for (const [x, t] of [[-3.3, .76], [3.3, .76]]) { const [y, z] = dk(t); nvdLocker(root, x, y, z, 1.4, .6, .6, Math.PI / 2); }
  { const [y, z] = dk(.34); nvdReel(root, -1.4, y, z, 0); nvdReel(root, 1.4, y, z, 0); nvdHatch(root, 0, y, z - .3, .85); }
  if ((h = nvHit(W, 0, 2.3, -L / 2 - 8, 0, 0, 1))) nvDec(nvAt(root, h), 'name', 3.8, .95);
}
