// 第5部 第3章 第3幕「名前が消える朝」: 魔物・ボスの 技の「小物」と 景色（書きかたは skfx-m15b-props.js と おなじ。名前は m15c〜）※ ネタバレ注意
// ・景色（BG）: 番号の 大地（m15cshiro。ぬる前の ぬり絵 … うすい 線と 白い 紙の 色）・海岸の 空（m15csora）
import { mixHex, shape as shape0, fill, line, skyFill, ground, glow } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const INK = '#2c2438', WOOD = '#5c3420';
const word = (g, s, y, size, ink) => { g.save(); g.fillStyle = ink; g.font = `900 ${size}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, y); g.restore(); };
const bow = (g, y, c = '#ff6a7a') => { both((s) => shape(g, `M0 ${y}Q${s * 8} ${y - 11} ${s * 14} ${y - 6}Q${s * 15} ${y + 3} 0 ${y}Z`, c, { ...T, line: '#7c1c34' })); shape(g, `E0 ${y - 1} 3 3`, '#ffb0b8', { ...T, line: '#7c1c34' }); };
// 荷物（色ちがい）
const parcel = (c, tape) => (g) => { shape(g, 'M-18 -12L18 -12L18 17L-18 17Z', c, { ...O, line: WOOD, e: 2.4 }); fill(g, 'M-3 -12L3 -12L3 17L-3 17Z', tape); fill(g, 'M-18 0L18 0L18 5L-18 5Z', tape, 0.85); line(g, 'M-15 -9L-7 -9', '#ffffff', 1.6, 0.8); };

export const PROPS_M15C = {
  // ───── コヅツミ（右むき。こまかい 絵が 使えない 時）─────
  m15ctsutsu: (g) => { both((s) => shape(g, `E${s * 8} 20 5 4`, '#c88858', { ...T, line: WOOD })); shape(g, 'M-19 -10Q0 -13 19 -10L18 17Q0 20 -18 17Z', '#e8b478', { ...O, hi: '#fff0d0', lo: '#b06c48', line: WOOD, e: 3 }); fill(g, 'M-4 -11.6L4 -11.6L4 -1L-4 -1Z', '#ff8a94'); bow(g, -13); both((s) => { eye1(g, s * 7 + 2, 4, 2.8); cheek(g, s * 13 + 1, 9, 2.8); }); line(g, 'M0 9Q2 12 5 9', INK, 1.6); shape(g, 'M-15 -6L-8 -7L-8 -2L-15 -1Z', '#ffffff', { ...T, line: WOOD }); },
  // ───── 運び手の 小物 ─────
  m15chako: parcel('#e0a868', '#fff0c8'), m15chako2: parcel('#8cc4e0', '#ffffff'), m15chako3: parcel('#f0a0a8', '#fff4d8'),
  // 開いた つめ（上から つるす。指 3本）
  m15ctsume: (g) => { shape(g, 'M-5 -28L5 -28L5 -14L-5 -14Z', '#8c9cb4', { ...T, line: INK }); shape(g, 'E0 -11 12 8', '#ffc04c', { ...O, line: WOOD, e: 2.4 }); for (const s of [-1, 1]) shape(g, `M${s * 7} -9Q${s * 24} -4 ${s * 21} 13Q${s * 18} 22 ${s * 9} 23Q${s * 15} 14 ${s * 13} 6Q${s * 10} -2 ${s * 3} -4Z`, '#c4d0e4', { ...O, hi: '#ffffff', lo: '#7084a4', line: INK, e: 2.2 }); shape(g, 'M-4 -5L4 -5L4 9Q0 15 -4 9Z', '#dce4f0', { ...T, line: INK }); fill(g, 'E-4 -13 4 2.4', '#ffffff', 0.85); },
  // 判子「受取」
  m15chanko: (g) => { shape(g, 'E0 -20 8 7', '#e85c5c', { ...O, line: '#6c1c2c' }); shape(g, 'M-6 -15L6 -15L9 8L-9 8Z', '#e85c5c', { ...O, hi: '#ffb0a0', lo: '#9c2c44', line: '#6c1c2c' }); shape(g, 'M-15 8L15 8L16 18L-16 18Z', '#fff0d8', { ...O, line: WOOD }); },
  m15cin: (g) => { shape(g, 'E0 0 20 20', '#e8483c', { ...O, line: '#8c2434', e: 1 }); fill(g, 'E0 0 16.4 16.4', '#fff4ec'); word(g, '荷物', 1.5, 14, '#d8382c'); },
  // 荷札
  m15cfuda: (g) => { shape(g, 'M-20 -9L12 -9L21 0L12 9L-20 9Z', '#fff4d0', { ...O, line: WOOD, e: 2 }); fill(g, 'E14 0 2.6 2.6', WOOD); g.save(); g.translate(-5, 0); word(g, '荷物', 1, 11, '#5c3420'); g.restore(); },
  // 呼ぶ 声（ふきだしに「！」と、名前の 線）
  m15ckoe: (g) => { shape(g, 'M-24 -14Q-24 -20 -18 -20L18 -20Q24 -20 24 -14L24 6Q24 12 18 12L-4 12L-14 21L-13 12L-18 12Q-24 12 -24 6Z', '#ffffff', { ...O, lo: '#d8e8f8', line: '#1c4c6c', e: 2 }); for (const [a, b, y] of [[-16, 6, -11], [-16, 0, -3]]) line(g, `M${a} ${y}L${b} ${y}`, '#ff8a4c', 4); line(g, 'M14 -14L14 -3', '#ff5a4c', 5); fill(g, 'E14 4 2.8 2.8', '#ff5a4c'); },
};
Object.assign(PROPS, PROPS_M15C);

const cloud = (g, x, y, k, a = 1) => { for (const [u, v, r] of [[-12, 0, 8], [0, -5, 11], [12, 0, 8]]) fill(g, `E${x + u * k} ${y + v * k} ${r * k} ${r * k * 0.8}`, '#ffffff', a); };
Object.assign(BG, {
  // 番号の 大地: 白い 紙の 色の 空と、線だけの 丘と 花
  m15cshiro: (g) => {
    skyFill(g, [[0, '#dce8f4'], [0.6, '#f4f4ec'], [0.75, '#fffaf0']]); const L = '#8c9cb0'; line(g, 'M-6 84Q40 44 92 82Q132 40 190 80Q226 56 264 78', L, 1.6, 0.7); line(g, 'M-6 95Q60 72 130 94Q190 74 264 92', L, 1.6, 0.7);
    ground(g, 98, '#f4f4ec', '#d0d8dc'); for (let i = 0; i < 14; i++) { const x = 8 + i * 19, y = 106 + (i * 7) % 28; line(g, `M${x} ${y}L${x} ${y - 9}`, L, 1.2, 0.7); for (let k = 0; k < 5; k++) line(g, `M${x} ${y - 9}L${(x + Math.cos(k * 1.257) * 4).toFixed(1)} ${(y - 9 + Math.sin(k * 1.257) * 4).toFixed(1)}`, L, 1.2, 0.7); }
    for (const [x, y, r] of [[36, 40, 7], [96, 26, 5], [170, 38, 8], [222, 22, 5]]) { fill(g, `E${x} ${y} ${r * 1.3} ${r}`, '#ffffff'); line(g, `M${x - r * 1.3} ${y}Q${x - r} ${y - r * 1.3} ${x} ${y - r}Q${x + r} ${y - r * 1.2} ${x + r * 1.3} ${y}Q${x + r} ${y + r} ${x} ${y + r}Q${x - r} ${y + r} ${x - r * 1.3} ${y}`, L, 1.3, 0.8); }
  },
  // 海岸の 空: 色の もどった 海の 上・白い 雲
  m15csora: (g) => {
    skyFill(g, [[0, '#4c9cdc'], [0.5, '#a8dcf4'], [0.75, '#fff4dc']]); glow(g, 214, 26, 60, '#fff8d0', 0.5); cloud(g, 44, 34, 1.3); cloud(g, 150, 22, 1); cloud(g, 224, 56, 1.1, 0.9); cloud(g, 96, 66, 0.8, 0.8);
    ground(g, 98, '#54b8d8', '#2c6ca4'); for (let i = 0; i < 12; i++) line(g, `M${(i * 47) % 250} ${104 + (i * 11) % 34}q6 -3 12 0`, '#e8fcff', 1.8, 0.7);
  },
});
