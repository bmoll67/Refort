/* ================= V4 (dev only until V4_LIVE): first-time tips and the "What's new" splash ================= */
var TIPS = { t: 2, gap: 0, el: null, hide: 0 };
const TIP_L = [
  ['season', 'Seasons', 'The coast now moves through spring, summer, autumn and winter, three waves each. Every season has its own weather, and winter brings icebergs that block shots.', () => GAME.state === 'wave' && RUN.wave >= 1],
  ['hero', 'Your hero', () => `Your hero's ability is the button on the left${MOBILE ? '' : ' (key H)'}. It recharges over time, so use it when the sea is busiest.`, () => GAME.state === 'wave' && !!RUN.hero],
  ['wx', 'Weather', 'One weather event arrives each wave, and you are warned as the wave starts. Some help you and some help the boats.', () => GAME.state === 'wave' && typeof WX !== 'undefined' && !!WX.k],
  ['crate', 'Loot crates', () => `${MOBILE ? 'Tap' : 'Click'} a floating crate to claim it before it sinks. Your guns cannot open it, and a ${MOBILE ? 'tap' : 'click'} on a crate does not fire.`, () => typeof DROPS !== 'undefined' && DROPS.list.length > 0],
  ['cond', 'Conditions', 'The badges over a boat show what it is suffering: 🔥 burning, ❄️ chilled, 🧊 frozen, 💧 soaked, ⚡ shocked, 🎯 marked. Skills in the Alchemy slice make them react with each other.', () => GAME.state === 'wave' && boats.some(b => b._ciK)],
  ['sboss', 'Season boss', 'The last wave of each season brings a boss with a trick of her own. Sink her for 3 skill points.', () => boats.some(b => b.sb)],
  ['dare', 'Dares', 'Feeling brave? Pick a dare on the wave report to make the next wave harder. Survive it and you keep the skill points.', () => GAME.state === 'report' && RUN.wave >= 2],
  ['tree', 'Finding your way round the tree', 'Search for a skill by name, and press Can afford to light up what you can buy now. The tree can be reset between waves.', () => { const t = document.querySelector('#tree'); return !!t && !t.classList.contains('hide'); }, 1],
];
/* shows e for `hold` seconds, then lets it fade over `out` seconds and calls done. Pointing at it or touching it brings it back and starts the wait again */
function fadeAway(e, hold, out, done) {
  let t = 0, over = false, last = performance.now(), end = false; e.style.transition = 'none'; e.style.opacity = 1;
  const fin = () => { if (end) return; end = true; clearInterval(iv); e.style.opacity = ''; e.removeEventListener('pointerenter', on); e.removeEventListener('pointerleave', off); done(); };
  const on = () => { over = true; t = 0; }, off = () => { over = false; }; e.addEventListener('pointerenter', on); e.addEventListener('pointerleave', off);
  const iv = setInterval(() => { const n = performance.now(); if (!over && !document.hidden) t += Math.min(1, (n - last) / 1000); last = n; const k = clamp((t - hold) / out, 0, 1); e.style.opacity = 1 - k * k; if (k >= 1) fin(); }, 50);
  return { close: k => { if (end) return; t = Math.max(t, hold + out * (k || .75)); over = false; e.removeEventListener('pointerenter', on); } };
}
function tipShow(T) {
  let e = TIPS.el; if (!e) { e = TIPS.el = document.createElement('div'); e.id = 'tipCard'; e.style.cssText = 'position:fixed;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 96px);transform:translateX(-50%);z-index:58;width:min(440px,90vw);padding:11px 14px;border-radius:14px;border:2px solid #7ab8ff;background:rgba(14,24,38,.95);color:#fff;font:500 13px/1.45 system-ui;display:none'; e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', v => v.stopPropagation()); document.body.appendChild(e); }
  const body = typeof T[2] === 'function' ? T[2]() : T[2];
  e.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px"><span style="font:700 11px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#7ab8ff;flex:1">${save.fresh ? 'Tip' : 'New in 4.0'} · ${T[1]}</span><button id="tipX" style="padding:3px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:600 12px system-ui;cursor:pointer">Got it</button></div>${body}`;
  e.style.display = 'block'; TIPS.fade = fadeAway(e, 8, 4, () => { e.style.display = 'none'; TIPS.fade = null; }); e.querySelector('#tipX').onclick = () => TIPS.fade && TIPS.fade.close(); TIPS.gap = 18;
  (save.tips || (save.tips = {}))[T[0]] = 1; persist();
}
function tipTick(dt) {
  TIPS.gap -= dt; if ((TIPS.t -= dt) > 0) return; TIPS.t = .5; newsCheck();
  if (TIPS.gap > 0 || save.tipsOff || TIPS.fade || (typeof GD !== 'undefined' && GD.on)) return; /* the guide comes first */ const seen = save.tips || {};
  for (const T of TIP_L) { if (seen[T[0]] || (!T[4] && !RUN)) continue; let ok = false; try { ok = T[3](); } catch (_) { } if (ok) { tipShow(T); return; } }
}
/* ---- What's new: once, the first time the menu is seen on 4.0. It sits beside the menu, blocks nothing, and fades away by itself ---- */
function newsCheck() { if (TIPS.news || save.seen4 || GAME.state !== 'menu' || !v4On()) return; const m = document.querySelector('#menu'); if (!m || m.classList.contains('hide')) return; TIPS.news = 1; newsOpen(); }
function newsOpen() {
  const old = document.querySelector('#news4'); if (old) old.remove(); const e = document.createElement('div'), small = innerWidth < 900; e.id = 'news4';
  e.style.cssText = 'position:fixed;z-index:60;box-sizing:border-box;background:rgba(16,26,43,.96);border:1px solid rgba(255,255,255,.18);border-radius:18px;color:#fff;font:500 14px system-ui;box-shadow:0 12px 40px rgba(0,0,0,.45);' + (small ? 'left:10px;right:10px;bottom:max(10px,env(safe-area-inset-bottom));padding:12px' : 'right:28px;top:50%;transform:translateY(-50%);width:min(400px,calc(100vw - 500px));min-width:300px;max-height:92vh;overflow:auto;padding:18px');
  for (const ev of ['pointerdown', 'click']) e.addEventListener(ev, v => v.stopPropagation());
  const L = [['🍂', 'Four seasons', 'and a full day and night'], ['⛈️', 'Weather', 'seven events, forecast each wave'], ['🦑', 'The Kraken', 'a new call-in from the deep'], ['🎖️', 'Heroes', 'pick one for every run'], ['📦', 'Loot crates', `${MOBILE ? 'tap' : 'click'} to claim`], ['🌳', 'A bigger skill tree', '434 skills, forks and masteries'], ['🏆', 'Achievements', 'twelve hide a cheat code'], ['📅', 'Daily challenge', 'and dares for the brave']];
  e.innerHTML = `<div style="font:700 11px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#ffd65a">Refort 4.0</div><h2 style="margin:0 0 ${small ? 6 : 10}px;font:700 ${small ? 20 : 25}px Georgia,serif">What's new</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:${small ? 4 : 7}px;margin-bottom:10px">${L.map(x => `<div style="padding:${small ? '4px 8px' : '7px 9px'};border-radius:11px;background:rgba(255,255,255,.05);${small ? 'font-size:13px' : ''}"><span style="font-size:${small ? 15 : 18}px">${x[0]}</span> <b>${x[1]}</b>${small ? '' : `<br><span style="opacity:.7;font-size:12px">${x[2]}</span>`}</div>`).join('')}</div>${save.runs ? '<p style="margin:0 0 10px;font-size:12px;opacity:.85"><b>Achievements only count from new runs on 4.0.</b></p>' : ''}<div style="display:flex;gap:8px;align-items:center"><button class="btn" id="n4Go" style="min-height:38px;padding:6px 18px">Got it</button> <button class="btn2" id="n4Log" style="min-height:38px;padding:6px 14px">Read the update log</button></div>`;
  document.body.appendChild(e); let F = null; const seen = () => { save.seen4 = 1; persist(); };
  F = fadeAway(e, small ? 9 : 12, 5, () => { e.remove(); clearInterval(w); seen(); }); const w = setInterval(() => { if (GAME.state !== 'menu') F.close(.92); }, 300); // it leaves with the menu
  e.querySelector('#n4Go').onclick = () => { AU.ui(); F.close(); }; e.querySelector('#n4Log').onclick = () => { F.close(); const b = document.querySelector('#mLog'); if (b) b.click(); };
}
Object.assign(window.REFORT, { TIPS, TIP_L, tipShow, tipTick, newsOpen });
