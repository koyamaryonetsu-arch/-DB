// 第6部 第1章 第1幕（第173回 土地の 係）: 帰らずの 嵐の かべ。東の 海（地図 sea）の はしに 見える、灰色の 風の 布 ※ ネタバレ注意
//   ・地図の wall18: { x かべの 立つ 列（地図の 外）, flag 見え始める 印 }（maps/c18a.js の attachC18a が 足す。旗が 閉じて いる 間は ない）
//   ・きまり: 絵は 地図の 東の はし（x = map.w）より 外にだけ かく。中の 島・宝・印・人・船には 1点も かからない（test/c18a-wall.test.js）
//   ・東の はしへ 近づくほど 大きく 見え、すじは 上へ 流れる。中を、船・屋根・かさ・凧・ドアが 流れて いる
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
const on18 = (f) => { const w = f.map?.wall18; return w && (!w.flag || f.hasFlag(w.flag)) ? w : null; };
export const wallPad18 = (f) => (on18(f) ? 6 : 0); // 2D: カメラが 東の はしの 外を 何マス 見せるか（はしに いる 時だけ 出る）
// 世界の たての 線 x は、画面でも まっすぐな 線（2.5D も）。画面の 高さ y での よこの 位置を かえす
export function lineAt18(P, x, my) { const a = P(x, my - 5), b = P(x, my + 3), m = (b.x - a.x) / (b.y - a.y || 1); return (y) => a.x + (y - a.y) * m; }
export function drawWall18(f, ctx, P) {
  const w = on18(f); if (!w) return;
  const vw = f.vw, vh = f.vh, guard = lineAt18(P, f.map.w, f.me.y); if (Math.min(guard(0), guard(vh)) >= vw) return;
  const t = f.time / 1000, k0 = P(w.x, f.me.y).k, foot = lineAt18(P, w.x, f.me.y), N = 18, was = ctx.globalAlpha, near = ez(1 - (w.x - f.me.x) / 16);
  ctx.save(); ctx.beginPath(); ctx.moveTo(guard(0), 0); ctx.lineTo(guard(vh), vh); ctx.lineTo(Math.max(vw, guard(vh)) + 9, vh); ctx.lineTo(Math.max(vw, guard(0)) + 9, 0); ctx.closePath(); ctx.clip(); ctx.lineCap = ctx.lineJoin = 'round';
  const E = []; for (let i = 0; i <= N; i++) { const v = i / N, y = vh * (v * 1.1 - 0.05); E.push([foot(y) + (0.45 + Math.sin(v * 7 + t * 0.45) * 0.3 + Math.sin(v * 17 - t * 0.8) * 0.13) * k0, y]); }
  const gx = guard(vh / 2), gm = (guard(vh) - guard(0)) / vh, sh = ctx.createLinearGradient(gx, vh / 2, gx + k0 * 1.6 / (1 + gm * gm), vh / 2 - k0 * 1.6 * gm / (1 + gm * gm)); sh.addColorStop(0, 'rgba(40,48,60,0)'); sh.addColorStop(1, 'rgba(40,48,60,0.5)'); ctx.fillStyle = sh; ctx.fillRect(Math.min(guard(0), guard(vh)) - 2, 0, vw + 40, vh); // 外の 海に おちる かげ
  for (let i = 0; i < 12; i++) { const u = (t * (0.24 + R(i, 1) * 0.2) + R(i, 2)) % 1, e = E[1 + Math.floor(R(i, 3) * (N - 2))], x = e[0] - k0 * 1.4 * (1 - u), l = k0 * (0.3 + u * 0.6); ctx.strokeStyle = `rgba(234,240,240,${0.6 * Math.sin(u * Math.PI)})`; ctx.lineWidth = Math.max(1, k0 * 0.05); ctx.beginPath(); ctx.moveTo(x - l, e[1] + k0 * 0.1); ctx.lineTo(x, e[1]); ctx.stroke(); }
  ctx.save(); ctx.beginPath(); ctx.moveTo(vw + 60, -20); ctx.lineTo(E[0][0], -20); E.forEach((p, i) => { const q = E[Math.min(N, i + 1)]; ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }); ctx.lineTo(E[N][0], vh + 20); ctx.lineTo(vw + 60, vh + 20); ctx.closePath();
  for (let i = 3; i > 0; i--) { ctx.strokeStyle = 'rgba(40,48,60,0.16)'; ctx.lineWidth = k0 * 0.5 * i; ctx.stroke(); }
  const X = E[N >> 1][0], g = ctx.createLinearGradient(X, 0, X + k0 * 9, 0); g.addColorStop(0, '#a6acae'); g.addColorStop(0.16, '#8c9298'); g.addColorStop(0.6, '#6a717b'); g.addColorStop(1, '#4e5560'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
  for (let i = 0; i < 26; i++) { // ひだ: 上へ 流れる 筋
    const o = (R(i, 11) * 10 - 2) * k0, a = 0.08 + R(i, 12) * (0.12 + near * 0.1), s = R(i, 13) * 6; ctx.strokeStyle = i & 1 ? `rgba(50,56,68,${a})` : `rgba(214,218,214,${a})`; ctx.lineWidth = k0 * (0.14 + R(i, 14) * 0.5); ctx.beginPath(); for (let j = 0; j <= 10; j++) { const v = j / 10; ctx.lineTo(X + o + Math.sin(v * 5 + s - t * 0.7) * k0 * 0.6 + v * k0 * 0.8, vh * (1.05 - v * 1.1)); } ctx.stroke();
  }
  for (let i = 0; i < 10; i++) { const v = (R(i, 21) + t * (0.05 + R(i, 22) * 0.05)) % 1, x = X + (0.8 + R(i, 23) * 7) * k0 + Math.sin(v * 7 + i) * k0 * 0.5; if (x > vw + 40) continue; ctx.save(); ctx.globalAlpha = (0.5 + R(i, 24) * 0.4); ctx.translate(x, vh * (1.12 - v * 1.24)); ctx.rotate(t * (R(i, 25) - 0.5) * 1.3 + i * TAU / 5); THING[i % 5](ctx, k0 * (0.4 + R(i, 26) * 0.4)); ctx.restore(); }
  ctx.restore(); ctx.restore(); ctx.globalAlpha = was;
}
