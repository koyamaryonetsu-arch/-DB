// 第5部 第2章 第1幕「湯けむりの谷」の 空気（第156回）: 湯気・右がわだけの 雪・左がわの 花びら。field.js の drawWeather から、2D と 2.5D で おなじ 物を 上に かさねる
//   ・どこに 何が うかぶかは 場所の 雪の 量（shared/c16a-half.js）で きまる ＝ 雪は 境目より 右にだけ ふる
//   ・湯気の 出る 所: 湯だまり（MILK・CPOOL）・湯気の 口（VENT）・赤い 川の ところどころ（ほのおの 形）と、地図の steam: [{ x, y, r?（大きさ）, k?: 'hot'|'cold', flag?, not? }]
//   ・つぶの 場所は 時こくの 式だけで きまる（覚えて おく 物が 無い ＝ 軽い）。絵は 5まいを 使いまわす。画面の 中の 物だけ かく
//   ・half.air === false … 雪と 花びらは 出さない（洞くつ）
import { T } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';
import { snowAt } from '../../shared/c16a-half.js';
import { makeCanvas } from './pixel.js';

const H = (i, s) => hash2(i, s, 1561), TAU = Math.PI * 2, mod = (a, n) => ((a % n) + n) % n;
let art = null, paper = null, dirty = false;
// 湯気 1かたまり: まるい こぶを かさねて、ふちは やわらかく
function puff(w, h, l, C) {
  const c = makeCanvas(w, h), g = c.getContext('2d');
  for (const [x, y, r] of l) for (const [k, a, col] of [[1.24, 0.2, C[0]], [1, 0.34, C[1]], [0.72, 0.4, C[2]]]) { const q = g.createRadialGradient(x - r * 0.12, y - r * 0.16, r * k * 0.35, x, y, r * k); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.72, `rgba(${col},${a * 0.8})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(x - r * k, y - r * k, r * k * 2, r * k * 2); }
  c.w = w; c.h = h; return c;
}
function arts() {
  if (art) return art;
  const W = ['255,250,244', '255,255,255', '255,255,255'], R = ['255,178,120', '255,206,150', '255,236,196'], a = [];
  a.push(puff(48, 36, [[16, 21, 10], [27, 17, 12], [35, 22, 8], [24, 25, 9]], W), puff(44, 40, [[18, 26, 9], [25, 18, 11], [31, 26, 8], [20, 14, 7]], W));
  a.push(puff(28, 48, [[14, 36, 9], [12, 27, 7.4], [15, 19, 5.6], [12.4, 12, 3.8], [14.6, 7, 2.2]], R)); // 赤い 湯気: ほのおの 形
  const flake = makeCanvas(18, 18), f = flake.getContext('2d'); f.translate(9, 9); f.lineCap = 'round'; for (const [w, c] of [[3.4, 'rgba(120,170,220,0.55)'], [1.7, '#ffffff']]) { f.strokeStyle = c; f.lineWidth = w; f.beginPath(); for (let i = 0; i < 6; i++) { const q = i / 6 * TAU, x = Math.cos(q), y = Math.sin(q); f.moveTo(0, 0); f.lineTo(x * 7, y * 7); for (const d of [-0.7, 0.7]) { f.moveTo(x * 4, y * 4); f.lineTo(x * 4 + Math.cos(q + d) * 2.6, y * 4 + Math.sin(q + d) * 2.6); } } f.stroke(); }
  const petal = ['#ff9a84', '#ffc4d4', '#ffe08c'].map((c) => { const q = makeCanvas(12, 12), g = q.getContext('2d'); g.translate(6, 6); g.rotate(0.7); g.fillStyle = 'rgba(120,40,40,0.35)'; g.beginPath(); g.ellipse(0, 0.6, 5, 3, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(0, 0, 4.4, 2.5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.65)'; g.beginPath(); g.ellipse(-1.2, -0.7, 1.7, 0.8, 0, 0, TAU); g.fill(); return q; });
  return (art = { puffs: a, flake, petal });
}
// 湯気の 出る 所（地図 1まいに 1回 だけ 数える）
const mem = new WeakMap();
function vents(m) {
  let l = mem.get(m); if (l) return l; l = [];
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    const id = m.tiles[y * m.w + x], h = hash2(x, y, 1563);
    if ((id === T.C16A_MILK || id === T.C16A_CPOOL) && h < 0.11) l.push({ x: x + 0.5, y: y + 0.7, r: 1.4 + h * 4, a: 0.7 });
    else if (id === T.C16A_VENT) l.push({ x: x + 0.5, y: y + 0.4, r: 1.1, a: 0.85, fast: 1 }, { x: x + 0.55, y: y + 0.4, r: 0.9, a: 0.7, fast: 1 });
    else if (id === T.C16A_RED && h < 0.15) l.push(h < 0.07 ? { x: x + 0.5, y: y + 0.7, r: 0.85, a: 0.7, k: 'hot' } : { x: x + 0.5, y: y + 0.7, r: 0.8 + h, a: 0.65 }); // 熱い 湯だと 分かる ように 白い 湯気も
  }
  for (const s of m.steam || []) l.push({ r: 1.2, a: 0.75, ...s });
  l.forEach((s, i) => { s.i = i; }); mem.set(m, l); return l;
}
// 夜の 湯: 湯の 中から うすい 桃色の 光・たき火と 灯ろうの 映りこみ（ゆっくり ゆれる）。na … 夜の こさ
let warm = null;
const bathOn = (f, p) => p.art === 'bath' && p.step && !p.cool && (!p.flag || f.hasFlag(p.flag)) && !(p.not && f.hasFlag(p.not));
// 夜の 暗さを ぬく 明かり（field.js の c15Lamps へ）: 湯の よこに 3つ
export function bathLamps(f, P, out) {
  for (const p of f.map.prints || []) if (bathOn(f, p)) { const w = p.w || 7, h = p.h || 5; for (const d of [-0.2, 0, 0.2]) { const q = P(p.x + 0.5 + w * d, p.y + 0.5, 0); out.push({ x: q.x, y: q.y, r: h * 0.4 * q.k, col: [255, 176, 160] }); } }
}
function nightBath(f, ctx, P, na) {
  for (const p of f.map.prints || []) {
    if (!bathOn(f, p)) continue;
    const w = p.w || 7, h = p.h || 5, a = P(p.x + 0.5 - w / 2, p.y + 0.5), b = P(p.x + 0.5 + w / 2, p.y + 0.5), t = P(p.x + 0.5, p.y + 0.5 - h / 2), u = P(p.x + 0.5, p.y + 0.5 + h / 2), W = b.x - a.x, H1 = u.y - t.y, X = (a.x + b.x) / 2, Y = (t.y + u.y) / 2; if (X + W < 0 || X - W > f.vw || Y + H1 < 0 || Y - H1 > f.vh) continue;
    if (!warm) { warm = makeCanvas(64, 64); const g = warm.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 32); q.addColorStop(0, 'rgba(255,170,150,0.7)'); q.addColorStop(0.6, 'rgba(250,130,140,0.9)'); q.addColorStop(0.74, 'rgba(240,120,130,0.3)'); q.addColorStop(1, 'rgba(240,120,130,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }
    const k = Math.min(1, na * 1.6); ctx.save(); ctx.imageSmoothingEnabled = true;
    ctx.globalAlpha = k * (0.42 + Math.sin(f.time / 1700) * 0.04); ctx.drawImage(warm, X - W * 0.5, Y - H1 * 0.5, W, H1);
    ctx.fillStyle = '#ffdc84'; for (const [d, z, n] of [[-0.05, 1, 15], [0.13, 0.55, 11]]) for (let i = 0; i < n; i++) { const v = i / n, x = X + W * (d + Math.sin(f.time / 900 + i * 1.3 + d * 9) * 0.014), r = W * 0.052 * z * (1 - v * 0.6) * (0.62 + 0.38 * Math.sin(f.time / 700 + i * 2.3)); ctx.globalAlpha = k * (0.95 - v * 0.6); ctx.beginPath(); ctx.ellipse(x, Y - H1 * 0.28 + v * H1 * 0.46, r, H1 * 0.014, 0, 0, TAU); ctx.fill(); } // 灯りの 映りこみ
    ctx.restore();
  }
}
export function drawAir16(f, ctx, P, flat, na = 0) {
  const m = f.map; if (!m || (!m.half && !m.steam)) return;
  const A = arts(), Q = f.skyFx?.quality ?? 1, NS = Math.ceil(18 * Q), t = f.time, // Q … 重い きかいでは 1 → 0.6 → 0.32（sky-fx.js の しくみ）
    cx = f.me.x, cy = f.me.y, vw = f.vw, vh = f.vh, at = (x, y, up) => { if (flat) { const p = P(x, y); p.y -= up * p.k; return p; } return P(x, y, up); };
  const was = ctx.imageSmoothingEnabled, op = ctx.globalAlpha;
  if (na > 0.05) nightBath(f, ctx, P, na);
  // 湯気: 2つの かたまりが かわりばんこに のぼって きえる。画面に 18か所まで（近い 物から）
  const wx = flat ? vw / 32 + 2 : 11, up = flat ? vh / 32 + 1 : 14, dn = flat ? vh / 32 + 3 : 8;
  let l = vents(m).filter((s) => Math.abs(s.x - cx) < wx && s.y - cy < dn && cy - s.y < up && (!s.flag || f.hasFlag(s.flag)) && !(s.not && f.hasFlag(s.not)));
  if (l.length > NS) l = l.map((s) => [Math.hypot(s.x - cx, s.y - cy), s]).sort((a, b) => a[0] - b[0]).slice(0, NS).map((q) => q[1]);
  // 湯気は 小さな 紙（せかいの 1ドット = 1画素）に まとめて かいて、かいた 所だけを 1回で のせる（なめらかに ひろげない ＝ 見た目は かわらず 10ばい 軽い）
  const W = Math.ceil(vw), Hh = Math.ceil(vh); if (!paper || paper.width !== W || paper.height !== Hh) paper = makeCanvas(W, Hh);
  const g = paper.getContext('2d'); g.globalAlpha = 1; if (dirty) g.clearRect(0, 0, W, Hh); g.imageSmoothingEnabled = true; let x0 = W, y0 = Hh, x1 = 0, y1 = 0;
  l.forEach((s) => {
    const i = s.i;
    for (const q of [0, 0.5]) {
      const T0 = s.fast ? 2300 : 4200 + H(i, 1) * 1600, u = (t / T0 + H(i, 2) + q) % 1, c = s.k === 'hot' ? A.puffs[2] : A.puffs[(i + (q ? 1 : 0)) & 1];
      const p = at(s.x + Math.sin(u * 3 + i) * 0.22 + u * 0.3, s.y, 0.15 + u * (s.k === 'hot' ? 1.1 : 1.9) * s.r), z = p.k / 16 * s.r * (0.5 + u * 0.75), w = c.w * z, h = c.h * z;
      if (p.x + w < 0 || p.x - w > vw || p.y + h < 0 || p.y - h > vh) continue;
      g.globalAlpha = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.04))) * s.a; g.drawImage(c, p.x - w / 2, p.y - h * 0.7, w, h);
      x0 = Math.min(x0, p.x - w / 2); x1 = Math.max(x1, p.x + w / 2); y0 = Math.min(y0, p.y - h * 0.7); y1 = Math.max(y1, p.y + h * 0.3);
    }
  });
  x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(W, Math.ceil(x1)); y1 = Math.min(Hh, Math.ceil(y1)); dirty = x1 > x0 && y1 > y0;
  if (dirty) { ctx.imageSmoothingEnabled = false; ctx.drawImage(paper, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); }
  ctx.imageSmoothingEnabled = false;
  // 右: 雪の つぶ（7つに 1つは けっしょうの 形）・左: 花びらと 光る 綿毛
  if (m.half && m.half.air !== false) {
    const N = Math.round(90 * Q), RX = 26, RY = 20;
    for (let i = 0; i < N; i++) {
      const h = H(i, 7), T0 = 5200 + H(i, 5) * 4200, u = (t / T0 + H(i, 6)) % 1, x = cx - RX / 2 + mod(H(i, 3) * RX - cx + Math.sin(u * 5 + i) * 0.35, RX), y = cy - RY * 0.62 + mod(H(i, 4) * RY - cy, RY), s = snowAt(m, x, y);
      if (s > 0.25 + h * 0.6) { const p = at(x, y, 6.5 * (1 - u)); if (p.x < -8 || p.x > vw + 8 || p.y < -8 || p.y > vh + 8) continue; ctx.globalAlpha = Math.min(1, (1 - u) * 7) * 0.95; const k = p.k / 16; if (i % 7 === 0) { const z = 7 * k; ctx.drawImage(A.flake, p.x - z / 2, p.y - z / 2, z, z); } else { const z = (i % 3 ? 1 : 1.7) * k; ctx.fillStyle = i % 2 ? '#ffffff' : '#d4e6fa'; ctx.fillRect(p.x - z / 2, p.y - z / 2, z, z); } }
      else if (i % 5 === 0 && s < 0.3) { const p = at(x + u * 1.6, y, 0.6 + Math.sin(u * TAU + i) * 0.3 + (1 - u) * 2.2), z = 4.2 * p.k / 16; if (p.x < -8 || p.x > vw + 8 || p.y < -8 || p.y > vh + 8) continue; ctx.globalAlpha = Math.sin(Math.PI * u); ctx.drawImage(A.petal[i % 3], p.x - z / 2, p.y - z / 2, z, z * (0.5 + 0.5 * Math.abs(Math.sin(t / 300 + i)))); }
    }
  }
  ctx.globalAlpha = op; ctx.imageSmoothingEnabled = was;
}
