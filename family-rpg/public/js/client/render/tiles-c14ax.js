// 第4部 第3章 第1幕「霧の向こう」の タイル（16×16 ドット）の A班の 分（第140回 A班）。C班の わく（tiles-c14a.js）に ない 物だけ。render/tiles-c9a.js が まぜる
// ※ ネタバレ注意（docs/plan-part4.md の 16）
// ・食卓: ランプ・よごれた お皿・ふた付きの おわん（C班の 食卓の 絵の 上に のせる）
// ・谷の 道: 四つの 腕の 道しるべ・石の いす / 家の 中: 洗い場・ふみ台・エプロン・はた織り・かがみ・背くらべの 柱・おもちゃ箱・かさ立て / 外: かね・手紙の 箱・大倉の 外の かべ
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js';
import { C14A_PAINTERS } from './tiles-c14a.js';

export const ANIM_FRAMES14A = 2;
const WD = { dd: '#4a2e1a', d: '#6a4526', b: '#96683a', l: '#c08c54', hl: '#e0b47c' };
const ST = { d: '#76705e', b: '#a49c88', l: '#cac2ac', hl: '#e6e0cc', moss: '#7a9a5a', mossD: '#5a7a42' };
// 地面は C班の 絵（家の ゆか・石だたみ・谷の 草）
const woodFloor = (p, v) => C14A_PAINTERS[T.C14A_WOOD](p, v);
const stone = (p, v) => C14A_PAINTERS[T.C14A_PAVE](p, v);
const grass = (p, v) => C14A_PAINTERS[T.C14A_GRASS](p, v);
function lampOn(p, f) {
  p.rect(6, 11, 5, 2, '#5a4a3a'); p.rect(5, 12, 7, 1, '#3a2e24');
  p.rect(6, 4, 5, 7, f % 2 ? '#ffe89a' : '#ffdc78'); p.rect(7, 5, 3, 5, '#fff8d8');
  p.hline(5, 11, 3, '#5a4a3a'); p.hline(7, 9, 2, '#5a4a3a'); p.set(8, 1, '#8a7a5a');
}
function post(p, v) {
  grass(p, v);
  p.vline(7, 3, 14, WD.d); p.vline(8, 3, 14, WD.l);
  p.rect(1, 3, 6, 2, '#5a9ae0'); p.rect(9, 3, 6, 2, '#e0a83a'); p.rect(2, 7, 5, 2, '#f0dc70'); p.rect(9, 7, 5, 2, '#6ad8b8');
  p.rect(6, 10, 4, 3, '#f4ecd8'); p.set(7, 12, WD.d); p.set(8, 12, WD.d); p.set(7, 1, WD.l); p.set(8, 1, WD.l);
}
function wash(p, v) {
  woodFloor(p, v);
  p.rect(1, 3, 14, 11, WD.b); p.rect(2, 4, 12, 7, '#7ac0e8'); p.hline(3, 7, 5, '#c8ecff'); p.set(10, 7, '#ffffff'); p.set(12, 9, '#e8f8ff'); p.hline(1, 14, 13, WD.d);
  if (v % 2) { p.ellipse(10, 6, 2, 1.4, '#f4fbff'); p.set(8, 8, '#f4fbff'); }
}
function stool(p, v) { woodFloor(p, v); p.ellipse(8, 13, 5, 1.4, '#6a4a2a'); p.rect(4, 7, 8, 3, WD.l); p.hline(5, 10, 7, WD.hl); p.hline(6, 9, 8, WD.b); p.vline(4, 10, 13, WD.d); p.vline(11, 10, 13, WD.d); }
function wallTop(p) { p.rect(0, 0, 16, 16, '#d8c4a0'); p.hline(0, 15, 15, '#8a6a42'); p.hline(0, 15, 0, '#8a6a42'); }
function apron(p, v) {
  wallTop(p);
  const h = [11, 9, 7][v % 3], c = ['#e8907a', '#8ab4e0', '#e8c86a'][v % 3];
  p.set(8, 2, WD.dd); p.rect(6, 3, 5, 2, c); p.rect(4, 5, 9, h - 3, c); p.vline(12, 5, h + 1, '#a8887a'); p.rect(6, 7, 5, 2, '#fbf6ea');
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

const onTable = (fn) => (p, v, f, m) => { C14A_PAINTERS[T.C14A_TABLE](p, v, f, m); if (m !== 2) fn(p, v, f); };
const cover = (p) => { p.rect(2, 1, 12, 14, '#e8f0fa'); p.rect(3, 2, 10, 12, '#f6faff'); }; // 小さな 布の しき物
const seat = (p, v) => { grass(p, v); p.ellipse(8, 13, 6, 1.6, '#3e6a2c'); p.rect(3, 8, 10, 5, ST.b); p.ellipse(8, 8, 5.4, 2.2, ST.l); p.ellipse(8, 8.2, 3, 1.1, ST.b); };
export const C14AX_PAINTERS = {
  [T.C14AX_TABLE_LAMP]: onTable((p, v, f) => { cover(p); p.ellipse(8, 9, 6, 5.4, f % 2 ? '#fff0b8' : '#fce8a8'); lampOn(p, f); }),
  [T.C14AX_TABLE_USED]: onTable((p, v) => {
    for (const [x, y, c] of [[4, 5, '#d8a060'], [11, 5, '#c88a4a'], [4, 11, '#c07a4a'], [11, 11, '#d8a868']]) { p.ellipse(x, y, 2.6, 2.2, '#e8e0d0'); p.ellipse(x, y, 1.6, 1.3, c); }
    p.set(7 + (v % 3), 8, '#b0743a'); p.set(8, 3 + (v % 5), '#d0a060'); p.set(1, 8, '#c89a5a'); // パンくず
  }),
  [T.C14AX_TABLE_BOWL]: onTable((p) => { cover(p); p.ellipse(8, 9, 5, 3.4, '#8a3a2a'); p.rect(4, 6, 9, 3, '#a84a34'); p.ellipse(8, 5.6, 4.8, 2.4, '#c86a48'); p.rect(7, 2, 3, 2, '#e08a60'); p.rect(5, 12, 7, 2, '#fbf6e8'); p.hline(6, 10, 13, '#7a6a5a'); }),
  [T.C14AX_POST4]: (p, v) => post(p, v),
  [T.C14AX_SEAT]: (p, v) => seat(p, v),
  [T.C14AX_WASH]: (p, v) => wash(p, v),
  [T.C14AX_STOOL]: (p, v) => stool(p, v),
  [T.C14AX_APRON]: (p, v) => apron(p, v),
  [T.C14AX_LOOM]: (p, v) => loom(p, v),
  [T.C14AX_MIRROR]: (p, v) => mirror(p, v),
  [T.C14AX_HEIGHT]: (p, v) => height(p, v),
  [T.C14AX_TOYS]: (p, v) => toys(p, v),
  [T.C14AX_UMBRELLA]: (p, v) => umbrella(p, v),
  [T.C14AX_BELL]: (p, v) => bell(p, v),
  [T.C14AX_LETTERS]: (p, v) => letters(p, v),
  [T.C14AX_STORE_OUT]: (p, v) => storeOut(p, v),
};
const ANIM = [T.C14AX_TABLE_LAMP];
export const C14AX_FRAMES = Object.fromEntries(ANIM.map((id) => [id, ANIM_FRAMES14A]));
export const C14AX_SPEED = Object.fromEntries(ANIM.map((id) => [id, 420]));

// ───── 2.5D ─────
export const C14AX_FLOOR_H = {};
const TABLES = new Set([T.C14AX_TABLE_LAMP, T.C14AX_TABLE_USED, T.C14AX_TABLE_BOWL]);
export function c14axBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  if (TABLES.has(id)) return { h: 0.5, top: t(1), side: ['t', T.C14A_TABLE, v, 2], south: ['t', T.C14A_TABLE, v, 2] };
  switch (id) {
    case T.C14AX_STORE_OUT: return { h: 2.2, wall: true, top: t(), side: t(), south: t() };
    case T.C14AX_APRON: return { h: 1.25, wall: true, top: ['t', T.C14A_HOUSE, v, 1], side: ['t', T.C14A_HOUSE, 1, 2], south: t() };
    case T.C14AX_WASH: case T.C14AX_TOYS: return { h: 0.6, top: t(), side: ['t', T.C14A_CRATE, 0, 2] };
    case T.C14AX_STOOL: return { h: 0.3, top: t(), side: ['t', T.C14A_CRATE, 0, 2] };
    default: return null;
  }
}
// たてた もの（うしろは すける。1コマ）
const from = (fn, h = 22) => [16, h, (p) => { p.ellipse(8, h - 2, 5, 1.2, '#0a0810'); fn({ ...wrap(p, h - 17) }); }];
const wrap = (p, dy) => ({ set: (x, y, c) => p.set(x, y + dy, c), rect: (x, y, w, h, c) => p.rect(x, y + dy, w, h, c), hline: (a, b, y, c) => p.hline(a, b, y + dy, c), vline: (x, a, b, c) => p.vline(x, a + dy, b + dy, c), ellipse: (x, y, a, b, c) => p.ellipse(x, y + dy, a, b, c) });
const postProp = from((p) => {
  p.vline(7, -4, 15, WD.d); p.vline(8, -4, 15, WD.l);
  p.rect(1, -3, 6, 2, '#5a9ae0'); p.rect(9, -3, 6, 2, '#e0a83a'); p.rect(2, 1, 5, 2, '#f0dc70'); p.rect(9, 1, 5, 2, '#6ad8b8'); p.rect(6, 6, 4, 3, '#f4ecd8');
}, 26);
const seatProp = from((p) => { p.rect(3, 8, 10, 6, ST.b); p.vline(12, 9, 13, ST.d); p.ellipse(8, 8, 5.4, 2.2, ST.l); p.ellipse(8, 8.2, 3, 1.1, ST.b); }, 18);
const mirrorProp = from((p) => { p.rect(6, 11, 4, 4, WD.d); p.ellipse(8, 5, 5.4, 6.6, WD.d); p.ellipse(8, 5, 4.2, 5.4, '#bfe0ea'); p.set(6, 2, '#ffffff'); p.set(7, 3, '#ffffff'); p.set(10, 7, '#8ab8c8'); });
const umbrellaProp = from((p) => { p.rect(4, 8, 8, 7, '#6a5a4a'); p.hline(4, 11, 8, '#8a7a6a'); ['#5a9ae0', '#e0a83a', '#f4f0e8', '#6ab88a'].forEach((c, i) => { p.vline(4 + i * 2, 0, 8, c); p.set(4 + i * 2, -1, WD.d); }); });
const heightProp = from((p) => { p.rect(5, -8, 6, 24, WD.b); p.vline(5, -8, 15, WD.hl); p.vline(10, -8, 15, WD.d); for (const [y, c] of [[-4, '#5a9ae0'], [-1, '#e86a5a'], [2, '#e0a83a'], [6, '#6ab88a'], [10, '#f4ecd8']]) p.hline(6, 9, y, c); }, 28);
const loomProp = from((p) => { p.rect(1, -2, 14, 17, WD.d); p.rect(3, 0, 10, 12, '#f4ecd8'); ['#5a9ae0', '#e0a83a', '#f0dc70', '#6ad8b8'].forEach((c, i) => { p.hline(3, 12, 1 + i * 2, c); p.hline(3, 12, 2 + i * 2, c); }); p.hline(1, 14, 12, WD.l); });
const bellProp = from((p) => { p.vline(3, -1, 15, WD.d); p.vline(12, -1, 15, WD.d); p.hline(3, 12, -1, WD.b); p.ellipse(8, 4, 3, 3, '#e8b83a'); p.rect(5, 5, 7, 2, '#d8a028'); p.set(7, 2, '#fff0b0'); p.set(8, 8, '#8a6a1a'); p.vline(8, 9, 10, '#c8b898'); });
const letterProp = from((p) => { p.vline(8, 7, 15, WD.d); p.rect(3, 0, 10, 8, '#c8563e'); p.hline(3, 12, 0, '#e88a6a'); p.rect(5, 3, 6, 3, '#fbf6ea'); p.set(4, -1, '#fbf6ea'); p.set(6, -1, '#f4ecd8'); p.set(9, -1, '#fbf6ea'); });
export const C14AX_PROPS = { [T.C14AX_POST4]: postProp, [T.C14AX_SEAT]: seatProp, [T.C14AX_BELL]: bellProp, [T.C14AX_LETTERS]: letterProp, [T.C14AX_MIRROR]: mirrorProp, [T.C14AX_UMBRELLA]: umbrellaProp, [T.C14AX_HEIGHT]: heightProp, [T.C14AX_LOOM]: loomProp };
export const C14AX_PROPS_KEEP = new Set(Object.keys(C14AX_PROPS).map(Number));
export const C14AX_THEMES = {};
