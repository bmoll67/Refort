/* ================= The pet dragon: boats as real, solid things =================
   Most of the time a boat follows its steering. The moment something throws it about (the dragon's claws, another boat landing on it, a big
   wave) it becomes a rigid body: it has mass, spin and momentum, floats on ten points of its hull, slams into the water, rolls, floods,
   bounces off other boats, and only goes back to its engines once it is the right way up and calm. */
var DPH = { list: [], rings: [], acc: 0 };
const DPH_G = 9.81, _pA = new THREE.Vector3(), _pB = new THREE.Vector3(), _pC = new THREE.Vector3(), _pD = new THREE.Vector3(), _pE = new THREE.Vector3(), _pF = new THREE.Vector3(), _pQ = new THREE.Quaternion(), _pM = new THREE.Matrix4(), _pU = new THREE.Euler(0, 0, 0, 'YXZ');
/* rings of water spreading from a heavy splash: they are part of the sea's own height (waveH), so everything afloat rides them */
function dphRing(x, z, a) { const L = DPH.rings; if (L.length >= 4) L.sort((p, q) => q.t / q.a - p.t / p.a).shift(); L.push({ x, z, a: Math.min(a, 2.4), t: 0 }); }
function dphRingH(x, z) { let h = 0; for (const r of DPH.rings) { const d = Math.hypot(x - r.x, z - r.z), f = 3 + r.t * 9, q = (d - f) / (3.2 + r.t * 1.1); if (q > 3 || q < -3) continue; h += r.a * Math.exp(-r.t * .85) * Math.exp(-q * q) * Math.cos((d - f) * .62) * Math.min(1, r.t * 4); } return h; }
/* turn a boat into a rigid body, with the speed it had */
function dphWake(b) {
  if (b.body) return b.body; const T = b.T, L = T.len * BOAT_S, W = T.beam * BOAT_S, hz = L * .5, hx = W * .5, hy = Math.max(.65, W * .26), m = L * W * hy * (T.boss || T.ship ? 1.6 : 1);
  const B = b.body = { b, p: b.g.position.clone(), q: b.g.quaternion.clone(), v: new THREE.Vector3(b.vx || 0, 0, b.vz || 0), w: new THREE.Vector3(), hx, hy, hz, m, I: new THREE.Vector3(m * (hy * hy + hz * hz) / 3, m * (hx * hx + hz * hz) / 3, m * (hx * hx + hy * hy) / 3), t: 0, wet: 1, under: 0, up: 1, calm: 0, held: null, hitT: 0, flood: 0, splash: 0, n: Math.max(2, Math.min(5, Math.round(hz / hx))), was: b.state, cool: 0 };
  B.pts = []; for (const z of [-.86, -.3, .3, .92]) for (const x of [-.8, .8]) B.pts.push(new THREE.Vector3(x * hx * (z > .9 ? .55 : 1), -hy * .30, z * hz)); B.pts.push(new THREE.Vector3(0, hy * .9, -.5 * hz), new THREE.Vector3(0, hy * .9, .45 * hz));
  if (b.state === 'go' || b.state === 'retreat') b.state = 'toss'; b.bar.visible = false; DPH.list.push(B); return B;
}
/* back to its engines, blending out of whatever attitude it was left in */
function dphFree(B) {
  const b = B.b, i = DPH.list.indexOf(B); if (i >= 0) DPH.list.splice(i, 1); b.body = null; if (b.dead || b.state !== 'toss') return;
  b.x = B.p.x; b.z = B.p.z; b.y = B.p.y; b.lane = clamp(b.x, -45, 52); b.z0 = null; _pU.setFromQuaternion(B.q); b.yaw = _pU.y; b.vx = B.v.x; b.vz = B.v.z; b.rh = null; b.state = B.was === 'retreat' || GAME.state !== 'wave' ? 'retreat' : 'go'; b.unb = 1; b.unq = B.q.clone(); b.uny = B.p.y;
}
function dphBlend(b, dt) { b.unb -= dt * 1.1; const k = smooth01(clamp(b.unb, 0, 1)); if (k <= 0) { b.unb = 0; return; } b.g.quaternion.slerp(b.unq, k); b.g.position.y = lerp(b.g.position.y, b.uny, k); }
const dphVel = (B, r, o) => o.crossVectors(B.w, r).add(B.v);
/* push at a point (r, from the middle): J is force times time */
function dphPush(B, r, J) { B.v.addScaledVector(J, 1 / B.m); _pF.crossVectors(r, J); _pQ.copy(B.q).invert(); _pF.applyQuaternion(_pQ); _pF.set(_pF.x / B.I.x, _pF.y / B.I.y, _pF.z / B.I.z).applyQuaternion(B.q); B.w.add(_pF); }
/* how hard it is to move that point along n */
function dphInv(B, r, n) { _pF.crossVectors(r, n); _pQ.copy(B.q).invert(); _pF.applyQuaternion(_pQ); return 1 / B.m + _pF.x * _pF.x / B.I.x + _pF.y * _pF.y / B.I.y + _pF.z * _pF.z / B.I.z; }
function dphStep(B, dt, sea) {
  const b = B.b; B.t += dt; B.v.y -= DPH_G * 1.25 * dt; let sub = 0, slam = 0; const lift = B.m * DPH_G * 1.25 * 3.1 / 10 * (1 - B.flood), wh = sea(B.p.x, B.p.z), near = B.p.y - wh < B.hz + 4;
  if (B.held) { /* hanging from the claws: a stiff, damped spring at the middle of the deck, so it swings under them */
    const h = B.held, r = _pA.set(0, B.hy * .9, 0).applyQuaternion(B.q), a = _pB.copy(h.p).sub(B.p).sub(r), v = dphVel(B, r, _pC), k = Math.min(1, B.t * 2.5); _pD.copy(a).multiplyScalar(B.m * 170 * k).addScaledVector(v, -B.m * 20 * k).addScaledVector(h.v, B.m * 20 * k); _pD.y += B.m * DPH_G * 1.25 * k; const mx = B.m * 420, l = _pD.length(); if (l > mx) _pD.multiplyScalar(mx / l); dphPush(B, r, _pD.multiplyScalar(dt)); B.w.multiplyScalar(1 - dt * 1.5);
    const fz = _pA.set(0, 0, 1).applyQuaternion(B.q), al = Math.sin(Math.atan2(fz.x, fz.z) - h.yaw); B.w.y -= al * dt * 5; const up = _pA.set(0, 1, 0).applyQuaternion(B.q); B.w.x -= up.z * dt * 9; B.w.z += up.x * dt * 9; } // it turns with the dragon
  if (near) for (const p of B.pts) { const r = _pA.copy(p).applyQuaternion(B.q), wx = B.p.x + r.x, wz = B.p.z + r.z, d = sea(wx, wz) - (B.p.y + r.y); if (d <= -B.hy * .2) continue; const s = clamp((d + B.hy * .2) / (B.hy * 1.3), 0, 1), v = dphVel(B, r, _pC); sub += s; if (v.y < slam) slam = v.y;
    /* it floats up, and the water resists: hard against slapping down, less against sliding along */
    const f = _pB.set(-v.x * .55, -v.y * (v.y < 0 ? 2.3 : 1.5), -v.z * .55).multiplyScalar(B.m * s * .20); if (v.y < -4) f.y += B.m * s * .045 * v.y * v.y; f.y += lift * s; const mx = B.m * 22; f.y = Math.min(f.y, mx); dphPush(B, r, f.multiplyScalar(dt)); }
  B.up = _pA.set(0, 1, 0).applyQuaternion(B.q).y; sub /= 10; B.w.multiplyScalar(1 - dt * (.12 + sub * 1.5)); B.v.multiplyScalar(1 - dt * .03);
  if (sub > .05 && B.wet <= .05 && B.t > .15 && !B.held) dphSplash(B, -slam); B.wet = lerp(B.wet, sub, Math.min(1, dt * 9)); if (sub > .05) B.wet = Math.max(B.wet, .06);
  /* upside down or stove in, it fills with water */
  if (sub > .1) { if (B.up < .15 && b.state === 'toss') { B.under += dt; if (B.under > 1.5) { b.damage(1e9, 'dragon'); } } else B.under = Math.max(0, B.under - dt); if (b.state === 'sink') B.flood = Math.min(1, B.flood + dt * .34); }
  /* spin */
  const w = B.w.length(), mxw = 7; if (w > mxw) B.w.multiplyScalar(mxw / w); if (w > 1e-4) { _pQ.setFromAxisAngle(_pA.copy(B.w).multiplyScalar(1 / w), Math.min(w, mxw) * dt); B.q.premultiply(_pQ).normalize(); }
  B.p.addScaledVector(B.v, dt);
  /* the cliff, and the beach under it */
  const cz = edgeZ(B.p.x) + 2 + B.hx; if (B.p.z < cz && B.p.y < CLIFF + B.hy) { const n = -B.v.z; B.p.z = cz; if (n > 0) { B.v.z = n * .35; B.w.x += n * .05; if (n > 6 && !B.held) dphHurt(B, n, null); } }
  const gy = clamp((landZ(B.p.x) - B.p.z) * .12, -4, 1) + B.hy * .3; if (B.p.z < landZ(B.p.x) + 2 && B.p.y < gy) { B.p.y = gy; if (B.v.y < 0) { if (B.v.y < -7) dphHurt(B, -B.v.y, null); B.v.y *= -.25; } B.v.x *= 1 - dt * 3; B.v.z *= 1 - dt * 3; B.w.multiplyScalar(1 - dt * 3); }
}
function dphSplash(B, s) {
  if (s < 2.5) return; const x = B.p.x, z = B.p.z, k = clamp(s / 14, .15, 1.6) * clamp(B.hz / 5, .7, 2.2); if (GAME.time - B.splash < .35) return; B.splash = GAME.time;
  waterSplash(x, z, .7 + k * 1.5); if (s > 6) { dphRing(x, z, .55 + k * 1.05); AU.boom(.25 + k * .3); AU.splash(); puff(x, .6, z, 26 * k, { sp0: 3, sp1: 11 * k + 3, up0: 4, up1: 9 + 8 * k, l0: .8, l1: 1.7, s0: .7, s1: 2.6, r: .96, g: .98, b: 1, a: .85, grav: 11, drag: .5, j: B.hz * .5 }); if (typeof s6Stamp === 'function') for (let i = 0; i < 14; i++) s6Stamp(x + rr(-1, 1) * B.hz, z + rr(-1, 1) * B.hz, rr(3, 6), .8); CAM.shake = Math.max(CAM.shake || 0, .15 * k); }
  if (s > 7) { dphHurt(B, s * .8, null); /* what is close by is thrown about by it */ for (const o of boats) if (o !== B.b && !o.body && !o.dead && (o.state === 'go' || o.state === 'retreat') && !o.T.ship && !o.T.boss && !dphHeldBy(o)) { const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz) || 1, R0 = 9 + k * 7; if (d < R0) { const f = (1 - d / R0) * (2 + k * 5), A = dphWake(o); A.v.x += dx / d * f * .7; A.v.y += f * .8; A.v.z += dz / d * f * .7; A.w.x += dz / d * f * .22; A.w.z -= dx / d * f * .22; } } }
}
const dphHeldBy = o => !!(o.krak || o.mael || o.frzT > 0); // something else has hold of it: leave it be
/* damage from a blow of so many metres a second. o: what it hit */
function dphHurt(B, s, o) {
  const b = B.b; if (GAME.time - B.hitT < .2 || b.state === 'sink') return; B.hitT = GAME.time; const big = b.T.boss || b.T.ship, k = Math.max(0, s - 4) / (big ? 160 : 13); if (k <= 0) return; b.damage(b.maxhp * k, 'dragon');
}
/* two hulls, each a row of spheres along the keel: find the deepest touch, push them apart and trade momentum there */
function dphHit(A, C) {
  const reach = A.hz + C.hz + 1; if (Math.abs(A.p.x - C.p.x) > reach || Math.abs(A.p.y - C.p.y) > reach || Math.abs(A.p.z - C.p.z) > reach) return 0; let best = 0; const n = _pD, r1 = _pB, r2 = _pC, ca = [], ra = A.hx * .86, rc = C.hx * .86;
  const row = (B, r) => { const o = []; for (let i = 0; i < B.n; i++) o.push(new THREE.Vector3(0, B.hy * .15, (B.n > 1 ? i / (B.n - 1) * 2 - 1 : 0) * (B.hz - r)).applyQuaternion(B.q)); return o; }; const P = row(A, ra), Q = row(C, rc); let bi = null, bj = null;
  for (const a of P) for (const c of Q) { const dx = A.p.x + a.x - C.p.x - c.x, dy = (A.p.y + a.y - C.p.y - c.y) * 1.25, dz = A.p.z + a.z - C.p.z - c.z, d = Math.hypot(dx, dy, dz), pen = ra + rc - d; if (pen > best) { best = pen; bi = a; bj = c; n.set(dx, dy, dz).multiplyScalar(1 / (d || 1)); } }
  if (!best) return 0; r1.copy(bi).addScaledVector(n, -ra); r2.copy(bj).addScaledVector(n, rc); const im = 1 / A.m + (C.fix ? 0 : 1 / C.m), ps = best * .7 / im; A.p.addScaledVector(n, ps / A.m); if (!C.fix) C.p.addScaledVector(n, -ps / C.m);
  const va = dphVel(A, r1, _pE).clone(), rv = va.sub(dphVel(C, r2, _pE)), vn = rv.dot(n); if (vn >= 0) return .01; const K = dphInv(A, r1, n) + (C.fix ? 0 : dphInv(C, r2, n)), e = vn < -2 ? .38 : 0, j = -(1 + e) * vn / K, J = n.clone().multiplyScalar(j), t = rv.addScaledVector(n, -vn), tl = t.length(); if (tl > .01) J.addScaledVector(t, -Math.min(.35 * j, tl / K) / tl);
  dphPush(A, r1, J); if (!C.fix) dphPush(C, r2, J.negate()); return -vn;
}
function dphCrash(A, C, s) { /* noise, splinters, and both are hurt: the lighter one worse */
  if (s < 3.5) return; const x = (A.p.x + C.p.x) / 2, y = (A.p.y + C.p.y) / 2 + .6, z = (A.p.z + C.p.z) / 2, k = clamp(s / 14, .2, 1.5); const hot = (A.b.dfB > 0 || C.b.dfB > 0);
  if (GAME.time - A.hitT >= .2 || GAME.time - C.hitT >= .2) { AU.boom(.3 + k * .4); AU.noise(.18, 'bandpass', 700, .25 * k); puff(x, y, z, 16 * k, { sp0: 3, sp1: 10, up0: 2, up1: 9, l0: .6, l1: 1.4, s0: .28, s1: .2, r: .16, g: .15, b: .14, a: 1, grav: 14, drag: .3, j: 1 }); puff(x, y, z, 10 * k, { add: true, sp0: 4, sp1: 12, up0: 1, up1: 7, l0: .2, l1: .5, s0: .35, s1: .08, r: 1, g: .7, b: .3, a: 1, grav: 9, drag: .6 }); CAM.shake = Math.max(CAM.shake || 0, .3 * k); if (hot) { A.b.dfH = 1; C.b.dfH = 1; } }
  const tot = A.m + C.m; dphHurt(A, 4 + (s - 3) * clamp(2 * C.m / tot, .5, 1.6), C.b); dphHurt(C, 4 + (s - 3) * clamp(2 * A.m / tot, .5, 1.6), A.b); 
}
/* a boat still under way, seen as a body for one collision */
function dphGhost(b) { const T = b.T, L = T.len * BOAT_S, W = T.beam * BOAT_S, hx = W * .5, hz = L * .5, hy = Math.max(.65, W * .26) * (T.ship ? 1.6 : 1), m = L * W * hy * (T.ship || T.boss ? 1.6 : 1); return { b, p: b.g.position.clone(), q: b.g.quaternion.clone(), v: new THREE.Vector3(b.vx || 0, 0, b.vz || 0), w: new THREE.Vector3(), hx, hy, hz, m, I: new THREE.Vector3(m * (hy * hy + hz * hz) / 3, m * (hx * hx + hz * hz) / 3, m * (hx * hx + hy * hy) / 3), n: Math.max(2, Math.min(6, Math.round(hz / hx))), fix: !!(T.ship || T.boss), hitT: b.hitT0 || -9 }; }
/* all the bodies, all at once, in short steps */
function dphTick(dt) {
  for (let i = DPH.rings.length - 1; i >= 0; i--) { const r = DPH.rings[i]; r.t += dt; if (r.t > 5) DPH.rings.splice(i, 1); }
  const L = DPH.list; if (!L.length || dt <= 0) return; for (let i = L.length - 1; i >= 0; i--) if (L[i].b.dead) { L[i].b.body = null; L.splice(i, 1); }
  const t = GAME.time, sea = (x, z) => waveH(x, z, t), n = Math.max(1, Math.min(4, Math.ceil(dt / .0125))), h = dt / n;
  for (let s = 0; s < n; s++) { for (const B of L.slice()) dphStep(B, h, sea);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const A = L[i], C = L[j]; if (A.held && C.held) continue; const v = dphHit(A, C); if (v > 3.5) dphCrash(A, C, v); } }
  /* against boats still under way: a knock hard enough wakes them too; ships just shrug it off */
  for (const B of L.slice()) { if (B.b.state === 'sink' && B.flood > .5) continue; for (const o of boats) { if (o.body || o.dead || (o.state !== 'go' && o.state !== 'retreat')) continue; const dx = o.x - B.p.x, dz = o.z - B.p.z, rg = B.hz + o.T.len * BOAT_S * .5 + 1; if (dx * dx + dz * dz > rg * rg || B.p.y - (o.y || 0) > B.hz + 3) continue;
      const G = dphGhost(o), v = dphHit(B, G); if (!v) continue; if (G.fix || dphHeldBy(o)) { if (v > 3.5) { dphCrash(B, G, v); o.hitT0 = G.hitT; } continue; } if (o.dead || o.state === 'sink') continue; const A = dphWake(o); A.v.copy(G.v); A.w.copy(G.w); A.p.copy(G.p); if (v > 3.5) dphCrash(B, A, v); } }
}
/* called from Boat.update while the boat has a body: puts the model where the body is. true: nothing else to do for it this frame */
function dphPose(b, dt) {
  const B = b.body; b.x = B.p.x; b.y = B.p.y; b.z = B.p.z; b.vx = B.v.x; b.vz = B.v.z; b.g.position.copy(B.p); b.g.quaternion.copy(B.q); if (b.flash > 0) b.flash -= dt; b.bar.visible = false;
  if (b.state === 'sink') { if (R() < dt * 25) FX.add(b.x + rr(-2, 2), .3, b.z + rr(-2, 2), 0, rr(.5, 2), 0, rr(.6, 1.2), .3, .8, .9, .95, 1, .8, 0, 0); if (b.t > 7 || B.p.y < -4.5) { b.remove(); return true; } return true; }
  for (const p of b.props) p.rotation.z += dt * (B.wet > .1 ? 25 : 55); /* the engine races when it leaves the water */
  if (B.wet > .1 && R() < dt * 16) FX.add(b.x + rr(-1, 1) * B.hx, b.y + .1, b.z + rr(-1, 1) * B.hz, rr(-1, 1), rr(1, 2.5), rr(-1, 1), rr(.5, 1), .5, 1.5, .96, .98, 1, .6, .8, 6);
  if (B.wet < .05 && B.t < 6 && R() < dt * 40) FX.add(b.x + rr(-1, 1) * B.hx, b.y - B.hy * .5, b.z + rr(-1, 1) * B.hz, B.v.x * .3, 0, B.v.z * .3, rr(.4, .9), .22, .12, .9, .96, 1, .8, .1, 12); /* streaming water */
  const dry = B.p.z < landZ(B.p.x) + 3 && B.p.y < 3; if (dry && !B.held && B.up < .3 && B.v.length() < 1 && B.t > 1.5) { b.damage(1e9, 'dragon'); return true; } /* left upside down on the shingle: wrecked */
  if (!B.held && (B.wet > .15 || dry) && B.up > .86 && B.v.length() < 5.5 && B.w.length() < .75 && B.t > .7) B.calm += dt; else B.calm = 0; if (B.calm > .55 || (B.t > 14 && B.up > .5 && !B.held)) dphFree(B); return true;
}
function dphClear() { for (const B of DPH.list) B.b.body = null; DPH.list.length = 0; DPH.rings.length = 0; }
