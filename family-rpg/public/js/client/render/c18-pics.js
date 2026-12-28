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

// ───── 船呑み ─────  { open 口 0〜1, body 雲から 出た 長さ 0〜1（0 … うずの 真ん中の 暗い 口 だけ）, eye 奥の 目, ship 船の いち 0〜1 }
//   うつぼの ように 長い、大昔の 深い 海の 魚。歯は 帆柱と ろっ骨の 木組み・えらは 破れた 帆・ひげの ような 帆の 綱・小さな 目が 奥で 光る だけ
const maw = (W, H) => {
  const u = Math.min(W, H), cx = W / 2, cy = H * 0.3, N = 46, at = (v, t) => [cx + Math.sin(v * 3.5 + 0.35 + t * 0.12) * u * 0.33 * ez(v * 1.3) * (1.15 - v * 0.85), mix(cy, H * 0.56, Math.pow(v, 1.25)) + Math.sin(t * 0.5 - v * 5) * u * 0.012 * v], rad0 = (v) => u * (0.04 + 0.24 * Math.pow(v, 1.5));
  const fog = (v, a, b) => { const q = cl(0.12 + v * 0.95), f = (m, n) => Math.round(mix(m, n, q)); return `rgb(${f(128, a[0])},${f(134, a[1])},${f(140, a[2])})`; };
  // 破れた 帆（えら）。s … 左右・p … 息の ふくらみ
  const gill = (g, x, y, s, l, p, i, v) => {
    const n = 6, P = [[x, y - l * 0.5]], b = 1 + p * 0.35; for (let k = 0; k <= n; k++) { const q = k / n, w = l * (0.95 + R(i * 9 + k, 120) * 0.5) * b * (0.72 + 0.28 * Math.sin(q * Math.PI)); P.push([x + s * w, y - l * 0.62 + q * l * 1.3], [x + s * w * (0.62 + R(i * 9 + k, 121) * 0.2), y - l * 0.62 + (q + 0.07) * l * 1.3]); } P.push([x, y + l * 0.5]);
    poly(g, P, fog(v, i & 1 ? [118, 112, 98] : [98, 94, 86])); for (let k = 1; k < 4; k++) line(g, [[x, y - l * 0.5 + k * l * 0.25], [x + s * l * 0.86 * b, y - l * 0.62 + (k / 4) * l * 1.3]], u * 0.004, 'rgba(38,34,32,0.55)'); // 帆の ぬい目
  };
  return (g, t, o) => {
    const op = o.open || 0, k = cl(o.body || 0), out = ez(k * 2.6), blow = o.puff ? Math.sin(cl(o.puff) * Math.PI) : 0.12 + 0.12 * Math.sin(t * 0.8); g.fillStyle = lin(g, 0, 0, 0, H, [0, '#666c76'], [1, '#8c9092']); g.fillRect(0, 0, W, H);
    // うず
    g.lineCap = 'butt'; for (let r = 15; r > 0; r--) { const q = r / 15, rr = u * (0.1 + q * 0.92); for (let a = 0; a < 3; a++) { g.strokeStyle = (r + a) & 1 ? `rgba(200,204,202,${0.05 + q * 0.09})` : `rgba(48,54,64,${0.26 - q * 0.15})`; g.lineWidth = u * (0.05 + R(r * 3 + a, 104) * 0.05); g.beginPath(); for (let i = 0; i <= 22; i++) { const v = i / 22, th = a * TAU / 3 + v * 2.1 + t * (0.32 + (1 - q) * 0.6) + r * 0.7, z = rr * (1 - v * 0.2); g.lineTo(cx + Math.cos(th) * z * 1.3, cy + Math.sin(th) * z * 0.66); } g.stroke(); } }
    g.fillStyle = rad(g, cx, cy, 0, u * 0.3, [0, 'rgba(18,20,28,0.85)'], [1, 'rgba(18,20,28,0)']); g.fillRect(cx - u * 0.3, cy - u * 0.3, u * 0.6, u * 0.6);
    const [hx, hy] = at(k, t), hr = rad0(k), a = mix(u * (0.13 + op * 0.16), hr * (0.66 + op * 0.12), out), b = mix(a * (0.42 + op * 0.36), hr * (0.05 + op * 0.86), out), my = hy + hr * 0.1 * out;
    if (k > 0.02) {
      for (let i = 0; i <= N; i++) { const v = (i / N) * k, [x, y] = at(v, t), r = rad0(v); // 体: 遠い 方から
        if (i % 3 === 0 && i < N - 3) { const f = r * (0.5 + R(i, 122) * 0.35); poly(g, [[x - r * 0.5, y - r * 0.7], [x - r * 0.1, y - r - f], [x + r * 0.16, y - r * 0.95 - f * 0.4], [x + r * 0.5, y - r * 0.66]], fog(v, [70, 70, 70])); } // 背の ひれ（やぶれた 布）
        oval(g, x, y, r * 1.02, r, fog(v, [34, 38, 46])); oval(g, x - r * 0.1, y - r * 0.16, r * 0.84, r * 0.78, fog(v, [56, 62, 70])); oval(g, x - r * 0.2, y - r * 0.4, r * 0.46, r * 0.34, fog(v, [76, 82, 88]));
        if (R(i, 123) > 0.45) { const th = R(i, 124) * 2.4 + 0.3, q = r * 0.78; oval(g, x + Math.cos(th) * q, y - Math.sin(th) * q * 0.6, r * 0.07, r * 0.05, fog(v, [128, 126, 114])); } } // ふじつぼ
      g.globalAlpha = out; for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) gill(g, hx + s * hr * (0.72 - i * 0.05), hy - hr * (0.12 - i * 0.02), s, hr * (0.98 - i * 0.2), blow, i + (s > 0 ? 3 : 0), k - i * 0.04);
      // 頭: 上あご・下あご
      oval(g, hx, hy, hr * 1.04, hr * (0.94 + op * 0.12), '#23272f'); oval(g, hx, hy - hr * 0.12, hr * 0.96, hr * 0.84, '#383e47'); oval(g, hx - hr * 0.12, hy - hr * 0.5, hr * 0.6, hr * 0.34, '#4b525b');
      for (let i = 0; i < 9; i++) line(g, [[hx + (R(i, 125) - 0.5) * hr * 1.3, hy - hr * (0.5 + R(i, 126) * 0.36)], [hx + (R(i, 125) - 0.46) * hr * 1.45, hy - hr * (0.4 + R(i, 126) * 0.34)]], u * 0.004, 'rgba(18,20,26,0.55)'); // 古い きず
      g.globalAlpha = 1;
    }
    // 口の 中
    g.fillStyle = rad(g, 0, 0, 0.55, 1.18, [0, '#07080c'], [0.74, 'rgba(10,12,18,0.96)'], [1, `rgba(20,24,32,${out * 0.5})`]); g.save(); g.translate(hx, my); g.scale(a * mix(1.3, 1.06, out), Math.max(1, b)); g.beginPath(); g.arc(0, 0, 1.18, 0, TAU); g.fill(); g.restore();
    const wx = a * mix(1.14, 1.08, out); // 歯: 帆柱（横木つき）と ろっ骨
    if (op > 0.05) for (const up of [1, 0]) for (let i = 0; i < 13; i++) {
      const q = (i + 0.5) / 13, th = q * Math.PI * 0.94 + 0.1, x = hx - Math.cos(th) * wx, y = my + (up ? -1 : 1) * Math.sin(th) * b * 0.96, d = up ? 1 : -1, rib = i % 3 === 1, l = Math.max(u * 0.02, b * (0.42 + R(i + up * 20, 100) * 0.42)) * Math.sin(th * 0.8 + 0.5), lean = (hx - x) * 0.12 + (R(i, 101) - 0.5) * l * 0.2;
      if (rib) { g.strokeStyle = '#6d6252'; g.lineWidth = u * 0.014; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y - d * l * 0.15); g.quadraticCurveTo(x + (x < hx ? -1 : 1) * l * 0.3, y + d * l * 0.5, x + lean * 1.8, y + d * l); g.stroke(); continue; }
      poly(g, [[x - u * 0.009, y - d * l * 0.2], [x + u * 0.009, y - d * l * 0.2], [x + lean + u * 0.003, y + d * l], [x + lean - u * 0.003, y + d * l]], i % 2 ? '#8f8470' : '#7d725f');
      if (i % 3 === 0) { line(g, [[x + lean * 0.4 - l * 0.24, y + d * l * 0.42], [x + lean * 0.4 + l * 0.24, y + d * l * 0.36]], u * 0.006, '#a0937a'); line(g, [[x + lean * 0.4 - l * 0.24, y + d * l * 0.42], [x + lean * 0.8, y + d * l * 0.8]], u * 0.0025, 'rgba(160,148,122,0.6)'); }
    }
    // ひげの ような 帆の 綱
    if (k > 0.02) { g.globalAlpha = out; for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8, x = hx + (q - 0.5) * hr * 1.7, y = my + b * 0.7 + hr * (0.34 - Math.abs(q - 0.5) * 0.7), l = hr * (0.7 + R(i, 127) * 0.8), P = []; for (let m = 0; m <= 8; m++) { const v = m / 8; P.push([x + Math.sin(t * 0.9 + i * 1.7 + v * 3) * hr * 0.12 * v - (q - 0.5) * -hr * 0.5 * v, y + l * v]); } line(g, P, u * (0.009 - i % 3 * 0.002), i & 1 ? '#6f6656' : '#857a66'); if (i % 3 === 0) { const e = P[8]; poly(g, [e, [e[0] + hr * 0.16, e[1] + hr * 0.04], [e[0] + hr * 0.05, e[1] + hr * 0.2]], '#8e8878'); } } g.globalAlpha = 1; }
    if (o.eye) { const n = 0.7 + 0.3 * Math.sin(t * 0.9), ex = hx + u * 0.012, ey = my - b * 0.1; g.fillStyle = rad(g, ex, ey, 0, u * 0.05, [0, `rgba(140,214,190,${0.4 * n})`], [1, 'rgba(140,214,190,0)']); g.fillRect(ex - u * 0.06, ey - u * 0.06, u * 0.12, u * 0.12); oval(g, ex, ey, u * 0.007, u * 0.006, `rgba(196,232,214,${n})`); }
    if (o.ship !== undefined) { const v = o.ship, x = mix(W * 1.05, cx, v), y = mix(H * 0.1, cy, v), s = u * 0.0046 * (1 - v * 0.62); if (v < 0.995) { g.save(); g.translate(x, y); g.rotate(-v * 0.5); boat(g, 0, 0, s, false); g.restore(); } }
    for (let i = 0; i < 18; i++) { const v = (t * 0.22 + R(i, 102)) % 1, th = R(i, 103) * TAU + v * 3, z = u * 0.95 * (1 - v); oval(g, hx + Math.cos(th) * z * 1.2, my + Math.sin(th) * z * 0.8, u * 0.007 * (1.4 - v), u * 0.003, 'rgba(70,60,52,0.8)', th); } // 引かれる 木切れ
    edge(g, W, H, 0.4);
  };
};

// ───── 頂の 鳥: ゆっくり 横へ。光の すじと 雲の かげだけが 動く ─────
const birds = (W, H) => { const P = paintBirds18(Math.round(W * 1.12), H); return (g, t) => { const p = ez(t / 15), dx = -W * 0.12 * p; g.save(); g.translate(dx, 0); g.drawImage(P.base, 0, 0); P.tick?.(g, t); g.restore(); for (let i = 0; i < 3; i++) { const x = ((t * 0.012 + i / 3) % 1) * W * 1.6 - W * 0.3, a = 0.05 + 0.035 * Math.sin(t * 0.5 + i * 2); g.save(); g.globalCompositeOperation = 'soft-light'; poly(g, [[x, 0], [x + W * 0.16, 0], [x - W * 0.02, H], [x - W * 0.3, H]], `rgba(255,250,230,${a * 3})`); g.restore(); } }; };

// ───── 目だけの 顔（火の 明かり）─────
const flat = (c) => () => (g, t, o, tk) => { g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); };
const white = (W, H) => (g, t) => { g.fillStyle = '#e8ecec'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const y = H * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * H * 0.03; g.fillStyle = lin(g, 0, y - H * 0.1, 0, y + H * 0.1, [0, 'rgba(214,220,222,0)'], [0.5, 'rgba(214,220,222,0.6)'], [1, 'rgba(214,220,222,0)']); g.fillRect(0, y - H * 0.1, W, H * 0.2); } };

export const PICS18 = { ...Object.fromEntries(CUTS18.map((id) => [`cut_${id}`, cut(id)])), wall, maw, birds, door, white, dark: flat('#08080c'), title: flat('#050509') };
