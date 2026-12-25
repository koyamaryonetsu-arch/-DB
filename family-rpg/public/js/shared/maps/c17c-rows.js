// 第5部 第3章 第3幕（第159回 物語の 係）の マップの 形と 場所: 友だちの 背中の 道（30×158。南 … 首長の 首 / 北 … ツマミーアの 手）※ ネタバレ注意
//   ' ' 空（通れない）/ n 首長の 首・N そのふち / k 大あごの王の 頭・K / d ドロドンの 背中・D / m モフ大王・M / h ツマミーアの 手・H
//   ふちは どれも 通れない: 落ちる 所は ない。となりの 友だちへは、はしへ 行くと 自分で とぶ（world/qv-scenes-c17c.js）
const W = 30, HH = 158, grid = () => Array.from({ length: HH }, () => Array(W).fill(' '));
const disc = (g, cx, cy, rx, ry, ch, only = null) => { for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1 && (!only || only.includes(g[y][x]))) g[y][x] = ch; };
const neck = (y) => 15 + Math.round(5 * Math.sin((y - 112) / 5.6)); // 首の まん中の x
export const BACK_POS17C = {
  arrive: { x: neck(151), y: 151 },
  // ふむと とぶ 所 → 着く 所（となりの 友だちの 上）
  hops: [
    { k: 'king', y: 113, to: { x: 15, y: 105 } }, { k: 'doro', y: 90, to: { x: 15, y: 83 } }, { k: 'mofu', y: 63, to: { x: 15, y: 55 } }, { k: 'hand', y: 37, to: { x: 15, y: 25 } },
  ],
  top: { x: 9, y: 16, w: 13, h: 4 }, stand: { x: 15, y: 18 },
};
export const BACK_ROWS17C = (() => {
  const g = grid(); for (let y = 112; y < 156; y++) { const c = neck(y); for (let x = c - 3; x <= c + 3; x++) g[y][x] = Math.abs(x - c) === 3 ? 'N' : 'n'; }
  for (let y = 113; y < 155; y++) for (let x = 1; x < W - 1; x++) if (g[y][x] === ' ' && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => g[y + b][x + a] === 'n')) g[y][x] = 'N';
  for (let x = 0; x < W; x++) { if (g[112][x] === 'n') g[112][x] = 'N'; if (g[155][x] === 'n') g[155][x] = 'N'; }
  for (const [cx, cy, rx, ry, a, b] of [[15.5, 98.5, 8.5, 10, 'k', 'K'], [15.5, 74, 11.5, 12.5, 'd', 'D'], [15.5, 46.5, 9.5, 11, 'm', 'M'], [15.5, 21, 8.5, 7.5, 'h', 'H']]) { disc(g, cx, cy, rx, ry, b); disc(g, cx, cy, rx - 1.3, ry - 1.2, a); }
  return g.map((r) => r.join(''));
})();
