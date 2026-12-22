/* ================= The guide: a first game, step by step =================
   Shown once to a brand new player, and again whenever "How to play" is pressed on the menu. It never takes over: a card and a ring are
   laid over the real game, clicks go through to what is underneath, and each step moves on when the player does the thing it describes.
   A step is shown when its when() is true and the steps before it are done; steps that belong to a screen the player skips simply wait
   until that screen is next opened. */
const GD = { on: false, done: {}, cur: null, t: 0, gap: 0, shots: 0, card: null, ring: null, last: 0, c0: 0, n0: 0, replay: false };
const gdQ = s => { const e = typeof s === 'function' ? s() : s ? document.querySelector(s) : null; if (!e) return null; const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 ? e : null; };
const gdSt = s => () => GAME.state === s, gdKey = () => !GAME.touch && !MOBILE, gdClick = () => gdKey() ? 'Click' : 'Tap', gdClk = () => gdKey() ? 'click' : 'tap';
/* the skill the tree step points at: more damage for the main gun if it can be bought, or else whatever can be and is on screen */
function gdNode() {
  let best = null, bd = 1e9; for (const g of document.querySelectorAll('#tsvg .nd.buy')) { const r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 40 || x > innerWidth - 40 || y < 130 || y > innerHeight - 40) continue; const p = document.querySelector('#tinfo'), q = p && p.getBoundingClientRect(); if (q && x < q.right + 10 && y > q.top - 10) continue; const d = g.dataset.id === '0s0' ? -1 : Math.hypot(x - innerWidth / 2, y - innerHeight / 2); if (d < bd) { bd = d; best = g; } }
  return best;
}
const gdBuy = k => () => [...document.querySelectorAll('#shopBody .buy:not([disabled])')].find(b => !k || b.dataset.a.startsWith(k)) || null;
/* k: name, p: part of the game (for the heading and the dots), when, at: what to ring, tx: words, ok: button that moves on (none = the player has to do it),
   did: true once it has been done, sec: moves on by itself after this long, near: place the card beside this instead of the ringed thing, dim: darken the rest a little */
const GD_P = ['Welcome', 'Your hero', 'Your gun', 'First wave', 'The report', 'Skill tree', 'Perks', 'Quartermaster', 'Back to it'];
const GD_L = [
  { k: 'menu', p: 0, when: () => GAME.state === 'menu' && !document.querySelector('#menu').classList.contains('hide') && !(document.querySelector('#news4') && innerWidth < 900), at: '#mPlay', dim: 1, tx: () => `<b>Welcome to Refort.</b> Boats are heading for your beach, and it is your job to hold the cliffs. Press <b>${esc6(document.querySelector('#mPlay').textContent)}</b> and this guide will walk you through your first wave.` },
  { k: 'hero', p: 1, when: gdSt('arms'), at: '#heroWrap', dim: 1, ok: 'Next', tx: () => `<b>Pick a hero.</b> Each one gives you a bonus for the whole run and a special ability to use in every wave. The Master Gunner is a good first choice.`, did: () => GD.heroHit },
  { k: 'gun', p: 2, when: gdSt('arms'), at: '#armCards .arm', dim: 1, tx: () => `<b>Now choose your main gun.</b> This is the one you aim and fire yourself. The <b>Field gun</b> is the easiest to learn. ${gdClick()} it to take it.` },
  { k: 'help', p: 2, when: gdSt('help'), at: '#helpGo', dim: 1, bare: 1, tx: () => `These are the controls. When you are ready, start your first wave.` },
  { k: 'fire', p: 3, when: gdSt('wave'), tx: () => GAME.touch ? `<b>Fire at the boats.</b> Tap the sea where you want to hit, or steer with the joystick and hold FIRE. Aim a little ahead of a moving boat.` : `<b>Fire at the boats.</b> Click the sea to shoot, or hold the button to keep firing. Aim a little ahead of a moving boat.`, did: () => GD.shots >= 3 && GD.t > 4 },
  { k: 'time', p: 3, when: gdSt('wave'), at: '#hTimer', sec: 8, ok: 'Got it', tx: () => `<b>Hold out until this reaches zero.</b> Sink every boat and the wave ends early. Let none reach the beach and you earn extra skill points.` },
  { k: 'hp', p: 3, when: gdSt('wave'), at: '#hpWrap', sec: 8, ok: 'Got it', tx: () => `<b>This is your Englishness.</b> Every boat that lands takes some away. If it runs out, the run is over.` },
  { k: 'abil', p: 3, when: () => GAME.state === 'wave' && !!gdQ('#heroBtn'), at: '#heroBtn', sec: 12, ok: 'Got it', tx: () => `<b>Your hero's ability is ready.</b> ${GAME.touch ? 'Tap it' : 'Press H, or click it,'} when the sea gets busy. It recharges over time.`, did: () => HERO.ch < 1 && GD.t > .5 },
  { k: 'coin', p: 3, when: () => GAME.state === 'wave' && (RUN.wSunk | 0) > 0, at: '#hCoins', sec: 7, ok: 'Got it', tx: () => `<b>Sinking boats earns coins.</b> You will spend them between waves.` },
  { k: 'over', p: 4, when: () => GAME.state === 'over' && !document.querySelector('#over').classList.contains('hide'), at: '#ovStats', ok: 'Got it', dim: 1, tx: () => `<b>The cliffs fell, but nothing is wasted.</b> You keep your skill points for good. Spend them in the skill tree, then try again a little stronger.` },
  { k: 'rep', p: 4, when: gdSt('report'), at: '#rStats', ok: 'Next', dim: 1, tx: () => `<b>You held the wave!</b> The report shows what you sank, what got through and what you earned.` },
  { k: 'rgo', p: 4, when: gdSt('report'), at: '#rGo', dim: 1, tx: () => save.points > 0 ? `You have <b>${save.points} skill point${save.points === 1 ? '' : 's'}</b> to spend. Open the skill tree.` : `<b>Next stop, the skill tree.</b> You have no points to spend yet, but this is where they go.` },
  { k: 'node', p: 5, when: () => GAME.state === 'tree' && !document.querySelector('#tBuy') && !!gdNode(), at: gdNode, tx: () => `<b>Skills are permanent.</b> They stay with you in every run. ${gdClick()} this one to see what it does.`, did: () => save.owned.length > GD.n0 },
  { k: 'buy', p: 5, when: () => GAME.state === 'tree' && !!gdQ('#tBuy'), at: '#tBuy', near: '#tpop', tx: () => `Happy with it? Unlock it. Skills further along a branch open up once you own the one before.`, did: () => save.owned.length > GD.n0 },
  { k: 'cont', p: 5, when: () => GAME.state === 'tree' && TV.from !== 'menu', at: '#tPlay', tx: () => `${save.owned.length > GD.n0 ? '<b>Unlocked!</b> ' : ''}Spend any points you have left, or save them for later. Then carry on from here.` },
  { k: 'perk', p: 6, when: gdSt('boon'), at: '#boonCards', ok: 'Got it', dim: 1, tx: () => `<b>Choose a free perk.</b> You get one after every wave. Perks only last for this run, so pick whatever helps now.` },
  { k: 'shop', p: 7, when: gdSt('shop'), at: '#shop .shCoins', near: '#shop', ok: 'Next', tx: () => `<b>This is the Quartermaster.</b> Spend your coins here between waves on the fort, your gun, turrets and repairs. Coins only last for this run, so there is no need to hoard them.` },
  { k: 'fort', p: 7, when: () => GAME.state === 'shop' && !!gdBuy()(), at: () => gdBuy('tier')() || gdBuy('tnew')() || gdBuy()(), near: '#shop', ok: 'Not now', tx: () => gdBuy('tier')() ? `<b>Build up your fort first.</b> ${esc6(TIERS[RUN.tier + 1].name)} gives you more Englishness and a place for a turret.` : gdBuy('tnew')() ? `<b>Add a turret.</b> It aims and fires on its own.` : `Buy something useful. The buttons that are lit are the ones you can afford.`, did: () => RUN.coins < GD.c0 },
  { k: 'tur', p: 7, when: () => GAME.state === 'shop' && !!gdBuy('tnew')(), at: gdBuy('tnew'), near: '#shop', ok: 'Not now', tx: () => `<b>You have an empty turret slot.</b> Turrets aim and fire on their own. Pick one you can afford.`, did: () => RUN.coins < GD.c0 },
  { k: 'go', p: 7, when: gdSt('shop'), at: '#goBtn', near: '#shop', tx: () => `Anything you do not spend carries over to the next wave. When you are ready, go back out there.` },
  { k: 'end', p: 8, when: () => GAME.state === 'wave' && RUN.wave > 1 && !!GD.done.go, sec: 9, ok: 'Finish', tx: () => `<b>That is all there is to it.</b> Hold the wave, spend your points, visit the Quartermaster and go again. You can replay this from <b>How to play</b> on the menu. Good luck!` },
];
function esc6(s) { return String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }
function gdBuild() {
  if (GD.card) return; const st = document.createElement('style');
  st.textContent = `#gdRing{position:fixed;z-index:70;border-radius:14px;border:3px solid var(--gold);pointer-events:none;opacity:0;transition:left .35s cubic-bezier(.2,.8,.2,1),top .35s cubic-bezier(.2,.8,.2,1),width .35s cubic-bezier(.2,.8,.2,1),height .35s cubic-bezier(.2,.8,.2,1),opacity .35s;box-shadow:0 0 0 0 rgba(242,193,78,.5),0 0 18px rgba(242,193,78,.55)}#gdRing.on{opacity:1;animation:gdP 1.5s infinite}#gdRing.dim{outline:200vmax solid rgba(4,8,16,.38)}#gdRing.jump{transition:opacity .35s}
@keyframes gdP{0%{box-shadow:0 0 0 0 rgba(242,193,78,.55),0 0 18px rgba(242,193,78,.5)}70%{box-shadow:0 0 0 13px rgba(242,193,78,0),0 0 18px rgba(242,193,78,.5)}100%{box-shadow:0 0 0 0 rgba(242,193,78,0),0 0 18px rgba(242,193,78,.5)}}
#gdCard{position:fixed;z-index:71;width:min(320px,calc(100vw - 24px));box-sizing:border-box;padding:12px 14px;border-radius:14px;background:rgba(12,22,38,.96);border:2px solid var(--gold);color:var(--ink);font:500 14px/1.45 system-ui;pointer-events:none;visibility:hidden;opacity:0;transform:translateY(8px);transition:opacity .35s,transform .35s,visibility .35s;box-shadow:0 10px 30px rgba(0,0,0,.45)}#gdCard.on{opacity:1;transform:none;visibility:visible;pointer-events:auto}#gdCard.bare{visibility:hidden}
#gdCard .gh{display:flex;align-items:center;gap:8px;margin-bottom:5px;font:700 11px system-ui;letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}#gdCard .gh span{flex:1}#gdCard .gd{display:flex;gap:4px}#gdCard .gd i{width:6px;height:6px;border-radius:50%;background:rgba(255,255,255,.22)}#gdCard .gd i.on{background:var(--gold)}
#gdCard .ga{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px}#gdCard button{pointer-events:auto;cursor:pointer;font:600 13px system-ui;min-height:34px;border-radius:9px;touch-action:manipulation}#gdCard:not(.on) button{pointer-events:none}#gdCard .gs{background:none;border:0;color:var(--ink);opacity:.65;padding:4px 6px 4px 0;text-decoration:underline;text-underline-offset:3px}#gdCard .go{background:var(--gold);border:0;color:#2a1d04;font-weight:800;padding:5px 16px}
#gdCard .gp{position:absolute;width:14px;height:14px;background:rgb(12,22,38);border:solid var(--gold);border-width:2px 0 0 2px}#gdCard .gb{position:absolute;left:0;bottom:0;height:3px;border-radius:0 0 0 12px;background:var(--gold);opacity:.7}
@media (prefers-reduced-motion:reduce){#gdRing,#gdCard{transition:opacity .2s}#gdRing.on{animation:none}}`;
  document.head.appendChild(st);
  GD.ring = document.createElement('div'); GD.ring.id = 'gdRing'; GD.card = document.createElement('div'); GD.card.id = 'gdCard'; GD.card.setAttribute('role', 'status'); document.body.append(GD.ring, GD.card);
  const c = e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); AU.ui(); if (b.className === 'gs') gdStop(); else if (GD.cur) gdDone(GD.cur); };
  GD.card.addEventListener('click', c); for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'touchstart']) GD.card.addEventListener(ev, e => e.stopPropagation());
}
function gdDone(S) { GD.done[S.k] = 1; if (GD.cur === S) { GD.cur = null; GD.gap = .4; GD.card.classList.remove('on'); GD.ring.classList.remove('on'); } if (S.k === 'end') gdStop(); }
function gdStart(replay) { gdBuild(); Object.assign(GD, { on: true, done: {}, cur: null, t: 0, gap: .5, shots: 0, heroHit: 0, last: performance.now(), replay: !!replay, w0: 0, n0: save.owned.length }); }
/* over, or skipped: it is not offered again by itself, and the 4.0 tips it has already covered are not repeated */
function gdStop() { GD.on = false; GD.cur = null; if (GD.card) { GD.card.classList.remove('on'); GD.ring.classList.remove('on'); } save.guide = 1; Object.assign(save.tips || (save.tips = {}), { hero: 1, tree: 1 }); persist(); }
function gdSee(e) {
  GD.el = e;
  if (e && e.scrollIntoView && !e.closest('svg') && !e.closest('#hud')) { const r = e.getBoundingClientRect(), b = e.closest('#shop'); if (r.top < (b ? 90 : 10) || r.bottom > innerHeight - (b ? 90 : 10)) e.scrollIntoView({ block: 'center', behavior: 'auto' }); }
}
function gdShow(S) {
  GD.cur = S; GD.t = 0; GD.c0 = RUN ? RUN.coins : 0; GD.html = ''; const e = gdQ(S.at); /* a target further down a scrolling screen is brought into view first */
  gdSee(e);
  GD.ring.classList.add('jump'); gdPlace(); void GD.ring.offsetWidth; GD.ring.classList.remove('jump'); GD.card.classList.add('on'); GD.ring.classList.toggle('dim', !!S.dim);
}
function gdPlace() {
  const S = GD.cur, C = GD.card, e = gdQ(S.at), W = innerWidth, H = innerHeight;
  const html = `<div class="gh"><span>${GD_P[S.p]}</span><div class="gd">${GD_P.map((_, i) => `<i class="${i <= S.p ? 'on' : ''}"></i>`).join('')}</div></div><div>${S.tx()}</div><div class="ga"><button class="gs">Skip the guide</button>${S.ok ? `<button class="go">${S.ok}</button>` : ''}</div>${S.sec ? '<div class="gb"></div>' : ''}<div class="gp"></div>`;
  if (html !== GD.html) { GD.html = html; C.innerHTML = html; } const bar = C.querySelector('.gb'); if (bar) bar.style.width = clamp(1 - GD.t / S.sec, 0, 1) * 100 + '%';
  const w = C.offsetWidth, h = C.offsetHeight, P = C.querySelector('.gp'); C.classList.toggle('bare', !!S.bare && W < 700);
  if (e && e !== GD.el) gdSee(e); /* the shop redraws itself after every purchase */
  let hid = !e; if (e && e.closest('#shopBody')) { const v = document.querySelector('#shopBody').getBoundingClientRect(), q = e.getBoundingClientRect(), y = q.top + q.height / 2; hid = y < v.top || y > v.bottom || document.elementFromPoint(q.left + q.width / 2, y) !== e && !e.contains(document.elementFromPoint(q.left + q.width / 2, y)); } GD.ring.classList.toggle('on', !hid);
  if (!e) { P.style.display = 'none'; C.style.left = (W - w) / 2 + 'px'; C.style.top = (GAME.touch || W < 700 ? Math.min(150, H * .3) : H - h - 84) + 'px'; return; }
  const r = e.getBoundingClientRect(), pad = 6, R = GD.ring.style; R.left = r.left - pad + 'px'; R.top = r.top - pad + 'px'; R.width = r.width + pad * 2 + 'px'; R.height = r.height + pad * 2 + 'px';
  /* beside the target where there is room: right, left, below, above. If there is none, over the emptier end of the screen */
  const n = gdQ(S.near) || e, q = n.getBoundingClientRect(), g = 20, cx = r.left + r.width / 2, cy = r.top + r.height / 2, fx = v => clamp(v, 12, W - w - 12), fy = v => clamp(v, 12, H - h - 12); let x, y, side;
  const fit = { r: q.right + g + w < W - 8, l: q.left - g - w > 8, b: q.bottom + g + h < H - 8, t: q.top - g - h > 8 }, wide = r.width > W * .5; side = (wide ? ['b', 't', 'r', 'l'] : ['r', 'l', 'b', 't']).find(k => fit[k]);
  if (side === 'r') { x = q.right + g; y = fy(cy - h / 2); } else if (side === 'l') { x = q.left - g - w; y = fy(cy - h / 2); } else if (side === 'b') { x = fx(cx - w / 2); y = q.bottom + g; } else if (side === 't') { x = fx(cx - w / 2); y = q.top - g - h; } else { x = fx(cx - w / 2); y = r.top > H - r.bottom ? 12 : H - h - 12; }
  C.style.left = x + 'px'; C.style.top = y + 'px';
  /* the pointer: a corner of the card turned to face the target */
  P.style.display = side ? 'block' : 'none'; if (side) { const v = side === 'r' || side === 'l'; P.style.transform = `rotate(${{ r: -45, l: 135, b: 45, t: 225 }[side]}deg)`; P.style.left = v ? (side === 'r' ? '-9px' : 'auto') : clamp(cx - x - 7, 16, w - 30) + 'px'; P.style.right = side === 'l' ? '-9px' : 'auto'; P.style.top = v ? clamp(cy - y - 7, 16, h - 30) + 'px' : side === 'b' ? '-9px' : 'auto'; P.style.bottom = side === 't' ? '-9px' : 'auto'; }
}
function gdTick() {
  const now = performance.now(), dt = Math.min(.5, (now - GD.last) / 1000); GD.last = now;
  if (!GD.on) { if (!GD.asked && GAME.state === 'menu') { GD.asked = 1; if (!save.guide) { if (!save.runs && !save.best && !DEV.on) { save.fresh = 1; gdStart(); } else { save.guide = 1; persist(); } } } return; }
  if (typeof mistOn === 'function' && mistOn() || typeof netGuest === 'function' && netGuest() || typeof JF !== 'undefined' && JF.on) { if (GD.cur) { GD.cur = null; GD.card.classList.remove('on'); GD.ring.classList.remove('on'); } return; }
  const s = GAME.state; if (s === 'wave' && !GD.done.help) for (const k of ['menu', 'hero', 'gun', 'help']) GD.done[k] = 1; if (s === 'arms') GD.done.menu = 1; if (s === 'help') GD.done.hero = GD.done.gun = 1;
  if (s === 'report' || s === 'shop') for (const k of ['fire', 'time', 'hp', 'abil', 'coin']) GD.done[k] = 1; if (s === 'tree' && TV.from === 'round') GD.done.rep = GD.done.rgo = 1; if (s === 'boon') GD.done.cont = 1; if (s === 'shop') GD.done.perk = 1;
  if (s === 'wave' && GD.was === 'shop') for (const k of ['shop', 'fort', 'tur', 'go']) GD.done[k] = 1; if (s !== 'paused') GD.was = s;
  if (RUN && s === 'wave') { if (!GD.w0) GD.w0 = RUN.wave; if (RUN.wave > GD.w0 + 3) { gdStop(); return; } }
  if (GD.gap > 0) { GD.gap -= dt; return; }
  let S = null; const block = document.querySelector('#unlock:not(.hide),#settings:not(.hide),#pause:not(.hide),#frog:not(.hide),#count:not(.hide),#melon:not(.hide),#usrel:not(.hide),#bug:not(.hide),#nameBox:not(.hide)');
  if (!block) for (const q of GD_L) { if (GD.done[q.k]) continue; let ok = false; try { ok = q.when(); } catch (_) { } if (ok) { S = q; break; } }
  if (S !== GD.cur) { GD.cur = null; GD.card.classList.remove('on'); GD.ring.classList.remove('on'); if (!S) return; if (GD.wait !== S) { GD.wait = S; GD.gap = .25; return; } GD.wait = null; gdShow(S); return; }
  if (!S) return; GD.wait = null; GD.t += dt; if (RUN) GD.c0 = Math.max(GD.c0, RUN.coins); gdPlace(); let d = false; try { d = S.did && S.did(); } catch (_) { } if (d || (S.sec && GD.t > S.sec)) gdDone(S);
}
setInterval(gdTick, 100);
{ const b = document.createElement('button'), at = document.querySelector('#mLog'); b.className = 'btn2'; b.id = 'mGuide'; b.textContent = 'How to play'; b.onclick = () => { AU.init(); AU.ui(); gdStart(true); }; if (at) at.parentNode.insertBefore(b, at); }
document.querySelector('#arms').addEventListener('click', e => { if (e.target.closest('.hero')) GD.heroHit = 1; });
Object.assign(window.REFORT, { gameOver, openShop, persist, GD, GD_L, gdStart, gdStop, gdTick });
