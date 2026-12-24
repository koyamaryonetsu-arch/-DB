// 第5部 第1章 第1幕「大きな足跡」: 魔物 8しゅ・大ガニ・ヤドロックの 技の「小物」と 景色（書きかたは skfx-m6-props.js と おなじ。名前は m8〜）
// ・景色（BG）: はじまりの 海岸（m8hama）・草の 海の 入口（m8kusa）・貝がらの どうくつ（m8kai。うずまきの かべ・ホタテ貝）
// ・魔物の 姿（m8tata・m8kame・m8yoko・m8ishi・m8kobu・m8batta・m8maki・m8lamp・m8kani・m8kaniao・m8yado）は 姿の 絵（MON_FINE）が ない・まだの 時の 主役
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, starD, skyFill, ground } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG, glow } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1430', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const stalk = (g, x, y, c) => { line(g, `M${x} ${y}L${x} ${y - 7}`, c, 2); fill(g, `E${x} ${y - 9.4} 3.2 3.8`, '#ffffff'); fill(g, `E${x + 0.7} ${y - 9} 1.8 2.5`, '#1c1a28'); fill(g, `E${x} ${y - 10.2} 0.7 0.8`, '#ffffff'); };
const RED = { ...O, hi: '#ff9a7a', lo: '#8a1a14', line: '#5a0c0a' }, BLU = { ...O, hi: '#a8d4ff', lo: '#1c4a94', line: '#0e2654' };

// 大きな はさみ（上むき。根もとが 下）
const claw = (g, c, o) => {
  shape(g, 'M-6 24Q-12 18 -8 12L4 12Q9 18 4 24Z', c, { ...o, e: 1.6 });
  shape(g, 'M-7 13Q-23 5 -21 -10Q-18 -22 -5 -25Q-9 -14 -6 -6Q-3 0 2 2Q4 10 -7 13Z', c, { ...o, e: 2.8 });
  shape(g, 'M0 13Q-1 4 5 0Q12 -5 11 -17Q22 -9 19 3Q15 14 4 15Z', c, { ...o, e: 2 });
  for (const [x, y] of [[-6.6, -14], [-6.8, -8], [-4.4, -2.4], [9.8, -9.4], [7.4, -3.8]]) fill(g, `E${x} ${y} 1.8 1.8`, '#fff4dc');
  fill(g, 'M-17 -9Q-15 -18 -9 -21Q-13 -13 -13 -4Q-17 -3 -17 -9Z', '#ffffff', 0.32);
};
// カニ（右の はさみが 大きい。flip で 左右反対）
const crab = (g, c, o, flip) => at(g, 0, 0, 1, () => {
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(g, `M${s * 9} ${9 + i * 1.6}Q${s * (17 + i)} ${8 + i * 4} ${s * (18 - i * 2.6)} ${17 + i * 2.6}`, o.line, 3.4), line(g, `M${s * 9} ${9 + i * 1.6}Q${s * (17 + i)} ${8 + i * 4} ${s * (18 - i * 2.6)} ${17 + i * 2.6}`, c, 2.2);
  line(g, 'M11 4Q18 3 18 -2', c, 3.6); line(g, 'M-11 4Q-17 4 -17 1', c, 3);
  at(g, 18.4, -9, 0.52, () => claw(g, c, o), 0.36); at(g, -18, -3, 0.3, () => claw(g, c, o), -0.4, -1);
  shape(g, 'M-15 5Q-15 -7 0 -8Q15 -7 15 5Q12 15 0 15Q-12 15 -15 5Z', c, { ...o, e: 2.4 }); fill(g, 'E-6 -3 4.6 2', '#ffffff', 0.35);
  for (const [x, y] of [[-9, 3], [9, 1], [7, -4]]) fill(g, `E${x} ${y} 1.3 1`, o.hi, 0.9); stalk(g, -4.4, -6, c); stalk(g, 4.4, -6, c); line(g, 'M-4 8Q0 11 4 8', o.line, 1.3);
}, 0, flip ? -1 : 1);
// 大きな 巻き貝（ヤドロックの 家。入口は 右下）
const shell = (g, c, o, band) => {
  shape(g, 'M-23 13Q-24 -4 -10 -15Q-2 -21 5 -25Q9 -18 15 -13Q24 -4 23 13Q12 21 0 21Q-13 21 -23 13Z', c, { ...o, e: 3.4 });
  for (const d of ['M-14 -11Q0 -4 15 -13', 'M-22 0Q0 9 22 -2', 'M-23 9Q-4 18 6 15']) line(g, d, band, 1.7); shape(g, 'E13 11 8.4 8', '#3a2432', { ...T, hi: '#6a4a60', lo: '#1a0e18', line: o.line });
};

export const PROPS_M8 = {
  // ───── ふつうの 魔物（右むき）─────
  m8tata: (g) => { // タタタリュウ
    shape(g, 'M-6 3Q-18 2 -28 -5Q-16 -8 -4 -5Z', '#4ab884', { ...O, hi: '#c0f4d4', lo: '#1e6a50', line: '#0e3a2c' }); for (const [a, b] of [[-3, -8], [4, 10]]) { line(g, `M${a} 7L${(a + b) / 2 - 2} 14L${b} 21L${b + 5} 21`, '#0e3a2c', 4); line(g, `M${a} 7L${(a + b) / 2 - 2} 14L${b} 21L${b + 5} 21`, '#4ab884', 2.6); } shape(g, 'M-9 6Q-10 -5 2 -6Q12 -5 10 4Q7 11 -1 11Q-7 11 -9 6Z', '#4ab884', { ...O, hi: '#c0f4d4', lo: '#1e6a50', line: '#0e3a2c', e: 2 }); shape(g, 'M4 -2Q5 -13 12 -17Q24 -18 25 -11Q20 -6 13 -6Q12 0 9 3Z', '#4ab884', { ...O, hi: '#c0f4d4', lo: '#1e6a50', line: '#0e3a2c' }); for (const [x, y] of [[9, -17], [4, -11], [2, -5]]) shape(g, `M${x} ${y}L${x - 7} ${y - 6}L${x - 3} ${y + 3}Z`, '#ff9a4a', T); eye1(g, 16, -13, 2); line(g, 'M17 -8L24 -10', '#0e3a2c', 1); line(g, 'M8 4L13 7L12 10', '#4ab884', 2);
  },
  m8kame: (g) => { // カイガメリュウ
    for (const x of [-13, 6]) shape(g, `R${x} 9 8 12 3`, '#6aaa84', { ...O, line: '#1c4434' }); shape(g, 'M-22 10Q-22 2 0 2Q16 2 17 8Q14 15 -4 15Q-18 15 -22 10Z', '#6aaa84', { ...O, hi: '#c8f0d4', lo: '#2e6a50', line: '#1c4434' }); shape(g, 'M13 6Q14 -4 22 -4Q28 -1 26 4Q22 9 14 11Z', '#6aaa84', { ...O, hi: '#c8f0d4', line: '#1c4434' }); eye1(g, 22, 0, 1.6); shape(g, 'M-23 6Q-24 -16 -4 -19Q15 -17 16 6Q-4 12 -23 6Z', '#f0b8c4', { ...O, hi: '#fff0f0', lo: '#a85a78', line: '#5a2438', e: 3 }); for (const x of [-17, -10, -3, 4, 11]) line(g, `M-3 9Q${x * 0.9 - 1} -4 ${x} ${-15 + Math.abs(x + 3) * 0.6}`, '#c87a94', 1.2);
  },
  m8yoko: (g) => { // ヨコドリュウ
    both((s) => shape(g, `M${s * 3} 0Q${s * 12} -18 ${s * 26} -14Q${s * 22} -4 ${s * 18} 2Q${s * 13} -3 ${s * 10} 4Q${s * 6} 1 ${s * 3} 6Z`, '#f4b88a', { ...O, hi: '#fff0dc', lo: '#b8604a', line: '#5a2420', e: 2 })); shape(g, 'M-5 2Q-4 -8 3 -8Q9 -4 7 6Q4 14 0 14Q-5 10 -5 2Z', '#f08a94', { ...O, hi: '#ffd4d4', lo: '#a84050', line: '#5a2420' }); shape(g, 'M1 -6Q2 -16 9 -16Q15 -15 14 -9L25 -5L12 -3Q5 -1 1 -6Z', '#f08a94', { ...O, line: '#5a2420' }); shape(g, 'M12 -10L26 -5L12 -3Z', '#ffc84a', T); shape(g, 'M4 -14L-9 -20L2 -9Z', '#f8a89c', T); eye1(g, 9, -11, 1.8); line(g, 'M-2 13L-4 20M3 13L4 20', '#c8783a', 1.8);
  },
  m8ishi: (g) => { // ゴッツンリュウ
    shape(g, 'M-6 8Q-18 10 -27 4Q-18 18 -3 16Z', '#d8a060', { ...O, line: '#4a2c14' }); for (const x of [-6, 5]) shape(g, `R${x} 10 8 12 3`, '#c88c4c', { ...O, line: '#4a2c14' }); shape(g, 'M-10 12Q-12 -4 1 -6Q13 -4 13 10Q9 18 0 18Q-8 18 -10 12Z', '#e0ac6c', { ...O, hi: '#fff0cc', lo: '#9a6430', line: '#4a2c14', e: 2.2 }); shape(g, 'M-7 -5Q-6 -13 4 -13Q21 -14 21 -6Q17 1 4 1Q-5 1 -7 -5Z', '#e0ac6c', { ...O, hi: '#fff0cc', line: '#4a2c14' }); shape(g, 'M-9 -8Q-9 -25 5 -25Q19 -24 18 -9Q4 -13 -9 -8Z', '#c8c4d0', { ...O, hi: '#ffffff', lo: '#7a7690', line: '#36323e', e: 3 }); for (let i = 0; i < 6; i++) fill(g, `E${-8 + i * 5} ${-8.4 - sin(i / 5 * PI) * 2} 2 1.8`, '#e8e4ec'); eye1(g, 11, -6, 2.2); line(g, 'M12 -1L19 -3', '#4a2c14', 1);
  },
  m8kobu: (g) => { // コブンブン
    line(g, 'M-12 6Q-20 4 -21 -5', '#24305a', 6); line(g, 'M-12 6Q-20 4 -21 -5', '#7a94d0', 4.2); for (const [x, y] of [[-24, -9], [-18, -9], [-21, -13]]) shape(g, `E${x + 2} ${y} 4.6 4.4`, '#f0b870', { ...T, hi: '#fff0d0', line: '#5a3414' }); for (const x of [-12, -3, 6]) shape(g, `R${x} 9 6.6 11 2.4`, '#7a94d0', { ...O, line: '#24305a' }); shape(g, 'M-16 9Q-15 -7 0 -8Q14 -7 16 7Q10 13 -2 13Q-12 13 -16 9Z', '#8aa4e0', { ...O, hi: '#dce8ff', lo: '#3e5494', line: '#24305a', e: 2.4 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) shape(g, `E${-10 + i * 5 + r * 2} ${-6 + r * 5 + Math.abs(i - 2) * 1.2} 3 2.8`, '#f0b870', { ...T, hi: '#fff0d0', line: '#5a3414' }); shape(g, 'M12 4Q13 -4 20 -4Q27 -2 25 5Q19 10 13 8Z', '#8aa4e0', { ...O, hi: '#dce8ff', line: '#24305a' }); eye1(g, 20, 0, 1.8);
  },
  m8batta: (g) => { // ウマバッタ
    line(g, 'M14 -12Q18 -24 26 -22', '#3a6a24', 1.6); line(g, 'M-4 6L-14 -13L-20 20', '#24481a', 5); line(g, 'M-4 6L-14 -13L-20 20', '#8ad04a', 3.2); for (const x of [2, 9]) line(g, `M${x} 6L${x + 3} 14L${x + 2} 21`, '#6ab03a', 2.4); shape(g, 'M-24 4Q-12 -7 6 -6Q14 -4 13 4Q6 11 -8 9Q-18 8 -24 4Z', '#8ad04a', { ...O, hi: '#e4ffb0', lo: '#3e7a28', line: '#24481a', e: 2.2 }); shape(g, 'M-22 1Q-8 -8 6 -3Q-4 4 -22 1Z', '#c8f08a', T); shape(g, 'M7 3Q4 -14 14 -16Q24 -14 23 -4Q19 4 7 3Z', '#8ad04a', { ...O, hi: '#e4ffb0', lo: '#3e7a28', line: '#24481a', e: 2 }); eye1(g, 16, -9, 2.8); line(g, 'M17 -1Q20 0 22 -2', '#24481a', 1.1);
  },
  m8maki: (g) => { // マキマイマイ
    shape(g, 'M-24 19Q-12 8 6 10Q10 -4 16 -7Q24 -6 23 4Q22 18 10 20L-22 21Z', '#c0a4e0', { ...O, hi: '#f0e4ff', lo: '#7450a0', line: '#38204e' }); for (const x of [14, 21]) { line(g, `M${x} -5L${x + 1} -14`, '#c0a4e0', 2.2); fill(g, `E${x + 1} -15.6 2.8 2.8`, '#ffffff'); fill(g, `E${x + 1.6} -15.4 1.5 1.8`, '#1c1a28'); } shape(g, 'E-5 -1 17 16.6', '#ffe08a', { ...O, hi: '#ffffff', lo: '#c08a3a', line: '#5a3a14', e: 3 }); line(g, 'M-5 -1Q-1 -5 2 -1Q3 6 -5 7Q-15 6 -14 -3Q-11 -13 -2 -12Q10 -9 9 1', '#7ac8e8', 3); line(g, 'M17 6Q19 7 21 5', '#38204e', 1);
  },
  m8lamp: (g) => { // フワランプ
    glow(g, 0, -4, 24, '#ffe8a0', 0.8); for (let i = 0; i < 5; i++) { const x = -10 + i * 5; line(g, `M${x} 6Q${x + (i % 2 ? 4 : -4)} 14 ${x} 24`, i % 2 ? '#ffb0d0' : '#8ab0f0', 2.4); } shape(g, 'M-15 6Q-17 -20 0 -22Q17 -20 15 6Q8 2 5 7Q0 3 -5 7Q-9 2 -15 6Z', '#a8c0f4', { ...O, hi: '#ffffff', lo: '#4a68b0', line: '#24305a', e: 3 }); fill(g, 'M-10 1Q-10 -10 0 -10Q10 -10 10 1Q5 -2 0 1Q-5 -2 -10 1Z', '#fff0a8', 0.95); both((s) => eye1(g, s * 4.4, -5, 1.7)); line(g, 'M-2 -1Q0 0.6 2 -1', '#24305a', 1); for (const [x, y] of [[-6, -15], [4, -17], [9, -11]]) fill(g, `E${x} ${y} 1.6 1.4`, '#ffffff', 0.8);
  },
  // ───── 大ガニ・ヤドロック ─────
  m8kani: (g) => crab(g, '#e0402c', RED, false),
  m8kaniao: (g) => crab(g, '#3a7ad0', BLU, true),
  m8hasami: (g) => claw(g, '#d8382a', RED),
  m8hasamiao: (g) => claw(g, '#3a7ad0', BLU),
  m8ishigai: (g) => { // 石の貝
    shell(g, '#a89c84', { ...O, hi: '#e8e0cc', lo: '#5a5240', line: '#2e2a20' }, '#4e4636'); for (const [x, y, r] of [[-10, -6, 2.4], [3, -14, 2], [-15, 6, 2], [6, -4, 1.8]]) fill(g, `E${x} ${y} ${r} ${r * 0.8}`, '#6e6450', 0.8); line(g, 'M-9 -12L-5 -8L-8 -4M-5 -8L-1 -8', '#4e4636', 1);
  },
  m8kagamigai: (g) => { // 鏡の貝
    shell(g, '#7aaaf0', { ...O, hi: '#f4faff', lo: '#2a58b0', line: '#142c64' }, '#1e3c84'); fill(g, 'M-17 6Q-17 -6 -8 -13L-4 -11Q-11 -2 -11 8Z', '#ffffff', 0.6); fill(g, 'M7 -19Q14 -13 18 -7L15 -6Q10 -11 6 -15Z', '#ffc8ea', 0.7); for (const [x, y, r] of [[-3, 2, 4.4], [9, -6, 3.6]]) fill(g, starD(x, y, r, 4, 0.2), '#ffffff');
  },
  m8yado: (g) => { // はだかの ヤドロック（しっぽを まるめて はずかしそう）
    shape(g, 'M-6 2Q-21 -2 -20 -13Q-13 -17 -11 -9Q-6 -4 2 0Z', '#ffd8b8', { ...O, hi: '#ffffff', lo: '#c88a68', line: '#5a2c18' }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) line(g, `M${s * 8} ${10 + i * 2}Q${s * (15 + i)} ${10 + i * 5} ${s * (15 - i * 3)} ${20 + i * 2}`, '#e8743a', 2.8); line(g, 'M10 6Q19 7 19 2M-10 7Q-17 10 -19 6', '#e8743a', 3.4); at(g, 20, -4, 0.4, () => claw(g, '#f08040', { ...O, hi: '#ffd0a0', lo: '#a03c14', line: '#5a1c08' }), 0.3); at(g, -20, 1, 0.3, () => claw(g, '#f08040', { ...O, hi: '#ffd0a0', lo: '#a03c14', line: '#5a1c08' }), -0.5, -1); shape(g, 'M-12 8Q-12 -4 0 -5Q12 -4 12 8Q9 17 0 17Q-9 17 -12 8Z', '#f08040', { ...O, hi: '#ffd0a0', lo: '#a03c14', line: '#5a1c08', e: 2.2 }); stalk(g, -4, -3, '#f08040'); stalk(g, 4, -3, '#f08040'); both((s) => fill(g, `E${s * 8} 7 2 1.2`, '#ff9aa8', 0.9)); line(g, 'M-3.4 10Q0 7.6 3.4 10', '#5a1c08', 1.4);
  },
  // ───── 技の 小物 ─────
  m8nimai: (g) => { shape(g, 'M0 17Q-24 12 -22 -6Q-14 -20 0 -20Q14 -20 22 -6Q24 12 0 17Z', '#f0b8c4', { ...O, hi: '#fff4f0', lo: '#a85a78', line: '#5a2438', e: 3 }); for (const x of [-16, -8, 0, 8, 16]) line(g, `M0 15Q${x * 0.8} 0 ${x} ${-17 + Math.abs(x) * 0.5}`, '#c87a94', 1.4); shape(g, 'R-6 14 12 6 2', '#ffd8a0', T); },
  m8awa: (g) => { fill(g, 'E0 0 17 17', '#bfeaff', 0.35); line(g, 'E0 0 17 17', '#ffffff', 2.2); fill(g, 'E-6 -7 4.6 3.4', '#ffffff', 0.9); fill(g, 'E7 8 2.4 1.8', '#ffffff', 0.6); },
  m8gen: (g) => { // げんこつの ような はさみ（とじた 形。下むきに 落ちる）
    shape(g, 'M-15 -4Q-16 -20 0 -22Q16 -20 15 -4Q15 14 0 19Q-15 14 -15 -4Z', '#f08040', { ...O, hi: '#ffd8b0', lo: '#a03c14', line: '#5a1c08', e: 3.2 }); line(g, 'M1 19Q-2 8 3 -2', '#5a1c08', 1.8); for (const [x, y] of [[0, 13], [0, 7], [2, 2]]) fill(g, `E${x} ${y} 1.6 1.6`, '#fff4dc'); fill(g, 'E-7 -11 4 5', '#ffffff', 0.4); shape(g, 'M-8 -20Q0 -27 8 -20L6 -14L-6 -14Z', '#ffd8b8', T);
  },
  m8bento: (g) => { shape(g, 'R-15 -8 30 19 4', '#d83a3a', { ...O, hi: '#ff9a8a', lo: '#7a1a1a', line: '#3a0c0c', e: 2 }); fill(g, 'R-12 -5 11 13 2', '#fffaf0'); fill(g, 'E-6.5 1.5 2.4 2.4', '#d83a3a'); fill(g, 'R1 -5 11 13 2', '#8ad058'); fill(g, 'E5 0 3 2.4', '#ffd84a'); fill(g, 'E9 4 2.6 2', '#ff9a4a'); },
};
// 紙（±25）から はみ出さない ように ちぢめる
const FIT = { m8tata: 0.86, m8kame: 0.88, m8yoko: 0.92, m8ishi: 0.88, m8kobu: 0.88, m8batta: 0.88, m8maki: 0.92, m8lamp: 0.94, m8kani: 0.86, m8kaniao: 0.86, m8yado: 0.88, m8hasami: 0.94, m8hasamiao: 0.94, m8ishigai: 0.96, m8kagamigai: 0.96, m8gen: 0.94 };
for (const [k, v] of Object.entries(PROPS_M8)) { if (PROPS[k]) throw new Error(`m8 prop ${k}`); PROPS[k] = FIT[k] ? (g, c) => { g.save(); g.scale(FIT[k], FIT[k]); v(g, c); g.restore(); } : v; }

const cloud = (g, x, y, s, c = '#ffffff', a = 0.85) => { for (const [dx, dy, r] of [[-14, 2, 8], [-4, -3, 11], [8, -1, 10], [17, 3, 7]]) fill(g, `E${x + dx * s} ${y + dy * s} ${r * s} ${r * s * 0.62}`, c, a); };
const longneck = (g, x, y, s, c) => at(g, x, y, s, () => { fill(g, 'M-24 6Q-34 8 -44 2Q-32 0 -22 -4Q-10 -13 8 -7Q15 -10 17 -24Q19 -31 27 -29Q29 -25 22 -24Q22 -8 14 0Q10 6 9 14L4 14L3 5L-14 6L-15 14L-20 14L-20 5Z', c); });
const palm = (g, x, y, s) => { line(g, `M${x} ${y}Q${x + 6 * s} ${y - 30 * s} ${x + 2 * s} ${y - 56 * s}`, '#b07a48', 5 * s); for (let i = 0; i < 7; i++) { const a = -PI + i / 6 * PI, ex = x + 2 * s + cos(a) * 32 * s, ey = y - 54 * s + sin(a) * 15 * s + 8 * s; line(g, `M${x + 2 * s} ${y - 57 * s}Q${x + 2 * s + cos(a) * 20 * s} ${y - 62 * s + sin(a) * 18 * s} ${ex} ${ey}`, i % 2 ? '#3a9a5a' : '#2a7a4c', 5 * s); } };
// ───────────── 景色 ─────────────
Object.assign(BG, {
  // はじまりの 海岸: 青い 海・ヤシ・遠くの 首長・足跡の 水たまり
  m8hama: (g) => {
    skyFill(g, [[0, '#48b0ec'], [0.7, '#a8e0f8'], [1, '#e8f8ff']]); fill(g, 'E40 22 9 9', '#fffbe0'); cloud(g, 112, 26, 1.3); cloud(g, 186, 44, 0.9); fill(g, 'M-6 84Q60 66 130 80Q190 60 264 78L264 92L-6 92Z', '#8cc4d8'); longneck(g, 84, 74, 0.62, '#6aa8c0'); fill(g, 'M-6 84L264 84L264 98L-6 98Z', '#2a94cc'); fill(g, 'M-6 96Q40 92 84 97Q140 102 190 96Q230 93 264 98L264 106L-6 106Z', '#7ae0dc'); palm(g, 14, 108, 1); palm(g, 246, 108, 1.05);
    ground(g, 103, '#f8e8c0', '#d8b880'); line(g, 'M-6 105Q50 101 100 106Q160 110 264 104', '#ffffff', 2.4); for (let i = 0; i < 12; i++) line(g, `M${hash(i * 3) * 250} ${114 + hash(i * 7) * 30}l${8 + hash(i) * 10} 0`, '#e0c890', 1.2); shape(g, 'M196 122Q204 116 210 121L216 116L218 124Q226 128 216 133Q202 136 194 130Z', '#4ab0c8', { ...T, hi: '#c8f8ff', lo: '#2a7a94', line: '#c8a468' });
  },
  // 草の 海の 入口: 高い 草・ふみ分け道・歩く 首長
  m8kusa: (g) => {
    skyFill(g, [[0, '#4ab0ec'], [0.7, '#b4e4f4'], [1, '#eaf8dc']]); cloud(g, 70, 20, 1.2); cloud(g, 200, 28, 1); fill(g, 'M-6 92Q60 62 128 76Q200 58 264 78L264 100L-6 100Z', '#9cd0b0'); longneck(g, 152, 74, 1.1, '#5ca694'); longneck(g, 58, 82, 0.5, '#7cbaa4'); for (const x of [22, 236]) { line(g, `M${x} 104L${x + 2} 40`, '#7a4a78', 3); shape(g, `M${x - 22} 42Q${x} 24 ${x + 24} 42Q${x} 46 ${x - 22} 42Z`, '#4a9a5c', T); }
    ground(g, 98, '#7cc85a', '#3a8a3c'); fill(g, 'M112 98L146 98L186 152L66 152Z', '#e8cc90'); for (let k = 0; k < 2; k++) for (let i = 0; i < 40; i++) { const x = hash(i * 3 + k) * 268 - 6, d = Math.abs(x - 128); if (d < 36 + k * 26) continue; line(g, `M${x} ${102 + k * 22}Q${x + 1} ${90 + k * 20} ${x + 5} ${78 + k * 22 + hash(i) * 8}`, k ? '#2e7a3c' : '#5ab048', 2); }
  },
  // 貝がらの どうくつ: もも色の うずまきの かべ・上から 光・ホタテ貝
  m8kai: (g) => {
    skyFill(g, [[0, '#b87a9c'], [0.6, '#d090b0'], [1, '#e0a8c0']]); for (let i = 6; i > 0; i--) { fill(g, `E128 46 ${i * 27} ${i * 17}`, i % 2 ? '#d294b4' : '#c888aa', 0.55); line(g, `E128 46 ${i * 27} ${i * 17}`, '#f4d4e2', 1.2, 0.75); } line(g, 'M128 46Q138 38 146 46Q148 60 128 62Q104 60 104 44Q110 26 134 26Q168 30 166 50Q158 76 122 78', '#fbe6ee', 1.4, 0.8); glow(g, 128, 40, 38, '#d8fbff', 0.9); glow(g, 128, 40, 20, '#ffffff', 0.8);
    ground(g, 100, '#c48aa8', '#8a5a80'); fill(g, 'M-6 100L264 100L264 114L-6 114Z', '#e8c4cc', 0.7); for (let i = 0; i < 6; i++) line(g, `M-6 ${106 + i * 8}Q128 ${98 + i * 10} 264 ${106 + i * 8}`, '#e8bccc', 1.1, 0.6); for (const x of [26, 232]) { shape(g, `M${x} 128Q${x - 13} 122 ${x - 9} 113Q${x} 106 ${x + 9} 113Q${x + 13} 122 ${x} 128Z`, '#f4e8dc', { ...T, hi: '#ffffff', lo: '#b89aa0', line: '#7a5a68' }); for (const d of [-6, -2, 2, 6]) line(g, `M${x} 126L${x + d} 112`, '#b89aa0', 0.8); }
  },
});
