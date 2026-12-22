// ================= V4 (dev): scenery pass. Tufts, wildflowers, gorse, trees, dry-stone walls, sheep and a village inland =================
/* everything here only exists while V4 is switched on. All of it is instanced, placed with the seeded random so it is the same every visit,
   and kept clear of the fort, the crowd, the casino, the airfield, the harbour, the paths and the strip along the cliff edge */
const HDS = { on: false, veg: [], sheep: null, sheepD: [], smoke: [] };
function hdClear(x, z, pad = 0) { // true where scenery may stand
  const ez = edgeZ(x); if (z > ez - 9 - pad) return false; // cliff-edge strip (turret pits) and the sea
  if (flatAt(x, z) > .02) return false;
  if (Math.hypot(x - 1, z + 12) < 36 + pad) return false; // fort and its sand
  if (Math.hypot(x + 34, z + 10) < 24 + pad) return false; // crowd, vans and stalls
  if (Math.hypot(x - CAS.x, z - CAS.z) < 22 + pad) return false;
  if (x > 62 - pad && x < 146 + pad && z > -52 - pad) return false; // harbour
  if (x > -150 && x < 100 && z > -34 - pad && z < 6) return false; // the sand paths run along here
  const dx = x - AF.x, dz = z - AF.z; if (Math.abs(dx * Math.cos(AF.ry) - dz * Math.sin(AF.ry)) < 70 + pad && Math.abs(dx * Math.sin(AF.ry) + dz * Math.cos(AF.ry)) < 96 + pad) return false; // airfield
  return true;
}
function hdInst(geo, mat, list, shadow) { // list: [x,y,z,sx,sy,sz,ry,(colour)]
  const im = new THREE.InstancedMesh(geo, mat, list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  list.forEach((a, i) => { e.set(a[8] || 0, a[6] || 0, a[9] || 0); m.compose(p.set(a[0], a[1], a[2]), q.setFromEuler(e), s.set(a[3], a[4], a[5])); im.setMatrixAt(i, m); if (a[7] != null) im.setColorAt(i, c.set(a[7]).convertSRGBToLinear()); });
  im.castShadow = !!shadow; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im;
}
function hdBuild() {
  if (HDS.on) return; HDS.on = true;
  const N = MOBILE ? .35 : SET.quality === 'high' ? 1 : .45, sr = srr, vx = -150, vz = -150, inVil = (x, z, r = 64) => Math.hypot(x - vx, z - vz + 10) < r;
  const pick = (n, fn, tries = 30) => { const out = []; for (let i = 0; i < n * tries && out.length < n; i++) { const a = fn(); if (a) out.push(a); } return out; };
  /* --- grass tufts: a fan of five blades --- */
  const blade = (ry, lean, h, col) => [new THREE.ConeGeometry(.07, h, 3, 1, true), col, hdM4(Math.sin(ry) * .09, h * .5, Math.cos(ry) * .09, 1, 1, 1, lean * Math.cos(ry), ry, -lean * Math.sin(ry))];
  const tuftG = hdMerge([blade(0, .3, .7, 0xffffff), blade(1.3, .4, .55, 0xdcdcdc), blade(2.6, .35, .8, 0xf2f2f2), blade(3.9, .45, .5, 0xc8c8c8), blade(5.2, .3, .65, 0xe6e6e6)]);
  const tuftM = std({ color: 0x6fae48, vertexColors: true, roughness: 1, flatShading: true });
  const tufts = pick(Math.round(5200 * N), () => { const x = sr(-250, 250), ez = edgeZ(x), z = ez - Math.pow(srnd(), 1.6) * 150 - 9; if (!hdClear(x, z, -4)) return null; const s = sr(.7, 1.6); return [x, clifftopY(x, z) - .03, z, s, s * sr(.8, 1.3), s, sr(0, 6.3), [0xffffff, 0xe2f0c8, 0xf4eeb4, 0xcfe0b0][Math.floor(srnd() * 4)]]; });
  HDS.veg.push({ m: tuftM, k: 'tuft' }); HDS.trim = [[hdInst(tuftG, tuftM, tufts, false), .4]];
  /* --- wildflowers in drifts: poppies, buttercups, daisies, cornflowers --- */
  const head = (x, z, h, col) => [[new THREE.CylinderGeometry(.012, .012, h, 3, 1, true), 0x4c7a34, hdM4(x, h / 2, z)], [new THREE.SphereGeometry(.09, 5, 3), col, hdM4(x, h, z, 1, .55, 1)], [new THREE.SphereGeometry(.035, 4, 2), 0xf2c83a, hdM4(x, h + .04, z)]];
  const flowG = col => hdMerge([...head(0, 0, .42, col), ...head(.22, .1, .34, col), ...head(-.12, .2, .5, col), ...head(.05, -.22, .3, col)]);
  HDS.flow = [];
  for (const [col, n] of [[0xd8302a, 520], [0xf4d220, 620], [0xf6f4ee, 520], [0x4a6fd6, 300], [0xd070c8, 260]]) {
    const drifts = []; for (let i = 0; i < 26; i++) drifts.push([sr(-240, 240), sr(-170, 120), sr(5, 16)]);
    const list = pick(Math.round(n * N), () => { const d = drifts[Math.floor(srnd() * drifts.length)], a = sr(0, 6.3), r = Math.sqrt(srnd()) * d[2], x = d[0] + Math.cos(a) * r, z = d[1] + Math.sin(a) * r; if (!hdClear(x, z, -3)) return null; const s = sr(.9, 1.7); return [x, clifftopY(x, z), z, s, s, s, sr(0, 6.3)]; }, 12);
    if (list.length) { HDS.flow.push(hdInst(flowG(col), std({ vertexColors: true, roughness: .8 }), list, false)); HDS.trim.push([HDS.flow[HDS.flow.length - 1], .4]); }
  }
  /* --- gorse and bramble bushes --- */
  const lump = (r, sd) => { const g = new THREE.SphereGeometry(r, 8, 6), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + .16 * Math.sin(v.x * 2.3 / r + sd) * Math.cos(v.z * 2.1 / r + sd * 1.7) + .1 * Math.sin(v.y * 3.7 / r + sd * 2.3 + v.x * 1.9 / r); v.multiplyScalar(n); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; };
  let lumpN = 0; const blob = (x, y, z, r, col, ao) => [lump(r, ++lumpN * 1.37), col, hdM4(x, y, z, 1, .8, 1), ao];
  const dots = []; for (let i = 0; i < 18; i++) { const a = sr(0, 6.3), b = sr(.2, 1.3); dots.push([new THREE.SphereGeometry(.06, 4, 2), 0xf6d21c, hdM4(Math.cos(a) * Math.sin(b) * 1.05, .75 + Math.cos(b) * .78, Math.sin(a) * Math.sin(b) * 1.05)]); }
  const gorseG = hdMerge([blob(0, .7, 0, 1, 0x4a7a3a, [0, 1.4]), blob(.75, .5, .2, .7, 0x41703a, [0, 1.4]), blob(-.6, .45, -.4, .65, 0x528242, [0, 1.4]), blob(.1, .5, .75, .6, 0x3c6a34, [0, 1.4]), ...dots]);
  const bushM = std({ vertexColors: true, roughness: 1, color: 0xffffff }); HDS.veg.push({ m: bushM, k: 'bush' });
  HDS.trim.push([hdInst(gorseG, bushM, pick(Math.round(230 * N), () => { const x = sr(-250, 250), z = edgeZ(x) - 10 - srnd() * 170; if (!hdClear(x, z, 2)) return null; const s = sr(.8, 1.9); return [x, clifftopY(x, z) - .1, z, s, s * sr(.8, 1.1), s, sr(0, 6.3)]; }), true), 2]);
  /* --- trees inland and in copses to either side: oaks (round), with a few tall poplars and dark pines --- */
  const trunk = (h, r) => [[new THREE.CylinderGeometry(r * .55, r, h, 7), 0x7c6650, hdM4(0, h / 2, 0)], [new THREE.CylinderGeometry(r * .2, r * .4, h * .5, 5), 0x7c6650, hdM4(r * 1.4, h * .8, 0, 1, 1, 1, 0, 0, -.7)], [new THREE.CylinderGeometry(r * .2, r * .4, h * .45, 5), 0x7c6650, hdM4(-r * 1.2, h * .85, r * .6, 1, 1, 1, .4, 0, .75)]];
  const AO = [4, 8.8, .48], oakT = hdMerge(trunk(4.2, .55)), oakL = hdMerge([blob(0, 6.6, 0, 3, 0xffffff, AO), blob(2, 5.6, .6, 2.1, 0xeeeeee, AO), blob(-1.9, 5.7, -.5, 2.2, 0xe2e2e2, AO), blob(.3, 5.4, 2, 1.9, 0xf2f2f2, AO), blob(-.2, 5.5, -2, 2, 0xdcdcdc, AO), blob(.6, 8, -.3, 1.9, 0xf8f8f8, AO), blob(-1.2, 7.6, 1, 1.6, 0xf0f0f0, AO)]);
  const pineT = hdMerge([[new THREE.CylinderGeometry(.18, .38, 9, 6), 0x4a3a2a, hdM4(0, 4.5, 0)]]), pineL = hdMerge([0, 1, 2, 3, 4].map(i => [new THREE.ConeGeometry(2.6 - i * .45, 2.8, 9), [0xd8d8d8, 0xe2e2e2, 0xececec, 0xf4f4f4, 0xffffff][i], hdM4(0, 3.6 + i * 1.75, 0), [2.2 + i * 1.75, 5 + i * 1.75, .6]]));
  const barkM = std({ vertexColors: true, roughness: 1 }), leafM = std({ vertexColors: true, roughness: 1, color: 0x4f8f3a }), pineM = std({ vertexColors: true, roughness: 1, color: 0x2f5a36 });
  HDS.veg.push({ m: leafM, k: 'leaf' }, { m: pineM, k: 'pine' });
  const copse = []; for (let i = 0; i < 34; i++) copse.push([sr(-255, 255), sr(-250, -60), sr(10, 34)]);
  const inPlay = (x, z) => x > -80 && x < 150 && z > -95; // keep the view of the fort and the lanes open
  const trees = pick(Math.round(420 * N), () => { let x, z; if (srnd() < .7) { const d = copse[Math.floor(srnd() * copse.length)], a = sr(0, 6.3), r = Math.sqrt(srnd()) * d[2]; x = d[0] + Math.cos(a) * r; z = d[1] + Math.sin(a) * r; } else { x = sr(-255, 255); z = sr(-255, 110); }
    if (inPlay(x, z) || inVil(x, z) || !hdClear(x, z, 10) || z > edgeZ(x) - 26) return null; const s = sr(.75, 1.45); return [x, clifftopY(x, z) - .2, z, s, s * sr(.85, 1.25), s, sr(0, 6.3), null, 0, 0, srnd()]; });
  const oaks = trees.filter(a => a[10] < .78), pines = trees.filter(a => a[10] >= .78);
  hdInst(oakT, barkM, oaks, false); HDS.oak = hdInst(oakL, leafM, oaks.map(a => { const b = a.slice(); b[7] = [0xffffff, 0xe6f2d0, 0xf6e8c0, 0xd4e8c4][Math.floor(srnd() * 4)]; return b; }), false);
  hdInst(pineT, barkM, pines, false); hdInst(pineL, pineM, pines, false); // the trees stand outside the sun's shadow box, so casting would only cost a second pass
  /* --- dry-stone field walls, built of rough blocks that follow the ground, with a gap for a gate now and then --- */
  const wallM = std({ map: TX.stone, color: 0xd6d0c2, roughness: 1 }), wl = [], capL = [];
  const wall = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(L / 2.2), ry = Math.atan2(-(z1 - z0), x1 - x0), gate = Math.floor(sr(.2, .8) * n);
    for (let i = 0; i < n; i++) { if (i === gate) continue; const u = (i + .5) / n, x = lerp(x0, x1, u), z = lerp(z0, z1, u); if (!hdClear(x, z, 3) || inVil(x, z, 72)) continue; const h = sr(1.05, 1.3), y = clifftopY(x, z);
      wl.push([x, y + h / 2 - .15, z, L / n + .08, h, sr(.6, .75), ry + sr(-.03, .03), [0xffffff, 0xe8e4da, 0xd6d2c6, 0xf4f0e6][i & 3]]); capL.push([x, y + h - .05, z, L / n * .9, .22, sr(.42, .5), ry + sr(-.05, .05), 0xcfcabb, 0, sr(-.04, .04)]); } };
  const gx = [-250, -196, -150, -96, -40, 30, 96, 160, 214, 252], gz = [-250, -196, -142, -98];
  for (let j = 0; j < gz.length; j++) for (let i = 0; i < gx.length - 1; i++) { if (srnd() < .82) wall(gx[i] + sr(-6, 6), gz[j] + sr(-5, 5), gx[i + 1] + sr(-6, 6), gz[j] + sr(-5, 5)); }
  for (let i = 0; i < gx.length; i++) for (let j = 0; j < gz.length - 1; j++) { if (srnd() < .7) wall(gx[i] + sr(-5, 5), gz[j], gx[i] + sr(-5, 5), gz[j + 1]); }
  wall(-250, -70, -150, -62); wall(150, -66, 252, -74); wall(-250, 20, -205, 60); wall(-205, 60, -212, 118);
  hdInst(G.box, wallM, wl, true); hdInst(G.box, wallM, capL, false);
  /* --- sheep: woolly body, dark face and legs. They graze, and drift a little --- */
  const sheepG = hdMerge([[new THREE.IcosahedronGeometry(.62, 1), 0xf2eee2, hdM4(0, .9, 0, 1.25, .9, .85)], [new THREE.IcosahedronGeometry(.3, 1), 0xf2eee2, hdM4(-.7, 1.05, 0, 1, .8, .9)], [new THREE.SphereGeometry(.22, 7, 5), 0x2c2824, hdM4(.86, 1.02, 0, 1.25, .95, .85)], [new THREE.ConeGeometry(.07, .2, 4), 0x2c2824, hdM4(.78, 1.2, .18, 1, 1, 1, .9)], [new THREE.ConeGeometry(.07, .2, 4), 0x2c2824, hdM4(.78, 1.2, -.18, 1, 1, 1, -.9)],
    ...[[.45, .22], [.45, -.22], [-.45, .22], [-.45, -.22]].map(([x, z]) => [new THREE.CylinderGeometry(.06, .05, .6, 5), 0x2c2824, hdM4(x, .3, z)])]);
  const flock = []; for (let i = 0; i < 9; i++) flock.push([sr(-240, 240), sr(-240, -70), sr(8, 20)]);
  HDS.sheepD = pick(Math.round(70 * N), () => { const d = flock[Math.floor(srnd() * flock.length)], a = sr(0, 6.3), r = Math.sqrt(srnd()) * d[2], x = d[0] + Math.cos(a) * r, z = d[1] + Math.sin(a) * r; if (inPlay(x, z) || !hdClear(x, z, 6)) return null; const s = sr(.9, 1.25); return [x, clifftopY(x, z), z, s, s, s, sr(0, 6.3)]; });
  HDS.sheep = hdInst(sheepG, std({ vertexColors: true, roughness: 1, flatShading: true }), HDS.sheepD, true);
  /* --- a village inland: flint-and-brick cottages round a green, a church with a square tower, a pub and a red phone box --- */
    const wallsM = std({ map: TX.stone, color: 0xe6dcc6, roughness: .95 }), brickM = std({ color: 0xa0523a, roughness: .9 }), roofM = std({ map: TX.tile, color: 0xffffff, roughness: .85 }), slateM = std({ map: TX.slate, color: 0xffffff, roughness: .8 }), glassM = std({ color: 0x24313c, roughness: .2, metalness: .4, emissive: 0xffc870, emissiveIntensity: 0 }), woodM = std({ map: TX.wood, color: 0x8a6a48, roughness: .9 }), whiteM = std({ color: 0xf2efe6, roughness: .9 });
  HDS.glass = glassM;
  const roofG = (() => { const s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(0, .5); s.lineTo(.5, 0); s.lineTo(-.5, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -.5); return g; })();
  const house = (x, z, w, d, h, ry, wm, rm) => { const y = clifftopY(x, z) - .3, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
    mesh(G.box, wm, 0, h / 2, 0, w, h, d, 0, 0, 0, g); mesh(roofG, rm, 0, h, 0, w + .7, w * .95, d + .8, 0, 0, 0, g);
    mesh(G.box, brickM, w * .28, h + w * .32, d * .2, .7, w * .5, .7, 0, 0, 0, g); mesh(G.box, woodM, 0, 1, d / 2 + .03, .95, 2, .08, 0, 0, 0, g);
    for (const sx of [-1, 1]) { mesh(G.box, glassM, sx * w * .3, h * .55, d / 2 + .03, 1, 1, .06, 0, 0, 0, g); mesh(G.box, whiteM, sx * w * .3, h * .55, d / 2 + .02, 1.2, 1.2, .04, 0, 0, 0, g); mesh(G.box, glassM, sx * w * .3, h * .55, -d / 2 - .03, 1, 1, .06, 0, 0, 0, g); }
    HDS.smoke.push([x + Math.cos(ry) * w * .28 + Math.sin(ry) * d * .2, y + h + w * .6, z - Math.sin(ry) * w * .28 + Math.cos(ry) * d * .2]); return g; };
  const ring = [[0, 26, 0], [22, 16, -.9], [28, -8, -1.6], [14, -26, -2.5], [-12, -27, 3.4], [-28, -10, 1.7], [-24, 15, .95], [44, 30, -.5], [-46, -34, 2.2], [50, -30, -2], [-52, 22, 1.2]];
  ring.forEach(([dx, dz, ry], i) => house(vx + dx, vz + dz, sr(6.5, 9), sr(5.5, 7), sr(3.6, 4.6), ry + Math.PI, i % 3 ? wallsM : whiteM, i % 2 ? roofM : slateM));
  { // church
    const x = vx + 4, z = vz - 52, y = clifftopY(x, z) - .3, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = .25; scene.add(g);
    mesh(G.box, wallsM, 0, 4, 0, 9, 8, 20, 0, 0, 0, g); mesh(roofG, slateM, 0, 8, 0, 9.8, 9, 20.8, 0, 0, 0, g); mesh(G.box, wallsM, 0, 8, -13, 7, 16, 7, 0, 0, 0, g);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mesh(G.box, wallsM, a * 3, 16.6, -13 + b * 3, 1, 1.4, 1, 0, 0, 0, g);
    mesh(G.cyl, std({ color: 0x8a8f94, roughness: .6 }), 0, 18.5, -13, .08, 4, .08, 0, 0, 0, g); mesh(G.box, woodM, 0, 1.6, 10.05, 1.8, 3.2, .1, 0, 0, 0, g);
    for (const s of [-1, 1]) for (const k of [-6, -1, 4]) mesh(G.box, glassM, s * 4.53, 4.4, k, .06, 3, 1.1, 0, 0, 0, g);
    for (let i = 0; i < 14; i++) mesh(G.box, std({ color: 0x9a988e, roughness: 1 }), sr(7, 16) * (i % 2 ? 1 : -1), .5, sr(-12, 10), .7, 1, .18, 0, sr(-.2, .2), sr(-.08, .08), g); // gravestones
  }
  { // phone box and a pond on the green
    const y = clifftopY(vx + 5, vz + 4); mesh(G.box, std({ color: 0xc8201c, roughness: .5 }), vx + 5, y + 1.25, vz + 4, .9, 2.5, .9); mesh(G.box, glassM, vx + 5, y + 1.4, vz + 4, .94, 1.7, .6);
    const p = mesh(new THREE.CircleGeometry(6, 24), std({ color: 0x3f7286, roughness: .15, metalness: .3 }), vx - 6, clifftopY(vx - 6, vz - 4) + .12, vz - 4, 1, .7, 1, -Math.PI / 2); p.castShadow = false;
  }
  /* a lane from the village toward the fort, hay bales and a windmill on the far rise */
  const bales = pick(Math.round(46 * N), () => { const x = sr(-250, 250), z = sr(-240, -80); if (inPlay(x, z) || !hdClear(x, z, 8) || Math.hypot(x - vx, z - vz) < 70) return null; return [x, clifftopY(x, z) + .7, z, 1.5, 1.6, 1.5, sr(0, 6.3), null, Math.PI / 2]; });
  HDS.bales = hdInst(new THREE.CylinderGeometry(.5, .5, 1, 14), std({ color: 0xd8b85a, roughness: 1, map: TX.burlap }), bales, true);
  { const x = 170, z = -190, y = clifftopY(x, z), g = new THREE.Group(); g.position.set(x, y, z); scene.add(g);
    mesh(new THREE.CylinderGeometry(2.2, 3.6, 12, 10), whiteM, 0, 6, 0, 1, 1, 1, 0, 0, 0, g); mesh(new THREE.ConeGeometry(2.6, 2.6, 10), std({ color: 0x3a3430, roughness: .8 }), 0, 13.3, 0, 1, 1, 1, 0, 0, 0, g);
    const hub = new THREE.Group(); hub.position.set(0, 11.6, 2.6); g.add(hub); for (let i = 0; i < 4; i++) { const a = new THREE.Group(); a.rotation.z = i * Math.PI / 2; hub.add(a); mesh(G.box, woodM, 0, 4.4, 0, .22, 8.6, .12, 0, 0, 0, a); mesh(G.box, whiteM, .75, 5.2, 0, 1.4, 6.4, .05, 0, 0, 0, a); }
    HDS.mill = hub; }
}
const HD_COL = { tuft: { spring: 0x6fae48, summer: 0x97a552, autumn: 0xb08e40, winter: 0xdfe8ee }, bush: { spring: 0xffffff, summer: 0xf0f0d8, autumn: 0xe0c8a0, winter: 0xe8eef4 },
  leaf: { spring: 0x7cc050, summer: 0x4f8f3a, autumn: 0xd07a28, winter: 0xdce6ee }, pine: { spring: 0x2f5a36, summer: 0x2c5432, autumn: 0x2e5030, winter: 0xb9cdd2 } };
const hdC = new THREE.Color();
function hdTick(dt, t) {
  if (!HDS.on) return; const k = seasonKey(), kk = HD_COL.leaf[k] ? k : 'summer', a = Math.min(1, dt * 1.2);
  for (const v of HDS.veg) v.m.color.lerp(hdC.set(HD_COL[v.k][kk]), a);
  const fl = kk === 'spring' || kk === 'summer'; for (const f of HDS.flow) f.visible = fl; if (HDS.bales) HDS.bales.visible = kk === 'summer' || kk === 'autumn';
  if (HDS.mill) HDS.mill.rotation.z = t * .5;
  if (HDS.glass) HDS.glass.emissiveIntensity = lerp(HDS.glass.emissiveIntensity, typeof DAY !== 'undefined' && DAY && DAY.k < .5 ? 1.6 : 0, a);
  /* chimney smoke on cold days */
  if ((kk === 'winter' || kk === 'autumn') && Math.random() < dt * 2 && HDS.smoke.length && typeof puff === 'function') { const s = HDS.smoke[Math.floor(Math.random() * HDS.smoke.length)]; puff(s[0], s[1], s[2], 1, { sp0: .1, sp1: .4, up0: 1.2, up1: 1.8, l0: 2.5, l1: 3.5, s0: 1, s1: 3, r: .72, g: .72, b: .7, a: .5 }); }
}
if (v4On()) hdBuild();
Object.assign(window.REFORT, { HDS, hdClear });
