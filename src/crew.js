// ================= hired crews =================
// Bought in the Quartermaster, one wave at a time: a pilot for the strike jet, a pilot for the helicopter and a captain for the ship
// chosen in the Harbour master. A hired crew takes the machine out for the whole of the next wave and fights it on their own, so you
// can stay on the main guns (or take a different machine out yourself). They use the same weapons and upgrades the machine has when you
// take it out: the jet's cannon and whatever missiles or rockets it carries, the helicopter's chin gun and rocket pods, and every gun
// fitted to the ship.
var CREW = [], CREW_POOL = {};
/* V4: when you fly the jet or sail the ship yourself, its weapons hit as hard as a hired crew's */
function pilotPow() { return typeof v4On === 'function' && v4On(); }
/* the hire is paid as fuel: 5,000 coins the first time a crew takes a machine out in a run, then 1.75 times more each time that machine goes out again */
const CREW_FUEL = 5000, CREW_FUEL_UP = 1.75;
function crewUses(k) { return (RUN && RUN.gunLv && RUN.gunLv.crew && RUN.gunLv.crew[k]) | 0; }
function crewInfo(k) {
  if (k === 'jet') return { need: 'jet', name: 'Jet pilot', short: 'jet pilot', txt: 'Flies your strike jet all next wave, fully loaded: missiles, cannon and a stick of bombs on every pass.' };
  if (k === 'heli') return { need: 'heli', name: 'Helicopter pilot', short: 'helicopter pilot', txt: 'Flies your helicopter all next wave, strafing the thickest groups of boats.' };
  const st = typeof nvState === 'function' ? nvState() : { tier: 0 }, H = (typeof NV_HULLS !== 'undefined' && NV_HULLS[st.tier | 0]) || { name: 'Attack boat' };
  return { need: 'boat', name: 'Ship captain', short: 'ship captain', txt: `Sails your ${H.name} off the cliffs all next wave with a weapon on every mount.` };
}
const crewCost = k => Math.round(CREW_FUEL * Math.pow(CREW_FUEL_UP, crewUses(k)) / 50) * 50;
/* the Quartermaster rows: one for each machine you are able to take out yourself */
function crewShop(o) {
  const c = RUN.crew || (RUN.crew = {}); let h = '';
  for (const k of ['jet', 'heli', 'ship']) {
    const I = crewInfo(k); if (!o[I.need]) { if (pilotPow()) h += `<div class="row" style="opacity:.55"><div><b>${I.name}</b><small>Not available yet. ${k === 'ship' ? 'Buy an attack boat from the Harbour master first (the Navy opens after wave 15).' : `Unlock the ${k === 'jet' ? 'Jet' : 'Helicopter'} skill in the Aircraft slice of the skill tree first (Aircraft opens after wave 10).`}</small></div><button class="buy" disabled>Locked</button></div>`; continue; } const on = c[k] != null;
    h += `<div class="row"><div><b>${I.name}</b><small>${on ? '<span class="crOn">Hired and fuelled for the next wave.</span> ' : ''}${I.txt}${on ? '' : ` Fuel costs ${crewCost(k).toLocaleString('en-GB')} coins${crewUses(k) ? ` (out ${crewUses(k)} time${crewUses(k) > 1 ? 's' : ''} this run)` : ''}, then 1.75 times more each time.`}</small></div>`
      + (on ? `<button class="buy stack crX" data-a="crewx:${k}"><span class="lb">Hired ✓</span><span class="cv">Cancel, refund</span></button>` : btn('crew:' + k, crewCost(k), 'Hire and fuel ')) + `</div>`;
  }
  return h ? `<h3>Hired crews <span class="hst">(coins buy the fuel, one wave at a time)</span></h3>` + h : '';
}
function crewAct(a, pay) {
  if (a.startsWith('crewx:')) { const k = a.slice(6), c = RUN.crew || {}; if (c[k] != null) { RUN.coins += c[k]; delete c[k]; if (RUN.gunLv.crew) RUN.gunLv.crew[k] = Math.max(0, (RUN.gunLv.crew[k] | 0) - 1); } return true; }
  if (!a.startsWith('crew:')) return false;
  const k = a.slice(5), I = crewInfo(k), c = RUN.crew || (RUN.crew = {}), cost = crewCost(k);
  if (c[k] != null || !flyOpts()[I.need]) return true;
  if (pay(cost)) { c[k] = cost; (RUN.gunLv.crew || (RUN.gunLv.crew = {}))[k] = crewUses(k) + 1; /* the next fill costs 1.75 times more */ /* the crew has the machine now: you go back to the main guns unless you pick something else */
    if (RUN.useJet && (RUN.flyKind === 'boat' ? 'ship' : RUN.flyKind === 'heli' ? 'heli' : 'jet') === k) RUN.useJet = false; AU.build && AU.build(); }
  return true;
}
const crewLive = b => !b.dead && (b.state === 'go' || b.state === 'cross');
/* the boat nearest the shore; ones another hired crew is already working count as a little further out, so the crews spread their fire */
function crewThreat(me, zMax) {
  let best = null, bs = 1e9;
  for (const b of boats) { if (!crewLive(b) || b.z > (zMax || 1e9)) continue; let s = b.z; for (const c of CREW) if (c !== me && c.tg === b) s += 60; if (s < bs) { bs = s; best = b; } }
  return best;
}
function crewWaveStart() {
  crewClear(); const c = RUN && RUN.crew; if (!c) return; const o = flyOpts();
  if (c.jet != null && o.jet) crewJetSpawn();
  if (c.heli != null && o.heli) crewHeliSpawn();
  if (c.ship != null && o.boat) crewShipSpawn();
}
function crewBanner() { // added to the wave banner, so you can see who is out
  const n = CREW.map(c => crewInfo(c.k).short); if (!n.length) return; const e = $('#bnB'); if (e) e.textContent = `Hired this wave: ${n.join(', ')}`;
}
function crewClear() {
  if (!CREW) return;
  for (const c of CREW) {
    if (c.m) scene.remove(c.m);
    if (c.k === 'heli') { const i = SUPS.indexOf(c.s); if (i >= 0) { scene.remove(c.s.m); SUPS.splice(i, 1); } if (typeof AIRF !== 'undefined' && AIRF.heli && !SUPS.some(q => q.k === 'chop')) AIRF.heli.visible = true; }
  }
  CREW.length = 0;
}
function updateCrew(dt, t) {
  if (!CREW || !CREW.length) return; // (the frame loop starts before this file has run)
  if (!RUN || !['wave', 'cleared', 'paused'].includes(GAME.state)) { crewClear(); return; }
  if (GAME.state === 'paused') return;
  for (const c of CREW) { if (c.k === 'jet') crewJetTick(c, dt, t); else if (c.k === 'ship') crewShipTick(c, dt, t); else crewHeliTick(c); }
}

/* ---------- the hired jet pilot ---------- */
/* Each attack is a shallow dive along the coast: in high, nose down onto the boats, a ripple of eight missiles on the way in, cannon all the
   way down, a stick of ten bombs across them at the bottom, then a smooth pull-out. Height and turn rate are both eased, so nothing snaps. */
const CREW_JET = { hi: 85, lo: 21, back: 330, msl: 8, bombs: 10, gun: 28, mslDmg: 420, mslRad: 8, bombDmg: 340, bombRad: 11 }; // a hired jet comes fully loaded, whatever your own jet carries
function crewJetSpawn() {
  const j = CREW_POOL.jet || (CREW_POOL.jet = makeJetHD(0x5d6b5a)); setGear(j, 0); scene.add(j);
  j.position.set(-330, CREW_JET.hi, 230);
  CREW.push({ k: 'jet', m: j, yaw: Math.PI / 2, spd: 64, bank: 0, climb: 0, vy: 0, rate: 0, mode: 'hold', tg: null, wp: { x: 0, z: 240 }, cd: 0, mcd: 0, mq: 0, bq: 0, bcd: 0, bgo: false, t: 0, hold: 0, snd: 0, mt: 0, side: 1 });
}
function crewJetPlan(c) {
  const P = c.m.position, J = CREW_JET, tg = GAME.state === 'wave' ? crewThreat(c, 700) : null;
  if (!tg) { c.mode = 'hold'; c.tg = null; return; }
  /* The dive and the pull-out must both be over open water. Boats far out are attacked along the coast, from whichever side the jet is on.
     Boats close inshore have the western cliffs (and the airfield on them) just beyond, so those are attacked from the north-west, down
     the line of that coast, and the jet breaks away east along the shore. The turn on to the attack is made high up, out to sea. */
  const wet = (dx, dz, a, b) => { for (let q = a; q <= b; q += 30) { const x = tg.x + dx * q, z = tg.z + dz * q; if (z < edgeZ(x) + 40) return false; } return true; };
  const sd = P.x < tg.x ? 1 : -1; let d, e;
  if (wet(sd, 0, -J.back, 260)) { d = [sd, 0]; e = d; } else if (wet(-sd, 0, -J.back, 260)) { d = [-sd, 0]; e = d; } else { d = [.707, -.707]; e = [.99, .14]; }
  let n = [-d[1], d[0]]; if (n[1] < 0) n = [-n[0], -n[1]]; // the seaward side of the attack line
  c.tg = tg; c.d = d; c.e = e; c.mode = 'in'; c.mt = 0; c.aim = { x: tg.x, z: tg.z };
  c.s = { x: tg.x - d[0] * J.back, z: tg.z - d[1] * J.back }; c.w1 = { x: c.s.x + n[0] * 135, z: c.s.z + n[1] * 135 };
  /* out beyond the start already and pointing down the line: straight to the start; otherwise round the outer marker first */
  const hd = Math.sin(c.yaw) * d[0] + Math.cos(c.yaw) * d[1], beyond = (c.s.x - P.x) * d[0] + (c.s.z - P.z) * d[1] > 40;
  c.leg = hd > .4 && beyond ? 1 : 0; c.wp = c.leg ? c.s : c.w1;
}
/* boats ahead of the nose, nearest first: what the missiles are shared out between */
function crewJetAhead(c, far) {
  const P = c.m.position, fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), out = [];
  for (const b of boats) { if (!crewLive(b)) continue; const dx = b.x - P.x, dz = b.z - P.z, d = Math.hypot(dx, dz) || 1; if (d < far && d > 60 && (dx * fx + dz * fz) / d > .9) out.push([d, b]); }
  return out.sort((a, b) => a[0] - b[0]).map(e => e[1]);
}
function crewJetTick(c, dt, t) {
  const P = c.m.position, m = (RUN && RUN.mod) || {}, J = CREW_JET; c.t += dt; c.cd -= dt; c.mcd -= dt; c.bcd -= dt; c.snd -= dt; c.mt += dt;
  const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), live = GAME.state === 'wave';
  let alt = J.hi, tg = c.tg && crewLive(c.tg) ? c.tg : null;
  if (c.mode === 'hold') { crewJetPlan(c); if (c.mode === 'hold') { c.hold += dt * .22; c.wp = { x: Math.sin(c.hold) * 240, z: 250 + Math.cos(c.hold) * 90 }; } }
  if (c.mode === 'in') {
    if (!tg) crewJetPlan(c);
    else {
      const dx = tg.x - P.x, dz = tg.z - P.z, dist = Math.hypot(dx, dz) || 1, al = (dx * fx + dz * fz) / dist, hd = fx * c.d[0] + fz * c.d[1], ds = Math.hypot(c.s.x - P.x, c.s.z - P.z);
      if (c.leg === 0 && Math.hypot(c.w1.x - P.x, c.w1.z - P.z) < 70) { c.leg = 1; c.wp = c.s; }
      if ((al > .94 && hd > .9 && dist > 200 && dist < 480) || (c.leg === 1 && ds < 90 && al > .3) || c.mt > 30) {
        c.mode = 'run'; c.mt = 0; c.mq = J.msl; c.bq = J.bombs; c.bgo = false; c.mcd = 0; if (c.snd <= 0) { c.snd = 7; try { jetSound(); } catch (_) { } } }
      else if (c.leg === 1 && ds < 60) { c.leg = 0; c.wp = c.w1; } /* came on to the start pointing the wrong way: round again */
    }
  }
  if (c.mode === 'run') {
    /* its boat sank: take the next one ahead; with none left it still flies on to where the boat was and bombs the water round it */
    if (!tg && live) { const n = crewJetAhead(c, 420)[0]; if (n) c.tg = tg = n; }
    if (tg) c.aim = { x: tg.x, z: tg.z };
    const A = c.aim, dx = A.x - P.x, dz = A.z - P.z, dist = Math.hypot(dx, dz) || 1, T = dist / 300, al = (dx * fx + dz * fz) / dist;
    c.wp = tg ? { x: tg.x + (tg.vx || 0) * T, z: tg.z + (tg.vz || 0) * T } : A; alt = J.lo + clamp((dist - 95) / 300, 0, 1) * (J.hi - J.lo);
    if (live && al > .93 && dist < 340) {
      /* missiles first: a ripple off the wing rails, shared out between the other boats ahead (a boss gets the lot) */
      if (c.mq > 0 && c.mcd <= 0) {
        const L = crewJetAhead(c, 380), k = J.msl - c.mq, sdk = k % 2 ? -1 : 1, mt = L.length ? L[k % L.length] : null;
        if (mt) {
          const p0 = c.m.localToWorld(new THREE.Vector3(sdk * (2.2 + ((k >> 1) % 2 ? 1 : 0)), -.6, .5)), mm = PJ.rocket(); mm.position.copy(p0); mm.scale.setScalar(2.2); scene.add(mm);
          const md = Math.hypot(mt.x - p0.x, mt.z - p0.z);
          PROJ.push({ k: 'shell', m: mm, p0, p1: new THREE.Vector3(mt.x + rr(-1, 1), 0, mt.z + rr(-1, 1)), t: 0, T: Math.max(.5, md / 200), arc: 0, dmg: J.mslDmg * (1 + (m.jMslDmg || 0)), rad: J.mslRad, crit: false, orient: true, home: mt, sup: k % 2 ? 0 : 1 });
          FXA.add(p0.x, p0.y, p0.z, 0, 0, 0, .1, 2.4, .7, 1, .7, .3, 1, 0, 0); try { AU.rocket(); } catch (_) { }
          c.mq--; c.mcd = .2;
        }
      }
      /* the nose cannon, walked onto the boat on the way down */
      if (tg && al > .965 && dist < 230 && dist > 45) {
        let n = 0; while (c.cd <= 0 && n++ < 4) {
          c.cd += 1 / (16 * (1 + (m.jGunRate || 0))); c.side = -c.side;
          const mz = c.m.localToWorld(new THREE.Vector3(.55 * c.side, -.15, 5.4)), hit = R() < .7, sp = hit ? .5 : 2.6, ex = tg.x + rr(-1, 1) * (tg.r || 2) * sp, ez = tg.z + rr(-1, 1) * (tg.r || 2) * sp;
          FXA.add(mz.x, mz.y, mz.z, 0, 0, 0, .05, 1.2, .5, 1, .8, .3, 1, 0, 0);
          for (let q = 0; q < 8; q++) { const f = (q + R()) / 8; FXA.add(lerp(mz.x, ex, f), lerp(mz.y, .8, f), lerp(mz.z, ez, f), 0, 0, 0, .06, .5, .3, 1, .8, .35, 1, 0, 0); }
          if (hit && typeof bergShot === 'function' && bergShot(mz.x, mz.y, mz.z, ex, 1, ez, J.gun)) { }
          else if (hit) { tg.damage(J.gun * (1 + (m.jGunDmg || 0)), 'main'); FXA.add(ex, 1, ez, rr(-2, 2), rr(1, 3), rr(-2, 2), .15, .5, .2, 1, .9, .5, 1, 1, 8); }
          else for (let q = 0; q < 3; q++) FX.add(ex + rr(-.3, .3), .2, ez + rr(-.3, .3), rr(-.8, .8), rr(7, 12), rr(-.8, .8), rr(.6, .9), .6, 1.8, .96, .98, 1, .85, 0, 16);
          if (R() < .35) AU.mg();
        }
        if (c.cd < -.5) c.cd = 0;
      } else if (c.cd < 0) c.cd = 0;
    } else if (c.cd < 0) c.cd = 0;
    if (live && al > .8 && dist < 96 && c.bq > 0) c.bgo = true; /* at the bottom of the dive: let the stick go */
    if (dist < 50 || (al < .2 && dist < 130 && c.mt > 1.5) || c.mt > 14) { c.mode = 'out'; c.mt = 0; c.wp = { x: P.x + c.e[0] * 400, z: Math.max(40, P.z + c.e[1] * 400) }; }
  }
  if (c.mode === 'out' && c.mt > 2.8) { c.mode = 'hold'; crewJetPlan(c); }
  /* the bomb stick: one every 0.1 s, each falling ahead along the flight line, so they walk across the boats */
  if (c.bgo && c.bq > 0 && c.bcd <= 0 && live) {
    const k = J.bombs - c.bq, ahead = c.spd * .8;
    bomb(P.x + rr(-.6, .6), P.y - 1.2, P.z, P.x + fx * ahead + rr(-2.5, 2.5), P.z + fz * ahead + rr(-2.5, 2.5), J.bombDmg, J.bombRad * (1 + (m.jBombBlast || 0)), k % 3 !== 0);
    c.bq--; c.bcd = .1; if (!c.bq) c.bgo = false;
  }
  /* stay well clear of the land and the fort: look ahead along the flight line as well as straight down */
  if (P.z < edgeZ(P.x) + 30 || P.z + fz * 110 < edgeZ(P.x + fx * 110) + 30) alt = Math.max(alt, CLIFF + 58);
  /* steer for the waypoint: the turn rate eases in and out, and the jet banks with it */
  const want = Math.atan2(c.wp.x - P.x, c.wp.z - P.z); let d = want - c.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
  c.rate += (clamp(d * 2.2, -1, 1) - c.rate) * Math.min(1, dt * 3.2); c.yaw += c.rate * dt;
  /* height: the climb rate itself is eased (never more than 13 m/s of change in a second), so the dive and the pull-out are both curves */
  const wantVy = clamp((alt - P.y) * .85, -19, 21); c.vy += clamp(wantVy - c.vy, -13 * dt, 13 * dt);
  P.x += Math.sin(c.yaw) * c.spd * dt; P.z += Math.cos(c.yaw) * c.spd * dt; P.y = Math.max(9, P.y + c.vy * dt);
  c.bank += (-c.rate * 1.05 - c.bank) * Math.min(1, dt * 2.6); c.climb += (Math.atan2(c.vy, c.spd) - c.climb) * Math.min(1, dt * 2.6);
  c.m.rotation.set(0, 0, 0); c.m.rotateY(c.yaw); c.m.rotateX(-c.climb); c.m.rotateZ(c.bank);
  /* jet wash: a hot glow at the pipe and a thin trail */
  const w = c.m.localToWorld(new THREE.Vector3(0, .1, -7.4)); FXA.add(w.x, w.y, w.z, 0, 0, 0, .05, 1.4, .5, 1, .55, .2, 1, 0, 0);
  if (R() < .5) FX.add(w.x, w.y, w.z, 0, 0, 0, .7, .6, 1.8, .9, .9, .9, .22, 0, 0);
}

/* ---------- the hired helicopter pilot: the gunship from the pad, kept out for the whole wave ---------- */
function crewHeliSpawn() {
  const m = RUN.mod || {}, h = makeHeli(), hp = AIRF.padPos; h.position.copy(hp); h.rotation.y = AIRF.padYaw; scene.add(h); AIRF.heli.visible = false;
  const up = (1 + (m.hGunDmg || 0)) * (1 + (m.hGunRate || 0));
  const s = { k: 'chop', hired: true, m: h, cx: 0, cz: 150, t: 0, dur: 1e6, cd: 0, rcd: 0, dmg: 6.5 * up, rdmg: 60 * (1 + (m.hGunDmg || 0)), phase: 'spool', lt: 0, ground: hp.y, yawA: AIRF.padYaw, spd: 0, bank: 0, pass: 0, wp: null, mode: 'set', dir: R() * TAU };
  SUPS.push(s); CREW.push({ k: 'heli', s, tg: null, pass: -1 });
  try { AU.noise(1.5, 'lowpass', 160, .25, .3); } catch (_) { }
}
function crewHeliTick(c) {
  const s = c.s; if (!SUPS.includes(s)) return;
  /* move the patrol to wherever the boats are closest in: after each pass, and whenever its patch of sea has emptied */
  const near = boats.some(b => crewLive(b) && Math.hypot(b.x - s.cx, b.z - s.cz) < 60);
  if (c.pass !== s.pass || !near) { c.pass = s.pass; const b = crewThreat(c, 420); c.tg = b; if (b) { s.cx = b.x; s.cz = Math.max(18, b.z); } }
}

/* ---------- the hired ship captain ---------- */
const CREW_SHIP = { fit: ['msl', 'gun', 'ac', 'msl', 'torp', 'gun', 'msl', 'ac'], dmg: 3, rate: 1.6, blast: 1.3, mslDmg: 3, mslRate: 3.5, torpRate: 2.5 };
function crewShipSpawn() {
  /* a hired captain brings her fully armed: every mount on your hull carries a weapon, whatever you have fitted or unlocked yourself */
  const st = nvState(), key = (st.tier | 0) + ':full', nM = (NV_HULLS[st.tier | 0] || NV_HULLS[0]).mounts, fit = [];
  for (let i = 0; i < nM; i++) fit.push(CREW_SHIP.fit[i % CREW_SHIP.fit.length]);
  if (!CREW_POOL.ship || CREW_POOL.shipKey !== key) {
    if (CREW_POOL.ship) CREW_POOL.ship.traverse(o => { if (o.geometry) o.geometry.dispose(); });
    CREW_POOL.ship = nvBuild(st.tier | 0, fit); CREW_POOL.shipKey = key; CREW_POOL.arcs = false;
  }
  const s = CREW_POOL.ship, H = s.userData.nv.H0; scene.add(s); s.rotation.order = 'YXZ'; s.rotation.set(0, 0, 0);
  const hs = typeof harbStart === 'function' && harbStart(H.L), own = RUN.useJet && RUN.flyKind === 'boat'; // if you are sailing too, she starts further out, clear of your bow
  s.position.set(hs ? hs.x : -10, 0, (hs ? hs.z : 70 + H.L * .6) + (own ? H.L * 1.6 + 24 : 0));
  if (!CREW_POOL.arcs) { CREW_POOL.arcs = true; try { nvClearArcs(s); } catch (_) { } }
  for (const gn of s.userData.nv.guns) { gn.cd = rr(0, .6); gn.tgt = null; }
  /* the patrol: a racetrack off the fort, laid out seaward of the cliff line (which swings out to sea to the west) and of the harbour walls,
     with room for her turning circle at both ends */
  const R0 = (H.top * .7 * .5) / H.turn, xa = -30 + (H.L - 13) * .75, xb = 62 - (H.L - 13) * .35, pad = R0 + H.L * .6; let zc = 0; // the bigger the hull, the further east her west turn, where the cliffs have not yet swung out
  for (let x = xa - pad; x <= xb + pad; x += 4) zc = Math.max(zc, crewCoastZ(x));
  const z0 = zc + 32 + H.B, z1 = z0 + R0 * 2 + 18;
  CREW.push({ k: 'ship', m: s, H, st, hy: 0, spd: 0, t: 0, tg: null, wi: -1, out: true, wps: [{ x: xa, z: z0 }, { x: xb, z: z0 }, { x: xb, z: z1 }, { x: xa, z: z1 }], roll: 0 });
}
/* how far out the land (or, off the harbour, its outer wall) reaches at this x */
function crewCoastZ(x) { return Math.max(edgeZ0(x), typeof HB !== 'undefined' && HARB.on && HB.ZE != null && x > HARB.x0 - 16 && x < HARB.x1 + 16 ? HB.ZE : -1e9); }
function crewShipTick(c, dt, t) {
  const s = c.m, P = s.position, H = c.H; c.t += dt;
  /* she stands straight out from the harbour, then walks a racetrack off the cliffs, between the boom and the open sea */
  if (c.out) { if (P.z >= c.wps[0].z - 6) { c.out = false; c.wi = P.x > c.wps[1].x ? 1 : 2; } }
  let wp = c.out ? { x: P.x, z: P.z + 100 } : c.wps[c.wi];
  if (!c.out && Math.hypot(wp.x - P.x, wp.z - P.z) < 22 + H.L * .2) { c.wi = (c.wi + 1) % 4; wp = c.wps[c.wi]; }
  /* never towards the rocks: if the water ahead of the bow is closing on the cliffs or the harbour wall, she turns out to sea and eases off */
  let near = false;
  if (!c.out) for (const a of [H.L * .5 + 8, H.L * .5 + 26]) { const ax = P.x + Math.sin(c.hy) * a, az = P.z + Math.cos(c.hy) * a; if (az < crewCoastZ(ax) + 6 + H.B) { near = true; break; } }
  if (near) c.shy = true; else if (c.shy && Math.abs(Math.atan2(Math.sin(c.hy), Math.cos(c.hy))) < .7) c.shy = false; /* she keeps turning out until her bow points to sea */
  const shy = !!c.shy; if (shy) wp = { x: P.x, z: P.z + 100 };
  const want = Math.atan2(wp.x - P.x, wp.z - P.z); let d = want - c.hy; d = Math.atan2(Math.sin(d), Math.cos(d));
  const wantSpd = H.top * .7 * (shy || Math.abs(d) > .5 ? .5 : 1); c.spd += clamp(wantSpd - c.spd, -H.acc * 1.5 * dt, H.acc * dt);
  const rate = clamp(d * 1.5, -H.turn, H.turn) * clamp(c.spd / (H.top * .3), 0, 1); c.hy += rate * dt;
  P.x += Math.sin(c.hy) * c.spd * dt; P.z += Math.cos(c.hy) * c.spd * dt;
  const wy = typeof waveH === 'function' ? waveH(P.x, P.z, t) : 0; P.y = wy * .35 + (H.planing ? clamp(c.spd / H.top, 0, 1) * .25 : 0);
  c.roll += (rate * .5 - c.roll) * Math.min(1, dt * 2);
  const s6 = typeof S6 !== 'undefined' && S6 && S6.on ? s6Ride(c, P.x, P.z, c.hy, H.L, H.B, t, dt) : null; if (s6) P.y += s6.y - wy * .35;
  s.rotation.set((s6 ? -s6.p : 0) + Math.sin(t * .9 + 1) * .012 - (H.planing ? clamp(c.spd / H.top, 0, 1) * .05 : 0), c.hy, c.roll + Math.sin(t * .7) * .018);
  if (s.userData.nv.radars) for (const r of s.userData.nv.radars) r.rotation.y += dt * 1.6;
  /* wake: foam at the stern and a little at the bow */
  const k = clamp(c.spd / H.top, 0, 1), fx = Math.sin(c.hy), fz = Math.cos(c.hy);
  if (R() < k * 1.6) { const sx = P.x - fx * H.L * .5, sz = P.z - fz * H.L * .5; for (let i = 0; i < 2; i++) FX.add(sx + rr(-1, 1) * H.B * .4, .15, sz + rr(-1, 1) * H.B * .4, rr(-.4, .4) - fx * 1.5, rr(.2, .7), rr(-.4, .4) - fz * 1.5, rr(1.4, 2.4), H.B * .3, H.B * .9, .95, .98, 1, .6, .4, 0); }
  if (R() < k * .8) { const bx = P.x + fx * H.L * .46, bz = P.z + fz * H.L * .46, sd = R() < .5 ? 1 : -1; FX.add(bx, .3, bz, fz * sd * 3, rr(1.5, 3), -fx * sd * 3, rr(.6, 1), .5, 1.6, .96, .98, 1, .7, 6, 0); }
  crewShipGuns(c, dt, t);
}
const _cwV = new THREE.Vector3(), _cwM = new THREE.Matrix4();
function crewShipGuns(c, dt, t) {
  const s = c.m, nv = s.userData.nv, P = s.position, m = (RUN && RUN.mod) || {}, st = c.st, live = GAME.state === 'wave';
  s.updateMatrixWorld(); _cwM.copy(s.matrixWorld).invert(); c.tg = null;
  for (const gn of nv.guns) {
    const u = gn.g.userData; gn.cd -= dt;
    const rg = gn.main ? (NV_MAINR[c.H.k] || 300) : (NV_WR[u.kind] || 300);
    /* each mount takes the boat nearest the shore that it can reach and see past its own ship */
    let gt = null, bz = 1e9;
    if (live) for (const b of boats) { if (!crewLive(b) || b.z >= bz) continue; const dd = Math.hypot(b.x - P.x, b.z - P.z); if (dd > rg || dd < c.H.L * .4) continue;
      const lp = _cwV.set(b.x, 0, b.z).applyMatrix4(_cwM).sub(gn.g.position); if (nvBlocked(gn, Math.atan2(lp.x, lp.z))) continue; bz = b.z; gt = b; }
    gn.tgt = gt; if (gt && gn.main) c.tg = gt;
    let tx = gt ? gt.x : P.x + Math.sin(c.hy) * 100, tz = gt ? gt.z : P.z + Math.cos(c.hy) * 100;
    if (gt) for (let it = 0; it < 2; it++) { const dd = Math.hypot(tx - P.x, tz - P.z), T = u.k === 'shell' ? Math.max(.3, dd / 190) : u.k === 'torp' ? dd / 26 : 0; tx = gt.x + (gt.vx || 0) * T; tz = gt.z + (gt.vz || 0) * T; }
    const lp = _cwV.set(tx, 0, tz).applyMatrix4(_cwM).sub(gn.g.position), wantY = gt ? Math.atan2(lp.x, lp.z) : 0, dist = Math.hypot(lp.x, lp.z);
    let dy = wantY - u.yaw.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); const trn = gn.main ? (c.H.k === 'dd' ? 1.2 : 2.2) : 2.6;
    if (u.fixedYaw) dy = 0; else u.yaw.rotation.y += clamp(dy, -trn * dt, trn * dt);
    if (!u.fixedPitch && u.pitch) { const el = gt ? clamp(Math.atan2(4 + dist * (u.k === 'shell' ? .12 : .02), Math.max(dist, 1)) * .8, .02, .6) : .05; u.pitch.rotation.x += (-el - u.pitch.rotation.x) * Math.min(1, dt * 4); }
    if (gn.recoil) { gn.recoil = Math.max(0, gn.recoil - dt * 4); if (u.pitch) u.pitch.position.z = (u.pz0 ?? (u.pz0 = u.pitch.position.z)) - gn.recoil * .4; }
    if (!gt || gn.cd > 0 || Math.abs(dy) > .25) { if (gn.cd < 0) gn.cd = 0; continue; }
    if (u.fixedYaw && Math.abs(Math.atan2(lp.x, lp.z)) > 2.4) continue; // side tubes do not fire at a boat dead astern
    const W = NV_W[u.kind] || {}, S = gn.main ? { dmg: u.dmg * (1 + .2 * (st.cal | 0)) * (1 + (m.nDeckDmg || 0)), rate: u.rate * (1 + (m.nDeckRate || 0)), blast: u.blast }
      : { dmg: u.dmg * (1 + (m[W.dm] || 0)), rate: u.rate * (1 + (m[W.rm] || 0)), blast: u.blast * (1 + (m[W.bm] || 0)) };
    { const X = CREW_SHIP, ms = u.k === 'msl'; S.dmg *= ms ? X.mslDmg : X.dmg; S.rate *= ms ? X.mslRate : u.k === 'torp' ? X.torpRate : X.rate; S.blast *= ms ? 1 : X.blast; } /* a hired crew's guns hit far harder and reload faster */
    gn.cd = 1 / S.rate; gn.recoil = 1;
    const mz = u.muz[(gn.mi = ((gn.mi || 0) + 1) % u.muz.length)], p0 = mz.getWorldPosition(new THREE.Vector3()), dd = Math.hypot(tx - p0.x, tz - p0.z) || 1;
    if (u.k === 'tracer') {
      const hit = R() < .8, ex = tx + rr(-1, 1) * (hit ? .6 : 3), ez = tz + rr(-1, 1) * (hit ? .6 : 3);
      FXA.add(p0.x, p0.y, p0.z, 0, 0, 0, .06, .8, .2, 1, .8, .4, 1, 0, 0);
      for (let q = 0; q < 7; q++) { const f = (q + R()) / 7; FXA.add(lerp(p0.x, ex, f), lerp(p0.y, .8, f), lerp(p0.z, ez, f), 0, 0, 0, .06, .45, .3, 1, .82, .4, 1, 0, 0); }
      if (hit && typeof bergShot === 'function' && bergShot(p0.x, p0.y, p0.z, ex, 1, ez, S.dmg)) { }
      else if (hit) { gt.damage(S.dmg, 'main'); FXA.add(ex, 1, ez, rr(-2, 2), rr(1, 3), rr(-2, 2), .15, .5, .2, 1, .9, .5, 1, 1, 8); } else FX.add(ex, .2, ez, 0, rr(4, 7), 0, .5, .4, 1.2, .96, .98, 1, .8, 0, 12);
      if (R() < .3) try { AU.tone(180, 90, .05, .05, 'square'); } catch (_) { }
    } else if (u.k === 'shell') {
      const mm = nvRound('shell'); mm.position.copy(p0);
      PROJ.push({ k: 'shell', m: mm, p0, p1: new THREE.Vector3(tx + rr(-1, 1) * .8, 0, tz + rr(-1, 1) * .8), t: 0, T: Math.max(.3, dd / 190), arc: Math.min(25, dd * .1), dmg: S.dmg, rad: S.blast, crit: false, lite: true });
      for (let i = 0; i < 8; i++) FX.add(p0.x, p0.y, p0.z, rr(-2, 2) + (tx - p0.x) / dd * 8, rr(0, 2), rr(-2, 2) + (tz - p0.z) / dd * 8, rr(.4, 1), .8, 3, .7, .7, .68, .5, 1.5, 0);
      FXA.add(p0.x, p0.y, p0.z, 0, 0, 0, .1, 2.4, .5, 1, .75, .35, 1, 0, 0); try { AU.boom(.3); } catch (_) { }
    } else if (u.k === 'msl') {
      /* a ripple of every tube, each missile homing on the boat */
      for (let i = 0; i < u.muz.length; i++) { const q0 = u.muz[i].getWorldPosition(new THREE.Vector3()), mm = nvRound('msl'); mm.position.copy(q0); mm.visible = false;
        PROJ.push({ k: 'shell', m: mm, p0: q0, p1: new THREE.Vector3(tx + rr(-2, 2), 0, tz + rr(-2, 2)), t: -i * .2, T: 1.1 + dd / 110, arc: 26 + dd * .04, dmg: S.dmg, rad: S.blast, crit: false, orient: true, home: gt, sup: i ? 0 : 1 }); }
      gn.cd = 1 / S.rate + .2 * u.muz.length;
      for (let i = 0; i < 12; i++) FX.add(p0.x, p0.y, p0.z, rr(-2, 2), rr(0, 3), rr(-2, 2), rr(.6, 1.4), 1, 4, .8, .8, .78, .6, 1, 0); try { AU.noise(1.2, 'bandpass', 700, .2, .6); } catch (_) { }
    } else if (u.k === 'torp') {
      const tm = makeTorpedo(); tm.position.set(p0.x, .05, p0.z); tm.rotation.y = Math.atan2(tx - p0.x, tz - p0.z); scene.add(tm);
      SUPS.push({ k: 'torp', m: tm, v: new THREE.Vector3((tx - p0.x) / dd * 26, 0, (tz - p0.z) / dd * 26), life: rg / 26 + 2, dmg: S.dmg });
      for (let i = 0; i < 10; i++) FX.add(p0.x + rr(-.6, .6), .2, p0.z + rr(-.6, .6), rr(-1.5, 1.5), rr(4, 8), rr(-1.5, 1.5), rr(.6, 1), .5, 1.6, .96, .98, 1, .85, 0, 14);
      try { AU.noise(.4, 'lowpass', 600, .18, .8); } catch (_) { }
    }
  }
}
Object.assign(window.REFORT, { edgeZ, crewJetTick, crewShipTick, crewCoastZ, crewShipSpawn, crewJetSpawn, CREW_POOL, CREW, crewShop, crewAct, crewWaveStart, crewClear, updateCrew, crewInfo, crewCost });
