// 第4部 第2章 第4幕「四つの王の約束」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第127回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 14）
// ・まんなかの 湖: さん橋（951）/ 小さな 船（952。水の 上）/ 外から 見た 四つ角の 塔（953）/ からっぽの 谷の きり（954。2コマ）・何も ない 地面（955）
// ・四つ角の 塔: ゆか（956）/ かべ（957）/ しるしの 台（958。から）・しるしを のせた 台（959〜962。水・実り・明かり・風）/
//   閉じた 階段の 石（963）/ 4つの 国の 思い出（964〜967。ふん水・麦の かご・ランプ・小さな 風車）/ 閉じた とびら（968）
// ・塔の 上の 円い 部屋: ゆか（969）/ かべ（970）/ 話し合いの 机（971・974〜976。2×2 で 1つの 円）/ 窓（972）/ 四つの 色の じゅうたん（973）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=c9e8253a83bc';
import { prand } from './pixel.js?v=c9e8253a83bc';

export const ANIM_FRAMES13D = 2;
// 4つの 国の 色（水・実り・明かり・風）
const KC = { water: '#4a9ae0', food: '#e0a83a', light: '#f8e070', wind: '#6ad8b8' };
const WD = { d: '#5a3a22', b: '#8a6038', l: '#c09060' };
function water(p, v, f = 0) {
  p.rect(0, 0, 16, 16, '#3a7ac8');
  const r = prand(v * 5 + 2);
  for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 12), y = Math.floor(r() * 14) + 1; p.hline(x + (f % 2), x + 3 + (f % 2), y, '#6aa8e8'); }
}
function pier(p, v) {
  p.rect(0, 0, 16, 16, WD.b);
  for (const y of [3, 7, 11, 15]) p.hline(0, 15, y, WD.d);
  p.set(4 + (v % 3), 1, WD.l); p.set(10, 9, WD.l);
  p.vline(0, 0, 15, '#4a2a18'); p.vline(15, 0, 15, '#4a2a18');
}
function boat(p, v) {
  water(p, v);
  p.ellipse(8, 9, 7, 4, '#6a4022'); p.ellipse(8, 8, 6, 3, WD.l);
  p.hline(3, 12, 8, WD.b); p.rect(7, 2, 1, 6, '#e8e0d0'); p.rect(8, 3, 4, 3, '#f4f0e8'); // 小さな 帆
}
function towerOuter(p, v) {
  p.rect(0, 0, 16, 16, '#c8c0b0');
  for (const [x, y, w] of [[0, 4, 7], [8, 4, 8], [3, 9, 9], [0, 14, 16]]) p.hline(x, x + w - 1, y, '#a8a090');
  // 四つの 国の 色の 小さな 旗
  const k = [KC.water, KC.food, KC.light, KC.wind][v % 4];
  if (v % 3 === 0) { p.vline(7, 1, 6, '#5a4a3a'); p.rect(8, 1, 4, 3, k); }
}
function mist(p, v, f) {
  p.rect(0, 0, 16, 16, '#d8d8e4');
  const r = prand(v * 9 + 4);
  for (let i = 0; i < 4; i++) p.ellipse(2 + Math.floor(r() * 12) + (f % 2), 2 + Math.floor(r() * 12), 4, 1.6, '#f4f4fa');
}
function valley(p, v) {
  p.rect(0, 0, 16, 16, '#9a9488');
  const r = prand(v * 7 + 6);
  for (let i = 0; i < 5; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), r() < 0.5 ? '#8a8478' : '#aaa498');
  if (v % 5 === 2) { p.hline(4, 9, 11, '#7a7468'); p.set(8, 10, '#7a7468'); } // ひび
}
const TW = { b: '#c8c0b0', ln: '#a8a090', l: '#e0d8c8', d: '#6a6a7a', dd: '#4a4a5a' };
function floor(p, v) {
  p.rect(0, 0, 16, 16, TW.b);
  for (const y of [0, 8]) p.hline(0, 15, y, TW.ln);
  p.vline(v % 2 ? 5 : 10, 0, 7, TW.ln); p.vline(v % 2 ? 12 : 3, 8, 15, TW.ln);
  if (v % 6 === 1) p.set(7, 4, TW.l);
}
function wall(p, v) {
  p.rect(0, 0, 16, 16, TW.d);
  for (const [x, y, w] of [[0, 3, 7], [8, 3, 8], [3, 8, 9], [0, 13, 6], [7, 13, 9]]) { p.hline(x, x + w - 1, y, '#7a7a8a'); p.hline(x, x + w - 1, y + 2, TW.dd); }
  if (v % 4 === 2) p.set(5, 10, '#9a9aaa');
}
// しるしの 台（color … のせた しるしの 色。null は から）
function pedestal(p, color) {
  floor(p, 0);
  p.rect(3, 9, 10, 6, '#8a8a9a'); p.hline(3, 12, 9, '#b8b8c8'); p.rect(5, 6, 6, 3, '#a8a8b8');
  if (color) {
    p.ellipse(8, 4, 3, 3, color); p.set(7, 3, '#ffffff');
    for (const [x, y] of [[2, 2], [13, 2], [1, 7], [14, 7]]) p.set(x, y, color); // 光
  } else {
    p.ellipse(8, 5, 2, 1, '#6a6a7a'); // くぼみ
  }
}
function stairShut(p) {
  floor(p, 0);
  p.rect(1, 1, 14, 14, '#8a8a9a'); p.rect(2, 2, 12, 12, '#9a9aaa');
  // 四つの 色の 小さな 星（しるしの もよう）
  p.set(5, 5, KC.water); p.set(10, 5, KC.food); p.set(5, 10, KC.light); p.set(10, 10, KC.wind); p.set(7, 7, '#e8e8f0'); p.set(8, 8, '#e8e8f0');
}
function decoWater(p, f) {
  floor(p, 1);
  p.ellipse(8, 11, 6, 3, '#8a8a9a'); p.ellipse(8, 11, 5, 2, KC.water);
  p.vline(8, 4, 10, '#9a9aaa'); p.set(8, 3 - (f % 2), '#bfe0f8'); p.set(7, 5, '#bfe0f8'); p.set(9, 5 + (f % 2), '#bfe0f8');
}
function decoFood(p) {
  floor(p, 1);
  p.ellipse(8, 12, 6, 3, '#8a5a2a'); p.rect(3, 9, 10, 3, '#a87038');
  for (const [x, y, c] of [[5, 8, '#d83a3a'], [8, 7, '#f0c040'], [11, 8, '#8ac83a'], [7, 9, '#e8782a']]) { p.set(x, y, c); p.set(x + 1, y, c); }
  for (const x of [4, 6, 10, 12]) p.vline(x, 3, 8, '#e8c060'); // 麦
}
function decoLight(p, f) {
  floor(p, 1);
  p.rect(7, 8, 2, 7, '#5a4a3a'); p.rect(5, 3, 6, 5, '#3a3a4a');
  p.rect(6, 4, 4, 3, f % 2 ? KC.light : '#f8d050'); p.set(7, 4, '#ffffff');
  if (f % 2) { p.set(3, 4, '#fff4b0'); p.set(12, 5, '#fff4b0'); }
}
function decoWind(p, f) {
  floor(p, 1);
  p.rect(6, 7, 4, 8, '#e8e0d0'); p.vline(6, 7, 14, '#c8c0b0');
  const arms = f % 2 ? [[1, -1], [1, 1], [-1, 1], [-1, -1]] : [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const [dx, dy] of arms) for (let k = 1; k <= 4; k++) p.set(8 + dx * k, 5 + dy * k, k > 1 ? KC.wind : WD.d);
  p.set(8, 5, WD.d);
}
function doorShut(p) {
  p.rect(0, 0, 16, 16, '#5a5a6a');
  for (const x of [3, 7, 11]) p.vline(x, 0, 15, '#4a4a5a');
  p.hline(0, 15, 2, '#3a3a4a'); p.hline(0, 15, 13, '#3a3a4a');
  p.ellipse(8, 8, 2, 2, KC.light); p.set(8, 7, '#ffffff');
}
function roundFloor(p, v) {
  p.rect(0, 0, 16, 16, '#d8d0c0');
  for (const y of [0, 8]) p.hline(0, 15, y, '#c0b8a8');
  p.vline(v % 2 ? 4 : 11, 0, 7, '#c0b8a8'); p.vline(v % 2 ? 12 : 3, 8, 15, '#c0b8a8');
}
function roundWall(p, v) {
  p.rect(0, 0, 16, 16, '#7a7488');
  for (const [x, y, w] of [[0, 4, 8], [9, 4, 7], [4, 10, 9]]) { p.hline(x, x + w - 1, y, '#8a8498'); p.hline(x, x + w - 1, y + 2, '#5a5468'); }
  if (v % 4 === 0) p.rect(6, 13, 4, 3, [KC.water, KC.food, KC.light, KC.wind][(v >> 2) % 4]); // 四つの 国の 色の かざり
}
// 円い 机（2×2 で 1つの 円。qx・qy … 左上から 何マスめか）
function table(p, v, qx, qy) {
  roundFloor(p, v);
  const ox = -16 * qx, oy = -16 * qy;
  p.ellipse(16 + ox, 17 + oy, 15, 13.5, '#5a3a22'); p.ellipse(16 + ox, 16 + oy, 14.5, 13, '#8a5a3a'); p.ellipse(16 + ox, 16 + oy, 11, 9.5, '#a87048');
  // 四つの 国の 約束の 紙（それぞれの 席の 前）
  const c = [KC.water, KC.food, KC.light, KC.wind][qy * 2 + qx];
  p.rect(qx ? 3 : 9, qy ? 3 : 9, 4, 3, '#f4ecd8'); p.set(qx ? 4 : 10, qy ? 4 : 10, c);
}
function windowWall(p, v) {
  roundWall(p, v);
  p.rect(4, 3, 8, 9, '#9ad0f0'); p.rect(4, 3, 8, 1, '#4a4458'); p.vline(7, 3, 11, '#4a4458');
  p.hline(5, 6, 9, '#3a7ac8'); p.hline(9, 11, 10, '#3a7ac8'); p.set(5, 5, '#ffffff'); // 湖と 空
}
function rug(p, v) {
  p.rect(0, 0, 16, 16, '#a85a8a');
  p.vline(1, 0, 15, '#f2c14e'); p.vline(14, 0, 15, '#f2c14e');
  const c = [KC.water, KC.food, KC.light, KC.wind][v % 4];
  p.rect(6, 6, 4, 4, c); p.set(7, 7, '#ffffff');
}

export const C13D_PAINTERS = {
  [T.C13D_PIER]: (p, v) => pier(p, v),
  [T.C13D_BOAT]: (p, v) => boat(p, v),
  [T.C13D_TOWER_OUTER]: (p, v) => towerOuter(p, v),
  [T.C13D_MIST]: (p, v, f) => mist(p, v, f),
  [T.C13D_VALLEY]: (p, v) => valley(p, v),
  [T.C13D_FLOOR]: (p, v) => floor(p, v),
  [T.C13D_WALL]: (p, v) => wall(p, v),
  [T.C13D_PEDESTAL]: (p) => pedestal(p, null),
  [T.C13D_PED_WATER]: (p) => pedestal(p, KC.water),
  [T.C13D_PED_FOOD]: (p) => pedestal(p, KC.food),
  [T.C13D_PED_LIGHT]: (p) => pedestal(p, KC.light),
  [T.C13D_PED_WIND]: (p) => pedestal(p, KC.wind),
  [T.C13D_STAIR_SHUT]: (p) => stairShut(p),
  [T.C13D_DECO_WATER]: (p, v, f) => decoWater(p, f),
  [T.C13D_DECO_FOOD]: (p) => decoFood(p),
  [T.C13D_DECO_LIGHT]: (p, v, f) => decoLight(p, f),
  [T.C13D_DECO_WIND]: (p, v, f) => decoWind(p, f),
  [T.C13D_DOOR_SHUT]: (p) => doorShut(p),
  [T.C13D_ROUND_FLOOR]: (p, v) => roundFloor(p, v),
  [T.C13D_ROUND_WALL]: (p, v) => roundWall(p, v),
  [T.C13D_TABLE]: (p, v) => table(p, v, 0, 0),
  [T.C13D_TABLE_NE]: (p, v) => table(p, v, 1, 0),
  [T.C13D_TABLE_SW]: (p, v) => table(p, v, 0, 1),
  [T.C13D_TABLE_SE]: (p, v) => table(p, v, 1, 1),
  [T.C13D_WINDOW]: (p, v) => windowWall(p, v),
  [T.C13D_RUG]: (p, v) => rug(p, v),
};
const ANIM = [T.C13D_MIST, T.C13D_DECO_WATER, T.C13D_DECO_LIGHT, T.C13D_DECO_WIND];
export const C13D_FRAMES = Object.fromEntries(ANIM.map((id) => [id, ANIM_FRAMES13D]));
export const C13D_SPEED = Object.fromEntries(ANIM.map((id) => [id, id === T.C13D_MIST ? 700 : 320]));

// ───── 2.5D ─────
// 船は 水の 高さに（少し ひくく）
export const C13D_FLOOR_H = { [T.C13D_BOAT]: -0.08 };
export function c13dBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C13D_WALL: case T.C13D_ROUND_WALL: case T.C13D_WINDOW: return { h: 1.6, top: ['t', id === T.C13D_WALL ? T.C13D_WALL : T.C13D_ROUND_WALL, v, 0], side: t(), south: t() };
    case T.C13D_TOWER_OUTER: return { h: 2.2, top: t(), side: t(), south: t() };
    case T.C13D_DOOR_SHUT: return { h: 1.6, top: t(), side: t() };
    case T.C13D_STAIR_SHUT: return { h: 0.2, top: t(), side: t() };
    case T.C13D_MIST: return { h: 1.2, top: t(), side: t() };
    case T.C13D_PEDESTAL: case T.C13D_PED_WATER: case T.C13D_PED_FOOD: case T.C13D_PED_LIGHT: case T.C13D_PED_WIND: return { h: 0.6, top: t(), side: t() };
    case T.C13D_TABLE: case T.C13D_TABLE_NE: case T.C13D_TABLE_SW: case T.C13D_TABLE_SE: return { h: 0.55, top: t(), side: t() };
    case T.C13D_DECO_FOOD: return { h: 0.5, top: t(), side: t() };
    default: return null;
  }
}
// たてた もの（ふん水・ランプ・小さな 風車。うしろは すける。1コマ）
const lampProp = [16, 26, (p) => {
  p.ellipse(8, 25, 5, 1, '#0a0810');
  p.rect(7, 10, 2, 15, '#5a4a3a'); p.rect(4, 3, 8, 7, '#3a3a4a'); p.rect(5, 4, 6, 5, KC.light); p.set(6, 5, '#ffffff');
}];
const millProp = [16, 26, (p) => {
  p.ellipse(8, 25, 5, 1, '#0a0810');
  p.rect(5, 12, 6, 13, '#e8e0d0'); p.vline(5, 12, 24, '#c8c0b0');
  for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) for (let k = 1; k <= 5; k++) p.set(8 + dx * k, 8 + dy * k, k > 1 ? KC.wind : WD.d);
  p.set(8, 8, WD.d);
}];
const fountainProp = [16, 22, (p) => {
  p.ellipse(8, 20, 7, 2, '#8a8a9a'); p.ellipse(8, 19, 6, 1.6, KC.water);
  p.rect(7, 8, 2, 11, '#9a9aaa'); p.ellipse(8, 7, 3, 1.5, '#bfe0f8'); p.set(8, 4, '#bfe0f8'); p.set(6, 6, '#bfe0f8'); p.set(10, 6, '#bfe0f8');
}];
export const C13D_PROPS = { [T.C13D_DECO_LIGHT]: lampProp, [T.C13D_DECO_WIND]: millProp, [T.C13D_DECO_WATER]: fountainProp };
export const C13D_PROPS_KEEP = new Set(Object.keys(C13D_PROPS).map(Number));
export const C13D_THEMES = {};
