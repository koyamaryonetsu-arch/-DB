// 第5部 第1章 第4幕「大あごの王」: 魔物 6しゅ・カゲバシリの長・大あごの王の 技の「小物」と 景色（書きかたは skfx-m10-props.js と おなじ。名前は m11〜）
// ・景色（BG）: 骨の 谷（m11tani）・王の 巣の ある 谷の 奥（m11oku）… 戦いの 背景（c15d-bg.js）と 同じ 絵を かりる（技の たびに 場所が かわらない ように）
// ・魔物の 姿（m11honeya・m11gara・m11souji・m11suna・m11tsuya・m11kage）は 姿の 絵（MON_FINE）が 使えない 時の 主役
// ・血・こわい 骨は 描かない（骨は 白くて つるんと した 絵本の 骨）
import { TAU, sin, cos, mixHex, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import { C15D_BG, drawC15dBg, drawC15dFloorBg } from './c15d-bg.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const BONE = { ...O, hi: '#ffffff', lo: '#c8b49c', line: '#54423e' }, KING = { ...O, hi: '#c8bcf0', lo: '#54468c', line: '#2c2050', e: 2.4 }, NIGHT = { ...O, hi: '#8aa8f0', lo: '#243070', line: '#141c40', e: 2.2 };
const teeth = (g, x0, x1, y, d, n, h = 5) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) shape(g, `M${x0 + i * w} ${y}L${x0 + (i + 0.5) * w} ${y + d * h * (i % 2 ? 0.8 : 1)}L${x0 + (i + 1) * w} ${y}Z`, '#fffdf4', { ...T, line: '#54423e' }); };

export const PROPS_M11 = {
  // ───── ふつうの 魔物（右むき）─────
  m11honeya: (g) => { // ホネカブリ
    shape(g, 'M-20 14Q-22 -4 0 -4Q18 -4 20 6Q24 8 22 13Q18 17 -20 14Z', '#f0946c', { ...O, line: '#54281c', e: 2.2 }); both((s) => shape(g, `R${s * 10 - 3} 12 6 8 2`, '#e07c54', { ...T, line: '#54281c' })); for (let i = 0; i < 5; i++) { const x = -15 + i * 7; line(g, `M${x} 14Q${x - 5} -8 ${x + 3} -18`, '#54423e', 4.4); line(g, `M${x} 14Q${x - 5} -8 ${x + 3} -18`, '#fff8ea', 2.8); } line(g, 'M-14 -18L18 -18', '#54423e', 4.6); line(g, 'M-14 -18L18 -18', '#fff8ea', 3); eye1(g, 17, 5, 2);
  },
  m11gara: (g) => { // ガラガラシッポ
    line(g, 'M-10 8Q-24 8 -20 -12', '#54401c', 6.4); line(g, 'M-10 8Q-24 8 -20 -12', '#f0cc60', 4.4); for (let i = 0; i < 4; i++) shape(g, `E${-20 + i * 1.6} ${-12 - i * 3.4} ${4.4 - i * 0.4} 2.4`, '#fff8ea', BONE); shape(g, 'M-14 14Q-14 0 4 0Q22 -2 24 6Q22 13 6 12Q2 16 -14 14Z', '#f0cc60', { ...O, line: '#54401c', e: 2.2 }); shape(g, 'M4 0L6 -10L11 -2L16 -8L17 1Z', '#6ac8b0', { ...T, line: '#1c4c48' }); both((s) => shape(g, `R${s * 8 - 2} 12 5 7 2`, '#dcb448', { ...T, line: '#54401c' })); eye1(g, 18, 4, 1.9);
  },
  m11souji: (g) => { // ソラノソウジヤ
    both((s) => line(g, `M${s * 4} 12L${s * 4} 21L${s * 4 + 4} 21`, '#e8a83a', 2.6)); shape(g, 'M-16 12Q-20 -4 0 -5Q14 -4 11 12Q0 18 -16 12Z', '#6c84b4', { ...O, line: '#202c50', e: 2.4 }); shape(g, 'E4 6 6 7', '#ffffff', T); shape(g, 'E2 -5 9 4', '#fff8f0', { ...T, line: '#6a5a60' }); shape(g, 'M0 -7L2 -18L8 -18L7 -6Z', '#f0a8a0', { ...T, line: '#6a2c30' }); shape(g, 'E6 -19 6 5', '#f0a8a0', { ...O, line: '#6a2c30' }); shape(g, 'M10 -21Q22 -20 20 -11Q15 -16 10 -16Z', '#f4b43c', { ...T, line: '#5a3810' }); eye1(g, 7, -20, 1.6); shape(g, 'M-3 -1L4 2L4 -4L-3 -1L-10 2L-10 -4Z', '#ff7a90', T);
  },
  m11suna: (g) => { // スナケムリン
    for (const [x, y, r] of [[-14, 10, 9], [14, 10, 9], [0, 13, 10], [-12, -2, 9], [12, -2, 9], [0, -10, 11]]) shape(g, `E${x} ${y} ${r} ${r * 0.9}`, '#e8c890', { ...O, line: '#7a5a38', e: 2 }); fill(g, 'E0 2 15 12', '#f4dcae'); both((s) => { eye1(g, s * 6, -1, 2); line(g, `M${s * 9} -6L${s * 3.4} -7`, '#7a5a38', 1.4); }); shape(g, 'E0 4 3.4 2.8', '#f08a6a', T); line(g, 'M-4 10Q-2 7.6 0 10Q2 12 4 10', '#7a5a38', 1.4);
  },
  m11tsuya: (g) => { // ホネミガキ
    for (let i = 0; i < 4; i++) line(g, `M${-12 + i * 7} 10L${-14 + i * 7} 19`, '#6a4cb0', 2.8); shape(g, 'M-20 10Q-20 -14 -2 -14Q14 -13 13 10Z', '#58c0ec', { ...O, hi: '#d8fcff', lo: '#7a68d8', line: '#1c2c60', e: 3 }); line(g, 'M-14 -2Q-9 -10 -1 -10', '#ffffff', 2.4, 0.9); shape(g, 'E14 3 7 7', '#4a9ae0', { ...O, line: '#1c2c60' }); eye1(g, 16, 2, 1.9); line(g, 'M13 -3Q12 -14 19 -18M9 -4Q6 -12 9 -16', '#6a4cb0', 2.2);
  },
  m11kage: (g) => { // カゲバシリ（走る 形）
    line(g, 'M-8 0Q-20 -6 -26 2', '#141c40', 6); line(g, 'M-8 0Q-20 -6 -26 2', '#4a68c0', 4); shape(g, 'M-12 6Q-12 -8 4 -8Q10 -16 14 -16L25 -13Q26 -9 20 -8Q14 -7 12 2Q4 12 -12 6Z', '#4a68c0', NIGHT); shape(g, 'M6 -8Q0 -16 -4 -18Q6 -20 12 -15Z', '#8ad8f8', { ...T, line: '#141c40' }); line(g, 'M-4 6L-12 14L-6 20M4 6L10 12L6 19', '#141c40', 5); line(g, 'M-4 6L-12 14L-6 20M4 6L10 12L6 19', '#3a54a4', 3); fill(g, 'E17 -12.4 2.2 2', '#ffd848'); fill(g, 'E17.6 -12.4 0.8 1.6', '#1c1a28');
  },
  // ───── 魔物の 技の 小物 ─────
  m11shippo: (g) => { line(g, 'M-6 24Q-12 6 -2 -4', '#54401c', 8); line(g, 'M-6 24Q-12 6 -2 -4', '#f0cc60', 5.8); for (let i = 0; i < 5; i++) shape(g, `E${i * 2.2 - 1} ${-6 - i * 4.4} ${8 - i * 0.9} 3.2`, '#fff8ea', BONE); },
  m11houki: (g) => { line(g, 'M14 -24L-4 6', '#4a2c14', 4.6); line(g, 'M14 -24L-4 6', '#c08850', 2.8); shape(g, 'M-9 2L1 8L-8 25Q-22 22 -23 13Z', '#f0d068', { ...O, lo: '#a87c28', line: '#5a3c10', e: 2 }); for (let i = 0; i < 4; i++) line(g, `M${-7 + i * 2} ${5 + i}L${-19 + i * 3.4} ${15 + i * 2.6}`, '#a87c28', 0.9); line(g, 'M-10 3L1 9', '#e85a6a', 3); },
  m11me: (g) => { both((s) => { shape(g, `M${s * 3} 2Q${s * 8} -7 ${s * 20} -6Q${s * 18} 6 ${s * 3} 2Z`, '#ffe04a', { ...T, hi: '#ffffc0', lo: '#e89a1c', line: '#2a1c10' }); fill(g, `E${s * 11} -1.4 1.6 4.4`, '#1c1420'); }); },
  m11tsume: (g) => { for (let i = -1; i < 2; i++) shape(g, `M${i * 13 - 4} -22Q${i * 13 + 7} 0 ${i * 13 - 9} 23Q${i * 13 - 4} 2 ${i * 13 - 4} -22Z`, '#e8f0ff', { ...T, hi: '#ffffff', lo: '#7a90e0', line: '#28388c' }); },
  // せなかを 合わせた 2人（うしろ姿では なく、横むきで せなかを ぴたっと）
  m11senaka: (g) => { both((s) => { const C = s < 0 ? ['#e8584a', '#7a4628', '#8a3a2c'] : ['#4a8ae0', '#f4c050', '#2c4c94'], q = (n) => s * n; for (const u of [4, 9]) { line(g, `M${q(u)} 15L${q(u + 0.6)} 21`, '#2a2030', 5); line(g, `M${q(u)} 15L${q(u + 0.6)} 20.6`, C[2], 3.2); shape(g, `E${q(u + 1.6)} 22 3 1.8`, '#6a4028', { ...T, line: '#2a2030' }); } shape(g, `M${q(0.6)} 3Q${q(6)} 0 ${q(11)} 4Q${q(13)} 10 ${q(12.4)} 17L${q(0.6)} 17Z`, C[0], { ...O, line: '#2a2030', e: 1.8 }); line(g, `M${q(1)} 12L${q(12.4)} 12`, '#ffe08a', 1.8); line(g, `M${q(9.4)} 7Q${q(15)} 9 ${q(18)} 4`, '#2a2030', 5.4); line(g, `M${q(9.4)} 7Q${q(15)} 9 ${q(18)} 4`, C[0], 3.6); shape(g, `E${q(18.6)} 3 2.8 2.8`, '#ffe0c4', { ...T, line: '#4a2c24' }); shape(g, `E${q(8)} -8 9 9`, '#ffe4cc', { ...O, line: '#4a2c24' }); shape(g, `M${q(0.4)} -1Q${q(-0.4)} -19 ${q(9)} -19Q${q(18)} -18 ${q(17.4)} -10Q${q(14)} -11 ${q(12.6)} -14Q${q(10)} -9.4 ${q(5.6)} -10Q${q(6)} -4 ${q(3)} -1Z`, C[1], { ...O, line: '#2a2030' }); eye1(g, q(11.8), -7, 1.9); fill(g, `E${q(9)} -3.6 1.8 1.1`, '#ff9a90', 0.85); line(g, `M${q(11.6)} -2.6Q${q(13.4)} -1.4 ${q(14.6)} -3`, '#8a3a34', 1.1); }); },
  // ───── 大あごの王の 小物 ─────
  // 口に 立てる 大きな 骨（たて）
  m11hone: (g) => { line(g, 'M0 -16L0 16', '#54423e', 9.4); line(g, 'M0 -16L0 16', '#fff6e4', 7); line(g, 'M-1.8 -14L-1.8 14', '#ffffff', 1.8); for (const y of [-19, 19]) both((s) => shape(g, `E${s * 4.6} ${y} 5.6 5.2`, '#fff6e4', BONE)); fill(g, 'R-3.4 -18 6.8 36 2', '#fff6e4'); },
  // 上あご・下あご（正面。間に 骨を 立てる）
  m11ue: (g) => { shape(g, 'M-25 14Q-25 -16 0 -18Q25 -16 25 14Q14 7 0 8Q-14 7 -25 14Z', '#8a78c8', KING); both((s) => { fill(g, `E${s * 6} -8 2.4 1.8`, '#3a2c64'); shape(g, `M${s * 8} -12Q${s * 15} -18 ${s * 22} -7Q${s * 14} -11 ${s * 8} -12Z`, '#fff4e0', { ...T, line: '#54423e' }); }); fill(g, 'M-22 12Q-12 7 0 8.4Q12 7 22 12Q12 10.6 0 11.6Q-12 10.6 -22 12Z', '#c04a68'); teeth(g, -22, 22, 10, 1, 9, 9); },
  m11shita: (g) => { teeth(g, -20, 20, -7, -1, 8, 8); shape(g, 'M-23 -10Q-12 -5 0 -6Q12 -5 23 -10Q24 12 0 16Q-24 12 -23 -10Z', '#a898dc', KING); shape(g, 'M-14 -5Q0 -12 14 -5Q8 1 0 1Q-8 1 -14 -5Z', '#f07a90', { ...T, line: '#7a2444' }); fill(g, 'M-16 8Q0 13 16 8Q10 15 0 15.4Q-10 15 -16 8Z', '#f4e4dc', 0.7); },
  m11ashi: (g) => { shape(g, 'M-9 -25L11 -25Q13 -4 16 6Q22 12 20 18L-20 18Q-22 10 -12 5Q-7 -4 -9 -25Z', '#8a78c8', KING); for (const x of [-14, -2, 11]) shape(g, `M${x - 5} 14Q${x} 8 ${x + 5} 14Q${x + 3} 23 ${x} 23Q${x - 3} 23 ${x - 5} 14Z`, '#fff6e4', BONE); line(g, 'M-4 -18Q0 -10 -2 -2M5 -20Q8 -12 7 -4', '#6a58a8', 1.6); },
  m11o: (g) => { shape(g, 'M-25 6Q-8 -14 24 -16Q8 -4 2 6Q-6 17 -25 18Z', '#8a78c8', KING); for (let i = 0; i < 4; i++) { const x = -14 + i * 8.4, y = -1 - i * 3.6; shape(g, `M${x - 4} ${y + 2}L${x - 1} ${y - 8 + i}L${x + 4} ${y - 1}Z`, '#f0a050', { ...T, line: '#5a2c18' }); } },
  // からっぽの 巣と、魚 1ぴき
  m11su: (g) => { shape(g, 'E0 4 25 11', '#b88850', { ...O, hi: '#f0d090', lo: '#6a4424', line: '#3c2414', e: 2.4 }); fill(g, 'E0 2 18 6.6', '#5a3a24'); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, x = cos(a) * 21, y = 4 + sin(a) * 9; line(g, `M${x - 5} ${y + (i % 3) - 1}L${x + 5} ${y - (i % 3) + 1}`, i % 2 ? '#e8c880' : '#8a5c30', 1.3); } },
  m11sakana: (g) => { shape(g, 'M-24 6Q-6 16 24 7Q8 1 -24 6Z', '#7ac060', { ...T, line: '#2c5a2c' }); shape(g, 'M-14 2Q-4 -9 10 0L20 -6Q18 1 20 8L10 3Q-4 11 -14 2Z', '#8ac8e8', { ...O, line: '#24486c', e: 1.8 }); eye1(g, -7, 0, 1.6); },
  m11aibou: (g) => { // 相棒（左むき。絵が 使えない 時だけ）
    shape(g, 'M-4 18Q-8 -4 12 -4Q24 0 22 18Z', '#f4ac54', { ...O, line: '#5a2c18', e: 2.4 }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; shape(g, `E${-6 + cos(a) * 11} ${-4 + sin(a) * 11} 4.6 4.6`, '#ffa0a0', { ...T, line: '#8a3040' }); } shape(g, 'E-9 -3 10 9', '#f8bc68', { ...O, line: '#5a2c18' }); for (const [x, y] of [[-12, -10], [-4, -11], [-18, -5]]) shape(g, `M${x - 2.4} ${y}L${x - 5} ${y - 10}L${x + 2.4} ${y}Z`, '#fff4d8', { ...T, line: '#5a4a34' }); eye1(g, -11, -4, 2.4); shape(g, 'E-17 3 3.4 3', '#c04a58', T);
  },
};
Object.assign(PROPS, PROPS_M11);

const scene = (k) => (g) => { const d = C15D_BG[k]; drawC15dBg(g, d, 84); drawC15dFloorBg(g, d, 84); };
Object.assign(BG, { m11tani: scene('c15d_bone'), m11oku: scene('c15d_deep') });
