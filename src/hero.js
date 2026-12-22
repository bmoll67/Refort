/* ================= V4 (dev only until V4_LIVE): hero classes =================
   You pick a hero with your main weapon at the start of a run. Each has a standing bonus and one special ability, on the H key or the
   button at the left of the screen. The ability is ready at the start of every wave and recharges during it. */
var HERO = { cd: 0, ch: 1, buff: 0, pick: '', el: null };
const HEROES = {
  gunner: { n: 'The Master Gunner', i: '🎯', c: '#e0553b', p: '+15% main gun damage · 10% faster reload', a: 'Drumfire', ad: 'Your main gun fires more than three times as fast for 8 seconds', cd: 50, mod: m => { m.gunDmg += .15; m.reload -= .1; } },
  engineer: { n: 'The Engineer', i: '🔧', c: '#e6a83a', p: 'Turrets cost 15% less · +10% turret fire rate', a: 'Overdrive', ad: 'Every turret fires two and a half times as fast for 10 seconds', cd: 55, mod: m => { m.turCost -= .15; m.turRate += .1; } },
  admiral: { n: 'The Admiral', i: '⚓', c: '#3aa9cc', p: '+1 use of every call-in each wave', a: 'Broadside', ad: 'A line of heavy shells lands right across the sea on the boats nearest the shore', cd: 55, mod: m => { m.supAll += 1; } },
  merchant: { n: 'The Quartermaster', i: '💰', c: '#5cb872', p: '+20% coins from sunk boats · 10% lower prices', a: 'Windfall', ad: 'Every boat afloat pays half its bounty now, and two crates of coins wash in', cd: 60, mod: m => { m.coins += .2; m.price -= .1; } },
  castellan: { n: 'The Castellan', i: '🛡️', c: '#d8d1bf', p: '+25% Englishness · 10% less damage from landings', a: 'Bulwark', ad: 'Landings do no damage for 10 seconds and the fort regains 15% Englishness', cd: 60, mod: m => { m.hp += .25; m.landRed += .1; } },
  witch: { n: 'The Weather Witch', i: '⛈️', c: '#a274dc', p: 'Good weather hits 25% harder · bad weather costs 30% less', a: 'Tempest', ad: 'Eight bolts of lightning strike boats on the sea', cd: 50, mod: m => { m.wxGood = (m.wxGood || 0) + .25; m.wxBad = (m.wxBad || 0) + .3; } },
};
const heroOf = () => RUN && RUN.hero && HEROES[RUN.hero] && v4On() ? HEROES[RUN.hero] : null;
const heroPow = () => 1 + ((RUN && RUN.mod.heroPow) || 0), heroMax = () => 1 + ((RUN && RUN.mod.heroTwo) ? 1 : 0), heroCdT = H => H.cd / (1 + ((RUN && RUN.mod.heroCd) || 0));
function heroApply(k) { if (!RUN) return; RUN.hero = HEROES[k] ? k : ''; const H = HEROES[k]; if (H && !RUN.heroDone) { H.mod(RUN.mod); RUN.mod.reload = Math.max(.35, RUN.mod.reload); RUN.mod.price = Math.max(.5, RUN.mod.price); RUN.mod.turCost = Math.max(.4, RUN.mod.turCost); RUN.mod.landRed = Math.min(.7, RUN.mod.landRed); RUN.heroDone = 1; recalcHP(true); }
  save.hero = RUN.hero; persist(); HERO.ch = heroMax(); HERO.cd = 0; HERO.buff = 0; heroHud(); }
function heroCards() {
  const cur = HERO.pick || save.hero || 'gunner';
  return `<h2 style="margin-top:0">Choose your hero</h2><p class="note">A standing bonus for the whole run and a special ability on the H key, ready every wave.</p><div id="heroCards" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px;margin:10px 0 18px">${Object.entries(HEROES).map(([k, H]) => `<button class="card hero" data-h="${k}" style="padding:10px 8px;gap:3px;border-color:${k === cur ? H.c : 'rgba(255,255,255,.15)'};${k === cur ? `box-shadow:0 0 0 2px ${H.c} inset;` : 'opacity:.8'}"><span style="font-size:26px;line-height:1">${H.i}</span><b style="font-size:14px">${H.n}</b><small style="opacity:.8;font-size:12px;line-height:1.3">${H.p}</small><small style="color:${H.c};font-size:12px;line-height:1.3"><b>${H.a}:</b> ${H.ad}</small></button>`).join('')}</div>`;
}
function heroArms() { // called from openArms(): put the hero cards above the weapon cards
  if (!v4On()) return; let e = $('#heroWrap'); const box = $('#arms .box'); if (!box) return;
  if (!e) { e = document.createElement('div'); e.id = 'heroWrap'; box.insertBefore(e, box.firstChild); e.addEventListener('click', ev => { const c = ev.target.closest('.hero'); if (!c) return; HERO.pick = c.dataset.h; AU.ui(); e.innerHTML = heroCards(); }); }
  if (!HERO.pick) HERO.pick = save.hero && HEROES[save.hero] ? save.hero : 'gunner'; e.innerHTML = heroCards();
}
function heroHud() {
  const H = heroOf(); let e = HERO.el;
  if (!e) { e = HERO.el = document.createElement('button'); e.id = 'heroBtn'; e.style.cssText = 'position:fixed;left:12px;top:42%;z-index:30;display:none;width:150px;padding:7px 9px;border-radius:12px;border:2px solid #888;background:rgba(14,24,38,.88);color:#fff;font:600 12px system-ui;text-align:left;cursor:pointer;overflow:hidden';
    e.addEventListener('click', ev => { ev.stopPropagation(); heroUse(); }); e.addEventListener('pointerdown', ev => ev.stopPropagation()); document.body.appendChild(e); }
  const show = H && (GAME.state === 'wave' || GAME.state === 'paused') && !(typeof JF !== 'undefined' && JF.on) && !(typeof FPV !== 'undefined' && FPV.on);
  e.style.display = show ? 'block' : 'none'; if (!show) return;
  const ready = HERO.ch > 0, T = heroCdT(H), f = ready && HERO.ch >= heroMax() ? 1 : 1 - HERO.cd / T;
  e.style.borderColor = ready ? H.c : '#556'; e.style.opacity = ready ? 1 : .75;
  const key = `${RUN.hero}|${HERO.ch}|${Math.ceil(HERO.cd)}|${HERO.buff > 0 ? 1 : 0}`; if (key === HERO.key) { const b = e.querySelector('i'); if (b) b.style.width = Math.round(f * 100) + '%'; return; } HERO.key = key;
  e.innerHTML = `<i style="position:absolute;left:0;bottom:0;height:3px;width:${Math.round(f * 100)}%;background:${H.c}"></i><span style="font-size:18px;vertical-align:middle">${H.i}</span> <b style="vertical-align:middle">${H.a}</b><br><small style="opacity:.8;font-weight:500">${HERO.buff > 0 ? 'Active!' : ready ? (heroMax() > 1 ? HERO.ch + ' ready · ' : 'Ready · ') + (GAME.touch ? 'tap' : 'key H') : 'Ready in ' + Math.ceil(HERO.cd) + ' s'}</small>`;
}
function heroUse() {
  const H = heroOf(); if (!H || GAME.state !== 'wave' || HERO.ch <= 0) return; const k = RUN.hero, pw = heroPow(), md = RUN.mod;
  if (HERO.ch >= heroMax()) HERO.cd = heroCdT(H); HERO.ch--; HERO.key = '';
  bannerText(H.i + ' ' + H.a, H.ad); try { AU.tone(392, 784, .35, .12, 'triangle'); AU.tone(588, 1176, .35, .08, 'triangle', .12); } catch (_) { }
  if (k === 'gunner') { HERO.buff = 8 * pw; HERO.bk = 'gunner'; GAME.cd = 0; }
  if (k === 'engineer') { HERO.buff = 10 * pw; HERO.bk = 'engineer'; }
  if (k === 'castellan') { HERO.buff = 10 * pw; HERO.bk = 'castellan'; RUN.hp = Math.min(RUN.hpMax, RUN.hp + RUN.hpMax * .15 * pw); if (typeof updHP === 'function') updHP(); }
  if (k === 'admiral') { let zz = 110, best = 1e9; for (const b of boats) if (!b.dead && b.state === 'go' && b.z < best) { best = b.z; zz = b.z; } zz = clamp(zz + 6, 30, 240);
    for (let i = 0; i < 11; i++) setTimeout(() => { if (GAME.state !== 'wave') return; const x = -70 + i * 14 + rr(-3, 3), z = zz + rr(-5, 5); explode(x, z, 11, 190 * pw * md.supDmg * (1 + RUN.wave * .06), false, 'hero'); explodeFX(x, 1, z, 2.2); AU.boom(.5); CAM.shake = Math.max(CAM.shake, .3); }, 300 + i * 110); }
  if (k === 'merchant') { let sum = 0; for (const b of boats) if (!b.dead && b.state === 'go') { const g = Math.round(b.T.gold * md.coins * (1 + RUN.wave * .03) * (RUN.wave > 5 ? Math.pow(1.12, RUN.wave - 5) : 1) * .5 * pw); sum += g; floatText(b.x, 4, b.z, '+' + g, '#ffd34d'); }
    RUN.coins += sum; $('#hCoins').textContent = RUN.coins; if (typeof dropAdd === 'function') for (let i = 0; i < 2; i++) dropAdd('coins', rr(-40, 40), rr(60, 110), {}); }
  if (k === 'witch') { const n = Math.round(8 * pw); for (let i = 0; i < n; i++) setTimeout(() => { if (GAME.state !== 'wave') return; const L = boats.filter(b => !b.dead && b.state === 'go'); if (!L.length) return; const b = L[Math.floor(R() * L.length)];
      if (typeof bolt === 'function') { let p = new THREE.Vector3(b.x + rr(-10, 10), 95, b.z + rr(-10, 10)); for (let j = 1; j <= 4; j++) { const q = new THREE.Vector3(lerp(p.x, b.x, j / 4) + (j < 4 ? rr(-4, 4) : 0), 95 * (1 - j / 4) + (j < 4 ? 0 : 1), lerp(p.z, b.z, j / 4) + (j < 4 ? rr(-4, 4) : 0)); bolt(p, q, 0xe6d8ff); p = q; } }
      if (typeof WX !== 'undefined' && WX) WX.flash = 1; b.damage(b.maxhp * (b.T.boss || b.T.ship ? .06 : .45), 'hero'); explodeFX(b.x, 1, b.z, .9, false); try { AU.boom(.8); } catch (_) { } }, 150 + i * 260); }
  heroHud();
}
const heroReload = () => HERO && HERO.buff > 0 && HERO.bk === 'gunner' ? .3 : 1, heroTurRate = () => HERO && HERO.buff > 0 && HERO.bk === 'engineer' ? 2.5 : 1, heroShield = () => !!(HERO && HERO.buff > 0 && HERO.bk === 'castellan');
function heroTick(dt) {
  if (!HERO) return; const H = heroOf(); if (!H) { if (HERO.el) HERO.el.style.display = 'none'; return; }
  if (GAME.state === 'wave') { if (HERO.w !== RUN.wave) { HERO.w = RUN.wave; HERO.ch = heroMax(); HERO.cd = 0; HERO.buff = 0; }
    if (HERO.buff > 0) { HERO.buff -= dt; if (HERO.bk === 'castellan' && R() < dt * 20) FXA.add(rr(-16, 20), CLIFF + rr(0, 12), rr(-22, 2), 0, 2, 0, .6, .5, .1, .7, .85, 1, .9, 0, 0); }
    if (HERO.ch < heroMax()) { HERO.cd -= dt; if (HERO.cd <= 0) { HERO.ch++; HERO.cd = HERO.ch < heroMax() ? heroCdT(H) : 0; try { AU.tone(660, 990, .2, .06, 'sine'); } catch (_) { } } } }
  heroHud();
}
addEventListener('keydown', e => { if (e.code !== 'KeyH' || e.repeat || (e.target && /INPUT|TEXTAREA/.test(e.target.tagName))) return; if (heroOf() && GAME.state === 'wave' && !(typeof JF !== 'undefined' && JF.on)) heroUse(); });
function heroDev(sel, num, row) {
  return '<h3>V4 · Heroes and Wonders</h3>' + row('Hero', sel('v4hero', [['', 'None']].concat(Object.entries(HEROES).map(([k, H]) => [k, H.i + ' ' + H.n + ' · ' + H.a])), (RUN && RUN.hero) || '') + ' <button class="btn2" data-hero="charge" style="margin:2px">Recharge ability</button>')
    + row('Call-ins', '<button class="btn2" data-hero="frz" style="margin:2px">Flash freeze</button><button class="btn2" data-hero="brk" style="margin:2px">Freeze with icebreaker</button><button class="btn2" data-hero="bow" style="margin:2px">Longbow volley</button><button class="btn2" data-hero="lance" style="margin:2px">Sky lance</button><button class="btn2" data-hero="grant" style="margin:2px">Give me all three this wave</button>')
    + row('Turrets', '<button class="btn2" data-hero="tur" style="margin:2px">Unlock Frost tower, Sun lance and Great ballista this run</button> <span class="note">Then pick them in the turret lists above or in the Quartermaster.</span>');
}
function heroDevWire(e) {
  const s = e.querySelector('[data-dv="v4hero"]'); if (s) s.onchange = () => { if (!RUN) return; RUN.heroDone = 0; RUN.mod = Object.assign({}, RUN.mod); const keep = Object.assign({}, RUN.mod), pm = permMods(); for (const k of ['gunDmg', 'reload', 'turCost', 'turRate', 'supAll', 'coins', 'price', 'hp', 'landRed', 'wxGood', 'wxBad']) RUN.mod[k] = pm[k]; heroApply(s.value); bannerText(s.value ? HEROES[s.value].n : 'No hero', s.value ? HEROES[s.value].p : ''); };
  e.querySelectorAll('[data-hero]').forEach(b => b.onclick = () => { const k = b.dataset.hero; if (!RUN) return;
    if (k === 'charge') { HERO.ch = heroMax(); HERO.cd = 0; HERO.key = ''; return; }
    if (k === 'tur') { RUN.mod.frostTU = RUN.mod.laserTU = RUN.mod.ballTU = 1; bannerText('Wonders unlocked', 'Frost tower, Sun lance and Great ballista'); devPanel(); return; }
    if (GAME.state === 'paused' && typeof togglePause === 'function') togglePause(); if (GAME.state !== 'wave') { bannerText('Start a wave first', ''); return; }
    if (k === 'grant') { RUN.mod.supFrostU = RUN.mod.supBowU = RUN.mod.supLanceU = 1; RUN.supLeft = RUN.supLeft || {}; for (const q of ['frz', 'bow', 'lance']) RUN.supLeft[q] = 3; renderSupBar(); return; }
    let x = 0, z = 100, n = 0; for (const o of boats) if (!o.dead && o.state === 'go' && o.z < 200) { x += o.x; z += o.z; n++; } if (n) { x /= n; z = (z - 100) / n; } if (k === 'brk') { brkClear(); iceCast(x, z, true); return; } ARS_SUP[k](x, k === 'lance' ? z - 40 : z); });
}
Object.assign(window.REFORT, { HERO, HEROES, heroUse, heroApply, heroArms });
