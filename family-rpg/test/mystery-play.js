// 謎解きの扉を 本物の サーバーの 世界で 通す（人の まね）。mystery.test.js と 道具が 使う
//   解く 人の まねは、画面に とどいた 手がかり（見つけた 分）だけを 使う
import { crew, tick } from './famdun-play.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { MY_PLACES, MY_OFF } from '../public/js/shared/maps/mystery-maps.js';
import { TYPES } from '../public/js/shared/mystery-puzzles.js';

export { tick };
export const put = (world, b, [x, y], dir = 'up') => world.placeSession(b.s, b.s.map, x + MY_OFF, y + MY_OFF, dir, true);
export async function begin(seed, n, star = 1, { mode = 'escape', prac = false, lv = 34 } = {}) {
  const { world, bots } = await crew(seed, n, lv), run = startFdRun(world, bots.map((b) => b.s), mode, star, prac);
  await tick(world, bots, 40);
  for (let i = 0; i < 40 && run.st.ph === 'scene'; i++) await tick(world, bots, 10);
  return { world, bots, run, P: MY_PLACES[run.st.key] };
}
// 物の 前に 立って 調べる → とどいた 窓
export function look(world, b, at, wall = false) {
  put(world, b, [at[0], at[1] + (wall ? 0.7 : 1)]); const n = b.msgs.length; b.send({ t: 'interact', kind: 'tile', x: Math.floor(b.s.x), y: Math.floor(b.s.y) - 1 });
  return b.msgs.slice(n).filter((m) => m.t === 'my' && m.k === 'card').pop()?.card || null;
}
export const spotOf = (P, id) => P.spots.find((s) => s.id === id);
// いま 手の とどく 手がかりを、気づく 人が 全部 見る
export function findAll(world, bots, run, P, gates) {
  const G = run.st.G, got = [];
  for (const c of G.clues) if (gates.includes(c.gate) && !G.gates[c.gate].open) { const b = bots.find((x) => x.s.charId === c.own), s = spotOf(P, c.spot); if (b) got.push([c, b, look(world, b, s.at, s.wall)]); }
  return got;
}
// 仕掛けを 1つ 解く（床の しかけは 歩いて）
export async function solveGate(world, bots, run, P, id) {
  const G = run.st.G, q = G.gates[id], T = TYPES[q.type], g = P.gates.find((x) => x.id === id), b = bots[0];
  const ds = q.p.clues.map((k, i) => (G.clues.find((c) => c.gate === id && c.i === i).seen.length ? k.d : null)).filter(Boolean), v = T.solve(q.p.ui, ds, q.p.pub);
  if (v.length !== 1) throw new Error(`${q.type}: 答えが ${v.length}こ（手がかり ${ds.length}/${q.p.clues.length}）`);
  if (T.floor === 'path') { const A = P.path; for (const c of v[0]) { put(world, b, [A.at[0] + (c % A.w) * 2 + 1, A.at[1] + Math.floor(c / A.w) * 2 + 1]); await tick(world, bots, 2); } look(world, b, [A.lever[0] + 0.5, A.lever[1] + 0.9]); } else if (T.floor === 'plate') { for (const [i, k] of v[0].entries()) { put(world, bots[i % bots.length], P.plates.at[k]); await tick(world, bots, 14); } } else { const c = look(world, b, g.dev); if (!c?.ui) throw new Error(`${q.type}: 台が 開かない ${JSON.stringify(c)}`); b.send({ t: 'my', k: 'act', id: c.id, a: 'try', v: v[0] }); }
  await tick(world, bots, 4);
  if (!q.open) throw new Error(`${q.type}: 開かない`);
}
export async function solveAll(world, bots, run, P) {
  for (const layer of P.flow) { findAll(world, bots, run, P, layer); for (const id of layer) await solveGate(world, bots, run, P, id); }
}
// ボス戦から 宝箱の 部屋まで
export async function finish(world, bots, run, max = 900) { for (let i = 0; i < max && !run.hall; i++) await tick(world, bots, 20); return !!run.hall; }
