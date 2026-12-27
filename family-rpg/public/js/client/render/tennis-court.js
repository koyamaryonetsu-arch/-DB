// テニス（家族ダンジョン 4つ目の 扉）の コートの 絵: 見え方（makeView）・コート 5種と 奥の 景色・ネット・落ちる 印
//   ざひょう … 横 x -5〜5・たて y 手前 -11 〜 奥 11・ネット y = 0・高さ z（マス）。時こく t は ミリ秒。ゲームの 状態は 変えない
export const COURTS = [null, { id: 'grass', name: '草原の村のコート' }, { id: 'shore', name: '夕なぎの浜辺' }, { id: 'ruin', name: '月夜の遺跡' }, { id: 'ice', name: '白い峰の氷の庭' }, { id: 'sky', name: '雲海の闘技場' }];
export const NET_H = 0.9;
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

// 手前の 後ろ上から 奥を 見る 目（遠くが 小さい）。safe … 点数・ボタンに かくれる ふち（px）
export function makeView(w, h, { portrait = h > w, safe = {} } = {}) {
  const S = { top: 0, bottom: 0, left: 0, right: 0, ...safe }, aw = w - S.left - S.right, ah = h - S.top - S.bottom;
  const Y0 = -11.6, Y1 = 11, ratio = portrait ? 0.6 : 0.56; // 奥の 線が 手前の 何ばいか
  const yN = h - S.bottom - Math.max(6, ah * 0.015), yF = S.top + ah * (portrait ? 0.24 : 0.3); // 手前・奥の 線の 画面の 高さ（上は ボスと 空）
  const len = Y1 - Y0, half = portrait ? 5.5 : 5.9;
  const at = (th, wide) => { const c = Math.cos(th), s = Math.sin(th), a = len * c * ratio / (1 - ratio), F = (wide / 2 / half) * a; return { c, s, a, F, dy: F * ((len * s) / (a + len * c)) }; }; // 手前の 線から 奥の 線までの 高さ（まん中の 目で）
  let wide = aw * (portrait ? 0.985 : 0.8), lo = 0.12, hi = 1.45;
  const want = yN - yF;
  if (at(hi, wide).dy < want) lo = hi; else for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (at(m, wide).dy < want) lo = m; else hi = m; }
  let q = at(lo, wide); if (q.dy > want) { wide *= want / q.dy; q = at(lo, wide); }
  const { c, s, a, F } = q, cx = S.left + aw / 2;
  const V = {
    w, h, portrait, safe: S, cx, k: F / a,
    // マス → 画面 [px, py, 1マスの 大きさ px]
    pt(x, y, z = 0) { const g = y - Y0, d = Math.max(0.5, a + g * c - z * s), u = F / d; return [cx + x * u, yN - (g * s + z * c) * u, u]; },
    // 画面 → 地面の マス
    ground(px, py) { const v = (yN - py) / F, g = (v * a) / Math.max(1e-4, s - v * c); return [((px - cx) * (a + g * c)) / F, g + Y0]; },
    tilt: s, // 地面の 丸が どれだけ つぶれるか（上から見る ほど 1）
    top: yF,
  };
  V.key = [w, h, Math.round(F), Math.round(a * 10), Math.round(s * 1000), Math.round(cx), Math.round(yN)].join();
  return V;
}

export function drawCourt(ctx, V, { star = 1, t = 0, mode = 'vs', shape = {} } = {}) {
  const half = shape.half || 5, C = ['#5c9a4a', '#5c9a4a', '#d8b070', '#5c5478', '#a8cce4', '#cfc6b4'][star];
  ctx.fillStyle = '#9fc4e0'; ctx.fillRect(0, 0, V.w, V.h);
  const q = (l, c) => { ctx.fillStyle = c; ctx.beginPath(); for (const p of l) { const [X, Y] = V.pt(...p); ctx.lineTo(X, Y); } ctx.fill(); };
  q([[-20, -14], [20, -14], [20, 16], [-20, 16]], '#3e6b3c'); q([[-half, -11], [half, -11], [half, 11], [-half, 11]], C);
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; for (const l of [[[-half, -11], [half, -11], [half, 11], [-half, 11], [-half, -11]], [[-half, 6], [half, 6]], [[-half, -6], [half, -6]], [[0, -6], [0, 6]]]) { ctx.beginPath(); for (const p of l) { const [X, Y] = V.pt(...p); ctx.lineTo(X, Y); } ctx.stroke(); }
  for (const [x, y, r] of shape.ice || []) { const [X, Y, u] = V.pt(x, y); ctx.fillStyle = 'rgba(200,240,255,.7)'; ctx.beginPath(); ctx.ellipse(X, Y, r * u, r * u * V.tilt, 0, 0, 7); ctx.fill(); }
}
export function drawNet(ctx, V) {
  const a = V.pt(-5.6, 0, 0), b = V.pt(5.6, 0, 0), c = V.pt(5.6, 0, NET_H), d = V.pt(-5.6, 0, NET_H);
  ctx.fillStyle = 'rgba(30,30,50,.35)'; ctx.beginPath(); for (const p of [a, b, c, d]) ctx.lineTo(p[0], p[1]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(d[0], d[1] - 2, c[0] - d[0], 4);
}
// 打つ 場所の 印。u=1 が ちょうど よい 時こく（1.3 くらいまで 行く 事が ある）
export function drawMark(ctx, V, { x, y, u = 0, mine = false, just = false }) {
  const [X, Y, k] = V.pt(x, y), r = 0.7 * k; ctx.lineWidth = 3; ctx.strokeStyle = just ? '#ffe45c' : mine ? '#ff5a3c' : '#ffffff';
  for (const q of [1, 1 + 2 * (1 - cl(u))]) { ctx.beginPath(); ctx.ellipse(X, Y, r * q, r * q * V.tilt, 0, 0, 7); ctx.stroke(); }
}
