// こまかい 絵（res 8・128×168）の キャンバスと 色・線の どうぐ。部品は hero-fine-*.js
//   ひかりは ひだりうえ から。あかるい所 → まんなか → かげ → 照り返し（みぎしたの ふち）を どの 部品も そろえる
//   今の 部品（hero-outfit.js など）も この キャンバスに かくと、色の だんかいの あいだに 中間の 色が はいる
import { mat, matInfo, mixC, mixI, ramp, toHex, hex, OUTLINE } from './hero-raster.js';
import { MotionCanvas } from './hero-motion.js';

export const FINE_RES = 8;
const LX = -0.48, LY = -0.62, LZ = 0.62;
const HX = -0.267, HY = -0.344, HZ = 0.9;
const LINE_DARK = '#140c26';

// ───────────── いろ（6〜7 だんかい） ─────────────
export const T6 = [-0.42, -0.08, 0.3, 0.68, 0.93];
export const T_METAL = [-0.36, -0.02, 0.34, 0.66, 0.9];
const T_HAIR = [-0.58, -0.2, 0.12, 0.44, 0.76, 1.04];
const FINE = new Set(); // こまかい 色で つくった ざいしつ（中間の 色を たさない）
export function fineMat(def) {
  const id = mat(def);
  FINE.add(id);
  return id;
}
const memo = new Map();
const once = (key, make) => {
  let v = memo.get(key);
  if (v === undefined) { v = make(); memo.set(key, v); }
  return v;
};
const ln = (c) => mixC(c, LINE_DARK, 0.5);
const R_ = {
  leather: ['#2c1913', '#4a2c1c', '#6a4329', '#895b37', '#ad7c4e', '#d6aa72'],
  tan: ['#4a2c1a', '#744a2a', '#9a6a3e', '#b98850', '#d6a86a', '#f0cf98'],
  pants: ['#1b1626', '#2e263c', '#433852', '#5a4d6c', '#786a8e', '#9a8cae'],
  cream: ['#7c6a62', '#b8a48c', '#dccbac', '#f2e6cc', '#fff8e8', '#ffffff'],
  wood: ['#3a2212', '#5e3a1e', '#875a30', '#b07e48', '#d0a268', '#ecca94'],
  board: ['#2c1a10', '#4a2e1a', '#6a4526', '#8a6036', '#a87c4a', '#c89c66'],
  gold: ['#43230e', '#80490f', '#ba7f22', '#e6ae3c', '#f9d876', '#fffbe0'],
  iron: ['#1e2230', '#40465a', '#687086', '#969eb4', '#ccd2e2', '#f8faff'],
  steel: ['#182038', '#38476a', '#62749c', '#96aace', '#cddcf2', '#ffffff'],
  silver: ['#2a3248', '#5a6684', '#94a0be', '#c6cee2', '#eaeffa', '#ffffff'],
  bronze: ['#38180e', '#6e3820', '#a4602f', '#cf8c4c', '#efbd7e', '#fff2cc'],
};
const METAL = new Set(['gold', 'iron', 'steel', 'silver', 'bronze']);
export const tone = (k) => once('t' + k, () => fineMat({ r: R_[k], th: METAL.has(k) ? T_METAL : T6, ln: ln(R_[k][0]) }));
// 5だんかいの 金ぞく（hero-outfit.js の METALS）→ 6だんかい
export const metal6 = (k, r) => (METAL.has(k) ? tone(k) : once('m' + k, () => fineMat({ r: [mixC(r[0], LINE_DARK, 0.3), mixC(r[0], r[1], 0.5), mixC(r[1], r[2], 0.35), mixC(r[2], r[3], 0.25), r[3], mixC(r[4], '#ffffff', 0.6)], th: T_METAL, ln: ln(r[0]) })));
// 1色 → 6だんかい（ぬの）。base は 今の 絵の まんなかの 色と おなじ
export function clothRamp(c, dark = 1) {
  const r = ramp(c, 5, { dark });
  return [mixC(r[0], LINE_DARK, 0.42), r[0], r[1], r[2], r[3], r[4]];
}
export const cloth6 = (c, dark = 1) => once('c' + c + dark, () => { const r = clothRamp(c, dark); return fineMat({ r, th: T6, ln: ln(r[0]) }); });
export const gem6 = (c) => once('g' + c, () => {
  const r = ramp(c, 5, { light: 1.2 });
  return fineMat({ r: [mixC(r[0], LINE_DARK, 0.35), r[0], r[2], r[3], mixC(r[4], '#ffffff', 0.4), '#ffffff'], th: [-0.3, 0.05, 0.42, 0.7, 0.9], ln: ln(r[0]) });
});
export const blade6 = (c) => once('b' + c, () => {
  const r = ramp(c, 5, { light: 1.1 });
  return fineMat({ r: [mixC(r[0], LINE_DARK, 0.35), r[0], r[1], r[2], r[3], '#ffffff'], th: T_METAL, ln: ln(r[0]) });
});
// はだ（SKIN_RAMPS の 5色。かげは 赤みへ、ひかりは クリーム色へ）
const SKIN6 = {
  '#fbdcc6': ['#b0705f', '#dc9f88', '#f6cbb2', '#fde0cc', '#fff0e2', '#fffaf4'],
  '#f7d4ae': ['#a85f4e', '#d3936f', '#efbf98', '#f8d6b0', '#fde4c6', '#fff4e4'],
  '#e0ae80': ['#7e4434', '#ae6e4a', '#cf9668', '#e2b286', '#f0c89c', '#fbe0ba'],
  '#b27a50': ['#54291e', '#7a4830', '#9c6642', '#b57e54', '#ca966a', '#e2b488'],
  '#7e4a32': ['#321814', '#4c2a20', '#6a3c2a', '#824e36', '#9a6246', '#b87e5c'],
};
export function skinRamp(skinR) {
  return SKIN6[skinR[2]] || once('s' + skinR.join(), () => [mixC(skinR[0], LINE_DARK, 0.2), skinR[0], skinR[1], skinR[2], mixC(skinR[2], skinR[3], 0.55), skinR[3]]);
}
export const skin6 = (skinR) => once('k' + skinR.join(), () => { const r = skinRamp(skinR); return fineMat({ r, th: [-0.62, -0.22, 0.14, 0.62, 0.94], ln: mixC(r[0], '#2a1428', 0.38) }); });
// かみ: 今の 5だんかいの 色（hero.js の hairRamp・職業の 色）を 7だんかいに
export function hairMat(oldId) {
  return once('h' + oldId, () => {
    const c = [...matInfo(oldId).cols].map(toHex);
    const lum = (x) => { const n = hex(x); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
    const base = c[2], light = lum(base) > 150, dim = lum(base) < 64 && !!c[4]; // 白・銀・金・ピンクなど
    const hi = c[3] || c[2];
    const r = [mixC(c[0], LINE_DARK, light ? 0.05 : 0.2), mixC(c[0], c[1], light ? 0.5 : 0.35), mixC(c[1], c[2], light ? 0.12 : 0), mixC(c[1], c[2], 0.62), mixC(c[2], hi, dim ? 0.42 : 0.12), dim ? mixC(hi, c[4], 0.22) : mixC(c[2], hi, 0.85), c[4] || hi];
    const line = light ? mixC(c[0], LINE_DARK, 0.42) : mixC(c[0], LINE_DARK, 0.55);
    // inl: たばと たばの あいだの 線（外の 線より やわらかい）
    return { id: fineMat({ r, th: T_HAIR, ln: line }), r, line, inl: light ? mixC(c[0], c[1], 0.12) : mixC(r[0], line, 0.5), light };
  });
}
// 今の 部品の ざいしつ → 色の さかいに 中間の 色を はさんだ もの（res 8 で かどばって 見えない ように）
const refined = [];
function refine(id) {
  let v = refined[id];
  if (v) return v;
  const M = matInfo(id);
  const n = M.cols.length;
  if (FINE.has(id) || M.emit || n < 3) v = M;
  else {
    const cols = [M.cols[0]], th = [];
    for (let i = 0; i + 1 < n; i++) {
      const lo = i ? M.th[i] - M.th[i - 1] : 0.6, hi = i + 2 < n ? M.th[i + 1] - M.th[i] : 0.4;
      const d = Math.min(0.085, lo * 0.3, hi * 0.3);
      th.push(M.th[i] - d, M.th[i] + d);
      cols.push(mixI(M.cols[i], M.cols[i + 1], 0.5), M.cols[i + 1]);
    }
    v = { ...M, cols: Int32Array.from(cols), th: Float32Array.from(th), step: 2 };
  }
  refined[id] = v;
  return v;
}

// ───────────── キャンバス ─────────────
const swap = (c) => ((c & 255) << 16) | (c & 0xff00) | ((c >> 16) & 255); // 0xRRGGBB → RGBA の ならび（下の けたが 赤）
export class FineCanvas extends MotionCanvas {
  constructor(mg = { l: 0, t: 0, b: 0 }) {
    super(FINE_RES, mg);
    this.fine = null; // 部品の くみ（hero-fine.js の fineKit）
    this.glazes = [];
  }
  // うえの よはく（motion）が ある ときは、とげ・ぼうしの さきを あまり ちぢめない
  ty(y) {
    const T = this.T;
    if (T) {
      y = T.ay + y * T.sy;
      if (T.top !== null && y < T.top) { const a = T.top - 1.3 + this.mg.t * 0.8; y = T.top - a * (1 - Math.exp(-(T.top - y) / a)); }
    }
    return y + this.oy;
  }
  // root: ねもと（うえの はし）には さかいの 線を かかない（かみの たばが あたまに とけこむ）
  part(o = {}) {
    const id = super.part(o);
    this.parts[id].root = !!o.root;
    return id;
  }
  // 照り返し: みぎしたを むいた ふちに、うすい ひかり
  plot(ix, iy, m, nx, ny, bias = 0) {
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h) return;
    const i = iy * this.w + ix;
    if (this.clipSet && !this.clipSet.has(this.pt[i])) return;
    let l2 = nx * nx + ny * ny;
    const e = nx * 0.62 + ny * 0.6;
    if (l2 > 1) {
      const s = 1 / Math.sqrt(l2);
      nx *= s; ny *= s; l2 = 1;
    }
    const nz = Math.sqrt(1 - l2);
    this.m[i] = m;
    this.lum[i] = nx * LX + ny * LY + nz * LZ + bias + (e > 0.62 ? (e - 0.62) * 1.5 : 0);
    this.spc[i] = nx * HX + ny * HY + nz * HZ;
    this.pt[i] = this.cur;
    this.fix[i] = -1;
  }
  // うすい いろを かさねる（ほお・つや。しあげの あとで まぜる）。だえんの なかほど こい
  glaze(cx, cy, rx, ry, col, a = 0.4, o = {}) {
    if (this.warp) [cx, cy] = this.wp([cx, cy]);
    const k = this.k, T = this.T;
    const X = this.tx(cx) * k, Y = this.ty(cy) * k, RX = rx * (T ? T.sx : 1) * k, RY = ry * (T ? T.sy : 1) * k;
    const c = hex(col);
    const rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot), ext = Math.max(RX, RY);
    for (let y = Math.max(0, Math.floor(Y - ext)); y <= Math.min(this.h - 1, Y + ext); y++) {
      for (let x = Math.max(0, Math.floor(X - ext)); x <= Math.min(this.w - 1, X + ext); x++) {
        const dx = x + 0.5 - X, dy = y + 0.5 - Y;
        const u = (dx * cs + dy * sn) / RX, v = (-dx * sn + dy * cs) / RY, d = u * u + v * v;
        if (d > 1) continue;
        const i = y * this.w + x;
        if (this.m[i] < 0 || (o.parts && !o.parts.includes(this.pt[i]))) continue;
        this.glazes.push(i, this.pt[i], c, a * (d < 0.35 ? 1 : d < 0.7 ? 0.7 : 0.4));
      }
    }
  }
  // しあげ（hero-raster.js の finish と おなじ きまりを、1回の くりかえしで。外の りんかくは 1ドット ＋ すけた 1ドット）
  finish(o = {}) {
    const { w, h, m, lum, spc, pt, fix, parts } = this;
    const n = w * h;
    const mats = [];
    const cl = Math.max(1, Math.round((o.cast ?? 0.7) * this.k));
    const steps = [];
    for (let s = 1; s <= cl; s++) steps.push(Math.round(s * 0.62), Math.round(s * 0.8));
    const rgba = new Uint8ClampedArray(n * 4);
    const out = new Uint32Array(rgba.buffer);
    let bx0 = w, bx1 = -1, by0 = h, by1 = -1;
    for (let y = 0, i = 0; y < h; y++) {
      for (let x = 0; x < w; x++, i++) {
        if (m[i] < 0) continue;
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        by1 = y;
      }
    }
    for (let y = by0; y <= by1; y++) {
      for (let x = bx0; x <= bx1; x++) {
        const i = y * w + x, mi = m[i];
        if (mi < 0) continue;
        if (fix[i] >= 0) { out[i] = (swap(fix[i]) | 0xff000000) >>> 0; continue; }
        const M = mats[mi] || (mats[mi] = refine(mi));
        const a = pt[i];
        // まえの パーツの かげ
        let dark = 0;
        if (M.recv && !M.emit) {
          for (let s = 0; s < steps.length; s += 2) {
            const jx = x - steps[s], jy = y - steps[s + 1];
            if (jx < 0 || jy < 0) break;
            const j = jy * w + jx, b = pt[j];
            if (b > a && m[j] >= 0 && parts[b].cast && !matInfo(m[j]).emit) { dark = s === 0 ? 0.62 : 0.5; break; }
          }
        }
        // いろ
        const v = lum[i] - dark, th = M.th;
        let q = 0;
        while (q < th.length && v >= th[q]) q++;
        let c = M.cols[q];
        const sp = M.spec && spc[i] >= M.spec && !dark;
        if (sp) c = M.sc;
        // さかいの 線（うしろの パーツの がわ）
        let f = 0, p;
        if (x > 0 && (p = pt[i - 1]) > a && m[i - 1] >= 0) f = p;
        if (x < w - 1 && (p = pt[i + 1]) > a && p > f && m[i + 1] >= 0) f = p;
        if (y > 0 && (p = pt[i - w]) > a && p > f && m[i - w] >= 0) f = p;
        if (y < h - 1 && (p = pt[i + w]) > a && p > f && m[i + w] >= 0 && !parts[p].root) f = p;
        if (f) {
          const P = parts[f];
          if (P.ol === 'soft') {
            c = sp ? mixI(c, OUTLINE, 0.35) : q > 0 ? M.cols[Math.max(0, q - (M.step || 1))] : mixI(c, OUTLINE, 0.35);
          } else if (P.ol !== 'none') c = P.lc ?? M.ln;
        }
        out[i] = (swap(c) | 0xff000000) >>> 0;
      }
    }
    // つや・ほお
    const g = this.glazes;
    for (let q = 0; q < g.length; q += 4) {
      const i = g[q];
      if (pt[i] !== g[q + 1] || fix[i] >= 0) continue;
      const a = g[q + 3], c = g[q + 2], z = i * 4;
      rgba[z] += (((c >> 16) & 255) - rgba[z]) * a;
      rgba[z + 1] += (((c >> 8) & 255) - rgba[z + 1]) * a;
      rgba[z + 2] += ((c & 255) - rgba[z + 2]) * a;
    }
    // そとの りんかく（1ドットめ: ひかりの がわは となりの 色を まぜる。2ドットめ: すけた 色 = ちぢめても 太く ならない）
    const dark = (swap(OUTLINE) | 0xff000000) >>> 0, r1 = [], r2 = [];
    const X0 = Math.max(0, bx0 - 1), X1 = Math.min(w - 1, bx1 + 1), Y0 = Math.max(0, by0 - 1), Y1 = Math.min(h - 1, by1 + 1);
    for (let y = Y0; y <= Y1; y++) {
      for (let x = X0; x <= X1; x++) {
        const i = y * w + x;
        if (m[i] >= 0) continue;
        const L = x > 0 && m[i - 1] >= 0, R = x < w - 1 && m[i + 1] >= 0, U = y > 0 && m[i - w] >= 0, D = y < h - 1 && m[i + w] >= 0;
        if (!L && !R && !U && !D) continue;
        let c = dark;
        if (!L && !U) { const j = R ? i + 1 : i + w; c = (swap(mixI(OUTLINE, swap(out[j] & 0xffffff), 0.36)) | 0xff000000) >>> 0; }
        r1.push(i, c);
      }
    }
    for (let q = 0; q < r1.length; q += 2) out[r1[q]] = r1[q + 1];
    for (let q = 0; q < r1.length; q += 2) {
      const i = r1[q], x = i % w;
      if (x > 0 && !out[i - 1]) r2.push(i - 1);
      if (x < w - 1 && !out[i + 1]) r2.push(i + 1);
      if (i >= w && !out[i - w]) r2.push(i - w);
      if (i < n - w && !out[i + w]) r2.push(i + w);
    }
    const soft = (185 << 24 | 40 << 16 | 14 << 8 | 22) >>> 0;
    for (const i of r2) out[i] = soft;
    return { w, h, res: this.res, rgba };
  }
}

// ───────────── べんりな かんすう ─────────────
export const DEG = Math.PI / 180;
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export function arc(cx, cy, rx, ry, a0, a1, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * DEG; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return out;
}
export function bez(p0, p1, p2, n = 8) {
  const o = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); }
  return o;
}
// てんを とおる なめらかな 線（Catmull-Rom）
export function curve(pts, n = 4, close = false) {
  const N = pts.length, out = [];
  const at = (i) => (close ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (close ? N : N - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3)));
    }
  }
  if (!close) out.push(pts[N - 1]);
  return out;
}
// しわ: かげの せんと、その となりの あかるい せん
export function fold(cv, pts, id, d = 0.4, w = 0.2) {
  cv.crease(pts, w, -d, { parts: [id] });
  cv.crease(pts.map(([x, y]) => [x - 0.36, y - 0.08]), w * 0.8, d * 0.55, { parts: [id] });
}
// ぬいめ（てんてん）
export function stitch(cv, pts, id, col, gap = 0.62) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.round(L / gap));
    cv.part({ ol: 'none', cast: false, clip: id });
    for (let j = 0; j < n; j++) { const p = lerp(pts[i], pts[i + 1], (j + 0.5) / n); cv.px(cv.X(p[0]), cv.Y(p[1]), col); }
  }
}
// ふち（ほそい おび）
export function trim(cv, pts, id, m, r = 0.26) {
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(pts, r, m, { n: [-0.1, -0.35], lw: 0.5 });
}
