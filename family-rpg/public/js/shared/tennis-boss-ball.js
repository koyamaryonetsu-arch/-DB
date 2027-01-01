// テニスの ボス戦の 計算（画面と サーバーで 同じ 物。表 data/tennis-boss.js）: ボスへの 球・ボスの 居場所・ボスの 手が とどくか
import { HALF, FIRE_AT } from './data/tennis.js';
import { TO_BOSS, TEMPO } from './data/tennis-boss.js';
import { cl, ballAt, lateOf, BOUNCE } from './tennis-ball.js';

const r2 = (v) => Math.round(v * 100) / 100, W = TO_BOSS;
export const tempo = (n, k = 'ball') => Math.min(TEMPO[k][1], 1 + TEMPO[k][0] * (n || 0) + (k === 'boss' ? TEMPO.more * Math.max(0, (n || 0) - TEMPO.long) : 0));
// ボスへの 球（h・c は tennis-shot.js の shotOf と 同じ。乱数は つかわない）: 左右と 前後で ねらい、ボスの コートで 1回 はずむ
export function bossShot(h, c) {
  const ax = cl(h.ax || 0, -1, 1), ay = cl(h.ay || 0, -1, 1), t0 = Math.round(h.t), how = h.how || 'ground', serve = how === 'serve', f = !serve && h.kind === 'skill' ? h.form : '', q = f ? 'just' : h.q, smash = how === 'smash' && h.kind === 'hit' && q !== 'weak', soft = !serve && h.kind === 'soft', n = c.n || 0, sp = tempo(n);
  const off = Math.abs(ax) < 0.25 ? -Math.sign(h.x || 1) * 1.1 : 0, X = (w) => cl(ax * w + off + (c.wind?.[0] || 0) * 0.9, -HALF + 0.3, HALF - 0.3), least = W.least[smash ? 'smash' : how === 'volley' ? 'volley' : 'ground'] / Math.sqrt(sp);
  const mk = (d, to, high, o = {}) => ({ id: c.id, by: h.i, side: 1, t0, t1: t0 + Math.round(cl(d, least, 1900)), from: [r2(h.x), r2(h.y), r2(h.z || 1)], to: to.map(r2), h: high, curve: 0, pow: smash || f ? 3 : soft ? 0 : { just: 2, good: 1, weak: 0 }[q], kind: serve ? 'serve' : smash ? 'smash' : soft ? 'soft' : q === 'weak' ? 'weak' : h.kind, n, ...(c.run >= FIRE_AT.boss ? { fire: 1 } : {}), ...(f ? { form: f } : {}), ...o });
  const at = (v, x, y) => (Math.hypot(x - h.x, y - h.y) / (v * sp)) * 1000;
  if (serve) { const x = cl(-(Math.sign(h.x) || 1) * 2.4 + ax * 1.9, -HALF + 0.4, HALF - 0.4); return mk(q === 'weak' ? 1400 : at(W.serve * (q === 'just' ? 1.2 : 1), x, 8.4), [x, 8.4], q === 'weak' ? 2.4 : 0.9, { bk: 0.84 }); }
  if (f && W.form[f]) {
    const e = Math.abs(ax) < 0.25 ? -Math.sign(h.x || 1) : Math.sign(ax), v = 1 + ((h.up || 1) - 1) / 2, d = W.form[f] / v; // 上の 段の 職業（up）の 球は、少し 速く・大きく 曲がる
    const b = f === 'rush' ? mk(d, [X(3.8), 9], 0.8, { heavy: 1 }) : f === 'sweep' ? mk(d, [e * 4.9, 7.6], 0.8, { curve: r2(-e * 2 * (h.up || 1)), bk: 0.9 }) : f === 'storm' ? mk(d, [X(4), 9], 0.8, { fakes: X(4) > 0 ? [-5.2, -2.6] : [5.2, 2.6] }) : f === 'drop' ? mk(d, [X(3.8), 4.2], 9, { bk: 0.94 }) : mk(d, [X(4.2), 9.8], 0.7); return { ...b, t1: t0 + Math.round(d) };
  }
  if (soft) { const by = W.drop.by[q], bx = X(q === 'weak' ? 1.8 : 3.4), to = [h.x + (bx - h.x) / 0.93, h.y + (by - h.y) / 0.93]; return mk(W.drop.d[0] + Math.hypot(to[0] - h.x, to[1] - h.y) * W.drop.d[1], [cl(to[0], -HALF + 0.3, HALF - 0.3), to[1]], W.drop.h[q], { bk: 0.8, bp: 0.93 }); }
  if (h.kind === 'high') return q === 'weak' ? mk(1400, [X(2.4), 7.5], 3.6) : mk(W.high[q], [X(3.8), 10.5], W.high.h, { bk: W.high.bk });
  if (q === 'weak') return mk(1500, [X(2.2), 8], 4.4);
  if (smash) { const to = [X(4.4), ay < -0.5 ? 5 : ay > 0.5 ? 10 : 8]; return mk(at(W.smash, ...to), to, 0.1); }
  const to = [X(q === 'just' ? 4 : 3.5), ay > 0.5 ? 10.3 : ay < -0.5 ? 6.4 : how === 'ground' ? 9.3 : 8]; return mk(at(W[how === 'volley' ? 'volley' : q], ...to) * (h.back && how !== 'volley' ? 0.98 : 1), to, r2(0.8 + Math.max(0, 0.03 * (18 - to[1] + h.y))));
}
// ボスの 居場所: mv … 走る 道 [始まり, 着く 時こく, x0, y0, x1, y1, dash 空いた 方へ 先に 走って いる] の 列。どの 画面でも、時こくだけで 同じ 所に いる
export function bossAt(mv, t) { let m = mv[0]; for (const q of mv) if (q[0] <= t) m = q; const k = cl((t - m[0]) / Math.max(1, m[1] - m[0])); return { x: m[2] + (m[4] - m[2]) * k, y: m[3] + (m[5] - m[3]) * k, dx: k > 0 && k < 1 ? m[4] - m[2] : 0, go: k > 0 && k < 1, dash: m[6] }; }
export const secs = (L, dx, dy) => Math.hypot(dx / L.side, dy / (dy > 0 ? L.rear : L.fore)); // 走るのに かかる 秒
const NET = 5.2, TALL = 2.8, OVER = 0.9, ARM = 1.3; // これより 前に いる 時だけ、はずむ 前にも とる・ 手の とどく 高さ・頭の 上の 球に とどく きょり・打つ 時の、体と 球の 横の きょり
// 球 b を 取りに 行く: (x, y) から 時こく t に 走りだす。L … { side, fore, rear, reach, long }
//   → { t 打つ 時こく, x, y 立つ 所, a 着く 時こく, k 'ok' とどく・'far' のばして とどく・'miss' とどかない, s 球の 来る 側, at 球の 所, slack よゆう（秒） }
export function reachBall(L, b, x, y, t, soon = false) { // soon … つぎの 球も 来る ので、とれる いちばん 早い 所で
  const D = b.t1 - b.t0, end = b.fly ? 1 : 1 + (lateOf(b) * 0.8) / D, from = y < NET ? 0.3 : (b.bk || BOUNCE) - 0.05, best = {}; // k ごとに、よゆうの いちばん ある 所
  for (let i = 0; i <= 30; i++) {
    const w = from + ((end - from) * i) / 30, T = b.t0 + D * w, p = ballAt(b, T); if (T < t || p.y < 0.9 || p.z > TALL) continue; const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy), all = secs(L, dx, dy), has = (T - t) / 1000;
    for (const [k, r] of p.z > 2 && !b.fly ? [['ok', OVER], ['far', OVER + L.long]] : [['ok', L.reach], ['far', L.reach + L.long]]) { if (k === 'ok' && w > 1.001) continue; const s = has - all * Math.max(0, 1 - r / (d || 1)); if (!best[k] || (soon && best[k].slack > 0.04 ? 0 : s > best[k].slack)) best[k] = { t: T, p, dx, dy, d, all, has, slack: s, r }; }
  }
  const k = best.ok?.slack >= 0 ? 'ok' : best.far?.slack >= 0 ? 'far' : 'miss', q = k === 'ok' ? best.ok : best.far; if (!q) { const p = ballAt(b, b.t1); return { t: Math.max(t, b.t1), x, y, a: t, k: 'miss', s: Math.sign(p.x - x) || 1, at: [p.x, p.y], slack: -1 }; }
  const go = cl(Math.min(1 - Math.min(ARM, q.d) / (q.d || 1), q.all ? q.has / q.all : 0)); // できれば 球の すぐ 横まで
  return { t: q.t, x: x + q.dx * go, y: y + q.dy * go, a: t + q.all * go * 1000, k, s: Math.sign(q.dx) || 1, at: [q.p.x, q.p.y, q.p.z], slack: q.slack };
}
