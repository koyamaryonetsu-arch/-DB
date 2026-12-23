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
const wing = (g) => { // 姿の 絵（mon-fine-evo.js）と 同じ: 上へ のびる 丸い 先の 白い 羽
  const F = [[0.26, 9], [0.06, 13], [-0.16, 16.5], [-0.4, 19.5], [-0.64, 21.5], [-0.88, 21]];
  const fe = (l, w, o) => shape(g, `M0 ${-w}Q${l * 0.5} ${-w * 1.7} ${l - 2} ${-w * 1.2}Q${l + 1.6} 0 ${l - 2.4} ${w}Q${l * 0.5} ${w * 1.4} 0 ${w}Z`, '#ffffff', { ...T, lo: '#dfe9fb', line: '#7a90c8', in: 0.04, ...o });
  F.forEach(([a, l], i) => at(g, 1.4, 2 - i * 0.5, 1, () => { fe(l, 2.5); line(g, `M3 0L${l - 4} -0.4`, '#b8ccf0', 0.5, 0.8); }, a));
  for (const [a, l] of [[0.1, 7], [-0.3, 10], [-0.7, 11.4]]) at(g, 1, 1, 1, () => fe(l, 2.2, { lw: 0.45, line: '#8a9cd4', e: 0.6 }), a);
};
const moonRabbit = (g, c) => { fill(g, 'M-3 7Q-9 5 -7 -1Q-6 -5 -1 -5Q1 -5 2 -4L3.4 -10.6Q5 -12.6 5.8 -10.4L5.4 -5L8.8 -9.8Q10.8 -10.4 10.2 -8L7.6 -3.4Q10.4 -0.6 8 2Q6.4 3.4 4 3L5 7.4L1.8 7.4L0.6 4.4Q-1.4 7.6 -3 7Z', c); fill(g, 'E-8 3 2.2 2.2', c); };
const flame = (g, x, y, s, c = '#ff7a1a', c2 = '#ffe06a') => at(g, x, y, s, () => { shape(g, 'M0 10Q-9 8 -8 0Q-7 -5 -3 -8Q-3 -4 -1 -3Q0 -9 4 -13Q3 -7 6 -4Q10 0 8 5Q6 10 0 10Z', c, { ...T, hi: '#ffd86a', lo: '#d8200a' }); fill(g, 'M0 8.6Q-5 7 -4 2Q-2 -1 0 -4Q1 0 3.6 1.6Q5 6 0 8.6Z', c2); });
const crest = (g, x, y, r, c, c2) => { shape(g, `E${x} ${y} ${r} ${r}`, c, T); at(g, x, y, r / 13, () => flame(g, 0, 1, 0.86, c2, '#fff6c0')); }; // ほむらの 紋
const skull = (g, o = {}) => { // がいこつの 顔と えりもと（はちまきの まん中に 星・光る 目）。姿の 絵（mon-fine-evo2.js）と 同じ
  if (o.hair) { for (const q of [-1, 1]) shape(g, `M${q * 11} -12Q${q * 21} -8 ${q * 20} 12L${q * 16} 7L${q * 14} 15Q${q * 10} 4 ${q * 10} -6Z`, '#f4f6ff', { ...T, lo: '#b4bce4', line: '#5a5a9a' }); }
  shape(g, 'M-18 22Q-17 12 -8 11L8 11Q17 12 18 22Z', o.cloth, { ...O, hi: wh(o.cloth, 0.4), lo: bk(o.cloth, 0.4) }); shape(g, 'M-7 11L0 21L7 11Z', '#f4efe0', { ...T, lo: '#a89ab8' }); line(g, 'M-9 11L0 22L9 11', o.trim, 1.6); shape(g, 'M-10 10Q0 15 10 10L9 14Q0 18 -9 14Z', o.scarf, T);
  shape(g, 'M-13 -4Q-14 -18 0 -19Q14 -18 13 -4Q13 2 8.4 4L7.4 10Q0 13 -7.4 10L-8.4 4Q-13 2 -13 -4Z', '#f6f0dc', { ...O, hi: '#ffffff', lo: '#b8a898', in: 0.12 });
  for (const s of [-1, 1]) { fill(g, `E${s * 5.4} -3 4 4.2`, '#1a1030'); fill(g, `E${s * 5.4} -2.8 2.5 2.7`, o.eye); fill(g, `E${s * 5.4 - 0.6} -3.6 0.95 1.1`, '#ffffff'); line(g, `M${s * 2} -7L${s * 9} -8.6`, '#8a7a6a', 0.9); }
  fill(g, 'M-1.5 3.4L0 0.8L1.5 3.4Z', '#1a1030'); for (let i = -3; i < 4; i++) line(g, `M${i * 2} 5.6L${i * 2} 9.4`, '#6a5a5a', 0.7); line(g, 'M-7 7.4Q0 9 7 7.4', '#6a5a5a', 0.7);
  if (o.hair) { for (const [x, a, l] of [[-9, -0.7, 9], [-5, -0.34, 12], [0, 0.04, 14], [5, 0.4, 12], [9, 0.76, 9]]) at(g, x, -14, 1, () => shape(g, `M-3 2Q-3 ${-l * 0.6} 1.6 ${-l}Q3.6 ${-l * 0.5} 3 2Z`, '#f8faff', { ...T, lo: '#b4bce4', line: '#5a5a9a' }), a); for (let i = -2; i < 3; i++) shape(g, `E${i * 3.6} ${12.4 - Math.abs(i) * 0.9} 2.6 2.6`, '#ffffff', { lw: 0.4, lo: '#c4cae8' }); } else line(g, 'M3 -18L5 -14.6L3.6 -13L6.6 -11', '#6a5a5a', 0.7);
  shape(g, 'M13 -11L21 -16L20 -10.6L23 -7L13.4 -7.6Z', o.band, T); shape(g, 'M-13.6 -10Q0 -14 13.6 -10L13.4 -6.4Q0 -10 -13.4 -6.4Z', o.band, T); shape(g, starD(0, -10.4, 3.2, 5, 0.46), '#ffd23a', { lw: 0.4, hi: '#fffbd0' });
};
const boneHand = (g) => { for (let i = 0; i < 4; i++) shape(g, `R${-4.4 + i * 3.1} ${-3.4 + i * 0.4} 2.6 7 1.3`, '#f4efe0', { ...T, lo: '#b0a4c0' }); shape(g, 'R-6.6 1.8 4.4 2.8 1.4', '#f4efe0', T); };
const kasaCap = (g, c, k = 1, star = true) => { // かさ: 赤に 白い 水玉・ふちは クリーム色の 波。姿の 絵（mon-fine-evo2.js）と 同じ
  let d = `M${-19 * k} ${-1 * k}`; for (let i = 0; i < 8; i++) { const x0 = -19 + i * 4.75; d += `Q${(x0 + 2.4) * k} ${(6.4 + sin((i + 0.5) / 8 * PI) * 2.4) * k} ${(x0 + 4.75) * k} ${(1.4 + sin((i + 1) / 8 * PI) * 2) * k}`; }
  shape(g, `${d}Q${19 * k} -4 0 -4Q${-19 * k} -4 ${-19 * k} ${-1 * k}Z`, '#fff0cc', { ...T, lo: '#d8b888' });
  shape(g, `M${-19.4 * k} ${1 * k}Q${-20 * k} ${-14 * k} ${-9 * k} ${-16 * k}Q${-6 * k} ${-20 * k} 0 ${-18.6 * k}Q${6 * k} ${-20 * k} ${9 * k} ${-16 * k}Q${20 * k} ${-14 * k} ${19.4 * k} ${1 * k}Q0 ${6 * k} ${-19.4 * k} ${1 * k}Z`, c, { ...O, hi: wh(c, 0.5), lo: bk(c, 0.35), e: 1.8 });
  for (const [x, y, r] of [[-13.4, -5, 2.6], [13.4, -5, 2.6], [-6.4, -14, 2.2], [6.4, -14, 2.2], ...(star ? [] : [[0, -7, 2.8]])]) fill(g, `E${x * k} ${y * k} ${r * k} ${r * 1.12 * k}`, '#fff6e4', 0.96);
  if (star) shape(g, starD(0, -7 * k, 5 * k, 5, 0.48), '#ffd23a', { lw: 0.5, hi: '#fffbd0' });
};
const donguri = (g, x, y, k = 1) => at(g, x, y, k, () => { shape(g, 'M-4 -1Q-4 5 0 7Q4 5 4 -1Z', '#c8843a', { ...T, hi: '#ffd89a', lo: '#7a4414' }); shape(g, 'M-5 0Q-5 -5 0 -5.4Q5 -5 5 0Q0 1.6 -5 0Z', '#7a5a2a', T); line(g, 'M0 -5L1 -7.4', '#5a3a1a', 1.2); });
const kobushi = (g, x, y, k, s) => at(g, x, y, k, () => { shape(g, 'M-6 -5Q-7 -8 -4 -8Q0 -10 4 -8Q8 -8 7 -4L7 4Q6 8 0 8Q-6 8 -7 3Z', '#fff0d0', { ...T, lo: '#d0a878' }); for (let i = -1; i < 2; i++) line(g, `M${i * 3.4} -8L${i * 3.4} 0`, '#b08a5a', 0.7); line(g, 'M-6 1Q0 3 6 0', '#b08a5a', 0.7); }, 0, s);
const usagi = (g, o) => { // とびはねる うさぎ（横むき）
  if (o.cape) shape(g, 'M-6 -3Q-20 -8 -23 4Q-16 1 -15 8Q-8 3 0 8Z', o.cape, { ...O, hi: wh(o.cape, 0.4) });
  shape(g, 'M-17 8Q-19 2 -13 -1Q-6 -6 2 -4L6 -7Q4 -17 -1 -20Q-1 -23 3 -21Q9 -17 10 -9Q12 -18 17 -20Q20 -19 18 -15Q15 -10 14 -7Q19 -5 19 -1Q18 3 13 3Q12 7 8 8L14 13Q13 16 9 14L2 9Q-4 10 -7 9L-14 16Q-18 16 -17 12Z', o.c, { ...O, hi: '#ffffff', lo: o.lo, line: o.line });
  fill(g, 'M2 -19.4Q7.6 -15 8.2 -9.6Q5 -14 1.4 -17.6Z', '#ff9ab4'); fill(g, 'M16.6 -18Q13.4 -14 12.4 -8.6Q14.8 -11 17 -15Z', '#ff9ab4'); shape(g, 'M9.4 -7.4L13 -15L13.6 -6.8Z', '#ffc83a', { lw: 0.5, hi: '#fff6c0', lo: '#b8700a' }); fill(g, 'E14 -2.8 1.7 2.1', '#e0304a'); fill(g, 'E14.5 -3.5 0.6 0.7', '#ffffff'); fill(g, 'E-18 5 3 3', '#ffffff'); fill(g, 'E18.4 -0.8 1 0.9', '#ff8aa8'); fill(g, 'E12 0.6 1.8 1', '#ff9ab4', 0.7);
  if (o.cape) { shape(g, 'M-7 -3.6Q0 -7 6 -4.4Q10 0 8 7Q0 9 -7 8Q-9 2 -7 -3.6Z', o.cape, { ...T, hi: wh(o.cape, 0.4) }); line(g, 'M6 -4.4Q10 0 8 7M-7 8Q0 9 8 7', '#ffd23a', 1.2); shape(g, 'R-1 1.4 9.6 2.6 0.8', '#e8303a', { lw: 0.4 }); for (const [a, b] of [[-4, 0], [-2, 5]]) fill(g, starD(a, b, 1.4, 5, 0.45), '#ffe06a'); } else { shape(g, 'M5 -6Q10 1 15 1.6L9 8.4Q3 4 5 -6Z', '#3a6ad0', { ...T, hi: '#a8c8ff' }); fill(g, 'E9.6 2.4 2.3 2.3', '#ffd23a'); fill(g, 'E10.6 1.6 1.8 1.8', '#3a6ad0'); }
};
const musume = (g, o) => { // 雪の 娘・姫（前むき。胸から 上）
  if (o.crystal) for (let i = -2; i < 3; i++) at(g, i * 2, -2, 1, () => { line(g, 'M0 0L0 -20M0 -14L-4 -18M0 -14L4 -18', '#3a6ab8', 3.4); line(g, 'M0 0L0 -20M0 -14L-4 -18M0 -14L4 -18', '#b8e8ff', 2); }, i * 0.62);
  shape(g, 'M-12 -8Q-17 6 -16.4 20L16.4 20Q17 6 12 -8Z', o.hair, { ...O, hi: wh(o.hair, 0.4), lo: o.hlo, line: o.line, in: 0.08 });
  shape(g, 'M-9 9Q-18 12 -20 22L20 22Q18 12 9 9Z', o.cloth, { ...O, hi: '#ffffff', lo: o.clo, line: o.line }); shape(g, 'M-4.6 10L0 17L4.6 10Z', '#ffffff', { ...T, lo: '#c8dcff' }); line(g, 'M-5.4 10L0 18L5.4 10', o.eri, 1.6); for (let i = -3; i < 4; i++) shape(g, `E${i * 3.8} ${12.4 - Math.abs(i) * 0.7} 2.8 2.6`, '#ffffff', { lw: 0.4, lo: '#c8d8f0' });
  shape(g, 'E0 -1.4 10.4 10.4', '#fff4ee', { ...O, lo: '#f4d4d8', line: '#5a4a7a', in: 0.06 });
  shape(g, 'M-12.4 4Q-14 -17 0 -17.4Q14 -17 12.4 4Q11 -4 8.6 -8.4Q4 -6 0 -9.6Q-4 -6 -8.6 -8.4Q-11 -4 -12.4 4Z', o.hair, { ...T, hi: wh(o.hair, 0.5), lo: o.hlo, line: o.line });
  for (const q of [-1, 1]) { fill(g, `E${q * 4.4} 0.4 2.9 3.6`, '#1a2a6a'); fill(g, `E${q * 4.4} 1.2 2.2 2.6`, '#3a8af0'); fill(g, `E${q * 4.4 - 0.9} -1 1.1 1.3`, '#ffffff'); fill(g, `E${q * 7.6} 4.6 2 1.2`, '#ff8aa8', 0.75); }
  shape(g, 'E0 5.6 1.2 1.2', '#ff6a88', { lw: 0.4 });
};
export const PROPS_M1 = {
  // ───── ぷるりんの 家族 ─────
  m1wings: (g) => { for (const s of [-1, 1]) at(g, s * 1.2, 4, 0.98, () => wing(g), 0, s); },
  m1feather: (g) => at(g, 0, 0, 1, () => { shape(g, 'M-17 3Q-6 -10 18 -8Q12 6 -8 8Q-14 8 -17 3Z', '#ffffff', { ...O, lo: '#d4defa', line: '#5a6aa8', in: 0.06 }); line(g, 'M-20 6Q-4 1 14 -6M-6 2L-2 -5M0 0L5 -6M-4 2L2 6M3 -1.4L8 2', '#a8b4e0', 0.7, 0.6); }, -0.2),
  m1puru: (g, c = '#5ab4f8') => { // 今の ぷるりん（mon-fine-pururin.js）と 同じ すがた: まるい 体・くるんと まがった 先・大きな 目
    for (const q of [-1, 1]) at(g, q * 12, 1, 0.5, () => wing(g), 0, q);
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
  m1usagi: (g) => usagi(g, { c: '#f2e8d4', lo: '#b8a484', line: '#5a4432' }), // つきみうさぎ: クリーム色の 毛・金の つの・青い 前かけ
  m1jugoya: (g) => usagi(g, { c: '#ffffff', lo: '#b8c0e8', line: '#3a3a7a', cape: '#2a3a8a' }), // 十五夜うさぎ: 白い 毛・紺の はおり・赤い 帯
  // ───── キノコ ─────
  m1genkotsu: (g, c = '#e0483a') => { shape(g, 'M-22 -6L-8 -8L-8 9L-22 8Z', '#f4e2c0', { ...O, lo: '#b89a78' }); shape(g, 'M-17 -9Q-11 -13 -8 -9L-8 11Q-11 14 -17 10Z', c, O); if (c === '#e0483a') shape(g, starD(-12.6, 1, 3.4, 5, 0.5), '#ffe08a', { lw: 0.4 }); else { line(g, 'M-17 -8.6Q-16 1 -17 9.6M-8.4 -8L-8.4 10.6', '#ffd23a', 1.4); donguri(g, -12.7, 0.4, 0.6); } shape(g, 'M-9 -11Q3 -17 13 -14Q20 -11 19 -5L19 9Q18 15 8 15L-7 13Q-11 0 -9 -11Z', '#fff0d0', { ...O, hi: '#ffffff', lo: '#d0a878', e: 1.8 }); for (let i = 0; i < 4; i++) shape(g, `R9.4 ${-13.4 + i * 6.7} 11 7 3.2`, '#fff6e0', { ...O, e: 0.9, lo: '#d8b088' }); shape(g, 'M-5 5Q4 1 13 3.6Q16.4 6 12.6 9.6Q4 12 -4 11.6Z', '#fffaf0', { ...O, e: 1, lo: '#dcb890' }); },
  m1daiken: (g) => PROPS_M1.m1genkotsu(g, '#7a3a9a'), // キノコ大王の げんこつ: むらさきの そで・どんぐり
  m1kinohei: (g, c = '#e8504a') => { line(g, 'M13 18L13 -16', '#a8743a', 1.8); shape(g, 'M13 -16L22 -12.6L13 -9Z', '#ffd23a', T); shape(g, 'M-7 2Q-9 12 -7 15L7 15Q9 12 7 2Z', '#fff2dc', { ...O, lo: '#d0b090' }); for (const s of [-1, 1]) { shape(g, `E${s * 4.4} 17.6 4 2.6`, '#8a5a30', T); shape(g, `E${s * 9} 8 2.6 2.6`, '#fff2dc', T); } at(g, 0, 1, 0.76, () => kasaCap(g, c, 1, false)); eyes(g, 0, 7.4, 0.86); cheek(g, 0, 10.4, 0.8); },
  m1genkinoko: (g) => { // げんこつキノコ: 赤い かさに 星・おこり顔・赤い 帯・両手の げんこつ
    shape(g, 'M-8 2Q-11 15 -9 19L9 19Q11 15 8 2Z', '#fff2dc', { ...O, lo: '#c8a880' }); for (const q of [-1, 1]) shape(g, `E${q * 5} 20 5 2.6`, '#8a6a48', T); shape(g, 'M-10 14Q0 17.6 10 14L10 17.4Q0 21 -10 17.4Z', '#e0483a', T); shape(g, starD(0, 17.4, 2.8, 5, 0.46), '#ffd23a', { lw: 0.4 }); at(g, 0, 1, 1, () => kasaCap(g, '#e0403a'));
    for (const q of [-1, 1]) { fill(g, `E${q * 3.9} 8.6 2.1 2.4`, '#ffffff'); fill(g, `E${q * 3.6} 8.8 1.4 1.9`, '#8a1a1a'); fill(g, `E${q * 3.6} 8 0.6 0.7`, '#ffffff'); line(g, `M${q * 7} 5L${q * 1.6} 7`, '#5a2a1a', 1.6); kobushi(g, q * 15.4, 10, 0.86, q); } line(g, 'M-2.4 13.4Q0 11.8 2.4 13.4', '#5a2a1a', 1.1);
  },
  m1daiou: (g) => { // キノコ大王: 二段の かさ・王冠・白い まゆと ひげ・むらさきの マント・どんぐりの とめ具
    shape(g, 'M-10 6Q-20 10 -18 22L18 22Q20 10 10 6Z', '#7a3a9a', { ...O, hi: '#c08ae0', lo: '#3a1454' }); shape(g, 'M-8 4Q-11 16 -9 20L9 20Q11 16 8 4Z', '#fff2dc', { ...O, lo: '#c8a880' }); shape(g, 'M-10 17Q0 20 10 17L10 20.6Q0 23 -10 20.6Z', '#c83a3a', T); donguri(g, 0, 18.6, 0.62);
    at(g, 0, 4, 1.02, () => kasaCap(g, '#d8303a', 1, false)); at(g, 0, -7, 0.62, () => kasaCap(g, '#e0403a', 1, false)); shape(g, 'M-8 -16L-9.4 -23L-4.4 -19.6L-1.6 -24L1.6 -24L4.4 -19.6L9.4 -23L8 -16Q0 -13.6 -8 -16Z', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#c87a0a' }); for (const [a, b] of [[-9.4, -22.6], [0, -24], [9.4, -22.6]]) shape(g, `E${a} ${b} 1.5 1.5`, '#e8304a', { lw: 0.4 });
    for (const q of [-1, 1]) { fill(g, `E${q * 3.8} 11 1.9 1.9`, '#ffffff'); fill(g, `E${q * 3.5} 11.2 1.2 1.6`, '#8a1a1a'); shape(g, `M${q * 1.2} 9.8Q${q * 5} 6 ${q * 8.4} 7.4Q${q * 5.4} 8.4 ${q * 1.8} 11Z`, '#ffffff', { lw: 0.5, lo: '#c8c0d8', line: '#6a5a7a' }); shape(g, `M0 12.6Q${q * 4} 11.4 ${q * 7} 13Q${q * 10} 14.4 ${q * 11.6} 12.4Q${q * 10.4} 17.4 ${q * 5.4} 16.6Q${q * 2} 16.4 0 14.8Z`, '#ffffff', { lw: 0.5, lo: '#c8c0d8', line: '#6a5a7a' }); kobushi(g, q * 16.4, 13, 0.8, q); }
  },
  m1ki: (g) => { shape(g, 'M-4 20Q-2 8 -3 0L4 0Q3 8 6 20Z', '#8a5a30', { ...O, hi: '#d0a068' }); for (const [x, y, r, c] of [[-9, -3, 9, '#2a9a4a'], [9, -3, 9, '#2a9a4a'], [0, -11, 11, '#4ac05a'], [-5, -7, 6, '#7ae07a']]) shape(g, `E${x} ${y} ${r} ${r * 0.86}`, c, { ...T, e: 1.6 }); },
  // ───── がいこつ剣士 ─────
  m1dokuro: (g) => skull(g, { band: '#3a5ad8', eye: '#3ae8c8', cloth: '#1a7a70', trim: '#eaf0ff', scarf: '#3a4ab0' }),
  m1kensei: (g) => skull(g, { band: '#6a3ab8', eye: '#5ae8ff', cloth: '#2a2458', trim: '#ffffff', scarf: '#eef2ff', hair: true }),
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
  m1hime: (g) => { // ふぶき姫: 白い 髪・氷の かんむりに 赤い 宝石・うすい 青の 着物
    musume(g, { hair: '#f2f6ff', hlo: '#b0c8f0', cloth: '#a8d0ff', clo: '#4a80d8', eri: '#5a90e0', line: '#3a5aa0', crystal: true });
    for (let i = -2; i < 3; i++) at(g, i * 4.4, -15 + Math.abs(i) * 1.4, 1, () => shape(g, `M-2 1.6L0 ${-8 + Math.abs(i) * 1.6}L2 1.6Z`, '#8ad4ff', { ...T, hi: '#ffffff', lo: '#3a8ae0' }), i * 0.16); shape(g, 'M0 -16.4L2.4 -13.4L0 -10.4L-2.4 -13.4Z', '#e8303a', { lw: 0.5, hi: '#ffb0b0' }); at(g, 10, -8, 0.34, () => PROPS_M1.m1kanzashi(g), 0.2);
  },
  m1yuki: (g) => { musume(g, { hair: '#4a5ac0', hlo: '#26307a', cloth: '#eaf4ff', clo: '#9ac0f0', eri: '#ff7aa0', line: '#2a3478' }); at(g, 10, -11, 0.42, () => PROPS_M1.m1kanzashi(g), 0.2); }, // ゆきむすめ: 紺の 髪・雪の 髪飾り・白い 着物
  m1mai: (g) => { // まう ゆきむすめ: 紺の 髪・白い 着物（そでの うらは 桃色・すそは 青）・赤い ひも
    for (const s of [-1, 1]) { shape(g, `M${s * 5} -2L${s * 19} -12L${s * 22} 6L${s * 8} 5Z`, '#ff8ab4', { ...T, lo: '#d04a80' }); shape(g, `M${s * 4} -3L${s * 18} -14L${s * 20} 2L${s * 7} 3Z`, '#f4faff', { ...O, lo: '#a8c8f0', line: '#3a4a8a' }); shape(g, `E${s * 19.6} -13 2 2`, '#fff2ee', { lw: 0.4 }); }
    shape(g, 'M-7 0Q-11 12 -16 20L16 20Q11 12 7 0Z', '#eef6ff', { ...O, hi: '#ffffff', lo: '#8ab4ec', e: 1.8, line: '#3a4a8a' }); shape(g, 'M-14 15.6Q0 19 14 15.6L16 20L-16 20Z', '#4a8ae8', { ...T, hi: '#a8d4ff' }); for (const [a, b] of [[-7, 12], [6, 11]]) at(g, a, b, 0.2, () => { for (let i = 0; i < 6; i++) at(g, 0, 0, 1, () => line(g, 'M0 0L0 -14M0 -9L-4 -13M0 -9L4 -13', '#6ab0f0', 3), i / 6 * TAU); });
    shape(g, 'R-7.4 1 14.8 4.4 1', '#e85a7a', T); for (const s of [-1, 1]) { line(g, `M0 4L${s * 4} 9`, '#d8303a', 0.9); shape(g, `E${s * 4} 10 1.7 1.7`, '#e8303a', { lw: 0.4 }); } for (let i = -2; i < 3; i++) shape(g, `E${i * 3} ${-1.4 - Math.abs(i) * 0.4} 2.2 2`, '#ffffff', { lw: 0.35, lo: '#c8d8f0' });
    shape(g, 'M-9 0Q-11 -20 0 -20Q11 -20 9 0Q6 -4 0 -4Q-6 -4 -9 0Z', '#4a5ac0', { ...O, hi: '#a8b8ff', lo: '#26307a' }); shape(g, 'E0 -9 6.8 7', '#fff4ee', { ...T, lo: '#f0d0d8' }); shape(g, 'M-7.4 -8Q-8 -18 0 -18Q8 -18 7.4 -8Q4 -13 0 -13.6Q-4 -13 -7.4 -8Z', '#4a5ac0', { lw: 0.4 }); for (const s of [-1, 1]) { fill(g, `E${s * 2.8} -8 1.6 2.1`, '#1a2a6a'); fill(g, `E${s * 2.8} -7.6 1.1 1.4`, '#3a8af0'); fill(g, `E${s * 2.8 - 0.5} -8.8 0.6 0.7`, '#ffffff'); } line(g, 'M-1.2 -4.8Q0 -3.8 1.2 -4.8', '#d8486a', 0.8); cheek(g, 0, -5.6, 0.62); at(g, 7.4, -16, 0.4, () => PROPS_M1.m1kanzashi(g), 0.3);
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
