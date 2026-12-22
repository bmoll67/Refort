// ================= extra main guns =================
// Permanent skill-tree purchase (100 points each, up to 3): extra main guns mounted beside the main gun. Each fires its own
// weapon at your aim with its own reload and that weapon's mastery skills, whenever you fire.
var XG = { cost: 100, max: 3, guns: [], peds: [], pend: [] };
function xgOpts(skip) { // weapons a gun can mount: unlocked, and not already used by the main gun or another extra gun
  const used = new Set([RUN.weapon].concat(RUN.extra || [])); if (skip) used.delete(skip);
  return Object.keys(WP).filter(k => !used.has(k) && !(WP[k].lock && !RUN.mod[WP[k].lock]));
}
function xgEnsure() {
  if (!RUN) return; RUN.extra = (RUN.extra || []).filter(k => WP[k]);
  const n = Math.min(XG.max, save.extraGuns | 0); if (RUN.extra.length > n) RUN.extra.length = n;
  while (RUN.extra.length < n) { const o = xgOpts(); RUN.extra.push(o.length ? o[0] : RUN.weapon); } /* 2.21: guns may share a weapon */
}
function buildExtra() {
  if (!XG) return; // the boot preview builds the fort before this file has run
  for (const e of XG.guns) BASE.root.remove(e.gun.g); XG.guns = [];
  for (const p of XG.peds) BASE.root.remove(p); XG.peds = [];
  if (!RUN || !RUN.weapon) return; xgEnsure();
  if (!RUN.extra.length) return;
  const gp = TIERS[BASE.tier].gun, cl = GUN_CLR[BASE.tier];
  const spot = xgSpots(BASE.tier);
  RUN.extra.forEach((k, i) => {
    const gun = makeMainWeapon(k, RUN.gunLv.dmg, false); gun.pz = gun.pitch.position.z;
    const sp = spot(gun, i);
    gun.g.position.set(sp.x, sp.y, sp.z); gun.g.userData.xgun = true;
    if (sp.ped && sp.y > Y + .3) { const pd = xgPedestal(sp.x, sp.z, sp.r, sp.y); BASE.root.add(pd); XG.peds.push(pd); }
    gun.g.traverse(m => { if (m.isMesh) m.castShadow = true; });
    BASE.root.add(gun.g); XG.guns.push({ k, gun, cd: .2 + i * .15 });
  });
}
/* where the extra main guns stand on each fort: [x, z, height of the gun floor]. Every one is on its own stone drum, tall enough to fire over the battlements
   and, for the third, over the main gun in front of it. From Castle Refort up the front of the fort stays the same, so they all use the last row */
const XG_SPOTS = [
  [[6.2, -5.1, 1.3], [-9.8, -6.3, 1.3], [0, -10.6, 3.7]], [[6.2, -5.1, 1.3], [-9.8, -6.3, 1.3], [0, -10.6, 3.7]], [[7.4, -6.8, 5.9], [-7.4, -6.8, 5.9], [0, -10.6, 4.9]],
  [[7.4, -7.1, 6.8], [-7.4, -7.1, 6.8], [-3.8, -11, 8.2]], [[6, -7.3, 8.9], [-6, -7.3, 8.9], [0, -10.5, 10.3]], [[8.5, -7.2, 7.1], [-8.5, -7.2, 7.1], [0, -7.6, 8.8]],
];
function xgSpots(tier) {
  const L = XG_SPOTS[Math.min(tier, XG_SPOTS.length - 1)];
  return (gun, i) => { const p = L[i % L.length], sc = Math.min(.8, 2.5 / modelReach(gun)); gun.g.scale.setScalar(sc); return { x: p[0], z: p[1], y: Y + p[2], sc, r: 1.5, ped: true }; };
}
function xgPedestal(x, z, r, top) { // a round tower of coursed rubble with a dressed foot, a moulded cap and an iron traversing ring
  const M = new Merger(), y = top - Y, g = new THREE.Group();
  mrev(M, FS.ash, x, z, [[r + .16, Y], [r + .16, Y + .25], [r - .1, Y + Math.min(.6, y * .4)]]);
  if (y > 2) mrev(M, FS.rag, x, z, [[r - .1, Y + .6], [r - .14, top - .6]]); mrev(M, FS.ash, x, z, [[r - .14, y > 2 ? top - .6 : Y + Math.min(.6, y * .4)], [r - .14, top - .4], [r + .08, top - .26], [r + .08, top - .04], [r, top]]); mrev(M, FS.flag, x, z, [[r, top], [0, top]], { v: 0 });
  const t = new THREE.TorusGeometry(r - .2, .035, 6, 40); t.rotateX(Math.PI / 2); t.translate(x, top + .01, z); M.push(MT.iron, t);
  g.add(M.build()); g.userData.xgun = true; return g;
}
function xgWith(e, fn) { const w0 = RUN.weapon, g0 = BASE.gun; RUN.weapon = e.k; BASE.gun = e.gun; try { return fn(); } finally { RUN.weapon = w0; BASE.gun = g0; } }
/* synchronised volleys: every main gun that fires a single round (shells, mortar bombs, rockets, trebuchet crates, railgun)
   fires together and its rounds are timed to land on the target at the same moment. Shells fly a longer, higher arc, rockets
   wait a beat in the tube, and the railgun's instant slug fires last. The hosepipe guns (Gatling, Water cannon) keep spraying freely. */
const xgCont = k => { const w = WP[k]; return !w || w.kind === 'hitscan' || w.kind === 'water'; };
const xgInstant = k => WP[k] && WP[k].kind === 'rail';
function xgArrive(p) {
  if (p.k === 'rocket') return -p.t + Math.hypot(p.dest.x - p.m.position.x, p.dest.z - p.m.position.z) / 55 + .35;
  if (p.T != null) return p.T - p.t;
  return null;
}
function volleyGo(members) { // members: [{ e (extra gun, or null for the main gun) }]
  const np0 = PROJ.length, ax = AIM.x, az = AIM.z, later = [];
  for (const m of members) {
    const k = m.e ? m.e.k : RUN.weapon;
    if (xgInstant(k)) { later.push(m); continue; }
    if (m.e) xgWith(m.e, () => fireMain(true)); else fireMain();
  }
  const ps = PROJ.slice(np0).filter(p => xgArrive(p) != null);
  let Ti = 0; for (const p of ps) Ti = Math.max(Ti, xgArrive(p));
  for (const p of ps) {
    const a = xgArrive(p), w = Ti - a; if (w <= .02) continue;
    if (p.k === 'rocket') p.t -= w;
    else { const T0 = p.T; p.T = Ti + p.t; p.arc *= Math.min(2.2, Math.sqrt(p.T / T0)); }
  }
  for (const m of later) XG.pend.push({ at: GAME.time + Math.max(0, Ti - .05), e: m.e, x: ax, z: az });
}
function volleyFire() { // the main gun is ready: fire it with every ready single-shot extra gun as one volley
  if (!XG || !RUN || !XG.guns.length || xgCont(RUN.weapon) || (typeof gullAt === 'function' && gullAt())) return false;
  const mem = [{ e: null }]; for (const e of XG.guns) if (!xgCont(e.k) && e.cd <= 0) mem.push({ e });
  if (mem.length < 2) return false;
  volleyGo(mem); for (const m of mem) if (m.e) m.e.cd = xgWith(m.e, () => gunReload());
  return true;
}
function fireExtras(dt) {
  if (!XG) return;
  if (!RUN) return;
  for (let i = XG.pend.length - 1; i >= 0; i--) { const q = XG.pend[i]; if (GAME.time < q.at) continue; XG.pend.splice(i, 1);
    if (GAME.state !== 'wave') continue; const ox = AIM.x, oz = AIM.z, ok = AIM.ok; AIM.x = q.x; AIM.z = q.z; AIM.ok = true;
    try { if (q.e) { if (XG.guns.includes(q.e)) xgWith(q.e, () => fireMain(true)); } else fireMain(); } finally { AIM.x = ox; AIM.z = oz; AIM.ok = ok; } }
  if (!XG.guns.length) return;
  const mainCont = xgCont(RUN.weapon), group = [];
  for (const e of XG.guns) {
    e.cd -= dt;
    if (!xgCont(e.k)) { if (mainCont) group.push(e); continue; } // single-shot extras fire in volleys
    if (GAME.firing && e.cd <= 0 && AIM.ok && !GAME.sup) xgWith(e, () => { fireMain(true); e.cd = gunReload(); });
  }
  /* with a hosepipe main gun, the single-shot extras volley together once they are all reloaded */
  if (group.length && GAME.firing && AIM.ok && !GAME.sup && group.every(e => e.cd <= 0)) {
    volleyGo(group.map(e => ({ e }))); for (const e of group) e.cd = xgWith(e, () => gunReload());
  }
}
function aimExtras(dt) {
  if (!XG) return;
  if (!RUN) return; const t = GAME.time;
  for (const e of XG.guns) {
    const g = e.gun, gp = g.g.position, tx = AIM.has ? AIM.x : 0, tz = AIM.has ? AIM.z : 60, W = WP[e.k];
    let d = Math.atan2(tx - gp.x, tz - gp.z) - g.yaw.rotation.y; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU;
    const flat = W.kind === 'hitscan' || W.kind === 'rail' || W.kind === 'water', dist = Math.hypot(tx - gp.x, tz - gp.z);
    g.yaw.rotation.y += d * Math.min(1, dt * (flat ? 18 : 8));
    g.pitch.rotation.x = lerp(g.pitch.rotation.x, flat ? Math.atan2(gp.y + g.pitch.position.y * g.g.scale.y - .5, dist) : -(e.k === 'mortar' ? .85 : e.k === 'rocket' ? .35 : .12 + dist * .0025), Math.min(1, dt * (flat ? 18 : 6)));
    g.recoil = Math.max(0, (g.recoil || 0) - dt * 4); g.pitch.position.z = (g.pz || 0) - g.recoil * .45;
    if (g.spin && e.k === 'gatling' && GAME.firing && GAME.state === 'wave') g.spin.rotation.z += dt * 40;
    if (g.coils) for (const c of g.coils) c.material.opacity = Math.min(.75, c.material.opacity + dt * .4) * (.85 + Math.sin(t * 20) * .15);
    if (g.arm) { g.throwT = (g.throwT ?? 9) + dt; const T = g.throwT; let a;
      if (T < .4) { const u = T / .4; a = g.armRest - u * u * 3.65; } else if (T < 2.6) { const u = (T - .4) / 2.2; a = g.armRest - 3.65 + (u * u * (3 - 2 * u)) * 3.65; } else a = g.armRest;
      g.arm.rotation.x = a; if (g.pouch && T > 2.4) g.pouch.visible = true; }
  }
}
Object.assign(window.REFORT, { volleyFire, xgArrive, modelReach, xgSpots, XG, buildExtra, aimAt, camera, FPV, toggleFPV, WP });
