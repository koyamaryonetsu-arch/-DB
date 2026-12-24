// 第4部 第3章 第3幕「四つのほしがり」の とくべつな え の A役の 分（render/c9a-npc-art.js が まぜる。第147回 A役）
// ※ ネタバレ注意（docs/plan-part4.md の 18）。王・ほしがり・小さな 光は C班
// 遊びの 物（world/qv-scenes-c14c.js）: 水 … ハンドル・さく・石・横穴・板・おけの 舟・流れ / 実り … ふくろ・荷車の かたむき / 明かり … ランタン・火の 玉・こうもり・暗闇の 手 / 風 … 3×3マスの 凧
//   c14cx_f_… は 地面に ねかせて かく（client/qv-scene-view.js の lay）
import { Painter } from './pixel.js';

const WD = { d: '#5a3818', m: '#8a5c30', l: '#c08a50' };
const line = (p, x1, y1, x2, y2, c, r = 1) => { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 1.5)); for (let i = 0; i <= n; i++) { const x = x1 + (x2 - x1) * i / n, y = y1 + (y2 - y1) * i / n; if (r <= 1) p.set(x, y, c); else p.ellipse(x + 0.5, y + 0.5, r / 2 + 0.3, r / 2 + 0.3, c); } };

// ───── 水 ─────
function wheel(f) {
  const p = new Painter(24, 26), a = 0.4 + f * 0.39, cx = 12, cy = 9.8;
  p.rect(10, 12, 4, 13, WD.d); p.vline(10, 12, 24, WD.l);
  for (let y = 0; y < 21; y++) for (let x = 0; x < 24; x++) { const r = Math.hypot(x - cx, y - cy); if (r < 9.6 && r > 6.6) p.set(x, y, r > 8.7 ? '#7a3a2a' : r < 7.4 ? '#a04830' : y < cy - 3 ? '#e88a60' : '#c85a3a'); }
  for (let i = 0; i < 4; i++) { const t = a + i * Math.PI / 4; line(p, 12 - Math.cos(t) * 8, 9.8 - Math.sin(t) * 8, 12 + Math.cos(t) * 8, 9.8 + Math.sin(t) * 8, '#e07a50', 1.6); }
  p.ellipse(12, 9.8, 2.6, 2.6, '#ffd070'); p.set(11, 9, '#ffffff'); if (f % 2) p.set(5, 4, '#ffd8b8');
  return { p, oc: '#2a1410' };
}
function grate() { const p = new Painter(34, 20); for (let x = 1; x < 33; x += 5) { p.rect(x, 2, 2, 17, '#5a6474'); p.vline(x, 2, 18, '#98a4b8'); } for (const y of [4, 13]) { p.rect(0, y, 34, 2, '#48505e'); p.hline(0, 33, y, '#8894a8'); } return { p, oc: '#1c222c' }; }
function stone(n) {
  const w = [18, 26, 34][n - 1], h = [14, 20, 26][n - 1], p = new Painter(w, h);
  p.ellipse(w / 2, h * 0.58, w / 2 - 1, h * 0.4, '#5a5e6a'); p.ellipse(w / 2 - 1, h * 0.5, w / 2 - 2.6, h * 0.36, '#8a909e'); p.ellipse(w * 0.38, h * 0.36, w * 0.2, h * 0.16, '#b8bec8');
  for (let i = 0; i < n * 3; i++) p.set(Math.round(w * (0.25 + 0.5 * ((i * 0.37) % 1))), Math.round(h * (0.4 + 0.35 * ((i * 0.61) % 1))), '#4a4e5a');
  p.ellipse(w * 0.72, h * 0.62, w * 0.1, h * 0.07, '#5a8a4a'); if (n < 3) line(p, w * 0.45, h * 0.2, w * 0.6, h * 0.7, '#3a3e4a');
  return { p, oc: '#24262e' };
}
function hole(jet, f) {
  const p = new Painter(26, 22);
  p.ellipse(13, 9, 9, 8, '#7a7060'); p.ellipse(13, 9, 7, 6.2, '#14181e'); for (const [x, y] of [[5, 4], [21, 5], [4, 12], [22, 13]]) p.ellipse(x, y, 2, 1.6, '#988c78');
  if (jet) for (let i = 0; i < 16; i++) { const t = i / 16; p.ellipse(13 + Math.sin(i + f) * 1.6, 9 + t * 11, 3 - t, 1.6, i % 2 ? '#a8e0ff' : '#5ab0e0'); }
  return { p, oc: '#2a2620' };
}
function plug() { // 石で ふさいだ 横穴
  const p = new Painter(26, 22);
  p.ellipse(13, 9, 9, 8, '#7a7060'); p.ellipse(13, 9, 7.4, 6.6, '#5a5e6a'); p.ellipse(12, 8, 6, 5.2, '#8a909e'); p.ellipse(10.4, 6.4, 2.6, 1.8, '#b8bec8');
  for (const [x, y] of [[5, 4], [21, 5], [4, 12], [22, 13]]) p.ellipse(x, y, 2, 1.6, '#988c78');
  return { p, oc: '#2a2620' };
}
function boardGate(on) { // 水路の 板（下りて いる・上がって いる）
  const p = new Painter(36, on ? 30 : 24), y0 = on ? 1 : 6;
  p.rect(0, on ? 5 : 1, 3, on ? 25 : 23, WD.d); p.rect(33, on ? 5 : 1, 3, on ? 25 : 23, WD.d); p.vline(0, on ? 5 : 1, on ? 29 : 23, WD.l); p.vline(33, on ? 5 : 1, on ? 29 : 23, WD.l);
  for (let i = 0; i < 3; i++) { p.rect(3, y0 + i * 5, 30, 5, i % 2 ? WD.m : '#a87040'); p.hline(3, 32, y0 + i * 5, WD.l); p.hline(3, 32, y0 + i * 5 + 4, WD.d); }
  p.rect(16, y0 - 1, 4, 17, '#68707e'); p.vline(16, y0 - 1, y0 + 15, '#98a4b8');
  return { p, oc: '#2a1a10' };
}
function tub(f) { // おけの 舟（['ride'] の 絵。人の 足もと）
  const p = new Painter(26, 17), y = f % 2 ? 1 : 0;
  p.ellipse(13, 13, 12, 3.6, '#a8e0f8'); p.ellipse(13, 5 + y, 11, 4.4, WD.l); p.ellipse(13, 5 + y, 9, 3, '#5a3818');
  for (let x = 2; x < 24; x++) { const h = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 12.5) / 11) ** 2)) * 3); p.vline(x, 5 + y + h, 11 + h, x % 5 === 2 ? WD.d : x < 9 ? WD.l : WD.m); }
  for (let x = 2; x < 24; x++) { const h = Math.round(Math.sqrt(Math.max(0, 1 - ((x - 12.5) / 11) ** 2)) * 3); p.set(x, 8 + y + h, '#c8a040'); }
  return { p, oc: '#2a1808' };
}
// 水路の 水（1マス。地面に ねかせる。f で 流れる。deep … たまって あふれそう・wave … 水の 先の 白い 波）
function water(f, k) {
  const p = new Painter(16, 16), base = k === 'deep' ? '#2a78c0' : '#4a9edc', mid = k === 'deep' ? '#4a9ad8' : '#78c2f0', hi = k === 'deep' ? '#8ad0f4' : '#c8f0ff';
  p.rect(0, 0, 16, 16, base);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const w = Math.sin(x * Math.PI / 4 + Math.sin(y * Math.PI / 8 + f * 3.14) * 1.4) + Math.cos((y - f * 4) * Math.PI / 4 + x * Math.PI / 8); if (w > 1.25) p.set(x, y, hi); else if (w > 0.45) p.set(x, y, mid); }
  if (k === 'wave') for (let i = 0; i < 13; i++) { const x = (i * 7 + f * 3) % 16, y = (i * 5 + f * 5) % 16; p.ellipse(x, y, 1.9, 1.5, i % 3 ? '#ffffff' : '#d8f2ff'); }
  return { p, oc: null };
}
// ───── 食べ物 ─────
function sack(n) {
  const w = [14, 18, 24][n - 1], h = [13, 17, 21][n - 1], p = new Painter(w, h);
  p.ellipse(w / 2, h * 0.62, w / 2 - 1, h * 0.36, '#a87a44'); p.ellipse(w / 2 - 0.6, h * 0.56, w / 2 - 2, h * 0.32, '#d8ac6c'); p.ellipse(w * 0.36, h * 0.46, w * 0.14, h * 0.12, '#f0d098');
  p.rect(Math.round(w / 2 - 2), 1, 4, Math.round(h * 0.26), '#c0925a'); p.hline(Math.round(w / 2 - 3), Math.round(w / 2 + 2), Math.round(h * 0.26), '#c84a3a');
  for (let i = 0; i < n; i++) p.ellipse(w / 2 - (n - 1) * 1.8 + i * 3.6, h * 0.66, 1.2, 1.2, '#7a4a20'); // 点の 数 … 重さ
  return { p, oc: '#3a2410' };
}
// 荷車（かたむき l2 … 左が 下に 大きく 〜 r2。まん中の 目じるしの 玉が、まっすぐの 時だけ 緑）
function cart(k) {
  const s = { l2: -2, l1: -1, 0: 0, r1: 1, r2: 2 }[k] || 0, W = 62, M = W / 2, p = new Painter(W, 34), dy = (x) => Math.round((x - M) * s * 0.11), Y = 12;
  for (const x of [14, 48]) { const y = 25 + Math.round(dy(x) / 3); p.ellipse(x, y, 8, 8, WD.d); p.ellipse(x, y, 6.4, 6.4, '#c08a4c'); for (const [a, b] of [[1, 0], [0, 1], [0.7, 0.7], [0.7, -0.7]]) line(p, x - a * 6 - 0.5, y - b * 6 - 0.5, x + a * 6 - 0.5, y + b * 6 - 0.5, WD.d); p.ellipse(x, y, 2.2, 2.2, '#f0c878'); }
  for (let x = 1; x < W - 1; x++) { const d = dy(x); p.vline(x, Y + d, Y + 7 + d, WD.m); p.set(x, Y + d, WD.l); p.set(x, Y + 1 + d, WD.l); p.set(x, Y + 7 + d, WD.d); if (x % 10 === 1) p.vline(x, Y + d, Y + 7 + d, WD.d); }
  for (const x of [2, W - 6]) { const d = dy(x); p.rect(x, Y - 6 + d, 4, 7, WD.m); p.vline(x, Y - 6 + d, Y + d, WD.l); }
  line(p, M, Y + 2, M + s * 2.6, 2, '#e8e4d8', 1.2); p.ellipse(M, Y + 4, 2.4, 2.4, s ? '#e06a4a' : '#6ae070'); p.set(M - 1, Y + 2, '#ffffff');
  return { p, oc: '#3a2010' };
}
// ───── 明かり ─────
function lantern(k, f) {
  const p = new Painter(14, 24), on = k !== 'off', lit = k === 'on' ? ['#ffb838', '#ffe070', '#fff8d0'] : ['#d87828', '#f0a840', '#ffd890'];
  p.hline(5, 8, 0, '#4a4e5e'); p.vline(4, 1, 3, '#4a4e5e'); p.vline(9, 1, 3, '#4a4e5e'); p.rect(4, 4, 6, 2, '#5a5e70'); p.rect(2, 6, 10, 2, '#7a7e90'); p.hline(2, 11, 6, '#a8acbc');
  p.rect(2, 8, 10, 12, on ? lit[0] : '#2e3244');
  if (on) { p.rect(3, 9, 8, 10, lit[1]); p.ellipse(7, 14.6, k === 'on' ? 2.8 : 1.9, (k === 'on' ? 4.2 : 2.8) + (f % 2) * 0.5, lit[2]); p.set(7, 9 + (f % 2), '#ffffff'); } else { p.rect(3, 9, 8, 10, '#454a60'); p.vline(4, 10, 14, '#6a7088'); p.vline(7, 15, 18, '#1a1c28'); }
  p.vline(2, 8, 19, '#5a5e70'); p.vline(11, 8, 19, '#3e4252'); p.rect(1, 20, 12, 3, '#5a5e70'); p.hline(1, 12, 20, '#8a8ea0');
  return { p, oc: '#14141e' };
}
function spark(f) { const p = new Painter(12, 12), k = f % 2; p.ellipse(6, 6, 4.6 + k * 0.6, 4.6 + k * 0.6, '#ff9a38'); p.ellipse(6, 6, 3, 3, '#ffd860'); p.ellipse(6, 6, 1.5, 1.5, '#ffffff'); return { p, oc: null }; }
function bat(f) {
  const p = new Painter(24, 16), up = f % 2;
  for (const d of [-1, 1]) for (let i = 0; i < 9; i++) { const x = 11.5 + d * (3 + i), y = up ? 8 - i * 0.75 : 7 + i * 0.4, h = 5 - (i % 3 === 2 ? 0 : 1.6) - i * 0.2; p.vline(Math.round(x), Math.round(y), Math.round(y + h), i % 3 === 0 ? '#3a2a50' : '#5a4078'); }
  p.ellipse(12, 9, 4, 4.4, '#4a3462'); p.ellipse(11.6, 8, 3, 2.8, '#6a5088'); for (const x of [9, 14]) { p.vline(x, 3, 5, '#4a3462'); p.set(x, 4, '#c890a8'); } p.set(10, 8, '#ffe060'); p.set(13, 8, '#ffe060'); p.set(11, 11, '#ffffff'); p.set(13, 11, '#ffffff');
  return { p, oc: '#1a1026' };
}
function hand(f) { // 地面から のびる 暗闇の 手（こわすぎない・丸い 指）
  const p = new Painter(20, 26), k = f % 2;
  p.ellipse(10, 23, 8, 2.6, '#1c1230'); for (let y = 11; y < 24; y++) { const w = 3 + (y > 19 ? (y - 19) * 0.7 : 0); p.hline(Math.round(10 - w), Math.round(9 + w), y, '#3a2660'); p.set(Math.round(10 - w), y, '#6a4aa0'); }
  p.ellipse(10, 11, 5.4, 4.4, '#3a2660'); p.ellipse(8.6, 10, 3, 2.4, '#5a3e8c');
  [[4.6, 6 + k], [8, 3.4], [11.6, 3.2 + k], [15, 6]].forEach(([x, y]) => { line(p, 10, 11, x, y, '#3a2660', 1.7); p.ellipse(x, y, 1.9, 1.9, '#5a3e8c'); });
  return { p, oc: '#120a20' };
}
// ───── 風 ─────
// 3×3マスの 凧（地面に ねかせる）。1 … 赤と 白・2 … 青と 白。まん中に お日さまの 顔
function kite(n) {
  const p = new Painter(48, 48), c = n === 2 ? ['#3a78d0', '#2a5ca8', '#5a98e8'] : ['#e05040', '#b83830', '#f07860'];
  for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) { const u = Math.abs(x - 23.5), v = Math.abs(y - 23.5), red = v > u ? v > 9 && v > 11 : false, side = v > 12; p.set(x, y, red || side ? (y % 6 === 5 ? c[1] : x % 8 === 0 ? c[2] : c[0]) : y % 6 === 5 ? '#e8dcc8' : '#fdf6e8'); }
  line(p, 2, 2, 45, 45, '#9a6a34', 1.5); line(p, 45, 2, 2, 45, '#9a6a34', 1.5); for (const x of [16, 31]) { p.vline(x, 12, 35, '#c89a5c'); }
  for (const q of [0, 1, 46, 47]) { p.hline(0, 47, q, q % 47 ? '#a87440' : '#7a4e24'); p.vline(q, 0, 47, q % 47 ? '#a87440' : '#7a4e24'); }
  for (let i = 0; i < 12; i++) { const t = i * Math.PI / 6; line(p, 24 + Math.cos(t) * 9, 24 + Math.sin(t) * 9, 24 + Math.cos(t) * 12, 24 + Math.sin(t) * 12, '#f0a830', 1.2); }
  p.ellipse(24, 24, 9.4, 9.4, '#e8a028'); p.ellipse(24, 24, 8.4, 8.4, '#ffd850'); p.ellipse(21.6, 20.6, 3.4, 2, '#fff0a0');
  p.rect(20, 21, 2, 3, '#6a4010'); p.rect(26, 21, 2, 3, '#6a4010'); p.ellipse(19, 26, 1.4, 1, '#f09060'); p.ellipse(29.4, 26, 1.4, 1, '#f09060'); for (const [x, y] of [[20, 26], [21, 27], [22, 28], [23, 28], [24, 28], [25, 28], [26, 27], [27, 26]]) p.set(x, y, '#8a4a14');
  for (const [x, y] of [[1, 1], [44, 1], [1, 44], [44, 44]]) { p.rect(x, y, 3, 3, '#f0c048'); p.set(x, y, '#fff0a8'); }
  return { p, oc: null };
}
// どんぐり・大どんぐり・いがぐり（より道 a12）
function acorn(big) { const p = big ? new Painter(18, 20) : new Painter(12, 13), k = big ? 1.5 : 1; p.ellipse(6 * k, 7.6 * k, 3.8 * k, 4.4 * k, '#a8682c'); p.ellipse(5 * k, 6.8 * k, 1.5 * k, 2.4 * k, '#e0a45c'); p.ellipse(6 * k, 3.8 * k, 4.6 * k, 2.4 * k, big ? '#d8a020' : '#6a4a26'); p.hline(Math.round(2.4 * k), Math.round(9 * k), Math.round(3 * k), big ? '#ffe070' : '#94703c'); p.rect(Math.round(5.6 * k), 0, big ? 2 : 1, Math.round(2 * k), '#5a3c1c'); return { p, oc: '#2e1a0a' }; }
function iga() { const p = new Painter(16, 16); for (let i = 0; i < 16; i++) { const t = i * Math.PI / 8; line(p, 8 + Math.cos(t) * 4, 8 + Math.sin(t) * 4, 8 + Math.cos(t) * 7.4, 8 + Math.sin(t) * 7.4, i % 2 ? '#8ac04a' : '#b8e070', 1); } p.ellipse(8, 8, 4.8, 4.6, '#6a9a34'); p.ellipse(6.8, 6.8, 2, 1.8, '#a8d860'); return { p, oc: '#24380e' }; }
// 湯気（しろい 小さな ふくらみ。台本の actor の live: 'steam' で のぼる）
function steam() { const p = new Painter(12, 14); for (const [x, y, r] of [[6, 10, 2.2], [4.4, 6.4, 1.9], [7, 3, 1.4]]) { p.ellipse(x, y, r, r, '#c8d0dc'); p.ellipse(x - 0.4, y - 0.4, r * 0.6, r * 0.6, '#ffffff'); } return { p, oc: null }; }

export function paintC14cxSpecial(kind, dir, f) {
  if (!kind.startsWith('c14cx_')) return null;
  const k = kind.slice(6);
  if (k.startsWith('stone')) return stone(Number(k[5]));
  if (k.startsWith('sack')) return sack(Number(k[4]));
  if (k.startsWith('cart_')) return cart(k.slice(5));
  if (k.startsWith('lan_')) return lantern(k.slice(4), f);
  if (k.startsWith('f_kite')) return kite(Number(k[6]));
  switch (k) {
    case 'wheel': return wheel(f);
    case 'grate': return grate();
    case 'hole': return hole(false, f);
    case 'hole_jet': return hole(true, f);
    case 'plug': return plug();
    case 'board': return boardGate(false);
    case 'board_on': return boardGate(true);
    case 'tub': return tub(f);
    case 'f_water': return water(f, '');
    case 'f_deep': return water(f, 'deep');
    case 'f_wave': return water(f, 'wave');
    case 'spark': return spark(f);
    case 'bat': return bat(f);
    case 'hand': return hand(f);
    case 'steam': return steam();
    case 'don': return acorn(false);
    case 'bigdon': return acorn(true);
    case 'iga': return iga();
    default: return null;
  }
}
export const C14CX_SPECIALS = [...['wheel', 'grate', 'stone1', 'stone2', 'stone3', 'hole', 'hole_jet', 'plug', 'board', 'board_on', 'tub', 'f_water', 'f_deep', 'f_wave', 'sack1', 'sack2', 'sack3', 'cart_l2', 'cart_l1', 'cart_0', 'cart_r1', 'cart_r2',
  'lan_on', 'lan_low', 'lan_off', 'spark', 'bat', 'hand', 'f_kite1', 'f_kite2', 'steam', 'don', 'bigdon', 'iga'].map((k) => `c14cx_${k}`)];
