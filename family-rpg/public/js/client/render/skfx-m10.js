// 第5部 第1章 第3幕「ドンドコ村」: 魔物 6しゅの 自分だけの 技（m15_fr・vn・ks・lf・tc・ot）・からくりおり（m15g_）・船長（m15c_）の えんしゅつ
// （絵だけ。しくみは skfx-m8.js・skfx-m9.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない
// ・たる・ワニ竜は ART で 細かい 絵（MON_FINE の c15c_barrel・c15c_tick）を 借りる。まだ・使えない 時は 小物
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m10-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { MONS, fineOf } from './mon-fine-cache.js';
import { MON_FINE } from './mon-fine.js';

const { fin, imp, mark, heal, pop, from, BR, arc, speed, stars } = KIT;
const targets = (c) => (c.all && c.T.length > 1 ? c.T.map((p) => p.x) : c.all ? [70, 128, 186] : [c.C.x]);
const leaves = (x, t, a0, n, a, y0 = 20, y1 = 140) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + hash(i) * 260, a0 + 620 + hash(i) * 300); if (v > 0 && v < 1) P(x, 'leaf', lerp(-20, 280, v) + sin(v * 9 + i) * 10, lerp(y0, y1, hash(i * 7)) - sin(v * PI) * 18, 9 + hash(i * 3) * 6, { a: sin(v * PI) * a, r: v * 7 + i, c: i % 2 ? '#6cbc50' : '#c8f08a' }); } };
const notes = (x, t, cx, cy, n, a, R = 60) => { for (let i = 0; i < n; i++) { const v = (t / 900 + i / n) % 1, b = -PI * (0.1 + 0.8 * hash(i * 3)); P(x, 'm10onpu', cx + cos(b) * v * R * 1.4 + sin(v * 8 + i) * 5, cy + sin(b) * v * R, 17, { a: sin(v * PI) * a, c: ['#ffd84a', '#ff9ab8', '#8ae0ff', '#b8f08a'][i % 4], r: sin(v * 6 + i) * 0.3 }); } };
const splash = (x, t, a0, cx, cy, k = 1) => { const v = seg(t, a0, a0 + 560); if (v <= 0 || v >= 1) return; ring(x, cx, cy + 6, 14 + v * 90 * k, '#e8fcff', (1 - v) * 0.9, { sy: 0.26 }); for (let i = 0; i < 20; i++) { const a = hash(i) * PI, r = (30 + hash(i * 3) * 50) * k; P(x, 'sweat', cx + cos(a) * r * v, cy - sin(v * PI) * r * (0.5 + hash(i * 7) * 0.7), 9 + hash(i * 5) * 7, { a: 1 - v }); } };
export const warmArt = (sp, frames = [0]) => { if (MONS.on() && !MONS.slow() && fineOf(sp)) for (const f of frames) MONS.small(sp, f, 99, { scale: 2, first: false }); };
// 細かい 絵を 小物の かわりに（なければ 小物。技の 途中で 入れかわらない ように、はじめに 決める）
export function ART(x, c, sp, prop, cx, cy, size, o = {}) {
  const k = c.art10 ||= {}, get = () => (MONS.on() && !MONS.slow() && fineOf(sp) ? MONS.small(sp, o.f || 0, 99, { scale: 2, first: false }) || MONS.small(sp, 0, 99, { scale: 2, first: false }) : null);
  if (k[sp] === undefined) k[sp] = !!get();
  const im = k[sp] ? get() : null;
  if (!im) { if (prop) P(x, prop, cx, cy, size, o); return; }
  const A = MON_FINE[fineOf(sp).art], [px, pt] = A.pad || [0, 0], [w, h] = A.size, q = size / Math.max(w, h);
  x.save();
  x.translate(cx, cy);
  if (o.r) x.rotate(o.r);
  if (o.sx !== undefined || o.sy !== undefined) x.scale(o.sx ?? 1, o.sy ?? 1);
  x.globalAlpha = Math.max(0, Math.min(1, o.a ?? 1));
  x.drawImage(im, -(w / 2 + 1 + px) * q, -(h / 2 + 1 + pt) * q, (w + 2 + px * 2) * q, (h + 2 + pt) * q);
  x.restore();
}
const taru = (x, c, px, py, s, o = {}) => P(x, 'm10taru', px, py, s, o);
const hat = (x, px, y, a, r) => P(x, 'm10boushi', px, y, 50, { a, r });
const TEAM3 = ['m10uki', 'm10omori', 'm10reel'];

export const M10 = {
  // ───────────── タイコガエル ─────────────
  m15_fr_drum: ['bellydrum', 'orange', { bg: 'm10mori', h: 580, len: 1460, r: 32, bits: 'star', bc: '#ffe0a0', dust: '#f0f0c0' }, {
    u(x, t, c) { bg(x, t, c); const k = t < c.hit + 260 ? Math.abs(sin(t / 66)) : 0; BR(x, c, 'm10kaeru', 128, 60, 84 * pop(t, 0), { t, a: fin(t, c), sx: 1 + k * 0.08, sy: 1 - k * 0.06 }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 68), H = c.C.y; for (let i = 0; i < 6; i++) { const v = seg(t, 140 + i * 95, 700 + i * 95); if (v > 0 && v < 1) { ring(x, cx, lerp(cy, H, v), 14 + v * 130, i % 2 ? '#ffb84a' : '#fff4d0', (1 - v) * 0.95, { sy: 0.36 }); P(x, 'm10onpu', cx + (i % 2 ? 1 : -1) * (20 + v * 80), lerp(cy, H, v) - 10, 22, { a: 1 - v, r: v * 2 }); } } for (const s of [-1, 1]) { const k = Math.abs(sin(t / 66 + (s > 0 ? PI / 2 : 0))); P(x, 'm10bachi', cx + s * (34 - k * 6), cy + 2 - k * 14, 30 * pop(t, 60), { a: f, sx: -s, r: -s * k * 0.5 }); } impact(x, t, c, imp(c)); },
  }],
  m15_fr_beat: ['cheerbeat', 'gold', { bg: 'm10mori', h: 640, len: 1500, i: 'sword', ic: '#ffd0a0', rise: 'star', rc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), [cx, cy] = from(c, 128, 58), b = Math.abs(sin(t / 150)); rays(x, cx, cy, 110 * seg(t, 80, 380), '#ffe89a', 0.42 * f, { r: t / 2400, n: 12 }); if (!c.foe) BR(x, c, 'm10kaeru', cx, cy + 4 - b * 8, 82 * pop(t, 0), { t, a: f, sy: 0.94 + b * 0.08 }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58); notes(x, t, cx, cy + 10, 12, f, 74); for (let i = 0; i < 5; i++) { const v = seg(t, 160 + i * 180, 640 + i * 180); if (v > 0 && v < 1) ring(x, cx, c.C.y + 14, 20 + v * 120, '#ffe08a', (1 - v) * 0.8, { sy: 0.24 }); } heal(x, t, c); },
  }],
  // ───────────── ツルツルヅル ─────────────
  m15_vn_tickle: ['tickle', 'green', { bg: 'm10mori', h: 420, len: 1440, r: 22, bits: 'leaf', bc: '#a8e078' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm10tsuru', 48, 40 + sin(t / 120) * 3, 72 * pop(t, 0), { t, a: fin(t, c), r: sin(t / 160) * 0.12 }); },
    f(x, t, c) { const p = c.C, f = 1 - seg(t, c.hit + 760, c.hit + 1000), A = from(c, 54, 46), u = easeOut(seg(t, 160, c.hit)); if (u > 0 && f > 0) for (const s of [-1, 1]) { const w = t > c.hit ? sin(t / 38 + s) : 0, E = [p.x + s * (22 - w * 5), p.y - 4 + w * 6]; const pts = Array.from({ length: 14 }, (_, i) => { const q = i / 13 * u; return [lerp(A[0], E[0], q) + sin(q * PI) * s * 44, lerp(A[1], E[1], q) + sin(q * 9 + t / 60) * 4]; }); ribbon(x, pts, 8, ['#2a7a34', '#8ad860', '#e0ffb0'], f, { over: true, prof: () => 1 }); if (u >= 1) for (let k = 0; k < 3; k++) line(x, `M${E[0]} ${E[1]}L${E[0] - s * 13} ${E[1] + (k - 1) * 8 + w * 4}`, '#8ad860', 3.4, f); } if (t > c.hit) for (let i = 0; i < 6; i++) { const v = (t / 480 + i / 6) % 1; P(x, i % 2 ? 'sweat' : 'm10onpu', p.x + (i - 2.5) * 13, p.y - 14 - v * 34, 14, { a: sin(v * PI) * f, c: i % 2 ? undefined : '#ffd84a' }); } impact(x, t, c, imp(c)); },
  }],
  m15_vn_fruit: ['fruittoss', 'orange', { bg: 'm10mori', h: 620, len: 1460, r: 28, bits: 'leaf', bc: '#a8e078', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); const k = t > 200 && t < 760 ? sin(t / 45) * 0.2 : 0; BR(x, c, 'm10tsuru', 60, 46, 78 * pop(t, 0), { t, a: fin(t, c), r: k }); },
    f(x, t, c) { const A = from(c, 78, 40), xs = targets(c), H = c.C.y; for (let i = 0; i < 12; i++) { const s0 = 210 + i * 40, u = seg(t, s0, s0 + 380), z = seg(t, s0 + 380, s0 + 640), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 40; if (u > 0 && z < 1) { const e = u < 1 ? arc(A, [tx, H], u, 44 + hash(i) * 26) : [tx + (hash(i * 7) - 0.5) * 60 * z, H - sin(z * PI) * 22 + z * 12]; P(x, i % 3 ? 'm10mi' : 'chestnut', e[0], e[1], 21 + hash(i * 5) * 6, { a: 1 - z, r: t / 110 + i }); } } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── パックンカサ ─────────────
  m15_ks_munch: ['munchflower', 'purple', { bg: 'm10mori', h: 640, len: 1480, r: 38, bits: 'petal', bc: '#c8b8ff', o: ['downarrow'], oc: '#ffb0a0' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm10kasa', 46, 62, 76 * pop(t, 0), { t, a: fin(t, c) * (1 - seg(t, 260, 380) + seg(t, c.hit + 420, c.hit + 540)) }); },
    f(x, t, c) { const p = c.C, d = easeIn(seg(t, 300, c.hit - 60)), cl = seg(t, c.hit - 60, c.hit), ou = seg(t, c.hit + 340, c.hit + 560), mu = t > c.hit && ou <= 0 ? Math.abs(sin((t - c.hit) / 55)) * 0.12 : 0; if (t > 300 && ou < 1) { if (cl < 1) { P(x, 'm10kasaue', p.x, lerp(p.y - 92, p.y - 26, d), 86, { a: Math.min(1, d * 5), sy: 0.62, r: 0 }); for (const s of [-1, 1]) line(x, `M${p.x + s * 30} ${lerp(p.y - 80, p.y - 14, d)}L${p.x + s * 24} ${lerp(p.y - 66, p.y, d)}`, '#ffffff', 3, d); } else P(x, 'm10tsubomi', p.x, p.y - 12 - ou * 40, 88 * (1 - ou * 0.5), { a: 1 - ou, sx: 1 + mu, sy: 1 - mu }); } if (ou > 0 && ou < 1) for (let i = 0; i < 10; i++) P(x, 'petal', p.x + (i - 4.5) * 14 * (1 + ou), p.y - 20 - sin(ou * PI) * 40, 12, { a: 1 - ou, c: '#b8acff', r: ou * 6 + i }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m15_ks_rain: ['umbrellarain', 'blue', { bg: 'm10mori', h: 680, len: 1480, r: 30, bits: 'sweat', bc: '#a8e0ff', o: ['downarrow'], oc: '#c8c0ff' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = seg(t, 260, 560); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#1c3468', 0.3 * k * f); for (let i = 0; i < 9; i++) mist(x, 6 + i * 31, 6 + (i % 2) * 8, 26, '#8a94b8', k * 0.8 * f, i); BR(x, c, 'm10kasa', 128, 68, 80 * pop(t, 0), { t, a: f * (1 - seg(t, 160, 300)) }); if (!c.foe) P(x, 'm10kasaue', 128, 60, 84 * pop(t, 180), { a: f * seg(t, 160, 300), r: t / 130 }); },
    f(x, t, c) { const f = fin(t, c), k = seg(t, 380, 560) * (1 - seg(t, c.len - 420, c.len - 160)); if (c.foe) P(x, 'm10kasaue', c.F.x, c.F.y - 30, 54 * pop(t, 120), { a: f, r: t / 130 }); for (let i = 0; i < 46; i++) { const v = (t / (300 + hash(i) * 120) + hash(i * 3)) % 1, px = hash(i * 7) * 290 - 10; line(x, `M${px - v * 18} ${v * 170 - 20}L${px - v * 18 - 3} ${v * 170 - 2}`, i % 3 ? '#a8e4ff' : '#ffffff', 2, k * 0.85); } for (let i = 0; i < 12; i++) { const v = (t / 420 + hash(i * 5)) % 1; ring(x, hash(i * 11) * 256, c.C.y + 6 + hash(i * 3) * 20, 4 + v * 14, '#d8f4ff', (1 - v) * k * 0.8, { sy: 0.3 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // ───────────── コノハガクレ ─────────────
  m15_lf_edge: ['leafflip', 'green', { bg: 'm10mori', h: 640, len: 1420, r: 32, bits: 'leaf', bc: '#8ad058' }, {
    u(x, t, c) { bg(x, t, c); BR(x, c, 'm10happa', 48, 62, 76 * pop(t, 0), { t, a: fin(t, c) * (1 - seg(t, 160, 280) + seg(t, c.hit + 460, c.hit + 580)) }); },
    f(x, t, c) { const p = c.C, u = seg(t, 200, c.hit - 50); leaves(x, t, 60, 12, 0.9, 20, 130); if (u > 0 && u < 1) { const w = sin(u * PI * 3) * 40 * (1 - u); P(x, 'm10konoha', lerp(from(c, 50, 40)[0], p.x, u) + w, lerp(from(c, 50, 20)[1] - 20, p.y - 26, u), 44, { r: w / 60, sy: 0.7 + Math.abs(sin(u * 9)) * 0.3 }); } for (let i = 0; i < 2; i++) { const at = c.hit + i * 200, g = seg(t, at - 50, at + 60), o = 1 - seg(t, at + 80, at + 320), d = i ? -1 : 1; if (g > 0 && o > 0) { ribbon(x, Array.from({ length: 12 }, (_, j) => { const q = j / 11 * g; return [p.x + d * lerp(-50, 50, q), p.y - 4 + lerp(-30, 26, q) + sin(q * PI) * 14]; }), 15 * o, ['#1e7a3a', '#a8f078', '#fbffe0'], o); P(x, 'm10konoha', p.x + d * lerp(-50, 50, g), p.y - 4 + lerp(-30, 26, g), 34, { a: o, r: d * g * 3 }); } } impact(x, t, c, imp(c)); },
  }],
  m15_lf_hide: ['leafcover', 'green', { bg: 'm10mori', h: 640, len: 1480, i: 'shield', ic: '#8ad868', rise: 'leaf', rc: '#c8f08a' }, {
    u(x, t, c) { bg(x, t, c); const [cx, cy] = from(c, 128, 52); if (!c.foe) BR(x, c, 'm10happa', cx, cy, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), H = c.C.y, xs = c.T.length > 1 ? c.T.map((p) => p.x) : [44, 100, 156, 212]; xs.forEach((px, i) => { const u = easeOut(seg(t, 200 + i * 110, 620 + i * 110)), w = (1 - u) * sin(t / 90 + i) * 26; if (u > 0) { P(x, 'm10konoha', px + w, lerp(-24, H - 8, u), 58, { a: f, r: w / 50 - 0.1 }); if (u >= 1 && sin(t / 300 + i * 2) > -0.7) for (const s of [-1, 1]) { fill(x, `E${px + s * 5} ${H - 6} 3 3.6`, '#ffffff', f); fill(x, `E${px + s * 5} ${H - 5.4} 1.7 2.2`, '#1c2a18', f); } } }); heal(x, t, c); },
  }],
  // ───────────── マネシドリュウ ─────────────
  m15_tc_peck: ['beakdrill', 'orange', { bg: 'm10mori', h: 440, len: 1400, r: 26, bits: 'feather', bc: '#ffb0d0' }, {
    u(x, t, c) { bg(x, t, c); if (t < 150 || t > c.hit + 660) BR(x, c, 'm10ohashi', 46, 56, 76 * (t < 150 ? pop(t, 0) : pop(t, c.hit + 660)), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 54), u = easeIn(seg(t, 150, c.hit - 20)), v = seg(t, c.hit + 480, c.hit + 660), k = t > c.hit - 20 && v <= 0 ? sin((t - c.hit) / 32) * 4 : 0, px = lerp(A[0], p.x - 34, u) - v * 70, py = lerp(A[1], p.y - 16, u) - v * 46; if (t > 150 && v < 1) { for (let i = 0; i < 5; i++) { const q = ((t / 160 + i / 5) % 1); ring(x, px + 34 - q * 60, py + 6 - q * 10, 8 + q * 20, i % 2 ? '#ffb84a' : '#ffffff', (1 - q) * 0.8 * (1 - v), { sx: 0.4 }); } if (!c.foe) BR(x, c, 'm10ohashi', px + k, py, 76, { t, a: 1 - v, r: 0.24 }); else P(x, 'feather', px + k + 20, py, 24, { a: 1 - v, r: t / 60, c: '#ff9ac0' }); if (u < 1) speed(x, px, py, 0.9, 0.4, 5, 0.7); } impact(x, t, c, imp(c)); },
  }],
  m15_tc_mimic: ['dinnercall', 'pink', { bg: 'm10mori', h: 660, len: 1480, r: 28, bits: 'star', bc: '#ffd0e0', o: ['spiral'], oc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); const k = t > 200 && t < 900 ? Math.abs(sin(t / 60)) * 0.06 : 0; BR(x, c, 'm10ohashi', 66, 60, 84 * pop(t, 0), { t, a: fin(t, c), sx: 1 + k, r: -k }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 92, 50), S = c.foe ? 58 : 66, bx = c.foe ? cx + 62 : 172, by = c.foe ? cy - 6 : 44; for (let i = 0; i < 6; i++) { const v = seg(t, 240 + i * 90, 820 + i * 90); if (v > 0 && v < 1) ring(x, lerp(cx, 128, v), lerp(cy, c.C.y, v), 10 + v * 110, i % 2 ? '#ffb0d0' : '#ffffff', (1 - v) * 0.9, { sy: 0.5 }); } P(x, 'm10fuki', bx, by + sin(t / 90) * 2, S * pop(t, 180), { a: f, r: sin(t / 110) * 0.06 }); impact(x, t, c, imp(c)); if (t > c.hit) targets(c).forEach((px, i) => P(x, 'm10hatena', px, c.C.y - 32 - sin(t / 90 + i) * 3, 20 * pop(t, c.hit + 60 + i * 60), { a: f })); },
  }],
  // ───────────── タキスベリ ─────────────
  m15_ot_slide: ['bellyslide', 'cyan', { bg: 'm10taki', h: 560, len: 1420, r: 44, bits: 'sweat', bc: '#c8f0ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 160) BR(x, c, 'm10suberi', 40, 66, 76 * pop(t, 0), { t }); if (t > c.hit + 640) BR(x, c, 'm10suberi', 48, 70, 74 * pop(t, c.hit + 640), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit, c.hit + 520), A = from(c, -20, p.y - 34), px = v > 0 ? lerp(p.x - 30, p.x + 130, easeOut(v)) : lerp(A[0], p.x - 30, u), py = v > 0 ? p.y - 6 - sin(v * PI) * 46 : lerp(A[1], p.y - 6, u); if (u > 0) for (let i = 0; i < 12; i++) { const q = u - i * 0.05; if (q > 0 && v < 0.6) fill(x, `E${lerp(A[0], p.x - 30, q)} ${lerp(A[1], p.y - 6, q) + 18} ${20 - i} ${4 - i * 0.2}`, i % 2 ? '#8adcf8' : '#e8fcff', 0.8 * (1 - i / 13) * (1 - v)); } if (u > 0 && v < 1) { if (!c.foe) BR(x, c, 'm10suberi', px, py, 78, { t, r: v * 5, a: 1 - v * v }); else P(x, 'm10suberi', px, py, 44, { r: v * 5, a: 1 - v * v }); if (u < 1) for (let i = 0; i < 6; i++) P(x, 'sweat', px - 20 - hash(i) * 24, py + 8 - ((t / 160 + hash(i * 3)) % 1) * 24, 12, { a: 0.8 }); } splash(x, t, c.hit, p.x, p.y + 10); impact(x, t, c, imp(c)); },
  }],
  m15_ot_splash: ['fallsjump', 'blue', { bg: 'm10taki', h: 700, len: 1520, r: 36, bits: 'sweat', bc: '#c8f0ff', o: ['downarrow'], oc: '#a8d8ff' }, {
    u(x, t, c) { bg(x, t, c); if (t > c.hit + 480) BR(x, c, 'm10suberi', 128, 62, 72 * pop(t, c.hit + 480), { t, a: fin(t, c) }); },
    f(x, t, c) { const H = c.C.y, u = seg(t, 80, c.hit), A = from(c, 40, 90), px = lerp(A[0], 128, u), py = A[1] + (H - A[1]) * u * u - sin(u * PI) * 96; if (u > 0 && u < 1) { for (let i = 1; i < 9; i++) { const q = u - i * 0.03; if (q > 0) P(x, 'sweat', lerp(A[0], 128, q), A[1] + (H - A[1]) * q * q - sin(q * PI) * 96, 13 - i, { a: 1 - i / 9 }); } if (!c.foe) BR(x, c, 'm10suberi', px, py, 76, { t, r: u * TAU + 0.6 }); else P(x, 'm10suberi', px, py, 46, { r: u * TAU + 0.6 }); } const v = seg(t, c.hit, c.hit + 620); if (v > 0 && v < 1) for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const h = sin(v * PI) * (74 - i * 9), qx = 128 + s * (10 + i * 17 + v * 16); fill(x, `M${qx - 10} ${H + 24}Q${qx - 7} ${H + 14 - h} ${qx + s * 7} ${H + 10 - h}Q${qx + 9} ${H + 14 - h * 0.6} ${qx + 11} ${H + 24}Z`, i % 2 ? '#7ad0f8' : '#c8f4ff', (1 - v) * 0.9); } for (const px2 of targets(c)) splash(x, t, c.hit, px2, H + 6, 0.8); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],

  // ───────────── からくりおり ─────────────
  m15g_claw: ['grabclaw', 'orange', { bg: 'm10irie', h: 520, len: 1240, r: 40, bits: 'star', bc: '#ffe0a0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeInOut(seg(t, 120, c.hit)), v = seg(t, c.hit + 240, c.hit + 480), y = lerp(-46, p.y - 24, u) - v * 80, k = t > c.hit && v <= 0 ? sin(t / 22) * 2 : 0; if (v < 1) { line(x, `M${p.x + k} -30L${p.x + k} ${y - 26}`, '#262a40', 9, 1 - v); line(x, `M${p.x + k} -30L${p.x + k} ${y - 26}`, '#b8c4dc', 5.6, 1 - v); P(x, 'm10tsume', p.x + k, y, 92, { a: 1 - v, sx: t < c.hit ? 1.24 : 0.92 }); } if (u > 0 && u < 0.9) for (const s of [-1, 1]) P(x, 'm10haguruma', p.x + s * 46, 20, 22, { r: s * t / 90 }); impact(x, t, c, imp(c)); },
  }],
  m15g_steam: ['steamblast', 'red', { bg: 'm10irie', h: 640, len: 1460, r: 30, bits: 'star', bc: '#ffd0a0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 40), xs = targets(c), H = c.C.y; for (let i = 0; i < 44; i++) { const s0 = 160 + i * 16, v = seg(t, s0, s0 + 520), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 60; if (v > 0 && v < 1) mist(x, lerp(A[0], tx, easeOut(v)), lerp(A[1], H, v), 6 + v * 22, i % 4 ? '#f8f4ff' : '#ffc89a', sin(v * PI) * 0.7 * f, i); } P(x, 'm10yane', A[0], A[1] - 26 - Math.abs(sin(t / 40)) * 6 * (1 - seg(t, 900, 1100)), 56 * pop(t, 40), { a: f, r: sin(t / 34) * 0.07 }); impact(x, t, c, imp(c)); },
  }],
  m15g_spin: ['wheelspin', 'orange', { bg: 'm10irie', h: 640, len: 1440, r: 34, bits: 'rock', bc: '#d8b080', dust: '#f0e4c0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y; for (let i = 0; i < 2; i++) { const v = seg(t, 120 + i * 200, 900 + i * 200), d = i ? -1 : 1, px = d > 0 ? lerp(-40, 296, v) : lerp(296, -40, v), y = H - 18 + i * 8 - Math.abs(sin(v * PI * 4)) * 8; if (v > 0 && v < 1) { for (let k = 1; k < 7; k++) mist(x, px - d * k * 15, y + 24, 7 + k * 2.4, '#e8dcb8', 0.6 * (1 - k / 7), k); P(x, 'm10sharin', px, y, 74, { r: d * t / 60 }); speed(x, px - d * 22, y, d, 0, 5, 0.6); for (let k = 0; k < 3; k++) P(x, 'star', px - d * (24 + k * 9), y + 24 - ((t / 120 + k / 3) % 1) * 18, 9, { a: 0.8, c: '#ffd84a' }); } } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: とびらが ぱかーん（中の ばねが 丸見え）
  m15g_open: ['dooropen', 'red', { bg: 'm10irie', h: 520, len: 1460 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), k = Math.max(0, back(seg(t, 160, 430))), w = 1 - 0.58 * Math.min(1, k); for (let i = 0; i < 3; i++) { const b = seg(t, 320 + i * 60, 560 + i * 60), j = Math.abs(sin(t / 130 + i)) * 7; if (b > 0) P(x, 'm10bane', 104 + i * 24, 78 - j - (i % 2) * 8, 44 * b, { a: f, r: (i - 1) * 0.2 + sin(t / 160 + i) * 0.1, sy: 1 + j * 0.02 }); } for (const s of [-1, 1]) { x.save(); x.translate(128 + s * (13 + Math.max(0, k) * 40), 76); x.scale(-s, 1); P(x, 'm10tobira', 0, 0, 70, { a: f, sx: w, r: k * 0.06 }); x.restore(); } P(x, 'bang', 128, 20, 34 * pop(t, 430), { a: f, c: '#ff6a4a' }); for (let i = 0; i < 6; i++) { const v = seg(t, 300 + i * 20, 760 + i * 20), a = i / 6 * TAU; if (v > 0 && v < 1) line(x, `M${128 + cos(a) * (40 + v * 30)} ${68 + sin(a) * (30 + v * 26)}L${128 + cos(a) * (52 + v * 38)} ${68 + sin(a) * (38 + v * 32)}`, '#ffe08a', 3, 1 - v); } },
  }],
  // がしゃーん: 左右から とびらが 閉まる → おりに すっぽり
  m15g_catch: ['cagecatch', 'purple', { bg: 'm10irie', h: 600, len: 1460, r: 34, bits: 'star', bc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, f = fin(t, c), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit, c.hit + 160), j = t > c.hit ? sin(t / 24) * 2.4 * (1 - seg(t, c.hit, c.hit + 420)) : 0; if (v < 1) for (const s of [-1, 1]) { x.save(); x.translate(p.x + s * lerp(120, 17, u), p.y - 10); x.scale(-s, 1); P(x, 'm10tobira', 0, 0, 70, { a: Math.min(1, u * 4) * (1 - v) }); x.restore(); } if (t > c.hit) { P(x, 'm10ori', p.x + j, p.y - 24, 84, { a: f * v }); for (const s of [-1, 1]) P(x, 'bang', p.x + s * 48, p.y - 40, 24 * pop(t, c.hit + 80), { a: f, c: '#ffd84a', r: s * 0.3 }); } impact(x, t, c, imp(c)); },
  }],
  m15g_shake: ['cageshake', 'orange', { bg: 'm10irie', h: 460, len: 1300, r: 26, bits: 'star', bc: '#ffe0a0', dust: '#f0e4c0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, f = fin(t, c), k = sin(t / 60) * (1 - seg(t, 860, 1080)); P(x, 'm10ori', p.x + k * 13, p.y - 24 - Math.abs(k) * 5, 84 * pop(t, 0), { a: f, r: k * 0.2 }); for (const s of [-1, 1]) if (k * s > 0.4) mist(x, p.x + s * 40, p.y + 24, 11, '#f0e4c0', 0.7 * f, s + 3); for (let i = 0; i < 4; i++) { const v = (t / 420 + i / 4) % 1; line(x, `M${p.x + (i % 2 ? 1 : -1) * (54 + v * 12)} ${p.y - 34 + i * 12}L${p.x + (i % 2 ? 1 : -1) * (64 + v * 14)} ${p.y - 34 + i * 12}`, '#ffffff', 3, sin(v * PI) * f); } impact(x, t, c, imp(c)); },
  }],
  // 歌に 合わせて おどる（shared/battle-c15c.js が ev.fxAs で わたす）
  m15g_dance: ['cagedance', 'gold', { bg: 'm10irie', h: 500, len: 1360 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 70, 116 * seg(t, 60, 320), '#ffe08a', 0.36 * f, { r: t / 1800, n: 12 }); },
    f(x, t, c) { const f = fin(t, c), k = sin(t / 150); P(x, 'm10ori', 128 + k * 24, 76 - Math.abs(k) * 12, 100 * pop(t, 0), { a: f, r: k * 0.24 }); notes(x, t, 128, 76, 12, f, 66); },
  }],
  m15g_hiss: ['roofsteam', 'red', { bg: 'm10irie', h: 600, len: 1440, r: 28, bits: 'star', bc: '#ffd0a0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 40), xs = targets(c), H = c.C.y; for (let i = 0; i < 40; i++) { const s0 = 200 + i * 15, v = seg(t, s0, s0 + 620), tx = xs[i % xs.length] + (hash(i * 3) - 0.5) * 50, e = arc([A[0], A[1] - 34], [tx, H], v, 40); if (v > 0 && v < 1) mist(x, e[0], e[1], 6 + v * 20, i % 4 ? '#f8f4ff' : '#ffb890', sin(v * PI) * 0.7 * f, i); } P(x, 'm10yane', A[0], A[1] - 40 - Math.abs(sin(t / 36)) * 9 * (1 - seg(t, 860, 1060)), 60 * pop(t, 40), { a: f, r: sin(t / 60) * 0.16 }); impact(x, t, c, imp(c)); },
  }],
  // げふっ: ぽーんと はき出す
  m15g_spit: ['cageburp', 'green', { bg: 'm10irie', h: 640, len: 1400, r: 30, bits: 'star', bc: '#d8ffb0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, f = fin(t, c), A = from(c, 128, 46), q = seg(t, 80, 380); if (q < 1) P(x, 'm10haguruma', A[0], A[1] - 30, 30 * pop(t, 0), { r: sin(t / 24) * 0.6, a: 1 - q * 0.4 }); for (let i = 0; i < 14; i++) { const s0 = 380 + i * 14, v = seg(t, s0, s0 + 460); if (v > 0 && v < 1) mist(x, lerp(A[0], p.x, v) + (hash(i) - 0.5) * 60 * v, lerp(A[1], p.y, v) + (hash(i * 3) - 0.5) * 30 * v, 7 + v * 16, i % 2 ? '#d8f8a8' : '#ffffff', sin(v * PI) * 0.75, i); } const u = seg(t, 400, c.hit); if (u > 0 && u < 1) { const e = arc(A, [p.x, p.y], u, 34); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + u * 9; P(x, 'star', e[0] + cos(a) * 16, e[1] + sin(a) * 16, 13, { c: '#ffd84a' }); } } stars(x, t, c.hit + 60, p.x, p.y - 26, 6, 30); impact(x, t, c, imp(c)); void f; },
  }],
  m15g_rest: ['cagedizzy', 'gold', { bg: 'm10irie', h: 480, len: 1200 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), k = sin(t / 110); for (const s of [-1, 1]) P(x, 'm10bane', 128 + s * 40, 62 + k * s * 4, 46 * pop(t, 40), { a: f, r: s * 0.5 + k * 0.24, sy: 1 + k * 0.14 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t / 320; P(x, i % 2 ? 'm10haguruma' : 'bigstar', 128 + cos(a) * 46, 22 + sin(a) * 10, i % 2 ? 18 : 16, { a: f, c: i % 2 ? undefined : '#ffe04a', r: t / 240 }); } },
  }],
  // 命令: 中から どんどん
  m15g_knock: ['knockout', 'orange', { bg: 'm10irie', h: 560, len: 1200 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c); let k = 0; for (let i = 0; i < 3; i++) { const s = t - 220 - i * 190; if (s > 0 && s < 180) k = 1 - s / 180; const v = seg(t, 220 + i * 190, 560 + i * 190); if (v > 0 && v < 1) { const px = 128 + (i - 1) * 18; ring(x, px, 72, 10 + v * 60, '#ffe08a', 1 - v); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; line(x, `M${px + cos(a) * (12 + v * 40)} ${72 + sin(a) * (12 + v * 40)}L${px + cos(a) * (20 + v * 52)} ${72 + sin(a) * (20 + v * 52)}`, '#ffffff', 3, 1 - v); } } } P(x, 'm10ori', 128 + sin(t / 16) * 4 * k, 72 - k * 5, 108 * pop(t, 0) * (1 + k * 0.07), { a: f }); for (const s of [-1, 1]) P(x, 'bang', 128 + s * 62, 34, 26 * pop(t, 260), { a: f, c: '#ff9a4a', r: s * 0.3 }); },
  }],
  // 命令: おりの 中で 歌う
  m15g_sing: ['cagesong', 'pink', { bg: 'm10irie', h: 620, len: 1460, i: 'heart', ic: '#ff9ab8', rise: 'star', rc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), k = sin(t / 170); rays(x, 128, 60, 118 * seg(t, 80, 380), '#ffc8e0', 0.38 * f, { r: t / 2400, n: 12 }); P(x, 'm10ori', 128 + k * 9, 58 - Math.abs(k) * 6, 84 * pop(t, 0), { a: f, r: k * 0.13 }); },
    f(x, t, c) { notes(x, t, 128, 62, 14, fin(t, c), 80); heal(x, t, c); },
  }],

  // ───────────── 船長と 大だる船 ─────────────
  m15c_hook: ['hooksnag', 'cyan', { bg: 'm10irie', h: 500, len: 1240, r: 38, bits: 'star', bc: '#d8f0ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const p = c.C, u = easeInOut(seg(t, 100, c.hit - 30)), v = seg(t, c.hit + 120, c.hit + 400), A = from(c, 128, 20), px = lerp(A[0] - 40, p.x + 4, u), py = lerp(A[1], p.y - 14, u) - sin(u * PI) * 24 - v * 46; if (v < 1) { line(x, `M${A[0]} ${A[1]}Q${(A[0] + px) / 2 + 30} ${(A[1] + py) / 2 - 24} ${px + 5} ${py - 24}`, '#6a4a24', 4.6, 1 - v); line(x, `M${A[0]} ${A[1]}Q${(A[0] + px) / 2 + 30} ${(A[1] + py) / 2 - 24} ${px + 5} ${py - 24}`, '#f0d49a', 2.8, 1 - v); P(x, 'm10hari', px, py, 66, { a: 1 - v, r: (1 - u) * 1.6 + v * 0.3 }); } impact(x, t, c, imp(c)); },
  }],
  m15c_net: ['castnet', 'blue', { bg: 'm10irie', h: 640, len: 1460, r: 28, bits: 'sweat', bc: '#c8f0ff', o: ['downarrow'], oc: '#a8d8ff' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y, u = easeOut(seg(t, 120, c.hit)), v = seg(t, c.hit + 420, c.len - 80), A = from(c, 128, 20), y = lerp(A[1], H, u) - sin(u * PI) * 60, k = lerp(0.2, 1, u); x.save(); x.translate(lerp(A[0], 128, u), y); x.scale(k * 3.1, k * (0.6 + 0.3 * (1 - u))); P(x, 'm10ami', 0, 0, 100, { a: 1 - v, r: (1 - u) * 2 }); x.restore(); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // 子分 3人: 流れる・転ぶ・話しながら 走る
  m15c_rush: ['crewrush', 'orange', { bg: 'm10irie', h: 680, len: 1520, r: 32, bits: 'star', bc: '#ffe0a0', dust: '#f0e4c0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y; { const v = seg(t, 80, 1080), px = lerp(-30, 290, v), y = H - 34 + sin(t / 130) * 5; for (let i = 0; i < 6; i++) fill(x, `E${px - 34 + i * 13} ${y + 22 + sin(t / 80 + i) * 2} 12 5`, i % 2 ? '#7ac8f0' : '#d8f4ff', 0.9 * (v < 1 ? 1 : 0)); if (v < 1) P(x, 'm10uki', px, y, 50, { r: sin(t / 200) * 0.4 }); } { const v = seg(t, 220, 1180), px = lerp(290, -30, v); if (v > 0 && v < 1) { for (let i = 1; i < 5; i++) mist(x, px + i * 13, H + 16, 7 + i * 2, '#e8dcc0', 0.6 * (1 - i / 5), i); P(x, 'm10omori', px, H + 2 - Math.abs(sin(v * PI * 5)) * 14, 50, { r: -v * TAU * 2 }); } } { const v = seg(t, 340, 1260), px = lerp(-30, 290, v), y = H + 14 - Math.abs(sin(t / 60)) * 8; if (v > 0 && v < 1) { P(x, 'm10reel', px, y, 50, { r: sin(t / 60) * 0.1 }); fill(x, `E${px + 25} ${y - 26} 17 10`, '#ffffff', 0.95); fill(x, `M${px + 14} ${y - 20}L${px + 10} ${y - 11}L${px + 22} ${y - 17}Z`, '#ffffff', 0.95); for (let i = 0; i < 3; i++) fill(x, `E${px + 17 + i * 8} ${y - 26 - (Math.floor(t / 110) % 3 === i ? 2.4 : 0)} 2.4 2.4`, '#6a5a8a'); } } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: 船から たるが ごろごろ
  m15c_roll: ['barrelroll', 'orange', { bg: 'm10irie', h: 560, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), n = 4; for (let i = 0; i < n; i++) { const s0 = 120 + i * 130, u = seg(t, s0, s0 + 760), px = lerp(128, 26 + i * 68, easeOut(u)), y = lerp(40, 100, u) - Math.abs(sin(u * PI * 3)) * 20 * (1 - u), s = lerp(24, 60, u); if (u > 0) { mist(x, px + 10, y + s * 0.46, 6 + u * 8, '#f0e4c0', 0.5 * f, i); taru(x, c, px, y, s, { a: f, r: -t / 130 }); } } P(x, 'bang', 128, 26, 36 * pop(t, 640), { a: f, c: '#ff6a4a' }); P(x, 'sword', 60, 34, 30 * pop(t, 820), { a: f, r: sin(t / 90) * 0.4 }); P(x, 'shield', 196, 34, 28 * pop(t, 900), { a: f, c: '#8ac8ff' }); },
  }],
  m15c_barrel: ['barrelhit', 'red', { bg: 'm10irie', h: 600, len: 1440, r: 38, bits: 'rock', bc: '#d8a060', dust: '#f0e4c0' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const H = c.C.y, xs = c.T.length ? c.T.map((p) => p.x) : [c.C.x]; xs.forEach((tx, i) => { const u = easeIn(seg(t, 80 + i * 36, c.hit + i * 36)), v = seg(t, c.hit + i * 36, c.hit + 460 + i * 36); if (u > 0 && v < 1) { const px = lerp(c.foe ? c.F.x : 128, tx, u) + v * (i % 2 ? 30 : -30), y = lerp(46, H - 6, u) - sin(v * PI) * 44; taru(x, c, px, y, lerp(26, 64, u), { r: -t / 80 - v * 5, a: 1 - v }); } }); impact(x, t, c, imp(c)); if (t > c.hit) xs.forEach((tx, i) => stars(x, t, c.hit + 80 + i * 36, tx, H - 26, 4, 20)); },
  }],
  // 前ぶれ: ちく、たく… 海から ワニ竜の 目
  m15c_tick: ['ticktock', 'green', { bg: 'm10irie', h: 600, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); fill(x, 'M-20 -20L280 -20L280 180L-20 180Z', '#0c1838', 0.34 * seg(t, 60, 360) * f); },
    f(x, t, c) { const f = fin(t, c), k = Math.floor(t / 260) % 2 ? 1 : -1, w = seg(t % 260, 0, 70); P(x, 'm10tokei', 88, 58, 74 * pop(t, 60), { a: f, r: lerp(-k, k, w) * 0.22 }); for (let i = 0; i < 4; i++) { const v = seg(t, 200 + i * 260, 800 + i * 260); if (v > 0 && v < 1) ring(x, 88, 58, 40 + v * 90, i % 2 ? '#ffd84a' : '#ffffff', (1 - v) * 0.8); } const u = back(seg(t, 520, 900)); ART(x, c, 'c15c_tick', 'm10wani', lerp(330, 216, Math.max(0, u)), 76 + sin(t / 200) * 2, 112, { a: f }); for (let i = 0; i < 4; i++) { const v = (t / 1000 + i / 4) % 1; if (t > 760) P(x, 'heart', 176 - v * 40 + sin(v * 7 + i) * 8, 52 - v * 40, 14, { a: sin(v * PI) * f, c: '#ff8ab0' }); } },
  }],
  m15c_flub: ['oops', 'gold', { bg: 'm10irie', h: 480, len: 1200 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c); for (let i = 0; i < 4; i++) { const v = (t / 520 + i / 4) % 1; P(x, 'sweat', 128 + (i % 2 ? 1 : -1) * (34 + v * 26), 44 + v * 20, 20, { a: sin(v * PI) * f }); } P(x, 'm10hatena', 128, 22, 34 * pop(t, 80), { a: f, r: sin(t / 90) * 0.2 }); },
  }],
  // 自分の 針と ロープに ぐるぐる巻き
  m15c_flub_tangle: ['selftangle', 'gold', { bg: 'm10irie', h: 540, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 72, 120 * seg(t, 640, 900), '#ffe89a', 0.42 * f, { r: t / 2000, n: 14 }); },
    f(x, t, c) { const f = fin(t, c), u = seg(t, 60, 620), a = u * TAU * 2.4 - 0.8, R = lerp(84, 40, u); if (u < 1) { const pts = Array.from({ length: 16 }, (_, i) => { const q = a - i * 0.16, r = R + i * 1.4; return [128 + cos(q) * r, 68 + sin(q) * r * 0.5]; }); ribbon(x, pts, 7, ['#6a4a24', '#f0d49a', '#fff4d8'], 1, { over: true, prof: () => 1 }); P(x, 'm10hari', 128 + cos(a) * R, 68 + sin(a) * R * 0.5, 46, { r: a }); } else { const w = sin(t / 60) * 3 * f; for (const y of [48, 80]) P(x, 'm10nawa', 128 + w, y, 92 * pop(t, 620), { a: f, sy: 0.8 }); P(x, 'm10hari', 128 + w, 24, 44 * pop(t, 660), { a: f, r: 0.3 + w * 0.04 }); stars(x, t, 700, 128, 28, 7, 44); for (const s of [-1, 1]) P(x, 'sweat', 128 + s * (56 + ((t / 400) % 1) * 12), 44, 19, { a: f }); } },
  }],
  // たるの 中みは ジュース
  m15c_flub_spill: ['juicespill', 'orange', { bg: 'm10irie', h: 640, len: 1520, i: 'heart', ic: '#ff9a4a', rise: 'star', rc: '#ffe08a' }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), u = easeOut(seg(t, 60, 420)), px = lerp(40, 128, u), k = seg(t, 460, 640); taru(x, c, px, 62 - sin(u * PI) * 26, 76, { a: f, r: -u * TAU + k * 0.5 }); for (let i = 0; i < 46; i++) { const s0 = 500 + hash(i * 3) * 420, v = seg(t, s0, s0 + 700), a = -PI * (0.12 + hash(i) * 0.76); if (v > 0 && v < 1) P(x, 'm10juice', 128 + cos(a) * v * 150, 54 + sin(a) * sin(v * PI) * 66 + v * v * 86, 9 + hash(i * 7) * 9, { a: Math.min(1, (1 - v) * 4) * f, r: cos(a) * v }); } for (let i = 0; i < 10; i++) { const v = (t / 1100 + i / 10) % 1; if (t > 700) { const bx = 14 + i * 26 + sin(v * 7 + i) * 5, by = 150 - v * 110; ring(x, bx, by, 4 + (i % 3) * 1.6, '#fff4c8', sin(v * PI) * f); } } },
  }],
  // 自分の たるに 乗って ごろごろ… どっしーん
  m15c_flub_ride: ['barrelride', 'orange', { bg: 'm10irie', h: 620, len: 1540 }, {
    u(x, t, c) { bg(x, t, c); fill(x, 'M206 -20L222 -20L224 124L204 124Z', '#3a2010', fin(t, c)); fill(x, 'M208 -20L220 -20L221 122L207 122Z', '#a8744a', fin(t, c)); },
    f(x, t, c) { const f = fin(t, c), u = easeIn(seg(t, 80, 780)), v = seg(t, 780, 1240), px = lerp(-20, 176, u) - easeOut(v) * 60, y = 96 - Math.abs(sin(u * PI * 5)) * 5 - sin(v * PI) * 30; if (v < 1 || f > 0) { taru(x, c, px, y, 62, { a: f, r: u * 14 - v * 4 }); hat(x, px + sin(t / 60) * 4, y - 46 - sin(v * PI) * 30, f, sin(t / 70) * 0.2 + v * 5); } if (u > 0 && u < 1) speed(x, px, y, 1, 0, 5, 0.7); if (v > 0) { ring(x, 204, 84, 10 + v * 80, '#ffe08a', 1 - v); stars(x, t, 800, 196, 60, 8, 40); for (let i = 0; i < 6; i++) P(x, 'leaf', 206 + (i - 3) * 9 * (1 + v), 4 + v * 80 + sin(v * 9 + i) * 5, 11, { a: 1 - v, c: '#c8d8ff', r: v * 5 }); } },
  }],
  // 子分が みんな 反対の 方へ
  m15c_flub_order: ['crewscatter', 'gold', { bg: 'm10irie', h: 560, len: 1500 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c); TEAM3.forEach((k, i) => { const p0 = pop(t, 60 + i * 90), u = easeIn(seg(t, 520 + i * 40, 1160 + i * 40)), dx = [-170, 0, 170][i], sx = 70 + i * 58; if (u < 1) { P(x, k, sx + dx * u, 76 - Math.abs(sin(t / 70 + i)) * (4 + u * 10) - (i === 1 ? u * 130 : 0), 50 * p0, { r: i === 0 ? -u : i === 2 ? u : 0 }); if (t < 520) P(x, 'm10hatena', sx, 38, 20 * pop(t, 200 + i * 80), { c: '#ffffff' }); if (u > 0) for (let j = 1; j < 4; j++) mist(x, sx + dx * u - Math.sign(dx) * j * 14, 98, 7 + j * 2, '#e8dcc8', 0.6 * (1 - j / 4), j); } }); if (t > 1000) { hat(x, 128, 74, f, 0); for (let i = 0; i < 3; i++) fill(x, `E${112 + i * 16} 46 3 3`, '#ffffff', f * seg(t, 1020 + i * 90, 1080 + i * 90)); } },
  }],
  m15c_tied: ['ropestruggle', 'gold', { bg: 'm10irie', h: 480, len: 1180 }, {
    u(x, t, c) { bg(x, t, c); },
    f(x, t, c) { const f = fin(t, c), w = sin(t / 45) * 5; for (const y of [54, 84]) P(x, 'm10nawa', 128 + w, y, 88 * pop(t, 0), { a: f, sy: 0.8, r: w * 0.012 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t / 300; P(x, 'bigstar', 128 + cos(a) * 48, 24 + sin(a) * 10, 16, { a: f, c: '#ffe04a', r: t / 260 }); } for (const s of [-1, 1]) { const v = (t / 480 + (s > 0 ? 0.5 : 0)) % 1; P(x, 'sweat', 128 + s * (50 + v * 20), 44 + v * 12, 18, { a: sin(v * PI) * f }); } },
  }],
};

// 技 → [主役の しゅぞく, 主役の 部分]
export const M10_STAR = {
  m15_fr_drum: ['c15c_frog', '全身（おなかの太鼓）'], m15_fr_beat: ['c15c_frog', '全身と、音符'], m15_vn_tickle: ['c15c_vine', '2本のつる'], m15_vn_fruit: ['c15c_vine', '全身と、木の実'],
  m15_ks_munch: ['c15c_flower', '閉じる花'], m15_ks_rain: ['c15c_flower', '回るかさと、雨'], m15_lf_edge: ['c15c_leaf', '葉っぱ'], m15_lf_hide: ['c15c_leaf', '大きな葉っぱ'],
  m15_tc_peck: ['c15c_toucan', '全身（くちばし）'], m15_tc_mimic: ['c15c_toucan', '全身と、吹き出し'], m15_ot_slide: ['c15c_otter', '全身（すべる）'], m15_ot_splash: ['c15c_otter', '全身（飛び込む）'],
  m15g_claw: ['c15c_cage', 'つかむ手'], m15g_steam: ['c15c_cage', '屋根と、湯気'], m15g_spin: ['c15c_cage', '車輪'], m15g_open: ['c15c_cage', 'とびらと、ばね'], m15g_catch: ['c15c_cage', 'とびらと、おり'], m15g_shake: ['c15c_cage', 'おり（ゆれる）'], m15g_dance: ['c15c_cage', 'おり（おどる）'], m15g_hiss: ['c15c_cage', '屋根と、湯気'], m15g_spit: ['c15c_cage', '煙と、星'], m15g_rest: ['c15c_cage', '飛び出たばね'], m15g_knock: ['c15c_cage', 'おり（中から）'], m15g_sing: ['c15c_cage', 'おりと、音符'],
  m15c_hook: ['c15c_captain', '釣り針と、ロープ'], m15c_net: ['c15c_captain', 'あみ'], m15c_rush: ['c15c_captain', '子分3人'], m15c_roll: ['c15c_captain', 'たる'], m15c_barrel: ['c15c_captain', 'たる'], m15c_tick: ['c15c_captain', '時計と、ワニ竜'], m15c_flub: ['c15c_captain', '汗'],
  m15c_flub_tangle: ['c15c_captain', '釣り針と、ロープ'], m15c_flub_spill: ['c15c_captain', 'たると、ジュース'], m15c_flub_ride: ['c15c_captain', 'たると、ぼうし'], m15c_flub_order: ['c15c_captain', '子分3人（反対へ）'], m15c_tied: ['c15c_captain', 'ロープ'],
};
const HEAVY = { m15_ot_slide: 'drive', m15_ot_splash: 'drop', m15_ks_munch: 'drop', m15g_catch: 'drop', m15g_spin: 'drive', m15c_barrel: 'drive', m15c_rush: 'drive' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M10)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M10_STAR[id][0]) });
export const m10Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m10Ids = () => [...DEF.keys()];
