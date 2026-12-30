// 第6部 第2章 第2幕の 空気（地図の air18）。c18-air.js から よぶ ※ ネタバレ注意
//   c19boto 音の 島: 前 … 細かい 金の つぶが、落ちずに うかぶ／後（c19b_m_shizuka）… 白い つぶが、風で 横へ
//   c19bkemuri 夕けむりの 島: 前 … だいだい色の、低い けむりが ゆっくり 流れる（宿の 中は 無し）／後（c19b_m_hare）… 無し
//   c19byado 宿: 湯気。[[x, y]…] なべの 口の マス。火を 落とした 後（c19b_m_k4）から 晴れるまでは 出ない
//   1コマに 小さな 絵 十数まいまで。点めつ しない（どれも 3秒 いじょうで ゆっくり）
import { hash2 } from '../../shared/rng.js';
import { makeCanvas } from './pixel.js';
import { C19B_MARK as K } from '../../shared/maps/c19b-names.js';
const H = (i, j, s) => hash2(i, j, 1960 + s), { sin, cos, floor, min, PI } = Math, memo = new Map(), art = (k, w, h, fn) => { let c = memo.get(k); if (!c) { memo.set(k, (c = makeCanvas(w, h))); fn(c.getContext('2d'), w, h); } return c; };
const soft = (rgb) => art(`s${rgb}`, 64, 64, (g) => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},0.5)`); q.addColorStop(0.5, `rgba(${rgb},0.2)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); });
// つぶ 9こを 1まいに（1こずつ 描かない）
const grains = (rgb, core) => art(`g${rgb}`, 96, 96, (g) => { for (let i = 0; i < 9; i++) { const x = 10 + H(i, 1, 1) * 76, y = 10 + H(i, 2, 1) * 76, r = 1.4 + H(i, 3, 1) * 1.8, q = g.createRadialGradient(x, y, 0, x, y, r * 3); q.addColorStop(0, `rgba(${rgb},0.55)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(x - r * 3, y - r * 3, r * 6, r * 6); g.fillStyle = core; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.7, y); g.lineTo(x, y + r); g.lineTo(x - r * 0.7, y); g.closePath(); g.fill(); } });
// けむりの 帯: 低い、よこに 長い かたまり
const band = () => art('band', 192, 64, (g) => { for (let i = 0; i < 22; i++) { const u = (i + 0.5) / 22, x = 22 + u * 148, y = 36 - sin(u * PI) * 9 + (H(i, 5, 2) - 0.5) * 12, r = 12 + sin(u * PI) * 14, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(250,196,140,0.26)'); q.addColorStop(1, 'rgba(240,170,110,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } });
const seen = (f, p, w, h) => p.x > -w && p.x < f.vw + w && p.y > -h && p.y < f.vh + h;
// 画面の まわりの 大きな マス目に、絵を 1まいずつ。L … 目の 大きさ
const field = (f, ctx, P, n, L, fn) => { const op = ctx.globalAlpha, bx = floor(f.me.x / L), by = floor(f.me.y / L); let i = 0; for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1 && i < n; k++) { const gx = bx + k, gy = by + j, r = fn(gx * L + H(gx, gy, 5) * L, gy * L + H(gx, gy, 6) * L, H(gx, gy, 7)); if (!r) continue; const p = P(r.x, r.y), w = r.w * p.k, h = r.h * p.k; if (!seen(f, p, w, h)) continue; ctx.globalAlpha = op * r.a; ctx.drawImage(r.img, p.x - w / 2, p.y - h / 2 - (r.up || 0) * p.k, w, h); i++; } ctx.globalAlpha = op; };
export function drawAir19b(f, ctx, P, t, o) {
  if (o.c19boto) { const on = !!f.hasFlag(K.shizuka); if (!on) field(f, ctx, P, 9, 6, (x, y, h) => ({ x: x + sin(t * 0.22 + h * 6) * 0.7, y: y + cos(t * 0.17 + h * 9) * 0.4, w: 4.4, h: 4.4, up: 1.6, a: 0.5 + 0.3 * sin(t * 0.5 + h * 6.28), img: grains('255,206,110', '#fff2c0') }));
    else field(f, ctx, P, 9, 7, (x, y, h) => { const u = (t * (0.13 + h * 0.05) + h) % 1; return { x: x + (u - 0.5) * 9, y: y + sin(u * 6.28 + h * 6) * 0.5, w: 4.6, h: 3.4, up: 1.2, a: 0.8 * min(1, u * 5, (1 - u) * 5), img: grains('255,255,255', '#ffffff') }; }); }
  if (o.c19bkemuri && !f.map.roomOn19 && !f.hasFlag(K.hare)) field(f, ctx, P, 8, 9, (x, y, h) => { const u = (t * (0.018 + h * 0.01) + h) % 1; return { x: x + (u - 0.5) * 8, y, w: 12 + h * 5, h: 3.8 + h * 1.4, a: 0.85 * min(1, u * 4, (1 - u) * 4), img: band() }; });
  if (o.c19byado && Array.isArray(o.c19byado) && (!f.hasFlag(K.k4) || f.hasFlag(K.hare))) { const op = ctx.globalAlpha; o.c19byado.slice(0, 3).forEach(([x, y], j) => { for (let i = 0; i < 4; i++) { const u = (t / 5.2 + i / 4 + j * 0.13) % 1, p = P(x + sin(u * 5 + i) * 0.16, y), s = (0.7 + u * 1.7) * p.k; if (!seen(f, p, s, s * 4)) continue; ctx.globalAlpha = op * 0.75 * min(1, u * 5) * (1 - u); ctx.drawImage(soft('255,252,244'), p.x - s / 2, p.y - (0.6 + u * 2.4) * p.k - s / 2, s, s); } }); ctx.globalAlpha = op; }
}
