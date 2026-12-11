// 第117回 G1班: 錬金がまを なくす（家族が 決めた。docs/plan-r117-now.md の「G の 決まり」2）
//   錬金がまで 作って いた 物（data/alchemy.js の RECIPES）を、次の どれかに うつす。わけは docs/plan-r117-now.md の「G1班の 実装メモ」
//     shop  … 道具屋で 買える（SHOP_ADD の 店に ならべる。data/shops.js が よぶ）
//     forge … 鍛冶屋の「作る」で 作れる（材料は 錬金の 時と 同じ ＋ ゴールド。data/forge.js の RECIPES に まぜる）
//     cut   … けずる（ほかで 手に入る・鍛冶屋の レシピと かぶる・材料が もう 手に入らない）
//   ・同じ 物が できる レシピが いくつか ある 時は、鍛冶屋に うつすのは 1つ だけ（いちばん 早い 章の 物）
//   ・作れる ように なる ころ … 錬金の 章（tier）と 同じ。第1章・第2章の 物は 前に 錬金がまを もらえた ころ（カモメ港）
import { ITEMS, sellPrice } from './items.js?v=101ae38dcea4';
import { RECIPES as ALCH_RECIPES, TIER_FLAG, POT_FLAG, MERGE_RECIPE } from './alchemy.js?v=101ae38dcea4';

// 道具屋で 買える 物（値段 … 売り値より 高く。items-alchemy.js の price にも 同じ 数）と ならべる 店
export const SHOP_ITEMS = { jou_herb: 40, toku_herb: 90, panacea: 150 };
const EARLY = ['port_item', 'kanatoko_item', 'yunoha_item', 'safara_item', 'duna_item', 'hanono_item', 'hoshiyomi_item', 'hanono9_item', 'past_item'];
export const SHOP_ADD = Object.fromEntries(EARLY.map((sid) => [sid, ['jou_herb', ...(sid === 'port_item' ? [] : ['toku_herb']), 'panacea']]));

// けずる レシピ（わけ）
export const CUT = {
  // ほかで 手に入る（店・魔物・宝箱）
  r_moonherb: 'shop', r_holy_water: 'shop', r_magic_water: 'drop', r_return_wing: 'shop', r_smoke_ball: 'shop',
  r_elf_drink: 'drop', r_life_seed: 'drop', r_wise_seed: 'drop',
  // 同じ 物の レシピが 鍛冶屋に ある・先に うつした
  r_fang_spear: 'dup', r_feather_hat: 'dup', r_shell_mail: 'dup', r_wind_brooch: 'dup', r_flame_axe: 'dup', r_frost_robe: 'dup',
  r_root_seed: 'dup', r_past_sand_seed: 'dup',
  // 材料（物語の 宝箱の 装備）が もう 手に入らない
  r_earth_light_sword: 'noMat', r_earth_moon_mail: 'noMat', r_castle_dawn_sword: 'noMat', r_castle_ember_mail: 'noMat',
  r_castle_pearl_crown: 'noMat', r_past_sand_sword: 'noMat', r_past_gear_mail: 'noMat',
};
export const CUT_WHY = { shop: '店で買える', drop: '魔物・宝箱で手に入る', dup: '同じ物のレシピがある', noMat: '材料がもう手に入らない' };

// 作れる ように なる しるし（null … はじめから）
export const moveOpen = (tier) => (tier <= 2 ? POT_FLAG : TIER_FLAG[tier] || POT_FLAG);
// ゴールド（売り値 くらい。10 ゴールドで まるめる。作って 売っても もうからない）
export const moveGold = (out) => Math.max(10, Math.ceil(sellPrice(out) / 10) * 10);

// 錬金の レシピ → どこへ（'shop' | 'forge' | 'cut'）
export function moveOf(recipe) {
  if (!recipe || recipe.id === MERGE_RECIPE) return 'cut';
  if (CUT[recipe.id]) return 'cut';
  if (SHOP_ITEMS[recipe.out] !== undefined) return 'shop';
  return 'forge';
}

// 鍛冶屋の「作る」に まぜる レシピ（{ id: できる 物, gold, mats: [[材料, 数]], open, from: 錬金の レシピ }）
export function movedForgeRecipes(skip = new Set()) {
  const out = [];
  const seen = new Set(skip);
  for (const r of ALCH_RECIPES) {
    if (moveOf(r) !== 'forge' || seen.has(r.out) || !ITEMS[r.out]) continue;
    seen.add(r.out);
    const mats = new Map();
    for (const id of r.ins) mats.set(id, (mats.get(id) || 0) + 1);
    out.push({ id: r.out, gold: moveGold(r.out), mats: [...mats], open: moveOpen(r.tier), from: r.id });
  }
  return out;
}

// 道具屋に ならべる（shops … SHOPS）
export function addMovedShops(shops) {
  for (const [sid, list] of Object.entries(SHOP_ADD)) {
    const sh = shops?.[sid];
    // 品ぞろえの 足し（more。もとの items の 配列は かえない。show {} ＝ いつも）
    if (!sh || (sh.more || []).some((m) => m.r117)) continue;
    sh.more = [...(sh.more || []), { show: {}, items: list.filter((id) => ITEMS[id]), r117: true }];
  }
}
