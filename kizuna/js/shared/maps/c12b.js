// 第4部 第1章 第2幕「大うずの帯」（第121回 A班: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 7）
// ・新しい マップ: 大うずの 海 c12b_sea（新しい 世界地図。船で すすむ。風の海の 東の 先）・灯台の 小島 c12b_light・人魚の 岩場 c12b_reef・
//   うず巻き貝の 館 c12b_shell_b1〜b4・魔女の 広間 c12b_shell_b5・大陸の しおさいの 港 c12b_town
// ・船は 第2章の 風の海・砂の海・星の海と 同じ しくみ（map.sailable … 海の マスに 出ると 船）。船の 絵だけ 家族が 名前を つけた 船（map.ship）
// ・大うずの 帯: うずの マス（船でも 通れない）。手前の マスを ふむと おし もどされる（台本）。人魚の 声が もどると（c12b_voice）深い 海に なる（gates）
// ・館の しかけは「あわの 出る 穴を ふさぐ 岩を おす」だけ（しらべて おすと フラグで 動く 門 … gates。新しい しくみでは ない）
// ・今の マップに 足す 物は ない（カモメ港の さん橋の 船の 台本と、場面 0 の マスだけ。どれも c12_act1 から）
import { T } from '../tiles.js?v=8f034712866a';
import { npc } from './npc.js?v=8f034712866a';
import { parseRows16 } from './past.js?v=8f034712866a';
import { ENCOUNTER_TABLES } from '../data/encounters.js?v=8f034712866a';
import { MEDAL_SPOT_BY_ID } from './casino.js?v=8f034712866a';
import { swapMedalId } from '../data/chest-swap.js?v=8f034712866a';
import { SEA_PLACES } from './ch2.js?v=8f034712866a';
import { SHOPS } from '../data/shops.js?v=8f034712866a';
import { C12A_SHOP_TOOLS, C12A_KAMOME_ADD } from '../data/items-c12a.js?v=8f034712866a';
import { attachWorkQuests12 } from './work-quests12.js?v=8f034712866a';
import { WQ12 } from './work-quests12.js?v=8f034712866a';
import { C12B, C12B_ACT0, C12B_TRACKS, C12B_TABLE, C12B_SHOP } from './c12b-flags.js?v=8f034712866a';
import {
  C12B_MAP, C12B_MAP_IDS, C12B_MARK, C12B_PORT, C12B_KEEPER, C12B_MERMAID_CHIEF, C12B_TOWN_NAME, C12B_SHELL_NAME, C12B_SEA_NAME, C12B_BAND_NAME,
  C12B_PIRATE_CHEST, FAMILY_SHIP_SPRITE,
} from './c12b-names.js?v=8f034712866a';
import {
  SEA_ROWS12B, ISLES12B, BAND12B, PUSH12B, SEA_POS12B, LIGHT_ROWS12B, LIGHT_POS12B, REEF_ROWS12B, REEF_POS12B, SHELL_ROWS12B, SHELL_POS12B,
  TOWN_ROWS12B, TOWN_POS12B,
} from './c12b-rows.js?v=8f034712866a';
import { SEA_POS12A } from './c12a-rows.js?v=8f034712866a';

export const CH12B_MAPS = [...C12B_MAP_IDS];

// ───── 物語の 宝箱（お金・素材・たね・小さな メダル だけ。装備は 入れない … 7-0）─────
// 置き場: 宝箱の 島 2・人魚の 岩場 1・館 1〜4階 8。メダルは 1つ（館 4階）
export const C12B_CHESTS = {
  c12b_t1: { gold: 8000 }, // 宝箱の 島 西
  c12b_t2: { item: 'seed_heal', n: 2 }, // 宝箱の 島 東
  c12b_r1: { item: 'star_sand', n: 6 }, // 人魚の 岩場 西
  c12b_h1: { item: 'star_shard', n: 5 }, // 館 1階 北東
  c12b_h2: { gold: 9000 }, // 1階 2つめの まき
  c12b_h3: { item: 'seed_hp', n: 2 }, // 2階 2つめの まき
  c12b_h4: { item: 'silver_shard', n: 10 }, // 2階 南西
  c12b_h5: { gold: 9500 }, // 3階 北東
  c12b_h6: { gold: 10000 }, // 3階 南西
  c12b_h7: { medal: true }, // 4階 部屋の 中
  c12b_h8: { item: 'land_shard', n: 6 }, // 4階 南東
};
// 海賊の 宝（お仕事いらい 48 が すんだ あと、宝箱の 島の まん中に 出る）
export const C12B_PIRATE_TREASURE = { gold: 15000 };
export const C12B_CHEST_LIST = Object.keys(C12B_CHESTS);
const CHEST_ORDER = {
  [C12B_MAP.sea]: ['c12b_t1', 'c12b_t2'],
  [C12B_MAP.reef]: ['c12b_r1'],
  [C12B_MAP.shell1]: ['c12b_h1', 'c12b_h2'],
  [C12B_MAP.shell2]: ['c12b_h3', 'c12b_h4'],
  [C12B_MAP.shell3]: ['c12b_h5', 'c12b_h6'],
  [C12B_MAP.shell4]: ['c12b_h7', 'c12b_h8'],
};
function chestOf(id, mapId, x, y) {
  const c = C12B_CHESTS[id];
  if (c.medal) {
    const medal = swapMedalId(id);
    if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
    return { id, x, y, item: 'small_medal', medal };
  }
  return { id, x, y, ...c };
}
export const cells12b = (rows, ch) => rows.flatMap((r, y) => [...r].map((c, x) => (c === ch ? { x, y } : null)).filter(Boolean));
function putChests(m, rows) {
  const ids = CHEST_ORDER[m.id] || [];
  cells12b(rows, 'c').forEach((p, i) => { if (ids[i]) m.chests.push(chestOf(ids[i], m.id, p.x, p.y)); });
}

const tableOr = (t, safe) => (ENCOUNTER_TABLES[t] ? t : safe);
const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const warp = (m, from, map, to, dir, show) => {
  m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) });
  (m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const base = (id, name, kind, t, extra) => ({
  id, name, kind, w: t.w, h: t.h, tiles: t.tiles, gates: [],
  npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
  areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c12b', dark: false, ...extra,
});
const at = (rows) => (x, y) => rows[y]?.[x];
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };

// ───── 大うずの 海（船で すすむ。sailable）─────
const SEA_LEGEND = {
  '%': T.DEEP, '~': T.WATER, s: T.SAND, '.': T.GRASS, T: T.TREE, 4: T.PALM, M: T.MOUNTAIN, R: T.ROCK, '@': T.WHIRLPOOL, j: T.PIER,
  ':': T.STONE_PATH, W: T.WALL_STONE, r: T.C12B_DRY_RIVER, c: T.SAND,
};
export const inBand12b = (x) => x >= BAND12B.x && x < BAND12B.x + BAND12B.w;
function buildSea() {
  const rows = SEA_ROWS12B;
  const t = parseRows16(rows, SEA_LEGEND);
  const m = base(C12B_MAP.sea, C12B_SEA_NAME, 'field', t, {
    sailable: true, ship: FAMILY_SHIP_SPRITE, bgm: C12B_TRACKS.sea, ground: T.SAND,
  });
  const P = SEA_POS12B;
  // 大うずの 帯（人魚の 声が もどると しずまって 深い 海）
  for (let y = 0; y < m.h; y++) for (let x = BAND12B.x; x < BAND12B.x + BAND12B.w; x++) m.gates.push({ x, y, closed: T.WHIRLPOOL, open: T.DEEP, flag: C12B.voice });
  // 帯の 手前: おし もどされる（しずまる まで）
  trig(m, 'c12b_push', { x: PUSH12B.x, y: 0, w: PUSH12B.w, h: m.h }, { not: [C12B.voice] });
  // 西の はし: カモメ港へ もどる
  trig(m, 'c12b_to_kamome', { x: 0, y: 0, w: 1, h: m.h });
  m.links.push({ x: 0, y: P.arrive.y, to: C12B_PORT });
  // 島の さん橋（ふむと 島へ）・港の 入口
  for (const p of P.lightPier) warp(m, p, C12B_MAP.light, LIGHT_POS12B.arrive, 'up');
  for (const p of P.reefPier) warp(m, p, C12B_MAP.reef, REEF_POS12B.arrive, 'up');
  for (const p of P.town) warp(m, p, C12B_MAP.town, TOWN_POS12B.arrive, 'right');
  // 小さな うず（館の 入口。しらべる）
  m.actions.push({ x: P.whirl.x, y: P.whirl.y, script: 'c12b_whirl' });
  m.links.push({ x: P.whirl.x, y: P.whirl.y, to: C12B_MAP.shell1 });
  // ポケット団の 場面（あわの首かざりを もらった あと。戦い なし）
  trig(m, 'c12b_gang_event', P.gang, { all: [C12B.necklace], not: ['c12b_gang'] });
  // 灯台（島の 上の 絵）
  const L = ISLES12B.light;
  m.npcs.push(npc('c12b_tower_far', '灯台', [L.x + 0.5, L.y - 1], 'lighthouse_lit', 'c12b_tower_look', { big: true }));
  putChests(m, rows);
  // 海賊の 宝（お仕事いらい 48 の あと）
  m.chests.push({ id: C12B_PIRATE_CHEST, x: P.pirate.x, y: P.pirate.y, ...C12B_PIRATE_TREASURE, show: { all: [WQ12.pirateDone] } });
  // 地図の 名前
  m.labels = [
    ...Object.values(ISLES12B).map((I) => ({ name: I.name, x: I.x - I.rx, y: I.y - I.ry, w: I.rx * 2, h: I.ry * 2 })),
    { name: C12B_BAND_NAME, x: BAND12B.x - 1, y: 2, w: BAND12B.w + 2, h: m.h - 4 },
    { name: '小さなうず', x: P.whirl.x - 2, y: P.whirl.y - 2, w: 5, h: 5 },
    { name: C12B_TOWN_NAME, x: 62, y: 22, w: 12, h: 12 },
  ];
  m.areaName = (x, y) => {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (tx >= 62 && ty >= 20 && ty <= 33) return C12B_TOWN_NAME;
    if (tx >= 63) return 'まだ見ぬ大陸';
    if (tx >= BAND12B.x - 3) return C12B_BAND_NAME;
    for (const I of Object.values(ISLES12B)) if (Math.abs(tx - I.x) <= I.rx + 2 && Math.abs(ty - I.y) <= I.ry + 2) return I.name;
    return C12B_SEA_NAME;
  };
  // 魔物: 海の 上だけ（さん橋・うず・帯の 手前・西の はしの まわりは 出ない）
  const quiet = [P.arrive, P.whirl, P.whirlBack, ...P.lightPier, ...P.reefPier, ...P.town, P.townBack, P.townSea];
  m.zoneAt = (x, y) => {
    const t0 = m.tiles[y * m.w + x];
    const sea = t0 === T.DEEP || t0 === T.WATER || t0 === T.WHIRLPOOL;
    if (!sea || x <= 2 || (x >= PUSH12B.x - 1 && x < BAND12B.x + BAND12B.w + 1) || near(quiet, x, y, 3)) return 'safe:c12b';
    return tableOr(C12B_TABLE.sea, 'safe:wait');
  };
  if (ENCOUNTER_TABLES[C12B_TABLE.sea]) m.spawnCounts = { [C12B_TABLE.sea]: 10 };
  m.bgmAt = () => C12B_TRACKS.sea;
  return m;
}

// ───── 灯台の 小島（小さな 町 1つぶん）─────
const ISLAND_LEGEND = { j: T.PIER, c: T.SAND };
function buildLight() {
  const rows = LIGHT_ROWS12B;
  const t = parseRows16(rows, ISLAND_LEGEND);
  const m = base(C12B_MAP.light, '灯台の小島', 'town', t, { bgm: C12B_TRACKS.light, outside: undefined });
  const P = LIGHT_POS12B;
  for (const d of P.dock) warp(m, d, C12B_MAP.sea, SEA_POS12B.lightBack, 'left');
  m.npcs.push(npc('c12b_tower', '灯台', [P.tower.x + 0.5, P.tower.y], 'lighthouse_lit', 'c12b_tower_look', { big: true }));
  m.npcs.push(npc('c12b_keeper', C12B_KEEPER, [P.keeper.x, P.keeper.y], 'c12b_toma', 'c12b_keeper', { dir: 'down' }));
  m.actions.push({ x: P.bed.x, y: P.bed.y, script: 'c12b_bed' });
  return m;
}

// ───── 人魚の 岩場 ─────
const REEF_LEGEND = { j: T.PIER, o: T.ROCK, k: T.ROCK, c: T.SAND };
function buildReef() {
  const rows = REEF_ROWS12B;
  const t = parseRows16(rows, REEF_LEGEND);
  const m = base(C12B_MAP.reef, '人魚の岩場', 'town', t, { bgm: C12B_TRACKS.reef });
  const P = REEF_POS12B;
  for (const d of P.dock) warp(m, d, C12B_MAP.sea, SEA_POS12B.reefBack, 'down');
  putChests(m, rows);
  m.npcs.push(npc('c12b_chief', C12B_MERMAID_CHIEF, [P.chief.x, P.chief.y], 'c12b_marine', 'c12b_chief', { dir: 'down' }));
  P.mermaids.forEach((q, i) => m.npcs.push(npc(`c12b_mermaid${i + 1}`, ['人魚のシェル', '人魚のコーラ', '人魚のパール', '人魚のナミ'][i], [q.x, q.y], `c12b_mermaid${(i % 3) + 1}`, `c12b_mermaid${i + 1}`, { dir: 'down' })));
  // 声の 入った 貝（場面 6 の 前だけ。台本の 中で われる）
  trig(m, 'c12b_reef_event', P.scene, { all: [C12B.keeper], not: [C12B.necklace] });
  trig(m, 'c12b_voice_event', P.scene, { all: [C12B.uzura], not: [C12B.voice] });
  // 曲: 声が もどる 前は しずかな 曲・もどった あとは 海の 曲（F班の お願い）
  m.bgmAt = (x, y, night, has) => (has?.(C12B.voice) ? C12B_TRACKS.sea : C12B_TRACKS.reef);
  return m;
}

// ───── うず巻き貝の 館（海の 底。外から 内へ うずまきに 下りる）─────
const SHELL_LEGEND = {
  '#': T.C12B_SHELL_WALL, '.': T.C12B_SHELL_FLOOR, c: T.C12B_SHELL_FLOOR, '<': T.STAIRS_UP, '>': T.STAIRS_DOWN, o: T.C12B_SHELL_CORAL, k: T.C12B_SHELL_CORAL,
  B: T.C12B_BUBBLE, V: T.C12B_VENT, R: T.BOULDER, ',': T.C12B_SEABED, Y: T.C12B_THRONE, U: T.C12B_SEABED,
};
const SHELL_NAMES = ['1階　外のまき', '2階　あわのまき', '3階　ぬるぬるの部屋', '4階　内のまき', '魔女の広間'];
function buildShell(n) {
  const rows = SHELL_ROWS12B[n - 1];
  // 魔女の 広間は 海の 底の 砂の 上の サンゴ・海草
  const t = parseRows16(rows, n === 5 ? { ...SHELL_LEGEND, o: T.C12B_CORAL, k: T.C12B_KELP } : SHELL_LEGEND);
  const id = C12B_SHELL_MAP(n);
  const m = base(id, `${C12B_SHELL_NAME}　${SHELL_NAMES[n - 1]}`, 'dungeon', t, { bgm: C12B_TRACKS.shell, indoor: true, bg2d: '#0a1a2a', c12bShell: n });
  const P = SHELL_POS12B[n - 1];
  // 階段（上 … 1階は 海の 上の 小さな うずの 南へ・2〜5階は 上の 階の 下への 階段の 前へ）
  for (const u of P.up) {
    if (n === 1) warp(m, u, C12B_MAP.sea, SEA_POS12B.whirlBack, 'down');
    else warp(m, u, C12B_SHELL_MAP(n - 1), SHELL_POS12B[n - 2].back, 'down');
  }
  for (const d of P.down) warp(m, d, C12B_SHELL_MAP(n + 1), SHELL_POS12B[n].arrive, 'down');
  putChests(m, rows);
  // あわの 出る 穴を ふさぐ 岩（しらべて おすと ころがって 穴を ふさぐ。あわの 柱が 消える … フラグで 動く 門）
  if (P.rock) {
    const f = C12B_MARK[P.rock.mark];
    m.gates.push({ x: P.rock.x, y: P.rock.y, closed: T.BOULDER, levels: [[f, T.C12B_SHELL_FLOOR]] });
    m.gates.push({ x: P.rock.vent.x, y: P.rock.vent.y, closed: T.C12B_VENT, levels: [[f, T.BOULDER]] });
    for (const g of P.rock.gate) m.gates.push({ x: g.x, y: g.y, closed: T.C12B_BUBBLE, levels: [[f, T.C12B_SHELL_FLOOR]] });
    m.actions.push({ x: P.rock.x, y: P.rock.y, script: `c12b_rock${n}`, show: { not: [f] } });
    m.actions.push({ x: P.rock.vent.x, y: P.rock.vent.y, script: 'c12b_vent', show: { not: [f] } });
    for (const g of P.rock.gate) m.actions.push({ x: g.x, y: g.y, script: 'c12b_bubble', show: { not: [f] } });
  }
  // 3階: 中ボス（2ひきの うつぼ）
  if (P.eels) {
    m.npcs.push(npc('c12b_eels', 'ヌルリとニュルリ', [P.eels.x + 0.5, P.eels.y], 'c12b_eels', 'c12b_eels_event', { big: true, show: { all: [C12B.necklace], not: [C12B.eels] } }));
    trig(m, 'c12b_eels_event', P.scene, { all: [C12B.necklace], not: [C12B.eels] });
  }
  // 魔女の 広間: ボス・あとで 海の 上へ もどる あわの わ
  if (P.witch) {
    m.npcs.push(npc('c12b_witch', '海の魔女', [P.witch.x + 0.5, P.witch.y], 'c12b_witch', 'c12b_uzura_event', { big: true, show: { not: [C12B.uzura] } }));
    trig(m, 'c12b_uzura_event', P.scene, { all: [C12B.necklace], not: [C12B.uzura] });
    const B = P.bubble;
    m.gates.push({ x: B.x, y: B.y, closed: T.C12B_SEABED, open: T.C12B_BUBBLE_UP, flag: C12B.uzura });
    warp(m, B, C12B_MAP.sea, SEA_POS12B.whirlBack, 'down', { all: [C12B.uzura] });
  }
  // 魔物（1〜4階。階段・岩・場面の まわりは 出ない）
  if (n < 5) {
    const quiet = [...P.up, ...P.down, P.arrive, P.back, ...(P.rock ? [P.rock, P.rock.vent, ...P.rock.gate] : []), ...(P.eels ? [P.eels] : [])].filter(Boolean);
    const inRoom = P.eels ? (x, y) => x >= 5 && x <= 18 && y >= 5 && y <= 12 : () => false;
    monstersShell(m, (x, y) => at(rows)(x, y) === '.' && !inRoom(x, y), quiet);
  }
  return m;
}
function C12B_SHELL_MAP(n) { return [C12B_MAP.shell1, C12B_MAP.shell2, C12B_MAP.shell3, C12B_MAP.shell4, C12B_MAP.hall][n - 1]; }
function monstersShell(m, walk, quiet) {
  const tb = C12B_TABLE.shell;
  m.zoneAt = (x, y) => (walk(x, y) && !near(quiet, x, y, 2) ? tableOr(tb, 'safe:wait') : 'safe:c12b');
  if (ENCOUNTER_TABLES[tb]) m.spawnCounts = { [tb]: 3 };
}

// ───── しおさいの 港（大陸の 西の はし。店・宿屋。川が かれて いる）─────
const TOWN_LEGEND = { j: T.PIER, r: T.C12B_DRY_RIVER, c: T.GRASS };
// 店（品ぞろえは B班。今は 第1幕の ランク 17 の 品と 第7章からの 道具屋 … B班の 品が 入ったら かえる）
if (!SHOPS[C12B_SHOP.arms]) {
  SHOPS[C12B_SHOP.arms] = { name: 'しおさいの港の武器と防具の店', kind: 'arms', keeper: '店のおかみ', hello: 'いらっしゃい。\n帯の向こうの人なんて、めずらしいねえ。', items: [...C12A_KAMOME_ADD] };
}
if (!SHOPS[C12B_SHOP.tools]) {
  SHOPS[C12B_SHOP.tools] = { name: 'しおさいの港の道具屋', kind: 'item', keeper: '道具屋の主人', hello: 'いらっしゃい。\n水だけは、売れないんだ。ごめんよ。', items: [...C12A_SHOP_TOOLS] };
}
function buildTown() {
  const rows = TOWN_ROWS12B;
  const t = parseRows16(rows, TOWN_LEGEND);
  const m = base(C12B_MAP.town, C12B_TOWN_NAME, 'town', t, { bgm: C12B_TRACKS.town });
  const P = TOWN_POS12B;
  for (const d of P.dock) warp(m, d, C12B_MAP.sea, SEA_POS12B.townSea, 'left');
  m.npcs.push(npc('c12b_town_ship', '船', [P.ship.x + 0.5, P.ship.y], 'c12a_ship_done', 'c12b_ship_town', { big: true }));
  m.npcs.push(npc('c12b_inn', '宿屋のおばさん', [P.inn.x, P.inn.y], 'woman', 'c12b_inn', { dir: 'down' }));
  m.npcs.push(npc('c12b_arms', '店のおかみ', [P.arms.x, P.arms.y], 'merchant', 'c12b_arms', { dir: 'down' }));
  m.npcs.push(npc('c12b_tools', '道具屋の主人', [P.tools.x, P.tools.y], 'banker_m', 'c12b_tools', { dir: 'down' }));
  P.folks.forEach((f, i) => m.npcs.push(npc(`c12b_folk${i + 1}`, ['まとめ役のハマばあ', '港の漁師', '川べりの子ども', '水くみのむすめ', '旅の商人'][i], [f.x, f.y],
    ['onsen_granny', 'fisher', 'boy', 'girl', 'peddler'][i], `c12b_folk${i + 1}`, { dir: 'down', wander: i === 2 ? 2 : 0 })));
  m.roofs = P.roofs.map(([x, y, w, h, color]) => ({ x, y, w, h, color }));
  m.actions.push({ x: P.gate.x, y: P.gate.y + 1, script: 'c12b_gate_sign' }, { x: P.gate.x, y: P.gate.y, script: 'c12b_gate_sign' });
  trig(m, 'c12b_town_event', P.scene, { all: [C12B.voice], not: [C12B.act2] });
  return m;
}

// ───── 今の マップに 足す 物（カモメ港の さん橋。どれも c12_act1 から）─────
// 場面 0 の マス（船の 横の さん橋）。船の 台本は data/story-c12b.js が 今の 台本を つつむ
export const KAMOME_SCENE12B = { x: 48, y: 35, w: 3, h: 5 }; // さん橋の 東の はし（工房の 戸 47,35 の 東）
function attachKamome(maps) {
  const sea = maps[C12B_PORT];
  if (!sea) return;
  trig(sea, 'c12b_start_event', KAMOME_SCENE12B, { all: [C12B_ACT0], not: [C12B.start] });
  (sea.links = sea.links || []).push({ x: SEA_POS12A.float.x, y: SEA_POS12A.float.y, to: C12B_MAP.sea });
}

export function attachC12b(maps) {
  const built = [buildSea(), buildLight(), buildReef(), ...[1, 2, 3, 4, 5].map(buildShell), buildTown()];
  for (const m of built) {
    finish(m);
    maps[m.id] = m;
  }
  attachKamome(maps);
  // ルーラの 行き先（しおさいの 港に 着いた あと）
  SEA_PLACES[C12B_MAP.town] = { name: C12B_TOWN_NAME, map: C12B_MAP.town, x: TOWN_POS12B.arrive.x, y: TOWN_POS12B.arrive.y, rect: [4, 1, 26, 20], need: C12B.act2 };
  // お仕事いらい 47〜49（人魚の 岩場・灯台の 小島・しおさいの 港。maps/work-quests12.js）
  attachWorkQuests12(maps);
}
export { C12B_MAP, C12B_SHELL_MAP };
