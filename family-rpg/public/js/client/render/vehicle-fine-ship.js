// 海の 船 4つ（しおかぜ号・砂の船・星の船・家族の船）と 馬車の こまかい 絵。人は のらない（乗ると 船だけに なる）
//   大きさは 今の 絵と おなじ: 船 60×52 マス、馬車 よこ 63×41・前と 後ろ 35×52 マス
import { shape, curve, cloudBank, lock } from './vehicle-fine-kit.js';
import {
  gloss, pitch, snow, white, gold, steel, iron, wood, board, leather, inside, lampOn, cloth6, gem6, fineMat, mix, TAU, crest, wave,
  bandY, bandX, rr, plate, rod, ball, stripe, patch, seam, star, wheel, wheelF, arc, flag,
  gpoly, puff, glowDot, sparkles,
} from './vehicle-fine-machine.js';
import { pirateMark } from './vehicle-fine-wagon.js';
import { HORSES } from './vehicle-fine-list-horse.js';

const shine = (cv, y0, y1, k = 1) => bandY(cv, [[y0, 0.2 * k], [mix(y0, y1, 0.14), 0], [mix(y0, y1, 0.55), -0.16], [y1, -0.5 * k]]);
const hullA = fineMat({ r: ['#3a1c10', '#5e301a', '#8a4c28', '#b06c3c', '#d29a5e', '#f4d09a'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#260f08' }), hullS = fineMat({ r: ['#4a2c18', '#74482a', '#a26c40', '#c8925a', '#e6bc84', '#fff0c8'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#30190c' }), hullG = fineMat({ r: ['#5e4420', '#92703a', '#c8a45c', '#ecd08c', '#fff2c4', '#ffffff'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#3c2a12' }), hullF = fineMat({ r: ['#42200f', '#6e3a1c', '#9c5a30', '#c67e48', '#e6ac70', '#ffe0b0'], th: [-0.34, 0, 0.34, 0.68, 0.92], ln: '#2a1208' });
const cloth = fineMat({ r: ['#8a86a4', '#b4b2cc', '#d8d8ea', '#f4f4fc', '#ffffff', '#ffffff'], th: [-0.45, -0.15, 0.16, 0.5, 0.85], ln: '#4a4866' }), sandC = fineMat({ r: ['#9a7a58', '#c0a27a', '#e0c89c', '#f8e8c4', '#fff8e4', '#ffffff'], th: [-0.45, -0.15, 0.16, 0.52, 0.86], ln: '#5a4028' });
const redF = cloth6('#d83a40'), SEVEN = ['#ff6a7a', '#ffa850', '#ffe45e', '#6ade84', '#5ab8ff', '#8a8aff', '#d088ff'].map((c) => cloth6(c));
const starM = fineMat({ r: ['#b87420', '#e0a838', '#ffd860', '#ffeb9a', '#fffbe0', '#ffffff'], th: [-0.5, -0.12, 0.34, 0.74, 0.92], ln: '#5a3a18' });
const bob = (S) => wave(S.t, 0) * 0.8;
const mastFlag = (cv, x, y, S, m, mark) => { flag(cv, x, y, 9, 5, m, S, { amp: 0.9 }); if (mark) star(cv, x + 3.6, y + 2.5 + wave(S.t, -0.2) * 0.4, 1.3, mark, { ol: 'none' }); };

function ship(o) {
  const dir = (cv, v, S) => {
    const b = bob(S), w = wave(S.t, 0.15); cv.home(0, b);
    if (v === 'side') {
      rod(cv, [[31, 34], [31, 3]], 1.1, o.mast); rod(cv, [[31, 5], [5, 29]], 0.16, pitch, { ol: 'none' }); rod(cv, [[31, 6], [53, 31]], 0.16, pitch, { ol: 'none' });
      // 三角の 前の 帆・大きな 帆
      { const id = cv.part({ ol: 'line' }); cv.poly([[29, 8], ...curve([[29, 8], [17 - w * 0.6, 20], [6, 28.4]], 6), ...curve([[6, 28.4], [18, 28.6 + w * 0.4], [28.6, 27]], 5)], o.sail, { n: 'sphere' }); o.jib?.(cv, id); }
      const id = cv.part({ ol: 'line' }); cv.poly([...curve([[30, 7.6], [28 - w * 0.8, 17], [30.4, 28.6]], 6), ...curve([[30.4, 28.6], [40, 30 + w * 0.4], [49, 27.6]], 5), ...curve([[49, 27.6], [47.6 - w * 0.8, 16], [43, 8.6]], 6), ...curve([[43, 8.6], [36, 7.4], [30, 7.6]], 4)], o.sail, { n: 'sphere' }); o.main(cv, id, 39.4 - w * 0.5, 18.6, 1); rod(cv, [[28.6, 7.4], [44.4, 8.4]], 0.7, o.mast); rod(cv, [[28.6, 29], [50, 28]], 0.7, o.mast); mastFlag(cv, 31, 2.4, S, o.flag, o.fm);
      // 船体
      const h = cv.part({ ol: 'line' }); cv.poly(shape([[1.6, 27.6], [8, 31.4], [20, 33.4], [38, 33.6], [44, 32.6], [45.4, 28.4], [57, 27.2], [58.4, 29], [55.6, 40], [50, 45.4], [12, 45.4], [6, 39]], 4), o.hull, { n: [-0.05, -0.05], tex: shine(cv, 28, 46) }); for (const y of [38.6, 41.8]) seam(cv, h, [[0, y], [60, y]], 0.5); o.band(cv, h, curve([[2, 29.6], [10, 33.6], [22, 35.4], [40, 35.6], [46, 34.4], [58, 31.4]], 5)); rod(cv, curve([[1.4, 27.6], [8, 31.4], [20, 33.4], [38, 33.6], [44, 32.6]], 4), 0.62, o.rail); rod(cv, [[45, 28], [58, 26.8]], 0.62, o.rail); for (const x of [47, 51, 55]) { rod(cv, [[x, 28], [x, 24.6]], 0.34, o.rail); } rod(cv, [[46, 24.6], [57.4, 23.6]], 0.44, o.rail);
      for (const x of o.ports || [18, 27, 36]) { ball(cv, x, 39, 1.9, 1.9, gold); ball(cv, x, 39, 1.2, 1.2, o.glow || gem6('#8ad8ff'), { ol: 'none' }); } plate(cv, rr(48.4, 30.8, 5, 4, 0.8), gold, { bw: 0.6 }); plate(cv, rr(49.1, 31.5, 3.6, 2.6, 0.5), lampOn, { ol: 'soft', bw: 0.5 }); o.nose(cv, S); o.side?.(cv, S, h); return;
    }
    const cx = 30, back = v === 'back'; rod(cv, [[cx, 34], [cx, 3]], 1.1, o.mast);
    const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 15, 7.6], [cx, 7], [cx + 15, 7.6], [cx + 18.4, 17], [cx + 17, 27.4], [cx, 29.6 + w * 0.6], [cx - 17, 27.4], [cx - 18.4, 17]], 4), o.sail, { n: 'sphere', bias: back ? -0.1 : 0 }); o.main(cv, id, cx, 17.6, back ? 0 : 1.25, true); rod(cv, [[cx - 16.4, 7.4], [cx + 16.4, 7.4]], 0.75, o.mast); mastFlag(cv, cx, 2.2, S, o.flag, o.fm); for (const d of [-1, 1]) rod(cv, [[cx + d * 16, 28], [cx + d * 13, 32]], 0.18, pitch, { ol: 'none' });
    const h = cv.part({ ol: 'line' }); if (back) { cv.poly(shape([[cx - 14.6, 28.6], [cx, 27.2], [cx + 14.6, 28.6], [cx + 14, 38], [cx + 10, 45.4], [cx - 10, 45.4], [cx - 14, 38]], 4), o.hull, { n: 'row', cx: 0.6, tex: shine(cv, 27, 46) }); for (const y of [38, 41.6]) seam(cv, h, [[0, y], [60, y]], 0.5); o.band(cv, h, curve([[cx - 16, 36.6], [cx, 37.4], [cx + 16, 36.6]], 5)); for (const d of [-1, 1]) { plate(cv, rr(cx + d * 6.6 - 3, 30.4, 6, 5, 0.9), gold, { bw: 0.6 }); plate(cv, rr(cx + d * 6.6 - 2.2, 31.2, 4.4, 3.4, 0.6), lampOn, { ol: 'soft', bw: 0.5 }); } rod(cv, curve([[cx - 15, 28.4], [cx, 27], [cx + 15, 28.4]], 4), 0.7, o.rail); plate(cv, rr(cx - 1.3, 35, 2.6, 10.6, 0.6), o.hull, { bw: 0.6 }); o.stern?.(cv, S, cx); } else { cv.poly(shape([[cx - 15.6, 28.6], [cx - 8, 31.6], [cx, 32.6], [cx + 8, 31.6], [cx + 15.6, 28.6], [cx + 13, 38], [cx + 6, 45], [cx, 46.6], [cx - 6, 45], [cx - 13, 38]], 4), o.hull, { n: 'row', cx: 0.8, tex: shine(cv, 28, 46) }); for (const y of [38, 41.4]) seam(cv, h, [[0, y], [60, y]], 0.5); o.band(cv, h, curve([[cx - 16, 31], [cx - 8, 34], [cx, 35], [cx + 8, 34], [cx + 16, 31]], 5)); rod(cv, curve([[cx - 16, 28.6], [cx - 8, 31.8], [cx, 32.8], [cx + 8, 31.8], [cx + 16, 28.6]], 5), 0.7, o.rail); for (const d of [-1, 1]) { ball(cv, cx + d * 8, 37.4, 1.8, 1.8, gold); ball(cv, cx + d * 8, 37.4, 1.1, 1.1, o.glow || gem6('#8ad8ff'), { ol: 'none' }); } o.bow(cv, S, cx); }
    o.end?.(cv, S, cx, back);
  };
  return {
    size: [60, 52], dim: [92, 86], ms: 180, noBlink: true, noRider: true, seat: () => [0, 0],
    paint(cv, v, l, S) { if (l === 'front') dir(cv, v, S); else o.under?.(cv, v, S); },
    fx(g, v, S, l) { o.fx(g, v, S, l, bob(S)); },
  };
}
// 波: 船の まわりの 白い あわ と 後ろの 引き波
const foam = (c1 = '#ffffff', c2 = '#bfe6ff') => (g, v, S, l) => {
  if (l === 'under') { const cx = v === 'side' ? 31 : 30; for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; g.line(arc(cx, 46, (v === 'side' ? 24 : 13) + p * 9, 2 + p * 1.8, 0, 360, 44), c1, 0.7 * (1 - p), 2); } return; }
  if (v === 'side') { for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.23) % 1, x = 5 + i * 6; g.ell(x + p * 4, 45.6 - Math.sin(p * Math.PI) * 1.6, 2.6 - (i % 3) * 0.4, 1.5, c1, 0.9); g.ell(x + p * 4 + 0.6, 46.6, 2.2, 1, c2, 0.8); } for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; g.ell(3 - p * 5, 43 - Math.sin(p * Math.PI) * 5, 1.1 * (1 - p) + 0.3, 1.1 * (1 - p) + 0.3, c1, 0.95 * (1 - p)); } } else for (const d of [-1, 1]) for (let i = 0; i < 5; i++) { const p = (S.t + i / 5) % 1; g.ell(30 + d * (3 + i * 2.6 + p * 3), 46 - (i * 0.7) - Math.sin(p * Math.PI) * 1.8, 2 - i * 0.16, 1.3, c1, 0.9); }
};
// しおかぜ号: 白い 帆に 金の 星・白い 帯・赤い 旗
const shio = ship({
  hull: hullA, sail: cloth, mast: wood, flag: redF, fm: snow, rail: gold, band: (cv, h, P) => { stripe(cv, h, P.map(([x, y]) => [x, y + 0.6]), 1.1, white); stripe(cv, h, P.map(([x, y]) => [x, y + 2.2]), 0.3, gold); },
  main(cv, id, x, y, s) { stripe(cv, id, [[x - 24, y + 7.4], [x + 24, y + 7]], 0.9, cloth6('#3a78c8')); if (s) star(cv, x, y - 1.4, 5 * s, starM); },
  nose(cv) { rod(cv, [[4, 30], [-5, 24.6]], [1, 0.6], wood); lock(cv, [3, 31], [-1.6, 31], [-3.6, 26.6], 1.7, gold, { tip: 0.4, ol: 'line' }); star(cv, -5, 24.4, 2, starM); },
  bow(cv, S, cx) { rod(cv, [[cx, 34], [cx, 46]], 0.8, wood); star(cv, cx, 35.4, 3.4, starM); }, stern(cv, S, cx) { star(cv, cx, 40.6, 2.2, starM); }, fx: foam(),
});
// 砂の船 すなかぜ号: すべり木・砂色の 帆に 赤い 帯と 星の しるし・砂けむり
const sand = ship({
  hull: hullS, sail: sandC, mast: board, flag: pitch, fm: starM, rail: board, ports: [18, 27, 36], glow: pitch, band: (cv, h, P) => stripe(cv, h, P.map(([x, y]) => [x, y + 0.8]), 1.3, redF),
  main(cv, id, x, y, s) { stripe(cv, id, [[x - 24, y + 6.6], [x + 24, y + 6.2]], 1.5, redF); stripe(cv, id, [[x - 24, y - 8], [x + 24, y - 8]], 0.7, redF); if (s) pirateMark(cv, id, x, y - 1.6, 1.5 * s); }, jib(cv, id) { stripe(cv, id, [[4, 25], [32, 22.6]], 1.1, redF); },
  under(cv, v, S) { cv.home(0, bob(S) * 0.4); if (v !== 'side') for (const d of [-1, 1]) { rod(cv, [[30 + d * 9, 40], [30 + d * 10.4, 47]], 0.9, board); } },
  nose(cv) { rod(cv, [[4, 30], [-5, 25.4]], [1, 0.6], board); lock(cv, [3, 31.4], [-2, 32], [-5, 27.6], 1.8, sandC, { tip: 0.2, ol: 'line' }); lock(cv, [3, 33], [-1.6, 34.4], [-5, 31], 1.4, sandC, { tip: 0.2, ol: 'line' }); },
  side(cv) { for (const x of [14, 28, 44]) rod(cv, [[x, 45], [x - 1, 48]], 0.9, board); rod(cv, curve([[-4, 41.4], [0, 46.6], [8, 48.6], [30, 48.8], [54, 48.6]], 6), 1.1, steel); },
  bow(cv, S, cx) { rod(cv, [[cx, 34], [cx, 46]], 0.8, board); for (const d of [-1, 1]) lock(cv, [cx + d * 2, 38], [cx + d * 6, 36], [cx + d * 7, 31], 1.6, sandC, { tip: 0.2, ol: 'line' }); pirateMark(cv, null, cx, 37.6, 1.15); },
  end(cv, S, cx, back) { for (const d of [-1, 1]) { rod(cv, [[cx + d * 11, 48.6], [cx + d * (back ? 10.6 : 11.6), back ? 46 : 43]], 1.3, steel); } },
  fx(g, v, S, l) { const C = ['#fff2d0', '#f0d49c', '#c8a468']; if (l === 'under') { for (let i = 0; i < 6; i++) { const p = (S.t + i / 6) % 1; if (v === 'side') puff(g, 40 + p * 22, 47.6 - p * 7 + Math.sin(i * 2) * 1.4, 1.6 + p * 3.4, 0.8 * (1 - p), C); else puff(g, 30 + ((i % 2) * 2 - 1) * (12 + p * 9), 47 - p * 7, 1.4 + p * 2.8, 0.8 * (1 - p), C); } return; } if (v === 'side') for (let i = 0; i < 7; i++) { const p = (S.t + i * 0.27) % 1; puff(g, 4 + i * 8 + p * 5, 48.6 - Math.sin(p * Math.PI) * 1.8, 1.2, 0.75, C); } else for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, 30 + d * (12 + p * 5), 48 - p * 3, 1 + p, 0.8 * (1 - p), C); } },
});
// 星の船: 7色の 光の 帆・金の 船体・星の 粉
const seven = (cv, id, x0, x1, y0, y1) => { const h = (y1 - y0) / 7; SEVEN.forEach((m, i) => patch(cv, id, [[x0, y0 + h * i], [x1, y0 + h * i - 0.6], [x1, y0 + h * (i + 1) - 0.6], [x0, y0 + h * (i + 1)]], m, { n: [0, 0], tex: bandX(cv, [[x0, 0.12], [mix(x0, x1, 0.35), 0], [mix(x0, x1, 0.6), 0.16], [x1, -0.25]]) })); };
const starShip = ship({
  hull: hullG, sail: cloth, mast: gold, flag: gem6('#ffe27a'), fm: snow, rail: starM, glow: gem6('#fff0a0'), ports: [18, 27, 36], band: (cv, h, P) => { stripe(cv, h, P.map(([x, y]) => [x, y + 0.6]), 0.8, cloth6('#4a5ad8')); stripe(cv, h, P.map(([x, y]) => [x, y + 1.8]), 0.26, snow); },
  main(cv, id, x, y, s, end) { seven(cv, id, x - 24, x + 24, end ? 7 : 7.4, end ? 30 : 30); if (s) { star(cv, x, y - 1, 5.4 * s, starM); } else star(cv, x, y - 1, 5, snow); }, jib(cv, id) { seven(cv, id, 2, 32, 8, 29); },
  nose(cv, S) { rod(cv, [[4, 30], [-3, 25]], [1, 0.6], gold); star(cv, -4.4, 23.6, 4 + wave(S.t) * 0.3, starM); }, bow(cv, S, cx) { rod(cv, [[cx, 34], [cx, 46]], 0.8, gold); star(cv, cx, 36.6, 4.4 + wave(S.t) * 0.3, starM); }, stern(cv, S, cx) { star(cv, cx, 40.6, 2.8, starM); },
  fx(g, v, S, l, b) { const cx = v === 'side' ? 31 : 30; if (l === 'under') { g.ell(cx, 24 + b, 32, 24, '#fff0b0', 0.3, true); if (v === 'side') ['#ff8a9a', '#ffd86a', '#8af0a0', '#7ac8ff', '#d0a0ff'].forEach((c, i) => g.line(curve([[46, 42 + i * 1.1], [58, 42.4 + i * 1.2 + wave(S.t, i * 0.1)], [74, 40 + i * 1.6 + wave(S.t, i * 0.1 + 0.3) * 2]], 6), c, 0.6, 4)); return; } for (let i = 0; i < 12; i++) { const p = (S.t + i * 0.27) % 1; g.star(v === 'side' ? 2 + ((i * 13) % 60) + p * 7 : 10 + ((i * 13) % 42), 46 - ((i * 5) % 9) + p * 2, 2 * Math.sin(p * Math.PI) + 0.1, ['#ffffff', '#ffe27a', '#a8d8ff', '#ffc0ec'][i % 4]); } sparkles(g, S, [[cx - 12, 12, 2], [cx + 14, 20, 2, 0.4]], ['#ffffff']); },
});
// 家族の船: 茶色の 船体に 金の すじ・星の 帆・赤い 旗・小さな 家の 部屋と 花
const family = ship({
  hull: hullF, sail: cloth, mast: wood, flag: redF, fm: starM, rail: white, ports: [15, 23, 31], glow: gem6('#ffe08a'), band: (cv, h, P) => stripe(cv, h, P.map(([x, y]) => [x, y + 0.8]), 0.9, gold),
  main(cv, id, x, y, s, end) { patch(cv, id, [[x - 24, y + 4.6], [x + 24, y + 4.2], [x + 24, y + 14], [x - 24, y + 14]], cloth6('#f0a03c'), { n: [0, 0], tex: bandX(cv, [[x - 14, 0.1], [x, 0], [x + 14, -0.3]]) }); if (s) { for (const [dx, dy, r] of [[0, -3, 4], [-6.4, 1, 2.2], [6, 0.6, 2.2], [-2.6, 3.4, 1.5], [3, 3.4, 1.5]]) star(cv, x + dx * s, y + dy * s, r * s, starM); } void end; },
  nose(cv, S) { rod(cv, [[4, 30], [-4.6, 25]], [1, 0.6], wood); ball(cv, -5, 24.6, 1.7, 1.7, gold); star(cv, 1, 32, 2.6, starM); void S; },
  side(cv, S) { // 部屋（赤い 屋根）・洗たく物・花の はこ
    plate(cv, rr(46.4, 17.6, 10.6, 8.6, 0.6), white, { bw: 0.8 }); plate(cv, [[44.4, 18.4], [48.4, 13.4], [56, 13.4], [59, 18.4]], redF, { bw: 0.9 }); plate(cv, rr(48, 20, 3.4, 3.6, 0.6), lampOn, { bw: 0.6 }); plate(cv, rr(53, 20.4, 2.8, 6, 0.5), wood, { bw: 0.6 }); plate(cv, rr(54.4, 11, 2, 3.4, 0.4), board, { bw: 0.5 }); for (const [x, c] of [[46.6, '#ff6a9a'], [49, '#ffd84a'], [51.4, '#ff8a5a']]) { ball(cv, x, 35.6, 1.1, 1, gem6(c), { ol: 'soft' }); } plate(cv, rr(45.4, 36.2, 7.4, 1.8, 0.5), wood, { bw: 0.5 }); { const b = ball(cv, 41.4, 38.6, 2.6, 2.6, redF); for (const a of [0, 90, 180, 270]) { cv.part({ ol: 'none', clip: b, cast: false }); cv.stroke(arc(41.4, 38.6, 2, 2, a + S.t * 0, a + 40, 4), 0.7, white, { n: [-0.1, -0.2] }); } ball(cv, 41.4, 38.6, 1.2, 1.2, hullF, { ol: 'soft' }); } },
  bow(cv, S, cx) { rod(cv, [[cx, 34], [cx, 46]], 0.8, wood); crest(cv, cx, 37, 1.7, cloth6('#28489c')); }, stern(cv, S, cx) { crest(cv, cx, 40.6, 1.2, cloth6('#28489c')); }, fx(g, v, S, l, b) { foam()(g, v, S, l); if (l === 'over' && v === 'side') for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1; puff(g, 55.6 + p * 6, 10 - p * 7 + b, 0.7 + p * 1.5, 0.7 * (1 - p)); } },
});

// ───────────── 馬車（ほろ馬車と 馬） ─────────────
const cover = fineMat({ r: ['#a89070', '#cbb490', '#e8d8b4', '#faf0d6', '#ffffff', '#ffffff'], th: [-0.5, -0.18, 0.14, 0.5, 0.85], ln: '#5c4630' }), WG = 38;
const horseIn = (cv, view, S, k, px, py, tx, ty) => { // 馬の 絵を ちぢめて おく: (px, py) が (tx, ty) に くる
  const T = { ax: tx - px * k, ay: ty - py * k, sx: k, sy: k, r: k, top: null }, home = cv.home; cv.home = () => { cv.ox = 16; cv.oy = 20; }; cv.home(); cv.T = T; for (const l of ['back', 'front']) HORSES.horse.paint(cv, view, l, S); cv.T = null; cv.home = home; };
const wagon = {
  size: (v) => (v === 'side' ? [63, 41] : [35, 52]), dim: [96, 82], ms: 80, noBlink: true, noRider: true, seat: () => [0, 0],
  paint(cv, v, l, S) {
    if (l === 'back') return; const b = [0, -0.25, 0, -0.25, 0, 0][S.f % 6];
    if (v === 'side') {
      cv.home(0, 0); wheel(cv, 36, WG - 5.4, 5.4, S, { k: 'wood', n: 8, m: board, sm: board, gap: inside, tire: board, hub: iron, rim: 0.84 }); cv.home(0, b);
      // ほろ
      const id = cv.part({ ol: 'line' }); cv.poly(shape([[29, 24], [27.4, 12], [30, 4.6], [38, 2], [50, 2.4], [58, 4], [61, 10], [60, 24]], 5), cover, { n: 'sphere', sph: [42, 16, 20, 17] }); for (const [x, q] of [[36, 0], [44.6, 0.2], [53, 0.4]]) { const P = curve([[x - 0.6, 1.6], [x - 1 + wave(S.t, q) * 0.2, 12], [x, 25]], 5); seam(cv, id, P, 0.6, 0.22); cv.crease(P.map(([a, c]) => [a + 2.4, c]), 0.9, -0.14, { parts: [id] }); } stripe(cv, id, [[26, 21.4], [62, 21.4]], 0.7, cloth6('#c84a3a')); plate(cv, shape([[28.6, 23], [27.6, 13], [30, 6], [32.4, 10], [32, 23]], 3), inside, { n: [0, 0] });
      const h = plate(cv, [[27.4, 23.6], [61.4, 23.6], [59.6, 31.6], [29, 31.6]], wood, { n: [-0.05, -0.05], tex: shine(cv, 23, 32) }); for (const y of [26.4, 29]) seam(cv, h, [[27, y], [62, y]], 0.55); rod(cv, [[26.8, 23.4], [62, 23.4]], 0.7, wood); crest(cv, 45.4, 27.4, 1.15, cloth6('#28489c')); // ランプ・たる
      rod(cv, [[28.6, 14], [25.6, 13.4]], 0.3, iron); plate(cv, rr(23.8, 14, 3.4, 4, 0.8), lampOn, { bw: 0.6 }); plate(cv, rr(23.4, 13.2, 4.2, 1.1, 0.4), iron, { bw: 0.4 }); plate(cv, rr(23.4, 17.6, 4.2, 1.1, 0.4), iron, { bw: 0.4 }); { const t = plate(cv, rr(58.6, 24.4, 4, 6, 1.4), board, { n: 'row' }); stripe(cv, t, [[58, 26.2], [63, 26.2]], 0.34, iron); stripe(cv, t, [[58, 28.8], [63, 28.8]], 0.34, iron); }
      cv.home(0, 0); for (const x of [34, 54]) wheel(cv, x, WG - 6, 6, S, { k: 'wood', n: 8, m: wood, sm: wood, gap: inside, tire: board, hub: gold, rim: 0.82 }); rod(cv, [[14, 25.4], [30, 28]], 0.62, wood); horseIn(cv, 'side', S, 0.56, 30, 50, 11, WG); rod(cv, curve([[9, 20.4], [18, 20.4], [29, 22]], 4), 0.24, leather, { ol: 'soft' }); return;
    }
    const cx = 17.5, g = 49, back = v === 'back';
    const box = (y0) => { // y0 … ほろの 上
      cv.home(0, 0); for (const d of [-1, 1]) wheelF(cv, cx + d * 14, back ? g : 41, 2.6, 13, S, { m: board, up: back, groove: false }); cv.home(0, b); const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 13.4, y0 + 24], [cx - 13.6, y0 + 9], [cx - 9, y0 + 1.6], [cx, y0 - 0.6], [cx + 9, y0 + 1.6], [cx + 13.6, y0 + 9], [cx + 13.4, y0 + 24]], 5), cover, { n: 'sphere' }); stripe(cv, id, [[0, y0 + 21.4], [35, y0 + 21.4]], 0.7, cloth6('#c84a3a')); if (!back) { plate(cv, shape([[cx - 8.6, y0 + 23], [cx - 8.8, y0 + 11], [cx - 5, y0 + 5.4], [cx, y0 + 4], [cx + 5, y0 + 5.4], [cx + 8.8, y0 + 11], [cx + 8.6, y0 + 23]], 4), inside, { n: 'sphere' }); for (const d of [-1, 1]) { plate(cv, shape([[cx + d * 8.8, y0 + 8], [cx + d * 5.6, y0 + 7], [cx + d * 6.6, y0 + 15], [cx + d * 8.8, y0 + 22]], 3), cover, { n: 'sphere' }); } } else { const q = plate(cv, shape([[cx - 6.6, y0 + 23], [cx - 6.8, y0 + 12], [cx, y0 + 6], [cx + 6.8, y0 + 12], [cx + 6.6, y0 + 23]], 4), cover, { n: 'row', cx: 1 }); seam(cv, q, [[cx, y0 + 6], [cx, y0 + 23]], 0.9, 0.22); for (const y of [12, 15.4, 18.8]) { rod(cv, [[cx - 2, y0 + y], [cx + 2, y0 + y + 1.4]], 0.32, cloth6('#c84a3a')); rod(cv, [[cx + 2, y0 + y], [cx - 2, y0 + y + 1.4]], 0.32, cloth6('#c84a3a')); } }
      const h = plate(cv, rr(cx - 14, y0 + 23, 28, 8, 0.7), wood, { n: 'row', cx: 0.5, tex: shine(cv, y0 + 23, y0 + 31) }); seam(cv, h, [[0, y0 + 26], [35, y0 + 26]], 0.55); seam(cv, h, [[0, y0 + 28.6], [35, y0 + 28.6]], 0.55); if (back) { crest(cv, cx, y0 + 27, 1.3, cloth6('#28489c')); for (const d of [-1, 1]) ball(cv, cx + d * 10.6, y0 + 25.4, 1, 1, gem6('#ff4a4a')); } for (const d of [-1, 1]) { plate(cv, rr(cx + d * 14 - 1.6, y0 + 13, 3.2, 3.8, 0.8), lampOn, { bw: 0.6 }); plate(cv, rr(cx + d * 14 - 2, y0 + 12.2, 4, 1.1, 0.4), iron, { bw: 0.4 }); }
    };
    if (back) { cv.home(0, 0); horseIn(cv, 'back', S, 0.56, 18, 50, cx, 29); box(15); return; }
    box(4); for (const d of [-1, 1]) rod(cv, [[cx + d * 7, 34], [cx + d * 6.4, 40]], 0.7, wood); horseIn(cv, 'front', S, 0.6, 18, 50, cx, g);
  },
  fx(g, v, S, l) { if (l === 'under') { if (v === 'side') for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1; puff(g, 56 + p * 8, 37 - p * 2.4, 0.6 + p * 1.4, 0.55 * (1 - p), ['#fff6e0', '#e8d8b8', '#b8a488']); } return; } for (const [x, y] of v === 'side' ? [[25.6, 16]] : [[3.5, v === 'back' ? 30 : 19], [31.5, v === 'back' ? 30 : 19]]) glowDot(g, x, y, 4.6, '#ffe08a', 0.4); },
};

export const SHIPS = { ship: shio, sand_ship: sand, star_ship: starShip, family_ship: family, wagon };
void [gloss, white, TAU, cloudBank, gpoly, steel];
