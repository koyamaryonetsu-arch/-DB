// 第4部 第3章 第4幕 B班: 谷の いちばん 下の 魔物 4しゅの 自分だけの 技（m14_tw・pg・ch・my）・大きなほしがり（m14b_〜）・命令「わける」の えんしゅつ
// （絵だけ。しくみは skfx-m6.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・景色: お皿の くぼみの ならぶ 階段（m7soko）・大皿の ゆかの 広間（m7hiroma）・夜明けの 食卓（m7yoake）
// ・四つの 言葉・返せた 時・しくじった 時の 絵は 第3幕の 物（skfx-m6.js。shared/battle-c14d.js が ev.fxAs で わたす）
// ・「わける」: その 人の 一品（render/dish-art.js の dishCanvas）が 大皿（platterCanvas。だんは 曲の shareStep と 同じ）に のる。何を のせるかは shareNow（client/battle-c14d.js が 入れる）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, tw, mist, impact, COL,
} from './skfx-k1-kit.js';
import './skfx-m7-props.js';
import { B } from './skfx-m1-body.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { dishCanvas, platterCanvas } from './dish-art.js';

const { fin, imp, mark, heal, pop, from, BR, Q, arc, speed, stars } = KIT;
// いま わける 物: { dish 一品, at0 のせる 前の だん, step のせた あとの だん }
export const shareNow = { dish: null, at0: 0, step: 1 };
// canvas の 絵を まん中 (cx, cy)・はば w で（絵が まだ・かけない 所では 何も しない）
function pic(x, make, cx, cy, w, a = 1, r = 0) {
  if (!(a > 0.01) || !(w > 0.5) || typeof document === 'undefined') return;
  let im = null;
  try { im = make(); } catch { im = null; }
  if (!im?.width) return;
  const h = w * im.height / im.width;
  x.save(); x.globalAlpha = Math.min(1, a); x.translate(cx, cy); if (r) x.rotate(r); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore();
}
const birds = (x, t, c, s0, n, A) => { for (let i = 0; i < n; i++) { const a0 = s0 + i * 26, u = seg(t, a0, a0 + 560), tx = c.all ? hash(i * 7) * 270 - 7 : c.C.x + (hash(i * 7) - 0.5) * 120, ty = c.C.y + (hash(i) - 0.5) * 40; if (u > 0 && u < 1) { const [px, py] = arc(A, [tx, ty], easeInOut(u), 36 + hash(i * 5) * 34); P(x, 'm7tori', px, py, 20 + hash(i) * 9, { r: (tx > A[0] ? 0.5 : -0.5) * (u * 2 - 1), sx: (tx > A[0] ? 1 : -1), sy: 0.75 + 0.35 * sin(t / 45 + i), a: 1 - u ** 5 }); } } };

export const M7 = {
  // ───────────── よろよろタワー ─────────────
  // よろ、よろ… ガッシャーン
  m14_tw_lean: ['towerfall', 'white', { bg: 'm7soko', h: 620, len: 1420, r: 44, bits: 'm7sara', bc: '#ffffff', dust: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); const w = seg(t, 80, 420); if (t < 430) BR(x, c, 'm7tawa', 52 + sin(t / 62) * 7 * w, 62, 88 * pop(t, 0), { t: 0, a: 1 - seg(t, 380, 430), r: sin(t / 62) * 0.2 * w }); },
    f(x, t, c) { const p = c.C, A = from(c, 56, 66), u = seg(t, 380, c.hit), v = seg(t, c.hit, c.hit + 520); if (u > 0 && v < 1) { const k = easeIn(u), px = lerp(A[0], p.x - 20, k), py = lerp(A[1], p.y - 8, k); if (!v) { Q(x, c, 'm7tawa', px, py, 84, { r: k * 1.5 }); speed(x, px - 18, py - 24, 0.7, 0.7, 5, 0.8 * k); } else for (let i = 0; i < 9; i++) { const b = -PI * (0.08 + 0.84 * (i / 8)), r = easeOut(v) * (34 + hash(i) * 40); P(x, 'm7sara', p.x - 8 + cos(b) * r, p.y + sin(b) * r * 0.8 + v * v * 46, 24, { r: v * 7 * (i % 2 ? 1 : -1) + i, sx: 0.35 + 0.65 * Math.abs(cos(v * 9 + i)), a: 1 - v ** 3 }); } } impact(x, t, c, imp(c)); for (let i = 0; i < 7; i++) { const w = seg(t, c.hit, c.hit + 620); if (w > 0 && w < 1) mist(x, p.x + (i - 3) * 13 * (0.6 + w), p.y + 18 - w * 8, 9 + w * 12, '#ffffff', (1 - w) * 0.7, i); } stars(x, t, c.hit + 60, p.x, p.y - 22); },
  }],
  // 上の お皿から 1まいずつ、くるくる 飛ぶ
  m14_tw_spin: ['platespin', 'white', { bg: 'm7soko', h: 560, len: 1420, r: 30, bits: 'star', bc: '#ffffff', o: ['downarrow'], oc: '#a8c8ff' }, {
    u(x, t, c) { bg(x, t, c); B(x, c, 'm7tawa', 128 + sin(t / 90) * 4, 54, 84 * pop(t, 0), { t, a: fin(t, c), r: sin(t / 90) * 0.09 }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 26), n = 9; for (let i = 0; i < n; i++) { const g = seg(t, 60 + i * 24, 260 + i * 24), s0 = 330 + i * 34, u = seg(t, s0, s0 + 330), T2 = c.T[i % c.T.length], b = t / 170 + i / n * TAU, ox = A[0] + cos(b) * 34, oy = A[1] - 4 + sin(b) * 12; if (g <= 0 || u >= 1) continue; const [px, py] = u ? arc([ox, oy], [T2.x + (hash(i) - 0.5) * 16, T2.y - 4], easeIn(u), 22) : [ox, oy]; if (u) line(x, `M${lerp(ox, px, 0.6)} ${lerp(oy, py, 0.6)}L${px} ${py}`, '#d8ecff', 3, 0.6 * u); P(x, 'm7sara', px, py, 26 * g, { sx: 0.3 + 0.7 * Math.abs(cos(t / 70 + i)), r: t / 210 + i, a: f }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── ひらりページ ─────────────
  // ひらり、と 行って もどって 2回
  m14_pg_slash: ['pagecut', 'white', { bg: 'm7soko', mini: true, h: 440, len: 1320, r: 32, bits: 'star', bc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 210) BR(x, c, 'm7peji', 46, 56 + sin(t / 80) * 3, 74 * pop(t, 0), { t: 0, r: sin(t / 90) * 0.1 }); if (t > c.hit + 480) BR(x, c, 'm7peji', 46, 54 + sin(t / 120) * 4, 74 * pop(t, c.hit + 480), { t: 0, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 56); for (let k = 0; k < 2; k++) { const h = c.hit + k * 200, s = k ? -1 : 1, u = seg(t, h - 230, h + 60); if (u > 0 && u < 1) { const S = k ? [p.x + 82, p.y - 34] : A, E = k ? [p.x - 84, p.y - 26] : [p.x + 82, p.y - 34], q = easeInOut(u), px = lerp(S[0], E[0], q), py = lerp(S[1], E[1], q) + sin(q * PI) * (p.y - 4 - (S[1] + E[1]) / 2); Q(x, c, 'm7peji', px, py, 66, { r: s * (0.5 - q) * 0.9, sx: s }); speed(x, px - s * 12, py, s, 0, 4, 0.8); } const v = seg(t, h, h + 260); if (v > 0 && v < 1) ribbon(x, Array.from({ length: 9 }, (_, i) => { const q = i / 8 - 0.5; return [p.x + q * 92 * s, p.y + q * 26 - cos(q * PI) * 12]; }), 9 * (1 - v), COL.white, 1 - v, { over: true, prof: (q) => sin(q * PI) }); } impact(x, t, c, imp(c)); },
  }],
  // 羽を ふると、紙の 鳥が いっせいに
  m14_pg_flock: ['birdflock', 'wind', { bg: 'm7soko', h: 600, len: 1440, r: 28, bits: 'm7tori', bc: '#ffffff', o: ['downarrow'], oc: '#a8b8ff' }, {
    u(x, t, c) { bg(x, t, c); const g = seg(t, 80, 300); BR(x, c, 'm7peji', 60, 50 - sin(g * PI) * 8, 82 * pop(t, 0), { t, a: fin(t, c), r: -sin(t / 60) * 0.12 * g }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 70, 44); for (let k = 0; k < 4; k++) { const v = (t / 700 + k / 4) % 1, y = c.C.y - 16 + k * 11; line(x, `M${v * 340 - 90} ${y}Q${v * 340 - 50} ${y - 7} ${v * 340 - 8} ${y}`, '#e8fff6', 2, sin(v * PI) * 0.8 * f * seg(t, 180, 360)); } birds(x, t, c, 170, 24, A); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── まちぼうけイス ─────────────
  // パカラッ、パカラッ… 4本の 足で 順番に
  m14_ch_kick: ['chairkick', 'orange', { bg: 'm7soko', mini: true, h: 460, len: 1300, r: 28, bits: 'rock', bc: '#d8a060', dust: '#f0e0c8' }, {
    u(x, t, c) { bg(x, t, c); if (t < 170) BR(x, c, 'm7isu', 42, 66, 76 * pop(t, 0), { t: 0 }); },
    f(x, t, c) { const p = c.C, A = from(c, 42, 70), u = seg(t, 150, c.hit - 60), last = c.hit + (c.pops - 1) * 200, z = seg(t, last + 200, last + 460); if (t > 150 && z < 1) { const px = lerp(A[0], p.x - 26, easeIn(u)), hop = u < 1 ? Math.abs(sin(t / 48)) * 9 : 0, k = u < 1 ? 0 : sin(((t - c.hit) / 200) * TAU + PI / 2); Q(x, c, 'm7isu', px + k * 6, lerp(A[1], p.y - 12, u) - hop, 78, { r: u < 1 ? sin(t / 48) * 0.12 : 0.42 + k * 0.14, a: 1 - z }); if (u < 1) speed(x, px - 20, p.y - 10, 1, 0, 4, 0.7 * u); for (let i = 0; i < 5; i++) { const w = ((t + i * 66) % 330) / 330; mist(x, px - 20 - w * 26, p.y + 16 - w * 6, 6 + w * 10, '#f0e0c8', (1 - w) * 0.7 * (1 - z), i); } } impact(x, t, c, imp(c)); for (let k = 0; k < c.pops; k++) { const v = seg(t, c.hit + k * 200, c.hit + k * 200 + 240); if (v > 0 && v < 1) ring(x, p.x + (k % 2 ? 8 : -6), p.y + (k > 1 ? 7 : -6), 6 + v * 24, '#ffe0a0', 1 - v); } stars(x, t, last + 60, p.x, p.y - 20); },
  }],
  // いすが ぽん、ぽん、ぽん、と ならぶ
  m14_ch_sit: ['pleasesit', 'gold', { bg: 'm7soko', h: 640, len: 1460, i: 'note', ic: '#ffd86a', rise: 'star', rc: '#ffe89a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = seg(t, 240, 600); rays(x, 128, 56, 118 * g, '#fff0c0', 0.32 * f, { r: t / 2600, n: 14 }); B(x, c, 'm7isu', 128, 46 - Math.abs(sin(seg(t, 60, 420) * PI * 2)) * 8, 78 * pop(t, 0), { t: 0, a: f }); P(x, 'bang', 176, 28, 24 * pop(t, 160), { a: f, c: '#ffd84a', r: 0.2 }); },
    f(x, t, c) { const f = fin(t, c); [34, 78, 178, 222].forEach((px, i) => { const q = pop(t, 300 + i * 90, 220); if (t > 300 + i * 90) P(x, 'm7isu', px, 92 - sin(seg(t, 300 + i * 90, 520 + i * 90) * PI) * 12, 36 * q, { a: f }); }); heal(x, t, c); },
  }],
  // ───────────── もやもやっ子 ─────────────
  // ふわ〜と 来て、ぎゅうっ
  m14_my_hug: ['misthug', 'purple', { bg: 'm7soko', h: 600, len: 1420, r: 38, bits: 'star', bc: '#d8c8ff', dust: '#c8c0f0', o: ['quest'], oc: '#d8c0ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 230) BR(x, c, 'm7moya', 46, 58, 78 * pop(t, 0), { t: 0 }); if (t > c.hit + 560) BR(x, c, 'm7moya', 46, 58 + sin(t / 170) * 3, 66 * pop(t, c.hit + 560), { t: 0, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 58), u = easeInOut(seg(t, 210, c.hit - 80)), v = seg(t, c.hit + 280, c.hit + 520), sq = t > c.hit - 80 ? Math.abs(sin((t - c.hit) / 90)) * 0.12 : 0; for (let i = 0; i < 12; i++) { const w = ((t + i * 90) % 1080) / 1080, b = i * 0.9 + t / 420; if (t > c.hit - 160) mist(x, p.x + cos(b) * (18 + w * 26), p.y + sin(b) * (12 + w * 14), 9 + w * 10, i % 2 ? '#c8b8f0' : '#8a78d0', (1 - w) * 0.8 * (1 - v), i); } if (t > 210 && v < 1) { const px = lerp(A[0], p.x, u), py = lerp(A[1], p.y - 8, u) + sin(t / 110) * 4 * (1 - u); Q(x, c, 'm7moya', px, py, 70, { sx: 1 + sq, sy: 1 - sq, a: 1 - v }); if (u < 1) for (let i = 1; i < 4; i++) mist(x, lerp(A[0], px, 1 - i * 0.16), py + 8, 10 - i * 2, '#d8d0ff', 0.6, i); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // おなかの 灯りが ぽうっと 大きく
  m14_my_lamp: ['bellylamp', 'gold', { bg: 'm7soko', h: 660, len: 1480, i: 'heart', ic: '#ffb868', rise: 'star', rc: '#ffe89a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 54), k = easeOut(seg(t, 240, 700)); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#181a3a', 0.35 * (1 - k) * f); if (k > 0) { rays(x, cx, cy, 124 * k, '#ffe8a0', 0.42 * f, { r: t / 2800, n: 14 }); for (const [r, a] of [[104, 0.32], [64, 0.5], [34, 0.7]]) glow(x, cx, cy + 8, r * k, '#ffc85a', a * f); } B(x, c, 'm7moya', cx, cy + sin(t / 260) * 3, 82 * pop(t, 0), { t: 0, a: f }); },
    f(x, t, c) { heal(x, t, c); const f = fin(t, c); for (let i = 0; i < 16; i++) { const v = (t / 1400 + hash(i)) % 1; if (t > 320) { const px = hash(i * 3) * 256, py = 116 - v * 96; glow(x, px, py, 9, '#ffc85a', sin(v * PI) * 0.7 * f); tw(x, px, py, 8, '#fff4c8', sin(v * PI) * f, i); } } },
  }],

  // ───────────── 大きなほしがり ─────────────
  // 上から 大きな 手が ずしん
  m14b_hand: ['bighand', 'purple', { bg: 'm7hiroma', h: 540, len: 1280, r: 44, bits: 'star', bc: '#d8b0ff', dust: '#b8a8e0' }, {
    u(x, t, c) { bg(x, t, c); const p = c.C, g = seg(t, 100, c.hit); fill(x, `E${p.x} ${p.y + 16} ${30 * g + 4} ${7 * g + 1}`, '#120a24', 0.5 * g * (1 - seg(t, c.hit + 420, c.hit + 640))); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 90, c.hit)), v = easeInOut(seg(t, c.hit + 330, c.hit + 640)), k = t > c.hit ? sin(seg(t, c.hit, c.hit + 180) * PI) * 0.12 : 0, y = lerp(lerp(-70, p.y - 34, u), -80, v); if (v < 1) { line(x, `M${p.x + 6} -30L${p.x} ${y - 30}`, '#2e1a50', 30); line(x, `M${p.x - 6} -30L${p.x - 11} ${y - 30}`, '#7a5ab8', 2.4, 0.8); P(x, 'm7te', p.x + sin(t / 60) * 2 * (1 - u), y, 88, { sx: 1 + k, sy: 1 - k }); if (u < 1) speed(x, p.x, y - 20, 0, 1, 5, 0.7 * u, '#d8b0ff'); } impact(x, t, c, imp(c)); for (let i = 0; i < 6; i++) { const w = seg(t, c.hit, c.hit + 520); if (w > 0 && w < 1) mist(x, p.x + (i - 2.5) * 18 * (0.5 + w), p.y + 16, 7 + w * 10, '#c8b8f0', (1 - w) * 0.7, i); } },
  }],
  // はあ……… 白い いきが 部屋じゅうに
  m14b_sigh: ['bigsigh', 'purple', { bg: 'm7hiroma', h: 620, len: 1460, r: 30, bits: 'star', bc: '#e8e0ff', dust: '#d8d4f8' }, {
    u(x, t, c) { bg(x, t, c); const [cx, cy] = from(c, 128, 50), g = seg(t, 40, 300), k = 1 - seg(t, 300, 420); for (let i = 0; i < 10; i++) { const v = 1 - ((t / 420 + i / 10) % 1), b = i * 0.63; if (g * k > 0) mist(x, cx + cos(b) * v * 90, cy + sin(b) * v * 40, 5 + v * 7, '#d8d4f8', (1 - v) * 0.8 * g * k, i); } },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 44); for (let i = 0; i < 26; i++) { const s0 = 320 + hash(i * 3) * 420, u = seg(t, s0, s0 + 760), s = i % 2 ? 1 : -1, tx = A[0] + s * (30 + hash(i * 7) * 130), ty = c.C.y + (hash(i) - 0.6) * 40; if (u > 0 && u < 1) mist(x, lerp(A[0], tx, easeOut(u)) + sin(u * 5 + i) * 7, lerp(A[1], ty, easeOut(u)), 12 + u * 22, i % 3 ? '#dcdcff' : '#a8a0e0', (1 - u) * 0.75 * f, i); } for (let k = 0; k < 6; k++) { const v = (t / 620 + k / 6) % 1, y = c.C.y - 24 + k * 9, s = k % 2 ? 1 : -1; line(x, `M${128 + s * v * 150} ${y}Q${128 + s * (v * 150 + 18)} ${y - 6} ${128 + s * (v * 150 + 36)} ${y + 1}`, '#ffffff', 2, sin(v * PI) * 0.7 * f * seg(t, 340, 520)); } impact(x, t, c, imp(c)); },
  }],
  // ぐうう〜っ。ゆかの お皿が はね上がる
  m14b_belly: ['bellyroar', 'purple', { bg: 'm7hiroma', h: 580, len: 1440, r: 32, bits: 'rock', bc: '#c8b0ff', dust: '#c8c0e8' }, {
    u(x, t, c) { bg(x, t, c); const [cx, cy] = from(c, 128, 58); for (let k = 0; k < 4; k++) { const v = ((t - 200) / 640 + k / 4) % 1; if (t > 200) ring(x, cx, cy + 6, 30 + v * 104, k % 2 ? '#ffe0a0' : '#d8b0ff', (1 - v) * 0.8 * fin(t, c), { sy: 0.62 }); } },
    f(x, t, c) { const f = fin(t, c), g = 1 - seg(t, c.hit + 420, c.hit + 640), [cx, cy] = from(c, 128, 58), j = seg(t, 160, c.hit) * sin(t / 26) * 0.05; P(x, 'm7onaka', cx, cy + 6, 92 * pop(t, 0, 260), { a: g, sx: 1 + j, sy: 1 - j }); for (let i = 0; i < 9; i++) { const s0 = 220 + (i % 3) * 70, u = ((t - s0) % 460) / 460, px = 14 + i * 28.5; if (t > s0) P(x, 'm7sara', px, 126 - Math.abs(sin(u * PI)) * (18 + hash(i) * 22), 17, { sx: 0.45 + 0.55 * Math.abs(cos(t / 90 + i)), r: sin(t / 120 + i), a: f }); } impact(x, t, c, imp(c)); },
  }],
  // わける 番: 大皿を 静かに 見て いる
  m14b_quiet: ['quietplate', 'gold', { bg: 'm7hiroma', h: 520, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = seg(t, 120, 620); glow(x, 128, 96, 84, '#ffe0a0', 0.4 * g * f); },
    f(x, t, c) { const f = fin(t, c); pic(x, () => platterCanvas(shareNow.at0 ?? 0, 130), 128, 98 + sin(t / 300) * 1.5, 130, f * seg(t, 60, 300)); for (let i = 0; i < 5; i++) { const v = (t / 1500 + i / 5) % 1; tw(x, 44 + i * 42, 112 - v * 70, 10, '#fff4c8', sin(v * PI) * f, i); } },
  }],
  // わける: 自分の 一品が ふわりと 大皿へ
  m14b_share: ['sharedish', 'gold', { bg: 'm7yoake', h: 860, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), g = seg(t, 160, 620); rays(x, 128, 60, 130 * g, '#ffe8a8', 0.2 * f, { r: t / 3400, n: 14 }); const st = t < 860 ? Math.max(0, (shareNow.step || 1) - 1) : shareNow.step || 1, b = t > 860 ? sin(seg(t, 860, 1080) * PI) * 0.06 : 0; pic(x, () => platterCanvas(Math.max(st, t < 860 ? shareNow.at0 || 0 : 0), 150), 128, 104 - b * 30, 150 * (1 + b), f * seg(t, 0, 180)); },
    f(x, t, c) { const f = fin(t, c), u = seg(t, 420, 860), y = lerp(34 + sin(t / 180) * 2, 96, easeIn(u)); if (u < 1) pic(x, () => dishCanvas(shareNow.dish || {}, 96), 128, y, lerp(78, 46, u) * pop(t, 60, 260), 1, sin(t / 240) * 0.05); const v = seg(t, 860, 1260); if (v > 0 && v < 1) { ring(x, 128, 96, 14 + v * 70, '#fff0b8', 1 - v, { sy: 0.5 }); for (let i = 0; i < 10; i++) { const b = -PI * (0.06 + 0.88 * (i / 9)), r = easeOut(v) * (40 + hash(i) * 26); P(x, i % 2 ? 'heart' : 'star', 128 + cos(b) * r * 1.3, 92 + sin(b) * r, 13, { a: 1 - v ** 2, c: i % 2 ? '#ff8aa4' : '#ffd86a', r: sin(v * 6 + i) * 0.3 }); } } for (let i = 0; i < 6; i++) { const w = (t / 1500 + i / 6) % 1; P(x, i % 2 ? 'heart' : 'star', 30 + i * 40, 122 - w * 90, 9, { a: sin(w * PI) * 0.8 * f * seg(t, 700, 960), c: i % 2 ? '#ffb0c4' : '#ffe89a' }); } },
  }],
};

// 技 → [主役の しゅぞく, 主役の 部分]
export const M7_STAR = {
  m14_tw_lean: ['c14d_m_plate', '全身（倒れこむ）'], m14_tw_spin: ['c14d_m_plate', '全身と、飛ぶお皿'], m14_pg_slash: ['c14d_m_page', '全身（すりぬける）'], m14_pg_flock: ['c14d_m_page', '羽と、紙の鳥'],
  m14_ch_kick: ['c14d_m_chair', '全身（4本の足）'], m14_ch_sit: ['c14d_m_chair', '全身と、ならぶいす'], m14_my_hug: ['c14d_m_mist', '全身（だきつく）'], m14_my_lamp: ['c14d_m_mist', 'おなかの灯り'],
  m14b_hand: ['c14d_big', '大きな手'], m14b_sigh: ['c14d_big', 'ため息'], m14b_belly: ['c14d_big', 'おなか'], m14b_quiet: ['c14d_big', '大皿を見る'], m14b_share: ['c14d_big', '一品と、大皿'],
};
const HEAVY = { m14_tw_lean: 'drop', m14b_hand: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M7)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M7_STAR[id][0]) });
export const m7Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m7Ids = () => [...DEF.keys()];
void back;
