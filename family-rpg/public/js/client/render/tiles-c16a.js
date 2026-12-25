// 第5部 第2章 第1幕「湯けむりの谷」の じめん（16×16 ドット。1681〜1716。第156回）。render/tiles-c9a.js が まぜる
//   ・左が 夏・右が 冬。1つの 絵の 中で、雪の 量（shared/c16a-half.js の snowAt）だけ 草の すきまが 雪で うまる → タイルの さかい目が 線に 見えない
//     GRASS・SNOW・FLOWER … variant = ばしょ（4×4マス）＋ mask と 合わせて 4つの かどの 雪の 量（0〜7 を 3ビットずつ）
//     ほかの 地面 … variant = ばしょ ＋ 雪の 量 16だん（mask は となりの 地面の 入りこみ。第1幕と おなじ）
//   ・川: RED（熱い）・BLUE（冷たい）・MILK（まざった 湯）。mask の 下 4ビット … 岸の かど・上 4ビット … MILK の かど
//   ・LOGS（丸太の 橋）: 川は 橋の 所だけ まっすぐに。橋は 川の 両がわへ 1マスずつ 長く おく（岸に のって 見える）
//   ・立って いる 物の 絵は c16a-scene-parts.js
import { T } from '../../shared/tiles.js';
import { snowAt } from '../../shared/c16a-half.js';
import { mix } from './pixel.js';
import { C15A_EXT, C15A_STAND, C15A_MOVE, depth, cell, wide, mod, put, near, H } from './tiles-c15a.js';

const t = (k) => T[`C16A_${k}`], of = (...l) => new Set(l.map(t)), TOP = 17, SIDE = 18;
const cl = (v) => Math.max(0, Math.min(1, v)), sm = (a, b, v) => { const q = cl((v - a) / (b - a)); return q * q * (3 - 2 * q); };
const wave = (X, Y, k) => Math.sin(X * Math.PI / 32) * k + Math.sin(X * Math.PI / 16 + 1) * k * 0.4;
const ramp = (c, v) => { const q = Math.max(0, Math.min(c.length - 1.001, v)), i = Math.floor(q); return mix(c[i], c[i + 1], q - i); };

// ───── 草 → 雪 ─────
// 雪の つもり方（0 より 上 … 雪）。細かい むら ＋ 大きな むら。s = 0 は ぜんぶ 草・1 は ぜんぶ 雪
const pile = (X, Y, s) => s * 1.24 - 0.12 - (wide(X, Y, 16, 601) * 0.46 + wide(X, Y, 8, 603) * 0.4 + wide(X, Y, 32, 605) * 0.14);
const GRS = ['#7ccb5c', '#86cc78', '#98d0a0', '#b0d8c4', '#c4e0da']; // 夏の 草 → 霜の おりた 草
const GDK = ['#4f9f48', '#5aa668', '#74b08e', '#92c0ae', '#aacec8'], GLT = ['#b0e070', '#b8e490', '#c8e8b8', '#dcf0dc', '#ecf8f4'], GMD = ['#6cbc54', '#76c070', '#88c696', '#a2ceba', '#b8d8d2'], GHI = ['#8ed464', '#96d684', '#a8daac', '#bce2ce', '#d0eae4'];
export function landPx(X, Y, s) {
  const d = pile(X, Y, s), g = s * 5.4;
  if (d > 0) {
    const u = pile(X, Y + 1, s), l = pile(X - 1, Y - 1, s), r = pile(X + 1, Y + 1, s);
    if (u <= 0) return '#bcd2e8'; // 雪の 手前の ふち（あつみ）
    if (l <= 0) return '#ffffff';
    if (r <= 0) return '#cfe0f0';
    if (d < 0.16 && H(X, Y >> 1, 611) > 0.93) return ramp(GMD, g); // 雪から のぞく 草の 先
    const n = wide(X, Y, 8, 613) * 0.6 + wide(X, Y, 4, 615) * 0.4, w = mod(Y + wave(X, Y, 3.4), 16), q = wide(X, Y, 8, 617);
    if (H(X, Y, 619) > 0.9965) return '#ffffff';
    return q > 0.52 && w < 1 ? '#d3e2f1' : q > 0.52 && w < 2 ? '#fbfdff' : n > 0.6 ? '#f3f8fd' : n < 0.36 ? '#dfeaf6' : '#eaf2fa';
  }
  const n = wide(X, Y, 16, 621) * 0.6 + wide(X, Y, 8, 623) * 0.4, a = H(X >> 1, Y, 625), b = H(X, Y >> 1, 627);
  if (d > -0.05 && pile(X, Y - 2, s) > 0) return ramp(GDK, g); // 雪の すぐ 下の かげ
  if (s > 0.03 && H(X, Y, 629) > 1 - s * 0.5 && wide(X, Y, 32, 631) > 0.5) return '#e4f0f6'; // さきがけの 霜
  return b > 0.955 ? ramp(GLT, g) : a > 0.965 ? ramp(GDK, g) : n > 0.64 ? ramp(GHI, g) : n < 0.35 ? ramp(GMD, g) : ramp(GRS, g);
}
const place = (v) => [(v & 3) * 16, ((v >> 2) & 3) * 16];
// 4つの かど（左上・右上・右下・左下）の 雪の 量
const corners = (v, m) => { const L = m | ((v >> 4) << 8); return [L & 7, (L >> 3) & 7, (L >> 6) & 7, (L >> 9) & 7].map((q) => q / 7); };
const blendAt = ([a, b, c, d]) => (x, y) => { const u = (x + 0.5) / 16, w = (y + 0.5) / 16; return (a * (1 - u) + b * u) * (1 - w) + (d * (1 - u) + c * u) * w; };
const land = (p, v, f, m) => { const [X, Y] = place(v), S = blendAt(corners(v, m)); put(p, (x, y) => landPx(X + x, Y + y, S(x, y))); };
const snow = (p, v, f, m) => land(p, v < 16 && !m ? v | 0xf0 : v, f, v < 16 && !m ? 0xff : m); // 地図の 見本では 雪
// 小さな 花: 夏の 花 → 霜の ふち → 氷の 花
const FL = [['#ff6f5c', '#ffb0a0', '#ffe07a'], ['#ffa63c', '#ffd890', '#fff6c8'], ['#ff8fb8', '#ffd0e2', '#fff0a0'], ['#fff2e4', '#ffffff', '#ffc84c']], ICE = ['#8cd4f6', '#e6faff', '#ffffff'];
const flower = (p, v, f, m) => {
  land(p, v, f, m); const S = blendAt(corners(v, m)), k0 = (v & 15) * 7;
  for (let i = 0; i < 6; i++) {
    const x = 2 + Math.floor(H(i, k0, 641) * 12), y = 2 + Math.floor(H(i, k0, 642) * 11), s = S(x, y), c = FL[(i + (v & 3)) & 3], q = sm(0.3, 0.62, s + (H(i, k0, 643) - 0.5) * 0.24), C = c.map((h, j) => mix(h, ICE[j], q));
    if (q > 0.7) { if (i & 1) continue; for (const [dx, dy] of [[0, -2], [0, 2], [-2, 0], [2, 0]]) p.set(x + dx, y + dy, '#a4dcf6'); for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) p.set(x + dx, y + dy, '#6cb8e4'); for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) p.set(x + dx, y + dy, C[1]); p.set(x, y, '#ffffff'); }
    else { p.set(x, y + 2, ramp(GDK, s * 5)); p.set(x + 1, y + 2, ramp(GDK, s * 5)); p.set(x, y, C[1]); p.set(x + 1, y, C[0]); p.set(x, y + 1, C[0]); p.set(x + 1, y + 1, C[0]); p.set(x, y - 1, C[0]); p.set(x - 1, y, C[0]); p.set(x, y, C[2]); if (q > 0.1) { p.set(x, y - 1, '#ffffff'); } }
  }
};

// ───── 雪の 量が 1つの 地面（道・土・岸・がけ）─────
const lvl = (v) => { const q = (v >> 4) / 15; return q <= 0 || q >= 1 ? () => q : (x) => cl(q + ((x + 0.5) / 16 - 0.5) / 8); };
const wob = (x, y, v) => (cell(x, y, 4, 111 + (v & 1)) - 0.5) * 0.24;
// base の 上に、まわりの 草・雪が 入りこむ
const over = (basePx, rim, cut = 0.46) => (p, v, f, m) => {
  const [X, Y] = place(v), S = lvl(v);
  put(p, (x, y) => {
    const s = S(x), B = () => basePx(X + x, Y + y, s, f, x, y); if (!m) return B();
    const q = depth(m, x, y) + wob(x, y, v); if (q > cut) return landPx(X + x, Y + y, s); const R = rim(s);
    if (q > cut - R[1]) return R[0]; if (q > cut - R[1] - R[3]) return mix(B(), R[2], 0.5); return B();
  });
};
const pathPx = (X, Y, s) => { const n = wide(X, Y, 16, 651) * 0.6 + wide(X, Y, 8, 653) * 0.4, h = H(X >> 1, Y >> 1, 655), c = s * 1.6; const A = h > 0.965 ? '#b08c5c' : H(X, Y, 657) > 0.985 ? '#f4e2b8' : n > 0.62 ? '#dfc08c' : n < 0.34 ? '#c4a06c' : '#d2b07c', B = h > 0.965 ? '#b4c6dc' : n > 0.62 ? '#e4edf6' : n < 0.34 ? '#c8d8ea' : '#d6e3f0'; return c > 0.15 + n * 0.85 ? B : mix(A, '#c8c4bc', cl(s * 1.4)); };
const path = over(pathPx, (s) => [mix('#5aa850', '#ffffff', sm(0.3, 0.6, s)), 0.1, mix('#a88858', '#a8bcd6', sm(0.3, 0.6, s)), 0.14]);
const dirtPx = (X, Y, s) => { const n = wide(X, Y, 8, 661) * 0.6 + wide(X, Y, 16, 663) * 0.4, h = H(X >> 1, Y >> 1, 665); const c = h > 0.97 ? '#94683f' : H(X, Y, 667) > 0.985 ? '#ecc898' : n > 0.62 ? '#d0a272' : n < 0.36 ? '#b38458' : '#c2946a'; return s * 1.5 - 0.42 > n ? (n > s * 1.5 - 0.5 ? '#c4d4e6' : '#dde8f3') : c; };
const dirt = over(dirtPx, (s) => [mix('#5aa850', '#ffffff', sm(0.3, 0.6, s)), 0.09, '#94683f', 0.13]);

// ───── 川 ─────
// よこ 64・たて 16 で つながる むら（たてに 流れる）
const flow = (X, Y, nx, ny, s) => { const kx = 64 / nx, ky = 16 / ny, A = Math.floor(X / kx), B = Math.floor(Y / ky), u = X / kx - A, w = Y / ky - B, q = (i, j) => H(mod(i, nx), mod(j, ny), s), a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w); return (q(A, B) * (1 - a) + q(A + 1, B) * a) * (1 - b) + (q(A, B + 1) * (1 - a) + q(A + 1, B + 1) * a) * b; };
// 赤い 川: 熱い 湯。明るい だいだい色に、金色の 波がしらと 白い あわ
const redPx = (X, Y0, f) => {
  const Y = Y0 - f * 4, n = flow(X, Y, 16, 2, 671), q = Math.sin((Y + Math.sin(X * Math.PI / 8) * 2.4 + Math.sin(X * Math.PI / 32 + 1) * 5) * Math.PI / 8), z = flow(X, Y, 20, 1, 673);
  const bx = mod(X, 16) - 8, by = mod(Y + (X >> 4) * 6, 16) - 8, k = H(mod(X >> 4, 4), 5, 675), d = Math.hypot(bx - (k - 0.5) * 8, by); // あわ
  if (k > 0.3) { if (d < 1.2) return '#ffe6c0'; if (d < 2.2) return bx + by < (k - 0.5) * 8 ? '#fff6e0' : '#f9a870'; if (Math.hypot(bx - (k - 0.5) * 8 - 3.6, by - 2.6) < 0.9) return '#fff0d4'; }
  return q > 0.9 && z > 0.5 ? '#fff0c0' : q > 0.6 && z > 0.44 ? '#ffcf88' : n < 0.25 ? '#ee7646' : n > 0.7 ? '#ffaa72' : '#f98e56';
};
// 青い 川: 細かい 氷の かけら（ひし形）が 流れる
const bluePx = (X, Y0, f) => { const Y = Y0 - f * 4, n = flow(X, Y, 16, 2, 681), z = flow(X, Y, 14, 1, 683), cx = mod(X, 16) - 8, cy = mod(Y + (X >> 4) * 5, 16) - 8, k = H(mod(X >> 4, 4), 3, 685), d = Math.abs(cx - (k - 0.5) * 7) + Math.abs(cy) * 1.5, r = k > 0.36 ? 3.2 + k * 1.4 : 0; if (r && d < r) return d > r - 1.4 ? '#a8dcf4' : cy < 0 ? '#ffffff' : '#e4f6ff'; const q = Math.sin((Y + Math.sin(X * Math.PI / 16) * 2) * Math.PI / 8); return q > 0.8 && z > 0.56 ? '#c4ecfb' : q > 0.5 && z > 0.6 ? '#7cc8ee' : n < 0.27 ? '#3482c4' : n > 0.72 ? '#5cb6e8' : '#469ed8'; };
// 湯だまり: 白い 湯。赤い 川の がわは うすい 桃色・青い 川の がわは うすい 水色が、大きな うずで まざる（色は 雪の 量 s で かわる ＝ よこに くり返さない）
const milkPx = (X, Y, f, s = 0.5) => {
  const w1 = wide(X, Y, 4, 691) - 0.5, w2 = wide(X, Y, 8, 693) - 0.5, u = s + w1 * 1.15 + w2 * 0.45, g = Math.sin((u * 2.1 + f / 4) * Math.PI * 2), A = wide(X, Y, 8, 695);
  const c = u < 0.5 ? mix('#f9d3c6', '#eef3ea', cl(u * 2.1 + 0.05)) : mix('#eef3ea', '#aadcef', cl((u - 0.5) * 2.1)); // なめらかな うず
  if (g > 0.93 && A > 0.62) return '#ffffff'; return g > 0.6 ? mix(c, '#ffffff', 0.3) : g < -0.75 ? mix(c, '#8cc8d8', 0.14) : c;
};
const LV2 = [0, 0.51], bank = (m, x, y) => { const s = (k) => k * k * (3 - 2 * k), u = (x + 0.5) / 16, w = (y + 0.5) / 16, U = (u + s(u)) / 2, V = (w + s(w)) / 2, a = LV2[m & 1], b = LV2[(m >> 1) & 1], c = LV2[(m >> 2) & 1], d = LV2[(m >> 3) & 1]; return ((a * (1 - U) + b * U) * (1 - V) + (d * (1 - U) + c * U) * V) / 0.62; };
const river = (px, E) => (p, v, f, m) => {
  const [X, Y] = place(v), S = lvl(v), lo = m & 15, hi = m >> 4;
  put(p, (x, y) => {
    const s = S(x), B = px(X + x, Y + y, f, s);
    if (lo) { const q = bank(lo, x, y) + wob(x, y, v); if (q > 0.46) return landPx(X + x, Y + y, s); if (q > 0.38) return E[0]; if (q > 0.29) return E[1]; if (q > 0.2) return mix(B, E[2], 0.55); }
    if (hi) { const q = bank(hi, x, y) + (wide(X + x, Y + y, 16, 697) - 0.5) * 0.5; if (q > 0.42) return milkPx(X + x, Y + y, f, s); if (q > 0.24) return mix(B, milkPx(X + x, Y + y, f, s), sm(0.24, 0.42, q)); }
    return B;
  });
};
const red = river(redPx, ['#e8b888', '#fff0d0', '#ea7850']), blue = river(bluePx, ['#ffffff', '#cdeafa', '#286cac']), milk = river(milkPx, ['#d8c8b0', '#fff6e6', '#8cc4c8']);
// 丸太の 橋・とび石
const logs = (p, v, f, m) => { // mask 1北・4南 … 川の がわ（手すりの 丸太）、2東・8西 … 橋の はし（横木）
  const [X] = place(v), S = lvl(v); put(p, (x, y) => {
    const k = mod(X + x, 5.334), i = Math.floor((X + x) / 5.334), e = y + (H(i, 3, 701) - 0.5) * 2, s = S(x), snowy = s > 0.4 && wide(X + x, y, 16, 703) < (s - 0.3) * 1.1;
    if ((m & 1 && y < 3) || (m & 4 && y > 12)) { const q = m & 1 && y < 3 ? y : y - 13; return snowy && q < 2 ? '#ffffff' : q === 0 ? '#e8c498' : q === 1 ? ((X + x) % 16 < 2 ? '#fff0cc' : '#b8875c') : '#5c4030'; }
    if ((m & 2 && x > 12) || (m & 8 && x < 3)) { const q = m & 8 && x < 3 ? x : x - 13; return snowy ? '#f4f9ff' : q === 0 ? '#dcb484' : q === 1 ? '#a87850' : '#5c4030'; }
    if (snowy) return k < 1 ? '#c4d6ea' : '#eaf2fa'; return k < 1 ? '#5c4030' : k < 2 ? '#d0a070' : k > 4.4 ? '#8a6040' : H(X + x, e >> 1, 705) > 0.94 ? '#8a6040' : '#b4845a';
  });
};
const step = (p, v, f, m) => { ((m & 128) ? blue : red)(p, v, f, 0); const s = lvl(v)(8); p.ellipse(8, 9.4, 7, 5.4, m & 128 ? '#286cac' : '#d8683c'); p.ellipse(8, 8.4, 6.8, 5.2, '#6e6670'); p.ellipse(8, 7.4, 6.4, 4.6, '#a49a98'); p.ellipse(7, 6.4, 4.6, 2.8, s > 0.5 ? '#f4f9ff' : '#cfc6bc'); if (s > 0.5) p.ellipse(8, 6.8, 5.8, 3.6, '#e6eff9'); };

// ───── がけ: 夏は 赤い 岩に こけ、冬は 青い 岩に 雪と つらら ─────
const facePx = (X, Y, y, s) => {
  const n = wide(X, Y, 8, 711), k = Math.floor((X + Math.sin(Y * 0.2) * 1.2) / 6.4), r = mod(X + Math.sin(Y * 0.2) * 1.2, 6.4), h = H(mod(k, 10), Math.floor((y + H(mod(k, 10), 1, 713) * 9) / 9), 715), win = s + (wide(X, Y, 16, 717) - 0.5) * 0.5 > 0.5;
  const C = win ? ['#50689a', '#6a88b8', '#8cacd6', '#b8d2ee'] : ['#6e3e3c', '#8e5650', '#b0746a', '#d29c88'];
  const drip = 2 + Math.floor(H(X >> 1, 5, 719) * (win ? 7 : 4)); if (y < drip) return win ? (y < 2 ? '#ffffff' : (X & 1) ? '#e4f2fd' : '#c0def4') : y < 2 ? '#8ed464' : '#5aa850';
  if (r < 1) return C[0]; if (r < 2) return C[3]; const c = h > 0.6 ? C[2] : h > 0.25 ? C[1] : mix(C[0], C[1], 0.5); return y > 12 ? mix(c, C[0], 0.4) : n > 0.7 ? mix(c, C[3], 0.35) : c;
};
const cliff = (p, v, f, m) => {
  const [X, Y] = place(v), S = lvl(v), e = m >= 64 ? m & 15 : 0;
  if (m === SIDE || (m < 64 && m !== TOP) || (!(m & 128) && e & 4 && m !== TOP)) { put(p, (x, y) => facePx(X + x, Y + y, y, S(x))); if (m !== SIDE) { p.hline(0, 15, 15, '#2a2438'); if (e & 2) p.vline(15, 0, 15, '#3c3048'); if (e & 8) p.vline(0, 0, 15, '#3c3048'); } return; }
  // 上の 面: 草と 雪の つづき ＋ 岩の 頭
  // 冬の がけの 上は 青く かげらせる（歩ける 雪は 白い まま。ふちは こい 青の 線）
  const cap = (a, b, s) => { const n = wide(a, b, 8, 721) * 0.7 + wide(a, b, 16, 723) * 0.3; if (n <= 0.6) return landPx(a, b, s); const w = s + (wide(a, b, 16, 717) - 0.5) * 0.4 > 0.5, d = n - 0.6; return d < 0.025 ? (w ? '#5a74a4' : '#74443e') : d < 0.07 ? (w ? '#7c9ac8' : '#9a6258') : w ? '#e8f1fa' : '#bc8474'; };
  put(p, (x, y) => { const s = S(x), k = sm(0.3, 0.6, s) * 0.46, c = cap(X + x, Y + y, s); return k > 0 ? mix(c, '#6f8fc0', k) : c; });
  const E = (x) => (S(x) > 0.38 ? ['#3e5a8c', '#ffffff'] : ['#c4ee8c', '#5aa850']), win = S(8) > 0.38;
  if (e & 1) for (let x = 0; x < 16; x++) { p.set(x, 0, E(x)[0]); p.set(x, 1, E(x)[1]); } if (e & 4) for (let x = 0; x < 16; x++) { p.set(x, 15, E(x)[0]); p.set(x, 14, E(x)[1]); } if (e & 2) { if (win) p.vline(14, 0, 15, '#ffffff'); p.vline(15, 0, 15, win ? '#3e5a8c' : E(15)[1]); } if (e & 8) { if (win) p.vline(1, 0, 15, '#ffffff'); p.vline(0, 0, 15, E(0)[0]); }
};

// ───── 星の 落ちた 穴の まわり ─────
const rimPx = (X, Y, s) => { const n = wide(X, Y, 8, 731) * 0.6 + wide(X, Y, 16, 733) * 0.4, g = mod(X * 0.6 + Y + wave(X, Y, 7), 32), h = mod(X * 0.7 - Y + wave(Y, X, 6) + 9, 32); if (H(X, Y, 735) > 0.996) return '#f4e8ff'; if (g < 1 || (h < 1 && n > 0.42)) return '#4a3c5e'; if (g < 2 || (h < 2 && n > 0.42)) return '#a896c0'; const c = n > 0.62 ? '#8a7a9c' : n < 0.36 ? '#64547a' : '#76668a'; return s * 1.3 - 0.5 > n ? '#d4e0f2' : c; };
const rimG = over(rimPx, (s) => [mix('#8a7058', '#dfeaf6', sm(0.35, 0.65, s)), 0.1, '#4a3c5e', 0.16]);
const hole = (p, v) => put(p, (x, y) => (H(x + (v & 3) * 16, y, 741) > 0.99 ? '#8c74d0' : '#1c1438'));

// ───── 湯気の 洞くつ ─────
// 床: 湯の 花が つもった うすい 段々
const cfloorPx = (X, Y, s) => { const n = wide(X, Y, 4, 751) * 0.45 + wide(X, Y, 8, 753) * 0.55, k = n * 5, e = k - Math.floor(k), w = wide(X, Y, 8, 757), c = e < 0.07 ? '#b89c88' : e < 0.14 && w > 0.42 ? '#f4e6d4' : Math.floor(k) & 1 ? '#dac2ac' : '#d2b9a3'; return H(X, Y, 755) > 0.994 ? '#fff4e6' : mix(c, e < 0.14 && e >= 0.07 && w > 0.42 ? '#e4eefa' : '#a8c0dc', sm(0.35, 0.7, s + (n - 0.5) * 0.3) * 0.72); }; // 湯の 花の ひくい 段。すじは 少なく（人が 見やすい）
const cfloor = (p, v) => { const [X, Y] = place(v), S = lvl(v); put(p, (x, y) => cfloorPx(X + x, Y + y, S(x))); };
const cwallPx = (X, Y, y, s) => { const n = wide(X, Y, 8, 761), r = mod(X + Math.sin(Y * 0.15) * 1.6, 9), w = s + (n - 0.5) * 0.4 > 0.5, C = w ? ['#2c3458', '#445480', '#6078a8', '#94b4dc'] : ['#4a2c3c', '#6c4450', '#8e6064', '#bc8c80']; return r < 1.2 ? C[0] : r < 2.4 ? C[3] : r > 7.4 ? mix(C[0], C[1], 0.5) : y > 11 ? mix(C[1], C[0], 0.4) : n > 0.6 ? C[2] : C[1]; };
const cwall = (p, v, f, m) => {
  const [X, Y] = place(v), S = lvl(v), e = m >= 64 ? m & 15 : 0;
  if (m === SIDE || (m < 64 && m !== TOP) || (!(m & 128) && e & 4 && m !== TOP)) { put(p, (x, y) => (m !== SIDE && y < 2 ? (y ? '#d8b8a4' : '#fff0de') : cwallPx(X + x, Y + y, y, S(x)))); if (m !== SIDE) p.hline(0, 15, 15, '#1c1424'); return; }
  put(p, (x, y) => { const a = X + x, b = Y + y, n = wide(a, b, 8, 763), g = mod(a * 0.5 + b + wave(a, b, 5), 21), s = S(x); return mix(g < 1 ? '#241828' : n > 0.62 ? '#4c3846' : n < 0.32 ? '#382838' : '#423040', '#2c3858', s * 0.6); });
  const L = '#c8a898', l = '#7c5c60'; if (e & 1) { p.hline(0, 15, 0, L); p.hline(0, 15, 1, l); } if (e & 4) { p.hline(0, 15, 15, L); p.hline(0, 15, 14, l); } if (e & 2) { p.vline(15, 0, 15, L); p.vline(14, 0, 15, l); } if (e & 8) { p.vline(0, 0, 15, L); p.vline(1, 0, 15, l); }
};
const cpoolPx = (X, Y, f) => { const n = wide(X, Y, 8, 771) * 0.6 + wide(X, Y, 16, 773) * 0.4, a = Math.sin((n * 2.6 + f / 4) * Math.PI * 2); return a > 0.985 ? '#ffffff' : a > 0.92 ? '#c8f6ee' : n > 0.55 ? '#7cdcd4' : '#5cc4c8'; };
const cpool = (p, v, f, m) => { const [X, Y] = place(v), S = lvl(v); put(p, (x, y) => { const B = cpoolPx(X + x, Y + y, f), q = m ? depth(m, x, y) + wob(x, y, v) : 0; return q > 0.46 ? cfloorPx(X + x, Y + y, S(x)) : q > 0.36 ? '#fff6e6' : q > 0.27 ? '#c8a890' : q > 0.14 ? mix(B, '#d8fff4', 0.5) : B; }); };

// ───── 地図の 見本に 出る 小さな 絵 ─────
const G = { g: (p, v) => land(p, v & 15, 0, 0), s: (p, v) => snow(p, v & 15, 0, 0), d: (p, v) => dirt(p, v & 15, 0, 0), c: (p, v) => cfloor(p, v & 15), k: (p, v) => rimG(p, v & 15, 0, 0) }, dots = (g, ...l) => (p, v) => { G[g](p, v); for (const [x, y, a, b, c] of l) p.ellipse(x, y, a, b, c); };
const SMALL = {
  FILL: dots('d'), TREE: dots('g', [8, 13, 2, 3, '#7a5038'], [8, 6, 7, 6, '#2f7c50'], [6, 5, 4, 3, '#76c866'], [12, 6, 3, 4, '#eaf2fa']), BUSH: dots('g', [8, 9, 6.8, 4.8, '#2f7c50'], [6, 8, 4, 2.8, '#76c866']), BLOOM: dots('g', [8, 10, 1, 5, '#4f9f48'], [8, 6, 3.6, 3.4, '#ff7f6c'], [8, 6, 1.4, 1.4, '#ffe07a']),
  ROCK: dots('g', [8, 9, 6.8, 5.4, '#6a5a60'], [7, 8, 5.2, 3.8, '#a89a98']), VENT: dots('g', [8, 10, 6.4, 4.4, '#b89a84'], [8, 9, 5, 3, '#fff0dc'], [8, 9, 2.6, 1.4, '#5a4048']), REDGEM: dots('c', [8, 8, 4, 7, '#d8503c'], [7, 7, 2, 5, '#ffc080']), ICEGEM: dots('c', [8, 8, 4, 7, '#4c9cd8'], [7, 7, 2, 5, '#e4f8ff']),
  WEIR_R: dots('d', [8, 8, 7.4, 5, '#7a5038'], [8, 7, 6.8, 3.6, '#c08c5c']), WEIR_R_ON: dots('d', [8, 5, 7.4, 3, '#7a5038'], [8, 10, 6, 4, '#ec7a48']), WEIR_B: dots('d', [8, 8, 7.4, 5, '#5a5878'], [8, 7, 6.8, 3.6, '#a8a8c8']), WEIR_B_ON: dots('d', [8, 5, 7.4, 3, '#5a5878'], [8, 10, 6, 4, '#469ed8']),
  TENT: dots('d', [8, 9, 7.6, 6, '#e08a4c'], [8, 10, 3, 4.6, '#fff0d8']), TOWEL: dots('d', [8, 7, 7, 3.6, '#fffaf0'], [8, 12, 1, 3, '#8a6040']), OKE: dots('d', [8, 10, 6, 4.4, '#a87444'], [8, 7, 5, 2.4, '#ecc488']), SIGN: dots('d', [8, 12, 1, 3.6, '#8a6040'], [8, 6, 6.4, 4.4, '#d8a870']), LAMP: dots('d', [8, 11, 2, 4, '#8a7c78'], [8, 6, 3.6, 3.6, '#ffd070']),
  STAL: dots('c', [8, 9, 5, 6, '#a88a78'], [7, 6, 2.6, 5, '#f0dcc8']), STUMP: dots('d', [8, 9, 6, 4.6, '#7a5038'], [8, 7.6, 5, 3, '#dcb080']), SHARD: dots('k', [8, 8, 4, 6.4, '#8c74d0'], [7, 7, 2, 4.4, '#f4ecff']),
};
const GROUND = { GRASS: land, SNOW: snow, FLOWER: flower, PATH: path, RED: red, BLUE: blue, MILK: milk, CLIFF: cliff, DIRT: dirt, RIM: rimG, HOLE: hole, CFLOOR: cfloor, CWALL: cwall, CPOOL: cpool, LOGS: logs, STEP: step };
const named = (o) => Object.fromEntries(Object.entries(o).map(([k, f]) => [t(k), f]));
export const C16A_PAINTERS = { ...named(SMALL), ...named(GROUND) }, C16A_FRAMES = named({ RED: 4, BLUE: 4, MILK: 4, CPOOL: 4, STEP: 4 }), C16A_SPEED = named({ RED: 460, BLUE: 460, MILK: 460, CPOOL: 460, STEP: 460 });

// ───── となりを 見て、絵を きめる ─────
const LANDS = of('GRASS', 'SNOW', 'FLOWER'), WALLS = of('CLIFF', 'CWALL'), RIVS = of('RED', 'BLUE', 'MILK', 'STEP', 'LOGS'), WARM = new Set(['RED', 'MILK'].map(t)), grass15 = (k) => k >= 1301 && k <= 1660;
const green = (k) => LANDS.has(k) || k === t('CLIFF') || grass15(k);
const bits = (at, x, y, ok) => { const c = (i, j) => (ok(at(i - 1, j - 1)) || ok(at(i, j - 1)) || ok(at(i - 1, j)) || ok(at(i, j)) ? 1 : 0); return c(x, y) | (c(x + 1, y) << 1) | (c(x + 1, y + 1) << 2) | (c(x, y + 1) << 3); };
function look(k, at, x, y) {
  const m = C15A_EXT.map, p = ((y & 3) << 2) | (x & 3), S = (i, j) => snowAt(m, i, j) ?? (k === t('SNOW') ? 1 : 0);
  if (LANDS.has(k)) { const q = (i, j) => Math.round(S(i, j) * 7), L = q(x, y) | (q(x + 1, y) << 3) | (q(x + 1, y + 1) << 6) | (q(x, y + 1) << 9); return [p | ((L >> 8) << 4), L & 255]; }
  const v = p | (Math.round(S(x + 0.5, y + 0.5) * 15) << 4);
  if (WALLS.has(k)) { const o = (i, j) => { const q = at(i, j); return q !== -1 && !WALLS.has(q); }; return [v, 64 | (o(x, y - 1) ? 1 : 0) | (o(x + 1, y) ? 2 : 0) | (o(x, y + 1) ? 4 : 0) | (o(x - 1, y) ? 8 : 0)]; }
  if (k === t('STEP')) { let n = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = at(x + i, y + j); n += q === t('BLUE') ? 1 : WARM.has(q) ? -1 : 0; } return [v, n > 0 ? 128 : 0]; }
  if (k === t('LOGS')) { const e = (i, j, b) => { const q = at(i, j); return q !== -1 && q !== k ? b : 0; }; return [v, e(x, y - 1, 1) | e(x + 1, y, 2) | e(x, y + 1, 4) | e(x - 1, y, 8)]; }
  if (RIVS.has(k)) return [v, bits(at, x, y, (q) => q !== -1 && !RIVS.has(q)) | (k === t('MILK') ? 0 : bits(at, x, y, (q) => q === t('MILK')) << 4)];
  if (k === t('PATH') || k === t('DIRT') || k === t('RIM')) return [v, near(at, x, y, green)];
  if (k === t('CPOOL')) return [v, near(at, x, y, (q) => q !== -1 && q !== k)];
  return [v, 0];
}
const prev = C15A_EXT.look;
C15A_EXT.look = (k, at, x, y) => (k >= 1681 && k <= 1730 ? look(k, at, x, y) : prev?.(k, at, x, y));
C15A_EXT.under.push([of('GRASS', 'FLOWER', 'CLIFF'), t('GRASS')], [of('SNOW'), t('SNOW')], [of('DIRT', 'PATH'), t('DIRT')], [of('RIM', 'HOLE'), t('RIM')], [of('CFLOOR', 'CWALL', 'CPOOL'), t('CFLOOR')], [of('RED'), t('RED')], [of('BLUE'), t('BLUE')]);
for (const k of Object.keys(SMALL)) C15A_STAND.add(t(k));
for (const k of ['RED', 'BLUE', 'MILK', 'CPOOL', 'STEP']) C15A_MOVE.add(t(k));

// ───── 2.5D ─────
const HI = named({ CLIFF: 1.8, CWALL: 2 });
export function c16aBlockSpec(id, v) { const h = HI[id]; return h ? { h, top: ['t', id, v & 3, TOP], side: ['t', id, v & 3, SIDE], south: ['t', id, v & 3, SIDE] } : null; }
export const C16A_WALLS = WALLS; // field3d.js の shellTop: 上の 面と よこの 面を その マスの 雪の 量で
