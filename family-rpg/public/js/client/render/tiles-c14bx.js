// 第4部 第3章 第2幕「五つめの国」の タイル（16×16 ドット）の A班の 分（第146回 A班。1121〜1140）。C班の わく（tiles-c14b.js）に ない 物だけ。render/tiles-c9a.js が まぜる
// ※ ネタバレ注意（docs/plan-part4.md の 17）
// ・村の 風車（止まって いる・回って いる）・食卓の 大きな 水さし・屋敷の 門・屋敷の 大きな 窓
import { T } from '../../shared/tiles.js';
import { C14A_PAINTERS } from './tiles-c14a.js';
import { C14B_PAINTERS } from './tiles-c14b.js';

const WD = { dd: '#4a2e1a', d: '#6a4526', b: '#96683a', l: '#c08c54', hl: '#e0b47c' };
const VANE = ['#5a9ae0', '#e8a030', '#f4d648', '#58ccaa'];
const grass = (p, v) => C14A_PAINTERS[T.C14A_GRASS](p, v), pave = (p, v) => C14A_PAINTERS[T.C14A_PAVE](p, v);
// 風車の 羽（4まい。a … まわった 角度。(cx, cy) の まわり、長さ r）
export function vanes(p, cx, cy, r, a) {
  for (let i = 0; i < 4; i++) {
    const t = a + i * Math.PI / 2, dx = Math.cos(t), dy = Math.sin(t);
    for (let k = 1; k <= r; k++) for (let w = 0; w <= 2.4 * Math.min(1, k / 3); w++) { const c = w < 1 ? WD.hl : k === Math.floor(r) ? '#ffffff' : VANE[i]; p.set(Math.round(cx + dx * k - dy * w), Math.round(cy + dy * k + dx * w), c); }
  }
  p.ellipse(cx, cy, 1.5, 1.5, '#8a5a30'); p.set(Math.round(cx) - 1, Math.round(cy) - 1, '#f4d8a0');
}
const tower = (p, x0, y0, y1) => { for (let y = y0; y < y1; y++) { const w = 2 + (y - y0) / (y1 - y0) * 3; p.rect(Math.round(x0 - w), y, Math.round(w * 2) + 1, 1, y % 4 ? '#f0e4cc' : '#dccba8'); p.set(Math.round(x0 - w), y, '#fff8e8'); p.set(Math.round(x0 + w), y, '#b09a74'); } };
const millProp = (on) => [34, 44, (p, f = 0) => {
  p.ellipse(17, 42, 8, 1.6, '#2c3440'); tower(p, 17, 16, 42); p.rect(14, 34, 6, 8, WD.d); p.rect(15, 35, 4, 7, WD.b); p.rect(15, 24, 4, 4, '#7ac0e8'); p.set(15, 24, '#e8f8ff');
  p.ellipse(17, 16, 5, 4, '#c8563e'); p.ellipse(16, 15, 3, 2, '#e88a6a'); vanes(p, 17, 15, 13, on ? 0.35 + f * Math.PI / 8 : 0.6);
}];
const jugProp = [26, 34, (p) => {
  p.ellipse(13, 32, 10, 1.8, '#2c3440'); p.ellipse(13, 22, 9.4, 9, '#2a5a9a'); p.ellipse(12.4, 21.4, 8.4, 8, '#5a9ae0'); p.ellipse(10, 18, 3, 3.6, '#b8dcff'); p.rect(8, 8, 10, 7, '#5a9ae0'); p.vline(8, 8, 14, '#b8dcff'); p.vline(17, 8, 14, '#2a5a9a');
  p.ellipse(13, 7.6, 6.4, 2.4, '#2a5a9a'); p.ellipse(13, 7, 5.6, 1.8, '#d8f0ff'); for (let i = 0; i < 9; i++) p.set(21 + Math.round(Math.sin(i / 8 * Math.PI) * 3), 10 + i, '#2a5a9a');
  for (let x = 5; x < 21; x++) p.set(x, 23 + Math.round(Math.sin(x * 0.9)), '#ffffff');
}];
export const C14BX_PROPS = { [T.C14BX_MILL]: millProp(false), [T.C14BX_MILL_ON]: millProp(true), [T.C14BX_JUG]: jugProp };
export const C14BX_PROPS_KEEP = new Set(Object.keys(C14BX_PROPS).map(Number));
function millFlat(p, v, on, f) { grass(p, v); p.ellipse(8, 14, 5, 1.4, '#3e6a2c'); tower(p, 8, 5, 15); p.ellipse(8, 5, 3, 2.4, '#c8563e'); vanes(p, 8, 5, 6, on ? 0.35 + f * Math.PI / 8 : 0.6); }
function jugFlat(p, v) { pave(p, v); p.ellipse(8, 14, 6, 1.4, '#a89a80'); p.ellipse(8, 10, 5, 4.6, '#2a5a9a'); p.ellipse(7.6, 9.6, 4.2, 4, '#5a9ae0'); p.rect(5, 3, 6, 4, '#5a9ae0'); p.hline(4, 11, 3, '#d8f0ff'); p.set(6, 8, '#ffffff'); p.set(6, 9, '#d8f0ff'); p.vline(12, 5, 9, '#2a5a9a'); }
function gate(p, v, f, m) { if (m === 1) { p.rect(0, 0, 16, 16, '#f4f8ff'); return; } p.rect(0, 0, 16, 16, '#7a5836'); for (const x of [1, 6, 11]) { p.rect(x, 0, 4, 16, '#a87c4c'); p.vline(x, 0, 15, '#d0a068'); } for (const y of [3, 11]) { p.rect(0, y, 16, 2, '#d8b050'); p.hline(0, 15, y, '#fff0b0'); } p.ellipse(v % 2 ? 3 : 12, 8, 1.8, 1.8, '#d8b050'); p.set(v % 2 ? 3 : 12, 7, '#fff0b0'); }
function win(p, v, f, m) { C14B_PAINTERS[T.C14B_H_WALL](p, v, f, m); if (m === 1) return; p.rect(1, 1, 14, 13, '#d8b050'); p.rect(2, 2, 12, 11, '#9ad0f8'); p.rect(2, 9, 12, 4, '#f4f9ff'); p.ellipse(5, 9, 3, 1.6, '#ffffff'); p.ellipse(11, 10, 3, 1.4, '#e4effc'); p.vline(8, 2, 12, '#d8b050'); p.set(3, 3, '#ffffff'); p.set(4, 3, '#ffffff'); p.set(3, 4, '#ffffff'); }
export const C14BX_PAINTERS = {
  [T.C14BX_MILL]: (p, v) => millFlat(p, v, false, 0), [T.C14BX_MILL_ON]: (p, v, f) => millFlat(p, v, true, f || 0), [T.C14BX_JUG]: jugFlat, [T.C14BX_GATE]: gate, [T.C14BX_WINDOW]: win, [T.C14BX_BLOCK]: (p, v) => C14B_PAINTERS[T.C14B_H_FLOOR](p, v),
};
export const C14BX_FRAMES = { [T.C14BX_MILL_ON]: 4 };
export const C14BX_SPEED = { [T.C14BX_MILL_ON]: 110 };
export const C14BX_FLOOR_H = {};
export function c14bxBlockSpec(id, v) {
  if (id === T.C14BX_GATE) return { h: 2.4, wall: true, top: ['t', id, v, 1], side: ['t', id, v, 2], south: ['t', id, v, 2] };
  if (id === T.C14BX_WINDOW) return { h: 2.2, wall: true, top: ['t', T.C14B_H_WALL, v, 1], side: ['t', T.C14B_H_WALL, v, 2], south: ['t', id, v, 2] };
  return null;
}
export const C14BX_THEMES = {};
