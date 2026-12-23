// こまかい 鳥（青い霊界の鳥・パトランプの霊界鳥・スワンボート・風の大鳥フウラ）
import {
  cloth6, fineMat, tone, gem6, mixC, shape, at, curve, lock, eye, dot, ink, tufted, fur, wing, crest, starPts, motes, wave, mix, TAU,
} from './vehicle-fine-kit.js';
import { softWhite } from './vehicle-fine-beast.js';

const gold = tone('gold'), leather = tone('leather'), steel = tone('steel'), silver = tone('silver');
const orange = fineMat({ r: ['#7a3208', '#b8560e', '#ec8a1e', '#ffb43c', '#ffdc7a', '#fff6cc'], ln: '#5a240a' });

// 鳥の あし（とぶ ときは うしろへ たたむ）
function foot(cv, x, y, S, k, m = orange, d = -1) { const w = wave(S.t, k) * 0.8; const a = [x + 0.8, y + 3 + w * 0.3]; cv.part({ ol: 'line', cast: false }); cv.stroke([[x, y], a], 0.75, m); for (const q of [-0.5, 0.4, 1.2]) { cv.part({ ol: 'line', cast: false }); cv.stroke([a, [a[0] + (d ? d * -1.4 * q - 0.2 : (q - 0.4) * 2.6), a[1] + 2.2 + w * 0.3]], [0.7, 0.55], m); } }

// ───────────── まるい 青い鳥 ─────────────
function roundBird(o) {
  const m = o.m, bel = o.bel, by = 30;
  const W = { m, m2: o.w2, m3: o.w3 || m, far: o.far, tip: o.tip, n: 7 };
  const flap = (S) => wave(S.t, 0.05);
  const crestF = (cv, p, S, s = 1) => { for (const [a, L, k, mm] of [[-2, 6.4, 0, o.w2], [-1.15, 6.4, 0.3, o.w2], [-1.57, 8, 0.15, o.tip]]) { const w = wave(S.t, k) * 0.14, e = a + w; lock(cv, p, [p[0] + Math.cos(e) * L * 0.6 * s, p[1] + Math.sin(e) * L * 0.7 * s], [p[0] + Math.cos(e + 0.35) * L * s, p[1] + Math.sin(e + 0.35) * L * s], 1.35 * s, mm, { tip: 0.6, ol: 'line', root: false }); } };
  const side = (cv, S, layer) => {
    const y = by, f = flap(S);
    if (layer === 'back') {
      wing(cv, [33, y - 3], -0.62 + f * 0.42, 23, 1, { ...W, m: o.far, m2: o.far, m3: o.far, tip: null, bias: -0.08 });
      // おばね
      for (const [a, L, k] of [[0.34, 13, 0], [-0.24, 13, 0.2], [0.05, 15, 0.1]]) { const e = a + wave(S.t, -0.3 + k) * 0.1; lock(cv, [48, y + 1], [48 + Math.cos(e) * L * 0.6, y + 1 + Math.sin(e) * L * 0.6 - 0.6], [48 + Math.cos(e) * L, y + 1 + Math.sin(e) * L], 2.6, k === 0.1 ? o.w2 : m, { tip: 1, ol: 'line', root: false }); }
      foot(cv, 38, y + 9, S, 0.5, o.legFar || orange);
      return;
    }
    foot(cv, 33, y + 9.6, S, 0);
    const id = cv.part({ ol: 'line' });
    cv.poly(shape([[13, y - 1], [16, y + 6], [24, y + 10.6], [34, y + 11], [44, y + 8], [51.4, y + 2.4], [50, y - 2], [43, y - 5], [33, y - 6], [24, y - 8.4], [16, y - 7]], 5), m, { n: 'sphere', sph: [32, y + 1, 20, 11.4] });
    const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(tufted(shape([[11, y + 1], [20, y + 3.6], [30, y + 5], [41, y + 5.4], [40, y + 12], [22, y + 12.6], [12, y + 8]], 4), (x, yy, nx, ny) => (ny < 0 ? 0.9 : 0), 2), bel, { n: 'sphere' }); void b;
    fur(cv, cv.cur, [[22, y + 6.6, 1.2, 1.6], [27, y + 7.6, 1.1, 1.6], [32, y + 8, 1, 1.6]], 0.24);
    // くら
    const sid = cv.part({ ol: 'line' }); cv.poly(shape([[27, y - 6.8], [35, y - 6.6], [42.6, y - 5.6], [42.4, y - 1], [35, y - 0.6], [28, y - 1]], 3), o.pad, { cy: 0.5 }); cv.part({ ol: 'soft', clip: sid, cast: false }); cv.stroke(curve([[27.6, y - 1], [35, y - 0.4], [42.6, y - 1]], 4), 0.75, gold);
    // 頭（大きく まるい）
    const T = at(12.4 + S.nod * 0.5, y - 9 + S.nod * 0.7, S.nod * 0.04), c = T([0, 0]);
    crestF(cv, T([3.4, -9]), S);
    const h = cv.part({ ol: 'soft', root: false }); cv.poly(T.all(shape([[-8.6, -1.4], [-6.4, -7], [-0.6, -10], [6.4, -8.4], [10.4, -2.6], [10.4, 4.4], [6, 9.4], [-1, 10], [-6.6, 7], [-8.8, 3]], 4)), m, { n: 'sphere', sph: [c[0], c[1], 11.4, 11] });
    cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(T.all(tufted(shape([[-9.4, 1], [-5.4, 0.4], [-3.6, 4.4], [2, 5.8], [4.4, 9.6], [-2, 12], [-9, 8]], 4), 0.6, 1.8)), bel, { n: 'sphere' });
    cv.glaze(...T([2.6, 4.2]), 2.2, 1.4, '#ff9ab8', 0.7);
    // くちばし
    cv.part({ ol: 'line', cast: false }); cv.poly(T.all(shape([[-7.4, 2], [-11.4, 3.6], [-7, 4.8], [-5.4, 3.4]], 3)), orange, { bias: -0.2 }); cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-6.4, -0.8], [-10.4, 0.4], [-13.4, 3.2], [-9, 3.2], [-5.6, 3]], 3)), orange, { n: 'sphere' });
    { const p = T([-2.2, -1.6]); eye(cv, p[0], p[1], 4.2, 5.2, { side: 1, iris: o.iris, lid: o.lid ?? 0.04, tilt: o.tilt ?? 0, pr: 0.54, shut: S.shut, smile: true, look: [-0.3, 0] }); }
    { const p = T([-3.4, -7.4]); cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(starPts(p[0], p[1], 1.6, 0.45, -0.3), gold); }
    o.sideX?.(cv, T, S, y);
    wing(cv, [35.6, y - 2], -0.42 + f * 0.46, 24, 1, W);
    o.wingX?.(cv, S, 'side', [35.6, y - 2], -0.42 + f * 0.46, 24, 1);
  };
  const front = (cv, S, layer, back) => {
    const y = by, cx = 28, f = flap(S);
    if (layer === 'back') {
      if (back) { cv.part({ ol: 'line' }); cv.ell(cx, y - 8, 10, 9, m); crestF(cv, [cx, y - 16], S); }
      else { for (const [a, L] of [[-2.2, 11], [-0.95, 11], [-1.57, 13]]) lock(cv, [cx, y - 4], [cx + Math.cos(a) * L * 0.6, y - 4 + Math.sin(a) * L * 0.6], [cx + Math.cos(a) * L, y - 4 + Math.sin(a) * L], 2.6, m, { tip: 1, ol: 'line', root: false }); }
      if (!back) { for (const d of [-1, 1]) { wing(cv, [cx + d * 8, y - 3], -0.3 + f * 0.48, 25, d, W); o.wingX?.(cv, S, 'front', [cx + d * 8, y - 3], -0.3 + f * 0.48, 25, d); } cv.part({ ol: 'line' }); cv.poly(shape([[cx - 10.6, y - 4], [cx - 7, y - 8], [cx, y - 9], [cx + 7, y - 8], [cx + 10.6, y - 4], [cx + 11, y + 2], [cx - 11, y + 2]], 3), o.pad, { cy: 0.4 }); }
      return;
    }
    if (back) {
      for (const d of [-1, 1]) foot(cv, cx + d * 4, y + 9, S, d * 0.2, orange, 0);
      const id = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 11, y], [cx - 8.6, y - 6], [cx, y - 9], [cx + 8.6, y - 6], [cx + 11, y], [cx + 8.4, y + 7], [cx, y + 10.4], [cx - 8.4, y + 7]], 4), m, { n: 'sphere' });
      fur(cv, id, [[cx - 6, y + 2, 1.6, 1.6], [cx + 6, y + 2, 1.6, 1.6], [cx - 3, y + 5, 1.6, 1.6], [cx + 3, y + 5, 1.6, 1.6]], 0.24);
      for (const [a, L, mm] of [[2.1, 9.6, m], [1.04, 9.6, m], [1.57, 12, o.w2]]) { const e = a + wave(S.t, -0.3) * 0.1; lock(cv, [cx, y + 4], [cx + Math.cos(e) * L * 0.6, y + 4 + Math.sin(e) * L * 0.6], [cx + Math.cos(e) * L, y + 4 + Math.sin(e) * L], 2.7, mm, { tip: 1.1, ol: 'line', root: false }); }
      for (const d of [-1, 1]) { wing(cv, [cx + d * 7.6, y - 3], -0.3 + f * 0.48, 25, d, W); o.wingX?.(cv, S, 'back', [cx + d * 7.6, y - 3], -0.3 + f * 0.48, 25, d); }
      cv.part({ ol: 'line' }); cv.poly(shape([[cx - 10.6, y - 4], [cx - 7, y - 8], [cx, y - 9], [cx + 7, y - 8], [cx + 10.6, y - 4], [cx + 9, y + 0.6], [cx, y + 1.4], [cx - 9, y + 0.6]], 3), o.pad, { cy: 0.4 }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[cx - 9.4, y + 0.2], [cx, y + 1.4], [cx + 9.4, y + 0.2]], 4), 0.75, gold);
      return;
    }
    for (const d of [-1, 1]) foot(cv, cx + d * 4.4, y + 12, S, d * 0.2, orange, 0);
    // からだ
    cv.part({ ol: 'line' }); cv.ell(cx, y + 5, 12.4, 10, m);
    const T = at(cx, y + 4 + S.nod * 0.5, 0, 0.96), c = T([0, 0]), half = [[0, -9.6], [6, -8.4], [10.6, -3.6], [12, 2.4], [9.8, 8], [5, 11.2], [0, 12]];
    crestF(cv, T([0, -8.4]), S, 0.78);
    const h = cv.part({ ol: 'soft', root: false }); cv.poly(T.all(shape([...half, ...half.slice(1, -1).reverse().map(([x, q]) => [-x, q])], 4)), m, { n: 'sphere', sph: [c[0], c[1], 12.4, 11.6] });
    cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(T.all(tufted(shape([[-10.6, 5], [-6.4, 2.6], [0, 4.6], [6.4, 2.6], [10.6, 5], [7, 11.6], [0, 13.4], [-7, 11.6]], 4), (x, q, nx, ny) => (ny < -0.2 ? 0.7 : 0), 1.8)), bel, { n: 'sphere' });
    for (const d of [-1, 1]) cv.glaze(...T([d * 8.4, 4.4]), 2.2, 1.4, '#ff9ab8', 0.7);
    { const p = T([0, -6]); cv.part({ ol: 'none', clip: h, cast: false }); cv.poly(starPts(p[0], p[1], 1.9), gold); }
    for (const d of [-1, 1]) { const p = T([d * 5.2, -0.8]); eye(cv, p[0], p[1], 4.6, 5.6, { side: d, iris: o.iris, lid: o.lid ?? 0.04, tilt: o.tilt ?? 0, pr: 0.54, shut: S.shut, smile: true, look: [-d * 0.18, 0.05] }); }
    cv.part({ ol: 'line', cast: false }); cv.poly(T.all(shape([[-2, 4.6], [0, 7.6], [2, 4.6]], 3)), orange, { bias: -0.2 });
    cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-3.2, 3], [0, 1.4], [3.2, 3], [1.6, 4.9], [0, 5.9], [-1.6, 4.9]], 3)), orange, { n: 'sphere' });
    o.frontX?.(cv, T, S);
  };
  return { paint(cv, v, l, S) { cv.home(0, S.bob); if (v === 'side') side(cv, S, l); else front(cv, S, l, v === 'back'); if (l === 'front') o.over?.(cv, S, v); }, fx: o.fx };
}
const BLUE = {
  m: fineMat({ r: ['#143a8a', '#1f5cc0', '#3488ea', '#5eb0fa', '#9cdcff', '#effcff'], th: [-0.44, -0.1, 0.28, 0.68, 0.93], ln: '#122e70' }), far: cloth6('#2c62b4'), bel: softWhite, w2: cloth6('#7cc6fb'), tip: cloth6('#d6f2ff'), iris: ['#10204a', '#2c4a9c', '#8ad0ff'],
};
const reiBird = roundBird({
  ...BLUE, pad: cloth6('#e0a030'),
  sideX(cv, T, S) { const red = cloth6('#e8483c'), w = wave(S.t, -0.2); cv.part({ ol: 'line' }); cv.stroke(curve([T([-6, 9]), T([1, 11.4]), T([8.6, 8.6]), T([10.6, 4])], 4), 1.2, red, { n: [-0.2, -0.3] }); for (const k of [0, 1]) lock(cv, T([10, 6]), [T([13, 7 + k])[0], T([13, 6 + k * 2])[1] + w * 0.4], [T([17.4, 8.4 + k * 3])[0], T([17, 8 + k * 3])[1] + w], 1.15, red, { tip: 0.8, ol: 'line' }); },
  frontX(cv, T, S) { const red = cloth6('#e8483c'); cv.part({ ol: 'line' }); cv.stroke(curve([T([-9, 9.4]), T([0, 13]), T([9, 9.4])], 5), 1.2, red, { n: [-0.1, -0.35] }); const w = wave(S.t, 0.2) * 0.6; for (const k of [0, 1]) lock(cv, T([3, 12]), T([4 + k * 2, 14]), [T([4 + k * 3.4 + w, 16.4 - k])[0], T([0, 16.4 - k])[1]], 1.1, red, { tip: 0.8, ol: 'line' }); },
  fx(g, v, S, l) { if (l === 'over') motes(g, S, v === 'side' ? 64 : 56, 45, ['#bfe8ff', '#ffffff', '#ffe99a'], 6, 1); },
});
const patoBird = (() => {
  const red = gem6('#ff2c2c'), navy = cloth6('#20305e'), black = cloth6('#2a2c3c'), blue = gem6('#38a8ff');
  // 赤い ランプの ぼうし
  const cap = (cv, T, S, front) => {
    cv.part({ ol: 'line' }); cv.poly(T.all(front ? shape([[-8, -6.6], [-7.4, -10.4], [0, -11.8], [7.4, -10.4], [8, -6.6], [0, -5]], 4) : shape([[-7, -6], [-6, -10.4], [1, -12], [8, -10], [9, -5.6], [1, -5.4]], 4)), navy, { n: 'sphere' });
    cv.part({ ol: 'line' }); cv.stroke(T.all(curve(front ? [[-8, -7], [0, -5.4], [8, -7]] : [[-7, -6.6], [1, -5.9], [9, -6]], 4)), 0.8, gold, { n: [-0.1, -0.4] });
    cv.part({ ol: 'line' }); cv.poly(T.all(front ? shape([[-7, -5.8], [0, -4.6], [7, -5.8], [5, -2.6], [0, -1.8], [-5, -2.6]], 4) : shape([[-6.4, -6.4], [-2, -5.6], [-6, -3.2], [-11.6, -3], [-10, -5]], 3)), black, { n: [-0.2, -0.45] });
    const p = T([1 * (front ? 0 : 1), -9]); crest(cv, front ? p[0] : p[0] - 4.4, p[1] + 0.4, 0.8, cloth6('#c02c3c'));
    cv.part({ ol: 'line' }); const b = T([front ? 0 : 1.6, front ? -11 : -12]), hh = front ? 0.76 : 1; cv.poly(shape([[b[0] - 3.2, b[1] + 0.8], [b[0] + 3.2, b[1] + 0.8], [b[0] + 2.8, b[1] - 0.8], [b[0] - 2.8, b[1] - 0.8]], 1), steel, { n: 'bevel', bw: 0.6 });
    cv.part({ ol: 'line' }); cv.poly(shape([[b[0] - 2.5, b[1] - 0.8], [b[0] - 2.4, b[1] - 3.6 * hh], [b[0], b[1] - 5.4 * hh], [b[0] + 2.4, b[1] - 3.6 * hh], [b[0] + 2.5, b[1] - 0.8]], 3), red, { n: 'sphere' });
    const k = Math.cos(S.t * TAU) * 1.4; cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.ell(b[0] + k, b[1] - 2.6, 0.9, 1.3, cloth6('#ffe8c0'));
  };
  return roundBird({
    ...BLUE, m: fineMat({ r: ['#101c50', '#1c3c92', '#2f68cc', '#5a98f0', '#9ccaff', '#effaff'], th: [-0.44, -0.1, 0.28, 0.68, 0.93], ln: '#0e1840' }), w2: softWhite, tip: cloth6('#2a2f4c'), pad: navy, lid: 0.18, tilt: 0.16, iris: ['#0c1c54', '#1f5ad0', '#9ae0ff'],
    sideX(cv, T, S, y) {
      // むねの おび（白い 線）・メガホン
      cv.part({ ol: 'line' }); cv.stroke(curve([T([-7, 8.4]), T([0, 11.6]), T([8, 9]), T([10.8, 3])], 4), 1.5, navy); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(curve([T([-7, 8.4]), T([0, 11.6]), T([8, 9]), T([10.8, 3])], 4), 0.45, softWhite);
      cap(cv, T, S, false); const p = T([-3, 12.4]), q = at(p[0], p[1], 0.35); cv.part({ ol: 'line' }); cv.poly(q.all([[2.4, -1], [2.4, 1], [-3, 2.8], [-3, -2.8]]), softWhite, { cy: 0.8 }); cv.part({ ol: 'line' }); const e = q([-3.2, 0]); cv.ell(e[0], e[1], 0.95, 3, red, { rot: 0.35 }); cv.part({ ol: 'line' }); const h = q([3, 0]); cv.ell(h[0], h[1], 1, 1.2, navy); void y;
    },
    frontX(cv, T, S) { cv.part({ ol: 'line' }); cv.stroke(curve([T([-9.6, 8.6]), T([0, 12.8]), T([9.6, 8.6])], 5), 1.5, navy); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(curve([T([-9.6, 8.6]), T([0, 12.8]), T([9.6, 8.6])], 5), 0.45, softWhite); crest(cv, ...T([0, 12.8]), 1.1, cloth6('#c02c3c')); cap(cv, T, S, true); },
    // つばさの あかり
    wingX(cv, S, v, root, a, L, d) { const p = [root[0] + d * Math.cos(a + 0.05) * L * 0.6, root[1] + Math.sin(a + 0.05) * L * 0.6]; const on = (S.f % 2 === 0) === (d > 0); cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 2, p[1] + 0.6], [p[0] - 1.8, p[1] - 1.8], [p[0], p[1] - 2.8], [p[0] + 1.8, p[1] - 1.8], [p[0] + 2, p[1] + 0.6]], 3), d > 0 || v === 'side' ? red : blue, { n: 'sphere', bias: on ? 0.3 : -0.25 }); cv.part({ ol: 'line', cast: false }); cv.stroke([[p[0] - 2.4, p[1] + 1], [p[0] + 2.4, p[1] + 1]], 0.5, silver); },
    fx(g, v, S, l) {
      const s = v === 'side', x = s ? 14 : 28, y = (v === 'back' ? 8 : s ? 7 : 21) + S.bob;
      if (l === 'under') { const k = Math.cos(S.t * TAU); for (const d of [-1, 1]) { const L = (0.35 + 0.65 * Math.abs(k)) * 20, q = d * k > 0 ? 0.3 : 0.18; for (let i = 0; i < L * 4; i++) { const u = i / 4, h = 0.6 + u * 0.3; g.line([[x + d * u, y - h - u * 0.12], [x + d * u, y + h - u * 0.12]], '#ff5a4a', q * (1 - u / L), 1); } } return; }
      g.ell(x, y, 5.6, 5.6, '#ff6a5a', 0.16 + 0.14 * Math.abs(Math.sin(S.t * TAU)), true); motes(g, S, s ? 64 : 56, 46, ['#ff8a7a', '#ffffff', '#8ac8ff'], 6, 1);
    },
  });
})();

// ───────────── スワンボート ─────────────
const swan = (() => {
  const W = fineMat({ r: ['#6474a8', '#9cacd6', '#ccd8f0', '#eef4fd', '#ffffff', '#ffffff'], th: [-0.44, -0.14, 0.18, 0.54, 0.9], ln: '#4c5a90' }), blue = cloth6('#3a8ae0'), lt = cloth6('#a8dcff'), pink = cloth6('#ff9ab8'), iris = ['#141c3c', '#3a4a8c', '#9ab8ff'];
  const wv = (S, k) => wave(S.t, k) * 0.4;
  const crown = (cv, p, s) => { cv.part({ ol: 'line' }); cv.poly([[p[0] - 2.8 * s, p[1]], [p[0] - 3.2 * s, p[1] - 3 * s], [p[0] - 1.4 * s, p[1] - 1.7 * s], [p[0], p[1] - 3.8 * s], [p[0] + 1.4 * s, p[1] - 1.7 * s], [p[0] + 3.2 * s, p[1] - 3 * s], [p[0] + 2.8 * s, p[1]]], gold, { n: 'bevel', bw: 0.7 }); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] - 1.1 * s, 0.75 * s, 0.8 * s, gem6('#38a8ff')); };
  const mask = cloth6('#2c2838');
  const sideWing = (cv, S, m, bias, dx) => { const w = wave(S.t, 0.1) * 0.5; for (let i = 5; i >= 0; i--) { const u = i / 5; const p0 = [22 + dx + i * 2.6, 40 - i * 0.2], L = 15 - i * 0.7; lock(cv, p0, [p0[0] + L * 0.6, p0[1] - 2.4 - u * 4 + w * u], [p0[0] + L * 1.05 - u * 1.6, p0[1] - 7.4 - u * 8 + w * u * 2], 2.9, m, { tip: 0.6, ol: 'line', root: false, bias: bias + (i % 2) * 0.05, ease: 1.8 }); } cv.part({ ol: 'soft' }); cv.poly(shape([[18 + dx, 41], [20 + dx, 36.6], [27 + dx, 35.4], [35 + dx, 37], [36 + dx, 41], [27 + dx, 43]], 4), m, { n: 'sphere', bias }); fur(cv, cv.cur, [[23 + dx, 38.4, 0.3, 2], [27 + dx, 38, 0.2, 2], [31 + dx, 38.8, 0.1, 2], [25 + dx, 40.6, 0.2, 2], [29 + dx, 40.8, 0.1, 2]], 0.28); };
  const star = (cv, x, y) => { cv.part({ ol: 'line', cast: false }); cv.poly(starPts(x, y, 1.7), gold, { n: 'bevel', bw: 0.6 }); };
  return {
    calm: true,
    paint(cv, v, layer, S) {
      const b = wv(S, 0.1);
      cv.home(0, b * 0.5);
      if (v === 'side') {
        if (layer === 'back') { sideWing(cv, S, cloth6('#b4c2e2'), -0.1, 6); cv.part({ ol: 'line' }); cv.poly(shape([[13, 38], [30, 37], [48, 38], [48, 43], [13, 43]], 3), blue, { bias: -0.2 }); return; }
        // ふね
        const id = cv.part({ ol: 'line' });
        cv.poly(shape([[3.6, 38], [7, 43.6], [14, 47.6], [28, 49], [42, 48], [51, 43.4], [56.6, 35.6], [49, 38.4], [40, 40.4], [27, 41], [14, 40], [8.6, 36]], 5), W, { n: 'sphere', sph: [28, 41, 27, 9.6] });
        cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([[2, 41], [12, 46], [28, 47.6], [43, 46.6], [54, 40]], 5), 0.95, blue, { n: [-0.1, -0.3] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([[2, 39.4], [12, 44.2], [28, 45.8], [43, 44.8], [54, 38]], 5), 0.38, gold);
        for (const x of [40, 44.6, 49]) lock(cv, [x - 2, 40.6 - (x - 40) * 0.2], [x + 2.4, 39 - (x - 40) * 0.2], [x + 7, 34.4 - (x - 40) * 0.12 + b], 1.8, W, { tip: 0.4, ol: 'line' });
        // くび（Sの 字）
        const N = curve([[9.4, 40], [6.4, 33.4], [8.8, 26.4], [13, 20.4], [12.6, 14.4 + b * 0.4]], 6), nid = cv.part({ ol: 'soft', root: true });
        cv.stroke(N, N.map((_, i) => mix(4.6, 2.7, i / (N.length - 1))), W); void nid;
        const T = at(10 + S.nod * 0.3, 12.6 + S.nod * 0.4, 0.06 + S.nod * 0.03), h = cv.part({ ol: 'soft' }), c = T([0, 0]);
        cv.poly(T.all(shape([[-6, -0.6], [-3.6, -4.8], [1, -6.2], [5.4, -3.8], [6.2, 0.8], [3, 4.8], [-2, 4.6], [-5.4, 2.8]], 4)), W, { n: 'sphere', sph: [c[0], c[1], 7.4, 6.6] });
        cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(T.all([[-7, -2.4], [-3.4, -0.8], [-3, 1.8], [-6.6, 3.6]]), mask);
        cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-5, -1], [-9, 0.4], [-12.4, 3.2], [-8, 3.8], [-4.8, 3]], 3)), orange, { n: 'sphere' }); ink(cv, T.all([[-11.4, 2.8], [-8, 2.7], [-5, 2]]), '#7a3208');
        cv.glaze(...T([1.8, 2.2]), 1.7, 1.1, '#ff9ab8', 0.7);
        { const p = T([-0.6, -1]); eye(cv, p[0], p[1], 3.5, 4.2, { side: 1, iris, lid: 0.08, tilt: 0.05, pr: 0.55, lash: true, shut: S.shut, smile: true, look: [-0.3, 0] }); }
        crown(cv, T([1.8, -5.4]), 1.05);
        cv.part({ ol: 'line' }); cv.stroke(curve([[5.4, 34], [9.4, 36.4], [13.4, 34.4]], 4), 0.9, pink); star(cv, 9.6, 37);
        sideWing(cv, S, W, 0, 0);
        return;
      }
      const cx = 20;
      if (layer === 'back') { for (const d of [-1, 1]) for (let i = 4; i >= 0; i--) { const u = i / 4, w = wave(S.t, 0.1) * u; lock(cv, [cx + d * 9, 42], [cx + d * (15 + u * 2), 38 - u * 3], [cx + d * (19.4 - u * 2.4), 34.6 - u * 9 + w], 2.7, W, { tip: 0.6, ol: 'line', root: false, bias: v === 'front' ? -0.02 : 0.03, ease: 1.8 }); } cv.part({ ol: 'line' }); cv.ell(cx, 41, 13, 5, blue, { bias: -0.2 }); if (v === 'back') { cv.part({ ol: 'line' }); cv.stroke([[cx, 36], [cx, 24]], [4, 3], W); } return; }
      const id = cv.part({ ol: 'line' });
      cv.poly(shape([[cx - 17, 40], [cx - 14, 46], [cx - 7, 49], [cx, 49.6], [cx + 7, 49], [cx + 14, 46], [cx + 17, 40], [cx + 9, 41], [cx, 40], [cx - 9, 41]], 5), W, { n: 'sphere', sph: [cx, 42, 17.6, 9] });
      cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([[cx - 17, 43.4], [cx - 8, 47.6], [cx, 48.4], [cx + 8, 47.6], [cx + 17, 43.4]], 5), 0.95, blue, { n: [-0.1, -0.3] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([[cx - 17, 41.8], [cx - 8, 45.8], [cx, 46.6], [cx + 8, 45.8], [cx + 17, 41.8]], 5), 0.38, gold);
      if (v === 'back') { for (const [a, L] of [[-2.3, 8], [-0.84, 8], [-1.95, 9.6], [-1.2, 9.6], [-1.57, 10.6]]) lock(cv, [cx, 45], [cx + Math.cos(a) * L * 0.6, 45 + Math.sin(a) * L * 0.6], [cx + Math.cos(a) * L, 45 + Math.sin(a) * L + b], 2.3, W, { tip: 0.6, ol: 'line', root: false }); star(cv, cx, 45); return; }
      // むね・くび・顔（人の まえ）
      cv.part({ ol: 'line' }); cv.poly(shape([[cx - 8, 44], [cx - 6.4, 38.6], [cx - 3.6, 35], [cx + 3.6, 35], [cx + 6.4, 38.6], [cx + 8, 44], [cx, 47.4]], 4), W, { n: 'sphere' }); fur(cv, cv.cur, [[cx - 4, 41.6, 1.7, 2], [cx + 4, 41.6, 1.4, 2], [cx, 43, 1.57, 2]], 0.26);
      const T = at(cx, 38.2 + S.nod * 0.5, 0, 0.9), h = cv.part({ ol: 'soft' }), c = T([0, 0]), hf = [[0, -7], [4.6, -6], [7.4, -2.4], [7.6, 2], [5, 5.6], [0, 6.8]];
      cv.poly(T.all(shape([...hf, ...hf.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4)), W, { n: 'sphere', sph: [c[0], c[1], 8.6, 8] });
      cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(T.all(shape([[-2.4, 1.6], [0, -2.6], [2.4, 1.6], [3, 4], [-3, 4]], 3)), mask);
      for (const d of [-1, 1]) { cv.glaze(...T([d * 5.6, 3]), 1.6, 1.1, '#ff9ab8', 0.7); const p = T([d * 4, -0.6]); eye(cv, p[0], p[1], 3.5, 4.3, { side: d, iris, lid: 0.06, tilt: 0.06, pr: 0.55, lash: true, shut: S.shut, smile: true, look: [-d * 0.16, 0.05] }); }
      cv.part({ ol: 'line' }); cv.poly(T.all(shape([[-2.6, 1.8], [0, 0.6], [2.6, 1.8], [2.8, 4.8], [0, 6.6], [-2.8, 4.8]], 4)), orange, { n: 'sphere' }); ink(cv, T.all(curve([[-2.4, 4.6], [0, 5.6], [2.4, 4.6]], 3)), '#7a3208'); dot(cv, ...T([-0.9, 2.4]), 0.28, 0.4, '#7a3208'); dot(cv, ...T([0.9, 2.4]), 0.28, 0.4, '#7a3208');
      crown(cv, T([0, -5.6]), 0.85);
      cv.part({ ol: 'line' }); cv.stroke(curve([[cx - 6, 43], [cx, 45.4], [cx + 6, 43]], 4), 0.9, pink); star(cv, cx, 45.8);
    },
    fx(g, v, S, l) {
      if (l !== 'over') return;
      const w = v === 'side' ? 56 : 40, c = w / 2;
      for (let i = 0; i < 3; i++) { const p = (S.t + i / 3) % 1, r = w * 0.36 + p * 7, y = 49.4 + i * 0.3; for (const d of [-1, 1]) g.line([[c + d * r * 0.55, y + 0.8], [c + d * r * 0.85, y + 0.4], [c + d * r, y - 0.4]], '#d8f2ff', 0.9 * (1 - p), 2); }
      for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.37) % 1, d = i % 2 ? 1 : -1; g.ell(c + d * (w * 0.4 + p * 6), 49 - Math.sin(p * Math.PI) * (3 + (i % 3) * 1.4), 0.5, 0.55, i % 3 ? '#e8f8ff' : '#8ad0f8', 0.95); }
    },
  };
})();

export const BIRDS = { rei_bird: reiBird, patolamp_bird: patoBird, swan_boat: swan };
void leather; void mixC;
