/* ================= The pet dragon: fire =================
   Not a looped picture: a small fluid simulation. The breath is a jet of burning fuel. Each parcel carries its own momentum, fuel, heat
   and soot. Fuel burns and heats it; heat makes it swell and rise; it radiates (as the fourth power of its temperature) and mixes with
   cold air, so it dims from white through orange to red and is left as smoke. The parcels share one coarse grid of air: they drag it
   along, are carried by it, are pushed out of crowded cells and curl in its shear. They break on hulls, fan out over the water and set
   light to what they touch. A burning boat keeps burning on its own fuel, heats its neighbours and is put out by the sea. */
var DF = { n: 0, max: MOBILE ? 620 : 2300, m: null, wind: [.9, 0, .5], pools: [], t: 0, glow: [], grid: new Map(), solids: [], floor: null, amb: 1 };
const DF_C = 2.4; // the size of one cell of air, in metres
function dfNoiseTex() {
  const N = 256, r = drgRnd(42), lay = [4, 8, 16, 32, 64].map(n => { const v = new Float32Array(n * n * 2); for (let i = 0; i < v.length; i++) v[i] = r(); return [n, v]; }), d = new Uint8Array(N * N * 4), sm = t => t * t * (3 - 2 * t);
  const s = (L, x, y, c) => { const n = L[0], v = L[1]; x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y), u = sm(x - i), w = sm(y - j), g = (a, b) => v[((b % n) * n + a % n) * 2 + c]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), w); };
  for (let y = 0, q = 0; y < N; y++) for (let x = 0; x < N; x++, q += 4) { const X = x / N, Y = y / N; let a = 0, b = 0, w = .5, f = 0, tw = 0; for (const L of lay) { const p = s(L, X, Y, 0); a += p * w; b += (1 - Math.abs(2 * p - 1)) * w; f += s(L, X, Y, 1) * w; tw += w; w *= .56; } d[q] = 255 * a / tw; d[q + 1] = 255 * b / tw; d[q + 2] = 255 * f / tw; d[q + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
function dfInit() {
  if (DF.m) return; const M = DF.max, A = k => (DF[k] = new Float32Array(M)); 'x y z vx vy vz T fuel soot age life sz gr rot spin seed fl hit std'.split(' ').forEach(A); DF.kind = new Uint8Array(M); DF.ord = []; DF.dep = new Float32Array(M);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [k, n] of [['iP', 4], ['iQ', 4], ['iR', 4], ['iV', 4]]) { const a = new THREE.InstancedBufferAttribute(new Float32Array(M * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); DF[k] = a; }
  const U = DF.U = { uN: { value: dfNoiseTex() }, uAmb: { value: new THREE.Color(.8, .85, .9) }, uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(1, .96, .88) }, uFogC: { value: new THREE.Color(.77, .84, .86) }, uFogK: { value: new THREE.Vector3(0, 170, 440) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide,
    /* iP: where, how big. iQ: turn, heat, age, seed. iR: density, soot, stretch, kind. iV: which way it is going, the floor under it */
    vertexShader: `attribute vec4 iP,iQ,iR,iV;varying vec2 vU,vS;varying vec4 vQ,vR;varying float vWy,vFl,vSz,vZ;void main(){vQ=iQ;vR=iR;vU=position.xy;vSz=iP.w;vFl=iV.w;
if(iR.w>2.5){vec3 w=iP.xyz+vec3(position.x,0.,position.y)*iP.w;vWy=w.y;vS=position.xy;vec4 mv=viewMatrix*vec4(w,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;return;}
vec4 mv=viewMatrix*vec4(iP.xyz,1.);vec3 vv=(viewMatrix*vec4(iV.xyz,0.)).xyz;float sp=length(vv.xy);vec2 d=sp>1e-3?vv.xy/sp:vec2(0.,1.);float c=cos(iQ.x),s=sin(iQ.x);vec2 q=mat2(c,s,-s,c)*position.xy;float st=iR.z*min(1.,sp/max(length(iV.xyz),.001));
q=mix(q,vec2(position.x,position.y),clamp(st*2.,0.,1.));vS=q;vec2 o=st>.01?(d*position.y*(1.+st)+vec2(d.y,-d.x)*position.x*(1.-.25*min(st,1.))):position.xy;mv.xy+=o*iP.w;vWy=(vec4(mv.xyz-viewMatrix[3].xyz,0.)*viewMatrix).y;vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D uN;uniform vec3 uAmb,uSunV,uSunC,uFogC,uFogK;varying vec2 vU,vS;varying vec4 vQ,vR;varying float vWy,vFl,vSz,vZ;
/* the colour of something that hot: dull red, orange, yellow, nearly white */
vec3 bb(float t){vec3 c=mix(vec3(.10,.008,.0),vec3(.78,.09,.008),smoothstep(.05,.30,t));c=mix(c,vec3(1.,.36,.035),smoothstep(.26,.50,t));c=mix(c,vec3(1.,.70,.20),smoothstep(.46,.72,t));return mix(c,vec3(1.,.95,.74),smoothstep(.70,1.0,t));}
void main(){float r=length(vU);if(r>1.)discard;if(vR.w>2.5){float a=pow(1.-r,2.2)*vR.x;gl_FragColor=vec4(vec3(1.,.42,.10)*a,0.);return;}
float age=vQ.z,T=vQ.y,sd=vQ.w;vec2 p=vS*.21+vec2(sd*7.13,sd*3.77);vec3 a=texture2D(uN,p+vec2(0.,-age*.16)).xyz,b=texture2D(uN,p*2.3+vec2(sd,-age*.34)+(a.xy-.5)*.22).xyz;
float fb=a.x*.62+b.x*.38,rd=b.y*.6+a.y*.4;vec2 wp=vU+(a.xz-.5)*vec2(1.9,1.6)+(b.xz-.5)*.7;float edge=(1.-smoothstep(.0,.92,length(wp)))*(1.-smoothstep(.62,1.,r));
float hot=clamp(T,0.,1.3),er=mix(.12,.42,clamp(age*1.2,0.,1.));float nn=smoothstep(.30,.70,fb);float d=smoothstep(er-.14,er+.34,edge*(.42+1.0*nn));
/* flame: hottest in the middle and along the ridges, cooler and redder at its torn edges */
float t=hot*(.40+.80*d*smoothstep(.28,.74,rd*.55+nn*.45));vec3 fc=bb(t);float fa=d*smoothstep(.06,.24,hot);
/* smoke: lit from above by the sky and the sun, from inside by what still glows */
vec3 n=normalize(vec3(vU+(a.xz-.5)*.9,sqrt(max(0.,1.-r*r))+.25));float li=.5+.5*dot(n,uSunV);vec3 base=mix(vec3(.30,.285,.27),vec3(.060,.054,.050),vR.y);vec3 sc=base*(uAmb*(.55+.45*n.y)+uSunC*li*li*.75)+bb(clamp(hot*1.6,0.,.5))*smoothstep(.03,.22,hot)*.55*d;
float sa=d*vR.y*(1.-smoothstep(.12,.46,hot))*.85;if(vR.w>1.5){sc=(uAmb*.62+uSunC*li*.42);sa=d*.34*(1.-age);}
float soft=smoothstep(-.12*vSz,.42*vSz,vWy-vFl),k=vR.x*soft*smoothstep(1.2,5.,vZ);fa*=k;sa*=k;
float fg=smoothstep(uFogK.y,uFogK.z,vZ);sc=mix(sc,uFogC,fg);fa*=1.-fg*.5;
vec3 c=fc*fa;float al=fa*mix(.93,.70,smoothstep(.3,.8,t));gl_FragColor=vec4(c+sc*sa*(1.-al*.7),al+sa*(1.-al));}` });
  DF.m = new THREE.Mesh(g, m); DF.m.frustumCulled = false; DF.m.renderOrder = 6; scene.add(DF.m); DF.g = g; g.instanceCount = 0;
}
/* kind 0: burning, 1: smoke, 2: steam */
function dfAdd(x, y, z, vx, vy, vz, o) {
  if (!DF.m) dfInit(); let i; if (DF.n < DF.max) i = DF.n++; else { i = R() * DF.max | 0; if (DF.T[i] > .3 && o.kind) return; } /* full: a random old one makes room */
  DF.x[i] = x; DF.y[i] = y; DF.z[i] = z; DF.vx[i] = vx; DF.vy[i] = vy; DF.vz[i] = vz; DF.T[i] = o.T == null ? .9 : o.T; DF.fuel[i] = o.fuel || 0; DF.soot[i] = o.soot || 0; DF.age[i] = 0; DF.life[i] = o.life || 1; DF.sz[i] = o.sz || .5; DF.gr[i] = o.gr || 1; DF.rot[i] = R() * TAU; DF.spin[i] = rr(-1.6, 1.6); DF.seed[i] = R(); DF.kind[i] = o.kind || 0; DF.hit[i] = 0; DF.std[i] = o.std || 0; DF.fl[i] = -99;
}
/* the breath: from (p) along (d), carried by the mouth's own speed (v). pow 0 to 1 */
function dfJet(p, d, v, pow, dt, size = 1) {
  DF.jq = (DF.jq || 0) + dt * (MOBILE ? 150 : 520) * pow * (typeof SET !== 'undefined' ? clamp(SET.fx, .4, 1) : 1); const pul = 1 + .16 * Math.sin(DF.t * 23) + .1 * Math.sin(DF.t * 41 + 1); let n = DF.jq | 0; DF.jq -= n;
  for (let k = 0; k < n; k++) { const a = R() * TAU, s = Math.sqrt(R()) * .085, ux = Math.abs(d.y) > .9 ? 1 : 0, bx = new_(d, ux), sp = rr(31, 43) * pul * (.55 + .45 * pow) * Math.sqrt(size), f = R() * dt, e = s * 1.0, dx = d.x + (bx[0] * Math.cos(a) + bx[3] * Math.sin(a)) * e, dy = d.y + (bx[1] * Math.cos(a) + bx[4] * Math.sin(a)) * e, dz = d.z + (bx[2] * Math.cos(a) + bx[5] * Math.sin(a)) * e;
    dfAdd(p.x + dx * sp * f, p.y + dy * sp * f, p.z + dz * sp * f, dx * sp + v.x, dy * sp + v.y, dz * sp + v.z, { T: rr(.80, 1.02), fuel: rr(.55, 1.1), life: rr(.95, 1.75), sz: rr(.24, .50) * size, gr: rr(1.9, 3.8) * size }); }
}
function new_(d, ux) { const ax = ux, ay = 1 - ux; let x = ay * d.z, y = -ax * d.z, z = ax * d.y - ay * d.x; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; return [x, y, z, d.y * z - d.z * y, d.z * x - d.x * z, d.x * y - d.y * x]; }
/* flames standing on something that burns: k is how fiercely */
function dfFlame(x, y, z, k, w, vx = 0, vz = 0) { dfAdd(x + rr(-w, w), y + rr(-.1, .15), z + rr(-w, w), vx + rr(-.3, .3), rr(1.2, 2.6), vz + rr(-.3, .3), { T: rr(.66, .90), fuel: rr(.3, .6) * k, life: rr(.55, 1.05), sz: rr(.6, 1.05) * (.55 + .5 * k), gr: rr(.2, .6) * k, std: rr(.6, 1.25), soot: .1 }); }
function dfSmoke(x, y, z, k, w) { dfAdd(x + rr(-w, w), y, z + rr(-w, w), rr(-.5, .5), rr(2.4, 4), rr(-.5, .5), { kind: 1, T: rr(.16, .3), soot: rr(.7, 1), life: rr(2.2, 4.4), sz: rr(.6, 1) * k, gr: rr(.8, 1.4) * k }); }
function dfSteam(x, y, z, n, k = 1) { for (let i = 0; i < n; i++) dfAdd(x + rr(-1, 1) * k, y, z + rr(-1, 1) * k, rr(-1, 1), rr(1.2, 3.4), rr(-1, 1), { kind: 2, T: 0, life: rr(1, 2.2), sz: rr(.5, 1) * k, gr: rr(1.2, 2.4) * k }); }
/* burning oil on the water */
function dfPool(x, z, r, fuel) { for (const p of DF.pools) if (Math.hypot(p.x - x, p.z - z) < (p.r + r) * .55) { p.fuel = Math.min(9, p.fuel + fuel * .35); p.r = Math.min(4.2, Math.sqrt(p.r * p.r + r * r * .22)); return p; } if (DF.pools.length > (MOBILE ? 6 : 12)) DF.pools.shift(); const p = { x, z, r, fuel, t: 0, a: R() * 6 }; DF.pools.push(p); return p; }
const dfFloor = (x, z) => DF.floor ? DF.floor(x, z) : 0;
/* a solid: {x, y, z, r, on(heat, speed)}; anything the fire can break on */
function dfStep(dt) {
  if (!DF.m) return; DF.t += dt; const n0 = DF.n, G = DF.grid, { x, y, z, vx, vy, vz, T, fuel, soot, age, life, sz, gr, kind, fl } = DF; G.clear();
  const key = (a, b, c) => (Math.floor(a / DF_C) + 512) * 1048576 + (Math.floor(b / DF_C) + 64) * 1024 + Math.floor(c / DF_C) + 512;
  for (let i = 0; i < n0; i++) { const k = key(x[i], y[i], z[i]); let c = G.get(k); if (!c) G.set(k, c = [0, 0, 0, 0, 0]); const w = sz[i] * sz[i]; c[0] += vx[i] * w; c[1] += vy[i] * w; c[2] += vz[i] * w; c[3] += w; c[4] += T[i] * w; }
  const W = DF.wind, t = DF.t, S = DF.solids; let j = 0; const cell = (a, b, c) => { const q = G.get(key(a, b, c)); return q ? q[3] : 0; };
  for (let i = 0; i < n0; i++) { age[i] += dt; const u = age[i] / life[i]; if (u >= 1) continue;
    let X = x[i], Yy = y[i], Z = z[i], a = vx[i], b = vy[i], c = vz[i], Tm = T[i]; const s = sz[i], k0 = kind[i];
    /* burning, then cooling: by radiation while it is very hot, by mixing with the air all the time */
    if (k0 === 0) { const bn = Math.min(fuel[i], dt * (1.1 + 1.5 * Tm)); fuel[i] -= bn; Tm += bn * .80; soot[i] = Math.min(1, soot[i] + bn * .42 + (Tm < .45 ? dt * 1.5 : 0)); Tm -= dt * (1.15 * Tm * Tm * Tm * Tm + .52 * Tm / (.45 + s * .35)); if (Tm < 0) Tm = 0; T[i] = Math.min(Tm, 1.15); }
    /* the air: shared by everything in the same cell, dragged along by the jet, moving with the wind elsewhere */
    const g = G.get(key(X, Yy, Z)), w = g[3], cv = 6.5, dg = Math.min(1, dt * (.55 + 1.5 / (.35 + s)) * (DF.std[i] && k0 === 0 ? .35 + u * .9 : 1)), mixk = w / (w + cv), ax = lerp(W[0], g[0] / w, mixk), ay = g[1] / w * mixk, az = lerp(W[2], g[2] / w, mixk); a += (ax - a) * dg; b += (ay - b) * dg; c += (az - c) * dg;
    b += dt * (k0 === 2 ? 1.2 : 15.5 * Tm / (1 + s * .16) + (soot[i] > .3 ? 1.3 : 0) - (Tm > .7 && age[i] < .3 ? 4 : 0));
    /* crowded cells push outwards, and shear rolls the parcels over: a curl of smooth noise that grows with speed and heat */
    { const e = DF_C, px = cell(X + e, Yy, Z) - cell(X - e, Yy, Z), py = cell(X, Yy + e, Z) - cell(X, Yy - e, Z), pz = cell(X, Yy, Z + e) - cell(X, Yy, Z - e), q = dt * .16; a -= clamp(px, -40, 40) * q; b -= clamp(py, -40, 40) * q * .7; c -= clamp(pz, -40, 40) * q; }
    { const f = .30, q = (2.2 + 9 * Tm + .22 * Math.abs(a - ax) + .22 * Math.abs(c - az)) * dt * (DF.std[i] ? 1.1 : 2.4), sx = X * f, sy = Yy * f - t * 1.1, szz = Z * f, sd = DF.seed[i] * 3; a += q * (Math.sin(sy * 2.1 + szz * 1.3 + sd) + .6 * Math.sin(szz * 3.7 - t * 2.3)); b += q * .7 * (Math.sin(szz * 1.9 + sx * 1.7 - t) + .6 * Math.sin(sx * 3.9 + sd)); c += q * (Math.sin(sx * 2.3 + sy * 1.5 + 2) + .6 * Math.sin(sy * 3.3 + t * 1.9)); }
    X += a * dt; Yy += b * dt; Z += c * dt;
    /* what it breaks on */
    if (k0 === 0 && Tm > .12) for (const o of S) { const dx = X - o.x, dy = Yy - o.y, dz = Z - o.z, rr0 = o.r + s * .3; if (Math.abs(dx) > rr0 || Math.abs(dz) > rr0 || Math.abs(dy) > rr0) continue; const d = Math.hypot(dx, dy, dz) || .01; if (d < rr0) { const nx = dx / d, ny = dy / d, nz = dz / d, vn = a * nx + b * ny + c * nz; X = o.x + nx * rr0; Yy = o.y + ny * rr0; Z = o.z + nz * rr0; if (vn < 0) { const kk = 1.12; a = (a - vn * nx * kk) * .82; b = (b - vn * ny * kk) * .82 + 1; c = (c - vn * nz * kk) * .82; } if (o.on) o.on(Tm * dt * (.6 + s), i, a, b, c); } }
    /* the water (or the ground): it spreads out over the surface instead of going in, loses heat to it and raises steam */
    if (!(i & 1) || DF.fl[i] < -90) fl[i] = dfFloor(X, Z); const f0 = fl[i] + s * .16; if (Yy < f0) { const imp = -b; Yy = f0; if (imp > 0) { const h = Math.hypot(a, c) || 1, gain = Math.min(imp, 26) * .34; a += a / h * gain * R() + rr(-.5, .5) * gain; c += c / h * gain * R() + rr(-.5, .5) * gain; b = imp * .05; if (k0 === 0) { if (imp > 7 && !DF.hit[i]) { DF.hit[i] = 1; if (fuel[i] > .1 && R() < .035 && DF.onSea) DF.onSea(X, Z); if (R() < .06) dfSteam(X, f0, Z, 1, .8); } T[i] *= 1 - dt * 1.6; } } }
    const q = j++; x[q] = X; y[q] = Yy; z[q] = Z; vx[q] = a; vy[q] = b; vz[q] = c; if (q !== i) { T[q] = T[i]; fuel[q] = fuel[i]; soot[q] = soot[i]; age[q] = age[i]; life[q] = life[i]; gr[q] = gr[i]; kind[q] = k0; fl[q] = fl[i]; DF.rot[q] = DF.rot[i]; DF.spin[q] = DF.spin[i]; DF.seed[q] = DF.seed[i]; DF.hit[q] = DF.hit[i]; DF.std[q] = DF.std[i]; }
    sz[q] = s + dt * gr[i] * (k0 ? .8 : (.5 + .7 * Tm)) * (1 - u * .35); DF.rot[q] += DF.spin[q] * dt; 
    /* what is left when the flame dies: a parcel of smoke that lives on */
    if (k0 === 0 && T[q] < .17) { if (R() < (MOBILE ? .25 : .5) * soot[q] * 2) { kind[q] = 1; age[q] = 0; life[q] = rr(1.7, 3.8); soot[q] = Math.max(.7, soot[q]); gr[q] = rr(.8, 1.5); } else if (R() < dt * 9) age[q] = life[q]; } else if (k0 === 1) { T[q] *= 1 - dt * 1.8; soot[q] = Math.max(.12, soot[q] - dt * .16); } }
  /* anything added while stepping sits after n0 */
  for (let i = n0; i < DF.n; i++) { const q = j++; if (q !== i) for (const k of ['x', 'y', 'z', 'vx', 'vy', 'vz', 'T', 'fuel', 'soot', 'age', 'life', 'sz', 'gr', 'kind', 'fl', 'rot', 'spin', 'seed', 'hit', 'std']) DF[k][q] = DF[k][i]; }
  DF.n = j;
  for (let i = DF.pools.length - 1; i >= 0; i--) { const p = DF.pools[i]; p.t += dt; p.fuel -= dt * (.5 + p.r * .12); p.x += W[0] * dt * .22; p.z += W[2] * dt * .22; p.r += dt * .10; if (p.fuel <= 0) { DF.pools.splice(i, 1); continue; } p.q = (p.q || 0) + dt * (MOBILE ? 6 : 15) * p.r * Math.min(1, p.fuel) * Math.min(1, p.t * 3); while (p.q > 1) { p.q--; const a = R() * TAU, d = Math.sqrt(R()) * p.r, X = p.x + Math.cos(a) * d, Z = p.z + Math.sin(a) * d; dfFlame(X, dfFloor(X, Z), Z, 1.05 * (1.15 - d / p.r * .7), .1); } }
}
function dfDraw(cam) {
  if (!DF.m) return; const n = DF.n, D = DF.dep, O = DF.ord, e = cam.matrixWorldInverse.elements, P = DF.iP.array, Q = DF.iQ.array, S = DF.iR.array, V = DF.iV.array; O.length = n;
  for (let i = 0; i < n; i++) { O[i] = i; D[i] = e[2] * DF.x[i] + e[6] * DF.y[i] + e[10] * DF.z[i]; } O.sort((a, b) => D[a] - D[b]);
  let k = 0; const gl = DF.glow; for (const g of gl) { if (k >= DF.max - 1) break; P.set([g[0], g[1], g[2], g[3]], k * 4); Q.set([0, 1, 0, 0], k * 4); S.set([g[4], 0, 0, 3], k * 4); V.set([0, 1, 0, -99], k * 4); k++; }
  for (let h = 0; h < n && k < DF.max; h++, k++) { const i = O[h], o = k * 4, u = DF.age[i] / DF.life[i], sp = Math.hypot(DF.vx[i], DF.vy[i], DF.vz[i]), kd = DF.kind[i]; P[o] = DF.x[i]; P[o + 1] = DF.y[i]; P[o + 2] = DF.z[i]; P[o + 3] = DF.sz[i]; Q[o] = DF.rot[i]; Q[o + 1] = DF.T[i]; Q[o + 2] = u; Q[o + 3] = DF.seed[i];
    S[o] = (kd ? Math.min(1, DF.age[i] * 3.5) * (1 - u) * (kd === 1 ? 1.15 : 1) : Math.min(1, DF.age[i] * 30 + .25) * (1 - u * u * u)); S[o + 1] = DF.soot[i]; S[o + 2] = kd ? 0 : DF.std[i] ? DF.std[i] * (1 - u * .4) : clamp((sp - 6) / 22, 0, 1.3) * clamp(1.5 - DF.sz[i] * .3, 0, 1); S[o + 3] = kd; V[o] = DF.vx[i]; V[o + 1] = DF.std[i] && !kd ? Math.max(DF.vy[i], 3) : DF.vy[i]; V[o + 2] = DF.vz[i]; V[o + 3] = DF.fl[i]; }
  DF.g.instanceCount = k; DF.m.visible = k > 0; for (const a of [DF.iP, DF.iQ, DF.iR, DF.iV]) { a.updateRange.count = k * 4; a.needsUpdate = true; }
}
function dfClear() { DF.n = 0; DF.pools.length = 0; DF.glow.length = 0; if (DF.g) DF.g.instanceCount = 0; }
