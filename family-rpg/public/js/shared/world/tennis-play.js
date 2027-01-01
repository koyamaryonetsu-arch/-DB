// テニスの サーバー: 試合の 1こま（しかけ・落とした・サーブ・点）
import { COURTS, GOAL, QUICK, fastOf, LIMIT_MS, TIMING, ENV_MS, ENV_GAP, ENV_WARN } from '../data/tennis.js';
import { lateOf, sgn } from '../tennis-ball.js';
import { shotOf } from '../tennis-shot.js';
import { rnd, auto, fill, serve, openX } from './tennis-util.js';
import { brain } from './tennis-cpu.js';
import { strike, toss } from './tennis-hit.js';
import { land, bossStep, missed, envOf } from './tennis-boss.js';

const GRACE = 450;
// 光の壁が 返せる 球か: 対戦は、壁の 立って いる 間に 来た（t1）球
const saves = (G, b) => !b.fly && b.kind !== 'toss' && !b.big && (!!G.boss || b.t1 <= G.wallT[b.side]);
// true … 試合が おわった（tennis.js の end へ）
export function step(world, st, now) {
  const G = st.G; if (now < G.t0) return false;
  if (G.over) { return now > G.over; }
  if (!G.boss && COURTS[G.star - 1].vs.env.length) envStep(world, st, now);
  for (const k of [0, 1]) for (const i of G.teams[k]) { const p = st.ps.get(i); if (p && auto(p, now)) brain(world, st, p, now); }
  for (const k of [0, 1]) if (G.wall[k] && !G.boss && now > G.wallT[k] && !G.balls.some((b) => saves(G, b) && b.side === k)) { G.wall[k] = 0; st.out.push(['w', k, 0]); } // 対戦の 壁は 時間で きえる（立って いる 間に 来た 球を 落としそうな 時は、それを 返すまで のこる）
  for (const b of [...G.balls]) { if (!G.balls.includes(b)) continue; if (b.fly) { if (now >= b.t1) land(world, st, b, now); } else if (b.kind === 'toss') { if (now > b.t1 + (auto(st.ps.get(b.by) || {}, now) ? 260 : 650)) soft(world, st, b, now); } else if (now > b.t1 + lateOf(b) + (G.teams[b.side].some((i) => !auto(st.ps.get(i), now)) ? GRACE : 0)) lost(world, st, b, now); if (G.over) return false; }
  if (G.sv && now >= G.sv.auto && !G.balls.some((b) => b.kind === 'toss')) toss(world, st, st.ps.get(G.sv.i), now); // 待ちすぎ
  if (G.boss) bossStep(world, st, now); else if (G.serveAt && now >= G.serveAt) { G.serveAt = 0; serve(st, G.srv, G.score[0] + G.score[1] >> 1, now); } return false;
}
// 対戦の しかけ（★4・5）: 前ぶれ → 出て いる → 間
function envStep(world, st, now) {
  const G = st.G, l = COURTS[G.star - 1].vs.env; if (now < G.envAt) return; const k = l[G.envK++ % l.length], t1 = Math.round(now + ENV_WARN);
  G.env = { k, t1, t2: t1 + ENV_MS, d: envOf(world, k, true) }; G.envAt = G.env.t2 + ENV_GAP; st.out.push(['E', G.env]);
}
function lost(world, st, b, now) { // 落とした
  const G = st.G, k = b.side; G.balls = G.balls.filter((q) => q !== b);
  if (b.free) { st.out.push(['x', b.id, 0]); return; }
  if (G.wall[k] && saves(G, b)) { const up = G.wall[k] > 1, B = G.boss, r = rnd(world) * 2 - 1, h = { i: 'W', team: k, x: b.to[0], y: b.to[1], t: now, kind: 'hit', ay: 0 }; G.wall[k] = 0; // 対戦の 壁は、相手の いない 方へ 強く 返す
    const nb = B ? shotOf({ ...h, ax: r, q: up ? 'just' : 'good' }, { id: ++G.ids, boss: true, bx: B.x, wk: null, n: G.rally }) : shotOf({ ...h, ax: openX(st, 1 - k, sgn(k)), q: 'just', boost: QUICK.wall * (up ? 1.1 : 1) }, { id: ++G.ids, fast: fastOf(G), n: G.rally }); if (!B) nb.dn = (G.soft || [0, 0]).slice(); if (G.boss && ['mini', 'duel'].includes(b.kind)) nb.was = b.kind; G.balls.push(nb); st.out.push(['w', k, 0], ['b', nb, b.id, 'wall']); return; }
  if (!G.boss) { point(world, st, 1 - k, now, b); return; }
  const B = G.boss, n = missed(st, b, now); B.hearts = Math.max(0, B.hearts - n); st.out.push(['x', b.id, 1, b.for ?? -1]); if (n) st.out.push(['H', B.hearts, -n]);
  if (!B.hearts) { G.endT = now; G.over = now + 2600; G.balls = []; st.out.push(['O', 0]); }
}

// ───── 対戦 ─────
const soft = (world, st, b, now) => { const p = st.ps.get(b.by); if (p) strike(world, st, p, b, { kind: 'hit', ax: 0, ay: 0, t: now, how: 'serve', q: 'weak', z: 1.2 }); else st.G.balls = st.G.balls.filter((q) => q !== b); }; // 打たなかった: ゆるい サーブに
function point(world, st, k, now, b) {
  const G = st.G; G.score[k]++; G.balls = []; G.srv ^= 1; const [a, c] = G.score, late = now - G.t0 > LIMIT_MS, win = Math.max(a, c) >= GOAL || (late && a !== c); // 5分を こえたら: 点の 多い 方。同じなら 次の 1点
  for (const i of G.teams[1 - k]) fill(st.ps.get(i), 0.06);
  st.out.push(['x', b.id, 1, -1], ['p', k, [a, c], b.by, G.rally, late && a === c ? 1 : 0]);
  if (win) { G.endT = now; G.over = now + 2800; st.out.push(['O', k]); return; }
  G.serveAt = now + 1350;
}
