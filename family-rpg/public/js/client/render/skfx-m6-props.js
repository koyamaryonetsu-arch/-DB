// 第4部 第3章 第3幕 B班: 四つの 国の 魔物・ほしがり 4たいの 技の「小物」と 景色（書きかたは skfx-m5-props.js と おなじ。名前は m6〜）
// ・景色（BG）: 水門の 底（m6suimon）・だれも いない 蔵（m6kura）・消えた 通り（m6toori）・止まった 風の 谷（m6tani）
// ・魔物の 姿（m6oke・m6katapan・m6lantan・m6tako）は 姿の 絵（MON_FINE）が ない・まだの 時の 主役
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, starD, skyFill, ground } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG, glow } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1450', 0.24), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const eyes = (g, x, y, d, r = 1.7) => both((s) => { fill(g, `E${x + s * d} ${y} ${r} ${r * 1.25}`, '#2a1c2a'); fill(g, `E${x + s * d - 0.5} ${y - 0.7} ${r * 0.36} ${r * 0.4}`, '#ffffff'); });
const cheek = (g, x, y, d) => both((s) => fill(g, `E${x + s * d} ${y} 1.9 1.1`, '#ff9aa8', 0.75));
const WOOD = { ...O, hi: '#f0c890', lo: '#7a4a20', line: '#3a1e0a' }, DARK = { ...O, hi: '#8a6ac0', lo: '#140a24', line: '#0a0614' };

export const PROPS_M6 = {
  // ───── ふつうの 魔物 ─────
  m6oke: (g) => { // 底の ぬけた バケツ
    line(g, 'M-17 -9Q0 -33 17 -9', '#8a92a8', 2.6); shape(g, 'M-18 -11L18 -11L13 18L-13 18Z', '#c08a4c', { ...WOOD, e: 2.4 }); for (const x of [-9, 0, 9]) line(g, `M${x} -9L${x * 0.76} 17`, '#7a4a20', 1.1); for (const y of [-3, 11]) line(g, `M${-17 + (y + 11) * 0.17} ${y}Q0 ${y + 4} ${17 - (y + 11) * 0.17} ${y}`, '#9aa4bc', 2.6); shape(g, 'E0 -11 18 5', '#5ab8f0', { ...T, hi: '#e0f8ff', lo: '#2a78c0' }); eyes(g, 0, 4, 5.4, 2.1); both((s) => line(g, `M${s * 8} -1L${s * 4} 0.6`, '#5a3414', 1.4)); line(g, 'M-3 9.4Q0 7.4 3 9.4', '#3a1e0a', 1.3); for (const [x, y, r] of [[-6, 23, 2], [3, 26, 2.6], [8, 21, 1.5]]) shape(g, `M${x} ${y - r * 1.7}Q${x + r * 1.3} ${y} ${x} ${y + r}Q${x - r * 1.3} ${y} ${x} ${y - r * 1.7}Z`, '#6ac8ff', T);
  },
  m6katapan: (g) => { // 石みたいな まるパン
    shape(g, 'M-22 6Q-23 -15 0 -17Q23 -15 22 6Q19 16 0 16Q-19 16 -22 6Z', '#c88a44', { ...O, hi: '#ffe8b8', lo: '#7a4418', line: '#3a1c06', e: 3 }); for (const d of ['M-12 -12L-8 -7L-11 -3', 'M7 -15L5 -9L10 -6', 'M14 9L10 6L12 2']) line(g, d, '#5a2e0c', 1.6); for (let i = 0; i < 9; i++) fill(g, `E${-13 + i * 3.2} ${-13.4 - sin(i * 0.4) * 3} 2.6 1.6`, '#fffaf0', 0.9); eyes(g, 0, 0, 6.4, 2.3); both((s) => line(g, `M${s * 9.6} -5.6L${s * 4.4} -3.6`, '#5a2e0c', 1.8)); line(g, 'M-4 8L4 8', '#5a2e0c', 1.6); cheek(g, 0, 5, 11);
  },
  m6lantan: (g) => { // ねむい ランタン（ナイトキャップ）
    line(g, 'M-7 -17Q0 -29 7 -17', '#6a7088', 2.4); shape(g, 'M-12 -16L12 -16L15 -10L-15 -10Z', '#5a6078', O); shape(g, 'R-13 -10 26 24 3', '#ffe9b0', { ...O, hi: '#ffffff', lo: '#d8a858', line: '#3a3c50' }); line(g, 'M-13 2L-13 14M13 2L13 14', '#5a6078', 2.4); shape(g, 'R-16 13 32 7 2', '#5a6078', O); shape(g, 'M0 12Q-5 7 0 2Q5 7 0 12Z', '#ff9a3a', { ...T, hi: '#fff0a0' }); both((s) => { line(g, `M${s * 8.6} -3Q${s * 5.6} -0.4 ${s * 2.6} -3`, '#4a3428', 1.6); }); cheek(g, 0, 1.4, 9.6); shape(g, 'M-12 -15Q-6 -31 12 -27Q24 -24 21 -12Q17 -20 12 -15Z', '#6a7ae0', { ...O, hi: '#c8d0ff', lo: '#3a3a9a' }); shape(g, 'E21 -11 3.4 3.4', '#ffffff', T); for (const [x, y] of [[-3, -22], [6, -23], [13, -20]]) fill(g, starD(x, y, 1.9, 5, 0.5), '#ffe89a');
  },
  m6tako: (g) => { // 糸の 切れた たこ
    line(g, 'M0 17Q-8 24 -2 29Q5 34 -3 40', '#e0486a', 2.6); for (const [x, y] of [[-5, 24], [3, 32]]) shape(g, `M${x} ${y}L${x - 6} ${y - 3}L${x - 5} ${y + 4}ZM${x} ${y}L${x + 6} ${y - 3}L${x + 5} ${y + 4}Z`, '#ffd84a', T); shape(g, 'M0 -24L19 -3L0 19L-19 -3Z', '#fff8e8', { ...O, hi: '#ffffff', lo: '#d8c8a8', line: '#5a3a20', e: 2.4 }); fill(g, 'M0 -24L19 -3L0 -3Z', '#e8506a', 0.9); fill(g, 'M0 19L-19 -3L0 -3Z', '#4aa0e8', 0.9); line(g, 'M0 -23L0 18M-18 -3L18 -3', '#8a5a30', 1.5); eyes(g, 0, -5, 5, 2.1); both((s) => line(g, `M${s * 8.6} -10.4L${s * 3.6} -9`, '#5a3a20', 1.4)); line(g, 'M-3 4Q0 1.6 3 4', '#5a3a20', 1.4); line(g, 'M0 0Q12 10 20 8Q24 7 23 12', '#c8c8d8', 1);
  },
  // ───── 技の 小物 ─────
  m6shizuku: (g) => { shape(g, 'M0 -20Q15 -2 13 7Q10 18 0 18Q-10 18 -13 7Q-15 -2 0 -20Z', '#4ab4f0', { ...O, hi: '#e8fbff', lo: '#1a6ab8', line: '#0e3a78', e: 2.6 }); fill(g, 'E-5 4 3 5', '#ffffff', 0.75); },
  m6mizugame: (g) => { // 水がめ（なみの もよう）
    shape(g, 'M-9 -17L9 -17Q8 -12 11 -9Q23 -2 21 9Q17 21 0 21Q-17 21 -21 9Q-23 -2 -11 -9Q-8 -12 -9 -17Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#b8cce8', line: '#2e4a80', e: 2.8 }); shape(g, 'E0 -18 11 3.8', '#4a9ae0', { ...T, hi: '#d0f4ff' }); line(g, 'M-20 1Q-15 5 -10 1Q-5 -3 0 1Q5 5 10 1Q15 -3 20 1', '#8ad0ff', 2.4); line(g, 'M-20 8Q0 14 20 8', '#8ad0ff', 1.6); line(g, 'M9 -8L12 -3L9 2', '#8aa0c8', 1); fill(g, 'E-10 -3 2.4 5', '#ffffff', 0.9);
  },
  m6guruma: (g) => { // 空の 荷車（麦の しるし）
    shape(g, 'M-25 -10L25 -10L22 9L-22 9Z', '#c8924e', { ...WOOD, e: 2.4 }); line(g, 'M-24 -4L24 -4M-23 3L23 3', '#8a5a28', 1.2); shape(g, 'R-28 -14 56 5 1.5', '#b07a3c', WOOD); shape(g, 'R-8 -9 16 14 1.5', '#ffeab0', T); line(g, 'M0 4L0 -6', '#d89a20', 1.4); for (const [x, y] of [[-2.6, -5], [2.6, -5], [-2.8, -1.6], [2.8, -1.6]]) fill(g, `E${x} ${y} 1.6 2.2`, '#e8a820'); both((s) => { line(g, `E${s * 14} 12 8 8`, '#8a5a28', 3); for (let i = 0; i < 3; i++) { const b = i / 3 * PI; line(g, `M${s * 14 - cos(b) * 7} ${12 - sin(b) * 7}L${s * 14 + cos(b) * 7} ${12 + sin(b) * 7}`, '#c8924e', 1.5); } shape(g, `E${s * 14} 12 2.4 2.4`, '#ffd84a', T); });
  },
  m6wara: (g) => { for (const [a, c] of [[-0.5, '#e8b83a'], [0, '#ffd86a'], [0.45, '#d89a20']]) at(g, 0, 0, 1, () => line(g, 'M-19 3Q0 -3 19 2', c, 2.6), a); },
  m6lampkie: (g) => { // 消えた ランプ
    line(g, 'M-9 -14Q-11 -29 0 -29Q11 -29 9 -14', '#7a8298', 2.8); shape(g, 'M-10 -15L10 -15L14 -8L-14 -8Z', '#8a92a8', O); shape(g, 'M-12 -8L12 -8L14 15L-14 15Z', '#4a5470', { ...O, hi: '#a8b8d8', lo: '#20283c' }); line(g, 'M0 -8L0 15', '#8a92a8', 1.6); shape(g, 'M3 -6L10 -4L7 1L11 5L4 8L2 2Z', '#141828', T); shape(g, 'R-17 14 34 7 2', '#9aa2b8', O); fill(g, starD(0, -11.6, 2.6, 5, 0.5), '#ffd84a'); fill(g, 'M-9 -4L-6 -4L-8 10L-10 10Z', '#ffffff', 0.3);
  },
  m6te: (g) => { // 黒い 長い 手（右むき）
    shape(g, 'M-30 -6Q-10 -10 2 -7Q10 -14 24 -13Q14 -8 12 -5Q22 -7 30 -3Q18 -2 13 1Q22 3 26 9Q14 6 8 5Q12 11 10 17Q3 10 -2 7Q-14 6 -30 8Z', '#3a2260', { ...DARK, e: 2 }); line(g, 'M-26 -2Q-10 -5 2 -2', '#8a6ac0', 1.2, 0.8);
  },
  m6hane: (g) => { // 折れた 風車の 羽根
    line(g, 'M-24 14L20 -12', '#a8743c', 3.4); shape(g, 'M-6 4L16 -9L22 1L14 5L15 9L2 16Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#c0ccd8', line: '#4a5a70' }); for (const d of ['M1 0L8 13', 'M8 -4L14 5', 'M-2 10L19 -3']) line(g, d, '#b0bccc', 1);
  },
  m6fusha: (g) => { // 折れた 風車
    line(g, 'M0 0L4 26', '#a8743c', 3.6); for (let i = 0; i < 4; i++) at(g, 0, 0, 1, () => { line(g, 'M0 0L0 -23', '#a8743c', 2.2); if (i !== 1) shape(g, 'M1 -22L10 -22L8 -5L1 -5Z', '#ffffff', { ...T, lo: '#c0ccd8', line: '#4a5a70' }); else shape(g, 'M1 -12L8 -10L6 -7L9 -5L1 -5Z', '#ffffff', { ...T, lo: '#c0ccd8', line: '#4a5a70' }); }, i / 4 * TAU + 0.5); shape(g, 'E0 0 4.4 4.4', '#ffd04a', O);
  },
  m6yubisashi: (g) => { // 指さす 黒い 手（右むき）: 丸い にぎりこぶしから、人さし指が 1本だけ
    g.save(); g.scale(0.81, 0.81);
    shape(g, 'M-30 -8Q-24 -11 -13 -9L-13 10Q-22 13 -30 9Q-25 5 -29 1Q-25 -3 -30 -8Z', '#3a2260', { ...DARK, e: 2 }); shape(g, 'M-3 -11.4Q12 -13 25 -10.8Q30.4 -9.4 30.4 -6.4Q30.4 -3.2 25 -2.6Q11 -1 -3 -1.6Z', '#5a3a90', { ...DARK, e: 2 }); fill(g, 'M22 -9.4Q28.6 -9 28.6 -6.4Q25.4 -5 21.4 -6Z', '#d8c4f8');
    shape(g, 'M-16 -8Q-10 -14 0 -12.6Q8 -12 9.6 -5Q13.4 -1.6 10.6 2.2Q13 6 9.4 8.6Q9.6 13.6 3 14Q-9 16.4 -15 11Q-19.4 2 -16 -8Z', '#4a2e78', { ...DARK, e: 2.6 }); for (const [a, b] of [['M1 1.6Q7 0.6 10.4 1.8', 1.5], ['M0.6 7.8Q6 7 9.6 8.2', 1.5]]) line(g, a, '#1c1030', b); shape(g, 'M-9 -3.6Q-2 -8 6 -5.4Q9.6 -2.4 5.4 0Q-1 0.4 -6 4Q-10 2 -9 -3.6Z', '#6a48a4', { ...DARK, e: 1.6 }); fill(g, 'E-9 -8.4 4 1.6', '#a88ad8', 0.8); g.restore();
  },
  m6me: (g) => { // じっと 見る 目
    shape(g, 'M-24 0Q0 -21 24 0Q0 21 -24 0Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#c8d8f0', line: '#1e3a6a', e: 2 }); shape(g, 'E0 0 9.4 9.8', '#3a8ae0', { ...T, hi: '#a8e0ff', lo: '#1a4a98' }); fill(g, 'E0 0 4.8 5', '#0e1c3a'); fill(g, 'E-3.4 -3.6 2.6 2.6', '#ffffff'); for (const x of [-13, 0, 13]) line(g, `M${x} ${-13 + Math.abs(x) * 0.22}L${x * 1.24} ${-20 + Math.abs(x) * 0.22}`, '#1e3a6a', 2);
  },
  m6kage: (g) => { // ほしがりの 顔（角・金の 目）
    both((s) => shape(g, `M${s * 7} -13Q${s * 11} -27 ${s * 15} -30Q${s * 19} -18 ${s * 15} -8Z`, '#3a2260', DARK)); shape(g, 'M-20 2Q-20 -17 0 -17Q20 -17 20 2Q18 18 0 18Q-18 18 -20 2Z', '#2e1a50', { ...DARK, e: 3 }); both((s) => { shape(g, `E${s * 7.6} -1 5.2 6.4`, '#ffc83a', { ...T, hi: '#fff4b0', lo: '#c87a14', line: '#140a24' }); fill(g, `E${s * 7} 0 2.2 3.8`, '#2a1430'); fill(g, `E${s * 7.6 - 1.4} -3 1.3 1.6`, '#ffffff'); }); line(g, 'M-4 10.6Q0 8 4 10.6', '#a88ad8', 1.5);
  },
  m6hikari: (g) => { fill(g, 'E0 0 20 20', '#fff0b0', 0.35); fill(g, 'E0 0 13 13', '#fff8d8', 0.6); fill(g, starD(0, 0, 18, 4, 0.22), '#ffffff'); fill(g, 'E0 0 6 6', '#ffffff'); },
};
for (const [k, v] of Object.entries(PROPS_M6)) { if (PROPS[k]) throw new Error(`m6 prop ${k}`); PROPS[k] = v; }

// ───────────── 景色 ─────────────
Object.assign(BG, {
  // かれた 水門の 底: 石の かべ・大きな 門・細い 水の すじ
  m6suimon: (g) => {
    skyFill(g, [[0, '#1c3a5c'], [0.6, '#3a6a8c'], [1, '#6a9ab0']]); for (let y = 4; y < 100; y += 14) for (let x = (y / 14 | 0) % 2 ? -20 : -4; x < 262; x += 34) fill(g, `R${x} ${y} 32 12 2`, hash(x + y * 5) > 0.5 ? '#4a7690' : '#416a86', 0.6); fill(g, 'M92 100L92 30Q128 4 164 30L164 100Z', '#12263c'); for (let i = 0; i < 6; i++) line(g, `M${100 + i * 11} ${20 + Math.abs(i - 2.5) * 3}L${100 + i * 11} 82`, '#8a7a5a', 4); line(g, 'M94 44L162 44M94 66L162 66', '#8a7a5a', 4); glow(g, 128, 92, 44, '#7ad0ff', 0.5);
    ground(g, 98, '#8a9a94', '#3e5458'); fill(g, 'M118 98Q132 114 96 128Q80 138 104 152L166 152Q140 136 158 122Q168 110 138 98Z', '#4ab0e8', 0.9); line(g, 'M124 100Q138 116 108 130Q98 140 118 150', '#d8f6ff', 1.6, 0.8); for (let i = 0; i < 12; i++) shape(g, `E${hash(i * 3) * 256} ${108 + hash(i * 7) * 36} ${5 + hash(i) * 6} ${3 + hash(i * 5) * 3}`, '#a8b4b0', T);
  },
  // だれも いない 蔵: はり・からの たな・まどの 光・わら
  m6kura: (g) => {
    skyFill(g, [[0, '#4a2c1a'], [0.6, '#7a4c2a'], [1, '#a8703c']]); for (let i = 0; i < 12; i++) line(g, `M${i * 24} -6L${i * 24} 98`, '#5a3820', 2, 0.6); line(g, 'M-6 12L262 12', '#3a2010', 8); line(g, 'M30 98L30 -6M226 98L226 -6', '#3a2010', 9); for (const y of [46, 72]) { line(g, `M44 ${y}L104 ${y}M152 ${y}L212 ${y}`, '#c08a50', 4); line(g, `M44 ${y + 3}L104 ${y + 3}M152 ${y + 3}L212 ${y + 3}`, '#4a2a14', 2); } fill(g, 'R114 22 28 28 2', '#ffe8a8'); line(g, 'M128 22L128 50M114 36L142 36', '#5a3820', 3); fill(g, 'M114 50L142 50L196 150L60 150Z', '#fff0b8', 0.2);
    ground(g, 98, '#c8904e', '#6a3e1c'); for (let i = 0; i < 26; i++) at(g, hash(i * 3) * 256, 104 + hash(i * 7) * 42, 0.34 + hash(i) * 0.2, () => PROPS_M6.m6wara(g), hash(i * 5) * 3); for (const [x, s] of [[62, 1], [198, 0.9]]) at(g, x, 92, s, () => { shape(g, 'M-14 -10Q-18 12 -10 14L10 14Q18 12 14 -10Z', '#d8b888', O); line(g, 'M-14 -9Q0 -4 14 -9', '#8a6a40', 2); });
  },
  // 消えた 通り: 夜の 町なみ・火の ない 街灯・石だたみ
  m6toori: (g) => {
    skyFill(g, [[0, '#12102c'], [0.6, '#2c2850'], [1, '#4a4470']]); for (let i = 0; i < 16; i++) fill(g, `E${hash(i * 3) * 256} ${hash(i * 7) * 46} 0.9 0.9`, '#e8e0ff', 0.7); for (const [x, w, h, c] of [[-6, 54, 58, '#2a2448'], [44, 44, 44, '#342c56'], [84, 40, 62, '#282246'], [140, 46, 50, '#342c56'], [182, 38, 66, '#2a2448'], [216, 52, 46, '#342c56']]) { shape(g, `M${x} 100L${x} ${100 - h}L${x + w / 2} ${84 - h}L${x + w} ${100 - h}L${x + w} 100Z`, c, { ...T, hi: '#5a5088', lo: '#16122c' }); for (const q of [0.28, 0.66]) fill(g, `R${x + w * q - 4} ${108 - h} 8 11 1`, '#141028'); }
    ground(g, 98, '#5a5480', '#26203e'); for (let y = 102; y < 150; y += 9) for (let i = 0; i < 12; i++) fill(g, `E${i * 24 + ((y / 9 | 0) % 2) * 12} ${y} 10 3.4`, '#6a6490', 0.4); for (const x of [34, 128, 222]) { line(g, `M${x} 104L${x} 34`, '#1a1630', 4.6); line(g, `M${x} 104L${x} 34`, '#5a5480', 1.4); shape(g, `M${x - 7} 34L${x + 7} 34L${x + 5} 18L${x - 5} 18Z`, '#3a3660', { ...O, hi: '#8a84b8' }); shape(g, `M${x - 9} 18L${x} 9L${x + 9} 18Z`, '#26203e', T); }
  },
  // 止まった 風の 谷: 丘・動かない 風車
  m6tani: (g) => {
    skyFill(g, [[0, '#7a9ab8'], [0.55, '#b8ccd8'], [1, '#e8ece0']]); for (const [x, y, s] of [[50, 24, 1], [150, 14, 0.8], [220, 34, 1.1]]) for (const [dx, dy, r] of [[-14, 2, 8], [-4, -3, 11], [8, -1, 10], [17, 3, 7]]) fill(g, `E${x + dx * s} ${y + dy * s} ${r * s} ${r * s * 0.6}`, '#ffffff', 0.7); fill(g, 'M-6 100Q40 58 96 84Q150 50 206 78Q236 66 264 80L264 110L-6 110Z', '#8aaa84'); fill(g, 'M-6 104Q60 78 128 96Q200 76 264 98L264 120L-6 120Z', '#74985e');
    for (const [x, y, s, r] of [[54, 62, 1, 0.3], [204, 56, 1.15, 0.9]]) at(g, x, y, s, () => { shape(g, 'M-8 34L-5 0Q0 -7 5 0L8 34Z', '#f0e6d4', { ...O, lo: '#b8a888' }); for (let i = 0; i < 4; i++) at(g, 0, 2, 1, () => { line(g, 'M0 0L0 -26', '#8a6238', 1.8); shape(g, 'M1 -25L7 -25L6 -7L1 -7Z', '#ffffff', { ...T, lo: '#c0ccd8' }); }, r + i / 4 * TAU); shape(g, 'E0 2 2.6 2.6', '#e8b040', T); });
    ground(g, 104, '#8ab464', '#4a7038'); for (let i = 0; i < 40; i++) { const x = hash(i * 3) * 256, y = 108 + hash(i * 7) * 38; line(g, `M${x} ${y}L${x + 1} ${y - 6}M${x + 3} ${y}L${x + 5} ${y - 5}`, '#b8d888', 1.1, 0.8); }
  },
});
