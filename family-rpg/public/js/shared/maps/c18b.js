// 第6部 第1章 第2幕「びんの山」の マップを まとめる（maps/index.js の buildMaps で まぜる。第1幕の あと）※ ネタバレ注意（docs/part6/plan-c18b.md）
//   船の 山の 頂 c18a_top →（裏の 下り口）宙づりの 船団 c18b_rope_1〜3 → 札の 家 c18b_kuga →（裏の 戸）びんの 山 c18b_bottle_1〜3 → 上の たな c18b_shelf
//   札の 家の 小さな 木の ドアは、浜の ドアだけの 原の 7つ目（かぎが 開いてから 行き来）
//   旗が 閉じて いる 間は、地図そのものを 足さない。いまは 下じき（仮の 床・行き来だけ）
import { base, add, warp, after, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C18A_MAP } from './c18a-flags.js';
import { DRIFT_POS18A } from './c18a-rows.js';
import { C18B, C18B_MAP, C18B_TABLE, C18B_TRACKS, PART6_C18B_OPEN } from './c18b-flags.js';
import { C18B_ROPE_NAME, C18B_KUGA_NAME, C18B_BOTTLE_NAME, C18B_SHELF_NAME } from './c18b-names.js';
import { ROPE_ROWS18B, ROPE_POS18B, KUGA_ROWS18B, KUGA_POS18B, BOTTLE_ROWS18B, BOTTLE_POS18B, SHELF_ROWS18B, SHELF_POS18B, TOP_GATE18B, TOP_BACK18B } from './c18b-rows.js';

const LEG = { '#': T.C18A_WWALL, g: T.C18A_DECK }; // 仮の 床（タイル 2091〜 は 土地の 係）
const SAFE = 'safe:c18b';
// c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミトは いつも どおり）。第1幕の c18a.js と 同じ
const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', ground: T.C18A_DECK };
const build = (id, name, rows, extra) => { const m = base(id, name, rows, LEG, SAFE, { ...look, ...extra }); m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };

export function buildC18b() {
  const { r1, r2, r3, kuga, b1, b2, b3, shelf } = C18B_MAP, R = ROPE_POS18B, B = BOTTLE_POS18B;
  const list = [
    ...[r1, r2, r3].map((id, i) => build(id, C18B_ROPE_NAME, ROPE_ROWS18B[i], { table: C18B_TABLE.rope, bgm: C18B_TRACKS.rope })),
    build(kuga, C18B_KUGA_NAME, KUGA_ROWS18B, { table: '', bgm: C18B_TRACKS.kuga, indoor: true }),
    ...[b1, b2, b3].map((id, i) => build(id, C18B_BOTTLE_NAME, BOTTLE_ROWS18B[i], { table: C18B_TABLE.bottle, bgm: C18B_TRACKS.bottle })),
    build(shelf, C18B_SHELF_NAME, SHELF_ROWS18B, { table: '', bgm: C18B_TRACKS.shelf, indoor: true }),
  ];
  const at = [[r1, R[0]], [r2, R[1]], [r3, R[2]], [kuga, KUGA_POS18B], [b1, B[0]], [b2, B[1]], [b3, B[2]], [shelf, SHELF_POS18B]];
  const need = { [kuga]: C18B.rope, [b1]: C18B.kite, [shelf]: C18B.eater }; // その 先へ 行ける ように なる 印
  for (let i = 1; i < at.length; i++) { // 奥へ・手前へ
    const [a, P] = at[i - 1], [b, Q] = at[i]; warp(list[i - 1], P.north, b, Q.arrive, 'up', need[b] && after(need[b])); warp(list[i], Q.south, a, P.back, 'down');
  }
  return list;
}
export function attachC18b(maps, open = PART6_C18B_OPEN) {
  if (!open || !maps[C18A_MAP.top]) return; // 第1幕が 無ければ 足さない
  add(maps, buildC18b());
  const top = maps[C18A_MAP.top], drift = maps[C18A_MAP.drift], r1 = maps[C18B_MAP.r1], kuga = maps[C18B_MAP.kuga], d7 = DRIFT_POS18A.doors[6];
  warp(top, TOP_GATE18B, r1.id, ROPE_POS18B[0].arrive, 'up', after(C18B.start)); warp(r1, ROPE_POS18B[0].south, top.id, TOP_BACK18B, 'right');
  warp(kuga, KUGA_POS18B.door7, drift.id, { x: d7.x, y: d7.y + 1 }, 'down', after(C18B.kuga)); // 浜 → 札の 家は、ドアを 調べる 台本（story-c18a-side.js の 7つ目）の 方で
}
