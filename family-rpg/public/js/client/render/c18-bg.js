// 第6部 第1章 第1幕（第173回 土地の 係）の 戦いの 背景 3まい（c9b-bg.js から よぶ。BW×BH の ざひょう。hor … 地面の たかさ。hi: 3）※ ネタバレ注意
// ・c18a_drift … 吹きだまりの 浜: 同じ 方へ 流れる 灰色の 雲・おくに 船の 山・帆柱の 林・砂。左に ドア、右に 黄色い かさ
// ・c18a_wreck … 船の 山の 中: 横倒しの 船の あばら・板の すき間から さす 光・下がった 帆
// ・c18a_top … 頂上: 空の うず・左右に 帆柱・右上へ 突き出す 船首・甲板
// まん中（x 70〜190）は 静かに。色は 土地の 絵（tiles-c18a.js・c18a-scene-parts.js）と おなじ
import { rnd, disc, oval, poly, grad, glow } from './c14a-bg.js';
import { line, sky, smooth } from './c15d-bg-kit.js';
import { C18B_BGS, drawC18bBg, drawC18bFloorBg } from './c18b-bg.js'; // 第2幕
import { C18C_BGS, drawC18cBg, drawC18cFloorBg } from './c18c-bg.js'; // 第3幕
import { C18D_BGS, drawC18dBg, drawC18dFloorBg } from './c18d-bg.js'; // 第4幕
import { C19A_BGS, drawC19aBg, drawC19aFloorBg } from './c19a-bg.js'; // 第2章 第1幕
import { C19B_BGS, drawC19bBg, drawC19bFloorBg } from './c19b-bg.js'; // 第2幕
const BW = 256, BH = 144, TAU = Math.PI * 2;
export const C18_BG = {
  c18a_drift: { hi: 3, sky: ['#8f9aa2', '#a9b1b5', '#c4c8c7', '#dcdbd3'], far: '#a8a59e', near: '#8c857b', ground: ['#cbbda4', '#a2947e'], deco: 'c18a_drift', foot: ['70,58,44', 0.3] },
  c18a_wreck: { hi: 3, sky: ['#2a2628', '#443d3b', '#625851', '#8a7d70'], far: '#5c5049', near: '#40373a', ground: ['#867969', '#5a504a'], deco: 'c18a_wreck', foot: ['26,20,20', 0.36] },
  c18a_top: { hi: 3, sky: ['#5f6b77', '#828d95', '#aab1b4', '#d2d3cd'], far: '#949a9c', near: '#6f6c69', ground: ['#ac9f8c', '#7a6e62'], deco: 'c18a_top', foot: ['40,34,34', 0.32] },
  ...C18B_BGS,
  ...C18C_BGS,
  ...C18D_BGS,
  ...C19A_BGS,
  ...C19B_BGS,
};
export const C18_DECOS = new Set(Object.keys(C18_BG));
const near = (hor, k) => hor + 1 + k ** 1.5 * (BH - hor);
const bar = (x, l, w, c = ['#4c443e', '#857a6e', '#c6bba9']) => { line(x, l, w + 0.9, c[0]); line(x, l, w, c[1]); line(x, l.map(([a, b]) => [a - w * 0.22, b - w * 0.1]), w * 0.3, c[2]); };
// 雲: 左下から 右上へ のびた 帯
const streaks = (x, hor, n, s, a) => { x.save(); x.beginPath(); x.rect(0, 0, BW, hor); x.clip(); for (let i = 0; i < n; i++) { const p = rnd(i, s) * 300 - 20, y = rnd(i, s + 1) * hor * 0.9, L = 34 + rnd(i, s + 2) * 70, h = 2 + rnd(i, s + 3) * 5; x.save(); x.translate(p, y); x.rotate(-0.22); x.scale(L / h, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, h); const c = i % 3 ? '236,236,230' : '110,120,130'; g.addColorStop(0, `rgba(${c},${a * (0.5 + rnd(i, s + 4) * 0.5)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(-h, -h, h * 2, h * 2); x.restore(); } x.restore(); };
const ship = (x, a, y, r, z, c, d = 1) => { x.save(); x.translate(a, y); x.rotate(r); x.scale(z * d, z); for (const u of [-10, 4]) { line(x, [[u, -8], [u + 1, -30]], 0.9, c); line(x, [[u - 5, -25], [u + 7, -25.6]], 0.6, c); line(x, [[u - 6, -18], [u + 8, -18.6]], 0.6, c); } poly(x, [[-21, -10], [-8, -12], [10, -13.4], [21, -19], [16, -6], [9, 1], [-18, 1]], c); line(x, [[20, -18], [28, -23]], 0.7, c); x.restore(); };
const mast = (x, a, y, h, lean, w, C, sail = 0) => { const P = (t) => [a + lean * t, y - h * t]; bar(x, [P(0), P(1)], w, C); for (const [t, L, r] of [[0.9, 0.2, 0.06], [0.62, 0.27, -0.05]]) { const [p, q] = P(t), l = h * L; bar(x, [[p - l, q + r * l], [p + l, q - r * l]], w * 0.6, C); if (sail) { const m = sail > 0 ? 1 : -1; poly(x, [[p, q + 1], [p + m * l * 0.9, q + 1 - m * r * l], [p + m * l * 0.8, q + h * 0.17], [p + m * l * 0.55, q + h * 0.11], [p + m * l * 0.34, q + h * 0.2], [p + m * l * 0.1, q + h * 0.12]], C[3] || '#d8d0be'); } } line(x, [P(1), [a + h * 0.3, y]], 0.4, C[0]); line(x, [P(0.92), [a - h * 0.26, y]], 0.4, C[0]); };
const FARC = (c) => [c, c, c, c], WC = ['#4c443e', '#857a6e', '#c6bba9', '#d8d0be'];

// ───── 浜 ─────
function driftBack(x, hor, n) {
  sky(x, hor, n ? ['#2c3440', '#3e4954', '#566068', '#757c80'] : C18_BG.c18a_drift.sky); streaks(x, hor, 46, 3.1, n ? 0.2 : 0.42);
  const c1 = n ? '#4a5258' : '#b1b0a9', c2 = n ? '#3e444a' : '#a09b92'; glow(x, 150, 18, 40, n ? '130,140,150' : '246,244,234', 0.4); // 船の 山と、その 上の うず
  for (let i = 0; i < 5; i++) { x.strokeStyle = n ? 'rgba(150,160,168,0.3)' : 'rgba(122,132,140,0.34)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(150, 13, 11 + i * 9, 2.6 + i * 1.7, -0.1, 0.4 + i, 4.6 + i); x.stroke(); }
  for (const [a, y, r, z, d] of [[150, hor - 34, -0.7, 0.62, 1], [140, hor - 24, 0.5, 0.74, -1], [163, hor - 20, -0.3, 0.82, 1], [122, hor - 11, 0.34, 0.92, 1], [178, hor - 9, -0.4, 0.94, -1], [150, hor - 6, 0.14, 1.1, 1]]) ship(x, a, y, r, z, c1, d);
  for (const [a, y, r, z, d] of [[104, hor + 1, -0.12, 1, 1], [196, hor + 1, 0.16, 1.04, -1], [150, hor + 2, 0.03, 1.2, 1]]) ship(x, a, y, r, z, c2, d);
  for (const [a, h, l, w, s] of [[62, 40, 5, 1, 0], [80, 34, 4, 0.9, 1], [212, 38, 5, 1, -1], [228, 46, 6, 1.2, 0]]) mast(x, a, hor + 1, h, l, w, FARC(c2), s);
  const D = n ? ['#23262a', '#4c4e50', '#74746f', '#8c8a82'] : WC; for (const [a, h, l, w, s] of [[12, 78, 9, 2.4, 1], [40, 56, 7, 1.7, -1], [242, 82, 9, 2.4, -1]]) mast(x, a, hor + 3, h, l, w, D, s);
}
function driftFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#d0c3aa', '#a89a83'); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 90; i++) { const k = rnd(i, 61), y = near(hor, k), a = rnd(i, 62) * 290 - 20, L = 6 + k * 26; line(x, Array.from({ length: 9 }, (_, q) => [a + L * q / 8, y - Math.sin(q / 8 * 3.1) * (0.8 + k)]), 0.3 + k * 0.6, i % 2 ? 'rgba(232,222,200,0.6)' : 'rgba(142,128,107,0.42)'); }
  for (let i = 0; i < 40; i++) { const k = rnd(i, 63) * 0.3; disc(x, rnd(i, 64) * BW, near(hor, k), 0.4, '#7a7066'); }
  // 左: 立つ ドア・ぼうし。右: 黄色い かさ・木箱
  const dy = hor + 25; oval(x, 27, dy + 1, 17, 2.6, 'rgba(94,78,58,0.36)'); poly(x, [[14, dy], [14, dy - 39], [37, dy - 39], [37, dy]], '#332c2a'); poly(x, [[15, dy], [15, dy - 38], [36, dy - 38], [36, dy]], '#c6bcac'); poly(x, [[17.6, dy], [17.6, dy - 35], [33.4, dy - 35], [33.4, dy]], '#244c78'); poly(x, [[18.4, dy], [18.4, dy - 34], [32.6, dy - 34], [32.6, dy]], '#4478a8'); for (const [u, v, h] of [[20, 31, 13], [26.6, 31, 13], [20, 15, 11], [26.6, 15, 11]]) { poly(x, [[u, dy - v], [u + 4.6, dy - v], [u + 4.6, dy - v + h], [u, dy - v + h]], '#2c5888'); line(x, [[u, dy - v + h], [u + 4.6, dy - v + h], [u + 4.6, dy - v]], 0.5, '#88aece'); } disc(x, 31, dy - 16, 1.1, '#e0c078'); poly(x, [[12, dy - 41], [39, dy - 41], [38, dy - 37.6], [13, dy - 37.6]], '#ded5c4'); smooth(x, [[8, dy + 2], [18, dy - 3], [30, dy - 2.4], [44, dy + 2], [26, dy + 3.4]], '#cfc2a9');
  const hat = (a, y, s, c, d, b) => { oval(x, a, y + 0.8 * s, 9 * s, 3 * s, 'rgba(70,56,42,0.36)'); oval(x, a, y, 8.4 * s, 2.7 * s, '#3a302c'); oval(x, a, y - 0.2, 7.9 * s, 2.3 * s, c); smooth(x, [[a - 4.4 * s, y], [a - 4 * s, y - 4 * s], [a, y - 5 * s], [a + 4 * s, y - 4 * s], [a + 4.4 * s, y], [a, y + 1.2 * s]], d); line(x, [[a - 4.2 * s, y - 0.8 * s], [a, y + 0.5 * s], [a + 4.2 * s, y - 0.8 * s]], 1.2 * s, b); };
  hat(50, hor + 31, 0.8, '#b69c6c', '#d0b888', '#7c5854'); hat(18, BH - 9, 1.4, '#777d83', '#979c9f', '#e9e7e0'); hat(43, BH - 5, 1.1, '#ae8680', '#c8a49c', '#f0e8d8'); hat(196, BH - 5, 1, '#646c56', '#808870', '#d8d0be');
  const ux = 226, uy = hor + 30; oval(x, ux, uy + 2, 21, 3, 'rgba(94,78,58,0.36)'); bar(x, [[ux + 1, uy - 12], [ux + 14, uy + 2]], 1.1, ['#2c201c', '#785e4e', '#b49a86']); smooth(x, [[ux - 17, uy + 1], [ux - 17, uy - 12], [ux - 7, uy - 22], [ux + 8, uy - 23], [ux + 18, uy - 15], [ux + 8, uy - 11], [ux - 5, uy - 5]], '#54380c'); smooth(x, [[ux - 16, uy], [ux - 16, uy - 12], [ux - 6.6, uy - 21], [ux + 7.6, uy - 22], [ux + 16.6, uy - 15], [ux + 7.6, uy - 11.8], [ux - 5.4, uy - 6]], '#e0a828'); for (const l of [[[4, -22], [-4, -15], [-12, -3]], [[4, -22], [3, -16], [0, -9]]]) line(x, l.map(([a, b]) => [ux + a, uy + b]), 0.6, '#a87018'); line(x, [[ux - 13, uy - 11], [ux - 5, uy - 19], [ux + 3, uy - 20.6]], 1.4, '#f8dc80');
  bar(x, [[206, BH - 3], [256, BH - 15]], 3); for (const [a, y, r] of [[222, BH - 2, 17], [247, BH - 6, 16], [70, BH + 1, 14]]) oval(x, a, y, r, 3, '#c6b9a0');
}

// ───── 船の 中 ─────
function wreckBack(x, hor, n) {
  x.fillStyle = grad(x, 0, hor, '#2c2729', '#564c47'); x.fillRect(0, 0, BW, hor + 2); const vx = 128, vy = hor - 14;
  for (let i = 0; i < 26; i++) { const a = Math.PI + (i + 0.5) / 26 * Math.PI, u = Math.cos(a), v = Math.sin(a); line(x, [[vx + u * 24, vy + v * 14 + 8], [vx + u * 190, vy + v * 120 + 8]], 0.7, i % 2 ? 'rgba(20,16,18,0.55)' : 'rgba(150,134,118,0.2)'); } // 船の 腹の 板（おくへ）
  const L = n ? '150,170,200' : '236,240,232'; oval(x, vx, vy, 22, 13, n ? '#5c6874' : '#c4cac8'); glow(x, vx, vy, 50, L, 0.6); poly(x, [[vx - 22, vy - 3], [vx - 14, vy - 12], [vx - 9, vy - 8], [vx - 2, vy - 14], [vx + 6, vy - 9], [vx + 15, vy - 13], [vx + 23, vy - 2], [vx + 26, vy - 18], [vx, vy - 24], [vx - 26, vy - 16]], '#4a413e'); // おくの 裂け目
  for (let r = 5; r >= 0; r--) { const z = 1 + (5 - r) * 0.62, w = 28 * z, h = 25 * z, c = ['#a4988a', '#94887a', '#83776b', '#72675d', '#625750', '#544a45'][r], P = []; for (let i = 0; i <= 36; i++) { const a = Math.PI + i / 36 * Math.PI; P.push([vx + Math.cos(a) * w, vy + 9 * z * 0.7 + Math.sin(a) * h]); } P.unshift([vx - w * 1.02, hor + 6]); P.push([vx + w * 1.02, hor + 6]); line(x, P, 2.2 * z, '#231d1f'); line(x, P, 1.5 * z, c); line(x, P.map(([a, b]) => [a - 0.4 * z, b - 0.4 * z]), 0.4 * z, 'rgba(232,222,204,0.42)'); }
  for (const [a, b, w, l] of [[40, 0, 8, 46], [84, 0, 6, 34], [196, 0, 10, 52]]) { const g = x.createLinearGradient(a, 0, a + 26, hor + 30); g.addColorStop(0, `rgba(${L},0.34)`); g.addColorStop(1, `rgba(${L},0)`); poly(x, [[a, b], [a + w, b], [a + w + l * 0.8, hor + 34], [a + l * 0.3, hor + 34]], g); poly(x, [[a - 1, b], [a + w + 1, b], [a + w - 1, 3], [a + 2, 2.4]], `rgba(${L},0.9)`); }
  // 左右に 下がる 帆・綱
  const sail = (a, w, h, d) => { const P = [[a, -4], [a + w, -4], [a + w * 0.96, h * 0.6], [a + w * 0.8, h * 0.9], [a + w * 0.6, h * 0.78], [a + w * 0.42, h], [a + w * 0.2, h * 0.84], [a, h * 0.92]]; poly(x, P, '#4c443e'); poly(x, P.map(([p, q]) => [p + (p > a + w / 2 ? -0.8 : 0.8), q - 0.9]), '#c2b9a7'); for (let i = 1; i < 6; i++) { const u = a + w * i / 6; line(x, [[u, 0], [u + d * 1.4, h * 0.5], [u, h * 0.74]], 1.6, i % 2 ? 'rgba(92,84,74,0.4)' : 'rgba(244,238,222,0.5)'); } }; sail(-6, 40, hor - 6, 1); sail(224, 44, hor - 14, -1);
  for (const [a, h] of [[42, 40], [214, 52], [218, 34]]) bar(x, [[a, -2], [a + 1, h * 0.5], [a, h]], 1.1, ['#4e402c', '#988054', '#d0b888']);
}
function wreckFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#7c7063', '#564c46'); x.fillRect(0, hor, BW, BH - hor);
  for (let i = 0; i < 11; i++) { const y = near(hor, i / 11), h = near(hor, (i + 1) / 11) - y, v = rnd(i, 71); x.fillStyle = v > 0.6 ? 'rgba(232,218,196,0.12)' : v < 0.3 ? 'rgba(30,22,24,0.16)' : 'rgba(0,0,0,0)'; x.fillRect(0, y, BW, h); line(x, [[0, y], [BW, y]], 0.4 + i * 0.05, '#3c3331'); line(x, [[0, y + 0.8], [BW, y + 0.8]], 0.3, 'rgba(226,212,190,0.36)'); for (let j = 0; j < 3; j++) { const a = rnd(i * 3 + j, 72) * BW; line(x, [[a, y], [a, y + h]], 0.6, '#3c3331'); disc(x, a + 2, y + h * 0.5, 0.5, '#8c5c48'); } }
  for (const s of [-1, 0, 1]) { const f = (k) => 128 + s * (56 + k * 78); if (!s) continue; poly(x, [[f(0) - 3, hor], [f(0) + 3, hor], [f(1) + 9, BH], [f(1) - 9, BH]], '#352c2c'); poly(x, [[f(0) - 2.4, hor], [f(0) + 2.2, hor], [f(1) + 7.6, BH], [f(1) - 8, BH]], '#998c7c'); poly(x, [[f(0) + 0.6, hor], [f(0) + 2.2, hor], [f(1) + 7.6, BH], [f(1) + 2, BH]], '#6e6258'); } // あばら
  oval(x, 128, hor + 27, 84, 12, 'rgba(236,236,222,0.13)');
  const box = (a, y, s, r) => { x.save(); x.translate(a, y); x.rotate(r); poly(x, [[-9 * s, 0], [-9 * s, -15 * s], [9 * s, -15 * s], [9 * s, 0]], '#332c2a'); poly(x, [[-8 * s, -1], [-8 * s, -14 * s], [8 * s, -14 * s], [8 * s, -1]], '#a08c70'); for (const v of [4, 8, 11]) line(x, [[-8 * s, -v * s], [8 * s, -v * s]], 0.7, '#6c5c4a'); for (const u of [-6.6, 6.6]) poly(x, [[(u - 1.4) * s, -1], [(u - 1.4) * s, -14 * s], [(u + 1.4) * s, -14 * s], [(u + 1.4) * s, -1]], '#7c6c56'); x.restore(); }; oval(x, 24, BH - 7, 26, 5, 'rgba(24,18,20,0.4)'); box(16, BH - 6, 1.4, -0.1); box(41, BH - 5, 1, 0.24); oval(x, 238, BH - 6, 22, 4.4, 'rgba(24,18,20,0.4)'); box(240, BH - 6, 1.5, 0.12);
  poly(x, [[208, BH - 14], [217, BH - 14], [217, BH - 6], [208, BH - 6]], '#ece8dc'); line(x, [[210, BH - 11.6], [215, BH - 11.6]], 0.9, '#a03e30'); line(x, [[210, BH - 8.6], [214, BH - 8.6]], 0.8, '#5c5c64');
}

// ───── 頂上 ─────
function topBack(x, hor, n) {
  sky(x, hor, n ? ['#1e2630', '#2e3843', '#46515a', '#687177'] : C18_BG.c18a_top.sky); streaks(x, hor, 40, 5.3, n ? 0.2 : 0.4);
  const cx = 128, cy = 24; for (let i = 30; i > 0; i--) { const r = i * 3.6, a0 = i * 0.62; x.strokeStyle = i % 3 === 0 ? `rgba(232,234,228,${n ? 0.16 : 0.3})` : i % 3 === 1 ? 'rgba(74,86,98,0.3)' : 'rgba(150,160,166,0.26)'; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.ellipse(cx, cy + r * 0.05, r * 1.1, r * 0.34, -0.08, a0, a0 + 2.6 + (i % 4) * 0.5); x.stroke(); }
  const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(24,28,36,0.86)'); g.addColorStop(0.5, 'rgba(40,48,58,0.5)'); g.addColorStop(1, 'rgba(60,70,80,0)'); x.save(); x.translate(cx, cy); x.scale(30, 10); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); // うずの まん中（暗い）
  const c = n ? '#3c444b' : '#9ea2a1'; for (const [a, h, l, s] of [[52, 30, 4, 0], [70, 24, 3, 1], [92, 20, 3, 0], [166, 20, 3, -1], [186, 26, 4, 0], [204, 32, 4, 1]]) mast(x, a, hor + 2, h, l, 0.9, FARC(c), s);
  const D = n ? ['#1e2024', '#46484a', '#6e6e6a', '#8a8880'] : WC; mast(x, 16, hor + 6, 84, 8, 2.8, D, 1); mast(x, 40, hor + 3, 54, 6, 1.7, D, 0); mast(x, 226, hor + 3, 60, 7, 1.9, D, -1);
}
function topFloor(x, hor) {
  x.fillStyle = grad(x, hor, BH, '#b0a390', '#7c7064'); x.fillRect(0, hor, BW, BH - hor); const X = (i, k) => 128 + i * (13 + k * 25);
  for (let i = -11; i < 11; i++) { const v = rnd(i + 14, 81); poly(x, [[X(i, 0), hor], [X(i + 1, 0), hor], [X(i + 1, 1), BH], [X(i, 1), BH]], v > 0.66 ? 'rgba(244,234,214,0.16)' : v < 0.3 ? 'rgba(48,38,36,0.14)' : 'rgba(0,0,0,0)'); line(x, [[X(i, 0), hor], [X(i, 1), BH]], 0.7, '#5a5048'); line(x, [[X(i, 0) + 0.7, hor], [X(i, 1) + 1.2, BH]], 0.35, 'rgba(240,228,206,0.44)'); for (const k of [rnd(i + 14, 82) * 0.5, 0.5 + rnd(i + 14, 83) * 0.5]) { const y = hor + k * (BH - hor); line(x, [[X(i, k), y], [X(i + 1, k), y]], 0.6, '#5a5048'); for (const d of [0.2, 0.8]) disc(x, X(i + d, k), y + 1.8, 0.45, '#8c5c48'); } }
  // 手すり（おく。折れて いる 所が ある）
  const R = [[-2, 74], [92, 164], [182, 206]]; for (const [a, b] of R) for (const [y, w] of [[hor - 9, 1.8], [hor - 1, 1.2]]) bar(x, [[a, y], [b, y]], w); for (let i = 0; i < 15; i++) { const a = 4 + i * 14; if (!R.some(([p, q]) => a > p && a < q)) continue; bar(x, [[a, hor + 1], [a, hor - 8.6]], 1.6); }
  // 右: 空へ 突き出す 船首
  smooth(x, [[196, hor + 24], [208, hor + 2], [234, hor - 22], [262, hor - 38], [264, hor + 30], [226, hor + 34]], '#332c2a'); smooth(x, [[198, hor + 23], [209, hor + 3], [235, hor - 20], [262, hor - 36], [264, hor + 28], [226, hor + 32]], '#857a6e'); for (const k of [6, 13, 20, 27]) line(x, [[203 + k * 0.4, hor + 6 + k * 0.7], [234, hor - 18 + k], [262, hor - 33 + k * 1.1]], 0.8, '#5a4f47'); line(x, [[202, hor + 13], [212, hor - 1], [236, hor - 20.6], [262, hor - 36.4]], 2, '#c6bba9');
  // 左: 綱の 輪・赤い 凧の きれ
  for (const [r, y] of [[13, 0], [10, -2], [7, -4]]) { x.strokeStyle = '#4e402c'; x.lineWidth = 3; x.beginPath(); x.ellipse(26, BH - 11 + y, r, r * 0.34, 0, 0, TAU); x.stroke(); x.strokeStyle = '#b69c6c'; x.lineWidth = 1.9; x.stroke(); } poly(x, [[46, BH - 6], [55, BH - 13], [65, BH - 9], [56, BH - 3]], '#5e211d'); poly(x, [[47.4, BH - 6.2], [55, BH - 12], [63.4, BH - 8.8], [56, BH - 4]], '#bc5a46'); line(x, [[47, BH - 6], [64, BH - 9]], 0.7, '#d0b888');
}

const BACK = { c18a_drift: driftBack, c18a_wreck: wreckBack, c18a_top: topBack }, FLOOR = { c18a_drift: driftFloor, c18a_wreck: wreckFloor, c18a_top: topFloor };
export const drawC18Bg = (x, d, hor) => (BACK[d.deco] ? BACK[d.deco](x, hor, !!d.night) : C18C_BGS[d.deco] ? drawC18cBg(x, d, hor) : C18D_BGS[d.deco] ? drawC18dBg(x, d, hor) : C19A_BGS[d.deco] ? drawC19aBg(x, d, hor) : C19B_BGS[d.deco] ? drawC19bBg(x, d, hor) : drawC18bBg(x, d, hor));
export const drawC18FloorBg = (x, d, hor) => (FLOOR[d.deco] ? FLOOR[d.deco](x, hor, !!d.night) : C18C_BGS[d.deco] ? drawC18cFloorBg(x, d, hor) : C18D_BGS[d.deco] ? drawC18dFloorBg(x, d, hor) : C19A_BGS[d.deco] ? drawC19aFloorBg(x, d, hor) : C19B_BGS[d.deco] ? drawC19bFloorBg(x, d, hor) : drawC18bFloorBg(x, d, hor));
