// 第147回: 祭りの 食卓に ならぶ 家族の 一品（わが家の一品）を フィールドに 出す
//   setDishes(chars) … 家族の 一覧（サーバーの 'chars'）から / dishAt(i) … i ばんめの 一品 / dishSprite(i) … 食卓に 置く 小さい 絵（2D・2.5D 共通の 形: canvas.res）
import { dishKey } from '../shared/data/dishes.js';
import { dishCanvas } from './render/dish-art.js';

const RES = 6, DOTS = 15; // 1マス = 16ドット
let list = [];
export const setDishes = (chars) => { list = (chars || []).filter((c) => c.dish).map((c) => ({ id: c.id, name: c.name, dish: c.dish })); };
export const dishAt = (i) => list[i] || null;
export const allDishes = () => list;

const made = new Map();
export function dishSprite(i) {
  const e = list[i];
  if (!e) return null;
  const k = dishKey(e.dish);
  let c = made.get(k);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = DOTS * RES;
    c.res = RES;
    const x = c.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(dishCanvas(e.dish, (DOTS * RES) / 2), 0, 0, c.width, c.height);
    if (made.size > 40) made.clear();
    made.set(k, c);
  }
  return c;
}
