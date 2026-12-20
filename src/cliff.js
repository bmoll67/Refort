/* ================= Cliff defence (V3, wave 20) =================
   The St George's flag stations along the clifftop become gun pits. They open one at a time, nearest the fort first,
   and each takes any turret the Quartermaster sells. A pit is a concrete apron with a pedestal for the turret, a
   sandbag parapet facing the sea, ammunition, a rangefinder, a blast shelter and a numbered board. */
var CLF = { root: new THREE.Group(), order: [], marker: null, boards: {}, pos: {} };
scene.add(CLF.root);
/* nearest the fort first, so the line of pits grows outwards along the cliff */
CLF.order = CLIFF_SLOTS.map((s, i) => i).sort((a, b) => Math.abs(CLIFF_SLOTS[a].x) - Math.abs(CLIFF_SLOTS[b].x));
const cliffOn = () => unlocked('cliff');
const cliffFee = n => price(100 + 40 * n); /* groundwork for the pit, on top of the turret */
/* a pit goes beside its flag pole, set back from the cliff edge by its own radius. The edge is not straight (to the west it runs away
   diagonally), so the pit is stepped back square to the edge, not just in z, and then every point round its rim (out to the level 2
   merlons) is checked against the edge and it is moved further in until the whole pit is on the grass. It tries each side of the pole
   and then further along, and takes the first spot clear of the flag poles, the food vans and the casino */
const CLF_R = 4.45; // the full footprint: apron, sandbags and the concrete merlons of a finished battery
function cliffSpot(x0) {
  const sl = (edgeZ(x0 + 1) - edgeZ(x0 - 1)) / 2, nl = Math.hypot(sl, 1), nx = sl / nl, nz = -1 / nl; /* (nx, nz): square to the edge, pointing inland */
  const z0 = edgeZ(x0); let back = CLF_R + .7, P = null;
  for (let it = 0; it < 14; it++, back += .45) {
    P = { x: x0 + nx * back, z: z0 + nz * back }; let ok = true;
    for (let k = 0; k < 20 && ok; k++) { const a = k / 20 * TAU, qx = P.x + Math.cos(a) * CLF_R, qz = P.z + Math.sin(a) * CLF_R; if (qz > edgeZ(qx) - .45) ok = false; }
    if (ok) break; if (it === 13) P.bad = true; /* no room here: the cliff is cut away beside it (the harbour) */
  }
  P.ry = Math.atan2(-nx, -nz); /* the parapet faces straight out from the edge */
  return P;
}
function cliffPos(n) {
  if (CLF.pos[n]) return CLF.pos[n];
  /* worked out for every station in one go, nearest the fort first, so no two pits can end up on the same patch of grass */
  const obs = [];
  for (const f of CLIFF_SLOTS) obs.push([f.x, f.z, CLF_R + .5]); /* the flag poles themselves */
  if (typeof VANS !== 'undefined') for (const v of VANS) obs.push([v.position.x, v.position.z, CLF_R + 4.2]);
  if (typeof CAS !== 'undefined') obs.push([CAS.x, CAS.z, CAS.r + CLF_R - .2]);
  for (let k = 0; k < CLF.order.length; k++) {
    const s = CLIFF_SLOTS[CLF.order[k]], sd = s.x < 0 ? -1 : 1; let best = null, bc = -1e9;
    for (const dx of [5, -5, 6, -6, 7, -7, 8.5, -8.5, 10, -10, 12, -12, 14, -14, 17, -17]) {
      const P = cliffSpot(s.x + sd * dx); let c = P.bad ? -50 : 1e9; for (const [ox, oz, r] of obs) c = Math.min(c, Math.hypot(P.x - ox, P.z - oz) - r);
      if (c >= 0) { best = P; break; } if (c > bc) { bc = c; best = P; }
    }
    CLF.pos[k] = best; obs.push([best.x, best.z, CLF_R * 2 + .8]);
  }
  return CLF.pos[n];
}
/* spectators move out of a pit that is dug where they were standing */
function cliffClear(P) {
  if (typeof CROWD === 'undefined') return;
  for (const f of CROWD) { const dx = f.x - P.x, dz = f.z - P.z, d = Math.hypot(dx, dz); if (d < 5.6 && f.g) { const k = 5.9 / Math.max(d, .01), a = d < .01 ? [0, -5.9] : [dx * k, dz * k]; f.x = P.x + a[0]; f.z = P.z + a[1]; f.g.position.x = f.x; f.g.position.z = f.z; } }
}
function cliffNext() { const C = RUN.cliff || []; for (let n = 0; n < CLF.order.length; n++) if (!C[n]) return n; return -1; }
function cliffBoard(n) {
  if (CLF.boards[n]) return CLF.boards[n];
  const t = tex(128, 64, (c, W, H) => { c.fillStyle = '#3f4a35'; c.fillRect(0, 0, W, H); c.strokeStyle = '#d8d2b8'; c.lineWidth = 4; c.strokeRect(4, 4, W - 8, H - 8);
    c.fillStyle = '#e8e2c8'; c.font = '700 34px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PIT ' + (n + 1), W / 2, H / 2 + 2); });
  return CLF.boards[n] = new THREE.MeshStandardMaterial({ map: t, roughness: .8 });
}
var CLF_G = null;
function cliffGeo() {
  if (CLF_G) return CLF_G;
  const g = CLF_G = {};
  g.oct = new THREE.CylinderGeometry(1, 1, 1, 8); g.oct.rotateY(Math.PI / 8);
  g.arch = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true, -Math.PI / 2, Math.PI); g.arch.rotateX(-Math.PI / 2); /* a half pipe on its side: the corrugated blast shelter */
  g.tube = new THREE.CylinderGeometry(.5, .5, 1, 8);
  g.corr = tex(64, 64, (c, W, H) => { for (let x = 0; x < W; x++) { const v = 120 + Math.sin(x / W * Math.PI * 16) * 46; c.fillStyle = `rgb(${v * .86 | 0},${v * .9 | 0},${v * .84 | 0})`; c.fillRect(x, 0, 1, H); }
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(110,70,40,${Math.random() * .25})`; c.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 5, 3 + Math.random() * 12); } }, 3, 1);
  g.mCorr = new THREE.MeshStandardMaterial({ map: g.corr, roughness: .6, metalness: .55, side: THREE.DoubleSide });
  g.mConc = matC(0x8d8a82, { roughness: .95 }); g.mConc2 = matC(0x747169, { roughness: .95 }); g.mOlive = matC(0x4d5a3c, { roughness: .7, metalness: .2 });
  g.mBrass = matC(0xc9a44a, { roughness: .35, metalness: .85 }); g.mGlass = matC(0x1c2a33, { roughness: .1, metalness: .9 }); g.mRed = matC(0xb3261e, { roughness: .6 });
  return g;
}
/* one gun pit, built around its own origin with the sea along +z. lvl follows the turret: more parapet and kit as it is upgraded */
function makeCliffPit(n, lvl) {
  const Gc = cliffGeo(), k = new Kit(), bagC = [0xd8c9a2, 0xc9b98f, 0xe0d2ae, 0xbfae84];
  seed = 7000 + n * 31;
  /* apron, kerb and the pedestal the turret is bolted to */
  k.add(Gc.oct, Gc.mConc, 0, .12, 0, 3.7, .24, 3.7); k.add(Gc.oct, Gc.mConc2, 0, .06, 0, 3.95, .12, 3.95);
  k.add(G2.cyl, Gc.mConc2, 0, .5, 0, 3.3, .56, 3.3); k.add(G2.cyl, MT.iron, 0, .8, 0, 3.05, .06, 3.05);
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.add(G.cyl6, MT.metal, Math.sin(a) * 1.58, .5, Math.cos(a) * 1.58, .12, .5, .12, 0, a, Math.PI / 2); } /* holding-down bolts */
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; k.add(G.box, Gc.mConc, Math.sin(a) * 1.95, .3, Math.cos(a) * 1.95, .5, .36, .9, 0, a, 0); } /* buttresses */
  /* sandbag parapet facing the sea, open at the back */
  const rows = 2 + (lvl > 0 ? 1 : 0) + (lvl > 1 ? 1 : 0), a0 = -2.15, a1 = 2.15;
  for (let row = 0; row < rows; row++) { const rad = 3.45 - row * .07, m = Math.round((a1 - a0) * rad / .95);
    for (let i = 0; i <= m; i++) { const a = a0 + (i + (row % 2) * .5) / m * (a1 - a0); if (a > a1) continue; if (row >= 2 && Math.abs(a) < .5) continue; /* a dip to fire through */
      k.add(G.bag, MT.bag, Math.sin(a) * rad, .44 + row * .38, Math.cos(a) * rad, 1.0, .44, .6, srr(-.05, .05), a + Math.PI / 2, 0, bagC[Math.floor(srnd() * 4)]); } }
  for (const sx of [-1, 1]) k.add(G.box, MT.wood, sx * 2.9, .75, -2.05, .16, 1.1, .16, 0, 0, 0, 0x8a6a44); /* revetting posts at the ends of the parapet */
  /* duckboards and a step at the entrance */
  for (let i = 0; i < 5; i++) k.add(G.box, MT.wood, -.8 + i * .4, .28, -3.1, .32, .06, 1.5, 0, srr(-.03, .03), 0, 0xa58a62);
  k.add(G.box, Gc.mConc2, 0, .09, -4.15, 2.2, .18, .7);
  /* ready-use ammunition: lockers, crates and a stack of shells */
  k.add(G.box, Gc.mOlive, -2.35, .62, -1.2, .7, .76, 1.3, 0, .35, 0); k.add(G.box, MT.iron, -2.35, 1.02, -1.2, .74, .05, 1.34, 0, .35, 0);
  k.add(G.box, MT.wood, 2.3, .5, -1.5, 1.0, .5, .7, 0, -.3, 0, 0xb08a58); k.add(G.box, MT.wood, 2.35, .95, -1.45, .8, .4, .6, 0, .15, 0, 0x9c7a4c);
  k.add(G.box, MT.iron, 2.3, .5, -1.5, 1.04, .06, .74, 0, -.3, 0);
  for (let i = 0; i < 5; i++) k.add(G.cyl, Gc.mBrass, 1.5 + (i % 3) * .2 + (i > 2 ? .1 : 0), .34 + (i > 2 ? .17 : 0), -2.5, .18, .7, .18, Math.PI / 2, .2, 0);
  for (let i = 0; i < 2; i++) k.add(G.box, Gc.mOlive, -1.7 - i * .34, .46, -2.6, .26, .44, .5, 0, .1 * i, 0); /* jerry cans */
  /* rangefinder on its tripod */
  { const rx = -2.55, rz = .55; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; k.add(G.cyl6, MT.iron, rx + Math.sin(a) * .22, .88, rz + Math.cos(a) * .22, .05, 1.3, .05, Math.cos(a) * .32, 0, -Math.sin(a) * .32); }
    k.add(Gc.tube, Gc.mOlive, rx, 1.58, rz, .16, 1.3, .16, 0, 0, Math.PI / 2); for (const s of [-1, 1]) k.add(G.cyl, Gc.mGlass, rx + s * .6, 1.58, rz + .1, .13, .08, .13, Math.PI / 2, 0, 0); k.add(G.box, MT.iron, rx, 1.5, rz - .08, .14, .16, .2); }
  /* field telephone on a post, and the numbered board */
  k.add(G.box, MT.wood, 2.75, .9, .5, .12, 1.4, .12, 0, 0, 0, 0x7a5c3a); k.add(G.box, Gc.mOlive, 2.72, 1.35, .42, .3, .36, .2); k.add(G.cyl6, MT.iron, 2.72, 1.56, .42, .06, .26, .06, 0, 0, Math.PI / 2);
  k.add(G.box, MT.wood, -1.5, .75, -3.85, .1, 1.3, .1, 0, 0, 0, 0x7a5c3a); k.add(G.box, cliffBoard(n), -1.5, 1.25, -3.92, .95, .46, .05);
  if (lvl > 0) { /* a corrugated blast shelter on a low concrete footing, and a storm lantern */
    k.add(G.box, Gc.mConc2, 3.0, .22, -3.1, 1.9, .2, 2.3, 0, -.25, 0); k.add(Gc.arch, Gc.mCorr, 3.0, .3, -3.1, .85, 1.0, 2.1, 0, -.25, 0);
    for (let i = 0; i < 4; i++) k.add(G.bag, MT.bag, 3.0 - .9 * Math.cos(.25) + (i % 2 ? 1.8 * Math.cos(.25) : 0), .46, -3.1 + (i < 2 ? -.5 : .5), .9, .4, .55, 0, -.25 + Math.PI / 2, 0, bagC[i]);
    k.add(G.cyl6, MT.iron, -2.9, 1.35, -2.05, .06, .3, .06); k.add(G.sph, MT.glow, -2.9, 1.14, -2.05, .16, .2, .16); }
  if (lvl > 1) { /* the finished battery: concrete merlons outside the bags, a searchlight and a pennant mast */
    for (const a of [-1.55, -.95, .95, 1.55]) k.add(G.box, Gc.mConc, Math.sin(a) * 4.0, .7, Math.cos(a) * 4.0, 1.5, 1.4, .5, 0, a, 0);
    k.add(G.cyl6, MT.iron, -3.0, 1.2, 1.9, .1, 2.0, .1); k.add(G2.cyl, Gc.mOlive, -3.0, 2.35, 1.95, .6, .45, .6, Math.PI / 2 - .25, .5, 0); k.add(G2.cyl, MT.glow, -2.86, 2.41, 2.18, .5, .04, .5, Math.PI / 2 - .25, .5, 0);
    k.add(G.cyl6, MT.wood, 3.3, 1.9, 1.4, .08, 3.4, .08, 0, 0, 0, 0xe8e2d4); k.add(G.box, Gc.mRed, 3.62, 3.4, 1.4, .6, .34, .03); }
  const grp = k.build(); grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); grp.userData.pit = true; return grp;
}
function placeCliff() {
  if (!CLF) return; /* called while the page is still loading, before this file has run */
  for (let i = CLF.root.children.length - 1; i >= 0; i--) { const o = CLF.root.children[i]; CLF.root.remove(o); o.traverse(q => { if (q.isInstancedMesh) q.dispose(); }); }
  CLF.marker = null; if (!RUN) return;
  const C = RUN.cliff || (RUN.cliff = []);
  if (!cliffOn()) { for (const t of C) if (t) t.m = null; return; }
  C.forEach((t, n) => {
    if (!t || n >= CLF.order.length || !TT[t.type]) { if (t) t.m = null; return; }
    const P = cliffPos(n), pit = makeCliffPit(n, t.lvl); pit.position.set(P.x, Y, P.z); pit.rotation.y = P.ry; CLF.root.add(pit); cliffClear(P);
    t.m = makeTurret(t.type, t.lvl); t.m.g.position.set(P.x, Y + .83, P.z); t.m.g.userData.turret = true; t.m.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); CLF.root.add(t.m.g);
  });
  const nx = cliffNext();
  if (nx >= 0) { const P = cliffPos(nx), r = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.2, 36), new THREE.MeshBasicMaterial({ color: 0xffd65a, transparent: true, opacity: .8, depthWrite: false, side: THREE.DoubleSide }));
    r.rotation.x = -Math.PI / 2; r.position.set(P.x, Y + .12, P.z); r.renderOrder = 6; r.visible = false; CLF.root.add(r); CLF.marker = r; }
}
function updateCliff(t) { if (CLF && CLF.marker) { CLF.marker.visible = GAME.state === 'shop'; CLF.marker.material.opacity = .45 + Math.sin(t * 5) * .35; } }
/* the Quartermaster's Cliff defence section */
function cliffShop() {
  if (!cliffOn()) return V3_LIVE ? `<h3>Cliff defence: coastal turrets</h3><p class="note">Clear wave ${UNLOCKS.cliff.wave} to turn the flag stations along the clifftop into gun pits.</p>` : '';
  const C = RUN.cliff || (RUN.cliff = []), N = CLF.order.length, built = C.filter(Boolean).length, tot = C.reduce((q, tu) => q + (tu ? turDps(tu) : 0), 0);
  let h = `<h3>Cliff defence: coastal turrets <span class="hst">(${built} of ${N} gun pits${tot ? `, ${fmtN(tot)} damage/s in all` : ''})</span></h3>`;
  C.forEach((tu, n) => {
    if (!tu || !TT[tu.type]) return; const T = TT[tu.type];
    h += `<div class="row tw"><div><b>Pit ${n + 1}: ${T.short} ${ROMAN[tu.lvl]}${turDps(tu) ? ` <span class="hst">(${fmtN(turDps(tu))} damage/s, ${Math.round(turRange(tu))}m range)</span>` : ''}</b><small>${T.desc}</small></div><div class="bx">${tu.lvl < 2 ? btn('cup' + n, turCost(tu.type, tu.lvl + 1), 'Up ') : ''}<button class="buy ghost" data-a="csell${n}">Sell</button></div><div class="taim">Target: ${TAIM.map(([k, nm]) => `<button class="${(tu.aim || 'shore') === k ? 'on' : ''}" data-a="caim${n}:${k}">${nm}</button>`).join('')}</div></div>`;
  });
  const nx = cliffNext();
  if (nx >= 0) { const fee = cliffFee(nx);
    h += `<div class="row col"><div><b>Pit ${nx + 1}: not dug yet</b><small>Dig a gun pit at the next flag station along the cliff and pick its turret. The ${fmtCoin(fee)} coins of groundwork are included in each price, and every pit further out costs a little more.</small></div><div class="bx">${Object.keys(TT).filter(k => !TT[k].lock || RUN.mod[TT[k].lock]).map(k => btn('cnew' + nx + ':' + k, turCost(k, 0) + fee, TT[k].short + ' ')).join('')}</div></div>`; }
  else h += `<p class="note">Every flag station along the cliff is manned.</p>`;
  return h;
}
/* Quartermaster clicks for the cliff. Returns true when the action was one of ours */
function cliffAct(a, pay) {
  const m = a.match(/^c(new|up|sell|aim)(\d+)(?::(.+))?$/); if (!m || !cliffOn()) return false;
  const C = RUN.cliff || (RUN.cliff = []), n = +m[2], tu = C[n];
  if (m[1] === 'new') { const k = m[3]; if (!TT[k] || tu || n !== cliffNext()) return true; const c = turCost(k, 0) + cliffFee(n); if (pay(c)) { C[n] = { type: k, lvl: 0, paid: c }; placeCliff(); AU.build(); } }
  else if (!tu) return true;
  else if (m[1] === 'up') { const c = turCost(tu.type, tu.lvl + 1); if (tu.lvl < 2 && pay(c)) { tu.lvl++; tu.paid += c; placeCliff(); AU.build(); } }
  else if (m[1] === 'sell') { RUN.coins += Math.round(tu.paid * .5); C[n] = null; while (C.length && !C[C.length - 1]) C.pop(); placeCliff(); }
  else if (m[1] === 'aim') { tu.aim = m[3]; tu.tg = null; }
  return true;
}
Object.assign(window.REFORT, { CLF, placeCliff, cliffPos, cliffNext, cliffOn, makeCliffPit });
placeCliff();
