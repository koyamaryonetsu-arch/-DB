// 第6部 第1章 第2幕: 魔物・綱切り・声集めの 技の「小物」と 景色（書きかたは skfx-m16-props.js と おなじ。名前は m17〜）※ ネタバレ注意
// ・調子: ほどけた 綱・古い 鉄・海の 色の ガラス。かわいい 顔は かかない
// ・荷（m17taru・m17ishi）と びん（m17vial・A 攻め＝赤い 炎・H いやし＝緑の しずく・D 守り＝青い 丸い 盾）は、画面（battle-c18.js）でも、こまかい 絵（c18b_load・c18b_vial）が 無い 間の 代わりに 使う
// ・景色（BG）: 宙づりの 船団（m17sendan）・びんの 山（m17binyama）
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import './skfx-m16-props.js'; // いかり・板・手紙は 第1幕の 物

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const INK = '#161c28', IRON = '#8c98a4', ROPE = '#c8b48c', DROPE = '#7c6844', WOOD = '#7c5c44', DWOOD = '#4c3830', GLASS = '#8cc8c4', CORK = '#b08858';
const loop = (g) => { line(g, 'M0 -14Q-7 -20 0 -26Q7 -20 0 -14', DWOOD, 4.4); line(g, 'M0 -14Q-7 -20 0 -26Q7 -20 0 -14', ROPE, 2.6); };
// びん: 中みは 形でも 分かる（炎・しずく・盾）
const vial = (g, c, inner) => { shape(g, 'M-4.4 -23L4.4 -23L5 -17L-5 -17Z', CORK, { ...T, line: DWOOD }); shape(g, 'M-4 -18L4 -18L4.6 -10Q13 -6 13 4L12 21Q0 25 -12 21L-13 4Q-13 -6 -4.6 -10Z', c, { ...O, line: INK, e: 2.4 }); inner?.(); line(g, 'M-8.6 -2Q-10 6 -8.6 15', '#ffffff', 1.8, 0.75); };

export const PROPS_M17 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m17kagi: (g) => { g.scale(0.82, 0.82); line(g, 'M0 -34L0 -16', INK, 5); line(g, 'M0 -34L0 -16', ROPE, 3); shape(g, 'M-9 -18L9 -18L11 -4L-11 -4Z', WOOD, { ...O, line: INK, e: 2.4 }); shape(g, 'E0 -11 4.4 4.4', IRON, { ...T, line: INK }); line(g, 'M0 -4L0 6Q14 8 13 19Q10 31 -3 29Q-16 25 -13 13', INK, 8.4); line(g, 'M0 -4L0 6Q14 8 13 19Q10 31 -3 29Q-16 25 -13 13', IRON, 5.4); shape(g, 'M-17 15L-12 4L-8 15Z', IRON, { ...T, line: INK }); line(g, 'M4 8Q10 12 9 19', '#e4ecf4', 1.4); },
  m17uwagi: (g) => { g.scale(0.82, 0.82); line(g, 'M-20 -22Q0 -30 20 -22', DROPE, 2); shape(g, 'M-12 -20L-4 -23L0 -17L4 -23L12 -20L16 26L6 22L0 27L-7 22L-16 26Z', '#54606c', { ...O, hi: '#8c9ca8', lo: '#262c38', line: INK, e: 2.6 }); both((s) => shape(g, `M${s * 11} -19L${s * 25} -6L${s * 27} 10L${s * 20} 12L${s * 17} 0L${s * 11} -5Z`, '#4c5864', { ...T, line: INK })); fill(g, 'M-4 -22L0 -16L4 -22L3 -3L-3 -3Z', '#0c1018'); for (const y of [2, 9, 16]) fill(g, `E3.4 ${y} 1.4 1.4`, '#c8a860'); line(g, 'M-12 8L-7 8L-7 14L-12 14', '#262c38', 1); },
  m17ita: (g) => { g.scale(0.82, 0.82); shape(g, 'M-30 14L30 12L30 17L-30 19Z', WOOD, { ...T, line: DWOOD }); shape(g, 'M-24 2Q-28 -10 -18 -8Q-6 -14 8 -8Q14 -18 23 -12L29 -5L20 0Q18 7 16 12L11 12L10 4Q-2 7 -9 4L-13 12L-18 12L-17 3Z', '#a87c54', { ...O, hi: '#e0c498', lo: '#5c4030', line: INK, e: 2.6 }); line(g, 'M-22 0Q-34 -2 -30 -16', INK, 6); line(g, 'M-22 0Q-34 -2 -30 -16', '#a87c54', 3.6); fill(g, 'E21 -7.6 1.6 1.6', INK); line(g, 'M-10 -8L-11 0M-3 -9L-3 0M4 -8L5 0', '#5c4030', 1.4); },
  m17bin: (g) => { g.scale(0.9, 0.9); shape(g, 'M-4.4 -27L4.4 -27L5 -20L-5 -20Z', CORK, { ...T, line: DWOOD }); shape(g, 'M-4 -21L4 -21L5 -13Q20 -8 20 8Q19 24 0 25Q-19 24 -20 8Q-20 -8 -5 -13Z', '#5c7c9c', { ...O, hi: '#bcdcec', lo: '#1c2c48', line: INK, e: 2.6 }); fill(g, 'M-14 3Q-12 -5 -4 -3Q2 -9 9 -2Q16 0 13 7Q0 11 -14 3Z', '#28344c'); line(g, 'M2 6L-3 13L3 13L-2 21', '#ffe070', 2.4); fill(g, 'E-6 1 1.7 1.7', '#e8f8ff'); fill(g, 'E5 1 1.7 1.7', '#e8f8ff'); line(g, 'M-15 0Q-17 9 -12 17', '#ffffff', 1.8, 0.7); },
  m17yado: (g) => { g.scale(0.82, 0.82); g.translate(0, -2); for (const i of [0, 1, 2]) line(g, `M${2 + i * 6} 14L${6 + i * 8} 26`, '#a8543c', 3); shape(g, 'M-28 12Q-30 -12 -12 -18L-8 -24L4 -20Q14 -8 10 14Q-10 20 -28 12Z', GLASS, { ...O, hi: '#e4fcf4', lo: '#3c7480', line: INK, e: 2.6 }); fill(g, 'M-20 8Q-20 -6 -9 -10Q0 -2 0 11Z', '#a8543c', 0.5); shape(g, 'M4 2Q16 -4 21 6Q18 15 6 14Z', '#c86848', { ...T, line: INK }); shape(g, 'M17 6Q30 -6 32 6L25 7L32 13Q24 20 17 12Z', '#d87c58', { ...O, line: INK }); line(g, 'M14 0L16 -8M19 0L22 -7', INK, 1.6); fill(g, 'E16 -9 1.8 1.8', INK); fill(g, 'E22 -8 1.8 1.8', INK); line(g, 'M-22 -2Q-20 -11 -12 -13', '#ffffff', 1.8, 0.8); },
  m17tegami: (g) => { g.scale(0.84, 0.84); for (const [x, y, r] of [[-9, 20, -0.4], [9, 20, 0.3], [-12, 8, 0.2], [12, 9, -0.3], [-10, -4, -0.2], [11, -4, 0.3], [0, 14, 0.1], [0, 2, -0.1]]) { g.save(); g.translate(x, y); g.rotate(r); shape(g, 'M-10 -7L10 -7L10 7L-10 7Z', '#ece4cc', { ...T, lo: '#a89c80', line: INK, e: 1.4 }); line(g, 'M-10 -7L0 1L10 -7', '#8c806c', 0.9); g.restore(); } shape(g, 'M-12 -26L12 -26L13 -8L-13 -8Z', '#f4eedc', { ...O, line: INK, e: 2.4 }); line(g, 'M-8 -20L6 -20M-8 -16L2 -16', '#5c6c8c', 1.4, 0.5); fill(g, 'E-4 -13 1.7 1.7', INK); fill(g, 'E5 -13 1.7 1.7', INK); shape(g, 'M7 -25L11 -25L11 -20L7 -20Z', '#a84838', { ...T }); },
  // ───── 綱切り ─────
  m17ha: (g) => { shape(g, 'M-4 -30Q8 -16 7 6L-3 8Q-8 -10 -4 -30Z', IRON, { ...O, hi: '#eef4fa', lo: '#465060', line: INK, e: 2.4 }); line(g, 'M-3 -26Q6 -12 5 5', '#ffffff', 1, 0.8); line(g, 'E1 18 7 8', INK, 6); line(g, 'E1 18 7 8', '#7c5038', 3.4); shape(g, 'E1 7 3 3', '#c8a860', { ...T, line: INK }); },
  m17hasami: (g) => { both((s) => { shape(g, `M0 6L${s * 8} -6Q${s * 17} -18 ${s * 15} -30Q${s * 4} -20 ${s * -4} 2Z`, IRON, { ...O, hi: '#eef4fa', lo: '#465060', line: INK, e: 2.2 }); line(g, `E${s * 9} 18 6.4 7.4`, INK, 5.6); line(g, `E${s * 9} 18 6.4 7.4`, '#7c5038', 3.2); }); shape(g, 'E0 3 3.6 3.6', '#c8a860', { ...T, line: INK }); },
  m17taru: (g) => { loop(g); shape(g, 'M-14 -13Q0 -17 14 -13Q19 4 14 21Q0 25 -14 21Q-19 4 -14 -13Z', WOOD, { ...O, hi: '#c89c70', line: INK, e: 2.4 }); line(g, 'M-6 -14Q-8 4 -6 22M6 -14Q8 4 6 22', DWOOD, 1.2); for (const y of [-7, 14]) { line(g, `M-16.4 ${y}Q0 ${y + 4} 16.4 ${y}`, INK, 4.4); line(g, `M-16.4 ${y}Q0 ${y + 4} 16.4 ${y}`, IRON, 2.6); } },
  m17ishi: (g) => { loop(g); shape(g, 'M-15 -8L-5 -14L10 -12L18 -1L16 15L4 23L-11 21L-18 8Z', '#7c848c', { ...O, line: INK, e: 2.4 }); line(g, 'M-17 6L17 3M-4 -14L2 22', INK, 5.4); line(g, 'M-17 6L17 3M-4 -14L2 22', ROPE, 3.2); line(g, 'M8 -8L13 -2M-11 13L-6 17', '#444c54', 1.2); },
  m17tsuna: (g) => { line(g, 'M0 -30L0 30', INK, 6); line(g, 'M0 -30L0 30', ROPE, 4); for (let i = -5; i < 6; i++) line(g, `M-2 ${i * 5.4 + 1.6}L2 ${i * 5.4 - 1.6}`, DROPE, 1); },
  // ───── 声集め ─────
  m17vial: (g) => vial(g, '#a4bcc4', () => line(g, 'M-6 13Q0 15.6 6 13', '#e8f4f4', 1.2, 0.6)),
  m17vialA: (g) => vial(g, '#d87868', () => { fill(g, 'M0 18Q-9 14 -7 5Q-4 7 -3 3Q-3 -3 2 -7Q1 -1 5 2Q9 8 6 13Q4 17 0 18Z', '#a81c14'); fill(g, 'M0 17Q-4 13 -1 8Q2 5 2 2Q6 9 3 14Q2 16 0 17Z', '#ffe08c'); }),
  m17vialH: (g) => vial(g, '#7cc090', () => { fill(g, 'M0 -6Q9 6 7 11Q5 18 0 18Q-5 18 -7 11Q-9 6 0 -6Z', '#146838'); fill(g, 'M0 0Q5 7 4 11Q2 15 0 15Q-3 14 -3 11Q-4 7 0 0Z', '#dcffd0'); }),
  m17vialD: (g) => vial(g, '#7ca4d8', () => { fill(g, 'E0 7 8.6 8.6', '#183c80'); line(g, 'E0 7 6.2 6.2', '#dcecff', 1.6); fill(g, 'E0 7 2.6 2.6', '#dcecff'); }),
  m17wa: (g) => { for (const [x, y, c] of [[-8, 5, '#e87060'], [8, 5, '#6ca8e8'], [0, -9, '#6cc88c']]) { line(g, `E${x} ${y} 14 14`, INK, 5.4); line(g, `E${x} ${y} 14 14`, c, 3.4); } fill(g, 'E0 0 4 4', '#fff4cc'); },
  m17sen: (g) => { g.scale(1.3, 1.3); shape(g, 'M-6 -8L6 -8L4.6 9L-4.6 9Z', CORK, { ...O, line: DWOOD, e: 2 }); fill(g, 'E-2 -2 1 1', DWOOD); fill(g, 'E2 3 1 1', DWOOD); },
  m17hen: (g) => { shape(g, 'M-12 6Q-10 -10 2 -11Q14 -7 12 5Q6 14 -5 11Z', GLASS, { ...O, hi: '#e8fff8', lo: '#3c7480', line: '#24485c', e: 1.6 }); line(g, 'M-6 -2Q-2 -7 4 -6', '#ffffff', 1.6, 0.85); },
};
Object.assign(PROPS, PROPS_M17);

// ───────────── 景色（256×144。空の 高さ 84）─────────────
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
const cloud = (g, seed, y, c, a, n = 9) => { for (let i = 0; i < n; i++) fill(g, `E${hash(seed + i) * 280 - 12} ${y + (hash(seed + i * 3) - 0.5) * 22} ${26 + hash(seed + i * 5) * 30} ${8 + hash(seed + i * 7) * 9}`, c, a); };
function ship(g, x, y, s, c) { for (const d of [-20, 20]) line(g, `M${x + d * s} -40L${x + d * s * 0.9} ${y}`, '#a89c7c', 1.4 * s + 0.4, 0.7); g.save(); g.translate(x, y); g.scale(s, s); fill(g, 'M-32 -4Q0 4 34 -8Q28 12 12 16L-18 16Q-30 9 -32 -4Z', c); line(g, 'M-29 3Q0 10 30 -1M-25 9Q0 15 24 7', '#101824', 1, 0.5); line(g, 'M-2 -1L-2 -26M-12 -18L8 -18', c, 2.4); g.restore(); }
function sendan(g) {
  g.fillStyle = grad(g, -10, 100, '#5c7484', '#94aab0', '#c4cccc'); g.fillRect(-40, -40, 336, 224);
  cloud(g, 5, 30, '#e8f0f0', 0.14); cloud(g, 41, 66, '#eef4f4', 0.2);
  for (const [x, y, s] of [[40, 40, 0.5], [216, 34, 0.55], [128, 24, 0.4], [6, 70, 0.8], [252, 72, 0.85]]) ship(g, x, y, s, s > 0.7 ? '#4c4c50' : '#74848c');
  g.fillStyle = grad(g, 88, 150, '#8c7460', '#4c3c34'); g.fillRect(-40, 88, 336, 100);
  for (let i = 0; i < 8; i++) line(g, `M-40 ${92 + i * i * 1.1}L296 ${92 + i * i * 1.1}`, '#30241f', 1.2, 0.65);
  for (let i = -6; i < 7; i++) line(g, `M${128 + i * 22} 88L${128 + i * 48} 184`, '#30241f', 1, 0.4);
}
function binyama(g) {
  g.fillStyle = grad(g, -10, 100, '#1c2c4c', '#3c5878', '#7c98a4'); g.fillRect(-40, -40, 336, 224);
  fill(g, 'E190 22 15 15', '#f4eccc', 0.95); line(g, 'E190 22 24 24', '#f4eccc', 2, 0.16); cloud(g, 9, 52, '#c4d8e0', 0.1);
  fill(g, 'M-40 96Q20 50 70 74Q130 34 196 72Q240 58 296 90L296 184L-40 184Z', '#2c4c5c');
  g.fillStyle = grad(g, 84, 150, '#4c7c84', '#24404c'); g.fillRect(-40, 92, 336, 100);
  const C = ['#8cc8c4', '#6c98b8', '#a8c890', '#c8b07c', '#5c8c98'];
  for (let i = 0; i < 90; i++) { const u = hash(i * 3), y = 62 + u * 78, x = hash(i) * 300 - 22, s = 0.5 + u * 0.9; g.save(); g.translate(x, y); g.rotate((hash(i * 7) - 0.5) * 2.6); g.scale(s, s); fill(g, 'M-3 7Q-4 -1 -1.2 -3L-1.2 -7L1.2 -7L1.2 -3Q4 -1 3 7Z', C[i % 5], 0.35 + u * 0.4); line(g, 'M-1.8 4L-1.8 0', '#ffffff', 0.7, 0.5); g.restore(); }
}
Object.assign(BG, { m17sendan: sendan, m17binyama: binyama });
