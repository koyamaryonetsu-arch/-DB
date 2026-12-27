// 横から見る 冒険の「技」の 絵（表 shared/data/famact-skills.js）と、かまえの たて
//   どれも「始まってから 何ミリ秒か（u）」だけで きまる（どの 画面でも 同じ 絵・計算は 少し）。1マス = 1
//   back … 人の 後ろ・front … 人の 前。q = { K 表の 1行, C 色 3つ, x, y, f 向き, t 始まり, pts 落ちる 所, to 助ける 人 }
import { save, star, fire, words, heart } from './famact-art.js';
import { thing } from './famact-things.js';
import { RUSH, SHOT, DROP, HEAL } from '../../shared/data/famact-skills.js';
import { tierGlow, EDGE } from './famact-tier.js';
import { sweepFront, beamFront, stormBack, stormFront, comboFront, comboGhosts, wallFront, stopFront, cheerFront } from './famact-skill2.js';

const TAU = Math.PI * 2, LINE = '#241a2e';
const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const out = (u) => 1 - (1 - cl(u)) ** 3;
const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const few = (n) => Math.max(3, n >> save.q); // 軽く する 段では 数を へらす

// 画面を 少し 暗く・色づける（技が 目立つ）
export function skillTint(x, q, u, W, H) {
  const k = cl(u / 120) * cl((q.ms - u) / 260), deep = q.K.form === 'drop' || q.K.form === 'storm';
  if (k <= 0 || !q.own && !deep) return;
  x.globalAlpha = k * (deep ? 0.42 : 0.2); x.fillStyle = q.K.form === 'heal' ? '#123a2c' : '#120c33'; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
}
// 技の 名前の 帯（使った 人の 頭の 上）
export function skillName(x, q, u, X, Y, size = 0.62) {
  if (u > 1150) return;
  const e = out(u / 160), a = cl((1150 - u) / 220), s = q.K.name, h = size;
  x.font = `bold 20px ${words.font || 'sans-serif'}`; const w = (q.nw ||= x.measureText(s).width / 20) * h + 1;
  x.save(); x.globalAlpha = a; x.translate(X - q.f * (1 - e) * 2.4, Y);
  if (q.T?.glow) { x.fillStyle = EDGE[q.T.glow][1]; slant(x, w * e + 0.3, h * 1.86); } x.fillStyle = LINE; slant(x, w * e + 0.16, h * 1.62); x.fillStyle = q.C[2]; slant(x, w * e, h * 1.42); x.fillStyle = q.C[1]; x.save(); x.translate(0, h * 0.52); slant(x, w * e, h * 0.2); x.restore();
  words(x, s, 0, -0.02, h, '#fff'); x.restore();
}
function slant(x, w, h) { x.beginPath(); x.moveTo(-w / 2 + h * 0.18, -h / 2); x.lineTo(w / 2 + h * 0.18, -h / 2); x.lineTo(w / 2 - h * 0.18, h / 2); x.lineTo(-w / 2 - h * 0.18, h / 2); x.fill(); }

// 使う 時の 気あい（足もとの 輪と、立ちのぼる 光）
function aura(x, X, Y, C, u, life = 420) {
  if (u > life) return;
  const k = u / life; x.globalAlpha = (1 - k) * 0.9; x.strokeStyle = C[1]; x.lineWidth = 0.2 * (1 - k); x.beginPath(); x.ellipse(X, Y - 0.05, 0.5 + 2 * out(k), 0.16 + 0.5 * out(k), 0, 0, TAU); x.stroke();
  for (let i = 0; i < few(10); i++) { const a = rnd(i) * 2 - 1, p = (k * 1.6 + rnd(i, 1)) % 1; x.globalAlpha = (1 - p) * (1 - k); x.fillStyle = i % 2 ? C[0] : C[1]; x.fillRect(X + a * 0.8 - 0.04, Y - 0.2 - p * 2.6, 0.09, 0.5); }
  x.globalAlpha = 1;
}
function speed(x, X, Y, f, C, n, len, k) { for (let i = 0; i < few(n); i++) { const y = Y - 0.15 - rnd(i, 3) * 2.2, l = len * (0.4 + rnd(i, 4) * 0.7); x.globalAlpha = k * (0.35 + rnd(i, 5) * 0.5); x.fillStyle = i % 3 ? '#fff' : C[1]; x.fillRect(Math.min(X, X - f * l) - f * rnd(i, 6), y, l, 0.05 + rnd(i, 7) * 0.05); } x.globalAlpha = 1; }

// ───── 前へ 突進 ─────
// 電車: 使った 人を 屋根に 乗せて 走りぬける。X … 先頭の 人の いる 所
function train(x, X, Y, f, C, u, t) {
  x.save(); x.translate(X, Y); x.scale(f, 1);
  const L = 3.7, bob = Math.sin(t / 28) * 0.025, wheel = t / 45;
  for (let c = 1; c >= 0; c--) {
    const x1 = 1.5 - c * (L + 0.12), x0 = x1 - L, nose = c === 0;
    const body = (g) => { x.beginPath(); x.moveTo(x0 - g, -0.28 + g); x.lineTo(x0 - g, -1.5 - g); x.quadraticCurveTo(x0 - g, -1.68 - g, x0 + 0.2, -1.68 - g); if (nose) { x.lineTo(x1 - 1, -1.68 - g); x.quadraticCurveTo(x1 - 0.1, -1.6 - g, x1 + 0.28 + g, -0.72); x.quadraticCurveTo(x1 + 0.36 + g, -0.4, x1 + 0.1, -0.28 + g); } else { x.lineTo(x1 - 0.2, -1.68 - g); x.quadraticCurveTo(x1 + g, -1.68 - g, x1 + g, -1.5); x.lineTo(x1 + g, -0.28 + g); } x.closePath(); x.fill(); };
    x.save(); x.translate(0, bob * (c ? -1 : 1)); x.fillStyle = LINE; body(0.1); x.fillStyle = '#f4f6fb'; body(0);
    x.fillStyle = C[1]; x.fillRect(x0, -0.86, L - (nose ? -0.2 : 0), 0.26); x.fillStyle = C[2]; x.fillRect(x0, -0.6, L - (nose ? -0.24 : 0), 0.09); x.fillStyle = 'rgba(20,20,60,0.12)'; x.fillRect(x0, -0.5, L + (nose ? 0.2 : 0), 0.22);
    x.fillStyle = '#34456b'; for (let i = 0; i < (nose ? 3 : 4); i++) { x.beginPath(); x.roundRect?.(x0 + 0.25 + i * 0.86, -1.46, 0.62, 0.46, 0.08); x.fill(); } if (nose) { x.beginPath(); x.moveTo(x1 - 0.92, -1.48); x.quadraticCurveTo(x1 - 0.2, -1.42, x1 + 0.04, -0.98); x.lineTo(x1 - 0.92, -0.98); x.fill(); }
    x.fillStyle = 'rgba(190,225,255,0.65)'; for (let i = 0; i < (nose ? 3 : 4); i++) x.fillRect(x0 + 0.31 + i * 0.86, -1.41, 0.16, 0.34);
    for (const w of [0.6, 1.25, L - 1.35, L - 0.7]) { x.fillStyle = LINE; x.beginPath(); x.arc(x0 + w, -0.2, 0.25, 0, TAU); x.fill(); x.fillStyle = '#8d97ad'; x.beginPath(); x.arc(x0 + w, -0.2, 0.15, 0, TAU); x.fill(); x.strokeStyle = LINE; x.lineWidth = 0.05; x.beginPath(); x.moveTo(x0 + w - Math.cos(wheel) * 0.14, -0.2 - Math.sin(wheel) * 0.14); x.lineTo(x0 + w + Math.cos(wheel) * 0.14, -0.2 + Math.sin(wheel) * 0.14); x.stroke(); }
    x.restore();
  }
  // 前の 明かりと 風
  x.globalAlpha = 0.35; x.fillStyle = '#fff6b8'; x.beginPath(); x.moveTo(1.7, -0.72); x.lineTo(5.2, -1.6); x.lineTo(5.2, 0); x.lineTo(1.7, -0.42); x.fill(); x.globalAlpha = 1; x.fillStyle = '#fffbe0'; x.beginPath(); x.arc(1.62, -0.56, 0.16, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 0.09; for (let i = 0; i < 2; i++) { const p = (t / 160 + i / 2) % 1; x.globalAlpha = 1 - p; x.beginPath(); x.moveTo(2.3 - p, -1.9 - p * 0.4); x.quadraticCurveTo(2.95 - p * 0.4, -0.95, 2.4 - p, -0.05); x.stroke(); }
  for (let i = 0; i < few(12); i++) { const p = (t / 260 + rnd(i)) % 1; x.globalAlpha = 1 - p; star(x, -0.4 - rnd(i, 1) * 5 - p * 1.4, -0.1 - Math.sin(p * 3) * (0.4 + rnd(i, 2) * 0.7), 0.14, i, i % 2 ? '#ffe45c' : '#fff', 4); }
  x.restore(); x.globalAlpha = 1;
}
// 電車の ほか: 光の 先（dash）・けもの・刀・波・船
function rushThing(x, q, u, t, at) {
  const K = q.K.skin, C = q.C, f = q.f, X = at.x, Y = at.y, k = cl((u - 60) / 120) * cl((q.ms - u) / 200); if (k <= 0) return;
  if (K === 'ship') { const go = u < RUSH.wind ? -f * (1 - out(u / RUSH.wind)) * 9 : u > RUSH.wind + RUSH.go ? f * ((u - RUSH.wind - RUSH.go) / 1000) * RUSH.v : 0; thing(x, 'ship', X + go, at.floor + Math.sin(t / 60) * 0.05, 1, C, t, 0, 0, f); return; }
  if (K === 'wave') { x.save(); x.translate(X, at.floor); x.scale(f, 1); for (const [z, c] of [[1.18, C[2]], [1, C[1]], [0.6, C[0]]]) { x.globalAlpha = k * 0.92; x.fillStyle = c; x.beginPath(); x.moveTo(-5.4 * z, 0.05); x.quadraticCurveTo(-2.4, -1.5 * z, 0.2, -2.7 * z); x.quadraticCurveTo(2.3 * z, -2.9 * z, 2.2 * z, -1.3 * z); x.quadraticCurveTo(1.5 * z, -1.9 * z, 1 * z, -1.2 * z); x.quadraticCurveTo(0.8, -0.4, 2 * z, 0.05); x.fill(); } for (let i = 0; i < few(10); i++) { const p = (t / 260 + rnd(i)) % 1; x.globalAlpha = k * (1 - p); x.fillStyle = '#fff'; x.beginPath(); x.arc(1.6 - p * 5, -2.4 * (1 - p) - rnd(i, 1) * 0.8, 0.2, 0, TAU); x.fill(); } x.restore(); x.globalAlpha = 1; return; }
  // 先の とがった 光
  x.save(); x.translate(X, Y - 0.85); x.scale(f, 1); for (const [z, c, a] of [[1.25, C[1], 0.35], [1, C[2], 0.85], [0.8, C[1], 0.95], [0.45, C[0], 1]]) { x.globalAlpha = a * k; x.fillStyle = c; x.beginPath(); x.moveTo(2.5 * z, 0); x.quadraticCurveTo(0.9 * z, -1.35 * z, -3.4 * z, -0.75 * z); x.lineTo(-2.2 * z, 0); x.lineTo(-3.4 * z, 0.75 * z); x.quadraticCurveTo(0.9 * z, 1.35 * z, 2.5 * z, 0); x.fill(); } x.restore(); x.globalAlpha = 1;
  if (K === 'beast') thing(x, 'beast', X + f * 1.1, Y - 0.95, 1.25, C, t, 0, 0, f, k);
  if (K === 'blade') { x.save(); x.translate(X, Y - 0.85); x.scale(f, 1); x.globalAlpha = k; for (const [h, c] of [[0.34, C[2]], [0.2, C[1]], [0.08, '#fff']]) { x.fillStyle = c; x.beginPath(); x.moveTo(3.6, 0); x.lineTo(0, -h); x.lineTo(-7, 0); x.lineTo(0, h); x.fill(); } x.restore(); star(x, X + f * 3.2, Y - 0.85, 0.9 * k, t / 70, '#fff', 4, 0.2); }
}
// ───── まっすぐ 飛ぶ ─────
function shotBack(x, q, u, t) {
  const C = q.C, f = q.f;
  if (u < SHOT.wind) { // 頭の 上で 大きく なる
    const k = u / SHOT.wind, X = q.x + f * 0.15, Y = q.y - 2.5 - k * 0.35;
    for (let i = 0; i < few(9); i++) { const a = rnd(i) * TAU, p = (k * 1.5 + rnd(i, 1)) % 1; x.globalAlpha = p; x.fillStyle = C[1]; x.beginPath(); x.arc(X + Math.cos(a) * 1.9 * (1 - p), Y + Math.sin(a) * 1.9 * (1 - p), 0.1, 0, TAU); x.fill(); } x.globalAlpha = 1;
    ball(x, X, Y, 0.25 + SHOT.r * 0.75 * out(k), C, q.K.hue, t, q.K.skin, f);
  }
}
export const shotAt = (q, u) => { const s = u - SHOT.wind, k = cl(s / 130); return { x: q.x + q.f * (0.15 + 0.8 * k + (SHOT.v * s) / 1000), y: q.y - 2.85 + 1.9 * out(k) }; };
function shotFront(x, q, u, t) {
  if (u < SHOT.wind || u > SHOT.wind + SHOT.go || q.end) return;
  const p = shotAt(q, u), C = q.C, s = u - SHOT.wind;
  // しっぽ: 後ろへ 行くほど 小さい 火
  const l = []; for (let i = few(9); i > 0; i--) { const k = i / few(9), d = k * Math.min(3.6, s / 1000 * SHOT.v); l.push([p.x - q.f * d, p.y + Math.sin(t / 60 + i * 1.4) * 0.16 * k * 2, SHOT.r * 0.8 * (1 - k * 0.85), i * 50]); }
  if (q.K.hue === 'fire') fire(x, l, t); else { x.globalAlpha = 0.5; x.fillStyle = C[1]; for (const [X, Y, r] of l) { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); } x.globalAlpha = 1; }
  ball(x, p.x, p.y, SHOT.r, C, q.K.hue, t, q.K.skin, q.f);
}
function ball(x, X, Y, r, C, hue, t, skin = 'ball', f = 1) {
  if (skin === 'dragon') { thing(x, 'dragon', X, Y, r * 1.25, C, t, 0, 0, f); return; }
  if (skin === 'disc' || skin === 'card') { x.globalAlpha = 0.35; x.fillStyle = C[1]; x.beginPath(); x.arc(X, Y, r * 1.45, 0, TAU); x.fill(); x.globalAlpha = 1; thing(x, skin, X, Y, r * 1.2, C, t, skin === 'card' ? t / 70 : 0, 1, f); return; }
  if (skin === 'wave') { x.save(); x.translate(X, Y); x.scale(f, 1); for (const [k, c, a] of [[1.4, C[1], 0.35], [1.15, C[2], 1], [0.95, C[1], 1], [0.55, C[0], 1]]) { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(-0.2, 0, r * 1.35 * k, -1.35, 1.35); x.quadraticCurveTo(r * 0.75 * k, 0, r * 0.1, -r * 1.3 * k); x.fill(); } x.restore(); x.globalAlpha = 1; return; }
  if (hue === 'fire') { fire(x, [[X, Y, r]], t); x.strokeStyle = 'rgba(255,250,210,0.9)'; x.lineWidth = 0.09; for (let i = 0; i < 2; i++) { const a = t / 90 + i * Math.PI; x.beginPath(); x.arc(X, Y, r * 0.6, a, a + 1.5); x.stroke(); } return; }
  for (const [k, c, a] of [[1.35, C[1], 0.3], [1, C[2], 1], [0.84, C[1], 1], [0.5, C[0], 1]]) { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.arc(X, Y, r * k * (1 + Math.sin(t / 40) * 0.03), 0, TAU); x.fill(); } x.globalAlpha = 1;
}
// ───── 空から 落ちる ─────
export const dropAt = (q, i, u) => (u - DROP.wind - i * DROP.gap) / DROP.fly; // 0 … 空・1 … 地面
function dropBack(x, q, u) {
  q.pts.forEach(([X, Y], i) => { const k = dropAt(q, i, u); if (k < -0.6 || k > 1) return; const s = cl((k + 0.6) / 1.6), z = q.z || 1; x.globalAlpha = 0.75 * s; x.strokeStyle = q.C[1]; x.lineWidth = 0.1; x.beginPath(); x.ellipse(X, Y - 0.05, 1.15 * z * (1.5 - 0.5 * s), 0.3 * z * (1.5 - 0.5 * s), 0, 0, TAU); x.stroke(); x.globalAlpha = 0.25 * s; x.fillStyle = q.C[1]; x.fill(); x.globalAlpha = 1; });
}
function dropFront(x, q, u, t) {
  const C = q.C;
  q.pts.forEach(([X, Y], i) => {
    const k = dropAt(q, i, u); if (k < 0) return; if (q.z > 1) { x.save(); x.translate(X, Y); x.scale(q.z, q.z); x.translate(-X, -Y); one(X, Y, i, k); x.restore(); } else one(X, Y, i, k);
  });
  function one(X, Y, i, k) {
    if (q.K.skin === 'spike') { const e = (k - 0.75) / 0.25, z = cl((k - 1) * DROP.fly / 460); if (e > 0 && z < 1) for (const [d, h] of [[-0.75, 0.8], [0.75, 0.85], [0, 1.35]]) thing(x, 'spike', X + d, Y + 0.3 + h - h * 2 * out(e) + z * h * 2, h, C, t); if (k < 1) return; } // 大地の やりは 下から つき出る
    if (k < 1) {
      const d = (1 - k) * 12, px = X - q.f * d * 0.55, py = Y - 0.5 - d, dx = q.f * 0.48, dy = 0.877; // ななめに 落ちる 星と 長い 尾
      for (const [w, c, a, L] of [[0.62, C[2], 0.45, 4.6], [0.42, C[1], 0.8, 3.7], [0.18, '#fff', 0.95, 2.6]]) { x.globalAlpha = a; x.fillStyle = c; x.beginPath(); x.moveTo(px - dy * w, py + dx * w); x.lineTo(px - dx * L, py - dy * L); x.lineTo(px + dy * w, py - dx * w); x.fill(); } x.globalAlpha = 1;
      const K = q.K.skin, big = i % 3 === 0 ? 1.15 : 0.92; if (K !== 'spike') thing(x, K, px, py, big * (K === 'rock' || K === 'fist' || K === 'orb' ? 1.15 : 0.95), C, t, K === 'fist' ? 1.57 : K === 'hammer' ? Math.sin(t / 60) * 0.3 : K === 'fish' ? 1.2 + Math.sin(t / 50 + i) * 0.3 : K === 'orb' || K === 'fire' ? 0 : t / 140 + i, i, q.f);
    } else { // ドン
      const e = (k - 1) * DROP.fly / 380; if (e > 1) return;
      x.globalAlpha = 1 - e; x.fillStyle = C[1]; x.beginPath(); x.ellipse(X, Y - 0.1, 0.5 + 1.5 * out(e), 0.5 * (1 - e) + 0.12, 0, 0, TAU); x.fill();
      x.fillStyle = C[0]; const h = 3.4 * (1 - e); x.beginPath(); x.moveTo(X - 0.55 * (1 - e), Y); x.lineTo(X, Y - h); x.lineTo(X + 0.55 * (1 - e), Y); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 0.16 * (1 - e); x.beginPath(); x.arc(X, Y - 0.4, 0.5 + 1.5 * out(e), Math.PI, TAU); x.stroke();
      for (let j = 0; j < few(7); j++) { const a = Math.PI * (0.1 + 0.8 * rnd(j, i)), v = 1.2 + rnd(j, i + 9) * 2; star(x, X + Math.cos(a) * v * out(e), Y - Math.sin(a) * v * out(e) + e * e * 1.2, 0.24 * (1 - e) + 0.05, j + e * 5, j % 2 ? C[0] : C[1], 5, 0.5); }
      x.globalAlpha = 1;
    }
  }
}
// ───── 回復と 助ける ─────
function healBack(x, q, u, t) {
  const C = q.C, e = out(u / 260), a = cl((q.ms - u) / 320), X = q.x, Y = q.y;
  x.globalAlpha = 0.24 * a; x.fillStyle = C[1]; x.beginPath(); x.moveTo(X - 1.35 * e, Y); x.lineTo(X - 1.05 * e, Y - 5.4 * e); x.lineTo(X + 1.05 * e, Y - 5.4 * e); x.lineTo(X + 1.35 * e, Y); x.fill(); // 光の 柱
  x.globalAlpha = 0.3 * a; x.fillStyle = '#fff'; x.fillRect(X - 0.6 * e, Y - 5.4 * e, 1.2 * e, 5.4 * e);
  // 足もとの まるい しるし
  x.globalAlpha = a; x.save(); x.translate(X, Y - 0.06); x.scale(1, 0.26); x.strokeStyle = C[1]; x.lineWidth = 0.16; for (const r of [1.9, 1.35]) { x.beginPath(); x.arc(0, 0, r * e, 0, TAU); x.stroke(); } x.strokeStyle = C[0]; x.lineWidth = 0.1; for (let i = 0; i < 2; i++) { x.beginPath(); for (let j = 0; j < 4; j++) { const an = t / 700 + i * Math.PI / 4 + (j * Math.PI) / 2; x.lineTo(Math.cos(an) * 1.62 * e, Math.sin(an) * 1.62 * e); } x.closePath(); x.stroke(); } x.restore(); x.globalAlpha = 1;
}
function healFront(x, q, u, t) {
  const C = q.C, a = cl((q.ms - u) / 300), w = (u - HEAL.wind) / HEAL.wave;
  if (w > 0 && w < 1) { x.globalAlpha = (1 - w) * 0.9; for (const [d, c, l] of [[0, C[1], 0.34], [0.5, '#fff', 0.14]]) { x.strokeStyle = c; x.lineWidth = l * (1 - w * 0.6); x.beginPath(); x.arc(q.x, q.y - 0.9, Math.max(0.1, 11 * out(w) - d), 0, TAU); x.stroke(); } x.globalAlpha = 1; } // 広がる 輪
  // のぼる ハートと 十字・料理や 花
  const H = { moon: 'moon', dish: 'dish', cake: 'cake', flower: 'flower', heart: 'heart', dance: 'song' }[q.K.skin]; if (H) thing(x, H, q.x, q.y - 2.9 - out(u / 300) * 0.3, 0.95 * out(u / 260), C, t, Math.sin(t / 160) * 0.12, 0, 1, a);
  for (let i = 0; i < few(12); i++) { const p = (u / 900 + rnd(i)) % 1, X = q.x + (rnd(i, 1) - 0.5) * 3.4 + Math.sin(p * 5 + i) * 0.2, Y = q.y - 0.2 - p * 4.4; x.globalAlpha = a * Math.min(1, (1 - p) * 2) * Math.min(1, u / 200); if (i % 3 === 0) heart(x, X, Y, 0.24); else if (H && i % 3 === 1) thing(x, H, X, Y, 0.36, C, t, Math.sin(t / 200 + i) * 0.3, i, 1, x.globalAlpha); else { x.fillStyle = LINE; plus(x, X, Y, 0.25, 0.13); x.fillStyle = i % 3 === 1 ? C[1] : C[0]; plus(x, X, Y, 0.19, 0.08); } } x.globalAlpha = 1;
  // はなれた 泡の 仲間へ のびる 光の 帯
  for (const o of q.to || []) { const k = cl((u - HEAL.wind) / HEAL.fly), z = cl((u - HEAL.wind - HEAL.fly) / 380), mx = (q.x + o.x) / 2, my = Math.min(q.y, o.y) - 4.6, P = (v) => [(1 - v) ** 2 * q.x + 2 * v * (1 - v) * mx + v * v * o.x, (1 - v) ** 2 * (q.y - 1.6) + 2 * v * (1 - v) * my + v * v * (o.y - 0.8)];
    if (k <= 0 || z >= 1) continue;
    for (const [lw, c, al] of [[0.62, C[1], 0.35], [0.3, C[1], 0.9], [0.12, '#fff', 1]]) { x.globalAlpha = al * (1 - z); x.strokeStyle = c; x.lineWidth = lw; x.lineCap = 'round'; x.beginPath(); for (let i = 0; i <= 16; i++) { const v = z + (k - z) * (i / 16); x.lineTo(...P(Math.max(0, v))); } x.stroke(); }
    x.globalAlpha = 1 - z; const h = P(k); star(x, h[0], h[1], 0.62, t / 120, '#fff', 4, 0.35); for (let i = 0; i < few(8); i++) { const v = z + (k - z) * rnd(i), g = P(v); star(x, g[0] + (rnd(i, 2) - 0.5) * 0.7, g[1] + (rnd(i, 3) - 0.5) * 0.7, 0.18, t / 200 + i, C[0]); } x.globalAlpha = 1; }
}
function plus(x, X, Y, r, w) { x.fillRect(X - r, Y - w, r * 2, w * 2); x.fillRect(X - w, Y - r, w * 2, r * 2); }

// ───── まとめ ─────
const beam = (q) => q.K.form === 'shot' && q.K.skin === 'beam';
// 段の 高い 職業の 技は 一回り 大きい（z 倍）。画面 ぜんぶに かかる 絵・仲間へ のびる 帯は そのまま。落ちる 物は 1つずつ（dropBack・dropFront の 中）
const WIDE = { storm: 1, cheer: 1, drop: 1, heal: 1 };
const sized = (x, q, X, Y, draw) => { if (!(q.z > 1) || WIDE[q.K.form]) { draw(); return; } x.save(); x.translate(X, Y); x.scale(q.z, q.z); x.translate(-X, -Y); draw(); x.restore(); };
export function skillBack(x, q, u, t, at, V) { const run = q.K.form === 'rush'; sized(x, q, run ? at.x : q.x, run ? at.floor : q.y, () => back(x, q, u, t, at, V)); }
function back(x, q, u, t, at, V) {
  const F = q.K.form;
  aura(x, q.x, q.y, q.C, u); if (q.T?.glow) tierGlow(x, q, u, t);
  if (F === 'rush') { const k = cl((u - 60) / 120) * cl((q.ms - u) / 160); if (k > 0) speed(x, at.x - q.f * 1.2, at.y, q.f, q.C, 16, 6, k); if (q.K.skin === 'train') { const go = u < RUSH.wind ? -q.f * (1 - out(u / RUSH.wind)) * 9 : u > RUSH.wind + RUSH.go ? q.f * ((u - RUSH.wind - RUSH.go) / 1000) * RUSH.v * 1.2 : 0; train(x, at.x + go, at.floor, q.f, q.C, u, t); } else rushThing(x, q, u, t, at); } else if (F === 'shot') { if (!beam(q)) shotBack(x, q, u, t); } else if (F === 'drop') { if (q.K.skin !== 'spike' || u > 0) dropBack(x, q, u); } else if (F === 'heal') healBack(x, q, u, t); else if (F === 'storm') stormBack(x, q, u, t, V); else if (F === 'combo') comboGhosts(x, q, u, at.cv);
}
const FRONT = { shot: (x, q, u, t) => (beam(q) ? beamFront : shotFront)(x, q, u, t), drop: dropFront, heal: healFront, sweep: sweepFront, storm: stormFront, combo: comboFront, guard: wallFront, stop: stopFront, cheer: cheerFront };
export function skillFront(x, q, u, t, V) { sized(x, q, q.x, q.y, () => FRONT[q.K.form]?.(x, q, u, t, V)); }

// ───── かまえの たて（光の たて）─────
// k … たての 力（1 … 元気・0 … もう ふせげない）、u … かまえてから 何ミリ秒（はじめの 少しは はじき返せる）
export function shieldDraw(x, X, Y, f, k, u, t, just = 170) {
  const e = out(u / 90), ok = u < just, c = ok ? ['#fffbe0', '#ffd84a', '#d98a12'] : k > 0.35 ? ['#ffffff', '#6cc8ff', '#2a6fd0'] : ['#fff0e6', '#ff9d7a', '#c9452c'];
  x.save(); x.translate(X, Y); x.scale(f, 1);
  // 前を おおう 光
  const dome = (r) => { x.beginPath(); x.ellipse(0.1, -0.86, 1.12 * r * e, 1.12 * r, 0, -1.25, 1.25); x.quadraticCurveTo(0.62 * r * e, -0.86, 0.1 + 1.12 * r * e * Math.cos(1.25), -0.86 - 1.12 * r * Math.sin(1.25)); };
  x.globalAlpha = 0.4 + 0.18 * k; x.fillStyle = c[1]; dome(1); x.fill(); x.globalAlpha = 0.95; x.lineCap = 'round'; for (const [w, q] of [[0.2, LINE], [0.11, c[0]]]) { x.strokeStyle = q; x.lineWidth = w; x.beginPath(); x.ellipse(0.1, -0.86, 1.12 * e, 1.12, 0, -1.2, 1.2); x.stroke(); }
  // 手に もつ たて
  x.translate(0.6 * e, -0.74); x.scale(0.72, 1); x.globalAlpha = 1; for (const [r, q] of [[0.62, LINE], [0.53, c[0]], [0.42, c[2]]]) { x.fillStyle = q; crest(x, r); } x.fillStyle = c[1]; x.save(); x.beginPath(); x.rect(0, -1, 1, 2); x.clip(); crest(x, 0.42); x.restore();
  x.restore();
  if (ok) { x.globalAlpha = 1 - u / just; star(x, X + f * 1, Y - 1, 1.1, t / 80, '#fff', 4, 0.22); }
  x.globalAlpha = 1;
}
function crest(x, r) { x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * 0.5, -r * 0.72, r, -r * 0.74); x.quadraticCurveTo(r * 1.02, r * 0.45, 0, r * 1.08); x.quadraticCurveTo(-r * 1.02, r * 0.45, -r, -r * 0.74); x.quadraticCurveTo(-r * 0.5, -r * 0.72, 0, -r); x.fill(); }
