// ================= V4 (dev): detailed people. One merged, vertex-coloured body per person, with arms on shoulder pivots =================
function hdMerge(parts, raw) { // parts: [geometry, colour, matrix]; one geometry with vertex colours
  const P = [], N = [], C = [], I = []; let o = 0; const c = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [g0, col, m, ao] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = g.attributes.normal; c.set(col); if (!raw) c.convertSRGBToLinear(); if (m) nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); P.push(v.x, v.y, v.z); const k = ao ? lerp(ao[2] || .5, 1, clamp((v.y - ao[0]) / (ao[1] - ao[0]), 0, 1)) : 1;
      v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r * k, c.g * k, c.b * k);
    }
    o += p.count;
  }
  const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return out;
}
const hdM4 = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

const PPL = { mat: null };
/* a person about 1.8 m tall, facing +z. o: { skin, hair, top, legs, shoes, kind, fem, hat, build }. Returns { g, arms:[left,right], hand:[..] } */
function personParts(o) {
  const P = [], w = o.build || 1, f = o.fem, cyl = (r0, r1, h, n = 9) => new THREE.CylinderGeometry(r0, r1, h, n), sph = (r, a = 10, b = 8) => new THREE.SphereGeometry(r, a, b);
  const add = (g, c, m, ao) => P.push([g, c, m, ao]);
  const skin = o.skin, dark = new THREE.Color(o.skin).multiplyScalar(.82).getHex();
  /* shoes and legs */
  for (const s of [-1, 1]) {
    const x = s * .1 * w;
    add(sph(.1), o.shoes, hdM4(x, .06, .06, .8, .6, 1.5)); add(new THREE.BoxGeometry(.13, .02, .27), 0x18181a, hdM4(x, .01, .06)); if (o.trainers) add(new THREE.BoxGeometry(.135, .018, .26), 0xf0f0f0, hdM4(x, .028, .06));
    const lower = o.bare ? skin : o.legs, yk = .5;
    add(cyl(.068 * w, .052 * w, .42), lower, hdM4(x, .29, 0)); add(sph(.07 * w, 8, 6), lower, hdM4(x, yk, .005)); // shin, knee
    add(cyl(.098 * w, .072 * w, .44), o.skirt ? skin : o.legs, hdM4(x * 1.05, yk + .22, 0, 1, 1, 1, 0, 0, s * -.03));
    if (o.bare && !o.skirt) add(cyl(.105 * w, .1 * w, .22), o.legs, hdM4(x * 1.08, .82, 0)); // shorts
    if (o.bare) add(cyl(.058 * w, .056 * w, .1), 0xf2f2f2, hdM4(x, .15, 0)); // socks
  }
  add(sph(.2), o.skirt || o.legs, hdM4(0, .95, 0, .98 * w * (f ? 1.06 : 1), .62, .72 * w));
  if (o.skirt) add(cyl(.19 * w, .3 * w, .5, 12), o.skirt, hdM4(0, .74, 0, 1, 1, .8));
  /* torso: a lathed shape, flattened front to back */
  const pr = f ? [[.15, .93], [.145, 1.06], [.185, 1.26], [.19, 1.38], [.16, 1.47], [.062, 1.53]] : [[.165, .93], [.172, 1.06], [.205, 1.26], [.215, 1.4], [.175, 1.49], [.068, 1.54]];
  add(new THREE.LatheGeometry(pr.map(a => new THREE.Vector2(a[0] * w, a[1])), 14), o.top, hdM4(0, 0, 0, 1, 1, .68), [0.9, 1.3, .86]);
  if (f) for (const s of [-1, 1]) add(sph(.07, 8, 6), o.top, hdM4(s * .07, 1.31, .07, 1, .85, .7));
  if (!f && o.belly) add(sph(.17), o.top, hdM4(0, 1.1, .05, 1.05 * w, .95, .85));
  for (const s of [-1, 1]) add(sph(.085, 8, 6), o.top, hdM4(s * .245 * w, 1.44, 0, 1, .9, .9));
  add(cyl(.185 * w, .19 * w, .05, 12), o.kind === 'jacket' ? o.top : o.legs, hdM4(0, .955, 0, 1, 1, .7)); // belt line
  /* what they wear on top */
  if (o.kind === 'cross') { add(new THREE.BoxGeometry(.07, .5, .02), 0xc8202f, hdM4(0, 1.22, .128 * w)); add(new THREE.BoxGeometry(.24 * w, .07, .02), 0xc8202f, hdM4(0, 1.3, .131 * w)); add(new THREE.BoxGeometry(.07, .5, .02), 0xc8202f, hdM4(0, 1.22, -.128 * w)); add(new THREE.BoxGeometry(.24 * w, .07, .02), 0xc8202f, hdM4(0, 1.3, -.131 * w)); }
  if (o.kind === 'jacket') { add(new THREE.BoxGeometry(.1, .52, .02), o.shirt, hdM4(0, 1.22, .128 * w)); for (const s of [-1, 1]) add(new THREE.BoxGeometry(.05, .2, .025), o.top, hdM4(s * .06, 1.4, .135 * w, 1, 1, 1, 0, 0, s * .35)); add(sph(.012, 5, 4), 0xe8e0c8, hdM4(.0, 1.2, .14 * w)); add(sph(.012, 5, 4), 0xe8e0c8, hdM4(0, 1.1, .14 * w)); }
  if (o.kind === 'hoodie') { add(sph(.12, 9, 7), o.top, hdM4(0, 1.52, -.1, 1.2, .9, .8)); add(new THREE.BoxGeometry(.2, .1, .02), new THREE.Color(o.top).multiplyScalar(.85).getHex(), hdM4(0, 1.08, .125 * w)); for (const s of [-1, 1]) add(cyl(.006, .006, .16, 4), 0xf0f0f0, hdM4(s * .035, 1.4, .135 * w)); }
  if (o.kind === 'stripe') for (const y of [1.08, 1.2, 1.32]) add(cyl(.2 * w, .19 * w, .05, 14), o.shirt, hdM4(0, y, 0, y > 1.25 ? 1.03 : y > 1.1 ? .98 : .9, 1, .7 * (y > 1.25 ? 1.01 : y > 1.1 ? .96 : .9)));
  if (o.kind === 'vest') for (const y of [1.08, 1.2]) add(cyl(.2 * w, .19 * w, .04, 14), 0xd8d8d8, hdM4(0, y, 0, y > 1.1 ? .99 : .91, 1, .7 * (y > 1.1 ? .97 : .91)));
  if (o.scarf) { add(new THREE.TorusGeometry(.085, .035, 6, 12), o.scarf, hdM4(0, 1.55, 0, 1, 1, 1, Math.PI / 2)); add(new THREE.BoxGeometry(.07, .3, .025), o.scarf, hdM4(.06, 1.4, .13 * w, 1, 1, 1, 0, 0, -.1)); add(new THREE.BoxGeometry(.07, .05, .026), 0xffffff, hdM4(.068, 1.33, .131 * w, 1, 1, 1, 0, 0, -.1)); }
  else add(cyl(.075, .085, .04, 10), o.kind === 'jacket' ? o.shirt : o.top, hdM4(0, 1.535, 0)); // collar
  /* neck and head */
  add(cyl(.05, .058, .12, 8), dark, hdM4(0, 1.58, 0));
  const hy = 1.76;
  add(sph(.15, 14, 11), skin, hdM4(0, hy, 0, .95, 1.12, 1.04)); add(sph(.11, 10, 8), skin, hdM4(0, hy - .085, .03, 1 * (f ? .92 : 1.02), .8, 1)); // skull, jaw
  add(sph(.028, 6, 5), dark, hdM4(0, hy - .02, .158, .85, 1.3, 1)); // nose
  for (const s of [-1, 1]) {
    add(sph(.03, 6, 5), dark, hdM4(s * .143, hy, 0, .5, 1.2, .9)); // ears
    add(sph(.024, 7, 5), 0xf4f1ea, hdM4(s * .055, hy + .03, .132, 1.2, .8, .6)); add(sph(.013, 6, 4), o.eye || 0x3a2a1c, hdM4(s * .055, hy + .03, .146, 1, 1, .5));
    add(new THREE.BoxGeometry(.05, .012, .012), o.hair, hdM4(s * .055, hy + .062, .142, 1, 1, 1, 0, 0, s * -.12));
  }
  if (o.shades) add(new THREE.BoxGeometry(.24, .04, .03), 0x151515, hdM4(0, hy + .03, .14));
  add(sph(.035, 8, 5), 0x5a1c1a, hdM4(0, hy - .085, .132, 1.2, o.queue ? .25 : .8, .4)); if (!o.queue) add(new THREE.BoxGeometry(.05, .012, .01), 0xf4f1ea, hdM4(0, hy - .068, .143)); // open, cheering mouth with teeth
  if (o.beard) { add(sph(.105, 10, 7), o.hair, hdM4(0, hy - .11, .035, 1.04, .72, 1.02)); add(sph(.035, 8, 5), 0x5a1c1a, hdM4(0, hy - .085, .14, 1.1, .5, .4)); }
  /* hair */
  const cap = (r, th) => new THREE.SphereGeometry(r, 14, 9, 0, 6.2832, 0, th);
  const hs = o.hat ? 5 : o.style;
  if (hs === 0) add(cap(.158, 1.75), o.hair, hdM4(0, hy + .012, -.015, .97, 1.12, 1.06, -.28));
  if (hs === 1) { add(cap(.162, 1.8), o.hair, hdM4(0, hy + .012, -.015, .99, 1.12, 1.08, -.25)); add(sph(.15, 10, 8), o.hair, hdM4(0, hy - .14, -.07, 1.05, 1.55, .6)); }
  if (hs === 2) add(new THREE.TorusGeometry(.135, .03, 5, 12, 3.6), o.hair, hdM4(0, hy - .01, -.02, 1, 1, 1, Math.PI / 2, 0, -1.8 - Math.PI / 2)); // balding: a ring round the back
  if (hs === 3) { add(cap(.158, 1.7), o.hair, hdM4(0, hy + .012, -.015, .97, 1.12, 1.06, -.3)); add(sph(.05, 7, 5), o.hair, hdM4(0, hy + .06, -.17)); add(sph(.05, 7, 5), o.hair, hdM4(0, hy - .06, -.2, .8, 2.4, .8, .25)); }
  if (hs === 4) { add(cap(.165, 1.95), o.hair, hdM4(0, hy + .012, -.02, 1, 1.12, 1.08, -.2)); for (const s of [-1, 1]) add(sph(.06, 7, 5), o.hair, hdM4(s * .13, hy - .07, -.02, .6, 1.6, 1.2)); }
  if (hs === 5) add(cap(.156, 2.1), o.hair, hdM4(0, hy + .0, -.02, .96, 1.1, 1.05, -.5)); // under a hat: just the back and sides
  if (o.hat === 'cap') { add(cap(.165, 1.45), o.hatC, hdM4(0, hy + .03, 0, .98, 1.1, 1.06)); add(cyl(.1, .1, .014, 12), o.hatC, hdM4(0, hy + .075, .17, 1, 1, 1.2, .12)); add(sph(.015, 5, 4), 0xffffff, hdM4(0, hy + .21, 0)); }
  if (o.hat === 'flat') { add(sph(.17, 12, 8), o.hatC, hdM4(0, hy + .12, .02, 1.02, .42, 1.2, .1)); add(cyl(.09, .09, .014, 12), o.hatC, hdM4(0, hy + .085, .17, 1, 1, .8, .2)); }
  if (o.hat === 'bobble') { add(cap(.168, 1.5), o.hatC, hdM4(0, hy + .03, 0, .98, 1.15, 1.06)); add(new THREE.TorusGeometry(.155, .03, 6, 14), 0xf4f1ea, hdM4(0, hy + .05, 0, 1, 1.05, 1, Math.PI / 2)); add(sph(.05, 7, 5), 0xf4f1ea, hdM4(0, hy + .24, 0)); }
  if (o.hat === 'bucket') { add(cyl(.13, .165, .13, 14), o.hatC, hdM4(0, hy + .14, 0)); add(cyl(.2, .24, .03, 14), o.hatC, hdM4(0, hy + .08, 0)); }
  if (o.pack) { add(new THREE.BoxGeometry(.26, .34, .12), o.pack, hdM4(0, 1.25, -.19)); add(new THREE.BoxGeometry(.2, .12, .04), new THREE.Color(o.pack).multiplyScalar(.8).getHex(), hdM4(0, 1.17, -.26)); }
  /* arms: built hanging down from the shoulder pivot */
  const arm = s => { const A = [], sl = o.short ? skin : o.top;
    A.push([cyl(.058 * w, .05 * w, .3), o.top, hdM4(0, -.15, 0)]); A.push([sph(.05 * w, 7, 5), sl, hdM4(0, -.31, 0)]); A.push([cyl(.047 * w, .038 * w, .27), sl, hdM4(0, -.45, 0)]);
    if (!o.short && o.kind !== 'cross') A.push([cyl(.045 * w, .045 * w, .03), o.kind === 'jacket' ? o.shirt : new THREE.Color(o.top).multiplyScalar(.85).getHex(), hdM4(0, -.575, 0)]);
    A.push([sph(.05, 8, 6), skin, hdM4(0, -.63, 0, .75, 1.25, .5)]); A.push([sph(.02, 5, 4), skin, hdM4(.0, -.61, .035, 1, 1.6, 1)]); // hand, thumb
    for (let i = 0; i < 4; i++) A.push([cyl(.011, .009, .05, 4), dark, hdM4(-.027 + i * .018, -.695, 0)]);
    return hdMerge(A, true); };
  return { body: hdMerge(P, true), arm };
}
function personLook(i, rnd = Math.random) {
  const pk = a => a[Math.floor(rnd() * a.length)], f = rnd() < .45;
  const o = { fem: f, skin: [0xf1c7a5, 0xe0ac86, 0xc98f66, 0x9a623e, 0x6e4428, 0xf5d5bd][i % 6], hair: pk([0x2a1d12, 0x4a3018, 0x6b4a2a, 0xb8894a, 0xd8b56a, 0x1a1a1a, 0x8a8a8a, 0xa8482a, 0xd8d4cc]), eye: pk([0x3a2a1c, 0x2c4a6a, 0x3a5a3a, 0x241a12]),
    top: pk([0xf4f2ec, 0xc8202f, 0x1e3a78, 0x2a2c30, 0xe8e2d4, 0x5d7050, 0x7a2030, 0x3a6ea8, 0xd8a830, 0x505560]), legs: pk([0x2b3a55, 0x34363a, 0x5a4a3a, 0x1e2a40, 0x6a7078, 0x7a6a50, 0x3c5a80]), shoes: pk([0x1a1a1a, 0x4a3020, 0xf0f0f0, 0x7a2020, 0x2a3a5a]),
    shirt: pk([0xf4f2ec, 0xc8d8ea, 0xc8202f, 0xe8e0c0]), build: f ? .86 + rnd() * .16 : .94 + rnd() * .2, style: f ? pk([1, 1, 3, 4, 4, 0]) : pk([0, 0, 0, 2, 0, 1]) };
  o.kind = pk(['cross', 'cross', 'cross', 'jacket', 'jacket', 'hoodie', 'hoodie', 'stripe', 'stripe', 'plain', 'plain', 'plain', 'vest']); if (o.kind === 'cross') o.top = 0xf4f2ec; if (o.kind === 'vest') { o.top = pk([0xe6e21c, 0xf08a1c]); }
  o.short = o.kind === 'cross' || o.kind === 'stripe' || (o.kind === 'plain' && rnd() < .6); o.trainers = o.shoes !== 0xf0f0f0 && rnd() < .4;
  if (f && rnd() < .25) { o.skirt = pk([0x2a2c30, 0x7a2030, 0x1e3a78, 0x6a5a48]); o.bare = true; } else if (rnd() < .22) o.bare = true;
  if (!f) { o.beard = rnd() < .28; o.belly = rnd() < .35; }
  const h = rnd(); if (h < .14) o.hat = 'cap'; else if (h < .22) o.hat = 'flat'; else if (h < .3) o.hat = 'bobble'; else if (h < .36) o.hat = 'bucket'; o.hatC = o.hat === 'flat' ? pk([0x5a5446, 0x3a3c40, 0x6a5a3a]) : pk([0xc8202f, 0xf4f2ec, 0x1e3a78]);
  if (rnd() < .2) o.scarf = pk([0xc8202f, 0x1e3a78]); o.shades = rnd() < .12; if (rnd() < .12) o.pack = pk([0x2a4a3a, 0x7a2020, 0x2a2c30, 0x3a5a8a]);
  o.h = (f ? .93 : 1) * (.94 + rnd() * .12); return o;
}
function makePerson(o) {
  if (!PPL.mat) PPL.mat = std({ vertexColors: true, roughness: .78 });
  const g = new THREE.Group(), pp = personParts(o), body = new THREE.Mesh(pp.body, PPL.mat); body.castShadow = true; g.add(body);
  const arms = []; for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * .27 * (o.build || 1), 1.44, 0); const m = new THREE.Mesh(pp.arm(s), PPL.mat); m.castShadow = true; a.add(m); g.add(a); arms.push(a); }
  g.userData.look = o; return { g, arms, body };
}
