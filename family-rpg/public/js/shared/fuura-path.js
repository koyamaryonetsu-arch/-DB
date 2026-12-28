// 「フウラと飛ぶ」の 計算（画面と サーバーで 同じ 物。表 data/fuura-fly.js）
//   道のり D は 全部の 区切りを つなげた 物。同じ D なら、どの 画面でも 同じ 物が 同じ 所に ある
import { FLIGHTS, KINDS, V0, FAR, BOX, EASE } from './data/fuura-fly.js';

export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const made = new Map();
// 表 → つかう 形（1回だけ 作る）
export function flightOf(id) {
  if (made.has(id)) return made.get(id); const F = FLIGHTS[id]; if (!F) return null; let base = 0;
  const secs = F.secs.map((s, k) => {
    const S = { ...s, k, base, end: base + s.len };
    S.things = s.things.map(([d, kind, x, y, o = {}], i) => ({ id: `${k}_${i}`, d: base + d, k: kind, x, y, ...o, h: hash(k * 97 + i) })).sort((a, b) => a.d - b.d);
    S.winds = s.winds.map(([d, l, r]) => ({ d0: base + d, d1: base + d + l.at(-1)[0], r, l: l.map(([e, x, y]) => [base + d + e, x, y]) }));
    S.gusts = s.gusts.map(([a, b, x, y]) => [base + a, base + b, x, y]); S.events = s.events.map(([d, k2, o]) => [base + d, k2, o]); S.aimed = s.aimed.map(([d, kind, n], i) => [base + d, kind, n, `${k}a${i}`]);
    base = S.end; return S;
  });
  const out = { ...F, id, secs, len: base }; made.set(id, out); return out;
}
export const secAt = (F, D) => F.secs.find((s) => D < s.end) || F.secs.at(-1);
export const easeOf = (fails) => EASE.find(([n]) => fails >= n)?.[1] || 0;
// 物の 今の 所: z … あと どれだけ 先か
export function thingAt(q, D, t = 0) { const z = q.d - D, k = z / 30; return { x: q.x + (q.dx || 0) * k + Math.sin(t / 700 + (q.h || 0) * 20) * 0.12, y: q.y + (q.dy || 0) * k + Math.cos(t / 900 + (q.h || 0) * 30) * 0.1, z, a: (q.a || 0) + (q.sp || 0) * (z / 26) }; }
// 当たるか: 物は 太い 線（まん中 x, y・かたむき a・長さの 半分 l・太さ r）、鳥は だ円（つばさの 先は 当たらない）
export function touches(q, p, D, t = 0, pad = 0) { const K = KINDS[q.k], c = thingAt(q, D, t), ux = Math.cos(c.a), uy = Math.sin(c.a), dx = p.x - c.x, dy = p.y - c.y, u = cl(dx * ux + dy * uy, -K.l, K.l), ex = (dx - ux * u) / 1.25, ey = (dy - uy * u) / 0.9; return ex * ex + ey * ey < (K.r + 0.42 + pad) ** 2; }
// 風の 筋: まん中 [x, y]・中に いるか
export function windAt(w, D) { if (D < w.d0 || D > w.d1) return null; const l = w.l; let i = 0; while (i < l.length - 2 && l[i + 1][0] < D) i++; const a = l[i], b = l[i + 1], u = cl((D - a[0]) / (b[0] - a[0])), e = u * u * (3 - 2 * u); return [mix(a[1], b[1], e), mix(a[2], b[2], e)]; }
export const inWind = (S, p, D) => S.winds.some((w) => { const c = windAt(w, D); return c && Math.hypot(p.x - c[0], (p.y - c[1]) * 1.15) < w.r + 0.25; });
export const gustAt = (S, D) => { let x = 0, y = 0; for (const [a, b, gx, gy] of S.gusts) if (D > a && D < b) { const k = Math.min(1, (D - a) / 14, (b - D) / 14); x += gx * k; y += gy * k; } return [x, y]; };

export const diving = (S, D) => S.events.some(([d, k]) => k === 'dive' && D >= d); // さいごに 羽を たたんで 落ちる 所
// 鳥の 動き p { D, x, y, vx, vy, v }。i … { x, y } 手綱
export function fly(p, i, dt, F, o = {}) {
  const S = secAt(F, p.D); if (diving(S, p.D)) i = { x: cl(-p.x * 0.6, -1, 1), y: cl(-p.y * 0.6, -1, 1) }; const g = gustAt(S, p.D), n = Math.hypot(i.x, i.y), m = n > 1 ? 1 / n : 1, k = 1 - Math.exp(-dt * 5.2), wind = !o.hold && inWind(S, p, p.D);
  p.vx += (i.x * m * 6.4 - p.vx) * k; p.vy += (i.y * m * 4.9 - p.vy) * k; p.x += (p.vx + g[0]) * dt; p.y += (p.vy + g[1]) * dt;
  if (Math.abs(p.x) > BOX.x) { p.x = cl(p.x, -BOX.x, BOX.x); p.vx *= 0.6; } if (Math.abs(p.y) > BOX.y) { p.y = cl(p.y, -BOX.y, BOX.y); p.vy *= 0.6; }
  p.v += (V0 * (diving(S, p.D) ? 1.42 : o.slow ? 0.72 : wind ? 1.34 : 1) - p.v) * (1 - Math.exp(-dt * 2.4)); p.D += p.v * dt; p.wind = wind; return p;
}
// 自分で 飛ぶ（手綱の 人が いない・さわって いない 時）: 先を 見て、当たらない 所と 風の 筋へ
export function autoFly(F, p, list, t) {
  const S = secAt(F, p.D), near = list.filter((q) => q.d > p.D + 1 && q.d < p.D + 48), w = S.winds.map((q) => windAt(q, p.D + 14)).find(Boolean); let best = null;
  for (let ix = -4; ix <= 4; ix++) for (let iy = -2; iy <= 2; iy++) { const c = { x: ix * 1.25, y: iy * 1.25 }; let cost = Math.hypot(c.x - p.x, (c.y - p.y) * 1.2) * 0.55 + Math.hypot(c.x, c.y) * 0.12 + (w ? Math.hypot(c.x - w[0], c.y - w[1]) * 0.8 : 0); for (const q of near) if (touches(q, c, q.d, t, 0.35)) cost += 260 / (6 + q.d - p.D); if (!best || cost < best[0]) best = [cost, c]; }
  const dx = best[1].x - p.x, dy = best[1].y - p.y, d = Math.hypot(dx, dy); return d < 0.2 ? { x: 0, y: 0 } : { x: cl(dx * 0.9, -1, 1), y: cl(dy * 0.9, -1, 1) };
}
export { FAR, KINDS };
