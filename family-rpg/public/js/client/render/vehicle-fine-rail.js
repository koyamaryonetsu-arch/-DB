// 電車・トロッコの こまかい 絵。よこ … 左むき（2りょう）、前・うしろ … 正面の 顔と、おくへ のびる 屋根
//   線路は 絵の いちばん 下（じめん）。車輪は レールの 上に のる
import { shape, curve, at } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, black, white, cream, chrome, gold, steel, iron, wood, glass, glassDk, inside, red, lampOn, lampRed, lampOr, cloth6, gem6, fineMat, mix, TAU, crest, wave,
  bandY, bandX, rr, plate, box, rod, ball, stripe, patch, seam, star, windowHole, pane, sil, wheel, headlamp, lamp, text, rivets, arc, flag,
  gpoly, gglass, puff, beam, glowDot, speedLines, sparkles, spin, leather,
} from './vehicle-fine-machine.js';

const bump = (S) => [0, -0.25, 0, 0, -0.25, 0][S.f % 6]; // レールの つぎめの ことん
const shine = (cv, y0, y1, k = 1) => bandY(cv, [[y0, 0.2 * k], [mix(y0, y1, 0.1), 0], [mix(y0, y1, 0.5), -0.12], [mix(y0, y1, 0.56), -0.32 * k], [mix(y0, y1, 0.75), -0.22], [y1, -0.55 * k]]);
// 線路（よこ）: まくら木が 後ろへ ながれる
export function rails(cv, S, x0, x1, g, o = {}) {
  cv.home(0, 0);
  const p = 6; for (let x = x0 - p + ((S.t * 3) % 1) * p; x < x1; x += p) if (x > x0 - 1 && x + 3 < x1 + 1) plate(cv, rr(x, g - 1.5, 3.2, 1.6, 0.3), o.tie || wood, { bw: 0.5 });
  plate(cv, rr(x0, g - 2.1, x1 - x0, 1, 0.3), o.rail || steel, { n: [0, -0.4] });
}
// 前から: 手前へ ひろがる 線路
export function railsF(cv, S, cx, y0, g, o = {}) {
  cv.home(0, 0);
  const n = 3; for (let i = 0; i < n; i++) { const u = (i + ((S.t * 3 * (o.up ? -1 : 1)) % 1) + 1) % n / n, y = mix(y0, g - 1, u * u * 0.6 + u * 0.4), w = mix(13, 17.4, u); plate(cv, rr(cx - w, y, w * 2, 1 + u * 0.7, 0.3), o.tie || wood, { bw: 0.4 }); }
  for (const d of [-1, 1]) plate(cv, [[cx + d * 10.6, y0], [cx + d * 11.8, y0], [cx + d * 14, g], [cx + d * 12.2, g]], o.rail || steel, { n: [-0.2, -0.3] });
}
// 台車（2つの 車輪・わく・ばね）
function bogie(cv, x, g, S, m = steel, r = 3.1) {
  cv.home(0, 0); for (const d of [-4.6, 4.6]) wheel(cv, x + d, g - 2 - r, r, S, { k: 'disc', m, tire: iron, rim: 0.78, n: 4, hub: m });
  const id = plate(cv, shape([[x - 8, g - 6.8], [x - 3, g - 6], [x, g - 4.6], [x + 3, g - 6], [x + 8, g - 6.8], [x + 7.6, g - 4.8], [x + 3, g - 4], [x, g - 3], [x - 3, g - 4], [x - 7.6, g - 4.8]], 2), black, { bw: 0.8 }); void id;
  for (const d of [-1.2, 1.2]) rod(cv, [[x + d, g - 7.4], [x + d, g - 5]], 0.6, steel); for (const d of [-4.6, 4.6]) ball(cv, x + d, g - 2 - r, 1, 1, black, { ol: 'soft' });
}
// パンタグラフ（ひし形・火花）
function panto(cv, x, y, S, h = 7) { const w = wave(S.t, 0.2) * 0.3; plate(cv, rr(x - 5, y - 1.2, 10, 1.6, 0.5), iron, { bw: 0.5 }); for (const d of [-1, 1]) { ball(cv, x + d * 4, y - 1.6, 0.8, 0.9, white); rod(cv, [[x + d * 3.6, y - 1.8], [x + d * 5.4, y - h * 0.52], [x, y - h + 0.6 + w]], 0.38, steel); } rod(cv, [[x - 5, y - h + w], [x - 4, y - h - 0.8 + w], [x + 4, y - h - 0.8 + w], [x + 5, y - h + w]], 0.5, chrome); }
const wire = (g, x0, x1, y) => g.line([[x0, y], [x1, y]], '#2a2a3a', 0.6, 1);
// 両開きの ドア
function door(cv, x, y, w, h, m, o = {}) { const id = plate(cv, rr(x, y, w, h, 0.7), m, { bw: 0.6, tex: shine(cv, y, y + h, 0.6), n: [-0.05, -0.05] }); void id; for (const k of [0, 1]) { const q = pane(cv, rr(x + 0.9 + (k * w) / 2, y + 2.2, w / 2 - 1.8, h * 0.46, 0.7), { rim: o.rim || rubber, rw: 0.35, shine: k === 0 }); o.who?.(q, x + w * (0.25 + k * 0.5), k); } seam(cv, id, [[x + w / 2, y + 0.6], [x + w / 2, y + h]], 0.9, 0.2); }
const skins = ['#f0c8a0', '#d89a70', '#f6d6b4', '#b87a50'].map((c) => cloth6(c)), hairs = ['#3a2a28', '#5a3a24', '#22222e', '#7a5a3a', '#8a8a94'].map((c) => cloth6(c)), suits = ['#3a4a7a', '#4a4a56', '#7a3a4a', '#3a6a5a', '#8a6a3a'].map((c) => cloth6(c));
// ぎゅうぎゅうの 人（窓の 中）: 顔・髪・目・手
function crowd(cv, id, list, S) { list.forEach(([x, y, s, k], i) => { const j = wave(S.t, i * 0.31) * 0.25; sil(cv, id, x + j, y, s, skins[k % 4], suits[k % 5]); const f = cv.cur; cv.part({ ol: 'soft', clip: [id, f, f - 1], cast: false }); cv.poly(shape([[x + j - 2.2 * s, y + 0.2 * s], [x + j - 2.2 * s, y - 1.8 * s], [x + j, y - 2.8 * s], [x + j + 2.2 * s, y - 1.8 * s], [x + j + 2.2 * s, y + 0.2 * s], [x + j + 1.2 * s, y - 0.9 * s], [x + j - 1.2 * s, y - 0.9 * s]], 2), hairs[k % 5], { n: 'sphere' }); cv.part({ ol: 'none', clip: f, cast: false }); for (const d of [-1, 1]) { const X = cv.X(x + j + d * 0.8 * s), Y = cv.Y(y + 0.3 * s); if (k % 3 === 0) { cv.px(X, Y, '#2a1a24'); cv.px(X + 1, Y, '#2a1a24'); } else { cv.px(X, Y, '#2a1a24'); cv.px(X, Y + 1, '#2a1a24'); } } }); }

// 前・うしろの わく組み: 顔（y 33〜66）・屋根（y 2〜33）。o: m, roofM, paint(cv, S, id), win（人の 窓）
function trainEnd(cv, S, l, o, back) {
  const cx = 20, G = 70, win = o.win(back);
  if (l === 'back') { cv.home(0, bump(S)); plate(cv, rr(3.4, 33, 33.2, 28, 2), inside, { n: [0, 0] }); if (!back) plate(cv, rr(cx - 6, 46, 12, 12, 2), leather, { bw: 1.4 }); return; }
  railsF(cv, S, cx, 63, G, o); cv.home(0, 0);
  for (const d of [-1, 1]) plate(cv, rr(cx + d * 13 - 2, 60, 4, 9, 1), steel, { n: 'row' });
  cv.home(0, bump(S));
  plate(cv, rr(5, 60, 30, 5.4, 1), black, { bw: 1 });
  o.roof(cv, S, cx, back);
  const id = cv.part({ ol: 'line' }); cv.poly(o.shape || rr(1.4, 31, 37.2, 32.6, [5, 5, 2.4, 2.4]), o.m, { n: 'row', cx: 0.55, tex: shine(cv, 32, 64, 0.8) });
  o.paint(cv, S, id, cx, back);
  if (win) windowHole(cv, win, o.rim || black, 0.6);
  o.face(cv, S, id, cx, back);
}
function train(o) {
  return {
    dim: o.dim || [128, 96], hopY: bump, crop: () => 26,
    win: (v, S) => { const w = v === 'side' ? o.ride : o.end.win(v === 'back'), b = bump(S); return [w ? w.map(([x, y]) => [x, y + b]) : [[0, 0]]]; },
    paint(cv, v, l, S) { if (v === 'side') o.side(cv, S, l); else trainEnd(cv, S, l, o.end, v === 'back'); },
    fx(g, v, S, l) { const b = bump(S); if (l === 'over') { const w = v === 'side' ? o.ride : o.end.win(v === 'back'); if (w) gglass(g, w.map(([x, y]) => [x, y + b])); } o.fx?.(g, v, S, l, b); },
  };
}
const crossRoof = (cv, cx, m, S, o = {}) => { // おくへ のびる 屋根と クーラー
  const id = plate(cv, [[2.4, 35], [5.6, 6], [8, 3.6], [32, 3.6], [34.4, 6], [37.6, 35]], m, { n: 'row', cx: 0.7 }); for (const y of [11, 19, 27]) seam(cv, id, [[4, y], [36, y]], 0.35);
  if (o.ac !== false) { const q = plate(cv, [[12.4, 31], [13.4, 24], [26.6, 24], [27.6, 31]], o.acm || steel, { bw: 1 }); for (const y of [25.6, 27.2, 28.8]) seam(cv, q, [[14, y], [26, y]], 0.6); }
  return id;
};
const pantoF = (cv, cx, y, S) => { const w = wave(S.t, 0.2) * 0.3; plate(cv, rr(cx - 7, y + 4, 14, 2, 0.6), iron, { bw: 0.5 }); for (const d of [-1, 1]) { ball(cv, cx + d * 6, y + 3.6, 0.9, 1, white); rod(cv, [[cx + d * 5, y + 4], [cx + d * 7.4, y + 0.6], [cx + d * 1.4, y - 3 + w]], 0.42, steel); } rod(cv, [[cx - 9.4, y - 2.4 + w], [cx - 8, y - 3.8 + w], [cx + 8, y - 3.8 + w], [cx + 9.4, y - 2.4 + w]], 0.6, chrome); };

// ───────────── 赤い 電車（ななめの 鼻・白い 帯・2りょう） ─────────────
const redT = gloss('#d3202c'), greyR = fineMat({ r: ['#3a4056', '#5e667e', '#8a92a8', '#b4bccc', '#dce2ec', '#ffffff'], ln: '#262a3c' });
const ridR = [[2, 32], [7.4, 18], [9.6, 15.6], [33, 15.6], [33, 32]];
const red_train = train({
  ride: ridR,
  side(cv, S, l) {
    cv.home(0, bump(S));
    if (l === 'back') { plate(cv, [[-2, 34], [6, 14], [36, 14], [36, 34]], inside, { n: [0, 0] }); plate(cv, rr(30, 24, 4.6, 14, 1.6), cloth6('#3a6ab0'), { bw: 1.2 }); return; }
    rails(cv, S, -14, 110, 50); cv.home(0, bump(S));
    // 2りょうめ → つなぎの ほろ → 1りょうめ
    const cars = [[63.4, 109, [[63.4, 43.6], [63.4, 14], [65.4, 11.2], [107, 11.2], [109, 14], [109, 43.6]]], [-11, 59.6, shape([[-11.4, 43.4], [-11.6, 39], [-9.4, 34.4], [1.6, 15], [6.4, 11.4], [14, 11.2], [36, 11.2], [57.4, 11.2]], 3).slice(0, 22).concat([[59.6, 13.6], [59.6, 43.6]])]];
    for (const [x0, x1] of cars) plate(cv, rr(Math.max(x0 + 4, -2), 41, x1 - Math.max(x0 + 4, -2) - 3, 4, 0.8), black, { bw: 0.8 });
    const ho = plate(cv, rr(59, 15, 5, 26, 0.6), rubber, { bw: 0.6 }); for (const x of [60.4, 61.6, 62.8]) seam(cv, ho, [[x, 15], [x, 41]], 0.6);
    for (const [x0, x1, P] of cars) {
      const id = cv.part({ ol: 'line' }); cv.poly(P, redT, { n: [-0.05, -0.05], tex: shine(cv, 11, 44) });
      patch(cv, id, [[-14, 7], [111, 7], [111, 13.6], [-14, 13.6]], greyR, { tex: bandY(cv, [[11, 0.2], [13.6, -0.3]]) }); patch(cv, id, [[-14, 34.4], [111, 34.4], [111, 37], [-14, 37]], white, { tex: shine(cv, 30, 40, 0.6) }); stripe(cv, id, [[-14, 38.4], [111, 38.4]], 0.24, white);
      void x0; void x1;
    }
    // 正面の ななめの 窓と ライト
    pane(cv, [[-8.6, 32.6], [1, 16.6], [4.6, 16.2], [-0.8, 32.6]], { rim: black, rw: 0.6 });
    windowHole(cv, ridR.map(([x, y], i) => (i === 0 ? [2.4, 32] : [x, y])), black, 0.55);
    plate(cv, shape([[-11.2, 38.6], [-10, 35.4], [-6, 35.2], [-6.6, 38.4]], 2), lampOn, { bw: 0.5 }); lamp(cv, -11.4, 39.6, 3.4, 1.6, lampRed); plate(cv, [[-13, 42.4], [2, 42.4], [0, 46.6], [-11, 46.6]], iron, { bw: 0.9 }); rod(cv, [[-14.6, 43.6], [-11, 43.6]], 0.9, steel);
    door(cv, 36.4, 16.4, 8.6, 27, redT, { rim: black }); for (const x of [47.6]) pane(cv, rr(x, 17.4, 9.4, 13, 1), { rim: black, rw: 0.5 });
    pane(cv, rr(66.4, 17.4, 9.6, 13, 1), { rim: black, rw: 0.5 }); door(cv, 78.4, 16.4, 8.6, 27, redT, { rim: black }); pane(cv, rr(89.4, 17.4, 7.6, 13, 1), { rim: black, rw: 0.5 }); door(cv, 99.4, 16.4, 8, 27, redT, { rim: black });
    text(cv, 48, 39.4, 'K-215', '#ffffff'); crest(cv, 27.4, 38.8, 0.95, cloth6('#28489c')); plate(cv, rr(16, 8.6, 14, 2.8, 0.7), greyR, { bw: 0.7 }); plate(cv, rr(42, 8.6, 12, 2.8, 0.7), greyR, { bw: 0.7 }); panto(cv, 86, 11.4, S);
    for (const x of [8, 48, 74, 99]) bogie(cv, x, 50, S);
  },
  end: {
    m: redT, win: (b) => (b ? null : shape([[4.4, 51.6], [5.4, 38.4], [8, 36.6], [20, 36], [32, 36.6], [34.6, 38.4], [35.6, 51.6]], 3)),
    roof(cv, S, cx) { crossRoof(cv, cx, greyR, S); pantoF(cv, cx, 9.6, S); },
    paint(cv, S, id) { patch(cv, id, [[0, 53.4], [40, 53.4], [40, 56], [0, 56]], white, { n: 'row' }); stripe(cv, id, [[0, 57.4], [40, 57.4]], 0.24, white); },
    face(cv, S, id, cx, back) {
      if (back) { pane(cv, [[4.6, 51], [5.4, 38.4], [13, 36.8], [13, 51]], { rim: black, rw: 0.6 }); pane(cv, [[35.4, 51], [34.6, 38.4], [27, 36.8], [27, 51]], { rim: black, rw: 0.6 }); plate(cv, rr(14.4, 36.4, 11.2, 27, 1), redT, { bw: 0.8 }); pane(cv, rr(16, 38.4, 8, 12, 1), { rim: black, rw: 0.5 }); stripe(cv, id, [[14, 54.7], [26, 54.7]], 1.3, white); }
      const m = back ? lampRed : lampOn; for (const d of [-1, 1]) { plate(cv, rr(cx + d * 13 - 3.6, 57.8, 7.2, 3.6, 1.6), black, { bw: 0.7 }); ball(cv, cx + d * 14.4, 59.6, 1.4, 1.3, m, { ol: 'none' }); ball(cv, cx + d * 11, 59.6, 1.2, 1.1, back ? lampOr : lampOn, { ol: 'none' }); }
      if (!back) { plate(cv, rr(12.6, 32.4, 14.8, 3, 0.8), pitch, { bw: 0.4 }); text(cv, 14.6, 33.2, 'EXPRESS', '#ffb43a'); crest(cv, cx, 59.4, 1.05, cloth6('#28489c')); }
      plate(cv, [[5, 63.4], [35, 63.4], [32, 67.4], [8, 67.4]], iron, { bw: 0.9 }); plate(cv, rr(cx - 2.6, 62.6, 5.2, 4, 0.8), steel, { bw: 0.9 });
    },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') wire(g, -15, 111, 3.2); return; } if (v === 'side') { beam(g, -11, 37 + b, 5, 2.6); if (S.f % 3 === 0) g.star(86, 3.6, 2.4, '#bfe4ff'); speedLines(g, S, [[100, 24, 10, 0], [94, 40, 12, 0.5]], '#ffffff', 0.5); } else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 13, 59.6 + b, 5.4, '#fff2b0', 0.6); else for (const d of [-1, 1]) glowDot(g, 20 + d * 14.4, 59.6 + b, 4, '#ff5a50', 0.5); },
});

// ───────────── 満員電車（銀の 箱・緑と オレンジの 帯・窓に おしつけられた 人たち） ─────────────
const inox = fineMat({ r: ['#4a5468', '#717c94', '#a0acc0', '#cad4e2', '#eef3fa', '#ffffff'], th: [-0.34, 0, 0.3, 0.58, 0.86], ln: '#2c3448' }), greenB = cloth6('#22a05a'), orB = cloth6('#f0862a');
const ridC = rr(17, 15.4, 26, 17.4, 1);
const commuter = train({
  ride: ridC,
  side(cv, S, l) {
    cv.home(0, bump(S));
    if (l === 'back') { plate(cv, rr(14, 12, 32, 24, 1), inside, { n: [0, 0] }); const q = cv.cur; crowd(cv, q, [[19, 22, 1.5, 1], [41, 21, 1.6, 2]], S); for (const x of [22, 30, 38]) { rod(cv, [[x, 14], [x, 16.6]], 0.2, white); cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(x, 17.8, 1.1, 1.1, 0, 360, 10), 0.26, white); } return; }
    rails(cv, S, -14, 110, 50); cv.home(0, bump(S));
    const ho = plate(cv, rr(51.4, 15, 5, 26, 0.6), rubber, { bw: 0.6 }); for (const x of [52.8, 54, 55.2]) seam(cv, ho, [[x, 15], [x, 41]], 0.6);
    for (const [x0, x1] of [[56, 110], [-12, 52]]) {
      plate(cv, rr(x0 + 3, 41, x1 - x0 - 6, 4.4, 0.8), black, { bw: 0.8 }); for (const x of [x0 + 22, x0 + 30]) plate(cv, rr(x, 42, 6, 4.4, 0.6), iron, { bw: 0.7 });
      const id = plate(cv, rr(x0, 11, x1 - x0, 32, [x0 < 0 ? 3 : 1.4, 1.4, 0.8, 0.8]), inox, { n: [-0.05, -0.05], tex: shine(cv, 11, 43) });
      for (const y of [39.4, 40.6, 41.8]) seam(cv, id, [[x0, y], [x1, y]], 0.3); patch(cv, id, [[x0, 34], [x1, 34], [x1, 36], [x0, 36]], greenB); patch(cv, id, [[x0, 36], [x1, 36], [x1, 37.6], [x0, 37.6]], orB); patch(cv, id, [[x0, 12.6], [x1, 12.6], [x1, 13.8], [x0, 13.8]], greenB); plate(cv, rr(x0 + 14, 8, 15, 3, 0.7), steel, { bw: 0.7 }); plate(cv, rr(x0 + 38, 8, 12, 3, 0.7), steel, { bw: 0.7 });
    }
    // 正面（よこから 見た 顔）
    plate(cv, rr(-12, 14, 3.6, 19, [1.4, 0.4, 0.4, 0.8]), glassDk, { bw: 0.6 }); lamp(cv, -12.4, 37.8, 2.8, 2.4, lampOn); lamp(cv, -12.4, 40.6, 2.6, 1.4, lampRed); rod(cv, [[-15, 43.8], [-11, 43.8]], 0.9, steel);
    windowHole(cv, ridC, rubber, 0.5); rod(cv, [[30, 32.8], [30, 33.6]], 0.3, chrome);
    // 人で いっぱいの ドア と 窓
    const W = (q, x, k) => crowd(cv, q, [[x - 0.6, 24.4, 1.35, Math.round(x) + k], [x + 1.6, 28.4, 1.2, Math.round(x) + k + 2]], S);
    door(cv, -6.6, 15, 10.4, 27.6, inox, { who: W }); { const q = pane(cv, rr(6.4, 16, 8, 13.4, 0.8), { rim: rubber, rw: 0.4, shine: false }); crowd(cv, q, [[8.4, 22, 1.4, 3], [12.2, 23.6, 1.4, 5], [10, 27.4, 1.3, 0]], S); }
    { const q = pane(cv, rr(45.4, 16, 4.6, 13.4, 0.8), { rim: rubber, rw: 0.4, shine: false }); crowd(cv, q, [[47.6, 23, 1.4, 6]], S); }
    { const q = pane(cv, rr(58.4, 16, 8.4, 13.4, 0.8), { rim: rubber, rw: 0.4, shine: false }); crowd(cv, q, [[60.4, 22.6, 1.4, 1], [64.4, 22, 1.45, 4], [62.6, 27.4, 1.3, 2]], S); } door(cv, 69, 15, 10.4, 27.6, inox, { who: W });
    { const q = pane(cv, rr(81.6, 16, 11, 13.4, 0.8), { rim: rubber, rw: 0.4, shine: false }); crowd(cv, q, [[83.6, 22, 1.4, 7], [87.2, 23, 1.45, 3], [91, 22, 1.4, 5], [85.4, 27.6, 1.3, 1], [89.6, 27.4, 1.3, 8]], S); } door(cv, 95, 15, 10.4, 27.6, inox, { who: W });
    // ドアに はさまった かばん・ネクタイ
    plate(cv, rr(2.8, 33.6, 4.6, 4, 0.7), leather, { bw: 0.7 }); cv.part({ ol: 'line' }); cv.poly(shape([[74.4, 31], [76.4 + wave(S.t) * 0.8, 33.6], [75.4 + wave(S.t) * 1.2, 37], [73.8, 35]], 3), cloth6('#d83a48'), { n: 'sphere' });
    panto(cv, 76, 11, S); for (const x of [0, 40, 68, 98]) bogie(cv, x, 50, S);
  },
  end: {
    m: inox, shape: rr(1.4, 31.6, 37.2, 32, [3, 3, 1.4, 1.4]), win: (b) => (b ? null : rr(4.4, 36.4, 31.2, 16.4, 1.2)),
    roof(cv, S, cx) { crossRoof(cv, cx, steel, S, { acm: inox }); pantoF(cv, cx, 9.6, S); },
    paint(cv, S, id) { patch(cv, id, [[0, 54.4], [40, 54.4], [40, 56.2], [0, 56.2]], greenB, { n: 'row' }); patch(cv, id, [[0, 56.2], [40, 56.2], [40, 57.6], [0, 57.6]], orB, { n: 'row' }); },
    face(cv, S, id, cx, back) {
      if (back) { for (const x of [4.4, 27]) { const q = pane(cv, rr(x, 37, 8.6, 14.4, 0.9), { rim: rubber, rw: 0.5, shine: false }); crowd(cv, q, [[x + 2.4, 43, 1.45, 1 + x | 0], [x + 6.2, 44.6, 1.5, 3 + x | 0], [x + 4, 49.4, 1.4, 6 + x | 0]], S); } plate(cv, rr(14.4, 35.6, 11.2, 27.6, 0.8), inox, { bw: 0.8 }); const q = pane(cv, rr(16, 38, 8, 13, 0.8), { rim: rubber, rw: 0.5, shine: false }); crowd(cv, q, [[18, 43, 1.4, 2], [22, 44, 1.5, 4], [20, 49, 1.4, 5]], S); } else { plate(cv, rr(11, 32.6, 18, 3.2, 0.6), pitch, { bw: 0.4 }); text(cv, 13.4, 33.5, 'FULL', '#ff8a3a'); text(cv, 19, 33.5, '200', '#ffe27a'); }
      for (const d of [-1, 1]) { plate(cv, rr(cx + d * 14 - 2.6, 58.4, 5.2, 3.8, 0.8), black, { bw: 0.6 }); ball(cv, cx + d * 14, 60.3, 1.6, 1.4, back ? lampRed : lampOn, { ol: 'none' }); }
      if (!back) star(cv, cx, 60.2, 1.9, greenB); plate(cv, [[5, 63.4], [35, 63.4], [33, 67.6], [7, 67.6]], iron, { bw: 0.9 }); plate(cv, rr(cx - 2.6, 62.6, 5.2, 4, 0.8), steel, { bw: 0.9 });
    },
  },
  fx(g, v, S, l, b) { if (l === 'under') { if (v === 'side') wire(g, -15, 111, 2.8); return; } if (v === 'side') { beam(g, -12, 39 + b, 4, 2.4); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1, x = [-1, 74, 100][i]; puff(g, x + p * 4, 13 - p * 8, 0.7 + p, 0.6 * (1 - p)); } } else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 14, 60.3 + b, 5, '#fff2b0', 0.6); },
});

// ───────────── 蒸気機関車（丸い かま・えんとつ・赤い 大きな 動輪・石炭） ─────────────
const boil = fineMat({ r: ['#0a0c14', '#151926', '#262c3e', '#434c66', '#7886a6', '#eaf2ff'], th: [-0.24, 0.12, 0.46, 0.74, 0.9], ln: '#06070c' }), brass = fineMat({ r: ['#43230e', '#80490f', '#ba7f22', '#e6ae3c', '#f9d876', '#fffbe0'], th: [-0.36, -0.02, 0.34, 0.66, 0.9], ln: '#2c1608' }), redW = gloss('#c8262e');
const ridS = rr(48.6, 16.6, 22, 17, 1);
const driver = (cv, x, y, r, S, n = 10) => { wheel(cv, x, y, r, S, { k: 'wood', n, m: redW, sm: redW, gap: inside, hub: brass, tire: steel, rim: 0.9, sp: 1 }); const a = -S.t * TAU; cv.part({ ol: 'soft', cast: false }); cv.ell(x - Math.cos(a) * r * 0.5, y - Math.sin(a) * r * 0.5, r * 0.3, r * 0.24, redW); return [x + Math.cos(a) * r * 0.42, y + Math.sin(a) * r * 0.42]; };
const steam = train({
  dim: [124, 98], ride: ridS,
  side(cv, S, l) {
    const b = bump(S), G = 50; cv.home(0, b);
    if (l === 'back') { plate(cv, rr(45, 13, 28, 27, 1), inside, { n: [0, 0] }); const q = plate(cv, rr(45, 26, 5, 12, 1), boil, { bw: 1 }); void q; ball(cv, 48, 29, 1.4, 1.4, brass); ball(cv, 48.4, 34, 1.7, 1.7, gem6('#ff8a2a'), { bias: S.f % 2 ? 0.3 : 0 }); return; }
    rails(cv, S, -14, 106, G); cv.home(0, b);
    // 台わく
    plate(cv, rr(-4, 36.6, 82, 4.4, 0.8), redW, { bw: 0.8 });
    // 石炭車
    { const id = plate(cv, rr(80, 22, 25, 19, 1.4), boil, { n: [-0.05, -0.05], tex: shine(cv, 22, 41) }); for (const [x, y, r] of [[83, 22, 2.6], [87, 20, 3.2], [92, 18.6, 3.6], [97, 19.6, 3.2], [101.4, 21.6, 2.8], [89.4, 21.8, 2.4], [95, 22, 2.6]]) ball(cv, x, y, r, r * 0.86, rubber, { bias: 0.1 }); plate(cv, rr(79.4, 23, 26.2, 2, 0.6), brass, { bw: 0.6 }); stripe(cv, id, [[82, 28], [103, 28], [103, 38], [82, 38], [82, 28]], 0.26, brass); star(cv, 92.4, 33, 2.6, brass); rivets(cv, [[81.4, 27], [81.4, 39], [103.8, 27], [103.8, 39]], '#8a96b4'); rod(cv, [[76, 40], [81, 40]], 1, iron); }
    // かま（つつ）
    const id = cv.part({ ol: 'line' }); cv.poly(rr(-2, 15.6, 50, 21, 1.6), boil, { n: [0, 0], tex: bandY(cv, [[15.6, -0.1], [18, 0.2], [20.4, 0.26], [23, -0.1], [28, -0.36], [33, -0.62], [36.6, -0.5]]) });
    for (const x of [9, 20, 31, 42]) { patch(cv, id, [[x - 0.7, 15], [x + 0.7, 15], [x + 0.7, 37], [x - 0.7, 37]], brass, { n: [0, 0], tex: bandY(cv, [[15.6, 0], [19, 0.24], [23, -0.1], [30, -0.5], [37, -0.7]]) }); }
    rod(cv, [[4, 24], [44, 24]], 0.36, brass); for (const x of [14.6, 26, 37]) ball(cv, x, 24, 0.6, 0.6, brass, { ol: 'none' });
    // けむり室の とびら・大きな ライト
    plate(cv, rr(-7, 15, 6.4, 22, 2), boil, { n: [-0.4, -0.05], tex: bandY(cv, [[15, 0.1], [19, 0.2], [26, -0.1], [37, -0.6]]) }); rod(cv, [[-6.6, 21], [-6.6, 31]], 0.5, brass); headlamp(cv, -7.4, 13, 2.6, 2.6, { rim: brass }); ball(cv, -7.6, 26, 1.4, 1.4, brass);
    // えんとつ・砂だめ・すず・汽笛
    const w = wave(S.t * 2) * 0.12; plate(cv, [[2, 16], [2.8, 9], [1, 3.4 - w], [11, 3.4 - w], [9.2, 9], [10, 16]], boil, { n: 'row', cx: 0.95 }); plate(cv, rr(0, 1.8 - w, 12, 2.2, 0.9), brass, { bw: 0.7 }); plate(cv, rr(1.4, 14.4, 9.2, 1.8, 0.7), brass, { bw: 0.6 });
    cv.part({ ol: 'line' }); cv.poly(shape([[18, 16], [18.6, 11.4], [22.6, 8.6], [26.6, 11.4], [27.2, 16]], 4), brass, { n: 'sphere' }); ball(cv, 22.6, 8.4, 1, 0.8, brass); cv.part({ ol: 'line' }); cv.poly(shape([[33.6, 16], [34, 12.4], [37, 10.4], [40, 12.4], [40.4, 16]], 4), boil, { n: 'sphere' }); rod(cv, [[43.6, 15.6], [43.6, 10]], 0.6, brass); ball(cv, 43.6, 9.6, 0.9, 1, brass);
    // 運転室
    const c = plate(cv, rr(46, 13.6, 31.6, 26.4, 0.8), boil, { n: [-0.05, -0.05], tex: shine(cv, 13, 40) }); stripe(cv, c, [[47.4, 36.2], [76, 36.2]], 0.26, brass); plate(cv, shape([[42.4, 14.4], [46, 11.4], [62, 9.8], [78, 11.4], [81, 14.4]], 3), redW, { n: [-0.05, -0.1], tex: bandY(cv, [[10, 0.2], [12, -0.1], [14.4, -0.4]]) });
    windowHole(cv, ridS, brass, 0.55); plate(cv, rr(50.4, 35, 17, 3.4, 0.6), brass, { bw: 0.6 }); text(cv, 54.4, 35.9, 'D-1010', '#3a1c0a'); rivets(cv, [[73.6, 17], [73.6, 22], [73.6, 27], [73.6, 32]], '#8a96b4');
    // 車輪と 連結の ぼう
    cv.home(0, 0); const y = G - 2; wheel(cv, 2, y - 3.6, 3.6, S, { k: 'wood', n: 6, m: redW, sm: redW, gap: inside, hub: brass, tire: steel, rim: 0.86, sp: 2 });
    const p = [17, 33, 49].map((x) => driver(cv, x, y - 6.8, 6.8, S)); for (const x of [66, 86, 99]) wheel(cv, x, y - 3.6, 3.6, S, { k: 'wood', n: 6, m: redW, sm: redW, gap: inside, hub: brass, tire: steel, rim: 0.86, sp: 2 });
    const cyl = plate(cv, rr(-4, 38, 11, 6.4, 1.6), boil, { n: [0, 0], tex: bandY(cv, [[38, 0], [39.6, 0.24], [42, -0.3], [44.4, -0.6]]) }); stripe(cv, cyl, [[0, 37], [0, 45]], 0.5, brass); stripe(cv, cyl, [[4, 37], [4, 45]], 0.5, brass);
    rod(cv, [p[0], p[2]], 0.95, steel); rod(cv, [[6, 41.4], [p[1][0] - 16, 41.4], p[1]], 0.7, chrome); for (const q of p) ball(cv, q[0], q[1], 1.2, 1.2, brass);
    // カウキャッチャー
    const cc = plate(cv, [[-13.6, 48], [-5, 38.4], [-2, 38.4], [-2, 47.6]], redW, { bw: 0.8 }); for (const k of [0.25, 0.5, 0.75]) seam(cv, cc, [[mix(-5, -2, k), 38.6], [mix(-13.6, -2, k), 48]], 0.8, 0.2);
  },
  end: {
    m: boil, shape: [[1, 58], [1, 57], [39, 57], [39, 58], [38, 63], [2, 63]], win: (b) => (b ? null : [[6.6, 52], [6.6, 36.4], [8.2, 35], [31.8, 35], [33.4, 36.4], [33.4, 52]]),
    roof(cv, S, cx, back) {
      if (back) { // 石炭車の うしろ
        const c = plate(cv, shape([[2, 27], [5, 23.4], [20, 21.6], [35, 23.4], [38, 27]], 3), redW, { n: 'row' }); void c; plate(cv, rr(4, 26, 32, 12, 0.6), boil, { n: 'row', cx: 0.4 }); for (const x of [6.6, 22]) pane(cv, rr(x, 28, 11.4, 6, 0.6), { rim: brass, rw: 0.4 }); for (const [x, y, r] of [[8, 36, 3.4], [14, 33.6, 4], [21, 33, 4.4], [27.6, 34, 3.8], [33, 36.4, 3.2]]) ball(cv, x, y, r, r * 0.86, rubber, { bias: 0.1 }); const id = plate(cv, rr(2, 36, 36, 26, 1.6), boil, { n: 'row', cx: 0.6, tex: shine(cv, 36, 62) }); plate(cv, rr(1.4, 36.4, 37.2, 2.2, 0.6), brass, { bw: 0.6 }); stripe(cv, id, [[6, 42], [34, 42], [34, 56], [6, 56], [6, 42]], 0.3, brass); star(cv, 20, 48.6, 4.6, brass); for (let y = 42; y < 60; y += 3) rod(cv, [[31, y], [35.4, y]], 0.4, steel, { ol: 'soft' }); for (const x of [31, 35.4]) rod(cv, [[x, 40], [x, 60]], 0.44, steel); return; }
        // 運転室（人の 顔が 上から のぞく）→ その 前に 丸い かま
        const id = plate(cv, rr(3.4, 33, 33.2, 26, 1), boil, { n: 'row', cx: 0.5 }); void id; plate(cv, shape([[0.6, 34.6], [4, 30.6], [20, 28.4], [36, 30.6], [39.4, 34.6]], 3), redW, { n: 'row', cx: 0.6 });
    },
    paint() {},
    face(cv, S, id, cx, back) {
      const w = wave(S.t * 2) * 0.12;
      if (!back) {
        // えんとつ・ライトは 顔の よこ、かまの 正面
        cv.part({ ol: 'line' }); cv.ell(cx, 58.8, 12.6, 9, boil, { bulge: 0.8 }); const D = cv.cur; cv.part({ ol: 'soft', cast: false }); cv.stroke(arc(cx, 58.8, 11.2, 7.8, 0, 360, 34), 0.44, brass); ball(cv, cx, 58.8, 8.6, 5.8, boil, { ol: 'soft', bulge: 0.6 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ball(cv, cx + Math.cos(a) * 11.2, 58.8 + Math.sin(a) * 7.8, 0.5, 0.5, brass, { ol: 'none' }); } void D; for (const d of [-1, 1]) star(cv, cx + d * 7.6, 58.6, 1.8, brass); headlamp(cv, cx, 56.6, 3.1, 2.9, { rim: brass });
        for (const d of [-1, 1]) { plate(cv, [[cx + d * 12.6, 58], [cx + d * 14.6, 43], [cx + d * 19.4, 41], [cx + d * 19.4, 60]], boil, { bw: 0.9 }); rod(cv, [[cx + d * 14.6, 43.4], [cx + d * 19, 41.6]], 0.4, brass, { ol: 'soft' }); }
      }
      const bm = plate(cv, rr(1, 60.6, 38, 4.4, 0.9), redW, { bw: 1 }); void bm; for (const d of [-1, 1]) { ball(cv, cx + d * 13.4, 62.6, 2.4, 2.4, steel); ball(cv, cx + d * 13.4, 62.6, 1.4, 1.4, back ? lampRed : chrome, { ol: 'soft' }); } plate(cv, rr(cx - 5.4, 61.2, 10.8, 3, 0.5), brass, { bw: 0.5 }); text(cv, cx - 2.6, 62, '1010', '#3a1c0a');
      if (!back) { const c = plate(cv, [[6, 65], [34, 65], [37, 69.4], [3, 69.4]], redW, { bw: 0.8 }); for (let i = 1; i < 8; i++) seam(cv, c, [[6 + 3.5 * i, 65], [3 + 4.25 * i, 69.6]], 0.8, 0.2); } void w;
    },
  },
  fx(g, v, S, l, b) {
    if (l === 'under') { if (v !== 'side') { const y0 = v === 'front' ? 27 : 20; for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1; puff(g, 20 + Math.sin(i * 2.1 + p * 2) * (2 + p * 5), y0 - p * 26, 2.4 + p * 4.2, 0.9 * (1 - p) ** 0.7); } } return; }
    if (v === 'side') {
      for (let i = 0; i < 6; i++) { const p = (S.t + i / 6) % 1; puff(g, 6 + p * p * 38, 1 - Math.sqrt(p) * 14 + Math.sin(i * 2.2) * 1.4 + b, 2 + p * 4.6, 0.92 * (1 - p) ** 0.7); }
      for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, -3 - p * 5, 46 - p * 3, 0.8 + p * 1.8, 0.75 * (1 - p)); puff(g, 44 + p * 3, 8 - p * 6, 0.6 + p, 0.6 * (1 - p)); }
      beam(g, -9.6, 13 + b, 6, 3); g.ell(48.4, 34 + b, 3, 3, '#ff9a3a', 0.3 + (S.f % 2) * 0.2, true);
    } else if (v === 'front') { glowDot(g, 20, 56.6 + b, 7, '#fff2b0', 0.6); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const p = (S.t + i / 2) % 1; puff(g, 20 + d * (17 + p * 5), 66 - p * 4, 0.8 + p * 1.6, 0.7 * (1 - p)); } }
  },
});

// ───────────── 夢の 特急（弾丸の 鼻・金と 紺・ガラスの 屋根・応援の 旗） ─────────────
const ivoryG = fineMat({ r: ['#6a6284', '#a49ab8', '#d8d2e2', '#f6f2f6', '#ffffff', '#ffffff'], th: [-0.42, -0.1, 0.2, 0.5, 0.86], ln: '#3c3456' }), navyG = gloss('#23357f'), sky6 = gem6('#6ad4ff');
const ridD = shape([[14.6, 32], [16.6, 21.4], [21, 16.2], [27, 15.2], [38.6, 15.2], [38.6, 32]], 1);
const fans = (cv, q, list, S) => list.forEach(([x, y, k], i) => { const u = Math.abs(wave(S.t, i * 0.2)) * 1.2; sil(cv, q, x, y - u, 1.45, skins[k % 4], [navyG, redT, yelF][i % 3]); cv.part({ ol: 'soft', clip: [q, cv.cur], cast: false }); cv.poly(shape([[x - 3, y - 1 - u], [x - 1.8, y - 3 - u], [x + 1, y - 3.2 - u], [x + 2.4, y - 1 - u]], 3), i % 2 ? redT : navyG, { n: 'sphere' }); rod(cv, [[x + 2.4, y + 3 - u], [x + 3.6, y - 1 - u]], 0.5, skins[k % 4], { clip: [q, q + 1, cv.cur], ol: 'soft' }); });
const yelF = cloth6('#f4c030');
const dream = train({
  ride: ridD,
  side(cv, S, l) {
    cv.home(0, bump(S));
    if (l === 'back') { plate(cv, [[14, 34], [16, 21], [22, 14], [42, 14], [42, 34]], inside, { n: [0, 0] }); plate(cv, rr(34.6, 23, 4.8, 15, 1.8), redT, { bw: 1.3 }); return; }
    rails(cv, S, -14, 110, 50, { rail: gold }); cv.home(0, bump(S));
    const ho = plate(cv, rr(57, 15, 5, 26, 0.6), rubber, { bw: 0.6 }); for (const x of [58.4, 59.6, 60.8]) seam(cv, ho, [[x, 15], [x, 41]], 0.6);
    const nose = curve([[-14.4, 43], [-14.8, 40], [-11, 36.4], [-2, 30.4], [8, 22], [16, 14.4], [24, 11.6], [34, 11]], 5).concat([[56, 11], [57.6, 12.6], [57.6, 44], [-10, 44.6]]);
    for (const [P, k] of [[[[61.4, 44], [61.4, 12.6], [63, 11], [109, 11], [110, 13], [110, 44]], 1], [nose, 0]]) {
      const id = cv.part({ ol: 'line' }); cv.poly(P, ivoryG, { n: [-0.05, -0.05], tex: shine(cv, 11, 45, 0.9) });
      const B = [[-16, 41], [-8, 38.4], [6, 35.6], [24, 34], [111, 34]], q = curve(B, 5); patch(cv, id, [...q, [111, 48], [-16, 48]], navyG, { tex: shine(cv, 32, 47) }); stripe(cv, id, q, 0.7, gold); stripe(cv, id, q.map(([x, y]) => [x, y + 2.2]), 0.3, sky6); void k;
    }
    // 鼻の ライト・正面の 窓
    pane(cv, shape([[2.4, 29.6], [8, 23.6], [15.4, 17], [17.4, 17.4], [12.8, 26], [11.6, 31]], 3), { rim: navyG, rw: 0.6 }); plate(cv, shape([[-12.6, 39.8], [-8, 36.4], [-3, 34], [-5.6, 37.6]], 3), lampOn, { bw: 0.5 }); star(cv, 1.4, 38.8, 2.3, gold); plate(cv, shape([[-14.6, 43], [-4, 43.6], [6, 45], [4, 47.4], [-9, 47.4]], 3), gold, { bw: 0.8 });
    windowHole(cv, ridD, gold, 0.5);
    door(cv, 43, 15.6, 9, 28, ivoryG, { rim: navyG });
    // ガラスの 屋根の 車両: 応援の 人と 旗
    const w = cv.part({ ol: 'line', cast: false }); cv.poly(shape([[65, 32], [65, 16], [70, 7.4], [86, 5], [102, 7.4], [106.6, 16], [106.6, 32]], 4), glass, { n: [0, 0], tex: bandY(cv, [[5, 0.2], [14, -0.2], [24, -0.46], [32, -0.3]]) });
    fans(cv, w, [[71, 21.4, 0], [78.6, 21, 1], [86.4, 21.4, 2], [94, 21, 3], [101.4, 21.4, 1]], S); cv.part({ ol: 'line', cast: false }); cv.stroke(shape([[65, 32], [65, 16], [70, 7.4], [86, 5], [102, 7.4], [106.6, 16], [106.6, 32]], 4), 0.55, gold); for (const x of [75, 86, 97]) rod(cv, [[x, 5.8 + Math.abs(x - 86) * 0.1], [x, 32]], 0.36, gold, { ol: 'soft' });
    text(cv, 72, 38.4, 'DREAM', '#ffe27a', 2); star(cv, 97, 40.6, 2.4, gold); star(cv, 103, 40.6, 1.6, gold);
    for (const [x, m, k] of [[48, redT, 0], [54, yelF, 0.4]]) { rod(cv, [[x, 11], [x, 2]], 0.4, gold); flag(cv, x + 0.2, 2.2, 7, 4.6, m, S, { ph: k }); }
    for (const x of [4, 46, 72, 100]) bogie(cv, x, 50, S, gold);
  },
  end: {
    m: ivoryG, rail: gold, shape: shape([[1.8, 63], [1.2, 50], [3.6, 37.6], [10, 32], [20, 30.6], [30, 32], [36.4, 37.6], [38.8, 50], [38.2, 63]], 5), rim: navyG,
    win: (b) => (b ? null : shape([[6.4, 51.6], [6.6, 42], [9.4, 37], [20, 34.8], [30.6, 37], [33.4, 42], [33.6, 51.6], [20, 53.4]], 4)),
    roof(cv, S, cx) {
      const id = crossRoof(cv, cx, ivoryG, S, { ac: false }); void id; const w = plate(cv, shape([[9, 28], [10.4, 9], [20, 6.6], [29.6, 9], [31, 28], [20, 29.4]], 3), glass, { n: [0, 0], tex: bandY(cv, [[7, 0.2], [18, -0.3], [29, -0.4]]) }); fans(cv, w, [[14.6, 18, 0], [20.4, 16.6, 2], [26, 18, 1]], S); for (const x of [15, 25]) stripe(cv, w, [[x + (20 - x) * 0.12, 7], [x, 29]], 0.34, gold);
      for (const [d, m, k] of [[-1, redT, 0], [1, yelF, 0.4]]) { rod(cv, [[cx + d * 14.4, 30], [cx + d * 14.4, 16]], 0.44, gold); flag(cv, cx + d * 14.4, 16.2, 6.4, 4.8, m, S, { d, ph: k }); }
    },
    paint(cv, S, id, cx) { patch(cv, id, shape([[0, 53], [8, 55.4], [cx, 56.4], [32, 55.4], [40, 53], [40, 66], [0, 66]], 2), navyG, { n: 'row', tex: shine(cv, 52, 66, 0.6) }); stripe(cv, id, curve([[0, 53], [8, 55.2], [cx, 56.2], [32, 55.2], [40, 53]], 5), 0.6, gold); },
    face(cv, S, id, cx, back) {
      if (back) { const w = pane(cv, shape([[6.6, 51], [6.8, 42], [9.6, 37.4], [20, 35.4], [30.4, 37.4], [33.2, 42], [33.4, 51], [20, 52.6]], 4), { rim: navyG, rw: 0.7 }); fans(cv, w, [[13, 46, 1], [20, 45, 3], [27, 46, 0]], S); }
      for (const d of [-1, 1]) plate(cv, shape([[cx + d * 17, 57], [cx + d * 10, 58.6], [cx + d * 11.4, 61], [cx + d * 16.6, 60]], 3), back ? lampRed : lampOn, { bw: 0.6 });
      star(cv, cx, 60, 3.2, gold); plate(cv, shape([[4, 63], [20, 64], [36, 63], [34, 67.6], [6, 67.6]], 2), gold, { bw: 0.9 });
    },
  },
  fx(g, v, S, l, b) {
    if (l === 'under') { if (v === 'side') { const c = ['#ff7a8a', '#ffc05a', '#fff07a', '#8af0a0', '#7ad0ff', '#c09aff']; c.forEach((k, i) => g.line([[100, 41 + i * 0.9 + wave(S.t, i * 0.1) * 0.3], [112, 40 + i * 0.9 + wave(S.t, i * 0.1 + 0.3) * 0.5]], k, 0.8, 3)); } return; }
    if (v === 'side') { beam(g, -11, 38 + b, 5, 2.6); gpoly(g, [[74, 8 + b], [78, 7 + b], [70, 31 + b], [66, 31 + b]], '#ffffff', 0.3); for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.37) % 1, x = 62 + ((i * 17) % 44) + p * 5, y = -6 + p * 14; g.ell(x, y, 0.7, 0.45, ['#ff6a7a', '#ffe06a', '#7ad8ff', '#a8f08a'][i % 4], 0.95 * Math.sin(p * Math.PI)); } sparkles(g, S, [[-4, 28, 2], [30, 10, 1.8, 0.4], [58, 36, 2, 0.7]], ['#fffbe0', '#ffffff']); } else { if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 14, 59 + b, 5.6, '#fff2b0', 0.6); for (let i = 0; i < 7; i++) { const p = (S.t + i * 0.37) % 1; g.ell(2 + ((i * 11) % 36), -2 + p * 26, 0.7, 0.45, ['#ff6a7a', '#ffe06a', '#7ad8ff', '#a8f08a'][i % 4], 0.95 * Math.sin(p * Math.PI)); } }
  },
});


// ───────────── トロッコ（手こぎの レバー・木の 台） ─────────────
const planks = (cv, id, x0, x1, y0, y1, n) => { for (let i = 1; i < n; i++) seam(cv, id, [[mix(x0, x1, i / n), y0], [mix(x0, x1, i / n), y1]], 0.6); };
const trolley = {
  dim: [84, 94], hopY: bump, crop: () => 42,
  paint(cv, v, l, S) {
    const b = bump(S), q = wave(S.t, 0) * 0.3, G = 50;
    if (v === 'side') {
      const P = [19, 34]; // レバーの じく
      if (l === 'back') { cv.home(0, b); return; }
      rails(cv, S, -6, 52, G); cv.home(0, b);
      for (const x of [8, 38]) { cv.home(0, 0); wheel(cv, x, G - 2 - 4.4, 4.4, S, { k: 'alloy', n: 6, m: iron, tire: steel, rim: 0.84, hub: orangeW }); cv.home(0, b); }
      const id = plate(cv, rr(-1, 38.6, 48, 4.4, 0.6), wood, { bw: 0.9 }); planks(cv, id, -1, 47, 39, 43, 8); plate(cv, rr(-2, 40.4, 2.4, 4, 0.7), iron, { bw: 0.6 }); plate(cv, rr(46, 40.4, 2.4, 4, 0.7), iron, { bw: 0.6 }); for (const x of [8, 38]) plate(cv, [[x - 4, 42.6], [x + 4, 42.6], [x + 2, 45.4], [x - 2, 45.4]], iron, { bw: 0.7 });
      // やぐらと シーソーの レバー
      for (const d of [-1, 1]) rod(cv, [[P[0] + d * 4.6, 38.6], [P[0] + d * 0.6, P[1] - 5]], 0.8, orangeW); rod(cv, [[P[0] - 2.8, 35], [P[0] + 2.8, 35]], 0.5, orangeW);
      const a = q * 1.1, L = 14, c = Math.cos(a), s = Math.sin(a), py = P[1] - 5.4; rod(cv, [[P[0] - c * L, py - s * L], [P[0] + c * 8, py + s * 8]], 0.85, steel); for (const [k, m] of [[-L, 1], [8, 1]]) { void m; rod(cv, [[P[0] + c * k - 0.2, py + s * k - 2.4], [P[0] + c * k, py + s * k + 1.8]], 0.9, board3); } ball(cv, P[0], py, 1.5, 1.5, iron); rod(cv, [[P[0] + c * 3, py + s * 3], [13 - Math.cos(S.t * TAU) * 1.6, 44 + Math.sin(S.t * TAU) * 1.4]], 0.44, iron);
      // ランタンと 道具
      rod(cv, [[0.6, 38.6], [0.6, 30.4], [-2, 30]], 0.4, iron); plate(cv, rr(-4, 30.6, 3.8, 4.6, 0.9), lampOn, { bw: 0.7 }); plate(cv, rr(-4.4, 29.8, 4.6, 1.2, 0.5), iron, { bw: 0.4 }); plate(cv, rr(-4.4, 34.6, 4.6, 1.2, 0.5), iron, { bw: 0.4 }); rod(cv, [[44, 39], [44, 27]], 0.4, iron); flag(cv, 44, 27.2, 7, 4.6, redT, S); star(cv, 27, 40.8, 1.6, gold);
      return;
    }
    const cx = 20;
    if (l === 'back') { cv.home(0, b); if (v === 'front') { return; } const a = q * 5; rod(cv, [[cx, 34], [cx, 26]], 0.9, orangeW); void a; return; }
    railsF(cv, S, cx, 45, G, { up: v === 'back' }); for (const d of [-1, 1]) plate(cv, rr(cx + d * 13 - 1.7, 41, 3.4, 8, 1), steel, { n: 'row' }); cv.home(0, b);
    const id = plate(cv, rr(1, 38.6, 38, 5.6, 0.7), wood, { bw: 1 }); planks(cv, id, 1, 39, 39, 45, 7); for (const x of [3, 35]) rivets(cv, [[x, 40], [x + 1.6, 42]]); plate(cv, rr(cx - 4, 39.8, 8, 3.4, 0.7), iron, { bw: 0.6 }); star(cv, cx, 41.4, 1.5, gold);
    if (v === 'front') { for (const d of [-1, 1]) rod(cv, [[cx + d * 5.4, 38.8], [cx + d * 1.4, 30]], 0.8, orangeW); const y = 27.6 + q * 6; rod(cv, [[cx, 31], [cx, y]], 0.8, steel); rod(cv, [[cx - 8.6, y], [cx + 8.6, y]], 0.62, steel); for (const d of [-1, 1]) rod(cv, [[cx + d * 5.4, y], [cx + d * 9, y]], 0.95, board3); ball(cv, cx, 31, 1.4, 1.4, iron); }
    for (const d of [-1, 1]) { const x = cx + d * 16.6; rod(cv, [[x, 38.6], [x, 31]], 0.4, iron); if (d < 0 || v === 'front') { plate(cv, rr(x - 1.9, 31, 3.8, 4.6, 0.9), v === 'front' ? lampOn : lampRed, { bw: 0.7 }); plate(cv, rr(x - 2.3, 30.2, 4.6, 1.2, 0.5), iron, { bw: 0.4 }); plate(cv, rr(x - 2.3, 35, 4.6, 1.2, 0.5), iron, { bw: 0.4 }); } else flag(cv, x, 26, 6, 4.4, redT, S, {}); }
  },
  fx(g, v, S, l) { if (l === 'under') return; if (v === 'side') { glowDot(g, -2, 33, 6, '#ffe08a', 0.55); for (let i = 0; i < 3; i++) { const p = (S.t * 2 + i / 3) % 1; if (p < 0.6) g.star(40 + p * 7, 47.6 - Math.sin(p * 4) * 2.6, 0.8, '#ffd06a', 0.9 - p); } } else if (v === 'front') for (const d of [-1, 1]) glowDot(g, 20 + d * 16.6, 33.4, 5.4, '#ffe08a', 0.55); },
};
const orangeW = gloss('#e8622a'), board3 = cloth6('#2a2834');

// ───────────── 金の トロッコ（宝石と 金貨の 山・星の 光） ─────────────
const gG = fineMat({ r: ['#5a2f0c', '#99610f', '#d2952a', '#f6c84a', '#ffeb9c', '#ffffff'], th: [-0.3, 0.02, 0.38, 0.7, 0.88], ln: '#3a1c0a' }), jewels = ['#ff4a68', '#4ac8ff', '#5ae08a', '#c07aff', '#ffb03a'].map((c) => gem6(c));
const jewel = (cv, x, y, s, k) => { cv.part({ ol: 'line', cast: false }); cv.poly([[x - s, y - s * 0.2], [x - s * 0.55, y - s], [x + s * 0.55, y - s], [x + s, y - s * 0.2], [x, y + s]], jewels[k % 5], { n: 'bevel', bw: s * 0.7 }); };
const coins = (cv, list) => list.forEach(([x, y, r = 1.7]) => { ball(cv, x, y, r, r * 0.72, gG); cv.crease(arc(x, y, r * 0.62, r * 0.42, 0, 360, 10), 0.12, -0.4, { parts: [cv.cur] }); });
const gBump = (S) => bump(S) - 0.25;
const gold_trolley = {
  dim: [84, 94], hopY: gBump, crop: () => 32,
  paint(cv, v, l, S) {
    const b = gBump(S), G = 50, side = v === 'side', cx = side ? 22 : 20, W = side ? 20 : 17.6;
    if (l === 'back') { cv.home(0, b); plate(cv, shape([[cx - W + 1, 29], [cx, 27.6], [cx + W - 1, 29], [cx + W - 2, 38], [cx - W + 2, 38]], 2), inside); coins(cv, side ? [[5, 29, 2], [9, 27.6, 2], [36, 28, 2.2], [40, 29.4, 1.8], [33.6, 26.4, 2]] : [[5, 29, 2], [35, 29, 2], [32, 27, 2], [8, 27, 2]]); jewel(cv, cx + W - 6, 25.4, 2.2, 1); jewel(cv, cx - W + 7, 25.6, 2, 0); rod(cv, [[cx + W - 3, 29], [cx + W - 1.4, 17]], 0.8, gG); star(cv, cx + W - 1.2, 15.4, 3, gG); return; }
    if (side) rails(cv, S, -6, 50, G, { rail: gG }); else railsF(cv, S, cx, 45, G, { rail: gG, up: v === 'back' });
    if (side) for (const x of [9, 35]) wheel(cv, x, G - 2 - 4.6, 4.6, S, { k: 'star', m: gG, sm: gG, gap: rubber, tire: gG, rim: 0.84, hub: jewels[0] }); else for (const d of [-1, 1]) plate(cv, rr(cx + d * 12 - 1.8, 41, 3.6, 8, 1), gG, { n: 'row' });
    cv.home(0, b);
    const P = side ? [[0.6, 30.4], [43.4, 30.4], [38.6, 43.6], [5.4, 43.6]] : [[1.4, 30.4], [38.6, 30.4], [34.6, 44], [5.4, 44]], id = plate(cv, P, gG, { n: side ? [-0.05, -0.05] : 'row', cx: 0.6, tex: shine(cv, 30, 44) });
    for (const u of [0.2, 0.8]) stripe(cv, id, [[mix(P[0][0], P[1][0], u), 30], [mix(P[3][0], P[2][0], u), 44]], 0.9, gG, { bias: -0.2, ol: 'soft' }); const e = plate(cv, rr(P[0][0] - 1.4, 28.6, P[1][0] - P[0][0] + 2.8, 3, 1.2), gG, { bw: 1.1 }); void e; plate(cv, rr(P[3][0] - 1, 42.6, P[2][0] - P[3][0] + 2, 2, 0.8), gG, { bw: 0.8 });
    rivets(cv, [0.1, 0.3, 0.5, 0.7, 0.9].map((u) => [mix(P[0][0], P[1][0], u), 30]), '#fff6d0');
    ball(cv, cx, 37.2, 4.6, 4.6, gG); ball(cv, cx, 37.2, 3.5, 3.5, cloth6('#28489c'), { ol: 'soft' }); star(cv, cx, 37.2, 3, gG); for (const d of [-1, 1]) jewel(cv, cx + d * 9.6, 37.4, 1.8, d > 0 ? 2 : 3);
    coins(cv, side ? [[4.6, 28.4], [8, 27.8], [38, 28.2], [41.4, 28.6]] : [[4, 28.4], [7, 27.8], [33, 27.8], [36, 28.4]]); jewel(cv, side ? 11.6 : 9.6, 27.4, 1.6, 4); jewel(cv, side ? 34.6 : 31, 27.4, 1.6, 2);
    if (side) for (let i = 0; i < 2; i++) { const p = (S.t + i / 2) % 1; coins(cv, [[43 + p * 5, 28 - Math.sin(p * Math.PI) * 5 + p * 6, 1.3]]); }
  },
  fx(g, v, S, l) { if (l === 'under') { g.ell(21, 32, 26, 18, '#ffe27a', 0.26, true); return; } sparkles(g, S, v === 'side' ? [[3, 26, 2.2], [22, 32, 2, 0.3], [42, 33, 2, 0.6], [39, 14, 2.4, 0.15], [12, 41, 1.6, 0.8]] : [[3, 27, 2.2], [36, 31, 2, 0.4], [33, 14, 2.4, 0.15], [20, 33, 1.8, 0.7]], ['#ffffff', '#fff2b0']); },
};

export const TRAINS = { red_train, commuter_train: commuter, steam_train: steam, dream_express: dream, trolley, gold_trolley };
void [at, snow, cream, red, box, spin, gpoly, bandX];
