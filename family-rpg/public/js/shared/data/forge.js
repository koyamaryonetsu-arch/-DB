// ふしぎなかじ: 作る（レシピ）と きたえる（+1〜）の きまり
//
// 作る   … 素材 ＋ ゴールドで、店では 売っていない 装備を 作る。物語が すすむと 作れる 物が ふえる
// きたえる … 武器・よろい・たて・頭の 装備を +1 → +2 → … に する（アクセサリーは できない）
//            第35回: 店で 買える 装備（★1）は きたえられない（むかし きたえた +1〜 は そのまま 使える）
//            きたえられる 回数は 装備の ランクで きまる（items-forge.js の upgradeLimit。ランク1は +1、ランク7からは +5）
//            1回ごとに 攻撃力（守備力）が もとの 1わり（少なくても 1）上がる（items-forge.js の upgradedItem）
//            素材と ゴールドは 回数が すすむほど ふえる。+3 からは 星のかけらも いる
//            第32回: れん金がまで 同じ 武具を 2つ 合わせると、その 装備の きたえられる 回数が 1 ふえる（CAP_UP_MAX 回まで。c.alchemy.cap）
//            第117回 G1班: 錬金がまを なくした ので 新しくは ふやせない（前に ふやした 回数は のこす。capUp）
//            かくし要素: 生まれ変わる 武器（items-alchemy.js の REBIRTH）は 上限を こえて きたえられ、上限＋CAP_UP_MAX まで きたえて
//            もう1回 きたえると 別の 武器に 生まれ変わる（風来のシレンの ように）
//            第35回: 1だん目は れん金がまで「店の 武器＋素材」から 作る（items-alchemy.js の REBIRTH_START・data/alchemy.js）
// バランス: 作った 物・きたえた 物を 売っても、かかった ゴールドと 素材より 高くは ならない（テストで たしかめる）
// 第117回 G1班: 限界突破（★1〜★3）は 新しくは できない（今 ある ★の 品は その まま の 強さ）。
//            +3 と +5 まで 鍛えると 効果の わくが 1つずつ 開く（data/forge-fx.js）。錬金がまの レシピは「作る」へ（data/alchemy-move.js）
import { ITEMS, sellPrice } from './items.js';
import { UPGRADE_TYPES, upgradeId, upgradeLimit, addUpgradeItems, CAP_UP_MAX, LB_MAX, lbId } from './items-forge.js';
import { isShopGear } from './items-rare.js';
import { CH3_RECIPES } from './items-ch3.js';
import { REBIRTH } from './items-alchemy.js';
import { capUp } from './alchemy.js';
// 第65回 D1: ランク6〜10の レシピ（items-craft-r65.js）
import { FORGE_R65_OPEN, FORGE_R65_RECIPES } from './items-craft-r65.js';
// 第117回 G1班: 錬金がまの レシピを 鍛冶屋の「作る」へ（data/alchemy-move.js）
import { movedForgeRecipes } from './alchemy-move.js';
// 第157回: 合わせの品（第5部 第2章 第2幕・第3幕）
import { C16BC_RECIPES } from './items-c16bc.js';
import { C17C_RECIPES } from './items-c17c.js'; // 第159回: 第3章の 合わせの品
import { PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { C18A_RECIPES } from './items-c18a.js'; // 第6部の 合わせの品
import { C18B_RECIPES } from './items-c18b.js'; // 第6部の 合わせの品
import { C18C_RECIPES } from './items-c18c.js'; // 第6部の 合わせの品
import { C18D_RECIPES } from './items-c18d.js'; // 第6部の 合わせの品
import { C19A_RECIPES } from './items-c19a.js'; // 第6部 第2章の 合わせの品
import { C19B_RECIPES } from './items-c19b.js';
import { PART6_C18A_OPEN } from '../maps/c18a-flags.js';
import { PART6_C18B_OPEN } from '../maps/c18b-flags.js';
import { PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { PART6_C19A_OPEN } from '../maps/c19a-flags.js';
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../maps/c16c-flags.js';

// ほかの ファイルで あとから 足された 装備にも +1〜 を 作る（なんど よんでも おなじ）
addUpgradeItems(ITEMS);

// ランクごとに 作れるように なる 物語の しるし（店の 品ぞろえと おなじ ころ）
//   第65回 D1: ランク6 第3章クリア・7 水の都ドゥーナ・8 第4章クリア・9 影の城が うかぶ・10 千年前の 里（第7章の 品は レシピの open〈c7_karim〉）
export const RECIPE_OPEN = { 2: null, 3: 'c1_treant', 4: 'c2_port', 5: 'c2_clear', ...FORGE_R65_OPEN };

// レシピ（id … できる 装備 / gold … ゴールド / mats … [素材, 数]）
export const RECIPES = [
  // ランク2（ルミナの町に 着いたら）
  { id: 'fang_spear', gold: 180, mats: [['beast_fang', 4], ['iron_shard', 1]] },
  { id: 'wolf_claw', gold: 150, mats: [['beast_fang', 5]] },
  { id: 'jelly_robe', gold: 150, mats: [['jelly', 6], ['magic_powder', 2]] },
  { id: 'fang_charm', gold: 250, mats: [['beast_fang', 6], ['magic_powder', 1]] },
  // ランク3（森の主を 助けたあと）
  { id: 'flame_sword', gold: 650, mats: [['iron_shard', 5], ['magic_powder', 3]] },
  { id: 'feather_hat', gold: 320, mats: [['wind_feather', 4], ['beast_fang', 2]] },
  { id: 'shell_mail', gold: 520, mats: [['pretty_shell', 5], ['iron_shard', 2]] },
  { id: 'wind_brooch', gold: 450, mats: [['wind_feather', 4], ['magic_powder', 2]] },
  // ランク4（カモメ港に 着いたら）
  { id: 'thunder_staff', gold: 1000, mats: [['magic_powder', 6], ['silver_shard', 2]] },
  { id: 'dragon_shield', gold: 1100, mats: [['dragon_scale', 3], ['silver_shard', 2]] },
  { id: 'shell_necklace', gold: 800, mats: [['pretty_shell', 8], ['silver_shard', 1]] },
  // ランク5（第2章を クリアしたら）
  { id: 'storm_sword', gold: 3200, mats: [['silver_shard', 5], ['iron_shard', 8], ['wind_feather', 5]] },
  { id: 'dragon_mail', gold: 3600, mats: [['dragon_scale', 5], ['silver_shard', 4]] },
  // 第3章（カナトコの かじ屋 テツジイ。open の フラグで 作れるように なる）
  ...CH3_RECIPES,
  // 第65回 D1: ランク6〜10（第3章クリア 〜 第7章）
  ...FORGE_R65_RECIPES,
];
// 第117回 G1班: 錬金がまで 作って いた 物（道具・素材・★装備・生まれ変わりの 1だん目）。open … その 章に なったら。from … もとの 錬金の レシピ
RECIPES.push(...movedForgeRecipes(new Set(RECIPES.map((r) => r.id))));
// 両方の 幕が 開いて いる 時だけ（閉じて いる 間は「まだ 作れない 物」の 数にも 入れない）
if (PART5_C16B_OPEN && PART5_C16C_OPEN) RECIPES.push(...C16BC_RECIPES);
if (PART5_C17C_OPEN) RECIPES.push(...C17C_RECIPES);
if (PART6_C18A_OPEN) RECIPES.push(...C18A_RECIPES);
if (PART6_C18B_OPEN) RECIPES.push(...C18B_RECIPES);
if (PART6_C18C_OPEN) RECIPES.push(...C18C_RECIPES);
if (PART6_C18D_OPEN) RECIPES.push(...C18D_RECIPES);
if (PART6_C19A_OPEN) RECIPES.push(...C19A_RECIPES);
if (PART6_C19B_OPEN) RECIPES.push(...C19B_RECIPES);

export function recipeOf(id) {
  return RECIPES.find((r) => r.id === id) || null;
}

// その レシピが 作れる ころか（hasFlag: その 世界の フラグ）
export function recipeOpen(recipe, hasFlag = () => false) {
  // レシピごとの しるし（第3章の 星の鉄 など）
  if (Array.isArray(recipe?.open)) return recipe.open.every((f) => hasFlag(f)); // ぜんぶ そろったら（合わせの品）
  if (recipe?.open) return hasFlag(recipe.open);
  const flag = RECIPE_OPEN[ITEMS[recipe?.id]?.rank];
  if (flag === undefined) return false;
  return !flag || hasFlag(flag);
}

export function openRecipes(hasFlag = () => false) {
  return RECIPES.filter((r) => ITEMS[r.id] && recipeOpen(r, hasFlag));
}

// ───── きたえる ─────
// 1回ごとの ゴールド（もとの 値段の わりあい。+1・+2・+3・+4・+5 … +8）
const UP_GOLD = [0.25, 0.5, 0.8, 1.1, 1.5, 2.0, 2.6, 3.3];

// きたえる 回数を 見る 人（c を わたさない ときの 人。ブラウザでは 自分のキャラ〈client/ui/alchemy.js〉。サーバーでは いつも c を わたす）
let viewer = null;
export function setForgeViewer(fn) {
  viewer = typeof fn === 'function' ? fn : null;
}
const viewerChar = () => (viewer ? viewer() : null);

// きたえるのに 使う 素材（武器の 種類・よろいの 種類で きまる。upMat が あれば それ）
export function upgradeMat(it) {
  if (it.upMat) return it.upMat;
  switch (it.type) {
    case 'weapon': return { staff: 'magic_powder', whip: 'beast_fang', fan: 'wind_feather' }[it.cat] || 'iron_shard';
    case 'armor': return { heavy: 'iron_shard', robe: 'magic_powder' }[it.armorType] || 'beast_fang';
    case 'head': return it.helm ? 'iron_shard' : it.bonus?.mag > 0 ? 'magic_powder' : 'beast_fang';
    default: return 'iron_shard';
  }
}

// もとの 装備の ねうち（店の 値段。売っていない 物は 売り値から）
function worth(id) {
  const it = ITEMS[id];
  return Math.max(20 * (it.rank || 1), it.price > 0 ? it.price : Math.round(sellPrice(id) * 4 / 3));
}

// その 装備を 何回まで きたえられるか（ランクで きまる ＋ れん金で ふやした 回数。きたえられない 物は 0）
// c … 持ち主（れん金で ふやした 回数を 見る）。わたさない ときは viewer
export function maxPlus(id, c = viewerChar()) {
  const it = ITEMS[id];
  if (!it || !UPGRADE_TYPES.includes(it.type)) return 0;
  const lim = upgradeLimit(ITEMS[it.base || id] || it);
  // 店で 買える 装備（★1）は 0（れん金で ふやした 回数も きかない）
  return lim ? lim + capUp(c, it.base || id) : 0;
}
// 店で 買える 装備か（★1。きたえられない。第35回）
export function isShopForge(id) {
  const it = ITEMS[id];
  return !!it && UPGRADE_TYPES.includes(it.type) && isShopGear(ITEMS[it.base || id] || it);
}

// 生まれ変わる 武器か（{ to, gold, mats, at: この 回数で きたえると 生まれ変わる }。ちがう ときは null）
export function rebirthOf(id) {
  const base = ITEMS[id]?.base || id;
  const rb = REBIRTH[base];
  // 第88回: shop … 店の 品（★1）でも 生まれ変わる・at … 生まれ変わる 回数（items-r88-*.js）
  if (!rb || !ITEMS[base] || !ITEMS[rb.to] || (isShopGear(ITEMS[base]) && !rb.shop)) return null;
  return { ...rb, at: Number.isInteger(rb.at) ? rb.at : upgradeLimit(ITEMS[base]) + CAP_UP_MAX };
}

// ほんとうに きたえられる 回数（生まれ変わる 武器は 上限を こえて at まで）
export function forgeTop(id, c = viewerChar()) {
  const rb = rebirthOf(id);
  return Math.max(maxPlus(id, c), rb ? rb.at : 0);
}

// 第65回: 限界とっぱ（★1〜★3。items-forge.js の LB_MAX）
//   第117回 G1班: 新しくは できない（家族が 決めた）。今 ある ★の 品（+5★1 など）は その まま の 強さで 使える。限界の石は 売る 品
export const LIMIT_STONE = 'limit_stone';
export const LIMIT_BREAK_OPEN = false;
// 生まれ変わりの 武器（2だん目から）も 限界とっぱ しない（かくし要素の 道すじの まま）
//   第88回 G11班: lbOk … 生まれ変わりの 先が 前から ある 品（名工の逆ば刀）の ときは、今の まま 限界とっぱ できる
const REBORN_TO = new Set(Object.values(REBIRTH).filter((r) => !r.lbOk).map((r) => r.to));
export const lbOf = (id) => ITEMS[id]?.lb || 0;
// 次に きたえた ときの id（★は そのまま）
const nextId = (id, n) => lbId(ITEMS[id]?.base || id, n, lbOf(id));
// 限界とっぱ できるか（上限まで きたえて ある・★が LB_MAX より 少ない・生まれ変わる 武器では ない）
export function canLimitBreak(id, c = viewerChar()) {
  if (!LIMIT_BREAK_OPEN) return false;
  const it = ITEMS[id];
  if (!it || !UPGRADE_TYPES.includes(it.type) || rebirthOf(id) || REBORN_TO.has(it.base || id)) return false;
  const top = maxPlus(id, c);
  const plus = it.plus || 0;
  return top > 0 && plus >= top && lbOf(id) < LB_MAX && !!ITEMS[lbId(it.base || id, plus, lbOf(id) + 1)];
}

export function canUpgrade(id, c = viewerChar()) {
  const it = ITEMS[id];
  // 第88回 G2班: 生まれ変わる アクセ（オリハルコンの像 → 賢者の石）は かじ屋で 1回だけ きたえられる
  if (it?.type === 'acc' && rebirthOf(id)) return (it.plus || 0) === rebirthOf(id).at;
  if (!it || !UPGRADE_TYPES.includes(it.type)) return false;
  const plus = it.plus || 0;
  const rb = rebirthOf(id);
  if (rb && plus === rb.at) return true;
  if (plus < forgeTop(id, c) && ITEMS[nextId(id, plus + 1)]) return true;
  return canLimitBreak(id, c);
}

// id を 1回 きたえる ための もの（きたえられない ときは null）
//  { from, to, base, n: きたえたあとの 回数, gold, mats: [[素材, 数], ...], over?: 上限を こえている, reborn?: 生まれ変わる }
export function upgradeCost(id, c = viewerChar()) {
  if (!canUpgrade(id, c)) return null;
  const it = ITEMS[id];
  const base = it.base || id;
  const b = ITEMS[base];
  const n = (it.plus || 0) + 1;
  const rb = rebirthOf(id);
  // 第88回: keep … きたえた 回数を うけつぐ・need … 生まれ変わる 条件（shared/gear-r88.js の rebirthNeedLack。world/forge.js が たしかめる）
  if (rb && n === rb.at + 1) return { from: id, to: rb.keep && ITEMS[upgradeId(rb.to, rb.at)] ? upgradeId(rb.to, rb.at) : rb.to, base, n, gold: rb.gold, mats: rb.mats.map(([m, k]) => [m, k]), over: true, reborn: true, ...(rb.need ? { need: rb.need } : {}) };
  const rank = b.rank || 1;
  // 第65回: 上限まで きたえて ある → 限界とっぱ（限界の石・星のかけら。★が ふえるほど 多く）
  if (!(n - 1 < forgeTop(id, c) && ITEMS[nextId(id, n)])) {
    const k = lbOf(id) + 1;
    const p = n - 1;
    const gold = Math.max(3000 * k, 10 * (p + k) * rank, Math.round((worth(base) * (UP_GOLD[Math.min(UP_GOLD.length, p) - 1] + 0.5 * k)) / 10) * 10);
    return { from: id, to: lbId(base, n - 1, k), base, n: n - 1, lb: k, gold, mats: [[LIMIT_STONE, k], ['star_shard', 2 + k]], limit: true };
  }
  const gold = Math.max(10 * n * rank, Math.round((worth(base) * UP_GOLD[n - 1]) / 10) * 10);
  const mats = [[upgradeMat(b), n + Math.floor((rank - 1) / 2)]];
  if (rank >= 4) mats.push(['silver_shard', n]);
  // +3 からは 星のかけら（回数が すすむほど・ランクが 高いほど 多く）
  if (n >= 3) mats.push(['star_shard', n - 2 + (rank >= 4 ? 1 : 0)]);
  const out = { from: id, to: nextId(id, n), base, n, gold, mats };
  if (n > maxPlus(id, c)) out.over = true;
  return out;
}

// 素材と ゴールドが たりるか（ふくろの 中だけ。預かり所の 物は 使えない）
export function lackOf(c, cost) {
  const have = (id) => (c?.items || []).find((e) => e.id === id)?.n || 0;
  const mats = (cost?.mats || []).filter(([id, n]) => have(id) < n).map(([id, n]) => ({ id, need: n, have: have(id) }));
  return { gold: Math.max(0, (cost?.gold || 0) - (c?.gold || 0)), mats, ok: !mats.length && (c?.gold || 0) >= (cost?.gold || 0) };
}
