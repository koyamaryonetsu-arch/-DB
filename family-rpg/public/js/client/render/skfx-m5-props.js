// 第4部 第3章 第2幕 B班: 豆の木・屋敷の 魔物・大ガチョウ・ガリガン の 技の「小物」と 景色（書きかたは skfx-m4-props.js と おなじ。名前は m5〜）
// ・景色（BG）: 雲まで のびる 豆の木（m5mameki）・何もかも 大きい 台所（m5daidoko）・だんろの ある 広間（m5hiroma）
// ・魔物の 姿（m5saya・m5tsuru・m5mushi・m5pot・m5zabu・m5tokei）は 姿の 絵（MON_FINE）が ない・まだの 時の 主役
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, starD, skyFill, ground, W } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG, glow } from './skfx-k1-kit.js';
import './skfx-m4-props.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1450', 0.24), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const eyes = (g, x, y, d, r = 1.7) => both((s) => { fill(g, `E${x + s * d} ${y} ${r} ${r * 1.25}`, '#2a1c2a'); fill(g, `E${x + s * d - 0.5} ${y - 0.7} ${r * 0.36} ${r * 0.4}`, '#ffffff'); });
const cheek = (g, x, y, d) => both((s) => fill(g, `E${x + s * d} ${y} 1.9 1.1`, '#ff9aa8', 0.75));
const LEAF = { ...O, hi: '#d8f890', lo: '#2a8a3a', line: '#1a4a20' };

export const PROPS_M5 = {
  // ───── 豆の木 ─────
  m5mame: (g) => { shape(g, 'E0 0 17 16', '#8ed84a', { ...O, hi: '#eaffa8', lo: '#3f9a34', line: '#1f5a20', e: 2.2 }); fill(g, 'E-6 -8 5 3.4', '#ffffff', 0.7); eyes(g, 0, -1, 5.4, 2.2); cheek(g, 0, 4, 9); line(g, 'M-3.4 5Q0 9 3.4 5', '#2a5a20', 1.4); line(g, 'M2 -15Q4 -21 9 -20', '#3f9a34', 2); },
  m5saya: (g) => { // さやに 3つの 顔
    shape(g, 'M-23 -4Q-24 -13 -15 -12Q0 -17 15 -12Q24 -13 23 -4Q19 11 0 13Q-19 11 -23 -4Z', '#5cb83c', { ...LEAF, e: 2.2 }); fill(g, 'M-18 -4Q0 -13 18 -4Q14 7 0 8Q-14 7 -18 -4Z', '#d8f4a0'); for (const [x, y, r] of [[-10.6, -1, 5.6], [10.6, -1, 5.6], [0, -2, 7]]) { shape(g, `E${x} ${y} ${r} ${r}`, '#8ed84a', { ...T, hi: '#eaffa8', lo: '#3f9a34' }); eyes(g, x, y - 0.6, r * 0.34, r * 0.17); line(g, `M${x - 1.6} ${y + r * 0.34}Q${x} ${y + r * 0.6} ${x + 1.6} ${y + r * 0.34}`, '#2a5a20', 0.9); } line(g, 'M23 -5Q28 -9 25 -14', '#3f9a34', 2.2); both((s) => { line(g, `M${s * 6} 12L${s * 7} 18`, '#3f9a34', 2.2); shape(g, `E${s * 8} 19 3.4 1.9`, '#2f7a2c', T); });
  },
  m5tsuru: (g) => { // ぐるぐるの つる（先に 顔）
    for (const [w, c] of [[9, '#1f6a2a'], [6.4, '#4cb040'], [2, '#b8f080']]) line(g, 'M-4 22Q-20 18 -14 8Q-6 0 6 6Q16 10 10 16Q2 20 -2 10Q-4 -2 0 -8', c, w); shape(g, 'E0 -12 10 9.6', '#5cc048', { ...LEAF, e: 1.8 }); eyes(g, 0, -13, 3.6, 1.7); cheek(g, 0, -9.6, 6); line(g, 'M-2.4 -8.6Q0 -6.6 2.4 -8.6', '#1f5a20', 1.1); both((s) => shape(g, `M${s * 2} -20Q${s * 6} -29 ${s * 14} -26Q${s * 12} -19 ${s * 2} -20Z`, '#7ad850', { ...LEAF, lw: 0.6, e: 0.9 })); for (const [x, y, r] of [[-15, 12, 0.6], [12, 12, 2.4]]) at(g, x, y, 0.5, () => shape(g, 'M0 0Q8 -14 20 -8Q16 4 0 0Z', '#7ad850', LEAF), r);
  },
  m5ha: (g) => { shape(g, 'M-20 8Q-16 -16 8 -18Q22 -16 21 -10Q18 12 -8 15Q-16 14 -20 8Z', '#5cc048', { ...LEAF, e: 2 }); line(g, 'M-22 12Q-2 2 18 -13', '#d8f890', 1.7); for (const k of [-10, -2, 6]) line(g, `M${k} ${3 - k * 0.6}L${k - 1} ${-7 - k * 0.5}M${k} ${3 - k * 0.6}L${k + 6} ${7 - k * 0.7}`, '#a8e868', 1); },
  m5kasa: (g) => { line(g, 'M0 -8L0 20Q0 24 5 23', '#2f7a2c', 2.8); shape(g, 'M-23 0Q-20 -20 0 -21Q20 -20 23 0Q17 -5 12 0Q6 -6 0 0Q-6 -6 -12 0Q-17 -5 -23 0Z', '#5cc048', { ...LEAF, e: 2.2 }); for (const x of [-12, 0, 12]) line(g, `M0 -20Q${x * 0.9} -12 ${x} -1`, '#d8f890', 1.2); },
  m5mushi: (g) => { // 丸い 虫（角・はっぱの せなか）
    for (const x of [-9, 0, 9]) line(g, `M${x} 9L${x + 1} 17`, '#3a2a1a', 2.4); shape(g, 'M-18 8Q-20 -12 0 -13Q18 -12 17 8Q8 13 -18 8Z', '#5cb83c', { ...LEAF, e: 2.2 }); line(g, 'M-2 -13Q-4 0 -2 10', '#1f6a2a', 1.4); for (const [x, y] of [[-10, -3], [-9, 4], [6, -5]]) fill(g, `E${x} ${y} 2.4 2`, '#d8f890', 0.8); shape(g, 'E15 3 7.4 7', '#8a5a34', { ...O, hi: '#e8b888', lo: '#4a2a14' }); eyes(g, 16, 2, 2.6, 1.4); shape(g, 'M15 -4Q20 -16 27 -15Q25 -8 20 -3Z', '#c88a48', T); line(g, 'M13 7Q16 9 19 7', '#2a1408', 1);
  },
  // ───── 雲の上の 屋敷 ─────
  m5pot: (g) => { // ポットの おばあさん
    line(g, 'M-15 -4Q-27 -6 -24 6Q-22 12 -14 10', '#c86a8a', 4); shape(g, 'M14 0Q22 -2 24 -14L29 -12Q28 6 15 10Z', '#f0a0b8', O); shape(g, 'E0 3 17 15', '#f4b0c4', { ...O, hi: '#ffffff', lo: '#c0587c', line: '#6a2440', e: 2.4 }); shape(g, 'M-11 -9Q0 -20 11 -9Q0 -5 -11 -9Z', '#e8809c', O); shape(g, 'E0 -18 3 2.6', '#ffd84a', T); for (let i = 0; i < 5; i++) fill(g, starD(-11 + i * 5.6, 13 - Math.abs(i - 2) * -1.4 - 2, 1.7, 5, 0.5), '#ffffff', 0.9); eyes(g, 1, 0, 5, 1.7); both((s) => line(g, `E${1 + s * 5} 0 4.4 4`, '#7a4a20', 1)); line(g, 'M-1 0L3 0', '#7a4a20', 1); cheek(g, 1, 5, 8.6); line(g, 'M-2 6Q1 9 4 6', '#6a2440', 1.2); both((s) => fill(g, `E${s * 7} 18 4 2`, '#c0587c'));
  },
  m5yunomi: (g) => { shape(g, 'M-15 -8L15 -8Q14 14 8 15L-8 15Q-14 14 -15 -8Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#c8d4ec', line: '#4a5a90', e: 2 }); line(g, 'M14 -4Q24 -4 21 4Q18 9 11 8', '#8aa0d0', 2.6); shape(g, 'E0 -8 15 4', '#c87a34', { ...T, hi: '#ffc880' }); fill(g, starD(0, 4, 4.4, 5, 0.5), '#ff9ab0'); },
  m5zabu: (g) => { // ねむそうな クッション
    both((s) => both((q) => { line(g, `M${s * 17} ${q * 11}L${s * 23} ${q * 16}`, '#ffd84a', 2.4); shape(g, `E${s * 24} ${q * 17} 2.8 3.4`, '#ffd84a', T); })); shape(g, 'M-19 -13Q0 -8 19 -13Q14 0 19 13Q0 9 -19 13Q-14 0 -19 -13Z', '#8a7ae0', { ...O, hi: '#e0d8ff', lo: '#4a3a9a', line: '#241a5a', e: 2.6 }); for (const [x, y] of [[-10, -6], [10, -6], [-10, 7], [10, 7]]) fill(g, starD(x, y, 2.2, 4, 0.4), '#ffe89a', 0.8); line(g, 'M-8 -1Q-5.4 1.4 -2.8 -1M2.8 -1Q5.4 1.4 8 -1', '#241a5a', 1.5); cheek(g, 0, 3, 9); shape(g, 'E0 4 1.8 1.6', '#241a5a', { lw: 0.3 });
  },
  m5hane: (g) => { shape(g, 'M-16 14Q-14 -8 8 -18Q18 -20 17 -12Q14 6 -10 14Z', '#ffffff', { ...T, hi: '#ffffff', lo: '#c0ccec', line: '#6a7ab0', e: 1.4 }); line(g, 'M-20 18Q-4 4 13 -14', '#a8b8dc', 1.2); },
  m5tokei: (g) => { // ふりこ時計の おじいさん
    shape(g, 'M-13 -14Q0 -28 13 -14L13 22L-13 22Z', '#9a5a2c', { ...O, hi: '#e8b078', lo: '#54280e', line: '#2a1206', e: 2.4 }); shape(g, 'E0 -9 10.4 10.4', '#fff8e4', { ...O, hi: '#ffffff', lo: '#e0c890', line: '#7a4a14' }); for (let i = 0; i < 12; i++) { const b = i / 12 * TAU; fill(g, `E${sin(b) * 8.4} ${-9 - cos(b) * 8.4} 0.8 0.8`, '#7a4a14'); } eyes(g, 0, -11, 3.4, 1.4); line(g, 'M0 -7L-6.4 -4M0 -7L5.4 -5', '#5a4a4a', 2); line(g, 'M-6 -14.6L-2 -14M6 -14.6L2 -14', '#ffffff', 1.6); fill(g, 'R-8 4 16 15 1', '#3a1c0a'); line(g, 'M0 4L3 13', '#ffd84a', 1.3); shape(g, 'E3.6 14.6 3.6 3.6', '#ffd84a', T); shape(g, 'M-15 21L15 21L16 25L-16 25Z', '#7a4018', T);
  },
  m5furiko: (g) => { line(g, 'M0 -24L0 8', '#e8b84a', 2.6); shape(g, 'E0 13 10.6 10.6', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#c07a14', line: '#6a3c08', e: 2.4 }); line(g, 'E0 13 6.6 6.6', '#c88a1a', 1.2); fill(g, 'E-3.4 9 2.6 1.8', '#ffffff', 0.9); },
  // ───── 大ガチョウ ─────
  m5kuchi: (g) => { shape(g, 'M-22 -8Q0 -17 22 -2Q0 3 -22 2Z', '#ffa02a', { ...O, hi: '#ffe89a', lo: '#d06a08', line: '#7a3a04', e: 2.2 }); shape(g, 'M-22 4Q0 5 19 1Q2 15 -22 11Z', '#f08a1a', { ...O, hi: '#ffd07a', lo: '#b85a08', line: '#7a3a04' }); fill(g, 'E-8 -7 2 1.2', '#7a3a04'); },
  m5oshiri: (g) => { // 下から 見た おしり
    both((s) => { line(g, `M${s * 9} 12L${s * 12} 21`, '#ffa02a', 3.4); shape(g, `M${s * 6} 21L${s * 20} 21L${s * 14} 16Z`, '#ffa02a', T); }); shape(g, 'M-22 2Q-20 -17 0 -18Q20 -17 22 2Q18 17 0 17Q-18 17 -22 2Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#c0ccec', line: '#5a6aa0', e: 2.8 }); line(g, 'M0 -2Q-2 8 0 16', '#c0ccec', 1.6); for (const [x, r] of [[-7, -0.5], [0, 0], [7, 0.5]]) at(g, x, -15, 0.7, () => shape(g, 'M-5 4Q-6 -10 0 -13Q6 -10 5 4Z', '#ffffff', { ...T, lo: '#c0ccec', line: '#5a6aa0' }), r);
  },
  m5tamago: (g) => { shape(g, 'M0 -21Q15 -14 16 3Q15 19 0 20Q-15 19 -16 3Q-15 -14 0 -21Z', '#ffcc2a', { ...O, hi: '#fffce0', lo: '#d08a10', line: '#7a4a04', e: 3 }); fill(g, 'M-9 -4Q-8 -13 -1 -16Q-5 -9 -5 -2Z', '#ffffff', 0.85); line(g, 'M-8 12Q0 17 9 11', '#fff0a0', 1.6, 0.8); },
  m5hibi: (g) => { line(g, 'M-14 -2L-8 3L-4 -4L1 4L6 -3L10 3L15 -2', '#5a3204', 2); line(g, 'M-4 -4L-6 -11M6 -3L9 -11M1 4L0 11', '#5a3204', 1.4); },
  m5kara: (g) => { shape(g, 'M-16 -2L-10 -9L-5 -2L1 -10L6 -3L11 -9L16 -2Q15 15 0 16Q-15 15 -16 -2Z', '#ffcc2a', { ...O, hi: '#fffce0', lo: '#d08a10', line: '#7a4a04' }); },
  m5yude: (g) => { shape(g, 'E0 0 17 13', '#ffffff', { ...O, hi: '#ffffff', lo: '#d8dcf0', line: '#8a90b0' }); shape(g, 'E2 1 7 6.4', '#ffb82a', { ...T, hi: '#fff0a0' }); },
  m5hina: (g) => { both((s) => line(g, `M${s * 4} 14L${s * 5} 20`, '#ff8a1a', 2)); shape(g, 'M-15 4Q-16 -13 0 -14Q16 -13 15 4Q13 15 0 15Q-13 15 -15 4Z', '#ffe04a', { ...O, hi: '#fffce0', lo: '#e0a01a', line: '#8a5a04', e: 2.2 }); both((s) => shape(g, `M${s * 13} 0Q${s * 23} -4 ${s * 20} -11Q${s * 13} -8 ${s * 11} -4Z`, '#ffd02a', T)); eyes(g, 0, -4, 5, 1.8); shape(g, 'M-5 1L5 1L0 9Z', '#ff8a1a', T); fill(g, 'M-3 2.4L3 2.4L0 6.4Z', '#c03a2a'); line(g, 'M-2 -14Q-3 -20 1 -20M1 -14Q4 -19 6 -17', '#e0a01a', 1.6); },
  m5isu: (g) => { for (const [x, y] of [[-10, 20], [11, 20]]) line(g, `M${x} 4L${x} ${y}`, '#7a4018', 3.4); shape(g, 'R-14 -1 29 6 2', '#b8783c', { ...O, hi: '#f4c88a', lo: '#6a3812' }); shape(g, 'M-14 -1L-14 -22Q-10 -25 -6 -22L-6 -1Z', '#b8783c', { ...O, hi: '#f4c88a', lo: '#6a3812' }); shape(g, 'R-13 -5 27 4 2', '#e84a5a', T); },
  // ───── ドン・ガリガン ─────
  m5yubi: (g) => { // でこぴんの 手（右むき）
    shape(g, 'M-24 -12Q-10 -17 0 -13Q8 -11 8 0Q8 13 -4 15L-24 14Z', '#f0b88a', { ...O, hi: '#ffe8cc', lo: '#b8703c', line: '#5a2a10', e: 2.4 }); shape(g, 'M-2 -11Q14 -15 24 -9Q26 -3 20 -3Q10 -5 2 -1Z', '#f4c49a', { ...O, hi: '#ffe8cc', lo: '#b8703c', line: '#5a2a10' }); fill(g, 'M19 -9Q25 -9 24 -5Q21 -4 19 -5Z', '#fff0e0'); shape(g, 'M-4 6Q6 0 12 4Q13 9 6 10Q-2 14 -6 12Z', '#f0b88a', T); for (const y of [2, 7]) line(g, `M-14 ${y}Q-6 ${y - 2} 0 ${y}`, '#b8703c', 1); shape(g, 'R-29 -14 7 30 2', '#4a6a9a', T);
  },
  m5bigmame: (g, c = '#b8743c') => { shape(g, 'M-18 2Q-19 -13 -4 -14Q4 -14 8 -8Q18 -9 18 3Q16 15 -2 15Q-16 14 -18 2Z', c, { ...O, hi: mixHex(c, '#ffffff', 0.6), lo: mixHex(c, '#1a0a04', 0.4), line: '#3a1a08', e: 2.6 }); fill(g, 'M5 -6Q9 0 6 6', '#fff0d0'); line(g, 'M6 -6Q10 0 7 6', '#fff0d0', 2); fill(g, 'E-8 -7 4 2.6', '#ffffff', 0.6); },
  m5pan: (g) => { shape(g, 'M-20 4Q-22 -10 -9 -10Q-4 -19 6 -14Q20 -15 20 0Q22 13 6 14Q-14 18 -20 4Z', '#e8b060', { ...O, hi: '#fff0c0', lo: '#a86a24', line: '#5a3208', e: 2.4 }); for (const [x, y, r] of [[-9, -2, 2.6], [2, -7, 2], [9, 2, 3], [-3, 7, 2.2]]) shape(g, `E${x} ${y} ${r} ${r * 0.8}`, '#b87a34', { lw: 0.4, hi: '#8a5418' }); },
  m5kutsu: (g) => { shape(g, 'M-13 -22L7 -22L8 -2Q22 0 23 12L23 17L-14 17Z', '#7a4a2a', { ...O, hi: '#d8a070', lo: '#3a1c0a', line: '#1f0c04', e: 2.6 }); shape(g, 'R-15 16 39 6 2', '#3a2010', T); shape(g, 'R-14 -24 22 6 2', '#4a6a9a', T); for (const y of [-12, -6]) line(g, `M0 ${y}L9 ${y + 1}`, '#ffe0a0', 1.8); fill(g, 'E14 5 5 2.4', '#ffffff', 0.3); },
  m5sara: (g) => { // わけあう日の 大皿（ふちに 四つの しるし）
    shape(g, 'E0 0 24 21', '#fffdf4', { ...O, hi: '#ffffff', lo: '#c8d4e8', line: '#4a5a88', e: 3 }); line(g, 'E0 0 20.6 17.8', '#4a86d8', 1.8); line(g, 'E0 0 13 11', '#d0dcf0', 1.2); for (let i = 0; i < 4; i++) { const b = i / 4 * TAU + 0.78, c = ['#4aa0e8', '#e8b040', '#ffe24a', '#4ac08a'][i]; shape(g, `E${cos(b) * 17} ${sin(b) * 14.6} 2.9 2.7`, c, T); } for (let i = 0; i < 16; i++) { const b = i / 16 * TAU; if (i % 4 !== 2) fill(g, starD(cos(b) * 20.6, sin(b) * 17.8, 1.2, 4, 0.4), '#4a86d8'); } fill(g, 'M-15 -8Q-8 -17 2 -17Q-7 -13 -11 -5Z', '#ffffff', 0.95);
  },
  m5kakae: (g) => { both((s) => { shape(g, `M${s * 26} -6Q${s * 28} 12 ${s * 18} 18Q${s * 9} 21 ${s * 8} 15Q${s * 14} 10 ${s * 15} -4Q${s * 18} -11 ${s * 26} -6Z`, '#f0b88a', { ...O, hi: '#ffe8cc', lo: '#b8703c', line: '#5a2a10', e: 2 }); for (const y of [2, 7, 12]) line(g, `M${s * 14} ${y}L${s * 19} ${y + 1}`, '#b8703c', 1.1); }); },
};
for (const [k, v] of Object.entries(PROPS_M5)) { if (PROPS[k]) throw new Error(`m5 prop ${k}`); PROPS[k] = v; }

const cloud = (g, x, y, s, c = '#ffffff', a = 1) => { for (const [dx, dy, r] of [[-14, 2, 8], [-5, -4, 11], [7, -2, 10], [16, 3, 7], [0, 5, 13]]) fill(g, `E${x + dx * s} ${y + dy * s} ${r * s} ${r * s * 0.72}`, c, a); };
// ───────────── 景色 ─────────────
Object.assign(BG, {
  // 雲まで のびる 豆の木: 太い 幹が うねって、大きな 葉が 足場に なる。下に 小さく 谷
  m5mameki: (g) => {
    skyFill(g, [[0, '#3a8ae0'], [0.5, '#8ad0f8'], [1, '#e8f8ff']]); glow(g, 214, 22, 46, '#fff8d0', 0.8); fill(g, 'E214 22 11 11', '#fffbe0'); for (const [x, y, s] of [[30, 26, 0.9], [96, 14, 0.6], [236, 62, 1], [180, 44, 0.5]]) cloud(g, x, y, s, '#ffffff', 0.92);
    for (const [w, c] of [[34, '#1a5a24'], [27, '#3f9a34'], [15, '#6ac84a'], [4, '#c8f48a']]) { line(g, 'M34 150Q66 108 40 76Q18 40 56 -10', c, w); line(g, 'M66 150Q26 112 58 74Q80 42 42 -10', c, w * 0.6); } for (const [x, y, s, r] of [[84, 60, 1.5, -0.2], [10, 38, 1.2, 2.6], [96, 22, 1.1, -0.5], [8, 96, 1.3, 2.9]]) at(g, x, y, s, () => PROPS_M5.m5ha(g), r);
    // 足場の 大きな 葉
    shape(g, 'M20 118Q70 96 150 100Q230 102 262 118Q240 140 140 142Q40 142 20 118Z', '#5cb83c', { ...LEAF, e: 5 }); line(g, 'M14 120Q130 112 262 120', '#d8f890', 3); for (let i = 0; i < 9; i++) line(g, `M${50 + i * 24} 118L${40 + i * 26} ${104 + Math.abs(i - 4) * 2}M${50 + i * 24} 119L${42 + i * 25} 134`, '#a8e868', 1.3); for (let i = 0; i < 9; i++) cloud(g, i * 34 - 6, 146 + (i % 2) * 4, 0.8, '#ffffff', 0.9);
  },
  // 何もかも 大きい 台所: 天井の 見えない たな・家ほどの なべと さじ・まどの 外は 雲
  m5daidoko: (g) => {
    skyFill(g, [[0, '#5a3a2a'], [0.7, '#a06a44'], [1, '#c89058']]); for (let i = 0; i < 9; i++) line(g, `M${i * 32} -8L${i * 32} 98`, '#6a4028', 2, 0.6); fill(g, 'R96 -4 66 62 3', '#6a3c1c'); fill(g, 'R101 -4 56 57 2', '#9adcf8'); cloud(g, 116, 40, 0.8); cloud(g, 146, 24, 0.6); line(g, 'M129 -4L129 53M101 26L157 26', '#6a3c1c', 3.4); for (const [x0, x1, y] of [[-6, 84, 46], [174, 262, 40]]) { fill(g, `R${x0} ${y} ${x1 - x0} 6 1`, '#7a4a24'); fill(g, `R${x0} ${y} ${x1 - x0} 2 1`, '#d8a068'); }
    at(g, 26, 26, 0.95, () => PROPS.m4nabe(g)); at(g, 62, 28, 0.75, () => PROPS_M5.m5pot(g)); at(g, 200, 20, 0.95, () => PROPS_M5.m5yunomi(g)); at(g, 238, 18, 0.9, () => PROPS.m4ohsaji(g), -0.6); ground(g, 98, '#d8a870', '#7a4a28'); for (let i = 0; i < 9; i++) line(g, `M${128 + (i - 4) * 34} 98L${128 + (i - 4) * 92} 150`, '#8a5630', 1.4, 0.7); line(g, 'M-4 116L260 116', '#8a5630', 1.2, 0.6);
    // いすの 足（太い 柱）
    for (const x of [6, 246]) { shape(g, `R${x - 10} 56 20 50 4`, '#8a5228', { ...O, hi: '#e0a870', lo: '#4a2410', e: 3 }); shape(g, `R${x - 13} 98 26 9 3`, '#6a3a18', T); } for (const [x, y, s] of [[60, 126, 0.32], [190, 132, 0.28]]) at(g, x, y, s, () => PROPS_M5.m5bigmame(g));
  },
  // 広間: だんろの 火・大きな いす・高い 天井の はり
  m5hiroma: (g) => {
    skyFill(g, [[0, '#2c1c30'], [0.6, '#5a3240'], [1, '#8a4a44']]); for (let y = 6; y < 98; y += 13) for (let x = (y / 13 | 0) % 2 ? -10 : -26; x < 262; x += 32) fill(g, `R${x} ${y} 30 11 2`, hash(x * 3 + y) > 0.5 ? '#6a3c48' : '#5e3442', 0.7); line(g, 'M-8 6L264 6', '#3a1f1a', 10); line(g, 'M-8 3L264 3', '#9a6040', 2);
    glow(g, 128, 78, 74, '#ff9a3a', 0.75); shape(g, 'M84 98L84 46Q128 20 172 46L172 98Z', '#8a7a80', { ...O, hi: '#d8ccd0', lo: '#4a3c44', e: 4 }); fill(g, 'M96 98L96 56Q128 38 160 56L160 98Z', '#24101a'); for (const [x, h, c] of [[112, 26, '#ff6a1a'], [128, 38, '#ff8a2a'], [144, 28, '#ff6a1a'], [120, 20, '#ffd04a'], [136, 22, '#ffd04a'], [128, 14, '#fff4b0']]) fill(g, `M${x - 10} 98Q${x - 12} ${98 - h * 0.6} ${x} ${98 - h}Q${x + 12} ${98 - h * 0.6} ${x + 10} 98Z`, c, 0.9); fill(g, 'R78 40 100 7 2', '#6a4a3a'); fill(g, 'R78 40 100 2 1', '#c89878');
    for (const s of [30, 226]) { shape(g, `R${s - 22} 34 44 70 8`, '#a83a44', { ...O, hi: '#f08a88', lo: '#5a1424', e: 4 }); shape(g, `R${s - 26} 74 12 30 4`, '#8a5228', T); shape(g, `R${s + 14} 74 12 30 4`, '#8a5228', T); } ground(g, 98, '#a86a4a', '#4a2424'); fill(g, 'M58 104L198 104L238 146L18 146Z', '#b83a48', 0.9); line(g, 'M64 107L192 107L228 142L28 142Z', '#ffd87a', 1.6); glow(g, 128, 108, 50, '#ffb05a', 0.35);
  },
});
void PI; void W;
