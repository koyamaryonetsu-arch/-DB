// 第5部 第2章 第2幕「火の山」・第3幕「氷の山」: 魔物 8しゅの 自分だけの 技（m16b_・m16c_）・ドロドン（m16k_）・モフ大王（m16m_）の えんしゅつ
// （絵だけ。しくみは skfx-m10.js〜m12.js と おなじ … 主役〈体・道具〉が 見える 形。敵が 使う 時は 的が 味方の いる 下の はし・出どころが その 魔物の 体）
// ・目に 安全に: 画面 いっぱいの 白い 光は 出さない・ちかちか させない・よう岩の 赤も ゆっくり
// ・ボスの 技では 体を もう 1つ かかない（画面に 同時に 2ひき 出ない ように）
// ・★ やわらかい ＝ ひびの 形（m13hibi）・かたい ＝ 岩の 形（m13iwa）。色だけで 見分けさせない
// ・m16m_hugpal … 「となりとくっつく」で 相棒と くっつく 時（shared/battle-c16bc.js が ev.fxAs で わたす）
import {
  TAU, PI, sin, cos, seg, back, lerp, easeOut, easeIn, easeInOut, hash, fill, line,
  glow, rays, ring, ribbon, P, bg, mist, impact,
} from './skfx-k1-kit.js';
import './skfx-m13-props.js';
import { withStar } from './skfx-m1.js';
import { KIT } from './skfx-m5.js';
import { KIT12 } from './skfx-m12.js';
import { buddyPic } from './skfx-m11.js';

const { fin, imp, mark, heal, pop, from, BR, Q, arc, speed, stars } = KIT;
const { targets, footY, people, HOTC, COLDC, dim, steam, gust, fall } = KIT12;
const EMBER = ['#ffb060', '#ffe0a0', '#ff8040'], SNOW = ['#ffffff', '#e0ecff', '#c4d8f8'];
// 前の 1人へ とびこんで もどる 体（右むき）。o: { hop, back }
const rush = (x, t, c, prop, size, o = {}) => { const p = c.C, A = from(c, 46, 64), u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 380, c.hit + 620), px = lerp(A[0], p.x - 22, u) - v * 46, py = lerp(A[1], p.y - 10, u) - Math.abs(sin(u * PI * (o.hops || 1))) * (o.hop || 10); if (t > 160 && v < 1) (c.foe ? P(x, prop, px, py, size * 0.7, { a: 1 - v, r: (o.r || 0) * u }) : Q(x, c, prop, px, py, size, { t, a: 1 - v, r: (o.r || 0) * u })); return [px, py, u, v]; };
const idle0 = (x, t, c, prop, size = 78) => { if (t < 160 || t > c.hit + 640) BR(x, c, prop, 46, 64, size * pop(t, t < 160 ? 0 : c.hit + 640), { t, a: fin(t, c) }); };
// ばらばらに 落ちる 物（name・名前の ならび）
const drops = (x, t, names, a0, n, y1, o = {}) => { for (let i = 0; i < n; i++) { const s0 = a0 + hash(i * 3) * (o.span || 420), v = seg(t, s0, s0 + (o.ms || 420)), w = seg(t, s0 + (o.ms || 420), s0 + (o.ms || 420) + 300), px = (o.x ?? 20) + hash(i * 7) * (o.w || 216), y = y1 + (hash(i * 5) - 0.5) * 16; if (v > 0 && w < 1) P(x, names[i % names.length], px + w * (hash(i) - 0.5) * 50, lerp(o.y0 ?? -24, y, easeIn(v)) - sin(w * PI) * 18, (o.s || 26) * (0.7 + hash(i * 11) * 0.5), { a: 1 - w, r: hash(i) * 6 + v * 3 + w * 2 }); if (w > 0 && w < 1) mist(x, px, y + 8, 7 + w * 12, o.dust || '#c8b8a8', 0.6 * (1 - w), i); } };
const waves = (x, t, a0, cx, cy, n, col, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + i * 90, a0 + 620 + i * 90); if (v > 0 && v < 1) ring(x, cx, cy, 14 + v * (o.r || 130), i % 2 ? '#ffffff' : col, (1 - v) * 0.9, { sy: o.sy || 0.3 }); } };
const puffs = (x, t, a0, cx, cy, n, cols, o = {}) => { for (let i = 0; i < n; i++) { const s0 = a0 + hash(i) * 120, v = easeOut(seg(t, s0, s0 + 640)), b = hash(i * 3) * TAU, R = 20 + hash(i * 5) * (o.r || 90); if (v > 0 && v < 1) mist(x, cx + cos(b) * R * v, cy + sin(b) * R * 0.45 * v - v * (o.up || 0), 7 + v * (o.s || 18), cols[i % cols.length], sin(v * PI) * (o.a || 0.6), i); } };
const bits = (x, t, name, a0, cx, cy, n, o = {}) => { for (let i = 0; i < n; i++) { const v = seg(t, a0 + (o.gap || 0) * i, a0 + 700 + (o.gap || 0) * i), b = -PI * (0.06 + 0.88 * hash(i * 3)), R = (o.r || 60) * (0.6 + hash(i) * 0.7); if (v > 0 && v < 1) P(x, name, cx + cos(b) * R * v, cy + sin(b) * R * v + v * v * (o.g ?? 56), (o.s || 18) * (0.7 + hash(i * 7) * 0.6), { a: 1 - v ** 2, r: v * 5 + i, c: o.c }); } };
// 黒い こうらの 岩の 山（上から のぞく 大きな まるみ）。red … 赤い 所の 出ぐあい 0〜1・off … 割れて 落ちた ぶん 0〜1
const shell = (x, t, red, off, a) => { const y = 74; fill(x, `M34 160L34 134Q30 ${y - 34} 128 ${y - 50}Q226 ${y - 34} 222 134L222 160Z`, '#17121f', a); fill(x, `M42 160L42 134Q38 ${y - 26} 128 ${y - 42}Q218 ${y - 26} 214 134L214 160Z`, '#4a4358', a); fill(x, `M58 100Q70 ${y - 22} 126 ${y - 34}Q96 ${y - 14} 82 104Z`, '#8a8098', a * 0.7); if (off > 0) { fill(x, 'E128 84 58 34', '#7a2c24', a * off); fill(x, 'E126 80 48 26', '#e8885c', a * off); fill(x, 'E116 72 22 9', '#ffe0b8', a * off * 0.8); } for (const l of ['M84 46L100 74L70 98M100 74L150 80L176 52M150 80L158 122M100 74L104 118']) line(x, l, '#17121f', 3, a * (1 - off)); if (red > 0 && off < 1) P(x, 'm13hibi', 128, 82, 84 * back(red), { a: a * (1 - off) }); };
// 雪の つもった 毛の かべ
const fur = (x, t, a, k = 1) => { const w = sin(t / 260) * 2; fill(x, 'M22 160L22 146Q14 60 60 32Q128 6 196 32Q242 60 234 146L234 160Z', '#7c5a48', a); fill(x, 'M28 160L28 146Q20 62 64 38Q128 13 192 38Q236 62 228 146L228 160Z', '#f0d8b0', a); for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const px = 40 + i * 21 + (r % 2) * 10 + hash(i + r * 9) * 6, py = 50 + r * 21 + hash(i * 3 + r) * 8, h = 15 + hash(i * 5 + r) * 8; line(x, `M${px} ${py}Q${px + 5 + w} ${py + h * 0.5} ${px - 2 + w} ${py + h}`, (i + r) % 3 ? '#cfa878' : '#fff6e0', 2.8, a * 0.95); } if (k > 0) for (let i = 0; i < 7; i++) P(x, 'm13yuki', 46 + i * 27, 44 - sin(i / 6 * PI) * 22, 44 * k, { a: a * Math.min(1, k * 1.4) }); };

export const M13 = {
  // ═════════════ 第2幕 ═════════════
  // ───── スミッコ: 岩の かげから そーっと… ぽいっ ─────
  m16b_cl_spark: ['sneakspark', 'fire', { bg: 'm13yama', h: 640, len: 1440, r: 32, bits: 'm12hono' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), pk = easeInOut(seg(t, 120, 380)) * (1 - easeInOut(seg(t, 620, 800))); if (!c.foe) BR(x, c, 'm13sumi', 34 + pk * 30, 72, 74, { t, a: f, r: pk * 0.12 }); P(x, 'm13iwa', c.foe ? 20 : 28, 82, 78, { a: f }); },
    f(x, t, c) { const p = c.C, A = from(c, 72, 60), u = seg(t, 420, c.hit); if (u > 0 && u < 1) { for (let i = 0; i < 5; i++) { const e = arc(A, [p.x, p.y - 8], Math.max(0, u - i * 0.06), 48); P(x, 'm12hono', e[0], e[1], 24 - i * 4, { a: 1 - i * 0.18, r: u * 3 }); } } bits(x, t, 'm12hono', c.hit, p.x, p.y - 4, 8, { r: 52, s: 15 }); impact(x, t, c, imp(c)); if (t > c.hit + 160) P(x, 'sweat', A[0] + 6, A[1] - 34, 16 * pop(t, c.hit + 160), { a: fin(t, c) }); },
  }],
  // みんなを すみっこへ。自分は はみ出す
  m16b_cl_nook: ['cozynook', 'purple', { bg: 'm13yama', h: 660, len: 1480, i: 'shield', ic: '#d8c8ff', rise: 'heart', rc: '#ffb0c0' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c), u = back(seg(t, 160, 460)); fill(x, `M-10 150L-10 ${lerp(150, 6, Math.min(1, u))}L60 ${lerp(150, -10, Math.min(1, u))}Q34 60 24 150Z`, '#3c344c', 0.9 * f); fill(x, `M266 150L266 ${lerp(150, 6, Math.min(1, u))}L196 ${lerp(150, -10, Math.min(1, u))}Q222 60 232 150Z`, '#3c344c', 0.9 * f); glow(x, 128, 90, 110 * Math.min(1, u), '#ffb880', 0.4 * f); if (!c.foe) BR(x, c, 'm13sumi', 128, 44 + Math.abs(sin(t / 180)) * -3, 72 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); heal(x, t, c); for (const s of [-1, 1]) P(x, 'm13iwa', 128 + s * 112, Y + 8, 52 * pop(t, 180), { a: f }); if (t > 780) P(x, 'sweat', 156, c.foe ? Y - 50 : 22, 17 * pop(t, 780), { a: f }); },
  }],
  // ───── アカリトカゲ: 背中の 水晶が 夕日の ように ─────
  m16b_cr_shine: ['crystalshine', 'red', { bg: 'm13yama', h: 720, len: 1540, r: 30, bits: 'star', bc: '#ffd0a0', o: ['spiral'], oc: '#ffb080' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); BR(x, c, 'm13tokage', 128, 64, 88 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 122, 44), u = easeInOut(seg(t, 180, 700)); glow(x, A[0], A[1], 30 + u * 96, '#ff7a50', 0.6 * u * f); rays(x, A[0], A[1], 84 * u, '#ffc090', 0.4 * f, { r: t / 2400, n: 12 }); if (c.foe) P(x, 'm13suisho', A[0], A[1] - 34, 34 * pop(t, 140), { a: f }); targets(c).forEach((px, i) => { const v = seg(t, 480 + i * 40, c.hit + 260 + i * 40); if (v > 0 && v < 1) { const w = sin(v * PI); fill(x, `M${A[0] - 4} ${A[1]}L${px - 22 * w} ${c.C.y + 16}L${px + 22 * w} ${c.C.y + 16}L${A[0] + 4} ${A[1]}Z`, '#ffcf98', 0.5 * w); } }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  // 足もとに 1つずつ 赤い あかり
  m16b_cr_lamp: ['redlamp', 'orange', { bg: 'm13yama', h: 620, len: 1480, i: 'sword', ic: '#ffd8a0', rise: 'star', rc: '#ffb070' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); if (!c.foe) BR(x, c, 'm13tokage', 128, 52, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 6; i++) { const px = 18 + i * 44, at = 180 + i * 90, u = pop(t, at); if (t > at) { glow(x, px, Y + 6, 34 * Math.min(1, u), '#ff8a50', 0.62 * f); P(x, 'm13akari', px, Y + 12, 25 * u, { a: f }); } } heal(x, t, c); },
  }],
  // ───── ポンガン: ぽんっ、ぽんっ ─────
  m16b_pp_bounce: ['bounceball', 'orange', { bg: 'm13yama', h: 560, len: 1440, r: 36, bits: 'star', bc: '#ffd890', dust: '#e8c8a0' }, {
    u(x, t, c) { bg(x, t, c); idle0(x, t, c, 'm13pon'); },
    f(x, t, c) { const p = c.C, A = from(c, 46, 64), h2 = c.hit + 200, v = seg(t, c.hit + 460, c.hit + 660); if (t > 160 && v < 1) { const u = seg(t, 160, c.hit), w = seg(t, c.hit, h2), z = seg(t, h2, c.hit + 460), b = Math.abs(sin(u * PI * 2)), px = z > 0 ? p.x - z * 30 - v * 40 : lerp(A[0], p.x - 6, u), py = z > 0 ? p.y - 16 - sin(z * PI) * 30 : w > 0 ? p.y - 16 - sin(w * PI) * 46 : lerp(A[1], p.y - 16, u) - b * 26, sq = w > 0 && (w < 0.2 || w > 0.8) ? 0.76 : u > 0 && u < 1 && b < 0.25 ? 0.84 : 1.04; (c.foe ? P(x, 'm13pon', px, py, 52, { a: 1 - v, sy: sq, sx: 2 - sq }) : Q(x, c, 'm13pon', px, py, 72, { t, a: 1 - v, sy: sq, sx: 2 - sq })); } waves(x, t, c.hit, p.x, p.y + 16, 2, '#ffc890', { r: 70 }); impact(x, t, c, imp(c)); },
  }],
  // ふくらんで… ぽんっ！ 本人が いちばん びっくり
  m16b_pp_pop: ['surprisepop', 'fire', { bg: 'm13yama', h: 700, len: 1540, r: 36, bits: 'star', bc: '#ffe0a0', dust: '#ffe4c0' }, {
    u(x, t, c) { bg(x, t, c); const u = seg(t, 160, c.hit - 40), po = t > c.hit - 40, k = po ? 0.86 + 0.14 * back(seg(t, c.hit, c.hit + 300)) : 1 + u * 0.5 + sin(t / 40) * 0.03 * u; BR(x, c, 'm13pon', 128, 60 - (po ? sin(seg(t, c.hit, c.hit + 420) * PI) * 22 : 0), 74 * pop(t, 0) * k, { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 60), Y = c.C.y; puffs(x, t, c.hit - 60, A[0], lerp(A[1], Y, 0.4), 30, ['#ffe4c0', '#ffc890', '#ffffff'], { r: 120, s: 24, a: 0.62 }); waves(x, t, c.hit - 60, 128, lerp(A[1], Y, 0.6), 3, '#ffb870', { r: 150, sy: 0.5 }); impact(x, t, c, imp(c)); if (t > c.hit + 180) { const b = pop(t, c.hit + 180); for (const s of [-1, 1]) P(x, 'bang', A[0] + s * 40, A[1] - 34, 26 * b, { a: f, c: '#ffd84a', r: s * 0.2 }); } },
  }],
  // ───── ヒノコガ: ひらり、ひらり ─────
  m16b_mt_dance: ['emberdance', 'fire', { bg: 'm13yama', h: 700, len: 1540, r: 28, bits: 'm12hono', o: ['downarrow'], oc: '#ffb070' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); const u = seg(t, 120, 1200); BR(x, c, 'm13ga', 128 + sin(u * PI * 3) * 58, 48 + cos(u * PI * 6) * 8, 80 * pop(t, 0), { t, a: fin(t, c), r: cos(u * PI * 3) * 0.16 }); },
    f(x, t, c) { const xs = targets(c), Y = c.C.y; for (let i = 0; i < 30; i++) { const s0 = 160 + hash(i) * 460, v = seg(t, s0, s0 + 720), px = lerp(c.foe ? c.F.x : 128 + sin(i) * 60, xs[i % xs.length] + (hash(i * 3) - 0.5) * 60, v) + sin(v * 7 + i) * 12; if (v > 0 && v < 1) P(x, 'm12hono', px, lerp(c.foe ? c.F.y : 50, Y + 6, v), 11 + hash(i * 5) * 9, { a: sin(v * PI), r: sin(v * 9 + i) * 0.8 }); } impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m16b_mt_powder: ['warmpowder', 'gold', { bg: 'm13yama', h: 640, len: 1500, i: 'heart', ic: '#ffb090', rise: 'star', rc: '#ffe8a8' }, {
    u(x, t, c) { bg(x, t, c); const f = fin(t, c); rays(x, 128, 46, 110 * seg(t, 100, 420), '#fff0c0', 0.3 * f, { r: t / 2800, n: 12 }); if (!c.foe) BR(x, c, 'm13ga', 128, 48 + sin(t / 220) * 4, 88 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 34; i++) { const v = (t / 1100 + hash(i)) % 1, px = hash(i * 3) * 250 + sin(v * 5 + i) * 6; fill(x, `E${px} ${lerp(Y - 74, Y + 14, v)} ${1.8 + hash(i * 5) * 1.8} ${1.8 + hash(i * 5) * 1.8}`, EMBER[i % 3], sin(v * PI) * 0.95 * f * seg(t, 160, 400)); } heal(x, t, c); },
  }],

  // ───────────── ドロドン ─────────────
  // どっしんこ（しりもち）
  m16k_sit: ['bigsit', 'orange', { bg: 'm13hiro', h: 560, len: 1340, r: 40, bits: 'm13iwa', dust: '#c8b0a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 160, c.hit)), v = seg(t, c.hit + 260, c.hit + 520); if (u > 0 && u < 1) { fill(x, `E${p.x} ${p.y + 20} ${20 + u * 44} ${6 + u * 9}`, '#17121f', 0.5 * u); speed(x, p.x, lerp(-60, p.y - 34, u), 0, 1, 5, 0.8, '#ffd8b0'); } if (v < 1 && u > 0) for (const [d, r] of [[-22, 0], [22, 1.6], [0, 3.2]]) P(x, 'm13iwa', p.x + d, lerp(-46, p.y - 18, u) - (d ? 0 : 20) + sin(v * PI) * 8, 56, { a: 1 - v, r }); waves(x, t, c.hit, p.x, p.y + 18, 3, '#ffb880', { r: 110 }); bits(x, t, 'm13iwa', c.hit, p.x, p.y, 7, { r: 74, s: 15 }); impact(x, t, c, imp(c)); stars(x, t, c.hit + 60, p.x, p.y - 34, 5, 24); },
  }],
  m16k_rock: ['shellrocks', 'orange', { bg: 'm13hiro', h: 700, len: 1500, r: 32, bits: 'm13iwa', dust: '#c0a898' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.14); },
    f(x, t, c) { const A = from(c, 128, 48), xs = targets(c), Y = c.C.y; for (let i = 0; i < 12; i++) { const s0 = 160 + i * 42, v = seg(t, s0, s0 + 520), w = seg(t, s0 + 520, s0 + 800), X = xs[i % xs.length] + (hash(i) - 0.5) * 54; if (v > 0 && w < 1) P(x, i % 4 === 3 ? 'm13kake' : 'm13iwa', lerp(A[0] + (hash(i * 3) - 0.5) * 60, X, v) + w * (X > 128 ? 40 : -40), lerp(A[1], Y + 8, v) - Math.abs(sin(v * PI * 2.5)) * 22 * (1 - v * 0.5), 24 + hash(i * 5) * 20, { a: 1 - w, r: v * 8 * (X > 128 ? 1 : -1) }); if (v >= 1 && w < 1) mist(x, X, Y + 14, 8 + w * 14, '#c8b4a4', 0.6 * (1 - w), i); } impact(x, t, c, imp(c)); },
  }],
  m16k_sigh: ['hotsigh', 'fire', { bg: 'm13hiro', h: 760, len: 1560, r: 28, bits: 'm12hono' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); },
    f(x, t, c) { const A = from(c, 128, 52), Y = c.C.y; gust(x, t, c, [A[0], A[1] + 10], 200, 44, HOTC, { gap: 14, r: 28, up: 10 }); for (let i = 0; i < 12; i++) { const xs = targets(c), v = seg(t, 320 + i * 44, 900 + i * 44); if (v > 0 && v < 1) P(x, 'm12hono', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 60, v), lerp(A[1] + 10, Y, v) - sin(v * PI) * 12, 16 + v * 12, { a: sin(v * PI), r: sin(v * 5 + i) * 0.4 }); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: ひびが 走って 赤い 所が 見える
  m16k_red: ['redspot', 'fire', { bg: 'm13hiro', h: 560, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.4); },
    f(x, t, c) { const f = fin(t, c), u = seg(t, 260, 760); shell(x, t, 0, 0, f * seg(t, 0, 180)); const L = [[128, 34], [120, 52], [136, 66], [122, 84], [134, 104]], n = u * (L.length - 1); for (const [w, col] of [[9, '#5c0c18'], [5, '#f0482c'], [2, '#ffe890']]) for (let i = 0; i < L.length - 1; i++) { const q = Math.max(0, Math.min(1, n - i)); if (q > 0) line(x, `M${L[i][0]} ${L[i][1]}L${lerp(L[i][0], L[i + 1][0], q)} ${lerp(L[i][1], L[i + 1][1], q)}`, col, w, f); } const k = seg(t, 740, 980); if (k > 0) { glow(x, 128, 82, 70 * k, '#ff6a3a', 0.6 * f); P(x, 'm13hibi', 128, 82, 88 * back(k) * (1 + sin(t / 260) * 0.03), { a: f }); } if (t > 960) for (const s of [-1, 1]) P(x, 'downarrow', 128 + s * 62, 60 + Math.abs(sin(t / 200)) * 6, 28 * pop(t, 960), { a: f, c: '#ffe04a', r: s * 0.7 }); steam(x, t, 128, 100, 12, 0.4 * f * k, { w: 70, h: 66, c: HOTC, r: 8 }); },
  }],
  // 黒く かたまって どすん
  m16k_thud: ['hardthud', 'orange', { bg: 'm13hiro', h: 720, len: 1480, r: 38, bits: 'm13iwa', dust: '#b8a8a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); },
    f(x, t, c) { const A = from(c, 128, 54), Y = c.C.y, u = seg(t, 80, 420), o = 1 - seg(t, 420, 560); if (o > 0) { P(x, 'm13hibi', A[0], A[1], 62, { a: o * (1 - u) }); P(x, 'm13iwa', A[0], A[1], 70 * pop(t, 100, 280), { a: o * u }); } const d = easeIn(seg(t, 520, c.hit)); if (d > 0 && d < 1) for (let i = 0; i < 5; i++) speed(x, 32 + i * 48, lerp(-40, Y, d), 0, 1, 2, 0.7, '#ffd8b0'); waves(x, t, c.hit, 128, Y + 14, 4, '#ffb880', { r: 170, sy: 0.26 }); drops(x, t, ['m13iwa', 'm13iwa', 'm13kake'], c.hit - 60, 14, Y + 6, { s: 22, ms: 300, dust: '#b8a8a0' }); puffs(x, t, c.hit, 128, Y + 12, 20, ['#c8b8b0', '#a89890', '#e0d0c4'], { r: 130, s: 16, a: 0.5 }); impact(x, t, c, imp(c)); },
  }],
  // のびのび（休み）
  m16k_light: ['lightstretch', 'gold', { bg: 'm13hiro', h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.18); const f = fin(t, c), [cx, cy] = from(c, 128, 58); rays(x, cx, cy, 104 * seg(t, 60, 420), '#ffe8b0', 0.3 * f, { r: t / 2800, n: 12 }); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), u = easeInOut(seg(t, 160, 760)); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const px = cx + s * (44 + i * 15), y0 = cy + 24, y1 = y0 - (30 + i * 9) * u; line(x, `M${px} ${y0}Q${px + s * 9} ${(y0 + y1) / 2} ${px} ${y1}`, '#6a4a20', 7, f * u); line(x, `M${px} ${y0}Q${px + s * 9} ${(y0 + y1) / 2} ${px} ${y1}`, '#ffe08a', 4, f * u); } for (let i = 0; i < 5; i++) { const v = (t / 1200 + i / 5) % 1; P(x, i % 2 ? 'note' : 'feather', cx + (hash(i * 3) - 0.5) * 130, cy + 26 - v * 78, 18, { a: sin(v * PI) * f, c: i % 2 ? '#ffd84a' : '#ffffff', r: sin(v * 6 + i) * 0.4 }); } },
  }],
  // うれしくて ぐるぐる 走る（体は かかず、足あとと 土けむり）
  m16k_dash: ['happydash', 'gold', { bg: 'm13hiro', h: 700, len: 1500, r: 32, bits: 'star', bc: '#ffe08a', dust: '#d8c0a8' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.1); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = seg(t, 100, 1160), a = u * TAU * 2.2 - PI / 2, k = Math.min(1, u * 8) * (1 - seg(t, 1080, 1240)); for (let i = 24; i > 0; i--) { const q = a - i * 0.13; if (u > i * 0.0095) { const px = 128 + cos(q) * 104, py = Y - 26 + sin(q) * 36; mist(x, px, py + 8, 13 - i * 0.3, i % 2 ? '#d8c0a8' : '#f0e0c8', k * (0.72 - i * 0.026), i); if (i % 5 === 0) P(x, 'm13ashi', px, py + 6, 21, { a: k * (0.95 - i * 0.03), r: q + PI }); } } const px = 128 + cos(a) * 104, py = Y - 26 + sin(a) * 36; if (k > 0) for (let i = 0; i < 9; i++) mist(x, px + cos(i * 0.7) * 16, py + sin(i * 0.7) * 11, 13, i % 2 ? '#ffffff' : '#f0e0c8', 0.8 * k, i); for (let i = 0; i < 3; i++) P(x, 'note', 60 + i * 68, 26 + sin(t / 180 + i) * 6, 20 * pop(t, 200 + i * 80), { a: f, c: '#ffd84a', r: sin(t / 200 + i) * 0.3 }); impact(x, t, c, imp(c)); },
  }],
  // 命令: 赤い所をたたく
  m16k_tap: ['tapcrack', 'fire', { bg: 'm13hiro', h: 560, len: 1400 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { const f = fin(t, c), sh = t > c.hit && t < c.hit + 420 ? sin(t / 24) * 2.4 * (1 - seg(t, c.hit, c.hit + 420)) : 0; x.save(); x.translate(sh, 0); shell(x, t, 1, 0, f); x.restore(); for (let i = 0; i < 2; i++) { const at = c.hit + i * 210, u = easeIn(seg(t, at - 210, at)), o = 1 - seg(t, at + 90, at + 260), s = i ? 1 : -1; if (u > 0 && o > 0) { const b = lerp(-1.4, 0.5, u); ribbon(x, Array.from({ length: 9 }, (_, j) => { const q = lerp(-1.4, b, j / 8); return [128 + s * 66 - s * cos(q) * 58, 76 + sin(q) * 54]; }), 13 * o, ['#c8702c', '#ffd890', '#ffffff'], 0.8 * o); } const v = seg(t, at, at + 480); if (v > 0 && v < 1) { ring(x, 128, 80, 12 + v * 66, '#ffe0a0', 1 - v); glow(x, 128, 80, 46, '#ffb060', (1 - v) * 0.7); } bits(x, t, 'm13kake', at, 128, 80, 6, { r: 76, s: 17 }); } P(x, 'bigstar', 128, 80, 40 * pop(t, c.hit, 160), { a: 1 - seg(t, c.hit + 160, c.hit + 420), c: '#ffe06a', r: 0.3 }); },
  }],

  // ═════════════ 第3幕 ═════════════
  // ───── ユキノコ: ぺこり… どさっ ─────
  m16c_yk_drop: ['snowhat', 'cyan', { bg: 'm13saka', h: 660, len: 1480, r: 34, bits: 'm12yuki', dust: '#ffffff', o: ['downarrow'], oc: '#a8e0ff' }, {
    u(x, t, c) { bg(x, t, c); const b = easeInOut(seg(t, 180, 460)) * (1 - easeInOut(seg(t, 900, 1100))); BR(x, c, 'm13kinoko', 58, 58, 82 * pop(t, 0), { t, a: fin(t, c), r: b * 0.7 }); },
    f(x, t, c) { const p = c.C, A = from(c, 84, 48), u = seg(t, 420, c.hit); if (u > 0 && u < 1) { const e = arc(A, [p.x, p.y - 20], u, 40); P(x, 'm13yuki', e[0], e[1], 40 + u * 34, { r: u * 0.5 }); for (let i = 0; i < 4; i++) P(x, 'm13yukidama', e[0] + (i - 1.5) * 20, e[1] - 18 - hash(i) * 12, 14, { a: 0.95 }); } const v = seg(t, c.hit, c.hit + 620); if (v > 0 && v < 1) P(x, 'm13yuki', p.x, p.y - 12 + v * 12, 74, { a: 1 - v, sy: 1 - v * 0.5, sx: 1 + v * 0.3 }); puffs(x, t, c.hit, p.x, p.y, 14, SNOW, { r: 70, s: 13 }); bits(x, t, 'm13yukidama', c.hit, p.x, p.y - 6, 8, { r: 60, s: 13 }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m16c_yk_kasa: ['mushroomshade', 'cyan', { bg: 'm13saka', h: 640, len: 1500, i: 'shield', ic: '#c4e4ff', rise: 'heart', rc: '#ffb8c8' }, {
    u(x, t, c) { bg(x, t, c); if (!c.foe) BR(x, c, 'm13kinoko', 128, 48, 80 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c); heal(x, t, c); people(c).forEach((p, i) => { const at = 260 + i * 130, u = pop(t, at, 260); if (t > at) P(x, 'm13kasa', p.x, p.y - 34 + sin(t / 280 + i) * 1.5, 46 * u, { a: f, r: sin(t / 340 + i) * 0.06 }); }); fall(x, t, 'cold', 200, 12, -6, footY(c) - 44, 0.8); },
  }],
  // ───── スベリン: 行きと 帰りで ─────
  m16c_sl_slide: ['cantstop', 'cyan', { bg: 'm13saka', h: 540, len: 1460, r: 34, bits: 'm12yuki', dust: '#e8f4ff' }, {
    u(x, t, c) { bg(x, t, c); if (t < 130) BR(x, c, 'm13azarashi', 40, 72, 78 * pop(t, 0), { t }); if (t > 1060) BR(x, c, 'm13azarashi', 40, 72, 78 * pop(t, 1060), { t, a: fin(t, c) }); },
    f(x, t, c) { const p = c.C, A = from(c, 40, 76), go = seg(t, 130, c.hit + 100), bk = seg(t, c.hit + 110, c.hit + 420), Y = p.y + 2, o = 1 - seg(t, c.hit + 400, c.hit + 500), px = bk > 0 ? lerp(p.x + 110, p.x - 130, bk) : lerp(A[0], p.x + 110, go), py = bk > 0 ? Y : lerp(A[1], Y, Math.min(1, go * 1.3)), d = bk > 0 ? -1 : 1; if (t > 130 && o > 0) { for (let i = 1; i < 6; i++) mist(x, px - d * i * 15, py + 10, 7 + i * 1.6, SNOW[i % 3], (0.7 - i * 0.1) * o, i); speed(x, px - d * 20, py, d, 0, 4, 0.7 * o, '#d8f0ff'); (c.foe ? P(x, 'm13azarashi', px, py, 56, { a: o, sx: d }) : Q(x, c, 'm13azarashi', px, py, 74, { t, a: o, sx: d })); } if (t > 160 && t < c.hit + 420) for (const s of [0, 1]) P(x, 'sweat', px + d * (10 + s * 12), py - 34 - s * 5, 14, { a: o, r: -d * 0.6 }); impact(x, t, c, imp(c)); },
  }],
  // きゅっきゅっ… ぴかぴか
  m16c_sl_floor: ['shinyfloor', 'cyan', { bg: 'm13saka', h: 720, len: 1540, r: 28, bits: 'm12yuki' }, {
    u(x, t, c) { bg(x, t, c); if (!c.foe) { const u = seg(t, 120, 640); BR(x, c, 'm13azarashi', 128 - cos(u * PI * 3) * 60 * (u < 1 ? 1 : 0), 60, 76 * pop(t, 0), { t, a: fin(t, c), sx: u < 1 && sin(u * PI * 3) < 0 ? -1 : 1 }); } },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = easeOut(seg(t, 180, 660)); fill(x, `E128 ${Y + 16} ${134 * u} ${26 * u}`, '#5c94d0', 0.62 * f); fill(x, `E128 ${Y + 15} ${126 * u} ${22 * u}`, '#c4ecff', 0.78 * f); for (let i = 0; i < 5; i++) { const px = 28 + i * 50; line(x, `M${px} ${Y + 8}L${px + 14} ${Y + 22}M${px + 9} ${Y + 7}L${px + 17} ${Y + 15}`, '#ffffff', 2.6, f * u * 0.9); } targets(c).forEach((px, i) => { const v = seg(t, c.hit + i * 50, c.hit + 520 + i * 50); if (v > 0 && v < 1) { P(x, 'spiral', px, Y - 34, 24 * back(Math.min(1, v * 3)), { a: 1 - v, c: '#6ac4ff', r: v * 6 }); for (const s of [-1, 1]) line(x, `M${px + s * 14} ${Y + 6}Q${px + s * 28} ${Y - v * 8} ${px + s * 40} ${Y + 9}`, '#ffffff', 3, 1 - v); } }); impact(x, t, c, imp(c)); },
  }],
  // ───── コオリビ: 冷たい 青い 火 ─────
  m16c_ln_flame: ['coldflame', 'blue', { bg: 'm13kori', h: 720, len: 1540, r: 30, bits: 'm12yuki', o: ['downarrow'], oc: '#a8c8ff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); BR(x, c, 'm13tourou', 128, 52 + sin(t / 260) * 3, 82 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), A = from(c, 128, 54), xs = targets(c), Y = c.C.y; glow(x, A[0], A[1], 60 * seg(t, 100, 500), '#4a94ff', 0.55 * f); const wisp = (px, py, s, a) => { fill(x, `M${px} ${py - s}Q${px + s * 0.9} ${py - s * 0.1} ${px + s * 0.55} ${py + s * 0.6}Q${px} ${py + s * 0.95} ${px - s * 0.55} ${py + s * 0.6}Q${px - s * 0.8} ${py} ${px} ${py - s}Z`, '#1c4cb8', a); fill(x, `M${px} ${py - s * 0.62}Q${px + s * 0.6} ${py + s * 0.1} ${px + s * 0.34} ${py + s * 0.5}Q${px} ${py + s * 0.72} ${px - s * 0.34} ${py + s * 0.5}Q${px - s * 0.5} ${py + s * 0.1} ${px} ${py - s * 0.62}Z`, '#6ab4ff', a); fill(x, `E${px} ${py + s * 0.36} ${s * 0.24} ${s * 0.3}`, '#e8f6ff', a); }; for (let i = 0; i < 9; i++) { const v = seg(t, 200 + i * 50, 860 + i * 50), X = xs[i % xs.length] + (hash(i) - 0.5) * 56; if (v > 0 && v < 1) wisp(lerp(A[0], X, easeInOut(v)) + sin(v * 7 + i) * 9, lerp(A[1], Y, v) - sin(v * PI) * 16, 11 + v * 7, sin(Math.min(1, v * 1.4) * PI * 0.72)); } fall(x, t, 'cold', c.hit - 200, 12, Y - 60, Y + 8, 0.9); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m16c_ln_quiet: ['quietlight', 'blue', { bg: 'm13kori', h: 660, len: 1520, i: 'heart', ic: '#a8d0ff', rise: 'star', rc: '#c8e4ff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.36); const f = fin(t, c), u = easeInOut(seg(t, 120, 700)); glow(x, 128, 60, 120 * u, '#6ab0ff', 0.5 * f); if (!c.foe) BR(x, c, 'm13tourou', 128, 50, 86 * pop(t, 0), { t, a: f }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c); for (let i = 0; i < 3; i++) { const v = seg(t, 200 + i * 220, 1100 + i * 220); if (v > 0 && v < 1) ring(x, 128, c.foe ? Y - 24 : 58, 20 + v * 120, '#c4e0ff', sin(v * PI) * 0.6, { sy: 0.6 }); } heal(x, t, c); for (let i = 0; i < 12; i++) { const v = (t / 1900 + hash(i)) % 1; fill(x, `E${hash(i * 3) * 250} ${lerp(Y + 10, Y - 64, v)} 2 2`, '#e8f6ff', sin(v * PI) * f); } },
  }],
  // ───── フブクロウ: あくびと ふぶき ─────
  m16c_ow_snow: ['sleepyblizzard', 'white', { bg: 'm13kori', h: 720, len: 1560, r: 28, bits: 'm12yuki', o: ['zzz'], oc: '#a8c8ff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); const w = t > 420 ? sin((t - 420) / 95) * 0.1 * fin(t, c) : 0, y = seg(t, 120, 420) * (t < 420 ? 0.14 : 0); BR(x, c, 'm13fuku', 128, 50, 88 * pop(t, 0), { t, a: fin(t, c), sx: 1 + w, sy: 1 - w * 0.5 + y }); },
    f(x, t, c) { const A = from(c, 128, 52), xs = targets(c), Y = c.C.y, f = fin(t, c); gust(x, t, c, A, 420, 30, ['#c4d8f8', '#e0ecff', '#a8c4f0'], { gap: 13, r: 20 }); for (let i = 0; i < 26; i++) { const v = seg(t, 400 + i * 20, 1040 + i * 20), X = xs[i % xs.length] + (hash(i) - 0.5) * 80; if (v > 0 && v < 1) P(x, i % 4 ? 'm12yuki' : 'feather', lerp(A[0], X, v) + sin(v * 8 + i) * 16, lerp(A[1], Y + 4, v), 12 + hash(i * 3) * 8, { a: sin(v * PI), r: v * 5 + i, c: i % 4 ? undefined : '#ffffff' }); } if (t > 160 && t < 700) P(x, 'zzz', A[0] + 46, A[1] - 30 - seg(t, 160, 700) * 10, 26, { a: f * (1 - seg(t, 560, 700)), c: '#a8c8ff' }); impact(x, t, c, imp(c)); mark(x, t, c); },
  }],
  m16c_ow_futon: ['featherfuton', 'white', { bg: 'm13kori', h: 660, len: 1520, i: 'shield', ic: '#e0ecff', rise: 'feather', rc: '#ffffff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); if (!c.foe) BR(x, c, 'm13fuku', 128, 40, 84 * pop(t, 0), { t, a: fin(t, c) }); },
    f(x, t, c) { const f = fin(t, c), Y = footY(c), u = easeInOut(seg(t, 200, 680)); heal(x, t, c); for (const s of [-1, 1]) for (const k of [1, 0]) for (let i = 7; i >= 0; i--) { const b = i / 7, px = 128 + s * (lerp(150, 14 + b * 100, u) + k * 7), py = Y - 30 + k * 13 + sin(b * PI) * -7 + (1 - u) * -20; P(x, 'feather', px, py, 50, { a: f * u, c: k ? '#c4d4f4' : i % 2 ? '#ffffff' : '#e8f0ff', r: s > 0 ? 2.1 - b * 0.3 : -0.5 + b * 0.3, sx: 1 }); } for (let i = 0; i < 6; i++) { const v = (t / 1500 + i / 6) % 1; P(x, 'feather', hash(i * 3) * 240, lerp(Y - 70, Y, v), 16, { a: sin(v * PI) * f, c: '#ffffff', r: sin(v * 5 + i) }); } if (t > 800) P(x, 'zzz', 196, Y - 52, 26 * pop(t, 800), { a: f, c: '#a8c8ff' }); },
  }],

  // ───────────── モフ大王 ─────────────
  // ぺこ… ごつん（大きな 頭の 雪と 毛だけ）
  m16m_bow: ['politebow', 'white', { bg: 'm13mofu', h: 600, len: 1380, r: 40, bits: 'star', bc: '#ffe8a0' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); },
    f(x, t, c) { const p = c.C, u = easeIn(seg(t, 200, c.hit)), v = seg(t, c.hit + 160, c.hit + 460), y = lerp(-70, p.y - 34, u) - v * 90; if (u > 0 && v < 1) { fill(x, `E${p.x} ${p.y + 20} ${24 + u * 34} ${7 + u * 6}`, '#1c2850', 0.42 * u * (1 - v)); for (const [dx, dy, s, r] of [[-34, 4, 62, -0.35], [34, 4, 62, 0.35], [0, 10, 78, 0]]) P(x, 'm13ke', p.x + dx, y + dy, s, { a: 1 - v, r: PI + r }); P(x, 'm13yuki', p.x, y - 22, 92, { a: 1 - v }); } bits(x, t, 'm13yukidama', c.hit, p.x, p.y - 20, 7, { r: 62, s: 14 }); impact(x, t, c, imp(c)); stars(x, t, c.hit, p.x, p.y - 36, 6, 28); },
  }],
  m16m_tail: ['happytail', 'white', { bg: 'm13mofu', h: 680, len: 1500, r: 32, bits: 'star', bc: '#ffd8e8', dust: '#e8ecff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.26); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = seg(t, 160, 1160), k = Math.min(1, u * 8) * (1 - seg(t, 1080, 1220)), a = sin(u * PI * 5) * 1.05, B = [128, Y - 78]; if (k > 0) { for (const [w, cols] of [[34, ['#7c5a48', '#b88c60', '#b88c60']], [26, ['#d8b080', '#f4e0bc', '#fff4dc']]]) ribbon(x, Array.from({ length: 12 }, (_, j) => { const q = j / 11, b = a * q ** 0.7; return [B[0] + sin(b) * 104 * q, B[1] + cos(b * 0.72) * 72 * q]; }), w, cols, k); const e = [B[0] + sin(a) * 104, B[1] + cos(a * 0.72) * 72]; for (let i = 0; i < 7; i++) P(x, 'm13ke', e[0] + cos(i * 0.9) * 13, e[1] + sin(i * 0.9) * 9, 34, { a: k, r: i * 0.9 + a }); } for (let i = 0; i < 4; i++) { const v = (t / 900 + i / 4) % 1; P(x, 'heart', 40 + i * 58, Y - 30 - v * 50, 17, { a: sin(v * PI) * f, c: '#ff9ab8' }); } impact(x, t, c, imp(c)); },
  }],
  m16m_breath: ['whitehello', 'cyan', { bg: 'm13mofu', h: 760, len: 1560, r: 28, bits: 'm12yuki' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.36); },
    f(x, t, c) { const A = from(c, 128, 54), xs = targets(c), Y = c.C.y; gust(x, t, c, [A[0], A[1] + 8], 200, 44, COLDC, { gap: 14, r: 28 }); for (let i = 0; i < 18; i++) { const v = seg(t, 300 + i * 32, 900 + i * 32); if (v > 0 && v < 1) P(x, 'm12yuki', lerp(A[0], xs[i % xs.length] + (hash(i) - 0.5) * 70, v), lerp(A[1] + 8, Y, v) + sin(v * 6 + i) * 8, 13 + v * 8, { a: sin(v * PI), r: v * 4 + i }); } impact(x, t, c, imp(c)); },
  }],
  // 前ぶれ: ぶるっ
  m16m_shake: ['gladshiver', 'cyan', { bg: 'm13mofu', h: 560, len: 1560 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.4); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), u = seg(t, 160, 420), j = sin(t / 34) * 2.6 * u * f, k = back(seg(t, 0, 220)); for (let i = 0; i < 5; i++) P(x, 'm13yuki', cx + (i - 2) * 21 + j, cy - 40 + Math.abs(i - 2) * 9 - Math.abs(sin(t / 90 + i)) * 4 * u, 40 * k, { a: f }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = cx + s * (62 + i * 13) + j * 0.6, y = cy - 26 + i * 4, d = s * 6; line(x, `M${q} ${y}Q${q + d} ${y + 9} ${q} ${y + 18}Q${q - d} ${y + 27} ${q} ${y + 36}`, '#ffffff', 4 - i * 0.6, f * u * (0.95 - i * 0.22)); } fall(x, t, 'cold', 300, 14, 40, 140, 0.95); for (let i = 0; i < 9; i++) { const v = seg(t, 360 + i * 70, 900 + i * 70); if (v > 0 && v < 1) P(x, 'm13yukidama', 34 + hash(i * 3) * 188, lerp(60, 146, easeIn(v)), 13 + hash(i) * 7, { a: 1 - v * 0.4, r: v * 4 }); } if (t > 760) for (const s of [-1, 1]) P(x, 'bang', cx + s * 104, cy - 16, 40 * pop(t, 760), { a: f, c: '#ffd84a' }); },
  }],
  // 歓迎の なだれ
  m16m_slide: ['avalanche', 'white', { bg: 'm13mofu', h: 720, len: 1520, r: 32, bits: 'm13yukidama', dust: '#e0ecff' }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.34); },
    f(x, t, c) { const f = fin(t, c), Y = c.C.y, u = easeIn(seg(t, 180, c.hit)), v = seg(t, c.hit + 200, c.hit + 760), A = from(c, 128, 40); if (u > 0 && v < 1) for (let r = 0; r < 3; r++) for (let i = 0; i < 8; i++) { const px = lerp(A[0] + (i - 3.5) * 11, 10 + i * 34, u) + (r % 2) * 14, py = lerp(A[1] - r * 10, Y + 14 - r * 17, u) + sin(t / 90 + i + r) * 2; P(x, 'm13yuki', px, py + v * 16, 34 + u * 24, { a: (1 - v) * 0.96, r: sin(i * 3 + r) * 0.2 }); } drops(x, t, ['m13yukidama'], 260, 14, Y, { s: 17, ms: 420, dust: '#e0ecff' }); puffs(x, t, c.hit - 40, 128, Y, 22, SNOW, { r: 130, s: 17, a: 0.45, up: 16 }); void f; impact(x, t, c, imp(c)); },
  }],
  // きょろきょろ（休み）: 右を 見て 左を 見て
  m16m_see: ['lookaround', 'gold', { bg: 'm13mofu', h: 480, len: 1320 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.24); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 128, 58), d = sin(t / 190); rays(x, cx, cy, 100 * seg(t, 60, 420), '#fff0c0', 0.3 * f, { r: t / 2800, n: 12 }); for (const s of [-1, 1]) { P(x, 'quest', cx + s * 74, cy - 14 + sin(t / 240 + s) * 4, 34 * pop(t, 120 + s * 60), { a: f, c: '#ffe06a', r: s * 0.16 }); const a = f * Math.max(0, d * s) * seg(t, 160, 300); for (let i = 0; i < 3; i++) { const q = cx + s * (50 + i * 9), y = cy + 16; line(x, `M${q - s * 5} ${y - 9}L${q + s * 3} ${y}L${q - s * 5} ${y + 9}`, '#ffffff', 4, a); } } for (let i = 0; i < 5; i++) { const v = (t / 1100 + i / 5) % 1; P(x, 'm13yukidama', cx + (hash(i * 3) - 0.5) * 170, cy - 30 + v * 80, 12, { a: sin(v * PI) * f }); } },
  }],
  // 柱に おじぎ（だれにも 当たらない）
  m16m_pole: ['bowtopillar', 'cyan', { bg: 'm13mofu', h: 560, len: 1440 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.2); },
    f(x, t, c) { const f = fin(t, c), [cx, cy] = from(c, 96, 62), px = cx + 74, u = easeInOut(seg(t, 260, 620)) * (1 - easeInOut(seg(t, 860, 1140))); P(x, 'm13hashira', px, cy + 4, 104 * pop(t, 0), { a: f }); for (let i = 0; i < 3; i++) { const r = 12 + i * 8, n = 1.2 * u; if (u > 0.02) line(x, `M${cx + 6} ${cy - 14 - r}Q${cx + 6 + r * n * 0.9} ${cy - 14 - r} ${cx + 6 + r * n} ${cy - 14 - r * (1 - u * 0.7)}`, ['#ffffff', '#c4e4ff', '#8ac0f0'][i], 4, f * u * (0.95 - i * 0.2)); } if (u > 0.5) for (let i = 0; i < 4; i++) P(x, 'm13yukidama', cx + 34 + i * 9, cy - 34 + (u - 0.5) * 90 * (0.5 + hash(i)), 12, { a: f * (1 - u * 0.4) }); if (t > 640) { P(x, 'quest', px + 30, cy - 34, 30 * pop(t, 640), { a: f, c: '#a8e0ff', r: 0.1 }); for (let i = 0; i < 3; i++) fill(x, `E${px - 9 + i * 9} ${cy - 56} 2.6 2.6`, '#ffffff', f * seg(t, 700 + i * 130, 800 + i * 130)); } },
  }],
  // 命令: となりとくっつく（人と 人）
  m16m_hug: ['snuggle', 'pink', { bg: 'm13mofu', h: 560, len: 1420 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { snug(x, t, c, null); },
  }],
  // 相棒と くっつく（ひとりの 時）
  m16m_hugpal: ['snugglepal', 'pink', { bg: 'm13mofu', h: 560, len: 1480 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { snug(x, t, c, buddyPic('')); },
  }],
  // 命令: 毛の中にとびこむ
  m16m_dive: ['furdive', 'white', { bg: 'm13mofu', h: 580, len: 1440 }, {
    u(x, t, c) { bg(x, t, c); dim(x, t, c, 0.3); },
    f(x, t, c) { const f = fin(t, c), u = easeInOut(seg(t, 160, c.hit)), w = seg(t, c.hit, c.hit + 200); fur(x, t, f * seg(t, 0, 160), 1 - seg(t, c.hit + 60, c.hit + 520)); if (w < 1) { const e = arc([32, 148], [128, 88], u, 58); P(x, 'm13hito', e[0], e[1], 52 * (1 - w * 0.6), { a: 1 - w, r: u * 1.1, c: '#e8a03c' }); } if (w > 0) { fill(x, `E128 90 ${26 * back(w)} ${15 * back(w)}`, '#b88c60', f); fill(x, `E128 92 ${20 * back(w)} ${10 * back(w)}`, '#6c4a3c', f); const k = seg(t, c.hit + 260, c.hit + 420); if (k > 0) { P(x, 'm13hito', 128, 92 - k * 7 + sin(t / 150) * 1.5, 32 * back(k), { a: f, c: '#e8a03c' }); for (let i = 0; i < 3; i++) P(x, 'heart', 128 + (i - 1) * 32, 64 - Math.abs(i - 1) * -6 + sin(t / 200 + i) * 3, 17 * pop(t, c.hit + 380 + i * 60), { a: f, c: '#ff9ab8' }); } } puffs(x, t, c.hit, 128, 88, 12, SNOW, { r: 52, s: 12 }); bits(x, t, 'm13yukidama', c.hit + 60, 128, 50, 16, { r: 100, s: 17, gap: 18, g: 90 }); },
  }],
};
// 2人が よって きて ぴたっ。pal … 相棒の 絵（ない 時は 人）
function snug(x, t, c, pal) {
  const f = fin(t, c), u = easeInOut(seg(t, 120, 520)), at = 520, sq = t > at ? 1 - 0.12 * sin(Math.min(1, (t - at) / 260) * PI) : 1, hop = Math.abs(sin(u * PI * 3)) * 9 * (u < 1 ? 1 : 0), Y = 88;
  fall(x, t, 'cold', 160, 10, -8, 130, 0.8);
  glow(x, 128, Y - 6, 86 * seg(t, at, at + 260), '#ffc8d8', 0.6 * f);
  P(x, 'm13hito', lerp(28, 113, u), Y - hop, 76, { a: f, sy: sq, r: seg(t, at, at + 160) * 0.1, c: '#e8a03c' });
  if (pal) { const H = 96, w = H * pal.width / pal.height; x.save(); x.globalAlpha *= f; x.translate(lerp(262, 160, u), Y + 28 - hop); x.scale(-1, sq); x.drawImage(pal, -w / 2, -H, w, H); x.restore(); } else P(x, 'm13hito', lerp(228, 143, u), Y - hop, 76, { a: f, sy: sq, r: -seg(t, at, at + 160) * 0.1, c: '#5a94e0' });
  const v = seg(t, at, at + 640);
  if (v > 0 && v < 1) for (const r of [0, 12]) ring(x, 128, Y, 24 + v * 76 + r, r ? '#ffffff' : '#ff9ab8', (1 - v) * 0.9, { sy: 0.8 });
  P(x, 'm13pita', 128, 34 + sin(t / 260) * 2, 46 * pop(t, at + 60, 260), { a: f });
}

// 主役（どの 魔物の・何が 見えるか）。鍵は 魔物の id（sp）
const D = 'c16b_dorodon', K = 'c16c_mofu';
export const M13_STAR = {
  m16b_cl_spark: ['c16b_coal', '全身（岩のかげ）と、火の粉'], m16b_cl_nook: ['c16b_coal', '全身と、すみっこの岩'], m16b_cr_shine: ['c16b_crystal', '全身と、背中の水晶'], m16b_cr_lamp: ['c16b_crystal', '全身と、赤いあかり'],
  m16b_pp_bounce: ['c16b_popper', '全身（はずむ）'], m16b_pp_pop: ['c16b_popper', '全身（ふくらむ）'], m16b_mt_dance: ['c16b_moth', '全身と、火の粉'], m16b_mt_powder: ['c16b_moth', '全身と、羽の粉'],
  m16c_yk_drop: ['c16c_yeti', '全身（おじぎ）と、かさの雪'], m16c_yk_kasa: ['c16c_yeti', '全身と、きのこのかさ'], m16c_sl_slide: ['c16c_seal', '全身（すべる）'], m16c_sl_floor: ['c16c_seal', '全身と、みがいた床'],
  m16c_ln_flame: ['c16c_lantern', '全身と、青い火'], m16c_ln_quiet: ['c16c_lantern', '全身と、静かなあかり'], m16c_ow_snow: ['c16c_owl', '全身と、ふぶき'], m16c_ow_futon: ['c16c_owl', '全身と、羽ぶとん'],
  m16k_sit: [D, '落ちてくるこうらの岩'], m16k_rock: [D, '転がる岩'], m16k_sigh: [D, '熱い息'], m16k_red: [D, 'ひびと、赤い所'], m16k_thud: [D, '固まった岩'], m16k_light: [D, 'のびのびのしるし'], m16k_dash: [D, '足あとと、土けむり'], m16k_tap: [D, 'こうらの赤い所'],
  m16m_bow: [K, '頭の毛と、雪'], m16m_tail: [K, 'しっぽ'], m16m_breath: [K, '白い息'], m16m_shake: [K, 'ふるえのしるしと、雪'], m16m_slide: [K, 'なだれの雪'], m16m_see: [K, 'きょろきょろのしるし'], m16m_pole: [K, 'おじぎのしるしと、柱'], m16m_hug: [K, 'くっつく2人'], m16m_hugpal: [K, 'くっつく人と、相棒'], m16m_dive: [K, '毛のかべ'],
};
const HEAVY = { m16b_pp_bounce: 'drive', m16c_yk_drop: 'drop', m16k_sit: 'drop', m16k_thud: 'drop', m16m_bow: 'drop', m16m_slide: 'drop' };
const DEF = new Map();
for (const [id, [move, col, row, M]] of Object.entries(M13)) DEF.set(id, { id, move: HEAVY[id] || move, kind: move, col, row: { len: 1340, ...row }, lg: true, legend: false, M: withStar(M, M13_STAR[id][0]) });
export const m13Def = (id) => (typeof id === 'string' && DEF.get(id)) || null;
export const m13Ids = () => [...DEF.keys()];
