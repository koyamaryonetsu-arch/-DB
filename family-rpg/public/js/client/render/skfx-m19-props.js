// 第6部 第1章 第4幕: 魔物・借り巣・息づまりの 技の「小物」と 景色（書きかたは skfx-m18-props.js と おなじ。名前は m19〜）※ ネタバレ注意
// ・調子: 白い 若枝・枯れた 太い 枝・丸い 巣・木の こぶ・息の うず。顔は かかない（目は 殻や 影の 中の 小さな 光だけ）
// ・三つの 巣（m19sufutoi・m19suha・m19suhoso）・白い 小鳥（m19tori）・息の うず（m19iki）は、画面（battle-c18d.js）でも つかう
// ・景色（BG）: からの 巣の 森（m19mori）・幹の 中（m19miki）
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import './skfx-m18-props.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const INK = '#1c1a1c', BARK = '#7c6450', DBARK = '#4c3c34', TWIG = '#b89868', DTWIG = '#6c5034', PALE = '#ece4d0', LEAF = '#7ca45c', DLEAF = '#44683c', CLOTH = '#ece4d4';
const twig = (g, d, w = 3, c = TWIG) => { line(g, d, INK, w + 1.8); line(g, d, c, w); };
// 巣: よこ r・深さ d（枝を からめて あむ）
const nest = (g, y, r, d, c = TWIG) => {
  shape(g, `M${-r} ${y}Q${-r * 0.86} ${y + d} 0 ${y + d}Q${r * 0.86} ${y + d} ${r} ${y}Q0 ${y + 5} ${-r} ${y}Z`, c, { ...O, hi: mixHex(c, '#ffffff', 0.35), lo: DTWIG, line: INK, e: 2 });
  for (let i = 0; i < 9; i++) { const u = hash(i * 3) * 1.6 - 0.8, v = hash(i * 5); line(g, `M${u * r - 8} ${y + 3 + v * d * 0.6}Q${u * r} ${y + 1 + v * d * 0.8} ${u * r + 9} ${y + 5 + v * d * 0.5}`, i % 2 ? DTWIG : '#e0c898', 1.3, 0.8); }
  both((s) => line(g, `M${s * r * 0.8} ${y + 2}L${s * (r + 5)} ${y - 5}`, DTWIG, 1.8));
  fill(g, `E0 ${y + 0.5} ${r * 0.88} 3.6`, '#2c2020');
};
const leaf = (g, x, y, r, c = LEAF, s = 1) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); shape(g, 'M-9 0Q-2 -7 9 0Q-2 7 -9 0Z', c, { ...T, line: DLEAF }); line(g, 'M-7 0L7 0', DLEAF, 0.8, 0.8); g.restore(); };
const swirl = (g, cx, cy, r, c, w) => { let d = ''; for (let i = 0; i <= 34; i++) { const u = i / 34, b = u * Math.PI * 4.4, q = r * (1 - u * 0.88); d += `${i ? 'L' : 'M'}${(cx + Math.cos(b) * q).toFixed(1)} ${(cy + Math.sin(b) * q * 0.86).toFixed(1)}`; } line(g, d, c, w); };

export const PROPS_M19 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m19kumo: (g) => { g.scale(0.84, 0.84); both((s) => { for (const [x, y, z] of [[30, -20, 22], [34, -4, 26], [30, 10, 24], [20, 20, 26]]) { const d = `M${s * 7} 2Q${s * x * 0.7} ${y - 12} ${s * x} ${z}`; line(g, d, INK, 3.2); line(g, d, '#8c80a4', 1.6); } }); shape(g, 'E-7 0 14 12', '#5c5474', { ...O, hi: '#a89cc4', lo: '#2c2840', line: INK, e: 2 }); shape(g, 'E11 4 8 7', '#4c4464', { ...O, line: INK }); line(g, 'M-14 -5Q-7 -10 0 -5M-13 3Q-7 -2 1 3', '#c8bce0', 1.2, 0.8); fill(g, 'E14 2 1.6 1.6', '#ffe8b0'); fill(g, 'E10 1 1.2 1.2', '#ffe8b0'); line(g, 'M-20 -3L-32 -30', '#f0ecf8', 1); },
  m19eda: (g) => { g.scale(0.84, 0.84); for (const x of [-14, -5, 8, 15]) twig(g, `M${x} 10L${x + 1} 27`, 4, BARK); for (let i = 0; i < 8; i++) twig(g, `M${-26 + i * 2} ${10 - i * 3.4}Q${-2} ${2 - i * 3.6} ${20 - i * 2} ${11 - i * 3}`, 3.6, i % 3 ? TWIG : BARK); shape(g, 'M14 -8Q20 -22 32 -12L36 -4Q28 4 16 3Z', BARK, { ...O, hi: '#b49a7c', lo: DBARK, line: INK, e: 2 }); fill(g, 'E26 -9 1.6 1.6', '#ffe8b0'); twig(g, 'M22 -16L16 -28M27 -17L30 -29', 2.4); twig(g, 'M24 -1L44 -9', 3, PALE); leaf(g, -20, -12, -0.7); },
  m19hane: (g) => { g.scale(0.84, 0.84); both((s) => line(g, `M${s * 6} 16L${s * 8} 27`, '#5c5464', 3)); for (let i = 0; i < 15; i++) { g.save(); g.translate(Math.cos(i * 2.4) * (6 + i), Math.sin(i * 2.4) * (4 + i * 0.9)); g.rotate(i * 1.3); shape(g, 'M-11 0Q0 -7 12 -1Q2 7 -11 0Z', ['#e8e4ec', '#b4b0c4', '#8c88a0'][i % 3], { ...T, line: '#4c4858' }); line(g, 'M-14 1L9 -1', '#4c4858', 0.8); g.restore(); } },
  m19kara: (g) => { g.scale(0.84, 0.84); for (const x of [-14, -4, 7, 16]) { line(g, `M${x} 12L${x + 3} 27L${x + 8} 27`, INK, 5); line(g, `M${x} 12L${x + 3} 27L${x + 8} 27`, '#c89470', 3); } shape(g, 'M-30 14Q-34 -26 2 -30Q34 -26 30 14Q0 22 -30 14Z', '#d8c8a4', { ...O, hi: '#f8f0d8', lo: '#8c7454', line: INK, e: 2.6 }); for (const [x, y, q] of [[-14, -6, 4], [2, -18, 3], [14, -3, 5], [-2, 4, 3]]) fill(g, `E${x} ${y} ${q} ${q * 0.8}`, '#a88c64', 0.7); line(g, 'M8 -29L12 -20L6 -14L12 -7', INK, 1.4); },
  m19nenrin: (g) => { g.scale(0.84, 0.84); shape(g, 'E0 0 29 27', '#c89c68', { ...O, hi: '#f0d0a0', lo: '#7c5434', line: INK, e: 2.6 }); for (const r of [23, 17.5, 12.5, 8, 4]) line(g, `E${(23 - r) * 0.16} 0 ${r} ${r * 0.92}`, '#7c5434', 1.7); both((s) => { line(g, `M${s * 27} ${s * 6}Q${s * 40} ${s * 4} ${s * 38} ${-s * 14}`, INK, 3.4); line(g, `M${s * 27} ${s * 6}Q${s * 40} ${s * 4} ${s * 38} ${-s * 14}`, '#c89c68', 1.8); }); },
  m19hazure: (g) => { g.scale(0.84, 0.84); for (const [x, y, r, s] of [[0, 22, 1.3, 1.1], [-5, 14, 1.9, 1.2], [6, 13, 1.2, 1.2], [0, 6, 1.6, 1.5], [-9, 1, 2.3, 1.2], [9, 1, 0.8, 1.2], [0, -5, 1.6, 1.4], [-17, 8, 2.2, 1], [17, 7, 1, 1], [0, -20, 1.5, 1.3], [-4, -22, 1.1, 0.9]]) leaf(g, x, y, r, r > 1.7 ? '#94b46c' : LEAF, s); },
  // ───── 借り巣 ─────
  m19kuchi: (g) => { g.scale(0.88, 0.88); shape(g, 'M-28 -14Q-6 -26 8 -14Q24 -8 34 4Q12 4 -2 10Q-22 14 -28 -14Z', '#3c3440', { ...O, hi: '#74687c', lo: '#1c1820', line: INK, e: 2.4 }); line(g, 'M-6 -2Q14 -2 32 4', '#8c7c90', 1.4); fill(g, 'E-6 -10 2.4 2.4', '#ffe0a0'); twig(g, 'M-24 -10L-36 -26M-20 4L-38 10', 2.6); twig(g, 'M-14 -16L-18 -32', 2.6, PALE); },
  m19bane: (g) => { g.scale(0.88, 0.88); shape(g, 'M-3 26Q-14 4 -4 -20Q0 -28 5 -20Q12 2 3 26Z', '#6c6478', { ...O, hi: '#a89cb0', lo: '#342e3c', line: INK, e: 1.6 }); line(g, 'M0 30L0 -20', '#e8e0e8', 1.3); both((s) => { for (const y of [-8, 2, 12]) line(g, `M0 ${y + 5}L${s * 7} ${y}`, '#342e3c', 0.9, 0.7); }); },
  m19koeda: (g) => { g.scale(0.88, 0.88); twig(g, 'M0 28L0 -26M0 4L12 -10M0 -6L-10 -18', 3.8); line(g, 'M-1 24L-1 -20', '#ecd8b0', 0.9, 0.8); leaf(g, 14, -14, -0.8, LEAF, 0.8); },
  m19sufutoi: (g) => { g.save(); g.scale(0.84, 0.84); shape(g, 'M-31 14Q0 6 31 12Q36 19 31 27Q0 24 -31 29Q-36 22 -31 14Z', BARK, { ...O, hi: '#b49a7c', lo: DBARK, line: INK, e: 2.2 }); line(g, 'M-28 20Q0 14 30 19M-22 25Q2 20 26 24', DBARK, 1.2, 0.8); shape(g, 'E-31 21.5 3.4 7', '#c8a880', { ...T, line: INK }); line(g, 'M-31 17.6Q-29.4 21.5 -31 25.4Q-32.6 21.5 -31 17.6', DBARK, 0.8, 0.8); nest(g, -10, 21, 29); g.restore(); },
  m19suha: (g) => { g.scale(0.84, 0.84); shape(g, 'M-31 21Q0 9 31 18.6Q35 21.4 31 24Q0 15.4 -31 27.4Q-36 24.6 -31 21Z', BARK, { ...O, lo: DBARK, line: INK, e: 1.6 }); nest(g, -2, 21, 19); for (const [x, y, r] of [[-28, 12, 0.5], [-24, 1, -0.5], [27, 11, 2.6], [25, -1, 3.8], [-14, 20, 1], [13, 20, 2.2], [0, 23, 1.6]]) leaf(g, x, y, r, r > 2 ? '#94b46c' : LEAF, 1.05); },
  m19suhoso: (g) => { g.scale(0.84, 0.84); line(g, 'M-34 6Q0 26 34 16', INK, 4.6); line(g, 'M-34 6Q0 26 34 16', PALE, 2.7); line(g, 'M6 21L16 29', INK, 3); line(g, 'M6 21L16 29', PALE, 1.5); nest(g, 9, 20, 9); },
  m19tori: (g) => { line(g, 'M-3 14L-4 22M4 14L4 22', '#8c6c4c', 1.8); shape(g, 'M-26 6Q-10 -2 -4 -14Q4 -24 14 -16L22 -12L15 -8Q18 10 2 15Q-10 16 -26 6Z', '#f8f6f0', { ...O, hi: '#ffffff', lo: '#b8b8c8', line: INK, e: 2 }); fill(g, 'E10 -13 1.5 1.5', INK); shape(g, 'M15 -14L23 -12L15 -9Z', '#e0a850', { ...T, line: INK }); line(g, 'M-14 5Q-4 10 6 2', '#a4a8bc', 1.6); },
  // ───── 息づまり ─────
  m19kobu: (g) => { g.scale(0.88, 0.88); shape(g, 'M-27 8Q-30 -18 -8 -24Q18 -30 28 -8Q32 16 10 24Q-20 28 -27 8Z', BARK, { ...O, hi: '#b49a7c', lo: DBARK, line: INK, e: 2.8 }); for (const r of [15, 10, 5]) line(g, `E1 -1 ${r} ${r * 0.8}`, DBARK, 2); line(g, 'M-22 10Q-16 18 -6 19M14 17Q22 12 23 4', DBARK, 1.6, 0.8); },
  m19iki: (g) => { swirl(g, 0, 0, 23, '#2c4458', 7); swirl(g, 0, 0, 23, '#d8f0f8', 4); line(g, 'M23 1Q27 13 14 21', '#2c4458', 6); line(g, 'M23 1Q27 13 14 21', '#d8f0f8', 3.4); },
  m19ho: (g) => { g.scale(0.88, 0.88); shape(g, 'M-32 -16Q0 -24 32 -16Q28 0 32 18Q18 8 10 20Q0 10 -10 20Q-18 8 -32 18Q-28 0 -32 -16Z', CLOTH, { ...O, hi: '#ffffff', lo: '#b4a890', line: INK, e: 2 }); line(g, 'M-14 -18Q-10 0 -14 12M12 -18Q8 0 13 12', '#b4a890', 1.6); },
  m19ha: (g) => { g.scale(2.2, 2.2); leaf(g, 0, 0, -0.6, LEAF, 1.1); },
  m19ne: (g) => { g.scale(0.88, 0.88); twig(g, 'M-34 22Q-20 -24 -2 4Q14 26 34 -14', 10, BARK); line(g, 'M-32 18Q-18 -20 -2 2Q14 22 32 -14', '#b49a7c', 2, 0.7); twig(g, 'M-14 -8Q-10 -22 -20 -28M12 14Q22 22 32 18', 3.4, BARK); },
};
Object.assign(PROPS, PROPS_M19);

// ───────────── 景色（256×144。空の 高さ 84）─────────────
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
function mori(g) {
  g.fillStyle = grad(g, -20, 96, '#8ca4b0', '#b8c8c4', '#dce0cc'); g.fillRect(-40, -40, 336, 224);
  for (const [x, w, c, k] of [[34, 9, '#a4b0ac', 1], [92, 7, '#a4b0ac', -1], [176, 8, '#a4b0ac', 1], [226, 10, '#a4b0ac', -1], [-4, 22, '#5c5450', 1], [252, 26, '#5c5450', -1]]) { line(g, `M${x} 100Q${x + k * 6} 30 ${x - k * 4} -40`, c, w); line(g, `M${x + k * 2} 34Q${x + k * 26} 18 ${x + k * 50} ${4 + w}`, c, w * 0.42); line(g, `M${x} 58Q${x - k * 18} 44 ${x - k * 34} 40`, c, w * 0.3); }
  for (const [x, y, r] of [[78, 12, 7], [148, 6, 6], [202, 24, 8], [44, 30, 9]]) { fill(g, `E${x} ${y} ${r} ${r * 0.62}`, '#8c7860'); fill(g, `E${x} ${y - r * 0.42} ${r * 0.8} ${r * 0.24}`, '#4c4038'); }
  g.fillStyle = grad(g, 84, 156, '#a49878', '#6c5c48'); g.fillRect(-40, 90, 336, 100);
  for (let i = 0; i < 34; i++) { const x = hash(i * 3) * 300 - 20, y = 96 + hash(i * 7) * 50, r = hash(i) * 1.2 - 0.6; line(g, `M${x} ${y}L${x + 16} ${y + r * 8}`, i % 3 ? '#4c4034' : '#ccb88c', 1.5, 0.6); }
}
function miki(g) {
  g.fillStyle = grad(g, -20, 100, '#3c2c28', '#5c4434', '#7c5c40'); g.fillRect(-40, -40, 336, 224);
  for (let i = 0; i < 15; i++) { const x = -30 + i * 22, k = hash(i) * 14 - 7; line(g, `M${x} 96Q${x + k} 30 ${x + k * 0.4} -40`, i % 3 ? '#4c3828' : '#8c6c4c', 2 + hash(i * 5) * 3, 0.6); }
  for (const [x, y, r] of [[128, 26, 32]]) { fill(g, `E${x} ${y} ${r + 6} ${r + 2}`, '#2c201c', 0.8); fill(g, `E${x} ${y} ${r} ${r - 3}`, '#d8e8d8', 0.86); fill(g, `E${x + 4} ${y + 6} ${r * 0.7} ${r * 0.6}`, '#ffffff', 0.35); }
  for (const s of [-1, 1]) line(g, `M${128 + s * 26} 44Q${128 + s * 60} 74 ${128 + s * 92} 100`, '#ece0c0', 1.6, 0.2);
  g.fillStyle = grad(g, 88, 150, '#8c6c4c', '#4c3828'); g.fillRect(-40, 90, 336, 100);
  for (let i = 1; i < 7; i++) line(g, `E128 122 ${i * 30} ${i * 8}`, '#4c3828', 1.5, 0.55);
}
Object.assign(BG, { m19mori: mori, m19miki: miki });
