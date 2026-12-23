// 第139回 D1 ボス: 影の城の 3人の まぼろし（ストルム・イグニア・モルガナ）。もとの ボスの こまかい 絵を、まぼろしの 色に そめて
//   下ほど すきとおらせ、うしろに 影の もや（前の 絵 ch5-phantom-art.js と おなじ きまり）
import { hex, toHex } from './hero-raster.js';
import { thicken, tintPixels } from './mon-fine-kit.js';
import { D2C } from './mon-fine-d2c.js';
import { IGNIA, MORGANA } from './mon-fine-d1boss-witch.js';
import { boss } from './mon-fine-d1boss-kit.js';

const FADE = [[0, 0.995], [0.62, 0.92], [0.86, 0.55], [1, 0.3]];
const fadeAt = (v) => { if (v <= 0) return FADE[0][1]; for (let i = 1; i < FADE.length; i++) if (v <= FADE[i][0]) { const [a, p] = FADE[i - 1], [b, q] = FADE[i]; return p + ((q - p) * (v - a)) / (b - a); } return FADE[3][1]; };
// h … 前の 絵の 高さ（ドット）、pt … 上の よはく。e … もとの 絵（paint・over・u は おなじ）
function phantom(e, h, tint, mistCol) {
  const all = h + 2 + (e.pad?.[1] || 0), memo = new Map();
  const tc = (c) => { let v = memo.get(c); if (!v) { const n = hex(c), d = new Uint8ClampedArray([(n >> 16) & 255, (n >> 8) & 255, n & 255, 255]); tintPixels(d, tint); v = toHex((d[0] << 16) | (d[1] << 8) | d[2]); memo.set(c, v); } return v; };
  const paint = (cv, S) => {
    e.paint(cv, S);
    cv.finish = (o) => {
      const im = thicken(Object.getPrototypeOf(cv).finish.call(cv, o)), { w, h: H, rgba } = im, y0 = H * (1 - (h + 2) / all);
      tintPixels(rgba, tint);
      for (let y = 0; y < H; y++) { const a = fadeAt((y - y0) / (H - y0)); for (let i = (y * w) * 4 + 3, x = 0; x < w; x++, i += 4) rgba[i] = Math.min(254, rgba[i] * a); }
      return im;
    };
  };
  // 光の 層も おなじ 色・おなじ すけかた（y は マス。h * u が 上の はし）
  const wrap = (g) => { const f = (y) => fadeAt(1 + y / (h * e.u)); return { ell: (x, y, a, b, c, k = 0.5, s) => g.ell(x, y, a, b, tc(c), k * f(y), s), star: (x, y, r, c, k = 0.95, q = '#ffffff') => g.star(x, y, r, tc(c), k * f(y), q), line: (p, c, k = 0.8, t) => g.line(p, tc(c), k * f(p[0][1]), t), bolt: (p, c = '#ffe95a', k = 1) => g.bolt(p, tc(c), k * f(p[0][1])) }; };
  const over = e.over && ((g, S) => e.over(wrap(g), S));
  // 影の もや: ゆっくり 左右に ゆれて、立ちのぼる
  const under = (g, S) => {
    const u = e.u, w = e.size[0], X = (x) => (x - 0.5) * w * u, Y = (y) => (y - 1) * h * u, sw = Math.sin(S.t * 6.283) * 0.03 - S.hit * 0.03, [m0, m1, m2] = mistCol.map(tc), dn = S.down * 0.12;
    for (const [x, y, rx, ry, c, a] of [[0.2, 0.72, 0.21, 0.23, m0, 0.62], [0.8, 0.69, 0.21, 0.25, m0, 0.62], [0.5, 0.84, 0.44, 0.15, m0, 0.66], [0.27 + sw, 0.5, 0.15, 0.24, m1, 0.46], [0.73 - sw, 0.48, 0.15, 0.24, m1, 0.46], [0.5 - sw, 0.36, 0.22, 0.2, m1, 0.34]]) for (const k of c === m0 ? [1.04, 0.8] : [1]) g.ell(X(x), Y(y + dn), rx * w * u * k, ry * h * u * k, c, a * 0.6, true);
    for (let i = 0; i < 7; i++) { const k = (S.t + i / 7) % 1, x = 0.12 + ((i * 0.37) % 1) * 0.78; g.ell(X(x + Math.sin(k * 6.283 + i) * 0.025), Y(0.92 - k * 0.6), (0.035 + k * 0.025) * w * u, (0.03 + k * 0.022) * h * u, m2, 0.5 * Math.sin(k * Math.PI), true); }
  };
  return { ...e, paint, over, under };
}
const MIST = ['#2a2440', '#4a4270', '#7a70b0'];
const witch = (size, u, pad, o) => boss(size, u, 'cast', pad, o.paint, o.fx, o.un);
export const PHANTOMS = {
  phantom_storm: phantom(D2C.storm_general, 96, { hueTo: 186, sat: 0.8, light: 1.04 }, MIST),
  phantom_ignia: phantom(witch([88, 104], 1.28, [8, 18], IGNIA), 104, { hueTo: 288, sat: 0.95, light: 1.02 }, MIST),
  phantom_morgana: phantom(witch([72, 96], 1.36, [6, 8], MORGANA), 96, { hueTo: 236, sat: 0.75, light: 0.98 }, MIST),
};
