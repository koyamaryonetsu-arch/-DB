// 第6部 第1章 第2幕の 地図の 形（土地の 係）。いまは 下じき: 四角い 部屋と 出入り口だけ ※ ネタバレ注意
//   *_POS18B の 名前（arrive・north・south・back…）は 台本が 使うので、形を かえても のこす
//   #: かべ  g: 地面（文字の 表は c18b.js の LEG）
const room = (w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x && y && x < w - 1 && y < h - 1 ? 'g' : '#')).join(''));
const pos = (w, h, o = {}) => ({ arrive: { x: w >> 1, y: h - 4 }, south: { x: w >> 1, y: h - 2 }, north: { x: w >> 1, y: 1 }, back: { x: w >> 1, y: 3 }, ...o });
export const ROPE_ROWS18B = [1, 2, 3].map(() => room(44, 40)), ROPE_POS18B = [1, 2, 3].map(() => pos(44, 40));
export const KUGA_ROWS18B = room(30, 24), KUGA_POS18B = pos(30, 24, { door7: { x: 3, y: 3 }, door7Back: { x: 3, y: 5 } }); // north … びんの 山への 裏の 戸・door7 … 小さな 木の ドア（浜の ドアだけの 原へ）
export const BOTTLE_ROWS18B = [1, 2, 3].map(() => room(44, 44)), BOTTLE_POS18B = [1, 2, 3].map(() => pos(44, 44));
export const SHELF_ROWS18B = room(24, 18), SHELF_POS18B = pos(24, 18);
// 第1幕の 地図との つなぎ目（かりの 所。土地の 係が 決め直して よい）: 頂上の 裏の 下り口
export const TOP_GATE18B = { x: 10, y: 21 }, TOP_BACK18B = { x: 13, y: 21 };
