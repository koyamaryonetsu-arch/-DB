// 上の 職業の かぶり物（res 8）: 冠・額の飾り・かぶと・三角帽子・大きな 帽子。髪の 上に のる（髪型 18種の どれでも）
//   H: あたま（H.X(u): よこは まえが ＋、H.y + v）  view: 'front' | 'back' | 'side'
import { edge, emblem, jewel, bez, arc } from './hero-fine-regal-kit.js';

const at = (H, l) => l.map(([u, v]) => [H.X(u), H.y + v]);
// 額を まわる 輪の 上の 線（まえ・うしろ: ひだり → みぎ、よこ: まえ → うしろ）
const line = (view, v, r = 8.4, dip = 1.3) => (view === 'side' ? [[7.1, v], [3.0, v + 0.35], [-3.0, v + 0.65], [-8.7, v + 0.75]] : arc(0, v + 0.4, r, dip, 186, 354, 12));
function band(cv, H, view, m, v0, v1, r = 8.45) {
  cv.part({ ol: 'line' });
  const id = cv.cur, a = line(view, v0, r), b = line(view, v1, r);
  if (view === 'side') cv.poly(at(H, [...a, ...b.reverse()]), m, { n: 'bevel', bw: 0.45, bs: 0.95 });
  else cv.poly(at(H, [...a.map(([u, v]) => [u, v]), ...b.reverse()]), m, { n: 'bevel', bw: 0.45, bs: 0.95 });
  cv.glaze(H.X(view === 'side' ? -2 * H.facing : -4.4), H.y + v0 + 0.3, 1.8, 0.45, '#fffdf0', 0.75, { parts: [id] });
  return id;
}
// 冠の 山。u: よこの 場所、h: 高さ、w: はば
const PEAK = {
  spire: (u, h, w) => [[u - w, 0], [u - w * 0.55, -h * 0.45], [u, -h], [u + w * 0.55, -h * 0.45], [u + w, 0]],
  leaf: (u, h, w) => [[u - w * 0.6, 0], [u - w * 0.95, -h * 0.4], [u, -h], [u + w * 0.95, -h * 0.4], [u + w * 0.6, 0]],
  flame: (u, h, w) => [[u - w, 0], [u - w * 0.8, -h * 0.5], [u - w * 0.2, -h * 0.55], [u + w * 0.15, -h], [u + w * 0.5, -h * 0.5], [u + w, -h * 0.35], [u + w * 0.9, 0]],
};
export function crown(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', v0 = K.y ?? -4.3, m = C.trim;
  const F = PEAK[K.peak || 'spire'], hs = K.h || 4.2;
  // うしろがわの 輪の 山（上から すこし 見える）→ まえの 山
  const list = side ? [[6.0, 1, 0.8], [2.6, 0.78, 1.35], [-1.2, 0.7, 1.4], [-5.0, 0.6, 1.3], [-8.0, 0.5, 0.6]] : back ? [[-6.8, 0.6, 1.1], [-3.5, 0.68, 1.5], [0, 0.72, 1.6], [3.5, 0.68, 1.5], [6.8, 0.6, 1.1]] : [[-7.0, 0.58, 1.0], [7.0, 0.58, 1.0], [-3.8, 0.76, 1.5], [3.8, 0.76, 1.5], [0, 1.12, 1.8]];
  for (const [u, k, w] of list) {
    const yy = v0 + (side ? 0.4 : 0.5 - Math.sqrt(Math.max(0, 1 - (u / 8.6) ** 2)) * -0.9 - 0.6);
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(at(H, F(u, hs * k, w).map(([a, b]) => [a + (side ? -0.2 : u * 0.03 * -b * 0.6), yy + b])), K.pm || m, { n: 'bevel', bw: 0.6, bs: 0.95 });
    cv.crease(at(H, [[u, yy - hs * k * 0.8], [u, yy]]), 0.14, 0.45, { parts: [id] });
    if (!back || k > 0.65) jewel(cv, H.X(u + (side ? 0 : u * 0.02)), H.y + yy - hs * k * 0.34, k > 1 ? 0.7 : 0.48, k > 1 ? 0.95 : 0.6, k > 1 ? C.gem : C.gem2 || C.gem);
    if (k > 1 && !K.noTop) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + yy - hs * k - 0.35, 0.55, 0.6, C.gem2 || C.gem, { bulge: 1 }); }
  }
  band(cv, H, view, m, v0 + 0.3, v0 + 1.9);
  if (!back) jewel(cv, H.X(side ? 6.3 : 0), H.y + v0 + 2.3, side ? 0.5 : 0.75, 0.8, C.gem, null, m);
}
// 額の 飾り（細い 輪・まんなかに しるし・両わきに かざり: horn 角 / wing はね / crystal / sun 日の輪）
export function diadem(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', m = K.tm || C.trim, v = -3.2;
  const deco = (s) => {
    const u0 = side ? 1.2 : s * 7.4, S = side ? (q) => at(H, q.map(([a, b]) => [u0 - a, b])) : (q) => at(H, q.map(([a, b]) => [u0 + s * a, b]));
    if (K.side === 'horn') {
      cv.part({ ol: 'line' });
      const id = cv.cur, h = side ? [[0.6, -4.0], [4.2, -7.0], [6.4, -11.2]] : [[-0.4, -3.6], [3.6, -5.6], [2.6, -11.6]];
      cv.lock(...S(h), 1.35, 0.16, C.horn);
      const c = bez(...S(h), 10); for (const i of [2, 4, 6]) cv.crease([[c[i][0] - 1.2, c[i][1] + 0.4], [c[i][0] + 1.2, c[i][1] - 0.2]], 0.14, -0.5, { parts: [id] });
    } else if (K.side === 'wing') {
      for (const [a, b, c, d, r] of side ? [[0.4, -3.4, 4.6, -9.4, 0.95], [1.4, -2.8, 6.2, -7.2, 0.95], [2.2, -2.2, 6.8, -4.8, 0.9]] : [[-0.4, -4.0, 1.6, -10.4, 0.95], [0.3, -3.4, 3.4, -8.6, 0.95], [0.6, -2.6, 4.2, -6.2, 0.9]]) {
        cv.part({ ol: 'line' });
        const id = cv.cur, q = S([[a, b], [(a + c) / 2 + 0.5, (b + d) / 2 + 0.4], [c, d]]);
        cv.lock(...q, r, 0.16, K.m || C.p2);
        cv.crease(q, 0.12, -0.4, { parts: [id] });
      }
    } else if (K.side === 'crystal') {
      for (const [a, b, c, d, w] of side ? [[1.0, -3.2, 3.0, -9.0, 0.9], [2.6, -2.8, 6.2, -6.8, 0.75]] : [[-1.0, -3.8, 0.2, -9.6, 0.95], [0.2, -3.2, 2.6, -7.0, 0.75]]) {
        cv.part({ ol: 'line' });
        cv.poly(S([[a - w, b], [a + (c - a) * 0.7 - w * 0.9, b + (d - b) * 0.7], [c, d], [a + (c - a) * 0.7 + w * 0.9, b + (d - b) * 0.7], [a + w, b]]), C.gem2 || C.gem, { n: 'bevel', bw: 0.7, bs: 0.85 });
      }
    } else if (K.side === 'leaf') {
      for (const [a, b, c, d] of side ? [[-1, -3.4, 1.6, -5.8], [1.6, -3.2, 4.4, -5.4], [4.2, -2.8, 7, -4.8]] : [[-4.6, -4.4, -3.6, -7.0], [-2.4, -4.0, -0.4, -6.4], [-0.6, -3.2, 1.6, -5.0]]) { cv.part({ ol: 'line' }); const q = S([[a, b], [(a + c) / 2 - 0.4, (b + d) / 2 - 0.2], [c, d]]); const id = cv.cur; cv.stroke(q, [0.5, 0.85, 0.16], K.m || C.p2, {}); cv.crease(q, 0.1, 0.45, { parts: [id] }); }
    }
  };
  for (const s of side ? [1] : [-1, 1]) deco(s);
  band(cv, H, view, m, v - 0.4, v + 1.1, 8.4);
  if (side) { cv.part({ ol: 'line' }); cv.ell(H.X(1.0), H.y - 2.3, 1.1, 1.1, m, { bulge: 0.95 }); jewel(cv, H.X(1.0), H.y - 2.3, 0.5, 0.55, C.gem2 || C.gem); }
  if (back) return;
  if (K.front === 'plate') { // まんなかの 大きな 板
    const u = side ? 6.4 : 0, q = side ? 0.5 : 1;
    cv.part({ ol: 'line' });
    cv.poly(at(H, [[-2.6, -3.4], [-1.5, -5.4], [0, -8.2], [1.5, -5.4], [2.6, -3.4], [1.2, -2.0], [0, -0.6], [-1.2, -2.0]].map(([a, b]) => [u + a * q, b])), m, { n: 'bevel', bw: 0.7, bs: 0.95 });
    jewel(cv, H.X(u), H.y - 3.9, 0.95 * q, 1.35, C.gem);
  } else emblem(cv, K.emb || C.emb, H.X(side ? 6.2 : 0), H.y - 3.5, 2.1, m, C.gem, { sx: side ? 0.5 : 1.2 });
}
// 光の 輪（頭の うしろ。髪より 奥の 層で かく）
export function halo(cv, P, H, C) {
  const cx = H.X(P.side ? -2.4 : 0), cy = H.y - 2.4, r = 10.4, q = P.side ? 0.5 : 1;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + Math.PI / 12, big = i % 2, r1 = (big ? 3.0 : 1.8) * (cv.mg.l ? 1 : 0.6), s = Math.sin(a), c = Math.cos(a);
    if (s > 0.55) continue;
    cv.part({ ol: 'line', cast: false });
    cv.poly([[cx + (c * r - s * 0.8) * q, cy + s * r + c * 0.8], [cx + c * (r + r1) * q, cy + s * (r + r1)], [cx + (c * r + s * 0.8) * q, cy + s * r - c * 0.8]], C.trim, { n: 'bevel', bw: 0.4, bs: 0.8 });
  }
  cv.part({ ol: 'line', cast: false });
  cv.stroke(arc(cx, cy, r * q, r, 0, 360, 32), 0.62, C.trim, { lw: 0.9 });
  for (const a of [-90, -30, -150]) { const t = (a * Math.PI) / 180; jewel(cv, cx + Math.cos(t) * r * q, cy + Math.sin(t) * r, 0.6, 0.66, C.gem, null, C.trim); }
}
// かぶと: まるい 鉢・額の 板・ほお当て・とさか（crest）・両わきの かざり
export function helm(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', m = C.plate, tr = C.trim;
  const sph = { n: 'sphere', sph: [H.X(side ? 0.6 : -1.4), H.y - 3.4, 9.8, 9.8], cx: 0.95 };
  const wing = (s) => {
    const S = (q) => at(H, q.map(([a, b]) => (side ? [1.0 - a, b] : [s * (7.6 + a * (cv.mg.l ? 1 : 0.72)), b])));
    if (K.side === 'horn') { cv.part({ ol: 'line' }); const h = S(side ? [[0.2, -3.4], [4.6, -5.6], [5.4, -11.4]] : [[-0.6, -3.4], [4.8, -5.0], [3.4, -11.8]]); const id = cv.cur; cv.lock(...h, 1.7, 0.18, C.horn); const c = bez(...h, 10); for (const i of [1, 3, 5, 7]) cv.crease([[c[i][0] - 1.6, c[i][1] + 0.5], [c[i][0] + 1.6, c[i][1] - 0.3]], 0.15, -0.5, { parts: [id] }); return; }
    if (K.side !== 'wing') return;
    for (const [a, b, c, d, r] of K.small ? [[0.4, -3.8, 1.8, -9.6, 1.05], [0.8, -2.8, 3.2, -7.0, 1.0]] : [[0.4, -4.4, 2.0, -12.0, 1.0], [0.8, -3.6, 4.2, -10.0, 1.05], [1.0, -2.6, 5.4, -7.2, 1.0], [0.8, -1.4, 5.2, -4.2, 0.9]]) {
      cv.part({ ol: 'line' });
      const id = cv.cur, q = S([[a - 0.8, b], [(a + c) / 2 + 0.9, (b + d) / 2 + 0.8], [c, d]]);
      cv.lock(...q, r, 0.18, K.m || C.p2);
      cv.crease(q, 0.13, -0.42, { parts: [id] });
    }
  };
  if (!side) for (const s of [-1, 1]) wing(s);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (side) cv.poly(at(H, [[7.0, -2.8], ...arc(-0.6, -1.6, 8.3, 8.6, -14, -186, 16), [-8.9, 3.4], [-6.4, 5.2], [-3.6, 4.2], [-3.4, 0.6], [-1.2, -1.8]]), m, sph);
  else if (back) cv.poly(at(H, [[-8.4, 1.0], ...arc(0, -1.6, 8.5, 8.7, 180, 360, 18), [8.4, 1.0], [7.6, 4.6], [0, 5.8], [-7.6, 4.6]]), m, sph);
  else cv.poly(at(H, [[-8.5, -1.6], ...arc(0, -1.7, 8.5, 8.8, 180, 360, 18), [8.5, -1.6], [5, -2.9], [0, -3.4], [-5, -2.9]]), m, sph);
  cv.glaze(H.X(side ? 2.4 * H.facing : -3.6), H.y - 7.4, 2.2, 0.9, '#ffffff', 0.7, { parts: [id], rot: -0.5 });
  if (side || back) { // えりくびの 板
    cv.part({ ol: 'line' });
    const g = cv.cur;
    const top = side ? bez([-3.7, 1.2], [-6.4, 0.8], [-9.1, 1.0], 5) : bez([-8.6, 0.6], [0, 3.0], [8.6, 0.6], 8), low = side ? bez([-3.8, 5.2], [-6.6, 7.4], [-10.8, 5.4], 6) : bez([-9.5, 4.2], [0, 9.2], [9.5, 4.2], 8);
    cv.poly(at(H, [...top, ...low.slice().reverse()]), C.p2, { cx: 0.85, cy: 0.6 });
    for (const u of side ? [-5.4, -7.2] : [-5.4, -1.9, 1.9, 5.4]) cv.crease(at(H, side ? [[u + 0.3, 1.2], [u - 0.4, 6.4]] : [[u * 0.95, 1.6], [u * 1.08, 7.0]]), 0.2, -0.45, { parts: [g] });
    edge(cv, at(H, low.map(([u, v]) => [u * 0.99, v - 0.35])), g, tr, 0.46);
    edge(cv, at(H, top.map(([u, v]) => [u, v + 0.3])), g, tr, 0.3);
  }
  if (!side && !back) for (const s of [-1, 1]) { // ほお当て
    cv.part({ ol: 'line' });
    const c = cv.cur;
    cv.poly(at(H, [[s * 8.8, -2.6], [s * 6.7, -2.4], [s * 6.9, 1.6], [s * 6.1, 4.4], [s * 8.2, 3.6], [s * 9.3, 0.4]]), m, { cx: 0.8, cy: 0.5 });
    edge(cv, at(H, [[s * 6.8, -2.2], [s * 7.0, 1.6], [s * 6.2, 4.3]]), c, tr, 0.3);
  }
  // ふちの 金
  band(cv, H, view, tr, side ? -4.0 : -3.9, side ? -2.3 : -2.2, 8.7);
  // とさか: 額から 立ち上がって、うしろへ ながれる 板
  cv.part({ ol: 'line' });
  const c = cv.cur;
  if (K.small) { // 上級: ひくい 1本の みね
    cv.poly(at(H, side ? [[6.6, -5.0], ...arc(-0.6, -1.6, 9.0, 9.4, -28, -170, 12), ...arc(-0.6, -1.6, 8.0, 8.3, -170, -28, 12)] : [[-0.8, -4.6], [-0.9, -9.4], [0, -11.6], [0.9, -9.4], [0.8, -4.6]]), tr, { n: 'bevel', bw: 0.5, bs: 0.9 });
  } else if (side) {
    cv.poly(at(H, [[6.4, -5.2], [6.2, -8.0], [3.6, -11.2], [-0.8, -13.8], [-6.4, -15.0], [-11.0, -14.2], [-8.8, -12.6], [-10.6, -10.8], [-8.6, -9.8], [-9.6, -7.6], [-7.6, -7.2], [-5.0, -8.6], [-1.6, -9.9], [2.0, -9.4], [4.8, -7.2]]), K.crest || C.p2, { cx: 0.8, cy: 0.85 });
    for (const [q, r] of [[[4.6, -8.0], [-10.4, -13.8]], [[2.6, -9.4], [-10.2, -10.9]], [[-1.0, -9.8], [-9.2, -7.8]]]) cv.crease(at(H, bez(q, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2 - 1.6], r, 6)), 0.18, -0.45, { parts: [c] });
    cv.part({ ol: 'soft' });
    cv.stroke(at(H, bez([6.2, -4.8], [3.4, -9.6], [-7.0, -8.4], 9)), 0.42, tr, { lw: 0.9 });
  } else {
    cv.poly(at(H, back ? [[-1.0, -4.0], [-1.6, -9.4], [-1.0, -13.4], [0, -15.0], [1.0, -13.4], [1.6, -9.4], [1.0, -4.0]] : [[-0.9, -6.4], [-1.3, -10.6], [0, -14.8], [1.3, -10.6], [0.9, -6.4]]), K.crest || C.p2, { n: 'bevel', bw: 0.7, bs: 0.95 });
    for (const q of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, bez([q * 3.4, -3.0], [q * 3.8, -7.4], [q * 1.2, -10.4], 6)), 0.24, tr, { lw: 0.8 }); }
  }
  if (side) { wing(1); cv.part({ ol: 'line' }); cv.ell(H.X(1.0), H.y - 2.6, 1.7, 1.7, tr, { bulge: 0.95 }); jewel(cv, H.X(1.0), H.y - 2.6, 0.8, 0.9, C.gem); }
  if (!back) emblem(cv, C.emb, H.X(side ? 6.6 : 0), H.y - 4.2, 2.3, tr, C.gem, { sx: side ? 0.45 : 1.2 });
}
// 三角帽子（広い つば・折れた 先・帯と 宝石・星の ぬいとり）
export function wizard(cv, H, view, C) {
  const z = C.tier > 2 ? 1 : C.tier > 1 ? 0.92 : 0.86; // つばの 広さは 段で ちがう
  const K = C.head, side = view === 'side', back = view === 'back', m = K.m, tr = C.trim;
  // つばの うら
  cv.part({ ol: 'line' });
  if (!back) cv.ell(H.X(side ? -0.4 : 0), H.y - 3.0, (side ? 11.6 : 12.0) * z, 2.2, K.in, { bulge: 0.5, bias: -0.25 });
  // 山
  cv.part({ ol: 'line' });
  const id = cv.cur, d = side ? 1 : back ? -1 : 1;
  const p = side ? [[7.0, -4.2], [5.6, -7.6], [2.4, -11.4], [-1.6, -14.6], [-6.4, -15.6], [-9.6, -12.8], [-6.2, -12.6], [-5.4, -10.4], [-7.6, -7.0], [-8.4, -4.2]]
    : [[-7.8, -4.2], [-6.4, -7.8], [-4.2, -11.6], [-0.8, -15.2], [4.4, -16.4], [8.2, -13.2], [4.6, -13.0], [4.8, -10.6], [6.8, -7.2], [7.8, -4.2]].map(([u, v]) => [u * d, v]);
  cv.poly(at(H, p), m, { cx: 0.85, cy: 0.5 });
  for (const q of side ? [[[4.8, -8.4], [-0.6, -8.0], [-6.0, -9.6]], [[2.6, -11.2], [-1.6, -10.6], [-5.4, -11.4]], [[-1.8, -14.2], [-3.6, -12.6], [-6.2, -12.7]]] : [[[-6.0, -8.4], [0, -7.6], [5.4, -9.4]], [[-4.0, -11.6], [0, -10.6], [4.6, -11.6]], [[-0.8, -15.0], [1.8, -13.0], [4.4, -13.2]]]) { const c = at(H, bez(...q.map(([u, v]) => [side ? u : u * d, v]), 6)); cv.crease(c, 0.3, -0.5, { parts: [id] }); cv.crease(c.map(([x, y]) => [x, y - 0.6]), 0.24, 0.32, { parts: [id] }); }
  // 先の 玉
  if (C.tier > 1) { const tip = side ? [-9.4, -12.2] : [8.2 * d, -12.4]; jewel(cv, H.X(tip[0]), H.y + tip[1], 0.9, 0.95, C.gem, null, tr); }
  // つば
  cv.part({ ol: 'line' });
  const br = cv.cur, w = (side ? 11.4 : 12.4) * z, y = back ? -2.8 : -4.0;
  const up = arc(side ? -0.4 : 0, y, w, 2.6, 180, 360, 16), dn = back ? arc(0, y, w, 2.6, 0, 180, 16) : arc(side ? -0.4 : 0, y, w, 1.1, 0, 180, 16);
  cv.poly(at(H, [...up, ...dn]), m, { cx: 0.7, cy: 0.7, bias: 0.06 });
  edge(cv, at(H, dn.map(([u, v]) => [u, v - 0.3])), br, tr, 0.42);
  edge(cv, at(H, up.map(([u, v]) => [u, v + 0.28])), br, tr, 0.24);
  // 帯
  cv.part({ ol: 'line' });
  const b = cv.cur;
  cv.poly(at(H, side ? [[6.6, -6.8], [-8.0, -6.6], [-8.6, -4.4], [7.2, -4.8]] : [[-7.0, -6.9], [0, -6.2], [7.0, -6.9], [7.9, -4.8], [0, -3.7], [-7.9, -4.8]]), K.band, { cx: 0.8, cy: 0.5 });
  edge(cv, at(H, side ? [[7, -6.6], [-8.2, -6.4]] : bez([-7.2, -6.7], [0, -5.4], [7.2, -6.7], 6)), b, tr, 0.24);
  edge(cv, at(H, side ? [[7.4, -5.0], [-8.6, -4.6]] : bez([-8, -4.9], [0, -2.9], [8, -4.9], 6)), b, tr, 0.24);
  if (!back) emblem(cv, C.emb, H.X(side ? 5.2 : 0), H.y - 5.4, C.tier > 1 ? 2.2 : 1.6, tr, C.gem, { sx: side ? 0.55 : 1.2 });
  if (!K.plain) for (const [u, v] of side ? [[1.4, -9.6], [-3.4, -8.8]] : [[-3.4, -9.6], [3.2, -9.0], [0.4, -12.8]]) { cv.part({ ol: 'none', clip: id, cast: false }); emblem(cv, 'spark', H.X(u * d), H.y + v, 0.9, tr, C.gem, { clip: id, flat: true }); }
}
// 船長の 大帽子（三方に そり上がる つば・羽かざり・小さな 冠の ふち）
export function captain(cv, H, view, C) {
  if (!cv.mg.l) { const X = H.X, f = view === 'side' ? 0.95 : 0.9; H = { ...H, X: (u) => X(u * f) }; } // よはくの ない 絵では すこし せまく
  const K = C.head, side = view === 'side', back = view === 'back', m = K.m, tr = C.trim;
  // 羽かざり
  const s = back ? -1 : 1;
  for (const q of K.small ? (side ? [[[1.0, -6.0], [-5.4, -13.0], [-10.4, -8.0]]] : [[[4.6, -6.0], [7.0, -14.0], [11.6, -9.6]]].map((l) => l.map(([u, v]) => [u * s, v]))) : side ? [[[1.0, -6.0], [-6.4, -13.6], [-12.0, -7.6]], [[1.0, -5.4], [-6.0, -10.4], [-11.0, -4.6]]] : [[[5.0, -7.0], [7.6, -15.4], [13.4, -10.0]], [[5.4, -6.2], [8.6, -12.0], [13.0, -6.6]]].map((l) => l.map(([u, v]) => [u * s, v]))) {
    cv.part({ ol: 'line' });
    const id = cv.cur, c = at(H, bez(...q, 7));
    cv.stroke(c, [0.7, 1.3, 1.6, 1.6, 1.45, 1.2, 0.8, 0.3], K.plume, { lw: 0.9 });
    cv.crease(c, 0.13, 0.4, { parts: [id] });
    for (let i = 1; i < 7; i++) cv.crease([[c[i][0], c[i][1]], [c[i][0] + (side ? -0.9 * H.facing : 0.9 * s), c[i][1] + 1.5]], 0.12, -0.42, { parts: [id] });
  }
  // 山
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(at(H, side ? [[6.8, -3.6], ...arc(-0.6, -4.2, 7.6, 6.6, -10, -180, 14), [-8.4, -3.2]] : [[-7.8, -3.4], ...arc(0, -4.2, 7.8, 6.8, 180, 360, 14), [7.8, -3.4]]), m, { cx: 0.85, cy: 0.7 });
  // そり上がった つば
  cv.part({ ol: 'line' });
  const b = cv.cur;
  const p = side ? [[9.8, -5.6], [7.0, -7.6], [2.0, -8.0], [-4.0, -8.6], [-10.6, -8.4], [-9.0, -3.2], [-2.0, -2.0], [6.4, -2.4]]
    : back ? [[-11.6, -8.2], [-6.0, -8.8], [0, -9.8], [6.0, -8.8], [11.6, -8.2], [9.2, -3.4], [4, -1.6], [0, -1.2], [-4, -1.6], [-9.2, -3.4]]
      : [[-11.6, -8.2], [-6.6, -8.4], [-2.6, -10.2], [0, -11.4], [2.6, -10.2], [6.6, -8.4], [11.6, -8.2], [9.4, -4.0], [5.0, -2.6], [0, -2.9], [-5.0, -2.6], [-9.4, -4.0]];
  if (K.small) for (const q of p) { q[0] *= 0.84; q[1] = -2.2 + (q[1] + 2.2) * 0.66; }
  cv.poly(at(H, p), m, { cx: 0.8, cy: 0.75, bias: 0.06 });
  const top = side ? p.slice(0, 5) : back ? p.slice(0, 5) : p.slice(0, 7);
  edge(cv, at(H, top.map(([u, v]) => [u * 0.985, v + 0.4])), b, tr, 0.5);
  edge(cv, at(H, top.map(([u, v]) => [u * 0.9, v + 1.5])), b, tr, 0.16);
  if (!back) emblem(cv, C.emb, H.X(side ? 5.6 : 0), H.y - (K.small ? 5.4 : 6.4), K.small ? 1.7 : 2.7, tr, C.gem, { sx: side ? 0.55 : 1.2 });
}
// ずきん（ぬのの ひだ・ふちどり・額の かざり）
export function cowl(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', m = K.m;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const p = side ? [[6.4, -4.6], ...arc(-0.5, -1.4, 8.5, 9.0, -28, -178, 14), [-9.4, 3.0], [-8.2, 7.4], [-3.0, 8.0], [-1.2, 5.6], [-1.6, 0.6], [1.6, -2.4]]
    : back ? [[-8.8, 1.0], ...arc(0, -1.6, 8.8, 9.2, 182, 358, 18), [8.8, 1.0], [8.6, 6.0], [4.6, 7.9], [0, 8.4], [-4.6, 7.9], [-8.6, 6.0]]
      : [[-8.9, 6.4], [-9.2, 0.6], ...arc(0, -1.6, 9.0, 9.2, 184, 356, 18), [9.2, 0.6], [8.9, 6.4], [6.4, 7.0], [6.9, 1.8], [6.2, -2.2], [3.4, -4.0], [0, -4.6], [-3.4, -4.0], [-6.2, -2.2], [-6.9, 1.8], [-6.4, 7.0]];
  cv.poly(at(H, p), m, { n: 'sphere', sph: [H.X(side ? 0.2 : -1.2), H.y - 2.6, 10.2, 10.6], cx: 0.9 });
  const F = side ? [[[2.4, -9.6], [-3.4, -8.0], [-7.0, -2.0]], [[4.6, -6.6], [-1.0, -5.0], [-5.6, 4.0]], [[-2.6, 0.6], [-4.4, 4.0], [-4.6, 7.2]]] : back ? [[[-0.4, -9.8], [-1.6, -2.0], [-1.0, 7.4]], [[-3.2, -8.6], [-5.6, -2.0], [-4.8, 6.6]], [[3.0, -8.6], [5.4, -2.0], [4.6, 6.6]]] : [[[-1.6, -10.2], [-5.4, -7.6], [-7.8, -0.8]], [[2.4, -10.0], [5.8, -7.2], [7.9, -0.8]], [[-8.0, 1.4], [-8.2, 4.0], [-7.6, 6.2]], [[8.0, 1.4], [8.2, 4.0], [7.6, 6.2]]];
  for (const q of F) { const c = at(H, bez(...q, 6)); cv.crease(c, 0.28, -0.44, { parts: [id] }); cv.crease(c.map(([x, y]) => [x - 0.6, y]), 0.22, 0.3, { parts: [id] }); }
  const rim = side ? [[6.3, -4.4], [1.7, -2.3], [-1.5, 0.6], [-1.1, 5.5], [-2.9, 7.7]] : back ? [[-8.5, 5.8], [-4.6, 7.6], [0, 8.1], [4.6, 7.6], [8.5, 5.8]] : [[-6.6, 6.8], [-7.1, 1.8], [-6.4, -2.3], [-3.5, -4.2], [0, -4.8], [3.5, -4.2], [6.4, -2.3], [7.1, 1.8], [6.6, 6.8]];
  edge(cv, at(H, rim), id, C.trim, 0.44);
  if (!back) { const u = side ? 4.9 : 0; jewel(cv, H.X(u), H.y - (side ? 4.3 : 4.9), side ? 0.6 : 0.85, 0.9, C.gem, null, C.trim); }
}
// バンダナ（ひたいの おりかえし・うしろの 結びめと たれ）
export function bandana(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', m = K.m;
  if (side || back) for (const [a, b, c] of side ? [[[-8.0, -2.4], [-10.8, -1.0], [-12.0, 2.6]], [[-7.8, -2.0], [-9.6, 1.4], [-9.4, 5.0]]] : [[[-0.4, -1.2], [-2.6, 1.4], [-2.8, 5.0]], [[0.4, -1.2], [2.2, 1.0], [3.2, 4.0]]]) { cv.part({ ol: 'line' }); const id = cv.cur, q = at(H, bez(a, b, c, 5)); cv.stroke(q, [0.5, 0.85, 1.05, 1.1, 0.95, 0.4], m, { lw: 0.85 }); cv.crease(q, 0.12, -0.4, { parts: [id] }); }
  if (!K.headband) {
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(at(H, side ? [[7.0, -3.4], ...arc(-0.6, -1.8, 8.2, 8.2, -16, -182, 14), [-8.6, -1.2], [-2, -2.2]] : [[-8.4, -2.4], ...arc(0, -1.9, 8.4, 8.4, 182, 358, 16), [8.4, -2.4], [5, back ? -1.4 : -3.4], [0, back ? -1.0 : -3.8], [-5, back ? -1.4 : -3.4]]), m, { n: 'sphere', sph: [H.X(side ? 0.2 : -1.2), H.y - 3.4, 9.6, 9.6], cx: 0.92 });
  for (const q of side ? [[[4.4, -8.0], [-2.4, -8.0], [-7.6, -3.4]], [[2.0, -5.0], [-3.0, -5.4], [-7.8, -2.8]]] : [[[-3.4, -9.2], [-5.4, -7.0], [-6.8, -4.0]], [[3.0, -9.4], [5.4, -7.2], [6.8, -4.0]], [[-0.6, -10.0], [-1.6, -7.4], [-1.6, -4.8]]]) { const c = at(H, bez(...q, 5)); cv.crease(c, 0.26, -0.42, { parts: [id] }); cv.crease(c.map(([x, y]) => [x - 0.5, y - 0.2]), 0.2, 0.3, { parts: [id] }); }
  }
  // おりかえし（headband: はちまきだけ）
  cv.part({ ol: 'line' });
  const b = cv.cur, a0 = line(view, -4.8, 8.5), a1 = line(view, -2.9, 8.6);
  cv.poly(at(H, [...a0, ...a1.slice().reverse()]), K.band || m, { cx: 0.8, cy: 0.6, bias: 0.06 });
  edge(cv, at(H, a1.map(([u, v]) => [u, v - 0.25])), b, C.trim, 0.26);
  if (back || side) { cv.part({ ol: 'line' }); cv.ell(H.X(side ? -8.4 : 0), H.y - 2.2, 1.2, 1.1, m, { bulge: 0.9 }); }
  if (!back && K.jewel) jewel(cv, H.X(side ? 5.8 : 0), H.y - (side ? 3.4 : 2.7), side ? 0.5 : 0.75, 0.75, C.gem, null, C.trim);
}
// 高い 祭りの 冠（ぬのと 金の ふち・まんなかの しるし・うしろの たれ布）
export function mitre(cv, H, view, C) {
  const K = C.head, side = view === 'side', back = view === 'back', m = K.m;
  if (back || side) for (const s of side ? [0] : [-1, 1]) { cv.part({ ol: 'line' }); const id = cv.cur, p = side ? [[-7.4, -3.4], [-5.2, -3.0], [-7.4, 6.6], [-9.8, 6.0]] : [[s * 1.0, -3.4], [s * 3.6, -3.4], [s * 4.4, 6.4], [s * 1.8, 6.4]]; cv.poly(at(H, p), m, { cx: 0.7 }); edge(cv, at(H, [p[3], p[2]].map(([u, v]) => [u, v - 0.6])), id, C.trim, 0.4); }
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const p = side ? [[6.8, -4.0], [7.0, -8.6], [4.0, -13.4], [0.4, -15.6], [-3.0, -14.0], [-7.4, -9.2], [-8.4, -3.4]] : [[-7.9, -3.6], [-8.6, -8.6], [-4.8, -13.2], [0, -16.6], [4.8, -13.2], [8.6, -8.6], [7.9, -3.6]];
  cv.poly(at(H, p), m, { cx: 0.85, cy: 0.5 });
  edge(cv, at(H, p.slice(1, -1).map(([u, v]) => [u * 0.96, v + 0.5])), id, C.trim, 0.42);
  if (!side) for (const s of [-1, 1]) cv.crease(at(H, bez([s * 5.6, -4.4], [s * 6.0, -9.0], [s * 2.4, -13.2], 6)), 0.22, -0.34, { parts: [id] });
  else cv.crease(at(H, bez([0.2, -15.0], [-1.4, -9.6], [-0.8, -4.2], 6)), 0.24, -0.42, { parts: [id] });
  if (!back) emblem(cv, C.emb, H.X(side ? 4.2 : 0), H.y - 9.0, 2.7, C.trim, C.gem, { sx: side ? 0.55 : 1.2 });
  band(cv, H, view, C.trim, -5.0, -3.0, 8.5);
}
export const HEADS = { crown, diadem, helm, wizard, captain, cowl, bandana, mitre };
