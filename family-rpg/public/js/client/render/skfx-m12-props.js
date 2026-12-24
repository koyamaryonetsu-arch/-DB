// 第5部 第2章 第1幕「熱いおとなり、寒いおとなり」: 魔物 6しゅ・ノボセの 技の「小物」と 景色（書きかたは skfx-m11-props.js と おなじ。名前は m12〜）
// ・景色（BG）: 湯けむりの 谷（m12tani。左が 夏・右が 冬）・湯気の 洞くつ（m12ana）
// ・魔物の 姿（m12ishi・m12tsura・m12han・m12tori・m12yuge・m12kaeru・m12ryu）は 姿の 絵（MON_FINE）が 使えない 時の 主役
// ・★ 熱い ＝ ほのおの 形（m12hono）・冷たい ＝ 雪の 結晶の 形（m12yuki）。色だけで 見分けさせない
import { W, H, TAU, sin, cos, hash, mixHex, shape as shape0, fill, line, skyFill, ground, glow } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const WOOD = { ...O, hi: '#f4d49c', lo: '#a86c34', line: '#4a2c14', e: 2.2 };

export const PROPS_M12 = {
  // ───── ふつうの 魔物（右むき）─────
  m12ishi: (g) => { // ヤケイシ
    shape(g, 'E-2 0 20 17', '#e8683c', { ...O, hi: '#ffc070', lo: '#a03424', line: '#4c1c18', e: 3 }); fill(g, 'E-8 -7 7 4', '#ffe0a0', 0.8); both((s) => eye1(g, 4 + s * 5, -1, 2.1)); cheek(g, -6, 5); cheek(g, 14, 5); line(g, 'M1 5Q4 8 7 5', '#4c1c18', 1.4); shape(g, 'E-19 13 6 5', '#f08850', { ...T, line: '#4c1c18' }); shape(g, 'E18 14 5 4', '#f08850', { ...T, line: '#4c1c18' });
  },
  m12tsura: (g) => { // ツララン（さかさま）
    shape(g, 'M-13 -17Q0 -22 13 -17Q12 0 0 22Q-12 0 -13 -17Z', '#9ad8f8', { ...O, hi: '#ffffff', lo: '#4c8ccc', line: '#1e386c', e: 3 }); line(g, 'M-6 -13L-3 4', '#ffffff', 2, 0.9); both((s) => eye1(g, s * 4.4, -6, 2)); line(g, 'M-2 -1Q0 -3 2 -1', '#1e386c', 1.3); shape(g, 'M-18 -18Q0 -26 18 -18Q12 -12 0 -13Q-12 -12 -18 -18Z', '#f4fbff', { ...T, line: '#48588e' });
  },
  m12han: (g) => { // ハンブンコ
    shape(g, 'M-14 12Q-26 6 -22 -10Q-14 -16 -10 -4Z', '#d8e8fb', { ...O, line: '#48588e' }); shape(g, 'M-14 16Q-16 0 0 -2Q14 0 14 16Z', '#ea7a32', { ...O, line: '#5c2820', e: 2 }); shape(g, 'M-14 16Q-16 0 0 -2L0 16Z', '#eef6ff', { ...T, line: '#48588e' }); shape(g, 'E4 -9 12 10', '#fa9a48', { ...O, line: '#5c2820' }); shape(g, 'M4 -19Q-8 -18 -8 -9Q-8 0 4 1Z', '#f2f9ff', { ...T, line: '#48588e' }); shape(g, 'M-6 -14L-7 -25L1 -18Z', '#d8e8fb', { ...T, line: '#48588e' }); shape(g, 'M8 -18L15 -25L14 -13Z', '#ea7a32', { ...T, line: '#5c2820' }); eye1(g, 1, -9); eye1(g, 10, -9); fill(g, 'E7 -5 1.6 1.2', '#3a2430');
  },
  m12tori: (g) => { // ユザメドリ
    shape(g, 'M-20 4Q-24 -8 -8 -6Q14 -8 16 6Q10 18 -6 16Q-18 14 -20 4Z', '#f6f8ff', { ...O, hi: '#ffffff', lo: '#a8b4d8', line: '#4a5080', e: 2.4 }); line(g, 'M-12 2Q-6 6 0 2M-10 8Q-4 12 2 8', '#a8b4d8', 1.6); shape(g, 'E13 -8 8 8', '#ffffff', { ...O, line: '#4a5080' }); shape(g, 'M20 -9L27 -6L20 -4Z', '#f4b43c', { ...T, line: '#5a3810' }); eye1(g, 15, -10, 1.6); cheek(g, 12, -5, 2); line(g, 'M10 -16Q8 -22 12 -24M15 -16Q16 -21 20 -22', '#8a98c8', 2);
  },
  m12yuge: (g) => { // ユゲマル
    for (const [x, y, r] of [[-15, 4, 8], [15, 4, 8], [-9, 13, 8], [9, 13, 8], [-10, -9, 9], [10, -9, 9]]) shape(g, `E${x} ${y} ${r} ${r * 0.9}`, '#ffffff', { ...O, lo: '#b9b2dc', line: '#6a5c8c', e: 2 }); fill(g, 'E0 2 16 14', '#fdfcff'); both((s) => { eye1(g, s * 6, 0, 2.3); cheek(g, s * 11, 6, 3.4); }); line(g, 'M-3 6Q0 9 3 6', '#6a5c8c', 1.4); line(g, 'M0 -18Q4 -21 0 -25', '#d8d4ee', 2.6);
  },
  m12kaeru: (g) => { // ノボセガエル
    shape(g, 'M-20 16Q-22 -4 0 -6Q22 -4 20 16Q0 20 -20 16Z', '#e85a4a', { ...O, hi: '#ffb090', lo: '#a02c30', line: '#4c1420', e: 2.6 }); fill(g, 'E0 10 11 6', '#ffd8b0'); both((s) => { shape(g, `E${s * 9} -8 6 6`, '#f07058', { ...T, line: '#4c1420' }); eye1(g, s * 9, -8, 2.4); cheek(g, s * 14, 2, 3); }); line(g, 'M-9 2Q0 7 9 2', '#4c1420', 1.6); shape(g, 'M-9 -14L9 -14L10 -8L-10 -8Z', '#ffffff', { ...T, line: '#48588e' }); line(g, 'M-9 -11L9 -11', '#6aa0e0', 1.6);
  },
  m12ryu: (g) => { // ノボセ（右むき）
    shape(g, 'M-24 14Q-26 -2 -8 0Q8 2 8 -8Q8 -20 18 -20Q28 -18 25 -9Q20 -4 18 2Q14 18 -6 17Q-18 18 -24 14Z', '#f4eefc', { ...O, hi: '#ffffff', lo: '#b9a8dc', line: '#5a4a80', e: 3 }); eye1(g, 18, -13, 2); cheek(g, 14, -8, 3); line(g, 'M12 -20Q8 -26 13 -28M20 -20Q22 -26 27 -26', '#d8c8f0', 2.6);
  },
  // ───── 熱い・冷たい（形で 見分ける）─────
  m12hono: (g) => { shape(g, 'M0 24Q-19 22 -17 4Q-15 -6 -8 -12Q-8 -4 -3 -3Q-6 -16 3 -25Q3 -14 10 -9Q19 -1 17 10Q15 23 0 24Z', '#f4603c', { ...O, hi: '#ffc070', lo: '#b02c2c', line: '#5c1820', e: 3 }); shape(g, 'M0 20Q-10 18 -8 8Q-5 2 -1 -4Q1 3 6 6Q11 18 0 20Z', '#ffd060', { ...T, hi: '#fffbd0', lo: '#f49030', line: '#c04820' }); },
  m12yuki: (g) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.52, at = (r, b = 0) => `${(cos(a + b) * r).toFixed(1)} ${(sin(a + b) * r).toFixed(1)}`; for (const [w, c] of [[7, '#1e3c84'], [4.4, '#8ad4ff'], [1.8, '#ffffff']]) line(g, `M0 0L${at(22)}M${at(12)}L${at(20, 0.42)}M${at(12)}L${at(20, -0.42)}`, c, w); } shape(g, 'E0 0 4.4 4.4', '#ffffff', { ...T, line: '#1e3c84' }); },
  // ───── 技の 小物 ─────
  m12koishi: (g) => { shape(g, 'E0 3 17 14', '#f07a48', { ...O, hi: '#ffd090', lo: '#a83c28', line: '#4c1c18', e: 2.4 }); both((s) => eye1(g, s * 5, 1, 2)); both((s) => cheek(g, s * 10, 6, 2.6)); line(g, 'M-2 6Q0 8 2 6', '#4c1c18', 1.4); },
  m12rara: (g) => { shape(g, 'M-9 -23Q0 -26 9 -23Q9 -4 0 25Q-9 -4 -9 -23Z', '#8cd0f8', { ...O, hi: '#ffffff', lo: '#4080c8', line: '#1e386c', e: 2.6 }); line(g, 'M-4 -19L-1 8', '#ffffff', 2.2, 0.9); },
  m12shizuku: (g) => { shape(g, 'M0 -24Q16 0 15 9Q13 23 0 23Q-13 23 -15 9Q-16 0 0 -24Z', '#6cc0f4', { ...O, hi: '#ffffff', lo: '#2c70c0', line: '#1c3c80', e: 2.6 }); fill(g, 'E-6 8 3.4 6', '#ffffff', 0.85); },
  m12o: (g) => { shape(g, 'M-24 12Q-20 -14 4 -18Q22 -20 24 -4Q20 14 -4 16Q-16 18 -24 12Z', '#ea7a32', { ...O, line: '#5c2820', e: 3 }); shape(g, 'M-2 16.4Q3 4 -3 -1Q4 -8 2 -18Q22 -20 24 -4Q20 14 -2 16.4Z', '#eaf4ff', { ...T, hi: '#ffffff', lo: '#94aee0', line: '#48588e' }); line(g, 'M-16 6Q-10 -4 -4 -8', '#ffc078', 2.4); line(g, 'M8 -12Q16 -12 18 -5', '#ffffff', 2.4); },
  m12tenugui: (g) => { shape(g, 'M-24 -8Q-12 -14 0 -8Q12 -2 24 -8L22 8Q12 14 0 8Q-12 2 -24 8Z', '#ffffff', { ...O, lo: '#b8c4e4', line: '#48588e', e: 2.4 }); for (const x of [-16, -4, 8, 18]) fill(g, `E${x} ${x % 8 ? 1 : -1} 2.8 2.8`, '#5a94e0'); line(g, 'M-23 -5Q-12 -11 0 -5Q12 1 23 -5', '#5a94e0', 1.8); },
  m12oke: (g) => { shape(g, 'M-19 -9L-15 18Q0 24 15 18L19 -9Z', '#dca464', WOOD); shape(g, 'E0 -10 19 6', '#7a4c24', { ...T, line: '#4a2c14' }); for (const x of [-10, -3.4, 3.4, 10]) line(g, `M${x * 1.1} -3L${x * 0.86} 19`, '#a86c34', 1.1); for (const [y, w] of [[0, 18], [12, 15.6]]) line(g, `M${-w} ${y}Q0 ${y + 6} ${w} ${y}`, '#f0c040', 2.8); },
  m12mizu: (g) => { fill(g, 'E0 -10 16.6 4.6', '#6ac4f8'); fill(g, 'E-4 -11 8 1.8', '#ffffff', 0.7); },
  m12yu: (g) => { fill(g, 'E0 -10 16.6 4.6', '#ffb070'); fill(g, 'E-4 -11 8 1.8', '#fff4d8', 0.8); },
  // 湯の しるし（ゆれる 3本の 湯気と 湯船）
  m12yukage: (g) => { for (const x of [-10, 0, 10]) for (const [w, c] of [[6, '#8a3a5c'], [3.6, '#ff9aa8']]) line(g, `M${x} 6Q${x - 6} -2 ${x} -9Q${x + 5} -16 ${x} ${x ? -20 : -25}`, c, w); for (const [w, c] of [[7, '#8a3a5c'], [4.4, '#ff9aa8']]) line(g, 'M-20 4Q-22 20 0 20Q22 20 20 4', c, w); },
};
Object.assign(PROPS, PROPS_M12);

const cone = (g, x, y, w, h, c, cap) => { shape0(g, `M${x - w} ${y}L${x - w * 0.16} ${y - h}L${x + w * 0.16} ${y - h}L${x + w} ${y}Z`, c, { hi: mixHex(c, '#ffffff', 0.2), lo: mixHex(c, '#30203c', 0.3), lw: 0, e: 0 }); if (cap) fill(g, `M${x - w * 0.4} ${y - h * 0.71}L${x - w * 0.16} ${y - h}L${x + w * 0.16} ${y - h}L${x + w * 0.4} ${y - h * 0.71}L${x + w * 0.16} ${y - h * 0.6}L${x} ${y - h * 0.74}L${x - w * 0.18} ${y - h * 0.62}Z`, cap); };
Object.assign(BG, {
  // 左 ＝ 火の 山と 夏の 草／右 ＝ 氷の 山と 雪
  m12tani: (g) => {
    skyFill(g, [[0, '#78a8e0'], [0.45, '#c8e4f8'], [0.7, '#fff4e4']]);
    glow(g, 30, 30, 60, '#ffb070', 0.5); cone(g, 46, 100, 62, 72, '#a85a4c', '#ff9a4a'); cone(g, 212, 100, 62, 74, '#88b4e4', '#ffffff');
    ground(g, 98, '#8cc060', '#3c7040');
    fill(g, `M${W / 2 + 6} 98L${W} 98L${W} ${H}L${W / 2 - 20} ${H}Q${W / 2 + 22} 122 ${W / 2 + 6} 98Z`, '#e4f0fc'); fill(g, `M${W / 2 + 40} 104L${W} 100L${W} 112L${W / 2 + 60} 116Z`, '#ffffff', 0.8);
    for (let i = 0; i < 16; i++) { const x = hash(i * 3) * 110, y = 106 + hash(i * 5) * 34; line(g, `M${x} ${y}l-2 -6M${x} ${y}l2 -7`, '#c8e880', 1.4, 0.8); }
  },
  m12ana: (g) => {
    skyFill(g, [[0, '#241c3c'], [0.5, '#4c3c68'], [0.72, '#8a6c90']]);
    glow(g, 20, 70, 80, '#ff8a50', 0.55); glow(g, 236, 70, 80, '#60b8ff', 0.55);
    for (let i = 0; i < 12; i++) { const x = i * 24 - 4, h = 14 + hash(i * 3) * 30; fill(g, `M${x - 9} -2L${x + 9} -2L${x + 1} ${h}Z`, i % 2 ? '#1c1630' : '#2a2044'); }
    ground(g, 98, '#7a6488', '#2a2040'); for (let i = 0; i < 9; i++) fill(g, `E${hash(i * 7) * W} ${104 + hash(i * 3) * 34} ${8 + hash(i) * 10} 3`, i % 2 ? '#a088b0' : '#5a4870', 0.6);
  },
});
void sin;
