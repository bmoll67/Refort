/* ================= Flash freeze: the whole sea turns to ice =================
   One flat sheet follows the shoreline and runs out to the horizon. The ice spreads over it from the point you click, the waves lie down
   under it (waveH and the rolling sea both scale by 1 - ICE.k), and at the end it breaks along its own cracks into floes and is gone. */
const ICE_Y = .14, ICE_LAG = .25, ICE_THAW = 1.7;
/* how far the ice has reached t seconds after the click */
function iceReach(t) { t -= ICE_LAG; return t <= 0 ? 0 : 6 + 70 * t + 330 * t * t; }
/* r: distance to the nearest crack, g: soft noise, b: a number of its own for every plate. Tiles without a seam */
function iceTex() {
  const N = MOBILE || POTATO ? 256 : 512, C = 11, P = [], V = [], d = new Uint8Array(N * N * 4); for (let i = 0; i < C * C; i++) P.push([R(), R(), R()]); for (let i = 0; i < 24 * 24; i++) V.push(R());
  const val = (x, y, n) => { x *= n; y *= n; const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (a, b) => V[(b % n) * n + a % n]; return lerp(lerp(g(i, j), g(i + 1, j), u), lerp(g(i, j + 1), g(i + 1, j + 1), u), v); };
  for (let j = 0, q = 0; j < N; j++) for (let i = 0; i < N; i++, q += 4) { const x0 = i / N, y0 = j / N, n1 = val(x0, y0, 6), n2 = val(x0, y0, 12), n3 = val(x0, y0, 24), x = (x0 + (n3 - .5) * .022 + 1) % 1 * C, y = (y0 + (n2 - .5) * .03 + 1) % 1 * C, cx = Math.floor(x), cy = Math.floor(y); let a = 9, b = 9, id = 0;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const p = P[((cy + v + C) % C) * C + (cx + u + C) % C], e = Math.hypot(cx + u + p[0] - x, cy + v + p[1] - y); if (e < a) { b = a; a = e; id = p[2]; } else if (e < b) b = e; }
    d[q] = 255 * clamp((b - a) * 1.6, 0, 1); d[q + 1] = 255 * (n1 * .5 + n2 * .3 + n3 * .2); d[q + 2] = 255 * id; d[q + 3] = 255; }
  const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = MOBILE ? 2 : 8; t.needsUpdate = true; return t;
}
function iceBuild() {
  if (ICE.m) return; const NX = 240, pos = [], sh = [], idx = [];
  for (let i = 0; i < NX; i++) { const x = i === 0 ? -3000 : i === NX - 1 ? 3000 : lerp(-948, 948, (i - 1) / (NX - 3)), e = landZ(clamp(x, -948, 948)); for (const z of [e - 13, e + 30, 3000]) { pos.push(x, 0, z); sh.push(z - e); } }
  for (let i = 0; i < NX - 1; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, c = a + 3; idx.push(a, a + 1, c, c, a + 1, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(sh, 1)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(idx);
  const U = ICE.U = { uIce: { value: iceTex() }, uC: { value: new THREE.Vector4() }, uIH: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uSkyM: WM.sky.material.uniforms.mid };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3, metalness: 0, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aD;varying float vD;varying vec2 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvD=aD;vP=position.xz;');
    /* uC: where it was cast, how far it has spread, how far it has thawed (0 to 1) */
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vD;varying vec2 vP;uniform sampler2D uIce;uniform vec4 uC;uniform vec4 uIH[4];uniform vec3 uSkyM;float iSnow;vec2 iSl;')
      .replace('#include <map_fragment>', `
{ vec2 p=vP;float cd=distance(cameraPosition,vec3(p.x,0.,p.y)),nr=smoothstep(260.,60.,cd),md=smoothstep(900.,250.,cd);
  for(int i=0;i<4;i++){if(uIH[i].w>0.&&distance(p,uIH[i].xy)<uIH[i].z)discard;}
  vec3 A=texture2D(uIce,p/210.).xyz,B=texture2D(uIce,mat2(.8,.6,-.6,.8)*p/67.).xyz,D=texture2D(uIce,mat2(.6,-.8,.8,.6)*p/530.).xyz;
  float gap=uC.z-distance(p,uC.xy)+(B.y-.5)*26.+(A.x-.5)*16.; if(gap<0.)discard;                /* the edge runs ahead along the cracks */
  if(uC.w>0.){ if(uC.w>A.z*.62+.36||A.x<uC.w*.85||(uC.w>.35&&B.x<(uC.w-.35)*.9))discard; }         /* thaw: cracks open, then the plates go under one by one */
  float sn=D.y*.55+A.y*.3+B.y*.25; iSnow=smoothstep(.53,.70,sn);
  float shore=smoothstep(16.,1.,vD+(B.y-.5)*12.); iSnow=max(iSnow,shore*.9);
  vec3 ice=mix(vec3(.060,.200,.275),vec3(.170,.360,.435),smoothstep(.3,.7,A.y+(A.z-.5)*.35)); ice*=.86+.28*B.z;
  float big=1.-smoothstep(.0,.055,A.x),fine=1.-smoothstep(.0,.09,B.x);
  ice=mix(ice,vec3(.52,.66,.71),max(big*.85*md,fine*.45*nr));                                    /* white cracks in clear ice */
  float core=(1.-smoothstep(.0,.018,A.x))*md; ice=mix(ice,vec3(.02,.09,.14),core*.7);
  vec3 col=mix(ice,vec3(.50,.57,.63)*(.80+.36*B.y),iSnow*.9); col=mix(col,col*vec3(.72,.82,.90),big*iSnow*.7*md);
  float rim=smoothstep(26.,0.,gap); col=mix(col,vec3(.85),rim*.9); iSnow=max(iSnow,rim);
  iSl=(vec2(texture2D(uIce,mat2(.8,.6,-.6,.8)*(p+vec2(.6,0.))/67.).y,texture2D(uIce,mat2(.8,.6,-.6,.8)*(p+vec2(0.,.6))/67.).y)-B.y)*nr*(1.+2.*iSnow)+(A.z-.5)*vec2(.02,.03);
  diffuseColor.rgb*=col; }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.22,.85,iSnow);')
      .replace('#include <normal_fragment_maps>', 'normal=normalize(normal-(viewMatrix*vec4(iSl.x,0.,iSl.y,0.)).xyz);')
      .replace('#include <emissivemap_fragment>', '{float fr=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),4.);totalEmissiveRadiance+=uSkyM*fr*.38*(1.-iSnow);}'); };
  const M = ICE.m = new THREE.Mesh(g, m); M.position.y = ICE_Y; M.frustumCulled = false; M.receiveShadow = true; M.renderOrder = -3; M.visible = false; scene.add(M);
}
function iceCast(x, z, brk) {
  const T = 8 + (RUN.mod.frostDur || 0); iceBuild();
  if (ICE.on && ICE.t < ICE.T) ICE.T += T; // a second freeze on top of the first holds the sea for longer
  else Object.assign(ICE, { on: true, run: RUN, x, z, t: 0, T: T + 1.5, heard: 0 }); /* it takes about a second and a half to reach the far boats */
  if (brk !== false && (brk === true || R() < BRK_CHANCE)) brkStart();
  bannerText('Flash freeze', `The whole sea is frozen solid for ${T} seconds`); try { AU.tone(2400, 300, .9, .14, 'triangle'); AU.noise(1.6, 'highpass', 2500, .13, .7); } catch (_) { }
  for (let i = 0; i < 60; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 30; FX.add(x + Math.cos(a) * d, 1, z + Math.sin(a) * d, 0, rr(1, 5), 0, rr(.6, 1.4), .4, 1.6, .9, .97, 1, .7, .6, 0); }
}
function iceTick(dt) {
  if (!ICE.on) { if (RUN && RUN.mod && RUN.mod.supFrostU && !ICE.m && GAME.state === 'wave' && GAME.waveT < 57) iceBuild(); return; } // made early in a wave, so the first cast does not stutter
  if (ICE.run !== RUN || GAME.state === 'menu') { iceClear(); return; } // a new run starts with open water
  ICE.t += dt; const r = iceReach(ICE.t), left = ICE.T - ICE.t, thaw = clamp(-left / ICE_THAW, 0, 1);
  ICE.k = left > 0 ? s01((ICE.t - .1) / .9) : 1 - s01((thaw - .3) / .7);
  ICE.m.visible = r > 0 && thaw < 1; ICE.U.uC.value.set(ICE.x, ICE.z, r, thaw);
  { const y = -.45 * ICE.k; SEA.m.position.y = y; if (S6.m) S6.m.position.y = y; } // the still water drops just under the ice, so it never shows through far away
  const L = typeof MAEL !== 'undefined' && MAEL ? MAEL.list : [], H = ICE.U.uIH.value; for (let i = 0; i < 4; i++) { const M = L[i]; if (M) H[i].set(M.x, M.z, M.R * .97, 1); else H[i].w = 0; }
  if (left > 0) for (const b of boats) if (!b.dead && (b.state === 'go' || b.state === 'retreat') && Math.hypot(b.x - ICE.x, b.z - ICE.z) < r + b.r * .4) {
    if (!(b.frzT > 0)) for (let i = 0; i < 4; i++) FX.add(b.x + rr(-1, 1) * b.r * .5, 1, b.z + rr(-1, 1) * b.r * .5, rr(-1, 1), rr(1, 4), rr(-1, 1), rr(.5, 1), .5, 1.6, .9, .97, 1, .75, .6, 0);
    b.frzT = Math.min(left, .4) + .05; }
  /* powder kicked up along the front as it runs out, and a glint here and there after that */
  if (r > 0 && r < 420) for (let i = 0; i < 5; i++) { const a = R() * TAU, x = ICE.x + Math.cos(a) * r, z = ICE.z + Math.sin(a) * r; if (z > landZ(x) && Math.abs(x) < 400) FX.add(x, .5, z, Math.cos(a) * 6, rr(1, 4), Math.sin(a) * 6, rr(.4, .9), .8, 2.6, .93, .98, 1, .6, .8, 0); }
  if (left > 0 && R() < dt * 16) { const x = rr(-90, 90), z = landZ(x) + rr(6, 150); FXA.add(x, .5, z, 0, .3, 0, .5, .5, .1, .8, .95, 1, .8, 0, 0); }
  if (left <= 0 && !ICE.heard) { ICE.heard = 1; try { AU.noise(.9, 'highpass', 1500, .15, .8); AU.tone(300, 70, .5, .1, 'triangle'); } catch (_) { }
    for (let i = 0; i < 50; i++) { const x = rr(-120, 120), z = landZ(x) + rr(4, 170); FX.add(x, .4, z, rr(-1, 1), rr(2, 6), rr(-1, 1), rr(.4, .9), .5, .2, .85, .96, 1, .9, .4, 12); } }
  if (thaw >= 1) iceClear();
}
function iceClear() { ICE.on = false; ICE.k = 0; ICE.t = 0; if (ICE.m) ICE.m.visible = false; SEA.m.position.y = 0; if (S6.m) S6.m.position.y = 0; }
function s01(v) { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); }
Object.assign(window.REFORT, { ICE, iceCast, iceClear });
