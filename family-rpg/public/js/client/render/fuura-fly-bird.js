// 「フウラと飛ぶ」の 大鳥フウラ（後ろ 上から 見た すがた）と、背に 乗る 家族の 席
//   姿は fuura-art.js（flyBack）と 同じ 部品: 羽 1まい（blade）・かざり羽（plume）・頭（headBack）・体の 羽。大きく 見せる ので、部品を 1つずつ 細かく 描いて おぼえ、
//   毎コマ 骨から ならべる（はばたき・先の しなり・かたむき・風の 乱れが なめらかに 動く）
//   座標: X … 右・Y … 上・Z … 前（単位は 1マス。翼の はしから はしまで 約 5.6）。カメラは 後ろ 上（角 TILT）
import { cl, mix, mk } from './tennis-kit.js';
import { VehCanvas, at } from './vehicle-fine-kit.js';
import { kit } from './paint-kit.js';
import { FM, blade, plume, headBack } from './fuura-art.js';

export const TILT = 0.5; // 上から 見おろす 角（ラジアン）
const { W, WS, teal, pink, sky, deep } = FM;

// ───── 部品を 1つ 描く（w・h … マス。fn(K) の 原点は (cx, cy)）─────
function part(w, h, cx, cy, s, fn) {
  const cv = new VehCanvas([w, h]); cv.ox = cv.oy = 0; fn(kit(cv, at(cx, cy, 0, s))); const f = cv.finish({ cast: 0.5 }), c = mk(f.w, f.h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(f.rgba.buffer, f.rgba.byteOffset, f.w * f.h * 4), f.w, f.h), 0, 0); return { c, k: f.w / w, cx, cy };
}
// 羽 1まい: 根もとが (cx, cy)・上へ 40マス。r … 太さ（長さ 1 に たいして）
const LEN = 40, feather = (r, m, o = {}) => part(LEN * r * 2.6 + 8, LEN + 4, LEN * r * 1.3 + 4, LEN + 2, 1, (K) => blade(K, [0, 0], [0, -LEN], LEN * r, m, { sag: 0.035, cast: 0, ...o }));
let KIT = null; const jobs = [];
export function warmBird() { // 1コマに 1つずつ 作る。全部 できたら true
  if (!KIT) {
    KIT = { prim: [], sec: [], tail: [] };
    for (const [i, m] of [sky, deep].entries()) jobs.push(() => { KIT.prim[i] = feather(0.066, m, { tip: pink, tipAt: 0.82 }); }, () => { KIT.sec[i] = feather(0.13, m, { tip: i ? null : pink, tipAt: 0.86 }); });
    jobs.push(() => { KIT.teal = feather(0.15, teal); }, () => { KIT.w1 = feather(0.2, W); KIT.w2 = feather(0.24, W); }, () => { KIT.ws = feather(0.22, WS); });
    for (const [i, m] of [teal, pink, sky].entries()) jobs.push(() => { KIT.tail[i] = part(20, LEN + 4, 10, LEN + 2, 1, (K) => plume(K, [[0, 0], [0.4, -LEN * 0.33], [-0.4, -LEN * 0.66], [0, -LEN]], m, 3.1)); });
    jobs.push(() => { KIT.head = part(44, 52, 22, 36, 1.75, (K) => headBack(K, {})); }, () => { KIT.body = part(44, 52, 22, 26, 1.2, (K) => K.poly([[-14, -13], [-8, -21], [8, -21], [14, -13], [12.4, 0], [6, 11], [0, 16], [-6, 11], [-12.4, 0]], W, { sph: [-3, -10, 18, 27] }, 6)); }, () => { KIT.arm = part(48, 14, 4, 7, 1, (K) => K.tube([[0, 0], [20, -0.6], [40, 0]], [4.4, 4.1, 3.6], W)); });
  }
  if (jobs.length) jobs.shift()(); return !jobs.length;
}
export const birdKit = () => KIT;

// ───── 立体 → 画面（鳥の まん中が 0,0。U … 1マスの 画素）─────
const ST = Math.sin(TILT), CT = Math.cos(TILT);
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// 羽を 1まい: 根もと a → 先 b（画面の 点）。k … 横の 太さ・fx … 左右の むき
function put(c, F, a, b, k = 1, fx = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.5) return; const s = L / (LEN * F.k); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx) + Math.PI / 2); c.scale(s * k * fx, s); c.drawImage(F.c, -F.cx * F.k, -F.cy * F.k); c.restore(); }
const stamp = (c, F, x, y, s, rot = 0, sy = 1) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s / F.k, (s * sy) / F.k); c.drawImage(F.c, -F.cx * F.k, -F.cy * F.k); c.restore(); }; // s … 1マス（部品の）が 何画素か

// 翼 1つ。side … 1 右・-1 左。o { flap はばたき（-1 下〜1 上）, late 先の おくれ, open 開き（0〜1）, ruf 乱れ, t }
function wing(c, P, side, o) {
  const { flap, late, open, ruf, t } = o, dih1 = 0.1 + flap * 0.52, dih2 = -0.02 + late * 0.72 + flap * 0.16, fold = 1 - open, dir = (ang, d) => [side * Math.cos(d) * Math.cos(ang), Math.sin(d), -Math.sin(ang) * 0.9];
  const sh = [side * 0.3, 0.16, 0.42], el = add(sh, dir(-0.42 - fold * 0.3, dih1), 0.68 - fold * 0.2), wr = add(el, dir(0.1 + fold * 0.7, mix(dih1, dih2, 0.35)), 0.82), tip = add(wr, dir(0.42 + fold * 0.8, dih2), 0.4);
  const on = (u) => (u < 0.4 ? add(sh, add(el, sh, -1), u / 0.4) : u < 0.84 ? add(el, add(wr, el, -1), (u - 0.4) / 0.44) : add(wr, add(tip, wr, -1), (u - 0.84) / 0.16));
  const qv = (i, k = 1) => ruf * (Math.sin(t / 47 + i * 1.9) * 0.1 + Math.sin(t / 31 + i * 3.1) * 0.055) * k, sag = -flap * 0.24, fx = side, sw = fold * 0.55, go = (F, r, a, L, lift, k) => put(c, F, P(r), P(add(r, [side * Math.sin(a) * L, lift * L, -Math.cos(a) * L])), k, fx);
  // 風切り羽: うで（8まい）→ 手（8まい。先が 指の ように わかれ、上へ しなる）
  for (let i = 0; i < 8; i++) { const v = i / 7; go(KIT.sec[i % 2], on(0.05 + v * 0.74), 0.05 + v * 0.36 - sw * 0.4 + qv(i), 1.02 + 0.13 * Math.sin(v * Math.PI), sag * 0.4 - 0.02 + dih1 * 0.1, 1.12); }
  for (let i = 0; i < 8; i++) { const v = i / 7, bend = Math.max(0, -flap) * 0.42 + late * 0.36 + 0.12; go(KIT.prim[i % 2], on(0.77 + v * 0.23), 0.44 + v * (0.62 + 0.48 * open) - sw + qv(i + 12, 1.5), 1.22 + 0.5 * Math.sin((0.25 + v * 0.62) * Math.PI) - v * 0.06, bend * (0.3 + v * 0.7), 1.32); }
  // 雨おおい: 緑 → 白 → 小さい 白
  for (const [F, n, L, to, fw, lift, k] of [[KIT.teal, 13, 0.72, 0.97, 0.02, 0.012, 1.1], [KIT.w1, 15, 0.47, 0.97, 0.08, 0.026, 1.12], [KIT.w2, 16, 0.28, 0.985, 0.14, 0.04, 1.12]]) for (let i = 0; i < n; i++) { const v = i / (n - 1), r = add(on(0.02 + v * (to - 0.02)), [0, lift, fw]); go(F, r, 0.02 + v ** 1.6 * 1.06 - sw * v + qv(i + n, 0.6), L * (1 - 0.2 * v), sag * 0.3 + late * v * 0.1, k); }
  // 前の へり: まるい 腕
  const pts = [0, 0.14, 0.28, 0.4, 0.54, 0.68, 0.84, 0.93, 1.02].map((u) => P(add(on(Math.min(1, u)), [side * Math.max(0, u - 1) * 2, 0.06, 0.17 - 0.05 * u]))), un = Math.abs(P([1, 0, 0])[0]); c.lineCap = c.lineJoin = 'round';
  for (const [w0, col, dy, add2] of [[0.2, '#3b4560', 0, 0.018], [0.2, '#c2ccd6', 0, 0], [0.165, '#e6ebec', -0.012, 0], [0.105, '#faf9f4', -0.028, 0]]) { c.strokeStyle = col; for (let i = 0; i < pts.length - 1; i++) { c.lineWidth = Math.max(0.6, un * (w0 * (1 - i * 0.088) + add2)); c.beginPath(); c.moveTo(pts[i][0], pts[i][1] + dy * un); c.lineTo(pts[i + 1][0], pts[i + 1][1] + dy * un); c.stroke(); } }
}

// ───── フウラ 1羽 ─────
// o { x, y 画面の 所, U 1マスの 画素, t ミリ秒, ph はばたきの 位相, power はばたきの 大きさ, roll かたむき, pitch 上下（+ 上）, ruf 風の 乱れ 0〜1, hurt 当たった 後, dive 0〜1 羽を たたんで 落ちる, riders(c, U, P) }
export function drawBird(c, o) {
  const { U, t } = o, s = Math.sin(o.ph), flap = ((s > 0 ? s : s * 0.72) * o.power + 0.12) * (1 - o.dive), late = Math.sin(o.ph - 0.85) * o.power * (1 - o.dive), open = cl(0.66 + 0.34 * (1 - Math.max(0, s) * 0.7 * o.power) - o.dive * 0.95), P = (p) => [p[0] * U, -(p[1] * CT + p[2] * ST) * U], lean = o.roll, ruf = o.ruf + o.hurt * 0.8;
  c.save(); c.translate(o.x, o.y + s * 0.07 * o.power * U); c.rotate(lean * 0.62); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  // かざり羽 5本: 風に なびく
  for (const i of [0, 4, 1, 3, 2]) { const v = i - 2, w1 = Math.sin(t / 420 + i * 1.1) * 0.06 + Math.sin(t / 90 + i * 2.3) * 0.045 * ruf, a = v * 0.21 * (1 - o.dive * 0.6) - lean * 0.26 + w1, L = 2.35 - Math.abs(v) * 0.17, r = [v * 0.06, 0.02, -0.62]; put(c, KIT.tail[[0, 1, 0, 1, 2][i]], P(r), P(add(r, [Math.sin(a) * L, -0.08 - o.pitch * 0.25 + w1 * 0.8, -Math.cos(a) * L])), 1.05, v < 0 ? -1 : 1); }
  const far = lean > 0 ? 1 : -1; for (const side of [far, -far]) wing(c, P, side, { flap: cl(flap - side * lean * 0.1, -1, 1.1), late, open, ruf, t: t + side * 60 });
  // くび → 頭 → 体（体は 羽を かさねる）
  const [nx, ny] = P([lean * 0.12, 0.3, 1.02]), hx = nx + lean * U * 0.1, hy = ny - U * (0.12 + o.pitch * 0.08); c.lineCap = 'round'; for (const [w, col, dx] of [[0.42, '#3b4560', 0], [0.385, '#9eacbe', 0], [0.34, '#dfe6ea', -0.012], [0.2, '#faf9f4', -0.05]]) { c.strokeStyle = col; c.lineWidth = U * w; c.beginPath(); c.moveTo(dx * U, P([0, 0.2, 0.5])[1]); c.quadraticCurveTo(nx * 0.4 + dx * U, P([0, 0.3, 0.8])[1], hx + dx * U, hy + U * 0.08); c.stroke(); }
  stamp(c, KIT.head, hx, hy, U * 0.0172, lean * 0.16 + Math.sin(t / 700) * 0.02); const [bx, by] = P([0, 0.06, -0.02]); stamp(c, KIT.body, bx, by, U * 0.0262, 0, 1.04);
  for (const [z, l] of [[-0.42, [-1, 1]], [-0.22, [-2, 0, 2]], [0, [-3, -1, 1, 3]], [0.24, [-2, 0, 2]], [0.44, [-1, 1]]]) for (const x of l) { const a = P([x * 0.088, 0.2, z + 0.14]), w2 = Math.sin(t / 60 + x * 2 + z * 9) * ruf * 0.02; put(c, KIT.w1, a, [a[0] * 1.12 + w2 * U, a[1] + U * 0.3], 1.25, x < 0 ? -1 : 1); }
  o.riders?.(c, U, P); c.restore();
}
// ふわりと 散る 羽（当たった 時）
export function drawDown(c, x, y, s, a, al) { const F = KIT.w2, k = s / (LEN * F.k); c.save(); c.globalAlpha = al; c.translate(x, y); c.rotate(a); c.scale(k, k * (0.55 + 0.45 * Math.abs(Math.cos(a * 1.7)))); c.drawImage(F.c, -F.cx * F.k, (-F.cy * F.k) / 2); c.restore(); }
