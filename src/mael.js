// ================= Maelstrom support: a whirlpool that holds boats and spins them round =================
/* The sea surface itself dips into a funnel (see maelSea in world.js), and a fine polar mesh with its own water shader sits
   on top of the funnel: spiral foam streaks, dark water spiralling down into a black eye, light catching the slopes.
   Boats caught in it are steered round on rings that slowly tighten, banked into the slope and pulled down into the funnel. */
Object.assign(SUP, { mael: { name: 'Maelstrom', u: 'supMaelU', x: 'supMael', rad: 20 } });
Object.assign(DEF, { supMaelU: 0, supMael: 0, maelSize: 0, maelHold: 0, maelDur: 0, maelDmg: 0, maelAll: 0 });

const MAEL_GLSL_WAVE = `float waveH(vec2 p,float t){return .3*sin(p.x*.06+t*1.05)+.24*sin(p.y*.085-t*1.3+p.x*.02)+.1*sin((p.x+p.y)*.21+t*2.1);}`;
function maelMaterial() {
  const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
    uT: { value: 0 }, uR: { value: 16 }, uD: { value: 6 }, uK: { value: 0 }, uC: { value: new THREE.Vector2() }, uSun: { value: new THREE.Vector3(.45, .8, -.3).normalize() }, uSpin: { value: 1 }, uSea: { value: new THREE.Color(0x1d5566) },
  }]);
  const s6 = typeof S6 !== 'undefined' && S6 && S6.on; if (s6) { U.uAmp = S6.U.uAmp; U.uPh = S6.U.uPh; U.uE = { value: new THREE.Vector3(0, 0, 1) }; } // Update 6: the rim has to meet the rolling sea
  return new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide, extensions: { derivatives: true },
    vertexShader: `uniform float uT,uR,uD,uK;uniform vec2 uC;varying vec3 vW;varying vec2 vL;
      #include <fog_pars_vertex>
      ${s6 ? S6_GLSL + 'uniform vec3 uE;float waveH(vec2 p,float t){return s6h(p,vec4(p.y-uE.x-uE.y*(p.x-uC.x)-5.743,uE.z,0.,1.));}' : MAEL_GLSL_WAVE}
      void main(){vec2 l=position.xz;float r=length(l),q=clamp(r/uR,0.,1.);vec2 w=uC+l;
        float s=smoothstep(.45,1.,q);
        float y=waveH(w,uT)*s-uD*uK*pow(1.-q,2.2)+.35*uK*sin(3.14159*clamp((r/uR-.72)/.34,0.,1.));
        vec4 wp=modelMatrix*vec4(l.x,y+.04,l.y,1.);vW=wp.xyz;vL=l;
        vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `uniform float uT,uR,uD,uK,uSpin;uniform vec3 uSun,uSea;varying vec3 vW;varying vec2 vL;
      #include <fog_pars_fragment>
      float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
      void main(){
        float r=length(vL),q=r/uR; if(q>1.06)discard;
        float a=atan(vL.y,vL.x);
        /* differential rotation: the water near the eye turns much faster than at the rim, and the spiral winds in */
        float spin=uT*uSpin*(1.1/(q+.18));
        float sw=a+1.5*log(q+.05)-spin;
        vec2 P=vec2(cos(sw),sin(sw))*q*6.;
        float n=fbm(P*1.3+vec2(0.,uT*.05));
        float arms=.5+.5*sin(4.*sw+5.3*n);
        float fine=.5+.5*sin(13.*sw+11.*n+q*6.);
        float streak=pow(arms,3.)*(.55+.45*fine);
        float band=smoothstep(.12,.35,q)*smoothstep(1.,.62,q);
        float foam=clamp(streak*band*.95+smoothstep(.6,.9,n)*band*.35,0.,1.);
        float lip=smoothstep(.8,.9,q)*smoothstep(1.02,.92,q)*smoothstep(.35,.75,fbm(P*2.2+uT*.4))*.85;
        foam=max(foam,lip);
        /* water colour: sea green at the rim, darkening down the throat to a near-black eye */
        vec3 rim=vec3(.10,.36,.42),mid=vec3(.03,.16,.22),eye=vec3(.004,.02,.035);
        vec3 col=mix(eye,mid,smoothstep(.04,.42,q));col=mix(col,rim,smoothstep(.45,.95,q));
        col*=.85+.3*n;
        /* lighting from the funnel's own slope */
        vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(N.y<0.)N=-N;
        vec3 V=normalize(cameraPosition-vW);
        float dif=clamp(dot(N,uSun),0.,1.);
        vec3 H=normalize(uSun+V);float sp=pow(clamp(dot(N,H),0.,1.),70.)*1.4;
        float fr=pow(1.-clamp(dot(N,V),0.,1.),4.);
        col=col*(.55+.6*dif)+vec3(.75,.85,.9)*fr*.35+vec3(1.,.97,.9)*sp*(1.-foam);
        col=mix(col,vec3(.9,.96,.98)*(.75+.35*dif),foam*.8);
        /* a hint of churned spray mist hanging over the eye */
        col=mix(col,vec3(.55,.66,.7),smoothstep(.16,0.,q)*.25);
        col=mix(uSea*(.85+.55*dif)+vec3(1.,.97,.9)*sp*.5,col,uK*smoothstep(1.05,.9,q)+(1.-smoothstep(1.05,.9,q))*foam*uK);
        float al=${s6 ? 'smoothstep(1.05,.86,q)' : 'q<.97?1.:smoothstep(1.06,.97,q)'};
        gl_FragColor=vec4(col,al);
        #include <fog_fragment>
      }`,
  });
}
var MAEL = { list: [] };
function maelGeo() {
  /* a polar disc: rings packed tighter towards the eye where the funnel is steepest */
  const NR = MOBILE ? 36 : 64, NA = MOBILE ? 96 : 160, pos = [], idx = [];
  for (let i = 0; i <= NR; i++) { const u = i / NR, r = Math.pow(u, 1.6); for (let j = 0; j < NA; j++) { const a = j / NA * TAU; pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); } }
  for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); return g;
}
/* how far the sea surface drops at (x, z): the funnel, plus extra for the coarse sea mesh so it always stays under the fine one */
function maelSea(x, z) {
  let y = 0, s = 1;
  for (const M of MAEL.list) { const r = Math.hypot(x - M.x, z - M.z); if (r >= M.R * 1.05) continue; const q = r / M.R;
    y += -M.D * M.k * Math.pow(Math.max(0, 1 - q), 2.2) - 3.2 * M.k * (1 - smooth01((q - .55) / .3)); s = Math.min(s, 1 - M.k * (1 - smooth01((q - .45) / .55))); }
  return [y, s];
}
function maelY(M, x, z) { const q0 = Math.hypot(x - M.x, z - M.z) / M.R, q = Math.min(1, q0); return -M.D * M.k * Math.pow(1 - q, 2.2) + .35 * M.k * Math.sin(Math.PI * clamp((q0 - .72) / .34, 0, 1)); }
function smooth01(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }

ARS_SUP.mael = (x, z) => {
  const m = RUN.mod, all = m.maelAll > 0, R0 = 20 * (1 + m.maelSize) * (all ? 1.25 : 1);
  z = Math.max(z, landZ(x) + R0 + 6);
  const geo = maelGeo(); geo.scale(R0 * 1.06, 1, R0 * 1.06); // local coords in metres; the shader adds the centre back for the waves
  const mesh = new THREE.Mesh(geo, maelMaterial()); mesh.position.set(x, 0, z); mesh.renderOrder = 2; mesh.frustumCulled = false; scene.add(mesh);
  const u = mesh.material.uniforms; u.uR.value = R0; u.uC.value.set(x, z); if (u.uE) u.uE.value.set(edgeZ0(x), (edgeZ0(x + 8) - edgeZ0(x - 8)) / 16, s6At(x, z).n);
  { /* match the sea's own colour round the hole */ const g = SEA.m.geometry, P = g.attributes.position, C = g.attributes.color; let bi = 0, bd = 1e9;
    for (let i = 0; i < P.count; i++) { const d = (P.getX(i) - x) ** 2 + (P.getZ(i) - z) ** 2; if (d < bd) { bd = d; bi = i; } } u.uSea.value.setRGB(C.getX(bi), C.getY(bi), C.getZ(bi)); }
  const M = { x, z, R: R0, D: Math.min(9, R0 * .38), k: 0, t: 0, dur: all ? 30 : Math.min(30, 8 + m.maelDur), cap: all ? 1e9 : 3 + m.maelHold, all, dmg: m.maelDmg > 0, held: new Set(), mesh, scan: 0, snd: 0 };
  MAEL.list.push(M);
  AU.noise(2.5, 'lowpass', 140, .4, 1); CAM.shake = Math.max(CAM.shake, .35);
  bannerText('Maelstrom', all ? 'The whole Channel is turning' : 'Round and round they go');
};
function maelSteer(b, dt) {
  const M = b.mael; if (!M) return false;
  const dx = b.x - M.x, dz = b.z - M.z, r = Math.hypot(dx, dz) || .01, ux = dx / r, uz = dz / r;
  if (b.mr == null) b.mr = clamp(r, M.R * .38, M.R * .82);
  b.mr = Math.max(M.R * .3, b.mr - dt * M.R * .012); // the rings slowly tighten
  const tx = -uz, tz = ux; // anticlockwise seen from above
  const out = r - b.mr, vin = clamp(out * 1.6, -6, M.all ? 30 : 16);
  const vt = (r > M.R ? 6 : 8 + 16 * (1 - r / M.R)) * M.k;
  const wx = tx * vt - ux * vin, wz = tz * vt - uz * vin;
  b.vx = lerp(b.vx, wx, Math.min(1, dt * 3)); b.vz = lerp(b.vz, wz, Math.min(1, dt * 3));
  return true;
}
function maelPose(b, t) {
  const M = b.mael; if (!M) return;
  const r = Math.hypot(b.x - M.x, b.z - M.z), q = Math.min(1, r / M.R);
  if (q >= 1) return;
  const s = smooth01((q - .45) / .55), y = waveH(b.x, b.z, t) * .85 * s + maelY(M, b.x, b.z) + .05;
  b.y = y; b.g.position.y = y;
  /* bank into the slope: the funnel falls towards the eye, which is on the boat's left as it circles anticlockwise */
  const slope = M.D * M.k * 2.2 * Math.pow(1 - q, 1.2) / M.R;
  b.g.rotation.z = lerp(b.g.rotation.z, -Math.atan(slope) * 1.1 + Math.sin(t * 2 + b.ph) * .04, .2);
}
function updateMael(dt) {
  if (!MAEL) return; // the first frames can run before this file has loaded
  const t = GAME.time;
  for (let i = MAEL.list.length - 1; i >= 0; i--) {
    const M = MAEL.list[i]; M.t += dt;
    const live = GAME.state === 'wave' || GAME.state === 'cleared';
    if (!live && M.t < M.dur) M.t = M.dur; // the wave ended: let it close
    M.k = Math.min(smooth01(M.t / 1.6), smooth01((M.dur + 2.2 - M.t) / 2.2));
    const u = M.mesh.material.uniforms; u.uT.value = t; u.uK.value = M.k; u.uD.value = M.D; u.uSpin.value = .55 + M.k * .45;
    /* catch boats: nearest first, up to the cap; with Charybdis every boat on the sea */
    if (M.t < M.dur && (M.scan -= dt) <= 0) { M.scan = .25;
      const reach = M.all ? 1e9 : M.R * 1.35;
      const cand = boats.filter(b => !b.dead && !b.mael && (b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - M.x, b.z - M.z) < reach).sort((a, c) => Math.hypot(a.x - M.x, a.z - M.z) - Math.hypot(c.x - M.x, c.z - M.z));
      for (const b of cand) { if (M.held.size >= M.cap) break; b.mael = M; b.mr = null; b.mDmg = 0; M.held.add(b); }
    }
    for (const b of M.held) {
      if (b.dead || (b.state !== 'go' && b.state !== 'retreat')) { M.held.delete(b); b.mael = null; continue; }
      if (M.dmg && M.k > .5) { b.mDmg += dt; if (b.mDmg >= .5) { b.mDmg = 0; b.damage(b.maxhp * .04 * (b.T.boss ? .3 : 1), 'mael'); } }
      if (R() < dt * 6) FX.add(b.x + rr(-1, 1), (b.y || 0) + .3, b.z + rr(-1, 1), rr(-2, 2), rr(1.5, 3.5), rr(-2, 2), rr(.5, 1), .6, 1.8, .95, .98, 1, .7, .6, 6);
    }
    if (M.t >= M.dur && M.held.size) { for (const b of M.held) { b.mael = null; b.mr = null; b.lane = clamp(b.x, -70, 55); b.rh = null; } M.held.clear(); }
    /* spray and foam: a ring of spray thrown off the lip, flecks whirling round the slope and mist rising from the eye */
    if (M.k > .05) {
      const nS = Math.round((MOBILE ? 5 : 10) * M.k);
      for (let s = 0; s < nS; s++) { const a = R() * TAU, r = M.R * rr(.82, .98), x = M.x + Math.cos(a) * r, z = M.z + Math.sin(a) * r, tx = -Math.sin(a), tz = Math.cos(a), v = rr(4, 8);
        FX.add(x, maelY(M, x, z) + .4, z, tx * v - Math.cos(a) * 1.5, rr(1, 3), tz * v - Math.sin(a) * 1.5, rr(.5, 1.1), rr(.6, 1.2), rr(1.8, 3.2), .93, .97, 1, .55, .8, 5); }
      for (let s = 0; s < (MOBILE ? 2 : 4); s++) { const a = R() * TAU, q = rr(.25, .75), r = M.R * q, x = M.x + Math.cos(a) * r, z = M.z + Math.sin(a) * r, v = (8 + 16 * (1 - q)) * M.k;
        FX.add(x, maelY(M, x, z) + .25, z, -Math.sin(a) * v, rr(.2, .8), Math.cos(a) * v, rr(.3, .6), .5, 1.2, 1, 1, 1, .6, .2, 0); }
      if (R() < dt * 8 * M.k) FX.add(M.x + rr(-2, 2), maelY(M, M.x, M.z) + 1, M.z + rr(-2, 2), rr(-.5, .5), rr(1, 2.5), rr(-.5, .5), rr(2, 3.5), 2, 7, .78, .84, .88, .3, .4, -.3);
      if ((M.snd -= dt) <= 0) { M.snd = 1.4; AU.noise(1.8, 'lowpass', 120 + R() * 60, .12 * M.k, 1); }
    }
    if (M.t >= M.dur + 2.2) { scene.remove(M.mesh); M.mesh.geometry.dispose(); M.mesh.material.dispose(); MAEL.list.splice(i, 1); }
  }
}
Object.assign(window.REFORT, { MAEL, maelSea });
