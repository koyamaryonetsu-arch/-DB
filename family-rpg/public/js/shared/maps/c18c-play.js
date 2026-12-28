// 第6部 第1章 第3幕: しかけを 地図に 足す（しかけの 係。c18c-people.js の 終わりから 1行で よぶ）※ ネタバレ注意
//   もとの 表は 土地の 係の c18c-rows.js（面 PANELS18C・破れ目 TEARS18C・高い 所から 下りる DROPS18C・ぬい目 SEAMS18C）。まだ 無い 物は、無い まま 動く
//   台本は data/story-c18c-play.js、動きは world/c18c-play.js・c18c-watch.js
import * as ROWS from './c18c-rows.js';
import { npc, after, act } from './c16-kit.js';
import { C18C, C18C_MAP as W } from './c18c-flags.js';
import { FOLK18C } from './c18c-names.js';

const { PANELS18C = [], DROPS18C = [], SEAMS18C = [], SAIL_POS18C } = ROWS, TEARS = ROWS.TEARS_18C || ROWS.TEARS18C || [], P0 = SAIL_POS18C[0], q = (x, y) => ({ x, y });
export const REELS18C = PANELS18C.flat().map((p) => p.id); // 巻き上げ機の ある 面
export const YANE_ART18 = 'c18b_homori_a'; // 年寄りの 帆守り（絵の 係の 物が できたら かえる）
export const YANE_HOME18 = q(P0.arrive.x, P0.arrive.y - 1), YANE_AT18 = q(P0.arrive.x - 2, P0.arrive.y - 2); // 屋根番が 終わって 立つ 所・年寄りの 帆守りの 所
// 守る ぬい目 6つ: ぬい目の 道の 角から、入口に 近すぎない 所を、なるべく はなして
function watchSpots(m) {
  const all = [...new Map((SEAMS18C[0] || [[[8, 12], [38, 12], [8, 28], [38, 28], [23, 10], [23, 30]]]).flat().map(([x, y]) => [`${x},${y}`, q(x, y)])).values()].filter((s) => s.y > 6 && s.y < m.h - 4 && Math.hypot(s.x - P0.arrive.x, s.y - P0.arrive.y) > 5), out = [];
  while (out.length < 6 && all.length) { const d = (s) => (out.length ? Math.min(...out.map((o) => Math.hypot(o.x - s.x, o.y - s.y))) : -Math.hypot(s.x - P0.arrive.x, s.y - P0.arrive.y)); all.sort((a, b) => d(b) - d(a)); out.push(all.shift()); }
  return out;
}
export function attachPlay18c(maps) {
  const list = [W.s1, W.s2, W.s3].map((id) => maps[id]); if (!list[0]) return;
  list.forEach((m, i) => {
    if (!m) return; const below = i ? { map: [W.s1, W.s2][i - 1], ...SAIL_POS18C[i - 1].back } : { map: W.town, ...ROWS.TOWN_POS18C.ladderOut };
    m.panels18 = PANELS18C[i] || []; m.drops18 = DROPS18C[i] || [];
    m.tears18 = (TEARS[i] || []).map((t) => ({ ...t, back: t.back ? { ...t.back, map: W[t.back.map] || t.back.map || below.map } : below })); // 落ちた 先（書いて いなければ、下の 階の 道の 上）
    for (const p of m.panels18) for (const r of p.reel || []) act(m, r.x, r.y, `c18c_reel_${p.id}`);
    for (const p of m.panels18) for (const c of m.chests || []) if (p.chest && c.x === p.chest.x && c.y === p.chest.y) c.show = p.tight ? after(`@tn${p.id}`) : { not: [`@tn${p.id}`] }; // 底の 宝は、ゆるんで いる 時だけ
  });
  const m = list[0]; m.watch18 = watchSpots(m); m.watchHome18 = YANE_HOME18; m.air18 ||= { sail: 1 }; // air18 … ぬい目の 輪を かく（render/c18-air.js）
  m.npcs.push(npc('c18c_homori', FOLK18C.homori, [YANE_AT18.x, YANE_AT18.y], YANE_ART18, 'c18c_homori', { dir: 'down', show: after(C18C.tear) })); // 年寄りの 帆守り: ほころびの 後。帆の 上は いつも 夜なので、時こくは 見ない
}
