// 第6部 第1章 第1幕の 地図の 形（土地の 係）。いまは 下じき: 四角い 部屋と 出入り口だけ ※ ネタバレ注意
//   *_POS18A の 名前（arrive・north・south・stand…）は 台本が 使うので、形を かえても のこす
//   #: かべ  g: 地面（文字の 表は c18a.js の LEG）
const room = (w, h) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x && y && x < w - 1 && y < h - 1 ? 'g' : '#')).join(''));
const pos = (w, h, o = {}) => ({ arrive: { x: w >> 1, y: h - 4 }, south: { x: w >> 1, y: h - 2 }, north: { x: w >> 1, y: 1 }, back: { x: w >> 1, y: 3 }, ...o });
export const DRIFT_ROWS18A = room(60, 60), DRIFT_POS18A = pos(60, 60);
export const WRECK_ROWS18A = [1, 2, 3, 4].map(() => room(40, 40)), WRECK_POS18A = [1, 2, 3, 4].map(() => pos(40, 40)); // 1階〜4階
export const TOP_ROWS18A = room(40, 30), TOP_POS18A = pos(40, 30);
