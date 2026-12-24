// 第5部 第3章 第2幕「ねむる卵の船」: 魔物・ボスの 技の「小物」と 景色（書きかたは skfx-m15-props.js と おなじ。名前は m15b〜）※ ネタバレ注意
// ・景色（BG）: ゆりかごの 間（m15bkago）・船の 庭（m15bniwa。丸い 木と、窓の 外の 星）
import { mixHex, shape as shape0, fill, line, skyFill, ground, glow } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const INK = '#2c2438', INKB = '#1c3c54', GOLD = '#6c4814';
// 数字の 札（まるい 札に 太い 字）
const num = (s, c = '#fff4d0', ink = '#3c2c54') => (g) => { shape(g, 'E0 0 22 22', c, { ...O, line: ink, e: 2.4 }); g.save(); g.fillStyle = ink; g.font = `900 ${s.length > 1 ? 23 : 32}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, 2); g.restore(); };

export const PROPS_M15B = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m15bakari: (g) => { shape(g, 'M-5 -20Q-5 -27 0 -27Q5 -27 5 -20L4 -17L-4 -17Z', '#e8b858', { ...T, line: GOLD }); shape(g, 'E0 -2 17 17', '#ffe8a0', { ...O, hi: '#ffffff', lo: '#f0a848', line: GOLD, e: 3.4 }); shape(g, 'M-10 13L10 13L8 19L-8 19Z', '#e8b858', { ...T, line: GOLD }); both((s) => { shape(g, `M${s * 15} 2Q${s * 26} -2 ${s * 24} 8Q${s * 18} 10 ${s * 15} 6Z`, '#fff4d0', { ...T, line: GOLD }); eye1(g, s * 5 + 2, -3, 2.4); cheek(g, s * 10 + 1, 3, 2.6); }); line(g, 'M0 4Q2 6 4 4', INK, 1.4); fill(g, 'E-6 -10 4 2.6', '#ffffff', 0.9); },
  m15bhokori: (g) => { let d = 'M'; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, r = i % 2 ? 23 : 19; d += `${i ? 'Q' + (Math.cos(a - 0.22) * 26).toFixed(1) + ' ' + (Math.sin(a - 0.22) * 23).toFixed(1) + ' ' : ''}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * 0.86 + 2).toFixed(1)}`; } shape(g, d + 'Z', '#c4bcd8', { ...O, hi: '#ffffff', lo: '#8478a4', line: INK, e: 3.4 }); both((s) => { eye1(g, s * 7 + 2, 0, 3); cheek(g, s * 13 + 1, 6, 3); }); line(g, 'M-1 6Q2 9 5 6', INK, 1.6); shape(g, 'M-14 -14L-6 -20L-4 -13L-11 -9Z', '#ff8a6a', { ...T, line: INK }); fill(g, 'E12 -13 3 3', '#ffe07a'); },
  m15bkari: (g) => { both((s) => shape(g, `M${s * 7 - 4} 15L${s * 7 + 4} 15L${s * 7 + 5} 23L${s * 7 - 5} 23Z`, '#6c8c7c', { ...T, line: INK })); shape(g, 'E-2 4 15 14', '#a4d08c', { ...O, hi: '#f0ffd8', lo: '#4c8464', line: '#1c4438', e: 3 }); shape(g, 'E-4 -14 14 11', '#58a85c', { ...O, hi: '#c8f498', lo: '#2c6c48', line: '#1c4438', e: 2.4 }); both((s) => eye1(g, s * 5 + 1, 2, 2.6)); cheek(g, 10, 8, 2.4); cheek(g, -7, 8, 2.4); line(g, 'M-1 8Q1 10 3 8', INK, 1.4); shape(g, 'M14 2L28 -14Q32 -12 29 -8L17 6Z', '#e4ecf4', { ...T, line: INKB }); shape(g, 'M14 6L31 2Q33 6 29 7L16 10Z', '#e4ecf4', { ...T, line: INKB }); shape(g, 'E14 6 4 4', '#ff8a5a', { ...T, line: INK }); },
  m15bhana: (g) => { for (const [x, y, r] of [[-6, -14, -0.5], [4, -16, 0.4]]) { g.save(); g.translate(x, y); g.rotate(r); shape(g, 'E0 -4 6 12', '#e4f8ff', { ...T, lo: '#a8d8f0', line: INKB }); g.restore(); } shape(g, 'E-6 0 15 10', '#ffd05c', { ...O, hi: '#fff8c8', lo: '#d08434', line: GOLD, e: 2.6 }); line(g, 'M-12 -8Q-9 0 -12 8M-3 -9Q0 0 -3 9', '#8c5428', 3); shape(g, 'E12 -2 9 9', '#ffe08c', { ...O, line: GOLD }); eye1(g, 15, -4, 2.4); cheek(g, 11, 2, 2.2); line(g, 'M10 -10Q8 -18 14 -20M15 -10Q18 -18 23 -17', GOLD, 1.6); shape(g, 'M4 8Q0 16 8 20Q16 22 16 14Q14 8 4 8Z', '#ff9ac0', { ...T, lo: '#d85c94', line: '#74284c' }); shape(g, 'M10 9Q12 18 20 16Q24 10 16 7Z', '#ffc0d8', { ...T, line: '#74284c' }); },
  // ───── 船の 中の 小物 ─────
  m15btama: (g) => { shape(g, 'M0 -17Q18 -14 19 0Q18 14 0 17Q-18 14 -19 0Q-18 -14 0 -17Z', '#e87c5c', { ...O, hi: '#ffe0b8', lo: '#9c3c4c', line: '#54202c', e: 3 }); fill(g, 'E0 0 5 5', '#54202c'); fill(g, 'E-7 -8 5 3', '#ffffff', 0.85); },
  m15bstamp: (g) => { shape(g, 'E0 -20 8 7', '#c87848', { ...O, line: '#4c2418' }); shape(g, 'M-5 -15L5 -15L8 2L-8 2Z', '#c87848', { ...O, hi: '#f8c898', lo: '#7c3c34', line: '#4c2418' }); shape(g, 'M-17 2L17 2L18 13L-18 13Z', '#e8a868', { ...O, line: '#4c2418' }); shape(g, 'M-17 13L17 13L16 19L-16 19Z', '#e85c5c', { ...T, line: '#6c1c2c' }); },
  m15bmaru: (g) => { shape(g, 'E0 0 20 20', '#ff7a6a', { ...O, hi: '#ffb0a0', lo: '#c83c4c', line: '#8c2434', e: 1 }); fill(g, 'E0 0 15.6 15.6', '#fff4ec'); fill(g, 'M-9 0L-5 -4L-1 1L7 -8L11 -4L-1 9Z', '#e8483c'); },
  m15bmemo: (g) => { shape(g, 'M-15 -19L13 -21L16 18L-13 20Z', '#fffcec', { ...T, lo: '#d8ccac', line: '#6c5c44' }); for (let i = 0; i < 5; i++) line(g, `M-9 ${-12 + i * 6}L${8 - (i % 2) * 5} ${-13 + i * 6}`, i % 2 ? '#e86a5a' : '#6c7ca4', 1.8); },
  m15bhasami: (g) => { both((s) => { g.save(); g.rotate(s * 0.32); shape(g, 'M-3 2L3 2L2 -27Q0 -30 -2 -27Z', '#e4ecf4', { ...O, lo: '#8ca4bc', line: INKB }); shape(g, `E${-s * 2} 14 6 9`, '#ff9a5a', { ...O, line: '#6c3018' }); fill(g, `E${-s * 2} 14 2.8 5`, '#6c3018'); g.restore(); }); shape(g, 'E0 2 3 3', '#ffe08c', { ...T, line: GOLD }); },
  m15bki: (g) => { shape(g, 'M-4 6L4 6L5 22L-5 22Z', '#8c6444', { ...T, line: '#3c2418' }); shape(g, 'E0 -6 19 18', '#58a85c', { ...O, hi: '#c8f498', lo: '#2c6c48', line: '#1c4438', e: 3.4 }); for (const [x, y] of [[-7, -11], [6, -14], [9, -1], [-4, 1]]) fill(g, `E${x} ${y} 2.4 2`, '#d8ff9c', 0.8); both((s) => eye1(g, s * 6, -5, 2.2)); line(g, 'M-3 1Q0 4 3 1', '#1c4438', 1.6); },
  m15bmitsu: (g) => { shape(g, 'M-13 -8Q-16 16 -8 19L8 19Q16 16 13 -8Z', '#ffc04c', { ...O, hi: '#fff0a8', lo: '#d0782c', line: GOLD, e: 3 }); shape(g, 'M-15 -15L15 -15L15 -8L-15 -8Z', '#fff4d8', { ...T, line: GOLD }); fill(g, 'M-6 -8Q-7 4 -3 5Q0 4 -1 -8Z', '#fff4b0', 0.9); fill(g, 'E4 6 4 4', '#ff8ab0'); },
  m15bmoufu: (g) => { shape(g, 'M-26 -8Q-13 -17 0 -10Q13 -17 26 -8L24 13Q17 7 12 14Q6 8 0 14Q-6 8 -12 14Q-17 7 -24 13Z', '#d8ccf0', { ...O, hi: '#ffffff', lo: '#9484bc', line: INK, e: 3 }); for (const [x, y] of [[-14, -1], [0, 1], [14, -1]]) fill(g, `M${x} ${y - 3}L${x + 1.4} ${y - 0.6}L${x + 4} ${y}L${x + 1.4} ${y + 1}L${x} ${y + 4}L${x - 1.4} ${y + 1}L${x - 4} ${y}L${x - 1.4} ${y - 0.6}Z`, '#fff0a0'); },
  // 数字の 札
  m15bn10: num('10'), m15bn7: num('7'), m15bn4: num('4'), m15bn1: num('1', '#ffd0a0'), m15bn0: num('0', '#ffffff', '#c8502c'), m15bnq: num('？', '#d8c8ff'), m15bn35: num('35', '#c8f4ff', '#1c4c6c'), m15bn88: num('88', '#c8f4ff', '#1c4c6c'),
};
Object.assign(PROPS, PROPS_M15B);

const lampAt = (g, x, y, r) => { glow(g, x, y, r * 5, '#ffd890', 0.35); fill(g, `E${x} ${y} ${r} ${r}`, '#fff0c0'); };
Object.assign(BG, {
  // ゆりかごの 間: うす暗い 丸い 天じょう・だいだい色の 明かり・ならんだ ゆりかご
  m15bkago: (g) => {
    skyFill(g, [[0, '#2c2c5c'], [0.45, '#544c84'], [0.7, '#c89c8c']]); for (let i = 0; i < 5; i++) line(g, `M${-20 + i * 74} 100Q${i * 64 + 0} 10 128 -6`, '#7c70a8', 3, 0.5);
    for (let i = 0; i < 7; i++) lampAt(g, 20 + i * 36, 26 + (i % 2) * 12, 3); ground(g, 98, '#8c7898', '#3c3460');
    for (let i = 0; i < 7; i++) { const x = 16 + i * 38, y = 92 + (i % 2) * 5; g.save(); g.translate(x, y); g.scale(0.62, 0.62); shape(g, 'M-20 0Q-18 17 0 17Q18 17 20 0Z', '#d8b088', { ...T, line: '#4c3440' }); shape(g, 'E0 -5 10 13', ['#fff0e0', '#d8f0e8', '#ffe0e8'][i % 3], { ...T, line: '#6c5468' }); fill(g, 'M-20 0L20 0L18 5L-18 5Z', '#f0d0a8'); g.restore(); }
  },
  // 船の 庭: 大きな 丸窓と 星・まん丸の 木
  m15bniwa: (g) => {
    skyFill(g, [[0, '#1c2c5c'], [0.5, '#3c6c94'], [0.72, '#c8e8cc']]); for (let i = 0; i < 26; i++) fill(g, `E${(i * 67) % 256} ${(i * 31) % 62} ${0.7 + (i % 3) * 0.4} ${0.7 + (i % 3) * 0.4}`, '#ffffff', 0.85);
    for (const x of [-10, 64, 138, 212, 286]) line(g, `M${x} 100Q${x} 20 ${x + 37} 4`, '#8cb4c4', 4, 0.8); line(g, 'M0 66L256 66', '#8cb4c4', 2.4, 0.7);
    for (let i = 0; i < 9; i++) { const x = 6 + i * 31, r = 13 + (i % 3) * 3; fill(g, `M${x - 2} 86L${x + 2} 86L${x + 2} 102L${x - 2} 102Z`, '#6c5040'); fill(g, `E${x} ${84 - r * 0.4} ${r} ${r}`, i % 2 ? '#3c8c5c' : '#4ca068'); fill(g, `E${x - r * 0.3} ${84 - r * 0.8} ${r * 0.4} ${r * 0.3}`, '#a8e08c', 0.7); }
    ground(g, 98, '#84c47c', '#2c6454'); for (let i = 0; i < 24; i++) fill(g, `E${(i * 53) % 260} ${104 + ((i * 17) % 36)} 2 1.6`, ['#ffd0e0', '#fff0a0', '#ffffff'][i % 3], 0.9);
  },
});
