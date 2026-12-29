// 横から見る 冒険: 通常攻撃の 見た目（武器 10種 × 5回）。強さ・間・当たりの 箱は shared/data/famact.js の まま（ここは 絵だけ）
//   MOVES[種類][何回目 - 1] = { f: [[構え, いつから]…], b: [前へ, 上へ, かたむき], fx } … 構えは render/hero-poses.js・fx は 光の 形（下の FX）
//   u … 1回の ふりの 進み 0〜1（いちばん 初めから 当たるので、光は すぐ 出る）。長さの 単位は マス、足もとが (0, 0)・右むき・上が −
//   光は 本当に とどく 長さ（ARMS の reach・up・low）に 合わせて ある。あらい 絵の 時（save.q）は かざりを へらす
import { ITEMS, lookBaseId } from '../../shared/data/items.js';
import { armOf, ARMS, COMBO5 } from '../../shared/data/famact.js';
import { parseEquip } from './chars.js';
import { weaponOf } from './hero-gear.js';
import { weaponLook } from './weaponfx.js';
import { save, star, HERO_K } from './famact-art.js';

const TAU = Math.PI * 2, PI = Math.PI, D = PI / 180, { sin, cos, min, max, abs, hypot } = Math;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const out = (t) => 1 - (1 - cl(t)) ** 2.4, ease = (t) => { t = cl(t); return t * t * (3 - 2 * t); };
const part = (u, a, b) => cl((u - a) / (b - a)); // a〜b の 間の 進み
const rnd = (i) => { const v = sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const INK = '#241a2e', RIM = '#16305a'; // RIM … 細い 光の うしろに しく 濃い ふち（明るい 所でも 見える ように）

// ───── だれが 何を ふって いるか ─────
export const CATS = ['sword', 'axe', 'bat', 'spear', 'whip', 'claw', 'dagger', 'staff', 'boomerang', 'fan'];
const PLAIN = new Set(['wood', 'bronze', 'iron', 'steel', 'silver', 'stone', 'leather', 'fist', 'beast', 'sea', 'bamboo', 'paper', 'platinum']);
const GLOW = { sword: '#7fdcff', axe: '#ff9a4e', bat: '#ffc94a', spear: '#ffd070', claw: '#ff6d50', fist: '#ffb04a', dagger: '#9fe8ff', staff: '#8f8cff', boomerang: '#ffd98a', fan: '#7fe8c8', whip: '#ffe2a8' };
const STAND = { sword: 'sword', spear: 'spear', claw: 'claw', shot: 'staff' }; // 型だけ 分かって いる 時
// 見えて いる 武器（着せ替え）と 本当の 武器: 型（ARMS）が 同じなら 見えて いる 方、ちがうなら 本当の 方。real … 本当の 武器の id（null は 素手、undefined は 分からない = 前の 版の サーバーの 時の 家族）
export function swingCat(eq, job, arm, real) {
  const id = parseEquip(eq, job)?.weapon || null, cat = ITEMS[lookBaseId(id)]?.cat || null, rc = ITEMS[lookBaseId(real)]?.cat || null;
  if (armOf(cat) === arm) return { cat: cat || 'fist', id };
  return real !== undefined && armOf(rc) === arm ? { cat: rc || 'fist', id: rc && real } : { cat: STAND[arm] || 'sword', id: null };
}
export function swingOf(o, real) {
  if (o.sg) return o.sg;
  const g = swingCat(o.eq, o.job, o.arm, real), L = weaponLook(g.id, g.cat === 'fist' ? 'none' : g.cat), own = !L.trait && PLAIN.has(L.mat);
  g.C = { glow: own ? GLOW[g.cat] : L.glow, edge: own && g.cat !== 'staff' ? '#fffbe8' : L.edge, core: '#ffffff', trait: L.trait };
  if (g.cat === 'staff' && own) g.C.edge = '#e2e0ff';
  if (g.cat === 'whip') g.rope = ropeLook(g.id);
  return (o.sg = g);
}
// 鞭の ひもの 色（持って いる 鞭と おなじ）
function ropeLook(id) {
  const W = id ? weaponOf(id) : null, c = W?.c || { gold: '#e0ae3a', steel: '#9db0d4', iron: '#a2a9bc', silver: '#ccd6ea', dark: '#6a5a8a', dragon: '#3f9a62', bronze: '#c98644', sea: '#3a90c8' }[W?.mk] || '#a5713c';
  return { c, chain: W?.shape === 'chain', thorn: W?.shape === 'thorn' || !!W?.thorn };
}

// ───── ふりつけ ─────
const mv = (f, b, fx) => ({ f, b, fx });
export const MOVES = {
  sword: [
    mv([['high', 0], ['down', 0.12], ['low', 0.5]], [0.1, 0, 0.08], 'kesa'),
    mv([['under', 0], ['rise', 0.12], ['peak', 0.48]], [0.06, 0.1, -0.06], 'kiriage'),
    mv([['back', 0], ['side', 0.14], ['past', 0.6]], [0.14, 0, 0.04], 'nagi'),
    mv([['turnA', 0], ['turnB', 0.2], ['side', 0.42], ['past', 0.78]], [0.12, 0.06, 0], 'kaiten'),
    mv([['leap', 0], ['slam', 0.3]], [0.42, 0.62, 0.1], 'daijodan'),
  ],
  axe: [
    mv([['high2', 0], ['down2', 0.2]], [0.08, 0, 0.1], 'axeDown'),
    mv([['back2', 0], ['side2', 0.22]], [0.12, 0, 0.05], 'axeSide'),
    mv([['under2', 0], ['rise2', 0.22]], [0.04, 0.12, -0.08], 'axeUp'),
    mv([['turnA', 0], ['turnB', 0.24], ['side2', 0.5]], [0.14, 0, 0.03], 'axeSpin'),
    mv([['leap', 0], ['slam', 0.34]], [0.4, 0.78, 0.12], 'axeQuake'),
  ],
  bat: [
    mv([['high2', 0], ['down2', 0.14]], [0.08, 0, 0.08], 'batDown'),
    mv([['ready', 0], ['meet', 0.14], ['past', 0.66]], [0.12, 0, 0.04], 'batSide'),
    mv([['under2', 0], ['rise2', 0.14]], [0.06, 0.14, -0.08], 'batUp'),
    mv([['turnB', 0], ['turnA', 0.18], ['meet', 0.38]], [0.14, 0, 0.03], 'batSpin'),
    mv([['ready', 0], ['meet', 0.2], ['wrap', 0.46]], [0.3, 0.06, 0.1], 'batFull'),
  ],
  spear: [
    mv([['pull', 0], ['thrust', 0.07], ['pull', 0.74]], [0.22, 0, 0], 'poke'),
    mv([['pullLow', 0], ['thrustLow', 0.07]], [0.22, 0, 0], 'pokeLow'),
    mv([['butt', 0], ['side2', 0.14], ['past', 0.62]], [0.14, 0, 0.03], 'shaft'),
    mv([['thrustHi', 0], ['pull', 0.2], ['thrustLow', 0.32], ['pull', 0.5], ['thrust', 0.6]], [0.2, 0, 0], 'pokes'),
    mv([['pull', 0], ['dash', 0.1]], [0.6, 0, 0.04], 'pokeBig'),
  ],
  whip: [
    mv([['coil', 0], ['lash', 0.1]], [0.08, 0, 0.03], 'whipDown'),
    mv([['coilLow', 0], ['lashUp', 0.1]], [0.08, 0, -0.04], 'whipUp'),
    mv([['coilLow', 0], ['side', 0.16], ['past', 0.64]], [0.1, 0, 0.02], 'whipRound'),
    mv([['lasso', 0], ['lash', 0.34]], [0.1, 0, 0.03], 'whipLasso'),
    mv([['coil', 0], ['lasso', 0.09], ['lash', 0.21]], [0.3, 0.1, 0.1], 'whipLong'),
  ],
  claw: [
    mv([['open', 0], ['clawR', 0.12]], [0.12, 0, 0.06], 'clawR'),
    mv([['clawL', 0]], [0.12, 0, 0.06], 'clawL'),
    mv([['open', 0], ['cross', 0.14]], [0.14, 0, 0.05], 'clawX'),
    mv([['clawL', 0], ['clawR', 0.24], ['clawL', 0.48], ['clawR', 0.72]], [0.14, 0, 0.04], 'clawMany'),
    mv([['open', 0], ['pounce', 0.1], ['cross', 0.62]], [0.6, 0.3, 0.12], 'clawDive'),
  ],
  dagger: [
    mv([['revHi', 0], ['revCut', 0.12]], [0.1, 0, 0.06], 'thinDown'),
    mv([['under', 0], ['rise', 0.12]], [0.08, 0, -0.03], 'thinUp'),
    mv([['crossIn', 0], ['side', 0.16]], [0.12, 0, 0.04], 'thinX'),
    mv([['turnA', 0], ['turnB', 0.24], ['side', 0.52]], [0.1, 0.06, 0], 'thinSpin'),
    mv([['crossIn', 0], ['skid', 0.12]], [0.62, 0, 0], 'thinPass'),
  ],
  staff: [
    mv([['fold', 0], ['point', 0.08]], [0.05, 0, 0.03], 'cast'),
    mv([['coilLow', 0], ['sweepUp', 0.08]], [0.05, 0, -0.03], 'cast'),
    mv([['lift', 0], ['point', 0.12]], [0.06, 0, 0.03], 'cast'),
    mv([['coilLow', 0], ['point', 0.07], ['turnA', 0.36], ['turnB', 0.52], ['sweepUp', 0.7]], [0.06, 0.05, 0], 'cast'),
    mv([['lift', 0], ['cast2', 0.14]], [0.18, 0.12, 0.04], 'castBig'),
  ],
  boomerang: [
    mv([['throwHi', 0], ['release', 0.08]], [0.08, 0, 0.06], 'toss'),
    mv([['throwSide', 0], ['side', 0.08]], [0.08, 0, 0.03], 'toss'),
    mv([['under', 0], ['releaseUp', 0.08]], [0.05, 0.06, -0.04], 'toss'),
    mv([['throwSide', 0], ['release', 0.07], ['turnA', 0.34], ['turnB', 0.5], ['release', 0.68]], [0.1, 0.06, 0.02], 'toss'),
    mv([['leap', 0], ['slam', 0.07]], [0.3, 0.16, 0.1], 'toss'),
  ],
  fan: [
    mv([['fold', 0], ['waft', 0.08]], [0.05, 0, 0.03], 'waft'),
    mv([['waftLow', 0], ['waftUp', 0.1]], [0.04, 0.04, -0.03], 'waft'),
    mv([['open', 0], ['waftLow', 0.1]], [0.06, 0, 0.04], 'waft'),
    mv([['fold', 0], ['waft', 0.07], ['turnA', 0.36], ['turnB', 0.52], ['waft', 0.7]], [0.06, 0.05, 0], 'waft'),
    mv([['waftLow', 0], ['waftUp', 0.07], ['turnA', 0.4], ['turnB', 0.54], ['waftUp', 0.7]], [0.12, 0.22, 0], 'waftBig'),
  ],
};
MOVES.fist = MOVES.claw.map((m, i) => ({ ...m, fx: ['punch', 'punchL', 'punch2', 'punchMany', 'punchBig'][i] }));
export const moveOf = (cat, k) => (MOVES[cat] || MOVES.sword)[cl((k || 1) - 1, 0, 4)];
export const posesOf = (cat) => [...new Set((MOVES[cat] || MOVES.sword).flatMap((m) => m.f.map((q) => q[0])))]; // 1回目の 分から
// 手に 何も 持たない コマ（鞭は 画面の がわで かく・ブーメランは 手を はなれた）
export const emptyHand = (cat, pose) => cat === 'whip' || (cat === 'boomerang' && /^release|^side$|^turn|^slam$/.test(pose));

// 武器が 相手に とどいて 見える 時（1〜5回目）。近い 敵には おした 時に もう 当たって いる（当たりは 絵より 先）ので、当たったら ここまで 早送りする
const PEAK = { sword: [0.2, 0.2, 0.22, 0.4, 0.34], axe: [0.36, 0.36, 0.34, 0.46, 0.36], bat: [0.22, 0.22, 0.22, 0.36, 0.24], spear: [0.16, 0.16, 0.24, 0.12, 0.2], whip: [0.31, 0.31, 0.4, 0.55, 0.37], claw: [0.22, 0.22, 0.26, 0.2, 0.26], dagger: [0.22, 0.22, 0.24, 0.36, 0.3] };
PEAK.fist = PEAK.claw;
// 絵の 進み。u … 本当の 進み、h … 当たった 時の 進み（当たって いなければ null）、ms … 当たってから
export function swingU(cat, k, u, h, ms) { const p = PEAK[cat]?.[k - 1]; if (h === null || !p || h >= p) return u; return max(u, mix(u, p + (1 - p) * part(u, h, 1), min(1, ms / 45))); }
// 今の 構えと 体の 動き → { pose, dx, dy, rot }
export function swingBody(cat, k, u) {
  const m = moveOf(cat, k), big = k >= COMBO5.n; let pose = m.f[0][0]; for (const [p, t] of m.f) if (u >= t) pose = p;
  const e = sin(min(1, u * 1.25) * PI), land = m.f[m.f.length - 1][1], h = m.b[1] > 0.4 ? sin(cl(u / land) * PI) : e; // とびこむ 物は、たたきつける 時に もう 足が ついて いる
  return { pose, dx: m.b[0] * (big ? out(u * 3) * (1 - ease((u - 0.55) / 0.45)) : e), dy: -m.b[1] * h, rot: m.b[2] * e };
}
// にぎった 手（足もとから [x, y, 向き]。体の かたむきも 入れる）
export function gripAt(c, B) {
  const g = c?.grip; if (!g) return [0.36 + B.dx, -0.62 + B.dy, 0];
  const X = (g[0] * HERO_K) / 16, Y = (g[1] * HERO_K) / 16 + 0.75, s = sin(B.rot), q = cos(B.rot); return [X * q - Y * s + B.dx, X * s + Y * q - 0.75 + B.dy, g[2] + B.rot];
}
// 光を かく。front … 体の 前（false は 体の 後ろ）
export function drawSwing(x, G, k, u, X, Y, face, grip, front) {
  const f = FX[moveOf(G.cat, k).fx]; if (!f || u >= 1) return;
  x.save(); x.translate(X, Y); x.scale(face, 1); x.lineCap = x.lineJoin = 'round'; f(x, u, { C: G.C, G, k, front, g: grip, q: save.q }); x.restore();
}

// ───── 形の 道具 ─────
const poly = (x, l) => { x.beginPath(); for (const p of l) x.lineTo(p[0], p[1]); x.fill(); };
// だ円に そった 三日月（tail → head）。half: 1 手前の 半分だけ・-1 向こうの 半分だけ
const BAND = [[1.12, RIM, 0.26, 0.03], [1, 'glow', 0.6], [0.6, 'edge', 0.9], [0.26, 'core', 1]];
function band(x, cx, cy, rx, ry, tilt, tail, head, w, C, al, half = 0, n = 16) {
  if (al <= 0 || abs(head - tail) < 0.02) return;
  if (save.q > 1) n = Math.ceil(n * 0.6);
  w *= min(1, abs(head - tail) / 1.3); // 出はじめの 短い 間は 細く
  const ct = cos(tilt), st = sin(tilt), P = [];
  for (let i = 0; i <= n; i++) { const q = i / n, a = tail + (head - tail) * q; P.push([cos(a), sin(a), sin(PI * min(1, q ** 1.7 * 0.94 + 0.03)) * (0.25 + 0.75 * q)]); }
  const pt = (p, r) => { const a = p[0] * rx * r, b = p[1] * ry * r; return [cx + a * ct - b * st, cy + a * st + b * ct]; };
  for (const [z, c0, o, g = 0] of save.q > 1 ? BAND.slice(1) : BAND) {
    const c = C[c0] || c0;
    x.globalAlpha = al * o; x.fillStyle = c; let run = [];
    const go = () => { if (run.length > 1) poly(x, [...run.map((p) => pt(p, 1 + g * p[2])), ...run.reverse().map((p) => pt(p, 1 - (w / rx) * p[2] * z))]); run = []; };
    for (const p of P) { if (half && p[1] * half < -0.02) go(); else run.push(p); } go();
  }
}
// ふる 三日月: from → to（ど）を t0〜t1 で 通り、尾が 追いついて 消える
function arc(x, u, C, { c = [0.1, -0.82], r = [1.7, 1.5], tilt = 0, from, to, w = 0.6, t0 = 0, t1 = 0.4, end = 0.92, half = 0, n = 16, pow = out }) {
  const v = (u - t0) / (t1 - t0); if (v <= 0) return;
  const e = pow(min(1, v)), tail = cl(v * 0.62 - 0.32) * 0.9, a = from * D, b = (to - from) * D;
  band(x, c[0], c[1], r[0], r[1], tilt, a + b * min(tail, e), a + b * e, w, C, 1 - part(u, t1 + 0.05, end), half, n);
}
// 細い ひと筋（ふくらみ bow の 曲線。両はしが とがる）
function cut(x, x0, y0, x1, y1, bow, w, C, u, al = 1) {
  if (u <= 0 || u >= 1) return;
  const e = out(u * 2.6), s = cl(u * 1.7 - 0.75), dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, n = l < 0.9 ? 4 : save.q > 1 || l < 1.3 ? 6 : 10, A = [], B = [];
  for (let i = 0; i <= n; i++) { const q = s + (e - s) * (i / n), b = sin(PI * q) * bow, h = sin(PI * (i / n) ** 1.3) * w * (1 - u * 0.55); A.push([x0 + dx * q + nx * (b + h), y0 + dy * q + ny * (b + h)]); B.push([x0 + dx * q + nx * (b - h), y0 + dy * q + ny * (b - h), h]); }
  for (const [z, c, o] of [[2.7, RIM, 0.42], [1.9, C.glow, 0.75], [1, C.edge, 1], [0.5, C.core, 1]]) { x.globalAlpha = al * o * min(1, (1 - u) * 2.8); x.fillStyle = c; poly(x, [...A.map((p, i) => [mix((p[0] + B[i][0]) / 2, p[0], z), mix((p[1] + B[i][1]) / 2, p[1], z)]), ...B.map((p, i) => [mix((p[0] + A[i][0]) / 2, p[0], z), mix((p[1] + A[i][1]) / 2, p[1], z)]).reverse()]); }
}
const line = (x, x0, y0, x1, y1, w, c, a) => { if (a <= 0) return; x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
const ring = (x, X, Y, rx, ry, w, c, a, tilt = 0) => { if (a <= 0 || w <= 0) return; x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(X, Y, max(0, rx), max(0, ry), tilt, 0, TAU); x.stroke(); };
const dot = (x, X, Y, r, c, a) => { if (a <= 0 || r <= 0) return; x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
// 打った 所: とがった 星と 輪
function burst(x, X, Y, r, u, C, n = 7, o = 1) {
  if (u <= 0 || u >= 1) return; const e = out(u * 2.2);
  x.globalAlpha = min(1, (1 - u) * 1.8); star(x, X, Y, r * (0.45 + 0.6 * e) * (1 - u * 0.35), 0.3, C.glow, n, 0.42); star(x, X, Y, r * (0.4 + 0.42 * e) * (1 - u * 0.6), 0.62, '#ffffff', n, 0.4);
  if (o) ring(x, X, Y, r * (0.4 + 0.95 * e), r * (0.4 + 0.95 * e), 0.1 * (1 - u) ** 1.5, '#ffffff', (1 - u) ** 1.6);
}
// 放射の 線
function rays(x, X, Y, r0, r1, n, u, c, w = 0.05, a0 = 0, span = TAU) {
  if (u <= 0 || u >= 1 || save.q > 1) return; const e = out(u * 1.8);
  x.globalAlpha = (1 - u) * 0.9; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + (span * i) / n + rnd(i) * 0.25, q = r1 * (0.75 + rnd(i + 9) * 0.45); x.moveTo(X + cos(a) * mix(r0, q * 0.8, e), Y + sin(a) * mix(r0, q * 0.8, e)); x.lineTo(X + cos(a) * mix(r0 * 1.2, q, min(1, e * 1.3)), Y + sin(a) * mix(r0 * 1.2, q, min(1, e * 1.3))); } x.stroke();
}
// 土けむり・石の かけら（床は y = 0）
function dust(x, X, u, n, d, s = 1) {
  if (u <= 0 || u >= 1) return; n = Math.ceil(n / (save.q + 1));
  for (let i = 0; i < n; i++) { const q = n > 1 ? i / (n - 1) - 0.5 : 0, e = out(u); const h = (0.08 + 0.13 * e) * s * (0.7 + rnd(i + 5) * 0.6); dot(x, X + q * 0.8 * s + (q * 1.9 + d * 0.3) * e * s, -h - rnd(i) * 0.26 * e * s, h, i % 2 ? '#e9dcc0' : '#cdb893', (1 - u) * 0.75); }
}
function chips(x, X, u, n, s = 1) {
  if (u <= 0 || u >= 1 || save.q > 1) return; x.globalAlpha = min(1, (1 - u) * 3); x.fillStyle = '#7c6a5a';
  for (let i = 0; i < n; i++) { const q = i / (n - 1) - 0.5, r = (0.05 + rnd(i + 3) * 0.06) * s, X1 = X + q * 2.1 * u * s, Y1 = -(2.3 + rnd(i) * 1.7) * u * s + 3.3 * u * u * s - 0.05; if (Y1 < 0) star(x, X1, Y1, r * 1.5, u * 9 + i, i % 2 ? '#7c6a5a' : '#b9a68c', 2, 0.72); }
}
// 突きの 光: はばの せまい 葉の 形。先が いちばん 明るい
function thrust(x, x0, x1, y0, y1, w, C, u, al = 1) {
  if (u <= 0 || u >= 1) return; const e = out(u * 3), s = cl(u * 1.5 - 0.5) ** 1.5, tx = mix(x0, x1, e), ty = mix(y0, y1, e), bx = mix(x0, x1, s * 0.85), by = mix(y0, y1, s * 0.85), mx = mix(bx, tx, 0.74), my = mix(by, ty, 0.74), W = w * (1 - u * 0.75);
  for (const [z, c, o] of [[1.95, RIM, 0.3], [1.6, C.glow, 0.75], [1, C.edge, 1], [0.5, C.core, 1]]) { x.globalAlpha = al * o * min(1, (1 - u) * 2.6); x.fillStyle = c; poly(x, [[bx, by], [mx, my - W * z], [tx + 0.05 * z, ty], [mx, my + W * z]]); }
  if (save.q < 2) for (const h of [-1, 1]) line(x, mix(bx, tx, 0.35), my + h * W * 2.6, mix(bx, tx, 0.86), my + h * W * 2.1, 0.035, C.edge, al * (1 - u) * 0.8);
}
// 3本の 爪あと
function claws(x, x0, y0, x1, y1, bow, gap, w, C, u) {
  const dx = x1 - x0, dy = y1 - y0, l = hypot(dx, dy) || 1, nx = (-dy / l) * gap, ny = (dx / l) * gap;
  for (let i = -1; i <= 1; i++) { const z = i ? 0.84 : 1, mX = (x0 + x1) / 2, mY = (y0 + y1) / 2; cut(x, mX + (x0 - mX) * z + nx * i, mY + (y0 - mY) * z + ny * i, mX + (x1 - mX) * z + nx * i, mY + (y1 - mY) * z + ny * i, bow, w * z, C, u - (i + 1) * 0.03); }
}
// バットの 残像: 先の 太い 棒の 影を、ふった 所に うすく ならべる ＋ 細い 風の 線
function clubs(x, u, S, c, L, from, to, flat, t1) {
  const v = u / t1, e = out(min(1, v)), al = 1 - part(u, t1, t1 + 0.4); if (al <= 0) return;
  const at = (q) => { const a = (from + (to - from) * q) * D; return [cos(a), sin(a) * flat]; };
  if (v < 1.5) for (let i = 3; i >= 0; i--) { const q = e - i * 0.15; if (q <= 0 || (save.q > 1 && i > 1)) continue; const [p, r] = at(q), l = hypot(p, r) || 1, nx = -r / l, ny = p / l, A = [c[0] + p * L * 0.25, c[1] + r * L * 0.25], B = [c[0] + p * L * 0.92, c[1] + r * L * 0.92]; x.globalAlpha = al * [0.62, 0.4, 0.24, 0.12][i]; x.fillStyle = i ? '#fff3d4' : '#ffffff'; x.beginPath(); x.moveTo(A[0] + nx * 0.05, A[1] + ny * 0.05); x.lineTo(B[0] + nx * 0.17, B[1] + ny * 0.17); x.quadraticCurveTo(c[0] + p * L * 1.06, c[1] + r * L * 1.06, B[0] - nx * 0.17, B[1] - ny * 0.17); x.lineTo(A[0] - nx * 0.05, A[1] - ny * 0.05); x.fill(); }
  const s = cl(v * 0.7 - 0.35); x.strokeStyle = '#ffffff';
  for (const [r, w, o] of save.q > 1 ? [[1, 0.06, 0.9]] : [[1.02, 0.075, 0.95], [0.84, 0.045, 0.7], [0.66, 0.035, 0.5]]) { x.globalAlpha = al * o; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 12; i++) { const [p, q] = at(mix(s, e, i / 12)); x.lineTo(c[0] + p * L * r, c[1] + q * L * r); } x.stroke(); }
}

// ───── 鞭 ─────
// ひもは 手から はじまる 1本の 曲線。手もとから 先へ「曲がり」が 走り、通った 所は まえを、まだの 所は 後ろを 向いて いる。先まで 走りきった 時に はじける
//   th(s) … 手もとからの 割合 s（0〜1）の 所の 向き（ラジアン）
function rope(h, L, th, n = 18, sy = 1) {
  const P = [[h[0], h[1]]]; let X = h[0], Y = h[1]; for (let i = 0; i < n; i++) { const a = th((i + 0.5) / n); X += (cos(a) * L) / n; Y += (sin(a) * L * sy) / n; P.push([X, min(-0.03, Y)]); } return P;
}
// ひもを かく: 手もとは 太く、先は 糸の ように 細く
function ropeDraw(x, P, S, al) {
  const R = S.G.rope || { c: '#a5713c' }, n = P.length - 1, side = (w, e) => { const A = [], B = []; for (let i = 0; i <= n; i++) { const a = P[max(0, i - 1)], b = P[min(n, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (-(b[1] - a[1]) / l) * (mix(w, 0.022, (i / n) ** 0.8) + e), ny = ((b[0] - a[0]) / l) * (mix(w, 0.022, (i / n) ** 0.8) + e); A.push([P[i][0] + nx, P[i][1] + ny]); B.push([P[i][0] - nx, P[i][1] - ny]); } return [...A, ...B.reverse()]; };
  x.globalAlpha = al; x.fillStyle = INK; poly(x, side(0.07, 0.03)); x.fillStyle = R.c; poly(x, side(0.07, 0));
  if (S.q > 1) return;
  if (R.chain) { x.strokeStyle = INK; x.lineWidth = 0.035; x.beginPath(); for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = 0.075 * (1 - i / n) + 0.02, nx = (-(b[1] - a[1]) / l) * w, ny = ((b[0] - a[0]) / l) * w; x.moveTo(P[i][0] + nx, P[i][1] + ny); x.lineTo(P[i][0] - nx, P[i][1] - ny); } x.stroke(); } else if (R.thorn) { x.strokeStyle = '#e9f7c0'; x.lineWidth = 0.035; x.beginPath(); for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i + 1], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, d = i % 2 ? 0.13 : -0.13; x.moveTo(P[i][0], P[i][1]); x.lineTo(P[i][0] - ((b[1] - a[1]) / l) * d, P[i][1] + ((b[0] - a[0]) / l) * d); } x.stroke(); }
  x.globalAlpha = al * 0.75; x.strokeStyle = '#fff4dc'; x.lineWidth = 0.025; x.beginPath(); for (let i = 0; i < n * 0.8; i++) x.lineTo(P[i][0], P[i][1] - 0.025); x.stroke();
}
// 柄（手に にぎる ところ）
function handle(x, h, a, al) { const p = (d) => [h[0] + cos(a) * d, h[1] + sin(a) * d], A = p(-0.17), B = p(0.17); line(x, A[0], A[1], B[0], B[1], 0.17, INK, al); line(x, A[0], A[1], B[0], B[1], 0.1, '#5a3442', al); dot(x, A[0], A[1], 0.075, '#e6ae3c', al); }
// 先が 通った あと
function tipTrail(x, l, C, al) {
  if (al <= 0 || l.length < 3) return; const n = l.length - 1;
  for (const [w, c, o] of [[0.13, C.glow, 0.45], [0.055, '#ffffff', 0.9]]) { x.globalAlpha = al * o; x.fillStyle = c; const A = [], B = []; for (let i = 0; i <= n; i++) { const a = l[max(0, i - 1)], b = l[min(n, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w * (1 - i / n) ** 0.7 * min(1, 0.15 + (i / n) * 3.2); A.push([l[i][0] - ((b[1] - a[1]) / d) * h, l[i][1] + ((b[0] - a[0]) / d) * h]); B.push([l[i][0] + ((b[1] - a[1]) / d) * h, l[i][1] - ((b[0] - a[0]) / d) * h]); } poly(x, [...A, ...B.reverse()]); }
}
// ピシッ
function crack(x, p, r, u, C) {
  if (u <= 0 || u >= 1) return; const e = out(u * 2);
  x.globalAlpha = min(1, (1 - u) * 2); star(x, p[0], p[1], r * (0.6 + 0.6 * e) * (1 - u * 0.5), 0.2, C.glow, 4, 0.2); star(x, p[0], p[1], r * (0.5 + 0.35 * e) * (1 - u * 0.7), 0.2 + PI / 4, '#ffffff', 4, 0.26);
  if (r > 0.6) ring(x, p[0], p[1], r * 0.95 * e, r * 0.95 * e, 0.07 * (1 - u), '#ffffff', 1 - u); rays(x, p[0], p[1], r * 0.5, r * 1.6, 6, u, '#fffbe0', 0.05, 0.4);
}
// a0 … ふる 前の 向き、a1 … のびた 向き（ど。a0 から a1 へ 回る 方が 曲がりの 向き）、tc … はじける 時、sag … のびた 後の たるみ、bow … のびた 時の そり、droop … ふる 前の たれ
function lash(x, u, S, { a0, a1, t0 = 0, tc = 0.32, L = 2.5, sag = 1, r = 0.42, bow = 0.42, droop = 0.9 }) {
  const h = S.g, A0 = a0 * D, A1 = a1 * D, W = 0.34;
  const shape = (t) => {
    const w = part(t, t0, tc) ** 1.25 * (1 + W * 1.4), v = part(t, tc, 1), z = L * (1 - 0.5 * ease((v - 0.25) / 0.75));
    return rope(h, z, (s) => { const m = ease((w - s) / W), b = A0 + sin(s * 6 + t * 9) * 0.3 - s * droop * (1 - w * 0.6); return mix(b, A1 + (s * 2 - 1) * bow, m) + (v > 0 ? sin(s * 8.5 - v * 13) * 1.15 * s * min(1, v * 4) * (1 - v * 0.35) + v * v * s * 1.5 * sag : sin(s * 9 - t * 40) * 0.12 * m); });
  };
  const P = shape(u), tip = P[P.length - 1], al = 1 - part(u, 0.86, 1);
  if (S.q < 2 && u > t0) { const l = []; for (let i = 0; i < 12; i++) { const t = min(u, tc) - i * 0.013; if (t < t0) break; const q = shape(t); l.push(q[q.length - 1]); } tipTrail(x, l, S.C, 1 - part(u, tc + 0.02, tc + 0.24)); }
  ropeDraw(x, P, S, al); handle(x, h, S.g[2], al);
  if (u > tc) { const q = shape(tc + 0.001); crack(x, q[q.length - 1], r, part(u, tc, tc + (r > 0.5 ? 0.42 : 0.32)), S.C); }
  return tip;
}

// ───── 光の 形 ─────
const HEAVY = (t) => cl(t) ** 1.7; // 斧: はじめは おそく、最後に 重く 落ちる
const FX = {
  // 剣
  kesa(x, u, S) { if (S.front) arc(x, u, S.C, { from: -132, to: 36, r: [1.8, 1.42], tilt: 0.1, w: 0.62, t1: 0.36 }); },
  kiriage(x, u, S) { if (!S.front) return; arc(x, u, S.C, { from: 106, to: -98, c: [0.02, -1.0], r: [1.66, 1.02], tilt: -0.22, w: 0.46, t1: 0.36 }); arc(x, u, S.C, { from: 90, to: -84, c: [0.02, -1.0], r: [1.2, 0.72], tilt: -0.2, w: 0.13, t0: 0.05, t1: 0.42 }); if (S.q < 2) for (let i = 0; i < 4; i++) { const v = part(u, 0.16 + i * 0.05, 0.8); dot(x, 0.75 + i * 0.27, -0.5 - v * (1.1 + rnd(i) * 0.5), 0.05 * (1 - v), S.C.edge, v > 0 ? 1 - v : 0); } },
  nagi(x, u, S) { if (!S.front) return; arc(x, u, S.C, { from: 178, to: -14, c: [0.05, -0.78], r: [1.9, 0.56], tilt: -0.05, w: 1.0, t1: 0.36, n: 20 }); cut(x, 0.5, -0.8, 1.98, -0.86, 0, 0.06, S.C, part(u, 0.2, 0.75)); },
  kaiten(x, u, S) { const h = S.front ? 1 : -1; arc(x, u, S.C, { from: 20, to: -385, c: [0.08, -0.78], r: [1.82, 0.5], tilt: -0.1, w: 0.75, t1: 0.52, end: 0.95, half: h, n: 34 }); if (S.q < 2) arc(x, u, S.C, { from: 60, to: -330, c: [0.08, -1.12], r: [1.2, 0.32], tilt: -0.1, w: 0.16, t0: 0.08, t1: 0.58, end: 0.95, half: h, n: 26 }); },
  daijodan(x, u, S) {
    if (!S.front) return; arc(x, u, S.C, { from: -218, to: 62, c: [0.2, -0.95], r: [1.72, 1.5], tilt: 0.1, w: 1.1, t0: 0.08, t1: 0.36, end: 0.95, n: 22 });
    cut(x, 1.5, -2.55, 1.62, 0.02, -0.1, 0.12, S.C, part(u, 0.27, 0.88)); const v = part(u, 0.3, 0.9); burst(x, 1.55, -0.14, 0.7, v, S.C, 5, 0); rays(x, 1.55, -0.1, 0.3, 1.25, 7, v, S.C.edge, 0.06, -PI + 0.15, PI - 0.1); dust(x, 1.45, v, 4, 0, 0.7);
  },
  // 斧
  axeDown(x, u, S) { if (!S.front) return; arc(x, u, S.C, { from: -150, to: 32, c: [0.1, -0.85], r: [1.76, 1.5], w: 1.15, t1: 0.4, pow: HEAVY, end: 0.98 }); const v = part(u, 0.36, 1); dust(x, 1.35, v, 7, 0.4); chips(x, 1.35, v, 5, 0.6); },
  axeSide(x, u, S) { if (!S.front) return; arc(x, u, S.C, { from: 184, to: -8, c: [0.05, -0.72], r: [1.88, 0.68], tilt: -0.06, w: 1.5, t1: 0.42, pow: HEAVY, end: 0.98, n: 20 }); },
  axeUp(x, u, S) { if (!S.front) return; const v = part(u, 0.12, 0.95); dust(x, 0.75, v, 6, 1); chips(x, 0.95, v, 6, 0.95); arc(x, u, S.C, { from: 122, to: -84, c: [0.05, -0.98], r: [1.72, 1.02], tilt: -0.14, w: 1.05, t1: 0.42, pow: HEAVY, end: 0.98 }); },
  axeSpin(x, u, S) { arc(x, u, S.C, { from: 30, to: -350, c: [0.06, -0.7], r: [1.86, 0.55], tilt: -0.04, w: 1.3, t1: 0.56, end: 0.98, half: S.front ? 1 : -1, n: 32, pow: (t) => t }); if (!S.front) dust(x, 0.1, part(u, 0.12, 0.95), 7, 0, 1.25); },
  axeQuake(x, u, S) {
    const v = part(u, 0.33, 1);
    if (!S.front) return; arc(x, u, S.C, { from: -205, to: 42, c: [0.2, -0.95], r: [1.72, 1.5], w: 1.45, t0: 0.06, t1: 0.36, pow: HEAVY, end: 0.8, n: 22 });
    if (v > 0 && v < 1) { // 地面が 割れる
      const e = out(v * 2.4), a = min(1, (1 - v) * 2.2); for (const [w, c] of [[0.17, '#2a1a14'], [0.07, S.C.glow]]) { x.globalAlpha = a; x.strokeStyle = c; x.lineWidth = w * (1 - v * 0.5); x.beginPath(); for (const [d, l] of [[-1, 0.85], [1, 1]]) { x.moveTo(1.4, 0); for (let i = 1; i <= 5; i++) { const q = i / 5; if (q > e) break; x.lineTo(1.4 + d * q * l * 1.05, i % 2 ? -0.09 : 0.03); } } for (const [X, h] of [[1.12, 0.55], [1.72, 0.7]]) { x.moveTo(X, 0); x.lineTo(X + 0.1, -h * 0.5 * e); x.lineTo(X + (X < 1.4 ? -0.08 : 0.2), -h * e); } x.stroke(); }
      burst(x, 1.4, -0.2, 0.75, v * 1.2, S.C, 6, 0); ring(x, 1.4, -0.02, 1.25 * e, 0.24 * e, 0.12 * (1 - v), '#ffe9c4', 1 - v);
    }
    dust(x, 1.4, v, 9, 0, 1.35); chips(x, 1.4, v, 8, 1.15);
  },
  // バット
  batDown(x, u, S) { if (!S.front) return; clubs(x, u, S, [0.15, -0.85], 1.6, -150, 32, 1, 0.3); const v = part(u, 0.2, 0.85); burst(x, 1.42, -0.32, 0.42, v, S.C); ring(x, 1.4, -0.03, 0.9 * out(v * 2), 0.16 * out(v * 2), 0.09 * (1 - v), '#ffffff', v > 0 ? 1 - v : 0); },
  batSide(x, u, S) { if (!S.front) return; clubs(x, u, S, [0.1, -0.85], 1.75, 186, -4, 0.3, 0.32); const v = part(u, 0.2, 0.85); burst(x, 1.6, -0.88, 0.44, v, S.C); rays(x, 1.6, -0.88, 0.4, 1.0, 6, v, '#ffffff', 0.05, -0.9, 1.8); },
  batUp(x, u, S) { if (!S.front) return; clubs(x, u, S, [0.05, -1.02], 1.5, 122, -62, 0.78, 0.32); const v = part(u, 0.2, 0.85); burst(x, 1.0, -1.72, 0.44, v, S.C); rays(x, 1.0, -1.72, 0.4, 0.95, 6, v, '#ffffff', 0.05, -PI + 0.5, PI - 1); },
  batSpin(x, u, S) { const v = u / 0.46, e = out(min(1, v)), al = 1 - part(u, 0.46, 0.9), h = S.front ? 1 : -1; for (const [r, w, o] of [[1.75, 0.3, 0.9], [1.4, 0.14, 0.7]]) band(x, 0.08, -0.85, r, r * 0.28, -0.04, (150 - 330 * cl(v * 0.8 - 0.45)) * D, (150 - 510 * e) * D, w, { glow: S.C.glow, edge: '#ffffff', core: '#ffffff' }, al * o * 0.8, h, 28); if (S.front) { clubs(x, part(u, 0.22, 1), S, [0.08, -0.85], 1.7, 170, -4, 0.28, 0.24); burst(x, 1.6, -0.85, 0.5, part(u, 0.34, 0.95), S.C, 8); } },
  batFull(x, u, S) {
    if (!S.front) return; clubs(x, u, S, [0.15, -0.98], 1.9, 196, -72, 0.5, 0.36); const v = part(u, 0.2, 0.95), e = out(v * 2);
    burst(x, 1.6, -0.95, 0.82, v, S.C, 9, 0); rays(x, 1.6, -0.95, 0.75, 1.75, 11, v, '#ffffff', 0.07); ring(x, 1.6, -0.95, 0.5 * e, 1.45 * e, 0.12 * (1 - v), S.C.edge, v > 0 ? 1 - v : 0);
    if (v > 0 && v < 1) { const q = out(v * 1.3), X = 1.6 + q * 2.6, Y = -0.95 - q * 1.5; x.globalAlpha = 1 - v; x.fillStyle = S.C.edge; poly(x, [[mix(1.6, X, 0.35), mix(-0.95, Y, 0.35)], [X - 0.05, Y - 0.1], [X + 0.12, Y - 0.04], [X + 0.05, Y + 0.1]]); star(x, X, Y, 0.24 * (1 - v * 0.4), v * 6, '#ffffff', 4, 0.3); } // とんで 行く 光
  },
  // 槍
  poke(x, u, S) { if (!S.front) return; const y = S.g[1]; thrust(x, 0.55, 2.98, y, -0.78, 0.2, S.C, u); const v = part(u, 0.14, 0.75); ring(x, 2.3, -0.78, 0.08 + 0.07 * v, 0.16 + 0.4 * out(v * 1.6), 0.09 * (1 - v), S.C.edge, v > 0 ? 1 - v : 0); },
  pokeLow(x, u, S) { if (!S.front) return; dust(x, 1.3, part(u, 0.06, 0.9), 7, 0.6, 1.0); thrust(x, 0.5, 2.98, S.g[1] + 0.04, -0.22, 0.19, S.C, u); chips(x, 2.3, part(u, 0.12, 0.8), 5, 0.6); },
  shaft(x, u, S) { if (!S.front) return; const C = { glow: S.C.glow, edge: '#ffe9bd', core: '#ffffff' }; for (const [r, w, d] of [[2.8, 1.5, 0], [2.0, 0.55, 0.04]]) if (d < 0.05 || S.q < 2) arc(x, u, C, { from: 172, to: -40, c: [0.05, -0.86], r: [r, r * 0.27], tilt: -0.05, w, t0: d, t1: 0.38 + d, n: 20 }); },
  pokes(x, u, S) { if (!S.front) return; [[-1.2, 0], [-0.3, 0.08], [-0.92, 0.17], [-0.55, 0.27], [-0.74, 0.42]].forEach(([y, t], i) => { if (S.q > 1 && i === 3) return; thrust(x, 0.7, 2.66 + (i % 2) * 0.16 + (i === 4) * 0.14, mix(-0.74, y, 0.55), y, i === 4 ? 0.17 : 0.125, S.C, part(u, t, t + 0.56), 0.95); const v = part(u, t + 0.06, t + 0.34); if (v > 0 && v < 1) { x.globalAlpha = 1 - v; star(x, 2.72, y, 0.2 * (1 - v * 0.6), i, '#ffffff', 4, 0.24); } }); },
  pokeBig(x, u, S) {
    if (!S.front) return; const v = part(u, 0.04, 0.95); thrust(x, 0.1, 3.05, S.g[1], -0.72, 0.3, S.C, v);
    if (S.q < 2) [1.35, 2.0, 2.6].forEach((X, i) => { const w = part(u, 0.1 + i * 0.05, 0.6 + i * 0.08), e = out(w * 1.5); ring(x, X + w * 0.15, -0.72, 0.14 * e, (0.62 - i * 0.13) * e, 0.075 * (1 - w), i ? S.C.edge : S.C.glow, w > 0 ? 1 - w : 0); });
    burst(x, 2.85, -0.72, 0.5, part(u, 0.2, 0.85), S.C, 4, 0); if (S.q < 2) for (let i = 0; i < 4; i++) line(x, -0.9 + rnd(i) * 0.4, -0.3 - i * 0.32, -0.1 + rnd(i) * 0.5, -0.3 - i * 0.32, 0.045, '#ffffff', (1 - part(u, 0.1, 0.6)) * 0.7); dust(x, 0.1, v, 5, -1.2, 0.9);
  },
  // 鞭
  whipDown(x, u, S) { if (S.front) lash(x, u, S, { a0: -158, a1: 3, tc: 0.32, L: 2.62 }); },
  whipUp(x, u, S) { if (S.front) lash(x, u, S, { a0: 186, a1: -4, tc: 0.32, L: 2.62, sag: 0.8, bow: -0.4, droop: 0.5 }); },
  whipRound(x, u, S) { // よこに なぐ 大きな 輪: 体の まわりを、先が おくれて 回る
    const h = S.g, tc = 0.42, v = part(u, tc, 1), f = (t) => { const e = out(part(t, 0, tc)) ** 1.15, p = mix(196, -34, e) * D, lag = (1 - e) * 1.7 + 0.62, R = 2.5 * (0.72 + 0.28 * e) * (1 - 0.45 * ease((v - 0.2) / 0.8)); const n = 18, P = []; for (let i = 0; i <= n; i++) { const s = i / n, a = p + lag * s + (v > 0 ? sin(s * 8 - v * 12) * 0.16 * s : 0); P.push([h[0] + cos(a) * R * s, min(-0.03, h[1] - 0.04 + sin(a) * R * s * 0.24 + (v > 0 ? sin(s * 9 - v * 12) * 0.13 * s * min(1, v * 4) + v * v * s * 0.35 : 0))]); } return P; };
    if (!S.front) return; const P = f(u), al = 1 - part(u, 0.86, 1); if (S.q < 2) { const l = []; for (let i = 0; i < 12; i++) { const t = min(u, tc) - i * 0.018; if (t < 0) break; const q = f(t); l.push(q[q.length - 1]); } tipTrail(x, l, S.C, 1 - part(u, tc, tc + 0.26)); }
    ropeDraw(x, P, S, al); handle(x, h, S.g[2], al); if (u > tc) { { const q = f(tc); crack(x, q[q.length - 1], 0.42, part(u, tc, tc + 0.32), S.C); } }
  },
  whipLasso(x, u, S) { // 頭の 上で 輪を まわして から 打つ
    const T = 0.34; if (u >= T) { if (S.front) lash(x, u, S, { a0: -150, a1: 3, t0: T - 0.02, tc: 0.56, L: 2.55, r: 0.48 }); return; }
    const h = S.g, w = 40 * D - u * 26, cy = h[1] - 0.42, R = 0.98, back = !S.front, n = 24, P = [];
    for (let i = 0; i <= n; i++) { const s = i / n; if (s < 0.2) { const q = s / 0.2; P.push([mix(h[0], h[0] + cos(w) * R * 0.86, q ** 1.4), mix(h[1], cy + sin(w) * R * 0.22, q ** 0.7)]); } else { const a = w + ((s - 0.2) / 0.8) * 5.1, r = R * (0.86 + 0.26 * ((s - 0.2) / 0.8)); P.push([h[0] + cos(a) * r, cy + sin(a) * r * 0.26]); } }
    if (back) { ropeDraw(x, P, S, 1); return; }
    handle(x, h, -PI / 2, 1); const F = P.filter((p, i) => i / n < 0.2 || p[1] > cy + 0.02); ropeDraw(x, F.slice(0, Math.ceil(n * 0.2) + 1), S, 1); if (S.q < 2) band(x, h[0], cy, 1.2, 0.32, 0, w + 4.4, w + 5.6, 0.12, S.C, 0.9);
  },
  whipLong(x, u, S) { if (!S.front) return; lash(x, u, S, { a0: -112, a1: 1, t0: 0.08, tc: 0.38, L: 2.8, r: 0.85, sag: 0.7, bow: 0.55, droop: 1.5 }); const v = part(u, 0.38, 0.9); if (v > 0) { const e = out(v * 1.8), X = S.g[0] + 2.6, Y = S.g[1] + 0.02; ring(x, X, Y, 1.15 * e, 1.15 * e, 0.09 * (1 - v), S.C.glow, 1 - v); ring(x, X, -0.03, 1.0 * e, 0.15 * e, 0.08 * (1 - v), '#ffffff', (1 - v) * 0.8); } },
  // 爪
  clawR(x, u, S) { if (S.front) claws(x, 0.42, -1.5, 1.24, -0.12, -0.2, 0.27, 0.06, S.C, part(u, 0.02, 0.98)); },
  clawL(x, u, S) { if (S.front) claws(x, 1.42, -1.5, 0.55, -0.12, 0.2, 0.27, 0.06, S.C, part(u, 0.02, 0.98)); },
  clawX(x, u, S) { if (!S.front) return; claws(x, 0.36, -1.44, 1.42, -0.2, -0.14, 0.23, 0.055, S.C, part(u, 0.0, 0.94)); claws(x, 1.42, -1.44, 0.36, -0.2, 0.14, 0.23, 0.055, S.C, part(u, 0.1, 1)); const v = part(u, 0.3, 0.8); if (v > 0 && v < 1) { x.globalAlpha = 1 - v; star(x, 0.9, -0.82, 0.42 * (1 - v * 0.5), 0, '#ffffff', 4, 0.2); } },
  clawMany(x, u, S) { if (!S.front) return; [[0.95, -1.15, 1], [0.8, -0.5, -1], [1.2, -0.75, 1], [0.7, -0.95, -1], [1.1, -0.35, 1]].forEach(([X, Y, d], i) => { if (S.q > 1 && i > 2) return; claws(x, X - 0.36 * d, Y - 0.4, X + 0.36 * d, Y + 0.34, -0.1 * d, 0.16, 0.04, S.C, part(u, i * 0.13, i * 0.13 + 0.46)); }); },
  clawDive(x, u, S) { if (!S.front) return; const v = part(u, 0.06, 0.92); claws(x, -0.15, -1.62, 1.6, -0.62, -0.24, 0.24, 0.075, S.C, v); claws(x, -0.15, 0.0, 1.6, -0.92, 0.24, 0.22, 0.075, S.C, v - 0.05); burst(x, 1.42, -0.78, 0.5, part(u, 0.24, 0.85), S.C, 6, 0); if (S.q < 2) for (let i = 0; i < 4; i++) line(x, -1.1 + rnd(i) * 0.3, -0.25 - i * 0.34, -0.35 + rnd(i) * 0.4, -0.25 - i * 0.34, 0.045, '#ffffff', (1 - part(u, 0.08, 0.6)) * 0.7); },
  // 短剣
  thinDown(x, u, S) { if (S.front) cut(x, 0.25, -1.5, 1.38, -0.12, -0.42, 0.075, S.C, part(u, 0, 0.92)); },
  thinUp(x, u, S) { if (S.front) cut(x, 0.35, -0.08, 1.32, -1.5, 0.42, 0.075, S.C, part(u, 0, 0.92)); },
  thinX(x, u, S) { if (!S.front) return; cut(x, 0.3, -1.3, 1.46, -0.35, -0.06, 0.05, S.C, part(u, 0, 0.88)); cut(x, 0.3, -0.35, 1.46, -1.3, 0.06, 0.05, S.C, part(u, 0.12, 1)); const v = part(u, 0.26, 0.74); if (v > 0 && v < 1) { x.globalAlpha = 1 - v; star(x, 0.88, -0.83, 0.34 * (1 - v * 0.5), PI / 4, '#ffffff', 4, 0.14); } },
  thinSpin(x, u, S) { const h = S.front ? 1 : -1; arc(x, u, S.C, { from: 20, to: -340, c: [0.05, -0.55], r: [1.42, 0.36], tilt: 0.1, w: 0.3, t1: 0.5, half: h, n: 30 }); arc(x, u, S.C, { from: 200, to: -160, c: [0.05, -0.98], r: [1.36, 0.34], tilt: -0.12, w: 0.26, t0: 0.08, t1: 0.6, end: 0.98, half: h, n: 30 }); },
  // かけぬけ: 光は 前だけ。後ろは 短く うすい 風の 線（後ろを 突いた ように 見えない）
  thinPass(x, u, S) { if (!S.front) return; cut(x, 0.45, -0.64, 1.95, -0.62, 0, 0.09, S.C, part(u, 0.02, 0.95)); if (S.q < 2) { cut(x, 0.75, -0.94, 1.6, -0.9, 0, 0.025, S.C, part(u, 0.08, 0.75)); cut(x, 0.55, -0.34, 1.6, -0.36, 0, 0.025, S.C, part(u, 0.12, 0.8)); const e = part(u, 0.04, 0.5); for (const [Y, l] of [[-1.0, 0.4], [-0.72, 0.55], [-0.4, 0.45]]) line(x, -0.2 - l * (1 - e * 0.5), Y, -0.2, Y, 0.03, '#ffffff', 0.38 * (1 - e)); } for (const [X, Y, t] of [[1.0, -0.64, 0.3], [1.65, -0.62, 0.4]]) { const v = part(u, t, t + 0.42); if (v > 0 && v < 1) { x.globalAlpha = 1 - v; star(x, X, Y, 0.36 * sin(PI * min(1, v * 1.4 + 0.2)), 0, '#ffffff', 4, 0.12); } } },
  // こぶし（素手）
  punch(x, u, S) { if (S.front) fist(x, u, S, 0.55, 1.4, -0.78, 0.45); },
  punchL(x, u, S) { if (S.front) fist(x, u, S, 0.5, 1.36, -1.0, 0.45); },
  punch2(x, u, S) { if (!S.front) return; fist(x, u, S, 0.45, 1.36, -0.6, 0.42); fist(x, part(u, 0.12, 1), S, 0.45, 1.36, -1.1, 0.42); },
  punchMany(x, u, S) { if (S.front) [[-1.1, 1.3], [-0.55, 1.4], [-0.9, 1.15], [-0.7, 1.42]].forEach(([y, X], i) => fist(x, part(u, i * 0.16, i * 0.16 + 0.5), S, 0.6, X, y, 0.3)); },
  punchBig(x, u, S) { if (S.front) { fist(x, u, S, -0.3, 1.5, -0.85, 0.85); rays(x, 1.5, -0.85, 0.5, 1.3, 9, part(u, 0.14, 0.9), '#ffffff', 0.06); } },
  // 杖
  cast(x, u, S) { if (!S.front) return; const a = S.g[2], X = S.g[0] + cos(a) * 0.62, Y = S.g[1] + sin(a) * 0.62, v = part(u, 0.05, S.k === 4 ? 0.35 : 0.55), e = out(v * 1.6); if (v <= 0 || v >= 1) return; dot(x, X, Y, 0.3 * (1 - v), S.C.glow, 0.5); dot(x, X, Y, 0.16 * (1 - v), '#ffffff', 0.95); ring(x, X, Y, 0.45 * e, 0.45 * e, 0.06 * (1 - v), S.C.edge, 1 - v); },
  castBig(x, u, S) { if (!S.front) return; const v = part(u, 0.08, 0.9), e = out(v * 2.2), X = 0.95, Y = -0.85, a = (1 - v) * (v > 0); ring(x, X, Y, 0.24 * e, 0.8 * e, 0.07, S.C.glow, a); ring(x, X, Y, 0.17 * e, 0.58 * e, 0.045, '#ffffff', a); if (S.q < 2 && a > 0) { x.globalAlpha = a; x.strokeStyle = S.C.edge; x.lineWidth = 0.045; for (const d of [0, PI]) { x.beginPath(); for (let i = 0; i <= 3; i++) { const q = d + (i / 3) * TAU + u * 3; x.lineTo(X + cos(q) * 0.21 * e, Y + sin(q) * 0.7 * e); } x.stroke(); } } dot(x, X, Y, 0.34 * (1 - v), '#ffffff', a); },
  // 投げる
  toss(x, u, S) { if (!S.front) return; const v = part(u, 0.06, 0.5), b = S.k >= 5; if (v <= 0 || v >= 1) return; const y = S.g[1]; band(x, S.g[0] - 0.3, y + 0.1, b ? 1.0 : 0.72, b ? 0.95 : 0.6, 0, (S.k === 3 ? 100 : -120) * D, (S.k === 3 ? 100 - 150 * out(v * 2) : -120 + 150 * out(v * 2)) * D, 0.1, S.C, (1 - v) * 0.85); },
  // 扇
  waft(x, u, S) { if (!S.front) return; const s = S.k === 2 ? -1 : 1, v = part(u, 0.05, S.k === 4 ? 0.36 : 0.75); air(x, S.g[0] + 0.05, S.g[1] - 0.05, 0.75, v, s, S.C); if (S.q < 2) air(x, S.g[0], S.g[1], 0.5, v - 0.08, s, S.C); },
  waftBig(x, u, S) { const h = S.front ? 1 : -1; arc(x, u, S.C, { from: 40, to: -420, c: [0.05, -0.5], r: [0.85, 0.22], w: 0.2, t1: 0.6, end: 0.98, half: h, n: 26 }); arc(x, u, S.C, { from: 200, to: -300, c: [0.05, -1.0], r: [1.1, 0.28], w: 0.22, t0: 0.05, t1: 0.65, end: 0.98, half: h, n: 26 }); if (S.q < 2) arc(x, u, S.C, { from: 100, to: -380, c: [0.05, -1.5], r: [1.3, 0.32], w: 0.18, t0: 0.1, t1: 0.7, end: 0.98, half: h, n: 26 }); },
};
function fist(x, u, S, x0, X, Y, r) { if (u <= 0 || u >= 1) return; const e = out(u * 3); for (let i = -1; i <= 1; i++) line(x, mix(x0, X, cl(u * 1.6 - 0.3)), Y + i * 0.17, mix(x0, X - 0.15 - abs(i) * 0.12, e), Y + i * 0.13, 0.09 - abs(i) * 0.03, i ? S.C.glow : '#ffffff', (1 - u) * 0.9); const v = part(u, 0.1, 0.9), q = out(v * 2); burst(x, X, Y, r, v, S.C, 6, 0); if (v > 0) ring(x, X + 0.05, Y, r * 0.4 * q, r * 1.25 * q, 0.08 * (1 - v), '#ffffff', 1 - v); }
// あおいだ 風の すじ
function air(x, X, Y, r, v, s, C) { if (v <= 0 || v >= 1) return; band(x, X, Y, r * (1 + v * 0.5), r * (1 + v * 0.5), 0, -78 * s * D, (-78 + 156 * out(v * 2)) * s * D, 0.13, C, (1 - v) * 0.9); }

// ───── とぶ 物 ─────
// 風の 刃: 前が まるい 三日月。後ろに 風の すじ
function crescent(x, X, Y, r, tilt, C, al) {
  const ct = cos(tilt), st = sin(tilt), n = save.q > 1 ? 6 : 10, cx = X - r * 0.7 * ct, cy = Y - r * 0.7 * st, pt = (a, q) => { const p = cos(a) * q, w = sin(a) * q; return [cx + p * ct - w * st, cy + p * st + w * ct]; };
  for (const [z, c, o] of [[1.6, RIM, 0.34], [1.25, C.glow, 0.75], [0.8, C.edge, 0.95], [0.4, C.core, 1]]) { x.globalAlpha = al * o; x.fillStyle = c; const A = [], B = []; for (let i = 0; i <= n; i++) { const a = (i / n) * 2.7 - 1.35, h = r * 0.42 * z * cos(a * 1.16); A.push(pt(a, r + r * 0.05 * z)); B.push(pt(a, r - max(0, h))); } poly(x, [...A, ...B.reverse()]); }
  if (save.q < 2) for (const h of [-0.5, 0.45]) { const a = pt(h * 1.1, r * 0.72); line(x, a[0], a[1], a[0] - r * 0.8, a[1], 0.035, C.edge, al * 0.7); }
}
// q … 投げた 物 { k 何回目, d 向き, t いつ }、(X, Y) … 今 いる 所（当たりの まん中）、ms … 出てから
export function drawShot(x, G, q, X, Y, ms, cv = null) {
  const C = G.C, k = q.k || 1, life = ARMS.shot.fly.life, p = cl(ms / life), al = min(1, (1 - p) * 5, 0.35 + ms / 60), t = ms / 1000, low = save.q > 1;
  x.save(); x.translate(X, Y); x.scale(q.d, 1); x.lineCap = 'round';
  const orb = (a, b, r, o = 1) => { dot(x, a, b, r * 1.7, C.glow, al * 0.3 * o); dot(x, a, b, r, C.glow, al * 0.85 * o); dot(x, a, b, r * 0.62, C.edge, al * o); dot(x, a - r * 0.15, b - r * 0.18, r * 0.3, '#ffffff', al * o); };
  const tail = (L, w, y = 0) => { L = min(L, ms * 0.0125); for (const [z, c, o] of [[1, C.glow, 0.4], [0.5, C.edge, 0.8]]) { x.globalAlpha = al * o; x.fillStyle = c; poly(x, [[0, y - w * z], [-L * (0.6 + 0.4 * z), y], [0, y + w * z]]); } };
  if (G.cat === 'fan') {
    if (k === 1) { crescent(x, 0, 0, 0.62, 0, C, al); crescent(x, -0.28, 0, 0.42, 0, C, al * 0.55); } else if (k === 2) { crescent(x, 0.05, -0.02, 0.6, -0.65, C, al); if (!low) crescent(x, -0.32, 0.18, 0.4, -0.65, C, al * 0.55); } else if (k === 3) { crescent(x, 0, -0.12, 0.52, 0.55, C, al); crescent(x, 0, 0.12, 0.52, -0.55, C, al); } else if (k === 4) for (let i = 0; i < 3; i++) crescent(x, 0.25 - i * 0.36, sin(t * 26 + i * 2.1) * 0.17, 0.4, sin(t * 26 + i * 2.1) * 0.4, C, al * (1 - i * 0.2));
    else { // つむじ風
      const n = low ? 4 : 6; x.globalAlpha = al * 0.3; x.fillStyle = RIM; poly(x, [[-0.2, 0.7], [-0.74, -0.85], [0.74, -0.85], [0.2, 0.7]]); for (let i = 0; i < n; i++) { const h = i / (n - 1), r = 0.2 + h * 0.52, a = t * 24 + i * 1.3; band(x, sin(t * 14 + i) * 0.06, 0.62 - h * 1.45, r, r * 0.34, 0.06, a, a + 4.8, r * 0.95, C, al, 0, 14); }
      if (!low) for (let i = 0; i < 3; i++) { const a = t * 19 + i * 2.1, h = (t * 2.2 + i / 3) % 1; x.globalAlpha = al; star(x, cos(a) * (0.35 + h * 0.4), 0.6 - h * 1.4, 0.09, a, '#ffffff', 2, 0.45); }
    }
  } else if (G.cat === 'boomerang') {
    const y = [-0.2, 0, 0.2, 0, 0][k - 1] * sin(p * PI) * 1.3, z = k >= 5 ? 1.42 : k === 4 ? 1.08 : 1, flat = k === 2 ? 0.42 : 1, a = t * 27 * (k === 3 ? -1 : 1);
    if (k === 4 && !low) boom(x, cv, -0.42, sin(p * PI) * 0.28, 0.62, a + 1.5, 1, al * 0.5, C); boom(x, cv, 0, k === 4 ? -sin(p * PI) * 0.16 : y, z * 0.92, a, flat, al, C);
    if (k >= 5) { const r = 0.74; for (const b of [0, PI]) band(x, 0, y, r, r, 0, a + b - 1.7, a + b, 0.17, C, al * 0.9, 0, 10); }
  } else if (k === 1) { tail(0.95, 0.17); orb(0, 0, 0.24); } else if (k === 2) { // 波を えがく 尾
    const L = min(1.5, ms * 0.0125); for (const [w, c, o] of [[0.17, C.glow, 0.45], [0.07, C.edge, 0.9]]) { x.globalAlpha = al * o; x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i <= 10; i++) x.lineTo((-L * i) / 10, sin(t * 30 - i * 0.75) * 0.17 * (0.3 + i / 10)); x.stroke(); } orb(0, sin(t * 30) * 0.05, 0.25);
  } else if (k === 3) { for (const s of [0, PI]) { const h = sin(t * 26 + s), z = 0.8 + 0.25 * cos(t * 26 + s); tail(0.7, 0.1, h * 0.27); orb(0, h * 0.27, 0.17 * z); } } else if (k === 4) for (let i = 0; i < 3; i++) { const a = t * 15 + (i * TAU) / 3, X1 = cos(a) * 0.27, Y1 = sin(a) * 0.27; dot(x, X1, Y1, 0.24, C.glow, al * 0.32); x.globalAlpha = al; star(x, X1, Y1, 0.24, a * 1.7, C.glow, 4, 0.36); star(x, X1, Y1, 0.15, a * 1.7, '#ffffff', 4, 0.36); }
  else { tail(1.6, 0.34); orb(0, 0, 0.42); const r = 0.62 + 0.03 * sin(t * 40); ring(x, 0, 0, r, r * 0.3, 0.06, C.edge, al, t * 7); ring(x, 0, 0, r, r * 0.3, 0.05, '#ffffff', al * 0.8, -t * 6 + 1.2); if (!low) for (let i = 0; i < 3; i++) { const a = -t * 9 + i * 2.1; x.globalAlpha = al; star(x, cos(a) * 0.62, sin(a) * 0.5, 0.11, a, '#ffffff'); } }
  x.restore();
}
// ブーメランの 絵（持って いる 品の 札の 絵を 回す。まだ 無い 間は「く」の字）
function boom(x, cv, X, Y, z, a, flat, al, C) {
  x.save(); x.translate(X, Y); x.scale(1, flat); x.rotate(a); x.globalAlpha = al;
  if (cv) x.drawImage(cv, -z / 2, -z / 2, z, z); else for (const [w, c] of [[0.3, INK], [0.19, '#c8904e'], [0.06, '#ffe9c0']]) { x.strokeStyle = c; x.lineWidth = w * z; x.beginPath(); x.moveTo(-0.34 * z, 0.26 * z); x.quadraticCurveTo(0.02, -0.42 * z, 0.36 * z, 0.26 * z); x.stroke(); }
  x.restore(); band(x, X, Y, 0.54 * z, 0.54 * z * flat, 0, a - 1.5, a, 0.08, C, al * 0.7, 0, 8);
}
// 手に もどる ブーメラン（見た目だけ）。u 0〜1、[x0, y0] … 折りかえした 所、[x1, y1] … 今の 手
export const BACK_MS = 300;
export function drawBack(x, G, q, u, x1, y1, cv) { const e = u * u * (3 - 2 * u), X = mix(q.x0, x1, e), Y = mix(q.y0, y1, e) - sin(u * PI) * min(0.7, abs(x1 - q.x0) * 0.14); x.save(); x.lineCap = 'round'; boom(x, cv, X, Y, (q.k >= 5 ? 1.42 : 1) * 0.92 * (1 - 0.25 * u), -u * 11, 1, 1, G.C); x.restore(); }

// ───── 当たった 時の 光（famact-art.js の Sparks へ 足す）─────
const HIT = { sword: 'cut', dagger: 'cut', axe: 'chop', claw: 'claw', bat: 'blow', fist: 'blow', spear: 'poke', whip: 'snap', staff: 'magic', boomerang: 'blow', fan: 'wind' };
export function hitFx(fx, G, k, X, Y, d, big = 1) {
  const m = HIT[G.cat], C = G.C, Z = big * (k >= COMBO5.n ? 1.35 : 1), R = Math.random, add = (o) => fx.add(o);
  const spray = (n, a0, w, v0, r, c, g = 14, kind = 'star') => { for (let i = 0; i < n; i++) { const a = a0 + (R() - 0.5) * w, v = v0 * (0.6 + R() * 0.7); add({ k: kind, x: X, y: Y, vx: cos(a) * v, vy: sin(a) * v - 1, g, r: r * (0.7 + R() * 0.7), life: 230 + R() * 200, c: c[i % c.length], vr: 9 }); } };
  const ahead = d > 0 ? 0 : PI, cols = ['#ffffff', C.glow, C.edge];
  if (m === 'cut' || m === 'chop' || m === 'claw') {
    const a = [0.75, -0.75, 0.05, -0.2, 1.35][(k || 1) - 1] * d, w = m === 'chop' ? 0.2 : G.cat === 'dagger' ? 0.09 : 0.13;
    for (const o of m === 'claw' ? [-0.24, 0, 0.24] : [0]) add({ k: 'slit', x: X - sin(a) * o, y: Y + cos(a) * o, rot: a, r: (m === 'claw' ? 0.72 : 1.05) * Z, w: m === 'claw' ? 0.07 : w, life: 190, c: C.glow });
    spray(m === 'chop' ? 8 : 6, a + (d > 0 ? 0 : PI), 0.9, 11 * Z, 0.13, cols); if (m === 'chop') add({ k: 'ring', x: X, y: Y, r: 0.95 * Z, life: 230, c: '#ffe0b0' });
  } else if (m === 'poke') { add({ k: 'flash', x: X, y: Y, r: 0.62 * Z, life: 110 }); for (const o of [-0.38, 0, 0.38]) add({ k: 'slit', x: X + d * 0.4, y: Y, rot: o * d, r: (o ? 0.6 : 1) * Z, w: 0.08, life: 170, c: C.glow }); spray(5, ahead, 0.7, 13, 0.11, cols); } else if (m === 'snap') { add({ k: 'flash', x: X, y: Y, r: 0.8 * Z, life: 110 }); for (const a of [0.78, -0.78]) add({ k: 'slit', x: X, y: Y, rot: a, r: 0.75 * Z, w: 0.07, life: 170, c: C.glow }); spray(6, 0, TAU, 8, 0.12, cols, 10); } else if (m === 'magic') { add({ k: 'ring', x: X, y: Y, r: 1.0 * Z, life: 260, c: C.glow }); add({ k: 'flash', x: X, y: Y, r: 0.75 * Z, life: 130 }); spray(8, 0, TAU, 6, 0.15, cols, 0); } else if (m === 'wind') { for (const s of [-1, 1]) add({ k: 'slit', x: X, y: Y + s * 0.2, rot: s * 0.5, r: 0.85 * Z, w: 0.09, life: 210, c: C.glow }); spray(6, ahead, 1.6, 8, 0.12, ['#ffffff', C.glow], -5, 'puff'); } else { add({ k: 'flash', x: X, y: Y, r: 1.05 * Z, life: 140 }); add({ k: 'ring', x: X, y: Y, r: 1.0 * Z, life: 230, c: '#fff3b0' }); if (k >= COMBO5.n) add({ k: 'ring', x: X, y: Y, r: 1.7 * Z, life: 320, c: C.glow }); spray(7, ahead, 2.2, 9 * Z, 0.17, ['#fff', '#ffe45c', '#ffae3d'], 16); }
}
