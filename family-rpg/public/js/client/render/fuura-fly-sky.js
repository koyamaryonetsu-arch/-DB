// 「フウラと飛ぶ」の 空・海・雲・嵐の かべ（絵は 全部 計算で 作る。色は 表 data/fuura-fly.js の sky）
//   雲と 海と 布の もようは、はじめに 1回だけ ノイズから 作り、色は 空の 色が かわった 時だけ 塗り直す（毎コマは 貼る だけ）
import { TAU, cl, mix, rnd, mk, lin, rad, hexA, mixC } from './tennis-kit.js';

// ───── くり返せる ノイズ ─────
function noiseMap(w, h, px, py, oct, seed, gain = 0.5) { // 0〜1。横 px・たて py の こまかさから はじめて、左右と 上下が つながる
  const out = new Float32Array(w * h); let amp = 1, sum = 0;
  for (let o = 0; o < oct; o++) {
    const gx = px << o, gy = py << o, G = new Float32Array(gx * gy); for (let i = 0; i < G.length; i++) G[i] = rnd(i + 1, seed * 13 + o * 7);
    const X0 = new Int32Array(w), X1 = new Int32Array(w), FX = new Float32Array(w); for (let x = 0; x < w; x++) { const f = (x / w) * gx, i = Math.floor(f), t = f - i; X0[x] = i % gx; X1[x] = (i + 1) % gx; FX[x] = t * t * (3 - 2 * t); }
    for (let y = 0; y < h; y++) {
      const f = (y / h) * gy, j = Math.floor(f), t = f - j, v = t * t * (3 - 2 * t), a = (j % gy) * gx, b = ((j + 1) % gy) * gx, r = y * w;
      for (let x = 0; x < w; x++) { const u = FX[x], p = G[a + X0[x]], q = G[b + X0[x]], m = p + (G[a + X1[x]] - p) * u, n = q + (G[b + X1[x]] - q) * u; out[r + x] += (m + (n - m) * v) * amp; }
    }
    sum += amp; amp *= gain;
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum; return out;
}
const st = (a, b, v) => { const t = cl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
// 形（かげの 面）と 光（あかるい 面）の 2まいの 型
function pair(w, h, fn) {
  const A = mk(w, h), L = mk(w, h), ax = A.getContext('2d'), lx = L.getContext('2d'), a = ax.createImageData(w, h), l = lx.createImageData(w, h);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const [p, q] = fn(x, y); a.data[i] = a.data[i + 1] = a.data[i + 2] = l.data[i] = l.data[i + 1] = l.data[i + 2] = 255; a.data[i + 3] = 255 * cl(p); l.data[i + 3] = 255 * cl(p) * cl(q); }
  ax.putImageData(a, 0, 0); lx.putImageData(l, 0, 0); return { A, L, w, h, cut: new Map() };
}
// 型に 色を つけた 1まい（色ごとに おぼえる。古い 物から すてる）
export function dye(T, dark, lit) {
  const key = dark + lit; let c = T.cut.get(key); if (c) return c; c = mk(T.w, T.h); const x = c.getContext('2d'), t = mk(T.w, T.h), y = t.getContext('2d');
  x.drawImage(T.A, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = dark; x.fillRect(0, 0, T.w, T.h); y.drawImage(T.L, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = lit; y.fillRect(0, 0, T.w, T.h);
  x.globalCompositeOperation = 'source-over'; x.drawImage(t, 0, 0); T.cut.set(key, c); if (T.cut.size > 3) T.cut.delete(T.cut.keys().next().value); return c;
}

const SWR = 400, SWQ = 2.7; // うずの 絵の 半径と、くり返しの ばいりつ
let TEX = null; const todo = [];
// はじめに 作る 型。1コマに 1つずつ（warmSky を 毎コマ よぶ。全部 できたら true）
export function warmSky() {
  if (!TEX) {
    TEX = {};
    todo.push(() => { // 遠くの 入道雲の ならび（下が 平ら・上が もくもく）
      const w = 1024, h = 220, n = noiseMap(w, h, 6, 2, 6, 3, 0.55), big = noiseMap(w, 1, 5, 1, 3, 9), D = (x, y) => { const X = (x + w) % w, Y = cl(y, 0, h - 1) | 0; return n[Y * w + X] * 1.5 - 0.46 + (y / h - 1 + 0.3 + big[X] * 0.62) * 1.5; };
      TEX.bank = pair(w, h, (x, y) => { const d = D(x, y), e = D(x - 7, y - 6), g = D(x - 2, y - 2); return [st(0.02, 0.13, d) * (1 - st(0.86, 1, y / h)), cl(0.2 + (d - e) * 2.9 + (d - g) * 4.4 + (0.3 - d) * 0.45) * (1 - 0.6 * (y / h))]; });
    }, () => { // 高い 所の すじ雲
      const w = 1024, h = 320, n = noiseMap(w, h, 3, 9, 6, 21, 0.58), k = noiseMap(w, h, 2, 2, 3, 5);
      TEX.high = pair(w, h, (x, y) => { const s = Math.round(y * 0.9 + k[y * w + x] * 120), X = (x + s) % w, d = n[y * w + X] * 1.1 - 0.52 + (k[y * w + x] - 0.5) * 0.75, e = n[(cl(y + 5, 0, h - 1) | 0) * w + X] * 1.1 - 0.52 + (k[y * w + x] - 0.5) * 0.75; return [st(0, 0.34, d) * 0.85 * st(0, 0.14, y / h) * (1 - st(0.8, 1, y / h)), cl(0.45 + (d - e) * 3.2)]; });
    }, () => { // 嵐の かべの 布: たてに 長い ひだ。明るい 山と 暗い 谷
      const w = 1024, h = 512, n = noiseMap(w, h, 10, 1, 6, 33, 0.62), k = noiseMap(w, h, 4, 2, 4, 41), f = noiseMap(w, h, 40, 3, 4, 47, 0.62);
      const F = (x, y) => { const X = (x + w * 2) % w, i = y * w + X; return 0.5 + 0.25 * Math.sin((X / w) * 8 * TAU + (k[i] - 0.5) * 17) + 0.1 * Math.sin((X / w) * 23 * TAU + (k[i] - 0.5) * 34) + (n[i] - 0.5) * 0.9; };
      TEX.wall = pair(w, h, (x, y) => { const a = F(x, y), b = F(x - 9, y), c = F(x + 3, y), g = f[y * w + x] - 0.5; return [0.95 + g * 0.2, cl((a - b) * 1.35 + (a - c) * 0.6 + 0.24 + (a - 0.5) * 0.75 + g * 0.35)]; });
    }, () => { // かべの 前を 流れる うすい 布
      const w = 1024, h = 512, n = noiseMap(w, h, 5, 3, 6, 53, 0.58), k = noiseMap(w, h, 3, 2, 3, 57);
      TEX.veil = pair(w, h, (x, y) => { const X = (x + y + Math.round(k[y * w + x] * 150)) % w, d = n[y * w + X] - 0.5, e = n[y * w + ((X + w - 8) % w)] - 0.5; return [st(0.02, 0.26, d) * 0.9, cl(0.4 + (d - e) * 5)]; });
    }, () => { // 海の おもて: 暗い 谷 と 明るい 波の せ
      const w = 512, h = 512, a = noiseMap(w, h, 9, 26, 5, 61, 0.56), b = noiseMap(w, h, 4, 10, 3, 67), V = (x, y) => { const i = ((y + h) % h) * w + x; return a[i] * 0.72 + b[i] * 0.42 - 0.57; };
      TEX.sea = pair(w, h, (x, y) => [st(0.03, -0.16, V(x, y)) * 0.85, 0]); TEX.glint = pair(w, h, (x, y) => { const v = V(x, y); return [st(0.012, 0.075, v - V(x, y + 3)) * st(-0.05, 0.08, v), 0.5]; });
    }, () => { // やわらかい 雲の かたまり（すれちがう 雲・しぶき）
      TEX.puff = [0, 1, 2].map((q) => { const w = 256, h = 192, n = noiseMap(w, h, 4, 3, 5, 71 + q * 5, 0.56), D = (x, y) => n[cl(y, 0, h - 1) * w + cl(x, 0, w - 1)] * 1.2 - 0.12 - Math.hypot((x / w - 0.5) * 2.1, (y / h - 0.54) * 2.2) * 0.72; return pair(w, h, (x, y) => { const d = D(x, y), e = Math.min(x / w, 1 - x / w, y / h, 1 - y / h); return [st(0.02, 0.4, d) * st(0, 0.2, e), cl(0.42 + (d - D(x - 6, y - 7)) * 2.6)]; }); });
    }, () => { // かべの 中の うず: 角と「半径の 対数」で くり返す 模様。長い 布が ななめに まく
      const w = 1024, h = 512, n = noiseMap(w, h, 5, 4, 6, 91, 0.6), k = noiseMap(w, h, 3, 3, 3, 97), F = (th, L) => { const X = ((Math.round((th / TAU + 2 - L) * w) % w) + w) % w, Y = ((Math.floor((L + (th / TAU) * 5) * h) % h) + h) % h, i = Y * w + X; return 0.5 + 0.22 * Math.sin(TAU * (L * 2 + (th / TAU) * 8) + (k[i] - 0.5) * 9) + 0.1 * Math.sin(TAU * (L * 5 + (th / TAU) * 19) + (k[i] - 0.5) * 17) + (n[i] - 0.5) * 1.15; }, lq = Math.log(SWQ);
      TEX.swirl = pair(SWR * 2, SWR * 2, (x, y) => { const X = x - SWR, Y = y - SWR, r = Math.hypot(X, Y); if (r < 3 || r > SWR) return [r < 3 ? 1 : 0, 0]; const th = Math.atan2(Y, X), L = Math.log(r) / lq, a = F(th, L); return [st(0, 6, SWR - r), cl(0.16 + (a - 0.4) * 1.05 + (a - F(th, L - 0.02)) * 1.7)]; });
    }, () => { const c = mk(900, 560), x = c.getContext('2d'); for (let i = 0; i < 260; i++) { x.globalAlpha = 0.25 + rnd(i, 3) * 0.75; x.fillStyle = ['#ffffff', '#dfe8ff', '#ffe9d2'][i % 3]; x.beginPath(); x.arc(rnd(i, 1) * 900, rnd(i, 2) ** 1.2 * 560, 0.35 + rnd(i, 5) ** 4 * 1.25, 0, TAU); x.fill(); } TEX.stars = c; });
  }
  if (todo.length) todo.shift()(); return !todo.length;
}
export const skyTex = () => TEX;

// ───── 今の 空の 色（表の 2つの 間を まぜる。24だんに そろえて、塗り直しを へらす）─────
const COLS = ['top', 'mid', 'low', 'glow', 'sea', 'sea2', 'cloud', 'lit', 'wall', 'wall2', 'fog'], NUMS = ['gx', 'ga', 'star', 'dim'];
export function paletteAt(S, D) { const d = D - S.base, l = S.sky; let i = 0; while (i < l.length - 2 && l[i + 1][0] <= d) i++; const [a, A] = l[i], [b, B] = l[Math.min(i + 1, l.length - 1)], u = Math.round(cl((d - a) / Math.max(1, b - a)) * 24) / 24, o = { key: `${S.k}.${i}.${u}` }; for (const k of COLS) o[k] = mixC(A[k], B[k], u); for (const k of NUMS) o[k] = mix(A[k] || 0, B[k] || 0, u); return o; }

// ───── 1コマ ─────
// c … 画面・C … カメラ { w, h, hx 消える 所の 横, hy 水平線の たて, f 1マスが 1だけ 先に ある 時の 画素, near 鳥までの 遠さ, x, y カメラの 所 }・P … 色・t … ミリ秒
export function drawSky(c, C, P, t) {
  const { w, h, hx, hy } = C, T = TEX, gx = hx + P.gx * w * 0.62, m = Math.max(w, h);
  c.fillStyle = lin(c, 0, hy - h * 0.62, 0, hy + 4, [0, P.top], [0.42, mixC(P.top, P.mid, 0.7)], [0.72, P.mid], [0.92, mixC(P.mid, P.low, 0.75)], [1, P.low]); c.fillRect(-90, -90, w + 180, hy + 94);
  if (P.star > 0.02) { const k = Math.max(w / 900, hy / 560) * 1.05; c.globalAlpha = P.star * (0.9 + 0.1 * Math.sin(t / 1900)); c.drawImage(T.stars, hx - 450 * k - C.x * 2, hy - 575 * k, 900 * k, 560 * k); c.globalAlpha = 1; }
  if (P.ga > 0.02) { // 夜明けの 明かり: 水平線の 下から
    c.globalCompositeOperation = 'lighter'; for (const [r, a, ky] of [[0.95, 0.42, 0.42], [0.5, 0.5, 0.3], [0.2, 0.55, 0.42]]) { c.save(); c.translate(gx, hy + 4); c.scale(1, ky); c.fillStyle = rad(c, 0, 0, m * r, [0, hexA(P.glow, a * P.ga)], [0.35, hexA(P.glow, a * P.ga * 0.42)], [1, hexA(P.glow, 0)]); c.fillRect(-m * r, -m * r, m * r * 2, m * r); c.restore(); } c.globalCompositeOperation = 'source-over';
  }
  const hi = dye(T.high, P.cloud, P.lit), bw = m * 1.75, o1 = (t * 0.0016 + C.x * 3) % bw; c.globalAlpha = 0.62; for (let i = -1; i < 2; i++) c.drawImage(hi, hx - bw * 0.5 + i * bw - o1, hy - h * 0.55, bw, h * 0.47); c.globalAlpha = 1;
  const bk = dye(T.bank, mixC(P.cloud, P.low, 0.3), P.lit); for (const [k, a, sp] of [[0.1, 0.55, 0.0008], [0.165, 0.95, 0.0015]]) { const H = Math.max(h, 520) * k, W = H * 5.2, o = (t * sp + C.x * 40 * k + W * k * 4) % W, n = Math.ceil(w / W) + 1; c.globalAlpha = a; for (let i = -1; i < n; i++) c.drawImage(bk, i * W - o, hy - H * 0.9, W, H); } c.globalAlpha = 1;
}
const altOf = (C, S) => S.sea + C.y * 1.6;
const SEA_R = 1; let SB = null, sb = null; // 海の 紙と こまかさ
export function drawSea(c, C, P, D, S, t) {
  const { w, h, hx, hy, f } = C, T = TEX, alt = altOf(C, S), gx = hx + P.gx * w * 0.62; if (hy > h + 40) return;
  c.fillStyle = lin(c, 0, hy, 0, h + 30, [0, mixC(P.sea2, P.low, 0.45)], [0.1, P.sea2], [0.42, mixC(P.sea2, P.sea, 0.7)], [1, P.sea]); c.fillRect(-90, hy, w + 180, h - hy + 90);
  // 波: 横に 細い 帯で、遠くほど つめて 貼る
  const dark = dye(T.sea, mixC(P.sea, '#000008', 0.35), P.sea2), lit = dye(T.glint, mixC(P.sea2, P.lit, 0.55), mixC(P.lit, P.glow, 0.4)), run = D * 0.9 + t * 0.002, sc = 1.02;
  // 別の 紙に 画素の ますに そろえて 描いてから 1まいで 貼る（帯の つぎ目が 出ない）。くり返しは 模様（pattern）に まかせる
  const q = SEA_R, BW = Math.ceil((w + 180) * q), BH = Math.ceil((h + 50 - hy) * q); if (!SB || SB.width !== BW || SB.height < BH || SB.height > BH + 200) { SB = mk(BW, BH + 60); sb = SB.getContext('2d'); } const X = sb; X.setTransform(1, 0, 0, 1, 0, 0); X.clearRect(0, 0, BW, SB.height);
  const pd = X.createPattern(dark, 'repeat'), pl = X.createPattern(lit, 'repeat'), lay = (pt, al, W, o, v, sh, Y, n) => { if (al < 0.01) return; const a = (W * q) / 512, d = n / sh, e = (hx + 90 - (o % W)) * q; X.setTransform(a, 0, 0, d, e, Y - v * d); X.globalAlpha = al; X.fillStyle = pt; X.fillRect(-e / a, v, BW / a, sh); };
  for (let Y = 1; Y < BH;) {
    const n = Math.max(1, Math.round(Y * 0.022)), dy = Y / q, z = (f * alt) / dy, z2 = (f * alt) / (dy + n / q), k = sc * 2.2, v = (((z2 + run) * k) % 512 + 512) % 512, sh = Math.max(0.5, (z - z2) * k), px = f / z, W = (512 / (sc * 2)) * px, far = cl(dy / 26) * cl((W - 26) / 40), nr = cl((dy - h * 0.1) / (h * 0.16)), s2 = 3.1;
    if (nr > 0) { const v2 = (((z2 + run) * k * s2) % 512 + 512) % 512, o2 = (C.x * 1.1 + t * 0.003) * px; lay(pd, 0.5 * nr, W / s2, o2, v2, sh * s2, Y, n); lay(pl, 0.36 * nr, W / s2, o2, v2, sh * s2, Y, n); }
    if (far > 0) { const o = (C.x * 1.1 + t * 0.0012) * px; lay(pd, 0.6 * far * (1 - nr * 0.45), W, o, v, sh, Y, n); lay(pl, 0.55 * far * (1 - nr * 0.78), W, o, v, sh, Y, n); } Y += n;
  }
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; c.drawImage(SB, 0, 0, BW, BH, -90, hy, w + 180, BH / q);
  c.globalAlpha = 1;
  if (P.ga > 0.05) { // 明かりの うつり（たてに のびる 光の 道）と きらめき
    const R = Math.max(w * 0.34, 150); c.globalCompositeOperation = 'lighter'; c.save(); c.translate(gx, hy); c.scale(1, ((h - hy) / R) * 0.95); c.fillStyle = rad(c, 0, 0, R, [0, hexA(P.glow, 0.5 * P.ga)], [0.3, hexA(P.glow, 0.2 * P.ga)], [1, hexA(P.glow, 0)]); c.fillRect(-R, 0, R * 2, R); c.restore();
    c.fillStyle = P.glow; for (let i = 0; i < 46; i++) { const dy = (h - hy) * 0.4 * rnd(i, 7) ** 1.7 + 2, sw = 1.6 + dy * 0.05, tw = Math.sin(t / (420 + 300 * rnd(i, 9)) + i * 2.4); if (tw < 0) continue; c.globalAlpha = tw * 0.42 * P.ga; c.beginPath(); c.ellipse(gx + (rnd(i, 8) - 0.5) * (18 + dy * 0.85) - C.x * dy * 0.02, hy + dy, sw, Math.max(0.6, sw * 0.13), 0, 0, TAU); c.fill(); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  c.fillStyle = lin(c, 0, hy - 7, 0, hy + 26, [0, hexA(P.low, 0)], [0.26, hexA(P.low, 0.75)], [1, hexA(P.sea2, 0)]); c.fillRect(-90, hy - 7, w + 180, 33);
}
// 嵐の かべ: 海から 空まで 続く、丸く まがった 灰色の 布
export function wallFar(S, D) { const W = S.wall, u = cl((D - S.base) / S.len); return W ? mix(W.from, W.to, u) : 0; }
let WC = null, wx = null, WR = null, rx = null;
export function drawWall(c, C, P, D, S, t) {
  const W = S.wall; if (!W) return; const { w, h, hx, hy, f } = C, T = TEX, L = wallFar(S, D), R = W.r, c0 = L + R, half = Math.acos(cl(R / c0)), base = hy + (f * altOf(C, S)) / Math.max(L, 40), grow = cl((W.from - L) / W.from), GW = 480, GH = 480;
  const body = dye(T.wall, P.wall, P.wall2), veil = dye(T.veil, mixC(P.wall, P.low, 0.2), mixC(P.wall2, P.lit, 0.35)), Zof = (a) => c0 - R * Math.cos(a), X = (a) => (f * (R * Math.sin(a) - C.x * 0.6)) / Zof(a); // 円の 上の 角 a → まん中からの 横
  if (!WC) { WC = mk(GW, GH); wx = WC.getContext('2d'); WR = mk(640, 420); rx = WR.getContext('2d'); } const x = wx; x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, GW, GH);
  // 1. まっすぐな 布を 1まい（丸みの 分だけ、はしほど つめて）。画面の 外は かかない
  const xl = X(-half), xr = X(half), v0 = Math.max(xl, -w * 0.72 - 60), v1 = Math.min(xr, w * 0.72 + 60), wd = v1 - v0, N = 64, tall = (f * W.h) / L, rows = Math.min(1, (base + 60) / tall), angOf = (px) => { let lo = -half, hi = half; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (X(m) < px) lo = m; else hi = m; } return lo; }, A = Array.from({ length: N + 1 }, (_, i) => angOf(v0 + (wd * i) / N));
  const band = (tex, spin, reps, al, lean) => { x.globalAlpha = al; const vh = 512 * (0.42 + 0.58 * rows); for (let i = 0; i < N; i++) { const u = ((((A[i] / TAU) * reps + spin) % 1) + 1) % 1, su = Math.max(1, ((A[i + 1] - A[i]) / TAU) * reps * 1024); x.drawImage(tex, u * 1024, (512 - vh) * lean, Math.min(su, 1024 - u * 1024), vh, (GW * i) / N, 0, GW / N + 0.6, GH); } x.globalAlpha = 1; };
  band(body, t * 0.0000085, 3, 1, 1); band(veil, t * 0.000021, 3, 0.7, 0.5); band(veil, t * 0.000036 + 0.4, 2, 0.5, 0);
  // 2. 光: 夜明けの がわの ふちが 明るい・反対と 下は 暗い
  const at = (px) => cl((px - v0) / wd), g = x.createLinearGradient(GW * ((xl - v0) / wd), 0, GW * ((xr - v0) / wd), 0), dk = mixC(P.wall, '#04060e', 0.5); for (const [q, col] of [[0, hexA(P.glow, 0.5 * P.ga + 0.05)], [0.12, hexA(P.glow, 0.24 * P.ga)], [0.36, hexA(P.wall, 0)], [0.7, hexA(P.wall, 0.4)], [1, hexA(dk, 0.7)]]) g.addColorStop(q, col); void at;
  x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, GW, GH); x.fillStyle = lin(x, 0, 0, 0, GH, [0, hexA(P.top, 0.75 * (1 - grow * 0.75))], [0.3, hexA(P.mid, 0.3 * (1 - grow * 0.6))], [0.55, hexA(P.wall, 0)], [0.85, hexA(P.wall, 0.4)], [1, hexA(dk, 0.6)]); x.fillRect(0, 0, GW, GH);
  // 3. ふちを やわらかく・上は 空に とける
  x.globalCompositeOperation = 'destination-in'; const e0 = cl((xl + (xr - xl) * 0.1 - v0) / wd), e1 = cl((xr - (xr - xl) * 0.1 - v0) / wd), L0 = xl >= v0 - 1 ? 0 : 1, R0 = xr <= v1 + 1 ? 0 : 1; x.fillStyle = lin(x, 0, 0, GW, 0, [0, `rgba(0,0,0,${L0})`], [Math.max(0.001, e0 * 0.45), `rgba(0,0,0,${L0 || 0.72})`], [Math.max(0.002, e0), '#000'], [Math.min(0.998, e1), '#000'], [Math.min(0.999, e1 + (1 - e1) * 0.55), `rgba(0,0,0,${R0 || 0.72})`], [1, `rgba(0,0,0,${R0})`]); x.fillRect(0, 0, GW, GH);
  if (tall < base + 60) { x.fillStyle = lin(x, 0, 0, 0, GH * 0.4, 'rgba(0,0,0,0)', '#000'); x.fillRect(0, 0, GW, GH); }
  // 4. 横に 切って、風に はためく ように ずらしながら 貼る（根もとと 上は 広がる）
  const H = Math.min(tall, base + 60), n = 420, FW = wd * 1.7, sx = 640 / FW, wv = cl(H / (Math.min(wd, w) * 1.25), 0.32, 1); rx.clearRect(0, 0, 640, 420); for (let i = 0; i < n; i++) { const u = i / n, up = 1 - u, flare = 1 + 0.34 * up ** 2.2 + 0.2 * u ** 9, sw = (Math.sin(up * 5.2 * wv + t / 1700) * 0.05 + Math.sin(up * 11 * wv - t / 1100) * 0.022 + Math.sin(up * 23 * wv + t / 700) * 0.007) * Math.min(wd, w) * wv * (0.35 + 0.65 * Math.sin(Math.PI * cl(up * 0.9 + 0.08))); const mid = (v0 + v1) / 2, ww = wd * flare; rx.drawImage(WC, 0, (GH * i) / n, GW, GH / n, 320 + (mid * (flare - 1) + sw - ww / 2) * sx, i, ww * sx, 1); }
  c.drawImage(WR, hx + (v0 + v1) / 2 - FW / 2, base - H, FW, H);
  // 根もとの しぶき・ちぎれて 飛ぶ 布
  const pf = T.puff, mist = dye(pf[0], mixC(P.fog, P.sea2, 0.3), mixC(P.lit, P.fog, 0.35)), rag = dye(pf[1], P.wall, P.wall2), LX = hx + xl, RX = hx + xr, full = xr - xl;
  for (let i = 0; i < 18; i++) { const sd = i % 2 ? 1 : -1, k = Math.max(20, full * (0.09 + 0.13 * rnd(i, 23))), v = (rnd(i, 21) + t * 0.000012 * (1 + rnd(i, 4))) % 1, q = (sd < 0 ? LX : RX) + sd * full * (0.02 + 0.17 * v ** 2.2) + Math.sin(t / 1500 + i) * k * 0.12, Y = base - H * v; if (q < -k || q > w + k) continue; c.save(); c.translate(q, Y); c.rotate(sd * (0.5 + 0.5 * v)); c.globalAlpha = 0.34 * Math.sin(Math.PI * cl(v * 1.1)); c.drawImage(rag, -k * 0.34, -k, k * 0.68, k * 2); c.restore(); }
  for (let i = 0; i < 30; i++) { const a = -half * 1.1 + 2.2 * half * ((i + 0.5) / 30), q = hx + X(cl(a, -half, half)) * 1.18, k = Math.max(16, (f * (60 + 60 * rnd(i, 31))) / Zof(a)), bob = Math.sin(t / 1300 + i * 1.7) * 0.1; if (q < -k || q > w + k) continue; c.globalAlpha = 0.6; c.drawImage(mist, q - k * 1.3, base - k * (0.5 + bob * 0.4), k * 2.6, k * 0.78); } c.globalAlpha = 1;
}
// すれちがう 雲（速さが 分かる）。front … 鳥より 手前の 物
export function drawPuffs(c, C, P, D, n, front) {
  const cs = TEX.puff.map((q) => dye(q, mixC(P.fog, P.cloud, 0.45), P.lit)), span = 210;
  for (let i = 0; i < n; i++) { const run = D * (0.9 + 0.2 * rnd(i, 41)) + rnd(i, 42) * span, z = span - (run % span) - 8, cyc = Math.floor(run / span); if (front ? z > 0 : z <= 0) continue; const x = (rnd(i + cyc * 31, 43) - 0.5) * 46, y = -6 - rnd(i + cyc * 17, 44) * 11 + (i % 4 === 0 ? 17 : 0); if (C.near + z < 1.2) continue; const k = C.f / (C.near + z), X = C.hx + (x - C.x) * k, Y = C.hy - (y - C.y) * k, s = k * (13 + 9 * rnd(i, 45)); if (X < -s || X > C.w + s) continue; c.globalAlpha = cl((span - z) / 70) * cl((z + 7) / 10) * 0.3; c.drawImage(cs[i % 3], X - s / 2, Y - s * 0.2, s, s * 0.4); }
  c.globalAlpha = 1;
}
// かべの 中: うずを まく 雲の トンネル。1まいの 円い 絵（SWQ ばいに 広げると、ちょうど 同じ 絵に もどる）を 広げつづけて、奥から 手前へ 流れて 見せる。al … こさ
export function drawSwirl(c, C, P, D, t, al) {
  const m = Math.hypot(C.w, C.h), far = Math.hypot(Math.max(C.hx, C.w - C.hx), Math.max(C.hy, C.h - C.hy)) + 60, body = dye(TEX.swirl, mixC(P.wall, '#04060e', 0.35), P.wall2), s0 = far / (SWR * 0.97);
  c.save(); c.globalAlpha = al; c.fillStyle = P.wall; c.fillRect(-90, -90, C.w + 180, C.h + 180); c.translate(C.hx, C.hy);
  for (const [sp, spin, off, a] of [[0.0062, 0.00007, 0, 1], [0.0098, 0.00013, 0.5, 0.42]]) { const u = (((D * sp + off) % 1) + 1) % 1, s = s0 * SWQ ** u; c.save(); c.rotate(t * spin + off * 4); c.scale(s, s); c.globalAlpha = al * a; c.drawImage(body, -SWR, -SWR); c.restore(); }
  c.globalAlpha = al; c.fillStyle = rad(c, 0, 0, m * 0.36, [0, mixC(P.fog, P.lit, 0.3)], [0.16, hexA(P.fog, 0.92)], [0.5, hexA(P.fog, 0.4)], [1, hexA(P.fog, 0)]); c.fillRect(-m, -m, m * 2, m * 2);
  c.fillStyle = rad(c, 0, 0, far, [0, 'rgba(4,6,14,0)'], [0.45, 'rgba(4,6,14,0)'], [1, 'rgba(4,6,14,.6)']); c.fillRect(-m, -m, m * 2, m * 2);
  c.restore(); c.globalAlpha = 1;
}
// かべの 中の いなずま: 雲の おくが 1回だけ ふわっと 光る。e … 光ってからの 秒・seed … 場所
export function drawFlash(c, C, e, seed) { if (e < 0 || e > 1) return; const a = cl(e / 0.07) * Math.exp(-e * 5.2) * 0.5, m = Math.max(C.w, C.h), an = seed * 2.4, X = C.hx + Math.cos(an) * C.w * 0.42, Y = C.hy + Math.sin(an) * C.h * 0.3; c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = rad(c, X, Y, m * 0.75, [0, hexA('#c8d6ff', a)], [0.25, hexA('#8ea4dc', a * 0.6)], [1, hexA('#8ea4dc', 0)]); c.fillRect(-90, -90, C.w + 180, C.h + 180); c.restore(); }
// 出口の 光: うずの まん中から 白く 広がる。u … 0〜1
export function drawExit(c, C, u) { if (u <= 0) return; const m = Math.hypot(C.w, C.h), R = m * (0.12 + 1.5 * u * u), a = cl(u * 1.6), q = cl((u - 0.35) / 0.65); c.save(); c.fillStyle = rad(c, C.hx, C.hy, R, [0, `rgba(250,252,252,${a})`], [0.12 + 0.6 * q, `rgba(244,248,250,${a * (0.5 + 0.5 * q)})`], [1, 'rgba(232,238,242,0)']); c.fillRect(-90, -90, C.w + 180, C.h + 180); if (u > 0.8) { c.fillStyle = `rgba(250,252,252,${(u - 0.8) * 5})`; c.fillRect(-90, -90, C.w + 180, C.h + 180); } c.restore(); }
