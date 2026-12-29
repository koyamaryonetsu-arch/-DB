// 第6部 第2章 第1幕: ねこそぎ・ながあめの 戦いの「画面の 小物」（書きかたは skfx-m19-props.js と おなじ。名前は m20〜）※ ネタバレ注意
// ・三つの 芽: m20me 芽 → m20tsubomi つぼみ → m20mi 実（根もとは y 27。土の 上に 置く）
// ・空の 印: m20ko 小雨（点・うすい 雲）／ m20zaa どしゃ降り（たての 線・下が 重い 雲）／ m20kami 雷（枝分かれの 稲妻・とがる 雲）／ m20hare 晴れ間（雲の 切れ目から 下へ ひろがる 光）
//     色を 消しても 形で 分かる。今・次・その次は 大きさで（m20 … の 形は おなじ）
// ・m20kasa 開いた かさ（下に 2人 入る はば）・m20kasatoji すぼんだ かさ・m20kabu 手のひらの かぶ
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS, BOX } from './skfx-k1-props.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const INK = '#1c1a1c', O = { lw: 0.9, e: 1.6, line: INK }, T = { lw: 0.7, e: 0.8, line: INK };
const SOIL = '#6c4f3a', STEM = '#6f9a4a', LEAF = '#5c8c4c', RAIN = '#dcf0f8';
const rod = (g, d, w, c, k = INK) => { line(g, d, k, w + 1.8); line(g, d, c, w); };
const leaf = (g, x, y, r, s = 1, c = LEAF) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); shape(g, 'M0 0Q6 -9 20 -3Q26 0 22 1Q8 9 0 0Z', c, T); line(g, 'M1 0Q11 -2 21 -0.6', '#cfe0a0', 1); for (const u of [6, 11, 16]) { line(g, `M${u} -1L${u + 3.4} -4.4`, '#cfe0a0', 0.6, 0.7); line(g, `M${u} -1L${u + 3} 2.4`, '#34543a', 0.6, 0.6); } g.restore(); };
// 土の もり上がりと、下へ のびた ひげ（ねこそぎが 植えた しるし）
const soil = (g) => { for (const [a, b] of [[-14, -30], [14, 31], [-5, -14], [6, 13]]) line(g, `M${a} 25Q${(a + b) / 2} 22 ${b} 29`, '#c4b498', 1.6); shape(g, 'M-24 29Q-19 20 -8 19Q2 16 11 19.6Q20 21 25 29Q0 32 -24 29Z', SOIL, { ...O, hi: '#a4836a', lo: '#3a281e' }); for (const [x, y, r] of [[-13, 25, 2.2], [3, 23, 1.8], [14, 26, 2]]) fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#93765c', 0.8); };
// 雲: こぶを ならべた 形。k … 下の ふち
const cloud = (g, d, c, hi, lo) => { shape(g, d, c, { ...O, hi, lo, e: 3 }); };
const drop = (g, x, y, r) => { shape(g, `M${x} ${y - r * 1.7}Q${x + r * 1.1} ${y - r * 0.2} ${x + r * 0.9} ${y + r * 0.4}Q${x} ${y + r * 1.5} ${x - r * 0.9} ${y + r * 0.4}Q${x - r * 1.1} ${y - r * 0.2} ${x} ${y - r * 1.7}Z`, RAIN, { ...T, hi: '#ffffff', lo: '#6c9cb4' }); };
const panel = (x0, x1, top, y) => `M0 ${top}Q${x0 * 0.62} ${top + 3} ${x0} ${y}Q${(x0 + x1) / 2} ${y - 5} ${x1} ${y}Q${x1 * 0.62} ${top + 3} 0 ${top}Z`;

export const PROPS_M20 = {
  m20me: (g) => { rod(g, 'M0 21Q-1.4 14 0.6 6', 2.6, STEM); leaf(g, 0.4, 7, -0.5, 0.74); g.save(); g.scale(-1, 1); leaf(g, -0.4, 7, -0.62, 0.66, '#6f9c54'); g.restore(); soil(g); },
  m20tsubomi: (g) => { rod(g, 'M0 22Q-3 8 1 -7', 3, STEM); leaf(g, -0.8, 11, -0.24, 0.92); g.save(); g.scale(-1, 1); leaf(g, 1, 6, -0.34, 0.86, '#6f9c54'); g.restore(); shape(g, 'M1 -29Q9.6 -20 9 -12Q7 -4 1 -4.6Q-6.6 -4 -7.8 -12Q-8 -20 1 -29Z', '#d8c4b0', { ...O, hi: '#fbf0de', lo: '#94707a' }); line(g, 'M1 -27Q-4.6 -17 -1 -6M1 -27Q6.4 -18 4 -6', '#a47c84', 1.1, 0.8); shape(g, 'M-8.2 -13Q-6 -3 1 -2.6Q8 -3 9.6 -13Q5 -8 3.6 -13Q1 -7 -2 -13Q-4 -8 -8.2 -13Z', STEM, T); soil(g); },
  m20mi: (g) => { rod(g, 'M0 22Q-4 8 2 -4Q6 -14 0 -21', 3.4, STEM); leaf(g, -1.6, 13, -0.1, 1); g.save(); g.scale(-1, 1); leaf(g, 1.4, 9, -0.2, 0.96, '#6f9c54'); g.restore(); leaf(g, 2, -21, -0.7, 0.7); shape(g, 'E0 -9 14.6 13.6', '#c8603c', { ...O, hi: '#f8bc7c', lo: '#742c28', e: 2.6 }); fill(g, 'E-5 -15 4.2 2.6', '#fff0d0', 0.75); line(g, 'M9 -17Q13 -9 8.6 0', '#7c2c28', 1.4, 0.5); shape(g, 'M-9 -20Q-3 -18.6 0 -23Q3 -18.6 9.6 -20.4Q5 -15.4 0.4 -17Q-5 -15 -9 -20Z', LEAF, T); soil(g); },
  // 空の 印
  m20ko: (g) => { cloud(g, 'M-26 2Q-33 -4 -27 -11Q-26 -19 -17 -18Q-12 -27 -2 -24Q8 -28 13 -19Q23 -21 25 -12Q33 -8 27 0Q22 5 14 2.6Q4 6 -6 2.8Q-18 6 -26 2Z', '#c4d2da', '#ffffff', '#7c90a2'); line(g, 'M-14 -10Q-7 -17 1 -12Q8 -6 2 -3.4', '#7c90a2', 1.6, 0.7); for (const [x, y] of [[-17, 13], [-5, 18], [8, 12], [19, 18], [-11, 26], [3, 27], [14, 26]]) drop(g, x, y, 2.3); },
  m20zaa: (g) => { for (let i = 0; i < 11; i++) { const x = -25 + i * 5, y = 6 + hash(i * 7) * 6; line(g, `M${x} ${y}L${x - 0.6} ${y + 15 + hash(i * 3) * 6}`, INK, 3.6); } for (let i = 0; i < 11; i++) { const x = -25 + i * 5, y = 6 + hash(i * 7) * 6; line(g, `M${x} ${y}L${x - 0.6} ${y + 15 + hash(i * 3) * 6}`, i % 3 ? '#a8cce0' : '#f0faff', 2); } cloud(g, 'M-29 0Q-34 -9 -27 -14Q-24 -24 -14 -22Q-6 -30 4 -25Q14 -29 19 -20Q30 -19 30 -9Q33 -1 27 3Q25 11 19 4Q16 14 9 6Q4 16 -3 6Q-9 15 -15 5Q-22 12 -24 3Q-28 4 -29 0Z', '#5c6c84', '#a8b8c8', '#262f42'); line(g, 'M-15 -9Q-7 -18 3 -12Q9 -5 2 -2', '#262f42', 1.8, 0.7); },
  m20kami: (g) => { cloud(g, 'M-27 1Q-35 -6 -28 -12L-32 -24Q-22 -21 -18 -18L-13 -31Q-5 -26 -3 -22L5 -34Q10 -26 11 -21L23 -29Q23 -20 22 -16Q32 -14 30 -5Q29 3 19 3Q8 7 -4 3.4Q-18 7 -27 1Z', '#4c587c', '#a4acd4', '#1e2440'); fill(g, 'E1 -9 11 6.6', '#d0ccff', 0.4); fill(g, 'E1 -9 6 3.6', '#f4f0ff', 0.6); const Z = 'M1 -9L-3 3L3 8L-3 17L1 20L-3 30M3 8L11 13L10 20M-3 3L-12 9L-12 15L-18 20M1 20L7 27'; line(g, Z, '#2c2c5c', 4); line(g, Z, '#b8b4f4', 2.6); line(g, Z, '#ffffff', 1.3); },
  m20hare: (g) => { for (const [d, a] of [['M-4 -7L5 -7L-9 30L-27 30Z', 0.62], ['M-3 -7L6 -7L8 30L-7 30Z', 0.8], ['M0 -7L7 -7L27 30L11 30Z', 0.62]]) fill(g, d, '#fff2bc', a); line(g, 'M-4.4 -4L-27 30M7 -4L27 30', '#c8a850', 1, 0.7); cloud(g, 'M-6 2Q-14 5 -22 2Q-34 1 -31 -8Q-32 -17 -22 -17Q-18 -26 -8 -23Q-4 -22 -5 -17Q-9 -13 -4 -10Q-9 -4 -6 2Z', '#e4eaee', '#ffffff', '#9cb0be'); cloud(g, 'M9 2Q18 6 25 1Q34 -1 31 -9Q31 -18 22 -17Q16 -25 9 -21Q4 -18 8 -14Q4 -9 9 -6Q6 -2 9 2Z', '#e4eaee', '#ffffff', '#9cb0be'); },
  // かさ: ふちは 6まい。古い 帆ぬのを はった 物
  m20kasa: (g) => { rod(g, 'M0 -20L0 22Q0 28 5 28Q9.6 28 9.4 23', 2.4, '#a88458'); for (const [a, b, c] of [[-40, -27, '#6c7f96'], [27, 40, '#6c7f96'], [-27, -9, '#8ea2b6'], [9, 27, '#8ea2b6'], [-9, 9, '#a4b6c6']]) shape(g, panel(a, b, -26, 1), c, { ...O, hi: mixHex(c, '#ffffff', 0.45), lo: '#38465c' }); shape(g, 'M-22 -14L-13 -18L-10 -9L-19 -6Z', '#d8c8b0', T); line(g, 'M-20 -13L-18 -10M-12 -15L-13 -11M-19 -15L-14 -17', '#4c4238', 0.9); rod(g, 'M0 -26L0 -32', 2, '#a88458'); for (const x of [-40, -27, -9, 9, 27, 40]) fill(g, `E${x} 1.6 1.4 1.4`, '#ece4d0'); },
  m20kasatoji: (g) => { rod(g, 'M0 -20L0 22Q0 28 5 28Q9.6 28 9.4 23', 2.4, '#a88458'); shape(g, 'M0 -28Q-6 -8 -7.6 14L-3.6 11L0 15L3.6 11L7.6 14Q6 -8 0 -28Z', '#8ea2b6', { ...O, lo: '#38465c' }); line(g, 'M0 -26L-3.6 11M0 -26L3.6 11', '#38465c', 1.1, 0.7); rod(g, 'M-6.4 2Q0 5 6.4 2', 1.6, '#c8b088'); rod(g, 'M0 -27L0 -33', 2, '#a88458'); },
  m20kabu: (g) => { for (const [r, s] of [[-2.2, 1], [-1.5, 1.06], [-0.86, 1]]) leaf(g, 0, 0, r, s); shape(g, 'M-17 8Q-18 -5 0 -5Q18 -5 17 8Q14 19 3 21.6Q1 27 4 31Q-3 28 -3 21.6Q-14 19 -17 8Z', '#e4dac6', { ...O, hi: '#fffaf0', lo: '#96887a', e: 2.4 }); fill(g, 'M-11 -3.4Q0 -7 11 -3.4Q5 0.4 0 -0.4Q-6 0.6 -11 -3.4Z', '#b88a8e', 0.7); line(g, 'M-12 9Q-4 12 3 10M2 16Q8 16 11 13', '#96887a', 1, 0.7); },
};
Object.assign(PROPS, PROPS_M20);
for (const k of Object.keys(PROPS_M20)) BOX[k] = k === 'm20kasa' ? 88 : 72; // ±25 より 大きく 描いて ある
