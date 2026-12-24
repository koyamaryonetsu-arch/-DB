// 第5部 第2章 第2幕「火の山」・第3幕「氷の山」: 魔物 8しゅ・ドロドン・モフ大王の 技の「小物」と 景色（書きかたは skfx-m12-props.js と おなじ。名前は m13〜）
// ・景色（BG）: よう岩の 山（m13yama）・主の 広間（m13hiro）・灯りの 坂（m13saka）・氷の 洞くつ（m13kori）・大王の 広間（m13mofu）… 戦いの 背景（c16bc-bg.js）と 同じ 絵
// ・★ やわらかい ＝ ひびの 形（m13hibi）・かたい ＝ 岩の 形（m13iwa）。色だけで 見分けさせない
import { mixHex, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import { C16BC_BG, drawC16bcBg, drawC16bcFloorBg } from './c16bc-bg.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const INK = '#2a1a30', COLD = '#2c4470';

export const PROPS_M13 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m13sumi: (g) => { shape(g, 'M-15 18Q-21 6 -18 -7Q-8 -17 4 -15Q17 -12 18 0Q19 12 13 19Z', '#3c344c', { ...O, hi: '#8a7ea4', lo: '#1c1628', line: '#100c1a', e: 3 }); shape(g, 'M0 -14Q-6 -20 1 -28Q8 -20 5 -14Z', '#ff9a40', { ...T, line: '#8a2c18' }); both((s) => { eye1(g, 4 + s * 6, 0, 2.4); cheek(g, 4 + s * 11, 6, 3.4); }); line(g, 'M1 8Q4 6 7 8', '#e8e0f4', 1.4); },
  m13tokage: (g) => { shape(g, 'M-28 12Q-20 0 -4 0Q10 -2 14 -10Q26 -12 27 -2Q22 6 14 8Q8 18 -8 16Q-20 18 -28 12Z', '#8a5a5c', { ...O, hi: '#d8a890', lo: '#4c2c3c', line: INK, e: 2.6 }); for (const [x, y, h] of [[-14, 1, 12], [-5, -1, 18], [4, -2, 13]]) shape(g, `M${x - 4} ${y}L${x - 1} ${y - h}L${x + 4} ${y - h + 5}L${x + 4} ${y}Z`, '#f0484c', { ...T, hi: '#ffc0a8', lo: '#a01c3c', line: '#5c1028' }); eye1(g, 20, -5, 2); cheek(g, 17, 1); },
  m13pon: (g) => { shape(g, 'E0 2 20 19', '#e8784c', { ...O, hi: '#ffd090', lo: '#983024', line: '#4c1c18', e: 3 }); fill(g, 'E-7 -7 7 4', '#ffe8b0', 0.85); both((s) => { shape(g, `E${s * 7} 0 5 5.6`, '#ffffff', { ...T, line: '#4c1c18' }); eye1(g, s * 7, 0, 2.2); }); fill(g, 'E0 11 3.4 4', '#5c1820'); both((s) => shape(g, `E${s * 12} 21 6 3.6`, '#c85034', { ...T, line: '#4c1c18' })); },
  m13ga: (g) => { both((s) => { shape(g, `M${s * 3} -2Q${s * 14} -24 ${s * 27} -14Q${s * 26} 2 ${s * 5} 5Z`, '#f8c890', { ...O, hi: '#fff4d8', lo: '#d87850', line: '#5c2430', e: 2 }); shape(g, `M${s * 4} 4Q${s * 18} 4 ${s * 17} 16Q${s * 8} 22 ${s * 2} 9Z`, '#f0a070', { ...T, line: '#5c2430' }); fill(g, `E${s * 17} -9 4 4`, '#e8503c'); line(g, `M${s * 2} -13Q${s * 7} -21 ${s * 11} -21`, '#5c2430', 1.6); }); shape(g, 'E0 3 5.6 13', '#fff0dc', { ...O, line: '#5c2430' }); both((s) => eye1(g, s * 2.6, -5, 1.5)); },
  m13kinoko: (g) => { shape(g, 'M-9 20Q-12 2 0 0Q12 2 9 20Q0 24 -9 20Z', '#fff4e4', { ...O, lo: '#c8b8c8', line: COLD }); shape(g, 'M-24 2Q-22 -16 0 -18Q22 -16 24 2Q0 10 -24 2Z', '#8cb4e4', { ...O, hi: '#d8ecff', lo: '#5078b8', line: COLD, e: 2.4 }); shape(g, 'M-20 -7Q-14 -25 1 -25Q17 -25 20 -7Q12 -2 6 -8Q0 -2 -7 -8Q-13 -2 -20 -7Z', '#ffffff', { ...O, lo: '#b8ccec', line: COLD }); both((s) => { eye1(g, s * 4, 11, 1.8); cheek(g, s * 7, 15, 2); }); },
  m13azarashi: (g) => { shape(g, 'M-28 4Q-32 -4 -24 -4Q-14 2 0 -2Q10 -14 20 -9Q30 -2 24 10Q10 20 -10 14Q-22 12 -28 4Z', '#c8d8ec', { ...O, hi: '#ffffff', lo: '#7c94bc', line: COLD, e: 2.8 }); shape(g, 'M2 11Q0 20 -8 21Q-9 14 -4 10Z', '#a8bcd8', { ...T, line: COLD }); both((s) => eye1(g, 17 + s * 5, -1, 2.2)); fill(g, 'E18 5 2.6 1.8', '#2c2438'); cheek(g, 10, 5, 2.6); for (const y of [5, 8]) line(g, `M23 ${y}L31 ${y + 1}`, COLD, 0.9); },
  m13tourou: (g) => { shape(g, 'M-17 -8L0 -22L17 -8Z', '#a8dcf8', { ...O, hi: '#ffffff', lo: '#5c94d0', line: COLD, e: 2 }); shape(g, 'M-13 -8L13 -8L11 14L-11 14Z', '#d8f2ff', { ...O, lo: '#80b4e4', line: COLD }); shape(g, 'M0 -6Q9 2 6 10Q0 14 -6 10Q-9 2 0 -6Z', '#4a94ff', { ...T, hi: '#d8f0ff', lo: '#2058c8', line: '#1c3c94' }); both((s) => eye1(g, s * 2.8, 5, 1.4)); shape(g, 'M-15 14L15 14L12 20L-12 20Z', '#8cc4ec', { ...T, line: COLD }); },
  m13fuku: (g) => { shape(g, 'M-19 14Q-24 -10 -12 -20Q0 -14 12 -20Q24 -10 19 14Q0 26 -19 14Z', '#eef4ff', { ...O, hi: '#ffffff', lo: '#94a8d4', line: COLD, e: 3 }); both((s) => { shape(g, `E${s * 8} -5 7.4 7`, '#ffffff', { ...T, line: COLD }); line(g, `M${s * 8 - 5} -5Q${s * 8} -1 ${s * 8 + 5} -5`, '#1c1a28', 1.8); }); shape(g, 'M-2.6 -1L2.6 -1L0 5Z', '#f4b43c', { ...T, line: '#5a3810' }); line(g, 'M-8 10Q-5 14 -2 10M2 10Q5 14 8 10M-3 16Q0 19 3 16', '#94a8d4', 1.6); },
  // ───── かたい・やわらかい（形で 見分ける）─────
  m13hibi: (g) => { shape(g, 'M-24 -3L-17 -14L-5 -19L8 -17L20 -10L24 2L18 14L6 19L-9 17L-19 11Z', '#e8402c', { ...O, hi: '#ffb070', lo: '#a01c24', line: '#4c0c18', e: 3 }); for (const [w, c] of [[5, '#5c0c18'], [2.4, '#ffe890']]) line(g, 'M-20 -4L-9 -7L-3 1L7 -5L20 -2M-3 1L-6 13L-1 18M7 -5L5 -17M7 -5L12 8L17 11', c, w); },
  m13iwa: (g) => { shape(g, 'M-21 15L-23 -2L-12 -17L5 -20L19 -11L23 6L15 17Z', '#4c4658', { ...O, hi: '#a49cb4', lo: '#241e30', line: '#100c1a', e: 3 }); line(g, 'M-12 -17L-5 -4L-21 3M-5 -4L10 1L19 -11M10 1L7 17', '#1c1628', 1.6); line(g, 'M-14 -13L3 -17', '#c8c0d8', 2, 0.8); },
  m13kake: (g) => { shape(g, 'M-13 12L-16 -3L-3 -15L13 -9L15 8L3 15Z', '#f0583c', { ...O, hi: '#ffd090', lo: '#a42430', line: '#4c0c18', e: 2.6 }); line(g, 'M-3 -15L1 -1L15 8M1 -1L-13 12', '#ffe890', 2); },
  m13yukidama: (g) => { shape(g, 'E0 0 17 16', '#ffffff', { ...O, lo: '#a8c0e8', line: COLD, e: 3 }); fill(g, 'E-6 -6 5 3.4', '#ffffff'); line(g, 'M3 9Q9 7 10 1', '#b8d0f0', 2); },
  // ぴったり くっつく しるし（ハートの 中に 2人）
  m13pita: (g) => { shape(g, 'M0 22Q-26 4 -21 -11Q-13 -23 0 -10Q13 -23 21 -11Q26 4 0 22Z', '#ff8aa8', { ...O, hi: '#ffe0e8', lo: '#d04878', line: '#6c1c3c', e: 3 }); both((s) => { shape(g, `E${s * 5.4} -3 5 5`, '#fff0dc', { ...T, line: '#6c1c3c' }); fill(g, `M${s * 5.4 - 5} 10Q${s * 5.4} -1 ${s * 5.4 + 5} 10Z`, s > 0 ? '#5a94e0' : '#e8a03c'); }); },
  // ───── 技の 小物 ─────
  m13suisho: (g) => { for (const [x, h, w] of [[-11, 24, 6], [10, 27, 6], [0, 42, 8]]) shape(g, `M${x - w} 20L${x - w * 0.8} ${20 - h * 0.7}L${x} ${20 - h}L${x + w * 0.8} ${20 - h * 0.7}L${x + w} 20Z`, '#f0484c', { ...O, hi: '#ffd0b0', lo: '#981c40', line: '#4c0c24', e: 2.6 }); line(g, 'M-3 -12L-3 14', '#ffe8d8', 2, 0.85); },
  m13akari: (g) => { shape(g, 'M-10 18L-13 -6L0 -18L13 -6L10 18Z', '#ff8a58', { ...O, hi: '#fff0c0', lo: '#d0402c', line: '#5c1820', e: 2.6 }); fill(g, 'E0 4 7 9', '#fff6cc', 0.95); },
  m13kasa: (g) => { line(g, 'M0 -4L0 22', COLD, 5); line(g, 'M0 -4L0 22', '#fff4e4', 3); shape(g, 'M-26 0Q-22 -20 0 -21Q22 -20 26 0Q13 5 0 0Q-13 5 -26 0Z', '#8cb4e4', { ...O, hi: '#e0f0ff', lo: '#5078b8', line: COLD, e: 2.8 }); for (const [x, y, r] of [[-12, -8, 3.4], [2, -13, 4], [14, -7, 3]]) fill(g, `E${x} ${y} ${r} ${r * 0.8}`, '#ffffff'); },
  m13yuki: (g) => { shape(g, 'M-25 12Q-28 -2 -14 -5Q-10 -18 3 -15Q16 -18 18 -4Q28 0 24 12Q0 20 -25 12Z', '#ffffff', { ...O, lo: '#a8c0e8', line: COLD, e: 3 }); line(g, 'M-14 8Q-8 11 -2 8M6 3Q11 5 16 2', '#b8d0f0', 2); },
  m13ke: (g) => { shape(g, 'M-22 14Q-26 -10 -14 -20Q-13 -8 -7 -6Q-7 -20 2 -25Q3 -10 9 -7Q12 -17 20 -20Q26 -4 20 14Q0 22 -22 14Z', '#f0d8b0', { ...O, hi: '#fff8e4', lo: '#c0946a', line: '#7c5a48', e: 3 }); line(g, 'M-12 12Q-14 0 -11 -8M1 14Q0 0 2 -12M13 12Q15 2 15 -8', '#cfa878', 1.8); },
  m13hashira: (g) => { shape(g, 'M-9 24L-7 -20L7 -20L9 24Z', '#a8d4f4', { ...O, hi: '#ffffff', lo: '#5c8cc8', line: COLD, e: 2.6 }); shape(g, 'M-12 -19L12 -19L10 -26L-10 -26Z', '#d8f0ff', { ...T, line: COLD }); shape(g, 'M-13 25L13 25L10 19L-10 19Z', '#d8f0ff', { ...T, line: COLD }); line(g, 'M-3 -14L-4 14', '#ffffff', 2, 0.9); },
  m13ashi: (g) => { shape(g, 'M-16 18Q-20 0 -9 -12Q2 -20 12 -11Q20 2 16 18Q0 24 -16 18Z', '#4c4658', { ...O, hi: '#a49cb4', lo: '#241e30', line: '#100c1a', e: 3 }); for (const x of [-10, 0, 10]) shape(g, `E${x} 18 4 4.6`, '#e8e0d0', { ...T, line: '#100c1a' }); },
  // 人の うしろすがた（c … ふくの 色）
  m13hito: (g, c = '#5a94e0') => { shape(g, 'M-13 24Q-15 4 -7 0Q0 -2 7 0Q15 4 13 24Z', c, { ...O, line: INK, e: 2 }); shape(g, 'E0 -11 10 10', '#7a5038', { ...O, hi: '#b88860', lo: '#4c2c20', line: INK, e: 2 }); line(g, 'M-7 -1Q0 3 7 -1', '#ffe0a0', 3); },
};
Object.assign(PROPS, PROPS_M13);

const scene = (k) => (g) => { const d = C16BC_BG[k]; drawC16bcBg(g, d, 84); drawC16bcFloorBg(g, d, 84); };
Object.assign(BG, { m13yama: scene('c16b_volcano'), m13hiro: scene('c16b_hall'), m13saka: scene('c16c_slope'), m13kori: scene('c16c_icecave'), m13mofu: scene('c16c_hall') });
