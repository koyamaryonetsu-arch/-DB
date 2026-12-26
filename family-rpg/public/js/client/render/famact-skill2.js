// 横から見る 冒険の「技」の 絵の つづき: 広いなぎはらい・画面いっぱい・連続攻撃・守りの光・足止め・応援（と、まっすぐ飛ぶ 光線・カード など）
//   どれも「始まってから 何ミリ秒か（u）」だけで きまる。V = { x, y, w, h } … 今 見えて いる 所（マス）
import { save, star, fire, putHero } from './famact-art.js';
import { thing } from './famact-things.js';
import { SWEEP, BEAM, STORM, COMBO, WALL, STOP, CHEER } from '../../shared/data/famact-skills.js';

const TAU = Math.PI * 2, LINE = '#241a2e';
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), out = (u) => 1 - (1 - cl(u)) ** 3;
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const few = (n) => Math.max(3, n >> save.q);
const flash = (x, V, c, a) => { if (a <= 0) return; x.globalAlpha = a; x.fillStyle = c; x.fillRect(V.x - 1, V.y - 1, V.w + 2, V.h + 2); x.globalAlpha = 1; };

// ───── 広いなぎはらい: 後ろ → 頭の 上 → 前へ、大きな 三日月 ─────
function moon(x, X, Y, f, R, a0, a1, w, c, al) { // 三日月（a0 しっぽ → a1 先）
  x.globalAlpha = al; x.fillStyle = c; x.beginPath(); const n = 18;
  for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; x.lineTo(X + f * Math.cos(a) * R, Y + Math.sin(a) * R * 0.74); }
  for (let i = n; i >= 0; i--) { const u = i / n, a = a0 + (a1 - a0) * u, r = R * (1 - w * u ** 0.7); x.lineTo(X + f * Math.cos(a) * r, Y + Math.sin(a) * r * 0.74); }
  x.fill(); x.globalAlpha = 1;
}
export function sweepFront(x, q, u, t) {
  const S = SWEEP, C = q.C, K = q.K.skin, X = q.x, Y = q.y - 1.05, f = q.f;
  if (u < S.wind) { const k = u / S.wind; star(x, X - f * 0.9, Y - 1.5, 0.4 + k * 0.7, t / 90, '#fff', 4, 0.2); return; }
  const k = out((u - S.wind) / S.go), fade = cl((S.ms - u) / 230), a1 = -Math.PI * 1.12 + k * Math.PI * 1.34, a0 = Math.max(-Math.PI * 1.12, a1 - 2.7 * fade);
  const R = S.r;
  if (K === 'claw') for (const d of [0, 0.75, 1.5]) { moon(x, X, Y, f, R - d, a0, a1, 0.16, C[2], fade); moon(x, X, Y, f, R - d - 0.08, a0, a1, 0.09, C[0], fade); }
  else {
    moon(x, X, Y, f, R + 0.22, a0, a1, 0.52, C[2], 0.55 * fade); moon(x, X, Y, f, R, a0, a1, 0.42, C[1], 0.92 * fade); moon(x, X, Y, f, R - 0.2, a0 + 0.3, a1, 0.17, '#fff', fade);
    if (K === 'dragon' || q.K.hue === 'fire') { const l = []; for (let i = 0; i < few(10); i++) { const a = a0 + ((a1 - a0) * i) / few(10); l.push([X + f * Math.cos(a) * (R - 0.5), Y + Math.sin(a) * (R - 0.5) * 0.74, 0.55 * fade * (0.4 + i / few(10)), i * 60]); } fire(x, l, t); }
  }
  const hx = X + f * Math.cos(a1) * (R - 0.7), hy = Y + Math.sin(a1) * (R - 0.7) * 0.74, top = { bat: ['bat', 1.5], slipper: ['slipper', 1.5], dragon: ['dragon', 1.35] }[K];
  if (top && k < 0.995) thing(x, top[0], hx, hy, top[1], C, t, a1 + (K === 'dragon' ? 1.57 : 0), 0, f);
  else if (!top && k < 0.98) star(x, hx, hy, 1.1, t / 60, '#fff', 4, 0.2);
  for (let i = 0; i < few(10); i++) { const a = a0 + (a1 - a0) * rnd(i), r = R * (0.75 + rnd(i, 1) * 0.5 + (1 - fade) * 0.4); star(x, X + f * Math.cos(a) * r, Y + Math.sin(a) * r * 0.74, 0.22 * fade, t / 100 + i, i % 2 ? C[0] : C[1], 4); }
}

// ───── まっすぐ飛ぶ: 光線 ─────
export function beamFront(x, q, u, t) {
  const S = BEAM, C = q.C, f = q.f, X = q.x + f * 0.9, Y = q.y - 0.95;
  if (u < S.wind) { const k = u / S.wind; for (let i = 0; i < few(10); i++) { const a = rnd(i) * TAU, p = (k * 1.6 + rnd(i, 1)) % 1; x.globalAlpha = p; x.fillStyle = C[1]; x.beginPath(); x.arc(X + Math.cos(a) * 1.8 * (1 - p), Y + Math.sin(a) * 1.8 * (1 - p), 0.1, 0, TAU); x.fill(); } x.globalAlpha = 1; glow(x, X, Y, 0.2 + k * 0.55, C); return; }
  const s = u - S.wind, k = cl(s / 130), w = cl((S.go + 160 - s) / 160); if (w <= 0) return;
  const L = S.len * k, wet = q.K.hue === 'water', wob = (d) => (wet ? Math.sin(t / 45 - d * 1.1) * 0.1 : 0);
  for (const [h, c, a] of [[1.25, C[1], 0.3], [0.9, C[2], 0.9], [0.7, C[1], 1], [0.36, '#fff', 1]]) { const H = h * w * (1 + Math.sin(t / 28) * 0.05); x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.moveTo(X, Y - H * 0.5); for (let i = 1; i <= 10; i++) x.lineTo(X + (f * L * i) / 10, Y - H * (0.62 + i * 0.038) + wob(i)); x.arc(X + f * L, Y, H, -1.57, 1.57, f < 0); for (let i = 10; i >= 0; i--) x.lineTo(X + (f * L * i) / 10, Y + H * (0.62 + i * 0.038) + wob(i)); x.fill(); }
  x.globalAlpha = 0.8 * w; x.strokeStyle = C[0]; x.lineWidth = 0.09; for (let i = 0; i < 3; i++) { const p = (t / 190 + i / 3) % 1; x.beginPath(); x.ellipse(X + f * L * p, Y, 0.22, 1.15 * w, 0, 0, TAU); x.stroke(); }
  x.globalAlpha = 1; glow(x, X, Y, 0.75 * w, C);
  for (let i = 0; i < few(8); i++) { const p = (t / 260 + rnd(i)) % 1, d = X + f * L * rnd(i, 1); thing(x, wet ? 'drop' : 'star', d, Y + (i % 2 ? 1 : -1) * (0.7 + p), 0.17 * (1 - p), C, t, i); }
}
function glow(x, X, Y, r, C) { for (const [k, c, a] of [[1.7, C[1], 0.3], [1.1, C[1], 1], [0.7, '#fff', 1]]) { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r * k, 0, TAU); x.fill(); } x.globalAlpha = 1; }

// ───── 画面いっぱい（3回 とどろく）─────
const pulse = (u) => { const s = u - STORM.wind; if (s < 0) return [-1, 0]; const i = Math.min(STORM.n - 1, Math.floor(s / STORM.gap)); return [i, (s - i * STORM.gap) / STORM.gap]; };
function bolt(x, X, y0, y1, seed, w, C, a) {
  const l = [[X + (rnd(seed) - 0.5) * 3, y0]]; const n = 7; for (let i = 1; i < n; i++) l.push([X + (rnd(seed, i) - 0.5) * 1.9 * (1 - i / n + 0.25), y0 + ((y1 - y0) * i) / n]); l.push([X, y1]);
  x.lineJoin = 'miter'; x.lineCap = 'round'; for (const [k, c, al] of [[1, C[1], 0.35], [0.5, C[1], 1], [0.2, '#fff', 1]]) { x.globalAlpha = al * a; x.strokeStyle = c; x.lineWidth = w * k; x.beginPath(); for (const [p, q] of l) x.lineTo(p, q); x.stroke(); }
  x.globalAlpha = 1;
}
export function stormBack(x, q, u, t, V) {
  const C = q.C, K = q.K.skin, S = STORM, end = cl((S.ms - u) / 300), s = u - S.wind;
  if (K === 'wing') { const o = out(u / 360) * end, b = 1 + Math.sin(t / 110) * 0.08; for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const a = -1.25 + i * 0.36, L = (4.3 - i * 0.42) * o * b; x.save(); x.translate(q.x + d * 0.2, q.y - 1.2); x.scale(d, 1); x.rotate(a); x.beginPath(); x.ellipse(L / 2, 0, L / 2, 0.42, 0, 0, TAU); x.fillStyle = LINE; x.fill(); x.beginPath(); x.ellipse(L / 2, 0, Math.max(0, L / 2 - 0.1), 0.32, 0, 0, TAU); x.fillStyle = i % 2 ? C[1] : C[2]; x.fill(); x.restore(); } }
  if (K === 'ray') { x.save(); x.translate(q.x, q.y - 1.6); const n = 12; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t / 1500, w = (i % 2 ? 0.11 : 0.17) * end; x.globalAlpha = (i % 2 ? 0.34 : 0.5) * end * cl(u / 250); x.fillStyle = i % 3 ? C[1] : C[0]; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * 18, Math.sin(a - w) * 18); x.lineTo(Math.cos(a + w) * 18, Math.sin(a + w) * 18); x.fill(); } x.restore(); x.globalAlpha = 1; }
  if (K === 'sky') { for (let i = 0; i < 5; i++) { const X = V.x + V.w * ((i + 0.5) / 5) + Math.sin(t / 500 + i) * 0.4; x.globalAlpha = 0.36 * end * cl(u / 300); x.fillStyle = C[1]; x.beginPath(); x.moveTo(X - 0.3, V.y - 1); x.lineTo(X + 0.7, V.y - 1); x.lineTo(X + 2.1, q.y); x.lineTo(X - 1.3, q.y); x.fill(); } x.globalAlpha = 1; }
  if (s < 0) { const k = u / S.wind; x.globalAlpha = 0.8 * k; x.strokeStyle = C[1]; x.lineWidth = 0.14; for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(q.x, q.y - 0.05, (3.6 - k * 2.2) * (1 - i * 0.2), 0.42 * (1 - i * 0.2), 0, 0, TAU); x.stroke(); } x.globalAlpha = 1; }
}
export function stormFront(x, q, u, t, V) {
  const C = q.C, K = q.K.skin, [i, k] = pulse(u), end = cl((STORM.ms - u) / 280), Y = q.y;
  if (i < 0) { for (let j = 0; j < few(12); j++) { const a = rnd(j) * TAU, p = (u / STORM.wind * 1.5 + rnd(j, 1)) % 1; star(x, q.x + Math.cos(a) * 3.4 * (1 - p), Y - 1.2 + Math.sin(a) * 3.4 * (1 - p), 0.2 * p, t / 90, C[j % 2]); } return; }
  const n = few(6);
  if (k < 0.45) flash(x, V, K === 'fire' ? C[1] : '#fff', 0.42 * (1 - k / 0.45) * (i ? 0.7 : 1));
  if (K === 'bolt') for (let j = 0; j < n; j++) { const X = V.x + V.w * ((j + 0.15 + 0.7 * rnd(j, i + 20)) / n); if (k < 0.75) { bolt(x, X, V.y - 1, Y, j * 7 + i * 31, 0.62 * (1 - k * 0.6), C, 1 - k); x.globalAlpha = 1 - k; x.fillStyle = C[1]; x.beginPath(); x.ellipse(X, Y - 0.08, 0.4 + k * 1.5, 0.2, 0, 0, TAU); x.fill(); star(x, X, Y - 0.3, 0.9 * (1 - k), i + j, '#fff', 6, 0.3); x.globalAlpha = 1; } }
  else if (K === 'burst') { for (let j = 0; j <= i; j++) { const v = (u - STORM.wind - j * STORM.gap) / 560; if (v > 1) continue; const r = 13 * out(v); for (const [w, c, a] of [[1.5, C[1], 0.4], [0.7, C[1], 0.9], [0.24, '#fff', 1]]) { x.globalAlpha = a * (1 - v); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(q.x, Y - 1, Math.max(0.1, r), 0, TAU); x.stroke(); } } x.globalAlpha = 1; for (let j = 0; j < n; j++) { const a = (j / n) * TAU + i, r = 2 + 9 * k; thing(x, q.K.hue === 'fire' ? 'fire' : 'orb', q.x + Math.cos(a) * r, Y - 1.4 + Math.sin(a) * r * 0.6, 0.6 * (1 - k) + 0.15, C, t); } }
  else if (K === 'fire') { const l = []; for (let j = 0; j < n; j++) { const X = V.x + V.w * ((j + 0.5 + 0.5 * (rnd(j, i) - 0.5)) / n), h = 5.6 * Math.sin(cl(k + 0.12) * 2.9); for (let m = 0; m < 5; m++) l.push([X + Math.sin(t / 60 + m + j) * 0.25, Y - (h * m) / 5, (0.95 - m * 0.13) * end, m * 70 + j * 30]); } if (q.K.hue === 'dark') { for (const [r, c] of [[1.25, C[2]], [0.8, C[1]], [0.36, C[0]]]) { x.fillStyle = c; for (const [X, y, R] of l) { x.beginPath(); x.arc(X, y, R * r, 0, TAU); x.fill(); } } } else fire(x, l, t); }
  else {
    const flow = { wing: 'feather', wind: null, snow: 'snow', sky: q.K.hue === 'water' ? 'drop' : 'star', mind: null, ray: 'star', petal: 'petal' }[K], s = (u - STORM.wind) / 1000;
    if (K === 'wind' || K === 'petal' || K === 'snow') { x.lineCap = 'round'; for (let j = 0; j < few(9); j++) { const p = (s * 1.7 + rnd(j)) % 1, y = V.y + V.h * (0.12 + 0.66 * rnd(j, 1)), X = q.f > 0 ? V.x - 4 + (V.w + 8) * p : V.x + V.w + 4 - (V.w + 8) * p, L = 3.4 + rnd(j, 2) * 3; x.globalAlpha = 0.85 * end; for (const [w, c] of [[0.3, C[1]], [0.11, '#fff']]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X - q.f * L, y + 0.25); x.quadraticCurveTo(X - q.f * L * 0.4, y - 0.5, X, y); x.arc(X, y - 0.55, 0.55, 1.57, q.f > 0 ? -2.6 : 5.6, q.f > 0); x.stroke(); } } x.globalAlpha = 1; }
    if (K === 'wind') for (const d of [-1, 1]) { x.save(); x.translate(q.x + d * (2 + 7 * s), Y); for (let j = 0; j < 7; j++) { x.globalAlpha = 0.6 * end; x.strokeStyle = j % 2 ? C[0] : C[1]; x.lineWidth = 0.22; x.beginPath(); x.ellipse(Math.sin(t / 70 + j) * 0.3, -j * 0.72 - 0.2, 0.35 + j * 0.24, 0.2 + j * 0.03, 0, 0, 5); x.stroke(); } x.restore(); }
    if (K === 'mind') { for (let j = 0; j < 4; j++) { const v = (s * 1.5 + j / 4) % 1; x.globalAlpha = (1 - v) * end; x.strokeStyle = C[1]; x.lineWidth = 0.26 * (1 - v) + 0.05; x.beginPath(); for (let m = 0; m <= 28; m++) { const a = (m / 28) * TAU, r = 11 * v * (1 + Math.sin(a * 7 + t / 60) * 0.05); x.lineTo(q.x + Math.cos(a) * r, Y - 1.4 + Math.sin(a) * r * 0.8); } x.stroke(); } x.globalAlpha = 1; for (let j = 0; j < few(6); j++) thing(x, 'rock', V.x + V.w * ((j + 0.5) / few(6)), Y - 0.4 - Math.sin(cl(s / 0.75) * 3.1) * (1.6 + rnd(j) * 2.2), 0.36 + rnd(j, 1) * 0.2, ['#efe6ff', C[1], C[2]], t, t / 300 + j, 0, 1, end); }
    if (flow) for (let j = 0; j < few(22); j++) { const p = (s * (0.9 + rnd(j, 3) * 0.6) + rnd(j)) % 1, side = K === 'petal' || K === 'snow', X = V.x + V.w * ((rnd(j, 1) + (side ? q.f * p * 0.8 : 0) + 2) % 1); thing(x, flow, X + Math.sin(t / 220 + j) * 0.3, V.y + (Y - V.y + 0.4) * p, 0.26 + rnd(j, 2) * 0.2, C, t, K === 'sky' && flow === 'drop' ? 0.2 : t / 260 + j, j, 1, end); }
    if (k < 0.8 && K !== 'wind') { x.globalAlpha = (1 - k) * 0.8; x.strokeStyle = C[0]; x.lineWidth = 0.35 * (1 - k) + 0.05; x.beginPath(); x.arc(q.x, Y - 1.2, 0.5 + 11 * out(k), 0, TAU); x.stroke(); x.globalAlpha = 1; }
  }
}

// ───── 連続攻撃 ─────
export function comboFront(x, q, u, t) {
  const S = COMBO, C = q.C, K = q.K.skin, s = u - S.wind, X = q.x, Y = q.y - 0.95, f = q.f;
  for (let i = 0; i < S.n; i++) {
    const last = i === S.n - 1, k = (s - i * S.gap) / (last ? 330 : 190); if (k < 0 || k > 1) continue;
    const px = X + f * (1.7 + (last ? 0.5 : rnd(i, 5) * 1.1)), py = Y + (last ? -0.1 : (rnd(i, 6) - 0.5) * 1.7), big = last ? 1.55 : 0.85, a = 1 - k * k;
    if (K === 'blade') { const r = (i % 2 ? 0.7 : -0.7) + (rnd(i) - 0.5) * 0.7; x.save(); x.translate(px, py); x.rotate(last ? 0 : r); for (const [w, c] of [[0.5, C[2]], [0.34, C[1]], [0.14, '#fff']]) { x.globalAlpha = a; x.fillStyle = c; const L = 2.1 * big * out(k * 2 + 0.3), h = w * big * (1 - k * 0.8); x.beginPath(); x.moveTo(-L, 0); x.quadraticCurveTo(0, -h * 1.5, L, 0); x.quadraticCurveTo(0, h * 0.7, -L, 0); x.fill(); } x.restore(); x.globalAlpha = 1; }
    else {
      const id = K === 'work' ? ['paper', 'tool', 'hammer', 'dish', 'paper', 'star'][i] : K === 'card' ? 'card' : 'fist', go = f * out(k * 1.6) * 0.8;
      x.globalAlpha = a * 0.75; x.strokeStyle = C[1]; x.lineWidth = 0.5 * big; x.lineCap = 'round'; x.beginPath(); x.moveTo(X + f * 0.5, Y + (py - Y) * 0.4); x.lineTo(px + go * 0.4, py); x.stroke(); x.globalAlpha = 1;
      thing(x, id, px + go, py, 0.62 * big, C, t, K === 'fist' || K === 'shadow' ? 0 : (rnd(i, 7) - 0.5) * 1.6 + k, i, f, a);
    }
    if (k < 0.6) { star(x, px + f * 0.9 * big, py, (0.5 + k * 1.3) * big, i + k, C[1], 6, 0.36); star(x, px + f * 0.9 * big, py, (0.3 + k * 0.8) * big, i + k, '#fff', 6, 0.36); }
  }
}
// 分身・残像（本人の 絵を 色を うすく して 出す）
export function comboGhosts(x, q, u, cv) {
  if (!cv || q.K.skin !== 'shadow') return;
  const s = u - COMBO.wind; for (let i = 0; i < 4; i++) { const k = cl(s / 130) * cl((q.ms - u) / 260), d = [1.5, -1.2, 2.7, -2.2][i]; if (k > 0) putHero(x, cv, q.x + q.f * d * k, q.y - (i === 2 ? 0.7 * Math.sin(cl(s / 500) * 3.1) : 0), d < 0 && i % 2 ? -q.f : q.f, { a: 0.62 * k }); }
}

// ───── 守りの光: 家族 みんなを 包む ─────
export function wallFront(x, q, u, t) {
  const S = WALL, C = q.C, k = (u - S.wind) / 700, K = q.K.skin;
  if (k > 0 && k < 1) for (const [w, c, a] of [[0.8, C[1], 0.45], [0.26, '#fff', 0.95]]) { x.globalAlpha = a * (1 - k); x.strokeStyle = c; x.lineWidth = w * (1 - k) + 0.05; x.beginPath(); x.arc(q.x, q.y - 0.9, 12 * out(k), 0, TAU); x.stroke(); }
  x.globalAlpha = 1; const e = out(u / 260) * cl((q.ms - u) / 260);
  if (K === 'stone') for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + (i / 6) * 0.84), r = 2.1; const h = e * (1 + Math.sin(t / 80 + i) * 0.02); x.save(); x.translate(q.x + Math.cos(a) * r, q.y + 0.2 + Math.sin(a) * r * 1.2 * h); x.rotate(a + 1.57); x.globalAlpha = e; x.fillStyle = LINE; x.fillRect(-0.56, -0.42, 1.12, 0.84); x.fillStyle = C[1]; x.fillRect(-0.47, -0.33, 0.94, 0.66); x.fillStyle = C[0]; x.fillRect(-0.47, -0.33, 0.94, 0.14); x.restore(); }
  else if (K === 'beast') { const p = cl(u / S.ms), a = p * TAU; thing(x, 'beast', q.x + Math.sin(a) * 2.6, q.y - 2.3 - Math.sin(p * 3.1) * 0.8, 0.95, C, t, 0, 0, Math.cos(a) > 0 ? q.f : -q.f, e); for (let i = 0; i < few(9); i++) { const b = a - i * 0.17; star(x, q.x + Math.sin(b) * 2.6, q.y - 1.7, 0.2 * e * (1 - i / 9), i, C[i % 2]); } }
  else for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + t / 600; hexa(x, q.x + Math.cos(a) * 2.1 * e, q.y - 1 + Math.sin(a) * 1.7 * e, 0.62 * e, C, 0.85 * e); }
}
function hexa(x, X, Y, r, C, a) { x.globalAlpha = a * 0.5; x.fillStyle = C[1]; x.beginPath(); for (let i = 0; i < 6; i++) x.lineTo(X + Math.cos((i * TAU) / 6) * r, Y + Math.sin((i * TAU) / 6) * r); x.closePath(); x.fill(); x.globalAlpha = a; x.strokeStyle = C[0]; x.lineWidth = 0.09; x.stroke(); x.globalAlpha = 1; }
// 守られて いる 間、1人ずつに（left … のこり ミリ秒）
export function wallOn(x, X, Y, C, left, t) {
  const a = left < 1200 ? 0.35 + 0.35 * Math.sin(t / 60) : 0.75, r = 1.12 + Math.sin(t / 240) * 0.03;
  x.globalAlpha = a * 0.34; x.fillStyle = C[1]; x.beginPath(); x.ellipse(X, Y - 0.86, r * 0.95, r, 0, 0, TAU); x.fill(); x.globalAlpha = a; x.strokeStyle = C[0]; x.lineWidth = 0.1; x.stroke(); x.strokeStyle = C[1]; x.lineWidth = 0.07; x.beginPath(); for (let i = 0; i < 3; i++) { const p = t / 700 + (i * TAU) / 3; x.moveTo(X + Math.cos(p) * r * 0.8, Y - 0.86 + Math.sin(p) * r * 0.84); x.arc(X, Y - 0.86, r * 0.84, p, p + 0.9); } x.stroke(); x.globalAlpha = 1;
}

// ───── 足止め ─────
const STOPS = { laugh: 'laugh', word: 'word', magic: 'magic', song: 'song', cloud: 'cloud', net: 'net', voice: 'voice', coin: 'coin', hand: 'hand' };
export function stopFront(x, q, u, t) {
  const S = STOP, C = q.C, k = (u - S.wind) / 760, id = STOPS[q.K.skin] || 'magic', Y = q.y - 1;
  if (k < 0) { thing(x, id, q.x + q.f * 0.2, q.y - 2.7, 0.4 + 0.8 * out(u / S.wind), C, t, 0, 0, id === 'laugh' || id === 'word' ? 1 : q.f); return; }
  if (k < 1) for (let i = 0; i < 3; i++) { const v = k - i * 0.13; if (v <= 0) continue; for (const [w, c] of [[0.5, C[1]], [0.16, '#fff']]) { x.globalAlpha = (1 - k) * (0.9 - i * 0.2); x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.arc(q.x, Y, S.r * out(v), 0, TAU); x.stroke(); } }
  x.globalAlpha = 1; const n = few(9);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.3, r = 1.2 + 6.6 * out(k) * (0.7 + 0.3 * rnd(i)), f = id === 'voice' ? Math.sign(Math.cos(a)) || 1 : 1; thing(x, id, q.x + Math.cos(a) * r, Y + Math.sin(a) * r * 0.62, 0.72, C, t, id === 'hand' ? Math.sin(t / 80 + i) * 0.3 : id === 'laugh' || id === 'word' || id === 'voice' ? 0 : Math.sin(t / 130 + i) * 0.3, i, f, cl((S.ms - u) / 260)); }
}

// ───── 応援 ─────
export function cheerFront(x, q, u, t, V) {
  const S = CHEER, C = q.C, k = (u - S.wind) / 640, id = q.K.skin, a = cl((S.ms - u) / 260);
  if (k > 0 && k < 1) { x.globalAlpha = 1 - k; x.strokeStyle = C[1]; x.lineWidth = 0.6 * (1 - k) + 0.05; x.beginPath(); x.ellipse(q.x, q.y - 0.1, 9 * out(k), 1.1 * out(k), 0, 0, TAU); x.stroke(); x.globalAlpha = 1; }
  const n = few(20); for (let i = 0; i < n; i++) { const p = (u / 900 + rnd(i)) % 1; thing(x, id, V.x + V.w * rnd(i, 1), V.y + (q.y - V.y) * p, 0.34 + 0.16 * rnd(i, 2), C, t, id === 'flag' ? Math.sin(t / 150 + i) * 0.25 : t / 300 + i, i, 1, a * Math.min(1, u / 200) * (1 - p * 0.4)); }
  if (k < 0) thing(x, id, q.x, q.y - 2.8, 1.1 * out(u / S.wind), C, t);
}
// 応援を もらって いる 間、1人ずつに（足もとの 光と、のぼる 矢印）
export function cheerOn(x, X, Y, C, left, t, i0 = 0) {
  const a = left < 1200 ? 0.5 + 0.4 * Math.sin(t / 60) : 1; x.globalAlpha = 0.55 * a; x.fillStyle = C[1]; x.beginPath(); x.ellipse(X, Y - 0.06, 0.8 + Math.sin(t / 120) * 0.08, 0.2, 0, 0, TAU); x.fill();
  for (let i = 0; i < 3; i++) { const p = (t / 620 + i / 3 + i0 * 0.17) % 1, y = Y - 0.1 - p * 1.9, d = X + [-0.62, 0.62, -0.5][i]; x.globalAlpha = a * (1 - p); for (const [w, c] of [[0.25, LINE], [0.13, '#ff9d2e']]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(d - 0.2, y + 0.16); x.lineTo(d, y - 0.08); x.lineTo(d + 0.2, y + 0.16); x.stroke(); } }
  x.globalAlpha = 1;
}
