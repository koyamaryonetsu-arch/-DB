// 第6部 第1章 第3幕: 魔物・灯食い・ほころびの 技の「小物」と 景色（書きかたは skfx-m17-props.js と おなじ。名前は m18〜）※ ネタバレ注意
// ・調子: 白い 帆布・太い ぬい糸・だいだい色の 灯。かわいい 顔は かかない
// ・手持ちの 灯（m18akari・m18kieta 消えた 灯）と 帆の ふち（m18fuchi）は、画面（battle-c18c.js）でも つかう
// ・景色（BG）: 夜の 帆の 上（m18ho）・町の 床下の 綱倉（m18kura）
import { mixHex, hash, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import './skfx-m17-props.js'; // 綱・いかり・板は 第1・2幕の 物

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.4), lo: mixHex(c, '#101828', 0.4), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const INK = '#161c28', CLOTH = '#ece4d4', DCLOTH = '#b4a890', THREAD = '#fff6e0', IRON = '#8c98a4', ROPE = '#c8b48c', DROPE = '#7c6844', WOOD = '#7c5c44', FIRE = '#ffb84c';
const stitch = (g, x0, y0, x1, y1, n = 5, c = '#8c6c4c') => { for (let i = 0; i < n; i++) { const u = (i + 0.2) / n, v = (i + 0.7) / n; line(g, `M${x0 + (x1 - x0) * u} ${y0 + (y1 - y0) * u}L${x0 + (x1 - x0) * v} ${y0 + (y1 - y0) * v}`, c, 1.3); } };
// 手持ちの 灯（lit … ともって いる）
const lamp = (g, lit) => {
  line(g, 'M-7 -14Q0 -28 7 -14', INK, 3.4); line(g, 'M-7 -14Q0 -28 7 -14', IRON, 1.8);
  shape(g, 'M-9 -15L9 -15L7 -10L-7 -10Z', WOOD, { ...T, line: INK });
  shape(g, 'M-8 -10L8 -10L11 14L-11 14Z', lit ? '#ffd890' : '#4c5464', { ...O, hi: lit ? '#fff4d0' : '#7c8494', lo: lit ? '#e09030' : '#2c3444', line: INK, e: 2 });
  if (lit) { fill(g, 'M0 -7Q7 2 4 8Q0 12 -4 8Q-7 2 0 -7Z', '#f08c28'); fill(g, 'M0 -1Q3 4 2 7Q0 9 -2 7Q-3 4 0 -1Z', '#fff6cc'); } else { line(g, 'M0 10L0 3', '#1c2430', 1.6); line(g, 'M0 1Q-3 -2 0 -5Q3 -8 0 -9', '#a4acb8', 1.2, 0.7); }
  line(g, 'M0 -10L0 -8M-4 14L-3 -10M4 14L3 -10', INK, 0.8, 0.5);
  shape(g, 'M-12 14L12 14L10 20L-10 20Z', WOOD, { ...T, line: INK });
};

export const PROPS_M18 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m18tsugi: (g) => { g.scale(0.84, 0.84); shape(g, 'M-28 22Q-32 -6 -16 -14Q-4 -26 12 -18L18 -26L24 -14Q32 -4 26 6Q28 16 22 24L12 24L10 14L-8 14L-10 24Z', CLOTH, { ...O, line: INK, e: 2.6 }); shape(g, 'M-22 -4L-8 -10L-4 6L-18 10Z', '#8ca4b4', { ...T, line: '#5c6c7c' }); shape(g, 'M2 -14L14 -12L10 0L0 -2Z', '#c89c74', { ...T, line: '#7c5c40' }); stitch(g, -22, -4, -8, -10); stitch(g, -4, 6, -18, 10); stitch(g, 2, -14, 14, -12, 4); stitch(g, -26, 14, -8, 14); fill(g, 'E21 -6 2 2.4', INK); },
  m18ito: (g) => { g.scale(0.84, 0.84); for (const i of [0, 1, 2]) line(g, `M${-10 + i * 9} 10L${-14 + i * 11} 24`, '#2c3444', 2.6); shape(g, 'M-28 4Q-22 -18 0 -16Q16 -14 18 2Q10 16 -10 15Q-24 14 -28 4Z', '#5c7088', { ...O, hi: '#a8c0d4', lo: '#28344c', line: INK, e: 2.4 }); line(g, 'M-6 -16Q-10 0 -6 15', '#28344c', 1.6); shape(g, 'E18 -2 8 8', '#44566c', { ...O, line: INK }); shape(g, 'M22 -8Q34 -10 34 -1L25 -2Z', IRON, { ...T, line: INK }); shape(g, 'M22 4Q34 8 34 -1L25 0Z', IRON, { ...T, line: INK }); fill(g, 'E18 -5 1.8 2', '#ffe9b0'); line(g, 'M34 -2Q40 6 34 14', THREAD, 1.4); },
  m18yonabe: (g) => { g.scale(0.84, 0.84); both((s) => { line(g, `M${s * 3} -2L${s * 15} 26`, INK, 4); line(g, `M${s * 3} -2L${s * 15} 26`, '#dce4ec', 2.2); }); shape(g, 'M-3 8L-7 -20Q0 -36 7 -20L3 8Z', '#5c5478', { ...O, hi: '#a49cc0', lo: '#28243c', line: INK, e: 2.2 }); line(g, 'E0 -22 2.2 4.4', '#f4ecff', 1.8); line(g, 'M0 -18Q18 -14 12 0Q8 10 24 12', INK, 3); line(g, 'M0 -18Q18 -14 12 0Q8 10 24 12', THREAD, 1.5); },
  m18teru: (g) => { g.scale(0.84, 0.84); line(g, 'M0 -34L0 -20', ROPE, 2); shape(g, 'M-18 -22Q0 -28 18 -22L9 4L-9 4Z', '#d8e0ec', { ...O, hi: '#ffffff', lo: '#8494b0', line: INK, e: 2.4 }); line(g, 'M-9 4L9 4', '#5c7cac', 3); shape(g, 'E0 14 12 11', '#e8ecf4', { ...O, hi: '#ffffff', lo: '#94a4bc', line: INK, e: 2.2 }); fill(g, 'E-4 13 1.4 2.2', INK); fill(g, 'E4 13 1.4 2.2', INK); line(g, 'M-3 19Q0 17 3 19', INK, 1.2); for (const x of [-14, 14]) fill(g, `M${x} 4Q${x + 4} 11 ${x} 13Q${x - 4} 11 ${x} 4Z`, '#7cb0dc'); },
  m18nezumi: (g) => { g.scale(0.84, 0.84); line(g, 'M-14 12Q-34 18 -32 2Q-30 -12 -20 -8Q-12 -2 -22 4', DROPE, 6); line(g, 'M-14 12Q-34 18 -32 2Q-30 -12 -20 -8Q-12 -2 -22 4', ROPE, 3.8); shape(g, 'M-18 18Q-20 -8 2 -12Q20 -12 30 4Q26 12 16 13L14 20L-10 20Z', '#7c7068', { ...O, hi: '#b8a898', lo: '#3c3430', line: INK, e: 2.4 }); shape(g, 'E8 -13 6.4 7', '#94847c', { ...O, line: INK }); fill(g, 'E20 0 1.8 2', INK); fill(g, 'E30 4 2 1.6', '#d48c84'); line(g, 'M24 6L34 9M24 4L35 3', '#d8ccbc', 0.8); },
  m18nukegara: (g) => { g.scale(1, 1); g.save(); g.globalAlpha *= 0.96; lamp(g, false); g.restore(); fill(g, 'M0 -9Q9 1 5 9Q0 14 -5 9Q-9 1 0 -9Z', '#c8d4ec', 0.35); line(g, 'M0 -9Q9 1 5 9Q0 14 -5 9Q-9 1 0 -9Z', '#dce8ff', 1, 0.8); },
  // ───── 灯食い ─────
  m18akari: (g) => lamp(g, true),
  m18kieta: (g) => lamp(g, false),
  m18hane: (g) => { shape(g, 'M-14 26Q-18 -6 -2 -24Q10 -34 26 -28Q30 -10 18 6Q8 20 -14 26Z', '#4c3c50', { ...O, hi: '#8c7488', lo: '#201828', line: INK, e: 2.6 }); for (const [x, y, s] of [[6, -18, 1], [16, -14, 0.8], [0, -6, 1.1], [11, -3, 0.9], [-5, 7, 1], [3, 9, 0.7]]) { fill(g, `M${x - 3 * s} ${y - 3.4 * s}L${x + 3 * s} ${y - 3.4 * s}L${x + 3 * s} ${y + 3.4 * s}L${x - 3 * s} ${y + 3.4 * s}Z`, FIRE); line(g, `M${x} ${y - 3.4 * s}L${x} ${y + 3.4 * s}M${x - 3 * s} ${y}L${x + 3 * s} ${y}`, '#4c2c18', 0.8); } },
  m18mado: (g) => { shape(g, 'M-10 -12L10 -12L10 12L-10 12Z', '#5c4434', { ...O, line: INK, e: 2 }); fill(g, 'M-7 -9L7 -9L7 9L-7 9Z', '#ffc860'); line(g, 'M0 -9L0 9M-7 0L7 0', '#5c4434', 2); },
  // ───── ほころび ─────
  m18fuchi: (g) => { shape(g, 'M-26 -4Q-14 -12 -4 -6Q8 -13 26 -5L22 10Q10 5 2 11Q-10 5 -24 11Z', CLOTH, { ...O, hi: '#ffffff', lo: DCLOTH, line: INK, e: 2 }); stitch(g, -22, -1, 22, -1, 7); both((s) => { shape(g, `E${s * 11} -5 4.6 4`, '#e8b894', { ...T, line: '#6c4434' }); line(g, `M${s * 9} -6L${s * 9} -3M${s * 12} -7L${s * 12} -3`, '#8c5c48', 0.8); }); },
  m18nuno: (g) => { shape(g, 'M-14 -10Q-4 -16 4 -9Q12 -12 15 -4L10 10Q0 5 -4 12Q-14 8 -12 0Z', CLOTH, { ...O, hi: '#ffffff', lo: DCLOTH, line: '#7c7058', e: 1.4 }); stitch(g, -10, -6, 10, -4, 4); },
  m18hari: (g) => { line(g, 'M0 -30L0 26', INK, 6); line(g, 'M0 -29L0 25', '#d8e0e8', 3.8); line(g, 'M-0.8 -20L-0.8 20', '#ffffff', 1); shape(g, 'M-2.6 22L2.6 22L0 32Z', '#d8e0e8', { ...T, line: INK }); line(g, 'E0 -26 1.4 3', INK, 1.4); line(g, 'M0 -26Q16 -30 14 -14Q12 0 24 4', INK, 3); line(g, 'M0 -26Q16 -30 14 -14Q12 0 24 4', THREAD, 1.6); },
  m18saki: (g) => { shape(g, 'M-34 -2Q-18 -22 4 -18Q24 -16 34 -4Q22 0 10 -3Q-6 -6 -34 -2Z', CLOTH, { ...O, hi: '#ffffff', lo: DCLOTH, line: INK, e: 2.4 }); shape(g, 'M-34 2Q-14 0 4 3Q20 2 34 2Q24 18 4 18Q-18 20 -34 2Z', CLOTH, { ...O, hi: '#ffffff', lo: DCLOTH, line: INK, e: 2.4 }); fill(g, 'M-32 0Q-12 -5 6 -2Q20 0 32 -1Q20 2 4 2Q-14 -1 -32 0Z', '#141c30'); for (let i = 0; i < 6; i++) line(g, `M${-24 + i * 10} ${-3 - (i % 2)}L${-22 + i * 10} ${3 + (i % 2)}`, THREAD, 1); },
};
Object.assign(PROPS, PROPS_M18);

// ───────────── 景色（256×144。空の 高さ 84）─────────────
const grad = (g, y0, y1, ...cs) => { const l = g.createLinearGradient(0, y0, 0, y1); cs.forEach((c, i) => l.addColorStop(i / (cs.length - 1), c)); return l; };
function ho(g) {
  g.fillStyle = grad(g, -20, 96, '#141c38', '#2c3c60', '#5c7090'); g.fillRect(-40, -40, 336, 224);
  for (let i = 0; i < 26; i++) fill(g, `E${hash(i * 3) * 280 - 12} ${hash(i * 5) * 60 - 8} ${0.5 + hash(i) * 0.6} ${0.5 + hash(i) * 0.6}`, '#e8f0ff', 0.7);
  fill(g, 'E60 20 13 13', '#f8f0d4', 0.96); line(g, 'E60 20 21 21', '#f8f0d4', 1.6, 0.14);
  fill(g, 'M-40 92Q20 58 84 78Q150 52 206 76Q250 64 296 82L296 184L-40 184Z', '#8c9cb4');
  g.fillStyle = grad(g, 84, 156, '#dce0e4', '#8c98ac'); g.beginPath(); g.moveTo(-40, 102); g.quadraticCurveTo(60, 80, 128, 94); g.quadraticCurveTo(210, 84, 296, 100); g.lineTo(296, 184); g.lineTo(-40, 184); g.closePath(); g.fill();
  for (const [x0, x1] of [[20, -30], [92, 70], [168, 190], [238, 292]]) { line(g, `M${x0} 90Q${(x0 + x1) / 2} 120 ${x1} 184`, '#74809a', 1.4, 0.7); for (let i = 0; i < 6; i++) { const u = i / 6, x = x0 + (x1 - x0) * u, y = 92 + u * 88; line(g, `M${x - 2.4} ${y}L${x + 2.4} ${y + 1.6}`, '#5c6880', 1, 0.7); } }
  for (const [x, y, r] of [[56, 128, 20], [150, 118, 15], [214, 136, 22]]) fill(g, `E${x} ${y} ${r} ${r * 0.4}`, '#ffd490', 0.16); // 下から すける 町の 灯
}
function kura(g) {
  g.fillStyle = grad(g, -20, 100, '#2c2430', '#4c3c3c', '#6c5444'); g.fillRect(-40, -40, 336, 224);
  for (let i = 0; i < 7; i++) line(g, `M${-20 + i * 48} -40L${-20 + i * 48} 92`, '#241c24', 5, 0.7);
  line(g, 'M-40 6L296 6', '#241c24', 8, 0.8);
  for (const [x, y, r] of [[22, 74, 17], [58, 80, 12], [198, 78, 14], [236, 70, 19]]) for (let k = 0; k < 4; k++) { line(g, `E${x} ${y - k * 5} ${r - k} ${(r - k) * 0.36}`, '#4c3c28', 5); line(g, `E${x} ${y - k * 5} ${r - k} ${(r - k) * 0.36}`, '#b8a47c', 3); }
  for (const [x, l] of [[92, 26], [168, 34]]) { line(g, `M${x} -40L${x} ${l}`, '#a8946c', 2.4); fill(g, `E${x} ${l + 7} 5 7`, '#ffc870', 0.9); fill(g, `E${x} ${l + 7} 20 20`, '#ffb850', 0.13); }
  g.fillStyle = grad(g, 88, 150, '#7c6048', '#3c2c28'); g.fillRect(-40, 90, 336, 100);
  for (let i = 0; i < 8; i++) line(g, `M-40 ${94 + i * i * 1.1}L296 ${94 + i * i * 1.1}`, '#281c1c', 1.2, 0.65);
}
Object.assign(BG, { m18ho: ho, m18kura: kura });
