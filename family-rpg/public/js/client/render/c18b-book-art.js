// 第6部 第1章 第2幕 9-2 の 帳面の 大写し（cut_b_book）※ ネタバレ注意。月の 光。行と 丸の 数は shared/data/c18b-book.js
//   ['pic18', 'cut_b_book', { turn 0 はじめの 見ひらき → 1 つぎの 見ひらき, at: [x, y] まん中に する 所, k 大きさ（1 = 全体）, ms うつる 長さ }]。同じ 絵を 続けて 出すと なめらかに うつる
//   名前は 読めない 線だけ。丸の 無い 行は、まわりと 同じ 紙の まま（色も 印も 付けない）
import { fine, put, glow, joint, nail, OLD, so, mix, cl, rnd } from './c18a-cut-art.js';
import { makeCanvas } from './pixel.js';
import { BOOK_ROWS, PG, bookRow } from '../../shared/data/c18b-book.js';

const { sin, cos, min, max, abs, hypot, PI } = Math, TAU = PI * 2, Q = 10, SH = PG.y1 - PG.y0; // Q … 1たんいの ドット（近づいても あらく ならない ように 細かい）
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const COAT = so(['#2c3a40', '#3c4d52', '#526468', '#6c7f80', '#90a09c', '#c0cac0'], '#1a2228'), OLDN = so(['#b07c68', '#cc9c84', '#e2bca2', '#f0d6c0', '#fbeadc', '#ffffff'], '#6a3c30');

// 頁 1まい（左はし 0・上 0）。p … 0〜3
function page(p) {
  const W = PG.w, c = makeCanvas(Math.round(W * Q), Math.round(SH * Q)), g = c.getContext('2d'), left = p % 2 === 0, R = (i, s = 0) => rnd(i + p * 57, s); g.scale(Q, Q);
  g.fillStyle = '#ddd0ae'; g.fillRect(0, 0, W, SH);
  for (let i = 0; i < 46; i++) glow(g, R(i, 1) * W, R(i, 2) * SH, 5 + R(i, 3) * 13, i % 3 ? '188,164,118' : '246,238,212', 0.16, 3 + R(i, 4) * 9); // 古い 紙の むら
  for (let i = 0; i < 620; i++) { const x = R(i, 5) * W, y = R(i, 6) * SH, a = R(i, 7) * PI, l = 0.5 + R(i, 8) * 1.7; g.strokeStyle = i % 2 ? 'rgba(138,112,70,0.2)' : 'rgba(255,250,230,0.26)'; g.lineWidth = 0.07 + R(i, 9) * 0.07; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l * 0.5 + 0.2, y + sin(a) * l * 0.5, x + cos(a) * l, y + sin(a) * l); g.stroke(); } // すきこんだ せんい
  for (const [q, e] of [[[0, 0, 7, 0], left], [[W, 0, W - 7, 0], !left], [[0, 0, 0, 6], 1], [[0, SH, 0, SH - 8], 1]]) if (e) { g.fillStyle = lin(g, ...q, [0, 'rgba(134,98,52,0.42)'], [1, 'rgba(134,98,52,0)']); g.fillRect(0, 0, W, SH); } // 手ずれで やけた はし
  for (let i = 0; i < 9; i++) { const e = left ? R(i, 20) * 3.4 : W - R(i, 20) * 3.4, side = R(i, 21) < 0.5; glow(g, side ? e : R(i, 22) * W, side ? R(i, 22) * SH : SH - R(i, 23) * 4, 0.6 + R(i, 24) * 1.5, '120,84,44', 0.24); }
  const h0 = (left ? 0 : 1.6) + PG.head, xe = W - 3.6;
  for (let i = 0; i <= 16; i++) { const y = PG.top - PG.y0 + (i - 0.5) * PG.step; g.strokeStyle = 'rgba(112,84,54,0.34)'; g.lineWidth = 0.13; g.beginPath(); g.moveTo(h0 - 2.3, y); for (let k = 1; k <= 6; k++) g.lineTo(mix(h0 - 2.3, xe, k / 6), y + (R(i * 7 + k, 30) - 0.5) * 0.14); g.stroke(); } // けい線
  let n = 1; for (let k = 0; k < p; k++) n += BOOK_ROWS[k];
  for (let r = 0; r < BOOK_ROWS[p]; r++, n++) { const o = bookRow(n), y = o.y - PG.y0; scrawl(g, h0 + 4.2, y, xe, n); if (!o.blank) ringInk(g, h0, y, n); }
  g.fillStyle = lin(g, left ? W : 0, 0, left ? W - 11 : 11, 0, [0, 'rgba(48,34,30,0.62)'], [0.25, 'rgba(70,50,38,0.3)'], [1, 'rgba(90,66,46,0)']); g.fillRect(0, 0, W, SH); // のどの かげ
  return c;
}
// 名前と 場所: 筆の 細い 線が うねる だけ（字の 形は 作らない）
function scrawl(g, x, y, xe, n) {
  const R = (i, s) => rnd(i * 3.7 + n * 13.1, s + 40), pale = 0.5 + R(0, 9) * 0.2, seg = [4.6 + R(1, 1) * 2.4, 5.4 + R(1, 2) * 3, 0, 8 + R(1, 3) * 5]; let at = x;
  for (let k = 0; k < 4; k++) { const l = seg[k]; if (!l) { at += 2.6; continue; } let q = R(k, 4) * 6, A = 0.5; const N = Math.ceil(l / 0.05), am = (c) => (0.12 + R(k * 31 + c, 6) ** 1.6 * 1.05); for (let i = 0; i < N; i++) { const u = i / N, w0 = at + u * l; if (w0 > xe - 1.4) break; q += 0.13 + R(k * 40 + (i >> 5), 5) * 0.12; const c = Math.floor(q / PI); A += (am(c) - A) * 0.12; const a = min(1, u * 9, (1 - u) * 9), w = w0 + cos(q) * A * 0.42, Y = y + 0.2 + sin(q) * A * a * (c % 2 ? 1.15 : 0.7) - 0.1 * A + sin(u * 5 + n) * 0.14, t = 0.075 + 0.1 * max(0, sin(q + 0.6)); if (R(k * 50 + c, 7) < 0.16) continue; g.fillStyle = `rgba(58,46,48,${pale})`; g.beginPath(); g.ellipse(w, Y, t * 1.15, t, 0, 0, TAU); g.fill(); } at += l + 1 + R(k, 8) * 0.8; }
}
// 少し ふるえた 丸。ひとつずつ、筆の 入りと 重なりが ちがう。その たびに おろした 新しい 筆なので、墨は こい
function ringInk(g, x, y, n) {
  const R = (s) => rnd(n * 9.3, s + 70), a0 = -1.9 + (R(1) - 0.5) * 1.1, rx = 1.34 + (R(2) - 0.5) * 0.24, ry = 1.38 + (R(3) - 0.5) * 0.24, over = 0.24 + R(4) * 0.5, N = 150, tilt = (R(5) - 0.5) * 0.5, dx = (R(6) - 0.5) * 0.4, dy = (R(7) - 0.5) * 0.4;
  for (let i = 0; i <= N; i++) { const u = i / N, a = a0 + u * (TAU + over), tr = sin(a * 9 + R(8) * 9) * 0.014 + sin(a * 17 + R(9) * 9) * 0.011 * (0.4 + u) + sin(a * 2.3 + R(10) * 9) * 0.07, k = 1 + tr + (u - 0.5) * 0.12 * (R(11) - 0.3), px = cos(a) * rx * k, py = sin(a) * ry * k, w = 0.27 * (u < 0.06 ? 0.7 + u * 8 : 1.18 - u * 0.52) * (1 + sin(a * 5 + R(12) * 9) * 0.1); g.fillStyle = `rgba(26,22,30,${u > 0.86 ? 0.75 : 0.94})`; g.beginPath(); g.arc(x + dx + px * cos(tilt) - py * sin(tilt), y + dy + px * sin(tilt) + py * cos(tilt), w, 0, TAU); g.fill(); }
}
// クガの 手: 下から 帳面を ささえる（手前に 出るのは 親指だけ）。原点は 親指の 先。d … 1 右手・-1 左手
function holdBack(K, d) { const s = K.tube([[d * 30, 92], [d * 20, 52], [d * 16, 38]], [19, 16.4, 15], COAT); K.crease([[d * 14, 44], [d * 22, 58], [d * 22, 80]], 1.8, -0.3, [s]); K.crease([[d * 28, 48], [d * 27, 62], [d * 33, 84]], 1.4, 0.2, [s]); const p = K.poly([[d * -6, 8], [d * 14, 4], [d * 24, 14], [d * 25, 32], [d * 8, 38], [d * -5, 28]], OLD, { sph: [d * 8, 18, 22, 24], cast: false }, 5); K.crease([[d * 4, 24], [d * 10, 30], [d * 18, 32]], 1, -0.3, [p]); K.tube([[d * 2, 40], [d * 16, 36], [d * 30, 35]], [3.4, 3.8, 3.4], COAT, { cast: true, bias: 0.14 }); }
function holdThumb(K, d) { const a = K.tube([[d * 8, 24], [d * 5.6, 17], [d * 3.6, 10]], [7.4, 6.4, 5.4], OLD, { cast: false }), b = K.tube([[d * 4, 11], [d * 2, 5.4], [d * 0.6, 0]], [5.4, 4.9, 4], OLD, { cast: true, ol: 'soft' }); joint(K, d * 3.6, 10, 1.25, 5, 1, [a, b]); nail(K, d * 0.8, 1.4, 1.36, 7.6, 5.8, OLDN, 1); }

export function book(W, H) {
  const u = min(W, H) / 100, PGS = [0, 1, 2, 3].map(page), th = [-1, 1].map((d) => fine(70, 130, (K) => holdThumb(K.sub(0, -30), d))), hb = [-1, 1].map((d) => fine(110, 200, (K) => holdBack(K.sub(0, -20), d)));
  const X0 = -W / 2 / u, Y0 = -H / 2 / u, FW = W / u, FH = H / u;
  // ひざ: こい 色の 布
  const lap = makeCanvas(Math.round(FW * 3), Math.round(FH * 3)), l = lap.getContext('2d'); l.scale(3, 3); l.translate(-X0, -Y0); l.fillStyle = '#262c3c'; l.fillRect(X0, Y0, FW, FH);
  for (let i = 0; i < 34; i++) glow(l, X0 + rnd(i, 1) * FW, Y0 + rnd(i, 2) * FH, 18 + rnd(i, 3) * 40, i % 2 ? '70,80,104' : '12,14,24', 0.3, 8 + rnd(i, 4) * 26);
  for (let i = 0; i < 9; i++) { const x = X0 + (i + 0.5) / 9 * FW; for (const [d, c] of [[0, 'rgba(8,10,20,0.24)'], [1.6, 'rgba(120,132,160,0.12)']]) { l.strokeStyle = c; for (let q = 1; q < 5; q++) { l.lineWidth = q * 1.3; l.beginPath(); l.moveTo(x + d + 14 * (rnd(i, 5) - 0.5), Y0 - 5); l.bezierCurveTo(x + d + 10, Y0 + FH * 0.3, x + d - 12, Y0 + FH * 0.6, x + d + 20 * (rnd(i, 6) - 0.5), Y0 + FH + 5); l.stroke(); } } }
  const pageAt = (g, p) => g.drawImage(PGS[p], p % 2 ? 0 : -PG.w, PG.y0, PG.w, SH);
  // めくれる 頁: たての すじに 切って、まがった 紙に そわせる（のどから 外へ）
  function leaf(g, t) {
    const n = 48, d = PG.w / n, v = sin(PI * t), P = [[0, 0]]; let x = 0, z = 0; for (let i = 0; i < n; i++) { const a = cl(PI * t + v * 0.75 * (0.5 - (i + 0.5) / n) * (t < 0.5 ? -1 : 1), 0, PI); x += cos(a) * d; z += sin(a) * d; P.push([x, z]); }
    g.save(); g.globalCompositeOperation = 'multiply'; const e = P[n], k = e[0] + e[1] * 0.3; g.fillStyle = lin(g, 0, 0, k || 1, 0, [0, `rgba(40,36,60,${0.5 * v})`], [0.7, `rgba(40,36,60,${0.4 * v})`], [1, 'rgba(40,36,60,0)']); g.beginPath(); g.moveTo(0, PG.y0); g.lineTo(k, PG.y0 + 2); g.lineTo(k, PG.y1); g.lineTo(0, PG.y1); g.fill(); g.restore(); // かげ
    for (let i = n - 1; i >= 0; i--) { const [a, za] = P[i], [b, zb] = P[i + 1], back = b < a, c = PGS[back ? 2 : 1], sw = c.width / n, up = (za + zb) * 0.08, w = abs(b - a) + 0.12, x0 = min(a, b), sl = 1 - abs(b - a) / d; g.drawImage(c, back ? c.width - (i + 1) * sw : i * sw, 0, sw, c.height, x0, PG.y0 - up, w, SH + up * 0.5); g.fillStyle = `rgba(20,22,44,${back ? 0.12 * v + sl * 0.3 : sl * 0.42})`; g.fillRect(x0, PG.y0 - up, abs(b - a), SH + up * 0.5); }
  }
  return {
    tick(g, s, o = {}) {
      const t = cl(o.turn ?? 0), k = max(1, o.k ?? 1), at = o.at || [0, 0], c = cl((k - 1) / 1.2), v = sin(PI * t); g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.setTransform(u * k, 0, 0, u * k, W / 2 - (at[0] * c + sin(s * 0.31) * 0.22) * u * k, H / 2 - (at[1] * c + sin(s * 0.43 + 1) * 0.26) * u * k);
      const E = 0.6; g.drawImage(lap, X0 - FW * E, Y0 - FH * E, FW * (1 + E * 2), FH * (1 + E * 2)); hb.forEach((q, i) => put(g, q, (i ? 1 : -1) * 28, 61));
      // かげ・表紙・紙の あつみ
      glow(g, 4, 8, 78, '4,6,16', 0.75, 66); g.fillStyle = '#33241f'; g.beginPath(); g.roundRect(-51, -44.6, 102, 90.4, 1.6); g.fill(); g.strokeStyle = 'rgba(150,112,80,0.4)'; g.lineWidth = 0.4; g.stroke(); for (let i = 7; i > 0; i--) { const e = i * 0.42; g.fillStyle = i % 2 ? '#b8a67e' : '#8e7c5c'; g.fillRect(-PG.w - e, PG.y0 + e * 0.5, PG.w * 2 + e * 2, SH + e * 0.6); }
      if (t <= 0) { pageAt(g, 0); pageAt(g, 1); } else if (t >= 1) { pageAt(g, 2); pageAt(g, 3); } else { pageAt(g, 0); pageAt(g, 3); leaf(g, t); }
      g.strokeStyle = 'rgba(36,26,28,0.7)'; g.lineWidth = 0.3; g.beginPath(); g.moveTo(0, PG.y0); g.lineTo(0, PG.y1); g.stroke(); put(g, th[0], -28, 69); put(g, th[1], 28 + v * 10, 69 + v * 24);
      // 月の 光: 左上の 小さい まどから。火の 色は 入れない
      const all = () => g.fillRect(X0 - 60, Y0 - 60, FW + 120, FH + 120), b = sin(s * 0.17) * 5; g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, -50, -60, 50, 60, [0, '#d6e0f2'], [0.45, '#aebcdc'], [1, '#66749e']); all(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = lin(g, -64 + b, 0, 66 + b, 46, [0, 'rgba(226,240,255,0)'], [0.2, 'rgba(226,240,255,0.75)'], [0.62, 'rgba(226,240,255,0.6)'], [0.9, 'rgba(226,240,255,0)']); all(); g.globalCompositeOperation = 'screen'; glow(g, -20 + b, -30, 80, '150,184,232', 0.13, 70);
      for (let i = 0; i < 22; i++) { g.fillStyle = `rgba(222,234,252,${0.13 + 0.12 * sin(s * 0.9 + i)})`; g.beginPath(); g.arc(-40 + rnd(i, 90) * 84 + sin(s * 0.24 + i) * 3, mix(-60, 60, (rnd(i, 91) + s * 0.006) % 1), 0.16, 0, TAU); g.fill(); }
      g.restore(); const q = g.createRadialGradient(W / 2, H / 2, min(W, H) * 0.3, W / 2, H / 2, hypot(W, H) / 2); q.addColorStop(0, 'rgba(8,10,26,0)'); q.addColorStop(1, `rgba(8,10,26,${0.62 + c * 0.14})`); g.fillStyle = q; g.fillRect(0, 0, W, H);
    },
  };
}
