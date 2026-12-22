/* ================= V4 (dev only until V4_LIVE): seasons =================
   A run moves through spring, summer, autumn and winter, three waves each. A season sets the light, the sky, the colour of the
   clifftop and the sea; winter brings snow and icebergs. Day and night and the weather events will be driven from here too. */
var SEASON = { k: null, force: null, cur: null, bergs: [], bw: -1, snow: null, uSnow: { value: 0 }, said: null };
try { SEASON.force = localStorage.getItem('refort.v4season') || null; } catch (e) { }
const SEASON_ORDER = ['spring', 'summer', 'autumn', 'winter'], SEASON_LEN = 3;
const SEASONS = {
  base: { rise: 0, set: 24, n: '', top: 0x4f86b8, mid: 0x9cc1d8, fog: 0xc4d6dc, hs: 0xe4f0ff, hg: 0x6b7a55, hi: .62, sc: 0xfff0d8, si: 2.3, sp: [60, 120, -50], sd: [.45, .8, -.3], grass: 0xd2dcc4, sea: 0xffffff, far: 0x1d4f63, fr: 0xaec2c8, ex: 1.08, snow: 0 },
  spring: { rise: 6, set: 18.5, n: 'Spring', d: 'Fresh grass and clear skies over the Channel', top: 0x5b95c8, mid: 0xa9cfe2, fog: 0xcadfe4, hs: 0xe6f4ff, hg: 0x6f8a52, hi: .64, sc: 0xfff2dc, si: 2.25, sp: [60, 120, -50], sd: [.45, .8, -.3], grass: 0xc6eaa6, sea: 0xf2fff8, far: 0x1f566a, fr: 0xb2c8cc, ex: 1.08, snow: 0 },
  summer: { rise: 4.75, set: 21.3, n: 'Summer', d: 'High sun, dry grass and a bright sea', top: 0x2c72c4, mid: 0x84c0ea, fog: 0xcfe4ee, hs: 0xf0f6ff, hg: 0x8a8450, hi: .68, sc: 0xfff6e2, si: 2.75, sp: [38, 142, -34], sd: [.28, .94, -.18], grass: 0xe8da92, sea: 0xd8fff2, far: 0x1c6076, fr: 0xb8ccd4, ex: 1.12, snow: 0 },
  autumn: { rise: 7, set: 17, n: 'Autumn', d: 'Low golden light and a grey sea', top: 0x66788e, mid: 0xcdb99c, fog: 0xd9c8b0, hs: 0xf2e2cc, hg: 0x7a6844, hi: .7, sc: 0xffcf98, si: 1.95, sp: [88, 84, -56], sd: [.62, .5, -.36], grass: 0xe8bc5e, sea: 0xb9c2bc, far: 0x24505c, fr: 0xc2b6a2, ex: 1.05, snow: 0 },
  winter: { rise: 8, set: 16, n: 'Winter', d: 'Snow on the cliffs and icebergs in the Channel', top: 0x7890a8, mid: 0xbccbd8, fog: 0xd8e1e8, hs: 0xeaf3ff, hg: 0xa2aebc, hi: .82, sc: 0xe6efff, si: 1.6, sp: [96, 60, -56], sd: [.66, .38, -.36], grass: 0xe8eef2, sea: 0xb4c6d6, far: 0x2f5266, fr: 0xc6d0d8, ex: 1.04, snow: 1 },
};
const seasonFor = w => SEASON_ORDER[Math.floor((Math.max(1, w | 0) - 1) / SEASON_LEN) % 4];
function seasonKey() { if (typeof v4On !== 'function' || !v4On()) return 'base'; if (SEASON.force && SEASONS[SEASON.force]) return SEASON.force; if (RUN && RUN.gunLv && RUN.gunLv.daily && SEASONS[RUN.gunLv.daily.season]) return RUN.gunLv.daily.season; return RUN ? seasonFor(RUN.wave) : 'spring'; }
const SEASON_COLS = ['top', 'mid', 'fog', 'hs', 'hg', 'sc', 'grass', 'sea', 'far', 'fr'], SEASON_NUMS = ['hi', 'si', 'ex', 'snow'];
function seasonLook(k) { const S = SEASONS[k], o = {}; for (const c of SEASON_COLS) o[c] = new THREE.Color(S[c]); for (const n of SEASON_NUMS) o[n] = S[n]; o.sp = new THREE.Vector3(...S.sp); o.sd = new THREE.Vector3(...S.sd).normalize(); return o; }
function seasonPaint(L) {
  const U = WM.sky.material.uniforms; U.top.value.copy(L.top); U.mid.value.copy(L.mid); U.hor.value.copy(L.fog); U.sun.value.copy(L.sd).normalize();
  FOG.copy(L.fog); if (typeof UW === 'undefined' || !UW || !UW.on) scene.fog.color.copy(L.fog);
  hemi.color.copy(L.hs); hemi.groundColor.copy(L.hg); sun.color.copy(L.sc);
  if (typeof NV === 'undefined' || NV.sun0 == null) { hemi.intensity = L.hi; sun.intensity = L.si; } else NV.sun0 = [L.si, L.hi]; // under the sailing storm the light is dimmed from these
  sun.position.copy(L.sp); renderer.toneMappingExposure = L.ex;
  for (const g of WM.grass) g.material.color.copy(L.grass);
  SEA.m.material.color.copy(L.sea); if (WM.far) WM.far.material.color.copy(L.far); if (WM.france) WM.france.material.color.copy(L.fr);
  SEASON.uSnow.value = L.snow;
}
/* snow lies on the clifftop: the grass shader fades to white with uSnow */
for (const g of WM.grass) g.material.onBeforeCompile = sh => { sh.uniforms.uSnow = SEASON.uSnow; if (typeof fortGround === 'function') fortGround(sh);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.85,.92)*(.8+.6*dot(diffuseColor.rgb,vec3(.33))),uSnow*.92);'); };
for (const g of WM.grass) { g.material.customProgramCacheKey = () => 'grassSnow'; g.material.needsUpdate = true; }
/* the sand paths and the fort's yard get a lighter dusting, so they still read as paths */
for (const g of WM.sand || []) { g.material.onBeforeCompile = sh => { sh.uniforms.uSnow = SEASON.uSnow; if (typeof fortGround === 'function') fortGround(sh);
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSnow;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.93),uSnow*.62);'); };
  g.material.customProgramCacheKey = () => 'sandSnow'; g.material.needsUpdate = true; }

/* ---------- falling snow: a box of flakes that follows the camera ---------- */
function snowMake() {
  const q = typeof SET !== 'undefined' ? SET.quality : 'high'; if (q === 'potato') return null;
  const n = q === 'low' ? 500 : MOBILE ? 800 : 1500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = rr(-70, 70); p[i * 3 + 1] = rr(0, 60); p[i * 3 + 2] = rr(-70, 70); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: .55, transparent: true, opacity: .9, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = 4; scene.add(m); return m;
}
function snowTick(dt, t, on) {
  if (!on) { if (SEASON.snow) SEASON.snow.visible = false; return; }
  if (!SEASON.snow) { if (SEASON.snow === 0) return; SEASON.snow = snowMake() || 0; if (!SEASON.snow) return; }
  const m = SEASON.snow, a = m.geometry.attributes.position, p = a.array; m.visible = true; m.position.set(camera.position.x, camera.position.y - 28, camera.position.z);
  for (let i = 0; i < p.length; i += 3) { p[i + 1] -= (3.2 + (i % 7) * .25) * dt; p[i] += Math.sin(t * .8 + i) * .6 * dt - 1.4 * dt; if (p[i + 1] < 0) p[i + 1] += 60; if (p[i] < -70) p[i] += 140; }
  a.needsUpdate = true;
}

/* ---------- icebergs (winter): they drift across the boats' lanes. Small boats have to go round them, big ships break them,
   and a shell that lands on one is soaked up by the ice. Enough hits and it breaks apart. ---------- */
function bergMake(r) {
  const g = new THREE.IcosahedronGeometry(1, 1), p = g.attributes.position, seen = {};
  for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(','); const j = seen[key] || (seen[key] = [rr(.72, 1.18), rr(.8, 1.25)]); const y = p.getY(i);
    p.setXYZ(i, p.getX(i) * j[0] * 1.05, y > 0 ? y * j[1] * 1.25 : y * .55, p.getZ(i) * j[0]); }
  g.computeVertexNormals();
  const grp = new THREE.Group(), ice = new THREE.Mesh(g, std({ color: 0xe9f5ff, roughness: .38, metalness: .05, flatShading: true, emissive: 0x4a7f9c, emissiveIntensity: .22 })); ice.scale.set(r, r * .8, r); ice.castShadow = true; grp.add(ice);
  const sk = new THREE.Mesh(new THREE.CircleGeometry(r * 1.45, 20), new THREE.MeshBasicMaterial({ color: 0x8fe4ea, transparent: true, opacity: .3, depthWrite: false })); sk.rotation.x = -Math.PI / 2; sk.position.y = .12; grp.add(sk);
  grp.userData.ice = ice; return grp;
}
function bergAdd(x, z, r) {
  r = r || rr(5.5, 9.5); const g = bergMake(r), w = RUN ? RUN.wave : 1;
  const b = { g, x: x == null ? rr(-55, 55) : x, z: z == null ? rr(75, 215) : z, r, vx: rr(.35, .9) * (R() < .5 ? -1 : 1), hp: 0, ph: rr(0, 6), spin: rr(-.05, .05), hitT: 0, dead: false };
  b.max = b.hp = Math.round((420 + 70 * w) * r / 7); g.position.set(b.x, 0, b.z); g.rotation.y = rr(0, 6); scene.add(g); SEASON.bergs.push(b); return b;
}
function bergClear() { for (const b of SEASON.bergs) scene.remove(b.g); SEASON.bergs.length = 0; }
function bergHurt(b, d) {
  if (b.dead) return; b.hp -= d; b.hitT = .25;
  if (b.hp <= 0) { b.dead = true; scene.remove(b.g);
    if (typeof puff === 'function') { puff(b.x, 2, b.z, 26, { sp0: 3, sp1: 11, up0: 3, up1: 12, l0: .6, l1: 1.3, s0: .9, s1: .3, r: .9, g: .97, b: 1, a: 1, grav: 14, drag: .4 }); puff(b.x, .4, b.z, 14, { sp0: 2, sp1: 7, up0: 1, up1: 4, l0: .5, l1: 1, s0: 1.4, s1: .5, r: 1, g: 1, b: 1, a: .8, grav: 6, drag: 1 }); }
    if (typeof AU !== 'undefined' && AU.splash) try { AU.splash(); } catch (e) { } }
}
function bergBlast(x, z, rad, dmg) {
  let soaked = false; for (const b of SEASON.bergs) { if (b.dead) continue; const d = Math.hypot(b.x - x, b.z - z); if (d < b.r * .9) { bergHurt(b, dmg); soaked = true; } else if (d < rad + b.r) bergHurt(b, dmg * .5); }
  return soaked;
}
/* the ice a berg shows above the water: about r across and r tall, with a foot under the surface */
function bergChips(x, y, z) { if (typeof puff === 'function') puff(x, Math.max(.6, y), z, 5, { sp0: 2, sp1: 6, up0: 2, up1: 6, l0: .3, l1: .7, s0: .35, s1: .12, r: .92, g: .98, b: 1, a: 1, grav: 14, drag: .4 }); }
function bergPoint(p, dmg, deep) { /* is this point inside an iceberg? if so the ice takes the hit */
  for (const b of SEASON.bergs) { if (b.dead) continue; const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < b.r * .88 && p.y < b.r * (1 - d / b.r * .6) && (deep || p.y > -b.r * .5)) { bergChips(p.x, p.y, p.z); bergHurt(b, dmg || 0); return b; } }
  return null;
}
function bergLine(x0, y0, z0, x1, y1, z1) { /* the first iceberg a straight shot from 0 to 1 runs into */
  let best = null, bu = 2; const vx = x1 - x0, vz = z1 - z0, L2 = vx * vx + vz * vz || 1;
  for (const b of SEASON.bergs) { if (b.dead) continue; const u = clamp(((b.x - x0) * vx + (b.z - z0) * vz) / L2, 0, 1), d = Math.hypot(x0 + vx * u - b.x, z0 + vz * u - b.z);
    if (d < b.r * .85 && lerp(y0, y1, u) < b.r * (1 - d / b.r * .6) && u < bu) { bu = u; best = b; } }
  if (best) best._u = bu; return best;
}
/* where a lobbed jet (the water cannon) first meets an iceberg on its arc from the muzzle to (tx, tz), if it does */
function bergArc(mz, tx, tz, T, gv) {
  if (!SEASON.bergs.length) return null;
  for (let i = 1; i <= 24; i++) { const u = i / 24, x = lerp(mz.x, tx, u), z = lerp(mz.z, tz, u), y = mz.y * (1 - u) + .5 * gv * T * T * u * (1 - u);
    for (const b of SEASON.bergs) { if (b.dead) continue; const d = Math.hypot(b.x - x, b.z - z); if (d < b.r * .88 && y < b.r * (1 - d / b.r * .6)) return { b, x, y: Math.max(.3, y), z, u }; } }
  return null;
}
function bergShot(x0, y0, z0, x1, y1, z1, dmg) {
  if (!SEASON.bergs.length) return null; const b = bergLine(x0, y0, z0, x1, y1, z1); if (!b) return null;
  const L = Math.hypot(x1 - x0, z1 - z0) || 1, u = Math.max(0, b._u - b.r * .7 / L); bergChips(lerp(x0, x1, u), lerp(y0, y1, u), lerp(z0, z1, u)); bergHurt(b, dmg || 0); return b;
}
/* dolphins (and anything else that swims with a heading) turn away from the ice ahead and are never inside it */
function bergAvoid(a, dt) {
  for (const b of SEASON.bergs) { if (b.dead) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, clear = b.r + 3.5; if (d > clear + 16) continue;
    const fx = Math.sin(a.hd), fz = Math.cos(a.hd), ahead = (dx * fx + dz * fz) / d, side = fx * dz - fz * dx; // side > 0: the berg is to the left of the bow
    if (ahead > -.2) a.hd += (side > 0 ? 1 : -1) * dt * 2.6 * clamp((clear + 16 - d) / 16, 0, 1) * (.4 + ahead);
    if (d < clear) { a.x -= dx / d * (clear - d); a.z -= dz / d * (clear - d); } }
}
function bergSteer(b, dt) {
  const L = SEASON && SEASON.bergs; if (!L || !L.length || (b.state !== 'go' && b.state !== 'retreat')) return;
  const ra = Math.max(b.T.len, b.T.beam * 1.6) * BOAT_S * .5; if (b.bergCd > 0) b.bergCd -= dt;
  for (const g of L) { if (g.dead) continue; const dx = b.x - g.x, dz = b.z - g.z; if (Math.abs(dx) > 40 || Math.abs(dz) > 40) continue;
    const min = ra + g.r, gap = min + 20, d = Math.hypot(dx, dz) || .01; if (d >= gap) continue;
    if (b.T.ship || b.T.boss) { if (d < min) { bergHurt(g, 420 * dt * b.T.len / 15); b.vx *= 1 - .8 * dt; b.vz *= 1 - .8 * dt; if (!(b.bergCd > 0)) { b.bergCd = .5; b.damage(b.maxhp * .02 * (1 + (RUN.mod.bergDmg || 0)), 'berg'); bergChips(lerp(b.x, g.x, .5), 1.5, lerp(b.z, g.z, .5)); } } continue; } // a ship ploughs through, losing way as she breaks the ice
    const k = (gap - d) / gap, sd = Math.abs(dx) < .4 ? (b.ph > 3 ? 1 : -1) : dx > 0 ? 1 : -1; b.vx += sd * k * 14 * dt; if (b.state === 'go') b.lane = clamp(b.lane + sd * k * 14 * dt, -36, 58);
    if (d < min) { const push = min - d; b.x += dx / d * push; b.z += dz / d * push;
      if (!(b.bergCd > 0)) { b.bergCd = 1; const sp = Math.hypot(b.vx, b.vz); b.damage(b.maxhp * (.1 + Math.min(.25, sp * .03)) * (1 + (RUN.mod.bergDmg || 0)), 'berg'); bergHurt(g, 25); bergChips(lerp(b.x, g.x, .6), 1, lerp(b.z, g.z, .6)); b.vx *= .4; b.vz *= .4; if (typeof floatText === 'function' && !b.dead) floatText(b.x, 3, b.z, 'CRUNCH', '#bfe9ff'); } } }
}
function bergTick(dt, t, winter) {
  if (!winter || !RUN) { if (SEASON.bergs.length) bergClear(); SEASON.bw = -1; return; }
  if (GAME.state === 'wave' && SEASON.bw !== RUN.wave) { SEASON.bw = RUN.wave; bergClear(); const n = 3 + Math.min(3, Math.floor(RUN.wave / 6)) + (RUN.mod.bergN || 0);
    for (let i = 0; i < n; i++) { let x, z, ok, tries = 0; do { x = rr(-55, 55); z = rr(75, 215); ok = !SEASON.bergs.some(o => Math.hypot(o.x - x, o.z - z) < (n > 6 ? 26 : 34)); } while (!ok && ++tries < 20); bergAdd(x, z); } }
  const ships = []; if (JF.on && JF.kind === 'ship' && JF.m) ships.push(JF.m.position); if (typeof CREW !== 'undefined' && CREW) for (const c of CREW) if (c.k === 'ship' && c.m) ships.push(c.m.position);
  for (let i = SEASON.bergs.length - 1; i >= 0; i--) { const b = SEASON.bergs[i]; if (b.dead) { SEASON.bergs.splice(i, 1); continue; }
    b.x += b.vx * dt; if (b.x > 68 && b.vx > 0 || b.x < -68 && b.vx < 0) b.vx = -b.vx;
    for (const o of SEASON.bergs) if (o !== b && !o.dead) { const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz) || .01, min = b.r + o.r + 2; if (d < min) { b.x += dx / d * (min - d) * .5; b.z += dz / d * (min - d) * .5; if (Math.sign(b.vx) !== Math.sign(dx)) b.vx = -b.vx; } }
    for (const s of ships) if (Math.hypot(s.x - b.x, s.z - b.z) < b.r + 7) bergHurt(b, 900 * dt); // your own ship is an icebreaker
    if (b.hitT > 0) b.hitT -= dt; const k = .55 + .45 * Math.max(0, b.hp / b.max), wob = b.hitT > 0 ? 1 + Math.sin(b.hitT * 60) * .04 : 1;
    b.g.position.set(b.x, waveH(b.x, b.z, t) * .5 - (1 - k) * b.r * .5, b.z); b.g.rotation.y += b.spin * dt; b.g.rotation.z = Math.sin(t * .5 + b.ph) * .03; b.g.scale.setScalar(wob); }
}

/* ---------- the season itself ---------- */
function seasonHud(k) {
  let e = document.getElementById('hSeason'); const S = SEASONS[k];
  if (!e) { const v = document.getElementById('hVer'); if (!v) return; e = document.createElement('div'); e.id = 'hSeason'; e.style.cssText = 'font:700 12px/1.2 inherit;color:#fff;opacity:.9;margin:2px 0 3px 4px;text-shadow:0 1px 3px rgba(0,0,0,.6);pointer-events:none'; v.insertAdjacentElement('afterend', e); }
  if (k === 'base') { e.style.display = 'none'; return; } e.style.display = '';
  const left = SEASON.force || !RUN ? '' : ' · ' + (SEASON_LEN - ((RUN.wave - 1) % SEASON_LEN)) + ' wave' + (SEASON_LEN - ((RUN.wave - 1) % SEASON_LEN) === 1 ? '' : 's') + ' left';
  const h = ({ spring: '🌱', summer: '☀️', autumn: '🍂', winter: '❄️' })[k] + ' ' + S.n + left + (typeof DAY !== 'undefined' && DAY ? ' · ' + dayClock() : '') + (typeof wxHud === 'function' && typeof WX !== 'undefined' && WX ? wxHud() : ''); if (e.textContent !== h) e.textContent = h;
}
/* ---------- day and night: a 60 second wave runs from 8 in the morning to 8 at night. Each season has its own sunrise and sunset
   (UK times), so a summer wave is light to the end and a winter one starts at dawn and is dark for its last third. ---------- */
var DAY = { tod: 12, hold: null, k: 1, out: null, stars: null, lamps: null, w: -1, T0: 60 };
try { const h = localStorage.getItem('refort.v4tod'); DAY.hold = h == null || h === '' ? null : +h; } catch (e) { }
const DAY_C = { nTop: new THREE.Color(0x04070f), nMid: new THREE.Color(0x0b1424), nFog: new THREE.Color(0x101b2c), nHs: new THREE.Color(0x6f86c0), nHg: new THREE.Color(0x1c2434), moon: new THREE.Color(0xa9bdf5), gold: new THREE.Color(0xff9a4a), goldSky: new THREE.Color(0xf2a86a), nSea: new THREE.Color(0x5a6e96), nGrass: new THREE.Color(0x6c7fa8), nFr: new THREE.Color(0x0d1626) };
const daySm = (x, a, b) => { const v = clamp((x - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
function dayTarget() {
  if (DAY.hold != null) return DAY.hold;
  if (RUN && RUN.gunLv && RUN.gunLv.daily && GAME.state !== 'menu') return RUN.gunLv.daily.tod; /* the daily challenge is fought at its own hour */
  if (!RUN || GAME.state === 'disc') return 12;
  if ((GAME.state === 'wave' || GAME.state === 'paused') && typeof mistOn === 'function' && mistOn() && !JF.on) { DAY.w = RUN.wave; return (8 + 12 * (60 - GAME.waveT + (GAME.flyEl || 0)) / 60) % 24; } /* V5 hunt waves have no clock, so the day runs on the time fought: morning to evening in a minute, then on through the night */
  if (GAME.state === 'wave' || GAME.state === 'paused') { if (DAY.w !== RUN.wave) { DAY.w = RUN.wave; DAY.T0 = clamp(GAME.waveT || 60, 30, 600); } return 8 + 12 * clamp(1 - GAME.waveT / DAY.T0, 0, 1); }
  return DAY.w === RUN.wave ? 20 : 8; // after a wave it stays evening; before the next one it is morning again
}
function dayLook(L, S, dt) {
  const tg = dayTarget(); let d = tg - DAY.tod; if (typeof mistOn === 'function' && mistOn()) { if (d > 12) d -= 24; else if (d < -12) d += 24; } if (Math.abs(d) < .02 || !dt) DAY.tod = tg; else { DAY.tod += d * Math.min(1, dt * (Math.abs(d) > 1.5 ? 1.2 : 6)); if (DAY.tod >= 24) DAY.tod -= 24; else if (DAY.tod < 0) DAY.tod += 24; }
  const h = DAY.tod, len = S.set - S.rise, ph = (h - S.rise) / len, el = ph > 0 && ph < 1 ? Math.sin(ph * Math.PI) : -Math.min(1, Math.min(Math.abs(h - S.rise), Math.abs(h - S.set)) / 2) * .5; // falls to -0.5 two hours after sunset: full night
  const day = daySm(el, -.3, .2), gold = (1 - daySm(el, .05, .5)) * daySm(el, -.32, .02), night = 1 - day;
  const O = DAY.out || (DAY.out = seasonLook('base')); DAY.k = day;
  O.top.copy(L.top).lerp(DAY_C.goldSky, gold * .18).lerp(DAY_C.nTop, night); O.mid.copy(L.mid).lerp(DAY_C.goldSky, gold * .6).lerp(DAY_C.nMid, night); O.fog.copy(L.fog).lerp(DAY_C.goldSky, gold * .5).lerp(DAY_C.nFog, night);
  O.hs.copy(L.hs).lerp(DAY_C.gold, gold * .3).lerp(DAY_C.nHs, night); O.hg.copy(L.hg).lerp(DAY_C.nHg, night); O.hi = L.hi * lerp(.5, 1, day);
  const sunI = L.si * day * (1 - gold * .35), moonI = .62 * daySm(night, .55, 1);
  if (moonI > sunI) { O.sc.copy(DAY_C.moon); O.si = moonI; O.sp.set(-55, 110, -30); O.sd.set(-.35, .8, .5).normalize(); }
  else { O.sc.copy(L.sc).lerp(DAY_C.gold, gold * .75); O.si = sunI; const a = clamp(ph, .04, .96) * Math.PI, hgt = Math.max(.2, Math.sin(a)); // east in the morning, round to the west by evening
    O.sp.set(Math.cos(a) * 115, Math.max(26, L.sp.y * hgt), L.sp.z); O.sd.set(Math.cos(a) * .9, Math.max(.03, L.sd.y * Math.sin(clamp(ph, 0, 1) * Math.PI)), .45).normalize(); }
  O.grass.copy(L.grass).lerp(DAY_C.gold, gold * .12).lerp(DAY_C.nGrass, night * .55); O.sea.copy(L.sea).lerp(DAY_C.gold, gold * .15).lerp(DAY_C.nSea, night * .6);
  O.far.copy(L.far).lerp(DAY_C.nFr, night * .8); O.fr.copy(L.fr).lerp(DAY_C.goldSky, gold * .4).lerp(DAY_C.nFr, night); O.ex = L.ex * lerp(1.12, 1, day); O.snow = L.snow;
  return O;
}
function starsMake() {
  const n = 420, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = R() * TAU, y = rr(.06, 1), r = Math.sqrt(1 - y * y) * 1100; p[i * 3] = Math.cos(a) * r; p[i * 3 + 1] = y * 1100; p[i * 3 + 2] = Math.sin(a) * r; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = -1; m.visible = false; scene.add(m); return m;
}
/* after dark every boat carries a lantern, so you can still pick them out against the black water */
function lampsMake() {
  const n = 160, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,240,200,1)'); gr.addColorStop(.25, 'rgba(255,190,90,.75)'); gr.addColorStop(1, 'rgba(255,150,40,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const m = new THREE.Points(g, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), size: 5.5, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); return m;
}
function nightTick(dt, t, on) {
  const nk = on ? 1 - DAY.k : 0;
  if (nk > .02 && !DAY.stars) { DAY.stars = starsMake(); DAY.lamps = lampsMake(); }
  if (!DAY.stars) return;
  DAY.stars.visible = nk > .02; DAY.stars.position.copy(camera.position); DAY.stars.material.opacity = daySm(nk, .45, 1) * .9;
  const L = DAY.lamps, a = L.geometry.attributes.position, p = a.array; let n = 0; L.visible = nk > .25;
  if (L.visible) { for (const b of boats) { if (n >= 160) break; if (b.dead || b.state === 'sink') continue; const big = b.T.ship ? 2 : 1; for (let q = 0; q < big && n < 160; q++) { const o = q ? -1 : 1, fx = Math.sin(b.yaw || 0), fz = Math.cos(b.yaw || 0), l = big > 1 ? b.T.len * BOAT_S * .32 * o : 0; p[n * 3] = b.x + fx * l; p[n * 3 + 1] = (b.y || 0) + (b.T.ship ? 4.5 : 1.9); p[n * 3 + 2] = b.z + fz * l; n++; } }
    L.geometry.setDrawRange(0, n); a.needsUpdate = true; L.material.opacity = daySm(nk, .25, .7) * (.85 + .15 * Math.sin(t * 7)); }
}
const dayClock = () => { const h = Math.floor(DAY.tod + 1e-6) % 24, m = Math.floor(((DAY.tod % 1) * 60) / 5) * 5; return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0'); };
function daySet(v) { DAY.hold = v === '' || v == null || !isFinite(+v) ? null : +v; try { if (DAY.hold == null) localStorage.removeItem('refort.v4tod'); else localStorage.setItem('refort.v4tod', String(DAY.hold)); } catch (e) { } }

function seasonTick(dt, t) {
  if (typeof SEASON === 'undefined' || !SEASON || !WM.sky) return;
  hdTick(dt, t);
  const k = seasonKey();
  if (!SEASON.cur) { SEASON.cur = seasonLook(k); SEASON.k = k; SEASON.tgt = SEASON.cur; seasonPaint(SEASON.cur); }
  if (k !== SEASON.k) { SEASON.k = k; SEASON.tgt = seasonLook(k); SEASON.blend = 1;
    if (k !== 'base' && RUN && GAME.state === 'wave' && SEASON.said !== k + RUN.wave) { SEASON.said = k + RUN.wave; const S = SEASONS[k]; setTimeout(() => { if (GAME.state === 'wave' && SEASON.k === k) bannerText(S.n, S.d); }, 2800); } }
  let painted = false;
  if (SEASON.blend > 0) { const a = Math.min(1, (dt || .016) * 1.6), C = SEASON.cur, T = SEASON.tgt; SEASON.blend -= (dt || .016) * .45;
    for (const c of SEASON_COLS) C[c].lerp(T[c], a); for (const n of SEASON_NUMS) C[n] += (T[n] - C[n]) * a; C.sp.lerp(T.sp, a); C.sd.lerp(T.sd, a);
    if (SEASON.blend <= 0) { SEASON.cur = T; } if (k === 'base') { seasonPaint(SEASON.cur); painted = true; } }
  if (typeof wxTick === 'function' && typeof WX !== 'undefined' && WX) wxTick(dt, t, k);
  if (k !== 'base') { const O = dayLook(SEASON.cur, SEASONS[k], dt || 0); seasonPaint(typeof wxLook === 'function' && typeof WX !== 'undefined' && WX ? wxLook(O) : O); } else if (!painted && DAY.k !== 1) { DAY.k = 1; seasonPaint(SEASON.cur); }
  const winter = k === 'winter';
  snowTick(dt, t, winter && GAME.state !== 'disc'); bergTick(dt, t, winter && GAME.state !== 'disc'); nightTick(dt, t, k !== 'base');
  if (typeof dropsTick === 'function' && typeof DROPS !== 'undefined' && DROPS) dropsTick(dt, t);
  if (typeof krakTick === 'function' && typeof KRAK !== 'undefined' && KRAK) krakTick(dt, t);
  seasonHud(k);
}
function seasonSet(k) { SEASON.force = SEASONS[k] && k !== 'base' ? k : null; try { if (SEASON.force) localStorage.setItem('refort.v4season', SEASON.force); else localStorage.removeItem('refort.v4season'); } catch (e) { } }

/* ---------- the V4 part of the dev panel: every V4 feature gets a control here, so it can be tried without playing up to it ---------- */
function v4Dev(sel, num, row) {
  let h = '<h3>V4 · Seasons</h3>' + row('Season', sel('v4season', [['', `Auto · 3 waves each (now ${SEASONS[seasonFor(RUN ? RUN.wave : 1)].n})`]].concat(SEASON_ORDER.map(k => [k, SEASONS[k].n])), SEASON.force || ''));
  h += row('Icebergs', `<button class="btn2" data-v4="berg" style="margin:2px">Add an iceberg</button><button class="btn2" data-v4="bergx" style="margin:2px">Clear them</button> <span class="note">${SEASON.bergs.length} afloat · they also arrive by themselves in winter</span>`);
  h += '<h3>V4 · Day and night</h3>' + row('Time of day', sel('v4tod', [['', 'Auto · 08:00 to 20:00 over the wave'], [5, 'Hold at 05:00'], [8, 'Hold at 08:00'], [12, 'Hold at 12:00'], [16, 'Hold at 16:00'], [17.5, 'Hold at 17:30'], [19, 'Hold at 19:00'], [20, 'Hold at 20:00'], [23, 'Hold at 23:00']], DAY.hold == null ? '' : DAY.hold));
  { const S = SEASONS[SEASON.k] || SEASONS.spring, f = v => String(Math.floor(v)).padStart(2, '0') + ':' + String(Math.round((v % 1) * 60)).padStart(2, '0'); if (S.n) h += row('This season', `<span class="note">Sunrise ${f(S.rise)} · sunset ${f(S.set)} · now ${dayClock()}</span>`); }
  if (typeof wxDev === 'function') h += wxDev(sel, num, row);
  if (typeof dropsDev === 'function') h += dropsDev(sel, num, row);
  if (typeof krakDev === 'function') h += krakDev(sel, num, row);
  if (typeof heroDev === 'function') h += heroDev(sel, num, row);
  if (typeof condDev === 'function') h += condDev(sel, num, row);
  if (typeof mistDev === 'function') h += mistDev(sel, num, row);
  if (typeof v6Dev === 'function') h += v6Dev(sel, num, row);
  if (typeof dragDev === 'function') h += dragDev(sel, num, row);
  return h;
}
function v4DevWire(e) {
  if (typeof wxDevWire === 'function') wxDevWire(e);
  if (typeof dropsDevWire === 'function') dropsDevWire(e);
  if (typeof krakDevWire === 'function') krakDevWire(e);
  if (typeof heroDevWire === 'function') heroDevWire(e);
  if (typeof condDevWire === 'function') condDevWire(e);
  if (typeof mistDevWire === 'function') mistDevWire(e);
  if (typeof v6DevWire === 'function') v6DevWire(e);
  if (typeof dragDevWire === 'function') dragDevWire(e);
  const td = e.querySelector('[data-dv="v4tod"]'); if (td) td.onchange = () => { daySet(td.value); };
  const s = e.querySelector('[data-dv="v4season"]'); if (s) s.onchange = () => { seasonSet(s.value); };
  e.querySelectorAll('[data-v4]').forEach(b => b.onclick = () => { const a = b.dataset.v4; if (a === 'berg') bergAdd(); else if (a === 'bergx') bergClear(); devPanel(); });
}
Object.assign(window.REFORT, { bergArc, bergAvoidT: bergAvoid, DAY, daySet, bergShot, bergPoint, bergLine, SEASON, SEASONS, seasonSet, seasonFor, seasonKey, bergAdd, bergClear, bergBlast, bergHurt });
