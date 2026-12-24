// 第4部 第3章 第3幕「四つのほしがり」の タイル（16×16 ドット）の A役の 分（第147回 A役。1201〜1240）。C班の わく（1141〜1200）に ない 物・ない 間の かり。render/tiles-c9a.js が まぜる
// ・ぎしぎし 鳴る 板・わら・浅い 流れ・風鈴の 柱（鳴る 前・後）
import { T } from '../../shared/tiles.js';
import { C14C_PAINTERS } from './tiles-c14c.js';

const board = (p, v) => { p.rect(0, 0, 16, 16, '#6e5236'); for (const y of [0, 5, 10]) { p.rect(0, y, 16, 5, ['#8a6a46', '#80603e', '#927250'][(y / 5 + v) % 3]); p.hline(0, 15, y + 4, '#4e3822'); p.hline(0, 15, y, '#a88660'); } p.vline((v * 5) % 12 + 2, 0, 3, '#4e3822'); p.vline((v * 7 + 6) % 12 + 2, 5, 8, '#4e3822'); p.vline((v * 3 + 9) % 12 + 2, 10, 13, '#4e3822'); };
function creak(p, v) {
  board(p, v);
  // そった 板と 大きな ひび（ひと目で わかる 赤茶色）
  p.rect(1, 5, 14, 5, '#b4703c'); p.hline(1, 14, 5, '#dc9a5c'); p.hline(1, 14, 9, '#5a2e16'); p.hline(2, 13, 10, '#2e180c');
  for (const [x, y] of [[4, 6], [5, 7], [6, 7], [7, 8], [8, 7], [9, 6], [10, 7], [11, 8]]) p.set(x, y, '#3a1c0c');
  p.set(1, 4, '#dc9a5c'); p.set(14, 4, '#dc9a5c'); p.set(2, 7, '#e8c088'); p.set(13, 7, '#e8c088');
}
function straw(p, v) {
  p.rect(0, 0, 16, 16, '#d8b050');
  for (let i = 0; i < 34; i++) { const x = (i * 7 + v * 5) % 16, y = (i * 11 + v * 3) % 16, k = i % 3; const c = ['#f4d880', '#b88a34', '#e8c464'][k]; for (let j = 0; j < 4; j++) p.set((x + j) % 16, Math.max(0, Math.min(15, y + (k === 1 ? -Math.floor(j / 2) : k === 2 ? Math.floor(j / 2) : 0))), c); }
}
function stream(p, v, f = 0) {
  p.rect(0, 0, 16, 16, '#4a94c4');
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const w = Math.sin((x + v * 4) * 0.7 + (y - f * 4) * 0.8) + Math.sin(x * 0.4 - (y - f * 4) * 0.5); if (w > 1.1) p.set(x, y, '#a8e0f8'); else if (w > 0.5) p.set(x, y, '#6ab4dc'); else if (w < -1.2) p.set(x, y, '#3a7eae'); }
  p.set((3 + v * 5) % 16, (4 + f * 4) % 16, '#ffffff'); p.set((11 + v * 3) % 16, (11 + f * 4) % 16, '#ffffff');
}
const pole = (p) => { p.ellipse(8, 14, 4, 1.4, '#7a8a6a'); p.rect(7, 3, 2, 12, '#8a6038'); p.vline(7, 3, 14, '#b88858'); p.hline(3, 12, 3, '#8a6038'); p.hline(3, 12, 2, '#b88858'); };
function bell(p, v, f = 0, on = false) {
  p.rect(0, 0, 16, 16, on ? '#c8ecff' : '#b8dcf4'); pole(p);
  const dx = on ? (f % 2 ? 1 : -1) : 0;
  p.ellipse(11, 6, 2.4, 2.2, on ? '#ffd860' : '#8ab4d0'); p.set(10, 5, '#ffffff'); p.vline(11 + dx, 8, 10, '#e06a6a'); p.rect(10 + dx, 10, 3, 3, on ? '#ffffff' : '#d8d8e0');
}
const rock = (p, x, y) => { p.ellipse(x, y + 1, 6.5, 4.8, '#5a5e6a'); p.ellipse(x - 0.5, y, 5.5, 4, '#8a909e'); p.ellipse(x - 1.6, y - 1.2, 2.8, 1.8, '#b8bec8'); };
export const C14CX_PAINTERS = {
  [T.C14CX_CREAK]: creak, [T.C14CX_STRAW]: straw, [T.C14CX_STREAM]: stream, [T.C14CX_BELL]: (p, v) => bell(p, v), [T.C14CX_BELL_ON]: (p, v, f) => bell(p, v, f || 0, true),
  [T.C14CX_LEDGE]: C14C_PAINTERS[T.C14C_W_WALL],
  [T.C14CX_ROCK]: (p, v) => { C14C_PAINTERS[T.C14C_W_BANK](p, v); rock(p, 8, 9.4); },
};
export const C14CX_FRAMES = { [T.C14CX_STREAM]: 4, [T.C14CX_BELL_ON]: 2 };
export const C14CX_SPEED = { [T.C14CX_STREAM]: 150, [T.C14CX_BELL_ON]: 320 };
export const C14CX_FLOOR_H = { [T.C14CX_STREAM]: -0.06 };
export const c14cxBlockSpec = (id, v) => (id === T.C14CX_LEDGE ? { h: 0.22, top: ['t', T.C14C_W_WALL, v, 1], side: ['t', T.C14C_W_WALL, v, 2], south: ['t', T.C14C_W_WALL, v, 2] } : null);
export const C14CX_PROPS = { [T.C14CX_ROCK]: [16, 12, (p) => rock(p, 8, 6)] };
export const C14CX_PROPS_KEEP = new Set();
export const C14CX_THEMES = {};
