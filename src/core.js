'use strict';
// ================= utilities =================
const $ = s => document.querySelector(s);
const R = Math.random, rr = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rr(a, b + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const pick = a => a[Math.floor(R() * a.length)];
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const MOBILE = matchMedia('(pointer:coarse)').matches || /Android|iPhone|iPad/i.test(navigator.userAgent);
const CLIFF = 12;
var JF = { on: false }; // dev mode jet flight state (jetfly.js)
let seed = 1;
const srnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const srr = (a, b) => a + srnd() * (b - a);

// ================= save =================
const SAVE_KEY = 'refort.v1';
let save = { points: 0, owned: [], best: 0, runs: 0, muted: false, total: 0 };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) { }
/* V3 wave unlocks, prepared now and switched on with the V3 release (V3_LIVE). Clear a wave once (save.cleared keeps the highest wave ever
   cleared) and that part of the game opens for good: the airfield and its aircraft at 10, the Harbour master and the navy at 15, and at 20
   the Cliff defence update, when the St George's flags along the clifftop become turret slots (CLIFF_SLOTS in base.js holds their spots).
   Until then the airfield and the harbour are not built at all. Dev mode opens everything. */
const V3_LIVE = true; /* V3 went live on 19 Dec 2026 */
/* V4 prep (from 20 Dec 2026): new V4 features are built behind v4On(), so they only show in dev mode until V4_LIVE is switched on at release.
   Their notes are held back from the public update log until then. */
const V4_LIVE = true;
/* At release nobody is pushed on to 4.0 in the middle of a run. A player with a run in progress is asked once: start fresh on 4.0, or
   finish that run on the old version first (the hold). Until they answer, and while they hold, the game loads exactly as 3.x. */
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
const V4_GO = V4_LIVE || lsGet('refort.v4livetest') === '1';
const V4_MIDRUN = (() => { try { const d = JSON.parse(lsGet('refort.run.v1')); return d && d.wave >= 1 && d.weapon ? d.wave : 0; } catch (e) { return 0; } })();
if (V4_GO && !V4_MIDRUN && lsGet('refort.v4seen') !== '1') { lsSet('refort.v4seen', '1'); lsSet('refort.v4hold', null); } /* nothing in progress: straight on to 4.0 */
const V4_ASK = V4_GO && lsGet('refort.v4seen') !== '1' && V4_MIDRUN > 0, V4_HOLD = V4_GO && lsGet('refort.v4hold') === '1';
const v4On = () => devSave() || (V4_GO && !V4_ASK && !V4_HOLD);
/* Update 6: the rolling sea, the skill tree that reveals itself and the pet dragon. The developer panel can still switch each one back to compare */
const V6_LIVE = true;
const v6Go = k => devSave() ? lsGet(k) !== '0' : V6_LIVE && v4On();
const UNLOCKS = { air: { wave: 10, name: 'The airfield and its aircraft' }, navy: { wave: 15, name: 'The Harbour master and the navy' }, cliff: { wave: 20, name: 'Cliff defence: turret slots along the clifftop' } };
function devSave() { try { return localStorage.getItem('refort.dev') === '1'; } catch (e) { return false; } }
/* save.best (the most waves survived in a run) counts as well, for players who were past a wave before save.cleared was kept */
function unlocked(k) { return devSave() || (V3_LIVE && Math.max(save.cleared | 0, save.best | 0) >= UNLOCKS[k].wave); }
// player settings (see settings.js for the menu)
/* Potato quality (settings.js): the lowest graphics tier, for really slow computers. Read all over the game to thin out the work */
var POTATO = false, POTATO_F = 0;
const SET_DEF = { sea: 'auto', crit: true, critN: 10, slow: .1, quality: 'high', fx: 1, shake: true, vol: 1, music: .5, voice: true, sens: 1, invY: false, ft: true, fps: false };
var SET = Object.assign({}, SET_DEF); try { const sv = JSON.parse(localStorage.getItem('refort.settings') || '{}'); if (sv.slow && !sv.sv) sv.slow = { .35: .2, .2: .1, .1: .05 }[sv.slow] || sv.slow; /* slow motion got slower in v1.46 */ Object.assign(SET, sv); } catch (e) { }
SET.sv = 2;
var KC = { on: false, slow: 1 }; // critical-hit camera state
/* lifetime skill points earned: every rise in the banked total between two saves counts (take-backs and resets step ptsSeen themselves, so they do not) */
function ptsTrack() { if (!save) return; if (typeof save.ptsSeen !== 'number') save.ptsSeen = save.points | 0; if (save.points > save.ptsSeen) save.earned = (save.earned | 0) + (save.points - save.ptsSeen); save.ptsSeen = save.points | 0; }
function persist() { try { ptsTrack(); localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }

// ================= renderer =================
if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
const cv = $('#cv');
const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !MOBILE, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOBILE ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
const scene = new THREE.Scene();
const FOG = new THREE.Color(0xc4d6dc);
scene.fog = new THREE.Fog(FOG, 170, 440);
const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 2600);
const CAM = { pos: new THREE.Vector3(), tgt: new THREE.Vector3(), shake: 0 };

// ================= textures =================
function tex(w, h, fn, rx = 1, ry = 1, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  t.anisotropy = 4; return t;
}
function speckle(g, w, h, n, cols, a0, a1, s0, s1) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rr(a0, a1); g.fillStyle = pick(cols);
    const s = rr(s0, s1); g.fillRect(R() * w, R() * h, s, s);
  }
  g.globalAlpha = 1;
}
const TX = {};
TX.stone = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#e6e1d6'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 2600, ['#fff', '#b9b2a4', '#8f887c', '#d4cdbd'], .08, .35, 1, 3);
  speckle(g, w, h, 60, ['#5d5850', '#3f3b36'], .3, .6, 1, 3);
  g.strokeStyle = 'rgba(80,70,60,.18)'; g.lineWidth = 1;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); }
});
TX.wood = tex(64, 256, (g, w, h) => {
  g.fillStyle = '#d8d0c4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++) {
    g.strokeStyle = `rgba(70,45,25,${rr(.06, .25)})`; g.lineWidth = rr(.5, 2);
    const x = R() * w; g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * .05 + i) * 2, y); g.stroke();
  }
  speckle(g, w, h, 30, ['#4a3020'], .3, .6, 2, 4);
});
TX.grass = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#7da05a'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 900, ['#5f8a43', '#8fb465', '#6e9650', '#a6c47a', '#557a3a'], .25, .6, 3, 9);
  for (let i = 0; i < 2600; i++) {
    g.strokeStyle = pick(['#4d7434', '#9cc070', '#6a9448', '#b7cf8a']); g.globalAlpha = rr(.3, .8);
    const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(-2, 2), y - rr(2, 6)); g.stroke();
  }
  g.globalAlpha = 1;
}, 1, 1);
TX.chalk = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#f2efe6'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    g.fillStyle = `rgba(${ri(120, 170)},${ri(120, 165)},${ri(110, 150)},${rr(.05, .18)})`;
    const y = R() * h; g.fillRect(0, y, w, rr(1, 4));
  }
  speckle(g, w, h, 1800, ['#fff', '#d8d3c6', '#b8b2a3'], .1, .4, 1, 3);
  speckle(g, w, h, 70, ['#4b4a47', '#2e2d2b'], .4, .7, 2, 5);
  g.strokeStyle = 'rgba(90,85,75,.25)';
  for (let i = 0; i < 18; i++) { g.beginPath(); let x = R() * w; g.moveTo(x, 0); for (let y = 0; y < h; y += 12) { x += rr(-4, 4); g.lineTo(x, y); } g.stroke(); }
});
TX.slate = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#5b6470'; g.fillRect(0, 0, w, h);
  const rows = 10, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 8; c++) {
    const x = c * 18 + (r % 2) * 9;
    g.fillStyle = `hsl(${rr(205, 220)},${rr(8, 16)}%,${rr(30, 46)}%)`;
    g.fillRect(x + 1, r * rh + 1, 16, rh - 1);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, r * rh + rh - 2, 18, 2);
  }
});
TX.tile = tex(128, 128, (g, w, h) => {
  g.fillStyle = '#7a3524'; g.fillRect(0, 0, w, h);
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = -1; c < 10; c++) {
    const x = c * 14 + (r % 2) * 7;
    g.fillStyle = `hsl(${rr(8, 18)},${rr(45, 60)}%,${rr(30, 42)}%)`;
    g.beginPath(); g.ellipse(x + 7, r * rh + rh * .55, 6.5, rh * .55, 0, 0, TAU); g.fill();
  }
});
TX.shingle = tex(256, 256, (g, w, h) => {
  g.fillStyle = '#9a9184'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `hsl(${rr(25, 45)},${rr(5, 18)}%,${rr(40, 78)}%)`;
    g.beginPath(); g.ellipse(R() * w, R() * h, rr(2, 6), rr(1.5, 4), R() * 3, 0, TAU); g.fill();
  }
}, 1, 1);
TX.burlap = tex(64, 64, (g, w, h) => {
  g.fillStyle = '#d8c9a2'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,70,40,.35)';
  for (let i = 0; i < w; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); }
  speckle(g, w, h, 200, ['#a08a5c', '#eee0bb'], .2, .5, 1, 2);
});
TX.cloth = tex(64, 64, (g, w, h) => {
  g.fillStyle = '#e9e3d2'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 400, ['#cfc6ae', '#fff'], .2, .4, 1, 2);
});
TX.metal = tex(64, 64, (g, w, h) => {
  g.fillStyle = '#c8cacc'; g.fillRect(0, 0, w, h);
  speckle(g, w, h, 500, ['#9a9ca0', '#e8e9ea', '#7d8085'], .1, .3, 1, 3);
});
TX.deck = tex(64, 64, (g, w, h) => {
  g.fillStyle = '#8a8d90'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.25)';
  for (let y = 0; y < h; y += 4) for (let x = (y / 4 % 2) * 2; x < w; x += 4) g.fillRect(x, y, 2, 2);
}, 3, 3);
function heraldry(g, w, h, tail) {
  g.fillStyle = '#1e3a78'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c62f2a'; g.fillRect(0, h * .78, w, h * .22);
  g.fillStyle = '#f4efe2';
  const cx = w / 2, tw = w * .36, th = h * .38, by = h * .7;
  g.fillRect(cx - tw / 2, by - th, tw, th);
  for (let i = 0; i < 3; i++) g.fillRect(cx - tw / 2 + i * tw * .4, by - th - h * .06, tw * .2, h * .06);
  g.fillStyle = '#1e3a78'; g.beginPath(); g.arc(cx, by - th * .25, tw * .16, Math.PI, 0); g.fillRect(cx - tw * .16, by - th * .25, tw * .32, th * .25); g.fill();
  g.fillStyle = '#f4efe2';
  g.beginPath(); g.moveTo(0, h * .78); for (let x = 0; x <= w; x += w / 8) g.lineTo(x, h * .78 - ((x / (w / 8)) % 2 ? 6 : 0)); g.lineTo(w, h * .78); g.fill();
  g.strokeStyle = '#d9a63a'; g.lineWidth = Math.max(3, w * .03); g.strokeRect(2, 2, w - 4, h - 4);
  if (tail) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(w * .25, h); g.lineTo(w / 2, h * .88); g.lineTo(w * .75, h); g.fill(); g.globalCompositeOperation = 'source-over'; }
}
TX.banner = tex(128, 256, (g, w, h) => heraldry(g, w, h, true));
TX.flag = tex(256, 160, (g, w, h) => heraldry(g, w, h, false));
TX.cross = tex(192, 120, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8202f'; g.fillRect(w * .43, 0, w * .14, h); g.fillRect(0, h * .4, w, h * .2); });
TX.cloud = tex(128, 128, (g, w, h) => {
  for (let i = 0; i < 22; i++) {
    const x = rr(28, 100), y = rr(48, 84), r = rr(14, 30);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }
}, 1, 1);
for (const k of ['banner', 'flag', 'cross', 'cloud']) TX[k].wrapS = TX[k].wrapT = THREE.ClampToEdgeWrapping;

/* ================= V4 graphics pass (dev only until V4_LIVE): the same textures painted four times finer, each with a relief map =================
   The tones match the old ones, because the materials that use them tint them. TXB maps a texture's picture to its bump map, and
   std() below fits the bump map to any material that uses the picture. */
const HDG = typeof v4On === 'function' && v4On();
const TXB = new Map();
function bumpFor(t, scale, gain = 1.6, blur = 0) {
  const src = t.image, w = src.width, h = src.height, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  if (blur) g.filter = `blur(${blur}px)`; g.drawImage(src, 0, 0); g.filter = 'none';
  const im = g.getImageData(0, 0, w, h), d = im.data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; const mean = sum / (d.length / 4);
  for (let i = 0; i < d.length; i += 4) { const v = clamp(128 + ((d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) - mean) * gain, 0, 255); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(im, 0, 0);
  const b = new THREE.CanvasTexture(c); b.wrapS = b.wrapT = THREE.RepeatWrapping; b.anisotropy = 4; TXB.set(src, { t: b, s: scale }); return b;
}
function blotch(g, w, h, n, cols, r0, r1, a) { /* soft patches of colour that wrap round the edges, so the picture still tiles */
  for (let i = 0; i < n; i++) { const x = R() * w, y = R() * h, r = rr(r0, r1), c = pick(cols); for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) continue;
    const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
}
if (HDG) {
  const AN = t => { t.anisotropy = 8; return t; };
  TX.stone = AN(tex(512, 512, (g, w, h) => {
    g.fillStyle = '#e4dfd3'; g.fillRect(0, 0, w, h);
    blotch(g, w, h, 40, ['205,198,182', '238,234,224', '186,180,166'], 40, 120, .45); blotch(g, w, h, 14, ['176,178,150'], 20, 60, .22); // weathering, and a little lichen
    speckle(g, w, h, 26000, ['#fff', '#b9b2a4', '#8f887c', '#d4cdbd', '#a39c8e'], .08, .4, 1, 2.6);
    speckle(g, w, h, 500, ['#5d5850', '#3f3b36', '#6f695e'], .3, .65, 1, 3); // pits
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(70,62,52,${rr(.14, .32)})`; g.lineWidth = rr(.6, 1.4); g.beginPath(); let x = R() * w, y = R() * h, a = R() * TAU; g.moveTo(x, y); for (let k = 0; k < ri(5, 14); k++) { a += rr(-.7, .7); x += Math.cos(a) * rr(6, 16); y += Math.sin(a) * rr(6, 16); g.lineTo(x, y); } g.stroke(); } // hairline cracks
  }));
  bumpFor(TX.stone, .045, 2.2);
  TX.wood = AN(tex(256, 1024, (g, w, h) => {
    g.fillStyle = '#d6cdbf'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) { g.fillStyle = `rgba(${ri(120, 170)},${ri(90, 130)},${ri(60, 90)},${rr(.06, .16)})`; g.fillRect(i * w / 9 + rr(-6, 6), 0, w / 9 + rr(0, 10), h); }
    for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(70,45,25,${rr(.05, .24)})`; g.lineWidth = rr(.4, 1.8); const x = R() * w, wob = rr(1, 5), f = rr(.008, .03); g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= h; y += 12) g.lineTo(x + Math.sin(y * f + i) * wob, y); g.stroke(); } // grain
    for (let i = 0; i < 7; i++) { const x = rr(20, w - 20), y = R() * h, r = rr(5, 11); for (let k = 5; k > 0; k--) { g.strokeStyle = `rgba(60,36,18,${.12 + k * .06})`; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, r * k / 5 * .7, r * k / 5 * 1.6, 0, 0, TAU); g.stroke(); } g.fillStyle = 'rgba(52,30,14,.7)'; g.beginPath(); g.ellipse(x, y, r * .22, r * .45, 0, 0, TAU); g.fill(); } // knots
    speckle(g, w, h, 900, ['#4a3020', '#f2ebdd'], .08, .25, 1, 2);
  }));
  bumpFor(TX.wood, .04, 2);
  TX.grass = AN(tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#7da05a'; g.fillRect(0, 0, w, h);
    blotch(g, w, h, 70, ['98,138,66', '142,176,98', '118,150,76', '160,184,112'], 50, 170, .5); blotch(g, w, h, 26, ['176,170,104'], 20, 70, .25); // sun-bleached patches
    speckle(g, w, h, 7000, ['#5f8a43', '#8fb465', '#6e9650', '#a6c47a', '#557a3a'], .2, .5, 2, 7);
    for (let i = 0; i < 46000; i++) { g.strokeStyle = pick(['#4d7434', '#9cc070', '#6a9448', '#b7cf8a', '#3f6a2c', '#86ad5c']); g.globalAlpha = rr(.3, .85); g.lineWidth = rr(.6, 1.3);
      const x = R() * w, y = R() * h, l = rr(3, 11), b = rr(-3, 3); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b * .3, y - l * .6, x + b, y - l); g.stroke(); } // blades
    g.globalAlpha = 1; speckle(g, w, h, 500, ['#f4f2e2', '#f2dc6a', '#e9e2c8'], .5, .9, 1.2, 2.4); // daisies and buttercups, from a distance
  }, 1, 1));
  TX.chalk = AN(tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#f1eee5'; g.fillRect(0, 0, w, h);
    blotch(g, w, h, 60, ['226,222,208', '250,248,242', '208,204,190'], 60, 200, .5);
    for (let i = 0; i < 34; i++) { const y = R() * h, t = rr(1, 5); g.fillStyle = `rgba(${ri(150, 190)},${ri(150, 185)},${ri(135, 170)},${rr(.04, .12)})`; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .01 + i) * 4); for (let x = w; x >= 0; x -= 32) g.lineTo(x, y + t + Math.sin(x * .013 + i * 2) * 4); g.fill(); } // bedding planes
    for (let i = 0; i < 5; i++) { const y = R() * h; for (let x = 0; x < w; x += rr(14, 60)) { g.fillStyle = `rgba(${ri(50, 80)},${ri(50, 78)},${ri(48, 72)},${rr(.4, .75)})`; g.beginPath(); g.ellipse(x, y + Math.sin(x * .01 + i) * 4 + rr(-2, 2), rr(1.5, 5), rr(1.2, 3), R() * 3, 0, TAU); g.fill(); } } // bands of flint
    speckle(g, w, h, 30000, ['#fff', '#d8d3c6', '#b8b2a3'], .1, .4, 1, 3);
    g.lineWidth = 1; for (let i = 0; i < 80; i++) { g.strokeStyle = `rgba(90,85,75,${rr(.12, .3)})`; g.beginPath(); let x = R() * w, y0 = R() * h; g.moveTo(x, y0); for (let y = y0; y < y0 + rr(80, 420); y += 12) { x += rr(-4, 4); g.lineTo(x, y); } g.stroke(); } // joints
    for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h, gr = g.createLinearGradient(0, y, 0, y + 160); gr.addColorStop(0, `rgba(${ri(120, 150)},${ri(125, 150)},${ri(90, 110)},${rr(.1, .22)})`); gr.addColorStop(1, 'rgba(130,130,100,0)'); g.fillStyle = gr; g.fillRect(x, y, rr(6, 26), 160); } // rain streaks and algae
  }));
  bumpFor(TX.chalk, .05, 2.4, 1);
  TX.slate = AN(tex(512, 512, (g, w, h) => {
    g.fillStyle = '#4a525c'; g.fillRect(0, 0, w, h); const rows = 14, rh = h / rows, cw = w / 10;
    for (let r = 0; r < rows; r++) for (let c = -1; c < 11; c++) { const x = c * cw + (r % 2) * cw / 2, y = r * rh, l = rr(30, 46);
      const gr = g.createLinearGradient(0, y, 0, y + rh); gr.addColorStop(0, `hsl(${rr(205, 222)},${rr(8, 16)}%,${l + 6}%)`); gr.addColorStop(1, `hsl(${rr(205, 222)},${rr(8, 16)}%,${l - 5}%)`); g.fillStyle = gr; g.fillRect(x + 1.5, y + 1, cw - 3, rh - 1);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x, y + rh - 3, cw, 3); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 1.5, y + 1, cw - 3, 1.5); if (R() < .25) { g.fillStyle = 'rgba(120,150,110,.18)'; g.fillRect(x + 2, y + rh * .5, cw - 4, rh * .4); } } // moss in the laps
    speckle(g, w, h, 5000, ['#2c3138', '#7d8794'], .08, .25, 1, 2);
  }));
  bumpFor(TX.slate, .08, 2.2);
  TX.tile = AN(tex(512, 512, (g, w, h) => {
    g.fillStyle = '#5e2618'; g.fillRect(0, 0, w, h); const rows = 12, rh = h / rows, cw = w / 12;
    for (let r = 0; r < rows; r++) for (let c = -1; c < 13; c++) { const x = c * cw + (r % 2) * cw / 2, cy = r * rh + rh * .5, hue = rr(8, 20), l = rr(30, 44);
      const gr = g.createLinearGradient(x, 0, x + cw, 0); gr.addColorStop(0, `hsl(${hue},${rr(45, 60)}%,${l - 8}%)`); gr.addColorStop(.45, `hsl(${hue},${rr(45, 60)}%,${l + 7}%)`); gr.addColorStop(1, `hsl(${hue},50%,${l - 10}%)`); g.fillStyle = gr;
      g.beginPath(); g.ellipse(x + cw / 2, cy, cw * .47, rh * .62, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(x + cw / 2, cy + rh * .55, cw * .47, rh * .12, 0, 0, TAU); g.fill(); }
    speckle(g, w, h, 4000, ['#3a140c', '#c98a6a'], .08, .22, 1, 2);
  }));
  bumpFor(TX.tile, .1, 2);
  TX.shingle = AN(tex(512, 512, (g, w, h) => {
    g.fillStyle = '#8f8678'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const x = R() * w, y = R() * h, rx = rr(2, 7), ry = rr(1.5, 4.5), a = R() * 3, l = rr(40, 80); g.fillStyle = `hsl(${rr(22, 46)},${rr(5, 20)}%,${l}%)`; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(x - rx * .25, y - ry * .3, rx * .4, ry * .3, a, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,34,26,.35)'; g.lineWidth = .7; g.beginPath(); g.ellipse(x, y, rx, ry, a, .4, 2.6); g.stroke(); } // pebbles, each with a highlight and a shadowed edge
  }, 1, 1));
  bumpFor(TX.shingle, .1, 1.8);
  TX.burlap = AN(tex(256, 256, (g, w, h) => {
    g.fillStyle = '#d8c9a2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 4) { g.strokeStyle = `rgba(90,70,40,${rr(.25, .45)})`; g.lineWidth = rr(1, 1.8); g.beginPath(); g.moveTo(i + rr(-.5, .5), 0); g.lineTo(i + rr(-.5, .5), h); g.stroke(); g.beginPath(); g.moveTo(0, i + rr(-.5, .5)); g.lineTo(w, i + rr(-.5, .5)); g.stroke(); }
    speckle(g, w, h, 3000, ['#a08a5c', '#eee0bb'], .2, .5, 1, 2);
  }));
  bumpFor(TX.burlap, .05, 2);
  TX.metal = AN(tex(256, 256, (g, w, h) => {
    g.fillStyle = '#c8cacc'; g.fillRect(0, 0, w, h); blotch(g, w, h, 30, ['176,180,184', '226,228,230'], 20, 70, .4);
    for (let i = 0; i < 900; i++) { g.strokeStyle = `rgba(${R() < .5 ? '255,255,255' : '90,94,100'},${rr(.05, .2)})`; g.lineWidth = rr(.4, 1); const y = R() * h, x = R() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rr(20, 120), y + rr(-1, 1)); g.stroke(); } // brushed, with scratches
    speckle(g, w, h, 2500, ['#9a9ca0', '#e8e9ea', '#7d8085'], .08, .25, 1, 2);
  }));
}

// ================= shared geometry & materials =================
const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(.5, .5, 1, 10),
  cyl6: new THREE.CylinderGeometry(.5, .5, 1, 7),
  cone: new THREE.ConeGeometry(.5, 1, 10),
  cone4: new THREE.ConeGeometry(.5, 1, 4),
  sph: new THREE.SphereGeometry(.5, 10, 8),
  bag: new THREE.SphereGeometry(.5, 9, 6),
  prism: new THREE.CylinderGeometry(.5, .5, 1, 3),
  rock: new THREE.DodecahedronGeometry(.5, 0),
};
const MT = {};
const std = (o) => { if (HDG && o && o.map && !o.bumpMap && o.map.image && !MOBILE) { const b = TXB.get(o.map.image); if (b) { o.bumpMap = b.t; o.bumpScale = b.s; } } return new THREE.MeshStandardMaterial(o); };
MT.stone = std({ map: TX.stone, roughness: .93 });
MT.mortar = std({ color: 0x5e5850, roughness: 1 });
MT.wood = std({ map: TX.wood, roughness: .85 });
MT.slate = std({ map: TX.slate, roughness: .7, metalness: .05 });
MT.tile = std({ map: TX.tile, roughness: .8 });
MT.bag = std({ map: TX.burlap, roughness: 1 });
MT.cloth = std({ map: TX.cloth, roughness: .95, side: THREE.DoubleSide });
MT.metal = std({ map: TX.metal, color: 0x6b7077, roughness: .45, metalness: .75 });
MT.iron = std({ color: 0x2b2d30, roughness: .55, metalness: .6 });
MT.gold = std({ color: 0xd9a63a, roughness: .35, metalness: .9 });
MT.glow = new THREE.MeshBasicMaterial({ color: 0xffb347 });
MT.dark = std({ color: 0x15130f, roughness: 1 });
MT.paint = std({ color: 0xffffff, roughness: .6 });
MT.banner = std({ map: TX.banner, side: THREE.DoubleSide, roughness: .9, transparent: true, alphaTest: .5 });
MT.flag = std({ map: TX.flag, side: THREE.DoubleSide, roughness: .9 });
MT.cross = std({ map: TX.cross, side: THREE.DoubleSide, roughness: .9 });
MT.water = std({ color: 0x2a5d6e, roughness: .2, metalness: .1 });
const matCache = new Map();
function matC(c, o = {}) {
  const k = c + JSON.stringify(o);
  if (!matCache.has(k)) matCache.set(k, std(Object.assign({ color: c, roughness: .6 }, o)));
  return matCache.get(k);
}
function mesh(geo, mat, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, parent) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx, ry, rz);
  m.castShadow = true; m.receiveShadow = true; if (parent) parent.add(m); return m;
}

/* V4: weathered masonry. Blocks sit closer in tone, go damp and mossy toward the ground, pale and sun-bleached higher up, with the odd
   lichen-stained or soot-dark stone. Driven by a hash of the block's position, so a wall looks the same every time it is built */
const _sa = new THREE.Color(), _sb = new THREE.Color();
function stoneAge(col, x, y, z) {
  const h = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1, h2 = Math.abs(Math.sin(x * 4.1 + z * 9.7 + y * 1.3) * 9731.77) % 1;
  const up = clamp((y - CLIFF) / 7, 0, 1), streak = .5 + .5 * Math.sin(x * .9 + z * 1.3) * Math.sin(x * .23 - z * .31 + 1.7);
  _sa.set(col).lerp(_sb.set(0xcdc5b3), .5); // pull the palette together
  _sa.multiplyScalar(lerp(.74, 1.03, Math.pow(up, .7)) * lerp(.93, 1, streak));
  _sa.lerp(_sb.set(0x7d8a5c), (1 - up) * (1 - up) * (.18 + .3 * h2)); // moss low down
  if (h < .06) _sa.lerp(_sb.set(0xb9b27a), .35); else if (h < .11) _sa.multiplyScalar(.86); else if (h > .95) _sa.lerp(_sb.set(0xe9e4d6), .4);
  return _sa.getHex();
}
// ================= instanced kit (for detailed bases) =================
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
class Kit {
  constructor() { this.b = new Map(); this.extra = []; }
  add(geo, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0, col = 0xffffff) {
    if (HDG && mat === MT.stone) col = stoneAge(col, x, y, z);
    const k = geo.uuid + '|' + mat.uuid;
    if (!this.b.has(k)) this.b.set(k, { geo, mat, list: [] });
    this.b.get(k).list.push([x, y, z, sx, sy, sz, rx, ry, rz, col]);
  }
  box(mat, x, y, z, sx, sy, sz, ry = 0, col = 0xffffff) { this.add(G.box, mat, x, y, z, sx, sy, sz, 0, ry, 0, col); }
  obj(o) { this.extra.push(o); return o; }
  build() {
    const grp = new THREE.Group();
    for (const { geo, mat, list } of this.b.values()) {
      const im = new THREE.InstancedMesh(geo, mat, list.length);
      list.forEach((d, i) => {
        _e.set(d[6], d[7], d[8], 'YXZ'); _q.setFromEuler(_e);
        _m4.compose(_v.set(d[0], d[1], d[2]), _q, _s.set(d[3], d[4], d[5]));
        im.setMatrixAt(i, _m4); im.setColorAt(i, _c.set(d[9]));
      });
      im.castShadow = im.receiveShadow = true;
      im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
      im.computeBoundingSphere && im.computeBoundingSphere();
      grp.add(im);
    }
    for (const o of this.extra) grp.add(o);
    return grp;
  }
}

// ================= geometry merge for boats =================
function mergeByMaterial(root) {
  root.updateMatrixWorld(true);
  const buckets = new Map(), keep = [];
  root.traverse(o => {
    if (o === root) return;
    if (o.userData.keep) { keep.push(o); return; }
    if (!o.isMesh) return;
    let p = o.parent, inKeep = false; while (p && p !== root) { if (p.userData.keep) inKeep = true; p = p.parent; }
    if (inKeep) return;
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(o.matrixWorld);
    buckets.get(o.material).push(g);
  });
  const out = new THREE.Group();
  for (const [mat, gs] of buckets) {
    let n = 0; for (const g of gs) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
    for (const g of gs) {
      pos.set(g.attributes.position.array, o * 3);
      if (g.attributes.normal) nor.set(g.attributes.normal.array, o * 3);
      o += g.attributes.position.count; g.dispose();
    }
    const mg = new THREE.BufferGeometry();
    mg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    mg.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    mg.computeBoundingSphere();
    const m = new THREE.Mesh(mg, mat); m.castShadow = true; m.receiveShadow = false; out.add(m);
  }
  for (const k of keep) {
    k.matrixWorld.decompose(k.position, k.quaternion, k.scale);
    out.add(k);
  }
  return out;
}

// ================= particles =================
class PSys {
  constructor(max, blending) {
    this.max = max; this.L = []; this.F = [];
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3); this.col = new Float32Array(max * 4); this.siz = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('c', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('s', new THREE.BufferAttribute(this.siz, 1).setUsage(THREE.DynamicDrawUsage));
    this.g = g;
    this.mat = new THREE.ShaderMaterial({
      uniforms: { k: { value: 400 }, fk: { value: 0 }, fn: { value: 28 }, ff: { value: 150 } }, /* fk: how thick the weather fog is; wakes, spray and smoke fade into it with distance as the boats do */
      vertexShader: 'attribute vec4 c;attribute float s;varying vec4 vc;uniform float k;uniform float fk;uniform float fn;uniform float ff;void main(){vc=c;vec4 mv=modelViewMatrix*vec4(position,1.);vc.a*=1.-fk*(.25+.75*smoothstep(fn,ff,-mv.z));gl_PointSize=clamp(s*k/-mv.z,0.,256.);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying vec4 vc;void main(){vec2 p=gl_PointCoord-.5;float d=length(p);if(d>.5)discard;gl_FragColor=vec4(vc.rgb,vc.a*smoothstep(.5,.12,d));}',
      transparent: true, depthWrite: false, blending
    });
    this.pts = new THREE.Points(g, this.mat); this.pts.frustumCulled = false; this.pts.renderOrder = 5;
    scene.add(this.pts);
  }
  add(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, drag = 0, grav = 0) {
    if (this.L.length >= this.max) return;
    if (POTATO && (this.sk = ((this.sk | 0) + 1) % 3)) return; /* potato quality: only every third particle is made */
    const p = this.F.pop() || {}; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.t = 0; p.life = life; p.s0 = s0; p.s1 = s1; p.r = r; p.g = g; p.b = b; p.a = a; p.drag = drag; p.grav = grav; this.L.push(p); /* spent particles are used again, so a busy wave leaves no litter to clear up */
  }
  update(dt) {
    const L = this.L; let j = 0;
    { const U = this.mat.uniforms, fk = typeof WX !== 'undefined' && WX ? WX.fogK || 0 : 0; U.fk.value = Math.min(1, fk * 1.15); if (fk > 0 && typeof scene !== 'undefined' && scene.fog) { U.fn.value = scene.fog.near * .8; U.ff.value = scene.fog.far * .9; } }
    for (let i = 0; i < L.length; i++) {
      const p = L[i]; p.t += dt; if (p.t >= p.life) { this.F.push(p); continue; }
      const f = Math.max(0, 1 - p.drag * dt);
      p.vx *= f; p.vy = p.vy * f - p.grav * dt; p.vz *= f;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const u = p.t / p.life;
      this.pos[j * 3] = p.x; this.pos[j * 3 + 1] = p.y; this.pos[j * 3 + 2] = p.z;
      this.col[j * 4] = p.r; this.col[j * 4 + 1] = p.g; this.col[j * 4 + 2] = p.b;
      this.col[j * 4 + 3] = p.a * (u < .1 ? u * 10 : 1) * (1 - u);
      this.siz[j] = lerp(p.s0, p.s1, u);
      L[j++] = p;
    }
    L.length = j;
    this.g.setDrawRange(0, j);
    this.pts.visible = j > 0; if (!j) return;
    for (const k of ['position', 'c', 's']) { const a = this.g.attributes[k]; a.updateRange.count = j * a.itemSize; a.needsUpdate = true; } /* only the live ones are sent to the graphics card */
  }
}
const FX = new PSys(MOBILE ? 2500 : 5000, THREE.NormalBlending);
const FXA = new PSys(MOBILE ? 1200 : 2500, THREE.AdditiveBlending);
function puff(x, y, z, n, o) {
  n = Math.max(1, Math.round(n * SET.fx * (POTATO ? .5 : 1)));
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, sp = rr(o.sp0 || 0, o.sp1 || 2);
    (o.add ? FXA : FX).add(x + rr(-1, 1) * (o.j || 0), y + rr(-1, 1) * (o.j || 0) * .5, z + rr(-1, 1) * (o.j || 0),
      Math.cos(a) * sp, rr(o.up0 || 0, o.up1 || 1), Math.sin(a) * sp,
      rr(o.l0 || .5, o.l1 || 1), o.s0 || 1, o.s1 || 2, o.r, o.g, o.b, o.a || 1, o.drag || 1, o.grav || 0);
  }
}

// ================= audio =================
const AU = {
  ctx: null, master: null, nb: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C(); this.master = this.ctx.createGain(); this.master.gain.value = save.muted ? 0 : .5 * SET.vol; this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = R() * 2 - 1; this.nb = b;
      // ambient surf
      const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true;
      const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 380;
      const gn = this.ctx.createGain(); gn.gain.value = .07;
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = .12; const lg = this.ctx.createGain(); lg.gain.value = .04;
      lfo.connect(lg); lg.connect(gn.gain); lfo.start();
      s.connect(f); f.connect(gn); gn.connect(this.master); s.start();
    } catch (e) { this.ctx = null; }
  },
  mute(m) { save.muted = m; persist(); if (this.master) this.master.gain.value = m ? 0 : .5 * SET.vol; },
  noise(dur, type, freq, vol, q = 1, delay = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(); s.buffer = this.nb; s.playbackRate.value = rr(.8, 1.2);
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t, R()); s.stop(t + dur + .05);
  },
  tone(f0, f1, dur, vol, type = 'sine', delay = 0) {
    if (!this.ctx) return; const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + .05);
  },
  gun() { this.noise(.5, 'lowpass', 700, .7); this.tone(110, 40, .35, .5); },
  boom(v = 1) { this.noise(.9 * v, 'lowpass', 420, .55 * v); this.tone(70, 30, .5, .4 * v); },
  splash() { this.noise(.45, 'bandpass', 900, .25, .7, .02); },
  mg() { this.noise(.06, 'highpass', 1400, .18); },
  cannon() { this.noise(.4, 'lowpass', 900, .35); this.tone(160, 60, .2, .25); },
  rocket() { this.noise(.6, 'bandpass', 1600, .2, .5); },
  hit() { this.noise(.12, 'bandpass', 2200, .2, 2); },
  alarm() { this.tone(520, 380, .35, .18, 'square'); this.tone(520, 380, .35, .14, 'square', .4); },
  coin() { this.tone(1200, 1800, .12, .06, 'triangle'); },
  build() { for (let i = 0; i < 6; i++) this.noise(.15, 'bandpass', 600 + i * 120, .25, 2, i * .12); },
  ui() { this.tone(660, 880, .07, .08, 'triangle'); },
};
