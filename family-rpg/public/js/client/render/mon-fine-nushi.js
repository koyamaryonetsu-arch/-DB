// 第139回 幻の主 その1: 銀河ぷるりん・月食いの大狼・島ガメ・千年桜の主・鏡の魔王（ざひょうは 1ドット = 2マス）
import { M6, tone, shape, at, curve, mirror, ink, dot, arc, ouch, blush, mix } from './mon-fine-kit.js';
import { blob, SKINS } from './mon-fine-pururin.js';
import { gold, soft, star, twinkle } from './mon-fine-d3.js';
import { long } from './mon-fine-evo3.js';
import { nushi, cosmos, sheen } from './mon-fine-nushi-kit.js';

// ───── 銀河ぷるりん: いつもの 顔の ぷるりん。すきとおった 紺の 体の 中で 銀河が ゆっくり 回り、星の わが 体を めぐる
const SPACE = { ...SKINS.moon, m: soft(['#120a4a', '#1c1262', '#2a1c80', '#3c2ca0', '#6a5ad0', '#cfd0ff'], '#0a0530', [-0.62, -0.28, 0.1, 0.6, 0.94]), line: '#0a0530', lid: '#2a1c80', deep: '#160c58', glow: '#7a5aff', rim: '#c8d0ff', eye: '#160c4a', iris: ['#3a22a8', '#6a6aff', '#8af0ff'], cheek: '#ff7ad0', clear: 0.9 };
const PLANETS = [[M6(['#8a3420', '#b85030', '#e87848', '#ff9c6a', '#ffc8a0', '#fff0e0'], '#4a1810'), 5.4], [M6(['#1a5a7a', '#2a80a0', '#44acc8', '#70d4e4', '#b0f0f4', '#f0ffff'], '#0e3044'), 4], [M6(['#8a6a1c', '#b8902c', '#e4bc48', '#ffdc78', '#fff0b4', '#ffffff'], '#4c380e'), 3.4]];
function ringHalf(cv, S, c, back) { // 星の わ: 光の つぶが ながれる
  const rx = 58, ry = 12.4, tl = -0.13, cs = Math.cos(tl), sn = Math.sin(tl), F = (a, k = 1) => { const u = Math.cos(a) * rx * k, v = Math.sin(a) * ry * k; return [c[0] + u * cs - v * sn, c[1] + u * sn + v * cs]; }, a0 = back ? Math.PI : 0;
  for (const [k, r, m] of [[1, 1.5, M6(['#7a5ad8', '#9a7af0', '#bca0ff', '#dcc8ff', '#f4ecff', '#ffffff'], '#1c1060')], [0.91, 0.8, M6(['#3a8ac8', '#5ab0e8', '#80d4ff', '#b0ecff', '#e0faff', '#ffffff'], '#1c1060')]]) { cv.part({ ol: 'line', cast: false }); long(cv, Array.from({ length: 25 }, (_, i) => F(a0 + i / 24 * Math.PI, k)), r, m, { bias: back ? -0.2 : 0.14 }); }
  for (let i = 0; i < 12; i++) { const a = (i / 12 + S.t / 12) * 6.2832, up = Math.sin(a) < 0; if (up !== back) continue; const p = F(a, 0.955); star(cv, p, (i % 3 ? 1.9 : 3) * (back ? 0.8 : 1), M6(['#ffd87a', '#ffe8a0', '#fff4c8', '#ffffff', '#ffffff', '#ffffff'], '#5a4aa8'), { q: 0.36, flat: true, ol: i % 3 ? 'none' : 'soft' }); }
  for (const [i, a] of [[0, 2.62], [1, 0.42], [2, 5.1]]) { const [m, r] = PLANETS[i]; if ((Math.sin(a) < 0) !== back) continue; const p = F(a, 0.96), y = p[1] - 1.4 - Math.sin((S.t + i / 3) * 6.283) * 1.2; cv.part({ ol: 'line', cast: true }); cv.ell(p[0], y, r, r, m); for (const e of [-0.3, 0.3]) cv.crease([[p[0] - r, y + e * r], [p[0] + r, y + e * r + 0.8]], 0.5, e < 0 ? 0.2 : -0.24, { parts: [cv.cur] }); if (!i) { cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(p[0], y, r * 1.8, r * 0.5, 20, 160, 8), 0.7, gold); } }
}
function ginga(cv, S) {
  const lift = -9 - S.breath * 2 + S.wind * 4 - S.hit * 5 + S.hurt * 1.4 + S.down * 7, x = S.hurt * 4 + S.wind * 2.4 - S.hit * 6, s = 1.84, c = [x, lift - 17 - S.down * 1.4];
  ringHalf(cv, S, c, true);
  // とがりの 金の わ（うしろ半分 → 体 → まえ半分）
  const yy = 1 + 0.035 * S.breath - 0.16 * S.wind + 0.1 * S.hit - 0.12 * S.hurt - 0.5 * S.down, tp = [x + (8.4 + S.sway * 2.4 - S.lean * 3) * s, lift - 46.4 * yy * s], hc = [tp[0] - 6.4, tp[1] + 1], halo = (bk) => { cv.part({ ol: 'line', cast: !bk }); cv.stroke(arc(hc[0], hc[1], 12.4, 3.8, bk ? 186 : 0, bk ? 354 : 180, 10).map(([a, b]) => [a, b - (a - hc[0]) * 0.12]), 1.25, gold); }; halo(true);
  cv.glaze = () => {}; const B = blob(cv, S, { C: SPACE, s, x, y: lift, noFace: true, bub: false }), k = 1 - S.down * 0.45 - S.wind * 0.12, id = B.id; delete cv.glaze;
  // 体の 中: 星空と、ひたいを まん中に 回る 銀河
  cosmos(cv, id, { base: ['#0a0530', '#120a48', '#1a1062', '#261a80', '#3828a4', '#5a48c4', '#8c80ec'], neb: ['#8a2ab8', '#1c5ad0', 0.5], t: S.t, gal: { c: B.P(1, -30.6), R: 60, q: 0.66 * k, tilt: -0.24, rot: S.t * 2.0944 + S.wind * 0.6 - S.hit * 0.7, gain: 1.02 + S.raise * 0.3 } });
  // つや・ふちの 光
  const g = (u, v, a, b, col, al, r) => sheen(cv, id, B.P(u, v), a * s, b * s, col, al, r); g(-15, -31.4, 5.4, 2.4, '#ffffff', 0.4, -0.6); g(-15.2, -31.6, 4.2, 1.6, '#ffffff', 0.85, -0.6); g(-20.6, -24.4, 1.4, 2.2, '#ffffff', 0.8, 0.3); for (let i = 0; i < 9; i++) { const a = 0.1 + i * 0.18; g(Math.cos(a) * 24.4, -20.6 + Math.sin(a) * 18, 3, 0.8, '#a8b8ff', 0.5, a + 1.57); }
  // とがりの 先の 星（わ つき）
  halo(false); star(cv, tp, 4.4 + S.breath * 0.4, gold, { ol: 'line', q: 0.52 });
  // 顔（ぷるりんと おなじ。ひとみの 中にも 星）
  for (const d of [-1, 1]) {
    const b = B.P(d * 15.6, -14.4); blush(cv, b[0], b[1], 4 * s, 2.2 * s, SPACE.cheek, 0.62); const e = B.P(d * 7.8, -21.8), ew = 5 * s, eh = 6.3 * s;
    if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, e[0], e[1], 3.4 * s, d, '#ffffff', 6); continue; } if (S.shut) { cv.part({ ol: 'none', cast: false }); for (const [z, col] of [[7, '#0a0530'], [4, '#e8e4ff']]) ink(cv, curve([[e[0] - ew * 0.86, e[1]], [e[0], e[1] + 2.3 * s], [e[0] + ew * 0.86, e[1]]], 8), col, z); continue; }
    cv.part({ ol: 'none', cast: false }); cv.free = true; dot(cv, e[0], e[1], ew + 1, eh + 1, SPACE.line); dot(cv, e[0], e[1], ew, eh, '#ffffff'); const q = [e[0] - d * ew * 0.1, e[1] + 0.4], iw = ew * 0.84, ih = eh * 0.9; dot(cv, q[0], q[1], iw, ih, SPACE.eye); dot(cv, q[0], q[1] + ih * 0.36, iw * 0.84, ih * 0.58, '#2c1a90'); dot(cv, q[0], q[1] + ih * 0.5, iw * 0.7, ih * 0.44, '#4a42d8'); dot(cv, q[0], q[1] + ih * 0.62, iw * 0.54, ih * 0.3, '#6a8aff'); dot(cv, q[0], q[1] + ih * 0.74, iw * 0.36, ih * 0.16, '#a0f4ff'); dot(cv, q[0], q[1] - ih * 0.04, iw * 0.4, ih * 0.38, SPACE.eye); dot(cv, q[0] - iw * 0.3, q[1] - ih * 0.42, iw * 0.38, ih * 0.29, '#ffffff'); dot(cv, q[0] + iw * 0.42, q[1] + ih * 0.26, iw * 0.18, ih * 0.14, '#ffffff'); dot(cv, q[0] + iw * 0.14, q[1] + ih * 0.52, 0.7, 0.7, '#ffffff'); dot(cv, q[0] - iw * 0.4, q[1] + ih * 0.44, 0.5, 0.5, '#ffe0a0'); cv.free = false;
    if (S.wind || S.hit) { cv.part({ ol: 'none', cast: false }); cv.stroke(curve([[e[0] - d * ew * 0.9, e[1] - eh * 1.06], [e[0] + d * ew * 0.1, e[1] - eh * 1.24], [e[0] + d * ew, e[1] - eh * 1.42]], 4), [1.7, 1.7, 1.6, 1.5, 1.4, 1.2, 1, 0.8, 0.6], M6(['#c8c0ff', '#d8d0ff', '#e8e4ff', '#ffffff', '#ffffff', '#ffffff'])); }
  }
  { const m = B.P(0, -13.4), o = S.open, w = (3.9 + o * 1.1) * s, h = (4.3 + o * 2.6 - S.down * 1.6) * s, i = cv.part({ ol: 'line', cast: false, lc: '#0a0530' }); cv.poly(shape([[m[0] - w, m[1] - 0.7 * s], [m[0] - w * 0.4, m[1] + 0.4], [m[0] + w * 0.4, m[1] + 0.4], [m[0] + w, m[1] - 0.7 * s], [m[0] + w * 0.78, m[1] + h * 0.6], [m[0], m[1] + h], [m[0] - w * 0.78, m[1] + h * 0.6]], 5), M6(['#3a0c3a', '#54144e', '#701e62', '#8c2e78', '#a84490', '#c860ac'], '#0a0530'), { n: [0, 0] }); cv.part({ ol: 'none', clip: i, cast: false }); cv.ell(m[0] + 0.3, m[1] + h * 0.98, w * 0.7, h * 0.46, M6(['#c8386a', '#e8587e', '#ff7a98', '#ff9cb0', '#ffc8d0', '#ffffff'])); cv.glaze(m[0] - 1, m[1] + h * 0.8, 1.8, 0.8, '#ffffff', 0.7); }
  ringHalf(cv, S, c, false);
}
const ginUnder = (g) => { g.ell(0, 0.3, 40, 2.8, '#0c0830', 0.4, true); };
const ginFx = (g, S) => {
  twinkle([[-52, -86, 4, 0, '#ffffff'], [54, -80, 3.4, 0.5, '#a8e8ff'], [-58, -56, 2.6, 0.3, '#ffc8f0'], [58, -52, 2.8, 0.75, '#ffffff'], [36, -106, 2.8, 0.2, '#ffe9a8'], [-30, -104, 2.6, 0.65, '#c8b8ff']])(g, S);
  { const q = (S.t + 0.1) % 1; if (q < 0.5 || S.hit) { const u = S.hit ? 0.4 : q * 2, x = -56 + u * 44, y = -104 + u * 14; for (let i = 0; i < 14; i++) g.ell(x - i * 1.5, y - i * 0.5, 1.7 - i * 0.1, 1.2 - i * 0.07, i < 3 ? '#ffffff' : '#a8d8ff', (1 - i / 14) * Math.sin(u * 3.14)); } }
  if (S.hit) for (let i = 0; i < 10; i++) { const a = -2.7 + i * 0.13, L = 34 + (i % 4) * 9, x = -34 - Math.cos(i) * 6, y = -44 + (i - 5) * 6; for (let k = 0; k < 8; k++) g.ell(x - k * -1.6 * 1 - L * 0.4, y - k * 0.4, 1.9 - k * 0.2, 1.3 - k * 0.12, k < 2 ? '#ffffff' : ['#ffc8f0', '#a8e8ff', '#ffe9a8'][i % 3], 0.9 - k * 0.1); g.star(x - L * 0.4, y, 3, ['#ffc8f0', '#a8e8ff', '#ffe9a8'][i % 3]); void a; }
  if (S.raise > 0.5) for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.star(Math.cos(a) * 60, -44 + Math.sin(a) * 46, 3 * S.raise, i % 2 ? '#c8b8ff' : '#a8f0ff'); }
};

export const NUSHI1 = {
  nushi_ginga: nushi([75, 70], 0.68, { z: 1.25, pad: [7, 7], kind: 'cast', rim: ['#9aa8ff', 0.5, 0.26], paint: ginga, under: ginUnder, over: ginFx }),
};
void [tone, mirror, mix];
