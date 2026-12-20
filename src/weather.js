/* ================= V4 (dev only until V4_LIVE): weather events =================
   Once a wave the weather turns, for about twenty seconds. Which events can come depends on the season. Some help you (a heatwave
   sets engines alight, a waterspout throws boats about, lightning strikes them, a hard frost slows them); some help the boats
   (fog and blizzards cut your turrets' range, a following wind speeds the boats up). */
var WX = { k: null, t: 0, dur: 0, a: 0, mode: 'auto', w: -1, at: 0, done: false, rain: null, spout: null, zap: 0, flash: 0, fogK: 0 };
try { WX.mode = localStorage.getItem('refort.v4wx') === 'off' ? 'off' : 'auto'; } catch (e) { }
const WX_EV = {
  fog: { n: 'Sea fog', i: '🌫️', good: false, d: 'Turrets can only see as far as you can', dur: 20, fog: 1 },
  blizzard: { n: 'Blizzard', i: '🌨️', good: false, d: 'Turret range down 30% · boats 10% slower', dur: 20, range: .7, speed: .9, fog: .75, dark: .25 },
  tailwind: { n: 'Following wind', i: '💨', good: false, d: 'Boats run 25% faster', dur: 18, speed: 1.25 },
  heat: { n: 'Heatwave', i: '🔥', good: true, d: 'Engines overheat and catch fire', dur: 20 },
  spout: { n: 'Waterspout', i: '🌪️', good: true, d: 'It flings small boats back out to sea', dur: 22, dark: .3 },
  storm: { n: 'Thunderstorm', i: '⛈️', good: true, d: 'Lightning strikes the boats', dur: 20, dark: .55, rain: 1 },
  frost: { n: 'Hard frost', i: '🧊', good: true, d: 'Slush on the water · boats 35% slower', dur: 20, speed: .65 },
};
const WX_SEASON = { spring: ['spout', 'fog', 'storm'], summer: ['heat', 'tailwind', 'storm'], autumn: ['storm', 'fog', 'tailwind', 'spout'], winter: ['frost', 'blizzard', 'fog'] };
const wxE = () => WX.k ? WX_EV[WX.k] : null;
const wxBadK = () => 1 - Math.min(.7, (RUN && RUN.mod.wxBad) || 0), wxGoodK = () => 1 + ((RUN && RUN.mod.wxGood) || 0);
function wxRange() { const E = wxE(); return E && E.range ? lerp(1, E.range, WX.a * wxBadK()) : 1; }
/* in fog a turret can only pick out boats the player could see: this is how far from the turret that is, or Infinity in clear air */
function wxSight() { const k = (WX.fogK || 0) * wxBadK(); return k > .03 ? lerp(380, 120, Math.min(1, k)) : Infinity; }
function wxSpeed(b) { const E = wxE(); return (E && E.speed ? lerp(1, E.speed, WX.a * (E.speed > 1 ? wxBadK() : 1)) : 1) * (typeof DROPS !== 'undefined' && DROPS && DROPS.anchorT > 0 ? .04 : 1); } // and the golden anchor (V4 drops)
function wxStart(k) {
  if (!WX_EV[k]) return; wxStop(true); const E = WX_EV[k]; WX.k = k; WX.t = 0; WX.dur = E.dur; WX.a = 0; WX.zap = 1.2;
  bannerText(E.i + ' ' + E.n, (E.good ? 'In your favour · ' : 'Against you · ') + E.d);
  if (k === 'spout') spoutMake();
  if (k === 'storm') try { AU.boom(.5); } catch (e) { }
}
/* the forecast: a small card at the start of the wave saying what weather is coming and what it will do. It is gone in three seconds. */
function wxForecast(k) {
  const E = WX_EV[k]; if (!E) return; let e = document.getElementById('wxFc');
  if (!e) { e = document.createElement('div'); e.id = 'wxFc'; e.style.cssText = 'position:fixed;left:50%;top:44%;transform:translate(-50%,-8px);z-index:40;pointer-events:none;opacity:0;transition:opacity .3s,transform .3s;max-width:86vw;text-align:center;color:#fff;padding:10px 18px;border-radius:14px;background:rgba(14,22,36,.88);box-shadow:0 6px 22px rgba(0,0,0,.4);font:600 14px/1.35 inherit'; document.body.appendChild(e); }
  e.style.border = '2px solid ' + (E.good ? '#5ab4ff' : '#ff9a3a');
  e.innerHTML = `<div style="font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.75">Weather forecast</div><div style="font-size:17px;font-weight:800;margin:2px 0">${E.i} ${E.n} on the way</div><div><span style="color:${E.good ? '#8dff96' : '#ff9a90'}">${E.good ? 'In your favour' : 'Against you'}</span> · ${E.d}</div>`;
  clearTimeout(WX.fcT); setTimeout(() => { e.style.opacity = '1'; e.style.transform = 'translate(-50%,0)'; }, 30); WX.fcT = setTimeout(() => { e.style.opacity = '0'; e.style.transform = 'translate(-50%,-8px)'; }, 3000);
}
function wxStop(now) { if (WX.spout) { scene.remove(WX.spout.g); WX.spout = null; } if (now) { WX.k = null; WX.a = 0; } else if (WX.k) WX.t = Math.max(WX.t, WX.dur - 2); }

/* ---------- rain: short streaks in a box that follows the camera ---------- */
function rainMake() {
  const q = typeof SET !== 'undefined' ? SET.quality : 'high'; if (q === 'potato') return null;
  const n = q === 'low' ? 350 : MOBILE ? 600 : 1100, p = new Float32Array(n * 6), o = new Float32Array(n * 3); for (let i = 0; i < n; i++) { o[i * 3] = rr(-60, 60); o[i * 3 + 1] = rr(0, 55); o[i * 3 + 2] = rr(-60, 60); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xcfe0f0, transparent: true, opacity: .45, depthWrite: false, fog: false })); m.frustumCulled = false; m.renderOrder = 4; m.userData.o = o; scene.add(m); return m;
}
function rainTick(dt, k) {
  if (k <= .02) { if (WX.rain) WX.rain.visible = false; return; }
  if (!WX.rain) { if (WX.rain === 0) return; WX.rain = rainMake() || 0; if (!WX.rain) return; }
  const m = WX.rain, o = m.userData.o, a = m.geometry.attributes.position, p = a.array, c = camera.position; m.visible = true; m.material.opacity = .45 * k;
  for (let i = 0, j = 0; i < o.length; i += 3, j += 6) { o[i + 1] -= 46 * dt; o[i] -= 9 * dt; if (o[i + 1] < 0) { o[i + 1] += 55; o[i] = rr(-60, 60); }
    const x = c.x + o[i], y = c.y - 26 + o[i + 1], z = c.z + o[i + 2]; p[j] = x; p[j + 1] = y; p[j + 2] = z; p[j + 3] = x + .28; p[j + 4] = y + 1.5; p[j + 5] = z; }
  a.needsUpdate = true;
}

/* ---------- waterspout: a twisting funnel that wanders across the lanes ---------- */
function spoutMake() {
  const g = new THREE.Group(), pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector2(1.3 + u * u * 9 + Math.sin(u * 9) * .35, u * 62)); }
  for (const [s, op] of [[1, .34], [.62, .4]]) { const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), new THREE.MeshBasicMaterial({ color: 0xc9d6de, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.scale.set(s, 1, s); g.add(m); }
  const left = R() < .5; WX.spout = { g, x: left ? -62 : 62, z: rr(80, 150), vx: (left ? 1 : -1) * rr(5, 7), ph: rr(0, 6), r: 11 }; g.position.set(WX.spout.x, 0, WX.spout.z); scene.add(g);
}
function spoutTick(dt, t) {
  const S = WX.spout; if (!S) return; S.x += S.vx * dt; S.z += Math.sin(t * .7 + S.ph) * 6 * dt; if (S.x > 64 && S.vx > 0 || S.x < -64 && S.vx < 0) S.vx = -S.vx;
  S.g.position.set(S.x, 0, S.z); S.g.children[0].rotation.y -= dt * 7; S.g.children[1].rotation.y += dt * 11; S.g.rotation.z = Math.sin(t * 1.3) * .06; S.g.rotation.x = Math.cos(t * 1.1) * .05;
  const a = WX.a; S.g.scale.set(a, .2 + .8 * a, a);
  for (let i = 0; i < 3; i++) { const an = R() * TAU, r = rr(2, 9); FX.add(S.x + Math.cos(an) * r, .3, S.z + Math.sin(an) * r, -Math.sin(an) * 9, rr(4, 11), Math.cos(an) * 9, rr(.5, 1), .5, 2, .93, .97, 1, .7, .4, 6); }
  for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat')) continue; const d = Math.hypot(b.x - S.x, b.z - S.z); if (d > S.r + b.r * .5) continue;
    if (b.T.ship || b.T.boss) { if (!(b.wxCd > 0)) { b.wxCd = .5; b.damage(b.maxhp * .03, 'wx'); } else b.wxCd -= dt; continue; }
    if (b.wxCd > 0) { b.wxCd -= dt; continue; } b.wxCd = 2.5; b.damage(b.maxhp * .45, 'wx'); b.tow = 2.2; b.towSp = 20; b.x += (b.x > S.x ? 1 : -1) * 3; if (typeof floatText === 'function' && !b.dead) floatText(b.x, 4, b.z, 'FLUNG', '#cfe8ff');
    if (typeof waterSplash === 'function') waterSplash(b.x, b.z, 1.2); }
}

/* ---------- the event itself ---------- */
function wxTick(dt, t, season) {
  if (!SEASONS[season] || season === 'base' || !RUN) { if (WX.k) wxStop(true); rainTick(dt, 0); WX.fogK = 0; return; }
  const inWave = GAME.state === 'wave';
  /* one event a wave, some way in */
  if (inWave && WX.w !== RUN.wave) { WX.w = RUN.wave; WX.done = false; WX.at = rr(9, 22); WX.T0 = GAME.waveT; const pool = WX_SEASON[season] || [];
    WX.next = WX.mode === 'auto' && pool.length ? pool[Math.floor(R() * pool.length)] : null; if (WX.next) wxForecast(WX.next); } // the wave's weather is settled as it starts, and you are warned
  if (inWave && WX.mode === 'auto' && !WX.done && !WX.k && WX.T0 - GAME.waveT > WX.at) { WX.done = true; if (WX.next && WX_EV[WX.next]) wxStart(WX.next); }
  if (WX.k && GAME.state !== 'wave' && GAME.state !== 'paused') wxStop();
  const E = wxE();
  if (E) { WX.t += dt; WX.a = clamp(Math.min(WX.t / 2.5, (WX.dur - WX.t) / 2), 0, 1); if (WX.t >= WX.dur) { wxStop(true); }
    else if (inWave) {
      if (WX.k === 'heat') { for (const b of boats) if (!b.dead && b.state === 'go' && !(b.burnT > 0) && R() < dt * (b.T.boss ? .12 : .3) * WX.a) { b.burnT = 4; b.burnD = b.maxhp * (b.T.boss || b.T.ship ? .015 : .06) * wxGoodK(); b.slowT = Math.max(b.slowT || 0, 1.5); } }
      if (WX.k === 'storm') { WX.zap -= dt; if (WX.zap <= 0) { WX.zap = rr(1.1, 2) * (typeof v4m === 'function' && v4m().wxRod ? .5 : 1);
        const L = boats.filter(b => !b.dead && (b.state === 'go' || b.state === 'retreat')); const b = L.length && R() < .85 ? L[Math.floor(R() * L.length)] : null, x = b ? b.x : rr(-70, 70), z = b ? b.z : rr(60, 220);
        if (typeof bolt === 'function') { let p = new THREE.Vector3(x + rr(-12, 12), 95, z + rr(-12, 12)); for (let i = 1; i <= 4; i++) { const q = new THREE.Vector3(lerp(p.x, x, i / 4) + (i < 4 ? rr(-4, 4) : 0), 95 * (1 - i / 4) + (i < 4 ? 0 : 1), lerp(p.z, z, i / 4) + (i < 4 ? rr(-4, 4) : 0)); bolt(p, q, 0xdfe8ff); p = q; } }
        WX.flash = 1; if (b) { const zd = b.maxhp * (b.T.boss || b.T.ship ? .06 : .4) * wxGoodK(); b.damage(zd, 'wx'); if (typeof condRod === 'function') condRod(b, zd); explodeFX(x, 1, z, .9, false); } else if (typeof waterSplash === 'function') waterSplash(x, z, 1);
        try { AU.boom(b ? .9 : .5); } catch (e) { } } }
      if (WX.k === 'frost' && R() < dt * 14) FX.add(rr(-70, 70), .25, rr(40, 220), rr(-.3, .3), rr(.1, .4), 0, rr(1.5, 2.5), 1.5, 3.5, .95, .98, 1, .35, .2, 0);
      if (WX.k === 'tailwind') for (let i = 0; i < 2; i++) FX.add(rr(-90, 90), rr(1, 9), rr(60, 260), rr(-1, 1), 0, -rr(38, 55), rr(.5, .9), .25, .2, 1, 1, 1, .45, 0, 0);
      if (WX.k === 'heat' && R() < dt * 10) FXA.add(rr(-70, 70), .4, rr(40, 200), 0, rr(.6, 1.6), 0, rr(.8, 1.4), .6, 2, 1, .75, .4, .12, 0, 0);
    } }
  spoutTick(dt, t); if (WX.flash > 0) WX.flash -= dt * 3.5;
  const e2 = wxE(); rainTick(dt, e2 && e2.rain ? WX.a : 0);
  /* fog and blizzards pull the fog in. From the air it closes in less, because you cover the ground faster; at sea the ship's own view distance is pulled in by navy.js */
  const fk = e2 && e2.fog && !(typeof UW !== 'undefined' && UW && UW.on) ? e2.fog * WX.a : 0;
  if (fk > 0 || WX.fogK > 0) { WX.fogK = fk; if (!JF.on) { scene.fog.near = lerp(170, 28, fk); scene.fog.far = lerp(440, 150, fk); } else if (JF.kind !== 'ship') { scene.fog.near = lerp(170, 45, fk); scene.fog.far = lerp(440, 260, fk); } }
}
/* the weather's hand on the light: called on the season and time-of-day look just before it is painted */
function wxLook(O) {
  const E = wxE(); if (!E) return O; const a = WX.a;
  if (E.dark) { const k = 1 - E.dark * a; O.top.multiplyScalar(k * .9); O.mid.multiplyScalar(k); O.fog.multiplyScalar(lerp(1, k, .7)); O.si *= 1 - E.dark * a * .8; O.hi *= 1 - E.dark * a * .35; O.sea.multiplyScalar(lerp(1, k, .6)); }
  if (E.fog) { const f = E.fog * a; O.top.lerp(O.fog, f * .85); O.mid.lerp(O.fog, f); O.si *= 1 - f * .5; O.far.lerp(O.fog, f * .6); O.fr.lerp(O.fog, f); }
  if (WX.k === 'heat') { O.sc.lerp(DAY_C.gold, a * .35); O.si *= 1 + a * .25; O.ex *= 1 + a * .1; O.fog.lerp(DAY_C.goldSky, a * .3); O.mid.lerp(DAY_C.goldSky, a * .25); O.grass.lerp(DAY_C.gold, a * .15); }
  if (WX.k === 'frost') { O.sea.lerp(new THREE.Color(0xd6ecf6), a * .45); O.fog.lerp(new THREE.Color(0xe6f0f6), a * .4); }
  if (WX.flash > 0) { const f = WX.flash; O.hi += f * 1.6; O.ex *= 1 + f * .5; }
  return O;
}
function wxHud() { const E = wxE(); return E ? ' · ' + E.i + ' ' + E.n + ' ' + Math.max(0, Math.ceil(WX.dur - WX.t)) + ' s' : ''; }
function wxDev(sel, num, row) {
  const pool = WX_SEASON[SEASON.k] || [];
  let h = '<h3>V4 · Weather events</h3>' + row('Weather', sel('v4wx', [['auto', 'Auto · one event a wave'], ['off', 'Off']], WX.mode));
  h += row('Start one now', Object.keys(WX_EV).map(k => `<button class="btn2" data-wx="${k}" style="margin:2px;border-color:${WX_EV[k].good ? '#5ab4ff' : '#ff9a3a'}">${WX_EV[k].i} ${WX_EV[k].n}</button>`).join('') + '<button class="btn2" data-wx="" style="margin:2px">Stop</button>');
  h += row('This season', `<span class="note">${pool.map(k => WX_EV[k].n).join(' · ') || 'none'} · blue helps you, orange helps the boats</span>`);
  return h;
}
function wxDevWire(e) {
  const s = e.querySelector('[data-dv="v4wx"]'); if (s) s.onchange = () => { WX.mode = s.value === 'off' ? 'off' : 'auto'; try { localStorage.setItem('refort.v4wx', WX.mode); } catch (_) { } if (WX.mode === 'off') wxStop(true); };
  e.querySelectorAll('[data-wx]').forEach(b => b.onclick = () => { const k = b.dataset.wx; if (!k) { wxStop(true); return; }
    if (GAME.state === 'paused' && typeof togglePause === 'function') togglePause();
    if (GAME.state !== 'wave') { bannerText('Start a wave first', 'Weather events only run during a wave'); return; } wxStart(k); });
}
Object.assign(window.REFORT, { wxTick, WX, WX_EV, WX_SEASON, wxStart, wxStop, wxRange, wxSpeed, wxSight });
