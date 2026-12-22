// 第4部 第2章 第2幕「明かりの国」の タイル（16×16 ドット）。render/tiles-c9a.js が まぜる（第125回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 12）
// ・伯爵の 城: ゆか（891）/ かべ（892）/ じゅうたん（893）/ 肖像画（894）/ ともった 燭台（895。2コマ）/ 火の ない 燭台（896）/
//   火を つけた 燭台（897。2コマ）/ 閉じた とびら（898）/ 外から 見た 城（910）
// ・灯りの都: 大灯台（899。2コマ）/ 町の 灯り（900。2コマ）/ 灯りの 玉座（906）/ 影絵の 幕（907）
// ・よいやみ村: 小さな ランプ（901 消えて いる・902 ともった。2コマ）/ 大きな 灯ろう（903・904。2コマ）
// ・北の 暗い 道: 森の 門（905）/ 東の 崖の 上（911）/ 塔の 上: 胸かべ（908）・屋上（909）
// どれも テーマで 色を かえない
import { T } from '../../shared/tiles.js?v=ffde3a3f3031';
import { prand } from './pixel.js?v=ffde3a3f3031';

const ST = { d: '#2a2030', b: '#4a3a4a', l: '#6a5a6a', ln: '#3a2e3e' };
function castleFloor(p, v) {
  p.rect(0, 0, 16, 16, ST.b);
  for (const y of [0, 8]) p.hline(0, 15, y, ST.ln);
  p.vline(v % 2 ? 4 : 11, 0, 7, ST.ln); p.vline(v % 2 ? 12 : 3, 8, 15, ST.ln);
  if (v % 5 === 1) { p.set(6, 4, ST.l); p.set(7, 4, ST.l); }
}
function castleWall(p, v) {
  p.rect(0, 0, 16, 16, ST.d);
  for (const [x, y, w] of [[0, 3, 7], [8, 3, 8], [3, 8, 9], [0, 13, 6], [7, 13, 9]]) { p.hline(x, x + w - 1, y, '#3a2e40'); p.hline(x, x + w - 1, y + 2, '#1a1420'); }
  if (v % 4 === 2) { p.set(4, 10, '#3a5a3a'); p.set(5, 11, '#3a5a3a'); } // こけ
}
function carpet(p, v) {
  p.rect(0, 0, 16, 16, '#7a2a3a');
  p.vline(1, 0, 15, '#c8a040'); p.vline(14, 0, 15, '#c8a040');
  if (v % 2) { p.set(7, 7, '#a83a4a'); p.set(8, 8, '#a83a4a'); }
}
function portrait(p) {
  castleWall(p, 0);
  p.rect(3, 2, 10, 12, '#8a6a2a'); p.rect(4, 3, 8, 10, '#1a1830');
  p.set(6, 4, '#f0e8a0'); p.set(10, 5, '#f0e8a0'); p.set(8, 3, '#ffffff'); // 星空
  p.ellipse(8, 9, 2, 2, '#e8e0f0'); p.rect(6, 11, 5, 2, '#2a2238'); // マントの 紳士
}
export const FLAME_FRAMES13B = 2;
function flame(p, x, y, f, big = 1) {
  p.ellipse(x, y, 1.6 * big, 2.4 * big, f ? '#ffb030' : '#ff9020');
  p.ellipse(x, y + 0.5, 0.8 * big, 1.4 * big, '#fff0a0');
  p.set(x + (f ? 1 : -1), y - Math.round(2.6 * big), '#ffd060');
}
function candleStand(p, v, f, lit) {
  castleFloor(p, v);
  p.rect(7, 7, 2, 7, '#c8a040'); p.hline(4, 11, 13, '#a88030'); p.hline(5, 10, 14, '#806020');
  p.hline(5, 10, 7, '#c8a040');
  for (const x of [5, 8, 10]) p.rect(x, 4, 1, 3, '#f4f0e0');
  if (lit) for (const x of [5, 8, 10]) flame(p, x, 2, (f + x) % 2, 0.7);
}
function doorShut(p) {
  p.rect(0, 0, 16, 16, '#4a2a1a');
  for (const x of [3, 7, 11]) p.vline(x, 0, 15, '#3a1e10');
  p.hline(0, 15, 2, '#2a2a30'); p.hline(0, 15, 13, '#2a2a30');
  p.ellipse(8, 8, 1.6, 1.6, '#c8a040'); p.set(8, 8, '#806020'); // とって
}
function beacon(p, v, f) {
  // 大灯台（2×2 の 大きな 火。石の 台）
  p.rect(0, 0, 16, 16, '#d8d0b8');
  p.rect(1, 9, 14, 7, '#8a8070'); p.hline(1, 14, 9, '#b8b0a0');
  p.ellipse(8, 6, 6, 6, f ? '#ffb030' : '#ff9a20');
  p.ellipse(8, 7, 4, 4, '#ffe080'); p.ellipse(8, 8, 2, 2, '#fffbe0');
  p.set(4 + f * 7, 1, '#ffd060'); p.set(11 - f * 6, 2, '#fff0a0');
  if (v % 2) p.set(2, 12, '#6a6050');
}
function streetLamp(p, v, f) {
  p.rect(0, 0, 16, 16, '#c8c0a8');
  p.rect(7, 6, 2, 9, '#3a3a40'); p.hline(5, 10, 15, '#2a2a30');
  p.rect(5, 1, 6, 5, '#2a2a30'); p.rect(6, 2, 4, 3, f ? '#ffe070' : '#ffd050');
  p.set(4, 0, '#fff0a0'); p.set(11, 0, '#fff0a0');
}
// 村の 草（今の 草の タイルと 同じ 色。ランプの うしろ）
function villageGround(p, v) {
  p.rect(0, 0, 16, 16, '#5bab4b');
  const r = prand(v * 5 + 2);
  for (let i = 0; i < 5; i++) { const x = Math.floor(r() * 15), y = Math.floor(r() * 14) + 1; p.set(x, y, '#3e8436'); p.set(x, y - 1, '#79c663'); }
}
function lamp(p, v, f, lit) {
  villageGround(p, v);
  p.rect(7, 8, 2, 7, '#4a3a2a');
  p.rect(5, 3, 6, 5, '#2a2a30'); p.rect(6, 4, 4, 3, lit ? (f ? '#ffe070' : '#ffd050') : '#4a4a5a');
  p.hline(5, 10, 2, '#2a2a30');
  if (lit) { p.set(4, 5, '#fff0a0'); p.set(11, 5, '#fff0a0'); }
}
function lantern(p, v, f, lit) {
  villageGround(p, v);
  p.rect(4, 13, 8, 3, '#5a5a60'); p.rect(6, 9, 4, 4, '#6a6a70');
  p.rect(4, 3, 8, 6, '#4a4a50'); p.rect(5, 4, 6, 4, lit ? (f ? '#ffe080' : '#ffcc50') : '#2a2a38');
  p.hline(3, 12, 2, '#3a3a40'); p.set(8, 1, '#3a3a40');
  if (lit) { p.set(2, 5, '#fff0a0'); p.set(13, 6, '#fff0a0'); p.set(8, 0, '#fff0a0'); }
}
function forestGate(p) {
  p.rect(0, 0, 16, 16, '#1a2a1a');
  for (const x of [1, 5, 9, 13]) { p.vline(x, 1, 15, '#3a3a44'); p.set(x, 0, '#6a6a78'); }
  p.hline(0, 15, 4, '#3a3a44'); p.hline(0, 15, 11, '#3a3a44');
  p.rect(7, 6, 3, 3, '#8a7a3a'); p.set(8, 7, '#2a2a2a'); // かぎ穴
}
function throne(p) {
  p.rect(0, 0, 16, 16, '#9a8a7a');
  p.rect(2, 1, 12, 14, '#e8d070'); p.rect(4, 4, 8, 9, '#3a4ab8');
  p.hline(2, 13, 1, '#fff0a0');
  p.rect(7, 0, 2, 3, '#2a2a30'); p.set(7, 0, '#ffe070'); p.set(8, 0, '#ffe070'); // ランプの かざり
}
function screen(p) {
  p.rect(0, 0, 16, 16, '#8a6a4a');
  p.rect(1, 1, 14, 12, '#f0e8d0');
  p.ellipse(6, 8, 2.5, 2, '#3a3a40'); p.set(4, 5, '#3a3a40'); p.set(8, 5, '#3a3a40'); // 影の うさぎ
  p.hline(0, 15, 13, '#6a4a2a');
}
function parapet(p, v) {
  p.rect(0, 0, 16, 16, '#3a3040');
  p.rect(0, 0, 6, 6, '#4a4050'); p.rect(10, 0, 6, 6, '#4a4050');
  p.hline(0, 15, 9, '#2a2030');
  if (v % 3 === 0) p.set(12, 12, '#5a5060');
}
function roof(p, v) {
  p.rect(0, 0, 16, 16, '#5a5060');
  for (const y of [5, 11]) p.hline(0, 15, y, '#4a4050');
  p.vline(v % 2 ? 6 : 10, 0, 4, '#4a4050');
  if (v % 4 === 3) p.set(3, 8, '#6a6070');
}
function castleOuter(p, v) {
  p.rect(0, 0, 16, 16, '#2a2438');
  for (const [x, y, w] of [[0, 3, 7], [8, 3, 8], [3, 8, 9], [0, 13, 16]]) p.hline(x, x + w - 1, y, '#3a3448');
  if (v % 3 === 0) { p.rect(6, 5, 3, 4, '#ffd060'); p.set(7, 5, '#fff0a0'); } // 窓の 明かり
}
function cliffTop(p, v) {
  p.rect(0, 0, 16, 16, '#a88a7a');
  const r = prand(v * 9 + 7);
  for (let i = 0; i < 5; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), r() < 0.5 ? '#c8a898' : '#8a6a5a');
  if (v % 3 === 1) { p.hline(3, 6, 11, '#8a6a5a'); }
}

export const C13B_PAINTERS = {
  [T.C13B_CASTLE_FLOOR]: (p, v) => castleFloor(p, v),
  [T.C13B_CASTLE_WALL]: (p, v) => castleWall(p, v),
  [T.C13B_CARPET]: (p, v) => carpet(p, v),
  [T.C13B_PORTRAIT]: (p) => portrait(p),
  [T.C13B_CANDLE]: (p, v, f) => candleStand(p, v, f, true),
  [T.C13B_CANDLE_OFF]: (p, v) => candleStand(p, v, 0, false),
  [T.C13B_CANDLE_ON]: (p, v, f) => candleStand(p, v, f, true),
  [T.C13B_DOOR_SHUT]: (p) => doorShut(p),
  [T.C13B_BEACON]: (p, v, f) => beacon(p, v, f),
  [T.C13B_STREETLAMP]: (p, v, f) => streetLamp(p, v, f),
  [T.C13B_LAMP_OFF]: (p, v) => lamp(p, v, 0, false),
  [T.C13B_LAMP_ON]: (p, v, f) => lamp(p, v, f, true),
  [T.C13B_LANTERN_OFF]: (p, v) => lantern(p, v, 0, false),
  [T.C13B_LANTERN_ON]: (p, v, f) => lantern(p, v, f, true),
  [T.C13B_FOREST_GATE]: (p) => forestGate(p),
  [T.C13B_THRONE]: (p) => throne(p),
  [T.C13B_SCREEN]: (p) => screen(p),
  [T.C13B_PARAPET]: (p, v) => parapet(p, v),
  [T.C13B_ROOF]: (p, v) => roof(p, v),
  [T.C13B_CASTLE_OUTER]: (p, v) => castleOuter(p, v),
  [T.C13B_CLIFF_TOP]: (p, v) => cliffTop(p, v),
};
const ANIM = [T.C13B_CANDLE, T.C13B_CANDLE_ON, T.C13B_BEACON, T.C13B_STREETLAMP, T.C13B_LAMP_ON, T.C13B_LANTERN_ON];
export const C13B_FRAMES = Object.fromEntries(ANIM.map((id) => [id, FLAME_FRAMES13B]));
export const C13B_SPEED = Object.fromEntries(ANIM.map((id) => [id, id === T.C13B_BEACON ? 260 : 340]));

// ───── 2.5D ─────
// 塔の 屋上は 少し 高い
export const C13B_FLOOR_H = {};
export function c13bBlockSpec(id, v) {
  const t = (k = 0) => ['t', id, v, k];
  switch (id) {
    case T.C13B_CASTLE_WALL: case T.C13B_PORTRAIT: case T.C13B_CASTLE_OUTER: return { h: 1.6, top: ['t', id === T.C13B_CASTLE_OUTER ? id : T.C13B_CASTLE_WALL, v, 0], side: t(), south: t() };
    case T.C13B_DOOR_SHUT: case T.C13B_FOREST_GATE: return { h: 1.6, top: t(), side: t() };
    case T.C13B_PARAPET: return { h: 0.7, top: t(), side: t() };
    case T.C13B_THRONE: return { h: 1.1, top: t(), side: t() };
    case T.C13B_SCREEN: return { h: 1.2, top: t(), side: t() };
    default: return null;
  }
}
// たてた もの（燭台・大灯台・灯り・ランプ・灯ろう。うしろは すける。1コマ）
const candleProp = (lit) => [16, 18, (p) => {
  p.ellipse(8, 17, 5, 1, '#0a0810');
  p.rect(7, 9, 2, 7, '#c8a040'); p.hline(4, 11, 16, '#a88030'); p.hline(5, 10, 9, '#c8a040');
  for (const x of [5, 8, 10]) p.rect(x, 6, 1, 3, '#f4f0e0');
  if (lit) for (const x of [5, 8, 10]) { p.ellipse(x, 4, 1.1, 1.7, '#ff9a20'); p.set(x, 4, '#fff0a0'); }
}];
const beaconProp = [16, 24, (p) => {
  p.ellipse(8, 23, 7, 1.2, '#0a0810');
  p.rect(2, 14, 12, 9, '#8a8070'); p.hline(2, 13, 14, '#b8b0a0'); p.hline(1, 14, 13, '#6a6050');
  p.ellipse(8, 8, 6, 6, '#ff9a20'); p.ellipse(8, 9, 4, 4, '#ffe080'); p.ellipse(8, 10, 2, 2, '#fffbe0');
  p.set(8, 1, '#ffd060'); p.set(4, 3, '#ffd060'); p.set(12, 3, '#ffd060');
}];
const postProp = (h, lit, wide) => [16, h, (p) => {
  p.ellipse(8, h - 1, 4, 1, '#0a0810');
  p.rect(7, 7, 2, h - 8, '#3a3a40');
  const w = wide ? 8 : 6, x0 = 8 - w / 2;
  p.hline(x0 - 1, x0 + w, 1, '#2a2a30'); p.rect(x0, 2, w, 5, '#2a2a30');
  p.rect(x0 + 1, 3, w - 2, 3, lit ? '#ffd860' : '#3a3a48');
  if (lit) { p.set(x0 + 2, 3, '#fffbe0'); p.set(x0 - 1, 4, '#fff0a0'); p.set(x0 + w, 4, '#fff0a0'); }
}];
export const C13B_PROPS = {
  [T.C13B_CANDLE]: candleProp(true), [T.C13B_CANDLE_OFF]: candleProp(false), [T.C13B_CANDLE_ON]: candleProp(true),
  [T.C13B_BEACON]: beaconProp, [T.C13B_STREETLAMP]: postProp(22, true, false),
  [T.C13B_LAMP_OFF]: postProp(18, false, false), [T.C13B_LAMP_ON]: postProp(18, true, false),
  [T.C13B_LANTERN_OFF]: postProp(20, false, true), [T.C13B_LANTERN_ON]: postProp(20, true, true),
};
export const C13B_PROPS_KEEP = new Set(Object.keys(C13B_PROPS).map(Number));
export const C13B_THEMES = {};
