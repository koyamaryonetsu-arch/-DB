// 第5部 第1章 第1幕「大きな足あと」の じめん（16×16 ドット。1301〜1360。第150回）。render/tiles-c9a.js が まぜる
//   ・さかい目が 四角く ならない: となりの 地面（mask）が まるく ゆらいで 入りこむ（c15aLook）
//   ・海は 岸から はなれるほど 深い 色（variant = 岸からの マス数 × 4 ＋ ちらし）
//   ・立って いる 物（木・貝・テント など）の こまかい 絵は c15-scenery.js。ここに あるのは 地図の 見本と、絵が できる までの 小さな 絵
// (p, v, f, m) … m = 4つの かどに となりの 地面が どれだけ 入りこむか（2ビットずつ。c15aLook）
//   2.5D の かべ（c15aBlockSpec）: m TOP … 上の 面・SIDE … よこの 面（ふだんは 出ない 組）
import { T } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';
import { mix } from './pixel.js';

const TOP = 17, SIDE = 18; // がけ・貝の かべだけ
export const H = (x, y, s) => hash2(x, y, s);
export const put = (p, fn) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const c = fn(x, y); if (c) p.set(x, y, c); } };
// なめらかな むら（16 で つながる。n … こまかさ、s … ちらし）
export const cell = (x, y, n, s) => { const k = 16 / n, X = Math.floor(x / k), Y = Math.floor(y / k), u = x / k - X, w = y / k - Y, q = (i, j) => H(((i % n) + n) % n, ((j % n) + n) % n, s), a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w); return (q(X, Y) * (1 - a) + q(X + 1, Y) * a) * (1 - b) + (q(X, Y + 1) * (1 - a) + q(X + 1, Y + 1) * a) * b; };

// ───── じめんの 色（1ドットずつ）─────
const SD = ['#e6d5b0', '#f1e3c4', '#f8eed6', '#fffaeb'];
const sandPx = (v) => (x, y) => { const r = Math.sin((y + 1.7 * Math.sin((x + 1) * Math.PI / 8)) * Math.PI / 4 + (v & 1) * 2.4), n = cell(x, y, 4, 41 + (v & 3)); return H(x, y, 90 + v) > 0.9955 ? '#f0cdb4' : H(x, y, 60 + v) > 0.988 ? SD[1] : r > 0.95 && n > 0.55 ? SD[3] : r < -0.96 && n > 0.56 ? '#f3e7cb' : SD[2]; };
const wetPx = (v) => (x, y) => { const n = cell(x, y, 4, 51 + (v & 1)); return n > 0.8 ? '#e6d6ae' : n < 0.2 ? '#d2bf92' : H(x, y, 71 + v) > 0.992 ? '#c4ae80' : '#dcc99e'; };
const GR = ['#4c9a4c', '#68b454', '#86c85c', '#aadc6c', '#d2f08c'];
export const grassPx = (v) => (x, y) => { const n = cell(x, y, 4, 61 + (v & 3)), a = H(x >> 1, y, 13 + v), b = H(x, y >> 1, 23 + v); return b > 0.955 ? GR[3] : a > 0.965 ? GR[0] : n > 0.72 ? '#92d062' : n < 0.24 ? '#7abf57' : GR[2]; };
const deepGrassPx = (v) => (x, y) => { const n = cell(x, y, 4, 71 + (v & 3)), b = H(x, y >> 2, 33 + v); return b > 0.86 ? '#4c9a4c' : b < 0.12 ? '#2c6a44' : n > 0.6 ? '#3e8a48' : '#357c44'; };
const trailPx = (v) => (x, y) => { const n = cell(x, y, 4, 81 + (v & 3)); return H(x >> 1, y >> 1, 86 + v) > 0.965 ? '#a88858' : H(x, y, 88 + v) > 0.985 ? '#efdcb0' : n > 0.68 ? '#d6b884' : n < 0.26 ? '#bc9a66' : '#caaa76'; };
const RV = ['#2f86ba', '#48a4d2', '#62bce2', '#9adcf0', '#e8fbff'];
const riverPx = (v, f) => (x, y) => { const s = (v & 3) * 5, q = Math.sin((x - f * 4 + s) * Math.PI / 8 + Math.sin(y * Math.PI / 8) * 1.1) + Math.sin((y * 2 + s) * Math.PI / 8) * 0.6, n = cell((x - f * 4 + 64) % 16, y, 4, 91 + (v & 1)); return q > 1.28 && n > 0.5 ? RV[4] : q > 1 && n > 0.36 ? RV[3] : n > 0.66 ? RV[2] : n < 0.24 ? RV[0] : RV[1]; };
const SEAC = [['#7fe0dc', '#a4f0e6', '#62cfd2'], ['#4cc4cc', '#70dcd8', '#3ab0c2'], ['#2fa0bc', '#4cbccc', '#268cb0'], ['#2480b0', '#3a9ac0', '#1e70a4'], ['#1c6aa2', '#2c80b4', '#185c94']];
const seaPx = (v, f) => (x, y) => { const d = Math.min(4, v >> 2), s = v & 3, w = Math.sin((x + f * 4 + s * 5) * Math.PI / 8) * 1.7 + y, q = ((w % 8) + 8) % 8, n = cell((x + f * 4) % 16, (y + f * 2) % 16, 4, 101 + (s & 1)), C = SEAC[d]; return q < 1 && n > 0.62 ? (d < 2 ? '#e4fffa' : C[1]) : q < 2 && n > 0.56 ? C[1] : n < 0.27 ? C[2] : C[0]; };

// ───── さかい目 ─────
const LV = [0, 0.3, 0.51, 0.8];
export function depth(m, x, y) { // 0（まん中）〜1（となりの がわ）
  const u = (x + 0.5) / 16, w = (y + 0.5) / 16, a = LV[m & 3], b = LV[(m >> 2) & 3], c = LV[(m >> 4) & 3], d = LV[(m >> 6) & 3], s = (k) => k * k * (3 - 2 * k), U = (u + s(u)) / 2, V = (w + s(w)) / 2;
  return ((a * (1 - U) + b * U) * (1 - V) + (d * (1 - U) + c * U) * V) / 0.62;
}
const wob = (x, y, v) => (cell(x, y, 4, 111 + (v & 1)) - 0.5) * 0.24;
// base … もとの 地面、over … 入りこむ 地面、rim … さかいの 線 [色, はば, かげの 色, はば]
export const blend = (base, over, rim, cut = 0.46) => (p, v, f, m) => { const B = base(v, f), O = over(v, f); put(p, (x, y) => { if (!m) return B(x, y); const q = depth(m, x, y) + wob(x, y, v); if (q > cut) return O(x, y); if (q > cut - rim[1]) return rim[0]; if (rim[2] && q > cut - rim[1] - rim[3]) return mix(B(x, y), rim[2], 0.5); return B(x, y); }); };

const sand = blend(sandPx, grassPx, ['#5aa850', 0.1, '#d8c69c', 0.14]);
const wet = blend(wetPx, sandPx, ['#fffaeb', 0.07]);
const grass = (p, v) => put(p, grassPx(v));
const trail = blend(trailPx, grassPx, ['#5aa850', 0.11, '#a88e58', 0.14]);
const riverG = blend(riverPx, grassPx, ['#e8fbff', 0.09, '#2e86b4', 0.16]), riverS = blend(riverPx, sandPx, ['#d8c69c', 0.12, '#8adcee', 0.16]), riverM = blend(riverPx, (v, f) => seaPx(v, f), ['#a8ecf0', 0.1], 0.5), river = (p, v, f, m) => (v & 8 ? riverM : v & 4 ? riverS : riverG)(p, v & 3, f, m); // v & 4 … 岸が 砂・8 … 川口（海と まざる）
// 海: 深さの ちがう となりと まるく まざる（v の 上 = 深さ）
const seaD = blend((v, f) => seaPx(v, f), (v, f) => seaPx(Math.min(19, v + 4), f), ['#ffffff', -1]), sea = (p, v, f, m) => seaD(p, v, f, m);
// 波打ちぎわ: あさい 水に、よせては かえす 白い あわ
const foam = (p, v, f, m) => { const k = [0, 0.05, 0.09, 0.04][f & 3]; blend((q, g) => seaPx(q & 3, g), (q) => wetPx(q & 3), ['#ffffff', 0.12 + k * 0.5, '#d8fff6', 0.16], 0.42 + k)(p, v, f, m); };
const tall = blend(deepGrassPx, grassPx, ['#3e8244', 0.08], 0.5);
// 砂の 上の 足あと（人の）・貝がら
const prints = (p, v, f, m) => { sand(p, v, f, m); for (const [x, y] of [[4 + (v & 1), 3], [10, 10 - (v & 1)]]) { p.rect(x, y, 2, 3, '#dcc89c'); p.set(x, y + 3, '#cdb788'); p.set(x + 1, y - 1, '#e6d5b0'); p.set(x - 1, y + 1, '#fffaeb'); } };
const SHL = [['#f4a08c', '#d8705c', '#ffd8c8'], ['#f0b464', '#c88a3c', '#ffe6b0'], ['#e8604c', '#b83c34', '#ffb09c'], ['#c8d8e8', '#8ca4c0', '#ffffff']];
const shells = (p, v, f, m) => { sand(p, v, f, m); const [a, b, c] = SHL[v & 3], x = 4 + (v & 3) * 2, y = 5 + (v & 1) * 3; if ((v & 3) === 2) { p.hline(x - 1, x + 3, y + 1, a); p.vline(x, y - 1, y + 2, a); p.vline(x + 2, y - 1, y + 2, a); p.set(x + 1, y + 1, b); } else { p.hline(x, x + 2, y - 1, c); p.hline(x - 1, x + 3, y, a); p.hline(x - 1, x + 3, y + 1, b); p.set(x + 1, y - 1, a); p.set(x + 1, y + 2, b); } p.set((x + 8) & 15, (y + 6) & 15, SD[0]); p.set((x + 9) & 15, (y + 6) & 15, SD[3]); };
const FLW = [['#ffffff', '#ffd24c'], ['#ffc2dc', '#fff0a0'], ['#c8b4ff', '#fff4c0'], ['#fff2a0', '#f0a040']];
const flowerG = (p, v) => { grass(p, v); for (let i = 0; i < 5; i++) { const x = 1 + Math.floor(H(i, v, 121) * 13), y = 2 + Math.floor(H(i, v, 122) * 12), [a, b] = FLW[(i + v) & 3]; p.set(x, y, a); p.set(x + 1, y, a); p.set(x, y + 1, a); p.set(x + 1, y + 1, b); p.set(x, y + 2, GR[0]); } };
// 大足あとの 水たまりと ふち: 水の 絵は 地図の prints（c15-scenery.js の printCanvas）の 1まい絵。ここは その 下の 砂（はみ出した 所が 四角く 見えない ように）
const pool = sand, rim = sand;
const gprint = blend((v) => (x, y) => { const n = cell(x, y, 4, 135 + (v & 3)); return n > 0.62 ? '#a27e4e' : n < 0.32 ? '#7c5c38' : '#8e6e42'; }, grassPx, ['#b4dc78', 0.1, '#6e5232', 0.16]);
// 丘: 草に 白い 石
const hill = (p, v) => { grass(p, v); for (let i = 0; i < 2; i++) { const x = 2 + Math.floor(H(i, v, 127) * 9), y = 3 + i * 7 + Math.floor(H(i, v, 128) * 3); p.hline(x, x + 3, y + 3, '#5aa04e'); p.hline(x, x + 3, y + 2, '#a09c94'); p.hline(x, x + 3, y + 1, '#d2cec4'); p.hline(x + 1, x + 2, y, '#f0ece2'); } };
// とび石: 川の 中の 平たい 石 2つ
const stone = (p, v, f, m) => { river(p, v, f, m); for (const [x, y, a, b] of (v & 1) ? [[7.6, 8, 6.6, 5.4]] : [[8, 7.6, 7, 5.6]]) { p.ellipse(x, y + 1.6, a, b, '#2a709c'); p.ellipse(x, y + 0.8, a - 0.3, b - 0.2, '#8a8478'); p.ellipse(x, y - 0.2, a - 0.6, b - 0.8, '#b8b2a4'); p.ellipse(x - 1.4, y - 1.2, a - 3, b - 2.8, '#dad5c8'); p.set(Math.round(x + 2), Math.round(y + 1), '#9c968a'); p.set(Math.round(x + 3), Math.round(y - 1), '#9c968a'); } };
// がけ: 上は 草、よこは しまの 岩
const cliffRock = (v) => (x, y) => { const X = x + (v & 3) * 16, w = y + Math.sin(X * Math.PI / 32) * 1.4 + cell(x, y, 4, 115) * 1.6, i = Math.floor(w / 4), e = w / 4 - i, c = ['#c89a64', '#b07c4c', '#d6ac78', '#9c6c44'][((i % 4) + 4) % 4], k = (X + (i & 1) * 9 + i * 5) % 21; return y < 3 + (H(X >> 1, 7, 117) > 0.5 ? 1 : 0) ? (y < 2 ? '#8ccc60' : '#4c9a4c') : k < 1 && e > 0.16 ? mix(c, '#4c3228', 0.45) : e < 0.2 ? mix(c, '#ffffff', 0.26) : e > 0.84 ? mix(c, '#4c3228', 0.4) : c; };
const cliff = (p, v, f, m) => { if (m === TOP) { grass(p, v & 3); return; } if (m === SIDE || (m >= 64 && m & 4) || m === 0) { put(p, cliffRock(v)); if (m !== SIDE) p.hline(0, 15, 15, '#4c3a34'); return; } grass(p, v & 3); if (m >= 64) { if (m & 1) p.hline(0, 15, 0, '#c4ee8c'); if (m & 2) p.vline(15, 0, 15, '#5aa850'); if (m & 8) p.vline(0, 0, 15, '#c4ee8c'); } };

// 貝の 中・てっぺん: もようは 64ドット（4×4マス）で つながる（v = ばしょ。c15aLook の place）→ マス目が 見えない
export const wide = (x, y, n, s) => { const k = 64 / n, X = Math.floor(x / k), Y = Math.floor(y / k), u = x / k - X, w = y / k - Y, q = (i, j) => H(((i % n) + n) % n, ((j % n) + n) % n, s), a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w); return (q(X, Y) * (1 - a) + q(X + 1, Y) * a) * (1 - b) + (q(X, Y + 1) * (1 - a) + q(X + 1, Y + 1) * a) * b; };
export const at64 = (fn) => (v) => (x, y) => fn(x + (v & 3) * 16, y + ((v >> 2) & 3) * 16, x, y);
const wave64 = (X, Y, k) => Math.sin(X * Math.PI / 32) * k + Math.sin(X * Math.PI / 16 + 1) * k * 0.4;
export const mod = (a, n) => ((a % n) + n) % n;
// 床: クリーム色の 貝の 内がわ。ゆるい せいちょう線と、うすい 桃・水色の つや
const sfloorPx = at64((X, Y) => { const n = wide(X, Y, 4, 141), g = mod(Y + wave64(X, Y, 3.4), 16), q = wide(X, Y, 8, 143), c = n > 0.66 ? '#f7e2da' : n < 0.3 ? '#e9ece6' : '#f6ebdd'; return q > 0.4 && g < 1 ? '#e6cec4' : q > 0.4 && g < 2 ? '#fffaf2' : H(X, Y, 155) > 0.996 ? '#ffffff' : c; });
const sfloor = (p, v) => put(p, sfloorPx(v));
// うずの みぞ: 桃色の 帯に 貝の うろこ。ふちは まるく 床へ
const srampPx = () => (x, y) => { const r = y >> 2, u = (x + (r & 1) * 4) & 7, w = y & 3, e = Math.hypot(u - 3.5, (w + 0.6) * 1.15); return e > 4.1 ? '#e2aea4' : e > 3.1 ? '#fbe2d6' : '#eebfb4'; };
const sramp = blend(srampPx, () => sfloorPx(0), ['#c89690', 0.09], 1.14);
// かべ: 上の 面は 紫の 貝の そとがわ（波の すじ）、よこの 面は 桃色の たての ひだ
const swallTop = at64((X, Y) => { const g = mod(Y + wave64(X, Y, 4.4), 13), n = wide(X, Y, 8, 151); return g < 1 ? '#6e4668' : g < 2 ? '#a4749a' : n > 0.62 ? '#96688c' : n < 0.3 ? '#825678' : '#8c5e82'; });
const swallFace = (v) => (x, y) => { const X = x + (v & 3) * 16, u = X % 16, r = u < 5 ? u : u < 11 ? u - 5 : u - 11, n = u < 5 ? 5 : u < 11 ? 6 : 5, b = H(X >> 4, u < 5 ? 0 : u < 11 ? 1 : 2, 153), c = r === 0 ? '#f0c4b8' : r === n - 1 ? '#a86a70' : r === n - 2 ? '#c48a88' : b > 0.5 ? '#dca6a0' : '#d49c98'; return y > 9 ? mix(c, '#8c5468', y > 13 ? 0.3 : y > 11 ? 0.2 : 0.1) : c; }; // 太い 柱の もよう（1マスに 3本）
const swall = (p, v, f, m) => {
  const e = m >= 64 ? m & 15 : 0;
  if (m === SIDE || (m < 64 && m !== TOP) || (!(m & 128) && e & 4 && m !== TOP)) { put(p, swallFace(v)); if (m !== SIDE) { p.hline(0, 15, 0, '#ffe8dc'); p.hline(0, 15, 1, '#f0c8ba'); p.hline(0, 15, 15, '#7c4a58'); if (e & 2) p.vline(15, 0, 15, '#a4686a'); if (e & 8) p.vline(0, 0, 15, '#f8dcd0'); } return; }
  put(p, swallTop(v)); if (e & 1) { p.hline(0, 15, 0, '#f0c8ba'); p.hline(0, 15, 1, '#b888a0'); } if (e & 4) { p.hline(0, 15, 15, '#ffe8dc'); p.hline(0, 15, 14, '#b888a0'); } if (e & 2) { p.vline(15, 0, 15, '#f0c8ba'); p.vline(14, 0, 15, '#b888a0'); } if (e & 8) { p.vline(0, 0, 15, '#f0c8ba'); p.vline(1, 0, 15, '#b888a0'); }
};
// てっぺん: 日の あたる 貝の そと。空: あかるい 青に 小さな 雲
const stopPx = at64((X, Y) => { const n = wide(X, Y, 8, 161), g = mod(Y + wave64(X, Y, 2.6), 16), q = wide(X, Y, 8, 163); return q > 0.42 && g < 1 ? '#dcb8a4' : q > 0.42 && g < 2 ? '#fffaf0' : n > 0.7 ? '#fbdccc' : n < 0.27 ? '#eee9d8' : '#f9e8d6'; });
const stop = (p, v) => put(p, stopPx(v));
const CLOUD = [[16, 12, 11, 3.2], [13, 9, 5, 4.4], [20, 8.6, 5.6, 5], [48, 28, 12, 3.2], [44, 24.6, 6, 5], [52, 25, 5.4, 4.2], [24, 47, 9, 3], [22, 44, 4.6, 4], [28, 44.6, 4, 3.4], [57, 58, 8, 2.8], [55, 55.4, 4.4, 3.6]];
const skyPx = at64((X, Y) => { let c = 0; for (const [a, b, rx, ry] of CLOUD) { const dx = mod(X - a + 32, 64) - 32, dy = mod(Y - b + 32, 64) - 32, d = Math.hypot(dx / rx, dy / ry); if (d < 1) c = Math.max(c, dy > ry * 0.3 && ry < 3.4 ? 1 : 2); } return c === 2 ? '#ffffff' : c === 1 ? '#dbeefa' : Y % 32 < 16 ? '#9ed8f6' : '#a6dcf7'; });
const sky = blend(skyPx, stopPx, ['#c08a78', 0.09, '#e8f6ff', 0.12], 0.5);
// 上の 階へ 光が さす 所・灰（たき火の あと）
const uphole = (p, v) => { sfloor(p, v); p.ellipse(8, 8.4, 7.2, 5.6, '#c89a6c'); p.ellipse(8, 7.8, 6.8, 5, '#ffe49c'); p.ellipse(8, 7.4, 5.4, 3.8, '#fff6cc'); p.ellipse(7.4, 6.8, 3.4, 2.2, '#ffffff'); for (const [x, y] of [[4, 8], [10, 9]]) p.hline(x, x + 2, y, '#e8b868'); };
const ash = (p, v) => { sfloor(p, v); p.ellipse(8, 9, 6, 4, '#8a7c78'); p.ellipse(8, 8.4, 5, 3.2, '#6a5c5c'); p.ellipse(7, 7.8, 2.8, 1.6, '#9a8e8a'); for (const [x, y] of [[3, 7], [12, 7], [5, 12], [11, 12]]) { p.rect(x, y, 2, 2, '#b8aca0'); p.set(x, y, '#dcd2c6'); } p.hline(6, 10, 8, '#4a3a3c'); };

// ───── 地図の 見本に 出る 小さな 絵（こまかい 絵が できる まで）─────
const BASE = { s: sand, g: grass, f: sfloor, t: stop }, dots = (g, ...l) => (p, v, f) => { BASE[g](p, v, f, 0); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const SMALL = {
  FERN: dots('g', [8, 9, 7, 5, '#1f6a50'], [6, 7, 4, 3, '#3c9a5c'], [11, 8, 3, 2.4, '#58b86a']), TREE: dots('g', [8, 13, 2.6, 3, '#7a5038'], [8, 6, 7.4, 6, '#1f6a50'], [6, 5, 4, 3, '#3c9a5c']), ROCK: dots('s', [8, 9, 7, 5.4, '#6a6a70'], [7, 8, 5, 3.6, '#a09c98'], [6, 6, 2.6, 1.6, '#4a9a50']),
  DRIFT: dots('s', [8, 9, 7.4, 2.6, '#8a7050'], [8, 8, 6.8, 1.6, '#d8bc90']), BONE: dots('g', [8, 12, 7, 2.6, '#a8947e'], [4, 7, 1.4, 5, '#f3ead0'], [8, 6, 1.4, 5.6, '#f3ead0'], [12, 7, 1.4, 5, '#f3ead0']),
  BIGSHELL: dots('s', [8, 6, 7.4, 5, '#7c5cae'], [8, 11, 7.4, 3.6, '#ecd4e4'], [8, 10.4, 5.6, 2.2, '#4cc4cc']), SHELL2: dots('s', [8, 6, 7.4, 5, '#7c5cae'], [8, 11, 7.4, 3.6, '#ecd4e4'], [8, 10.4, 5.6, 2.2, '#4cc4cc'], [11, 9, 1.6, 1.4, '#ffffff']),
  PALM: dots('s', [8, 12, 1.4, 4, '#b8946a'], [8, 5, 7, 3.4, '#1f6a50'], [8, 6.6, 1.8, 1.6, '#f09080']), UMBRELLA: dots('g', [8, 12, 1.4, 4, '#7a4a7c'], [8, 6, 7.6, 4.4, '#2c7c4c'], [7, 5, 5, 2.4, '#58b86a']), BUD: dots('g', [8, 12, 5, 3, '#2c7c4c'], [8, 7, 4.4, 5.4, '#e07040'], [7, 6, 2.4, 3, '#ffb878']),
  REED: dots('g', [4, 8, 1.4, 6, '#2c7c4c'], [8, 7, 1.4, 7, '#4a9a50'], [12, 8, 1.4, 6, '#2c7c4c'], [8, 2.6, 1.6, 2.6, '#e8507c']), TENT_NW: dots('s', [12, 10, 6, 6, '#f0a050'], [13, 9, 4, 5, '#fff0d4']), TENT_NE: dots('s', [4, 10, 6, 6, '#f0a050'], [3, 9, 4, 5, '#fff0d4']), TENT_SW: dots('s', [11, 5, 7, 7, '#f0a050'], [13, 5, 4, 6, '#fff0d4']), TENT_SE: dots('s', [5, 5, 7, 7, '#f0a050'], [3, 5, 4, 6, '#5a3a34']),
  TENT2: dots('s', [8, 8, 7.4, 7, '#2c8c80'], [8, 9, 3, 5, '#f0a050']), HUT: dots('s', [8, 11, 6.4, 4.4, '#c89a64'], [8, 5, 7.6, 4.6, '#2c7c4c']), PIT: dots('s', [8, 9, 6.4, 4.4, '#8a8684'], [8, 8.4, 4, 2.6, '#4a3a3c']), FIRE: dots('s', [8, 11, 6.4, 3.6, '#8a8684'], [8, 7, 3.4, 5.4, '#f88830'], [8, 8, 1.8, 3.4, '#ffe070']), LOG: dots('s', [8, 9, 7.6, 3.4, '#6a4432'], [2.6, 9, 2, 3.2, '#d8b080']),
  BOARD: dots('s', [8, 12, 1, 4, '#7a5438'], [8, 6, 6.6, 4, '#d8b080']), CRATES: dots('s', [5, 11, 4.4, 4, '#d8b080'], [12, 11, 3.6, 4, '#7a5438'], [7, 5, 4, 3.6, '#7a5438']),
  STALL: dots('s', [8, 12, 6, 3, '#9a6c42'], [8, 5, 7.8, 4, '#3e9a4c'], [6, 4, 4, 2, '#88d868']), NEST: dots('s', [8, 9, 7, 5, '#b8924c'], [8, 8.4, 5, 3.2, '#ecd08a']),
  PEARL: dots('f', [8, 12, 6, 2.6, '#8a6cb8'], [8, 7, 4.4, 4.4, '#f4ecf4'], [6.6, 5.6, 1.6, 1.4, '#ffffff']), CORAL: dots('f', [5, 9, 1.6, 5, '#f08070'], [10, 8, 1.6, 6, '#e8604c'], [8, 12, 4, 2.4, '#c84c48']), DRUM: dots('f', [8, 10, 6, 4.6, '#c89058'], [8, 6, 6, 2.6, '#fff0d8']), HORN: dots('t', [9, 8, 6.6, 5, '#e88a78'], [4, 8, 3, 4.4, '#8a2c40']),
};
const GROUND = {
  SAND: sand, WET: wet, FOAM: foam, SEA: sea, PRINT: prints, POOL: pool, POOLRIM: rim, GRASS: grass, FLOWER: flowerG, CLIFF: cliff, RIVER: river, STONE: stone, SHELL: shells, TRAIL: trail, TALL: tall, THICK: tall, HILLROCK: hill, GPRINT: gprint,
  SFLOOR: sfloor, SWALL: swall, SRAMP: sramp, STOP: stop, SKY: sky, UPHOLE: uphole, ASH: ash,
};
const named = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [T[`C15A_${k}`], f])), of = (...l) => new Set(l.map((k) => T[`C15A_${k}`]));
export const C15A_PAINTERS = { ...named(SMALL), ...named(GROUND) };
export const C15A_FRAMES = named({ SEA: 4, FOAM: 4, RIVER: 4, STONE: 4 }), C15A_SPEED = named({ SEA: 460, FOAM: 460, RIVER: 460, STONE: 460 });
export const isC15a = (t) => (t >= 1301 && t <= 1360) || (t >= 1521 && t <= 1590) || (t >= 1611 && t <= 1660) || (t >= 1681 && t <= 1730) || (t >= 1751 && t <= 1850) || (t >= 1851 && t <= 1881) || (t >= 1911 && t <= 1960) || (t >= 1981 && t <= 2070) || (t >= 2091 && t <= 2170) || (t >= 2201 && t <= 2270) || (t >= 2301 && t <= 2370) || (t >= 2401 && t <= 2480);
export const C15A_EXT = { look: null, under: [], map: null }; // 後の 幕（tiles-c15d.js など）が ここに 足す（読みこみの 輪を 作らない ため）
export const C15A_STAND = new Set(Object.keys(SMALL).map((k) => T[`C15A_${k}`])); // 立って いる 物（下は まわりの 地面）
export const C15A_MOVE = of('SEA', 'FOAM', 'RIVER', 'STONE'); // 動く 地面

// ───── となりを 見て、絵を きめる ─────
const SANDY = of('SAND', 'PRINT', 'SHELL', 'WET', 'POOLRIM', 'POOL', 'FOAM'), GRASSY = of('GRASS', 'FLOWER', 'HILLROCK', 'CLIFF'), DEEP = of('TALL', 'THICK'), WAT = of('SEA', 'FOAM'), RIV = of('RIVER', 'STONE'), NACRE = of('SFLOOR', 'SRAMP', 'SWALL', 'UPHOLE', 'ASH');
function under(at, x, y) { // 立って いる 物の 下は、まわりで いちばん 多い 地面
  const X = C15A_EXT.under.map(() => 0), n = { SAND: 0, GRASS: 0, TALL: 0, SFLOOR: 0, STOP: 0, TRAIL: 0 };
  for (let r = 1; r < 4 && !Object.values(n).some(Boolean) && !X.some(Boolean); r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const k = at(x + i, y + j); if (SANDY.has(k)) n.SAND++; else if (GRASSY.has(k)) n.GRASS++; else if (DEEP.has(k)) n.TALL += 0.8; else if (NACRE.has(k)) n.SFLOOR++; else if (k === T.C15A_STOP) n.STOP++; else if (k === T.C15A_TRAIL) n.TRAIL += 0.4; else { const e = C15A_EXT.under.findIndex(([q]) => q.has(k)); if (e >= 0) X[e]++; } }
  { const m = Math.max(0, ...X), o = Math.max(...Object.values(n)); if (m > 0 && m >= o) return C15A_EXT.under[X.indexOf(m)][1]; }
  const b = Object.entries(n).sort((p, q) => q[1] - p[1])[0];
  return T[`C15A_${b[1] ? b[0] : 'GRASS'}`];
}
// かど（x, y の 左上）の まわり 4マスで、ok な 地面の 数
const corner = (at, x, y, ok) => Math.min(3, +ok(at(x - 1, y - 1)) + +ok(at(x, y - 1)) + +ok(at(x - 1, y)) + +ok(at(x, y)));
export const near = (at, x, y, ok) => corner(at, x, y, ok) | (corner(at, x + 1, y, ok) << 2) | (corner(at, x + 1, y + 1, ok) << 4) | (corner(at, x, y + 1, ok) << 6);
const not = (...s) => (k) => k !== -1 && !s.some((q) => q.has(k)), green = (k) => GRASSY.has(k) || DEEP.has(k) || !!C15A_EXT.green?.has(k);
const OVER = named({ // その 地面に 入りこむ となり
  SAND: green, PRINT: green, SHELL: green, TRAIL: green, WET: (k) => green(k) || (SANDY.has(k) && k !== T.C15A_WET && k !== T.C15A_FOAM), FOAM: not(WAT), TALL: not(DEEP), THICK: not(DEEP), RIVER: not(RIV, WAT), STONE: not(RIV, WAT), SRAMP: not(of('SRAMP'), of('SWALL')), POOLRIM: green, POOL: green, GPRINT: not(of('GPRINT', 'POOL')), SKY: (k) => k === T.C15A_STOP || k === T.C15A_HORN,
});
const PLACE = of('SFLOOR', 'SWALL', 'STOP', 'SKY', 'UPHOLE', 'ASH');
// 岸からの きょり → 深さ 0〜4（海だけ）
const fathom = (at, x, y) => { let b = 9; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = i * i + j * j; if (d >= b * b) continue; const k = at(x + i, y + j); if (k !== -1 && k !== T.C15A_SEA) b = Math.sqrt(d); } return Math.max(0, Math.min(4, Math.floor((b - 0.6) / 1.35))); };
// → [variant, mask]
export function c15aLook(t, at0, x, y) {
  const ext = C15A_EXT.look?.(t, at0, x, y); if (ext) return ext;
  const at = at0, s = Math.floor(H(x, y, 17) * 4), v = PLACE.has(t) ? ((y & 3) << 2) | (x & 3) : s;
  if (t === T.C15A_SWALL || t === T.C15A_CLIFF) { const open = (i, j) => { const q = at(i, j); return q !== -1 && q !== t; }; return [v, 64 | (open(x, y - 1) ? 1 : 0) | (open(x + 1, y) ? 2 : 0) | (open(x, y + 1) ? 4 : 0) | (open(x - 1, y) ? 8 : 0)]; }
  if (t === T.C15A_SEA) { const me = fathom(at, x, y), D = new Map(), d = (i, j) => { const k = j * 4 + i; if (!D.has(k)) D.set(k, at(x + i, y + j) === T.C15A_SEA && fathom(at, x + i, y + j) > me ? 1 : 0); return D.get(k); }; if (me === 4) return [16 | s, 0]; const c = (i, j) => Math.min(3, d(i - 1, j - 1) + d(i, j - 1) + d(i - 1, j) + d(i, j)); return [me * 4 + s, c(0, 0) | (c(1, 0) << 2) | (c(1, 1) << 4) | (c(0, 1) << 6)]; }
  if (RIV.has(t)) {
    const m = near(at, x, y, (k) => WAT.has(k)); if (m) return [s | 8, m];
    let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const k = at(x + i, y + j); n += SANDY.has(k) ? 1 : green(k) ? -1 : 0; }
    return [s | (n > 0 ? 4 : 0), near(at, x, y, OVER[t])];
  }
  const o = OVER[t]; return [v, o ? near(at, x, y, o) : 0];
}
// 地図 1まい ぶん（render/tiles.js の prepareMap の おわり）。r.under … 立って いる 物の 下の 地面
export function c15aPrepare(map, r) {
  const { w, h, tiles } = map;
  if (!tiles.some((t) => isC15a(t) || C15A_STAND.has(t))) return;
  const raw = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : tiles[y * w + x]);
  r.under = new Uint16Array(w * h); C15A_EXT.map = map; // 第2章: 夏と 冬の さかい目（shared/c16a-half.js）
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; r.under[i] = C15A_STAND.has(tiles[i]) ? under(raw, x, y) : tiles[i]; }
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : r.under[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!isC15a(tiles[i]) && !C15A_STAND.has(tiles[i])) continue;
    [r.variant[i], r.mask[i]] = c15aLook(r.under[i], at, x, y);
  }
}

// ───── 2.5D ─────
export const C15A_FLOOR_H = {};
const HI = named({ SWALL: 1.8, CLIFF: 1.7 });
export function c15aBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 3, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
