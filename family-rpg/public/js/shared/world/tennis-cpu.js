// テニスの サーバー: コンピューターと、切れた 人の かわり（強さは 真ん中 くらい）
import { REACH_CPU, SPEED, LONG, AIR, SOFT } from '../data/tennis.js';
import { cl, sgn, touchOf, airAt, moveOf, dashOf, shapeAt } from '../tennis-ball.js';
import { svSpot, svMove } from '../tennis-serve.js';
import { DT, rnd, gauss, auto, spot } from './tennis-util.js';
import { strike, guarded, toss } from './tennis-hit.js';

const LV = { sd: 100, flub: 0.05, vs: [0.05, 0.03, 0.01, 0.02, 0.03], k: 0.92, react: 240 }; // vs … 対戦で、もっと 落とす 分（★ごと。家族の ふつうの 人が ★1で 6〜7わり、★5で 4わり 勝つ くらい）
// その 人が 球を とれる 所と、よゆう（秒）: ネットの 近くなら はずむ 前にも とれる
function best(q, b, now) {
  const slack = (x, y, t) => (t - now) / 1000 - Math.max(0, Math.hypot(x - q.x, y - q.y) - REACH_CPU) / SPEED, a = airAt(b, q.y), g = { x: b.to[0], y: b.to[1], t1: b.t1, how: 'ground', s: slack(b.to[0], b.to[1], b.t1) };
  if (a) { const o = { x: a.x, y: a.y, t1: a.t1, how: a.how, s: slack(a.x, a.y, a.t1) }; if (o.s > 0.05 && a.how !== 'low') return o; } return g;
}
export function brain(world, st, p, now) {
  const G = st.G, team = p.team, S = sgn(team), sh = shapeAt(G.env, now), sv = G.sv && svSpot(G, p.i);
  if (sv) { svMove(p, sv, now, G.sv.at, DT); p.at = now; p.rush = false; if (G.sv.i === p.i) serveBy(world, st, p, now); return; }
  const read = G.boss ? 0 : G.soft?.[1 - team] || 0; // 相手が 続けて 使った ドロップの 数: 2回から 読んで 前へ 出る・3回目からは ほぼ 返す
  const mates = G.teams[team].map((i) => st.ps.get(i)), rank = (q, o) => o.s + (o.how !== 'ground' ? 0.6 : 0) + (q !== p && !auto(q, now) ? 0.15 : 0) - q.i * 1e-6;
  const mine = (b) => { const o = best(p, b, now); if (b.only) return null; if (G.boss && b.for !== undefined && b.for !== p.i) { const f = st.ps.get(b.for); if (!f || auto(f, now) || best(f, b, now).s > -0.2) return null; } else if (G.boss && b.for === p.i) return o; const me = rank(p, o); return mates.every((q) => q === p || (G.boss && q.i === b.for) || me > rank(q, best(q, b, now))) ? o : null; };
  const l = G.balls.filter((q) => !q.fly && q.side === team && now > q.t0 + (q.kind === 'soft' ? [430, 300, 240, 130, 130][Math.round(read)] : LV.react)).map((q) => [q, mine(q)]).filter((q) => q[1]).sort((a, c) => a[1].t1 - c[1].t1)[0], b = l?.[0], o = l?.[1]; let [gx, gy] = home(G, st, p, mates, S); if (!b && read >= 2 && gy * S < -5) gy = (read >= 3 ? -7.4 : -8) * S;
  if (b) {
    gx = o.x; gy = o.how === 'ground' ? o.y - 0.2 * S : p.y;
    if (p.plan?.id !== b.id || (p.plan.how === 'ground') !== (o.how === 'ground')) { const D = o.t1 - b.t0, bad = LV.flub + (G.boss ? 0 : LV.vs[G.star - 1]) + (b.pow > 1 ? 0.05 : 0) + (b.pow > 2 ? 0.14 : 0) + (D < 700 ? 0.08 : 0) + Math.min(0.08, G.rally * 0.004); p.plan = { id: b.id, how: o.how, d: gauss(world) * LV.sd + 10, no: rnd(world) < (b.kind === 'soft' && read >= 2 ? (read >= 3 ? 0.17 : 0.3) : bad), ax: cl((rnd(world) * 2 - 1) * 1.3, -1, 1), r: rnd(world), u: rnd(world), w: rnd(world) }; }
  }
  const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), v = Math.min(1, d / 0.5), w = d > 0.15 ? { x: (dx / d) * v, y: (dy / d) * v } : { x: 0, y: 0 }; moveOf(p, w, DT, { team, fast: p.fast > now, slow: p.slow > now, k: p.down > now ? 0 : LV.k * dashOf(p, w, G.balls), wind: sh.wind, half: sh.half }); p.at = now;
  const P = p.plan; if (!b || P?.id !== b.id || P.no || now < o.t1 + P.d || p.down > now) return;
  const c = touchOf(b, now, p.x, p.y, { long: p.long > now ? LONG : 0, combo: p.combo, cpu: true }); if (!c) { if (now > o.t1 + 300) P.no = true; return; }
  const foes = G.boss ? [] : G.teams[1 - team].map((i) => st.ps.get(i)), net = foes.some((q) => Math.abs(q.y) < AIR.deep + 0.6), sk = p.gauge >= 1 && P.u < 0.45, soft = G.boss ? now < G.boss.back && P.u < 0.6 : c.how === 'ground' && !c.far && P.u > 0.85 && foes.every((q) => Math.abs(q.y) > SOFT.deep), kind = sk ? 'skill' : soft ? 'soft' : c.how !== 'smash' && (c.far ? P.r < 0.5 : P.r < (net ? 0.42 : 0.1)) ? 'high' : 'hit';
  if (!G.boss && mates.length < 2) p.rush = P.w < 0.16 && c.q !== 'weak'; // 1人の 時も、時々 前へ
  const ax = G.boss?.weak && P.w < 0.45 ? G.boss.weak.k : Math.abs(P.ax) < 0.25 ? 0 : P.ax;
  strike(world, st, p, b, { kind, ax, ay: 0, t: now, ...c, q: sk || (b.kind === 'soft' && read >= 3 && !c.far && P.r < 0.25) ? 'just' : guarded(st, p, c.q) });
}
// 球を 待つ 所: 組なら 前と 後ろに 分かれる。3人なら、いちばん 前の 人が まん中の 前・のこりが 後ろの 左右
function home(G, st, p, mates, S) {
  if (G.boss) { const [x, y] = spot(G, p.team, p.i); return [x, G.boss.sc?.k === 'lob' && p.i % 2 === 0 ? -3.6 : y]; } if (mates.length < 2) return p.rush ? [0, -3.2 * S] : [0, -8.9 * S];
  if (mates.length > 2) { const l = mates.slice().sort((a, b) => Math.abs(a.y) - Math.abs(b.y) || a.i - b.i), o = l.slice(1).find((q) => q !== p); return p === l[0] ? [0, -3.2 * S] : [(p.x - o.x || p.i - o.i) * S < 0 ? -2.4 * S : 2.4 * S, -9 * S]; }
  const o = mates.find((q) => q !== p), front = Math.abs(p.y) < Math.abs(o.y) || (p.y === o.y && p.i < o.i), x = o.x * S > 0 ? -2.3 : 2.3; return [x * S, (front ? -3.2 : -9) * S];
}
function serveBy(world, st, p, now) {
  const G = st.G, b = G.balls.find((q) => q.kind === 'toss'); if (!b) { if (now >= G.sv.at + 350) { toss(world, st, p, now); p.plan = { id: 0, d: gauss(world) * LV.sd + 10, ax: rnd(world) * 2 - 1 }; } return; }
  if (now < b.t1 + (p.plan?.id === 0 ? p.plan.d : 0)) return; const c = touchOf(b, now, p.x, p.y); if (c) strike(world, st, p, b, { kind: 'hit', ax: p.plan?.ax || 0, ay: 0, t: now, ...c });
}
