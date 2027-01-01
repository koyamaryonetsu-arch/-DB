// テニスの 球と 動きの 計算（画面と サーバーで 同じ 物。表 data/tennis.js・打った 球を 作るのは tennis-shot.js）
//   球 b: { id, by 打った 番（ボス … 'B'・光の壁 … 'W'）, side 受ける 組, kind, t0, t1 ちょうどよい 時こく, from:[x,y,z], to:[x,y], h 山の 高さ, curve 曲がり, pow 0〜3, fly 落ちずに 飛ぶ（ボスへ）, form 技, fakes:[横の ずれ…], bow 曲がりが 後に よる わりあい, hop はずんだ 後の 山（対戦の 技「空から落ちる」。印の 所へ 落ちて くる）, late 2回目に 落ちるまで, quick 速く なった 球, dn 続けた ドロップの 数 [組0, 組1], bk はずむ 所（なければ BOUNCE）, for ねらわれた 番, only その 人だけ, heavy, n 何回目の 打ち合い }
//   居場所は 時こくだけで きまる（どの 画面でも 同じ 所）。印（to）の 少し 手前で 1回 はずんで、t1 に 印の 上へ 腰の 高さで 来る。t1 + late に 2回目に 落ちる
//   kind 'toss' … サーブの トス: その場で 上がって 落ちる。t1 が ちょうど よい 高さ
import { HALF, DEEP, TIMING, MASH, REACH, REACH_CPU, PULL, ARM, LUNGE, SPEED, FAST, SLOW, DASH, NARROW, AIR, SOFT, SHOW } from './data/tennis.js';

export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const BOUNCE = 0.8;
export const sgn = (team) => (team ? -1 : 1); // 組 1 は 左右と 前後が さかさま
export function ballAt(b, t) {
  const D = b.t1 - b.t0, u = (t - b.t0) / D, [x0, y0, z0 = 1] = b.from, [x1, y1] = b.to, end = lateOf(b), w = Math.max(0, u), bend = (b.curve || 0) * Math.sin(Math.PI * cl(w) ** (b.bow || 1));
  if (b.kind === 'toss') { const v = Math.max(0, t - b.t0) / (D * 0.6) - 1; return { x: x0, y: y0 + 0.3 * cl(w), z: Math.max(0, 3.5 - 2.3 * v * v), u }; }
  if (b.fly) { const k = cl(u); return { x: x0 + (x1 - x0) * k + bend, y: y0 + (y1 - y0) * k, z: z0 + ((b.kind === 'soft' ? 0.1 : 2.2) - z0) * k + 4 * b.h * k * (1 - k), u }; }
  const over = cl((t - b.t1 - end) / 900), k = goBy(b, Math.min(w, 1 + end / D)) + over * (b.bp ? 0.05 : 0.25); let z;
  const B = b.bk || BOUNCE; if (w < B) { const v = w / B; z = z0 * (1 - v) + 4 * b.h * v * (1 - v); } else if (b.hop && w < 1) { const v = (w - B) / (1 - B); z = 4 * b.hop * v * (1 - v) + 1.05 * v; } else if (b.hop && !over) z = 1.05 * (1 - (t - b.t1) / end); else if (!over) { const tb = b.t0 + D * B, v = (t - tb) / (b.t1 + end - tb); z = (b.kind === 'soft' ? 2.8 : 4.6) * v * (1 - v); } else z = 0.35 * Math.abs(Math.sin(over * 6.28)) * (1 - over);
  return { x: x0 + (x1 - x0) * k + bend, y: y0 + (y1 - y0) * k, z: Math.max(0, z), u };
}
// ドロップは はずんだ 後 あまり 進まない: 時間の わりあい w と、進んだ わりあいの 行き来（bp … はずむ 所までに 進む わりあい）
const goBy = (b, w) => { const B = b.bk || BOUNCE; return !b.bp ? w : w < B ? (w * b.bp) / B : b.bp + ((w - B) * (1 - b.bp)) / (1 - B); };
const timeBy = (b, k) => { const B = b.bk || BOUNCE; return !b.bp ? k : k < b.bp ? (k * B) / b.bp : B + ((k - b.bp) * (1 - B)) / (1 - b.bp); };
export const lateOf = (b) => b.late || (b.kind === 'soft' ? SOFT.late : TIMING.late); // t1 から 2回目に 落ちるまで
export const showAt = (b) => (b.fakes ? (b.form ? SHOW.storm : SHOW.fakes) : b.form === 'drop' ? SHOW.drop : 0); // 落ちる 印が 出る 時
export const bounceAt = (b) => b.t0 + (b.t1 - b.t0) * (b.bk || BOUNCE);
// 早い・おそい → 'just' | 'good' | 'weak' | null（空振り・もう おそい）
export function timingOf(b, t, T = TIMING) { const d = t - b.t1; return Math.abs(d) <= T.just ? 'just' : d >= -T.ahead && d <= T.good ? 'good' : d >= -T.early && d <= T.late ? 'weak' : null; }
// とどくか: 'ok' | 'far'（飛びついて 弱い 返し）| null
const near = (d, more, reach = REACH) => (d <= reach + more ? 'ok' : d <= reach + LUNGE + more ? 'far' : null);
// はずんだ 後の 球の 通り道で、(x, y) に いちばん 近い 所と 時こく
export function pathAt(b, x, y) {
  const D = b.t1 - b.t0, lo = b.hop ? 0.94 : (b.bk || BOUNCE) + 0.03, hi = 1 + (lateOf(b) - 30) / D, [x0, y0] = b.from, ux = b.to[0] - x0, uy = b.to[1] - y0, go = (k) => { const t = b.t0 + D * k, p = ballAt(b, t); return { t, x: p.x, y: p.y, d: Math.hypot(p.x - x, p.y - y) }; };
  if (!b.curve) return go(cl(timeBy(b, ((x - x0) * ux + (y - y0) * uy) / (ux * ux + uy * uy || 1)), lo, hi)); let m = go(lo); for (let i = 1; i <= 24; i++) { const q = go(lo + ((hi - lo) * i) / 24); if (q.d < m.d) m = q; } return m;
}
export const reachOf = (b, x, y, more = 0) => near(pathAt(b, x, y).d, more);
// ネットの 近く（たて y の 所）を、はずむ 前の 球が 通る 時こくと 場所。とれない 球は null。mid … 後ろでも とれる 分を ふくむ
export function airAt(b, y, mid = false) {
  if (b.fly || b.heavy || b.big || b.kind === 'toss') return null; const [, y0] = b.from, w = timeBy(b, (y - y0) / (b.to[1] - y0)), a = Math.abs(y); if (!(w > 0.12 && w < (b.bk || BOUNCE) - 0.04) || a > (mid ? AIR.mid : AIR.smash) || y * b.to[1] < 0) return null;
  const t1 = b.t0 + (b.t1 - b.t0) * w, p = ballAt(b, t1); return p.z > AIR.top || (p.z < AIR.hi && a > (mid ? AIR.mid : AIR.deep)) ? null : { t1, x: p.x, y, z: p.z, how: p.z >= AIR.hi && a <= AIR.smash ? 'smash' : p.z < AIR.low ? 'low' : 'volley' };
}
const RANK = { just: 3, good: 2, weak: 1 }, r2 = (v) => Math.round(v * 100) / 100;
// 打てるか → { q どの 強さの 球に なるか, how 'ground'|'volley'|'low'|'smash'|'serve', far 飛びついたか, t1 球が いちばん 近い 時こく, z, d きょり, at 当たる 所, to 吸いついた 後の 体の 所, back 体の 左に 来た（バックハンド）} | null
//   tp … ボタンを おした 時こく（強さは これで きまる。なければ t）・combo … 連打の 技の のこり・mash … むだに おした 数（MASH）・heavy な 球は 弱い 返しに・sure … 弱い 返しに ならない（対戦の 回復の 技の 間）・cpu … コンピューター（印の 近くで ふつうに 打つ だけ）
export function touchOf(b, t, x, y, { long = 0, combo = 0, skill = false, tp = t, cpu = false, mash = 0, sure = false } = {}) {
  if (b.kind === 'toss') { const q = timingOf(b, t) || (t > b.t0 + 200 ? 'weak' : null); return q && { q, how: 'serve', far: false, t1: b.t1, z: 2.5 }; }
  const S = sgn(b.side), side = cl(((b.to[0] - b.from[0]) * S * 1.2) / (Math.abs(b.to[1] - b.from[1]) || 1), -0.45, 0.45); // 体の まん中に 来た 球は、流れて いく 方の 手で
  const l = [], add = (q, d, how, t1, z, cx, cy, top) => {
    const wild = mash >= MASH.n && !skill, r = near(d, long, cpu ? REACH_CPU : wild ? MASH.reach[mash > MASH.n ? 1 : 0] : REACH); if (!q || !r || (wild && r === 'far')) return; const m = d > ARM && !cpu ? Math.min(PULL, d - ARM) / d : 0, X = x + (cx - x) * m, Y = y + (cy - y) * m, e = Math.hypot(cx - X, cy - Y), k = Math.min(1, 1 / (e || 1));
    l.push({ q: skill || combo ? 'just' : wild || b.heavy || r === 'far' ? 'weak' : how === 'low' || top || b.kind === 'soft' ? (q === 'just' ? 'good' : how === 'low' ? 'weak' : q) : q, how, far: r === 'far', t1, z, d, at: [r2(X + (cx - X) * k), r2(Y + (cy - Y) * k)], to: [r2(X), r2(Y)], back: how !== 'smash' && (cx - x) * S + side < -0.2 });
  };
  const a = airAt(b, y); if (a) add(timingOf(a, tp, AIR.time), Math.abs(a.x - x), a.how, a.t1, a.z, a.x, y);
  if (cpu) add(timingOf(b, tp), Math.hypot(b.to[0] - x, b.to[1] - y), 'ground', b.t1, 1, b.to[0], b.to[1]);
  else {
    const g = pathAt(b, x, y), q = timingOf({ t1: g.t }, tp), n = timingOf(b, tp); add(RANK[n] > (RANK[q] || 0) ? n : q, g.d, 'ground', g.t, 1, g.x, g.y);
    if (!a && g.d > REACH) { const m = airAt(b, y, true); if (m) add(timingOf(m, tp, AIR.time), Math.abs(m.x - x), m.how === 'smash' ? 'volley' : m.how, m.t1, m.z, m.x, y, true); }
  }
  if (sure && mash < MASH.n) for (const c of l) if (c.q === 'weak') c.q = 'good';
  return l.sort((p, q) => RANK[q.q] - RANK[p.q] || p.t1 - q.t1)[0] || null;
}
export const qualityOf = (b, t, x, y, o) => touchOf(b, t, x, y, o)?.q || null;

// 動く: p { x, y, vx, vy }、d … 方向（世界の 向き）、o … { team, fast, slow, ice, wind, half, k }
// 遠い 球へ 走りだす 助け: 球の 落ちる 所（あと 1.6マス より 遠い）へ 向かって いる 間だけ 速い
export const dashOf = (p, d, l) => { const on = l.filter((b) => { if (b.fly || b.side !== p.team || b.kind === 'toss') return false; const x = b.to[0] - p.x, y = b.to[1] - p.y, r = Math.hypot(x, y); return r > 1.6 && d.x * x + d.y * y > 0.75 * r; }); return !on.length ? 1 : on.some((b) => b.kind !== 'soft') ? DASH : SOFT.dash; };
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
