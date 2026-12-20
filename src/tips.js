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
function tipShow(T) {
  let e = TIPS.el; if (!e) { e = TIPS.el = document.createElement('div'); e.id = 'tipCard'; e.style.cssText = 'position:fixed;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 96px);transform:translateX(-50%);z-index:58;width:min(440px,90vw);padding:11px 14px;border-radius:14px;border:2px solid #7ab8ff;background:rgba(14,24,38,.95);color:#fff;font:500 13px/1.45 system-ui;display:none'; e.addEventListener('pointerdown', v => v.stopPropagation()); e.addEventListener('click', v => v.stopPropagation()); document.body.appendChild(e); }
  const body = typeof T[2] === 'function' ? T[2]() : T[2];
  e.innerHTML = `<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px"><span style="font:700 11px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#7ab8ff;flex:1">New in 4.0 · ${T[1]}</span><button id="tipX" style="padding:3px 9px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;font:600 12px system-ui;cursor:pointer">Got it</button></div>${body}`;
  e.style.display = 'block'; e.querySelector('#tipX').onclick = () => { e.style.display = 'none'; TIPS.hide = 0; }; TIPS.hide = 11; TIPS.gap = 16;
  (save.tips || (save.tips = {}))[T[0]] = 1; persist();
}
function tipTick(dt) {
  if (TIPS.hide > 0 && (TIPS.hide -= dt) <= 0 && TIPS.el) TIPS.el.style.display = 'none';
  TIPS.gap -= dt; if ((TIPS.t -= dt) > 0) return; TIPS.t = .5; newsCheck();
  if (TIPS.gap > 0 || save.tipsOff) return; const seen = save.tips || {};
  for (const T of TIP_L) { if (seen[T[0]] || (!T[4] && !RUN)) continue; let ok = false; try { ok = T[3](); } catch (_) { } if (ok) { tipShow(T); return; } }
}
/* ---- What's new: once, the first time the menu is seen on 4.0 ---- */
function newsCheck() { if (TIPS.news || save.seen4 || GAME.state !== 'menu' || !v4On()) return; const m = document.querySelector('#menu'); if (!m || m.classList.contains('hide')) return; TIPS.news = 1; newsOpen(); }
function newsOpen() {
  const e = document.createElement('div'); e.id = 'news4'; e.style.cssText = 'position:fixed;inset:0;z-index:72;background:rgba(6,10,18,.84);display:flex;align-items:center;justify-content:center;padding:12px'; e.addEventListener('pointerdown', v => v.stopPropagation());
  const L = [['🍂', 'Four seasons', 'and a full day and night'], ['⛈️', 'Weather', 'seven events, forecast each wave'], ['🦑', 'The Kraken', 'a new call-in from the deep'], ['🎖️', 'Heroes', 'pick one for every run'], ['📦', 'Loot crates', 'click to claim'], ['🌳', 'A bigger skill tree', '434 skills, forks and masteries'], ['🏆', 'Achievements', 'twelve hide a cheat code'], ['📅', 'Daily challenge', 'and dares for the brave']];
  e.innerHTML = `<div style="width:min(560px,95vw);max-height:92vh;overflow:auto;background:#101a2b;border:1px solid rgba(255,255,255,.18);border-radius:18px;padding:20px;color:#fff;font:500 14px system-ui;text-align:center"><div style="font:700 12px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#ffd65a">Refort 4.0</div><h2 style="margin:2px 0 12px;font:700 28px Georgia,serif">What's new</h2><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;text-align:left;margin-bottom:14px">${L.map(x => `<div style="padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.05)"><span style="font-size:20px">${x[0]}</span> <b>${x[1]}</b><br><span style="opacity:.7;font-size:12px">${x[2]}</span></div>`).join('')}</div><p style="margin:0 0 12px;padding:8px 10px;border-radius:12px;background:rgba(255,214,90,.1);border:1px solid rgba(255,214,90,.4);font-size:13px"><b>Achievements only count from new runs on 4.0.</b> Nothing from earlier runs is carried into them.</p><button class="btn" id="n4Go">Let's go</button> <button class="btn2" id="n4Log">Read the update log</button></div>`;
  document.body.appendChild(e); const done = () => { save.seen4 = 1; persist(); e.remove(); };
  e.querySelector('#n4Go').onclick = done; e.querySelector('#n4Log').onclick = () => { done(); const b = document.querySelector('#mLog'); if (b) b.click(); };
}
Object.assign(window.REFORT, { TIPS, TIP_L, tipShow, tipTick, newsOpen });
