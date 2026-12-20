/* ================= V5 multiplayer core (dev only) =================
   One player hosts. The host's game is the truth: it alone spawns boats, runs the wave and decides what is hit. A helper who joins
   is given a seat (player 2, 3 or 4) and sends only what their hands do: where their gun points, whether they are firing, what they
   buy, and their own skill tree, which lives in their own save and travels with them. The host sends everyone the state of the sea
   several times a second and each helper's screen follows it.

   The connection itself is a small swappable part (NET_T): anything with send, on and close. 'tab' links windows of one browser and
   is for testing. A web relay and Steam's own networking plug in here later without touching the rest. */
var NET = { role: '', code: '', id: Math.random().toString(36).slice(2, 10), t: null, peers: {}, seat: -1, snapT: 0, aimT: 0, last: 0, map: new Map(), nid: 1, host: null, stat: '' };
const NET_T = {
  tab(code) { const ch = new BroadcastChannel('refort-v5-' + code); return { send: m => ch.postMessage(m), on: fn => { ch.onmessage = e => fn(e.data); }, close: () => ch.close() }; },
  /* over the internet: the host takes the room code as its address on a public WebRTC broker (PeerJS), helpers dial it, and after that
     the browsers talk to each other directly. The library is only fetched when somebody hosts or joins. */
  web(code, role) {
    const hid = 'refort-v5-' + String(code).toLowerCase(); let fn = null, conns = [], peer = null, dead = false, tries = 0;
    const wire = c => { c.on('open', () => { if (dead) return; conns.push(c); if (role === 'guest') netStat('Found game ' + code + '. Taking a seat…'); }); c.on('data', m => { if (fn && !dead) fn(m); }); const gone = () => { conns = conns.filter(x => x !== c); if (role === 'guest' && !dead && NET.seat < 0) netStat('Could not reach the host of game ' + code); }; c.on('close', gone); c.on('error', gone); };
    const dial = () => { if (dead || !peer) return; wire(peer.connect(hid, { reliable: true, serialization: 'json' })); };
    const start = () => { if (dead) return; const P = window.Peer; if (!P) { netStat('The connection library did not load'); return; }
      try { peer = role === 'host' ? new P(hid, NET.opt || {}) : new P(NET.opt || {}); } catch (e) { netStat('This browser cannot open that connection'); return; }
      peer.on('open', () => { if (dead) return; if (role === 'host') netStat('Hosting game ' + code + '. Give a friend the code and the link.'); else dial(); });
      peer.on('connection', c => { if (role === 'host') wire(c); else c.close(); });
      peer.on('disconnected', () => { if (!dead && peer && !peer.destroyed && tries++ < 20) setTimeout(() => { try { if (!dead) peer.reconnect(); } catch (e) { } }, 2000); });
      peer.on('error', e => { if (dead) return; const k = e && e.type;
        if (k === 'unavailable-id') { netStat('The code ' + code + ' is already being hosted. Pick another code.'); NET.fail = true; }
        else if (k === 'peer-unavailable') { if (NET.seat < 0) { netStat('Nobody is hosting game ' + code + ' yet. Trying again…'); setTimeout(dial, 3000); } }
        else if (k === 'browser-incompatible') netStat('This browser cannot play online');
        else if (k === 'network' || k === 'server-error' || k === 'socket-error' || k === 'socket-closed') netStat('Could not reach the matchmaking server. This page may block it.');
        else netStat('Connection problem: ' + (k || 'unknown')); }); };
    if (window.Peer) start(); else { netStat('Loading the connection…'); const sc = document.createElement('script'); sc.src = NET.lib || 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'; sc.onload = start; sc.onerror = () => netStat('The connection library could not be loaded. This page may block it.'); document.head.appendChild(sc); }
    return { send: m => { for (const c of conns) if (c.open) try { c.send(m); } catch (e) { } }, on: f => { fn = f; }, close: () => { dead = true; try { if (peer) peer.destroy(); } catch (e) { } conns = []; } };
  }
};
function netStat(s) { NET.stat = s; if (typeof FRND !== 'undefined' && FRND.open && !(document.activeElement && document.activeElement.id === 'frCode')) try { frndOpen(true); } catch (e) { } if (typeof TESTM !== 'undefined' && (TESTM.open || (typeof DEV !== 'undefined' && DEV.on)) && !(document.activeElement && document.activeElement.id === 'netCode')) try { mistRe(); } catch (e) { } }
/* which connection to use: over the internet on a real website, two windows of one browser on the Claude page or a file on disk (they block or cannot use the other) */
function netKind() { const k = lsGet('refort.v5net'); if (k === 'web' || k === 'tab') return k; let h = ''; try { h = location.hostname || ''; } catch (e) { } return location.protocol.indexOf('http') === 0 && !/claude|anthropic|^127\.|^localhost$/.test(h) ? 'web' : 'tab'; }
const netGuest = () => NET.role === 'guest';
const netNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
function netSend(k, d, to) { if (NET.t) try { NET.t.send({ f: NET.id, to: to || '*', k, d }); } catch (e) { } }
function netOpen(role, code, kind) {
  netClose(); if (!v5On()) return false; let t; kind = kind || netKind(); try { t = NET_T[kind](code, role); } catch (e) { NET.stat = 'This browser cannot open that connection'; return false; }
  NET.t = t; NET.kind = kind; NET.fail = false; NET.role = role; NET.code = code; NET.peers = {}; NET.seat = -1; NET.host = null; NET.last = netNow(); t.on(netMsg); return true;
}
function netClose() {
  if (NET.t) { netSend('bye', {}); try { NET.t.close(); } catch (e) { } }
  if (NET.role === 'host') for (const i in NET.peers) mistJoin(+i, false);
  if (NET.role === 'guest') { for (const b of NET.map.values()) b.remove(); NET.map.clear(); if (typeof DAY !== 'undefined') DAY.hold = null; MATE.seat = -1; MATE.cam = false; MATE.p.length = 0; for (let i = 0; i < 3; i++) MIST.in[i] = false; if (RUN) mistPlace(); mateLobby(false); if (typeof mateClose === 'function' && MATE.el) MATE.el.style.display = 'none'; if (RUN && RUN.net) { RUN.left = true; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) { } openMenu(); } }
  NET.t = null; NET.role = ''; NET.peers = {}; NET.seat = -1; NET.stat = '';
}
/* ---- hosting ---- */
function netHost(code, kind) { if (!netOpen('host', code, kind)) return; MATE.seat = -1; if (NET.kind !== 'web') NET.stat = 'Hosting game ' + code; }
function netHostMsg(m) {
  const d = m.d || {}; let seat = -1; for (const i in NET.peers) if (NET.peers[i].id === m.f) seat = +i;
  if (m.k === 'hello') {
    if (seat < 0) { for (let i = 0; i < 3 && seat < 0; i++) if (!NET.peers[i] && !MIST.in[i]) seat = i; if (seat < 0) { netSend('full', {}, m.f); return; } NET.peers[seat] = { id: m.f, last: netNow(), aim: null }; MATE.p[seat] = netProf(d.prof); if (RUN) mistDefs(); mistJoin(seat, true); }
    netSend('welcome', { seat }, m.f); return; }
  if (seat < 0) return; const P = NET.peers[seat]; P.last = netNow();
  if (m.k === 'aim') P.aim = d;
  else if (m.k === 'prof') { MATE.p[seat] = netProf(d.prof); if (RUN && mistOn()) { const ys = {}; mistPlace(); } }
  else if (m.k === 'act' && typeof d.a === 'string' && RUN && mistOn()) { const s0 = MATE.seat, i0 = MATE.i; MATE.seat = seat; MATE.i = seat; NET.quiet = true; try { mateDo(d.a); } finally { NET.quiet = false; MATE.seat = s0; MATE.i = i0; } }
  else if (m.k === 'ready') { const was = P.ready; P.ready = !!d.r; if (P.ready && !was) { bannerText(MIST_NAME[seat].split(' · ')[0] + ' is ready', RUN ? WP[mateW(seat)].name + ' loaded on their stack' : ''); if (RUN && GAME.state === 'shop') renderShop(); } }
  else if (m.k === 'bye') { delete NET.peers[seat]; mistJoin(seat, false); }
}
function netProf(p) { const o = { pts: 0, got: 0, own: {} }; if (p && typeof p === 'object') { o.pts = p.pts | 0; o.got = p.got | 0; if (typeof p.w === 'string') o.w = p.w; for (const B of MATE_T) for (const N of B[2]) { const v = p.own && p.own[N[0]] | 0; if (v > 0) o.own[N[0]] = Math.min(N[2], v); } } return o; } /* never trust what arrives: only known skills, never above their limits */
function netSnap() {
  const bs = []; for (const b of boats) { if (b.dead || (b.state !== 'go' && b.state !== 'retreat')) continue; if (!b.nid) b.nid = NET.nid++; bs.push([b.nid, b.type, Math.round(b.x * 10) / 10, Math.round(b.z * 10) / 10, Math.round(b.yaw * 100) / 100, Math.round(clamp(b.hp / b.maxhp, 0, 1) * 1000) / 1000]); }
  const g = RUN ? RUN.gunLv : {}, st = MIST.st.filter(S => !S.gone).map(S => [S.i, Math.round(S.hp), Math.round(S.max), S.down ? 1 : 0]), lv = {}; for (let i = 0; i < 3; i++) if (MIST.in[i]) lv[i] = mP(i).own;
  return { w: RUN ? RUN.wave : 0, s: GAME.state, hp: RUN ? [Math.round(RUN.hp), Math.round(RUN.hpMax)] : [0, 0], left: GAME.spawnQ.length, tod: typeof DAY !== 'undefined' ? Math.round(DAY.tod * 100) / 100 : 12, b: bs, in: MIST.in.slice(), st, m: RUN && mistOn() ? { d: g.mist, o: g.mistO, c: g.mistC, g: g.mistG, w: g.mistW || [] } : null, lv };
}
/* what the host's turn of the gun loop asks: is this seat's gun in a friend's hands, and where is it pointing? */
function netAim(i) { const P = NET.role === 'host' ? NET.peers[i] : null; return P ? (P.aim || { idle: 1 }) : null; }
function netPts(i, n) { const P = NET.role === 'host' ? NET.peers[i] : null; if (P) netSend('pts', { n }, P.id); }
const netRemote = i => NET.role === 'host' && !!NET.peers[i];
/* ---- joining ---- */
function netJoin(code, kind) {
  if (!netOpen('guest', code, kind)) return; if (NET.kind !== 'web' || !NET.stat) NET.stat = 'Looking for game ' + code + '…'; NET.me = null; try { NET.me = JSON.parse(lsGet('refort.v5me') || 'null'); } catch (e) { } NET.me = netProf(NET.me);
  netSend('hello', { prof: NET.me });
}
function netGuestMsg(m) {
  const d = m.d || {};
  if (m.k === 'welcome' && NET.seat < 0) { NET.seat = d.seat | 0; NET.host = m.f; NET.last = netNow(); MATE.p[NET.seat] = NET.me; MATE.seat = NET.seat; netStat('Joined game ' + NET.code + ' as ' + MIST_NAME[NET.seat].split(' · ')[0]);
    newRun(); RUN.net = true; /* a helper's game is a stand-in for the host's: it is never saved over their own run */ $('#hud').classList.remove('hide'); GAME.state = 'wave'; GAME.spawnQ.length = 0; show(null); for (const b of boats) b.remove(); boats.length = 0; NET.map.clear(); bannerText('You are ' + MIST_NAME[NET.seat].split(' · ')[0], 'Your sea stack is rising. Hold the line out here.'); if (typeof frndOpen === 'function') frndOpen(false); mateLobby(true); return; }
  if (m.k === 'full') { NET.stat = 'That game is full'; netClose(); NET.stat = 'That game is full'; return; }
  if (m.f !== NET.host || NET.seat < 0) return; NET.last = netNow();
  if (m.k === 'snap') netApply(d);
  else if (m.k === 'pts') { const n = clamp(d.n | 0, 0, 5); NET.me.pts += n; NET.me.got += n; mSave(NET.seat); bannerText('+' + n + ' skill point' + (n > 1 ? 's' : ''), 'Your stack stood to the end of the wave'); }
  else if (m.k === 'bye') { netClose(); NET.stat = 'The host has left'; bannerText('The host has left', 'The game is over'); }
}
function netApply(s) {
  if (!RUN) return; NET.snap = s; RUN.wave = s.w | 0; if (s.hp) { RUN.hpMax = s.hp[1] || 1; RUN.hp = s.hp[0]; } NET.hostState = s.s; NET.left = (s.left | 0) + s.b.length; if (typeof DAY !== 'undefined' && s.tod != null) DAY.hold = +s.tod; /* the helper sees the host's hour of the day */
  /* the stacks: who is here, what is built on them, how they are holding up */
  const g = RUN.gunLv; mistDefs(); let re = false; for (let i = 0; i < 3; i++) if (!!s.in[i] !== !!MIST.in[i]) { MIST.in[i] = !!s.in[i]; re = true; }
  if (s.m) { const key = JSON.stringify([s.m.d, s.m.o, s.m.w, s.lv]); if (key !== NET.mKey) { NET.mKey = key; g.mist = s.m.d; g.mistO = s.m.o; g.mistW = s.m.w; for (const i in s.lv) if (+i !== NET.seat) MATE.p[+i] = netProf({ own: s.lv[i] }); re = true; } g.mistC = s.m.c; g.mistG = s.m.g; }
  if (re) mistPlace();
  { const c = (g.mistC && g.mistC[NET.seat]) | 0; if (RUN.coins !== c) { RUN.coins = c; const hc = $('#hCoins'); if (hc) hc.textContent = c; } } /* the coin counter shows the helper's own purse */
  if (s.s === 'shop' && NET.wasState && NET.wasState !== 'shop') { MLOB.ready = false; mateLobby(true); }
  { const lk = [s.w, RUN.coins, s.s === 'wave' || s.s === 'cleared'].join(); if (MLOB.open && lk !== NET.lKey) { NET.lKey = lk; NET.hostState = s.s; mateLobby(true); } } /* a new break between waves: ready up again */
  { const pk = JSON.stringify(s.m ? [s.m.c, s.m.g] : 0); if ((re || pk !== NET.pKey) && MATE.el && MATE.el.style.display === 'flex') mateOpen(MATE.i); NET.pKey = pk; }
  if (s.s === 'over' && NET.wasState !== 'over') bannerText('The fort has fallen', 'The host\'s run is over'); NET.wasState = s.s;
  for (const q of s.st) { const S = mSt(q[0]); if (S) { S.hp = q[1]; S.max = q[2] || 1; S.down = !!q[3]; } }
  /* the boats: make the ones we have not seen, steer the ones we have, sink the ones that are gone */
  const seen = new Set();
  for (const q of s.b) { let b = NET.map.get(q[0]); if (!b || b.dead) { if (!BT[q[1]]) continue; b = new Boat(q[1], q[2], q[3], 1, 1); b.speed = 0; b.vx = b.vz = 0; b.lane = q[2]; b.damage = () => { }; boats.push(b); NET.map.set(q[0], b); }
    b.nx = q[2]; b.nz = q[3]; b.nyaw = q[4]; b.hp = q[5] * b.maxhp; seen.add(q[0]); }
  for (const [id, b] of NET.map) if (!seen.has(id)) { NET.map.delete(id); if (!b.dead && b.state !== 'sink') { b.state = 'sink'; b.t = 0; if (b.bar) b.bar.visible = false; try { explodeFX(b.x, 1, b.z, clamp(b.r / 4, .6, 2)); AU.splash(); } catch (_) { } } }
}
function netGuestTick(dt) {
  if (!RUN) return; GAME.spawnQ.length = 0; if (GAME.state !== 'wave' && GAME.state !== 'paused') { GAME.state = 'wave'; show(null); }
  for (const b of NET.map.values()) { if (b.dead || b.nx == null) continue; const k = Math.min(1, dt * 9); b.x += (b.nx - b.x) * k; b.z += (b.nz - b.z) * k; let d = b.nyaw - b.yaw; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; b.yaw += d * k; b.vx = b.vz = 0; }
  if ((NET.aimT -= dt) <= 0) { NET.aimT = .08; netSend('aim', { yaw: Math.round(MATE.yaw * 1000) / 1000, pit: Math.round(MATE.pit * 1000) / 1000, ax: Math.round((MATE.ax || 0) * 10) / 10, az: Math.round((MATE.az || 0) * 10) / 10, f: MATE.cam && GAME.firing ? 1 : 0, on: MATE.cam ? 1 : 0 }, NET.host); }
}
/* a helper's purchases go to the host to be made there; their skill tree is their own and only reported */
function netAct(a) { netSend('act', { a }, NET.host); }
function netProfSend() { netSend('prof', { prof: NET.me }, NET.host); }
/* ---- both ---- */
function netMsg(m) { if (!m || typeof m !== 'object' || m.f === NET.id || (m.to !== '*' && m.to !== NET.id)) return; try { if (NET.role === 'host') netHostMsg(m); else if (NET.role === 'guest') netGuestMsg(m); } catch (e) { if (!NET.err) { NET.err = String(e && e.message); console.error(e); } } }
function netTick(dt) {
  if (!NET.role) return; const now = netNow();
  if (NET.role === 'host') { for (const i in NET.peers) if (now - NET.peers[i].last > 8) { delete NET.peers[i]; mistJoin(+i, false); bannerText(MIST_NAME[+i].split(' · ')[0] + ' lost their connection', ''); }
    if (now - NET.snapT > .12) { NET.snapT = now; netSend('snap', netSnap()); } }
  else { if (NET.seat < 0) { if (now - NET.last > 1.5) { NET.last = now; netSend('hello', { prof: NET.me }); } return; } if (now - NET.last > 10) { netClose(); NET.stat = 'Lost the connection to the host'; return; } netGuestTick(dt); }
}
function netDev(sel, num, row) {
  const code = NET.code || lsGet('refort.v5code') || 'DOVER', kind = NET.role ? NET.kind : netKind();
  return row('Play together', sel('v5net', [['web', 'Over the internet'], ['tab', 'Two windows of this browser']], kind) + `<br><input id="netCode" value="${String(code).replace(/[^A-Za-z0-9]/g, '')}" maxlength="8" style="width:90px;height:34px;margin-top:4px;border-radius:8px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;padding:0 8px;font:700 14px system-ui;text-transform:uppercase"> <button class="btn2" data-net="host" style="margin:2px">Host this game</button><button class="btn2" data-net="join" style="margin:2px">Join as a helper</button><button class="btn2" data-net="leave" style="margin:2px" ${NET.role ? '' : 'disabled'}>Leave</button> <span class="note">${NET.stat || 'Not connected.'} ${NET.role === 'host' ? Object.keys(NET.peers).length + ' helper(s) connected.' : ''} The host starts a run, picks a code and presses Host. A helper opens the same link, types the same code and presses Join.</span>`);
}
function netDevWire(e) { const kn = e.querySelector('[data-dv="v5net"]'); if (kn) kn.onchange = () => { lsSet('refort.v5net', kn.value); if (NET.role) netClose(); mistRe(); }; e.querySelectorAll('[data-net]').forEach(b => b.onclick = () => { const c = ((e.querySelector('#netCode') || {}).value || 'DOVER').replace(/[^A-Za-z0-9]/g, '').toUpperCase() || 'DOVER'; lsSet('refort.v5code', c); if (b.dataset.net === 'host') netHost(c); else if (b.dataset.net === 'join') netJoin(c); else netClose(); mistRe(); }); }
addEventListener('pagehide', () => { if (NET.role) netClose(); });
Object.assign(window.REFORT, { frndOpen, frndOk, FRND, netKind, NET, NET_T, netHost, netJoin, netClose, netSnap, netTick });

/* ---- Play with friends: the way in from the main menu ---- */
var FRND = { el: null, chip: null, key: '' };
function frndOk() { return testOn() || devSave() || netKind() === 'web' || lsGet('refort.v5net') === 'web'; } /* offered where the internet connection can work: a real website, not the Claude page */
function frndOpen(open) {
  if (!FRND.el) { if (!open) return; const e = FRND.el = document.createElement('div'); e.id = 'frnd'; e.style.cssText = 'position:fixed;inset:0;z-index:73;background:rgba(6,10,18,.86);display:none;align-items:center;justify-content:center;padding:12px'; for (const k of ['pointerdown', 'pointerup', 'mousedown', 'touchstart', 'wheel']) e.addEventListener(k, v => v.stopPropagation());
    e.addEventListener('click', v => { v.stopPropagation(); const b = v.target.closest('[data-fr]'); if (!b || b.disabled) return; const a = b.dataset.fr; try { AU.init(); AU.ui(); } catch (_) { }
      const c = ((e.querySelector('#frCode') || {}).value || '').replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (a === 'x') { frndOpen(false); return; }
      if (a === 'leave') { netClose(); frndOpen(true); return; }
      if (a === 'new') { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let r = ''; for (let i = 0; i < 6; i++) r += A[Math.floor(Math.random() * A.length)]; e.querySelector('#frCode').value = r; return; }
      if (c.length < 4) { FRND.msg = 'Type a room code of at least 4 letters or numbers first.'; frndOpen(true); return; }
      FRND.msg = ''; lsSet('refort.mp', '1'); lsSet('refort.v5code', c); if (a === 'host') netHost(c); else if (a === 'join') netJoin(c); frndOpen(true); });
    document.body.appendChild(e); }
  const e = FRND.el; FRND.open = !!open; e.style.display = open ? 'flex' : 'none'; frndChip(); if (!open) return;
  const code = String(NET.code || lsGet('refort.v5code') || '').replace(/[^A-Za-z0-9]/g, ''), host = NET.role === 'host', gst = NET.role === 'guest', n = host ? Object.keys(NET.peers).length : 0, hold = document.activeElement && document.activeElement.id === 'frCode' ? document.activeElement.value : null;
  e.innerHTML = `<div style="width:min(520px,96vw);max-height:94vh;overflow:auto;box-sizing:border-box;background:#101a28;border:2px solid #9fd0ff;border-radius:16px;padding:18px 20px;color:#fff;font:500 15px system-ui;text-align:left">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><h2 style="margin:0">Play with friends <small style="font:600 12px system-ui;opacity:.7">beta</small></h2><button class="btn2" data-fr="x" style="min-height:36px;padding:0 12px">Close</button></div>
    <p class="note" style="margin:8px 0 12px">One player hosts and defends the fort as usual. Up to three friends join with the same room code and each hold a sea stack out in the Channel, with a main gun, turrets and a skill tree of their own.</p>
    ${NET.role ? `<div style="padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.07);margin-bottom:12px"><b>${host ? 'You are hosting room ' + code : 'Room ' + code}</b><br><span class="note">${NET.stat || ''}${host ? ' ' + n + ' friend' + (n === 1 ? '' : 's') + ' connected.' + (RUN ? '' : ' Close this and start or continue your run. Friends can join at any time.') : ''}</span></div><div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn2" data-fr="leave" style="flex:1 1 auto">${host ? 'Stop hosting' : 'Leave the room'}</button><button class="btn" data-fr="x" style="flex:1 1 200px">${host ? 'Back to the game' : 'Close'}</button></div>`
    : `<label style="font:700 13px system-ui;display:block;margin-bottom:4px">Room code</label><div style="display:flex;gap:8px;margin-bottom:10px"><input id="frCode" value="${hold != null ? hold.replace(/[^A-Za-z0-9]/g, '') : code}" maxlength="8" autocomplete="off" placeholder="e.g. DOVER7" style="flex:1;min-width:0;height:48px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#fff;padding:0 12px;font:700 20px system-ui;letter-spacing:.08em;text-transform:uppercase"><button class="btn2" data-fr="new" style="white-space:nowrap">New code</button></div>
    ${FRND.msg || NET.stat ? `<p class="note" style="margin:0 0 10px;color:#ffcf6a">${FRND.msg || NET.stat}</p>` : ''}
    <div style="display:flex;flex-wrap:wrap;gap:8px"><button class="btn" data-fr="host" style="flex:1 1 180px;white-space:nowrap">Host a game</button><button class="btn" data-fr="join" style="flex:1 1 180px;white-space:nowrap;background:#2f6fb0;box-shadow:0 4px 0 #1d4a78">Join a game</button></div>
    <p class="note" style="margin:12px 0 0">Hosting: pick a code, press Host, then share the code and this page's link. Joining: type your friend's code and press Join. A helper's own saved run is never touched.</p>`}</div>`;
}
function frndChip() {
  const mb = $('#mFriends'); if (mb) mb.classList.toggle('hide', !frndOk());
  const host = NET.role === 'host', show = host && !FRND.open && GAME.state !== 'menu', n = host ? Object.keys(NET.peers).length : 0, key = show + '|' + NET.code + '|' + n; if (key === FRND.key) return; FRND.key = key;
  if (!FRND.chip) { if (!show) return; const b = FRND.chip = document.createElement('button'); b.id = 'frChip'; b.style.cssText = 'position:fixed;left:12px;top:calc(42% - 170px);z-index:30;width:150px;padding:6px 9px;border-radius:12px;border:2px solid #9fd0ff;background:rgba(14,24,38,.88);color:#fff;font:600 12px system-ui;text-align:left;cursor:pointer'; b.addEventListener('pointerdown', v => v.stopPropagation()); b.addEventListener('click', v => { v.stopPropagation(); frndOpen(true); }); document.body.appendChild(b); }
  FRND.chip.style.display = show ? 'block' : 'none'; if (show) FRND.chip.textContent = '👥 Room ' + NET.code + ' · ' + n + ' friend' + (n === 1 ? '' : 's');
}
{ const mb = $('#mFriends'); if (mb) mb.onclick = () => { try { AU.init(); AU.ui(); } catch (_) { } frndOpen(true); }; setTimeout(frndChip, 0); setInterval(frndChip, 1000); }

mistReady = true; try { if (v5On()) { const q = lsGet('refort.v5in'); if (q) for (let i = 0; i < 3; i++) MIST.in[i] = q[i] === '1'; } } catch (e) { }
