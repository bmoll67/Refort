// ================= V4 (dev): the statesman's head, remodelled =================
/* An original character: an elderly American statesman, not a likeness of anyone. A properly proportioned head built on a fine grid
   (extra rows through the face), with a real nose, lips that part when he speaks, lidded eyes, ears, and side-parted straw-blond hair
   going grey at the temples. Painted skin with soft colour and fine lines instead of the cartoon blotches. */
const UH = { HS: .125, mouthY: -.452, mouthW: .23 };
const uhS = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
function uhAt(x, y, z, jaw = 0, out) {
  const g = (cx, cy, cz, s) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2) / (s * s));
  const f = z > 0 ? uhS(0, .35, z) : 0, gx = (cx, cy, sx, sy) => f ? f * Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2)) : 0;
  let r = 1;
  r += .05 * g(0, .3, -.8, .75); // fuller at the back of the skull
  r += .02 * gx(0, .5, .5, .25); // forehead
  r += .04 * (gx(.3, .215, .2, .06) + gx(-.3, .215, .2, .06)) + .02 * gx(0, .2, .1, .07); // brow ridge
  r -= .085 * (gx(.3, .09, .15, .085) + gx(-.3, .09, .15, .085)); // eye sockets
  r += .04 * (g(.62, -.1, .62, .24) + g(-.62, -.1, .62, .24)); // cheekbones
  r -= .025 * (g(.8, .3, .35, .25) + g(-.8, .3, .35, .25)); // temples
  { const win = uhS(.24, .12, y) * uhS(-.285, -.21, y), nb = clamp((.16 - y) / .36, 0, 1); // nose: a bridge that grows to the tip
    r += f * win * (.035 + .14 * nb * nb) * Math.exp(-(x * x) / ((.05 + .035 * nb) ** 2));
    r += .075 * gx(0, -.185, .085, .065) + .045 * (gx(.095, -.215, .045, .04) + gx(-.095, -.215, .045, .04)); // tip and wings
    r -= .02 * (gx(.14, -.12, .05, .1) + gx(-.14, -.12, .05, .1)); } // the fall from the nose to the cheek
  r += .03 * gx(0, -.44, .3, .15); // muzzle
  r -= .012 * gx(0, -.335, .028, .05); // philtrum
  r += .03 * gx(0, -.41, .15, .032) + .012 * (gx(.07, -.4, .06, .03) + gx(-.07, -.4, .06, .03)); // upper lip
  r += .036 * gx(0, -.497, .13, .034); // lower lip
  r -= .016 * (gx(.215, -.452, .03, .03) + gx(-.215, -.452, .03, .03)); // corners
  r -= .022 * gx(0, -.585, .15, .04); // crease under the lip
  r += .065 * gx(0, -.72, .17, .12); // chin
  r += .022 * (g(.44, -.62, .58, .2) + g(-.44, -.62, .58, .2)); // the start of jowls
  r += .05 * (g(.7, -.52, .2, .22) + g(-.7, -.52, .2, .22)); // the angle of the jaw
  r += .05 * g(0, -.95, .25, .3); // soft under the chin
  if (f) for (const s of [-1, 1]) { const ax = s * .15, ay = -.2, bx = s * .27, by = -.5, t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1), d = Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)); r -= f * .018 * Math.exp(-(d * d) / .0009); } // nose-to-mouth folds
  let X = x * .77 * r, Y = y * r, Z = z * .93 * r;
  if (y < -.15) X *= 1 - .17 * uhS(.1, .8, -y); // the jaw is a little narrower than the cheekbones
  if (y < -.66) { const k = uhS(.66, 1, -y); Y = Y * (1 - .34 * k); Z *= 1 - .42 * k * (z > 0 ? 1 : .3); X *= 1 - .25 * k; } // tuck the underside of the jaw up and back toward the neck
  if (z < 0) Z *= 1.08;
  if (jaw && y < UH.mouthY && z > -.3) { const w = uhS(0, .09, UH.mouthY - y) * uhS(-.3, .3, z) * (1 - .5 * uhS(.75, 1, -y)); Y -= jaw * .105 * w; Z -= jaw * .03 * w; }
  return (out || new THREE.Vector3()).set(X * UH.HS, Y * UH.HS * 1.12, Z * UH.HS);
}
/* a lat-long grid with its own list of polar angles, so rows can be packed where the detail is. keep(x,y,z,row) drops quads */
function uhGrid(NU, th, fn, keep) {
  const P = [], UV = [], I = [], v = new THREE.Vector3(), NV = th.length;
  for (let j = 0; j < NV; j++) for (let i = 0; i <= NU; i++) { const ph = (i / NU - .5) * TAU, st = Math.sin(th[j]), x = Math.sin(ph) * st, y = Math.cos(th[j]), z = Math.cos(ph) * st; fn(x, y, z, v, j); P.push(v.x, v.y, v.z); UV.push(i / NU, 1 - th[j] / Math.PI); }
  for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) { const ph = ((i + .5) / NU - .5) * TAU, tm = (th[j] + th[j + 1]) / 2, st = Math.sin(tm); if (keep && !keep(Math.sin(ph) * st, Math.cos(tm), Math.cos(ph) * st, j)) continue;
    const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function uhSkinTex() {
  const W = 2048, H = 1024, P = (x, y) => { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)); return [(.5 + Math.atan2(x, z) / TAU) * W, Math.acos(clamp(y, -1, 1)) / Math.PI * H]; };
  const path = (c, pts) => { c.beginPath(); pts.forEach((p, i) => { const q = P(p[0], p[1]); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); };
  const soft = (c, x, y, rx, ry, col) => { const [px, py] = P(x, y), R0 = Math.max(rx, ry) * W / TAU; const gr = c.createRadialGradient(0, 0, 0, 0, 0, R0); gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.save(); c.translate(px, py); c.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry) * 1.25); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, R0, 0, TAU); c.fill(); c.restore(); };
  const lines = (c) => { const L = pts => { path(c, pts); c.stroke(); };
    for (let k = 0; k < 3; k++) { const y = .5 - k * .075; L([[-.34 + k * .03, y - .01], [-.17, y + .012], [0, y + .004], [.17, y + .014], [.34 - k * .03, y - .008]]); } // forehead
    for (const s of [-1, 1]) { L([[s * .035, .3], [s * .045, .23], [s * .035, .17]]); for (let k = -1; k <= 1; k++) L([[s * .47, .09 + k * .012], [s * .54, .09 + k * .04], [s * .6, .08 + k * .075]]); // frown lines, crow's feet
      L([[s * .19, .005], [s * .25, -.02], [s * .32, -.03], [s * .39, -.02], [s * .44, .0]]); L([[s * .16, -.2], [s * .23, -.33], [s * .27, -.5]]); L([[s * .24, -.5], [s * .26, -.58], [s * .24, -.66]]); } }
  const col = tex(W, H, c => {
    c.fillStyle = '#c79a80'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) { c.fillStyle = `rgba(${R() < .5 ? '150,85,65' : '255,232,214'},${R() * .045})`; c.fillRect(R() * W, R() * H, rr(1, 3), rr(1, 3)); }
    for (let i = 0; i < 160; i++) { const x = R() * W, y = R() * H, r0 = rr(20, 70), gr = c.createRadialGradient(x, y, 0, x, y, r0); gr.addColorStop(0, R() < .5 ? 'rgba(196,128,104,.1)' : 'rgba(236,196,170,.1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(x - r0, y - r0, r0 * 2, r0 * 2); }
    for (const s of [-1, 1]) { soft(c, s * .5, -.2, .3, .2, 'rgba(205,110,95,.22)'); soft(c, s * .3, .08, .17, .09, 'rgba(120,70,70,.2)'); soft(c, s * .3, .0, .15, .05, 'rgba(140,90,95,.16)'); soft(c, s * .97, .0, .2, .3, 'rgba(205,120,100,.2)'); }
    soft(c, 0, -.17, .12, .1, 'rgba(210,105,90,.22)'); soft(c, 0, -.75, .25, .15, 'rgba(200,120,100,.12)'); soft(c, 0, .55, .5, .25, 'rgba(240,205,180,.14)');
    for (let i = 0; i < 16; i++) soft(c, rr(-.6, .6), rr(.3, .75), rr(.01, .025), rr(.01, .02), `rgba(150,95,60,${rr(.1, .22)})`); // a few age spots
    c.strokeStyle = 'rgba(120,65,50,.14)'; c.lineWidth = 2; c.lineCap = 'round'; lines(c);
    /* lips */
    const m = UH.mouthY, w = UH.mouthW; c.save(); c.filter = 'blur(2px)';
    c.fillStyle = '#b3766c'; path(c, [[-w, m], [-w * .6, m + .03], [-.045, m + .058], [0, m + .046], [.045, m + .058], [w * .6, m + .03], [w, m], [w * .5, m - .004], [0, m - .004], [-w * .5, m - .004]]); c.closePath(); c.fill();
    c.fillStyle = '#bd7d72'; path(c, [[-w, m], [-w * .5, m - .004], [0, m - .004], [w * .5, m - .004], [w, m], [w * .62, m - .06], [.07, m - .085], [-.07, m - .085], [-w * .62, m - .06]]); c.closePath(); c.fill();
    c.restore(); soft(c, 0, m - .05, .07, .02, 'rgba(235,170,160,.3)'); c.strokeStyle = 'rgba(80,35,35,.55)'; c.lineWidth = 2; path(c, [[-w, m], [-w * .5, m - .003], [0, m - .002], [w * .5, m - .003], [w, m]]); c.stroke();
    /* eyebrows: sandy, going grey, fine hairs laid outward */
    for (const s of [-1, 1]) for (let i = 0; i < 230; i++) { const u = R(), x = s * (.13 + u * .34), y = .21 + Math.sin(u * 2.4) * .035 + rr(-.022, .022) * (1 - u * .5), a = s * rr(.1, .5); const [px, py] = P(x, y); c.strokeStyle = R() < .45 ? `rgba(215,205,180,${rr(.5, .9)})` : `rgba(150,120,75,${rr(.4, .8)})`; c.lineWidth = rr(1, 1.8); c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * s * rr(10, 20), py - Math.sin(a) * rr(3, 9)); c.stroke(); }
    /* a clean-shaven shadow on the lip and jaw */
    soft(c, 0, -.62, .42, .25, 'rgba(120,100,95,.1)');
  });
  const bump = tex(W, H, c => { c.fillStyle = '#808080'; c.fillRect(0, 0, W, H); for (let i = 0; i < 40000; i++) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)'; c.fillRect(R() * W, R() * H, 1.6, 1.6); }
    c.filter = 'blur(1.5px)'; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 3.4; c.lineCap = 'round'; lines(c); c.filter = 'none'; });
  for (const t of [col, bump]) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); t.anisotropy = 8; }
  return { col, bump };
}
function usHeadHD(g, U) {
  const head = new THREE.Group(); head.position.set(0, 1.612, .012); head.scale.setScalar(1.22); g.add(head); U.head = head;
  const sk = uhSkinTex(), skin = new THREE.MeshStandardMaterial({ map: sk.col, bumpMap: sk.bump, bumpScale: .0006, roughness: .58 }), skinP = new THREE.MeshStandardMaterial({ color: 0xc4967c, roughness: .6 });
  /* rows: even over the skull, packed through the face, with two rows a hair apart at the mouth line so the lips can part */
  const th = [], m = Math.acos(UH.mouthY); for (let j = 0; j <= 44; j++) th.push(j / 44 * 1.2); for (let j = 1; j <= 70; j++) th.push(1.2 + j / 70 * 1.15); for (let j = 1; j <= 22; j++) th.push(2.35 + j / 22 * (Math.PI - 2.35));
  let mi = 0; for (let j = 0; j < th.length; j++) if (Math.abs(th[j] - m) < Math.abs(th[mi] - m)) mi = j; th[mi] = m - .0025; th.splice(mi + 1, 0, m + .0025);
  const NU = 200, inMouth = (x, z) => z > 0 && Math.abs(Math.atan2(x, z)) < UH.mouthW * 1.02;
  const hg = uhGrid(NU, th, (x, y, z, v, j) => uhAt(x, j <= mi ? Math.max(y, UH.mouthY + .0001) : y, z, 0, v), (x, y, z, j) => !(j === mi && inMouth(x, z)));
  /* the jaw: a second set of positions with the mouth open, blended in as he talks */
  const p0 = Float32Array.from(hg.attributes.position.array), p1 = new Float32Array(p0.length), v = new THREE.Vector3(), moved = [];
  for (let j = 0, k = 0; j < th.length; j++) for (let i = 0; i <= NU; i++, k++) { const ph = (i / NU - .5) * TAU, st = Math.sin(th[j]), x = Math.sin(ph) * st, y = Math.cos(th[j]), z = Math.cos(ph) * st; if (j <= mi) { p1[k * 3] = p0[k * 3]; p1[k * 3 + 1] = p0[k * 3 + 1]; p1[k * 3 + 2] = p0[k * 3 + 2]; continue; }
    uhAt(x, Math.min(y, UH.mouthY - .0001), z, 1, v); const tap = inMouth(x, z) ? Math.pow(Math.cos(Math.atan2(x, z) / (UH.mouthW * 1.02) * Math.PI / 2), .6) : 0, b = uhAt(x, Math.min(y, UH.mouthY - .0001), z, 0); // the corners stay shut
    const wy = y > UH.mouthY - .12 ? lerp(tap, 1, uhS(0, .12, UH.mouthY - y)) : 1; v.lerpVectors(b, v, wy); p1[k * 3] = v.x; p1[k * 3 + 1] = v.y; p1[k * 3 + 2] = v.z; if (Math.abs(v.y - p0[k * 3 + 1]) > 1e-6 || Math.abs(v.z - p0[k * 3 + 2]) > 1e-6) moved.push(k); }
  const hm = new THREE.Mesh(hg, skin); head.add(hm);
  /* inside the mouth */
  const mc = uhAt(0, UH.mouthY, Math.sqrt(1 - UH.mouthY ** 2)), mouth = new THREE.Group(); mouth.position.set(0, mc.y, mc.z - .02); head.add(mouth); U.mouth = mouth;
  const cav = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({ color: 0x2a0a0c, side: THREE.BackSide })); cav.scale.set(.028, .014, .016); cav.position.set(0, -.005, -.012); mouth.add(cav);
  const toothM = new THREE.MeshStandardMaterial({ color: 0xf2ecdc, roughness: .25 }), row = (y, n, w, h) => { const t = new THREE.Group(); t.position.y = y; mouth.add(t); for (let k = -n; k <= n; k++) { const a = k * .2; mesh(new THREE.BoxGeometry(w, h, .004, 1, 1, 1), toothM, Math.sin(a) * .022, 0, Math.cos(a) * .022 - .018, 1 - Math.abs(k) * .04, 1 - Math.abs(k) * .05, 1, 0, a, 0, t); } return t; };
  const up = row(.003, 4, .005, .008), lo = row(-.011, 4, .0043, .0065), tongue = mesh(new THREE.SphereGeometry(1, 20, 12), new THREE.MeshStandardMaterial({ color: 0xb8565c, roughness: .5 }), 0, -.014, -.012, .015, .005, .014, 0, 0, 0, mouth);
  /* eyes: a ball in each socket behind an upper lid that blinks and a lower lid, with a dark lash line */
  const irisT = tex(256, 256, c => { c.fillStyle = '#f3efe8'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { c.strokeStyle = `rgba(190,90,80,${rr(.05, .14)})`; c.lineWidth = 1; c.beginPath(); const a = R() * TAU; c.moveTo(128 + Math.cos(a) * 60, 128 + Math.sin(a) * 60); c.lineTo(128 + Math.cos(a + rr(-.3, .3)) * 128, 128 + Math.sin(a) * 128); c.stroke(); }
    const g2 = c.createRadialGradient(128, 128, 3, 128, 128, 40); g2.addColorStop(0, '#080808'); g2.addColorStop(.24, '#080808'); g2.addColorStop(.29, '#4a6a8a'); g2.addColorStop(.8, '#7a9ab8'); g2.addColorStop(.94, '#3a5068'); g2.addColorStop(1, 'rgba(58,80,104,0)'); c.fillStyle = g2; c.beginPath(); c.arc(128, 128, 40, 0, TAU); c.fill();
    for (let i = 0; i < 60; i++) { const a = R() * TAU; c.strokeStyle = `rgba(210,225,240,${rr(.1, .3)})`; c.beginPath(); c.moveTo(128 + Math.cos(a) * 13, 128 + Math.sin(a) * 13); c.lineTo(128 + Math.cos(a) * 35, 128 + Math.sin(a) * 35); c.stroke(); } c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(116, 114, 5, 0, TAU); c.fill(); });
  const eyeM = new THREE.MeshStandardMaterial({ map: irisT, roughness: .08 }), lash = new THREE.MeshStandardMaterial({ color: 0x4a3626, roughness: .8 }); U.lids = []; const lidsHD = [];
  for (const s of [-1, 1]) { const d = new THREE.Vector3(s * .3, .09, 0); d.z = Math.sqrt(1 - d.x * d.x - d.y * d.y); const p = uhAt(d.x, d.y, d.z), er = .0146, eye = new THREE.Group(); eye.position.copy(p).add(new THREE.Vector3(0, 0, -.0105)); head.add(eye);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(er, 32, 24), eyeM); ball.rotation.y = -Math.PI / 2 + s * .05; ball.rotation.z = .1; eye.add(ball);
    const lid = new THREE.Group(); eye.add(lid); const ls = new THREE.Mesh(new THREE.SphereGeometry(er * 1.09, 28, 14, 0, TAU, 0, Math.PI * .5), skinP); ls.rotation.x = -.02; lid.add(ls);
    const ll = new THREE.Mesh(new THREE.TorusGeometry(er * 1.09, .0007, 5, 28, Math.PI), lash); ll.rotation.x = Math.PI / 2; ll.rotation.z = 0; ll.position.y = 0; lid.add(ll); lidsHD.push(lid);
    const lo2 = new THREE.Mesh(new THREE.SphereGeometry(er * 1.08, 28, 10, 0, TAU, Math.PI * .7, Math.PI * .3), skinP); lo2.rotation.x = .22; eye.add(lo2);
    mesh(new THREE.SphereGeometry(1, 18, 12), skinP, 0, -er * 1.25, er * .25, er * 1.15, er * .36, er * .55, .3, 0, 0, eye); // a soft bag
  }
  /* ears */
  for (const s of [-1, 1]) { const ear = new THREE.Group(), ep = uhAt(s * .995, -.02, -.1); ear.position.copy(ep); ear.rotation.set(0, s * .12, s * -.06); ear.scale.setScalar(.85); head.add(ear);
    mesh(new THREE.SphereGeometry(.5, 22, 16), skinP, s * .004, 0, 0, .013, .066, .036, 0, 0, 0, ear); mesh(new THREE.SphereGeometry(.5, 14, 10), skinP, s * .005, -.03, .004, .014, .022, .018, 0, 0, 0, ear);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.021, .0042, 8, 22, Math.PI * 1.4), skinP); rim.rotation.set(0, s * Math.PI / 2, -1.15); rim.position.set(s * .007, .006, 0); ear.add(rim);
    mesh(new THREE.SphereGeometry(.5, 12, 8), new THREE.MeshStandardMaterial({ color: 0xa86a58, roughness: .7 }), s * .009, .002, .004, .006, .03, .016, 0, 0, 0, ear); }
  /* hair: side-parted on his left, brushed across and back, full on top, short at the sides, grey at the temples */
  const hairT = tex(1024, 512, c => { c.fillStyle = '#cdb47c'; c.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 5200; i++) { const x = R() * 1024, y = R() * 512, l = rr(30, 150), tm = Math.min(Math.abs(x - 256), Math.abs(x - 768)) < 110 && y > 200; c.strokeStyle = R() < (tm ? .75 : .4) ? `rgba(240,236,222,${rr(.25, .7)})` : R() < .5 ? `rgba(232,208,140,${rr(.2, .55)})` : `rgba(140,108,56,${rr(.15, .4)})`; c.lineWidth = rr(.7, 2.2); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + rr(-10, 10) + 14, y + l * .3, x + rr(-10, 10) + 22, y + l * .7, x + rr(-8, 8) + 26, y + l); c.stroke(); } });
  hairT.wrapS = THREE.RepeatWrapping; hairT.anisotropy = 8;
  const hairB = tex(512, 256, c => { c.fillStyle = '#808080'; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 2600; i++) { const x = R() * 512, y = R() * 256, l = rr(20, 90); c.strokeStyle = R() < .5 ? `rgba(255,255,255,${rr(.2, .5)})` : `rgba(0,0,0,${rr(.2, .5)})`; c.lineWidth = rr(.8, 2); c.beginPath(); c.moveTo(x, y); c.lineTo(x + rr(4, 14), y + l); c.stroke(); } }); hairB.wrapS = THREE.RepeatWrapping;
  const hairM = new THREE.MeshStandardMaterial({ map: hairT, bumpMap: hairB, bumpScale: .0025, roughness: .5, side: THREE.DoubleSide });
  const edgePts = [[0, .43], [.3, .45], [.62, .52], [.9, .44], [1.08, .16], [1.2, -.06], [1.42, -.12], [1.52, .1], [1.68, .13], [1.86, -.05], [2.1, -.4], [2.6, -.55], [3.15, -.58]];
  const edge = a => { a = Math.abs(a); for (let i = 1; i < edgePts.length; i++) if (a <= edgePts[i][0]) { const [a0, e0] = edgePts[i - 1], [a1, e1] = edgePts[i]; return lerp(e0, e1, uhS(a0, a1, a)); } return -.58; };
  const hth = []; for (let j = 0; j <= 110; j++) hth.push(.001 + j / 110 * 2.25);
  const hgeo = uhGrid(200, hth, (x, y, z, v) => { const a = Math.atan2(x, z), e = edge(a) + .008 * Math.sin(a * 41) + .006 * Math.sin(a * 17 + 1);
    if (y < e) { const st = Math.sqrt(Math.max(1e-6, 1 - e * e)); x = Math.sin(a) * st; z = Math.cos(a) * st; y = e; } const d = y - e;
    let lift = 1.05 + .085 * uhS(.05, .95, y) + .05 * Math.exp(-((x + .12) ** 2 + (y - .62) ** 2 + (z - .62) ** 2) / .14) + .014 * Math.sin(a * 13 + y * 7) * uhS(0, .5, y) + .007 * Math.sin(a * 31 - y * 11);
    lift -= .035 * Math.exp(-((x - .4) ** 2) / .003) * uhS(-.2, .5, z) * uhS(.3, .7, y); // the parting
    lift = 1.003 + (lift - 1.003) * uhS(0, .13, d); uhAt(x, y, z, 0, v); v.multiplyScalar(lift); v.y += .004 * uhS(.3, 1, y); });
  const hairMesh = new THREE.Mesh(hgeo, hairM); const wig = new THREE.Group(); wig.add(hairMesh); head.add(wig); U.wig = wig;
  /* handles the old pose code expects, and the new talking animation */
  U.lips = new THREE.Object3D(); U.teethL = new THREE.Object3D(); U.teethU = up; U.tongue = new THREE.Object3D();
  const pos = hg.attributes.position; let jawNow = -1;
  U.hdTick = (t, talk) => { const sp = Math.max(0, Math.sin(t * 7.3)) * (.55 + .45 * Math.sin(t * 2.9 + 1)), jaw = clamp((.12 + .75 * sp) * talk + (U.pose === 'win' ? .25 : 0), 0, 1);
    if (Math.abs(jaw - jawNow) > .004) { jawNow = jaw; const a = pos.array; for (const k of moved) { const i = k * 3; a[i] = p0[i] + (p1[i] - p0[i]) * jaw; a[i + 1] = p0[i + 1] + (p1[i + 1] - p0[i + 1]) * jaw; a[i + 2] = p0[i + 2] + (p1[i + 2] - p0[i + 2]) * jaw; } pos.needsUpdate = true;
      lo.position.y = -.011 - jaw * .0125; tongue.position.y = -.015 - jaw * .011; cav.scale.y = .01 + jaw * .012; cav.position.y = -.004 - jaw * .007; }
    const bl = (t % 4.3) < .13 ? 1 : (t % 7.1) < .1 ? 1 : 0; for (const l of lidsHD) l.rotation.x = lerp(l.rotation.x, bl ? .95 : -.5 + (U.pose === 'lose' ? .25 : 0), .5); };
  U.hdTick(0, 0);
}
