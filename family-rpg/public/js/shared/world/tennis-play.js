// テニスの サーバー: 試合の 1こま（しかけ・落とした・サーブ・点）
import { COURTS, GOAL, LIMIT_MS, TIMING, ENV_MS, ENV_GAP, ENV_WARN } from '../data/tennis.js';
import { sgn } from '../tennis-ball.js';
import { shotOf } from '../tennis-shot.js';
import { r2, rnd, auto, fill, onCourt, place } from './tennis-util.js';
import { brain } from './tennis-cpu.js';
import { land, bossStep, refill } from './tennis-boss.js';

const GRACE = 450;
// true … 試合が おわった（tennis.js の end へ）
export function step(world, st, now) {
  const G = st.G; if (now < G.t0) return false;
  if (G.over) { return now > G.over; }
  if (COURTS[G.star - 1][G.boss ? 'b' : 'vs'].env.length) envStep(world, st, now);
  for (const k of [0, 1]) for (const i of G.on[k]) { const p = st.ps.get(i); if (p && auto(p, now)) brain(world, st, p, now); }
  for (const b of [...G.balls]) { if (!G.balls.includes(b)) continue; if (b.fly) { if (now >= b.t1) land(world, st, b, now); } else if (now > b.t1 + TIMING.late + (G.on[b.side].some((i) => !auto(st.ps.get(i), now)) ? GRACE : 0)) lost(world, st, b, now); if (G.over) return false; }
  if (G.boss) bossStep(world, st, now); else if (G.serveAt && now >= G.serveAt) serve(world, st, now); return false;
}
// しかけ（★4・5）: 前ぶれ → 出て いる → 間
function envStep(world, st, now) {
  const G = st.G, l = COURTS[G.star - 1][G.boss ? 'b' : 'vs'].env; if (now < G.envAt || (G.boss && (G.boss.big || G.boss.diz > now))) return; const k = l[G.envK++ % l.length], t1 = Math.round(now + ENV_WARN), S = () => (rnd(world) < 0.5 ? -1 : 1); let d = 0;
  if (k === 'ice') { d = []; for (let j = 0; j < 40 && d.length < 3; j++) { const q = [r2((rnd(world) * 2 - 1) * 3.6), r2(-3.4 - rnd(world) * 6), r2(1.5 + rnd(world) * 0.6)]; if (d.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 3.2)) d.push(q); } if (!G.boss) d.push(...d.map(([x, y, r]) => [-x, -y, r])); } else if (k === 'wind') d = [S() * (0.9 + rnd(world) * 0.5), G.boss ? S() * 0.4 : 0].map(r2);
  G.env = { k, t1, t2: t1 + ENV_MS, d }; G.envAt = G.env.t2 + ENV_GAP; st.out.push(['E', G.env]);
}
function lost(world, st, b, now) { // 落とした
  const G = st.G, k = b.side; G.balls = G.balls.filter((q) => q !== b);
  if (b.free) { st.out.push(['x', b.id, 0]); return; }
  if (G.wall[k] && !b.chain) { const q = G.wall[k] > 1 ? 'just' : 'good'; G.wall[k] = 0; const nb = shotOf({ i: 'W', team: k, x: b.to[0], y: b.to[1], t: now, kind: 'hit', ax: (rnd(world) * 2 - 1), ay: 0, q }, { id: ++G.ids, boss: !!G.boss, n: G.rally }); G.balls.push(nb); st.out.push(['w', k, 0], ['b', nb, b.id, 'wall']); return; }
  if (!G.boss) { point(world, st, 1 - k, now, b); return; }
  const B = G.boss, n = b.chain ? 2 : 1; B.hearts = Math.max(0, B.hearts - n); st.out.push(['x', b.id, 1, b.for ?? -1], ['H', B.hearts, -n]); if (b.chain) { B.big = null; B.bigAt = now + COURTS[G.star - 1].b.big; refill(G, now + 1200); } else B.q.push(now + 900);
  if (!B.hearts) { G.endT = now; G.over = now + 2600; G.balls = []; st.out.push(['O', 0]); }
}

// ───── 対戦 ─────
function serve(world, st, now) { const G = st.G, l = G.on[G.srv], p = st.ps.get(l[(G.score[0] + G.score[1] >> 1) % l.length]), S = sgn(G.srv); G.serveAt = 0; G.rally = 0; const t0 = Math.round(now + 700), b = { id: ++G.ids, by: p.i, side: 1 - G.srv, kind: 'serve', t0, t1: t0 + 1500, from: [r2(p.x), r2(p.y), 1.2], to: [r2((rnd(world) * 2 - 1) * 2.8), 7.8 * S], h: 1.4, curve: 0, pow: 1, n: 0 }; G.balls.push(b); st.out.push(['b', b, 0, 'serve']); }
function point(world, st, k, now, b) {
  const G = st.G; G.score[k]++; G.balls = []; G.srv ^= 1; const [a, c] = G.score, late = now - G.t0 > LIMIT_MS, win = Math.max(a, c) >= GOAL || (late && a !== c); // 5分を こえたら: 点の 多い 方。同じなら 次の 1点
  for (const i of G.on[1 - k]) fill(st.ps.get(i), 0.06);
  st.out.push(['x', b.id, 1, -1], ['p', k, [a, c], b.by, G.rally, late && a === c ? 1 : 0]);
  if (win) { G.endT = now; G.over = now + 2800; st.out.push(['O', k]); return; }
  G.serveAt = now + 1900; if (G.teams.some((l) => l.length > 2)) { for (const j of [0, 1]) if (G.teams[j].length > 2) { G.rest[j]++; } const was = G.on.flat(); onCourt(G); for (const i of G.teams.flat()) if (was.includes(i) !== G.on.flat().includes(i)) place(st, st.ps.get(i)); st.out.push(['r', G.on]); }
}
