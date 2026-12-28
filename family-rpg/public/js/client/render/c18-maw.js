// 第6部 第1章 第1幕: 船呑みの 大きな 絵（台本の ['pic18', 'maw', { … }]。c18-pics.js から）※ ネタバレ注意
//   { open 口 0〜1, body 雲から 出た 長さ 0〜1（0 … うずの 真ん中の 暗い 口 だけ）, eye 奥の 目 0〜1, ship 船の いち 0〜1, puff えらの ふくらみ 0→1 で 1度 }
//   頭・あご・えら・体の 絵は c18-maw-art.js（戦いの 絵と おなじ 部品）。体は まっすぐな 1まいを、道に そって 細く 切って ならべる
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { mawArt, HINGE, EYE18 } from './c18-maw-art.js';

const TAU = Math.PI * 2, R = (i, s = 0) => hash2(i, s, 181), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ez = (v) => { const u = cl(v); return u * u * (3 - 2 * u); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const grad = (q, s) => { s.forEach(([t, c]) => q.addColorStop(t, c)); return q; }, rad = (g, x, y, r0, r1, ...s) => grad(g.createRadialGradient(x, y, r0, x, y, r1), s);
// うずから 頭の つけねまで（まんなかから、短い 辺を 1 と して）。右へ 出て、下で 左へ もどる → 頭は 左を 向く
const WAY = [[0, 0], [0.07, 0.02], [0.3, 0.06], [0.47, 0.27], [0.42, 0.53], [0.2, 0.62], [0.05, 0.6]];
const way = (v) => { const n = WAY.length - 1, q = cl(v) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, P = (m) => WAY[cl(m, 0, n)], c = (d) => { const a = P(i - 1)[d], b = P(i)[d], e = P(i + 1)[d], h = P(i + 2)[d]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - h) * f * f + (3 * b - a - 3 * e + h) * f * f * f); }; return [c(0), c(1)]; };
const swirl = (s) => { const n = 560, c = makeCanvas(n, n), g = c.getContext('2d'); g.translate(n / 2, n / 2); g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const r = n * (0.05 + 0.44 * Math.sqrt(R(i, 104 + s))), a = R(i, 105 + s) * TAU, l = 0.35 + R(i, 106 + s) * 1.1, q = r / n; g.strokeStyle = R(i, 107 + s) > 0.5 ? `rgba(206,210,208,${0.03 + q * 0.12})` : `rgba(40,46,56,${0.17 - q * 0.24})`; g.lineWidth = 3 + R(i, 108 + s) * 15 * (0.4 + q); g.beginPath(); for (let k = 0; k <= 10; k++) { const v = k / 10; g.lineTo(Math.cos(a + v * l) * r * (1 - v * l * 0.13), Math.sin(a + v * l) * r * (1 - v * l * 0.13)); } g.stroke(); } g.globalCompositeOperation = 'destination-in'; g.fillStyle = rad(g, 0, 0, 0, n / 2, [0, '#000'], [0.72, '#000'], [1, 'rgba(0,0,0,0)']); g.fillRect(-n / 2, -n / 2, n, n); return c; };
const put = (g, a, r) => g.drawImage(a.c, a.x * r, a.y * r, a.w * r, a.h * r);

export const makeMaw = ({ boat, edge }) => (W, H) => {
  const A = mawArt(), S = [swirl(0), swirl(20)], u = Math.min(W, H), wide = W > H, cx = W * (wide ? 0.47 : 0.42), cy = H * (wide ? 0.26 : 0.27), sy = wide ? Math.min(1, (H * 0.72 - cy) / (u * 0.6)) : 1.3, R0 = u * (wide ? 0.166 : 0.142), N = Math.round(cl(u / 6, 70, 150));
  const at = (v, t) => { const [x, y] = way(v); return [cx + x * u * (wide ? 1.15 : 0.9) + Math.sin(t * 0.45 - v * 5) * u * 0.012 * v, cy + y * u * sy + Math.cos(t * 0.4 - v * 4) * u * 0.011 * v]; }, big = (v) => R0 * (0.1 + 0.9 * Math.pow(v, 0.72));
  const hx0 = HINGE[0] / 40, hy0 = HINGE[1] / 40, B = A.body, sc = B.c.width / B.w;
  // うずの 中の 口（正面）
  const front = (g, t, op, al) => {
    const a = u * (0.075 + op * 0.115), b = a * (0.3 + op * 0.42); g.save(); g.globalAlpha = al; g.translate(cx, cy);
    g.save(); g.scale(a * 1.24, Math.max(1, b * 1.3)); g.fillStyle = rad(g, 0, 0, 0.5, 1.2, [0, '#07080c'], [0.76, 'rgba(10,12,18,0.95)'], [1, 'rgba(20,24,32,0)']); g.beginPath(); g.arc(0, 0, 1.2, 0, TAU); g.fill(); g.restore();
    if (op > 0.04) { g.save(); g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, TAU); g.clip(); g.globalAlpha = al * 0.34 * op; g.scale(1, b / a); g.rotate(t * 0.5); const z = a * 2.3; g.drawImage(S[1], -z / 2, -z / 2, z, z); g.restore(); g.globalAlpha = al * cl((op - 0.04) * 5); const k = a / 1.62, h = b / 1.08 / k; for (const [n, d] of [['low', 1], ['top', -1]]) { g.save(); g.translate(0, d * (1 - op) * b * 0.12); g.scale(1, mix(0.62, 1, op) * Math.min(1.1, h)); put(g, A[n], k); g.restore(); } g.globalAlpha = al * (1 - op * 0.72); g.fillStyle = rad(g, 0, 0, a * 0.2, a * 1.6, [0, 'rgba(14,16,22,0.9)'], [1, 'rgba(14,16,22,0)']); g.save(); g.scale(1, 0.62); g.fillRect(-a * 1.7, -a * 1.7, a * 3.4, a * 3.4); g.restore(); }
    g.restore();
  };
  const slice = (g, img, v, k, m, w, w0) => { const q = cl((k - v) * 1.02, 0, 1) * (B.c.width - w0 - 2), z = m / 0.725 / sc; g.drawImage(img, q, 0, w0, B.c.height, -w / 2, B.y * m / 0.725, w, B.c.height * z); };
  let side = 0, from = -9, seen = -9; // 頭の むき（1 左・-1 右）。かわる 時は 半秒で 体を ひねる
  return (g, t, o) => {
    const op = o.open || 0, k = cl(o.body || 0), out = ez(k * 5), puff = o.puff ? Math.sin(cl(o.puff) * Math.PI) : 0.05 + 0.05 * Math.sin(t * 0.8); g.fillStyle = grad(g.createLinearGradient(0, 0, 0, H), [[0, '#666c76'], [1, '#8a8f92']]); g.fillRect(0, 0, W, H);
    const Z = Math.hypot(W, H) / u; S.forEach((c, i) => { g.save(); g.translate(cx, cy); g.scale(1.3, 0.68); g.rotate(t * (i ? 0.2 : 0.11) + i); const z = u * (i ? 1.5 : Math.max(2.3, Z * 1.5)); g.drawImage(c, -z / 2, -z / 2, z, z); g.restore(); });
    g.fillStyle = rad(g, cx, cy, 0, u * 0.3, [0, 'rgba(18,20,28,0.88)'], [1, 'rgba(18,20,28,0)']); g.fillRect(cx - u * 0.3, cy - u * 0.3, u * 0.6, u * 0.6);
    if (out < 1) front(g, t, op, 1 - out);
    let hx = cx, hy = cy;
    if (k > 0.01) {
      // 体: 遠い 方から。細く 切って 道に そわせる。遠い ほど かすむ
      g.imageSmoothingEnabled = true; const len = 1.62 * u * k; for (let i = 0; i <= N; i++) {
        const v = (i / N) * k, [x, y] = at(v, t), [q, z] = at(Math.min(1, v + 0.012), t), [q0, z0] = at(Math.max(0, v - 0.012), t), th = Math.atan2(z - z0, q - q0), m = big(v) * 1.14, w = Math.max(3, len / N * 1.9), w0 = cl((B.c.width / (N * 1)) * 1.5, 6, 60); const al = out * cl(v * 3.4) ** 2, f = cl(0.86 - v * 1.15), up = cl(0.5 - Math.cos(th) * 1.5); if (al < 0.004) continue;
        for (const [d, e] of up > 0.5 ? [[1, 1], [-1, (1 - up) * 2]] : [[-1, 1], [1, up * 2]]) { if (e < 0.02) continue; g.save(); g.globalAlpha = al * e; g.translate(x, y); g.rotate(th); g.scale(-1, -d); slice(g, B.c, v, k, m, w, w0); if (f > 0.02) { g.globalAlpha *= f; slice(g, A.fog, v, k, m, w, w0); } g.restore(); } // 背びれは いつも 上（曲がり角で 体を ひねる）
      }
      // 頭（横顔）
      const [x1, y1] = at(k, t), [x0, y0] = at(Math.max(0, k - 0.05), t), dir = Math.atan2(y1 - y0, x1 - x0), r = big(k), cs = -Math.cos(dir);
      if (!side || Math.abs(t - seen) > 1) side = cs < 0 ? -1 : 1; else if (cs * side < -0.12) { side = -side; from = t; } seen = t; const tw = mix(-side, side, ez((t - from) / 0.5)), turning = 1 - Math.abs(tw);
      hx = x1 + Math.cos(dir) * r * 2.2; hy = y1 + Math.sin(dir) * r * 2.2;
      // 首の 先: まるく とじる（切り口を 見せない）
      g.save(); g.globalAlpha = out; g.translate(x1, y1); g.rotate(dir); g.fillStyle = '#10141f'; g.beginPath(); g.ellipse(0, 0, r * 0.98, r * 0.86, 0, 0, TAU); g.fill(); g.fillStyle = grad(g.createLinearGradient(0, -r, 0, r), [[0, '#263140'], [0.5, '#384656'], [1, '#263140']]); g.beginPath(); g.ellipse(-r * 0.03, 0, r * 0.94, r * 0.82, 0, 0, TAU); g.fill(); g.restore();
      // むきを かえる 半秒は、前の むきと 次の むきを かさねて うつす。はばは 7わり より 細く しない
      const wd = Math.max(0.7, Math.abs(tw)), mixed = cl((tw * side + 1) / 2);
      for (const [fl, al] of turning > 0.01 ? [[-side, 1 - ez(mixed * 2 - 1)], [side, ez(mixed * 1.8 - 0.3)]] : [[side, 1]]) { if (al < 0.01) continue; g.save(); g.globalAlpha = out * al; g.translate(x1, y1); g.rotate(dir + Math.PI + Math.sin(t * 0.5) * 0.02); g.scale(1, fl * wd);
      const up = op * 0.3, lo = -op * 0.52, turn = (a, f) => { g.save(); g.translate(hx0 * r, hy0 * r); g.rotate(a); g.translate(-hx0 * r, -hy0 * r); f(); g.restore(); }, end = (a, x, y) => { const p = x * r - hx0 * r, q = y * r - hy0 * r; return [hx0 * r + Math.cos(a) * p - Math.sin(a) * q, hy0 * r + Math.sin(a) * p + Math.cos(a) * q]; };
      { const [ax, ay] = end(up, -2.7, 0), [bx, by] = end(lo, -2.62, 0.38), [ex, ey] = end(lo, -1.2, 0.6); g.fillStyle = grad(g.createLinearGradient(r * 0.2, 0, -r * 2.6, r * 0.3), [[0, '#07080c'], [0.55, '#0c0e15'], [1, '#1b2029']]); g.beginPath(); g.moveTo(r * 0.7, -r * 0.1); g.lineTo(-r * 0.8, -r * 0.3 - up * r); g.lineTo(ax, ay); g.quadraticCurveTo((ax + bx) / 2 + r * 0.5, (ay + by) / 2, bx, by); g.lineTo(ex, ey); g.lineTo(r * 0.7, r * 0.8); g.closePath(); g.fill(); }
      turn(lo, () => put(g, A.jaw, r));
      turn(up, () => { put(g, A.head, r); const e = o.eye ? cl(+o.eye) : 0; if (e) { const n = e * (0.74 + 0.26 * Math.sin(t * 0.9)), x = EYE18[0] / 40 * r, y = EYE18[1] / 40 * r; g.fillStyle = rad(g, x, y, 0, r * 0.4, [0, `rgba(140,214,200,${0.5 * n})`], [1, 'rgba(140,214,200,0)']); g.fillRect(x - r * 0.4, y - r * 0.4, r * 0.8, r * 0.8); oval(g, x, y, r * 0.075, r * 0.052, `rgba(95,160,156,${n})`); oval(g, x - r * 0.006, y, r * 0.038, r * 0.028, `rgba(232,255,240,${n})`); } });
      g.save(); g.translate(r * 0.4, 0); g.scale(0.8 + puff * 0.36, 0.74 + puff * 0.42); g.rotate(-puff * 0.1 + Math.sin(t * 0.7) * 0.015); g.translate(-r * 0.4, 0); put(g, A.gill, r); g.restore();
      g.restore(); }
      if (turning > 0.01) { // 首に 雲の うずを かける
        for (let i = 0; i < 3; i++) { const z = r * (4.2 + i * 1.1), a = dir + (i - 1) * 0.9; g.save(); g.globalAlpha = out * cl(turning * 1.5) * 0.9; g.translate(x1 - Math.cos(dir) * r * 0.25 + Math.cos(a + 1.57) * r * (i - 1) * 0.5, y1 - Math.sin(dir) * r * 0.25 + Math.sin(a + 1.57) * r * (i - 1) * 0.5); g.scale(1.2, 0.8); g.rotate(t * 1.6 + i * 2); g.fillStyle = rad(g, 0, 0, 0, z * 0.42, [0, 'rgba(134,141,147,0.62)'], [0.5, 'rgba(126,133,140,0.42)'], [1, 'rgba(120,127,134,0)']); g.fillRect(-z / 2, -z / 2, z, z); g.drawImage(S[1], -z / 2, -z / 2, z, z); g.restore(); }
      }
    }
    if (o.ship !== undefined) { const v = o.ship, x = mix(W * 1.05, cx, v), y = mix(H * 0.1, cy, v), s = u * 0.0046 * (1 - v * 0.62); if (v < 0.995) { g.save(); g.translate(x, y); g.rotate(-v * 0.5); boat(g, 0, 0, s, false); g.restore(); } }
    for (let i = 0; i < 18; i++) { const v = (t * 0.22 + R(i, 102)) % 1, th = R(i, 103) * TAU + v * 3, z = u * 0.95 * (1 - v); oval(g, hx + Math.cos(th) * z * 1.2, hy + Math.sin(th) * z * 0.8, u * 0.007 * (1.4 - v), u * 0.003, 'rgba(70,60,52,0.8)', th); } // 引かれる 木切れ
    edge(g, W, H, 0.4);
  };
};
