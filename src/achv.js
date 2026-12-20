/* ================= V4 (dev only until V4_LIVE): achievements =================
   Lifetime goals, kept with the save. Twelve of them each unlock one cheat code, and the page says which goal hides a code. */
var ACH = { t: 0, w: 0, wx: '', kr: 0, gold: 0, el: null };
const ACH_L = [
  /* id, name, what to do, progress fn -> [have, need], cheat it unlocks */
  ['gulls', 'Bird scarer', 'Down 50 seagulls', a => [Math.max(0, (SESSION.gull | 0) - (a.g0 | 0)), 50], 'shitgull'],
  ['w30', 'Thirty not out', 'Survive wave 30', a => [a.best | 0, 30], 'giants'],
  ['wx', 'Storm chaser', 'Fight through all 7 kinds of weather', a => [Object.keys(a.wx || {}).length, 7], 'discosea'],
  ['clean', 'Not on my beach', 'Finish 10 waves with no boat reaching the shore', a => [a.clean | 0, 10], 'rubberduck'],
  ['crates', 'Treasure hunter', 'Claim 25 loot crates', a => [a.crates | 0, 25], 'confetti'],
  ['boss', 'Giant slayer', 'Sink 50 bosses', a => [a.boss | 0, 50], 'tophat'],
  ['krak', 'Release the Kraken', 'Call the Kraken 5 times', a => [a.krak | 0, 5], 'gullarmy'],
  ['burn', 'Bonfire of the dinghies', 'Sink 100 boats while they are on fire', a => [a.burn | 0, 100], 'fireworks'],
  ['year', 'A year on the cliffs', 'Finish a wave in spring, summer, autumn and winter', a => [Object.keys(a.sea || {}).length, 4], 'sheeprain'],
  ['night', 'Night watch', 'Finish 10 waves fought after dark. Some daily challenges are fought at night', a => [a.night | 0, 10], 'midnight'],
  ['salt', 'Old salt', 'Sink 2,000 boats', a => [a.sunk | 0, 2000], 'bigwaves'],
  ['heroes', 'Full muster', 'Finish a wave with every hero', a => [Object.keys(a.hero || {}).length, typeof HEROES !== 'undefined' ? Object.keys(HEROES).length : 6], 'tinyboats'],
  ['first', 'First blood', 'Sink 100 boats', a => [a.sunk | 0, 100]],
  ['w10', 'Holding the line', 'Survive wave 10', a => [a.best | 0, 10]],
  ['w20', 'Thin white line', 'Survive wave 20', a => [a.best | 0, 20]],
  ['w40', 'They shall not pass', 'Survive wave 40', a => [a.best | 0, 40]],
  ['gold', 'Gold rush', 'Sink 10 golden dinghies', a => [a.gold | 0, 10]],
  ['ice', 'Ice breaker', 'Sink 50 boats while they are frozen or chilled', a => [a.ice | 0, 50]],
  ['steam', 'Kettle\'s on', 'Set off 20 steam bursts', a => [a.steam | 0, 20]],
  ['tree', 'Scholar', 'Own 100 skills at once', () => [save.owned.length, 100]],
  ['tree2', 'Professor', 'Own 250 skills at once', () => [save.owned.length, 250]],
  ['mast', 'Past master', 'Take any mastery to level 5', () => [Math.max(0, ...Object.values(save.rep || {})), 5]],
  ['waves', 'Regular', 'Finish 100 waves', a => [a.waves | 0, 100]],
  ['seals', 'Friend of the sea', 'Finish 25 waves in a row without harming a seal, whale or dolphin', a => [a.kind | 0, 25]],
];
const ACH_BY_CHEAT = {}; for (const a of ACH_L) if (a[4]) ACH_BY_CHEAT[a[4]] = a;
function achS() { if (!save.ac) save.ac = { g0: (typeof SESSION !== 'undefined' && SESSION.gull) | 0 }; /* achievements count from 4.0 onwards: seagulls downed before it are the starting line */ return save.ac; }
function achHas(id) { return !!(save.ach && save.ach[id]); }
function achEv(k, n) { if (!v4On()) return; const a = achS(); a[k] = (a[k] | 0) + (n || 1); ACH.dirty = 1; }
function achSet(k, v) { if (!v4On() || !v) return; const a = achS(), o = a[k] || (a[k] = {}); if (!o[v]) { o[v] = 1; ACH.dirty = 1; } }
function achSunk(b) { achEv('sunk'); if (b.T.boss) achEv('boss'); if (b.burnT > 0) achEv('burn'); if (b.frzT > 0 || b.chillT > 0) achEv('ice'); }
function achCheck() {
  const a = achS(), got = save.ach || (save.ach = {}); let n = 0;
  for (const A of ACH_L) { if (got[A[0]]) continue; const p = A[3](a); if (p[0] >= p[1]) { got[A[0]] = Date.now(); n++; achToast(A); } }
  if (n || ACH.dirty) { ACH.dirty = 0; persist(); }
}
function achToast(A) {
  const c = A[4] && typeof CHEATS !== 'undefined' ? CHEATS.find(x => x[0] === A[4]) : null;
  let e = ACH.toast; if (!e) { e = ACH.toast = document.createElement('div'); e.style.cssText = 'position:fixed;left:50%;top:86px;transform:translateX(-50%);z-index:60;padding:10px 16px;border-radius:14px;border:2px solid #ffd65a;background:rgba(14,24,38,.95);color:#fff;font:600 13px system-ui;text-align:center;pointer-events:none;transition:opacity .4s;opacity:0;max-width:86vw'; document.body.appendChild(e); }
  e.innerHTML = `<div style="font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#ffd65a">🏆 Achievement</div><div style="font-size:16px;margin:2px 0">${A[1]}</div><div style="opacity:.8">${A[2]}${c ? ` · cheat code unlocked: <b style="color:#8fe08a">${c[0]}</b>` : ''}</div>`;
  e.style.opacity = 1; clearTimeout(ACH.tt); ACH.tt = setTimeout(() => { e.style.opacity = 0; }, 5200); try { AU.tone(660, 990, .18, .1, 'triangle'); setTimeout(() => AU.tone(990, 1320, .25, .1, 'triangle'), 160); } catch (_) { }
}
/* twice a second: notice a finished wave, the weather, the Kraken and golden dinghies without needing a hook in each of them */
function achTick(dt) {
  if ((ACH.t -= dt) > 0) return; ACH.t = .5; achMenu(); if (!RUN) return;
  const st = GAME.state;
  if (st === 'wave') { if (ACH.w !== RUN.wave) { ACH.w = RUN.wave; ACH.night = 0; ACH.hurt = (SESSION.seal | 0) + (SESSION.whale | 0); } if (typeof isNight === 'function' && isNight()) ACH.night = 1;
    if (typeof WX !== 'undefined' && WX && WX.k) achSet('wx', WX.k);
    const kn = typeof KRAK !== 'undefined' && KRAK.list ? KRAK.list.length : 0; if (kn > ACH.kr) achEv('krak'); ACH.kr = kn;
    const g = RUN.goldKills | 0; if (g > ACH.gold) achEv('gold', g - ACH.gold); ACH.gold = g; }
  else if (ACH.w && (st === 'report' || st === 'cleared' || st === 'boons' || st === 'shop' || st === 'build') && RUN.hp > 0) { const a = achS();
    achEv('waves'); a.best = Math.max(a.best | 0, RUN.wave); if (!(RUN.wLanded | 0)) achEv('clean'); if (ACH.night) achEv('night'); if (RUN.hero) achSet('hero', RUN.hero); if (typeof SEASON !== 'undefined' && SEASON.k && SEASON.k !== 'base') achSet('sea', SEASON.k);
    a.kind = (SESSION.seal | 0) + (SESSION.whale | 0) > ACH.hurt ? 0 : (a.kind | 0) + 1; ACH.w = 0; }
  else if (st === 'over' || st === 'menu') { ACH.w = 0; ACH.gold = 0; ACH.kr = 0; }
  if (ACH.gold > (RUN.goldKills | 0)) ACH.gold = RUN.goldKills | 0;
  achCheck();
}
/* ---- the page ---- */
function achMenu() {
  if (ACH.btn || !v4On()) return; const at = document.querySelector('#mLog'); if (!at) return;
  const b = ACH.btn = document.createElement('button'); b.className = 'btn2'; b.id = 'mAch'; b.textContent = 'Achievements'; at.parentNode.insertBefore(b, at); b.onclick = () => { try { AU.init(); AU.ui(); } catch (_) { } achOpen(); };
}
function achOpen() {
  achCheck(); let e = ACH.el;
  if (!e) { e = ACH.el = document.createElement('div'); e.id = 'achOv'; e.style.cssText = 'position:fixed;inset:0;z-index:70;background:rgba(6,10,18,.82);display:flex;align-items:center;justify-content:center;padding:12px'; e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', v => { if (v.target === e) e.style.display = 'none'; }); document.body.appendChild(e); }
  const a = achS(), got = save.ach || {}, n = ACH_L.filter(A => got[A[0]]).length;
  let h = `<div style="width:min(720px,96vw);max-height:92vh;overflow:auto;background:#101a2b;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:16px 18px;color:#fff;font:500 13px system-ui"><div style="display:flex;align-items:center;gap:10px;margin-bottom:4px"><h2 style="margin:0;font:700 22px Georgia,serif;flex:1">Achievements</h2><b style="color:#ffd65a">${n} of ${ACH_L.length}</b><button id="achX" class="btn2" style="margin:0">Close</button></div><p style="margin:0 0 10px;opacity:.75">Twelve of these each hide a cheat code. Earn one and its code is yours to type in under Settings, Cheats. Achievements count from runs played on 4.0 onwards.</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px">`;
  for (const A of ACH_L) { const p = A[3](a), done = !!got[A[0]], f = Math.min(1, p[0] / p[1]), c = A[4] && typeof CHEATS !== 'undefined' ? CHEATS.find(x => x[0] === A[4]) : null;
    h += `<div style="padding:9px 11px;border-radius:12px;border:1px solid ${done ? '#ffd65a' : 'rgba(255,255,255,.14)'};background:${done ? 'rgba(255,214,90,.08)' : 'rgba(255,255,255,.03)'}"><div style="display:flex;gap:8px;align-items:baseline"><b style="flex:1;font-size:14px">${done ? '🏆 ' : ''}${A[1]}</b><span style="opacity:.7;font-weight:600">${Math.min(p[0], p[1]).toLocaleString()} / ${p[1].toLocaleString()}</span></div><div style="opacity:.8;margin:2px 0 6px">${A[2]}</div><div style="height:6px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden"><i style="display:block;height:100%;width:${(f * 100).toFixed(1)}%;background:${done ? '#ffd65a' : '#7ab8ff'}"></i></div>${c ? `<div style="margin-top:6px;font-weight:600;color:${done ? '#8fe08a' : '#b98aff'}">${done ? `Cheat code: ${c[0]} (${c[1]})` : '🔒 Hides a cheat code'}</div>` : ''}</div>`; }
  e.innerHTML = h + '</div></div>'; e.style.display = 'flex'; e.querySelector('#achX').onclick = () => { e.style.display = 'none'; };
}
Object.assign(window.REFORT, { ACH, ACH_L, achEv, achSet, achCheck, achOpen, achHas, achTick });
