// 第142回 Q: サブクエストの ごほうびの 乗り物 4つの こまかい 絵（きのこの合唱カー・モグラのドリルそり・流れ星のそり・ちびトロッコ）
//   しくみは vehicle-fine-car.js の car（よこ … 左むき・じめん y = 50・人の 座る ところは 今の 絵と おなじ）
import { shape } from './vehicle-fine-kit.js';
import {
  gloss, snow, rubber, black, white, cream, chrome, gold, steel, iron, leather, lampRed, cloth6, fineMat, TAU,
  rr, plate, box, rod, ball, stripe, patch, seam, wheel, headlamp, lamp, arc, gpoly, glowDot, puff, sparkles,
} from './vehicle-fine-machine.js';
import { car } from './vehicle-fine-car.js';

const redCap = gloss('#e0382e'), stem = cream, wood = fineMat({ r: ['#4a2a14', '#7a4a24', '#a8703a', '#cf9858', '#ecc48a', '#fff0d0'], ln: '#33190a' }), brown = gloss('#8a5630'), night = gloss('#3448b4'), hayM = fineMat({ r: ['#8a5a14', '#c08a24', '#e8b83c', '#f8dc74', '#fff4b8', '#ffffff'], ln: '#5a3a0c' }), grey = gloss('#6c7490');
const S5 = (cx, cy, r, a0 = -90) => Array.from({ length: 10 }, (_, i) => { const a = (a0 + i * 36) * Math.PI / 180, q = i % 2 ? r * 0.5 : r; return [cx + Math.cos(a) * q, cy + Math.sin(a) * q]; });
const eyes = (cv, x, y, d = 2.2, r = 0.8) => { for (const k of [-1, 1]) ball(cv, x + k * d, y, r, r * 1.35, black); };
const mouth = (cv, x, y, w = 1.6) => { cv.part({ ol: 'none', cast: false }); cv.stroke(arc(x, y, w, 1.2, 20, 160, 8), 0.4, black); };
// ひくい 箱の 車体（まるい 角）
const tub = (x0, x1, y0, y1 = 46.6) => shape([[x0, y0 + 2], [x0 + 1.4, y0], [x1 - 1.4, y0], [x1, y0 + 2], [x1 - 1, y1 - 1.4], [x1 - 3, y1], [x0 + 3, y1], [x0 + 1, y1 - 1.4]], 3);
const endBody = (sill) => [[0, sill], [-15, sill], [-17.4, sill + 1.8], [-17.6, 43], [-16, 46.4]];

// ───────────── きのこの 合唱カー（うしろに 大きな きのこ・音ぷの はた）─────────────
const cap = (cv, x, y, w, h) => { const id = cv.part({ ol: 'line' }); cv.poly(shape([[x - w, y], [x - w * 0.86, y - h * 0.62], [x - w * 0.4, y - h], [x + w * 0.4, y - h], [x + w * 0.86, y - h * 0.62], [x + w, y], [x, y + 1.6]], 5), redCap, { n: 'sphere' }); for (const [a, b, r] of [[-0.52, 0.42, 0.2], [0.02, 0.72, 0.17], [0.55, 0.36, 0.19], [0.1, 0.22, 0.13]]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(x + w * a, y - h * b, w * r, h * r * 1.1, white, { n: 'sphere' }); } };
const note = (cv, x, y) => { rod(cv, [[x, y], [x, y - 6]], 0.45, black); rod(cv, [[x, y - 6], [x + 2.4, y - 4.6]], 0.6, black); ball(cv, x - 1, y, 1.4, 1.1, black); };
const qv_kinoko_car = car({
  open: true, crop: () => 34,
  side: {
    m: stem, r: 5.4, wheels: [10, 44], w: { k: 'wood', m: wood, sm: wood, gap: rubber, rim: 0.7, n: 6, hub: gold }, seat: [37, 26, 15], seatM: redCap,
    behind(cv) { plate(cv, rr(43.4, 18, 7, 20, 2.4), stem, { bw: 1.2 }); cap(cv, 47, 19.4, 10.6, 10); },
    body: tub(-2, 54.6, 36), paint(cv, S, id) { stripe(cv, id, [[-3, 41.4], [56, 41.4]], 0.8, redCap); }, lampF: [-3, 38, 2.4, 2.8], lampR: [53.4, 38, 1.8, 2.8],
    over(cv) { for (const x of [18, 27, 36]) { ball(cv, x, 38.8, 1.5, 1.5, redCap); ball(cv, x - 0.4, 38.3, 0.5, 0.5, white); } note(cv, 4, 35.4); },
  },
  end: {
    hw: 17.4, sill: 36, bot: 46.4, seatM: redCap, body: endBody(36),
    far(cv, S, back) { if (!back) { plate(cv, rr(15.4, 18, 9.2, 20, 2.6), stem, { bw: 1.2 }); cap(cv, 20, 19.4, 13, 10); } },
    face(cv, S, id, cx) { stripe(cv, id, [[0, 44], [40, 44]], 0.7, redCap); for (const d of [-1, 1]) headlamp(cv, cx + d * 13, 40, 2.2, 2.2, { rim: gold }); eyes(cv, cx, 39.4, 3); mouth(cv, cx, 41); },
    lastB(cv, S, id, cx) { plate(cv, rr(cx - 5, 18, 10, 20, 2.6), stem, { bw: 1.2 }); cap(cv, cx, 19.4, 14, 10.4); eyes(cv, cx, 25.6, 2.2); mouth(cv, cx, 27.2); for (const d of [-1, 1]) lamp(cv, cx + d * 14 - 1.2, 39, 2.4, 2.8, lampRed); },
  },
  fx(g, v, S, l, b) { if (l !== 'over') return; const P = v === 'side' ? [[52, 8], [58, 14]] : [[4, 12], [36, 9]]; P.forEach(([x, y], i) => { const p = (S.t + i * 0.5) % 1, X = x + p * 3, Y = y - p * 6 + b; const a = 0.9 * Math.sin(p * Math.PI); gpoly(g, [[X, Y], [X + 0.7, Y], [X + 0.7, Y - 5], [X, Y - 5]], '#ffe08a', a); gpoly(g, [[X - 1.7, Y - 0.8], [X + 0.6, Y - 0.8], [X + 0.6, Y + 0.9], [X - 1.7, Y + 0.9]], '#ffe08a', a); gpoly(g, [[X + 0.5, Y - 5], [X + 2.8, Y - 3.8], [X + 2.8, Y - 2.8], [X + 0.5, Y - 3.8]], '#ffe08a', a); }); },
});

// ───────────── モグラの ドリルそり（前に 回る ドリル・そりの 足・ヘルメットの ライト）─────────────
const drill = (cv, S, x0, x1, y, r) => { const id = cv.part({ ol: 'line' }); cv.poly([[x0, y], [x1, y - r], [x1 + 1.2, y], [x1, y + r]], steel, { n: 'row', cx: 0.6 }); for (let i = 0; i < 5; i++) { const q = ((i + S.t * 2) % 5) / 5, x = x0 + (x1 - x0) * q, w = r * q; stripe(cv, id, [[x + w * 0.5, y - w - 0.6], [x - w * 0.2, y + w + 0.6]], 0.55, iron); } };
const drillF = (cv, S, x, y, r) => { ball(cv, x, y, r, r, steel); for (let i = 0; i < 3; i++) { const a = S.t * TAU * 2 + i * TAU / 3; rod(cv, [[x + Math.cos(a) * r * 0.2, y + Math.sin(a) * r * 0.2], [x + Math.cos(a + 0.9) * r * 0.86, y + Math.sin(a + 0.9) * r * 0.86]], 0.55, iron); } ball(cv, x, y, r * 0.22, r * 0.22, iron); };
const qv_drill_sled = car({
  open: true, crop: () => 34,
  side: {
    m: brown, r: 3.4, wheels: [18, 42], arch: false, w: { k: 'disc', m: iron, wall: rubber, n: 5, hub: gold }, seat: [39, 27, 14], seatM: leather,
    body: tub(7, 57, 37, 46), paint(cv, S, id) { stripe(cv, id, [[6, 41.4], [58, 41.4]], 0.7, gold); }, seams: [[[30, 37.4], [30, 45.6]]], lampR: [55.8, 38.6, 1.8, 2.6],
    over(cv, S) { drill(cv, S, -7, 7.4, 41, 5.2); plate(cv, rr(6.4, 35.2, 2.6, 11.4, 1), iron, { bw: 0.8 }); headlamp(cv, 11.6, 36, 2.2, 2.2, { rim: gold }); plate(cv, shape([[48, 37], [50, 29.6], [54, 29], [56.6, 37]], 3), brown); },
    last(cv) { rod(cv, [[11, 47.2], [54, 47.2]], 0.7, wood); cv.part({ ol: 'line' }); cv.stroke([[2, 45], [4.6, 48.6], [10, 49.4], [54, 49.4]], 0.8, iron); },
  },
  end: {
    hw: 17, sill: 37, bot: 46, tw: 3.4, th: 7, seatM: leather, body: endBody(37),
    face(cv, S, id, cx) { drillF(cv, S, cx, 41.4, 6.4); for (const d of [-1, 1]) headlamp(cv, cx + d * 12.4, 39.8, 2.2, 2.2, { rim: gold }); void id; },
    rear(cv, S, id, cx) { stripe(cv, id, [[0, 43.4], [40, 43.4]], 0.7, gold); plate(cv, shape([[cx - 9, 38], [cx - 8, 29.4], [cx + 8, 29.4], [cx + 9, 38]], 3), brown); eyes(cv, cx, 33, 2.6); ball(cv, cx, 35.4, 1.5, 1.1, gloss('#ff9ab0')); for (const d of [-1, 1]) lamp(cv, cx + d * 13.6 - 1.2, 39, 2.4, 2.6, lampRed); },
  },
  fx(g, v, S, l, b) { if (l === 'under' && v === 'side') for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, 54 + p * 7, 48 - p * 3, 0.7 + p * 1.2, 0.6 * (1 - p), ['#fff6e0', '#d8c09a', '#a88a5a']); } if (l === 'over' && v !== 'back') glowDot(g, v === 'side' ? 11.6 : 20, 36 + b, 5, '#fff2b0', 0.5); },
});

// ───────────── 流れ星の そり（夜の 色・うしろに 笑って いる 大きな 星・金の そり足）─────────────
const bigStar = (cv, x, y, r) => { cv.part({ ol: 'line' }); cv.poly(shape(S5(x, y, r), 2), gold, { n: 'sphere' }); eyes(cv, x, y - r * 0.02, r * 0.24, r * 0.09); mouth(cv, x, y + r * 0.14, r * 0.2); };
const qv_star_sled = car({
  open: true, crop: () => 34,
  side: {
    m: night, r: 3, wheels: [15, 40], arch: false, w: { k: 'disc', m: gold, wall: rubber, n: 5, hub: white }, seat: [35, 27, 14], seatM: cloth6('#e8c040'),
    behind(cv) { bigStar(cv, 47.4, 25, 10); },
    body: shape([[-2, 38], [-3, 33], [0, 31.6], [3, 35.6], [10, 38], [30, 38.6], [44, 37], [54, 34], [54.6, 40], [52, 45.6], [30, 46.4], [4, 46], [-1, 43]], 4),
    paint(cv, S, id) { for (const [x, y, r] of [[8, 42, 1.4], [17, 41, 0.9], [25, 43, 1.3], [35, 41.4, 0.9], [44, 42, 1.4], [50, 39, 0.8]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(S5(x, y, r), snow, { n: [0, -0.2] }); } },
    last(cv) { for (const x of [12, 42]) rod(cv, [[x, 45.6], [x, 49]], 0.6, gold); cv.part({ ol: 'line' }); cv.stroke([[-2.6, 44], [-3.4, 47], [0, 49.4], [52, 49.4]], 0.8, gold); },
  },
  end: {
    hw: 17, sill: 37, bot: 46, tw: 2.6, th: 6, seatM: cloth6('#e8c040'), body: endBody(37),
    far(cv, S, back) { if (!back) bigStar(cv, 33, 25, 9); },
    face(cv, S, id, cx) { cv.part({ ol: 'soft', cast: false }); cv.poly(S5(cx, 41.6, 3.4), gold, { n: 'sphere' }); for (const d of [-1, 1]) headlamp(cv, cx + d * 12, 40.6, 1.9, 1.9, { rim: gold }); void id; },
    lastB(cv, S, id, cx) { bigStar(cv, cx + 13, 27, 9.6); cv.part({ ol: 'soft', cast: false }); cv.poly(S5(cx - 6, 42, 2.4), gold, { n: 'sphere' }); },
  },
  fx(g, v, S, l, b) { if (l === 'under') return; const x = v === 'side' ? 58 : 33, y = v === 'side' ? 25 : 27; for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1; glowDot(g, x + (v === 'side' ? p * 8 : Math.sin(i * 2) * 5), y + (v === 'side' ? (i - 2) * 2 : p * 9) + b, 2.6 * (1 - p) + 0.8, '#fff0a0', 0.8 * (1 - p)); } sparkles(g, S, v === 'side' ? [[40, 12, 1.8], [56, 16, 1.4, 0.5]] : [[22, 14, 1.6], [40, 18, 1.4, 0.5]], ['#ffffff', '#ffe89a']); },
});

// ───────────── ちびトロッコ（鉄の 箱・木の ふち・わらの たば・レバー）─────────────
const straw = (cv, x, y, w) => { for (let i = 0; i < 9; i++) { const t = i / 8 - 0.5; rod(cv, [[x + t * w * 0.7, y + 2], [x + t * w * 1.25, y - 5 - (i % 3) * 1.6]], 0.55, hayM); } };
const qv_mini_cart = car({
  open: true, crop: () => 34,
  side: {
    m: grey, r: 5.2, wheels: [11, 35], arch: false, w: { k: 'spoke', m: iron, sm: steel, gap: rubber, rim: 0.8, n: 6, hub: gold },
    behind(cv) { straw(cv, 38, 33, 9); },
    body: shape([[0, 34.6], [46, 34.6], [43.6, 43], [41, 45.4], [5, 45.4], [2.4, 43]], 2), seams: [[[15.4, 36], [16.2, 45]], [[30.6, 36], [29.8, 45]]],
    over(cv) { plate(cv, rr(-1.4, 32.6, 48.8, 3.2, 1), wood, { bw: 1 }); for (const x of [5, 15.5, 30.5, 41]) ball(cv, x, 39.6, 0.9, 0.9, steel); rod(cv, [[5, 33], [2, 24.6]], 0.7, iron); ball(cv, 1.9, 24, 1.7, 1.7, redCap); },
  },
  end: {
    hw: 17, sill: 34.6, bot: 45.6, body: [[0, 34.6], [-17, 34.6], [-16.4, 40], [-14.6, 45.6]], seatM: null,
    face(cv, S, id, cx) { plate(cv, rr(cx - 18.4, 32.6, 36.8, 3.2, 1), wood, { bw: 1 }); headlamp(cv, cx, 40.6, 3, 3, { rim: gold }); for (const d of [-1, 1]) ball(cv, cx + d * 12.4, 40.4, 1, 1, steel); void id; },
    rear(cv, S, id, cx) { plate(cv, rr(cx - 18.4, 32.6, 36.8, 3.2, 1), wood, { bw: 1 }); straw(cv, cx + 9, 33, 9); for (const d of [-1, 1]) lamp(cv, cx + d * 12.4 - 1.2, 39, 2.4, 2.8, lampRed); seam(cv, id, [[cx, 36], [cx, 45]]); },
  },
  fx(g, v, S, l) { if (l !== 'under' || v !== 'side') return; for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; gpoly(g, [[44 + p * 8, 47 - p * 4], [46.4 + p * 8, 46.4 - p * 4], [46.4 + p * 8, 47 - p * 4], [44 + p * 8, 47.6 - p * 4]], '#ffe08a', 0.9 * (1 - p)); } },
});

export const QB_CARS = { qv_kinoko_car, qv_drill_sled, qv_star_sled, qv_mini_cart };
void [box, patch, chrome, wheel];
