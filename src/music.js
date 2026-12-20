// ================= theme tune: "Hearts of Oak and Chalk" =================
// An original 8-bit march in D major in the manner of an 18th-century patriotic anthem: a brass fanfare, a stately
// dotted-rhythm theme, a rolling sea-shanty middle in B minor and a big sung-style chorus with cadential trills.
// Four chip voices like an old console: two pulse waves (lead and brass harmony), a stepped 4-bit triangle bass and
// a noise channel playing a military side drum. Live since 2.0.
const MUS = { on: false, bus: null, lead: null, t0: 0, idx: 0, loop: 0, timer: null, waves: null, ev: null, len: 0 };
const MUS_BPM = 104, MUS_B = 60 / MUS_BPM; // seconds per beat
const musDev = () => true; // live since 2.0
const MUS_NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const musMidi = s => { const m = s.match(/^([A-G])(#|b)?(\d)$/); return 12 * (+m[3] + 1) + MUS_NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const musHz = m => 440 * Math.pow(2, (m - 69) / 12);
const MUS_DMAJ = [1, 3, 5, 6, 8, 10, 12]; // D major scale steps above D (pitch classes 2,4,6,7,9,11,1)
const musStep = (m, dir) => { let x = m + dir; while (![2, 4, 6, 7, 9, 11, 1].includes(((x % 12) + 12) % 12)) x += dir; return x; }; // one step along the D major scale
function musUpper(m) { // next note up the D major scale (for trills); a raised leading note in B minor bars is passed in as is
  for (let k = 1; k <= 2; k++) { const pc = (m + k) % 12; if ([2, 4, 6, 7, 9, 11, 1].includes(pc)) return m + k; } return m + 2;
}
/* chords, one per half bar: root pitch class and quality */
const MUS_CH = { D: [2, 'M'], G: [7, 'M'], A: [9, 'M'], A7: [9, '7'], E: [4, 'M'], Em: [4, 'm'], Bm: [11, 'm'], 'F#': [6, 'M'], 'F#m': [6, 'm'], C: [0, 'M'] };
const musTones = c => { const [r, q] = MUS_CH[c]; return q === 'm' ? [r, r + 3, r + 7] : q === '7' ? [r, r + 4, r + 7, r + 10] : [r, r + 4, r + 7]; };
/* the score: each section lists the lead line (note/beats, ~ for a trill, r for a rest), its chords per half bar and its drum style */
const MUS_SCORE = [
  { name: 'fanfare', drum: 'roll', harm: 'third', lead:
    'A4/.75 A4/.25 D5/1 F#5/.75 D5/.25 A5/1 | A5/.75 F#5/.25 D5/.75 F#5/.25 E5/2 | A4/.75 A4/.25 D5/1 F#5/.75 A5/.25 D6/1 | C#6/.5 B5/.5 A5/.5 G5/.5 A5/2',
    ch: 'D D | D A | D D | A7 A7' },
  { name: 'theme', drum: 'march', harm: 'stab', lead:
    'D5/1.5 E5/.5 F#5/1.5 G5/.5 | A5/1.5 B5/.5 A5/1 F#5/1 | G5/1.5 A5/.5 B5/1 G5/1 | F#5/1.5 E5/.5 E5/2 | ' +
    'D5/1.5 E5/.5 F#5/1 A5/1 | D6/1.5 C#6/.5 B5/1 A5/1 | G5/.75 B5/.25 A5/.75 G5/.25 F#5/1 E5~/1 | D5/2 r/1 A4/.5 A4/.5',
    ch: 'D D | D D | G G | D A | D D | G D | G A7 | D D' },
  { name: 'theme2', drum: 'march', harm: 'stab', lead:
    'D5/1.5 E5/.5 F#5/1.5 G5/.5 | A5/1.5 B5/.5 A5/1 F#5/1 | G5/1.5 A5/.5 B5/1 G5/1 | F#5/1.5 E5/.5 E5/2 | ' +
    'D5/1.5 E5/.5 F#5/1 D5/1 | B5/1.5 A5/.5 G5/1 B5/1 | A5/1 F#5/.5 D5/.5 E5/1 F#5/.5 G#5/.5 | A5/3 r/1',
    ch: 'D D | D D | G G | D A | D Bm | G Em | D E | A A' },
  { name: 'sea', drum: 'sea', harm: 'pad', lead:
    'B4/.5 C#5/.5 D5/.5 F#5/.5 B5/1.5 A5/.5 | G5/.5 F#5/.5 E5/.5 D5/.5 E5/2 | A4/.5 B4/.5 C#5/.5 E5/.5 A5/1.5 G5/.5 | F#5/.5 E5/.5 D5/.5 C#5/.5 D5/2 | ' +
    'G5/1 B5/1 D6/1.5 B5/.5 | A5/1 F#5/1 D5/1.5 F#5/.5 | E5/1 G5/.5 B5/.5 A5/1 G5/.5 E5/.5 | A5/2 r/1 A5/.5 C#6/.5',
    ch: 'Bm Bm | Em A | A A | D D | G G | D D | Em A | A7 A7' },
  { name: 'chorus', drum: 'full', harm: 'third', lead:
    'A5/1.5 A5/.5 D6/1.5 E6/.5 | F#6/1 E6/.5 D6/.5 E6/1 A5/1 | B5/1.5 C#6/.5 D6/1 B5/1 | A5/1.5 G5/.5 F#5/1.5 A5/.5 | ' +
    'D6/1.5 D6/.5 G6/1.5 F#6/.5 | E6/1 D6/.5 C#6/.5 D6/1 B5/1 | B5/.5 D6/.5 G6/1 F#6/.75 E6/.25 E6~/1 | D6/2 A5/.5 F#5/.5 D5/1',
    ch: 'D D | D A | G G | D D | G G | A Bm | G A7 | D D' },
  { name: 'chorus2', drum: 'full', harm: 'octave', lead:
    'A5/1.5 A5/.5 D6/1.5 E6/.5 | F#6/1 E6/.5 D6/.5 E6/1 A5/1 | B5/1.5 C#6/.5 D6/1 B5/1 | A5/1.5 G5/.5 F#5/1.5 A5/.5 | ' +
    'D6/1.5 D6/.5 G6/1.5 F#6/.5 | E6/1 D6/.5 C#6/.5 D6/1 B5/1 | B5/.5 D6/.5 G6/1 F#6/.75 E6/.25 E6~/1 | D6/3 r/1',
    ch: 'D D | D A | G G | D D | G G | A Bm | G A7 | D D' },
  { name: 'tag', drum: 'roll', harm: 'pad', lead:
    'D5/.75 D5/.25 F#5/.75 F#5/.25 A5/1 D6/1 | C#6/1 B5/.5 G5/.5 A5/2',
    ch: 'D D | A7 A7' },
];
/* turn the score into one list of timed events, in beats */
function musBuild() {
  const ev = []; let t = 0, loopAt = 0;
  for (const S of MUS_SCORE) {
    if (S.name === 'theme') loopAt = t; // after the first play the tune loops from the theme, skipping the fanfare
    const bars = S.lead.split('|').map(b => b.trim().split(/\s+/)), chs = S.ch.split('|').map(b => b.trim().split(/\s+/));
    bars.forEach((bar, bi) => {
      const T = t + bi * 4, ch = chs[bi], last = bi === bars.length - 1;
      /* lead and its harmony */
      let b = 0;
      for (const tok of bar) {
        const [n, d0] = tok.split('/'), d = +d0, tr = n.endsWith('~'), nm = n.replace('~', '');
        if (nm !== 'r') {
          const m = musMidi(nm), c = ch[b < 2 ? 0 : 1], tones = musTones(c);
          ev.push({ t: T + b, d, ch: 'lead', m, tr, v: 1 });
          if (S.harm === 'third' || S.harm === 'octave') { // brass a third or sixth under the tune, on the chord
            const isCT = tones.some(p => (m - p) % 12 === 0);
            let h = m - 3; while (h > m - 10 && !tones.some(p => (h - p) % 12 === 0)) h--;
            if (!isCT || h <= m - 10) h = musStep(musStep(m, -1), -1); // a passing note: move in parallel thirds along the scale instead
            ev.push({ t: T + b, d, ch: 'harm', m: h, v: .8, tr: false });
            if (S.harm === 'octave') ev.push({ t: T + b, d, ch: 'oct', m: m - 12, v: .55, tr: false });
          }
        }
        b += d;
      }
      /* harmony patterns that follow the chords rather than the tune */
      for (let h = 0; h < 2; h++) {
        const c = ch[h], tones = musTones(c), base = 62; // around D4
        const voic = tones.map(p => { let x = base - ((base - p) % 12 + 12) % 12; if (x < 57) x += 12; return x; }).sort((a, b) => a - b);
        if (S.harm === 'stab') for (const off of [1, 3]) if (off >= h * 2 && off < h * 2 + 2) { // brass band off-beats on 2 and 4
          ev.push({ t: T + off, d: .3, ch: 'harm', m: voic[1], v: .7 }); ev.push({ t: T + off + .02, d: .28, ch: 'oct', m: voic[2] || voic[0] + 12, v: .4 }); }
        if (S.harm === 'pad') { // the sea section: a slow rolling arpeggio, like a swell
          voic.slice(0, 3).forEach((m, i) => ev.push({ t: T + h * 2 + i * .5, d: 2 - i * .5, ch: 'harm', m, v: .45 })); ev.push({ t: T + h * 2 + 1.5, d: .5, ch: 'harm', m: voic[0] + 12, v: .4 }); }
      }
      /* bass: root on 1, fifth or the next root on 3, with a walking pickup into each new section */
      const r1 = MUS_CH[ch[0]][0], r2 = MUS_CH[ch[1]][0], bass = pc => 38 + ((pc - 2) % 12 + 12) % 12; // D2..C#3
      const b1 = bass(r1), b2 = ch[1] === ch[0] ? b1 + 7 : bass(r2);
      if (S.drum === 'sea') { ev.push({ t: T, d: 1.8, ch: 'bass', m: b1, v: 1 }); ev.push({ t: T + 2, d: 1.8, ch: 'bass', m: b2, v: .9 }); }
      else {
        ev.push({ t: T, d: .9, ch: 'bass', m: b1, v: 1 }); ev.push({ t: T + 1, d: .4, ch: 'bass', m: b1 + 12, v: .5 });
        ev.push({ t: T + 2, d: .9, ch: 'bass', m: b2, v: .95 });
        if (last) { const nx = b2 > b1 ? -1 : 1, p1 = musStep(b2, nx), p2 = musStep(p1, nx); ev.push({ t: T + 3, d: .45, ch: 'bass', m: p1, v: .8 }); ev.push({ t: T + 3.5, d: .45, ch: 'bass', m: p2, v: .85 }); } // walk down (or up) the scale into the next section
        else ev.push({ t: T + 3, d: .4, ch: 'bass', m: b2 + 12, v: .5 });
      }
      /* drums: a military side drum. 16 steps a bar: K kick, S snare, s ghost, R a roll */
      const pat = {
        march: last ? 'K...S.s.K.s.RRRR' : 'K...S..sK.s.S.ss',
        full: bi === 0 ? 'C...S..sK.s.S.ss' : last ? 'K.s.S.s.KRRRRRRR' : 'K.s.S..sK.s.S.sS',
        sea: bi % 2 === 0 ? 'H.......s.......' : '........s...s...',
        roll: last ? 'RRRRRRRRRRRRK...' : bi === 0 ? 'C...s.s.S...s.s.' : 'K...s.s.S...s.ss',
      }[S.drum];
      for (let i = 0; i < 16; i++) { const c = pat[i]; if (c !== '.') ev.push({ t: T + i / 4, ch: 'drum', k: c, v: c === 'R' ? .45 + .5 * i / 16 : 1 }); }
    });
    t += bars.length * 4;
  }
  ev.sort((a, b) => a.t - b.t);
  MUS.ev = ev; MUS.len = t; MUS.loopAt = loopAt;
}
/* chip waveforms: pulse waves of a given duty, and a 4-bit stepped triangle */
function musWaves(ctx) {
  const N = 48, pulse = duty => { const re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) { re[n] = Math.sin(2 * Math.PI * n * duty) / (Math.PI * n); im[n] = (1 - Math.cos(2 * Math.PI * n * duty)) / (Math.PI * n); }
    return ctx.createPeriodicWave(re, im); };
  const S = 256, tri = new Float32Array(S); for (let i = 0; i < S; i++) { const p = i / S, v = p < .5 ? p * 2 : 2 - p * 2; tri[i] = Math.round(v * 15) / 7.5 - 1; } // 16 steps, like the old sound chips
  const re = new Float32Array(32), im = new Float32Array(32);
  for (let n = 1; n < 32; n++) { let a = 0, b = 0; for (let i = 0; i < S; i++) { const w = 2 * Math.PI * n * i / S; a += tri[i] * Math.cos(w); b += tri[i] * Math.sin(w); } re[n] = a / S; im[n] = b / S; }
  return { p25: pulse(.25), p125: pulse(.125), p50: pulse(.5), tri: ctx.createPeriodicWave(re, im) };
}
function musInit() {
  const ctx = AU.ctx; if (!ctx || MUS.bus) return;
  MUS.waves = musWaves(ctx); musBuild();
  MUS.bus = ctx.createGain(); MUS.bus.gain.value = 0;
  /* gentle tone shaping so it sits behind the guns: a soft top end and a short hall echo on the tune */
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = .3;
  MUS.bus.connect(lp); lp.connect(AU.master);
  MUS.lead = ctx.createGain(); MUS.lead.connect(MUS.bus);
  const dl = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain(), dlp = ctx.createBiquadFilter();
  dl.delayTime.value = MUS_B * .75; fb.gain.value = .28; wet.gain.value = .22; dlp.type = 'lowpass'; dlp.frequency.value = 2600;
  MUS.lead.connect(dl); dl.connect(dlp); dlp.connect(fb); fb.connect(dl); dlp.connect(wet); wet.connect(MUS.bus);
}
/* the tune plays on menus, the shop, the skill tree and pause, and fades out while a wave is being fought */
function musBattle() { return typeof GAME !== 'undefined' && (GAME.state === 'wave' || GAME.state === 'cleared'); }
function musTarget() { return musBattle() ? 0 : musVol(); }
function musVol() { return (typeof SET !== 'undefined' && SET.music != null ? SET.music : 1) * .24; }
function musNote(e, at) {
  const ctx = AU.ctx, W = MUS.waves, dur = e.d * MUS_B;
  if (e.ch === 'drum') return musDrum(e, at);
  const o = ctx.createOscillator(), g = ctx.createGain();
  const cfg = { lead: [W.p25, .34, .9, MUS.lead], harm: [W.p125, .2, .85, MUS.bus], oct: [W.p50, .11, .8, MUS.bus], bass: [W.tri, .38, .92, MUS.bus] }[e.ch];
  o.setPeriodicWave(cfg[0]); const f = musHz(e.m);
  o.frequency.setValueAtTime(f, at);
  if (e.tr) { // cadential trill: flick to the note above and back in 32nds, settling on the note for the last eighth
    const up = musHz(musUpper(e.m)), st = MUS_B / 8; let k = 0;
    for (let x = at; x < at + dur - MUS_B * .5; x += st, k++) o.frequency.setValueAtTime(k % 2 ? f : up, x);
    o.frequency.setValueAtTime(f, at + dur - MUS_B * .5);
  } else if (e.ch === 'lead' && e.d >= 1) { // a little singer's vibrato on held notes, coming in after a moment
    const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 5.6; lg.gain.setValueAtTime(0, at); lg.gain.linearRampToValueAtTime(f * .006, at + Math.min(.45, dur * .6));
    lfo.connect(lg); lg.connect(o.frequency); lfo.start(at); lfo.stop(at + dur + .05);
  }
  const v = cfg[1] * e.v, gate = Math.max(.05, dur * cfg[2]);
  g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .006);
  g.gain.linearRampToValueAtTime(v * (e.ch === 'bass' ? .8 : .62), at + Math.min(.12, gate * .5)); // chip-style volume envelope: a bright start, then hold
  g.gain.setValueAtTime(v * (e.ch === 'bass' ? .8 : .62), at + gate - .012); g.gain.linearRampToValueAtTime(0, at + gate);
  o.connect(g); g.connect(cfg[3]); o.start(at); o.stop(at + gate + .02);
}
function musDrum(e, at) {
  const ctx = AU.ctx, k = e.k;
  if (k === 'K') { // bass drum: a fast triangle pitch drop
    const o = ctx.createOscillator(), g = ctx.createGain(); o.setPeriodicWave(MUS.waves.tri);
    o.frequency.setValueAtTime(150, at); o.frequency.exponentialRampToValueAtTime(42, at + .12);
    g.gain.setValueAtTime(.55, at); g.gain.exponentialRampToValueAtTime(.001, at + .2); o.connect(g); g.connect(MUS.bus); o.start(at); o.stop(at + .22); return;
  }
  const s = ctx.createBufferSource(); s.buffer = MUS.nz || (MUS.nz = musNoise(ctx));
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  const P = { S: ['bandpass', 2100, .9, .3, .14], s: ['bandpass', 2400, .9, .1, .07], R: ['bandpass', 2300, .8, .22 * e.v, .06], C: ['highpass', 4500, .5, .16, 1.1], H: ['highpass', 6000, .4, .05, .9] }[k];
  f.type = P[0]; f.frequency.value = P[1]; f.Q.value = P[2];
  g.gain.setValueAtTime(P[3], at); g.gain.exponentialRampToValueAtTime(.001, at + P[4]);
  s.connect(f); f.connect(g); g.connect(MUS.bus); s.start(at, Math.random() * .5); s.stop(at + P[4] + .02);
  if (k === 'S') { const o = ctx.createOscillator(), og = ctx.createGain(); o.setPeriodicWave(MUS.waves.tri); o.frequency.setValueAtTime(220, at); o.frequency.exponentialRampToValueAtTime(140, at + .05); og.gain.setValueAtTime(.18, at); og.gain.exponentialRampToValueAtTime(.001, at + .08); o.connect(og); og.connect(MUS.bus); o.start(at); o.stop(at + .1); }
  if (k === 'R') { const s2 = ctx.createBufferSource(); s2.buffer = MUS.nz; s2.connect(f); s2.start(at + MUS_B / 8, Math.random() * .5); s2.stop(at + MUS_B / 8 + .06); } // two strokes per step: a closed roll
}
function musNoise(ctx) { // the old chips' noise: random levels held for a few samples, slightly metallic
  const n = ctx.sampleRate, b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); let v = 0;
  for (let i = 0; i < n; i++) { if (i % 3 === 0) v = Math.random() < .5 ? -1 : 1; d[i] = v; } return b;
}
function musTick() {
  const ctx = AU.ctx; if (!ctx || !MUS.on) return;
  const now = ctx.currentTime, ahead = now + .35;
  const tg = musTarget(); if (tg !== MUS.tg && now >= (VOX.busy || 0)) { MUS.tg = tg; MUS.bus.gain.cancelScheduledValues(now); MUS.bus.gain.setTargetAtTime(tg, now, tg ? .6 : .35); }
  if (MUS.t0 + (MUS.ev[MUS.idx] ? MUS.ev[MUS.idx].t : MUS.len) * MUS_B < now - .25) { // fell behind (a hidden tab): pick up again from here
    const b = (now - MUS.t0) / MUS_B; while (MUS.idx < MUS.ev.length && MUS.ev[MUS.idx].t < b) MUS.idx++;
  }
  for (;;) {
    if (MUS.idx >= MUS.ev.length) { // loop from the theme
      MUS.t0 += (MUS.len - MUS.loopAt) * MUS_B; MUS.loop++; MUS.idx = MUS.ev.findIndex(e => e.t >= MUS.loopAt);
    }
    const e = MUS.ev[MUS.idx], at = MUS.t0 + e.t * MUS_B;
    if (at > ahead) break;
    if (at > now - .05) try { musNote(e, at); } catch (_) { }
    MUS.idx++;
  }
}
function musStart() {
  if (!musDev() || !AU.ctx) return; musInit(); if (MUS.on) return;
  MUS.on = true; MUS.idx = 0; MUS.loop = 0; MUS.t0 = AU.ctx.currentTime + .15;
  MUS.bus.gain.cancelScheduledValues(AU.ctx.currentTime); MUS.bus.gain.setValueAtTime(0, AU.ctx.currentTime); MUS.bus.gain.linearRampToValueAtTime(MUS.tg = musTarget(), AU.ctx.currentTime + 1.5);
  MUS.timer = setInterval(musTick, 60); musTick();
}
function musStop() { if (!MUS.on) return; MUS.on = false; clearInterval(MUS.timer); if (MUS.bus) { const t = AU.ctx.currentTime; MUS.bus.gain.cancelScheduledValues(t); MUS.bus.gain.setValueAtTime(MUS.bus.gain.value, t); MUS.bus.gain.linearRampToValueAtTime(0, t + .4); } }
function musApply() { if (!AU.ctx) return; const want = musDev() && (SET.music == null || SET.music > 0); if (want && !MUS.on) musStart(); else if (!want) musStop(); if (MUS.on && MUS.bus) MUS.bus.gain.setTargetAtTime(MUS.tg = musTarget(), AU.ctx.currentTime, .2); }
/* start with the first sound the game makes (browsers only allow audio after a tap or click) */
{ const i0 = AU.init.bind(AU); AU.init = function () { i0(); try { musApply(); } catch (_) { } }; }
addEventListener('pointerdown', () => { if (musDev() && AU.ctx && !MUS.on) musApply(); });
Object.assign(window.REFORT, { MUS, musStart, musStop, musApply, musInit, musNote, musVol, AU, MUS_B });
