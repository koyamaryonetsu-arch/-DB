// リーダーに「ついていく」（自動追跡）の 人か・リーダーと はなれた 段に いるか（サーバー。world/traps.js と 跳ぶ・下りる しかけ〈c18c-play.js の throwTo〉から）
import { MAPS, isBlocked } from '../maps/index.js';
import { partyOf } from './party.js';

const leadOf = (world, s) => { const p = s.follow && partyOf(world, s), lead = p && p.leader !== s.id && world.sessions.get(p.leader); return lead && lead.map === s.map ? lead : null; };
// 「ついていく」で 歩いて いる（リーダーが 同じ 地図に いる 時だけ）
export const following = (world, s) => !!leadOf(world, s);
// ついて 歩いて いて、歩いて リーダーの 所まで 行ける（同じ 段に いる）。この 間は、草・ふち・葉を ふんでも 1人では 跳ばない（リーダーと いっしょに 動く。world.js の warpFollowers）
//   行けない（リーダーが 先に 跳んだ・つなぎ直した）人は、自分で 跳べる
export function withLead(world, s) {
  const lead = leadOf(world, s), map = MAPS[s.map]; if (!lead || !map) return false;
  const has = world.hasFlagFn(s), key = (x, y) => y * map.w + x, goal = key(Math.floor(lead.x), Math.floor(lead.y)), q = [key(Math.floor(s.x), Math.floor(s.y))], seen = new Uint8Array(map.w * map.h); seen[q[0]] = 1;
  for (const k of q) {
    if (k === goal) return true; const x = k % map.w, y = (k - x) / map.w;
    for (const [nx, ny] of [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]]) { if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue; const n = key(nx, ny); if (!seen[n] && (n === goal || !isBlocked(map, nx, ny, has))) { seen[n] = 1; q.push(n); } }
  }
  return false;
}
