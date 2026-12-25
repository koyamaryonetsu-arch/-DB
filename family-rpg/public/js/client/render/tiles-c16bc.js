// 第5部 第2章 第2幕「火の山」（1751〜1777）・第3幕「氷の山」（1801〜1835）の じめん（16×16 ドット。第157回）。render/tiles-c9a.js が まぜる
//   ・雪と 夏の 草は 谷の 絵（tiles-c16a.js の landPx）を そのまま つかう ＝ 谷と 山が つながって 見える
//   ・variant = ばしょ（4×4マス）、mask = となりの 地面の 入りこみ（tiles-c15a.js の depth）。LAVA の variant 16 … よこに 流れる（地図の flow: 'x'）
//   ・石の 道 STONE1〜3: 形で 分かる（1まいの 板 → われて 角が かける → はなれた 小さな かけら）
//   ・氷の 坂: SLIDE は 長い 光の すじ・ROUGH は 雪の つぶと きざみ
//   ・立って いる 物の 絵は c16bc-scene-parts.js
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, depth, cell, wide, mod, put, near, H } from './tiles-c15a.js';
import { landPx, C16A_WALLS } from './tiles-c16a.js';

const tb = (k) => T[`C16B_${k}`], tc = (k) => T[`C16C_${k}`], ofB = (...l) => new Set(l.map(tb)), ofC = (...l) => new Set(l.map(tc)), TOP = 17, SIDE = 18, TAU = Math.PI * 2;
const place = (v) => [(v & 3) * 16, ((v >> 2) & 3) * 16], wob = (x, y, v) => (cell(x, y, 4, 111 + (v & 1)) - 0.5) * 0.24;
// 64×64 で つながる われ目: いちばん 近い 点と 2ばんめの 点までの きょりの 差（0 … われ目）・点の 番号
export const crack = (X, Y, n, s, k = 0.9) => {
  const c = 64 / n, A = Math.floor(X / c), B = Math.floor(Y / c); let d1 = 99, d2 = 99, id = 0, px = 0, py = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = mod(A + i, n), w = mod(B + j, n), x = (A + i + 0.5 + (H(u, w, s) - 0.5) * k) * c, y = (B + j + 0.5 + (H(u, w, s + 1) - 0.5) * k) * c, d = Math.hypot(X - x, Y - y); if (d < d1) { d2 = d1; d1 = d; id = w * n + u; px = x; py = y; } else if (d < d2) d2 = d; }
  return [d2 - d1, id, X - px, Y - py];
};
// 六角の 石（よこ 16・たて 64/6）: [ふちまでの きょり, 番号, 中心からの よこ, たて]
export const hex = (X, Y) => { const h = 64 / 6; let d1 = 99, d2 = 99, id = 0, px = 0, py = 0; const B = Math.floor(Y / h); for (let j = -1; j < 3; j++) { const J = B + j, o = J & 1 ? 8 : 0, A = Math.round((X - o) / 16); for (let i = -1; i < 2; i++) { const x = (A + i) * 16 + o, y = J * h, d = Math.hypot(X - x, (Y - y) * 1.3); if (d < d1) { d2 = d1; d1 = d; id = mod(J, 6) * 4 + mod(A + i, 4); px = x; py = y; } else if (d < d2) d2 = d; } } return [d2 - d1, id, X - px, Y - py]; };
// 地面の 上に となりが 入りこむ: next(X, Y) … となりの 色・rim [色, はば, かげ, はば]
//   next が [床, 雪, 坂の 氷] なら、まわりに いちばん 多い 物（variant の 16・32）
export const over = (base, nx, rim, cut = 0.46) => (p, v, f, m) => { const [X, Y] = place(v), next = Array.isArray(nx) ? nx[(v >> 4) & 3] || nx[0] : nx; put(p, (x, y) => { const B = () => base(X + x, Y + y, f); if (!m) return B(); const q = depth(m, x, y) + wob(x, y, v); if (q > cut) return next(X + x, Y + y, f); if (q > cut - rim[1]) return rim[0]; if (q > cut - rim[1] - rim[3]) return mix(B(), rim[2], 0.5); return B(); }); };

// ═════ 火の 山 ═════
// 黒い 岩: 大きな われ目。ところどころ、われ目の おくが 赤い
const rockPx = (X, Y) => {
  const [d, id, dx, dy] = crack(X, Y, 4, 801), n = wide(X, Y, 8, 803) * 0.6 + wide(X, Y, 4, 805) * 0.4, hot = wide(X, Y, 8, 807) > 0.7;
  if (d < 1) return hot ? '#c8543c' : '#352c40'; if (d < 2) return hot ? '#6c3442' : '#443a50'; if (d < 3.1 && dx + dy < 0) return '#7a6e84';
  if (H(X, Y, 809) > 0.985) return '#8c8094'; const c = ['#544a60', '#5a5066', '#4e445a'][id % 3]; return n > 0.64 ? mix(c, '#74687e', 0.45) : n < 0.34 ? mix(c, '#3a3046', 0.5) : c;
};
const grass = (X, Y) => landPx(X, Y, 0), snow = (X, Y) => landPx(X, Y, 1);
const ashPx = (X, Y) => { const n = wide(X, Y, 16, 811) * 0.6 + wide(X, Y, 8, 813) * 0.4, h = H(X >> 1, Y >> 1, 815); return h > 0.968 ? '#7c6664' : H(X, Y, 817) > 0.985 ? '#e4d0b8' : n > 0.62 ? '#bca494' : n < 0.36 ? '#9c8478' : '#ac9486'; };
const ground = over(rockPx, grass, ['#5aa850', 0.1, '#2e2638', 0.14]), ash = over(ashPx, [rockPx, grass], ['#74605e', 0.08, '#8a7470', 0.13]);
// 赤い 水晶の かけらが ちらばる 地面
const gemfloor = (p, v, f, m) => { ground(p, v, f, m); for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(H(i, v, 821) * 12), y = 3 + Math.floor(H(i, v, 822) * 11), s = H(i, v, 823); p.set(x, y + 1, '#7a1c34'); p.set(x + 1, y + 1, '#a82c3c'); p.set(x, y, '#f0584c'); p.set(x + 1, y, '#c83c44'); p.set(x, y - 1, '#ffb09c'); if (s > 0.4) { p.set(x + 1, y - 1, '#f0584c'); p.set(x, y - 2, '#ffd8c8'); } if (s > 0.75) { p.set(x - 1, y, '#ff8a74'); p.set(x - 1, y + 1, '#7a1c34'); } } };
// 火の 花: 赤い 花びら・金色の しん
const flower = (p, v, f, m) => { ground(p, v, f, m); for (let i = 0; i < 4; i++) { const x = 3 + Math.floor(H(i, v, 826) * 10), y = 4 + Math.floor(H(i, v, 827) * 9), c = i & 1 ? ['#ff9c48', '#ffd08c'] : ['#f4584c', '#ff9c84']; p.set(x, y + 2, '#2a5c48'); p.set(x - 1, y + 2, '#3c7c58'); p.set(x + 1, y + 2, '#3c7c58'); p.set(x, y + 1, c[0]); p.set(x - 1, y, c[0]); p.set(x + 1, y, c[0]); p.set(x, y - 1, c[1]); p.set(x - 1, y - 1, c[0]); p.set(x + 1, y - 1, c[0]); p.set(x, y, '#fff0a0'); } };
// 主の 広間: 六角の 石だたみ（ドロドンの こうらと おなじ 形）。すきまが うっすら 赤い
const hallPx = (X, Y) => { const [d, id, dx, dy] = hex(X, Y), n = wide(X, Y, 8, 831); if (d < 1.5) return H(id % 5, id >> 2, 833) > 0.72 ? '#b84c3c' : '#643244'; if (d < 3) return dx + dy < 0 ? '#9a8c9e' : '#40364c'; const c = ['#665a70', '#5e5268', '#6e6278'][id % 3]; if (Math.abs(dx) + Math.abs(dy) < 2.2) return mix(c, '#8c7e92', 0.5); return n > 0.64 ? mix(c, '#84768a', 0.35) : c; };
const hall = over(hallPx, rockPx, ['#2e2638', 0.08, '#40364c', 0.12]);
// よう岩: なめらかに 流れる 金と だいだい ＋ その 場で うく 黒い 皮（さけ目が 明るい）
const flow = (X, Y, nx, ny, s) => { const kx = 64 / nx, ky = 16 / ny, A = Math.floor(X / kx), B = Math.floor(Y / ky), u = X / kx - A, w = Y / ky - B, q = (i, j) => H(mod(i, nx), mod(j, ny), s), a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w); return (q(A, B) * (1 - a) + q(A + 1, B) * a) * (1 - b) + (q(A, B + 1) * (1 - a) + q(A + 1, B + 1) * a) * b; };
const lavaPx = (X, Y, f, side) => {
  if (side) [X, Y] = [Y, X]; const Y1 = Y - f * 4, n = flow(X + Math.sin(Y1 * Math.PI / 8) * 1.2, Y1, 16, 2, 841), g = wide(X, Y, 16, 843) * 0.6 + wide(X, Y, 8, 845) * 0.4;
  const [d, id, dx, dy] = crack(X, Y + (f === 1 || f === 2 ? 1 : 0), 6, 847), s = H(id, 3, 849); // 皮
  if (s > 0.5 && g > 0.42) { const e = d - (s - 0.5) * 2.4; if (e > 3.4) return dx + dy < -2.4 ? '#8c5048' : H(X, Y, 851) > 0.95 ? '#d8603c' : '#5c3440'; if (e > 2.4) return dx + dy < 0 ? '#b8584a' : '#48283a'; if (e > 1.5) return '#ffe88c'; }
  const q = Math.sin((Y1 + Math.sin(X * Math.PI / 16) * 3) * Math.PI / 8); return q > 0.86 && n > 0.46 ? '#fff0a4' : n > 0.66 ? '#ffc04c' : n < 0.24 ? '#e84c24' : n < 0.42 ? '#f46a2c' : '#fc8c34';
};
const lava = (p, v, f, m) => { const [X, Y] = place(v), S = !!(v & 16), f1 = v & 32 ? (4 - f % 4) % 4 : f; put(p, (x, y) => { const B = () => lavaPx(X + x, Y + y, f1, S); if (!m) return B(); const q = depth(m, x, y) + wob(x, y, v); return q > 0.46 ? rockPx(X + x, Y + y) : q > 0.38 ? '#8a7c8c' : q > 0.3 ? '#3a2434' : q > 0.22 ? '#fff0a4' : q > 0.12 ? mix(B(), '#ffc04c', 0.6) : B(); }); };
// 石の 道
const ICE1 = ['#5c6c8c', '#8ca4c4', '#b8d0e4', '#ecf8ff'];
const slab = (p, l, h, C) => { // l … [左, 上, 右, 下, かど]（ドット）。h … あつみ
  for (const [x0, y0, x1, y1, r] of l) for (let y = y0; y <= y1 + h; y++) for (let x = x0; x <= x1; x++) { const T1 = Math.min(y, y1), cx = Math.min(x - x0, x1 - x), cy = Math.min(T1 - y0, y1 - T1); if (cx + cy < r) continue; p.set(x, y, y > y1 ? C[0] : cx + cy === r || x === x0 || y === y0 ? C[3] : x === x1 || y === y1 ? C[1] : C[2]); }
};
export const c16bcStone = (p, k, f = 0, v = 0) => { // 石だけ（よう岩なし）。遊びの 間に 地面へ ねかせる 絵にも つかう（c16bc-item-art.js）
  const s = v & 3;
  if (k === 1) { slab(p, [[0, 0, 15, 13, 2]], 2, ICE1); for (const [x, y] of [[3, 3], [11, 9]]) { p.set(x, y, '#ffffff'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) p.set(x + a, y + b, '#f4fcff'); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) p.set(x + a, y + b, '#9cc4e0'); } for (const [x, y] of [[9, 3], [5, 10], [12, 5], [7, 6]]) p.set(x, y, '#ffffff'); }
  else if (k === 2) { const C = ['#40384c', '#6c647c', '#908ca4', '#ccd4e4']; slab(p, s & 1 ? [[0, 0, 6, 6, 2], [9, 0, 15, 5, 1], [0, 9, 8, 13, 1], [10, 8, 15, 13, 2]] : [[0, 0, 8, 5, 2], [11, 0, 15, 7, 1], [0, 8, 5, 13, 1], [8, 9, 15, 13, 2]], 2, C); p.set(3, 3, '#ecf8ff'); p.set(12, 11, '#ecf8ff'); }
  else { const C = ['#4a2430', '#6c3c44', '#7c5058', '#ff9c5c']; const b = f === 1 || f === 2 ? 1 : 0; slab(p, s & 1 ? [[2, 2 + b, 5, 4 + b, 1], [10, 6, 13, 8, 1], [3, 10 + b, 6, 12 + b, 1]] : [[9, 2, 12, 4, 1], [2, 6 + b, 5, 8 + b, 1], [9, 11, 12, 13, 1]], 1, C); }
};
const stone = (k) => (p, v, f) => { lava(p, v, f, 0); c16bcStone(p, k, f, v); };
// がけと かべ: 柱の ように われた 黒い 岩。すきまに よう岩の すじ
const bface = (X, Y, y, w) => { const a = X + Math.sin(Y * 0.18) * 0.8, k = Math.floor(a / 5.334), r = mod(a, 5.334), h = Math.floor(H(mod(k, 12), 1, 861) * 9), L = mod(y + h, 11), hot = H(mod(k, 12), 3, 863) > 0.78; if (y < 2) return y ? '#5a4e64' : '#a494a8'; if (r < 1) return hot ? (y > 4 ? '#f0703c' : '#a83c3c') : '#241c2c'; if (L < 1) return '#2c2436'; const c = w ? ['#5c4a60', '#6c5870', '#4c3c52'] : ['#6a4e58', '#7c5c62', '#543e4c']; if (r < 2) return c[1]; return r > 4.3 ? c[2] : L < 2 ? c[1] : y > 12 ? mix(c[0], '#2c2436', 0.4) : c[0]; };
const iface = (X, Y, y, w) => { // 氷: たての 光と、よこの しま
  const n = wide(X, Y, 8, 911), a = X + (Y * 0.4), r = mod(a, 16), q = mod(Y + wide(X, Y, 16, 913) * 6, 8); const dr = 2 + Math.floor(H(X >> 1, 5, 915) * (w ? 5 : 8)); if (y < dr) return y < 2 ? '#ffffff' : X & 1 ? '#e4f2fd' : '#c0def4';
  const c = w ? ['#3c68a4', '#5488c4', '#78b0e0', '#b8e4fa'] : ['#50689a', '#6a8cc0', '#8cb4de', '#c8e8fa']; return r < 1.4 ? c[3] : r < 4 && n > 0.45 ? c[2] : q < 1 ? c[0] : y > 12 ? mix(c[1], c[0], 0.5) : n > 0.64 ? c[2] : n < 0.32 ? mix(c[0], c[1], 0.5) : c[1];
};
export const wallOf = (face, top, L) => (p, v, f, m) => {
  const [X, Y] = place(v), e = m >= 64 ? m & 15 : 0;
  if (m === SIDE || (m < 64 && m !== TOP) || (!(m & 128) && e & 4 && m !== TOP)) { put(p, (x, y) => face(X + x, Y + y, y)); if (m !== SIDE) { p.hline(0, 15, 15, L[2]); if (e & 2) p.vline(15, 0, 15, L[2]); if (e & 8) p.vline(0, 0, 15, L[2]); } return; }
  put(p, (x, y) => top(X + x, Y + y)); if (e & 1) { p.hline(0, 15, 0, L[0]); p.hline(0, 15, 1, L[1]); } if (e & 4) { p.hline(0, 15, 15, L[0]); p.hline(0, 15, 14, L[1]); } if (e & 2) p.vline(15, 0, 15, L[1]); if (e & 8) p.vline(0, 0, 15, L[0]);
};
const btop = (X, Y) => { const n = wide(X, Y, 8, 865) * 0.7 + wide(X, Y, 16, 867) * 0.3, g = mod(X * 0.5 + Y + Math.sin(X * Math.PI / 32) * 5, 21); return g < 1 ? '#3a2c3c' : n > 0.62 ? '#8a6c70' : n < 0.32 ? '#5c4654' : '#705662'; };
const bwtop = (X, Y) => { const n = wide(X, Y, 8, 868); return n > 0.62 ? '#463a50' : n < 0.32 ? '#30283a' : '#3a3046'; };
const iwtop = (X, Y) => { const n = wide(X, Y, 8, 917) * 0.7 + wide(X, Y, 16, 919) * 0.3, g = mod(X * 0.6 - Y + 64, 16); return g < 1 && n > 0.4 ? '#a4d0f0' : n > 0.62 ? '#5c8cc4' : n < 0.32 ? '#3c62a0' : '#4c78b4'; };
const cliffB = wallOf((X, Y, y) => bface(X, Y, y, 0), btop, ['#c4a49c', '#4c3844', '#241c2c']), wallB = wallOf((X, Y, y) => bface(X, Y, y, 1), bwtop, ['#a494a8', '#6c5c74', '#1c1624']);
const cliffC = wallOf((X, Y, y) => iface(X, Y, y, 0), snow, ['#ffffff', '#c4d8ec', '#2c3c68']), wallC = wallOf((X, Y, y) => iface(X, Y, y, 1), iwtop, ['#ecf8ff', '#94c4ec', '#1c2c58']);

// ═════ 氷の 山 ═════
const snowG = (p, v) => { const [X, Y] = place(v); put(p, (x, y) => snow(X + x, Y + y)); };
const ipathPx = (X, Y) => { const n = wide(X, Y, 16, 651) * 0.6 + wide(X, Y, 8, 653) * 0.4, h = H(X >> 1, Y >> 1, 655); return h > 0.965 ? '#a4b8d4' : n > 0.62 ? '#d4e0ee' : n < 0.36 ? '#b0c4dc' : '#c2d3e6'; };
const ipath = over(ipathPx, snow, ['#ffffff', 0.1, '#a0b4d0', 0.14]);
// すべる 氷: かがみの ような 水色に、坂の むき（たて）の 長い 光
const slidePx = (X, Y) => { const a = X + Y * 0.25, r = mod(a, 16), k = Math.floor(mod(a, 64) / 16), n = wide(X, Y, 16, 921), l = mod(Y + k * 23, 64); if (r > 3 && r < 4.6 && l < 44) return '#ffffff'; if (r >= 4.6 && r < 5.6 && l < 44) return '#dcf6ff'; if (r > 8 && r < 9 && l > 20 && l < 50) return '#e4f8ff'; if (r > 12.4 && r < 13.4 && l > 30) return '#5cb4e4'; return n > 0.6 ? '#94dcf6' : n < 0.36 ? '#6cc0ea' : '#80cef0'; };
// すべらない 氷: くもった 白・雪の つぶ・ぎざぎざの きざみ
const roughPx = (X, Y) => { const n = wide(X, Y, 8, 931) * 0.5 + wide(X, Y, 4, 933) * 0.5, g = mod(Y + Math.abs(mod(X, 8) - 4), 8), b = H(X >> 1, Y >> 1, 935); if (b > 0.93) return '#ffffff'; if (b < 0.03) return '#9cb4d4'; return g < 1 ? '#9cb4d4' : g < 2 ? '#ffffff' : n > 0.6 ? '#dce8f4' : n < 0.36 ? '#bccfe4' : '#ccdcec'; };
const rough = over(roughPx, snow, ['#ffffff', 0.08, '#a8bcd8', 0.12]);
// 洞くつの 床: 青い 氷に 白い ひび
const floorPx = (X, Y) => { const [d, id, dx, dy] = crack(X, Y, 4, 941), n = wide(X, Y, 8, 943); if (d < 0.9) return '#e4f6ff'; if (d < 2 && dx + dy > 0) return '#7ca4d0'; const c = ['#94b8dc', '#9cc0e2', '#8cb0d6'][id % 3]; return H(X, Y, 945) > 0.99 ? '#ffffff' : n > 0.64 ? mix(c, '#c0dcf0', 0.5) : n < 0.32 ? mix(c, '#7498c8', 0.4) : c; };
const floor = over(floorPx, snow, ['#ffffff', 0.09, '#7ca4d0', 0.12]), slide = over(slidePx, [floorPx, snow, roughPx], ['#ffffff', 0.1, '#4ca0d8', 0.12]);
// 大王の 広間: 六角の 氷の 石だたみに 雪の けっしょう
const ihallPx = (X, Y) => { const [d, id, dx, dy] = hex(X, Y); if (d < 1.4) return '#f4fcff'; if (d < 2.8) return dx + dy < 0 ? '#d4ecfa' : '#7ca0d0'; const c = ['#a8c8ea', '#b2d0ee', '#9ec0e4'][id % 3]; if (id % 2 === 0) { const a = Math.abs(dx), b = Math.abs(dy * 1.3); if (a + b < 1.4) return '#ffffff'; if (b < 0.9 && a < 5) return '#ecf8ff'; if (Math.abs(a - b * 0.62) < 0.8 && b < 5) return '#ecf8ff'; } return c; };
const ihall = over(ihallPx, snow, ['#ffffff', 0.09, '#7ca0d0', 0.12]);
// 灯りで とけた 地面: ぬれた 土・水たまり・草の 芽
const meltPx = (X, Y) => { const n = wide(X, Y, 8, 951) * 0.6 + wide(X, Y, 16, 953) * 0.4, b = H(X, Y >> 1, 955); return n > 0.68 ? (n > 0.74 ? '#7cc8ec' : '#4c88b8') : b > 0.965 ? '#8ed464' : b > 0.94 ? '#5aa850' : n < 0.36 ? '#8a6c5c' : H(X, Y, 957) > 0.98 ? '#d0b498' : '#9c7c68'; };
const melt = over(meltPx, [floorPx, snow, roughPx], ['#ffffff', 0.09, '#5c7ca0', 0.15]);
const poolPx = (X, Y, f) => { const n = wide(X, Y, 8, 961) * 0.6 + wide(X, Y, 16, 963) * 0.4, a = Math.sin((n * 2.6 + f / 4) * TAU); return a > 0.985 ? '#ffffff' : a > 0.92 ? '#c4ecfb' : n > 0.55 ? '#5cb0e4' : '#4498d4'; };
const pool = over(poolPx, [floorPx, snow, roughPx], ['#ffffff', 0.09, '#2c74b4', 0.14]);

// ───── 地図の 見本に 出る 小さな 絵 ─────
const G = { b: (p, v) => ground(p, v & 15, 0, 0), h: (p, v) => hall(p, v & 15, 0, 0), s: (p, v) => snowG(p, v & 15), i: (p, v) => floor(p, v & 15, 0, 0) }, dots = (g, ...l) => (p, v) => { G[g](p, v); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const SB = {
  GEM: dots('b', [8, 8, 5, 7.4, '#a01c38'], [7, 7, 3, 6, '#ee4a48'], [6, 5, 1.2, 3, '#ffe0c8']), GEMS: dots('b', [5, 9, 3, 5, '#cc2c40'], [11, 10, 3, 4, '#ee4a48'], [5, 7, 1, 2.4, '#ffe0c8']), ROCK: dots('b', [8, 9, 6.8, 5.6, '#2e2638'], [7, 8, 5.4, 4, '#746880']), PILLAR: dots('h', [8, 8, 6, 7.4, '#2e2638'], [8, 6, 4.8, 4, '#8c7e92']), VENT: dots('b', [8, 10, 6.4, 4.4, '#54404c'], [8, 9, 4, 2.4, '#ffb04c']), TREE: dots('b', [8, 13, 1.6, 3, '#2e2638'], [8, 6, 7, 6, '#b83434'], [6, 5, 4, 3, '#fc7c50']),
  LAMP: dots('b', [8, 11, 2, 4, '#8a7c88'], [8, 6, 3.6, 3.6, '#54485c']), LAMP_ON: dots('b', [8, 11, 2, 4, '#8a7c88'], [8, 6, 3.6, 3.6, '#ffd070']), NEST: dots('b', [8, 9, 7.4, 5, '#54404c'], [8, 8, 5, 3, '#e8a868']), SIGN: dots('b', [8, 12, 1, 3.6, '#54404c'], [8, 6, 6.4, 4.4, '#c8a08c']), FILL: dots('b'),
  TABLE: dots('b', [8, 9, 7, 5, '#54485c'], [8, 7, 6.4, 3.4, '#a89cac']), TABLE_ON: dots('b', [8, 9, 7, 5, '#54485c'], [8, 7, 6.4, 3.4, '#a89cac'], [8, 5, 3, 3.6, '#bcecff']), SPOT: dots('b', [8, 9, 6, 4.4, '#8a7c88'], [8, 8, 4, 2.6, '#bcecff']), ROOT: dots('b', [8, 8, 7, 7, '#2e2638'], [8, 9, 4, 5, '#7c3440']), ROOT_ON: dots('b', [8, 8, 7, 7, '#2e2638'], [8, 9, 4.6, 5.6, '#ffb04c']),
};
const SC = {
  ICE: dots('i', [8, 9, 7, 6.4, '#4c88c4'], [7, 8, 5.4, 5, '#b8e4fa']), GEM: dots('s', [8, 8, 4, 7, '#4c9cd8'], [7, 7, 2, 5, '#e4f8ff']), TREE: dots('s', [8, 8, 6, 7, '#569894'], [8, 5, 4, 3.4, '#ffffff']), ROCK: dots('s', [8, 9, 6.8, 5.4, '#6080b0'], [7, 7, 5.2, 3.4, '#ffffff']), PILLAR: dots('i', [8, 8, 5.4, 7.6, '#4c88c4'], [6.6, 7, 2.4, 6, '#e4f8ff']), SPIKE: dots('i', [5, 9, 2.6, 5.4, '#8cc8ee'], [11, 8, 3, 6.6, '#b8e4fa']), DRIFT: dots('s', [8, 9, 7.4, 5, '#a4c0e0'], [7, 8, 6, 3.8, '#ffffff']), FOSSIL: dots('i', [8, 8, 7.4, 7, '#4c88c4'], [8, 8, 4.4, 3.4, '#a8c0e0']), SIGN: dots('s', [8, 12, 1, 3.6, '#54465a'], [8, 6, 6.4, 4.4, '#d8a870']), FILL: dots('i'),
  DOOR: dots('i', [8, 8, 7.4, 7.6, '#3c68a4'], [8, 8, 5.6, 6.4, '#a4d8f6']), DOOR_ON: dots('i', [2, 8, 2, 7.6, '#3c68a4'], [14, 8, 2, 7.6, '#3c68a4']), LAMP: dots('i', [8, 11, 2, 4, '#6080b0'], [8, 6, 4, 4, '#5c78a8']), LAMP_ON: dots('i', [8, 11, 2, 4, '#6080b0'], [8, 6, 4, 4, '#ffd070']),
  ...Object.fromEntries(['WORD', 'WORD_L', 'WORD_R', 'WORD_U', 'WORD_D'].map((k, i) => [k, dots('i', [8, 8, 7.6, 6.6, '#3c68a4'], [8, 8, 6.4, 5.4, '#c4e8fa'], ...(i ? [[8 + [0, -2, 2, 0, 0][i], 8 + [0, 0, 0, -2, 2][i], 2, 2, '#3c68a4']] : []))])),
  OVEN: dots('i', [8, 9, 7, 6, '#6080b0'], [8, 10, 3.4, 3.4, '#28344c']), OVEN_ON: dots('i', [8, 9, 7, 6, '#6080b0'], [8, 10, 3.4, 3.4, '#ffb04c']), TABLE: dots('s', [8, 9, 7, 5, '#6080b0'], [8, 7, 6.4, 3.4, '#dcf0fc']), TABLE_ON: dots('s', [8, 9, 7, 5, '#6080b0'], [8, 7, 6.4, 3.4, '#dcf0fc'], [8, 5, 2.6, 3.6, '#ff8c3c']), ROOT: dots('i', [8, 8, 7, 7, '#3c68a4'], [8, 9, 4, 5, '#28344c']), ROOT_ON: dots('i', [8, 8, 7, 7, '#3c68a4'], [8, 9, 4.6, 5.6, '#a4f0ff']),
};
const GB = { GROUND: ground, PATH: ash, GEMFLOOR: gemfloor, HALL: hall, FLOWER: flower, LAVA: lava, CLIFF: cliffB, WALL: wallB, STONE1: stone(1), STONE2: stone(2), STONE3: stone(3) };
const GC = { SNOW: snowG, PATH: ipath, SLIDE: slide, ROUGH: rough, FLOOR: floor, HALL: ihall, MELT: melt, POOL: pool, CLIFF: cliffC, WALL: wallC };
const named = (t, o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [t(k), f])), MB = ['LAVA', 'STONE1', 'STONE2', 'STONE3'];
const all = (l, n) => Object.fromEntries(l.map((k) => [k, n]));
export const C16BC_PAINTERS = { ...named(tb, SB), ...named(tb, GB), ...named(tc, SC), ...named(tc, GC) }, C16BC_FRAMES = { ...named(tb, all(MB, 4)), [tc('POOL')]: 4 }, C16BC_SPEED = { ...named(tb, all(MB, 460)), [tc('POOL')]: 460 };

// ───── となりを 見て、絵を きめる ─────
const WB = ofB('CLIFF', 'WALL'), WC = ofC('CLIFF', 'WALL'), HOT = ofB('LAVA', 'STONE1', 'STONE2', 'STONE3'), BASE = ofB('GROUND', 'GEMFLOOR', 'FLOWER'), SNOWY = new Set([tc('SNOW'), tc('CLIFF'), T.C16A_SNOW]), GREEN = new Set([T.C16A_GRASS, T.C16A_FLOWER, T.C16A_CLIFF]);
const isB = (k) => BASE.has(k) || WB.has(k);
const NEXT = new Map([...[...BASE].map((k) => [k, (q) => GREEN.has(q)]), [tb('PATH'), (q) => isB(q) || GREEN.has(q)], [tb('HALL'), isB], ...['PATH', 'SLIDE', 'ROUGH', 'FLOOR', 'HALL', 'MELT'].map((k) => [tc(k), (q) => SNOWY.has(q)]), [tb('LAVA'), (q) => q !== -1 && !HOT.has(q)], [tc('POOL'), (q) => q !== -1 && q !== tc('POOL')]]);
// 氷の 上の 地面どうし（とけた 所と 床など）も さかいを まるく: MELT・SLIDE は 雪で ない となりにも ふちを つける
NEXT.set(tc('MELT'), (q) => q !== -1 && q !== tc('MELT')); NEXT.set(tc('SLIDE'), (q) => q !== -1 && q !== tc('SLIDE'));
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3), W = WB.has(k) ? WB : WC.has(k) ? WC : null;
  if (W) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !W.has(q) && !C16A_WALLS.has(q); }; return [p, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (k === tc('MELT') || k === tc('SLIDE') || k === tc('POOL')) { const c = [0, 0.5, 0]; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const q = at(x + i, y + j); if (SNOWY.has(q) || q === tc('PATH')) c[1]++; else if (q === tc('FLOOR') || q === tc('HALL') || q === tc('WALL')) c[0]++; else if (q === tc('ROUGH') || (q === tc('SLIDE') && k !== q)) c[2] += k === tc('SLIDE') ? 3 : 1; } return [p | (c.indexOf(Math.max(...c)) << 4), near(at, x, y, NEXT.get(k))]; }
  if (k === tb('PATH')) { let c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = at(x + i, y + j); c += GREEN.has(q) ? 1 : isB(q) ? -1 : 0; } return [p | (c > 0 ? 16 : 0), near(at, x, y, NEXT.get(k))]; }
  const n = NEXT.get(k), v = HOT.has(k) && C15A_EXT.map?.flow === 'x' ? p | 16 : HOT.has(k) && C15A_EXT.map?.flow === 'n' ? p | 32 : p; return [v, n ? near(at, x, y, n) : 0];
}
const mine = (k) => k >= 1751 && k <= 1850, prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (mine(k) ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([ofB('GROUND', 'GEMFLOOR', 'FLOWER', 'CLIFF'), tb('GROUND')], [ofB('PATH'), tb('PATH')], [ofB('HALL', 'WALL'), tb('HALL')], [ofC('SNOW', 'CLIFF'), tc('SNOW')], [ofC('PATH'), tc('PATH')], [ofC('FLOOR', 'WALL'), tc('FLOOR')], [ofC('HALL'), tc('HALL')], [ofC('SLIDE'), tc('SLIDE')], [ofC('ROUGH'), tc('ROUGH')], [ofC('MELT'), tc('MELT')]);
for (const k of Object.keys(SB)) C15A_STAND.add(tb(k)); for (const k of Object.keys(SC)) C15A_STAND.add(tc(k));
for (const k of MB) C15A_MOVE.add(tb(k)); C15A_MOVE.add(tc('POOL'));

// ───── 2.5D ─────
const HI = { [tb('CLIFF')]: 1.8, [tb('WALL')]: 2, [tc('CLIFF')]: 1.8, [tc('WALL')]: 2 };
export function c16bcBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 3, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
for (const k of [...WB, ...WC]) C16A_WALLS.add(k); // field3d.js の shellTop: 上の 面と よこの 面を 場所の もように
