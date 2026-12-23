// 第139回 幻の主（SS 10ぴき）の どうぐ: 体の 中の 星空・銀河、ふちの 光、大きい 絵の 登録
//   絵 … mon-fine-nushi.js（銀河ぷるりん・大狼・島ガメ・千年桜・鏡の魔王）・mon-fine-nushi2.js（大鳥・骨くじら・キズナオー・星渡り・ふたご竜）
import { MonGlow, mixC } from './mon-fine-kit.js';
import { hex } from './hero-raster.js';
import { scaled, scaledFx } from './mon-fine-d3.js';

const TAU = Math.PI * 2, clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const h2 = (x, y) => { let v = Math.imul(x * 374761393 + y * 668265263, 1274126177); v ^= v >>> 13; return ((Math.imul(v, 1103515245) >>> 8) & 4095) / 4095; };
// 登録: big（mon-fine-bd.js）と おなじで、ふちの 光 rim: [色, 外の 線の こさ, 内がわの こさ] を くわえた もの。z … 絵を わくに 合わせて 大きく する ばい
export const nushi = (size, k, o) => { const q = k * (o.z || 1), ov = o.over ? scaledFx(q, o.over) : null; return { size, u: 2 * k, pad: o.pad, kind: o.kind, paint: scaled(q, o.paint), ...(o.under ? { under: scaledFx(q, o.under) } : {}), over: (g, S) => { ov?.(g, S); rim(g, o.rim[0], { a: o.rim[1], b: o.rim[2] }); } }; };

// ───── 体の 中の 宇宙。もようは はじめに 1回だけ 作り、コマごとに 引いて くるだけ（はやい）
const LUT = new Map(), memo = (k, f) => { let v = LUT.get(k); if (!v) LUT.set(k, v = f()); return v; };
const ramp = (cols, n = 64) => memo(cols.join() + n, () => { const v = new Int32Array(n); for (let i = 0; i < n; i++) { const u = i / (n - 1) * (cols.length - 1), j = Math.min(cols.length - 2, Math.floor(u)); v[i] = hex(mixC(cols[j], cols[j + 1], u - j)); } return v; });
const GN = 256; // うずの 銀河（うで 3本）: こさ 0〜255 と まんなかからの とおさ
const spiral = () => memo('spiral', () => { const d = new Uint8Array(GN * GN), r8 = new Uint8Array(GN * GN); for (let y = 0; y < GN; y++) for (let x = 0; x < GN; x++) { const u = (x + 0.5) / GN * 2 - 1, v = (y + 0.5) / GN * 2 - 1, r = Math.hypot(u, v), i = y * GN + x; if (r >= 1) continue; const th = Math.atan2(v, u), w = 0.5 + 0.5 * Math.cos(3 * (th - 2 * Math.log(r + 0.12))), lane = 0.5 + 0.5 * Math.cos(3 * (th - 2 * Math.log(r + 0.12)) + 1.5), n = h2(x >> 2, y >> 2) * 0.5 + h2(x >> 1, y >> 1) * 0.5; r8[i] = r * 255; d[i] = 255 * clamp(((w ** (1.4 + r * 1.4)) * 1.24 + 0.16 - lane ** 4 * 0.2) * (1 - r) ** 0.36 * (0.8 + n * 0.42) + Math.exp(-((r / 0.15) ** 2)) * 1.2); } return { d, r8 }; });
const SN = 256; // 星雲の もやと 星（くりかえしても つぎ目が ない）
const sky = () => memo('sky', () => { const neb = new Int8Array(SN * SN), st = new Uint8Array(SN * SN), W = (x, y) => { const a = x / SN * TAU, b = y / SN * TAU; return (Math.sin(a * 2 + 1.7 * Math.sin(b * 2 + 1)) + Math.sin(b * 3 - a + 1.3 * Math.sin(a * 3))) * 0.42 + Math.sin(a * 5 + b * 4 + 2 * Math.sin(b * 2)) * 0.2; }; for (let y = 0; y < SN; y++) for (let x = 0; x < SN; x++) { const i = y * SN + x, q = h2(x + 7, y + 3); neb[i] = 120 * Math.max(-1, Math.min(1, W(x, y))); if (q > 0.9905) st[i] = 1 + Math.floor(h2(y, x) * 254); } for (let n = 0; n < 26; n++) { const x = 6 + Math.floor(h2(n, 91) * 240), y = 6 + Math.floor(h2(n, 57) * 240), v = 1 + Math.floor(h2(n, 13) * 254); for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) st[(y + b) * SN + x + a] = v; } return { neb, st }; });
const mixN = (a, b, k) => { const r = (a >> 16) & 255, g = (a >> 8) & 255, l = a & 255; return ((r + (((b >> 16) & 255) - r) * k) << 16) | ((g + (((b >> 8) & 255) - g) * k) << 8) | (l + ((b & 255) - l) * k); };
// 絵の ざひょう → 画素。{X0, Y0, q}: x = (ix + .5 - X0) * q
const toPx = (cv) => { const T = cv.T, k = cv.k * (T ? T.sx : 1); return { X0: cv.tx(0) * cv.k, Y0: ((T ? T.ay || 0 : 0) + cv.oy) * cv.k, k }; };
// o: { base: 色の だん（くらい→あかるい）, neb: [色, 色, こさ], t, dim（星を へらす 0〜1）, gal: { c, R, q, tilt, rot, gain, cols }, box: [x0, y0, x1, y1], ox, oy（もようの ずれ） }
export function cosmos(cv, ids, o) {
  const set = new Uint8Array(cv.parts.length + 1); for (const i of Array.isArray(ids) ? ids : [ids]) set[i] = 1;
  const { X0, Y0, k } = toPx(cv), { w, h, m, pt, lum, fix } = cv, B = ramp(o.base), nb = o.neb || ['#6a3ac8', '#2a6ad8', 0.5], NA = hex(nb[0]), NB = hex(nb[1]), np = nb[2], { neb, st } = sky(), G = o.gal, bx = o.box, a = bx ? Math.max(0, Math.round(X0 + bx[0] * k)) : 0, b = bx ? Math.min(w - 1, Math.round(X0 + bx[2] * k)) : w - 1, c = bx ? Math.max(0, Math.round(Y0 + bx[1] * k)) : 0, d = bx ? Math.min(h - 1, Math.round(Y0 + bx[3] * k)) : h - 1;
  let D, R8, C, gx, gy, cs, sn, kv, gain; if (G) { ({ d: D, r8: R8 } = spiral()); C = ramp(G.cols || ['#ffffff', '#fff2c0', '#ffc890', '#ff86c0', '#c070ff', '#7a7aff', '#58b8ff', '#58e0ff']); gx = X0 + G.c[0] * k; gy = Y0 + G.c[1] * k; const f = GN / 2 / (G.R * k), ct = Math.cos(G.tilt), s0 = Math.sin(G.tilt), cr = Math.cos(-G.rot), sr = Math.sin(-G.rot); /* かたむけ → つぶれを もどす → 回す */ cs = (cr * ct + sr * s0 / G.q) * f; sn = (cr * s0 - sr * ct / G.q) * f; kv = [(sr * ct - cr * s0 / G.q) * f, (sr * s0 + cr * ct / G.q) * f]; gain = G.gain || 1; }
  const T = Math.round((o.t || 0) * 256), sinT = memo('sin', () => Float32Array.from({ length: 256 }, (_, i) => 0.62 + 0.38 * Math.sin(i / 256 * TAU))), ox = Math.round((o.ox || 0) * k - X0) + 4096, oy = Math.round((o.oy || 0) * k - Y0) + 4096, dim = 255 * (o.dim || 0);
  for (let iy = c; iy <= d; iy++) for (let ix = a, i = iy * w + a; ix <= b; ix++, i++) {
    if (m[i] < 0 || !set[pt[i]]) continue;
    const ck = (ix + iy) & 1, L = lum[i]; let v = B[Math.max(0, Math.min(63, Math.floor((L * 0.5 + 0.5) * 21 + ck * 0.4) * 3))];
    const s = ((iy + oy) & 255) * 256 + ((ix + ox) & 255), n = neb[s], z = Math.floor(Math.abs(n) / 17 + ck * 0.5) / 7; if (z > 0) v = mixN(v, n > 0 ? NA : NB, z * np);
    let q = st[s];
    if (G) { const dx = ix - gx, dy = iy - gy, u = (dx * cs + dy * sn + 128) | 0, y = (dx * kv[0] + dy * kv[1] + 128) | 0; if (u >= 0 && u < GN && y >= 0 && y < GN) { const j = y * GN + u, e = Math.min(1, Math.floor(D[j] / 255 * gain * 9 + ck * 0.5) / 9); if (e > 0) { v = mixN(v, C[R8[j] >> 2], e); if (q && e > 0.7) q = 0; } } }
    if (q > dim) v = mixN(v, 0xffffff, sinT[(q + T) & 255]);
    fix[i] = v;
  }
}
// cosmos の 上の つや（fix の 色に まぜる だ円）
export function sheen(cv, id, p, rx, ry, col, a, rot = 0) {
  const { X0, Y0, k } = toPx(cv), c = hex(col), R = Math.max(rx, ry) * k, x0 = X0 + p[0] * k, y0 = Y0 + p[1] * k, cs = Math.cos(rot) / k, sn = Math.sin(rot) / k;
  for (let y = Math.max(0, Math.floor(y0 - R)); y <= Math.min(cv.h - 1, y0 + R); y++) for (let x = Math.max(0, Math.floor(x0 - R)), i = y * cv.w + x; x <= Math.min(cv.w - 1, x0 + R); x++, i++) { if (cv.pt[i] !== id || cv.m[i] < 0 || cv.fix[i] < 0) continue; const dx = x - x0, dy = y - y0, d = ((dx * cs + dy * sn) / rx) ** 2 + ((-dx * sn + dy * cs) / ry) ** 2; if (d < 1) cv.fix[i] = mixN(cv.fix[i], c, a * (d < 0.4 ? 1 : d < 0.72 ? 0.7 : 0.36)); }
}
// ───── 手ざわり: 明るさ（lum）だけを こまかく ゆらす。fur … 毛なみ（むき a）、leaf … 花・葉の あつまり、rock … ごつごつ
const TN = 128, vn = (x, y, w, h, s) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, e = u * u * (3 - 2 * u), f = v * v * (3 - 2 * v), g = (a, b) => h2(((a % w) + w) % w + s * 71, ((b % h) + h) % h + s * 13); return (g(X, Y) * (1 - e) + g(X + 1, Y) * e) * (1 - f) + (g(X, Y + 1) * (1 - e) + g(X + 1, Y + 1) * e) * f; };
const TILES = {
  fur: () => { const d = new Int8Array(TN * TN); for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { const b = vn(x / 16, y / 16, 8, 8, 5) * 2, v = vn(x / 4 + b, y / 21.34, 32, 6, 1) * 0.62 + vn(x / 2 + b, y / 10.67, 64, 12, 2) * 0.38; d[y * TN + x] = Math.max(-127, Math.min(127, (v - 0.5) * 300)); } return d; },
  leaf: () => { const d = new Int8Array(TN * TN), C = 12, q = TN / C; for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { let b = 9, bv = 0, bx = 0; const X = Math.floor(x / q), Y = Math.floor(y / q); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = ((X + i) % C + C) % C, c = ((Y + j) % C + C) % C, px = X + i + 0.2 + h2(a, c + 50) * 0.6, py = Y + j + 0.2 + h2(a + 50, c) * 0.6, dx = x / q - px, dy = y / q - py, th = Math.atan2(dy, dx), r = Math.hypot(dx, dy) / (0.8 + 0.2 * Math.cos(5 * th + h2(a, c) * 6)); if (r < b) { b = r; bv = h2(a + 9, c + 4); bx = -dx * 0.7 - dy; } } d[y * TN + x] = Math.max(-127, Math.min(127, (bv - 0.5) * 90 + bx * 90 - (b > 0.56 ? 70 : 0) + (b < 0.12 ? -60 : 0))); } return d; },
  rock: () => { const d = new Int8Array(TN * TN); for (let y = 0; y < TN; y++) for (let x = 0; x < TN; x++) { const b = vn(x / 32, y / 32, 4, 4, 3) * 3, v = vn(x / 10.67 + b, y / 5.33, 12, 24, 4) * 0.6 + vn(x / 4, y / 4, 32, 32, 6) * 0.4; d[y * TN + x] = Math.max(-127, Math.min(127, (v - 0.5) * 280)); } return d; },
};
export function texture(cv, ids, kind, amp, o = {}) {
  const D = memo(`t-${kind}`, TILES[kind]), set = new Uint8Array(cv.parts.length + 1); for (const i of Array.isArray(ids) ? ids : [ids]) set[i] = 1;
  const { X0, Y0, k } = toPx(cv), { w, h, m, pt, lum, fix } = cv, s = 4 / (k * (o.s || 1)), cs = Math.cos(o.a || 0) * s, sn = Math.sin(o.a || 0) * s, bx = o.box, a = bx ? Math.max(0, Math.round(X0 + bx[0] * k)) : 0, b = bx ? Math.min(w - 1, Math.round(X0 + bx[2] * k)) : w - 1, c = bx ? Math.max(0, Math.round(Y0 + bx[1] * k)) : 0, d = bx ? Math.min(h - 1, Math.round(Y0 + bx[3] * k)) : h - 1, q = amp / 127, ox = X0 + (o.p ? o.p[0] : 0) * k, oy = Y0 + (o.p ? o.p[1] : 0) * k;
  for (let y = c; y <= d; y++) for (let x = a, i = y * w + a; x <= b; x++, i++) if (m[i] >= 0 && fix[i] < 0 && set[pt[i]]) { const u = ((x - ox) * cs + (y - oy) * sn + 4096) & 127, v = ((y - oy) * cs - (x - ox) * sn + 4096) & 127; lum[i] += D[v * TN + u] * q; }
}
// 鏡・ガラス: ななめの 明るい すじが ながれる。cols … 6色（くらい→あかるい）、ph … すじの いち（0〜1で ひと回り）
export function glassy(cv, id, cols, ph, o = {}) {
  const C = ramp(cols, 32), { X0, Y0, k } = toPx(cv), { w, h, m, pt, lum, fix } = cv, bx = o.box, a = bx ? Math.max(0, Math.round(X0 + bx[0] * k)) : 0, b = bx ? Math.min(w - 1, Math.round(X0 + bx[2] * k)) : w - 1, c = bx ? Math.max(0, Math.round(Y0 + bx[1] * k)) : 0, d = bx ? Math.min(h - 1, Math.round(Y0 + bx[3] * k)) : h - 1, W = (o.w || 30) * k, cx = X0 + (o.c ? o.c[0] : 0) * k, cy = Y0 + (o.c ? o.c[1] : 0) * k, sk = o.sk ?? 0.62, bk = o.b ?? 1, gk = o.g ?? 0.16;
  const B = memo('band', () => { const v = new Float32Array(256); for (let i = 0; i < 256; i++) { const u = i / 256; v[i] = (u < 0.13 ? 0.42 : u < 0.17 ? 0.1 : u < 0.21 ? 0.36 : u < 0.5 ? 0.02 - (u - 0.21) * 0.5 : u < 0.54 ? 0.2 : -0.2 + (u - 0.54) * 0.4); } return v; });
  for (let y = c; y <= d; y++) for (let x = a, i = y * w + a; x <= b; x++, i++) if (m[i] >= 0 && pt[i] === id) { const u = (((x - cx) + (y - cy) * sk) / W - ph + 8) * 256 & 255, v = 0.44 + lum[i] * 0.4 + B[u] * bk - (y - cy) / W * gk; fix[i] = C[v <= 0 ? 0 : v >= 1 ? 31 : Math.floor(v * 31 + ((x + y) & 1) * 0.4)]; }
}
// 地めん（y）より 下を けす
export function trim(cv, y = 0) { const { Y0, k } = toPx(cv); for (let i = Math.max(0, Math.round(Y0 + y * k)) * cv.w; i < cv.m.length; i++) cv.m[i] = -1; }
// ふちの 光: いちばん 外の 線と、その 内がわ すこしを 明るく（暗い 夜の 背景で 黒い 体が しずまない）
//   over の 中で よぶ。col … 色、o.a … 外の 線、o.b … 内がわ、o.top … 上がわだけ 強く
export function rim(g, col, o = {}) {
  g.any = true;
  const c = hex(col), R = (c >> 16) & 255, G = (c >> 8) & 255, B = c & 255, a0 = o.a ?? 0.6, b0 = o.b ?? 0.32, n = o.n || 3;
  g.onto = (img, over) => {
    const { w, h, rgba: p } = img, px = new Uint32Array(p.buffer), D = new Uint8Array(w * h), solid = (i) => px[i] >= 0xff000000, tint = (i, d) => { const a = d <= 2 ? a0 : b0 * (1 - (d - 3) / n), z = i * 4; p[z] += (R - p[z]) * a; p[z + 1] += (G - p[z + 1]) * a; p[z + 2] += (B - p[z + 2]) * a; };
    let L = []; // 外がわ から じゅんに 1〜n
    for (let y = 1; y < h - 1; y++) for (let x = 1, i = y * w + 1; x < w - 1; x++, i++) if (solid(i) && !(solid(i - 1) && solid(i + 1) && solid(i - w) && solid(i + w))) { D[i] = 1; L.push(i); }
    for (let d = 1; d <= n; d++) { const N = []; for (const i of L) { if (d < n) for (const j of [i - 1, i + 1, i - w, i + w]) if (!D[j] && solid(j)) { D[j] = d + 1; N.push(j); } tint(i, d); } L = N; }
    return MonGlow.prototype.onto.call(g, img, over);
  };
}
