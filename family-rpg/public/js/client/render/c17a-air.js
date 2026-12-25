// 第5部 第3章（第159回）の 空気: 上の すきまから さす 光の すじ・光の つぶ。field.js の drawWeather から、2D と 2.5D で おなじ 物を 上に かさねる
//   ・地図の air17: { shafts: 1, motes: 1, tint: 'r,g,b' } が ある 時だけ。光の すじの 場所は 地図の マスで きまる（歩いても ついて こない）
//   ・かく 回数: すじ 8 ＋ つぶ 26 まで（どれも 小さな 絵 1まい。重い きかいでは へらす）
import { hash2 } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';
import { T } from '../../shared/tiles.js';
import { ringNow, ringGlow, ringDim } from './c17a-ring.js';
import { white17 } from '../../shared/maps/c17b-names.js';

const H = (i, j, s) => hash2(i, j, 1590 + s), mod = (a, n) => ((a % n) + n) % n, CX = 9, CY = 7, arts = new Map();
function art(tint) {
  if (arts.has(tint)) return arts.get(tint);
  const beam = makeCanvas(64, 128), g = beam.getContext('2d'), im = g.createImageData(64, 128), [r, a, b] = tint.split(',').map(Number);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 64; x++) { // 右上から 左下へ。上と 横の はしは とけて 消える
    const v = y / 127, c = 45 - v * 26, w = 9 + v * 6, d = Math.abs(x - c) / w, k = d < 1 ? (1 - d * d) ** 2 : 0, i = (y * 64 + x) * 4, e = Math.min(1, v * 2.6) * Math.min(1, (1 - v) * 7), st = 0.8 + 0.2 * Math.sin((x - c) * 1.1);
    im.data[i] = r; im.data[i + 1] = a; im.data[i + 2] = b; im.data[i + 3] = 255 * k * e * st;
  }
  g.putImageData(im, 0, 0);
  const pool = makeCanvas(64, 32), q = pool.getContext('2d'); q.scale(1, 0.5); const z = q.createRadialGradient(32, 32, 2, 32, 32, 32); z.addColorStop(0, `rgba(${tint},0.9)`); z.addColorStop(0.55, `rgba(${tint},0.5)`); z.addColorStop(1, `rgba(${tint},0)`); q.fillStyle = z; q.fillRect(0, 0, 64, 64);
  const dot = makeCanvas(16, 16), h = dot.getContext('2d'), y = h.createRadialGradient(8, 8, 0.5, 8, 8, 8); y.addColorStop(0, 'rgba(255,255,240,1)'); y.addColorStop(0.3, `rgba(${tint},0.8)`); y.addColorStop(1, `rgba(${tint},0)`); h.fillStyle = y; h.fillRect(0, 0, 16, 16);
  const o = { beam, pool, dot }; arts.set(tint, o); return o;
}
const LISTS = new WeakMap(), TREE = new Set([T.C17A_TREE, T.C17A_TRUNK]);
function trees(m) { let l = LISTS.get(m); if (!l) { l = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (TREE.has(m.tiles[y * m.w + x])) l.push({ x: x + 0.5, y: y + 0.86 }); LISTS.set(m, l); } return l; }
const LIT = new WeakMap(), GL = { [T.C17A_LAMP]: [3.8, 0.8], [T.C17A_STONE]: [1.9, 0.4], [T.C17A_LINES]: [1.6, 0.16] };
function lights(m) { let l = LIT.get(m); if (!l) { l = []; for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) { const g = GL[m.tiles[y * m.w + x]]; if (g) l.push({ x: x + 0.5, y: y + 0.9, r: g[0], a: g[1] }); } LIT.set(m, l); } return l; }
export function drawAir17(f, ctx, P, flat) {
  const o = f.map?.air17; if (!o) return;
  const pale = white17(f.map, (k) => f.hasFlag?.(k)); // 第2幕の あと: 空が 白い（お日様が 無い ので、金色の 光は 白い やわらかい 光に）
  const A = art(pale ? '232,240,240' : o.tint || '255,240,190'), Q = f.skyFx?.quality ?? 1, t = f.time, cx = f.me.x, cy = f.me.y, vw = f.vw, vh = f.vh, was = ctx.imageSmoothingEnabled, op = ctx.globalAlpha, ring = ringNow(f);
  ctx.imageSmoothingEnabled = true;
  // 部屋: うすい 橙の かげ → 灯りと 温かい 石の まわりが 明るい → 天井の 穴の 光
  if (o.shade) { ctx.fillStyle = `rgba(${o.shade})`; ctx.fillRect(0, 0, vw, vh); }
  if (o.lamps) { const G = art('255,176,84').pool; for (const q of lights(f.map)) { const p = P(q.x, q.y), z = q.r * p.k; if (p.x + z < 0 || p.x - z > vw || p.y + z < 0 || p.y - z > vh) continue; ctx.globalAlpha = q.a * (0.92 + 0.08 * Math.sin(t / 700 + q.x * 2)); ctx.drawImage(G, p.x - z, p.y - z * 0.5, z * 2, z); } ctx.globalAlpha = op; }
  if (o.spots) { const G = art('255,246,206'); for (const q of o.spots) { const p = P(q.x + 0.5, q.y + 0.6), k = p.k / 16; if (p.x < -60 * k || p.x > vw + 60 * k || p.y < 0 || p.y > vh + 200 * k) continue; ctx.globalAlpha = 0.5 + 0.05 * Math.sin(t / 2100); ctx.drawImage(G.beam, p.x - 24 * k, p.y - 118 * k, 78 * k, 124 * k); ctx.drawImage(G.pool, p.x - 27 * k, p.y - 13 * k, 54 * k, 26 * k); } ctx.globalAlpha = op; }
  // 森が 鳴る 間: 少し くらく して、木ごとに 金色の にじみ（画面の 中の 木だけ。多くて 24）
  const dim = ringDim(ring.t); if (dim > 0.004) { ctx.fillStyle = `rgba(22,34,58,${dim.toFixed(3)})`; ctx.fillRect(0, 0, vw, vh); }
  if (ring.t >= 0) {
    const G = art('255,206,96').dot; let n = 0; for (const q of trees(f.map)) {
      if (Math.abs(q.x - cx) > 16 || Math.abs(q.y - cy) > 20 || n >= 24) continue; const g = ringGlow(ring.t, Math.hypot(q.x - ring.x, q.y - ring.y)); if (g < 0.05) continue;
      const p = flat ? P(q.x, q.y) : P(q.x, q.y, 3.2); if (flat) p.y -= 3.2 * p.k; const z = 7.4 * p.k * (0.9 + g * 0.2); if (p.x + z < 0 || p.x - z > vw || p.y + z < 0 || p.y - z > vh) continue;
      n++; ctx.globalAlpha = g * 0.5; ctx.drawImage(G, p.x - z / 2, p.y - z / 2, z, z); for (let i = 0; i < 2; i++) { const a = H(q.x, q.y, 20 + i) * 6.28 + ring.t * 0.5, r = (1.2 + H(q.x, q.y, 24 + i) * 1.6) * p.k, s = 0.5 * p.k; ctx.globalAlpha = g * 0.9; ctx.drawImage(A.dot, p.x + Math.cos(a) * r - s / 2, p.y + Math.sin(a) * r * 0.7 - s / 2, s, s); }
    }
  }
  if (o.shafts && !f.actors?.has?.('white17')) { // 白い 空の 大きな 絵の 間は、光の すじを 出さない
    let n = 0; const N = Math.ceil(8 * Q), X = Math.floor(cx / CX), Y = Math.floor(cy / CY);
    for (let j = 1; j >= -2; j--) for (let i = -2; i <= 2 && n < N; i++) {
      const a = X + i, b = Y + j, x = (a + 0.2 + H(a, b, 1) * 0.6) * CX, y = (b + 0.2 + H(a, b, 2) * 0.6) * CY; if (H(a, b, 3) < 0.34 || x < 1 || y < 1 || x > f.map.w - 1 || y > f.map.h - 1) continue;
      const p = P(x, y), k = p.k / 16, w = 70 * k, h = (flat ? 118 : 104) * k; if (p.x + w < 0 || p.x - w > vw || p.y < 0 || p.y - h > vh) continue;
      const glow = ring.t < 0 ? 0 : ringGlow(ring.t, Math.hypot(x - ring.x, y - ring.y)); n++;
      ctx.globalAlpha = (0.34 + 0.07 * Math.sin(t / 2600 + a * 1.9 + b)) * (1 + glow * 0.8); ctx.drawImage(A.beam, p.x - w * 0.3, p.y - h, w, h); ctx.globalAlpha *= 0.8; ctx.drawImage(A.pool, p.x - 24 * k, p.y - 13 * k, 48 * k, 24 * k);
    }
  }
  if (o.motes) {
    const N = Math.round(26 * Q), RX = 22, RY = 18; for (let i = 0; i < N; i++) {
      const T0 = 7000 + H(i, 1, 5) * 5000, u = mod(t / T0 + H(i, 1, 6), 1), x = cx - RX / 2 + mod(H(i, 1, 7) * RX - cx + u * 1.6 + Math.sin(u * 7 + i) * 0.3, RX), y = cy - RY * 0.6 + mod(H(i, 1, 8) * RY - cy, RY), up = 0.5 + H(i, 1, 9) * 2 + Math.sin(u * 5 + i) * 0.3, p = flat ? P(x, y) : P(x, y, up); if (flat) p.y -= up * p.k;
      if (p.x < -8 || p.x > vw + 8 || p.y < -8 || p.y > vh + 8) continue; const z = (i % 4 ? 2.6 : 4.4) * p.k / 16; ctx.globalAlpha = Math.sin(Math.PI * u) * 0.85; ctx.drawImage(A.dot, p.x - z / 2, p.y - z / 2, z, z);
    }
  }
  ctx.globalAlpha = op; ctx.imageSmoothingEnabled = was;
}
