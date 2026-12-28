// 第6部 第1章 第1幕（第173回 物語の 係）: 画面 いっぱいの 絵（台本の ['pic18', 絵, { … }]。出し入れは client/ui/pic18.js）※ ネタバレ注意
//   cut_… 人の 係の 大写し（render/c18a-cut-art.js の CUTS18。cut_nade は 12秒の 手。{ sand: 1 } … かわいた 砂）/ wall 嵐の かべ（{ x かべの はし, dragon, bird, ship }）/ maw 船呑み（{ open, body, eye, puff }）
//   door ドアの 向こう（{ n }。c18-doors.js）/ birds 頂の 鳥（土地の 係 render/c18-birds.js）/ title 題 / white・dark
//   どの 絵も、かならず どこかが ゆっくり 動く（長い 間に、止まって 見えない ように）。make(W, H, o) → (g, 秒, o) => 1コマ
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { paintBirds18 } from './c18-birds.js';
import { CUTS18, paintCut18 } from './c18a-cut-art.js';
import { paintMount } from './vehicle-fine.js';
import { door } from './c18-doors.js';

const TAU = Math.PI * 2, R = (i, s = 0) => hash2(i, s, 181), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ez = (v) => { const u = cl(v); return u * u * (3 - 2 * u); };
const line = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.stroke(); };
const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const rad = (g, x, y, r0, r1, ...s) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
// まわりを 暗く・火の ゆらぎ
const edge = (g, W, H, a = 0.5) => { g.fillStyle = rad(g, W / 2, H / 2, Math.min(W, H) * 0.34, Math.hypot(W, H) * 0.56, [0, 'rgba(8,8,14,0)'], [1, `rgba(8,8,14,${a})`]); g.fillRect(0, 0, W, H); };

// ───── 大写し ─────
const cut = (id) => (W, H) => {
  const P = paintCut18(id, W, H), u = Math.min(W, H);
  return (g, t, o) => {
    if (P.tick) P.tick(g, t); else g.drawImage(P.base, 0, 0);
    if (o.sand) for (let i = 0; i < 70; i++) { const a = R(i, 110) * TAU, r = Math.sqrt(R(i, 111)) * u * 0.2, s = u * (0.004 + R(i, 112) * 0.004); oval(g, W * 0.5 + Math.cos(a) * r * 1.5, H * 0.5 + u * 0.16 + Math.sin(a) * r * 0.5, s, s * 0.8, i % 3 ? '#f2ead6' : '#d8c8a4'); } // かわいた 砂
  };
};

// ───── 嵐の かべ（東の 海）─────
let mounts = null;
const pic = (l) => { if (!l) return null; const c = makeCanvas(l.w, l.h); c.getContext('2d').putImageData(new ImageData(l.rgba, l.w, l.h), 0, 0); return { c, x: l.x, y: l.y }; };
function mount(id, f) { mounts ||= new Map(); const k = id + f; if (!mounts.has(k)) { let v = null; try { const o = paintMount({ id, view: 'side', f }); v = [pic(o.lo), pic(o.hi)].filter(Boolean); } catch { v = []; } mounts.set(k, v); } return mounts.get(k); }
const FLAP = [0, 2, 4, 2], beastAt = (g, id, x, y, s, t, o = {}) => { // o.glide … 羽ばたかない・o.flip 右むき
  const l = mount(id, o.glide ? 2 : FLAP[Math.floor(t * 2.6) % 4]); if (!l?.length) return; g.save(); g.translate(x, y); g.rotate(o.tilt || 0); g.scale(o.flip ? -s : s, s); g.imageSmoothingEnabled = true; const x0 = Math.min(...l.map((q) => q.x)), y0 = Math.min(...l.map((q) => q.y)), x1 = Math.max(...l.map((q) => q.x + q.c.width)), y1 = Math.max(...l.map((q) => q.y + q.c.height)); for (const q of l) g.drawImage(q.c, q.x - (x0 + x1) / 2, q.y - (y0 + y1) / 2); g.restore(); };
const THING = { ship: (g, s) => { poly(g, [[-s, 0], [s * 1.1, -s * 0.1], [s * 0.7, s * 0.42], [-s * 0.72, s * 0.42]], '#4c4644'); line(g, [[0, 0], [s * 0.05, -s * 1.1]], s * 0.07, '#5c5450'); poly(g, [[s * 0.06, -s], [s * 0.7, -s * 0.2], [s * 0.06, -s * 0.16]], '#8c867a'); }, roof: (g, s) => { poly(g, [[-s, s * 0.3], [-s * 0.5, -s * 0.4], [s * 0.7, -s * 0.4], [s, s * 0.3]], '#6a5450'); line(g, [[-s * 0.7, 0], [s * 0.86, 0]], s * 0.05, '#483a3a'); }, umb: (g, s) => { g.fillStyle = '#5a6c7c'; g.beginPath(); g.arc(0, 0, s * 0.6, Math.PI, 0); g.fill(); line(g, [[0, 0], [0, s * 0.7]], s * 0.05, '#3c4048'); }, kite: (g, s) => { poly(g, [[0, -s * 0.7], [s * 0.4, 0], [0, s * 0.7], [-s * 0.4, 0]], '#9c4438'); line(g, [[0, s * 0.7], [s * 0.2, s * 1.2], [-s * 0.1, s * 1.7]], s * 0.04, '#7c7468'); }, leaf: (g, s) => oval(g, 0, 0, s * 0.3, s * 0.1, '#6c6850', 0.4), door: (g, s) => { g.fillStyle = '#7c5848'; g.fillRect(-s * 0.3, -s * 0.6, s * 0.6, s * 1.2); oval(g, s * 0.18, 0, s * 0.05, s * 0.05, '#c8b080'); } };
const KIND = ['leaf', 'ship', 'umb', 'leaf', 'roof', 'kite', 'door', 'leaf', 'ship', 'leaf'];
function boat(g, x, y, s, flip) { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); poly(g, [[-20, -3], [22, -5], [14, 7], [-15, 7]], '#6c4c38'); line(g, [[-20, -3], [22, -5]], 2, '#b08c64'); line(g, [[0, -4], [0, -36]], 2, '#5c4434'); poly(g, [[2, -35], [20, -10], [2, -8]], '#e4dcc8'); poly(g, [[-2, -32], [-13, -9], [-2, -8]], '#cfc6b0'); g.restore(); }
const wall = (W, H) => {
  const u = Math.min(W, H), hz = H * 0.7, folds = Array.from({ length: 26 }, (_, i) => ({ k: i / 26, w: 0.03 + R(i, 80) * 0.05, p: R(i, 81) * 6, a: 0.1 + R(i, 82) * 0.2, d: R(i, 83) < 0.5 }));
  const sky = makeCanvas(W, H), s = sky.getContext('2d'); s.fillStyle = lin(s, 0, 0, 0, hz, [0, '#7c848c'], [0.7, '#a8aeb0'], [1, '#c4c6c0']); s.fillRect(0, 0, W, hz); for (let i = 0; i < 40; i++) { const y = R(i, 84) * hz, x = R(i, 85) * W, r = u * (0.12 + R(i, 86) * 0.3); s.fillStyle = rad(s, 0, 0, 0, 1, [0, 'rgba(104,112,120,0.3)'], [1, 'rgba(104,112,120,0)']); s.save(); s.translate(x, y); s.scale(r * 1.9, r * 0.3); s.fillRect(-1, -1, 2, 2); s.restore(); }
  s.fillStyle = lin(s, 0, hz, 0, H, [0, '#7c8c92'], [0.2, '#5c7078'], [1, '#2c3c48']); s.fillRect(0, hz, W, H - hz);
  return (g, t, o) => {
    g.drawImage(sky, 0, 0); for (let i = 0; i < 30; i++) { const y = hz + (H - hz) * (i / 30) ** 1.6, x = (R(i, 87) * W + t * u * 0.03 * (1 + i / 10)) % W; line(g, [[x, y], [x + u * (0.03 + i * 0.004), y]], 1 + i * 0.06, 'rgba(210,222,224,0.28)'); }
    const X = W * o.x; if (X < W) { // かべ: 下から 上まで つづく 布。すじは 上へ 流れる。はしは 見えない
      g.save(); g.beginPath(); g.moveTo(W + 5, -5); for (let i = 0; i <= 24; i++) { const v = i / 24; g.lineTo(X + Math.sin(v * 5 + t * 0.5) * u * 0.03 + Math.sin(v * 13 - t * 0.9) * u * 0.012 + (v - 0.5) ** 2 * u * 0.12, -5 + v * (H + 10)); } g.lineTo(W + 5, H + 5); g.closePath(); for (let i = 5; i > 0; i--) { g.strokeStyle = 'rgba(70,76,86,0.09)'; g.lineWidth = u * 0.03 * i; g.stroke(); } g.fillStyle = lin(g, X, 0, X + u * 1.1, 0, [0, '#9ca2a4'], [0.14, '#868c92'], [0.6, '#666c76'], [1, '#4a505c']); g.fill(); g.clip();
      for (const f of folds) { const q = X + f.k * u * 1.2; if (q > W + u * 0.1) continue; g.beginPath(); for (let i = 0; i <= 16; i++) { const v = i / 16, y = H * (1.05 - v * 1.1), z = q + Math.sin(v * 6 + f.p - t * 0.7) * u * 0.05; g.lineTo(z, y); } g.lineWidth = f.w * u; g.strokeStyle = f.d ? `rgba(52,58,68,${f.a})` : `rgba(206,210,208,${f.a})`; g.stroke(); }
      for (let i = 0; i < 24; i++) { const sp = 0.05 + R(i, 90) * 0.06, v = (R(i, 91) + t * sp) % 1, q = X + (0.08 + R(i, 92) * 0.9) * u + Math.sin(v * 7 + i) * u * 0.04, z = u * (0.02 + R(i, 93) * 0.035); g.save(); g.globalAlpha = 0.3 + R(i, 94) * 0.45; g.translate(q, H * (1.1 - v * 1.2)); g.rotate(t * (R(i, 95) - 0.5) * 1.4 + i); THING[KIND[i % KIND.length]](g, z); g.restore(); } g.restore();
    }
    if (o.ship !== undefined) { const y = hz + (H - hz) * 0.18 + Math.sin(t * 1.4) * u * 0.006; boat(g, W * o.ship, y, u * 0.0042, !!o.back); }
    if (o.blow) for (let i = 0; i < 9; i++) { const v = (t * 0.5 + i / 9) % 1, b = o.bird || [0.4, 0.4]; g.beginPath(); for (let k = 0; k < 14; k++) { const q = k / 13; g.lineTo(W * b[0] + (q - 0.4) * u * 0.8, H * b[1] + (i - 4) * u * 0.035 * (1 + q) - Math.sin(q * 3 + v * 2) * u * 0.07 * Math.sign(4.5 - i)); } g.strokeStyle = `rgba(248,250,246,${0.5 * Math.sin(v * Math.PI)})`; g.lineWidth = u * 0.006; g.stroke(); }
    if (o.dragon) beastAt(g, 'star_dragon', W * o.dragon[0], H * o.dragon[1] + Math.sin(t * 1.6) * u * 0.012, u / 470 * (o.dragon[2] || 1), t, { flip: !o.turn, tilt: o.tilt || 0 });
    if (o.bird) beastAt(g, 'sky_bird', W * o.bird[0], H * o.bird[1] + Math.sin(t * 1.1 + 2) * u * 0.014, u / 560 * (o.bird[2] || 1), t, { flip: !o.face, glide: true, tilt: o.blow ? -0.14 + Math.sin(t * 0.8) * 0.06 : 0 });
    if (o.cloth) { const [x, y] = o.cloth, z = u * 0.018; g.save(); g.translate(W * x, H * y); g.rotate(Math.sin(t * 3) * 0.4); poly(g, [[-z, -z * 0.6], [z * 1.1, -z * 0.5], [z * 0.8, z * 0.7], [-z * 0.8, z * 0.5]], '#c4bca4'); g.restore(); }
    if (o.dim) { g.fillStyle = `rgba(14,18,40,${o.dim})`; g.fillRect(0, 0, W, H); }
    if (o.white) { g.fillStyle = `rgba(236,240,240,${o.white})`; g.fillRect(0, 0, W, H); } edge(g, W, H, 0.26);
  };
};

// ───── 船呑み ─────  { open 口 0〜1, body 雲から 出た 長さ 0〜1（0 … うずの 真ん中の 暗い 口 だけ）, eye 奥の 目, ship 船の いち 0〜1, puff えらの ふくらみ }
//   うつぼの ように 長い、大昔の 深い 海の 魚。歯は 帆柱と ろっ骨の 木組み・えらは 破れた 帆・ひげの ような 帆の 綱・小さな 目が 奥で 光る だけ
const WAY = [[0, 0], [0.06, 0.03], [0.3, 0.1], [0.47, 0.34], [0.38, 0.62], [0.12, 0.7], [-0.06, 0.66]]; // うずから 頭の つけねまで
const way = (v) => { const n = WAY.length - 1, q = cl(v) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, P = (m) => WAY[Math.max(0, Math.min(n, m))], c = (d) => { const [a, b, e, h] = [P(i - 1)[d], P(i)[d], P(i + 1)[d], P(i + 2)[d]]; return 0.5 * (2 * b + (e - a) * f + (2 * a - 5 * b + 4 * e - h) * f * f + (3 * b - a - 3 * e + h) * f * f * f); }; return [c(0), c(1)]; };
const curve = (g, c, ...S) => { g.fillStyle = c; g.beginPath(); S.forEach((q, i) => (i === 0 ? g.moveTo(...q) : q.length === 2 ? g.lineTo(...q) : q.length === 4 ? g.quadraticCurveTo(...q) : g.bezierCurveTo(...q))); g.closePath(); g.fill(); };
const swirl = (u, s) => { const n = 560, c = makeCanvas(n, n), g = c.getContext('2d'); g.translate(n / 2, n / 2); g.lineCap = 'round'; for (let i = 0; i < 520; i++) { const r = n * (0.05 + 0.44 * Math.sqrt(R(i, 104 + s))), a = R(i, 105 + s) * TAU, l = 0.35 + R(i, 106 + s) * 1.1, q = r / n; g.strokeStyle = R(i, 107 + s) > 0.5 ? `rgba(206,210,208,${0.03 + q * 0.12})` : `rgba(40,46,56,${0.17 - q * 0.24})`; g.lineWidth = 3 + R(i, 108 + s) * 15 * (0.4 + q); g.beginPath(); for (let k = 0; k <= 10; k++) { const v = k / 10; g.lineTo(Math.cos(a + v * l) * r * (1 - v * l * 0.13), Math.sin(a + v * l) * r * (1 - v * l * 0.13)); } g.stroke(); } g.globalCompositeOperation = 'destination-in'; g.fillStyle = rad(g, 0, 0, 0, n / 2, [0, '#000'], [0.72, '#000'], [1, 'rgba(0,0,0,0)']); g.fillRect(-n / 2, -n / 2, n, n); return c; };
const maw = (W, H) => {
  const u = Math.min(W, H), cx = W / 2, cy = H * (H > W ? 0.27 : 0.3), sy = Math.min(1, (H * 0.97 - cy) / (u * 0.98)), N = 84, S = [swirl(u, 0), swirl(u, 20)];
  const at = (v, t) => { const [x, y] = way(v); return [cx + x * u + Math.sin(t * 0.45 - v * 5) * u * 0.014 * v, cy + y * u * sy + Math.cos(t * 0.4 - v * 4) * u * 0.012 * v]; }, big = (v) => u * 0.128 * (0.24 + 0.76 * Math.pow(v, 0.8)) * (0.86 + sy * 0.14);
  const fog = (v, a) => { const q = cl(0.06 + v * 1.25), f = (m, n) => Math.round(mix(m, n, q)); return `rgb(${f(118, a[0])},${f(124, a[1])},${f(131, a[2])})`; };
  const mouth = (g, a, b, x0, y0) => { g.fillStyle = rad(g, 0, 0, 0.55, 1.18, [0, '#07080c'], [0.74, 'rgba(10,12,18,0.96)'], [1, 'rgba(20,24,32,0)']); g.save(); g.translate(x0, y0); g.scale(a * 1.3, Math.max(1, b)); g.beginPath(); g.arc(0, 0, 1.18, 0, TAU); g.fill(); g.restore(); };
  // 歯 1本: 帆柱（横木と 切れた 綱）か ろっ骨。(0,0) から 下へ l
  const tooth = (g, i, l, w) => {
    if (i % 3 === 1) { g.strokeStyle = '#73684f'; g.lineWidth = w * 1.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -l * 0.12); g.quadraticCurveTo(l * 0.3, l * 0.45, -l * 0.06, l); g.stroke(); return; }
    poly(g, [[-w, -l * 0.14], [w, -l * 0.14], [w * 0.3, l], [-w * 0.3, l]], i % 2 ? '#978b74' : '#857962'); if (i % 3 === 0) { line(g, [[-l * 0.24, l * 0.42], [l * 0.24, l * 0.36]], w * 0.66, '#a6997e'); line(g, [[-l * 0.24, l * 0.42], [0, l * 0.82]], w * 0.26, 'rgba(170,158,130,0.6)'); }
  };
  const gill = (g, r, p, t) => { for (let q = 2; q >= 0; q--) { const x = -r * (0.5 + q * 0.5), l = r * (1.5 - q * 0.14) * (1 + p * 0.28), P = [[x + r * 0.2, -r * 0.62]]; for (let k = 0; k <= 7; k++) { const v = k / 7, z = Math.sin(t * 1.1 + q + v * 3) * r * 0.05; P.push([x - l * (0.7 + R(q * 9 + k, 120) * 0.42) * (0.75 + 0.25 * Math.sin(v * Math.PI)) + z, -r * 0.72 + v * r * 1.75], [x - l * (0.42 + R(q * 9 + k, 121) * 0.2) + z, -r * 0.72 + (v + 0.06) * r * 1.75]); } P.push([x + r * 0.2, r * 0.72]); poly(g, P, ['#8d8471', '#7a7262', '#676153'][q]); for (let k = 1; k < 5; k++) line(g, [[x + r * 0.15, -r * 0.62 + k * r * 0.27], [x - l * 0.8, -r * 0.72 + (k / 5) * r * 1.75]], r * 0.022, 'rgba(34,30,28,0.55)'); if (q < 2) poly(g, [[x - l * 0.3, -r * 0.1], [x - l * 0.52, r * 0.02], [x - l * 0.34, r * 0.26]], '#2a2d33'); } };
  return (g, t, o) => {
    const op = o.open || 0, k = cl(o.body || 0), out = ez(k * 5), puff = o.puff ? Math.sin(cl(o.puff) * Math.PI) : 0.1 + 0.1 * Math.sin(t * 0.8); g.fillStyle = lin(g, 0, 0, 0, H, [0, '#666c76'], [1, '#8a8f92']); g.fillRect(0, 0, W, H);
    S.forEach((c, i) => { g.save(); g.translate(cx, cy); g.scale(1.3, 0.68); g.rotate(t * (i ? 0.2 : 0.11) + i); const z = u * (i ? 1.5 : 2.3); g.drawImage(c, -z / 2, -z / 2, z, z); g.restore(); });
    g.fillStyle = rad(g, cx, cy, 0, u * 0.3, [0, 'rgba(18,20,28,0.88)'], [1, 'rgba(18,20,28,0)']); g.fillRect(cx - u * 0.3, cy - u * 0.3, u * 0.6, u * 0.6);
    if (out < 1) { // うずの 中の 口（正面）
      const a = u * (0.13 + op * 0.16), b = a * (0.42 + op * 0.36); g.save(); g.globalAlpha = 1 - out; mouth(g, a, b, cx, cy);
      if (op > 0.05) for (const up of [1, 0]) for (let i = 0; i < 13; i++) { const th = ((i + 0.5) / 13) * Math.PI * 0.94 + 0.1, l = b * (0.42 + R(i + up * 20, 100) * 0.42) * Math.sin(th * 0.8 + 0.5); g.save(); g.translate(cx - Math.cos(th) * a * 1.14, cy + (up ? -1 : 1) * Math.sin(th) * b * 0.96); g.rotate((up ? 0 : Math.PI) + (R(i, 101) - 0.5) * 0.24); tooth(g, i, l, u * 0.008); g.restore(); }
      g.restore();
    }
    let hx = cx, hy = cy;
    if (k > 0.01) {
      const [x1, y1] = at(k, t), [x0, y0] = at(Math.max(0, k - 0.04), t), dir = Math.atan2(y1 - y0, x1 - x0), r = big(k), flip = Math.cos(dir) < 0 ? -1 : 1; g.save(); g.globalAlpha = out;
      for (let i = 0; i <= N; i++) { // 体: 遠い 方から。背びれは 帆の ぼろ
        const v = (i / N) * k, [x, y] = at(v, t), [q, z] = at(v + 0.02, t), th = Math.atan2(z - y, q - x), m = big(v), nx = -Math.sin(th), ny = Math.cos(th); g.globalAlpha = out * cl((v - 0.015) * 7);
        if (i % 2 === 0 && i < N - 5) { const f = m * (1.2 + R(i, 122) * 0.55 + 0.08 * Math.sin(t + i)), c = Math.cos(th), s = Math.sin(th); poly(g, [[x + nx * m * 0.8 + c * m * 0.5, y + ny * m * 0.8 + s * m * 0.5], [x + nx * f - c * m * 0.1, y + ny * f - s * m * 0.1], [x + nx * f * 0.92 - c * m * 0.45, y + ny * f * 0.92 - s * m * 0.45], [x + nx * m * 0.8 - c * m * 0.6, y + ny * m * 0.8 - s * m * 0.6]], fog(v, [104, 98, 84])); }
        oval(g, x, y, m, m, fog(v, [30, 34, 42])); oval(g, x + nx * m * 0.14, y + ny * m * 0.14, m * 0.82, m * 0.82, fog(v, [50, 56, 64])); oval(g, x + nx * m * 0.42, y + ny * m * 0.42, m * 0.42, m * 0.42, fog(v, [68, 74, 80]));
        if (R(i, 123) > 0.68) { const e = (R(i, 124) - 0.6) * 1.3; oval(g, x + nx * m * e, y + ny * m * e, m * 0.09, m * 0.07, fog(v, [132, 130, 118])); }
      }
      // 頭（横顔。右が 前）
      g.globalAlpha = out;
      g.translate(x1, y1); g.rotate(dir + Math.sin(t * 0.5) * 0.02); g.scale(1, flip); hx = x1 + Math.cos(dir) * r * 2; hy = y1 + Math.sin(dir) * r * 2;
      gill(g, r, puff, t); const up = -op * 0.34, lo = op * 0.6, turn = (a, f) => { g.save(); g.translate(r * 0.1, r * 0.22); g.rotate(a); g.translate(-r * 0.1, -r * 0.22); f(); g.restore(); }, L = 3.3;
      const end = (a, y) => { const x = (L - 0.35) * r, q = y * r - r * 0.22; return [r * 0.1 + Math.cos(a) * (x - r * 0.1) - Math.sin(a) * q, r * 0.22 + Math.sin(a) * (x - r * 0.1) + Math.cos(a) * q]; };
      poly(g, [[-r * 0.3, 0], end(up, 0.05), end(lo, 0.36), [-r * 0.2, r * 0.5]], '#090a0f'); // のどの 奥
      if (o.eye) { const n = 0.72 + 0.28 * Math.sin(t * 0.9), e = [r * 0.62, r * (0.26 + op * 0.1)]; g.fillStyle = rad(g, ...e, 0, r * 0.5, [0, `rgba(140,214,190,${0.42 * n})`], [1, 'rgba(140,214,190,0)']); g.fillRect(e[0] - r * 0.5, e[1] - r * 0.5, r, r); oval(g, ...e, r * 0.06, r * 0.05, `rgba(200,236,218,${n})`); }
      const row = (n, d, y) => { for (let i = 0; i < n; i++) { const q = (i + 0.6) / n, l = r * (0.4 + R(i + (d > 0 ? 0 : 30), 100) * 0.5) * (0.5 + op * 0.5) * (0.62 + 0.5 * q); g.save(); g.translate(r * (0.5 + q * (L - 0.85)), r * y(q)); g.scale(1, d); g.rotate(0.12 - R(i, 101) * 0.3); tooth(g, i, l, r * 0.055); g.restore(); } };
      turn(lo, () => { // 下あごと 綱
        for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9, x = r * (0.1 + q * (L - 0.6)), y = r * (1.02 - q * 0.42), l = r * (0.9 + R(i, 127) * 1.1), P = []; for (let m = 0; m <= 8; m++) { const v = m / 8, a = -lo; const dx = Math.sin(t * 0.9 + i * 1.7 + v * 3) * r * 0.16 * v - v * r * 0.3, dy = l * v; P.push([x + Math.cos(a) * dx - Math.sin(a) * dy, y + Math.sin(a) * dx + Math.cos(a) * dy]); } line(g, P, r * (0.06 - (i % 3) * 0.014), i & 1 ? '#6f6656' : '#857a66'); if (i % 3 === 0) { const e = P[8]; poly(g, [e, [e[0] + r * 0.26, e[1] + r * 0.06], [e[0] + r * 0.06, e[1] + r * 0.34]], '#8e8878'); } }
        row(10, -1, (q) => 0.32 - q * 0.02); curve(g, '#262a32', [-r, r * 0.4], [r * 0.2, r * 0.26], [r * 1.2, r * 0.36, r * 2, r * 0.36, r * (L - 0.5), r * 0.26], [r * (L - 0.2), r * 0.34, r * (L - 0.45), r * 0.58], [r * 2, r * 0.98, r * 0.5, r * 1.12, -r * 0.8, r * 0.9], [-r * 1.3, r * 0.6, -r, r * 0.4]); curve(g, '#3a4049', [-r * 0.2, r * 0.46], [r * 1.2, r * 0.5, r * 2, r * 0.46, r * (L - 0.5), r * 0.36], [r * 1.8, r * 0.76, r * 0.6, r * 0.86, -r * 0.2, r * 0.8]);
      });
      turn(up, () => { row(12, 1, (q) => 0.06 + Math.sin(q * 3) * 0.04); // 上あご
        curve(g, '#2b3038', [-r, -r * 0.98], [r * 0.2, -r * 1.3, r * 1.7, -r * 0.92, r * (L - 0.25), -r * 0.42], [r * (L + 0.08), -r * 0.18, r * (L - 0.2), r * 0.08], [r * 2.2, r * 0.2, r * 1.2, r * 0.12, r * 0.1, r * 0.28], [-r * 0.5, r * 0.5], [-r * 1.5, r * 0.1, -r, -r * 0.98]); curve(g, '#444b54', [-r * 0.9, -r * 0.8], [r * 0.3, -r * 1.12, r * 1.7, -r * 0.78, r * (L - 0.4), -r * 0.34], [r * 1.9, -r * 0.36, r * 0.6, -r * 0.42, -r * 0.9, -r * 0.2]); curve(g, '#59616a', [-r * 0.2, -r * 0.86], [r * 0.8, -r * 0.98, r * 1.6, -r * 0.72, r * 2.3, -r * 0.5], [r * 1.4, -r * 0.62, r * 0.6, -r * 0.7, -r * 0.2, -r * 0.7]);
        for (let i = 0; i < 9; i++) { const x = r * (0.1 + R(i, 125) * 2.4), y = -r * (0.18 + R(i, 126) * 0.4); line(g, [[x, y], [x + r * 0.24, y + r * (0.06 - R(i, 128) * 0.14)]], r * 0.026, 'rgba(16,18,24,0.6)'); } for (let i = 0; i < 6; i++) oval(g, r * (-0.6 + R(i, 129) * 1.4), -r * (0.1 + R(i, 130) * 0.7), r * 0.07, r * 0.055, '#87857a'); oval(g, r * (L - 0.45), -r * 0.24, r * 0.05, r * 0.035, '#14161c'); // 鼻の あな
      });
      g.restore();
    }
    if (o.ship !== undefined) { const v = o.ship, x = mix(W * 1.05, cx, v), y = mix(H * 0.1, cy, v), s = u * 0.0046 * (1 - v * 0.62); if (v < 0.995) { g.save(); g.translate(x, y); g.rotate(-v * 0.5); boat(g, 0, 0, s, false); g.restore(); } }
    for (let i = 0; i < 18; i++) { const v = (t * 0.22 + R(i, 102)) % 1, th = R(i, 103) * TAU + v * 3, z = u * 0.95 * (1 - v); oval(g, hx + Math.cos(th) * z * 1.2, hy + Math.sin(th) * z * 0.8, u * 0.007 * (1.4 - v), u * 0.003, 'rgba(70,60,52,0.8)', th); } // 引かれる 木切れ
    edge(g, W, H, 0.4);
  };
};

// ───── 頂の 鳥: ゆっくり 横へ。光の すじと 雲の かげだけが 動く ─────
const birds = (W, H) => { const P = paintBirds18(Math.round(W * 1.12), H); return (g, t) => { const p = ez(t / 15), dx = -W * 0.12 * p; g.save(); g.translate(dx, 0); g.drawImage(P.base, 0, 0); P.tick?.(g, t); g.restore(); for (let i = 0; i < 3; i++) { const x = ((t * 0.012 + i / 3) % 1) * W * 1.6 - W * 0.3, a = 0.05 + 0.035 * Math.sin(t * 0.5 + i * 2); g.save(); g.globalCompositeOperation = 'soft-light'; poly(g, [[x, 0], [x + W * 0.16, 0], [x - W * 0.02, H], [x - W * 0.3, H]], `rgba(255,250,230,${a * 3})`); g.restore(); } }; };

// ───── 目だけの 顔（火の 明かり）─────
const flat = (c) => () => (g, t, o, tk) => { g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); };
const white = (W, H) => (g, t) => { g.fillStyle = '#e8ecec'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const y = H * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * H * 0.03; g.fillStyle = lin(g, 0, y - H * 0.1, 0, y + H * 0.1, [0, 'rgba(214,220,222,0)'], [0.5, 'rgba(214,220,222,0.6)'], [1, 'rgba(214,220,222,0)']); g.fillRect(0, y - H * 0.1, W, H * 0.2); } };

export const PICS18 = { ...Object.fromEntries(CUTS18.map((id) => [`cut_${id}`, cut(id)])), wall, maw, birds, door, white, dark: flat('#08080c'), title: flat('#050509') };
