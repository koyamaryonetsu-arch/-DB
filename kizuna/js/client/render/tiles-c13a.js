// 第4部 第2章 第1幕「食べ物の国」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第124回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 11）
// ・大食料庫: ゆか（861。板と わら）/ かべ（862。石と 太い はり）/ たる（863）/ つぼ（864）/ パンの 山（865）
// ・ハーベスタ: まつりの 屋台（866）/ 料理くらべの 舞台（867）/ 閉じた 南の 大門（868）/ 実りの 玉座（876）
// ・実りの道・ワラビ村: 麦畑（869。2コマ）/ かれた 畑（870）/ 実った 畑（871）/ 森の 洞窟を ふさぐ いばら（873）
// ・森の 洞窟: ごちそうの 山（872）/ ゆか（874）/ かべ（875）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=a6da5a1da926';
import { prand } from './pixel.js?v=a6da5a1da926';

const WOOD = { d: '#5a3a1e', b: '#a8865a', l: '#c8a678', straw: '#e8d088' };
function storeFloor(p, v) {
  p.rect(0, 0, 16, 16, WOOD.b);
  for (const y of [3, 7, 11, 15]) p.hline(0, 15, y, '#8a6a42');
  p.vline((v * 5) % 16, 0, 3, '#8a6a42'); p.vline((v * 3 + 7) % 16, 8, 11, '#8a6a42');
  const r = prand(v * 7 + 1);
  for (let i = 0; i < 3; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); p.hline(x, x + 2, y, WOOD.straw); }
}
function storeWall(p, v) {
  p.rect(0, 0, 16, 16, '#5a4a3a');
  for (const [x, y, w] of [[0, 2, 7], [8, 2, 8], [3, 7, 9], [0, 12, 6], [7, 12, 9]]) { p.hline(x, x + w - 1, y, '#7a6a58'); p.hline(x, x + w - 1, y + 3, '#3a2e24'); }
  if (v % 3 === 0) { p.rect(0, 0, 16, 2, WOOD.d); p.hline(0, 15, 0, '#7a5a3a'); } // 太い はり
}
function barrel(p, v) {
  storeFloor(p, v);
  p.ellipse(8, 9, 6, 6.5, '#8a5a2a'); p.ellipse(8, 9, 4.5, 6, '#a8783a');
  p.hline(2, 13, 5, '#4a3a2a'); p.hline(2, 13, 12, '#4a3a2a');
  p.ellipse(8, 3.5, 5, 1.6, '#c89a5a'); p.set(8, 3, WOOD.straw);
}
function jar(p, v) {
  storeFloor(p, v);
  p.ellipse(8, 10, 5.5, 5, '#b87a4a'); p.ellipse(7, 9, 3, 3, '#d89a6a');
  p.rect(5, 3, 6, 3, '#a86a3a'); p.hline(4, 11, 3, '#8a5a2a');
  if (v % 2) p.set(9, 4, '#f0c040'); // はちみつ
}
function bread(p, v) {
  storeFloor(p, v);
  for (const [x, y, rx] of [[5, 11, 4], [11, 11, 4], [8, 7, 4.5], [8, 3.5, 3]]) { p.ellipse(x, y, rx, 2.8, '#c8883a'); p.ellipse(x, y - 1, rx - 1, 1.6, '#e8b860'); }
  p.set(6, 10, '#f4e0a8'); p.set(9, 6, '#f4e0a8');
}
function stall(p, v) {
  // 屋台（赤と 白の やね・台の 上に 食べ物）
  p.rect(0, 0, 16, 16, '#c8b898');
  for (let x = 0; x < 16; x += 4) p.rect(x, 0, 2, 5, '#d84a3a'), p.rect(x + 2, 0, 2, 5, '#f4f0e8');
  p.hline(0, 15, 5, '#8a2a20');
  p.rect(1, 9, 14, 6, '#8a5a32'); p.hline(1, 14, 9, '#b8885a');
  const foods = [['#e84a3a', '#f0a040'], ['#8ad04a', '#f0d040'], ['#e8b860', '#c8883a'], ['#f0e0c0', '#e8783a']][v % 4];
  p.ellipse(5, 8, 2.5, 1.6, foods[0]); p.ellipse(11, 8, 2.5, 1.6, foods[1]);
}
function stage(p, v) {
  p.rect(0, 0, 16, 16, '#c89a5a');
  for (const y of [0, 5, 10, 15]) p.hline(0, 15, y, '#a87a42');
  if (v % 3 === 1) { p.set(4, 2, '#e84a3a'); p.set(11, 7, '#f0c040'); p.set(6, 12, '#4a8ad8'); } // 紙ふぶき
}
function gateShut(p) {
  // 閉じた 大きな 木の 門（鉄の 帯）
  p.rect(0, 0, 16, 16, '#6a4a2a');
  for (const x of [3, 7, 11]) p.vline(x, 0, 15, '#4a321a');
  p.hline(0, 15, 3, '#3a3a40'); p.hline(0, 15, 12, '#3a3a40');
  for (const x of [2, 13]) { p.set(x, 3, '#8a8a90'); p.set(x, 12, '#8a8a90'); }
  p.rect(6, 7, 4, 2, '#2a2a30');
}
export const WHEAT_FRAMES13A = 2;
function wheat(p, v, f) {
  p.rect(0, 0, 16, 16, '#c8a848');
  const r = prand(v * 11 + 3);
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(r() * 15), y = 4 + Math.floor(r() * 10), lean = f ? 1 : 0;
    p.vline(x, y, y + 3, '#a8883a'); p.set(x + lean, y - 1, '#f0d870'); p.set(x + lean, y - 2, '#f0d870');
  }
}
function fieldDry(p, v) {
  p.rect(0, 0, 16, 16, '#9a7a5a');
  for (const y of [2, 6, 10, 14]) p.hline(0, 15, y, '#7a5a3e');
  if (v % 2) { p.set(4, 4, '#6a5a3a'); p.set(5, 3, '#6a5a3a'); } // かれた 草
  if (v % 3 === 0) { p.set(11, 8, '#b89a6a'); p.set(12, 9, '#b89a6a'); } // ひび
}
function fieldRipe(p, v) {
  p.rect(0, 0, 16, 16, '#7a5a3e');
  for (const y of [2, 6, 10, 14]) p.hline(0, 15, y, '#5a4228');
  for (const [x, y] of [[3, 1], [9, 1], [6, 5], [12, 5], [3, 9], [9, 9], [6, 13], [12, 13]]) {
    p.set(x, y, '#6ac84a'); p.set(x - 1, y - 1, '#4aa83a'); p.set(x + 1, y - 1, '#4aa83a');
    if ((x + y + v) % 5 === 0) p.set(x, y - 1, '#e84a3a'); // 実
  }
}
function feast(p, v) {
  // ごちそうの 山（パン・くだもの・お肉。大きめの かたまりを 少し）
  p.rect(0, 0, 16, 16, '#b8864a');
  const r = prand(v * 13 + 5);
  const cols = [['#e8b860', '#f4e0a8'], ['#e84a3a', '#ff8a7a'], ['#8ad04a', '#c8f08a'], ['#c8783a', '#e8a86a'], ['#a84ad8', '#d08af0']];
  for (let i = 0; i < 4; i++) {
    const [c, l] = cols[Math.floor(r() * cols.length)];
    const x = 3 + Math.floor(r() * 10), y = 3 + Math.floor(r() * 10);
    p.ellipse(x, y, 3, 2.4, c); p.set(x - 1, y - 1, l);
  }
}
function thorn(p, v) {
  p.rect(0, 0, 16, 16, '#2a3a1a');
  const r = prand(v * 3 + 9);
  for (let i = 0; i < 6; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); p.hline(x, x + 3, y, '#4a6a2a'); p.set(x + 1, y - 1, '#8a6a3a'); p.set(x + 3, y + 1, '#8a6a3a'); }
  p.set(7, 7, '#c83a5a'); // 小さな 花
}
function caveFloor(p, v) {
  p.rect(0, 0, 16, 16, '#6a5a42');
  const r = prand(v * 7 + 4);
  for (let i = 0; i < 5; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), r() < 0.5 ? '#8a7a5a' : '#4a3e2a');
  if (v % 4 === 1) { p.set(10, 4, '#5a8a3a'); p.set(11, 4, '#5a8a3a'); } // こけ
  if (v % 5 === 2) { p.set(4, 11, '#8a5a2a'); p.set(5, 11, '#a87a3a'); } // どんぐり
}
function caveWall(p, v) {
  p.rect(0, 0, 16, 16, '#3a3226');
  p.hline(0, 15, 0, '#5a4e3a');
  for (const [x, y, w] of [[1, 4, 6], [8, 8, 7], [2, 12, 8]]) { p.hline(x, x + w - 1, y, '#4a4030'); p.hline(x, x + w - 1, y + 1, '#2a2418'); }
  if (v % 3 === 0) { p.vline(5, 0, 7, '#6a4a2a'); p.set(4, 7, '#6a4a2a'); p.set(6, 8, '#6a4a2a'); } // 根っこ
}
function throne(p) {
  p.rect(0, 0, 16, 16, '#9a8a7a');
  p.rect(2, 1, 12, 14, '#d8a83a'); p.rect(4, 4, 8, 9, '#c83a3a');
  p.hline(2, 13, 1, '#f0d870'); p.set(4, 2, '#f0d870'); p.set(11, 2, '#f0d870'); // 麦の 穂の かざり
  p.ellipse(8, 2, 1.5, 1.2, '#e84a3a'); // りんご
}

export const C13A_PAINTERS = {
  [T.C13A_STORE_FLOOR]: (p, v) => storeFloor(p, v),
  [T.C13A_STORE_WALL]: (p, v) => storeWall(p, v),
  [T.C13A_BARREL]: (p, v) => barrel(p, v),
  [T.C13A_JAR]: (p, v) => jar(p, v),
  [T.C13A_BREAD]: (p, v) => bread(p, v),
  [T.C13A_STALL]: (p, v) => stall(p, v),
  [T.C13A_STAGE]: (p, v) => stage(p, v),
  [T.C13A_GATE_SHUT]: (p) => gateShut(p),
  [T.C13A_WHEAT]: (p, v, f) => wheat(p, v, f),
  [T.C13A_FIELD_DRY]: (p, v) => fieldDry(p, v),
  [T.C13A_FIELD_RIPE]: (p, v) => fieldRipe(p, v),
  [T.C13A_FEAST]: (p, v) => feast(p, v),
  [T.C13A_THORN]: (p, v) => thorn(p, v),
  [T.C13A_CAVE_FLOOR]: (p, v) => caveFloor(p, v),
  [T.C13A_CAVE_WALL]: (p, v) => caveWall(p, v),
  [T.C13A_THRONE]: (p) => throne(p),
};
export const C13A_FRAMES = { [T.C13A_WHEAT]: WHEAT_FRAMES13A };
export const C13A_SPEED = { [T.C13A_WHEAT]: 900 };

// ───── 2.5D ─────
// 畑は 少し ひくい
export const C13A_FLOOR_H = { [T.C13A_FIELD_DRY]: -0.04, [T.C13A_FIELD_RIPE]: -0.04 };
export function c13aBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C13A_STORE_WALL: return { h: 1.6, top: t(), side: t() };
    case T.C13A_CAVE_WALL: return { h: 1.6, top: t(), side: t() };
    case T.C13A_BARREL: case T.C13A_JAR: return { h: 0.8, top: t(), side: t() };
    case T.C13A_BREAD: return { h: 0.7, top: t(), side: t() };
    case T.C13A_STALL: return { h: 1.0, top: t(), side: t() };
    case T.C13A_GATE_SHUT: return { h: 1.6, top: t(), side: t() };
    case T.C13A_FEAST: return { h: 1.2, top: t(), side: t() };
    case T.C13A_THORN: return { h: 0.9, top: t(), side: t() };
    case T.C13A_THRONE: return { h: 1.1, top: t(), side: t() };
    default: return null;
  }
}
export const C13A_PROPS = {};
export const C13A_PROPS_KEEP = new Set();
export const C13A_THEMES = {};
