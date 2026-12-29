// 第6部 第1章 第2幕「びんの山」の マップを まとめる（maps/index.js の buildMaps で まぜる。第1幕の あと）※ ネタバレ注意（docs/part6/plan-c18b.md）
//   船の 山の 頂 c18a_top →（裏の 下り口）宙づりの 船団 c18b_rope_1〜3 → 札の 家 c18b_kuga →（裏の 戸）びんの 山 c18b_bottle_1〜3 → 上の たな c18b_shelf
//   札の 家の 小さな 木の ドアは、浜の ドアだけの 原の 7つ目（かぎが 開いてから 行き来）
//   旗が 閉じて いる 間は、地図そのものを 足さない。形は c18b-rows.js、しかけの きまりは shared/c18b-rules.js
import { base, add, warp, gate, after, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C18A, C18A_MAP } from './c18a-flags.js';
import { DRIFT_POS18A } from './c18a-rows.js';
import { C18B, C18B_MAP, C18B_TABLE, C18B_TRACKS, PART6_C18B_OPEN } from './c18b-flags.js';
import { C18B_ROPE_NAME, C18B_KUGA_NAME, C18B_BOTTLE_NAME, C18B_SHELF_NAME } from './c18b-names.js';
import { attachPeople18b } from './c18b-people.js';
import { ROPE_ROWS18B, ROPE_POS18B, ROPE_PRINTS18B, ROPE_SCENERY18B, PLANKS18B, SCALES18B, LOADS18B, KUGA_ROWS18B, KUGA_POS18B, KUGA_SCENERY18B, KUGA_PRINTS18B, KUGA_ITEMS18B, ROPE_ITEMS18B, BOTTLE_ITEMS18B, SHELF_ITEMS18B, BOTTLE_ROWS18B, BOTTLE_POS18B, BOTTLE_SCENERY18B, BOTTLE_PRINTS18B, CLOTHS18B, SLIDES18B, SHELF_ROWS18B, SHELF_POS18B, SHELF_SCENERY18B, SHELF_PRINTS18B, TOP_GATE18B, TOP_BACK18B } from './c18b-rows.js';

const D = (k) => T[`C18B_${k}`];
const LEG = { C: D('CLIFF'), l: D('LEDGE'), '~': D('VFOG'), s: D('SHIP'), r: D('RAIL'), '=': D('PLANK'), o: D('LOAD'), L: D('LEVER') }, LEG_K = { K: D('KWALL'), k: D('KFLOOR'), m: D('KRUG'), o: D('KFILL') }, LEG_G = { W: D('GWALL'), y: D('GSKY'), g: D('GSAND'), a: D('GLA'), b: D('GLB'), c: D('GLC'), t: D('CLOTH'), S: D('GSTEEP'), o: D('GFILL') }, LEG_S = { w: D('SWALL'), f: D('SFLOOR'), o: D('SFILL') };
const SAFE = 'safe:c18b';
// c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミトは いつも どおり）。第1幕の c18a.js と 同じ
const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', flip18: true }; // flip18 … 印で 地面の 絵が かわる（c15-scenery.js の landSig）
const build = (id, name, rows, extra) => { const m = base(id, name, rows, extra.leg || LEG, SAFE, { ...look, ...extra }); delete m.leg; m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };

export function buildC18b() {
  const { r1, r2, r3, kuga, b1, b2, b3, shelf } = C18B_MAP, R = ROPE_POS18B, B = BOTTLE_POS18B;
  const list = [
    ...[r1, r2, r3].map((id, i) => build(id, C18B_ROPE_NAME, ROPE_ROWS18B[i], { table: C18B_TABLE.rope, bgm: C18B_TRACKS.rope, ground: D('LEDGE'), outside: 'c18valley', bg2d: '#8aa3ad', sky3d: { bg: '#a3b8c0', fog: 0xa3b8c0 }, prints: ROPE_PRINTS18B[i], scenery: ROPE_SCENERY18B[i], loads18: LOADS18B[i], air18: { valley: 1 } })),
    build(kuga, C18B_KUGA_NAME, KUGA_ROWS18B, { table: '', bgm: C18B_TRACKS.kuga, indoor: true, leg: LEG_K, ground: D('KFLOOR'), outside: 'c18house', bg2d: '#3e3127', prints: KUGA_PRINTS18B, scenery: KUGA_SCENERY18B }),
    ...[b1, b2, b3].map((id, i) => build(id, C18B_BOTTLE_NAME, BOTTLE_ROWS18B[i], { table: C18B_TABLE.bottle, bgm: C18B_TRACKS.bottle, leg: LEG_G, ground: D('GSAND'), outside: 'c18glass', bg2d: '#5a7086', sky3d: { bg: '#5a7086', fog: 0x5a7086 }, prints: BOTTLE_PRINTS18B[i], scenery: BOTTLE_SCENERY18B[i], slides18: SLIDES18B[i], air18: { glass: 1 } })),
    build(shelf, C18B_SHELF_NAME, SHELF_ROWS18B, { table: '', bgm: C18B_TRACKS.shelf, indoor: true, leg: LEG_S, ground: D('SFLOOR'), outside: 'c18shelf', bg2d: '#2b2934', prints: SHELF_PRINTS18B, scenery: SHELF_SCENERY18B }),
  ];
  const at = [[r1, R[0]], [r2, R[1]], [r3, R[2]], [kuga, KUGA_POS18B], [b1, B[0]], [b2, B[1]], [b3, B[2]], [shelf, SHELF_POS18B]];
  const need = { [kuga]: C18B.rope, [b1]: C18B.kite, [shelf]: C18B.eater }; // その 先へ 行ける ように なる 印
  for (let i = 1; i < at.length; i++) { // 奥へ・手前へ
    const [a, P] = at[i - 1], [b, Q] = at[i]; warp(list[i - 1], P.north, b, Q.arrive, 'up', need[b] && after(need[b])); warp(list[i], Q.south, a, P.back, 'down');
  }
  // 調べる 物の 足もと（通れない マス）。印で 出る／なくなる 物は、床と 入れかわる
  const stands = (m, l, tile) => { const by = new Map(); for (const q of l) for (let i = 0; q.k && i < q.w; i++) { const k = q.y * m.w + q.x - Math.floor((q.w - 1) / 2) + i; by.set(k, [...(by.get(k) || []), q]); } for (const [k, qs] of by) { const at = { x: k % m.w, y: Math.floor(k / m.w) }, q = qs[0], floor = m.tiles[k]; if (qs.length > 1 || (!q.flag && !q.not)) m.tiles[k] = tile; else if (q.flag) gate(m, at, floor, tile, q.flag); else { m.tiles[k] = tile; gate(m, at, tile, floor, q.not); } } };
  ROPE_ITEMS18B.forEach((l, i) => stands(list[i], l, D('LOAD'))); stands(list[3], KUGA_ITEMS18B, D('KFILL')); BOTTLE_ITEMS18B.forEach((l, i) => stands(list[4 + i], l.filter((q) => !q.night), D('GFILL'))); stands(list[7], SHELF_ITEMS18B, D('SFILL'));
  // わたり板（同じ 高さに なった 時だけ 渡る）・布の 道（印で おりる）。印が 無い 時の 姿は、地図の マスの 方
  const swap = (m, q, tile) => { for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) { const was = m.tiles[y * m.w + x]; if (tile === D('PLANK') && was !== D('VFOG') && was !== D('RAIL')) continue; gate(m, { x, y }, was, tile, q.flag); } };
  PLANKS18B.forEach((l, i) => l.forEach((q) => q.flag && swap(list[i], q, D('PLANK'))));
  list[6].moon18 = BOTTLE_ITEMS18B[2].filter((q) => q.id === 'moongap').map((q) => ({ x: q.x, y: q.y }));
  SCALES18B.forEach((l, i) => { list[i].scales18 = l; }); CLOTHS18B.forEach((l, i) => { list[4 + i].cloths18 = l; l.forEach((q) => swap(list[4 + i], { ...q.strip, flag: q.flag }, D('CLOTH'))); });
  return list;
}
export function attachC18b(maps, open = PART6_C18B_OPEN) {
  if (!open || !maps[C18A_MAP.top]) return; // 第1幕が 無ければ 足さない
  add(maps, buildC18b());
  const top = maps[C18A_MAP.top], drift = maps[C18A_MAP.drift], r1 = maps[C18B_MAP.r1], kuga = maps[C18B_MAP.kuga], d7 = DRIFT_POS18A.doors[6];
  top.scenery.push({ k: 'gladder', x: TOP_GATE18B.x + 0.5, y: TOP_GATE18B.y + 1.1, s: 0.8, flag: C18A.act1 });
  warp(top, TOP_GATE18B, r1.id, ROPE_POS18B[0].arrive, 'up', after(C18B.start)); warp(r1, ROPE_POS18B[0].south, top.id, TOP_BACK18B, 'right');
  warp(kuga, KUGA_POS18B.door7, drift.id, { x: d7.x, y: d7.y + 1 }, 'down', after(C18B.kuga)); // 浜 → 札の 家は、ドアを 調べる 台本（story-c18a-side.js の 7つ目）の 方で
  (drift.links = drift.links || []).push({ x: d7.x, y: d7.y, to: kuga.id, show: after(C18B.kuga) }); // しるしの 道にも（入れる 人だけ。無いと 船の 山を 登り直す 道を さす）
  attachPeople18b(maps); // 人・線・調べる 物・宝箱（物語の 係）。その 終わりで しかけ（c18b-play.js）
}
