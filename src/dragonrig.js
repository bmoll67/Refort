/* ================= The pet dragon: how it moves =================
   Every bone is given the way it should point in the dragon's own space, and the turn between it and its parent is worked out from that.
   The legs reach for a spot on the ground (or for a boat), the neck looks at a target, the tail and wing tips trail behind what leads them. */
const DRQ = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), e: new THREE.Vector3(), q: new THREE.Quaternion(), r: new THREE.Quaternion(), s: new THREE.Quaternion(), i: new THREE.Quaternion(), m: new THREE.Matrix4(), X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, 1, 0), Z: new THREE.Vector3(0, 0, 1), eu: new THREE.Euler() };
/* where the wing bones point when the wing is shut, and which way the skin then faces: [direction, facing] for the left wing */
const DRG_FOLD = { wUp: [[.30, .50, -.80], [.86, .30, .42]], wFo: [[.05, .30, .95], [.97, .20, -.08]], wHa: [[.02, .20, -1], [.99, .12, .02]], f0a: [[.01, .26, -1], [.99, .10, .02]], f1a: [[.03, .14, -1], [.99, .10, .02]], f2a: [[.05, .01, -1], [.99, .10, .03]], f3a: [[.08, -.14, -1], [.99, .10, .04]], f0b: [[-.10, .12, -1], [.99, .08, .03]], f1b: [[-.09, .02, -1], [.99, .08, .03]], f2b: [[-.06, -.10, -1], [.99, .08, .03]], f3b: [[-.03, -.24, -1], [.99, .08, .03]] };
function drgPose0() { return { fold: 1, amp: 0, ph: 0, dih: 0, tw: 0, lift: 0, pitch: 0, roll: 0, neck: 0, neckY: 0, curl: 0, headP: 0, headY: 0, headR: 0, jaw: .02, tailY: 0, tailP: 0, tailC: 0, tuck: 0, grab: 0, grip: 0, lid: 0, heat: 0, bil: 0, breath: 0, spread: 0, sweep: 0 }; }
function drgRig(D) {
  const u = D.userData, B = u.bones, bind = u.bind, Rg = u.rig = { S: drgPose0(), Q: {}, foldQ: {}, dir: {}, len: {}, ty: new Float32Array(DRG_NT), tp: new Float32Array(DRG_NT), t: 0, foot: {}, last: 0 };
  for (const [n] of DRG_B) Rg.Q[n] = new THREE.Quaternion();
  const seg = (a, b) => { const v = new THREE.Vector3().subVectors(b, a), l = v.length(); return [v.divideScalar(l || 1), l]; };
  for (const s of ['L', 'R']) { for (const [a, b] of [['thigh', 'shin'], ['shin', 'hock'], ['hock', 'foot'], ['arm', 'fore'], ['fore', 'wrist'], ['wrist', 'hand'], ['wUp', 'wFo'], ['wFo', 'wHa']]) [Rg.dir[a + s], Rg.len[a + s]] = seg(bind[a + s], bind[b + s]);
    Rg.dir['wHa' + s] = new THREE.Vector3(s === 'L' ? .95 : -.95, 0, -.3).normalize(); for (let i = 0; i < 4; i++) { Rg.dir['f' + i + 'a' + s] = seg(bind['f' + i + 'a' + s], bind['f' + i + 'b' + s])[0]; Rg.dir['f' + i + 'b' + s] = seg(bind['f' + i + 'b' + s], u.tipV['f' + i + s])[0]; }
    for (const k in DRG_FOLD) { const m = s === 'L' ? 1 : -1, F = DRG_FOLD[k], basis = (d, n) => { const x = d.clone().normalize(), z = new THREE.Vector3().crossVectors(x, n).normalize(), y = new THREE.Vector3().crossVectors(z, x); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
      const q0 = basis(Rg.dir[k + s], new THREE.Vector3(0, 1, 0)), q1 = basis(new THREE.Vector3(F[0][0] * m, F[0][1], F[0][2]), new THREE.Vector3(F[1][0] * m, F[1][1], F[1][2])); Rg.foldQ[k + s] = q1.multiply(q0.invert()); }
    for (const f of ['foot', 'hand']) Rg.foot[f + s] = { on: true, p: bind[f + s].clone() }; }
  return Rg;
}
/* give a bone its turn in the dragon's own space */
function drgSet(D, Rg, n, par, q) { Rg.Q[n].copy(q); D.userData.bones[n].quaternion.copy(DRQ.i.copy(Rg.Q[par]).invert().multiply(q)); }
/* a leg reaching for a point: the shank is set first, then the two long bones bend to meet it */
function drgLeg(D, Rg, s, N, par, tgt, shank, pole) {
  const u = D.userData, b = u.bind, Qp = Rg.Q[par], [n1, n2, n3, n4] = N, V = DRQ, l1 = Rg.len[n1 + s], l2 = Rg.len[n2 + s], l3 = Rg.len[n3 + s];
  const hip = V.a.subVectors(b[n1 + s], b[par]).applyQuaternion(Qp).add(Rg['P' + par]), ank = V.b.copy(tgt).addScaledVector(shank, -l3), d = V.c.subVectors(ank, hip); let L = d.length(); const mx = (l1 + l2) * .995; if (L > mx) { d.multiplyScalar(mx / L); L = mx; ank.copy(hip).add(d); } L = Math.max(L, Math.abs(l1 - l2) + .05); d.normalize();
  const ca = clamp((l1 * l1 + L * L - l2 * l2) / (2 * l1 * L), -1, 1), p = V.d.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(), knee = V.e.copy(hip).addScaledVector(d, ca * l1).addScaledVector(p, Math.sqrt(1 - ca * ca) * l1);
  const aim = (n, pr, to) => { const f = _drA.copy(Rg.dir[n + s]).applyQuaternion(Qp); V.q.setFromUnitVectors(f, to).multiply(Qp); drgSet(D, Rg, n + s, pr, V.q); };
  aim(n1, par, _drB.subVectors(knee, hip).normalize()); aim(n2, n1 + s, _drB.subVectors(ank, knee).normalize()); aim(n3, n2 + s, _drB.subVectors(tgt, ank).normalize());
}
const _drA = new THREE.Vector3(), _drB = new THREE.Vector3(), _drC = new THREE.Vector3(), _drD = new THREE.Vector3(), _drE = new THREE.Vector3(), _drQ = new THREE.Quaternion(), _drR = new THREE.Quaternion(), _drT = new THREE.Quaternion();
/* one frame: S says how far into each posture it is; this turns that into bones */
function drgPoseApply(D, dt) {
  const u = D.userData, Rg = u.rig, S = Rg.S, B = u.bones, b = u.bind, Q = Rg.Q, V = DRQ, P = u.P, e = V.eu; Rg.t += dt;
  const flap = lag => Math.sin(S.ph - lag), up = S.amp, br = Math.sin(S.breath) * .5 + .5;
  /* body */
  const bob = -flap(.35) * up * .26 * P.wing; B.root.position.set(b.root.x, b.root.y + S.lift + bob, b.root.z); V.q.setFromEuler(e.set(S.pitch + flap(1.2) * up * .035, 0, S.roll)); Q.root.copy(V.q); B.root.quaternion.copy(V.q);
  const Rx = (n, par, x, y = 0, z = 0) => { V.r.setFromEuler(e.set(x, y, z)); drgSet(D, Rg, n, par, V.s.copy(Q[par]).multiply(V.r)); };
  Rx('hips', 'root', S.curl * .22 + flap(.9) * up * .04); Rx('spine', 'root', -S.curl * .06); Rx('chest', 'spine', -S.curl * .14 - flap(.6) * up * .05); B.chest.scale.setScalar(1 + br * .012); B.spine.scale.set(1 + br * .016, 1 + br * .01, 1);
  /* neck and head: the bend is shared out along the neck, an S when it is drawn up */
  let par = 'chest'; const nb = S.neck, sway = Math.sin(Rg.t * .7) * .012; for (let i = 0; i < DRG_NN; i++) { const t = i / (DRG_NN - 1), s1 = Math.sin(t * Math.PI * 1.05 + .15), bend = nb * .30 * (1 - t * .7) + S.curl * (t < .45 ? -.16 : .20) * 1.1; Rx('nk' + i, par, bend + flap(1.4 + t) * up * .022 + sway, S.neckY / DRG_NN * (1 + .3 * s1), 0); par = 'nk' + i; }
  /* the head is held level and turned to look: its own turn is measured from the body, not from the neck */
  V.r.setFromEuler(e.set(S.headP, S.headY, S.headR, 'YXZ')); drgSet(D, Rg, 'head', par, V.s.copy(Q.root).multiply(_drQ.setFromEuler(e.set(-S.pitch * .8, 0, -S.roll * .6))).multiply(V.r)); e.order = 'XYZ'; Rx('jaw', 'head', S.jaw);
  /* tail: each joint follows the one before it a little late */
  par = 'hips'; const k = Math.min(1, dt * 7), sw = Math.sin(Rg.t * .9) * .05 * (1 - up * .5); for (let i = 0; i < DRG_NT; i++) { const t = i / DRG_NT, ty = (i ? Rg.ty[i - 1] : S.tailY) * .97 + Math.sin(Rg.t * 1.1 - i * .55) * .018 + sw * .3, tp = (i ? Rg.tp[i - 1] * .92 + S.tailC * (t > .35 ? .05 : -.02) : S.tailP) + flap(1.8 + i * .28) * up * .028; Rg.ty[i] += (ty - Rg.ty[i]) * k; Rg.tp[i] += (tp - Rg.tp[i]) * k; Rx('tl' + i, par, Rg.tp[i], Rg.ty[i]); par = 'tl' + i; }
  /* where the hips and the chest have got to, for the legs to hang from */
  const place = (n, p) => (Rg['P' + n] || (Rg['P' + n] = new THREE.Vector3())).subVectors(b[n], b[p]).applyQuaternion(Q[p]).add(p === 'root' ? B.root.position : Rg['P' + p]); place('hips', 'root'); place('spine', 'root'); place('chest', 'spine');
  const lg = P.leg, bl = P.bl; for (const s of ['L', 'R']) { const m = s === 'L' ? 1 : -1;
    /* back legs: planted, folded away under the tail, or stretched down with the claws open */
    const fb = b['foot' + s], T = _drC.copy(fb), hp = Rg.Phips, sh = _drD.set(0, -.86, .42); const tk = S.tuck, gr = S.grab;
    if (tk > 0) { _drE.set(m * .52 * P.body, -.72 * lg, -2.05 * bl - .25).applyQuaternion(Q.root).add(hp); T.lerp(_drE, tk); sh.lerp(_drA.set(0, -.12, -1).applyQuaternion(Q.root), tk); }
    if (gr > 0) { _drE.set(m * .62 * P.body, -1.98 * lg, .75 * bl).applyQuaternion(Q.root).add(hp); T.lerp(_drE, gr); sh.lerp(_drA.set(0, -.92, .28).applyQuaternion(Q.root), gr); } sh.normalize();
    _drE.set(m * .28, .1, 1).applyQuaternion(Q.root); drgLeg(D, Rg, s, ['thigh', 'shin', 'hock', 'foot'], 'hips', T, sh, _drE.clone()); V.s.identity(); if (tk > 0 || gr > 0) V.s.slerp(_drQ.copy(Q.root).multiply(_drR.setFromAxisAngle(V.X, lerp(1.15, .35 + S.grip * .5, gr))), Math.max(tk, gr)); drgSet(D, Rg, 'foot' + s, 'hock' + s, V.s);
    /* front legs */
    const T2 = _drC.copy(b['hand' + s]), sh2 = _drD.set(0, -.99, .10); if (tk > 0) { _drE.set(m * .60 * P.body, -.92 * lg, .02 * bl).applyQuaternion(Q.root).add(Rg.Pchest); T2.lerp(_drE, tk); sh2.lerp(_drA.set(0, -.25, -.95).applyQuaternion(Q.root), tk).normalize(); }
    if (Rg.reach) { T2.lerp(_drE.set(m * .7 * P.body, -1.5 * lg, 1.3 * bl).applyQuaternion(Q.root).add(Rg.Pchest), Rg.reach * .8); }
    _drE.set(m * .35, .05, -1).applyQuaternion(Q.root); drgLeg(D, Rg, s, ['arm', 'fore', 'wrist', 'hand'], 'chest', T2, sh2, _drE.clone()); V.s.identity(); if (tk > 0) V.s.slerp(_drQ.copy(Q.root).multiply(_drR.setFromAxisAngle(V.X, 1.35)), tk); drgSet(D, Rg, 'hand' + s, 'wrist' + s, V.s);
    /* wings. The stroke travels outwards: the hand lags the arm, and the wing half shuts on its way up */
    const upk = Math.max(0, Math.cos(S.ph - .35)) * up, f = clamp(S.fold, 0, 1), fl = clamp(f + upk * .26, 0, 1);
    const W = (n, pn, lag, amp, ff) => { const an = S.dih + flap(lag) * up * amp; _drQ.identity().slerp(Rg.foldQ[n + s], ff); _drR.setFromAxisAngle(V.Z, m * an * (1 - f * .85)); _drT.setFromAxisAngle(V.X, (S.tw + Math.cos(S.ph - lag) * up * -.20) * (1 - f)); V.s.copy(Q.chest).multiply(_drR); if (S.sweep) V.s.multiply(_drA && V.r.setFromAxisAngle(V.Y, m * S.sweep * (1 - f))); V.s.multiply(_drT).multiply(_drQ); drgSet(D, Rg, n + s, pn, V.s); };
    W('wUp', 'chest', 0, .52, fl * .8 + f * .2); W('wFo', 'wUp' + s, .42, .66, fl * .9 + f * .1); W('wHa', 'wFo' + s, .85, .80, lerp(fl, f, .25)); for (let i = 0; i < 4; i++) { W('f' + i + 'a', 'wHa' + s, .9 + i * .05, .84, lerp(fl * .8, f, .5)); W('f' + i + 'b', 'f' + i + 'a' + s, 1.32 + i * .06, .92, lerp(fl * .6, f, .6)); }
  }
  /* the skin of the wing fills on the way down and slackens on the way up; shut, it hangs in folds */
  u.U.uBil.value = (Math.cos(S.ph - .6) * up * -.42 + S.bil) * (1 - S.fold); u.U.uFoldK.value = S.fold * .18; u.U.uHeat.value = S.heat;
  const lid = clamp(S.lid, 0, 1); for (const E of u.eyes) { E.lid.rotation.x = lerp(-.42, .98, lid); E.ball.rotation.y = E.y0 + (Rg.eyeY || 0) * .3; E.ball.rotation.x = (Rg.eyeP || 0) * .25; }
}
/* ease every part of the posture towards where it is wanted; want lists only what matters, the rest go to rest */
function drgEase(S, want, dt, rate = 4) { for (const k in want) { const w = want[k], r = Array.isArray(w) ? w[1] : rate, v = Array.isArray(w) ? w[0] : w; S[k] += (v - S[k]) * Math.min(1, dt * r); } }
const DRG_SIT = { fold: 1, amp: 0, dih: 0, tw: 0, lift: -.34, pitch: -.20, roll: 0, neck: -.55, curl: .9, jaw: .02, tailP: .03, tailC: .12, tuck: 0, grab: 0, grip: 0, bil: 0, sweep: 0 };
const DRG_FLY = { fold: 0, amp: 1, dih: .12, tw: 0, lift: 0, pitch: 0, neck: 1.25, curl: .15, jaw: .02, tailP: .02, tailC: 0, tuck: 1, grab: 0, grip: 0, bil: .1, sweep: 0 };
