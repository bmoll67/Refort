/* ================= Full screen =================
   A button on the main menu and the pause menu. The whole page goes full screen, not just the canvas, so every panel comes with it. */
const FULL = { b: [], t: 0 };
const fullEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function fullLabel() { const t = fullEl() ? 'Exit full screen' : 'Full screen'; for (const b of FULL.b) { b.textContent = t; b.setAttribute('aria-pressed', !!fullEl()); } }
/* some places do not allow it: iPhones, and pages shown inside another site without permission */
function fullNo() { clearTimeout(FULL.t); for (const b of FULL.b) b.textContent = /iPhone|iPod/.test(navigator.userAgent) ? 'Not available on iPhone' : 'Not available here'; FULL.t = setTimeout(fullLabel, 2600); }
function fullToggle() {
  const d = document, r = d.documentElement;
  try {
    if (fullEl()) { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(() => { }); return; }
    const f = r.requestFullscreen || r.webkitRequestFullscreen; if (!f || (d.fullscreenEnabled === false && !d.webkitFullscreenEnabled)) { fullNo(); return; }
    const p = f.call(r, { navigationUI: 'hide' }); if (p && p.then) p.then(() => { fullLabel(); /* where the browser allows it, Esc still pauses the game and holding it leaves full screen */ try { const k = navigator.keyboard; if (k && k.lock) k.lock(['Escape']).catch(() => { }); } catch (_) { } }, fullNo);
  } catch (_) { fullNo(); }
}
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(e, () => { clearTimeout(FULL.t); fullLabel(); if (!fullEl()) try { navigator.keyboard.unlock(); } catch (_) { } resize(); setTimeout(resize, 250); });
for (const [id, at] of [['mFull', '#mSet'], ['pFull', '#pSet']]) { const a = $(at); if (!a) continue; const b = document.createElement('button'); b.className = 'btn2'; b.id = id; b.onclick = e => { e.stopPropagation(); AU.init(); AU.ui(); fullToggle(); }; a.after(b); FULL.b.push(b); }
fullLabel();
Object.assign(window.REFORT, { FULL, fullToggle });
