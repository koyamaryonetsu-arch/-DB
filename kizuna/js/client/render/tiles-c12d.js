// 第4部 第1章 第4幕「みなもとの約束」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第123回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 9）
// ・みなもとの 山の 洞窟: ゆか（831。しめった 青い 岩）/ かべ（832）/ 滝（833。3コマ）/ 滝の 裏の 道（834。2コマ）/
//   ハンドル（835 まだ・836 回した）/ 流れが 止まって 出た 石の 道（837）
// ・フィールド: 山の 入口（838）
// ・みなもと湖: 水が へって 出た 湖の そこ（839）
// ・城の 古い 部屋: かべ絵（840）/ 都の 広場: 約束の 石（841。2コマ）
// 水の 流れは 今 ある 洞窟の 水（CAVE_WATER）、湖は 今 ある 水（WATER）を 使う
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=a6da5a1da926';
import { prand } from './pixel.js?v=a6da5a1da926';

const ROCK = { d: '#3a4652', b: '#5a6a78', l: '#7a8a98', hl: '#a8b8c4', moss: '#4a7a6a' };
function rockFloor(p, v) {
  p.rect(0, 0, 16, 16, ROCK.b);
  const r = prand(v * 7 + 3);
  for (let i = 0; i < 6; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), r() < 0.5 ? ROCK.l : ROCK.d);
  if (v % 4 === 1) { p.hline(3, 7, 11, ROCK.d); p.set(8, 10, ROCK.d); }
  if (v % 6 === 2) { p.set(11, 4, ROCK.moss); p.set(12, 4, ROCK.moss); p.set(12, 5, ROCK.moss); }
  // しめった 光
  if (v % 5 === 3) p.set(5, 5, ROCK.hl);
}
function rockWall(p, v) {
  p.rect(0, 0, 16, 16, ROCK.d);
  p.hline(0, 15, 0, ROCK.l);
  for (const [x, y, w] of [[1, 3, 6], [8, 6, 7], [2, 10, 8], [9, 13, 6]]) { p.hline(x, x + w - 1, y, ROCK.b); p.hline(x, x + w - 1, y + 1, '#2a343e'); }
  if (v % 3 === 0) { p.set(4, 7, ROCK.moss); p.set(5, 7, ROCK.moss); }
  // しずく
  if (v % 5 === 2) { p.set(12, 9, '#8ad0f0'); p.set(12, 10, '#5aa8d8'); }
}
export const FALL_FRAMES12D = 3;
function fall(p, v, f) {
  p.rect(0, 0, 16, 16, '#6ab4e0');
  const r = prand(v * 5 + 2);
  for (let i = 0; i < 8; i++) {
    const x = Math.floor(r() * 16), y0 = (Math.floor(r() * 16) + f * 6) % 16;
    p.vline(x, y0, Math.min(15, y0 + 5), '#e8f8ff');
  }
  p.vline(0, 0, 15, '#4a94c8'); p.vline(15, 0, 15, '#4a94c8');
}
export const FALL_BACK_FRAMES12D = 2;
function fallBack(p, v, f) {
  rockFloor(p, v);
  // 滝の しぶき（下の はしが ぬれて 光る）
  p.hline(0, 15, 15, '#8ad0f0'); p.hline(0, 15, 14, '#6a96b0');
  const r = prand(v * 3 + f + 1);
  for (let i = 0; i < 4; i++) p.set(Math.floor(r() * 16), 9 + Math.floor(r() * 5), '#c8ecfa');
}
function handle(p, v, on) {
  rockFloor(p, v);
  // 石の 台・木の 輪の ハンドル
  p.rect(4, 10, 8, 5, '#4a5460'); p.hline(4, 11, 10, '#7a8490');
  p.ellipse(8, 7, 5, 5, on ? '#3a8a6a' : '#8a5a2a'); p.ellipse(8, 7, 3.2, 3.2, ROCK.b);
  if (on) { p.hline(3, 13, 7, '#5ac8a0'); p.vline(8, 2, 12, '#5ac8a0'); }
  else { p.set(4, 3, '#b8782a'); p.set(12, 11, '#b8782a'); p.set(4, 11, '#b8782a'); p.set(12, 3, '#b8782a'); p.hline(5, 11, 7, '#b8782a'); }
  p.ellipse(8, 7, 1.2, 1.2, on ? '#c8f0e0' : '#e8c87a');
}
function stepStone(p, v) {
  // 水が 止まった 水路の そこ・ならんだ 石
  p.rect(0, 0, 16, 16, '#4a6070');
  for (const [x, y] of [[1, 1], [9, 2], [3, 9], [10, 10]]) { p.ellipse(x + 3, y + 3, 3, 2.5, '#8aa0ae'); p.hline(x + 1, x + 5, y + 1, '#b8c8d2'); }
  if (v % 3 === 1) p.set(7, 7, '#5a9ac0');
}
function caveMouth(p, v) {
  // 山の 岩はだに あいた 入口
  p.rect(0, 0, 16, 16, '#7a6a58');
  p.hline(0, 15, 0, '#9a8a72');
  p.ellipse(8, 12, 7, 10, '#2a2420'); p.ellipse(8, 13, 5, 8, '#14100c');
  p.set(2, 4, '#5a4a3a'); p.set(13, 5, '#5a4a3a');
  if (v % 2) p.set(8, 3, '#8ad0f0'); // しずく
}
function lakeLow(p, v) {
  // 水が へって 出た 湖の そこ（ひびわれた どろ・小さな 水たまり）
  p.rect(0, 0, 16, 16, '#9a8a6a');
  p.hline(2, 8, 5, '#7a6a4e'); p.vline(8, 5, 10, '#7a6a4e'); p.hline(8, 13, 10, '#7a6a4e');
  if (v % 3 === 0) p.ellipse(4, 12, 2.5, 1.3, '#6a9ab8');
  if (v % 4 === 2) { p.set(12, 3, '#c8b89a'); p.set(13, 3, '#c8b89a'); }
}
function mural(p, v) {
  // 古い かべ絵（青い 湖と 大きな 竜）。4まい ならべて 1まいの 絵（v で 場所を かえない ように x で 切る）
  p.rect(0, 0, 16, 16, '#6a5a48');
  p.rect(1, 1, 14, 14, '#c8b898');
  p.ellipse(8, 11, 7, 3, '#4a8ac8'); p.ellipse(8, 11, 5, 2, '#6aaae0');
  // 竜の くび
  p.vline(8, 3, 9, '#3a6a5a'); p.vline(9, 3, 9, '#3a6a5a'); p.ellipse(9, 3, 2.5, 1.6, '#3a6a5a'); p.set(10, 3, '#f0e040');
  if (v % 2) { p.set(3, 4, '#f0c040'); p.set(13, 5, '#f0c040'); } // 古い 金の 星
  p.hline(1, 14, 14, '#8a7a5a');
}
export const PROMISE_FRAMES12D = 2;
function promise(p, v, f) {
  // 約束の 石（白い 石に 水の しずくの しるし。しずくが きらっと 光る）
  p.rect(0, 0, 16, 16, '#c8c8c0'); p.hline(0, 15, 15, '#a8a8a0');
  p.rect(3, 2, 10, 13, '#e8e8e0'); p.hline(3, 12, 2, '#ffffff'); p.vline(12, 2, 14, '#b8b8b0');
  p.ellipse(8, 9, 3, 3.2, '#4a9ad8'); p.set(8, 5, '#4a9ad8'); p.set(8, 6, '#4a9ad8'); p.vline(7, 6, 7, '#4a9ad8'); p.vline(9, 6, 7, '#4a9ad8');
  p.set(7, 8, f ? '#ffffff' : '#c8ecfa');
}

export const C12D_PAINTERS = {
  [T.C12D_ROCK_FLOOR]: (p, v) => rockFloor(p, v),
  [T.C12D_ROCK_WALL]: (p, v) => rockWall(p, v),
  [T.C12D_FALL]: (p, v, f) => fall(p, v, f),
  [T.C12D_FALL_BACK]: (p, v, f) => fallBack(p, v, f),
  [T.C12D_HANDLE]: (p, v) => handle(p, v, false),
  [T.C12D_HANDLE_ON]: (p, v) => handle(p, v, true),
  [T.C12D_STEP_STONE]: (p, v) => stepStone(p, v),
  [T.C12D_CAVE_MOUTH]: (p, v) => caveMouth(p, v),
  [T.C12D_LAKE_LOW]: (p, v) => lakeLow(p, v),
  [T.C12D_MURAL]: (p, v) => mural(p, v),
  [T.C12D_PROMISE]: (p, v, f) => promise(p, v, f),
};
export const C12D_FRAMES = { [T.C12D_FALL]: FALL_FRAMES12D, [T.C12D_FALL_BACK]: FALL_BACK_FRAMES12D, [T.C12D_PROMISE]: PROMISE_FRAMES12D };
export const C12D_SPEED = { [T.C12D_FALL]: 130, [T.C12D_FALL_BACK]: 400, [T.C12D_PROMISE]: 700 };

// ───── 2.5D ─────
// 石の 道・湖の そこは 少し ひくい
export const C12D_FLOOR_H = { [T.C12D_STEP_STONE]: -0.1, [T.C12D_LAKE_LOW]: -0.14, [T.C12D_CAVE_MOUTH]: -0.04 };
export function c12dBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C12D_ROCK_WALL: return { h: 1.6, top: t(), side: t() };
    case T.C12D_FALL: return { h: 1.8, top: t(), side: t() };
    case T.C12D_HANDLE: case T.C12D_HANDLE_ON: return { h: 0.6, top: t(), side: ['t', T.C12D_ROCK_WALL, v, 0] };
    case T.C12D_MURAL: return { h: 1.6, top: ['t', T.C12D_ROCK_WALL, v, 0], side: t() };
    case T.C12D_PROMISE: return { h: 1.1, top: t(), side: t() };
    default: return null;
  }
}
export const C12D_PROPS = {};
export const C12D_PROPS_KEEP = new Set();
export const C12D_THEMES = {};
