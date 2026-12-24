// 第137回 G（o12）: 伝説の職業の 大技の 道具箱
// ・1つの 大技は「場面」（o12Scene）1〜3枚で かく。場面は 時間（ms）から 絵を 決める 関数なので、早送りでも 崩れない
//   under: true の 場面は 敵の うしろ（背景）。client/battle.js が 敵を かく 前に drawUnder を よぶ
// ・主役の 絵は spr() で 1回だけ 細かく かいて ためておき、あとは はるだけ（軽い）。ためる 量は POOL まで、古い 順に 捨てる
// ・形は shape() … 上が 明るく 下が 暗い 色・ふちの 光・内がわの 影・りんかく を まとめて つける
import { makeCanvas } from './pixel.js';
import { softGlow, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex } from './axkit.js';

export { softGlow, clamp01, lerp, easeOut, easeIn, easeInOut, hash, rgba, mixHex };
export const W = 256, H = 144, TAU = Math.PI * 2;
export const sin = Math.sin, cos = Math.cos, PI = Math.PI;
// a〜b ms の あいだに 0→1
export const seg = (t, a, b) => clamp01((t - a) / (b - a || 1));
// a〜b で 出て c〜d で 消える
export const env = (t, a, b, c, d) => Math.min(seg(t, a, b), 1 - seg(t, c, d));
export const back = (u) => { const v = clamp01(u) - 1; return 1 + v * v * (2.7 * v + 1.7); };

// ───────────── ためる 絵 ─────────────
const POOL = 7e6; // 点の 数（× 4 バイト）
const pool = new Map();
let used = 0;
export function spr(key, w, h, paint, q = 4) {
  let c = pool.get(key);
  if (c) { pool.delete(key); pool.set(key, c); return c; }
  c = makeCanvas(Math.max(1, Math.ceil(w * q)), Math.max(1, Math.ceil(h * q)));
  const g = c.getContext('2d');
  g.setTransform(q, 0, 0, q, (w * q) / 2, (h * q) / 2);
  g.imageSmoothingEnabled = true;
  g.lineJoin = 'round'; g.lineCap = 'round';
  paint(g, w, h);
  c.uw = w; c.uh = h;
  pool.set(key, c);
  used += w * h * q * q;
  for (const [k, o] of pool) {
    if (used < POOL || k === key) break;
    pool.delete(k);
    used -= o.width * o.height;
  }
  return c;
}
// はる。o: { s 大きさ, sx, sy, r 回す, a こさ, add 光として たす, w・h（大きさを 決めて はる） }
export function put(x, c, cx, cy, o = {}) {
  const a = o.a ?? 1;
  if (!c || !(a > 0.004)) return;
  const s = o.s ?? 1;
  const w = (o.w ?? c.uw) * s * (o.sx ?? 1), h = (o.h ?? c.uh) * s * (o.sy ?? 1);
  if (!Number.isFinite(w * h) || !w || !h) return;
  x.save();
  x.globalAlpha = Math.min(1, a);
  if (o.add) x.globalCompositeOperation = 'lighter';
  x.translate(cx, cy);
  if (o.r) x.rotate(o.r);
  if (w < 0 || h < 0) x.scale(w < 0 ? -1 : 1, h < 0 ? -1 : 1);
  x.drawImage(c, -Math.abs(w) / 2, -Math.abs(h) / 2, Math.abs(w), Math.abs(h));
  x.restore();
}

// ───────────── 形 ─────────────
// みじかい 書き方: 'M x y L x y … Q cx cy x y C … Z'・'E cx cy rx ry'（だ円）・'R x y w h r'（角の 丸い 四角）
const parsed = new Map();
function parse(d) {
  let v = parsed.get(d);
  if (v) return v;
  const ops = [];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  const see = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const m of d.matchAll(/([A-Z])([^A-Z]*)/g)) {
    const n = m[2].trim().split(/[\s,]+/).filter(Boolean).map(Number);
    const step = { M: 2, L: 2, Q: 4, C: 6, E: 4, R: 5 }[m[1]] || 0;
    if (!step) { ops.push([m[1]]); continue; }
    for (let i = 0; i + step <= n.length; i += step) {
      const a = n.slice(i, i + step);
      ops.push([m[1] === 'M' && i ? 'L' : m[1], ...a]);
      if (m[1] === 'E') { see(a[0] - a[2], a[1] - a[3]); see(a[0] + a[2], a[1] + a[3]); }
      else if (m[1] === 'R') { see(a[0], a[1]); see(a[0] + a[2], a[1] + a[3]); }
      else for (let k = 0; k < step; k += 2) see(a[k], a[k + 1]);
    }
  }
  v = { ops, box: [x0, y0, x1, y1] };
  if (parsed.size > 900) parsed.clear();
  parsed.set(d, v);
  return v;
}
export function path(g, d) {
  g.beginPath();
  for (const [op, a, b, c, e, f, h] of parse(d).ops) {
    if (op === 'M') g.moveTo(a, b);
    else if (op === 'L') g.lineTo(a, b);
    else if (op === 'Q') g.quadraticCurveTo(a, b, c, e);
    else if (op === 'C') g.bezierCurveTo(a, b, c, e, f, h);
    else if (op === 'Z') g.closePath();
    else if (op === 'E') { g.moveTo(a + c, b); g.ellipse(a, b, c, e, 0, 0, TAU); }
    else if (op === 'R') {
      const r = Math.min(f, c / 2, e / 2);
      g.moveTo(a + r, b); g.arcTo(a + c, b, a + c, b + e, r); g.arcTo(a + c, b + e, a, b + e, r); g.arcTo(a, b + e, a, b, r); g.arcTo(a, b, a + c, b, r); g.closePath();
    }
  }
}
// 形を ぬる。c … もとの 色。o: { hi, lo, line, lw, rim ふちの 光, in 内がわの 影, h 横向きの 明るさ }
export function shape(g, d, c, o = {}) {
  const [x0, y0, x1, y1] = parse(d).box;
  const hi = o.hi || mixHex(c, '#ffffff', 0.42), lo = o.lo || mixHex(c, '#1a0f3a', 0.42);
  const gr = o.h ? g.createLinearGradient(x0, y0, x1, y0 + (y1 - y0) * 0.25) : g.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.3, y1);
  gr.addColorStop(0, hi); gr.addColorStop(0.42, c); gr.addColorStop(1, lo);
  path(g, d);
  g.fillStyle = gr;
  g.fill();
  const rim = o.rim ?? 0.5, sh = o.in ?? 0.3, e = o.e ?? 1;
  if (rim > 0 || sh > 0) {
    g.save();
    g.clip();
    g.lineWidth = 1.6 * e;
    if (rim > 0) { g.save(); g.translate(0.7 * e, 0.9 * e); path(g, d); g.strokeStyle = `rgba(255,255,255,${rim})`; g.stroke(); g.restore(); }
    if (sh > 0) { g.save(); g.translate(-0.8 * e, -1 * e); path(g, d); g.lineWidth = 2.2 * e; g.strokeStyle = `rgba(20,6,40,${sh})`; g.stroke(); g.restore(); }
    g.restore();
  }
  const lw = o.lw ?? 0.7;
  if (lw > 0) { path(g, d); g.lineWidth = lw; g.strokeStyle = o.line || mixHex(c, '#0a0418', 0.78); g.stroke(); }
}
export function fill(g, d, c, a = 1) { g.save(); g.globalAlpha *= a; path(g, d); g.fillStyle = c; g.fill(); g.restore(); }
export function line(g, d, c, w = 0.7, a = 1) { g.save(); g.globalAlpha *= a; path(g, d); g.strokeStyle = c; g.lineWidth = w; g.stroke(); g.restore(); }
// 星形（n … とがりの 数）の みじかい 書き方
export function starD(cx, cy, r, n = 5, k = 0.46, rot = -PI / 2) {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * PI) / n, q = i % 2 ? r * k : r;
    d += `${i ? 'L' : 'M'}${(cx + cos(a) * q).toFixed(2)} ${(cy + sin(a) * q).toFixed(2)}`;
  }
  return d + 'Z';
}
export const heartD = (x, y, r) => `M${x} ${y + r}C${x - r * 1.7} ${y - r * 0.1} ${x - r * 0.95} ${y - r * 1.35} ${x} ${y - r * 0.45}C${x + r * 0.95} ${y - r * 1.35} ${x + r * 1.7} ${y - r * 0.1} ${x} ${y + r}Z`;

// ───────────── 光の 部品（色ごとに 1まい） ─────────────
export function glow(x, cx, cy, r, color, a = 1, add = true) {
  if (!(a > 0.004) || !(r > 0)) return;
  x.save();
  if (add) x.globalCompositeOperation = 'lighter';
  softGlow(x, cx, cy, r, color, r > 34 ? a * LK : a);
  x.restore();
}
// まわりへ のびる 光の すじ（n本。太さは ばらばら）
export function rays(x, cx, cy, r, color, a, o = {}) {
  // under(g) … すじの 下に いっしょに かいて おく 光（まん中が 0,0・半径 64）
  const n = o.n || 18, seed = o.seed || 1;
  const c = spr(`ray|${color}|${n}|${seed}${o.under ? '|u' : ''}`, 128, 128, (g) => {
    if (o.under) { o.under(g); g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; }
    const gr = g.createRadialGradient(0, 0, 4, 0, 0, 64);
    gr.addColorStop(0, rgba(color, 0.95)); gr.addColorStop(0.45, rgba(color, 0.42)); gr.addColorStop(1, rgba(color, 0));
    g.fillStyle = gr;
    for (let i = 0; i < n; i++) {
      const b = (i + hash(i * 3.1 + seed) * 0.7) / n * TAU, w = (0.35 + hash(i * 7.7 + seed)) * 1.5 / n, L = 40 + hash(i * 5.3 + seed) * 24;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(b - w) * L, sin(b - w) * L); g.lineTo(cos(b + w) * L, sin(b + w) * L); g.closePath(); g.fill();
    }
  }, 3);
  put(x, c, cx, cy, { w: r * 2, h: r * 2, sy: o.sy, r: o.r || 0, a: r > 60 ? a * LK : a, add: o.add ?? true });
}
// とがった 光の 花（当たった しゅんかん）。色の 重なった 星形
export function flare(x, cx, cy, r, color, core, a, o = {}) {
  const n = o.n || 12, seed = o.seed || 2;
  const c = spr(`flr|${color}|${core}|${n}|${seed}`, 100, 100, (g) => {
    const ring = (R, k, col) => {
      g.beginPath();
      for (let i = 0; i < n * 2; i++) { const b = (i / (n * 2)) * TAU + hash(i + seed) * 0.12, q = i % 2 ? R * k : R * (0.68 + hash(i * 9 + seed) * 0.32); g.lineTo(cos(b) * q, sin(b) * q); }
      g.closePath(); g.fillStyle = col; g.fill();
    };
    const gr = g.createRadialGradient(0, 0, 8, 0, 0, 48);
    gr.addColorStop(0, color); gr.addColorStop(0.6, rgba(color, 0.9)); gr.addColorStop(1, rgba(color, 0.15));
    ring(48, 0.4, gr);
    ring(36, 0.42, mixHex(color, core, 0.55));
    ring(24, 0.5, core);
  }, 4);
  put(x, c, cx, cy, { w: r * 2, h: r * 2, sy: o.sy, r: o.r || 0, a, add: o.add });
}
// 広がる 光の 輪（外が するどく 内が ぼける）
export function ring(x, cx, cy, r, color, a, o = {}) {
  if (!(a > 0.01) || !(r > 0.5)) return;
  // 大きい 輪は 線を かさねて かく（絵を 引きのばすより 軽い）
  if (r > 26) {
    const sy = o.sy ?? 1, k = Math.min(1.6, r / 60);
    x.save();
    x.strokeStyle = color;
    x.globalAlpha = Math.min(1, a * 0.34); x.lineWidth = 6 * k; x.beginPath(); x.ellipse(cx, cy, r - 2.6 * k, Math.max(0.1, (r - 2.6 * k) * sy), o.r || 0, 0, TAU); x.stroke();
    x.globalAlpha = Math.min(1, a * 0.85); x.strokeStyle = mixHex(color, '#ffffff', 0.6); x.lineWidth = 1.3 * k; x.beginPath(); x.ellipse(cx, cy, r, r * sy, o.r || 0, 0, TAU); x.stroke();
    x.restore();
    return;
  }
  const c = spr(`rng|${color}`, 100, 100, (g) => {
    const gr = g.createRadialGradient(0, 0, 24, 0, 0, 49);
    gr.addColorStop(0, rgba(color, 0)); gr.addColorStop(0.72, rgba(color, 0.28)); gr.addColorStop(0.92, rgba(color, 0.95)); gr.addColorStop(0.955, '#ffffff'); gr.addColorStop(1, rgba(color, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 49.5, 0, TAU); g.fill();
  }, 2);
  put(x, c, cx, cy, { w: r * 2, h: r * 2, sy: o.sy, a, r: o.r, add: o.add ?? true });
}
// もこもこの けむり（影つき）
export function smoke(x, cx, cy, r, color, a, seed = 0) {
  const v = Math.floor(seed) % 3;
  const c = spr(`smk|${color}|${v}`, 60, 60, (g) => {
    const lo = mixHex(color, '#120a24', 0.5), hi = mixHex(color, '#ffffff', 0.4);
    for (const [dx, dy, k, col] of [[0.6, 1.6, 1.04, lo], [0, 0, 1, color], [-1.4, -2.4, 0.72, hi]]) {
      g.fillStyle = col;
      for (let i = 0; i < 9; i++) {
        const b = i / 9 * TAU + v, q = 14 * k + hash(i + v * 11) * 3;
        g.beginPath(); g.arc(cos(b) * q * 0.95 + dx, sin(b) * q * 0.85 + dy, (8 + hash(i * 3 + v) * 5) * k, 0, TAU); g.fill();
      }
      g.beginPath(); g.arc(dx, dy, 15 * k, 0, TAU); g.fill();
    }
  }, 3);
  put(x, c, cx, cy, { w: r * 2, h: r * 2, a, r: seed * 1.7 });
}
// 先が 細く なる 光の 帯。pts … [x,y] の ならび（後ろ → 先）、w … 太さ、cols … [外, 中, しん]
export function ribbon(x, pts, w, cols, a = 1, o = {}) {
  const n = pts.length;
  if (n < 2 || !(a > 0.004) || !(w > 0)) return;
  const tip = o.tip ?? 0.12;
  const prof = o.prof || ((u) => Math.min(1, u / 0.6) * Math.min(1, (1 - u) / tip + 0.05));
  x.save();
  x.globalCompositeOperation = o.over ? 'source-over' : 'lighter';
  cols.forEach((col, k) => {
    if (!col) return;
    const ww = w * [1, 0.56, 0.24][k];
    const L = [], R = [];
    for (let i = 0; i < n; i++) {
      const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n - 1, i + 1)];
      const l = Math.hypot(bx - ax, by - ay) || 1, q = (ww / 2) * Math.max(0, prof(i / (n - 1)));
      L.push([pts[i][0] - (by - ay) / l * q, pts[i][1] + (bx - ax) / l * q]);
      R.push([pts[i][0] + (by - ay) / l * q, pts[i][1] - (bx - ax) / l * q]);
    }
    x.globalAlpha = Math.min(1, a * [0.5, 0.8, 1][k]);
    x.fillStyle = col;
    x.beginPath();
    L.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py)));
    for (let i = n - 1; i >= 0; i--) x.lineTo(R[i][0], R[i][1]);
    x.closePath();
    x.fill();
  });
  x.restore();
}
// 道（[x,y] の ならび）の u（0〜1）の 所と 向き
export function along(pts, u) {
  const f = clamp01(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), k = f - i;
  const [a, b] = pts[i], [c, d] = pts[i + 1];
  return [lerp(a, c, k), lerp(b, d, k), Math.atan2(d - b, c - a)];
}
// 3次の まがった 道を n こに きる
export function curve(p0, p1, p2, p3, n = 24) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u;
    out.push([v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]);
  }
  return out;
}

// ───────────── 背景（敵の うしろ。1まい 絵） ─────────────
// paint(g) は 左上が (0,0) の 256×144（まわり 8 まで ぬる）
// 画面の こまかさ（3 か 6）と 同じ 点の 数で ためるので、はるのが 速い
export function backdrop(x, key, a, paint, o = {}) {
  if (!(a > 0.004)) return;
  const R = Math.min(4, Math.max(2, Math.round(x.getTransform?.()?.a || 3)));
  const c = spr(`bg|${R}|${key}`, W + 16, H + 16, (g) => { g.translate(-W / 2, -H / 2); paint(g); }, R);
  x.save();
  x.globalAlpha = Math.min(1, a);
  x.imageSmoothingEnabled = false;
  x.drawImage(c, -8, -8, W + 16, H + 16);
  if (a >= 1 && under) under.covered = true;
  x.restore();
}
export function skyFill(g, stops, y0 = -8, y1 = H + 8) {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  for (const [u, c] of stops) gr.addColorStop(u, c);
  g.fillStyle = gr;
  g.fillRect(-8, -8, W + 16, H + 16);
}
export function stars(g, n, seed = 1, y1 = 90, cols = ['#ffffff', '#cfe0ff', '#ffe8c0']) {
  for (let i = 0; i < n; i++) {
    const px = hash(i * 3.7 + seed) * W, py = hash(i * 8.1 + seed) * y1, r = 0.25 + hash(i * 1.9 + seed) ** 4 * 0.9;
    g.globalAlpha = 0.35 + hash(i + seed) * 0.65; g.fillStyle = cols[i % cols.length];
    g.beginPath(); g.arc(px, py, r, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;
}
// 地面（遠くが 明るい 床）。hor … 地平線
export function ground(g, hor, far, near, o = {}) {
  const gr = g.createLinearGradient(0, hor, 0, H + 8);
  gr.addColorStop(0, far); gr.addColorStop(1, near);
  g.fillStyle = gr;
  g.fillRect(-8, hor, W + 16, H + 8 - hor);
  if (o.lines) {
    g.strokeStyle = o.lines; g.lineWidth = 0.5; g.globalAlpha = o.la ?? 0.5;
    for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(128 + i * 9, hor); g.lineTo(128 + i * 44, H + 8); g.stroke(); }
    for (let i = 0; i < 9; i++) { const y = hor + (H + 8 - hor) * (i / 9) ** 1.9; g.beginPath(); g.moveTo(-8, y); g.lineTo(W + 8, y); g.stroke(); }
    g.globalAlpha = 1;
  }
}

// ───────────── 場面 ─────────────
// 画面全体の 光の 見張り（flashguard.js）: 当たる しゅんかんに「光って いい？」と きき、だめなら（前の 光から 近い）大きな 光を うすく する
let LK = 1; // いま かいて いる 場面の 光の こさ
let light = null;
export function guarded(fx, c, play) {
  const own = { k: 1 };
  light = own;
  try { play(fx, c); } finally { light = null; }
  fx.at(Math.max(1, c.hit - 8), () => { if (fx.guard && !fx.guard.take()) own.k = 0.4; });
}
export function scene(fx, life, draw, o = {}) {
  fx.add({ light, kind: 'o12Scene', x: W / 2, y: H / 2, life, draw, delay: o.delay || 0, under: !!o.under, top: !!o.top, tag: o.tag || '' }); // tag … 技の 動きの 名前（いま 出て いるか しらべる ため）
}
let under = null; // 敵の うしろを かいて いる 間の fx（battle.js の covered）
function paintScene(x, p) {
  LK = p.light?.k ?? 1;
  x.save();
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  x.imageSmoothingEnabled = true;
  x.imageSmoothingQuality = 'low';
  x.lineJoin = 'round'; x.lineCap = 'round';
  p.draw(x, p.age, p);
  x.restore();
}
export const AX_O12_KIT_FINE = {
  o12Scene(x, p, t, fx) { if (!(p.under && fx && fx.o12Under)) paintScene(x, p); },
};
// client/battle.js: 敵を かく 前に よぶ
export function drawUnder(fx, x) {
  fx.o12Under = true;
  under = fx;
  for (const p of fx.parts) if (p.under && p.kind === 'o12Scene' && !(p.delay > 0)) paintScene(x, p);
  under = null;
}

// ───────────── よく つかう しあげ ─────────────
// 当たり: 敵 1体ずつの 光の 花・輪・火花（数が 見える ように 220ms で うすく なる）
export function hits(x, c, t, at, o = {}) {
  const { color = '#ffd66b', core = '#ffffff', r = 34, ms = 260, n = 12 } = o;
  c.targets.forEach((p, i) => {
    const u = (t - at - i * (c.all ? Math.min(c.stagger || 0, 60) : 0)) / ms;
    if (u < 0 || u > 1.7) return;
    const v = clamp01(u);
    flare(x, p.x, p.y, r * (0.45 + easeOut(v) * 0.75), color, core, (1 - v) ** 1.2, { n, seed: 2 + i % 3, r: i + v * 0.3 });
    ring(x, p.x, p.y, r * (0.5 + easeOut(clamp01(u / 1.7)) * 1.5), color, (1 - clamp01(u / 1.7)) * 0.9);
  });
}
// 味方へ 渡る 光（画面の 下の はしだけ。敵の 上には 出さない）。draw(x, px, py, k, i) … 1つずつの 形
export function bless(x, t, at, ms, color, draw, n = 14) {
  const u = seg(t, at, at + ms);
  if (u <= 0 || u >= 1) return;
  const a = Math.min(1, u * 5) * Math.min(1, (1 - u) * 2.5);
  const c = spr(`bls|${color}`, 8, 40, (g) => { const gr = g.createLinearGradient(0, -20, 0, 20); gr.addColorStop(0, rgba(color, 0)); gr.addColorStop(1, rgba(color, 0.85)); g.fillStyle = gr; g.fillRect(-4, -20, 8, 40); }, 2);
  put(x, c, W / 2, H - 5, { w: W + 16, h: 26, a: a * 0.8, add: true });
  if (draw) for (let i = 0; i < n; i++) {
    const v = (u * 1.4 + hash(i * 5.1) * 0.9) % 1;
    draw(x, (i + 0.2 + hash(i) * 0.6) / n * W, H + 3 - v * 20, a * sin(v * PI), i);
  }
}
// 紙ふぶき・星などの とびちり（重さで おちる）。draw(x, px, py, k 0→1, i, spin)
export function scatter(t, at, ms, n, cx, cy, o, draw) {
  const k = (t - at) / ms;
  if (k <= 0 || k >= 1) return;
  const { v = 150, up = 60, g = 220, seed = 0, sy = 0.8, from = 12 } = o;
  const s = (k * ms) / 1000;
  for (let i = 0; i < n; i++) {
    const b = hash(i * 2.3 + seed) * TAU, q = v * (0.35 + hash(i * 7.9 + seed) * 0.75);
    const d = (1 - Math.exp(-s * 3.2)) / 3.2;
    draw(cx + cos(b) * (from + q * d), cy + sin(b) * (from + q * d) * sy - up * s * (0.4 + hash(i + seed)) + g * s * s * 0.5, k, i, (hash(i * 4.4) - 0.5) * 14 * s);
  }
}

// ───────────── 竜（この ゲームの 竜。色 P で かえる） ─────────────
// P: { key, c からだ, belly はら, mane たてがみ, horn つの, eye 目, line りんかく, glow まわりの 光 }
const DH = { w: 79, h: 56, x: -2, y: -3 }; // 絵の 大きさと まん中の ずれ
export const dragonHead = (P) => spr(`dh|${P.key}`, DH.w, DH.h, (g) => {
  g.translate(-DH.x, -DH.y);
  const ln = P.line || mixHex(P.c, '#0a0418', 0.75), o = { lw: 1.1, e: 1.5, line: ln };
  // たてがみ（後ろへ なびく）
  for (const [d, k] of [['M-4 -9Q-22 -20 -38 -14Q-30 -11 -26 -7Q-36 -6 -41 1Q-31 0 -25 3Q-34 7 -37 14Q-26 10 -18 11Q-24 17 -23 23Q-14 16 -6 12Z', 0], ['M-2 -8Q-16 -14 -27 -10Q-20 -7 -18 -4Q-26 -2 -28 3Q-20 2 -15 5Q-20 9 -20 14Q-12 10 -4 9Z', 0.35]]) shape(g, d, mixHex(P.mane, '#ffffff', k), o);
  // 下あご（ひらく）
  shape(g, 'M-12 7L1 7L12 10L22 11Q27 12 26 15Q22 19 12 18Q-2 18 -12 13Z', mixHex(P.c, P.belly, 0.45), o);
  fill(g, 'M-6 6L22 1L24 4L14 9L22 11L12 10L1 8Z', '#7a1024');
  shape(g, 'M2 8Q10 6 17 8.6Q10 10.6 2 8Z', '#ff7a8a', { lw: 0.5 });
  // うわあご と ひたい
  shape(g, 'M-15 8Q-19 -4 -10 -11Q-2 -16 7 -13Q12 -11 15 -9Q22 -11 29 -7Q33 -4 31 -1Q29 2 24 1.6L10 3.4L1 6L-6 9Z', P.c, o);
  fill(g, 'M8 2.8L10 7L12.4 2.6ZM15 2.2L17 6L19 1.8ZM22 1.6L24 6.4L26.4 1.2ZM12 10L14 6.4L16 10.4ZM19 11L21 7L23 11Z', '#fffdf0');
  // はな・まゆ・ほお
  fill(g, 'E27 -5 1.5 1.1', ln); shape(g, 'M-3 -11Q6 -16 14 -9Q7 -10 1 -7Z', mixHex(P.c, '#ffffff', 0.25), o); line(g, 'M-9 6Q-4 1 0 5', ln, 1, 0.7);
  for (let i = 0; i < 5; i++) line(g, `M${-12 + i * 3} ${-6 + (i % 2) * 3}Q${-10.5 + i * 3} ${-4 + (i % 2) * 3} ${-9 + i * 3} ${-6 + (i % 2) * 3}`, ln, 0.7, 0.5);
  // 目
  fill(g, 'M2 -7Q7 -10.4 11.4 -6.4Q7 -4 2 -7Z', '#fff8e0'); fill(g, 'E7.4 -7 1.9 2', P.eye); fill(g, 'E7.8 -7 0.7 1.8', '#14040c'); fill(g, 'E6.8 -7.8 0.6 0.6', '#ffffff');
  // つの
  shape(g, 'M-7 -11Q-15 -25 -34 -28Q-24 -21 -20 -14Q-16 -9 -10 -8Z', P.horn, o); line(g, 'M-20 -22L-17 -19M-14 -18L-11 -15', ln, 0.8, 0.6);
  shape(g, 'M-1 -13Q-4 -23 -14 -29Q-9 -21 -7 -12Z', P.horn, o);
  // ひげ
  line(g, 'M27 -2Q37 4 33 14Q31 19 36 22', P.mane, 1.5); line(g, 'M24 0Q30 8 25 17', P.mane, 1.2);
}, 3.4);
// 竜を かく。pts … しっぽ → 頭 の 道、w … 太さ。o: { a, s 頭の 大きさ, flip 頭の 上下 }
export function dragon(x, pts, w, P, o = {}) {
  const n = pts.length, a = o.a ?? 1;
  if (n < 4 || !(a > 0.01)) return;
  const W1 = (u) => w * (0.12 + 0.88 * Math.min(1, u * 1.7)) * (u > 0.86 ? 1 - (u - 0.86) * 1.6 : 1);
  const nrm = pts.map((p, i) => { const [ax, ay] = pts[Math.max(0, i - 1)], [bx, by] = pts[Math.min(n - 1, i + 1)], l = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / l, (bx - ax) / l]; });
  const head = pts[n - 1], hv = pts[Math.max(0, n - 3)], ha = Math.atan2(head[1] - hv[1], head[0] - hv[0]);
  const up = o.flip ?? (cos(ha) < 0 ? -1 : 1); // せなかの がわ
  const band = (f0, f1) => {
    x.beginPath();
    for (let i = 0; i < n; i++) { const q = W1(i / (n - 1)) * f0; x.lineTo(pts[i][0] + nrm[i][0] * q, pts[i][1] + nrm[i][1] * q); }
    for (let i = n - 1; i >= 0; i--) { const q = W1(i / (n - 1)) * f1; x.lineTo(pts[i][0] + nrm[i][0] * q, pts[i][1] + nrm[i][1] * q); }
    x.closePath();
  };
  x.save();
  x.globalAlpha = a;
  const ln = P.line || mixHex(P.c, '#0a0418', 0.75);
  // せびれ
  x.fillStyle = P.mane; x.strokeStyle = ln; x.lineWidth = 0.7;
  x.beginPath();
  for (let i = 2; i < n - 2; i += 2) {
    const q = W1(i / (n - 1)), [nx, ny] = nrm[i], k = -up;
    const [px, py] = pts[i], [qx, qy] = pts[i - 2];
    x.moveTo(px + nx * q * 0.42 * k, py + ny * q * 0.42 * k); x.lineTo(lerp(qx, px, 0.3) + nx * q * 0.95 * k, lerp(qy, py, 0.3) + ny * q * 0.95 * k); x.lineTo(qx + nx * q * 0.42 * k, qy + ny * q * 0.42 * k);
  }
  x.fill(); x.stroke();
  band(-0.56, 0.56); x.fillStyle = ln; x.fill();
  band(-0.48, 0.48); x.fillStyle = P.c; x.fill();
  band(0.12 * up, 0.48 * up); x.fillStyle = P.belly; x.fill();
  band(-0.46 * up, -0.28 * up); x.fillStyle = mixHex(P.c, '#ffffff', 0.45); x.globalAlpha = a * 0.75; x.fill();
  // はらの ふし・うろこ
  x.globalAlpha = a * 0.5; x.lineWidth = 0.7; x.strokeStyle = ln; x.beginPath();
  for (let i = 1; i < n - 1; i++) { const q = W1(i / (n - 1)) * up, [nx, ny] = nrm[i], [px, py] = pts[i]; x.moveTo(px + nx * q * 0.12, py + ny * q * 0.12); x.lineTo(px + nx * q * 0.46, py + ny * q * 0.46); x.moveTo(px - nx * q * 0.26, py - ny * q * 0.26); x.lineTo(px - nx * q * 0.05 + ny * q * 0.16, py - ny * q * 0.05 - nx * q * 0.16); }
  x.stroke();
  x.restore();
  if (P.glow) glow(x, head[0], head[1], w * 2.6, P.glow, a * 0.7);
  const hs = (w / 17) * (o.s ?? 1), hr = up < 0 ? ha + PI : ha, ox = DH.x * hs * up, oy = DH.y * hs;
  put(x, dragonHead(P), head[0] + cos(ha) * w * 0.5 + cos(hr) * ox - sin(hr) * oy, head[1] + sin(ha) * w * 0.5 + sin(hr) * ox + cos(hr) * oy, { s: hs, r: hr, sx: up, a });
}
// 道の u0〜u1 だけを とり出し、うねらせる（竜が 道を 進む）
export function crawl(road, u0, u1, amp, waves, ph, n = 26) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const [px, py, an] = along(road, lerp(u0, u1, i / n)), w = sin((i / n) * waves * TAU + ph) * amp * Math.min(1, (n - i) / n * 3 + 0.15);
    out.push([px - sin(an) * w, py + cos(an) * w]);
  }
  return out;
}

// うずの すじ（よこから 見た らせん）。cx … まん中、y0 → y1、半径は 下 r0・上 r1
export function helix(x, cx, y0, y1, r0, r1, t, o = {}) {
  const { n = 3, turns = 1.6, speed = 120, w = 6, cols = ['#1a5ae0', '#4ab8ff', '#e8faff'], a = 1, seed = 0, back: bk = 0 } = o;
  for (let k = 0; k < n; k++) {
    // 前（手前）と 後ろに 分けて かく
    let run = [];
    const flush = () => { if (run.length > 2) ribbon(x, run, w, cols, a * (bk ? 0.5 : 0.95), { over: true, prof: (u) => sin(clamp01(u) * PI) ** 0.6 }); run = []; };
    for (let i = 0; i <= 42; i++) {
      const u = i / 42, b = u * turns * TAU + k * TAU / n + t / speed + seed, r = lerp(r0, r1, u);
      if ((sin(b) < 0) === !!bk) run.push([cx + cos(b) * r + sin(u * 5 + t / 200) * 2, lerp(y0, y1, u) + sin(b) * r * 0.24]);
      else flush();
    }
    flush();
  }
}

// もえる 炎（下の はし base から 上へ のびる 舌。色は 外 → しん）
export function fire(x, cx, base, w, h, t, a = 1, o = {}) {
  if (!(a > 0.01) || !(h > 1)) return;
  const cols = o.cols || ['#c81a0a', '#ff6a1a', '#ffc83a', '#fff6c0'], seed = o.seed || 0, n = o.n || Math.max(3, Math.round(w / 11));
  x.save();
  cols.forEach((col, k) => {
    const q = 1 - k * 0.21, ww = w * (1 - k * 0.13);
    x.globalAlpha = Math.min(1, a * (k ? 0.95 : 0.8)); x.fillStyle = col;
    x.beginPath(); x.moveTo(cx - ww / 2, base);
    for (let i = 0; i < n; i++) {
      const x0 = cx - ww / 2 + (i / n) * ww, x1 = cx - ww / 2 + ((i + 1) / n) * ww, m = (x0 + x1) / 2, mid = 1 - Math.abs((i + 0.5) / n * 2 - 1) ** 2 * 0.55;
      const hh = h * q * mid * (0.72 + 0.28 * sin(t / 62 + i * 2.1 + seed) + 0.12 * sin(t / 31 + i * 4.7)), lean = sin(t / 105 + i * 1.7 + seed) * ww / n * 0.55;
      x.bezierCurveTo(x0 - 1, base - hh * 0.35, m + lean * 0.2 - ww / n * 0.42, base - hh * 0.6, m + lean, base - hh);
      x.bezierCurveTo(m + lean * 0.3 + ww / n * 0.36, base - hh * 0.62, x1 + 1, base - hh * 0.42, x1, base - hh * (i === n - 1 ? 0 : 0.2));
    }
    x.lineTo(cx + ww / 2, base); x.quadraticCurveTo(cx, base + ww * 0.16, cx - ww / 2, base); x.closePath(); x.fill();
  });
  x.restore();
}
