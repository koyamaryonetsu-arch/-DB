// 第139回 M1（3回目）: 幻の主（data/monsters-nushi.js）の 技の「小物」と 景色（書きかたは skfx-m1-props.js・skfx-m2-props.js と おなじ。名前は m3〜）
// ・主ごとに 1つの 景色（BG）: 銀河・月夜・島の 海・桜の 夜明け・鏡の 間
// ・主の 姿（m3ginga・m3ookami・m3kame・m3sakura・m3kagami）は 姿の 絵（MON_FINE）が できるまでの 主役
import { TAU, PI, sin, cos, mixHex, hash, shape as shape0, fill, line, starD, skyFill, stars, ground, W } from './axfx-o12-kit.js';
import { PROPS } from './skfx-k1-props.js';
import { BG, glow } from './skfx-k1-kit.js';
import './skfx-m2-props.js';

const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1450', 0.24), in: 0.16, ...o });
const O = { lw: 0.9, e: 1.3 }, T = { lw: 0.6, e: 0.8 };
const wh = (c, k = 0.4) => mixHex(c, '#ffffff', k), bk = (c, k = 0.4) => mixHex(c, '#140a24', k);
const at = (g, x, y, s, fn, a = 0, sx = 1) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s * sx, s); fn(); g.restore(); };
const both = (fn) => { for (const s of [-1, 1]) fn(s); };
const PET = 'M0 6Q-6 1 -4 -4Q-2.4 -7 0 -4.6Q2.4 -7 4 -4Q6 1 0 6Z';
const flower = (g, x, y, s, c = '#ffb8d8') => at(g, x, y, s, () => { for (let i = 0; i < 5; i++) at(g, 0, 0, 1, () => at(g, 0, -4.4, 0.72, () => shape(g, PET, c, { lw: 0.5, hi: '#ffffff', lo: '#f07ab0', line: '#b04a80' })), i / 5 * TAU); fill(g, 'E0 0 1.5 1.5', '#ffe06a'); });
// うずの 銀河（まん中が 明るい）
const swirl = (g, R, cols = ['#7a5aff', '#5ad8ff', '#ff8ad8'], n = 190) => { for (let i = 0; i < n; i++) { const arm = i % 3, u = (i / n) ** 0.8, b = arm / 3 * TAU + u * 5.4 + (hash(i * 3) - 0.5) * (0.3 + u * 0.5), r = u * R; g.globalAlpha = (1 - u * 0.62) * 0.95; g.fillStyle = i % 5 === 0 ? '#ffffff' : i % 4 ? cols[arm] : '#ffe9c0'; const q = (1.7 - u) * (0.5 + hash(i) * 0.8) * R / 20; g.beginPath(); g.ellipse(cos(b) * r, sin(b) * r, q, q, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; for (const [q, c] of [[0.24, '#ffd8a0'], [0.15, '#fff6e0'], [0.08, '#ffffff']]) fill(g, `E0 0 ${R * q} ${R * q}`, c, 0.85); };
const wolfHead = (g) => { // 月食いの大狼（ななめ前。黒い 毛・ひたいに 月の もよう）
  both((s) => { shape(g, `M${s * 5} -9L${s * 15} -22L${s * 15.6} -5Z`, '#2c2c54', { ...O, hi: '#8a8ad0', lo: '#0c0c24' }); fill(g, `M${s * 8} -10L${s * 13.6} -18.6L${s * 13.6} -8Z`, '#7a5a9a', 0.8); });
  shape(g, 'M-15 -6Q-22 2 -21 12L-15 9L-16 18L-9 14L-6 20L0 16L6 20L9 14L16 18L15 9L21 12Q22 2 15 -6Q8 -14 0 -13Q-8 -14 -15 -6Z', '#26264a', { ...O, hi: '#7a7ac8', lo: '#0a0a20', e: 1.8 });
  shape(g, 'M-8 -1Q0 -8 8 -1Q9 8 5 13Q0 17 -5 13Q-9 8 -8 -1Z', '#4a4a7c', { ...T, hi: '#a8a8e0', lo: '#1c1c40' });
  both((s) => { shape(g, `M${s * 4} -2.6Q${s * 9} -7 ${s * 12.6} -4.4Q${s * 9} 0 ${s * 4} -2.6Z`, '#ffe06a', { lw: 0.5, hi: '#fffbd0', lo: '#ff9a1a' }); fill(g, `E${s * 8.4} -3.6 1 1.9`, '#1a1030'); });
  shape(g, 'M-3 5Q0 3.4 3 5Q2 8.4 0 8.4Q-2 8.4 -3 5Z', '#0a0a1a', T); line(g, 'M0 8.4L0 10.6M-5 11.4Q0 13.6 5 11.4', '#0a0a1a', 1); both((s) => shape(g, `M${s * 3.4} 12L${s * 4.4} 16.6L${s * 5.8} 11.6Z`, '#ffffff', { lw: 0.4 }));
  shape(g, 'M0 -12.6Q-5 -10 -3.4 -6Q-1 -2.8 2.6 -4.6Q-1.4 -6 -1 -8.8Q-0.8 -11.2 1.6 -12.2Z', '#ffe9a0', { lw: 0.5, hi: '#ffffff', lo: '#ffc04a' });
};
const mirror = (g, w, h, o = {}) => { shape(g, `E0 0 ${w} ${h}`, '#c8a04a', { ...O, hi: '#fff2b0', lo: '#6a4410', e: 1.6 }); shape(g, `E0 0 ${w * 0.8} ${h * 0.84}`, o.c || '#b8e0ff', { ...T, hi: '#ffffff', lo: '#5a7ac8' }); fill(g, `M${-w * 0.5} ${-h * 0.2}L${w * 0.1} ${-h * 0.7}L${w * 0.34} ${-h * 0.6}L${-w * 0.46} ${h * 0.14}Z`, '#ffffff', 0.55); };
const face = (g, k, c = '#3a2a6a') => { // 鏡に 映る 顔（0 わらう・1 おこる・2 なく・3 びっくり・4 べー）
  const E = { 0: 'M-7 -2Q-4.6 -6 -2.2 -2M2.2 -2Q4.6 -6 7 -2', 1: 'M-7.6 -5.4L-2.4 -2.4M7.6 -5.4L2.4 -2.4', 2: 'M-7 -4Q-4.6 -1.4 -2.2 -4M2.2 -4Q4.6 -1.4 7 -4', 3: '', 4: 'M-7 -4L-2.6 -4M2.4 -5L6.4 -3L2.4 -1' }[k];
  if (E) line(g, E, c, 1.7); if (k === 1) both((s) => fill(g, `E${s * 4.6} -0.6 1.4 1.7`, c)); if (k === 3) both((s) => { fill(g, `E${s * 4.6} -3 2.8 3.2`, '#ffffff'); fill(g, `E${s * 4.6} -3 1.2 1.4`, c); });
  if (k === 0) line(g, 'M-5 3Q0 8.6 5 3', c, 1.7); else if (k === 1) line(g, 'M-4.6 7Q0 3 4.6 7', c, 1.7); else if (k === 2) { line(g, 'M-3.6 7Q0 4 3.6 7', c, 1.6); both((s) => fill(g, `M${s * 5} -1Q${s * 7} 3 ${s * 5} 4.6Q${s * 3} 3 ${s * 5} -1Z`, '#5ab8ff')); } else if (k === 3) shape(g, 'E0 5.4 2.4 3.2', '#7a1a40', { lw: 0.4 }); else { line(g, 'M-4.4 3.4L4.4 3.4', c, 1.6); shape(g, 'M-1.6 3.4L-1.6 7.4Q0 10 2 7.4L2 3.4Z', '#ff7a98', { lw: 0.5 }); }
};
const pine = (g, x, y, s, c = '#3aa858') => at(g, x, y, s, () => { shape(g, 'R-1.2 2 2.4 6 0.4', '#8a5a30', { lw: 0.4 }); for (const [q, r] of [[2.4, 6], [-1.4, 5], [-5, 3.8]]) shape(g, `M${-r} ${q}Q0 ${q + 2} ${r} ${q}L0 ${q - 7}Z`, c, { lw: 0.5, hi: wh(c, 0.5) }); });

export const PROPS_M3 = {
  // ───── 銀河ぷるりん（銀河）─────
  m3ginga: (g) => { // すきとおった 紺の 体の 中で 銀河が 回る。先が くるん。頭に わっかの 星
    const D = 'M-1 -10Q0 -16 4 -20Q9 -23 11 -18Q11 -14.4 8 -15.4Q7.4 -18 5.6 -15.6Q4.8 -13 6 -9.6Q20 -6 20 6Q19 18 0 18Q-19 18 -20 6Q-20 -6 -6 -9.4Q-2.4 -10 -1 -10Z';
    shape(g, D, '#3a2a9a', { ...O, hi: '#b0a0ff', lo: '#120a4a', e: 2.6, line: '#0c0636', in: 0.08 }); at(g, 0, 6, 1, () => { g.scale(1, 0.66); swirl(g, 17, undefined, 120); }); fill(g, 'E0 5 9 6', '#3a2a9a', 0.45);
    fill(g, 'E-10 -3 4 2.4', '#ffffff', 0.75); for (const [x, y, r] of [[-14, 6, 1.6], [13, -1, 2], [9, 13, 1.5], [-6, 14, 1.3]]) fill(g, starD(x, y, r, 4, 0.28), '#ffffff');
    both((q) => { fill(g, `E${q * 6} 2.4 3.9 4.5`, '#ffffff'); fill(g, `E${q * 6} 2.8 3 3.7`, '#2a1a7a'); fill(g, `E${q * 6} 4.2 2 1.9`, '#5ae8ff'); fill(g, `E${q * 6 - 1} 1 1.3 1.4`, '#ffffff'); fill(g, `E${q * 12} 7.6 2.6 1.5`, '#ff8ad8', 0.8); }); shape(g, 'M-2.6 8Q0 9.2 2.6 8Q1.8 12 0 12Q-1.8 12 -2.6 8Z', '#ff6a9a', { lw: 0.5, line: '#5a1040' });
    shape(g, 'E8.4 -17.6 1.8 1.8', '#ffe06a', { lw: 0.4, hi: '#ffffff' }); line(g, 'E8.4 -17.6 5 1.7', '#ffe9a0', 1);
  },
  m3uzu: (g) => swirl(g, 21.6, undefined, 260),
  m3hoshi: (g, c = '#ffe06a') => { shape(g, starD(0, 0, 17, 5, 0.56), c, { ...O, hi: '#ffffff', lo: bk(c, 0.2), e: 2.2, line: bk(c, 0.6) }); both((s) => fill(g, `E${s * 3.6} 0 1.4 2.2`, '#3a2a1a')); line(g, 'M-2.4 4.4Q0 6.6 2.4 4.4', '#3a2a1a', 1.1); fill(g, 'E-4 -6 3 1.8', '#ffffff', 0.7); },
  m3wakusei: (g, c = '#ff9a7a') => { shape(g, 'E0 0 12 12', c, { ...O, hi: wh(c, 0.7), lo: bk(c, 0.3), e: 2 }); fill(g, 'M-11 -3Q0 1 11 -4L11.6 0Q0 5 -11.8 1Z', wh(c, 0.4), 0.6); g.save(); g.rotate(-0.36); line(g, 'M-12 0Q-20 3 -20 5Q-10 9 0 9Q12 9 20 4Q19 1 12 -1', '#ffe9b0', 2); g.restore(); },
  // ───── 月食いの大狼（月夜）─────
  m3ookami: (g) => wolfHead(g),
  m3hoe: (g) => { // がけの 上で ほえる（横むき）
    shape(g, 'M-13 20Q-16 8 -8 0Q-4 -6 0 -9L4 -19L8 -13L16 -22L13 -12Q14 -8 9 -4Q10 6 7 20L3 20L2 10Q-3 12 -6 20Z', '#26264a', { ...O, hi: '#8a8ad8', lo: '#0a0a20', e: 1.6 }); shape(g, 'M-12 16Q-22 14 -22 4Q-18 9 -12 9Z', '#26264a', { ...T, hi: '#8a8ad8' }); fill(g, 'E8.6 -11.6 1.2 1', '#ffe06a'); line(g, 'M-6 4Q-8 10 -5 14M-2 -2Q-5 2 -4 6', '#ffe9a0', 1.3); shape(g, 'M12.4 -12L17 -21L17.6 -14Z', '#3a3a6a', { lw: 0.4 });
  },
  m3tsuki: (g) => { shape(g, 'E0 0 20 20', '#ffe9a0', { ...T, hi: '#ffffff', lo: '#e8a84a', e: 2.6, line: '#b87a2a' }); for (const [x, y, r] of [[-8, -6, 4.4], [7, 4, 5], [-5, 9, 3], [10, -9, 2.6], [1, -12, 2]]) fill(g, `E${x} ${y} ${r} ${r * 0.9}`, '#e8c070', 0.6); },
  m3kajiri: (g) => { shape(g, 'M8 -18.4Q-4 -23 -14 -14Q-23 -4 -18 8Q-12 20 2 20Q14 19 18.6 8Q14 9 12.6 4.6Q7 6 5.4 0.6Q-0.4 0.4 1.4 -5.4Q-2.6 -9 2.4 -12Q2.6 -17 8 -18.4Z', '#ffe9a0', { ...O, hi: '#ffffff', lo: '#e8a84a', e: 2 }); for (const [x, y, r] of [[-9, -5, 4], [-3, 10, 3.4]]) fill(g, `E${x} ${y} ${r} ${r * 0.9}`, '#e8c070', 0.6); },
  m3agoU: (g) => { shape(g, 'M-22 -14Q0 -24 22 -14L22 -2Q0 -9 -22 -2Z', '#26264a', { ...O, hi: '#8a8ad0' }); fill(g, 'M-21 -3Q0 -10 21 -3L20 0Q0 -6 -20 0Z', '#d84a6a'); for (let i = 0; i < 8; i++) { const x = -17.5 + i * 5, big = i === 1 || i === 6; shape(g, `M${x - 2.4} ${-4 + Math.abs(x) * 0.12}L${x + 2.4} ${-4 + Math.abs(x) * 0.12}L${x} ${(big ? 14 : 6) + Math.abs(x) * 0.1}Z`, '#ffffff', { ...T, lo: '#b8c0e8' }); } },
  m3agoD: (g) => at(g, 0, 0, 1, () => { g.scale(1, -1); PROPS_M3.m3agoU(g); }),
  // ───── 島ガメ（島の 海）─────
  m3kame: (g) => { // こうらに 森と 滝の ある 島
    for (const [x, w] of [[-13, 6], [7, 6.4]]) shape(g, `M${x - w * 0.6} 10L${x + w * 0.6} 10L${x + w * 0.8} 20Q${x} 22.4 ${x - w * 0.8} 20Z`, '#6aa87a', { ...T, hi: '#c0f0c0', lo: '#2a5a4a' });
    shape(g, 'M12 6Q15 0 19 0Q23.4 1 23 6Q22.4 11 17 11.4Q13 12 10 13Z', '#7ab88a', { ...O, hi: '#d0f8d0', lo: '#2a6a4a' }); fill(g, 'E19 4 1.4 1.9', '#1a2a2a'); fill(g, 'E18.6 3.2 0.6 0.7', '#ffffff'); line(g, 'M18 8.4Q20.6 9.4 22.6 7.6', '#2a4a3a', 0.9); shape(g, 'M-19 9Q-24 10 -23.4 14Q-20 13 -17 12Z', '#6aa87a', T);
    shape(g, 'M-21 11Q-20 -3 -2 -4Q14 -3 15 11Q-3 16 -21 11Z', '#9a7a50', { ...O, hi: '#e0c890', lo: '#4a3420', e: 1.8 }); line(g, 'M-14 -0.6L-10 12.6M-3 -4L-2 13.6M8 -1L6 12.4M-20 6Q-3 10 14.6 6', '#5a4028', 1);
    shape(g, 'M-17 0Q-14 -8 -4 -8Q8 -9 12 0Q-2 4 -17 0Z', '#6ac05a', { ...T, hi: '#d8ffa8', lo: '#2a7a3a' }); shape(g, 'M-3 -7L1 -17Q4 -21 7 -15L11 -4Q4 -1 -3 -3Z', '#a0887a', { ...T, hi: '#e8d8c8' }); shape(g, 'M2.4 -15L4.6 -15L5.6 0Q3.6 2.4 1.6 0Z', '#8ae4ff', { lw: 0.3, hi: '#ffffff', lo: '#4ab0f0' }); fill(g, 'E3.6 0.6 4 1.4', '#ffffff', 0.85);
    pine(g, -11, -7, 0.9); pine(g, -6, -9, 1.1, '#4ab868'); pine(g, 9.6, -5, 0.76, '#2a9a50');
  },
  m3nami: (g) => { shape(g, 'M-22 20Q-22 -4 -4 -14Q10 -20 18 -10Q22 -3 16 0Q15 -6 9 -5Q3 -2 6 8Q9 16 22 20Z', '#2a9ae0', { ...O, hi: '#b8f4ff', lo: '#0a4a9a', e: 2, line: '#0a3a7a' }); shape(g, 'M-4 -14Q10 -21 18.6 -10Q22 -3 16 0Q17 -5 12 -8Q4 -12 -4 -14Z', '#f0ffff', { ...T, lo: '#a8e0f8' }); for (const [x, y, r] of [[19, 4, 2], [14, 6, 1.4], [20, -12, 1.6]]) fill(g, `E${x} ${y} ${r} ${r}`, '#e8ffff'); line(g, 'M-14 14Q-12 0 2 -6M-7 17Q-6 6 2 0', '#8ae4ff', 1.4, 0.8); },
  m3kage: (g) => { shape(g, 'M-2 22Q0 8 -2 -2L4 -2Q3 8 6 22Z', '#8a5a34', { ...O, hi: '#d8a870' }); for (const [x, y, r, c] of [[-11, -4, 10, '#2f9a4a'], [12, -4, 9.6, '#2f9a4a'], [0, -12, 11, '#4ac05a'], [-6, -8, 6, '#86e07a'], [7, -9, 5, '#86e07a']]) shape(g, `E${x} ${y} ${r} ${r * 0.8}`, c, { ...T, e: 1.6, lo: bk(c, 0.3) }); for (const [x, y] of [[-12, -1], [6, -3], [14, -6]]) shape(g, `E${x} ${y} 2 2`, '#ff8a3a', { lw: 0.4 }); },
  m3shima: (g) => { // 海から あらわれる 大きな 島（てまえ）
    shape(g, 'M-22 20Q-21 6 -13 3Q-9 -4 -4 -5Q-1 -17 4 -20Q8 -18 10 -7Q18 -2 22 20Z', '#8a9a6a', { ...O, hi: '#e8f0b8', lo: '#3a5a3a', e: 1.8 }); shape(g, 'M-20 13Q-16 5 -9 4Q-2 1 6 3Q16 4 20 14Q0 18 -20 13Z', '#5ac060', { ...T, hi: '#d0ff9a' }); shape(g, 'M2 -13L5 -14L7 12L1 12Z', '#9aecff', { lw: 0.3, hi: '#ffffff', lo: '#4ab8f0' }); fill(g, 'E4 13 6 2', '#ffffff', 0.85); for (const [x, y, s] of [[-15, 6, 1], [-9, 3, 1.2], [13, 5, 1.1], [17, 9, 0.9], [-4, 9, 1]]) pine(g, x, y, s, s > 1 ? '#3aa858' : '#2a8a4a');
  },
  // ───── 千年桜の主（桜）─────
  m3sakura: (g) => { // 桜の 大木の おじいさん（花の かさ・木の 顔・花びらの 衣）
    for (const [x, y, r] of [[-14, -6, 8.6], [14, -6, 8.6], [-8, -14, 9], [8, -14, 9], [0, -10, 10]]) shape(g, `E${x} ${y} ${r} ${r * 0.86}`, '#ffb0d4', { ...T, hi: '#ffffff', lo: '#e8689a', e: 1.8, line: '#a84a78' });
    shape(g, 'M-8 -4Q-7 8 -14 21L14 21Q7 8 8 -4Q0 -8 -8 -4Z', '#a8744a', { ...O, hi: '#e8c090', lo: '#5a3420', e: 1.6 }); shape(g, 'M-9 11Q0 17 9 11L15 21L-15 21Z', '#ffc8e0', { ...T, hi: '#ffffff', lo: '#f08ab8' });
    both((s) => { line(g, `M${s * 1.8} -1.4Q${s * 4.4} -4 ${s * 7} -1.6`, '#ffffff', 2.2); line(g, `M${s * 2.4} 2Q${s * 4.4} 0.2 ${s * 6.2} 2`, '#3a2014', 1.3); fill(g, `E${s * 6.4} 4.6 1.8 1.1`, '#ff8a8a', 0.7); }); shape(g, 'M-1.4 2.4Q0 7 1.8 5.6Q1.4 3 1 2Z', '#c88a5a', { lw: 0.5 }); shape(g, 'M-7 7Q0 4.6 7 7Q6 17 0 20Q-6 17 -7 7Z', '#fff0f6', { ...T, lo: '#f0b0cc' }); line(g, 'M-1.6 8Q0 9.6 1.6 8', '#8a4a3a', 0.9);
    for (const [x, y, s] of [[-13, -9, 0.62], [12, -9, 0.6], [-4, -17, 0.6], [6, -14, 0.56], [-9, -3, 0.5], [16, -3, 0.5], [0, -10, 0.56]]) flower(g, x, y, s);
  },
  m3hana: (g) => { shape(g, 'M0 19Q-19 4 -13 -12Q-8 -22 0 -14Q8 -22 13 -12Q19 4 0 19Z', '#ffc0dc', { ...O, hi: '#ffffff', lo: '#f07ab0', e: 2, line: '#b04a80' }); line(g, 'M0 15Q-1 2 0 -11M0 8L-6 -4M0 8L6 -4', '#f490bc', 1.1, 0.8); },
  m3bansou: (g) => at(g, 0, 0, 1, () => { shape(g, 'M0 19Q-19 4 -13 -12Q-8 -22 0 -14Q8 -22 13 -12Q19 4 0 19Z', '#ffc0dc', { ...O, hi: '#ffffff', lo: '#f07ab0', e: 2, line: '#b04a80' }); shape(g, 'R-6 -5 12 11 1.6', '#fff8ee', { ...T, lo: '#f0d0c0' }); for (const [x, y] of [[-3, -2], [3, -2], [0, 0.6], [-3, 3], [3, 3]]) fill(g, `E${x} ${y} 0.8 0.8`, '#f090b0'); }, 0.24),
  m3ki: (g) => { // はだかの 大木（花が さく 前）
    shape(g, 'M-7 22Q-2 10 -3 -1Q-5 -6 -14 -9L-13 -11Q-5 -10 -2 -6Q-2 -13 -7 -19L-5 -20Q1 -14 1 -7Q5 -12 14 -14L15 -12Q6 -8 4 0Q4 12 9 22Z', '#8a5a40', { ...O, hi: '#d8a880', lo: '#40241a', e: 1.6 }); line(g, 'M-9 -10L-15 -15M10 -13L14 -19M-4 -14L-1 -20M6 -9L18 -7', '#6a4030', 1.6);
  },
  m3sakuragi: (g) => { PROPS_M3.m3ki(g); for (const [x, y, r] of [[-15, -8, 7], [15, -8, 7], [-10, -14, 8], [10, -14, 8], [0, -17, 7], [0, -9, 9], [-7, -4, 5.6], [8, -4, 5.6]]) shape(g, `E${x} ${y} ${r} ${r * 0.84}`, '#ffb4d6', { ...T, hi: '#ffffff', lo: '#ec74a6', e: 1.6, line: '#b85a88' }); for (let i = 0; i < 13; i++) flower(g, (hash(i * 3) - 0.5) * 38, -9 + (hash(i * 7) - 0.5) * 19, 0.44); },
  m3tsubomi: (g) => { line(g, 'M0 22Q2 12 0 6', '#6aa84a', 2); shape(g, 'M0 8Q-11 2 -7 -9Q-3 -17 0 -20Q3 -17 7 -9Q11 2 0 8Z', '#ff9ac8', { ...O, hi: '#ffffff', lo: '#d84a8a', e: 2 }); shape(g, 'M0 9Q-9 7 -8 -1Q-3 3 0 3Q3 3 8 -1Q9 7 0 9Z', '#7ac05a', T); line(g, 'M0 3Q-3 -8 0 -18M0 3Q3 -6 2 -14', '#ffd0e6', 0.9); },
  // ───── 鏡の魔王（鏡の 間）─────
  m3kagami: (g0) => at(g0, 0, 0.6, 0.88, () => { const g = g0; // 割れた 鏡の よろい。顔は 鏡の かぶと・つの・破片の マント
    for (let i = 0; i < 7; i++) both((s) => at(g, s * (6 + i * 2.1), 4 + i * 1.2, 1, () => shape(g, `M0 -3L${s * 6} ${-4 + i}L${s * 9} ${10 + i}L${s * 2} 14Z`, i % 2 ? '#6a4aa8' : '#8a9ae8', { lw: 0.5, hi: '#ffffff', lo: '#2a1a5a' }), 0));
    shape(g, 'M-11 21L-9 6Q0 2 9 6L11 21Z', '#3a2a6a', { ...O, hi: '#a08ae0', lo: '#140a34' }); shape(g, 'M-6 8L0 5L6 8L4 17L0 20L-4 17Z', '#c0ecff', { ...T, hi: '#ffffff', lo: '#5a8ad8' }); line(g, 'M-3 7L1 12L-1 19M1 12L5 11', '#3a5aa8', 0.7); both((s) => shape(g, `M${s * 8} 5L${s * 17} 1L${s * 15} 9L${s * 9} 12Z`, '#b8d8ff', { ...T, hi: '#ffffff', lo: '#4a5ab8' }));
    both((s) => shape(g, `M${s * 6} -12Q${s * 14} -14 ${s * 15} -23Q${s * 19} -13 ${s * 9} -6Z`, '#e8d08a', { ...T, hi: '#fffbd0', lo: '#8a5a1a' })); shape(g, 'M-10 -10Q-10 -20 0 -20Q10 -20 10 -10Q10 0 0 5Q-10 0 -10 -10Z', '#4a3a8a', { ...O, hi: '#c0b0ff', lo: '#1a0e44' });
    shape(g, 'M-7.4 -10Q-7 -16.4 0 -16.4Q7 -16.4 7.4 -10Q7 -2.4 0 1.6Q-7 -2.4 -7.4 -10Z', '#d0f0ff', { ...T, hi: '#ffffff', lo: '#6a9ae0' }); both((s) => { shape(g, `M${s * 1.4} -8Q${s * 4} -11.4 ${s * 6} -9.6Q${s * 4.4} -6.4 ${s * 1.4} -8Z`, '#ff5ab8', { lw: 0.4, hi: '#ffd0f0' }); }); line(g, 'M-3.4 -3Q0 -1 3.4 -3.6', '#4a2a7a', 1.1); line(g, 'M2 -16L-0.6 -10L3 -6L0.4 0.6', '#5a7ac8', 0.7);
  }),
  m3kagamidai: (g) => { line(g, 'M-11 19L-8 10M11 19L8 10M-13 20L13 20', '#a87a2a', 2.4); at(g, 0, -3, 1, () => mirror(g, 13, 18)); shape(g, 'M-4 -20L0 -23.6L4 -20L0 -18Z', '#ff6ac0', { lw: 0.5, hi: '#ffffff' }); },
  m3kakera: (g, c = '#c0ecff') => { shape(g, 'M-4 -20L9 -8L5 8L-2 20L-9 3Z', c, { ...O, hi: '#ffffff', lo: '#5a7ad0', e: 1.6, line: '#2a3a8a' }); fill(g, 'M-3 -15L4 -8L-3 4L-6 2Z', '#ffffff', 0.75); line(g, 'M9 -8L-2 2L-2 20M-9 3L-2 2', '#8aa8e8', 0.7); },
  ...Object.fromEntries([0, 1, 2, 3, 4].map((k) => [`m3kao${k}`, (g) => { mirror(g, 15, 19, { c: ['#ffe0a8', '#ffb8b0', '#b0d8ff', '#c8ffd0', '#e8c8ff'][k] }); at(g, 0, 1, 1.05, () => face(g, k)); }])),
};
for (const [k, v] of Object.entries(PROPS_M3)) { if (PROPS[k]) throw new Error(`m3 prop ${k}`); PROPS[k] = v; }

// ───────────── 景色（主ごとに 1つ）─────────────
Object.assign(BG, {
  // 銀河: 大きな うずと 色の 雲。足もとは 星を 映す 水
  m3ginga: (g) => { skyFill(g, [[0, '#050218'], [0.5, '#1c1058'], [0.72, '#4a2a9a']]); for (let i = 0; i < 13; i++) { const c = ['#ff5ac8', '#5a8aff', '#5ae8d8', '#a86aff'][i % 4]; g.globalAlpha = 0.17; for (let k = 0; k < 6; k++) fill(g, `E${hash(i * 3) * W + (hash(k + i) - 0.5) * 50} ${10 + hash(i * 5) * 70 + (hash(k * 3 + i) - 0.5) * 20} ${22 - k * 3} ${12 - k * 1.6}`, c, 0.09); } g.globalAlpha = 1; stars(g, 150, 3, 98); g.save(); g.translate(206, 34); g.rotate(-0.5); g.scale(1, 0.42); swirl(g, 40, undefined, 200); g.restore(); ground(g, 98, '#3a2a9a', '#0a0530'); for (let i = 0; i < 60; i++) { g.globalAlpha = 0.25 + hash(i) * 0.6; g.fillStyle = i % 4 ? '#c8d8ff' : '#ffc8f0'; g.fillRect(hash(i * 3) * W, 100 + hash(i * 7) * 42, 1 + hash(i) * 3.4, 0.9); } g.globalAlpha = 1; },
  // 月夜: 大きな 月・銀の 草原・とがった 岩山
  m3tsuki: (g) => { skyFill(g, [[0, '#060a26'], [0.5, '#1e2f6a'], [0.7, '#5a7ab8']]); stars(g, 90, 7, 70); glow(g, 128, 44, 74, '#fff0b0', 0.7); g.save(); g.translate(128, 44); g.scale(1.7, 1.7); PROPS_M3.m3tsuki(g); g.restore(); for (let i = 0; i < 9; i++) { const x = i * 34 - 10, h = 16 + hash(i * 3) * 26; fill(g, `M${x - 22} 100L${x} ${100 - h}L${x + 7} ${104 - h * 0.7}L${x + 24} 100Z`, i % 2 ? '#18244e' : '#101a3e'); } ground(g, 98, '#4a689a', '#101a38'); for (let i = 0; i < 110; i++) { const x = hash(i * 3) * W, y = 102 + hash(i * 7) * 44; line(g, `M${x} ${y + 5}Q${x + 2} ${y} ${x + 5 + hash(i) * 4} ${y - 5}`, i % 3 ? '#8aa8d8' : '#e0ecff', 0.9, 0.7); } },
  // 島の 海: あさやけの 空・遠くの 島・きらきらの 波
  m3shima: (g) => { skyFill(g, [[0, '#1a6ad0'], [0.4, '#6ac8f0'], [0.68, '#fff0c0']]); for (let i = 0; i < 7; i++) { const cx = hash(i * 5) * W, cy = 14 + hash(i * 3) * 44; for (let k = 0; k < 5; k++) fill(g, `E${cx + (k - 2) * 9} ${cy + (hash(k + i) - 0.5) * 5} ${10 - Math.abs(k - 2) * 2} 5`, '#ffffff', 0.7); } for (const [x, w, h] of [[34, 30, 16], [214, 36, 22], [150, 14, 7]]) { fill(g, `M${x - w} 98Q${x - w * 0.5} ${98 - h * 0.7} ${x - w * 0.1} ${98 - h}Q${x + w * 0.5} ${98 - h * 0.6} ${x + w} 98Z`, '#4a9a8a'); fill(g, `M${x - w * 0.7} 98Q${x - w * 0.3} ${98 - h * 0.6} ${x} ${98 - h * 0.7}Q${x + w * 0.4} ${98 - h * 0.4} ${x + w * 0.7} 98Z`, '#6ac890'); } ground(g, 98, '#2ab0d8', '#0a4a8a'); for (let r = 0; r < 7; r++) for (let i = 0; i < 12 - r; i++) { const x = (i + (r % 2) * 0.5) * W / (11 - r), y = 102 + r * 6.6, w = 6 + r * 1.6; line(g, `M${x - w} ${y}Q${x} ${y - 3} ${x + w} ${y}`, r % 2 ? '#e0ffff' : '#8aecff', 1 + r * 0.14, 0.75); } },
  // 桜の 山: 朝やけの 空・桜の 並木・花びらの じゅうたん
  m3sakura: (g) => { skyFill(g, [[0, '#7a6ad0'], [0.4, '#ffb0c8'], [0.68, '#fff0d8']]); glow(g, 128, 96, 80, '#fff6d0', 0.8); for (let i = 0; i < 7; i++) fill(g, `E${i * 44} 104 40 ${14 + hash(i) * 14}`, i % 2 ? '#c88ab8' : '#b07ab0'); both((s) => { for (let i = 0; i < 4; i++) { const q = 1 - i * 0.2; g.save(); g.translate(128 + s * (112 - i * 22), 70 + i * 6); g.scale(q * 1.7, q * 1.7); PROPS_M3.m3sakuragi(g); g.restore(); } }); ground(g, 98, '#f4a8c8', '#8a4a78'); for (let i = 0; i < 130; i++) { const x = hash(i * 3) * W, y = 100 + hash(i * 7) * 46; fill(g, `E${x} ${y} ${1.4 + (y - 98) * 0.04} 0.9`, i % 3 ? '#ffe0ee' : '#ffffff', 0.85); } },
  // 鏡の 間: どこまでも つづく 鏡の 回ろう・市松の ゆか
  m3kagami: (g) => { skyFill(g, [[0, '#140a30'], [1, '#3a2470']], -8, 152); for (let i = 6; i >= 0; i--) { const q = 0.16 + i * 0.15, w = 150 * q, h = 92 * q; both((s) => { const x0 = 128 + s * w * 0.94, x1 = 128 + s * w * 1.12; g.fillStyle = i % 2 ? '#8ab8f0' : '#a8d8ff'; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x0, 66 - h * 0.78); g.lineTo(x1, 66 - h * 0.98); g.lineTo(x1, 66 + h * 0.62); g.lineTo(x0, 66 + h * 0.46); g.closePath(); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#e8c86a'; g.lineWidth = 0.8 + q * 1.8; g.stroke(); g.fillStyle = '#ffffff'; g.globalAlpha = 0.4; g.beginPath(); g.moveTo(x0, 66 - h * 0.5); g.lineTo(x1, 66 - h * 0.8); g.lineTo(x1, 66 - h * 0.5); g.lineTo(x0, 66 - h * 0.2); g.closePath(); g.fill(); g.globalAlpha = 1; }); } glow(g, 128, 66, 30, '#ffc8ff', 0.8); for (let r = 0; r < 7; r++) { const y0 = 84 + r * r * 1.4, y1 = 84 + (r + 1) * (r + 1) * 1.4; for (let k = -9; k < 9; k++) { if ((k + r) % 2) continue; const f = (y) => (y - 66) * 0.62; g.fillStyle = '#c8b0ff'; g.globalAlpha = 0.5; g.beginPath(); g.moveTo(128 + k * f(y0), y0); g.lineTo(128 + (k + 1) * f(y0), y0); g.lineTo(128 + (k + 1) * f(y1), y1); g.lineTo(128 + k * f(y1), y1); g.closePath(); g.fill(); } } g.globalAlpha = 1; },
});
void PI;
