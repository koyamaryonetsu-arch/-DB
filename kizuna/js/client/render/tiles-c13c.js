// 第4部 第2章 第3幕「風の国」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第126回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 13）
// ・風車: 止まった 風車（921）/ 回る 風車（922。2コマ）/ 都の 大風車（923。2×2・2コマ）
// ・西の 山道: 荒れ野の さく（924）/ 荒れ野の 地面（925）/ 外から 見た 塔（926）
// ・ウィンデル: 風の 玉座（927）/ 粉の ふくろ（928）/ 石うす（929）・山の 上の ほこら（930）
// ・たつまきの 塔: ゆか（931）/ かべ（932）/ 風の もようの ゆか（933）/ 風の 窓（934）/ ふきぬけの 空（935）/
//   風の ふく 足場（936。2コマ）/ 風の やんだ 足場（937）/ レバー（938・939）/ 閉じた とびら（940）/ 塔の 上の 胸かべ（941）・屋上（942）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=cafde037309e';
import { prand } from './pixel.js?v=cafde037309e';

export const MILL_FRAMES13C = 2;
const WD = { d: '#5a3a22', b: '#8a6038', l: '#b88a58', cloth: '#f4ecd8', clothD: '#d8ccb0' };
function grass(p, v) {
  p.rect(0, 0, 16, 16, '#5bab4b');
  const r = prand(v * 7 + 3);
  for (let i = 0; i < 5; i++) { const x = Math.floor(r() * 15), y = Math.floor(r() * 14) + 1; p.set(x, y, '#3e8436'); p.set(x, y - 1, '#79c663'); }
}
// 風車の 羽（cx, cy の まわり。turn … 0 十字 / 1 ななめ。droop … 止まって 布が たれて いる）
function sails(p, cx, cy, len, turn, droop) {
  const arms = turn ? [[1, -1], [1, 1], [-1, 1], [-1, -1]] : [[0, -1], [1, 0], [0, 1], [-1, 0]];
  arms.forEach(([dx, dy], i) => {
    for (let k = 1; k <= len; k++) {
      const x = cx + dx * k, y = cy + dy * k;
      p.set(x, y, WD.d);
      if (k < 2) continue;
      // 布（羽の かたがわ）
      const sx = x + (dy === 0 ? 0 : (i % 2 ? -1 : 1)), sy = y + (dx === 0 ? 0 : (i % 2 ? 1 : -1)) + (droop && dx !== 0 ? 1 : 0);
      p.set(sx, sy, (k + i) % 2 ? WD.cloth : WD.clothD);
    }
  });
  p.rect(cx - 1, cy - 1, 2, 2, WD.d); p.set(cx - 1, cy - 1, WD.l);
}
function mill(p, v, f, turning) {
  grass(p, v);
  p.ellipse(8, 15, 5, 1, '#3e8436');
  // 塔の 体（白い かべ・木の 屋根）
  p.rect(5, 8, 6, 7, '#e8e0d0'); p.vline(5, 8, 14, '#c8c0b0'); p.vline(10, 8, 14, '#b8b0a0');
  p.rect(7, 11, 2, 4, WD.b); p.set(7, 11, WD.l); // 戸
  p.rect(5, 6, 6, 2, WD.b); p.hline(6, 9, 5, WD.d);
  sails(p, 8, 5, 5, turning ? f % 2 : 0, !turning);
  if (turning && f % 2) { p.set(1, 3, '#ffffff'); p.set(14, 9, '#ffffff'); } // 風の すじ
}
function bigMill(p, v, f) {
  // 都の 大風車（2×2 の 4まいで 1つ。v で 左上・右上・左下・右下 … ここは 1まいで 小さく かく）
  p.rect(0, 0, 16, 16, '#c8c0a8');
  p.rect(3, 7, 10, 9, '#f0e8d8'); p.vline(3, 7, 15, '#d0c8b8'); p.vline(12, 7, 15, '#b8b0a0');
  p.rect(6, 11, 4, 5, WD.b); p.set(7, 12, WD.l);
  p.rect(2, 5, 12, 2, '#3a6ab8'); p.hline(4, 11, 4, '#2a4a88');
  sails(p, 8, 4, 4, f % 2, false);
  if (f % 2) { p.set(0, 1, '#ffffff'); p.set(15, 6, '#ffffff'); p.set(1, 10, '#ffffff'); }
  if (v % 2) p.set(14, 14, '#a8a090');
}
function fence(p) {
  p.rect(0, 0, 16, 16, '#b8a070');
  for (const x of [1, 6, 11]) { p.rect(x, 2, 3, 13, '#7a5a3a'); p.set(x + 1, 1, '#9a7a4a'); }
  p.hline(0, 15, 5, '#5a3a22'); p.hline(0, 15, 11, '#5a3a22');
  p.rect(7, 7, 3, 3, '#8a8a8a'); p.set(8, 8, '#2a2a2a'); // じょうまえ
}
function wilds(p, v) {
  p.rect(0, 0, 16, 16, '#b8a070');
  const r = prand(v * 11 + 5);
  for (let i = 0; i < 6; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), r() < 0.5 ? '#a08858' : '#c8b488');
  if (v % 4 === 1) { p.hline(3, 7, 12, '#8a7048'); p.set(6, 11, '#8a7048'); } // ひび
}
function towerOuter(p, v) {
  p.rect(0, 0, 16, 16, '#6a7a8a');
  for (const [x, y, w] of [[0, 3, 7], [8, 3, 8], [3, 8, 9], [0, 13, 16]]) p.hline(x, x + w - 1, y, '#7a8a9a');
  if (v % 3 === 0) { p.rect(6, 5, 3, 3, '#bfe0f8'); p.set(7, 5, '#ffffff'); } // 風の 窓
  if (v % 4 === 1) { p.set(2, 10, '#ffffff'); p.set(3, 10, '#d8eef8'); } // 風の すじ
}
function throne(p) {
  p.rect(0, 0, 16, 16, '#9aa8b0');
  p.rect(2, 1, 12, 14, '#8ac0e0'); p.rect(4, 4, 8, 9, '#2a5a9a');
  p.hline(2, 13, 1, '#e8f4ff');
  sails(p, 8, 2, 2, 1, false);
}
function flour(p) {
  p.rect(0, 0, 16, 16, '#a07848');
  for (const [x, y] of [[1, 6], [8, 5], [4, 1]]) { p.ellipse(x + 3.5, y + 5, 3.5, 4.5, '#f0e8d0'); p.hline(x + 1, x + 5, y + 1, '#c8b890'); p.set(x + 3, y + 5, '#d8ccb0'); }
}
function millstone(p) {
  p.rect(0, 0, 16, 16, '#a07848');
  p.ellipse(8, 9, 7, 6, '#8a8a8a'); p.ellipse(8, 8, 6, 5, '#a8a8a8');
  p.ellipse(8, 8, 1.5, 1.5, '#5a5a5a'); p.rect(13, 3, 2, 6, WD.b); // とって
  for (const [x, y] of [[4, 6], [11, 10], [6, 11]]) p.set(x, y, '#c8c8c8');
}
function shrine(p) {
  p.rect(0, 0, 16, 16, '#5bab4b');
  p.rect(2, 13, 12, 3, '#8a8a8a');
  p.rect(3, 6, 10, 7, '#a87a3a'); p.rect(5, 8, 6, 5, '#3a2a1a');
  p.ellipse(8, 11, 2, 1, '#ffd84a'); p.set(8, 10, '#fff4b0'); // 金の かがやき
  p.hline(1, 14, 5, '#7a3a2a'); p.hline(2, 13, 4, '#9a4a3a'); p.hline(4, 11, 3, '#9a4a3a');
}
const TW = { b: '#9aa8b0', ln: '#7a8890', l: '#b8c4cc', d: '#5a6a7a', dd: '#3a4a5a' };
function towerFloor(p, v) {
  p.rect(0, 0, 16, 16, TW.b);
  for (const y of [0, 8]) p.hline(0, 15, y, TW.ln);
  p.vline(v % 2 ? 4 : 11, 0, 7, TW.ln); p.vline(v % 2 ? 12 : 3, 8, 15, TW.ln);
  if (v % 5 === 1) { p.set(6, 4, TW.l); p.set(7, 4, TW.l); }
}
function towerWall(p, v) {
  p.rect(0, 0, 16, 16, TW.d);
  for (const [x, y, w] of [[0, 3, 7], [8, 3, 8], [3, 8, 9], [0, 13, 6], [7, 13, 9]]) { p.hline(x, x + w - 1, y, '#6a7a8a'); p.hline(x, x + w - 1, y + 2, TW.dd); }
  if (v % 4 === 2) { p.set(4, 10, '#8a9aaa'); p.set(5, 11, '#8a9aaa'); }
}
function rug(p, v) {
  p.rect(0, 0, 16, 16, '#5a8ab8');
  p.vline(1, 0, 15, '#e8f4ff'); p.vline(14, 0, 15, '#e8f4ff');
  // 風の うずまき
  for (const [x, y] of [[6, 5], [7, 4], [9, 4], [10, 5], [10, 7], [8, 8], [7, 7]]) p.set(x, y + (v % 2) * 4, '#8ac0e8');
}
function windowWall(p, v) {
  towerWall(p, v);
  p.rect(4, 3, 8, 9, '#bfe0f8'); p.rect(4, 3, 8, 1, '#3a4a5a'); p.vline(7, 3, 11, '#3a4a5a');
  p.set(5, 6, '#ffffff'); p.set(10, 8, '#ffffff'); p.hline(5, 7, 9, '#e8f4ff');
}
function sky(p, v) {
  p.rect(0, 0, 16, 16, '#bfe0f8');
  const r = prand(v * 13 + 1);
  if (v % 3 === 0) { p.ellipse(5 + Math.floor(r() * 6), 6 + Math.floor(r() * 4), 4, 1.6, '#f4fbff'); }
  p.set(Math.floor(r() * 16), Math.floor(r() * 16), '#e0f0fc');
}
function plank(p) {
  p.rect(0, 0, 16, 16, '#b8905a');
  for (const y of [3, 7, 11, 15]) p.hline(0, 15, y, '#8a643a');
  p.vline(1, 0, 15, '#6a4a2a'); p.vline(14, 0, 15, '#6a4a2a');
  p.set(5, 1, '#d0a870'); p.set(10, 9, '#d0a870');
}
function gust(p, v, f) {
  plank(p);
  // 強い 風（白い すじが 流れる）
  for (const [x, y] of [[1, 2], [6, 6], [3, 10], [9, 13], [11, 3]]) {
    const xx = (x + f * 4) % 14;
    p.hline(xx, Math.min(15, xx + 3), y, '#ffffff'); p.set(Math.min(15, xx + 4), y - 1, '#e8f4ff');
  }
  if (v % 2) p.set(7, 8, '#d8eef8');
}
function lever(p, on) {
  towerFloor(p, 0);
  p.rect(4, 11, 8, 4, '#4a4a54'); p.hline(4, 11, 11, '#6a6a74');
  if (on) { p.rect(9, 5, 2, 7, '#8a8a8a'); p.ellipse(10, 4, 2, 2, '#4ab85a'); }
  else { p.rect(5, 5, 2, 7, '#8a8a8a'); p.ellipse(6, 4, 2, 2, '#c84a3a'); }
  sails(p, 13, 3, 2, 0, !on);
}
function doorShut(p) {
  p.rect(0, 0, 16, 16, '#4a5a6a');
  for (const x of [3, 7, 11]) p.vline(x, 0, 15, '#3a4a5a');
  p.hline(0, 15, 2, '#2a3a4a'); p.hline(0, 15, 13, '#2a3a4a');
  p.ellipse(8, 8, 2, 2, '#c8d8e8'); sails(p, 8, 8, 1, 1, false);
}
function parapet(p, v) {
  p.rect(0, 0, 16, 16, '#6a7a8a');
  p.rect(0, 0, 6, 6, '#7a8a9a'); p.rect(10, 0, 6, 6, '#7a8a9a');
  p.hline(0, 15, 9, '#4a5a6a');
  if (v % 3 === 0) p.set(12, 12, '#8a9aaa');
}
function roof(p, v) {
  p.rect(0, 0, 16, 16, '#a8b4bc');
  for (const y of [5, 11]) p.hline(0, 15, y, '#8a98a0');
  p.vline(v % 2 ? 6 : 10, 0, 4, '#8a98a0');
  if (v % 4 === 3) { p.hline(2, 5, 8, '#ffffff'); } // 風の すじ
}

export const C13C_PAINTERS = {
  [T.C13C_MILL_STOP]: (p, v) => mill(p, v, 0, false),
  [T.C13C_MILL_TURN]: (p, v, f) => mill(p, v, f, true),
  [T.C13C_BIG_MILL]: (p, v, f) => bigMill(p, v, f),
  [T.C13C_FENCE]: (p) => fence(p),
  [T.C13C_WILDS]: (p, v) => wilds(p, v),
  [T.C13C_TOWER_OUTER]: (p, v) => towerOuter(p, v),
  [T.C13C_THRONE]: (p) => throne(p),
  [T.C13C_FLOUR]: (p) => flour(p),
  [T.C13C_MILLSTONE]: (p) => millstone(p),
  [T.C13C_SHRINE]: (p) => shrine(p),
  [T.C13C_TOWER_FLOOR]: (p, v) => towerFloor(p, v),
  [T.C13C_TOWER_WALL]: (p, v) => towerWall(p, v),
  [T.C13C_TOWER_RUG]: (p, v) => rug(p, v),
  [T.C13C_WINDOW]: (p, v) => windowWall(p, v),
  [T.C13C_SKY]: (p, v) => sky(p, v),
  [T.C13C_GUST]: (p, v, f) => gust(p, v, f),
  [T.C13C_BRIDGE]: (p) => plank(p),
  [T.C13C_LEVER]: (p) => lever(p, false),
  [T.C13C_LEVER_ON]: (p) => lever(p, true),
  [T.C13C_DOOR_SHUT]: (p) => doorShut(p),
  [T.C13C_PARAPET]: (p, v) => parapet(p, v),
  [T.C13C_ROOF]: (p, v) => roof(p, v),
};
const ANIM = [T.C13C_MILL_TURN, T.C13C_BIG_MILL, T.C13C_GUST];
export const C13C_FRAMES = Object.fromEntries(ANIM.map((id) => [id, MILL_FRAMES13C]));
export const C13C_SPEED = Object.fromEntries(ANIM.map((id) => [id, id === T.C13C_GUST ? 160 : 240]));

// ───── 2.5D ─────
// 塔の ふきぬけ（空）は ひくく 見せる（落ちる 穴の ように）
export const C13C_FLOOR_H = { [T.C13C_SKY]: -0.5 };
export function c13cBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C13C_TOWER_WALL: case T.C13C_WINDOW: case T.C13C_TOWER_OUTER: return { h: 1.6, top: ['t', id === T.C13C_TOWER_OUTER ? id : T.C13C_TOWER_WALL, v, 0], side: t(), south: t() };
    case T.C13C_DOOR_SHUT: return { h: 1.6, top: t(), side: t() };
    case T.C13C_FENCE: return { h: 0.8, top: t(), side: t() };
    case T.C13C_PARAPET: return { h: 0.7, top: t(), side: t() };
    case T.C13C_THRONE: return { h: 1.1, top: t(), side: t() };
    case T.C13C_FLOUR: case T.C13C_MILLSTONE: return { h: 0.5, top: t(), side: t() };
    case T.C13C_SHRINE: return { h: 1.0, top: t(), side: t() };
    default: return null;
  }
}
// たてた もの（風車・大風車・レバー。うしろは すける。1コマ）
const millProp = (turning, big) => {
  const W = big ? 24 : 16, H = big ? 34 : 24;
  return [W, H, (p) => {
    const cx = W / 2;
    p.ellipse(cx, H - 1, W / 2 - 2, 1.2, '#0a0810');
    const bw = big ? 10 : 6;
    p.rect(cx - bw / 2, H - (big ? 18 : 12), bw, big ? 17 : 11, '#e8e0d0'); p.vline(cx - bw / 2, H - (big ? 18 : 12), H - 2, '#c8c0b0');
    p.rect(cx - 1, H - (big ? 7 : 5), 2, big ? 6 : 4, WD.b);
    p.rect(cx - bw / 2, H - (big ? 20 : 14), bw, 2, big ? '#3a6ab8' : WD.b);
    sails(p, cx, H - (big ? 22 : 15), big ? 9 : 6, turning ? 1 : 0, !turning);
  }];
};
const leverProp = (on) => [16, 18, (p) => {
  p.ellipse(8, 17, 5, 1, '#0a0810');
  p.rect(4, 12, 8, 4, '#4a4a54'); p.hline(4, 11, 12, '#6a6a74');
  if (on) { p.rect(9, 5, 2, 7, '#8a8a8a'); p.ellipse(10, 4, 2, 2, '#4ab85a'); } else { p.rect(5, 5, 2, 7, '#8a8a8a'); p.ellipse(6, 4, 2, 2, '#c84a3a'); }
}];
export const C13C_PROPS = {
  [T.C13C_MILL_STOP]: millProp(false, false), [T.C13C_MILL_TURN]: millProp(true, false), [T.C13C_BIG_MILL]: millProp(true, true),
  [T.C13C_LEVER]: leverProp(false), [T.C13C_LEVER_ON]: leverProp(true),
};
export const C13C_PROPS_KEEP = new Set(Object.keys(C13C_PROPS).map(Number));
export const C13C_THEMES = {};
