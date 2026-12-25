// 第5部 第1章 第2幕「草の海」（第151回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる。第1幕の あと）
// ※ ネタバレ注意（docs/plan-part5.md の 5）
// ・草の 海 c15b_sea（m.trail … ふんだ 草が たおれて 道に なる。家族 みんなの 1つの 地図。shared/c15b-trail.js・world/c15b-steps.js・client/c15b-view.js）
// ・首長の 背中 c15b_back（m.drift … 空中の マスは かかず、下の けしきが ゆっくり 流れる）・渡り鳥の 岩 c15b_rock・丸い 所 c15b_nest
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { SHOPS } from '../data/shops.js';
import { C15B_SHOP_ADD } from '../data/items-c15b.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { landName, landEntry } from '../land-names.js';
import { C15A_MAP } from './c15a-flags.js';
import { C15A_CHIZU, C15A_CHIZU_ART } from './c15a-names.js';
import { C15B, C15B_NEED, C15B_MAP, C15B_MAP_IDS, C15B_TRACKS, C15B_TABLE, C15B_BATTLE, C15B_SHOP_OPEN, C15B_SHOWMON, C15B_MON_NAMES, PART5_C15B_OPEN } from './c15b-flags.js';
import { C15B_MARK, C15B_LOOK, C15B_SEA_NAME, C15B_BACK_NAME, C15B_ROCK_NAME, C15B_NEST_NAME } from './c15b-names.js';
import { BEACH_POS15A } from './c15a-rows.js';
import {
  SEA_ROWS15B, SEA_POS15B, SEA_CHESTS15B, SEA_DIGS15B, SEA_PRINTS15B, BACK_ROWS15B, BACK_POS15B, ROCK_ROWS15B, ROCK_CELLS15B, ROCK_POS15B, NEST_ROWS15B, NEST_POS15B,
} from './c15b-rows.js';

// 店: 野営地の ポケット屋に、草の 海の 品（c15b_start から）
if (SHOPS.c15a_stall && !(SHOPS.c15a_stall.more || []).some((e) => e.show?.all?.[0] === C15B_SHOP_OPEN)) (SHOPS.c15a_stall.more ||= []).push({ show: { all: [C15B_SHOP_OPEN] }, items: [...C15B_SHOP_ADD], hello: '草の海の、新しい品よ！\n三人とも、草だらけで、作ったんだから！' });

export const CH15B_MAPS = [...C15B_MAP_IDS];
export const C15B_CHESTS = {
  c15b_t1: { gold: 23000 }, c15b_t2: { item: 'land_shard', n: 14 }, c15b_t3: { gold: 24000 }, c15b_t4: { item: 'star_shard', n: 12 }, c15b_t5: { medal: true }, c15b_t6: { item: 'silver_shard', n: 16 },
  c15b_r1c: { gold: 25000 }, c15b_n1c: { item: 'star_sand', n: 13 },
};
const cells = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const after = (f) => ({ all: [f] });
const warp = (m, from, map, to, dir, show) => { m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) }); (m.links = m.links || []).push({ x: from.x, y: from.y, to: map, ...(show ? { show } : {}) }); };
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const label = (name, R) => { const o = { x: R.x, y: R.y, w: R.w, h: R.h }; Object.defineProperty(o, 'name', { get: typeof name === 'function' ? name : () => name, enumerable: true }); return o; };
const base = (id, name, rows, legend, extra) => {
  const t = parseRows16(rows, legend);
  return {
    id, name, kind: 'field', w: t.w, h: t.h, tiles: t.tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c15b', dark: false, c15: true, ...extra,
  };
};
function putChests(m, list, ids) {
  list.forEach(([x, y], i) => {
    const id = ids[i], c = C15B_CHESTS[id];
    if (!c.medal) { m.chests.push({ id, x, y, ...c }); return; }
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: m.id, x, y, how: 'chest' };
    m.chests.push({ id, x, y, item: 'small_medal', medal });
  });
}
const DINO = (s, x, dy, dir, extra) => ({ s, x, dy, dir, stand: true, ...extra });

// ───── 草の 海 ─────
const SEA_LEGEND = { K: T.C15A_THICK, a: T.C15A_TALL, g: T.C15A_GRASS, '*': T.C15A_FLOWER, h: T.C15A_HILLROCK, q: T.C15A_GPRINT, N: T.C15A_BONE, U: T.C15A_UMBRELLA, b: T.C15A_BUD, m: T.C15A_GPRINT, c: T.C15A_GRASS };
export const HERD_BEAT = 1700; // 群れの 足ぶみ（ミリ秒。画面の 首長の 足も、近づく 遊びも、同じ 時計で 数える）
function buildSea() {
  const rows = SEA_ROWS15B, P = SEA_POS15B, at = (x, y) => rows[y]?.[x], B = P.baby;
  // 群れ: 道を あける 前（子を かこんで、足を ふみならす）→ あけた 後（ひろがって、子の そばに 母さん）→ 1日 はこんで くれた 後（また 草を 食べて いる）
  const shut = { not: [C15B_MARK.calm] }, open = after(C15B_MARK.calm);
  const m = base(C15B_MAP.sea, C15B_SEA_NAME, rows, SEA_LEGEND, {
    bgm: C15B_TRACKS.sea, ground: T.C15A_GRASS, outside: 'c15grass', bg2d: '#4c9248', prints: [...SEA_PRINTS15B, ...P.looks.map((r) => ({ art: 'look', x: r.x, y: r.y, w: 10, h: 8, dry: true }))], trail: true,
    herd: { y: B.y, list: [
      DINO(0.86, B.x + 5.4, -5.4, 'left', { beat: HERD_BEAT, show: shut }), DINO(0.72, B.x - 6, -6.4, 'right', { beat: HERD_BEAT, show: shut }), DINO(0.7, B.x - 9.6, 3.4, 'right', { beat: HERD_BEAT, show: shut }), DINO(0.74, B.x + 10, 4.4, 'left', { beat: HERD_BEAT, show: shut }),
      DINO(0.86, B.x + 10.4, -1.6, 'left', { show: open }), DINO(0.72, B.x - 11.4, -4.8, 'right', { show: open }), DINO(0.7, B.x - 13, 4.4, 'right', { show: open }), DINO(0.74, B.x + 13.4, 5.6, 'left', { show: open }),
      DINO(0.3, B.x + 0.6, 0.3, 'right', { show: { not: [C15B.herd] }, sunk: true }), DINO(0.3, B.x + 5.4, 1.8, 'right', { show: after(C15B.herd) }),
    ] },
    morning: { all: [C15B_MARK.near], not: [C15B.back] }, // 群れの 場面から 背中へ 乗る までは、いつ 来ても 明るい 朝（render/c15-light.js）
    drum15: { x: P.looks[0].x, y: P.looks[0].y, show: { all: [C15B_MARK.first], not: [C15B.view] } }, // 太鼓が 聞こえて くる 方（画面の はしが ゆれる・相棒が 耳を 向ける）
  });
  // 埋まった 品 12: 近くへ 行くと 相棒が 鼻で 教える（client/c15b-view.js の digTo）。まわり 1マスで しらべられる
  m.digs = SEA_DIGS15B;
  SEA_DIGS15B.forEach((p, i) => { for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if ('ag*'.includes(at(p.x + x, p.y + y))) act(m, p.x + x, p.y + y, `c15b_dig${i}`, after(C15B.start)); });
  putChests(m, SEA_CHESTS15B, ['c15b_t1', 'c15b_t2', 'c15b_t3', 'c15b_t4', 'c15b_t5', 'c15b_t6']);
  P.south.forEach((d, i) => warp(m, d, C15A_MAP.grass, { x: 39 + (i > 1 ? 1 : 0), y: 3 }, 'down'));
  trig(m, 'c15b_drum_event', { x: 0, y: P.drum.y, w: m.w, h: 1 }, { all: [C15B_NEED], not: [C15B.start] });
  P.looks.forEach((r, i) => {
    const k = C15B_LOOK[i], R = { x: r.x - 4, y: r.y - 2, w: 9, h: 5 };
    trig(m, `c15b_${k}_event`, R, i ? { all: [C15B.start], not: [C15B_MARK[`rock${i + 1}`]] } : { all: [C15B.start], not: [C15B.view] });
    m.gates.push({ x: r.x + 2, y: r.y - 1, open: T.C15A_BOARD, closed: T.C15A_HILLROCK, flag: i ? C15B_MARK[`rock${i + 1}`] : C15B.view });
    act(m, r.x + 2, r.y - 1, `c15b_plate_${k}`, after(i ? C15B_MARK[`rock${i + 1}`] : C15B.view));
    m.labels.push(label(() => (landEntry(k) ? landName(k) : ''), R));
  });
  m.labels.push(label('首長の広場', { x: B.x - 6, y: B.y - 8, w: 12, h: 4 }));
  trig(m, 'c15b_herd_event', { x: B.x - 17, y: B.y - 12, w: 35, h: 25 }, { all: [C15B.view], not: [C15B_MARK.near] });
  m.npcs.push(npc('c15b_mother', '母さん首長', [P.mother.x, P.mother.y + 1], 'c15bx_none', 'c15b_mother', { dir: 'down', noShadow: true, show: after(C15B.herd) }));
  for (const [ch, id] of [['N', 'bone'], ['b', 'bud']]) for (const q of cells(rows, ch)) act(m, q.x, q.y, `c15a_x_${id}`);
  const quiet = [P.arrive, ...P.south, ...P.looks];
  const M = P.meadow;
  m.areaName = (x, y) => { const i = P.looks.findIndex((r) => Math.abs(x - r.x - 0.5) < 5 && Math.abs(y - r.y - 0.5) < 4); return i >= 0 && landEntry(C15B_LOOK[i]) ? landName(C15B_LOOK[i]) : ((x - M.x) / M.rx) ** 2 + ((y - M.y) / M.ry) ** 2 < 1.1 ? '首長の広場' : C15B_SEA_NAME; };
  m.zoneAt = (x, y) => (at(x, y) === 'a' && !near(quiet, x, y, 5) && ((x - M.x) / (M.rx + 3)) ** 2 + ((y - M.y) / (M.ry + 3)) ** 2 > 1 ? tableOr(C15B_TABLE.sea, 'safe:wait') : 'safe:c15b');
  m.spawnCounts = Object.fromEntries([[C15B_TABLE.sea, 16]].filter(([t]) => ENCOUNTER_TABLES[t]));
  return m;
}

// ───── 背中の 上 ─────
const BACK_LEGEND = { ' ': T.VOID, e: T.C15BX_HIDE_EDGE, s: T.C15BX_HIDE, g: T.C15A_GRASS, '*': T.C15A_FLOWER, a: T.C15A_REED, U: T.C15A_UMBRELLA, n: T.C15A_NEST, w: T.C15A_POOL, z: T.C15A_FERN };
function buildBack() {
  const m = base(C15B_MAP.back, C15B_BACK_NAME, BACK_ROWS15B, { ...BACK_LEGEND, a: T.C15A_GRASS, w: T.C15A_RIVER, z: T.C15BX_FLAT, n: T.C15A_GRASS, P: T.C15B_PERCH }, {
    bgm: C15B_TRACKS.back, ground: T.C15A_GRASS, outside: 'c15drift', bg2d: '#5c9a50', drift: { v: 0.9 }, bed15: { x: BACK_POS15B.bed.x + 0.5, y: BACK_POS15B.bed.y + 0.5 }, noRura: true,
    scenery: [{ k: 'birdnest', x: BACK_POS15B.nest.x + 0.5, y: BACK_POS15B.nest.y + 0.9, s: 1.15 }, { k: 'daisies', x: 15.2, y: 6 }, { k: 'daisies', x: 31.6, y: 14.3 }, { k: 'daisies', x: 21.6, y: 18.1 }, { k: 'shroom', x: 9.7, y: 9.9 }, { k: 'shroom', x: 31.3, y: 8 }, { k: 'fern1', x: 6.6, y: 9.4, s: 0.8 }, { k: 'reed', x: 22.9, y: 16.1 }, { k: 'reed', x: 28, y: 16.4 }, { k: 'rock0', x: 16.4, y: 18.3, s: 0.7 }],
    herd: { y: 0, list: [DINO(0.62, 9, -1.4, 'right', { walk: true }), DINO(0.5, 30, -4, 'right', { walk: true }), DINO(0.3, 20, 0.4, 'right', { walk: true })] },
  });
  trig(m, 'c15b_head', { x: BACK_POS15B.head.x - 2, y: BACK_POS15B.head.y - 2, w: 4, h: 3 }, { all: [C15B_MARK.climb], not: [C15B_MARK.top] });
  m.npcs.push(npc('c15b_chizu_b', C15A_CHIZU, [BACK_POS15B.chizu.x, BACK_POS15B.chizu.y], C15A_CHIZU_ART, 'c15b_chizu_b', { dir: 'down' }));
  return m;
}

// ───── 渡り鳥の 岩・丸い 所 ─────
function buildRock() {
  const P = ROCK_POS15B, rows = ROCK_ROWS15B;
  const m = base(C15B_MAP.rock, C15B_ROCK_NAME, rows, { ...SEA_LEGEND, '#': T.C15A_CLIFF, k: T.C15B_RTOP, c: T.C15B_RTOP, h: T.C15B_RTOP, v: T.C15B_BELOW, p: T.C15B_SPIRE }, {
    bgm: C15B_TRACKS.sea, ground: T.C15A_GRASS, outside: 'c15drift', bg2d: '#5f9f4c', far15: true, prints: [{ art: 'rock', x: 17.5, y: 16, w: 36, h: 33, edge: 30, dry: true, cells: ROCK_CELLS15B, drop: (x, y) => rows[y + 1]?.[x] === 'v' || rows[y + 2]?.[x] === 'v' }],
    scenery: [...cells(rows, 'k').map((q) => ({ k: 'birdnest', x: q.x + 0.5, y: q.y + 0.9 })), { k: 'bigfeather', x: 13.4, y: 6.2 }, { k: 'bigfeather', x: 22.8, y: 16.6, flip: true }, { k: 'daisies', x: 10.6, y: 20.4 }, { k: 'daisies', x: 24.4, y: 21 }], herd: { y: P.neck.y + 1, list: [DINO(0.86, P.neck.x - 3, 0, 'right')] },
  });
  putChests(m, cells(rows, 'c').map((p) => [p.x, p.y]), ['c15b_r1c']);
  m.zoneAt = (x, y) => (rows[y]?.[x] === 'h' && y >= 15 && y < 22 && (x < 14 || x > 21) ? tableOr(C15B_TABLE.rock, 'safe:wait') : 'safe:c15b');
  if (ENCOUNTER_TABLES[C15B_TABLE.rock]) m.spawnCounts = { [C15B_TABLE.rock]: 3 };
  m.npcs.push(npc('c15b_ride', '母さん首長', [P.neck.x, P.neck.y], 'c15bx_none', 'c15b_ride', { dir: 'down', noShadow: true }));
  m.npcs.push(npc('c15b_wing_npc', C15B_MON_NAMES[C15B_BATTLE.wing], [P.boss.x, P.boss.y], `mon:${C15B_SHOWMON.wing}`, 'c15b_wing_event', { big: true, show: { all: [C15B_MARK.land], not: [C15B.mid] } }));
  trig(m, 'c15b_rock_event', { x: 2, y: 2, w: m.w - 4, h: m.h - 4 }, { all: [C15B.back], not: [C15B_MARK.land] }); // 着いた 場面の とちゅうで 切れた 時も、つづきから
  trig(m, 'c15b_wing_event', { ...P.scene, x: 0, w: m.w }, { all: [C15B_MARK.land], not: [C15B.mid] });
  for (const u of P.up) warp(m, u, C15B_MAP.nest, NEST_POS15B.arrive, 'up', after(C15B.mid));
  return m;
}
function buildNest() {
  const P = NEST_POS15B, rows = NEST_ROWS15B;
  const m = base(C15B_MAP.nest, C15B_NEST_NAME, rows, { K: T.C15A_THICK, a: T.C15A_TALL, g: T.C15A_GRASS, L: T.C15BX_FLAT, c: T.C15BX_FLAT }, { bgm: C15B_TRACKS.sea, ground: T.C15A_GRASS, outside: 'c15grass', bg2d: '#4c9248', prints: [{ art: 'nest', x: 17.5, y: 14.5, w: 31, h: 25, dry: true }] });
  putChests(m, cells(rows, 'c').map((p) => [p.x, p.y]), ['c15b_n1c']);
  for (const d of P.down) warp(m, d, C15B_MAP.rock, ROCK_POS15B.back, 'down');
  m.npcs.push(npc('c15b_dosun_npc', C15B_MON_NAMES[C15B_BATTLE.dosun], [P.boss.x, P.boss.y], `mon:${C15B_SHOWMON.dosun}~sleep`, 'c15b_dosun_event', { big: true }));
  trig(m, 'c15b_dosun_event', P.scene, { all: [C15B.mid], not: [C15B.boss] });
  trig(m, 'c15b_smoke_event', P.smoke, { all: [C15B.boss], not: [C15B.act2] });
  return m;
}

export function attachC15b(maps) {
  for (const m of [buildSea(), buildBack(), buildRock(), buildNest()]) {
    m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g]));
    maps[m.id] = m;
  }
  // 野営地: 首長の 子が、ときどき 遊びに 来る（背中の 1日の あと）
  const beach = maps[C15A_MAP.beach], F = BEACH_POS15A.fire;
  if (beach) {
    beach.herd = { y: F.y - 6, list: [DINO(0.3, F.x + 7, 0, 'left', { show: after(C15B.back) })] };
    beach.npcs.push(npc('c15b_baby_camp', '首長の子', [F.x + 7, F.y - 6], 'c15bx_none', 'c15b_baby_camp', { dir: 'down', noShadow: true, solid: false, show: after(C15B.back) }));
  }
  // 第1幕の 草の 海の 入口の 北: 幕が 開いて いて、第1幕を クリアした 人だけ 通れる
  const g = maps[C15A_MAP.grass];
  if (g && PART5_C15B_OPEN) for (const x of [38, 39, 40, 41]) warp(g, { x, y: 1 }, C15B_MAP.sea, SEA_POS15B.arrive, 'up', after(C15B_NEED));
}
