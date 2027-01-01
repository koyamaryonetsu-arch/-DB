// テニスの サーバー: コンピューター（強さは えらぶ 人が 4段から）と、切れた 人の かわり（いつも「ふつう」）
import { REACH_CPU, SPEED, LONG, AIR, SOFT, CPU_MID, PUSH_BY, PUSH_MS } from '../data/tennis.js';
import { cl, sgn, touchOf, airAt, moveOf, dashOf, shapeAt, bound } from '../tennis-ball.js';
import { svSpot, svMove } from '../tennis-serve.js';
import { DT, rnd, gauss, auto, spot, openX } from './tennis-util.js';
import { strike, guarded, toss } from './tennis-hit.js';

// 強さ: sd 打つ 時こくの ずれ・flub 落とす わりあい・vs 対戦で もっと 落とす 分（★ごと）・k 走る 速さ（人より 速くは ならない）・react 気づくまで・soft ドロップに 気づくまで [はじめて, 続けて 1回, 2回, 3回, 4回]・aim 空いた 所を ねらう わりあい・net 前へ 出る・sk 技を すぐ 使う・drop ドロップを 打つ・lob 前の 人の 頭の 上・pass 1人で 前へ 出た 人の 横を、強い 球で ぬく
const LV = [
  { sd: 145, flub: 0.12, vs: [0.05, 0.05, 0.04, 0.04, 0.01], k: 0.85, react: 330, soft: [360, 330, 300, 280, 260], aim: 0, net: 0.06, sk: 0.2, drop: 0.05, lob: 0.2, pass: 0 },
  { sd: 100, flub: 0.05, vs: [0.085, 0.07, 0.05, 0.05, 0.085], k: 0.92, react: 240, soft: [330, 280, 220, 130, 130], aim: 0, net: 0.16, sk: 0.45, drop: 0.15, lob: 0.42, pass: 1 },
  { sd: 86, flub: 0.04, vs: [0.03, 0.03, 0.045, 0.055, 0.06], k: 0.97, react: 210, soft: [300, 240, 180, 130, 130], aim: 0.3, net: 0.2, sk: 0.65, drop: 0.15, lob: 0.5, pass: 0.5 },
  { sd: 68, flub: 0.02, vs: [0.035, 0.03, 0.03, 0.035, 0.045], k: 1, react: 180, soft: [270, 210, 150, 130, 130], aim: 0.7, net: 0.25, sk: 0.9, drop: 0.18, lob: 0.65, pass: 1 },
];
// その 人が 球を とれる 所と、よゆう（秒）: ネットの 近くなら はずむ 前にも とれる
function best(q, b, now) {
  const slack = (x, y, t) => (t - now) / 1000 - Math.max(0, Math.hypot(x - q.x, y - q.y) - REACH_CPU) / SPEED, a = airAt(b, q.y), g = { x: b.to[0], y: b.to[1], t1: b.t1, how: 'ground', s: slack(b.to[0], b.to[1], b.t1) };
  if (a) { const o = { x: a.x, y: a.y, t1: a.t1, how: a.how, s: slack(a.x, a.y, a.t1) }; if (o.s > 0.05 && a.how !== 'low') return o; } return g;
}
export function brain(world, st, p, now) {
  const G = st.G, team = p.team, S = sgn(team), sh = shapeAt(G.env, now), sv = G.sv && svSpot(G, p.i), L = levelOf(G, p);
  if (sv) { svMove(p, sv, now, G.sv.at, DT); p.at = now; p.rush = false; if (G.sv.i === p.i) serveBy(world, st, p, now, L); return; }
  const read = G.boss ? 0 : G.soft?.[1 - team] || 0; // 相手が 続けて 使った ドロップの 数: 2回から 読んで 前へ 出る・3回目からは ほぼ 返す
  const mates = G.teams[team].map((i) => st.ps.get(i)), rank = (q, o) => o.s + (o.how !== 'ground' ? 0.6 : 0) + (q !== p && !auto(q, now) ? 0.15 : 0) - q.i * 1e-6;
  const mine = (b) => { const o = best(p, b, now); if (b.only) return null; if (G.boss && b.for !== undefined && b.for !== p.i) { const f = st.ps.get(b.for); if (!f || auto(f, now) || best(f, b, now).s > -0.2) return null; } else if (G.boss && b.for === p.i) return o; const me = rank(p, o); return mates.every((q) => q === p || (G.boss && q.i === b.for) || me > rank(q, best(q, b, now))) ? o : null; };
  const l = G.balls.filter((q) => !q.fly && q.side === team && now > q.t0 + (q.kind === 'soft' ? L.soft[Math.round(read)] : L.react)).map((q) => [q, mine(q)]).filter((q) => q[1]).sort((a, c) => a[1].t1 - c[1].t1)[0], b = l?.[0], o = l?.[1]; let [gx, gy] = home(G, st, p, mates, S); if (!b && read >= 2 && gy * S < -5) gy = (read >= 3 ? -7.4 : -8) * S;
  if (b) {
    gx = o.x; gy = o.how === 'ground' ? o.y - 0.2 * S : p.y;
    if (p.plan?.id !== b.id || (p.plan.how === 'ground') !== (o.how === 'ground')) { const D = o.t1 - b.t0, bad = L.flub + (G.boss ? 0 : L.vs[G.star - 1]) + (b.pow > 1 ? 0.05 : 0) + (b.pow > 2 ? 0.14 : 0) + (D < 700 ? 0.08 : 0) + Math.min(0.08, G.rally * 0.004); p.plan = { id: b.id, how: o.how, d: gauss(world) * L.sd + 10, no: rnd(world) < (b.kind === 'soft' && read >= 2 ? (read >= 3 ? 0.17 : 0.3) : bad), ax: cl((rnd(world) * 2 - 1) * 1.3, -1, 1), r: rnd(world), u: rnd(world), w: rnd(world) }; }
  }
  const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy), v = Math.min(1, d / 0.5), w = d > 0.15 ? { x: (dx / d) * v, y: (dy / d) * v } : { x: 0, y: 0 }; moveOf(p, w, DT, { team, fast: p.fast > now, slow: p.slow > now, k: p.down > now ? 0 : L.k * dashOf(p, w, G.balls), wind: sh.wind, half: sh.half }); if (p.push > now) { p.y -= (S * PUSH_BY * DT * 1000) / PUSH_MS; bound(p, team, sh.half); } p.at = now;
  const P = p.plan; if (!b || P?.id !== b.id || P.no || now < o.t1 + P.d || p.down > now) return;
  const c = touchOf(b, now, p.x, p.y, { long: p.long > now ? LONG : 0, combo: p.combo, cpu: true, sure: !G.boss && p.long > now }); if (!c) { if (now > o.t1 + 300) P.no = true; return; }
  const foes = G.boss ? [] : G.teams[1 - team].map((i) => st.ps.get(i)), net = foes.some((q) => Math.abs(q.y) < AIR.deep + 0.6), pass = net && foes.length < 2 && P.w < L.pass, sk = p.gauge >= 1 && P.u < L.sk, soft = G.boss ? now < G.boss.back && P.u < 0.6 : c.how === 'ground' && !c.far && P.u > 1 - L.drop && foes.every((q) => Math.abs(q.y) > SOFT.deep), kind = sk ? 'skill' : soft ? 'soft' : c.how !== 'smash' && (c.far ? P.r < 0.5 : P.r < (pass ? 0 : net ? L.lob : 0.1)) ? 'high' : 'hit';
  if (!G.boss && mates.length < 2) p.rush = P.w < L.net && c.q !== 'weak'; // 1人の 時も、時々 前へ
  const ax = G.boss?.weak && P.w < 0.45 ? G.boss.weak.k : !G.boss && (pass || P.w > 1 - L.aim) ? openX(st, 1 - team, S) : Math.abs(P.ax) < 0.25 ? 0 : P.ax;
  strike(world, st, p, b, { kind, ax, ay: 0, t: now, ...c, q: sk || (b.kind === 'soft' && read >= 3 && !c.far && P.r < 0.25) || (pass && kind === 'hit' && c.q === 'good') ? 'just' : guarded(st, p, c.q) });
}
const levelOf = (G, p) => LV[p.id || G.boss ? CPU_MID : G.lv];
// 球を 待つ 所: 組なら 前と 後ろに 分かれる。3人なら、いちばん 前の 人が まん中の 前・のこりが 後ろの 左右
function home(G, st, p, mates, S) {
  if (G.boss) { const [x, y] = spot(G, p.team, p.i); return [x, G.boss.sc?.k === 'lob' && p.i % 2 === 0 ? -3.6 : y]; } if (mates.length < 2) return p.rush ? [0, -3.2 * S] : [0, -8.9 * S];
  if (mates.length > 2) { const l = mates.slice().sort((a, b) => Math.abs(a.y) - Math.abs(b.y) || a.i - b.i), o = l.slice(1).find((q) => q !== p); return p === l[0] ? [0, -3.2 * S] : [(p.x - o.x || p.i - o.i) * S < 0 ? -2.4 * S : 2.4 * S, -9 * S]; }
  const o = mates.find((q) => q !== p), front = Math.abs(p.y) < Math.abs(o.y) || (p.y === o.y && p.i < o.i), x = o.x * S > 0 ? -2.3 : 2.3; return [x * S, (front ? -3.2 : -9) * S];
}
function serveBy(world, st, p, now, L) {
  const G = st.G, b = G.balls.find((q) => q.kind === 'toss'); if (!b) { if (now >= G.sv.at + 350) { toss(world, st, p, now); p.plan = { id: 0, d: gauss(world) * L.sd + 10, ax: rnd(world) * 2 - 1 }; } return; }
  if (now < b.t1 + (p.plan?.id === 0 ? p.plan.d : 0)) return; const c = touchOf(b, now, p.x, p.y); if (c) strike(world, st, p, b, { kind: 'hit', ax: p.plan?.ax || 0, ay: 0, t: now, ...c });
}
