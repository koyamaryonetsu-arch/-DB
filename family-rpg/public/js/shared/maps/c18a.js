// 第6部 第1章 第1幕「鳥のいない朝」の マップを まとめる（maps/index.js の buildMaps で まぜる。第5部 第3章の あと）※ ネタバレ注意（docs/plan-part6.md）
//   吹きだまりの浜 c18a_drift →（北）船の 山 c18a_wreck_1〜4 → 頂上 c18a_top。外からは 飛んで 入る（場面 6）
//   旗が 閉じて いる 間は、地図そのものを 足さない。いまは 下じき（仮の 床・行き来だけ）
import { base, add, warp, gate, act, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { attachPeople18 } from './c18a-people.js';
import { C18A, C18A_MAP, C18A_TABLE, C18A_TRACKS, PART6_C18A_OPEN } from './c18a-flags.js';
import { C18A_DRIFT_NAME, C18A_WRECK_NAME, C18A_TOP_NAME } from './c18a-names.js';
import { DRIFT_ROWS18A, DRIFT_POS18A, DRIFT_SCENERY18A, DRIFT_PRINTS18A, WRECK_ROWS18A, WRECK_POS18A, WRECK_PRINTS18A, WRECK_SCENERY18A, ROPES18A, SAILS18A, WIND18A, TOP_ROWS18A, TOP_POS18A, TOP_SCENERY18A } from './c18a-rows.js';

const D = (k) => T[`C18A_${k}`];
const LEG_DRIFT = { '#': D('BANK'), g: D('SAND'), p: D('HARD'), v: D('WAVE'), l: D('LETTER'), b: D('BOARD'), '~': D('SEA'), '.': D('FILL'), D: D('DOOR'), H: D('SAND'), 1: D('DOOR1'), 2: D('DOOR2'), 3: D('DOOR3'), 4: D('DOOR4'), 5: D('DOOR5'), 6: D('DOOR6'), 7: D('DOOR7'), P: D('PERCH'), k: D('KITES'), u: D('UROCK'), h: D('HATS'), M: D('MAST'), K: D('KITE'), t: D('STUB'), R: D('ROOF'), F: D('FLOT'), U: D('UMB'), m: D('LETS'), B: D('BOTTLE'), A: D('ANCHOR'), O: D('BOAT'), c: D('CRATE'), N: D('DUNE') };
const LEG_WRECK = { '#': D('WWALL'), g: D('HULL'), o: D('PORT'), x: D('GAP'), c: D('CEIL'), a: D('CABIN'), d: D('DECK'), S: D('SAILW'), f: D('FOG'), '=': D('RAILW'), T: D('STEPS'), Y: D('LUSTER'), q: D('PLATES'), n: D('MENU'), C: D('CLOCK'), k: D('DESK'), L: D('WLAMP'), W: D('HAMMOCK'), B: D('BSHIP'), e: D('BOXES'), i: D('FLAG'), r: D('ROPE'), u: D('SPOUT'), Z: D('PATCH'), '.': D('FILLW') };
const FLOORS = [{ ground: D('HULL'), outside: 'c18hold', bg2d: '#35302f' }, { ground: D('CEIL'), outside: 'c18hold', bg2d: '#35302f' }, { ground: D('DECK'), outside: 'c18fog', bg2d: '#cdd2d3' }, { ground: D('DECK'), outside: 'c18sail', bg2d: '#b9ae9a' }], SKY = { sky3d: { bg: '#cdd2d3', fog: 0xcdd2d3 } };
const SAFE = 'safe:c18a';
// c15: false … 第5部の 大地では ない（相棒は 来ない・番号の 大地の 絵を 出さない）。c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミトは いつも どおり）
const look = { c15: false, c18: true, kind: 'dungeon', ground: T.C17A_GROUND };
const build = (id, name, rows, extra) => { const m = base(id, name, rows, extra.leg || LEG_WRECK, SAFE, { ...look, ...extra }); m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; delete m.leg; return m; };

export function buildC18a() {
  const { drift, w1, w2, w3, w4, top } = C18A_MAP, W = WRECK_POS18A;
  const list = [
    build(drift, C18A_DRIFT_NAME, DRIFT_ROWS18A, { table: C18A_TABLE.drift, bgm: C18A_TRACKS.drift, leg: LEG_DRIFT, ground: D('SAND'), outside: 'c18sea', bg2d: '#81939b', sky3d: { bg: '#cdd2d3', fog: 0xcdd2d3 }, air18: { cloud: 1 }, scenery: DRIFT_SCENERY18A, prints: DRIFT_PRINTS18A }),
    ...[w1, w2, w3, w4].map((id, i) => build(id, C18A_WRECK_NAME, WRECK_ROWS18A[i], { table: C18A_TABLE.wreck, bgm: C18A_TRACKS.wreck, indoor: true, ...FLOORS[i], ...(i > 1 ? SKY : {}), prints: WRECK_PRINTS18A[i], scenery: WRECK_SCENERY18A[i], wind18: WIND18A[i], air18: { wind: 1 } })),
    build(top, C18A_TOP_NAME, TOP_ROWS18A, { table: '', bgm: C18A_TRACKS.wreck, ...FLOORS[2], ...SKY, scenery: TOP_SCENERY18A, air18: { cloud: 1, paper: 1 } }),
  ];
  const at = [[drift, DRIFT_POS18A], [w1, W[0]], [w2, W[1]], [w3, W[2]], [w4, W[3]], [top, TOP_POS18A]];
  for (let i = 1; i < at.length; i++) { // 上へ・下へ
    const [a, P] = at[i - 1], [b, Q] = at[i]; warp(list[i - 1], P.north, b, Q.arrive, 'up'); warp(list[i], Q.south, a, P.back, 'down');
  }
  // 帆の とびらと 綱（印は ROPES18A。引く 場面は 物語の 係）
  for (const q of SAILS18A) for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) gate(list[q.floor], { x, y }, D(q.open ? 'SAILW' : 'SAILO'), D(q.open ? 'SAILO' : 'SAILW'), q.flag);
  for (const q of ROPES18A) gate(list[q.floor], q, D('ROPE'), D('ROPEON'), q.flag);
  return list;
}
export function attachC18a(maps, open = PART6_C18A_OPEN) {
  if (!open) return;
  add(maps, buildC18a());
  if (maps.sea) maps.sea.wall18 = { x: maps.sea.w + 1, flag: C18A.start }; // 東の 海に 立つ 嵐の かべ（client/render/c18-wall.js）
  attachPeople18(maps); // 人・線（物語の 係）
  // 地図の 絵に もう ある 物（綱・皿・机 など）は、小さな 絵を 重ねない。調べる 文は そのまま
  const drawn = new Set(['ROPE', 'PLATES', 'MENU', 'CLOCK', 'DESK', 'HAMMOCK', 'WLAMP', 'BSHIP', 'SPOUT', 'PATCH', 'BOXES'].map(D)); for (const id of Object.values(C18A_MAP)) { const m = maps[id]; for (const n of m.npcs) if (String(n.sprite).startsWith('c18x_') && drawn.has(m.tiles[Math.floor(n.y) * m.w + Math.floor(n.x)])) { n.sprite = 'c18x_none'; n.noShadow = true; } }
  // 風の 抜ける あな: その 階の はじめの 所へ 下りられる（綱を 引いた 人と はぐれても、閉じこめられない）
  WRECK_POS18A.forEach((P, i) => { for (const q of P.spouts || []) act(maps[Object.values(C18A_MAP)[i + 1]], q.x, q.y, `c18a_x_spout${i + 1}`); });
}
