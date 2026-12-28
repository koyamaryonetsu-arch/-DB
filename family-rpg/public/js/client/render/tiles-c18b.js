// 第6部 第1章 第2幕の じめん（2091〜2170。土地の 係）。render/tiles-c9a.js が まぜる ※ ネタバレ注意
//   宙づりの 船団: SHIP 甲板・PLANK わたり板・VFOG 谷の 霧・CLIFF がけ・LEDGE 岩だな・RAIL 船べり・LOAD 荷（船の 上の 物）・LEVER つり合いの 取っ手
//   札の 家: KFLOOR 流木の 床・KWALL 船の ドアの かべ・KFILL 物・KRUG しき布／びんの 山: GSAND けずれた ガラスの 砂（かたい 道）・GLA 青・GLB 緑・GLC 茶（びんの 坂 ＝ 走ると くずれる）・CLOTH 布の 道・GWALL びんの かべ・GSTEEP 急な がけ・GFILL 物・GSKY 空
//   上の たな: SFLOOR・SWALL・SFILL
//   ・びんの 坂は 64×64ドットの 絵を 1回だけ 作って 使い回す（色だけ 3つ）。走っては いけない 所 ＝ ころがる びんが 見える 所
import { T } from '../../shared/tiles.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, wide, mod, near, H } from './tiles-c15a.js';
import { C16A_WALLS } from './tiles-c16a.js';
import { over, wallOf } from './tiles-c16bc.js';

const t = (k) => T[`C18B_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18, TAU = Math.PI * 2;
// ═════ 宙づりの 船団 ═════ 第1幕の 白い 砂・かわいた 灰色と 分けて、しめった こげ茶・こけの 緑・青い 霧
const PLK = [['#8a6a48', '#a3835c', '#7a5c3d'], ['#7b5d40', '#947352', '#6c5036'], ['#977650', '#b08d63', '#866744'], ['#6f5742', '#877055', '#614a38']];
const shipPx = (X, Y) => { const r = Y >> 3, y = Y & 7, j = mod(X + H(r, 1, 2001) * 64, 32), q = Math.floor(mod(X + H(r, 1, 2001) * 64, 64) / 32), P = PLK[Math.floor(H(r, q, 2004) * 4)], g = H(X >> 3, Y, 2005); if (y === 7) return wide(X, r * 8, 8, 2007) > 0.8 ? '#4d5a36' : '#33291f'; if (Math.floor(j) === 0) return '#3d3126'; if (Math.floor(j) === 2 && y === 3) return '#b88c54'; if (y === 6 && wide(X, r * 8, 8, 2007) > 0.86) return '#5f6b42'; if (y === 0) return P[1]; return g > 0.8 ? P[2] : P[0]; }; // 板 1まいごとに 色が ちがう。こけは 板の すき間に 少しだけ
const SOFT = (l) => (v) => l[Math.max(0, Math.min(l.length - 1, Math.floor(v * l.length)))], FOG = SOFT(['#809aa5', '#869fa9', '#8ca4ae', '#93aab3', '#9bb1b9', '#a4b9bf', '#aec1c6']);
const vfogPx = (X, Y, f = 0) => { const a = f * TAU / 4, n = wide(X + Math.sin(a) * 2, Y, 2, 2011) * 0.45 + wide(X, Y + Math.cos(a) * 1.5, 4, 2013) * 0.35 + (0.5 + 0.5 * Math.sin((Y + Math.sin(X * TAU / 64) * 7) * TAU / 32)) * 0.2; return FOG((n - 0.24) * 1.9 + ((X + Y) & 1) * 0.07); }; // やわらかい 霧（もようを 出さない）
const rockPx = (X, Y) => { const n = wide(X, Y, 8, 2021) * 0.6 + wide(X, Y, 16, 2023) * 0.4, h = H(X, Y, 2025), m = wide(X, Y, 8, 2027); if (m + h * 0.16 > 0.86) return h > 0.6 ? '#7b8061' : '#70765a'; if (h > 0.985) return '#b8b2a0'; if (h < 0.014) return '#4a4c48'; return n > 0.62 ? '#8b887b' : n < 0.36 ? '#696960' : '#7a786d'; };
const plankT = (p, v, f, m) => { // わたり板: 板 4まいと、両わきの 綱。m の 1 … たて（人が 上下に わたる）
  const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16, up = !!(v & 16);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const a = up ? y : x, b = up ? x : y, A = (up ? Y : X) + a, k = A & 7, i = A >> 3, n = H(i, 1, 2031), L = v & 32, R = v & 64; let c = k === 7 ? null : k === 0 ? '#c8a878' : k === 6 ? '#5a4430' : n > 0.6 ? '#a08258' : n < 0.3 ? '#83683f' : '#927448'; if (c && H(A, b >> 2, 2033) > 0.86) c = '#6e5638'; if (!c) c = '#4c5f69'; if (L && b < 2) c = b ? '#5e4a30' : (A & 3) < 2 ? '#e2cc98' : '#b49a66'; if (R && b > 13) c = b === 14 ? '#e2cc98' : (A & 3) < 2 ? '#b49a66' : '#5e4a30'; p.set(x, y, c); }
};
const cliffF = (X, Y) => { const n = wide(X, Y, 8, 2041), g = mod(X + Math.sin(Y * TAU / 32) * 3 + H(0, Y >> 4, 2043) * 9, 16), h = H(X >> 1, Y >> 1, 2045); if (g < 1) return '#34383a'; if (g < 2) return '#8f8d80'; if (wide(X, Y, 4, 2047) > 0.7) return h > 0.5 ? '#5e6e42' : '#4e5c3a'; return n > 0.62 ? '#6f6f67' : n < 0.36 ? '#4c4f4e' : '#5e605b'; };
const cliffT = (X, Y) => { const n = wide(X, Y, 8, 2049); return n > 0.64 ? '#4c5447' : n < 0.34 ? '#363c3b' : '#414844'; };
const railF = (X, Y, y) => { const u = X & 15; if (y < 3) return y === 0 ? '#c49c68' : y === 2 ? '#4a3826' : '#9a774c'; if (u < 3) return u === 0 ? '#b08a5a' : '#7c603e'; return y > 12 ? '#453525' : y & 1 ? '#6a4e34' : '#745739'; };
// ═════ 札の 家 ═════ 長さの ちがう 流木の 床・色の ちがう 船の ドアを 並べた かべ
const kfloorPx = (X, Y) => { const k = X >> 3, x = X & 7, j = mod(Y + H(k, 2, 2061) * 64, 64), q = Math.floor(j / (18 + (k & 1) * 14)), c = Math.floor(H(k, q, 2063) * 5), P = [['#b99a70', '#c9ac82'], ['#a98a62', '#ba9b72'], ['#c4a87e', '#d4ba92'], ['#9f8c74', '#b09e86'], ['#b08c60', '#c29f72']][c]; if (x === 7) return '#6b5239'; if (Math.floor(mod(j, 18 + (k & 1) * 14)) === 0) return '#745a40'; if (x === 0) return P[1]; return H(X, Y >> 3, 2065) > 0.82 ? '#957850' : P[0]; };
const DOORS = [['#46627c', '#5f7f9b', '#2f465c'], ['#7f6248', '#9a7b5c', '#58432f'], ['#8d4b40', '#a9665a', '#65322b'], ['#68745a', '#838f73', '#48523e'], ['#a08b66', '#b9a47e', '#75643f'], ['#5c6a70', '#77868c', '#414c52'], ['#8a6f7c', '#a58a96', '#614c58'], ['#746a5c', '#8f8574', '#50483d']];
const kwallF = (X, Y, y) => { const i = X >> 4, x = X & 15, [c, l, d] = DOORS[(i * 3 + (Y >> 4)) & 7]; if (x === 0) return '#3c2e22'; if (x === 15) return d; if (y < 2) return y ? '#5a4632' : '#cbb084'; const px = x > 2 && x < 13 && ((y > 3 && y < 8) || (y > 9 && y < 14)); if (px) return x === 3 || y === 4 || y === 10 ? d : x === 12 || y === 7 || y === 13 ? l : c; if (x === 13 && y === 8) return '#e0c078'; return x === 1 ? l : c; };
const kwallT = (X, Y) => { const n = wide(X, Y, 8, 2071); return mod(Y, 8) === 0 ? '#2b221b' : n > 0.6 ? '#4a3b2e' : '#3e3127'; };
const krugPx = (X, Y) => { const s = Math.floor(mod(Y, 16) / 4), c = ['#a65a48', '#d8c39a', '#5b7788', '#c9a868'][s]; return (X + Y) & 1 ? c : ['#95503f', '#c9b48b', '#4f6a7b', '#b9985a'][s]; };
// ═════ びんの 山 ═════
// びんの 坂 1まい（64×64 つながる）: よこたわって ころがる びん。色は 3つ、形は 同じ
const PAL = [ // [すき間, ふち, こい, 中, 明るい, 光]
  [['#0b2234', '#123a58', '#1f5f8c', '#3b8cba', '#79c0dc', '#e2f8ff'], ['#0b2a2c', '#154a48', '#2a7468', '#4d9f8a', '#8fd0b8', '#e2fff2']],
  [['#0a2620', '#12463a', '#22705a', '#409a7a', '#84cca8', '#e4fff0'], ['#12283a', '#1a4462', '#2c6c90', '#4c98b8', '#8cc8dc', '#e6f8ff']],
  [['#26170a', '#4c2e12', '#7c5222', '#ae7c3a', '#dcb06c', '#fff2cc'], ['#14281e', '#254a34', '#3f7252', '#649c74', '#a0ccA4', '#eefff0']],
];
const SLOPE = [0, 1, 2].map(() => null);
function slope(ci) {
  if (SLOPE[ci]) return SLOPE[ci]; const a = Array(64 * 64), B = Array.from({ length: 58 }, (_, i) => ({ x: H(i, 1, 2101) * 64, y: H(i, 2, 2101) * 64, a: (H(i, 3, 2101) - 0.5) * 1.5 + (H(i, 4, 2101) > 0.5 ? Math.PI : 0), l: 7.4 + H(i, 5, 2101) * 2.6, w: 2.7 + H(i, 6, 2101) * 1.1, k: H(i, 7, 2101) > 0.8 ? 1 : 0, lit: H(i, 8, 2101) > 0.5, pap: H(i, 9, 2101) > 0.42 }));
  for (let Y = 0; Y < 64; Y++) for (let X = 0; X < 64; X++) { let c = null; const lum = wide(X, Y, 4, 2103);
    for (let i = B.length - 1; i >= 0 && !c; i--) { const b = B[i], P = PAL[ci][b.k], co = Math.cos(b.a), si = Math.sin(b.a), dx = mod(X - b.x + 32, 64) - 32, dy = mod(Y - b.y + 32, 64) - 32, u = dx * co + dy * si, v = -dx * si + dy * co; if (u < -b.l || u > b.l) continue; const n = u / b.l, w = n < 0.24 ? b.w : n < 0.5 ? b.w - (n - 0.24) / 0.26 * (b.w - 1.1) : 1.1, q = Math.abs(v); if (q > w + 0.35) continue;
      const s = dx * 0 + v * (co >= 0 ? 1 : -1); // 上の がわ（−）が 明るい
      if (q > w - 0.55 || n < -0.93) { c = s < 0 ? P[2] : P[0]; continue; } if (n > 0.86) { c = '#c8a67c'; continue; } if (s < -w * 0.32 && s > -w * 0.72 && n < 0.2 && n > -0.8) { c = P[5]; continue; }
      if (b.pap && q < w * 0.62 && n > -0.74 && n < 0.12) { c = Math.abs(n + 0.32) < 0.09 ? '#a85444' : b.lit ? '#e9dfc4' : '#b9b196'; continue; } c = s < 0 ? (b.lit ? P[4] : P[3]) : b.lit || lum > 0.6 ? P[3] : P[2]; }
    a[Y * 64 + X] = c || (lum > 0.58 ? PAL[ci][0][4] : PAL[ci][0][1]); }
  return (SLOPE[ci] = a);
}
const slopePx = (ci) => (X, Y) => slope(ci)[mod(Y, 64) * 64 + mod(X, 64)];
// けずれた ガラスの 砂: ふみ固めた 明るい 道。つぶに 青・緑・茶の 光
const gsandPx = (X, Y) => { const n = wide(X, Y, 8, 2111) * 0.6 + wide(X, Y, 16, 2113) * 0.4, h = H(X, Y, 2115), k = H(X, Y, 2117); if (h > 0.975) return ['#78b8d8', '#7cc8a4', '#d4a860', '#f6ffff'][Math.floor(k * 4)]; if (h < 0.02) return '#7d9296'; return n > 0.62 ? '#c9d2cb' : n < 0.36 ? '#a6b4b2' : '#b8c4c0'; };
const clothT = (p, v) => { // 布の 道: あせた 赤と 生なりの 布を 返しぬいで つないだ 帯。ふちに ぬい目
  const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const A = X + x, B = Y + y, q = B >> 5, j = B & 31, fold = Math.sin(B * TAU / 16 + Math.sin(A * TAU / 32)) , c = (q & 1) ^ (H(A >> 5, q, 2121) > 0.5) ? ['#b0594a', '#bf6a58', '#9c4b3e'] : ['#d6c5a2', '#e4d6b8', '#c3b08a']; let k = fold > 0.72 ? c[1] : fold < -0.72 ? c[2] : c[0]; if (j === 0) k = '#7a5244'; if (j === 2 && (A & 7) < 5) k = '#35608a'; if ((A + B) % 4 === 0 && H(A, B, 2123) > 0.7) k = c[2]; if ((v & 16 && x < 2) || (v & 32 && x > 13)) k = (x === 0 || x === 15) ? '#6d4638' : (B & 7) < 5 ? '#35608a' : c[1]; p.set(x, y, k); }
};
// びんの かべ: 口を こちらへ 向けて 積んだ びんの 底（丸）。中に 光。段ごとに 色が まざる
const gwallF = (X, Y) => { const r = Math.floor(Y / 5.334), o = r & 1 ? 2.667 : 0, c = Math.floor((X + o) / 5.334), x = X + o - (c + 0.5) * 5.334, y = Y - (r + 0.5) * 5.334, d = Math.hypot(x, y), i = mod(c, 12), k = Math.floor(H(i, mod(r, 12), 2131) * 7), P = [PAL[0][0], PAL[0][0], PAL[1][0], PAL[1][0], PAL[2][0], PAL[0][1], PAL[1][1]][k], l = H(i, mod(r, 12), 2133) > 0.46; if (d > 2.62) return '#0a1820'; if (d > 1.9) return x + y < 0 ? P[4] : P[1]; if (d < 0.9) return l ? P[5] : P[3]; return l ? P[4] : P[2]; };
const gwallT = (X, Y) => { const r = Math.floor(Y / 10.667), o = r & 1 ? 5.333 : 0, c = Math.floor((X + o) / 10.667), x = X + o - (c + 0.5) * 10.667, y = Y - (r + 0.5) * 10.667, d = Math.hypot(x, y), k = H(mod(c, 6), mod(r, 6), 2137), P = k > 0.82 ? ['#2a2418', '#3a301f', '#4b3f28'] : k > 0.5 ? ['#0f2a26', '#163a34', '#214d45'] : ['#0f2436', '#153247', '#20445c']; if (d > 5) return '#0c1c2a'; if (d > 4) return x + y < 0 ? P[2] : P[0]; if (d < 1.6 && x + y < 0.4) return P[2]; return P[k * 97 % 1 > 0.5 ? 1 : 0]; }; // 上から 見た びんの 底。暗く 静かに（坂と 見分ける）
const steepF = (X, Y) => { const n = wide(X, Y, 8, 2141), u = mod(X + Math.sin(Y * TAU / 64) * 2, 8); if (u < 1) return '#d6f2f8'; if (u < 2) return '#68a6c0'; return n > 0.6 ? '#3f7f9e' : n < 0.35 ? '#1d4a66' : '#2d6582'; };
const SKY = SOFT(['#4c6178', '#51677e', '#576d84', '#5e748a', '#667c91', '#6f8599']);
const gskyPx = (X, Y) => SKY(wide(X + Math.sin(Y * TAU / 64) * 4, 0, 8, 2151) * 0.6 + wide(X + Math.sin(Y * TAU / 64) * 6, 0, 4, 2153) * 0.3 + wide(X, Y, 16, 2155) * 0.2 - 0.05); // 嵐の かべの 内がわ: たてに 流れる 灰色の 布
// ═════ 上の たな ═════ みがいた 板の 床・びんの 底を はめた 光る かべ
const sfloorPx = (X, Y) => { const r = Y >> 3, y = Y & 7, j = mod(X + H(r, 3, 2161) * 64, 32), n = wide(X, r * 8 + 4, 16, 2163); if (y === 7) return '#4a3526'; if (Math.floor(j) === 0) return '#543d2c'; return y === 0 ? '#b88e60' : H(X >> 3, Y, 2165) > 0.84 ? '#8a6643' : n > 0.6 ? '#a47c52' : n < 0.36 ? '#8b6845' : '#977249'; };
const swallF = (X, Y, y) => (y < 2 ? (y ? '#6a4c34' : '#c49a68') : y > 13 ? '#5a402c' : gwallF(X, Y));
const swallT = (X, Y) => (mod(Y, 8) === 0 ? '#1c1a20' : wide(X, Y, 8, 2171) > 0.6 ? '#363340' : '#2b2934');

const all = (px) => (p, v, f) => { const X = (v & 3) * 16, Y = ((v >> 2) & 3) * 16; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) p.set(x, y, px(X + x, Y + y, f)); };
const ship = all(shipPx), ledge = over(rockPx, vfogPx, ['#a8a690', 0.1, '#3c4a50', 0.18], 0.5), kfloor = all(kfloorPx), gsand = over(gsandPx, [slopePx(0), slopePx(1), slopePx(2)], ['#e8f2ec', 0.09, '#8a9c9c', 0.1], 0.56), sfloor = all(sfloorPx);
const G = { SHIP: ship, PLANK: plankT, VFOG: all(vfogPx), CLIFF: wallOf(cliffF, cliffT, ['#8c8f78', '#5c6350', '#232828']), LEDGE: ledge, RAIL: wallOf(railF, (X, Y) => (mod(X + Y, 16) === 0 ? '#7a5c3a' : '#a98253'), ['#d0a873', '#7c5f3e', '#38291c']), KFLOOR: kfloor, KWALL: wallOf(kwallF, kwallT, ['#b2946a', '#5e4934', '#1c1611']), KRUG: all(krugPx),
  GSAND: gsand, GLA: all(slopePx(0)), GLB: all(slopePx(1)), GLC: all(slopePx(2)), CLOTH: clothT, GWALL: wallOf(gwallF, gwallT, ['#bfe8f0', '#5a94ac', '#08141c']), GSTEEP: all(steepF), GSKY: all(gskyPx), SFLOOR: sfloor, SWALL: wallOf(swallF, swallT, ['#c49a68', '#6a4c34', '#141218']) };
const STAND = { LOAD: [shipPx, '#98886c'], LEVER: [shipPx, '#b69c6c'], KFILL: [kfloorPx, '#7a6248'], GFILL: [gsandPx, '#6aa8c4'], SFILL: [sfloorPx, '#6a4c34'] };
export const C18B_PAINTERS = Object.fromEntries([...Object.entries(G).map(([k, f]) => [t(k), f]), ...Object.entries(STAND).map(([k, [px]]) => [t(k), (p, v, f) => all(k === 'LOAD' && v & 16 ? rockPx : px)(p, v & 15, f)])]);
export const C18B_FRAMES = { [t('VFOG')]: 4 }, C18B_SPEED = { [t('VFOG')]: 900 };

// ───── となりを 見て、絵を きめる ─────
const W = of('CLIFF', 'KWALL', 'GWALL', 'SWALL'), GL = of('GLA', 'GLB', 'GLC');
function look(k, at, x, y) {
  const p = ((y & 3) << 2) | (x & 3);
  if (W.has(k) || k === t('RAIL')) { const same = (q) => (k === t('RAIL') ? q === k : W.has(q) || C16A_WALLS.has(q)), o = (i, j) => { const q = at(i, j); return q !== -1 && !same(q); }; return [p, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (k === t('PLANK')) { const P = (i, j) => { const q = at(i, j); return q === k; }, S = (i, j) => { const q = at(i, j); return q === t('SHIP') || q === t('LEDGE') || q === k; }; let a = 0, b = 0; for (let d = 1; d < 9 && S(x, y - d); d++) a++; for (let d = 1; d < 9 && S(x, y + d); d++) a++; for (let d = 1; d < 9 && S(x - d, y); d++) b++; for (let d = 1; d < 9 && S(x + d, y); d++) b++; const up = a >= b; return [p | (up ? 16 : 0) | (!(up ? P(x - 1, y) : P(x, y - 1)) ? 32 : 0) | (!(up ? P(x + 1, y) : P(x, y + 1)) ? 64 : 0), 0]; }
  if (k === t('LEDGE')) return [p, near(at, x, y, (q) => q === t('VFOG'))];
  if (k === t('GSAND')) { const n = [0, 0, 0]; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = at(x + i, y + j); if (q === t('GLA')) n[0]++; if (q === t('GLB')) n[1]++; if (q === t('GLC')) n[2]++; } return [p | (n.indexOf(Math.max(...n)) << 4), near(at, x, y, (q) => GL.has(q))]; }
  if (k === t('CLOTH')) return [p | (at(x - 1, y) !== k ? 16 : 0) | (at(x + 1, y) !== k ? 32 : 0), 0];
  if (k === t('LOAD')) { let r = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = at(x + i, y + j); if (q === t('LEDGE')) r++; if (q === t('SHIP')) r--; } return [p | (r > 0 ? 16 : 0), 0]; }
  return [p, 0];
}
const prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (k >= 2091 && k <= 2170 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('CLIFF', 'LEDGE'), t('LEDGE')], [of('SHIP', 'RAIL'), t('SHIP')], [of('KWALL', 'KFLOOR'), t('KFLOOR')], [of('GWALL', 'GSAND', 'GSTEEP'), t('GSAND')], [of('SWALL', 'SFLOOR'), t('SFLOOR')], ...['PLANK', 'KRUG', 'GLA', 'GLB', 'GLC', 'CLOTH'].map((k) => [of(k), t(k)]));
for (const k of Object.keys(STAND)) C15A_STAND.add(t(k)); C15A_MOVE.add(t('VFOG')); for (const k of W) C16A_WALLS.add(k);

const HI = { [t('CLIFF')]: 1.7, [t('RAIL')]: 0.42, [t('KWALL')]: 2.0, [t('GWALL')]: 1.25, [t('SWALL')]: 2.0 };
export function c18bBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 15, TOP], side: ['t', id, v & 15, SIDE], south: ['t', id, v & 15, SIDE] } : null; }
