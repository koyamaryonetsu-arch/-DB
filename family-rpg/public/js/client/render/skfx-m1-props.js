// 第139回 M1: 進化した 仲間の 自分だけの 技の「小物」の 絵（1つ 44×44。まん中が (0,0)。書きかたは skfx-k1-props.js と おなじ）
// ・主役は 魔物の 体と 持ち物: ぷるりんの 羽・光の輪・しずく／うさぎの きね・満月・だんご／キノコの げんこつ・兵隊／がいこつの 刀・舟／ほむらの 太鼓・うちわ・みこし／雪の姫の 髪飾り・お宮
// ・PROPS に 足して つかう（名前は m1〜。k1・k2 と かさならない）。背景（BG）も 4つ 足す
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, starD } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG, glow } from './skfx-k1-kit.js';
import { skyFill, stars, ground } from './axfx-o12-kit.js';
import './skfx-k2-props.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1450', 0.24), in: 0.18, ...o });
const O = { lw: 0.9, e: 1.3 }, T = { lw: 0.6, e: 0.8 };
const wh = (c, k = 0.4) => mixHex(c, '#ffffff', k), bk = (c, k = 0.4) => mixHex(c, '#140a24', k);
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const eyes = (g, x, y, k = 1, c = '#1a1030') => { for (const s of [-1, 1]) { fill(g, `E${x + s * 4 * k} ${y} ${1.4 * k} ${2.2 * k}`, c); fill(g, `E${x + s * 4 * k - 0.4 * k} ${y - 0.9 * k} ${0.55 * k} ${0.7 * k}`, '#ffffff'); } };
const cheek = (g, x, y, k = 1) => { for (const s of [-1, 1]) fill(g, `E${x + s * 7.4 * k} ${y} ${2 * k} ${1.2 * k}`, '#ff8aa8', 0.6); };
// 片方の 羽（右むき。つけ根が (0,0)）
const wing = (g, c = '#ffffff') => {
  const F = [[-0.1, 20], [-0.42, 21], [-0.74, 19.5], [-1.06, 17], [-1.36, 13]];
  F.forEach(([a, l], i) => at(g, 1.6, -1 + i * 0.4, 1, () => shape(g, `M0 -2.6Q${l * 0.55} -4.4 ${l} -0.6Q${l * 0.6} 3.4 0 2.6Z`, i % 2 ? wh(c, 0.2) : c, { ...T, lo: '#e8eefe', line: '#8a98d0', in: 0.03 }), a));
  for (const [a, l] of [[-0.2, 11], [-0.62, 11.5], [-1.04, 9.6]]) at(g, 1, 0, 1, () => shape(g, `M0 -2Q${l * 0.6} -3.2 ${l} 0Q${l * 0.6} 2.6 0 2Z`, '#ffffff', { lw: 0.45, lo: '#e4ecff', line: '#94a2d8', e: 0.6, in: 0.04 }), a);
};
const moonRabbit = (g, c) => { fill(g, 'M-3 7Q-9 5 -7 -1Q-6 -5 -1 -5Q1 -5 2 -4L3.4 -10.6Q5 -12.6 5.8 -10.4L5.4 -5L8.8 -9.8Q10.8 -10.4 10.2 -8L7.6 -3.4Q10.4 -0.6 8 2Q6.4 3.4 4 3L5 7.4L1.8 7.4L0.6 4.4Q-1.4 7.6 -3 7Z', c); fill(g, 'E-8 3 2.2 2.2', c); };
const flame = (g, x, y, s, c = '#ff7a1a', c2 = '#ffe06a') => at(g, x, y, s, () => { shape(g, 'M0 10Q-9 8 -8 0Q-7 -5 -3 -8Q-3 -4 -1 -3Q0 -9 4 -13Q3 -7 6 -4Q10 0 8 5Q6 10 0 10Z', c, { ...T, hi: '#ffd86a', lo: '#d8200a' }); fill(g, 'M0 8.6Q-5 7 -4 2Q-2 -1 0 -4Q1 0 3.6 1.6Q5 6 0 8.6Z', c2); });
const crest = (g, x, y, r, c, c2) => { shape(g, `E${x} ${y} ${r} ${r}`, c, T); at(g, x, y, r / 13, () => flame(g, 0, 1, 0.86, c2, '#fff6c0')); }; // ほむらの 紋
const skull = (g, o = {}) => { // がいこつの 顔（はちまき）
  shape(g, 'M-14 -2Q-15 -17 0 -18Q15 -17 14 -2Q14 5 9 7L8 13Q0 16 -8 13L-9 7Q-14 5 -14 -2Z', '#f4efe0', { ...O, hi: '#ffffff', lo: '#a89ab8' });
  for (const s of [-1, 1]) { fill(g, `E${s * 5.8} -1 4 4.6`, '#1a1030'); if (o.eye) { fill(g, `E${s * 5.8} -0.6 2.2 2.6`, o.eye); fill(g, `E${s * 5.8} -1.2 0.9 1.1`, '#ffffff'); } }
  fill(g, 'M-1.6 6.4L0 3.4L1.6 6.4Z', '#1a1030'); for (let i = -3; i < 4; i++) line(g, `M${i * 2.2} 9L${i * 2.2} 13`, '#5a4a6a', 0.7); line(g, 'M-7.6 9Q0 11 7.6 9', '#5a4a6a', 0.7);
  shape(g, 'M-14.6 -9Q0 -14 14.6 -9L14.2 -5.4Q0 -10 -14.2 -5.4Z', o.band || '#3a5ac8', T); shape(g, 'M13.6 -9L21 -13L19.6 -8L22 -4L13.8 -6Z', o.band || '#3a5ac8', T);
};
const boneHand = (g) => { for (let i = 0; i < 4; i++) shape(g, `R${-4.4 + i * 3.1} ${-3.4 + i * 0.4} 2.6 7 1.3`, '#f4efe0', { ...T, lo: '#b0a4c0' }); shape(g, 'R-6.6 1.8 4.4 2.8 1.4', '#f4efe0', T); };
const kasaCap = (g, c, k = 1) => { // かさ: ふちに 波の おび・まん中に 星の 紋
  shape(g, `M${-19 * k} 2Q${-19 * k} ${-17 * k} 0 ${-18 * k}Q${19 * k} ${-17 * k} ${19 * k} 2Q0 ${7 * k} ${-19 * k} 2Z`, c, { ...O, hi: wh(c, 0.6), lo: bk(c, 0.35), e: 1.8 });
  let d = `M${-18.6 * k} ${1.4 * k}`; for (let i = 0; i < 7; i++) { const x0 = -18.6 + i * 5.31; d += `Q${(x0 + 2.65) * k} ${(-7 - (1 - Math.abs(i - 3) / 3) * 1.6) * k} ${(x0 + 5.31) * k} ${(1.4 + (1 - Math.abs(i - 2.5) / 3.5) * 2) * k}`; }
  fill(g, `${d}Q0 ${6.4 * k} ${-18.6 * k} ${1.4 * k}Z`, '#fff0c8', 0.95); shape(g, starD(0, -10.6 * k, 5.6 * k, 5, 0.5), '#ffe08a', { lw: 0.5, hi: '#ffffff' }); for (const q of [-1, 1]) fill(g, `E${q * 10.6 * k} ${-8.4 * k} ${1.7 * k} ${1.3 * k}`, '#ffd8a0', 0.9);
};

export const PROPS_M1 = {
  // ───── ぷるりんの 家族 ─────
  m1wings: (g) => { for (const s of [-1, 1]) at(g, s * 1.2, 4, 0.98, () => wing(g), 0, s); },
  m1feather: (g) => at(g, 0, 0, 1, () => { shape(g, 'M-17 3Q-6 -10 18 -8Q12 6 -8 8Q-14 8 -17 3Z', '#ffffff', { ...O, lo: '#d4defa', line: '#5a6aa8', in: 0.06 }); line(g, 'M-20 6Q-4 1 14 -6M-6 2L-2 -5M0 0L5 -6M-4 2L2 6M3 -1.4L8 2', '#a8b4e0', 0.7, 0.6); }, -0.2),
  m1puru: (g, c = '#6ac0f8') => { // 今の ぷるりん（mon-fine-pururin.js）と 同じ すがた: まるい 体・くるんと まがった 先・大きな 目
    for (const q of [-1, 1]) at(g, q * 13, 3, 0.4, () => wing(g), -0.25, q);
    shape(g, 'M-1 -9Q0 -15 4 -19Q9 -22 11 -17Q11 -13.6 8 -14.4Q7.4 -17 5.6 -14.6Q4.6 -12 6 -8.6Q18 -5 18 5Q17 15 0 15Q-17 15 -18 5Q-18 -5 -6 -8.4Q-2.4 -9 -1 -9Z', c, { ...O, hi: wh(c, 0.8), lo: bk(c, 0.16), e: 2.2, in: 0.1, line: '#1a4a9a' });
    fill(g, 'E-9 -2.6 3.4 2.2', '#ffffff', 0.85); for (const q of [-1, 1]) { fill(g, `E${q * 5.6} 2.6 3.7 4.2`, '#ffffff'); fill(g, `E${q * 5.6} 3 3 3.6`, '#1a3a8a'); fill(g, `E${q * 5.6} 4.4 2.1 1.9`, '#5ab8ff'); fill(g, `E${q * 5.6 - 1} 1.4 1.2 1.3`, '#ffffff'); fill(g, `E${q * 10.8} 7.6 2.5 1.5`, '#ff9ac0', 0.75); }
    shape(g, 'M-2.4 7.6Q0 8.8 2.4 7.6Q1.6 11 0 11Q-1.6 11 -2.4 7.6Z', '#ff5a7a', { lw: 0.6, line: '#7a1a40' });
  },
  m1halo: (g) => { line(g, 'E0 0 19 7', '#c87a0a', 6.4); line(g, 'E0 0 19 7', '#ffd23a', 4.8); line(g, 'E0 -0.8 19 6.8', '#fffbe0', 1.8); for (const [x, y, r] of [[-15, -5, 4], [16, 4, 3.4], [2, 7.4, 3]]) fill(g, starD(x, y, r, 4, 0.26), '#ffffff'); },
  m1shizuku: (g) => { shape(g, 'M0 -20Q3 -10 9 -3Q14 4 11 11Q8 18 0 18Q-8 18 -11 11Q-14 4 -9 -3Q-3 -10 0 -20Z', '#8af0ff', { ...O, hi: '#ffffff', lo: '#2a9ae8', e: 2.6, line: '#1a5aa0' }); fill(g, 'M-7 4Q-7 -1 -3 -6Q-4 2 -3 9Q-6 9 -7 4Z', '#ffffff', 0.85); fill(g, starD(3, 7, 5.4, 4, 0.26), '#fffbe0'); at(g, 0, -13, 0.34, () => PROPS_M1.m1halo(g)); },
  // ───── うさぎ ─────
  m1kine: (g) => { at(g, 0, 0, 0.88, () => { shape(g, 'R-2 -8 4 29 1.6', '#d8a860', { ...O, hi: '#fff0c8', lo: '#8a5a22' }); shape(g, 'M-20 -19L20 -19Q22 -13 20 -7L-20 -7Q-22 -13 -20 -19Z', '#e0b070', { ...O, hi: '#fff2d0', lo: '#8a5424', e: 1.8 }); shape(g, 'R-20.6 -19.6 5 13.2 1.6', '#fff6e8', T); shape(g, 'R15.6 -19.6 5 13.2 1.6', '#fff6e8', T); line(g, 'M-12 -15L12 -15.4M-11 -11L10 -10.6', '#a8743a', 0.8, 0.7); shape(g, 'R-3.4 -20.6 6.8 15.4 1.6', '#e8404a', T); line(g, 'M-3 9L3 7M-3 13L3 11', '#e8404a', 1.4); }, 0.42); },
  m1usu: (g) => { shape(g, 'M-16 -6Q-13 4 -9 7L-12 18L12 18L9 7Q13 4 16 -6Z', '#c08a4a', { ...O, h: true, hi: '#f0c888', lo: '#6a3e18' }); shape(g, 'E0 -6 16 5', '#8a5424', { ...T, hi: '#5a3010', lo: '#c89a5a' }); shape(g, 'M-13 -7Q-10 -15 0 -15Q11 -15 13 -7Q6 -3 0 -3.4Q-8 -3 -13 -7Z', '#ffffff', { ...O, lo: '#c8cce8' }); line(g, 'M-12 9Q0 12 12 9', '#6a3e18', 1.2); },
  m1mochi: (g) => { shape(g, 'M-15 6Q-17 -4 -8 -9Q-2 -13 5 -10Q16 -7 16 3Q16 10 8 11Q-1 13 -8 11Q-14 11 -15 6Z', '#ffffff', { ...O, lo: '#c4c8ea', e: 2.4 }); fill(g, 'E-5 -4 4 2.4', '#ffffff'); fill(g, 'E-10 6 1 1', '#f0c8d8'); },
  m1mangetsu: (g) => { shape(g, 'E0 0 20 20', '#ffe07a', { ...O, hi: '#fffbe0', lo: '#e8a030', e: 2.6, line: '#a86a1a' }); for (const [x, y, r] of [[-10, -9, 3.4], [11, 9, 3], [-12, 7, 2.2], [9, -12, 2]]) fill(g, `E${x} ${y} ${r} ${r * 0.9}`, '#e8b04a', 0.6); at(g, -1, 1, 1.12, () => moonRabbit(g, '#c8862a')); fill(g, 'E-9 -12 5 2.6', '#ffffff', 0.45); },
  m1dango: (g) => { shape(g, 'M-17 8L17 8L14 12L9 12L11 20L-11 20L-9 12L-14 12Z', '#e8b878', { ...O, h: true, hi: '#fff0d0', lo: '#9a6430' }); fill(g, 'E0 16 2.4 2.4', '#7a4a20'); for (const [x, y] of [[-10, 3], [0, 3], [10, 3], [-5, -5.4], [5, -5.4], [0, -13.6]]) shape(g, `E${x} ${y} 5.7 5.7`, '#fffdf4', { ...T, lo: '#d0c8e4', e: 1.6, line: '#6a5a8a' }); },
  m1susuki: (g) => { for (const [x, a, h] of [[-4, -0.34, 36], [0, -0.06, 41], [4, 0.26, 37], [7, 0.52, 30]]) at(g, x * 0.4, 21, 1, () => { line(g, `M0 0Q1 ${-h * 0.5} 0 ${-h * 0.72}`, '#8aa84a', 1.3); shape(g, `M0 ${-h * 0.6}Q-4 ${-h * 0.8} 1.4 ${-h}Q5 ${-h * 0.82} 1 ${-h * 0.6}Z`, '#f4e0b0', { ...T, hi: '#ffffff', lo: '#c89a58' }); }, a); },
  m1usagi: (g) => { shape(g, 'M-17 8Q-19 2 -13 -1Q-6 -6 2 -4L6 -7Q4 -17 -1 -20Q-1 -23 3 -21Q9 -17 10 -9Q12 -18 17 -20Q20 -19 18 -15Q15 -10 14 -7Q19 -5 19 -1Q18 3 13 3Q12 7 8 8L14 13Q13 16 9 14L2 9Q-4 10 -7 9L-14 16Q-18 16 -17 12Z', '#ffffff', { ...O, lo: '#b8c0e8', line: '#4a4a8a' }); fill(g, 'M3.4 -18Q7 -15 7.8 -10.6Q6 -14 2.6 -17Z', '#ffb0c8'); fill(g, 'E13.6 -2.6 1.3 1.8', '#e0304a'); fill(g, 'E-18 5 3 3', '#ffffff'); fill(g, 'E17.6 -0.6 0.9 0.8', '#ff8aa8'); },
  // ───── キノコ ─────
  m1genkotsu: (g) => { shape(g, 'M-22 -6L-8 -8L-8 9L-22 8Z', '#f4e2c0', { ...O, lo: '#b89a78' }); shape(g, 'M-17 -9Q-11 -13 -8 -9L-8 11Q-11 14 -17 10Z', '#e0483a', O); shape(g, starD(-12.6, 1, 3.4, 5, 0.5), '#ffe08a', { lw: 0.4 }); shape(g, 'M-9 -11Q3 -17 13 -14Q20 -11 19 -5L19 9Q18 15 8 15L-7 13Q-11 0 -9 -11Z', '#fff0d0', { ...O, hi: '#ffffff', lo: '#d0a878', e: 1.8 }); for (let i = 0; i < 4; i++) shape(g, `R9.4 ${-13.4 + i * 6.7} 11 7 3.2`, '#fff6e0', { ...O, e: 0.9, lo: '#d8b088' }); shape(g, 'M-5 5Q4 1 13 3.6Q16.4 6 12.6 9.6Q4 12 -4 11.6Z', '#fffaf0', { ...O, e: 1, lo: '#dcb890' }); },
  m1kinohei: (g, c = '#e8504a') => { line(g, 'M13 18L13 -16', '#a8743a', 1.8); shape(g, 'M13 -16L22 -12.6L13 -9Z', '#ffd23a', T); shape(g, 'M-7 2Q-9 12 -7 15L7 15Q9 12 7 2Z', '#fff2dc', { ...O, lo: '#d0b090' }); for (const s of [-1, 1]) { shape(g, `E${s * 4.4} 17.6 4 2.6`, '#8a5a30', T); shape(g, `E${s * 9} 8 2.6 2.6`, '#fff2dc', T); } at(g, 0, 1, 0.76, () => kasaCap(g, c)); eyes(g, 0, 7.4, 0.86); cheek(g, 0, 10.4, 0.8); },
  m1daiou: (g) => { shape(g, 'M-9 4Q-13 16 -9 20L9 20Q13 16 9 4Z', '#fff2dc', { ...O, lo: '#c8a880' }); at(g, 0, 3, 1.02, () => kasaCap(g, '#d8303a')); shape(g, 'M-9 -15L-11 -23L-5 -19L0 -25L5 -19L11 -23L9 -15Q0 -12 -9 -15Z', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#c87a0a' }); fill(g, 'E0 -18.4 1.6 1.8', '#e8304a'); line(g, 'M-7 8.4L-2.4 10M7 8.4L2.4 10', '#3a1a1a', 1.7); fill(g, 'E-4.4 12 1.4 1.8', '#1a1030'); fill(g, 'E4.4 12 1.4 1.8', '#1a1030'); shape(g, 'M-7 15.4Q-3 13 0 15Q3 13 7 15.4Q3 18.6 0 16.6Q-3 18.6 -7 15.4Z', '#a8683a', T); },
  m1ki: (g) => { shape(g, 'M-4 20Q-2 8 -3 0L4 0Q3 8 6 20Z', '#8a5a30', { ...O, hi: '#d0a068' }); for (const [x, y, r, c] of [[-9, -3, 9, '#2a9a4a'], [9, -3, 9, '#2a9a4a'], [0, -11, 11, '#4ac05a'], [-5, -7, 6, '#7ae07a']]) shape(g, `E${x} ${y} ${r} ${r * 0.86}`, c, { ...T, e: 1.6 }); },
  // ───── がいこつ剣士 ─────
  m1dokuro: (g) => skull(g, { band: '#3a5ac8' }),
  m1kensei: (g) => skull(g, { band: '#6a3ab8', eye: '#5ae8ff' }),
  m1katana: (g) => at(g, 0, 0, 1, () => { shape(g, 'M-7 1.6Q12 -1 28 -9Q22 1.4 -7 5Z', '#eef4ff', { ...O, hi: '#ffffff', lo: '#7a8ac0' }); line(g, 'M-6 3.2Q10 1 24 -6', '#ffffff', 0.9); shape(g, 'E-8.4 3.2 2.4 5.6', '#ffd23a', T); shape(g, 'M-23 7.4L-9.6 1L-8.8 5L-22 11Z', '#5a2a8a', O); at(g, -15.4, 5.6, 0.86, () => boneHand(g), -0.34); }, -PI / 4),
  m1fune: (g) => { line(g, 'M-14 4L-14 -15Q-14 -18 -10 -18', '#5a4a7a', 1.8); shape(g, 'M-13.4 -17L-6.6 -17L-6 -7L-14 -7Z', '#a8f4ff', { ...O, hi: '#ffffff', lo: '#3a9ae0', line: '#2a3a7a' }); fill(g, 'M-10 -9Q-13 -11 -10 -15Q-7 -11 -10 -9Z', '#ffffff'); shape(g, 'M-22 1Q-14 6 0 6Q14 6 22 -2Q20 13 9 15L-9 15Q-19 12 -22 1Z', '#9ab0e0', { ...O, hi: '#e8f4ff', lo: '#3a3a7a', e: 1.8, line: '#1a1a4a' }); line(g, 'M-19 6Q-10 9.6 0 9.6Q12 9.6 19.6 4', '#4a5aa0', 1); line(g, 'M2 5L16 -17', '#c8b080', 1.6); },
  m1higan: (g) => { line(g, 'M0 22L0 0', '#5a9a4a', 1.8); for (let i = 0; i < 9; i++) at(g, 0, 0, 1, () => { shape(g, 'M0 0Q7 -5 12 -15Q15 -17 14 -12Q9 0 0 2Z', '#e8203a', { ...T, hi: '#ff8a8a', lo: '#9a0a2a' }); }, i / 9 * TAU); for (let i = 0; i < 9; i++) line(g, `M0 0L${cos(i / 9 * TAU + 0.3) * 17} ${sin(i / 9 * TAU + 0.3) * 17}`, '#ff6a7a', 0.6); },
  // ───── ほむら ─────
  m1taiko: (g) => { shape(g, 'M-15 12L-19 21L-13 21L-9 14ZM15 12L19 21L13 21L9 14Z', '#7a3a1a', O); shape(g, 'E0 0 19.4 19.4', '#c8301a', { ...O, hi: '#ff8a4a', lo: '#6a0e0a', e: 2 }); shape(g, 'E0 0 15 15', '#fff2d8', { ...O, lo: '#e0b888' }); for (let i = 0; i < 16; i++) fill(g, `E${cos(i / 16 * TAU) * 17.2} ${sin(i / 16 * TAU) * 17.2} 1.2 1.2`, '#ffd23a'); flame(g, 0, 1.4, 1.02, '#ff5a1a', '#ffd23a'); },
  m1bachi: (g) => at(g, 0, 0, 1, () => { shape(g, 'R-3 -20 6 36 3', '#f0c070', { ...O, hi: '#fff2d0', lo: '#9a6020' }); shape(g, 'R-3.4 9 6.8 10 2', '#e8303a', T); shape(g, 'E0 -19 4 4', '#fff2d0', T); }, 0.7),
  m1uchiwa: (g) => { shape(g, 'R-2.4 8 4.8 14 2', '#8a3a1a', O); shape(g, 'M0 11Q-19 9 -19 -6Q-18 -21 0 -21Q18 -21 19 -6Q19 9 0 11Z', '#e8301a', { ...O, hi: '#ff9a4a', lo: '#8a0e1a', e: 2 }); line(g, 'M0 8Q-15 6.4 -15.6 -6Q-15 -17.6 0 -17.8Q15 -17.6 15.6 -6Q15 6.4 0 8Z', '#ffd23a', 1.3); flame(g, 0, -4, 1.06, '#ffb01a', '#fff6c0'); line(g, 'M-4 18L-9 21M-4 18L-8 23', '#ffd23a', 1.2); },
  m1mikoshi: (g) => { shape(g, 'R-22 9 44 3 1', '#c88a4a', O); shape(g, 'M-12 -3L12 -3L11 9L-11 9Z', '#e8303a', { ...O, h: true }); shape(g, 'R-4 -2 8 10 0.6', '#ffd86a', T); fill(g, 'R-0.5 -2 1 10 0', '#a8661a'); for (const s of [-1, 1]) shape(g, `R${s * 9.4 - 1.4} -3 2.8 12 0.6`, '#ffd23a', T); shape(g, 'M-20 -2Q-13 -4 -9 -11Q0 -15 9 -11Q13 -4 20 -2Q12 -1 0 -1Q-12 -1 -20 -2Z', '#2a1a3a', { ...O, hi: '#8a6ac0' }); line(g, 'M-19 -2.4Q-12 -4 -8 -10.6M19 -2.4Q12 -4 8 -10.6', '#ffd23a', 1.4); flame(g, 0, -17, 0.72); for (const s of [-1, 1]) { shape(g, `E${s * 16} 3 3 3.8`, '#ff8a3a', { ...T, hi: '#fff2a0' }); fill(g, `R${s * 16 - 1.6} -1.4 3.2 1.2 0`, '#2a1a1a'); } },
  // ───── 雪 ─────
  m1kanzashi: (g) => at(g, 0, 0, 1, () => { shape(g, 'M-3 -6L3 -6L0.6 22L-0.6 22Z', '#8ae4ff', { ...O, hi: '#ffffff', lo: '#2a7ad8', line: '#1a4a9a' }); for (const [x, l] of [[-9, 13], [9, 13], [-5.4, 9], [5.4, 9]]) shape(g, `M${x - 1.8} -8L${x + 1.8} -8L${x} ${-8 + l}Z`, '#c8f4ff', { ...T, hi: '#ffffff', lo: '#5ab0f0' }); for (let i = 0; i < 6; i++) at(g, 0, -12, 1, () => { shape(g, 'M-2 -1.6L0 -10.4L2 -1.6Z', '#eafaff', { ...T, lo: '#7ac8f8' }); }, i / 6 * TAU); shape(g, 'E0 -12 3.6 3.6', '#5a9aff', { ...T, hi: '#ffffff' }); }),
  m1hime: (g) => { // ふぶき姫（前むき。両手を そえて ふうっと 息を ふく）
    shape(g, 'M-13 -6Q-19 8 -20 22L20 22Q19 8 13 -6Z', '#cfe6ff', { ...O, hi: '#ffffff', lo: '#8ab4ec', line: '#3a5aa0', in: 0.08 }); // 長い 髪
    shape(g, 'M-8 9Q-15 15 -16 22L16 22Q15 15 8 9Z', '#5a8ae8', { ...O, hi: '#bfe0ff', lo: '#2a4ab0' }); shape(g, 'M-5 9L0 17L5 9Z', '#ffffff', { ...T, lo: '#c8dcff' });
    shape(g, 'E0 -1.6 11 10.6', '#fff6f2', { ...O, lo: '#f0d0e0', line: '#5a4a8a', in: 0.06 });
    shape(g, 'M-13 2Q-14 -17 0 -17.4Q14 -17 13 2Q11 -5 6.6 -8.4Q3 -5.4 -1 -9Q-5.4 -5 -9 -5Q-11.4 -2 -13 2Z', '#dcefff', { ...T, hi: '#ffffff', lo: '#9ac4f4', line: '#3a5aa0' });
    for (const q of [-1, 1]) { line(g, `M${q * 7.8} -0.4Q${q * 5.4} 2.6 ${q * 2.8} -0.2`, '#3a4a9a', 1.5); line(g, `M${q * 7.8} -0.6L${q * 9} -1.8`, '#3a4a9a', 0.9); fill(g, `E${q * 7} 3.8 2.3 1.3`, '#ff9ab8', 0.75); }
    shape(g, 'E0 5 1.15 1.25', '#ff7a98', { lw: 0.4, lo: '#e04a70' }); for (const q of [-1, 1]) shape(g, `M${q * 17} 17Q${q * 8} 9 ${q * 3.4} 9.4L${q * 4} 12.8Q${q * 9} 14 ${q * 14} 22Z`, '#a8d0ff', { ...T, hi: '#ffffff', lo: '#5a8ae0' });
    at(g, 9.6, -12.6, 0.5, () => PROPS_M1.m1kanzashi(g), 0.5); for (let i = -2; i < 3; i++) at(g, i * 4.6, -16.6 + Math.abs(i) * 1.5, 1, () => shape(g, `M-1.7 1.4L0 ${-6.4 + Math.abs(i) * 1.4}L1.7 1.4Z`, '#aeecff', { ...T, hi: '#ffffff', lo: '#4a9ae8' }), i * 0.16);
  },
  m1mai: (g) => { // まう ゆきむすめ
    shape(g, 'M-7 0Q-12 12 -17 21L17 21Q12 12 7 0Z', '#8ac4ff', { ...O, hi: '#ffffff', lo: '#4a6ad0', e: 1.8 }); line(g, 'M-13.6 16Q0 19 13.6 16', '#ffffff', 1.6);
    for (const s of [-1, 1]) shape(g, `M${s * 4} -3L${s * 20} -13L${s * 22} 4L${s * 7} 4Z`, '#b8dcff', { ...O, hi: '#ffffff', lo: '#5a8ae0' }); shape(g, 'R-7 1 14 4 1', '#ff8ab0', T);
    shape(g, 'M-9 0Q-11 -20 0 -20Q11 -20 9 0Q6 -4 0 -4Q-6 -4 -9 0Z', '#4a5aa8', { ...O, hi: '#a8c0ff' }); shape(g, 'E0 -9 6.6 6.8', '#fff2ee', { ...T, lo: '#e0c0d8' }); fill(g, 'M-7 -11Q-3 -17 0 -13Q3 -17 7 -11Q5 -17 0 -17.4Q-5 -17 -7 -11Z', '#4a5aa8'); for (const s of [-1, 1]) line(g, `M${s * 4.2} -8.6Q${s * 2.8} -7 ${s * 1.4} -8.6`, '#3a3a7a', 1); cheek(g, 0, -5.8, 0.6); at(g, 7, -16, 0.36, () => PROPS_M1.m1kanzashi(g), 0.4);
  },
  m1miya: (g) => { // 雪の お宮
    shape(g, 'M-21 20L-19 15L19 15L21 20Z', '#ffffff', { ...O, lo: '#8ab4e8' }); shape(g, 'R-14 2 28 13 0.6', '#d8f0ff', { ...O, hi: '#ffffff', lo: '#7ab0f0', line: '#3a5aa0' }); for (const x of [-12, -5, 5, 12]) shape(g, `R${x - 1.3} 1 2.6 14 0.8`, '#8ac8ff', T); shape(g, 'M-3.4 15L-3.4 6Q0 3 3.4 6L3.4 15Z', '#2a5ab8', { ...T, hi: '#8ae4ff' });
    shape(g, 'M-22 3Q-13 1 -10 -5L10 -5Q13 1 22 3Q12 4.6 0 4.4Q-12 4.6 -22 3Z', '#ffffff', { ...O, lo: '#8ab8f0', line: '#3a5aa0' }); shape(g, 'R-8 -11 16 6.4 0.6', '#d8f0ff', T); for (const x of [-6, 0, 6]) shape(g, `R${x - 1} -11 2 6.4 0.4`, '#8ac8ff', { lw: 0.3 });
    shape(g, 'M-16 -10Q-8 -12 -5 -18Q0 -21 5 -18Q8 -12 16 -10Q8 -8.6 0 -8.8Q-8 -8.6 -16 -10Z', '#ffffff', { ...O, lo: '#8ab8f0', line: '#3a5aa0' }); for (let i = -4; i < 5; i++) fill(g, `M${i * 4.6 - 1.2} 3.6L${i * 4.6 + 1.2} 3.6L${i * 4.6} ${8 - Math.abs(i % 2) * 2}Z`, '#bfeaff'); fill(g, starD(0, -21, 3.4, 6, 0.4), '#eaffff');
  },
};
for (const [k, v] of Object.entries(PROPS_M1)) { if (PROPS[k]) throw new Error(`m1 prop ${k}`); PROPS[k] = v; }

// ───────────── 背景 ─────────────
const W = 256;
Object.assign(BG, {
  // すすきの 野原の 夜
  m1tsuki: (g) => { skyFill(g, [[0, '#0a1038'], [0.45, '#2a3a8a'], [0.68, '#8a8ad8']]); stars(g, 90, 4, 80); for (let i = -1; i < 8; i++) fill(g, `E${i * 40 + 10} 102 34 ${12 + hash(i + 3) * 8}`, '#1c2660'); ground(g, 98, '#8a90b8', '#262a54'); for (let i = 0; i < 40; i++) { const x = (i < 20 ? i * 4.4 : W - (i - 20) * 4.4) - 2, h = 20 + hash(i) * 22, k = (hash(i * 3) - 0.3) * 12; line(g, `M${x} 116Q${x + k * 0.2} ${116 - h * 0.6} ${x + k} ${116 - h}`, '#c8b878', 0.9, 0.8); line(g, `M${x + k * 0.6} ${116 - h * 0.78}L${x + k} ${116 - h}`, '#fff0c8', 2.6, 0.75); } },
  // 森の おく（光の すじ）
  m1mori: (g) => { skyFill(g, [[0, '#0e3a2a'], [0.45, '#2a8a4a'], [0.68, '#d0f0a0']]); g.fillStyle = '#f0ffc0'; for (let i = 0; i < 6; i++) { g.globalAlpha = 0.13; g.beginPath(); g.moveTo(40 + i * 36, -8); g.lineTo(58 + i * 36, -8); g.lineTo(20 + i * 36, 110); g.lineTo(-14 + i * 36, 110); g.closePath(); g.fill(); } g.globalAlpha = 1; for (let i = 0; i < 9; i++) { const x = i < 5 ? i * 17 - 4 : W - (i - 5) * 19 + 4, w = 7 + hash(i) * 6; fill(g, `M${x - w * 0.5} -8L${x + w * 0.5} -8L${x + w * 0.8} 104L${x - w * 0.8} 104Z`, i % 2 ? '#4a3420' : '#5e4428'); fill(g, `M${x - w * 0.4} -8L${x - w * 0.1} -8L${x - w * 0.2} 104L${x - w * 0.6} 104Z`, '#8a6a44', 0.5); } for (let i = 0; i < 26; i++) fill(g, `E${hash(i * 3) * W} ${hash(i * 7) * 16 - 6} ${14 + hash(i) * 12} 9`, i % 2 ? '#1a6a3a' : '#2f9048', 0.95); ground(g, 98, '#7ac86a', '#1a4a2a'); },
  // 三途の 川: 青い 水と 赤い 花
  m1sanzu: (g) => { skyFill(g, [[0, '#0a0626'], [0.45, '#2a2466'], [0.68, '#7a8ad8']]); glow(g, 128, 60, 80, '#5ab8ff', 0.5); for (let i = 0; i < 12; i++) fill(g, `E${hash(i * 5) * W} ${40 + hash(i * 3) * 44} ${26 + hash(i) * 24} 4.6`, '#b8d0ff', 0.12); ground(g, 92, '#4a90d8', '#0a1444'); for (let i = 0; i < 26; i++) { const x = hash(i * 3) * W - 14, y = 96 + hash(i * 7) * 40; line(g, `M${x} ${y}Q${x + 14} ${y - 2.4} ${x + 28} ${y}`, '#c8f0ff', 0.9, 0.5); } for (let i = 0; i < 24; i++) { const x = i < 12 ? i * 6.4 - 6 : W - (i - 12) * 6.4 + 6, y = 100 + Math.abs(12 - i) * 0.5 + hash(i) * 14; line(g, `M${x} ${y + 12}L${x} ${y}`, '#3a7a4a', 1); for (let k = 0; k < 7; k++) line(g, `M${x} ${y}Q${x + cos(k / 7 * TAU) * 3} ${y + sin(k / 7 * TAU) * 3 - 2} ${x + cos(k / 7 * TAU) * 5.4} ${y + sin(k / 7 * TAU) * 4.4 - 1}`, '#ff3a50', 1.3); } },
  // 銀世界
  m1gin: (g) => { skyFill(g, [[0, '#8a9ab8'], [0.45, '#c8d4e4'], [0.68, '#f8fbff']]); for (let i = 0; i < 11; i++) { const x = i * 26 - 4, h = 18 + hash(i) * 26; for (let k = 0; k < 3; k++) fill(g, `M${x} ${98 - h + k * 8}L${x + 9 + k * 2} ${110 - h + k * 9}L${x - 9 - k * 2} ${110 - h + k * 9}Z`, k % 2 ? '#ffffff' : '#b8c8dc'); } ground(g, 98, '#ffffff', '#a8b8d0'); for (let i = 0; i < 50; i++) fill(g, starD(hash(i * 3) * W, hash(i * 7) * 140, 1 + hash(i) * 1.6, 4, 0.3), '#ffffff', 0.9); },
});
