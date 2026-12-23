// バイク・板・いす・荷車・屋台の こまかい 絵。よこ … 左むき
import { shape, curve, at, eye, shape as sh } from './vehicle-fine-kit.js';
import {
  gloss, rubber, pitch, snow, black, white, cream, chrome, gold, steel, iron, wood, board, glass, glassDk, inside, red, lampOn, lampRed, lampOr, lampBl, leather, cloth6, gem6, fineMat, mix, TAU, INK, crest, wave,
  bandY, rr, plate, box, rod, ball, stripe, patch, seam, star, wheel, wheelF, headlamp, lamp, text, rivets, arc, flag, awning,
  gpoly, puff, exhaust, beam, glowDot, speedLines, sparkles, jig,
} from './vehicle-fine-machine.js';

const shine = (cv, y0, y1, k = 1) => bandY(cv, [[y0, 0.2 * k], [mix(y0, y1, 0.14), 0], [mix(y0, y1, 0.5), -0.14], [mix(y0, y1, 0.56), -0.32 * k], [mix(y0, y1, 0.75), -0.22], [y1, -0.58 * k]]);
const dust = (g, S, x, y, n = 3) => { for (let i = 0; i < n; i++) { const p = (S.t + i / n) % 1; puff(g, x + p * 8, y - p * 2, 0.5 + p * 1.2, 0.5 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } };
const blueG = gloss('#2a62c8'), redG = gloss('#dc3034'), G = 50;

// ───────────── 白バイ ─────────────
const police_bike = {
  dim: [96, 94], hopY: jig, crop: () => 35,
  paint(cv, v, l, S) {
    const b = jig(S);
    if (v === 'side') {
      const F = [7, G - 7.4], R = [48, G - 7.4];
      if (l === 'back') { cv.home(0, b); rod(cv, [[54, 30], [57.6, 12 + wave(S.t) * 0.4]], [0.36, 0.2], black); rod(cv, [[50, 30], [50, 21]], 0.5, chrome); plate(cv, shape([[41, 29], [45, 28], [53, 27.6], [54, 21.6], [56, 22], [55.6, 31], [42, 32.6]], 3), black, { n: 'sphere' }); ball(cv, 50, 19.6, 2.1, 2.3, lampRed, { bias: S.f % 6 < 3 ? 0.3 : -0.1 }); return; }
      cv.home(0, 0); wheel(cv, R[0], R[1], 7.4, S, { k: 'alloy', n: 6, m: chrome }); wheel(cv, F[0], F[1], 7.4, S, { k: 'alloy', n: 6, m: chrome }); cv.home(0, b);
      rod(cv, [[14, 27], F], 1, chrome); fenderP(cv, F[0], F[1], 8.4, 205, 330, white);
      // エンジン・はいき管
      const e = plate(cv, rr(20, 35.4, 14, 9.4, 1.4), steel, { bw: 1.2 }); for (const y of [37, 38.6, 40.2]) seam(cv, e, [[20.6, y], [28, y]], 0.7); ball(cv, 30.6, 41, 2.8, 2.8, chrome); ball(cv, 30.6, 41, 1.4, 1.4, black, { ol: 'soft' }); rod(cv, curve([[21, 39], [19.6, 45], [28, 46.4], [44, 45.4]], 5), 0.9, chrome); rod(cv, [[42, 45.4], [56, 43.6]], [1.4, 1.7], chrome);
      // タンク・横の パネル・サドルバッグ
      let id = cv.part({ ol: 'line' }); cv.poly(shape([[14, 31], [17, 26.6], [23, 27.4], [28, 31], [34, 33.4], [42, 33], [42, 37], [34, 38], [25, 36.6], [17, 35]], 4), white, { n: [-0.05, -0.05], tex: shine(cv, 26, 38) }); stripe(cv, id, curve([[13, 32.6], [22, 33], [32, 36.2], [43, 35.2]], 4), 0.7, blueG); star(cv, 21.4, 31, 1.7, gold);
      id = plate(cv, shape([[40.6, 32], [54, 31], [57, 33], [56.4, 40.6], [44, 42], [41, 40]], 3), white, { n: [-0.05, -0.05], tex: shine(cv, 31, 42) }); stripe(cv, id, [[40, 37.4], [58, 36.4]], 0.7, blueG); seam(cv, id, [[41, 34.4], [57, 33.4]], 0.5); text(cv, 45, 38.4, 'POLICE', '#24407a'); lamp(cv, 55.6, 32.6, 2, 3, lampRed);
      // 顔: カウル・風よけ・赤い ランプ
      id = cv.part({ ol: 'line' }); cv.poly(shape([[3.4, 27], [6.6, 21.4], [12, 19.4], [17, 23], [17.4, 29.6], [13, 33.4], [6, 32]], 4), white, { n: 'sphere' }); stripe(cv, id, curve([[4, 29.6], [10, 29], [17, 27.6]], 4), 0.7, blueG); headlamp(cv, 6, 26.4, 2.5, 2.7); lamp(cv, 5.4, 30.4, 3, 2, lampOr); ball(cv, 13.4, 22.6, 1.9, 1.9, lampRed, { bias: S.f % 6 < 3 ? -0.1 : 0.3 }); rod(cv, curve([[15.6, 21.4], [18.6, 21], [22, 23.4]], 3), 0.5, chrome); rod(cv, [[20, 22], [22.6, 23.8]], 0.95, black); rod(cv, [[15, 21], [15, 16.6]], 0.36, chrome); plate(cv, rr(13.4, 13.8, 3.2, 3, 1), black, { bw: 0.7 });
      return;
    }
    const cx = 18, back = v === 'back'; const on = S.f % 6 < 3;
    if (l === 'back') { cv.home(0, b); if (back) { rod(cv, [[cx - 12, 24], [cx + 12, 24]], 0.6, chrome); for (const d of [-1, 1]) { plate(cv, rr(cx + d * 12 - 1.8, 19, 3.6, 3.2, 1), black); } } rod(cv, [[cx + 6, 32], [cx + 7.6, 9]], [0.36, 0.2], black); return; }
    cv.home(0, 0); wheelF(cv, cx, G, 5, 14.6, S, { up: back }); cv.home(0, b);
    for (const d of [-1, 1]) { const id = plate(cv, rr(cx + d * 11.4 - 5, 32.4, 10, 9.4, 2), white, { bw: 1.4 }); stripe(cv, id, [[cx + d * 11.4 - 5, 37], [cx + d * 11.4 + 5, 37]], 0.6, blueG); if (back) { lamp(cv, cx + d * 11.4 - 3, 33.4, 6, 2, lampRed); ball(cv, cx + d * 8, 43.6, 1.6, 1.6, chrome); ball(cv, cx + d * 8, 43.6, 0.9, 0.9, pitch, { ol: 'none' }); } }
    if (back) { plate(cv, shape([[cx - 6, 42], [cx - 7, 32], [cx, 30], [cx + 7, 32], [cx + 6, 42]], 3), white, { bw: 1.6 }); for (const d of [-1, 1]) ball(cv, cx + d * 3.6, 33.6, 1.9, 1.7, lampRed, { bias: (d > 0) === on ? 0.35 : -0.1 }); plate(cv, rr(cx - 4, 37, 8, 3, 0.4), white, { bw: 0.5 }); text(cv, cx - 2.6, 37.9, '1-10', '#2a7a4a'); return; }
    for (const d of [-1, 1]) rod(cv, [[cx + d * 3.4, 43], [cx + d * 3.4, 34]], 0.8, chrome); plate(cv, rr(cx - 3.4, 34.4, 6.8, 7, 2.6), white, { bw: 1.2 });
    for (const d of [-1, 1]) { rod(cv, curve([[cx + d * 4, 26], [cx + d * 9, 24.4], [cx + d * 13, 26.4]], 4), 0.6, chrome); rod(cv, [[cx + d * 10.8, 25], [cx + d * 13.6, 26.6]], 1, black); rod(cv, [[cx + d * 9, 24.6], [cx + d * 11, 21]], 0.36, chrome); plate(cv, rr(cx + d * 11.6 - 2, 18.4, 4, 3, 1), black, { bw: 0.8 }); }
    const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 8, 26], [cx, 24.6], [cx + 8, 26], [cx + 9.4, 31], [cx + 6, 36.4], [cx, 37.6], [cx - 6, 36.4], [cx - 9.4, 31]], 4), white, { n: 'sphere' }); stripe(cv, id, curve([[cx - 10, 33], [cx, 35], [cx + 10, 33]], 5), 0.6, blueG); headlamp(cv, cx, 30, 3.1, 2.7); for (const d of [-1, 1]) ball(cv, cx + d * 6.6, 28.6, 1.8, 1.8, lampRed, { bias: (d > 0) === on ? 0.35 : -0.1 }); star(cv, cx, 34.6, 1.3, gold);
  },
  fx(g, v, S, l) {
    const b = jig(S), k = S.f % 6 < 3; if (l === 'under') { if (v === 'side') exhaust(g, S, 58, 43.6, { r: 0.7, a: 0.6 }); return; }
    if (v === 'side') { gpoly(g, shape([[9, 21.4], [12, 14.4], [16, 12], [15.4, 20.4]], 3).map(([x, y]) => [x, y + b]), '#c8ecff', 0.5); beam(g, 4, 26.4 + b, 13, 3.6); glowDot(g, 50, 19.6 + b, 6, '#ff5a50', k ? 0.8 : 0.25); glowDot(g, 13.4, 22.6 + b, 5, '#ff5a50', k ? 0.2 : 0.8); } else if (v === 'front') { gpoly(g, [[10.6, 26 + b], [12.4, 21.6 + b], [23.6, 21.6 + b], [25.4, 26 + b]], '#c8ecff', 0.24); glowDot(g, 18, 30 + b, 6, '#fff2b0', 0.55); for (const d of [-1, 1]) glowDot(g, 18 + d * 6.6, 28.6 + b, 5, '#ff5a50', (d > 0) === k ? 0.8 : 0.2); } else for (const d of [-1, 1]) glowDot(g, 18 + d * 3.6, 33.6 + b, 5, '#ff5a50', (d > 0) === k ? 0.8 : 0.2);
  },
};
const fenderP = (cv, x, y, r, a0, a1, m) => { cv.part({ ol: 'line' }); cv.stroke(arc(x, y, r, r, a0, a1, 14), 0.95, m, { n: [-0.2, -0.4] }); };

// ───────────── 出前バイク（丸い カブ・風よけ・ばねで ゆれる 岡持ち） ─────────────
const cubR = gloss('#e8562a'), udon = (cv, x, y, s) => { ball(cv, x, y + 1.6 * s, 3.4 * s, 2 * s, cloth6('#c83a3a')); ball(cv, x, y + 0.4 * s, 3.4 * s, 1.1 * s, cream, { ol: 'soft' }); ball(cv, x + 1 * s, y + 0.2 * s, 1 * s, 0.5 * s, cloth6('#4ab84a'), { ol: 'none' }); };
const delivery_bike = {
  dim: [92, 94], hopY: jig, crop: () => 35,
  paint(cv, v, l, S) {
    const b = jig(S), q = [0, -0.5, -1, -0.5, 0, 0.25][S.f];
    const boxS = (x, y) => { for (const [dx, k] of [[-3.6, 0], [3.6, 1]]) { cv.part({ ol: 'line', cast: false }); const P = []; for (let i = 0; i <= 12; i++) P.push([x + dx + Math.sin(i * 1.57) * 1.1, mix(y + 15, 31.6, i / 12)]); cv.stroke(P, 0.36, chrome); void k; } const id = plate(cv, rr(x - 7, y, 14, 15.4, 1), steel, { n: [-0.05, -0.05], tex: shine(cv, y, y + 15.4) }); for (const k of [5, 10]) seam(cv, id, [[x - 7, y + k], [x + 7, y + k]], 0.7); plate(cv, rr(x - 7.6, y - 0.6, 15.2, 2, 0.7), redG, { bw: 0.7 }); plate(cv, rr(x - 4.4, y + 5, 8.8, 5.6, 0.7), redG, { bw: 0.7 }); udon(cv, x, y + 6.4, 0.95); rod(cv, curve([[x - 3, y - 0.6], [x, y - 3], [x + 3, y - 0.6]], 4), 0.5, black); };
    if (v === 'side') {
      const F = [8, G - 7], R = [43.4, G - 7];
      if (l === 'back') { cv.home(0, b); rod(cv, [[38, 32], [52, 31.4]], 0.7, chrome); boxS(46.4, 14.6 + q); cv.home(0, b); plate(cv, shape([[29, 31], [35, 30], [44, 30.4], [44, 34], [30, 34.4]], 3), leather, { n: 'sphere' }); return; }
      cv.home(0, 0); wheel(cv, R[0], R[1], 7, S, { k: 'wire', m: chrome, tw: 1.7 }); wheel(cv, F[0], F[1], 7, S, { k: 'wire', m: chrome, tw: 1.7 }); cv.home(0, b); rod(cv, [[14.4, 28], F], 0.95, chrome); fenderP(cv, F[0], F[1], 7.9, 200, 335, cubR); fenderP(cv, R[0], R[1], 7.9, 190, 340, cubR);
      plate(cv, rr(23, 40, 11, 5.4, 1.6), steel, { bw: 1.2 }); ball(cv, 31, 42.6, 2.2, 2.2, chrome); rod(cv, [[30, 45], [46, 45.4], [52, 43.6]], [0.8, 1, 1.4], chrome);
      let id = cv.part({ ol: 'line' }); cv.poly(shape([[16, 28], [18.4, 27], [20.4, 32], [22, 38], [28, 39.4], [33, 35], [45, 34.4], [47, 37], [42, 40.6], [32, 42.4], [24, 42.8], [18, 40]], 4), cubR, { n: [-0.05, -0.05], tex: shine(cv, 27, 43) }); stripe(cv, id, curve([[22, 40.6], [31, 39.6], [36, 37.4], [46, 36.6]], 4), 0.6, cream);
      id = cv.part({ ol: 'line' }); cv.poly(shape([[13.6, 28], [16.4, 27.6], [19.6, 34], [20, 43], [17.4, 44.6], [15.4, 38]], 4), cream, { n: 'sphere' }); star(cv, 17.6, 37, 1.4, cubR);
      cv.part({ ol: 'line' }); cv.poly(shape([[11, 27], [12.4, 22.6], [17, 22], [18.6, 25.6], [16, 29], [12, 29]], 3), cubR, { n: 'sphere' }); headlamp(cv, 11.4, 25.6, 2.2, 2.3); lamp(cv, 12.4, 29, 2.2, 1.8, lampOr); rod(cv, curve([[15, 22.4], [18, 21.4], [22.4, 23.6]], 3), 0.5, chrome); rod(cv, [[20.2, 22.4], [22.8, 23.9]], 0.95, black); rod(cv, [[16, 22], [16.6, 17]], 0.34, chrome); ball(cv, 16.8, 15.8, 1.7, 1.7, chrome); lamp(cv, 48.6, 35, 1.9, 2.2, lampRed); return;
    }
    const cx = 18, back = v === 'back'; if (l === 'back') { cv.home(0, b); if (!back) { plate(cv, rr(cx - 8, 13 + q, 16, 16, 1), steel, { bw: 1.2 }); plate(cv, rr(cx - 8.6, 12.4 + q, 17.2, 2, 0.7), redG, { bw: 0.7 }); } else rod(cv, [[cx - 11.6, 26], [cx + 11.6, 26]], 0.6, chrome); return; }
    cv.home(0, 0); wheelF(cv, cx, G, 4, 14, S, { up: back }); cv.home(0, b);
    if (back) { plate(cv, rr(cx - 3, 36, 6, 8, 2.4), cubR, { bw: 1.2 }); lamp(cv, cx - 2, 36.6, 4, 2.4, lampRed); plate(cv, rr(cx - 3.6, 40.4, 7.2, 2.8, 0.4), white, { bw: 0.4 }); text(cv, cx - 2.6, 41.1, '8-08', '#2a7a4a'); boxS(cx, 17 + q); for (const d of [-1, 1]) lamp(cv, cx + d * 6 - 1, 36, 2, 1.8, lampOr); return; }
    for (const d of [-1, 1]) { rod(cv, [[cx + d * 2.8, 43], [cx + d * 2.6, 33]], 0.7, chrome); cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 3, 30], [cx + d * 8, 30.6], [cx + d * 10, 36], [cx + d * 9, 43], [cx + d * 5, 44], [cx + d * 3.4, 38]], 3), cream, { n: 'sphere' }); rod(cv, curve([[cx + d * 2, 26.4], [cx + d * 7, 25], [cx + d * 11, 27]], 4), 0.6, chrome); rod(cv, [[cx + d * 9, 25.8], [cx + d * 11.8, 27.4]], 1, black); rod(cv, [[cx + d * 8, 25.4], [cx + d * 9.6, 21.6]], 0.34, chrome); ball(cv, cx + d * 10, 20.4, 1.8, 1.8, chrome); lamp(cv, cx + d * 6.4 - 1.2, 29.4, 2.4, 1.8, lampOr); }
    plate(cv, rr(cx - 2.8, 34.6, 5.6, 6.6, 2.2), cubR, { bw: 1.1 }); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 5, 27], [cx, 25.4], [cx + 5, 27], [cx + 4.6, 32.6], [cx, 34.4], [cx - 4.6, 32.6]], 4), cubR, { n: 'sphere' }); headlamp(cv, cx, 29.6, 2.8, 2.7);
  },
  fx(g, v, S, l) { const b = jig(S); if (l === 'under') { if (v === 'side') exhaust(g, S, 53.4, 43.4, { r: 0.7, a: 0.65 }); return; } if (v === 'side') { beam(g, 9.4, 25.6 + b, 12, 3.2); exhaust(g, S, 46, 11, { n: 3, r: 0.6, dx: 5, dy: 6, a: 0.5 }); } else if (v === 'front') { gpoly(g, [[11.6, 26 + b], [12.6, 21 + b], [23.4, 21 + b], [24.4, 26 + b]], '#d8f0ff', 0.22); glowDot(g, 18, 29.6 + b, 5.4, '#fff2b0', 0.55); } },
};

// ───────────── キックボード（光る 車輪・ひらひら） ─────────────
const limeM = gloss('#3ac8d8');
const neon = (cv, x, y, r, S, m) => { ball(cv, x, y, r, r, rubber); ball(cv, x, y, r * 0.66, r * 0.66, m, { ol: 'soft', bias: 0.2 }); for (let i = 0; i < 3; i++) { const a = -S.t * TAU + (i * TAU) / 3; rod(cv, [[x, y], [x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6]], r * 0.12, white, { ol: 'none' }); } };
const kickboard = {
  step: true, dim: [76, 94], crop: () => 42,
  paint(cv, v, l, S) {
    cv.home(0, 0);
    if (v === 'side') {
      if (l === 'back') { neon(cv, 6, G - 3.6, 3.6, S, gem6('#ff5ab0')); neon(cv, 34.6, G - 3.6, 3.6, S, gem6('#ff5ab0')); const id = plate(cv, shape([[8, 45], [11, 44.2], [32, 44.2], [37.6, 42.6], [38.4, 44], [33, 47], [12, 47]], 3), limeM, { n: [-0.05, -0.05], tex: shine(cv, 42, 47) }); void id; plate(cv, rr(13, 43.6, 18, 1.3, 0.5), black, { bw: 0.4 }); rod(cv, [[8.4, 27.4], [6, 44]], 1.1, limeM); rod(cv, [[9.4, 21.6], [8.2, 30]], 0.7, chrome); fenderP(cv, 34.6, G - 3.6, 4.4, 230, 350, limeM); star(cv, 7.3, 36, 1.3, snow, { ol: 'none' }); return; }
      rod(cv, [[8.4, 22.4], [10.4, 21.4], [14.4, 22.6]], 0.55, chrome); rod(cv, [[11.8, 21.9], [14.8, 22.8]], 1, gem6('#ff5ab0')); headlamp(cv, 7, 24.4, 1.6, 1.6); for (const k of [0, 1]) { cv.part({ ol: 'soft', cast: false }); const w = wave(S.t, k * 0.2); cv.lock([15.2, 23.4], [18, 24 + k], [20.4, 25.6 + k * 1.4 + w], 0.6, 0.25, k ? gem6('#ffd84a') : gem6('#ff5ab0')); } return;
    }
    const cx = 18, back = v === 'back'; if (l === 'back') { if (back) rod(cv, [[cx - 9, 25], [cx + 9, 25]], 0.6, chrome); return; }
    wheelF(cv, cx, G, 2.4, 7, S, { up: back }); if (back) { plate(cv, rr(cx - 5.4, 44, 10.8, 2.8, 1), limeM, { bw: 0.8 }); plate(cv, rr(cx - 2, 42.4, 4, 3.6, 1), limeM, { bw: 0.7 }); ball(cv, cx, 45.4, 0.9, 0.8, lampRed); return; }
    plate(cv, rr(cx - 5.4, 43.6, 10.8, 2.8, 1), limeM, { bw: 0.8 }); rod(cv, [[cx, 43], [cx, 31]], 1.2, limeM); rod(cv, [[cx, 31], [cx, 25]], 0.75, chrome); rod(cv, [[cx - 9.4, 25.6], [cx, 24.6], [cx + 9.4, 25.6]], 0.6, chrome); for (const d of [-1, 1]) { rod(cv, [[cx + d * 7, 25.2], [cx + d * 10, 25.8]], 1.05, gem6('#ff5ab0')); cv.part({ ol: 'soft', cast: false }); cv.lock([cx + d * 10.4, 26.2], [cx + d * 11.6, 28.6], [cx + d * 11.4 + wave(S.t, d * 0.2), 31.4], 0.6, 0.25, gem6('#ffd84a')); } headlamp(cv, cx, 28, 1.9, 1.9); star(cv, cx, 36, 1.4, snow, { ol: 'none' });
  },
  fx(g, v, S, l) { if (l === 'under') { const c = '#ff8ad0'; for (const x of v === 'side' ? [6, 34.6] : [18]) g.ell(x, 49.6, 5, 1.2, c, 0.6, true); if (v === 'side') dust(g, S, 39, 49); return; } if (v === 'side') speedLines(g, S, [[38, 34, 6, 0], [40, 42, 7, 0.5]], '#e8ffff', 0.7); },
};

// ───────────── スケボー（後ろの ターボ・炎の もよう） ─────────────
const deckM = fineMat({ r: ['#6a1420', '#a02430', '#d83a3e', '#f46a5a', '#ffb09a', '#ffffff'], ln: '#3a0a14' });
const flameS = (cv, x, y, L, S, k = 0) => { const w = 1 + wave(S.t * 3, k) * 0.16; for (const [q, c] of [[1, '#2a8aff'], [0.74, '#5ad0ff'], [0.42, '#ffffff']]) { cv.part({ ol: q === 1 ? 'soft' : 'none', cast: false }); cv.poly(shape([[x, y - 1.4 * q], [x + L * 0.4 * q, y - 1.7 * q], [x + L * q * w, y], [x + L * 0.4 * q, y + 1.6 * q], [x, y + 1.3 * q]], 3), c === '#ffffff' ? snow : gem6(c), { n: 'sphere', bias: 0.2 }); } };
const skateboard = {
  dim: [94, 94], hopY: (S) => [0, -0.25, 0, -0.25, 0, 0][S.f], crop: () => 42,
  paint(cv, v, l, S) {
    cv.home(0, [0, -0.25, 0, -0.25, 0, 0][S.f]);
    if (v === 'side') {
      if (l === 'back') { const id = plate(cv, shape([[-1, 42.4], [1.4, 42.6], [6, 44.2], [33, 44.2], [38, 42.2], [40.4, 42.2], [38, 45], [32, 46], [7, 46], [1.4, 44.6]], 3), deckM, { n: [-0.05, -0.05], tex: shine(cv, 42, 46.4) }); for (const x of [9, 15, 21]) patch(cv, id, shape([[x, 47], [x + 1, 44.6], [x + 4, 45], [x + 2.6, 47]], 2), gem6('#ffd84a')); plate(cv, rr(5, 43.2, 28, 1.2, 0.5), black, { bw: 0.4 }); for (const x of [8, 31]) { plate(cv, [[x - 2.4, 45.6], [x + 2.4, 45.6], [x + 1.2, 47.6], [x - 1.2, 47.6]], steel, { bw: 0.5 }); neon(cv, x, G - 2.6, 2.6, S, gem6('#4ae0ff')); } return; }
      // ターボ
      plate(cv, rr(33, 37, 9.4, 6, 1.6), steel, { bw: 1.2 }); for (const x of [35, 37]) seam(cv, cv.cur, [[x, 37.4], [x, 42.6]], 0.6); plate(cv, [[41.6, 37.8], [46, 36.6], [46, 43.4], [41.6, 42.2]], chrome, { bw: 0.8 }); ball(cv, 37.6, 36.6, 1.3, 1, redG); flameS(cv, 46.4, 40, 8, S); star(cv, 39.8, 40, 1.4, gold); return;
    }
    const cx = 16, back = v === 'back'; if (l === 'back') { if (!back) flameS(cv, cx - 0.5, 0, 0.1, S); return; }
    plate(cv, shape([[cx - 7, 43], [cx, 42.2], [cx + 7, 43], [cx + 7.4, 45.6], [cx, 46.4], [cx - 7.4, 45.6]], 3), deckM, { bw: 0.9 }); for (const d of [-1, 1]) plate(cv, rr(cx + d * 5.4 - 1.6, 45, 3.2, 5, 1.3), gem6('#4ae0ff'), { bw: 0.8 }); star(cv, cx, 44.4, 1.5, gold);
    if (back) { ball(cv, cx, 40.4, 4.4, 4, chrome); ball(cv, cx, 40.4, 3.2, 2.9, iron, { ol: 'soft' }); ball(cv, cx, 40.4, 2.3 + (S.f % 2) * 0.3, 2.1 + (S.f % 2) * 0.3, gem6('#4ab8ff'), { ol: 'none', bias: 0.3 }); ball(cv, cx, 40.4, 1.1, 1, snow, { ol: 'none' }); }
  },
  fx(g, v, S, l) { if (l === 'under') { for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1; if (v === 'side') puff(g, 54 + p * 11, 41 - p * 5 + Math.sin(i * 2.2), 0.9 + p * 2.4, 0.75 * (1 - p)); else if (v === 'front') puff(g, 16 + Math.sin(i * 2) * 5, 42 - p * 8, 1 + p * 2, 0.6 * (1 - p)); } return; } if (v === 'side') { glowDot(g, 49, 40, 6, '#6ad0ff', 0.6); speedLines(g, S, [[44, 26, 8, 0], [46, 33, 9, 0.5], [40, 18, 7, 0.75]], '#ffffff', 0.8); } else if (v === 'back') { glowDot(g, 16, 40.4, 7, '#6ad0ff', 0.55); for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, 16 + (i - 1) * 4, 46 + p * 3, 0.8 + p * 1.6, 0.6 * (1 - p)); } } },
};

// ───────────── 一輪車 ─────────────
const uniY = gloss('#f0b428');
const unicycle = {
  step: true, dim: [72, 94], crop: () => 42,
  paint(cv, v, l, S) {
    const cx = 18, F = [cx, G - 9]; cv.home(0, 0);
    if (v === 'side') { if (l === 'back') { const a = -S.t * TAU, p = [cx - Math.cos(a) * 3.8, F[1] - Math.sin(a) * 3.8]; wheel(cv, F[0], F[1], 9, S, { k: 'wire', m: chrome, n: 12, tw: 1.5, sc: '#ff9ac0', sc2: '#ffffff', hub: uniY }); rod(cv, [F, p], 0.6, chrome); plate(cv, rr(p[0] - 2, p[1] - 0.6, 4, 1.3, 0.4), redG, { bw: 0.4 }); rod(cv, [[cx, 31], F], 1.1, uniY); rod(cv, [[cx, 34], [cx, 29]], 0.7, chrome); cv.part({ ol: 'line' }); cv.poly(shape([[cx - 6, 28.6], [cx - 3, 30], [cx + 2, 30], [cx + 6, 28.4], [cx + 5, 31.6], [cx, 32.6], [cx - 5, 31.4]], 3), redG, { n: 'sphere' }); return; } const a = -S.t * TAU, p = [cx + Math.cos(a) * 3.8, F[1] + Math.sin(a) * 3.8]; ball(cv, cx, F[1], 1.7, 1.7, uniY); rod(cv, [F, p], 0.6, chrome); plate(cv, rr(p[0] - 2, p[1] - 0.6, 4, 1.3, 0.4), redG, { bw: 0.4 }); return; }
    if (l === 'back') { cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4.6, 29], [cx, 28], [cx + 4.6, 29], [cx + 3, 33], [cx - 3, 33]], 3), redG, { n: 'sphere' }); return; }
    wheelF(cv, cx, G, 2.8, 18, S, { up: v === 'back' }); for (const d of [-1, 1]) { rod(cv, [[cx + d * 2.6, F[1]], [cx + d * 2.4, 33.6], [cx, 32]], 0.75, uniY); const y = F[1] + d * Math.sin(-S.t * TAU) * 3.8; rod(cv, [[cx + d * 2.8, F[1]], [cx + d * 3.4, y]], 0.5, chrome); plate(cv, rr(cx + d * 5.4 - 2, y - 0.6, 4, 1.4, 0.4), redG, { bw: 0.4 }); } if (v === 'back') { cv.part({ ol: 'line' }); cv.poly(shape([[cx - 4.6, 29.6], [cx, 28.4], [cx + 4.6, 29.6], [cx + 3, 33], [cx, 33.8], [cx - 3, 33]], 3), redG, { n: 'sphere' }); }
    star(cv, cx, 35.4, 1.2, gold);
  },
  fx(g, v, S, l) { if (l === 'over') { for (const d of [-1, 1]) if (S.f % 3 < 2) g.line(arc(18, 24, 17, 14, d > 0 ? -25 : 160, d > 0 ? 15 : 200, 6), '#ffffff', 0.6, 2); } else if (v === 'side') dust(g, S, 26, 49); },
};

// ───────────── ホッピング（星の 頭・大きな ばね） ─────────────
const HOP = [8, 6, 3, 2, 3, 6];
const pogo = {
  dim: [68, 100], ms: 84, hopY: (S) => HOP[S.f] - 8, crop: () => 42,
  paint(cv, v, l, S) {
    const y = HOP[S.f], cx = 16, foot = 58 - (8 - y) * 0.62, plateY = y + 39.6; cv.home(0, 0);
    if (l === 'back') { if (v !== 'back') { return; } rod(cv, [[cx, plateY], [cx, y + 21]], 1, yelM); rod(cv, [[cx - 8, y + 21], [cx + 8, y + 21]], 0.8, redG); return; }
    // ばね（じめんに つくと ちぢむ）
    rod(cv, [[cx, plateY], [cx, foot - 1]], 0.7, chrome); const n = 5, P = []; for (let i = 0; i <= n * 8; i++) P.push([cx + Math.sin(i * 0.785) * 3, mix(plateY + 1.4, foot - 2, i / (n * 8))]); cv.part({ ol: 'line', cast: false }); cv.stroke(P, 0.6, chrome);
    plate(cv, shape([[cx - 3, foot - 2.4], [cx + 3, foot - 2.4], [cx + 3.6, foot], [cx - 3.6, foot]], 2), redG, { bw: 0.8 }); plate(cv, rr(cx - 8, plateY - 0.4, 16, 2.2, 0.9), uniY, { bw: 0.8 }); for (const d of [-1, 1]) ball(cv, cx + d * 8, plateY + 0.7, 1.1, 1.1, redG);
    if (v !== 'back') { rod(cv, [[cx + (v === 'side' ? -6 : 0), plateY], [cx + (v === 'side' ? -7 : 0), y + 24]], 1, uniY); if (v === 'side') { rod(cv, [[cx - 7, y + 24.6], [cx - 4, y + 23.4], [cx - 1, y + 24.6]], 0.6, chrome); rod(cv, [[cx - 3.4, y + 23.8], [cx - 0.6, y + 24.8]], 0.95, redG); star(cv, cx - 7.2, y + 21.4, 2.9, starYB, { ol: 'line' }); } else { rod(cv, [[cx - 8.6, y + 24.6], [cx, y + 23.6], [cx + 8.6, y + 24.6]], 0.6, chrome); for (const d of [-1, 1]) rod(cv, [[cx + d * 6.4, y + 24.4], [cx + d * 9.4, y + 25]], 1, redG); star(cv, cx, y + 26, 3, starYB, { ol: 'line' }); } }
  },
  fx(g, v, S, l) { if (l === 'under') { const y = HOP[S.f]; g.ell(16, 57.6, 5 + (y - 2) * 0.5, 1.2, '#2a2040', 0.28, true); if (S.f === 0 || S.f === 1) for (const d of [-1, 1]) puff(g, 16 + d * (5 + S.f * 2.4), 57 - S.f * 0.6, 1.4 - S.f * 0.3, 0.7, ['#fff6e0', '#e8d8b8', '#b8a488']); return; } if (S.f >= 2 && S.f <= 3) for (const x of [8, 16, 24]) g.line([[x, 52], [x, 55.4]], '#ffffff', 0.7, 2); },
};
const yelM = uniY, starYB = fineMat({ r: ['#a86a1a', '#d89a2a', '#ffc83a', '#ffe27a', '#fff6c8', '#ffffff'], ln: '#5a3410' });

// ───────────── キャスターつきの いす（ゲーミング・光る ふち・おやつ） ─────────────
const rgbM = (S, k = 0) => gem6(['#ff5a7a', '#ffb03a', '#5ae08a', '#4ac0ff', '#a87aff', '#ff7ad8'][(S.f + k) % 6]);
const chairM = fineMat({ r: ['#0e0e18', '#1a1a28', '#2a2a3c', '#40405a', '#66668a', '#b8b8dc'], ln: '#08080e' });
const caster = (cv, cx, S, k = 1) => { rod(cv, [[cx, 41], [cx, 45.4]], 1.3, steel); for (const [d, y] of [[-12, 47], [12, 47], [-5, 48], [5, 48]]) { rod(cv, [[cx, 44.6], [cx + d * k, y - 1]], [1.1, 0.8], chairM); ball(cv, cx + d * k, G - 1.7, 1.7, 1.7, rubber); ball(cv, cx + d * k + Math.cos(-S.t * TAU) * 0.6, G - 1.7 + Math.sin(-S.t * TAU) * 0.6, 0.55, 0.55, steel, { ol: 'none' }); } };
const roll_chair = {
  dim: [72, 94], crop: () => 33,
  paint(cv, v, l, S) {
    cv.home(0, 0);
    if (v === 'side') {
      if (l === 'back') { caster(cv, 17, S); const id = plate(cv, shape([[22.6, 36], [23.4, 24], [24.6, 13], [27, 9.4], [30.4, 10], [31.4, 16], [30.4, 28], [28.4, 40], [22, 41]], 4), chairM, { n: [-0.1, -0.05], tex: shine(cv, 9, 41, 0.8) }); stripe(cv, id, curve([[29.4, 12], [29.4, 24], [26.6, 39]], 5), 0.7, rgbM(S)); plate(cv, rr(22.4, 12.4, 3.4, 5.4, 1.5), rgbM(S, 2), { bw: 0.9 }); return; }
      const id = plate(cv, shape([[5, 38], [8, 36.8], [25, 37], [28, 39], [26, 42], [8, 42.4]], 3), chairM, { bw: 1.2 }); stripe(cv, id, [[5, 40.6], [27, 40.6]], 0.44, rgbM(S, 1)); rod(cv, [[23, 38], [23, 31.6]], 0.9, steel); plate(cv, rr(11.4, 30, 14, 2.4, 1.1), chairM, { bw: 0.8 }); 
      // ゲームの コントローラと ポテチ
      plate(cv, shape([[6, 28.6], [12, 28.2], [13, 32], [11, 32.4], [9.4, 30.8], [7.4, 32.4], [5.4, 32]], 3), white, { bw: 0.8 }); ball(cv, 7.6, 29.8, 0.5, 0.5, redG, { ol: 'none' }); ball(cv, 11, 29.6, 0.5, 0.5, blueG, { ol: 'none' }); return;
    }
    const cx = 17, back = v === 'back';
    const seatB = () => { const id = plate(cv, shape([[cx - 11, 37], [cx - 12.6, 24], [cx - 12, 12], [cx - 7, 7.6], [cx, 6.8], [cx + 7, 7.6], [cx + 12, 12], [cx + 12.6, 24], [cx + 11, 37]], 4), chairM, { n: 'row', cx: 0.6, tex: shine(cv, 7, 38, 0.6) }); for (const d of [-1, 1]) stripe(cv, id, curve([[cx + d * 7.4, 8], [cx + d * 9.6, 20], [cx + d * 7.6, 37]], 5), 0.8, rgbM(S, d > 0 ? 0 : 3)); return id; };
    if (l === 'back') { if (!back) { caster(cv, cx, S); const id = seatB(); void id; for (const d of [-1, 1]) ball(cv, cx + d * 11.6, 13.4, 1.4, 1.4, rgbM(S, 2)); } else caster(cv, cx, S); return; }
    if (back) { const id = seatB(); star(cv, cx, 20, 4, rgbM(S, 1)); seam(cv, id, [[cx - 6, 29], [cx + 6, 29]], 0.6); text(cv, cx - 3.4, 30.6, 'GAME', '#d8d8ff'); plate(cv, rr(cx - 11, 36.6, 22, 4.6, 1.6), chairM, { bw: 1.2 }); for (const d of [-1, 1]) plate(cv, rr(cx + d * 13.4 - 1.6, 28.4, 3.2, 7, 1.3), chairM, { bw: 0.9 }); return; }
    const id = plate(cv, shape([[cx - 11.6, 37.4], [cx, 36.4], [cx + 11.6, 37.4], [cx + 11, 41.6], [cx, 42.4], [cx - 11, 41.6]], 3), chairM, { bw: 1.3 }); stripe(cv, id, [[cx - 11, 40], [cx + 11, 40]], 0.5, rgbM(S, 1)); for (const d of [-1, 1]) { rod(cv, [[cx + d * 13.4, 38], [cx + d * 13.4, 32]], 0.9, steel); plate(cv, rr(cx + d * 13.4 - 1.8, 29, 3.6, 4, 1.4), chairM, { bw: 0.9 }); } plate(cv, shape([[cx - 4.6, 31], [cx, 30.4], [cx + 4.6, 31], [cx + 5, 34.4], [cx + 3, 34.6], [cx + 1.6, 33], [cx - 1.6, 33], [cx - 3, 34.6], [cx - 5, 34.4]], 3), white, { bw: 0.8 }); ball(cv, cx - 2.8, 32, 0.5, 0.5, redG, { ol: 'none' }); ball(cv, cx + 2.8, 32, 0.5, 0.5, blueG, { ol: 'none' });
  },
  fx(g, v, S, l) { if (l === 'under') { const c = ['#ff5a7a', '#ffb03a', '#5ae08a', '#4ac0ff', '#a87aff', '#ff7ad8'][S.f % 6]; g.ell(17, 48, 14, 3.4, c, 0.4, true); if (v === 'side') { dust(g, S, 30, 49); } return; } if (v === 'side') speedLines(g, S, [[32, 22, 6, 0], [32, 34, 7, 0.5]], '#ffffff', 0.7); const p = S.t; if (v !== 'back') { gpoly(g, [[3, 24 - p * 8], [5, 24 - p * 8], [5, 26 - p * 8], [3, 26 - p * 8]], '#7ae0ff', 0.9 * Math.sin(p * Math.PI)); g.star(v === 'side' ? 1 : 32, 20 - p * 6, 1.6 * Math.sin(p * Math.PI) + 0.1, '#ffd84a'); } },
};

// ───────────── 大玉（サーカス・星と しま・転がる） ─────────────
const ballR = gloss('#e8383e'), ballB2 = gloss('#2a72e0'), ballY = gloss('#ffc82a');
const rollBall = (cv, cx, cy, r, S, side) => {
  cv.part({ ol: 'line' }); cv.ell(cx, cy, r, r, white); const id = cv.cur, u = S.t; // 6コマで もよう 1つぶん
  const n = 6; // たての 帯（ころがる むきに うごく）
  for (let i = -1; i < n; i++) { const p = ((i + u * (side ? 1 : 2)) / n) * 2 - 1, q = ((i + 0.5 + u * (side ? 1 : 2)) / n) * 2 - 1; if (q < -1 || p > 1) continue; const c = [ballR, ballB2, ballY][((i % 3) + 3) % 3]; const f = (t) => Math.sin(Math.max(-1, Math.min(1, t)) * Math.PI / 2) * r; const A = [], B = []; for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + (k / 10) * Math.PI, y = Math.sin(a) * r * 1.02, w = Math.cos(a); A.push(side ? [cx + f(p) * w, cy + y] : [cx + y, cy + f(p) * w]); B.unshift(side ? [cx + f(q) * w, cy + y] : [cx + y, cy + f(q) * w]); } cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly([...A, ...B], c, { n: 'sphere', sph: [cx, cy, r, r] }); }
  const ids = []; for (let k = id; k <= cv.cur; k++) ids.push(k); cv.part({ ol: 'soft', clip: ids, cast: false }); cv.poly(side ? [[cx - r, cy - 1.8], [cx + r, cy - 1.8], [cx + r, cy + 1.8], [cx - r, cy + 1.8]] : [[cx - 1.8, cy - r], [cx + 1.8, cy - r], [cx + 1.8, cy + r], [cx - 1.8, cy + r]], gold, { n: 'sphere', sph: [cx, cy, r, r] }); ids.push(cv.cur);
  for (let i = -1; i < 4; i++) { const p = ((i + u) / 3) * 2 - 1; if (Math.abs(p) > 0.86) continue; const X = side ? cx + Math.sin(p * Math.PI / 2) * r : cx, Y = side ? cy : cy + Math.sin(p * Math.PI / 2) * r; cv.part({ ol: 'soft', clip: ids, cast: false }); cv.poly(starP(X, Y, 1.7 * Math.cos(p * 1.2)), snow, { n: [0, -0.2] }); }
  cv.glaze(cx - r * 0.4, cy - r * 0.45, r * 0.3, r * 0.22, '#ffffff', 0.6);
};
const starP = (x, y, r) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, R = i % 2 ? r * 0.45 : r; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; });
const big_ball = {
  dim: [80, 98], crop: () => 42, run: true, hopY: () => 0,
  paint(cv, v, l, S) { cv.home(0, 0); if (l === 'back') return; rollBall(cv, 18, G - 10.4, 10.4, S, v === 'side'); },
  fx(g, v, S, l) {
    if (l === 'under') { if (v === 'side') dust(g, S, 28, 49); return; }
    // ジャグリングの 玉・紙ふぶき
    for (let i = 0; i < 3; i++) { const a = (S.t + i / 3) * TAU, x = 18 + Math.cos(a) * 17, y = -8 + Math.sin(a) * 5 - 4, c = ['#ff5a6a', '#ffd84a', '#5ac8ff'][i]; if (Math.sin(a) > 0.2 && v !== 'back') continue; g.ell(x, y, 1.9, 1.9, '#2a1a3a', 0.9); g.ell(x, y, 1.6, 1.6, c, 1); g.ell(x - 0.5, y - 0.5, 0.5, 0.5, '#ffffff', 0.9); }
    for (let i = 0; i < 7; i++) { const p = (S.t + i * 0.31) % 1; g.ell(-3 + ((i * 13) % 42), -4 + p * 48, 0.65, 0.45, ['#ff6a7a', '#ffe06a', '#7ad8ff', '#a8f08a'][i % 4], 0.95 * Math.sin(p * Math.PI)); }
  },
};

// ───────────── 大きな 買い物カート（あみ・ふうせん・たくさんの 品物） ─────────────
const mesh = (cv, P, m, nx, ny) => { const [a, b, c, d] = P, L = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t)]; for (let i = 1; i < nx; i++) rod(cv, [L(a, b, i / nx), L(d, c, i / nx)], 0.2, m, { ol: 'none' }); for (let i = 1; i < ny; i++) rod(cv, [L(a, d, i / ny), L(b, c, i / ny)], 0.2, m, { ol: 'none' }); rod(cv, [a, b, c, d, a], 0.6, m); };
const balloon = (cv, x, y, r, m, S, k, to) => { const w = wave(S.t, k) * 0.7; cv.part({ ol: 'none', cast: false }); rod(cv, curve([[x + w, y + r], [mix(x, to[0], 0.4) + w * 0.4, mix(y, to[1], 0.6)], to], 4), 0.14, white, { ol: 'none' }); cv.part({ ol: 'line' }); cv.poly(shape([[x + w, y - r], [x + w + r * 0.9, y - r * 0.3], [x + w + r * 0.6, y + r * 0.6], [x + w, y + r * 1.15], [x + w - r * 0.6, y + r * 0.6], [x + w - r * 0.9, y - r * 0.3]], 4), m, { n: 'sphere' }); };
const goods = (cv, x, y) => { plate(cv, rr(x, y - 7, 5.4, 8, 0.6), gloss('#ffb03a'), { bw: 0.7 }); star(cv, x + 2.7, y - 3.4, 1.4, snow, { ol: 'none' }); };
const milk = (cv, x, y) => { plate(cv, [[x, y], [x, y - 6], [x + 2.2, y - 8.4], [x + 4.4, y - 6], [x + 4.4, y]], white, { bw: 0.7 }); plate(cv, rr(x + 0.5, y - 4.6, 3.4, 2.2, 0.3), blueG, { bw: 0.3 }); };
const big_cart = {
  dim: [84, 98], hopY: jig, crop: () => 37,
  paint(cv, v, l, S) {
    const b = jig(S); cv.home(0, b);
    if (v === 'side') {
      if (l === 'back') { mesh(cv, [[1.4, 24.6], [43, 22.6], [40, 38], [5, 38]], steel, 9, 4); goods(cv, 6, 33); milk(cv, 32, 32); balloon(cv, 47, 2, 3.6, gem6('#ff5a7a'), S, 0, [44, 20]); balloon(cv, 40, -3, 3.4, gem6('#4ac0ff'), S, 0.3, [44, 20]); return; }
      for (const x of [9, 38]) { cv.home(0, 0); rod(cv, [[x, 43], [x, 46]], 0.7, chrome); wheel(cv, x, G - 2.8, 2.8, S, { k: 'disc', n: 3, m: redG }); cv.home(0, b); }
      rod(cv, [[43.6, 22], [41, 41], [36, 43.6], [8, 43.6]], 0.8, chrome); rod(cv, [[4.6, 37], [9, 43.4]], 0.7, chrome); mesh(cv, [[0.6, 26], [43.4, 23.6], [40.4, 39.4], [4.6, 39.4]], chrome, 11, 4); rod(cv, [[43, 23.6], [47, 20.4], [49.6, 19.4]], 0.7, chrome); rod(cv, [[46.4, 20.6], [50.4, 19]], 1.3, redG); plate(cv, rr(14, 29.6, 14, 6.4, 0.8), redG, { bw: 0.8 }); text(cv, 17.4, 31.6, 'SALE', '#ffffff', 1); star(cv, 25.6, 32.8, 1.4, starYB, { ol: 'none' });
      ball(cv, 5, 25, 2, 1.9, gem6('#e8483a')); rod(cv, [[34, 24.6], [38.6, 17.4]], [1.3, 1], cloth6('#d89a4a')); return;
    }
    const cx = 18, back = v === 'back'; if (l === 'back') { mesh(cv, [[cx - 14, 22], [cx + 14, 22], [cx + 12, 34], [cx - 12, 34]], steel, 8, 3); goods(cv, cx - 13, 30); milk(cv, cx + 8.4, 30); balloon(cv, cx + 14, 1, 3.6, gem6('#ff5a7a'), S, 0, [cx + 13, 20]); balloon(cv, cx - 14, -1, 3.4, gem6('#4ac0ff'), S, 0.3, [cx - 13, 20]); return; }
    cv.home(0, 0); for (const d of [-1, 1]) { rod(cv, [[cx + d * 13, 42], [cx + d * 13, 45]], 0.7, chrome); wheelF(cv, cx + d * 13, G, 2.6, 5.6, S, { up: back, m: rubber }); } cv.home(0, b);
    mesh(cv, [[cx - 17, 24.4], [cx + 17, 24.4], [cx + 14.4, 42], [cx - 14.4, 42]], chrome, 9, 5); plate(cv, rr(cx - 8, 29.6, 16, 7, 0.9), redG, { bw: 0.9 }); text(cv, cx - 7, 31.4, 'SALE', '#ffffff', 2); if (back) { for (const d of [-1, 1]) rod(cv, [[cx + d * 14, 24.4], [cx + d * 14, 21.4]], 0.7, chrome); rod(cv, [[cx - 15.6, 21], [cx + 15.6, 21]], 1.4, redG); } else { ball(cv, cx - 12.6, 23.4, 2, 1.9, gem6('#e8483a')); ball(cv, cx - 9.4, 23.8, 1.7, 1.5, gem6('#8ad84a')); }
  },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') dust(g, S, 44, 49); return; } sparkles(g, S, v === 'side' ? [[2, 22, 1.6], [30, 28, 1.6, 0.5]] : [[4, 26, 1.6], [32, 38, 1.6, 0.5]], ['#ffffff']); },
};

export const CARTS = { police_bike, delivery_bike, kickboard, skateboard, unicycle, pogo, roll_chair, big_ball, big_cart };
void [at, eye, sh, box, board, glass, glassDk, inside, red, lampBl, crest, INK, wood, awning, flag, rivets];
