// 第144回: 装備を ならべる じゅん（装備・見た目装備・闘技場の 貸し出しで おなじ きまり）
//   got … 入手順（新しい 物が 上。shared/got-order.js）/ power … 強さ順（shared/equip-plan.js の gearScore）/ rare … レア度順（高い 物が 上）/
//   type … 種類順（剣・短剣・オノ… の じゅん。同じ 種類は レア度の 高い 物から）/ kana … あいうえお順
//   どれも、もう一度 選ぶと 逆（rev）
import { ITEMS, WEAPON_CAT_NAMES, itemKana } from './data/items.js';
import { rarityOf, starsOf } from './data/rare-loot.js';

export const SORT_NAMES = { got: '入手順', power: '強さ順', rare: 'レア度順', type: '種類順', kana: 'あいうえお順' };
export const LOOK_SORTS = ['got', 'rare', 'type', 'kana'];
const CATS = Object.keys(WEAPON_CAT_NAMES);
const ARMORS = ['cloth', 'gi', 'robe', 'heavy'];
const catRank = (id) => {
  const it = ITEMS[id];
  const i = it?.type === 'weapon' ? CATS.indexOf(it.cat) : ARMORS.indexOf(it?.armorType);
  return i < 0 ? 99 : i;
};
const rare = (a, b) => rarityOf(b) - rarityOf(a) || starsOf(b) - starsOf(a) || (ITEMS[b]?.rank || 0) - (ITEMS[a]?.rank || 0);
const kana = (a, b) => itemKana(a).localeCompare(itemKana(b), 'ja');

// list を ならべる（もとは かえない）。of … 行 → 品の id、rank … id → 新しさ（gotRank）、score … 行 → 強さ
export function sortGearList(list, mode, { of = (x) => x, rank = () => 0, score = () => 0, rev = false } = {}) {
  const f = {
    got: (a, b) => rank(of(b)) - rank(of(a)),
    power: (a, b) => score(b) - score(a),
    rare: (a, b) => rare(of(a), of(b)) || kana(of(a), of(b)),
    type: (a, b) => catRank(of(a)) - catRank(of(b)) || rare(of(a), of(b)) || kana(of(a), of(b)),
    kana: (a, b) => kana(of(a), of(b)),
  }[mode] || (() => 0);
  return [...list].sort((a, b) => (rev ? -f(a, b) : f(a, b)));
}
