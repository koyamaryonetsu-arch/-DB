// 第6部 第1章 第1幕（第173回 物語の 係）: 画面 いっぱいの 絵（台本の ['pic18', 絵, { … }]。出し入れは client/ui/pic18.js）※ ネタバレ注意
//   cut_… 人の 係の 大写し（render/c18a-cut-art.js の CUTS18。cut_nade は 12秒の 手。{ sand: 1 } … かわいた 砂）/ wall 嵐の かべ（{ x かべの はし, dragon, bird, ship }）/ maw 船呑み（{ open, body, eye, puff }）
//   cloth18 … 名前の 布（{ name }）・knots18 … 4つの 結び目（{ one, pull }。第3幕・物語の 係）
//   cut_b_pier・cut_b_flag・cut_b_kite・cut_b_kited・cut_b_forty・cut_b_seto・cut_b_book … 第2幕の 大写し（render/c18b-cut-art.js の CUTS18B）
//   cut_c_hari・c_massugu・c_hodoku・c_ana・c_mado0・c_mado・c_sanbashi・c_tegami（紙だけ。字の 所は TEGAMI18C）・c_nafuda・c_isu・c_oreta・c_sora（9秒。空 → 町）・c_oka・c_osoi（4秒。2針目だけ おそい）… 第3幕の 大写し（render/c18c-cut-art.js の CUTS18C）。{ from: 秒 } … その 秒から 始まる
//   cut_d_… … 第4幕の 大写し（render/c18d-cut-art.js の CUTS18D。名前と 長さは docs/part6-c18d-art.md。家族の 後ろ姿は env.folk）
//   cut_e_… … 第2章 第1幕の 大写し（render/c19a-cut-art.js の CUTS19A。名前と 長さは docs/part6-c19a-art.md）・cut_f_… … 第2幕（render/c19b-cut-art.js の CUTS19B。docs/part6-c19b.md の 6）
//   door ドアの 向こう（{ n }。c18-doors.js）/ birds 頂の 鳥（土地の 係 render/c18-birds.js）/ title 題 / white・dark
//   どの 絵も、かならず どこかが ゆっくり 動く（長い 間に、止まって 見えない ように）。make(W, H, o) → (g, 秒, o) => 1コマ
import { makeCanvas } from './pixel.js';
import { hash2 } from '../../shared/rng.js';
import { paintBirds18 } from './c18-birds.js';
import { CUTS18, paintCut18 } from './c18a-cut-art.js';
import { CUTS18B, paintCut18b } from './c18b-cut-art.js';
import { CUTS18C, paintCut18c } from './c18c-cut-art.js';
import { CUTS18D, paintCut18d } from './c18d-cut-art.js';
import { CUTS19A, paintCut19a } from './c19a-cut-art.js';
import { CUTS19B, paintCut19b } from './c19b-cut-art.js';
import { paintMount } from './vehicle-fine.js';
import { door } from './c18-doors.js';
import { makeMaw } from './c18-maw.js';
import { paintMoon18b } from './c18b-moon.js';
import { paintTown18b } from './c18b-town.js';

const TAU = Math.PI * 2, R = (i, s = 0) => hash2(i, s, 181), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ez = (v) => { const u = cl(v); return u * u * (3 - 2 * u); };
const line = (g, P, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.stroke(); };
const poly = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
const oval = (g, x, y, a, b, c, r = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, r, 0, TAU); g.fill(); };
const lin = (g, x0, y0, x1, y1, ...s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
const rad = (g, x, y, r0, r1, ...s) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); s.forEach(([t, c]) => q.addColorStop(t, c)); return q; };
// まわりを 暗く・火の ゆらぎ
const edge = (g, W, H, a = 0.5) => { g.fillStyle = rad(g, W / 2, H / 2, Math.min(W, H) * 0.34, Math.hypot(W, H) * 0.56, [0, 'rgba(8,8,14,0)'], [1, `rgba(8,8,14,${a})`]); g.fillRect(0, 0, W, H); };

// ───── 大写し ─────
const cut = (id) => (W, H, o0, env) => {
  const P = paintCut18(id, W, H) || paintCut18b(id, W, H) || paintCut18c(id, W, H) || paintCut18d(id, W, H, o0, env) || paintCut19a(id, W, H, o0, env) || paintCut19b(id, W, H, o0, env), u = Math.min(W, H);
  return (g, t, o) => {
    if (P.tick) P.tick(g, t + (o?.from || 0), o); else g.drawImage(P.base, 0, 0);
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

// ───── 船呑み（絵は 人の 係の c18-maw.js。戦いの 絵と おなじ 色・歯・帆）─────
const maw = makeMaw({ boat, edge });

// ───── 頂の 鳥: ゆっくり 横へ。光の すじと 雲の かげだけが 動く ─────
const birds = (W, H) => { const P = paintBirds18(Math.round(W * 1.12), H); return (g, t) => { const p = ez(t / 15), dx = -W * 0.12 * p; g.save(); g.translate(dx, 0); g.drawImage(P.base, 0, 0); P.tick?.(g, t); g.restore(); for (let i = 0; i < 3; i++) { const x = ((t * 0.012 + i / 3) % 1) * W * 1.6 - W * 0.3, a = 0.05 + 0.035 * Math.sin(t * 0.5 + i * 2); g.save(); g.globalCompositeOperation = 'soft-light'; poly(g, [[x, 0], [x + W * 0.16, 0], [x - W * 0.02, H], [x - W * 0.3, H]], `rgba(255,250,230,${a * 3})`); g.restore(); } }; };

// ───── 第2幕: 山に 月が さす（7-2）・帆の 下の 町の 遠景（11-3。5秒で ゆっくり 上へ）─────
//   月: まず ふちから 月だけ（3秒）→ 足もとの 砂から 光が 広がって、頂まで 上がる（10秒）→ あとは きらめきだけ
const moon = (W, H) => { const P = paintMoon18b(W, H), V = P.V; return (g, t) => {
  g.drawImage(P.base, 0, 0); P.tick?.(g, t); const p = ez((t - 2) / 10); if (p >= 1) return;
  const y = 1.12 - p * 1.5, at = (v) => cl(v), d = 0.95; g.fillStyle = lin(g, 0, 0, 0, H, [0, `rgba(8,10,20,${y - 0.3 > 0 ? d : d * cl((y + 0.12) / 0.42)})`], [at(y - 0.3), `rgba(8,10,20,${d * cl((y + 0.12) / 0.42)})`], [Math.max(at(y - 0.3), at(y)), 'rgba(8,10,20,0)'], [1, 'rgba(8,10,20,0)']); g.fillRect(0, 0, W, H);
  const m = ez(t / 3); g.save(); g.globalAlpha = m; g.beginPath(); g.arc(V.x, V.y, V.r * 1.02, 0, TAU); g.clip(); g.drawImage(P.base, 0, 0); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = rad(g, V.x, V.y, V.r, V.r * 4, [0, `rgba(190,210,250,${0.3 * m * (1 - p)})`], [1, 'rgba(190,210,250,0)']); g.fillRect(0, 0, W, H); g.restore();
}; };
const sails = (W, H) => { const P = paintTown18b(W, Math.round(H * 1.1)); return (g, t) => { g.save(); g.translate(0, -H * 0.1 * (1 - ez(t / 5.6))); g.drawImage(P.base, 0, 0); P.tick?.(g, t); g.restore(); }; };

// ───── 目だけの 顔（火の 明かり）─────
const flat = (c) => () => (g, t, o, tk) => { g.fillStyle = c; g.fillRect(0, 0, g.canvas.width, g.canvas.height); };
const white = (W, H) => (g, t) => { g.fillStyle = '#e8ecec'; g.fillRect(0, 0, W, H); for (let i = 0; i < 5; i++) { const y = H * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i) * H * 0.03; g.fillStyle = lin(g, 0, y - H * 0.1, 0, y + H * 0.1, [0, 'rgba(214,220,222,0)'], [0.5, 'rgba(214,220,222,0.6)'], [1, 'rgba(214,220,222,0)']); g.fillRect(0, y - H * 0.1, W, H * 0.2); } };

// ───── 題の 札: 黒い 所に 白い 字（字は ui/pic18.js）。字の 下を、返しぬいの 糸が 1本、右から 左へ ゆっくり 進む（3枚の 札で ひと続き）─────
const title = (W, H, o0) => { const u = Math.min(W, H), n = 7, first = o0?.lines?.[0] || '', at = Math.max(0, ['第6部', '第1章', '第1幕'].indexOf(first)) * n, w = Math.min(W * 0.62, u * 0.8), d = w / (n * 3), y = H * 0.5 + u * 0.2, px = (i) => W / 2 + w / 2 - i * d; return (g, t) => {
  g.fillStyle = '#050509'; g.fillRect(0, 0, W, H); g.fillStyle = rad(g, W / 2, H * 0.52, 0, Math.hypot(W, H) * 0.5, [0, 'rgba(44,52,66,0.34)'], [1, 'rgba(44,52,66,0)']); g.fillRect(0, 0, W, H);
  const k = at + cl((t - 0.5) / 2.9) * n, st = (a, b, al) => { line(g, [[px(a), y + u * 0.0022], [px(b), y + u * 0.0022]], u * 0.0052, `rgba(0,0,0,${al})`); line(g, [[px(a), y], [px(b), y]], u * 0.0036, `rgba(214,204,182,${al})`); };
  for (let i = 0; i < Math.floor(k); i++) st(i + 0.16, i + 0.9, 0.78); const f = k - Math.floor(k), i = Math.floor(k); if (k < n * 3 && f > 0) { const e = ez(f); st(i + 0.16, i + 0.16 + 0.74 * e, 0.78); const x = px(i + 0.16 + 0.74 * e), a = Math.sin(f * Math.PI) * 0.5; line(g, [[x, y], [x - u * 0.03, y - u * 0.012 * a]], u * 0.003, `rgba(226,232,238,${0.75 * Math.sin(f * Math.PI)})`); } }; };

// ───── 第3幕: 名前の 布（1-2。白い 布に、名前が 一字ずつ ぬい上がる）・4つの 結び目（3 三日だけの 弟子。{ one } 正しい 物だけ・{ pull } はしを 引いて ほどける）─────
const cloth18 = (W, H, o0) => { const u = Math.min(W, H), name = [...String(o0?.name || '')], n = Math.max(1, name.length), w = Math.min(W * 0.8, u * 1.1), h = u * 0.5, X = W / 2, Y = H * 0.45, fs = Math.min(h * 0.44, w * 0.8 / n), base = makeCanvas(W, H), b = base.getContext('2d');
  b.fillStyle = '#1c1a1a'; b.fillRect(0, 0, W, H); b.fillStyle = rad(b, X, Y, 0, u, [0, 'rgba(120,96,66,0.55)'], [1, 'rgba(30,24,20,0)']); b.fillRect(0, 0, W, H);
  poly(b, [[X - w / 2 + u * 0.01, Y - h / 2 + u * 0.03], [X + w / 2 + u * 0.02, Y - h / 2 + u * 0.02], [X + w / 2, Y + h / 2 + u * 0.04], [X - w / 2, Y + h / 2 + u * 0.03]], 'rgba(0,0,0,0.4)'); poly(b, [[X - w / 2, Y - h / 2], [X + w / 2, Y - h / 2 - u * 0.01], [X + w / 2 - u * 0.01, Y + h / 2], [X - w / 2 + u * 0.01, Y + h / 2 + u * 0.01]], '#f0e9d8');
  for (let y = -h / 2; y < h / 2; y += u * 0.011) line(b, [[X - w / 2 + u * 0.01, Y + y], [X + w / 2 - u * 0.01, Y + y]], u * 0.002, 'rgba(150,134,104,0.16)'); for (let x = -w / 2; x < w / 2; x += u * 0.011) line(b, [[X + x, Y - h / 2 + u * 0.01], [X + x, Y + h / 2 - u * 0.01]], u * 0.002, 'rgba(150,134,104,0.13)');
  b.setLineDash([u * 0.016, u * 0.012]); b.strokeStyle = '#b8a888'; b.lineWidth = u * 0.004; b.strokeRect(X - w / 2 + u * 0.03, Y - h / 2 + u * 0.03, w - u * 0.06, h - u * 0.06); b.setLineDash([]);
  return (g, t) => { g.drawImage(base, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${fs}px "Hiragino Maru Gothic ProN", "Yu Gothic", sans-serif`; const step = 1.1 / n; name.forEach((ch, i) => { const p = cl((t - 0.25 - i * step) / step); if (!p) return; const x = X + (i - (n - 1) / 2) * fs * 1.12; g.save(); g.beginPath(); g.rect(x - fs * 0.6, Y - fs * 0.7, fs * 1.2 * p, fs * 1.4); g.clip(); g.fillStyle = 'rgba(60,50,36,0.25)'; g.fillText(ch, x + u * 0.003, Y + u * 0.005); g.setLineDash([u * 0.014, u * 0.006]); g.lineWidth = u * 0.009; g.lineJoin = 'round'; g.strokeStyle = '#3e5a80'; g.fillStyle = 'rgba(62,90,128,0.6)'; g.fillText(ch, x, Y); g.lineWidth = u * 0.003; g.strokeStyle = '#6c8ab0'; g.strokeText(ch, x, Y); g.restore(); }); edge(g, W, H, 0.3); }; };
const KNOTS = [ // 形: 二つの 輪・丸い 玉・輪が 一つ はしが 出て いる・四角く たたんだ 物（−1〜1）
  [[[-1, 0.1], [-0.2, 0.1], [0, -0.5], [0.5, -0.5], [0.6, 0], [0.4, 0.4], [-0.1, 0.4], [-0.3, 0]], [[1, -0.05], [0.2, -0.05], [-0.1, 0.5], [-0.5, 0.45], [-0.6, -0.1], [-0.3, -0.4], [0.1, -0.3], [0.3, 0.1]]],
  [[[-1, 0], [-0.4, 0], [-0.1, -0.35], [0.3, -0.2], [0.3, 0.2], [-0.05, 0.35], [-0.35, 0.1], [-0.1, -0.15], [0.2, 0], [0, 0.2], [-0.15, 0]], [[0.3, 0], [1, 0]]],
  [[[-1, 0.2], [-0.3, 0.2], [0, 0], [0.1, -0.5], [0.5, -0.7], [0.7, -0.35], [0.4, 0], [0, 0.15], [-0.2, 0.4], [0.1, 0.55], [0.3, 0.3]], [[0.1, 0.2], [0.6, 0.25], [1, 0.6]]],
  [[[-1, -0.3], [0.5, -0.3], [0.5, -0.05], [-0.5, -0.05], [-0.5, 0.2], [0.5, 0.2], [0.5, 0.45], [-0.4, 0.45]], [[-0.1, -0.5], [-0.1, 0.6]]],
];
const knots18 = (W, H) => { const u = Math.min(W, H), cord = (g, pts, k, X, Y, s, loose = 0) => { const P = pts.map(([a, b], i) => [X + (a + (loose ? (i / (pts.length - 1) * 2 - 1 - a) * loose : 0)) * s, Y + b * s * (1 - loose * 0.92)]); for (const [w, c] of [[k * 1.35, 'rgba(0,0,0,0.35)'], [k * 1.12, '#5e4526'], [k, '#c8a878']]) { g.beginPath(); g.moveTo(...P[0]); for (let i = 1; i < P.length - 1; i++) g.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2); g.lineTo(...P[P.length - 1]); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = c; g.stroke(); } g.setLineDash([k * 0.3, k * 0.5]); g.lineWidth = k * 0.8; g.strokeStyle = 'rgba(110,82,48,0.5)'; g.stroke(); g.setLineDash([]); };
  return (g, t, o, tk) => { g.fillStyle = '#241c16'; g.fillRect(0, 0, W, H); g.fillStyle = rad(g, W / 2, H * 0.45, 0, u * 0.9, [0, 'rgba(150,116,74,0.5)'], [1, 'rgba(36,28,22,0)']); g.fillRect(0, 0, W, H);
    if (o.one) { const p = o.pull ? ez(tk / 1.1) : 0; KNOTS[2].forEach((l) => cord(g, l, u * 0.055, W / 2 + u * 0.1 * p, H * 0.45, u * 0.42, p)); } else { const w = W > H, s = u * (w ? 0.17 : 0.19); KNOTS.forEach((K, i) => { const X = W * (w ? 0.42 : 0.5) + (i % 2 ? 1 : -1) * u * 0.25, Y = H * (w ? 0.4 : 0.34) + (i > 1 ? 1 : -1) * u * 0.18; K.forEach((l) => cord(g, l, u * 0.026, X, Y, s)); }); }
    edge(g, W, H, 0.3); }; };

export const PICS18 = { ...Object.fromEntries([...CUTS18, ...CUTS18B, ...CUTS18C, ...CUTS18D, ...CUTS19A, ...CUTS19B].map((id) => [`cut_${id}`, cut(id)])), wall, maw, birds, moon18b: moon, sails18b: sails, cloth18, knots18, door, white, dark: flat('#08080c'), title };
