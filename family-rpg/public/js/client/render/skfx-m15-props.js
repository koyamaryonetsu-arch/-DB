// 第5部 第3章「落ちてきた星」: 魔物・ボスの 技の「小物」と 景色（書きかたは skfx-m14-props.js と おなじ。名前は m15〜）※ ネタバレ注意
// ・景色（BG）: 鉄の森（m15tetsu）
// ・★ 歯車・けむり・ベルトコンベアーは 出さない（第3部の 機械の国と かぶらせない）
import { mixHex, shape as shape0, fill, line, skyFill, ground, glow } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const INK = '#1c2c34', LEAFI = '#1c4438', IRON = '#8fb4ac';

export const PROPS_M15 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m15koke: (g) => { both((s) => shape(g, `M${s * 9 - 5} 14L${s * 9 + 5} 14L${s * 9 + 6} 23L${s * 9 - 6} 23Z`, '#6c8c8c', { ...T, line: INK })); shape(g, 'M-18 -10L18 -10Q20 -10 20 -7L19 14Q19 17 16 17L-16 17Q-19 17 -19 14L-20 -7Q-20 -10 -18 -10Z', '#a4bcb4', { ...O, hi: '#eef8ec', lo: '#5c7c7c', line: INK, e: 3 }); shape(g, 'M-24 -6Q-26 -18 -12 -19Q-6 -27 4 -23Q18 -26 21 -15Q28 -8 20 -4Q14 -8 9 -3Q2 -8 -4 -3Q-11 -8 -16 -3Q-22 0 -24 -6Z', '#6cb458', { ...O, hi: '#d0f49c', lo: '#347048', line: LEAFI, e: 2.6 }); both((s) => { line(g, `M${s * 8 - 4} 4Q${s * 8} 8 ${s * 8 + 4} 4`, '#1c1a28', 2.2); cheek(g, s * 14, 9, 3); }); line(g, 'M-2 11Q0 13 2 11', '#1c1a28', 1.4); },
  m15sabi: (g) => { for (const x of [-12, 0, 12]) line(g, `M${x} 14L${x - 2} 22`, INK, 3); shape(g, 'E-2 2 21 17', '#c87848', { ...O, hi: '#ffd8a8', lo: '#7c3c34', line: '#40201c', e: 3 }); line(g, 'M-14 -10Q-6 0 -8 17M4 -14Q8 0 5 17', '#8c4838', 2); shape(g, 'E17 4 9 9', '#8fa8b4', { ...O, hi: '#f0f8fc', lo: '#4c6474', line: INK }); eye1(g, 20, 2, 2.6); cheek(g, 15, 8, 2.6); for (const y of [-5, -9]) line(g, `M18 -3Q21 ${y - 4} ${y + 34} ${y - 6}`, INK, 1.6); fill(g, 'E-9 -7 5 3', '#fff0d4', 0.85); },
  m15chirin: (g) => { shape(g, 'M-6 -2Q-20 -26 -30 -20Q-28 -8 -24 -6Q-28 0 -20 4Q-20 9 -8 8Z', IRON, { ...O, hi: '#f0fff8', lo: '#4c8078', line: LEAFI, e: 2.4 }); line(g, 'M-28 -18L-9 2M-24 -6L-12 3', '#e8fff4', 1.4, 0.9); shape(g, 'M-13 13Q-14 -4 2 -6Q15 -4 13 8Q8 18 -6 17Q-20 22 -25 17Q-19 16 -13 13Z', '#6cc4b0', { ...O, hi: '#e4fff0', lo: '#30787c', line: INK, e: 2.6 }); shape(g, 'M4 -4Q4 -17 15 -17Q24 -16 24 -8L31 -5Q25 -1 18 0Q8 2 4 -4Z', '#6cc4b0', { ...O, hi: '#e4fff0', lo: '#30787c', line: INK }); shape(g, 'M10 -16Q6 -25 13 -27Q17 -21 16 -16Z', '#f0c85c', { ...T, line: '#6c4814' }); eye1(g, 16, -10, 2.4); cheek(g, 13, -5, 2.4); shape(g, 'E-20 9 3.6 3.6', '#ffe08c', { ...T, line: '#6c4814' }); },
  // ───── 鉄の森の 小物 ─────
  m15ha: (g) => { shape(g, 'M-22 14Q-24 -10 -4 -20Q12 -26 22 -18Q24 2 10 12Q-4 22 -22 14Z', IRON, { ...O, hi: '#f4fff8', lo: '#4c8078', line: LEAFI, e: 3 }); line(g, 'M-20 13L18 -15M-8 5L-9 -10M2 -3L3 -17M-3 1L12 5M7 -6L19 -3', '#eafff4', 1.6, 0.95); },
  m15futon: (g) => { shape(g, 'M-27 -8Q-14 -16 0 -11Q14 -16 27 -8L25 13Q18 8 12 13Q6 8 0 13Q-6 8 -12 13Q-18 8 -25 13Z', '#6cb458', { ...O, hi: '#d0f49c', lo: '#347048', line: LEAFI, e: 3 }); for (const [x, y] of [[-14, -2], [2, 1], [15, -3], [-4, -7]]) { fill(g, `E${x} ${y} 2.6 2.6`, '#fff4c8'); fill(g, `E${x} ${y} 1.1 1.1`, '#f0b84c'); } },
  m15suzu: (g) => { line(g, 'M0 -26L0 -14', '#e86a6a', 2); shape(g, 'M-14 6Q-16 -15 0 -16Q16 -15 14 6Q0 11 -14 6Z', '#a8e4e0', { ...O, hi: '#ffffff', lo: '#5ca4b8', line: '#1c5468', e: 3 }); fill(g, 'E-5 -6 3.4 5', '#ffffff', 0.85); line(g, 'M0 6L0 14', '#1c5468', 1.4); shape(g, 'M-5 13L5 13L4 27L-4 27Z', '#fff4c8', { ...T, line: '#8c6c2c' }); },
  // ───── ピカピカンの 道具 ─────
  m15awa: (g) => { shape(g, 'E0 2 17 16', '#c8f0ff', { ...O, hi: '#ffffff', lo: '#7cc0ec', line: '#3c80b4', e: 3 }); fill(g, 'E-6 -5 5 3.6', '#ffffff'); fill(g, 'E7 9 3 2.2', '#ffd8f0'); shape(g, 'E17 -13 6 6', '#e0f8ff', { ...T, line: '#3c80b4' }); shape(g, 'E-17 -14 4.4 4.4', '#e0f8ff', { ...T, line: '#3c80b4' }); },
  m15brush: (g) => { line(g, 'M0 -28L0 4', '#3c5c74', 7); line(g, 'M0 -28L0 4', '#e8f0f4', 4.4); shape(g, 'M-14 2L14 2L15 10L-15 10Z', '#5ca4dc', { ...O, hi: '#d8f0ff', lo: '#2c64a4', line: '#1c3c6c' }); for (let i = 0; i < 7; i++) line(g, `M${-12 + i * 4} 10L${-14 + i * 4.7} 22`, i % 2 ? '#fff4d8' : '#f0d8a0', 3.2); line(g, 'M-15 22Q0 26 15 22', '#c8a064', 1.4); },
  m15mop: (g) => { line(g, 'M0 -30L0 2', '#3c5c74', 7); line(g, 'M0 -30L0 2', '#f0c878', 4.4); shape(g, 'M-7 0L7 0L9 7L-9 7Z', '#5ca4dc', { ...T, line: '#1c3c6c' }); for (const [a, b] of [[-20, -7], [-12, -4], [-4, -1], [4, 1], [12, 4], [20, 7]]) { line(g, `M${b} 6Q${a * 0.8} 12 ${a} 24`, '#7c98b4', 7); line(g, `M${b} 6Q${a * 0.8} 12 ${a} 24`, '#f4faff', 5); } },
  m15maru: (g) => { both((s) => { line(g, `M${s * 18} 2Q${s * 27} -2 ${s * 27} -13`, '#3c5c74', 5); line(g, `M${s * 18} 2Q${s * 27} -2 ${s * 27} -13`, '#dce8f0', 2.8); shape(g, `M${s * 27 - 6} -14L${s * 27 + 6} -14L${s * 27 + 5} -24L${s * 27 - 5} -24Z`, '#fff0c8', { ...T, line: '#8c6c2c' }); }); shape(g, 'E0 0 21 20', '#e4f0f8', { ...O, hi: '#ffffff', lo: '#8cacc8', line: '#2c4c6c', e: 3.4 }); shape(g, 'E0 -1 14 10', '#38546c', { ...T, line: '#1c2c44' }); both((s) => fill(g, `E${s * 6} -2 3 3.6`, '#a8f4ff')); shape(g, 'E0 6 3 2.4', '#a47c54', { ...T, line: '#5c3c20' }); fill(g, 'E-9 -12 5 3', '#ffffff', 0.9); },
  m15pika: (g) => { shape(g, 'M0 -26Q3 -4 24 0Q3 4 0 26Q-3 4 -24 0Q-3 -4 0 -26Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#a8e4ff', line: '#4c9cd0', e: 2.4 }); },
  m15kagami: (g) => { shape(g, 'E0 -5 15 17', '#5ca4dc', { ...O, hi: '#d8f0ff', lo: '#2c64a4', line: '#1c3c6c', e: 2 }); shape(g, 'E0 -5 11 13', '#e8fbff', { ...T, lo: '#a8d8f0', line: '#1c3c6c' }); line(g, 'M-5 -9L2 -15M-6 -2L6 -13', '#ffffff', 2.2); shape(g, 'M-3.4 12L3.4 12L4.4 26L-4.4 26Z', '#f0c878', { ...T, line: '#6c4814' }); },
};
Object.assign(PROPS, PROPS_M15);

// 鉄の森: 葉の すきまから もれる 光・鉄の 太い 幹・こけの 地面（風鈴の ような 葉）
const trunk = (g, x, w, c, hi) => { fill(g, `M${x - w} 112Q${x - w * 0.6} 60 ${x - w * 0.7} -10L${x + w * 0.7} -10Q${x + w * 0.6} 60 ${x + w} 112Z`, c); line(g, `M${x - w * 0.35} -10L${x - w * 0.4} 100`, hi, w * 0.24, 0.7); for (let i = 0; i < 4; i++) line(g, `M${x - w * 0.6} ${10 + i * 24}L${x + w * 0.6} ${12 + i * 24}`, 'rgba(12,32,36,0.45)', 1.2); };
Object.assign(BG, {
  m15tetsu: (g) => {
    skyFill(g, [[0, '#2c5c5c'], [0.42, '#6ca89c'], [0.7, '#dcf0c4']]); glow(g, 128, 40, 90, '#fff4c0', 0.5);
    for (const x of [28, 86, 168, 226]) trunk(g, x, 7, '#5c9088', '#a4d0bc'); for (const [x, w] of [[4, 17], [252, 18]]) trunk(g, x, w, '#34585c', '#88b4ac'); trunk(g, 54, 10, '#447470', '#94c4b4'); trunk(g, 204, 10, '#447470', '#94c4b4');
    for (let i = 0; i < 34; i++) { const x = (i * 53) % 262 - 4, y = (i * 29) % 34 - 6, s = 0.34 + ((i * 7) % 10) * 0.04; g.save(); g.translate(x, y); g.rotate(i * 1.7); g.scale(s, s); PROPS_M15.m15ha(g); g.restore(); }
    ground(g, 98, '#7cac7c', '#24504c'); for (let i = 0; i < 30; i++) fill(g, `E${(i * 47) % 260} ${102 + ((i * 13) % 40)} ${7 + (i % 5) * 2} 2.2`, i % 2 ? '#9cd078' : '#3c7058', 0.4);
  },
});
