// 第6部 第2章 第1幕「根の海」の マップを まとめる（maps/index.js の buildMaps で まぜる。第1章の あと）※ ネタバレ注意（docs/part6/plan-c19.md・serifu-c19a.txt）
//   帆の下の町の すみの 戸 → 船着き場 c19a_dock →（舟）根の 海 c19a_sea → 種の 島 c19a_tane_1〜3 / 雨の 島 c19a_ame_1〜3
//   旗が 閉じて いる 間は、地図そのものを 足さない（町の 戸も 無い）。形は c19a-rows.js、床・置き物の 絵は 絵の 係（docs/part6-c19a-art.md）、しかけは world/c19a-play.js
import { base, add, warp, gate, after, tableOr } from './c16-kit.js';
import { T } from '../tiles.js';
import { C18C_MAP } from './c18c-flags.js';
import { C18D_MAP } from './c18d-flags.js';
import { C19A, C19A_MAP as M, C19A_TABLE, C19A_TRACKS, PART6_C19A_OPEN } from './c19a-flags.js';
import { C19A_NAME, C19A_MARK as K } from './c19a-names.js';
import { C19A_ROWS, C19A_POS as P, PLAY19 } from './c19a-rows.js';
import { cellsOf } from '../c19a-rules.js';
import { attachPeople19a } from './c19a-people.js';
import { decor19 } from './c19a-decor.js';

// 絵の 係の タイル（C19A_…）が 入るまでは、前の 幕の 物で 歩ける 形に する
const D = (k, alt) => T[`C19A_${k}`] ?? T[alt], SAFE = 'safe:c19a', q = (x, y) => ({ x, y });
const LEG_D = { W: D('DWALL', 'C18D_RING'), r: D('DWALL', 'C18D_RING'), '.': D('DMUD', 'C18C_LFLOOR'), p: D('DPLANK', 'C18A_BOARD'), k: D('DPLANK', 'C18A_BOARD'), '~': D('DWATER', 'C18D_POOL') };
const LEG_S = { W: D('DWALL', 'C18D_RING'), '~': D('SEA', 'WATER'), m: D('MOYA', 'DEEP'), I: D('ISLT', 'C15A_CLIFF'), r: D('ROOTUP', 'C15A_ROCK'), k: D('TDOCK', 'C18A_BOARD') };
const LEG_T = { W: D('TWOODS', 'C15A_FERN'), '.': D('TMOSS', 'C15A_GRASS'), p: D('TPATH', 'C15A_TRAIL'), '~': D('TWATER', 'C18D_POOL'), R: D('TCLIFF', 'C18D_CRAG'), s: D('TSAND', 'C15A_SAND'), F: D('TBED', 'C15A_BUD'), S: D('TSOIL', 'C15A_NEST'), C: D('TROOT', 'C18D_CLEAR'), k: D('TDOCK', 'C18A_BOARD'), o: D('TPROP', 'C18D_NPROP') };
const CH = D('ACHAN', 'C18D_POOL'), LEG_A = { W: D('AWALL', 'C15A_CLIFF'), R: D('AWALL', 'C15A_CLIFF'), '=': D('ASTONE', 'C15A_HILLROCK'), '.': D('AGRASS', 'C15A_GRASS'), p: D('ASTONE', 'C15A_HILLROCK'), '~': D('AWATER', 'C18D_POOL'), T: D('AWATER', 'C18D_POOL'), a: CH, b: CH, c: CH, d: CH, '+': D('AFORK', 'C18D_POOL'), D: D('AMOOR', 'C15A_STONE'), k: D('ADOCK', 'C18A_BOARD'), o: D('APROP', 'C18D_NPROP') };
const VINE = D('TVINE', 'C15A_STONE'), LADDER = D('TLADR', 'C18D_LADDER'), DRY = D('ADRY', 'C15A_WET');
// 種が 舞った 後・雨が やんだ 後の 地面（通れる・通れないは 同じ。画面だけで 替える ＝ client/c19a-play.js）
const SWAP = new Map(['TMOSS', 'TWOODS', 'TBED', 'ASTONE', 'ASTEP', 'AWALL', 'AWATER', 'ACHAN', 'AGRASS', 'AFALL', 'AFORK'].flatMap((k) => (T[`C19A_${k}`] && T[`C19A_${k}2`] ? [[T[`C19A_${k}`], T[`C19A_${k}2`]]] : [])));

// c18 … 嵐の 内側（フウラ・竜の 乗る 風が ない。ルーラ・リレミト・羽・糸は いつも どおり）。flip18 … 印で 置き物・地面の 絵が かわる 地図
const look = { c15: false, c18: true, ruraHere: true, kind: 'dungeon', flip18: true, soft18: true, noFlyText: '笛の音は、水の上を、遠くへ行った。' };
const DOCK = { leg: LEG_D, table: '', bgm: '', indoor: true, ground: D('DMUD', 'C18C_LFLOOR'), outside: 'c18dring', bg2d: '#2b2624', sky3d: { bg: '#2b2624', fog: 0x2b2624 }, air18: { c19dock: 1 } };
const SEA = { leg: LEG_S, table: '', bgm: C19A_TRACKS.sea, sailable: true, ship: 'c19a_boat', boat19: true, ground: D('TDOCK', 'C18A_BOARD'), outside: 'c18dout', bg2d: '#cfe6e6', sky3d: { bg: '#e6f0ee', fog: 0xe6f0ee }, air18: { c19sea: 1 } };
const TANE = { leg: LEG_T, table: C19A_TABLE.tane, bgm: C19A_TRACKS.tane, ground: D('TMOSS', 'C15A_GRASS'), outside: 'c18dwoods', bg2d: '#5c8a62', sky3d: { bg: '#cfe0cf', fog: 0xcfe0cf }, air18: { c19tane: 1 }, skin19: { flag: K.tmai, swap: SWAP } };
const AME = { leg: LEG_A, table: C19A_TABLE.ame, bgm: C19A_TRACKS.ame, weather: 'rain', ground: D('ASTONE', 'C15A_HILLROCK'), outside: 'c18dout', bg2d: '#7f97a8', sky3d: { bg: '#a9bac6', fog: 0xa9bac6 }, air18: { c19ame: 1 }, skin19: { flag: K.amai, swap: SWAP, weather: null, day: true } };
const build = (id, name, extra) => { const m = base(id, name, C19A_ROWS[id], extra.leg, SAFE, { ...look, ...extra }); delete m.leg; m.zoneAt = () => tableOr(extra.table, SAFE); delete m.table; return m; };
// 町の すみの 床の 戸（0 の 後に 開く）。船着き場へ
export const TOWN_WAY19 = { hatch: q(5, 45), back: q(5, 44) };

export function buildC19a() {
  const list = [build(M.dock, C19A_NAME.dock, DOCK), build(M.sea, C19A_NAME.sea, SEA), ...[M.t1, M.t2, M.t3].map((id) => build(id, C19A_NAME.t, TANE)), ...[M.a1, M.a2, M.a3].map((id) => build(id, C19A_NAME.a, AME))];
  const by = Object.fromEntries(list.map((m) => [m.id, m])), go = (a, l, b, t, dir, show) => { for (const p of [l].flat()) warp(by[a], p, b, t, dir, show); }, set = (m, ch, f) => C19A_ROWS[m.id].forEach((r, y) => [...r].forEach((c, x) => { if (c === ch) f(x, y); }));
  // ───── 島の 地面・もや ─────
  const sea = by[M.sea]; set(sea, 'I', (x, y) => { sea.tiles[y * sea.w + x] = y > 20 ? (x > 48 ? D('ISLT', 'C15A_FERN') : D('ISLA', 'C15A_CLIFF')) : x > 48 ? D('ISLG', 'C15A_PALM') : D('ISLF', 'C15A_ROCK'); }); sea.moya19 = new Set(); set(sea, 'm', (x, y) => sea.moya19.add(y * sea.w + x));
  { const m = by[M.a2]; for (let y = 37; y <= 45; y++) for (let x = 7; x <= 39; x++) if (C19A_ROWS[m.id][y][x] === '=') m.tiles[y * m.w + x] = D('HULLF', 'C18A_HULL'); } // 船の 腹の 下
  // ───── しかけの マス ─────
  for (const [id, b] of Object.entries(PLAY19)) {
    const m = by[id]; m.play19 = b; m.drops18 = b.drops;
    for (const s of b.soils || []) if (s.fit !== 'f') for (const [x, y] of cellsOf(s.over)) gate(m, q(x, y), m.tiles[y * m.w + x], s.fit === 'h' ? VINE : LADDER, `@s19:${s.id}`);
    for (const r of b.runs || []) { for (const [arm, a] of Object.entries(r.arms)) for (const c of a.cells) for (const [x, y] of cellsOf(c)) gate(m, q(x, y), CH, DRY, `@w19:${arm}`); for (const j of r.joints) if (j.arm) for (const [x, y] of cellsOf(j.box)) gate(m, q(x, y), m.tiles[y * m.w + x], DRY, `@w19:${j.arm}`); }
  }
  // ───── 出入り口（海の 上は 舟。着いたら 全員 いっしょ）─────
  go(M.dock, P[M.dock].up, C18C_MAP.town, TOWN_WAY19.back, 'up'); go(M.dock, [q(12, 14), q(13, 14)], M.sea, P[M.sea].arrive, 'up', after(C19A.start)); go(M.sea, P[M.sea].dock, M.dock, q(12, 13), 'up');
  go(M.sea, P[M.sea].tane, M.t1, P[M.t1].arrive, 'up', after(K.umi)); go(M.t1, P[M.t1].south, M.sea, P[M.sea].taneBack, 'down'); go(M.sea, P[M.sea].ame, M.a1, P[M.a1].arrive, 'up', after(K.umi)); go(M.a1, P[M.a1].south, M.sea, P[M.sea].ameBack, 'down');
  for (const [a, b, c] of [[M.t1, M.t2, M.t3], [M.a1, M.a2, M.a3]]) { go(a, P[a].north, b, P[b].arrive, 'up'); go(b, P[b].south, a, P[a].back, 'down'); go(b, P[b].north, c, P[c].arrive, 'up'); go(c, P[c].south, b, P[b].back, 'down'); }
  return list;
}
export function attachC19a(maps, open = PART6_C19A_OPEN) {
  const town = maps[C18C_MAP.town]; if (!open || !town || !maps[C18D_MAP.top]) return; // 第1章が 無ければ 足さない
  add(maps, buildC19a()); const h = TOWN_WAY19.hatch;
  gate(town, h, town.tiles[h.y * town.w + h.x], T.C18C_HATCH, K.neta); town.gateAt = undefined; warp(town, h, M.dock, P[M.dock].arrive, 'down', after(K.neta));
  decor19(maps); // 置き物・地面の 絵（絵の 係）
  attachPeople19a(maps); // 人・場面の 線・調べる 物・宝箱（物語の 係）
}
