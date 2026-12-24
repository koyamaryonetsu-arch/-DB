// 第5部 第1章 第2幕: かき分けた 草の 道（第151回 物語の 係）。サーバーと 画面の 両方で 使う 小さな 計算 だけ
//   ・ふんだ マスを 1ビットで おぼえる（家族 みんなの 1つの 地図。世界の セーブの w.grass = { マップ: 文字 }）。96×96 で 1536文字
//   ・草が たおれるのは 背より 高い 草（T.C15A_TALL）の マス だけ
import { T } from './tiles.js';

export const isTall = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && m.tiles[y * m.w + x] === T.C15A_TALL;
// 1歩で たおれる マス（足もとと、上下左右）
export function stepCells(m, x, y) {
  if (!isTall(m, x, y)) return [];
  return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => isTall(m, x + a, y + b)).map(([a, b]) => (y + b) * m.w + x + a);
}
export const emptyTrail = (m) => new Uint8Array(Math.ceil((m.w * m.h) / 8));
export const hasBit = (b, i) => !!b && (b[i >> 3] & (1 << (i & 7))) !== 0;
export const setBit = (b, i) => { const v = 1 << (i & 7), was = b[i >> 3] & v; b[i >> 3] |= v; return !was; };
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
const BACK = Object.fromEntries([...A].map((c, i) => [c, i]));
// ほとんど 0 なので、0 の つづきは '.' ＋ 長さ（36進 2文字）に ちぢめる
export function packTrail(b) {
  let out = '';
  for (let i = 0; i < b.length;) {
    let z = 0;
    while (i + z < b.length && !b[i + z] && z < 1295) z++;
    if (z > 1) { out += `.${z.toString(36).padStart(2, '0')}`; i += z; continue; }
    out += A[b[i] >> 6] + A[b[i] & 63]; i++;
  }
  return out;
}
export function unpackTrail(s, n) {
  const b = new Uint8Array(n);
  if (typeof s !== 'string') return b;
  for (let i = 0, k = 0; i < s.length && k < n;) {
    if (s[i] === '.') { k += parseInt(s.slice(i + 1, i + 3), 36) || 1; i += 3; continue; }
    b[k++] = ((BACK[s[i]] || 0) << 6) | (BACK[s[i + 1]] || 0); i += 2;
  }
  return b;
}
export const mergeTrail = (a, b) => a.map((v, i) => v | (b[i] || 0));
