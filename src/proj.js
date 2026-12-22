// ================= projectile models and trails (v1.46) =================
// Detailed shells, mortar bombs, rockets, aircraft bombs and tracer rounds, plus camera-facing ribbon trails:
// rockets leave a thick billowing smoke trail behind a flickering exhaust flame, shells a faint vapour wake and
// tracer rounds a hot streak. Trails live in game time, so they hang in the air during the slow-motion bullet cam.
var PJ = {};
{
  const env = (typeof GN !== 'undefined' && GN.env) || null;
  const sm = (c, r, m, o) => std(Object.assign({ color: c, roughness: r, metalness: m, envMap: env, envMapIntensity: .9 }, o || {}));
  const paintTex = (base, band) => tex(64, 128, (g) => { g.fillStyle = base; g.fillRect(0, 0, 64, 128); for (let i = 0; i < 500; i++) { g.globalAlpha = R() * .12; g.fillStyle = R() < .5 ? '#000' : '#fff'; g.fillRect(R() * 64, R() * 128, 1, 1); } g.globalAlpha = 1; if (band) { g.fillStyle = band; g.fillRect(0, 70, 64, 10); } g.fillStyle = 'rgba(240,236,220,.7)'; g.fillRect(8, 30, 20, 3); g.fillRect(8, 36, 14, 3); }, 1, 1);
  PJ.olive = sm(0xffffff, .55, .3, { map: paintTex('#5a6040', '#d8b22a') });
  PJ.oliveM = sm(0xffffff, .6, .25, { map: paintTex('#4d5536', '#d8b22a') });
  PJ.grey = sm(0xffffff, .5, .35, { map: paintTex('#7b8288', '#c9302a') });
  PJ.white = sm(0xe9e6dc, .45, .2);
  PJ.dark = sm(0x2a2d31, .4, .7);
  PJ.brass = sm(0xc9a048, .25, .95, { envMapIntensity: 1.3 });
  PJ.copper = sm(0xb8683a, .28, .95, { envMapIntensity: 1.3 });
  PJ.red = sm(0xb3241e, .45, .3);
  PJ.yellow = sm(0xd9b02a, .5, .2);
  PJ.glowO = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  PJ.glowY = new THREE.MeshBasicMaterial({ color: 0xfff0b0, transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
  PJ.glowR = new THREE.MeshBasicMaterial({ color: 0xff7a30, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false });
  // geometry helpers: a lathe along +z and a fin plate
  const lz = (pts, seg = 18) => { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(.0005, p[0]), p[1])), seg); g.rotateX(Math.PI / 2); return g; };
  const fin = (h, l, t, sweep) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(l, 0); s.lineTo(l - sweep, h); s.lineTo(l - sweep - l * .35, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }); g.translate(0, 0, -t / 2); g.rotateY(-Math.PI / 2); return g; };
  const add = (grp, geo, mat, x = 0, y = 0, z = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.z = rz; grp.add(m); return m; };
  /* a rocket used to be 13 separate parts, each drawn on its own. The plain painted parts are now joined into one mesh with their colours baked in */
  PJ.paint = sm(0xffffff, .45, .35, { vertexColors: true });
  PJ.glow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .95, blending: THREE.AdditiveBlending, depthWrite: false });
  const join = parts => { const P = [], N = [], C = [], c = new THREE.Color(), m = new THREE.Matrix4(); let ix = 0;
    for (const [geo, col, z, rz] of parts) { const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (!g.attributes.normal) g.computeVertexNormals(); g.applyMatrix4(m.makeRotationZ(rz || 0).setPosition(0, 0, z || 0)); c.set(col); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; };
  const ring = (geo, col, z, n, off) => Array.from({ length: n }, (_, i) => [geo, col, z, i / n * TAU + off]);
  // ---- artillery shell (field gun and cannon turret): ogive nose, fuze, copper driving band, boat tail ----
  const shellBody = lz([[.0, -.42], [.1, -.42], [.13, -.36], [.13, .06], [.12, .2], [.095, .32], [.06, .41], [.035, .45]]);
  const shellFuze = lz([[.036, .445], [.03, .5], [.016, .55], [0, .565]], 12);
  const shellBand = lz([[.137, -.3], [.137, -.22]], 18);
  const shellBase = new THREE.CircleGeometry(.1, 14); shellBase.rotateY(Math.PI); shellBase.translate(0, 0, -.42);
  const shellTrim = join([[shellFuze, 0xc9a048], [shellBand, 0xb8683a], [shellBase, 0x2a2d31]]);
  PJ.shell = () => { const g = new THREE.Group(); add(g, shellBody, PJ.olive); add(g, shellTrim, PJ.paint); return g; };
  // ---- mortar bomb: teardrop body, tail boom with fins, fuze ----
  const mbBody = lz([[0, -.15], [.09, -.12], [.17, .05], [.18, .2], [.15, .38], [.09, .5], [.04, .56]]);
  const mbFuze = lz([[.042, .555], [.036, .62], [.02, .66], [0, .67]], 12);
  const mbBoom = lz([[.05, -.6], [.05, -.13]], 10);
  const mbFin = fin(.17, .3, .012, .05);
const mbTrim = join([[mbFuze, 0xc9a048], [mbBoom, 0x2a2d31], ...ring(mbFin, 0x2a2d31, -.6, 6, 0)]);
  PJ.mortar = () => { const g = new THREE.Group(); add(g, mbBody, PJ.oliveM); add(g, mbTrim, PJ.paint); return g; };
  // ---- rocket: slim body, nose cone, canards, tail fins, nozzle and a flickering exhaust flame ----
  const rkBody = lz([[.0, -.5], [.055, -.5], [.06, -.46], [.06, .3], [.045, .42], [.02, .5], [0, .52]], 14);
  const rkBand = lz([[.062, .18], [.062, .25]], 14);
  const rkNoz = lz([[.03, -.5], [.045, -.58], [.05, -.6], [.035, -.6], [.022, -.52]], 12);
  const rkFin = fin(.12, .17, .008, .06), rkCan = fin(.06, .07, .006, .025);
  const flameG = new THREE.ConeGeometry(.045, .5, 10, 1, true); flameG.rotateX(-Math.PI / 2); flameG.translate(0, 0, -.85);
  const flameC = new THREE.ConeGeometry(.025, .26, 8, 1, true); flameC.rotateX(-Math.PI / 2); flameC.translate(0, 0, -.73);
  const rkAll = join([[rkBody, 0xe9e6dc], [rkBand, 0xb3241e], [rkNoz, 0x2a2d31], ...ring(rkFin, 0x2a2d31, -.5, 4, Math.PI / 4), ...ring(rkCan, 0x2a2d31, .22, 4, Math.PI / 4)]), rkFlame = join([[flameG, 0xffa040], [flameC, 0xfff0b0]]);
  PJ.rocket = () => { const g = new THREE.Group(); add(g, rkAll, PJ.paint); g.userData.flame = [add(g, rkFlame, PJ.glow)]; return g; };
  // ---- aircraft bomb: long body, ogive nose, box fin tail ----
  const abBody = lz([[0, -.7], [.12, -.6], [.2, -.3], [.22, .25], [.18, .55], [.09, .75], [0, .8]]);
  const abFin = new THREE.BoxGeometry(.02, .24, .34);
  PJ.bomb = () => { const g = new THREE.Group(); add(g, abBody, PJ.oliveM); for (let i = 0; i < 4; i++) { const w = new THREE.Group(); w.rotation.z = i / 4 * TAU; const f = new THREE.Mesh(abFin, PJ.dark); f.position.set(0, .2, -.76); w.add(f); g.add(w); } add(g, lz([[.23, -.95], [.23, -.85]], 16), PJ.dark); g.scale.setScalar(1.15); return g; };
  // ---- tracer round for the critical bullet cam: copper bullet with a burning tracer base ----
  const buBody = lz([[0, -.16], [.05, -.16], [.055, -.12], [.055, .02], [.045, .1], [.025, .17], [0, .2]], 14);
  const buBase = new THREE.SphereGeometry(.03, 10, 6); buBase.scale(1, 1, 1.5); buBase.translate(0, 0, -.17);
  const buHalo = new THREE.SphereGeometry(.045, 10, 6); buHalo.scale(1, 1, 2.6); buHalo.translate(0, 0, -.26);
  PJ.bullet = () => { const g = new THREE.Group(); add(g, buBody, PJ.copper); add(g, buBase, PJ.glowY); const h = add(g, buHalo, PJ.glowR); g.userData.flame = [h]; g.scale.setScalar(2.4); return g; };
}

// ================= ribbon trails =================
var trailTex = tex(64, 256, (g) => {
  // soft across the width, lumpy along the length
  for (let x = 0; x < 64; x++) { const e = Math.sin(x / 63 * Math.PI); g.fillStyle = `rgba(255,255,255,${(e * e).toFixed(3)})`; g.fillRect(x, 0, 1, 256); }
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 160; i++) { const r = 4 + R() * 14, x = R() * 64, y = R() * 256, gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
}, 1, 1, false);
var TRAIL_T = {
  smoke: { life: 2.6, w0: .35, w1: 2.6, c: [.86, .86, .84], a: .62, add: false, step: 2.2 },
  wake: { life: .8, w0: .12, w1: .7, c: [.92, .93, .95], a: .28, add: false, step: 2.5 },
  hot: { life: .25, w0: .09, w1: .05, c: [1, .62, .25], a: .95, add: true, step: 1.6 },
  tracer: { life: .32, w0: .08, w1: .03, c: [1, .55, .2], a: 1, add: true, step: 1.6 },
};
/* All the trails in the sky are two draw calls: one for smoke and vapour, one for fire. A trail is a chain of short pieces in a shared
   ring; a piece is written once when it is laid, and from then on the graphics card widens it, lifts it, turns it to the camera and
   fades it by its age. The processor only ever touches the piece just behind each rocket. When a lot is flying, pieces are laid
   longer and fade sooner, so a big barrage costs about the same as a small one. */
class TrailSys {
  constructor(N, add) {
    this.N = N; this.n = 0; this.end = 0; this.lo = 1e9; this.hi = -1;
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 1, 3, 2]);
    const at = (k, sz) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * sz), sz).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; };
    this.at = [at('p0', 4), at('p1', 4), at('d0', 4), at('d1', 4), at('q', 4), at('c', 4)]; g.instanceCount = 0;
    this.mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog), { uT: { value: 0 }, map: { value: trailTex } }),
      /* p0, p1: the two ends and when each was laid. d0, d1: the way the trail runs at each end, and how far along it is. q: life, width at the start and end, how much it rises. c: colour and strength */
      vertexShader: `attribute vec4 p0,p1,d0,d1,q,c;uniform float uT;varying vec4 vC;varying vec2 vU;
#include <fog_pars_vertex>
void main(){float e=position.x;vec4 P=mix(p0,p1,e),D=mix(d0,d1,e);float a=clamp((uT-P.w)/q.x,0.,1.);vU=vec2(position.y*.5+.5,D.w/6.);vC=vec4(c.rgb,c.a*(1.-a)*(1.-a));
if(q.x<=0.||uT-p1.w>q.x||uT<p0.w-.5){gl_Position=vec4(2.,2.,2.,1.);return;}
vec3 v=normalize(cameraPosition-P.xyz),s=cross(normalize(D.xyz+vec3(0.,0.,1e-5)),v);s/=max(length(s),1e-4);
vec3 w=P.xyz+s*position.y*mix(q.y,q.z,sqrt(a))*(.86+.28*fract(D.w*.37));w.y+=a*q.w;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
      fragmentShader: `uniform sampler2D map;varying vec4 vC;varying vec2 vU;
#include <fog_pars_fragment>
void main(){vec4 t=texture2D(map,vU);gl_FragColor=vec4(vC.rgb*t.rgb,vC.a*t.a);if(gl_FragColor.a<.004)discard;
#include <tonemapping_fragment>
#include <encodings_fragment>
#include <fog_fragment>
}` });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; this.mesh.visible = false; scene.add(this.mesh);
  }
  touch(i) { if (i < this.lo) this.lo = i; if (i > this.hi) this.hi = i; }
  /* lay the next piece of a trail, from its last point */
  lay(tr, x, y, z, t) {
    const T = tr.T, k = this.n++, i = k % this.N, [p0, p1, d0, d1, q, c] = this.at.map(a => a.array), o = i * 4; let dx = x - tr.x, dy = y - tr.y, dz = z - tr.z; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
    let mx = dx, my = dy, mz = dz; if (tr.k >= 0 && k - tr.k < this.N) { const j = (tr.k % this.N) * 4; mx += d1[j]; my += d1[j + 1]; mz += d1[j + 2]; d1[j] = mx; d1[j + 1] = my; d1[j + 2] = mz; this.touch(j / 4); } // round the joint: both pieces share the direction between them
    const life = T.life * tr.q; p0[o] = tr.x; p0[o + 1] = tr.y; p0[o + 2] = tr.z; p0[o + 3] = tr.t; d0[o] = mx; d0[o + 1] = my; d0[o + 2] = mz; d0[o + 3] = tr.v;
    q[o] = life; q[o + 1] = T.w0; q[o + 2] = T.w1; q[o + 3] = T.add ? 0 : .8; c[o] = T.c[0]; c[o + 1] = T.c[1]; c[o + 2] = T.c[2]; c[o + 3] = T.a; tr.k = k; this.tip(tr, x, y, z, t); this.end = Math.max(this.end, t + T.life);
  }
  /* the piece behind the rocket stretches to keep up with it */
  tip(tr, x, y, z, t) {
    if (tr.k < 0 || this.n - tr.k > this.N) return; const i = tr.k % this.N, o = i * 4, p1 = this.at[1].array, d1 = this.at[3].array, dx = x - tr.x, dy = y - tr.y, dz = z - tr.z, l = Math.hypot(dx, dy, dz);
    p1[o] = x; p1[o + 1] = y; p1[o + 2] = z; p1[o + 3] = t; if (l > 1e-4) { d1[o] = dx / l; d1[o + 1] = dy / l; d1[o + 2] = dz / l; } d1[o + 3] = tr.v + l; this.touch(i);
  }
  frame(t) {
    this.mat.uniforms.uT.value = t; if (!this.n) return; if (t > this.end) { this.mesh.visible = false; this.n = 0; this.g.instanceCount = 0; this.lo = 1e9; this.hi = -1; this.run = (this.run | 0) + 1; return; }
    this.mesh.visible = true; this.g.instanceCount = Math.min(this.n, this.N); if (this.hi < 0) return;
    for (const a of this.at) { a.updateRange.offset = this.lo * 4; a.updateRange.count = (this.hi - this.lo + 1) * 4; a.needsUpdate = true; } this.lo = 1e9; this.hi = -1;
  }
}
var TRS = [new TrailSys(MOBILE ? 3000 : 6000, false), new TrailSys(MOBILE ? 1200 : 2400, true)], TR_Q = 1, TR_N = 0;
function trailNew(type) { const T = TRAIL_T[type]; return { T, sys: TRS[T.add ? 1 : 0], x: 0, y: 0, z: 0, t: -1, v: R() * 6, k: -1, q: TR_Q, run: -1 }; }
function trailPush(tr, p, t) {
  if (tr.t < 0 || tr.run !== (tr.sys.run | 0)) { tr.run = tr.sys.run | 0; tr.x = p.x; tr.y = p.y; tr.z = p.z; tr.t = t; tr.k = -1; tr.open = false; return; }
  const d = Math.hypot(p.x - tr.x, p.y - tr.y, p.z - tr.z);
  if (!tr.open) { if (d < .05) return; tr.q = TR_Q; tr.sys.lay(tr, p.x, p.y, p.z, t); tr.open = true; } else tr.sys.tip(tr, p.x, p.y, p.z, t);
  if (d >= tr.T.step * (2 - TR_Q)) { tr.v += d; tr.x = p.x; tr.y = p.y; tr.z = p.z; tr.t = t; tr.open = false; }
}
/* loose puffs a projectile sheds on the way: so many a second, thinned out as the sky fills */
function pjShed(dt, rate) { return R() < dt * rate * TR_Q * TR_Q * (SET.fx || 1); }
// which trails a projectile gets
function pjTrails(p) {
  if (p.trs) return p.trs;
  const k = p.k, m = p.m; p.trs = [];
  if (p.lite) return p.trs;
  if (k === 'rocket' || (k === 'shell' && p.orient)) { p.trs.push(trailNew('smoke'), trailNew('hot')); }
  else if (k === 'kcb') { p.trs.push(trailNew('tracer'), trailNew('wake')); }
  else if ((k === 'shell' || k === 'cshell' || k === 'gshell') && !p.spin) { p.trs.push(trailNew('wake')); if (p.kc) p.trs.push(trailNew('hot')); }
  return p.trs;
}
// called every frame from updateProj with game time
function updateTrails(dt) {
  if (!TRS || !TRAIL_T) return;
  const t = GAME.time || 0; TR_N = 0; for (const p of PROJ) if (!p.lite) TR_N++;
  TR_Q = clamp(1.25 - TR_N / 60, .4, 1) * (POTATO ? .5 : 1); /* full trails up to 15 in the air, thinning to two fifths by 50 */
  for (const p of PROJ) {
    if (!p.m || !p.m.visible || p.k === 'torp' || p.k === 'sub' || p.k === 'jet' || p.k === 'ajet' || p.k === 'chop') continue;
    for (const tr of pjTrails(p)) trailPush(tr, p.m.position, t);
    const fl = p.m.userData && p.m.userData.flame; if (fl) for (const f of fl) { const s = .75 + R() * .5; f.scale.set(1 + R() * .3, 1 + R() * .3, s); }
  }
  for (const S of TRS) S.frame(t);
}
// point a projectile model along its flight
var _pjPrev = new THREE.Vector3();
function pjAim(p, prevX, prevY, prevZ) { const q = p.m.position; if (Math.abs(q.x - prevX) + Math.abs(q.y - prevY) + Math.abs(q.z - prevZ) < 1e-5) return; _pjPrev.set(q.x * 2 - prevX, q.y * 2 - prevY, q.z * 2 - prevZ); p.m.lookAt(_pjPrev); }

/* ---- contact test: does a segment (last frame to this frame, plus the nose) touch a live boat's hull? ---- */
var _pjRc = null, _pjPrev = new THREE.Vector3(), _pjDir = new THREE.Vector3();
function pjHitBoat(a, b, nose) {
  if (!_pjRc) { _pjRc = new THREE.Raycaster(); _pjRc.camera = camera; }
  _pjDir.subVectors(b, a); const len = _pjDir.length(); if (len < 1e-5) return null; _pjDir.divideScalar(len);
  let best = null, bd = len + nose;
  for (const bt of boats) {
    if (bt.dead || (bt.state !== 'go' && bt.state !== 'retreat' && bt.state !== 'cross')) continue;
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    if (Math.hypot(bt.x - mx, bt.z - mz) > bt.r * 1.3 + len / 2 + nose + 2) continue;
    if (Math.min(a.y, b.y) > 14) continue;
    bt.g.updateMatrixWorld(true); _pjRc.set(a, _pjDir); _pjRc.near = 0; _pjRc.far = bd;
    const hs = _pjRc.intersectObject(bt.g, true);
    for (const h of hs) { if (!h.object.isMesh || !h.object.visible) continue; if (h.distance < bd) { bd = h.distance; best = { pt: h.point.clone(), dir: _pjDir.clone(), boat: bt }; } break; }
  }
  return best;
}
Object.assign(window.REFORT, { PJ, PROJ, FX, FXA, renderer, updateTrails, TRS, THREE });
