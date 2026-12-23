// 第138回 V9: 画面の「ふだんの コマの 間」を はかる（game.js の くりかえし から）
//   毎秒 30コマの 画面（しょうでんりょく など）を「重い」と まちがえない ため。いちばん 軽い 時（下から 1わり）の 間を ふだんと みる
const N = 300, ring = new Float32Array(N);
let n = 0;
export function frameSeen(ms) { if (ms > 1 && ms < 250) ring[n++ % N] = ms; }
export function usualFrame() {
  const k = Math.min(n, N);
  if (k < 60) return 16.7;
  return ring.slice(0, k).sort()[Math.floor(k * 0.1)];
}
// これより 長い 間が つづいたら 重い（battle.js の checkQuality）。50 で 切った 平均と くらべるので、45 まで
export const heavyLimit = () => Math.max(38, Math.min(45, usualFrame() * 1.35));
export const resetMeter = () => { n = 0; };
