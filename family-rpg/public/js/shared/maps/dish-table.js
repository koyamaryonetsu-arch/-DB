// 第147回: 祭りの 食卓に、家族の 一品を ならべる（わが家の一品。印 c14d_dish が 立つまで 出ない）
//   addDishTable(m, spots) … spots: 食卓の マス [[x, y], …]（まん中から 外へ。家族は 12人まで）。i ばんめの マスに 家族の i ばんめの 一品（world/dish.js の familyDishes）
//   絵は sprite 'dish:<i>'（client/field.js の npcSprite → client/dish-field.js）。
//   一品が ない 席は 見えない。まだ 自分の 一品が ない 人にだけ、つぎの 席に 空の お皿が 見える（しらべると 作れる）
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
// 1つおきに まん中から 外へ（絵が 1マス半と 大きい ので）。7人め からは 間の 席
export const seatsOf = (x0, x1, y) => {
  const c = Math.floor((x0 + x1) / 2), l = Array.from({ length: x1 - x0 + 1 }, (_, i) => x0 + i).sort((a, b) => (Math.abs(a - c) % 2) - (Math.abs(b - c) % 2) || Math.abs(a - c) - Math.abs(b - c) || a - b);
  return l.map((x) => [x, y]);
};
// はじめの 置き場: 谷の 村の 北の 長い 食卓（第4幕の 係が まつりの 村の 形に 合わせて かえて よい）
export const DISH_SPOTS = { c14a_town: seatsOf(16, 27, 13) };
export function attachDishes(maps) { for (const [id, l] of Object.entries(DISH_SPOTS)) if (maps[id]) addDishTable(maps[id], l); }
