// レース「ボスを抜く」の 5体の 絵（後ろ姿が 主役。描き下ろし）
//   走る 6コマ・ふり向いて 光る（技の 前ぶれ）2コマ・よろける 1コマを、はじめに 作って おき、走って いる 間は うつすだけ
//   ポーズ p … { u: 走りの 進み 0〜1, turn: ふり向き 0|1, act, hurt, angry }。わくは W×H、足もとは 下から FOOT
const TAU = Math.PI * 2, INK = '#0d0916', W = 560, H = 480, FOOT = 18, sin = Math.sin, cos = Math.cos;
export const BOSS_H = { tiger: 10.6, flame: 13.6, frost: 12.6, ghost: 15.8, storm: 15 }; // わくの 高さ（m）
const rnd = (a) => { const v = sin(a * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

// ───── えのぐ ─────
// 点を なめらかに つなぐ 形。3つ目が 1の 点は とがる
function form(pts, close = true) {
  const n = pts.length, p = new Path2D(), g = (i) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))], tan = (i) => { if (g(i)[2]) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i), b = g(i + 1), t = tan(i), u = tan(i + 1); p.bezierCurveTo(a[0] + t[0], a[1] + t[1], b[0] - u[0], b[1] - u[1], b[0], b[1]); }
  if (close) p.closePath(); return p;
}
// 毛なみ・とげの ある りんかく: 形の まわりに、下むきの とがった 先を 出す（len 長さ・step 間・lean 下へ ながれる わりあい）
function rough(pts, len, step = 22, lean = 0.7, only = null) {
  const n = pts.length, g = (i) => pts[(i + n) % n], tan = (i) => (g(i)[2] ? [0, 0] : [(g(i + 1)[0] - g(i - 1)[0]) / 2, (g(i + 1)[1] - g(i - 1)[1]) / 2]), L = [];
  for (let i = 0; i < n; i++) { const a = g(i), b = g(i + 1), t = tan(i), u = tan(i + 1), m = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)); for (let j = 0; j < m; j++) { const q = j / m, q2 = q * q, q3 = q2 * q, h = [2 * q3 - 3 * q2 + 1, q3 - 2 * q2 + q, -2 * q3 + 3 * q2, q3 - q2]; L.push([0, 1].map((k) => h[0] * a[k] + h[1] * t[k] + h[2] * b[k] + h[3] * u[k])); } }
  const N = L.length, area = L.reduce((q, a, i) => { const b = L[(i + 1) % N]; return q + a[0] * b[1] - b[0] * a[1]; }, 0), sg = area > 0 ? 1 : -1, p = new Path2D(), k = Math.max(2, Math.round(step / 5)); p.moveTo(L[0][0], L[0][1]);
  for (let i = 0; i < N; i += k) { const a = L[i], b = L[Math.min(N, i + k) % N], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ln = !only || only(mx, my) ? len * (0.65 + 0.6 * rnd(i + n)) : 0, nx = (dy / d) * sg, ny = (-dx / d) * sg; if (!ln) { for (let j = i + 1; j <= Math.min(N, i + k); j++) p.lineTo(L[j % N][0], L[j % N][1]); continue; } const dn = dy > 0 ? 1 : -1, f = lean * ln * dn, tx = mx + nx * ln + (dx / d) * f, ty = my + ny * ln + (dy / d) * f; p.quadraticCurveTo(mx + nx * ln * 0.55, my + ny * ln * 0.55, tx, ty); p.quadraticCurveTo(mx + nx * ln * 0.1, my + ny * ln * 0.1, b[0], b[1]); }
  p.closePath(); return p;
}
const lin = (x, y0, y1, ...c) => { const g = x.createLinearGradient(0, y0, 0, y1); c.forEach((q, i) => g.addColorStop(i / (c.length - 1), q)); return g; };
// 1つの かたまり: ぬり → 右下の かげ → 左上の ふちの 光 → 線
function mass(x, path, base, { dark = 'rgba(6,4,18,.42)', rim = '', lw = 5, sh = 30, rw = 5 } = {}, inner = null) {
  x.lineJoin = 'round'; x.fillStyle = base; x.fill(path); x.save(); x.clip(path); if (inner) inner();
  if (sh) { x.save(); x.translate(-sh * 0.3, -sh * 0.34); x.strokeStyle = dark; x.lineWidth = sh; x.stroke(path); x.restore(); } if (rim) { x.save(); x.translate(3.5, 4.5); x.strokeStyle = rim; x.lineWidth = rw; x.stroke(path); x.restore(); }
  x.restore(); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.stroke(path); }
}
const glow = (x, X, Y, r, c, a = 1) => { x.save(); x.globalCompositeOperation = 'lighter'; const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(X - r, Y - r, r * 2, r * 2); x.restore(); };
// 光る ひび: 太い 色 → 細い 白
function crack(x, pts, c, hot, w = 7) { const p = new Path2D(); pts.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); x.save(); x.lineCap = x.lineJoin = 'round'; x.strokeStyle = 'rgba(8,4,14,.8)'; x.lineWidth = w * 1.9; x.stroke(p); x.shadowColor = c; x.shadowBlur = 16; x.strokeStyle = c; x.lineWidth = w; x.stroke(p); x.shadowBlur = 0; x.strokeStyle = hot; x.lineWidth = w * 0.36; x.stroke(p); x.restore(); }
// 角・とげ: ねもと（a, b … 太さ）から 先へ。曲がり k
function horn(x, X, Y, tx, ty, w, k, c, o = {}) { const dx = tx - X, dy = ty - Y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = X + dx * 0.5 + nx * k, my = Y + dy * 0.5 + ny * k, p = new Path2D(); p.moveTo(X + nx * w, Y + ny * w); p.quadraticCurveTo(mx + nx * w * 0.55, my + ny * w * 0.55, tx, ty); p.quadraticCurveTo(mx - nx * w * 0.6, my - ny * w * 0.6, X - nx * w, Y - ny * w); p.closePath(); const g = x.createLinearGradient(X, Y, tx, ty); c.forEach((q, i) => g.addColorStop(i / (c.length - 1), q)); mass(x, p, g, { sh: w * 0.9, lw: 4, rim: o.rim ?? 'rgba(255,255,255,.4)', rw: 3 }); }
const eye = (x, X, Y, r, a, c, hot) => { x.save(); x.translate(X, Y); x.rotate(a); glow(x, 0, 0, r * 4.2, c, 0.95); x.fillStyle = INK; x.beginPath(); x.ellipse(0, 0, r * 1.75, r * 1.05, 0, 0, TAU); x.fill(); x.fillStyle = c; x.beginPath(); x.moveTo(-r * 1.5, 0); x.quadraticCurveTo(0, -r * 1.05, r * 1.5, 0); x.quadraticCurveTo(0, r * 0.95, -r * 1.5, 0); x.fill(); x.fillStyle = hot; x.beginPath(); x.ellipse(0, 0, r * 0.8, r * 0.5, 0, 0, TAU); x.fill(); x.fillStyle = INK; x.beginPath(); x.ellipse(0, 0, r * 0.17, r * 0.62, 0, 0, TAU); x.fill(); x.restore(); };
// きず: ななめの 3本
const scar = (x, X, Y, L, a, c = '#e7a9a0') => { x.save(); x.translate(X, Y); x.rotate(a); x.lineCap = 'round'; for (let i = -1; i < 2; i++) { x.strokeStyle = INK; x.lineWidth = 8; x.beginPath(); x.moveTo(i * 15, -L * (i ? 0.38 : 0.5)); x.lineTo(i * 15 + 5, L * (i ? 0.38 : 0.5)); x.stroke(); x.strokeStyle = c; x.lineWidth = 3; x.stroke(); } x.restore(); };
// ほのお・もや: 下から 上へ ゆれる 舌
function flame(x, X, Y, w, h, u, c, n = 5) { x.save(); x.globalCompositeOperation = 'lighter'; for (let q = 0; q < c.length; q++) { const k = 1 - q * 0.26, p = new Path2D(); p.moveTo(X - w * k, Y); for (let i = 0; i < n; i++) { const a = X - w * k + ((i + 0.5) * 2 * w * k) / n, b = X - w * k + ((i + 1) * 2 * w * k) / n, t = h * k * (0.55 + 0.45 * sin(u * TAU + i * 2.1) ** 2) * (1 - Math.abs((i + 0.5) / n - 0.5) * 0.9); p.quadraticCurveTo(a - w * 0.16, Y - t * 0.4, a + sin(u * TAU + i) * w * 0.14, Y - t); p.quadraticCurveTo(a + w * 0.1, Y - t * 0.35, b, Y - h * 0.06); } p.lineTo(X + w * k, Y); p.closePath(); x.fillStyle = c[q]; x.globalAlpha = 0.72; x.fill(p); } x.restore(); }

// ───── つばさ（右。左は 裏がえし）─────
//   s 肩・e ひじ・w 手首・tips 指の 先・b 体への つけね。まくは ぼろぼろの ふち
function wing(x, { s, e, w, tips, b }, col, o = {}) {
  const p = new Path2D(); p.moveTo(s[0], s[1]); p.quadraticCurveTo(e[0], e[1], w[0], w[1]); p.quadraticCurveTo((w[0] + tips[0][0]) / 2 + 14, (w[1] + tips[0][1]) / 2 - 12, tips[0][0], tips[0][1]);
  const all = [...tips.slice(1), b]; let from = tips[0];
  all.forEach((t, i) => { const k = 0.34, mx = (from[0] + t[0]) / 2 + (w[0] - (from[0] + t[0]) / 2) * k, my = (from[1] + t[1]) / 2 + (w[1] - (from[1] + t[1]) / 2) * k, q = [mx + 7, my + 17]; p.quadraticCurveTo((from[0] + mx) / 2, (from[1] + my) / 2 - 7, q[0], q[1]); p.lineTo(mx - 3, my - 5 - 9 * rnd(i + 3)); p.quadraticCurveTo((t[0] + mx) / 2, (t[1] + my) / 2 - 7, t[0], t[1]); from = t; }); p.closePath();
  const g = x.createRadialGradient(w[0], w[1], 8, w[0], w[1], 250); col.forEach((c, i) => g.addColorStop(i / (col.length - 1), c));
  mass(x, p, g, { sh: 22, rim: o.rim || '', lw: 5 }, () => { // まくの すじと 光
    x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 3; for (const t of tips) for (const d of [-20, 22]) { x.beginPath(); x.moveTo(w[0], w[1]); x.quadraticCurveTo((w[0] + t[0]) / 2 + d, (w[1] + t[1]) / 2 + 10, t[0] + d * 1.5, t[1]); x.stroke(); } if (o.vein) for (const t of tips) crack(x, [[w[0], w[1]], [(w[0] * 2 + t[0]) / 3 + 5, (w[1] * 2 + t[1]) / 3 - 4], [(w[0] + t[0] * 2) / 3 - 5, (w[1] + t[1] * 2) / 3 + 4]], o.vein, '#fff', 2.6);
  });
  for (const t of tips) { const q = new Path2D(); q.moveTo(w[0], w[1]); q.quadraticCurveTo((w[0] + t[0]) / 2 + 9, (w[1] + t[1]) / 2 - 9, t[0], t[1]); x.lineCap = 'round'; x.strokeStyle = INK; x.lineWidth = 12; x.stroke(q); x.strokeStyle = o.bone || '#5b4a4a'; x.lineWidth = 6; x.stroke(q); }
  const arm = new Path2D(); arm.moveTo(s[0], s[1]); arm.quadraticCurveTo(e[0], e[1], w[0], w[1]); x.strokeStyle = INK; x.lineWidth = 27; x.stroke(arm); x.strokeStyle = o.arm || '#4a3a3e'; x.lineWidth = 18; x.stroke(arm); x.strokeStyle = o.rim || 'rgba(255,255,255,.3)'; x.lineWidth = 4; x.save(); x.translate(-3, -5); x.stroke(arm); x.restore();
  horn(x, w[0], w[1], w[0] + 9, w[1] - 46, 9, 9, ['#8a7f78', '#efe6d2']); for (const t of tips) horn(x, t[0], t[1], t[0] + (t[0] - w[0]) * 0.1, t[1] + (t[1] - w[1]) * 0.1 + 6, 5, 2, ['#8a7f78', '#efe6d2']);
}
const both = (x, f) => { f(1); x.save(); x.translate(W, 0); x.scale(-1, 1); f(-1); x.restore(); };
// 後ろ足（右）: もも → すね → 足。up … けり上げ 0〜1
function leg(x, X, Y, up, c, o = {}) {
  const k = o.k || 1, fy = H - FOOT - up * 44, fx = X + 22 * k + up * 8;
  mass(x, form([[X - 30 * k, Y + 52 * k], [X + 34 * k, Y + 46 * k], [fx + 20 * k, fy - 44 * k], [fx + 25 * k, fy - 12], [fx - 25 * k, fy - 12], [fx - 21 * k, fy - 48 * k]]), lin(x, Y, fy, ...c), { sh: 20, rim: o.rim });
  mass(x, form([[fx - 34 * k, fy - 6], [fx - 27 * k, fy - 28 * k], [fx, fy - 35 * k], [fx + 28 * k, fy - 28 * k], [fx + 36 * k, fy - 5], [fx, fy + 3]]), lin(x, fy - 34, fy, c[0], c[c.length - 1]), { sh: 14, rim: o.rim });
  for (const d of [-26, -9, 9, 26]) horn(x, fx + d * k, fy - 8, fx + d * 1.18 * k, fy + 13, 6.5 * k, 2, [o.claw || '#c9bda6', '#fff8e6']);
  const M = [[X - 40 * k, Y + 14 * k], [X - 26 * k, Y - 40 * k], [X + 14 * k, Y - 66 * k], [X + 50 * k, Y - 44 * k], [X + 66 * k, Y - 4 * k], [X + 60 * k, Y + 34 * k], [X + 42 * k, Y + 74 * k], [X + 14 * k, Y + 92 * k], [X - 20 * k, Y + 74 * k]];
  mass(x, rough(M, (o.fur || 9) * k, o.step || 24, 0.8, (a, c) => a > X + 20 * k || c > Y + 60 * k), lin(x, Y - 66, Y + 92, ...c), { sh: 34, rim: o.rim, rw: 5 }, () => { if (o.mark) o.mark(X, Y); x.lineCap = 'round'; for (const [q, c0, w, a0] of [[-6, 0, 13, 0.34], [18, 20, 9, 0.28]]) { x.strokeStyle = `rgba(4,2,12,${a0})`; x.lineWidth = w; x.beginPath(); x.moveTo(X + (q + 26) * k, Y + (c0 - 58) * k); x.quadraticCurveTo(X + (q - 16) * k, Y + c0 * k, X + (q + 14) * k, Y + (c0 + 62) * k); x.stroke(); } });
  for (const q of o.plate || []) { const [a, c0, w, h] = q; horn(x, X + a * k, Y + c0 * k, X + (a + w) * k, Y + (c0 + h) * k, 12 * k, -7, o.bone || ['#3a2c2c', '#8a7f78', '#efe6d2']); }
}
// しっぽ: 点を 通る 太い ひも（手前へ のびる ほど 太い のでは なく、根もとが 太い）
function tail(x, pts, w0, w1, c, o = {}) { const L = [], R = [], n = 22, at = (u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, g = (j) => pts[Math.max(0, Math.min(pts.length - 1, j))], q = (k) => { const [a, b, d, e] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }; return [q(0), q(1)]; }; for (let i = 0; i <= n; i++) { const u = i / n, a = at(u), b = at(Math.min(1, u + 0.02)), z = at(Math.max(0, u - 0.02)), d = Math.hypot(b[0] - z[0], b[1] - z[1]) || 1, w = w0 + (w1 - w0) * u; L.push([a[0] - ((b[1] - z[1]) / d) * w, a[1] + ((b[0] - z[0]) / d) * w]); R.unshift([a[0] + ((b[1] - z[1]) / d) * w, a[1] - ((b[0] - z[0]) / d) * w]); }
  mass(x, form([...L, ...R]), c, { sh: w0 * 0.7, rim: o.rim }); if (o.spike) for (let i = 1; i < o.spike; i++) { const u = i / o.spike, a = at(u), w = w0 + (w1 - w0) * u; horn(x, a[0], a[1], a[0] + w * 0.2, a[1] - w * 1.6 - 8, w * 0.42, 5, o.bone); } return at(1); }

// ───── 1. 疾風の大虎（毛を さか立てた 大きな 虎・岩の よろい・骨の とげ）─────
function tiger(x, p) {
  const b = sin(p.u * TAU) * 10, C = ['#d9752a', '#98401a', '#3d1712'], A = p.angry ? '#ff4a2e' : '#7dffb0', HOT = p.angry ? '#ffe0b0' : '#eafff2', rim = 'rgba(255,206,120,.8)', cx = W / 2, up = (o) => Math.max(0, sin((p.u + o) * TAU)), bone = ['#4f423c', '#b3a690', '#fff6e0'];
  // しま: 外から 内へ 細く なる 黒い くさび
  const stripe = (l) => { x.fillStyle = '#12080d'; for (const [a, c, dx, dy, w] of l) { x.beginPath(); x.moveTo(a, c - w); x.quadraticCurveTo(a + dx * 0.5, c + dy * 0.2 - w * 0.5, a + dx, c + dy); x.quadraticCurveTo(a + dx * 0.45, c + dy * 0.6 + w * 0.7, a, c + w); x.fill(); } };
  both(x, (s) => { const q = up(s > 0 ? 0.55 : 0.05); mass(x, rough([[cx + 62, 190 + b], [cx + 130, 192 + b], [cx + 150, 300 - q * 30], [cx + 142, 376 - q * 44], [cx + 88, 376 - q * 44], [cx + 78, 300]], 10, 24, 0.8, (a) => a > cx + 120), lin(x, 190, 380, '#8f3f18', '#2c120f'), { sh: 20, rim }, () => { for (const Y of [236, 270, 304]) stripe([[cx + 156, Y - q * 24, -70, 10, 8]]); }); for (const d of [-18, 2, 22]) horn(x, cx + 114 + d, 364 - q * 44, cx + 117 + d * 1.2, 392 - q * 44, 8, 2, ['#c9bda6', '#fff8e6']); });
  const hy = 118 + b * 1.4;
  if (!p.turn) { // 頭（後ろ から）: さか立つ たてがみ・耳・横に もれる 目の 光
    both(x, () => { horn(x, cx + 30, hy - 40, cx + 104, hy - 108, 17, -30, bone); mass(x, rough([[cx + 44, hy - 26], [cx + 74, hy - 74, 1], [cx + 100, hy - 6]], 8, 18, 0.5), lin(x, hy - 80, hy, '#b45520', '#34140f'), { sh: 12, rim }); mass(x, form([[cx + 58, hy - 28], [cx + 74, hy - 56, 1], [cx + 86, hy - 18]]), '#1c0b10', { sh: 0, lw: 0 }); });
    mass(x, rough([[cx, hy - 62], [cx + 50, hy - 50], [cx + 86, hy - 8], [cx + 100, hy + 40], [cx + 62, hy + 80], [cx, hy + 92], [cx - 62, hy + 80], [cx - 100, hy + 40], [cx - 86, hy - 8], [cx - 50, hy - 50]], 23, 25, 1), lin(x, hy - 62, hy + 92, ...C), { rim }, () => { x.fillStyle = '#12080d'; for (const a of [-1, 0, 1]) { x.beginPath(); x.moveTo(cx + a * 26 - 8, hy - 62); x.quadraticCurveTo(cx + a * 20, hy - 20, cx + a * 12, hy + 14); x.quadraticCurveTo(cx + a * 32, hy - 20, cx + a * 26 + 10, hy - 62); x.fill(); } both(x, () => stripe([[cx + 104, hy - 2, -60, 18, 9], [cx + 112, hy + 34, -72, 10, 10], [cx + 92, hy + 70, -56, -8, 9]])); });
  }
  mass(x, rough([[cx, 156 + b], [cx + 78, 150 + b], [cx + 146, 190 + b], [cx + 138, 256 + b], [cx + 74, 316], [cx - 74, 316], [cx - 138, 256 + b], [cx - 146, 190 + b], [cx - 78, 150 + b]], 15, 25, 0.9), lin(x, 150, 320, ...C), { rim }, () => both(x, () => stripe([[cx + 160, 184 + b, -88, 14, 11], [cx + 160, 216 + b, -98, 12, 12], [cx + 146, 250 + b, -84, 6, 11]])));
  both(x, (s) => leg(x, cx + 84, 298 + b * 0.5, up(s > 0 ? 0 : 0.5), C, { k: 1.14, rim, fur: 15, step: 21, mark: (X, Y) => stripe([[X + 88, Y - 44, -92, 10, 12], [X + 90, Y - 10, -108, 12, 13], [X + 86, Y + 26, -98, 8, 12], [X + 70, Y + 60, -78, 0, 11]]) }));
  // 岩の よろい（3まい）・背骨の とげ・光る ひび
  for (const [Y, w, h] of [[262, 40, 58], [212, 60, 62], [160, 74, 64]]) mass(x, form([[cx - w * 0.7, Y + b, 1], [cx, Y - 12 + b, 1], [cx + w * 0.7, Y + b, 1], [cx + w, Y + h * 0.42 + b, 1], [cx + w * 0.5, Y + h * 0.86 + b, 1], [cx, Y + h + b, 1], [cx - w * 0.5, Y + h * 0.86 + b, 1], [cx - w, Y + h * 0.42 + b, 1]]), lin(x, Y, Y + h, '#a0988a', '#57504a', '#25201f'), { rim: 'rgba(250,240,214,.7)', sh: 22 });
  if (!p.turn) both(x, () => { glow(x, cx + 92, hy - 2, 54, A, 1); x.fillStyle = HOT; x.beginPath(); x.moveTo(cx + 70, hy + 2); x.quadraticCurveTo(cx + 104, hy - 16, cx + 146, hy - 42); x.quadraticCurveTo(cx + 110, hy + 2, cx + 76, hy + 14); x.fill(); });
  crack(x, [[cx + 10, 158 + b], [cx - 14, 186 + b], [cx + 12, 212 + b], [cx - 10, 246 + b], [cx + 8, 272 + b], [cx - 2, 308 + b]], A, HOT, 7); crack(x, [[cx - 14, 186 + b], [cx - 52, 178 + b]], A, HOT, 4); crack(x, [[cx + 12, 212 + b], [cx + 46, 226 + b]], A, HOT, 4);
  both(x, () => { for (const [X, Y, d, h, w] of [[66, 168, 76, 84, 17], [92, 206, 86, 46, 15], [58, 238, 62, 30, 12]]) horn(x, cx + X, Y + b, cx + X + d, Y - h + b, w, -16, bone); }); scar(x, cx - 104, 330, 62, 0.6);
  const sw = sin(p.u * TAU + 1) * 34, e = tail(x, [[cx, 318 + b], [cx + 26 + sw * 0.2, 392], [cx + 112 + sw * 0.7, 396], [cx + 168 + sw, 320], [cx + 158 + sw * 1.3, 236]], 19, 11, lin(x, 230, 400, '#3d1712', '#b4541c'), { rim, spike: 6, bone });
  x.save(); x.translate(e[0], e[1]); x.rotate(-0.1 + sw * 0.006); for (const [a, c, w] of [[-38, -48, 13], [40, -54, 13], [0, -92, 16]]) horn(x, 0, 4, a, c, w, a * 0.3, bone); glow(x, 0, -14, 44, A, 0.8); x.restore();
  if (p.turn) { // ふり向く: 肩ごしの 顔。鼻に しわ・むき出しの きば
    const X = cx + 20, Y = 112 + b, m = (l) => l.map(([a, c, q]) => [X + a, Y + c, q]), two = (l) => [...l, ...l.slice().reverse().filter(([a]) => a).map(([a, c, q]) => [-a, c, q])];
    for (const a of [-1, 1]) { horn(x, X + a * 34, Y - 44, X + a * 104, Y - 106, 17, -a * 30, bone); mass(x, rough(m([[a * 44, -34], [a * 82, -74, 1], [a * 98, -6]]), 8, 18, 0.5), lin(x, Y - 80, Y, '#b45520', '#34140f'), { sh: 10, rim }); }
    mass(x, rough(m(two([[0, -62], [48, -52], [84, -12], [106, 38], [84, 78], [44, 104], [0, 112]])), 24, 24, 1), lin(x, Y - 62, Y + 112, ...C), { rim }, () => { for (const a of [-1, 1]) stripe([[X + a * 116, Y + 2, -a * 52, 8, 9], [X + a * 122, Y + 34, -a * 62, -2, 10], [X + a * 108, Y + 68, -a * 52, -12, 9]]); x.fillStyle = '#12080d'; for (const a of [-1, 0, 1]) { x.beginPath(); x.moveTo(X + a * 26 - 8, Y - 64); x.quadraticCurveTo(X + a * 18, Y - 40, X + a * 10, Y - 14); x.quadraticCurveTo(X + a * 30, Y - 40, X + a * 26 + 10, Y - 64); x.fill(); } });
    mass(x, form(m(two([[0, 118], [34, 108], [48, 66], [36, 44, 1]]))), lin(x, Y + 44, Y + 118, '#c9a98a', '#5e3a2c'), { sh: 12, lw: 4 }); mass(x, form(m(two([[0, 104], [26, 96], [38, 62], [26, 42, 1]]))), '#23040d', { sh: 0, lw: 4 }); glow(x, X, Y + 74, 60, A, 1); glow(x, X, Y + 74, 28, HOT, 0.8); for (const a of [-20, 20]) horn(x, X + a, Y + 98, X + a * 0.9, Y + 66, 7, 0, ['#d8ccb2', '#fff']);
    mass(x, form(m(two([[0, 14], [24, 18], [50, 40], [42, 58], [14, 54], [0, 60]]))), lin(x, Y + 14, Y + 60, '#f4e2c8', '#a5836a'), { sh: 12, lw: 4 }, () => { x.strokeStyle = 'rgba(40,14,16,.7)'; x.lineWidth = 3; for (const a of [-1, 1]) for (const d of [0, 9]) { x.beginPath(); x.moveTo(X + a * 10, Y + 18 + d); x.lineTo(X + a * 32, Y + 26 + d); x.stroke(); } }); mass(x, form(m(two([[0, 34], [6, 24], [17, 18, 1]]))), '#1d0b12', { sh: 0, lw: 3 }); for (const a of [-1, 1]) { horn(x, X + a * 27, Y + 50, X + a * 25, Y + 92, 8.5, 0, ['#d8ccb2', '#fff']); horn(x, X + a * 12, Y + 53, X + a * 12, Y + 68, 5, 0, ['#d8ccb2', '#fff']); }
    for (const a of [-1, 1]) { eye(x, X + a * 38, Y + 2, 12, -a * 0.46, A, HOT); mass(x, form(m([[a * 10, 6, 1], [a * 16, -14], [a * 46, -30], [a * 72, -28, 1], [a * 60, -14], [a * 38, -8]])), '#2a0f10', { sh: 0, lw: 3, rim }); } scar(x, X + 42, Y, 60, 0.25);
  }
}

// ───── 2. 砂漠の火竜（溶けた 岩の うろこ・ぼろぼろの つばさ・燃える 背びれ）─────
function flameD(x, p) {
  const b = sin(p.u * TAU) * 10, f = sin(p.u * TAU), cx = W / 2, C = ['#8e2c1c', '#4e1512', '#1d0a10'], G = p.angry ? '#ffd23a' : '#ff7a1e', HOT = '#fff0b8', rim = 'rgba(255,150,70,.9)', up = (o) => Math.max(0, sin((p.u + o) * TAU));
  both(x, () => wing(x, { s: [cx + 40, 206 + b], e: [cx + 96, 96 + f * 16], w: [cx + 142, 88 + f * 26], tips: [[cx + 270, 60 + f * 52], [cx + 262, 168 + f * 42], [cx + 206, 246 + f * 26]], b: [cx + 60, 280 + b] }, ['#ff8a2e', '#b3301c', '#4a1118'], { rim, bone: '#3c1a1c', arm: '#5e1c18' }));
  // 首と 頭
  const hx = cx + (p.turn ? 0 : sin(p.u * TAU) * 6), hy = 92 + b * 1.2; mass(x, form([[cx - 42, 220 + b], [cx - 36, 150 + b], [hx - 30, hy + 10], [hx + 30, hy + 10], [cx + 36, 150 + b], [cx + 42, 220 + b]]), lin(x, hy, 220, ...C), { rim });
  if (!p.turn) { both(x, (s) => { const X = s > 0 ? hx : W - hx; for (const [a, c, d, e, w, k] of [[24, -26, 74, -96, 15, -30], [38, -8, 100, -42, 12, -20], [42, 14, 92, 14, 9, -10]]) horn(x, X + a, hy + c, X + d, hy + e, w, k, ['#2a1618', '#7a5a48', '#ffe2a8']); glow(x, X + 46, hy + 8, 40, G, 1); x.fillStyle = HOT; x.beginPath(); x.moveTo(X + 34, hy + 8); x.quadraticCurveTo(X + 58, hy - 2, X + 84, hy - 20); x.quadraticCurveTo(X + 60, hy + 10, X + 38, hy + 16); x.fill(); });
    nape(x, hx, hy, 1, C, rim, ['#2a1014', '#8e2c1c', '#ffb04a']); for (const a of [-1, 1]) crack(x, [[hx + a * 18, hy - 34], [hx + a * 28, hy - 8], [hx + a * 20, hy + 20]], G, HOT, 4.5); }
  // どう: 溶岩の 板
  mass(x, form([[cx, 182 + b], [cx + 72, 196 + b], [cx + 100, 262 + b], [cx + 82, 346], [cx, 376], [cx - 82, 346], [cx - 100, 262 + b], [cx - 72, 196 + b]]), lin(x, 180, 380, ...C), { rim }, () => { for (let r = 0; r < 5; r++) for (const s of [-1, 1]) { const Y = 206 + r * 34 + b; crack(x, [[cx + s * 10, Y + 16], [cx + s * 44, Y + 2], [cx + s * 72, Y + 12], [cx + s * 108, Y - 6]], r % 2 ? G : '#ff4a1a', HOT, 5); } glow(x, cx, 280 + b, 130, 'rgba(255,90,20,.55)', 0.8); });
  both(x, (s) => leg(x, cx + 86, 310 + b * 0.4, up(s > 0 ? 0 : 0.5), C, { k: 1.05, rim, claw: '#e0b070', plate: [[50, -34, 34, -34], [64, 2, 36, -14]], bone: ['#2a1014', '#8e2c1c', '#ffb04a'], mark: (X, Y) => { crack(x, [[X + 58, Y - 30], [X + 18, Y - 14], [X + 30, Y + 18], [X - 4, Y + 44]], G, HOT, 5); } }));
  for (let i = 0; i < 5; i++) { const Y = 196 + i * 33 + b, h = 50 - i * 4; horn(x, cx, Y + 14, cx, Y - h + 8, 17 - i, 0, ['#2a1014', '#8e2c1c', '#ffb04a'], { rim: 'rgba(255,220,140,.7)' }); } flame(x, cx, 210 + b, 34, 118, p.u, ['rgba(255,70,10,.7)', 'rgba(255,150,30,.8)', 'rgba(255,236,150,.9)']); scar(x, cx + 58, 246 + b, 56, -0.7, '#ffbf8a');
  const sw = sin(p.u * TAU + 0.8) * 40, e = tail(x, [[cx, 344], [cx - 20 - sw * 0.3, 410], [cx - 104 - sw, 440], [cx - 190 - sw * 0.8, 392], [cx - 214 - sw * 0.5, 322]], 36, 9, lin(x, 330, 460, '#4e1512', '#8e2c1c'), { rim, spike: 6, bone: ['#2a1014', '#ffb04a'] }); flame(x, e[0], e[1] + 18, 32, 92, p.u + 0.3, ['rgba(255,70,10,.8)', 'rgba(255,160,40,.85)', 'rgba(255,240,170,.95)'], 4);
  if (p.turn) { const X = cx + 20, Y = 96 + b; for (const a of [-1, 1]) for (const [q, c, d, h, w, k] of [[26, -34, 92, -100, 16, 28], [46, -14, 124, -46, 13, 18], [50, 12, 112, 26, 10, 8]]) horn(x, X + a * q, Y + c, X + a * d, Y + h, w, -a * k, ['#2a1618', '#7a5a48', '#ffe2a8']);
    dface(x, X, Y, 1.06, ['#c2452a', '#6a1c16', '#260c12'], G, HOT, rim); crack(x, [[X - 4, Y - 46], [X + 5, Y - 22], [X - 2, Y + 4]], G, HOT, 5); }
}
// ひらいた 口と きば（正面）。中が 光る
function jaws(x, X, Y, w, h, c, hot) { mass(x, form([[X - w, Y - h * 0.5], [X, Y - h * 0.72], [X + w, Y - h * 0.5], [X + w * 0.78, Y + h * 0.8], [X, Y + h * 1.05], [X - w * 0.78, Y + h * 0.8]]), '#1c0410', { sh: 0, lw: 5 }); glow(x, X, Y + h * 0.2, w * 2.3, c, 1); glow(x, X, Y + h * 0.2, w, hot, 0.9); for (let i = -2; i <= 2; i++) { horn(x, X + (i * w) / 2.5, Y - h * 0.55, X + (i * w) / 2.6, Y + h * (i % 2 ? 0.02 : 0.28), 5.5, 0, ['#cfc3aa', '#fffdf4']); if (i % 2) horn(x, X + (i * w) / 2.6, Y + h * 0.92, X + (i * w) / 2.7, Y + h * 0.3, 5.5, 0, ['#cfc3aa', '#fffdf4']); } }

// 竜の 頭（後ろ から）: 横へ とがった ほお・うろこの 板・首すじの とげ
function nape(x, X, Y, k, c, rim, bone) {
  const q = [[0, -54, 1], [26, -44], [50, -24, 1], [66, 10, 1], [42, 18], [52, 44, 1], [22, 52], [0, 62]], l = [...q, ...q.slice().reverse().filter(([a]) => a).map(([a, b, s]) => [-a, b, s])].map(([a, b, s]) => [X + a * k, Y + b * k, s]);
  mass(x, form(l), lin(x, Y - 54 * k, Y + 62 * k, ...c), { rim }, () => { x.lineWidth = 3.5; x.strokeStyle = 'rgba(4,2,12,.6)'; for (const d of [-30, -4, 22]) { x.beginPath(); x.moveTo(X - 60 * k, Y + (d - 14) * k); x.quadraticCurveTo(X - 24 * k, Y + (d + 16) * k, X, Y + d * k); x.quadraticCurveTo(X + 24 * k, Y + (d + 16) * k, X + 60 * k, Y + (d - 14) * k); x.stroke(); } });
  for (const [b, h, w] of [[52, 46, 12], [24, 50, 12], [-6, 54, 11], [-34, 46, 9]]) horn(x, X, Y + b * k, X, Y + (b - h) * k, w * k, 0, bone, { rim: 'rgba(255,240,210,.5)' });
}
// 竜の 顔（ふり向いた 時）: 太い まゆ・細い 目・長い 鼻・大きく ひらいた あご。k 大きさ・c 色 [明るい, 中, 暗い]
function dface(x, X, Y, k, c, G, HOT, rim, tooth = ['#cfc3aa', '#fffdf4']) {
  const q = (l) => l.map(([a, b, s]) => [X + a * k, Y + b * k, s]), mir = (l) => [...l, ...l.slice().reverse().filter(([a]) => a).map(([a, b, s]) => [-a, b, s])];
  mass(x, form(q(mir([[0, 128], [26, 118, 1], [42, 78], [52, 40, 1]]))), lin(x, Y + 40 * k, Y + 130 * k, c[1], c[2]), { rim, sh: 16 }); // 下あご
  mass(x, form(q(mir([[0, 112], [24, 102], [36, 62], [30, 34, 1]]))), '#1c0410', { sh: 0, lw: 4 }); glow(x, X, Y + 74 * k, 66 * k, G, 1); glow(x, X, Y + 74 * k, 34 * k, HOT, 1); for (const [a, h] of [[-25, 28], [-12, 17], [12, 17], [25, 28]]) horn(x, X + a * k, Y + 106 * k - Math.abs(a) * 0.35 * k, X + a * 0.94 * k, Y + (106 - h) * k, 5 * k, 0, tooth);
  mass(x, rough(q(mir([[0, -56, 1], [28, -44], [54, -30, 1], [80, 6, 1], [58, 12], [66, 44, 1], [40, 38], [32, 58], [15, 66], [0, 64]])), 5 * k, 26, 0.6), lin(x, Y - 56 * k, Y + 66 * k, ...c), { rim, sh: 22 }, () => { x.fillStyle = 'rgba(4,2,10,.5)'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * 12 * k, Y + 10 * k); x.quadraticCurveTo(X + s * 34 * k, Y + 34 * k, X + s * 64 * k, Y + 2 * k); x.lineTo(X + s * 58 * k, Y - 14 * k); x.lineTo(X + s * 10 * k, Y - 2 * k); x.fill(); x.lineWidth = 3 * k; x.strokeStyle = 'rgba(4,2,10,.6)'; x.beginPath(); x.moveTo(X + s * 9 * k, Y + 16 * k); x.quadraticCurveTo(X + s * 20 * k, Y + 34 * k, X + s * 16 * k, Y + 48 * k); x.stroke(); } });
  for (const [a, h] of [[-27, 40], [-14, 22], [0, 16], [14, 22], [27, 40]]) horn(x, X + a * k, Y + (60 - Math.abs(a) * 0.3) * k, X + a * 0.96 * k, Y + (60 + h) * k, 6 * k, 0, tooth);
  for (const s of [-1, 1]) { eye(x, X + s * 34 * k, Y + 9 * k, 11.5 * k, -s * 0.5, G, HOT); mass(x, form(q([[s * 6, 6, 1], [s * 12, -16], [s * 48, -40], [s * 84, -40, 1], [s * 66, -14], [s * 38, 0]])), lin(x, Y - 40 * k, Y + 8 * k, c[0], c[2]), { rim, sh: 10 }); glow(x, X + s * 9 * k, Y + 50 * k, 12 * k, G, 0.9); x.fillStyle = '#12050e'; x.beginPath(); x.ellipse(X + s * 9 * k, Y + 50 * k, 5 * k, 3 * k, s * 0.6, 0, TAU); x.fill(); }
}

// ───── 3. 吹雪の氷竜（低く 重い 体・氷の けっしょうの 山・まがった 大角）─────
function frost(x, p) {
  const b = sin(p.u * TAU) * 7, cx = W / 2, C = ['#5f86ad', '#2c4a76', '#111d3e'], G = p.angry ? '#ff6a8a' : '#5fe6ff', HOT = '#f2feff', rim = 'rgba(200,244,255,.95)', up = (o) => Math.max(0, sin((p.u + o) * TAU)), ice = ['#1f4c86', '#5fb8e6', '#e8fbff'];
  const cry = (X, Y, tx, ty, w) => { const dx = tx - X, dy = ty - Y, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, q = (a, c) => [X + dx * a + nx * w * c, Y + dy * a + ny * w * c, 1], g = x.createLinearGradient(X, Y, tx, ty); ice.forEach((c, i) => g.addColorStop(i / 2, c)); mass(x, form([q(0, 0.8), q(0.66, 1), [tx, ty, 1], q(0.72, -0.9), q(0, -0.8)]), g, { sh: 0, rim: 'rgba(255,255,255,.85)', lw: 5 }, () => { x.fillStyle = 'rgba(10,30,80,.35)'; x.fill(form([q(0, -0.1), q(0.7, 0.1), [tx, ty, 1], q(0.72, -0.9), q(0, -0.8)])); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.beginPath(); x.moveTo(...q(0.1, 0)); x.lineTo(...q(0.68, 0.1)); x.lineTo(tx, ty); x.stroke(); }); };
  glow(x, cx, 220, 250, 'rgba(90,200,255,.34)', 1);
  both(x, (s) => { const q = up(s > 0 ? 0.55 : 0.05); mass(x, form([[cx + 88, 226 + b], [cx + 168, 224 + b], [cx + 196, 330 - q * 24], [cx + 186, 396 - q * 40], [cx + 128, 396 - q * 40], [cx + 116, 320]]), lin(x, 220, 400, '#345783', '#0f1a38'), { sh: 22, rim }); for (const d of [-20, 0, 20]) horn(x, cx + 156 + d, 384 - q * 40, cx + 160 + d * 1.2, 412 - q * 40, 8, 2, ['#8fc4e0', '#fff']); });
  // 氷の つばさ（刃の おうぎ）
  both(x, () => { for (const [tx, ty, w] of [[258, 236, 17], [272, 172, 20], [244, 104, 22], [186, 52, 24]]) cry(cx + 84, 236 + b, cx + tx, ty + b * 2.2, w); });
  const hy = 142 + b * 1.2; if (!p.turn) { both(x, () => { horn(x, cx + 34, hy - 26, cx + 150, hy - 60, 21, -52, ['#1b2c50', '#6f9cc0', '#f0fbff']); horn(x, cx + 146, hy - 58, cx + 118, hy - 128, 11, 26, ['#8fc0dc', '#ffffff']); glow(x, cx + 58, hy + 6, 44, G, 1); x.fillStyle = HOT; x.beginPath(); x.moveTo(cx + 46, hy + 6); x.quadraticCurveTo(cx + 74, hy - 4, cx + 104, hy - 16); x.quadraticCurveTo(cx + 76, hy + 10, cx + 50, hy + 16); x.fill(); });
    mass(x, form([[cx, hy - 52], [cx + 42, hy - 38], [cx + 62, hy + 6], [cx + 46, hy + 50], [cx, hy + 66], [cx - 46, hy + 50], [cx - 62, hy + 6], [cx - 42, hy - 38]]), lin(x, hy - 50, hy + 66, ...C), { rim }); cry(cx, hy - 26, cx, hy - 92, 15); }
  mass(x, form([[cx, 184 + b], [cx + 108, 192 + b], [cx + 164, 252 + b], [cx + 142, 338], [cx + 66, 384], [cx - 66, 384], [cx - 142, 338], [cx - 164, 252 + b], [cx - 108, 192 + b]]), lin(x, 180, 390, ...C), { rim }, () => { for (let r = 0; r < 5; r++) for (let i = -4; i < 5; i++) { const X = cx + i * 38 + (r % 2) * 19, Y = 210 + r * 36 + b; x.strokeStyle = 'rgba(180,232,255,.28)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X - 19, Y); x.lineTo(X, Y + 22); x.lineTo(X + 19, Y); x.stroke(); } });
  both(x, (s) => leg(x, cx + 112, 316 + b * 0.4, up(s > 0 ? 0 : 0.5), C, { k: 1.16, rim, claw: '#8fd0ee', plate: [[54, -26, 34, -24], [62, 14, 32, -4]], bone: ice, mark: (X, Y) => crack(x, [[X + 66, Y - 24], [X + 22, Y - 6], [X + 36, Y + 26], [X, Y + 52]], G, HOT, 5) }));
  for (const [X, Y, tx, ty, w] of [[-70, 262, -128, 128, 25], [70, 262, 132, 140, 24], [-34, 252, -62, 74, 28], [40, 256, 66, 92, 27], [0, 286, 4, 108, 33], [-52, 318, -92, 218, 22], [52, 320, 98, 226, 21], [0, 344, 0, 224, 26]]) cry(cx + X, Y + b, cx + tx, ty + b, w); glow(x, cx, 280 + b, 90, G, 0.6); scar(x, cx - 122, 300, 56, 0.8, '#d6f4ff');
  const sw = sin(p.u * TAU + 1) * 30, e = tail(x, [[cx, 356], [cx + 26 + sw * 0.3, 420], [cx + 110 + sw, 446], [cx + 196 + sw * 0.8, 420], [cx + 232 + sw * 0.5, 368]], 34, 12, lin(x, 340, 460, '#1c2f58', '#4a719c'), { rim }); for (const [a, c] of [[-46, -46], [8, -78], [52, -36]]) cry(e[0], e[1], e[0] + a, e[1] + c, 13);
  for (let i = 0; i < 12; i++) { const q = (p.u + rnd(i)) % 1; glow(x, cx + (rnd(i + 20) - 0.5) * 460, 440 - q * 90, 26 + q * 34, 'rgba(190,236,255,.5)', 1 - q); }
  if (p.turn) { const X = cx - 14, Y = 140 + b; for (const a of [-1, 1]) { horn(x, X + a * 38, Y - 32, X + a * 156, Y - 58, 22, -a * 52, ['#1b2c50', '#6f9cc0', '#f0fbff']); horn(x, X + a * 152, Y - 56, X + a * 126, Y - 128, 11, a * 26, ['#8fc0dc', '#ffffff']); cry(X + a * 56, Y + 22, X + a * 104, Y + 62, 11); }
    dface(x, X, Y, 1.12, ['#8db8da', '#3c639a', '#15234a'], G, HOT, rim, ['#9fd4ee', '#ffffff']); cry(X, Y - 34, X, Y - 100, 15); }
}

// ───── 4. さまよう幽霊船（船尾が 顔。やぶれた 帆・ゆがんだ 帆柱・たましいの 火）─────
function ghost(x, p) {
  const b = sin(p.u * TAU) * 7, r = sin(p.u * TAU + 0.7) * 0.022, cx = W / 2, G = p.angry ? '#ff4a6a' : p.turn ? '#c88aff' : '#6dffcf', HOT = '#f4fff8', rim = 'rgba(150,255,226,.55)', wood = ['#4a4358', '#2b2538', '#120e1e'];
  glow(x, cx, 230, 260, p.angry ? 'rgba(255,60,90,.3)' : 'rgba(80,220,190,.3)', 1); x.save(); x.translate(cx, H - 40); x.rotate(r); x.translate(-cx, -(H - 40) + b);
  const mast = (X, y0, y1, w, l = 0) => mass(x, form([[X - w, y0, 1], [X - w * 0.6 + l, y1, 1], [X + w * 0.6 + l, y1, 1], [X + w, y0, 1]]), lin(x, y1, y0, '#6a5f78', '#241e30'), { sh: w, rim: 'rgba(200,220,255,.4)', lw: 4 });
  const sail = (X, Y, w, h, sd) => { const n = 9, l = [[X - w * 0.94, Y, 1], [X, Y + 8], [X + w * 0.94, Y, 1], [X + w * 1.06, Y + h * 0.5]]; for (let i = 0; i <= n; i++) { const a = X + w - (i * 2 * w) / n; l.push([a, Y + h * (0.72 + 0.34 * rnd(i + sd)) + sin(p.u * TAU + i) * 5, 1]); if (i < n) l.push([a - w / n, Y + h * (0.5 + 0.16 * rnd(i + sd + 40)), 1]); } l.push([X - w * 1.06, Y + h * 0.5]); mass(x, form(l), lin(x, Y, Y + h, '#a9a6c4', '#6b6690', '#2f2a4a'), { sh: 26, rim: 'rgba(214,255,244,.6)' }, () => { x.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(X + (rnd(i + sd * 3) - 0.5) * w * 1.4, Y + h * (0.2 + 0.4 * rnd(i + sd * 5)), 7 + 9 * rnd(i + sd), 12 + 12 * rnd(i + 9 + sd), 0.5, 0, TAU); x.fill(); } x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(20,14,40,.35)'; x.lineWidth = 3; for (const d of [-0.5, 0, 0.5]) { x.beginPath(); x.moveTo(X + d * w, Y); x.quadraticCurveTo(X + d * w * 1.3, Y + h * 0.5, X + d * w, Y + h); x.stroke(); } }); mass(x, form([[X - w * 1.12, Y - 6, 1], [X + w * 1.12, Y - 10, 1], [X + w * 1.12, Y + 3, 1], [X - w * 1.12, Y + 7, 1]]), '#4a4058', { sh: 6, rim: '', lw: 4 }); };
  mast(cx - 104, 260, 74, 8, -14); mast(cx + 108, 260, 60, 8, 18); sail(cx - 114, 96, 62, 96, 3); sail(cx + 122, 84, 60, 104, 7); mast(cx, 260, 4, 11); sail(cx, 28, 92, 74, 11); sail(cx, 112, 126, 104, 5);
  x.strokeStyle = INK; x.lineWidth = 3; for (const [a, c, d, e] of [[0, 8, -196, 244], [0, 8, 196, 244], [-110, 80, -204, 250], [118, 66, 206, 250]]) { x.beginPath(); x.moveTo(cx + a, c); x.lineTo(cx + d, e); x.stroke(); }
  // 船尾
  mass(x, form([[cx - 186, 226, 1], [cx - 200, 196, 1], [cx - 172, 214, 1], [cx - 90, 236], [cx, 242], [cx + 90, 236], [cx + 172, 214, 1], [cx + 200, 196, 1], [cx + 186, 226, 1], [cx + 172, 300], [cx + 142, 390], [cx + 84, 446], [cx, 462], [cx - 84, 446], [cx - 142, 390], [cx - 172, 300]]), lin(x, 200, 460, ...wood), { rim, sh: 40 }, () => { x.strokeStyle = 'rgba(8,4,18,.7)'; x.lineWidth = 4; for (let i = 0; i < 11; i++) { const Y = 236 + i * 21; x.beginPath(); x.moveTo(cx - 200, Y - 10); x.quadraticCurveTo(cx, Y + 16, cx + 200, Y - 10); x.stroke(); x.strokeStyle = i % 2 ? 'rgba(8,4,18,.7)' : 'rgba(150,140,180,.16)'; } for (let i = 0; i < 16; i++) { const X = cx - 170 + rnd(i) * 340, Y = 250 + rnd(i + 5) * 180; x.fillStyle = 'rgba(6,3,14,.65)'; x.fillRect(X, Y, 18 + 22 * rnd(i + 8), 6); } });
  mass(x, form([[cx - 206, 214, 1], [cx - 196, 190, 1], [cx - 100, 222], [cx, 230], [cx + 100, 222], [cx + 196, 190, 1], [cx + 206, 214, 1], [cx + 100, 248], [cx, 256], [cx - 100, 248]]), lin(x, 190, 256, '#8a7a54', '#463a30'), { rim: 'rgba(255,240,190,.5)', sh: 14 }); both(x, () => { horn(x, cx + 180, 214, cx + 236, 128, 17, -22, ['#4a3f38', '#a89a80', '#f2ead2']); horn(x, cx + 190, 242, cx + 250, 206, 12, -12, ['#4a3f38', '#a89a80', '#f2ead2']); for (const [a, c] of [[154, 330], [134, 384]]) horn(x, cx + a, c, cx + a + 52, c - 22, 11, -8, ['#3a3244', '#9a8f9c', '#e8e2ee']); });
  // 目（まど）と 口（われ目）
  const wide = p.turn ? 1.32 : 1; both(x, () => { const q = form([[cx + 34, 306, 1], [cx + 128, 262 - (p.turn ? 12 : 0), 1], [cx + 132, 300], [cx + 92, 330], [cx + 50, 328]]); mass(x, q, '#0a0514', { sh: 0, lw: 9 }); x.save(); x.clip(q); glow(x, cx + 86, 300, 74, G, 1); glow(x, cx + 88, 302, 34, HOT, 1); x.restore(); glow(x, cx + 88, 298, 96 * wide, G, 0.65); x.strokeStyle = '#5c5070'; x.lineWidth = 5; for (const a of [72, 104]) { x.beginPath(); x.moveTo(cx + a, 330); x.lineTo(cx + a + 4, 270); x.stroke(); } });
  const mh = 38 * wide, my = 388, m = form([[cx - 112, my - 18, 1], [cx - 52, my - 8], [cx, my - 20], [cx + 52, my - 8], [cx + 112, my - 18, 1], [cx + 74, my + mh * 0.9], [cx, my + mh * 1.2], [cx - 74, my + mh * 0.9]]); mass(x, m, '#08030f', { sh: 0, lw: 8 }); x.save(); x.clip(m); glow(x, cx, my + 26, 120, G, 0.95); glow(x, cx, my + 34, 60, HOT, p.turn ? 1 : 0.4); x.restore(); for (let i = -4; i <= 4; i++) { horn(x, cx + i * 22, my - 12, cx + i * 21 + 3, my + 12 + 13 * rnd(i + 9), 8, 2, ['#5a4e62', '#cfc6d6']); if (i > -4 && i < 4) horn(x, cx + i * 20 + 8, my + mh * (1.08 - Math.abs(i) * 0.06), cx + i * 20 + 6, my + mh * 0.42, 7, 2, ['#5a4e62', '#cfc6d6']); }
  x.restore();
  // さがる くさりと、手前へ のびる もやの 手
  both(x, (s) => { x.strokeStyle = INK; x.lineWidth = 11; const a = sin(p.u * TAU + s) * 12, q = new Path2D(); q.moveTo(cx + 150, 330 + b); q.quadraticCurveTo(cx + 218 + a, 380, cx + 200 + a, 452); x.setLineDash([12, 7]); x.stroke(q); x.strokeStyle = '#8a8298'; x.lineWidth = 5; x.stroke(q); x.setLineDash([]); mass(x, form([[cx + 176 + a, 440], [cx + 200 + a, 428], [cx + 224 + a, 440], [cx + 214 + a, 464], [cx + 200 + a, 470], [cx + 186 + a, 464]]), '#4a4458', { sh: 10, rim }); flame(x, cx + 222, 176 + b, 16, 62, p.u + (s > 0 ? 0 : 0.4), ['rgba(40,200,160,.7)', 'rgba(130,255,220,.8)', 'rgba(240,255,250,.95)'], 3); });
  for (let i = 0; i < 14; i++) { const q = (p.u + rnd(i)) % 1; glow(x, cx + (rnd(i + 31) - 0.5) * 480, 462 - q * 60, 34 + q * 40, p.angry ? 'rgba(255,90,120,.4)' : 'rgba(110,240,210,.4)', 1 - q); } flame(x, cx, H - 8, 190, 70, p.u, ['rgba(30,110,110,.55)', 'rgba(70,200,180,.45)'], 9);
}

// ───── 5. 嵐の黒竜（いちばん 大きい つばさ・かみなりの 走る 黒い うろこ・角の かんむり）─────
function storm(x, p) {
  const b = sin(p.u * TAU) * 10, f = sin(p.u * TAU), cx = W / 2, C = ['#3a3556', '#1a1730', '#080711'], G = p.angry ? '#ff5a4a' : '#ffe14a', V = p.angry ? '#ffb08a' : '#a58aff', HOT = '#fffef0', rim = p.angry ? 'rgba(255,150,120,.8)' : 'rgba(176,164,255,.95)', up = (o) => Math.max(0, sin((p.u + o) * TAU)), bone = ['#1a1628', '#6a6080', '#f0e8ff'];
  glow(x, cx, 210, 270, 'rgba(120,90,255,.4)', 1);
  both(x, (s) => wing(x, { s: [cx + 46, 214 + b], e: [cx + 84, 66 + f * 14], w: [cx + 132, 58 + f * 24], tips: [[cx + 246, 8 + f * 26 + 20], [cx + 274, 106 + f * 44], [cx + 258, 212 + f * 38], [cx + 188, 288 + f * 22]], b: [cx + 66, 306 + b] }, ['#54488e', '#241f46', '#0d0b1c'], { rim, vein: s > 0 === p.u < 0.5 ? V : '', bone: '#15121f', arm: '#231f38' }));
  const hx = cx + sin(p.u * TAU) * 5, hy = 100 + b * 1.2;
  mass(x, form([[cx - 52, 230 + b], [cx - 44, 160 + b], [hx - 36, hy + 10], [hx + 36, hy + 10], [cx + 44, 160 + b], [cx + 52, 230 + b]]), lin(x, hy, 230, ...C), { rim });
  const crown = (X, Y, a) => { for (const [q, c, d, h, w, k] of [[14, -34, 34, -98, 13, 12], [32, -28, 92, -92, 16, 30], [46, -10, 124, -48, 14, 22], [50, 12, 116, 6, 11, 12], [44, 32, 92, 46, 9, 8]]) horn(x, X + a * q, Y + c, X + a * d, Y + h, w, a * -k, bone, { rim: 'rgba(255,244,200,.6)' }); };
  if (!p.turn) { crown(hx, hy, 1); crown(hx, hy, -1); nape(x, hx, hy, 1.1, C, rim, bone); for (const a of [-1, 1]) { glow(x, hx + a * 52, hy + 8, 48, G, 1); x.fillStyle = HOT; x.beginPath(); x.moveTo(hx + a * 40, hy + 8); x.quadraticCurveTo(hx + a * 70, hy - 4, hx + a * 104, hy - 22); x.quadraticCurveTo(hx + a * 72, hy + 10, hx + a * 44, hy + 18); x.fill(); } }
  mass(x, form([[cx, 190 + b], [cx + 84, 200 + b], [cx + 118, 270 + b], [cx + 94, 352], [cx, 386], [cx - 94, 352], [cx - 118, 270 + b], [cx - 84, 200 + b]]), lin(x, 190, 390, ...C), { rim }, () => { for (let r = 0; r < 6; r++) for (let i = -3; i < 4; i++) { const X = cx + i * 38 + (r % 2) * 19, Y = 206 + r * 32 + b; x.fillStyle = 'rgba(130,116,200,.16)'; x.beginPath(); x.moveTo(X - 18, Y); x.quadraticCurveTo(X, Y + 34, X + 18, Y); x.fill(); x.strokeStyle = 'rgba(4,2,12,.7)'; x.lineWidth = 3; x.stroke(); } });
  const z = (l, w) => crack(x, l.map(([a, c], i) => [cx + a + (rnd(i + Math.floor(p.u * 6) * 7) - 0.5) * 16, c + b]), G, HOT, w); z([[-8, 206], [22, 236], [-20, 262], [16, 296], [-6, 340]], 7); z([[22, 236], [58, 228], [84, 250]], 4.5); z([[-20, 262], [-58, 258], [-92, 286]], 4.5); z([[16, 296], [52, 312]], 4);
  both(x, (s) => leg(x, cx + 98, 318 + b * 0.4, up(s > 0 ? 0 : 0.5), C, { k: 1.1, rim, claw: '#b0a4d8', plate: [[44, -44, 30, -44], [62, -8, 38, -24], [62, 28, 32, -4]], bone, mark: (X, Y) => crack(x, [[X + 60, Y - 28], [X + 20, Y - 8], [X + 34, Y + 22], [X - 2, Y + 48]], V, HOT, 5) }));
  for (let i = 0; i < 5; i++) { const Y = 208 + i * 34 + b; for (const a of [-1, 1]) horn(x, cx + a * 26, Y + 14, cx + a * (64 - i * 3), Y - 48 + i * 4, 13 - i, -a * 10, bone); } scar(x, cx + 70, 276 + b, 66, -0.6, '#c9b8ff');
  const sw = sin(p.u * TAU + 0.8) * 36, e = tail(x, [[cx, 352], [cx + 24 + sw * 0.3, 416], [cx + 104 + sw, 446], [cx + 192 + sw * 0.8, 400], [cx + 222 + sw * 0.5, 330]], 38, 9, lin(x, 340, 460, '#0e0c1a', '#2a2546'), { rim, spike: 7, bone: ['#1a1628', '#d8ccff'] }); for (const [a, c] of [[-42, -44], [6, -78], [46, -36]]) horn(x, e[0], e[1], e[0] + a, e[1] + c, 11, a * 0.3, bone); glow(x, e[0], e[1] - 20, 56, G, 0.7);
  if (p.turn) { const X = cx - 16, Y = 104 + b; crown(X, Y, 1); crown(X, Y, -1); dface(x, X, Y, 1.16, ['#5a5288', '#28234a', '#0b0918'], G, HOT, rim); horn(x, X, Y - 26, X, Y - 84, 12, 0, bone); scar(x, X + 42, Y + 4, 60, 0.3, '#c9b8ff'); }
}

// ───── コマ ─────
const DRAW = { tiger, flame: flameD, frost, ghost, storm }, N = 6, frames = new Map();
function make(id, kind, i) {
  const k = `${id}|${kind}|${i}`; let c = frames.get(k); if (c) return c;
  c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), hurt = kind === 'hurt';
  DRAW[id](x, { u: i / N, turn: kind === 'turn' ? 1 : 0, angry: kind === 'angry', hurt }); x.setTransform(1, 0, 0, 1, 0, 0);
  if (hurt || kind === 'flash') { x.globalCompositeOperation = 'source-atop'; x.fillStyle = hurt ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.72)'; x.fillRect(0, 0, W, H); }
  c.foot = FOOT / H; frames.set(k, c); if (frames.size > 40) frames.delete(frames.keys().next().value); return c;
}
const LIST = [...Array.from({ length: N }, (_, i) => ['run', i]), ['turn', 0], ['turn', 2], ['hurt', 1], ['flash', 1], ...Array.from({ length: N }, (_, i) => ['angry', i])];
// じゅんび: よぶ たびに 1まい 作る。ぜんぶ できたら true
export function bossReady(id) { const q = LIST.find(([k, i]) => !frames.has(`${id}|${k}|${i}`)); if (!q) return true; for (const k of [...frames.keys()]) if (!k.startsWith(`${id}|`) && frames.size > 24) frames.delete(k); make(id, ...q); return false; }
export function bossFrame(id, { now = 0, wind = 0, hurt = false, angry = false, hit = false } = {}) {
  const i = Math.floor(now / 95) % N; return hit ? make(id, 'flash', 1) : hurt ? make(id, 'hurt', 1) : wind ? make(id, 'turn', Math.floor(now / 190) % 2 ? 2 : 0) : make(id, angry ? 'angry' : 'run', i);
}
