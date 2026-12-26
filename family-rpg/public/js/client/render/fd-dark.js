// 夜の遊園地（おいかけっこの森 ★4）の 暗さ。場面が 送る dk（world/qv-scenes-fd-night.js の dark）を 読む
//   dk … { a 暗さ 0〜1, me 自分の まわり（マス）, ot ほかの 人の まわり, l: [[x, y, 広さ, 高さ, だれの 所か（sid）・どの 物の 所か（'boss'）]], e: [[x, y, 追って いるか, id]] 暗がりの 赤い 目 }
//   画面と 同じ 大きさの darkCanvas を 1枚 使い回す（丸は 多くても 10こ ほど）
import { fdProp } from './fd-props.js';
const ctxOf = (c) => c.getContext('2d'), FACE_Y = 10;
function paint(f, ctx, P) { // P(x, y, 高さ) → { x, y, k（1マスの ドット） }
  const q = f.qs.dk, d = f.darkCanvas, x = ctxOf(d), t = f.time || 0, fl = 1 + Math.sin(t / 90) * 0.025 + Math.sin(t / 37) * 0.012;
  x.globalCompositeOperation = 'source-over';
  x.clearRect(0, 0, d.width, d.height);
  x.fillStyle = `rgba(4, 3, 16, ${q.a})`;
  x.fillRect(0, 0, d.width, d.height);
  x.globalCompositeOperation = 'destination-out';
  const light = (p, r, a = 1, core = 0.35) => { const g = x.createRadialGradient(p.x, p.y, r * core, p.x, p.y, r); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.7, `rgba(0,0,0,${a * 0.55})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(p.x - r, p.y - r, r * 2, r * 2); };
  const warm = [];
  { const p = P(f.me.x, f.me.y, 0.5); light(p, q.me * p.k, 0.8); }
  if (q.ot) for (const o of f.others.values()) { const p = P(o.x, o.y, 0.5); light(p, q.ot * p.k, 0.7); }
  for (const [lx, ly, r, z, on] of q.l || []) {
    const id = String(on || ''), o = !on ? null : on === f.game.sid ? f.me : f.others.get(on) || f.qs.objs.get(id) || null;
    const p = P(o?.x ?? lx, o?.y ?? ly, z);
    light(p, r * p.k * fl, 1, 0.5);
    warm.push([p, r * p.k * 0.95]);
  }
  x.globalCompositeOperation = 'source-over';
  ctx.drawImage(d, 0, 0);
  // ちょうちんの 色
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [p, r] of warm) { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, 'rgba(255,130,50,0.17)'); g.addColorStop(1, 'rgba(255,90,30,0)'); ctx.fillStyle = g; ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2); }
  // 暗がりの 赤い 目（鬼。明かりの 外では 目だけ 見える。なめらかに うごかす）
  const E = f.fdEyes ||= new Map(), now = new Set();
  for (const [ex, ey, hot, id] of q.e || []) {
    const o = E.get(id), e = o && Math.hypot(o.x - ex, o.y - ey) < 3 ? o : { x: ex, y: ey };
    e.x += (ex - e.x) * 0.18; e.y += (ey - e.y) * 0.18; E.set(id, e); now.add(id);
    const p = P(e.x, e.y, 2.05), k = p.k * (hot ? 1.35 : 1), blink = (t + ex * 40) % 3600 < 110 ? 0.15 : 1;
    for (const sd of [-1, 1]) {
      const cx = p.x + sd * k * 0.24, g = ctx.createRadialGradient(cx, p.y, 0, cx, p.y, k * 0.55);
      g.addColorStop(0, `rgba(255,50,20,${hot ? 0.75 : 0.5})`); g.addColorStop(1, 'rgba(255,20,0,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - k * 0.55, p.y - k * 0.55, k * 1.1, k * 1.1);
      ctx.fillStyle = '#ff6a3a'; ctx.beginPath(); ctx.moveTo(cx - sd * k * 0.15, p.y + k * 0.07 * blink); ctx.lineTo(cx + sd * k * 0.17, p.y - k * 0.13 * blink); ctx.lineTo(cx + sd * k * 0.08, p.y + k * 0.1 * blink); ctx.fill();
    }
  }
  for (const id of E.keys()) if (!now.has(id)) E.delete(id);
  ctx.restore();
}
// ★5 あらしの森: 雨と 雷（dk.rain … 数が 変わると 光る）。雨は 画面の 上に かく（54本。1回の stroke で）
export function drawFdRain(f, ctx) {
  const q = f.qs?.dk, v = f.fdRain ||= { n: 0, t: -1e9 }, t = f.time || 0, W = f.vw, H = f.vh;
  if (!q?.rain) return;
  if (v.n && q.rain !== v.n) v.t = t;
  v.n = q.rain;
  const e = t - v.t;
  ctx.save();
  if (e < 420 && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches)) { ctx.fillStyle = `rgba(214,226,255,${e < 90 ? 0.34 : e < 160 ? 0.08 : 0.24 * (1 - (e - 160) / 260)})`; ctx.fillRect(0, 0, W, H); }
  ctx.strokeStyle = 'rgba(176,200,232,0.34)'; ctx.lineWidth = 0.6; ctx.beginPath();
  for (let i = 0; i < 54; i++) { const s = 0.36 + (i % 5) * 0.05, y = ((i * 71.3 + t * s) % (H + 30)) - 20, x = (((i * 47.7 - t * s * 0.28) % (W + 30)) + W + 30) % (W + 30) - 10, l = 8 + (i % 4) * 2; ctx.moveTo(x, y); ctx.lineTo(x - l * 0.28, y + l); }
  ctx.stroke();
  ctx.restore();
}
export const drawFdDark3D = (f, ctx, P) => paint(f, ctx, P);
export const drawFdDark2D = (f, camX, camY) => paint(f, f.ctx, (x, y, h = 0) => ({ x: x * 16 - camX, y: (y - h) * 16 - camY, k: 16 }));
// 止まれ！の 像の 顔: 像の 頭が 画面の 外（上）に ある 間は、画面の 上に 丸い 窓で 顔を 出す（どこに いても、見て いるか どうか わかる）
//   ctx の ざひょうは 画面（vw×vh）。たて持ちは 札と ボタンの 下、横持ちは 上の まん中
export function drawFdFace(f, ctx, P) {
  const o = f.qs.objs.get('st');
  if (!o || !o.s.startsWith('fd_n_st_')) return;
  const land = f.vw > f.vh, top = land ? 4 : f.vh * 0.325, h = P(o.x, o.y, 4.4);
  if (h.y > (land ? 2 : f.vh * 0.2) && h.y < f.vh) return;
  const st = o.s.slice(-1), hot = st === 'w', c = fdProp(o.s, f.time), r = (land ? 17 : 21) * (hot ? 1 + Math.sin(f.time / 90) * 0.03 : 1), x = f.vw / 2, y = top + 21, u = c.res, k = r / 15;
  ctx.save();
  if (hot) { const g = ctx.createRadialGradient(x, y, r * 0.8, x, y, r * 1.6); g.addColorStop(0, 'rgba(255,50,20,0.6)'); g.addColorStop(1, 'rgba(255,30,10,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2, y - r * 2, r * 4, r * 4); }
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = hot ? '#3a0c14' : '#1c1830'; ctx.fill();
  ctx.save(); ctx.clip(); ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, (36 - 15) * u, FACE_Y * u, 30 * u, 30 * u, x - 15 * k, y - 15 * k, 30 * k, 30 * k); // 頭の 所だけ
  ctx.restore();
  ctx.lineWidth = 1.6; ctx.strokeStyle = hot ? '#ff4a2a' : st === 't' ? '#ffd86a' : '#c8c4d8'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
