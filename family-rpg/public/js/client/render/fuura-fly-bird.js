// 「フウラと飛ぶ」の 大鳥フウラ（少し 後ろ・少し 上から 見た すがた）
//   骨は 立体（X 右・Y 上・Z 前。単位は 1マス）。翼は 肩・ひじ・手くびの 3つの 関節で 曲がり、先ほど おくれて 付いて 来る。
//   羽は 1まいずつ「長さの むき」と「はばの むき」を 画面に うつして 貼る（表と 裏・見える はばが、上げ下げで ひとりでに 変わる）。
//   部品の 絵は fuura-fly-paint.js（始めに 1回だけ 作る）
import { cl, mix, rnd, rad, lin, mk, hexA, mixC } from './tennis-kit.js';
import { feather, plume, bodyArt, headArt, headAt, HEADS, YAW } from './fuura-fly-paint.js';

const { sin, cos } = Math, E = 0.5, NOSE = 0.24, NEAR = 7.4, SIZE = 0.85, RES = 88; // カメラが 見おろす 角・体の 上むき・カメラまで・大きさ・立体を 焼く こまかさ
let KIT = null, job = null; const jobs = [];
function plan() {
  const put = (o, k, g) => jobs.push(function* () { o[k] = yield* g(); }); KIT = { prim: [], sec: [], tail: [], head: [] };
  for (const [i, c] of ['sky', 'deep'].entries()) { put(KIT.prim, i, () => feather(210, { col: c, tip: 'pink', tipAt: 0.78, r: 0.082, asym: -0.4, cut: 0.62, bend: 0.5, seed: 2 + i })); put(KIT.sec, i, () => feather(170, { col: c, tip: 'pink', tipAt: 0.86, r: 0.125, asym: -0.2, cut: 0.62, seed: 5 + i })); }
  put(KIT, 'up', () => feather(200, { col: 'under', r: 0.082, asym: 0.4, cut: 0.62, bend: 0.5, seed: 8, tip: 'pink', tipAt: 0.8 })); put(KIT, 'us', () => feather(160, { col: 'under', r: 0.13, cut: 0.64, seed: 9 }));
  put(KIT, 'teal', () => feather(130, { col: 'teal', r: 0.19, cut: 0.5, sh: 0.26, seed: 11 })); put(KIT, 'w1', () => feather(110, { col: 'white', r: 0.22, cut: 0.46, sh: 0.15, seed: 13 })); put(KIT, 'uc', () => feather(110, { col: 'under', r: 0.22, cut: 0.46, sh: 0.2, seed: 14 }));
  for (const [i, c] of ['teal', 'pink', 'sky'].entries()) put(KIT.tail, i, () => plume(400, 60, c, i + 1));
  put(KIT, 'body', () => bodyArt(RES, E + NOSE)); jobs.push(function* () { const B = KIT.body, x = B.c.getContext('2d'); x.globalCompositeOperation = 'source-atop'; for (let j = -1; j < 9; j++, yield) { const z = -1 + j * 0.2, n = 3 + Math.round(3.4 * sin(Math.PI * cl(0.18 + j * 0.09, 0.05))), R = 0.52 * sin(Math.PI * cl(0.16 + j * 0.085, 0.1)); for (let i = 0; i < n; i++) { const v = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, X = v * R * 0.94, a = flat([X, 0.4 * Math.sqrt(1 - v * v * 0.86), z + 0.2]), b = flat([X * 1.1, 0.4 * Math.sqrt(1 - v * v * 0.86) - 0.03, z - 0.2]), q = (p) => [(B.x + p[0]) * B.s, (B.y - p[1]) * B.s]; lay(x, KIT.w1, q(a), q(b), 0.13 * B.s, cl(0.46 - v * 0.5), 0.7); } } });
  for (const i of [4, 2, 6, 0, 8, 1, 3, 5, 7]) put(KIT.head, i, () => headArt(RES, mix(-YAW, YAW, i / (HEADS - 1)), E - 0.02));
  put(KIT, 'cry', () => headArt(RES, CRY, E - 0.02, 1));
}
export const CRY = 0.95; // 鳴く 時の 首の むき
export const birdReady = () => !!KIT?.head[4]; // 飛べるだけの 部品が ある（ほかの むきの 頭は、できた 物から 使う）
// 部品を 作る。1回に ms ミリ秒だけ 進む（毎コマ よぶ）。全部 できたら true
export function warmBird(ms = 12) {
  if (!KIT) plan(); const end = performance.now() + ms; while (job || jobs.length) { job ||= jobs.shift()(); if (job.next().done) job = null; if (performance.now() >= end) break; } return !job && !jobs.length;
}
export const birdKit = () => KIT;

// ───── 立体 → 画面 ─────
const nT = E + NOSE, flat = ([x, y, z]) => [x, y * cos(nT) + z * sin(nT)]; // 体の 座標 → 焼く 時の 画面（遠近なし）
// 体の 座標 → 画面 [右, 下, 大きさ]。roll … かたむき（＋ 右へ）
//   かたむきの 半分は じくの まわり（つばさの 面の 見え方が 変わる）、のこりは 画面の 中で まわす（tiltOf。体・首・人の 絵も 同じだけ まわす）
export const tiltOf = (roll) => roll * 0.72;
export function camera(U, roll, nose) { const a = E + NOSE + nose, ca = cos(a), sa = sin(a), q = roll * 0.42, cr = cos(q), sr = sin(q), ct = cos(tiltOf(roll)), st = sin(tiltOf(roll)), k0 = U * SIZE; return (p) => { const x = p[0] * cr + p[1] * sr, y = p[1] * cr - p[0] * sr, k = (k0 * NEAR) / (NEAR + p[2] * ca - y * sa), X = x * k, Y = -(y * ca + p[2] * sa) * k; return [X * ct - Y * st, X * st + Y * ct, k]; }; }
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const SUN = unit([-0.78, 0.5, 0.36]);
// 羽を 1まい: 根もと a → 先 b（画面の 点）・w … 半ぶんの はば（画素。負なら 裏がえし）・lit … 光 0〜1
function lay(c, F, a, b, w, lit, al = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.5) return; const sy = L / F.len, sx = w / (F.cx - 6); c.save(); c.transform((-dy / L) * sx, (dx / L) * sx, (-dx / L) * sy, (-dy / L) * sy, a[0], a[1]); c.globalAlpha *= al; if (lit < 0.98) c.drawImage(F.S, -F.cx, -F.cy); if (lit > 0.02) { c.globalAlpha *= lit; c.drawImage(F.L, -F.cx, -F.cy); } c.restore(); }

// ───── 翼 ─────  side … 1 右・-1 左。o … { ph, pw, dive, ruf, t, bias（かたむく 時の 左右の 差）, sun }
//   u: 0 肩 → 1 手の 先。だんだん おくれて 動く
function wing(c, P, side, o) {
  const { ph, pw, dive, tuck, ruf, t, fine } = o, beat = (lag) => { const s = sin(ph - lag); return (s > 0 ? s : s * 0.86) * pw * (1 - Math.abs(o.bias) * 3); }, up = Math.max(0, cos(ph - 0.55)) * pw, fold = cl(up * 0.42 + dive * 0.95 + tuck), dn = -cos(ph - 0.4) * pw;
  const d1 = 0.2 + beat(0) * 0.66 + o.bias, d2 = 0.04 + beat(0.5) * 0.92 + o.bias * 1.2, d3 = -0.1 + beat(1.15) * 1.08 + o.bias * 1.3 - fold * 0.2; // 上腕・前腕・手の 上がり
  const D = (s, d) => [side * cos(d) * cos(s), sin(d), -sin(s)], S = [side * 0.33, 0.2, 0.42], J1 = add(S, D(-0.3 + fold * 0.62 - tuck * 0.12, mix(d1, d1 * 0.6, dive)), 0.78), J2 = add(J1, D(0.02 - fold * 0.5 + dive * 0.9 + tuck * 1.62, d2), 0.95), J3 = add(J2, D(0.3 + fold * 0.95 + tuck * 0.3, d3), 0.5), J = [S, J1, J2, J3], cut = [0, 0.36, 0.78, 1];
  const on = (u) => { const i = u < 0.36 ? 0 : u < 0.78 ? 1 : 2, v = (u - cut[i]) / (cut[i + 1] - cut[i]), a = J[i], b = J[i + 1], l = add(a, add(b, a, -1), v); l[2] += 0.05 * sin(Math.PI * v) * (i ? 1 : -1); return l; }; // 骨の 上の 点
  const dih = (u) => (u < 0.36 ? mix(d1, mix(d1, d2, 0.4), u / 0.36) : u < 0.78 ? mix(mix(d1, d2, 0.4), mix(d2, d3, 0.4), (u - 0.36) / 0.42) : mix(mix(d2, d3, 0.4), d3, (u - 0.78) / 0.22));
  const twist = (u) => 0.3 + dn * -0.1 * (1 - u) - dn * 0.42 * u * u + dive * 0.3; // 前の へりの 上むき: 下げる 時は 先が 前へ たおれる
  // 1まい: 骨の 上 u・外への ひらき be（0 後ろ・π/2 外）・長さ・はば・持ち上げ
  const go = (top, low, u, be, L, w, lift, fw, i, k = 1, curl = 0) => {
    const d = dih(u), tw = twist(u), n0 = [-side * sin(d), cos(d), 0], e0 = [side * cos(d), sin(d), 0], ch = [-n0[0] * sin(tw), -n0[1] * sin(tw), -cos(tw)], q = be + ruf * (sin(t / 47 + i * 1.9) * 0.05 + sin(t / 31 + i * 3.1) * 0.03) * k, n = unit(cross(side > 0 ? ch : e0, side > 0 ? e0 : ch)), LL = L * (1 + 0.045 * sin(i * 7.3 + w * 90)), cv = curl + ruf * sin(t / 39 + i * 2.3) * 0.05 * k;
    const f = [0, 1, 2].map((j) => ch[j] * cos(q) + e0[j] * sin(q) - n[j] * cv), wd = [0, 1, 2].map((j) => e0[j] * cos(q) - ch[j] * sin(q)), r = add(add(on(u), n, -lift), ch, -fw), b = add(r, f, LL), pr = P(r), pb = P(b), pw2 = P(add(add(r, f, LL * 0.5), wd, w)), pm = P(add(r, f, LL * 0.5)); // n は 下むき
    const dx = pb[0] - pr[0], dy = pb[1] - pr[1], l = Math.hypot(dx, dy) || 1, ac = ((pw2[0] - pm[0]) * -dy + (pw2[1] - pm[1]) * dx) / l, face = ac * side < 0 || !low; // 表が 見えるか
    const nn = o.turn([-n[0], -n[1], -n[2]]), li = cl(0.36 + dot(nn, SUN) * 0.62) * o.sun, F = face ? top : low, aw = Math.max(Math.abs(ac), w * pm[2] * 0.2); const lt = face ? li : cl(0.62 - li * 0.6) * o.sun; lay(c, F, pr, pb, face ? -side * aw : side * aw, fine > 1 || (fine && L > 0.6) ? lt : lt > 0.45 ? 1 : 0);
  };
  // 風切り羽: 手（9まい。外が 下・内が 上）→ うで（10まい）
  const bend = -(Math.max(0, -dn) * 0.05) + Math.max(0, dn) * -0.3 - 0.08, open = 1 - fold * 0.75;
  for (let i = 0; i < 9; i++) { const v = i / 8; go(KIT.prim[i % 2], KIT.up, mix(0.995, 0.8, v), mix(1.36, 0.5, v ** 0.85) * open + fold * 0.32 - dive * 0.1, 1.3 + 0.24 * sin((0.2 + v * 0.75) * Math.PI) - v * 0.16, 0.1, 0, 0, i, 1.4, bend * (1 - v * 0.7)); }
  const ns = fine > 1 ? 10 : 8; for (let i = 0; i < ns; i++) { const v = i / (ns - 1); go(KIT.sec[i % 2], KIT.us, mix(0.77, 0.03, v), mix(0.44, 0.02, v ** 0.8) * open, mix(1.1, 0.94, v), 1.35 / ns, 0.004, 0, i + 9, 1, bend * 0.25); }
  // 雨おおい: 緑 → 白 → 白（小さい）
  for (const [F, n, l0, l1, w, lift, fw, u1] of [[KIT.teal, 15, 0.7, 0.78, 0.12, 0.02, 0.02, 0.97], [KIT.w1, 15, 0.47, 0.54, 0.1, 0.035, 0.03, 0.975], [KIT.w1, 16, 0.34, 0.41, 0.09, 0.046, 0.06, 0.98], [KIT.w1, 17, 0.21, 0.28, 0.08, 0.056, 0.1, 0.985]]) for (let i = 0, k = fine > 1 ? 1 : fine ? 1.35 : 1.8, m = Math.round(n / k); i < m; i++) { const v = i / (m - 1), u = mix(u1, 0.02, v); go(F, KIT.uc, u, mix(1.12, 0.04, cl(v * 1.5) ** 0.8) * open + fold * 0.3, mix(l0, l1, v), w * k, lift, fw, i + n * 2, 0.7, bend * 0.15); }
  // 前の へり: まるい うで（光の 側は 明るい）
  const pts = []; for (let i = 0; i <= 14; i++) { const u = (i / 14) * 0.99, d = dih(u), tw = twist(u); pts.push(P(add(on(u), [side * sin(d) * -0.03 + side * sin(d) * sin(tw) * -0.1, 0.03 + cos(d) * sin(tw) * 0.1, 0.1 * cos(tw)]))); }
  c.lineCap = c.lineJoin = 'round'; const li = (side < 0 ? 0.85 : 0.5) * o.sun, tone = (q) => `rgb(${[0, 1, 2].map((i) => Math.round(255 * mix([0.5, 0.57, 0.76][i], [1, 0.93, 0.86][i], cl(q)))).join()})`;
  for (const [w0, q, off] of [[0.17, li * 0.25, 0.012], [0.135, 0.25 + li * 0.45, 0], [0.085, 0.42 + li * 0.6, -0.018], [0.035, 0.6 + li * 0.75, -0.04]]) { c.strokeStyle = tone(q); for (let i = 0; i < 14; i++) { const a = pts[i], b = pts[i + 1], k = (a[2] + b[2]) / 2; c.lineWidth = Math.max(0.5, k * w0 * (1 - i * 0.03) * (i > 10 ? 1 - (i - 10) * 0.24 : 1)); c.beginPath(); c.moveTo(a[0], a[1] + off * k); c.lineTo(b[0], b[1] + off * k); c.stroke(); } }
}
// かざり羽を 曲がった 道に そわせる（横に 切って 貼る）
function trail(c, F, pts, w, lit) { const n = pts.length - 1; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.1) continue; const h = F.h / n, y = F.h - (i + 1) * h, ex = i < n - 1 ? 1.2 : 1, W = w * (a[2] + b[2]); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx) + Math.PI / 2); const g = c.globalAlpha, sy = Math.max(0, y - h * (ex - 1)), sh = y + h - sy; c.drawImage(F.S, 0, sy, F.w, sh, -W / 2, -L * (sh / h), W, L * (sh / h) + 0.4); c.globalAlpha = g * lit; c.drawImage(F.L, 0, sy, F.w, sh, -W / 2, -L * (sh / h), W, L * (sh / h) + 0.4); c.restore(); } }

// ───── フウラ 1羽 ─────
// o { x, y 画面の 所, U 1マスの 画素, t ミリ秒, ph はばたきの 位相, power はばたきの 大きさ, roll かたむき（＋ 右へ）, pitch 上下（＋ 上）, ruf 風の 乱れ 0〜1, hurt 当たった 後, dive 0〜1 頭を 下げて 落ちる, tuck 0〜1 羽を 後ろへ たたんで まっすぐ 進む, yaw 首の むき（＋ 右）, cry 0〜1 鳴く 頭, sun 朝の 光 0〜1, riders(c, U, P) }
export function drawBird(c, o) {
  const { U, t } = o, tuck = o.tuck || 0, roll = o.roll * 1.05, pw = o.power * (1 - o.dive) * (1 - tuck), ruf = 0.18 + o.ruf + o.hurt * 0.8, P = camera(U, roll, o.pitch * 0.16 - o.dive * 0.9), sun = o.sun ?? 1, cr = cos(roll), sr = sin(roll), turn = (v) => [v[0] * cr + v[1] * sr, v[1] * cr - v[0] * sr, v[2]], bk = [...KIT.head.keys()].filter((i) => KIT.head[i]).map((i) => mix(-YAW, YAW, i / (HEADS - 1))), yaw = cl(o.yaw ?? roll * 1.2, bk[0], bk.at(-1)); // まだ 頭が そろって いない 間は、ある むきまで
  c.save(); c.translate(o.x, o.y + sin(o.ph - 0.2) * 0.09 * pw * U); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  // かざり羽 5本
  for (const i of [0, 4, 1, 3, 2]) { const v = i - 2, pts = []; for (let k = 0; k <= 9; k++) { const u = k / 9, w = sin(t / 380 + i * 1.1 - u * 2.6) * 0.16 * u + sin(t / 95 + i * 2.3 - u * 4) * 0.05 * ruf * u, a = v * 0.23 * (1 - o.dive * 0.6 - tuck * 0.72); pts.push(P([v * 0.07 + sin(a) * 2.2 * u + w - roll * 0.5 * u * u, 0.02 - 0.3 * u * u - o.pitch * 0.4 * u * u + w * 0.5, -0.95 - cos(a) * 2.05 * u + Math.abs(v) * 0.16 * u])); } trail(c, KIT.tail[[0, 1, 0, 1, 2][i]], pts, 0.15, cl(0.5 - v * 0.16) * sun); }
  for (const i of [0, 5, 1, 4, 2, 3]) { const v = i - 2.5, a = v * 0.2, r = [v * 0.07, 0.06, -0.72], q = P(r), b = P([r[0] + sin(a) * 0.72, 0.02 + sin(t / 210 + i) * 0.015 * ruf, r[2] - cos(a) * 0.72]); lay(c, i % 2 ? KIT.sec[0] : KIT.w1, q, b, (v < 0 ? -1 : 1) * 0.13 * q[2], cl(0.5 - v * 0.14) * sun); }
  for (const side of roll > 0 ? [1, -1] : [-1, 1]) wing(c, P, side, { ph: o.ph, pw, dive: o.dive, tuck, ruf, fine: o.fine ?? 2, t: t + side * 60, bias: -side * o.roll * 0.1 * (1 - o.dive), turn, sun });
  // 首と 頭（むこう）→ 体
  const B = KIT.body, stamp = (A, p, al = 1) => { const k = p[2] / A.s; c.save(); c.translate(p[0], p[1]); c.rotate(tiltOf(roll)); c.globalAlpha = al; c.drawImage(A.c, -A.x * A.s * k, -A.y * A.s * k, A.c.width * k, A.c.height * k); c.restore(); };
  stamp(B, P([0, 0, 0]));
  const f = (cl(yaw / YAW, -1, 1) * 0.5 + 0.5) * (HEADS - 1), nk = P([0, 0.2, 0.84]), cry = KIT.cry ? cl(o.cry || 0) : 0; let lo = -1, hi = -1; for (let i = 0; i < HEADS; i++) if (KIT.head[i]) { if (i <= f || lo < 0) lo = i; if (i >= f && hi < 0) hi = i; } if (hi < 0) hi = lo; // できて いる 頭の うち、近い 2つ
  if (cry < 1) { stamp(KIT.head[lo], nk); const fq = hi > lo ? cl(((f - lo) / (hi - lo) - 0.32) / 0.36) : 0; if (fq > 0.01) stamp(KIT.head[hi], nk, fq); } if (cry > 0) stamp(KIT.cry, nk, cry);
  { const cy = yaw * (1 - 0.45 * cry), a = P(collarAt(cy, -1.15)), b = P(collarAt(cy, 1.15)), m = P(collarAt(cy, 0)); c.lineCap = 'round'; for (const [w, col, dy] of [[0.075, '#4a2a2c', 0.008], [0.058, '#a8683c', 0], [0.02, '#e8b878', -0.012]]) { c.strokeStyle = col; c.lineWidth = m[2] * w; c.beginPath(); c.moveTo(a[0], a[1] + dy * m[2]); c.quadraticCurveTo(m[0], m[1] + (0.09 + dy) * m[2], b[0], b[1] + dy * m[2]); c.stroke(); } }
  o.riders?.(c, U, P, yaw); c.restore();
}
// 首の わ（手綱の 先）: 体の 座標
export const collarAt = (yaw, side) => { const H = headAt(yaw); return [H[0] * 0.72 + side * 0.13, 0.2 + 0.52, 0.84 + 0.42]; };
// 描いた 1羽（紙 cv・x）に 空の 光を のせる: 光の 側は 朝焼けの 色・反対は 青い 影。ふちだけ 光る 線（紙を 少し ずらして 抜く）
//   X, Y … 鳥の まん中（画素）・u … 1マスの 画素（紙の 上）
let RC = null;
export function lightBird(cv, x, X, Y, u, P, fine = 2) {
  const W = cv.width, H = cv.height, d = P.gx > 0.05 ? 1 : -1; if (!RC || RC.width !== W || RC.height !== H) RC = mk(W, H); const y = RC.getContext('2d');
  const rim = (ox, oy, col) => { y.globalCompositeOperation = 'copy'; y.drawImage(cv, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = col; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'destination-out'; y.drawImage(cv, ox, oy); x.drawImage(RC, 0, 0); };
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = lin(x, X + d * u * 2.3, Y - u * 0.7, X - d * u * 2.3, Y + u * 0.7, [0, hexA(P.glow, 0.42 * P.ga)], [0.34, hexA(P.glow, 0.1 * P.ga)], [0.52, `rgba(18,24,74,${P.dim * 0.35})`], [1, `rgba(16,22,72,${P.dim * 1.25})`]); x.fillRect(0, 0, W, H);
  const k = Math.max(1, u * 0.02); if (P.ga > 0.05 && fine) { if (fine > 1) { x.globalAlpha = Math.min(1, P.ga * 0.5); rim(-d * k * 2.6, k * 1.4, P.glow); } x.globalAlpha = Math.min(1, P.ga * 1.1); rim(-d * k, k * 0.6, mixC(P.glow, '#fff0d8', 0.45)); } if (fine > 1) { x.globalAlpha = 0.34; rim(d * k * 1.6, -k * 0.6, '#2a3f86'); } x.restore();
}
// 海に 走る 影と 風の 跡（高さが 分かる）。X・Y … 影の まん中・k … 海の 1マスの 画素・low 0〜1 低い ほど こい・flap 1 で 上げて いる
export function drawWake(c, P, X, Y, k, D, t, low, flap = 0, lean = 0) {
  const w = k * (2.5 - 0.5 * Math.abs(flap)), h = k * 0.34; c.save(); c.translate(X, Y); c.rotate(lean * 0.12);
  for (const [dx, sw, sh, a] of [[0, 0.32, 1.5, 0.5], [-0.42, 0.62, 0.62, 0.42], [0.42, 0.62, 0.62, 0.42], [0, 1.5, 1.7, 0.2]]) { c.save(); c.translate(dx * w, 0); c.scale(w * sw, h * sh); c.fillStyle = rad(c, 0, 0, 1, [0, `rgba(6,10,34,${a * low})`], [0.45, `rgba(6,10,34,${a * 0.7 * low})`], [1, 'rgba(6,10,34,0)']); c.fillRect(-1, -1, 2, 2); c.restore(); }
  c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const sd = i % 2 ? 1 : -1, u = (rnd(i, 3) + (D * 0.045 + t * 0.00006) * (0.8 + 0.4 * rnd(i, 4))) % 1, y = (u - 0.22) * k * 2.5, x = sd * (w * (0.16 + 0.9 * rnd(i, 5) ** 0.7) + u * k * 0.55), L = k * (0.16 + 0.34 * rnd(i, 6)) * (0.5 + u); c.globalAlpha = 0.4 * low * sin(Math.PI * u) ** 1.2 * (0.4 + 0.6 * rnd(i, 7)); c.strokeStyle = P.lit; c.lineWidth = Math.max(0.7, k * 0.016 * (0.6 + u)); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sd * L * 0.6, y + L * 0.05, x + sd * L, y + L * 0.22); c.stroke(); }
  c.restore();
}
// ふわりと 散る 羽（当たった 時）
export function drawDown(c, x, y, s, a, al) { const F = KIT.w1, k = s / F.len; c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.scale(k, k * (0.55 + 0.45 * Math.abs(Math.cos(a * 1.7)))); c.drawImage(F.L, -F.cx, -F.cy / 2); c.restore(); }
