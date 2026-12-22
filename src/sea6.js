/* ================= Update 6: the rolling sea =================
   A swell that comes in from the Channel, bends round to meet the beach, steepens, breaks and runs up the shingle.
   The height of the water is one formula, written once in JS (s6Height, which everything afloat asks through waveH) and once in
   GLSL (S6_GLSL, which shapes the mesh on the graphics card). Both read the same numbers in S6W, so a boat always sits on the
   water that is drawn. Phases run towards the shore: a crest is where the phase of the first wave passes a quarter turn. */
const v6On = () => v6Go('refort.v6sea') && (SET.sea === 'new' || (SET.sea !== 'old' && SET.quality !== 'low' && lsGet('refort.v6slow') !== '1'));
/* Automatic: if the game keeps running below 22 frames a second during a wave, the lighter calm sea takes over and stays until the player picks a sea in Settings */
function s6Watch(dt) {
  if (!S6.on || SET.sea !== 'auto' || GAME.state !== 'wave' || document.hidden || !FPS || !FPS.v) return;
  S6.slow = clamp((S6.slow || 0) + (FPS.v < 22 ? 1 : -1.5) * Math.min(dt, .5), 0, 10); if (S6.slow < 10) return;
  S6.slow = 0; lsSet('refort.v6slow', '1'); bannerText('Switched to the calm sea', 'It runs faster on this device. You can change it back in Settings');
}
var S6 = { on: false, m: null, amp: 1, amp0: 1, size: 1, ph: new Float32Array(8), U: null, uWet: { value: 0 } };
try { S6.size = +(lsGet('refort.v6size') || 1) || 1; } catch (e) { }
/* [height, k across, k towards the shore, speed, fade from z, fade to z]: 46 m, 31 m, 17 m and 9.5 m long */
const S6W = [[.74, .10, 46, 640, 1040], [.36, -.26, 31, 480, 900], [.20, .62, 17, 220, 460], [.11, -.82, 9.5, 90, 200]].map(([a, dir, len, f0, f1]) => { const k = TAU / len; return { a, kx: k * Math.sin(dir), kz: k * Math.cos(dir), k, w: Math.sqrt(9.81 * k) * .92, f0, f1 }; });
const S6_L = 26, S6_SH = 2, S6_U0 = 5.743, S6_SL = .2421; // length over which the swell shortens, how much, the waterline on the beach, the slope of the beach
const S6_X = 1000, S6E = new Float32Array(S6_X * 2 + 1), S6N = new Float32Array(S6_X * 2 + 1);
for (let i = 0; i <= S6_X * 2; i++) S6E[i] = edgeZ0(i - S6_X);
for (let i = 0; i <= S6_X * 2; i++) { const a = Math.max(0, i - 9), b = Math.min(S6_X * 2, i + 9), s = (S6E[b] - S6E[a]) / (b - a); S6N[i] = 1 / Math.sqrt(1 + s * s); }
const _s6 = { u: 0, n: 1, d: 0, calm: 0, beach: 1 };
function s6Ss(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
/* where a point is: u metres out from the waterline along z, d the true distance, whether it is inside the harbour, whether there is a beach */
function s6At(x, z) {
  const f = clamp(x + S6_X, 0, S6_X * 2 - 1.001), i = f | 0, k = f - i; const e = S6E[i] + (S6E[i + 1] - S6E[i]) * k, n = S6N[i] + (S6N[i + 1] - S6N[i]) * k;
  _s6.u = z - e - S6_U0; _s6.n = n; _s6.d = Math.max(-6, _s6.u * n); _s6.calm = 0; _s6.beach = 1;
  if (HARB.on && x > HARB.x0 - 5 && x < HARB.x1 + 5) { const s = s6Ss(HARB.x0 - 3, HARB.x0 + 1, x) * (1 - s6Ss(HARB.x1 - 1, HARB.x1 + 3, x)); _s6.calm = s * (1 - s6Ss(64, 86, z)); _s6.beach = 1 - s6Ss(HARB.x0 - 4.5, HARB.x0 - 2.5, x) * (1 - s6Ss(HARB.x1 + 2.5, HARB.x1 + 4.5, x)); }
  return _s6;
}
function s6Phase(x, z, d, i) { const w = S6W[i]; return w.kx * x + w.kz * z - (i < 2 ? S6_SH * w.k * S6_L * Math.exp(-Math.max(d, -6) / S6_L) : 0) + S6.ph[i]; }
function s6Runup(x) { return 3.7 * S6.amp * (.72 + .2 * Math.sin(x * .083 + S6.ph[5]) + .1 * Math.sin(x * .31 - S6.ph[6])); }
function s6Height(x, z) {
  const q = s6At(x, z), d = q.d, near = Math.exp(-Math.max(d, 0) / S6_L), p = S6.ph;
  const env = (1 + 1.05 * Math.exp(-(((d - 15) / 12) ** 2))) * (.2 + .8 * s6Ss(-1, 13, d));
  const grp = .76 + .16 * Math.sin(x * .021 + z * .011 + p[4]) + .1 * Math.sin(x * .047 - z * .006 - p[5]);
  let h = 0;
  { const w = S6W[0], ph = s6Phase(x, z, d, 0), nk = Math.pow(near, .55), s = Math.sin(ph + (.14 + .74 * nk) * Math.sin(ph)); h += w.a * env * grp * (2 * Math.pow((s + 1) * .5, 1.5 + nk) - .85 + .17 * nk) * (1 - s6Ss(w.f0, w.f1, z)); }
  for (let i = 1; i < 4; i++) { const w = S6W[i]; if (z < w.f1) h += w.a * (1 - near * .72) * Math.sin(s6Phase(x, z, d, i)) * (1 - s6Ss(w.f0, w.f1, z)); }
  h *= S6.amp * (1 - .6 * q.calm);
  if (q.beach > .5 && q.u < 3) { // the wash running up the shingle and back
    let T = (s6Phase(x, z - q.u, 0, 0) - Math.PI / 2) / TAU; T -= Math.floor(T); const R = s6Runup(x) * Math.sin(Math.PI * Math.pow(T, .55)), b = -S6_SL * q.u;
    h = Math.max(h, q.u > -R ? b + .06 + .1 * s6Ss(-R, -R + 2, q.u) : b - .3);
  }
  return h;
}
const _g = v => { const s = String(+v.toFixed(6)); return /[.e]/.test(s) ? s : s + '.'; };
const S6_GLSL = `
uniform float uAmp;uniform float uPh[8];uniform vec4 uRg[4]; /* uRg: rings from a heavy splash (dragonphys.js): x, z, height, age */
float s6ph0(vec2 p,float d){return ${_g(S6W[0].kx)}*p.x+${_g(S6W[0].kz)}*p.y-${_g(S6_SH * S6W[0].k * S6_L)}*exp(-max(d,-6.)/${_g(S6_L)})+uPh[0];}
float s6run(float x){return 3.7*uAmp*(.72+.2*sin(x*.083+uPh[5])+.1*sin(x*.31-uPh[6]));}
float s6T(float ph){return fract((ph-1.5707963)/6.2831853);}
float s6R(vec2 p,float u){return s6run(p.x)*sin(3.14159265*pow(s6T(s6ph0(vec2(p.x,p.y-u),0.)),.55));}
/* p: x,z  a: u, n, calm, beach */
float s6h(vec2 p,vec4 a){
  float d=max(-6.,a.x*a.y),near=exp(-max(d,0.)/${_g(S6_L)});
  float e1=(d-15.)/12.,env=(1.+1.05*exp(-e1*e1))*(.2+.8*smoothstep(-1.,13.,d));
  float grp=.76+.16*sin(p.x*.021+p.y*.011+uPh[4])+.1*sin(p.x*.047-p.y*.006-uPh[5]);
  float ph=s6ph0(p,d),nk=pow(near,.55),s=sin(ph+(.14+.74*nk)*sin(ph));
  float h=${_g(S6W[0].a)}*env*grp*(2.*pow(max((s+1.)*.5,0.),1.5+nk)-.85+.17*nk)*(1.-smoothstep(${_g(S6W[0].f0)},${_g(S6W[0].f1)},p.y));
  float o=1.-near*.72;
  ${[1, 2, 3].map(i => { const w = S6W[i]; return `h+=${_g(w.a)}*o*sin(${_g(w.kx)}*p.x+${_g(w.kz)}*p.y${i === 1 ? `-${_g(S6_SH * w.k * S6_L)}*exp(-max(d,-6.)/${_g(S6_L)})` : ''}+uPh[${i}])*(1.-smoothstep(${_g(w.f0)},${_g(w.f1)},p.y));`; }).join('\n  ')}
  h*=uAmp*(1.-.6*a.z);
  for(int i=0;i<4;i++){vec4 g=uRg[i];if(g.z<=0.)continue;float rd=distance(p,g.xy)-3.-g.w*9.,rq=rd/(3.2+g.w*1.1);h+=g.z*exp(-g.w*.85-rq*rq)*cos(rd*.62)*min(1.,g.w*4.);}
  if(a.w>.5&&a.x<3.){float R=s6R(p,a.x),b=-${_g(S6_SL)}*a.x;h=max(h,mix(b-.3,b+.06+.1*smoothstep(-R,-R+2.,a.x),smoothstep(-R-.5,-R,a.x)));}
  return h;
}`;
/* the mesh: rows follow the shoreline, half a metre apart where the waves break and wider with distance; columns are closest in front of the fort */
function s6Geo() {
  const lo = MOBILE || (typeof SET !== 'undefined' && SET.quality === 'low'), NX = lo ? 200 : 380, R0 = lo ? .95 : .55, gr = lo ? 1.05 : 1.03, us = [];
  for (let u = -15; u < 34; u += R0) us.push(u); { let u = 34, s = R0; while (u < 1075) { us.push(u); s *= gr; u += s; } us.push(1075); }
  const NZ = us.length, pos = new Float32Array(NX * NZ * 3), A = new Float32Array(NX * NZ * 4), B = new Float32Array(NX * NZ * 3), idx = [], K = 3.2;
  for (let i = 0; i < NX; i++) { const x = 950 * Math.sinh(K * (i / (NX - 1) * 2 - 1)) / Math.sinh(K), e = edgeZ0(clamp(x, -S6_X, S6_X)) + S6_U0, notch = HARB.on && x > HARB.x0 - 1 && x < HARB.x1 + 1;
    for (let j = 0; j < NZ; j++) { const u = us[j], q = (j * NX + i); let z = e + u; if (u > 60) z = u + e * (1 - s6Ss(60, 1000, u)); if (notch && u < 0) z = lerp(e, HARB.zb - 2, u / -15);
      const s = s6At(x, z); pos[q * 3] = x; pos[q * 3 + 2] = z; A[q * 4] = s.u; A[q * 4 + 1] = s.n; A[q * 4 + 2] = s.calm; A[q * 4 + 3] = s.beach;
      const u1 = s.u, n1 = s.n, h2 = s6At(x + .5, z); B[q * 3] = (h2.u - u1) * 2; B[q * 3 + 1] = (h2.n - n1) * 2; B[q * 3 + 2] = s6Obst(x, z); } }
  for (let j = 0; j < NZ - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; if ((i + j) & 1) idx.push(a, c, b, b, c, d); else idx.push(a, c, d, a, d, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aS', new THREE.BufferAttribute(A, 4)); g.setAttribute('aG', new THREE.BufferAttribute(B, 3)); g.setIndex(idx); return g;
}
/* how close a point is to something solid that stands in the water: the harbour's piers and rubble */
function s6Obst(x, z) {
  let m = 99; if (typeof HB !== 'undefined' && HB && HB.col) for (const c of HB.col) { if (c.kind !== 'rocks' && c.kind !== 'pier') continue; const dx = Math.max(c.x0 - x, 0, x - c.x1), dz = Math.max(c.z0 - z, 0, z - c.z1); m = Math.min(m, Math.hypot(dx, dz)); }
  return 1 - s6Ss(0, 7, m);
}
/* ---------- textures: small ripples as slopes, and foam as a lace of cells; both tile without a seam ---------- */
function s6Data(N, fill, srgb) { const d = new Uint8Array(N * N * 4); fill(d, N); const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = MOBILE ? 4 : 8; t.needsUpdate = true; return t; }
function s6RippleTex() {
  let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  return s6Data(MOBILE ? 256 : 512, (d, N) => {
    const H = new Float32Array(N * N), cs = new Float32Array(N), sn = new Float32Array(N), cy = new Float32Array(N), sy = new Float32Array(N);
    for (let w = 0; w < 130; w++) { const f = 2 * Math.pow(17, r()), a = (r() + r() + r() - 1.5) * 1.9 + Math.PI / 2, fx = Math.round(f * Math.cos(a)), fy = Math.round(f * Math.sin(a)); if (!fx && !fy) continue; const am = Math.pow(Math.hypot(fx, fy), -1.12) * (.4 + r()), ph = r() * TAU;
      for (let i = 0; i < N; i++) { cs[i] = am * Math.cos(fx * i / N * TAU + ph); sn[i] = am * Math.sin(fx * i / N * TAU + ph); cy[i] = Math.cos(fy * i / N * TAU); sy[i] = Math.sin(fy * i / N * TAU); }
      for (let y = 0, q = 0; y < N; y++) { const c = cy[y], s = sy[y]; for (let x = 0; x < N; x++, q++) H[q] += sn[x] * c + cs[x] * s; } }
    let v = 0; for (let q = 0; q < N * N; q++) v += H[q] * H[q]; v = Math.sqrt(v / N / N); for (let q = 0; q < N * N; q++) H[q] = Math.exp(.6 * H[q] / v); // peaked crests over flat troughs, as wind ripples are
    const X = new Float32Array(N * N), Y = new Float32Array(N * N); let e = 0; for (let y = 0, q = 0; y < N; y++) for (let x = 0; x < N; x++, q++) { X[q] = H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]; Y[q] = H[(y + 1) % N * N + x] - H[(y + N - 1) % N * N + x]; e += X[q] * X[q] + Y[q] * Y[q]; }
    e = Math.sqrt(e / N / N / 2) * 3.4; for (let q = 0; q < N * N; q++) { d[q * 4] = clamp(127.5 + 127 * X[q] / e, 0, 255); d[q * 4 + 1] = clamp(127.5 + 127 * Y[q] / e, 0, 255); d[q * 4 + 2] = clamp(H[q] * 40, 0, 255); d[q * 4 + 3] = 255; }
  });
}
function s6FoamTex() {
  let sd = 91; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  return s6Data(MOBILE ? 256 : 512, (d, N) => {
    const wor = C => { const P = Array.from({ length: C * C }, () => [r(), r()]); return (x, y) => { const cx = Math.floor(x * C), cy = Math.floor(y * C); let a = 9, b = 9; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const q = P[((cy + j + C) % C) * C + (cx + i + C) % C], dx = cx + i + q[0] - x * C, dy = cy + j + q[1] - y * C, e = dx * dx + dy * dy; if (e < a) { b = a; a = e; } else if (e < b) b = e; } return Math.sqrt(b) - Math.sqrt(a); }; };
    const val = C => { const P = Array.from({ length: C * C }, r); return (x, y) => { x *= C; y *= C; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (a, b) => P[((b % C) + C) % C * C + ((a % C) + C) % C]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); }; };
    const w1 = wor(9), w2 = wor(21), w3 = wor(48), n1 = val(5), n2 = val(11), n3 = val(27), n4 = val(90);
    for (let j = 0, q = 0; j < N; j++) for (let i = 0; i < N; i++, q++) { const x0 = i / N, y0 = j / N, x = (x0 + (n2(x0, y0) - .5) * .05 + (n3(x0, y0) - .5) * .018 + 1) % 1, y = (y0 + (n2(y0, x0) - .5) * .05 + (n3(y0, x0) - .5) * .018 + 1) % 1;
      const l = 1 - Math.min(1, w1(x, y) * 1.9), m = 1 - Math.min(1, w2(x, y) * 1.8), f = 1 - Math.min(1, w3(x, y) * 1.5), n = n1(x0, y0) * .5 + n2(x0, y0) * .3 + n3(x0, y0) * .2;
      d[q * 4] = 255 * clamp(Math.pow(l, 1.6) * .5 + Math.pow(m, 1.5) * .32 + f * .16 + (n - .5) * .5 + .06, 0, 1); /* the lace: cell walls stay longest as foam thins */
      d[q * 4 + 1] = 255 * n; d[q * 4 + 2] = 255 * clamp(f * .6 + n4(x0, y0) * .5, 0, 1); d[q * 4 + 3] = 255; }
  });
}
/* ---------- the water ---------- */
function s6Material() {
  const K = WM.sky.material.uniforms;
  S6.U = { uAmp: { value: 1 }, uPh: { value: S6.ph }, uRg: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uT: { value: 0 }, uRip: { value: s6RippleTex() }, uFoam: { value: s6FoamTex() }, uTop: K.top, uMid: K.mid, uHor: K.hor, uSunD: K.sun, uTint: { value: new THREE.Color(1, 1, 1) }, uHoles: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uSt: { value: [0, 1, 2, 3, 4, 5, 6, 7].map(() => new THREE.Vector4()) }, uWk: { value: null }, uWkC: { value: new THREE.Vector4(0, 0, 1, 0) }, uSky: { value: 1 }, uGl: { value: 1 }, uStorm: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .2, metalness: 0, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, S6.U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec4 aS;attribute vec3 aG;varying vec3 vW;varying vec4 vS;varying vec3 vN6;varying float vOb;varying float vHt;
${S6_GLSL}`)
      .replace('#include <beginnormal_vertex>', `
vec4 sS=aS;float hC=s6h(position.xz,sS);const float eE=.5;
float hX=s6h(position.xz+vec2(eE,0.),sS+vec4(aG.xy*eE,0.,0.)),hZ=s6h(position.xz+vec2(0.,eE),sS+vec4(eE,0.,0.,0.));
vec3 objectNormal=normalize(vec3(hC-hX,eE,hC-hZ));vN6=objectNormal;`)
      .replace('#include <begin_vertex>', `
vec3 transformed=vec3(position.x,hC,position.z);
{float dd=sS.x*sS.y,lz=smoothstep(26.,14.,dd)*smoothstep(1.,6.,dd)*sS.w,f=max(hC,0.);transformed.z-=lz*f*f*.55;} /* the crest leans over as it breaks */
vHt=hC;vOb=aG.z;vS=sS;vW=transformed;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vW;varying vec4 vS;varying vec3 vN6;varying float vOb;varying float vHt;
uniform float uT,uSky,uStorm,uGl;uniform sampler2D uRip,uFoam,uWk;uniform vec3 uTop,uMid,uHor,uSunD,uTint;uniform vec4 uHoles[4];uniform vec4 uSt[8];uniform vec4 uWkC;
${S6_GLSL}
vec3 s6sky(float h){return mix(mix(uHor,uMid,smoothstep(0.,.14,h)),uTop,smoothstep(.1,.65,h));}
vec3 gN;float gFoam,gRough,gAl;
vec3 directGlow(float g){return vec3(1.,.96,.88)*g*.55*uGl;}`)
      .replace('void main() {', 'void main() {\nfor(int i=0;i<4;i++){if(uHoles[i].w>0.&&distance(vW.xz,uHoles[i].xy)<uHoles[i].z)discard;}')
      .replace('#include <map_fragment>', `
{ vec2 p=vW.xz;float dist=distance(cameraPosition,vW),d=vS.x*vS.y,beach=smoothstep(.4,.9,vS.w);
  float ph=s6ph0(p,d),T=s6T(ph);
  /* ripples: three sizes sliding over each other, the smallest only close by */
  vec3 r1=texture2D(uRip,p/23.+uT*vec2(.004,.030)).xyz-.5,r2=texture2D(uRip,mat2(.8,.6,-.6,.8)*p/8.3+uT*vec2(-.018,.062)).xyz-.5,r3=texture2D(uRip,mat2(.6,-.8,.8,.6)*p/71.+uT*vec2(.004,.011)).xyz-.5;
  vec2 sl=r1.xy*.62+vec2(.8*r2.x-.6*r2.y,.6*r2.x+.8*r2.y)*.50*smoothstep(170.,20.,dist)+r3.xy*.36;
  sl*=(.75+.5*uStorm)*mix(1.,.45,vS.z)*mix(.55,1.,smoothstep(0.,8.,d));
  /* foam: each stretch of water remembers how long ago a crest went by (T), and the foam a breaker leaves thins out from there */
  vec3 f3=texture2D(uFoam,mat2(.6,.8,-.8,.6)*p/3.7).xyz;float cl=smoothstep(75.,12.,dist);vec3 f1=texture2D(uFoam,p/13.+uT*vec2(.0,.006)).xyz,f2=texture2D(uFoam,mat2(.8,.6,-.6,.8)*p/34.).xyz;
  float jag=texture2D(uFoam,p/61.).y-.5,ub=(17.+4.*sin(p.x*.041+uPh[5]*.6)+16.*jag)*mix(.8,1.25,clamp(uAmp-.6,0.,1.));
  float bz=smoothstep(ub+2.,ub-3.,d)*beach,Tj=clamp(T+(f2.y-.5)*.30*smoothstep(.0,.12,T),0.,1.),trail=.78*exp(-Tj*mix(2.2,4.5,smoothstep(4.,18.,d)))+.5*exp(-T*16.)+smoothstep(.93+.05*(f2.y-.5),.985,T);
  float F=bz*min(trail,1.)*1.05+beach*smoothstep(16.,0.,d)*.16;
  { float R=s6R(p,vS.x),e=vS.x+R;F=max(F,beach*smoothstep(3.,.5,vS.x)*(smoothstep(1.3,.1,e)*.85+.25*smoothstep(3.6,.4,e)));gAl=mix(1.,smoothstep(-.05,.3,e),beach*step(vS.x,2.)); }
  /* white horses out at sea, where a sharp crest and a gust meet */
  float gust=f2.y*.6+texture2D(uFoam,p/140.+uT*vec2(.002,-.006)).y*.8;
  F=max(F,smoothstep(.62,1.15,vHt/max(uAmp,.3))*smoothstep(.78,.98,gust+.16*uStorm)*(.62+.3*uStorm)*smoothstep(520.,160.,p.y));
  /* against the harbour stone and the sea stacks */
  F=max(F,vOb*(.42+.32*smoothstep(-.3,.7,vHt)));
  for(int i=0;i<8;i++)if(uSt[i].w>0.){float q=distance(p,uSt[i].xy)-uSt[i].z;F=max(F,uSt[i].w*smoothstep(6.,0.,q)*(.5+.3*sin(ph)));}
  vec2 wu=(p-uWkC.xy)/uWkC.z+.5;float wk=0.;if(uWkC.w>0.&&wu.x>0.&&wu.x<1.&&wu.y>0.&&wu.y<1.){wk=texture2D(uWk,wu).r*smoothstep(0.,.06,min(min(wu.x,1.-wu.x),min(wu.y,1.-wu.y)));wk=1.-exp(-wk*1.15);F=max(F,wk);}
  F=clamp(F,0.,1.1);float pat=mix(f1.x,f1.x*.6+f2.x*.4,.5)+(f3.x-.36)*.34*cl;
  gFoam=smoothstep(1.-F-.16,1.-F+.20,pat)*smoothstep(0.,.10,F);
  gFoam=max(gFoam,smoothstep(.80,1.08,F)*(.72+.28*f1.z));
  gN=normalize(vN6+vec3(-sl.x,0.,-sl.y)*(1.-gFoam*.4)+vec3(f1.z-.5+(f3.z-.5)*cl,0.,f1.x-.5+(f3.x-.4)*cl)*gFoam*.55);
  vec3 V=normalize(cameraPosition-vW);
  /* the colour of the water itself: green over the shingle, dark blue-green offshore, lit through at the crests */
  float dp=mix(1.,smoothstep(-2.,46.,d),1.);vec3 deep=vec3(.008,.030,.043),mid=vec3(.026,.078,.083),shal=vec3(.125,.165,.135);
  vec3 wc=mix(mix(shal,mid,smoothstep(0.,.42,dp)),deep,smoothstep(.3,1.,dp));
  float hh=clamp(vHt/max(uAmp,.3)*.55+.25,0.,1.3),thru=pow(max(dot(-V.xz,normalize(uSunD.xz+1e-4)),0.),2.);
  wc+=vec3(.018,.056,.045)*hh*hh*(.45+1.1*thru)*(1.-.4*gFoam);
  wc=mix(wc,wc*1.5+vec3(.02,.05,.045),smoothstep(.12,.5,F)*(1.-gFoam)*.6); /* air left in the water */
  wc*=uTint*(.80+.34*smoothstep(.34,.66,texture2D(uFoam,p/620.+uT*vec2(.0011,.0004)).y));
  float rf=smoothstep(40.,500.,dist);gRough=mix(mix(.31,.38,rf),.92,gFoam);
  diffuseColor.rgb=mix(wc,vec3(.56,.625,.645)*(.70+.30*f1.z+.26*(f3.z-.4)*cl+.22*(pat-.4)),gFoam);
  float th=vS.x*${_g(S6_SL)}+vW.y;diffuseColor.a=mix(1.,max(gFoam,smoothstep(.0,.75,th)*.75+.22),beach*step(vS.x,6.))*gAl; }`)
      /* the sun's shadow map only covers the fort: its edge is faded out, so no straight line shows on the water */
      .replace('#include <shadowmap_pars_fragment>', `#include <shadowmap_pars_fragment>
#ifdef USE_SHADOWMAP
float s6Sh(sampler2D m,vec2 z,float b,float r,vec4 c){vec3 q=c.xyz/c.w;vec2 e=min(q.xy,1.-q.xy);return mix(1.,getShadow(m,z,b,r,c),smoothstep(0.,.14,min(e.x,e.y)));}
#endif`)
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('getShadow( directionalShadowMap[ i ]', 's6Sh( directionalShadowMap[ i ]'))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gRough;')
      .replace('#include <normal_fragment_maps>', 'normal=normalize((viewMatrix*vec4(gN,0.)).xyz);')
      .replace('#include <output_fragment>', `
{ vec3 V=normalize(cameraPosition-vW);float nv=max(dot(gN,V),.0);float fr=.02+.98*pow(1.-nv,5.*exp(-2.2*gRough))/(1.+18.*pow(gRough,1.5));
  vec3 R=reflect(-V,gN);float gl6=pow(max(dot(R,normalize(uSunD)),0.),260.)*smoothstep(-.02,.12,uSunD.y);outgoingLight+=directGlow(gl6)*(1.-gFoam);outgoingLight=mix(outgoingLight,s6sky(max(R.y,0.)+gRough*.12)*uSky,clamp(fr,0.,1.)*(1.-gFoam)); }
#include <output_fragment>`);
  };
  return m;
}
/* ---------- things that float ----------
   A hull rests on the water under its whole length and beam, not on one point: bow, stern and both sides are sampled, and longer hulls
   answer more slowly. */
function s6Ride(o, x, z, yaw, L, B, t, dt) {
  const fx = Math.sin(yaw), fz = Math.cos(yaw), l = L * .42, b = B * .5, c = waveH(x, z, t), wb = waveH(x + fx * l, z + fz * l, t), ws = waveH(x - fx * l, z - fz * l, t), wl = waveH(x - fz * b, z + fx * b, t), wr = waveH(x + fz * b, z - fx * b, t);
  const r = o.s6r || (o.s6r = { y: c, p: 0, r: 0, w: c }), k = Math.min(1, dt * 13 / Math.sqrt(Math.max(3, L)));
  const y = Math.max((wb + ws + c * 2) / 4, c - .12); r.up = (wb - r.w) / Math.max(dt, .001); r.w = wb;
  r.y += (y - r.y) * Math.min(1, k * 1.6); r.p += (Math.atan2(wb - ws, l * 2) - r.p) * k; r.r += (Math.atan2(wr - wl, b * 2) * .55 - r.r) * k; return r;
}
/* ---------- the wake map: a sheet of water seen from above on which everything that moves leaves foam, which spreads and fades ---------- */
const S6_WR = 300;
function s6WakeMake() {
  const n = MOBILE ? 256 : 640, o = { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false };
  const W = { n, a: new THREE.WebGLRenderTarget(n, n, o), b: new THREE.WebGLRenderTarget(n, n, o), cx: 0, cz: 125, q: [], max: 700, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), s1: new THREE.Scene(), s2: new THREE.Scene() };
  W.fade = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, o: { value: new THREE.Vector2() }, dt: { value: 0 }, px: { value: 1 / n } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 v;uniform sampler2D t;uniform vec2 o;uniform float dt,px;void main(){vec2 u=v+o;float c=texture2D(t,u).r,b=(texture2D(t,u+vec2(px,0.)).r+texture2D(t,u-vec2(px,0.)).r+texture2D(t,u+vec2(0.,px)).r+texture2D(t,u-vec2(0.,px)).r)*.25;
      c=mix(c,b,min(1.,dt*1.1));c=max(0.,min(c,1.25)*exp(-dt*.16)-dt*.035);if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)c=0.;gl_FragColor=vec4(c,0.,0.,1.);}` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), W.fade); quad.frustumCulled = false; W.s1.add(quad);
  W.p = new Float32Array(W.max * 4); W.g = new THREE.BufferGeometry(); W.at = new THREE.BufferAttribute(W.p, 4).setUsage(THREE.DynamicDrawUsage); W.g.setAttribute('position', W.at);
  W.dots = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Vector2() }, n: { value: n } }, vertexShader: `attribute vec4 position4;uniform vec2 c;uniform float n;varying float a;void main(){a=position4.w;gl_Position=vec4((position4.xy-c)/${S6_WR / 2}.,0.,1.);gl_PointSize=max(1.5,position4.z/${S6_WR}.*n);}`, fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;r=1.-r*r;gl_FragColor=vec4(a*r*r*1.3,0.,0.,1.);}' });
  W.g.setAttribute('position4', W.at); const pts = new THREE.Points(W.g, W.dots); pts.frustumCulled = false; W.s2.add(pts); return W;
}
function s6Stamp(x, z, size, a) { const W = S6.wake; if (S6.on && W && W.q.length < W.max * 4) W.q.push(x, z, size, a); }
function s6Hull(o, x, z, yaw, L, B, v, dt) { // the foam round one hull: a skirt at the waterline, bow waves peeling off, and the churned track astern
  const fx = Math.sin(yaw), fz = Math.cos(yaw), k = Math.min(1, Math.abs(v) / 6), step = Math.max(.9, B * .5);
  s6Stamp(x + fx * L * .1, z + fz * L * .1, L * .62, dt * .9); s6Stamp(x - fx * L * .3, z - fz * L * .3, B * 1.7, dt * 1.6);
  if (k < .08) return; o.s6d = (o.s6d || 0) + Math.abs(v) * dt; if (o.s6d < step) return; o.s6d %= step;
  s6Stamp(x - fx * L * .56, z - fz * L * .56, B * 1.5, .5 * k + .15); for (const q of [-1, 1]) { s6Stamp(x + fx * L * .3 + fz * q * B * .55, z + fz * L * .3 - fx * q * B * .55, B * .7, .4 * k); const w = B * (1.15 + k * .5); s6Stamp(x - fx * L * .5 + fz * q * w, z - fz * L * .5 - fx * q * w, B * .75, .32 * k); }
}
function s6Wake(t, dt) {
  if (MOBILE && SET.quality === 'low') { S6.U.uWkC.value.w = 0; return; }
  const W = S6.wake || (S6.wake = s6WakeMake());
  const each = (o, L, B, v) => { if (o) s6Hull(o, o.x, o.z, o.yaw || 0, L, B, v, dt); };
  if (dt > 0) {
    for (const b of boats) if (!b.dead && (b.state === 'go' || b.state === 'retreat') && Math.abs(b.x - W.cx) < 150 && Math.abs(b.z - W.cz) < 150 && b.z0 == null) each(b, b.T.len * BOAT_S, b.T.beam * BOAT_S, Math.hypot(b.vx, b.vz));
    if (JF.on && JF.kind === 'ship' && JF.m) { const q = JF.m.position, H = JF.H || { L: 40, B: 7 }; s6Hull(JF, q.x, q.z, JF.hy, H.L, H.B, JF.spd || 0, dt); }
    if (typeof CREW !== 'undefined' && CREW) for (const c of CREW) if (c.k === 'ship' && c.m && c.H) s6Hull(c, c.m.position.x, c.m.position.z, c.hy, c.H.L, c.H.B, c.spd || 0, dt);
    if (typeof SEASON !== 'undefined' && SEASON) for (const b of SEASON.bergs) if (!b.dead) s6Stamp(b.x, b.z, b.r * 2.9, dt * .75);
    for (const m of MINES) s6Stamp(m.x, m.z, 2.6, dt * .8);
    if (BOOM.visible) for (const b of BOOM.children) if (b.userData.x != null) s6Stamp(b.userData.x, BOOM_Z, 3.4, dt * .7);
  }
  /* the sheet follows the ship you sail, or the stack you stand on, in whole pixels so nothing swims */
  let wx = 0, wz = 125; if (JF.on && JF.kind === 'ship' && JF.m) { wx = JF.m.position.x; wz = JF.m.position.z; } else if (typeof MATE !== 'undefined' && MATE.cam) { const S = MIST.st.find(o => o.i === MATE.seat); if (S) { wx = S.x; wz = S.z + 40; } }
  const px = S6_WR / W.n; let ox = 0, oz = 0; if (Math.hypot(wx - W.cx, wz - W.cz) > 24) { ox = Math.round((wx - W.cx) / px); oz = Math.round((wz - W.cz) / px); W.cx += ox * px; W.cz += oz * px; }
  const n = Math.min(W.max, W.q.length / 4); for (let i = 0; i < n * 4; i++) W.p[i] = W.q[i]; W.q.length = 0; W.at.needsUpdate = true; W.g.setDrawRange(0, n);
  const rt = renderer.getRenderTarget(), ac = renderer.autoClear, sh = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false;
  W.fade.uniforms.t.value = W.a.texture; W.fade.uniforms.o.value.set(ox / W.n, oz / W.n); W.fade.uniforms.dt.value = dt; W.dots.uniforms.c.value.set(W.cx, W.cz);
  renderer.setRenderTarget(W.b); renderer.render(W.s1, W.cam); if (n) renderer.render(W.s2, W.cam); renderer.setRenderTarget(rt); renderer.autoClear = ac; renderer.shadowMap.autoUpdate = sh;
  const a = W.a; W.a = W.b; W.b = a; S6.U.uWk.value = W.a.texture; S6.U.uWkC.value.set(W.cx, W.cz, S6_WR, 1);
}
/* ---------- spray: thrown up where a crest meets rock, and blown off the top of a breaking wave ---------- */
function s6Sites() {
  const o = []; if (HB && HB.col) for (const c of HB.col) if (c.kind === 'rocks') { if (c.x1 - c.x0 > c.z1 - c.z0) for (let x = c.x0 + 1; x < c.x1; x += 3.2) o.push({ x, z: c.z1 - .6, k: 1 }); else for (let z = c.z0 + 4; z < c.z1; z += 5) o.push({ x: c.x0 < HARB.x0 ? c.x0 + .6 : c.x1 - .6, z, k: .7 }); }
  return o;
}
function s6Burst(x, z, k) {
  const y = waveH(x, z, GAME.time), n = Math.round(10 * k);
  for (let i = 0; i < n; i++) FX.add(x + rr(-1.4, 1.4), y + rr(0, .5), z + rr(-.4, .8), rr(-1.2, 1.2), rr(3, 7.5) * k, rr(-1.5, 2.2), rr(.7, 1.3), rr(.25, .6), rr(.7, 1.8) * k, .95, .98, 1, .75, .5, 11);
  for (let i = 0; i < 2; i++) FX.add(x + rr(-1, 1), y + .8 * k, z, rr(-.4, .4), rr(1, 2.4) * k, rr(-.6, .3), rr(1.2, 2), 1.2 * k, 4 * k, .93, .97, 1, .28, 1, .6);
  s6Stamp(x, z + .6, 4.5 * k, .55);
}
function s6Hits(list, dt, t) { for (const o of list) { let T = (s6Phase(o.x, o.z, s6At(o.x, o.z).d, 0) - Math.PI / 2) / TAU; T -= Math.floor(T); if (o.T != null && T < .2 && o.T > .8 && R() < .85) s6Burst(o.x, o.z, o.k * clamp(S6.amp, .5, 1.6) * rr(.6, 1.15)); o.T = T; } }
function s6Spray(t, dt) {
  if (!(dt > 0)) return; if (!S6.sites) S6.sites = s6Sites(); s6Hits(S6.sites, dt, t);
  if (typeof MIST !== 'undefined') for (const S of MIST.st) { if (S.y < -2) continue; if (!S.s6s) S.s6s = [-1.1, -.7, -.35, 0, .35, .7, 1.1].map(a => ({ x: S.x + Math.sin(a) * 13.5, z: S.z + Math.cos(a) * 13.5, k: 1.15 })); s6Hits(S.s6s, dt, t); }
  if (typeof SEASON !== 'undefined' && SEASON) for (const b of SEASON.bergs) { const o = b.s6s || (b.s6s = [{ k: .8 }]); o[0].x = b.x; o[0].z = b.z + b.r * .8; s6Hits(o, dt, t); }
  /* the lip of the breakers: look along the beach for where a crest is standing in the break */
  for (let k = 0; k < 3; k++) { if (R() > dt * 32) continue; const x = rr(-75, 72), e = edgeZ0(x) + S6_U0; let lp = null;
    for (let d = 6; d < 19; d += .5) { const q = s6At(x, e + d), n = q.n, z = e + d / n; let T = (s6Phase(x, z, d, 0) - Math.PI / 2) / TAU; T -= Math.floor(T); if (lp != null && lp > .8 && T < .2) { if (s6At(x, z).calm > .1) break; const y = waveH(x, z, t);
      for (let i = 0; i < 4; i++) FX.add(x + rr(-1.5, 1.5), y + rr(-.1, .35), z + rr(-.6, .2), rr(-.5, .5), rr(1.2, 3), -rr(1.5, 4), rr(.6, 1.1), .3, rr(1, 2.1), .96, .98, 1, .5, .7, 6); FX.add(x, y + .5, z + .8, rr(-.3, .3), rr(.6, 1.4), rr(.5, 1.6), rr(1, 1.8), .8, 3, .94, .97, 1, .2, .8, .3); break; } lp = T; } }
}
/* the shingle stays dark and shiny as far up as the wash has lately reached */
function s6Beach() {
  for (const m of WM.beach || []) { m.material.onBeforeCompile = sh => { sh.uniforms.uAmp = S6.U.uAmp; sh.uniforms.uPh = S6.U.uPh; sh.uniforms.uWet = S6.uWet;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBW=position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vBW;uniform float uWet;${S6_GLSL}`).replace('#include <color_fragment>', `#include <color_fragment>\nfloat wR=s6run(vBW.x),wU=-vBW.y/${_g(S6_SL)}+.35*sin(vBW.x*1.7)+.2*sin(vBW.x*4.3),wW=uWet*smoothstep(-wR-.5,-wR+.7,wU);diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.41,.43),wW);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.32,wW);'); };
    m.material.customProgramCacheKey = () => 'beachWet'; m.material.needsUpdate = true; }
}
/* ---------- switching between the two seas, and the clock ---------- */
function s6Want() { return !!(v6On() && !POTATO); }
function s6Set(on) {
  S6.on = on; SEA.m.visible = !on;
  if (on) { if (!S6.m) { s6Tide(0, 0); S6.m = new THREE.Mesh(s6Geo(), s6Material()); S6.m.frustumCulled = false; S6.m.receiveShadow = true; S6.m.renderOrder = -1; S6.m.userData.jgSea = true; scene.add(S6.m); s6Beach(); } }
  S6.uWet.value = on ? 1 : 0; if (S6.m) S6.m.visible = on; if (typeof JG_FARSEA !== 'undefined' && JG_FARSEA) JG_FARSEA.position.y = on ? -2.2 : -.25;
}
function s6Tide(t, dt) {
  const st = typeof WX !== 'undefined' && WX && WX.k ? ({ storm: .55, spout: .35, blizzard: .4, tailwind: .3, fog: -.35, frost: -.35 }[WX.k] || 0) * WX.a : 0, se = { summer: .85, winter: 1.12, autumn: 1.08 }[typeof SEASON !== 'undefined' && SEASON ? SEASON.k : ''] || 1;
  const want = S6.size * se * (1 + st); S6.amp0 = dt ? S6.amp0 + (want - S6.amp0) * Math.min(1, dt * .4) : want; S6.amp = S6.amp0 * (1 - ICE.k); S6.st = Math.max(0, st) * 1.6;
  for (let i = 0; i < 4; i++) S6.ph[i] = (S6W[i].w * t + i * 1.7) % TAU; S6.ph[4] = (t * .09) % TAU; S6.ph[5] = t * .13 % (TAU * 10); S6.ph[6] = t * .21 % (TAU * 10);
}
function s6Update(t, dt) {
  if (!S6 || !S6.ready) return false; // the world is drawn once while the page is still loading
  { const n = performance.now(); s6Watch(S6.wt ? (n - S6.wt) / 1000 : 0); S6.wt = n; }
  const w = s6Want(); if (w !== S6.on) s6Set(w); if (!w) return false;
  s6Tide(t, dt || 0); const U = S6.U; U.uAmp.value = S6.amp; for (let i = 0; i < 4; i++) { const g = DPH && DPH.rings[i]; if (g) U.uRg.value[i].set(g.x, g.z, g.a, g.t); else U.uRg.value[i].z = 0; } U.uT.value = t % 5000; U.uStorm.value = S6.st; U.uGl.value = Math.pow(clamp(sun.intensity / 2.4, 0, 1.1), 2); U.uTint.value.copy(SEA.m.material.color);
  { const L = typeof MAEL !== 'undefined' && MAEL ? MAEL.list : []; for (let i = 0; i < 4; i++) { const M = L[i]; if (M) U.uHoles.value[i].set(M.x, M.z, M.R * .86, 1); else U.uHoles.value[i].w = 0; } }
  { let i = 0; if (typeof MIST !== 'undefined') for (const S of MIST.st) if (i < 8 && S.y > -8) U.uSt.value[i++].set(S.x, S.z, 12.5, 1); for (; i < 8; i++) U.uSt.value[i].w = 0; }
  s6Wake(t, dt || 0); s6Spray(t, dt || 0);
  return true;
}
/* ---------- the dev panel ---------- */
function v6Dev(sel, num, row) {
  return '<h3>Update 6 <span class="hst">(live for everyone, switch back here to compare)</span></h3>' + row('Skill tree', sel('v6tree', [['1', 'Reveals as you unlock'], ['0', 'Whole tree, to compare']], lsGet('refort.v6tree') === '0' ? '0' : '1')) + row('Sea', sel('v6sea', [['1', 'New rolling sea'], ['0', 'Old sea, to compare']], lsGet('refort.v6sea') === '0' ? '0' : '1')) + row('Swell', sel('v6size', [['.5', 'Calm'], ['1', 'Normal'], ['1.5', 'Heavy'], ['2.1', 'Storm']], String(S6.size).replace(/^0/, '')))
    + `<div class="row"><div class="note">Weather and season move the swell too. ${POTATO ? 'Potato quality always keeps the old sea.' : ''}</div></div>`;
}
function v6DevWire(e) {
  const t = e.querySelector('[data-dv="v6tree"]'); if (t) t.onchange = () => { try { localStorage.setItem('refort.v6tree', t.value); } catch (_) { } };
  const a = e.querySelector('[data-dv="v6sea"]'); if (a) a.onchange = () => { try { localStorage.setItem('refort.v6sea', a.value); } catch (_) { } };
  const b = e.querySelector('[data-dv="v6size"]'); if (b) b.onchange = () => { S6.size = +b.value || 1; try { localStorage.setItem('refort.v6size', b.value); } catch (_) { } };
}
S6.ready = true;
Object.assign(window.REFORT, { S6, SEA, s6Height, s6Set, s6Stamp, s6At, v6Dev, s6Update });
