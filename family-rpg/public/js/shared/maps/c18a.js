// 第6部 第1章 第1幕「鳥のいない朝」の マップを まとめる（maps/index.js の buildMaps で まぜる。第5部 第3章の あと）※ ネタバレ注意（docs/plan-part6.md）
//   吹きだまりの浜 c18a_drift →（北）船の 山 c18a_wreck_1〜4 → 頂上 c18a_top。外からは 飛んで 入る（場面 6）
//   旗が 閉じて いる 間は、地図そのものを 足さない。いまは 下じき（仮の 床・行き来だけ）
import { base, add, warp, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { attachPeople18 } from './c18a-people.js';
import { C18A_MAP, C18A_TABLE, C18A_TRACKS, PART6_C18A_OPEN } from './c18a-flags.js';
import { C18A_DRIFT_NAME, C18A_WRECK_NAME, C18A_TOP_NAME } from './c18a-names.js';
import { DRIFT_ROWS18A, DRIFT_POS18A, WRECK_ROWS18A, WRECK_POS18A, TOP_ROWS18A, TOP_POS18A } from './c18a-rows.js';

const LEG = { '#': T.C17A_CLIFF, g: T.C17A_GROUND }; // 仮の 床（タイル 2011〜 は 土地の 係）
const SAFE = 'safe:c18a';
// c15: false … 第5部の 大地では ない（相棒は 来ない・番号の 大地の 絵を 出さない）。c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミトは いつも どおり）
const look = { c15: false, c18: true, kind: 'dungeon', ground: T.C17A_GROUND };
const build = (id, name, rows, extra) => { const m = base(id, name, rows, LEG, SAFE, { ...look, ...extra }); m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };

export function buildC18a() {
  const { drift, w1, w2, w3, w4, top } = C18A_MAP, W = WRECK_POS18A;
  const list = [
    build(drift, C18A_DRIFT_NAME, DRIFT_ROWS18A, { table: C18A_TABLE.drift, bgm: C18A_TRACKS.drift }),
    ...[w1, w2, w3, w4].map((id, i) => build(id, C18A_WRECK_NAME, WRECK_ROWS18A[i], { table: C18A_TABLE.wreck, bgm: C18A_TRACKS.wreck, indoor: true })),
    build(top, C18A_TOP_NAME, TOP_ROWS18A, { table: '', bgm: C18A_TRACKS.wreck }),
  ];
  const at = [[drift, DRIFT_POS18A], [w1, W[0]], [w2, W[1]], [w3, W[2]], [w4, W[3]], [top, TOP_POS18A]];
  for (let i = 1; i < at.length; i++) { // 上へ・下へ
    const [a, P] = at[i - 1], [b, Q] = at[i]; warp(list[i - 1], P.north, b, Q.arrive, 'up'); warp(list[i], Q.south, a, P.back, 'down');
  }
  return list;
}
export function attachC18a(maps, open = PART6_C18A_OPEN) {
  if (!open) return;
  add(maps, buildC18a());
  attachPeople18(maps); // 人・線（物語の 係）
}
