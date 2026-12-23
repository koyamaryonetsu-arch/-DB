// 第4部 第3章 第1幕「霧の向こう」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第140回 A班。かりの 絵 … C班の 絵が できたら さしかえる）
// ※ ネタバレ注意（docs/plan-part4.md の 16）
// ・湖の 南の 岸: 小さな 石の 台（981）
// ・谷の 村: 長い 食卓（982〜986。お皿・ぬれた お皿・ランプ・よごれた お皿・ふた付きの おわん）/ 大皿の 台（987〜995。3×3）/ 家と 外の 物（999〜1009）/ 大倉の 外（1010）
// ・谷の 道: 道しるべ（996・997）・石の いす（998）
// ・大倉: ゆか・かべ・木箱・台・とびら・かじった 板かべ・屋根うら（1011〜1020）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js';
import { prand } from './pixel.js';

export const ANIM_FRAMES14A = 2;
const WD = { dd: '#4a2e1a', d: '#6a4526', b: '#96683a', l: '#c08c54', hl: '#e0b47c' };
const PL = { d: '#b8b4c0', b: '#f4f2ee', l: '#ffffff', r: '#8ab0d8' };
const ST = { d: '#76705e', b: '#a49c88', l: '#cac2ac', hl: '#e6e0cc', moss: '#7a9a5a', mossD: '#5a7a42' };
const FL = { b: '#b88a58', ln: '#96683a', l: '#cea474' };
function woodFloor(p, v) {
  p.rect(0, 0, 16, 16, FL.b);
  for (const y of [3, 7, 11, 15]) p.hline(0, 15, y, FL.ln);
  p.vline(v % 2 ? 5 : 11, 0, 2, FL.ln); p.vline(v % 2 ? 12 : 3, 4, 6, FL.ln); p.vline(v % 2 ? 4 : 9, 8, 10, FL.ln); p.vline(v % 2 ? 10 : 6, 12, 14, FL.ln);
}
function stone(p, v) {
  p.rect(0, 0, 16, 16, '#c8bfa8');
  for (const y of [0, 8]) p.hline(0, 15, y, '#aea48c');
  p.vline(v % 2 ? 5 : 10, 0, 7, '#aea48c'); p.vline(v % 2 ? 12 : 3, 8, 15, '#aea48c');
  if (v % 5 === 1) p.set(7, 4, '#ddd6c2');
}
// 食卓の 板（白い 布の はし）
function cloth(p) {
  p.rect(0, 0, 16, 16, '#f6eede');
  p.vline(0, 0, 15, '#d8ccb4'); p.vline(15, 0, 15, '#d8ccb4');
  p.hline(0, 15, 15, '#e6dcc6');
  for (let y = 2; y < 16; y += 5) p.set(1, y, '#c8a878');
}
function plate(p, x, y, r, o = {}) {
  p.ellipse(x, y + 0.6, r + 0.4, r * 0.86 + 0.4, '#c4b89c');
  p.ellipse(x, y, r, r * 0.86, PL.b);
  p.ellipse(x, y, r - 1.2, (r - 1.2) * 0.86, o.in || '#e4e2e0');
  p.ellipse(x, y, r - 2, (r - 2) * 0.86, o.in2 || PL.l);
  if (o.ring) { p.set(Math.round(x - r + 1), y, o.ring); p.set(Math.round(x + r - 1), y, o.ring); p.set(x, Math.round(y - r + 2), o.ring); }
  p.set(Math.round(x - 1), Math.round(y - 1), '#ffffff');
}
const RINGS = ['#5a9ae0', '#e0a83a', '#e86a5a', '#6ab88a', null, '#b080d0'];
function table(p, v) {
  cloth(p);
  plate(p, 8, 8, 4.6, { ring: RINGS[v % 6] });
  // スプーン・はし
  if (v % 3 === 0) { p.vline(14, 5, 11, '#b8b4c0'); p.set(14, 4, '#d8d4e0'); } else if (v % 3 === 1) { p.vline(13, 4, 11, WD.b); p.vline(14, 4, 11, WD.l); }
  if (v % 7 === 3) { p.vline(3, 1, 4, '#5a9a4a'); p.set(3, 0, '#f08cb0'); p.set(2, 1, '#f08cb0'); p.set(4, 1, '#f08cb0'); } // 花
}
function tableWet(p, f) {
  cloth(p);
  plate(p, 8, 8, 5, { in: '#c8dcf0', in2: '#e8f4ff' });
  p.set(6, 6, '#ffffff'); p.set(10, 9, '#8ac0f0'); p.set(9, 5, '#a8d4f8');
  p.set(12, 12 + (f % 2), '#6ab0f0'); p.set(12, 13 + (f % 2), '#8ac8ff'); // しずく
  if (f % 2) { p.set(4, 3, '#ffffff'); p.set(3, 4, '#ffffff'); p.set(5, 4, '#ffffff'); }
}
function lampOn(p, f) {
  p.rect(6, 11, 5, 2, '#5a4a3a'); p.rect(5, 12, 7, 1, '#3a2e24');
  p.rect(6, 4, 5, 7, f % 2 ? '#ffe89a' : '#ffdc78'); p.rect(7, 5, 3, 5, '#fff8d8');
  p.hline(5, 11, 3, '#5a4a3a'); p.hline(7, 9, 2, '#5a4a3a'); p.set(8, 1, '#8a7a5a');
}
function tableLamp(p, f) { cloth(p); p.ellipse(8, 9, 7, 6, f % 2 ? '#fff0b8' : '#fce8a8'); lampOn(p, f); }
function tableUsed(p, v) {
  cloth(p);
  plate(p, 8, 8, 4.6, { in: '#e8c890', in2: '#f0dcb4' });
  p.set(7, 8, '#b06a3a'); p.set(9, 7, '#c88a4a'); p.set(3 + (v % 9), 13, '#c89a5a'); p.set(12, 3 + (v % 4), '#d8b078'); // パンくず
  p.hline(9, 13, 12, '#b8b4c0');
}
function tableBowl(p) {
  cloth(p);
  p.ellipse(8, 10, 5, 3.4, '#8a3a2a'); p.rect(4, 7, 9, 3, '#a84a34'); p.ellipse(8, 6.6, 4.8, 2.4, '#c86a48'); p.rect(7, 3, 3, 2, '#e08a60');
  p.rect(5, 13, 7, 2, '#fbf6e8'); p.hline(6, 10, 14, '#7a6a5a'); // 札
}
// 大皿の 台（3×3 で 1つの 円。qx・qy … 左上から 何マスめか）
function big(p, v, qx, qy) {
  stone(p, v);
  const cx = 24 - 16 * qx, cy = 24 - 16 * qy;
  p.ellipse(cx, cy + 1.5, 23.4, 21.6, '#6e6856');
  p.ellipse(cx, cy, 23, 21, ST.b); p.ellipse(cx, cy, 21.4, 19.4, ST.l); p.ellipse(cx, cy, 18.4, 16.4, ST.b); p.ellipse(cx, cy, 17.2, 15.2, '#d8d0ba');
  // 何かが のって いた あと（少し 白い 円）と 四つの 色の しるし
  p.ellipse(cx, cy, 11.5, 10, '#e8e2d0'); p.ellipse(cx, cy, 10, 8.6, '#d8d0ba');
  for (const [dx, dy, c] of [[0, -18, '#5a9ae0'], [19, 0, '#e0a83a'], [0, 18, '#f0dc70'], [-19, 0, '#6ad8b8']]) p.ellipse(cx + dx, cy + dy, 1.5, 1.4, c);
  const r = prand(v * 3 + qx + qy * 3);
  for (let i = 0; i < 3; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), '#b8b09a');
}
function standStone(p, item) {
  p.ellipse(8, 14, 6, 1.6, '#4a5a34');
  p.rect(4, 7, 8, 7, ST.b); p.vline(4, 7, 13, ST.d); p.vline(11, 8, 13, ST.d); p.ellipse(8, 7, 5.6, 2.2, ST.l); p.ellipse(8, 6.8, 3.4, 1.2, item || ST.d);
  p.set(5, 12, ST.moss); p.set(6, 13, ST.moss); p.set(10, 13, ST.mossD); p.set(4, 9, ST.moss); p.set(11, 7, ST.moss); p.hline(6, 9, 10, ST.d);
}
function grass(p, v) {
  p.rect(0, 0, 16, 16, '#6aa84a');
  const r = prand(v * 11 + 5);
  for (let i = 0; i < 9; i++) { const x = Math.floor(r() * 16), y = Math.floor(r() * 15); p.set(x, y, '#548e3a'); p.set(x, y + 1, '#82bc5e'); }
}
function mile(p, v) {
  grass(p, v);
  p.ellipse(8, 14, 5, 1.4, '#3e6a2c');
  p.rect(5, 4, 7, 10, ST.b); p.ellipse(8, 4, 3.5, 2.4, ST.l); p.vline(5, 4, 13, ST.hl); p.vline(11, 5, 13, ST.d);
  p.hline(7, 9, 6, ST.d); p.hline(6, 10, 8, ST.d); p.hline(7, 9, 10, ST.d); p.set(5, 13, ST.moss); p.set(6, 13, ST.moss);
}
function post(p, v) {
  grass(p, v);
  p.vline(7, 3, 14, WD.d); p.vline(8, 3, 14, WD.l);
  p.rect(1, 3, 6, 2, '#5a9ae0'); p.rect(9, 3, 6, 2, '#e0a83a'); p.rect(2, 7, 5, 2, '#f0dc70'); p.rect(9, 7, 5, 2, '#6ad8b8');
  p.rect(6, 10, 4, 3, '#f4ecd8'); p.set(7, 12, WD.d); p.set(8, 12, WD.d); p.set(7, 1, WD.l); p.set(8, 1, WD.l);
}
function bench(p, v) { grass(p, v); p.ellipse(8, 13, 6, 1.6, '#3e6a2c'); p.rect(3, 8, 10, 5, ST.b); p.ellipse(8, 8, 5.4, 2.2, ST.l); p.ellipse(8, 8.2, 3, 1.1, ST.b); }
function wash(p, v) {
  woodFloor(p, v);
  p.rect(1, 3, 14, 11, WD.b); p.rect(2, 4, 12, 7, '#7ac0e8'); p.hline(3, 7, 5, '#c8ecff'); p.set(10, 7, '#ffffff'); p.set(12, 9, '#e8f8ff'); p.hline(1, 14, 13, WD.d);
  if (v % 2) { p.ellipse(10, 6, 2, 1.4, '#f4fbff'); p.set(8, 8, '#f4fbff'); }
}
function stool(p, v) { woodFloor(p, v); p.ellipse(8, 13, 5, 1.4, '#6a4a2a'); p.rect(4, 7, 8, 3, WD.l); p.hline(5, 10, 7, WD.hl); p.hline(6, 9, 8, WD.b); p.vline(4, 10, 13, WD.d); p.vline(11, 10, 13, WD.d); }
function wallTop(p) { p.rect(0, 0, 16, 16, '#d8c4a0'); p.hline(0, 15, 15, '#8a6a42'); p.hline(0, 15, 0, '#8a6a42'); }
function clothLine(p, v) {
  woodFloor(p, v);
  p.hline(0, 15, 3, '#8a7a5a');
  for (const [x, c, h] of [[1, '#fbfaf4', 8], [6, '#f0f4fb', 7], [11, '#fbf4ea', 8]]) { p.rect(x, 3, 4, h, c); p.vline(x + 3, 4, h + 2, '#d8d4c8'); p.set(x + 1, 3, WD.b); }
  if (v % 2) p.set(12, 12, '#8ac8ff');
}
function apron(p, v) {
  wallTop(p);
  const h = [11, 9, 7][v % 3], c = ['#e8907a', '#8ab4e0', '#e8c86a'][v % 3];
  p.set(8, 2, WD.dd); p.rect(6, 3, 5, 2, c); p.rect(4, 5, 9, h - 3, c); p.vline(12, 5, h + 1, '#00000030'); p.rect(6, 7, 5, 2, '#fbf6ea');
}
function loom(p, v) {
  woodFloor(p, v);
  p.rect(2, 2, 12, 12, WD.d); p.rect(4, 3, 8, 10, '#f4ecd8');
  ['#5a9ae0', '#e0a83a', '#f0dc70', '#6ad8b8'].forEach((c, i) => p.hline(4, 11, 4 + i * 2, c)); p.hline(2, 13, 12, WD.l);
}
function mirror(p, v) { woodFloor(p, v); p.ellipse(8, 7, 5, 6, WD.d); p.ellipse(8, 7, 4, 5, '#bfe0ea'); p.set(6, 4, '#ffffff'); p.set(7, 5, '#ffffff'); p.set(10, 9, '#8ab8c8'); p.rect(6, 13, 4, 2, WD.d); }
function height(p, v) {
  woodFloor(p, v);
  p.rect(5, 0, 6, 16, WD.b); p.vline(5, 0, 15, WD.hl); p.vline(10, 0, 15, WD.d);
  for (const [y, c] of [[2, '#5a9ae0'], [4, '#e86a5a'], [6, '#e0a83a'], [9, '#6ab88a'], [12, '#f4ecd8']]) p.hline(6, 9, y, c);
}
function toys(p, v) { woodFloor(p, v); p.rect(2, 7, 12, 7, '#c8783a'); p.hline(2, 13, 7, '#e8a868'); p.ellipse(5, 6, 2, 2, '#e85a5a'); p.rect(8, 4, 3, 3, '#5a9ae0'); p.set(12, 5, '#f0dc70'); p.set(12, 6, '#f0dc70'); p.rect(6, 10, 4, 2, '#fbf6ea'); }
function umbrella(p, v) { woodFloor(p, v); p.rect(4, 8, 8, 6, '#6a5a4a'); ['#5a9ae0', '#e0a83a', '#f4f0e8', '#6ab88a'].forEach((c, i) => { p.vline(4 + i * 2, 3, 9, c); p.set(4 + i * 2, 2, WD.d); }); p.hline(4, 11, 8, '#8a7a6a'); }
function bell(p, v) { stone(p, v); p.vline(3, 2, 14, WD.d); p.vline(12, 2, 14, WD.d); p.hline(3, 12, 2, WD.b); p.ellipse(8, 7, 3, 3, '#e8b83a'); p.rect(5, 8, 7, 2, '#d8a028'); p.set(7, 5, '#fff0b0'); p.set(8, 11, '#8a6a1a'); p.vline(8, 12, 13, '#c8b898'); }
function letters(p, v) { grass(p, v); p.vline(8, 9, 15, WD.d); p.rect(3, 3, 10, 7, '#c8563e'); p.hline(3, 12, 3, '#e88a6a'); p.rect(5, 5, 6, 3, '#fbf6ea'); p.set(7, 6, '#c8a878'); p.set(4, 2, '#fbf6ea'); p.set(6, 2, '#f4ecd8'); p.set(9, 2, '#fbf6ea'); p.set(5, 1, '#fbf6ea'); }
function storeOut(p, v) { p.rect(0, 0, 16, 16, '#8a6e4a'); for (const x of [0, 5, 10]) p.vline(x, 0, 15, '#6e5538'); if (v % 4 === 1) { p.rect(3, 4, 9, 8, '#5a4630'); p.vline(7, 4, 11, '#8a6e4a'); p.hline(3, 11, 7, '#8a6e4a'); } p.hline(0, 15, 0, '#a88a62'); }
function storeFloor(p, v) { p.rect(0, 0, 16, 16, '#a88e68'); for (const y of [5, 11]) p.hline(0, 15, y, '#8c7452'); p.vline(v % 2 ? 4 : 11, 0, 4, '#8c7452'); p.vline(v % 2 ? 12 : 6, 6, 10, '#8c7452'); if (v % 6 === 2) { p.set(5, 14, '#c8b080'); p.set(9, 13, '#c8b080'); } }
function storeWall(p, v) { p.rect(0, 0, 16, 16, '#5e4a34'); for (const [x, y, w] of [[0, 3, 7], [8, 3, 8], [3, 8, 9], [0, 13, 6], [7, 13, 9]]) { p.hline(x, x + w - 1, y, '#77603f'); p.hline(x, x + w - 1, y + 2, '#443422'); } if (v % 5 === 2) p.set(5, 10, '#8a7250'); }
function box(p, v, attic) {
  if (attic) woodFloor(p, v); else storeFloor(p, v);
  p.rect(1, 3, 14, 12, WD.b); p.rect(3, 5, 10, 7, '#3e2c1a'); p.hline(1, 14, 3, WD.hl); p.hline(1, 14, 14, WD.dd); p.vline(1, 3, 14, WD.l); p.vline(14, 3, 14, WD.d);
  p.hline(2, 13, 13, WD.l); if (v % 3 === 1) p.rect(6, 12, 4, 2, '#e8dcc0');
}
function keyStand(p, on) { storeFloor(p, 0); p.rect(3, 8, 10, 7, ST.b); p.vline(3, 8, 14, ST.hl); p.vline(12, 9, 14, ST.d); p.ellipse(8, 7.6, 6, 2.6, ST.l); p.ellipse(8, 7.4, 3.6, 1.4, on ? '#f4f0e4' : ST.d); p.hline(6, 9, 11, ST.d); p.hline(5, 10, 13, ST.d); if (on) { for (const [x, y] of [[2, 3], [13, 3], [8, 1], [1, 7], [14, 7]]) p.set(x, y, '#ffe890'); p.ellipse(8, 6, 2.4, 1.4, '#c88a4a'); } }
function doorShut(p) { p.rect(0, 0, 16, 16, '#6a5236'); for (const x of [3, 7, 11, 15]) p.vline(x, 0, 15, '#4e3a24'); p.hline(0, 15, 3, '#8a8078'); p.hline(0, 15, 12, '#8a8078'); p.set(1, 3, '#c8c0b8'); p.set(9, 3, '#c8c0b8'); p.set(1, 12, '#c8c0b8'); p.set(9, 12, '#c8c0b8'); }
function ratWall(p, v) { p.rect(0, 0, 16, 16, '#8a6e46'); for (const y of [4, 9]) p.hline(0, 15, y, '#6a5232'); p.hline(0, 15, 0, '#a88a5c'); if (v % 3 === 0) { p.ellipse(8, 13, 3.4, 3.4, '#2a1c10'); p.set(4, 12, '#c8a878'); p.set(12, 13, '#c8a878'); } else if (v % 3 === 1) { p.set(5, 7, '#c8a878'); p.set(6, 7, '#c8a878'); p.set(5, 6, '#4a3822'); } }
function atticFloor(p, v) { p.rect(0, 0, 16, 16, '#9c8058'); for (const x of [3, 7, 11, 15]) p.vline(x, 0, 15, '#80673f'); p.hline(v % 2 ? 0 : 4, v % 2 ? 2 : 6, 6, '#80673f'); if (v % 7 === 3) p.set(9, 10, '#d8c090'); }
function atticWall(p, v) { p.rect(0, 0, 16, 16, '#4e3e2c'); for (let i = 0; i < 16; i++) { p.set(i, (i + v * 4) % 16, '#6a563c'); p.set(i, (i + v * 4 + 8) % 16, '#3a2e20'); } p.hline(0, 15, 15, '#2e2418'); }
function atticWindow(p) { atticWall(p, 0); p.ellipse(8, 8, 5.4, 5.4, '#2e2418'); p.ellipse(8, 8, 4.4, 4.4, '#a8c4f0'); p.ellipse(9, 7, 1.8, 1.8, '#fff8dc'); p.vline(8, 4, 12, '#2e2418'); p.hline(4, 12, 8, '#2e2418'); }

export const C14A_PAINTERS = {
  [T.C14A_STAND]: (p, v) => { grass(p, v); standStone(p); },
  [T.C14A_TABLE]: (p, v) => table(p, v),
  [T.C14A_TABLE_WET]: (p, v, f) => tableWet(p, f),
  [T.C14A_TABLE_LAMP]: (p, v, f) => tableLamp(p, f),
  [T.C14A_TABLE_USED]: (p, v) => tableUsed(p, v),
  [T.C14A_TABLE_BOWL]: (p) => tableBowl(p),
  ...Object.fromEntries([0, 1, 2].flatMap((qy) => [0, 1, 2].map((qx) => [T[`C14A_BIG_${qx}${qy}`], (p, v) => big(p, v, qx, qy)]))),
  [T.C14A_MILE]: (p, v) => mile(p, v),
  [T.C14A_POST4]: (p, v) => post(p, v),
  [T.C14A_BENCH]: (p, v) => bench(p, v),
  [T.C14A_WASH]: (p, v) => wash(p, v),
  [T.C14A_STOOL]: (p, v) => stool(p, v),
  [T.C14A_CLOTH]: (p, v) => clothLine(p, v),
  [T.C14A_APRON]: (p, v) => apron(p, v),
  [T.C14A_LOOM]: (p, v) => loom(p, v),
  [T.C14A_MIRROR]: (p, v) => mirror(p, v),
  [T.C14A_HEIGHT]: (p, v) => height(p, v),
  [T.C14A_TOYS]: (p, v) => toys(p, v),
  [T.C14A_UMBRELLA]: (p, v) => umbrella(p, v),
  [T.C14A_BELL]: (p, v) => bell(p, v),
  [T.C14A_LETTERS]: (p, v) => letters(p, v),
  [T.C14A_STORE_OUT]: (p, v) => storeOut(p, v),
  [T.C14A_STORE_FLOOR]: (p, v) => storeFloor(p, v),
  [T.C14A_STORE_WALL]: (p, v) => storeWall(p, v),
  [T.C14A_BOX]: (p, v) => box(p, v),
  [T.C14A_KEYSTAND]: (p) => keyStand(p, false),
  [T.C14A_KEYSTAND_ON]: (p) => keyStand(p, true),
  [T.C14A_DOOR]: (p) => doorShut(p),
  [T.C14A_RATWALL]: (p, v) => ratWall(p, v),
  [T.C14A_ATTIC_FLOOR]: (p, v) => atticFloor(p, v),
  [T.C14A_ATTIC_WALL]: (p, v) => atticWall(p, v),
  [T.C14A_ATTIC_WINDOW]: (p) => atticWindow(p),
};
const ANIM = [T.C14A_TABLE_WET, T.C14A_TABLE_LAMP];
export const C14A_FRAMES = Object.fromEntries(ANIM.map((id) => [id, ANIM_FRAMES14A]));
export const C14A_SPEED = Object.fromEntries(ANIM.map((id) => [id, 420]));

// ───── 2.5D ─────
export const C14A_FLOOR_H = {};
const TABLES = new Set([T.C14A_TABLE, T.C14A_TABLE_WET, T.C14A_TABLE_LAMP, T.C14A_TABLE_USED, T.C14A_TABLE_BOWL]);
const BIGS = new Set([0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => T[`C14A_BIG_${a}${b}`])));
export function c14aBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  if (TABLES.has(id)) return { h: 0.5, top: t(), side: ['t', T.C14A_BOX, 2, 0] };
  if (BIGS.has(id)) return { h: 0.32, top: t(), side: ['t', T.C14A_KEYSTAND, 0, 0] };
  switch (id) {
    case T.C14A_STORE_OUT: return { h: 2.4, top: t(), side: t(), south: t() };
    case T.C14A_STORE_WALL: case T.C14A_ATTIC_WALL: return { h: 1.6, top: t(), side: t(), south: t() };
    case T.C14A_ATTIC_WINDOW: return { h: 1.6, top: ['t', T.C14A_ATTIC_WALL, v, 0], side: t(), south: t() };
    case T.C14A_DOOR: return { h: 1.6, top: t(), side: t() };
    case T.C14A_RATWALL: return { h: 1.1, top: t(), side: t(), south: t() };
    case T.C14A_APRON: return { h: 1.6, top: ['t', T.WALL_WOOD, v, 0], side: ['t', T.WALL_WOOD, v, 0], south: t() };
    case T.C14A_BOX: case T.C14A_WASH: case T.C14A_TOYS: return { h: 0.6, top: t(), side: ['t', T.C14A_BOX, 2, 0] };
    case T.C14A_KEYSTAND: case T.C14A_KEYSTAND_ON: return { h: 0.6, top: t(), side: t() };
    case T.C14A_STOOL: return { h: 0.3, top: t(), side: t() };
    default: return null;
  }
}
// たてた もの（うしろは すける。1コマ）
const from = (fn, h = 22) => [16, h, (p) => { p.ellipse(8, h - 2, 5, 1.2, '#0a0810'); fn({ ...wrap(p, h - 17) }); }];
const wrap = (p, dy) => ({ set: (x, y, c) => p.set(x, y + dy, c), rect: (x, y, w, h, c) => p.rect(x, y + dy, w, h, c), hline: (a, b, y, c) => p.hline(a, b, y + dy, c), vline: (x, a, b, c) => p.vline(x, a + dy, b + dy, c), ellipse: (x, y, a, b, c) => p.ellipse(x, y + dy, a, b, c) });
const noGround = (fn) => (p) => { let skip = true; const q = { ...p, rect: (x, y, w, h, c) => { if (skip && w === 16 && h === 16) return; p.rect(x, y, w, h, c); } }; fn(q); skip = false; };
const mileProp = from(noGround((p) => {
  p.rect(5, 2, 7, 13, ST.b); p.ellipse(8, 2, 3.5, 2.4, ST.l); p.vline(5, 2, 14, ST.hl); p.vline(11, 3, 14, ST.d); p.hline(7, 9, 5, ST.d); p.hline(6, 10, 7, ST.d); p.hline(7, 9, 9, ST.d); p.set(6, 14, ST.moss);
}));
const postProp = from((p) => {
  p.vline(7, -4, 15, WD.d); p.vline(8, -4, 15, WD.l);
  p.rect(1, -3, 6, 2, '#5a9ae0'); p.rect(9, -3, 6, 2, '#e0a83a'); p.rect(2, 1, 5, 2, '#f0dc70'); p.rect(9, 1, 5, 2, '#6ad8b8'); p.rect(6, 6, 4, 3, '#f4ecd8');
}, 26);
const standProp = from((p) => standStone(p));
const bellProp = from((p) => { p.vline(3, -1, 15, WD.d); p.vline(12, -1, 15, WD.d); p.hline(3, 12, -1, WD.b); p.ellipse(8, 4, 3, 3, '#e8b83a'); p.rect(5, 5, 7, 2, '#d8a028'); p.set(7, 2, '#fff0b0'); p.set(8, 8, '#8a6a1a'); p.vline(8, 9, 10, '#c8b898'); });
const letterProp = from((p) => { p.vline(8, 7, 15, WD.d); p.rect(3, 0, 10, 8, '#c8563e'); p.hline(3, 12, 0, '#e88a6a'); p.rect(5, 3, 6, 3, '#fbf6ea'); p.set(4, -1, '#fbf6ea'); p.set(6, -1, '#f4ecd8'); p.set(9, -1, '#fbf6ea'); });
export const C14A_PROPS = { [T.C14A_MILE]: mileProp, [T.C14A_POST4]: postProp, [T.C14A_STAND]: standProp, [T.C14A_BELL]: bellProp, [T.C14A_LETTERS]: letterProp };
export const C14A_PROPS_KEEP = new Set(Object.keys(C14A_PROPS).map(Number));
export const C14A_THEMES = {};
