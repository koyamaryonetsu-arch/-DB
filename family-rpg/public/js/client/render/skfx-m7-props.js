// 第4部 第3章 第4幕 B班: 谷の いちばん 下の 魔物・大きなほしがりの 技の「小物」と 景色（書きかたは skfx-m6-props.js と おなじ。名前は m7〜）
// ・景色（BG）: お皿の くぼみの ならぶ 階段（m7soko）・大皿の ゆかの 広間（m7hiroma）・夜明けの 食卓（m7yoake）… 戦いの 背景（c14d-bg.js）と 同じ 絵
// ・魔物の 姿（m7tawa・m7peji・m7isu・m7moya）は 姿の 絵（MON_FINE）が ない・まだの 時の 主役
import { sin, cos, TAU, mixHex, shape as shape0, fill, line } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';
import { C14D_BG, drawC14dBg, drawC14dFloorBg } from './c14d-bg.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1450', 0.24), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const eyes = (g, x, y, d, r = 1.7) => both((s) => { fill(g, `E${x + s * d} ${y} ${r} ${r * 1.25}`, '#2a1c2a'); fill(g, `E${x + s * d - 0.5} ${y - 0.7} ${r * 0.36} ${r * 0.4}`, '#ffffff'); });
const cheek = (g, x, y, d) => both((s) => fill(g, `E${x + s * d} ${y} 1.9 1.1`, '#ff9aa8', 0.75));
const DARK = { ...O, hi: '#8a6ac0', lo: '#140a24', line: '#0a0614' }, WOOD = { ...O, hi: '#e8b478', lo: '#6a3c18', line: '#3a1e0a' };
const RIM = ['#4a90dc', '#e0524a', '#5ab880', '#e8a83c'];

export const PROPS_M7 = {
  // ───── ふつうの 魔物 ─────
  m7tawa: (g) => { // 重なった お皿の タワー
    for (let i = 0; i < 9; i++) { const y = 20 - i * 4.8, x = sin(i * 1.3) * 2.2, w = 21 - Math.abs(i - 3) * 1.1; shape(g, `M${x - w} ${y - 3}Q${x - w * 0.8} ${y + 5} ${x} ${y + 5.4}Q${x + w * 0.8} ${y + 5} ${x + w} ${y - 3}Q${x} ${y - 6} ${x - w} ${y - 3}Z`, '#ffffff', { ...O, lo: '#c4cee8', line: '#2e3a60' }); line(g, `M${x - w + 1.6} ${y - 1.2}Q${x} ${y + 4} ${x + w - 1.6} ${y - 1.2}`, RIM[i % 4], 1.8); }
    shape(g, 'E-0.6 -20 15 4', '#ffffff', { ...T, lo: '#c8d4ec', line: '#2e3a60' }); eyes(g, 1, 1, 6, 2.3); cheek(g, 1, 5, 10); line(g, 'M-2 5.6Q1 8 4 5.6', '#3a2a3a', 1.4);
  },
  m7peji: (g) => { // 飛ぶ ページ（右むき）
    shape(g, 'M-4 -2Q-14 -24 -28 -20Q-20 -10 -14 4Z', '#fff4dc', { ...O, lo: '#d8c4a0', line: '#4a3420' }); shape(g, 'M2 -4Q8 -26 24 -26Q18 -12 12 2Z', '#fffaf0', { ...O, lo: '#d8c4a0', line: '#4a3420' }); shape(g, 'M-10 -4L12 -8L18 8L-6 14Z', '#fff8ea', { ...O, lo: '#d8c4a0', line: '#4a3420' });
    for (let i = 0; i < 3; i++) line(g, `M${-6 + i * 1.4} ${0 + i * 4}L${3 + i * 1.4} ${-1.6 + i * 4}`, '#c8b498', 1); shape(g, 'M17 1L25 4L17.6 7Z', '#f0a83c', T); eyes(g, 11, 0, 3, 1.7); line(g, 'M-7 12Q-16 14 -20 20Q-24 25 -29 22', '#d8344c', 2.8);
  },
  m7isu: (g) => { // 待って いる いす
    both((s) => { line(g, `M${s * 11} 8L${s * 15} 24`, '#8a5426', 4); line(g, `M${s * 6} 8L${s * 7} 23`, '#6a3c18', 3.4); }); shape(g, 'R-15 -26 30 30 4', '#b47438', WOOD); shape(g, 'R-10.6 -22 21.2 21 3', '#5a74c8', { ...T, hi: '#b8c8ff', lo: '#2e3e88' }); shape(g, 'M-18 2L18 2L20 10L-20 10Z', '#c4823e', WOOD); eyes(g, 0, -13, 4.6, 2); cheek(g, 0, -9, 7.6); line(g, 'M-2.6 -7.6Q0 -5.4 2.6 -7.6', '#1c2450', 1.4); both((s) => shape(g, `E${s * 14} -26 3 3`, '#f0b838', T));
  },
  m7moya: (g) => { // もやの 子（おなかに 灯り）
    shape(g, 'M-20 18Q-26 6 -18 -2Q-18 -24 0 -25Q18 -24 18 -2Q26 6 20 18Q13 24 7 19Q0 25 -7 19Q-13 24 -20 18Z', '#c8c4f0', { ...O, hi: '#ffffff', lo: '#8a84c8', line: '#4a4488', e: 3 }); fill(g, 'E0 9 9 8', '#fff0b8', 0.8); shape(g, 'M0 1Q7 8 4 13Q0 16 -4 13Q-7 8 0 1Z', '#ffb83c', { ...T, hi: '#fff8c0', line: '#a05a14' }); eyes(g, 0, -9, 6, 2.2); cheek(g, 0, -4.6, 10); line(g, 'M-1.8 -4Q0 -2.6 1.8 -4', '#4a4070', 1.3);
  },
  // ───── 技の 小物 ─────
  m7sara: (g) => { shape(g, 'E0 0 21 21', '#ffffff', { ...O, lo: '#b8c8e8', line: '#2e4a80', e: 2.4 }); line(g, 'E0 0 16.6 16.6', '#4a90dc', 2); line(g, 'E0 0 11 11', '#c8d8f0', 1.3); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; fill(g, `E${cos(a) * 16.6} ${sin(a) * 16.6} 1.5 1.5`, '#ffe08a'); } fill(g, 'M-14 -9Q-8 -17 2 -17Q-7 -13 -12 -6Z', '#ffffff'); },
  m7tori: (g) => { // 紙の 鳥（右むき）
    shape(g, 'M-24 -6L2 -2L24 -10L6 6L-6 14L-4 4Z', '#fffaf0', { ...T, lo: '#c8b498', line: '#4a3a2a' }); shape(g, 'M-6 0Q-10 -16 -20 -22Q-2 -20 8 -2Z', '#ffffff', { ...T, lo: '#d8c8b0', line: '#4a3a2a' }); line(g, 'M-20 -5L6 5', '#c8b498', 1);
  },
  m7te: (g) => { // 上から 下りて くる 大きな 手（指が 下むき）
    shape(g, 'M-12 -27Q0 -30 12 -27Q15 -14 17 -6L-17 -6Q-15 -14 -12 -27Z', '#4a2e78', { ...DARK, e: 2.4 }); [[-17, 15, 0.16], [-7.4, 24, 0.05], [2.8, 25, -0.04], [12.8, 20, -0.12]].forEach(([x, y, k]) => { shape(g, `M${x - 4.8} -7L${x - 4.4 - k * 20} ${y - 5}Q${x - k * 22} ${y + 4} ${x + 4.4 - k * 20} ${y - 5}L${x + 4.8} -7Z`, '#5a3a90', { ...DARK, e: 1.8 }); fill(g, `E${x - k * 21} ${y - 3} 2.4 3`, '#c8b0f0', 0.85); }); shape(g, 'M-16 -14Q0 -20 16 -14Q20 -5 14 0Q0 4 -15 0Q-20 -5 -16 -14Z', '#4a2e78', { ...DARK, e: 2.4 }); line(g, 'M-10 -9Q0 -13 9 -10', '#a88ad8', 1.4, 0.8); shape(g, 'M16 -10Q27 -6 24 5Q21 9 18.6 5Q19 -1 13 -3Z', '#5a3a90', DARK);
  },
  m7onaka: (g) => { // まるい おなか（うずまき）
    shape(g, 'E0 0 24 23', '#2e1a50', { ...DARK, e: 4 }); fill(g, 'E-1 0 18 17', '#4a2e78', 0.7); line(g, 'M9 9Q-9 15 -11 0Q-10 -12 2 -11Q12 -9 10 1Q7 8 -1 6Q-6 3 -3 -2Q0 -5 3 -2', '#b89af0', 3.4); fill(g, 'M-19 -9Q-14 -18 -5 -20Q-14 -14 -16 -6Z', '#a88ad8', 0.8);
  },
};
// わく（±25）に 入る 大きさに ちぢめる
const FIT = { m7tawa: 0.92, m7peji: 0.82, m7isu: 0.86, m7moya: 0.94, m7tori: 0.94, m7te: 0.82 };
for (const [k, v] of Object.entries(PROPS_M7)) { if (PROPS[k]) throw new Error(`m7 prop ${k}`); PROPS[k] = FIT[k] ? (g) => { g.save(); g.scale(FIT[k], FIT[k]); v(g); g.restore(); } : v; }

// ───────────── 景色（戦いの 背景と 同じ 絵。地面の 高さ 98）─────────────
const scene = (k) => (g) => { const d = C14D_BG[k]; g.save(); drawC14dBg(g, d, 98); drawC14dFloorBg(g, d, 98); g.restore(); };
Object.assign(BG, { m7soko: scene('c14d_deep'), m7hiroma: scene('c14d_big'), m7yoake: scene('c14d_dawn') });
