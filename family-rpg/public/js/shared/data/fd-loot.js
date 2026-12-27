// 家族ダンジョンの 宝箱の 品（1人ずつ 別の くじ。お金・★ごとの 初めての 品は data/family-dungeon.js・world/family-dungeon.js の まま）
//   ・ふだん（何回でも）… 品の 表から 1しゅるい。小さな 当たりで、ガチャガチャの 品か 魔物の 卵
//   ・今日の 大きい ごほうび（1日 1回）… 前からの 種と 見た目装備に、くじを 1つ 足す（ガチャガチャの 品・卵・ほかの 種。はずれなし）
//   表の 品は、物語の はじめの ほうの 店・魔物で 手に 入る 物だけ（先の 物語の 名前を 出さない）。種は ふだんの 表に 入れない（何回でも 遊べる ので）
import { ITEMS, sellPrice } from './items.js';
import { storyShopRank } from './shop-rank.js';
import { tmLvCap, THEME_KEYS } from './treasure.js';

export { THEME_KEYS };
export const FD_GOODS = [
  'moonherb', 'holy_water', 'return_wing', 'smoke_ball', 'jou_herb', 'guide_thread', 'lure_flute', 'toku_herb', 'friend_powder', 'magic_water', 'panacea', 'moon_drop', 'dawn_bell', 'dusk_bell', 'elf_drink',
  'iron_shard', 'magic_powder', 'wind_feather', 'pretty_shell', 'silver_shard', 'ice_crystal', 'flame_stone', 'dragon_scale',
];
export const FD_SEEDS = ['seed_mp', 'seed_str', 'seed_def', 'seed_agi', 'seed_mag'];
// 小さな 当たり（★1〜★5。ガチャガチャの 品・卵 それぞれの わりあい）。短い 遊びは part を かける
export const FD_LUCK = [0.03, 0.045, 0.06, 0.08, 0.1];
export const luckOf = (star, part = 1) => FD_LUCK[Math.max(0, Math.min(FD_LUCK.length, Number(star) || 1) - 1)] * Math.min(1, part);
// 今日の 大きい ごほうびの くじ
export const FD_BIG = [{ k: 'gacha', w: 45 }, { k: 'egg', w: 35 }, { k: 'seed', w: 20 }];

// 値打ち: 店の ねだん。店に ない 物は 売る ねだん ÷ 0.75（売る ねだんは ふつう 店の 4分の3）
export const worthOf = (id) => ITEMS[id]?.price || Math.round((sellPrice(id) * 4) / 3);
// 1回分が budget に 近く なる 数に した 表（lo … budget まで・hi … budget より 上）。hiP … hi を 引く わりあい（平均が ちょうど budget に なる）
const tables = new Map();
export function goodsFor(budget) {
  if (tables.has(budget)) return tables.get(budget);
  const all = FD_GOODS.map((id) => { const u = worthOf(id), n = Math.max(1, Math.min(6, Math.round(budget / u))); return { id, n, v: u * n }; }).filter((e) => e.v >= budget * 0.7 && e.v <= budget * 1.35);
  const lo = all.filter((e) => e.v <= budget), hi = all.filter((e) => e.v > budget), avg = (l) => l.reduce((a, e) => a + e.v, 0) / l.length;
  const t = { lo, hi, hiP: hi.length ? (budget - avg(lo)) / (avg(hi) - avg(lo)) : 0 };
  tables.set(budget, t);
  return t;
}
// 卵の レベル（かえる 魔物を きめる 数）: その 人の 今の レベル。ただし、物語で まだ 会って いない 魔物が 生まれない ように 進み具合の 上限まで
export function eggLvOf(c) {
  const r = storyShopRank(c), top = r < 8 ? 10 : r < 10 ? 20 : c?.flags?.c8_solitus ? tmLvCap(c) : 40;
  return Math.max(1, Math.min(top, Math.floor(Number(c?.level) || 1)));
}
