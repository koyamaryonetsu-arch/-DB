// 第147回: 祭りの 食卓に、家族の 一品を ならべる（わが家の一品。印 c14d_dish が 立つまで 出ない）
//   addDishTable(m, spots) … spots: 食卓の マス [[x, y], …]（まん中から 外へ。家族は 12人まで）。i ばんめの マスに 家族の i ばんめの 一品（world/dish.js の familyDishes）
//   絵は sprite 'dish:<i>'（client/field.js の npcSprite → client/dish-field.js）。一品が ない マスは 見えない・しらべられない
import { npc } from './npc.js';

export const DISH_SHOW = { all: ['c14d_dish'] };
export function addDishTable(m, spots) {
  spots.forEach(([x, y], i) => {
    const n = npc(`dish_${i}`, 'わが家の一品', [x, y], `dish:${i}`, `dish_table_${i}`, { solid: false, show: DISH_SHOW });
    n.dish = i;
    n.noShadow = true;
    n.lift = 0.42;
    m.npcs.push(n);
  });
}
// まん中から 外へ
export const fromMiddle = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => { const c = Math.floor((x0 + x1) / 2); return [c + (i % 2 ? (i + 1) / 2 : -i / 2), y]; });
// はじめの 置き場: 谷の 村の 北の 長い 食卓（第4幕の 係が まつりの 村の 形に 合わせて かえて よい）
export const DISH_SPOTS = { c14a_town: fromMiddle(16, 27, 13) };
export function attachDishes(maps) { for (const [id, l] of Object.entries(DISH_SPOTS)) if (maps[id]) addDishTable(maps[id], l); }
