// 第5部 第2章 第4幕「燃える氷」の じめん（1851〜1881。第158回）。render/tiles-c9a.js が まぜる
//   c16d_1 根の 道 … ROOTR（赤い 根の 上）・ROOTB（青い 根の 上）・MEET（2色が より合う 所）／c16d_2 光る 森 … GROUND・MOSS（光る こけ）・PATH・POOL
//   c16d_3 山の 心ぞう … HALL（六角の 石。目地が 赤と 青）・GEMFLOOR／c16d_4 光の 下 … PALE（しずかな 白い すな。鉄の 足あとは map.prints の art: 'iron'）
//   ・variant = ばしょ（4×4マス）＋ 16 … まわりの こけが 多い、mask = となりの 地面の 入りこみ（作り方は tiles-c16bc.js と おなじ）
//   ・立って いる 物の 絵は c16d-scene-parts.js、歩いた 人の 光る 足あとは c16d-steps.js
import { T } from '../../shared/tiles.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, wide, mod, near, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { crack, hex, over, wallOf } from './tiles-c16bc.js';

const t = (k) => T[`C16D_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18, TAU = Math.PI * 2;

// 森の 土: あい色の やわらかい 土に、光る つぶ
const groundPx = (X, Y) => { const n = wide(X, Y, 16, 1001) * 0.55 + wide(X, Y, 8, 1003) * 0.45, h = H(X >> 1, Y >> 1, 1005); if (H(X, Y, 1007) > 0.992) return '#8cf4d4'; return h > 0.97 ? '#54648c' : h < 0.02 ? '#343e62' : n > 0.62 ? '#4a5a80' : n < 0.36 ? '#38446a' : '#414f75'; };
// 光る こけ: ふわふわの じゅうたん。明るい 所と くらい 所が ゆっくり まざり、小さな 穂先が 光る
const mossPx = (X, Y) => {
  const n = wide(X, Y, 16, 1011) * 0.6 + wide(X, Y, 8, 1013) * 0.4, k = n > 0.62 ? 2 : n < 0.38 ? 0 : 1, A = Math.floor(X / 4), B = Math.floor(Y / 4), x = mod(X, 4), y = mod(Y, 4), h = H(mod(A, 16), mod(B, 16), 1015), ox = Math.floor(h * 97) % 3, oy = Math.floor(h * 31) % 2;
  if (h > 0.34) { if (y === oy && x === ox + (h > 0.7 ? 1 : 0)) return h > 0.955 ? '#f0ffdc' : ['#58c0ac', '#7cdcbc', '#a0f4cc'][k]; if (y === oy + 1 && x >= ox && x <= ox + 1) return ['#40a09c', '#5cc4ac', '#78dcb8'][k]; if (y === oy + 2 && x >= ox && x <= ox + 1) return ['#2c7c88', '#389490', '#48ac9c'][k]; }
  return ['#348c90', '#44a49c', '#54b8a4'][k];
};
const ground = over(groundPx, mossPx, ['#8cf0c4', 0.09, '#2c3a5c', 0.16]);
const mossG = (p, v) => { const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, mossPx(X + x, Y + y)); };
// ふみならした 道: むらさきの かわいた 土と 平らな 小石
const pathPx = (X, Y) => { const n = wide(X, Y, 16, 1021) * 0.6 + wide(X, Y, 8, 1023) * 0.4, [d, id, dx, dy] = crack(X, Y, 6, 1025, 0.7); if (id % 4 === 0 && d > 3) return dx + dy < -2 ? '#b8b0d0' : dx + dy > 2.4 ? '#6c6490' : '#9890b8'; return n > 0.62 ? '#8880ac' : n < 0.36 ? '#6e6894' : '#7b74a0'; };
const path = over(pathPx, [groundPx, mossPx], ['#5c5a88', 0.08, '#665f8c', 0.13], 0.62);
// 大きな 根の 上: たての すじ（むこうから こちらへ のびる）。光る すじが 1本
const rootPx = (C, s) => (X, Y) => { const a = X + Math.sin(Y * Math.PI / 32) * 3 + Math.sin(Y * Math.PI / 16 + 1) * 1.2, q = mod(a, 16), k = Math.floor(mod(a, 64) / 16), n = wide(X, Y, 8, s); if (q < 1.2) return C[0]; const l = mod(Y + k * 19, 64), v = 8 + Math.sin((Y + k * 21) * Math.PI / 16) * 2.4; if (Math.abs(q - v) < 0.8 && l < 46) return C[5]; if (Math.abs(q - v) < 1.7 && l < 47) return C[4]; const r = mod(q * 1.6 + n * 3, 5); return q < 3 ? C[3] : q > 14 ? C[1] : r < 0.9 ? C[1] : n > 0.64 ? C[3] : C[2]; };
const RR = ['#4c2438', '#6c3444', '#88464c', '#a86058', '#e4603c', '#ffc474'], RB = ['#26386c', '#345490', '#4470b0', '#6094cc', '#5cc8ec', '#dcfcff'];
export const rrPx = rootPx(RR, 1031), rbPx = rootPx(RB, 1033);
const rootr = over(rrPx, [groundPx, mossPx, rbPx], ['#2c2444', 0.1, '#5c3040', 0.14]), rootb = over(rbPx, [groundPx, mossPx], ['#222c50', 0.1, '#304c84', 0.14]);
// 2色の 根が より合う 所: ななめの なわ
export const meetPx = (X, Y) => { const a = X + Y * 0.5 + Math.sin(Y * Math.PI / 32) * 2, q = mod(a, 16), k = Math.floor(mod(a, 32) / 16), C = k ? RB : RR, n = wide(X, Y, 8, 1037); return q < 1.3 ? '#2c2850' : q < 3.4 ? C[3] : q > 14 ? C[1] : Math.abs(q - 8.4) < 0.8 ? C[5] : Math.abs(q - 8.4) < 1.7 ? C[4] : n > 0.6 ? C[3] : C[2]; };
const meetG = over(meetPx, [groundPx, mossPx], ['#2c2850', 0.1, '#4c3c68', 0.14]), meetR = over(meetPx, [null, null, rrPx, rbPx], ['#2c2850', 0, '#3c3460', 0.07], 0.5), meet = (p, v, f, m) => (v & 32 ? meetR : meetG)(p, v, f, m);
// 心ぞうの 広間: みがいた 六角の 石。目地が 赤と 青（場所で ゆっくり 入れかわる）
const hallPx = (X, Y) => { const [d, id, dx, dy] = hex(X, Y), n = wide(X, Y, 16, 1041), w = wide(X, Y, 16, 1043); if (d < 1.3) return w > 0.54 ? '#e0586c' : w < 0.46 ? '#4c94e0' : '#a070c8'; if (d < 2.7) return dx + dy < 0 ? '#a094c8' : '#3c3464'; const c = ['#645a92', '#6c629a', '#5c528a'][id % 3]; if (id % 7 === 0 && Math.abs(dx) + Math.abs(dy * 1.3) < 3) return dx < 0 ? '#ff8c84' : '#84d4ff'; return n > 0.62 ? mix(c, '#8c80b8', 0.4) : c; };
const hall = over(hallPx, [groundPx, mossPx], ['#34305c', 0.09, '#4c4478', 0.12]);
const gemfloor = (p, v, f, m) => { ground(p, v, f, m); const q = v & 15; for (let i = 0; i < 5; i++) { const x = 2 + Math.floor(H(i, q, 1051) * 12), y = 3 + Math.floor(H(i, q, 1052) * 11), C = i & 1 ? ['#1c3c80', '#3c84d0', '#90dcfc', '#ecffff'] : ['#6c1838', '#d03c4c', '#ff9088', '#ffe8dc']; p.set(x, y + 1, C[0]); p.set(x + 1, y + 1, C[0]); p.set(x, y, C[2]); p.set(x + 1, y, C[1]); p.set(x, y - 1, C[3]); if (H(i, q, 1053) > 0.5) { p.set(x + 1, y - 1, C[1]); p.set(x, y - 2, C[2]); } } };
// 光の 下: しずかな 白い すな。風の ない 丸い もよう
const palePx = (X, Y) => { const n = wide(X, Y, 16, 1061) * 0.65 + wide(X, Y, 8, 1063) * 0.35, g = mod(Y + Math.sin(X * Math.PI / 32) * 4 + n * 6, 16); if (H(X, Y, 1065) > 0.992) return '#ffffff'; return g < 1 ? '#a8accc' : g < 2 ? '#dcdeee' : n > 0.62 ? '#ccd0e4' : n < 0.36 ? '#b4b8d4' : '#c0c4dc'; };
const pale = over(palePx, [groundPx, mossPx], ['#8c90b8', 0.09, '#a0a4c8', 0.14]);
// 光る 池: そこから 明るい。ゆっくり ゆれる
const poolPx = (X, Y, f) => { const n = wide(X, Y, 8, 1071) * 0.6 + wide(X, Y, 16, 1073) * 0.4, a = Math.sin((n * 2.6 + f / 4) * TAU); return a > 0.985 ? '#f4fff0' : a > 0.92 ? '#a0fce0' : n > 0.55 ? '#38b8b8' : '#2c98ac'; };
const pool = over(poolPx, [groundPx, mossPx, palePx], ['#84f0d0', 0.1, '#1c6484', 0.14]);

// 土の がけ: 細い 根と、上から たれる こけ／広間の かべ: 赤と 青の 水晶の すじが 入った 岩
const eface = (X, Y, y) => { const L = 3 + Math.floor(H(X >> 1, 3, 1081) * 6) + Math.round(Math.sin(X * Math.PI / 16) * 1.5); if (y < L) return y < 1 ? '#b0ffd8' : y === L - 1 ? '#2c7480' : X & 1 ? '#54bca4' : '#44a49a'; const n = wide(X, Y, 8, 1083), a = mod(X + Math.sin(Y * 0.3) * 1.6, 11), k = Math.floor(mod(X + Math.sin(Y * 0.3) * 1.6, 64) / 11); if (k % 2 && a < 1.6) return a < 0.8 ? '#8c80a8' : '#5c5078'; if (H(X >> 1, Y >> 1, 1085) > 0.95) return '#6c6890'; return y > 13 ? '#2a2c50' : n > 0.6 ? '#4c4c78' : n < 0.36 ? '#343860' : '#40426c'; };
const etop = (X, Y) => { const c = mossPx(X, Y), n = wide(X, Y, 16, 1087); return mix(c, '#24506c', n > 0.6 ? 0.28 : 0.42); };
const wface = (X, Y, y) => { const a = X * 0.8 + Y * 0.5, k = Math.floor(mod(a, 64) / 12.8), r = mod(a, 12.8), n = wide(X, Y, 8, 1091); if (y < 2) return y ? '#5c5088' : '#a89cd0'; if (r < 1) return '#241f48'; if (r > 9 && r < 11.4 && k !== 2) { const C = k & 1 ? ['#3c84d0', '#90dcfc'] : ['#c83c54', '#ff9088']; return r < 9.8 ? C[1] : C[0]; } return y > 13 ? '#2c2650' : n > 0.62 ? '#5a4e88' : n < 0.34 ? '#383060' : '#473d74'; };
const wtop = (X, Y) => { const n = wide(X, Y, 8, 1093); return n > 0.62 ? '#3a3462' : n < 0.32 ? '#262246' : '#302a54'; };
const cliff = wallOf(eface, etop, ['#b0ffd8', '#2c7480', '#1c1e3c']), wall = wallOf(wface, wtop, ['#a89cd0', '#5c5088', '#181434']);

// ───── 地図の 見本に 出る 小さな 絵 ─────
const G = { g: (p, v) => ground(p, v & 15, 0, 0), h: (p, v) => hall(p, v & 15, 0, 0), p: (p, v) => pale(p, v & 15, 0, 0) }, dots = (g, ...l) => (p, v) => { G[g](p, v); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const heart = (c) => dots('h', [6, 8, 5, 7, '#d84458'], [10, 8, 5, 7, '#4c94e0'], [8, 8, 2.4, 5, c]);
const S16 = {
  SHROOM: dots('g', [8, 11, 2, 4.4, '#e0dcf4'], [8, 6, 7, 4.4, '#5cc8d8'], [6, 5, 2, 1.4, '#e0fff4']), SHROOMS: dots('g', [5, 11, 1.2, 3, '#e0dcf4'], [5, 8, 3.4, 2.4, '#f09cd0'], [11, 12, 1.2, 2.6, '#e0dcf4'], [11, 10, 3, 2, '#5cc8d8']), FERN: dots('g', [4, 9, 3.4, 2, '#3c9c8c'], [12, 9, 3.4, 2, '#3c9c8c'], [8, 7, 2, 5, '#6cd8a8']), BELL: dots('g', [8, 11, 0.8, 4, '#3c9c8c'], [6, 7, 2.4, 2.6, '#c8a4ff'], [11, 9, 2, 2.2, '#fff0a8']), ROCK: dots('g', [8, 9, 6.8, 5.4, '#2c3054'], [7, 7, 5, 3.4, '#54bca4']),
  GEMR: dots('g', [8, 8, 4, 7, '#a01c38'], [7, 7, 2, 5, '#ff9088']), GEMB: dots('g', [8, 8, 4, 7, '#2c64b0'], [7, 7, 2, 5, '#b0ecff']), TWIN: dots('h', [6, 8, 3, 7, '#d03c4c'], [10, 8, 3, 7, '#3c84d0']), PILLAR: dots('g', [6, 8, 4, 7.6, '#88464c'], [10, 8, 4, 7.6, '#4470b0']),
  LAMP: dots('g', [8, 11, 2, 4, '#a09cc4'], [8, 6, 5, 3.6, '#5c5888']), LAMP_ON: dots('g', [8, 11, 2, 4, '#e0dcf4'], [8, 6, 5, 3.6, '#ffe48c']), DRUM: dots('h', [8, 9, 6.4, 5, '#3c3464'], [8, 8, 5, 3, '#a094c8']), DRUM_ON: dots('h', [8, 9, 6.4, 5, '#3c3464'], [8, 8, 5, 3, '#fff0c8']),
  HEART1: heart('#a070c8'), HEART2: heart('#d0a0f0'), HEART3: heart('#ffffff'), DOOR: dots('p', [8, 8, 7.4, 7.4, '#7c84a0'], [8, 8, 6, 6, '#bcc4d8']), FILL: dots('g'), SIGN: dots('g', [8, 12, 1, 3.6, '#5c5078'], [8, 6, 6.4, 4.4, '#b0a0c8']),
};
const G16 = { GROUND: ground, MOSS: mossG, PATH: path, ROOTR: rootr, ROOTB: rootb, MEET: meet, HALL: hall, GEMFLOOR: gemfloor, POOL: pool, PALE: pale, CLIFF: cliff, WALL: wall };
export const C16D_PAINTERS = Object.fromEntries([...Object.entries(S16), ...Object.entries(G16)].map(([k, f]) => [t(k), f])), C16D_FRAMES = { [t('POOL')]: 4 }, C16D_SPEED = { [t('POOL')]: 520 };

// ───── となりを 見て、絵を きめる ─────
const W = of('CLIFF', 'WALL'), SOIL = of('GROUND', 'GEMFLOOR'), WILD = of('GROUND', 'GEMFLOOR', 'MOSS', 'CLIFF');
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3);
  if (W.has(k)) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !W.has(q) && !C16A_WALLS.has(q); }; return [p, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (k === t('MOSS')) return [p, 0]; if (SOIL.has(k)) return [p, near(at, x, y, (q) => q === t('MOSS'))];
  if (!G16_IDS.has(k)) return [p, 0]; let m = 0, g = 0.5, w = 0; for (let j = -2; j < 3; j++) for (let i = -2; i < 3; i++) { const q = at(x + i, y + j); if (q === t('MOSS')) m++; else if (WILD.has(q)) g++; else if (q === t('PALE')) w++; }
  if (k === t('POOL')) return [p | (w > m && w > g ? 32 : m > g ? 16 : 0), near(at, x, y, (q) => q !== -1 && q !== k)];
  if (k === t('ROOTR') && [[1, 0], [-1, 0], [0, -1], [0, 1]].some(([i, j]) => at(x + i, y + j) === t('ROOTB'))) return [p | 32, near(at, x, y, (q) => q === t('ROOTB'))];
  if (k === t('MEET')) { const c = [0, 0]; for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1], [-1, -1], [1, -1]]) { const q = at(x + i, y + j); if (q === t('ROOTR')) c[0]++; else if (q === t('ROOTB')) c[1]++; } if (c[0] || c[1]) return [p | (c[0] >= c[1] ? 32 : 48), near(at, x, y, (q) => q === t('ROOTR') || q === t('ROOTB'))]; }
  return [p | (m > g ? 16 : 0), near(at, x, y, (q) => WILD.has(q))];
}
const G16_IDS = new Set(Object.keys(G16).map(t)), prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (k >= 1851 && k <= 1881 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('GROUND', 'GEMFLOOR', 'CLIFF'), t('GROUND')], ...['MOSS', 'PATH', 'ROOTR', 'ROOTB', 'MEET', 'PALE'].map((k) => [of(k), t(k)]), [of('HALL', 'WALL'), t('HALL')]);
for (const k of Object.keys(S16)) C15A_STAND.add(t(k)); C15A_MOVE.add(t('POOL')); for (const k of W) C16A_WALLS.add(k);

const HI = { [t('CLIFF')]: 1.8, [t('WALL')]: 2.2 };
export function c16dBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 3, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
