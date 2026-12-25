// 第5部 第3章 第4幕「名前をよぶ」（第159回）の マップ（maps/index.js の buildMaps で まぜる。第3幕の あと）※ ネタバレ注意（docs/plan-part5-ch3.md）
//   星の 甲板 c17d_deck。いまは 土地の 絵の 係が おいた 形だけ（場面の 線・人は 物語の 係が 足す）。旗が 閉じて いる 間は、地図そのものを 足さない
import { base, add, npc, after, trig, act, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C17D, C17D_NEED, C17D_MAP, C17D_BATTLE, C17D_TABLE, PART5_C17D_OPEN } from './c17d-flags.js';
import { putHill17 } from './c17d-hill.js';
import { ZERO17, HOME17, HILL17D, MORN17D } from './c17d-names.js';
import { TSUMA17, SHORE17 } from './c17c-names.js';
import { landName } from '../land-names.js';
import { BEACH_POS15A as B15 } from './c15a-rows.js';
import { C17A_MAP } from './c17a-flags.js';
import { C16A_MAP, C16A_BATTLE } from './c16a-flags.js';
import { CAVE_POS16A } from './c16a-rows.js';
import { IRON_POS17A } from './c17a-rows.js';
import { C17C_TRACKS } from './c17c-flags.js';
import { DECK_ROWS17D, DECK_POS17D } from './c17d-rows.js';

export const C17D_DECK_NAME = '星の甲板';
const LEG = { ' ': T.VOID, d: T.C17D_DECK, r: T.C17D_RAIL, b: T.C17D_BED };
export function buildDeck() { // under16・indoor … 天気と 昼夜の 色は ない（いつも 星の 夜）
  return base(C17D_MAP.deck, C17D_DECK_NAME, DECK_ROWS17D, LEG, 'safe:c17d', { kind: 'dungeon', indoor: true, under16: 1, ground: T.C17D_DECK, outside: 'c15drift', bg2d: '#1c2860', sky3d: { bg: '#1c2860', fog: 0x1c2860 }, bgm: C17C_TRACKS.land, noRura: { text: '空の船の上だ。ここからは飛べない。\n下りる時は、来た方へ歩こう', exit: true }, deck17: 1, drift: { v: 0 } });
}
// 物語の あと（第159回 物語の 係）: 丘に すわった 船の 甲板。形は 星の 甲板と 同じ・ゆりかごの 下も 同じ。deck17 2 … まわりは 丘の 上の 夜空（絵は 土地の 係。ない 間は 1と 同じ）
export const C17D_SHIP_NAME = 'ただいま号の甲板';
function buildShip() {
  const m = Object.assign(buildDeck(), { id: C17D_MAP.ship, name: C17D_SHIP_NAME, areaName: () => C17D_SHIP_NAME, deck17: 2, noRura: null, warpKind: 'open' }), S = 'safe:c17d', near4 = (x, y) => [P.arrive, P.zero, P.star, P.bed].some((q) => Math.abs(q.x - x) <= 3 && Math.abs(q.y - y) <= 2);
  trig(m, 'c17d_off', { x: 0, y: P.arrive.y + 1, w: m.w, h: 3 });
  m.npcs.push(npc('c17d_home', HOME17, [P.zero.x, P.zero.y], `monf:${C17D_BATTLE.zero}~calm@84`, 'c17d_x_home', { big: true }), npc('c17d_1024', 'ゆりかご', [P.bed.x, P.bed.y], 'c17dx_bed', 'c17d_x_1024', { big: true }), npc('c17d_robo', '庭師のロボ', [P.bed.x + 4, P.bed.y + 1], 'c17bx_garden', 'c17d_x_robo'));
  act(m, P.star.x, P.star.y, 'c17d_x_star'); act(m, P.stand.x, 16, 'c17d_x_names'); act(m, P.moss.x, P.moss.y, 'c17d_x_foot'); act(m, 11, 22, 'c17d_x_map');
  const t = tableOr(C17D_TABLE.deck, S); m.zoneAt = (x, y) => (t !== S && !near4(x, y) && y > 25 ? t : S); if (t !== S) m.spawnCounts = { [t]: 2 };
  return m;
}
const P = DECK_POS17D;
export function attachC17d(maps, open = PART5_C17D_OPEN) {
  if (!open) return;
  add(maps, [buildDeck(), buildShip()]);
  const d = maps[C17D_MAP.deck], all = { x: 0, y: 0, w: d.w, h: d.h }, add1 = (id, ...n) => maps[id]?.npcs.push(...n);
  // 星の 甲板: はじめは 歩ける。ゆりかごの 前（はしから はしまで）で はじまり、あとは どこで 切れても、甲板の どこを 歩いても つづく
  trig(d, 'c17d_deck_event', { x: 0, y: 0, w: d.w, h: P.stand.y + 1 }, after(C17D_NEED, C17D.morning)); trig(d, 'c17d_deck_event', all, after(C17D.start, C17D.morning));
  trig(d, 'c17d_down_event', { x: 0, y: P.arrive.y + 1, w: d.w, h: 3 });
  const B = P.bed;
  d.npcs.push(npc('c17d_bed', '大きなゆりかご', [B.x, B.y], 'c17dx_bed_sleep', 'c17d_x_sleep', { big: true, show: after(C17D_NEED, C17D.home) }), npc('c17d_bed2', '大きなゆりかご', [B.x, B.y], 'c17dx_bed', 'c17d_x_bed', { big: true, show: after(C17D.home) }));
  const kn = npc('c17d_kp', '四角いひと', [B.x + 3, B.y + 1], 'c17x_keeper_sit', 'c17d_x_sleep', { dir: 'left', show: after(C17D_NEED) }); Object.defineProperty(kn, 'name', { get: () => landName('keeper'), enumerable: true });
  d.npcs.push(kn, npc('c17d_zero', ZERO17, [P.zero.x, P.zero.y], `monf:${C17D_BATTLE.zero}@84`, 'c17d_x_sleep', { big: true, show: after(C17D.start, C17D.calm) }), npc('c17d_zero2', ZERO17, [P.zero.x, P.zero.y], `monf:${C17D_BATTLE.zero}~calm@84`, 'c17d_x_sleep', { big: true, show: after(C17D.calm) }));
  for (const [x, y] of [[10, 29], [20, 29], [10, 31], [20, 31]]) if (d.tiles[y * d.w + x] === T.C17D_RAIL) act(d, x, y, 'c17d_x_edge');
  act(d, 11, 32, 'c17d_x_flow'); act(d, 19, 32, 'c17d_x_flow'); act(d, P.star.x, P.star.y, 'c17d_x_star'); act(d, 20, 28, 'c17d_x_moss');
  // 海岸: 第3幕の あとに 地上へ 下りた 人も、首長の 頭から また 登れる
  const N = SHORE17.neck; add1(SHORE17.map, npc('c17d_neck', '首長', [N.x, N.y], 'c17cx_neckhead', 'c17d_up_event', { big: true, show: after(C17D_NEED, C17D.clear) }));
  // 野営地の 朝（題の 前後で 切れた 人も、ここへ 帰ると つづき）
  const beach = maps[MORN17D.map]; trig(beach, 'c17d_home_event', MORN17D.zone, after(C17D.land, C17D.morning));
  // ───── 物語の あと ─────
  const kp = npc('c17d_keeper', '四角いひと', [MORN17D.pot.x, MORN17D.pot.y], 'c17x_keeper_cook', 'c17d_keeper', { show: after(C17D.morning) }); Object.defineProperty(kp, 'name', { get: () => landName('keeper'), enumerable: true }); add1(MORN17D.map, kp);
  act(beach, B15.nest.x, B15.nest.y, 'c17d_x_nest', after(C17D.morning));
  add1(HILL17D.map, npc('c17d_ship', HOME17, [HILL17D.at.x, HILL17D.at.y], 'c17dx_ship_on', 'c17d_ship', { big: true, show: after(C17D.clear) }));
  add1(HILL17D.map, npc('c17d_feather', '大きな羽', [HILL17D.feather.x, HILL17D.feather.y], 'c17dx_feather', 'c17d_x_feather', { show: after(C17D.morning) }));
  const S = SHORE17.stand, on = after(C17D.home); // 船団は、そのまま 海岸に（前の 所の となり）
  for (const [id, name, x, y, art] of [['cap', 'ツリバリ船長', S.x + 5, S.y - 1, 'c15c_captain'], ['uki', 'ウキ', S.x + 7, S.y + 2, 'c15c_ukio'], ['omo', 'オモリ', S.x + 9, S.y, 'c15c_omori'], ['ree', 'リール', S.x + 6, S.y + 4, 'c15c_reel'], ['tik', 'チクタク', S.x + 9, S.y + 4, 'c15c_tick']]) add1(SHORE17.map, npc(`c17d_${id}`, name, [x, y], art, `c17d_x_${id}`, { show: on }));
  add1(SHORE17.map, npc('c17d_tsuma', TSUMA17, [S.x + 3, S.y + 5], 'monf:c17c_tsumamia~calm@84', 'c17d_x_tsuma', { show: on }));
  const h = CAVE_POS16A.boss; add1(C16A_MAP.cave_2, npc('c17d_nobose', 'ノボセ', [h.x, h.y], `monf:${C16A_BATTLE.nobose}~calm@132`, 'c17d_x_nobose', { big: true, show: after(C17D.morning) }));
  for (const m of [d, maps[C17D_MAP.ship], maps[HILL17D.map]]) for (const n of m?.npcs || []) if (['c17d_bed', 'c17d_bed2', 'c17d_1024', 'c17d_ship'].includes(n.id)) n.noShadow = true; // 影は 甲板・丘の 絵の 側に 入って いる
  const f = maps[C17A_MAP.iron], q = IRON_POS17A.land; f?.npcs.push(npc('c17d_tags', '二枚の番号札', [q.x, q.y], 'c17dx_tags', 'c17d_x_tags', { show: after(C17D.clear) }));
  putHill17(maps[HILL17D.map], HILL17D.at, C17D.land); // 丘の 絵・船の 足もと（土地の 係）
}
