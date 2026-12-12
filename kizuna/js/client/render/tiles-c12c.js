// 第4部 第1章 第3幕「水をためる国」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第122回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 8）
// ・大ダムの 中: ゆか（801。鉄の あみ）/ かべ（802。コンクリートと ボルト）/ シャッター（803）/ 水道管（804）/ ポンプ（805。2コマ）/
//   制御盤（806。2コマ。ランプ）/ 大きな 水門（807）/ レバー（815 上がって いる・816 引いた）
// ・フィールド: 大ダムの そとの かべ（808）/ 点検の 戸（809 しまって いる・810 開いた）/ 流れ落ちる 水（811。3コマ）
// ・かれ川の 村: からっぽの 井戸（812）/ 水が あふれる 井戸（813。2コマ）
// ・水の 都の 城: 玉座（814）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=9dd8a46ba8ff';
import { prand } from './pixel.js?v=9dd8a46ba8ff';

const STEEL = { d: '#4a5058', b: '#7a8088', l: '#9aa0a8', hl: '#c8ccd2' };
function damFloor(p, v) {
  p.rect(0, 0, 16, 16, STEEL.b);
  for (let i = 0; i < 16; i += 4) { p.hline(0, 15, i, STEEL.d); p.vline(i, 0, 15, STEEL.d); }
  for (let y = 2; y < 16; y += 4) for (let x = 2; x < 16; x += 4) p.set(x, y, STEEL.l);
  if (v % 5 === 1) { p.set(6, 6, STEEL.hl); p.set(10, 10, STEEL.hl); }
}
function damWall(p, v) {
  p.rect(0, 0, 16, 16, '#5a626a');
  p.hline(0, 15, 0, '#7a828a');
  p.hline(0, 15, 7, '#464c54'); p.hline(0, 15, 15, '#3a4048');
  const off = v % 2 ? 4 : 0;
  for (const x of [2 + off, 10 + off]) if (x < 16) { p.set(x, 3, '#9aa2aa'); p.set(x, 11, '#9aa2aa'); }
  if (v % 7 === 3) { p.vline(12, 8, 12, '#464c54'); p.set(13, 10, '#464c54'); } // ひび
}
function shutter(p, v) {
  p.rect(0, 0, 16, 16, '#9a9ea4');
  for (let y = 1; y < 13; y += 2) p.hline(0, 15, y, '#6a6e74');
  // 下の 黄色と 黒の しま（あぶない）
  for (let x = 0; x < 16; x++) for (let y = 13; y < 16; y++) p.set(x, y, ((x + y) >> 1) % 2 ? '#2a2a2a' : '#f0c030');
  if (v % 3 === 0) p.set(8, 6, '#c8ccd2');
}
function pipe(p, v) {
  damWall(p, v);
  p.rect(0, 5, 16, 6, '#3a7a9a'); p.hline(0, 15, 5, '#7ac0e0'); p.hline(0, 15, 10, '#1a4a62');
  p.rect(6, 4, 3, 8, '#2a6a8a'); p.vline(6, 4, 11, '#8ad0f0');
}
export const PUMP_FRAMES12C = 2;
function pump(p, v, f) {
  damFloor(p, v);
  const k = f % 2;
  p.ellipse(8, 14, 6, 1.5, '#2a3038');
  p.rect(3, 4 + k, 10, 10, '#2a6a8a'); p.vline(3, 4 + k, 13, '#5aa8c8'); p.vline(12, 4 + k, 13, '#1a4a5e');
  p.ellipse(8, 4 + k, 5, 2, '#3a8aaa');
  p.ellipse(8, 9 + k, 2.2, 2.2, '#e8e8e0'); p.set(8, 9 + k, '#c83a2a'); p.set(9, 8 + k, '#c83a2a');
}
export const PANEL_FRAMES12C = 2;
function panel(p, v, f) {
  damFloor(p, v);
  p.rect(1, 3, 14, 12, '#4a5460'); p.hline(1, 14, 3, '#7a8490'); p.rect(2, 5, 12, 5, '#1a2028');
  const on = (i) => ((i + f + v) % 3 === 0);
  ['#3ae86a', '#e8c83a', '#e84a3a', '#3ac8e8'].forEach((c, i) => p.set(3 + i * 3, 7, on(i) ? c : '#2a3038'));
  for (let x = 3; x < 13; x += 2) p.set(x, 12, '#c8ccd2');
}
function floodgate(p, v) {
  p.rect(0, 0, 16, 16, '#6a7a8a');
  for (let x = 1; x < 16; x += 4) { p.vline(x, 0, 15, '#4a5868'); p.vline(x + 1, 0, 15, '#8a9aaa'); }
  p.hline(0, 15, 4, '#3a4858'); p.hline(0, 15, 12, '#3a4858');
  if (v % 4 === 0) p.set(6, 8, '#c8d8e8');
}
function damFace(p, v) {
  p.rect(0, 0, 16, 16, '#9aa0a8');
  p.hline(0, 15, 0, '#b8bec6');
  for (let y = 4; y < 16; y += 5) p.hline(0, 15, y, '#80868e');
  p.vline((v % 4) * 4, 0, 15, '#8a9098');
  if (v % 6 === 2) p.set(9, 9, '#6a7078');
}
function damDoor(p, v) {
  damFace(p, v);
  p.rect(2, 2, 12, 14, '#4a5a6a'); p.hline(2, 13, 2, '#7a8a9a'); p.vline(2, 2, 15, '#6a7a8a');
  // まるい ハンドル
  p.ellipse(8, 9, 3, 3, '#c8a040'); p.ellipse(8, 9, 1.5, 1.5, '#4a5a6a'); p.hline(5, 11, 9, '#c8a040'); p.vline(8, 6, 12, '#c8a040');
}
function damDoorOpen(p, v) {
  damFace(p, v);
  p.rect(2, 2, 12, 14, '#1a2028'); p.hline(2, 13, 2, '#3a4048');
  p.rect(13, 3, 2, 12, '#4a5a6a'); // 開いた とびら
}
export const SPILL_FRAMES12C = 3;
function spillway(p, v, f) {
  p.rect(0, 0, 16, 16, '#6ab0d8');
  const r = prand(v * 3 + 1);
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(r() * 16), y0 = (Math.floor(r() * 16) + f * 5) % 16;
    p.vline(x, y0, Math.min(15, y0 + 4), '#e8f8ff');
  }
  p.hline(0, 15, 15, '#ffffff');
}
function wellRing(p) {
  p.rect(0, 0, 16, 16, '#b8a888');
  p.ellipse(8, 9, 7, 6, '#8a8078'); p.ellipse(8, 9, 5.5, 4.5, '#6a6058');
  p.hline(3, 12, 4, '#a89888'); p.hline(2, 13, 14, '#5a5048');
}
function wellDry(p, v) {
  wellRing(p);
  p.ellipse(8, 9, 4, 3, '#3a3028');
  p.set(6, 9, '#5a4a38'); p.set(9, 10, '#5a4a38'); p.set(8, 8, '#2a2018');
  if (v % 3 === 0) p.set(10, 8, '#a89070');
}
export const WELL_FRAMES12C = 2;
function wellFull(p, v, f) {
  wellRing(p);
  p.ellipse(8, 9, 4.5, 3.5, '#4a9ad0'); p.ellipse(8, 8, 3, 2, '#8ad0f0');
  // あふれる 水
  p.vline(1, 10 + f, 15, '#6ac0e8'); p.vline(14, 11 - f, 15, '#6ac0e8'); p.hline(2, 13, 15, '#8ad0f0');
  p.set(5 + f * 3, 7, '#ffffff'); p.set(11 - f * 2, 9, '#ffffff');
}
function throne(p, v) {
  p.rect(0, 0, 16, 16, '#c8c8c0');
  p.hline(0, 15, 15, '#a8a8a0');
  // 貝の せもたれ（青）・金の ふち・水の しずくの かざり
  p.ellipse(8, 7, 7, 6, '#2a6aa8'); p.ellipse(8, 7, 5, 4.5, '#4a9ad8');
  for (let i = 0; i < 4; i++) p.vline(4 + i * 3, 3, 11, '#1a4a88');
  p.rect(3, 11, 10, 4, '#2a5a98'); p.hline(3, 12, 11, '#f0c040');
  p.set(8, 1, '#8ad0f0'); p.set(8, 2, '#4a9ad8');
}
function lever(p, v, on) {
  damFloor(p, v);
  p.rect(4, 8, 8, 7, '#4a5460'); p.hline(4, 11, 8, '#7a8490');
  if (on) { p.vline(8, 9, 13, '#6a6e74'); p.ellipse(10, 13, 1.6, 1.6, '#c83a2a'); p.set(6, 10, '#3ae86a'); }
  else { p.vline(8, 2, 9, '#6a6e74'); p.ellipse(8, 2, 1.8, 1.8, '#c83a2a'); p.set(6, 10, '#e84a3a'); }
}

export const C12C_PAINTERS = {
  [T.C12C_DAM_FLOOR]: (p, v) => damFloor(p, v),
  [T.C12C_DAM_WALL]: (p, v) => damWall(p, v),
  [T.C12C_SHUTTER]: (p, v) => shutter(p, v),
  [T.C12C_PIPE]: (p, v) => pipe(p, v),
  [T.C12C_PUMP]: (p, v, f) => pump(p, v, f),
  [T.C12C_PANEL]: (p, v, f) => panel(p, v, f),
  [T.C12C_FLOODGATE]: (p, v) => floodgate(p, v),
  [T.C12C_DAM_FACE]: (p, v) => damFace(p, v),
  [T.C12C_DAM_DOOR]: (p, v) => damDoor(p, v),
  [T.C12C_DAM_DOOR_OPEN]: (p, v) => damDoorOpen(p, v),
  [T.C12C_SPILLWAY]: (p, v, f) => spillway(p, v, f),
  [T.C12C_WELL_DRY]: (p, v) => wellDry(p, v),
  [T.C12C_WELL_FULL]: (p, v, f) => wellFull(p, v, f),
  [T.C12C_THRONE]: (p, v) => throne(p, v),
  [T.C12C_LEVER]: (p, v) => lever(p, v, false),
  [T.C12C_LEVER_ON]: (p, v) => lever(p, v, true),
};
export const C12C_FRAMES = {
  [T.C12C_PUMP]: PUMP_FRAMES12C, [T.C12C_PANEL]: PANEL_FRAMES12C, [T.C12C_SPILLWAY]: SPILL_FRAMES12C, [T.C12C_WELL_FULL]: WELL_FRAMES12C,
};
export const C12C_SPEED = { [T.C12C_PUMP]: 260, [T.C12C_PANEL]: 500, [T.C12C_SPILLWAY]: 140, [T.C12C_WELL_FULL]: 350 };

// ───── 2.5D ─────
// 開いた 戸は 少し ひくい
export const C12C_FLOOR_H = { [T.C12C_DAM_DOOR_OPEN]: -0.04 };
export function c12cBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C12C_DAM_WALL: case T.C12C_PIPE: case T.C12C_FLOODGATE: return { h: 1.6, top: ['t', T.C12C_DAM_WALL, v, 0], side: t() };
    case T.C12C_SHUTTER: return { h: 1.5, top: ['t', T.C12C_DAM_WALL, v, 0], side: t() };
    case T.C12C_DAM_FACE: case T.C12C_DAM_DOOR: return { h: 1.8, top: ['t', T.C12C_DAM_FACE, v, 0], side: t() };
    case T.C12C_SPILLWAY: return { h: 1.8, top: t(), side: t() };
    case T.C12C_PUMP: return { h: 1.0, top: t(), side: t() };
    case T.C12C_PANEL: return { h: 0.8, top: t(), side: t() };
    case T.C12C_LEVER: case T.C12C_LEVER_ON: return { h: 0.6, top: t(), side: t() };
    case T.C12C_WELL_DRY: case T.C12C_WELL_FULL: return { h: 0.5, top: t(), side: ['t', T.C12C_WELL_DRY, v, 0] };
    case T.C12C_THRONE: return { h: 1.1, top: t(), side: t() };
    default: return null;
  }
}
export const C12C_PROPS = {};
export const C12C_PROPS_KEEP = new Set();
export const C12C_THEMES = {};
