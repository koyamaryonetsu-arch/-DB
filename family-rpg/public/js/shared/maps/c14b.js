// 第4部 第3章 第2幕「五つめの国」（第146回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる。c14a.js の あと）
// ※ ネタバレ注意（docs/plan-part4.md の 17）
// ・新しい マップ: 50年前の 村 c14b_town（第1幕の 村と 同じ 形）・谷の おく c14b_foot（豆の木の 根もと。今も 昔も 同じ 場所）・豆の木 c14b_stalk_1〜2（中ボス）・雲の上の 屋敷 c14b_house_1〜2（ボス）
// ・しかけは「豆を 拾う → 土に 植える → つるが のびて 渡れる」だけ（フラグで 開く 門 gates）
// ・今の マップに 足す 物: 今の 村の 空の 台（時の砂時計）・場面 8 の つづき・谷の おくへの 道（第2幕の あと）・もどった 大皿
// ・50年前の 村の 時間: しるし dusk（場面 3 の あと、第2幕の クリアまで）… 夕方から 夜。それ いがいは 祭りの 昼
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { C14A_ART, C14A_CHILD } from './c14a-names.js';
import { C14A_TRACKS } from './c14a-flags.js';
import { HOUSE_POS14A } from './c14a-rows.js';
import { cells14a } from './c14a.js';
import { C14B, C14B_NEED, C14B_VERSE, C14B_TRACKS, C14B_TABLE, PART4_C14B_OPEN } from './c14b-flags.js';
import { C14B_MAP, C14B_MAP_IDS, C14B_NOW, C14B_MARK, C14B_KEY, C14B_ART, C14B_TOWN_NAME, C14B_FOOT_NAME, C14B_STALK_NAME, C14B_HOUSE_NAME, C14B_GIANT_FULL, C14B_GOOSE_FULL } from './c14b-names.js';
import { TOWN_ROWS14B, TOWN_POS14B, TOWN_POS14A, TABLES14B, FOOT_ROWS14B, FOOT_POS14B, STALK_ROWS14B, STALK_POS14B, HOUSE_ROWS14B, HOUSE_POS14B, HOUSE_BIG14B } from './c14b-rows.js';
import { FOLK, FOLK_KIDS } from './c14b-folk.js';

export const CH14B_MAPS = [...C14B_MAP_IDS];
const M = C14B_MAP;

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ）─────
export const C14B_CHESTS = {
  c14b_b1: { gold: 16500 }, c14b_b2: { item: 'star_sand', n: 10 }, c14b_b3: { item: 'land_shard', n: 11 }, // 豆の木 1
  c14b_b4: { item: 'silver_shard', n: 14 }, c14b_b5: { gold: 17000 }, // 豆の木 2
  c14b_h1: { item: 'star_shard', n: 10 }, c14b_h2: { gold: 17500 }, c14b_h3: { item: 'star_sand', n: 11 }, // 屋敷 1
  c14b_h4: { medal: true }, c14b_h5: { gold: 18000 }, // 屋敷 2
};
// 宝箱は 上の 行から（同じ 行は 左から）の じゅん
const CHEST_ORDER = {
  [M.stalk1]: ['c14b_b1', 'c14b_b2', 'c14b_b3'], [M.stalk2]: ['c14b_b4', 'c14b_b5'],
  [M.house1]: ['c14b_h1', 'c14b_h2', 'c14b_h3'], [M.house2]: ['c14b_h4', 'c14b_h5'],
};
function chestOf(id, mapId, x, y) {
  const c = C14B_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
const putChests = (m, rows) => cells14a(rows, 'c').forEach((p, i) => { const id = CHEST_ORDER[m.id]?.[i]; if (id) m.chests.push(chestOf(id, m.id, p.x, p.y)); });

const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
// alt … { flag, map, to, dir }: その しるしが ある 間は ちがう 所へ（谷の おく … 50年前の 夕方は 昔の 村・いつもは 今の 村。world/world.js の onEnterTile）
const warp = (m, from, map, to, dir, show, alt) => {
  const go = (id, p, d) => ({ map: id, x: p.x + 0.5, y: p.y + 0.5, dir: d });
  m.warps.push({ x: from.x, y: from.y, to: go(map, to, dir), ...(show ? { show } : {}), ...(alt ? { alt: { flag: alt.flag, to: go(alt.map, alt.to, alt.dir || dir) } } : {}) });
  (m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const base = (id, name, kind, t, extra) => ({
  id, name, kind, w: t.w, h: t.h, tiles: t.tiles, gates: [],
  npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c14b', dark: false, ...extra,
});
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };
const at = (rows) => (x, y) => rows[y]?.[x];
const DUSK = C14B_MARK.dusk;
const DAY = { not: [DUSK] };
const EVE = { all: [DUSK] };

// ───── 50年前の 村 ─────
const TOWN_LEGEND = {
  '.': T.C14A_GRASS, ',': T.C14A_FLOWER, '=': T.C14A_ROAD, ':': T.C14A_PAVE, '@': T.C14A_PAVE_MARK, W: T.C14B_HOUSE, X: T.C14B_HOUSE_WIN, _: T.C14A_WOOD, D: T.DOOR,
  '<': T.C14B_TABLE_L, '-': T.C14B_TABLE, '>': T.C14B_TABLE_R, N: T.C14B_TABLE, i: T.C14A_BENCH, G: T.C14A_BIG_NW, F: T.C14B_SOIL,
  S: T.C14A_CUPBOARD, h: T.C14A_PLATES, j: T.C14A_LINE, '*': T.C14A_FLOWERBED, w: T.C14A_WELL, s: T.SIGN, K: T.C14AX_STORE_OUT, d: T.C14A_GATE,
  P: T.C14AX_HEIGHT, x: T.C14AX_TOYS, u: T.C14AX_UMBRELLA, z: T.C14AX_WASH, y: T.C14AX_STOOL, a: T.C14AX_APRON, v: T.C14AX_LOOM, q: T.C14AX_MIRROR, e: T.C14AX_BELL, g: T.C14AX_LETTERS,
  1: T.C14B_FLAG_W, 2: T.C14B_FLAG_B, 3: T.C14B_FLAG_L, 4: T.C14B_FLAG_I, 5: T.C14B_STALL_BREAD, 7: T.C14B_GARLAND, 8: T.C14B_STRING, 6: T.C14B_STALL_GAME, k: T.C14B_CRATE_FRUIT, o: T.C14B_POT, t: T.C14B_DRUM,
  L: T.C14B_LANTERN, V: T.C14BX_MILL, J: T.C14BX_JUG,
};
const Q4 = ['NW', 'NE', 'SW', 'SE'];
const BIG = (k, i) => T[`C14${k === 'BIG' ? 'A' : 'B'}_${k}_${Q4[i]}`];
// 食卓の 上（昼は 人が すわって いて、はしと まん中の あいだ だけ しらべられる）
const TABLE_AT = { '16,13': 1, '27,13': 2, '15,20': 3, '28,20': 4, '20,20': 5, '22,20': 6 };
function buildTown() {
  const rows = TOWN_ROWS14B;
  const t = parseRows16(rows, TOWN_LEGEND);
  const P = TOWN_POS14A, B = TOWN_POS14B;
  const m = base(M.town, C14B_TOWN_NAME, 'town', t, { bgm: C14B_TRACKS.fair, bgmAt: (x, y, night, has) => (has?.(DUSK) ? C14A_TRACKS.town : C14B_TRACKS.fair), ground: T.C14A_GRASS, nightWhen: DUSK,
    outside: 'grass', bg2d: '#8fae7c', sky3d: { bg: '#a8d4f4', fog: 0xc4dcc0 }, dusk: { flag: C14B_MARK.eve, until: DUSK, color: 'rgba(255, 128, 40, 0.2)' } }); // 夕やけ（場面 3 の 間だけ）
  // 紙ふぶきの 石だたみ（食卓の まわり）
  for (const q of cells14a(rows, ':')) if ((q.x * 7 + q.y * 13) % 5 < 2) t.tiles[q.y * t.w + q.x] = T.C14B_CONFETTI;
  // 大皿の 台: 山もり → 半分 → から → なくなる（夕方からは 台だけ）
  for (let i = 0; i < 4; i++) {
    const x = P.big.x + (i % 2), y = P.big.y + (i >> 1);
    m.gates.push({ x, y, levels: [[DUSK, BIG('BIG', i)], [C14B_MARK.gone, BIG('BIG', i)], [C14B_MARK.bare, BIG('BARE', i)], [C14B_MARK.half, BIG('HALF', i)]], closed: BIG('DISH', i) });
    act(m, x, y, 'c14b_big');
  }
  // 長い 食卓（夕方からは 食べおわった お皿。まん中に 1まいだけ ふいた お皿と ろうそく）
  for (const tb of TABLES14B) for (let x = tb.x0; x <= tb.x1; x++) {
    const one = tb.y === P.wet.y && x === P.wet.x, empty = x === tb.x0 ? T.C14B_EMPTY_L : x === tb.x1 ? T.C14B_EMPTY_R : T.C14B_EMPTY;
    m.gates.push({ x, y: tb.y, levels: [[DUSK, one ? T.C14B_TABLE_ONE : empty], [C14B_MARK.bare, empty]], closed: x === tb.x0 ? T.C14B_TABLE_L : x === tb.x1 ? T.C14B_TABLE_R : T.C14B_TABLE });
    act(m, x, tb.y, one ? 'c14b_one' : `c14b_table${TABLE_AT[`${x},${tb.y}`] || (x % 6) + 1}`);
    for (const y of [tb.y - 1, tb.y + 1]) if (at(rows)(x, y) === 'i') act(m, x, y, 'c14b_bench', EVE);
  }
  m.nightGlow = [{ ...P.wet, r: 1.2, flag: DUSK }];
  // 村の 南の 畑（夕方からは 谷の おくへの 道）
  for (const p of B.soil) {
    m.gates.push({ x: p.x, y: p.y, open: T.C14A_ROAD, flag: DUSK });
    act(m, p.x, p.y, 'c14b_field', DAY);
    warp(m, p, M.foot, FOOT_POS14B.arrive, 'down', EVE);
  }
  // 祭りの 物（旗・屋台・大なべ・太鼓・木箱・ちょうちん・風車・水さし）と、村の 物（第1幕の「しらべる」の 答え合わせ）
  const EV = { 1: 'flagw', 2: 'flagb', 3: 'flagl', 4: 'flagi', 5: 'stallbread', 6: 'stallgame', k: 'crate', o: 'bigpot', t: 'drum', L: 'lantern', V: 'mill', J: 'jug', 7: 'garland', 8: 'string' };
  for (const [ch, k] of [...Object.entries(EV), ['w', 'well'], ['g', 'letters'], ['s', 'sign'], ['j', 'cloth'], ['*', 'flower'], ['h', 'stack'], ['X', 'window'], ['e', 'bell'], ['d', 'store']]) for (const q of cells14a(rows, ch)) act(m, q.x, q.y, `c14b_x_${k}`);
  // ちょうちん・風車は、その 国の 遊びの あと、灯る・回る（夕方からは 消える）
  for (const p of B.lanterns) m.gates.push({ x: p.x, y: p.y, levels: [[DUSK, T.C14B_LANTERN], [C14B_VERSE.lamp, T.C14B_LANTERN_ON]], closed: T.C14B_LANTERN });
  for (const q of cells14a(rows, '8')) m.gates.push({ x: q.x, y: q.y, levels: [[DUSK, T.C14B_STRING], [C14B_VERSE.lamp, T.C14B_STRING_ON]], closed: T.C14B_STRING });
  for (const p of B.mills) m.gates.push({ x: p.x, y: p.y, levels: [[DUSK, T.C14BX_MILL], [C14B_VERSE.wind, T.C14BX_MILL_ON]], closed: T.C14BX_MILL });
  const H = HOUSE_POS14A;
  const inHouse = (id, list) => { for (const [dx, dy, s] of list) act(m, H[id].x + dx, H[id].y + dy, `c14b_x_${s}`); };
  inHouse('pot', [[1, 1, 'stove'], [2, 1, 'pots'], [3, 1, 'pots'], [6, 1, 'jars']]);
  inHouse('kids', [[1, 1, 'kidbed'], [2, 1, 'kidbed'], [6, 1, 'height'], [6, 4, 'toys'], [1, 4, 'blocks']]);
  inHouse('book', [[1, 1, 'book'], [2, 1, 'book'], [6, 1, 'desk'], [3, 0, 'picture'], [5, 0, 'calendar'], [1, 4, 'shelf']]);
  inHouse('inn', [[1, 1, 'bed'], [2, 1, 'bed'], [5, 1, 'bed'], [6, 1, 'bed'], [6, 4, 'umbrella']]);
  inHouse('wash', [[1, 1, 'basin'], [2, 1, 'basin'], [6, 4, 'soap'], [1, 2, 'stool'], [5, 1, 'cupboard'], [6, 1, 'cupboard']]);
  inHouse('cloth', [[1, 0, 'apron'], [2, 0, 'apron'], [3, 0, 'apron'], [6, 1, 'loom'], [6, 4, 'mirror']]);
  // 人: 谷の子（昼は 大皿の 前・夕方からは 食卓の 席）・四つの 国の 子・祭りの 人
  const kid = (id, x, y, show) => { const n = npc(id, C14A_CHILD, [x, y], C14A_ART.child, 'c14b_owan', { dir: 'down', show }); n.noShadow = true; m.npcs.push(n); };
  kid('c14b_owan', P.child.x, P.child.y, DAY);
  kid('c14b_owan_eve', P.seat.x, P.seat.y, { all: [DUSK], not: [C14B.vow] });
  for (const [id, name, sprite, x, y, dir, mute] of [...FOLK_KIDS, ...FOLK]) { const n = npc(id, name, [x, y], sprite, mute ? 'c14b_table1' : id, { dir, show: DAY }); if (mute) n.deco = true; if (sprite.startsWith('c14b_fair_')) n.moods = [[C14B_MARK.bare, 'sabishii'], [C14B_MARK.half, 'odoroku']]; m.npcs.push(n); }
  m.npcs.push(npc('c14b_shoe', '小さなくつ', [27, 21], 'c14bx_shoe', 'c14b_shoe', { solid: false, show: EVE }));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  // 場面 1 の つづき（とちゅうで 切れた 時）・場面 7 の つづき（ボスの あと 切れた 時）
  trig(m, 'c14b_fair_event', { x: 10, y: 17, w: 21, h: 1 }, { all: [C14B.start], not: [C14B.fair] });
  trig(m, 'c14b_vow_event', P.feast, { all: [C14B.giant], not: [C14B.vow] });
  return m;
}

// ───── 谷の おく（豆の木の 根もと）─────
function buildFoot() {
  const rows = FOOT_ROWS14B;
  const t = parseRows16(rows, { F: T.C14A_MIST, '.': T.C14A_GRASS, ',': T.C14A_FLOWER, '=': T.C14A_ROAD, S: T.C14B_SOIL });
  const P = FOOT_POS14B;
  const m = base(M.foot, C14B_FOOT_NAME, 'town', t, { bgm: C14B_TRACKS.stalk, ground: T.C14A_GRASS, nightWhen: DUSK, outside: 'cloud', bg2d: '#e9eef8', sky3d: { bg: '#e9eef8', fog: 0xe4ebf6 }, fogSea: { tiles: [T.C14A_MIST], clear: P.root } });
  for (const p of P.north) warp(m, p, C14B_NOW, TOWN_POS14B.footBack, 'up', null, { flag: DUSK, map: M.town, to: TOWN_POS14B.footBack });
  for (const p of P.root) {
    // 土（場面 3 の 前）→ つるの はしご（夕方・第2幕の あと）
    m.gates.push({ x: p.x, y: p.y, levels: [[DUSK, T.C14B_LADDER], [C14B.vow, T.C14B_LADDER]], closed: T.C14B_SOIL });
    warp(m, p, M.stalk1, STALK_POS14B[0].arrive, 'up');
  }
  const trunk = (id, sprite, show) => { const n = npc(id, '豆の木', [P.root[0].x + 0.5, P.root[0].y - 0.1], sprite, 'c14b_field', { solid: false, show }); n.deco = true; m.npcs.push(n); };
  trunk('c14b_trunk_new', 'c14b_stalk_new', EVE);
  trunk('c14b_trunk_old', 'c14b_stalk_old', { all: [C14B.vow], not: [DUSK] });
  return m;
}

// ───── 豆の木・屋敷（しかけは どこも 同じ 形）─────
//   n … C14B_KEY の 番号 / P … STALK_POS14B・HOUSE_POS14B の 1つ
function plantHere(m, n, P, vine, soilOn) {
  const K = C14B_KEY[n];
  m.npcs.push(npc(`c14b_glint${n + 1}`, 'きらりと光る物', [P.item.x, P.item.y], 'mon:c9ad_glint', `c14b_item${n + 1}`, { dir: 'down', solid: false, show: { not: [K.has] } }));
  m.gates.push({ x: P.soil.x, y: P.soil.y, open: soilOn, flag: K.on });
  act(m, P.soil.x, P.soil.y, `c14b_put${n + 1}`);
  for (const g of P.gap) m.gates.push({ x: g.x, y: g.y, open: vine, flag: K.on });
  // とぎれた 所の 手前から しらべる
  for (const g of P.gap) act(m, g.x, g.y, 'c14b_gap', { not: [K.on] });
}
const spawnIn = (m, rows, chars, table, quiet, inScene) => {
  m.zoneAt = (x, y) => (chars.includes(at(rows)(x, y)) && !inScene(x, y) && !near(quiet, x, y, 2) ? tableOr(table, 'safe:wait') : 'safe:c14b');
  if (ENCOUNTER_TABLES[table]) m.spawnCounts = { [table]: 3 };
};
const STALK_LEGEND = { v: T.C14B_SKY, '.': T.C14B_LEAF, c: T.C14B_LEAF, g: T.C14B_SKY, P: T.C14B_SOIL, '<': T.C14B_LADDER, '>': T.C14B_LADDER, o: T.C14B_CLOUD, D: T.C14BX_GATE, '#': T.C14B_H_WALL, w: T.C14BX_WINDOW };
const SKY_AROUND = { outside: 'cloud', bg2d: '#8cc6f6', sky3d: { bg: '#8cc6f6', fog: 0xa8d4f6 } };
function buildStalk(n) {
  const rows = STALK_ROWS14B[n - 1].map((r) => (n === 2 ? r : r));
  const t = parseRows16(rows, STALK_LEGEND);
  const id = n === 1 ? M.stalk1 : M.stalk2;
  const m = base(id, `${C14B_STALK_NAME}　${['下の葉', '雲の上'][n - 1]}`, 'dungeon', t, { bgm: C14B_TRACKS.stalk, ground: T.C14B_LEAF, c14bFloor: n, ...SKY_AROUND });
  const P = STALK_POS14B[n - 1];
  if (n === 2) { // 雲の 上の 宝箱の 下は 雲
    const c = cells14a(rows, 'c').find((p) => p.y < 16);
    t.tiles[c.y * t.w + c.x] = T.C14B_CLOUD;
  }
  for (const d of P.down) warp(m, d, ...(n === 1 ? [M.foot, FOOT_POS14B.back, 'down'] : [M.stalk1, STALK_POS14B[0].back, 'down']));
  if (n === 1) for (const u of P.up) warp(m, u, M.stalk2, STALK_POS14B[1].arrive, 'up');
  else for (const u of P.up) {
    m.gates.push({ x: u.x, y: u.y, open: T.DOOR, flag: C14B.goose });
    act(m, u.x, u.y, 'c14b_gate', { not: [C14B.goose] });
    warp(m, u, M.house1, HOUSE_POS14B[0].arrive, 'up', { all: [C14B.goose] });
  }
  putChests(m, rows);
  plantHere(m, n - 1, P, T.C14B_VINE, T.C14B_SPROUT);
  const quiet = [...P.up, ...P.down, P.arrive, P.back, P.soil, P.item];
  spawnIn(m, rows, ['.', 'o'], C14B_TABLE.stalk, quiet, n === 2 ? (x, y) => y <= 11 : () => false);
  if (n === 2) {
    m.npcs.push(npc('c14b_goose_npc', C14B_GOOSE_FULL, [P.boss.x, P.boss.y], 'mon:c14b_goose', 'c14b_goose_event', { big: true, show: { all: [C14B.empty], not: [C14B.goose] } }));
    m.npcs.push(npc('c14b_goose_after', C14B_GOOSE_FULL, [P.boss.x + 5, P.boss.y - 1], 'mon:c14b_goose', 'c14b_goose_after', { big: true, show: { all: [C14B.goose] } }));
    m.npcs.push(npc('c14b_dew', '朝つゆのつぼ', [P.dew.x, P.dew.y], 'c14bx_jar_2', 'c14b_dew', { solid: true }));
    trig(m, 'c14b_goose_event', P.scene, { all: [C14B.empty], not: [C14B.goose] });
  }
  return m;
}
const HOUSE_LEGEND = {
  '#': T.C14B_H_WALL, '.': T.C14B_H_FLOOR, c: T.C14B_H_FLOOR, r: T.C14B_H_RUG, L: T.C14B_H_LEG, s: T.C14B_H_SPOON, u: T.C14B_H_CUP, l: T.C14B_H_CANDLE, P: T.C14B_SOIL, g: T.C14B_H_WALL,
  E: T.DOOR, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, w: T.C14BX_WINDOW, B: T.C14BX_BLOCK,
};
function buildHouse(n) {
  const rows = HOUSE_ROWS14B[n - 1];
  const t = parseRows16(rows, HOUSE_LEGEND);
  const id = n === 1 ? M.house1 : M.house2;
  const m = base(id, `${C14B_HOUSE_NAME}　${['大きな台所', '奥の広間'][n - 1]}`, 'dungeon', t, { bgm: C14B_TRACKS.house, indoor: true, bg2d: '#2a2030', c14bHouse: n });
  const P = HOUSE_POS14B[n - 1];
  for (const u of P.up) warp(m, u, M.house2, HOUSE_POS14B[1].arrive, 'up');
  for (const d of P.down) warp(m, d, M.house1, HOUSE_POS14B[0].back, 'down');
  for (const o of P.out || []) warp(m, o, M.stalk2, STALK_POS14B[1].back, 'down');
  putChests(m, rows);
  if (P.item) plantHere(m, 2, P, T.C14B_VINE, T.C14B_SPROUT);
  for (const [ch, k] of [['L', 'leg'], ['s', 'spoon'], ['u', 'cup'], ['l', 'candle'], ['w', 'window']]) for (const q of cells14a(rows, ch)) act(m, q.x, q.y, k === 'cup' && n === 2 ? 'c14b_tea' : `c14b_h_${k}`);
  for (const [k, x, y, w, d] of HOUSE_BIG14B[n - 1]) {
    const x0 = x - Math.floor(w / 2), q = npc(`c14b_big${n}_${k}_${x}`, '大きな物', [x0 + w / 2 - 0.5, y - 0.1], `c14bx_big_${k}`, `c14b_h_${k}`, { solid: false });
    q.deco = true;
    m.npcs.push(q);
    for (let yy = y - d + 1; yy <= y; yy++) for (let xx = x0; xx < x0 + w; xx++) act(m, xx, yy, `c14b_h_${k}`);
  }
  const quiet = [...P.up, ...P.down, ...(P.out || []), P.arrive, P.back, ...(P.soil ? [P.soil, P.item] : [])];
  spawnIn(m, rows, ['.', 'r'], C14B_TABLE.house, quiet, n === 2 ? (x, y) => y <= 13 : () => false);
  if (n === 2) {
    m.npcs.push(npc('c14b_giant_npc', C14B_GIANT_FULL, [P.boss.x + 0.5, P.boss.y], C14B_ART.giant, 'c14b_giant_event', { big: true, show: { all: [C14B.goose], not: [C14B.giant] } }));
    m.npcs.at(-1).scale = 1.5;
    trig(m, 'c14b_giant_event', P.scene, { all: [C14B.goose], not: [C14B.giant] });
  }
  return m;
}

// ───── 今の 村に 足す 物（第1幕の c14a_town）─────
function attachNow(maps) {
  const m = maps[C14B_NOW];
  if (!m) return;
  const P = TOWN_POS14A;
  // 第2幕の あと: 台に もどった 大皿
  for (let i = 0; i < 4; i++) m.gates.push({ x: P.big.x + (i % 2), y: P.big.y + (i >> 1), levels: [[C14B.act2, BIG('BARE', i)], [C14B_MARK.back, BIG('BARE', i)]], closed: BIG('BIG', i) });
  // 谷の おくの 霧が 晴れて、大木の 根もとへ 行ける
  for (const p of P.mist) {
    m.gates.push({ x: p.x, y: p.y, open: T.C14A_ROAD, flag: C14B.act2 });
    warp(m, p, M.foot, FOOT_POS14B.arrive, 'down', { all: [C14B.act2] });
    for (const a of m.actions) if (a.script === 'c14a_deep' && a.x === p.x && a.y === p.y) a.show = { not: [C14B.act2] };
  }
  m.fogSea = { ...m.fogSea, hole: { flag: C14B.act2, cells: P.mist } };
  // ガリガンは 台の そばに 残る（出会いクエスト a9 の 人 … data/quests-v2.js の QV_MEET_C14B）
  // 目標の 矢印の ための つながり（空の 台の 砂時計で、50年前と 行き来）
  const link = (from, to) => maps[from].links.push({ x: P.big.x, y: P.big.y + 1, to, show: { all: [C14B.start] } });
  if (PART4_C14B_OPEN) { link(C14B_NOW, M.town); link(M.town, C14B_NOW); }
  trig(m, 'c14b_now_event', P.feast, { all: [C14B.vow], not: [C14B.act2] });
  finish(m);
}

export function attachC14b(maps) {
  for (const m of [buildTown(), buildFoot(), buildStalk(1), buildStalk(2), buildHouse(1), buildHouse(2)]) {
    finish(m);
    maps[m.id] = m;
  }
  attachNow(maps);
}
export { C14B_NEED };
