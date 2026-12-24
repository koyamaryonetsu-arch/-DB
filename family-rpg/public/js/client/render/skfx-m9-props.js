// 第5部 第1章 第2幕「草の海」: 魔物 6しゅ・オオツバサ・ドスンの 技の「小物」と 景色（書きかたは skfx-m6-props.js と おなじ。名前は m9〜）
// ・景色（BG）: 草の海（m9sougen）・渡り鳥の 岩（m9iwa）・草の たおれた 丸い 所（m9maru）
// ・魔物の 姿（m9dori・m9kakure・m9hana・m9mogu・m9wata・m9tonbo）は 姿の 絵（MON_FINE）が ない・まだの 時の 主役
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, skyFill, ground } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG } from './skfx-k1-kit.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#1a3040', 0.26), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.4 }, T = { lw: 0.6, e: 0.8 };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const eye1 = (g, x, y, r = 1.8) => { fill(g, `E${x} ${y} ${r} ${r * 1.2}`, '#1c1a28'); fill(g, `E${x - r * 0.3} ${y - r * 0.4} ${r * 0.4} ${r * 0.45}`, '#ffffff'); };
const flower = (g, x, y, r, c, mid = '#ffe26a') => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; fill(g, `E${x + cos(a) * r} ${y + sin(a) * r} ${r * 0.72} ${r * 0.72}`, c); } fill(g, `E${x} ${y} ${r * 0.56} ${r * 0.56}`, mid); };
const blades = (g, x, y, n, h, c, w = 1.4) => { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 2.2; line(g, `M${x + o} ${y}Q${x + o} ${y - h * 0.6} ${x + o * 2} ${y - h * (0.8 + hash(i + x) * 0.4)}`, c, w); } };
const GRN = { ...O, hi: '#c8f08a', lo: '#2a6a34', line: '#143a20' };

export const PROPS_M9 = {
  // ───── ふつうの 魔物（右むき）─────
  m9dori: (g) => { // スタコラドリ
    for (const [a, b] of [[-3, -9], [3, 11]]) { line(g, `M${a} 6L${(a + b) / 2 + 2} 13L${b} 21L${b + 5} 21`, '#c88a4a', 2.4); } shape(g, 'M-17 -6Q-24 -10 -23 0Q-16 11 -2 10Q12 9 11 -1Q8 -10 -4 -10Z', '#7a6a8c', { ...O, hi: '#c8bce0', lo: '#3c3050', line: '#1e1830', e: 2.4 }); for (const y of [-6, -1, 4]) shape(g, `M-14 ${y}Q-24 ${y - 3} -27 ${y + 2}Q-20 ${y + 4} -13 ${y + 4}Z`, '#f0e8f8', T); shape(g, 'M6 -2Q9 -14 11 -21L16 -20Q15 -10 13 0Z', '#e8a86a', O); shape(g, 'E15 -21 5.6 4.8', '#e8a86a', O); shape(g, 'M19 -23L28 -20L19 -18Z', '#ffc84a', T); eye1(g, 16, -22.4, 1.7); line(g, 'M11 -25Q8 -30 5 -28M13 -26Q12 -31 9 -31', '#e0486a', 1.8);
  },
  m9kakure: (g) => { // カクレンボウ（葉っぱを かぶった トカゲ）
    line(g, 'M-12 8Q-24 12 -22 2Q-20 -4 -15 -1', '#5aa84a', 4); shape(g, 'M-16 10Q-16 -3 0 -4Q14 -6 23 1Q24 8 14 10Z', '#6cbc50', GRN); for (const x of [-9, 6]) line(g, `M${x} 9L${x - 3} 15L${x + 2} 15`, '#4a9440', 2.6); for (const x of [-8, -2, 5]) fill(g, `E${x} 3 2.2 1.6`, '#b8e884', 0.9); eye1(g, 15, 0, 2.4); line(g, 'M15 6Q19 7 22 5', '#1e4a24', 1); shape(g, 'M-9 -4Q-3 -20 18 -14Q12 -3 -2 -3Z', '#3a9444', { ...GRN, e: 1.8 }); line(g, 'M-8 -4Q4 -10 17 -14M0 -8L-1 -13M6 -10L7 -15', '#c8f08a', 0.9);
  },
  m9hana: (g) => { // ハナセオイ
    for (const x of [-13, -4, 6, 14]) shape(g, `R${x - 3} 8 6.4 12 2`, '#7ab8a0', { ...O, line: '#1c4840' }); shape(g, 'M-22 8Q-25 -9 -3 -10Q17 -10 19 8Q10 14 -2 14Q-15 14 -22 8Z', '#8accb0', { ...O, hi: '#d8f8e4', lo: '#3c8070', line: '#1c4840', e: 2.6 }); shape(g, 'M15 -4Q21 -13 27 -8Q31 -1 25 4Q18 5 15 2Z', '#8accb0', { ...O, line: '#1c4840' }); eye1(g, 24, -4, 1.8); fill(g, 'E26 0 1.7 1', '#ff9aa8', 0.8); blades(g, -4, -8, 9, 9, '#4aa04a', 2); for (const [x, y, c] of [[-17, -10, '#ff8ab8'], [-10, -16, '#ffd84a'], [-3, -12, '#ffffff'], [4, -17, '#ff7a6a'], [10, -11, '#c88aff']]) flower(g, x, y, 2.6, c); shape(g, 'M14 -22Q9 -29 7 -23Q9 -20 14 -21Q19 -20 21 -23Q19 -29 14 -22Z', '#8ad8ff', T);
  },
  m9mogu: (g) => { // モグモグラン
    shape(g, 'M-21 14Q-24 -12 0 -15Q22 -14 21 14Q0 20 -21 14Z', '#8a6450', { ...O, hi: '#d8b8a0', lo: '#4a3028', line: '#241410', e: 3 }); shape(g, 'M-12 15Q-12 2 0 2Q12 2 12 15Q0 18 -12 15Z', '#e8d0b4', { ...T, line: '#4a3028' }); both((s) => { shape(g, `E${s * 13} -1 7 6.4`, '#e8a888', { ...T, line: '#4a3028' }); shape(g, `M${s * 15} 8L${s * 26} 6L${s * 24} 10L${s * 27} 12L${s * 23} 14L${s * 24} 18L${s * 14} 14Z`, '#f0d8c0', { ...T, line: '#4a3028' }); eye1(g, s * 5, -7, 1.5); }); shape(g, 'M-4 -4Q0 -9 4 -4Q0 1 -4 -4Z', '#ff9a9a', T); line(g, 'M-8 3L-13 7M-3 4L-4 8', '#6aa84a', 1.4); blades(g, 0, -13, 5, 7, '#6aa84a', 1.6);
  },
  m9wata: (g) => { // ワタゲマル
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = 19 + hash(i) * 4; line(g, `M${cos(a) * 9} ${sin(a) * 9}L${cos(a) * r} ${sin(a) * r}`, '#f4f8ff', 1.1); for (const d of [-0.12, 0.12]) line(g, `M${cos(a) * r * 0.86} ${sin(a) * r * 0.86}L${cos(a + d) * (r + 2)} ${sin(a + d) * (r + 2)}`, '#ffffff', 0.8); } shape(g, 'E0 0 13 13', '#f8fbff', { ...O, hi: '#ffffff', lo: '#b8c8e8', line: '#6a80a8', e: 3 }); both((s) => { eye1(g, s * 4.6, -1, 2); fill(g, `E${s * 8} 3 1.8 1.1`, '#ff9aa8', 0.8); }); line(g, 'M-1.6 3.4Q0 5 1.6 3.4', '#3a4a6a', 1); shape(g, 'M0 -13Q-6 -20 -2 -24Q1 -19 0 -13Q5 -19 8 -17Q5 -12 0 -13Z', '#7ac84a', T);
  },
  m9tonbo: (g) => { // スケルトンボ
    for (const [a, l] of [[-2.55, 26], [-2.05, 25], [-1.05, 25], [-0.55, 26]]) at(g, 2, -2, 1, () => { shape(g, `M0 -1Q${l * 0.5} -6 ${l} -2Q${l + 1} 3 ${l * 0.6} 3Q${l * 0.2} 2 0 1Z`, '#c8f4ff', { ...T, hi: '#ffffff', lo: '#7ac8e8', line: '#3a7a9a' }); line(g, `M2 0L${l - 2} 0M${l * 0.4} -4L${l * 0.45} 2M${l * 0.7} -4L${l * 0.72} 2`, '#6ab0d0', 0.6); fill(g, `E${l - 5} -1.4 2 1`, '#ffb84a', 0.9); }, a); shape(g, 'M-26 6Q-10 -2 6 -5L8 0Q-8 5 -25 9Z', '#2a7ac0', { ...O, hi: '#9adcff', lo: '#123a6a', line: '#0a1e3a' }); for (const x of [-20, -13, -6]) line(g, `M${x} ${3 - x * -0.16}L${x + 1} ${8 - x * -0.16}`, '#8ae0ff', 1); shape(g, 'E9 -3 6 5.4', '#3a90d0', { ...O, line: '#0a1e3a' }); both((s) => shape(g, `E${12 + s * 0.8} ${-4 + s * 3.2} 3.6 3.4`, '#5ae0b0', { ...T, hi: '#e8fff4', line: '#0a3a30' }));
  },
  // ───── 技の 小物 ─────
  m9kinomi: (g) => { shape(g, 'E0 2 9 10', '#c8843c', { ...O, hi: '#ffd8a0', lo: '#6a3c14', line: '#2e1606', e: 2 }); shape(g, 'M-11 -3Q0 -15 11 -3Q0 1 -11 -3Z', '#7a5428', { ...O, line: '#2e1606' }); line(g, 'M0 -10L1 -15', '#4a3014', 2); fill(g, 'E-3 2 2 3.4', '#ffffff', 0.45); },
  m9watage: (g) => { line(g, 'M0 14L0 -4', '#e8f0ff', 1.2); for (let i = 0; i < 9; i++) { const a = PI + (i / 8) * PI; line(g, `M0 -4L${cos(a) * 15} ${-4 + sin(a) * 12}`, '#ffffff', 1.2); } shape(g, 'M0 11Q3 15 0 20Q-3 15 0 11Z', '#a87a4a', T); },
  m9prism: (g) => { shape(g, 'M0 -18L16 12L-16 12Z', '#d8f8ff', { ...O, hi: '#ffffff', lo: '#8ac8f0', line: '#3a7ab0', e: 2.4 }); line(g, 'M0 -18L4 12M0 -18L-6 12', '#ffffff', 0.9); },
  m9kage: (g) => { // 空から おちる 影（翼を 広げた 形。上から）
    fill(g, 'M0 -13Q4 -10 4 -5Q14 -13 25 -7Q17 -5 14 1Q8 -1 5 5Q4 14 0 20Q-4 14 -5 5Q-8 -1 -14 1Q-17 -5 -25 -7Q-14 -13 -4 -5Q-4 -10 0 -13Z', '#0a1420');
  },
  m9yoku: (g) => { // とび下りて くる 翼竜（下むき。前から）
    both((s) => { shape(g, `M${s * 3} -4Q${s * 12} -20 ${s * 25} -21Q${s * 22} -11 ${s * 17} -5Q${s * 14} -8 ${s * 11} -1Q${s * 8} -3 ${s * 4} 5Z`, '#8ab8ec', { ...O, hi: '#f0f8ff', lo: '#3a68b0', line: '#1a2848', e: 2 }); line(g, `M${s * 4} -3Q${s * 12} -17 ${s * 24} -20`, '#ffffff', 1.6); shape(g, `M${s * 19} -20Q${s * 24} -22 ${s * 25} -20Q${s * 23} -13 ${s * 20} -10Z`, '#f08a5a', T); }); shape(g, 'M-5 -8Q0 -12 5 -8Q6 2 3 8L0 24L-3 8Q-6 2 -5 -8Z', '#f0f4ff', { ...O, hi: '#ffffff', lo: '#8aa0cc', line: '#1a2848', e: 1.8 }); shape(g, 'M-3 8L3 8L0 24Z', '#ffc05a', { ...T, line: '#5a2a10' }); shape(g, 'M-3 -8L0 -22L3 -8Z', '#f0a060', T); both((s) => eye1(g, s * 3, 2, 1.6));
  },
  m9kuchi: (g) => { // 翼竜の 頭と くちばし（右むき）
    shape(g, 'M-4 -9L-27 -18L-10 1Z', '#f0a060', { ...O, hi: '#ffe0b8', lo: '#b0603a', line: '#1a2848' }); shape(g, 'M-12 -4Q-6 -13 5 -9L28 1L5 4Z', '#ffc868', { ...O, hi: '#fff0c0', lo: '#c87a34', line: '#1a2848', e: 2 }); shape(g, 'M-10 4L25 4L4 12Q-7 13 -10 4Z', '#f0a850', { ...O, line: '#1a2848' }); shape(g, 'M-12 -4Q-8 -12 2 -9.6Q6 -4 2 3L-9 3Z', '#f0f4ff', { ...O, hi: '#ffffff', lo: '#8aa0cc', line: '#1a2848' }); eye1(g, 0, -4, 2.4);
  },
  m9kusadama: (g) => { // 大きな 草の 玉（ドスン）
    shape(g, 'E0 0 22 21', '#7a8a4a', { ...O, hi: '#c8d88a', lo: '#3a4a24', line: '#1a240e', e: 4 }); for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + r * 0.5, d = 6 + r * 6; shape(g, `E${cos(a) * d} ${sin(a) * d} 4.4 3.8`, r % 2 ? '#9aa860' : '#b8a878', { ...T, line: '#3a4a24' }); } for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; at(g, cos(a) * 20, sin(a) * 19, 1, () => blades(g, 0, 0, 3, 7, i % 3 ? '#5aa83c' : '#8ad058', 1.6), a + PI / 2); } flower(g, 9, -12, 2.4, '#ffffff'); flower(g, -12, 8, 2.4, '#ff9ab8');
  },
  m9shippo: (g) => { // 草の 生えた しっぽ（左から のびる）
    shape(g, 'M-28 -5Q-6 -13 14 -5Q26 -4 26 4Q24 13 12 9Q-6 14 -28 9Z', '#c8a888', { ...O, hi: '#f4e0c4', lo: '#7a5c48', line: '#2e2018', e: 2.6 }); for (const x of [-20, -11, -2, 7]) shape(g, `M${x - 4} -7L${x} -15L${x + 4} -7Z`, '#d8c89a', T); shape(g, 'E20 2 9 8.4', '#8a98cc', { ...O, hi: '#d8e0ff', lo: '#4a5490', line: '#1e2448' }); blades(g, -14, -8, 4, 7, '#5aa83c', 1.6); blades(g, 3, -8, 4, 7, '#7ac84a', 1.6);
  },
  m9ashi: (g) => { // どすんと おりる 足
    shape(g, 'M-11 -30L11 -30Q12 -8 16 2Q18 13 0 13Q-18 13 -16 2Q-12 -8 -11 -30Z', '#c8a888', { ...O, hi: '#f4e0c4', lo: '#7a5c48', line: '#2e2018', e: 3 }); for (const x of [-9, 0, 9]) shape(g, `M${x - 4} 13Q${x} 4 ${x + 4} 13Z`, '#f0e4c0', T); blades(g, -4, -20, 5, 7, '#5aa83c', 1.6);
  },
  m9goe: (g) => { // 声（ひろがる 波と ！）
    for (const [r, w] of [[8, 2.6], [15, 2.2], [22, 1.8]]) line(g, `M${-6 + r * 0.7} ${-r * 0.7}Q${-6 + r * 1.25} 0 ${-6 + r * 0.7} ${r * 0.7}`, '#fff4c0', w); shape(g, 'M-24 -5L-14 -5L-4 -13L-4 13L-14 5L-24 5Z', '#ff9a4a', { ...O, hi: '#ffe0b0', line: '#5a2408' });
  },
};
// 紙（±25）から はみ出さない ように ちぢめる
const FIT = { m9dori: 0.82, m9kakure: 0.9, m9hana: 0.84, m9mogu: 0.86, m9wata: 0.95, m9tonbo: 0.84, m9yoku: 0.94, m9kuchi: 0.84, m9shippo: 0.82, m9kage: 0.96, m9kusadama: 0.88, m9goe: 0.92 };
for (const [k, v] of Object.entries(PROPS_M9)) { if (PROPS[k]) throw new Error(`m9 prop ${k}`); PROPS[k] = FIT[k] ? (g, c) => { g.save(); g.scale(FIT[k], FIT[k]); v(g, c); g.restore(); } : v; }

const cloud = (g, x, y, s, c = '#ffffff', a = 0.85) => { for (const [dx, dy, r] of [[-14, 2, 8], [-4, -3, 11], [8, -1, 10], [17, 3, 7]]) fill(g, `E${x + dx * s} ${y + dy * s} ${r * s} ${r * s * 0.62}`, c, a); };
const row = (g, y, h, n, c, seed) => { for (let i = 0; i < n; i++) { const x = (i + hash(i * 3 + seed)) / n * 268 - 6, k = 0.7 + hash(i * 7 + seed) * 0.6; line(g, `M${x} ${y}Q${x + 1} ${y - h * k * 0.6} ${x + 4 * k} ${y - h * k}`, c, 1.6); } };
// ───────────── 景色 ─────────────
Object.assign(BG, {
  // 草の 海: どこまでも つづく 草の 波・遠くの 丘・大きな 雲
  m9sougen: (g) => {
    skyFill(g, [[0, '#4aa8e8'], [0.6, '#a8dcf4'], [1, '#f4f8d8']]); cloud(g, 54, 26, 1.3); cloud(g, 176, 18, 1); cloud(g, 232, 44, 0.8, '#ffffff', 0.7); fill(g, 'M-6 96Q40 70 92 84Q150 62 204 82Q236 72 264 84L264 104L-6 104Z', '#7ab8a0'); fill(g, 'M-6 100Q70 84 140 94Q210 84 264 96L264 110L-6 110Z', '#6ab458');
    ground(g, 98, '#8ad058', '#3a8a34'); for (let k = 0; k < 5; k++) { const y = 102 + k * 11; fill(g, `M-6 ${y}Q30 ${y - 7} 66 ${y}Q102 ${y + 7} 138 ${y}Q174 ${y - 7} 210 ${y}Q240 ${y + 6} 264 ${y}L264 ${y + 7}L-6 ${y + 7}Z`, k % 2 ? '#a8e068' : '#5cb048', 0.45); row(g, y + 5, 9 + k, 34, k % 2 ? '#4a9c3c' : '#c8f088', k * 11); }
  },
  // 渡り鳥の 岩: 高い 岩の 上。下に 草の 海・近い 空
  m9iwa: (g) => {
    skyFill(g, [[0, '#2a78c8'], [0.55, '#8accf0'], [1, '#ffe8c0']]); cloud(g, 200, 60, 1.2, '#ffffff', 0.9); cloud(g, 40, 70, 1, '#ffffff', 0.8); fill(g, 'M-6 100L-6 84Q60 78 128 84Q200 78 264 86L264 100Z', '#6ab458', 0.9); for (const [x, h, w] of [[16, 62, 34], [236, 74, 40], [62, 30, 22]]) shape(g, `M${x - w / 2} 104L${x - w * 0.36} ${104 - h}L${x + w * 0.1} ${98 - h}L${x + w * 0.4} ${108 - h}L${x + w / 2} 104Z`, '#b88a6a', { ...O, hi: '#f0d0b0', lo: '#6a4438', line: '#3a2018', e: 3 });
    ground(g, 100, '#d8a87c', '#8a5c44'); for (let i = 0; i < 16; i++) shape(g, `E${hash(i * 3) * 256} ${108 + hash(i * 7) * 36} ${5 + hash(i) * 7} ${2.6 + hash(i * 5) * 3}`, '#c89070', T); for (let i = 0; i < 9; i++) { const x = hash(i * 13) * 256, y = 16 + hash(i * 5) * 40; line(g, `M${x - 5} ${y - 2}Q${x - 2} ${y - 4} ${x} ${y}Q${x + 2} ${y - 4} ${x + 5} ${y - 2}`, '#2a4a6a', 1.2, 0.7); }
  },
  // 草の たおれた 丸い 所: うずまきに たおれた 草・まわりは 高い 草・夕方の 光
  m9maru: (g) => {
    skyFill(g, [[0, '#f0a060'], [0.55, '#ffd890'], [1, '#fff4c8']]); fill(g, 'E206 40 17 17', '#fff8d8', 0.95); cloud(g, 70, 26, 1.2, '#fff0d8', 0.8); for (let k = 0; k < 3; k++) row(g, 104, 34 - k * 8, 50, ['#7aa048', '#5c9040', '#8ab850'][k], k * 17);
    ground(g, 100, '#c8c070', '#7a8a3c'); fill(g, 'E128 126 122 25', '#e0d488'); for (let r = 0; r < 5; r++) for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + r * 0.3, R = 24 + r * 22, b = a + 0.2; line(g, `M${128 + cos(a) * R} ${126 + sin(a) * R * 0.21}L${128 + cos(b) * R * 1.02} ${126 + sin(b) * R * 0.21}`, r % 2 ? '#a8a04c' : '#f4ecac', 1.5, 0.85); }
  },
});
