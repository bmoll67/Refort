/* ================= The pet dragon: its models (egg, baby, adolescent, adult) =================
   Nothing here is downloaded: each body is sculpted from soft blobs of muscle and bone (a distance field), wrapped in one unbroken skin,
   and hung on a skeleton of 60-odd bones. The three ages are the same animal with different proportions (DRG_P). Work is cut into slices
   (generators), so a dragon is built over many frames without a stutter.
   Model space: +z is forward, +y up, the feet stand at y = 0, and one unit is roughly a metre on a horse-sized dragon. */
const DRG_P = {
  baby: { neck: .42, nr: .86, head: 1.66, snout: .62, body: .84, bl: .64, tail: .44, tr: .92, leg: .50, lr: .98, wing: .36, horn: .16, spike: .30, eye: 1.5, claw: .55, mus: .25, cell: .0245, hcell: .0130, frill: .5, sc: 1.7, belly: 1.12, tooth: .45 },
  teen: { neck: 1.0, nr: .76, head: .98, snout: .92, body: .76, bl: .90, tail: .92, tr: .80, leg: 1.0, lr: .74, wing: .80, horn: .55, spike: .7, eye: 1.12, claw: .85, mus: .8, cell: .0255, hcell: .0108, frill: .85, sc: 1.18, belly: .92, tooth: .85 },
  adult: { neck: 1.10, nr: 1.08, head: 1.14, snout: 1.02, body: 1.16, bl: 1.08, tail: 1.05, tr: 1.08, leg: 1.06, lr: 1.24, wing: 1.12, horn: 1.12, spike: 1.1, eye: .92, claw: 1.15, mus: 1.1, cell: .0285, hcell: .0112, frill: 1.1, sc: 1, belly: 1, tooth: 1.1 },
};
const DRG_NN = 6, DRG_NT = 11; // bones in the neck and in the tail
const drgS = (a, b, v) => { v = (v - a) / (b - a); v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
const drgMix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function drgRnd(s) { s = (s | 0) || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* smooth noise in three dimensions, about -1 to 1 */
function drgNoise(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
  const h = (a, b, c) => { let n = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1440662683) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 2147483648 - 1; };
  const L = (a, b, t) => a + (b - a) * t;
  return L(L(L(h(i, j, k), h(i + 1, j, k), u), L(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), L(L(h(i, j, k + 1), h(i + 1, j, k + 1), u), L(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w);
}
const drgFbm = (x, y, z) => drgNoise(x, y, z) * .55 + drgNoise(x * 2.1 + 7, y * 2.1, z * 2.1) * .3 + drgNoise(x * 4.3, y * 4.3 + 3, z * 4.3) * .15;

/* ---------- each player's own colouring, rolled once from a seed: any hue at all, with a belly, wings, markings, horns and eyes to go with it ---------- */
function drgGenome(seed) {
  const r = drgRnd(seed), h = r(), kind = r(), C = (h, s, l) => { const c = new THREE.Color().setHSL(((h % 1) + 1) % 1, s, l).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
  const pale = kind > .9, coal = kind > .78 && !pale, s = coal ? .14 + r() * .2 : pale ? .12 + r() * .14 : .55 + r() * .28, l = coal ? .15 : pale ? .66 : .30 + r() * .09; // now and then a near-black or a pale one
  const acc = h + (r() < .5 ? (r() < .5 ? .5 : -.42) : (r() - .5) * .28), wing = r() < .45 ? acc : h + (r() - .5) * .1, bel = r() < .5 ? .1 + r() * .05 : h + (r() - .5) * .16;
  return { seed, h, name: coal ? 'coal' : pale ? 'pale' : 'bright', main: C(h, s, l), back: C(h + (r() - .5) * .08, s * .9, l * .42), mark: C(h + (r() - .5) * .2, s * .95, l * (r() < .7 ? .30 : 1.55)), belly: C(bel, .20 + r() * .16, pale ? .78 : .52 + r() * .14), acc: C(acc, .55 + r() * .25, .34 + r() * .1), mem: C(wing, .50 + r() * .22, .25 + r() * .09),
    horn: r() < .5 ? [C(.09, .22, .16), C(.1, .3, .62)] : [C(h, .12, .1), C(h + .02, .14, .34)], eye: C(r() < .6 ? .08 + r() * .08 : r(), .95, .5), pat: Math.floor(r() * 4), patF: .8 + r() * .7 };
}
/* the colour in words, for the panel */
function drgHue(G) { if (G.name === 'coal') return 'Coal'; if (G.name === 'pale') return 'Pearl'; const n = ['Crimson', 'Ember', 'Amber', 'Gold', 'Moss', 'Emerald', 'Jade', 'Teal', 'Azure', 'Sapphire', 'Indigo', 'Violet', 'Orchid', 'Magenta', 'Rose']; return n[Math.floor(G.h * 15 + .5) % 15]; }

/* ---------- joints ---------- */
function drgJoints(P) {
  const b = P.body, bl = P.bl, lg = P.leg, yb = 1.55 * lg + 1.08 * b, J = {};
  J.root = [0, yb, -.4 * bl]; J.hips = [0, yb, -1.55 * bl]; J.spine = [0, yb + .12 * b, -.45 * bl]; J.chest = [0, yb + .2 * b, .6 * bl];
  const n0 = [0, yb + .52 * b, 1.6 * bl], L = 3.9 * P.neck;
  for (let i = 0; i <= DRG_NN; i++) { const t = i / DRG_NN; J[i < DRG_NN ? 'nk' + i : 'head'] = [0, n0[1] + L * (.66 * t - .10 * Math.sin(t * Math.PI)), n0[2] + L * (.70 * t + .06 * Math.sin(t * Math.PI))]; }
  const TL = 9.6 * P.tail; for (let i = 0; i <= DRG_NT; i++) { const t = i / DRG_NT; J['tl' + i] = [0, yb - .02 - (yb - .9 * lg) * .6 * drgS(0, 1, t), -2.05 * bl - TL * t]; }
  J.thigh = [.56 * b, yb - .06, -1.5 * bl]; J.shin = [.98 * b, yb - 1.02 * lg, -.92 * bl]; J.hock = [1.0 * b, .84 * lg, -1.78 * bl]; J.foot = [1.0 * b, .2 * lg, -1.46 * bl];
  J.arm = [.62 * b, yb - .1, .98 * bl]; J.fore = [.94 * b, yb - 1.02 * lg, .46 * bl]; J.wrist = [.94 * b, .74 * lg, .92 * bl]; J.hand = [.94 * b, .18 * lg, 1.0 * bl];
  const w = P.wing, W0 = [.36 * b, yb + .82 * b, .72 * bl], at = (x, y, z) => [W0[0] + x * w, W0[1] + y * w, W0[2] + z * w];
  J.wUp = W0; J.wFo = at(2.15, .55, -.72); J.wHa = at(4.1, .62, .62);
  const tips = [[10.4, .3, -1.0], [9.3, .16, -3.9], [7.2, .05, -5.6], [4.7, -.02, -6.0]];
  tips.forEach((t, i) => { const T = at(...t), m = drgMix(J.wHa, T, .46), dx = T[0] - J.wHa[0], dz = T[2] - J.wHa[2], k = .055 - i * .03; J['f' + i + 'a'] = J.wHa; J['f' + i + 'b'] = [m[0] - dz * k, m[1] + .06 * w, m[2] + dx * k]; J['f' + i + 't'] = T; });
  J.jaw = [0, J.head[1] - .13 * P.head, J.head[2] + .2 * P.head]; J.yb = yb; return J;
}
/* name, parent; the names with a side get an L and an R bone */
const DRG_B = (() => {
  const o = [['root', null], ['hips', 'root'], ['spine', 'root'], ['chest', 'spine']]; for (let i = 0; i < DRG_NN; i++) o.push(['nk' + i, i ? 'nk' + (i - 1) : 'chest']); o.push(['head', 'nk' + (DRG_NN - 1)], ['jaw', 'head']);
  for (let i = 0; i < DRG_NT; i++) o.push(['tl' + i, i ? 'tl' + (i - 1) : 'hips']);
  const sd = [['thigh', 'hips'], ['shin', 'thigh'], ['hock', 'shin'], ['foot', 'hock'], ['arm', 'chest'], ['fore', 'arm'], ['wrist', 'fore'], ['hand', 'wrist'], ['wUp', 'chest'], ['wFo', 'wUp'], ['wHa', 'wFo']]; for (let i = 0; i < 4; i++) sd.push(['f' + i + 'a', 'wHa'], ['f' + i + 'b', 'f' + i + 'a']);
  for (const s of ['L', 'R']) for (const [n, p] of sd) o.push([n + s, sd.some(q => q[0] === p) ? p + s : p]); return o;
})();
const DRG_BI = Object.fromEntries(DRG_B.map((b, i) => [b[0], i])), DRG_MIR = DRG_B.map(b => /L$/.test(b[0]) ? DRG_BI[b[0].slice(0, -1) + 'R'] : DRG_BI[b[0]]);
const drgBi = n => DRG_BI[n] != null ? DRG_BI[n] : DRG_BI[n + 'L'];

/* ---------- the sculpt: blobs, joined smoothly. Only the left half (x >= 0) is described; the right is its mirror image ---------- */
function drgPrims(P, J) {
  const O = [], b = P.body, bl = P.bl, lr = P.lr, m = P.mus, yb = J.yb;
  const cone = (a, c, r1, r2, bone, k, fx = 1, sub = 0) => O.push({ t: 0, ax: a[0], ay: a[1], az: a[2], bx: c[0] - a[0], by: c[1] - a[1], bz: c[2] - a[2], ll: 1 / Math.max(1e-6, (c[0] - a[0]) ** 2 + (c[1] - a[1]) ** 2 + (c[2] - a[2]) ** 2), r1, r2, fx, k, bone: bone == null ? -1 : drgBi(bone), sub, rm: Math.max(r1, r2) });
  const ball = (c, r, bone, k, rx = 0, sub = 0) => O.push({ t: 1, ax: c[0], ay: c[1], az: c[2], bx: r[0], by: r[1], bz: r[2], ll: 0, r1: Math.cos(rx), r2: Math.sin(rx), fx: 1, k, bone: bone == null ? -1 : drgBi(bone), sub, rm: Math.min(r[0], r[1], r[2]) });
  /* trunk */
  ball([0, yb + .06 * b, .72 * bl], [.90 * b, 1.06 * b, 1.28 * bl], 'chest', .3); ball([0, yb - .10 * b * P.belly, -.42 * bl], [.80 * b * P.belly, .86 * b * P.belly, 1.25 * bl], 'spine', .35); ball([0, yb + .03 * b, -1.5 * bl], [.70 * b, .78 * b, .95 * bl], 'hips', .35);
  cone([0, yb + .78 * b, 1.1 * bl], [0, yb + .58 * b, -1.6 * bl], .30 * b, .26 * b, 'spine', .3); ball([0, yb - .42 * b, .95 * bl], [.40 * b, .60 * b, 1.05 * bl], 'chest', .42, .12); // spine and keel
  ball([.46 * b, yb - .22 * b, 1.18 * bl], [.40 * b, .58 * b * (.8 + .2 * m), .58 * bl], 'chest', .22, .25); ball([.68 * b, yb + .06 * b, .92 * bl], [.30 * b, .66 * b, .46 * bl], 'arm', .22, -.25); // breast and shoulder blade
  for (let i = 0; i < 6; i++) { const z = (.62 - i * .27) * bl, y = yb - (.08 + i * .015) * b, rx = (.79 - i * .02) * b; cone([rx * .80, y + .52 * b, z + .1 * bl], [rx * 1.03, y - .2 * b, z - .12 * bl], .10 * b, .085 * b, i < 3 ? 'chest' : 'spine', .16); } // ribs under the hide
  ball([.44 * b, yb + .74 * b, .58 * bl], [.40 * b, .34 * b, .74 * bl], 'chest', .28); // the great flight muscle under the wing root
  /* neck: deep from top to bottom, with a tendon down each side and a throat */
  const N = i => J[i < DRG_NN ? 'nk' + i : 'head'], nr = i => lerp(.66, .335, Math.pow(i / DRG_NN, .75)) * P.nr * (i === DRG_NN ? .5 + .5 * P.head : 1);
  for (let i = 0; i < DRG_NN; i++) { const a = N(i), c = N(i + 1); cone(a, c, nr(i), nr(i + 1), 'nk' + i, .22, .84); const o = .5; cone([a[0] + nr(i) * .52, a[1] + nr(i) * .28, a[2]], [c[0] + nr(i + 1) * .5, c[1] + nr(i + 1) * .3, c[2]], nr(i) * .36, nr(i + 1) * .34, 'nk' + i, .1); cone([0, a[1] - nr(i) * o, a[2] + nr(i) * .25], [0, c[1] - nr(i + 1) * o, c[2] + nr(i + 1) * .25], nr(i) * .5, nr(i + 1) * .5, 'nk' + i, .14); }
  /* tail */
  const tr = t => (.60 * Math.pow(1 - t, 1.25) + .055) * b * P.tr; for (let i = 0; i < DRG_NT; i++) { const a = J['tl' + i], c = J['tl' + (i + 1)]; cone(a, c, tr(i / DRG_NT), tr((i + 1) / DRG_NT), 'tl' + i, Math.min(.25, tr((i + 1) / DRG_NT) * .22), .9); }
  /* back legs */
  cone(J.thigh, J.shin, .56 * lr, .27 * lr, 'thigh', .3); ball([J.thigh[0] + .16 * b, J.thigh[1] - .34 * P.leg, J.thigh[2] + .10 * bl], [.40 * lr, .74 * P.leg * lr, .60 * lr], 'thigh', .26, -.45); ball([J.shin[0], J.shin[1] + .03, J.shin[2] + .05], [.23 * lr, .25 * lr, .25 * lr], 'shin', .14);
  cone(J.shin, J.hock, .26 * lr, .135 * lr, 'shin', .14); { const c = drgMix(J.shin, J.hock, .34); ball([c[0], c[1] - .05, c[2] - .07], [.19 * lr, .38 * P.leg * lr, .25 * lr], 'shin', .14, .75); }
  ball([J.hock[0], J.hock[1], J.hock[2] - .05], [.13 * lr, .15 * lr, .17 * lr], 'hock', .1); cone(J.hock, J.foot, .145 * lr, .155 * lr, 'hock', .12);
  /* front legs */
  cone(J.arm, J.fore, .40 * lr, .215 * lr, 'arm', .26); { const c = drgMix(J.arm, J.fore, .5); ball([c[0] + .06, c[1], c[2] - .12], [.23 * lr, .48 * P.leg * lr, .29 * lr], 'arm', .16, .35); ball([c[0] + .02, c[1] - .05, c[2] + .14], [.19 * lr, .36 * P.leg * lr, .20 * lr], 'arm', .14, .35); }
  ball(J.fore, [.19 * lr, .20 * lr, .22 * lr], 'fore', .1); cone(J.fore, J.wrist, .22 * lr, .125 * lr, 'fore', .12); { const c = drgMix(J.fore, J.wrist, .3); ball([c[0] + .02, c[1], c[2] + .02], [.20 * lr, .38 * P.leg * lr, .21 * lr], 'fore', .12, -.5); } cone(J.wrist, J.hand, .13 * lr, .16 * lr, 'wrist', .12);
  /* toes: three forward, one back, knuckled */
  P.toes = [];
  for (const [f, q, z] of [['foot', .15, 1], ['hand', .13, .86]]) { const c = J[f]; ball([c[0], c[1] - .02, c[2] + .06], [.21 * lr, .13 * lr, .24 * lr], f, .12);
    for (const [a, L] of [[-.52, .52], [0, .62], [.5, .54], [2.75, .36]]) { const l = L * z * (.55 + .45 * P.leg) * (.7 + .3 * lr), s = Math.sin(a), k = Math.cos(a), p1 = [c[0] + s * l * .52, c[1] + .06 * lr, c[2] + .08 + k * l * .52], p2 = [c[0] + s * l, .085 * lr, c[2] + .08 + k * l]; cone([c[0] + s * .08, c[1] - .02, c[2] + .06 + k * .08], p1, q * lr, .105 * lr, f, .07); cone(p1, p2, .098 * lr, .078 * lr, f, .05); ball([p1[0], p1[1] + .035 * lr, p1[2]], [.10 * lr, .085 * lr, .10 * lr], f, .04); ball([p2[0] - s * .05, .05 * lr, p2[2] - k * .05], [.088 * lr, .055 * lr, .088 * lr], f, .035); /* knuckle, pad, and the fold of skin the claw grows out of */ ball([p2[0] + s * .035 * lr, p2[1] + .022 * lr, p2[2] + k * .035 * lr], [.078 * lr, .070 * lr, .078 * lr], f, .03); cone([p1[0], p1[1] + .05 * lr, p1[2]], [c[0] + s * .1, c[1] + .13 * lr, c[2] + .05 + k * .1], .035 * lr, .03 * lr, f, .06); P.toes.push([p2, a, f, l]); } }
  /* the arm of the wing, as far as the wrist */
  const w = P.wing, wr = .4 + .6 * w; cone(J.wUp, J.wFo, .30 * wr, .155 * wr, 'wUp', .22); { const c = drgMix(J.wUp, J.wFo, .36); ball([c[0], c[1] + .05 * w, c[2] - .02], [.62 * w, .2 * wr, .26 * wr], 'wUp', .2); } ball(J.wFo, [.17 * wr, .16 * wr, .19 * wr], 'wFo', .1); cone(J.wFo, J.wHa, .165 * wr, .10 * wr, 'wFo', .12); { const c = drgMix(J.wFo, J.wHa, .3); ball(c, [.36 * w, .16 * wr, .34 * w], 'wFo', .14); } ball(J.wHa, [.14 * wr, .13 * wr, .16 * wr], 'wHa', .1);
  /* head */
  const h = P.head, H = J.head, sn = P.snout, e = P.eye, q = (x, y, z) => [H[0] + x * h, H[1] + y * h, H[2] + (z > .55 ? .55 + (z - .55) * sn : z) * h];
  const hc = (a, c, r1, r2, k, fx) => cone(q(...a), q(...c), r1 * h, r2 * h, 'head', k * h, fx), hb = (a, r, k, rx) => ball(q(...a), r.map(v => v * h), 'head', k * h, rx), y9 = lerp(.12, 0, clamp(P.snout, 0, 1));
  hb([0, .12 + y9 * .8, .26], [.29, .275 + y9 * .6, .42], .12); hb([.2, .0, .30], [.16, .22, .34], .1); // brain case, jaw muscle
  hc([.085, .07, .5], [.072, .0, 1.38], .195, .118, .1); hc([0, .19, .5], [0, .085, 1.36], .105, .062, .09); // muzzle and the ridge along it
  hc([.16, .295 + y9 * .4, .26], [.20, .275 + y9 * .3, .66], .085, .046, .08); hc([.20, .275 + y9 * .3, .66], [.13, .16, .98], .044, .03, .07); hc([.27, .06, .34], [.15, .015, 1.0], .085, .045, .07); // brow and cheekbone
  hc([.18, -.105, .5], [.082, -.115, 1.38], .062, .05, .05); hc([.082, -.115, 1.38], [0, -.115, 1.475], .05, .052, .05); // upper lip
  hb([.078, .075, 1.37], [.068, .06, .085], .05); hb([.155, .10, .98], [.05, .035, .16], .06); hb([.3, -.03, .16], [.07, .13, .16], .08); // nostril swell, cheek pad, jowl
  if (m > .5) { hc([.12, .19, .82], [.075, .13, 1.22], .034, .03, .04); hc([.23, -.0, .62], [.13, -.04, 1.2], .026, .022, .035); } // folds of an older face
  const EY = [.232, .185 + y9 * .35, .60], EZ = q(...EY), er = .098 * e * h; P.eyeAt = EZ; P.eyeR = er;
  ball([EZ[0] + er * .52, EZ[1] - er * .02, EZ[2] + er * .06], [er * 1.12, er * .92, er * 1.22], null, .05 * h, 0, 1); ball(q(.128, .092, 1.435), [.026 * h, .032 * h, .05 * h], null, .025 * h, .5, 1); // eye socket, nostril
  ball(q(0, -.235, .95), [.125 * h, .13 * h, .62 * h * sn], null, .03 * h, 0, 1); // roof of the mouth
  /* lids: a fold of skin over and under the eye */
  cone([EZ[0] + er * .30, EZ[1] + er * .82, EZ[2] - er * .95], [EZ[0] + er * .34, EZ[1] + er * .80, EZ[2] + er * .75], er * .30, er * .24, 'head', er * .5); cone([EZ[0] + er * .42, EZ[1] - er * .86, EZ[2] - er * .8], [EZ[0] + er * .34, EZ[1] - er * .84, EZ[2] + er * .8], er * .20, er * .18, 'head', er * .4);
  O.forEach((p, i) => { p.i = i; }); O.sort((a, c) => a.sub - c.sub); return O;
}
function drgJawPrims(P, J) { // the lower jaw is a piece of its own, so the mouth can open
  const O = [], h = P.head, H = J.head, sn = P.snout, q = (x, y, z) => [H[0] + x * h, H[1] + y * h, H[2] + (z > .55 ? .55 + (z - .55) * sn : z) * h];
  const c = (a, b, r1, r2, k, sub = 0) => { a = q(...a); b = q(...b); O.push({ t: 0, ax: a[0], ay: a[1], az: a[2], bx: b[0] - a[0], by: b[1] - a[1], bz: b[2] - a[2], ll: 1 / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + (b[2] - a[2]) ** 2), r1: r1 * h, r2: r2 * h, fx: 1, k: k * h, bone: DRG_BI.jaw, sub, rm: Math.max(r1, r2) * h }); };
  const b = (a, r, k, sub = 0) => { a = q(...a); O.push({ t: 1, ax: a[0], ay: a[1], az: a[2], bx: r[0] * h, by: r[1] * h, bz: r[2] * h, ll: 0, r1: 1, r2: 0, fx: 1, k: k * h, bone: DRG_BI.jaw, sub, rm: Math.min(...r) * h }); };
  c([.2, -.16, .22], [.165, -.205, .62], .10, .072, .06); c([.165, -.205, .62], [.072, -.205, 1.32], .072, .052, .06); c([.072, -.205, 1.32], [0, -.205, 1.41], .052, .056, .05); c([0, -.25, .3], [0, -.235, 1.3], .12, .068, .09); b([0, -.25, 1.3], [.075, .06, .1], .06); b([.17, -.2, .34], [.085, .11, .2], .07);
  b([0, -.115, .88], [.115, .085, .54 * sn], .03, 1); return O;
}
/* distance to one blob */
function drgD(p, x, y, z) {
  if (p.t === 0) { let dx = x - p.ax, dy = y - p.ay, dz = z - p.az, t = (dx * p.bx + dy * p.by + dz * p.bz) * p.ll; t = t < 0 ? 0 : t > 1 ? 1 : t; dx -= p.bx * t; dy -= p.by * t; dz -= p.bz * t; if (p.fx !== 1) dx /= p.fx; return (Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * t)) * (p.fx < 1 ? .92 : 1); }
  let dx = x - p.ax, dy = y - p.ay, dz = z - p.az; if (p.r2 !== 0) { const q = dy * p.r1 + dz * p.r2; dz = dz * p.r1 - dy * p.r2; dy = q; }
  const a = dx / p.bx, b = dy / p.by, c = dz / p.bz, k0 = Math.sqrt(a * a + b * b + c * c), e = a / p.bx, f = b / p.by, g = c / p.bz, k1 = Math.sqrt(e * e + f * f + g * g); return k1 < 1e-9 ? -p.rm : k0 * (k0 - 1) / k1;
}
function drgF(L, x, y, z) {
  if (x < 0) x = -x; let d = 1e3; for (let i = 0; i < L.length; i++) { const p = L[i], q = drgD(p, x, y, z), k = p.k; if (p.sub) { const h = k - Math.abs(d + q); d = Math.max(d, -q) + (h > 0 ? h * h / k * .25 : 0); } else { const h = k - Math.abs(d - q); d = (d < q ? d : q) - (h > 0 ? h * h / k * .25 : 0); } } return d;
}
/* Wraps a skin round the sculpt: only the blocks of space that the surface passes through are sampled, a point is placed in every cell the
   surface crosses and pulled on to it, and the points are joined up. keep(x, y, z) limits it to one part of the animal */
function* drgSkin(prims, h, box, keep) {
  const B = 8, S = B * h, nx = Math.ceil(box[1][0] / S) + 1, ny = Math.ceil((box[1][1] - box[0][1]) / S) + 1, nz = Math.ceil((box[1][2] - box[0][2]) / S) + 1, X0 = -h / 2, Y0 = Math.floor(box[0][1] / h) * h, Z0 = Math.floor(box[0][2] / h) * h;
  const ix = new Int32Array(nx * ny * nz), V = [], LS = [], hd = S * .87; let work = 0;
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const cx = X0 + (i + .5) * S, cy = Y0 + (j + .5) * S, cz = Z0 + (k + .5) * S, q = (k * ny + j) * nx + i;
      let mn = 1e9; const ds = []; for (const p of prims) { const d = drgD(p, cx, cy, cz); ds.push(d); if (!p.sub && d < mn) mn = d; } if (mn > hd * 1.5 + .12) { ix[q] = -1; continue; }
      const L = prims.filter((p, n) => p.sub ? ds[n] < hd * 2.2 + p.k : ds[n] < mn + hd * 2.6 + p.k), d = drgF(L, cx, cy, cz); if (Math.abs(d) > hd * 1.6 + .05) { ix[q] = d > 0 ? -1 : -2; continue; }
      const v = new Float32Array(B * B * B); let o = 0; for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) v[o++] = drgF(L, X0 + (i * B + a) * h, Y0 + (j * B + b) * h, Z0 + (k * B + c) * h);
      ix[q] = V.length; V.push(v); LS.push(L); if ((work += L.length * 512) > 60000) { work = 0; yield; } }
  const val = (i, j, k) => { const a = i >> 3, b = j >> 3, c = k >> 3; if (i < 0) return val(1 - i, j, k); if (a >= nx || b >= ny || c >= nz || j < 0 || k < 0) return 1; const q = ix[(c * ny + b) * nx + a]; return q === -1 ? 1 : q === -2 ? -1 : V[q][((k & 7) * B + (j & 7)) * B + (i & 7)]; };
  const pos = [], lst = [], at = new Map(), key = (i, j, k) => (k * ny * B + j) * nx * B + i, c8 = new Float64Array(8), idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = ix[(k * ny + j) * nx + i]; if (q < 0) continue; const L = LS[q];
      for (let c = 0; c < B; c++) for (let b = 0; b < B; b++) for (let a = 0; a < B; a++) { const gi = i * B + a, gj = j * B + b, gk = k * B + c; let ng = 0;
            for (let n = 0; n < 8; n++) { c8[n] = val(gi + (n & 1), gj + (n >> 1 & 1), gk + (n >> 2)); if (c8[n] < 0) ng++; } if (!ng || ng === 8) continue;
            let sx = 0, sy = 0, sz = 0, m = 0; for (const [p, r] of E) if (c8[p] < 0 !== c8[r] < 0) { const t = c8[p] / (c8[p] - c8[r]); sx += (p & 1) + ((r & 1) - (p & 1)) * t; sy += (p >> 1 & 1) + ((r >> 1 & 1) - (p >> 1 & 1)) * t; sz += (p >> 2) + ((r >> 2) - (p >> 2)) * t; m++; }
            let x = X0 + (gi + sx / m) * h, y = Y0 + (gj + sy / m) * h, z = Z0 + (gk + sz / m) * h; if (keep && !keep(x, y, z)) continue;
            if (gi === 0) x = 0; /* on the middle line: shared by both halves */
            for (let it = 0; it < 2; it++) { const e = h * .25, d = drgF(L, x, y, z); let dx = drgF(L, x + e, y, z) - drgF(L, x - e, y, z), dy = drgF(L, x, y + e, z) - drgF(L, x, y - e, z), dz = drgF(L, x, y, z + e) - drgF(L, x, y, z - e); const l = Math.hypot(dx, dy, dz) || 1, st = clamp(d, -h * .6, h * .6) / l; if (gi) x = Math.max(h * .02, x - dx * st); y -= dy * st; z -= dz * st; }
            at.set(key(gi, gj, gk), pos.length / 3); pos.push(x, y, z); lst.push(q); }
      if ((work += 9000) > 60000) { work = 0; yield; } }
  const quad = (a, b, c, d, f) => { if (a == null || b == null || c == null || d == null) return; const l = (p, r) => (pos[p * 3] - pos[r * 3]) ** 2 + (pos[p * 3 + 1] - pos[r * 3 + 1]) ** 2 + (pos[p * 3 + 2] - pos[r * 3 + 2]) ** 2; if (!f) { const t = b; b = d; d = t; } if (l(a, c) < l(b, d)) idx.push(a, b, c, a, c, d); else idx.push(a, b, d, b, c, d); };
  let nq = 0; for (const [K, v0] of at) { const gi = K % (nx * B), r = (K - gi) / (nx * B), gj = r % (ny * B), gk = (r - gj) / (ny * B), g = (a, b, c) => at.get(key(a, b, c)), s = val(gi, gj, gk) < 0;
    /* the three edges that leave this cell's near corner, each shared by four cells */
    if (gj && gk && s !== val(gi + 1, gj, gk) < 0) quad(v0, g(gi, gj - 1, gk), g(gi, gj - 1, gk - 1), g(gi, gj, gk - 1), s);
    if (gi && gk && s !== val(gi, gj + 1, gk) < 0) quad(v0, g(gi, gj, gk - 1), g(gi - 1, gj, gk - 1), g(gi - 1, gj, gk), s);
    if (gi && gj && s !== val(gi, gj, gk + 1) < 0) quad(v0, g(gi - 1, gj, gk), g(gi - 1, gj - 1, gk), g(gi, gj - 1, gk), s);
    if (++nq % 12000 === 0) yield; }
  return { pos, idx, lst, LS };
}

/* ---------- gathering points into one skinned mesh ---------- */
class DrgGeo {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.d = []; this.si = []; this.sw = []; this.ix = []; }
  get count() { return this.p.length / 3; }
  v(p, bones, col, uv, d) { this.p.push(p[0], p[1], p[2]); this.c.push(col ? col[0] : 1, col ? col[1] : 1, col ? col[2] : 1); this.u.push(uv ? uv[0] : 0, uv ? uv[1] : 0); this.d.push(d ? d[0] : 0, d ? d[1] : 0, d ? d[2] : 0);
    const b = bones.slice().sort((a, c) => c[1] - a[1]).slice(0, 4); let s = 0; for (const q of b) s += q[1]; for (let i = 0; i < 4; i++) { this.si.push(b[i] ? b[i][0] : 0); this.sw.push(b[i] ? b[i][1] / (s || 1) : 0); } return this.p.length / 3 - 1; }
  /* adds the mirror image of everything from vertex v0, index i0 on. Points on the middle line are shared when weld is set */
  mirror(v0, i0, weld) { const n = this.count, mp = new Int32Array(n - v0); for (let i = v0; i < n; i++) { if (weld && this.p[i * 3] === 0) { mp[i - v0] = i; /* a point on the middle line belongs to both sides alike */ for (let k = 0; k < 4; k++) { const b = this.si[i * 4 + k]; if (DRG_MIR[b] !== b) this.sw[i * 4 + k] = 0; } let s = 0; for (let k = 0; k < 4; k++) s += this.sw[i * 4 + k]; if (s > 0) for (let k = 0; k < 4; k++) this.sw[i * 4 + k] /= s; else { this.si[i * 4] = DRG_BI.spine; this.sw[i * 4] = 1; } continue; }
      mp[i - v0] = this.p.length / 3; this.p.push(-this.p[i * 3], this.p[i * 3 + 1], this.p[i * 3 + 2]); for (let k = 0; k < 3; k++) { this.c.push(this.c[i * 3 + k]); this.d.push(this.d[i * 3 + k]); } this.u.push(this.u[i * 2], this.u[i * 2 + 1]); for (let k = 0; k < 4; k++) { this.si.push(DRG_MIR[this.si[i * 4 + k]]); this.sw.push(this.sw[i * 4 + k]); } }
    for (let i = i0, e = this.ix.length; i < e; i += 3) this.ix.push(mp[this.ix[i] - v0], mp[this.ix[i + 2] - v0], mp[this.ix[i + 1] - v0]); }
  build() { const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', F(this.p, 3)); g.setAttribute('color', F(this.c, 3)); g.setAttribute('uv', F(this.u, 2)); g.setAttribute('aD', F(this.d, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(this.si, 4)); g.setAttribute('skinWeight', F(this.sw, 4)); g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.ix, 1) : new THREE.Uint16BufferAttribute(this.ix, 1)); g.computeVertexNormals(); return g; }
}
/* a tube along points, each with its own radius; bones(t) says what moves each ring; sq flattens it (blades) */
function drgLoft(G, pts, rad, seg, bones, col, o = {}) {
  const n = pts.length, v0 = G.count, T = new THREE.Vector3(), N = new THREE.Vector3(), Bn = new THREE.Vector3(), V = i => new THREE.Vector3(...pts[clamp(i, 0, n - 1)]); N.set(...(o.up || [0, 1, 0]));
  for (let i = 0; i < n; i++) { T.subVectors(V(i + 1), V(i - 1)).normalize(); N.addScaledVector(T, -N.dot(T)); if (N.lengthSq() < 1e-5) N.set(1, 0, 0).addScaledVector(T, -T.x); N.normalize(); Bn.crossVectors(T, N); const t = i / (n - 1), r = rad(t), bo = bones(t), c = V(i);
    for (let s = 0; s <= seg; s++) { const a = s / seg * TAU, cs = Math.cos(a) * r * (o.sn || 1), sn = Math.sin(a) * r * (o.sb || 1), rg = o.keel ? 1 + o.keel * Math.max(0, cs / (r * (o.sn || 1) || 1)) ** 3 * (1 - t) : 1; G.v([c.x + (N.x * cs + Bn.x * sn) * rg, c.y + (N.y * cs + Bn.y * sn) * rg, c.z + (N.z * cs + Bn.z * sn) * rg], bo, col(t, a), [t, s / seg], o.d ? o.d(t) : [0, 0, 0]); } }
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < seg; s++) { const a = v0 + i * (seg + 1) + s, b = a + 1, c = a + seg + 1, d = c + 1; G.ix.push(a, b, c, b, d, c); }
}
/* a curved horn, claw, tooth or spine: from base along dir, bending towards bend */
function drgHorn(G, base, dir, len, r, bone, col, o = {}) {
  const n = o.n || 10, pts = [], d = new THREE.Vector3(...dir).normalize(), b = new THREE.Vector3(...(o.bend || [0, 0, 0])), p = new THREE.Vector3(...base).addScaledVector(d, -r * (o.sink == null ? .6 : o.sink)), step = len / n;
  for (let i = 0; i <= n; i++) { pts.push([p.x, p.y, p.z]); d.addScaledVector(b, 1 / n).normalize(); p.addScaledVector(d, step); }
  const B = [[bone, 1]]; drgLoft(G, pts, t => r * Math.pow(1 - t, o.pw || .8) * (1 + (o.rings ? .07 * Math.sin(Math.pow(t, .8) * o.rings * TAU) * (1 - t) : 0)) + r * .012, o.seg || 9, () => B, col, { up: o.up, sn: o.sn, sb: o.sb, keel: o.keel });
}

/* ---------- textures shared by all dragons ---------- */
var DRG_TX = null;
/* overlapping scales. Red and green: the slope of the surface; blue: how deep in a crevice it lies; alpha: a number of its own for every scale.
   The scales point towards -u, which is towards the tail */
function* drgScaleTex(N, C) {
  const r = drgRnd(77), P = []; for (let i = 0; i < C * C; i++) P.push([(r() - .5) * .22, (r() - .5) * .2, .9 + r() * .22, r()]);
  const H = new Float32Array(N * N), D = new Uint8Array(N * N * 4), I = new Float32Array(N * N), A = new Float32Array(N * N);
  for (let y = 0, q = 0; y < N; y++, y % 24 || (yield)) for (let x = 0; x < N; x++, q++) { const u = x / N * C, v = y / N * C; let best = -9, id = 0, ao = 0; const cu = Math.floor(u);
    for (let i = cu + 2; i >= cu - 2; i--) { const ii = ((i % C) + C) % C, of = (ii & 1) * .5, cv = Math.floor(v - of); for (let j = cv - 1; j <= cv + 1; j++) { const p = P[((j % C) + C) % C * C + ii], a = (u - (i + .5 + p[0])) / p[2], b = (v - (j + of + .5 + p[1])) / (.60 * p[2]); /* a: -1 at the tip, + at the root */
        const wd = a < 0 ? Math.sqrt(Math.max(0, 1 - Math.pow(-a / 1.02, 2.1))) : 1, e = wd - Math.abs(b) * .94; if (a > 1.3 || a < -1.02 || e < 0) continue;
        const edge = Math.min(1, e * 2.6), lay = i * .001, h = .42 - a * .36 + .34 * (1 - Math.pow(1 - edge, 2.4)) - .12 * b * b + .05 * Math.exp(-b * b * 40); if (h + lay > best) { best = h + lay; id = p[3]; ao = Math.min(1, edge * 1.35) * (1 - .35 * drgS(.2, 1.2, a)); } } }
    H[q] = Math.max(0, best); I[q] = id; A[q] = best < 0 ? 0 : ao; }
  const n2 = drgRnd(5), J = new Float32Array(N * N); for (let q = 0; q < N * N; q++) J[q] = n2(); // the grain of the horn
  for (let y = 0, q = 0; y < N; y++, y % 24 || (yield)) for (let x = 0; x < N; x++, q++) { const g = (a, b) => H[((b + N) % N) * N + (a + N) % N] + J[((b + N) % N) * N + ((a >> 1) + N) % N] * .02, k = N / C * .30; D[q * 4] = clamp(127.5 + (g(x + 1, y) - g(x - 1, y)) * k * 60, 0, 255); D[q * 4 + 1] = clamp(127.5 + (g(x, y + 1) - g(x, y - 1)) * k * 60, 0, 255); D[q * 4 + 2] = 255 * A[q]; D[q * 4 + 3] = 255 * I[q]; }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/* the skin of the wing: v runs down from the arm to the trailing edge. Red: tone, green: veins, blue: wrinkles */
function drgWingTex(N) {
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), r = drgRnd(31); g.fillStyle = 'rgb(140,0,128)'; g.fillRect(0, 0, N, N); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 90; i++) { const x = r() * N, y = r() * N, q = N * (.04 + r() * .14), k = g.createRadialGradient(x, y, 0, x, y, q); k.addColorStop(0, `rgba(${r() < .5 ? 60 : 20},0,0,.35)`); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(x - q, y - q, q * 2, q * 2); }
  g.lineCap = 'round'; const vein = (x, y, a, w, l, dep) => { g.beginPath(); g.moveTo(x, y); const st = N / 60; let i = 0; for (; i < l; i++) { a += (r() - .5) * .34; a += (Math.PI / 2 - a) * .02; x += Math.cos(a) * st; y += Math.sin(a) * st; g.lineTo(x, y); if (dep && r() < .12) { const s = r() < .5 ? 1 : -1; vein(x, y, a + s * (.5 + r() * .5), w * .6, l * .55, dep - 1); g.beginPath(); g.moveTo(x, y); } } g.strokeStyle = `rgba(0,${Math.round(70 + 90 * w / 5)},0,1)`; g.lineWidth = w * N / 700; g.stroke(); };
  for (let i = 0; i < 9; i++) { vein(0, N * (.02 + i * .1), .5 + r() * .5, 5, 40, 3); vein(N, N * (.02 + i * .1), Math.PI - .5 - r() * .5, 5, 40, 3); } for (let i = 0; i < 7; i++) vein(N * (.1 + i * .13), 0, Math.PI / 2 + (r() - .5) * .5, 4, 50, 3);
  for (let i = 0; i < 240; i++) { const y = r() * N, x = r() * N, l = N * (.05 + r() * .25), up = r() < .5; g.globalCompositeOperation = up ? 'lighter' : 'multiply'; g.strokeStyle = up ? `rgba(0,0,${40 + r() * 60},.5)` : 'rgba(255,255,170,.6)'; g.lineWidth = .6 + r() * 2; g.beginPath(); g.moveTo(x - l, y); g.quadraticCurveTo(x, y + (r() - .5) * N * .06, x + l, y + (r() - .5) * N * .04); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
/* fine grain, for close up. Red and green: slope of small pits and wrinkles; blue: long fibres (for horn and claw); alpha: slow blotches */
function* drgGrainTex(N) {
  const r = drgRnd(91), C = 20, pt = []; for (let i = 0; i < C * C; i++) pt.push([r(), r(), r()]); const H = new Float32Array(N * N), D = new Uint8Array(N * N * 4), W = a => ((a % N) + N) % N;
  const L = [6, 12, 24, 48].map(n => { const v = []; for (let i = 0; i < n * n; i++) v.push(r()); return [n, v]; }), sm = t => t * t * (3 - 2 * t), nz = (x, y, k, sx = 1) => { const [n, v] = L[k]; x *= n; y *= n * sx; const i = Math.floor(x), j = Math.floor(y), a = sm(x - i), b = sm(y - j), g = (p, q) => v[((q % n) + n) % n * n + ((p % n) + n) % n]; return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); };
  for (let y = 0, q = 0; y < N; y++, y % 24 || (yield)) for (let x = 0; x < N; x++, q++) { const u = x / N * C, v = y / N * C, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9; for (let k = -1; k < 2; k++) for (let l = -1; l < 2; l++) { const p = pt[((j + l + C) % C) * C + (i + k + C) % C], d = Math.hypot(i + k + p[0] - u, j + l + p[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
    H[q] = Math.min(1, (b - a) * 3.4) * .55 + nz(x / N, y / N, 3) * .3 + nz(x / N, y / N, 2) * .25; D[q * 4 + 2] = 255 * clamp(nz(x / N, y / N * .125, 3, 1) * .55 + nz(x / N + .3, y / N * .25, 2, 1) * .45, 0, 1); D[q * 4 + 3] = 255 * clamp(nz(x / N, y / N, 0) * .6 + nz(x / N, y / N, 1) * .4, 0, 1); }
  for (let y = 0, q = 0; y < N; y++, y % 24 || (yield)) for (let x = 0; x < N; x++, q++) { D[q * 4] = clamp(127.5 + (H[y * N + W(x + 1)] - H[y * N + W(x - 1)]) * 190, 0, 255); D[q * 4 + 1] = clamp(127.5 + (H[W(y + 1) * N + x] - H[W(y - 1) * N + x]) * 190, 0, 255); }
  const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
function* drgTexMake() { if (DRG_TX) return; const lo = MOBILE || (typeof POTATO !== 'undefined' && POTATO), X = {}; X.scale = yield* drgScaleTex(lo ? 256 : 1024, 14); yield; X.grain = yield* drgGrainTex(lo ? 256 : 512); yield; X.wing = drgWingTex(lo ? 512 : 2048); if (!DRG_TX) DRG_TX = X; yield; }
function drgTex() { return DRG_TX; } // drawn a strip at a time by drgMake, before the first dragon is put together

/* ---------- materials ---------- */
/* what the sky and the ground look like from here: polished horn, wet eyes and glossy scales mirror it. dragon.js keeps it in step with the time of day */
var DRG_ENV = { uSky: { value: new THREE.Color(.50, .66, .84) }, uHzn: { value: new THREE.Color(.86, .90, .92) }, uGnd: { value: new THREE.Color(.16, .20, .10) }, uUp: { value: new THREE.Vector3(0, 1, 0) }, uWet: { value: 0 } };
const DRG_GLSL = `uniform vec3 uSky,uHzn,uGnd,uUp;uniform float uWet;uniform sampler2D uGr;
vec3 drgEnv(vec3 n,vec3 v,float gl){vec3 r=reflect(-v,n);float y=dot(r,uUp),b=mix(.55,.06,gl);vec3 c=mix(uHzn,uSky,smoothstep(0.,.75,y));return mix(uGnd,c,smoothstep(-b,b,y+.02));}
float drgFr(vec3 n,vec3 v,float f0){return f0+(1.-f0)*pow(1.-clamp(dot(n,v),0.,1.),5.);}
vec3 drgBump(vec3 n,vec2 uv,float h0,float hx,float hy,float k){vec3 q=-vViewPosition,sx=dFdx(q),sy=dFdy(q),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);return normalize(abs(dt)*n-sign(dt)*k*((hx-h0)*r1+(hy-h0)*r2));}
`;
/* hide. The scales are laid on from three sides (so there is no seam anywhere) in the pose the dragon was sculpted in, and turn with the skin as it bends.
   They have real depth: the look-up is shifted by the angle you see it from, so the edge of one scale hides part of the next. Over them lie pores and
   wrinkles, dirt in the cracks, worn pale tips, a film of colour that changes with the angle, and a second, sharper gloss */
function drgHide(P, U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .04 }); U.uSc = { value: drgTex().scale }; U.uGr = { value: drgTex().grain }; U.uScF = { value: (.80 * P.sc) }; U.uRim = U.uRim || { value: new THREE.Color(1, 1, 1) }; U.uHeat = U.uHeat || { value: 0 }; Object.assign(U, DRG_ENV);
  /* a grown dragon has been in a few fights: old scars across the shoulder, the flank, the neck and the thigh, where the scales never grew back */
  const J = P.J, b = P.body || 1, old = P.mus > 1 && J, sg = old ? [[b * .8, J.yb + .75 * b, 1.35 * P.bl, b * 1.05, J.yb - .15 * b, .75 * P.bl], [b * .8, J.yb + .72 * b, 1.15 * P.bl, b * 1.05, J.yb - .1 * b, .55 * P.bl], [-b * .75, J.yb + .45 * b, .1, -b * .95, J.yb - .35 * b, -.65 * P.bl], [-J.thigh[0] - .5 * b, J.thigh[1] + .1, J.thigh[2] + .45, -J.thigh[0] - .4 * b, J.thigh[1] - .7 * P.leg, J.thigh[2] - .15]] : []; while (sg.length < 4) sg.push([0, -99, 0, 0, -98, 0]); U.uScA = { value: sg.map(v => new THREE.Vector3(v[0], v[1], v[2])) }; U.uScB = { value: sg.map(v => new THREE.Vector3(v[3], v[4], v[5])) };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aD;varying vec3 vBp,vBn,vDd,vAx,vAy,vAz;').replace('#include <skinnormal_vertex>', `vBn=objectNormal;vBp=position;vDd=aD;
#include <skinnormal_vertex>
{mat3 k=mat3(1.);
#ifdef USE_SKINNING
k=mat3(skinMatrix);
#endif
vAx=normalMatrix*(k*vec3(1.,0.,0.));vAy=normalMatrix*(k*vec3(0.,1.,0.));vAz=normalMatrix*(k*vec3(0.,0.,1.));}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vBp,vBn,vDd,vAx,vAy,vAz;uniform sampler2D uSc;uniform float uScF,uHeat;uniform vec3 uRim,uScA[4],uScB[4];vec3 gG;float gCv,gId,gGr,gMi;
void drgTri(vec3 p,vec3 w,out vec3 g,out float cv,out float id){vec4 a=texture2D(uSc,p.zy),b=texture2D(uSc,p.zx+.37),c=texture2D(uSc,vec2(p.y,p.x)+.71);
  vec2 da=(a.xy-.5)*2.,db=(b.xy-.5)*2.,dc=(c.xy-.5)*2.;g=w.x*vec3(0.,da.y,da.x)+w.y*vec3(db.y,0.,db.x)+w.z*vec3(dc.y,dc.x,0.);cv=a.z*w.x+b.z*w.y+c.z*w.z;id=w.x>w.y?(w.x>w.z?a.w:c.w):(w.y>w.z?b.w:c.w);}
float drgCv(vec3 p,vec3 w){return texture2D(uSc,p.zy).z*w.x+texture2D(uSc,p.zx+.37).z*w.y+texture2D(uSc,vec2(p.y,p.x)+.71).z*w.z;}`).replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + DRG_GLSL)
      .replace('#include <color_fragment>', `#include <color_fragment>
{ vec3 w=pow(abs(normalize(vBn)),vec3(6.));w/=w.x+w.y+w.z;gMi=smoothstep(26.,6.,vViewPosition.z);vec3 V=normalize(vViewPosition),bn=normalize(vBn),vb=vec3(dot(V,normalize(vAx)),dot(V,normalize(vAy)),dot(V,normalize(vAz)));vb-=bn*dot(vb,bn);
  float sm=smoothstep(.12,.88,vDd.x),md=1.-abs(sm*2.-1.);vec3 g1=vec3(0.),g2=vec3(0.),g3;float c1=0.,c2=0.,c3,i1=.5,i2=.5,i3;vec3 pa=vBp*uScF,pb=vBp*uScF*2.3+.13;
  if(gMi>.01){float dp=.020*gMi*(1.-vDd.y);pa-=vb*dp*(1.-drgCv(pa,w));pb-=vb*dp*.8*(1.-drgCv(pb,w));}
  drgTri(pa,w,g1,c1,i1);drgTri(pb,w,g2,c2,i2);float hs=smoothstep(.36,.64,sm+(i1-.5)*.3); /* scales change size one whole scale at a time, they do not fade into each other */
  gG=mix(g1,g2*.85,hs)*(1.-.62*vDd.y);gCv=mix(mix(c1,c2,hs),1.,vDd.y*.5);gId=mix(mix(i1,i2,hs),.5,vDd.y*.8);
  vec3 q=vBp*uScF*5.3;vec4 ga=texture2D(uGr,q.zy),gb=texture2D(uGr,q.zx),gc=texture2D(uGr,q.yx);vec2 xa=(ga.xy-.5)*2.,xb=(gb.xy-.5)*2.,xc=(gc.xy-.5)*2.;gG+=(w.x*vec3(0.,xa.y,xa.x)+w.y*vec3(xb.y,0.,xb.x)+w.z*vec3(xc.y,xc.x,0.))*(.10+.24*gMi)*(1.+vDd.y*.5);
  float sk=0.;for(int i=0;i<4;i++){vec3 e=uScB[i]-uScA[i],f=vBp-uScA[i];float t=clamp(dot(f,e)/dot(e,e),0.,1.),d=length(f-e*t);sk=max(sk,smoothstep(1.,.45,d/(.075*sqrt(max(0.,4.*t*(1.-t)))+.004)*step(d,.6)+step(.6,d)*2.));}
  gG*=1.-.75*sk;gCv=mix(gCv,.8,sk*.8);gId=mix(gId,.5,sk);
  float bl=texture2D(uGr,vBp.zy*.09).a*w.x+texture2D(uGr,vBp.zx*.09).a*w.y+texture2D(uGr,vBp.yx*.09).a*w.z;gGr=ga.z*w.x+gb.z*w.y+gc.z*w.z;
  float ed=smoothstep(.55,.98,gCv),cr=1.-smoothstep(.02,.62,gCv);vec3 c0=diffuseColor.rgb;float lm=dot(c0,vec3(.3,.6,.1));
  c0=mix(c0,c0.gbr,(gId-.5)*.10+(bl-.5)*.10);c0=mix(vec3(lm),c0,.88+.30*gId); /* no two scales quite alike */
  c0*=mix(.66,1.10,smoothstep(.1,.95,gCv))*(.52+.46*gId)*(.80+.42*bl)*(.88+.24*gGr);c0=mix(c0,c0*.24+vec3(.012,.009,.006),cr*.88);c0=mix(c0,c0*1.28+lm*.10+.006,ed*step(.35,fract(gId*7.3))*.55);
  c0=mix(c0,c0*.6+vec3(.16,.10,.09),sk*.75);
  float du=smoothstep(1.1,.0,vBp.y)*(.35+.65*bl)*(1.-uWet);c0=mix(c0,vec3(.19,.16,.115),du*.50*(.4+.6*cr)); /* dust off the clifftop about the feet */
  diffuseColor.rgb=c0*mix(1.,.62,uWet*.8); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(mix(.92,.40+.20*gId+.16*(gGr-.5),smoothstep(.15,.85,gCv))+vDd.y*.10-uWet*.24,.14,1.);')
      .replace('#include <normal_fragment_maps>', '{float nk=.66*smoothstep(75.,14.,vViewPosition.z)+.14;normal=normalize(normal-nk*(gG.x*vAx+gG.y*vAy+gG.z*vAz));}')
      .replace('#include <emissivemap_fragment>', `{vec3 V=normalize(vViewPosition);float nv=clamp(dot(V,normal),0.,1.),fr=pow(1.-nv,3.);float gl=clamp(1.-roughnessFactor,0.,1.);
  vec3 film=.5+.5*cos(6.2832*(vec3(0.,.33,.67)+nv*1.15+gId*.22));totalEmissiveRadiance+=mix(uRim,film*uRim*1.6,.6)*uHzn*fr*(.05+.09*gId)*gCv; /* the film of colour */
  totalEmissiveRadiance+=drgEnv(normal,V,gl)*drgFr(normal,V,.035)*gCv*gCv*(.30+.70*gl)*(.75+uWet*.9)*vColor.g/(vColor.g+.02);
  totalEmissiveRadiance+=vec3(1.,.30,.05)*uHeat*vDd.z*(1.7*pow(1.-gCv,1.5)+.30);}`)
      .replace('#include <output_fragment>', `
#if NUM_DIR_LIGHTS > 0
{ vec3 V=normalize(vViewPosition),L=directionalLights[0].direction,H=normalize(V+L);float nl=max(0.,dot(normal,L)),wr=max(0.,dot(normalize(vNormal),L)*.6+.4)-max(0.,dot(normalize(vNormal),L));float lit=clamp(dot(reflectedLight.directDiffuse,vec3(1.))/(dot(diffuseColor.rgb*directionalLights[0].color,vec3(1.))*max(nl,.05)*.3183*3.1416+1e-4),0.,1.);
  outgoingLight+=directionalLights[0].color*lit*pow(max(0.,dot(normal,H)),110.)*(.16+.9*uWet)*gCv*step(.001,nl); /* the thin sharp gloss on the horn of each scale */
  outgoingLight+=directionalLights[0].color*diffuseColor.rgb*vec3(1.,.55,.42)*max(wr,0.)*.16; } /* light that soaks a little way into the skin past the edge of the shadow */
#endif
#include <output_fragment>`); };
  return m;
}
/* horn, claw and tooth: long fibres, growth rings, hairline cracks, dirt where it leaves the skin, and a polish that picks up the sky */
function drgHornMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .4, metalness: 0 }), U = Object.assign({ uGr: { value: drgTex().grain } }, DRG_ENV);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vHu;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvHu=uv;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vHu;float gF,gRg;').replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + DRG_GLSL + 'float drgHh(vec2 u){vec4 a=texture2D(uGr,vec2(u.y*2.,u.x*1.1)),b=texture2D(uGr,vec2(u.y*3.,u.x*5.));return a.z*.62+b.z*.2+.16*(.5+.5*sin(u.x*95.+a.a*9.))*(1.-u.x)+.12*b.a;}')
      .replace('#include <color_fragment>', '#include <color_fragment>\ngF=drgHh(vHu);gRg=texture2D(uGr,vec2(vHu.y*2.,vHu.x*1.6)).a;{float ck=smoothstep(.30,.20,texture2D(uGr,vec2(vHu.y*3.,vHu.x*.7)+.4).z)*(1.-vHu.x);diffuseColor.rgb*=.74+.50*gF;diffuseColor.rgb*=.82+.36*gRg;diffuseColor.rgb*=1.-.55*ck;diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.34,.29,.25),diffuseColor.rgb,smoothstep(.0,.16,vHu.x+(gF-.5)*.10));}')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(.62-.30*vHu.x+.30*(gF-.5)-uWet*.2,.14,1.);')
      .replace('#include <normal_fragment_maps>', 'normal=drgBump(normal,vHu,gF,drgHh(vHu+dFdx(vHu)),drgHh(vHu+dFdy(vHu)),.012*smoothstep(40.,8.,vViewPosition.z));')
      .replace('#include <emissivemap_fragment>', '{vec3 V=normalize(vViewPosition);float gl=1.-roughnessFactor;totalEmissiveRadiance+=drgEnv(normal,V,gl)*drgFr(normal,V,.045)*(.35+.65*gl)*smoothstep(0.,.12,vHu.x);}')
      .replace('#include <output_fragment>', `
#if NUM_DIR_LIGHTS > 0
outgoingLight+=directionalLights[0].color*diffuseColor.rgb*vec3(1.2,.8,.5)*pow(max(0.,dot(-directionalLights[0].direction,normal)),1.5)*smoothstep(.45,1.,vHu.x)*.35; /* the thin tips let light through */
#endif
#include <output_fragment>`); };
  return m;
}
function drgWingMat(U) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: 0, side: THREE.DoubleSide }); U.uWg = { value: drgTex().wing }; U.uBil = U.uBil || { value: 0 }; U.uFoldK = U.uFoldK || { value: 0 }; U.uPl = { value: 0 }; U.uGr = { value: drgTex().grain }; Object.assign(U, DRG_ENV);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aD;varying vec3 vDd;varying vec2 vWu;uniform float uBil,uFoldK;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDd=aD;vWu=uv;transformed+=objectNormal*aD.x*uBil;transformed.y-=aD.x*uFoldK;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vDd;varying vec2 vWu;uniform sampler2D uWg;uniform float uPl;vec3 gW;float gM;').replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + DRG_GLSL + `float drgWh(vec2 u){vec3 w=texture2D(uWg,u,.8).xyz;vec4 g=texture2D(uGr,u*vec2(7.,9.));return w.y*.42+w.z*.34+g.z*.09+g.a*.12+uPl*(1.4*abs(sin(u.x*20.+w.x*1.5))+.4*sin(u.x*47.+u.y*5.))+(.5+.5*sin(u.y*150.+w.x*9.))*.05;}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
gW=texture2D(uWg,vWu).xyz;{vec4 g=texture2D(uGr,vWu*vec2(5.,6.));diffuseColor.rgb*=.60+.80*gW.x;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.38,.36),smoothstep(.05,.6,gW.y)*.55);diffuseColor.rgb*=.74+.52*g.a;diffuseColor.rgb*=1.-.55*uPl*smoothstep(.45,.0,abs(sin(vWu.x*20.+gW.x*1.5)));diffuseColor.rgb*=mix(1.,.62,smoothstep(.80,1.,vWu.y)*g.a);diffuseColor.rgb*=mix(1.,.66,uWet*.7);}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(.62-.16*gW.x+.12*gW.y-uWet*.28,.16,1.);')
      .replace('#include <normal_fragment_maps>', '{float k=.030*smoothstep(90.,10.,vViewPosition.z);normal=drgBump(normal,vWu,drgWh(vWu),drgWh(vWu+dFdx(vWu)),drgWh(vWu+dFdy(vWu)),k);}')
      .replace('#include <emissivemap_fragment>', '{vec3 V=normalize(vViewPosition);float gl=1.-roughnessFactor;totalEmissiveRadiance+=drgEnv(normal,V,gl)*drgFr(normal,V,.03)*(.25+.5*gl)*(1.-.6*uPl);}')
      .replace('#include <output_fragment>', `
#if NUM_DIR_LIGHTS > 0
{ vec3 L=directionalLights[0].direction;float bk=max(0.,-dot(normal,L)),fw=pow(max(0.,dot(-normalize(vViewPosition),L)),6.);vec3 tc=mix(diffuseColor.rgb,vec3(.62,.14,.06),.18)*vec3(1.35,.88,.62);outgoingLight+=directionalLights[0].color*tc*(bk*(.40+.30*gW.x)+bk*fw*1.6)*(1.-.72*gW.y)*(1.-vDd.y*.75)*(1.-uPl*.85); } /* sunlight through the skin, brightest looking into the sun, with the blood vessels dark against it */
#endif
#include <output_fragment>`); };
  return m;
}
/* the eye. The iris lies behind a clear bulging cornea, so it shifts as you move round it; the slit opens and narrows; at night the back of the eye shines */
function drgEyeMat(G, U) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .05, metalness: 0 }); U.uPup = { value: .16 }; U.uNight = { value: 0 }; const E = Object.assign({ uIr: { value: new THREE.Color(...G.eye) }, uPup: U.uPup, uNight: U.uNight, uGr: { value: drgTex().grain } }, DRG_ENV);
  m.onBeforeCompile = s => { Object.assign(s.uniforms, E);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vEn,vEx,vEy,vEz;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvEn=normalize(position);vEx=normalMatrix*vec3(1.,0.,0.);vEy=normalMatrix*vec3(0.,1.,0.);vEz=normalMatrix*vec3(0.,0.,1.);{float c=smoothstep(.70,1.,vEn.z);transformed*=1.+.10*c;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEn,vEx,vEy,vEz;uniform vec3 uIr;uniform float uPup,uNight;vec3 gEm;').replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + DRG_GLSL)
      .replace('#include <color_fragment>', `{ vec3 n=normalize(vEn),V=normalize(vViewPosition),v=vec3(dot(V,normalize(vEx)),dot(V,normalize(vEy)),dot(V,normalize(vEz)));vec3 rf=refract(-v,n,.75);float dp=.20*smoothstep(.55,.95,n.z);vec2 q=n.xy+rf.xy/max(.25,-rf.z)*dp;float r=length(q),a=atan(q.y,q.x);
  vec4 g=texture2D(uGr,vec2(a*.6366,r*.55)),g2=texture2D(uGr,vec2(a*1.2732+.3,r*1.1));float fb=g.z*.6+g2.z*.4,R=.66;
  float sl=abs(q.x)/(uPup*max(.02,1.-pow(abs(q.y)/.60,2.2))+.004*(fb-.5)),pu=smoothstep(1.,1.14,abs(q.y)<.60?sl:9.);
  vec3 ir=mix(uIr*1.55+vec3(.10,.07,0.),uIr*.75,smoothstep(.10,.42,r));ir=mix(ir,uIr*vec3(.42,.16,.08),smoothstep(.36,.62,r));ir*=.35+1.35*smoothstep(.22,.80,fb);ir+=uIr*vec3(1.,.9,.5)*.9*smoothstep(.72,.9,fb)*(1.-r);ir*=1.-.55*exp(-pow((sl-1.35)*1.8,2.)); /* fibres, a pale ring, a dark rim round the slit */
  ir*=.62+.75*clamp(.5+dot(normalize(q+1e-4),-v.xy)*.6,0.,1.);float li=smoothstep(R-.10,R+.02,r);vec3 sc=mix(vec3(.10,.035,.02),vec3(.34,.20,.10),g.a)*(.5+.5*g2.a);
  vec3 c=mix(ir*pu,vec3(.006,.004,.003),smoothstep(R-.16,R-.02,r));c=mix(c,sc*.6,li);c*=.45+.55*smoothstep(1.05,.55,abs(n.y+.12)); /* the lids shade it */
  diffuseColor.rgb=c;gEm=c*.22+uIr*uNight*(1.-pu*.55)*(1.-li)*.9; }`)
      .replace('#include <emissivemap_fragment>', '{vec3 V=normalize(vViewPosition);totalEmissiveRadiance+=gEm*(.25+uHzn)+uIr*uNight*.0+drgEnv(normal,V,.95)*drgFr(normal,V,.04)*1.1;}'); };
  return m;
}

/* ---------- painting: colour by where a point lies on the animal ---------- */
function drgPainter(P, J, G) {
  const sp = []; for (let i = DRG_NT; i >= 0; i--) sp.push(J['tl' + i]); sp.push(J.hips, J.spine, J.chest); for (let i = 0; i < DRG_NN; i++) sp.push(J['nk' + i]); sp.push(J.head, [0, J.head[1] - .02, J.head[2] + 1.5 * P.head]);
  const S = [0]; for (let i = 1; i < sp.length; i++) S.push(S[i - 1] + Math.hypot(sp[i][1] - sp[i - 1][1], sp[i][2] - sp[i - 1][2])); const N = (x, y, z) => drgFbm(x + G.seed % 97, y, z);
  /* s: how far along the spine; up: 1 on the back, -1 on the belly; r: how far from the spine */
  const where = (x, y, z) => { let bd = 1e9, bi = 0, bt = 0; for (let i = 0; i < sp.length - 1; i++) { const a = sp[i], b = sp[i + 1], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((y - a[1]) * dy + (z - a[2]) * dz) / (dy * dy + dz * dz), 0, 1), d = (y - a[1] - dy * t) ** 2 + (z - a[2] - dz * t) ** 2; if (d < bd) { bd = d; bi = i; bt = t; } }
    const a = sp[bi], b = sp[bi + 1], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dy, dz), ry = y - a[1] - dy * bt, rz = z - a[2] - dz * bt, u = (ry * dz - rz * dy) / l, r = Math.hypot(x, ry, rz) || 1e-4; return { s: S[bi] + (S[bi + 1] - S[bi]) * bt, up: u / r, r, end: S[S.length - 1], hd: S[S.length - 2] }; };
  const A = G, mx = (a, b, t) => { t = clamp(t, 0, 1); a[0] += (b[0] - a[0]) * t; a[1] += (b[1] - a[1]) * t; a[2] += (b[2] - a[2]) * t; };
  /* limb: 1 on legs and wing arms; tip: 0 to 1 towards the ends of them */
  const paint = (x, y, z, w, limb, tip, ao, out) => { out[0] = A.main[0]; out[1] = A.main[1]; out[2] = A.main[2]; const n = N(x * 1.3, y * 1.3, z * 1.3), n2 = N(x * 4.7, y * 4.7, z * 4.7), f = w.s * 1.15 * A.patF / Math.sqrt(P.bl), up = limb > .5 ? .25 : w.up;
    mx(out, A.back, drgS(-.05, .85, up + n * .55) * .88); mx(out, A.back, drgS(.1, .5, n2 + n * .4) * .3);
    if (A.pat === 0) mx(out, A.mark, drgS(.15, .6, Math.sin(f * 3.4 + n * 3.2 + Math.abs(up) * 1.5) - .25 + n2 * .3) * drgS(-.45, .1, up) * .75); // tiger bars
    else if (A.pat === 1) mx(out, A.mark, drgS(.08, .36, N(x * 2.6 + 9, y * 2.6, z * 2.6)) * drgS(-.5, .0, up) * .72); // blotches
    else if (A.pat === 2) mx(out, A.mark, drgS(-.2, .8, up) * drgS(-.1, .35, n + .12) * .6 + tip * .5); // a wash of colour along the back
    else mx(out, A.mark, drgS(.18, .34, N(x * 5.2, y * 5.2 + 5, z * 5.2)) * drgS(-.35, .1, up) * .7); // speckles
    if (limb < .5) mx(out, A.belly, drgS(-.42, -.74, w.up + n * .16) * .95); mx(out, A.back, tip * .75);
    const v = 1 + n2 * .26; const k = v * (.16 + .84 * ao * ao); out[0] *= k; out[1] *= k; out[2] *= k; return out; };
  return { where, paint, len: S[S.length - 1], at: s => { let i = 1; while (i < sp.length - 1 && S[i] < s) i++; const t = clamp((s - S[i - 1]) / (S[i] - S[i - 1]), 0, 1), a = sp[i - 1], b = sp[i]; return { p: drgMix(a, b, t), t: new THREE.Vector3(0, b[1] - a[1], b[2] - a[2]).normalize() }; }, hd: S[S.length - 2] };
}

/* ---------- putting one together. q: 1 is full detail; bigger numbers are coarser ---------- */
function* drgMake(stage, G, q = 1) {
  yield* drgTexMake();
  const P = Object.assign({}, DRG_P[stage]), J = drgJoints(P), prims = drgPrims(P, J), PT = drgPainter(P, J, G), U = { uRim: { value: new THREE.Color(...G.acc).lerp(new THREE.Color(1, 1, 1), .35) }, uHeat: { value: 0 }, uBil: { value: 0 }, uFoldK: { value: 0 } };
  const hide = new DrgGeo(), horn = new DrgGeo(), wing = new DrgGeo(), flesh = new DrgGeo(), h = P.head, H = J.head, sn = P.snout, hq = (x, y, z) => [H[0] + x * h, H[1] + y * h, H[2] + (z > .55 ? .55 + (z - .55) * sn : z) * h];
  const LIMB = DRG_B.map(b => /^(thigh|shin|hock|foot|arm|fore|wrist|hand|w|f\d)/.test(b[0]) ? 1 : 0), TIP = DRG_B.map(b => /^(foot|hand)/.test(b[0]) ? 1 : /^(hock|wrist|wHa)/.test(b[0]) ? .55 : /^(shin|fore|wFo)/.test(b[0]) ? .15 : 0), HEADY = DRG_BI.head;
  const col = [0, 0, 0];
  /* one stretch of hide: skin it, press in the belly plates, work out what moves each point, shade the hollows, paint it */
  const part = function* (pr, cell, box, keep, jaw) {
    const S = yield* drgSkin(pr, cell, box, keep), v0 = hide.count, i0 = hide.ix.length, n = S.pos.length / 3, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S.pos, 3)); g.setIndex(S.idx); g.computeVertexNormals(); const NM = g.attributes.normal, pitch = .27 * Math.pow(P.bl, .7);
    const bw = new Map();
    for (let i = 0; i < n; i++) { let x = S.pos[i * 3], y = S.pos[i * 3 + 1], z = S.pos[i * 3 + 2]; const L = S.LS[S.lst[i]]; let nx = x === 0 ? 0 : NM.getX(i), ny = NM.getY(i), nz = NM.getZ(i); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      bw.clear(); let mn = 1e9; for (const p of L) if (!p.sub && p.bone >= 0) { const d = drgD(p, x, y, z); if (d < mn) mn = d; } for (const p of L) if (!p.sub && p.bone >= 0) { const d = drgD(p, x, y, z), k = Math.exp(-(d - mn) / (.08 + .30 * p.rm)); bw.set(p.bone, Math.max(bw.get(p.bone) || 0, k)); }
      const bones = []; let limb = 0, tip = 0, tw = 0; for (const [b, k] of bw) if (k > .03) { bones.push([b, k * k]); limb += LIMB[b] * k; tip += TIP[b] * k; tw += k; } limb /= tw; tip /= tw; if (jaw) { bones.length = 0; bones.push([DRG_BI.jaw, 1]); }
      let ao = 0; for (let k = 1; k <= 4; k++) { const e = .035 * k * k * (stage === 'baby' ? .7 : 1); ao += clamp((e - drgF(L, x + nx * e, y + ny * e, z + nz * e)) / e, 0, 1) / k; } ao = clamp(1 - ao * .62, 0, 1); if (jaw) { const o = drgF(prims, x + nx * .05, y + ny * .05, z + nz * .05); ao *= drgS(-.06, .05, o) * .7 + .3; }
      const w = PT.where(x, y, z); const onHead = z > H[2] + .12 * h && y > H[1] - .6 * h && limb < .2, up9 = onHead && !jaw ? (w.up = Math.max(w.up, -.28)) : 0, bel = limb > .4 || onHead ? 0 : drgS(-.50, -.78, w.up) * (1 - drgS(PT.hd - .3 * h, PT.hd + .05 * h, w.s));
      if (bel > 0) { const f = (w.s / pitch) % 1, pl = drgS(0, .16, f) * (1 - .55 * f), d = bel * .052 * pl * Math.min(1, w.r / .3); x += x === 0 ? 0 : nx * d; y += ny * d; z += nz * d; ao *= 1 - bel * .55 * (1 - drgS(0, .14, f)) * (f < .5 ? 1 : 0); }
      const u2 = drgS(0, .16, Math.abs(w.up - .2)); let fine = clamp(Math.max(limb * .55 + tip * .5, onHead || jaw ? .85 : 0, drgS(4.2, 1.2, w.s) * .8, drgS(-.1, -.5, w.up) * .5) + (stage === 'baby' ? .1 : 0), 0, 1); const mouth = (onHead || jaw) && (jaw ? ny > .6 && Math.abs(x) < .13 * h : ny < -.6 && y < H[1] - .08 * h && Math.abs(x) < .16 * h && z > H[2] + .5 * h) ? 1 : 0;
      PT.paint(x, y, z, w, limb, clamp(tip + (w.s < 1.4 ? .5 : 0), 0, 1), ao, col); if (jaw) { const k = .55; for (let c = 0; c < 3; c++) col[c] += (G.belly[c] * (.35 + .65 * ao) - col[c]) * k * drgS(.2, -.5, ny); } if (mouth) { col[0] = .20 * ao; col[1] = .035 * ao; col[2] = .04 * ao; fine = 1; }
      const thr = limb < .3 ? drgS(PT.hd - 3.6 * P.neck, PT.hd - .6 * P.neck, w.s) * drgS(.1, -.5, w.up) : 0;
      hide.v([x, y, z], bones, col, null, [fine, Math.max(bel, mouth), onHead || jaw ? .05 : thr]); if (i % 2500 === 2499) yield; }
    for (const k of S.idx) hide.ix.push(k + v0); hide.mirror(v0, i0, true); yield; };
  const top = Math.max(H[1], J.wHa[1]) + 1.2, inHead = (x, y, z) => x < .9 * h && (z - H[2]) + (y - H[1]) * .55 > -.16 * h && y > H[1] - .9 * h, box = [[0, -.2, J['tl' + DRG_NT][2] - .4], [J.wHa[0] + .4, top, H[2] + 2 * h]], ch = P.cell * q, hh = P.hcell * q;
  yield* part(prims, ch, box, (x, y, z) => !((z - H[2]) + (y - H[1]) * .55 > -.16 * h + ch * 2.6 && y > H[1] - .9 * h && x < .9 * h));
  yield* part(prims.filter(p => p.az > H[2] - 2.2 || p.az + p.bz > H[2] - 2.2), hh, [[0, H[1] - .9 * h, H[2] - .6 * h], [.8 * h, H[1] + .8 * h, H[2] + 1.75 * h]], inHead);
  yield* part(drgJawPrims(P, J), hh, [[0, H[1] - .6 * h, H[2] - .1], [.5 * h, H[1] + .1 * h, H[2] + 1.7 * h]], null, true);

  /* horn: dark at the root and paler to the tip, or the other way about */
  const hc = (t, a) => { const k = clamp(t * 1.15 + .05 * Math.sin(a * 3 + t * 30), 0, 1), s = .82 + .18 * Math.sin(t * 70); return [0, 1, 2].map(i => lerp(G.horn[0][i], G.horn[1][i], k) * s); }, ivory = (t) => [.62 - t * .06, .55 - t * .02, .40 + t * .06].map(v => v * (.42 + .58 * drgS(0, .3, t))), nail = t => [0, 1, 2].map(i => lerp(.018, G.horn[1][i] * .55, t * .7));
  const B = DRG_BI, hd = B.head, both = f => { const v0 = horn.count, i0 = horn.ix.length; f(); horn.mirror(v0, i0, false); }, hs = P.horn, seg = q > 1.4 ? 7 : 20;
  both(() => {
    drgHorn(horn, hq(.165, .30, .10), [.34, .55, -1], 1.45 * hs * h, .108 * h * (.5 + .5 * hs), hd, hc, { bend: [-.15, .12, .55], rings: 13, n: q > 1.4 ? 14 : 90, seg: seg + 6, pw: .72 }); // the great horns, swept back and tipped forward
    drgHorn(horn, hq(.255, .16, .06), [.75, .22, -1], .78 * hs * h, .066 * h * (.5 + .5 * hs), hd, hc, { bend: [-.2, .35, .1], rings: 8, n: q > 1.4 ? 16 : 50, seg, pw: .75 }); drgHorn(horn, hq(.285, -.0, .07), [.85, -.18, -1], .5 * hs * h, .05 * h * (.5 + .5 * hs), hd, hc, { bend: [-.1, .3, 0], rings: 5, n: q > 1.4 ? 12 : 34, seg, pw: .8 });
    for (let i = 0; i < 4; i++) drgHorn(horn, hq(.185 + .02 * Math.sin(i), .325 - i * .006, .30 + i * .125), [.35, .8, -.75], (.17 - i * .024) * hs * h, .032 * h * (.6 + .4 * hs), hd, hc, { bend: [0, 0, -.3], n: q > 1.4 ? 6 : 14, seg: q > 1.4 ? 7 : 12 }); // brow
    for (let i = 0; i < 5; i++) drgHorn(horn, hq(.235 - i * .012, -.185 - i * .006, .22 + i * .15), [.9, -.35, -.7], (.26 - i * .035) * hs * h, .034 * h * (.6 + .4 * hs), B.jaw, hc, { bend: [0, -.1, -.4], n: q > 1.4 ? 7 : 16, seg: q > 1.4 ? 7 : 12 }); // along the jaw
    for (let i = 0; i < 3; i++) drgHorn(horn, hq(.03 + i * .006, -.29, 1.24 - i * .13), [.12, -1, -.5], (.17 - i * .03) * hs * h, .028 * h * (.6 + .4 * hs), B.jaw, hc, { bend: [0, 0, -.5], n: q > 1.4 ? 6 : 14, seg: q > 1.4 ? 7 : 12 }); // beard
    for (const [p, a, f, l] of P.toes) { const c = P.claw * P.lr; drgHorn(horn, [p[0], p[1] + .02 * c, p[2]], [Math.sin(a), .42, Math.cos(a)], .42 * c * (f === 'hand' ? .88 : 1), .066 * c, drgBi(f), nail, { bend: [0, -1.75, 0], n: q > 1.4 ? 12 : 26, seg: q > 1.4 ? 9 : 20, sink: .5, pw: .66, sb: .78, keel: .14 });  }
    drgHorn(horn, J.wHa, [.25, .5, 1], .5 * P.wing * (.6 + .4 * P.claw), .07 * P.wing, drgBi('wHa'), nail, { bend: [.3, -.9, 0], n: q > 1.4 ? 12 : 24, seg: q > 1.4 ? 9 : 18, pw: .65, sb: .8, keel: .12 }); // the hook at the wrist of the wing
    /* a double row of small studs either side of the spine */
    if (hs > .4) for (let i = 0; i < 26; i++) { const s = lerp(2.4, PT.hd - .5, i / 25), a = PT.at(s), n = new THREE.Vector3(0, a.t.z, -a.t.y), rr0 = drgTop(prims, a.p, [.42, n.y * .9, n.z * .9]); if (rr0) drgHorn(horn, rr0, [.42, n.y, n.z - .5], .13 * hs * (.6 + .4 * Math.sin(i / 25 * Math.PI)), .045, drgNear(PT, J, s), hc, { n: q > 1.4 ? 5 : 9, seg: q > 1.4 ? 6 : 10, bend: [0, 0, -.5] }); }
  });
  /* teeth: small ones packed between the big, longest near the front */
  { const v0 = flesh.count, i0 = flesh.ix.length;
    const tk = P.tooth, up = i => { const t = i / 12; return hq(lerp(.208, .095, Math.pow(t, .9)), -.125, .60 + t * .84); }, lo = i => { const t = i / 11; return hq(lerp(.168, .068, Math.pow(t, .9)), -.175, .6 + t * .75); };
    for (let i = 0; i < 13; i++) { const f = i === 10 || i === 11 ? 1.9 : i === 5 ? 1.35 : .75 + .25 * Math.sin(i * 2.3); drgHorn(flesh, up(i), [.10, -1, -.05], .150 * f * tk * h, .026 * Math.sqrt(f) * h * (.5 + .5 * tk), hd, ivory, { bend: [-.1, 0, -.45], n: q > 1.4 ? 6 : 14, seg: q > 1.4 ? 7 : 12, pw: 1 }); }
    for (let i = 0; i < 12; i++) { const f = i === 10 ? 1.7 : i === 6 ? 1.25 : .7 + .25 * Math.sin(i * 1.9); drgHorn(flesh, lo(i), [.10, 1, -.05], .125 * f * tk * h, .024 * Math.sqrt(f) * h * (.5 + .5 * tk), B.jaw, ivory, { bend: [-.1, 0, -.4], n: q > 1.4 ? 6 : 14, seg: q > 1.4 ? 7 : 12, pw: 1 }); }
    flesh.mirror(v0, i0, false); }
  drgHorn(horn, hq(0, .135, 1.34), [0, 1, -.35], .20 * hs * h, .045 * h * (.5 + .5 * hs), hd, hc, { bend: [0, 0, -.8], rings: 3, n: q > 1.4 ? 9 : 24, seg }); // nose horn
  for (let i = 0; i < 4; i++) drgHorn(horn, hq(0, .235 - i * .022, .56 + i * .17), [0, .8, -1], (.12 - i * .014) * hs * h, .028 * h, hd, hc, { n: q > 1.4 ? 5 : 12, seg: q > 1.4 ? 7 : 12, sb: .6 });
  yield;
  /* the crest: blades down the whole length of the spine, tallest over the shoulders and thinning out along the tail */
  { const step = .34 * Math.pow(P.bl, .8), n = Math.floor((PT.len - 1.4 * h - .5) / step); for (let i = 0; i <= n; i++) { const s = .5 + i * step, a = PT.at(s), k = s / PT.hd, sz = P.spike * (.13 + .40 * drgS(.0, .55, k) * (1 - .38 * drgS(.72, 1.02, k)) + (i % 2 ? 0 : .07)), nn = [0, a.t.z, -a.t.y], tp = drgTop(prims, a.p, nn); if (!tp || s > PT.hd - .1) continue;
      drgHorn(horn, tp, [0, nn[1] - a.t.y * .75, nn[2] - a.t.z * .75], sz * 1.35, sz * .30, drgNear(PT, J, s), hc, { bend: [0, a.t.y * -.4 - .1, -a.t.z * .75], n: q > 1.4 ? 7 : 24, seg: seg - 1, sb: .26, sink: 1.5, pw: .85, up: [0, a.t.y, a.t.z] }); } }
  /* the blade at the end of the tail */
  { const T = J['tl' + DRG_NT], b = B['tl' + (DRG_NT - 1)], w = P.body * P.tail * (.45 + .55 * P.spike); drgHorn(horn, [T[0], T[1], T[2] + .1], [0, 0, -1], 1.15 * w, .075 * w, b, hc, { n: q > 1.4 ? 12 : 24, seg: q > 1.4 ? 8 : 14, pw: .9 }); both(() => { for (const [z, l, r] of [[.05, .82, .055], [-.28, .62, .045], [-.52, .4, .035]]) drgHorn(horn, [.02, T[1], T[2] + z * w], [.82, .06, -.75], l * w, r * w, b, hc, { bend: [-.55, 0, -.5], n: q > 1.4 ? 12 : 24, seg: q > 1.4 ? 8 : 14 }); }); }
  yield;

  /* fingers of the wing: bone under tight skin, swollen at the joint */
  const w = P.wing, wv = hide.count, wi = hide.ix.length, fp = (i, t) => { const a = J['f' + i + 'a'], b = J['f' + i + 'b'], c = J['f' + i + 't']; const u = 1 - t, m = [0, 1, 2].map(k => 2 * b[k] - .5 * (a[k] + c[k])); return [0, 1, 2].map(k => u * u * a[k] + 2 * u * t * m[k] + t * t * c[k]); }, fb = (i, t) => { const k = drgS(.38, .56, t); return [[drgBi('f' + i + 'a'), 1 - k], [drgBi('f' + i + 'b'), k]]; };
  for (let i = 0; i < 4; i++) { const pts = []; for (let k = 0; k <= 64; k++) pts.push(fp(i, k / 64)); drgLoft(hide, pts, t => w * (lerp(.085, .016, Math.pow(t, .8)) + .032 * Math.exp(-(((t - .47) / .045) ** 2)) + .02 * Math.exp(-(((t - .02) / .06) ** 2))), q > 1.4 ? 6 : 16, t => fb(i, t), (t) => [0, 1, 2].map(k => lerp(G.main[k], G.back[k], .35 + .6 * t) * .9), { d: () => [1, .35, 0] }); }
  hide.mirror(wv, wi, false);
  /* the sails between them. aD.x: how free the skin is to belly out, aD.y: thickness (it is thick by the bone, and lets less light through) */
  const NU = q > 1.4 ? 18 : 64, NV = q > 1.4 ? 9 : 30, wv0 = wing.count, wi0 = wing.ix.length, mc = (u, v, x, y, z) => { const n = drgFbm(x * .9 + G.seed % 53, y, z * .9), e = Math.min(v, 1 - v), k = .85 + .5 * n; const o = [0, 1, 2].map(i => lerp(G.mem[i], G.back[i], .62 * Math.exp(-e * 16) + .35 * drgS(.7, 1, u)) * k); if (G.pat === 0 || G.pat === 1) { const s = drgS(.3, .55, Math.sin(u * 15 + n * 3)) * .4; for (let i = 0; i < 3; i++) o[i] = lerp(o[i], G.back[i] * 1.4, s); } return o; };
  const sail = (nu, nv, pt, bn, free) => { const v0 = wing.count; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, v = j / nv, p = pt(u, v); wing.v(p, bn(u, v), mc(u, v, ...p), [v, u], [free(u, v), Math.exp(-Math.min(v, 1 - v) * 18), 0]); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = v0 + i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; wing.ix.push(a, b, c, b, d, c); } };
  const jag = (v, s) => .17 * Math.pow(Math.sin(Math.PI * v), .8) + .012 * Math.sin(v * 31 + s) + .008 * Math.sin(v * 67 + s * 2);
  for (let f = 0; f < 3; f++) sail(NU, NV, (u, v) => { const t = Math.min(1, u * (1 - jag(v, f))); return drgMix(fp(f, t), fp(f + 1, t), v); }, (u, v) => { const t = u * (1 - jag(v, f)); return fb(f, t).map(b => [b[0], b[1] * (1 - v)]).concat(fb(f + 1, t).map(b => [b[0], b[1] * v])); }, (u, v) => Math.sin(Math.PI * v) * Math.min(1, u * 2) * .5 * w);
  wing.mirror(wv0, wi0, false);
  /* fans of skin behind the cheeks */
  { const v0 = wing.count, i0 = wing.ix.length, k = P.frill * h, c = hq(.24, .02, .02), R0 = 5, sp = i => { const a = lerp(.95, -.75, i / (R0 - 1)), l = (.62 - .09 * Math.abs(i - 1.6)) * k; return [c[0] + .30 * l + .02, c[1] + Math.sin(a) * l, c[2] - Math.cos(a) * l * .85]; };
    for (let i = 0; i < R0 - 1; i++) { const a = sp(i), b = sp(i + 1); sail(7, 7, (u, v) => { const t = u * (1 - .22 * Math.sin(Math.PI * v)); return drgMix(c, drgMix(a, b, v), t); }, () => [[hd, 1]], () => 0); } wing.mirror(v0, i0, false);
    both(() => { for (let i = 0; i < R0; i++) { const a = sp(i); drgHorn(horn, c, [a[0] - c[0], a[1] - c[1], a[2] - c[2]], Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]) * 1.04, .02 * k + .008, hd, hc, { n: q > 1.4 ? 8 : 16, seg: q > 1.4 ? 6 : 10 }); } }); }
  yield;
  /* tongue: long, grooved and forked */
  { const c = t => [.34 - t * .12, .045, .06 + t * .02], j = [[B.jaw, 1]]; const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(hq(0, -.175 + .035 * Math.sin(t * 3), .42 + t * .72)); } drgLoft(flesh, pts, t => .07 * h * Math.pow(1 - t * .72, .8), 12, () => j, c, { sn: .36 }); const v0 = flesh.count, i0 = flesh.ix.length; drgLoft(flesh, [[.018, -.146, 1.12], [.03, -.142, 1.2], [.048, -.142, 1.28], [.07, -.15, 1.34]].map(p => hq(...p)), t => .021 * h * (1 - t * .9), 8, () => j, c, { sn: .6 }); flesh.mirror(v0, i0, false); }

  /* ---------- skeleton ---------- */
  const bones = DRG_B.map(([n]) => { const b = new THREE.Bone(); b.name = n; return b; }), side = /^(.*?)(L|R)$/, bp = DRG_B.map(([n]) => { const m = side.exec(n), k = J[n] || J[m[1]]; return m && m[2] === 'R' ? [-k[0], k[1], k[2]] : k; });
  DRG_B.forEach(([, p], i) => { if (p) { const j = DRG_BI[p]; bones[j].add(bones[i]); bones[i].position.set(bp[i][0] - bp[j][0], bp[i][1] - bp[j][1], bp[i][2] - bp[j][2]); } else bones[i].position.set(...bp[i]); });
  const g = new THREE.Group(); g.add(bones[0]); g.updateMatrixWorld(true); const skel = new THREE.Skeleton(bones), add = (G, mat, sh = true) => { const geo = G.build(); yieldTris += G.ix.length / 3; const m = new THREE.SkinnedMesh(geo, mat); m.bind(skel, new THREE.Matrix4()); m.castShadow = sh; m.receiveShadow = true; m.frustumCulled = false; g.add(m); return m; }; let yieldTris = 0;
  P.J = J; const M = { hide: drgHide(P, U), horn: drgHornMat(), wing: drgWingMat(U), flesh: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .16 }) };
  add(hide, M.hide); yield; add(horn, M.horn); add(wing, M.wing); add(flesh, M.flesh, false); yield;
  /* eyes, with lids that close */
  const em = drgEyeMat(G, U), eyes = [], eg = new THREE.SphereGeometry(P.eyeR, 48, 36), ER = P.eyeR; eg.rotateX(Math.PI / 2); /* the finest part of the ball looks out */
  /* a lid is a thick fold: an outer skin, a rolled edge and an inner face, scaled like the rest of the hide */
  const lidGeo = (() => { const g = new DrgGeo(), nu = 40, prof = []; for (let i = 0; i <= 14; i++) { const t = i / 14; prof.push([1.085 + .05 * Math.sin(t * Math.PI) + .055 * drgS(.72, .96, t), t * Math.PI * .5]); } prof.push([1.115, Math.PI * .5 + .05], [1.07, Math.PI * .5 + .07], [1.03, Math.PI * .5 + .02], [1.02, Math.PI * .36]); const c0 = drgMix(G.main, G.back, .72), v0 = 0;
    for (let i = 0; i < prof.length; i++) for (let j = 0; j <= nu; j++) { const [r, th] = prof[i], a = j / nu * TAU, wr = 1 + .012 * Math.sin(th * 16) * (th > .5 ? 1 : 0), k = i > 14 ? .35 : .62 + .4 * Math.sin(th * 14) * .25; g.v([Math.sin(th) * Math.sin(a) * r * wr * ER, Math.cos(th) * r * wr * ER, Math.sin(th) * Math.cos(a) * r * wr * ER], [[0, 1]], c0.map(v => v * k), null, [1, .25, .2]); }
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < nu; j++) { const a = v0 + i * (nu + 1) + j, b = a + 1, c = a + nu + 1, d = c + 1; g.ix.push(a, c, b, b, c, d); } const o = g.build(); o.deleteAttribute('skinIndex'); o.deleteAttribute('skinWeight'); return o; })();
  for (const s of [1, -1]) { const e = new THREE.Group(); e.position.set(s * P.eyeAt[0], P.eyeAt[1] - H[1], P.eyeAt[2] - H[2]); const ball = new THREE.Mesh(eg, em), piv = new THREE.Group(); ball.rotation.y = s * 1.08; e.add(ball); const lid = new THREE.Mesh(lidGeo, M.hide), low = new THREE.Mesh(lidGeo, M.hide); lid.receiveShadow = low.receiveShadow = true; piv.add(lid, low); piv.rotation.y = s * 1.08; e.add(piv); lid.rotation.x = -.42; lid.rotation.z = -s * .22; low.rotation.set(3.7, 0, s * .1); bones[hd].add(e); eyes.push({ ball, lid, low, s, y0: ball.rotation.y }); yieldTris += (lidGeo.index.count * 2 + eg.index.count) / 3; }
  const hang = drgHang(P, J, G, M.wing, q, mc, fp); for (const m of hang.m) { g.add(m); yieldTris += m.geometry.index.count / 3; }
  const mouth = new THREE.Object3D(); mouth.position.set(0, -.15 * h, (.55 + .82 * sn) * h); bones[hd].add(mouth);
  const bind = Object.fromEntries(DRG_B.map(([n], i) => [n, new THREE.Vector3(...bp[i])])), tipV = {}; for (const s of ['L', 'R']) for (let i = 0; i < 4; i++) { const t = J['f' + i + 't']; tipV['f' + i + s] = new THREE.Vector3(s === 'L' ? t[0] : -t[0], t[1], t[2]); }
  g.userData = { stage, P, J, G, U, M, bones: Object.fromEntries(DRG_B.map(([n], i) => [n, bones[i]])), bind, tipV, eyes, hang, mouth, tris: yieldTris, skel };
  return g;
}
/* the skin from the last finger to the flank, and the web in the crook of the elbow. Bones cannot carry these well: when the wing shuts they have to gather up, not crumple.
   So each frame they are stretched afresh between the arm, the finger and the body, wherever those have got to, with folds that deepen as the wing closes */
function drgHang(P, J, G, mat, q, mc, fp) {
  const NU = q > 2 ? 10 : q > 1.4 ? 16 : 40, NV = q > 2 ? 12 : q > 1.4 ? 20 : 48, EU = q > 1.4 ? 4 : 10, w = P.wing, n = (NU + 1) * (NV + 1) + (EU + 1) * (NV + 1), out = [], jag = v => 1.25 * (.17 * Math.pow(Math.sin(Math.PI * v), .8) + .012 * Math.sin(v * 31 + 5) + .008 * Math.sin(v * 67 + 10));
  for (const s of ['L', 'R']) { const g = new THREE.BufferGeometry(), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), d = new Float32Array(n * 3), ix = []; let k = 0;
    const put = (u, v, th) => { const x = mc(u, v, v * 3 + 7, 1, u * 3); c.set(x, k * 3); uv[k * 2] = v; uv[k * 2 + 1] = u; d[k * 3 + 1] = th; k++; };
    for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) put(i / NU, j / NV, Math.exp(-Math.min(j / NV, 1 - j / NV) * 18)); for (let i = 0; i <= EU; i++) for (let j = 0; j <= NV; j++) put(i / EU, j / NV, .4);
    const grid = (o, a) => { for (let i = 0; i < a; i++) for (let j = 0; j < NV; j++) { const p = o + i * (NV + 1) + j, b = p + 1, e = p + NV + 1, f = e + 1; if (s === 'L') ix.push(p, b, e, b, f, e); else ix.push(p, e, b, b, e, f); } }; grid(0, NU); grid((NU + 1) * (NV + 1), EU);
    for (const [a, v, z] of [['position', new Float32Array(n * 3), 3], ['normal', new Float32Array(n * 3), 3], ['color', c, 3], ['uv', uv, 2], ['aD', d, 3]]) g.setAttribute(a, new THREE.BufferAttribute(v, z)); g.setIndex(ix); g.attributes.position.usage = g.attributes.normal.usage = THREE.DynamicDrawUsage;
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; out.push(m); }
  const T = new Float32Array(NU * NV + NU + NV + 1); for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) T[i * (NV + 1) + j] = clamp(i / NU * (1 - jag(j / NV)), 0, 1);
  return { m: out, NU, NV, EU, T, w };
}
/* the point where a ray from the spine comes out through the hide, so horns and spines are rooted in it */
function drgTop(prims, p, d) { const l = Math.hypot(...d); d = d.map(v => v / l); if (drgF(prims, ...p) > .05) return null; let t = 0; for (let i = 0; i < 60; i++) { const v = drgF(prims, p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t); if (v > -.002) break; t += Math.max(.008, -v * .7); if (t > 2.5) return null; } return [p[0] + d[0] * t, p[1] + d[1] * t, p[2] + d[2] * t]; }
/* which bone of the spine carries a point s along it */
function drgNear(PT, J, s) { const p = PT.at(s).p; let b = 'hips', bd = 1e9; const N = ['hips', 'spine', 'chest']; for (let i = 0; i < DRG_NN; i++) N.push('nk' + i); for (let i = 0; i < DRG_NT; i++) N.push('tl' + i); for (const n of N) { const a = J[n], i = /^(nk|tl)(\d+)$/.exec(n), c = i ? (i[1] === 'nk' ? J['nk' + (+i[2] + 1)] || J.head : J['tl' + (+i[2] + 1)]) : a, dy = c[1] - a[1], dz = c[2] - a[2], ll = dy * dy + dz * dz, t = ll ? clamp(((p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / ll, 0, 1) : 0, d = Math.hypot(p[1] - a[1] - dy * t, p[2] - a[2] - dz * t) - (i ? .02 : 0); if (d < bd - 1e-4) { bd = d; b = n; } } return DRG_BI[b]; }
function drgRun(gen) { let r; while (!(r = gen.next()).done); return r.value; }
