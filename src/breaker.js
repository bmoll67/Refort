/* ================= The icebreaker =================
   Some Flash freezes bring a friendly icebreaker. It ploughs across the bay while the sea is solid, leaves a channel of broken ice
   behind it, eases stuck boats out of its way and rolls shipping containers off its stern. They are ordinary drops (drops.js), so a
   click or a tap picks one up. It is not a target: nothing aims at it and it cannot be hit. */
const BRK_CHANCE = .5, BRK_SP = 27, BRK_L = 27, BRK_B = 7.4, BRK_W = 11; // how often, metres a second, hull length and beam, half the width of the channel
var BRK = { on: false, g: null, ch: null, u: 0, path: null, len: 0, next: [], radar: [] };
function brkModel() {
  const T = new THREE.Group(), L = BRK_L, B = BRK_B, hl = sh2Hull({ L, B, fb: 2.7, D: 1.5, sheerF: 1.9, sheerA: .1, rake: 4.2, transom: .9, bilge: .42, flare: .34, fine: 1.5 });
  const hullM = new THREE.MeshStandardMaterial({ map: sh2HullTex({ L, H: hl.H, D: 1.5, top: '#c8201f', boot: '#f1efe8', anti: '#23262b', rust: .45, plate: 2.4, slash: [{ u: .70, w: .06, lean: .06, col: '#f4f2ec' }, { u: .775, w: .03, lean: .06, col: '#f4f2ec' }] }), roughness: .45, metalness: .1, side: THREE.DoubleSide });
  T.add(new THREE.Mesh(hl.g, hullM), new THREE.Mesh(hl.tg, hullM), new THREE.Mesh(hl.dg, new THREE.MeshStandardMaterial({ map: sh2DeckTex('#4f6b58', 'steel'), roughness: .85 })));
  const cream = new THREE.MeshStandardMaterial({ map: sh2PlainTex('#f2ead6', .3), roughness: .5 }), steel = matC(0x9aa0a6, { roughness: .35, metalness: .7 }), dark = matC(0x1b1d20, { roughness: .6 }), red = matC(0xc8201f, { roughness: .45 }), white = matC(0xf4f4f0, { roughness: .4 }), yel = matC(0xf0b21e, { roughness: .5 }), roof = matC(0xb9b29f, { roughness: .7 });
  const name = sh2Text('FROSTBITER', 512, 72, '#f4f2ec'); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(5.4, .76), name), t = .46; p.position.set(s * (hl.halfB(t) * 1.01 + .05), hl.deckY(t) - .75, hl.zAt(t)); p.rotation.y = s * Math.PI / 2; T.add(p); }
  sh2Bulwark(hl, .6, 1, 1, red, T, white);
  for (const s of [-1, 1]) sh2Rail(Array.from({ length: 6 }, (_, i) => { const t = .06 + i * .108; return [s * hl.halfB(t) * .97, hl.deckY(t), hl.zAt(t)]; }), .95, steel, T, 1.1);
  /* the house: three stepped decks and a wheelhouse as wide as the ship */
  const z = hl.zAt(.60), y = hl.deckY(.6), win = sh2WinTex('#f2ead6', 'win'), port = sh2WinTex('#f2ead6', 'port'), br = sh2WinTex('#f2ead6', 'bridge');
  sh2Block(B * .80, 2, 6.6, port, roof, T, 0, y, z); sh2Block(B * .72, 1.9, 5.6, win, roof, T, 0, y + 2, z - .2); sh2Block(B * .98, 1.8, 3.4, br, roof, T, 0, y + 3.9, z + .7, 8);
  mesh(G.box, white, 0, y + 5.78, z + .7, B * 1.02, .16, 3.8, 0, 0, 0, T); mesh(G.box, red, 0, y + 3.86, z + .1, B * .84, .14, 5.9, 0, 0, 0, T);
  sh2Rail([[-B * .34, y + 3.9, z - 2.9], [B * .34, y + 3.9, z - 2.9]], .8, steel, T, 1);
  const my = y + 5.8; mesh(G.cyl, cream, 0, my + 1.9, z - .3, .5, 3.8, .5, 0, 0, 0, T); mesh(G.box, cream, 0, my + 2.5, z - .3, 3, .14, .3, 0, 0, 0, T); mesh(G.cyl, white, 0, my + 4.2, z - .3, .9, .7, .9, 0, 0, 0, T); mesh(G.sph, white, 1.9, my + .7, z - .4, 1.1, 1.1, 1.1, 0, 0, 0, T); sh2Radar(T, 0, my + 1.5, z + .3, 2.6);
  for (const s of [-1, 1]) { mesh(G.cyl, steel, s * B * .4, my + .3, z + 2, .36, .4, .36, Math.PI / 2, 0, 0, T); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), s * B * .4, my + .3, z + 2.22, .3, .3, .05, 0, 0, 0, T); mesh(G.sph, new THREE.MeshBasicMaterial({ color: s < 0 ? 0xff3030 : 0x30ff60 }), s * B * .5, my - .5, z + 1.5, .22, .22, .22, 0, 0, 0, T); sh2Liferaft(T, s * B * .42, y + 2.6, z - 2.2, 0); sh2Buoy(T, s * B * .4 * 1.03, y + 1.2, z + 2, Math.PI / 2); }
  sh2Funnel(1.7, 2.1, 3.4, red, white, dark, T, 0, y + 3.8, z - 2, .14);
  /* foredeck: anchor windlass, bitts, a foremast with a searchlight */
  const f = t => [hl.deckY(t), hl.zAt(t)]; { const [a, b] = f(.82); mesh(G.cyl, dark, 0, a + .45, b, .5, 2.2, .5, 0, 0, Math.PI / 2, T); for (const s of [-1, 1]) mesh(G.cyl, steel, s * .8, a + .45, b, .9, .25, .9, 0, 0, Math.PI / 2, T); const [c, d] = f(.92); for (const s of [-1, 1]) mesh(G.cyl, dark, s * .8, c + .35, d, .28, .7, .28, 0, 0, 0, T); mesh(G.cyl, cream, 0, a + 1.7, b + 1.4, .22, 3.4, .22, 0, 0, 0, T); mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0xfff3c8 }), 0, a + 3.3, b + 1.6, .34, .34, .2, 0, 0, 0, T); }
  /* the working deck aft: a yellow crane, and the ramp the containers go over */
  { const [a, b] = f(.35), cr = new THREE.Group(); cr.position.set(B * .3, a, b); T.add(cr); mesh(G.cyl, yel, 0, 1.3, 0, .8, 2.6, .8, 0, 0, 0, cr); mesh(G.box, yel, 0, 2.8, 0, 1.2, .9, 1.3, 0, 0, 0, cr); mesh(G.box, yel, -.9, 4.1, -2.6, .4, .4, 6.4, .42, .32, 0, cr); sh2Line(cr, [-1.9, 5.3, -5.4], [-1.9, 2.6, -5.4], .03, dark); mesh(G.box, dark, -1.9, 2.5, -5.4, .3, .4, .3, 0, 0, 0, cr);
    const [c, d] = f(.02); mesh(G.box, matC(0x3c4146, { roughness: .8 }), 0, c - .25, d - .5, B * .5, .14, 2.2, -.35, 0, 0, T); for (const s of [-1, 1]) mesh(G.box, yel, s * B * .27, c + .3, d + .3, .18, .7, 1.5, 0, 0, 0, T); mesh(G.cyl, steel, B * .36, c + 1.3, d + .2, .06, 2.6, .06, 0, 0, 0, T); mesh(G.box, red, B * .36, c + 2.2, d - .5, .03, .75, 1.3, 0, 0, 0, T); }
  const root = sh2Merge(T); root.traverse(o => { if (o.userData.radar) BRK.radar.push(o); });
  /* its cargo, kept out of the merge so each box can leave the deck */
  BRK.box = []; const cT = sh2ContTex(), cols = [0xc9582c, 0x2f6fb0, 0x2f8a4a, 0xe0a01e, 0x6a3d8c]; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.5, 3.4), new THREE.MeshStandardMaterial({ map: cT, color: cols[i], roughness: .7, metalness: .2 })), [a, b] = f(i < 4 ? [.12, .12, .27, .27][i] : .27); m.position.set(i < 4 ? (i % 2 ? .85 : -.85) - .5 : -.5, a + (i < 4 ? .78 : 2.3), b); m.castShadow = true; root.add(m); BRK.box.push(m); }
  const g = new THREE.Group(); root.scale.setScalar(BOAT_S); g.add(root); g.visible = false; return g;
}
/* a way across the bay: in from the open side, near the beach in the middle, and back out to sea. Of a few dozen tries, the one that
   keeps clear of the cliffs and the harbour and passes the fewest boats */
function brkRoute() {
  let best = null, bs = 1e9; const P = new THREE.Vector3();
  for (let k = 0; k < 40; k++) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(rr(190, 240), 0, rr(170, 250)), new THREE.Vector3(rr(-25, 35), 0, rr(-70, 40)), new THREE.Vector3(rr(-150, -60), 0, rr(300, 400))); let s = R() * 6;
    for (let i = 0; i <= 40; i++) { c.getPoint(i / 40, P); const m = P.z - landZ(P.x); if (m < 34) s += (34 - m) * 30; if (HARB.on && P.x > HARB.x0 - 20 && P.x < HARB.x1 + 20 && P.z < 112) s += (112 - P.z) * 30; if (P.x > -40 && P.x < 60 && P.z > 104) s += (P.z - 104) * .3;
      for (const b of boats) if (!b.dead) { const d = Math.hypot(b.x - P.x, b.z - P.z), w = BRK_W + 3 + b.r; if (d < w) s += (w - d) * (b.T.boss ? 1.5 : .3); } }
    if (s < bs) { bs = s; best = c; } }
  if (R() < .5) best = new THREE.QuadraticBezierCurve3(best.v2, best.v1, best.v0); return best;
}
/* the channel: a ribbon along the route, just over the ice, that shows open water and broken plates as far as the ship has come */
function brkChannel(c, len) {
  const N = 120, pos = [], a = [], idx = [], P = new THREE.Vector3(), Q = new THREE.Vector3(), nor = [];
  for (let i = 0; i <= N; i++) { c.getPointAt(i / N, P); c.getTangentAt(i / N, Q); for (const s of [-1, 1]) { pos.push(P.x + Q.z * s * BRK_W * 1.25, 0, P.z - Q.x * s * BRK_W * 1.25); a.push(i / N * len, s * 1.25); nor.push(0, 1, 0); } if (i) { const k = i * 2; idx.push(k - 2, k, k - 1, k - 1, k, k + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(a, 2)); g.setIndex(idx);
  if (BRK.ch) { BRK.ch.geometry.dispose(); BRK.ch.geometry = g; return; }
  const U = BRK.U = { uIce: ICE.U.uIce, uHd: { value: 0 }, uFd: { value: 1 }, uTm: { value: 0 }, uSkyM: WM.sky.material.uniforms.mid };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3, transparent: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, depthWrite: false });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aC;varying vec2 vC;varying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC;vP=position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vC;varying vec2 vP;uniform sampler2D uIce;uniform float uHd,uFd,uTm;uniform vec3 uSkyM;float cIce;')
      .replace('#include <map_fragment>', `
{ vec3 A=texture2D(uIce,vP/52.).xyz; vec3 B=texture2D(uIce,vP/29.+vec2(.3,.1)).xyz;
  float back=uHd-vC.x,w=(.62+.5*(A.z-.5)+.3*(B.y-.5))*smoothstep(-2.,16.,back),e=w+.12-abs(vC.y); if(back<0.||e<0.)discard;
  /* plates turn over and crowd together near the hull and along the edges, and knit back the longer the channel has been open */
  float crowd=.22+.35*smoothstep(.25,.75,abs(vC.y))+.45*smoothstep(60.,190.,back)+.25*smoothstep(26.,0.,back);
  float plate=step(1.-crowd,B.z+(B.y-.5)*.5)*smoothstep(.10,.16,B.x); float lip=1.-smoothstep(.0,.14,e); cIce=max(plate,lip);
  vec3 water=vec3(.010,.075,.115)*(.55+1.1*texture2D(uIce,vP/19.+uTm*vec2(.012,.02)).y*texture2D(uIce,vP.yx/13.-uTm*vec2(.02,.009)).y*1.8);
  diffuseColor.rgb*=mix(water,vec3(.42,.52,.58)*(.8+.4*A.y),cIce); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7),lip*.7+plate*(1.-smoothstep(.16,.24,B.x))*.4);
  diffuseColor.a=uFd; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.12,.8,cIce);')
      .replace('#include <emissivemap_fragment>', '{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);totalEmissiveRadiance+=uSkyM*fr*.4*(1.-cIce);}'); };
  BRK.ch = new THREE.Mesh(g, m); BRK.ch.position.y = .2; BRK.ch.frustumCulled = false; BRK.ch.receiveShadow = true; BRK.ch.renderOrder = -2; scene.add(BRK.ch);
}
function brkStart() {
  if (BRK.on || !ICE.on) return false; if (!BRK.g) { BRK.g = brkModel(); scene.add(BRK.g); }
  const c = brkRoute(), len = c.getLength(); BRK.path = c; BRK.len = len; brkChannel(c, len); Object.assign(BRK, { on: true, u: 0, t: 0, left: null, horn: 0 }); BRK.ch.visible = true;
  /* the containers go over while it is in the part of the bay you can see: spread evenly between the first and the last such point */
  const P = new THREE.Vector3(), see = []; for (let i = 0; i <= 80; i++) { c.getPointAt(i / 80, P); if (P.x > -66 && P.x < 66 && P.z < 190) see.push(i / 80 * len); }
  const n = clamp(3 + (RUN.mod.dropMore || 0), 3, 5), a = (see[0] || len * .3) + 12, b = clamp((see[see.length - 1] || len * .7), a + 40, a + 100); BRK.next = Array.from({ length: n }, (_, i) => lerp(a, b, n > 1 ? i / (n - 1) : .5) + rr(-5, 5)).sort((p, q) => p - q); BRK.n = 0;
  BRK.u = Math.max(0, (see[0] || 0) - (c.v0.x > 0 ? 80 : 125)); // it sets off just out of sight, so the first container is over within a few seconds
  BRK.box.forEach((m, i) => { m.visible = i < n; }); return true;
}
const _bk = new THREE.Vector3(), _bt = new THREE.Vector3();
function brkTick(dt) {
  const B = BRK; if (!B.on) return; if (!ICE.run || ICE.run !== RUN || (GAME.state !== 'wave' && GAME.state !== 'cleared' && GAME.state !== 'paused')) { brkClear(); return; }
  B.t += dt; const thaw = ICE.on ? clamp((ICE.t - ICE.T) / ICE_THAW, 0, 1) : 1, wait = B.t < .7; if (!wait) B.u += BRK_SP * dt * clamp((B.t - .7) * 3, 0, 1);
  if (B.u >= B.len) { if (thaw >= 1) brkClear(); else B.g.visible = false; return; }
  const k = B.u / B.len, L = BRK_L * BOAT_S * .5; B.path.getPointAt(k, _bk); B.path.getTangentAt(k, _bt); const x = _bk.x, z = _bk.z, yaw = Math.atan2(_bt.x, _bt.z), fx = _bt.x, fz = _bt.z, solid = 1 - thaw;
  const ram = Math.pow(Math.abs(Math.sin(B.t * 2.1)), 3) * solid; /* it rides up on the ice and drops through it, again and again */
  B.g.visible = !wait; B.g.position.set(x, waveH(x, z, GAME.time) * .5 + ram * .5, z); B.g.rotation.set(-ram * .045, yaw, Math.sin(B.t * 1.4) * .02, 'YXZ'); for (const r of B.radar) r.rotation.y += dt * 2.4;
  B.U.uHd.value = B.u + L * .7; B.U.uFd.value = solid; B.U.uTm.value = GAME.time; B.ch.visible = solid > 0 && !wait; if (wait) return;
  if (!B.horn && Math.abs(x) < 95) { B.horn = 1; try { AU.tone(110, 104, 1.3, .16, 'sawtooth'); AU.tone(147, 140, 1.3, .1, 'sawtooth'); } catch (_) { } bannerText('Icebreaker coming through!', MOBILE ? 'Tap the containers it drops' : 'Click the containers it drops'); }
  /* ice thrown up at the bow, white water at the stern, smoke from the funnel */
  const bx = x + fx * L * .95, bz = z + fz * L * .95; if (solid > .3) { for (let i = 0; i < 3; i++) if (R() < dt * 38) { const s = R() < .5 ? -1 : 1, o = rr(2, 8); FX.add(bx - fx * o + fz * s * o * .55, .5, bz - fz * o - fx * s * o * .55, fz * s * rr(3, 9), rr(3, 8), -fx * s * rr(3, 9), rr(.5, 1), rr(.5, 1.3), .3, .86, .95, 1, .95, .3, 15); } if (R() < dt * 7) try { AU.noise(.25, 'lowpass', 420, .06, .8); } catch (_) { } }
  if (R() < dt * 40) FX.add(x - fx * L + rr(-3, 3), .5, z - fz * L + rr(-3, 3), -fx * rr(1, 5), rr(.5, 2), -fz * rr(1, 5), rr(1, 2), 1.6, 4.5, .93, .97, 1, .6, .8, 1); if (R() < dt * 14) FX.add(x - fx * -1, 17, z - fz * -1, -fx * 3 + rr(-.5, .5), rr(2, 4), -fz * 3, rr(1.6, 2.8), 1.4, 5, .32, .33, .36, .45, .4, -.4);
  /* boats in its way are eased aside, whether or not they are stuck */
  for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat')) continue; const dx = b.x - x, dz = b.z - z, al = dx * fx + dz * fz, ac = dx * fz - dz * fx, w = BRK_B * BOAT_S * .5 + b.r * .8 + 1; if (al < -L - b.r || al > L + b.r + 8 || Math.abs(ac) > w) continue; const s = ac < 0 ? -1 : 1, m = Math.min(w - Math.abs(ac), 22 * dt); b.x += fz * s * m; b.z = Math.max(b.z - fx * s * m, landZ(b.x) + 12); }
  while (B.n < B.next.length && B.u >= B.next[B.n]) { const m = B.box[B.n++]; m.visible = false; const px = x - fx * (L + 3), pz = z - fz * (L + 3); const a = dropAdd(null, px, pz, { box: true, vx: -fx * 2, vz: -fz * 2 || .01 }); a.y = 3.5; waterSplash(px, pz, 1.3); try { AU.splash(); } catch (_) { } }
}
function brkClear() { BRK.on = false; if (BRK.g) BRK.g.visible = false; if (BRK.ch) BRK.ch.visible = false; }
Object.assign(window.REFORT, { BRK, brkStart, brkClear, brkRoute });
