/* ================= V4 (dev only until V4_LIVE): dares, the daily challenge and season bosses ================= */
var DARE = { on: {}, sbT: 0, dailyNext: false };
const DARES = {
  fast: ['Spring tide', 'Boats are 20% faster', 1, '🌊'],
  iron: ['Iron hulls', 'Every boat has 35% more health', 1, '🛡️'],
  powder: ['Powder shortage', 'Your main gun reloads 30% slower', 1, '🧨'],
  purse: ['Empty purse', 'Sunk boats pay no coins', 2, '👛'],
};
function dareList() { const g = RUN && RUN.gunLv; return g ? (g.dare || (g.dare = [])) : []; }
function dareDaily() { return RUN && RUN.gunLv && RUN.gunLv.daily ? RUN.gunLv.daily : null; }
/* the wave report: pick any dares for the next wave */
function dareReport() {
  if (!v4On() || !RUN) return; const host = document.querySelector('#rStats'); if (!host) return; let e = host.parentNode.querySelector('.dareHost');
  if (!e) { e = document.createElement('div'); e.className = 'dareHost'; const at = host.parentNode.querySelector('#rClean'); host.parentNode.insertBefore(e, at ? at.nextSibling : host.nextSibling); }
  const L = dareList(), D = dareDaily(), paid = RUN.wDarePts | 0;
  let h = '<div style="margin:10px 0 6px;text-align:left">' + (paid ? `<p class="rClean" style="margin:0 0 8px"><span class="star">★</span> Dare won. <b>+${paid} skill points</b></p>` : '') + `<div style="font:700 12px system-ui;letter-spacing:.06em;text-transform:uppercase;opacity:.7;margin-bottom:5px">Dare yourself for wave ${RUN.wave + 1}</div><div style="display:flex;flex-wrap:wrap;gap:6px">`;
  for (const k in DARES) { const d = DARES[k], on = L.includes(k), fix = D && D.dare === k;
    h += `<button data-dare="${k}" ${fix ? 'disabled' : ''} style="flex:1 1 150px;text-align:left;padding:7px 9px;border-radius:10px;border:2px solid ${on || fix ? '#ffd65a' : 'rgba(255,255,255,.2)'};background:${on || fix ? 'rgba(255,214,90,.12)' : 'rgba(255,255,255,.04)'};color:#fff;font:600 12px system-ui;cursor:pointer">${d[3]} ${d[0]} <span style="float:right;color:#ffd65a">${fix ? 'daily' : '+' + d[2] + ' ★'}</span><br><span style="font-weight:500;opacity:.75">${d[1]}</span></button>`; }
  e.innerHTML = h + '</div><div style="font:500 11px system-ui;opacity:.6;margin-top:4px">Optional. Survive the wave and the skill points are yours. Two dares a wave at most.</div></div>';
  e.querySelectorAll('[data-dare]').forEach(b => b.onclick = () => { const k = b.dataset.dare, i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else { L.push(k); while (L.length > 2) L.shift(); /* two dares a wave at most */ } try { AU.ui(); } catch (_) { } saveRun(); dareReport(); });
}
/* a wave begins: the dares you picked take hold, the daily challenge keeps its own, and a season boss may be on its way */
function dareWave() {
  const g = RUN.gunLv; if (DARE.dailyNext && RUN.wave === 1) { g.daily = dailyToday(); } DARE.dailyNext = false;
  const L = (g.dare || []).filter(k => DARES[k]); g.dare = []; g.dareOn = L; dareSync();
  if (L.length) setTimeout(() => bannerText('Dare accepted', L.map(k => DARES[k][0]).join(' · ')), 2600);
  DARE.sbT = RUN.wave >= 6 && RUN.wave % 3 === 0 ? 9 : 0;
}
function dareSync() { DARE.on = {}; if (!RUN || !RUN.gunLv) return; for (const k of RUN.gunLv.dareOn || []) DARE.on[k] = 1; const D = dareDaily(); if (D && D.dare) DARE.on[D.dare] = 1; }
/* the wave is survived: pay the dares (the daily challenge's standing dare pays nothing) */
function darePay() {
  const L = (RUN.gunLv.dareOn || []); let p = 0; for (const k of L) if (DARES[k]) p += DARES[k][2]; RUN.gunLv.dareOn = []; RUN.wDarePts = p; dareSync();
  if (p) { save.points += p; persist(); if (typeof achEv === 'function') achEv('dares', L.length); }
  const D = dareDaily(); if (D) { const s = save.daily && save.daily.d === D.d ? save.daily : (save.daily = { d: D.d, best: 0, paid: 0 }); s.best = Math.max(s.best, RUN.wave); if (!s.paid && RUN.wave >= 10) { s.paid = 1; save.points += 10; p += 10; setTimeout(() => bannerText('Daily challenge beaten', '+10 skill points for reaching wave 10'), 3000); } persist(); }
  return p;
}
function dareSpeed(b) { return DARE.on.fast && b.state === 'go' ? 1.2 : 1; }
function dareSpawn(b) { if (DARE.on.iron) b.maxhp = b.hp = b.hp * 1.35; }
/* ---- the daily challenge: the same season, time of day and standing dare for everyone, from the date ---- */
function dailyToday() { const t = new Date(), d = t.getUTCFullYear() + '-' + String(t.getUTCMonth() + 1).padStart(2, '0') + '-' + String(t.getUTCDate()).padStart(2, '0'); let h = 2166136261; for (const c of d) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return { d, season: ['spring', 'summer', 'autumn', 'winter'][h % 4], dare: Object.keys(DARES)[(h >>> 3) % 4], tod: [7, 12, 18, 23][(h >>> 6) % 4] }; }
function dailyMenu() {
  if (DARE.btn || !v4On()) return; const at = document.querySelector('#mTree'); if (!at) return;
  const b = DARE.btn = document.createElement('button'); b.className = 'btn2'; b.id = 'mDaily'; at.parentNode.insertBefore(b, at);
  b.onclick = () => { try { AU.init(); AU.ui(); } catch (_) { } dailyOpen(); }; dailyLabel();
}
function dailyLabel() { if (!DARE.btn) return; const D = dailyToday(), s = save.daily && save.daily.d === D.d ? save.daily : null; DARE.btn.textContent = 'Daily challenge' + (s && s.best ? ` · best wave ${s.best}` : ''); }
function dailyOpen() {
  const D = dailyToday(), s = save.daily && save.daily.d === D.d ? save.daily : null, S = typeof SEASONS !== 'undefined' && SEASONS[D.season] ? SEASONS[D.season].n : D.season, tn = { 7: 'at dawn', 12: 'at midday', 18: 'at dusk', 23: 'at night' }[D.tod];
  let e = DARE.el; if (!e) { e = DARE.el = document.createElement('div'); e.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(6,10,18,.82);display:flex;align-items:center;justify-content:center;padding:12px'; e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', v => { if (v.target === e) e.style.display = 'none'; }); document.body.appendChild(e); }
  e.innerHTML = `<div style="width:min(460px,94vw);background:#101a2b;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:18px;color:#fff;font:500 14px system-ui;text-align:center"><h2 style="margin:0 0 6px;font:700 22px Georgia,serif">Daily challenge</h2><p style="margin:0 0 10px;opacity:.75">${D.d} · the same for every player today</p><div style="text-align:left;padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.05);line-height:1.7"><b>${S}</b> for the whole run, fought <b>${tn}</b><br>${DARES[D.dare][3]} <b>${DARES[D.dare][0]}</b> on every wave: ${DARES[D.dare][1].toLowerCase()}<br>★ Reach wave 10 for <b>+10 skill points</b>, once a day${s && s.paid ? ' (earned today)' : ''}</div><p style="margin:10px 0;opacity:.8">${s && s.best ? `Your best today: wave ${s.best}` : 'You have not played today\'s challenge yet'}. This starts a new run.</p><button class="btn" id="dGo">Start the challenge</button> <button class="btn2" id="dX">Close</button></div>`;
  e.style.display = 'flex'; e.querySelector('#dX').onclick = () => { e.style.display = 'none'; };
  e.querySelector('#dGo').onclick = () => { e.style.display = 'none'; DARE.dailyNext = true; if (typeof clearRun === 'function') clearRun(); newRun(); };
}
/* ---- season bosses: one comes with the last wave of each season, from wave 6 ---- */
const SBOSS = {
  spring: ['The Gale Runner', 'Half as fast again as any mothership', 0x4fae6a, .9],
  summer: ['The Fire Ship', 'Cannot be set alight, and goes up in a blast when she sinks', 0xe0553b, 1.3],
  autumn: ['The Harvest Hulk', 'Slow, very tough, and loaded with crates', 0xc98a3a, 1.9],
  winter: ['The Icebreaker', 'Cannot be chilled or frozen', 0x9fd0ff, 1.5],
};
function sbossSpawn() {
  const k = typeof seasonKey === 'function' ? seasonKey() : 'base', S = SBOSS[k]; if (!S || GAME.state !== 'wave') return;
  const n = RUN.wave, hpMul = Math.pow(1.13, n - 1) * (n > 12 ? Math.pow(1.06, n - 12) : 1) * hardHP(n) * S[3];
  const b = new Boat('mother', rr(-60, 60), (typeof mistSpawnZ === 'function' && mistSpawnZ()) || rr(300, 330), hpMul, (1 + .012 * (n - 1)) * (k === 'autumn' ? .75 : 1)); b.lane = b.x; b.sb = k; boats.push(b);
  const col = new THREE.Color(S[2]); b.g.traverse(o => { if (o.isMesh && o.material && o.material.color && !o.material.transparent) { o.material = o.material.clone(); o.material.color.lerp(col, .6); if (o.material.emissive) { o.material.emissive.copy(col); o.material.emissiveIntensity = .18; } } });
  b.g.scale.multiplyScalar(1.25); bannerText('⚠ ' + S[0], S[1] + ' · sink her for 3 skill points'); try { AU.tone(180, 90, .8, .16, 'sawtooth'); } catch (_) { }
}
function sbossSpeed(b) { if (!b.sb) return 1; if (b.sb === 'winter') { b.chillT = 0; b.frzT = 0; } if (b.sb === 'summer') b.burnT = 0; return b.sb === 'spring' ? 1.5 : 1; }
function sbossSunk(b) {
  if (!b.sb || b._sbPaid) return; b._sbPaid = 1; save.points += 3; persist(); floatText(b.x, 9, b.z, '+3 skill points', '#ffd65a'); bannerText(SBOSS[b.sb][0] + ' sunk', '+3 skill points'); if (typeof achEv === 'function') achEv('sboss');
  if (b.sb === 'summer') { const x = b.x, z = b.z, d = b.maxhp * .12; setTimeout(() => { if (RUN && GAME.state === 'wave') explode(x, z, 22, d, false, 'boom'); }, 60); }
  if (b.sb === 'autumn' && typeof dropAdd === 'function') for (let i = 0; i < 3; i++) dropAdd(null, b.x + rr(-6, 6), b.z + rr(-4, 6), { box: true, n: 1 });
}
/* ================= Big Bad Vlad (V4): from wave 21 the boss ships arrive armed and shell the fort =================
   Vlad himself is never seen: he is only a name in the warning. The shells are slow and each has a ring where it will land. */
var VLAD = { sh: [], dev: 0, el: null }; /* dev: 0 as designed, 1 bosses armed on every wave, 2 bosses and dinghies armed on every wave */
const vladOn = () => typeof v4On === 'function' && v4On() && !!RUN && (RUN.wave >= 21 || VLAD.dev > 0);
const vladSmall = () => typeof v4On === 'function' && v4On() && !!RUN && (RUN.wave >= 40 || VLAD.dev > 1); /* from wave 40 the dinghies carry a small gun too */
const vladArmed = b => b.T.boss ? vladOn() : b.type === 'dinghy' && vladSmall();
function vladWarn(small) {
  let e = VLAD.el; if (!e) { e = VLAD.el = document.createElement('div'); e.style.cssText = 'position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:40;pointer-events:none;width:min(520px,90vw);padding:12px 16px;border-radius:14px;background:rgba(40,12,12,.92);border:2px solid #ff7a2a;color:#fff;font:500 14px system-ui;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.45);transition:opacity .6s;opacity:0'; document.body.appendChild(e); }
  e.innerHTML = small ? '<b style="display:block;font:700 19px Georgia,serif;color:#ffb38a;margin-bottom:3px">⚠ Every boat is armed</b>Now even the dinghies have been to visit Big Bad Vlad, and they have come back armed too. Every dinghy will fire on the fort as it closes in.' : '<b style="display:block;font:700 19px Georgia,serif;color:#ffb38a;margin-bottom:3px">⚠ Fully armed</b>The boats have just been to visit Big Bad Vlad, and they have come back fully armed. Boss ships will shell the fort: sink them before they get close.';
  e.style.opacity = 1; clearTimeout(VLAD.to); VLAD.to = setTimeout(() => { e.style.opacity = 0; }, 6500); try { AU.alarm(); } catch (_) { }
}
/* ---- the armed look: a boat that can shoot is built from a second model that carries its weapon. Dinghies get a small deck gun on a
   post in the bow; the boss ships get a mortar in a ring of sandbags on the foredeck. The shell leaves from the weapon. ---- */
const VLAD_PROTO = {};
function vladDeckY(P, z, fb) { try { P.updateMatrixWorld(true); const rc = new THREE.Raycaster(new THREE.Vector3(0, 60, z), new THREE.Vector3(0, -1, 0)), hs = rc.intersectObject(P, true).filter(x => x.object.visible !== false), cap = new THREE.Box3().setFromObject(P).max.y * .45, h = hs.find(x => x.point.y <= cap) || hs[hs.length - 1]; /* the deck itself: the highest surface that is not up in the masts and rigging */ if (h) return h.point.y; } catch (_) { } return fb; }
function vladProto(type) {
  const T = BT[type]; if (!T || !PROTO[type]) return null; const c = VLAD_PROTO[type]; if (c && c.src === PROTO[type]) return c.p;
  const P = PROTO[type].clone(), g = new THREE.Group(), steel = matC(0x2b2e33, { roughness: .5, metalness: .6 }), olive = matC(0x565e46, { roughness: .7 }), bag = matC(0xb9a57a, { roughness: .95 }), wood = matC(0x7a5a38, { roughness: .9 });
  if (T.boss) { const k = clamp(T.beam / 5.5, .85, 1.45), z = T.len * .36, y = vladDeckY(P, z, 1.2);
    mesh(G.cyl, steel, 0, .07 * k, 0, 1.7 * k, .14 * k, 1.7 * k, 0, 0, 0, g);                       /* base plate */
    mesh(G.cyl, steel, 0, 1.0 * k, .42 * k, .46 * k, 2.2 * k, .46 * k, .5, 0, 0, g);                 /* the tube, tipped forward */
    mesh(G.cyl, olive, 0, 1.92 * k, .93 * k, .54 * k, .2 * k, .54 * k, .5, 0, 0, g);                 /* muzzle band */
    for (const sx of [-1, 1]) mesh(G.cyl, steel, sx * .42 * k, .62 * k, .95 * k, .07 * k, 1.5 * k, .07 * k, -.28, 0, sx * .32, g); /* bipod */
    for (let q = 0; q < 9; q++) { const a = q / 9 * TAU + .35; if (Math.abs(a - Math.PI * 1.5 - .35) < .4) continue; mesh(G.box, bag, Math.cos(a) * 1.5 * k, .2 * k, Math.sin(a) * 1.5 * k, .85 * k, .36 * k, .46 * k, 0, -a + Math.PI / 2, 0, g); }
    mesh(G.box, wood, -.95 * k, .26 * k, -.9 * k, .7 * k, .5 * k, .5 * k, 0, .3, 0, g);              /* a crate of bombs */
    g.position.set(0, y, z); P.userData.muz = [0, y + 2.1 * k, z + 1.05 * k]; }
  else { const z = T.len * .3, y = vladDeckY(P, z, .35);
    mesh(G.cyl, steel, 0, .38, 0, .09, .76, .09, 0, 0, 0, g);                                       /* the post */
    mesh(G.box, olive, 0, .8, .02, .2, .17, .46, 0, 0, 0, g);                                       /* the breech */
    mesh(G.cyl, steel, 0, .82, .62, .075, 1.0, .075, Math.PI / 2, 0, 0, g);                          /* the barrel */
    mesh(G.box, olive, 0, .88, .26, .62, .42, .04, 0, 0, 0, g);                                     /* a small shield */
    mesh(G.box, wood, .32, .14, -.25, .3, .22, .22, 0, .2, 0, g);                                   /* ammunition box */
    g.position.set(0, y, z); P.userData.muz = [0, y + .82, z + 1.15]; }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); P.add(g); P.userData.armed = true; VLAD_PROTO[type] = { src: PROTO[type], p: P }; return P;
}
/* which model a new boat is built from: the armed one when this boat will be able to shoot */
function vladModel(type) { const T = BT[type]; if (!T || !RUN) return null; const stacks = typeof mistOn === 'function' && mistOn(); return (T.boss ? vladOn() || stacks : type === 'dinghy' && vladSmall()) ? vladProto(type) : null; }
function vladMuz(b, fy) { const u = b.g && b.g.userData.muz; if (!u) return new THREE.Vector3(b.x, fy, b.z); b.g.updateMatrixWorld(true); return b.g.localToWorld(new THREE.Vector3(u[0], u[1], u[2])); }
function vladFort() { const v = new THREE.Vector3(10, 18, -4); try { if (BASE.gun && BASE.gun.g) BASE.gun.g.getWorldPosition(v); } catch (_) { } return v; }
function vladGun(b, dt) {
  if (!vladArmed(b) || GAME.state !== 'wave' || b.state !== 'go' || (typeof JF !== 'undefined' && JF.on)) return; const sm = !b.T.boss;
  if (sm) { if (RUN.gunLv.vladS !== RUN.wave) { RUN.gunLv.vladS = RUN.wave; if (!RUN.gunLv.vladS1) { RUN.gunLv.vladS1 = 1; vladWarn(true); } } } /* the dinghy warning shows once a run, the boss one on each wave that has a boss */
  else if (RUN.gunLv.vladW !== RUN.wave) { RUN.gunLv.vladW = RUN.wave; vladWarn(); }
  b.vgT = (b.vgT == null ? rr(2, sm ? 8 : 5) : b.vgT) - dt; if (b.vgT > 0 || b.z > (sm ? 120 : 200)) return; b.vgT = sm ? rr(6, 9) : rr(4, 5.5); if (VLAD.sh.length >= 36) return;
  const F = vladFort(), tx = F.x + rr(-13, 13), tz = F.z + rr(-7, 9), ty = Math.max(0, F.y - 1.2), d = Math.hypot(tx - b.x, tz - b.z);
  const m = PJ.shell(); m.scale.setScalar(sm ? .9 : 1.9); const p0 = vladMuz(b, sm ? 1.6 : 4.5); m.position.copy(p0); scene.add(m);
  if (!VLAD.rGeo) { VLAD.rGeo = new THREE.RingGeometry(.82, 1, 40); VLAD.rGeo.rotateX(-Math.PI / 2); }
  const ring = new THREE.Mesh(VLAD.rGeo, new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: .75, depthWrite: false, depthTest: false, side: THREE.DoubleSide, fog: false })); ring.renderOrder = 9; ring.position.set(tx, ty + .6, tz); ring.scale.setScalar(sm ? 2 : 4.5); scene.add(ring);
  const dmg = b.T.dmg * (sm ? .04 : .06) * (1 - RUN.mod.landRed) * (1 + .05 * (RUN.wave - 1)) * (RUN.wave > 5 ? Math.pow(1.12, RUN.wave - 5) : 1);
  VLAD.sh.push({ m, ring, p0, p1: new THREE.Vector3(tx, ty, tz), t: 0, T: (sm ? 1.6 : 2.4) + d / 70, arc: (sm ? 9 : 18) + d * .08, dmg, rs: sm ? 2 : 4.5, sm });
  FX.add(p0.x, p0.y, p0.z, 0, 2, 0, .6, sm ? .4 : .8, sm ? 1.3 : 2.6, .95, .9, .8, .7, .3, 0); try { if (sm) AU.mg(); else AU.cannon(); } catch (_) { }
}
function vladClear() { for (const p of VLAD.sh) { scene.remove(p.m); scene.remove(p.ring); p.ring.material.dispose(); } VLAD.sh.length = 0; }
function vladTick(dt) {
  if (!VLAD.sh.length) return; if (GAME.state !== 'wave' || !RUN) { vladClear(); return; }
  for (let n = VLAD.sh.length - 1; n >= 0; n--) { const p = VLAD.sh[n]; p.t += dt; const u = Math.min(1, p.t / p.T), P = p.m.position, lx = P.x, ly = P.y, lz = P.z;
    P.lerpVectors(p.p0, p.p1, u); P.y += Math.sin(u * Math.PI) * p.arc; p.m.lookAt(P.x * 2 - lx, P.y * 2 - ly, P.z * 2 - lz); p.ring.material.opacity = .45 + .4 * Math.abs(Math.sin(p.t * 7)); p.ring.scale.setScalar(p.rs * (1.5 - .5 * u));
    if (R() < (p.sm ? .2 : .5)) FX.add(P.x, P.y, P.z, 0, .2, 0, .6, .6, 1.5, .35, .33, .3, .5, 0, 0);
    const h = u > .1 && typeof mistSeg === 'function' ? mistSeg(lx, ly, lz, P.x, P.y, P.z, -1) : null; /* a friend's stack in the way takes the hit */
    if (!h && u < 1) continue; scene.remove(p.m); scene.remove(p.ring); p.ring.material.dispose(); VLAD.sh.splice(n, 1);
    if (h) { h.S.hp -= p.dmg * .2; explodeFX(h.x, Math.max(1, h.y), h.z, 1.7); try { AU.boom(.9); } catch (_) { } continue; }
    explodeFX(p.p1.x, p.p1.y + 1, p.p1.z, p.sm ? .8 : 1.8); try { AU.boom(p.sm ? .4 : 1); } catch (_) { } CAM.shake = Math.max(CAM.shake, p.sm ? .12 : .45);
    if (GAME.state === 'over' || RUN.hp <= 0 || (typeof netGuest === 'function' && netGuest())) continue; const d = (typeof heroShield === 'function' && heroShield()) ? 0 : p.dmg; RUN.hp -= d; floatText(p.p1.x, p.p1.y + 4, p.p1.z, d ? '-' + Math.round(d) : 'Shielded', '#ff6b5a');
    if (RUN.hp <= 0) { if (RUN.mod.revive && !RUN.revived) { RUN.revived = true; RUN.hp = RUN.hpMax * (.4 + (RUN.mod.reviveHp || 0)); bannerText('Second wind', 'The garrison rallies'); if (typeof condRevive === 'function') condRevive(); } else { RUN.hp = 0; vladClear(); gameOver(); return; } } }
}
function dareTick(dt) { vladTick(dt); dailyMenu(); if (DARE.sbT > 0 && GAME.state === 'wave' && (DARE.sbT -= dt) <= 0) { DARE.sbT = 0; sbossSpawn(); } if ((DARE.lt = (DARE.lt || 0) - dt) <= 0) { DARE.lt = 1; dareSync(); if (GAME.state === 'menu') dailyLabel(); } }
Object.assign(window.REFORT, { DARE, DARES, dareReport, dareWave, darePay, dailyToday, dailyOpen, sbossSpawn, SBOSS, dareSync });
Object.assign(window.REFORT, { VLAD, vladOn, vladGun, vladWarn, vladProto, vladModel });
