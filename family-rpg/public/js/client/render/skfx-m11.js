// 第5部 第1章 第4幕「大あごの王」: 魔物 6しゅの 自分だけの 技（m15_sk・cl・vu・du・bt・rp）・カゲバシリの長（m15p_）・大あごの王（m15k_）の えんしゅつ
// （絵だけ。しくみは skfx-m9.js・skfx-m10.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
// ・走る 群れは カゲバシリの 細かい 絵（MON_FINE の c15d_raptor）、相棒は 地図の 絵（c15-buddy-art.js の stage 3）を かりる。使えない 時は 小物
// ・大口・がぶり・口に 骨 … 王の 姿の 絵の 顔を 大きく 写す（kingFace）。使えない 時は 正面の あごの 小物
// ・m15k_prop … 骨が 立った 時（shared/battle-c15d.js が ev.fxAs で わたす）
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m11-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { ART } from './skfx-m10.js';
import { MONS, fineOf } from './mon-fine-cache.js';
import { F } from './mon-fine.js';
import { paintC15Buddy } from './c15-buddy-art.js';

const { fin, imp, mark, heal, pop, from, BR, arc, speed, stars } = KIT;
const targets = (c) => (c.all && c.T.length > 1 ? c.T.map((p) => p.x) : c.all ? [70, 128, 186] : [c.C.x]);
const sand = (x, t, a0, n, y0, y1, dir = 1, col = '#ecd8ac', a = 0.65) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + hash(i) * 340, a0 + 560 + hash(i) * 340); if (v > 0 && v < 1) mist(x, dir > 0 ? lerp(-30, 290, v) : lerp(290, -30, v), lerp(y0, y1, hash(i * 3)) - sin(v * PI) * 10, 7 + hash(i * 5) * 12, col, sin(v * PI) * a, i); } };
const chips = (x, t, at, px, py, n = 10, col = '#fff6e4') => { const v = seg(t, at, at + 620); if (v > 0 && v < 1) for (let i = 0; i < n; i++) { const b = -PI * (0.1 + 0.8 * hash(i * 3)), r = v * (34 + hash(i) * 40); fill(x, `E${px + cos(b) * r} ${py + sin(b) * r * 0.8 + v * v * 46} ${2 + hash(i * 5) * 2.4} ${1.8 + hash(i * 7) * 2}`, col, 1 - v); } };
const runner = (x, c, px, py, s, d, a, f = 0) => ART(x, c, 'c15d_raptor', 'm11kage', px, py, s, { a, sx: c.art10?.c15d_raptor === false ? d : -d, f }); // d 1 … 右へ（細かい 絵は 左むき・小物は 右むき）
// 相棒の 絵（1回だけ かく）
export const BUD = new Map();
export function buddyPic(word = '', stage = 3) {
  const key = stage === 3 ? word : `${stage}_${word}`;
  if (BUD.has(key)) return BUD.get(key);
  let im = null;
  try { im = paintC15Buddy(`c15_buddy_${stage}${word ? `_${word}` : ''}`, 'right', 0)?.done?.toCanvas?.() || null; } catch { im = null; }
  BUD.set(key, im);
  return im;
}
const pal = (x, word, cx, by, h, o = {}) => { const im = buddyPic(word); x.save(); x.translate(cx, by); x.scale(o.sx ?? 1, o.sy ?? 1); x.globalAlpha = Math.max(0, Math.min(1, o.a ?? 1)); if (im) { const w = h * im.width / im.height; x.drawImage(im, -w / 2, -h, w, h); } else { x.scale(-1, 1); P(x, 'm11aibou', 0, -h * 0.45, h * 0.9, { a: o.a ?? 1 }); } x.restore(); };
// 相棒が 立つ 所（左の はし。battle-c15d.js の pal が 毎コマ おく。画面の 点で おぼえる）。ほえ終わった 大きい 相棒は ここへ もどる ＝ いつも 1ぴき
export const BUD_HOME = { x: null, y: 0, h: 0 };
export function setBudHome(x, cx, by, h) { const m = x.getTransform?.(); if (m?.a) Object.assign(BUD_HOME, { x: m.a * cx + m.e, y: m.d * by + m.f, h: h * m.d }); }
function budHome(x) { const m = x.getTransform?.(); return m?.a && BUD_HOME.x !== null ? { x: (BUD_HOME.x - m.e) / m.a, y: (BUD_HOME.y - m.f) / m.d, h: BUD_HOME.h / m.d } : { x: -8, y: 140, h: 60 }; }
const footY = (c) => (c.foe ? c.C.y : c.A?.[0]?.y ?? 124); // 味方の 足もと
const jaws = (x, cx, cy, s, k, a, r = 0) => { P(x, 'm11ue', cx, cy - s * 0.26 - k, s, { a, r }); P(x, 'm11shita', cx, cy + s * 0.2 + k, s * 0.94, { a, r: -r }); }; // k … 開き
// 王の 顔を 大きく 写す: 姿の 絵（c15d_king・~open・~bone）の 口の まん中が (cx, cy) に 来る ように かく。W … 絵 ぜんぶの はば。使えない 時 false（正面の あごの 小物で 出す）
export const KING_POSES = ['c15d_king', 'c15d_king~open', 'c15d_king~bone'];
const MOUTH = [0.165, 0.45];
function kingFace(x, c, pose, cx, cy, W, o = {}) {
  const get = (sp) => (MONS.on() && !MONS.slow() && fineOf(sp) ? MONS.small(sp, 0, 99, { scale: 2, first: false }) : null);
  if (c.face15 === undefined) c.face15 = KING_POSES.every((sp) => !!get(sp));
  const im = c.face15 && get(`c15d_king${pose}`);
  if (!im) return false;
  const H = W * im.height / im.width;
  x.save(); x.translate(cx, cy); if (o.r) x.rotate(o.r); x.scale(o.k ?? 1, o.k ?? 1); x.globalAlpha = Math.max(0, Math.min(1, o.a ?? 1)); x.drawImage(im, -W * MOUTH[0], -H * MOUTH[1], W, H); x.restore();
  return true;
}

export const M11 = {
  // ───────────── ホネカブリ ─────────────
  m15_sk_drop: ['ribdrop', 'orange', { bg: 'm11tani', h: 600, len: 1440, r: 42, bits: 'rock', bc: '#fff0d8', dust: '#ecd8ac', o: ['downarrow'], oc: '#c8d8ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 170) BR(x, c, 'm11honeya', 46, 62, 78 * pop(t, 0), { t }); if (t > c.hit + 620) BR(x, c, 'm11honeya', 46, 62, 78 * pop(t, c.hit + 620), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 62), u = seg(t, 170, c.hit - 20), v = seg(t, c.hit + 400, c.hit + 620), s = t > c.hit - 20 ? 1 - Math.abs(sin((t - c.hit) / 60)) * 0.12 * (1 - seg(t, c.hit, c.hit + 300)) : 1; if (u > 0 && v < 1) { const e = arc(A, [p.x, p.y - 22], u, 76); if (!c.foe) BR(x, c, 'm11honeya', e[0], e[1], 84, { t, r: sin(u * PI) * 0.3, sy: s, sx: 2 - s, a: 1 - v }); else P(x, 'm11hone', e[0], e[1], 50, { r: u * 9, a: 1 - v }); } if (t > c.hit) for (let i = 0; i < 2; i++) { const q = seg(t, c.hit + i * 90, c.hit + 520 + i * 90); ring(x, p.x, p.y + 20, 16 + q * 90, '#fff0d0', (1 - q) * 0.9, { sy: 0.28 }); } chips(x, t, c.hit, p.x, p.y + 6, 14); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_sk_house: ['ribhouse', 'gold', { bg: 'm11tani', h: 640, len: 1480, i: 'shield', ic: '#fff0c8', rise: 'star', rc: '#ffe8b0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 50, 110 * seg(t, 100, 400), '#fff0c0', 0.34 * f, { r: t / 2600, n: 12 }); if (!c.foe) BR(x, c, 'm11honeya', 128, 52, 80 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), H = footY(c); for (let i = 0; i < 7; i++) { const u = easeOut(seg(t, 200 + i * 60, 520 + i * 60)), px = 20 + i * 36, h = 88 * u; if (u > 0) for (const [w, col] of [[9, '#54423e'], [6.4, '#fff6e4'], [2, '#ffffff']]) line(x, `M${px} ${H + 26}Q${px - 14} ${H + 26 - h * 0.7} ${px + 10} ${H + 26 - h}`, col, w, f * (w === 2 ? 0.8 : 0.92)); } if (t > 560) line(x, `M22 ${H - 62}L244 ${H - 62}`, '#fff6e4', 6, f * seg(t, 560, 700) * 0.9); heal(x, t, c); },
  }],
  // ───────────── ガラガラシッポ ─────────────
  m15_cl_rattle: ['tailrattle', 'gold', { bg: 'm11tani', h: 640, len: 1460, r: 28, bits: 'star', bc: '#ffe8a0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm11gara', 74, 66, 82 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 150, 48), k = t < 1040 ? sin(t / 22) : 0; for (let i = 0; i < 6; i++) { const v = seg(t, 180 + i * 110, 760 + i * 110); if (v > 0 && v < 1) ring(x, lerp(cx, 128, v), lerp(cy - 10, c.C.y, v), 12 + v * 120, i % 2 ? '#ffd860' : '#fff8e0', (1 - v) * 0.9, { sy: 0.45 }); } P(x, 'm11shippo', cx, cy - (c.foe ? 18 : 0), (c.foe ? 46 : 74) * pop(t, 60), { a: f, r: k * 0.16 }); for (const s of [-1, 1]) for (let i = 0; i < 2; i++) line(x, `M${cx + s * (26 + i * 9)} ${cy - 32}Q${cx + s * (32 + i * 9)} ${cy - 22} ${cx + s * (26 + i * 9)} ${cy - 12}`, '#ffffff', 2.6, f * Math.abs(k)); impact(x, t, c, imp(c)); },
  }],
  m15_cl_spin: ['bonetailspin', 'orange', { bg: 'm11tani', h: 440, len: 1400, r: 28, bits: 'star', bc: '#fff0c8' }, {
    u(x, t, c) { bg(x, t, c); if (t < 150 || t > c.hit + 660) BR(x, c, 'm11gara', 46, 64, 78 * pop(t, t < 150 ? 0 : c.hit + 660), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 150, c.hit - 30)), v = seg(t, c.hit + 480, c.hit + 660), px = lerp(A[0], p.x - 26, u) - v * 60, py = lerp(A[1], p.y - 14, u) - v * 20, on = t > 150 && v < 1; if (on && !c.foe) BR(x, c, 'm11gara', px, py, 78, { t, a: 1 - v, sx: cos(t / 60) < 0 ? -1 : 1 }); for (let i = 0; i < 3; i++) { const at = c.hit + i * 200, g = seg(t, at - 80, at + 70), o = 1 - seg(t, at + 90, at + 320), y = p.y - 16 + i * 12; if (g > 0 && o > 0) { const d = i % 2 ? -1 : 1; ribbon(x, Array.from({ length: 14 }, (_, j) => { const q = j / 13 * g; return [p.x + d * lerp(-62, 62, q), y - sin(q * PI) * -20]; }), 13 * o, ['#b8741c', '#ffd860', '#fffbe8'], o); P(x, 'm11shippo', p.x + d * lerp(-62, 62, g), y + sin(g * PI) * 20, 36, { a: o, r: d * (g * 2.4 - 0.4) }); } } impact(x, t, c, imp(c)); },
  }],
  // ───────────── ソラノソウジヤ ─────────────
  m15_vu_sweep: ['bigsweep', 'wind', { bg: 'm11tani', h: 680, len: 1480, r: 32, bits: 'feather', bc: '#c8d8f8', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm11souji', 52, 54, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y, u = easeInOut(seg(t, 240, c.hit + 60)), w = easeInOut(seg(t, c.hit + 60, 1100)); sand(x, t, 260, 26, H - 24, H + 22, 1); const px = w > 0 ? lerp(240, 60, w) : lerp(10, 240, u); if (t > 200) { P(x, 'm11houki', px, H - 24 - Math.abs(sin(t / 90)) * 8, 84 * pop(t, 200), { a: f, r: sin(t / 110) * 0.3 }); for (let i = 0; i < 4; i++) line(x, `M${px - (w > 0 ? -1 : 1) * (26 + i * 13)} ${H + 14 - i * 5}Q${px - (w > 0 ? -1 : 1) * (50 + i * 13)} ${H + 2 - i * 7} ${px - (w > 0 ? -1 : 1) * (76 + i * 12)} ${H + 12 - i * 5}`, '#ffffff', 3, 0.8 * f * (u > 0.05 && u < 1 ? 1 : 0.4)); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_vu_check: ['shinecheck', 'cyan', { bg: 'm11tani', h: 640, len: 1480, i: 'heart', ic: '#ff9ab8', rise: 'star', rc: '#c8f8ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 50); rays(x, cx, cy, 104 * seg(t, 100, 400), '#c8f8ff', 0.36 * f, { r: t / 2400, n: 12 }); if (!c.foe) BR(x, c, 'm11souji', cx, cy, 84 * pop(t, 0), { t, a: f, r: sin(t / 160) * 0.08 }); },
    f(x, t, c) { const f = fin(t, c), H = footY(c), xs = c.A?.length > 1 ? c.A.map((p) => p.x) : [44, 100, 156, 212]; xs.forEach((px, i) => { const s = t - 260 - i * 120; if (s > 0 && s < 620) { const q = sin(s / 60) * 15; fill(x, `R${px + q - 9} ${H - 20} 18 12 4`, '#ff9ab0', f); fill(x, `R${px + q - 7} ${H - 18} 14 3 1`, '#ffe0e8', f); } if (s > 420) P(x, 'bigstar', px + 13, H - 24, 15 * pop(t, 680 + i * 120), { a: f, c: '#ffffff', r: t / 500 }); }); heal(x, t, c); },
  }],
  // ───────────── スナケムリン ─────────────
  m15_du_sneeze: ['sandsneeze', 'gold', { bg: 'm11tani', h: 700, len: 1520, r: 34, bits: 'rock', bc: '#ecd0a0', dust: '#f0dcb0', o: ['spiral'], oc: '#fff0c0' }, {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 160, 560), v = seg(t, 600, 740), k = v > 0 ? 1.5 - v * 0.7 : 1 + u * 0.4 + sin(t / 26) * 0.03 * u; if (t < 740 || t > 1160) BR(x, c, 'm11suna', 128, 56, 78 * pop(t, t > 1160 ? 1160 : 0), { t, a: t > 1160 ? fin(t, c) : 1 - v, sx: t > 1160 ? 1 : k, sy: t > 1160 ? 1 : 2 - k }); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 58), H = c.C.y; for (let i = 0; i < 46; i++) { const s0 = 590 + hash(i) * 110, v = seg(t, s0, s0 + 660), a = hash(i * 3) * TAU, R = 40 + hash(i * 5) * 110; if (v > 0 && v < 1) mist(x, cx + cos(a) * R * easeOut(v), lerp(cy, H, v * 0.9) + sin(a) * R * 0.4 * easeOut(v), 9 + v * 20, ['#f0d8a4', '#e0bc80', '#fff0cc'][i % 3], sin(v * PI) * 0.8, i); } if (t > 220 && t < 600 && c.foe) for (let i = 0; i < 5; i++) { const v = (t / 260 + i / 5) % 1, a = i / 5 * TAU; mist(x, cx + cos(a) * 60 * (1 - v), cy + sin(a) * 30 * (1 - v), 7, '#f0d8a4', 0.7 * v, i); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_du_hide: ['dustveil', 'gold', { bg: 'm11tani', h: 660, len: 1480, i: 'feather', ic: '#c8f0ff', rise: 'star', rc: '#ffe8b0' }, {
    u(x, t, c) { bg(x, t, c); const [cx, cy] = from(c, 128, 48); if (!c.foe) BR(x, c, 'm11suna', cx, cy, 78 * pop(t, 0), { t, a: fin(t, c), sy: 1 + sin(t / 110) * 0.05 }); },
    f(x, t, c) { const f = fin(t, c), H = footY(c); heal(x, t, c); for (let i = 0; i < 34; i++) { const v = seg(t, 180 + hash(i) * 380, 760 + hash(i) * 380), px = hash(i * 7) * 270 - 8, up = sin(t / 300 + i) * 3; if (v > 0) mist(x, px, H + 16 - hash(i * 3) * 30 + up, 9 + v * 13, i % 3 ? '#ecd4a4' : '#fff0cc', 0.5 * v * f, i); } for (const [px, k] of [[52, 0], [128, 1], [206, 2]]) if (t > 700 && sin(t / 260 + k * 2) > -0.6) for (const s of [-1, 1]) { fill(x, `E${px + s * 5} ${H - 4} 3 3.6`, '#ffffff', f); fill(x, `E${px + s * 5} ${H - 3.4} 1.7 2.2`, '#2c2018', f); } },
  }],
  // ───────────── ホネミガキ ─────────────
  m15_bt_tackle: ['shinetackle', 'cyan', { bg: 'm11oku', h: 560, len: 1420, r: 36, bits: 'star', bc: '#d8fcff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 160) BR(x, c, 'm11tsuya', 44, 66, 78 * pop(t, 0), { t }); if (t > c.hit + 640) BR(x, c, 'm11tsuya', 46, 66, 78 * pop(t, c.hit + 640), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 44, 66), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 380, c.hit + 640), hop = t > c.hit ? Math.abs(sin((t - c.hit) / 64)) * 16 * (1 - v) : 0, px = lerp(A[0], p.x - 26, u) - v * 40, py = lerp(A[1], p.y - 10, u) - hop; if (t > 160 && v < 1) { for (let i = 1; i < 9; i++) { const q = u - i * 0.06; if (q > 0 && u < 1) P(x, 'star', lerp(A[0], p.x - 26, q), lerp(A[1], p.y - 10, q) + (i % 3 - 1) * 12, 16 - i, { a: 1 - i / 10, c: ['#ffffff', '#8af0ff', '#d8b0ff'][i % 3], r: t / 90 + i }); } if (!c.foe) BR(x, c, 'm11tsuya', px, py, 80, { t, a: 1 - v, r: u * 0.16 }); else P(x, 'bigstar', px, py, 34, { a: 1 - v, r: t / 60, c: '#a8f4ff' }); if (u < 1) speed(x, px, py, 1, 0.1, 5, 0.8); } stars(x, t, c.hit, p.x, p.y - 26, 6, 34); impact(x, t, c, imp(c)); },
  }],
  m15_bt_shine: ['rainbowshine', 'white', { bg: 'm11oku', h: 680, len: 1500, r: 30, bits: 'star', bc: '#ffffff', o: ['downarrow'], oc: '#c8c0ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 56); rays(x, cx, cy, 120 * seg(t, 200, 560), '#e8d8ff', 0.42 * f, { r: t / 2000, n: 14 }); if (!c.foe) BR(x, c, 'm11tsuya', cx, cy, 88 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 56); ['#ff9ab0', '#ffd07a', '#f8f890', '#9af0b0', '#8ad8ff', '#a8a8ff', '#e0a0f8'].forEach((col, i) => { const v = seg(t, 240 + i * 60, 940 + i * 60); if (v > 0 && v < 1) ring(x, lerp(cx, 128, v), lerp(cy, c.C.y, v * v), 14 + v * 128, col, sin(v * PI) * 0.95, { sy: 0.62 }); }); const g = seg(t, 200, 520); if (g > 0 && g < 1) line(x, `M${cx - 40 + g * 70} ${cy - 30}L${cx - 56 + g * 70} ${cy + 26}`, '#ffffff', 7, sin(g * PI) * 0.8); P(x, 'bigstar', cx + 20, cy - 24, 34 * pop(t, 380), { a: f, c: '#ffffff', r: t / 700 }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── カゲバシリ ─────────────
  m15_rp_dash: ['shadowdash', 'purple', { bg: 'm11oku', h: 560, len: 1400, r: 30, bits: 'star', bc: '#a8b8ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 200) BR(x, c, 'm11kage', 42, 60, 80 * pop(t, 0), { t, a: 1 - seg(t, 120, 200) * 0.7 }); if (t > c.hit + 620) BR(x, c, 'm11kage', 46, 60, 80 * pop(t, c.hit + 620), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 42, 60); for (let i = 0; i < 2; i++) { const at = c.hit + i * 200, u = seg(t, at - 190, at + 60), d = i ? -1 : 1, X0 = i ? p.x + 84 : c.foe ? A[0] : -10, X1 = p.x + d * 84; if (u > 0 && u < 1) for (let k = 5; k >= 0; k--) { const q = u - k * 0.07; if (q > 0) { const px = lerp(X0, X1, q), py = p.y - 10 - sin(q * PI) * 8; if (c.foe) runner(x, c, px, py, 50, d, k ? 0.2 : 0.95, F.hit); else BR(x, c, 'm11kage', px, py, 74, { a: k ? 0.16 : 1, f: F.hit, sx: d }); } } const g = seg(t, at - 30, at + 60), o = 1 - seg(t, at + 90, at + 330); if (g > 0 && o > 0) ribbon(x, Array.from({ length: 12 }, (_, j) => { const q = j / 11 * g; return [p.x + d * lerp(-60, 60, q), p.y - 8 + d * lerp(-20, 20, q)]; }), 12 * o, ['#2c3a9c', '#9ab0ff', '#f4f6ff'], o); } impact(x, t, c, imp(c)); },
  }],
  m15_rp_glare: ['bravestare', 'purple', { bg: 'm11oku', h: 640, len: 1480, r: 28, bits: 'star', bc: '#ffe08a', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 160, 420); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#101838', 0.4 * k * f); if (!c.foe) BR(x, c, 'm11kage', 128 + sin(t / 24) * 1.6, 80, 74 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 42), k = pop(t, 200, 260), bl = sin(t / 340) > 0.97 ? 0.2 : 1; glow(x, cx, cy - (c.foe ? 14 : 0), 60, '#ffd84a', 0.4 * f * k); P(x, 'm11me', cx, cy - (c.foe ? 14 : 0), (c.foe ? 72 : 104) * k, { a: f, sy: bl }); for (let i = 0; i < 4; i++) { const v = seg(t, 420 + i * 100, 900 + i * 100); if (v > 0 && v < 1) ring(x, lerp(cx, 128, v), lerp(cy, c.C.y, v), 14 + v * 110, '#ffd84a', (1 - v) * 0.7, { sy: 0.4 }); } for (const s of [-1, 1]) P(x, 'sweat', cx + s * (c.foe ? 46 : 62), cy + 8 + ((t / 500) % 1) * 14, 14, { a: f * (1 - (t / 500) % 1) }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],

  // ───────────── カゲバシリの長 ─────────────
  m15p_claw: ['moonclaw', 'purple', { bg: 'm11tani', h: 500, len: 1220, r: 40, bits: 'star', bc: '#c8d4ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, g = easeIn(seg(t, 200, c.hit)), o = 1 - seg(t, c.hit + 160, c.hit + 480); if (g > 0 && o > 0) { P(x, 'm11tsume', p.x + lerp(46, 0, g), p.y - 8 + lerp(-50, 0, g), 92, { a: o * Math.min(1, g * 3), r: 0.5, sy: 0.4 + g * 0.6 }); if (g < 1) speed(x, p.x + lerp(46, 0, g), p.y - 8 + lerp(-50, 0, g), -0.6, 0.8, 5, 0.8); } impact(x, t, c, imp(c)); },
  }],
  m15p_tail: ['sandturn', 'orange', { bg: 'm11tani', h: 640, len: 1440, r: 34, bits: 'rock', bc: '#ecd0a0', dust: '#f0dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y, g = easeInOut(seg(t, 200, c.hit + 60)), o = 1 - seg(t, 900, 1160); if (g > 0 && o > 0) { const pts = Array.from({ length: 18 }, (_, j) => { const q = j / 17 * g, a = PI * (0.05 + 0.9 * q); return [128 - cos(a) * 124, H - 26 + sin(a) * 34]; }); ribbon(x, pts, 24 * o, ['#8a6434', '#f0d498', '#fff8e0'], o * 0.95); const e = pts.at(-1); P(x, 'm11o', e[0], e[1], 44, { a: o, r: g * 2.2 - 1 }); for (let i = 0; i < 20; i++) { const q = hash(i) * g, a = PI * (0.05 + 0.9 * q), v = (t / 420 + hash(i * 3)) % 1; mist(x, 128 - cos(a) * 124, H - 16 + sin(a) * 34 - v * 28, 8 + v * 12, i % 2 ? '#f0d8a4' : '#dcb880', (1 - v) * 0.7 * o, i); } } impact(x, t, c, imp(c)); },
  }],
  m15p_cry: ['packcry', 'purple', { bg: 'm11tani', h: 640, len: 1440, r: 28, bits: 'star', bc: '#c8d4ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 46), f = fin(t, c); for (let i = 0; i < 7; i++) { const v = seg(t, 160 + i * 90, 760 + i * 90); if (v > 0 && v < 1) for (const [r, a] of [[0, 1], [6, 0.5]]) ring(x, lerp(cx, 128, v), lerp(cy, c.C.y, v), 10 + v * 130 + r, i % 2 ? '#8aa0ff' : '#e8ecff', (1 - v) * a, { sy: 0.5 }); } for (const [px, s, k] of [[28, 34, 0], [66, 26, 1], [192, 26, 2], [230, 34, 3]]) P(x, 'm11me', px, 26 + (k % 2) * 8, s * pop(t, 260 + k * 70), { a: f * (sin(t / 380 + k) > 0.95 ? 0.1 : 0.9) }); impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 群れが まわりを 走りだす
  m15p_call: ['packcircle', 'purple', { bg: 'm11tani', h: 520, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); for (let i = 0; i < 5; i++) { const a = t / 330 + i / 5 * TAU, y = sin(a); if (y < 0) runner(x, c, 128 + cos(a) * 116, 60 + y * 20, 34, sin(a) < 0 ? 1 : -1, seg(t, 200 + i * 60, 400 + i * 60) * fin(t, c) * 0.9, F.hit); } },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 5; i++) { const a = t / 330 + i / 5 * TAU, y = sin(a), k = seg(t, 200 + i * 60, 400 + i * 60) * f; for (let j = 1; j < 4; j++) mist(x, 128 + cos(a - j * 0.13) * 116, 92 + sin(a - j * 0.13) * 34 + 14, 7 + j * 2, '#f0dcb0', k * (0.6 - j * 0.14), i + j); if (y >= 0) runner(x, c, 128 + cos(a) * 116, 88 + y * 28, 54, -1, k, F.hit); } P(x, 'bang', 128, 20, 34 * pop(t, 430), { a: f, c: '#ff6a4a' }); },
  }],
  // 飛びかかり: 左右から 1ぴきずつ
  m15p_pounce: ['packpounce', 'purple', { bg: 'm11tani', h: 600, len: 1460, r: 34, bits: 'star', bc: '#c8d4ff', dust: '#f0dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const xs = targets(c), H = c.C.y; xs.forEach((px, i) => { const s0 = 120 + i * 60, u = seg(t, s0, c.hit + i * 36), v = seg(t, c.hit + i * 36, c.hit + 420 + i * 36), d = i % 2 ? -1 : 1, A = [d > 0 ? -30 : 286, H - 10], e = v > 0 ? arc([px, H - 24], [px + d * 150, H - 20], v, 40) : arc(A, [px, H - 24], u, 60); if (u > 0 && v < 1) runner(x, c, e[0], e[1], 56, d, 1 - v * v, F.hit); const g = seg(t, c.hit + i * 36 - 40, c.hit + i * 36 + 50), o = 1 - seg(t, c.hit + 120 + i * 36, c.hit + 400 + i * 36); if (g > 0 && o > 0) P(x, 'm11tsume', px, H - 8, 54, { a: o, r: d * 0.5, sy: g }); }); impact(x, t, c, imp(c)); },
  }],
  m15p_lost: ['packlost', 'gold', { bg: 'm11tani', h: 480, len: 1240 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 3; i++) { const a = t / 260 + i * 2; runner(x, c, [34, 222, 128][i], [116, 118, 126][i], 42, sin(a) > 0 ? 1 : -1, f * pop(t, i * 60)); stars(x, (t + i * 140) % 640, 0, [34, 222, 128][i], [92, 94, 102][i], 4, 17); } P(x, 'm10hatena', 176, 24 + sin(t / 130) * 3, 30 * pop(t, 120), { a: f, c: '#ffe04a' }); },
  }],
  // 命令: 背中を合わせる
  m15p_back: ['backtoback', 'gold', { bg: 'm11tani', h: 520, len: 1260 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 66, 116 * seg(t, 300, 560), '#ffe8a0', 0.4 * f, { r: t / 2200, n: 12 }); },
    f(x, t, c) { const f = fin(t, c), u = back(seg(t, 80, 360)), k = t > 360 ? 1 + Math.max(0, 0.1 - (t - 360) / 1600) * sin((t - 360) / 40) : 1; if (u < 1 && t < 360) for (const s of [-1, 1]) { x.save(); x.beginPath(); x.rect(s < 0 ? -40 : 128 + (1 - u) * 60, -20, s < 0 ? 168 - (1 - u) * 60 : 200, 200); x.clip(); P(x, 'm11senaka', 128 + s * (1 - u) * 60, 72, 100, { a: Math.min(1, u * 3) }); x.restore(); } else P(x, 'm11senaka', 128, 72, 100 * k, { a: f }); const v = seg(t, 360, 820); if (v > 0 && v < 1) for (const r of [0, 14]) ring(x, 128, 74, 30 + v * 70 + r, r ? '#ffffff' : '#ffd84a', 1 - v); if (t > 420) for (const s of [-1, 1]) P(x, 'shield', 128 + s * 74, 66, 34 * pop(t, 420), { a: f, c: '#8ac8ff' }); },
  }],

  // ───────────── 大あごの王 ─────────────
  m15k_tail: ['kingtail', 'orange', { bg: 'm11oku', h: 560, len: 1320, r: 44, bits: 'rock', bc: '#e0c8a0', dust: '#f0dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, g = easeIn(seg(t, 160, c.hit)), v = easeOut(seg(t, c.hit, c.hit + 380)), px = v > 0 ? lerp(p.x, p.x - 130, v) : lerp(p.x + 170, p.x, g), a = 1 - seg(t, c.hit + 200, c.hit + 380); if (g > 0 && a > 0) { ribbon(x, Array.from({ length: 12 }, (_, j) => [px + 20 + j * 9, p.y - 8 - sin(j / 11 * PI) * 18]), 18, ['#54468c', '#a898dc', '#e8e0ff'], 0.5 * a); P(x, 'm11o', px, p.y - 12, 108, { a, r: -0.2 + g * 0.3, sx: -1 }); } impact(x, t, c, imp(c)); },
  }],
  m15k_step: ['kingstep', 'orange', { bg: 'm11oku', h: 620, len: 1460, r: 34, bits: 'rock', bc: '#d8bc90', dust: '#f0dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y; for (let i = 0; i < 2; i++) { const at = c.hit - 240 + i * 240, u = easeIn(seg(t, at - 260, at)), o = 1 - seg(t, at + 260, at + 460), px = i ? 178 : 78, d = i ? -1 : 1; if (u > 0 && o > 0) P(x, 'm11ashi', px, lerp(-60, H - 34, u) - seg(t, at + 260, at + 460) * 60, 96, { a: o, sx: d, sy: t > at ? 1 - 0.1 * (1 - seg(t, at, at + 160)) : 1 }); for (let k = 0; k < 3; k++) { const v = seg(t, at + k * 60, at + 560 + k * 60); if (v > 0 && v < 1) ring(x, px, H + 14, 18 + v * 120, k % 2 ? '#fff4d8' : '#d8a860', (1 - v) * 0.9, { sy: 0.26 }); } chips(x, t, at, px, H + 6, 12, '#d8bc90'); } impact(x, t, c, imp(c)); },
  }],
  m15k_breath: ['kingbreath', 'wind', { bg: 'm11oku', h: 660, len: 1460, r: 28, bits: 'leaf', bc: '#d8c088' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 46), xs = targets(c), H = c.C.y; for (const s of [-1, 1]) for (let i = 0; i < 26; i++) { const s0 = 160 + i * 22, v = seg(t, s0, s0 + 560), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 60; if (v > 0 && v < 1) mist(x, lerp(cx + s * 9, tx + s * 24, easeOut(v)), lerp(cy, H + 6, v), 5 + v * 22, i % 3 ? '#fff8ec' : '#f0d8a4', sin(v * PI) * 0.7, i); } sand(x, t, 420, 18, H, H + 24, 1); impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 大口（下に、立てる 骨が 光る）
  m15k_open: ['bigjaw', 'red', { bg: 'm11oku', h: 520, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), u = seg(t, 80, 340), o = t > 360, z = o ? 1 + 0.09 * back(seg(t, 360, 620)) : 0.94 + u * 0.06, sh = o && t < 900 ? sin(t / 20) * 1.6 : 0; if (!kingFace(x, c, o ? '~open' : '', 104 + sh, 70, 430, { a: f * Math.min(1, u * 2), k: z })) { const k = o ? 34 * back(seg(t, 360, 620)) : 2; fill(x, `E128 66 48 ${20 + k * 0.8}`, '#5a1c3c', 0.9 * f * u); jaws(x, 128 + sh, 64, 104 * pop(t, 60, 260), k, f); } if (o) for (let i = 0; i < 3; i++) { const v = seg(t, 380 + i * 110, 900 + i * 110); if (v > 0 && v < 1) ring(x, 96, 74, 24 + v * 120, i % 2 ? '#ffffff' : '#ffb08a', 1 - v); } const b = seg(t, 760, 980); if (b > 0) { glow(x, 74, 124, 46, '#ffe08a', 0.7 * b * f); P(x, 'm11hone', 74, 124 - Math.abs(sin(t / 170)) * 5, 58 * back(b), { a: f, r: PI / 2 + sin(t / 130) * 0.08 }); P(x, 'bang', 124, 112, 26 * back(b), { a: f, c: '#ffd84a' }); } },
  }],
  // がぶり: 上と 下から あごが 閉じる
  m15k_bite: ['kingbite', 'red', { bg: 'm11oku', h: 560, len: 1420, r: 46, bits: 'star', bc: '#fff0d8', dust: '#f0dcb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 200, c.hit)), a = Math.min(1, seg(t, 60, 220)) * (1 - seg(t, c.hit + 280, c.hit + 520)), sh = t > c.hit ? sin((t - c.hit) / 26) * 3 * (1 - seg(t, c.hit, c.hit + 260)) : 0, q = seg(t, c.hit + 280, c.hit + 520); if (a > 0 && !kingFace(x, c, t < c.hit - 30 ? '~open' : '', lerp(p.x + 96, p.x + 4, u) + q * 60 + sh, lerp(p.y - 74, p.y - 12, u) - q * 40, 360, { a, r: lerp(0.12, -0.06, u) })) jaws(x, p.x, p.y - 12, 92, lerp(40, 0, u) + sh, a); for (let i = 0; i < 2; i++) { const v = seg(t, c.hit + i * 80, c.hit + 520 + i * 80); if (v > 0 && v < 1) ring(x, p.x, p.y - 8, 24 + v * 110, i ? '#ffffff' : '#ffb08a', 1 - v); } impact(x, t, c, imp(c)); },
  }],
  // 口に 骨（あが…あが…）
  m15k_stuck: ['jawstuck', 'gold', { bg: 'm11oku', h: 480, len: 1240 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), k = sin(t / 60), s = pop(t, 20); if (!kingFace(x, c, '~bone', 104 + k * 1.8, 70 + Math.abs(sin(t / 120)) * 2, 400, { a: f, k: 0.9 + Math.min(1, s) * 0.1, r: sin(t / 170) * 0.03 })) { fill(x, 'E128 66 44 40', '#5a1c3c', 0.9 * f * s); jaws(x, 128 + k * 1.4, 64, 100 * s, 26 - Math.abs(k) * 2, f); P(x, 'm11hone', 128, 68, 78 * s, { a: f }); } for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const v = (t / 520 + i / 2 + (d > 0 ? 0.25 : 0)) % 1; P(x, 'sweat', 150 + d * (40 + v * 22), 30 - sin(v * PI) * 16 + v * 14, 17, { a: f * (1 - v), r: d * 0.5 }); } },
  }],
  // 命令: 骨を立てる（せえの…）
  m15k_raise: ['boneraise', 'gold', { bg: 'm11oku', h: 560, len: 1220 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 84, 110 * seg(t, 200, 480), '#ffe8a0', 0.34 * f, { r: t / 2400, n: 12 }); },
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 160, 620)), j = u > 0 && u < 1 ? sin(t / 24) * 2 : 0, r = PI / 2 * (1 - u * 0.62); for (const s of [-1, 0, 1]) { const y = lerp(116, 98, u) + Math.abs(s) * 5, px = 128 + s * 34; line(x, `M${px} 150Q${px - 3} ${y + 22} ${px} ${y}`, '#4a2c24', 11, f); line(x, `M${px} 150Q${px - 3} ${y + 22} ${px} ${y}`, ['#e8584a', '#4a8ae0', '#5ab868'][s + 1], 8, f); fill(x, `E${px} ${y - 2} 6.4 6`, '#4a2c24', f); fill(x, `E${px} ${y - 2} 5 4.8`, '#ffe0c4', f); } P(x, 'm11hone', 128 + j, lerp(108, 74, u), 104 * pop(t, 0), { a: f, r }); for (let i = 0; i < 6; i++) { const v = seg(t, 200 + i * 60, 620 + i * 60), px = 30 + i * 39; if (v > 0 && v < 1) line(x, `M${px} ${120 - v * 60}L${px} ${106 - v * 60}`, '#fff4c8', 4, sin(v * PI)); } },
  }],
  // ガキーン: 骨が 立った
  m15k_prop: ['boneprop', 'gold', { bg: 'm11oku', h: 560, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 66, 130 * seg(t, c.hit, c.hit + 200), '#ffe08a', 0.5 * f, { r: t / 2000, n: 16 }); },
    f(x, t, c) { const f = fin(t, c), u = easeIn(seg(t, 120, c.hit)), on = t >= c.hit, sh = on ? sin((t - c.hit) / 24) * 5 * (1 - seg(t, c.hit, c.hit + 420)) : 0, s = pop(t, 0); if (kingFace(x, c, on ? '~bone' : '~open', 116 + sh, 66, 430, { a: f, k: on ? 1 + 0.06 * (1 - seg(t, c.hit, c.hit + 260)) : 1 })) { if (!on) P(x, 'm11hone', lerp(70, 104, u), lerp(170, 72, u), 74, { a: f, r: (1 - u) * 1.3 }); } else { const k = on ? 26 + sh : 34; fill(x, 'E128 64 46 42', '#5a1c3c', 0.9 * f * s); jaws(x, 128, 62, 100 * s, k, f); P(x, 'm11hone', 128, lerp(168, 66, u), 80, { a: f, r: (1 - u) * 1.2 }); } for (let i = 0; i < 3; i++) { const v = seg(t, c.hit + i * 80, c.hit + 520 + i * 80); if (v > 0 && v < 1) for (const y of [44, 92]) ring(x, 108, y, 10 + v * 62, i % 2 ? '#ffffff' : '#ffd84a', 1 - v); } stars(x, t, c.hit, 108, 40, 7, 46); stars(x, t, c.hit + 160, 108, 98, 7, 52); if (t > c.hit + 120) for (const d of [-1, 1]) P(x, 'bang', d < 0 ? 34 : 200, 34, 32 * pop(t, c.hit + 120), { a: f, c: '#ffd84a', r: d * 0.26 }); },
  }],
  // 王の 声（谷じゅうが ゆれる）
  m15k_roar: ['kingroar', 'purple', { bg: 'm11oku', h: 560, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#1c1438', 0.36 * seg(t, 160, 420) * fin(t, c)); },
    f(x, t, c) { const [cx, cy] = from(c, 128, 44), f = fin(t, c); for (let i = 0; i < 9; i++) { const v = seg(t, 240 + i * 100, 900 + i * 100); if (v > 0 && v < 1) for (const r of [0, 7]) ring(x, cx, cy, 16 + v * 170 + r, i % 2 ? '#c8b4ff' : '#fff0e0', (1 - v) * (r ? 0.45 : 0.95), { sy: 0.7 }); } for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.1, q = Math.abs(sin(t / 60 + i)) * 12, k = seg(t, 260, 420) * (1 - seg(t, 1180, 1400)); line(x, `M${cx + cos(a) * (62 + q)} ${cy + sin(a) * (46 + q)}L${cx + cos(a) * (92 + q)} ${cy + sin(a) * (70 + q)}`, '#e8dcff', 3, 0.7 * k); } for (let i = 0; i < 12; i++) { const v = seg(t, 360 + hash(i) * 500, 1000 + hash(i) * 500); if (v > 0 && v < 1) fill(x, `E${hash(i * 7) * 256} ${lerp(-10, 150, v * v)} ${2 + hash(i * 3) * 3} ${2 + hash(i * 5) * 2.4}`, '#a898b8', 0.9 * f); } },
  }],
  // 相棒の 声: 前に 出る → 息を すう → 大きく ほえる
  m15k_buddy: ['buddyroar', 'gold', { bg: 'm11oku', h: 760, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 100, 84, 170 * seg(t, c.hit, c.hit + 260), '#ffe08a', 0.5 * f, { r: t / 2600, n: 18 }); },
    f(x, t, c) { const f = fin(t, c), u = easeOut(seg(t, 0, 380)), q = seg(t, 420, c.hit - 30), ho = t < 380 ? Math.abs(sin(t / 62)) * 5 : 0, R = t > c.hit - 30, B = easeOut(seg(t, 1200, 1530)), sh = R && t < 1300 ? sin(t / 18) * 1.4 : 0, px = lerp(-50, 88, u) + sh; if (R) for (let i = 0; i < 7; i++) { const v = seg(t, c.hit + i * 80, c.hit + 620 + i * 80); if (v > 0 && v < 1) for (const r of [0, 8]) ring(x, px + 34, 84, 16 + v * 200 + r, i % 2 ? '#fff4c8' : '#ffb84a', (1 - v) * (r ? 0.5 : 1), { sy: 0.8 }); } if (q > 0 && !R) for (let i = 0; i < 10; i++) { const v = (t / 260 + hash(i)) % 1, a = -0.9 + hash(i * 3) * 1.8; line(x, `M${px + 34 + cos(a) * (70 - v * 50)} ${84 + sin(a) * (70 - v * 50)}L${px + 34 + cos(a) * (82 - v * 50)} ${84 + sin(a) * (82 - v * 50)}`, '#ffffff', 2.4, sin(v * PI) * 0.8); } const k = R ? 1.06 : 1 + q * 0.1; { const o = budHome(x), hop = B > 0 && B < 1 ? Math.abs(sin(t / 50)) * 3 : 0; pal(x, R && B <= 0 ? 'roar' : '', lerp(px, o.x, B), lerp(138, o.y, B) - ho - hop, lerp(104, o.h, B), { sx: lerp(k, 1, B), sy: lerp(R ? 1.02 : 1 + q * 0.04, 1, B) }); } if (R) for (let i = 0; i < 5; i++) { const v = seg(t, c.hit + 60 + i * 70, c.hit + 620 + i * 70), a = -0.7 + i * 0.35; if (v > 0 && v < 1) line(x, `M${px + 48 + cos(a) * (24 + v * 90)} ${82 + sin(a) * (24 + v * 90)}L${px + 48 + cos(a) * (50 + v * 110)} ${82 + sin(a) * (50 + v * 110)}`, '#fff8d8', 6, 1 - v); } },
  }],
  // 巣の ほうを 見る（しずかに）
  m15k_look: ['emptynest', 'blue', { bg: 'm11oku', h: 700, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#1c2450', 0.3 * seg(t, 100, 500) * fin(t, c)); },
    f(x, t, c) { const f = fin(t, c, 420) * seg(t, 120, 520); glow(x, 192, 112, 58, '#ffe8b0', 0.34 * f); P(x, 'm11su', 190, 112, 78, { a: f }); P(x, 'm11sakana', 142, 130, 38, { a: f }); for (let i = 0; i < 7; i++) { const v = (t / 2600 + hash(i)) % 1; fill(x, `E${150 + hash(i * 3) * 90 + sin(v * 6 + i) * 6} ${112 - v * 70} 1.5 1.5`, '#fff4d0', sin(v * PI) * 0.8 * f); } },
  }],
};

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
export const M11_STAR = {
  m15_sk_drop: ['c15d_skull', '全身（骨の家ごと）'], m15_sk_house: ['c15d_skull', '全身と、あばら骨の屋根'], m15_cl_rattle: ['c15d_club', '全身と、しっぽ'], m15_cl_spin: ['c15d_club', 'しっぽの骨'],
  m15_vu_sweep: ['c15d_vulture', '全身と、ほうき'], m15_vu_check: ['c15d_vulture', '全身と、布'], m15_du_sneeze: ['c15d_dust', '全身（ふくらむ）と、砂'], m15_du_hide: ['c15d_dust', '全身と、砂けむり'],
  m15_bt_tackle: ['c15d_beetle', '全身（すべる）'], m15_bt_shine: ['c15d_beetle', '全身と、七色の輪'], m15_rp_dash: ['c15d_raptor', '全身と、影'], m15_rp_glare: ['c15d_raptor', '黄色い目'],
  m15p_claw: ['c15d_pack', 'ツメ'], m15p_tail: ['c15d_pack', '砂と、しっぽ'], m15p_cry: ['c15d_pack', '仲間の目'], m15p_call: ['c15d_pack', '走る群れ'], m15p_pounce: ['c15d_pack', '飛びかかる群れ'], m15p_lost: ['c15d_pack', '目を回した群れ'], m15p_back: ['c15d_pack', '背中を合わせた2人'],
  m15k_tail: ['c15d_king', 'しっぽ'], m15k_step: ['c15d_king', '足'], m15k_breath: ['c15d_king', '鼻息'], m15k_open: ['c15d_king', '大口と、骨'], m15k_bite: ['c15d_king', '大あご'], m15k_stuck: ['c15d_king', '口に立った骨'], m15k_raise: ['c15d_king', '骨と、みんなの手'], m15k_prop: ['c15d_king', '口に立った骨'],
  m15k_roar: ['c15d_king', '声'], m15k_buddy: ['c15d_king', '相棒'], m15k_look: ['c15d_king', '空っぽの巣と、魚'],
};
const HEAVY = { m15_sk_drop: 'drop', m15_du_sneeze: 'drop', m15_bt_tackle: 'drive', m15k_bite: 'drop', m15k_step: 'drop', m15k_tail: 'drive', m15p_pounce: 'drive' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M11)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M11_STAR[id][0]) });
export const m11Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m11Ids = () => [...DEF.keys()];
