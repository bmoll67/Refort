// ================= voice lines =================
// Spoken call-outs: support strikes announce themselves over a radio filter ("Airstrike inbound, sir"), each wave opens
// with a rallying cry, a boss boat, a battered garrison, a cleared wave and a lost run each get their own line.
// One line at a time; call-ins cut in over chatter, chatter never cuts in over anything. The music dips while someone speaks.
// Live since 2.0.
const VOX = { buf: {}, busy: 0, cur: null, pri: 0, bag: [], last: {}, wave: -1, said: {} };
const voxDev = () => true; // live since 2.0
const VOX_WAVE = ['w_defend', 'w_beaches', 'w_dig', 'w_stand', 'w_fire', 'w_batten', 'w_stop', 'w_pass'];
const VOX_RADIO = new Set(['air', 'carrier', 'chop', 'cruise', 'nuke', 'torp', 'surge']);
function voxLoad() {
  if (!AU.ctx || VOX.loading) return; VOX.loading = true;
  for (const k in VOX_DATA) {
    const s = atob(VOX_DATA[k]), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    AU.ctx.decodeAudioData(u.buffer).then(b => { VOX.buf[k] = b; }).catch(() => { });
  }
}
function vox(k, pri = 1, delay = 0) {
  if (!voxDev() || !AU.ctx || (typeof SET !== 'undefined' && SET.voice === false)) return;
  if (k === 'wave') { if (!VOX.bag.length) VOX.bag = VOX_WAVE.slice().sort(() => Math.random() - .5); k = VOX.bag.pop(); } // a shuffled bag: no line repeats until all have played
  if (k === 'never') k = Math.random() < .5 ? 'never1' : 'never2';
  const b = VOX.buf[k]; if (!b) return;
  const ctx = AU.ctx, at = ctx.currentTime + delay;
  if (VOX.cur && at < VOX.busy) { if (pri <= VOX.pri) return; try { VOX.cur.g.gain.setTargetAtTime(0, ctx.currentTime, .03); VOX.cur.s.stop(ctx.currentTime + .15); } catch (_) { } }
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = .95;
  let out = s;
  if (VOX_RADIO.has(k)) { // field radio: a narrow band, a touch of grit and a squelch click either side
    const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), pk = ctx.createBiquadFilter(), sh = ctx.createWaveShaper();
    hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 3400; pk.type = 'peaking'; pk.frequency.value = 1700; pk.Q.value = 1; pk.gain.value = 5;
    const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } sh.curve = c;
    s.connect(hp); hp.connect(pk); pk.connect(sh); sh.connect(lp); out = lp; g.gain.value = 1.15;
    AU.noise(.07, 'bandpass', 2500, .05, 2, delay); AU.noise(.09, 'bandpass', 2200, .05, 2, delay + b.duration + .05);
  }
  out.connect(g); g.connect(AU.master); s.start(at);
  VOX.cur = { s, g }; VOX.pri = pri; VOX.busy = at + b.duration;
  if (typeof MUS !== 'undefined' && MUS.on && MUS.bus) { // duck the music under the voice
    const v = musTarget(); if (v > 0) MUS.bus.gain.cancelScheduledValues(at); if (v > 0) { MUS.bus.gain.setTargetAtTime(v * .35, at, .08); MUS.bus.gain.setTargetAtTime(v, at + b.duration + .1, .35); }
  }
}
/* once-per-wave lines */
function voxOnce(k, pri) { const w = typeof RUN !== 'undefined' && RUN ? RUN.wave : 0; if (VOX.wave !== w) { VOX.wave = w; VOX.said = {}; } if (VOX.said[k]) return; VOX.said[k] = 1; vox(k, pri); }
{ const i0 = AU.init.bind(AU); AU.init = function () { i0(); try { if (voxDev()) voxLoad(); } catch (_) { } }; }
Object.assign(window.REFORT, { VOX, vox });
