// 第135回 F4班: 全滅で 目を 覚ます 所（はじめての 子は 教会で お祈りを しないので、新しい 町に 着いても はじめの 村へ もどされて いた）
//   ・新しい 町・村に はじめて 入ると、その 町を おぼえる（c.wake = 町の id）。教会で お祈りを すると 消える（お祈りした 所が 先）
//     物語が いのりの場所を きめた 時（台本の 'spawn'）も 消える
//   ・全滅の 時（world.js の respawn）は、c.wake が あれば その 町の 教会の 前（教会の ない 町は ルーラで おりる 所）で 目を 覚ます
//   ・ルーラの「最後に祈った場所」（c.spawn）は かえない
//   ・手伝って いる 人は 今までどおり リーダーの 所（リーダーの c.wake。手伝いの 間は 自分の c.wake も かわらない）
//   ・第5部 第3章の、野営地で 名前を よんだ 後〜章が 終わる まで: 鉄の 森・ゆりかごの 間は、野営地に 読みかえる（遠回りに なるため。c.wake・c.spawn は そのまま）
//   ・ひみつのダンジョン・星の 階段 など、もどる 所が きまって いる 物は そちらが 先（world.js の respawn の はじめ）
import { MAPS, SEA_PLACES } from '../maps/index.js';
import { PLACES } from '../maps/overworld.js';
import { PAST_PLACES } from '../data/past-places.js';
import { ruraShown } from '../data/rura-places.js';
import { warpDest } from './services.js';
import { pastLanding } from './travel.js';
import { C15A_MAP } from '../maps/c15a-flags.js';
import { C17A_MAP } from '../maps/c17a-flags.js';
import { C17B_MAP } from '../maps/c17b-flags.js';
import { C17C } from '../maps/c17c-flags.js';
import { C17D } from '../maps/c17d-flags.js';

// 町や 村で ない 行き先（星見の丘・メダル王の島・湖）は おぼえない
const NOT_TOWN = new Set(['shrine', 'medal', 'c12d_lake', 'c13d_lake']);
const rectOf = (p) => p.rect || [p.x, p.y, p.w, p.h];
const placeOf = (id) => PLACES[id] || SEA_PLACES[id] || PAST_PLACES[id] || null;

export function noteWake(c, id) {
  if (c && !NOT_TOWN.has(id) && placeOf(id)) c.wake = id;
}
export function clearWake(c) {
  if (c) delete c.wake;
}

// その 町の 教会の 人（いなければ null）
function churchOf(map, rect) {
  const [x, y, w, h] = rect;
  return (map.npcs || []).find((n) => !n.show && /priest(?!ess)|prayer/.test(n.id) && n.x >= x && n.y >= y && n.x < x + w && n.y < y + h) || null;
}

const CAMP_FOR = new Set([C17A_MAP.iron, C17B_MAP.cradle]);
const toCamp = (c, map) => !!(c?.flags?.[C17C.start] && !c.flags[C17D.clear] && MAPS[map]?.c15 && CAMP_FOR.has(c.wake || c.spawn?.map));

// c.wake の 場所（{ map, x, y, name } か null）。map … 全滅した 所（千年前の 町へは、千年前で 全滅した 時だけ）
export function wakeSpot(c, map) {
  const camp = toCamp(c, map), id = camp ? C15A_MAP.beach : c?.wake;
  const p = typeof id === 'string' ? placeOf(id) : null;
  if (!p || NOT_TOWN.has(id)) return null;
  const mapId = p.map || 'overworld';
  const m = MAPS[mapId];
  if (!m || !!m.past !== !!MAPS[map]?.past) return null;
  // 物語の とちゅうで まだ もどれない 町（ルーラにも 出ない）
  if (!camp && !PAST_PLACES[id] && !ruraShown(id, c.visited, c.flags)) return null;
  const pr = churchOf(m, rectOf(p));
  if (pr) return { map: mapId, x: pr.x + 0.5, y: pr.y + 1.5, name: p.name };
  const to = PAST_PLACES[id] ? pastLanding(id) : warpDest(id);
  return to ? { map: to.map, x: to.x, y: to.y, name: p.name } : null;
}
