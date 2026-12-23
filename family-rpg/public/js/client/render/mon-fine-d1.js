// 第139回 D1: けもの・鳥・虫・カニ・竜。まえの 絵の 色・形・持ち物を そのまま 細かく した もの
//   ここ … よこむきの けもの、-beast.js・-beast2.js … けもの、-front.js … もぐら・うさぎ・鳥、-shell.js … カニ・サソリ・虫、-wing.js … コウモリ・ワイバーン・竜、どうぐ … -kit.js
import { M6, shape, curve, lock, eye, ink, ouch, mix } from './mon-fine-kit.js';
import { softWhite } from './mon-fine-rig.js';
import { side, furs, sprinkle, moss } from './mon-fine-d1-kit.js';
import { D1_BEAST } from './mon-fine-d1-beast.js';
import { D1_BEAST2 } from './mon-fine-d1-beast2.js';
import { D1_FRONT } from './mon-fine-d1-front.js';
import { D1_SHELL } from './mon-fine-d1-shell.js';
import { D1_WING } from './mon-fine-d1-wing.js';

const HOOF = M6(['#140c10', '#241820', '#382830', '#524048', '#7c6870', '#c0b0b8'], '#0a0608');
// ───── こけむしツノジカ: 千年前の 森の 大ジカ。こけの たれた ツノ、せなかの こけの ふとん。しずかな 目
const DE = M6(['#4a2a1c', '#6c4028', '#8e5c3a', '#b07c52', '#d2a47a', '#f0d4b0'], '#2c1812'), DEF = M6(['#38201a', '#50301f', '#6a442c', '#86603e', '#a68058', '#ccac84'], '#24140e'), DEB = M6(['#8a5c3a', '#b07e54', '#d0a478', '#e6c69c', '#f6e2c4', '#fffaf0'], '#54341f'), ANT = M6(['#6c5642', '#98805e', '#c6b088', '#e2d2ac', '#f6ecd0', '#ffffff'], '#40302a');
const antler = (cv, T, d, m, k) => {
  // みき → えだ（ねもとの 太さ が だんだん ほそく）
  const seg = (a, b, c, r, t = 0.3) => lock(cv, T(a), T(b), T(c), r, m, { ol: 'line', root: false, tip: t, cast: false });
  const x = (v) => v * d + k;
  seg([x(6), -19], [x(-2), -22], [x(-4), -31], 1.9);
  seg([x(12), -25], [x(4), -28], [x(4), -37], 1.7);
  seg([x(12.4), -25], [x(18), -26], [x(19), -35], 1.7);
  cv.part({ ol: 'line' }); const P = curve(T.all([[x(0), -8], [x(3), -14], [x(9), -20], [x(12.4), -27], [x(11), -36]]), 6), n = P.length - 1; cv.stroke(P, P.map((_, i) => 3 - (i / n) * 2), m);
  for (const i of [3, 7, 11]) cv.crease([[P[i][0] - 2, P[i][1] - 1], [P[i][0] + 1.6, P[i][1] + 1.4]], 0.3, -0.3, { parts: [cv.cur] });
  moss(cv, T, [[x(12.4) - 7, -24.6], [x(12.4) - 2, -26.4], [x(12.4) + 5, -25]], { dep: 6, bumps: 3, seed: 3 + d });
  moss(cv, T, [[x(5) - 4, -17.6], [x(5), -19], [x(5) + 4, -17]], { dep: 4, bumps: 2, seed: 9 });
};
const deer = side({
  c: [4, -55], leg: 'hoof', hoofM: HOOF, m: DE, far: DEF, sink: 23,
  body: [[-29, -60], [-26, -45], [-14, -38], [4, -37], [20, -40], [32, -43], [39, -52], [38, -64], [28, -70.6], [10, -68], [-6, -69], [-18, -73], [-27, -69]],
  belly: [[[-24, -46], [-12, -47], [4, -48.6], [18, -47.4], [26, -43], [20, -34], [-20, -34]], DEB],
  bulge: [[27, -56, 12, 14.6, 0.1], [-19, -56, 10, 14, 0.15]],
  legs: [{ h: [-14, -46], f: -12, F: true, r: [8, 3.6, 2.7] }, { h: [30, -48], f: 35, r: [9, 3.9, 2.8] }, { h: [-20, -46], f: -24, F: true, near: true, r: [8.4, 3.8, 2.8] }, { h: [27, -49], f: 23, near: true, r: [10, 4.1, 2.9] }],
  legX(cv, l) { for (const k of [0.5, 0.8]) cv.crease([[mix(l.kn[0], l.ank[0], k) - 1, mix(l.kn[1], l.ank[1], k)], [mix(l.kn[0], l.ank[0], k + 0.12), mix(l.kn[1], l.ank[1], k + 0.14)]], 0.34, -0.2, { parts: [l.id] }); },
  tail(cv, B, S) { const p = B([39, -63]), w = S.sway * 0.12; for (const [a, L, r] of [[0.5, 9, 4], [-0.7, 9, 4], [-0.1, 10.6, 5]]) lock(cv, p, [p[0] + Math.cos(a + w) * L * 0.6, p[1] + Math.sin(a + w) * L * 0.6 - 1.4], [p[0] + Math.cos(a + w) * L, p[1] + Math.sin(a + w) * L + 0.6], r, softWhite, { ol: 'line', root: false, tip: 0.34 }); },
  skin(cv, B, S, all) {
    furs(cv, all, B, sprinkle(-22, -62, 34, -48, 8, 6, 4), { a: 0.35, l: 3, d: -0.18 });
    for (const [x, y] of [[4, -58], [12, -61], [19, -58], [11, -54], [26, -62], [31, -57], [23, -52]]) { const p = B([x, y]); cv.part({ ol: 'none', clip: all, cast: false }); cv.ell(p[0], p[1], 1.5, 1.2, DEB, { n: [-0.2, -0.4] }); }
    moss(cv, B, [[-20, -72], [-10, -71], [2, -70], [14, -70], [26, -71.6], [34, -67]], { dep: 7.4, bumps: 6, flowers: [[-7, -71.4, 1.1], [9, -71, 0.9], [22, -71.6, 1.15]] });
    const p = B([-0.6, -73]); for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0], p[1]], [p[0] + d * 2.4, p[1] - 4.4], [p[0] + d * 6, p[1] - 4.6], [p[0] + d * 3.8, p[1] - 0.8]], 3), M6(['#3a7a28', '#58a038', '#80c850', '#aee678', '#d6fca8', '#ffffff'], '#1e4a1c'), { n: 'sphere' }); }
  },
  neck: { from: [-18, -58], mid: [-28, -69], to: [4, 4], r: [13, 8.6, 7], over(cv, B, S, T, id) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([B([-35, -56]), B([-27, -56]), B([-31, -67]), T([1, 8]), T([-6, 8]), B([-38, -66])], 3), DEB, { n: 'sphere' }); furs(cv, [id, cv.cur], B, [[-27, -61], [-24, -66], [-28, -70], [-23, -57], [-31, -64], [-30, -58]], { a: 1.9, l: 3.4 }); } },
  head: {
    x: -36, y: -84, s: 1.02,
    pre(cv, T) { antler(cv, T, -0.8, M6(['#5a4636', '#80694c', '#a8926c', '#c6b48c', '#deceac', '#f8f0d8'], '#38281f'), 1); },
    paint(cv, T, S) {
      const ear = (dx, m, e, near) => { const q = S.hurt * 5 + S.down * 4; cv.part({ ol: 'line' }); cv.poly(shape(T.all([[5 + dx, -5], [9 + dx, -11 + q * 0.4], [17 + dx + e, -15 + q], [15.6 + dx + e, -8 + q], [9.4 + dx, -2.4]]), 3), m, { n: 'sphere' }); if (near) { cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.poly(shape(T.all([[7.4 + dx, -5.4], [10 + dx, -9.4 + q * 0.4], [15 + dx + e, -13 + q], [13 + dx + e, -8 + q], [9 + dx, -4]]), 3), M6(['#8a5a52', '#b07c70', '#d6a698', '#f0ccc0', '#fce6de', '#ffffff']), { n: [0.2, 0.1] }); } };
      ear(-4, DEF, S.ear2 * 1.4, false);
      if (S.open > 0.3) { cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-17, 11], [-8, 8], [-4, 9], [-8, 13 + S.open * 2], [-15, 14.4 + S.open * 2]]), 3), DEB, { n: 'sphere' }); }
      const id = cv.part({ ol: 'line' }), c = T([0, 0]);
      cv.poly(shape(T.all([[-1.4, -8.6], [4.6, -9.4], [9.8, -6.2], [11.4, 0.4], [8.8, 6.6], [3, 9.2], [-3.4, 8.8], [-9, 10.4], [-14.4, 12.6], [-18.8, 11.8], [-20.6, 7.8], [-18.6, 3], [-12, -0.8], [-6.6, -5]]), 4), DE, { n: 'sphere', sph: [c[0], c[1], 18, 13] });
      cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(T.all([[-21, 9], [-15, 7.6], [-7, 6.4], [1, 6.6], [6, 9], [0, 12], [-20, 14]]), 3), DEB, { n: 'sphere' });
      cv.crease(T.all([[-3, -7], [-8, -2.6], [-14, 1.8]]), 0.6, 0.18, { parts: [id] });
      furs(cv, [id], T, [[4, 2], [7, -1], [5, 5.6], [1.4, 5], [8, 3], [3, -6]], { a: 2.6, l: 2.6 });
      cv.part({ ol: 'line', cast: false }); { const p = T([-19, 6.6]); cv.ell(p[0], p[1], 2.8, 2.3, M6(['#0e0a0e', '#1c141a', '#2e242c', '#4a3c46', '#887884', '#e4d8e0']), { rot: 0.4 }); }
      ink(cv, T.all(curve([[-18.6, 9.6], [-14, 10], [-8.6, 8.6]], 4)), '#4a2a20', 2);
      const p = T([-2, -0.6]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, 1); else { eye(cv, p[0], p[1], 6, 7, { side: 1, iris: ['#2c1a10', '#6a3c1c', '#c88a4a'], lid: 0.2 + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.2 : 0.06, pr: 0.6, ir: 0.92, lash: true, shut: S.shut, look: [-0.3, 0] }); }
      cv.crease(T.all(curve([[-6.4, -3.6], [-2, -5.8], [3, -4.4]], 4)), 0.5, 0.3, { parts: [id] });
      antler(cv, T, 1, ANT, 1);
      ear(1.6, DE, S.ear * 1.4, true);
    },
  },
});
const leafFx = (g, S) => { for (const [x, y, p] of [[-30, -100, 0], [10, -84, 0.4], [34, -76, 0.7]]) { const k = (S.t + p) % 1; g.star(x + k * 5, y + k * 12, 1.7 * Math.sin(k * Math.PI) + 0.2, '#d8f8a0'); } };

export const D1 = {
  moss_deer: { size: [64, 60], u: 2, pad: [2, 7], kind: 'dash', paint: deer, over: leafFx },
  ...D1_BEAST, ...D1_BEAST2, ...D1_FRONT, ...D1_SHELL, ...D1_WING,
};
