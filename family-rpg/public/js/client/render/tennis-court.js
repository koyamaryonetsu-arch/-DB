// テニス（家族ダンジョン 4つ目の 扉）の コートの 絵: 見え方（makeView）・コート 5種と 奥の 景色・ネット・落ちる 印
//   ざひょう … 横 x -5〜5・たて y 手前 -11 〜 奥 11・ネット y = 0・高さ z（マス）。時こく t は ミリ秒。ゲームの 状態は 変えない
import { TAU, sin, cos, cl, mix, ease, rnd, mk, dprOf, lin, ver, rad, glow, poly, ell, line, starPath, store } from './tennis-kit.js';
import { LOOK, TORCH, paintBase, crowd, cloud } from './tennis-scene.js';

export const COURTS = [null, { id: 'grass', name: '草原の村のコート' }, { id: 'shore', name: '夕なぎの浜辺' }, { id: 'ruin', name: '月夜の遺跡' }, { id: 'ice', name: '白い峰の氷の庭' }, { id: 'sky', name: '雲海の闘技場' }];
export const NET_H = 0.9;

// 手前の 後ろ上から 奥を 見る 目（遠くが 小さい）。safe … 点数・ボタンに かくれる ふち（px）・boss … ボス戦（奥の 上を 広く あける）
export function makeView(w, h, { portrait = h > w, safe = {}, boss = false } = {}) {
  const S = { top: 0, bottom: 0, left: 0, right: 0, ...safe }, aw = w - S.left - S.right, ah = h - S.top - S.bottom;
  const Y0 = -11.6, Y1 = 11, ratio = portrait ? 0.6 : 0.56; // 奥の 線が 手前の 何ばいか
  let yN = h - S.bottom - Math.max(6, ah * 0.015), yF = S.top + ah * (portrait ? (boss ? 0.27 : 0.2) : boss ? 0.4 : 0.26); // 手前・奥の 線の 画面の 高さ（上は ボスと 空）
  const len = Y1 - Y0, half = portrait ? 5.5 : 5.9;
  const at = (th, wide) => { const c = Math.cos(th), s = Math.sin(th), a = len * c * ratio / (1 - ratio), F = (wide / 2 / half) * a; return { c, s, a, F, dy: F * ((len * s) / (a + len * c)) }; }; // 手前の 線から 奥の 線までの 高さ（まん中の 目で）
  let wide = aw * (portrait ? 0.985 : 0.8), lo = 0.12; const hi = 1.13; // 真上に 近すぎると、高い 球が 目の 前に 来て しまう
  const want = yN - yF;
  let up = hi; if (at(hi, wide).dy < want) { lo = hi; const r = want - at(hi, wide).dy; yN -= r * 0.35; yF += r * 0.65; } else for (let i = 0; i < 30; i++) { const m = (lo + up) / 2; if (at(m, wide).dy < want) lo = m; else up = m; }
  let q = at(lo, wide); if (q.dy > want + 0.01) { wide *= want / q.dy; q = at(lo, wide); }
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

// ───── コート ─────
const bases = new Map(), kept = store(80);
// 重い 下絵（★と 見え方ごとに 1まい。2まいまで おぼえる）
function base(ctx, V, star) {
  const d = Math.min(dprOf(ctx), Math.sqrt(2.6e6 / (V.w * V.h))), key = `${star}|${V.key}|${d.toFixed(2)}`; let c = bases.get(key); if (c) return c;
  while (bases.size > 1) bases.delete(bases.keys().next().value); bases.set(key, c = paintBase(V, star, d)); return c;
}
const Q = (V, l) => l.map((p) => V.pt(p[0], p[1], p[2] || 0));

// 布の 旗: (X, Y) に つけた 上の 辺から、w × h が ゆれる
function cloth(x, X, Y, w, h, t, c, mark) {
  const s = (q) => sin(t / 420 + q * 2.4) * w * 0.12 * q; x.beginPath(); x.moveTo(X - w / 2, Y); x.lineTo(X + w / 2, Y); for (let i = 1; i <= 5; i++) x.lineTo(X + w / 2 + s(i / 5), Y + h * (i / 5)); x.lineTo(X + s(1), Y + h * 0.84); for (let i = 5; i > 0; i--) x.lineTo(X - w / 2 + s(i / 5), Y + h * (i / 5)); x.closePath();
  x.fillStyle = lin(x, X - w / 2, 0, X + w / 2, 0, c[0], c[1], c[0]); x.fill(); x.strokeStyle = c[2]; x.lineWidth = Math.max(1, w * 0.06); x.stroke(); if (mark) { starPath(x, X + s(0.4), Y + h * 0.42, w * 0.26, 0.45, mark); x.fillStyle = c[2]; x.fill(); }
}
const pole = (x, X, Y, h, w, c) => { x.fillStyle = lin(x, X - w, 0, X + w, 0, c[0], c[1]); x.fillRect(X - w / 2, Y - h, w, h); ell(x, X, Y - h, w * 0.9, w * 0.9, c[0]); };
// ほのお 8コマ（はる だけ）
const fire = (f) => kept(`f${f}`, 64, 96, (x) => { const u = f / 8; glow(x, 32, 58, 32, 'rgba(255,150,50,.9)'); for (const [k, c] of [[1, '#ff6a1e'], [0.72, '#ffb43a'], [0.42, '#fff2b0']]) { x.beginPath(); x.moveTo(32 - 15 * k, 74); const a = sin(u * TAU) * 5, b = sin(u * TAU + 2) * 5; x.bezierCurveTo(32 - 20 * k, 56, 32 - 10 * k + a, 44, 32 + b * k, 74 - 62 * k + cos(u * TAU * 2) * 4); x.bezierCurveTo(32 + 6 * k + a, 46, 32 + 20 * k, 56, 32 + 15 * k, 74); x.quadraticCurveTo(32, 82, 32 - 15 * k, 74); x.fillStyle = c; x.fill(); } });
const torch = (x, V, a, y, t, i) => { const [X, Y, u] = V.pt(a, y), h = u * 1.25; pole(x, X, Y, h, u * 0.15, ['#7a7494', '#2c2844']); poly(x, [[X - u * 0.24, Y - h - u * 0.12], [X + u * 0.24, Y - h - u * 0.12], [X + u * 0.13, Y - h + u * 0.12], [X - u * 0.13, Y - h + u * 0.12]], '#4a4664'); const f = fire(Math.floor(t / 90 + i * 3) % 8); x.drawImage(f, X - u * 0.55, Y - h - u * 1.42, u * 1.1, u * 1.65); };

const MOVE = [null,
  (x, V, t, L, u) => { // 風車・旗・雲の かげ
    const mx = V.w * 0.3, my = L - u * 2.6, s = u * 1.1; poly(x, [[mx - s * 0.42, L - u * 0.7], [mx - s * 0.26, my], [mx + s * 0.26, my], [mx + s * 0.42, L - u * 0.7]], '#efe4cc'); poly(x, [[mx + s * 0.05, L - u * 0.7], [mx + s * 0.05, my], [mx + s * 0.26, my], [mx + s * 0.42, L - u * 0.7]], 'rgba(80,50,60,.25)'); poly(x, [[mx - s * 0.36, my + 1], [mx, my - s * 0.5], [mx + s * 0.36, my + 1]], '#b04a3c');
    x.save(); x.translate(mx, my + s * 0.05); x.rotate(t / 2600); for (let i = 0; i < 4; i++) { x.rotate(TAU / 4); x.fillStyle = '#7a5434'; x.fillRect(-s * 0.03, 0, s * 0.06, s * 1.15); x.fillStyle = '#fff6e0'; x.fillRect(s * 0.03, s * 0.25, s * 0.26, s * 0.86); } x.restore();
    const y = L - u * 2.1, n = Math.max(10, Math.round(V.w / u / 0.9)); x.strokeStyle = '#5a4030'; x.lineWidth = 1.2; x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo((V.w * i) / n, y + sin((i / n) * Math.PI * 3) ** 2 * u * 0.6); x.stroke(); const C = ['#e0503f', '#ffd257', '#4a9ae0', '#f8f4e8', '#58b060']; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n, X = V.w * q, Y = y + sin(q * Math.PI * 3) ** 2 * u * 0.6, w = u * 0.24; poly(x, [[X - w, Y], [X + w, Y], [X + sin(t / 380 + i) * w * 0.5, Y + u * 0.6]], C[i % 5]); }
  },
  (x, V, t, L, u) => { // 光る 波・やしの木・かさ
    const y = L - u * 1.7; x.fillStyle = 'rgba(255,236,170,.75)'; for (let i = 0; i < 26; i++) { const q = rnd(i, 1), Y = y + q * u * 1.35, w = u * (0.3 + q) * (0.4 + 0.6 * Math.abs(sin(t / 700 + i * 2.1))); x.fillRect(V.w * 0.5 + (rnd(i, 2) - 0.5) * u * (1.6 + q * 5) - w / 2, Y, w, Math.max(1, u * 0.05)); }
    x.strokeStyle = 'rgba(255,244,226,.8)'; x.lineWidth = u * 0.09; for (const k of [0, 1]) { const s = (sin(t / 1500 + k * 2) + 1) * u * 0.1; x.beginPath(); for (let X = 0; X <= V.w; X += u) x.quadraticCurveTo(X - u / 2, L - u * (0.42 - k * 0.1) + s, X, L - u * (0.34 - k * 0.1) + s); x.stroke(); }
    for (const [a, s, d] of [[0.17, 1, 1], [0.86, 1.12, -1]]) { const X = V.w * a, h = u * 3.7 * s, w = sin(t / 1300 + a * 9) * u * 0.08, tx = X + d * u * 0.6 + w, ty = L - h; x.lineCap = 'round'; x.strokeStyle = '#5c3a34'; x.lineWidth = u * 0.24; x.beginPath(); x.moveTo(X, L); x.quadraticCurveTo(X - d * u * 0.1, L - h * 0.5, tx, ty); x.stroke(); x.strokeStyle = '#a06a4a'; x.lineWidth = u * 0.1; x.stroke(); for (let i = 0; i < 7; i++) { const g = -Math.PI * 0.98 + (i / 6) * Math.PI * 0.96, q = u * 1.5 * s, ex = tx + cos(g) * q + w * 2, ey = ty + sin(g) * q * 0.55 + u * 0.62; x.fillStyle = i % 2 ? '#2f6a5c' : '#24564e'; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(tx + cos(g) * q * 0.55, ty + sin(g) * q * 0.75 - u * 0.2, ex, ey); x.quadraticCurveTo(tx + cos(g) * q * 0.5, ty + sin(g) * q * 0.3 + u * 0.1, tx, ty + u * 0.12); x.fill(); } }
  },
  (x, V, t) => { for (let i = 0; i < 2; i++) torch(x, V, ...TORCH[i], t, i); const [X, Y, u] = V.pt(0, 15.5); for (const s of [-1, 1]) cloth(x, X + s * u * 3.4, Y - u * 2.6, u * 0.8, u * 1.9, t + s * 300, ['#4a3a86', '#6a58b0', '#c8b070'], 6); },
  (x, V, t, L, u) => { // オーロラが ゆらぐ・旗
    x.save(); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { const w = V.w * 0.9, X = V.w * (0.05 + k * 0.04) + sin(t / 5200 + k * 2) * V.w * 0.08, a = 0.3 + 0.16 * sin(t / 2100 + k * 3); x.globalAlpha = a; x.drawImage(aurora(k), X, L * (0.04 + k * 0.1), w, L * 0.62); } x.restore();
    for (const s of [-1, 1]) { const X = V.cx + s * u * 4.2; pole(x, X, L, u * 2.7, u * 0.11, ['#e8f6ff', '#5a8ab8']); cloth(x, X + s * u * 0.42, L - u * 2.6, u * 0.7, u * 1.3, t + s * 500, ['#b83a4a', '#e06a6a', '#fff2e0'], 6); }
  },
  (x, V, t, L, u) => { // 雲が 流れる・金の 旗
    for (let i = 0; i < 4; i++) { const w = V.w + u * 8, X = ((rnd(i, 3) * w + (t / (90 + i * 30)) * (u / 20)) % w) - u * 4; x.globalAlpha = 0.75; x.drawImage(puff(), X - u * 2, L * (0.3 + i * 0.13), u * 4.4, u * 1.9); } x.globalAlpha = 1;
    for (const s of [-1, 1]) for (const k of [2.6, 5.2]) cloth(x, V.cx + s * u * k, L - u * (2.7 + k * 0.1), u * 0.85, u * 1.7, t + k * 400 + s * 200, ['#8a2f4a', '#c2506a', '#f2cc62'], 8);
  },
];
const aurora = (k) => kept(`au${k}`, 256, 96, (x) => { for (let X = 0; X < 256; X += 2) { const y = 18 + sin(X / 34 + k * 2) * 12, h = 50 + sin(X / 13 + k) * 14, a = sin((X / 256) * Math.PI); x.fillStyle = ver(x, y, y + h, `rgba(${['110,255,206', '140,176,255'][k]},0)`, [0.25, `rgba(${['110,255,206', '140,176,255'][k]},${0.55 * a})`], [1, 'rgba(110,200,255,0)']); x.fillRect(X, y, 2, h); } });
const puff = () => kept('puff', 220, 96, (x) => cloud(x, 110, 60, 44, '#ffffff', '#cdd2ee'));

// 大技の 空（★5）: 昼が 星の 夜に なり、日が かける
const dusk = (V, L) => kept(`dusk${V.key}`, V.w / 2, L / 2 + 2, (x, c) => {
  const w = c.width, h = c.height, r = Math.min(w * 0.12, h * 0.26); x.fillStyle = ver(x, 0, h, '#05031a', '#2a0f4a', '#a83a52'); x.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) ell(x, rnd(i, 1) * w, rnd(i, 2) * h * 0.8, 0.4 + rnd(i, 3) * 0.7, 0.4 + rnd(i, 3) * 0.7, `rgba(255,250,230,${0.4 + rnd(i, 4) * 0.6})`);
  const X = w / 2, Y = h * 0.4; glow(x, X, Y, r * 3.2, 'rgba(255,190,90,.95)'); x.save(); x.translate(X, Y); for (let i = 0; i < 24; i++) { x.rotate(TAU / 24); poly(x, [[-r * 0.09, -r * 0.98], [0, -r * (i % 2 ? 1.9 : 1.45)], [r * 0.09, -r * 0.98]], 'rgba(255,220,140,.85)'); } x.restore(); ell(x, X, Y, r * 1.1, r * 1.1, '#fff4c4'); ell(x, X, Y, r, r, '#0c0418');
  for (let i = 0; i < 9; i++) cloud(x, w * (i / 8), h * (0.86 + rnd(i, 5) * 0.12), h * 0.15, '#6a2c5c', '#2c1238');
});

// 地面・奥の 景色・観客まで（ネットは drawNet、人と ボスは その 後）
//   cheer … 観客の もり上がり 0〜1・big … 大技の 間の 空の 変わり方 0〜1（★5）
export function drawCourt(ctx, V, { star = 1, t = 0, mode = 'vs', shape = {}, big = 0, cheer = 0 } = {}) {
  star = cl(Math.round(star), 1, 5); const [, L, u0] = V.pt(0, 15), u = Math.max(u0, Math.min(V.w / 26, L / 7)); void mode;
  ctx.save(); ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.drawImage(base(ctx, V, star), 0, 0, V.w, V.h); MOVE[star](ctx, V, t, L, u);
  if (big > 0 && star === 5) { ctx.globalAlpha = ease(big); ctx.drawImage(dusk(V, L), 0, 0, V.w, L - u * 0.7); ctx.fillStyle = 'rgba(26,6,52,.52)'; ctx.fillRect(0, L - u * 0.7, V.w, V.h - L + u); ctx.globalAlpha = 1; }
  crowd(ctx, V, star, t, cheer);
  if (star === 3) for (let i = 2; i < 6; i++) torch(ctx, V, ...TORCH[i], t, i);
  if (shape.half && shape.half < 4.98) narrow(ctx, V, star, t, shape.half);
  for (const q of shape.ice || []) slip(ctx, V, q, t);
  if (star === 4) snow(ctx, V, t, shape.wind);
  if (shape.wind && Math.hypot(...shape.wind) > 0.05) gust(ctx, V, t, shape.wind);
  ctx.restore();
}
// コートが せまく なる: 外がわは われて 落ちた 所。のこった 所の ふちが 光る
function narrow(x, V, star, t, half) {
  const C = [null, ['#2c4a2a', '#ffe08a'], ['#3a2038', '#ffd08a'], ['#0c0a1e', '#b8a0ff'], ['#0f2c54', '#a8f0ff'], ['#1c1c50', '#ffe08a']][star];
  for (const s of [-1, 1]) {
    const l = [], n = 11; for (let i = 0; i <= n; i++) { const y = -11.6 + (23.2 * i) / n; l.push([s * (half + 0.1 + (i % n ? rnd(i, s + 4) * 0.22 : 0)), y]); } const E = Q(V, l); poly(x, [...E, ...Q(V, [[s * 5.7, 11.6], [s * 5.7, -11.6]])], C[0]);
    x.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 9; i++) { const w = 5.6 - half, a = s * (half + 0.3 + rnd(i, 2) * w * 0.8), y = -11 + rnd(i, 3) * 22, r = 0.2 + rnd(i, 5) * 0.3; poly(x, Q(V, [[a - r, y], [a, y + r], [a + r, y + r * 0.2], [a + r * 0.2, y - r]])); x.fill(); }
    x.lineCap = 'round'; line(x, E, 'rgba(0,0,0,.4)', V.k * 0.2); line(x, E, C[1], V.k * (0.09 + 0.02 * sin(t / 200))); x.globalAlpha = 0.4; line(x, E, '#ffffff', V.k * 0.03); x.globalAlpha = 1;
  }
}
// すべる 所
const sheen = () => kept('ice', 256, 256, (x) => { const g = rad(x, 128, 128, 124, 'rgba(226,250,255,.92)', [0.62, 'rgba(150,226,250,.82)'], [0.9, 'rgba(90,190,240,.72)'], [1, 'rgba(90,190,240,0)']); ell(x, 128, 128, 126, 126, g); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 7; x.lineCap = 'round'; for (const [a, b, r] of [[2.4, 3.6, 96], [2.6, 3.2, 74], [5.6, 6.3, 98]]) { x.beginPath(); x.arc(128, 128, r, a, b); x.stroke(); } x.lineWidth = 5; for (const [a, b, l] of [[84, 150, 60], [120, 176, 44], [110, 110, 70]]) line(x, [[a, b], [a + l, b - l * 0.7]], 'rgba(255,255,255,.75)', 6); });
function slip(x, V, [a, y, r], t) { const [X, Y, u] = V.pt(a, y), R = r * u; x.drawImage(sheen(), X - R, Y - R * V.tilt, R * 2, R * 2 * V.tilt); for (let i = 0; i < 2; i++) { const q = (t / 1700 + i * 0.5 + rnd(i, a)) % 1, g = i * 2.6 + a, s = u * 0.22 * sin(q * Math.PI); starPath(x, X + cos(g) * R * 0.55, Y + sin(g) * R * 0.5 * V.tilt, s, 0.22, 4); x.fillStyle = '#ffffff'; x.fill(); } }
function snow(x, V, t, wind) { const wx = wind ? wind[0] : 0; x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 34; i++) { const s = 0.6 + rnd(i, 1) * 0.9, T = t / (60 / s), X = (((rnd(i, 2) * V.w + sin(t / 900 + i) * 9 + (wx * t * s) / 14) % V.w) + V.w) % V.w, Y = (rnd(i, 3) * V.h + T * (V.h / 700)) % V.h, r = s * Math.max(1, V.k * 0.04); x.fillRect(X, Y, r * 2, r * 2); } }
// 風の 向き: 長い 白い すじが 地面の 上を 流れる
function gust(x, V, t, [wx, wy]) {
  const f = Math.hypot(wx, wy), dx = wx / f, dy = wy / f; x.lineCap = 'round'; for (let i = 0; i < 11; i++) { const q = ((t * (0.35 + f * 0.3)) / 1000 + rnd(i, 1)) % 1, n = Math.floor((t * (0.35 + f * 0.3)) / 1000 + rnd(i, 1)), o = (rnd(i, n % 97) - 0.5) * 20, g = (q - 0.5) * 26, a = Math.sin(q * Math.PI), l = []; for (let j = 0; j <= 6; j++) { const m = g - j * 0.55, b = o + sin(m * 0.7 + i) * 0.35; l.push(V.pt(dx * m - dy * b * 0.6, dy * m + dx * b, 0.9)); } x.globalAlpha = a * Math.min(1, 0.35 + f * 0.4); line(x, l, '#ffffff', V.k * 0.07); x.globalAlpha *= 0.4; line(x, l, '#dff6ff', V.k * 0.2); } x.globalAlpha = 1;
}

// ───── ネット ─────
export function drawNet(ctx, V, { star = 1, t = 0 } = {}) {
  const [x0, y0, u] = V.pt(-5.9, 0, 0), [x1] = V.pt(5.9, 0, 0), yT = V.pt(0, 0, NET_H + 0.2)[1], m = u * 0.4, w = x1 - x0 + m * 2, h = y0 - yT + m * 2, d = dprOf(ctx), C = LOOK[star]; void t;
  ctx.drawImage(kept(`net${star}|${V.key}|${d.toFixed(2)}`, w * d, h * d, (x) => {
    x.setTransform(d, 0, 0, d, (m - x0) * d, (m - yT) * d); const P = (a, z) => { const p = V.pt(a, 0, z); return [p[0], p[1]]; }, top = (a) => NET_H - 0.1 * (1 - Math.abs(a / 5.6) ** 1.6);
    const l = []; for (let i = 0; i <= 28; i++) { const a = -5.6 + i * 0.4; l.push(P(a, top(a))); } poly(x, [...l, P(5.6, 0.04), P(-5.6, 0.04)], 'rgba(18,14,34,.30)');
    x.strokeStyle = 'rgba(240,244,255,.5)'; x.lineWidth = Math.max(0.6, u * 0.025); x.beginPath(); for (let a = -5.6; a <= 5.61; a += 0.24) { x.moveTo(...P(a, 0.04)); x.lineTo(...P(a, top(a))); } for (let q = 0.18; q < 1; q += 0.2) { x.moveTo(...P(-5.6, top(5.6) * q)); for (let a = -5.2; a <= 5.61; a += 0.4) x.lineTo(...P(a, top(a) * q)); } x.stroke();
    x.lineCap = 'round'; line(x, l, 'rgba(18,14,34,.75)', u * 0.24); line(x, l, C.net, u * 0.16); line(x, [P(0, 0), P(0, top(0))], 'rgba(18,14,34,.6)', u * 0.13); line(x, [P(0, 0), P(0, top(0))], C.net, u * 0.08); line(x, [P(-5.6, 0.04), P(5.6, 0.04)], 'rgba(18,14,34,.5)', u * 0.05);
    for (const s of [-1, 1]) { const [X, Y] = P(s * 5.65, 0), [, T] = P(s * 5.65, NET_H + 0.14), r = u * 0.16; ell(x, X, Y, r * 1.7, r * 0.8, 'rgba(10,6,24,.45)'); x.fillStyle = 'rgba(18,14,34,.9)'; x.fillRect(X - r - 1, T - 1, r * 2 + 2, Y - T + 2); x.fillStyle = lin(x, X - r, 0, X + r, 0, C.post[0], C.post[1]); x.fillRect(X - r, T, r * 2, Y - T); ell(x, X, T, r * 1.35, r * 1.1, 'rgba(18,14,34,.9)'); ell(x, X, T, r * 1.1, r * 0.85, C.post[0]); ell(x, X - r * 0.3, T - r * 0.2, r * 0.4, r * 0.3, '#ffffff'); }
  }), x0 - m, yT - m, w, h);
}

// ───── 打つ 場所の 印 ─────
//   u=1 が ちょうど よい 時こく（1.3 くらいまで 行く 事が ある）。外の 輪が ちぢんで、内の 輪に 重なる 時が ちょうど
const ringArt = (name, c, c2, fill) => kept(`rg${name}`, 200, 200, (x) => { if (fill) { x.beginPath(); x.arc(100, 100, 74, 0, TAU); x.fillStyle = rad(x, 100, 100, 74, [0, 'rgba(0,0,0,0)'], [0.5, 'rgba(0,0,0,0)'], [1, c2]); x.fill(); } x.lineWidth = 24; x.strokeStyle = 'rgba(14,8,30,.8)'; x.beginPath(); x.arc(100, 100, 78, 0, TAU); x.stroke(); x.lineWidth = 14; x.strokeStyle = c; x.stroke(); x.lineWidth = 4; x.strokeStyle = '#ffffff'; x.beginPath(); x.arc(100, 100, 80, 0, TAU); x.stroke(); });
export function drawMark(ctx, V, { x, y, u = 0, mine = false, just = false, t = 0, hot = false }) {
  const [X, Y, k] = V.pt(x, y), r = 0.52 * k * (just ? 1.12 : 1), S = (img, q) => ctx.drawImage(img, X - q * 1.28, Y - q * 1.28 * V.tilt, q * 2.56, q * 2.56 * V.tilt), a0 = ctx.globalAlpha;
  const main = just ? ringArt('j', '#ffe33c', 'rgba(255,240,120,.95)', 1) : hot ? ringArt('h', '#ff3d7a', 'rgba(255,60,130,.7)', 1) : mine ? ringArt('m', '#ff6a2c', 'rgba(255,110,50,.6)', 1) : ringArt('o', '#dfe8ff', 'rgba(200,216,255,.35)', 1);
  if (just) glow(ctx, X, Y, r * 2.6, 'rgba(255,226,90,.8)'); if (!mine && !just) ctx.globalAlpha = a0 * 0.62; S(main, r); void t;
  if (u < 1) { const q = 1 + (1 - Math.max(0, u)) * 2.3; ctx.globalAlpha = a0 * (mine ? 1 : 0.5) * cl(u * 4 + 0.25); S(ringArt(mine ? 'M' : 'O', mine ? '#fff1a0' : '#c8d4f4', '', 0), r * q); } else if (!just) { ctx.globalAlpha = a0 * cl(1 - (u - 1) * 3); S(ringArt('L', '#c04a4a', '', 0), r * Math.max(0.3, 1 - (u - 1))); }
  ctx.globalAlpha = a0;
}

// ───── ★を 選ぶ 札の 絵（1まいの canvas。mode 'vs' … 対戦・'boss' … ボス）─────
let bossPaint = null; export const useBoss = (f) => { bossPaint = f; }; // tennis-boss.js が わたす（たがいに 読みこまない ため）
export function pickArt(star, w = 240, h = 170, mode = 'vs', d = 2) {
  const c = mk(w * d, h * d), x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); const V = makeView(w, h * (mode === 'boss' ? 1.25 : 1.1), { portrait: false, boss: mode === 'boss' });
  x.save(); if (mode === 'boss') { const [X, Y] = V.pt(0, 11), z = Math.max(1.65, (h * 0.94) / Y); x.translate(w * 0.53, h * 0.93); x.scale(z, z); x.translate(-X, -Y); } // ボスは 大きく
  drawCourt(x, V, { star, t: 1800 }); if (mode === 'boss' && bossPaint) bossPaint(x, V, { star, x: 0, y: 11, t: 700, pose: 'idle' }); drawNet(x, V, { star, t: 0 }); x.restore();
  x.fillStyle = ver(x, 0, h, 'rgba(10,6,30,0)', [0.6, 'rgba(10,6,30,0)'], [1, 'rgba(10,6,30,.55)']); x.fillRect(0, 0, w, h); return c;
}
