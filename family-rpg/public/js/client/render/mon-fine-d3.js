// こまかい 魔物 その3: せいれい・ゆうれい・炎・水・植物・海の いきもの
//   どれも これまでの 絵の 形・色・持ちもの・表情を まもり、ざいしつと うごきを こまかく した もの。つづきは mon-fine-d3b.js・-d3c.js
import { M6, tone, fineMat, mixC, gem6, shape, at, curve, mirror, lock, eye, ink, dot, starPts, arc, ouch, blush, claw, mouthIn, tongue, mix, fang, wing, batWing, MonGlow, INK } from './mon-fine-kit.js';
import { beastHead, tube } from './mon-fine-rig.js';
import { serpent, eyeOf } from './mon-fine-rig2.js';
import { SNOUT } from './mon-fine-dragon.js';

export const gold = tone('gold');
// ───────────── どうぐ ─────────────
// なめらかな 色（ゼリー・水・けむり・ぬの）: 6色の あいだを こまかく つなぐ
const softs = new Map();
export function soft(r, ln, th = [-0.44, -0.1, 0.26, 0.66, 0.93]) {
  const k = r.join() + ln + th;
  let m = softs.get(k);
  if (m === undefined) {
    const cols = [r[0]], ths = [];
    th.forEach((t, i) => { for (const [d, q] of [[-0.12, 0.2], [-0.06, 0.4], [0, 0.6], [0.06, 0.8], [0.12, 1]]) { ths.push(t + d); cols.push(mixC(r[i], r[i + 1], q)); } });
    softs.set(k, m = fineMat({ r: cols, th: ths, ln }));
  }
  return m;
}
// とがった 所を まぜた なめらかな 形: [x, y, 1] … とがり
export function crisp(pts, n = 5) {
  const N = pts.length, k = pts.findIndex((p) => p[2]);
  if (k < 0) return shape(pts, n);
  const out = [];
  for (let i = 0, run = [pts[k]]; i < N; i++) { const p = pts[(k + 1 + i) % N]; run.push(p); if (p[2]) { out.push(...curve(run, n).slice(0, -1)); run = [p]; } }
  return out;
}
// 体の うごき: h … たかさ、fly … うく（たてに ゆれる）、sq … つぶれぐあい、fall … たおれた 時に おちる
export function pose(S, { h = 80, fly = 0, sq = 1, go = 7, fall = 0 } = {}) {
  const dn = S.down, sy = 1 + (S.breath * 0.014 - S.wind * 0.08 + S.hit * 0.04 - S.hurt * 0.05) * sq - dn * (fly ? 0.12 : 0.3), sx = 1 + (1 - sy) * 0.45;
  const lean = S.wind * 4.5 - S.hit * go + S.hurt * 5 + dn * 4, lift = fly * (-1.4 - S.breath * 1.2 + S.wind * 1.4 - S.hit * 2.2 + S.hurt * 1) + dn * fall;
  const U = (x, y) => [x * sx + lean * Math.max(0, -y / h), y * sy + lift];
  U.sx = sx; U.sy = sy; U.lift = lift;
  U.all = (l) => l.map(([x, y, c]) => [...U(x, y), c]);
  return U;
}
export const glow = (cv, id) => (p, rx, ry, col, a, rot = 0) => cv.glaze(p[0], p[1], rx, ry, col, a, { parts: Array.isArray(id) ? id : [id], rot });
export const smile = (cv, p, w, col = INK, t = 3, d = 1) => ink(cv, curve([[p[0] - w, p[1]], [p[0], p[1] + w * 0.6 * d], [p[0] + w, p[1]]], 5), col, t);
// あいた 口（した・きば つき）
export function maw(cv, H, x, y, w, h, o = {}) {
  const id = cv.part({ ol: 'line', cast: false });
  cv.poly(shape(H.all([[x - w, y], [x, y + h * 0.12], [x + w, y], [x + w * 0.7, y + h * 0.7], [x, y + h], [x - w * 0.7, y + h * 0.7]]), 4), o.m || mouthIn, { n: [0, 0.1] });
  if (o.tongue !== false) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(...H([x, y + h]), w * 0.62 * H.s, h * 0.42 * H.s, o.t || tongue); }
  if (o.fang) for (const d of o.fang === 1 ? [-1] : [-1, 1]) { const p = H([x + d * w * 0.56, y + h * 0.06]); fang(cv, p[0], p[1], w * 0.2 * H.s, h * 0.46 * H.s); }
  return id;
}
// 目2つ
export const eyes = (cv, S, H, x, y, w, h, o) => { for (const d of [-1, 1]) eyeOf(cv, S, H([d * x, y]), w * H.s, h * H.s, d, { pupil: 'round', tilt: 0, lid: 0.1, ...o }); };
export const star = (cv, p, r, m, o = {}) => { cv.part({ ol: o.ol || 'line', cast: false, clip: o.clip }); cv.poly(starPts(p[0], p[1], r, o.q || 0.48, o.rot || 0), m, o.flat ? { n: [-0.2, -0.4] } : { n: 'bevel', bw: r * 0.34 }); };
export const twinkle = (list, col = '#ffffff') => (g, S) => { for (const [x, y, r, p, c] of list) g.star(x, y, r * (0.3 + 0.8 * Math.sin(((S.t + p) % 1) * Math.PI)), c || col, 0.95); };
// しずく・火の こ: したから うえへ のぼって きえる
export const rise = (g, S, list, col, h = 14, r = 1.6) => { for (const [x, y, p, k = 1] of list) { const q = (S.t + p) % 1; g.ell(x + Math.sin((q + p) * 6.28) * 1.6, y - q * h, r * k * (1 - q * 0.6), r * k * (1 - q * 0.6), Array.isArray(col) ? col[(p * 10 | 0) % col.length] : col, 0.9 * (1 - q * q)); } };
// 大きい 魔物: おなじ 絵を k ばいで かく（わくの u も k ばいに して、重さを おさえる）
export const scaled = (k, paint) => (cv, S) => { cv.zoom(k, 0, 0); paint(cv, S); };
export const scaledFx = (k, fx) => (g, S) => fx({ ell: (x, y, rx, ry, ...a) => g.ell(x * k, y * k, rx * k, ry * k, ...a), star: (x, y, r, ...a) => g.star(x * k, y * k, r * k, ...a), line: (l, ...a) => g.line(l.map(([x, y]) => [x * k, y * k]), ...a), bolt: (l, ...a) => g.bolt(l.map(([x, y]) => [x * k, y * k]), ...a) }, S);
// すそが うすく きえる（ゆうれい）: over の 中で よぶ。y0（ここまで はっきり）→ y1（いちばん うすい a）
export function fadeOut(g, y0, y1, a) {
  g.onto = (img, over) => {
    const w = img.w, b = img.rgba;
    for (let y = 0; y < img.h; y++) { const v = y / 4 - g.Y, k = v <= y0 ? 1 : v >= y1 ? a : 1 + (a - 1) * (v - y0) / (y1 - y0); if (k < 1) for (let i = (y * w) * 4 + 3, e = i + w * 4; i < e; i += 4) b[i] *= k; }
    return MonGlow.prototype.onto.call(g, img, over);
  };
}

// ───── サンドワーム: 砂の 海の 大ミミズ。ふしの ある かたい 皮、まるい 口に 歯が ずらり
const WORM = M6(['#4c2c1e', '#754630', '#9e6844', '#bc8458', '#deb080', '#f8e0ba'], '#301a14', [-0.46, -0.12, 0.24, 0.64, 0.91]), WORMD = M6(['#3a2018', '#5e3826', '#825034', '#a26c48', '#c49268', '#ecc8a0'], '#241210'), SAND = M6(['#7c5a30', '#a47c42', '#cba25c', '#e4c27c', '#f6dfa8', '#fff8dc'], '#4a3218'), GUM = M6(['#3a1014', '#5a1a20', '#7c2a2a', '#9c4038', '#bc6050', '#e09880'], '#22080e');
function sandWorm(cv, S) {
  const dn = S.down, w = S.sway;
  const pts = [[-15, -14], [-18, -38], [-12, -60], [3, -82], [21 + w * 1.4 + S.wind * 8 - S.hit * 20 + S.hurt * 9, -104 - S.breath * 1.2 + S.wind * 9 + S.hit * 10]].map(([x, y], i) => [x + w * 0.35 * i * (i < 4 ? 1 : 0) + (S.wind * 1.6 - S.hit * 3.4 + S.hurt * 2) * (i < 4 ? i : 0), y * (1 - dn * 0.44) - dn * 7]);
  const dune = (l, o = {}) => { const id = cv.part({ ol: 'line', cast: !!o.cast }); cv.poly(crisp(l, 5), SAND, { n: 'sphere', cx: 0.7, cy: 0.8 }); return id; };
  dune([[-63, -7], [-46, -14], [-22, -20], [8, -21], [34, -16], [54, -11], [63, -6], [40, -1], [-40, -1]]);
  // ふしを 下から かさねる
  const P = curve(pts, 9), n = P.length - 1, seg = 10, rad = (u) => 29 - 5 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - u * 1.5;
  for (let k = 0; k <= seg; k++) {
    const u = k / seg, i = Math.min(n - 1, Math.round(u * n * 0.93)), a = P[i], b = P[i + 1], dir = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2, r = rad(u), T = at(a[0], a[1], dir);
    const id = cv.part({ ol: 'line', cast: true });
    cv.poly(shape(T.all([[-r, 1], [-r * 0.92, -7], [-r * 0.4, -11], [r * 0.4, -11], [r * 0.92, -7], [r, 1], [r * 0.86, 8.4], [r * 0.3, 11.6], [-r * 0.3, 11.6], [-r * 0.86, 8.4]]), 4), WORM, { n: 'sphere', cx: 0.95, cy: 0.62 });
    // はらの うすい 皮・しわ・いぼ
    for (const x of [-0.5, 0.05, 0.56]) cv.crease(curve(T.all([[r * x, 3.6], [r * x * 1.02 + 1, 7], [r * x * 1.02, 10]]), 3), 0.45, -0.22, { parts: [id] });
    cv.crease(curve(T.all([[-r * 0.9, 5], [-r * 0.3, 8.6], [r * 0.3, 8.6], [r * 0.9, 5]]), 4), 0.5, 0.16, { parts: [id] });
    if (k > 1 && k < seg) for (const d of k % 2 ? [0.66] : [0.84]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...T([r * d, 1.6]), 2.6, 2.1, WORMD, { rot: dir }); }
  }
  // 頭（口の ふち）
  const T = at(...P[n], S.sway * 0.03 - S.wind * 0.12 + S.hit * 0.2 - S.hurt * 0.1 + dn * 0.12, 1), O = 1 + S.breath * 0.03 + S.open * 0.16 - S.wind * 0.12 - dn * 0.18, V = (a, r, q = 0.66) => T([Math.cos(a) * r, -5 + Math.sin(a) * r * q * O]);
  const ring = (r, q, k = 1) => Array.from({ length: 28 }, (_, i) => V(i / 28 * 6.2832, r + (i % 2 ? k : 0), q));
  const lip = cv.part({ ol: 'line', cast: true }), c = T([-3, -8]); cv.poly(shape(ring(32.6, 0.7, 1.4), 2), WORM, { n: 'sphere', sph: [c[0], c[1], 37, 28] });
  for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * 6.2832; cv.crease([V(a, 24), V(a, 32, 0.69)], 0.55, -0.26, { parts: [lip] }); }
  const inn = cv.part({ ol: 'line' }); cv.poly(shape(ring(23.4, 0.7, 0), 2), GUM, { n: [0.35, 0.35] });
  const th = cv.part({ ol: 'soft', clip: inn, cast: false }); cv.poly(shape(ring(14, 0.66, 0), 2), mouthIn, { n: [0.1, 0.1] }); void th;
  { const p = V(0, 0), r = 5.6 + S.open * 1.6; cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1] + 1, r, r * 0.72, tongue); cv.part({ ol: 'none', cast: false }); cv.ell(p[0], p[1] + 1.4, r * 0.46, r * 0.32, mouthIn, { bias: -0.3 }); }
  for (const [N, R0, L, wd, o] of [[12, 16.4, 6, 0.17, 0.26], [15, 23.6, 9.4, 0.16, 0]]) for (let i = 0; i < N; i++) { const a = (i + o) / N * 6.2832 + 0.1, b = Math.max(0.6, 1 - S.open * 0.14); cv.part({ ol: 'line', cast: false }); cv.poly([V(a - wd, R0), V(a - wd * 0.6, R0 - L * 0.5 * b), V(a, R0 - L * b), V(a + wd * 0.6, R0 - L * 0.5 * b), V(a + wd, R0)], claw, { n: [Math.cos(a) * -0.3 - 0.15, -0.3], bias: o ? -0.24 : 0.02 }); }
  // まえの 砂
  const f = dune([[-65, -4], [-56, -9], [-44, -12], [-30, -8 - w * 0.4], [-14, -13], [2, -9 + w * 0.4], [16, -14], [30, -9], [46, -11], [58, -7], [65, -3.4], [50, 0], [-48, 0]], { cast: true });
  for (const [a, b, y] of [[-52, -30, -4.6], [-20, 6, -5.4], [14, 40, -4.8], [-40, -10, -2.2], [24, 54, -2.4]]) cv.crease(curve([[a, y], [(a + b) / 2, y - 1.8], [b, y]], 5), 0.5, a % 4 ? -0.2 : 0.2, { parts: [f] });
  for (const [x, y, r] of [[24, -20 - S.ear * 2, 3], [40, -15, 2], [-44, -16 - S.ear2 * 1.4, 2.2]]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x - r, y], [x - r * 0.2, y - r], [x + r, y - r * 0.2], [x + r * 0.4, y + r * 0.9]], 2), SAND, { n: 'sphere' }); }
}
const wormFx = (g, S) => { const c = ['#f6dfa8', '#e4c27c']; for (const [x, y, p] of [[-34, -78, 0], [-26, -40, 0.4], [30, -58, 0.7], [44, -84, 0.2]]) { const q = (S.t + p) % 1; g.ell(x, y + q * 26, 0.9, 1.3, c[p > 0.3 ? 1 : 0], 0.9 * (1 - q)); } if (S.hit) for (let i = 0; i < 12; i++) g.ell(-26 + i * 5, -18 - Math.sin(i * 0.9) ** 2 * 20, 1.8, 1.8, c[i % 2], 0.85); };

// ───── ゆきんこ: 雪の みのを 着た 小さな 雪の 精。雪の けっしょうの 胸かざりと 赤い ぽんぽん
const SNOW = soft(['#7288b8', '#94acd4', '#b8cbe8', '#dbe7f6', '#f8fbff', '#ffffff'], '#4a5c8a'), SNOWS = M6(['#8ea4cc', '#b0c4e2', '#d2e0f2', '#ecf4fd', '#ffffff', '#ffffff'], '#5a6c9a'), KSKIN = M6(['#d8a49c', '#f0c8ba', '#fde2d6', '#fff0e8', '#fffaf4', '#ffffff'], '#7a4a54', [-0.6, -0.34, 0, 0.5, 0.9]), IHAIR = M6(['#5a78ac', '#7e9ccc', '#a8c2e6', '#cadef4', '#ecf6ff', '#ffffff'], '#3c5484'), RED = M6(['#6a1428', '#981e34', '#c83246', '#ec5260', '#ff8a8c', '#ffe0dc'], '#420c1e'), CRY = M6(['#2e7cc0', '#4ca2e0', '#76c4f6', '#a0deff', '#d4f4ff', '#ffffff'], '#1c4c84');
function snowWisp(cv, S) {
  const U = pose(S, { h: 76, fly: 0.7, go: 6, fall: 0 }), f = S.sway * 1.6, Z = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (y + 34) / 34); return [p[0] + f * k, Math.min(-0.6, p[1]), c]; });
  // うしろの すそ・みの（わらの かさなり 3だん）
  cv.part({ ol: 'line' }); cv.poly(crisp(Z([[-20, -20], [-19, -3], [-12, -8], [-6, -1.6, 1], [0, -7], [6, -1.6, 1], [12, -8], [19, -3], [20, -20]]), 3), SNOWS, { n: 'sphere', bias: -0.34 });
  // 足（わらぐつ）
  for (const d of [-1, 1]) { const p = U(d * 6, -2.4 + (d > 0 ? S.hit * -2 : 0)); cv.part({ ol: 'line' }); cv.ell(p[0], p[1] - 0.6, 4.2, 3, M6(['#6a4a34', '#94704a', '#bc9664', '#dcbc88', '#f4deb4', '#fff'], '#3e2a20')); }
  const layer = (y0, y1, w0, w1, n, bias) => {
    const top = [[-w0, y0], [0, y0 - 2], [w0, y0]], bot = [];
    for (let i = n; i >= 0; i--) { const x = -w1 + (2 * w1 * i) / n, e = 1 - (x / w1) ** 2; bot.push([x, y1 + e * 3 + (i % 2 ? -5.4 : 0), i % 2 ? 0 : 1]); }
    const id = cv.part({ ol: 'line', cast: true }), c = U(-2, (y0 + y1) / 2 - 4);
    cv.poly(crisp(Z([...top, [w1 * 0.93, mix(y0, y1, 0.6)], ...bot, [-w1 * 0.93, mix(y0, y1, 0.6)]]), 3), SNOW, { n: 'sphere', sph: [c[0], c[1], w1 * 1.1, (y1 - y0) * 1.1], bias });
    for (let i = 1; i < n; i++) { const x = -w1 + (2 * w1 * i) / n; cv.crease(Z(curve([[x * w0 / w1, y0 + 3], [x * 0.8, mix(y0, y1, 0.5)], [x, y1 - 3]], 4)), 0.42, -0.2, { parts: [id] }); }
  };
  layer(-32, -5, 13, 27, 10, -0.02); layer(-38, -16, 12, 21.5, 8, 0.04);
  // ずきん
  const H = at(...U(0, -43), S.sway * 0.03 + S.hurt * 0.12 + S.wind * 0.06 - S.hit * 0.05, 1), id = cv.part({ ol: 'line', cast: true }), c = H([-2, -2]);
  cv.poly(crisp(H.all([[-19, 12], [-19.4, 0], [-16, -13], [-9, -21], [-3, -25.4], [f * 0.7, -33 - S.ear * 0.8, 1], [3, -25.4], [9, -21], [16, -13], [19.4, 0], [19, 12], [10, 17], [0, 18.6], [-10, 17]]), 4), SNOW, { n: 'sphere', sph: [c[0], c[1], 22, 24] });
  for (const d of [-1, 1]) { cv.crease(curve(H.all([[d * 2, -26], [d * 11, -15], [d * 15.4, 2]]), 5), 0.5, -0.18, { parts: [id] }); }
  glow(cv, id)(H([-9, -16]), 3, 5.4, '#ffffff', 0.9, 0.6);
  // ふちの ふわふわ
  cv.part({ ol: 'line' }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832; cv.ell(...H([Math.cos(a) * 13, 1 + Math.sin(a) * 14]), 3.4, 3.3, SNOWS, { bulge: 0.8, bias: 0.05 }); }
  const fc = cv.part({ ol: 'line' }); cv.ell(...H([0, 1.4]), 11.4, 12, KSKIN);
  // まえがみ
  const hr = cv.part({ ol: 'line', clip: fc, cast: true }); cv.poly(crisp(H.all([[-13, -12], [13, -12], [12.6, 2], [10.4, 4.6, 1], [8.6, -2], [5.4, -4.4], [3.4, -1, 1], [0.6, -4.8], [-2.6, -5], [-4, -1.2, 1], [-7, -4.4], [-9.4, -1], [-10.4, 4.6, 1], [-12.6, 2]]), 3), IHAIR, { n: 'sphere', bias: 0.06 });
  for (const x of [-7, -2, 3, 7.4]) cv.crease(H.all([[x * 0.7, -11], [x, -5]]), 0.4, -0.26, { parts: [hr] });
  eyes(cv, S, H, 5, 2.4, 5, 7.4, { iris: ['#24489a', '#4a8ae0', '#b0e4ff'], lid: 0.06, rim: '#22305e', white: '#ffffff' });
  for (const d of [-1, 1]) blush(cv, ...H([d * 7.6, 6.6]), 2.5, 1.7, '#ff7a9a', 0.7);
  if (S.open > 0.25) maw(cv, H, 0, 7, 2.3, 3.8, {}); else smile(cv, H([0, 7.4]), 1.9, '#a83a52');
  // 赤い ぽんぽんと ひも
  for (const d of [-1, 1]) { const w = S.sway2 * 1, p = U(d * 12.6 + w, -20.6); cv.part({ ol: 'line', cast: false }); cv.stroke(curve([U(d * 2, -27.4), U(d * 8, -25), p], 4), 0.8, RED); cv.part({ ol: 'line', cast: true }); cv.poly(shape(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.2832, r = i % 2 ? 4.7 : 4; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; }), 2), RED, { n: 'sphere' }); }
  // けっしょう
  { const p = U(0, -20), k = 9.6; for (let i = 0; i < 6; i++) { const T = at(p[0], p[1], i * Math.PI / 3); cv.part({ ol: 'line', cast: i === 3 }); cv.poly(T.all([[-1, 0], [-1, -k * 0.42], [-3.4, -k * 0.7], [-2.6, -k * 0.86], [-1, -k * 0.74], [-1.1, -k * 0.98], [0, -k * 1.12], [1.1, -k * 0.98], [1, -k * 0.74], [2.6, -k * 0.86], [3.4, -k * 0.7], [1, -k * 0.42], [1, 0]]), CRY, { n: 'bevel', bw: 0.9 }); } star(cv, p, 3, SNOWS, { q: 0.6 }); }
}
const snowFx = (g, S) => { twinkle([[24, -62, 3.4, 0], [-25, -36, 3, 0.5, '#bfe8ff'], [-20, -72, 2, 0.3]])(g, S); for (const [x, p] of [[-27, 0.1], [27, 0.6], [17, 0.35]]) { const q = (S.t + p) % 1; g.ell(x + Math.sin(q * 6.28) * 2, -60 + q * 50, 1.1, 1.1, '#ffffff', 0.9 * Math.sin(q * 3.14)); } if (S.hit) for (let i = 0; i < 9; i++) g.star(-14 - i * 2.2, -30 + Math.sin(i * 2.1) * 20, 2.6, i % 2 ? '#bfe8ff' : '#ffffff'); };

// ───── 火こぞう: 炎の くせっ毛・とがり耳・小さな 角の いたずらこぞう。しっぽの 先も 炎。たき火の 上で うく
const FO = soft(['#8a1414', '#b82218', '#de3a1c', '#f85a26', '#ff8440', '#ffd090'], '#560c10', [-0.42, -0.06, 0.32, 0.74, 0.96]), FO2 = soft(['#c4481a', '#e46c1c', '#fc9428', '#ffb93c', '#ffdc6c', '#fff8c8'], '#8a2c10'), FY = soft(['#e89a20', '#f8bc2c', '#ffd848', '#ffec7c', '#fff8b8', '#ffffff'], '#a85a14'), HORN = M6(['#1e0c12', '#36161a', '#542424', '#783a30', '#a45e48', '#d8987c'], '#12060c');
export function fire(cv, T, w, h, S, o = {}) { // たき火・しっぽの 火: ねもと T(0, 0)、うえへ
  const f = S.sway, g = S.sway2, L = (k, mt, ol) => { const id = cv.part({ ol, cast: false }); cv.poly(crisp(T.all([[-w * k, -h * 0.1], [-w * k * 0.98, -h * 0.34 * k], [-w * 0.62 * k + f * 0.6, -h * 0.56 * k, 1], [-w * 0.36 * k, -h * 0.44 * k], [f * 1.4 + (o.bend || 0), -h * k, 1], [w * 0.34 * k, -h * 0.46 * k], [w * 0.7 * k + g * 0.8, -h * 0.66 * k, 1], [w * 0.98 * k, -h * 0.3 * k], [w * k, -h * 0.1], [w * 0.6 * k, 0], [-w * 0.6 * k, 0]]), 4), mt, { n: 'sphere', cy: 0.4, bias: ol === 'line' ? -0.06 : 0 }); return id; };
  L(1, o.m || FO, 'line'); L(0.68, o.m2 || FO2, 'none'); L(0.38, o.m3 || FY, 'none');
}
function fireImp(cv, S) {
  const U = pose(S, { h: 68, fly: 1, go: 7, fall: 9 }), sw = S.sway, sg = S.sway2;
  fire(cv, at(0, -0.6, 0), 16, 17 - S.down * 7 + S.hit * 2, S);
  // しっぽ
  { const P = curve([U(5, -18), U(14, -13), U(20 + sw * 0.6, -17), U(21.6 + sw * 1.4, -25)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.6 - (i / n) * 1.3), FO); fire(cv, at(...P[n], 0.16 + sw * 0.1), 4, 10.6, S); }
  // うで（ばんざい・投げる）
  const arm = (d) => { const up = S.wind * 7 + S.raise * 3, q = d < 0 ? S.hit : 0, h = U(d * (18.6 - S.wind * 3) - q * 4, -36 - up + q * 9 + S.breath * 0.6 + S.hurt * 5), s = U(d * 8, -31); cv.part({ ol: 'line' }); cv.stroke(curve([s, [mix(s[0], h[0], 0.55), mix(s[1], h[1], 0.4) + 2], h], 5), 2.7, FO); cv.part({ ol: 'line' }); cv.ell(h[0], h[1], 3.5, 3.3, FO); for (const k of [-0.9, -0.1, 0.7]) lock(cv, h, [h[0] + d * 1.6 + k * 1.4, h[1] - 3], [h[0] + d * 2 + k * 2.8, h[1] - 5.4], 1.25, FO, { ol: 'soft', tip: 0.6, root: true }); };
  arm(1); arm(-1);
  // 足・体
  for (const d of [-1, 1]) { const p = U(d * 5, -14.6); cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 3.6 - (d < 0 ? 1.4 : 0), p[1] + 2.6], [p[0] - 3.2, p[1] - 2], [p[0], p[1] - 3.4], [p[0] + 3.2, p[1] - 2], [p[0] + 3.6 + (d > 0 ? 1.4 : 0), p[1] + 2.6], [p[0], p[1] + 3.4]], 3), FO, { n: 'sphere', bias: -0.06 }); }
  const b = cv.part({ ol: 'line' }), bc = U(-1, -26); cv.poly(shape(mirror([[0, -38], [7, -36], [11, -28], [10.4, -20], [6, -15], [0, -14]]).map((p) => U(...p)), 4), FO, { n: 'sphere', sph: [bc[0], bc[1], 13, 13.4] });
  { cv.part({ ol: 'none', clip: b, cast: false }); cv.ell(...U(0, -24), 6.4, 7.6, FO2, { bulge: 0.8, bias: 0.1 }); cv.crease([U(-0.8, -19.6), U(0.8, -19.6)], 0.5, -0.4, { parts: [cv.cur] }); star(cv, U(0, -26), 2.8, FY, { ol: 'soft' }); }
  // 頭: うしろの 炎の かみ
  const H = at(...U(0, -47), S.sway * 0.03 + S.hurt * 0.14 - S.hit * 0.08, 1), hair = (k, mt, ol, yy = 0) => { const id = cv.part({ ol, cast: false }); cv.poly(crisp(H.all([[-12 * k, -3 + yy], [-14 * k + sw * 0.4, -13 * k + yy, 1], [-8.6 * k, -11.4 * k + yy], [-8 * k + sw, -19 * k + yy, 1], [-3.6 * k, -14.6 * k + yy], [1.4 + sw * 1.8, -24.4 * k + yy - S.ear, 1], [4.6 * k, -14.6 * k + yy], [9.6 * k + sg, -18.6 * k + yy, 1], [9 * k, -10.6 * k + yy], [14 * k + sg * 0.5, -12.4 * k + yy, 1], [12 * k, -3 + yy]]), 4), mt, { n: 'sphere', cy: -0.4, bias: 0.12 }); return id; };
  for (const d of [-1, 1]) lock(cv, H([d * 8, -9]), H([d * 11, -14]), H([d * 10.4, -20.4]), 2.4, HORN, { ol: 'line', tip: 0.2, root: false });
  hair(1, FO, 'line');
  for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 1.6 - S.hurt * 4 - S.down * 4, id = cv.part({ ol: 'line' }); cv.poly(crisp(H.all([[d * 11, -4.6], [d * 17, -7.6 - e * 0.5], [d * 24.6, -11.4 - e, 1], [d * 19, -2 - e * 0.4], [d * 11, 3.4]]), 4), FO, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(crisp(H.all([[d * 12, -2.6], [d * 17, -5.4 - e * 0.5], [d * 22, -9 - e * 0.9, 1], [d * 17, -1.6 - e * 0.4], [d * 12, 1.4]]), 3), FO2, { n: [0.2, 0.2] }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1.4, -1]); cv.poly(shape(H.all(mirror([[0, -12], [8, -10.4], [13, -3], [12.6, 4.4], [7.6, 10.4], [0, 12]])), 4), FO, { n: 'sphere', sph: [hc[0], hc[1], 15.4, 14] });
  glow(cv, h)(H([0, 8]), 8, 4, '#ffb648', 0.4);
  // まえの 前髪の 炎
  cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(crisp(H.all([[-9, -14], [9, -14], [6.6, -8], [4, -5.6, 1], [2, -8], [-0.6, -4.2, 1], [-3, -8], [-6, -5.4, 1]]), 3), FO2, { n: 'sphere', bias: 0.12 });
  hair(0.56, FO2, 'none', -5.6); hair(0.3, FY, 'none', -8);
  eyes(cv, S, H, 5.4, -0.4, 6.6, 7.2, { iris: ['#6a1010', '#c02c1c', '#ffa060'], lid: 0.16, tilt: 0.22, rim: '#3a0a10', white: '#fffaf0' });
  for (const d of [-1, 1]) { ink(cv, curve(H.all([[d * 1.6, -3.4], [d * 5, -5.6], [d * 9.4, -6.6]]), 4), '#6a1410', 5); blush(cv, ...H([d * 9.4, 4.2]), 2.2, 1.4, '#ff4a3a', 0.55); }
  if (S.hurt || S.down) smile(cv, H([0, 6.4]), 2.6, '#4a0c14', 3, -1); else maw(cv, H, 0.4, 4.4, 4.8, 3.6 + S.open * 1.6, { fang: 1 });
}
const impFx = (g, S) => { g.ell(0, -8, 19, 11, '#ffb040', 0.16 + 0.05 * S.breath, true); rise(g, S, [[-14, -14, 0], [15, -10, 0.5], [-6, -62, 0.3, 0.8], [9, -60, 0.75, 0.8], [23, -30, 0.15, 0.7]], ['#ffd848', '#ff9428'], 13, 1.3); if (S.hit) { for (const [r, c, a] of [[8, '#ff6a20', 0.5], [5.6, '#ffb030', 0.8], [3.4, '#fff4b0', 0.95]]) g.ell(-28, -27, r, r, c, a, true); } if (S.wind) g.ell(0, -66, 5, 5, '#ffd848', 0.5, true); };

// ───── 水の精: いやしの 水の 精。頭から ながれる 2すじの 水、手に みどりの 玉、しずく形の 体
const AQ = soft(['#123f86', '#1e62ae', '#3286cc', '#54aae8', '#8cd0f8', '#ecfbff'], '#0c2a5e'), AQL = soft(['#1e66b0', '#3a8cd2', '#60b0ea', '#8ed2fa', '#c6f0ff', '#ffffff'], '#123e78'), AQG = gem6('#48d8b8');
function waterSpirit(cv, S) {
  const U = pose(S, { h: 96, fly: 1.2, go: 7, fall: 2 }), w = S.sway, w2 = S.sway2, rz = S.raise, dn = S.down;
  const hand = (d) => U(d * (45 - rz * 9 - S.wind * 3), -57 - rz * 20 + S.wind * 4 + w * 1.6 * d + dn * 16);
  // かみの 水（うしろへ ながれる 帯）
  for (const d of [-1, 1]) {
    const q = [U(d * 3, -87), U(d * 14, -91 - S.ear * 1.2), U(d * 24 + w * 0.8, -84), U(d * 28.4 + w * 1.4, -70), U(d * 27 + w * 2, -56 + dn * 6)], P = curve(q, 7), n = P.length - 1;
    const id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.8 + 2.3 * Math.sin(Math.PI * Math.min(1, (i / n) * 0.78 + 0.16))), AQ);
    cv.crease(P.slice(2, -3).map(([x, y]) => [x - 1.2, y - 1]), 0.6, 0.34, { parts: [id] }); cv.crease(P.slice(5, -1).map(([x, y]) => [x + 1.6, y + 0.6]), 0.5, -0.24, { parts: [id] });
    const e = P[n]; lock(cv, P[n - 3], [e[0] - d * 1, e[1] + 3], [e[0] - d * 5, e[1] + 6], 2.6, AQL, { ol: 'line', tip: 0.3 });
  }
  // うで
  for (const d of [-1, 1]) { const h = hand(d), s = U(d * 9, -60), P = curve([s, U(d * 20, -57 - rz * 5 + w * d), [mix(s[0], h[0], 0.75), mix(s[1], h[1], 0.75) + 2.4], h], 6), n = P.length - 1, id = cv.part({ ol: 'line', root: true }); cv.stroke(P, P.map((_, i) => 4.6 - (i / n) * 2), AQ); cv.crease(P.slice(3).map(([x, y]) => [x, y - 1.2]), 0.5, 0.3, { parts: [id] });
    // そでの 水しぶき
    lock(cv, P[n - 4], [P[n - 4][0] + d, P[n - 4][1] + 6], [P[n - 4][0] - d * 3 + w, P[n - 4][1] + 12], 2.4, AQL, { ol: 'line', tip: 0.25 });
    for (const k of [-0.7, 0, 0.7]) lock(cv, [h[0], h[1]], [h[0] + d * 3, h[1] + k * 4], [h[0] + d * 5.6, h[1] + k * 5 - 2.6], 1.2, AQ, { ol: 'soft', tip: 0.5 });
    const o = [h[0] + d * 3.4, h[1] - 5 - S.breath * 0.6]; cv.part({ ol: 'line' }); cv.ell(o[0], o[1], 4.4, 4.4, AQG); cv.glaze(o[0] - 1.4, o[1] - 1.6, 1.4, 1.1, '#ffffff', 0.95, { parts: [cv.cur] }); }
  // 体（しずく → うずまく すそ）
  const id = cv.part({ ol: 'line' }), c = U(-1, -47), G = glow(cv, id), e = (y) => w * 2.4 * Math.max(0, (y + 30) / 30) ** 1.4, q = (x, y, k) => { const p = U(x, y); return [p[0] + e(y), p[1], k]; };
  cv.poly(crisp([q(0, -69), q(6, -67), q(12.4, -60), q(16.4, -49), q(15, -38), q(9.6, -28), q(8, -20), q(9.4, -12), q(8, -4), q(-1, -1, 1), q(2.4, -7), q(1, -12), q(-4, -20), q(-10, -29), q(-15.6, -39), q(-16.4, -49), q(-12.4, -60), q(-6, -67)], 4), AQ, { n: 'sphere', sph: [c[0], c[1], 20, 27] });
  for (const [x0, x1, y] of [[-14, 14, -34], [-9, 9.4, -26], [-3, 8.6, -18], [1.6, 9, -10]]) { const P = curve([q(x0, y - 2), q((x0 + x1) / 2, y + 2.4), q(x1, y - 3)], 5); cv.crease(P, 0.7, 0.3, { parts: [id] }); cv.crease(P.map(([x, z]) => [x, z + 1.6]), 0.6, -0.2, { parts: [id] }); }
  G(U(2, -37), 11, 6, '#8ff4ff', 0.5); G(U(-8, -54), 2.6, 7, '#ffffff', 0.85, 0.24); G(U(-11.6, -43), 1.3, 2.6, '#ffffff', 0.7, 0.1); G(U(12, -46), 1.6, 7, '#c8f6ff', 0.6, -0.16);
  for (const [x, y, r] of [[6, -56, 1.3], [8, -51, 0.9], [-4, -38, 1.1], [5, -41, 0.8]]) G(U(x, y - S.breath), r, r, '#e8ffff', 0.9);
  { const p = U(0, -50); cv.part({ ol: 'line', cast: false }); cv.poly([[p[0] - 3.6, p[1]], [p[0], p[1] - 5], [p[0] + 3.6, p[1]], [p[0], p[1] + 5]], AQG, { n: 'bevel', bw: 1.5 }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([U(-11, -61), U(-5, -56.4), U(0, -55.4), U(5, -56.4), U(11, -61)], 4), 0.7, AQL); }
  // 頭
  const H = at(...U(0, -77), w * 0.03 + S.hurt * 0.14, 1);
  lock(cv, H([0, -8]), H([-1.6, -14]), H([2.6 + w, -19 - S.ear]), 4, AQL, { ol: 'line', tip: 0.2, root: false });
  const h = cv.part({ ol: 'line' }), hc = H([-1.4, -1]); cv.poly(shape(H.all(mirror([[0, -11.6], [7.6, -10], [12, -3], [11.4, 4], [6, 10], [0, 11.6]])), 4), AQL, { n: 'sphere', sph: [hc[0], hc[1], 14.4, 13.6] });
  // 前髪の 水
  for (const d of [-1, 1]) { const q = cv.part({ ol: 'soft', clip: h, cast: true }); cv.poly(crisp(H.all([[0, -13], [d * 9, -12], [d * 14, -4], [d * 12, 5], [d * 10.6, 6, 1], [d * 9.4, -1], [d * 5, -5], [d * 0.6, -7]]), 4), AQ, { n: 'sphere', bias: 0.12 }); cv.crease(curve(H.all([[d * 2, -10], [d * 8, -7], [d * 11, 0]]), 4), 0.45, 0.3, { parts: [q] }); }
  glow(cv, h)(H([-3.6, -8.6]), 3, 1.6, '#ffffff', 0.8, -0.3);
  eyes(cv, S, H, 4.8, 1.4, 5.4, 6.4, { iris: ['#0e4a9a', '#2c94d8', '#a8f4ff'], lid: 0.2, tilt: -0.06, rim: '#103468', white: '#f4fdff', lash: true });
  for (const d of [-1, 1]) blush(cv, ...H([d * 8, 5.6]), 2, 1.2, '#ff9ad0', 0.5);
  if (S.open > 0.25) maw(cv, H, 0, 5.8, 2, 3, { tongue: false }); else smile(cv, H([0, 6.4]), 1.7, '#1a4a8a');
}
const waterFx = (g, S) => { g.ell(0, -50, 30, 30, '#8fe8ff', 0.08, true); for (const [x, y, p, r] of [[34, -78, 0, 1.6], [38, -34, 0.35, 2], [-24, -20, 0.6, 2.2], [22, -14, 0.8, 1.5], [-38, -36, 0.2, 1.3]]) { const q = (S.t + p) % 1; g.ell(x, y - q * 8, r, r * 1.2, '#4aa8e8', 0.8 * Math.sin(q * 3.14)); g.ell(x - r * 0.3, y - q * 8 - r * 0.3, r * 0.4, r * 0.4, '#ffffff', Math.sin(q * 3.14)); } if (S.raise > 0.5) for (let i = 0; i < 10; i++) { const a = i * 0.628; g.star(Math.cos(a) * 38, -60 + Math.sin(a) * 30, 2.4 * S.raise, i % 2 ? '#a8ffe0' : '#d8f6ff'); } };

// もくもく（くも・けむり・こけ）: まとめて ふちどり → うしろから 1つずつ まるく
export function puffs(cv, list, m, o = {}) {
  const id = cv.part({ ol: 'line', cast: !!o.cast }), ids = [id]; for (const [x, y, r, q = 0.9] of list) cv.ell(x, y, r, r * q, m, { bulge: 0.9, bias: o.bias || 0 });
  for (const [x, y, r, q = 0.9] of list) { ids.push(cv.part({ ol: o.ol || 'soft', clip: ids.slice(), cast: false })); cv.ell(x, y, r, r * q, m, { bulge: 0.94, bias: o.bias || 0 }); }
  if (o.curl !== false) for (const [x, y, r] of list) if (r > 5) cv.crease(arc(x + r * 0.1, y + r * 0.1, r * 0.62, r * 0.56, 20, 100, 6), 0.5, -0.16, { parts: ids });
  return ids;
}
export const zig = (cv, pts, m, o = {}) => { cv.part({ ol: 'line', cast: false }); cv.poly(pts, m, { n: 'bevel', bw: o.bw || 1.2 }); };

// ───── 海蛇: 波間から くびを 出す 海の へび。ワニの ような 口、金の 角と ひれ、せなかの こぶが 2つ
const TS = M6(['#12463e', '#1e6656', '#2e8a74', '#46a88e', '#7cd0b4', '#d8fff0'], '#0c2e2c'), TSB = M6(['#3a8c84', '#5cb4a4', '#84d8c0', '#b0f0d8', '#dcfff0', '#ffffff'], '#1e5650'), SEA = soft(['#1a58a8', '#2a78cc', '#429ae4', '#66b8f4', '#a4dcff', '#f0fcff'], '#123a74'), FOAM = M6(['#7ab4dc', '#a4d4f0', '#cceaff', '#eaf8ff', '#ffffff', '#ffffff'], '#3a78ac');
// 波の みずたまり: w … はんぶんの はば、h … たかさ
export function pool(cv, S, w, h, front, m = SEA) {
  const f = S.sway * 1.2, n = Math.round(w / 9), top = [];
  for (let i = 0; i <= n; i++) { const x = -w + 3 + (2 * w - 6) * i / n; top.push([x + f * (front ? 1 : -1), -h + (i % 2 ? 2.4 : -0.6) * (front ? 1 : -1) + (i === 0 || i === n ? 3 : 0)]); }
  const id = cv.part({ ol: 'line', cast: !!front }); cv.poly(shape([...top, [w, -h * 0.4], [w - 3, -0.6], [-w + 3, -0.6], [-w, -h * 0.4]], 4), m, { n: 'sphere', cx: 0.5, cy: 0.7, bias: front ? 0.04 : -0.16 });
  if (front) {
    cv.part({ ol: 'none', clip: id, cast: false }); const P = curve(top, 4); cv.stroke(P.map(([x, y]) => [x, y + 0.6]), 1.1, FOAM);
    for (let i = 0; i < n; i++) { const x = -w + 8 + (2 * w - 16) * (i / Math.max(1, n - 1)), y = -h * (i % 2 ? 0.3 : 0.52); cv.crease(curve([[x - 5, y], [x, y - 1.2], [x + 5, y]], 4), 0.45, i % 3 ? 0.26 : -0.2, { parts: [id] }); }
  }
  return id;
}
export const reptile = (L) => SNOUT.map(([x, y]) => [x < -6 ? -6 + (x + 6) * (L + 2.8) / 14 : x, y]);
const hump = (cv, S, x, r, h, k) => { const y = -h + S.breath * 0.8 * k + S.down * h * 0.4, id = cv.part({ ol: 'line' }); for (const [u, L] of [[-0.62, 5], [0, 7], [0.62, 5]]) lock(cv, [x + u * r, y - r * 0.7 * Math.cos(u)], [x + u * r + 1, y - r - L * 0.5], [x + u * r + 3, y - r * 0.9 - L], 2.4, gold, { ol: 'line', tip: 0.2, root: false }); cv.part({ ol: 'line' }); cv.poly(shape([[x - r - 2, -4], [x - r, y - r * 0.2], [x - r * 0.6, y - r * 0.86], [x, y - r], [x + r * 0.6, y - r * 0.86], [x + r, y - r * 0.2], [x + r + 2, -4]], 4), TS, { n: 'sphere' }); const b = cv.cur; void id; for (let j = 0; j < 4; j++) for (let i = -3; i <= 3; i++) { const q = [x + (i + (j % 2) * 0.5) * r * 0.36, y - r * 0.66 + j * r * 0.36]; cv.crease([[q[0] - 2, q[1] - 0.8], [q[0], q[1] + 0.9], [q[0] + 2, q[1] - 0.8]], 0.32, -0.2, { parts: [b] }); } };
const seaSerpent = serpent({
  pts: [[1, -62], [5, -46], [5, -30], [3, -14]], rs: [11, 11.6, 12.4, 12.6], m: TS, belly: TSB, bellyW: 0.12, bellyTo: 1, wave: 1,
  back(cv, S) { pool(cv, S, 47, 15, false); hump(cv, S, -31, 12, 14, 1); hump(cv, S, 30, 14, 15, -1); { const w = S.sway, a = [44 + w, -26]; lock(cv, [41, -8], [46, -18], a, 4, TS, { ol: 'line', tip: 0.4 }); cv.part({ ol: 'line' }); cv.poly(crisp([[a[0] - 1, a[1] + 3], [a[0] - 7 + w, a[1] - 5, 1], [a[0], a[1] - 3], [a[0] + 5 + w, a[1] - 8, 1], [a[0] + 3, a[1] + 3]], 3), gold, { n: 'sphere' }); } },
  spine: { m: gold, at: [0.3, 0.52, 0.74], L: 12, r: 3.8 },
  head: { x: -2, y: -4, s: 1.2, rot: -0.02, paint(cv, T, S) {
    const e = S.ear * 1.4 + S.hurt * 3; cv.part({ ol: 'line' }); cv.poly(crisp(T.all([[7, -5], [18, -11 + e, 1], [14.6, -3 + e], [20, 2 + e, 1], [13, 4 + e], [15, 11 + e, 1], [6, 6]]), 3), gold, { n: 'sphere' }); for (const y of [-7, 1, 8]) cv.crease(T.all([[7, y * 0.3], [15, y + e]]), 0.4, -0.3, { parts: [cv.cur] });
    lock(cv, T([1, -10]), T([1, -18]), T([6, -24]), 3.6, gold, { ol: 'line', tip: 0.14, root: false }); for (const [y, x] of [[-14, 1.4], [-17.6, 2.4]]) cv.crease(T.all([[x - 3, y + 1], [x + 3, y - 0.6]]), 0.4, -0.36, { parts: [cv.cur] });
    beastHead(cv, T, S, { m: TS, muz: TS, jaw: TSB, snout: 14, ear: null, nose: null, top: reptile(14), open: 0.1, iris: ['#b0640c', '#fcb82c', '#fff29c'], lid: 0.08, tilt: 0.04, ew: 9, eh: 9.6, pupil: 'round', pr: 0.56, marks(c, t, id) { for (const [x, y] of [[5, -4], [8, 0], [4, 1], [7, 4.4], [2, 5.4], [-9, -1], [-13, -2]]) c.crease(t.all([[x - 1.6, y - 0.6], [x, y + 0.8], [x + 1.6, y - 0.6]]), 0.36, -0.22, { parts: [id] }); const p = t([-19.6, -2.6]); c.part({ ol: 'none', cast: false }); dot(c, p[0], p[1], 1.1, 0.8, '#0c2e2c', -0.4); } });
    for (const x of [-20, -15]) { const p = T([x, 3.4]); fang(cv, p[0], p[1], 1.3, 5); }
  } },
  front(cv, S) { pool(cv, S, 48, 13, true); for (const [x, y, r] of [[-12, -15, 1.7], [22, -16, 2], [-46, -14, 1.4]]) { cv.part({ ol: 'line', cast: false }); cv.ell(x, y - S.breath * 0.8, r, r, FOAM); } },
});
const spray = (g, S) => { if (S.hit) for (let i = 0; i < 9; i++) g.ell(-46 + i * 1.4, -50 + i * 5, 2.6 - i * 0.14, 2.6 - i * 0.14, i % 2 ? '#a4dcff' : '#ffffff', 0.7, true); };

// ───── かみなりぐも: はいいろの かみなり雲。ふきげんな 顔、下に 金の いなずま
const GRY = soft(['#383c58', '#525874', '#6e7490', '#8c92ac', '#b4bad0', '#eceffc'], '#262a44'), VOLTB = M6(['#a86a10', '#dc9c1c', '#ffcc30', '#ffe468', '#fff6ac', '#ffffff'], '#6a400c');
function thunderPuff(cv, S) {
  const U = pose(S, { h: 68, fly: 1.1, go: 7, fall: 0 }), b = S.breath * 0.5, sh = (S.wind ? 1 : 0) * 0.8;
  { const w = S.sway * 1.6, T = at(...U(-3, -15), w * 0.03, 1), L = S.hit * 2; for (const [x, k] of [[13, 0.62], [-14, 0.5]]) { const Q = at(...T([x, 0]), x > 0 ? -0.24 : 0.24, k); zig(cv, Q.all([[-3, -4], [4, -4], [2, 3], [6, 3], [-3, 14], [-1, 6], [-5, 6]]), VOLTB); } zig(cv, T.all([[-3.4, -6], [6, -6], [3, 3], [8.4, 3], [-5, 15 + L], [-1.6, 6.6], [-7, 6.6]]), VOLTB, { bw: 1.5 }); }
  const l = [[-27, -41, 13], [26, -41, 14], [-12, -54, 13], [9, -54, 14], [-16, -30, 13], [17, -30, 13], [1, -24, 14], [0, -40, 20]].map(([x, y, r], i) => [...U(x + sh * (i % 2 ? 1 : -1), y), r + b * (i % 2 ? 1 : -0.6)]);
  const id = cv.part({ ol: 'line' }), c = U(-2, -42), ids = [id]; for (const [x, y, r] of l) cv.ell(x, y, r, r * 0.92, GRY);
  ids.push(cv.part({ ol: 'none', clip: id, cast: false })); cv.ell(c[0], c[1], 48, 31, GRY);
  // もくもくの まるみ: みぎしたに かげ、ひだりうえに ひかり
  const G = glow(cv, ids);
  for (const [i, a0, a1] of [[2, -20, 130], [0, -40, 100], [1, 60, 215], [3, 60, 160], [4, 80, 180], [5, 0, 100]]) { const [x, y, r] = l[i]; cv.crease(arc(x, y, r * 0.93, r * 0.84, a0, a1, 10), 1.1, -0.2, { parts: ids }); cv.crease(arc(x, y, r * 0.8, r * 0.72, a0 + 12, a1 - 12, 10), 0.6, -0.1, { parts: ids }); }
  for (const [i, k] of [[2, 0.62], [3, 0.6], [0, 0.56], [1, 0.52]]) { const [x, y, r] = l[i]; G([x - r * 0.2, y - r * 0.26], r * k, r * k * 0.82, '#d4d8ec', 0.42, -0.5); G([x - r * 0.3, y - r * 0.4], r * 0.26, r * 0.18, '#ffffff', 0.8, -0.5); }
  const H = at(...U(0, -37), S.sway * 0.02 + S.hurt * 0.12, 1);
  eyes(cv, S, H, 9.6, -1, 8.4, 8.2, { iris: ['#2a1840', '#5a3c88', '#b89cf0'], lid: 0.26, tilt: 0.24, rim: '#1c1830', white: '#ffffff' });
  for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape(H.all([[d * 3, -3.6], [d * 9, -7.4], [d * 16.4, -9.4], [d * 16, -6.8], [d * 9, -4.8], [d * 4, -1.6]]), 3), M6(['#1a1c30', '#262a44', '#343a58', '#444c6c', '#5c6484', '#8a92b0']), { n: 'sphere' }); }
  if (S.open > 0.25) maw(cv, H, 0, 5.6, 6, 7, { fang: 2 }); else { maw(cv, H, 0, 7.6, 7, 3.4, { tongue: false, m: M6(['#1a0e28', '#241436', '#301c46', '#3e2856', '#523a6c', '#6e5488']) }); }
}
const boltFx = (g, S) => { const k = S.f % 3; if (S.idle && k === 1) g.bolt([[-34, -22], [-38, -15], [-33, -14], [-37, -6]], '#ffe95a', 0.9); if (S.idle && k === 2) g.bolt([[33, -20], [37, -13], [32, -12], [35, -5]], '#ffe95a', 0.9); if (S.wind) for (const [x, y] of [[-24, -62], [28, -60], [0, -72]]) g.star(x, y, 4, '#fff29a'); if (S.hit) for (const d of [-1, 0, 1]) g.bolt([[d * 12 - 6, -12], [d * 16 - 12, -8], [d * 16 - 5, -6], [d * 22 - 13, -0.4]], '#ffe95a', 1); };

// ───── まぼろしの花: オアシスの ピンクの 花。まどろむ 顔、花びらの 先は 白く 光る
const PNK = soft(['#8c2868', '#b43c7e', '#d85498', '#ee70b0', '#fc98c8', '#ffe0f0'], '#541844'), PNK2 = soft(['#c05a94', '#e07cb0', '#f8a0cc', '#ffc4e0', '#ffe4f2', '#ffffff'], '#7c3064'), POL = M6(['#b87418', '#e4a02c', '#fcc64c', '#ffde78', '#fff2b4', '#ffffff'], '#6c3c10', [-0.6, -0.34, -0.02, 0.5, 0.92]), STEM = M6(['#164a30', '#22683c', '#348a4a', '#50aa5a', '#88d27c', '#dcffc0'], '#0e3022'), ROOT = M6(['#3e3224', '#5c4a30', '#7e6a42', '#a08c58', '#c4b078', '#ecdcaa'], '#282018');
// 花びら・葉: T(0,0) … ねもと、うえへ L
export const petal = (cv, T, w, L, m, o = {}) => { const id = cv.part({ ol: o.ol || 'line', cast: !!o.cast }); cv.poly(crisp(T.all([[-w * 0.3, 0], [-w * 0.92, -L * 0.42], [-w * 0.76, -L * 0.8], [0, -L, o.sharp ? 1 : 0], [w * 0.76, -L * 0.8], [w * 0.92, -L * 0.42], [w * 0.3, 0]]), 4), m, { n: 'sphere', bias: o.bias || 0 }); cv.crease(T.all([[0, -L * 0.08], [0, -L * 0.7]]), 0.45, -0.2, { parts: [id] }); return id; };
function mirageFlower(cv, S) {
  const U = pose(S, { h: 100, sq: 0.8, go: 14 }), w = S.sway, sw = (y) => w * 2.6 * Math.max(0, -y / 100) ** 1.4, V = (x, y) => { const p = U(x, y); return [p[0] + sw(y), p[1]]; };
  for (const [x, e, k] of [[-6, -26, 0], [6, 27, 0], [-2, -11, 1], [2, 11, 1]]) { const P = curve([V(x * 0.4, -20), [x * 1.8, -13], [e * 0.72, -5], [e, -1.6]], 5), n = P.length - 1; cv.part({ ol: 'line', root: k === 0 }); cv.stroke(P, P.map((_, i) => 3.6 - (i / n) * 2.4), ROOT); cv.crease(P.slice(2, -4), 0.4, -0.3, { parts: [cv.cur] }); }
  { const P = curve([V(0, -14), V(1.6, -26), V(-0.6, -38), V(0, -56)], 6); cv.part({ ol: 'line' }); cv.stroke(P, 3.4, STEM); cv.crease(P.map(([x, y]) => [x + 1.2, y]), 0.5, -0.26, { parts: [cv.cur] }); }
  for (const [d, y, a] of [[-1, -28, -1.0], [1, -24, 1.04]]) { const T = at(...V(d * 1.6, y), a - w * 0.05 * d - S.raise * 0.36 * d + S.down * 0.5 * d), id = petal(cv, T, 7, 27, STEM, { sharp: true, cast: true }); for (const k of [0.3, 0.5, 0.7]) for (const e of [-1, 1]) cv.crease(T.all([[0, -27 * k + 2], [e * 4.6, -27 * k - 2.6]]), 0.36, -0.2, { parts: [id] }); }
  const H = at(...V(0, -69), w * 0.05 + S.hurt * 0.16 - S.wind * 0.1 + S.hit * 0.12 + S.down * 0.3, 1), op = 1 + S.breath * 0.025 - S.wind * 0.16 + S.hit * 0.08 - S.down * 0.12;
  const ringP = (n, R, L, wd, m, o, off) => { for (const i of [...Array(n).keys()].sort((a, b) => (a % 2) - (b % 2))) { const a = (i + off) / n * 6.2832, T = at(...H([Math.sin(a) * R, -Math.cos(a) * R]), a + H.rot, op), id = petal(cv, T, wd, L, m, o); const G = glow(cv, id); if (o.tip) { G(T([0, -L * 0.84]), wd * 0.44, L * 0.17, '#ffffff', 0.92, a + H.rot); G(T([-wd * 0.3, -L * 0.52]), 1, L * 0.14, '#ffffff', 0.5, a + H.rot); } else G(T([0, -L * 0.8]), 1.6, 1.6, i % 2 ? '#a8f0ff' : '#ffffff', 0.95); } };
  ringP(8, 9, 23, 9, PNK, { tip: true, cast: true }, 0); ringP(8, 8, 11.6, 5, PNK2, { cast: true }, 0.5);
  const f = cv.part({ ol: 'line', cast: true }), fc = H([-1.4, -1.4]); cv.ell(...H([0, 0]), 13, 13, POL); void fc; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.2832; cv.crease(H.all([[Math.cos(a) * 11, Math.sin(a) * 11], [Math.cos(a) * 12.8, Math.sin(a) * 12.8]]), 0.45, -0.3, { parts: [f] }); }
  for (const d of [-1, 1]) { cv.glaze(...H([d * 5, -2.6]), 4.2, 2.6, '#b04a9c', 0.62, { parts: [f], rot: -d * 0.1 }); blush(cv, ...H([d * 8.4, 4]), 2.4, 1.6, '#ff6a8a', 0.6); }
  eyes(cv, S, H, 5, -0.4, 5.6, 6.4, { iris: ['#5a1c5c', '#a03c9c', '#f0a0e8'], lid: 0.44, tilt: 0.02, rim: '#4a1440', lash: true });
  if (S.open > 0.25) maw(cv, H, 0, 5, 2.6, 3.8); else ink(cv, curve(H.all([[-3, 5], [-1.4, 6.6], [0, 6], [1.4, 6.6], [3, 5]]), 4), '#b0304c', 3);
}
const flowerFx = (g, S) => { twinkle([[34, -92, 4, 0, '#fff2c0'], [-36, -70, 3.4, 0.4], [20, -96, 2.2, 0.7, '#ffe0a0'], [-30, -48, 2.6, 0.2, '#fff2c0'], [31, -38, 2.8, 0.55], [-20, -28, 1.8, 0.8, '#ffe0a0']])(g, S); for (const [x, y, p] of [[-22, -20, 0], [20, -16, 0.5]]) { const q = (S.t + p) % 1; g.ell(x + q * 6, y - q * 40, 1.7, 1.1, '#ffb0dc', 0.9 * Math.sin(q * 3.14)); } if (S.raise > 0.5) for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.ell(Math.cos(a) * 39 * S.raise, -68 + Math.sin(a) * 30, 2, 1.4, i % 2 ? '#ffb0dc' : '#fff0fa', 0.85); } };

// ───── かげ火: むらさきに ゆらめく 顔の ある 炎。するどい 目と きば
const VF = soft(['#1e0836', '#300e54', '#461a72', '#5c2690', '#7838b4', '#b07cf0'], '#160628'), VF2 = soft(['#4c1c94', '#642cba', '#8040da', '#9c58f6', '#b87cff', '#ecd4ff'], '#38126c'), VF3 = soft(['#8a58d0', '#a878e8', '#c49cfc', '#dcc0ff', '#f0e0ff', '#ffffff'], '#5a30a0');
function shadowFlame(cv, S) {
  const U = pose(S, { h: 72, fly: 0.5, go: 8, fall: 1 }), f = S.sway * 1.8, g = S.sway2 * 1.8, V = (l) => l.map(([x, y, c]) => { const p = U(x, y), k = Math.max(0, (-y - 30) / 40); return [p[0] + (c === 2 ? g : f) * k, Math.min(-0.8, p[1]), c]; });
  for (const d of [-1, 1]) { const y = -34 - S.ear * 1.6 + S.raise * -6; cv.part({ ol: 'line' }); cv.poly(crisp(V([[d * 27, y + 6], [d * 30.6, y], [d * 26.4 + g * 0.3, y - 12, 1], [d * 23, y - 2]]), 4), VF, { n: 'sphere' }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.ell(...V([[d * 27, y + 1]])[0], 2, 3.4, VF2); }
  const outer = [[0, 0], [-13, -3], [-21, -12], [-23.6, -26], [-20, -39], [-19.4, -56, 1], [-13, -46], [-10, -52], [-3, -72 - S.ear, 1], [2, -54], [6.6, -56], [12.6, -67, 2], [13.6, -50], [21, -56, 1], [21, -38], [23.6, -25], [20.6, -11], [13, -3]];
  const id = cv.part({ ol: 'line' }), c = U(-1, -26); cv.poly(crisp(V(outer), 4), VF, { n: 'sphere', sph: [c[0], c[1], 26, 38] });
  for (const [x, y, x2, y2] of [[-17, -14, -18, -42], [17, -12, 19, -42], [-11, -44, -5, -62], [9, -46, 11, -58]]) cv.crease(curve(V([[x, y], [mix(x, x2, 0.5) - 1.6, mix(y, y2, 0.5)], [x2, y2]]), 5), 0.8, 0.2, { parts: [id] });
  const i2 = cv.part({ ol: 'none', clip: id, cast: false }), c2 = U(-1, -20); cv.poly(crisp(V([[0, -3], [-10, -5], [-16, -14], [-17, -26], [-14, -36], [-13.4, -45, 1], [-8, -40], [-3, -58, 1], [1.6, -43], [7, -48, 2], [9.6, -39], [14.4, -44, 1], [16, -30], [16.8, -20], [12, -7]]), 4), VF2, { n: 'sphere', sph: [c2[0], c2[1], 19, 26] });
  cv.part({ ol: 'none', clip: i2, cast: false }); cv.poly(crisp(V([[0, -5], [-8, -7], [-10, -15], [-6.6, -22], [0, -24.4], [6.6, -22], [10, -15], [8, -7]]), 4), VF3, { n: 'sphere', bias: 0.04 });
  const H = at(...U(0, -28), S.hurt * 0.12 + S.sway * 0.02, 1);
  eyes(cv, S, H, 8, -1, 8.6, 6.4, { iris: ['#c86a10', '#ffc030', '#fff6a8'], white: '#2a0c48', lid: 0.24, tilt: 0.34, rim: '#1a0630', pupil: 'slit', pr: 0.5 });
  for (const d of [-1, 1]) { cv.part({ ol: 'none', cast: false }); cv.poly(crisp(H.all([[d * 2, -1.4], [d * 7, -5.6], [d * 15, -9, 1], [d * 12, -4.4], [d * 6, -2.8]]), 3), M6(['#12041e', '#1c0830', '#280e42', '#381658', '#4e2276', '#7a40a8']), { n: 'sphere' }); }
  maw(cv, H, 0, 7, 7.4, 5 + S.open * 3.4 - S.wind * 2, { fang: 2, m: M6(['#16041e', '#22082e', '#320e40', '#481858', '#642874', '#8a4498']), t: VF2 });
}
const shadeFx = (g, S) => { g.ell(0, -30, 32, 36, '#8c44e0', 0.1 + 0.03 * S.breath, true); rise(g, S, [[-22, -44, 0], [20, -48, 0.45], [6, -62, 0.7], [-10, -58, 0.25], [27, -18, 0.85]], ['#c890ff', '#8a48e4'], 14, 1.4); if (S.hit) for (let i = 0; i < 7; i++) g.ell(-26 + Math.sin(i * 2) * 3, -40 + i * 5, 2.8 - i * 0.2, 3.4 - i * 0.2, i % 2 ? '#a864ff' : '#f0dcff', 0.75, true); };

// ───── 星見の目玉: 星を 見あげる 大きな 目玉。むらさきの まぶた・こうもりの つばさ・3本の しょく手
const WHT = soft(['#9c8c98', '#c0b2b4', '#dcd2cc', '#f2ece4', '#fffdf8', '#ffffff'], '#5c4860', [-0.5, -0.2, 0.12, 0.5, 0.9]), PUR = M6(['#2e1450', '#44206e', '#5e3290', '#7c4cb2', '#a67cda', '#e0c8ff'], '#1c0a34'), PWEB = M6(['#24103e', '#341a54', '#48286e', '#5e388a', '#7c54aa', '#b090dc'], '#180828');
// 小さな こうもりの はね
export function imps(cv, U, S, d, o) { const f = S.flap * 3.4 + S.wind * 4 - S.hit * 4 - S.down * -7, q = (x, y) => U(d * x, y + f * (x - o.x) / 20); return batWing(cv, q(o.x, o.y), q(mix(o.x, o.X, 0.4), o.y - o.h * 0.5), q(mix(o.x, o.X, 0.62), o.y - o.h), [q(o.X, o.y - o.h * 0.52), q(o.X - 2.4, o.y + o.h * 0.42), q(mix(o.x, o.X, 0.45), o.y + o.h * 0.34)], { web: o.web, bone: o.bone, end: q(o.x, o.y + o.h * 0.3), dip: 0.2, bias: d > 0 ? -0.05 : 0 }); }
function gazerEye(cv, S) {
  const U = pose(S, { h: 64, fly: 1.3, go: 8, fall: 0 }), w = S.sway;
  for (const d of [-1, 1]) imps(cv, U, S, d, { x: 16, X: 38, y: -36, h: 19, web: PWEB, bone: PUR });
  for (const [x, e, p] of [[-8, -6, 1], [8, 9, -1], [0, 2, 1]]) { const P = curve([U(x, -16), U(x * 1.1 + w * p, -9), U(e + w * 1.6 * p, -3), U(e + 3 + w * 2.4 * p, -0.6 - S.ear)], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 2.7 - (i / n) * 1.6), PUR); for (let i = 3; i < n - 2; i += 3) cv.crease([[P[i][0] - 2, P[i][1]], [P[i][0] + 2, P[i][1] - 0.6]], 0.36, -0.3, { parts: [cv.cur] }); }
  const id = cv.part({ ol: 'line', cast: true }), c = U(0, -33), k = 1 + S.breath * 0.012; cv.ell(c[0], c[1], 19.4 * k, 19 * k * (1 - S.wind * 0.05), WHT);
  for (const [x, y, x2, y2, x3, y3] of [[-17, -29, -13, -28, -10, -30], [-13, -28, -12, -25.4, -9.4, -25], [16, -24, 13, -26, 10, -25], [13, -26, 11.4, -23, 9, -22], [-13, -20, -10, -21.6, -8, -20], [17.4, -35, 14, -34, 11.6, -36]]) ink(cv, curve([U(x, y), U(x2, y2), U(x3, y3)], 4), '#e06a7c', 2);
  const lk = [S.hit * -2.6 + S.wind * 1.6 + w * 0.5, S.hit * 1 - S.raise * 1], ir = U(0.6 + lk[0], -31.4 + lk[1]);
  if (!S.shut) {
    if (S.hurt) ouch(cv, ir[0], ir[1], 7, -1, '#3c1868', 5);
    else {
      const IR = soft(['#2c0e64', '#46189a', '#6630c8', '#8a50ee', '#b48cff', '#ecdcff'], '#1e0848'); cv.part({ ol: 'line', cast: false }); cv.ell(ir[0], ir[1], 10, 10, IR, { n: [0.1, 0.24] }); const q = cv.cur; for (let i = 0; i < 22; i++) { const a = i / 22 * 6.2832; cv.crease([[ir[0] + Math.cos(a) * 5, ir[1] + Math.sin(a) * 5], [ir[0] + Math.cos(a) * 9, ir[1] + Math.sin(a) * 9]], 0.32, i % 2 ? 0.34 : -0.2, { parts: [q] }); }
      cv.glaze(ir[0], ir[1] + 5, 7, 3.6, '#d8b0ff', 0.6, { parts: [q] }); cv.part({ ol: 'none', cast: false }); cv.ell(ir[0], ir[1], 5, 5, M6(['#0a0416', '#120822', '#1a0c30', '#241240', '#341c58', '#4a2c78']), { n: [0, 0] }); star(cv, ir, 3.8, M6(['#e8c050', '#f8d878', '#ffeca8', '#fff8d8', '#ffffff', '#ffffff']), { ol: 'none', q: 0.42, flat: true }); dot(cv, ir[0] - 4.4, ir[1] - 4.6, 1.9, 1.7, '#ffffff'); dot(cv, ir[0] + 4.2, ir[1] + 4.4, 0.9, 0.9, '#f4e4ff');
    }
  }
  // まぶた（上から かぶさる。山がたの ふち）
  const L = S.shut ? 1 : S.wind || S.hit ? 0.34 : 0.16, y1 = mix(-46, -34, L), E = Math.sqrt(Math.max(0, 1 - ((y1 + 6 + 33) / 19.6) ** 2)) * 19.8, ld = cv.part({ ol: 'line', cast: true }), dg = Math.asin(Math.max(-1, Math.min(1, (y1 + 39) / 20))) * 57.3, top = arc(0, -33, 20, 20, 180 - dg, 360 + dg, 20).map(([x, y]) => U(x, y));
  cv.poly([...top, U(E, y1 + 6), ...curve([U(E * 0.96, y1 + 7), U(E * 0.5, y1 + (S.shut ? 9 : 1.6)), U(0, y1 + (S.shut ? 10 : -3)), U(-E * 0.5, y1 + (S.shut ? 9 : 1.6)), U(-E * 0.96, y1 + 7)], 5)], PUR, { n: 'sphere', sph: [c[0] - 1, c[1], 22, 22] });
  for (const x of [-0.5, 0, 0.5]) cv.crease(curve([U(x * E - 5, -45), U(x * E, -46.6 + Math.abs(x) * 6), U(x * E + 5, -45)], 4), 0.4, -0.2, { parts: [ld] }); for (const x of [-10, 0, 10]) lock(cv, U(x, -50.6 + Math.abs(x) * 0.26), U(x * 1.1, -54), U(x * 1.36 + w * 0.6, -58 - (x ? 0 : 2)), 2, PUR, { ol: 'line', tip: 0.2, root: false });
}
const gazeFx = (g, S) => { twinkle([[-30, -60, 2.8, 0.1, '#ffe8a0'], [31, -58, 2.4, 0.6, '#ffe8a0'], [28, -12, 2, 0.35, '#e0c8ff']])(g, S); if (S.wind) g.ell(1, -32, 12, 12, '#d0a0ff', 0.5, true); if (S.hit) { for (const [t, c, a] of [[13, '#a864ff', 0.4], [8, '#d8b8ff', 0.7], [3, '#ffffff', 0.95]]) g.line([[-6, -30], [-44, -16]], c, a / 2, t); g.star(-3, -31, 8, '#ffffff'); } };

// ───── 水かげの大へび: とぐろを まいた 大きな へび。金の 目・ふたまたの した・水色の せびれ
const DS = M6(['#0c2430', '#163c4a', '#225464', '#347080', '#5c9cac', '#b8e8f0'], '#08161e'), DSB = M6(['#50746c', '#7c9e90', '#a4c2ac', '#c8dec8', '#eaf8e8', '#ffffff'], '#28443e'), CYF = M6(['#1c6a84', '#2c92ac', '#50bcd0', '#88e0ec', '#c8fbff', '#ffffff'], '#103e50');
const wide = (cv, id, P, r, k = [-0.5, 0, 0.5]) => { for (let i = 1; i < P.length - 1; i++) for (const q of k) { const a = P[i - 1], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, j = i % 2 ? 0.25 : 0, p = [P[i][0] + nx * r * (q + j), P[i][1] + ny * r * (q + j)], g = r * 0.2; cv.crease([[p[0] + nx * g - ny * g, p[1] + ny * g + nx * g], [p[0] + ny * g * 0.6, p[1] - nx * g * 0.6], [p[0] - nx * g - ny * g, p[1] - ny * g + nx * g]], 0.36, -0.2, { parts: [id] }); } };
const shadeSerpent = serpent({
  pts: [[-36, -103], [-28, -96], [-19, -82], [-10, -66], [-2, -54]], rs: [9.4, 10.6, 12, 13.6, 14.4], m: DS, belly: DSB, bellyW: 0.34, bellyTo: 0.95, wave: 1.4, n: 5,
  back(cv, S) {
    pool(cv, S, 69, 13, false);
    const dn = S.down, sq = 1 - dn * 0.24 + S.breath * 0.01;
    { const w = S.sway * 1.6, P = curve([[50, -14], [62, -20], [64 + w, -32], [57 + w * 1.6, -42]], 6), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 6.6 - (i / n) * 5), DS); const e = P[n]; cv.part({ ol: 'line' }); cv.poly(crisp([[e[0] + 2, e[1] + 4], [e[0] - 9, e[1] - 2, 1], [e[0] - 3, e[1] - 4], [e[0] - 3 + w, e[1] - 14, 1], [e[0] + 3, e[1] - 5], [e[0] + 9, e[1] - 6, 1], [e[0] + 4, e[1] + 3]], 3), CYF, { n: 'sphere' }); }
    for (const [y, rx, ry, r, x0] of [[-23, 48, 8, 13.4, 1], [-40, 40, 7, 12.4, 3], [-55, 28, 5.6, 11, 4]]) {
      const Y = y * sq - dn * 6, x = x0 + S.sway * (-y / 60) * 0.8; const back = arc(x, Y, rx, ry, 190, 350, 7), front = arc(x, Y, rx, ry, -14, 194, 11);
      cv.part({ ol: 'line' }); cv.stroke(back, r * 0.9, DS, { bias: -0.2 });
      cv.part({ ol: 'line', cast: true }); const id = cv.cur; cv.stroke(front, r, DS); wide(cv, id, arc(x, Y, rx, ry, 0, 180, Math.round(rx / 2.6)), r, [-0.74, -0.34, 0.06]);
      const F = arc(x, Y, rx, ry, 12, 168, 20); cv.part({ ol: 'soft', clip: id, cast: false }); const b = cv.cur; cv.poly([...F.map(([a, q], i) => [a, q + r * (0.34 + 0.4 * (1 - Math.sin(Math.PI * i / 20)))]), ...F.slice().reverse().map(([a, q]) => [a, q + r * 1.2])], DSB, { n: [-0.05, 0.3] }); for (let i = 1; i < 20; i++) cv.crease([[F[i][0], F[i][1] + r * 0.2], [F[i][0] - (i - 10) * 0.1, F[i][1] + r * 1.1]], 0.45, -0.34, { parts: [b] });
    }
  },
  spine: { m: CYF, at: [0.16, 0.36, 0.56, 0.76], L: 17, r: 4 },
  head: { x: -5, y: -3, s: 1.42, rot: 0.04, paint(cv, T, S) {
    { const k = 5 + S.open * 2.4 - S.hit * 3 + S.sway * 1.4, P = curve(T.all([[-14, 3.6], [-20, 3.6 + S.sway], [-20 - k * 0.6, 5]]), 4); cv.part({ ol: 'line', cast: false }); cv.stroke(P, 0.9, tongue); for (const d of [-1, 1]) lock(cv, P[P.length - 1], T([-22 - k * 0.6, 5 + d]), T([-25 - k * 0.6 + S.hit * 1.4, 4.6 + d * 3]), 0.8, tongue, { ol: 'line', tip: 0.4 }); }
    for (const [x, y, tx, ty] of [[6, -6, 19, -14], [9, -1, 22, -3], [8, 4, 19, 8]]) lock(cv, T([x, y]), T([mix(x, tx, 0.5), ty * 0.8]), T([tx, ty + S.ear * 1.4]), 2.8, CYF, { ol: 'line', tip: 0.14, root: false });
    beastHead(cv, T, S, { m: DS, muz: DS, jaw: DSB, snout: 8, ear: null, nose: null, top: [[-16.6, 3], [-17.4, -0.6], [-14, -4.6], [-7, -7.6], [0, -9.8], [7, -8.8], [12.6, -4], [13, 2.6], [8, 7.4], [0, 8.2], [-7, 5.4], [-12, 4.8]], iris: ['#b0720c', '#ffc42e', '#fff4a0'], lid: 0.24, tilt: 0.16, ew: 7, eh: 7, marks(c, t, id) { for (const [x, y] of [[2, -6.4], [6, -4.6], [10, -2.6], [5, -0.6], [9, 1.6], [4, 3.4], [8, 5], [0, 5.4], [-7, -5.4]]) c.crease(t.all([[x - 1.6, y - 0.7], [x, y + 0.8], [x + 1.6, y - 0.7]]), 0.36, -0.22, { parts: [id] }); const p = t([-14.6, -1.6]); c.part({ ol: 'none', cast: false }); dot(c, p[0], p[1], 1.1, 0.8, '#08161e', -0.4); } });
  } },
  front(cv, S) { pool(cv, S, 70, 9, true); },
});
const swirl = (g, S) => { if (S.hit) for (let i = 0; i < 10; i++) g.ell(-64 + Math.sin(i) * 4, -92 + i * 7, 3, 2.4, i % 2 ? '#88e0ec' : '#e8ffff', 0.6, true); twinkle([[-56, -14, 2.4, 0], [40, -10, 2.4, 0.5]], '#d8fbff')(g, S); };

// ───── かねの精: 金の かねに すむ 小さな 精。白い つばさ・星の かざり・ねむそうな にこにこ顔
const BELL = soft(['#6a3c0c', '#9c641a', '#d09428', '#f0be40', '#ffe07c', '#fffce0'], '#44240a', [-0.4, -0.06, 0.3, 0.66, 0.9]), WNG = M6(['#7494c4', '#9cbce4', '#c4e0fa', '#e4f4ff', '#ffffff', '#ffffff'], '#486498'), BFACE = M6(['#d89c84', '#f0c0a4', '#fcdcc4', '#ffeede', '#fffaf2', '#ffffff'], '#7a4630', [-0.6, -0.3, 0, 0.5, 0.9]);
function bellSprite(cv, S) {
  const U = pose(S, { h: 80, fly: 1.1, sq: 0.5, go: 6, fall: -5 }), t = U(0, -72), T0 = at(t[0], t[1], S.sway * 0.05 + S.wind * 0.2 - S.hit * 0.26 + S.hurt * 0.16 + S.down * 0.3, 1), T = (x, y) => T0([x, y + 72]), A = (l) => l.map(([x, y]) => T(x, y));
  for (const d of [-1, 1]) wing(cv, T(d * 12, -44), -0.72 - S.flap * 0.26 - S.wind * 0.3 + S.hit * 0.4 + S.down, 27, d, { m: WNG, n: 6, sweep: 1.25, bias: d > 0 ? -0.05 : 0.02 });
  { const w = S.sway * -2.4 + S.hit * 5 - S.wind * 4, P = [T(w * 0.4, -14), T(w, -6 - S.hurt * 1.4)]; cv.part({ ol: 'line' }); cv.stroke(P, 1.6, tone('bronze')); cv.part({ ol: 'line' }); cv.ell(...P[1], 4.6, 4.4, tone('bronze')); }
  { cv.part({ ol: 'line' }); cv.poly(shape(A([[-26, -11], [-20, -14.6], [0, -16], [20, -14.6], [26, -11], [20, -7.6], [0, -6.6], [-20, -7.6]]), 4), M6(['#2a1408', '#44240c', '#5e3610', '#7c4c16', '#a06a24', '#d0a050']), { n: [0.1, 0.4] }); }
  cv.part({ ol: 'line' }); cv.stroke(A([[0, -68], [0, -74]]), 2.4, tone('bronze')); star(cv, T(0, -78.6 + S.ear * -0.4), 5.4, gold);
  const id = cv.part({ ol: 'line', cast: true }), c = T(-2, -40), G = glow(cv, id);
  cv.poly(shape(A([[0, -71], [8, -69.4], [13.4, -62], [15.4, -48], [18, -32], [22, -20], [27, -13], [26.4, -9], [14, -7.4], [0, -7], [-14, -7.4], [-26.4, -9], [-27, -13], [-22, -20], [-18, -32], [-15.4, -48], [-13.4, -62], [-8, -69.4]]), 4), BELL, { n: 'row', cx: 0.9, cy: 0.5 }); void c;
  for (const [y, w] of [[-17.6, 23], [-58, 14.4]]) { const P = curve(A([[-w, y], [0, y + 2.6], [w, y]]), 6); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(P, 1.3, gold); }
  for (const [x, y, r] of [[-16.6, -13, 1.9], [-6, -11.6, 1.9], [6, -11.6, 1.9], [16.6, -13, 1.9]]) star(cv, T(x, y), r, M6(['#7a4410', '#a8691a', '#c88c28', '#e4b040', '#f8d878', '#fff']), { ol: 'none', flat: true, clip: id });
  G(T(-9.4, -46), 1.9, 13, '#ffffff', 0.7, 0.12); G(T(-6, -64), 2.6, 1.8, '#ffffff', 0.8, -0.5); G(T(15, -30), 1.4, 9, '#fff0a0', 0.6, -0.16);
  const f = cv.part({ ol: 'line', cast: false }), H = at(...T(0, -33), T0.rot * 0.6, 1); cv.ell(...H([0, 0]), 12, 11.4, BFACE); void f;
  if (S.hurt) eyes(cv, S, H, 5, -0.6, 5.4, 5.4, { rim: '#4a2a14' }); else if (S.hit || S.raise > 0.5) eyes(cv, S, H, 5, -1, 5.6, 6.4, { iris: ['#6a3a10', '#b8782a', '#ffe08c'], rim: '#4a2a14' }); else for (const d of [-1, 1]) { ink(cv, curve(H.all([[d * 5 - 2.6, -0.4], [d * 5, S.shut ? 1.4 : -2.6], [d * 5 + 2.6, -0.4]]), 5), '#4a2a14', 4); ink(cv, H.all([[d * 7.6, -0.6], [d * 9, -1.8]]), '#4a2a14', 2); }
  for (const d of [-1, 1]) blush(cv, ...H([d * 8.2, 3.6]), 2.4, 1.6, '#ff6a7a', 0.7); if (S.open > 0.25) maw(cv, H, 0, 3, 2.8, 4); else maw(cv, H, 0, 3.4, 1.9, 2.2);
}
const bellFx = (g, S) => { twinkle([[-24, -70, 2.6, 0], [27, -28, 2.4, 0.5], [18, -76, 2, 0.75]], '#fff0a0')(g, S); const ring = (r, a) => { for (const d of [-1, 1]) g.line(arc(0, -36, r, r * 0.86, d > 0 ? -34 : 146, d > 0 ? 34 : 214, 16), '#fff2a8', a, 3); }; if (S.raise > 0.3) { ring(34, 0.8 * S.raise); if (S.hit === 1) ring(39, 0.6); } };

export const D3A = {
  sand_worm: { size: [66, 62], u: 2, pad: [5, 7], kind: 'bite', paint: sandWorm, over: wormFx },
  snow_wisp: { size: [30, 38], u: 2, pad: [5, 4], kind: 'cast', paint: snowWisp, over: snowFx },
  fire_imp: { size: [30, 34], u: 2, pad: [6, 8], kind: 'dash', paint: fireImp, over: impFx },
  water_spirit: { size: [52, 48], u: 2, pad: [6, 6], kind: 'cast', paint: waterSpirit, over: waterFx },
  sea_serpent: { size: [48, 44], u: 2, pad: [6, 6], kind: 'bite', paint: seaSerpent, over: spray },
  thunder_puff: { size: [40, 34], u: 2, pad: [6, 6], kind: 'cast', paint: thunderPuff, over: boltFx },
  mirage_flower: { size: [42, 50], u: 2, pad: [6, 5], kind: 'cast', paint: mirageFlower, over: flowerFx },
  shadow_flame: { size: [30, 36], u: 2, pad: [5, 5], kind: 'cast', paint: shadowFlame, over: shadeFx },
  gazer_eye: { size: [38, 32], u: 2, pad: [6, 7], kind: 'cast', paint: gazerEye, over: gazeFx },
  shade_serpent: { size: [70, 60], u: 1.6, pad: [12, 4], kind: 'bite', paint: scaled(0.8, shadeSerpent), over: scaledFx(0.8, swirl) },
  bell_sprite: { size: [34, 40], u: 2, pad: [7, 6], kind: 'cast', paint: bellSprite, over: bellFx },
};
void beastHead; void tube; void serpent; void SNOUT; void ouch; void dot; void arc; void eye;
