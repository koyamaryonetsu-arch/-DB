// 第117回 G1班: ガチャ・まぼろしの 回ろうで これから 手に 入る 品は、強さを 店の 装備 くらい まで（家族が 決めた。docs/plan-r117-now.md の「G の 決まり」4）
//
//   ・今 持って いる 品は その まま（セーブに ある もとの id は もとの 強さ）。新しく 引いた・もらった 品だけ 新しい id（＝ 写しの 品）に する
//   ・写しの 品の id … 「もとの id_k ランク」（例 r88_ln_sword_k6）。ランクは その 時の 店の いちばん よい 品の ランク（shopRankNow）を
//     COPY_RANKS で まるめた 物（もとの 品の ランクより 上には しない）。だから 写しの 数は 1つの 品に 2〜5こ
//   ・のこす 物: 名前・見た目（look）・格（grade）・作品の 名前（copyWork）・図鑑（もとの 品を 持って いる と 数える。gear-r88.js の ownedIds）
//   ・強さ: 攻撃力・守備力は その ランクの 店の 品（data/items.js の EQUIP_RANKS の 剣・服 × 武器の 種類）まで。
//           ボーナス（力・素早さ など）は 同じ わりあいで 小さく。戦いの 強さに なる 物（作品の 力 fx・使う use・とどく reach・玉 orb・
//           たいせい resist・会心 crit・そろい set・ほかの 戦いの しかけ）は つけない。鍛えられない（noForge）・わくも ない
//   ・ちょっと 楽しい 物（見た目・武器の 光〈client/render/weaponfx.js は look で きまる〉）は もとの まま
//   ・ガチャの 中み・とびらの 数・ライバルの「もう 持って いる」は もとの id で 数える（orig）
import { ITEMS, EQUIP_RANKS } from './items.js?v=9d84e321cc0a';
import { storyShopRank, equipRankOfShop } from './shop-rank.js?v=9d84e321cc0a';

// 写しの ランク（この 中から えらぶ）
export const COPY_RANKS = [2, 4, 6, 8, 10];
export const COPY_TAG = '_k';
export const copyId = (orig, r) => `${orig}${COPY_TAG}${r}`;
export const isCopy = (id) => !!ITEMS[id]?.orig;
export const origOf = (id) => ITEMS[id]?.orig || ITEMS[id]?.base || id;

const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const SELL = [0, 60, 150, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
// 第120回 Z班: 店の ランク 11〜17（第3部・第4部）が 来ても 装備の ランク 10 の 強さ（data/shop-rank.js の equipRankOfShop）
const sword = (r) => EQUIP_RANKS[equipRankOfShop(r) - 1]?.sword || 0;
const cloth = (r) => EQUIP_RANKS[equipRankOfShop(r) - 1]?.cloth || 0;
// 写しに のこす 戦いで ない 物
//   作品（work）・形（shape）は 写しに 持たせない（作品の 品の 数え方・ガチャの 中み・形がえ は もとの 品だけ。作品の 名前は copyWork）
const KEEP_KEYS = ['name', 'type', 'cat', 'armorType', 'helm', 'look', 'grade'];

// その 人の 今の 店の いちばん よい 品の ランク（data/forge.js の RECIPE_OPEN ＝ 店の 品ぞろえと 同じ ころの しるし）
//   第120回 Z班: 第3部・第4部の 店の ランク（14〜17）も 返す（data/shop-rank.js の storyShopRank）。写しの ランクは 下で 10 に まるめる
export function shopRankNow(c) {
  return storyShopRank(c);
}
// 写しの ランク（もとの 品の ランクより 上に しない。店の ランク 11〜 は 装備の ランク 10）
export function copyRankFor(c, orig) {
  const top = Math.min(equipRankOfShop(shopRankNow(c)), ITEMS[orig]?.rank || 10);
  let r = COPY_RANKS[0];
  for (const x of COPY_RANKS) if (x <= top) r = x;
  return r;
}

// 写しの 品を 1つ 作る（もとの 品の データから）
export function makeCopyItem(orig, r0) {
  const o = ITEMS[orig];
  const r = equipRankOfShop(r0); // 第120回 Z班: 店の ランク 11〜 を わたされても 装備の ランク（〜10）
  const it = { src: 'r88', orig, noForge: true, gacha: false, rank: r, rarity: o.rarity, price: 0 };
  for (const k of KEEP_KEYS) if (o[k] !== undefined) it[k] = o[k];
  if (o.work) it.copyWork = o.work;
  const k = Math.min(1, sword(r) / Math.max(1, sword(o.rank || 10)));
  if (o.type === 'weapon') it.atk = Math.min(o.atk || 0, Math.round(sword(r) * (CAT_K[o.cat] ?? 1)));
  else if (o.type === 'armor') it.def = Math.min(o.def || 0, Math.round(cloth(r) * (ARMOR_K[o.armorType] ?? 1)));
  else if (o.type === 'shield') it.def = Math.min(o.def || 0, Math.round(cloth(r)));
  else if (o.type === 'head') it.def = Math.min(o.def || 0, Math.round(cloth(r) * (o.helm ? 0.6 : 0.4)));
  if (o.bonus) {
    const b = {};
    for (const [key, v] of Object.entries(o.bonus)) {
      const nv = v > 0 ? Math.max(1, Math.round(v * k)) : v;
      if (nv) b[key] = nv;
    }
    if (Object.keys(b).length) it.bonus = b;
  }
  it.sell = Math.round(SELL[r] * 0.5 / 10) * 10;
  it.desc = `${o.desc || ''}\n（見た目と名前の品。強さは店の品くらいで、特別な効果はない）`;
  return it;
}

// 写しを まとめて 作る（ids … もとの 品。なんど よんでも 同じ）。作った 数
export function addCopyItems(ids) {
  let n = 0;
  for (const orig of ids) {
    const o = ITEMS[orig];
    if (!o || o.base || o.orig) continue;
    for (const r of COPY_RANKS) {
      if (r > (o.rank || 10)) continue;
      const id = copyId(orig, r);
      if (ITEMS[id]) continue;
      ITEMS[id] = makeCopyItem(orig, r);
      n++;
    }
  }
  return n;
}

// これから わたす 品の id（写しが あれば 写し。ない 時は もとの 品）
export function copyIdFor(c, orig) {
  const id = copyId(orig, copyRankFor(c, orig));
  return ITEMS[id] ? id : orig;
}
