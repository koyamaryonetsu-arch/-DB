// 「フウラと飛ぶ」の 大鳥フウラの 部品を 描く（全部 計算。始めに 1回だけ 作って おぼえる）
//   どれも function*（少し ずつ 進む）。warmBird が 1コマに 数ミリ秒だけ 進める
//   羽 … 1まいを 2まい組（陰の 色 S・朝の 光の 色 L）。毎コマ、光の 当たり方で まぜる
//   体・首と 頭 … 小さな 立体を 1画素ずつ 計算して 焼く。頭は 首の むきごと（-1〜1 を HEADS まい）
import { cl, mix, mk } from './tennis-kit.js';

const st = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hx = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), m3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const h2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(h2(i, j), h2(i + 1, j), a), mix(h2(i, j + 1), h2(i + 1, j + 1), a), b); };
// 色（フウラの いつもの 色）
export const PAL = { white: ['#c2ccd6', '#faf9f4'], teal: ['#286a6c', '#7cc4ae'], pink: ['#a04c70', '#f0aebb'], sky: ['#345a8a', '#8db8d6'], deep: ['#24406c', '#6489b4'], gold: ['#9a6a2c', '#ffe08a'], beak: ['#946a3c', '#f4dc9c'], under: ['#8e9cb4', '#dfe4ea'] };
for (const k in PAL) PAL[k] = PAL[k].map(hx);
const SHADE = [0.6, 0.67, 0.86], LIT = [1.12, 1, 0.92]; // 陰（空の 青）と 光（朝焼け）

function* bake(w, h, fn, n = 2) { // fn(x, y) → [r, g, b, a]（L は 2つ目）
  const cs = []; for (let q = 0; q < n; q++) { const c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h); cs.push([c, x, im]); }
  for (let y = 0, i = 0; y < h; y++, yield) for (let x = 0; x < w; x++, i += 4) for (let q = 0; q < n; q++) { const p = fn(x, y, q), d = cs[q][2].data; if (!p) continue; d[i] = p[0] * 255; d[i + 1] = p[1] * 255; d[i + 2] = p[2] * 255; d[i + 3] = cl(p[3]) * 255; }
  for (const [, x, im] of cs) x.putImageData(im, 0, 0); return cs.map((q) => q[0]);
}
// ───── 羽 1まい ─────（根もとが 下の まん中・先が 上。はば 1 = 長さの r ばい）
//   o { col, tip 先の 色, tipAt, r 半ぶんの はば, asym じくの かたより, cut 先の とがり, sh 下に 落ちる 影, seed }
export function* feather(L, o) {
  const pad = 6, R = o.r * L, W = Math.ceil(R * 2 + pad * 2), H = Math.ceil(L + pad * 2), [d0, d1] = PAL[o.col], [t0, t1] = o.tip ? PAL[o.tip] : [d0, d1], sd = o.seed || 1, ax = o.asym || 0;
  const wd = (u) => (u < 0 || u > 1 ? 0 : (0.42 + 0.58 * st(0, 0.34, u)) * (1 - st(o.cut ?? 0.66, 1.01, u) ** 2) ** 0.55);
  const cs = yield* bake(W, H, (px, py, lit) => {
    const u = (H - pad - py) / L, bend = (o.bend || 0) * u * u, v = (px - W / 2) / R - bend, w = wd(u), side = v < ax ? -1 : 1, k = side < 0 ? (ax - v) / (ax + 1) : (v - ax) / (1 - ax); // k … じくから ふちへ 0〜1
    const ang = u * 1 - k * 0.16, slit = st(0.6, 1, k) * st(0.86, 1, vn(ang * 26 + sd * 7, side * 3 + sd)) * 0.5, edge = (w - Math.abs(v) - slit * w) * R; // ふちまでの 画素
    const a = st(-0.6, 0.9, edge); if (a <= 0) { if (!o.sh || u > 1.04) return null; const e2 = (wd(cl(u - 4 / L)) - Math.abs(v)) * R; return [0.05, 0.08, 0.2, st(-6, 0, e2) ** 1.6 * o.sh * st(0.2, 0.6, u)]; }
    const barb = vn(ang * 62 + sd * 3, k * 2.2 + side * 9) * 0.6 + vn(ang * 150, k * 3 + side * 5) * 0.4, tn = o.tip ? st((o.tipAt ?? 0.8) - 0.05, (o.tipAt ?? 0.8) + 0.05, u - k * 0.05 + (barb - 0.5) * 0.09) : 0;
    let q = 0.34 + 0.4 * st(0, 0.75, u) + (barb - 0.5) * 0.34 - 0.2 * st(0.5, 1, k) * (side > 0 ? 1 : 0.3) + 0.12 * (1 - k); const shaft = Math.exp(-(((v - ax) * R) ** 2) / (1.2 + 1.6 * (1 - u))) * (1 - st(0.7, 0.95, u)); q += shaft * 0.45;
    let c = m3(m3(d0, d1, cl(q)), m3(t0, t1, cl(q + 0.08)), tn); if (o.col === 'white') q = 0.72 + (q - 0.5) * 0.55; const lt = lit ? LIT : SHADE, rim = st(3.2, 0.6, edge) * (side < 0 || u > 0.86 ? 1 : 0.25) * (lit ? 0.5 : 0.16), ln = st(1.7, 0.2, edge) * (side > 0 ? 0.3 : 0.08);
    c = c.map((z, i) => { let y = z * lt[i]; y = mix(y, lit ? [1, 0.86, 0.74][i] : [0.74, 0.8, 0.98][i], rim); return mix(y, [0.22, 0.28, 0.48][i], ln); }); return [...c, a];
  }); return { S: cs[0], L: cs[1], len: L, cx: W / 2, cy: H - pad };
}
// ───── かざり羽 ─────（たてに 長い 1まい。毎コマ 横に 切って 曲がった 道に そわせる）
export function* plume(L, W, col, sd) {
  const [d0, d1] = PAL[col], cs = yield* bake(W, L, (px, py, lit) => {
    const u = 1 - py / L, x = (px - W / 2) / (W / 2), k = Math.abs(x), sh = Math.exp(-((px - W / 2) ** 2) / (2.2 + 5 * (1 - u))); // u 0 … 根もと
    const env = u < 0.7 ? 0.22 + 0.3 * st(0, 0.62, u) : mix(0.4, 0.94, st(0.7, 0.84, u)) * Math.sqrt(1 - st(0.86, 0.995, u) ** 2), ey = [(x) / 0.94, (u - 0.868) / 0.075], er = Math.hypot(ey[0] * 0.9, ey[1]), br = vn((u + k * 0.05) * L * 0.27 + sd * 11, x > 0 ? 3 : 7), hair = u < 0.8 ? st(0.3, 0.6, br + 0.12 * (1 - k)) : 1;
    const e = (env * (0.72 + 0.4 * br) - k) * W * 0.5, a = Math.max(st(-0.4, 1, e) * mix(hair, 1, st(0.7, 0.8, u)), sh * st(1.01, 0.97, u) * st(0, 0.02, u)); if (a < 0.01) return null;
    let q = 0.3 + 0.5 * br * (1 - k * 0.4) + sh * 0.5 + 0.1 * u, c = m3(d0, d1, cl(q)); if (u > 0.78) { const g = st(0.86, 0.72, er), b = st(0.52, 0.42, er), w = st(0.24, 0.14, Math.hypot(ey[0] * 0.9 + 0.12, ey[1] - 0.12)); c = m3(c, m3(PAL.gold[0], PAL.gold[1], cl(0.45 + q * 0.5)), g); c = m3(c, m3(PAL.deep[0], PAL.sky[1], cl(0.1 + st(0, 0.5, er) * 0.4)), b); c = m3(c, [0.93, 0.98, 1], w); }
    const lt = lit ? LIT : SHADE; return [...c.map((z, i) => mix(z * lt[i], lit ? [1, 0.86, 0.74][i] : [0.7, 0.78, 0.98][i], st(3, 0.4, e) * (x < 0 ? (lit ? 0.4 : 0.14) : 0))), a];
  }); return { S: cs[0], L: cs[1], w: W, h: L };
}

// ───── 小さな 立体 ─────（カメラの むき: x 右・y 上・z 手前）
const len = Math.hypot, sm = (a, b, k) => { const h = cl(0.5 + (0.5 * (b - a)) / k); return mix(b, a, h) - k * h * (1 - h); };
const caps = (p, a, b, ra, rb) => { const pa = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], ba = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], h = cl((pa[0] * ba[0] + pa[1] * ba[1] + pa[2] * ba[2]) / (ba[0] ** 2 + ba[1] ** 2 + ba[2] ** 2)); return [len(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - mix(ra, rb, h), h]; };
const elli = (p, c, r) => { const q = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]], k = len(...q); return (k - 1) * Math.min(...r) * (k < 1 ? 1 : 0.5 + 0.5 / k + (k - 1) * 0.5); };
const LD = [-0.72, 0.42, -0.34], LU = [0.12, 0.92, 0.36], nrm = (v) => { const l = len(...v) || 1; return v.map((x) => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], LDn = nrm(LD), LUn = nrm(LU);
// map(p) → 距離、col(p, n) → [色の 組, 0〜1 の 明るさの かたより]。box … [左, 右, 下, 上]・s … 1マスの 画素
export function* solid(box, s, near, map, col, fade) {
  const w = Math.ceil((box[1] - box[0]) * s), h = Math.ceil((box[3] - box[2]) * s), nm = (p) => { const e = 0.008; return nrm([0, 1, 2].map((i) => { const a = [...p], b = [...p]; a[i] += e; b[i] -= e; return map(a) - map(b); })); };
  const Q = 6, gw = Math.ceil(w / Q) + 1, gh = Math.ceil(h / Q) + 1, G = new Float32Array(gw * gh), go = (X, Y, z, lim) => { let mn = 9; for (let i = 0; i < 26; i++) { const d = map([X, Y, z]); if (d < mn) mn = d; if (d < lim || z < -near) break; z -= d * 0.92; } return mn < lim * 1.5 ? z : -99; }; // あらい ます: 物の 近くまで 進んだ 所（-99 は 何も 無い）
  for (let j = 0; j < gh; j++, yield) for (let i = 0; i < gw; i++) G[j * gw + i] = go(box[0] + (i * Q) / s, box[3] - (j * Q) / s, near, (Q * 0.8) / s);
  const [c] = yield* bake(w, h, (px, py) => { const q = paint(px, py); if (q && fade) q[3] *= st(fade[0], fade[1], box[3] - py / s); return q; }, 1); function paint(px, py) {
    const gi = (px / Q) | 0, gj = (py / Q) | 0, z0 = Math.max(G[gj * gw + gi], G[gj * gw + gi + 1], G[(gj + 1) * gw + gi], G[(gj + 1) * gw + gi + 1]); if (z0 < -90) return null;
    const X = box[0] + (px + 0.5) / s, Y = box[3] - (py + 0.5) / s; let z = z0 + (Q * 1.2) / s, d = 1, mn = 9, zm = near; for (let i = 0; i < 40; i++) { d = map([X, Y, z]); if (d < mn) { mn = d; zm = z; } if (d < 0.0012 || z < -near) break; z -= d * 0.9; } const a = d < 0.0012 ? 1 : st(1.3, 0.1, mn * s); if (a <= 0) return null;
    const p = [X, Y, d < 0.0012 ? z : zm], n = nm(p), [[c0, c1], q, gloss = 0] = col(p, n), dif = cl(dot(n, LDn) * 0.75 + 0.25), up = cl(dot(n, LUn) * 0.5 + 0.5), rim = (1 - cl(n[2])) ** 2.4, ao = st(-0.02, 0.16, map([p[0] + n[0] * 0.16, p[1] + n[1] * 0.16, p[2] + n[2] * 0.16]));
    const b = m3(c0, c1, cl(q + (up - 0.6) * 0.7 + (dif - 0.3) * 0.35)), lx = [0, 1, 2].map((i) => mix(SHADE[i], LIT[i], cl(dif * 1.1))), r1 = rim * cl(-n[0] * 1.3 + 0.1), r2 = rim * cl(n[0] * 1.3) * 0.4, sp = gloss * Math.max(0, dot(n, nrm([-0.4, 0.6, 0.7]))) ** 24;
    return [...[0, 1, 2].map((i) => { let v = b[i] * lx[i] * (0.7 + 0.3 * ao); v = mix(v, [1, 0.8, 0.66][i], r1 * 0.75); v = mix(v, [0.36, 0.46, 0.78][i], r2); return v + sp; }), a];
  } return { c, s, x: -box[0], y: box[3] };
}
// 羽の うろこ模様: 体の じくに そった 位置 v（0 尾 → 前）と まわり th。→ 明るさの かたより
const scale = (v, th, n, k) => { const V = v * n, r = Math.floor(V), f = V - r, T = th * k + (r % 2) * 0.5, g = T - Math.floor(T) - 0.5, e = f - 0.16 - 1.4 * g * g; return (e < 0 ? -0.24 * st(-0.24, 0, e) : 0.1 * st(0.5, 0, e)) + (vn(T * 16, V * 1.4) - 0.5) * 0.18; };
const rx = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)], ry = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
// 体: じくは 前へ。T … カメラが 見おろす 角（体の 上むきも 足した もの）。原点は 体の まん中
export const BODY = { y: 0, z: 0 };
export const bodyArt = (s, T) => { const inv = (p) => { const q = rx(p, -T); return [q[0], q[1], -q[2]]; }, map = (p) => { const q = inv(p); let d = elli(q, [0, 0, 0.12], [0.5, 0.4, 0.98]); d = sm(d, elli(q, [0, 0.02, 0.5], [0.52, 0.34, 0.46]), 0.2); d = sm(d, elli(q, [0, 0.02, -0.72], [0.27, 0.2, 0.5]), 0.22); return d; }; return solid([-0.72, 0.72, -1.15, 1.25], s, 1.6, map, (p) => { const q = inv(p); return [PAL.white, 0.6 + 0.5 * scale((q[2] + 1.3) / 2.6, Math.atan2(q[0], q[1] + 0.1) / Math.PI, 11, 4.5)]; }); };
// 首と 頭: 原点は 首の 根もと。yaw … 首の むき（ラジアン。＋ 右）。E … カメラが 見おろす 角
export function headAt(yaw, cry = 0) { const k = Math.sin(yaw); return [k * (0.42 - cry * 0.08), 0.7 + cry * 0.24, 0.56 - Math.abs(k) * 0.1 - cry * 0.1]; } // 根もとから 頭まで（右・上・前）
export function headArt(s, yaw, E, cry = 0) { // cry 1 … 首を 上げて くちばしを 開く（鳴く 間だけ）
  const H = headAt(yaw, cry), inv = (p) => { const q = rx(p, -E); return [q[0], q[1], -q[2]]; }, loc = (q) => { const a = ry([q[0] - H[0], q[1] - H[1], q[2] - H[2]], -yaw); return cry ? rx(a, 0.42) : a; }, B = [H[0] * 0.18, 0.34, 0.34], N = [H[0] - Math.sin(yaw) * 0.1, H[1] - 0.1, H[2] - Math.cos(yaw) * 0.1]; // loc: 頭の 中の 座標（z 前・くちばしの 方）
  const neck = (q) => { const a = caps(q, [0, -0.1, -0.1], B, 0.3, 0.19), b = caps(q, B, N, 0.19, 0.15); return sm(a[0], b[0], 0.12); };
  const cr = [[-0.1, 0.4, -0.2], [0, 0.52, -0.26], [0.1, 0.4, -0.2]], parts = (q) => { const l = loc(q), sk = sm(elli(l, [0, 0.03, -0.01], [0.205, 0.19, 0.24]), elli(l, [0, -0.02, 0.15], [0.13, 0.12, 0.17]), 0.09), be = sm(caps(l, [0, -0.005, 0.26], [0, -0.02, 0.46], 0.1, cry ? 0.045 : 0.06)[0], caps(l, [0, -0.02, 0.46], [0, -0.13, 0.55], cry ? 0.042 : 0.056, 0.012)[0], 0.05), jw = cry ? caps(l, [0, -0.07, 0.2], [0, -0.37, 0.36], 0.064, 0.018)[0] : 9, mo = cry ? caps(l, [0, -0.045, 0.2], [0, -0.17, 0.32], 0.056, 0.036)[0] : 9, ey = Math.min(...[-1, 1].map((d) => elli(l, [d * 0.158, 0.05, 0.1], [0.05, 0.062, 0.07])));
    let cw = 9; if (len(l[0], l[1] - 0.42, l[2] + 0.12) < 0.52) for (const [x, y, z] of cr) { let o = null; for (let i = 0; i <= 5; i++) { const u = i / 5, e = [x * (0.4 + 2.4 * u * u), 0.15 + y * (1 - (1 - u) ** 1.7), 0.03 + z * (0.2 * u + 1.5 * u * u)], w = 0.018 + 0.03 * Math.sin(Math.PI * Math.min(1, u * 0.95)) ** 1.3 - 0.012 * u; if (o) cw = Math.min(cw, caps(l, o[0], e, o[1], w)[0]); o = [e, w]; } } return [sk, Math.min(be, jw), ey, cw, l, mo]; };
  const map = (p) => { const q = inv(p), [a, b, c, d, , e] = parts(q); return Math.min(sm(neck(q), a, 0.09), b, c, d, e); };
  return solid([-1.05, 1.05, -0.46, cry ? 1.95 : 1.6], s, 1.9, map, (p) => { const q = inv(p), [a, b, c, d, l, e] = parts(q), n = neck(q), m = Math.min(a, b, c, d, n, e); if (e < b - 0.004 && e <= m + 0.002) return [[[0.3, 0.07, 0.1], [0.72, 0.24, 0.26]], 0.5, 0.2];
    if (c <= m + 0.004) { const r = len((l[1] - 0.05) * 1.05, l[2] - 0.106); return [r < 0.028 ? [[0.03, 0.05, 0.09], [0.05, 0.08, 0.14]] : r < 0.052 ? [[0.1, 0.5, 0.56], [0.55, 0.95, 0.9]] : [[0.1, 0.12, 0.2], [0.16, 0.18, 0.28]], 0.5, 0.9]; } if (b <= m + 0.002) return [PAL.beak, 0.6 + (l[1] < -0.035 ? -0.25 : 0), 0.35]; if (d <= m + 0.002) return [PAL.gold, 0.62, 0.3];
    const band = 0.118 + (l[2] - 0.05) * 0.16, wide = 0.034 * st(-0.2, 0.02, l[2]), g = Math.abs(l[1] - band) < wide && l[2] < 0.22 && a < 0.03 ? 1 : 0; const ph = Math.atan2(q[0], q[1]) / Math.PI, w = 0.6 + scale((q[1] * 0.75 + q[2] * 0.5) * 0.9, ph, 9, 5) * 0.7; return g > 0.5 ? [PAL.teal, 0.5] : [PAL.white, w]; }, [-0.3, 0.16]);
}
export const HEADS = 9, YAW = 1.15;
