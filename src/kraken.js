/* ================= V4 (dev only until V4_LIVE): the Kraken =================
   A call-in from the Support branch of the skill tree. Where you click, the sea goes dark, the water boils, and the Kraken comes up:
   a great mottled head with two lamp-like eyes, and eight arms. Each arm dives, comes up beside a boat, coils round it, lifts it
   out of the water and crushes it, then drags the wreck under and goes looking for the next. Bosses are held fast and squeezed. */
var KRAK = { list: [] };
Object.assign(DEF, { supKrakU: 0, supKrak: 0, krakArms: 0, krakDmg: 0, krakDur: 0, krakReach: 0, krakInk: 0, krakBoss: 0 });
if (typeof v4On === 'function' && v4On()) Object.assign(SUP, { krak: { name: 'Kraken', u: 'supKrakU', x: 'supKrak', rad: 30 } });
const KRAK_NR = typeof POTATO !== 'undefined' && POTATO ? 14 : 26, KRAK_NS = typeof POTATO !== 'undefined' && POTATO ? 6 : 10, KRAK_LEN = 17;
const _kA = new THREE.Vector3(), _kB = new THREE.Vector3(), _kC = new THREE.Vector3(), _kT = new THREE.Vector3(), _kN = new THREE.Vector3(), _kBi = new THREE.Vector3();
const krakSm = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };

/* ---------- painted skin: mottled crimson hide with chromatophore freckles and veins, a wart map for relief, and an arm skin
   whose underside carries two rows of suckers ---------- */
var KRAK_TX = null;
function krakTextures() {
  if (KRAK_TX) return KRAK_TX; const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; }, r2 = (a, b) => a + rnd() * (b - a);
  const blot = (x, W, H, n, cols, r0, r1, al) => { for (let i = 0; i < n; i++) { const px = rnd() * W, py = rnd() * H, r = r2(r0, r1); for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r); const c = cols[Math.floor(rnd() * cols.length)]; g.addColorStop(0, `rgba(${c},${al})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2); } } };
  /* hide */
  const [cs, xs] = mk(512, 512); xs.fillStyle = '#9a2a42'; xs.fillRect(0, 0, 512, 512);
  blot(xs, 512, 512, 60, ['70,12,34', '58,8,28'], 30, 90, .55); blot(xs, 512, 512, 46, ['196,74,84', '214,104,96'], 14, 46, .4); blot(xs, 512, 512, 24, ['238,176,150'], 6, 16, .35);
  for (let i = 0; i < 2600; i++) { const px = rnd() * 512, py = rnd() * 512, r = r2(.7, 2.4); xs.beginPath(); xs.arc(px, py, r, 0, TAU); xs.fillStyle = rnd() < .7 ? `rgba(48,6,22,${r2(.35, .8)})` : `rgba(246,170,140,${r2(.25, .6)})`; xs.fill(); } // chromatophores
  xs.lineWidth = 1.1; for (let i = 0; i < 34; i++) { let px = rnd() * 512, py = rnd() * 512, a = rnd() * TAU; xs.beginPath(); xs.moveTo(px, py); for (let k = 0; k < 14; k++) { a += r2(-.6, .6); px += Math.cos(a) * 11; py += Math.sin(a) * 11; xs.lineTo(px, py); } xs.strokeStyle = `rgba(60,8,30,${r2(.18, .4)})`; xs.stroke(); } // veins
  /* warts and pores, for relief */
  const [cb, xb] = mk(512, 512); xb.fillStyle = '#7a7a7a'; xb.fillRect(0, 0, 512, 512);
  blot(xb, 512, 512, 90, ['210,210,210'], 6, 20, .8); blot(xb, 512, 512, 60, ['30,30,30'], 4, 12, .6); blot(xb, 512, 512, 30, ['150,150,150', '70,70,70'], 30, 80, .4);
  for (let i = 0; i < 1800; i++) { xb.beginPath(); xb.arc(rnd() * 512, rnd() * 512, r2(.8, 2.2), 0, TAU); xb.fillStyle = rnd() < .5 ? 'rgba(235,235,235,.7)' : 'rgba(20,20,20,.6)'; xb.fill(); }
  /* arm: x runs along the arm, y round it. The top and bottom edges of the picture meet on the underside, where the suckers are */
  const [ca, xa] = mk(256, 256), [cab, xab] = mk(256, 256); xa.drawImage(cs, 0, 0, 256, 256); xab.drawImage(cb, 0, 0, 256, 256);
  for (const [y0, y1] of [[0, 50], [206, 256]]) { const g = xa.createLinearGradient(0, y0, 0, y1), up = y0 === 0; g.addColorStop(up ? 0 : 1, 'rgba(244,206,186,1)'); g.addColorStop(up ? .7 : .3, 'rgba(236,180,160,.95)'); g.addColorStop(up ? 1 : 0, 'rgba(226,150,140,0)'); xa.fillStyle = g; xa.fillRect(0, y0, 256, y1 - y0);
    xab.fillStyle = 'rgba(120,120,120,.85)'; xab.fillRect(0, up ? 0 : 216, 256, 40); }
  for (let i = 0; i < 4; i++) for (const cy of [16, 240]) { const cx = 32 + i * 64 + (cy > 128 ? 32 : 0); for (const ox of [-256, 0, 256]) { /* a sucker: a raised pale ring with a dark cup */
      xa.beginPath(); xa.arc(cx + ox, cy, 13, 0, TAU); xa.fillStyle = '#fff3e6'; xa.fill(); xa.lineWidth = 2; xa.strokeStyle = '#c98f84'; xa.stroke(); xa.beginPath(); xa.arc(cx + ox, cy, 6.5, 0, TAU); xa.fillStyle = '#a2564e'; xa.fill(); xa.beginPath(); xa.arc(cx + ox, cy, 3, 0, TAU); xa.fillStyle = '#4a1a1c'; xa.fill();
      xab.beginPath(); xab.arc(cx + ox, cy, 13, 0, TAU); xab.fillStyle = '#f4f4f4'; xab.fill(); xab.beginPath(); xab.arc(cx + ox, cy, 6.5, 0, TAU); xab.fillStyle = '#161616'; xab.fill(); } }
  const T = (c, rx, ry, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); if (srgb) t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  return (KRAK_TX = { skin: T(cs, 3, 2, true), bump: T(cb, 3, 2, false), arm: T(ca, 4, 1, true), armBump: T(cab, 4, 1, false) });
}
/* ---------- the head ---------- */
function krakHead() {
  const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.rotation.x = .38; // the mantle leans back, away from the cliffs
  /* mantle: a tall bulb, narrow at the neck, with a ridged crown */
  const prof = [[0, 15.5], [1.6, 15.1], [3.4, 14], [4.9, 12.2], [5.9, 9.8], [6.3, 7.2], [6, 4.8], [5.1, 2.6], [4.3, 1], [4, -.5], [4.4, -2.5], [5.2, -5]].map(p => new THREE.Vector2(p[0], p[1]));
  const mg = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(40).reverse(), 44), P = mg.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color(), dk = new THREE.Color(0x77606a), lt = new THREE.Color(0xffffff), pale = new THREE.Color(0xffe0cc), TX = krakTextures();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x);
    const lump = 1 + .035 * Math.sin(a * 6 + y * .7) + .02 * Math.sin(a * 10 - y * 1.3) + .02 * Math.sin(y * 1.6 + a * 3); P.setXYZ(i, x * lump, y, z * lump * .9); // a little flattened front to back
    const spot = Math.sin(a * 5 + y * .8) * Math.sin(y * 1.1 - a * 3) + .35 * Math.sin(a * 8 + y * 1.9); c.copy(lt).lerp(dk, clamp(.42 + spot * .34, 0, 1)); if (y < 3) c.lerp(pale, clamp((3 - y) / 9, 0, .55) * (.5 + .5 * Math.sin(a * 16)));
    c.multiplyScalar(.94 + .06 * Math.sin(a * 11 + y * 3)); c.convertSRGBToLinear(); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  mg.setAttribute('color', new THREE.BufferAttribute(col, 3)); mg.computeVertexNormals();
  const skin = std({ map: TX.skin, bumpMap: TX.bump, bumpScale: .22, vertexColors: true, roughness: .3, metalness: .1, emissive: 0x2a0612, emissiveIntensity: .3 }), plain = std({ map: TX.skin, bumpMap: TX.bump, bumpScale: .22, roughness: .3, metalness: .1, emissive: 0x2a0612, emissiveIntensity: .3 });
  const mantle = new THREE.Mesh(mg, skin); mantle.castShadow = true; tilt.add(mantle);
  /* fins on the crown */
  for (const s of [-1, 1]) { const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.quadraticCurveTo(4.6, 1.2, 5.2, -2.2); fs.quadraticCurveTo(3.4, -5.2, 0, -5.6); fs.closePath();
    const f = new THREE.Mesh(new THREE.ShapeGeometry(fs, 8), std({ color: 0x5a1428, roughness: .38, metalness: .1, side: THREE.DoubleSide, emissive: 0x2a0612, emissiveIntensity: .3 })); f.position.set(s * 4.2, 14.2, .4); f.scale.x = s; f.rotation.y = s * .25; f.castShadow = true; tilt.add(f); g.userData['fin' + s] = f; }
  /* eyes: big amber lamps with slit pupils under heavy brows, looking in towards the land */
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 4.35, 3.4, -3.5); e.rotation.y = Math.PI - s * .72; e.rotation.x = .12;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1.55, 20, 14), std({ color: 0xffc830, roughness: .15, metalness: .1, emissive: 0xffa010, emissiveIntensity: .9 })); ball.scale.set(1, 1, .6); e.add(ball);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(1.2, 16, 12), std({ color: 0xff7a10, roughness: .2, emissive: 0xff5a00, emissiveIntensity: .7 })); iris.scale.set(1, 1, .5); iris.position.z = .5; e.add(iris);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), new THREE.MeshBasicMaterial({ color: 0x050205 })); pup.scale.set(.95, .3, .45); pup.position.z = .78; e.add(pup); // the W-ish horizontal slit of a cuttlefish
    const glint = new THREE.Mesh(new THREE.SphereGeometry(.18, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); glint.position.set(.45, .5, 1.12); e.add(glint);
    const sock = new THREE.Mesh(new THREE.TorusGeometry(1.62, .36, 10, 26), plain); sock.position.z = -.12; e.add(sock); // the rim of the socket
    const brow = new THREE.Mesh(new THREE.SphereGeometry(1.5, 14, 10), plain); brow.scale.set(1.5, .5, .9); brow.position.set(0, 1.55, -.15); brow.rotation.z = -s * .28; e.add(brow); // a heavy brow, tipped down towards the middle: it scowls
    const bag = new THREE.Mesh(new THREE.SphereGeometry(1.3, 12, 8), plain); bag.scale.set(1.3, .34, .7); bag.position.set(0, -1.6, -.2); e.add(bag);
    tilt.add(e); eyes.push({ e, pup, iris, ball, glint, brow }); }
  /* a ridge of horny spines over the crown and down the back */
  for (let i = 0; i < 9; i++) { const u = i / 8, y = lerp(15.3, 6.5, u), zz = lerp(-.6, 5.6, Math.sin(u * Math.PI * .5)), sp = new THREE.Mesh(new THREE.ConeGeometry(.5 - u * .2, 2 - u * .9, 7), std({ color: 0x2a0a16, roughness: .5, metalness: .2 })); sp.position.set(0, y + .4, zz * .92); sp.rotation.x = lerp(-.3, 1.2, u); sp.castShadow = true; tilt.add(sp); }
  /* the beak: two hooked halves of dark horn at the front, in the ring of the arms. It gapes when the Kraken has something in its grip */
  const beak = new THREE.Group(); beak.position.set(0, .9, -5.3); beak.scale.setScalar(1.3); const horn = std({ color: 0x1c1208, roughness: .28, metalness: .35, emissive: 0x150a04, emissiveIntensity: .4 }), gum = std({ color: 0x7a2a3a, roughness: .5 });
  const half = up => { const pr = [[0, 0], [.9, .2], [1.5, .9], [1.75, 1.9], [1.5, 2.9], [.9, 3.7], [.25, 4.3], [0, 4.5]].map(q => new THREE.Vector2(q[0], q[1])), hg = new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(16), 14, 0, Math.PI), P = hg.attributes.position;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), k = y / 4.5; P.setZ(i, P.getZ(i) * .8 - k * k * 1.5); } hg.computeVertexNormals(); // hooked over at the tip
    const m = new THREE.Mesh(hg, horn); m.rotation.set(up ? -1.35 : 1.35 + Math.PI, 0, up ? 0 : Math.PI); m.scale.setScalar(up ? 1 : .82); m.castShadow = true; const piv = new THREE.Group(); piv.add(m); return piv; };
  const bu = half(true), bl = half(false); beak.add(bu, bl); const maw = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 10), gum); maw.scale.set(.85, .6, .5); maw.position.z = 1.1; beak.add(maw); g.add(beak); g.userData.beak = { bu, bl };
  /* the skirt: a ring of short thick stubs where the arms join, so the head does not just end at the waterline */
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, st = new THREE.Mesh(new THREE.SphereGeometry(2.1, 14, 10), plain); st.scale.set(1, .8, 1.25); st.position.set(Math.cos(a) * 4.6, -2.2, Math.sin(a) * 4.6); st.rotation.y = -a; g.add(st); }
  g.userData.tilt = tilt; g.userData.eyes = eyes; g.userData.mantle = mantle; g.scale.setScalar(1.3); return g;
}

/* ---------- an arm: one tapering tube whose rings are laid along a curve every frame ---------- */
function krakArmMesh() {
  const NR = KRAK_NR, NS = KRAK_NS, W = NS + 1, n = (NR + 1) * W, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [], c = new THREE.Color(), TX = krakTextures();
  for (let i = 0; i <= NR; i++) for (let s = 0; s <= NS; s++) { const a = s / NS * TAU, u = i / NR, k = i * W + s; // a = 0 is the underside, the face that grips: it falls on the seam of the arm skin
    const sh = (.8 + .2 * Math.max(0, -Math.cos(a) * .5 + .5)) * (1 - u * .22); c.setRGB(sh, sh, sh); col[k * 3] = c.r; col[k * 3 + 1] = c.g; col[k * 3 + 2] = c.b; uv[k * 2] = Math.pow(u, .8); uv[k * 2 + 1] = s / NS; }
  for (let i = 0; i < NR; i++) for (let s = 0; s < NS; s++) { const a = i * W + s, b = a + 1, d = a + W, e = d + 1; idx.push(a, d, b, b, d, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, std({ map: TX.arm, bumpMap: TX.armBump, bumpScale: .16, vertexColors: true, roughness: .3, metalness: .1, emissive: 0x2a0612, emissiveIntensity: .3 })); m.frustumCulled = false; m.castShadow = true; return m;
}
const krakRad = u => lerp(1.55, .16, Math.pow(u, .75)) * (1 + .06 * Math.sin(u * 40));
/* where the arm is at u (0 root, 1 tip) */
function krakArmPoint(K, A, u, t, out) {
  const e = A.e, L = KRAK_LEN * A.len, ox = A.ox, oz = A.oz, tx = -oz, tz = ox; // (ox, oz): unit vector from the head out to the arm's root
  /* free: standing up out of the water, swaying, the tip curling over */
  const sw = Math.sin(u * 2.4 + t * 1.25 + A.ph) * 2.3 * u, sw2 = Math.cos(u * 3.1 + t * .95 + A.ph * 1.7) * 1.9 * u, curl = u * u * u, lash = A.lash > 0 ? Math.sin((1 - A.lash) * Math.PI) : 0;
  const hgt = L * .9 * (u - curl * .3) * (1 - lash * .78 * u), lean = (curl * 3.6 + u * .6) + lash * L * .9 * u;
  out.set(A.bx + ox * (sw * .7 + lean) + tx * sw2, -3 + (hgt + 3) * e - (1 - e) * (4 + 9 * u), A.bz + oz * (sw * .7 + lean) + tz * sw2);
  if (A.g > 0 && A.tp) { /* gripping: up and over to the boat, then coiled round its hull */
    const T = A.tp, gx = T.x, gy = T.y, gz = T.z, rw = A.rw, a0 = Math.atan2(A.bz - gz, A.bx - gx), W = .62;
    if (u < W) { const v = u / W, cx = (A.bx + gx) / 2, cz = (A.bz + gz) / 2, ex = gx + Math.cos(a0) * rw, ez = gz + Math.sin(a0) * rw, w = 1 - v;
      _kC.set(w * w * A.bx + 2 * w * v * cx + v * v * ex, w * w * -3 + 2 * w * v * (gy + 8.5) + v * v * (gy + .6), w * w * A.bz + 2 * w * v * cz + v * v * ez); }
    else { const v = (u - W) / (1 - W), an = a0 + v * TAU * 1.35 * A.dir, rr2 = rw * (1 - v * .12); _kC.set(gx + Math.cos(an) * rr2, gy + .6 + v * 1.5 + Math.sin(v * 9) * .15, gz + Math.sin(an) * rr2); }
    out.lerp(_kC, krakSm(A.g)); }
  return out;
}
function krakArmShape(K, A, t) {
  const NR = KRAK_NR, NS = KRAK_NS, P = A.m.geometry.attributes.position, N = A.m.geometry.attributes.normal, p = P.array, nr = N.array, pts = A.pts;
  for (let i = 0; i <= NR; i++) krakArmPoint(K, A, i / NR, t, pts[i]);
  _kN.set(-A.ox, 0, -A.oz); // the underside starts out facing the head
  for (let i = 0; i <= NR; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(NR, i + 1)]; _kT.subVectors(b, a); if (_kT.lengthSq() < 1e-8) _kT.set(0, 1, 0); _kT.normalize();
    _kN.addScaledVector(_kT, -_kN.dot(_kT)); if (_kN.lengthSq() < 1e-6) _kN.set(1, 0, 0).addScaledVector(_kT, -_kT.x); _kN.normalize(); _kBi.crossVectors(_kT, _kN);
    const r = krakRad(i / NR) * A.len * (.55 + .45 * Math.min(1, A.e * 1.4)), c = pts[i];
    for (let s = 0; s <= NS; s++) { const an = s / NS * TAU, cs = Math.cos(an), sn = Math.sin(an), nx = _kN.x * cs + _kBi.x * sn, ny = _kN.y * cs + _kBi.y * sn, nz = _kN.z * cs + _kBi.z * sn, k = (i * (NS + 1) + s) * 3;
      p[k] = c.x + nx * r; p[k + 1] = c.y + ny * r; p[k + 2] = c.z + nz * r; nr[k] = nx; nr[k + 1] = ny; nr[k + 2] = nz; } }
  P.needsUpdate = true; N.needsUpdate = true;
}

var KRAK_INK = null;
function krakInkTex() { if (KRAK_INK) return KRAK_INK; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(4,2,8,1)'); g.addColorStop(.55, 'rgba(6,3,12,.92)'); g.addColorStop(.85, 'rgba(8,4,16,.5)'); g.addColorStop(1, 'rgba(8,4,16,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 108 + Math.sin(i * 2.7) * 12; x.beginPath(); x.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 14 + (i % 3) * 5, 0, TAU); x.fillStyle = 'rgba(0,0,0,.55)'; x.fill(); } // a ragged edge
  return (KRAK_INK = new THREE.CanvasTexture(c)); }
/* ---------- summoning ---------- */
function krakStats(all) { const m = RUN ? RUN.mod : {}, f = k => all ? { krakArms: 4, krakDmg: .4, krakDur: 5, krakReach: .3, krakInk: 1, krakBoss: 1 }[k] : (m[k] || 0);
  return { arms: Math.min(8, 4 + f('krakArms')), dmg: (1 + f('krakDmg')) * (m.supDmg || 1), dur: 10 + f('krakDur'), reach: 34 * (1 + f('krakReach')), ink: f('krakInk') > 0, boss: f('krakBoss') > 0 }; }
function krakSummon(x, z, all) {
  x = clamp(x, -62, 62); z = Math.max(z, landZ(x) + 26);
  const S = krakStats(all), K = Object.assign({ x, z, t: 0, st: 'omen', k: 0, blink: 2, look: 0, roar: 0 }, S); K.maxArms = S.arms; K.arms = [];
  K.head = krakHead(); K.head.position.set(x, -30, z); scene.add(K.head);
  K.shadow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: krakInkTex(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false })); K.shadow.rotation.x = -Math.PI / 2; K.shadow.position.set(x, .8, z); K.shadow.renderOrder = 1; scene.add(K.shadow);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .39, A = { i, m: krakArmMesh(), a, ox: Math.cos(a), oz: Math.sin(a), hr: rr(10, 13.5), len: rr(.95, 1.2), ph: rr(0, 6), e: 0, g: 0, st: 'wait', t: -i * .13 - R() * .2, tg: null, tp: { x: 0, y: 0, z: 0 }, rw: 2, dir: i % 2 ? 1 : -1, lash: 0, cd: rr(.2, 1.2), pts: [] };
    for (let q = 0; q <= KRAK_NR; q++) A.pts.push(new THREE.Vector3()); A.bx = x + A.ox * A.hr; A.bz = z + A.oz * A.hr; A.m.visible = false; scene.add(A.m); K.arms.push(A); }
  KRAK.list.push(K);
  try { AU.noise(3.2, 'lowpass', 110, .5, 1); AU.tone(58, 34, 2.6, .22, 'sawtooth', 1.3); AU.tone(90, 44, 1.8, .14, 'square', 1.6); } catch (e) { }
  bannerText('Release the Kraken', all || S.arms >= 8 ? 'All eight arms are hunting' : 'Something vast is coming up');
  return K;
}
ARS_SUP.krak = (x, z) => { krakSummon(x, z, false); };
function krakFree(A) { if (A.tg) { if (A.tg.krak === A) A.tg.krak = null; A.tg.krakN = Math.max(0, (A.tg.krakN || 1) - 1); A.tg = null; } }
function krakRemove(K) { for (const A of K.arms) { krakFree(A); scene.remove(A.m); A.m.geometry.dispose(); } scene.remove(K.head); scene.remove(K.shadow); if (K.inkM) scene.remove(K.inkM); const i = KRAK.list.indexOf(K); if (i >= 0) KRAK.list.splice(i, 1); }
function krakClear() { for (const K of KRAK.list.slice()) krakRemove(K); }
function krakSpeed(b) { if (b.krak) return 0; for (const K of KRAK.list) if (K.ink && K.st === 'hunt' && Math.hypot(b.x - K.x, b.z - K.z) < K.reach) return .5; return 1; }
/* a held boat is lifted clear of the water, tipped and shaken (called from the boat's own update, after it has posed itself) */
function krakPose(b, t) { const A = b.krak; if (!A) return; const g = krakSm(A.g), big = b.T.ship || b.T.boss; b.g.position.y += g * (big ? .5 : 3.4) + Math.sin(t * 7 + A.ph) * .12 * g;
  b.g.rotation.z += (Math.sin(t * 8.5 + A.ph) * (big ? .04 : .16) + (big ? .06 : .3) * A.dir) * g; b.g.rotation.x += (big ? .03 : .28) * g; }
function krakTarget(K, A) {
  let best = null, bs = 1e9; for (const b of boats) { if (b.dead || b.state !== 'go' && b.state !== 'retreat' || b.mael) continue; const big = b.T.boss || b.T.ship; if ((b.krakN || 0) >= (big ? 2 : 1)) continue;
    const d = Math.hypot(b.x - K.x, b.z - K.z); if (d > K.reach || b.z < landZ(b.x) + 5) continue; const sc = (b.z - landZ(b.x)) - (b.T.boss ? 40 : 0) + d * .3; if (sc < bs) { bs = sc; best = b; } }
  return best;
}
function krakTick(dt, t) {
  if (!KRAK.list.length) return;
  if (!RUN || (GAME.state !== 'wave' && GAME.state !== 'paused' && GAME.state !== 'cleared')) { krakClear(); return; }
  if (!dt) return;
  /* after dark the Kraken glows from within, so it can be followed against a black sea */
  { const nt = typeof isNight === 'function' && isNight(), gi = nt ? .75 + Math.sin(t * 2.2) * .2 : .3; for (const K of KRAK.list) { if (K.nt === nt && !nt) continue; K.nt = nt; const ms = K.glowM || (K.glowM = (() => { const s = new Set(); K.head.traverse(o => { if (o.isMesh && o.material.emissive && o.material.emissive.getHex() === 0x2a0612) s.add(o.material); }); return s; })());
    for (const A of K.arms) if (A.m && A.m.material.emissive) ms.add(A.m.material); for (const m of ms) { m.emissive.setHex(nt ? 0x1a9aa8 : 0x2a0612); m.emissiveIntensity = gi; } } }
  for (let ki = KRAK.list.length - 1; ki >= 0; ki--) { const K = KRAK.list[ki]; K.t += dt; const H = K.head, U = H.userData;
    if (K.st === 'omen' && K.t > 1.6) { K.st = 'rise'; K.t = 0; CAM.shake = Math.max(CAM.shake, 1.1); megaFX(K.x, K.z, 2.4, true); try { AU.boom(1.4); AU.noise(1.6, 'bandpass', 700, .3, .6); } catch (e) { } }
    else if (K.st === 'rise' && K.t > 1.5) { K.st = 'hunt'; K.t = 0; }
    else if (K.st === 'hunt' && (K.t > K.dur || GAME.state === 'cleared')) { K.st = 'leave'; K.t = 0; for (const A of K.arms) krakFree(A); try { AU.noise(2.2, 'lowpass', 160, .35, 1); } catch (e) { } }
    else if (K.st === 'leave' && K.t > 2.6) { waterSplash(K.x, K.z, 2.5); krakRemove(K); continue; }
    const up = K.st === 'omen' ? 0 : K.st === 'rise' ? krakSm(K.t / 1.5) : K.st === 'hunt' ? 1 : 1 - krakSm(K.t / 2.2); K.k = up;
    /* the dark shape under the water, and (with the upgrade) the ink */
    const sh = K.st === 'omen' ? krakSm(K.t / 1.5) : K.st === 'leave' ? 1 - krakSm(K.t / 2.4) : 1; K.shadow.scale.setScalar((K.ink ? K.reach : 15) * (.4 + .6 * sh)); K.shadow.material.opacity = (K.ink ? .5 : .42) * sh; K.shadow.rotation.z = t * .08;
    /* the head: comes up streaming water, bobs, turns to look at what it is holding, blinks */
    H.position.set(K.x, lerp(-30, -.5, up) + Math.sin(t * 1.1) * .5 * up, K.z); let lk = 0, ln = 0; for (const A of K.arms) if (A.tg) { lk += Math.atan2(A.tg.x - K.x, -(A.tg.z - K.z)); ln++; }
    K.look = lerp(K.look, ln ? clamp(lk / ln, -.8, .8) : Math.sin(t * .4) * .25, Math.min(1, dt * 1.5)); H.rotation.y = -K.look; U.tilt.rotation.x = .38 + Math.sin(t * .9) * .04; U.tilt.rotation.z = Math.sin(t * .7) * .05;
    U.mantle.scale.set(1 + Math.sin(t * 2.2) * .025, 1 - Math.sin(t * 2.2) * .02, 1 + Math.sin(t * 2.2) * .025); // it breathes
    for (const s of [-1, 1]) U['fin' + s].rotation.z = s * Math.sin(t * 1.8) * .22;
    { const gape = ln ? .32 + Math.abs(Math.sin(t * 6)) * .3 : .1 + Math.sin(t * 1.3) * .06; K.gape = lerp(K.gape || 0, gape, Math.min(1, dt * 6)); U.beak.bu.rotation.x = -K.gape; U.beak.bl.rotation.x = K.gape * .8; for (const E of U.eyes) E.brow.position.y = 1.55 - (ln ? .28 : 0); }
    K.blink -= dt; if (K.blink < -.16) K.blink = rr(1.8, 4.5); const bl = K.blink < 0 ? Math.sin(-K.blink / .16 * Math.PI) : 0; for (const E of U.eyes) { const sy = 1 - bl * .92; E.ball.scale.y = sy; E.iris.scale.y = sy; E.glint.visible = bl < .4; E.pup.scale.y = (.3 + (ln ? -.12 : .05) + Math.sin(t * 1.7) * .03) * sy; }
    if (up > .05 && up < 1 && R() < dt * 60) { const a = R() * TAU, r = rr(3, 9); FX.add(K.x + Math.cos(a) * r, .4, K.z + Math.sin(a) * r, Math.cos(a) * rr(2, 6), rr(5, 13), Math.sin(a) * rr(2, 6), rr(.6, 1.2), .6, 2.4, .95, .98, 1, .8, .5, 14); }
    if (K.st === 'omen' && R() < dt * 50) { const a = R() * TAU, r = rr(0, 11) * sh; FX.add(K.x + Math.cos(a) * r, .2, K.z + Math.sin(a) * r, 0, rr(1, 3.5), 0, rr(.5, 1), .3, 1.1, .92, .97, 1, .75, .4, 0); }
    if (K.st === 'hunt') { K.roar -= dt; if (K.roar <= 0) { K.roar = rr(3.5, 6); try { AU.tone(70, 38, 1.4, .12, 'sawtooth'); } catch (e) { } } }
    /* the arms */
    let holding = 0; for (const A of K.arms) if (A.tg) holding++;
    for (const A of K.arms) { A.t += dt; if (A.lash > 0) A.lash -= dt * 1.4;
      if (K.st === 'omen') { A.e = 0; A.m.visible = false; continue; } A.m.visible = true;
      if (K.st === 'leave') { A.e = Math.max(0, A.e - dt * .9); A.g = Math.max(0, A.g - dt * 2.5); krakArmShape(K, A, t); continue; }
      const b = A.tg;
      if (A.st === 'wait') { if (A.t > 0) { A.st = 'up'; A.t = 0; waterSplash(A.bx, A.bz, 1.1); } }
      else if (A.st === 'up') { A.e = Math.min(1, A.e + dt * 1.5); if (A.e >= 1) { A.st = 'idle'; A.cd = rr(.1, .9); } }
      else if (A.st === 'idle') { A.cd -= dt;
        if (K.st === 'hunt' && A.cd <= 0) { if (holding < K.maxArms) { const tg = krakTarget(K, A); if (tg) { A.tg = tg; tg.krakN = (tg.krakN || 0) + 1; holding++; A.st = 'dive'; A.t = 0; } else A.cd = .35; } else A.cd = .4;
          if (!A.tg && R() < .07 && A.lash <= 0) { A.lash = 1; setTimeout(() => { if (KRAK.list.includes(K) && GAME.state === 'wave') waterSplash(A.bx + A.ox * 12, A.bz + A.oz * 12, 1.3); }, 420); } } } // a free arm lashes the water
      else if (A.st === 'dive') { A.e = Math.max(0, A.e - dt * 2.6); if (!b || b.dead || b.state === 'sink') { krakFree(A); A.st = 'home'; }
        else if (A.e <= 0) { /* comes up beside the boat, on the side nearer the head, and the boat is caught */
          const dx = K.x - b.x, dz = K.z - b.z, d = Math.hypot(dx, dz) || 1, off = (b.r || 2) * .7 + 3.5; A.bx = b.x + dx / d * off; A.bz = b.z + dz / d * off; A.ox = -dx / d; A.oz = -dz / d; A.rw = Math.max(1.5, Math.min(b.T.beam * BOAT_S * .62, 5.5));
          if (!b.krak) { b.krak = A; b.krakX = b.x; b.krakZ = b.z; } A.st = 'grab'; A.t = 0; waterSplash(A.bx, A.bz, 1.4); try { AU.noise(.5, 'bandpass', 500, .25, .8); } catch (e) { } } }
      else if (A.st === 'grab' || A.st === 'crush') { A.e = Math.min(1, A.e + dt * 2.4); if (A.e > .55) A.g = Math.min(1, A.g + dt * 2.2);
        if (!b || b.dead || b.state === 'sink') { A.st = 'drag'; A.t = 0; }
        else { b.vx = 0; b.vz = 0; if (b.krakX != null) { b.x = b.krakX; b.z = b.krakZ; }
          A.tp.x = b.g.position.x; A.tp.y = b.g.position.y + (b.T.ship ? 1.6 : .5); A.tp.z = b.g.position.z;
          if (A.g >= 1) { A.st = 'crush'; const big = b.T.boss || b.T.ship; A.dps = (A.dps || 0) + dt;
            if (A.dps >= .25) { A.dps = 0; if (big && K.boss && b.hp < b.maxhp * .5) { b.damage(1e9, 'kraken'); floatText(b.x, 6, b.z, 'DRAGGED UNDER', '#ff8ab0'); }
              else b.damage(b.maxhp * (big ? .014 : .16) * K.dmg / (b.T.boss ? (RUN.mod.bossDmg || 1) : 1), 'kraken');
              if (R() < .5) FX.add(b.x + rr(-1.5, 1.5), b.g.position.y + 1, b.z + rr(-1.5, 1.5), rr(-3, 3), rr(2, 6), rr(-3, 3), rr(.4, .8), .2, .25, .35, .25, .18, 1, 0, 14); } } } }
      else if (A.st === 'drag') { /* the wreck goes down and the arm goes with it */
        if (b && !b.dead) { A.tp.x = b.g.position.x; A.tp.y = b.g.position.y; A.tp.z = b.g.position.z; b.g.position.y -= dt * 2.2; }
        A.e = Math.max(0, A.e - dt * 1.3); if (A.e <= 0 || A.t > 1.4) { krakFree(A); A.g = 0; A.st = 'home'; waterSplash(A.bx, A.bz, 1.2); } }
      if (A.st === 'home') { A.e = 0; A.g = 0; A.ox = Math.cos(A.a); A.oz = Math.sin(A.a); A.bx = K.x + A.ox * A.hr; A.bz = K.z + A.oz * A.hr; A.st = 'up'; A.t = 0; }
      krakArmShape(K, A, t); }
  }
}
function krakDev(sel, num, row) {
  return '<h3>V4 · Kraken</h3>' + row('Summon', '<button class="btn2" data-krak="base" style="margin:2px;border-color:#c0527a">🦑 Kraken (as you own it)</button><button class="btn2" data-krak="all" style="margin:2px;border-color:#c0527a">🦑 With every upgrade</button><button class="btn2" data-krak="off" style="margin:2px">Send it away</button>')
    + row('Skill tree', '<button class="btn2" data-krak="grant" style="margin:2px">Give me the Kraken call-in this run</button>')
    + row('Where', '<span class="note">It comes up in the middle of the lanes. In a normal run you unlock it at the end of the Support branch and place it yourself.</span>');
}
function krakDevWire(e) {
  e.querySelectorAll('[data-krak]').forEach(b => b.onclick = () => { const k = b.dataset.krak;
    if (GAME.state === 'paused' && typeof togglePause === 'function') togglePause();
    if (GAME.state !== 'wave') { bannerText('Start a wave first', 'The Kraken only comes during a wave'); return; }
    if (k === 'off') { for (const K of KRAK.list) if (K.st !== 'leave') { K.st = 'leave'; K.t = 0; for (const A of K.arms) krakFree(A); } }
    else if (k === 'grant') { RUN.mod.supKrakU = 1; RUN.supLeft = RUN.supLeft || {}; RUN.supLeft.krak = Math.max(RUN.supLeft.krak || 0, 3); renderSupBar(); bannerText('Kraken call-in ready', '3 uses this wave'); }
    else { let x = 8, z = 95, n = 0; for (const o of boats) if (!o.dead && o.state === 'go' && o.z < 200) { x += o.x; z += o.z; n++; } if (n) { x = (x - 8) / n; z = (z - 95) / n; } krakSummon(x, z, k === 'all'); } });
}
Object.assign(window.REFORT, { KRAK, krakSummon, krakClear, krakStats, krakTick });
