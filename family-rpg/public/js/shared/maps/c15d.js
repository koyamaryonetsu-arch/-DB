// 第5部 第1章 第4幕「大あごの王」（第154回 物語の 係）の マップを まとめる（maps/index.js の buildMaps で まぜる。第3幕の あと）
// ※ ネタバレ注意（docs/plan-part5.md の 7）
//   骨の 谷 c15d_bone（南 … 骨の 門と あばら骨の 道 / 北 … 足音の 道〈遊びは world/qv-scenes-c15d.js〉/ 東の 南 … 船団の くぼ地）→ 谷の 奥 c15d_deep（王の 巣）。朝の 草の 海 c15d_run は 相棒の 背中で 走る 所
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { C15A_MAP, hideC15a } from './c15a-flags.js';
import { SHOPS } from '../data/shops.js';
import { C17C_SHOP_ADD } from '../data/items-c17c.js'; // 第159回: 第3章 第3幕の 品（ランク 25）
import { C17C_SHOP_OPEN, PART5_C17C_OPEN } from './c17c-flags.js';
import { C15D_SHOP_ADD } from '../data/items-c15d.js';
import { C15A_SHOP_TOOLS } from '../data/items-c15a.js';
import { C15B_MAP } from './c15b-flags.js';
import { C15C_MAP } from './c15c-flags.js';
import { C15C_FOLK } from './c15c-names.js';
import { C15D, C15D_NEED, C15D_MAP, C15D_MAP_IDS, C15D_TRACKS, C15D_TABLE, C15D_BATTLE, C15D_SHOP, PART5_C15D_OPEN } from './c15d-flags.js';
import { C15D_MARK, C15D_MISSED, C15D_CHEST_IDS, C15D_BONE_NAME, C15D_ROAD_NAME, C15D_DEEP_NAME, C15D_RUN_NAME } from './c15d-names.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { landName, landEntry } from '../land-names.js';
import { BONE_ROWS15D, BONE_POS15D, BONE_CHESTS15D, DEEP_ROWS15D, DEEP_POS15D, DEEP_CHESTS15D, RUN_ROWS15D, RUN_POS15D } from './c15d-rows.js';

// ───── 店（太鼓の 村の 広場。ランク 21 の 品 … data/items-c15d.js）。村の 人の 話は 幕が 始まって（c15d_start）から ─────
if (!SHOPS[C15D_SHOP]) {
  SHOPS[C15D_SHOP] = { name: '太鼓の村の店', kind: 'general', keeper: C15C_FOLK.master.name, hello: '骨と化石で、けずった品だ。\nたたくと、いい音がするぞ！', items: [...C15D_SHOP_ADD, ...C15A_SHOP_TOOLS] };
  if (PART5_C17C_OPEN) SHOPS[C15D_SHOP].more = [{ show: { all: [C17C_SHOP_OPEN] }, items: [...C17C_SHOP_ADD], hello: '色がもどった葉で、けずった品だ。\n名前をよぶと、いい色になるぞ！' }]; // 野営地の 名前を よんだ あと
  hideC15a(SHOPS, { [C15D_SHOP]: 1 }, PART5_C15D_OPEN); // 幕が 開くまで 一覧に 出さない
}

export const CH15D_MAPS = [...C15D_MAP_IDS];
export const C15D_CHESTS = {
  c15d_b1: { item: 'silver_shard', n: 18 }, c15d_b2: { gold: 28000 }, c15d_b3: { item: 'land_shard', n: 15 }, c15d_b4: { medal: true }, c15d_b5: { item: 'star_shard', n: 14 }, c15d_b6: { gold: 29000 },
  c15d_d1: { item: 'star_sand', n: 15 }, c15d_d2: { item: 'star_shard', n: 15 },
};
function putChests(m, list, ids) {
  list.forEach(([x, y], i) => {
    const id = ids[i], c = C15D_CHESTS[id];
    if (!c.medal) { m.chests.push({ id, x, y, ...c }); return; }
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: m.id, x, y, how: 'chest' };
    m.chests.push({ id, x, y, item: 'small_medal', medal });
  });
}
const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const after = (f, not) => ({ all: [f].flat(), ...(not ? { not: [not].flat() } : {}) });
const warp = (m, from, map, to, dir, show) => { m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) }); (m.links = m.links || []).push({ x: from.x, y: from.y, to: map, ...(show ? { show } : {}) }); };
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const base = (id, name, rows, legend, extra) => {
  const t = parseRows16(rows, legend);
  return {
    id, name, kind: 'field', w: t.w, h: t.h, tiles: t.tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c15d', dark: false, c15: true, ...extra,
  };
};
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);

// ───── 骨の 谷 ─────
const BONE = { W: T.C15D_CLIFF, d: T.C15D_DUST, p: T.C15D_PATH, f: T.C15D_FOSSIL, s: T.C15D_SCRUB, b: T.C15D_BONES, v: T.C15D_VERT, E: T.C15D_FEMUR, H: T.C15D_HIDE, A: T.C15D_AMMON, T: T.C15D_BTREE, u: T.C15D_BUSH, r: T.C15D_ROCK, K: T.C15D_TUSK, S: T.C15D_SKULL, l: T.C15D_LAMP, i: T.C15D_SIGN, c: T.C15D_DUST, F: T.C15D_FILL, g: T.C15A_GRASS };
function buildBone() {
  const P = BONE_POS15D, rows = BONE_ROWS15D, R = P.road;
  const m = base(C15D_MAP.bone, C15D_BONE_NAME, rows, BONE, {
    bgm: C15D_TRACKS.bone, ground: T.C15D_DUST, outside: 'c15bone', bg2d: '#b08468',
    prints: P.hides.map(([x, y]) => ({ art: 'shade15', x: x + 0.5, y: y + 1.1, w: 7, h: 3, dry: true })), // かくれる 骨の かげ
    scenery: [{ k: 'bonegate', x: P.gate.x, y: P.gate.y + 0.9 }, ...P.ribs.map((r, i) => ({ k: `ribs${i % 2}`, x: r.x, y: r.y + 0.9 }))],
  });
  for (const d of P.south) warp(m, d, C15B_MAP.sea, { x: 90, y: 40 }, 'left');
  for (const d of P.north) warp(m, d, C15D_MAP.deep, DEEP_POS15D.arrive, 'up', after(C15D.hide));
  putChests(m, BONE_CHESTS15D, C15D_CHEST_IDS.slice(0, 6));
  trig(m, 'c15d_gate_event', { ...P.gateScene, x: 0, w: 32 }, after(C15D.start, C15D_MARK.gate));
  trig(m, 'c15d_road_event', P.roadScene, after(C15D.start, C15D_MARK.road));
  trig(m, 'c15d_ship_event', { x: P.ship.x - 4, y: P.ship.y - 9, w: 10, h: 4 }, after(C15D.nest, C15D.egg));
  trig(m, 'c15d_pack_event', P.packScene, after(C15D.egg, [C15D_MARK.pack, C15D.king]));
  for (const [i, [dx, dy, d]] of [[0, 0, 'down'], [-3, 0.8, 'right'], [2, 1, 'left']].entries()) m.npcs.push(npc(`c15d_pack${i}`, i ? 'カゲバシリ' : 'カゲバシリの長', [Math.floor(P.pack.x + dx), Math.floor(P.pack.y + dy)], i ? 'mon:c15d_raptor' : `mon:${C15D_BATTLE.pack}`, 'c15d_pack_event', { dir: d, ...(i ? {} : { big: true }), show: after(C15D.egg, [C15D_MARK.pack, C15D.king]) }));
  act(m, 24, 69, 'c15d_x_sign');
  for (const x of [0, 1, 2]) act(m, P.skull.x + x, P.skull.y, 'c15d_x_skull'); act(m, P.shell.x, P.shell.y, 'c15d_x_shell');
  const quiet = [P.shell, P.skull, P.arrive, P.northIn, P.goal, P.roadIn, { x: P.ship.x, y: P.ship.y }];
  m.areaName = (x, y) => (y < 30 && x < 104 ? C15D_ROAD_NAME : C15D_BONE_NAME);
  m.zoneAt = (x, y) => ('dfs'.includes(rows[y]?.[x]) && !(y < 32 && x < 105) && !near(quiet, x, y, 5) && y < 68 ? tableOr(C15D_TABLE.bone, 'safe:wait') : 'safe:c15d');
  if (ENCOUNTER_TABLES[C15D_TABLE.bone]) m.spawnCounts = { [C15D_TABLE.bone]: 10 };
  return m;
}

// ───── 谷の 奥 ─────
const DEEP = { D: T.C15D_DCLIFF, k: T.C15D_SLATE, t: T.C15D_STRAW, n: T.C15D_NESTRIM, o: T.C15D_POND, G: T.C15D_GLOW, b: T.C15D_BONES, E: T.C15D_FEMUR, K: T.C15D_TUSK, H: T.C15D_HIDE, l: T.C15D_LAMP, c: T.C15D_SLATE, F: T.C15D_FILL };
function buildDeep() {
  const P = DEEP_POS15D, N = P.nest;
  const m = base(C15D_MAP.deep, C15D_DEEP_NAME, DEEP_ROWS15D, DEEP, {
    bgm: C15D_TRACKS.bone, ground: T.C15D_SLATE, outside: 'c15bone', bg2d: '#5a5080',
    scenery: [{ k: 'nestback', x: N.x, y: N.y - 1.6 }, { k: 'nestfront', x: N.x, y: N.y + 3.4 }],
    prints: [{ art: 'kingnest', x: N.x, y: N.y, w: 9, h: 5, dry: true }, ...P.iron.map((q) => ({ art: 'iron', x: q.x, y: q.y, w: 2, h: 3, dry: true }))],
    // 卵を 返した あと: 王は 巣の そばで しずかに している
    king: { path: [[31, 18.6], [30.4, 18.6]], s: 0.8, speed: 0.4, wait: 9000, flag: C15D.king },
  });
  for (const d of P.south) warp(m, d, C15D_MAP.bone, BONE_POS15D.northIn, 'down');
  putChests(m, DEEP_CHESTS15D, C15D_CHEST_IDS.slice(6));
  trig(m, 'c15d_nest_event', P.peekZone, after(C15D.hide, C15D.nest));
  trig(m, 'c15d_king_event', P.peekZone, after(C15D.egg, C15D.king));
  trig(m, 'c15d_morning_event', { x: 19, y: 37, w: 10, h: 2 }, after(C15D.king, C15D_MARK.up));
  for (const q of P.iron) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 0; x++) act(m, q.x + x, q.y + y, 'c15d_x_iron', after(C15D.nest));
  m.npcs.push(npc('c15d_fish', '魚', [P.fish.x, Math.floor(P.fish.y)], 'c15d_fish', 'c15d_x_fish', { show: after(C15D.nest, C15D.king) }));
  m.npcs.push(npc('c15d_nestegg', '王の卵', [N.x, N.y], 'c15d_egg_item', 'c15d_x_egg', { show: after(C15D.king), noShadow: true }));
  m.npcs.push(npc('c15d_king_npc', '大あごの王', [28, 19], 'c15bx_none', 'c15d_x_king', { show: after(C15D.king), noShadow: true }));
  return m;
}

// ───── 朝の 草の 海 ─────
const RUN = { K: T.C15A_THICK, a: T.C15A_TALL, g: T.C15A_GRASS, '*': T.C15A_FLOWER, t: T.C15A_TRAIL, '~': T.C15A_RIVER, U: T.C15A_UMBRELLA, R: T.C15A_ROCK, b: T.C15A_BUD };
function buildRun() {
  const P = RUN_POS15D, H = P.herd.y;
  const m = base(C15D_MAP.run, C15D_RUN_NAME, RUN_ROWS15D, RUN, {
    bgm: C15D_TRACKS.ride, ground: T.C15A_GRASS, outside: 'c15grass', bg2d: '#4c9248', noRura: { until: C15D.clear, text: '相棒が、走りたがっている。東の丘まで、一緒に走ろう' }, ride15: true,
    // 首長の 群れ: 道の すぐ 北を、おなじ 方へ ゆっくり（足の 間も くぐれる）
    herd: { y: H, x0: P.herdX.x0, x1: P.herdX.x1, dir: 'right', list: [{ s: 0.68, off: 0 }, { s: 0.3, off: 9, dy: 2 }, { s: 0.6, off: 24, dy: -1.6 }, { s: 0.7, off: 46, dy: 0.6 }, { s: 0.3, off: 53, dy: 2.4 }, { s: 0.62, off: 70, dy: -1 }, { s: 0.66, off: 92, dy: 0.4 }] },
  });
  trig(m, 'c15d_hill_event', { x: 2, y: 2, w: m.w - 4, h: m.h - 4 }, after(C15D_MARK.goal, C15D.clear)); // 名前・夜の とちゅうで 切れた 時も、つづきから
  trig(m, 'c15d_hill_again', { x: 2, y: 2, w: m.w - 4, h: m.h - 4 }, after([C15D.clear, C15D_MISSED])); // 見のがした 話の つづき
  // 章の おわりの あと: いつでも 帰れる・もう一度 走れる
  for (const [i, x, y] of [[0, P.arrive.x - 1, P.arrive.y - 2], [1, P.hill.x + 3, P.hill.y - 1]]) m.npcs.push(npc(`c15d_doko${i}`, C15C_FOLK.doko.name, [x, y], C15C_FOLK.doko.art, 'c15d_doko', { dir: 'down', show: after(C15D.act4) }));
  act(m, P.hill.x + 1, P.hill.y - 2, 'c15d_plate_hill1', after(C15D.ride));
  m.areaName = (x) => (x > P.goal - 6 && landEntry('hill1') ? landName('hill1') : C15D_RUN_NAME);
  return m;
}

export function attachC15d(maps) {
  for (const m of [buildBone(), buildDeep(), buildRun()]) { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); maps[m.id] = m; }
  if (!PART5_C15D_OPEN) return;
  // 太鼓の 村: 長の 話（幕の はじまり）
  const v = maps[C15C_MAP.village];
  if (v) trig(v, 'c15d_start_event', { x: 27, y: 39, w: 3, h: 3 }, after(C15D_NEED, C15D.start));
  // 草の 海の 東の はし → 骨の 谷（幕が 開いた 時だけ、深い 草に すき間が できる）
  const s = maps[C15B_MAP.sea];
  if (s) {
    for (let y = 38; y <= 41; y++) for (let x = 88; x < s.w; x++) if (s.tiles[y * s.w + x] !== T.C15A_GRASS) s.tiles[y * s.w + x] = T.C15A_GRASS;
    for (const y of [38, 39, 40, 41]) warp(s, { x: s.w - 1, y }, C15D_MAP.bone, BONE_POS15D.arrive, 'up', after(C15D.start));
  }
}
export const C15D_NEXT_MAP = C15A_MAP.beach;
void C15D_BATTLE;
