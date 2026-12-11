// 第4部 第1章 第2幕「大うずの帯」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第121回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 7）
// ・うず巻き貝の 館: ゆかの かざり（791。サンゴか 海草）/ ゆか（781。真珠色の うずの もよう）/ かべ（782。貝の すじ）/ あわの 柱（783。2コマ）/ あわの 出る 穴（784。2コマ）/
//   サンゴ（785）/ 海の 底の 砂（786）/ ゆれる 海草（787。2コマ）/ 海の 上へ もどる あわの わ（788。2コマ）/ 魔女の 貝の いす（790）
// ・しおさいの 港: かれた 川の そこ（789。ひびわれた 土）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=bd2ce6914a77';
import { prand } from './pixel.js?v=bd2ce6914a77';

const PEARL = { d: '#c89aa0', b: '#f0c8c0', l: '#fbe4dc', hl: '#fff6f0' };
function shellFloor(p, v) {
  p.rect(0, 0, 16, 16, PEARL.b);
  p.hline(0, 15, 15, PEARL.d); p.vline(15, 0, 15, PEARL.d);
  // うずまきの すじ（4マスで 1つの うず）
  const q = v % 4;
  for (let i = 0; i < 12; i++) {
    const a = i * 0.7 + q * 1.57, r = 1 + i * 0.5;
    p.set(Math.round(8 + Math.cos(a) * r), Math.round(8 + Math.sin(a) * r), PEARL.l);
  }
  if (v % 5 === 0) p.set(3, 3, PEARL.hl);
}
function shellWall(p, v) {
  p.rect(0, 0, 16, 16, '#a8686a');
  p.hline(0, 15, 0, '#d8989a');
  for (let y = 3; y < 16; y += 4) p.hline(0, 15, y, '#80484c');
  for (let y = 1; y < 16; y += 4) p.hline(((v + y) % 3) * 3, ((v + y) % 3) * 3 + 6, y, '#c8888a');
  if (v % 6 === 2) { p.set(7, 6, '#fff0e8'); p.set(8, 6, '#f8d8d0'); }
}
export const BUBBLE_FRAMES12B = 2;
function bubble(p, v, f) {
  shellFloor(p, v);
  p.rect(2, 0, 12, 16, f ? '#a8e0f8' : '#c8f0ff');
  const r = prand(v * 7 + f * 3);
  for (let i = 0; i < 6; i++) { const x = 3 + Math.floor(r() * 10), y = Math.floor(r() * 16); p.ellipse(x, y, 1.2, 1.2, '#ffffff'); p.set(x, y, '#e8f8ff'); }
}
export const VENT_FRAMES12B = 2;
function vent(p, v, f) {
  shellFloor(p, v);
  p.ellipse(8, 9, 6, 4, '#3a5a7a'); p.ellipse(8, 9, 4, 2.5, '#1a2a4a');
  p.ellipse(7 + f, 5 - f, 1.5, 1.5, '#e8f8ff'); p.ellipse(10 - f, 2 + f, 1, 1, '#ffffff');
}
function coral(p, v, onShell = false) {
  if (onShell) shellFloor(p, v); else seabed(p, v);
  const c = v % 2 ? '#e8706a' : '#f09a5a';
  p.ellipse(8, 14, 5, 1.5, '#8a5a5a');
  p.vline(8, 4, 13, c); p.vline(5, 7, 13, c); p.vline(11, 6, 13, c);
  p.hline(5, 8, 10, c); p.hline(8, 11, 9, c);
  p.set(5, 6, '#ffc8b8'); p.set(8, 3, '#ffc8b8'); p.set(11, 5, '#ffc8b8');
}
function seabed(p, v) {
  p.rect(0, 0, 16, 16, '#c8b890');
  const r = prand(v * 11 + 5);
  for (let i = 0; i < 4; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), i % 2 ? '#e0d4b0' : '#a89870');
  if (v % 7 === 3) { p.set(6, 8, '#f0e0f0'); p.set(7, 8, '#e8c8d8'); p.set(6, 9, '#e8c8d8'); } // 小さな 貝がら
}
export const KELP_FRAMES12B = 2;
function kelp(p, v, f, onShell = false) {
  if (onShell) shellFloor(p, v); else seabed(p, v);
  for (const [x0, h] of [[5, 13], [10, 10]]) {
    for (let y = 15; y > 15 - h; y--) { const x = x0 + Math.round(Math.sin((y + f * 3 + v) / 2.5)); p.set(x, y, '#3a8a5a'); p.set(x + 1, y, '#5aaa6a'); }
  }
}
export const BUBBLE_UP_FRAMES12B = 2;
function bubbleUp(p, v, f) {
  seabed(p, v);
  p.ellipse(8, 9, 6, 4, f ? '#a8e8ff' : '#c8f4ff'); p.ellipse(8, 9, 4, 2.5, '#ffffff');
  p.ellipse(5, 4 - f, 1.2, 1.2, '#e8f8ff'); p.ellipse(11, 2 + f, 1, 1, '#ffffff'); p.set(8, 1, '#ffffff');
}
function dryRiver(p, v) {
  p.rect(0, 0, 16, 16, '#a89070');
  p.hline(0, 15, 0, '#8a7458');
  const r = prand(v * 5 + 9);
  // ひびわれ
  let x = Math.floor(r() * 16), y = 0;
  while (y < 16) { p.set(x, y, '#6a5440'); x = Math.max(0, Math.min(15, x + Math.floor(r() * 3) - 1)); y++; }
  p.hline(Math.floor(r() * 8), Math.floor(r() * 8) + 6, 4 + Math.floor(r() * 8), '#6a5440');
  if (v % 4 === 1) { p.set(12, 11, '#c8b090'); p.set(13, 11, '#d8c0a0'); } // 小石
}
function throne(p, v) {
  seabed(p, v);
  p.ellipse(8, 9, 7, 6, '#8a4a9a'); p.ellipse(8, 9, 5, 4, '#b878c8');
  for (let i = 0; i < 5; i++) p.vline(4 + i * 2, 4, 13, '#6a3a7a');
  p.hline(2, 13, 14, '#4a2a5a');
}

export const C12B_PAINTERS = {
  [T.C12B_SHELL_FLOOR]: (p, v) => shellFloor(p, v),
  [T.C12B_SHELL_WALL]: (p, v) => shellWall(p, v),
  [T.C12B_BUBBLE]: (p, v, f) => bubble(p, v, f),
  [T.C12B_VENT]: (p, v, f) => vent(p, v, f),
  [T.C12B_CORAL]: (p, v) => coral(p, v),
  [T.C12B_SEABED]: (p, v) => seabed(p, v),
  [T.C12B_KELP]: (p, v, f) => kelp(p, v, f),
  [T.C12B_BUBBLE_UP]: (p, v, f) => bubbleUp(p, v, f),
  [T.C12B_DRY_RIVER]: (p, v) => dryRiver(p, v),
  [T.C12B_THRONE]: (p, v) => throne(p, v),
  // 館の ゆかの かざり（v で サンゴか 海草）
  [T.C12B_SHELL_CORAL]: (p, v) => (v % 2 ? kelp(p, v, 0, true) : coral(p, v, true)),
};
export const C12B_FRAMES = {
  [T.C12B_BUBBLE]: BUBBLE_FRAMES12B, [T.C12B_VENT]: VENT_FRAMES12B, [T.C12B_KELP]: KELP_FRAMES12B, [T.C12B_BUBBLE_UP]: BUBBLE_UP_FRAMES12B,
};
export const C12B_SPEED = { [T.C12B_BUBBLE]: 300, [T.C12B_VENT]: 400, [T.C12B_KELP]: 700, [T.C12B_BUBBLE_UP]: 450 };

// ───── 2.5D ─────
// かれた 川の そこは 少し ひくい。あわの わは 少し ひくい
export const C12B_FLOOR_H = { [T.C12B_DRY_RIVER]: -0.12, [T.C12B_BUBBLE_UP]: -0.03 };
export function c12bBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C12B_SHELL_WALL: return { h: 1.6, top: t(), side: t() };
    case T.C12B_BUBBLE: return { h: 1.5, top: t(), side: t() };
    case T.C12B_THRONE: return { h: 1.1, top: t(), side: t() };
    default: return null;
  }
}
export const C12B_PROPS = {
  [T.C12B_CORAL]: [16, 18, (p) => {
    p.ellipse(8, 16, 5, 1.5, '#5a3a3a');
    p.vline(8, 3, 15, '#e8706a'); p.vline(5, 7, 15, '#f09a5a'); p.vline(11, 5, 15, '#e8706a');
    p.hline(5, 8, 11, '#e8706a'); p.hline(8, 11, 10, '#e8706a');
    p.set(5, 6, '#ffc8b8'); p.set(8, 2, '#ffc8b8'); p.set(11, 4, '#ffc8b8');
  }],
  [T.C12B_KELP]: [14, 24, (p) => {
    for (const [x0, h] of [[4, 22], [9, 17]]) for (let y = 23; y > 23 - h; y--) { const x = x0 + Math.round(Math.sin(y / 2.5)); p.set(x, y, '#3a8a5a'); p.set(x + 1, y, '#5aaa6a'); }
  }],
  [T.C12B_VENT]: [16, 22, (p) => {
    p.ellipse(8, 19, 6, 2.5, '#1a2a4a');
    for (let i = 0; i < 6; i++) p.ellipse(6 + (i % 3) * 2, 16 - i * 3, 1.3, 1.3, '#e8f8ff');
  }],
};
C12B_PROPS[T.C12B_SHELL_CORAL] = C12B_PROPS[T.C12B_CORAL];
export const C12B_PROPS_KEEP = new Set(Object.keys(C12B_PROPS).map(Number));
export const C12B_THEMES = {};
