// 第137回 K1: 超級・伝説の職業の ふつうの 技の「小物」の 絵（1つ 44×44。まん中が (0,0)）
// ・prop(なまえ, 色) で 1回だけ かいて ためる（axfx-o12-kit.js の spr）。大きく 出す ときは こまかい 版
// ・色を かえられる 物は PROPS の 関数の 2ばんめ（c）。書かなければ その 物の いつもの 色
// ・字は ひらがな・カタカナ・記号・数字だけ
import { TAU, PI, sin, cos, mixHex, hash, spr, put, shape as shape0, fill, line, starD, heartD, dragonHead } from './axfx-o12-kit.js';

// ここの 小物は 下の がわの 影を うすめに（小さく 出しても 色が はっきり 見える）
const shape = (g, d, c, o = {}) => shape0(g, d, c, { hi: mixHex(c, '#ffffff', 0.5), lo: mixHex(c, '#2a1450', 0.24), in: 0.18, ...o });
const O = { lw: 0.9, e: 1.3 }, T = { lw: 0.6, e: 0.8 };
const wh = (c, k = 0.4) => mixHex(c, '#ffffff', k), bk = (c, k = 0.4) => mixHex(c, '#140a24', k);
export function txt(g, s, x, y, size, c, edge = null, ew = 1.6) {
  g.save();
  g.font = `bold ${size}px KizunaRound, "Hiragino Maru Gothic ProN", sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (edge) { g.strokeStyle = edge; g.lineWidth = ew; g.strokeText(s, x, y); }
  g.fillStyle = c; g.fillText(s, x, y);
  g.restore();
}
const rot = (g, a, fn) => { g.save(); g.rotate(a); fn(); g.restore(); };
const at = (g, x, y, s, fn, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); fn(); g.restore(); };
const petals = (g, n, d, col, o = T, off = 0) => { for (let i = 0; i < n; i++) rot(g, (i / n) * TAU + off, () => shape(g, d, typeof col === 'function' ? col(i) : col, o)); };
// かわいい 顔（目 2つ と ほお）
const face = (g, x, y, k = 1, o = {}) => {
  for (const s of [-1, 1]) { fill(g, `E${x + s * 3.4 * k} ${y} ${1.1 * k} ${1.9 * k}`, o.eye || '#1a1030'); fill(g, `E${x + s * 3.4 * k - 0.3 * k} ${y - 0.8 * k} ${0.45 * k} ${0.55 * k}`, '#ffffff'); if (o.cheek !== false) fill(g, `E${x + s * 6.2 * k} ${y + 2.6 * k} ${1.7 * k} ${1 * k}`, '#ff8aa8', 0.6); }
  if (o.mouth !== false) line(g, `M${x - 1.6 * k} ${y + 2.6 * k}Q${x} ${y + 4.4 * k} ${x + 1.6 * k} ${y + 2.6 * k}`, '#5a1a30', 0.8 * k);
};
const card = (g, c, edge, mark, mc, o = {}) => {
  shape(g, 'R-11.5 -16.5 23 33 3', c, { line: edge, lw: 1, hi: o.hi || wh(c, 0.5), lo: o.lo || bk(c, 0.12), rim: 0.8 });
  line(g, 'R-9.6 -14.6 19.2 29.2 2', edge, 0.4, 0.5);
  mark?.(g, mc);
};
const spade = (g, x, y, r, c) => { fill(g, `M${x} ${y - r}C${x + r * 1.7} ${y + r * 0.2} ${x + r * 0.8} ${y + r} ${x} ${y + r * 0.3}C${x - r * 0.8} ${y + r} ${x - r * 1.7} ${y + r * 0.2} ${x} ${y - r}Z`, c); fill(g, `M${x - r * 0.45} ${y + r * 1.05}L${x} ${y + r * 0.1}L${x + r * 0.45} ${y + r * 1.05}Z`, c); };
const plate = (g, y = 9, rx = 19) => { shape(g, `E0 ${y} ${rx} 6`, '#eef2fa', { hi: '#ffffff', lo: '#9aa8c8', ...O }); line(g, `E0 ${y - 0.6} ${rx * 0.74} 4`, '#b8c4dc', 0.7, 0.8); };
const steam = (g, xs, y, h = 9) => { for (const x of xs) line(g, `M${x} ${y}Q${x - 3} ${y - h * 0.35} ${x} ${y - h * 0.6}Q${x + 3} ${y - h * 0.85} ${x} ${y - h}`, '#ffffff', 1.5, 0.75); };
const creditCard = (g, c, line2, mark) => {
  shape(g, 'R-18 -11.5 36 23 3', c, { hi: wh(c, 0.55), lo: bk(c, 0.5), line: line2, lw: 1.2, rim: 0.75, e: 1.4 });
  g.save(); g.globalAlpha = 0.3; g.beginPath(); g.rect(-17.4, -10.9, 34.8, 21.8); g.clip(); fill(g, 'M-10 -14L-3 -14L-15 14L-22 14ZM4 -14L7 -14L-5 14L-8 14Z', '#ffffff'); g.restore();
  shape(g, 'R-13.5 -4.6 7 5.6 1', '#ffe08a', { lw: 0.5, line: '#7a4a08' }); line(g, 'M-13.5 -1.8L-6.5 -1.8M-10 -4.6L-10 1', '#8a5a10', 0.5);
  shape(g, starD(10.5, -4, 4.2, 5, 0.5), mark, { lw: 0.5 });
  for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) fill(g, `R${-13.5 + i * 6.8 + k * 1.7} 4.4 1.1 2 0.3`, line2, 0.9);
};
const hand = (g, c, o = {}) => { // ひらいた 手（指が 上）
  const q = { lw: 0.9, e: 1.2, ...o };
  for (const [x, y, a, l] of [[-9, -2, -0.42, 15], [-3.4, -5, -0.12, 18], [2.6, -5, 0.1, 17.5], [8.4, -2.4, 0.34, 14.5]]) at(g, x, y, 1, () => { shape(g, `M-3 3L-2.8 ${-l + 4}Q0 ${-l - 1} 2.8 ${-l + 4}L3 3Z`, c, q); if (o.claw) shape(g, `M-2.2 ${-l + 3}L0 ${-l - 6}L2.2 ${-l + 3}Z`, o.claw, T); }, a);
  shape(g, 'M-11 1Q-12 13 -6 18L7 18Q12 14 11.5 4L18.5 -3Q21 -7 17.5 -8Q14 -7 9.5 -1Q0 -6 -11 1Z', c, q);
  if (o.claw) shape(g, 'M16.5 -7L22 -12L20 -4Z', o.claw, T);
  line(g, 'M-7 5Q0 2 7 6M-6 10Q0 8 5 12', bk(c, 0.45), 0.8, 0.6);
};
const fist = (g, c, o = {}) => { // こぶし（右へ なぐる）
  const q = { ...O, ...o };
  shape(g, 'M-21 -7L-6 -9L-6 10L-21 8Z', o.sleeve || c, q);
  shape(g, 'M-8 -10Q4 -15 13 -12Q19 -10 18 -5L18 8Q17 13 8 13L-6 12Q-10 0 -8 -10Z', c, q);
  for (let i = 0; i < 4; i++) shape(g, `R9 ${-12 + i * 5.9} 9.5 6 2.8`, wh(c, 0.12), { ...q, e: 0.8 });
  shape(g, 'M-4 4Q4 1 12 3Q15 5 12 8Q4 10 -3 10Z', wh(c, 0.2), { ...q, e: 0.9 });
};
const bird = (g, c, beak, o = {}) => {
  shape(g, 'M-14 6L-21 10L-20 3L-12 0Z', bk(c, 0.12), T);
  shape(g, 'M-14 4Q-8 -4 4 -4Q8 -10 13 -8Q17 -6 16 -2Q14 6 4 9Q-6 11 -14 4Z', c, O);
  shape(g, 'M15 -5L21 -2.6L15.6 -1Z', beak, T); fill(g, 'E12 -4.6 1.1 1.2', o.eye || '#1a1030');
  shape(g, 'M4 -1Q-2 -20 -16 -19Q-14 -13 -12 -10Q-10 -6 -8 0Q-2 4 4 -1Z', wh(c, 0.12), O);
  line(g, 'M-12 -16Q-5 -10 -1 -1M-13 -12Q-7 -7 -4 0', bk(c, 0.35), 0.6, 0.6);
};
const sword = (g, c, hilt, o = {}) => { // 刃が 右上へ
  rot(g, -PI / 4, () => { shape(g, `M-8 ${-(o.w || 2.8)}L20 ${-(o.w || 2.8)}L26 0L20 ${o.w || 2.8}L-8 ${o.w || 2.8}Z`, c, { ...O, hi: '#ffffff', lo: bk(c, 0.3) }); line(g, 'M-7 0L23 0', wh(c, 0.7), 0.8); shape(g, 'R-11 -7 3.6 14 1.6', hilt, O); shape(g, 'R-22 -2 11 4 1.6', bk(hilt, 0.4), O); shape(g, 'E-23 0 2.4 2.4', hilt, T); });
};
const starChild = (g, c) => { // 星の 子ども（この ゲームの 星の なかま）
  shape(g, 'M0 -19Q4.5 -9 8 -7Q18 -8 19 -5Q19 -1 11 4Q13 14 10 17Q6 18 0 13Q-6 18 -10 17Q-13 14 -11 4Q-19 -1 -19 -5Q-18 -8 -8 -7Q-4.5 -9 0 -19Z', c, { ...O, hi: wh(c, 0.75), lo: bk(c, 0.25), e: 1.8 });
  face(g, 0, 0, 1.15); line(g, 'M-1 -14Q1.5 -17 0.6 -12', '#ffffff', 1, 0.7);
};
const ballOf = (g, top, mark) => {
  shape(g, 'E0 0 17 17', '#f4f6ff', { hi: '#ffffff', lo: '#98a4c8', lw: 1.2, e: 1.8 });
  g.save(); g.beginPath(); g.arc(0, 0, 16.4, 0, TAU); g.clip(); shape(g, 'M-20 -20L20 -20L20 1Q0 6 -20 1Z', top, { hi: wh(top, 0.5), lo: bk(top, 0.35), lw: 0, rim: 0 }); fill(g, 'E-7 -9 5 3', '#ffffff', 0.6); line(g, 'M-18 1.4Q0 6 18 1.4', '#201828', 2.6); g.restore();
  shape(g, 'E0 3.6 5 5', '#ffffff', { lw: 1.4, line: '#201828' }); shape(g, starD(0, 3.6, 3, 5), mark, { lw: 0.3 });
};

export const PROPS = {
  // ── しるし・光 ──
  heart: (g, c = '#ff5a9a') => { shape(g, heartD(0, 2, 13), c, { ...O, hi: wh(c, 0.65), e: 2.2 }); fill(g, 'E-7 -6 3.4 2.2', '#ffffff', 0.75); },
  star: (g, c = '#ffd23a') => { shape(g, starD(0, 1, 18, 5, 0.52), c, { ...O, hi: wh(c, 0.8), e: 2 }); fill(g, starD(-1, -1, 7, 5, 0.52), '#ffffff', 0.4); },
  bigstar: (g, c = '#ffd23a') => { shape(g, starD(0, 1, 19, 5, 0.6), c, { ...O, hi: wh(c, 0.85), lo: c === '#ffd23a' ? '#e07a10' : bk(c, 0.4), e: 2.4 }); line(g, 'M0 1L0 -14M0 1L15 -4M0 1L9 14M0 1L-9 14M0 1L-15 -4', '#ffffff', 0.7, 0.5); shape(g, 'E0 1 4.6 4.6', '#ffffff', { lo: '#ffe08a', lw: 0.5 }); },
  shard: (g, c = '#7ad8ff') => { shape(g, 'M0 -15L8 -3L4 14L-5 13L-8 -2Z', c, { ...O, hi: '#ffffff', e: 1.6 }); line(g, 'M0 -14L-1 13M-7 -2L0 1L7 -3', '#ffffff', 0.8, 0.7); },
  diamond: (g, c = '#c8f4ff') => { shape(g, 'M0 -21L5 -8L4 12L0 21L-4 12L-5 -8Z', c, { ...O, hi: '#ffffff', lo: '#4aa0d8', line: '#1a4a7a', e: 1.4 }); fill(g, 'M0 -20L1.6 -8L0 19L-4 -8Z', '#ffffff', 0.55); line(g, 'M-5 -8L5 -8M-4 12L4 12', '#5ab0e0', 0.6); },
  gem: (g, c = '#ff4a5a') => { shape(g, 'M-12 -8L-6 -14L6 -14L12 -8L0 15Z', c, { ...O, hi: wh(c, 0.7), e: 1.8 }); line(g, 'M-12 -8L12 -8M-6 -14L-4 -8L0 14L4 -8L6 -14', '#ffffff', 0.8, 0.6); fill(g, 'M-9 -9L-6 -13L-1 -13L-5 -9Z', '#ffffff', 0.5); },
  note: (g, c = '#5ac8ff') => { line(g, 'M-5 11L-5 -12L10 -15L10 8', bk(c, 0.75), 4.2); line(g, 'M-5 11L-5 -12L10 -15L10 8M-5 -8L10 -11', c, 2.6); shape(g, 'E-9 12 5.4 4', c, O); shape(g, 'E6 9 5.4 4', c, O); },
  leaf: (g, c = '#7ad85a') => { shape(g, 'M-14 8Q-14 -10 14 -13Q14 10 -8 12Z', c, O); line(g, 'M-15 13Q-4 2 9 -8', bk(c), 0.9, 0.8); },
  petal: (g, c = '#ffb0d0') => { shape(g, 'M-13 2Q-8 -10 6 -9Q15 -6 11 0Q14 6 6 9Q-6 11 -13 2Z', c, { ...T, hi: '#ffffff' }); },
  feather: (g, c = '#ffffff') => { shape(g, 'M-16 14Q-14 -4 2 -14Q12 -19 16 -16Q16 -4 4 6Q-4 12 -12 12Z', c, { ...O, lo: '#a8b8e0' }); line(g, 'M-18 17Q-6 2 13 -14M-6 5L-10 2M0 -1L-4 -5M5 -6L2 -10', '#8a9ac8', 0.8); },
  spiral: (g, c = '#c08aff') => { for (const [cc, w] of [[bk(c, 0.7), 4.6], [c, 2.8]]) { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * TAU * 2.4, r = 1.5 + i * 0.24; g.lineTo(cos(a) * r, sin(a) * r); } g.strokeStyle = cc; g.lineWidth = w; g.stroke(); } },
  bang: (g, c = '#ffd23a') => { shape(g, 'M-5 -19L6 -19L3 5L-3 5Z', c, O); shape(g, 'E0 13 4.2 4.2', c, O); },
  quest: (g, c = '#9ad8ff') => txt(g, '？', 0, 0, 34, c, '#1a1a3a', 4),
  sweat: (g) => { shape(g, 'M0 -14Q10 2 8 8Q5 15 0 15Q-5 15 -8 8Q-10 2 0 -14Z', '#6ac8ff', { ...O, hi: '#ffffff' }); fill(g, 'E-3 7 1.8 3', '#ffffff', 0.8); },
  zzz: (g, c = '#8ab8ff') => { txt(g, 'Z', -9, 9, 14, c, '#1a2a5a', 2.6); txt(g, 'Z', 1, 0, 18, c, '#1a2a5a', 3); txt(g, 'Z', 11, -10, 22, wh(c), '#1a2a5a', 3.4); },
  downarrow: (g, c = '#5a8aff') => { shape(g, 'M-6 -16L6 -16L6 0L14 0L0 17L-14 0L-6 0Z', c, O); },
  crack: (g, c = '#9ab8e0') => { shape(g, 'M0 -17L14 -12Q14 8 0 18Q-14 8 -14 -12Z', c, { ...O, hi: '#ffffff' }); line(g, 'M2 -17L-3 -6L4 0L-3 8L1 18', '#1a1030', 2.4); line(g, 'M-3 -6L-10 -3M4 0L11 -4M-3 8L-8 10', '#1a1030', 1.4); },
  // ── 食べもの ──
  steak: (g) => { shape(g, 'E0 7 20 9', '#3a3a44', { hi: '#8a8a9a', lo: '#101018', ...O }); shape(g, 'M-14 5Q-14 -5 0 -6Q15 -6 14 4Q13 10 0 10Q-13 11 -14 5Z', '#9a4a22', { hi: '#e0905a', lo: '#4a1a0a', ...O }); for (const x of [-7, -1, 5]) line(g, `M${x - 2} -3L${x + 3} 7`, '#3a1206', 1.4, 0.8); shape(g, 'R-3 -4.6 7 4.6 1', '#ffe88a', T); shape(g, 'E13 5 3.4 3', '#5ac85a', T); steam(g, [-8, 1, 9], -7, 11); },
  soup: (g) => { shape(g, 'M-18 -2Q-17 15 0 16Q17 15 18 -2Z', '#f4f4ff', { ...O, lo: '#98a4d0' }); shape(g, 'E0 -2 18 5.4', '#ffffff', O); shape(g, 'E0 -1.6 15 4', '#ffa83a', { hi: '#ffe08a', lo: '#d0601a', lw: 0.6 }); for (const [x, y, c] of [[-6, -2, '#5ac85a'], [2, 0, '#ff6a4a'], [7, -2.4, '#fff2c0']]) fill(g, `E${x} ${y} 2 1.1`, c); steam(g, [-7, 1, 8], -7, 12); line(g, 'M-12 6Q0 11 12 6', '#6a9aff', 1.4, 0.7); },
  parfait: (g) => { shape(g, 'M-9 -2L-4 14L4 14L9 -2Z', '#dff0ff', { ...O, hi: '#ffffff' }); fill(g, 'M-7.6 1L-5.6 7L5.6 7L7.6 1Z', '#ff8ab0'); fill(g, 'M-5.4 8L-4 13L4 13L5.4 8Z', '#ffe08a'); shape(g, 'R-7 14 14 3.4 1.6', '#cfe0f4', O); shape(g, 'E-4 -5 6 5.4', '#fff6e0', O); shape(g, 'E4 -5 6 5.4', '#ffc8dc', O); shape(g, 'E0 -11 6 5.2', '#ffffff', O); shape(g, 'E0 -17 2.8 2.8', '#ff3a4a', O); shape(g, 'M8 -7L16 -16L18 -14L10 -4Z', '#d89a5a', T); },
  cake: (g) => { plate(g, 12); shape(g, 'M-13 -4L10 -8L14 -4L14 9L-13 11Z', '#fff2dc', O); fill(g, 'M-12 1.6L14 -0.6L14 3L-12 5.4Z', '#ff7a9a'); shape(g, 'M-14 -4Q-6 -12 10 -9Q16 -6 14 -2Q8 0 4 -2Q0 2 -5 -1Q-10 3 -14 -4Z', '#ffffff', { ...O, lo: '#e0d0f0' }); shape(g, 'M-3 -8Q-4 -16 2 -16Q8 -16 6 -8Q2 -5 -3 -8Z', '#ff3a4a', O); fill(g, 'M-1 -15L2 -19L5 -15Z', '#4ac05a'); },
  coffee: (g) => { shape(g, 'E0 14 18 4', '#ffffff', { ...O, lo: '#a8b4d0' }); shape(g, 'M11 -2Q20 -3 18 4Q16 9 9 8', '#ffffff', { ...O, lw: 1 }); shape(g, 'M-13 -5Q-12 12 -6 13L5 13Q12 12 12 -5Z', '#ffffff', { ...O, lo: '#a8b4d0' }); shape(g, 'E-0.5 -5 12.6 3.8', '#6a3a1a', { hi: '#a86a3a', lw: 0.8 }); line(g, 'M-5 -5Q0 -7.6 4 -4.6', '#f0d0a0', 1.2); steam(g, [-5, 3], -9, 11); },
  zensai: (g) => { plate(g, 9, 20); shape(g, 'E-10 5 5 3.6', '#ff7a5a', T); shape(g, 'M-4 6Q-5 -6 2 -7Q9 -6 7 6Z', '#fff0b0', T); fill(g, 'E1.6 -3 3 2', '#ff5a4a'); shape(g, 'M8 7Q8 -2 15 -1Q18 3 15 7Z', '#7ad86a', T); shape(g, 'M-14 3Q-18 -8 -10 -10Q-7 -4 -10 3Z', '#5ac05a', T); fill(g, 'E12 -4 2 2', '#ff4a7a'); line(g, 'M-2 11Q6 14 13 11', '#c0301a', 1.2); steam(g, [], 0); },
  dome: (g) => { shape(g, 'E0 12 20 4.6', '#e8edf8', { ...O, hi: '#ffffff', lo: '#8a98b8' }); shape(g, 'M-16 11Q-16 -13 0 -13Q16 -13 16 11Z', '#d0dae8', { ...O, hi: '#ffffff', lo: '#6a7a9a', e: 2 }); line(g, 'M-11 5Q-10 -7 -3 -9', '#ffffff', 2.2, 0.9); shape(g, 'E0 -15.4 3 3', '#ffd23a', O); },
  makanai: (g) => { shape(g, 'M-15 -1Q-14 14 -5 15L5 15Q14 14 15 -1Z', '#c83a3a', { ...O, hi: '#ff8a6a' }); line(g, 'M-12 5L12 5', '#ffe0a0', 1.4, 0.8); shape(g, 'M-15 -1Q-13 -12 0 -13Q13 -12 15 -1Z', '#ffffff', { ...O, lo: '#d8dcec' }); shape(g, 'M-9 -6Q0 -14 9 -6Q6 -1 0 -2Q-6 -1 -9 -6Z', '#ffd23a', T); fill(g, 'E0 -7 2 1.6', '#ff5a3a'); steam(g, [-6, 6], -13, 7); },
  teishoku: (g) => { shape(g, 'M-20 4L20 4L18 14L-18 14Z', '#8a4a22', O); shape(g, 'E-10 2 8 3', '#2a2a3a', O); shape(g, 'M-17 1Q-17 -17 -10 -18Q-3 -17 -3 1Z', '#ffffff', { ...O, lo: '#d0d4e8' }); shape(g, 'E8 3 11 4', '#ffffff', O); shape(g, 'M-1 2Q0 -9 8 -10Q17 -9 17 2Z', '#d8842a', { ...O, hi: '#ffd08a' }); for (let i = 0; i < 6; i++) fill(g, `E${3 + (i % 3) * 5} ${-5 + (i >> 1) * 3} 1.3 0.9`, '#a85a14'); shape(g, 'M1 1Q2 -4 6 -3Q5 1 1 1Z', '#5ac85a', T); steam(g, [-10, 9], -17, 5); },
  sando: (g) => { shape(g, 'M-17 12L-2 -13L16 9Z', '#fff2d8', { ...O, lo: '#e8c088' }); shape(g, 'M-17 12L-2 -13L0 -15L19 8L16 10L-15 14Z', '#e0a860', { ...O }); shape(g, 'M-15 10L-2 -11L14 8Z', '#fff6e0', T); fill(g, 'M-12 7L-7 0L9 3L12 7Z', '#ff9ab0'); fill(g, 'M-13 9.4L-11 6.6L12 6.4L14 8.4Z', '#6ad05a'); fill(g, 'M-7 0L-4.6 -3.4L6 -0.6L9 3Z', '#fff08a'); },
  onigiri: (g) => { shape(g, 'M0 -15Q5 -15 15 6Q17 13 11 14L-11 14Q-17 13 -15 6Q-5 -15 0 -15Z', '#ffffff', { ...O, lo: '#c8d0e8' }); shape(g, 'R-6 2 12 12 1', '#24303a', T); },
  peach: (g) => { shape(g, 'M0 -13Q8 -18 14 -9Q19 6 2 16Q-18 8 -14 -8Q-8 -18 0 -13Z', '#ffa0b8', { ...O, hi: '#fff0f0', lo: '#f0608a', e: 2 }); line(g, 'M1 -13Q-4 0 3 14', '#e0507a', 1.1, 0.7); shape(g, 'M1 -13Q8 -22 17 -18Q12 -11 1 -13Z', '#6ad05a', O); },
  present: (g, c = '#ff5a7a') => { shape(g, 'R-14 -4 28 20 2', c, O); shape(g, 'R-16 -9 32 7 2', wh(c, 0.2), O); fill(g, 'R-3 -9 6 25 0.5', '#ffe08a'); shape(g, 'M0 -9Q-14 -20 -13 -11Q-12 -7 0 -9Z', '#ffe08a', O); shape(g, 'M0 -9Q14 -20 13 -11Q12 -7 0 -9Z', '#ffe08a', O); shape(g, 'E0 -9.6 2.8 2.6', '#fff2c0', T); },
  bag: (g, c = '#ffb03a') => { line(g, 'M-6 -7Q-6 -17 0 -17Q6 -17 6 -7', '#7a4a1a', 1.8); shape(g, 'M-13 -7L13 -7L15 16L-15 16Z', c, O); shape(g, starD(0, 5, 6), '#ffffff', { lw: 0.5 }); shape(g, 'E-8 -9 4 3.4', '#ff6a5a', T); shape(g, 'M3 -8L5 -16L9 -15L9 -8Z', '#f0d090', T); },
  // ── お金・カード ──
  coin: (g, c = '#ffd23a') => { shape(g, 'E0 0 14 14', c, { ...O, hi: '#fff8c0', lo: '#c8780a', e: 2 }); line(g, 'E0 0 10.6 10.6', '#a8640a', 0.9, 0.7); shape(g, starD(0, 0.4, 6.8), '#fff2a0', { lw: 0.6, line: '#a8640a' }); },
  point: (g, c = '#ffc82a') => { shape(g, 'E0 0 15 15', c, { ...O, hi: '#fffbd0', lo: '#d07a0a', e: 2 }); line(g, 'E0 0 11.8 11.8', '#a05a08', 0.8, 0.7); txt(g, 'P', 0.4, 1, 18, '#ffffff', '#b0280a', 3); },
  bill: (g) => { shape(g, 'R-19 -10 38 20 1.4', '#e8f0d8', { ...T, hi: '#ffffff', lo: '#a8c8a0', line: '#3a5a3a' }); line(g, 'R-16.6 -7.6 33.2 15.2 1', '#6a9a6a', 0.7); shape(g, 'E0 0 6 6', '#c8e0b8', T); shape(g, starD(0, 0, 4.4), '#e0a83a', { lw: 0.4 }); for (const s of [-1, 1]) txt(g, '10000', s * 11.4, -4, 4, '#3a6a3a'); },
  bills: (g) => { for (let i = 3; i >= 0; i--) at(g, i * 0.4 - 0.6, 5 - i * -2.4 - 3, 0.98, () => PROPS.bill(g)); shape(g, 'R-4 -10.6 8 20 0.6', '#fff0c0', T); txt(g, '＄', 0, -1, 7, '#c0701a'); },
  ace: (g) => card(g, '#ffffff', '#3a3a5a', () => { spade(g, 0, -1, 6.4, '#1a1a3a'); txt(g, 'A', -7.6, -11.6, 7, '#1a1a3a'); txt(g, 'A', 7.6, 12, 7, '#1a1a3a'); }),
  acered: (g) => card(g, '#ffffff', '#5a2a3a', () => { fill(g, heartD(0, 0, 6), '#f0284a'); txt(g, 'A', -7.6, -11.6, 7, '#e0203a'); txt(g, 'A', 7.6, 12, 7, '#e0203a'); }),
  joker: (g) => card(g, '#fff6e0', '#5a1a7a', () => { shape(g, 'M-7 0Q-11 -12 -6 -11Q-3 -6 0 -12Q3 -6 6 -11Q11 -12 7 0Z', '#8a3ad8', T); for (const [x, y] of [[-6.4, -11.6], [0, -12.6], [6.4, -11.6]]) shape(g, `E${x} ${y} 1.5 1.5`, '#ffd23a', T); shape(g, 'E0 4 6.6 6.4', '#ffffff', T); fill(g, 'E-2.4 3 0.9 1.4', '#1a1030'); fill(g, 'E2.4 3 0.9 1.4', '#1a1030'); line(g, 'M-3.6 6Q0 10 3.6 6', '#e0203a', 1.2); txt(g, '★', -8, -13, 5, '#e0203a'); }),
  cardback: (g, c = '#3a4ad0') => card(g, c, '#ffffff', () => { line(g, 'M-9 -13L9 13M9 -13L-9 13', '#ffffff', 0.7, 0.7); shape(g, starD(0, 0, 6), '#ffe08a', { lw: 0.5 }); }),
  goldcard: (g) => creditCard(g, '#ffc83a', '#8a5208', '#ffffff'),
  blackcard: (g) => creditCard(g, '#1c1c28', '#ffd86a', '#ffd86a'),
  yokoku: (g) => { shape(g, 'R-18 -12 36 24 1.6', '#fffdf4', { ...O, line: '#3a3a6a' }); line(g, 'R-15.6 -9.6 31.2 19.2 1', '#6a7ad8', 0.6); shape(g, 'E9 0 6.4 6.4', '#ffe88a', T); fill(g, 'E11.4 -1.4 5.4 5.4', '#fffdf4'); for (let i = 0; i < 4; i++) line(g, `M-12.6 ${-5 + i * 3.4}L${1 - (i % 2) * 3} ${-5 + i * 3.4}`, '#4a4a6a', 0.9, 0.8); shape(g, 'M-3 8L0 5L3 8L0 11Z', '#e0203a', T); },
  // ── ステージ・配信 ──
  mic: (g, c = '#ffd23a') => { rot(g, 0.5, () => { shape(g, 'M-3.6 -3L3.6 -3L2.4 20L-2.4 20Z', c, O); shape(g, 'E0 -9 8 8.4', '#c8d0e0', { ...O, hi: '#ffffff' }); for (let i = -2; i <= 2; i++) line(g, `M${i * 3} -16L${i * 3} -2M-7 ${-9 + i * 3}L7 ${-9 + i * 3}`, '#5a647a', 0.5, 0.6); shape(g, 'R-7 -4 14 3 1', wh(c), T); }); },
  penlight: (g, c = '#ff7ac8') => { shape(g, 'R-2.6 6 5.2 13 1.6', '#f4f4ff', O); fill(g, 'R-6 -21 12 30 6', c, 0.3); shape(g, 'R-3.4 -18 6.8 25 3.4', c, { ...O, hi: '#ffffff', lo: c, line: wh(c, 0.5) }); fill(g, 'R-1.4 -16 2 19 1', '#ffffff', 0.9); },
  phone: (g, c = '#ff5a8a') => { shape(g, 'R-10 -18 20 36 3.4', '#20202c', { ...O, hi: '#6a6a80' }); shape(g, 'R-8 -15 16 29 1.4', c, { ...T, hi: wh(c, 0.6), rim: 0 }); shape(g, 'M-3.6 -6L6 0L-3.6 6Z', '#ffffff', { lw: 0 }); fill(g, heartD(4.6, 9.4, 2.4), '#ffffff'); },
  monitor: (g, c = '#4a9aff') => { shape(g, 'R-20 -15 40 26 2.6', '#262634', { ...O, hi: '#7a7a92' }); shape(g, 'R-18 -13 36 22 1.4', c, { ...T, hi: wh(c, 0.6), rim: 0 }); shape(g, 'M-3 11L3 11L5 17L-5 17Z', '#4a4a5e', T); shape(g, 'R-9 16 18 2.6 1.2', '#5a5a70', T); },
  comment: (g, c = '#ffffff') => { shape(g, 'M-15 -11L15 -11Q20 -11 20 -6L20 3Q20 8 15 8L-4 8L-11 16L-10 8L-15 8Q-20 8 -20 3L-20 -6Q-20 -11 -15 -11Z', c, { ...O, lo: bk(c, 0.12) }); for (const [y, w] of [[-5.6, 13], [-1, 9], [3.6, 11]]) line(g, `M-13 ${y}L${w} ${y}`, bk(c, 0.55), 1.7, 0.65); },
  good: (g, c = '#4a9aff') => { shape(g, 'E0 0 18 18', c, O); shape(g, 'M-9 0L-4 0L1 -11Q6 -11 4 -3L11 -3Q14 0 11 3Q12 6 9 7Q9 10 6 10L-4 10L-9 9Z', '#ffffff', T); },
  camera: (g) => { shape(g, 'M-8 -10L-5 -15L5 -15L8 -10Z', '#3a3a48', O); shape(g, 'R-19 -10 38 24 3', '#2a2a38', { ...O, hi: '#8a8aa0' }); shape(g, 'E0 2 10 10', '#c8d0e0', O); shape(g, 'E0 2 7.4 7.4', '#2a4a9a', { ...O, hi: '#9ad8ff', lo: '#0a0a2a' }); fill(g, 'E-2.6 -1 2.4 1.6', '#ffffff', 0.9); shape(g, 'R10 -7.6 6.4 4 1', '#fffbd0', T); },
  crown: (g, c = '#ffd23a') => { shape(g, 'M-17 -8L-9 1L-6 -13L0 -2L6 -13L9 1L17 -8L13 12L-13 12Z', c, { ...O, hi: '#fffbd0', lo: '#c8780a', e: 1.7 }); shape(g, 'R-13.4 8 26.8 5 1.4', wh(c, 0.2), O); for (const [x, y, k] of [[-17, -9, '#ff5a7a'], [-6, -14, '#5ac8ff'], [6, -14, '#5ac8ff'], [17, -9, '#ff5a7a']]) shape(g, `E${x} ${y} 2.4 2.4`, k, T); shape(g, 'E0 10.4 2.6 2', '#ff3a5a', T); },
  rank1: (g) => { shape(g, 'M-9 4L-14 19L-6 16L-3 20L0 8L3 20L6 16L14 19L9 4Z', '#e0304a', O); petals(g, 14, 'M9 -3L17 0L9 3Z', '#ffe08a', T); shape(g, 'E0 -1 12.6 12.6', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#c8780a', e: 1.8 }); txt(g, '1', 0, 0, 19, '#ffffff', '#a04a08', 3.2); },
  globe: (g) => { shape(g, 'E0 0 17 17', '#3a9aff', { ...O, hi: '#c8f0ff', lo: '#0a2a8a', e: 2 }); g.save(); g.beginPath(); g.arc(0, 0, 16.4, 0, TAU); g.clip(); shape(g, 'M-12 -13Q-2 -14 -1 -7Q-5 -4 -4 1Q-10 6 -12 1Q-18 -2 -12 -13Z', '#5ad05a', T); shape(g, 'M4 -8Q12 -14 18 -6Q18 2 12 3Q12 10 7 11Q2 4 5 0Q0 -4 4 -8Z', '#5ad05a', T); fill(g, 'M-9 14Q0 10 9 15Q0 20 -9 14Z', '#ffffff'); g.restore(); fill(g, 'E-6 -9 4 2.4', '#ffffff', 0.6); },
  waha: (g, c = '#ffd23a') => { txt(g, 'ワハハ', 0, 0, 14, c, '#7a1a2a', 4); },
  dokkiri: (g) => { shape(g, 'R-1.6 2 3.2 18 1', '#c8a06a', O); shape(g, 'R-20 -15 40 20 2.6', '#ffe03a', { ...O, line: '#c0201a', lw: 1.8, lo: '#ffb01a' }); txt(g, 'ドッキリ', 0, -4.6, 9.4, '#e0201a', '#ffffff', 2); },
  manten: (g) => { shape(g, 'R-1.6 6 3.2 14 1', '#c8a06a', O); shape(g, 'E0 -4 17 15', '#ffffff', { ...O, line: '#e0302a', lw: 2.2, lo: '#ffe0e0' }); txt(g, '100', 0, -3.4, 14, '#e0201a', '#ffffff', 1); },
  smile: (g, c = '#ffd84a') => { shape(g, 'E0 0 17 17', c, { ...O, hi: '#fffbd0', e: 2 }); line(g, 'M-9 -3Q-6 -8 -3 -3M3 -3Q6 -8 9 -3', '#5a2a08', 1.9); shape(g, 'M-9 3Q0 16 9 3Z', '#c0203a', T); fill(g, 'E-11 3 2.6 1.6', '#ff8a7a', 0.7); fill(g, 'E11 3 2.6 1.6', '#ff8a7a', 0.7); },
  lionheart: (g) => { petals(g, 14, 'M10 -4.6Q20 -4 21 0Q20 4 10 4.6Z', (i) => (i % 2 ? '#ff9a2a' : '#e0701a'), T); shape(g, 'E0 1 13 12.4', '#ffd07a', O); fill(g, 'E-5 -1 1.5 2.2', '#2a1408'); fill(g, 'E5 -1 1.5 2.2', '#2a1408'); shape(g, heartD(0, 4, 3), '#ff4a7a', T); line(g, 'M-4 8Q0 11 4 8', '#7a3a10', 1.1); },
  // ── 守り・道具 ──
  shield: (g, c = '#ffd86a') => { shape(g, 'M0 -20Q9 -15 17 -15Q18 8 0 21Q-18 8 -17 -15Q-9 -15 0 -20Z', c, { ...O, hi: '#fffbe0', e: 2 }); shape(g, 'M0 -15Q7 -11 13 -11Q13 6 0 16Q-13 6 -13 -11Q-7 -11 0 -15Z', '#f4f8ff', { ...T, hi: '#ffffff', lo: '#8ab0e8' }); shape(g, 'M-2.4 -11L2.4 -11L2.4 -4L8 -4L8 0.8L2.4 0.8L2.4 11L-2.4 11L-2.4 0.8L-8 0.8L-8 -4L-2.4 -4Z', c, T); },
  rescue: (g) => { shape(g, 'M-15 -17L15 -17Q18 -17 18 -14L18 8Q12 18 0 20Q-12 18 -18 8L-18 -14Q-18 -17 -15 -17Z', '#ff6a1a', { ...O, hi: '#ffd08a', lo: '#b0280a', e: 2 }); fill(g, 'R-18 -4 36 7 0', '#fff6a0'); shape(g, 'M-4 -13L4 -13L4 -5L12 -5L12 3L4 3L4 11L-4 11L-4 3L-12 3L-12 -5L-4 -5Z', '#ffffff', O); },
  hex: (g, c = '#6ae8ff') => { let d = ''; for (let i = 0; i < 6; i++) d += `${i ? 'L' : 'M'}${(cos(PI / 6 + i * PI / 3) * 19).toFixed(1)} ${(sin(PI / 6 + i * PI / 3) * 19).toFixed(1)}`; g.save(); g.globalAlpha = 0.5; shape(g, d + 'Z', c, { hi: '#ffffff', lo: c, lw: 0, rim: 0, in: 0 }); g.restore(); line(g, d + 'Z', wh(c, 0.6), 1.8); at(g, 0, 0, 0.72, () => line(g, d + 'Z', '#ffffff', 0.9, 0.7)); line(g, 'M-9 6L3 -12M-4 8L8 -9', '#ffffff', 1.2, 0.55); },
  brick: (g, c = '#a89a8a') => { shape(g, 'R-21 -18 42 36 1', c, { ...O, lo: bk(c, 0.55) }); for (let y = 0; y < 4; y++) for (let x = -1; x < 4; x++) shape(g, `R${-20 + x * 11 + (y % 2) * 5.5} ${-17 + y * 8.7} 10 7.7 1`, mixHex(c, y % 2 ? '#c8b8a0' : '#8a8078', hash(x * 3 + y) * 0.7), T); },
  fort: (g, c = '#b0a898') => { shape(g, 'M-21 20L-21 -12L-14 -12L-14 -7L-9 -7L-9 -12L-4 -12L-4 -7L4 -7L4 -12L9 -12L9 -7L14 -7L14 -12L21 -12L21 20Z', c, { ...O, lo: bk(c, 0.5) }); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) line(g, `R${-19 + x * 10 + (y % 2) * 4} ${-3 + y * 7} 8 5 1`, bk(c, 0.5), 0.6, 0.7); shape(g, 'M-6 20L-6 8Q0 0 6 8L6 20Z', '#5a3a22', O); line(g, 'M0 4L0 20', '#2a1808', 0.8); },
  fastaid: (g) => { line(g, 'M-6 -8L-6 -14L6 -14L6 -8', '#8a8a9a', 2); shape(g, 'R-18 -9 36 25 3', '#ffffff', { ...O, lo: '#c0c8e0' }); shape(g, 'M-4 -5L4 -5L4 0L9 0L9 7L4 7L4 12L-4 12L-4 7L-9 7L-9 0L-4 0Z', '#f0303a', O); },
  helmet: (g) => { shape(g, 'M-16 6Q-17 -15 0 -15Q17 -15 16 6Z', '#ff7a1a', { ...O, hi: '#ffe0a0', e: 2 }); shape(g, 'M-19 5Q0 0 19 5L20 10Q0 5 -20 10Z', '#ffb03a', O); shape(g, starD(0, -4, 5), '#fff2a0', T); line(g, 'M0 -15L0 -9', '#c0400a', 1.4); },
  flag: (g, c = '#3a7af0') => { shape(g, 'R-15 -20 3 40 1.4', '#e0b060', O); shape(g, 'E-13.5 -20 2.6 2.6', '#ffe08a', T); shape(g, 'M-12 -18Q-2 -22 6 -17Q14 -13 20 -17L20 4Q12 8 4 3Q-4 -1 -12 2Z', c, O); shape(g, starD(4, -7, 6), '#ffffff', { lw: 0.5 }); },
  paper: (g) => { shape(g, 'M-14 -19L9 -19L14 -14L14 19L-14 19Z', '#fffdf4', { ...O, lo: '#d8d8ec' }); shape(g, 'M9 -19L9 -14L14 -14Z', '#d0d4e8', T); for (let i = 0; i < 7; i++) line(g, `M-10 ${-12 + i * 3.6}L${i === 0 ? 4 : 10 - (i % 3) * 3} ${-12 + i * 3.6}`, i ? '#7a80a0' : '#3a4a9a', i ? 0.9 : 1.6, 0.8); },
  hanko: (g, c = '#ffc83a') => { shape(g, 'M-7 -19Q0 -23 7 -19L6 -6L10 4L-10 4L-6 -6Z', c, { ...O, hi: '#fffbd0', lo: '#b8660a', e: 1.8 }); shape(g, 'R-12 4 24 9 1.4', wh(c, 0.15), { ...O, lo: '#b8660a' }); shape(g, 'R-11 13 22 3.6 0.6', '#e0201a', T); line(g, 'M-3 -17L-2 0', '#ffffff', 1.5, 0.7); },
  podium: (g) => { shape(g, 'M-15 -4L15 -4L12 20L-12 20Z', '#9a5a2a', { ...O, hi: '#e0a868' }); shape(g, 'R-18 -8 36 5 1.4', '#c07a3a', O); shape(g, starD(0, 8, 6), '#ffe08a', T); line(g, 'M-5 -8Q-6 -14 -2 -17M5 -8Q6 -14 2 -17', '#4a4a5a', 1.2); shape(g, 'E-2 -18 2.6 2.6', '#3a3a48', T); shape(g, 'E2 -18 2.6 2.6', '#3a3a48', T); },
  town: (g) => { shape(g, 'E0 14 21 6', '#6ac85a', O); for (const [x, y, w, h, c] of [[-12, 12, 9, 15, '#ffd0a0'], [9, 12, 10, 12, '#a8d8ff'], [-1, 13, 9, 23, '#fff2d0']]) { shape(g, `R${x - w / 2} ${y - h} ${w} ${h} 0.6`, c, O); shape(g, `M${x - w / 2 - 2} ${y - h}L${x} ${y - h - 7}L${x + w / 2 + 2} ${y - h}Z`, x < -5 ? '#e0503a' : x > 5 ? '#4a7ad8' : '#ff9a3a', O); for (let i = 0; i < Math.floor(h / 6); i++) fill(g, `R${x - 2} ${y - h + 2.4 + i * 5.4} 4 3 0.4`, '#5a7aa8'); } shape(g, 'E17 7 3.4 4', '#4ab04a', T); shape(g, 'E-19 9 3 3.6', '#4ab04a', T); },
  clinic: (g) => { shape(g, 'M-20 16L-20 -4L-12 -9L12 -9L20 -4L20 16Z', '#ffffff', { ...O, lo: '#c8cce0' }); shape(g, 'M-21 -3Q-16 -17 0 -18Q16 -17 21 -3Z', '#ff5a5a', { ...O, hi: '#ffc0b0' }); shape(g, 'E0 -9 5.6 5.6', '#ffffff', T); shape(g, 'M-1.4 -13L1.4 -13L1.4 -10.4L4 -10.4L4 -7.6L1.4 -7.6L1.4 -5L-1.4 -5L-1.4 -7.6L-4 -7.6L-4 -10.4L-1.4 -10.4Z', '#ff3a4a', { lw: 0 }); shape(g, 'R-5 3 10 13 0.6', '#8ad0ff', O); line(g, 'M0 3L0 16', '#3a6a9a', 0.8); shape(g, 'R-16 1 7 6 0.6', '#8ad0ff', T); shape(g, 'R9 1 7 6 0.6', '#8ad0ff', T); },
  observatory: (g) => { shape(g, 'M-20 14Q0 22 20 14Q14 8 0 8Q-14 8 -20 14Z', '#5a8ae0', O); shape(g, 'R-13 0 26 12 1.4', '#f0f0ff', { ...O, lo: '#98a0d0' }); shape(g, 'M-14 1Q-14 -15 0 -15Q14 -15 14 1Z', '#6a9aff', { ...O, hi: '#e0f0ff', lo: '#2a3a9a', e: 2 }); shape(g, 'M-1 -10L12 -20L16 -16L4 -5Z', '#ffd86a', O); shape(g, 'R-3 5 6 7 0.6', '#ffe8a0', T); shape(g, starD(-9, -17, 3.6), '#ffffff', { lw: 0.3 }); line(g, 'M-20 10Q-26 2 -18 -6', '#9ad0ff', 1.2, 0.8); },
  mirror: (g) => { shape(g, 'E0 -2 14 18', '#ffd86a', { ...O, hi: '#fffbe0', lo: '#b0700a' }); shape(g, 'E0 -2 11 15', '#bfe6ff', { ...T, hi: '#ffffff', lo: '#5a8ad8' }); fill(g, 'M-8 3L3 -14L7 -12L-5 8Z', '#ffffff', 0.55); shape(g, 'M-8 14L8 14L11 20L-11 20Z', '#e0a83a', O); shape(g, 'E0 -20 2.6 2.6', '#ff5a7a', T); },
  hat: (g) => { shape(g, 'M-11 -14Q0 -18 11 -14L9 9L-9 9Z', '#f4f4ff', { ...O, lo: '#9aa0c8', e: 1.8 }); fill(g, 'M-9.4 3L9.4 3L9 8L-9 8Z', '#3a6af0'); shape(g, 'E0 10 20 5', '#ffffff', { ...O, lo: '#a8b0d8' }); fill(g, 'M-9 8Q0 12 9 8L9 9.4Q0 13 -9 9.4Z', '#3a6af0'); },
  potion: (g, c = '#5a1a7a') => { shape(g, 'M-4 -11L-4 -4Q-15 2 -14 11Q-12 18 0 18Q12 18 14 11Q15 2 4 -4L4 -11Z', '#e0e8ff', { ...O, hi: '#ffffff' }); shape(g, 'M-12.4 7Q0 3 12.4 7Q14 16 0 16.6Q-14 16 -12.4 7Z', c, { ...T, hi: wh(c, 0.3), lo: '#0a0414' }); shape(g, 'R-5.4 -17 10.8 7 1.6', '#a86a3a', O); fill(g, 'E-4 10 1.6 1.6', '#ffffff', 0.5); fill(g, 'E3 12 1.1 1.1', '#ffffff', 0.5); fill(g, 'E-8 6 2 3.4', '#ffffff', 0.6); },
  pill: (g) => rot(g, -0.6, () => { shape(g, 'R-17 -7 34 14 7', '#f4f4ff', O); g.save(); g.beginPath(); g.rect(0, -9, 20, 18); g.clip(); shape(g, 'R-17 -7 34 14 7', '#3a1a5a', O); g.restore(); fill(g, 'R-12 -4.6 22 2.4 1', '#ffffff', 0.6); }),
  trap: (g) => { for (const s of [-1, 1]) { g.save(); g.scale(1, s); shape(g, 'M-21 1Q-20 -17 0 -18Q20 -17 21 1L16 1Q15 -11 0 -12Q-15 -11 -16 1Z', '#5a5a72', { ...O, hi: '#c0c0d8' }); for (let i = 0; i < 7; i++) { const a = PI + (i + 0.5) / 7 * PI; at(g, cos(a) * 15, sin(a) * 12, 1, () => shape(g, 'M-2.6 0L0 8L2.6 0Z', '#e8e8f8', T), a - PI / 2 + PI); } g.restore(); } },
  magnifier: (g) => { rot(g, PI / 4, () => shape(g, 'R9 -2.6 13 5.2 2.4', '#8a4a22', O)); shape(g, 'E-3 -3 13 13', '#c8d0e0', { ...O, hi: '#ffffff' }); shape(g, 'E-3 -3 10.4 10.4', '#bfeaff', { ...T, hi: '#ffffff', lo: '#6ab8f0' }); fill(g, 'E-7 -7 3.6 2.4', '#ffffff', 0.85); },
  crystal: (g) => { shape(g, 'M-12 13L12 13L9 20L-9 20Z', '#8a4ac8', O); shape(g, 'E0 0 15 15', '#8ad8ff', { ...O, hi: '#ffffff', lo: '#4a5ad8', e: 2 }); fill(g, 'E-5 -6 4.4 2.8', '#ffffff', 0.85); line(g, 'M-6 6Q2 0 7 6Q2 10 -3 6', '#ffffff', 1.2, 0.6); },
  ofuda: (g) => { shape(g, 'R-7 -19 14 38 0.8', '#fffbe8', { ...O, lo: '#e0d4a8', line: '#5a3a1a' }); line(g, 'R-5.4 -17.4 10.8 34.8 0.6', '#d0302a', 0.8); shape(g, starD(0, -10, 4.4, 5), '#d0302a', { lw: 0 }); line(g, 'M0 -4L0 13M-3 0Q0 -2 3 0M-3 5Q0 3 3 5M-3 10L3 10', '#d0302a', 1.4); },
  scroll: (g) => { shape(g, 'R-15 -10 30 20 0.6', '#fff2c8', { ...O, lo: '#e0c890' }); for (const x of [-17, 13]) { shape(g, `R${x} -14 4 28 1.8`, '#c0402a', O); shape(g, `E${x + 2} -14 2.4 1.8`, '#ffd86a', T); shape(g, `E${x + 2} 14 2.4 1.8`, '#ffd86a', T); } for (let i = 0; i < 6; i++) line(g, `M${9 - i * 4} -7L${9 - i * 4} ${6 - (i % 3) * 2}`, '#3a2a1a', 1.2, 0.8); },
  bomb: (g) => { g.imageSmoothingEnabled = false; const M = ['.....WW.', '....W..R', '..KKKK..', '.KBBBBK.', 'KBWBBBBK', 'KBBBBBBK', 'KBBBBBBK', '.KBBBBK.', '..KKKK..'], C = { K: '#0a0a1a', B: '#3a3a5a', W: '#f0f0ff', R: '#ff8a2a' }; M.forEach((r, y) => [...r].forEach((k, x) => { if (C[k]) { g.fillStyle = C[k]; g.fillRect(-16 + x * 4, -18 + y * 4, 4.1, 4.1); } })); },
  dynamite: (g) => { for (const [x, k] of [[-8, 0], [8, 0], [0, 1]]) { shape(g, `R${x - 4.6} ${-8 + k} 9.2 25 1.6`, '#f0303a', { ...O, hi: '#ff9a8a', lo: '#8a0a1a' }); fill(g, `R${x - 4.6} ${-5 + k} 9.2 2.4 0`, '#ffd8a0'); } shape(g, 'R-14 2 28 6 1', '#3a3a4a', O); line(g, 'M0 -7Q2 -15 9 -15', '#e0c090', 1.8); shape(g, starD(10, -16, 6, 8, 0.4), '#ffe03a', { lw: 0.5 }); },
  pad: (g, c = '#e8e8f8') => { shape(g, 'M-14 -9Q0 -12 14 -9Q21 -6 20 6Q18 14 12 11L7 5L-7 5L-12 11Q-18 14 -20 6Q-21 -6 -14 -9Z', c, { ...O, lo: '#8a8ab0', e: 1.8 }); shape(g, 'M-13 -6L-9 -6L-9 -3L-6 -3L-6 1L-9 1L-9 4L-13 4L-13 1L-16 1L-16 -3L-13 -3Z', '#3a3a50', T); for (const [x, y, k] of [[10, -5, '#ff5a5a'], [14, -1, '#ffd23a'], [6, -1, '#4a9aff'], [10, 3, '#5ad86a']]) shape(g, `E${x} ${y} 2.4 2.4`, k, T); },
  headset: (g) => { line(g, 'M-14 3Q-16 -17 0 -17Q16 -17 14 3', '#20202c', 5); line(g, 'M-14 3Q-16 -17 0 -17Q16 -17 14 3', '#5a5a78', 3); for (const s of [-1, 1]) shape(g, `R${s * 14 - 5} -1 10 15 3.6`, s < 0 ? '#ff4a7a' : '#3ac8ff', O); line(g, 'M-14 13Q-12 19 -2 18', '#3a3a50', 1.8); shape(g, 'E-1 18 3 2.2', '#20202c', T); },
  gear: (g, c = '#c8d0e0') => { petals(g, 8, 'M10 -4L18 -3L18 3L10 4Z', c, T); shape(g, 'E0 0 13 13', c, O); shape(g, 'E0 0 5 5', bk(c, 0.6), T); },
  siren: (g) => { shape(g, 'R-13 9 26 6 1.6', '#3a3a4a', O); shape(g, 'M-10 9Q-10 -11 0 -11Q10 -11 10 9Z', '#ff3a3a', { ...O, hi: '#ffd0c0', e: 2 }); fill(g, 'E-4 -3 2 5', '#ffffff', 0.7); line(g, 'M-15 -6L-20 -9M15 -6L20 -9M0 -15L0 -20', '#ffd23a', 2); },
  sunglass: (g) => { shape(g, 'E0 2 14 15', '#ffd8b0', O); shape(g, 'M-14 -3Q-15 -15 0 -15Q15 -15 14 -3Q8 -9 0 -9Q-8 -9 -14 -3Z', '#1a1a24', O); shape(g, 'M-13 -2L-1 -2L-2 4Q-7 7 -11 4Z', '#0a0a14', T); shape(g, 'M13 -2L1 -2L2 4Q7 7 11 4Z', '#0a0a14', T); line(g, 'M-10 0L-7 3M4 0L7 3', '#8ab8ff', 1, 0.8); line(g, 'M-3 11L3 11', '#8a4a30', 1.2); },
  maskface: (g, c = '#ffffff') => { shape(g, 'M-15 -11Q0 -19 15 -11Q17 10 0 19Q-17 10 -15 -11Z', c, { ...O, e: 2 }); fill(g, 'M-11 -4Q-6 -9 -2 -3Q-6 0 -11 -4Z', '#1a1030'); fill(g, 'M11 -4Q6 -9 2 -3Q6 0 11 -4Z', '#1a1030'); line(g, 'M-5 9Q0 13 5 9', '#c02a4a', 1.5); },
  badge: (g) => { petals(g, 8, 'M8 -5L18 0L8 5Z', '#ffd23a', T); shape(g, 'E0 0 13 13', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#c8780a' }); shape(g, 'E0 0 9 9', '#2a4a9a', { ...T, hi: '#6a9aff' }); shape(g, starD(0, 0, 7), '#ffe88a', T); },
  cuffs: (g) => { for (const s of [-1, 1]) { line(g, `E${s * 10} 3 8 8`, '#3a4258', 5); line(g, `E${s * 10} 3 8 8`, '#d8e0f0', 3); shape(g, `R${s * 10 - 3} -8 6 5 1`, '#b0bcd4', T); } line(g, 'M-4 -6Q0 -11 4 -6', '#8a96b0', 2.4); },
  golfclub: (g) => { rot(g, 0.5, () => { line(g, 'M0 -20L0 14', '#5a3a08', 3); line(g, 'M0 -20L0 14', '#ffe08a', 1.8); shape(g, 'R-1.8 -21 3.6 11 1.6', '#7a1a2a', T); shape(g, 'M-2 12L4 12Q14 14 14 19Q4 23 -2 19Z', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#b8660a' }); }); },
  golfball: (g) => { shape(g, 'E0 0 13 13', '#ffffff', { ...O, lo: '#a8b4d8', e: 2 }); for (let i = 0; i < 16; i++) { const r = Math.sqrt(i) * 2.9, a = i * 2.4; fill(g, `E${cos(a) * r} ${sin(a) * r} 1 1`, '#b0bcdc', 0.8); } },
  hourglass: (g) => { shape(g, 'R-12 -20 24 4 1.4', '#c07a3a', O); shape(g, 'R-12 16 24 4 1.4', '#c07a3a', O); shape(g, 'M-9 -16L9 -16Q9 -6 2 0Q9 6 9 16L-9 16Q-9 6 -2 0Q-9 -6 -9 -16Z', '#dff2ff', O); fill(g, 'M-6 -8L6 -8Q4 -3 0 0Q-4 -3 -6 -8ZM-8 15Q-4 6 0 6Q4 6 8 15Z', '#ffc83a'); },
  // ── 生きもの・人 ──
  chiko: (g, c = '#ffe07a') => starChild(g, c),
  dove: (g) => bird(g, '#ffffff', '#ffb04a'),
  crow: (g) => bird(g, '#2c2840', '#5a5a6a', { eye: '#ff4a4a' }),
  worker: (g, c = '#2a3a6a') => { for (const s of [-1, 1]) shape(g, `M${s * 1} 8L${s * 6} 8L${s * 8} 19L${s * 3} 19Z`, bk(c, 0.3), T); shape(g, 'M-8 -5Q0 -9 8 -5L8 10L-8 10Z', c, O); fill(g, 'M-3 -6L3 -6L0 2Z', '#ffffff'); fill(g, 'M-1 -4L1 -4L1.4 3L0 5L-1.4 3Z', '#e0303a'); shape(g, 'M-8 -4L-16 3L-14 6L-7 2Z', c, T); shape(g, 'M8 -4L15 -11L17 -8L9 2Z', c, T); shape(g, 'E0 -12 6.4 6.6', '#ffd8b0', O); shape(g, 'M-6.6 -12Q-7 -20 0 -20Q7 -20 6.6 -12Q3 -16 -6.6 -12Z', '#2a1a14', T); fill(g, 'E-2 -11 0.8 1.2', '#1a1030'); fill(g, 'E2.6 -11 0.8 1.2', '#1a1030'); },
  guardman: (g) => { shape(g, 'M-9 2L9 2L9 20L-9 20Z', '#1a1a26', O); shape(g, 'M-13 -4Q0 -9 13 -4L13 11L-13 11Z', '#24243a', { ...O, hi: '#7a7aa0' }); fill(g, 'M-3 -6L3 -6L0 4Z', '#ffffff'); fill(g, 'M-1 -4L1 -4L1.4 4L0 6L-1.4 4Z', '#e0b03a'); at(g, 0, -13, 0.52, () => PROPS.sunglass(g)); shape(g, 'M-13 4L4 9L3 13L-13 10Z', '#24243a', T); shape(g, 'M13 1L-4 7L-3 11L13 8Z', '#2c2c46', T); },
  hippo: (g) => { shape(g, 'M-17 8Q-20 -4 -8 -8Q4 -12 10 -8Q20 -9 21 -2Q22 6 14 8Q8 14 -8 14Q-15 14 -17 8Z', '#e8f2ff', { ...O, lo: '#8ab0e0', e: 2 }); shape(g, 'E1 -10 2.6 3', '#ffd0dc', T); shape(g, 'E8 -10 2.6 3', '#ffd0dc', T); fill(g, 'E8 -4 1 1.6', '#1a1030'); fill(g, 'E13 -4.6 1 1.6', '#1a1030'); fill(g, 'E17 -1 0.9 0.7', '#5a7aa8'); fill(g, 'E20 -1.6 0.9 0.7', '#5a7aa8'); line(g, 'M12 4Q17 6 20 2', '#5a7aa8', 1); shape(g, 'M-6 -7Q-18 -20 -20 -9Q-16 -4 -6 -4Z', '#ffffff', { ...O, lo: '#a8c8f0' }); for (const x of [-11, -4, 4, 10]) shape(g, `R${x - 2.4} 11 5 6 2`, '#cfe0f8', T); line(g, 'M-17 6Q-22 5 -21 0', '#a8c4e8', 1.6); },
  panda: (g) => { shape(g, 'E-10 -13 5.4 5.4', '#20202c', O); shape(g, 'E10 -13 5.4 5.4', '#20202c', O); shape(g, 'E0 14 14 8', '#20202c', O); shape(g, 'E0 -1 16 14.6', '#ffffff', { ...O, lo: '#b8c0d8', e: 2 }); shape(g, 'M-12 -3Q-10 -9 -5 -6Q-3 -1 -7 3Q-12 4 -12 -3Z', '#20202c', T); shape(g, 'M12 -3Q10 -9 5 -6Q3 -1 7 3Q12 4 12 -3Z', '#20202c', T); fill(g, 'E-7 -2 1.6 1.8', '#ffffff'); fill(g, 'E7 -2 1.6 1.8', '#ffffff'); fill(g, 'E-6.6 -1.8 0.8 1', '#1a1030'); fill(g, 'E6.6 -1.8 0.8 1', '#1a1030'); shape(g, 'E0 4 2.6 1.8', '#20202c', T); line(g, 'M-4 8Q0 11 4 8', '#20202c', 1.2); },
  dragon: (g, c = '#c83a2a') => { const s = dragonHead({ key: `k1${c}`, c, belly: '#ffe0a0', mane: '#ffb03a', horn: '#fff2d0', eye: '#ffd23a' }); g.drawImage(s, -21, -16, 42, 32); },
  golemhead: (g, c = '#9a9088') => { shape(g, 'M-15 -8L-9 -18L8 -19L16 -9L17 9L9 18L-9 18L-17 8Z', c, { ...O, lo: bk(c, 0.6), e: 2 }); shape(g, 'M-15 -7L16 -8L15 -2L-15 -1Z', bk(c, 0.15), O); fill(g, 'M-11 1L-3 2L-4 6L-11 5Z', '#ffd23a'); fill(g, 'M11 1L3 2L4 6L11 5Z', '#ffd23a'); line(g, 'M-8 12L-3 11L0 13L4 11L8 12', '#2a2018', 1.8); line(g, 'M-6 -17L-3 -11L-7 -8M10 9L6 13M-15 8L-10 11', '#3a3028', 0.9, 0.7); shape(g, 'M-14 -14Q-10 -20 -4 -18Q-8 -14 -14 -14Z', '#6aa84a', T); },
  // ── 手・こぶし・武器 ──
  hand: (g, c = '#ffd8b0') => hand(g, c),
  onihand: (g, c = '#d8202a') => hand(g, c, { claw: '#f4f0e0', line: '#3a0408', hi: '#ff8a6a', lo: '#5a0410' }),
  glove: (g, c = '#e02a3a') => { shape(g, 'M-21 -7L-9 -9L-9 9L-21 8Z', '#ffffff', { ...O, lo: '#b8c0d8' }); shape(g, 'M-11 -8Q-6 -16 6 -15Q20 -14 20 0Q20 13 6 14Q-7 14 -11 8Z', c, { ...O, hi: wh(c, 0.6), e: 2.4 }); shape(g, 'M-6 -7Q4 -18 11 -10Q12 -4 3 -3Q-3 -2 -6 -7Z', wh(c, 0.12), O); fill(g, 'E10 -7 4 2.4', '#ffffff', 0.6); },
  fist: (g, c = '#ffd0a0') => fist(g, c, { sleeve: '#3a6ad0' }),
  stonefist: (g, c = '#9a9088') => { fist(g, c, { lo: bk(c, 0.6) }); line(g, 'M-16 -5L-12 0L-16 5M0 -8L3 -3L-1 0M11 -9L14 -7', '#3a3028', 1, 0.8); shape(g, 'M-10 -9Q-4 -13 2 -11Q-3 -8 -10 -9Z', '#6aa84a', T); },
  energyfist: (g, c = '#6ac8ff') => { g.save(); g.globalAlpha = 0.9; fist(g, c, { hi: '#ffffff', lo: c, line: wh(c, 0.75), sleeve: wh(c, 0.3) }); g.restore(); },
  foot: (g, c = '#6ac8ff') => { shape(g, 'M-21 -10L-4 -7Q2 -6 4 -2L6 -12Q10 -15 13 -10L16 10Q15 14 8 13L-2 9L-21 6Z', c, { ...O, hi: '#ffffff', e: 1.8 }); line(g, 'M8 11L6 -2', bk(c), 1, 0.6); },
  knife: (g) => { rot(g, -PI / 4, () => { shape(g, 'M-6 -4L18 -5Q23 -3 22 2Q14 6 -6 5Z', '#ffd86a', { ...O, hi: '#fffff0', lo: '#c8820a' }); line(g, 'M-4 3Q12 4 20 1', '#ffffff', 1.2, 0.9); shape(g, 'R-21 -4 15 7 2.4', '#5a2a14', O); for (const x of [-17, -11]) fill(g, `E${x} -0.6 1 1`, '#ffe0a0'); }); },
  sword: (g, c = '#dfe8ff') => sword(g, c, '#ffc83a'),
  bigsword: (g, c = '#f0e8d8') => { rot(g, -PI / 4, () => { shape(g, 'M-9 -5Q8 -13 26 -7Q23 3 14 7Q4 9 -9 5Z', c, { ...O, hi: '#ffffff', lo: bk(c, 0.35), e: 1.6 }); line(g, 'M-7 1Q8 -3 23 -5', '#ffffff', 1.1, 0.8); shape(g, 'M-14 -8Q-10 -10 -7 -7Q-10 0 -7 7Q-10 10 -14 8Q-12 0 -14 -8Z', '#ffffff', { ...O, lo: '#c0b8a8' }); shape(g, 'R-25 -2.2 12 4.4 1.8', '#7a2a2a', O); }); },
  lance: (g, c = '#fff2a0') => rot(g, -PI / 4, () => { fill(g, 'M-24 -4L8 -5L27 0L8 5L-24 4Z', c, 0.35); shape(g, 'M-24 -1.6L8 -2L8 -5L26 0L8 5L8 2L-24 1.6Z', c, { ...O, hi: '#ffffff', lo: c, line: wh(c, 0.5) }); }),
  shuriken: (g) => { petals(g, 4, 'M-1 -5Q8 -5 19 0Q7 1 4 5Z', '#b8c4dc', { ...O, hi: '#ffffff', lo: '#4a5470' }); shape(g, 'E0 0 5 5', '#8a96b4', O); fill(g, 'E0 0 2 2', '#1a2030'); },
  chestnut: (g) => { shape(g, 'M0 -14Q15 -8 14 5Q10 13 0 13Q-10 13 -14 5Q-15 -8 0 -14Z', '#8a4218', { ...O, hi: '#e09a5a', e: 2 }); fill(g, 'M-13 5Q0 1 13 5Q10 12 0 12Q-10 12 -13 5Z', '#e8c890', 0.9); line(g, 'M-6 -7Q-9 -3 -9 1', '#ffffff', 1.4, 0.7); },
  ball: (g) => ballOf(g, '#f03a3a', '#ffb03a'),
  masterball: (g) => { ballOf(g, '#8a3ad8', '#ff7ad0'); shape(g, 'E-10.6 -8.6 3.4 3', '#ff8ad8', T); shape(g, 'E10.6 -8.6 3.4 3', '#ff8ad8', T); shape(g, 'M-4 -13L-4 -6.6L-1.6 -9.6L0 -7L1.6 -9.6L4 -6.6L4 -13L0 -10.6Z', '#ffffff', { lw: 0.4 }); },
  rock: (g, c = '#8a7a6a') => { shape(g, 'M-16 -3L-9 -14L4 -16L15 -8L17 5L8 15L-8 14L-17 7Z', c, { ...O, hi: wh(c, 0.4), lo: bk(c, 0.65), e: 2 }); line(g, 'M-9 -13L-4 -4L-15 0M-4 -4L6 -2L15 -7M6 -2L5 13', bk(c, 0.5), 0.9, 0.7); },
  meteor: (g) => { shape(g, 'M-15 -3L-8 -14L5 -15L15 -7L16 6L7 15L-9 13L-16 6Z', '#6a4a4a', { ...O, hi: '#ffb06a', lo: '#2a1420', e: 2.4 }); for (const [x, y, r] of [[-5, -4, 4], [6, 4, 3.4], [-6, 8, 2.4], [6, -7, 2]]) shape(g, `E${x} ${y} ${r} ${r * 0.8}`, '#4a2a30', T); },
  ladder: (g) => { for (const x of [-7, 7]) shape(g, `R${x - 1.8} -21 3.6 42 1`, '#e0e6f2', { ...O, lo: '#7a86a4' }); for (let i = 0; i < 6; i++) shape(g, `R-6 ${-18 + i * 7} 12 2.6 0.8`, '#ffb03a', T); },
  car: (g) => { shape(g, 'M-20 4Q-19 -2 -12 -3L-6 -10Q0 -12 7 -10L13 -3Q21 -2 21 5L20 9L-20 9Z', '#ffffff', { ...O, hi: '#ffffff', lo: '#c8d2ea', e: 1.6 }); shape(g, 'M-9 -3L-4.6 -8.6L1 -9L1 -3Z', '#4a6a9a', { ...T, hi: '#bfe6ff' }); shape(g, 'M3 -3L3 -9L6.6 -8.4L10.6 -3Z', '#4a6a9a', { ...T, hi: '#bfe6ff' }); line(g, 'M-18 3L19 3', '#c0cadf', 0.7); shape(g, 'E19 2 2 1.6', '#fff6b0', T); fill(g, 'R-20.6 2 2 3 0.4', '#ff3a3a'); for (const x of [-11, 12]) { shape(g, `E${x} 9 5 5`, '#20202c', O); shape(g, `E${x} 9 2.6 2.6`, '#d0d8e8', T); } },
  cannon: (g) => { shape(g, 'M-20 4L-4 4L-2 -4L20 -10L22 0L4 10L4 16L-20 16Z', '#ff7a1a', { ...O, hi: '#ffd08a' }); shape(g, 'M17 -12L22 -13L24 2L19 3Z', '#d8e0f0', O); fill(g, 'R-19 8 22 3 0', '#fff6a0'); shape(g, 'E-13 17 4.6 4.6', '#20202c', O); shape(g, 'E0 17 4.6 4.6', '#20202c', O); },
  nozzle: (g) => { shape(g, 'M-20 -5Q-10 -9 -4 -6L-4 7Q-12 6 -20 12Z', '#e0402a', O); shape(g, 'M-5 -8L8 -6L20 -10L22 10L8 7L-5 9Z', '#ffd86a', { ...O, hi: '#fffbe0', lo: '#b0700a' }); shape(g, 'R16 -11.5 6 23 1.6', '#e0e6f2', O); line(g, 'M0 -8Q-2 -15 4 -16', '#3a3a4a', 2.4); },
  pan: (g) => { shape(g, 'M10 6L22 -1L23 2L12 10Z', '#3a2a24', O); shape(g, 'M-17 3Q-16 15 -2 15Q12 15 13 3Z', '#4a4a5a', { ...O, hi: '#9a9ab0' }); shape(g, 'E-2 3 15 4.4', '#2a2a36', { ...O, hi: '#7a7a90' }); shape(g, 'E-2 2 9 2.6', '#c0602a', T); },
  moon: (g, c = '#ffe88a') => { shape(g, 'E0 0 18 18', c, { ...O, hi: '#ffffff', e: 2, line: mixHex(c, '#8a6a20', 0.5) }); for (const [x, y, r] of [[-6, -5, 4], [6, 3, 5], [-4, 8, 3], [7, -9, 2.4]]) fill(g, `E${x} ${y} ${r} ${r * 0.85}`, bk(c, 0.18), 0.6); },
  crescent: (g, c = '#ffe88a') => shape(g, 'M4 -19Q-16 -14 -15 3Q-13 19 6 19Q-6 13 -6 0Q-6 -12 4 -19Z', c, { ...O, hi: '#ffffff', e: 1.8 }),
  orb: (g, c = '#6ac8ff') => { fill(g, 'E0 0 20 20', c, 0.25); shape(g, 'E0 0 15 15', c, { hi: '#ffffff', lo: bk(c, 0.2), lw: 0.8, line: wh(c, 0.5), e: 2.4 }); fill(g, 'E-4 -5 6 4.4', '#ffffff', 0.7); },
  tama: (g, c = '#ffd23a') => { shape(g, 'E0 0 14 14', c, { ...O, hi: '#ffffff', e: 2.2 }); g.save(); g.globalAlpha = 0.6; g.beginPath(); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU * 1.5, r = 2 + i * 0.22; g.lineTo(cos(a) * r, sin(a) * r); } g.strokeStyle = '#ffffff'; g.lineWidth = 1.6; g.stroke(); g.restore(); fill(g, 'E-5 -6 3.6 2.4', '#ffffff', 0.85); },
  limiter: (g) => { line(g, 'M0 20L0 4', '#ffd0e0', 2); shape(g, 'E0 -2 9 9', '#ff5a9a', { ...O, hi: '#ffffff', e: 2 }); fill(g, 'E-3 -5 2.6 2', '#ffffff', 0.8); shape(g, 'R-3 6 6 5 1', '#c8d0e0', T); },
  staff: (g) => { rot(g, 0.25, () => { shape(g, 'R-1.6 -8 3.2 29 1.4', '#c0402a', O); line(g, 'E0 -13 7 7', '#8a5a08', 3.6); line(g, 'E0 -13 7 7', '#ffd86a', 2.2); shape(g, 'E0 -13 4 4', '#ff4a4a', { ...O, hi: '#ffffff' }); }); },
  chair: (g) => { shape(g, 'M-17 -10Q-17 -16 -10 -16L10 -16Q17 -16 17 -10L17 4L-17 4Z', '#8a1a2a', { ...O, hi: '#e06a6a' }); for (const [x, y] of [[-8, -9], [0, -9], [8, -9], [-4, -3], [4, -3]]) fill(g, `E${x} ${y} 0.9 0.9`, '#ffd86a'); shape(g, 'M-20 -3Q-14 -5 -13 2L13 2Q14 -5 20 -3L19 14L-19 14Z', '#a82a3a', { ...O, hi: '#ff8a8a' }); for (const x of [-15, 13]) shape(g, `R${x} 14 3 5 0.6`, '#ffd86a', T); },
  bell: (g) => { shape(g, 'E0 14 18 4', '#5a3a1a', O); shape(g, 'M-15 12Q-14 -8 0 -8Q14 -8 15 12Z', '#ffd23a', { ...O, hi: '#fffbd0', lo: '#b8660a', e: 2 }); shape(g, 'R-1.6 -13 3.2 5 1', '#c8d0e0', T); shape(g, 'E0 -14 4 2', '#ffe88a', T); line(g, 'M-15 -10L-19 -14M15 -10L19 -14', '#ffd23a', 1.8); },
  flask: (g) => PROPS.potion(g, '#5ad8ff'),
  flower0: (g) => { petals(g, 14, 'M5 -2.6Q12 -4 18 0Q12 4 5 2.6Z', (i) => (i % 2 ? '#ffd83a' : '#ffb01a')); shape(g, 'E0 0 7 7', '#7a4218', { ...T, hi: '#c88a4a' }); },
  flower1: (g, c = '#ff7ac0') => { petals(g, 5, 'M0 -4Q8 -10 17 -3Q15 0 17 3Q8 10 0 4Z', c, T, -PI / 2); shape(g, 'E0 0 4.4 4.4', '#fff2a0', T); },
  flower2: (g, c = '#5a9aff') => { petals(g, 6, 'M0 -3.4Q9 -8 17 0Q9 8 0 3.4Z', c); shape(g, 'E0 0 4 4', '#ffffff', { ...T, lo: '#ffe08a' }); },
  flower3: (g) => { petals(g, 8, 'M2 -3Q10 -6 18 0Q10 6 2 3Z', (i) => (i % 2 ? '#ffffff' : '#e8f4ff')); shape(g, 'E0 0 5 5', '#ffd86a', T); },
};
// 絵の わくの 大きさ（ふつうは 50 ＝ まん中から 25 まで。それより 大きく 描いた 小物は、ここに 書くと はしが 切れない。大きさの 決め方は 同じ）
export const BOX = {};
// 小物の 絵（big … 大きく 出す）
export function prop(name, c, big = false) {
  const fn = PROPS[name];
  if (!fn) throw new Error(`k1 prop ${name}`);
  const w = BOX[name] || 50;
  return spr(`k1|${name}|${c || ''}|${big ? 1 : 0}`, w, w, (g) => fn(g, c || undefined), big ? 6 : 2.6);
}
// 小物を はる。size … だいたいの 大きさ（たて よこ）。o は put と おなじ
export function P(x, name, cx, cy, size, o = {}) {
  if (!(size > 0.4) || (o.a ?? 1) < 0.01) return;
  put(x, prop(name, o.c, size > 26), cx, cy, { ...o, s: size / 42 });
}
