// 第6部 第1章 第4幕「からの巣」の マップを まとめる（maps/index.js の buildMaps で まぜる。第3幕の あと）※ ネタバレ注意（docs/part6/plan-c18d.md）
//   しおり場 c18c_edge の 東の はし → からの 巣の 森 c18d_nest_1〜3 → 幹の 中 c18d_trunk_1〜2 →（帆の すその たるみ）うろ c18d_top
//   旗が 閉じて いる 間は、地図そのものを 足さない（しおり場の 出入り口も 無い）。形は c18d-rows.js・c18d-rooms.js、床・絵は 絵の 係（tiles-c18d.js・c18d-parts.js）
import { base, add, warp, gate, after, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C18C_MAP } from './c18c-flags.js';
import { C18D, C18D_MAP, C18D_TABLE, C18D_TRACKS, PART6_C18D_OPEN } from './c18d-flags.js';
import { C18D_NAME, C18D_MARK as K } from './c18d-names.js';
import { NEST_ROWS18D, NEST_POS18D as N, NEST_SCENERY18D, NEST_PRINTS18D, BRANCH18D, DROPS18D, FALLS18D, RAFT18D, LEAD18D, LEAD2_18D, TRUNK_ROWS18D, TRUNK_POS18D as R, TRUNK_SCENERY18D, TRUNK_PRINTS18D, LEAVES18D, ROOTS18D, DROPS_T18D, LEAD_T18D, LEAD2_T18D, TOP_ROWS18D, TOP_POS18D as P, TOP_SCENERY18D, TOP_PRINTS18D } from './c18d-rows.js';
import { attachPeople18d } from './c18d-people.js';

const D = (k) => T[`C18D_${k}`], SAFE = 'safe:c18d';
const LEG_N = { W: D('WOODS'), D: D('DARK'), g: D('MOSS'), f: D('FEATH'), r: D('ROAD'), R: D('CRAG'), w: D('CRAG'), k: D('CRAG'), P: D('PERCH'), c: D('CREAK'), '~': D('POOL'), n: D('POOL'), C: D('CLEAR'), o: D('NPROP') };
const LEG_T = { '#': D('RING'), h: D('HEART'), s: D('SHELF'), v: D('HOLLOW'), l: D('LADDER'), L: D('LEAF'), b: D('NEHASHI'), K: D('CLAWS'), w: D('WORDS'), H: D('HANDR'), p: D('SAP'), t: D('STILL'), i: D('INSAIL'), o: D('TPROP') };
const LEG_U = { B: D('BARK'), O: D('OUT'), n: D('TSAIL'), s: D('TSEAM'), d: D('OLD'), D: D('DENT'), S: D('STONE'), o: D('UPROP') };
// c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミトは いつも どおり）。flip18 … 印で 置き物・地面の 絵が かわる 地図（枝の 上がり 下がり）
const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', flip18: true, soft18: true };
const FOREST = { ground: D('MOSS'), outside: 'c18dwoods', bg2d: '#7f938a', sky3d: { bg: '#b8cbbb', fog: 0xb8cbbb }, table: C18D_TABLE.nest, bgm: C18D_TRACKS.nest, leg: LEG_N, air18: { nest: 1 } };
const TRUNK = { ground: D('HEART'), outside: 'c18dring', bg2d: '#3a2c22', sky3d: { bg: '#33271f', fog: 0x33271f }, table: C18D_TABLE.trunk, bgm: C18D_TRACKS.trunk, leg: LEG_T, indoor: true, air18: { trunk: 1 } };
const TOP = { ground: D('TSAIL'), outside: 'c18dout', bg2d: '#aeb6bb', sky3d: { bg: '#c4ccd0', fog: 0xc4ccd0 }, table: '', bgm: C18D_TRACKS.top, leg: LEG_U, air18: { uro: 1 } };
const build = (id, name, rows, extra) => { const m = base(id, name, rows, extra.leg, SAFE, { ...look, ...extra }); delete m.leg; m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };
export const BRANCH_FLAG18 = (b) => `@fw${b.id}`;
export const EDGE_WAY18D = { out: [10, 11, 12, 13].map((y) => ({ x: 39, y })), back: { x: 37, y: 12 }, fuura: { x: 36, y: 11 } }; // しおり場の 東の はし（森への 道）

export function buildC18d() {
  const W = C18D_MAP, forest = [W.n1, W.n2, W.n3].map((id, i) => {
    const m = build(id, C18D_NAME.n, NEST_ROWS18D[i], { ...FOREST, scenery: NEST_SCENERY18D[i], prints: NEST_PRINTS18D[i] });
    m.branch18 = BRANCH18D.filter((b) => b.map === i); m.drops18 = DROPS18D[i]; m.falls18 = FALLS18D[i]; m.lead18 = LEAD18D[i]; if (i === 2) m.lead18b = LEAD2_18D;
    for (const b of m.branch18) for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) gate(m, { x, y }, D('CRAG'), D(b.c === 'w' ? 'WHITE' : 'BLACK'), BRANCH_FLAG18(b));
    if (i === 1) for (let y = RAFT18D.y; y < RAFT18D.y + RAFT18D.h; y++) for (let x = RAFT18D.x; x < RAFT18D.x + RAFT18D.w; x++) gate(m, { x, y }, D('POOL'), D('FEATH'), K.raft);
    return m;
  }), trunk = [W.t1, W.t2].map((id, i) => {
    const m = build(id, C18D_NAME.t, TRUNK_ROWS18D[i], { ...TRUNK, scenery: TRUNK_SCENERY18D[i], prints: TRUNK_PRINTS18D[i] });
    m.leaves18 = LEAVES18D[i]; m.roots18 = ROOTS18D[i]; m.drops18 = DROPS_T18D[i]; m.lead18 = LEAD_T18D[i]; if (i) m.lead18b = LEAD2_T18D; return m;
  }), top = build(W.top, C18D_NAME.top, TOP_ROWS18D, { ...TOP, scenery: TOP_SCENERY18D, prints: TOP_PRINTS18D });
  const list = [...forest, ...trunk, top], by = Object.fromEntries(list.map((m) => [m.id, m])), go = (a, l, b, t, dir, show) => { for (const p of [l].flat()) warp(by[a], p, b, t, dir, show); };
  go(W.n1, N[0].north, W.n2, N[1].arrive, 'up', after(K.mori)); go(W.n2, N[1].south, W.n1, N[0].back, 'down'); go(W.n2, N[1].north, W.n3, N[2].arrive, 'up'); go(W.n3, N[2].south, W.n2, N[1].back, 'down');
  go(W.n3, N[2].north, W.t1, R[0].arrive, 'up', after(C18D.nest)); go(W.t1, R[0].south, W.n3, N[2].back, 'down'); go(W.t1, R[0].north, W.t2, R[1].arrive, 'up'); go(W.t2, R[1].south, W.t1, R[0].back, 'down');
  for (const p of R[1].north) gate(by[W.t2], p, D('TPROP'), D('SHELF'), C18D.iki); // 垂れた 帆布: 息づまりに 勝つ までは ふさがって いる（前に 立って 読む）。勝った 後は くぐって うろへ
  go(W.t2, R[1].north, W.top, P.arrive, 'up', after(C18D.iki)); go(W.top, P.south, W.t2, R[1].back, 'down');
  return list;
}
export function attachC18d(maps, open = PART6_C18D_OPEN) {
  const edge = maps[C18C_MAP.edge]; if (!open || !edge) return; // 第3幕が 無ければ 足さない
  add(maps, buildC18d());
  for (const p of EDGE_WAY18D.out) warp(edge, p, C18D_MAP.n1, N[0].arrive, 'up', after(C18D.told)); for (const p of N[0].south) warp(maps[C18D_MAP.n1], p, edge.id, EDGE_WAY18D.back, 'left');
  attachPeople18d(maps); // 人・線・調べる 物・宝箱（歩く 魔物の 数と 出ない 所は c18-spawn.js）
}
