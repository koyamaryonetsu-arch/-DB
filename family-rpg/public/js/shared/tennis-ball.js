// テニスの 球と 動きの 計算（画面と サーバーで 同じ 物。表 data/tennis.js）
//   球 b: { id, by 打った 番（ボス … 'B'・光の壁 … 'W'）, side 受ける 組, kind, t0, t1 ちょうどよい 時こく, from:[x,y,z], to:[x,y], h 山の 高さ, curve 曲がり, pow 0〜3, fly 落ちずに 飛ぶ（ボスへ）, form 技, fakes:[横の ずれ…], for ねらわれた 番, only その 人だけ, heavy, n 何回目の 打ち合い }
//   居場所は 時こくだけで きまる（どの 画面でも 同じ 所）。印（to）の 少し 手前で 1回 はずんで、t1 に 印の 上へ 腰の 高さで 来る。t1 + late に 2回目に 落ちる
import { HALF, DEEP, BOSS_Y, TIMING, REACH, LUNGE, SPEED, FAST, SLOW, NARROW } from './data/tennis.js';

export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const r2 = (v) => Math.round(v * 100) / 100, BOUNCE = 0.8;
export const sgn = (team) => (team ? -1 : 1); // 組 1 は 左右と 前後が さかさま
export function ballAt(b, t) {
  const D = b.t1 - b.t0, u = (t - b.t0) / D, [x0, y0, z0 = 1] = b.from, [x1, y1] = b.to, end = TIMING.late, w = Math.max(0, u), bend = (b.curve || 0) * Math.sin(Math.PI * cl(w));
  if (b.fly) { const k = cl(u); return { x: x0 + (x1 - x0) * k + bend, y: y0 + (y1 - y0) * k, z: z0 + (2.2 - z0) * k + 4 * b.h * k * (1 - k), u }; }
  const over = cl((t - b.t1 - end) / 900), k = Math.min(w, 1 + end / D) + over * 0.25; let z;
  if (w < BOUNCE) { const v = w / BOUNCE; z = z0 * (1 - v) + 4 * b.h * v * (1 - v); } else if (!over) { const tb = b.t0 + D * BOUNCE, v = (t - tb) / (b.t1 + end - tb); z = 4 * 1.15 * v * (1 - v); } else z = 0.35 * Math.abs(Math.sin(over * 6.28)) * (1 - over);
  return { x: x0 + (x1 - x0) * k + bend, y: y0 + (y1 - y0) * k, z: Math.max(0, z), u };
}
export const bounceAt = (b) => b.t0 + (b.t1 - b.t0) * BOUNCE;
// 早い・おそい → 'just' | 'good' | 'weak' | null（空振り・もう おそい）
export function timingOf(b, t) { const d = t - b.t1; return Math.abs(d) <= TIMING.just ? 'just' : Math.abs(d) <= TIMING.good ? 'good' : d >= -TIMING.early && d <= TIMING.late ? 'weak' : null; }
// とどくか: 'ok' | 'far'（体が 寄って 弱い 返し）| null
export function reachOf(b, x, y, more = 0) { const d = Math.hypot(b.to[0] - x, b.to[1] - y); return d <= REACH + more ? 'ok' : d <= REACH + LUNGE + more ? 'far' : null; }
// どの 強さの 球に なるか（combo … 連打の 技の のこり。heavy な 球は 弱い 返しに）
export function qualityOf(b, t, x, y, { long = 0, combo = 0, skill = false } = {}) { const q = timingOf(b, t), r = reachOf(b, x, y, long); return !q || !r ? null : skill || combo ? 'just' : b.heavy || r === 'far' ? 'weak' : q; }

// 上の 段の 職業（up … data/job-tier.js）の 技の 球は、少し 速く・大きく 曲がる
const fastBy = (up) => 1 + ((up || 1) - 1) / 2;
// 打った 球。h … { i 番, team, x, y, t 打った 時こく, kind 'hit'|'high'|'skill', ax, ay 方向（自分から 見て 右・前が プラス）, q 'just'|'good'|'weak', form, up 技の 大きさ }
//   長い 打ち合いは だんだん 速く なる（いつまでも 終わらない 試合に しない）
//   c … { fast 球の 速さ, wind [横, 前], boss: ボス戦か, id 新しい 球の 番号, n 何回目の 打ち合い }。乱数は つかわない（どの 画面でも 同じ 球）
export function shotOf(h, c) {
  const S = sgn(h.team), ax = cl(h.ax || 0, -1, 1), ay = cl(h.ay || 0, -1, 1), t0 = Math.round(h.t), from = [r2(h.x), r2(h.y), 1], q = h.kind === 'skill' ? 'just' : h.q, N = c.n || 0, sp = (c.fast || 1) * (1 + Math.min(0.2, N * 0.01) + cl((N - 16) * 0.02, 0, 0.5) + cl((N - 40) * 0.02, 0, 0.6)), least = 900 - cl((N - 16) * 12, 0, 240) - cl((N - 40) * 6, 0, 200), f = h.kind === 'skill' ? h.form : '';
  const mk = ({ d, ...o }) => ({ id: c.id, by: h.i, side: 1 - h.team, t0, t1: t0 + Math.round(cl(d, least, 1900)), from, curve: 0, pow: { just: 2, good: 1, weak: 0 }[q], kind: q === 'weak' ? 'weak' : h.kind, n: c.n || 0, ...(f ? { form: f, pow: 3 } : {}), ...o, to: o.to.map(r2), h: r2(o.h) });
  if (c.boss) { // ボスへ: 方向で 右・左を ねらう。落ちずに 体へ とどく
    const to = [ax * 3.9, BOSS_Y];
    if (f) return mk({ fly: 1, to, h: f === 'drop' ? 7 : 0.9, curve: f === 'sweep' ? (ax < 0 ? -3 : 3) : 0, d: f === 'drop' ? 1500 : 900, ...(f === 'storm' ? { fakes: [-2.2, 2.2] } : {}) });
    return mk({ fly: 1, to, h: h.kind === 'high' ? 4.6 : 0.8, d: h.kind === 'high' ? 1450 : q === 'just' ? 900 : q === 'good' ? 1050 : 1350 });
  }
  // 対戦: 方向を 入れない 時は、少しだけ 自分と 反対の 横へ
  const wx = (c.wind?.[0] || 0) * 0.9, off = Math.abs(ax) < 0.25 ? -Math.sign(h.x * S || 1) * 1.3 : 0, X = (w) => cl((ax * w + off) * S + wx, -HALF + 0.5, HALF - 0.5), dist = (y) => Math.abs(y * S - h.y);
  if (f) {
    const o = { to: [X(4.1), (ay < -0.5 ? 5.5 : 9.2) * S], h: 0.75, d: 1000 }, e = (Math.abs(ax) < 0.25 ? -Math.sign(h.x * S || 1) : Math.sign(ax)) * S;
    if (f === 'rush') Object.assign(o, { heavy: 1, d: 960 }); else if (f === 'shot') o.d = 900; else if (f === 'sweep') Object.assign(o, { to: [e * 4.5, 6.4 * S], curve: -e * 2.6 }); else if (f === 'storm') Object.assign(o, { d: 1080, fakes: o.to[0] > 0 ? [-5.2, -2.6] : [5.2, 2.6] }); else if (f === 'drop') Object.assign(o, { to: [X(4.1), 9.8 * S], h: 9, d: 1700 });
    if (h.up > 1 && ['rush', 'shot', 'sweep', 'storm', 'drop'].includes(f)) { const v = fastBy(h.up); o.curve = (o.curve || 0) * h.up; return { ...mk(o), t1: t0 + Math.round(cl(o.d, least, 1900) / v) }; }
    return mk(o);
  }
  if (h.kind === 'high') return mk({ to: [X(4.1), (q === 'weak' ? 6.4 : q === 'just' ? 10.2 : 9.4) * S], h: q === 'weak' ? 3.4 : 4.4, d: q === 'just' ? 1500 : 1720 });
  if (q === 'weak') return mk({ to: [X(2.6), 5.6 * S], h: 2.4, d: 1560 });
  const y = ay > 0.5 ? 10 : ay < -0.5 ? 3.9 : 8.6, drop = ay < -0.5;
  return mk({ to: [X(q === 'just' ? 4.2 : 3.8), y * S], h: drop ? 1.5 : 1 + Math.max(0, 0.03 * (18 - dist(y))), d: drop ? 1120 : (Math.hypot(dist(y), ax * 3) / ((q === 'just' ? 19 : 15.2) * sp)) * 1000 });
}

// 動く: p { x, y, vx, vy }、d … 方向（世界の 向き）、o … { team, fast, slow, ice, wind, half, k }
export function moveOf(p, d, dt, o = {}) {
  const v = SPEED * (o.fast ? FAST : 1) * (o.slow ? SLOW : 1) * (o.k ?? 1), k = 1 - Math.exp(-dt * (o.ice ? 1.9 : 16));
  p.vx += (d.x * v - p.vx) * k; p.vy += (d.y * v - p.vy) * k;
  p.x += (p.vx + (o.wind?.[0] || 0) * 1.3) * dt; p.y += (p.vy + (o.wind?.[1] || 0) * 1.3) * dt;
  bound(p, o.team, o.half);
}
export function bound(p, team, half = HALF) { const S = sgn(team), X = half < HALF ? half + 0.2 : HALF + 1.2, y = p.y * S, x = p.x; p.x = cl(x, -X, X); p.y = cl(y, -DEEP - 1.4, -0.9) * S; if (p.x !== x) p.vx = 0; if (p.y * S !== y) p.vy = 0; }
export const onIce = (ice, x, y) => !!ice?.some((q) => Math.hypot(q[0] - x, q[1] - y) < q[2]);
// しかけ e { k: 'ice'|'wind'|'half', t1 始まり, t2 終わり, d 氷の 丸か 風の 向き } の、今の 形（絵の drawCourt の shape と 同じ）
export function shapeAt(e, t) {
  if (!e || t < e.t1 - 700 || t > e.t2 + 700) return { half: HALF, ice: [], wind: [0, 0] };
  const u = cl(Math.min((t - e.t1 + 700) / 700, (e.t2 + 700 - t) / 700)), on = t >= e.t1 && t <= e.t2;
  return { half: e.k === 'half' ? HALF + (NARROW - HALF) * u : HALF, ice: e.k === 'ice' ? (u < 1 ? e.d.map(([x, y, r]) => [x, y, r * u]) : e.d) : [], wind: e.k === 'wind' && on ? e.d : [0, 0] };
}
