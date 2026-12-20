/* ================= V3 unlock splash screens =================
   One screen each for the airfield (wave 10), the Harbour master (wave 15) and the coastal turrets (wave 20). A screen
   shows once, the first time its feature is open: on clearing the wave, or for a player who was already past it, the
   first time they load this update. Any that are owed are shown one after another before the next round starts. */
const UL_ART = {
  air: `<svg viewBox="0 0 560 150" preserveAspectRatio="xMidYMax slice"><rect y="112" width="560" height="38" fill="#5c8a3c"/><polygon points="40,150 520,150 400,116 160,116" fill="#3a3d42"/><g fill="#e8e2c8"><rect x="268" y="120" width="24" height="3"/><rect x="262" y="128" width="36" height="4"/><rect x="252" y="139" width="56" height="6"/></g>
<g fill="#c9c4b6"><rect x="452" y="62" width="14" height="52"/><polygon points="440,62 478,62 484,46 434,46"/><rect x="436" y="40" width="46" height="6" fill="#8a8f96"/></g><rect x="440" y="49" width="38" height="9" fill="#2a3d52"/>
<path d="M60 118 Q170 104 262 70" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".55"/>
<g transform="translate(300 58) rotate(-22)"><polygon points="-62,0 -50,-7 30,-8 62,0 30,7 -50,6" fill="#6f7c8a"/><polygon points="-8,-4 -34,-36 -18,-36 22,-5" fill="#59646f"/><polygon points="-8,4 -30,26 -16,26 20,5" fill="#4a545e"/><polygon points="-52,-6 -66,-26 -54,-26 -38,-7" fill="#59646f"/><ellipse cx="26" cy="-7" rx="15" ry="5" fill="#22384c"/><polygon points="-62,0 -78,-3 -78,3" fill="#ffb347"/></g></svg>`,
  navy: `<svg viewBox="0 0 560 150" preserveAspectRatio="xMidYMax slice"><g fill="#8d8a82"><rect x="0" y="92" width="150" height="16"/><rect x="0" y="108" width="150" height="42" fill="#6f6c65"/></g><g><rect x="112" y="40" width="16" height="52" fill="#f2f0ea"/><rect x="112" y="56" width="16" height="10" fill="#c8202f"/><rect x="112" y="76" width="16" height="8" fill="#c8202f"/><rect x="108" y="30" width="24" height="10" fill="#2b2d30"/><polygon points="108,30 132,30 120,18" fill="#c8202f"/><circle cx="120" cy="35" r="3.5" fill="#ffe27a"/></g>
<g transform="translate(330 96)"><polygon points="-150,0 150,0 172,-22 -136,-18" fill="#7d8794"/><polygon points="-150,0 150,0 144,8 -140,8" fill="#3b4048"/><rect x="-60" y="-44" width="86" height="26" fill="#9aa4b0"/><rect x="-44" y="-60" width="46" height="16" fill="#8a94a0"/><rect x="-50" y="-38" width="66" height="6" fill="#22384c"/><rect x="-24" y="-92" width="4" height="32" fill="#59626c"/><rect x="-36" y="-80" width="28" height="3" fill="#59626c"/><rect x="60" y="-32" width="30" height="13" rx="4" fill="#6b7480"/><rect x="86" y="-28" width="46" height="4" fill="#4a525c"/><rect x="-112" y="-30" width="22" height="12" rx="3" fill="#6b7480"/><text x="96" y="-5" font="700 11px sans-serif" font-size="11" font-weight="700" fill="#e8ecf0">P 11</text></g>
<path d="M170 106 q20 -8 40 0 t40 0 M440 108 q20 -8 40 0 t40 0 t40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/></svg>`,
  cliff: `<svg viewBox="0 0 560 150" preserveAspectRatio="xMidYMax slice"><polygon points="0,150 0,58 330,58 348,74 340,100 356,122 350,150" fill="#f1efe6"/><polygon points="300,58 330,58 348,74 340,100 356,122 350,150 318,150 326,120 312,96 322,76" fill="#d4d0c2"/><rect x="0" y="50" width="332" height="10" fill="#5c9a3c"/>
<g><rect x="96" y="6" width="4" height="46" fill="#e8e2d4"/><rect x="100" y="8" width="46" height="28" fill="#fff"/><rect x="119" y="8" width="8" height="28" fill="#c8202f"/><rect x="100" y="18" width="46" height="8" fill="#c8202f"/></g>
<g transform="translate(232 50)"><rect x="-44" y="-8" width="88" height="8" fill="#8d8a82"/><g fill="#d8c9a2" stroke="#a8996f" stroke-width="1"><ellipse cx="34" cy="-13" rx="12" ry="6"/><ellipse cx="54" cy="-13" rx="12" ry="6"/><ellipse cx="44" cy="-23" rx="12" ry="6"/><ellipse cx="-40" cy="-13" rx="12" ry="6"/></g><rect x="-20" y="-22" width="40" height="14" rx="3" fill="#59646f"/><rect x="-12" y="-40" width="26" height="20" rx="3" fill="#6f7c8a"/><g transform="rotate(-12 8 -32)"><rect x="8" y="-36" width="74" height="7" fill="#3c444e"/><rect x="76" y="-38" width="10" height="11" fill="#2b2d30"/></g></g>
<g fill="#ffb347"><circle cx="336" cy="6" r="6" opacity=".9"/><circle cx="350" cy="2" r="3" opacity=".7"/></g><g transform="translate(470 118)"><polygon points="-34,0 34,0 26,10 -28,10" fill="#3b4048"/><rect x="-12" y="-10" width="20" height="10" fill="#59626c"/></g><path d="M400 132 q16 -7 32 0 t32 0 M380 110 q12 -5 24 0" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/></svg>`,
};
const UL_INFO = {
  air: { title: 'The airfield', text: 'The airfield behind the fort is open for business.', list: () => ['Unlock the strike jet and the helicopter in the Aircraft branch of the skill tree.', 'Choose to fly under Next wave in the Quartermaster, in place of manning the guns.', 'Boats start further out when you fly, so there is time to hunt them down.'] },
  navy: { title: 'The Harbour master', text: 'A harbour has been built along the coast, with an attack boat on its moorings.', list: () => ['Choose Sail the attack boat under Next wave in the Quartermaster to meet the boats at sea.', 'Open the Harbour master from the Quartermaster to buy bigger ships and upgrade hull, speed, handling, armour and weapons.', 'Unlock naval weapons in the Navy branch of the skill tree.'] },
  cliff: { title: 'Coastal turrets', text: 'The St George\'s flag stations along the clifftop can now be dug into gun pits.', list: () => ['Buy them in the Quartermaster under Cliff defence. Pits open one at a time, working outwards from the fort.', 'Each pit takes any turret the Quartermaster sells, with its own upgrades and targeting.', `There are ${typeof CLF !== 'undefined' && CLF ? CLF.order.length : 15} flag stations, enough to cover the whole coast.`] },
};
var UL = { q: [], i: 0, done: null, on: false };
function unlockOwed() { const seen = save.seenUnlock || {}; return Object.keys(UNLOCKS).filter(k => UL_INFO[k] && unlocked(k) && !seen[k]); }
const ulNeedsReload = () => typeof HARB !== 'undefined' && !HARB.on && unlocked('navy');
function unlockRender() {
  const k = UL.q[UL.i], I = UL_INFO[k]; if (!I) return;
  $('#ulArt').innerHTML = UL_ART[k]; $('#ulWave').textContent = `Wave ${UNLOCKS[k].wave} cleared`; $('#ulTitle').textContent = I.title; $('#ulText').textContent = I.text;
  $('#ulList').innerHTML = I.list().map(t => `<li>${t}</li>`).join('');
  $('#ulDots').innerHTML = UL.q.length > 1 ? UL.q.map((_, j) => `<i class="${j === UL.i ? 'on' : ''}"></i>`).join('') : '';
  $('#ulGo').textContent = UL.i < UL.q.length - 1 ? 'Next' : ulNeedsReload() ? 'Build the harbour' : 'Continue';
  if (k === 'navy' && ulNeedsReload()) $('#ulText').textContent = I.text + ' The game reloads once to build it. Your run is saved, so choose Continue on the menu.';
  const b = $('#unlock .ulBox'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  AU.init(); AU.tone(523, 523, .14, .12, 'triangle'); AU.tone(659, 659, .14, .12, 'triangle', .13); AU.tone(784, 1046, .4, .14, 'triangle', .26);
}
/* shows whatever is owed. Returns true when a screen went up; done runs after the last one is closed */
function unlockShow(done) {
  if (UL.on) { if (done && !UL.done) UL.done = done; return true; }
  const q = unlockOwed(); if (!q.length) return false;
  UL.q = q; UL.i = 0; UL.done = done || null; UL.on = true; $('#unlock').classList.remove('hide'); $('#unlock').scrollTop = 0; unlockRender(); return true;
}
$('#ulGo').onclick = () => {
  if (!UL.on) return; AU.ui();
  (save.seenUnlock || (save.seenUnlock = {}))[UL.q[UL.i]] = 1; persist();
  if (++UL.i < UL.q.length) { unlockRender(); return; }
  UL.on = false; $('#unlock').classList.add('hide'); const d = UL.done; UL.done = null;
  /* the harbour is part of the coastline, which is laid out when the page loads: the first time the navy opens mid-session the game reloads to build it. The run was saved on the way into the Quartermaster */
  if (ulNeedsReload()) { try { if (typeof saveRun === 'function') saveRun(); } catch (e) { } location.reload(); return; }
  if (d) d();
};
/* type showunlocks to see the screens again (they only appear for features that are open) */
{ let buf = ''; const W = 'showunlocks';
  addEventListener('keydown', e => { const t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (!e.key || e.key.length !== 1) return; buf = (buf + e.key.toLowerCase()).slice(-W.length); if (buf !== W) return; buf = ''; save.seenUnlock = {}; persist(); unlockShow(null); }); }
Object.assign(window.REFORT, { unlockShow, unlockOwed, UL });
