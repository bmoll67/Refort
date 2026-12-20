// ================= RAF-style airfield (far right), jet take-offs, helipad, submarine =================
const AIRF = { g: new THREE.Group(), jets: [], pend: 0 };
{
  const A = AIRF.g; A.position.set(AF.x, CLIFF, AF.z); A.rotation.y = AF.ry; scene.add(A);
  const L = (x, z) => { const v = new THREE.Vector3(x, 0, z); A.localToWorld(v); return v; };
  AIRF.L = L;
  const conc = matC(0xb9b6ad, { roughness: .95 }), concD = matC(0x9c998f, { roughness: .95 }), white = matC(0xf2f2ee, { roughness: .6 }), dark = matC(0x2a2d31, { roughness: .6, metalness: .4 }), steel = matC(0x8f969d, { roughness: .35, metalness: .8 });
  const flat = (w, l, mat, x, z, y = .04) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; A.add(m); return m; };
  // --- runway: asphalt with full markings drawn on a tall canvas ---
  const rwTex = tex(256, 2048, (c) => {
    c.fillStyle = '#3a3c3f'; c.fillRect(0, 0, 256, 2048);
    for (let i = 0; i < 9000; i++) { const v = 40 + Math.random() * 40 | 0; c.fillStyle = `rgba(${v},${v},${v + 3},.5)`; c.fillRect(Math.random() * 256, Math.random() * 2048, 2, 2); }
    for (let i = 0; i < 40; i++) { c.fillStyle = 'rgba(20,20,20,.25)'; c.fillRect(100 + Math.random() * 56, 300 + Math.random() * 1450, 6 + Math.random() * 10, 30 + Math.random() * 80); } // tyre marks
    c.fillStyle = '#f4f4f0'; c.fillRect(10, 0, 5, 2048); c.fillRect(241, 0, 5, 2048);
    for (let y = 300; y < 1750; y += 70) c.fillRect(125, y, 6, 40); // centreline
    for (const end of [0, 1]) {
      const Y = end ? 2048 - 150 : 30, dir = end ? -1 : 1;
      for (let k = 0; k < 8; k++) { const x = 22 + k * 28 - (k > 3 ? 0 : 0); if (k === 3 || k === 4) continue; c.fillRect(x, Y, 16, 110); } // piano keys
      c.fillRect(20, Y + (end ? -20 : 118), 216, 6);
      c.save(); c.translate(128, end ? 2048 - 250 : 250); if (end) c.rotate(Math.PI); c.font = '900 72px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(end ? '15' : '33', 0, 0); c.restore();
      for (const dy of [380, 520]) { const yy = end ? 2048 - dy : dy; c.fillRect(60, yy, 22, 70); c.fillRect(174, yy, 22, 70); } // aiming / touchdown
      for (const dy of [640, 760]) { const yy = end ? 2048 - dy : dy; for (const xx of [56, 72, 172, 188]) c.fillRect(xx, yy, 8, 50); }
    }
  });
  rwTex.anisotropy = 8;
  const rw = flat(10, 130, new THREE.MeshStandardMaterial({ map: rwTex, roughness: .9 }), 0, 0, .06);
  flat(14, 134, matC(0x8d8a7c, { roughness: 1 }), 0, 0, .03); // shoulders
  // blast pads with yellow chevrons
  const chev = tex(128, 128, (c) => { c.fillStyle = '#3a3c3f'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#e2c13a'; c.lineWidth = 9; for (let y = -40; y < 160; y += 40) { c.beginPath(); c.moveTo(0, y + 40); c.lineTo(64, y); c.lineTo(128, y + 40); c.stroke(); } });
  for (const e of [-1, 1]) { const m = flat(10, 8, new THREE.MeshStandardMaterial({ map: chev, roughness: .9 }), 0, e * 69, .06); if (e > 0) m.rotation.z = Math.PI; }
  // edge, threshold and end lights
  const lampW = new THREE.MeshBasicMaterial({ color: 0xfff6dc }), lampG = new THREE.MeshBasicMaterial({ color: 0x3dff6a }), lampR = new THREE.MeshBasicMaterial({ color: 0xff3a2a }), lampB = new THREE.MeshBasicMaterial({ color: 0x3a7aff });
  for (let v = -62; v <= 62; v += 8) for (const u of [-5.6, 5.6]) { mesh(G.cyl, dark, u, .2, v, .12, .4, .12, 0, 0, 0, A); mesh(G.sph, lampW, u, .45, v, .22, .18, .22, 0, 0, 0, A); }
  for (let u = -4.5; u <= 4.5; u += 1.5) { mesh(G.sph, lampG, u, .25, -65.2, .22, .16, .22, 0, 0, 0, A); mesh(G.sph, lampR, u, .25, 65.2, .22, .16, .22, 0, 0, 0, A); }
  // PAPI lights by the far touchdown zone
  for (let k = 0; k < 4; k++) { mesh(G.box, dark, -8 - k * 1.2, .3, 44, .9, .5, .6, 0, 0, 0, A); mesh(G.sph, k < 2 ? lampW : lampR, -8 - k * 1.2, .35, 43.6, .18, .18, .1, 0, 0, 0, A); }
  // --- taxiway, connectors and hold-short markings ---
  const twTex = tex(64, 512, (c) => { c.fillStyle = '#45474a'; c.fillRect(0, 0, 64, 512); c.fillStyle = '#e2c13a'; c.fillRect(30, 0, 4, 512); c.fillRect(2, 0, 3, 512); c.fillRect(59, 0, 3, 512); });
  const twM = new THREE.MeshStandardMaterial({ map: twTex, roughness: .9 });
  flat(7, 118, twM, -17, 0, .05);
  for (const v of [-56, -4, 52]) { const m = flat(7, 12, twM, -10.5, v, .055); m.rotation.z = Math.PI / 2; for (const u of [-7.4, -7.0]) flat(.25, 7, matC(0xe2c13a), u, v, .07); }
  for (let v = -58; v <= 58; v += 10) for (const u of [-20.8, -13.2]) mesh(G.sph, lampB, u, .25, v, .18, .14, .18, 0, 0, 0, A);
  // --- apron ---
  const apTex = tex(256, 256, (c) => { c.fillStyle = '#bdbab0'; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(90,88,80,.5)'; c.lineWidth = 2; for (let k = 0; k <= 256; k += 32) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, 256); c.stroke(); c.beginPath(); c.moveTo(0, k); c.lineTo(256, k); c.stroke(); } for (let i = 0; i < 2500; i++) { c.fillStyle = 'rgba(80,80,70,.15)'; c.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); } }, 4, 6);
  flat(18, 80, new THREE.MeshStandardMaterial({ map: apTex, roughness: .95 }), -30, -6, .045);
  for (const v of [-34, -16, 2]) { flat(.3, 9, matC(0xe2c13a), -27, v, .06); flat(4, .3, matC(0xe2c13a), -25, v + 4.5, .06); }
  // --- hangars: arched corrugated roofs, open doors, lit interiors ---
  const corr = tex(256, 128, (c) => { for (let x = 0; x < 256; x += 8) { const gr = c.createLinearGradient(x, 0, x + 8, 0); gr.addColorStop(0, '#6f7a70'); gr.addColorStop(.5, '#a3ada2'); gr.addColorStop(1, '#5f695f'); c.fillStyle = gr; c.fillRect(x, 0, 8, 128); } c.fillStyle = 'rgba(120,70,30,.18)'; for (let i = 0; i < 30; i++) c.fillRect(Math.random() * 256, 100 + Math.random() * 28, 10, 28); }, 4, 1);
  const corrM = new THREE.MeshStandardMaterial({ map: corr, roughness: .55, metalness: .5, side: THREE.DoubleSide });
  for (const v of [-36, -12]) {
    const h = new THREE.Group(); h.position.set(-44, 0, v); h.rotation.y = Math.PI / 2; A.add(h);
    const ag = new THREE.CylinderGeometry(10, 10, 20, 72, 1, true, Math.PI / 2, Math.PI); ag.rotateX(Math.PI / 2);
    const arch = new THREE.Mesh(ag, corrM); arch.castShadow = true; h.add(arch);
    for (let k = -9; k <= 9; k += 3) { const rib = new THREE.Mesh(new THREE.TorusGeometry(10.05, .12, 8, 72, Math.PI), matC(0x5a635a, { metalness: .6, roughness: .4 })); rib.position.z = k; h.add(rib); }
    const wallM = matC(0x8a948a, { roughness: .6, metalness: .45, side: THREE.DoubleSide });
    const back = new THREE.Mesh(new THREE.CircleGeometry(10.02, 72, 0, Math.PI), wallM); back.position.z = -10; h.add(back);
    const fs = new THREE.Shape(); fs.absarc(0, 0, 10, 0, Math.PI, false); fs.lineTo(10, 0);
    const hole = new THREE.Path(); hole.moveTo(-7, 0); hole.lineTo(7, 0); hole.lineTo(7, 6.8); hole.lineTo(-7, 6.8); hole.lineTo(-7, 0); fs.holes.push(hole);
    const front = new THREE.Mesh(new THREE.ShapeGeometry(fs, 72), wallM); front.position.z = 10; h.add(front);
    mesh(G.box, matC(0x3a3d41), 0, 7.1, 10.1, 14.8, .6, .3, 0, 0, 0, h);
    for (const sx of [-1, 1]) { mesh(G.box, dark, sx * 7.2, 3.4, 10.15, .35, 6.9, .35, 0, 0, 0, h); mesh(G.box, matC(0x9aa39a, { metalness: .5, roughness: .5 }), sx * 9.2, 2.8, 10.4, 3.6, 5.6, .3, 0, 0, 0, h); } // slid-back doors
    mesh(G.box, matC(0x77756e, { roughness: .9 }), 0, .03, 0, 19.6, .06, 20, 0, 0, 0, h); // floor
    for (let k = -1; k <= 1; k++) mesh(G.box, new THREE.MeshBasicMaterial({ color: 0xfff1c0 }), k * 4, 9.3, 0, 1.4, .1, 6, 0, 0, 0, h);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.1), new THREE.MeshStandardMaterial({ map: signTex(256, 40, v < -20 ? 'HANGAR 1' : 'HANGAR 2', { bg: '#1e3a78', fg: '#fff', size: .6, font: 'Arial' }) })); sign.position.set(0, 8.3, 10.12); h.add(sign);
    /* back wall: personnel door, high windows, ventilators; a concrete apron in front of the doors */
    mesh(G.box, matC(0x3a3d41), -5, 1.2, -10.12, 1.2, 2.4, .12, 0, 0, 0, h); mesh(G.box, steel, -5, 2.55, -10.2, 1.5, .1, .3, 0, 0, 0, h);
    for (let k = -2; k <= 2; k++) mesh(G.box, matC(0x2a3a4a, { roughness: .1, metalness: .7 }), k * 2.6, 6.2 - Math.abs(k) * .5, -10.08, 1.8, .9, .06, 0, 0, 0, h);
    for (const sx of [-1, 1]) for (const z of [-6, 0, 6]) { const v = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, .9, 16), steel); v.position.set(sx * 3.2, 10.3 - .05, z); h.add(v); mesh(G.cyl, steel, sx * 3.2, 10.85, z, .9, .12, .9, 0, 0, 0, h); }
    mesh(G.box, concD, 0, .025, 14, 20, .05, 8, 0, 0, 0, h);
    for (const sx of [-1, 1]) mesh(G.box, dark, sx * 9.2, .06, 13.5, .15, .04, 7, 0, 0, 0, h); // door tracks
    const pj = makeJet(0x6f7a84, { scale: .9 }); pj.position.set(0, 1.47, 1.5); h.add(pj); (AIRF.parked = AIRF.parked || []).push(pj); // parked inside (swapped for the detailed jet once that is ready)
  }
  // --- ATC tower: plinth building, tapered shaft, flared glass cab, catwalk, roof kit ---
  const T = new THREE.Group(); T.position.set(-32, 0, 34); A.add(T); AIRF.tower = T;
  mesh(G.box, matC(0xd8d4c8, { roughness: .9 }), 0, 2.2, 0, 10, 4.4, 7, 0, 0, 0, T);
  { const gl = matC(0x2a3a4a, { roughness: .1, metalness: .7 }), fr = matC(0x55585c, { roughness: .5 });
    for (const y of [1.4, 3.3]) { for (let k = -2; k <= 2; k++) for (const sz of [-1, 1]) { mesh(G.box, gl, k * 1.8, y, sz * 3.52, 1.2, .9, .05, 0, 0, 0, T); mesh(G.box, fr, k * 1.8, y - .5, sz * 3.55, 1.35, .08, .1, 0, 0, 0, T); }
      for (let k = -1; k <= 1; k++) for (const sx of [-1, 1]) { mesh(G.box, gl, sx * 5.02, y, k * 2, .05, .9, 1.2, 0, 0, 0, T); mesh(G.box, fr, sx * 5.05, y - .5, k * 2, .1, .08, 1.35, 0, 0, 0, T); } }
    mesh(G.box, matC(0x1e3a78), -3.6, 1.1, 3.53, 1.4, 2.2, .06, 0, 0, 0, T); mesh(G.box, fr, -3.6, 2.35, 3.7, 1.9, .1, .5, 0, 0, 0, T); // entrance and canopy
    for (const [x, z, w, d] of [[0, 3.55, 10.4, .2], [0, -3.55, 10.4, .2], [5.1, 0, .2, 7.3], [-5.1, 0, .2, 7.3]]) mesh(G.box, matC(0xc8c4b8), x, 4.9, z, w, .5, d, 0, 0, 0, T); // roof parapet
    for (const [x, z] of [[-3, -1.5], [-1.2, -1.5]]) { mesh(G.box, matC(0x9aa1a8, { metalness: .6, roughness: .4 }), x, 5.15, z, 1.4, .9, 1.4, 0, 0, 0, T); mesh(G.cyl, dark, x, 5.62, z, .9, .05, .9, 0, 0, 0, T); } } // air handlers
  mesh(G.box, matC(0x7a7569), 0, 4.55, 0, 10.4, .3, 7.4, 0, 0, 0, T);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 14, 40), matC(0xe6e2d6, { roughness: .85 })); shaft.position.set(2, 11.5, -1); shaft.castShadow = true; T.add(shaft);
  for (let y = 6; y < 18; y += 2.2) for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2 + Math.PI / 4, r = 2.2 - (y - 4.5) / 14 * .6 + .02, w = mesh(G.box, matC(0x2a3a4a, { roughness: .1, metalness: .7 }), 2 + Math.sin(a) * r, y, -1 + Math.cos(a) * r, .5, 1.1, .08, 0, a, 0, T); } // stair windows all round
  { const sl = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, .6, 48), matC(0xd0ccc0)); sl.position.set(2, 18.8, -1); sl.castShadow = true; T.add(sl); } // cab floor slab
  { const cl = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.55, .1, 48), matC(0x2a2c30)); cl.position.set(2, 22.05, -1); T.add(cl); } // cab ceiling, so the glass never shows sky through the roof
  for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; mesh(G.box, matC(0x3a3d41), 2 + Math.cos(a) * 2.3, 19.55, -1 + Math.sin(a) * 2.3, 1.3, .9, .5, 0, -a, 0, T); mesh(G.box, matC(0x5ad88a, { emissive: 0x1a5030 }), 2 + Math.cos(a) * 2.25, 20.05, -1 + Math.sin(a) * 2.25, .7, .35, .05, -.5, -a + Math.PI / 2, 0, T); } // console ring and screens
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 2.9, 3, 16, 1, true), new THREE.MeshStandardMaterial({ color: 0x5c8fa8, roughness: .04, metalness: .9, transparent: true, opacity: .7, side: THREE.DoubleSide })); cab.position.set(2, 20.6, -1); cab.rotation.y = Math.PI / 8; T.add(cab);
  for (let k = 0; k < 16; k++) { const a = (k + .5) / 16 * TAU, r = 3.25; const m = new THREE.Mesh(G.box, dark); m.scale.set(.1, 3.05, .1); m.position.set(2 + Math.cos(a) * r, 20.6, -1 + Math.sin(a) * r); m.rotation.set(0, -a, 0); m.rotateZ(-.12); T.add(m); } // mullions, raked with the glass
  mesh(G.cyl, matC(0x55585c), 2, 19.9, -1, 1.6, 1.4, 1.6, 0, 0, 0, T); // stair core
  { const ro = new THREE.Mesh(new THREE.CylinderGeometry(4.0, 3.7, .5, 48), matC(0x3f4246, { metalness: .5 })); ro.position.set(2, 22.3, -1); ro.castShadow = true; T.add(ro);
    const rc = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, .6, 32), matC(0x3f4246)); rc.position.set(2, 22.8, -1); T.add(rc); } // roof overhang and plant room
  const rail = new THREE.Mesh(new THREE.TorusGeometry(3.4, .05, 6, 64), steel); rail.rotation.x = Math.PI / 2; rail.position.set(2, 19.9, -1); T.add(rail);
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; mesh(G.cyl, steel, 2 + Math.cos(a) * 3.4, 19.45, -1 + Math.sin(a) * 3.4, .05, .9, .05, 0, 0, 0, T); }
  for (const [ax, h] of [[.5, 3], [3.4, 2.2]]) mesh(G.cyl, steel, ax + 1.2, 23 + h / 2, -1.5, .07, h, .07, 0, 0, 0, T);
  const beacon = mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), 1.7, 26.1, -1.5, .3, .3, .3, 0, 0, 0, T); AIRF.beacon = beacon;
  const signT = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.1), new THREE.MeshStandardMaterial({ map: signTex(320, 50, 'REFORT CONTROL', { bg: '#f2f2ee', fg: '#1e3a78', size: .6, font: 'Arial' }) })); signT.position.set(0, 3.9, 3.56); T.add(signT);
  // rotating surveillance radar on a lattice mast
  const R0 = new THREE.Group(); R0.position.set(-12, 0, 44); A.add(R0);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(G.box, steel, x * .9, 6, z * .9, .12, 12, .12, x * .05, 0, -x * .05, R0);
  for (let y = 1; y < 12; y += 2) { mesh(G.box, steel, 0, y, .9, 1.9, .07, .07, 0, 0, 0, R0); mesh(G.box, steel, 0, y, -.9, 1.9, .07, .07, 0, 0, 0, R0); mesh(G.box, steel, .9, y, 0, .07, .07, 1.9, 0, 0, 0, R0); mesh(G.box, steel, -.9, y, 0, .07, .07, 1.9, 0, 0, 0, R0); }
  mesh(G.box, matC(0xd8d4c8), 0, 12.2, 0, 2.6, .4, 2.6, 0, 0, 0, R0);
  const dish = new THREE.Group(); dish.position.y = 13; R0.add(dish); AIRF.radar = dish;
  mesh(G.cyl, dark, 0, -.2, 0, .5, .8, .5, 0, 0, 0, dish);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, .25, 24, 1, true, -.8, 1.6), matC(0xe8e8e4, { roughness: .4, metalness: .4, side: THREE.DoubleSide })); ant.rotation.set(0, 0, Math.PI / 2); ant.scale.set(1, 1, .45); ant.position.set(0, .7, -.6); dish.add(ant);
  mesh(G.box, steel, 0, .4, 0, .2, .2, 1.4, 0, 0, 0, dish);
  // fuel farm
  for (const [x, z] of [[-40, 20], [-44, 26]]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 4.4, 24), matC(0xeeeeea, { roughness: .5, metalness: .3 })); f.position.set(x, 2.2, z); f.castShadow = true; A.add(f); mesh(G.cyl, matC(0xc8202f), x, 3.3, z, 5.25, .35, 5.25, 0, 0, 0, A); mesh(G.cyl, steel, x + 2.6, 2.2, z, .08, 4.4, .08, 0, 0, 0, A); }
  mesh(G.box, concD, -42, .2, 23, 10, .4, 12, 0, 0, 0, A); // bund
  // fuel bowser and tug on the apron
  { const b = new THREE.Group(); b.position.set(-33, 0, -24); b.rotation.y = .4; A.add(b);
    mesh(G.box, matC(0xd9c23a), 0, 1.3, 2.4, 2.2, 1.8, 1.8, 0, 0, 0, b); mesh(G.box, matC(0x2a3a4a, { roughness: .1, metalness: .7 }), 0, 1.7, 3.32, 1.9, .7, .05, 0, 0, 0, b);
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 4.4, 18), matC(0xeeeeea, { metalness: .4, roughness: .4 })); tank.rotation.x = Math.PI / 2; tank.position.set(0, 1.6, -.6); b.add(tank);
    for (const z of [2.4, -.4, -2.2]) for (const sx of [-1, 1]) mesh(G.cyl, matC(0x141414), sx * 1.05, .45, z, .9, .35, .9, 0, 0, Math.PI / 2, b); }
  // windsock
  { const w = new THREE.Group(); w.position.set(9, 0, -40); A.add(w); mesh(G.cyl, steel, 0, 3, 0, .12, 6, .12, 0, 0, 0, w);
    const sock = new THREE.Group(); sock.position.y = 5.8; w.add(sock); AIRF.sock = sock;
    for (let k = 0; k < 5; k++) { const r0 = .55 - k * .07, seg = new THREE.Mesh(new THREE.CylinderGeometry(r0 - .07, r0, .8, 12, 1, true), matC(k % 2 ? 0xffffff : 0xff6a12, { side: THREE.DoubleSide })); seg.rotation.z = Math.PI / 2; seg.position.x = .4 + k * .8; sock.add(seg); } }
  // perimeter fence (inland side) with posts and wire
  for (let v = -66; v <= 66; v += 4) { mesh(G.cyl, steel, -52, 1.2, v, .07, 2.4, .07, 0, 0, 0, A); }
  for (const y of [.6, 1.4, 2.2]) mesh(G.box, steel, -52, y, 0, .03, .03, 132, 0, 0, 0, A);
  // St George's flags: a row along the apron and a big one by the tower
  AIRF.flags = [];
  const flagAt = (x, z, h, s) => { const fg = new THREE.Group(); fg.position.set(x, 0, z); A.add(fg); mesh(G.cyl, white, 0, h / 2, 0, .1, h, .1, 0, 0, 0, fg); mesh(G.sph, matC(0xd9c23a, { metalness: .7, roughness: .3 }), 0, h + .1, 0, .25, .25, .25, 0, 0, 0, fg);
    const geo = new THREE.PlaneGeometry(2.4 * s, 1.5 * s, 8, 4); geo.translate(1.2 * s, 0, 0); const f = new THREE.Mesh(geo, MT.cross); f.position.y = h - .8 * s; f.castShadow = true; fg.add(f); f.userData.base = Float32Array.from(geo.attributes.position.array); AIRF.flags.push(f); };
  for (let v = -40; v <= 30; v += 10) flagAt(-22, v, 5, 1);
  flagAt(-24, 40, 9, 1.8); flagAt(-38, 32, 7, 1.3); flagAt(-28, 60, 6, 1.1);
  // --- helipad: concrete disc, yellow ring, big H, perimeter lights, parked gunship ---
  const hp = tex(256, 256, (c) => { c.fillStyle = '#a9a69c'; c.beginPath(); c.arc(128, 128, 127, 0, 7); c.fill(); c.strokeStyle = '#e2c13a'; c.lineWidth = 12; c.beginPath(); c.arc(128, 128, 104, 0, 7); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(128, 128, 118, 0, 7); c.stroke(); c.fillStyle = '#fff'; c.fillRect(84, 66, 20, 124); c.fillRect(152, 66, 20, 124); c.fillRect(84, 118, 88, 20); });
  const pad = new THREE.Mesh(new THREE.CircleGeometry(9, 72), new THREE.MeshStandardMaterial({ map: hp, roughness: .9, transparent: true })); pad.rotation.x = -Math.PI / 2; pad.position.set(-34, .08, 56); A.add(pad);
  mesh(G.cyl, concD, -34, .03, 56, 19, .06, 19, 0, 0, 0, A);
  for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; mesh(G.sph, lampG, -34 + Math.cos(a) * 9.2, .2, 56 + Math.sin(a) * 9.2, .2, .15, .2, 0, 0, 0, A); }
  AIRF.padPos = L(-34, 56); AIRF.padPos.y = CLIFF + 1.6 * 1.05 + .2; AIRF.padYaw = AF.ry + Math.PI / 2;
  AIRF.heli = makeHeli(); AIRF.heli.position.copy(AIRF.padPos); AIRF.heli.rotation.y = AIRF.padYaw; scene.add(AIRF.heli);
  // jet blast deflector behind the threshold
  { const bd = new THREE.Group(); bd.position.set(0, 0, 76); A.add(bd); const pm = matC(0x6b6e72, { metalness: .5, roughness: .5 }), fm = matC(0x3d4044, { metalness: .6, roughness: .45 });
    for (let k = 0; k < 6; k++) mesh(G.box, pm, 0, .55 + k * .5, -.3 + k * .26, 12, .46, .06, -1.05, 0, 0, bd); // slats leaning back from the runway
    for (const x of [-6, -3, 0, 3, 6]) { mesh(G.box, fm, x, 1.55, .35, .18, 3.3, .18, -.5, 0, 0, bd); mesh(G.box, fm, x, .8, 1.1, .14, 1.8, .14, .55, 0, 0, bd); mesh(G.box, concD, x, .12, .45, .6, .24, 1.8, 0, 0, 0, bd); } // frames, rear struts and footings
    mesh(G.box, fm, 0, 3.05, 1.1, 12.2, .14, .14, 0, 0, 0, bd); }
  // two jets waiting at the hold point
  AIRF.hold = [[-9.5, 61], [-13, 61]];
  for (let i = 0; i < 2; i++) { const j = makeJet(0x8a949e); const p = L(AIRF.hold[i][0], AIRF.hold[i][1]); j.position.set(p.x, CLIFF + 1.55 * .95, p.z); j.rotation.y = AF.ry + Math.PI / 2; scene.add(j); AIRF.jets.push(j); }
  A.traverse(o => { if (o.isMesh && !o.material.transparent) { o.castShadow = o.castShadow || false; o.receiveShadow = true; } });
}
const GEAR_Y = CLIFF + 1.55 * .95;
function launchAirstrike(x, z, dmg) {
  const f = new THREE.Vector3(Math.sin(AF.ry), 0, Math.cos(AF.ry)), r = new THREE.Vector3(Math.cos(AF.ry), 0, -Math.sin(AF.ry));
  for (let i = 0; i < 2; i++) {
    const j = makeJetHD(0x8a949e, { parked: true }), h = AIRF.hold[i], p0 = AIRF.L(h[0], h[1]);
    j.position.set(p0.x, GEAR_Y, p0.z); scene.add(j); AIRF.jets[i].visible = false;
    const line = AIRF.L(i ? -2.2 : 2.2, 61 + (i ? 7 : 0));
    SUPS.push({ k: 'ajet', m: j, i, st: 'taxi', t: -i * 2.6, p0: new THREE.Vector3(p0.x, GEAR_Y, p0.z), p1: new THREE.Vector3(line.x, GEAR_Y, line.z), yaw0: AF.ry + Math.PI / 2, yaw: AF.ry + Math.PI / 2, f: f.clone().negate(), spd: 0, pitch: 0, bank: 0, tx: x + (i ? 3 : -3), tz: z + (i ? 2 : 0), dmg, drops: null, burn: 0 });
  }
  AIRF.pend++;
  try { AU.noise(3, 'lowpass', 220, .18, 1.5); } catch (_) {}
}
function updateAirJet(s, dt, t) {
  const j = s.m, P = j.position; s.t += dt; if (s.t < 0) return false;
  const u = j.userData; u.strobe.visible = (t * 1.3 + s.i * .4) % 1 < .08;
  const pose = () => { j.rotation.set(0, 0, 0); j.rotateY(s.yaw); j.rotateX(-s.pitch); j.rotateZ(s.bank); };
  if (s.st === 'taxi') { // roll from the hold point onto the runway, swinging round to line up
    const k = Math.min(1, s.t / 1.7), e = k * k * (3 - 2 * k), mid = s.p0.clone().lerp(s.p1, .5).addScaledVector(s.f, 3);
    const a = s.p0.clone().lerp(mid, e), b = mid.clone().lerp(s.p1, e); P.copy(a.lerp(b, e));
    s.yaw = s.yaw0 + Math.PI / 2 * e; setBurner(j, .05, t); pose();
    if (k >= 1) { s.st = 'spool'; s.t = 0; }
  } else if (s.st === 'spool') { // brakes on, engine to full, burner lights
    s.burn = Math.min(1, s.t / .8); setBurner(j, s.burn, t); j.position.y = GEAR_Y - .05 * s.burn; s.pitch = -.015 * s.burn; pose();
    if (R() < .6) { const b = j.localToWorld(new THREE.Vector3(0, 0, -9)); FX.add(b.x, b.y, b.z, rr(-1, 1), .5, rr(-1, 1), .6, 1, 3, .7, .7, .68, .3, 0, 0); }
    if (s.t > .9) { s.st = 'roll'; s.t = 0; try { AU.noise(2.5, 'bandpass', 400, .2, .5); } catch (_) {} }
  } else if (s.st === 'roll') { // accelerate down the centreline, rotate, lift off
    s.spd += 30 * dt; P.addScaledVector(s.f, s.spd * dt); setBurner(j, 1, t);
    if (s.spd > 36) s.pitch = Math.min(.2, s.pitch + dt * .35);
    const lift = Math.max(0, s.spd - 46); P.y = GEAR_Y + lift * lift * .012 + Math.sin(s.t * 40) * .01 * (lift ? 0 : 1);
    pose();
    if (R() < .8) { const b = j.localToWorld(new THREE.Vector3(0, 0, -9)); FX.add(b.x, b.y, b.z, 0, .3, 0, .5, 1.4, 3.5, .78, .78, .76, .28, 0, 0); }
    if (P.y > GEAR_Y + 1.5) { s.st = 'climb'; s.t = 0; }
  } else {
    // airborne: gear up, climb out, bank toward the target, bomb run, then climb away
    if (s.st === 'climb' && u.gearK > 0) setGear(j, Math.max(0, u.gearK - dt * 1.1));
    s.spd = s.st === 'turn' ? Math.max(60, s.spd - 25 * dt) : Math.min(s.st === 'run' ? 80 : 95, s.spd + 18 * dt); setBurner(j, s.st === 'run' ? .35 : s.st === 'away' ? 1 : .7, t);
    let tgtY = 40, wantYaw = Math.atan2(s.tx - P.x, s.tz - P.z);
    if (s.st === 'climb' && s.t > .7) s.st = 'turn';
    if (s.st === 'climb' || s.st === 'extend') wantYaw = s.yaw;
    if (s.st === 'extend' && s.t > 2.5) s.st = 'turn';
    if (s.st === 'away') { tgtY = 90; wantYaw = s.yaw; }
    let d = wantYaw - s.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    const rate = clamp(d * 3, -1.5, 1.5); s.yaw += rate * dt;
    s.bank += (-rate * .85 - s.bank) * Math.min(1, dt * 2.5);
    const vy = clamp((tgtY - P.y) * .6, -10, 14); P.y += vy * dt;
    s.pitch += (Math.atan2(vy, s.spd) - s.pitch) * Math.min(1, dt * 2);
    P.x += Math.sin(s.yaw) * s.spd * dt; P.z += Math.cos(s.yaw) * s.spd * dt; pose();
    if (R() < .7) { const b = j.localToWorld(new THREE.Vector3(0, 0, -8)); FX.add(b.x, b.y, b.z, 0, 0, 0, .7, .6, 1.8, .92, .92, .92, .3, 0, 0); }
    const dist = Math.hypot(s.tx - P.x, s.tz - P.z);
    if (s.st === 'turn' && dist < 40 && Math.abs(d) > .3) { s.st = 'extend'; s.t = 0; }
    if (s.st === 'turn' && Math.abs(d) < .35 && dist > 40) { s.st = 'run'; const dx = (s.tx - P.x) / dist, dz = (s.tz - P.z) / dist; s.dir = [dx, dz]; s.drops = []; for (let q = -12; q <= 12; q += 4) s.drops.push([s.tx + dx * q, s.tz + dz * q]); }
    if (s.st === 'run') {
      while (s.drops.length) { const [qx, qz] = s.drops[0], along = (qx - P.x) * s.dir[0] + (qz - P.z) * s.dir[1]; if (along > 22) break; s.drops.shift();
        bomb(P.x, P.y - 1, P.z, qx, qz, s.dmg, 5.5); const bb = u.bombs.find(b => b.visible); if (bb) bb.visible = false; }
      if (!s.drops.length) { s.st = 'away'; s.t = 0; jetSound(); }
    }
    if (s.st === 'away' && s.t > 6) { if (--AIRF.pend <= 0 || s.i === 1) { AIRF.pend = Math.max(0, AIRF.pend); } return true; }
  }
  return false;
}
function setAirJetsVisible() { const busy = SUPS.some(q => q.k === 'ajet'); for (const j of AIRF.jets) j.visible = !busy; }
// --- submarine: approaches from the left at periscope depth, fires, then dives away ---
function makeSub() {
  const g = new THREE.Group(), hull = new THREE.MeshStandardMaterial({ color: 0x1d2125, roughness: .5, metalness: .4 }), dark = matC(0x0e1012, { roughness: .6 }), steel = matC(0x6d7379, { metalness: .8, roughness: .3 });
  const prof = [[0, 15], [.9, 14.5], [1.7, 13.2], [2.2, 11.4], [2.4, 8], [2.4, -6], [2.2, -9.5], [1.6, -12.5], [.9, -14.5], [.4, -15.6]];
  const lg = new THREE.LatheGeometry(prof.map(([r, z]) => new THREE.Vector2(r, z)), 28); lg.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(lg, hull));
  mesh(G.box, matC(0x23282c, { roughness: .7 }), 0, 2.25, 0, 1.4, .2, 22, 0, 0, 0, g); // casing deck
  for (let z = -8; z <= 9; z += 1.6) mesh(G.box, dark, 0, 2.37, z, 1.1, .03, .08, 0, 0, 0, g);
  const sail = new THREE.Group(); sail.position.set(0, 2.2, 4.5); g.add(sail);
  const sg = new THREE.CylinderGeometry(1, 1, 4.2, 20); sg.scale(.75, 1, 2.6); const sm = new THREE.Mesh(sg, hull); sm.position.y = 2.1; sail.add(sm);
  mesh(G.box, hull, 0, 3.6, .2, 6.2, .14, 1.5, 0, 0, 0, sail); // sail planes
  for (const [x, h] of [[0, 2.2], [.35, 1.6], [-.35, 1.2], [.15, 2.8]]) mesh(G.cyl, steel, x, 4.2 + h / 2, -.5 + x, .09, h, .09, 0, 0, 0, sail);
  mesh(G.box, steel, 0, 7.1, -.5, .3, .25, .5, 0, 0, 0, sail);
  mesh(G.box, new THREE.MeshBasicMaterial({ color: 0xff3a2a }), 0, 4.25, 2.6, .12, .12, .12, 0, 0, 0, sail);
  // cruciform stern planes and rudder
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) { const f = new THREE.Group(); f.position.z = -12.5; f.rotation.z = a; g.add(f); mesh(G.box, hull, 0, 2.2, 0, .18, 2.2, 2.4, 0, 0, 0, f); }
  const prop = new THREE.Group(); prop.position.z = -15.7; g.add(prop);
  for (let k = 0; k < 7; k++) mesh(G.box, matC(0x9a7a3a, { metalness: .9, roughness: .3 }), 0, .55, 0, .1, 1.1, .35, 0, 0, 0, (() => { const b = new THREE.Group(); b.rotation.z = k / 7 * TAU; prop.add(b); return b; })());
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1), MT.cross); fl.position.set(0, 6.2, -1.2); fl.rotation.y = Math.PI / 2; sail.add(fl);
  const fl2 = fl.clone(); fl2.rotation.y = -Math.PI / 2; sail.add(fl2);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { prop };
  g.scale.setScalar(1.1);
  return g;
}
function launchSub(x, z, dmg) {
  // the sub comes in from the left of the screen far out at sea (the north of the map) and fires its torpedoes from long range
  const sz = Math.max(250, z + 150);
  const m = makeSub(); m.position.set(260, -1.8, sz); m.rotation.y = -Math.PI / 2; scene.add(m);
  SUPS.push({ k: 'sub', m, tx: x, tz: z, st: 'in', t: 0, dmg, spd: 30, depth: -2.35, fired: 0 });
  try { AU.noise(2, 'lowpass', 140, .25, 1); } catch (_) {}
}
function updateSub(s, dt, t) {
  const m = s.m, P = m.position; s.t += dt; m.userData.prop.rotation.z += dt * 12;
  if (s.st === 'in') {
    s.depth += (-2.35 - s.depth) * dt; P.x -= s.spd * dt;
    if (roundOver()) { s.st = 'dive'; s.t = 0; }
    else if (P.x <= s.tx + 28) { s.st = 'fire'; s.t = 0; }
  } else if (s.st === 'fire') {
    s.spd = Math.max(10, s.spd - 30 * dt); P.x -= s.spd * dt;
    if (s.fired < 2 && s.t > .3 + s.fired * .5) {
      const bow = m.localToWorld(new THREE.Vector3(s.fired ? .9 : -.9, 0, 15)); bow.y = -.35;
      const tz = s.tz + (s.fired ? 2.5 : -2.5), dir = new THREE.Vector3(s.tx - bow.x, 0, tz - bow.z).normalize();
      const tp = new THREE.Mesh(torpGeo, MT.iron); tp.position.copy(bow); tp.lookAt(bow.x + dir.x, -.35, bow.z + dir.z); scene.add(tp);
      const dist = Math.hypot(s.tx - bow.x, tz - bow.z); SUPS.push({ k: 'torp', m: tp, v: dir.multiplyScalar(52), dmg: s.dmg * .6, life: dist / 52 + 1.5 });
      puff(bow.x, .2, bow.z, 18, { sp0: .5, sp1: 3, up0: 1, up1: 4, l0: .6, l1: 1.2, s0: .6, s1: 1.6, r: .95, g: .98, b: 1, a: .8, grav: 6, drag: .6 });
      try { AU.noise(.6, 'lowpass', 500, .3); } catch (_) {} s.fired++;
    }
    if (s.t > 1.8) { s.st = 'dive'; s.t = 0; }
  } else { // dive and slip away under the surface
    s.spd = Math.min(26, s.spd + 6 * dt); P.x -= s.spd * dt; s.depth -= dt * 2.2; m.rotation.z = 0; m.rotation.x = 0;
    m.rotation.set(0, -Math.PI / 2, 0); m.rotateX(.08);
    if (s.t > 5) return true;
  }
  P.y = s.depth + Math.sin(t * 1.2) * .08;
  if (P.y > -4 && R() < .9) { const st = m.localToWorld(new THREE.Vector3(0, 0, -14)); FX.add(st.x + rr(-1, 1), .15, st.z + rr(-1, 1), rr(-.5, .5), .4, rr(-.5, .5), rr(1.2, 2), .8, 2.4, .95, .98, 1, .6, 0, 0); const sl = m.localToWorld(new THREE.Vector3(0, 0, 6)); if (R() < .5) FX.add(sl.x, .2, sl.z, rr(-1, 1), .6, rr(-1, 1), .8, .6, 1.8, .95, .98, 1, .6, 0, 0); }
  return false;
}
function updateAir(dt, t) {
  for (let i = SUPS.length - 1; i >= 0; i--) {
    const s = SUPS[i]; let done = false;
    if (s.k === 'ajet') done = updateAirJet(s, dt, t);
    else if (s.k === 'sub') done = updateSub(s, dt, t);
    else continue;
    if (done) { scene.remove(s.m); SUPS.splice(i, 1); }
  }
  setAirJetsVisible();
  AIRF.radar.rotation.y += dt * 1.4; AIRF.beacon.visible = (t * .8) % 1 < .5;
  AIRF.sock.rotation.y = .6 + Math.sin(t * .4) * .25; AIRF.sock.rotation.z = -.15 + Math.sin(t * 1.3) * .05;
  for (const f of AIRF.flags) { const p = f.geometry.attributes.position, b = f.userData.base; for (let k = 0; k < p.count; k++) { const x = b[k * 3]; p.setZ(k, Math.sin(x * 2.6 - t * 6 + f.id) * .16 * (x / 2.4)); } p.needsUpdate = true; }
}
Object.assign(window.REFORT, { AIRF, launchAirstrike, launchSub, updateAir, makeSub });
