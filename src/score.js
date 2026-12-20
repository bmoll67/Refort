// ================= leaderboard =================
// The player's name is asked once on the first screen (optional), can be set later from the HUD reminder, and the
// game-over screen sends name, wave, boats sunk and run details to the developer's leaderboard Google Form.
const LB_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSfPqw-qLfstwAt_oa0NVEX4oeaP1YoOBUir2eH03Hsoi_y8kA/formResponse';
const LB_F = { name: 'entry.2056813959', wave: 'entry.509406019', sunk: 'entry.1718707428', det: 'entry.1578294119' };
const NAME_KEY = 'refort.name';
var LB = { wave: 0, sunk: 0, det: '', sent: false };
function lbName() { try { return (localStorage.getItem(NAME_KEY) || '').trim(); } catch (e) { return ''; } }
function lbSetName(v) { v = String(v || '').replace(/\s+/g, ' ').trim().slice(0, 24); try { if (v) localStorage.setItem(NAME_KEY, v); else localStorage.removeItem(NAME_KEY); } catch (e) { } lbHud(); return v; }
function lbHud() { const b = $('#hName'); if (b) b.classList.toggle('hide', !!lbName()); }
function lbLink() {
  const n = $('#oName').value.replace(/\s+/g, ' ').trim().slice(0, 24), a = $('#oScore');
  a.href = LB_URL + '?' + LB_F.name + '=' + encodeURIComponent(n) + '&' + LB_F.wave + '=' + LB.wave + '&' + LB_F.sunk + '=' + LB.sunk + '&' + LB_F.det + '=' + encodeURIComponent(LB.det.slice(0, 1500)) + '&submit=Submit';
  a.classList.toggle('off', n.length < 1 || LB.sent);
}
function scoreReady(survived) {
  const r = RUN, gl = r.gunLv || {}, used = (r.turrets || []).filter(Boolean);
  LB.wave = survived; LB.sunk = r.sunk | 0; LB.sent = false;
  LB.det = ['Version ' + VERSION, new Date().toLocaleString('en-GB'), 'Fort: ' + ((TIERS[r.tier] || {}).name || r.tier) + ' (level ' + (r.tier + 1) + ')', 'Main gun: ' + ((WP[r.weapon || 'field'] || {}).name || r.weapon) + ' (dmg ' + (gl.dmg | 0) + ', reload ' + (gl.rel | 0) + ', blast ' + (gl.blast | 0) + ')', 'Turrets: ' + (used.length ? used.map(t => t.type + t.lvl).join(', ') : 'none'), 'Boss kills: ' + (r.bossKills | 0) + ' · golden dinghies: ' + (r.goldKills | 0), 'Perks: ' + ((r.boons || []).length), 'Coins held: ' + Math.floor(r.coins), 'Resurrected run: ' + ((r.ptsPaid | 0) > 0 ? 'yes' : 'no'), 'Best wave on this device: ' + save.best, 'Device: ' + (MOBILE ? 'touch' : 'desktop')].join('\n');
  $('#oName').value = lbName();
  $('#oScore').textContent = 'Submit my score'; $('#oScoreDone').classList.add('hide');
  lbLink();
}
$('#oName').addEventListener('input', lbLink);
$('#oScore').addEventListener('click', e => {
  const n = $('#oName').value.trim();
  if (!n || LB.sent) { e.preventDefault(); $('#oName').focus(); return; }
  lbSetName(n); lbLink(); LB.sent = true;
  setTimeout(() => { $('#oScore').textContent = 'Score submitted'; $('#oScore').classList.add('off'); $('#oScoreDone').classList.remove('hide'); }, 50);
});
/* first screen: optional name */
$('#discName').value = lbName();
$('#discGo').addEventListener('click', () => { const v = $('#discName').value.trim(); if (v) lbSetName(v); lbHud(); });
/* HUD reminder until a name is set */
let NB_PAUSED = false;
function openName() { NB_PAUSED = GAME.state === 'wave'; if (NB_PAUSED) togglePause(); $('#nbIn').value = lbName(); $('#nameBox').classList.remove('hide'); setTimeout(() => $('#nbIn').focus(), 30); }
function closeName() { $('#nameBox').classList.add('hide'); if (NB_PAUSED && GAME.state === 'paused') togglePause(); NB_PAUSED = false; lbHud(); }
$('#hName').addEventListener('click', e => { e.stopPropagation(); e.currentTarget.blur(); openName(); });
$('#nbSave').onclick = () => { lbSetName($('#nbIn').value); closeName(); };
$('#nbBack').onclick = closeName;
$('#nbIn').addEventListener('keydown', e => { if (e.key === 'Enter') $('#nbSave').click(); });
/* typing a name must not fire, aim, move the camera or switch views */
for (const t of ['keydown', 'keyup']) addEventListener(t, e => {
  const el = document.activeElement; if (!el || !el.classList || !el.classList.contains('nmIn')) return;
  if (t === 'keydown' && e.code === 'Escape' && !$('#nameBox').classList.contains('hide')) closeName();
  e.stopImmediatePropagation();
}, true);
lbHud();
Object.assign(window.REFORT, { scoreReady, lbName, lbSetName, openName });
/* in-game leaderboard: a snapshot of the top scores baked in at each release */
let LB_FROM = '';
function openLb() {
  LB_FROM = GAME.state;
  const rows = (typeof LB_DATA !== 'undefined' && LB_DATA.rows) || [], me = lbName().toLowerCase();
  const vn = v => (v || '0').split('.').map(Number), cmp = (a, b) => { const x = vn(a), y = vn(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d; } return 0; };
  const newest = rows.reduce((m, r) => r.ver && cmp(r.ver, m) > 0 ? r.ver : m, ''), mixed = rows.some(r => (r.ver || '') !== newest);
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  $('#lbNote').textContent = rows.length ? 'Top ' + rows.length + ' runs' + (LB_DATA.at ? ', last updated ' + LB_DATA.at + ' (UK time)' : '') + '. The leaderboard updates every 12 hours. Your best wave on this device: ' + save.best + '.' : '';
  $('#lbList').innerHTML = rows.length ? '<table><thead><tr><th>#</th><th>Name</th><th class="n">Wave</th><th class="n">Boats sunk</th><th class="n">Version</th></tr></thead><tbody>' + rows.map((r, i) => { const v = r.ver || '', odd = mixed && v !== newest; return `<tr${me && r.name.toLowerCase() === me ? ' class="me"' : ''}><td>${i + 1}</td><td>${esc(r.name)}</td><td class="n">${r.wave | 0}</td><td class="n">${r.sunk | 0}</td><td class="n"><span class="lbV${odd ? ' old' : ''}" title="${odd ? (v ? 'Played on an older version than the current v' + VERSION : 'Version unknown') : 'Current version'}">${v ? 'v' + esc(v) : 'unknown'}</span></td></tr>`; }).join('') + '</tbody></table>' + (mixed ? '<p class="lbKey"><span class="lbV old">v1.xx</span> These scores were set on an older version than the newest one on the board (v' + newest + '), or an unknown one, so the game may have been easier or harder.</p>' : '') : '<p class="lbEmpty">No scores on the board yet. Submit yours from the game-over screen to get on it. The leaderboard updates every 12 hours.</p>';
  $('#lbBox').classList.remove('hide');
}
$('#lbBack').onclick = () => $('#lbBox').classList.add('hide');
for (const id of ['#mLb', '#oLbView']) $(id).addEventListener('click', e => { e.stopPropagation(); AU.ui && AU.ui(); openLb(); });
Object.assign(window.REFORT, { openLb, LB_DATA });
