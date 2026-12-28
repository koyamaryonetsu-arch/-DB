// 第6部 第1章 第1幕: 魔物・錨鳴らし・船呑みの 技の「小物」と 景色（書きかたは skfx-m15-props.js と おなじ。名前は m16〜）※ ネタバレ注意
// ・調子: 重い 鉄・ぬれた 木・色の あせた 帆。かわいい 顔は かかない
// ・景色（BG）: 吹きだまりの 浜（m16hama）・船の 山（m16yama）・頂上（m16itadaki）
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const INK = '#161c28', IRON = '#7c8894', RUST = '#8c5038', WOOD = '#7c5c44', DWOOD = '#4c3830', SAIL = '#cfc8b4', DSAIL = '#8c8878', BONE = '#d8ccac';
const seam = (g, d) => line(g, d, '#6c6454', 0.8, 0.8);
const link = (g, x, y, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); line(g, 'E0 0 6 3.6', INK, 4.4); line(g, 'E0 0 6 3.6', IRON, 2.6); line(g, 'M-4 -2.6Q0 -4 4 -2.6', '#c8d4dc', 0.8); g.restore(); };

export const PROPS_M16 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m16tako: (g) => { g.scale(0.8, 0.8); g.translate(0, -3); shape(g, 'M-15 -20L15 -20L17 14L-17 14Z', SAIL, { ...O, line: INK, e: 2.4 }); line(g, 'M0 -22L0 16M-17 -4L17 -4', DWOOD, 1.6); shape(g, 'M-15 -20L15 -20L15 -11Q0 -5 -15 -11Z', '#1c2028', { ...T, line: INK }); both((s) => { shape(g, `M${s * 2} -5L${s * 12} -9L${s * 11} -3L${s * 3} -1Z`, '#f4f0e0', { ...T, line: INK }); fill(g, `E${s * 6} -4.4 1.6 1.6`, INK); line(g, `M${s * 1} -9L${s * 13} -13`, INK, 2.4); }); line(g, 'M-7 6Q0 2 7 6L5 9L-5 9Z', '#a8382c', 1.8); line(g, 'M-10 14Q-14 24 -8 30M10 14Q16 22 10 30', SAIL, 2.4); },
  m16fumi: (g) => { g.scale(0.82, 0.82); for (const i of [-2, -1, 0, 1, 2]) line(g, `M${i * 6} 4Q${i * 8 + 4} 14 ${i * 6} 26`, '#9cb8cc', 1.8, 0.85); shape(g, 'M-20 4Q-20 -20 0 -20Q20 -20 20 4Q10 9 0 5Q-10 9 -20 4Z', '#a8c4d4', { ...O, line: '#2c4458', e: 2.4 }); g.save(); g.translate(0, -5); g.rotate(-0.16); shape(g, 'M-10 -7L10 -7L10 7L-10 7Z', '#efe8d4', { ...T, line: '#6c6454' }); line(g, 'M-10 -7L0 1L10 -7', '#8c8470', 1); g.restore(); fill(g, 'E-8 -13 5 2.4', '#ffffff', 0.7); },
  m16ho: (g) => { g.scale(0.82, 0.82); shape(g, 'M-24 12Q-22 -12 -4 -14Q8 -22 20 -12L24 -4L16 0Q18 8 14 22L9 12L4 22L-3 11L-9 22L-14 12L-20 24Z', SAIL, { ...O, lo: '#6c7480', line: INK, e: 2.6 }); seam(g, 'M-12 -10Q-8 4 -12 14M2 -14Q6 0 2 12'); fill(g, 'M10 -9L18 -7L12 -4Z', INK); fill(g, 'E14 -7 1.4 1.2', '#a8e8f4'); },
  m16keel: (g) => { g.scale(0.66, 0.66); g.translate(-1, -3); for (let i = 0; i < 6; i++) { const x = 18 - i * 7.4, y = Math.sin(i * 0.9) * 7; line(g, `M${x} ${y + 6}L${x - 3} ${y + 14}`, INK, 1.8); shape(g, `E${x} ${y} 7.4 9`, i ? '#6c5c50' : '#8c7460', { ...T, line: INK, e: 1.4 }); line(g, `M${x - 3} ${y - 6}Q${x - 5} ${y} ${x - 3} ${y + 6}`, '#b8a484', 1); } both((s) => shape(g, `M23 ${s * 2}L34 ${s * 8}L30 ${s * 1}Z`, BONE, { ...T, line: INK })); fill(g, 'E22 -4 1.6 1.4', '#f0b060'); },
  m16zou: (g) => { g.scale(0.82, 0.82); shape(g, 'M-14 26L-8 -4Q-10 -22 2 -24Q14 -22 12 -8L14 4L22 26Z', '#a89478', { ...O, hi: '#e8dcc0', lo: '#5c4c44', line: INK, e: 2.6 }); shape(g, 'M-8 -4Q-12 -24 2 -25Q12 -24 12 -15Q4 -18 -2 -8Q-4 8 -12 14Z', '#6c5444', { ...T, line: INK }); line(g, 'M4 -12Q6 -10.6 8.6 -12', INK, 1.3); fill(g, 'E7 -5.6 1.8 2.4', '#3c2424'); line(g, 'M0 6L6 24M8 4L12 24', '#6c5c4c', 1.1); line(g, 'M-4 2L1 9L-2 16', '#3c3028', 1); },
  m16sencho: (g) => { g.scale(0.82, 0.82); shape(g, 'M-17 26L-14 -4Q0 -12 14 -4L17 26L8 22L2 27L-5 22Z', '#28344c', { ...O, hi: '#5c708c', line: INK, e: 2.6 }); fill(g, 'M-6 -7L6 -7L3 6L-3 6Z', '#0c1018'); line(g, 'M-7 -7L-2 10M7 -7L2 10', '#c8a860', 1.4); shape(g, 'M-20 -17Q0 -9 20 -17Q14 -24 9 -23Q0 -32 -9 -23Q-14 -24 -20 -17Z', '#1c2434', { ...O, line: INK }); line(g, 'M-17 -17Q0 -10 17 -17', '#c8a860', 1.4); fill(g, 'M-5 -14Q0 -10 5 -14L4 -8L-4 -8Z', '#a8d8e4', 0.35); },
  // ───── 船の 物 ─────
  m16ikari: (g) => { shape(g, 'M-2.6 -14L2.6 -14L3.4 19L-3.4 19Z', IRON, { ...O, line: INK, e: 2 }); shape(g, 'M-11 -11L11 -11L11 -7.4L-11 -7.4Z', IRON, { ...T, line: INK }); line(g, 'E0 -19 4.4 4.4', INK, 4.4); line(g, 'E0 -19 4.4 4.4', IRON, 2.4); shape(g, 'M-20 4L-12 5L-14.4 9Q-10 18 0 18Q10 18 14.4 9L12 5L20 4L20 13L17.6 11.4Q12 25 0 25Q-12 25 -17.6 11.4L-20 13Z', IRON, { ...O, lo: '#3c4450', line: INK, e: 2 }); for (const [x, y] of [[-10, 18], [8, 20], [0, 4], [6, -9]]) fill(g, `E${x} ${y} 2.4 1.4`, RUST, 0.8); },
  m16kusari: (g) => { g.scale(0.9, 0.9); link(g, -14, 0); line(g, 'M-9 0L-3 0', INK, 3.4); line(g, 'M-9 0L-3 0', '#a4b0b8', 1.8); link(g, 2, 0); line(g, 'M7 0L13 0', INK, 3.4); line(g, 'M7 0L13 0', '#a4b0b8', 1.8); link(g, 18, 0); },
  m16tegami: (g) => { shape(g, 'M-17 -11L17 -11L17 11L-17 11Z', '#ece4cc', { ...O, lo: '#b4a888', line: '#5c5444', e: 2 }); line(g, 'M-17 -11L0 3L17 -11', '#8c806c', 1.2); shape(g, 'E0 2 3.6 3.6', '#8c3830', { ...T, line: '#4c1c1c' }); fill(g, 'M4 6Q10 4 15 8L15 11L6 11Z', '#4c5c78', 0.4); },
  m16sumi: (g) => { fill(g, 'M-14 2Q-18 -8 -6 -11Q2 -18 8 -9Q18 -8 14 2Q18 12 6 11Q0 18 -5 11Q-16 12 -14 2Z', '#24344c', 0.9); fill(g, 'E-4 -4 5 2.4', '#7ca4c4', 0.7); fill(g, 'E17 -13 2.4 2.4', '#24344c'); fill(g, 'E-17 13 2 2', '#24344c'); },
  m16nuno: (g) => { shape(g, 'M-20 -10Q-8 -16 4 -10Q14 -6 20 -12L17 2L20 8L10 7L6 14L-2 8L-10 13L-13 5L-20 6Z', SAIL, { ...O, lo: DSAIL, line: INK, e: 2 }); seam(g, 'M-12 -12L-11 8M4 -9L4 8'); },
  m16ita: (g) => { shape(g, 'M-21 -5L17 -6L21 -2L18 0L20 5L-18 6L-20 2L-17 0Z', WOOD, { ...O, line: DWOOD, e: 1.8 }); line(g, 'M-14 -2L12 -3M-10 3L15 2', DWOOD, 0.8, 0.8); fill(g, 'E-13 0 1.2 1.2', '#282420'); fill(g, 'E12 0 1.2 1.2', '#282420'); },
  m16hashira: (g) => { g.scale(0.66, 0.66); shape(g, 'M-5 -28L-1 -33L2 -27L5 -30L5 30L-5 30Z', WOOD, { ...O, line: DWOOD, e: 2 }); for (const y of [-16, 4, 20]) line(g, `M-5.4 ${y}L5.4 ${y + 1.6}M-5.4 ${y + 3}L5.4 ${y + 4.6}`, '#c4b494', 1.5); line(g, 'M4 -12Q16 -4 12 10', '#c4b494', 1.4); },
  m16kane: (g) => { line(g, 'M-4 -20Q0 -25 4 -20', INK, 3); shape(g, 'M-5 -19Q0 -22 5 -19Q9 -8 10 4Q12 11 17 14L-17 14Q-12 11 -10 4Q-9 -8 -5 -19Z', '#8c7848', { ...O, hi: '#d8c890', lo: '#443c30', line: INK, e: 2.4 }); line(g, 'M-13 10L13 10M-10 2L10 2', '#4c4430', 1.2); shape(g, 'E0 17 4 4', '#4c4438', { ...T, line: INK }); fill(g, 'M-12 6Q-8 0 -7 -8L-5 -8Q-6 2 -9 8Z', '#5ca090', 0.5); },
  m16kaze: (g) => { line(g, 'M-20 6Q-4 14 8 6Q17 -1 10 -9Q2 -14 -2 -7Q-3 -1 4 -2', '#24384c', 5); line(g, 'M-20 6Q-4 14 8 6Q17 -1 10 -9Q2 -14 -2 -7Q-3 -1 4 -2', '#dceef4', 2.8); line(g, 'M-18 -8Q-12 -4 -8 -7M-12 16Q2 20 14 13', '#dceef4', 1.8, 0.8); },
  m16ago: (g) => { g.scale(0.74, 0.74); g.translate(0, 4); shape(g, 'M-28 -18Q0 -30 28 -18L26 0Q0 -9 -26 0Z', '#3c4450', { ...O, hi: '#7c8894', lo: '#1c2028', line: INK, e: 2.6 }); for (let i = 0; i < 7; i++) { const x = -21 + i * 7, y = -4.6 + Math.abs(i - 3) * 1.4, h = 13 + (i % 2) * 6; shape(g, `M${x - 3} ${y}L${x + 3} ${y}L${x + 0.6} ${y + h}L${x - 1} ${y + h}Z`, BONE, { ...T, lo: '#7c6c54', line: INK }); } for (const x of [-20, -8, 7, 19]) line(g, `M${x} -20Q${x + 3} -12 ${x} -4`, '#8c8470', 1.2, 0.8); },
  m16chizu: (g) => { shape(g, 'M-22 -14Q-11 -18 0 -14Q11 -10 22 -14L22 14Q11 18 0 14Q-11 10 -22 14Z', '#d8c8a0', { ...O, lo: '#947c5c', line: '#4c3c2c', e: 2 }); line(g, 'M-15 6L-7 -4L2 4L9 -5', '#8c3430', 1.6); line(g, 'M9 -5L13 -8', '#8c3430', 1.6, 0.4); fill(g, 'M-20 -8Q-14 -12 -10 -8Q-14 -4 -20 -5Z', '#5c7c74', 0.6); line(g, 'E13 6 4 4M13 0L13 12M7 6L19 6', '#4c3c2c', 0.9); },
  m16ken: (g) => { g.scale(0.72, 0.72); g.translate(0, 5); shape(g, 'M-1.6 -30L0 -34L1.6 -30L2 8L-2 8Z', '#d0dce4', { ...O, line: INK, e: 1.6 }); shape(g, 'M-10 8Q0 3 10 8Q8 15 0 13Q-8 15 -10 8Z', '#b89850', { ...T, line: INK }); shape(g, 'M-2 13L2 13L2 23L-2 23Z', '#2c2430', { ...T, line: INK }); },
  m16kemono: (g) => { for (const [d, w] of [['M-24 8Q-12 -10 8 -8Q18 -12 22 -4Q14 0 10 2', 3.4], ['M-14 2Q-12 12 -20 18M2 0Q6 10 14 14', 2.6]]) { line(g, d, '#24384c', w + 2); line(g, d, '#d4ecf0', w); } fill(g, 'E16 -6 1.4 1.2', '#24384c'); },
};
Object.assign(PROPS, PROPS_M16);

// ───────────── 景色（256×144。空の 高さ 84）─────────────
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
const rel = (g, a, b, dx, dy, c, w, al) => line(g, `M${a} ${b}L${a + dx} ${b + dy}`, c, w, al);
const cloud = (g, seed, y, c, a, n = 9) => { for (let i = 0; i < n; i++) fill(g, `E${hash(seed + i) * 280 - 12} ${y + (hash(seed + i * 3) - 0.5) * 22} ${26 + hash(seed + i * 5) * 30} ${8 + hash(seed + i * 7) * 9}`, c, a); };
function hull(g, x, y, s, r, c) { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); fill(g, 'M-30 -6Q0 2 32 -10Q28 10 12 14L-18 14Q-28 8 -30 -6Z', c); line(g, 'M-28 0Q0 8 30 -3M-24 6Q0 13 24 5', '#0c1018', 1, 0.5); line(g, 'M-4 -2L-6 -34', c, 3); line(g, 'M-14 -24L4 -22', c, 1.6); g.restore(); }
function storm(g, sky) { g.fillStyle = grad(g, 0, 90, ...sky); g.fillRect(-40, -40, 336, 224); cloud(g, 3, 14, '#0c1420', 0.35); cloud(g, 31, 40, '#c8d8dc', 0.07); }
function hama(g) {
  storm(g, ['#2c3848', '#5c6c78', '#a4a89c']);
  for (const [x, y, s, r] of [[34, 80, 0.7, -0.2], [214, 78, 0.8, 0.26], [150, 82, 0.4, 0.1]]) hull(g, x, y, s, r, '#343c48');
  g.fillStyle = grad(g, 84, 150, '#8c8474', '#5c5850'); g.fillRect(-40, 84, 336, 100);
  for (let i = 0; i < 26; i++) rel(g, hash(i) * 256, 90 + hash(i * 3) * 52, 8 + hash(i * 5) * 16, hash(i * 7) * 3 - 1, i % 3 ? '#4c4840' : '#b4ac98', 1.4, 0.5);
}
function yama(g) {
  storm(g, ['#1c2430', '#3c4854', '#6c7070']);
  for (let i = 0; i < 9; i++) hull(g, hash(i + 2) * 256, 50 + hash(i * 5) * 34, 0.6 + hash(i * 3) * 0.7, (hash(i * 7) - 0.5) * 1.1, i % 2 ? '#2c3038' : '#383838');
  g.fillStyle = grad(g, 84, 150, '#6c5c4c', '#3c3430'); g.fillRect(-40, 84, 336, 100);
  for (let i = 0; i < 8; i++) line(g, `M-40 ${88 + i * i * 1.1}L296 ${88 + i * i * 1.1}`, '#241c1c', 1.2, 0.7);
  for (let i = -6; i < 7; i++) line(g, `M${128 + i * 22} 84L${128 + i * 48} 184`, '#241c1c', 1, 0.45);
}
function itadaki(g) {
  storm(g, ['#141c2c', '#34465c', '#8498a0']);
  for (let i = 5; i > 0; i--) { line(g, `E128 34 ${i * 24} ${i * 9}`, '#c8dce4', 2.4, 0.12 + 0.02 * i); fill(g, `E128 34 ${i * 20} ${i * 7.6}`, '#080c18', 0.13); }
  g.fillStyle = grad(g, 88, 150, '#544c48', '#2c2828'); g.fillRect(-40, 88, 336, 100);
  for (let i = 0; i < 16; i++) rel(g, hash(i) * 280 - 12, 92 + hash(i * 3) * 46, 20 + hash(i * 5) * 24, (hash(i * 7) - 0.5) * 9, i % 2 ? '#1c1818' : '#8c7c68', 2.2, 0.55);
}
Object.assign(BG, { m16hama: hama, m16yama: yama, m16itadaki: itadaki });
