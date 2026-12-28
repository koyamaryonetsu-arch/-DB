// 第6部 第1章 第1幕（第173回 物語の 係）: 画面 いっぱいの 絵（台本の ['pic18', 絵, { … }]。出し入れは client/ui/pic18.js）※ ネタバレ注意
//   cut_… 人の 係の 大写し（render/c18a-cut-art.js の CUTS18。cut_nade は 12秒の 手。{ sand: 1 } … かわいた 砂）/ wall 嵐の かべ（{ x かべの はし, dragon, bird, ship }）/ maw うずの 口（{ open, eye }）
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

// ───── うずの 口 ─────
const maw = (W, H) => (g, t, o) => {
  const u = Math.min(W, H), cx = W / 2, cy = H * 0.4, op = o.open || 0; g.fillStyle = lin(g, 0, 0, 0, H, [0, '#686e78'], [1, '#8c9092']); g.fillRect(0, 0, W, H);
  for (let r = 13; r > 0; r--) { const q = r / 13, rr = u * (0.13 + q * 0.8); g.strokeStyle = r & 1 ? `rgba(196,200,198,${0.1 + q * 0.12})` : `rgba(52,58,68,${0.34 - q * 0.16})`; g.lineWidth = u * 0.07; for (let a = 0; a < 3; a++) { g.beginPath(); for (let i = 0; i <= 16; i++) { const v = i / 16, th = a * TAU / 3 + v * 1.7 + t * (0.5 + (1 - q) * 0.8) + r * 0.4, z = rr * (1 - v * 0.24); g.lineTo(cx + Math.cos(th) * z * 1.3, cy + Math.sin(th) * z * 0.72); } g.stroke(); } }
  const a = u * (0.14 + op * 0.17), b = a * (0.42 + op * 0.36); g.fillStyle = rad(g, 0, 0, 0.55, 1.18, [0, '#0a0c12'], [0.7, 'rgba(14,16,24,0.94)'], [1, 'rgba(24,28,38,0)']); g.save(); g.translate(cx, cy); g.scale(a * 1.3, b); g.fillRect(-1.3, -1.3, 2.6, 2.6); g.restore();
  if (op > 0.2) for (let i = 0; i < 26; i++) { const up = i & 1, th = (i / 26) * Math.PI * 0.94 + 0.1, x = cx - Math.cos(th) * a * 1.14, y = cy + (up ? -1 : 1) * Math.sin(th) * b * 0.86, l = u * (0.05 + R(i, 100) * 0.07) * op, d = up ? 1 : -1; line(g, [[x, y - d * l * 0.3], [x + (R(i, 101) - 0.5) * l * 0.4, y + d * l]], u * 0.012, '#8c8474'); if (i % 3 === 0) line(g, [[x - l * 0.24, y + d * l * 0.4], [x + l * 0.24, y + d * l * 0.36]], u * 0.006, '#a89c84'); }
  if (o.eye) { const k = 0.7 + 0.3 * Math.sin(t * 0.9); oval(g, cx + u * 0.012, cy - b * 0.1, u * 0.007, u * 0.006, `rgba(196,232,214,${k})`); g.fillStyle = rad(g, cx + u * 0.012, cy - b * 0.1, 0, u * 0.05, [0, `rgba(140,214,190,${0.4 * k})`], [1, 'rgba(140,214,190,0)']); g.fillRect(cx - u * 0.05, cy - b * 0.1 - u * 0.06, u * 0.12, u * 0.12); }
  if (o.ship !== undefined) { const v = o.ship, x = mix(W * 1.05, cx, v), y = mix(H * 0.16, cy, v), s = u * 0.0046 * (1 - v * 0.62); if (v < 0.995) { g.save(); g.translate(x, y); g.rotate(-v * 0.5); boat(g, 0, 0, s, false); g.restore(); } }
  for (let i = 0; i < 14; i++) { const v = (t * 0.22 + R(i, 102)) % 1, th = R(i, 103) * TAU + v * 3, z = u * 0.9 * (1 - v); oval(g, cx + Math.cos(th) * z * 1.2, cy + Math.sin(th) * z * 0.7, u * 0.006 * (1.4 - v), u * 0.003, 'rgba(70,60,52,0.8)', th); } edge(g, W, H, 0.4);
};

// ───── 頂の 鳥: ゆっくり 横へ。光の すじと 雲の かげだけが 動く ─────
const birds = (W, H) => { const P = paintBirds18(Math.round(W * 1.12), H); return (g, t) => { const p = ez(t / 15), dx = -W * 0.12 * p; g.save(); g.translate(dx, 0); g.drawImage(P.base, 0, 0); P.tick?.(g, t); g.restore(); for (let i = 0; i < 3; i++) { const x = ((t * 0.012 + i / 3) % 1) * W * 1.6 - W * 0.3, a = 0.05 + 0.035 * Math.sin(t * 0.5 + i * 2); g.save(); g.globalCompositeOperation = 'soft-light'; poly(g, [[x, 0], [x + W * 0.16, 0], [x - W * 0.02, H], [x - W * 0.3, H]], `rgba(255,250,230,${a * 3})`); g.restore(); } }; };

// ───── 目だけの 顔（火の 明かり）─────
const flat = (c) => () => (g, t, o, tk) => { g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); };
const white = (W, H) => (g, t) => { g.fillStyle = '#e8ecec'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const y = H * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * H * 0.03; g.fillStyle = lin(g, 0, y - H * 0.1, 0, y + H * 0.1, [0, 'rgba(214,220,222,0)'], [0.5, 'rgba(214,220,222,0.6)'], [1, 'rgba(214,220,222,0)']); g.fillRect(0, y - H * 0.1, W, H * 0.2); } };

export const PICS18 = { ...Object.fromEntries(CUTS18.map((id) => [`cut_${id}`, cut(id)])), wall, maw, birds, door, white, dark: flat('#08080c'), title: flat('#050509') };
