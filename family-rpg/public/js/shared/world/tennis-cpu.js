// テニスの サーバー: コンピューターと、切れた 人の かわり（強さは 真ん中 くらい）
import { REACH, SPEED, LONG } from '../data/tennis.js';
import { cl, sgn, qualityOf, reachOf, moveOf, shapeAt } from '../tennis-ball.js';
import { DT, rnd, gauss, auto, spot } from './tennis-util.js';
import { strike, guarded } from './tennis-hit.js';

const LV = { sd: 105, flub: 0.05, vs: [0.2, 0.18, 0.18, 0.16, 0.15], k: 0.9, react: 300 }; // vs … 対戦で、もっと 落とす 分（★ごと。家族の ふつうの 人が ★1で 6〜7わり、★5で 4わり 勝つ くらい）
export function brain(world, st, p, now) {
  const G = st.G, team = p.team, S = sgn(team), mates = G.on[team].map((i) => st.ps.get(i)), sh = shapeAt(G.env, now), cost = (q, b) => Math.max(0, Math.hypot(b.to[0] - q.x, b.to[1] - q.y) - REACH) / SPEED - (q !== p && !auto(q, now) ? 0.15 : 0);
  const mine = (b) => (b.only || (G.boss && b.for !== undefined) ? b.for === p.i || (!b.only && !auto(st.ps.get(b.for) || {}, now) && cost(st.ps.get(b.for), b) > (b.t1 + 200 - now) / 1000 && mates.every((q) => q === p || cost(q, b) >= cost(p, b))) : mates.every((q) => q === p || cost(p, b) < cost(q, b) || (cost(p, b) === cost(q, b) && p.i < q.i)));
  const b = G.balls.filter((q) => !q.fly && q.side === team && now > q.t0 + LV.react && mine(q)).sort((a, c) => a.t1 - c.t1)[0]; let [gx, gy] = spot(G, team, p.i);
  if (!G.boss && mates.length > 1 && !b) { const o = mates.find((q) => q !== p); gx = o.x * S > 0 ? -2.5 * S : 2.5 * S; }
  if (b) { gx = b.to[0]; gy = b.to[1] - 0.2 * S; if (p.plan?.id !== b.id) { const bad = LV.flub + (G.boss ? 0 : LV.vs[G.star - 1]) + (b.pow > 1 ? 0.05 : 0) + (b.pow > 2 ? 0.14 : 0) + (b.t1 - b.t0 < 1000 ? 0.06 : 0) + Math.min(0.08, G.rally * 0.004); p.plan = { id: b.id, at: b.t1 + gauss(world) * LV.sd + 15, no: rnd(world) < bad, ax: cl((rnd(world) * 2 - 1) * 1.3, -1, 1), r: rnd(world), u: rnd(world) }; } }
  const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), v = Math.min(1, d / 0.5); moveOf(p, d > 0.15 ? { x: (dx / d) * v, y: (dy / d) * v } : { x: 0, y: 0 }, DT, { team, fast: p.fast > now, slow: p.slow > now, k: LV.k, wind: sh.wind, half: sh.half }); p.at = now;
  const P = p.plan; if (!b || P?.id !== b.id || P.no || now < P.at) return;
  const q = qualityOf(b, now, p.x, p.y, { long: p.long > now ? LONG : 0, combo: p.combo }); if (!q) { if (now > b.t1 + 300) P.no = true; return; }
  const far = reachOf(b, p.x, p.y) !== 'ok', sk = p.gauge >= 1 && !b.only && P.u < 0.45, kind = sk ? 'skill' : far || P.r < 0.14 ? 'high' : 'hit';
  strike(world, st, p, b, { kind, ax: Math.abs(P.ax) < 0.25 ? 0 : P.ax, ay: P.r > 0.92 ? -1 : 0, t: now, q: sk ? 'just' : guarded(st, p, q) });
}
