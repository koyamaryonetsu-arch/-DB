// 荷車・屋台・人力車・陸の船の こまかい 絵。よこ … 左むき
import { shape, curve, eye } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, black, white, cream, chrome, gold, steel, iron, wood, board, inside, lampOn, lampRed, leather, bronze, cloth6, gem6, fineMat, mix, TAU, crest, wave,
  bandY, rr, plate, rod, ball, stripe, patch, seam, star, wheel, wheelF, text, rivets, arc, flag,
  gpoly, puff, exhaust, glowDot, sparkles, jig, spin,
} from './vehicle-fine-machine.js';

const G = 50;
const shine = (cv, y0, y1, k = 1) => bandY(cv, [[y0, 0.2 * k], [mix(y0, y1, 0.14), 0], [mix(y0, y1, 0.55), -0.16], [y1, -0.5 * k]]);
const dust = (g, S, x, y, n = 3) => { for (let i = 0; i < n; i++) { const p = (S.t + i / n) % 1; puff(g, x + p * 8, y - p * 2, 0.5 + p * 1.3, 0.55 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } };
const planks = (cv, id, x0, x1, ys) => { for (const y of ys) seam(cv, id, [[x0, y], [x1, y]], 0.55); };
const redL = fineMat({ r: ['#4a0a14', '#7a1620', '#ac2430', '#d23c40', '#f0746a', '#ffd8c8'], th: [-0.3, 0.02, 0.38, 0.7, 0.9], ln: '#2a060c' }), blackL = fineMat({ r: ['#0c0a14', '#181420', '#282234', '#40384e', '#6c6480', '#d0c8e0'], th: [-0.28, 0.04, 0.42, 0.72, 0.9], ln: '#070510' });
// ちょうちん
export const lantern = (cv, x, y, s, S, o = {}) => { const w = wave(S.t, o.k || 0) * 0.35; rod(cv, [[x, y - 3 * s], [x + w * 0.5, y - 1.6 * s]], 0.22, black, { ol: 'none' }); const X = x + w; ball(cv, X, y + 0.6 * s, 2 * s, 2.5 * s, o.m || lanR); const id = cv.cur; for (const k of [-0.9, 0, 0.9, 1.8]) cv.crease([[X - 2 * s, y + k * s], [X, y + (k + 0.3) * s], [X + 2 * s, y + k * s]], 0.12, -0.3, { parts: [id] }); plate(cv, rr(X - 1.1 * s, y - 2.2 * s, 2.2 * s, 0.8 * s, 0.3), black, { bw: 0.3 }); plate(cv, rr(X - 1.1 * s, y + 2.7 * s, 2.2 * s, 0.8 * s, 0.3), black, { bw: 0.3 }); if (o.mark !== false) star(cv, X, y + 0.6 * s, 1 * s, o.mk || snow, { ol: 'none' }); };
const lanR = fineMat({ r: ['#a01818', '#d8342a', '#ff5a3a', '#ff8a58', '#ffc890', '#fff0d0'], th: [-0.6, -0.25, 0.2, 0.6, 0.88], ln: '#5a0a10' });

// ───────────── 湯煙の 人力車（朱ぬり・金の かざり・ほろ・ちょうちん） ─────────────
// 人は 自分の 足で ひいて 走る
const rickshaw = {
  dim: [98, 94], crop: () => 42, run: true, hopY: () => 0,
  paint(cv, v, l, S) {
    const b = jig(S) * 0.6;
    if (v === 'side') {
      if (l === 'back') { cv.home(0, b); rod(cv, curve([[2, 33.4], [14, 34.4], [30, 36.6]], 4), 0.7, blackL); return; }
      cv.home(0, b); rod(cv, [[36, 35], [40, 43]], 0.8, blackL); 
      // ほろ
      let id = cv.part({ ol: 'line' }); cv.poly(shape([[53, 33], [56.6, 24], [56, 12], [50, 5.4], [41, 4.4], [32.6, 9.4], [36, 12.4], [40, 20], [42.6, 31]], 4), blackL, { n: 'sphere' }); for (const P of [[[54.4, 31], [50, 18], [47.4, 5]], [[53.6, 32], [44.6, 20], [39.6, 5]]]) { seam(cv, id, curve(P, 4), 0.7, 0.2); } cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[32.6, 9.4], [36, 12.4], [40, 20], [42.6, 31]], 5), 0.5, gold);
      // 座席・車体
      plate(cv, shape([[43, 31.4], [44, 22], [49.6, 20.4], [53, 24], [52.4, 33]], 3), cloth6('#7a2a8a'), { n: 'sphere' }); id = cv.part({ ol: 'line' }); cv.poly(shape([[31, 31.6], [34, 34.4], [40, 30.6], [52, 30], [55, 25.4], [57.6, 26.4], [56.6, 34], [52, 39.6], [39, 40.6], [33, 38]], 4), redL, { n: [-0.05, -0.05], tex: shine(cv, 27, 41) }); stripe(cv, id, curve([[32, 35], [38, 36.6], [52, 35.6], [57, 30]], 4), 0.4, gold); sakuraM(cv, id, 45, 38, 1.5); star(cv, 53, 34.6, 1.4, gold, { ol: 'none' });
      plate(cv, rr(37.4, 29.4, 12, 2.2, 0.9), cloth6('#d8468a'), { bw: 0.8 }); 
      cv.home(0, 0); wheel(cv, 45.4, G - 10, 10, S, { k: 'wood', n: 12, m: redL, sm: redL, gap: inside, hub: gold, tire: blackL, rim: 0.88, sp: 3 }); cv.home(0, b);
      rod(cv, curve([[-2, 32.4], [8, 34], [22, 36.8], [40, 38]], 5), 0.95, redL); rod(cv, [[-3.4, 32.2], [1.4, 32.8]], 1.05, gold); lantern(cv, 30.6, 24, 1.25, S); rod(cv, [[30.6, 20], [34, 19]], 0.4, blackL); lantern(cv, 59, 21, 1.1, S, { k: 0.3 }); return;
    }
    const cx = 20, back = v === 'back';
    const cart = () => {
      cv.home(0, 0); for (const d of [-1, 1]) { const id = wheelF(cv, cx + d * 17.4, G, 3, 20, S, { m: redL, up: back, groove: false, pitch: 2.6 }); void id; ball(cv, cx + d * 17.4, G - 10, 1.8, 1.8, gold); } cv.home(0, b);
      const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 15, 32], [cx - 15.6, 18], [cx - 11, 7.4], [cx, 3.4], [cx + 11, 7.4], [cx + 15.6, 18], [cx + 15, 32]], 4), blackL, { n: 'sphere' }); if (back) for (const k of [-0.5, 0, 0.5]) seam(cv, id, curve([[cx + k * 14, 4], [cx + k * 22, 18], [cx + k * 22, 32]], 4), 0.6, 0.2); else { plate(cv, shape([[cx - 12, 32], [cx - 12.4, 19], [cx - 8.6, 10.6], [cx, 7.4], [cx + 8.6, 10.6], [cx + 12.4, 19], [cx + 12, 32]], 4), inside, { n: 'sphere' }); plate(cv, shape([[cx - 11, 32], [cx - 10, 21], [cx, 19], [cx + 10, 21], [cx + 11, 32]], 3), cloth6('#7a2a8a'), { n: 'sphere' }); }
      cv.part({ ol: 'soft', cast: false }); cv.stroke(shape([[cx - 15, 32], [cx - 15.6, 18], [cx - 11, 7.4], [cx, 3.4], [cx + 11, 7.4], [cx + 15.6, 18], [cx + 15, 32]], 4).slice(0, 25), 0.5, gold);
      const q = plate(cv, shape([[cx - 15.6, 30.4], [cx, 32], [cx + 15.6, 30.4], [cx + 14, 41], [cx, 42.6], [cx - 14, 41]], 4), redL, { n: 'row', cx: 0.6, tex: shine(cv, 30, 42) }); stripe(cv, q, curve([[cx - 16, 33.4], [cx, 35], [cx + 16, 33.4]], 5), 0.44, gold); if (back) { sakuraM(cv, q, cx, 38.4, 2.4); for (const d of [-1, 1]) { sakuraM(cv, q, cx + d * 8, 38, 1.4); } } for (const d of [-1, 1]) lantern(cv, cx + d * 17.6, 23.4, 1.2, S, { k: d * 0.2 });
    };
    if (!back && l === 'back') { cart(); return; }
    if (!back) { for (const d of [-1, 1]) rod(cv, curve([[cx + d * 13, 38], [cx + d * 12.4, 34], [cx + d * 10.4, 31.6]], 4), 1, redL); return; }
    if (back && l === 'front') cart();
  },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') { dust(g, S, 50, 49, 4); for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 48 + Math.sin(i * 2) * 5 + p * 7, 4 - p * 13, 1.6 + p * 3, 0.7 * (1 - p)); } } else for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 8 + i * 8, 4 - p * 13, 1.6 + p * 3, 0.7 * (1 - p)); } return; } for (const [x, y] of v === 'side' ? [[30.6, 24], [59, 21]] : v === 'back' ? [[2.4, 24], [37.6, 24]] : []) glowDot(g, x, y, 6, '#ffb060', 0.5); },
};
// 桜の しるし
const petalM = fineMat({ r: ['#d86a90', '#f29ab4', '#ffc4d4', '#ffe0e8', '#ffffff', '#ffffff'], th: [-0.5, -0.2, 0.1, 0.5, 0.8], ln: '#8a3050' });
export const sakuraM = (cv, id, x, y, r, m = petalM) => { for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x + Math.cos(a) * r * 0.56, y + Math.sin(a) * r * 0.56, r * 0.5, r * 0.36, m, { rot: a }); } cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, r * 0.2, r * 0.2, gold); };

// ───────────── 屋台（紺の のれん・瓦の 屋根・おでんの 湯気） ─────────────
const noren = cloth6('#28407e'), tile = fineMat({ r: ['#1c222e', '#303a4a', '#4a586c', '#6a7c92', '#98acc0', '#dce8f2'], ln: '#12161e' });
const norenAt = (cv, x0, x1, y, h, n, S, words) => { const w = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + w * i, q = wave(S.t, i * 0.17) * 0.5; const id = cv.part({ ol: 'line', cast: true }); cv.poly([[a + 0.15, y], [a + w - 0.15, y], [a + w - 0.2 + q, y + h], [a + 0.2 + q, y + h]], noren, { n: 'row', cx: 0.6 }); if (words?.[i]) text(cv, a + w / 2 - 0.9 + q * 0.5, y + h * 0.3, words[i], '#ffffff', 2); else sakuraM(cv, id, a + w / 2 + q * 0.5, y + h * 0.5, 1.3, snow); } };
const tileRoof = (cv, x0, x1, y0, y1, ov) => { const id = cv.part({ ol: 'line' }); cv.poly(shape([[x0, y0], [x1, y0], [x1 + ov, y1 - 0.8], [x1 + ov + 0.6, y1 + 0.6], [x0 - ov - 0.6, y1 + 0.6], [x0 - ov, y1 - 0.8]], 1), tile, { n: [-0.05, -0.1], tex: bandY(cv, [[y0, 0.2], [y1, -0.3]]) }); const n = Math.round((x1 - x0) / 3); for (let i = 1; i < n; i++) { const u = i / n; seam(cv, id, [[mix(x0, x1, u), y0], [mix(x0 - ov, x1 + ov, u), y1 + 1]], 0.7, 0.2); } for (let i = 0; i <= n; i++) ball(cv, mix(x0 - ov, x1 + ov, i / n), y1 + 0.5, 1, 1, tile, { ol: 'soft' }); rod(cv, [[x0 - 0.6, y0], [x1 + 0.6, y0]], 1, tile); for (const x of [x0 - 1, x1 + 1]) ball(cv, x, y0, 1.4, 1.4, gold); };
const oden = (cv, x, y) => { plate(cv, rr(x - 6, y, 12, 4.4, 0.8), steel, { bw: 0.9 }); const id = ball(cv, x, y, 5.4, 1.2, cloth6('#c8842e'), { ol: 'soft' }); void id; for (const [d, c] of [[-3.4, '#f2ead8'], [-0.6, '#c87a3a'], [2.6, '#f0e0b0']]) { rod(cv, [[x + d, y], [x + d + 0.6, y - 3.4]], 0.24, wood, { ol: 'none' }); ball(cv, x + d, y - 0.4, 1.2, 0.9, cloth6(c)); } };
const food_cart = {
  dim: [92, 94], hopY: jig, crop: () => 27,
  paint(cv, v, l, S) {
    const b = jig(S), side = v === 'side', cx = side ? 28 : 20, W = side ? 25 : 18; cv.home(0, b);
    if (l === 'back') { for (const x of [cx - W + 1, cx + W - 1]) rod(cv, [[x, 34], [x, 4]], 0.8, wood); plate(cv, rr(cx - W + 1, 5, W * 2 - 2, 5, 0.4), board, { bw: 0.6 }); if (v !== 'back') { plate(cv, rr(cx - W + 2, 26, W * 2 - 4, 8, 0.4), inside, { n: [0, 0] }); } return; }
    cv.home(0, 0); if (side) { wheel(cv, 34, G - 7.4, 7.4, S, { k: 'wood', n: 8, m: wood, sm: wood, gap: inside, hub: iron, tire: board, rim: 0.86 }); } else for (const d of [-1, 1]) wheelF(cv, cx + d * 16, G, 3, 14, S, { m: board, up: v === 'back', groove: false }); cv.home(0, b);
    if (side) { rod(cv, curve([[4, 38], [-5, 37], [-9, 34]], 4), 0.9, wood); rod(cv, [[8, 44], [7, 49.6]], 0.9, wood); }
    const id = plate(cv, rr(cx - W, 33.4, W * 2, 11, 0.8), wood, { n: [-0.05, -0.05], tex: shine(cv, 33, 45) }); planks(cv, id, cx - W, cx + W, [37.4, 41]); plate(cv, rr(cx - W - 1.4, 32, W * 2 + 2.8, 2.6, 0.8), wood, { bw: 0.8 }); if (side) { cv.home(0, 0); wheel(cv, 34, G - 7.4, 7.4, S, { k: 'wood', n: 8, m: wood, sm: wood, gap: inside, hub: iron, tire: board, rim: 0.86 }); cv.home(0, b); }
    if (v !== 'back') { oden(cv, side ? 10 : 8.2, side ? 29.6 : 30.4); for (const [x, c] of side ? [[44, '#4a8a5a'], [47.4, '#c84a3a']] : [[30.6, '#4a8a5a'], [33.8, '#c84a3a']]) { plate(cv, rr(x, 27, 2.4, 5, 0.8), cloth6(c), { bw: 0.6 }); plate(cv, rr(x + 0.6, 25.4, 1.2, 1.8, 0.4), white, { bw: 0.3 }); } } plate(cv, rr(side ? 11 : cx - 6, 37, 12, 5, 0.6), cream, { bw: 0.6 }); text(cv, side ? 12.8 : cx - 4.2, 38.4, 'ODEN', '#b03a2a', side ? 1 : 1); star(cv, side ? 20.6 : cx + 3.6, 39.6, 1.2, gold, { ol: 'none' });
    norenAt(cv, cx - W + 2, cx + W - 2, 7.6, 5, side ? 6 : 4, S, null); tileRoof(cv, cx - W + 2, cx + W - 2, -1, 6.4, 4); for (const d of side ? [-1, 1] : [-1, 1]) lantern(cv, cx + d * (W + 1.4), 13, 1.45, S, { k: d * 0.2 });
  },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 42, 49); return; } const s = v === 'side'; if (v !== 'back') for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, (s ? 9 : 7.4) + Math.sin(i * 2 + p * 3) * 1.6, 28 - p * 14, 0.8 + p * 1.8, 0.6 * (1 - p)); } const cx = s ? 28 : 20, W = s ? 25 : 18; for (const d of [-1, 1]) glowDot(g, cx + d * (W + 1.4), 14, 7, '#ffb060', 0.45); },
};

// ───────────── 錬成の 石車（石の 顔・光る 紋・うかぶ かけら） ─────────────
const stoneM = fineMat({ r: ['#2c3038', '#474d58', '#6a717e', '#929aa6', '#bcc4cc', '#eef2f4'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#1c2028' }), stone2 = fineMat({ r: ['#24262e', '#3a3e48', '#565c68', '#7a828e', '#a4acb6', '#dce2e6'], ln: '#15171d' }), runeM = fineMat({ r: ['#1a5ac0', '#2a8af0', '#5ac4ff', '#a0ecff', '#e8fcff', '#ffffff'], th: [-0.5, 0, 0.6, 0.9, 1.05], ln: '#103a7a' });
const rune = (cv, id, x, y, r, S, k = 1) => { const a0 = S.t * TAU / 6 * k; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(arc(x, y, r, r, 0, 360, 24), r * 0.09, runeM, { n: [-0.1, -0.3] }); for (const d of [0, Math.PI / 3]) { const P = []; for (let i = 0; i <= 3; i++) { const a = a0 + d * 1 + (i * TAU) / 3; P.push([x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92]); } cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P, r * 0.065, runeM, { n: [-0.1, -0.3] }); } cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, r * 0.2, r * 0.2, runeM, { bias: 0.2 }); };
export const stoneWheel = (cv, x, y, r, S) => { const P = []; for (let i = 0; i < 16; i++) { const a = -S.t * TAU / 8 + (i * TAU) / 16, q = i % 2 ? r * 0.93 : r; P.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } const id = cv.part({ ol: 'line' }); cv.poly(P, stoneM, { n: 'bevel', bw: r * 0.2 }); ball(cv, x, y, r * 0.68, r * 0.68, stone2, { ol: 'soft', bulge: -0.5 }); rune(cv, cv.cur, x, y, r * 0.56, S, -2); void id; };
const cracks = (cv, id, list) => { for (const P of list) seam(cv, id, P, 0.7, 0.16); };
const rock_cart = {
  dim: [92, 94], hopY: jig, crop: () => 34,
  paint(cv, v, l, S) {
    const b = jig(S);
    if (v === 'side') {
      cv.home(0, b); if (l === 'back') { plate(cv, [[40, 41], [39, 26], [42, 18], [46, 21], [49, 17], [52, 26], [51, 40]], stone2, { bw: 2 }); return; }
      const id = plate(cv, [[-2, 43], [-3, 35], [1, 30.6], [6, 32], [10, 28.4], [15, 31.6], [19, 34.6], [26, 37], [38, 36.4], [42, 32], [52, 31], [55, 37], [54, 44], [48, 46.6], [6, 47]], stoneM, { bw: 2.4, bs: 0.9 }); cracks(cv, id, [[[4, 32], [6, 37], [3, 41]], [[44, 32], [46, 38], [43, 42]], [[24, 37], [26, 42]]]); rune(cv, id, 29, 41.6, 3.6, S, 1);
      // 石の りゅうの 顔
      plate(cv, [[-7, 40], [-6, 34], [-1, 30], [5, 31], [6, 38], [2, 42], [-4, 43]], stoneM, { bw: 1.8 }); plate(cv, [[2, 31.4], [4.6, 24.6], [6.4, 31.4]], stoneM, { bw: 1 }); plate(cv, [[-3, 31.4], [-2, 26.4], [0.6, 30.6]], stoneM, { bw: 0.9 }); eye(cv, -0.8, 34.6, 2.6, 2.4, { iris: ['#1a6ad0', '#3aa0ff', '#c4f4ff'], white: null, pc: '#ffffff', pr: 0.3, lid: 0.3, tilt: 0.3, side: 1 }); seam(cv, cv.cur, [[-6, 39]], 0); cv.crease([[-7, 38.6], [-3, 39.4], [1, 38.4]], 0.3, -0.8); for (const x of [-5.4, -3]) plate(cv, [[x - 0.7, 39], [x + 0.7, 39], [x, 41]], white, { bw: 0.3 });
      for (const [x, h] of [[48.6, 7], [52.6, 5]]) plate(cv, [[x - 1.8, 32], [x, 32 - h], [x + 1.8, 32]], runeM, { bw: 0.9 }); cv.home(0, 0); stoneWheel(cv, 10, G - 6.8, 6.8, S); stoneWheel(cv, 45, G - 6.8, 6.8, S); return;
    }
    const cx = 20, back = v === 'back'; cv.home(0, b);
    if (l === 'back') { plate(cv, [[cx - 14, 40], [cx - 13, 24], [cx - 8, 19], [cx - 3, 22], [cx + 2, 17.6], [cx + 8, 21], [cx + 13, 25], [cx + 14, 40]], stone2, { bw: 2 }); return; }
    cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, cx + d * 15.6, G, 6, 13.4, S, { m: stoneM, up: back, groove: false, pitch: 3 }); cv.home(0, b);
    const id = plate(cv, [[cx - 16, 44], [cx - 17, 36], [cx - 12, 33], [cx - 5, 35], [cx, 33], [cx + 6, 35], [cx + 12, 33], [cx + 17, 36], [cx + 16, 44], [cx + 10, 47], [cx - 10, 47]], stoneM, { bw: 2.2, bs: 0.9 }); cracks(cv, id, [[[cx - 12, 34], [cx - 11, 38]], [[cx + 12, 34], [cx + 10, 39]]]);
    if (back) { rune(cv, id, cx, 40.4, 5, S, 1); for (const d of [-1, 1]) plate(cv, [[cx + d * 11 - 1.6, 35], [cx + d * 11, 28.6], [cx + d * 11 + 1.6, 35]], runeM, { bw: 0.9 }); return; }
    plate(cv, [[cx - 8, 38], [cx - 7, 33.6], [cx - 3, 32], [cx + 3, 32], [cx + 7, 33.6], [cx + 8, 38], [cx + 5.4, 44], [cx + 3, 46.4], [cx - 3, 46.4], [cx - 5.4, 44]], stoneM, { bw: 2 }); for (const d of [-1, 1]) { plate(cv, [[cx + d * 5, 33.6], [cx + d * 8.4, 27.6], [cx + d * 8, 34.8]], stoneM, { bw: 1 }); eye(cv, cx + d * 3.8, 37.4, 2.8, 2.5, { iris: ['#1a6ad0', '#3aa0ff', '#c4f4ff'], white: null, pc: '#ffffff', pr: 0.3, lid: 0.3, tilt: 0.3, side: d }); plate(cv, [[cx + d * 2.2 - 0.7, 43], [cx + d * 2.2 + 0.7, 43], [cx + d * 2.2, 45]], white, { bw: 0.3 }); } cv.crease([[cx - 4.6, 42.6], [cx, 43.4], [cx + 4.6, 42.6]], 0.3, -0.8);
  },
  fx(g, v, S, l) { if (l === 'under') { for (const x of v === 'side' ? [10, 45] : [20]) { g.line(arc(x, 49.6, 9, 1.8, 0, 360, 26), '#6ad0ff', 0.8, 2); g.ell(x, 49.6, 8, 1.4, '#6ad0ff', 0.3, true); } if (v === 'side') dust(g, S, 52, 49, 4); return; } const c = v === 'side' ? [[2, 24], [22, 28], [56, 27], [38, 46], [-6, 46]] : [[3, 28], [37, 26], [6, 46], [34, 47]]; c.forEach(([x, y], i) => { const p = (S.t + i * 0.27) % 1, q = y - p * 7, a = Math.sin(p * Math.PI), s = 0.9 + (i % 2) * 0.5; gpoly(g, [[x - s, q], [x - s * 0.2, q - s], [x + s, q - s * 0.2], [x + s * 0.4, q + s]], '#c4ccd4', a); g.star(x + 2, q + 2, 1.2 * a, '#8ae0ff'); }); },
};

// ───────────── 車輪つきの 海賊船（帆・大砲・星の どくろ・船首の かざり） ─────────────
const hullW = fineMat({ r: ['#3a1c10', '#5e301a', '#8a4c28', '#b06c3c', '#d29a5e', '#f4d09a'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#260f08' }), sailW = fineMat({ r: ['#8a7a78', '#b8aaa0', '#dcd0c0', '#f4ecdc', '#fffaf0', '#ffffff'], th: [-0.45, -0.15, 0.16, 0.52, 0.86], ln: '#5a4a48' }), wineF = cloth6('#a8203a');
export const pirateMark = (cv, id0, x, y, s) => { const id = id0 === null ? null : [id0]; for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); id?.push(cv.cur); cv.stroke([[x - 4 * s * d, y + 3.4 * s], [x + 4 * s * d, y - 1 * s]], 0.6 * s, wineF, { n: [-0.1, -0.2] }); } cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(x, y, 2.7 * s, 2.5 * s, pitch); star(cv, x, y - 0.1 * s, 2 * s, gold, { ol: 'none' }); };
const pirate_cart = {
  dim: [98, 98], hopY: jig, crop: () => 33,
  paint(cv, v, l, S) {
    const b = jig(S), w = wave(S.t, 0.1);
    if (v === 'side') {
      cv.home(0, b);
      if (l === 'back') { rod(cv, [[52, 34], [52, -8]], 1.1, hullW); rod(cv, [[43, -3.6], [61, -3.6]], 0.7, hullW); const id = cv.part({ ol: 'line' }); cv.poly(shape([[44, -3], [60, -3], [63 + w * 0.6, 7], [61 + w * 0.4, 18], [44, 17], [46.6 + w * 0.5, 7]], 4), sailW, { n: 'sphere' }); stripe(cv, id, [[42, 1.6], [64, 1.6]], 0.9, wineF); stripe(cv, id, [[42, 14], [64, 14]], 0.9, wineF); pirateMark(cv, id, 54 + w * 0.3, 7.6, 1.05); const f = flag(cv, 52, -8.4, 8, 4.6, pitch, S); star(cv, 55, -6 + wave(S.t, -0.2) * 0.3, 1.2, gold, { ol: 'none' }); void f; return; }
      const id = cv.part({ ol: 'line' }); cv.poly(shape([[-3, 29], [4, 31.6], [14, 34], [30, 35], [42, 34], [44, 28.6], [58, 27], [61, 29], [58, 41], [52, 45.4], [16, 46], [6, 42], [0, 35]], 4), hullW, { n: [-0.05, -0.05], tex: shine(cv, 28, 46) }); planks(cv, id, 0, 62, [38, 41.4]); stripe(cv, id, curve([[-2, 30.6], [14, 35.4], [30, 36.4], [43, 35.4], [60, 30]], 5), 0.7, gold); plate(cv, rr(46, 30.6, 5, 4, 0.8), lampOn, { bw: 0.6 }); plate(cv, rr(52.6, 30.4, 4.6, 4, 0.8), lampOn, { bw: 0.6 }); rod(cv, [[43.6, 28], [59, 26.6]], 0.7, gold); for (const x of [45, 49, 53, 57]) rod(cv, [[x, 28], [x, 24.4]], 0.4, gold); rod(cv, [[43.6, 24.4], [58, 23.6]], 0.5, gold);
      for (const x of [22, 34]) { plate(cv, rr(x - 2.6, 37.4, 5.2, 4.6, 0.6), inside, { bw: 0.5 }); rod(cv, [[x + 1, 39.8], [x - 4.4, 39.4]], [1.5, 1.3], iron); ball(cv, x - 5, 39.4, 0.9, 1.5, iron); }
      // 船首の 星の めがみ
      rod(cv, [[2, 30], [-9, 24]], [1.1, 0.7], hullW); cv.part({ ol: 'line' }); cv.poly(shape([[-1, 30], [-7, 29], [-8, 33], [-3, 36.4], [2, 35]], 3), gold, { n: 'sphere' }); star(cv, -8.6, 25.6, 3, gold); cv.home(0, 0); wheel(cv, 12, G - 6, 6, S, { k: 'wood', n: 8, m: gold, sm: gold, gap: inside, tire: board, hub: gold, rim: 0.82 }); wheel(cv, 47, G - 6, 6, S, { k: 'wood', n: 8, m: gold, sm: gold, gap: inside, tire: board, hub: gold, rim: 0.82 }); cv.home(0, b);
      // かじ
      rod(cv, [[17, 34], [18, 30]], 0.7, hullW); ball(cv, 18.4, 28.4, 1.6, 3.6, hullW); cv.part({ ol: 'none', cast: false }); cv.ell(18.4, 28.4, 0.9, 2.6, inside); for (const a of [-0.9, 0, 0.9]) rod(cv, [[18.4 - Math.sin(a) * 1.9, 28.4 - Math.cos(a) * 4.8], [18.4 + Math.sin(a) * 1.9, 28.4 + Math.cos(a) * 4.8]], 0.34, gold, { ol: 'soft' }); return;
    }
    const cx = 20, back = v === 'back'; cv.home(0, b);
    const sail = () => { rod(cv, [[cx, 34], [cx, -9]], 1.1, hullW); rod(cv, [[cx - 17, -4], [cx + 17, -4]], 0.8, hullW); const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 16, -3.4], [cx + 16, -3.4], [cx + 18.4, 6], [cx + 17, 16.6], [cx, 19 + w * 0.5], [cx - 17, 16.6], [cx - 18.4, 6]], 4), sailW, { n: 'sphere' }); stripe(cv, id, [[cx - 20, 0.4], [cx + 20, 0.4]], 0.9, wineF); stripe(cv, id, curve([[cx - 20, 14], [cx, 15.6], [cx + 20, 14]], 4), 0.9, wineF); if (!back) pirateMark(cv, id, cx, 5.6, 1.35); flag(cv, cx, -9.4, 8, 4.4, pitch, S); };
    if (l === 'back') { sail(); return; }
    cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, cx + d * 15.4, G, 4, 12, S, { m: board, up: back, groove: false }); cv.home(0, b);
    const id = cv.part({ ol: 'line' }); if (back) { cv.poly(shape([[cx - 15, 31], [cx, 29.4], [cx + 15, 31], [cx + 14, 42], [cx + 9, 46.6], [cx - 9, 46.6], [cx - 14, 42]], 3), hullW, { n: 'row', cx: 0.6, tex: shine(cv, 30, 46) }); planks(cv, id, 0, 40, [36, 40, 43.4]); for (const d of [-1, 1]) { plate(cv, rr(cx + d * 7.4 - 3.2, 34.6, 6.4, 5, 0.9), lampOn, { bw: 0.7 }); seam(cv, cv.cur, [[cx + d * 7.4, 34.6], [cx + d * 7.4, 39.6]], 0.8); } plate(cv, rr(cx - 1.8, 33.4, 3.6, 13, 0.6), hullW, { bw: 0.7 }); rod(cv, curve([[cx - 15.6, 31], [cx, 29.4], [cx + 15.6, 31]], 4), 0.8, gold); star(cv, cx, 42.6, 1.7, gold); return; }
    cv.poly(shape([[cx - 15.6, 32], [cx - 8, 34.6], [cx, 35.4], [cx + 8, 34.6], [cx + 15.6, 32], [cx + 12.6, 41], [cx + 5, 46.6], [cx, 48], [cx - 5, 46.6], [cx - 12.6, 41]], 4), hullW, { n: 'row', cx: 0.8, tex: shine(cv, 32, 48) }); planks(cv, id, 0, 40, [38.4, 41.6, 44.6]); stripe(cv, id, curve([[cx - 16, 33], [cx, 36.4], [cx + 16, 33]], 5), 0.7, gold); for (const d of [-1, 1]) { ball(cv, cx + d * 9.6, 39.6, 1.9, 1.9, iron); ball(cv, cx + d * 9.6, 39.6, 1.1, 1.1, pitch, { ol: 'none' }); } rod(cv, [[cx, 35], [cx, 48]], 0.9, hullW); star(cv, cx, 38.6, 3.4, gold);
  },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 54, 49, 4); return; } if (v === 'side') { const p = (S.t * 1) % 1; if (p < 0.5) { puff(g, 14 - p * 8, 39 - p * 3, 1 + p * 3, 0.8 * (1 - p * 2)); } for (const x of [48.5, 55]) glowDot(g, x, 32.6, 3.6, '#ffe08a', 0.4); } else if (v === 'back') for (const d of [-1, 1]) glowDot(g, 20 + d * 7.4, 37, 4.6, '#ffe08a', 0.4); },
};

// ───────────── ごちそうの 荷車（子どもの 竜が ひく）・錬成ごちそう車（石の りゅう・屋根つき） ─────────────
const dg = fineMat({ r: ['#1e5a2e', '#2f8a40', '#4eb84e', '#7ed868', '#c0f49a', '#f6ffe0'], th: [-0.36, -0.04, 0.3, 0.68, 0.94], ln: '#123a1e' }), belly = cream, meatM = fineMat({ r: ['#5a2010', '#8c3a1c', '#bc5a2c', '#de8444', '#f8b878', '#fff0d0'], ln: '#3a1408' }), wingR = cloth6('#e8643c');
// 子どもの 竜: 頭・まるい からだ・とことこ
const drake = (cv, x, S, k) => {
  const m = k.m, sp = [0, 1].map((q) => wave(S.t, q * 0.5)), lift = [0, 1].map((q) => Math.max(0, Math.cos((S.t + q * 0.5) * TAU)) * 2), nd = wave(S.t * 2, 0.1) * 0.4;
  for (const [q, dx] of [[0, 8], [1, 16]]) { cv.part({ ol: 'line' }); cv.stroke([[x + dx + 1.4, 41], [x + dx + 1.4 - sp[q] * 2, G - 2.4 - lift[q]]], [2.4, 1.7], m, { bias: -0.12 }); }
  cv.part({ ol: 'line' }); const T = curve([[x + 17, 40], [x + 23, 40], [x + 26, 35 + nd]], 5); cv.stroke(T, T.map((_, i) => 3 - i * 0.24), m); plate(cv, [[x + 24.4, 36 + nd], [x + 26.4, 31 + nd], [x + 28.4, 35.6 + nd]], k.w, { bw: 0.6 });
  const id = cv.part({ ol: 'soft' }); cv.poly(shape([[x + 5, 39], [x + 9, 34], [x + 16, 34], [x + 20.4, 38.6], [x + 18, 45], [x + 10, 45.6], [x + 6, 43]], 4), m, { n: 'sphere' }); patch(cv, id, shape([[x + 4, 41], [x + 10, 42], [x + 16, 43], [x + 14, 48], [x + 4, 47]], 3), k.b);
  for (const [q, dx] of [[1, 8], [0, 16]]) { cv.part({ ol: 'line' }); cv.stroke([[x + dx, 41.6], [x + dx - sp[q] * -2, G - 2.4 - lift[1 - q]]], [2.6, 1.8], m); plate(cv, shape([[x + dx + sp[q] * 2 - 3, G - lift[1 - q]], [x + dx + sp[q] * 2 - 1.6, G - 2.8 - lift[1 - q]], [x + dx + sp[q] * 2 + 1.6, G - 2.6 - lift[1 - q]], [x + dx + sp[q] * 2 + 2, G - lift[1 - q]]], 3), m, { n: 'sphere' }); }
  { const f = wave(S.t * 2) * 1.4; cv.part({ ol: 'line' }); cv.poly([[x + 11, 35.6], [x + 14, 28 - f], [x + 17, 30.4 - f * 0.7], [x + 20.6, 29.4 - f], [x + 18, 35.4]], k.w, { bw: 0.8, n: 'bevel' }); }
  const h = cv.part({ ol: 'line' }); cv.poly(shape([[x - 4.4, 34.6 + nd], [x - 2.6, 31 + nd], [x + 1, 26.4 + nd], [x + 7, 25.6 + nd], [x + 10.4, 30 + nd], [x + 8.4, 35.6 + nd], [x + 2, 37.6 + nd], [x - 3, 37.4 + nd]], 4), m, { n: 'sphere' }); patch(cv, h, shape([[x - 5, 35.6 + nd], [x, 36 + nd], [x + 6, 35 + nd], [x + 4, 39 + nd], [x - 4, 39 + nd]], 3), k.b); for (const [a, c] of [[6.4, 9.6], [2.8, 4.4]]) { cv.part({ ol: 'line' }); cv.lock([x + a, 26.6 + nd], [x + a + 1, 24 + nd], [x + c + 1.6, 21.4 + nd], 1.1, 0.25, k.h); }
  eye(cv, x + 2.4, 31 + nd, 3.4, 4, { side: 1, iris: k.i, lid: 0.12, pr: 0.5, lash: false, shut: S.shut, smile: true, white: k.glow ? null : undefined }); cv.glaze(x + 5, 34 + nd, 1.6, 0.9, '#ff8a8a', 0.5); cv.part({ ol: 'none', cast: false }); cv.px(cv.X(x - 3.2), cv.Y(33.4 + nd), '#1a2a1a'); cv.px(cv.X(x - 2.8), cv.Y(33.4 + nd), '#1a2a1a'); cv.crease([[x - 4.4, 35.8 + nd], [x - 1, 36.2 + nd], [x + 1.6, 35 + nd]], 0.16, -0.7, { parts: [h, h + 1] });
};
const drakeF = (cv, cx, y, S, k, back) => { const m = k.m, nd = wave(S.t * 2, 0.1) * 0.4, st = wave(S.t) * 1; for (const d of [-1, 1]) { plate(cv, shape([[cx + d * 4.4 - 2.4, y + 14 - Math.max(0, st * d) * 1.6], [cx + d * 4.4, y + 10.6], [cx + d * 4.4 + 2.4, y + 14 - Math.max(0, st * d) * 1.6]], 4), m, { n: 'sphere' }); } if (!back) for (const d of [-1, 1]) { cv.part({ ol: 'line' }); const f = wave(S.t * 2) * 1; cv.poly([[cx + d * 5, y + 6], [cx + d * 10.4, y - 0.4 - f], [cx + d * 10.4, y + 3 - f * 0.6], [cx + d * 12.6, y + 4.6 - f * 0.6], [cx + d * 6, y + 9.4]], k.w, { n: 'bevel', bw: 0.8 }); } const id = ball(cv, cx, y + 8.4, 6.4, 5.6, m); patch(cv, id, shape([[cx - 3.6, y + 8], [cx, y + 5], [cx + 3.6, y + 8], [cx + 2.8, y + 14], [cx - 2.8, y + 14]], 3), k.b); const h = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 7, y + nd], [cx - 5.4, y - 5 + nd], [cx, y - 6.6 + nd], [cx + 5.4, y - 5 + nd], [cx + 7, y + nd], [cx + 4.4, y + 5 + nd], [cx, y + 6 + nd], [cx - 4.4, y + 5 + nd]], 4), m, { n: 'sphere' }); patch(cv, h, shape([[cx - 4.6, y + 2.4 + nd], [cx, y + 1.6 + nd], [cx + 4.6, y + 2.4 + nd], [cx + 3, y + 7 + nd], [cx - 3, y + 7 + nd]], 3), k.b); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.lock([cx + d * 3, y - 5.4 + nd], [cx + d * 4, y - 8 + nd], [cx + d * 5.6, y - 10 + nd], 1.1, 0.25, k.h); eye(cv, cx + d * 3.4, y - 0.6 + nd, 3, 3.8, { side: d, iris: k.i, lid: 0.12, pr: 0.5, shut: S.shut, smile: true, white: k.glow ? null : undefined }); cv.glaze(cx + d * 4.8, y + 2.6 + nd, 1.3, 0.8, '#ff8a8a', 0.5); cv.part({ ol: 'none', cast: false }); cv.px(cv.X(cx + d * 0.8), cv.Y(y + 2.4 + nd), '#1a2a1a'); } cv.crease([[cx - 2, y + 3.8 + nd], [cx, y + 4.4 + nd], [cx + 2, y + 3.8 + nd]], 0.16, -0.7, { parts: [h, h + 1] }); };
const green = { m: dg, b: belly, w: wingR, h: cream, i: ['#5a1a0a', '#c8461a', '#ffb45a'] }, golem = { m: stoneM, b: stone2, w: runeM, h: runeM, i: ['#1a6ad0', '#3aa0ff', '#c4f4ff'], glow: true };
// ごちそうの 山
const boneMeat = (cv, x, y, s, a = -0.6) => { const e = [x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s]; rod(cv, [[x, y], e], 0.8 * s, white); for (const d of [-1, 1]) ball(cv, e[0] - Math.sin(a) * 0.9 * s * d, e[1] + Math.cos(a) * 0.9 * s * d, 1 * s, 1 * s, white, { ol: 'soft' }); const id = cv.part({ ol: 'line' }); cv.ell(x - 0.6 * s, y + 0.4 * s, 4.6 * s, 3.5 * s, meatM, { rot: a }); cv.crease(curve([[x - 3 * s, y], [x - 1 * s, y - 1.6 * s], [x + 1.4 * s, y - 1.4 * s]], 3), 0.3, 0.35, { parts: [id] }); };
const loaf = (cv, x, y, s) => { const id = cv.part({ ol: 'line' }); cv.poly(shape([[x - 5 * s, y + 2 * s], [x - 4.6 * s, y - 1.4 * s], [x, y - 3 * s], [x + 4.6 * s, y - 1.4 * s], [x + 5 * s, y + 2 * s]], 4), cloth6('#dda055'), { n: 'sphere' }); for (const k of [-2.4, 0, 2.4]) cv.crease([[x + k * s - 0.7 * s, y - 1.8 * s], [x + k * s + 0.7 * s, y + 0.2 * s]], 0.3, 0.4, { parts: [id] }); };
const cheese = (cv, x, y, s) => { const id = plate(cv, [[x - 4 * s, y + 2 * s], [x + 3 * s, y - 2.4 * s], [x + 4.4 * s, y + 2 * s]], gloss('#ffd23a'), { bw: 0.7 }); for (const [a, b] of [[0, 0.8], [2.4, 0]]) patch(cv, id, arc(x + a * s, y + b * s, 0.7 * s, 0.6 * s, 0, 360, 8), cloth6('#d09a1a')); };
const apple = (cv, x, y, r, c = '#e83a3a') => { ball(cv, x, y, r, r * 0.94, gem6(c)); cv.part({ ol: 'none', cast: false }); cv.line(cv.X(x), cv.Y(y - r), cv.X(x + 0.3), cv.Y(y - r - 0.8), '#4a2a1a'); };
const cake = (cv, x, y, s) => { plate(cv, rr(x - 4 * s, y - 3 * s, 8 * s, 5 * s, 0.8), cloth6('#f0c890'), { bw: 0.9 }); const id = cv.cur; stripe(cv, id, [[x - 4 * s, y - 0.4 * s], [x + 4 * s, y - 0.4 * s]], 0.5 * s, cloth6('#e86a7a')); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[x - 4.4 * s, y - 2 * s], [x - 3.6 * s, y - 4 * s], [x, y - 4.6 * s], [x + 3.6 * s, y - 4 * s], [x + 4.4 * s, y - 2 * s], [x + 2.4 * s, y - 1.6 * s], [x + 0.8 * s, y - 2.6 * s], [x - 1.4 * s, y - 1.4 * s]], 3), snow, { n: 'sphere' }); apple(cv, x, y - 5.4 * s, 1.3 * s, '#ff3a50'); };
const feast = (big) => ({
  dim: [100, 98], ms: 84, hopY: (S) => -0.5 + jig(S), crop: () => 34,
  paint(cv, v, l, S) {
    const b = jig(S), K = big ? golem : green, wd = big ? stoneM : hullW;
    const roof = (x0, x1, y) => { const id = cv.part({ ol: 'line' }); cv.poly([[x0 - 1, y + 4], [x0 + 3, y], [x1 - 3, y], [x1 + 1, y + 4]], stoneM, { n: [-0.05, -0.1], tex: bandY(cv, [[y, 0.2], [y + 4, -0.2]]) }); plate(cv, rr(x0 - 2, y + 3.4, x1 - x0 + 4, 2, 0.6), stone2, { bw: 0.8 }); rune(cv, id, (x0 + x1) / 2, y + 2, 1.8, S, 1); for (let i = 0; i < 4; i++) { const x = mix(x0, x1, (i + 0.5) / 4); plate(cv, [[x - 1.2, y + 5.2], [x + 1.2, y + 5.2], [x, y + 7.8]], runeM, { bw: 0.5 }); } };
    if (v === 'side') {
      cv.home(0, b);
      if (l === 'back') { if (big) for (const x of [27, 60]) rod(cv, [[x, 34], [x, -6]], 0.8, stoneM); plate(cv, shape([[47, 30], [47, 22], [50, 20], [53, 22], [53, 31]], 3), wingR, { bw: 1 }); if (big) { cake(cv, 57, 25, 1); } boneMeat(cv, 58, big ? 30 : 25, 1.05, -0.9); loaf(cv, 52, 28.6, 0.9); return; }
      cv.home(0, 0); drake(cv, 2, S, K); cv.home(0, b); rod(cv, curve([[17, 38], [22, 37], [28, 38.4]], 4), 0.6, big ? runeM : leather); rod(cv, [[14, 35], [15, 42]], 0.7, big ? runeM : leather);
      const id = plate(cv, big ? [[24.6, 32], [64, 32], [62, 43], [27, 43]] : [[25, 32.4], [63, 32.4], [61, 42.6], [27, 42.6]], wd, { n: [-0.05, -0.05], tex: shine(cv, 32, 43) }); planks(cv, id, 24, 64, [36, 39.4]); plate(cv, rr(23.4, 30.6, 41.6, 2.6, 0.8), wd, { bw: 0.8 });
      apple(cv, 28, 29.6, 2); apple(cv, 31.6, 30, 1.7, '#8ad84a'); apple(cv, 61, 29.6, 1.9); cheese(cv, 55.6, 29.4, 0.9); { const w = wave(S.t, 0.2) * 0.4; cv.part({ ol: 'line' }); cv.poly(shape([[32, 32], [46, 32], [46.6 + w, 37], [43, 36], [39 + w, 38.4], [35, 36], [31.6 + w, 37]], 3), cloth6(big ? '#3a6ae0' : '#e8e0f0'), { n: 'sphere' }); }
      if (big) { rune(cv, id, 53, 38, 3, S, 1); roof(27, 60, -9); } else star(cv, 53, 37.8, 2, gold); cv.home(0, 0); for (const x of [32, 56]) if (big) stoneWheel(cv, x, G - 6.4, 6.4, S); else wheel(cv, x, G - 6.4, 6.4, S, { k: 'wood', n: 8, m: wood, sm: wood, gap: inside, hub: gold, tire: board, rim: 0.84 }); return;
    }
    const cx = 18, back = v === 'back'; cv.home(0, b);
    if (l === 'back') { if (big) for (const d of [-1, 1]) rod(cv, [[cx + d * 14, 34], [cx + d * 14, -6]], 0.8, stoneM); if (back) return; boneMeat(cv, cx - 12, 27, 1, -2.2); loaf(cv, cx + 11, 28, 0.9); if (big) cake(cv, cx + 13, 23, 0.9); if (big) roof(cx - 14, cx + 14, -9); return; }
    cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, cx + d * 16, G, 3.6, 12.8, S, { m: big ? stoneM : board, up: back, groove: false }); cv.home(0, b);
    const id = plate(cv, [[cx - 16, 32], [cx + 16, 32], [cx + 14.4, 43.4], [cx - 14.4, 43.4]], wd, { n: 'row', cx: 0.4, tex: shine(cv, 32, 43) }); planks(cv, id, 0, 36, [36, 39.6]); plate(cv, rr(cx - 17, 30.4, 34, 2.8, 0.8), wd, { bw: 0.9 });
    if (back) { boneMeat(cv, cx - 9, 27.4, 1.05, -2.3); loaf(cv, cx + 1, 28.4, 0.9); cheese(cv, cx + 10, 28, 1); apple(cv, cx - 14, 29.4, 1.8); apple(cv, cx + 14.6, 29.6, 1.7, '#8ad84a'); if (big) { cake(cv, cx + 6, 26, 0.95); rune(cv, id, cx, 38, 4, S, 1); roof(cx - 14, cx + 14, -9); } else star(cv, cx, 38, 2.4, gold); return; }
    for (const d of [-1, 1]) apple(cv, cx + d * 13.6, 29.4, 1.8, d > 0 ? '#8ad84a' : '#e83a3a'); cv.home(0, 0); drakeF(cv, cx, 35.8, S, K, false);
  },
  fx(g, v, S, l) {
    if (l === 'under') { if (big) for (const x of v === 'side' ? [32, 56] : [18]) { g.line(arc(x, 49.6, 9, 1.8, 0, 360, 26), '#6ad0ff', 0.8, 2); g.ell(x, 49.6, 8, 1.4, '#6ad0ff', 0.3, true); } if (v === 'side') dust(g, S, 60, 49); return; }
    for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, (v === 'side' ? 56 : 28) + Math.sin(i * 2 + p * 3) * 2, 20 - p * 10, 0.7 + p * 1.6, 0.5 * (1 - p)); }
    if (big) sparkles(g, S, v === 'side' ? [[26, 26, 2], [64, 12, 2, 0.4], [44, 44, 1.8, 0.7], [4, 22, 1.8, 0.2]] : [[2, 24, 2], [34, 14, 2, 0.4], [18, 46, 1.6, 0.7]], ['#8ae0ff', '#ffffff', '#ffe98a']);
    if (v === 'side') { const p = S.t; if (p < 0.6 && !big) g.ell(-4 - p * 6, 34 - p * 2, 1 + p * 1.6, 0.9 + p * 1.2, '#ff9a3a', 0.8 * (1 - p)); }
  },
});

export const WAGONS = { rickshaw, food_cart, rock_cart, pirate_cart, feast_cart: feast(false), rensei_gochisou: feast(true) };
void [rubber, chrome, lampRed, bronze, exhaust, rivets, spin, crest];
