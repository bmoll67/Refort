// ================= bug report =================
// An in-game form: the player describes the problem, the game adds its own details (version, wave, fort, weapon,
// device, recent errors) and Send records it straight into the developer's Google Form, without opening the form.
var BUG_ERRS = [];
addEventListener('error', e => { BUG_ERRS.push(String(e.message || e.error || 'error').slice(0, 140) + (e.lineno ? ' @' + e.lineno : '')); if (BUG_ERRS.length > 5) BUG_ERRS.shift(); });
addEventListener('unhandledrejection', e => { BUG_ERRS.push('promise: ' + String(e.reason && e.reason.message || e.reason).slice(0, 140)); if (BUG_ERRS.length > 5) BUG_ERRS.shift(); });
const BUG_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScQftzJ2YHepZQ8WtBkGyF8fLpgiRLuT9J5LAyfbSsZMmIhuA/formResponse', BUG_ENTRY = 'entry.1153958482';
let BUG_FROM = '';
function bugInfo() {
  const r = typeof RUN !== 'undefined' && RUN ? RUN : null, L = [];
  L.push('Version ' + VERSION + ' · ' + new Date().toLocaleString('en-GB'));
  L.push('State: ' + (BUG_FROM || GAME.state) + (r ? ' · wave ' + r.wave + ' · fort ' + ((TIERS[r.tier] || {}).name || r.tier) + ' (level ' + (r.tier + 1) + ')' : ''));
  if (r) {
    const gl = r.gunLv || {}; L.push('Main gun: ' + (WP[r.weapon || 'field'] || {}).name + ' (dmg ' + (gl.dmg | 0) + ', reload ' + (gl.rel | 0) + ', blast ' + (gl.blast | 0) + ') · coins ' + Math.round(r.coins) + ' · Englishness ' + Math.round(r.hp) + '/' + Math.round(r.hpMax));
    const sl = (TIERS[r.tier] || {}).slots || [], used = (r.turrets || []).filter(Boolean).length;
    L.push('Turrets: ' + used + ' of ' + sl.length + ' slots' + (used ? ' (' + r.turrets.filter(Boolean).map(t => t.type + t.lvl).join(', ') + ')' : ''));
  }
  L.push('Boats on screen: ' + boats.filter(b => !b.dead).length + ' · camera: ' + (KC.on ? 'bullet cam' : FPV && FPV.on ? 'gunner view' : 'normal'));
  L.push('Device: ' + (MOBILE ? 'touch' : 'desktop') + ' · ' + innerWidth + 'x' + innerHeight + ' @' + (devicePixelRatio || 1).toFixed(2) + ' · quality ' + SET.quality + ' · fps ' + (FPS.v ? fpsFmt(FPS.v) + ' (slowest frame ' + Math.round(FPS.worst) + ' ms)' : '?'));
  L.push('Browser: ' + navigator.userAgent.slice(0, 160));
  L.push('Recent errors: ' + (BUG_ERRS.length ? BUG_ERRS.join(' | ') : 'none'));
  return L.join('\n');
}
function bugLink() {
  const msg = $('#bugTxt').value.trim(), txt = msg + '\n\n--- sent from the game ---\n' + $('#bugInfo').textContent;
  $('#bugSend').href = BUG_URL + '?' + BUG_ENTRY + '=' + encodeURIComponent(txt.slice(0, 1800)) + '&submit=Submit';
  $('#bugSend').classList.toggle('off', msg.length < 3);
}
function openBug() { BUG_FROM = GAME.state; if (GAME.state === 'wave') togglePause(); $('#bugInfo').textContent = bugInfo(); $('#bugDone').classList.add('hide'); $('#bugForm').classList.remove('hide'); bugLink(); $('#bug').classList.remove('hide'); AU.ui(); setTimeout(() => $('#bugTxt').focus(), 50); }
function closeBug() { $('#bug').classList.add('hide'); if (BUG_FROM === 'wave' && GAME.state === 'paused') togglePause(); BUG_FROM = ''; }
$('#bugTxt').addEventListener('input', bugLink);
$('#bugSend').addEventListener('click', e => { if ($('#bugTxt').value.trim().length < 3) { e.preventDefault(); $('#bugTxt').focus(); return; } bugLink(); setTimeout(() => { $('#bugTxt').value = ''; $('#bugForm').classList.add('hide'); $('#bugDone').classList.remove('hide'); }, 60); });
$('#bugClose').onclick = closeBug; $('#bugClose2').onclick = closeBug;
for (const id of ['#mBug', '#pBug', '#bBug']) if ($(id)) $(id).addEventListener('click', e => { e.stopPropagation(); openBug(); });
/* typing in the report must not fire the gun, move the camera or toggle gunner view */
for (const t of ['keydown', 'keyup']) addEventListener(t, e => { if ($('#bug').classList.contains('hide')) return; if (e.code === 'Escape' && t === 'keydown') { closeBug(); } e.stopImmediatePropagation(); }, true);
Object.assign(window.REFORT, { openBug, bugInfo });
