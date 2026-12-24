// 第5部 第1章 第3幕「ドンドコ村」: 魔物 6しゅ・からくりおり・船長の 技の「小物」と 景色（書きかたは skfx-m9-props.js と おなじ。名前は m10〜）
// ・景色（BG）: 密林（m10mori）・滝（m10taki）・夜の 入江（m10irie）
// ・魔物の 姿（m10kaeru・m10tsuru・m10kasa・m10happa・m10ohashi・m10suberi）は 姿の 絵（MON_FINE）が まだの 時の 主役
// ・たる・ワニ竜は、細かい 絵（c15c_barrel・c15c_tick）が ある 時は それを 使う（skfx-m10.js の ART）。色は render/c15c-crew-look.js に 合わせた
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, skyFill, ground } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#1a3040', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const leaf = (g, x, y, l, a, c = '#6cbc50') => at(g, x, y, l / 12, () => { shape(g, 'M0 0Q3 -7 12 0Q3 6 0 0Z', c, { ...T, line: '#1c4a24' }); line(g, 'M1 0L10 0', '#d8f8b0', 0.7); }, a);
const cog = (g, x, y, r, c = '#e8b048') => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; at(g, x + cos(a) * r, y + sin(a) * r, 1, () => shape(g, `R${-r * 0.2} ${-r * 0.2} ${r * 0.4} ${r * 0.4} 0.6`, c, { ...T, line: '#5a3410' }), a); } shape(g, `E${x} ${y} ${r * 0.92} ${r * 0.92}`, c, { ...T, line: '#5a3410' }); fill(g, `E${x} ${y} ${r * 0.34} ${r * 0.34}`, '#6a4218'); };
const FROG = { ...O, hi: '#b8f0e4', lo: '#2c7488', line: '#143844' }, IRON = { ...O, hi: '#e8f0ff', lo: '#5c6480', line: '#262a40' }, BRASS = { ...O, hi: '#fff0b0', lo: '#a86c24', line: '#4a2c10' }, WOOD = { ...O, hi: '#f8d8a4', lo: '#8a5630', line: '#3a2010' };
const face = (g, skin, y = 2) => { shape(g, `E0 ${y} 10 9.4`, skin, { ...O, line: '#4a2630' }); both((s) => { eye1(g, s * 4, y - 0.6, 1.9); fill(g, `E${s * 6.6} ${y + 3} 1.8 1.1`, '#ff9a90', 0.8); }); };

export const PROPS_M10 = {
  // ───── ふつうの 魔物 ─────
  m10kaeru: (g) => { // タイコガエル
    both((s) => { shape(g, `E${s * 15} 14 7 5`, '#4aa8a8', FROG); shape(g, `M${s * 14} 18Q${s * 24} 16 ${s * 23} 20L${s * 10} 20Z`, '#8ad8cc', { ...T, line: '#143844' }); }); shape(g, 'M-17 17Q-22 -9 0 -11Q22 -9 17 17Q0 22 -17 17Z', '#52b0b0', { ...FROG, e: 3 }); shape(g, 'E0 9 12 10.6', '#d84a48', { ...O, line: '#143844' }); shape(g, 'E0 9 9.4 8.4', '#fff0d0', { ...T, line: '#8a4030', e: 2 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; fill(g, `E${cos(a) * 10.8} ${9 + sin(a) * 9.6} 1 1`, '#ffffff'); } both((s) => { shape(g, `E${s * 9} -14 6.4 6.4`, '#6ac4bc', FROG); fill(g, `E${s * 9} -14 4 4.2`, '#ffc84a'); eye1(g, s * 9, -13.6, 2.4); }); line(g, 'M-9 -5Q0 0 9 -5', '#143844', 1.1);
  },
  m10tsuru: (g) => { // ツルツルヅル
    shape(g, 'M-24 -22Q0 -26 24 -20L24 -16Q0 -21 -24 -18Z', '#a87848', WOOD); line(g, 'M2 -20Q10 -12 -2 -8Q-6 -5 0 -2', '#3c8a3c', 4.4); line(g, 'M2 -20Q10 -12 -2 -8Q-6 -5 0 -2', '#a8e070', 2.4); line(g, 'M-9 6Q-20 14 -21 4Q-19 -1 -16 3M9 6Q18 12 19 2M0 14Q8 20 1 24', '#5cb048', 3); shape(g, 'E0 6 11 11', '#f09a3a', { ...O, hi: '#ffd890', lo: '#b05a18', line: '#4a2408', e: 2.4 }); both((s) => eye1(g, s * 4, 4, 2)); line(g, 'M-4 10Q1 13 5 9', '#4a2408', 1.1); for (const a of [-2.7, -2.1, -1.5, -0.9, -0.4]) leaf(g, 0, -4, 10, a, '#7ac85a'); shape(g, 'E20 -3 4.4 4.4', '#e85a58', T);
  },
  m10kasa: (g) => { // パックンカサ
    line(g, 'M0 8L0 21', '#3c8a3c', 5); line(g, 'M0 8L0 20', '#8ad068', 3); leaf(g, -1, 19, 17, -2.9); leaf(g, 1, 19, 17, -0.25); shape(g, 'E0 3 9 8.4', '#f4e4fc', { ...O, line: '#3a2860' }); both((s) => { eye1(g, s * 3.4, 2, 1.8); fill(g, `E${s * 6} 5.4 1.6 1`, '#ff9ac0', 0.8); }); line(g, 'M-2.4 6.6Q0 8.4 2.4 6.6', '#3a2860', 1); shape(g, 'M-24 0Q-20 -21 0 -22Q20 -21 24 0Q20 -4 16 0Q12 -5 8 -1Q4 -6 0 -2Q-4 -6 -8 -1Q-12 -5 -16 0Q-20 -4 -24 0Z', '#8a7ae0', { ...O, hi: '#d8d0ff', lo: '#4a3a9c', line: '#241a50', e: 2.4 }); for (const [x, y, r] of [[-14, -8, 2.4], [-6, -14, 2.4], [2, -8, 2.6], [10, -14, 2.2], [15, -7, 2.4]]) fill(g, `E${x} ${y} ${r} ${r}`, '#ffffff'); fill(g, 'E0 -22 2.2 2.2', '#ffc84a');
  },
  m10happa: (g) => { // コノハガクレ
    for (const x of [-7, 0, 9, 15]) line(g, `M${x} 9L${x} 19L${x + 3} 19`, '#5cb048', 2.6); shape(g, 'M-10 2Q0 -14 14 -6Q21 -1 25 5Q16 14 0 12Q-10 10 -10 2Z', '#7ac85a', { ...O, hi: '#d8f8a0', lo: '#3a8a3c', line: '#1c4a24', e: 2.6 }); line(g, 'M-9 4Q8 0 23 5', '#f4e88a', 1.4); for (const x of [-2, 5, 12]) line(g, `M${x} 2L${x + 3} -5M${x} 3L${x + 3} 9`, '#c8f08a', 0.9); shape(g, 'E-13 -1 7 6.6', '#6cbc50', { ...O, line: '#1c4a24' }); fill(g, 'E-15 -2 3 3.2', '#ffd06a'); eye1(g, -15.4, -2, 2); line(g, 'M-14 -7L-18 -17M-11 -7L-9 -18', '#a87848', 1.6); leaf(g, -18, -16, 7, -2.2); leaf(g, -9, -17, 7, -1.2); line(g, 'M-16 9L-24 -3', '#a87848', 1.8);
  },
  m10ohashi: (g) => { // マネシドリュウ（右むき）
    line(g, 'M-6 14Q-18 24 -24 12', '#e87aa8', 4.4); shape(g, 'M-24 14L-25 6L-19 10Z', '#8ae0d0', T); shape(g, 'M-6 2Q-20 -4 -20 -22Q-8 -18 -2 -8Z', '#6ab8f0', { ...O, line: '#2a3a70' }); line(g, 'M-20 -22Q-8 -20 -1 -8', '#e87aa8', 3); shape(g, 'M-9 -2Q-10 18 1 19Q11 18 8 -2Z', '#f090b8', { ...O, hi: '#ffd8e8', lo: '#a84878', line: '#501c3c', e: 2.4 }); shape(g, 'M0 2Q0 17 5 16Q10 12 8 1Z', '#fff4e4', T); shape(g, 'E2 -8 9 8.4', '#f090b8', { ...O, line: '#501c3c' }); shape(g, 'M8 -14Q24 -18 25 -3Q18 -5 9 -4Z', '#ffa03a', { ...O, hi: '#ffe08a', lo: '#d85a28', line: '#5a2010', e: 2 }); shape(g, 'M9 -3Q18 -4 23 -1Q16 4 9 1Z', '#f07838', T); eye1(g, 5, -9, 2.6); for (const x of [-2, 4]) line(g, `M${x} 18L${x} 23L${x + 4} 23`, '#ffb84a', 1.8);
  },
  m10suberi: (g) => { // タキスベリ（右むき。すべる 形）
    fill(g, 'E0 15 25 5', '#8adcf8', 0.9); fill(g, 'E-2 14 20 3', '#e8fcff', 0.9); line(g, 'M-14 9Q-24 4 -21 -10', '#6ab0e8', 5); shape(g, 'M-21 -8L-27 -18Q-21 -20 -20 -14Q-17 -20 -13 -16Z', '#ffa0b0', { ...T, line: '#1c3a68' }); shape(g, 'M-16 5Q-6 -3 6 1Q14 4 12 13L-14 14Q-20 10 -16 5Z', '#7ac0f0', { ...O, hi: '#d8f4ff', lo: '#3a78b8', line: '#1c3a68', e: 2.4 }); shape(g, 'M4 6Q6 -8 12 -10L18 -4Q15 4 12 13Z', '#fff0dc', T); shape(g, 'E15 -9 8 7.4', '#7ac0f0', { ...O, line: '#1c3a68' }); shape(g, 'M8 -12L1 -14L4 -8L2 -4L9 -5Z', '#ffa0b0', T); eye1(g, 17, -10, 2.4); fill(g, 'E23 -8 1.8 1.5', '#2a3050'); line(g, 'M22 -5L27 -4M22 -4L26 -1', '#2a3050', 0.8);
  },
  // ───── 魔物の 技の 小物 ─────
  m10bachi: (g) => { line(g, 'M-20 14L12 -10', '#4a2810', 5.4); line(g, 'M-20 14L12 -10', '#e8b878', 3.6); shape(g, 'E15 -12 7 6.4', '#e85a48', { ...O, line: '#4a1810' }); fill(g, 'E13 -14 2 1.6', '#ffffff', 0.6); },
  m10onpu: (g, c = '#ffd84a') => { shape(g, 'E-8 11 6.4 4.8', c, T); shape(g, 'E11 7 6.4 4.8', c, T); line(g, 'M-2 11L-2 -13L17 -17L17 7', '#5a3408', 3.6); line(g, 'M-2 11L-2 -13L17 -17L17 7', c, 2.2); fill(g, 'M-3 -14L18 -18L18 -12L-3 -8Z', c); },
  m10mi: (g) => { shape(g, 'E0 3 13 12.4', '#e85a58', { ...O, hi: '#ffc0a8', lo: '#a02840', line: '#4a1020', e: 2.4 }); line(g, 'M0 -8L1 -14', '#7a4a20', 2.4); leaf(g, 1, -11, 13, -0.4, '#7ac85a'); fill(g, 'E-5 -1 3 3.8', '#ffffff', 0.55); },
  m10tsubomi: (g) => { // ぱくっと 閉じた 花（はみ出た かさ）
    shape(g, 'M0 -23Q22 -14 17 8Q12 20 0 20Q-12 20 -17 8Q-22 -14 0 -23Z', '#8a7ae0', { ...O, hi: '#d8d0ff', lo: '#4a3a9c', line: '#241a50', e: 3 }); line(g, 'M0 -22Q-8 0 -7 19M0 -22Q8 0 7 19', '#5a4ab0', 1.2); for (const [x, y] of [[-12, -3], [0, -8], [12, -2], [-5, 8], [7, 9]]) fill(g, `E${x} ${y} 2.4 2.4`, '#ffffff'); line(g, 'M-15 11L-9 8L-4 12L1 8L6 12L11 8L15 11', '#241a50', 1.6);
  },
  m10kasaue: (g) => { // 回る 花かさ（上から）
    for (let i = 0; i < 8; i++) at(g, 0, 0, 1, () => shape(g, 'M0 0L-9 -20Q0 -26 9 -20Z', i % 2 ? '#8a7ae0' : '#b8acff', { ...T, line: '#241a50' }), i / 8 * TAU); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.4; fill(g, `E${cos(a) * 13} ${sin(a) * 13} 2.2 2.2`, '#ffffff'); } shape(g, 'E0 0 4 4', '#ffc84a', T);
  },
  m10konoha: (g) => { shape(g, 'M-24 6Q-10 -18 14 -12Q22 -10 25 -14Q24 8 6 14Q-10 18 -24 6Z', '#6cbc50', { ...O, hi: '#d8f8a0', lo: '#2c7a34', line: '#1c4a24', e: 2.6 }); line(g, 'M-23 6Q0 4 23 -12', '#f0f8a8', 1.6); for (const [x, y] of [[-10, 4], [-1, 1], [8, -4]]) line(g, `M${x} ${y}L${x - 1} -8M${x} ${y}L${x + 6} 11`, '#c8f08a', 1); },
  m10fuki: (g) => { // ふき出し（ごはん）
    shape(g, 'M-22 -4Q-22 -20 0 -20Q23 -20 23 -4Q23 11 3 11L-9 21L-7 11Q-22 10 -22 -4Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#dce4f4', line: '#5a3a5a' }); fill(g, 'M-11 -5Q-9 -15 0 -15Q9 -15 11 -5Z', '#f4f4ff'); line(g, 'M-11 -5Q-9 -15 0 -15Q9 -15 11 -5', '#8a90b0', 0.9); shape(g, 'M-13 -5L13 -5Q12 6 0 6Q-12 6 -13 -5Z', '#e8604a', { ...T, line: '#5a2010' }); line(g, 'M9 -17L18 -7M13 -18L20 -9', '#a86a34', 1.4);
  },
  // ───── からくりおり ─────
  m10ori: (g) => { // おり（正面）
    shape(g, 'M-19 -6L19 -6L19 16L-19 16Z', '#4a4060', { ...T, line: '#262a40' }); for (const x of [-15, -9, -3, 3, 9, 15]) { line(g, `M${x} -6L${x} 16`, '#262a40', 3); line(g, `M${x} -6L${x} 16`, '#c0cce4', 1.8); } shape(g, 'R-22 14 44 6 2', '#c88c50', WOOD); both((s) => { shape(g, `E${s * 13} 20 5 5`, '#c88c50', WOOD); line(g, `M${s * 13 - 4} 20L${s * 13 + 4} 20M${s * 13} 16L${s * 13} 24`, '#ffd878', 1); }); for (let i = 0; i < 6; i++) shape(g, `M0 -25L${-22 + i * 7.4} -9L${-14.8 + i * 7.4} -9Z`, i % 2 ? '#f47a60' : '#fff4e0', { ...T, line: '#4a2630' }); shape(g, 'R-22 -10 44 6 2', '#d8a058', WOOD); both((s) => { shape(g, `E${s * 7} -6 4 4`, '#ffd048', BRASS); eye1(g, s * 7, -6, 1.6); }); shape(g, 'R-4 4 8 7 1.4', '#ffd048', BRASS);
  },
  m10tsume: (g) => { // つかむ 手（下むき）
    shape(g, 'R-3.4 -25 6.8 20 2', '#b8c4dc', IRON); for (const y of [-21, -15]) line(g, `M-3 ${y}L3 ${y + 2}`, '#5c6480', 1); shape(g, 'E0 -4 7 6', '#ffd048', BRASS); for (const s of [-1, 0, 1]) shape(g, `M${s * 6 - 3} -1Q${s * 17 - 3} 6 ${s * 10} 21Q${s * 13 + 4} 10 ${s * 6 + 3} -1Z`, '#f47a60', { ...O, line: '#4a2630' });
  },
  m10tobira: (g) => { // おりの とびら（かたほう。右に ちょうつがい）
    shape(g, 'M-16 -24L18 -24L18 24L-16 24Z', '#5a5070', { ...IRON, hi: '#7a7098', lo: '#3a3450' }); for (const x of [-10, -2, 6, 13]) { line(g, `M${x} -22L${x} 22`, '#262a40', 4.2); line(g, `M${x} -22L${x} 22`, '#d0dcf0', 2.4); } for (const y of [-14, 12]) shape(g, `R-17 ${y} 36 4.4 1.4`, '#ffd048', BRASS); for (const y of [-18, -8, 2, 17]) shape(g, `M-16 ${y - 4}L-23 ${y}L-16 ${y + 4}Z`, '#fff8e8', { ...T, line: '#262a40' });
  },
  m10bane: (g) => { for (let i = 0; i < 6; i++) { line(g, `M-9 ${20 - i * 6}Q0 ${24 - i * 6} 9 ${17 - i * 6}`, '#262a40', 4); line(g, `M-9 ${20 - i * 6}Q0 ${24 - i * 6} 9 ${17 - i * 6}`, '#d8e4f8', 2.4); } shape(g, 'E0 -18 7 6.4', '#f47a60', { ...O, line: '#4a2630' }); eye1(g, -2.4, -19, 1.2); eye1(g, 2.6, -19, 1.2); },
  m10yane: (g) => { for (let i = 0; i < 6; i++) shape(g, `M0 -20L${-24 + i * 8} 10Q${-20 + i * 8} 15 ${-16 + i * 8} 10Z`, i % 2 ? '#f47a60' : '#fff4e0', { ...T, line: '#4a2630' }); line(g, 'M0 -20L0 -25', '#a86a34', 1.6); shape(g, 'M0 -25L11 -23L0 -20Z', '#8a6ad0', T); },
  m10sharin: (g) => { shape(g, 'E0 0 22 22', '#c88c50', { ...WOOD, e: 3 }); fill(g, 'E0 0 15 15', '#6a4024'); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; line(g, `M0 0L${cos(a) * 17} ${sin(a) * 17}`, '#ffd048', 4); } shape(g, 'E0 0 6 6', '#ffd048', BRASS); },
  m10haguruma: (g) => cog(g, 0, 0, 17),
  // ───── 船長と 大だる船 ─────
  m10hari: (g) => { // 大きな 釣り針
    line(g, 'M8 -23L8 4Q7 17 -5 16Q-15 13 -13 1', '#262a40', 7.4); line(g, 'M8 -23L8 4Q7 17 -5 16Q-15 13 -13 1', '#a8b4cc', 5); line(g, 'M7 -22L7 3Q6 15 -5 14', '#ffffff', 1.4); shape(g, 'M-18 4L-12 -9L-8 3L-12 1Z', '#c8d4ec', IRON); shape(g, 'R3 -25 10 7 2', '#ffd048', BRASS);
  },
  m10ami: (g) => { for (let i = -3; i <= 3; i++) { line(g, `M${i * 7} -${21 - Math.abs(i) * 2}Q${i * 9} 0 ${i * 7} ${21 - Math.abs(i) * 2}`, '#fff4d8', 1.5); line(g, `M-${21 - Math.abs(i) * 2} ${i * 7}Q0 ${i * 9} ${21 - Math.abs(i) * 2} ${i * 7}`, '#e8d0a0', 1.5); } line(g, 'M0 -23Q23 -23 23 0Q23 23 0 23Q-23 23 -23 0Q-23 -23 0 -23Z', '#c88c50', 2.6); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fill(g, `E${cos(a) * 22} ${sin(a) * 22} 2.6 2.6`, '#8a94b0'); } },
  m10taru: (g) => { // たる（前に 転がる。ふたに 魚）
    shape(g, 'M-4 -21Q16 -24 22 -8Q25 6 14 14L0 18Z', '#d8a060', WOOD); line(g, 'M5 -22Q17 -8 9 16M14 -20Q25 -6 16 13', '#8a94b0', 2.6); shape(g, 'E-5 0 18 18', '#8a94b0', IRON); shape(g, 'E-5 0 14.6 14.6', '#e8b878', { ...WOOD, e: 2 }); for (const x of [-12, -5, 2]) line(g, `M${x} -13L${x} 13`, '#c08a50', 0.9); line(g, 'M-14 1Q-6 -8 2 0L6 -4L6 5L2 1Q-6 8 -14 1Z', '#7a4424', 1.7); fill(g, 'E-10 0 1.2 1.2', '#7a4424');
  },
  m10tokei: (g) => { both((s) => { shape(g, `E${s * 11} -15 7 5.6`, '#ffc84a', BRASS); line(g, `M${s * 9} 15L${s * 14} 22`, '#8a2c28', 3.4); }); line(g, 'M0 -16L0 -22', '#4a2630', 2.4); shape(g, 'E0 -22 4 2.6', '#ffc84a', BRASS); shape(g, 'E0 1 18 18', '#e85048', { ...O, hi: '#ffb0a0', lo: '#9a2430', line: '#4a1420', e: 2.6 }); fill(g, 'E0 1 13.4 13.4', '#fffdf0'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; fill(g, `E${cos(a) * 11} ${1 + sin(a) * 11} 1.1 1.1`, '#5a3a3a'); } line(g, 'M0 1L0 -7M0 1L6 4', '#3a2430', 2); fill(g, 'E0 1 1.8 1.8', '#e85048'); },
  m10wani: (g) => { // ワニ竜（左むき。細かい 絵が 使えない 時）
    shape(g, 'M2 -4Q22 -4 24 12L25 25L-6 25Q-8 6 2 -4Z', '#5ab85c', { ...O, hi: '#c8f4a0', lo: '#2a7a48', line: '#123a28', e: 3 }); shape(g, 'M-4 24Q-7 8 3 1Q10 10 8 25Z', '#fff0b8', T); at(g, 1, 14, 0.34, () => PROPS_M10.m10tokei(g)); shape(g, 'M14 -16Q4 -22 -8 -14L-24 -12Q-27 -4 -20 -3L2 -2Q16 -2 16 -10Z', '#5ab85c', { ...O, hi: '#c8f4a0', lo: '#2a7a48', line: '#123a28' }); line(g, 'M-22 -5Q-8 -6 6 -5Q10 -6 11 -9', '#123a28', 1.1); for (const x of [-17, -9]) fill(g, `M${x} -5L${x + 4} -5L${x + 2} -1Z`, '#ffffff'); shape(g, 'E3 -19 5.4 5.6', '#5ab85c', { ...T, line: '#123a28' }); fill(g, 'E2 -19 3.6 3.8', '#ffc84a'); eye1(g, 1.4, -19, 2.2); for (const [x, y] of [[15, -14], [21, -3], [25, 8]]) shape(g, `M${x - 3} ${y + 5}L${x + 3} ${y - 4}L${x + 3} ${y + 6}Z`, '#ffa050', T);
  },
  // 子分（顔と ぼうし）
  m10uki: (g) => { face(g, '#ffe0c4', 5); fill(g, 'M-11 2Q-12 14 -8 13L-7 2Z', '#7ac0e8'); fill(g, 'M11 2Q12 14 8 13L7 2Z', '#7ac0e8'); shape(g, 'M-12 -1Q-12 -15 0 -16Q12 -15 12 -1Z', '#ffd860', BRASS); shape(g, 'R-13 -3 26 4.4 2', '#ffffff', T); line(g, 'M0 -16L0 -21', '#4a2630', 1.4); fill(g, 'E0 -22 2.4 2.4', '#e85048'); line(g, 'M-2 11Q0 13 2 11', '#4a2630', 1); },
  m10omori: (g) => { face(g, '#c08a68', 5); shape(g, 'M-12 1Q-14 -8 0 -16Q14 -8 12 1Z', '#8a94ac', IRON); shape(g, 'E0 1 16 4', '#a8b2c8', IRON); shape(g, 'E0 -19 4 4', '#8a94ac', IRON); fill(g, 'E0 -19 1.8 1.8', '#4a5068'); line(g, 'M-2 12L2 12', '#4a2630', 1.2); },
  m10reel: (g) => { shape(g, 'M-10 0Q-10 -8 -5 -11Q-7 -17 -1 -19Q0 -24 5 -22Q8 -18 6 -14Q11 -9 10 0Z', '#a070d0', { ...O, hi: '#e0c8ff', lo: '#603898', line: '#2a1448' }); line(g, 'M-8 -5Q0 -2 9 -5M-6 -11Q0 -8 7 -10M-2 -17Q2 -15 6 -16', '#603898', 1.2); face(g, '#ffd8d0', 5); both((s) => line(g, `M${s * 4 - 3.4} 4.4Q${s * 4} 0.6 ${s * 4 + 3.4} 4.4Q${s * 4} 8.4 ${s * 4 - 3.4} 4.4Z`, '#5a3a7a', 0.9)); shape(g, 'E0 11.4 2.4 1.8', '#8a3040', T); },
  m10boushi: (g) => { // 船長の ぼうし（魚の しるし・大きな 羽）
    shape(g, 'M4 -8Q10 -26 24 -20Q22 -8 10 -2Z', '#fff0e0', { ...O, hi: '#ffffff', lo: '#f0a0a8', line: '#4a2630' }); shape(g, 'M-24 6Q-22 -8 -8 -12Q0 -16 8 -12Q22 -8 24 6Q12 0 0 1Q-12 0 -24 6Z', '#3a7c8c', { ...O, hi: '#9ad4d4', lo: '#1e4a60', line: '#12283a', e: 2.4 }); line(g, 'M-23 5Q-12 -1 0 0Q12 -1 23 5', '#ffd048', 2.6); line(g, 'M-7 -6Q0 -12 6 -6L10 -9L10 -2L6 -5Q0 0 -7 -6Z', '#ffd048', 1.8); shape(g, 'M-14 4Q0 0 14 4L12 11Q0 7 -12 11Z', '#d8874a', T);
  },
  m10hatena: (g) => { for (const [c, w] of [['#2a2440', 9], ['#fff4a8', 5.4]]) { line(g, 'M-9 -10Q-8 -21 2 -20Q12 -18 9 -8Q6 -2 0 1L0 7', c, w); fill(g, `E0 16 ${w * 0.6} ${w * 0.6}`, c); } },
  m10juice: (g) => { shape(g, 'M0 -20Q15 2 13 9Q9 20 0 20Q-9 20 -13 9Q-15 2 0 -20Z', '#ffa838', { ...O, hi: '#fff0a8', lo: '#e8702c', line: '#8a3a10', e: 2 }); for (const [x, y, r] of [[-4, 6, 3], [5, 10, 2.2], [3, 0, 1.6]]) line(g, `M${x - r} ${y}Q${x} ${y - r * 1.6} ${x + r} ${y}Q${x} ${y + r * 1.6} ${x - r} ${y}Z`, '#fff8d8', 0.9); },
  m10nawa: (g) => { for (const [y, w] of [[-12, 20], [-2, 23], [9, 21]]) { line(g, `M-${w} ${y - 3}Q0 ${y + 9} ${w} ${y - 3}`, '#6a4a24', 5.4); line(g, `M-${w} ${y - 3}Q0 ${y + 9} ${w} ${y - 3}`, '#f0d49a', 3.6); for (let i = 0; i < 7; i++) { const v = i / 6, px = -w + v * w * 2, py = y - 3 + sin(v * PI) * 6; line(g, `M${px - 1.4} ${py - 1.6}L${px + 1.4} ${py + 1.6}`, '#a87c44', 0.9); } } },
};
// 紙（±25）から はみ出さない ように ちぢめる
const FIT = { m10tsuru: 0.92, m10kasa: 0.94, m10happa: 0.88, m10ohashi: 0.9, m10suberi: 0.84, m10kaeru: 0.94, m10mi: 0.96, m10konoha: 0.9, m10ori: 0.9, m10tsume: 0.94, m10tobira: 0.94, m10bane: 0.92, m10yane: 0.92, m10sharin: 1, m10hari: 0.92, m10ami: 0.94, m10taru: 0.92, m10tokei: 0.92, m10wani: 0.86, m10nawa: 0.96, m10kasaue: 0.92, m10fuki: 0.96, m10reel: 0.96, m10omori: 0.96, m10uki: 0.96 };
for (const [k, v] of Object.entries(PROPS_M10)) { if (PROPS[k]) throw new Error(`m10 prop ${k}`); PROPS[k] = FIT[k] ? (g, c) => { g.save(); g.scale(FIT[k], FIT[k]); v(g, c); g.restore(); } : v; }

const cloud = (g, x, y, s, c = '#ffffff', a = 0.85) => { for (const [dx, dy, r] of [[-14, 2, 8], [-4, -3, 11], [8, -1, 10], [17, 3, 7]]) fill(g, `E${x + dx * s} ${y + dy * s} ${r * s} ${r * s * 0.62}`, c, a); };
const fern = (g, x, y, s, c, seed = 0) => { for (let i = 0; i < 7; i++) { const a = -PI * (0.12 + i / 6 * 0.76), l = s * (0.8 + hash(seed + i) * 0.4); line(g, `M${x} ${y}Q${x + cos(a) * l * 0.6} ${y + sin(a) * l * 1.1} ${x + cos(a) * l} ${y + sin(a) * l * 0.7}`, c, s * 0.12); } };
const vine = (g, x, l, c) => { line(g, `M${x} -4Q${x + 8} ${l * 0.5} ${x} ${l}`, '#1e5a34', 3.4); line(g, `M${x} -4Q${x + 8} ${l * 0.5} ${x} ${l}`, c, 1.8); for (let i = 1; i < 6; i++) leaf(g, x + sin(i / 6 * PI) * 4, l * i / 6, 9, i % 2 ? 0.4 : 2.7, c); };
// ───────────── 景色 ─────────────
Object.assign(BG, {
  // 密林: こもれ日・高い 木・たれた つる
  m10mori: (g) => {
    skyFill(g, [[0, '#8ae0b0'], [0.6, '#d8f8b8'], [1, '#fff8c8']]); for (let i = 0; i < 12; i++) fill(g, `E${hash(i * 3) * 256} ${hash(i * 7) * 40 - 6} ${22 + hash(i) * 14} ${14 + hash(i * 5) * 8}`, i % 2 ? '#5cb868' : '#7ad078', 0.75); for (const [x, w] of [[22, 20], [88, 12], [166, 14], [234, 24]]) { shape(g, `M${x - w / 2} 104Q${x - w * 0.3} 50 ${x - w * 0.4} -6L${x + w * 0.4} -6Q${x + w * 0.3} 50 ${x + w / 2} 104Z`, '#8a7a50', { ...O, hi: '#d8c890', lo: '#4a5838', line: '#2a3a24', e: 3 }); } for (let i = 0; i < 5; i++) fill(g, `M${60 + i * 34} -6L${70 + i * 34} -6L${44 + i * 40} 108L${22 + i * 40} 108Z`, '#fffbd0', 0.16); vine(g, 52, 56, '#7ad060'); vine(g, 124, 34, '#8ae068'); vine(g, 200, 62, '#6ac058');
    ground(g, 100, '#7ac060', '#2a6a40'); for (let i = 0; i < 12; i++) fern(g, i * 24 - 4, 106 + (i % 3) * 14, 18 + hash(i) * 8, i % 2 ? '#3a9a4c' : '#a8e078', i * 7); for (const [x, y, c] of [[40, 128, '#ff8a9a'], [150, 134, '#ffd84a'], [214, 124, '#ff8ac8']]) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; fill(g, `E${x + cos(a) * 4} ${y + sin(a) * 3} 2.8 2.4`, c); }
  },
  // 滝: まん中に 大きな 滝・虹・ぬれた 岩
  m10taki: (g) => {
    skyFill(g, [[0, '#5ab8ec'], [0.6, '#c0ecfc'], [1, '#f0fff4']]); cloud(g, 40, 18, 1); both((s) => { const X = 128 + s * 92; shape(g, `M${X - 58} 108L${X - 50} 20Q${X} 2 ${X + 50} 20L${X + 58} 108Z`, '#6a9a84', { ...O, hi: '#c0e8c8', lo: '#345c5c', line: '#1c3a3c', e: 4 }); for (let i = 0; i < 5; i++) fern(g, X - 40 + i * 20, 26 + hash(i) * 6, 14, '#4aa858', i * 5); });
    fill(g, 'M92 14Q128 6 164 14L172 108L84 108Z', '#7ad4f4'); for (let i = 0; i < 16; i++) { const x = 92 + i * 4.8; line(g, `M${x} ${14 + hash(i) * 6}Q${x - 2} 60 ${x + (x - 128) * 0.12} 106`, i % 3 ? '#e8fcff' : '#4ab0e0', 1 + hash(i * 3) * 1.8, 0.85); } for (const [r, c] of [[74, '#ff9a9a'], [70, '#ffe08a'], [66, '#9ae8a0'], [62, '#9ac8ff']]) line(g, `M${128 - r} 104Q${128 - r} ${104 - r * 1.1} 128 ${104 - r * 1.1}Q${128 + r} ${104 - r * 1.1} ${128 + r} 104`, c, 3, 0.4);
    ground(g, 102, '#6ac8ec', '#2a7ab0'); for (let i = 0; i < 9; i++) fill(g, `E${128 + (hash(i) - 0.5) * 100} ${104 + hash(i * 3) * 8} ${12 + hash(i * 5) * 10} ${4 + hash(i * 7) * 3}`, '#ffffff', 0.75); for (let i = 0; i < 14; i++) { const x = hash(i * 11) * 256, y = 112 + hash(i * 7) * 32; line(g, `M${x - 10} ${y}Q${x} ${y - 3} ${x + 10} ${y}`, '#d8f8ff', 1.4, 0.7); }
  },
  // 夜の 入江: 大きな 月・ちょうちんの 光・さんばし
  m10irie: (g) => {
    skyFill(g, [[0, '#24306c'], [0.6, '#5a5aa8'], [1, '#e8a0a0']]); for (let i = 0; i < 24; i++) fill(g, `E${hash(i * 3) * 256} ${hash(i * 7) * 60} ${0.7 + hash(i) * 0.7} ${0.7 + hash(i) * 0.7}`, '#fff8d8', 0.85); fill(g, 'E206 34 19 19', '#fff4c8'); fill(g, 'E200 30 4 3.4', '#e8d8a0', 0.7); fill(g, 'E212 40 3 2.4', '#e8d8a0', 0.7); fill(g, 'M-6 96L-6 58Q28 44 52 70Q74 84 84 96Z', '#2c4468'); fill(g, 'M264 96L264 74Q236 66 218 82Q206 90 200 96Z', '#2c4468');
    ground(g, 94, '#3a62a0', '#1c3468'); for (let i = 0; i < 12; i++) fill(g, `E${206 + (hash(i) - 0.5) * 34} ${98 + i * 2.2} ${8 + hash(i * 3) * 8} 1`, '#fff0b0', 0.6); fill(g, 'M-6 118L262 118L262 160L-6 160Z', '#8a5c3c'); for (let i = 0; i < 12; i++) { fill(g, `R${i * 23 - 8} 118 21 40 1`, i % 2 ? '#b07c50' : '#9c6c44'); line(g, `M${i * 23 - 6} 120L${i * 23 + 11} 120`, '#e0b080', 1); }
    line(g, 'M-6 8Q60 34 128 12Q200 34 262 6', '#2a1c38', 1.6); for (let i = 0; i < 7; i++) { const x = 16 + i * 38, y = 18 + sin(x / 128 * TAU - 0.8) * 5 + 4; fill(g, `E${x} ${y + 6} 13 13`, '#ffd880', 0.24); shape(g, `E${x} ${y + 6} 6 7`, ['#ff8a5a', '#ffd05a', '#7ad0b8'][i % 3], { ...T, line: '#3a2030' }); }
  },
});
