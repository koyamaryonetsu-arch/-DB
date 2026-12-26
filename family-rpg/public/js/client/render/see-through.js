// 2.5D で、すぐ 手前（南）の 高い 物に かくれる 宝箱（人の 絵は 背が 高いので かくれない）
//   かべの すぐ 北の 宝箱は、かべの 高さが 1.25 なら 上の 4割・1.6 なら ほとんど 見えない（2D では 見える）
//   → 半分より 多く かくれる 宝箱は、かくれた 所を すかして 見せる（field3d.js の see）
import { PITCH } from './field-dot.js';

const SIN = Math.sin(PITCH), COS = Math.cos(PITCH), TAN = SIN / COS;
const N = 20, ROWS = 4;
// 宝箱（マス cx, cy。足もとは cy + 0.8・高さ 0.9）の 見えて いる わりあい（0〜1）。topH(x, y) … マスの 物の 上の 高さ（ない … null）
export function shownPart(topH, cx, cy, foot = 0.8, tall = 0.9) {
  const base = topH(cx, cy) ?? 0;
  let n = 0;
  for (let k = 0; k < N; k++) {
    const q = ((k + 0.5) / N) * tall, h = base + COS * q, z = cy + foot - SIN * q;
    let ok = true;
    for (let r = 1; r <= ROWS && ok; r++) { const t = topH(cx, cy + r); if (t !== null && t !== undefined && h + (cy + r - z) * TAN < t) ok = false; }
    if (ok) n++;
  }
  return n / N;
}
export const SEE_UNDER = 0.55; // 計算で ちょうど 半分の 物は、画面では 4分の1ほどしか 見えない（north の n_temple）
// 宝箱の ほかに、同じ 仕組みで すかす 人: 高い 建物の すぐ 北で ほとんど かくれる、話せる 人だけ（話し合いの 湖の 王さま 2人 … 四つ角の 塔の かげ）
export const SEE_NPC = new Set(['c13d_king_light', 'c13d_king_wind']);
