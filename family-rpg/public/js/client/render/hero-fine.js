// 主人公（勇者）の こまかい 絵（見本。128×168。ゲームからは まだ よばない）
//   paintHeroFine(equip, dir, { act, t, blink }, { face, expr }) → { w, h, res: 8, rgba, mg }
//   ほねぐみ・うごきは hero-motion.js（なめらかな うごき）と 同じ もの。ここは「かく 部品」だけ
//   ひかりは ひだりうえ から。あかるい所 → まんなか → かげ → 照り返し（みぎしたの ふち）を 全部の 部品で そろえる
import { mat, mixC, TH } from './hero-raster.js';
import { MotionCanvas, startMotion, marginOf } from './hero-motion.js';
import { drawFineFace } from './hero-fine-face.js';

const RES = 8;
const BODY_SX = 1.2, HEAD_S = 1.25;

// ───────────── いろ（だんかいを ふやす） ─────────────
const T6 = [-0.42, -0.08, 0.3, 0.68, 0.93];
const R_ = {
  skin: ['#a85f4e', '#d3936f', '#efbf98', '#f8d6b0', '#fde4c6', '#fff4e4'],
  hair: ['#0e0a16', '#17101f', '#221929', '#2f2539', '#43375a', '#62547f', '#8d7eae'],
  blue: ['#14225a', '#1d3c8c', '#2a5ab4', '#3f7fd0', '#5f9fe6', '#97c8f6'],
  red: ['#480e26', '#7a182e', '#a62634', '#c83a3a', '#e05a48', '#f58c74'],
  redIn: ['#2c0a1c', '#470f26', '#64162c', '#7e2032', '#98303c', '#b24a4c'],
  leather: ['#2c1913', '#4a2c1c', '#6a4329', '#895b37', '#ad7c4e', '#d6aa72'],
  tan: ['#4a2c1a', '#744a2a', '#9a6a3e', '#b98850', '#d6a86a', '#f0cf98'],
  pants: ['#1b1626', '#2e263c', '#433852', '#5a4d6c', '#786a8e', '#9a8cae'],
  cream: ['#7c6a62', '#b8a48c', '#dccbac', '#f2e6cc', '#fff8e8', '#ffffff'],
  gold: ['#43230e', '#80490f', '#ba7f22', '#e6ae3c', '#f9d876', '#fffbe0'],
  steel: ['#182038', '#38476a', '#62749c', '#96aace', '#cddcf2', '#ffffff'],
  gemR: ['#4e0618', '#8e1024', '#d02434', '#f4505a', '#ffa09a', '#ffffff'],
  wood: ['#2c1a10', '#4a2e1a', '#6a4526', '#8a6036', '#a87c4a', '#c89c66'],
};
const M = {};
const ln = (c) => mixC(c, '#140c26', 0.5);
const mk = (k, o = {}) => (M[k + (o.k || '')] ??= mat({ r: R_[k], th: o.th || T6, ln: o.ln || ln(R_[k][0]), spec: o.spec || 0, sc: o.sc }));
const skin = () => mk('skin', { th: [-0.62, -0.22, 0.14, 0.62, 0.94], ln: '#7a3f38' });
const hair = () => mk('hair', { th: [-0.46, -0.12, 0.2, 0.52, 0.8, 1.0], ln: '#0a0712' });
const blue = () => mk('blue'), red = () => mk('red'), redIn = () => mk('redIn'), leather = () => mk('leather'), tan = () => mk('tan'), pants = () => mk('pants'), cream = () => mk('cream');
const gold = () => mk('gold', { th: [-0.36, -0.02, 0.34, 0.66, 0.9] });
const steel = () => mk('steel', { th: [-0.36, -0.02, 0.34, 0.66, 0.9] });
const gemR = () => mk('gemR', { th: [-0.3, 0.05, 0.42, 0.7, 0.9] });
const wood = () => mk('wood');

// ───────────── こまかい 絵の キャンバス ─────────────
class FineCanvas extends MotionCanvas {
  constructor(mg) { super(RES, mg); this.glazes = []; }
  // 照り返し: みぎしたを むいた ふちに、うすい ひかり
  plot(ix, iy, m, nx, ny, bias = 0) {
    const e = nx * 0.62 + ny * 0.6;
    super.plot(ix, iy, m, nx, ny, e > 0.62 ? bias + (e - 0.62) * 1.5 : bias);
  }
  // うすい いろを かさねる（ほお・つや。しあげの あとで まぜる）。だえんの なかほど こい
  glaze(cx, cy, rx, ry, col, a = 0.4, o = {}) {
    if (this.warp) [cx, cy] = this.wp([cx, cy]);
    const k = this.k, T = this.T;
    const X = this.tx(cx) * k, Y = this.ty(cy) * k, RX = rx * (T ? T.sx : 1) * k, RY = ry * (T ? T.sy : 1) * k;
    const c = parseInt(col.slice(1), 16);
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
  done() {
    this.xf(null);
    this.warp = null;
    const img = this.finish({ outline: 1, cast: 0.7, tint: 0.45 });
    const { w, h, rgba } = img;
    const g = this.glazes;
    for (let q = 0; q < g.length; q += 4) {
      const i = g[q];
      if (this.pt[i] !== g[q + 1] || this.fix[i] >= 0) continue;
      const a = g[q + 3], c = g[q + 2], o = i * 4;
      rgba[o] += (((c >> 16) & 255) - rgba[o]) * a;
      rgba[o + 1] += (((c >> 8) & 255) - rgba[o + 1]) * a;
      rgba[o + 2] += ((c & 255) - rgba[o + 2]) * a;
    }
    // そとの りんかく 2ドットめ: すこし すかす（ちぢめても 太く ならない）
    const a0 = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) a0[i] = rgba[i * 4 + 3] ? 1 : 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        if (a0[i]) continue;
        if (!((x && a0[i - 1]) || (x < w - 1 && a0[i + 1]) || (y && a0[i - w]) || (y < h - 1 && a0[i + w]))) continue;
        const o = i * 4;
        rgba[o] = 22; rgba[o + 1] = 14; rgba[o + 2] = 40; rgba[o + 3] = 185;
      }
    }
    img.mg = this.mg;
    return img;
  }
}

// ───────────── べんりな かんすう ─────────────
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const D = Math.PI / 180;
function arc(cx, cy, rx, ry, a0, a1, n = 12) {
  const out = [];
  for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * D; out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  return out;
}
const bez = (p0, p1, p2, n = 8) => {
  const o = [];
  for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]); }
  return o;
};
// しわ: かげの せんと、その となりの あかるい せん
function fold(cv, pts, id, d = 0.4, w = 0.2) {
  cv.crease(pts, w, -d, { parts: [id] });
  cv.crease(pts.map(([x, y]) => [x - 0.36, y - 0.08]), w * 0.8, d * 0.55, { parts: [id] });
}
// ぬいめ（てんてん）
function stitch(cv, pts, id, col, gap = 0.62) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]), n = Math.max(1, Math.round(L / gap));
    for (let j = 0; j < n; j++) {
      const p = lerp(pts[i], pts[i + 1], (j + 0.5) / n), x = cv.X(p[0]), y = cv.Y(p[1]);
      cv.part({ ol: 'none', cast: false, clip: id });
      cv.px(x, y, col);
    }
  }
}
// ふち（金の ほそい おび）
function trim(cv, pts, id, m, r = 0.26) {
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(pts, r, m, { n: [-0.1, -0.35], lw: 0.5 });
}

// ───────────── あし・ブーツ ─────────────
function leg(cv, G, L, P) {
  G('leg');
  cv.part();
  const id = cv.cur;
  cv.cap(L.hip[0], L.hip[1], 2.05, L.knee[0], L.knee[1], 1.7, pants());
  cv.cap(L.knee[0], L.knee[1], 1.7, L.ankle[0], L.ankle[1], 1.4, pants());
  // ひざの しわ
  const d = P.side ? P.facing : L.s || 1;
  fold(cv, [[L.knee[0] - 1.4, L.knee[1] - 1.5], [L.knee[0] + 0.7 * d, L.knee[1] - 1.0]], id, 0.36);
  fold(cv, [[L.hip[0] + 0.9 * d, L.hip[1] + 1.2], [L.knee[0] + 0.1 * d, L.knee[1] - 1.9]], id, 0.26);
  // つつ
  const top = lerp(L.ankle, L.knee, 0.86);
  cv.part({ ol: 'line' });
  const sh = cv.cur;
  cv.cap(top[0], top[1], 1.72, L.ankle[0], L.ankle[1], 1.45, leather(), { cap0: false });
  const mid = lerp(L.ankle, L.knee, 0.42);
  fold(cv, [[mid[0] - 1.6, mid[1] + 0.2], [mid[0] + 1.3, mid[1] - 0.25]], sh, 0.34);
  fold(cv, [[mid[0] - 1.2, mid[1] + 1.1], [mid[0] + 1.6, mid[1] + 0.75]], sh, 0.26);
  cv.glaze(mid[0] - 0.75, mid[1] - 0.6, 0.32, 1.0, '#f0c890', 0.4, { parts: [sh] });
  // おりかえし
  cv.part({ ol: 'line' });
  const cf = cv.cur;
  cv.cap(top[0], top[1] - 0.25, 1.95, top[0], top[1] + 0.85, 1.85, tan(), { n: [0, -0.1], cap: false });
  cv.cap(top[0], top[1] - 0.25, 1.95, top[0], top[1] + 0.85, 1.85, tan(), { cap: false });
  trim(cv, [[top[0] - 2.1, top[1] + 0.72], [top[0] + 2.1, top[1] + 0.72]], cf, leather(), 0.14);
  stitch(cv, [[top[0] - 1.5, top[1] + 0.32], [top[0] + 1.5, top[1] + 0.32]], cf, '#f0d8a8', 0.75);
  // くつ
  G('foot', L);
  const [fx, fy] = L.foot;
  cv.part({ ol: 'line' });
  const ft = cv.cur;
  if (P.side) {
    const f = P.facing;
    cv.poly([[fx - f * 1.75, fy - 1.75], [fx + f * 0.45, fy - 1.85], ...bez([fx + f * 0.9, fy - 1.5], [fx + f * 2.25, fy - 1.15], [fx + f * 2.35, fy + 0.1], 5), [fx + f * 2.3, fy + 0.35], [fx - f * 1.85, fy + 0.35]], leather(), { n: 'sphere', cx: 0.7, cy: 0.75 });
    cv.glaze(fx + f * 1.1, fy - 0.85, 0.75, 0.32, '#f4d29c', 0.5, { parts: [ft], rot: f * 0.45 });
    // つまさきの ぬいめ・そこ・かかと
    cv.crease([[fx + f * 0.55, fy - 1.7], [fx + f * 0.95, fy - 0.6], [fx + f * 0.9, fy + 0.3]], 0.14, -0.34, { parts: [ft] });
    cv.part({ ol: 'line' });
    cv.poly([[fx - f * 1.95, fy + 0.2], [fx + f * 2.4, fy + 0.2], [fx + f * 2.35, fy + 0.7], [fx - f * 0.2, fy + 0.7], [fx - f * 0.45, fy + 0.5], [fx - f * 0.6, fy + 0.72], [fx - f * 1.95, fy + 0.72]], leather(), { n: [0.1, 0.45] });
    // こうの ベルト
    cv.part({ ol: 'soft', clip: ft });
    cv.stroke([[fx - f * 1.7, fy - 0.8], [fx + f * 0.3, fy - 1.25]], 0.34, tan(), { n: [0, -0.1] });
    cv.part({ ol: 'soft' });
    cv.ell(fx + f * 0.05, fy - 1.15, 0.36, 0.42, gold(), { bulge: 0.9 });
  } else {
    cv.ell(fx, fy - 0.22, 1.9, 1.22, leather(), { bulge: 0.92 });
    if (!P.back) {
      cv.glaze(fx - 0.6, fy - 0.45, 0.6, 0.34, '#f4d29c', 0.55, { parts: [ft] });
      cv.crease([...bez([fx - 1.75, fy - 0.2], [fx, fy - 1.05], [fx + 1.75, fy - 0.2], 6)], 0.14, -0.34, { parts: [ft] });
    }
    cv.part({ ol: 'none', clip: ft });
    cv.stroke(bez([fx - 1.95, fy + 0.25], [fx, fy + 1.35], [fx + 1.95, fy + 0.25], 6), 0.26, leather(), { n: [0.25, 0.75] });
    cv.part({ ol: 'soft' });
    const y = P.back ? fy - 1.0 : fy - 1.12;
    cv.stroke([[fx - 1.45, y + 0.12], [fx, y + 0.3], [fx + 1.45, y + 0.12]], 0.3, tan(), { n: [0, -0.2] });
    if (!P.back) { cv.part({ ol: 'soft' }); cv.ell(fx + L.s * 0.7, y + 0.22, 0.34, 0.42, gold(), { bulge: 0.9 }); }
  }
  G('torso');
}

// ───────────── うで・手 ─────────────
// upper: うしろむきで まえに かまえた うで（ひじから さきは からだの むこう）
function arm(cv, A, P, upper = false) {
  cv.part();
  const id = cv.cur;
  cv.cap(A.sh[0], A.sh[1], 1.72, A.el[0], A.el[1], 1.52, blue());
  if (!upper) cv.cap(A.el[0], A.el[1], 1.52, A.wr[0], A.wr[1], 1.3, blue());
  const n = P.side ? P.facing : -(A.s || 1);
  // ひじの しわ・かたの ぬいめ
  fold(cv, [[A.el[0] + 1.3 * n, A.el[1] - 0.6], [A.el[0] - 0.7 * n, A.el[1] - 0.05]], id, 0.42);
  fold(cv, [[A.el[0] + 1.3 * n, A.el[1] + 0.35], [A.el[0] - 0.3 * n, A.el[1] + 0.55]], id, 0.32);
  fold(cv, [lerp(A.sh, A.el, 0.25), lerp(A.sh, A.el, 0.72)].map(([x, y]) => [x + 0.6 * n, y]), id, 0.24);
  if (upper) return id;
  // こて（革）
  const a = lerp(A.el, A.wr, 0.38), b = lerp(A.el, A.wr, 1.02);
  cv.part({ ol: 'line' });
  const br = cv.cur;
  cv.cap(a[0], a[1], 1.62, b[0], b[1], 1.46, leather(), { cap: false });
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  const ring = (t, w = 1.75) => { const p = lerp(a, b, t); return [[p[0] - uy * w, p[1] + ux * w], [p[0] + uy * w, p[1] - ux * w]]; };
  trim(cv, ring(0.06), br, tan(), 0.3);
  trim(cv, ring(0.95), br, tan(), 0.26);
  cv.crease(ring(0.52), 0.14, -0.34, { parts: [br] });
  const c = lerp(a, b, 0.5);
  cv.part({ ol: 'soft', clip: br });
  cv.ell(c[0] - 0.25, c[1], 0.34, 0.36, gold(), { bulge: 0.9 });
  return br;
}
function hand(cv, A, P, grip = false) {
  const [x, y] = A.hand;
  const s = P.side ? P.facing : -(A.s || 1); // からだの がわ
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.ell(x, y, 1.36, 1.46, skin(), { bulge: 0.8, bias: 0.05 });
  // ゆび
  for (const d of grip ? [-0.5, 0.05, 0.6] : [-0.55, 0.05, 0.62]) {
    if (grip) cv.crease([[x - 0.9, y + d], [x + 0.55, y + d + 0.1]], 0.12, -0.36, { parts: [id] });
    else cv.crease([[x + d, y + 0.45], [x + d * 1.05, y + 1.35]], 0.12, -0.36, { parts: [id] });
  }
  if (!P.back) {
    cv.part({ ol: 'soft' });
    cv.ell(x + s * 0.75, y - 0.25, 0.46, 0.78, skin(), { bulge: 0.7, rot: s * 0.35, bias: 0.08 });
  }
}

// ───────────── からだ ─────────────
const TORSO = [[10.8, 21.0], [21.2, 21.0], [22.3, 22.4], [21.6, 24.6], [20.8, 28.4], [21.55, 30.4], [21.9, 31.9], [10.1, 31.9], [10.45, 30.4], [11.2, 28.4], [10.4, 24.6], [9.7, 22.4]];
function crest(cv, x, y, sx = 1) {
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const S = (k) => [[-1.5, -1.6], [0, -1.35], [1.5, -1.6], [1.45, 0.4], [0.85, 1.3], [0, 2.0], [-0.85, 1.3], [-1.45, 0.4]].map(([u, v]) => [x + u * sx * k, y + v * k]);
  cv.poly(S(1), gold(), { n: 'bevel', bw: 0.42, bs: 0.9 });
  // ふかく ほった みぞと、うちがわの 金の 面
  cv.part({ ol: 'soft', cast: false });
  cv.poly(S(0.72), gold(), { n: [0.18, 0.5] });
  cv.part({ ol: 'none', cast: false });
  cv.poly(S(0.56), gold(), { n: 'sphere', cx: 0.6, cy: 0.6 });
  cv.part({ ol: 'soft' });
  cv.ell(x, y + 0.05, 0.72 * sx, 0.82, gemR(), { bulge: 0.95 });
  cv.part({ ol: 'none', cast: false });
  cv.px(cv.X(x - 0.28 * sx), cv.Y(y - 0.3), '#ffffff'); cv.px(cv.X(x - 0.28 * sx) + 1, cv.Y(y - 0.3), '#ffffff');
  return id;
}
function torsoFront(cv, P) {
  // こし
  cv.part({ ol: 'line' });
  cv.poly([[11.1, 28.2], [20.9, 28.2], [21.2, 31.8], [10.8, 31.8]], pants(), { cx: 0.8 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(TORSO, blue(), { cx: 0.8, cy: 0.3 });
  if (P.back) return id;
  // むねの しわ（わき → まんなか、ベルトへ あつまる）
  fold(cv, bez([11.4, 25.0], [12.6, 26.4], [14.4, 27.6]), id, 0.32);
  fold(cv, bez([20.7, 25.0], [19.6, 26.4], [17.9, 27.7]), id, 0.32);
  fold(cv, [[12.4, 27.0], [13.1, 28.3]], id, 0.26);
  fold(cv, [[18.9, 26.9], [18.5, 28.3]], id, 0.26);
  cv.glaze(13.3, 24.2, 1.5, 1.2, '#a8d4ff', 0.2, { parts: [id] });
  // すその ひだ
  for (const [a, b] of [[12.5, 12.0], [14.5, 14.3], [17.6, 17.9], [19.6, 20.2]]) fold(cv, [[a, 29.7], [b, 31.7]], id, 0.42);
  // えり（シャツ）と ひも
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.poly([[14.0, 20.8], [18.0, 20.8], [16.0, 24.2]], cream(), { n: [0, -0.1] });
  cv.part({ ol: 'soft' });
  cv.poly([[14.75, 20.8], [17.25, 20.8], [16.0, 22.75]], skin(), { n: [0.1, 0.35] });
  void c;
  crest(cv, 16, 25.7);
  trim(cv, [[9.9, 31.45], [22.1, 31.45]], id, gold(), 0.24);
  return id;
}
function beltFront(cv, P) {
  const y = 28.35, h = 1.35;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[10.95, y], [21.05, y], [21.2, y + h], [10.8, y + h]], leather(), { cx: 0.8, cy: 0.5 });
  cv.crease([[10.8, y + 0.14], [21.2, y + 0.14]], 0.12, 0.42, { parts: [id] });
  stitch(cv, [[11.4, y + h - 0.36], [20.8, y + h - 0.36]], id, '#d6aa72', 0.7);
  if (P.back) return;
  // 金具（わくと つめ）
  cv.part({ ol: 'line' });
  cv.poly([[14.95, y - 0.22], [17.05, y - 0.22], [17.05, y + h + 0.22], [14.95, y + h + 0.22]], gold(), { n: 'bevel', bw: 0.36, bs: 0.9 });
  cv.part({ ol: 'soft' });
  cv.poly([[15.45, y + 0.26], [16.55, y + 0.26], [16.55, y + h - 0.26], [15.45, y + h - 0.26]], leather(), { n: [0.2, 0.4] });
  cv.part({ ol: 'none' });
  cv.stroke([[15.4, y + h / 2], [16.7, y + h / 2]], 0.15, gold(), { n: [-0.2, -0.45] });
  // 小袋（ふた・ボタン）
  cv.part({ ol: 'line' });
  const p = cv.cur;
  cv.poly([[18.25, y + h - 0.4], [20.35, y + h - 0.4], [20.55, y + h + 1.5], [20.1, y + h + 2.0], [18.5, y + h + 2.0], [18.05, y + h + 1.5]], tan(), { n: 'sphere', cx: 0.75, cy: 0.6 });
  cv.part({ ol: 'line', clip: p });
  cv.poly([[17.9, y + h - 0.5], [20.7, y + h - 0.5], [20.5, y + h + 0.6], [19.3, y + h + 1.05], [18.1, y + h + 0.6]], leather(), { cx: 0.6, cy: 0.4 });
  cv.part({ ol: 'soft' });
  cv.ell(19.3, y + h + 0.72, 0.27, 0.32, gold(), { bulge: 0.9 });
}
function neck(cv, P) {
  cv.part({ ol: 'line' });
  const x = P.side ? P.X(-0.3) : 16;
  cv.poly([[x - 1.7, 19.0], [x + 1.7, 19.0], [x + 1.75, 22.4], [x - 1.75, 22.4]], skin(), { cx: 0.6, bias: -0.25 });
}
// かたの マント（あつみの ある ふち・ひだ）
function mantleFront(cv) {
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[16 + s * 1.15, 20.5], [16 + s * 4.9, 20.7], [16 + s * 6.9, 22.3], [16 + s * 7.1, 25.4], [16 + s * 5.0, 25.0], [16 + s * 2.9, 24.2], [16 + s * 1.35, 22.5]], red(), { cx: 0.75, cy: 0.45 });
    fold(cv, bez([16 + s * 1.9, 21.5], [16 + s * 3.6, 22.2], [16 + s * 5.4, 24.6]), id, 0.44);
    fold(cv, bez([16 + s * 2.8, 21.0], [16 + s * 5.0, 21.6], [16 + s * 6.4, 23.8]), id, 0.36);
    trim(cv, [[16 + s * 7.1, 25.3], [16 + s * 5.0, 24.9], [16 + s * 2.9, 24.1], [16 + s * 1.4, 22.5]], id, gold(), 0.2);
  }
  cv.part({ ol: 'line' });
  cv.ell(16, 22.15, 0.92, 0.98, gold(), { bulge: 0.95 });
  cv.part({ ol: 'soft' });
  cv.ell(16, 22.15, 0.42, 0.48, gemR(), { bulge: 0.9 });
}

// ───────────── マント ─────────────
const LEN = 35.6;
function capeFront(cv) {
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[10.6, 21.0], [21.4, 21.0], [23.5, LEN - 3], [23.1, LEN], [20.6, LEN + 0.35], [18.2, LEN - 0.1], [16, LEN + 0.3], [13.6, LEN - 0.1], [11.2, LEN + 0.35], [8.9, LEN], [8.5, LEN - 3]], redIn(), { cx: 0.5, cy: 0.1 });
  for (const x of [-6.0, -4.4, -1.2, 1.4, 4.6, 6.1]) fold(cv, [[16 + x * 0.8, 25.0], [16 + x * 1.02, LEN - 0.2]], id, 0.42, 0.26);
  // あつみ: おもての 赤が ふちに 見える
  for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * 6.2, 22.5], [16 + s * 7.35, LEN - 3], [16 + s * 7.0, LEN]], 0.42, red(), { n: [s * 0.3, -0.1] }); }
  trim(cv, [[8.9, LEN - 0.3], [11.2, LEN + 0.05], [13.6, LEN - 0.4], [16, LEN], [18.2, LEN - 0.4], [20.6, LEN + 0.05], [23.1, LEN - 0.3]], id, gold(), 0.2);
}
function capeBack(cv) {
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[10.3, 20.8], [21.7, 20.8], [22.6, 23.4], [23.2, LEN - 3], [22.9, LEN], [20.6, LEN + 0.5], [18.3, LEN + 0.05], [16, LEN + 0.55], [13.7, LEN + 0.05], [11.4, LEN + 0.5], [9.1, LEN], [8.8, LEN - 3], [9.4, 23.4]], red(), { cx: 0.72, cy: 0.25 });
  // ひだ（谷は くらく、山は あかるく）
  for (const [x, d, w] of [[-5.1, 0.42, 0.3], [-2.5, 0.52, 0.34], [0.2, 0.42, 0.26], [2.7, 0.55, 0.36], [5.1, 0.45, 0.3]]) {
    const p = bez([16 + x * 0.55, 23.4], [16 + x * 0.8, 28.5], [16 + x, LEN + 0.3], 6);
    cv.crease(p, w, -d, { parts: [id] });
    cv.crease(p.map(([a, b]) => [a - 0.62, b]), w * 0.9, d * 0.5, { parts: [id] });
    cv.crease(p.slice(3).map(([a, b]) => [a + 0.42, b]), w * 0.7, -d * 0.4, { parts: [id] });
  }
  for (const [a, b] of [[-3.8, -1.2], [3.9, 1.0]]) fold(cv, bez([16 + a, 21.8], [16 + (a + b) / 2, 23.2], [16 + b, 23.6]), id, 0.32);
  trim(cv, [[9.1, LEN - 0.35], [11.4, LEN + 0.12], [13.7, LEN - 0.3], [16, LEN + 0.18], [18.3, LEN - 0.3], [20.6, LEN + 0.12], [22.9, LEN - 0.35]], id, gold(), 0.24);
  // えりの おりかえし
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.poly([[11.2, 20.3], [20.8, 20.3], [21.6, 21.9], [19.2, 22.5], [16, 22.75], [12.8, 22.5], [10.4, 21.9]], red(), { cx: 0.7, cy: 0.5, bias: 0.06 });
  trim(cv, [[10.5, 21.75], [12.8, 22.3], [16, 22.55], [19.2, 22.3], [21.5, 21.75]], c, gold(), 0.18);
}
function capeSide(cv, P) {
  const X = P.X;
  // うらじ（まえの はし）
  cv.part({ ol: 'line' });
  const inn = cv.cur;
  cv.poly([[X(0.8), 21.0], [X(-2.6), 21.2], [X(-4.2), LEN - 3], [X(-3.8), LEN - 0.4], [X(-1.2), LEN - 1.6]], redIn(), { cx: 0.7 });
  void inn;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[X(1.0), 20.8], [X(-2.8), 21.0], [X(-4.4), 24.4], [X(-6.2), LEN - 4], [X(-7.6), LEN - 0.6], [X(-6.2), LEN + 0.15], [X(-4.6), LEN - 0.3], [X(-3.2), LEN + 0.1], [X(-2.0), LEN - 0.8]], red(), { cx: 0.8, cy: 0.25 });
  for (const [a, b, d] of [[-2.2, -3.5, 0.44], [-3.2, -5.4, 0.5]]) {
    const p = bez([X(a), 23.0], [X((a + b) / 2 - 0.2), 28.5], [X(b), LEN - 0.2], 6);
    cv.crease(p, 0.26, -d, { parts: [id] });
    cv.crease(p.map(([x, y]) => [x - 0.5, y]), 0.22, d * 0.5, { parts: [id] });
  }
  trim(cv, [[X(-7.5), LEN - 0.85], [X(-6.2), LEN - 0.2], [X(-4.6), LEN - 0.65], [X(-3.2), LEN - 0.25], [X(-2.0), LEN - 1.1]], id, gold(), 0.22);
}

// ───────────── よこの からだ ─────────────
function torsoSide(cv, P) {
  const X = P.X;
  cv.part({ ol: 'line' });
  cv.poly([[X(-3.0), 28.2], [X(2.7), 28.2], [X(2.6), 31.6], [X(-3.1), 31.6]], pants(), { cx: 0.8 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[X(1.5), 21.0], [X(-2.3), 21.0], [X(-3.2), 22.6], [X(-3.0), 26.0], [X(-2.8), 28.4], [X(-3.45), 31.9], [X(3.2), 31.9], [X(2.6), 28.4], [X(2.85), 25.2], [X(3.0), 23.4], [X(2.4), 21.8]], blue(), { cx: 0.82, cy: 0.3 });
  fold(cv, bez([X(-1.6), 25.6], [X(0.2), 27.0], [X(2.2), 27.6]), id, 0.34);
  fold(cv, bez([X(-2.6), 26.6], [X(-1.2), 27.6], [X(0.2), 28.2]), id, 0.26);
  for (const [a, b] of [[-1.8, -2.2], [0.2, 0.2], [1.8, 2.2]]) fold(cv, [[X(a), 29.8], [X(b), 31.7]], id, 0.4);
  trim(cv, [[X(-3.6), 31.45], [X(3.4), 31.45]], id, gold(), 0.24);
  // むねの 紋章（よこからは はしだけ）
  cv.part({ ol: 'line', clip: id });
  cv.poly([[X(1.7), 24.2], [X(3.3), 24.3], [X(3.3), 27.3], [X(2.4), 26.9], [X(1.75), 25.9]], gold(), { n: 'bevel', bw: 0.35 });
  cv.part({ ol: 'soft', clip: id });
  cv.ell(X(2.75), 25.7, 0.4, 0.62, gemR(), { bulge: 0.9 });
  // ベルト
  const y = 28.35, h = 1.35;
  cv.part({ ol: 'line' });
  const b = cv.cur;
  cv.poly([[X(-3.1), y], [X(2.85), y], [X(2.9), y + h], [X(-3.15), y + h]], leather(), { cx: 0.8, cy: 0.5 });
  stitch(cv, [[X(-2.8), y + h - 0.36], [X(2.2), y + h - 0.36]], b, '#d6aa72', 0.7);
  cv.part({ ol: 'line' });
  cv.poly([[X(2.1), y - 0.18], [X(3.05), y - 0.18], [X(3.05), y + h + 0.18], [X(2.1), y + h + 0.18]], gold(), { n: 'bevel', bw: 0.32 });
  neck(cv, P);
  // かたの マント
  cv.part({ ol: 'line' });
  const m = cv.cur;
  cv.poly([[X(1.8), 20.5], [X(-2.6), 20.5], [X(-3.9), 23.6], [X(-3.5), 25.5], [X(-1.0), 25.6], [X(1.5), 25.0], [X(2.9), 23.2]], red(), { cx: 0.75, cy: 0.45 });
  fold(cv, bez([X(1.9), 21.8], [X(-0.2), 23.0], [X(-2.6), 25.3]), m, 0.42);
  fold(cv, bez([X(1.2), 21.2], [X(-1.4), 21.8], [X(-3.4), 23.8]), m, 0.36);
  trim(cv, [[X(-3.5), 25.35], [X(-1.0), 25.45], [X(1.5), 24.85], [X(2.8), 23.2]], m, gold(), 0.2);
  cv.part({ ol: 'line' });
  cv.ell(X(2.3), 21.9, 0.8, 0.9, gold(), { bulge: 0.95 });
  cv.part({ ol: 'soft' });
  cv.ell(X(2.42), 21.9, 0.36, 0.44, gemR(), { bulge: 0.9 });
}

// ───────────── あたま ─────────────
function headPts(H) {
  const out = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    out.push([H.x + H.rx * c * (s > 0 ? 1 - 0.27 * s * s : 1), H.y + (s > 0 ? H.ry * 0.94 : H.ry) * s]);
  }
  return out;
}
function headFront(cv, H) {
  const { x, y, rx, ry } = H;
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const e = cv.cur;
    cv.ell(x + s * (rx - 0.1), y + 1.45, 1.15, 1.6, skin(), { bulge: 0.7 });
    cv.crease(bez([x + s * (rx + 0.45), y + 0.5], [x + s * (rx + 0.75), y + 1.5], [x + s * (rx + 0.1), y + 2.4], 5), 0.2, -0.75, { parts: [e] });
  }
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(headPts(H), skin(), { n: 'sphere', sph: [x - 1.0, y - 0.6, rx * 1.16, ry * 1.2], cx: 0.66, bias: 0.08 });
  return id;
}
function headBack(cv, H) {
  const { x, y, rx, ry } = H;
  cv.part({ ol: 'line' });
  cv.poly(headPts(H), skin(), { n: 'sphere', sph: [x - 1.0, y - 0.6, rx * 1.16, ry * 1.2], cx: 0.8 });
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(x + s * (rx - 0.1), y + 1.5, 1.1, 1.5, skin(), { bulge: 0.6 }); }
}
function headSide(cv, H) {
  const { y, rx, ry } = H, X = H.X;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const back = [];
  for (let i = 0; i <= 26; i++) { const t = -Math.PI / 2 - (i / 26) * Math.PI; back.push([X(Math.cos(t) * rx), y + Math.sin(t) * ry]); }
  // おでこ → はな → くち → あご（まるく やわらかい 横顔）
  const prof = [[X(-2.4), y + 5.8], [X(1.4), y + 6.75], [X(3.9), y + 6.8], [X(5.4), y + 6.25], [X(6.3), y + 5.3], [X(6.65), y + 4.75], [X(6.85), y + 4.3], [X(7.0), y + 3.85], [X(6.95), y + 3.4], [X(7.45), y + 3.0], [X(7.6), y + 2.6], [X(7.2), y + 2.0], [X(7.02), y + 1.2], [X(7.05), y + 0.2], [X(6.85), y - 1.2], [X(6.5), y - 2.6]];
  const top = [];
  for (let i = 0; i <= 10; i++) { const t = -Math.PI * 0.18 - (i / 10) * Math.PI * 0.32; top.push([X(Math.cos(t) * rx), y + Math.sin(t) * ry]); }
  const F = H.facing;
  cv.poly([...top, ...back.slice(1), ...prof], skin(), { n: 'sphere', sph: [X(0.4) - 0.8, y - 0.6, rx * 1.2, ry * 1.2], cx: 0.76, bias: F > 0 ? 0.1 : 0.04 });
  // みみ
  cv.part({ ol: 'line' });
  const e = cv.cur;
  cv.ell(X(-1.2), y + 1.5, 1.25, 1.7, skin(), { bulge: 0.55, bias: 0.05 });
  cv.crease(bez([X(-0.6), y + 0.5], [X(-2.0), y + 0.6], [X(-1.6), y + 2.4], 6), 0.2, -0.75, { parts: [e] });
  cv.crease([[X(-0.9), y + 1.4], [X(-1.2), y + 2.1]], 0.15, -0.4, { parts: [e] });
  return id;
}

// ───────────── かみ ─────────────
// つむじから 流れる すじ と、天使の わ（ひかりの おび）。すじで おびを ギザギザに きる
function hairTex(cv, H, view) {
  const k = cv.k;
  // もようの ざひょうは「よはく・からだの うごき」を ひいた あとの ドット
  const cx = 16, cy = 13.9;
  const F = view === 'side' ? H.facing : 1;
  return (ix, iy) => {
    let u = (ix / k - cx) / HEAD_S, v = (iy / k - cy) / HEAD_S;
    if (view === 'side') u = (u * F); // ＋: かおの ほう
    const ox = view === 'side' ? -0.6 : view === 'back' ? 0.2 : -0.3;
    const a = Math.atan2(u - ox, v + 8.6);
    const st = Math.sin(a * 31 + 1.4 * Math.sin(a * 9)) * 0.6 + Math.sin(a * 67 + 2.0) * 0.4;
    // ひかりの おび（まるい あたまに そって まがる）
    const lit = view === 'side' ? -F * 0.09 : -0.09; // ひだりが あかるい
    const bv = v + 6.0 - 0.055 * (u + 1) * (u + 1);
    const band = Math.abs(bv) < 0.62 + st * 0.62 ? 0.5 + lit * u : 0;
    const band2 = view === 'back' && Math.abs(v - 0.6 - 0.02 * u * u) < 0.5 + st * 0.8 ? 0.22 : 0;
    return st * 0.1 - 0.16 + Math.max(0, band) + band2;
  };
}
const sph = (H, su = -1.4) => ({ n: 'sphere', sph: [H.X(su * (H.facing0 ? 0 : 1)) - (H.facing0 ? 1.4 : 0), H.y - 2.6, H.rx + 2.0, H.ry + 2.2], cx: 0.95, nyMax: 0.42 });
// たば: ねもと → さき。1つの 部品として、ふちに せんが でる
function tuft(cv, H, p0, p1, p2, r0, tex, o = {}) {
  cv.part({ ol: o.ol || 'line', cast: o.cast !== false, clip: o.clip });
  const pts = bez(p0, p1, p2, 9), L = [], R = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, t = i / (pts.length - 1);
    const w = r0 * (t < 0.35 ? 0.82 + 0.5 * t : (1 - Math.pow((t - 0.35) / 0.65, 1.7)) * 0.995);
    L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  });
  const s = (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
  cv.poly(s([...L, ...R.reverse()]), hair(), { ...sph(H), tex, bias: o.bias || 0 });
  // まんなかの すじ（つや）
  const id = cv.cur;
  cv.crease(s(pts.slice(2, 8).map(([u, v]) => [u - 0.1, v])), 0.13, 0.2, { parts: [id] });
  return id;
}
function hairFront(cv, H) {
  const tex = hairTex(cv, H, 'front');
  const S = (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
  // よこの かみ（みみの まえ）
  for (const s of [-1, 1]) {
    tuft(cv, H, [s * 7.0, -3.6], [s * 7.9, 0.0], [s * 6.7, 3.9], 1.25, null, { bias: -0.05 });
    tuft(cv, H, [s * 6.4, -3.2], [s * 7.0, -0.4], [s * 6.0, 2.5], 0.95, null);
  }
  // あたま
  cv.part({ ol: 'line' });
  const right = [[0, -9.05], [3.0, -8.85], [5.6, -8.0], [7.4, -6.6], [8.2, -4.5], [8.35, -2.0], [8.15, 0.2], [7.5, 1.6], [7.0, 0.2], [6.2, -1.6]];
  const left = right.map(([u, v]) => [-u, v]).reverse();
  cv.poly(S([...left, ...right.slice(1), [4.0, -2.4], [0, -2.7], [-4.0, -2.4]]), hair(), { ...sph(H), tex });
  const id = cv.cur;
  for (const [a, b, c] of [[[0.6, -8.4], [3.6, -6.6], [5.0, -2.6]], [[-0.8, -8.4], [-3.4, -6.4], [-4.8, -2.6]], [[1.4, -8.2], [6.0, -6.4], [7.4, -1.6]], [[-1.4, -8.2], [-6.0, -6.2], [-7.4, -1.6]], [[0, -8.2], [0.6, -5.4], [0.4, -2.8]]]) cv.crease(S(bez(a, b, c)), 0.17, -0.3, { parts: [id] });
  // まえがみの たば（うしろの たば → まえの たば）
  const F = [
    [[4.8, -2.5], [5.7, -1.2], [4.7, 0.8], 1.1], [[-4.8, -2.5], [-5.9, -1.2], [-4.8, 0.9], 1.1],
    [[1.4, -3.0], [1.6, -1.6], [0.9, -0.5], 1.05], [[-2.2, -2.9], [-1.5, -1.4], [-1.6, -0.5], 1.0],
    [[2.8, -2.9], [3.7, -1.5], [2.9, 0.0], 1.15], [[-0.4, -3.0], [-0.9, -1.4], [-0.1, 0.35], 1.1], [[-3.2, -2.8], [-3.8, -1.4], [-3.0, 0.1], 1.15],
    [[6.0, -2.3], [6.8, -1.0], [6.2, 1.0], 0.85], [[-6.0, -2.3], [-6.9, -1.0], [-6.3, 1.1], 0.85],
  ];
  for (const [a, b, c, r] of F) tuft(cv, H, a, b, c, r, tex, { ol: 'line' });
}
function hairBack(cv, H) {
  const tex = hairTex(cv, H, 'back');
  const S = (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
  // すその たば（下の だん）
  for (const [x, y, r] of [[-6.6, 4.6, 1.2], [6.6, 4.6, 1.2], [-4.5, 6.0, 1.35], [4.5, 6.0, 1.35], [-2.0, 6.7, 1.3], [2.1, 6.7, 1.3], [0.1, 6.3, 1.2]]) tuft(cv, H, [x * 0.92, 0.0], [x * 1.04, 3.0], [x * 0.92, y], r, null, { bias: -0.12 });
  cv.part({ ol: 'line' });
  const right = [[0, -9.05], [3.0, -8.85], [5.6, -8.0], [7.4, -6.6], [8.25, -4.5], [8.4, -2.0], [8.2, 0.6], [7.5, 2.4], [5.5, 3.4], [2.8, 3.8], [0, 3.9]];
  cv.poly(S([...right.map(([u, v]) => [-u, v]).reverse(), ...right.slice(1)]), hair(), { ...sph(H), tex, nyMax: 0.6 });
  const id = cv.cur;
  for (const u of [-6.4, -3.9, -1.3, 1.3, 3.9, 6.4]) cv.crease(S(bez([u * 0.12 + 0.2, -7.6], [u * 0.8, -5.0], [u, 3.2])), 0.17, -0.3, { parts: [id] });
  // 上の だんの たば
  for (const [x, y, r] of [[-7.0, 2.6, 1.15], [7.0, 2.6, 1.15], [-5.0, 4.2, 1.4], [5.1, 4.2, 1.4], [-2.7, 4.9, 1.4], [2.7, 4.9, 1.4], [0, 4.6, 1.35]]) tuft(cv, H, [x * 0.9, -2.8], [x * 1.05, 0.8], [x * 0.98 + 0.2, y], r, tex, { ol: 'line' });
  // つむじ
  cv.crease(S(arc(0.2, -7.2, 1.0, 0.7, -200, 60, 8)), 0.17, -0.35, { parts: [id] });
}
function hairSide(cv, H) {
  const tex = hairTex(cv, H, 'side');
  const S = (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
  // えりあしの たば
  for (const [a, b, c, r] of [[[-6.4, 0.6], [-8.4, 3.0], [-7.4, 5.8], 1.35], [[-4.8, 1.0], [-6.4, 4.0], [-5.4, 6.2], 1.3], [[-3.4, 0.6], [-4.4, 3.2], [-3.7, 5.2], 1.1]]) tuft(cv, H, a, b, c, r, null, { bias: -0.08 });
  cv.part({ ol: 'line' });
  const pts = [[6.2, -2.7], ...arc(-0.6, -0.4, 8.2, 8.6, -48, -180, 16), [-8.7, 1.6], [-8.2, 3.2], [-6.4, 3.6], [-4.4, 2.8], [-3.0, 1.0], [-2.4, -0.8], [-0.6, -0.2], [0.8, 0.0], [2.0, -1.2], [4.4, -2.4]];
  cv.poly(S(pts), hair(), { ...sph(H), tex });
  const id = cv.cur;
  for (const [a, b, c] of [[[-0.8, -8.2], [2.6, -6.8], [4.8, -3.0]], [[-1.2, -8.2], [0.8, -5.4], [1.2, -1.6]], [[-1.6, -8.2], [-4.2, -4.4], [-5.6, 2.6]], [[-1.4, -8.2], [-2.2, -4.2], [-3.2, 0.2]], [[-1.8, -8.0], [-6.6, -5.0], [-7.6, 1.4]]]) cv.crease(S(bez(a, b, c)), 0.17, -0.3, { parts: [id] });
  // うしろへ 流れる たば
  for (const [a, b, c, r] of [[[-5.6, -3.0], [-8.6, 0.6], [-8.3, 3.9], 1.4], [[-3.8, -2.6], [-6.4, 1.0], [-6.2, 4.5], 1.4]]) tuft(cv, H, a, b, c, r, tex);
  // もみあげ・まえがみ
  tuft(cv, H, [0.4, -2.0], [1.4, 0.0], [0.4, 3.0], 1.05, tex);
  tuft(cv, H, [2.0, -2.4], [2.8, -0.8], [1.8, 1.5], 0.95, tex);
  tuft(cv, H, [3.8, -2.7], [4.7, -1.2], [4.0, 0.7], 1.05, tex);
  tuft(cv, H, [6.3, -2.9], [7.3, -1.6], [6.9, 0.3], 0.75, null, { bias: -0.14 });
  tuft(cv, H, [5.2, -2.8], [6.2, -1.3], [5.6, 0.8], 1.05, tex);
}

// サークレット（金の 厚み・ほり・宝石）
function circlet(cv, H, view) {
  const S = (q) => q.map(([u, v]) => [H.X(u), H.y + v]);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (view === 'side') cv.poly(S([[7.05, -3.55], [6.9, -2.35], [-8.75, -1.75], [-8.75, -2.9]]), gold(), { n: 'bevel', bw: 0.42, bs: 0.95 });
  else cv.poly(S([[-8.35, -3.1], ...arc(0, -2.65, 8.3, 1.3, 188, 352, 14), [8.35, -3.1], [8.35, -1.95], ...arc(0, -1.4, 8.3, 1.3, 352, 188, 14), [-8.35, -1.95]]), gold(), { n: 'bevel', bw: 0.42, bs: 0.95 });
  // ほりこんだ すじと、ひかりの あたる 所
  const midL = view === 'side' ? S([[6.4, -2.95], [-8.6, -2.33]]) : S(arc(0, -2.05, 8.1, 1.3, 190, 350, 14));
  cv.crease(midL, 0.13, -0.5, { parts: [id] });
  if (view === 'side') cv.glaze(H.X(H.facing > 0 ? -3.0 : 3.6), H.y - 2.85, 1.5, 0.5, '#fffbe6', 0.7, { parts: [id] });
  else { cv.glaze(H.X(-4.6), H.y - 3.0, 1.5, 0.55, '#fffbe6', 0.75, { parts: [id], rot: -0.12 }); cv.glaze(H.X(4.9), H.y - 2.9, 0.7, 0.4, '#fff4c8', 0.5, { parts: [id] }); }
  if (view === 'back') return;
  const gx = view === 'side' ? 5.9 : 0, sx = view === 'side' ? 0.66 : 1, y = -3.45;
  cv.part({ ol: 'line' });
  cv.poly(S([[0, -2.15], [1.0, -0.75], [1.75, 0.15], [0.85, 0.95], [0, 1.65], [-0.85, 0.95], [-1.75, 0.15], [-1.0, -0.75]].map(([u, v]) => [gx + u * sx, y + v])), gold(), { n: 'bevel', bw: 0.5, bs: 0.95 });
  cv.part({ ol: 'line' });
  cv.ell(H.X(gx), H.y + y - 0.1, 0.82 * sx, 1.0, gemR(), { bulge: 1 });
  const g = cv.cur;
  cv.glaze(H.X(gx) + 0.22, H.y + y + 0.35, 0.4 * sx, 0.36, '#ff9a8a', 0.6, { parts: [g] });
  cv.part({ ol: 'none', cast: false });
  const hx = cv.X(H.X(gx) - 0.28 * sx), hy = cv.Y(H.y + y - 0.5);
  cv.px(hx, hy, '#ffffff'); cv.px(hx - 1, hy, '#ffffff'); cv.px(hx, hy - 1, '#ffffff'); cv.px(hx - 1, hy + 1, '#ffd8d4');
}

// ───────────── 剣・盾 ─────────────
function sword(cv, P0, A0) {
  const a = (P0.side ? (P0.facing > 0 ? -52 : 232) : P0.back ? -47 : -110) * D;
  const c = Math.cos(a), s = Math.sin(a), [hx, hy] = A0.hand;
  // えの よこ 1.2ばいを うちけす（むきで 太さが かわらない ように）
  const F = (q) => q.map(([u, v]) => [hx + (u * c - v * s) / BODY_SX, hy + u * s + v * c]);
  const nb = [-s, c], L = 14.2;
  const lit = nb[0] * -0.48 + nb[1] * -0.62 > 0 ? 1 : -1; // v＋ が ひかりの がわ なら 1
  // 柄（革ひもの まき）
  cv.part({ ol: 'line' });
  let id = cv.cur;
  cv.poly(F([[-2.0, -0.55], [1.5, -0.55], [1.5, 0.55], [-2.0, 0.55]]), leather(), { n: [-0.1, -0.2] });
  for (let i = -1.7; i < 1.5; i += 0.62) cv.crease(F([[i, -0.6], [i + 0.35, 0.6]]), 0.13, -0.5, { parts: [id] });
  cv.part({ ol: 'line' });
  cv.ell(...F([[-2.65, 0]])[0], 0.95 / BODY_SX * 1.1, 0.98, gold(), { bulge: 0.95 });
  cv.part({ ol: 'soft' });
  cv.ell(...F([[-2.65, 0]])[0], 0.42, 0.48, gemR(), { bulge: 0.9 });
  // やいば: しのぎを さかいに あかるい 面と くらい 面・はの ひかり
  const w = 1.42, tip = L;
  const half = (k) => [[1.9, 0], [1.9, w * k], [tip - 2.4, w * k * 0.92], [tip - 0.9, w * k * 0.5], [tip, 0]];
  cv.part({ ol: 'line' });
  id = cv.cur;
  cv.poly(F([...half(1), ...half(-1).reverse()]), steel(), { n: [0, 0] });
  cv.part({ ol: 'none', cast: false, clip: id });
  cv.poly(F(half(lit)), steel(), { n: [-0.42, -0.55] });
  const l1 = cv.cur;
  cv.part({ ol: 'none', cast: false, clip: id });
  cv.poly(F(half(-lit)), steel(), { n: [0.32, 0.36] });
  const l2 = cv.cur;
  // は（ふちの 光）・樋・うつりこみ
  cv.crease(F([[2.2, w * 0.86 * lit], [tip - 2.4, w * 0.78 * lit], [tip - 0.5, 0.2 * lit]]), 0.15, 0.6, { parts: [l1] });
  cv.crease(F([[2.2, -w * 0.86 * lit], [tip - 2.4, -w * 0.78 * lit], [tip - 0.6, -0.2 * lit]]), 0.14, 0.55, { parts: [l2] });
  cv.crease(F([[2.2, 0], [tip - 3.6, 0]]), 0.22, -0.45, { parts: [l1, l2] });
  for (const u of [5.0, 8.6]) cv.crease(F([[u, w * lit], [u + 1.3, 0]]), 0.26, 0.4, { parts: [l1] });
  cv.crease(F([[7.0, 0], [8.2, -w * lit]]), 0.3, 0.32, { parts: [l2] });
  // つば
  cv.part({ ol: 'line' });
  cv.poly(F([[1.35, -2.6], [1.0, -3.3], [1.7, -3.7], [2.5, -3.2], [2.35, -2.2], [2.55, -0.9], [3.1, 0], [2.55, 0.9], [2.35, 2.2], [2.5, 3.2], [1.7, 3.7], [1.0, 3.3], [1.35, 2.6], [1.15, 0]]), gold(), { n: 'bevel', bw: 0.42, bs: 0.9 });
  cv.part({ ol: 'soft' });
  cv.ell(...F([[1.95, 0]])[0], 0.5, 0.58, gemR(), { bulge: 0.95 });
}
function shieldPts(cx, cy, sx, z = 1) {
  const w = 3.5 * z, h = 4.3 * z;
  return [[-w, -h * 0.82], [-w * 0.5, -h * 0.94], [0, -h * 1.05], [w * 0.5, -h * 0.94], [w, -h * 0.82], [w * 0.99, h * 0.08], [w * 0.72, h * 0.58], [w * 0.34, h * 0.88], [0, h * 1.08], [-w * 0.34, h * 0.88], [-w * 0.72, h * 0.58], [-w * 0.99, h * 0.08]].map(([u, v]) => [cx + u * sx, cy + v]);
}
function shield(cv, P0, A0) {
  let cx = (A0.el[0] + A0.wr[0]) / 2, cy = (A0.el[1] + A0.wr[1]) / 2 + 0.6;
  const sx = P0.side ? 0.78 : 0.92;
  if (P0.back) { cx = 16 + A0.s * 5.9; cy = 28.2; } else if (!P0.side) cx += A0.s * 0.9;
  const pts = shieldPts(cx, cy, sx);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P0.back || (P0.side && !A0.near)) {
    cv.poly(pts, wood(), { n: 'sphere', cx: 0.4, cy: 0.4 });
    for (const u of [-2.1, -0.7, 0.7, 2.1]) cv.crease([[cx + u * sx, cy - 4.4], [cx + u * sx, cy + 4.2]], 0.14, -0.4, { parts: [id] });
    trim(cv, [...pts, pts[0]], id, steel(), 0.5);
    cv.part({ ol: 'line' });
    cv.poly([[cx - 2.4 * sx, cy - 0.6], [cx + 2.4 * sx, cy - 0.6], [cx + 2.4 * sx, cy + 0.6], [cx - 2.4 * sx, cy + 0.6]], leather(), { cx: 0.6, cy: 0.4 });
    for (const s of [-1, 1]) { cv.part({ ol: 'soft' }); cv.ell(cx + s * 2.2 * sx, cy, 0.32, 0.36, gold(), { bulge: 0.9 }); }
    return;
  }
  // ふち（鋼）→ 青い 面 → 金の すじ → 紋章
  cv.poly(pts, steel(), { n: 'bevel', bw: 0.7, bs: 1 });
  cv.glaze(cx - 2.6 * sx, cy - 3.4, 1.2, 0.8, '#ffffff', 0.6, { parts: [id] });
  cv.part({ ol: 'line' });
  const f = cv.cur;
  cv.poly(shieldPts(cx, cy, sx, 0.78), blue(), { n: 'sphere', cx: 0.72, cy: 0.62 });
  cv.glaze(cx - 1.2 * sx, cy - 1.5, 0.8, 1.8, '#d4ecff', 0.42, { parts: [f], rot: 0.35 });
  const q = shieldPts(cx, cy, sx, 0.72);
  trim(cv, [...q, q[0]], f, gold(), 0.17);
  crest(cv, cx, cy + 0.05, sx * 0.95);
  for (const [u, v] of [[-3.05, -3.2], [3.05, -3.2], [0, 4.1], [-3.05, 0.4], [3.05, 0.4]]) { cv.part({ ol: 'none' }); cv.ell(cx + u * sx * 0.98, cy + v, 0.28, 0.3, gold(), { bulge: 0.95 }); }
}

// ───────────── くみたて ─────────────
// equip: { sword, shield }  M: { act, t, blink }  F: { face, expr }
export function paintHeroFine(equip, dir, motion, F, basePose) {
  const cv = new FineCanvas(marginOf(motion.act));
  const mo = startMotion(motion, dir, false, RES, basePose);
  const P = mo.P, P0 = mo.P0;
  const G = (g, A, L) => mo.group(cv, g, A, L);
  const swordArm = P.arms.find((a) => a.right), shieldArm = P.arms.find((a) => !a.right);
  if (equip?.sword) P.carry(swordArm, false);
  // うしろむき: 剣と 盾は からだの むこうに かまえる（さきに かいて からだで かくす）
  const held = P.back ? P.arms.filter((A) => (A === swordArm ? equip?.sword : equip?.shield)) : [];
  for (const A of held) {
    const r = mo.restArm(A), sw = A === swordArm;
    r.hand = [16 + r.s * (sw ? 2.6 : 4.4), sw ? 26.8 : 27.8];
    r.el = [r.sh[0] + r.s * 0.75, 26.0];
    r.wr = lerp(r.el, r.hand, 0.72);
    mo.hold(A, r, sw);
  }
  const H = { x: P.head.x, y: P0.head.y, rx: P.head.rx, ry: P.head.ry, facing: P.facing || 1, facing0: P.side ? P.facing : 0, X: P.side ? (u) => P.head.x + u * P.facing : (u) => P.head.x + u };
  const body = () => { cv.xf(BODY_SX, 1, 16, 21); G('torso'); };
  const head = () => { cv.xf(HEAD_S, HEAD_S, H.x, H.y, null); G('head'); };
  const hands = (A) => {
    const sw = A === swordArm && equip?.sword;
    if (sw) { G('weapon', A); sword(cv, P0, mo.restArm(A)); G('torso'); }
    hand(cv, A, P, !!sw);
    if (A === shieldArm && equip?.shield) { G('shield', A); shield(cv, P0, mo.restArm(A)); G('torso'); }
  };
  const face = (layer) => drawFineFace(cv, H, layer, { ...(F || {}), b: motion.blink || 0, skin: R_.skin });
  body();
  if (P.side) {
    const [far, near] = P.arms;
    arm(cv, far, P);
    hands(far);
    leg(cv, G, P.legs[0], P);
    G('cape'); capeSide(cv, P); G('torso');
    leg(cv, G, P.legs[1], P);
    torsoSide(cv, P);
    head();
    headSide(cv, H);
    face('face');
    G('hair'); hairSide(cv, H); G('head');
    face('brow');
    circlet(cv, H, 'side');
    body();
    arm(cv, near, P);
    hands(near);
  } else if (P.back) {
    for (const A of held) { arm(cv, A, P); hands(A); }
    for (const L of P.legs) leg(cv, G, L, P);
    torsoFront(cv, P);
    beltFront(cv, P);
    for (const A of P.arms) arm(cv, A, P, held.includes(A));
    G('cape'); capeBack(cv); G('torso');
    head();
    headBack(cv, H);
    G('hair'); hairBack(cv, H); G('head');
    circlet(cv, H, 'back');
    body();
    for (const A of P.arms) if (!held.includes(A)) hands(A);
  } else {
    G('cape'); capeFront(cv); G('torso');
    for (const L of P.legs) leg(cv, G, L, P);
    torsoFront(cv, P);
    beltFront(cv, P);
    mantleFront(cv);
    neck(cv, P);
    for (const A of P.arms) arm(cv, A, P);
    head();
    headFront(cv, H);
    face('face');
    G('hair'); hairFront(cv, H); G('head');
    face('brow');
    circlet(cv, H, 'front');
    body();
    P.arms.forEach(hands);
  }
  const img = cv.done();
  img.grip = mo.grip;
  return img;
}
void TH;
