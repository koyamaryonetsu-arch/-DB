// 第6部 第1章 第1幕（第173回 土地の 係）: 帰らずの 嵐の かべ。東の 海（地図 sea）の はしに 見える、灰色の 風の 布 ※ ネタバレ注意
//   ・地図の wall18: { x かべの 立つ 列, flag 見え始める 印 }（maps/c18a.js の attachC18a が 足す。旗が 閉じて いる 間は ない）
//   ・下から 上まで つづく 布。すじは 上へ 流れる。近づくほど 高く（手前へ おおいかぶさる）、空と 海が 暗く なる。中を、船・屋根・かさ・凧・ドアが 流れて いる
//   ・見えない 時は 何も しない。見える 時は 1コマに 線 26本 ＋ 物 10こまで。2D と 2.5D で 同じ 絵（field.js の drawAir18 の となり）
import { hash2 } from '../../shared/rng.js';
const R = (i, s) => hash2(i, s, 1759), TAU = Math.PI * 2, ez = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
const poly = (g, l, c) => { g.fillStyle = c; g.beginPath(); for (const p of l) g.lineTo(p[0], p[1]); g.fill(); }, bar = (g, l, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const p of l) g.lineTo(p[0], p[1]); g.stroke(); };
const THING = [
  (g, s) => { poly(g, [[-s, 0], [s * 1.1, -s * 0.16], [s * 0.7, s * 0.4], [-s * 0.72, s * 0.4]], '#4a4442'); bar(g, [[0, 0], [s * 0.05, -s]], s * 0.08, '#5c5450'); poly(g, [[s * 0.06, -s], [s * 0.66, -s * 0.24], [s * 0.06, -s * 0.18]], '#9a9486'); },
  (g, s) => { poly(g, [[-s, s * 0.3], [-s * 0.5, -s * 0.36], [s * 0.7, -s * 0.36], [s, s * 0.3]], '#6e5650'); bar(g, [[-s * 0.7, 0], [s * 0.86, 0]], s * 0.06, '#483a3a'); },
  (g, s) => { g.fillStyle = '#b48a2c'; g.beginPath(); g.arc(0, 0, s * 0.5, Math.PI, 0); g.fill(); bar(g, [[0, 0], [0, s * 0.6]], s * 0.07, '#3c4048'); },
  (g, s) => { poly(g, [[0, -s * 0.6], [s * 0.36, 0], [0, s * 0.6], [-s * 0.36, 0]], '#a4402f'); bar(g, [[0, s * 0.6], [s * 0.2, s], [-s * 0.1, s * 1.4]], s * 0.05, '#8c5a50'); },
  (g, s) => { poly(g, [[-s * 0.3, -s * 0.55], [s * 0.3, -s * 0.55], [s * 0.3, s * 0.55], [-s * 0.3, s * 0.55]], '#46607c'); g.fillStyle = '#d0b074'; g.fillRect(s * 0.12, 0, s * 0.1, s * 0.1); },
];
export function drawWall18(f, ctx, P) {
  const w = f.map?.wall18; if (!w || (w.flag && !f.hasFlag(w.flag))) return;
  const far = w.x - f.me.x; if (far > 24) return; const vw = f.vw, vh = f.vh, t = f.time / 1000, up = ez(1 - (far - 2) / 13), y0 = f.me.y - 13, y1 = f.me.y + 11, N = 16, k0 = P(w.x, f.me.y).k;
  const dim = ez(1 - far / 22) * 0.34; if (dim > 0.01) { const g = ctx.createLinearGradient(0, 0, vw, 0); g.addColorStop(0, `rgba(58,66,78,${dim * 0.45})`); g.addColorStop(1, `rgba(58,66,78,${dim})`); ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh); }
  // はし（根もとの 線）。u … 0 根もと 〜 1 上（近いほど 手前へ のびる）
  const lean = Math.max(0, Math.min(0.4 + up * 4.4, far - 3)) * k0, // 自分には かぶせない
     at = (v, u) => { const y = y0 + (y1 - y0) * v, p = P(w.x + 0.4 * Math.sin(y * 0.5 + t * 0.45) + 0.2 * Math.sin(y * 1.3 - t * 0.8), y); return [p.x - lean * u * (0.8 + 0.2 * Math.sin(y * 0.7 - t * 0.5)), p.y - lean * 0.9 * u, p.k]; };
  const E = []; for (let i = 0; i <= N; i++) E.push(at(i / N, 1)); if (Math.min(...E.map((p) => p[0])) > vw + 40) return;
  const was = ctx.globalAlpha; ctx.lineCap = ctx.lineJoin = 'round';
  // 海の 上の かげと、吸われる 白い 筋
  for (let i = 0; i < 12; i++) { const u = (t * (0.24 + R(i, 1) * 0.2) + R(i, 2)) % 1, y = Math.floor(f.me.y / 3) * 3 + (R(i, 3) - 0.5) * 20, a = P(w.x - 7 * (1 - u), y), b = P(w.x - 7 * (1 - u) - 0.8 - u * 1.6, y + 0.1); ctx.strokeStyle = `rgba(234,240,240,${0.6 * Math.sin(u * Math.PI)})`; ctx.lineWidth = Math.max(1, a.k * 0.05); ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(a.x, a.y); ctx.stroke(); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(vw + 60, -20); ctx.lineTo(E[0][0], -20); E.forEach((p, i) => { const q = E[Math.min(N, i + 1)]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); ctx.lineTo(E[N][0], vh + 20); ctx.lineTo(vw + 60, vh + 20); ctx.closePath();
  for (let i = 3; i > 0; i--) { ctx.strokeStyle = 'rgba(66,74,86,0.12)'; ctx.lineWidth = k0 * 0.55 * i; ctx.stroke(); }
  const X = P(w.x, f.me.y).x - lean, g = ctx.createLinearGradient(X, 0, X + k0 * 9, 0); g.addColorStop(0, '#a6acae'); g.addColorStop(0.16, '#8c9298'); g.addColorStop(0.6, '#6a717b'); g.addColorStop(1, '#4e5560'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  for (let i = 0; i < 26; i++) { // ひだ: 上へ 流れる 筋
    const o = R(i, 11) * 10 * k0, a = 0.08 + R(i, 12) * 0.2, s = R(i, 13) * 6; ctx.strokeStyle = i & 1 ? `rgba(50,56,68,${a})` : `rgba(214,218,214,${a})`; ctx.lineWidth = k0 * (0.14 + R(i, 14) * 0.5); ctx.beginPath(); for (let j = 0; j <= 10; j++) { const v = j / 10; ctx.lineTo(X + o + Math.sin(v * 5 + s - t * 0.7) * k0 * 0.6 + v * k0 * 0.8, vh * (1.05 - v * 1.1)); } ctx.stroke();
  }
  for (let i = 0; i < 10; i++) { const v = (R(i, 21) + t * (0.05 + R(i, 22) * 0.05)) % 1, x = X + (0.8 + R(i, 23) * 7) * k0 + Math.sin(v * 7 + i) * k0 * 0.5; if (x > vw + 40) continue; ctx.save(); ctx.globalAlpha = 0.5 + R(i, 24) * 0.4; ctx.translate(x, vh * (1.12 - v * 1.24)); ctx.rotate(t * (R(i, 25) - 0.5) * 1.3 + i * TAU / 5); THING[i % 5](ctx, k0 * (0.4 + R(i, 26) * 0.4)); ctx.restore(); }
  ctx.restore(); ctx.globalAlpha = was;
}
