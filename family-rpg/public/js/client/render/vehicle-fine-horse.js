// こまかい 馬（茶色の馬・よろい馬・天馬・水の馬・白馬・勇者の天馬・金のたてがみ・幸運・銀河・ぜんまい）
//   ほねぐみ（足の はこび・くび・頭）は 1つ。顔つき・たてがみ・毛なみ・馬具は 馬ごとに べつの 部品で かく
import {
  cloth6, fineMat, tone, gem6, curve, bez, arc, mixC, shape, at, lock, step, hoofLeg, eye, dot, ink, wing, saddleSide,
  fur, wave, mix, clamp, INK, TAU,
} from './vehicle-fine-kit.js';

const G = 50;
// 毛の 色（おく … むこうがわの 足の 色）
export function coat(c, o = {}) {
  return { m: cloth6(c), far: cloth6(mixC(c, o.farTo || '#2a2140', o.far ?? 0.3)), muz: cloth6(o.muzzle || mixC(c, '#3a2430', 0.4)), c };
}

// ───────────── よこむきの 頭（ひだりむき。目が (0,0)） ─────────────
function headSide(cv, T, o, s) {
  const C = o.coat, mm = C.m;
  // むこうの 耳
  const earA = s.ear;
  cv.part({ ol: 'line' });
  cv.poly(T.all(shape([[3, -5], [3.4 - earA, -8.6], [5.2 - earA, -11], [6, -8], [5.8, -4.8]], 3)), C.far);
  // 頭
  const id = cv.part({ ol: 'line' });
  const head = shape([[-0.4, -5.2], [3.6, -6.2], [7, -4.6], [8.6, -0.4], [7.4, 4.6], [3.4, 7.2], [-1, 7], [-4.6, 7.6], [-7, 9.4], [-9.6, 9.4], [-11.2, 7.4], [-11, 4.4], [-8.4, 1.8], [-5, -1.8], [-2.6, -4.2]], 4);
  const sp = T([-0.2, 0.6]);
  cv.poly(T.all(head), mm, { n: 'sphere', sph: [sp[0], sp[1], 12 * T.s, 9.5 * T.s], cx: 0.95 });
  // ほおの まるみ
  cv.part({ ol: 'none', clip: id, cast: false });
  { const p = T([3.6, 1.9]); cv.ell(p[0], p[1], 5 * T.s, 5.2 * T.s, mm, { bulge: 0.8 }); }
  cv.crease(T.all([[-0.6, 6.4], [2.6, 6.9], [6.2, 5.2], [8, 1.6]]), 0.26 * T.s, -0.34, { parts: [cv.cur, id] });
  // 鼻すじの ほね・ほおぼね
  cv.crease(T.all([[-1.2, 2.6], [-4, 4], [-6.6, 5.6]]), 0.3 * T.s, -0.26, { parts: [id] });
  cv.crease(T.all([[-2, -3.4], [-5, -0.6], [-8.2, 2.7]]), 0.42 * T.s, 0.3, { parts: [id] });
  // 白い もよう
  if (o.blaze) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(T.all(shape([[-0.4, -5.6], [1.8, -4.4], [0, -2.4], [-4, 0.4], [-8, 3.8], [-9, 2.4], [-5, -2]], 3)), o.blaze, { n: [-0.3, -0.5] }); }
  // 鼻先
  const mid = cv.part({ ol: 'none', clip: [id, cv.cur], cast: false });
  { const p = T([-9.2, 6.8]); cv.ell(p[0], p[1], 3.7 * T.s, 3.9 * T.s, C.muz, { bulge: 0.9, bias: 0.06 }); }
  o.mark?.(cv, T, id);
  { const p = T([-9.6, 5.3]); dot(cv, p[0], p[1], 0.62 * T.s, 0.95 * T.s, mixC(o.dark || '#2a1520', C.c, 0.12), 0.7 + T.rot); const q = T([-10.1, 4.7]); dot(cv, q[0], q[1], 0.2, 0.25, mixC(C.c, '#ffffff', 0.35)); }
  // 口
  ink(cv, T.all(curve([[-10.9, 7.6], [-9, 7.9], [-6.9, 7.3]], 3)), mixC(o.dark || '#2a1520', C.c, 0.2));
  void mid;
  o.mask?.(cv, T, id);
  // 目
  { const p = T([-0.3, -0.5]); eye(cv, p[0], p[1], 3.9 * T.s, 4.9 * T.s, { side: 1, iris: o.iris, lid: o.lid ?? 0.1, tilt: o.tilt ?? -0.06, ir: 0.86, pr: 0.58, lash: o.lash !== false, shut: s.shut, look: [-0.3, 0], ...(o.eye || {}) }); }
  // 手づな（おもがい）
  if (o.bridle) {
    const B = o.bridle;
    cv.part({ ol: 'soft', clip: null, cast: true });
    cv.stroke(T.all(curve([[-5.4, -1.6], [-4.6, 2.6], [-4.4, 7.4]], 4)), 0.5 * T.s, B.m, { n: [-0.3, -0.2] });
    cv.part({ ol: 'soft', cast: true });
    cv.stroke(T.all(curve([[3.4, -5.4], [2.6, 0], [-0.6, 4.6], [-4.4, 5.6]], 4)), 0.46 * T.s, B.m, { n: [-0.3, -0.2] });
    cv.part({ ol: 'line', cast: false });
    for (const q of [[-4.6, 5.4]]) { const p = T(q); cv.ell(p[0], p[1], 1.05 * T.s, 1.05 * T.s, B.metal || tone('gold')); }
    if (B.gem) { const p = T([-1.6, -4.4]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 1 * T.s, 1.1 * T.s, gem6(B.gem)); }
  }
  // 手まえの 耳
  const eid = cv.part({ ol: 'line' });
  cv.poly(T.all(shape([[4.2, -4.4], [4 - earA, -8.8], [6 - earA * 1.2, -12], [7.8 - earA * 0.6, -8.6], [7.6, -4]], 3)), mm, { n: 'sphere' });
  cv.part({ ol: 'none', clip: eid, cast: false });
  cv.poly(T.all([[5.1, -5.4], [5 - earA, -8.6], [6 - earA, -10.4], [6.6, -8.4], [6.4, -5.2]]), o.earIn || cloth6(mixC(C.c, '#d88a90', 0.5)), { n: [0.4, 0.2] });
  return id;
}

// ───────────── まえむきの 頭（目の 高さが 0） ─────────────
export function headFront(cv, T, o, s) {
  const C = o.coat, mm = C.m;
  for (const d of [-1, 1]) {
    const q = d < 0 ? s.ear : s.ear2 ?? s.ear;
    const eid = cv.part({ ol: 'line' });
    const P = (x, y) => T([d * x, y]);
    cv.poly(shape([P(2, -5.4), P(3 + q * 0.4, -9.6), P(5.2 + q, -12.6), P(6.9 + q * 0.6, -9), P(6, -4.6)], 3), mm, { n: 'sphere' });
    cv.part({ ol: 'none', clip: eid, cast: false });
    cv.poly([P(3.2, -6), P(4 + q * 0.5, -9.4), P(5.2 + q, -11), P(5.7 + q * 0.5, -8.8), P(5, -5.8)], o.earIn || cloth6(mixC(C.c, '#d88a90', 0.5)), { n: [0.3, 0.2] });
  }
  const id = cv.part({ ol: 'line' });
  const half = [[0, -7.6], [3.8, -7], [6.4, -4.4], [7.2, -0.6], [6.6, 3.4], [5.2, 7], [5, 9.6], [5.4, 12], [4.4, 14.6], [2, 15.8], [0, 16]];
  const head = shape([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 3);
  const c0 = T([0, 1]);
  cv.poly(T.all(head), mm, { n: 'sphere', sph: [c0[0], c0[1], 8.6 * T.s, 13 * T.s], cx: 1 });
  // 鼻すじ・ほお・目の くぼみ
  for (const d of [-1, 1]) {
    cv.crease(T.all([[d * 2.4, -2.6], [d * 2.2, 3], [d * 2.7, 8.6]]), 0.42 * T.s, d < 0 ? 0.16 : -0.26, { parts: [id] });
    cv.crease(T.all([[d * 6.6, 3.4], [d * 4.8, 5.6], [d * 3.9, 9]]), 0.5 * T.s, -0.22, { parts: [id] });
  }
  if (o.blaze) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(T.all(shape([[0, -7.4], [1.9, -4], [1.3, 0], [1.7, 5], [2.4, 9.4], [0, 11], [-2.4, 9.4], [-1.7, 5], [-1.3, 0], [-1.9, -4]], 3)), o.blaze, { n: [-0.25, -0.4] }); }
  // 鼻先
  const mz = cv.part({ ol: 'none', clip: [id, cv.cur], cast: false });
  { const p = T([0, 12.6]); cv.ell(p[0], p[1], 6.4 * T.s, 4.7 * T.s, C.muz, { bulge: 0.85, bias: 0.08 }); }
  o.markF?.(cv, T, id);
  for (const d of [-1, 1]) {
    const p = T([d * 2.7, 11.3]); dot(cv, p[0], p[1], 0.75 * T.s, 1.05 * T.s, mixC(o.dark || '#2a1520', C.c, 0.1), d * 0.55);
    const q = T([d * 3.1 - 0.5, 10.4]); dot(cv, q[0], q[1], 0.45, 0.22, mixC(C.c, '#ffffff', 0.4));
  }
  ink(cv, T.all(curve([[-3.2, 13], [-1.6, 14.1], [0, 14.3], [1.6, 14.1], [3.2, 13]], 3)), mixC(o.dark || '#2a1520', C.c, 0.2));
  void mz;
  o.maskF?.(cv, T, id);
  for (const d of [-1, 1]) { const p = T([d * 4.5, 0]); eye(cv, p[0], p[1], 4.1 * T.s, 5.5 * T.s, { side: d, iris: o.iris, lid: o.lid ?? 0.1, tilt: o.tilt ?? 0.08, ir: 0.86, pr: 0.58, lash: o.lash !== false, shut: s.shut, look: [-d * 0.16, 0.1], ...(o.eye || {}) }); }
  if (o.bridle) {
    const B = o.bridle;
    cv.part({ ol: 'soft', cast: true });
    cv.stroke(T.all(curve([[-5.3, 7.6], [0, 8.7], [5.3, 7.6]], 4)), 0.55 * T.s, B.m, { n: [-0.1, -0.35] });
    for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); cv.stroke(T.all(curve([[d * 6, -5.4], [d * 6.9, -1], [d * 6.3, 4], [d * 5.2, 7.6]], 4)), 0.42 * T.s, B.m, { n: [-0.2, -0.2] }); cv.part({ ol: 'line', cast: false }); const p = T([d * 5.3, 7.7]); cv.ell(p[0], p[1], 0.95 * T.s, 0.95 * T.s, B.metal || tone('gold')); }
    cv.part({ ol: 'soft' }); cv.stroke(T.all(curve([[-6, -5], [0, -5.8], [6, -5]], 4)), 0.5 * T.s, B.m, { n: [-0.1, -0.35] });
    if (B.gem) { const p = T([0, -5.6]); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 1.25 * T.s, 1.35 * T.s, gem6(B.gem)); }
  }
  return id;
}

// ───────────── 馬 1とう ─────────────
//  o: coat, mane（ざいしつ）, mane2, iris, blaze, bridle, saddle, wings, fly, hoof, sock, tail, body(cv, 'side'…) など
export function horse(o) {
  const M = o.mane, M2 = o.mane2 || M;
  const ox = o.wide || 0, FX = o.fw ? o.fw / 2 : 18;
  const lift = o.fly ? 6 : 0;
  const by = 31 - lift;
  const hoof = o.hoof || cloth6('#4a3830');
  const feet = o.fly ? { st: 12, lf: 5, ds: 0.42 } : { st: 14, lf: 5, ds: 0.42 };
  const legs = (t) => ({ fn: step(t, 0.5, feet.st, feet.lf), ff: step(t, 0.66, feet.st, feet.lf), hn: step(t, 0, feet.st, feet.lf), hf: step(t, 0.14, feet.st, feet.lf) });
  const gy = G - lift;
  const fr = (m, far) => ({ m, hoof, l: [8.6, 7.2], bend: 1, r: [3.4, 1.75, 1.35], hw: 1.9, sock: o.sock && (far ? null : o.sock), feather: o.feather, shoe: o.shoe });
  const hr = (m, far) => ({ m, hoof, l: [8.4, 8.4], bend: -1, r: [4.6, 1.9, 1.4], hw: 1.95, sock: o.sock && (far ? null : o.sock), feather: o.feather, shoe: o.shoe });

  function side(cv, S, layer) {
    const t = S.t, L = legs(t), y = by;
    cv.home(ox, 0);
    if (layer === 'back') {
      if (o.wings) o.wings.far(cv, S, [33, y - 6]);
      hoofLeg(cv, [25, y + 3 + S.bob], [26 + L.ff[0], gy + L.ff[1]], { ...fr(o.coat.far, true), bias: -0.12, sock: o.sock2 });
      hoofLeg(cv, [46, y + 2 + S.bob], [47.5 + L.hf[0], gy + L.hf[1]], { ...hr(o.coat.far, true), bias: -0.12, sock: o.sock2 });
      cv.home(ox, S.bob);
      tailSide(cv, S, [51, y - 3.5], o);
      o.behind?.(cv, S, 'side');
      return;
    }
    cv.home(ox, S.bob);
    // からだ
    const id = cv.part({ ol: 'line' });
    cv.poly(shape([[17.6, y - 3], [18, y + 3], [22, y + 6.6], [30, y + 7.6], [40, y + 6.4], [47, y + 6.6], [52.4, y + 1], [51.4, y - 4.6], [46, y - 7.6], [38, y - 6.6], [31, y - 6.2], [26, y - 7.6], [21, y - 7]], 5), o.coat.m, { n: 'sphere', sph: [34, y, 19, 8.4], cx: 0.95 });
    // きん肉（かた・もも・はら）
    cv.part({ ol: 'none', clip: id, cast: false });
    cv.ell(23.2, y, 5.6, 7, o.coat.m, { bulge: 0.75, rot: 0.2 });
    cv.ell(46.6, y - 0.4, 6.4, 7.2, o.coat.m, { bulge: 0.78 });
    const all = [id, cv.cur];
    cv.crease([[28.4, y - 5], [29, y], [26.6, y + 5]], 0.42, -0.24, { parts: all });
    cv.crease([[40.6, y - 4.6], [40, y + 0.6], [42.4, y + 5.6]], 0.42, -0.24, { parts: all });
    cv.crease([[29, y + 4.8], [35, y + 5.6], [41, y + 4.6]], 0.5, -0.2, { parts: all });
    o.body?.(cv, S, id, y);
    // くび
    const nk = T0(S, o, y);
    const nid = cv.part({ ol: 'soft', root: true });
    const neck = shape([[17.4, y + 1.4], [15, y - 5], [13, y - 9.6], [nk.x + 5, nk.y + 3.4], [nk.x + 8.4, nk.y - 3.4], [20, y - 14], [25, y - 8.6], [28.6, y - 3], [25, y + 3]], 4);
    cv.poly(neck, o.coat.m, { n: 'sphere', sph: [20.5, y - 6, 8.6, 13], cx: 0.95 });
    cv.crease([[17, y - 1], [16.4, y - 6], [nk.x + 7.6, nk.y + 4.4]], 0.5, -0.22, { parts: [nid] });
    cv.crease([[24.4, y - 1], [22, y - 6], [18.6, y - 10.6]], 0.5, 0.14, { parts: [nid] });
    o.neck?.(cv, S, nid, nk, y);
    // 足（手まえ）: かた・もも は からだに とけこむ
    hoofLeg(cv, [23.6, y + 2.6], [23.6 + L.fn[0], gy + L.fn[1] - S.bob], { ...fr(o.coat.m), ol: 'soft' });
    hoofLeg(cv, [45.6, y + 1.8], [46 + L.hn[0], gy + L.hn[1] - S.bob], { ...hr(o.coat.m), ol: 'soft' });
    // くら
    o.tack?.(cv, S, y, id);
    if (o.saddle) saddleSide(cv, 34.6, y - 6, o.saddle);
    // むねの おび・手づな
    if (o.breast) { cv.part({ ol: 'line', cast: true }); cv.stroke(curve([[28, y - 2.6], [23, y + 1.6], [17.8, y + 1.2]], 5), 0.62, o.breast, { n: [-0.2, -0.3] }); }
    // 頭
    const T = at(nk.x, nk.y, nk.rot, o.hs || 0.92);
    if (o.maneFar !== false) maneSide(cv, S, nk, y, o, true);
    headSide(cv, T, o, S);
    maneSide(cv, S, nk, y, o, false);
    o.headX?.(cv, T, S);
    if (o.bridle && o.reins !== false) { cv.part({ ol: 'none', cast: true }); const p = T([-3.6, 6.4]); cv.stroke(bez(p, [mix(p[0], 27, 0.5), y - 5], [27.4, y - 8.4], 8), 0.3, o.bridle.m, { n: [-0.3, -0.4] }); }
    if (o.wings) o.wings.near(cv, S, [35, y - 4]);
    o.over?.(cv, S, 'side', y);
  }

  function front(cv, S, layer) {
    const t = S.t, y = by, cx = FX, L = legs(t);
    const legF = (d, st, far, w) => { const u = -st[1]; return [cx + d * (w + u * 0.1), gy - Math.max(0, u * 0.62)]; };
    if (layer === 'back') {
      cv.home(0, 0);
      if (o.wings) { cv.home(0, S.bob); o.wings.front(cv, S, cx, y - 5, 'front'); cv.home(0, 0); }
      for (const [d, st] of [[-1, L.hn], [1, L.hf]]) hoofLeg(cv, [cx + d * 6, y + 3 + S.bob], legF(d, st, true, 7), { ...hr(o.coat.far, true), l: [8.6, 8.4], bend: d * 0.35, bias: -0.14, hw: 2, r: [3.6, 1.9, 1.5] });
      cv.home(0, S.bob);
      cv.part({ ol: 'line' });
      cv.ell(cx, y - 1, 11.4, 8.4, o.coat.far, { bias: -0.05 });
      o.behind?.(cv, S, 'front', cx, y);
      if (o.saddle) { cv.part({ ol: 'line' }); cv.poly(shape([[cx - 11.6, y - 4], [cx - 9, y - 8], [cx, y - 9.4], [cx + 9, y - 8], [cx + 11.6, y - 4], [cx + 12, y + 3.4], [cx + 9.6, y + 3.6], [cx, y], [cx - 9.6, y + 3.6], [cx - 12, y + 3.4]], 3), o.saddle.pad, { cy: 0.4 }); }
      o.backF?.(cv, S, cx, y);
      return;
    }
    // 前足
    for (const [d, st] of [[-1, L.fn], [1, L.ff]]) { cv.home(0, 0); hoofLeg(cv, [cx + d * 5.6, y + 5 + S.bob], legF(d, st, false, 6.4), { ...fr(o.coat.m), bend: d * 0.3, r: [3.5, 2, 1.55], hw: 2.1, sock: o.sock }); }
    cv.home(0, S.bob);
    // むね
    const id = cv.part({ ol: 'soft', root: true });
    cv.poly(shape([[cx - 9.8, y - 2], [cx - 7, y - 6], [cx, y - 7.4], [cx + 7, y - 6], [cx + 9.8, y - 2], [cx + 9.8, y + 5], [cx + 6, y + 9.4], [cx, y + 10.4], [cx - 6, y + 9.4], [cx - 9.8, y + 5]], 4), o.coat.m, { n: 'sphere', cx: 0.95 });
    cv.crease([[cx, y + 4], [cx, y + 10]], 0.4, -0.3, { parts: [id] });
    o.chest?.(cv, S, id, cx, y);
    if (o.breast) { cv.part({ ol: 'line', cast: true }); cv.stroke(curve([[cx - 9.6, y + 1], [cx, y + 6.6], [cx + 9.6, y + 1]], 5), 0.66, o.breast, { n: [-0.1, -0.35] }); }
    // あぶみ
    if (o.saddle && o.saddle.stirrup !== false) for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.stroke([[cx + d * 11.6, y - 2], [cx + d * 11.8, y + 3]], 0.45, o.saddle.strap || o.saddle.seat); cv.part({ ol: 'line', cast: false }); cv.stroke([[cx + d * 10.6, y + 6], [cx + d * 11, y + 3.8], [cx + d * 12.6, y + 3.8], [cx + d * 13, y + 6], [cx + d * 10.6, y + 6]], 0.36, o.saddle.metal || tone('steel')); }
    const T = at(cx + (o.hx || 0), y - 0.5 + S.nod * 0.6, 0, o.hsf || 0.88);
    if (o.maneF) o.maneF(cv, T, S, 'back');
    headFront(cv, T, o, S);
    if (o.maneF) o.maneF(cv, T, S, 'front');
    o.headF?.(cv, T, S);
    o.over?.(cv, S, 'front', y, cx);
  }

  function back(cv, S, layer) {
    const t = S.t, y = by, cx = FX, L = legs(t);
    const legB = (d, st, w) => { const u = -st[1]; return [cx + d * w, gy - Math.max(0, u * 0.62)]; };
    if (layer === 'back') {
      cv.home(0, 0);
      for (const [d, st] of [[-1, L.fn], [1, L.ff]]) hoofLeg(cv, [cx + d * 5, y + 4 + S.bob], legB(d, st, 5.4), { ...fr(o.coat.far, true), bend: d * 0.3, bias: -0.14, sock: o.sock2 });
      cv.home(0, S.bob);
      // 人の むこうの くびと 耳（すこし ひだりを 見る）
      const T = at(cx - 1, y - 11, 0, 0.9);
      for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(T.all(shape([[d * 2, -3], [d * 3.4, -8], [d * 5.4, -10.6], [d * 6.8, -7], [d * 5.6, -2]], 3)), o.coat.m); }
      cv.part({ ol: 'line' }); cv.ell(cx - 1, y - 9, 6.6, 9, o.coat.m);
      cv.part({ ol: 'soft' }); cv.ell(cx - 1, y - 10, 2.6, 8, M);
      o.backB?.(cv, S, cx, y);
      return;
    }
    if (o.wings) { cv.home(0, S.bob); o.wings.front(cv, S, cx, y - 5, 'back'); }
    for (const [d, st] of [[-1, L.hn], [1, L.hf]]) { cv.home(0, 0); hoofLeg(cv, [cx + d * 5.8, y + 4 + S.bob], legB(d, st, 6.6), { ...hr(o.coat.m), l: [8.2, 7.6], bend: d * 0.3, hw: 2.1, r: [4.8, 2.1, 1.6], sock: o.sock }); }
    cv.home(0, S.bob);
    const id = cv.part({ ol: 'soft', root: true });
    cv.poly(shape([[cx - 11, y + 1], [cx - 9.6, y - 5], [cx - 5, y - 8], [cx, y - 8.6], [cx + 5, y - 8], [cx + 9.6, y - 5], [cx + 11, y + 1], [cx + 9.6, y + 7], [cx + 5, y + 10], [cx, y + 9], [cx - 5, y + 10], [cx - 9.6, y + 7]], 4), o.coat.m, { n: 'sphere', cx: 0.9 });
    cv.part({ ol: 'none', clip: id, cast: false });
    for (const d of [-1, 1]) cv.ell(cx + d * 5.6, y + 1.4, 5.8, 8.2, o.coat.m, { bulge: 0.85 });
    cv.crease([[cx, y - 3], [cx, y + 9]], 0.42, -0.4, { parts: [cv.cur, id] });
    o.rump?.(cv, S, id, cx, y);
    if (o.saddle) {
      const pid = cv.part({ ol: 'line' });
      const P = shape([[cx - 11.4, y - 5], [cx - 7, y - 9.6], [cx, y - 10.4], [cx + 7, y - 9.6], [cx + 11.4, y - 5], [cx + 12, y + 1.6], [cx + 8, y - 0.6], [cx, y - 2.8], [cx - 8, y - 0.6], [cx - 12, y + 1.6]], 3);
      cv.poly(P, o.saddle.pad, { cy: 0.4 });
      if (o.saddle.trim) { cv.part({ ol: 'soft', clip: pid, cast: false }); cv.stroke(curve([[cx - 12, y + 1.4], [cx - 8, y - 0.8], [cx, y - 3], [cx + 8, y - 0.8], [cx + 12, y + 1.4]], 5), 0.7, o.saddle.trim, { n: [-0.1, -0.3] }); }
      cv.part({ ol: 'line' });
      cv.poly(shape([[cx - 7.4, y - 7], [cx - 6, y - 11], [cx, y - 12], [cx + 6, y - 11], [cx + 7.4, y - 7], [cx + 4, y - 5.4], [cx, y - 5], [cx - 4, y - 5.4]], 3), o.saddle.seat, { n: 'sphere' });
    }
    if (o.crupper) { cv.part({ ol: 'line' }); cv.stroke([[cx, y - 4], [cx, y - 0.6]], 0.55, o.crupper, { n: [-0.2, -0.3] }); }
    tailBack(cv, S, [cx, y - 2.4], o);
    o.over?.(cv, S, 'back', y, cx);
  }

  return {
    paint(cv, view, layer, S) { if (view === 'side') side(cv, S, layer); else if (view === 'front') front(cv, S, layer); else back(cv, S, layer); },
    fx: o.fx, ghost: o.ghost,
  };
}
// 頭の いち（うなずき）
function T0(S, o, y) { return { x: 11.4 + S.nod * 0.5, y: y - 15.4 + (o.hy || 0) + S.nod * 0.7, rot: -0.1 + (o.hrot || 0) + S.nod * 0.035 }; }

// ───────────── たてがみ・しっぽ ─────────────
function maneSide(cv, S, nk, y, o, far) {
  const st = o.maneStyle || 'flow', M = o.mane, M2 = o.mane2 || M, len = o.maneLen || 1;
  // くびの うえの 線（頭の うしろ → かた）
  const crest = curve([[nk.x + 5.4, nk.y - 5.4], [nk.x + 8, nk.y - 3], [20.4, y - 13.4], [24.6, y - 9], [27, y - 6.4]], 4);
  if (far) return;
  if (st === 'none') return;
  const n = o.maneN || 9;
  const sw = S.sway;
  for (let i = n - 1; i >= 0; i--) {
    const u = i / (n - 1), p = crest[Math.round(u * (crest.length - 1))];
    const w = wave(S.t, -u * 0.55 - 0.1) * sw, L = (st === 'short' ? 3.2 : 6.6) * len * (1 - u * 0.22);
    const drop = st === 'wild' ? 0.05 : 0.42;
    const tip = [p[0] + L * (0.95 - drop * 0.3) + 0.3, p[1] + L * drop + w * 1.5 + (st === 'wild' ? -1.2 : 0)];
    const mid = [p[0] + L * 0.42, p[1] - L * 0.12 + w * 0.6];
    lock(cv, [p[0] - 0.9, p[1] + 0.5], mid, tip, st === 'short' ? 1.35 : 1.7, i % 3 === 1 ? M2 : M, { tip: 0.16, bias: i % 2 ? 0.05 : -0.04, cast: i % 3 === 0 });
  }
  // てまえに たれる ふさ（かたの ほうから 頭の ほうへ かさねる）
  if (st === 'flow') for (let i = n - 2; i >= 0; i--) {
    const u = (i + 0.3) / (n - 1), p = crest[Math.min(crest.length - 1, Math.round(u * (crest.length - 1)))];
    const w = wave(S.t, -u * 0.55 - 0.3) * sw, L = 6.6 * len * (1 - u * 0.12);
    lock(cv, [p[0] - 1.2, p[1] + 0.3], [p[0] - 1 + u, p[1] + L * 0.5], [p[0] + 3 + w * 1.3, p[1] + L * 0.94 + w * 0.5], 1.55, i % 2 ? M : M2, { tip: 0.14, bias: i % 2 ? 0 : 0.1, cast: i % 2 === 0, ease: 1.9 });
  }
  // まえがみ
  if (o.fore !== false) {
    const w = wave(S.t, 0.2) * sw;
    for (const [a, b, c, r, k] of [[[5.6, -5.4], [2.6, -7], [-1.2, -3.8 + w * 0.3], 1.3, M2], [[6, -5.2], [3.6, -5], [1.6, -1.4 + w * 0.3], 1.25, M]]) {
      const q = at(nk.x, nk.y, nk.rot, o.hs || 0.92);
      lock(cv, q(a), q(b), q(c), r, k, { tip: 0.15, cast: true });
    }
  }
}
function tailSide(cv, S, p, o) {
  if (o.tail === 'none') return;
  const M = o.tailM || o.mane, M2 = o.tailM2 || o.mane2 || M, k = o.tailLen || 1;
  const w = wave(S.t, -0.35) * S.sway, w2 = wave(S.t, -0.6) * S.sway;
  cv.part({ ol: 'line' });
  cv.lock([p[0] - 2, p[1]], [p[0] + 2.4, p[1] - 2.6], [p[0] + 5, p[1] + 1.6], 1.6, 1.5, M);
  const tips = [[13.4, 4.6], [13.2, 7.4], [12.2, 10], [10.6, 12.4], [8.4, 14], [12.6, 6.2], [11, 9.4], [9.4, 11.8]];
  tips.forEach(([x, y], i) => {
    const q = i > 4, j = q ? i - 5 + 0.6 : i;
    const e = [p[0] + x * k + w2 * 1.4, p[1] + y * k + w * (2.2 - j * 0.25)];
    lock(cv, [p[0] + 0.8 + j * 0.3, p[1] - 0.7 + j * 0.4], [p[0] + 8 * k - j * 0.55, p[1] - 1.8 + j * 1.35 + w * 0.7], e, q ? 1.7 : 2.4, i % 2 ? M2 : M, { tip: 0.2, ol: i ? 'soft' : 'line', bias: q ? 0.1 : i === 4 ? -0.12 : 0, ease: 2.6 });
  });
}
function tailBack(cv, S, p, o) {
  if (o.tail === 'none') return;
  const M = o.tailM || o.mane, M2 = o.tailM2 || o.mane2 || M, k = o.tailLen || 1, w = wave(S.t, -0.2) * S.sway;
  [[-3, 13.4], [3.2, 13], [-1.4, 15.2], [1.6, 14.8], [0, 15.8]].forEach(([x, y], i) => {
    lock(cv, [p[0] + x * 0.12, p[1]], [p[0] + x * 1.15 + w * 0.5, p[1] + y * 0.45], [p[0] + x * 0.8 + w * 2, p[1] + y * k], 2.1, i % 2 ? M2 : M, { tip: 0.2, ol: i < 2 ? 'line' : 'soft', cast: i > 1, bias: i === 2 ? 0.08 : 0, ease: 1.8 });
  });
  cv.part({ ol: 'soft' });
  cv.ell(p[0], p[1] + 0.4, 2, 1.7, M);
}
// まえの たてがみ: りょうがわに ながれる ＋ まえがみ
export function maneFront(o) {
  const M = o.mane, M2 = o.mane2 || M, L = o.len || 1;
  return (cv, T, S, layer) => {
    const w = S.sway;
    if (layer === 'back') {
      for (const d of [-1, 1]) for (let i = 0; i < 4; i++) {
        const a = wave(S.t, 0.1 * i + (d > 0 ? 0.2 : 0)) * w;
        if (o.one && d !== o.one) continue;
        lock(cv, T([d * (3 + i * 0.9), -6 + i * 0.8]), T([d * (9.4 + i * 0.5), -4 + i * 2.4]), T([d * (9.4 + i * 0.2 + a * 0.7) , (3.6 + i * 2.6) * L]), 1.9, i % 2 ? M2 : M, { tip: 0.2, ol: i ? 'soft' : 'line', root: false });
      }
      return;
    }
    const a = wave(S.t, 0.3) * w * 0.4;
    for (const [p0, p1, p2, r, m] of o.fore || [
      [[2.4, -7.6], [4.6, -5.6], [3.2 + a, -1.8], 1.5, M2], [[-2.2, -7.8], [-4.4, -5.4], [-3.4 + a, -2.2], 1.5, M], [[0.6, -8.4], [1.6, -4.6], [0.4 + a, 1], 1.75, M]]) lock(cv, T(p0), T(p1), T(p2), r, m, { tip: 0.15, cast: true, ol: 'line' });
  };
}
