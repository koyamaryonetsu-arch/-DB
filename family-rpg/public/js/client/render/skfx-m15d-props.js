// 第5部 第3章 第4幕「名前をよぶ」: 魔物・ボスの 技の「小物」と 景色（書きかたは skfx-m15c-props.js と おなじ。名前は m15d〜）※ ネタバレ注意
// ・景色（BG）: 星の 甲板（m15dkanpan。夜空と、こけの 生えた 甲板）・静かな 時（m15dshizu。同じ 所の、明かりを 落とした 色）
import { mixHex, shape as shape0, fill, line, skyFill, ground, glow } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const INK = '#24283c', WOOD = '#5c3420', IRON = '#b4d0d0', MOSS = '#7cb860';
const word = (g, s, y, size, ink) => { g.save(); g.fillStyle = ink; g.font = `900 ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, y); g.restore(); };
const card = (g, c = '#fffaf0', ln = '#5c6478') => { shape(g, 'M-13 -20L13 -20Q16 -20 16 -17L16 17Q16 20 13 20L-13 20Q-16 20 -16 17L-16 -17Q-16 -20 -13 -20Z', c, { ...O, lo: '#cfd4dc', line: ln, e: 2 }); fill(g, 'E0 -14.6 2.4 2.4', ln); line(g, 'M-12 -8L12 -8M-12 14L12 14', '#a8b4c8', 1.2); };
const moss = (g, l) => { for (const [x, y, r] of l) shape(g, `E${x} ${y} ${r} ${r * 0.62}`, MOSS, { ...T, hi: '#d0f0a0', lo: '#4c8450', line: '#2c5438' }); };

export const PROPS_M15D = {
  // ───── フダヒラリ（右むき。こまかい 絵が 使えない 時）─────
  m15dhira: (g) => { both((s) => shape(g, `M${s * 14} -4Q${s * 26} -14 ${s * 25} -2Q${s * 24} 6 ${s * 14} 6Z`, '#e4ecf8', { ...T, line: INK })); card(g); both((s) => { eye1(g, s * 5 + 2, -1, 2.4); cheek(g, s * 10 + 1, 4); }); line(g, 'M0 5Q2 8 4 5', INK, 1.5); },
  // ───── 番号の 札 ─────
  m15dfuda: (g) => { card(g); word(g, '番', 3.6, 17, '#3c4c78'); },
  m15dfudaL: (g) => { shape(g, 'M-13 -20L2 -20L-3 -10L3 -2L-4 8L1 20L-13 20Q-16 20 -16 17L-16 -17Q-16 -20 -13 -20Z', '#fffaf0', { ...O, lo: '#cfd4dc', line: '#5c6478', e: 2 }); },
  m15dfudaR: (g) => { shape(g, 'M2 -20L13 -20Q16 -20 16 -17L16 17Q16 20 13 20L1 20L-4 8L3 -2L-3 -10Z', '#fffaf0', { ...O, lo: '#cfd4dc', line: '#5c6478', e: 2 }); },
  m15dura: (g) => { card(g, '#ffffff'); fill(g, 'M0 8Q-10 0 -6 -5Q-2 -8 0 -3Q2 -8 6 -5Q10 0 0 8Z', '#ff9aa4'); },
  m15dzero: (g) => { shape(g, 'E0 0 19 19', '#fff4d0', { ...O, hi: '#ffffff', lo: '#d8b878', line: WOOD, e: 2 }); word(g, '0', 1.6, 25, '#5c4a3c'); },
  // ───── ゼロバン: 機械の 竜の 頭（左むきに つつく）・鉄の 羽 ─────
  m15dhead: (g) => {
    g.translate(-3, 4); g.scale(0.86, 0.86);
    shape(g, 'M8 -4Q22 -10 27 -26L34 -22Q32 0 16 10Z', '#a0bec2', { ...O, line: INK, e: 2.4 }); for (const [a, b] of [[27, -16], [24, -8], [18, -1]]) line(g, `M${a - 6} ${b - 3}L${a + 5} ${b + 3}`, '#4c6474', 1.6);
    shape(g, 'M-28 3Q-28 -5 -17 -7Q-8 -18 6 -16Q18 -13 18 -1Q17 10 4 12L-20 12Q-28 11 -28 3Z', IRON, { ...O, hi: '#eafaf8', lo: '#7c9ca8', line: INK, e: 3 }); line(g, 'M-26 5Q-12 8 4 5', INK, 1.6); fill(g, 'E-23 -1 1.6 1.2', INK); cheek(g, 6, 4, 3);
    shape(g, 'E-1 -5 6.4 6.4', '#fffbe8', { ...T, hi: '#ffffff', lo: '#f4e4b8', line: INK }); fill(g, 'E-2.4 -4.6 2.2 2.8', '#4c5468'); fill(g, 'E-3.4 -6.4 1.1 1.2', '#ffffff'); line(g, 'M-8 -12Q-1 -15 5 -11', '#54707c', 2);
    moss(g, [[5, -16, 7], [13, -12, 5], [24, -20, 4]]); shape(g, 'E3 -21 2.4 2.4', '#ffffff', { ...T, line: '#2c5438' }); fill(g, 'E3 -21 1 1', '#ffd040');
  },
  m15dhane: (g) => { shape(g, 'M-26 18Q-24 -16 8 -25Q26 -25 28 -16Q18 -14 20 -7Q9 -7 11 1Q-1 1 1 9Q-12 8 -26 18Z', IRON, { ...O, hi: '#eafaf8', lo: '#7c9ca8', line: INK, e: 3 }); for (const d of ['M-20 9Q-6 -10 22 -17', 'M-14 7Q-2 -4 14 -8', 'M-14 9Q-6 3 4 1']) line(g, d, '#5c7884', 1.8); moss(g, [[-14, -6, 6], [-3, -16, 5]]); },
  m15dkoke: (g) => moss(g, [[-6, 3, 9], [7, 4, 8], [1, -4, 8]]),
  // ───── ゆりかご（毛布から、相棒の しっぽの 先だけ）─────
  m15dyuri: (g) => {
    shape(g, 'M13 -8Q25 -12 24 -23Q28 -26 30 -20Q30 -5 16 0Z', '#f8a848', { ...O, hi: '#ffe09c', lo: '#c06c30', line: '#6a3420' }); fill(g, 'M24 -23Q28 -26 30 -20L25 -17Z', '#46aa98');
    shape(g, 'M-26 -4Q-14 -17 2 -12Q16 -13 25 -3L24 5L-26 5Z', '#d8ccf0', { ...O, hi: '#ffffff', lo: '#9484bc', line: INK, e: 3 }); for (const [x, y] of [[-14, -5], [0, -6], [13, -4]]) fill(g, `E${x} ${y} 2.4 2`, '#ffffff', 0.85);
    shape(g, 'M-29 1L29 1Q28 17 14 20L-14 20Q-28 17 -29 1Z', '#c08850', { ...O, hi: '#f4cc90', lo: '#80502c', line: WOOD, e: 3 }); line(g, 'M-26 7L26 7M-22 13L22 13', '#8c5c34', 1.6); shape(g, 'M-24 22Q0 31 24 22L26 25Q0 35 -26 25Z', '#a06c3c', { ...T, line: WOOD });
  },
  // 小さな 声「きゅ」（丸い ふきだしと 音符）
  m15dkyu: (g) => { shape(g, 'M-22 -4Q-22 -18 0 -18Q22 -18 22 -4Q22 9 0 9Q-4 9 -7 8.6L-15 17L-14 6Q-22 3 -22 -4Z', '#ffffff', { ...O, lo: '#ffe8c8', line: '#a05c28', e: 2 }); g.save(); g.translate(0, 0); word(g, 'きゅ', -4, 15, '#d06820'); g.restore(); },
  // ───── 助けに 来る 友だち（戦いの 姿の 絵が ない 2人の しるし）─────
  m15dkubi: (g) => { g.scale(0.86, 0.86); shape(g, 'M2 34Q-2 6 -8 -8Q-12 -20 -4 -27Q8 -33 20 -27Q29 -23 27 -17Q23 -12 10 -13Q10 4 22 34Z', '#6cb4c8', { ...O, hi: '#dcf8f4', lo: '#3c7894', line: '#1c3c54', e: 3 }); fill(g, 'M8 34Q4 10 6 -9L10 -13Q10 4 22 34Z', '#f4ecd0', 0.9); for (const [x, y, r] of [[-3, -4, 3], [0, 8, 3.4], [3, 21, 4]]) fill(g, `E${x} ${y} ${r} ${r * 0.8}`, '#4890ac', 0.8); eye1(g, 9, -23, 3); cheek(g, 16, -18); line(g, 'M17 -15Q22 -14 25 -17', '#1c3c54', 1.6); },
  m15dtaiko: (g) => { g.scale(0.9, 0.9); shape(g, 'M-20 -8L20 -8Q24 6 18 20L-18 20Q-24 6 -20 -8Z', '#d86848', { ...O, hi: '#ffb890', lo: '#8c3438', line: WOOD, e: 3 }); line(g, 'M-20 -4L-10 18L0 -4L10 18L20 -4', '#ffe8a8', 2.4); shape(g, 'E0 -9 21 7', '#fff0d0', { ...O, line: WOOD }); both((s) => { line(g, `M${s * 26} -30L${s * 9} -13`, '#8c5c34', 3.4); shape(g, `E${s * 8} -12 3.6 3.2`, '#fffaf0', { ...T, line: WOOD }); }); },
};
Object.assign(PROPS, PROPS_M15D);

const star = (g, x, y, r, c, a = 1) => { fill(g, `M${x} ${y - r}L${x + r * 0.26} ${y - r * 0.26}L${x + r} ${y}L${x + r * 0.26} ${y + r * 0.26}L${x} ${y + r}L${x - r * 0.26} ${y + r * 0.26}L${x - r} ${y}L${x - r * 0.26} ${y - r * 0.26}Z`, c, a); };
const deck = (top, mid, low, wood, dark, k) => (g) => {
  skyFill(g, [[0, top], [0.5, mid], [0.78, low]]); glow(g, 128, 98, 150, '#ffe8c0', 0.2 * k);
  for (let i = 0; i < 26; i++) star(g, (i * 67 + 13) % 256, 6 + (i * 29) % 74, 1.6 + (i % 4) * 0.8, i % 3 ? '#ffffff' : '#ffe8a8', (0.5 + (i % 3) * 0.2) * k);
  ground(g, 98, wood, dark); for (let i = -6; i < 8; i++) line(g, `M${128 + i * 22} 98L${128 + i * 46} 146`, mixHex(dark, '#101830', 0.2), 1.4, 0.7); line(g, 'M0 98L256 98', '#e8c890', 2.4, 0.7 * k);
  for (let i = 0; i < 7; i++) { line(g, `M${10 + i * 40} 98L${10 + i * 40} 84`, '#a88458', 3, 0.9); fill(g, `E${10 + i * 40} 83 3 2.6`, '#e8c890', 0.9); } line(g, 'M0 86L256 86', '#a88458', 2.4, 0.9);
  for (const [x, y, r] of [[22, 108, 12], [226, 112, 14], [70, 134, 10], [196, 138, 9]]) fill(g, `E${x} ${y} ${r} ${r * 0.34}`, '#7cb860', 0.75); for (const [x, y] of [[20, 106], [230, 110], [72, 132]]) { fill(g, `E${x} ${y} 2.2 2`, '#ffffff'); fill(g, `E${x} ${y} 0.8 0.8`, '#ffd040'); }
};
Object.assign(BG, {
  m15dkanpan: deck('#1c2c64', '#4c5ca4', '#b498c8', '#a8805c', '#5c4450', 1),
  m15dshizu: deck('#28345c', '#4a5684', '#7c7ca4', '#7c6c68', '#48405c', 0.7),
});
