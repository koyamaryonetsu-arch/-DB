// 第117回 G1班: メインストーリーの 宝箱から 装備を 出さない（家族が 決めた。docs/plan-r117-now.md の「G の 決まり」1）
//
//   ・物語の マップ（MAPS。宝の地図の 洞窟〈tm_〉・ひみつのダンジョン〈sd_〉は 入らない）の 宝箱で、中みが 装備
//     （武器・よろい・たて・頭・アクセ）の 物を、お金・素材・たね・小さな メダル に かえる（maps/index.js の buildMaps が よぶ）
//   ・量は その 場所の レベルに 合わせる。もとの 装備の ランク（その 場所の 店の ころ）と 売り値 から 決める（swapOf）
//   ・どれに なるかは 宝箱の id で 決まる（いつも 同じ。ランダム では ない。chestRoll）
//       お金 4わり・素材 3わり・たね 2わり・小さな メダル 1わり（フィールドの マップ〈大陸・海〉は メダルの 宝箱を おかない きまり ＝ たね）
//   ・かえない 宝箱（KEEP・keepWhy）
//       物語で 大事な 装備 1本 … 時計塔の てっぺんの 宝箱（第6章 クリアの ★5の 武器を 1つ えらぶ。だいほんで 開ける。物語の 文の 中の 宝箱）
//       集める 品 … 七つの玉・ドラゴンボール（形は アクセ だが、竜神の ほこら・神龍で 引きかえる 品。装備と して 出す 物では ない）
//       だいほんで 開ける 宝箱（chest.script）・小さな メダルの 宝箱（chest.medal）・装備で ない 中み は もともと そのまま
//   ・前の セーブで もう 開けた 宝箱は そのまま（c.chests に 開けた しるしが ある。中みは 2回 もらえない）
//   ・もとの 中みは chest.was に のこす（テスト・docs 用。遊ぶ 人には 見えない）
//   ・フィールドに ときどき 出る 宝箱（data/fieldchests.js の LOOT）の 装備も 同じ 考えで 素材に した（あちらの ファイルで）
import { ITEMS, sellPrice } from './items.js?v=108367d4f24c';
import { ORB_PLACES } from './gacha-r88.js?v=108367d4f24c';
import { DB_PLACES } from './shenron-r88.js?v=108367d4f24c';

export const GEAR_TYPES = ['weapon', 'armor', 'shield', 'head', 'acc'];

// かえない 宝箱（宝箱の id → わけ）。物語で 大事な 装備は 1本 だけ
export const KEEP = {
  k6_top: '物語で大事な装備（時計塔のてっぺんの宝箱。第6章クリアの★5の武器を1つえらぶ。物語の文の中にある宝箱）',
};
// 集める 品（装備の 形を して いるが 引きかえる ための 品）
export const COLLECT_ITEMS = new Set([...ORB_PLACES.map((p) => p.item), ...DB_PLACES.map((p) => p.item)]);

// その 宝箱を かえない わけ（かえる 物は null）
export function keepWhy(chest) {
  if (!chest) return 'none';
  if (KEEP[chest.id]) return KEEP[chest.id];
  if (chest.script) return 'script';
  if (chest.medal || chest.gold) return 'notGear';
  const it = ITEMS[chest.item];
  if (!it || !GEAR_TYPES.includes(it.type)) return 'notGear';
  if (COLLECT_ITEMS.has(chest.item)) return 'collect';
  return null;
}

// 宝箱の id から 0〜1（いつも 同じ）
export function chestRoll(id, salt = 0) {
  let h = 2166136261 ^ salt;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

// ランクごとの 素材（[素材, 数]）。その ランクの 装備を 鍛える ころに 使う 物
export const MAT_BY_RANK = [
  null,
  [['iron_shard', 3], ['beast_fang', 3], ['magic_powder', 3], ['wind_feather', 3]],
  [['iron_shard', 3], ['beast_fang', 3], ['magic_powder', 3], ['wind_feather', 3]],
  [['silver_shard', 2], ['iron_shard', 5], ['magic_powder', 4], ['pretty_shell', 4]],
  [['silver_shard', 2], ['iron_shard', 5], ['magic_powder', 4], ['pretty_shell', 4]],
  [['silver_shard', 4], ['star_shard', 2], ['dragon_scale', 2]],
  [['silver_shard', 4], ['star_shard', 2], ['dragon_scale', 2]],
  [['silver_shard', 4], ['star_shard', 2], ['dragon_scale', 2]],
  [['star_shard', 3], ['silver_shard', 6]],
  [['star_shard', 3], ['silver_shard', 6]],
  [['star_shard', 4], ['silver_shard', 8]],
];
export const SEEDS = ['seed_str', 'seed_def', 'seed_agi', 'seed_mag', 'seed_hp'];
// お金 … もとの 装備の 売り値 × これ（ランク5 からは 100、それより 下は 10 ゴールドで まるめる）
export const GOLD_K = 1.5;
export const SWAP_GOLD_MIN = 50;
// 小さな メダルの 場所の id（c.medalSpots に のこる）
export const swapMedalId = (chestId) => `g1_${chestId}`;

// かえた 中み（{ gold } | { item, n } | { medal: true }）。かえない 宝箱は null。field … フィールドの マップ（メダルは おかない）
export function swapOf(chest, { field = false } = {}) {
  if (keepWhy(chest)) return null;
  const it = ITEMS[chest.item];
  const rank = Math.max(1, Math.min(10, it.rank || 1));
  const r = chestRoll(chest.id);
  if (r < 0.4) {
    const raw = sellPrice(chest.item) * GOLD_K;
    const step = rank >= 5 ? 100 : 10;
    return { gold: Math.max(SWAP_GOLD_MIN, Math.round(raw / step) * step) };
  }
  if (r < 0.7) {
    const list = MAT_BY_RANK[rank];
    const [item, n] = list[Math.floor(chestRoll(chest.id, 1) * list.length) % list.length];
    return { item, n };
  }
  if (r < 0.9 || field) return { item: SEEDS[Math.floor(chestRoll(chest.id, 2) * SEEDS.length) % SEEDS.length], n: rank >= 8 ? 2 : 1 };
  return { medal: true };
}

// マップの 宝箱を かえる（maps … { id: map }。medalSpots … maps/casino.js の MEDAL_SPOT_BY_ID）。かえた 数を かえす
export function swapStoryChests(maps, medalSpots = null) {
  let n = 0;
  for (const [mapId, m] of Object.entries(maps)) {
    // データの 表の 配列を そのまま 使う マップ（迷宮 など）も あるので、配列も 写す
    if (Array.isArray(m.chests) && m.chests.some((x) => !keepWhy(x))) m.chests = m.chests.slice();
    (m.chests || []).forEach((ch0, i) => {
      const sw = swapOf(ch0, { field: m.kind === 'field' });
      if (!sw) return;
      // データの 表（LAB_CHESTS など）は かえない ように 写しを 作って おきかえる
      const ch = { ...ch0 };
      m.chests[i] = ch;
      ch.was = ch.item;
      delete ch.n;
      if (sw.gold) {
        delete ch.item;
        ch.gold = sw.gold;
      } else if (sw.medal) {
        ch.item = 'small_medal';
        ch.medal = swapMedalId(ch.id);
        if (medalSpots && !medalSpots[ch.medal]) medalSpots[ch.medal] = { id: ch.medal, map: mapId, x: ch.x, y: ch.y, how: 'chest' };
      } else {
        ch.item = sw.item;
        if (sw.n > 1) ch.n = sw.n;
      }
      n++;
    });
  }
  return n;
}
