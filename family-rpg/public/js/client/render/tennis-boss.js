// テニスの ボス 5体の 絵。体を 部品（頭・うで・ラケット・つばさ など）に 分けて 1回だけ かき、動きは 部品を 回して 作る（走って いる 間は うつすだけ）
//   pose … 'idle' 待つ・'move' 動く（face の 方へ）・'hurt' 当たった・'dizzy' 目を 回す・'down' 倒れる・'win' 勝った
//     打つ 前（u 0→1 で ためて、1で 打つ 所）: 'wind' ふつう・'fast' 速い 球（ラケットを 後ろの 高い 所へ）・'high' 高い 球（ひくく ためる）・'drop' 手前に 落とす 球（ラケットを 前に 出して 面を 上へ）・'curve' 曲がる 球（体を ひねる）・'split' 分身の 球・'big' 重い 球・'call' しかけを よぶ（両手を 広げる）
//     'stretch' いっぱいに のばして とどいた・'miss' とどかず つんのめる（face の 方へ。u 0→1 で、のばす → もどる）
//     'shell' ★2 だけ: 甲羅を 前に 出して、強い 球を はね返す（u .45 で 当たって 光る）
//     'hit' … ふりぬき（u 0→1。from: 'high' などを わたすと、その ためから つながる）
//   部品の かき方は tennis-boss-a.js（★1〜3）・tennis-boss-b.js（★4・5）。部品の ざひょうは、足もとの まん中が (0, 0)・上が マイナス
import { TAU, INK, sin, cos, cl, mix, ease, out, mk, dprOf, ell, hexA, starPath, store, rad } from './tennis-kit.js';
import { useBoss } from './tennis-court.js';
import { HORN, CRAB, MASK } from './tennis-boss-a.js';
import { TUSK, LION } from './tennis-boss-b.js';

export const BOSSES = [null, { id: 'horn', name: '岩角のドルガン' }, { id: 'crab', name: '鬼甲羅のガザン' }, { id: 'mask', name: '夢幻のネムラ' }, { id: 'tusk', name: '氷牙のグラモス' }, { id: 'lion', name: '天輪のソルヴァン' }];
export const BOSS_TALL = 8; // 高さ（マス）の めやす
const RIG = [null, HORN, CRAB, MASK, TUSK, LION], TALL = 560; // 部品の 絵の 高さ（ドット）
// 次の 球の 色（ラケットの 光。かまえと いっしょに 見分ける）
export const TELL = { wind: '#ff9a3c', fast: '#ff4a4a', drop: '#f4f8ff', call: '#9ff0ff', high: '#5cc8ff', curve: '#6dff8a', split: '#c07aff', big: '#ffd84a' };

// ───── ポーズ ─────
// R … ラケットの 手 [外へ, 下へ, ラケットの 向き（度。0 外・-90 上・90 下）]・L … もう 一方の 手（かたからの いち。1 ＝ うでの 長さ）
//   lean かたむき（＋は ラケットの 方へ）・sq のびちぢみ・hx, hy, hr 頭・jaw 口・rise 上へ
const K = {
  idle: { R: [0.58, 0.5, -64], L: [0.5, 0.62, -50], lean: 0, sq: 1, hx: 0, hy: 0, hr: 0, rise: 0 },
  wind: { R: [0.92, -0.3, -28], L: [-0.15, 0.42, -80], lean: 0.1, sq: 0.97, hx: 6, hy: 2, hr: 0.06, rise: 0 },
  high: { R: [0.62, 0.86, 62], L: [0.66, 0.3, -30], lean: 0.05, sq: 0.86, hx: 0, hy: -10, hr: -0.05, rise: 0 },
  fast: { R: [0.5, -0.86, -128], L: [0.95, -0.1, -20], lean: 0.2, sq: 1.06, hx: 12, hy: -8, hr: 0.14, rise: 6 },
  drop: { R: [-0.1, 0.34, -12], L: [0.3, 0.52, -60], lean: -0.13, sq: 0.88, hx: -12, hy: 12, hr: -0.08, rise: 0 },
  call: { R: [1, -0.5, -40], L: [1, -0.5, -40], lean: 0, sq: 1.08, hx: 0, hy: -14, hr: 0, rise: 14 },
  curve: { R: [0.9, 0.12, -70], L: [0.75, -0.25, -60], lean: -0.09, sq: 0.98, hx: -8, hy: 0, hr: -0.12, rise: 0 },
  split: { R: [0.8, -0.52, -58], L: [0.8, -0.52, -58], lean: 0, sq: 1.02, hx: 0, hy: -4, hr: 0, rise: 6 },
  big: { R: [0.16, -0.92, -92], L: [0.16, -0.9, -92], lean: 0, sq: 1.07, hx: 0, hy: 4, hr: 0, rise: 22 },
  stretch: { R: [1, 0.22, 4], L: [0.9, -0.3, -30], lean: 0.3, sq: 0.9, hx: 20, hy: 6, hr: 0.16, rise: 0 },
  miss: { R: [0.98, 0.62, 24], L: [0.8, 0.5, 20], lean: 0.44, sq: 0.76, hx: 26, hy: 30, hr: 0.34, rise: -8 },
  shell: { R: [0.3, 0.7, 30], L: [0.3, 0.7, 30], lean: 0.1, sq: 0.84, hx: 0, hy: 34, hr: 0, rise: 0 },
  hurt: { R: [0.85, 0.2, -10], L: [0.85, -0.05, -40], lean: -0.13, sq: 0.94, hx: -14, hy: -8, hr: -0.2, rise: 0 },
  dizzy: { R: [0.45, 0.88, 40], L: [0.42, 0.88, 60], lean: 0, sq: 0.92, hx: 0, hy: 16, hr: 0, rise: 0 },
  down: { R: [0.7, 0.92, 14], L: [0.62, 0.92, 40], lean: 0.12, sq: 0.8, hx: 12, hy: 44, hr: 0.3, rise: -14 },
  win: { R: [0.6, -0.72, -72], L: [0.62, -0.68, -70], lean: 0, sq: 1.03, hx: 0, hy: -8, hr: 0, rise: 8 },
};
// ふりぬき: ためた 形 → 当たる 所 → ふりきり → もどる
const SWING = {
  wind: [{ R: [0.42, -0.12, -100], lean: -0.03, sq: 1.02 }, { R: [-0.35, 0.36, -178], lean: -0.13, sq: 0.95 }],
  high: [{ R: [0.86, 0.05, -4], lean: 0.02, sq: 1.05 }, { R: [0.36, -0.86, -92], lean: -0.05, sq: 1.1, rise: 16 }],
  fast: [{ R: [0.7, -0.2, -60], lean: 0, sq: 1.04 }, { R: [-0.2, 0.6, -210], lean: -0.2, sq: 0.9 }],
  drop: [{ R: [0.1, 0.3, -30], lean: -0.1, sq: 0.92 }, { R: [0.3, 0.1, -60], lean: -0.05, sq: 1 }],
  curve: [{ R: [0.6, -0.2, -120], lean: 0.04, sq: 1 }, { R: [-0.3, 0.1, -205], lean: 0.13, sq: 0.97 }],
  split: [{ R: [0.4, -0.1, -100], L: [0.4, -0.1, -100], lean: 0, sq: 1.05 }, { R: [-0.1, 0.4, -170], L: [-0.1, 0.4, -170], lean: 0, sq: 0.93 }],
  big: [{ R: [0.3, -0.2, -70], L: [0.3, -0.2, -70], lean: 0, sq: 1.02, rise: 10 }, { R: [0.22, 0.66, 50], L: [0.24, 0.66, 50], lean: 0, sq: 0.8, hy: 20 }],
};
const blend = (a, b, q) => { const o = {}; for (const k in a) { const v = b[k] ?? a[k]; o[k] = Array.isArray(a[k]) ? a[k].map((w, i) => mix(w, v[i], q)) : mix(a[k], v, q); } return o; };
const back = (u) => { u = cl(u) - 1; return 1 + u * u * (2.4 * u + 1.4); }; // 少し 行きすぎて もどる

export function poseOf(pose, u, t, face, from) {
  u = cl(u); const s = sin(t / 620), w = sin(t / 620 - 0.7); let q = blend(K.idle, K.idle, 0), a = {}, tell = null, amt = 0, eye = 'n', swing = null;
  q.R[1] += s * 0.03; q.L[1] += w * 0.03; q.R[2] += s * 4; q.sq += s * 0.012; q.hy += w * 3;
  if (pose === 'move') { const m = sin(t / 110); q.lean = -0.09 * face; q.rise = Math.abs(m) * 12; q.sq = 1 + Math.abs(m) * 0.03 - 0.015; a.step = t / 110; q.R[2] += m * 8; q.hr = -0.04 * face; }
  if (TELL[pose]) { q = blend(q, K[pose], back(u * 1.25)); tell = TELL[pose]; amt = ease(u); eye = pose === 'big' ? 'roar' : u > 0.3 ? 'glare' : 'n'; const j = ease(u * 2 - 1) * 2.2; q.hx += sin(t / 17) * j; q.R[2] += sin(t / 21) * j; if (pose === 'curve') q.R[2] -= u * u * 40; }
  if (pose === 'hit') { const f = SWING[from] ? from : 'wind', k0 = K[f], [k1, k2] = SWING[f], A = blend(k0, k1, 1), B = blend(A, k2, 1); q = u < 0.18 ? blend(k0, A, u / 0.18) : u < 0.42 ? blend(A, B, out((u - 0.18) / 0.24)) : blend(B, q, ease((u - 0.5) / 0.5)); tell = TELL[f]; amt = cl(1 - u * 1.8); eye = u < 0.55 ? 'roar' : 'n'; swing = u < 0.6 ? { f, u } : null; }
  if (pose === 'stretch' || pose === 'miss') { const k = K[pose], e = ease(u / 0.22) * (1 - ease((u - 0.62) / 0.38)); q = blend(q, K.stretch, ease(u / 0.16) * (1 - ease((u - 0.62) / 0.38))); if (k !== K.stretch) q = blend(q, k, e * ease((u - 0.1) / 0.16)); eye = pose === 'miss' ? 'hurt' : u < 0.5 ? 'glare' : 'n'; if (pose === 'miss' && u < 0.6) q.hx += sin(t / 16) * 4; }
  if (pose === 'shell') { const e = ease(u / 0.34) * (1 - ease((u - 0.72) / 0.28)), b = u < 0.45 ? 0 : cl(1 - (u - 0.45) * 2.6); q = blend(q, K.shell, e); a.shell = e; a.bang = b; q.lean -= b * 0.16; eye = 'glare'; }
  if (pose === 'hurt') { const e = 1 - ease(u); q = blend(q, K.hurt, u < 0.15 ? u / 0.15 : e); eye = u < 0.8 ? 'hurt' : 'n'; a.flash = cl(1 - u * 3.2); q.hx += sin(t / 14) * 7 * e; }
  if (pose === 'dizzy') { q = blend(q, K.dizzy, 1); const c = t / 520; q.lean = sin(c) * 0.08; q.hx = sin(c) * 16; q.hr = cos(c) * 0.14; q.hy += sin(c * 2) * 4; eye = 'dizzy'; a.stars = 1; }
  if (pose === 'down') { const e = u < 0.5 ? ease(u * 2) : 1; q = blend(q, K.down, e); q.hy += u > 0.5 ? sin((u - 0.5) * 12) * 5 * (1 - u) : 0; eye = u < 0.35 ? 'hurt' : 'shut'; a.dim = ease(u * 1.6 - 0.6); }
  if (pose === 'win') { const m = Math.abs(sin(t / 260)); q = blend(q, K.win, ease(u * 3 + (u ? 0 : 1))); q.rise += m * 20; q.sq += m * 0.03; q.R[2] += sin(t / 170) * 10; eye = 'roar'; }
  return { ...q, ...a, tell, amt, eye, swing, face };
}

// ───── 部品を おく どうぐ ─────
const kept = store(150);
const EYES = ['n', 'glare', 'roar', 'hurt', 'dizzy', 'shut'];
// 部品の 名前の 後ろの '@' は 顔（EYES）で かわる
const partKey = (B, n, s) => `${B.id}|${n}|${s}`;
function sprite(B, name, s) {  const [n, e] = name.split('@'), P = B.parts[n], [x0, y0, x1, y1] = P.box; return kept(partKey(B, name, s), (x1 - x0) * s, (y1 - y0) * s, (x) => { x.setTransform(s, 0, 0, s, -x0 * s, -y0 * s); P.draw(x, e || 'n'); }); }
const levels = [0.3, 0.45, 0.65, 0.9, 1.2];
const level = (need) => levels.find((l) => l >= need * 0.92) || levels.at(-1);
class Hand {
  constructor(x, B, s, q, t) { this.x = x; this.B = B; this.s = s; this.q = q; this.t = t; }
  put(name, X = 0, Y = 0, r = 0, sx = 1, sy = sx) { const { x, B, s } = this, P = B.parts[name.split('@')[0]], c = sprite(B, name, s), [x0, y0, x1, y1] = P.box; const plain = !r && sx === 1 && sy === 1; if (!plain) { x.save(); x.translate(X, Y); if (r) x.rotate(r); if (sx !== 1 || sy !== 1) x.scale(sx, sy); x.drawImage(c, x0, y0, x1 - x0, y1 - y0); x.restore(); } else x.drawImage(c, X + x0, Y + y0, x1 - x0, y1 - y0); }
  at(X, Y, r, f, sx = 1, sy = 1) { const x = this.x; x.save(); x.translate(X, Y); if (r) x.rotate(r); if (sx !== 1 || sy !== 1) x.scale(sx, sy); f(); x.restore(); }
  // 右がわ 1・左がわ -1（左は かがみ）。中は 「外が ＋」の ざひょう
  side(s, f) { const x = this.x; x.save(); if (s < 0) x.scale(-1, 1); f(); x.restore(); }
  // うで: かた (X, Y) から 手まで。2つの 部品（up・fore）を 曲げて つなぐ。→ 手の いち
  arm(X, Y, [hx, hy], l1, l2, up, fore, bend = 1) {
    const R = l1 + l2; let dx = hx * R, dy = hy * R, d = Math.hypot(dx, dy) || 1; const m = R * 0.985; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const lo = Math.abs(l1 - l2) + 6; if (d < lo) { dx *= lo / d; dy *= lo / d; d = lo; }
    const a = Math.atan2(dy, dx), b = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * bend, ex = X + cos(a + b) * l1, ey = Y + sin(a + b) * l1; this.put(up, X, Y, a + b); this.put(fore, ex, ey, Math.atan2(Y + dy - ey, X + dx - ex)); return [X + dx, Y + dy];
  }
  // ラケットの 光（次の 球の 色）
  shine(X, Y, r) { const { q, x } = this; if (q.tell && q.amt > 0.02) { const c = lamp(q.tell), R = r * (1 + 0.12 * sin(this.t / 60)) * (0.6 + q.amt * 0.9); x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha *= Math.min(1, q.amt * 1.1); x.drawImage(c, X - R, Y - R, R * 2, R * 2); x.restore(); this.mark = [X, Y]; } }
}
const lamp = (c) => kept(`lamp${c}`, 128, 128, (x) => { x.fillStyle = rad(x, 64, 64, 64, [0, 'rgba(255,255,255,.95)'], [0.22, hexA(c, 0.8)], [0.6, hexA(c, 0.28)], [1, hexA(c, 0)]); x.fillRect(0, 0, 128, 128); });

// 部品を 先に 作る（1回で 数こ。できたら true）。need … 細かさ（bossNeed）。走る 間に 画面の 大きさが 変わっても、少しずつ 作り直す
const ready = new Map(); // ★ → できて いる 細かさ
export function warmBoss(star, need = 0.5, ms = 7) {
  const B = RIG[star]; if (!B) return true; const s = level(need), now = () => (globalThis.performance ? performance.now() : 0), t0 = now();
  for (const n in B.parts) for (const e of B.parts[n].face ? EYES : ['']) { const name = e ? `${n}@${e}` : n; if (kept.has(partKey(B, name, s))) continue; sprite(B, name, s); if (now() - t0 > ms) return false; }
  ready.set(star, s); return true;
}
const TOP = 640; // ラケットを 上げた 時の 高さ（ドット。high が ある ボスは それ）。画面の 上に 入る 大きさに する
const zoomOf = (V, B, Y, k, big) => { const z = (k * BOSS_TALL * big * (B.k || 1)) / TALL; return Math.max(z * 0.45, Math.min(z, (Y - 2) / ((V.w && B.high) || TOP), V.portrait ? (Y - V.safe.top + 8) / -(B.topY || -520) : 9)); }; // 縦の 画面: 頭が 体力の 帯に かくれない 大きさ
// ★と 見え方に 合う 細かさ（warmBoss の 2つ目に わたす）。d … canvas の 1px が 何ドットか
export const bossNeed = (V, star = 1, d = 1, y = 12) => { const [, Y, k] = V.pt(0, y); return zoomOf(V, RIG[star], Y, k, 1) * d; };

export function drawBoss(ctx, V, { star = 1, x = 0, y = 12, t = 0, pose = 'idle', u = 0, face = 0, hp = 1, from, big = 1 } = {}) {
  star = cl(Math.round(star), 1, 5); const B = RIG[star], [X0, Y, k] = V.pt(x, y), z = zoomOf(V, B, Y, k, big), need = z * dprOf(ctx), q = poseOf(pose, u, t, Math.sign(face), from); q.hp = hp; let s = level(need); const r0 = ready.get(star); if (r0 && r0 !== s && !warmBoss(star, need, 3)) s = r0;
  const side = TELL[pose] || ['hit', 'stretch', 'miss', 'shell'].includes(pose) ? (face < 0 ? 1 : -1) : 0, flip = side || -1; // ラケットの 手: ふだんは 画面の 左
  const tip = X0 + side * (B.grip(q.R)[0] + 320 * Math.max(0, cos((q.R[2] * Math.PI) / 180))) * z, X = V.w ? X0 - Math.max(0, tip - V.w + 3) + Math.max(0, 3 - tip) : X0; // のばした ラケットが 画面の はしで 切れない ように、体を 内がわへ
  // かげ
  ctx.save(); ctx.fillStyle = 'rgba(12,6,30,.38)'; ell(ctx, X, Y, (B.wide || 190) * z, (B.wide || 190) * z * Math.max(0.16, V.tilt * 0.3), 'rgba(12,6,30,.38)');
  ctx.translate(X, Y); ctx.scale(z, z);
  const one = (dx, al) => { ctx.save(); if (al < 1) ctx.globalAlpha *= al; ctx.translate(dx, -q.rise); ctx.scale(1 / Math.sqrt(q.sq), q.sq); const d = new Hand(ctx, B, s, q, t); if (flip > 0) ctx.scale(-1, 1); B.rig(d, q, t); ctx.restore(); };
  if (q.tell === TELL.split && pose !== 'hit') for (const e of [-1, 1]) one(e * 150 * ease(u) + sin(t / 90 + e) * 4, 0.34 * ease(u)); // 分身
  one(0, 1);
  if (q.flash > 0.02) { ctx.globalCompositeOperation = 'lighter'; const r = 260; ctx.globalAlpha = q.flash * 0.8; ctx.drawImage(lamp('#ffd0a0'), -r, -r * 1.55, r * 2, r * 2); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (q.tell === TELL.big && pose === 'big') orb(ctx, u, t, B);
  if (q.bang > 0.01) bang(ctx, q.bang, flip);
  if (q.swing) arc(ctx, q.swing, q.tell, B, flip, t);
  if (q.stars) for (let i = 0; i < 5; i++) { const a = t / 380 + (i * TAU) / 5, sx = cos(a) * 110, sy = (B.topY || -520) + 10 + sin(a) * 26, r = 24 + sin(a) * 6; starPath(ctx, sx, sy, r, 0.46); ctx.fillStyle = i % 2 ? '#fff0a0' : '#ffcf3d'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fill(); }
  ctx.restore();
}
// 甲羅に 当たって はね返る 光: 六角の 板が 広がり、火花が ちる
function bang(x, b, s) {
  const e = out(1 - b), X = s * 150, Y = -230; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = b; const r = 230; x.drawImage(lamp('#ffc46a'), X - r, Y - r, r * 2, r * 2); x.globalCompositeOperation = 'source-over'; x.lineJoin = x.lineCap = 'round';
  for (const [k, c, w] of [[1, '#ffffff', 16], [0.72, '#ffd24a', 11]]) { x.beginPath(); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.52, d = (130 + e * 170) * k; x.lineTo(X + cos(a) * d, Y + sin(a) * d); } x.closePath(); x.strokeStyle = c; x.lineWidth = w * b; x.stroke(); }
  x.strokeStyle = '#fff6d0'; x.lineWidth = 10 * b; x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.2, d = 120 + e * 190; x.moveTo(X + cos(a) * d, Y + sin(a) * d); x.lineTo(X + cos(a) * (d + 70), Y + sin(a) * (d + 70)); } x.stroke(); x.restore();
}
// 止まった 1枚（終わりの 部屋・家族の 絵）: 高さ h ドット・1ドット 8px。足もとは いちばん 下
const stills = new Map();
export function bossStill(star, h = 60) {
  const key = `${star}|${h}`; let c = stills.get(key); if (c) return c; const H = h * 8, W = Math.round(H * 1.3); c = mk(W, H); const B = RIG[star], z = (H - 16) / TOP; drawBoss(c.getContext('2d'), { portrait: false, tilt: 0.5, safe: { top: 0 }, pt: () => [W / 2, H - 14, (z * TALL) / (BOSS_TALL * (B.k || 1))] }, { star, t: 700 }); c.res = 8; c.sw = Math.round(h * 0.5); stills.set(key, c); return c;
}
// 大技の 玉: 頭の 上で ふくらむ
function orb(x, u, t, B) {
  const Y = Math.max((B.topY || -520) - 70, -TOP + 50), r = 20 + ease(u) * 92, R = r * 2.4; x.save(); x.globalCompositeOperation = 'lighter'; x.drawImage(lamp(B.orb || '#ffd84a'), -R, Y - R, R * 2, R * 2); x.globalCompositeOperation = 'source-over'; ell(x, 0, Y, r * 1.1, r * 1.1, rad(x, 0, Y, r * 1.1, [0, '#ffffff'], [0.45, '#fffbe0'], [0.75, B.orb || '#ffd84a'], [1, hexA(B.orb || '#ffd84a', 0.2)]));
  x.lineCap = 'round'; for (let i = 0; i < 8; i++) { const q = (t / 500 + i / 8) % 1, a = i * 2.4 + t / 900, d = r * (3.2 - q * 2.2); x.globalAlpha = q; x.strokeStyle = '#fff6d0'; x.lineWidth = 7; x.beginPath(); x.moveTo(cos(a) * d, Y + sin(a) * d); x.lineTo(cos(a) * (d + 34), Y + sin(a) * (d + 34)); x.stroke(); } x.restore();
}
// ふった あとの 光の おび: ラケットが 通った 所（少し 前からの ポーズを たどる）
function arc(x, { f, u }, c, B, flip, t) {
  const L = [], M = [], n = 9, a = cl((0.62 - u) / 0.3); if (a <= 0) return; for (let i = 0; i <= n; i++) { const w = u - 0.2 * (1 - i / n); if (w < 0) continue; const q = poseOf('hit', w, t, 0, f), g = (q.R[2] * Math.PI) / 180, [X, Y] = B.grip(q.R); L.push([X + cos(g) * 262, Y + sin(g) * 262]); M.push([X + cos(g) * mix(250, 120, i / n), Y + sin(g) * mix(250, 120, i / n)]); } if (L.length < 3) return;
  x.save(); if (flip < 0) x.scale(-1, 1); x.globalAlpha = a; for (const [k, col] of [[1, hexA(c, 0.5)], [0.6, hexA(c, 0.85)], [0.26, '#ffffff']]) { x.beginPath(); for (const p of L) x.lineTo(p[0], p[1]); for (let i = L.length - 1; i >= 0; i--) x.lineTo(mix(L[i][0], M[i][0], k), mix(L[i][1], M[i][1], k)); x.closePath(); x.fillStyle = col; x.fill(); } x.restore();
}
useBoss(drawBoss);
