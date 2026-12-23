// こまかい 竜: きょうりゅうの子（ヨッシー）・子どもの竜・雷をまとう金の竜 と、長い体の 竜（火竜・二ひきの竜・火影の大火竜・天かける竜）
import {
  cloth6, fineMat, tone, gem6, mixC, shape, at, curve, bez, lock, step, pawLeg, eye, dot, ink, tufted, scales, batWing, crest, starPts, saddleSide, cloudBank, motes, wave, mix, clamp, INK, TAU,
} from './vehicle-fine-kit.js';
import { beast, flameTuft, softWhite, bushy, fluff } from './vehicle-fine-beast.js';

const gold = tone('gold'), leather = tone('leather'), steel = tone('steel');
const ivory = fineMat({ r: ['#6e5644', '#a88c66', '#dcc490', '#f6e6be', '#fffae6', '#ffffff'], ln: '#4a3430' });

// ───────────── つのの ある 顔（4本足の 竜） ─────────────
// h: m, bel（あご・はな）, horn, hornL, ears（ひれの 耳）, web, spike, iris, lid, tilt, cute（まるい 顔）, fang, scale
export function dragonSide(h) {
  return (cv, T, S) => {
    const s = T.s;
    const horn = (dx, m2) => { cv.part({ ol: 'line' }); const L = h.hornL || 8; const a = T([5.4 + dx, -5.4]), b = T([8.4 + dx, -5.8 - L * 0.62]), c = T([10.4 + dx + L * 0.5, -5 - L * 0.86]); cv.lock(a, b, c, 1.7 * s, 0.25, m2, { ease: 1.1 }); for (let i = 1; i < 4; i++) { const u = i / 5, v = 1 - u, x = v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], y = v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]; cv.crease([[x - 1.3, y - 0.5], [x + 1.3, y + 0.6]], 0.16, -0.5, { parts: [cv.cur] }); } };
    horn(-3, h.hornFar || h.horn);
    // ほおの ひれ
    const fin = (m, w, dx, k) => { const f = S.ear * 0.5; const id = cv.part({ ol: 'line' }); const tips = [[13.6 + dx, -3.4 + f], [15 + dx, 0.8 + f], [13 + dx, 4.6 + f]]; cv.poly(T.all([[6.4 + dx, -2.6], tips[0], [11.6 + dx, -0.9 + f], tips[1], [11 + dx, 2.4 + f], tips[2], [6.8 + dx, 4]]), w, { n: 'sphere' }); for (const t of tips) cv.crease(T.all([[7 + dx, 0.6], t]), 0.24, k, { parts: [id] }); void m; };
    if (h.web) { fin(h.m, h.web, 0, -0.4); }
    const id = cv.part({ ol: 'line' }), c = T([1.4, 0.4]);
    const P = h.cute
      ? [[-1.8, -5.4], [2.4, -7.6], [7, -6.2], [9.6, -1.6], [8.8, 3.8], [4.8, 7.2], [-0.6, 7.4], [-5.6, 7], [-9, 5.4], [-9.8, 2.2], [-8, -0.6], [-4.6, -1.8]]
      : [[-1.4, -4.8], [2.4, -6.8], [7, -5.6], [9.4, -1.6], [8.4, 3.6], [4.4, 7], [-0.6, 7.2], [-6, 7.2], [-10.6, 6.2], [-12.4, 3.6], [-11.6, 0.8], [-9, -0.6], [-5, -1.4]];
    cv.poly(T.all(shape(P, 4)), h.m, { n: 'sphere', sph: [c[0], c[1], 11.4 * s, 8.4 * s] });
    // 下あご
    const jid = cv.part({ ol: 'soft', clip: id, cast: false });
    cv.poly(T.all(shape([[-13, 5], [-8, 5], [-2, 5.2], [3, 4], [5.4, 7], [0, 9], [-12, 9]], 3)), h.bel, { n: 'sphere' }); void jid;
    if (h.scale !== false) scales(cv, id, ...T([1.6, 0]), ...T([8.6, 4.4]), { gap: 1.8, h: 1.3, d: 0.24, skip: (x, y) => cv.partAt(cv.X(x), cv.Y(y)) !== id });
    const lx = h.cute ? 0 : -2.2;
    ink(cv, T.all(curve([[-9.4 + lx, 4.8], [-6 + lx * 0.6, 5.3], [-2, 5.4], [2, h.cute ? 3.8 : 4.2]], 4)), h.line || '#1c1020');
    if (h.fang) for (const [x, k] of [[-8.6, 1.9], [-5.4, 1.4], [-2.4, 1.2]]) { cv.part({ ol: 'line', cast: false }); const p = T([x, 5]); cv.poly([[p[0] - 0.6, p[1]], [p[0] + 0.6, p[1]], [p[0], p[1] + k * s]], softWhite, { n: [-0.3, -0.3] }); } else { cv.part({ ol: 'line', cast: false }); const p = T([-6.6, 5]); cv.poly([[p[0] - 0.55, p[1]], [p[0] + 0.55, p[1]], [p[0], p[1] + 1.3 * s]], softWhite, { n: [-0.3, -0.3] }); }
    // 鼻
    { const p = T([-8.2 + lx, 0.8]); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 1.5 * s, 1.2 * s, h.m, { bias: 0.1 }); dot(cv, p[0] - 0.3, p[1] + 0.1, 0.45 * s, 0.6 * s, h.line || '#1c1020', 0.4); }
    if (h.noseHorn) { const p = T([-7.4 + lx, -0.6]); cv.part({ ol: 'line', cast: false }); cv.lock([p[0] - 0.2, p[1] + 0.6], [p[0] - 0.8, p[1] - 1.4], [p[0] - 0.4, p[1] - 2.8 * s], 1 * s, 0.2, h.horn); }
    if (h.cheek) cv.glaze(...T([3.4, 3.2]), 2 * s, 1.3 * s, h.cheek, 0.55);
    const w = h.eyeW || 1;
    const E = T([-0.5, -1.4]); eye(cv, E[0], E[1], 4 * s * w, 4.7 * s * w, { side: 1, iris: h.iris, lid: h.lid ?? 0.1, tilt: h.tilt ?? 0.05, pupil: h.pupil || 'slit', pr: h.pr ?? 0.6, shut: S.shut, look: [-0.3, 0], ir: h.ir || 0.88, bold: h.bold, smile: h.cute });
    if (h.brow) { cv.part({ ol: 'line', cast: true }); const b = T.all(curve([[-4.8, -2.6], [-2, -4.8], [2.6, -5.6], [5.6, -6.6]], 4)); cv.stroke(b, b.map((_, i) => 0.5 + 0.75 * Math.sin((i / (b.length - 1)) * 2.4)), h.brow, { bias: 0.06 }); }
    horn(0, h.horn);
    h.extraS?.(cv, T, S);
  };
}
export function dragonFront(h) {
  return (cv, T, S) => {
    const s = T.s;
    for (const d of [-1, 1]) {
      const P = (x, y) => T([d * x, y]), L = h.hornL || 8, f = (d < 0 ? S.ear : S.ear2) * 0.6;
      if (h.web) { const id = cv.part({ ol: 'line' }); const tips = [[14.6, -4.2 + f], [15.8, 0.4 + f], [13.4, 4.4 + f]]; cv.poly([P(6, -3), P(...tips[0]), P(12, -1.6 + f), P(...tips[1]), P(11.4, 2 + f), P(...tips[2]), P(6.6, 4)], h.web, { n: 'sphere' }); for (const t of tips) cv.crease([P(7, 0.4), P(...t)], 0.24, -0.4, { parts: [id] }); }
      cv.part({ ol: 'line' }); const a = P(4.6, -5), b = P(8.4, -6.6 - L * 0.4), c = P(7.6 + L * 0.36, -7 - L * 0.98); cv.lock(a, b, c, 1.9 * s, 0.25, h.horn, { ease: 1.1 });
      for (let i = 1; i < 4; i++) { const u = i / 5, v = 1 - u, x = v * v * a[0] + 2 * u * v * b[0] + u * u * c[0], y = v * v * a[1] + 2 * u * v * b[1] + u * u * c[1]; cv.crease([[x - 1.5, y - 0.4 * d], [x + 1.5, y + 0.5 * d]], 0.16, -0.5, { parts: [cv.cur] }); }
    }
    const half = h.cute ? [[0, -7.8], [4.6, -7.2], [8, -4], [9.2, 0.4], [8.4, 4.6], [7, 8], [3.8, 10.4], [0, 11]] : [[0, -7], [4.6, -6.6], [7.8, -3.6], [8.8, 0], [7.6, 3.8], [6.4, 7.6], [5.6, 10.6], [3, 12.6], [0, 13]];
    const full = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])], c = T([0, 1]);
    const id = cv.part({ ol: 'line' });
    cv.poly(T.all(shape(full, 4)), h.m, { n: 'sphere', sph: [c[0], c[1], 9.8 * s, 11.6 * s] });
    const yy = h.cute ? 6.4 : 8.2;
    // あご
    cv.part({ ol: 'soft', clip: id, cast: false }); { const p = T([0, yy + 4]); cv.ell(p[0], p[1], 5.6 * s, 3 * s, h.bel, { bias: -0.05 }); }
    // 鼻先
    const sn = cv.part({ ol: 'soft' }); { const p = T([0, yy]); cv.ell(p[0], p[1], (h.cute ? 6.4 : 6) * s, (h.cute ? 3.6 : 3.9) * s, h.m, { bias: 0.05 }); }
    for (const d of [-1, 1]) { cv.crease(T.all([[d * 1.6, -4], [d * 1.8, 1], [d * 2.6, yy - 2.6]]), 0.45, d < 0 ? 0.16 : -0.28, { parts: [id] }); }
    if (h.scale !== false) { scales(cv, id, ...T([-3.6, -5.2]), ...T([3.6, -2.6]), { gap: 1.8, h: 1.3, d: 0.24, skip: (x, y) => cv.partAt(cv.X(x), cv.Y(y)) !== id }); for (const d of [-1, 1]) scales(cv, id, ...T([Math.min(d * 5.4, d * 8.4), 2.6]), ...T([Math.max(d * 5.4, d * 8.4), 5.4]), { gap: 1.7, h: 1.3, d: 0.26 }); }
    ink(cv, T.all(curve([[-5.6, yy + 0.8], [-3, yy + 2.9], [0, yy + 2.3], [3, yy + 2.9], [5.6, yy + 0.8]], 5)), h.line || '#1c1020');
    for (const d of [-1, 1]) {
      for (const [x, k] of h.fang ? [[3.9, 2.4], [1.9, 1.3]] : [[3, 1.4]]) { cv.part({ ol: 'line', cast: false }); const p = T([d * x, yy + 2]); cv.poly([[p[0] - 0.65, p[1]], [p[0] + 0.65, p[1]], [p[0] - d * 0.1, p[1] + k * s]], softWhite, { n: [-0.3, -0.3] }); }
      const p = T([d * 2.4, yy - 1.6]); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 1.5 * s, 1.2 * s, h.m, { bias: 0.14 }); dot(cv, p[0] + d * 0.2, p[1] + 0.2, 0.75 * s, 0.6 * s, h.line || '#1c1020', d * 0.5);
      if (h.cheek) cv.glaze(...T([d * 7, 4.6]), 2 * s, 1.3 * s, h.cheek, 0.55);
    }
    void sn;
    if (h.noseHorn) { const p = T([0, yy - 3]); cv.part({ ol: 'line', cast: false }); cv.lock([p[0], p[1] + 0.8], [p[0], p[1] - 1], [p[0], p[1] - 3 * s], 1.2 * s, 0.2, h.horn); }
    const w = h.eyeW || 1;
    for (const d of [-1, 1]) {
      const p = T([d * 4.7, -0.6]); eye(cv, p[0], p[1], 4.4 * s * w, 5.2 * s * w, { side: d, iris: h.iris, lid: h.lid ?? 0.1, tilt: h.tilt ?? 0.05, pupil: h.pupil || 'slit', pr: h.pr ?? 0.6, shut: S.shut, smile: h.cute, look: [-d * 0.18, 0.05], ir: h.ir || 0.88, bold: h.bold });
      if (h.brow) { cv.part({ ol: 'line', cast: true }); const b = T.all(curve([[d * 1.4, -2.4], [d * 3.4, -4.4], [d * 6.6, -5.6], [d * 9.4, -7]], 4)); cv.stroke(b, b.map((_, i) => 0.6 + 0.85 * Math.sin((i / (b.length - 1)) * 2.4)), h.brow, { bias: 0.06 }); }
    }
    h.extraF?.(cv, T, S);
  };
}
// 4本足の 竜 1ぴき。o: h（顔）, m, far, bel, web, spike, pad, wingL など
function wyrm(o) {
  const h = o.h, B = o.bone || o.m;
  const flap = (S) => wave(S.t, 0.05);
  const wingR = (cv, S, x, y, L, far) => { // よこ: せなかから 右うえへ
    const f = flap(S), a = -0.95 + f * 0.36, P = (d, q) => [x + Math.cos(a + q) * d, y + Math.sin(a + q) * d];
    batWing(cv, [x, y], P(L * 0.42, -0.25), P(L * 0.72, 0.02), [P(L * 1.28, 0.12), P(L * 1.24, 0.5), P(L * 1.02, 0.92)], { web: far ? o.webFar : o.web, bone: far ? o.far : B, bias: far ? -0.12 : 0, end: P(L * 0.42, 1.25), claw: ivory, cs: 0.4, dip: 0.2 });
  };
  const wingF = (cv, S, cx, y, L) => { for (const d of [-1, 1]) { const f = flap(S), a = -0.72 + f * 0.36, P = (q, k) => [cx + d * (6 + Math.cos(a + k) * q), y + Math.sin(a + k) * q]; batWing(cv, [cx + d * 6, y], P(L * 0.42, -0.3), P(L * 0.74, 0), [P(L * 1.26, 0.14), P(L * 1.18, 0.55), P(L * 0.92, 1)], { web: o.web, bone: B, end: P(L * 0.4, 1.4), claw: ivory, cs: -d * 0.4, dip: 0.2 }); } };
  const spikes = (cv, pts, r) => { pts.forEach(([x, y, a, k = 1], i) => { const f = at(x, y, a, k); cv.part({ ol: 'line', cast: false }); cv.poly(f.all([[-1.3, 0.6], [-0.2, -2.6], [1.3, 0.6]]), o.spike, { n: [-0.35 + (i % 2) * 0.1, -0.3] }); void r; }); };
  const plates = (cv, all, y, x0 = 19, x1 = 46) => { const id = cv.part({ ol: 'soft', clip: all, cast: false }); cv.poly(shape([[16, y + 2.4], [24, y + 4.6], [36, y + 4.4], [x1, y + 4], [x1 + 1, y + 10], [16, y + 10]], 4), o.bel, { n: 'sphere', cy: 0.6 }); for (let x = x0; x < x1; x += 2.7) cv.crease([[x, y + 3.6], [x + 0.8, y + 6], [x + 0.4, y + 9]], 0.2, -0.5, { parts: [id] }); };
  const lift = o.lift || 0;
  return beast({
    m: o.m, far: o.far, legM: o.m, claw: ivory, wide: 6, cx: 32, by: 31 - lift, ground: 50 - lift, lf: { l: [7.8, 7.6], r: [4.2, 2.7, 2.2], pw: 3.3 }, lh: { l: [8.2, 8], r: [5.6, 2.8, 2.2], pw: 3.3 }, gait: { st: 14, lf: 4.8 },
    outline: (y) => [[17.4, y - 5], [16.8, y + 3], [21, y + 7.8], [30, y + 8.2], [40, y + 7], [47, y + 7], [53, y + 2], [52, y - 4], [46.4, y - 7.4], [38, y - 6.4], [30, y - 6.2], [23.4, y - 8]],
    body(cv, S, all, y) { plates(cv, all, y); const id = all[all.length - 1]; scales(cv, id, 19, y - 5, 25.6, y + 2, { d: 0.26 }); scales(cv, id, 43.6, y - 5, 52, y + 3, { d: 0.26 }); },
    neck(cv, S, T, y) {
      const a = T([6, 1]), id = cv.part({ ol: 'soft', root: true });
      cv.poly(shape([[17, y + 2], [14.6, y - 5], T([0.6, 5.4]), T([3.6, -3]), T([9, -4.6]), [22, y - 12], [26.6, y - 7], [27.6, y - 1], [23, y + 3.6]], 4), o.m, { n: 'sphere', sph: [20, y - 5, 9, 12] }); void a;
      const q = cv.part({ ol: 'soft', clip: id, cast: false }); const P = curve([T([1.4, 6]), [14.6, y - 5.4], [17, y + 1], [19.6, y + 4.4]], 5); cv.stroke(P, 3, o.bel); for (let i = 2; i < P.length; i += 2) cv.crease([[P[i][0] - 3, P[i][1] - 0.6], [P[i][0] + 3, P[i][1] + 0.5]], 0.2, -0.5, { parts: [q] });
      scales(cv, id, 17.6, y - 11, 25, y - 1, { d: 0.26, skip: (x, yy) => cv.partAt(cv.X(x), cv.Y(yy)) !== id });
      const c = curve([T([8.6, -4.8]), [21.4, y - 12.4], [25.6, y - 8]], 4); spikes(cv, c.map((p, i) => [p[0], p[1], 0.75 - i * 0.03, 1.1]).filter((_, i) => i % 2 === 0));
      o.collar?.(cv, S, T, y);
    },
    behind(cv, S, v, cx, y) { if (v === 'side') wingR(cv, S, 38, y - 5, o.wingL * 0.92, true); else if (v === 'front') wingF(cv, S, cx, y - 5, o.wingL * 0.94); o.behind?.(cv, S, v, cx, y); },
    tack(cv, S, y) { spikes(cv, [[43.6, y - 7.6, 0.05], [47, y - 7.4, 0.3], [50, y - 6, 0.6]]); saddleSide(cv, 34.6, y - 6, { pad: o.pad, seat: leather, trim: gold, strap: leather, metal: gold, w: 6.4, h: 7.4, mark: o.mark }); },
    head: { side: dragonSide(h), front: dragonFront(h), x: h.x ?? 9, y: h.y ?? -14, s: h.s || 1, fs: h.fs || 0.96, fy: h.fy ?? 0, back(cv, T) { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.lock(T([d * 5, -4]), T([d * 9, -8]), T([d * 11, -14]), 1.9, 0.3, h.horn); } cv.part({ ol: 'line' }); const p = T([0, 0]); cv.ell(p[0], p[1], 9, 8, o.m); } },
    chestM: o.m, pad: o.pad,
    chest(cv, S, id, cx, y) { const q = cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(cx, y + 5, 6.6, 8, o.bel); for (const k of [6, 8.4]) cv.crease(curve([[cx - 6, y + k], [cx, y + k + 1], [cx + 6, y + k]], 4), 0.2, -0.5, { parts: [q] }); scales(cv, id, cx - 10, y - 1, cx - 7, y + 6, { d: 0.28 }); scales(cv, id, cx + 7, y - 1, cx + 10, y + 6, { d: 0.28 }); },
    rump(cv, S, all, cx, y) { scales(cv, all[1], cx - 10, y - 1, cx + 10, y + 7, { d: 0.24, gap: 2 }); },
    tailS(cv, S, y) { const w = wave(S.t, -0.3) * 1.5, w2 = wave(S.t, -0.55) * 1.8; const P = [[48, y], [55, y + 2.6 + w * 0.3], [62, y + 3.6 + w], [69, y - 0.4 + w2], [73.4, y - 5.4 + w2]]; const q = bushy(cv, P, [4.6, 3.4, 2.4, 1.6, 0.7], o.m); scales(cv, q.id, 50, y - 2, 62, y + 4, { d: 0.24 }); for (const i of [3, 6, 9, 12]) { const p = q.P[i], n = q.P[i + 1]; spikes(cv, [[p[0] + 0.4, p[1] - q.R[i], Math.atan2(n[1] - p[1], n[0] - p[0]), 0.95 - i * 0.03]]); } o.tailTip?.(cv, q.P[q.P.length - 1], S, 0); },
    tailB(cv, S, cx, y) { const w = wave(S.t, -0.2) * 1.8; const q = bushy(cv, [[cx, y - 1], [cx + 1 + w * 0.3, y + 6], [cx - 2 + w, y + 12], [cx + 3 + w * 1.5, y + 14.6]], [4, 3.2, 2.2, 0.8], o.m); scales(cv, q.id, cx - 3, y, cx + 3, y + 10, { d: 0.26 }); for (const i of [1, 3, 5, 7]) { const p = q.P[i]; spikes(cv, [[p[0], p[1], 0, 0.95 - i * 0.04]]); } o.tailTip?.(cv, q.P[q.P.length - 1], S, 1); },
    over(cv, S, v, cx, y, T) { if (v === 'side') wingR(cv, S, 41, y - 3.4, o.wingL, false); if (v === 'back') wingF(cv, S, cx, y - 4, o.wingL * 0.94); o.over?.(cv, S, v, cx, y, T); },
    fx: o.fx,
  });
}
const babyDragon = (() => {
  const m = fineMat({ r: ['#0e4a3c', '#177a56', '#2aa86c', '#54cc84', '#98ecaa', '#e6ffdc'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#0c3a34' });
  return wyrm({
    m, far: cloth6('#1c6a54'), bel: fineMat({ r: ['#9a6a3c', '#d2a25c', '#f4d488', '#ffeeb8', '#fffbe2', '#ffffff'], ln: '#6a4a30' }), web: cloth6('#f2925c'), webFar: cloth6('#b8604a'), spike: cloth6('#ffb84a'), pad: cloth6('#7a4a9c'), wingL: 21,
    h: { m, bel: cloth6('#f4d488'), horn: ivory, hornL: 5.4, web: cloth6('#f2925c'), iris: ['#7a3a08', '#f0a020', '#ffee90'], cute: true, lid: 0.02, tilt: -0.04, pupil: 'round', pr: 0.5, cheek: '#ff9a7a', noseHorn: true, eyeW: 1.12, s: 1.02, fs: 1, x: 9.6, fy: 1 },
    tailTip(cv, p, S, b) { cv.part({ ol: 'line' }); const f = at(p[0], p[1], b ? 1.6 : -0.7); cv.poly(f.all(shape([[-1.4, 0], [1, -2.8], [5.4, 0], [1, 2.8]], 3)), cloth6('#ffb84a'), { n: 'sphere' }); },
    collar(cv, S, T, y) { void S; cv.part({ ol: 'line' }); cv.stroke(curve([T([2, 8.6]), T([7, 8.4]), T([11.6, 3.4])], 4), 0.95, leather); const p = T([4, 9.6]); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1] + 0.8, 1.9), gold, { n: 'bevel', bw: 0.6 }); void y; },
  });
})();
const thunderDragon = (() => {
  const m = fineMat({ r: ['#5a2c08', '#96580c', '#cf8c1a', '#f4bc34', '#ffe27a', '#fffbe0'], th: [-0.4, -0.06, 0.3, 0.66, 0.9], ln: '#46220a' });
  const el = cloth6('#38b8f4'), el2 = cloth6('#a4f0ff');
  // いなずまの 形の たてがみ
  const zig = (cv, a, b, w, mm) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, P = (u, v) => [a[0] + dx * u + nx * v * w, a[1] + dy * u + ny * v * w]; cv.part({ ol: 'line', cast: false }); cv.poly([P(0, -0.8), P(0.42, -1.1), P(0.38, -0.3), P(0.75, -0.9), P(0.7, -0.1), P(1, 0.1), P(0.6, 0.7), P(0.64, 0.2), P(0.3, 1), P(0.34, 0.4), P(0, 0.8)], mm, { n: [-0.3, -0.45] }); };
  const bolts = (g, list, S) => { for (const [pts, k] of list) if ((S.f + k) % 3 !== 2) g.bolt(pts.map(([x, y], i) => [x + (i && i < pts.length - 1 ? wave(S.t * 2, i * 0.37 + k) * 0.9 : 0), y])); };
  return wyrm({
    m, far: cloth6('#9a6a1c'), bel: fineMat({ r: ['#8a6a4a', '#c8a878', '#f0dcae', '#fff4d6', '#ffffff', '#ffffff'], ln: '#6a4a2a' }), web: fineMat({ r: ['#0e4a9c', '#1c7ad0', '#38aef0', '#78d8ff', '#c4f6ff', '#ffffff'], ln: '#0e2f6c' }), webFar: cloth6('#2a6ab0'), bone: m, spike: el2, pad: cloth6('#283a94'), wingL: 24, lift: 6,
    mark: (x, y) => { void x; void y; },
    h: {
      m, bel: cloth6('#f4e0b4'), horn: ivory, hornL: 10.5, web: el, iris: ['#0a4ab0', '#28c8ff', '#eaffff'], lid: 0.26, tilt: 0.3, fang: true, brow: m, bold: true, pr: 0.42, ir: 0.8, fs: 1, s: 1.04, x: 8.6, fy: 0.4,
      extraS(cv, T, S) { const w = wave(S.t, 0.1); [[8.4, -3.4, 15.6, -7.4], [9.6, -0.6, 17.4, -2.6], [9.6, 2.4, 17, 2.4], [8.4, 5, 14.6, 7.4]].forEach(([a, b, c, d], i) => zig(cv, T([a, b]), T([c, d + w * (i % 2 ? 0.7 : -0.7)]), 1.9, i % 2 ? el : el2)); cv.part({ ol: 'line' }); const p = T([-0.8, -5.6]); cv.ell(p[0], p[1], 1.2, 1.3, gem6('#38c8ff')); },
      extraF(cv, T, S) { const w = wave(S.t, 0.1) * 0.5; cv.part({ ol: 'line' }); const p = T([0, -4.4]); cv.poly([[p[0], p[1] - 2.6], [p[0] + 1.7, p[1]], [p[0], p[1] + 2.4], [p[0] - 1.7, p[1]]], gem6('#38c8ff'), { n: 'bevel', bw: 1 }); for (const d of [-1, 1]) for (const [a, b, c, e, i] of [[3.6, 11.8, 6.6, 16.4, 0], [1, 12.6, 1.6, 17.6, 1]]) zig(cv, T([d * a, b]), T([d * c, e + w]), 1.3, i ? el2 : el); },
    },
    tailTip(cv, p, S, b) { const f = at(p[0], p[1], b ? 1.7 : -0.8); zig(cv, f([-1, 0]), f([9.4, 0]), 2.6, el2); zig(cv, f([-0.6, 0.4]), f([6, 3.4]), 1.7, el); zig(cv, f([-0.6, -0.4]), f([6, -3.4]), 1.7, el); },
    behind(cv, S, v, cx, y) { if (v !== 'front') return; for (const d of [-1, 1]) for (const [a, b, c, e] of [[8, -3, 14.6, -8], [9, 1, 16.4, -1], [9, 5, 15.4, 6.6]]) zig(cv, [cx + d * a, y + b], [cx + d * c, y + e + wave(S.t, b * 0.1) * 0.5], 2, b === 1 ? el : el2); },
    fx(g, v, S, l) {
      const s = v === 'side';
      if (l === 'under') { g.ell(s ? 38 : 32, 26, s ? 36 : 28, 22, '#fff09a', 0.1, true); bolts(g, s ? [[[[58, 4], [62, 9], [58, 12], [64, 18]], 0], [[[8, 38], [4, 42], [8, 44], [3, 49]], 1]] : [[[[4, 6], [8, 11], [3, 14], [8, 21]], 0], [[[60, 6], [56, 11], [61, 14], [56, 21]], 1]], S); return; }
      bolts(g, s ? [[[[46, 30], [51, 33], [48, 36], [54, 40]], 1], [[[24, 34], [20, 37], [24, 40], [19, 45]], 2], [[[66, 24], [70, 28], [66, 31], [72, 36]], 0], [[[34, 40], [31, 43], [35, 45], [31, 50]], 1]] : [[[[14, 34], [9, 37], [13, 40], [7, 45]], 1], [[[50, 34], [55, 37], [51, 40], [57, 45]], 2]], S);
      motes(g, S, s ? 76 : 64, 46, ['#fff29a', '#ffffff', '#9aeaff'], 7, 1.2);
    },
  });
})();

// ───── ヨッシー（このゲームの 緑の きょうりゅうの子） ─────
const dino = (() => {
  const m = fineMat({ r: ['#1c5a24', '#2f8a30', '#52b93e', '#84dc58', '#c0f58c', '#f6ffd6'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#184420' });
  const far = cloth6('#3a8a3c'), bel = fineMat({ r: ['#a07a58', '#d4b080', '#f6e2b0', '#fff4d4', '#ffffff', '#ffffff'], ln: '#6a5a3a' }), leaf = cloth6('#ff9a3c'), leaf2 = cloth6('#ffc860'), dk = cloth6('#2f8a4a'), red = cloth6('#d8343c');
  const iris = ['#4a1c10', '#a0502a', '#ffb878'];
  const spots = (cv, id, list) => { for (const [x, y, r] of list) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, r, r * 0.85, dk, { bulge: 0.6 }); } };
  // はっぱの 形の とさか
  const frond = (cv, p, a, L, S, k, mm) => { const w = wave(S.t, k) * 0.12, f = at(p[0], p[1], a + w); const id = cv.part({ ol: 'line' }); cv.poly(f.all(shape([[0, -1.1], [L * 0.45, -L * 0.3], [L, 0], [L * 0.45, L * 0.3], [0, 1.1]], 4)), mm, { n: 'sphere' }); cv.crease(f.all([[0.4, 0], [L * 0.86, 0]]), 0.18, -0.4, { parts: [id] }); };
  const bigLeg = (cv, S, hip, st, mm, b, gy = 50) => { const f = [hip[0] + st[0], gy + st[1]]; return pawLeg(cv, hip, f, { m: mm, claw: b ? null : ivory, l: [8, 8.4], r: [6.6, 3, 2.5], pw: 4.6, bend: -1, bias: b ? -0.12 : 0, ol: b ? 'line' : 'soft' }); };
  return {
    paint(cv, v, layer, S) {
      const y = 31, st = (p) => step(S.t, p, 17, 6.4, 0.45), A = st(0), B = st(0.5);
      cv.home(0, S.bob);
      if (v === 'side') {
        if (layer === 'back') {
          const w = wave(S.t, -0.3) * 1.4, w2 = wave(S.t, -0.55) * 1.6;
          const q = bushy(cv, [[46, y + 1], [53, y + 1.6 + w * 0.3], [59.6, y - 1 + w], [64.4, y - 6.6 + w2]], [6.4, 4.2, 2.6, 1], m); spots(cv, q.all, [[53, y - 1, 1.3], [58, y - 2.6 + w, 1]]);
          frond(cv, q.P[q.P.length - 1], -0.95, 6.4, S, 0, leaf); frond(cv, q.P[q.P.length - 1], -0.2, 4.6, S, 0.2, leaf2);
          cv.home(0, 0); bigLeg(cv, S, [38.6, y + 3 + S.bob], B, far, 1); cv.home(0, S.bob);
          cv.part({ ol: 'line' }); cv.stroke([[20, y + 1], [15.4, y + 3.4], [13.6, y + 1.6 + wave(S.t) * 0.6]], [1.9, 1.5, 1.4], far);
          return;
        }
        const id = cv.part({ ol: 'line' });
        cv.poly(shape([[18.4, y - 6], [16.6, y + 1], [19.4, y + 7.4], [27, y + 10], [37, y + 9.6], [46, y + 8], [51.6, y + 3], [51, y - 3], [45.4, y - 7], [37, y - 6.4], [30, y - 6.4], [24, y - 8.6]], 5), m, { n: 'sphere', sph: [34, y + 1, 18.6, 10] });
        const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([[15, y - 2], [21, y + 1], [27, y + 5.4], [35, y + 6.6], [42, y + 7], [36, y + 12], [18, y + 11]], 4), bel, { n: 'sphere' }); for (const [a, c] of [[20, 4], [24, 7], [29, 8.6], [34.4, 9]]) cv.crease([[a - 2.4, y + c + 0.6], [a + 2.4, y + c - 1]], 0.2, -0.4, { parts: [b] });
        spots(cv, id, [[44, y - 4.4, 1.6], [47.6, y - 1.6, 1.2], [42.6, y - 0.6, 1]]);
        // せなかの はっぱ
        for (const [x, yy, a] of [[43.4, y - 6.4, -1], [47.4, y - 5.6, -0.7]]) frond(cv, [x, yy], a, 4.6, S, x * 0.03, leaf);
        cv.home(0, 0); bigLeg(cv, S, [40, y + 3.4 + S.bob], A, m, 0); cv.home(0, S.bob);
        const T = at(9.6 + S.nod * 0.4, y - 14.4 + S.nod * 0.7, S.nod * 0.03);
        // くび
        const nid = cv.part({ ol: 'soft', root: true }); cv.poly(shape([[16.8, y + 1], [13.4, y - 5], T([1.4, 5.6]), T([5, -2]), T([10.4, -2.6]), [23, y - 10], [27, y - 5.4], [25.6, y], [21, y + 3]], 4), m, { n: 'sphere', sph: [19.6, y - 5, 8.6, 11] });
        const nb = cv.part({ ol: 'soft', clip: nid, cast: false }); const P = curve([T([2, 7]), [13.8, y - 5], [16.8, y + 1.4]], 4); cv.stroke(P, 2.6, bel); void nb;
        for (const [k, a] of [[[10.2, -3], -0.75], [[13, 1.4], -0.55], [[15, 6], -0.5]]) frond(cv, T(k), a, 5, S, a, k[1] === 1.4 ? leaf2 : leaf);
        saddleSide(cv, 34.6, y - 6, { pad: red, seat: cloth6('#a8242e'), trim: gold, strap: leather, metal: gold, w: 6.4, h: 7.2, mark: (x, yy) => { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x + 3, yy + 0.8, 1.5), gold); } });
        // スカーフ
        cv.part({ ol: 'line' }); cv.stroke(curve([T([3, 8]), T([8, 8.4]), T([13, 4])], 4), 1.3, red); const kw = wave(S.t, -0.2); for (const k of [0, 1]) lock(cv, T([12.6, 5]), [T([15, 5 + k * 2])[0], T([15, 4 + k * 2])[1] + kw * 0.5], [T([19, 6 + k * 3])[0], T([19, 6 + k * 3])[1] + kw], 1.1, red, { tip: 0.7, ol: 'line' });
        // 頭
        const h = cv.part({ ol: 'line' }), c = T([0.6, 0]);
        cv.poly(T.all(shape([[-1.4, -6.6], [3.4, -8.2], [8.4, -6], [10.4, -1], [9, 4.4], [4.4, 7.4], [-2, 7.8], [-7.4, 7], [-10.2, 4], [-10, 0.6], [-7.2, -1.2], [-4.2, -2.6]], 4)), m, { n: 'sphere', sph: [c[0], c[1], 11.6, 9] });
        cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(T.all(shape([[-11, 4.6], [-6, 5.2], [0, 5.4], [5, 4.6], [6, 8], [-2, 9.4], [-10, 9]], 3)), bel, { n: 'sphere' });
        spots(cv, h, [[...T([6.8, -4.4]), 1.2], [...T([8.2, -1.2]), 0.9]]);
        ink(cv, T.all(curve([[-10, 4], [-6, 5.5], [-1, 5.6], [3.6, 3.6], [4.4, 2.4]], 4)), '#1c3a1c');
        cv.part({ ol: 'line', cast: false }); { const p = T([-7, 5]); cv.poly([[p[0] - 0.6, p[1]], [p[0] + 0.6, p[1]], [p[0], p[1] + 1.4]], softWhite); }
        dot(cv, ...T([-8.6, 1]), 0.4, 0.55, '#1c3a1c', 0.4); cv.glaze(...T([3.6, 2.4]), 2.1, 1.4, '#ffa070', 0.6);
        { const p = T([-0.4, -1.8]); eye(cv, p[0], p[1], 4.4, 5.4, { side: 1, iris, lid: 0, tilt: -0.06, pr: 0.5, shut: S.shut, smile: true, look: [-0.3, 0] }); }
        frond(cv, T([4.6, -7]), -1.15, 6, S, 0.1, leaf2); frond(cv, T([2.6, -7.4]), -1.75, 5, S, 0.3, leaf);
        // 小さな 手
        cv.part({ ol: 'line' }); cv.stroke([[21.6, y + 2.4], [18.4, y + 5.6], [15.4, y + 4.4 + wave(S.t, 0.5) * 0.6]], [2, 1.6, 1.5], m);
        return;
      }
      const cx = 18, up = (q) => Math.max(0, -q[1] * 0.62);
      if (v === 'front') {
        if (layer === 'back') {
          const w = wave(S.t, -0.3); const q = bushy(cv, [[cx + 6, y + 2], [cx + 13, y + 1], [cx + 17 + w * 0.5, y - 5], [cx + 17 + w, y - 11]], [4.6, 3.2, 2.2, 1], far); frond(cv, q.P[q.P.length - 1], -1.4, 5.6, S, 0, leaf);
          cv.part({ ol: 'line' }); cv.ell(cx, y, 11.6, 9, far);
          for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 7, y - 8], [cx + d * 12, y - 5], [cx + d * 12.6, y + 2.6], [cx + d * 8, y + 2]], 3), red); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[cx + d * 12, y - 5], [cx + d * 12.6, y + 2.4], [cx + d * 8, y + 2]], 3), 0.6, gold); }
          return;
        }
        for (const [d, q] of [[-1, A], [1, B]]) { cv.home(0, 0); pawLeg(cv, [cx + d * 7.4, y + 6 + S.bob], [cx + d * 8.2, 50 - up(q)], { m, claw: ivory, l: [7, 7], r: [5.6, 3.4, 2.8], pw: 4.4, dir: 0, bend: d * 0.3 }); }
        cv.home(0, S.bob);
        const id = cv.part({ ol: 'soft', root: true }); cv.poly(shape([[cx - 10, y - 3], [cx, y - 8], [cx + 10, y - 3], [cx + 11, y + 5], [cx + 6, y + 11.4], [cx, y + 12.6], [cx - 6, y + 11.4], [cx - 11, y + 5]], 4), m, { n: 'sphere' });
        const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(cx, y + 6, 7, 8, bel); for (const k of [8, 10.4]) cv.crease(curve([[cx - 6, y + k], [cx, y + k + 0.9], [cx + 6, y + k]], 4), 0.2, -0.4, { parts: [b] });
        const T = at(cx, y - 0.4 + S.nod * 0.5, 0, 0.98);
        for (const d of [-1, 1]) { frond(cv, T([d * 7.4, -5]), d > 0 ? -0.5 : Math.PI + 0.5, 5.6, S, 0.2 * d, leaf); frond(cv, T([d * 9, -0.6]), d > 0 ? -0.1 : Math.PI + 0.1, 5, S, 0.3 * d, leaf2); }
        const h = cv.part({ ol: 'line' }), c = T([0, 0]), half = [[0, -8.2], [5, -7.6], [9, -4], [10.4, 1], [10, 6], [6.4, 9.6], [0, 10.6]];
        cv.poly(T.all(shape([...half, ...half.slice(1, -1).reverse().map(([a, q]) => [-a, q])], 4)), m, { n: 'sphere', sph: [c[0], c[1], 11, 10.4] });
        cv.part({ ol: 'soft', clip: h, cast: false }); { const p = T([0, 9.6]); cv.ell(p[0], p[1], 7.6, 3.6, bel); }
        cv.part({ ol: 'soft', cast: false }); { const p = T([0, 5.4]); cv.ell(p[0], p[1], 7.4, 3.3, m, { bias: 0.05 }); }
        spots(cv, h, [[...T([-6, -5.4]), 1.1], [...T([6.4, -5]), 1], [...T([8, -2.8]), 0.8]]);
        ink(cv, T.all(curve([[-7, 5.8], [-4, 8], [0, 8.7], [4, 8], [7, 5.8]], 5)), '#1c3a1c');
        for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); const p = T([d * 3.4, 8]); cv.poly([[p[0] - 0.6, p[1]], [p[0] + 0.6, p[1]], [p[0], p[1] + 1.4]], softWhite); dot(cv, ...T([d * 1.9, 4]), 0.5, 0.55, '#1c3a1c', d * 0.4); cv.glaze(...T([d * 7.8, 4]), 2, 1.4, '#ffa070', 0.6); const e = T([d * 5, -0.9]); eye(cv, e[0], e[1], 4.7, 5.8, { side: d, iris, lid: 0, tilt: -0.06, pr: 0.5, shut: S.shut, smile: true, look: [-d * 0.18, 0.05] }); }
        for (const [a, L, k, mm] of [[-2.3, 5.4, 0.1, leaf], [-0.84, 5.4, 0.3, leaf], [-1.57, 7, 0.2, leaf2]]) frond(cv, T([Math.cos(a) * 1.6, -7]), a, L, S, k, mm);
        cv.part({ ol: 'line' }); cv.stroke(curve([T([-7, 9.8]), T([0, 12]), T([7, 9.8])], 4), 1.1, red); cv.part({ ol: 'line' }); { const p = T([0, 12]); cv.poly(starPts(p[0], p[1], 1.8), gold, { n: 'bevel', bw: 0.6 }); }
        return;
      }
      if (layer === 'back') { cv.part({ ol: 'line' }); cv.ell(cx - 1, y - 11, 9.6, 8.6, m); for (const d of [-1, 1]) frond(cv, [cx - 1 + d * 8, y - 14], d > 0 ? -0.5 : Math.PI + 0.5, 5.6, S, 0.2 * d, leaf); return; }
      for (const [d, q] of [[-1, A], [1, B]]) { cv.home(0, 0); pawLeg(cv, [cx + d * 7, y + 5 + S.bob], [cx + d * 8, 50 - up(q)], { m, l: [7, 7], r: [6.2, 3.2, 2.7], pw: 4.2, dir: 0, bend: d * 0.3 }); }
      cv.home(0, S.bob);
      const id = cv.part({ ol: 'soft', root: true }); cv.poly(shape([[cx - 11.6, y + 1], [cx - 9.6, y - 5.4], [cx, y - 9], [cx + 9.6, y - 5.4], [cx + 11.6, y + 1], [cx + 9, y + 8], [cx, y + 10.6], [cx - 9, y + 8]], 4), m, { n: 'sphere' }); spots(cv, id, [[cx - 7, y + 3, 1.5], [cx + 7.6, y + 1.4, 1.3], [cx + 5.4, y + 5.6, 1.1], [cx - 4.6, y + 6, 1]]);
      const pid = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 11.4, y - 5], [cx - 7, y - 9.6], [cx, y - 10.4], [cx + 7, y - 9.6], [cx + 11.4, y - 5], [cx + 11.8, y + 1], [cx, y - 1.6], [cx - 11.8, y + 1]], 3), red, { cy: 0.4 }); cv.part({ ol: 'soft', clip: pid, cast: false }); cv.stroke(curve([[cx - 11.8, y + 0.8], [cx, y - 1.8], [cx + 11.8, y + 0.8]], 6), 0.75, gold);
      const w = wave(S.t, -0.2) * 1.6, q = bushy(cv, [[cx, y + 1], [cx + 1 + w * 0.3, y + 7], [cx - 1 + w, y + 12], [cx + 3 + w * 1.4, y + 15.6]], [5, 3.6, 2.4, 1], m); spots(cv, q.all, [[cx + 1, y + 4, 1.2]]); for (const i of [1, 4, 7]) frond(cv, q.P[i], -1.57, 4 - i * 0.12, S, i * 0.05, leaf); frond(cv, q.P[q.P.length - 1], 0.9, 5.4, S, 0, leaf2);
    },
  };
})();

// ───────────── 長い 体の 竜 ─────────────
//  c: m（うろこ）, bel（はら）, far, mane・mane2, horn, iris, whisk（ひげ）, tuft(しっぽの さき), hornType: 'antler' | 'sweep' | 'flame', mark
const HEAD_LINE = '#1c0c18';
function manes(cv, list, S, o) { list.forEach(([a, b, c, r = 1.7], i) => { const w = wave(S.t * (o.fast ? 2 : 1), -i * 0.13) * (o.sw ?? 0.9); lock(cv, a, [b[0], b[1] + w * 0.4], [c[0] + w * 0.4, c[1] + w], r, i % 2 ? o.mane2 : o.mane, { tip: 0.14, ol: 'line', cast: false, ease: 1.7, root: false }); }); }
function longHeadSide(cv, T, S, c) {
  const s = T.s, w = wave(S.t, 0.1);
  const P = (x, y) => T([x, y]);
  const horn = (dx, m) => {
    if (c.hornType === 'flame') { manes(cv, [[P(4 + dx, -4.6), P(5 + dx, -9.6), P(9.6 + dx, -14), 1.7]], S, { mane: m, mane2: m, sw: 0.6 }); return; }
    const a = P(4 + dx, -5), b = P(6 + dx, -10), e = P(10.6 + dx, -14.4); cv.part({ ol: 'line' }); cv.lock(a, b, e, 1.25 * s, 0.3, m, { ease: 1 });
    if (c.hornType === 'antler') { cv.part({ ol: 'line' }); cv.lock(P(5.8 + dx, -8.6), P(4.6 + dx, -11.6), P(5.6 + dx, -15), 0.85 * s, 0.25, m); cv.part({ ol: 'line' }); cv.lock(P(7.6 + dx, -10.8), P(10 + dx, -10.6), P(12 + dx, -10), 0.75 * s, 0.25, m); }
  };
  horn(-2.8, c.hornFar || c.horn);
  manes(cv, [[P(5, -4), P(9.4, -7), P(13.4, -8.4), 1.9], [P(7, -2), P(11, -3.4), P(14.8, -3.4), 2], [P(7.4, 1), P(12, 1), P(16.4, 3), 2], [P(6.4, 4), P(11, 5.6), P(16, 8.6), 1.8], [P(3.6, 6), P(7, 9), P(10.4, 13), 1.6]].reverse(), S, c);
  const id = cv.part({ ol: 'line' }), ce = P(0, 0);
  cv.poly(T.all(shape([[-2, -4.4], [1.8, -6], [6, -5], [8.6, -1], [7.8, 3.6], [4, 6.8], [-1, 6.6], [-6.4, 6.2], [-11.4, 6], [-14, 3.8], [-13.6, 0.8], [-11, -1.4], [-8, -0.8], [-5, -1.2]], 4)), c.m, { n: 'sphere', sph: [ce[0] - 1, ce[1], 12.4 * s, 8 * s] });
  cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(T.all(shape([[-14.6, 4.6], [-9, 4.6], [-2, 4.8], [3, 3.6], [4.6, 7], [-3, 9], [-13, 8.6]], 3)), c.bel, { n: 'sphere' });
  if (c.mark) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(T.all(shape([[-6, -1.6], [-1.6, -5], [4, -6.4], [8, -4], [3.6, -3.6], [6, -1.4], [1.6, -2.4], [-2, -3]], 3)), c.mark, { n: [-0.2, -0.4] }); }
  // きば・口
  ink(cv, T.all(curve([[-13.8, 3.6], [-9, 4.8], [-3, 4.9], [1.6, 3.4], [3.4, 1.8]], 4)), HEAD_LINE);
  for (const [x, k] of [[-11.6, 2.6], [-8.4, 1.7], [-5.2, 1.4], [-2.2, 1.3]]) { cv.part({ ol: 'line', cast: false }); const p = P(x, 4.3); cv.poly([[p[0] - 0.62 * s, p[1]], [p[0] + 0.62 * s, p[1]], [p[0], p[1] + k * s]], softWhite, { n: [-0.3, -0.3] }); }
  { cv.part({ ol: 'soft', cast: false }); const p = P(-11.6, -0.4); cv.ell(p[0], p[1], 2 * s, 1.7 * s, c.m, { bias: 0.1 }); dot(cv, p[0] - 0.3 * s, p[1] + 0.3 * s, 0.6 * s, 0.7 * s, HEAD_LINE, 0.4); }
  scales(cv, id, ...P(2, 0), ...P(7.4, 3.4), { gap: 1.7 * s, h: 1.25 * s, d: 0.26, skip: (x, y) => cv.partAt(cv.X(x), cv.Y(y)) !== id });
  { const p = P(-0.8, -1.2); eye(cv, p[0], p[1], 4.4 * s, 4 * s, { side: 1, iris: c.iris, lid: 0.27, tilt: 0.28, pr: 0.4, pupil: 'slit', shut: S.shut, look: [-0.35, 0], ir: 0.8, bold: true, white: c.white }); }
  { cv.part({ ol: 'line' }); const b = T.all(curve([[-5.4, -1.4], [-3, -4], [1.4, -5.2], [5.4, -6.4]], 4)); cv.stroke(b, b.map((_, i) => (0.5 + 0.9 * Math.sin((i / (b.length - 1)) * 2.5)) * s), c.brow || c.m, { bias: 0.08 }); }
  // あごひげ・長い ひげ
  manes(cv, [[P(-4, 6.4), P(-3.4, 9.4), P(0.4, 12), 1.1], [P(-7, 6.4), P(-7.4, 9.6), P(-4.4, 12.6), 1.2]], S, { ...c, sw: 0.5 });
  cv.part({ ol: 'line', cast: true }); { const p = [P(-12.4, 1.4), P(-15.6, 5 + w * 0.3), P(-13, 10 + w), P(-6, 11 + w * 1.4), P(-1, 14.4 + w * 1.6)]; const q = curve(p, 5); cv.stroke(q, q.map((_, i) => (0.72 - 0.5 * (i / q.length)) * s), c.whisk, { n: [-0.2, -0.4] }); }
  horn(0, c.horn);
}
function longHeadFront(cv, T, S, c) {
  const s = T.s, P = (d, x, y) => T([d * x, y]), w = wave(S.t, 0.1);
  for (const d of [-1, 1]) {
    manes(cv, [[P(d, 5, -4), P(d, 11, -9), P(d, 14.6, -14), 2], [P(d, 7, -2), P(d, 13.4, -5), P(d, 18.4, -8), 2.1], [P(d, 7.6, 1), P(d, 14, 0), P(d, 19.4, -1.6), 2.1], [P(d, 7, 4), P(d, 12.6, 5), P(d, 17, 5.4), 2], [P(d, 5.6, 7), P(d, 9.6, 9.6), P(d, 13, 12), 1.8]].reverse(), S, c);
    if (c.hornType === 'flame') manes(cv, [[P(d, 3.6, -4.4), P(d, 5, -10.6), P(d, 9.4, -16), 1.9]], S, { mane: c.horn, mane2: c.horn, sw: 0.5 });
    else { cv.part({ ol: 'line' }); cv.lock(P(d, 3.6, -4.6), P(d, 5.6, -11), P(d, 11.6, -14.6), 1.5 * s, 0.3, c.horn, { ease: 1 }); if (c.hornType === 'antler') { cv.part({ ol: 'line' }); cv.lock(P(d, 5.6, -9), P(d, 4.6, -12), P(d, 5.6, -15.6), 0.95 * s, 0.25, c.horn); cv.part({ ol: 'line' }); cv.lock(P(d, 8.4, -12), P(d, 11, -11.4), P(d, 13.6, -10.4), 0.85 * s, 0.25, c.horn); } }
  }
  const half = [[0, -6.4], [4.4, -6], [7.8, -3.2], [8.8, 0.6], [7.4, 4], [6.8, 7.4], [6.6, 10.4], [4, 13], [0, 13.8]], ce = T([0, 1.6]);
  const id = cv.part({ ol: 'line' });
  cv.poly(T.all(shape([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4)), c.m, { n: 'sphere', sph: [ce[0], ce[1], 9.6 * s, 12 * s] });
  if (c.mark) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(T.all([[0, 4], [-1.6, 0], [-1.2, -2.4], [-3.6, -1.6], [-3.4, -4.4], [-6.4, -5], [-2.6, -7.4], [2.6, -7.4], [6.4, -5], [3.4, -4.4], [3.6, -1.6], [1.2, -2.4], [1.6, 0]]), c.mark, { n: [-0.2, -0.4] }); }
  // 口の なか・下あご
  cv.part({ ol: 'soft', clip: id, cast: false }); { const p = T([0, 13]); cv.ell(p[0], p[1], 6 * s, 2.9 * s, c.bel); }
  cv.part({ ol: 'line', cast: false }); cv.poly(T.all(shape([[-6, 8.6], [0, 9.6], [6, 8.6], [4.6, 11.8], [0, 12.6], [-4.6, 11.8]], 4)), cloth6('#8a1a2c')); cv.part({ ol: 'none', clip: cv.cur, cast: false }); { const p = T([0, 12.4]); cv.ell(p[0], p[1], 2.8 * s, 1.5 * s, cloth6('#ff8a8a')); }
  for (const d of [-1, 1]) for (const [x, y, k] of [[4.4, 9, 3], [2.2, 9.4, 1.5]]) { cv.part({ ol: 'line', cast: false }); const p = P(d, x, y); cv.poly([[p[0] - 0.75 * s, p[1]], [p[0] + 0.75 * s, p[1]], [p[0] - d * 0.2, p[1] + k * s]], softWhite, { n: [-0.3, -0.3] }); }
  // 鼻先
  cv.part({ ol: 'soft' }); cv.poly(T.all(shape([[-6.6, 6.4], [-5.4, 3.6], [-2, 2.8], [0, 3.2], [2, 2.8], [5.4, 3.6], [6.6, 6.4], [5.4, 9.2], [2.4, 9.6], [0, 8.8], [-2.4, 9.6], [-5.4, 9.2]], 4)), c.m, { n: 'sphere', bias: 0.04 });
  for (const d of [-1, 1]) { const p = P(d, 3, 5); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 2.1 * s, 1.7 * s, c.m, { bias: 0.14 }); dot(cv, p[0] + d * 0.3 * s, p[1] + 0.4 * s, 0.95 * s, 0.75 * s, HEAD_LINE, d * 0.5); cv.crease(T.all([[d * 1.4, -4], [d * 1.6, 0], [d * 1.8, 3]]), 0.45, d < 0 ? 0.16 : -0.3, { parts: [id] }); scales(cv, id, ...T([Math.min(d * 5, d * 8), 2.6]), ...T([Math.max(d * 5, d * 8), 4.8]), { gap: 1.6, h: 1.2, d: 0.28 }); }
  for (const d of [-1, 1]) {
    const p = P(d, 4.6, -0.6); eye(cv, p[0], p[1], 5 * s, 4.7 * s, { side: d, iris: c.iris, lid: 0.27, tilt: 0.32, pr: 0.4, pupil: 'slit', shut: S.shut, look: [-d * 0.22, 0.05], ir: 0.78, bold: true, white: c.white });
    cv.part({ ol: 'line' }); const b = T.all(curve([[d * 1.2, -0.8], [d * 3, -3.4], [d * 6.6, -5], [d * 10, -7.4]], 4)); cv.stroke(b, b.map((_, i) => (0.6 + 1.05 * Math.sin((i / (b.length - 1)) * 2.5)) * s), c.brow || c.m, { bias: 0.08 });
    cv.part({ ol: 'line' }); const q = curve([P(d, 5.4, 6.4), P(d, 10, 8.4 + w * 0.4), P(d, 14.4, 5.4 + w * d), P(d, 18, 8 + w * 1.4), P(d, 19, 12.6 + w * 1.8)], 5); cv.stroke(q, q.map((_, i) => (0.8 - 0.56 * (i / q.length)) * s), c.whisk, { n: [-0.2, -0.4] });
  }
  if (c.gem) { cv.part({ ol: 'line' }); const p = T([0, -4]); cv.ell(p[0], p[1], 1.4 * s, 1.7 * s, gem6(c.gem)); }
}
// せんに そって: いち・むき・はんけい
function along(P, R) { return P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x: p[0], y: p[1], tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L, r: R(i / (P.length - 1)) }; }); }
// 長い 体。flip: はらを 上に（さかさの 所）
function serpent(cv, pts, R, c, S, o = {}) {
  const P = curve(pts, 6), A = along(P, R), rs = A.map((a) => a.r), sd = o.flip ? -1 : 1, b0 = o.bias || 0;
  // せなかの ほのお・ひれ
  if (o.fin !== false && !o.top) for (let i = A.length - 3; i >= 2; i -= o.finStep || 3) { const a = A[i], nx = a.ty * sd, ny = -a.tx * sd, w = wave(S.t * (c.fast ? 2 : 1), -i * 0.06) * 0.5, L = 1.6 + a.r * 0.75; const bx = a.x + nx * a.r * 0.72, by = a.y + ny * a.r * 0.72; lock(cv, [bx, by], [bx + nx * L * 0.7 + a.tx * L * 0.2, by + ny * L * 0.7 + a.ty * L * 0.2], [bx + nx * L * (0.95 + w * 0.2) + a.tx * L * (1 + w * 0.3), by + ny * L * (0.95 + w * 0.2) + a.ty * L], a.r * 0.36 + 0.42, i % 2 ? c.mane2 : c.mane, { tip: 0.14, ol: 'line', cast: false, root: false, bias: b0 }); }
  const id = cv.part({ ol: 'line' });
  cv.stroke(P, rs, o.m || c.m, { bias: b0 });
  // はら
  if (!o.top) {
  const bid = cv.part({ ol: 'soft', clip: id, cast: false });
  cv.stroke(A.map((a) => [a.x - a.ty * sd * a.r * 0.72, a.y + a.tx * sd * a.r * 0.72]), rs.map((r) => r * 0.5), c.bel, { bias: b0 + 0.05 });
  for (let i = 1; i < A.length - 1; i++) { const a = A[i], k = (q) => [a.x - a.ty * sd * a.r * q, a.y + a.tx * sd * a.r * q]; if (a.r > 1.4) cv.crease([k(0.2), k(1.05)], 0.17, -0.45, { parts: [bid] }); }
  }
  // うろこ
  for (let i = 1; i < A.length - 1; i++) { const a = A[i]; if (a.r < 1.6) continue; const rows = o.top ? [-0.7, -0.3, 0.1, 0.5] : a.r > 3.6 ? [-0.66, -0.3, 0.04] : [-0.5, -0.05]; for (const [q, v] of rows.entries()) { const g = q % 2 ? 0.7 : 0, x = a.x + a.ty * sd * a.r * -v * -1 * -1 + a.tx * g, y = a.y + a.tx * sd * a.r * v + a.ty * g; const e = 0.62; const px = (u, n) => [x + a.tx * u - a.ty * sd * n, y + a.ty * u + a.tx * sd * n]; cv.crease([px(-0.2, -e), px(0.55, -e * 0.4), px(0.55, e * 0.4), px(-0.2, e)], 0.13, -0.32, { parts: [id] }); cv.crease([px(-0.5, -0.2), px(-0.5, 0.2)], 0.14, 0.24, { parts: [id] }); } }
  if (c.stripe) c.stripe(cv, id, A, sd, S);
  // うしろ すがた: せなかの まんなかに ひれ
  if (o.top) for (let i = 1; i < A.length - 1; i += 2) { const a = A[i], L = 1.1 + a.r * 0.5; lock(cv, [a.x - a.tx * 0.6, a.y - a.ty * 0.6], [a.x + a.tx * L * 0.5 - 0.7, a.y + a.ty * L * 0.5 - L * 0.5], [a.x + a.tx * L * 1.2, a.y + a.ty * L * 1.2 - L * 0.2], a.r * 0.24 + 0.4, i % 4 === 1 ? c.mane2 : c.mane, { tip: 0.14, ol: 'line', cast: false, root: false }); }
  return { A, id, P };
}
// 小さな 手足（かぎづめ）
function talon(cv, x, y, S, k, c, o = {}) {
  const w = wave(S.t, k) * 1.2, d = o.d || 1, m = o.m || c.m, z = o.z || 1;
  const e = [x + d * 3.4 * z, y + 4.4 * z + w * 0.4], h = [x + d * (1 + w * 0.3) * z, y + 7.4 * z + w * 0.5];
  cv.part({ ol: 'line', root: true }); cv.stroke([[x, y], e], [2.4 * z, 1.6 * z], m, { bias: o.bias || 0 }); cv.part({ ol: 'soft' }); cv.stroke([e, h], [1.6 * z, 1.3 * z], m, { bias: o.bias || 0 });
  if (c.cuff) flameTuft(cv, e[0] + d * 0.8, e[1] + 0.6, 0.55 * z, S, k, c.cuff, d);
  for (const a of [-0.9, -0.1, 0.7]) { cv.part({ ol: 'line', cast: false }); const q = [h[0] - d * (1.6 + a * 0.4) * z, h[1] + (0.9 + a * 1.1) * z], t = [q[0] - d * 0.9 * z, q[1] + 1.3 * z]; cv.stroke([h, q], [1.05 * z, 0.75 * z], m, { bias: o.bias || 0 }); cv.part({ ol: 'none', cast: false }); cv.stroke([q, t], [0.6 * z, 0.16], ivory); }
}
// しっぽの さきの たば
function plumeTip(cv, p, a, S, c, k = 1) { for (const [q, L] of [[-0.75, 6], [0.75, 6], [-0.35, 7.6], [0.35, 7.6], [0, 9]]) { const w = wave(S.t * (c.fast ? 2 : 1), q * 0.2) * 0.12, e = a + q * 0.75 + w; lock(cv, p, [p[0] + Math.cos(e + q * 0.25) * L * 0.55 * k, p[1] + Math.sin(e + q * 0.25) * L * 0.55 * k], [p[0] + Math.cos(e) * L * k, p[1] + Math.sin(e) * L * k], 1.6 * k, q === 0 ? c.tip || c.mane2 : c.mane, { tip: 0.14, ol: 'line', cast: false, ease: 1.5, root: false }); } }
const bodyR = (u, k = 1) => k * (u < 0.12 ? mix(4.2, 5.2, u / 0.12) : u < 0.5 ? mix(5.2, 5, (u - 0.12) / 0.38) : mix(5, 1, Math.pow((u - 0.5) / 0.5, 1.15)));
// よこの 体の せん（うねりは 頭から しっぽへ すすむ。人の 下は あまり うごかない）
const sidePath = (S, dx = 0, dy = 0, ph = 0, am = 1) => [[13, 25], [17.6, 31], [25, 34], [34, 33.4], [43, 35], [50.6, 34], [58, 31], [65, 31.6], [70.4, 27]].map(([x, y], i) => [x + dx, y + dy + wave(S.t, -i * 0.13 + ph) * am * [0.3, 0.3, 0.3, 0.3, 1.1, 1.7, 2.2, 2.4, 2.6][i]]);
const longSaddle = (cv, x, y, o) => saddleSide(cv, x, y, { pad: o.pad, seat: o.seat || leather, trim: gold, stirrup: false, w: 6, h: 6.4, mark: o.mark });
function longDragon(c, o = {}) {
  return {
    paint(cv, v, layer, S) {
      cv.home(0, S.bob);
      const cx = 18;
      if (v === 'side') {
        const P = sidePath(S);
        if (layer === 'back') { o.back?.(cv, S, v); talon(cv, 23, 35, S, 0.3, c, { m: c.far, bias: -0.1 }); talon(cv, P[5][0] + 1, P[5][1] + 2, S, 0.8, c, { m: c.far, bias: -0.1 }); return; }
        const q = serpent(cv, P, (u) => bodyR(u, o.k), c, S), e = q.A[q.A.length - 1];
        plumeTip(cv, [e.x, e.y], Math.atan2(e.ty, e.tx), S, c, o.tk || 1);
        talon(cv, 18.4, 34.4, S, 0.1, c); talon(cv, P[4][0] + 2, P[4][1] + 2, S, 0.6, c);
        longSaddle(cv, 30.6, 28.8, o);
        longHeadSide(cv, at(8.6 + S.nod * 0.4, 20.6 + S.nod * 0.6, -0.02 + S.nod * 0.03, o.hs || 0.98), S, c);
        o.front?.(cv, S, v);
        return;
      }
      if (v === 'front') {
        const w = wave(S.t, -0.1), w2 = wave(S.t, -0.35);
        if (layer === 'back') {
          o.back?.(cv, S, v);
          // 右うしろへ のぼる しっぽ と 左の うねり
          const q = serpent(cv, [[cx + 2, 33], [cx + 12, 34 + w * 0.6], [cx + 19, 28 + w], [cx + 17, 19 + w2], [cx + 21, 11 + w2], [cx + 24, 5 + w2 * 1.3]], (u) => mix(5, 1, Math.pow(u, 1.2)), c, S, { bias: -0.06 }), e = q.A[q.A.length - 1];
          plumeTip(cv, [e.x, e.y], -1.1, S, c, 0.85);
          serpent(cv, [[cx + 4, 29], [cx - 8, 26], [cx - 16.4, 29 - w * 0.6], [cx - 17, 36 - w], [cx - 9, 40]], () => 5, c, S, { bias: -0.04 });
          return;
        }
        cv.part({ ol: 'line' }); cv.poly(shape([[cx - 9.4, 26], [cx, 25], [cx + 9.4, 26], [cx + 11.6, 33], [cx + 8, 37], [cx - 8, 37], [cx - 11.6, 33]], 4), o.pad, { cy: 0.4 });
        for (const d of [-1, 1]) talon(cv, cx + d * 8.6, 37, S, d * 0.2 + 0.3, c, { d, z: 1.1 });
        longHeadFront(cv, at(cx, 32.6 + S.nod * 0.6, 0, o.fs || 1), S, c);
        o.front?.(cv, S, v);
        return;
      }
      if (layer === 'back') {
        // むこうの 頭: つの と たてがみが 見える
        const T = at(cx, 20, 0, 1); for (const d of [-1, 1]) { manes(cv, [[T([d * 5, -2]), T([d * 12, -5]), T([d * 17.4, -8]), 2], [T([d * 6, 2]), T([d * 13, 1]), T([d * 18.6, 0]), 2.1], [T([d * 5, 6]), T([d * 11, 8]), T([d * 16, 9]), 2]], S, c); cv.part({ ol: 'line' }); cv.lock(T([d * 4, -4]), T([d * 9, -10]), T([d * 14.6, -14]), 1.5, 0.3, c.horn); }
        cv.part({ ol: 'line' }); cv.ell(cx, 20, 9, 8, c.m); o.back?.(cv, S, v); return;
      }
      const w = wave(S.t, -0.2), w2 = wave(S.t, -0.45);
      for (const d of [-1, 1]) talon(cv, cx + d * 7.6, 34, S, d * 0.2, c, { d, z: 1.1 });
      const q = serpent(cv, [[cx, 27], [cx + 1, 33], [cx + 8 + w, 38.6], [cx + 3 + w, 43.6], [cx - 7 + w2, 42.4], [cx - 11 + w2 * 1.4, 45.4]], (u) => mix(6.6, 1.1, Math.pow(u, 1.25)), c, S, { top: true }), e = q.A[q.A.length - 1];
      plumeTip(cv, [e.x, e.y], 2.5, S, c, 0.8);
      const pid = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 10, 26.6], [cx - 6, 23], [cx, 22.2], [cx + 6, 23], [cx + 10, 26.6], [cx + 9.4, 32], [cx, 31], [cx - 9.4, 32]], 3), o.pad, { cy: 0.4 }); cv.part({ ol: 'soft', clip: pid, cast: false }); cv.stroke(curve([[cx - 9.4, 32], [cx, 31], [cx + 9.4, 32]], 5), 0.75, gold);
      o.front?.(cv, S, v);
    },
    fx: o.fx,
  };
}
const RED = {
  m: fineMat({ r: ['#5a0c1c', '#9a1a20', '#d63a24', '#f4673a', '#ff9c66', '#ffe0b8'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#400a18' }), far: cloth6('#94201f'), bel: fineMat({ r: ['#a4581c', '#dc922c', '#ffc65a', '#ffe494', '#fff8d6', '#ffffff'], ln: '#7a3a14' }),
  mane: fineMat({ r: ['#c03a08', '#ee7414', '#ffa526', '#ffcc48', '#ffee8e', '#ffffff'], ln: '#8a2408', emit: true }), mane2: fineMat({ r: ['#d85a0c', '#ff9620', '#ffc640', '#ffe676', '#fff8bc', '#ffffff'], ln: '#8a2408', emit: true }), tip: cloth6('#fff0a0'),
  horn: ivory, iris: ['#7a2a00', '#ffb01c', '#fff69a'], whisk: gold, hornType: 'sweep', fast: true,
};
const embers = (g, S, w, y0, y1, cols, n = 9) => { for (let i = 0; i < n; i++) { const p = (S.t + i * 0.37) % 1, x = ((i * 0.618) % 1) * w + p * 5 + Math.sin(p * 7 + i) * 0.8, y = mix(y1, y0, ((i * 0.29) % 1)) - p * 6, r = 0.7 * (1 - p) + 0.2; g.ell(x, y, r, r, cols[i % cols.length], 0.95 * (1 - p * 0.5)); } };
const fireDragon = longDragon(RED, { pad: cloth6('#2c3a80'), fx(g, v, S, l) { if (l === 'over') embers(g, S, v === 'side' ? 74 : 40, 12, 48, ['#ffb03a', '#ffe88a', '#ff7a2a']); } });

const BLACK = {
  m: fineMat({ r: ['#0a0810', '#1c1622', '#302838', '#4a4054', '#7a6c86', '#c8bcd2'], th: [-0.42, -0.08, 0.32, 0.72, 0.94], ln: '#08060c' }), far: cloth6('#221c2a'), bel: fineMat({ r: ['#a02c08', '#e0601a', '#ff9630', '#ffc65a', '#ffee9e', '#ffffff'], ln: '#6a1c08' }),
  mane: fineMat({ r: ['#8a86b8', '#bcc0e4', '#e6eaff', '#ffffff', '#ffffff', '#ffffff'], ln: '#4a3c5c', emit: true }), mane2: RED.mane, tip: softWhite, mark: softWhite, horn: gold, iris: ['#8a0010', '#ff2c2c', '#ffd070'], whisk: softWhite, brow: softWhite, hornType: 'flame', fast: true,
  // 白い ほのおの もよう
  stripe(cv, id, A, sd) { for (let i = 4; i < A.length - 5; i += 5) { const a = A[i], b = A[i + 2], c2 = A[i + 4]; const k = (q, v) => [q.x - q.ty * sd * q.r * v, q.y + q.tx * sd * q.r * v]; cv.part({ ol: 'none', clip: id, cast: false }); cv.poly([k(a, 0.3), k(a, -0.1), k(b, -0.62), k(b, -0.24), k(c2, -0.7), k(b, 0.16), k(b, 0.36)], softWhite, { n: [-0.2, -0.3] }); } },
};
const EMBER = { ...RED, m: cloth6('#f07a2a'), far: cloth6('#c0501a'), bel: cloth6('#ffe08a') };
// 小さな 分身の 竜（1ぴき分を ちぢめて かく）
const mini = (cv, x, y, s, S, k, c) => {
  const T0 = { ...S, t: (S.t + k) % 1, shut: 0 };
  cv.xf(s, s, 0, 0); cv.T.ax = x; cv.T.ay = y;
  const P = sidePath(T0, 0, 0, 0, 1.6), q = serpent(cv, P.slice(0, 8), (u) => bodyR(u, 1.15), c, T0, { finStep: 4 }), e = q.A[q.A.length - 1];
  plumeTip(cv, [e.x, e.y], 0, T0, c, 1.1);
  longHeadSide(cv, at(8, 20, 0, 1.25), T0, c);
  cv.xf(null);
};
const shadowDragon = longDragon(BLACK, {
  pad: cloth6('#a01c2c'), k: 1.06, hs: 1.04, fs: 1.04,
  back(cv, S, v) { if (v === 'side') { mini(cv, 48, 3 + wave(S.t, 0.1), 0.36, S, 0.3, EMBER); mini(cv, 56, 32 + wave(S.t, 0.6), 0.31, S, 0.7, EMBER); } else { mini(cv, -11, 5 + wave(S.t, 0.1), 0.3, S, 0.3, EMBER); mini(cv, 27, 31 + wave(S.t, 0.6), 0.28, S, 0.7, EMBER); } },
  fx(g, v, S, l) { if (l === 'over') embers(g, S, v === 'side' ? 74 : 40, 10, 48, ['#ffffff', '#ffb03a', '#ffe88a', '#ff6a2a'], 11); },
});

const JADE = {
  m: fineMat({ r: ['#5a78b4', '#93b4e0', '#c8def6', '#ecf6ff', '#ffffff', '#ffffff'], th: [-0.42, -0.1, 0.24, 0.6, 0.9], ln: '#3a5490' }), far: cloth6('#8aa8d8'), bel: fineMat({ r: ['#1c6ab8', '#3a9ae0', '#74c6f8', '#aee6ff', '#e2faff', '#ffffff'], ln: '#1c4a8c' }),
  mane: cloth6('#2c7ad8'), mane2: cloth6('#62c0f8'), tip: cloth6('#c8f2ff'), horn: gold, iris: ['#0a4a5c', '#18c0b0', '#d0ffe8'], whisk: gold, hornType: 'antler', gem: '#ff7ab0',
};
const ORB = ['#ff5a5a', '#ff9f3a', '#ffe04a', '#5ad86a', '#48c8ff', '#6a7aff', '#d070ff'];
const skyDragon = longDragon(JADE, {
  pad: cloth6('#e07aa0'), seat: cloth6('#b84a78'), k: 1.04, hs: 1.02, fs: 1.04,
  front(cv, S, v) { const b = wave(S.t, 0.2) * 0.4; if (v === 'side') { cloudBank(cv, [[17, 46 + b, 2.8], [22.6, 44.8 + b, 3.8], [28.4, 46 + b, 2.6]], 48, fluff); cloudBank(cv, [[45, 46.8 - b, 2.8], [50.4, 45.6 - b, 3.8], [56.4, 46.8 - b, 2.8]], 48.8, fluff); } else { cloudBank(cv, [[3, 48 + b, 2.8], [8.6, 47 + b, 3.6], [14, 48.4 + b, 2.4]], 50.2, fluff); cloudBank(cv, [[22.4, 48.6 - b, 2.4], [27.8, 47 - b, 3.6], [33.4, 48.2 - b, 2.8]], 50.2, fluff); } },
  fx(g, v, S, l) {
    const s = v === 'side', cx = s ? 34 : 18, rx = s ? 37 : 25, ry = s ? 25 : 25;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7 + S.t / 7) * TAU, x = cx + Math.cos(a) * rx, y = 22.5 + Math.sin(a) * ry, near = Math.sin(a) > 0;
      if (near !== (l === 'over')) continue;
      const r = near ? 2.3 : 1.8, c = ORB[(i + 7) % 7]; g.ell(x, y, r * 1.75, r * 1.75, c, 0.28, true); g.ell(x, y, r + 0.25, r + 0.25, mixC(c, '#201030', 0.6), 1); g.ell(x, y, r, r, mixC(c, '#401050', 0.2), 1); g.ell(x - 0.15, y - 0.2, r * 0.82, r * 0.8, c, 1); g.ell(x - r * 0.3, y - r * 0.36, r * 0.42, r * 0.34, '#ffffff', 0.9); g.star(x + 0.2, y + 0.35, r * 0.72, '#ffffff', 0.9);
    }
    if (l === 'over') for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.29) % 1, w = s ? 72 : 40, x = ((i * 0.618) % 1) * w + p * 5, y = 6 + i * 4.8 + Math.sin(p * TAU) * 1.3; g.ell(x, y, 0.95, 0.6, i % 2 ? '#ffc4d8' : '#ffe4ee', 0.95); g.ell(x + 0.45, y + 0.35, 0.55, 0.5, '#f58fb4', 0.95); }
  },
});

// ───── 雷と炎の 二ひきの竜 ─────
const BLUE = {
  m: fineMat({ r: ['#0e1c6a', '#1c3cac', '#2f68e0', '#5a9af8', '#9cd0ff', '#e8fbff'], th: [-0.42, -0.08, 0.3, 0.68, 0.93], ln: '#0c1450' }), far: cloth6('#1c3a9c'), bel: fineMat({ r: ['#3a7ab8', '#74bce8', '#b4e8fc', '#e0faff', '#ffffff', '#ffffff'], ln: '#28589c' }),
  mane: fineMat({ r: ['#c89a10', '#f0cc28', '#ffe95a', '#fff69c', '#fffcd8', '#ffffff'], ln: '#6a5a10', emit: true }), mane2: fineMat({ r: ['#38a8d8', '#78dcf8', '#b8f6ff', '#eaffff', '#ffffff', '#ffffff'], ln: '#1c5a94', emit: true }), tip: cloth6('#fff69c'), horn: ivory, iris: ['#7a6a00', '#ffe82c', '#ffffd8'], whisk: cloth6('#ffe95a'), hornType: 'antler',
};
const twins = {
  paint(cv, v, layer, S) {
    cv.home(0, S.bob);
    const cx = 18, hy = 2; // この 乗り物は 人の いちが 2マス 下
    if (v === 'side') {
      const A = sidePath(S, 0, hy + 1.4), pB = [[16, 17], [20.6, 26.6], [26, 34.6], [33, 38.4], [41, 33.4], [48, 27.6], [56, 28.4], [63, 34], [70.6, 34]].map(([x, y], i) => [x, y + hy + wave(S.t, -i * 0.13 + 0.5) * [0.3, 0.3, 0.3, 0.4, 1, 1.5, 2, 2.2, 2.6][i]]);
      if (layer === 'back') {
        const q = serpent(cv, pB, (u) => bodyR(u, 0.82), BLUE, S), e = q.A[q.A.length - 1]; plumeTip(cv, [e.x, e.y], Math.atan2(e.ty, e.tx), S, BLUE, 0.9);
        talon(cv, 47, 34 + hy, S, 0.7, BLUE, { m: BLUE.far });
        longHeadSide(cv, at(11.4 + S.nod * 0.4, 10.4 + hy + S.nod * 0.5, -0.06, 0.8), S, BLUE);
        return;
      }
      const q = serpent(cv, A, (u) => bodyR(u, 0.86), RED, S), e = q.A[q.A.length - 1]; plumeTip(cv, [e.x, e.y], Math.atan2(e.ty, e.tx), S, RED, 0.9);
      talon(cv, 19, 36 + hy, S, 0.1, RED); talon(cv, A[4][0] + 2, A[4][1] + 2, S, 0.6, RED);
      // 青い 竜が 手まえに まわりこむ ところ
      const mid = pB.slice(2, 5); serpent(cv, mid, () => 4, BLUE, S, { fin: false });
      longSaddle(cv, 30.6, 29 + hy, { pad: cloth6('#5a3a9c'), mark: (x, y) => { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x, y + 1.4, 1.8), gold); } });
      longHeadSide(cv, at(8.2 - S.nod * 0.4, 26.4 + hy - S.nod * 0.5, 0.02, 0.82), { ...S, nod: -S.nod }, RED);
      return;
    }
    if (v === 'front') {
      const w = wave(S.t, -0.1), w2 = wave(S.t, -0.4);
      if (layer === 'back') {
        for (const [d, c, k] of [[1, RED, 0], [-1, BLUE, 1]]) { const a = k ? w : -w; const q = serpent(cv, [[cx - d * 2, 33], [cx + d * 10, 35 + a * 0.6], [cx + d * 18, 29 + a], [cx + d * 15, 20 + w2 * d], [cx + d * 19, 12 + w2 * d], [cx + d * 21, 6 + w2 * d]], (u) => mix(4.8, 1, Math.pow(u, 1.2)), c, S, { bias: -0.05 }), e = q.A[q.A.length - 1]; plumeTip(cv, [e.x, e.y], d > 0 ? -1.1 : -2.05, S, c, 0.8); }
        return;
      }
      cv.part({ ol: 'line' }); cv.poly(shape([[cx - 9.4, 26], [cx, 25], [cx + 9.4, 26], [cx + 11.6, 33], [cx + 8, 37], [cx - 8, 37], [cx - 11.6, 33]], 4), cloth6('#5a3a9c'), { cy: 0.4 });
      longHeadFront(cv, at(cx - 9.6, 35 + S.nod * 0.6, -0.08, 0.76), S, BLUE);
      longHeadFront(cv, at(cx + 9.6, 36.4 - S.nod * 0.6, 0.08, 0.76), { ...S, nod: -S.nod }, RED);
      return;
    }
    if (layer === 'back') { for (const [d, c] of [[-1, BLUE], [1, RED]]) { const T = at(cx + d * 9, 20, 0, 0.8); for (const f of [-1, 1]) { manes(cv, [[T([f * 5, -2]), T([f * 11, -5]), T([f * 15, -8]), 2], [T([f * 6, 3]), T([f * 12, 3]), T([f * 16, 3]), 2]], S, c); cv.part({ ol: 'line' }); cv.lock(T([f * 3, -4]), T([f * 6, -10]), T([f * 9, -14]), 1.4, 0.3, c.horn); } cv.part({ ol: 'line' }); cv.ell(cx + d * 9, 20, 7, 6.6, c.m); } return; }
    const w = wave(S.t, -0.2), w2 = wave(S.t, -0.45);
    for (const [d, c] of [[-1, BLUE], [1, RED]]) { talon(cv, cx + d * 8, 34, S, d * 0.2, c, { d }); const q = serpent(cv, [[cx + d * 3.6, 27], [cx + d * 5, 33], [cx - d * 5 + w * d, 38.6], [cx - d * 7 + w * d, 43], [cx + d * 2 + w2 * d, 46.4], [cx + d * 10 + w2 * d, 48.4]], (u) => mix(5.2, 1, Math.pow(u, 1.25)), c, S, { top: true }), e = q.A[q.A.length - 1]; plumeTip(cv, [e.x, e.y], d > 0 ? 0.2 : 2.9, S, c, 0.7); }
    const pid = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 10, 26.6], [cx - 6, 23], [cx, 22.2], [cx + 6, 23], [cx + 10, 26.6], [cx + 9.4, 32], [cx, 31], [cx - 9.4, 32]], 3), cloth6('#5a3a9c'), { cy: 0.4 }); cv.part({ ol: 'soft', clip: pid, cast: false }); cv.stroke(curve([[cx - 9.4, 32], [cx, 31], [cx + 9.4, 32]], 5), 0.75, gold);
  },
  fx(g, v, S, l) {
    if (l !== 'over') return;
    const s = v === 'side'; embers(g, S, s ? 74 : 40, 26, 50, ['#ffb03a', '#ffe88a', '#ff7a2a'], 7);
    const B = s ? [[[[2, 6], [6, 10], [3, 13], [7, 18]], 0], [[[50, 18], [54, 22], [51, 25], [56, 30]], 1], [[[66, 22], [70, 26], [67, 29], [72, 34]], 2]] : [[[[-6, 22], [-2, 26], [-5, 29], [-1, 34]], 0], [[[2, 4], [-2, 8], [1, 11], [-3, 16]], 1]];
    for (const [p, k] of B) if ((S.f + k) % 3 !== 2) g.bolt(p.map(([x, y], i) => [x + (i === 1 || i === 2 ? wave(S.t * 2, i * 0.4) * 0.8 : 0), y]));
  },
};

export const DRAGONS = { yoshi: dino, baby_dragon: babyDragon, thunder_dragon: thunderDragon, fire_dragon: fireDragon, twin_dragons: twins, kagebunshin_ryu: shadowDragon, tenkakeru_ryu: skyDragon };
void steel; void bez; void tufted; void clamp; void INK; void crest;
