// 第5部 第2章 第4幕「燃える氷」: 魔物 4しゅ・ヒエモエの 技の「小物」と 景色（書きかたは skfx-m13-props.js と おなじ。名前は m14〜）
// ・景色（BG）: 根の 道（m14ne）・光る 森（m14mori）・山の 心ぞう（m14shin）… 戦いの 背景（c16d-bg.js）と 同じ 絵
// ・★ 赤い 色 ＝ 炎の 形（m12hono）・青い 色 ＝ 氷の とげの 形（m14toge）・湯気 ＝ まるい くも（m14yuge）。色だけで 見分けさせない
import { mixHex, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import { C16D_BG, drawC16dBg, drawC16dFloorBg } from './c16d-bg.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#30203c', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const cheek = (g, x, y, r = 2.6) => fill(g, `E${x} ${y} ${r} ${r * 0.7}`, '#ff8a8a', 0.85);
const INK = '#241a38', COLD = '#1c3878';

export const PROPS_M14 = {
  // ───── ふつうの 魔物（右むき。こまかい 絵が 使えない 時）─────
  m14nezu: (g) => { line(g, 'M-14 10Q-28 12 -26 -4Q-25 -12 -29 -16', '#e080a0', 3); shape(g, 'E-29 -19 5 4.4', '#84f0c4', { ...T, line: '#14605c' }); shape(g, 'M-17 18Q-20 -2 -4 -7Q12 -8 13 18Z', '#8c90dc', { ...O, hi: '#dce4ff', lo: '#4c4c94', line: INK, e: 2.6 }); shape(g, 'E0 -20 9 9', '#7478c0', { ...O, line: INK }); shape(g, 'E0 -20 5.4 5.6', '#84f0c4', T); shape(g, 'M-6 -8Q-4 -20 8 -18Q18 -15 27 -4Q20 5 6 4Q-6 3 -6 -8Z', '#8c90dc', { ...O, hi: '#dce4ff', lo: '#4c4c94', line: INK, e: 2.4 }); fill(g, 'E26 -4 3 2.6', '#e080a0'); eye1(g, 12, -8, 2.6); cheek(g, 7, -1, 3.2); },
  m14kinoko: (g) => { shape(g, 'M-8 20Q-10 4 0 2Q10 4 8 20Q0 24 -8 20Z', '#ecdcea', { ...O, lo: '#a890b4', line: INK }); shape(g, 'E0 4 23 6', '#ffd484', { ...T, line: '#8c4434' }); shape(g, 'M-26 3Q-25 -23 0 -25Q25 -23 26 3Q13 8 0 3Q-13 8 -26 3Z', '#f080bc', { ...O, hi: '#ffdce4', lo: '#a83c8c', line: '#5c1c58', e: 2.8 }); for (const [x, y, r] of [[-17, -11, 4], [16, -12, 4.4], [-5, -19, 3.4], [6, -20, 3]]) fill(g, `E${x} ${y} ${r} ${r * 0.8}`, '#ffecb4'); both((s) => { eye1(g, s * 6, -6, 2.8); cheek(g, s * 13, -1, 3.4); }); },
  m14mogu: (g) => { shape(g, 'M-16 16Q-20 -14 0 -20Q20 -14 16 16Z', '#a07484', { ...O, hi: '#e8c8c4', lo: '#5c3c50', line: INK, e: 3 }); fill(g, 'E2 6 10 9', '#f4e8ec'); both((s) => { fill(g, `E${2 + s * 7} -6 3 1.8`, '#1c1a28'); cheek(g, 2 + s * 11, 0, 3); }); shape(g, 'E3 -1 5 5', '#f0fc7c', { ...T, hi: '#ffffff', line: '#5c7418' }); shape(g, 'M-28 20Q-24 8 -12 11Q0 6 12 11Q24 8 28 20Z', '#886470', { ...O, hi: '#ccaca4', lo: '#4c3448', line: '#2a1a2c', e: 2 }); both((s) => shape(g, `E${s * 16} 9 6 5`, '#e4bca0', { ...T, line: INK })); },
  m14kurage: (g) => { for (const [x, l, c] of [[-14, 14, '#b0b0ff'], [-7, 19, '#f8b8ec'], [0, 16, '#f8b8ec'], [7, 20, '#f8b8ec'], [14, 14, '#b0b0ff']]) line(g, `M${x} 0Q${x + 4} ${l * 0.5} ${x - 1} ${l + 4}`, c, 3.4); shape(g, 'M-23 2Q-24 -24 0 -25Q24 -24 23 2Q15 6 10 1Q4 6 0 1Q-6 6 -10 1Q-16 6 -23 2Z', '#b0b0ff', { ...O, hi: '#f4f6ff', lo: '#6c5cd0', line: '#38308c', e: 2.8 }); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 - 1.57; fill(g, `E${Math.cos(a) * 4.6} ${-17 + Math.sin(a) * 3} 2.8 2.2`, '#acf8ff'); } both((s) => { eye1(g, s * 7, -6, 2.8); cheek(g, s * 13, -2, 3); }); },
  // ───── 技の 小物 ─────
  m14ashi: (g) => { fill(g, 'E0 0 22 20', '#6cffd0', 0.3); shape(g, 'E0 7 10 8', '#84f0c4', { ...O, hi: '#f0fff4', lo: '#28a898', line: '#14605c' }); for (const [x, y] of [[-11, -5], [0, -10], [11, -5]]) shape(g, `E${x} ${y} 4.4 5.2`, '#84f0c4', { ...T, hi: '#f0fff4', line: '#14605c' }); },
  m14houshi: (g) => { fill(g, 'E0 0 20 20', '#ffe6a0', 0.35); shape(g, 'E0 0 9 9', '#fff0a8', { ...T, hi: '#ffffff', lo: '#f8b060', line: '#c87838' }); },
  m14tsuchi: (g) => { shape(g, 'M-17 11L-18 -4L-7 -15L9 -13L18 -1L13 13Z', '#886470', { ...O, hi: '#ccaca4', lo: '#4c3448', line: '#2a1a2c', e: 2.6 }); fill(g, 'E-5 -4 4 2.6', '#ccaca4', 0.8); fill(g, 'E6 4 3 2', '#4c3448', 0.8); },
  m14hana: (g) => { fill(g, 'E0 0 24 24', '#e8ff7c', 0.3); shape(g, 'E0 0 12 12', '#f0fc7c', { ...O, hi: '#ffffff', lo: '#a8c430', line: '#5c7418', e: 3 }); fill(g, 'E-4 -4 3.4 2.6', '#ffffff'); },
  // 氷の とげ（青い 時）
  m14toge: (g) => { for (const [x, r, h] of [[-12, -0.42, 22], [12, 0.42, 22], [0, 0, 34]]) { const s = Math.sin(r), c = Math.cos(r), q = (a, b) => `${x + a * c - b * s} ${16 + a * s + b * c}`; shape(g, `M${q(-6, 0)}L${q(-7, -h * 0.5)}L${q(0, -h)}L${q(7, -h * 0.46)}L${q(6, 0)}Z`, '#6cbcf8', { ...O, hi: '#e4faff', lo: '#2c5cc0', line: COLD, e: 2.4 }); } line(g, 'M-2 -10L-2 10', '#ffffff', 2, 0.85); },
  // ほかほかの 焼き石（赤い ひびと 湯気）
  m14ishi: (g) => { shape(g, 'E0 4 19 15', '#7c5a5c', { ...O, hi: '#d8a890', lo: '#3c2834', line: '#241420', e: 3 }); for (const [w, c] of [[4.4, '#c83424'], [2, '#ffd870']]) line(g, 'M-14 4L-5 1L1 7L9 2L15 6M1 7L-1 16M-5 1L-3 -7', c, w); for (const x of [-7, 7]) line(g, `M${x} -13Q${x + 4} -17 ${x} -21Q${x - 3} -24 ${x + 1} -27`, '#ffffff', 2.6, 0.85); },
  m14yuge: (g) => { shape(g, 'M-24 12Q-30 -2 -16 -6Q-12 -20 3 -17Q17 -20 19 -5Q30 0 23 12Q0 19 -24 12Z', '#ffffff', { ...O, lo: '#b8c4ec', line: '#6c78b4', e: 3 }); both((s) => line(g, `M${s * 7 - 4} -1Q${s * 7} 3 ${s * 7 + 4} -1`, '#5c5888', 2.2)); both((s) => cheek(g, s * 13, 5, 3)); },
  m14biri: (g) => { shape(g, 'M4 -22L-13 3L-3 3L-7 22L13 -5L3 -5L10 -22Z', '#ffe86a', { ...O, hi: '#fffbe0', lo: '#e8a020', line: '#6c4410', e: 2.4 }); },
  m14shippo: (g) => { shape(g, 'M-28 14Q-10 20 6 8Q16 -2 14 -20Q26 -6 18 10Q4 28 -28 22Z', '#8cd0f8', { ...O, hi: '#effcff', lo: '#3c78c8', line: COLD, e: 2.6 }); shape(g, 'M14 -16Q4 -22 14 -34Q26 -24 20 -14Z', '#489cfc', { ...T, hi: '#bcf0ff', line: '#1a2478' }); },
  m14hane: (g) => { shape(g, 'M-6 22Q-26 6 -20 -16Q-14 -8 -9 -9Q-12 -22 -2 -30Q0 -18 6 -15Q10 -24 20 -24Q24 0 6 22Z', '#489cfc', { ...O, hi: '#bcf0ff', lo: '#2c40c8', line: '#1a2478', e: 2.8 }); line(g, 'M0 16Q-10 2 -14 -8M2 14Q0 -6 -3 -20M4 12Q12 -2 15 -16', '#e4fdff', 1.8, 0.8); },
};
Object.assign(PROPS, PROPS_M14);

const scene = (k) => (g) => { const d = C16D_BG[k]; drawC16dBg(g, d, 84); drawC16dFloorBg(g, d, 84); };
Object.assign(BG, { m14ne: scene('c16d_root'), m14mori: scene('c16d_forest'), m14shin: scene('c16d_heart') });
