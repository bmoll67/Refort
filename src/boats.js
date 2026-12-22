// ================= rigid-hulled inflatable boats =================
const BT = {
  dinghy: { name: 'Dinghy', len: 4.8, beam: 2.05, tubeR: .25, motors: 1, ms: .75, hp: 30, spd: 6.5, dmg: 8, gold: 6, tube: 0x3b3f45, hull: 0xe6e6e2, deck: 0x6c7074, cowl: 0x1c1d1f, cans: 2 },
  runner: { name: 'Runner', len: 6.4, beam: 2.3, tubeR: .27, motors: 1, ms: 1.15, hp: 26, spd: 11, dmg: 10, gold: 9, tube: 0x1e2023, hull: 0x2a2c30, deck: 0x3b3e42, cowl: 0xeaeaea, stripe: 0xd23a2c, sleek: true },
  cargo: { name: 'Cargo RHIB', len: 8.2, beam: 2.9, tubeR: .33, motors: 2, ms: 1.1, hp: 95, spd: 4.7, dmg: 18, gold: 15, tube: 0xd45a22, hull: 0x30353a, deck: 0x55595e, cowl: 0x1c1d1f, cargo: true, aframe: true, cans: 4 },
  armour: { name: 'Armoured RHIB', len: 8.6, beam: 3.0, tubeR: .34, motors: 2, ms: 1.25, hp: 210, spd: 4.2, dmg: 26, gold: 24, tube: 0x474d44, hull: 0x3b4139, deck: 0x4a4f48, cowl: 0x2d3229, armour: true, aframe: true },
  trawler: { name: 'Trawler', len: 15, beam: 4.8, hp: 900, spd: 3.3, dmg: 45, gold: 120, ship: 'trawler', boss: true, hull: 0x1f3d5c },
  cargoship: { name: 'Cargo ship', len: 30, beam: 8, hp: 3600, spd: 2.3, dmg: 150, gold: 420, ship: 'cargo', boss: true, hull: 0x262a2e },
  coastguard: { name: 'Coastguard cutter', len: 22, beam: 6, hp: 2600, spd: 3.6, dmg: 120, gold: 300, ship: 'patrol', boss: true, hull: 0xe9ebec, spawner: true },
  mother: { name: 'Mothership', len: 12, beam: 3.9, tubeR: .46, motors: 3, ms: 1.5, hp: 720, spd: 3.1, dmg: 60, gold: 90, tube: 0x222528, hull: 0x60656c, deck: 0x4c5055, cowl: 0x1c1d1f, cabin: true, aframe: true, boss: true, cans: 6 },
};

function tubeAlong(curve, r, mat, segs = 64, rad = 10) {
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, r, rad, false), mat);
}
function makeOutboard(ms, T) {
  const g = new THREE.Group(), cowl = matC(T.cowl, { roughness: .35, metalness: .2 }), dark = matC(0x141516, { roughness: .5 }), alu = matC(0x9ea3a8, { roughness: .35, metalness: .8 });
  // clamp bracket + trim rams
  mesh(G.box, dark, 0, -.05, .1, .36, .42, .18, 0, 0, 0, g);
  mesh(G.cyl, alu, -.12, -.12, -.02, .05, .38, .05, .5, 0, 0, g);
  mesh(G.cyl, alu, .12, -.12, -.02, .05, .38, .05, .5, 0, 0, g);
  // upper cowling (rounded) and lower cowl
  const hood = new THREE.CylinderGeometry(.5, .5, 1, 18, 1, false, -Math.PI / 2, Math.PI); hood.rotateX(Math.PI / 2); hood.rotateY(Math.PI / 2);
  mesh(hood, cowl, 0, .44, -.24, .56, .5, .82, 0, 0, 0, g);
  mesh(G.box, cowl, 0, .32, -.24, .56, .26, .82, 0, 0, 0, g);
  mesh(G.sph, cowl, 0, .44, -.64, .56, .5, .22, 0, 0, 0, g);
  mesh(G.sph, cowl, 0, .44, .16, .56, .5, .18, 0, 0, 0, g);
  for (const sx of [-1, 1]) { mesh(G.box, matC(0xe8e8e4, { roughness: .4 }), sx * .285, .42, -.28, .01, .07, .4, 0, 0, 0, g); mesh(G.box, matC(0x9a9fa4, { roughness: .3, metalness: .6 }), sx * .285, .55, -.5, .01, .1, .12, 0, 0, 0, g); }
  mesh(G.box, dark, 0, .14, -.22, .56, .06, .7, 0, 0, 0, g);
  mesh(G.box, matC(T.stripe || 0xc8c8c8, { roughness: .4 }), 0, .44, -.24, .6, .05, .8, 0, 0, 0, g);
  mesh(G.box, dark, 0, .62, -.6, .2, .08, .06, 0, 0, 0, g); // rear vent
  // tiller / steering arm
  mesh(G.box, dark, 0, .08, .16, .08, .06, .3, 0, 0, 0, g);
  // midsection (tapered)
  const mid = new THREE.CylinderGeometry(.2, .28, 1, 4); mid.rotateY(Math.PI / 4);
  mesh(mid, cowl, 0, -.48, -.22, .55, .85, .9, 0, 0, 0, g);
  // anti-ventilation plate
  mesh(G.box, alu, 0, -.88, -.26, .5, .03, .56, 0, 0, 0, g);
  // gearcase torpedo + skeg
  mesh(G.sph, dark, 0, -1.02, -.2, .17, .17, .62, 0, 0, 0, g);
  mesh(G.box, dark, 0, -1.2, -.12, .03, .3, .3, 0, 0, 0, g);
  mesh(G.box, dark, 0, -.96, -.15, .05, .2, .2, 0, 0, 0, g);
  // propeller (spins)
  const prop = new THREE.Group(); prop.position.set(0, -1.02, -.56); prop.userData.keep = true; prop.userData.prop = true;
  mesh(G.cyl, alu, 0, 0, 0, .1, .12, .1, Math.PI / 2, 0, 0, prop);
  for (let i = 0; i < 3; i++) {
    const b = new THREE.Group(); b.rotation.z = i * TAU / 3; prop.add(b);
    mesh(G.box, alu, 0, .14, 0, .14, .26, .02, .35, 0, 0, b);
  }
  g.add(prop);
  g.scale.setScalar(ms);
  return g;
}
function makeRIB(T) {
  const root = new THREE.Group();
  const L = T.len, s = L / 6, b = T.beam / 2 - T.tubeR, tr = T.tubeR;
  const yT = .44 * s, keelY = -.32 * s, chineY = .06 * s;
  const tubeM = T.tubeMap ? std({ color: T.tube, map: T.tubeMap, roughness: .55 }) : matC(T.tube, { roughness: .55 }), hullM = T.hullMap ? std({ color: T.hull, map: T.hullMap, roughness: .4 }) : matC(T.hull, { roughness: .4 }), deckM = std({ color: T.deck, map: TX.deck, roughness: .9 });
  const dark = matC(0x16181a, { roughness: .6 }), alu = matC(0xb0b5ba, { roughness: .3, metalness: .85 });
  // tube outline (port side stern→bow), then mirrored
  const prof = [[-1, -.5, 0], [-1, -.22, 0], [-.97, .06, .03], [-.86, .22, .08], [-.64, .35, .17], [-.34, .44, .27], [0, .49, .33]];
  const pts = [];
  for (const p of prof) pts.push(new THREE.Vector3(p[0] * b, yT + p[2] * s, p[1] * L));
  for (let i = prof.length - 2; i >= 0; i--) { const p = prof[i]; pts.push(new THREE.Vector3(-p[0] * b, yT + p[2] * s, p[1] * L)); }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  root.add(tubeAlong(curve, tr, tubeM, 72, 14));
  // tube cones at stern
  for (const sx of [-1, 1]) {
    const cone = new THREE.ConeGeometry(tr, tr * 2.4, 14); cone.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(cone, tubeM); m.position.set(sx * b, yT, -L * .5 - tr * 1.2); root.add(m);
    mesh(G.cyl, dark, sx * b, yT, -L * .5 - tr * 2.3, tr * .3, .08, tr * .3, Math.PI / 2, 0, 0, root);
  }
  // rubbing strake + lifeline + tube seams
  const off = (k, dy) => new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x * (b + tr * k) / b, p.y + dy, p.z * (1 + tr * k * .1 / L))), false, 'centripetal');
  root.add(tubeAlong(off(.78, -tr * .55), tr * .2, dark, 72, 6));
  root.add(tubeAlong(off(.7, tr * .5), .025 * s, matC(0xd9cfb4, { roughness: .9 }), 72, 4));
  if (T.stripe) root.add(tubeAlong(off(.55, tr * .62), tr * .12, matC(T.stripe), 72, 6));
  for (let i = 1; i < 6; i++) {
    const u = i / 12, p = curve.getPointAt(u), q = curve.getPointAt(1 - u);
    for (const pp of [p, q]) {
      mesh(G.box, dark, pp.x * (b + tr * .9) / b, pp.y + tr * .3, pp.z, .05, .12 * s, .18 * s, 0, 0, 0, root);
    }
  }
  // hull: V section extruded, bow tapered and raised
  {
    const hb = b + tr * .25;
    const sh = new THREE.Shape();
    sh.moveTo(-hb * .92, yT - .05); sh.lineTo(-hb * .82, chineY); sh.lineTo(-hb * .1, keelY + .04); sh.lineTo(0, keelY); sh.lineTo(hb * .1, keelY + .04); sh.lineTo(hb * .82, chineY); sh.lineTo(hb * .92, yT - .05);
    const depth = L * .97;
    const eg = new THREE.ExtrudeGeometry(sh, { depth, steps: 14, bevelEnabled: false });
    const p = eg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const t = z / depth;
      if (t > .48) { const k = (t - .48) / .52; x *= 1 - .9 * Math.pow(k, 1.6); y = lerp(y, yT - .05, Math.pow(k, 1.8) * .92); }
      p.setXYZ(i, x, y, z - L * .5);
    }
    eg.computeVertexNormals();
    const hm = new THREE.Mesh(eg, hullM); root.add(hm);
    // spray chines (strakes)
    for (const sx of [-1, 1]) mesh(G.box, hullM, sx * hb * .55, (chineY + keelY) / 2, -L * .1, .05, .04, L * .6, 0, 0, sx * -.5, root);
  }
  // deck
  {
    const sh = new THREE.Shape(); const di = .97;
    const inner = prof.map(p => [p[0] * (b - tr * .6), p[1] * L * di]);
    sh.moveTo(inner[0][0], -inner[0][1]); for (const q of inner) sh.lineTo(q[0], -q[1]);
    for (let i = inner.length - 2; i >= 0; i--) sh.lineTo(-inner[i][0], -inner[i][1]);
    const dg = new THREE.ShapeGeometry(sh); dg.rotateX(-Math.PI / 2);
    const d = new THREE.Mesh(dg, deckM); d.position.y = yT - .12 * s; root.add(d);
  }
  // transom
  mesh(G.box, hullM, 0, (yT + keelY) / 2 + .05, -L * .5 + .04, (b + tr * .2) * 1.7, yT - keelY, .1, 0, 0, 0, root);
  mesh(G.box, dark, 0, yT + .02, -L * .5 + .1, b * 1.2, .14 * s, .22 * s, 0, 0, 0, root); // motor pad
  // bow: towing eye, bow locker / seat
  mesh(G.cyl, alu, 0, yT + .35 * s, L * .5, .06 * s, .05, .06 * s, 0, 0, 0, root);
  mesh(new THREE.TorusGeometry(.08 * s, .02 * s, 6, 12), alu, 0, yT + .3 * s, L * .505, 1, 1, 1, 0, Math.PI / 2, 0, root);
  mesh(G.box, matC(0x2b2e31, { roughness: .7 }), 0, yT + .05 * s, L * .28, b * .95, .32 * s, L * .14, 0, 0, 0, root);
  mesh(G.box, matC(0x1d2023, { roughness: .9 }), 0, yT + .23 * s, L * .27, b * .9, .06 * s, L * .12, 0, 0, 0, root);
  // console
  const cz = T.cabin ? L * .08 : L * .02;
  if (!T.cabin) {
    const cw = (T.sleek ? .7 : .8) * s, ch = (T.sleek ? .78 : .95) * s, cd = .62 * s;
    mesh(G.box, matC(0xeeeeea, { roughness: .35 }), 0, yT - .1 * s + ch / 2, cz, cw, ch, cd, 0, 0, 0, root);
    mesh(G.box, dark, 0, yT - .1 * s + ch + .02, cz - .05 * s, cw * .9, .05 * s, cd * .6, -.4, 0, 0, root);
    // instrument panel & windscreen
    mesh(G.box, matC(0x0e1012, { roughness: .2, metalness: .4 }), 0, yT - .1 * s + ch * .92, cz - cd * .35, cw * .7, .22 * s, .04, -.5, 0, 0, root);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(cw * .95, .42 * s), new THREE.MeshStandardMaterial({ color: 0x9cc6d6, roughness: .05, metalness: .3, transparent: true, opacity: .55, side: THREE.DoubleSide }));
    ws.position.set(0, yT - .1 * s + ch + .18 * s, cz + cd * .3); ws.rotation.x = -.45; root.add(ws);
    // steering wheel, throttle, compass
    mesh(new THREE.TorusGeometry(.16 * s, .022 * s, 6, 16), dark, -.12 * s, yT - .1 * s + ch * .78, cz - cd * .55, 1, 1, 1, -.55, 0, 0, root);
    mesh(G.cyl, alu, .18 * s, yT - .1 * s + ch * .85, cz - cd * .5, .03, .22 * s, .03, .6, 0, 0, root);
    mesh(G.sph, dark, .18 * s, yT - .1 * s + ch * .85 + .1 * s, cz - cd * .5 - .06, .07 * s, .07 * s, .07 * s, 0, 0, 0, root);
    mesh(G.sph, dark, 0, yT - .1 * s + ch + .05, cz + cd * .15, .14 * s, .1 * s, .14 * s, 0, 0, 0, root);
    // grab rail around console front
    const gr = new THREE.CatmullRomCurve3([[-cw * .55, ch * .5, -cd * .2], [-cw * .55, ch * .55, cd * .55], [0, ch * .58, cd * .7], [cw * .55, ch * .55, cd * .55], [cw * .55, ch * .5, -cd * .2]].map(a => new THREE.Vector3(a[0], yT - .1 * s + a[1], cz + a[2])));
    root.add(tubeAlong(gr, .025 * s, alu, 24, 5));
    // jockey seat with backrest
    const sz = cz - L * .14;
    mesh(G.box, matC(0xdedfdc, { roughness: .4 }), 0, yT + .2 * s, sz, cw * .9, .6 * s, .5 * s, 0, 0, 0, root);
    mesh(G.box, matC(0x23272b, { roughness: .9 }), 0, yT + .55 * s, sz, cw * .95, .12 * s, .55 * s, 0, 0, 0, root);
    mesh(G.box, matC(0x23272b, { roughness: .9 }), 0, yT + .85 * s, sz - .25 * s, cw * .9, .45 * s, .1 * s, 0, 0, 0, root);
    // leaning post handles
    for (const sx of [-1, 1]) mesh(G.cyl, alu, sx * cw * .5, yT + .7 * s, sz, .03, .4 * s, .03, 0, 0, 0, root);
  } else {
    // wheelhouse cabin
    const cw = 2.1 * s * .55, ch = 1.35 * s, cd = 2.4 * s * .5;
    mesh(G.box, matC(0xe9e9e4, { roughness: .35 }), 0, yT + ch / 2 - .05, cz, cw, ch, cd, 0, 0, 0, root);
    mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), 0, yT + ch * .72, cz, cw * 1.01, ch * .28, cd * 1.01, 0, 0, 0, root);
    mesh(G.box, matC(0xcfd0cb, { roughness: .4 }), 0, yT + ch + .04, cz - .1, cw * 1.12, .1, cd * 1.15, 0, 0, 0, root);
    mesh(G.box, dark, 0, yT + ch * .35, cz - cd * .5 - .01, cw * .35, ch * .6, .04, 0, 0, 0, root); // door
    // mast with radar & lights
    mesh(G.cyl, alu, 0, yT + ch + .7 * s, cz - .2, .06, 1.3 * s, .06, 0, 0, 0, root);
    mesh(G.box, dark, 0, yT + ch + .55 * s, cz - .2, 1.1 * s, .08, .14, 0, 0, 0, root);
    const radar = new THREE.Group(); radar.position.set(0, yT + ch + 1.35 * s, cz - .2); radar.userData.keep = true; radar.userData.radar = true;
    mesh(G.box, matC(0xf2f2ee), 0, 0, 0, 1.2 * s, .12, .16, 0, 0, 0, radar); root.add(radar);
    mesh(G.cyl, matC(0xf2f2ee), 0, yT + ch + .2, cz + .5, .3 * s, .25, .3 * s, 0, 0, 0, root);
    // searchlight
    mesh(G.cyl, alu, 0, yT + ch + .2, cz + cd * .45, .22, .3, .22, Math.PI / 2, 0, 0, root);
    mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), 0, yT + ch + .2, cz + cd * .45 + .16, .3, .3, .06, 0, 0, 0, root);
    // fenders along sides
    for (let i = 0; i < 3; i++) for (const sx of [-1, 1]) mesh(G.cyl, matC(0x1c3d7a), sx * (b + tr * 1.2), yT - .1, -L * .2 + i * L * .18, .16, .55, .16, 0, 0, 0, root);
  }
  // A-frame with nav light
  if (T.aframe) {
    const az = -L * .4;
    for (const sx of [-1, 1]) mesh(G.cyl, alu, sx * b * .8, yT + .9 * s, az, .05 * s, 1.9 * s, .05 * s, 0, 0, sx * -.12, root);
    mesh(G.cyl, alu, 0, yT + 1.82 * s, az, .05 * s, b * 1.45, .05 * s, 0, 0, Math.PI / 2, root);
    mesh(G.cyl, matC(0xf0f0ea), 0, yT + 1.95 * s, az, .2 * s, .14 * s, .2 * s, 0, 0, 0, root);
    mesh(G.cyl, dark, b * .5, yT + 2.5 * s, az, .02, 1.3 * s, .02, 0, 0, .1, root);
    const nl = mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), -b * .5, yT + 1.92 * s, az, .09, .09, .09, 0, 0, 0, root);
  }
  // nav lights at bow
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xff3030 }), -b * .45, yT + .3 * s, L * .38, .07 * s, .07 * s, .07 * s, 0, 0, 0, root);
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0x30ff60 }), b * .45, yT + .3 * s, L * .38, .07 * s, .07 * s, .07 * s, 0, 0, 0, root);
  // fuel cans
  for (let i = 0; i < (T.cans || 0); i++) {
    const x = (i % 2 ? 1 : -1) * b * .55, z = -L * .36 + Math.floor(i / 2) * .5 * s;
    mesh(G.box, matC(0xc4261c, { roughness: .45 }), x, yT + .1 * s, z, .3 * s, .42 * s, .18 * s, 0, rr(-.2, .2), 0, root);
    mesh(G.cyl, matC(0x1a1a1a), x, yT + .34 * s, z + .05, .05 * s, .06 * s, .05 * s, 0, 0, 0, root);
  }
  // cargo under tarps
  if (T.cargo) {
    for (let i = 0; i < 3; i++) {
      const z = -L * .25 + i * L * .17, w = b * 1.3, h = rr(.5, .8) * s;
      mesh(G.box, matC(0x2f4f3a, { roughness: .95 }), 0, yT + h / 2 - .05, z, w, h, L * .14, 0, rr(-.05, .05), 0, root);
      mesh(G.sph, matC(0x2f4f3a, { roughness: .95 }), 0, yT + h - .05, z, w * 1.02, .3 * s, L * .15, 0, 0, 0, root);
      for (const dz of [-.3, .3]) mesh(G.box, matC(0xd2b57a), 0, yT + h * .55, z + dz * L * .12, w * 1.04, h * 1.2, .03, 0, 0, 0, root);
    }
  }
  // armour plating with rivets
  if (T.armour) {
    const pm = matC(0x5b6257, { roughness: .5, metalness: .6 });
    for (const sx of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const z = -L * .36 + i * L * .2;
        mesh(G.box, pm, sx * (b + tr * .2), yT + .5 * s, z, .06, .45 * s, L * .195, 0, 0, sx * .1, root);
        for (let r = 0; r < 3; r++) mesh(G.sph, alu, sx * (b + tr * .26), yT + .6 * s, z - L * .07 + r * L * .07, .05, .05, .05, 0, 0, 0, root);
      }
    }
    mesh(G.box, pm, 0, yT + .5 * s, L * .34, b * 1.4, .45 * s, .06, -.3, 0, 0, root);
    // armoured shield around console
    mesh(G.box, pm, 0, yT + 1.1 * s, L * .07, 1.1 * s, .7 * s, .07, -.15, 0, 0, root);
    mesh(G.box, matC(0x111111), 0, yT + 1.2 * s, L * .075, .7 * s, .1 * s, .08, -.15, 0, 0, root);
  }
  // tube D-ring handles, bow line coil, anchor, lifebuoy, cool box, T-top
  const ring = new THREE.TorusGeometry(.09 * s, .018 * s, 5, 10);
  for (const u of [.12, .22, .32, .68, .78, .88]) { const p = curve.getPointAt(u); mesh(ring, dark, p.x * (b + tr * .55) / b, p.y + tr * .85, p.z, 1, 1, 1, 0, Math.PI / 2, 0, root); }
  mesh(new THREE.TorusGeometry(.14 * s, .045 * s, 6, 14), matC(0xd9cfb4, { roughness: .9 }), b * .35, yT + .02, L * .38, 1, 1, 1, Math.PI / 2, 0, 0, root);
  mesh(new THREE.TorusGeometry(.1 * s, .045 * s, 6, 14), matC(0xd9cfb4, { roughness: .9 }), b * .35, yT + .07, L * .38, 1, 1, 1, Math.PI / 2, 0, 0, root);
  mesh(G.box, alu, -b * .35, yT + .02, L * .37, .12 * s, .05 * s, .35 * s, 0, .4, 0, root);
  mesh(G.box, alu, -b * .35, yT + .02, L * .37 + .12 * s, .3 * s, .05 * s, .06 * s, 0, .4, 0, root);
  if (!T.cabin) { mesh(new THREE.TorusGeometry(.2 * s, .06 * s, 6, 14), matC(0xe4602a, { roughness: .6 }), b * .7, yT + .45 * s, -L * .25, 1, 1, 1, 0, Math.PI / 2, -.3, root);
    mesh(G.box, matC(0xf2f2ee, { roughness: .4 }), -b * .45, yT + .12 * s, -L * .14, .5 * s, .35 * s, .35 * s, 0, .2, 0, root);
    mesh(G.box, matC(0x2f6fb0, { roughness: .4 }), -b * .45, yT + .3 * s, -L * .14, .52 * s, .05 * s, .37 * s, 0, .2, 0, root); }
  if (T.sleek || T.armour) {
    const tz = L * .02, tw = (T.sleek ? .8 : 1) * s, th = 1.7 * s;
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(G.cyl, alu, dx * tw * .55, yT + th / 2, tz + dz * .45 * s, .045 * s, th, .045 * s, 0, 0, 0, root);
    mesh(G.box, matC(T.armour ? 0x4a5246 : 0x1d2023, { roughness: .8 }), 0, yT + th + .03, tz, tw * 1.25, .06 * s, 1.15 * s, 0, 0, 0, root);
    mesh(G.box, alu, 0, yT + th + .08, tz, tw * 1.3, .05 * s, .06 * s, 0, 0, 0, root);
    mesh(G.cyl, matC(0xf0f0ea), 0, yT + th + .2, tz - .2 * s, .25 * s, .14 * s, .25 * s, 0, 0, 0, root);
    mesh(G.cyl, dark, tw * .4, yT + th + .5 * s, tz - .4 * s, .02, 1 * s, .02, 0, 0, 0, root);
  }
  // outboards
  const n = T.motors, spacing = .78 * T.ms;
  for (let i = 0; i < n; i++) {
    const m = makeOutboard(T.ms, T);
    m.position.set((i - (n - 1) / 2) * spacing, yT + .05, -L * .5 - .12 * T.ms);
    m.rotation.x = .08; root.add(m);
  }
  const merged = (typeof sh2Merge === 'function' ? sh2Merge : mergeByMaterial)(root); /* 2.24: sh2Merge keeps uvs for the textured rebuild */
  merged.userData.yT = yT;
  return merged;
}
function makeShip(T) {
  const root = new THREE.Group(), L = T.len, B = T.beam, hb = B / 2;
  const fb = T.ship === 'cargo' ? 2.6 : 1.7, draft = T.ship === 'cargo' ? 1.6 : 1.1;
  const hullM = matC(T.hull, { roughness: .45, metalness: .2 }), red = matC(0x9e2a22, { roughness: .6 }), white = matC(0xeeeeea, { roughness: .4 }), dark = matC(0x16181a, { roughness: .6 }), steel = matC(0x8a9096, { roughness: .4, metalness: .6 });
  const sh = new THREE.Shape();
  sh.moveTo(-hb, fb); sh.lineTo(-hb, 0); sh.lineTo(-hb * .8, -draft * .8); sh.lineTo(0, -draft); sh.lineTo(hb * .8, -draft * .8); sh.lineTo(hb, 0); sh.lineTo(hb, fb);
  const eg = new THREE.ExtrudeGeometry(sh, { depth: L, steps: 16, bevelEnabled: false }), p = eg.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = z / L;
    if (t > .72) { const k = (t - .72) / .28; x *= 1 - .96 * Math.pow(k, 1.5); if (y > 0) y += k * k * .8; }
    if (t < .06) { const k = 1 - t / .06; x *= 1 - .12 * k; }
    p.setXYZ(i, x, y, z - L / 2);
  }
  eg.computeVertexNormals(); root.add(new THREE.Mesh(eg, hullM));
  // boot-top and antifouling bands
  mesh(G.box, red, 0, -.05, -L * .06, B * 1.002, .5, L * .7, 0, 0, 0, root);
  mesh(G.box, white, 0, .3, -L * .06, B * 1.004, .14, L * .7, 0, 0, 0, root);
  // deck
  mesh(G.box, matC(0x5d5f5a, { roughness: .9 }), 0, fb - .05, -L * .08, B * .96, .1, L * .82, 0, 0, 0, root);
  mesh(G.box, hullM, 0, fb + .35, L * .33, B * .55, .7, L * .1, 0, 0, 0, root); // forecastle
  for (const sx of [-1, 1]) { mesh(G.box, hullM, sx * hb * .98, fb + .4, -L * .1, .1, .8, L * .78, 0, 0, 0, root); mesh(G.box, white, sx * hb * .98, fb + .82, -L * .1, .14, .06, L * .78, 0, 0, 0, root); }
  mesh(G.box, hullM, 0, fb + .4, -L / 2 + .05, B * .9, .8, .1, 0, 0, 0, root);
  // anchors
  for (const sx of [-1, 1]) mesh(G.box, dark, sx * hb * .55, fb - .5, L * .38, .1, .6, .5, 0, 0, 0, root);
  // name board (plain stripe)
  mesh(G.box, white, 0, fb - .4, -L / 2 - .01, B * .5, .3, .04, 0, 0, 0, root);
  if (T.ship === 'trawler') {
    const rust = matC(0x7a3a1c, { roughness: .9 }), yel = matC(0xf2c230, { roughness: .5, metalness: .3 }), orange = matC(0xe4602a, { roughness: .55 }), glass = matC(0x16232e, { roughness: .08, metalness: .6 }), wood = matC(0x7a5133, { roughness: .85 }), net = matC(0x2f6a46, { roughness: 1 }), rope = matC(0xd9cfb4, { roughness: .9 });
    const line = (a, b, r = .04, m = dark) => root.add(tubeAlong(new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)), r, m, 1, 4));
    // raised forecastle with sheer, bulwarks and freeing ports
    mesh(G.box, hullM, 0, fb + .55, L * .36, B * .78, 1.1, L * .26, 0, 0, 0, root);
    mesh(G.box, white, 0, fb + 1.12, L * .36, B * .8, .08, L * .27, 0, 0, 0, root);
    for (const sx of [-1, 1]) for (let i = 0; i < 6; i++) mesh(G.box, dark, sx * hb * .985, fb + .15, -L * .38 + i * L * .1, .06, .3, .7, 0, 0, 0, root);
    // rust streaks down the hull
    for (let i = 0; i < 14; i++) { const sx = i % 2 ? 1 : -1, z = rr(-L * .45, L * .35); mesh(G.box, rust, sx * hb * 1.006, fb * .55, z, .02, rr(.8, 1.6), rr(.1, .25), 0, 0, 0, root); }
    // registration number plate both sides of the bow
    for (const sx of [-1, 1]) { mesh(G.box, white, sx * hb * .9, fb + .2, L * .38, .04, .6, 2.2, 0, sx * .18, 0, root); for (let c = 0; c < 5; c++) mesh(G.box, dark, sx * hb * .92, fb + .2, L * .38 - .8 + c * .4, .04, .4, .22, 0, sx * .18, 0, root); }
    // wheelhouse: two decks with framed windows, wing doors, flying bridge railing
    const wz = L * .14, ww = B * .66, wd = L * .2;
    mesh(G.box, white, 0, fb + 1, wz, ww, 2, wd, 0, 0, 0, root);
    mesh(G.box, white, 0, fb + 2.9, wz + .3, ww * .92, 1.8, wd * .8, 0, 0, 0, root);
    mesh(G.box, glass, 0, fb + 3.05, wz + .3 + wd * .4 + .01, ww * .86, .8, .05, -.12, 0, 0, root);
    for (let i = 0; i < 6; i++) mesh(G.box, white, -ww * .43 + i * ww * .86 / 5, fb + 3.05, wz + .3 + wd * .4 + .05, .08, .85, .06, -.12, 0, 0, root);
    for (const sx of [-1, 1]) { mesh(G.box, glass, sx * ww * .46 * 1.005, fb + 3.05, wz + .3, .05, .7, wd * .6, 0, 0, 0, root); mesh(G.box, dark, sx * ww * .5 * 1.002, fb + .9, wz - wd * .2, .05, 1.6, .7, 0, 0, 0, root);
      for (let w = 0; w < 3; w++) mesh(G.cyl, glass, sx * ww * .5 * 1.004, fb + 1.3, wz + .2 + w * .9, .45, .05, .45, 0, 0, Math.PI / 2, root); }
    mesh(G.box, white, 0, fb + 3.9, wz + .3, ww * 1.05, .14, wd * .95, 0, 0, 0, root);
    for (let i = 0; i <= 8; i++) { const x = -ww * .5 + i * ww / 8; mesh(G.box, steel, x, fb + 4.35, wz + .3 + wd * .45, .05, .8, .05, 0, 0, 0, root); mesh(G.box, steel, x, fb + 4.35, wz + .3 - wd * .45, .05, .8, .05, 0, 0, 0, root); }
    mesh(G.box, steel, 0, fb + 4.75, wz + .3 + wd * .45, ww, .06, .06, 0, 0, 0, root); mesh(G.box, steel, 0, fb + 4.75, wz + .3 - wd * .45, ww, .06, .06, 0, 0, 0, root);
    // searchlights, horn, lifebuoys
    for (const sx of [-1, 1]) { mesh(G.cyl, steel, sx * ww * .35, fb + 4.15, wz + .3 + wd * .35, .35, .35, .35, Math.PI / 2, 0, 0, root); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), sx * ww * .35, fb + 4.15, wz + .3 + wd * .35 + .19, .3, .3, .04, 0, 0, 0, root);
      mesh(new THREE.TorusGeometry(.38, .1, 6, 14), orange, sx * ww * .5 * 1.03, fb + 2.9, wz + .1, 1, 1, 1, 0, Math.PI / 2, 0, root); }
    // main mast with crosstrees, nav lights, radar, crow's nest
    const mz = wz + .4;
    mesh(G.cyl, steel, 0, fb + 7, mz, .22, 6, .22, 0, 0, 0, root);
    mesh(G.box, steel, 0, fb + 7.4, mz, 3.2, .12, .14, 0, 0, 0, root);
    mesh(G.box, steel, 0, fb + 8.8, mz, 2, .1, .12, 0, 0, 0, root);
    mesh(G.cyl, dark, 0, fb + 6.2, mz + .3, .9, .7, .9, 0, 0, 0, root);
    const radar = new THREE.Group(); radar.position.set(0, fb + 5.4, mz - 1.4); radar.userData.keep = true; radar.userData.radar = true; mesh(G.box, white, 0, 0, 0, 2.4, .16, .22, 0, 0, 0, radar); root.add(radar);
    mesh(G.cyl, white, 0, fb + 5.1, mz - 1.4, .5, .5, .5, 0, 0, 0, root);
    for (const [x, c] of [[-1.5, 0xff3030], [1.5, 0x30ff60], [0, 0xffffff]]) mesh(G.sph, new THREE.MeshBasicMaterial({ color: c }), x, fb + (x ? 7.6 : 10.1), mz, .2, .2, .2, 0, 0, 0, root);
    // funnel with soot band and exhaust
    mesh(G.box, matC(0x1f3d5c), 0, fb + 3.4, wz - wd * .65, 1.4, 3, 1.8, -.12, 0, 0, root);
    mesh(G.box, matC(0xc4261c), 0, fb + 4.3, wz - wd * .65 - .1, 1.45, .5, 1.85, -.12, 0, 0, root);
    mesh(G.box, dark, 0, fb + 5, wz - wd * .65 - .2, 1.42, .35, 1.82, -.12, 0, 0, root);
    // foremast with derrick boom and rigging
    const fz = L * .3;
    mesh(G.cyl, steel, 0, fb + 4.6, fz, .16, 7, .16, 0, 0, 0, root);
    mesh(G.cyl, yel, 0, fb + 2.2, fz - 2.2, .14, 4.8, .14, -1.15, 0, 0, root);
    line([0, fb + 8, fz], [-hb * .9, fb + .9, fz + 2]); line([0, fb + 8, fz], [hb * .9, fb + .9, fz + 2]); line([0, fb + 8, fz], [0, fb + 1, L * .47]);
    line([0, fb + 8, fz], [0, fb + 9.5, mz]); line([0, fb + 9.5, mz], [-hb * .9, fb + .9, mz - 2]); line([0, fb + 9.5, mz], [hb * .9, fb + .9, mz - 2]);
    // forward winch & capstans, anchor windlass
    mesh(G.cyl, steel, 0, fb + 1.5, L * .44, 1.6, .5, .6, 0, 0, Math.PI / 2, root); mesh(G.cyl, dark, 0, fb + 1.5, L * .44, 2.2, .12, .12, 0, 0, Math.PI / 2, root);
    // fish hold hatch & catch boxes
    mesh(G.box, steel, 0, fb + .3, L * .02 - 1, 2.4, .5, 2.4, 0, 0, 0, root); mesh(G.box, dark, 0, fb + .58, L * .02 - 1, 2.2, .06, 2.2, 0, 0, 0, root);
    for (let i = 0; i < 8; i++) mesh(G.box, matC([0x3c78b8, 0xe4602a, 0x2f8a4a][i % 3], { roughness: .7 }), rr(-1.6, 1.6), fb + .3 + Math.floor(i / 4) * .45, -L * .08 + rr(-1, 1), .9, .45, .6, 0, rr(0, 1.5), 0, root);
    // trawl winches either side aft of the wheelhouse
    for (const sx of [-1, 1]) { mesh(G.cyl, steel, sx * hb * .5, fb + .8, -L * .16, 1.3, 1.4, 1.3, 0, 0, Math.PI / 2, root); mesh(G.cyl, rope, sx * hb * .5, fb + .8, -L * .16, 1.1, 1.2, 1.1, 0, 0, Math.PI / 2, root); }
    // stern: gantry with blocks, net drum with green net, otter boards, net spilling off the ramp
    const gz = -L * .43;
    for (const sx of [-1, 1]) { mesh(G.box, yel, sx * hb * .82, fb + 2.4, gz, .35, 4.8, .35, -.12, 0, sx * -.06, root); mesh(G.cyl, dark, sx * hb * .5, fb + 4.3, gz - .4, .6, .3, .6, 0, 0, Math.PI / 2, root);
      line([sx * hb * .5, fb + 4.1, gz - .4], [sx * hb * .5, fb + .9, -L * .16], .05, steel); line([sx * hb * .5, fb + 4.1, gz - .6], [sx * hb * .4, -1, gz - 7], .05, steel);
      mesh(G.box, matC(0x3a3d40, { roughness: .6, metalness: .5 }), sx * hb * 1.04, fb + .3, gz + 1.5, .2, 1.6, 2.6, 0, 0, sx * .15, root);
      mesh(G.box, orange, sx * hb * 1.12, fb + .3, gz + 1.5, .05, 1.3, .3, 0, 0, sx * .15, root); }
    mesh(G.box, yel, 0, fb + 4.75, gz - .2, B * .88, .4, .45, 0, 0, 0, root);
    mesh(G.cyl, steel, 0, fb + 1.2, gz + 2.4, 2.1, B * .66, 2.1, 0, 0, Math.PI / 2, root);
    mesh(G.cyl, net, 0, fb + 1.2, gz + 2.4, 2.4, B * .6, 2.4, 0, 0, Math.PI / 2, root);
    for (const sx of [-1, 1]) mesh(G.cyl, steel, sx * B * .32, fb + 1.2, gz + 2.4, 2.7, .12, 2.7, 0, 0, Math.PI / 2, root);
    mesh(G.box, net, 0, fb - .2, gz - .6, B * .4, .25, 2.6, -.5, 0, 0, root);
    for (let i = 0; i < 5; i++) mesh(G.sph, orange, -1 + i * .5, fb - .6 - i * .05, gz - 1.6 - i * .1, .42, .42, .42, 0, 0, 0, root);
    // liferaft canisters & tyres as fenders
    for (const sx of [-1, 1]) { mesh(G.cyl, white, sx * ww * .5 + sx * .5, fb + 2.3, wz - wd * .3, .7, 1.2, .7, 0, 0, Math.PI / 2, root);
      for (let i = 0; i < 4; i++) mesh(new THREE.TorusGeometry(.35, .14, 6, 12), dark, sx * hb * 1.07, fb - .2, -L * .25 + i * L * .17, 1, 1, 1, 0, Math.PI / 2, 0, root); }
    // tricolour-free ensign at the stern
    mesh(G.cyl, steel, 0, fb + 2.3, -L * .49, .06, 2.4, .06, 0, 0, 0, root);
  } else if (T.ship === 'patrol') {
    const blue = matC(0x1f3f8f, { roughness: .5 }), redS = matC(0xd0262f, { roughness: .5 }), grey = matC(0xc9ccd0, { roughness: .45 });
    // tricolour hull stripes, slanted near the bow
    for (const [m, dz] of [[blue, 0], [white, 1.4], [redS, 2.8]]) for (const sx of [-1, 1]) mesh(G.box, m, sx * hb * 1.004, fb * .45, L * .12 + dz, .05, fb * 1.6, 1.3, -.45, 0, 0, root);
    mesh(G.box, matC(0x1a1c1f), 0, fb * .2, -L * .1, B * 1.005, .3, L * .5, 0, 0, 0, root);
    // superstructure
    const sz = L * .02;
    mesh(G.box, grey, 0, fb + 1.3, sz, B * .7, 2.6, L * .32, 0, 0, 0, root);
    mesh(G.box, white, 0, fb + 3.4, sz + L * .04, B * .6, 1.8, L * .2, 0, 0, 0, root);
    mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), 0, fb + 3.7, sz + L * .14 + .01, B * .55, .7, .05, 0, 0, 0, root);
    for (const sx of [-1, 1]) mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), sx * B * .3 * 1.01, fb + 3.7, sz + L * .04, .05, .7, L * .18, 0, 0, 0, root);
    mesh(G.box, white, 0, fb + 4.4, sz + L * .05, B * .85, .2, L * .1, 0, 0, 0, root);
    // mast with radar, flag
    mesh(G.cyl, steel, 0, fb + 6.6, sz, .2, 4.4, .2, 0, 0, 0, root);
    mesh(G.box, steel, 0, fb + 7.2, sz, 3, .12, .2, 0, 0, 0, root);
    const radar = new THREE.Group(); radar.position.set(0, fb + 8.9, sz); radar.userData.keep = true; radar.userData.radar = true; mesh(G.box, white, 0, 0, 0, 2.6, .18, .25, 0, 0, 0, radar); root.add(radar);
    for (const [m, dx] of [[blue, -.5], [white, 0], [redS, .5]]) mesh(G.box, m, dx, fb + 8, sz - 1.2, .5, .7, .04, 0, 0, 0, root);
    mesh(G.box, matC(0x1f3f8f), 0, fb + 2.6, sz - L * .16 - .3, 1.2, 2, 1.6, 0, 0, 0, root); // funnel
    // bow water cannon & blue light bar
    mesh(G.cyl, steel, 0, fb + .8, L * .3, .6, .8, .6, 0, 0, 0, root);
    mesh(G.cyl, steel, 0, fb + 1.3, L * .3 + .6, .18, 1.4, .18, Math.PI / 2 - .3, 0, 0, root);
    mesh(G.box, new THREE.MeshBasicMaterial({ color: 0x3a7bff }), 0, fb + 4.6, sz + L * .08, 1.6, .2, .3, 0, 0, 0, root);
    // stern davits carrying dinghies
    for (const sx of [-1, 1]) {
      mesh(G.box, steel, sx * hb * .7, fb + 1.6, -L * .32, .2, 3, .2, 0, 0, sx * -.2, root);
      mesh(G.box, steel, sx * hb * .55, fb + 3, -L * .32, 1.4, .2, .2, 0, 0, 0, root);
      mesh(G.cap || G.sph, matC(0x3b3f45, { roughness: .55 }), sx * hb * .45, fb + 1.2, -L * .32, 1.6, .9, 4.6, 0, 0, 0, root);
      mesh(G.box, matC(0x2a2c30), sx * hb * .45, fb + 1.6, -L * .32, 1.1, .2, 3.4, 0, 0, 0, root);
    }
    mesh(G.box, matC(0x5d5f5a, { roughness: .9 }), 0, fb + .1, -L * .42, B * .6, .2, L * .1, 0, 0, 0, root); // launch ramp
  } else {
    // aft superstructure
    const sz = -L * .37, sw = B * .9;
    for (let lv = 0; lv < 4; lv++) {
      mesh(G.box, white, 0, fb + 1.1 + lv * 1.9, sz, sw - lv * .3, 1.9, 4.2 - lv * .3, 0, 0, 0, root);
      for (const side of [-1, 1]) mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), 0, fb + 1.4 + lv * 1.9, sz + side * (2.1 - lv * .15) + side * .01, sw * .85 - lv * .3, .45, .04, 0, 0, 0, root);
    }
    mesh(G.box, white, 0, fb + 8.9, sz + .4, B * 1.08, .3, 2.2, 0, 0, 0, root); // bridge wings
    mesh(G.box, matC(0x14191e, { roughness: .1, metalness: .5 }), 0, fb + 8.3, sz + 1.6, B * .8, .8, .05, 0, 0, 0, root);
    mesh(G.cyl, steel, 0, fb + 11, sz, .1, 3.6, .1, 0, 0, 0, root);
    mesh(G.box, steel, 0, fb + 11.6, sz, 2.4, .1, .2, 0, 0, 0, root);
    const radar = new THREE.Group(); radar.position.set(0, fb + 12.9, sz); radar.userData.keep = true; radar.userData.radar = true; mesh(G.box, white, 0, 0, 0, 2, .15, .2, 0, 0, 0, radar); root.add(radar);
    mesh(G.box, matC(0xc4261c, { roughness: .5 }), 0, fb + 8.5, sz - 3, 2, 4, 2.6, 0, 0, 0, root); // funnel
    mesh(G.box, dark, 0, fb + 10.6, sz - 3, 2.05, .5, 2.65, 0, 0, 0, root);
    // container stacks
    const cols = [0xc4261c, 0x2f6fb0, 0x2f8a4a, 0xe08a1e, 0x8a8f96, 0x6a3d8c, 0xd9c23a].map(c => matC(c, { roughness: .6 }));
    const nRows = 7, rowL = 2.6, start = sz + 3.6;
    for (let r = 0; r < nRows; r++) {
      const z = start + r * (rowL + .3); if (z > L * .36) break;
      const h = r === nRows - 1 ? 2 : 3 + (r % 2);
      for (let c = 0; c < 3; c++) for (let lv = 0; lv < h; lv++) {
        const x = (c - 1) * (B * .3);
        mesh(G.box, cols[Math.floor(R() * cols.length)], x, fb + .55 + lv * 1.05, z, B * .29, 1, rowL, 0, 0, 0, root);
        mesh(G.box, dark, x, fb + .55 + lv * 1.05, z + rowL / 2 + .01, B * .26, .9, .02, 0, 0, 0, root);
      }
    }
    // deck cranes
    for (const cz of [L * .02, L * .22]) {
      mesh(G.cyl, matC(0xf2c230), hb * .85, fb + 2.5, cz, .5, 5, .5, 0, 0, 0, root);
      mesh(G.box, matC(0xf2c230), hb * .3, fb + 4.6, cz, 6, .3, .3, 0, 0, -.25, root);
    }
    // foremast & bow light
    mesh(G.cyl, steel, 0, fb + 3.5, L * .42, .12, 4, .12, 0, 0, 0, root);
    mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, fb + 5.6, L * .42, .25, .25, .25, 0, 0, 0, root);
  }
  // running lights
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xff3030 }), -hb, fb + 1, L * .1, .2, .2, .2, 0, 0, 0, root);
  mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0x30ff60 }), hb, fb + 1, L * .1, .2, .2, .2, 0, 0, 0, root);
  return mergeByMaterial(root);
}
const PROTO = {};
for (const k in BT) PROTO[k] = BT[k].ship ? makeShip(BT[k]) : makeRIB(BT[k]);

// health bar sprites
/* 2.21: health shows green and the lost part turns red; every piece is in the transparent pass so renderOrder keeps the fill on top */
const HPBG = new THREE.MeshBasicMaterial({ color: 0xd8312a, transparent: true, opacity: .95, depthTest: false, depthWrite: false });
const HPFG = new THREE.MeshBasicMaterial({ color: 0x3fd45a, transparent: true, depthTest: false, depthWrite: false });
const HPGEO = new THREE.PlaneGeometry(1, 1);
const HPRIM = new THREE.MeshBasicMaterial({ color: 0x101010, transparent: true, opacity: .85, depthTest: false, depthWrite: false }), HPFGB = HPFG;

const boats = [], BOAT_S = 1.7;
class Boat {
  constructor(type, x, z, hpMul, spdMul) {
    this.type = type; this.T = BT[type];
    this.g = ((typeof vladModel === 'function' && vladModel(type)) || PROTO[type]).clone(); this.g.scale.setScalar(BOAT_S); scene.add(this.g); /* V4: a boat that can shoot is built from its armed model */
    this.props = []; this.radar = null;
    this.g.traverse(o => { if (o.userData.prop) this.props.push(o); if (o.userData.radar) this.radar = o; });
    this.x = x; this.z = z; this.lane = x; this.z0 = z; // z0: where it appeared; it rises over the horizon for the first stretch
    this.maxhp = this.hp = this.T.hp * hpMul;
    this.speed = this.T.spd * spdMul * rr(.92, 1.08);
    this.ph = R() * TAU; this.wf = rr(.25, .6); this.wa = this.T.sleek ? 7 : rr(2, 5);
    this.state = 'go'; this.t = 0; this.dead = false; this.yaw = Math.PI; this.vx = 0; this.vz = -this.speed;
    this.r = this.T.len * BOAT_S * .42 + .6;
    this.bar = new THREE.Group(); this.bar.renderOrder = 10;
    /* a bold health bar with a light rim: wider and taller than before, a gold fill on boss ships, and it grows with distance so far boats stay readable */
    const big = !!this.T.boss, rim = new THREE.Mesh(HPGEO, HPRIM); rim.renderOrder = 9; rim.scale.set(1 + .06, 1 + .3, 1); rim.position.z = -.01;
    const bg = new THREE.Mesh(HPGEO, HPBG); bg.renderOrder = 10;
    this.fill = new THREE.Mesh(HPGEO, big ? HPFGB : HPFG); this.fill.renderOrder = 11; this.fill.position.z = .01;
    this.bar.add(rim, bg, this.fill); this.barW = clamp(this.T.len * BOAT_S * .5, 2.6, 10); this.barH = big ? .55 : .4; this.bar.scale.set(this.barW, this.barH, 1); this.bar.visible = false; scene.add(this.bar);
    this.flash = 0;
  }
  get pos() { return _v.set(this.x, this.y || 0, this.z); }
  damage(d, src) {
    if (this.state !== 'go' && this.state !== 'retreat' && this.state !== 'cross' && this.state !== 'toss') return 0;
    if (JF.on && JF.byAir && !JF.fuelGo) JF.fuelGo = true;
    if (this.T.boss) d *= RUN.mod.bossDmg;
    if (typeof v4Dmg === 'function') d *= v4Dmg(this, src); // V4: chilled hulls, the night watch, hero buffs
    if (typeof DOLP !== 'undefined' && DOLP.k === 'insta' && d > 0) d = Math.max(d, this.hp + 1); // dolphin perk: every hit sinks it
    this.hp -= d; this.flash = .12; this.lastSrc = src;
    if (typeof condHit === 'function') condHit(this, src, d); // V4: marks, shock, conduction, crossfire
    if (this.hp <= 0) { this.sink(); return d; }
    return d;
  }
  sink() {
    this.state = 'sink'; this.t = 0; this.bar.visible = false;
    if (this.T.ship) { for (let i = 0; i < 8; i++) setTimeout(() => explodeFX(this.x + rr(-1, 1) * this.r * .5, 1, this.z + rr(-1, 1) * this.r * .5, 1.8), i * 180); CAM.shake = 1; AU.boom(2); }
    GAME.onSunk(this);
    puff(this.x, .5, this.z, 26, { sp0: 2, sp1: 7, up0: 3, up1: 9, l0: .7, l1: 1.4, s0: 1, s1: 2.6, r: .96, g: .98, b: 1, a: .9, grav: 9, drag: .5, j: this.T.len * .25 });
    puff(this.x, 1, this.z, 12, { sp0: 1, sp1: 3, up0: 1, up1: 4, l0: 1.5, l1: 3, s0: 2, s1: 5, r: .2, g: .2, b: .2, a: .7, drag: .6, j: 1 });
    puff(this.x, 1, this.z, 18, { sp0: 3, sp1: 9, up0: 3, up1: 8, l0: .5, l1: 1, s0: .3, s1: .2, r: .1, g: .1, b: .1, a: 1, grav: 14, drag: .2, j: 1 });
    AU.splash();
  }
  update(dt, t) {
    this.t += dt;
    if (this.state === 'cross') return;
    if (this.body) { dphPose(this, dt); return; } // thrown about by the dragon: it is a loose, solid thing until it settles (dragonphys.js)
    const T = this.T;
    if (this.flash > 0) this.flash -= dt;
    if (this.state === 'go' || this.state === 'retreat') {
      let sp = this.speed * (RUN ? RUN.mod.boatSpd : 1);
      if (this.slowT > 0) { this.slowT -= dt; sp *= .6; } // waterlogged by the water cannon
      if (typeof wxSpeed === 'function') sp *= wxSpeed(this); // V4: the weather
      if (typeof v4Speed === 'function') sp *= v4Speed(this, dt); // V4: chilled or frozen
      if (typeof krakSpeed === 'function') sp *= krakSpeed(this); // V4: held by the Kraken, or blinded by its ink
      if (this.state === 'go') {
        if (RUN && RUN.boom > 0 && this.z > BOOM_Z - 5 && this.z < BOOM_Z + 4) sp *= 1 - [0, .3, .42, .55][RUN.boom];
        if (this.hp < this.maxhp * .3 && !JF.on) sp *= .8;
        if (typeof mistOn === 'function' && mistOn() && !JF.on) { /* V5: with sea stacks out there the crossing is paced by mistBoat, not rushed */ }
        else if (this.z > 140 && !JF.on) sp *= 1 + (this.z - 140) / 25;
        else if (JF.on && JF.kind === 'ship' && this.z > 520) sp *= 1 + (this.z - 520) / 110; // sailing: they run hard out of the storm, then settle // far out they rush in; while flying they hold one steady speed all the way
        if (T.spawner && this.z < 75) { sp = 0; this.spawnT = (this.spawnT ?? 1) - dt; if (this.spawnT <= 0) { this.spawnT = 3.2; GAME.spawnFrom(this); } }
        const w = Math.sin(t * this.wf + this.ph) * this.wa;
        const tx = clamp(this.lane + w, -70, 55);
        /* far out, a boat that started wide of its lane steers for a point 115 m off the beach, so it is in its lane before it reaches
           the harbour walls or the western cliffs; from there it runs straight in */
        const dx = tx - this.x, dz = this.z > 150 ? -(this.z - 115) : -Math.max(8, Math.abs(this.z - landZ(this.x)));
        const l = Math.hypot(dx, dz); this.vx = lerp(this.vx, dx / l * sp, dt * 2); this.vz = lerp(this.vz, dz / l * sp, dt * 2);
      } else {
        // turning back: keep way on and swing round in a wide arc (bigger boats turn wider), easing off in the turn and opening up once heading out to sea
        if (this.rh == null) { this.rh = Math.atan2(this.vx, this.vz); this.rs = Math.max(sp * .6, Math.hypot(this.vx, this.vz)); this.rdir = this.x > -8 ? -1 : 1; if (this.x > 40) this.rdir = -1; if (this.x < -60) this.rdir = 1; this.rr = Math.max(10, T.len * BOAT_S * (T.ship ? .75 : 2.4)) * rr(.9, 1.3); }
        let dh = -this.rh; while (dh > Math.PI) dh -= TAU; while (dh < -Math.PI) dh += TAU;
        const turning = Math.abs(dh) > .03, om = this.rs / this.rr;
        if (turning) { const st = om * dt; this.rh += Math.abs(dh) < st ? dh : (Math.abs(dh) > Math.PI * .9 ? this.rdir : Math.sign(dh)) * st; }
        this.rs = lerp(this.rs, turning ? sp * .85 : sp * 1.6, dt * (turning ? .6 : .5));
        this.vx = Math.sin(this.rh) * this.rs; this.vz = Math.cos(this.rh) * this.rs;
        if (this.x < -85 || this.x > 70) this.vx *= .5;
      }
      if (this.mael && typeof maelSteer === 'function') maelSteer(this, dt); // caught in a maelstrom: circling, not sailing
      const iced = ICE.on && this.frzT > 0; if (iced) { this.vx = Math.sin(this.yaw) * 1e-4; this.vz = Math.cos(this.yaw) * 1e-4; } // Flash freeze: locked in the ice, still pointing the way it was
      this.x += this.vx * dt; this.z += this.vz * dt;
      { /* keep clear of other boats: hulls never pass through each other, and a boat closing on another eases sideways */
        const ra = Math.max(T.len, T.beam * 1.6) * BOAT_S * .5;
        for (const o of boats) { if (o === this || o.dead || (o.state !== 'go' && o.state !== 'retreat' && o.state !== 'land')) continue;
          const dx = this.x - o.x, dz = this.z - o.z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue;
          const rb = Math.max(o.T.len, o.T.beam * 1.6) * BOAT_S * .5, min = ra + rb, gap = min + 5, d = Math.hypot(dx, dz) || .01;
          if (d < gap) { const k = (gap - d) / gap; this.vx += dx / d * k * 6 * dt; if (this.state === 'go') this.lane += (dx >= 0 ? 1 : -1) * k * 4 * dt; }
          if (d < min) { const push = (min - d) * (o.state === 'land' ? 1 : .5); this.x += dx / d * push; this.z += dz / d * push; } }
      }
      if (typeof bergSteer === 'function') bergSteer(this, dt); // V4 winter: boats go round icebergs, big ships break them
      if (this.tow > 0) { this.tow -= dt; this.z += (this.towSp || 16) * dt; this.vz = Math.max(this.vz, -1); } // harpooned: dragged back out to sea
      const ty = Math.atan2(this.vx, this.vz);
      let d = ty - this.yaw; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; this.yaw += d * Math.min(1, dt * 2.5);
      { /* never let the hull pass into the cliffs: test the bow, stern and the four corners against the cliff foot and push the boat back out to sea */
        const L2 = T.len * BOAT_S * .5, W2 = T.beam * BOAT_S * .5, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw); let pen = 0;
        for (const a of [1, .5, 0, -.5, -1]) for (const k of (a === 0 ? [-1, 1] : [-1, 0, 1])) { const px = this.x + fx * L2 * a + fz * W2 * k, pz = this.z + fz * L2 * a - fx * W2 * k; const m = pz - (edgeZ(px) + 3); if (m < pen) pen = m; }
        if (pen < 0) { this.z -= pen; if (this.vz < 0 && this.state === 'retreat') this.vz = 0; }
      }
      if (typeof harbCollide === 'function') { const h = harbCollide(this, this.yaw, T.len * BOAT_S, T.beam * BOAT_S); if (h) { const vn = this.vx * h.nx + this.vz * h.nz; if (vn < 0) { this.vx -= vn * h.nx; this.vz -= vn * h.nz; } } } // V3: the harbour walls are solid to them too
      const h = waveH(this.x, this.z, t), hf = waveH(this.x + Math.sin(this.yaw) * 2, this.z + Math.cos(this.yaw) * 2, t);
      this.y = h * .85 + .05;
      const hz = this.z0 != null && this.state === 'go' ? clamp(1 - (this.z0 - this.z) / 70, 0, 1) : 0; if (hz > 0) { this.y -= hz * hz * (this.T.len * BOAT_S * .3 + 3); if (hz < .02) this.z0 = null; } // comes up over the horizon instead of appearing
      const plane = clamp(Math.hypot(this.vx, this.vz) / 12, 0, 1);
      this.g.position.set(this.x, this.y, this.z);
      this.g.rotation.set(-(.05 + plane * .1) - (hf - h) * .25, this.yaw, Math.sin(t * 1.3 + this.ph) * .05 * (1 - ICE.k) - d * .3, 'YXZ');
      if (typeof S6 !== 'undefined' && S6 && S6.on) { // Update 6: the hull rides the swell under its whole length, and throws spray when the bow drops into a wave
        const r = s6Ride(this, this.x, this.z, this.yaw, T.len * BOAT_S, T.beam * BOAT_S, t, dt), sinkIn = this.y - (h * .85 + .05); this.y = r.y + .05 + sinkIn; this.g.position.y = this.y; this.g.rotation.x = -(.04 + plane * .08) - r.p * .9; this.g.rotation.z = r.r + Math.sin(t * 1.3 + this.ph) * .02 - d * .3;
        if (plane > .25 && r.up > 1.5 && t > (this.s6sp || 0)) { this.s6sp = t + rr(.7, 1.5); const a = Math.sin(this.yaw), c = Math.cos(this.yaw), l = T.len * BOAT_S * .46, w = T.beam * BOAT_S * .45; for (const k of [-1, 1]) for (let i = 0; i < 5; i++) FX.add(this.x + a * l + c * k * w * R(), this.y + .4, this.z + c * l - a * k * w * R(), c * k * rr(1, 4) + a * 2, rr(1.5, 4), -a * k * rr(1, 4) + c * 2, rr(.5, .9), .3, rr(.9, 1.7), .96, .98, 1, .65, .6, 9); }
      }
      if (this.mael && typeof maelPose === 'function') maelPose(this, t);
      if (this.krak && typeof krakPose === 'function') krakPose(this, t); // V4: in the Kraken's grip
      if (this.unb > 0) dphBlend(this, dt); // settling after being thrown about
      // wake & spray
      const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
      const L = T.len * BOAT_S, sx = this.x - fx * L * .55, sz = this.z - fz * L * .55;
      if (!iced && R() < dt * 40) FX.add(sx + rr(-.4, .4), this.y + .2, sz + rr(-.4, .4), -fx * rr(1, 3) + rr(-1, 1), rr(.5, 1.2), -fz * rr(1, 3) + rr(-1, 1), rr(1.5, 3), L * .18, L * .6, .96, .98, 1, .7, .8, 1);
      if (!iced && R() < dt * 22) for (const k of [-1, 1]) FX.add(this.x + fx * L * .35 + fz * k * T.beam * BOAT_S * .5, this.y + .3, this.z + fz * L * .35 - fx * k * T.beam * BOAT_S * .5, fz * k * 2.5, rr(1, 2.5), -fx * k * 2.5, rr(.4, .8), .4, 1.2, 1, 1, 1, .7, 1, 5);
      if (this.hp < this.maxhp * .5 && R() < dt * 14) FX.add(sx + fx * .6, this.y + 1.2, sz + fz * .6, rr(-.3, .3), rr(1.5, 3), rr(-.3, .3), rr(1.5, 2.5), .8, 3, .15, .15, .15, .6, .5, 0);
      if (this.hp < this.maxhp * .25 && R() < dt * 20) FXA.add(sx + fx * .6, this.y + 1, sz + fz * .6, rr(-.3, .3), rr(1, 2), rr(-.3, .3), rr(.2, .4), .9, .3, 1, .5, .15, 1, 1, 0);
      for (const p of this.props) p.rotation.z += dt * 40;
      if (this.radar) this.radar.rotation.y += dt * 3;
      if (this.state === 'go' && !this.mael && !this.krak && this.z <= landZ(this.x) + 1 + (T.ship ? T.len * BOAT_S * .46 : 0)) { this.state = 'land'; this.t = 0; GAME.onLand(this); }
      if (this.state === 'retreat' && this.z > 260) this.remove();
      // hp bar
      if (this.T.boss) { // only boss boats carry a health bar
        this.bar.visible = true; this.bar.position.set(this.x, this.y + 3.6 + L * .22, this.z);
        this.bar.quaternion.copy(camera.quaternion);
        const bk = clamp(camera.position.distanceTo(this.bar.position) / 90, 1, 1.8); this.bar.scale.set(this.barW * bk, this.barH * bk, 1);
        const f = clamp(this.hp / this.maxhp, 0, 1); this.fill.scale.x = f; this.fill.position.x = -(1 - f) / 2;
        /* the health in numbers above the bar, redrawn only when the figure changes */
        const hn = Math.max(0, Math.ceil(this.hp)); if (hn !== this.hpN && (this.hpT = (this.hpT || 0) - dt) <= 0) { this.hpN = hn; this.hpT = .15;
          if (!this.hpC) { const c = this.hpC = document.createElement('canvas'); c.width = 256; c.height = 48; const tx = this.hpX = new THREE.CanvasTexture(c); this.hpM = new THREE.Mesh(HPGEO, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false })); this.hpM.renderOrder = 12; const hh = 4.6; this.hpM.scale.set(hh * this.barH * (256 / 48) / this.barW, hh, 1); this.hpM.position.set(0, 3, .02); this.bar.add(this.hpM); }
          const g = this.hpC.getContext('2d'); g.clearRect(0, 0, 256, 48); g.font = '800 30px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const tx = hn.toLocaleString('en-GB') + ' / ' + Math.ceil(this.maxhp).toLocaleString('en-GB'); g.lineWidth = 6; g.strokeStyle = 'rgba(8,12,20,.9)'; g.strokeText(tx, 128, 25, 248); g.fillStyle = '#fff'; g.fillText(tx, 128, 25, 248); this.hpX.needsUpdate = true; }
      }
    } else if (this.state === 'sink') {
      this.g.position.y -= dt * (.4 + this.t * .6);
      this.g.rotation.x -= dt * .35; this.g.rotation.z += dt * .15;
      if (R() < dt * 25) FX.add(this.x + rr(-2, 2), .3, this.z + rr(-2, 2), 0, rr(.5, 2), 0, rr(.6, 1.2), .3, .8, .9, .95, 1, .8, 0, 0);
      if (this.t > (this.T.ship ? 6 : 3.5)) this.remove();
    } else if (this.state === 'land') {
      this.g.position.y = lerp(this.g.position.y, typeof S6 !== 'undefined' && S6 && S6.on && this.t <= 1.6 ? Math.max(waveH(this.x, this.z, GAME.time), -.2) + .25 : .3, dt * 2);
      this.g.rotation.x = lerp(this.g.rotation.x, -.12, dt * 2);
      this.bar.visible = false;
      if (this.t > 1.6) this.g.position.y -= dt * 1.8;
      if (this.t > 3) this.remove();
    }
  }
  remove() { if (this.dead) return; this.dead = true; scene.remove(this.g); scene.remove(this.bar); if (this.hpX) { this.hpX.dispose(); this.hpM.material.dispose(); } }
}
