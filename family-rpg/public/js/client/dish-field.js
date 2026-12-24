// 第147回: 祭りの 食卓に ならぶ 家族の 一品（わが家の一品）を フィールドに 出す
//   setDishes(chars) … 家族の 一覧（サーバーの 'chars'）から / dishAt(i) … i ばんめの 一品 / dishSprite(i) … 食卓に 置く 小さい 絵（2D・2.5D 共通の 形: canvas.res）
import { dishKey } from '../shared/data/dishes.js';
import { dishCanvas } from './render/dish-art.js';

const RES = 6, DOTS = 24; // 1マス = 16ドット（1マス半）
let list = [];
export const setDishes = (chars) => { list = (chars || []).filter((c) => c.dish).map((c) => ({ id: c.id, name: c.name, dish: c.dish })); };
export const dishAt = (i) => list[i] || null;
export const allDishes = () => list;
// 見える 席か。me … 自分の キャラ（まだ 一品が ない 時は、つぎの 席に 空の お皿）
export const dishSeat = (i, me) => !!list[i] || (i === list.length && !!me && !me.dish);
function emptyPlate() {
  const c = document.createElement('canvas');
  c.width = c.height = DOTS * RES;
  c.res = RES;
  const x = c.getContext('2d'), E = (y, rx, ry, col) => { x.fillStyle = col; x.beginPath(); x.ellipse(72, y, rx, ry, 0, 0, 7); x.fill(); };
  E(116, 52, 19, '#7a5a40'); E(113, 51, 18, '#d8dfee'); E(110, 50, 17, '#ffffff'); E(110, 36, 11, '#e6ebf6');
  return c;
}
let plate = null;

const made = new Map();
export function dishSprite(i) { const e = list[i]; return e ? dishSpriteOf(dishKey(e.dish)) : (plate ??= emptyPlate()); }
// k … data/dishes.js の dishKey（'rice.onigiri.shio.flag'）
export function dishSpriteOf(k) {
  let c = made.get(k);
  if (!c) {
    c = document.createElement('canvas');
    c.width = c.height = DOTS * RES;
    c.res = RES;
    const x = c.getContext('2d'), q = k.split('.');
    x.imageSmoothingQuality = 'high';
    x.drawImage(dishCanvas({ k: q[0], f: q[1], t: q[2], d: q.slice(3) }, 96), 0, 0, c.width, c.height);
    if (made.size > 40) made.clear();
    made.set(k, c);
  }
  return c;
}
