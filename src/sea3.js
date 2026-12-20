// ================= V3 (dev only for now): the sea bed, sunken wrecks and the world under the water =================
/* Built the first time anything needs it (the submarine, or an aircraft sinking), so normal play pays nothing.
   Under the water: thick blue-green fog that darkens with depth, the surface seen from below (a bright Snell's window
   straight up, dark total reflection further out), light rays slanting down, drifting marine snow, caustics rippling
   over the sand and the wrecks, swaying kelp, rocks and shoals of fish. */
function V3() { return typeof DEV !== "undefined" && DEV.on; }
var UW = null;
var UWU = { t: { value: 0 }, caus: { value: 1 } };
function seaFloorY(x, z) {
  const d = z - landZ(x);
  if (d < 0) return -2 + d * .4; // up under the shingle and the cliff foot
  let y = -(2.5 + 30 * (1 - Math.exp(-d / 40)) + 16 * smooth01((d - 140) / 260));
  y += 2.4 * Math.sin(x * .045 + z * .021) * Math.sin(z * .033 - x * .012) + 1.2 * Math.sin(x * .13 + 1.7) * Math.cos(z * .11) * smooth01(d / 30); // sand banks and gullies
  return y;
}
const UW_CAUS = `float uwCaus(vec2 uv,float t){vec2 p=mod(uv*6.28318,6.28318)-250.;vec2 i=p;float c=1.;float inten=.005;
  for(int n=0;n<4;n++){float tt=t*(1.-(3.5/float(n+1)));i=p+vec2(cos(tt-i.x)+sin(tt+i.y),sin(tt-i.y)+cos(tt+i.x));c+=1./length(vec2(p.x/(sin(i.x+tt)/inten),p.y/(cos(i.y+tt)/inten)));}
  c/=4.;c=1.17-pow(c,1.4);return clamp(pow(abs(c),8.),0.,2.);}`;
/* adds rippling caustic light (and optionally a kelp sway) to a standard material */
function uwPatch(m, sway) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uT = UWU.t; sh.uniforms.uCaus = UWU.caus;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vUwW;uniform float uT;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (sway ? `{float k=pow(max(position.y,0.)/${sway.toFixed(1)},1.5);
        #ifdef USE_INSTANCING
        vec2 ph=instanceMatrix[3].xz;
        #else
        vec2 ph=vec2(0.);
        #endif
        transformed.x+=sin(uT*1.1+ph.x*.3+position.y*.25)*k*1.6;transformed.z+=cos(uT*.8+ph.y*.3+position.y*.2)*k*1.1;}` : ''))
      .replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
        vUwW=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
        #else
        vUwW=(modelMatrix*vec4(transformed,1.)).xyz;
        #endif`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vUwW;uniform float uT,uCaus;\n' + UW_CAUS)
      .replace('#include <output_fragment>', 'outgoingLight+=diffuseColor.rgb*vec3(.55,.85,.9)*uwCaus(vUwW.xz/24.,uT*.5)*uCaus*1.4*clamp(1.+vUwW.y/55.,.15,1.);\n#include <output_fragment>');
  };
  return m;
}
/* ---------- textures ---------- */
function uwSandTex() {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = '#b9a98a'; c.fillRect(0, 0, w, h);
    const img = c.getImageData(0, 0, w, h), d = img.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4;
      const rip = Math.sin((y + Math.sin(x * .03) * 9 + Math.sin(x * .011 + 2) * 14) * .32) * .5 + .5, n = Math.random();
      const v = .82 + rip * .16 + (n - .5) * .14; d[i] = 186 * v; d[i + 1] = 170 * v; d[i + 2] = 138 * v; }
    c.putImageData(img, 0, 0);
    for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(${60 + Math.random() * 40},${55 + Math.random() * 30},${40},${.15 + Math.random() * .25})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, .8 + Math.random() * 2.4, 0, TAU); c.fill(); } // pebbles and shell grit
  }, 70, 55);
}
function uwRustTex(base) {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const r = 2 + Math.random() * 22, a = Math.random() * .35;
      c.fillStyle = Math.random() < .55 ? `rgba(${120 + Math.random() * 70},${50 + Math.random() * 30},${20},${a})` : Math.random() < .6 ? `rgba(${50},${80 + Math.random() * 40},${50},${a})` : `rgba(20,24,22,${a})`;
      c.beginPath(); c.ellipse(Math.random() * w, Math.random() * h, r, r * (.4 + Math.random()), Math.random() * 3, 0, TAU); c.fill(); }
    for (let k = 0; k < 120; k++) { const x = Math.random() * w, y = Math.random() * h; const g = c.createLinearGradient(x, y, x, y + 60); g.addColorStop(0, 'rgba(110,48,18,.45)'); g.addColorStop(1, 'rgba(110,48,18,0)'); c.fillStyle = g; c.fillRect(x, y, 2 + Math.random() * 4, 60); } // rust runs
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let y = 0; y < h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } // plate seams
    for (let x = 0; x < w; x += 96) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  }, 2, 2);
}
function uwWoodTex() {
  return tex(512, 512, (c, w, h) => {
    c.fillStyle = '#3d2e1f'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) { const v = 40 + Math.random() * 30; c.fillStyle = `rgb(${v + 20},${v + 8},${v - 6})`; c.fillRect(0, y + 1, w, 14);
      for (let k = 0; k < 30; k++) { c.strokeStyle = `rgba(20,14,8,${.2 + Math.random() * .3})`; c.beginPath(); const x0 = Math.random() * w; c.moveTo(x0, y + 2 + Math.random() * 12); c.lineTo(x0 + 30 + Math.random() * 60, y + 2 + Math.random() * 12); c.stroke(); }
      c.fillStyle = 'rgba(10,8,5,.7)'; c.fillRect(0, y, w, 1.5); }
    for (let k = 0; k < 500; k++) { c.fillStyle = `rgba(${60 + Math.random() * 40},${100 + Math.random() * 50},${70},${Math.random() * .3})`; c.beginPath(); c.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 10, 0, TAU); c.fill(); } // weed and growth
  }, 2, 2);
}
/* ---------- wrecks ---------- */
function uwHull(L, B, D, bowK, sternK, seg) { // a ship's hull from a subdivided box: pinched to a bow, rounded at the bilge
  const g = new THREE.BoxGeometry(B, D, L, 8, 6, seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i); const z = p.getZ(i), u = z / (L / 2);
    const bow = u > 0 ? (bowK ? 1 - Math.pow(Math.max(0, (u - (1 - bowK)) / bowK), 1.6) : 1) : (sternK ? 1 - Math.pow(Math.max(0, (-u - (1 - sternK)) / sternK), 2) * .55 : 1);
    const low = (D / 2 - y) / D; x *= bow * (1 - .35 * low * low); if (y < 0) x *= 1 - .25 * Math.pow(-y / (D / 2), 2);
    p.setX(i, x); p.setY(i, y + (u > .6 ? Math.pow((u - .6) / .4, 2) * D * .25 : 0)); }
  g.computeVertexNormals(); return g;
}
function uwWreckCargo(mat, dark) {
  const g = new THREE.Group(), L = 64, B = 11, D = 8;
  /* broken in two: the bow section lies apart at an angle, the stern settles with its superstructure */
  const ms = mat.clone(); ms.side = THREE.DoubleSide; uwPatch(ms);
  const bow = new THREE.Mesh(uwHull(L * .48, B, D, .5, 0, 22), ms), stern = new THREE.Mesh(uwHull(L * .55, B, D, 0, .35, 24), ms);
  bow.position.set(5, 0, 17); bow.rotation.set(.06, .35, .22); stern.position.set(-2, -.5, -16); stern.rotation.set(-.04, -.1, -.3);
  for (const [h, z] of [[bow, -L * .24], [stern, L * .275]]) { const cap = new THREE.Mesh(new THREE.PlaneGeometry(B * .8, D * .9), dark); cap.position.z = z * .999; cap.rotation.y = z < 0 ? Math.PI : 0; h.add(cap); } // the torn-open ends
  g.add(bow, stern);
  const sup = new THREE.Group(); stern.add(sup); sup.position.set(0, D / 2, -8);
  for (const [w, h, d, y] of [[9, 3, 7, 1.5], [8, 2.6, 6, 4.3], [6, 2.2, 5, 6.7]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); b.position.y = y; sup.add(b);
    for (let k = -2; k <= 2; k++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(.8, .7), dark); win.position.set(k * 1.6, y + .2, d / 2 + .02); sup.add(win); } }
  const fun = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.5, 5, 20, 1, true), mat); fun.position.set(0, 10, -1.5); fun.rotation.z = .5; sup.add(fun);
  for (const z of [-4, 6]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 12, 10), mat); m.position.set(0, D / 2 + 3, z); m.rotation.x = z > 0 ? 1.1 : .2; bow.add(m); } // cargo derricks, one fallen
  for (const z of [6, 14]) { const h = new THREE.Mesh(new THREE.BoxGeometry(7, .6, 6), dark); h.position.set(0, D / 2 + .1, z); stern.add(h); } // open holds
  return g;
}
function uwWreckSail(wood, dark) {
  const g = new THREE.Group(), L = 34, B = 9, D = 6;
  const hull = new THREE.Mesh(uwHull(L, B, D, .3, .15, 30), wood); hull.rotation.z = .55; hull.position.y = 1; g.add(hull);
  /* the planking has rotted away amidships, leaving the ribs */
  for (let k = 0; k < 9; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(B * .46, .22, 6, 18, Math.PI), wood); r.rotation.set(0, 0, Math.PI); r.position.set(0, D * .15, -4 + k * 1.3); r.scale.y = 1.15; hull.add(r); }
  const m1 = new THREE.Mesh(new THREE.CylinderGeometry(.35, .55, 24, 12), wood); m1.position.set(-6, -1, 3); m1.rotation.set(1.45, 0, .5); g.add(m1); // masts lying on the sand
  const m2 = new THREE.Mesh(new THREE.CylinderGeometry(.3, .45, 18, 12), wood); m2.position.set(7, -1.4, -6); m2.rotation.set(1.5, 0, -.9); g.add(m2);
  for (let k = 0; k < 4; k++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.5, .6, 2.4, 14), dark); c.rotation.z = Math.PI / 2; c.position.set(rr(-8, 8), -1.6, rr(-10, 10)); c.rotation.y = R() * 3; g.add(c); } // spilled cannon
  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.4, .9, .9), wood); chest.position.set(3, -1.6, 9); chest.rotation.y = .7; g.add(chest);
  return g;
}
function uwWreckBoat(mat, dark) {
  const g = new THREE.Group(), hull = new THREE.Mesh(uwHull(14, 4.4, 2.6, .35, .1, 16), mat); hull.rotation.set(.1, 0, Math.PI * .92); hull.position.y = .6; g.add(hull);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2, 3.4), mat); cab.position.set(0, -1.9, -2); hull.add(cab);
  const net = new THREE.Mesh(new THREE.PlaneGeometry(9, 5, 8, 4), new THREE.MeshStandardMaterial({ color: 0x4d5a3c, transparent: true, opacity: .55, side: THREE.DoubleSide, roughness: 1 })); net.rotation.x = -1.3; net.position.set(4, -.8, 5); g.add(net);
  return g;
}
/* ---------- build ---------- */
function uwBuild() {
  if (UW) return UW;
  const G = new THREE.Group(); G.visible = false; scene.add(G);
  /* the sea bed */
  const W = 1000, Dp = 900, sx = MOBILE ? 120 : 200, sz = MOBILE ? 110 : 180;
  const g = new THREE.PlaneGeometry(W, Dp, sx, sz); g.rotateX(-Math.PI / 2); g.translate(0, 0, Dp / 2 - 60);
  const p = g.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
  const sand = new THREE.Color(0xcab894), silt = new THREE.Color(0x6f7461), rock = new THREE.Color(0x5b6158), weed = new THREE.Color(0x56704a);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = seaFloorY(x, z); p.setY(i, y);
    const d = z - landZ(x), n1 = Math.sin(x * .07 + z * .05) * Math.sin(z * .09 - x * .03), n2 = Math.sin(x * .21 + 1) * Math.cos(z * .17);
    c.copy(sand).lerp(silt, smooth01((d - 60) / 220)); if (n1 > .45) c.lerp(rock, (n1 - .45) * 1.6); if (n2 > .55 && d > 10 && d < 120) c.lerp(weed, (n2 - .55) * 1.8);
    c.multiplyScalar(rr(.93, 1.05)); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  const bedM = uwPatch(new THREE.MeshStandardMaterial({ vertexColors: true, map: uwSandTex(), roughness: 1, metalness: 0 }));
  const bed = new THREE.Mesh(g, bedM); bed.receiveShadow = true; G.add(bed);
  /* rocks */
  const rg = new THREE.IcosahedronGeometry(1, 2), rp = rg.attributes.position;
  for (let i = 0; i < rp.count; i++) { const v = new THREE.Vector3(rp.getX(i), rp.getY(i), rp.getZ(i)); const k = 1 + .22 * Math.sin(v.x * 4.1 + v.y * 2.3) + .15 * Math.sin(v.z * 5.7 - v.x * 3) + rr(-.04, .04); v.multiplyScalar(k); v.y *= .7; rp.setXYZ(i, v.x, v.y, v.z); }
  rg.computeVertexNormals();
  const NRk = MOBILE ? 90 : 200, rocks = new THREE.InstancedMesh(rg, uwPatch(new THREE.MeshStandardMaterial({ color: 0x6a6e66, roughness: .95, flatShading: true })), NRk), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i < NRk; i++) { const x = rr(-300, 260), z = landZ(x) + Math.pow(R(), 1.6) * 420 + 4, k = rr(.8, 4.5) * (R() < .1 ? 2.2 : 1); v.set(x, seaFloorY(x, z) + k * .2, z); q.setFromEuler(new THREE.Euler(rr(-.4, .4), R() * TAU, rr(-.4, .4))); s.set(k * rr(.8, 1.5), k, k * rr(.8, 1.4)); rocks.setMatrixAt(i, m4.compose(v, q, s)); rocks.setColorAt(i, new THREE.Color().setHSL(.25 + rr(-.08, .08), rr(.05, .2), rr(.28, .42))); }
  G.add(rocks);
  /* kelp: tall swaying ribbons in the shallows */
  const kg = new THREE.PlaneGeometry(.9, 14, 1, 14); kg.translate(0, 7, 0); { const kp = kg.attributes.position; for (let i = 0; i < kp.count; i++) { const y = kp.getY(i); kp.setX(i, kp.getX(i) * (1 - y / 18) + Math.sin(y * .7) * .3); } kg.computeVertexNormals(); }
  const NK = MOBILE ? 260 : 700, kelp = new THREE.InstancedMesh(kg, uwPatch(new THREE.MeshStandardMaterial({ color: 0x4f6b2c, roughness: .8, side: THREE.DoubleSide, emissive: 0x0c1806 }), 14), NK);
  for (let i = 0, n = 0; n < NK && i < NK * 6; i++) { const x = rr(-280, 220), z = landZ(x) + rr(6, 110), y = seaFloorY(x, z); if (y < -24 || Math.sin(x * .05) * Math.cos(z * .07) < -.2) continue;
    const h = rr(.5, 1.3) * Math.min(1, -y / 12); v.set(x, y, z); q.setFromEuler(new THREE.Euler(0, R() * TAU, rr(-.1, .1))); s.set(rr(.7, 1.3), h, 1); kelp.setMatrixAt(n, m4.compose(v, q, s)); kelp.setColorAt(n, new THREE.Color().setHSL(rr(.18, .27), rr(.35, .6), rr(.22, .35))); n++; kelp.count = n; }
  G.add(kelp);
  /* wrecks, scattered at random on deeper sand */
  const rust = uwPatch(new THREE.MeshStandardMaterial({ map: uwRustTex('#5d4636'), roughness: .9, metalness: .25 })), rust2 = uwPatch(new THREE.MeshStandardMaterial({ map: uwRustTex('#3f4a4c'), roughness: .85, metalness: .3 }));
  const wood = uwPatch(new THREE.MeshStandardMaterial({ map: uwWoodTex(), roughness: 1 })), dark = new THREE.MeshBasicMaterial({ color: 0x050807 });
  const wrecks = [], kinds = [() => uwWreckCargo(rust, dark), () => uwWreckSail(wood, dark), () => uwWreckBoat(rust2, dark), () => uwWreckCargo(rust2, dark), () => uwWreckBoat(rust, dark), () => uwWreckSail(wood, dark)];
  for (const mk of kinds) { let x, z, ok = false; for (let t = 0; t < 40 && !ok; t++) { x = rr(-240, 200); z = landZ(x) + rr(45, 320); ok = wrecks.every(w => Math.hypot(w.position.x - x, w.position.z - z) > 70); }
    const w = mk(); w.position.set(x, seaFloorY(x, z) + .4, z); w.rotation.y = R() * TAU; w.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); G.add(w); wrecks.push(w); }
  /* the surface seen from below: the sea's own moving mesh, drawn from underneath */
  const underM = new THREE.ShaderMaterial({ side: THREE.BackSide, fog: true, extensions: { derivatives: true },
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 } }]),
    vertexShader: `varying vec3 vW;
#include <fog_pars_vertex>
void main(){vec4 wp=modelMatrix*vec4(position,1.);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform float uT;varying vec3 vW;
#include <fog_pars_fragment>
void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(N.y>0.)N=-N;vec3 V=normalize(vW-cameraPosition);
float c=dot(V,-N);float win=smoothstep(.62,.8,c);
float rip=sin(vW.x*.9+uT*1.9+sin(vW.z*.4))*sin(vW.z*.8-uT*1.6+sin(vW.x*.3));
vec3 sky=vec3(.72,.9,.96)*(1.25+.25*rip),tir=vec3(.03,.2,.25)*(1.+.3*rip);
vec3 col=mix(tir,sky,win)+vec3(1.,.98,.9)*pow(max(c,0.),40.)*1.5;
gl_FragColor=vec4(col,1.);
#include <fog_fragment>
}` });
  const under = new THREE.Mesh(SEA.m.geometry, underM); under.frustumCulled = false; G.add(under);
  /* light rays slanting down from the surface */
  const rayT = tex(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.6, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const g2 = c.createLinearGradient(0, 0, w, 0); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(.5, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, w, h); }, 1, 1, false);
  const rays = []; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(rr(3, 8), 60), new THREE.MeshBasicMaterial({ map: rayT, color: 0xbfeeea, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
    m.userData = { ox: rr(-45, 45), oz: rr(-45, 45), ph: R() * TAU, tilt: rr(.15, .35) }; G.add(m); rays.push(m); }
  /* marine snow: a cube of drifting specks wrapped round the camera in the shader, so it never runs out */
  const NS = MOBILE ? 900 : 2200, sp = new Float32Array(NS * 3); for (let i = 0; i < NS * 3; i++) sp[i] = R() * 60;
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const snowM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uCam: { value: new THREE.Vector3() }, uT: UWU.t, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: `uniform vec3 uCam;uniform float uT,uPx;varying float vA;void main(){vec3 p=position+vec3(sin(uT*.3+position.y)*.6,-uT*.25,cos(uT*.2+position.x)*.5);
      p=mod(p-uCam+30.,60.)+uCam-30.;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vA=clamp(1.-d/45.,0.,1.)*.8;gl_PointSize=uPx*clamp(30./d,1.,5.);}`,
    fragmentShader: `varying float vA;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(.85,.95,.92,vA*(1.-r*2.));}` });
  const snow = new THREE.Points(sg, snowM); snow.frustumCulled = false; G.add(snow);
  /* shoals of fish circling over the wrecks and rocks */
  const fg = (() => { const b = new THREE.SphereGeometry(.5, 10, 6); b.scale(.32, .55, 1.25); const t = new THREE.ConeGeometry(.35, .5, 4); t.rotateX(-Math.PI / 2); t.translate(0, 0, -.8); t.scale(.2, 1, 1);
    const m = new THREE.BufferGeometry(), pa = [...b.toNonIndexed().attributes.position.array, ...t.toNonIndexed().attributes.position.array]; m.setAttribute('position', new THREE.Float32BufferAttribute(pa, 3)); m.computeVertexNormals(); return m; })();
  const NF = MOBILE ? 90 : 220, fish = new THREE.InstancedMesh(fg, uwPatch(new THREE.MeshStandardMaterial({ color: 0xc8d4d8, roughness: .35, metalness: .6 })), NF); fish.frustumCulled = false;
  const schools = []; for (let i = 0; i < 6; i++) { const w = wrecks[i % wrecks.length]; schools.push({ cx: w.position.x + rr(-20, 20), cz: w.position.z + rr(-20, 20), y: Math.max(seaFloorY(w.position.x, w.position.z) + rr(5, 12), -30), r: rr(7, 16), sp: rr(.15, .35) * (R() < .5 ? -1 : 1), ph: R() * TAU }); }
  const fishD = []; for (let i = 0; i < NF; i++) { fishD.push({ s: schools[i % schools.length], a: R() * TAU, dr: rr(-3, 3), dy: rr(-2.5, 2.5), ph: R() * TAU, k: rr(.7, 1.3) }); fish.setColorAt(i, new THREE.Color().setHSL(rr(.5, .6), rr(.05, .25), rr(.55, .8))); }
  G.add(fish);
  UW = { G, bed, rays, snow, snowM, under, underM, fish, fishD, wrecks, on: false, fog0: null, hidden: [] };
  return UW;
}
/* ---------- every frame ---------- */
var _uwM = new THREE.Matrix4(), _uwQ = new THREE.Quaternion(), _uwS = new THREE.Vector3(1, 1, 1), _uwP = new THREE.Vector3(), _uwE = new THREE.Euler(), _uwC = new THREE.Color();
var UW_FOG_TOP = new THREE.Color(0x1d6b7a), UW_FOG_DEEP = new THREE.Color(0x041a22);
function uwTick(dt, t) {
  if (typeof UWU === 'undefined' || !UWU) return;
  const want = V3() && (JF.on && (JF.kind === 'sub' || JF.ph === 'sink'));
  if (!want && !UW) return;
  if (want) uwBuild();
  UW.G.visible = want; UWU.t.value = t;
  const cp = camera.position, under = want && cp.y < waveH(cp.x, cp.z, t) - .15 && cp.z > edgeZ(cp.x);
  if (under !== UW.on) {
    UW.on = under;
    if (under) { UW.fog0 = { c: scene.fog.color.clone(), n: scene.fog.near, f: scene.fog.far, bg: scene.background }; UW.hidden = []; scene.traverse(o => { if (o.visible && o.material && o.material.fog === false && !UW.G.children.includes(o) && o !== UW.snow) { UW.hidden.push(o); o.visible = false; } }); }
    else { if (UW.fog0) { scene.fog.color.copy(UW.fog0.c); scene.fog.near = UW.fog0.n; scene.fog.far = UW.fog0.f; scene.background = UW.fog0.bg; } for (const o of UW.hidden) o.visible = true; UW.hidden = []; }
  }
  for (const r of UW.rays) r.visible = under; UW.snow.visible = under;
  if (under) {
    const dep = clamp(-cp.y / 45, 0, 1); _uwC.copy(UW_FOG_TOP).lerp(UW_FOG_DEEP, dep);
    scene.fog.color.copy(_uwC); scene.fog.near = .5; scene.fog.far = 70 - dep * 25; scene.background = _uwC;
    UW.snowM.uniforms.uCam.value.copy(cp);
    for (const r of UW.rays) { const u = r.userData; r.position.set(cp.x + u.ox + Math.sin(t * .2 + u.ph) * 3, -28, cp.z + u.oz); r.rotation.set(0, Math.atan2(cp.x - r.position.x, cp.z - r.position.z), u.tilt);
      r.material.opacity = (.06 + .05 * Math.sin(t * .7 + u.ph)) * (1 - dep * .7); }
  }
  /* fish */
  const F = UW.fish; for (let i = 0; i < UW.fishD.length; i++) { const f = UW.fishD[i], s = f.s, a = s.ph + t * s.sp * f.k + f.a * .15 + f.a;
    const r = s.r + f.dr + Math.sin(t * .5 + f.ph) * 1.5, x = s.cx + Math.cos(a) * r, z = s.cz + Math.sin(a) * r, y = s.y + f.dy + Math.sin(t * .9 + f.ph) * .6;
    const yaw = Math.atan2(-Math.sin(a) * Math.sign(s.sp), Math.cos(a) * Math.sign(s.sp)) + Math.sin(t * 9 + f.ph) * .12;
    _uwQ.setFromEuler(_uwE.set(0, yaw, 0)); _uwS.setScalar(f.k); F.setMatrixAt(i, _uwM.compose(_uwP.set(x, y, z), _uwQ, _uwS)); }
  F.instanceMatrix.needsUpdate = true;
}
Object.assign(window.REFORT, { uwBuild, seaFloorY, UWX: () => UW });
