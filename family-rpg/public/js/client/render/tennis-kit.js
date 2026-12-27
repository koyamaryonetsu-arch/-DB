// テニスの 絵の どうぐ（tennis-court.js・tennis-boss.js・tennis-fx.js で いっしょに 使う）
export const TAU = Math.PI * 2, INK = '#120c1c', sin = Math.sin, cos = Math.cos;
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v), mix = (a, b, t) => a + (b - a) * t;
export const ease = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, out = (v) => 1 - (1 - cl(v)) ** 3;
export const rnd = (a, b = 0) => { const v = sin(a * 127.1 + b * 269.5 + 311.7) * 43758.5453; return v - Math.floor(v); };
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
export const dprOf = (ctx) => { const m = ctx.getTransform(); return Math.max(0.5, Math.min(3, Math.hypot(m.a, m.b) || 1)); };
export const lin = (x, x0, y0, x1, y1, ...c) => { const g = x.createLinearGradient(x0, y0, x1, y1); c.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(c.length > 1 ? i / (c.length - 1) : 0, q))); return g; };
export const ver = (x, y0, y1, ...c) => lin(x, 0, y0, 0, y1, ...c);
export const rad = (x, X, Y, r, ...c) => { const g = x.createRadialGradient(X, Y, 0, X, Y, Math.max(0.01, r)); c.forEach((q, i) => (Array.isArray(q) ? g.addColorStop(q[0], q[1]) : g.addColorStop(c.length > 1 ? i / (c.length - 1) : 0, q))); return g; };
// 光（足し算）
export const glow = (x, X, Y, r, c, a = 1) => { const q = x.globalCompositeOperation, o = x.globalAlpha; x.globalCompositeOperation = 'lighter'; x.globalAlpha = o * a; x.fillStyle = rad(x, X, Y, r, c, 'rgba(0,0,0,0)'); x.fillRect(X - r, Y - r, r * 2, r * 2); x.globalAlpha = o; x.globalCompositeOperation = q; };
export const poly = (x, l, c) => { x.beginPath(); for (const [a, b] of l) x.lineTo(a, b); x.closePath(); if (c) { x.fillStyle = c; x.fill(); } };
export const ell = (x, X, Y, a, b, c, r = 0) => { x.beginPath(); x.ellipse(X, Y, Math.max(0, a), Math.max(0, b), r, 0, TAU); if (c) { x.fillStyle = c; x.fill(); } };
export const line = (x, l, c, w) => { x.beginPath(); for (const [a, b] of l) x.lineTo(a, b); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
export const hexA = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
export const mixC = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
// 点を なめらかに つなぐ 形。3つ目が 1の 点は とがる
export function form(pts, close = true) {
  const n = pts.length, p = new Path2D(), g = (i) => pts[close ? (i + n) % n : cl(i, 0, n - 1)], tan = (i) => { if (g(i)[2]) return [0, 0]; const a = g(i - 1), b = g(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i), b = g(i + 1), t = tan(i), u = tan(i + 1); p.bezierCurveTo(a[0] + t[0], a[1] + t[1], b[0] - u[0], b[1] - u[1], b[0], b[1]); }
  if (close) p.closePath(); return p;
}
// 毛の ふち: 形の まわりに とがった 先（len 長さ・step 間・lean ながれ・dir … 'in' は 逆むき）
export function furry(pts, len, step = 22, lean = 0.7, only = null) {
  const n = pts.length, g = (i) => pts[(i + n) % n], tan = (i) => (g(i)[2] ? [0, 0] : [(g(i + 1)[0] - g(i - 1)[0]) / 2, (g(i + 1)[1] - g(i - 1)[1]) / 2]), L = [];
  for (let i = 0; i < n; i++) { const a = g(i), b = g(i + 1), t = tan(i), u = tan(i + 1), m = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)); for (let j = 0; j < m; j++) { const q = j / m, q2 = q * q, q3 = q2 * q, h = [2 * q3 - 3 * q2 + 1, q3 - 2 * q2 + q, -2 * q3 + 3 * q2, q3 - q2]; L.push([0, 1].map((k) => h[0] * a[k] + h[1] * t[k] + h[2] * b[k] + h[3] * u[k])); } }
  const N = L.length, area = L.reduce((q, a, i) => { const b = L[(i + 1) % N]; return q + a[0] * b[1] - b[0] * a[1]; }, 0), sg = area > 0 ? 1 : -1, p = new Path2D(), k = Math.max(2, Math.round(step / 5)); p.moveTo(L[0][0], L[0][1]);
  for (let i = 0; i < N; i += k) { const a = L[i], b = L[Math.min(N, i + k) % N], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ln = !only || only(mx, my) ? len * (0.65 + 0.6 * rnd(i + n)) : 0, nx = (dy / d) * sg, ny = (-dx / d) * sg; if (!ln) { for (let j = i + 1; j <= Math.min(N, i + k); j++) p.lineTo(L[j % N][0], L[j % N][1]); continue; } const f = lean * ln * (dy > 0 ? 1 : -1), tx = mx + nx * ln + (dx / d) * f, ty = my + ny * ln + (dy / d) * f; p.quadraticCurveTo(mx + nx * ln * 0.55, my + ny * ln * 0.55, tx, ty); p.quadraticCurveTo(mx + nx * ln * 0.1, my + ny * ln * 0.1, b[0], b[1]); }
  p.closePath(); return p;
}
// 1つの かたまり: ぬり → 右下の かげ → 左上の ふちの 光 → 線
export function mass(x, path, base, { dark = 'rgba(8,4,20,.42)', rim = '', lw = 5, sh = 30, rw = 5 } = {}, inner = null) {
  x.lineJoin = 'round'; x.fillStyle = base; x.fill(path); x.save(); x.clip(path); if (inner) inner();
  if (sh) { x.save(); x.translate(-sh * 0.3, -sh * 0.34); x.strokeStyle = dark; x.lineWidth = sh; x.stroke(path); x.restore(); } if (rim) { x.save(); x.translate(3.5, 4.5); x.strokeStyle = rim; x.lineWidth = rw; x.stroke(path); x.restore(); }
  x.restore(); if (lw) { x.strokeStyle = INK; x.lineWidth = lw; x.stroke(path); }
}
// 角・とげ・つめ: ねもと（太さ w）から 先へ。曲がり k
export function horn(x, X, Y, tx, ty, w, k, c, o = {}) { const dx = tx - X, dy = ty - Y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = X + dx * 0.5 + nx * k, my = Y + dy * 0.5 + ny * k, p = new Path2D(); p.moveTo(X + nx * w, Y + ny * w); p.quadraticCurveTo(mx + nx * w * 0.55, my + ny * w * 0.55, tx, ty); p.quadraticCurveTo(mx - nx * w * 0.6, my - ny * w * 0.6, X - nx * w, Y - ny * w); p.closePath(); mass(x, p, lin(x, X, Y, tx, ty, ...c), { sh: w * 0.9, lw: o.lw ?? 4, rim: o.rim ?? 'rgba(255,255,255,.4)', rw: 3 }); }
// 光る ひび
export function crack(x, pts, c, hot, w = 7) { x.save(); x.lineCap = x.lineJoin = 'round'; const go = (col, lw) => line(x, pts, col, lw); go('rgba(8,4,14,.8)', w * 1.9); x.shadowColor = c; x.shadowBlur = 16; go(c, w); x.shadowBlur = 0; go(hot, w * 0.36); x.restore(); }
// 太い ひも（うで・首・しっぽ・はな）: 点を 通り、太さ w0 → w1
export function tube(pts, w0, w1, n = 20) {
  const g = (j) => pts[cl(j, 0, pts.length - 1)], at = (u) => { const f = u * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), t = f - i, q = (k) => { const [a, b, d, e] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }; return [q(0), q(1)]; }, L = [], Q = [];
  for (let i = 0; i <= n; i++) { const u = i / n, a = at(u), b = at(Math.min(1, u + 0.02)), z = at(Math.max(0, u - 0.02)), d = Math.hypot(b[0] - z[0], b[1] - z[1]) || 1, w = mix(w0, w1, u), nx = ((b[1] - z[1]) / d) * w, ny = ((b[0] - z[0]) / d) * w; L.push([a[0] - nx, a[1] + ny]); Q.unshift([a[0] + nx, a[1] - ny]); }
  const p = form([...L, ...Q]); p.at = at; return p;
}
export const starPath = (x, X, Y, r, inn = 0.45, n = 5, a0 = -Math.PI / 2) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + (i * Math.PI) / n, q = i % 2 ? r * inn : r; x.lineTo(X + cos(a) * q, Y + sin(a) * q); } x.closePath(); };
// 1回だけ かいて 使い回す 絵。全部で max まい（古い 物から すてる）
export function store(max = 60) { const m = new Map(); const f = (key, w, h, draw) => { let c = m.get(key); if (c) { m.delete(key); m.set(key, c); return c; } c = mk(w, h); draw(c.getContext('2d'), c); m.set(key, c); while (m.size > max) m.delete(m.keys().next().value); return c; }; f.has = (k) => m.has(k); f.clear = () => m.clear(); return f; }
