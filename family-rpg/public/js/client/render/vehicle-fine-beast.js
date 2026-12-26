// こまかい けもの（大きなトラ・二またの大ねこ・大きな白い犬・パンダ・カバ）と、ぷるりん・大ガマ
//   ほねぐみ（beast）は 1つ。顔・毛なみ・しっぽ・かざりは 1ぴきずつ べつの 部品
import {
  cloth6, fineMat, tone, gem6, mixC, shape, at, curve, bez, lock, step, pawLeg, eye, dot, ink, tufted, fur, crest, tassel, cloudBank, starPts, saddleSide, motes, wave, mix, clamp, INK, TAU,
} from './vehicle-fine-kit.js';

const G = 50, gold = tone('gold'), leather = tone('leather'), steel = tone('steel');
const cv0 = { c: null };
export const softWhite = fineMat({ r: ['#706c92', '#a6a8c8', '#d2d6ea', '#f0f2fa', '#ffffff', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.48, 0.9], ln: '#5a567c' });
const black = fineMat({ r: ['#0e0b14', '#1a1622', '#28232f', '#3a3444', '#58506a', '#8a80a0'], th: [-0.4, -0.02, 0.36, 0.72, 0.94], ln: '#0a0810' });

// しま（りょうはしが とがる）
export function stripe(cv, id, pts, r, m) {
  const P = curve(pts, 4), n = P.length - 1;
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(P, P.map((_, i) => Math.max(0.16, r * Math.pow(Math.sin(Math.PI * clamp(i / n * 0.9 + 0.08)), 0.8))), m);
}
const nose = (cv, p, s, m) => { cv.part({ ol: 'line', cast: false }); cv.poly(shape([[p[0] - 1.5 * s, p[1] - 0.8 * s], [p[0], p[1] - 1.1 * s], [p[0] + 1.5 * s, p[1] - 0.8 * s], [p[0] + 0.9 * s, p[1] + 0.4 * s], [p[0], p[1] + 1.1 * s], [p[0] - 0.9 * s, p[1] + 0.4 * s]], 3), m, { n: 'sphere' }); const X = cv.X(p[0] - 0.7 * s), Y = cv.Y(p[1] - 0.6 * s); cv.px(X, Y, '#ffffff'); cv.px(X + 1, Y, '#ffffff'); };

// ───────────── ほねぐみ ─────────────
//  o: m（毛）, far（むこうの 足）, belly, paw, legs{f,h の l・r・pw}, outline(y), hipF・hipH, gait{st,lf}, head:{side,front,back,x,y}, tailS・tailB, tack など
export function beast(o) {
  const by = o.by ?? 31, gy = o.ground ?? G, FX = o.cx ?? 18, ox = o.wide || 0, g = o.gait || { st: 13, lf: 4 };
  const L = (t) => ({ fn: step(t, 0.5, g.st, g.lf, g.stance), ff: step(t, 0.68, g.st, g.lf, g.stance), hn: step(t, 0, g.st, g.lf, g.stance), hf: step(t, 0.18, g.st, g.lf, g.stance) });
  const lf = o.lf || { l: [7.6, 7.4], r: [3.9, 2.5, 2.1], pw: 3 }, lh = o.lh || { l: [8, 8], r: [5, 2.5, 2], pw: 3 };
  const base = (k, far) => ({ ...k, m: far ? o.far : o.legM || o.m, paw: far ? o.pawFar || null : o.paw, claw: far ? null : o.claw, bias: far ? -0.12 : 0 });
  const fx = o.fx0 ?? 23, hx = o.hx0 ?? 46;
  function side(cv, S, layer) {
    const y = by, A = L(S.t);
    cv0.c = cv;
    cv.home(ox, 0);
    if (layer === 'back') {
      cv.home(ox, S.bob); o.tailS?.(cv, S, y); cv.home(ox, 0);
      pawLeg(cv, [fx + 1.6, y + 3 + S.bob], [fx + 2.4 + A.ff[0], gy + A.ff[1]], { ...base(lf, true), bend: 1 });
      pawLeg(cv, [hx, y + 2 + S.bob], [hx + 1 + A.hf[0], gy + A.hf[1]], { ...base(lh, true), bend: -1 });
      cv.home(ox, S.bob);
      o.behind?.(cv, S, 'side', 34, y);
      return;
    }
    cv.home(ox, S.bob);
    const id = cv.part({ ol: 'line' });
    const P = shape(o.outline(y), 5);
    cv.poly(o.tuft ? tufted(P, o.tuft, o.gap || 2.2) : P, o.m, { n: 'sphere', sph: o.sph ? o.sph(y) : [34, y, 19, 9], cx: 0.95 });
    cv.part({ ol: 'none', clip: id, cast: false });
    cv.ell(hx + 0.4, y, 6.8, 7.6, o.m, { bulge: 0.72 });
    cv.ell(fx, y, 6, 7.6, o.m, { bulge: 0.7, rot: 0.15 });
    const all = [id, cv.cur];
    if (o.belly) { cv.part({ ol: 'none', clip: all, cast: false }); cv.poly(shape([[19, y + 4], [30, y + 5.4], [42, y + 4.6], [44, y + 9], [30, y + 10.6], [19, y + 9]], 4), o.belly, { cy: 0.6 }); all.push(cv.cur); }
    cv.crease([[28.6, y - 4], [29.2, y + 1], [27, y + 6]], 0.45, -0.2, { parts: all });
    cv.crease([[40.4, y - 4], [39.8, y + 1], [42, y + 6]], 0.45, -0.2, { parts: all });
    o.body?.(cv, S, all, y);
    const nl = pawLeg(cv, [fx, y + 2.6], [fx + A.fn[0], gy + A.fn[1] - S.bob], { ...base(lf), bend: 1, ol: 'soft' });
    const hl = pawLeg(cv, [hx, y + 1.6], [hx + A.hn[0], gy + A.hn[1] - S.bob], { ...base(lh), bend: -1, ol: 'soft' });
    o.legS?.(cv, S, nl, hl, y);
    o.tack?.(cv, S, y, all);
    const T = at((o.head.x ?? 9) + S.nod * 0.4, y + (o.head.y ?? -13) + S.nod * 0.6, (o.head.rot || 0) + S.nod * 0.03, o.head.s || 1);
    o.neck?.(cv, S, T, y);
    o.head.side(cv, T, S, o);
    o.over?.(cv, S, 'side', 34, y, T);
  }
  const lift = (st) => Math.max(0, -st[1] * 0.6);
  function front(cv, S, layer) {
    const y = by, cx = FX, A = L(S.t);
    cv0.c = cv;
    const w = o.fw || 6.8;
    if (layer === 'back') {
      cv.home(0, S.bob); o.tailF?.(cv, S, cx, y); cv.home(0, 0);
      for (const [d, st] of [[-1, A.hn], [1, A.hf]]) pawLeg(cv, [cx + d * w, y + 3 + S.bob], [cx + d * (w + 1.2), gy - lift(st)], { ...base(lh, true), r: [4, 2.6, 2.2], dir: 0, bend: d * 0.3 });
      cv.home(0, S.bob);
      cv.part({ ol: 'line' }); cv.ell(cx, y - 0.6, o.bw || 12, 8.8, o.far);
      o.behind?.(cv, S, 'front', cx, y);
      if (o.pad) { cv.part({ ol: 'line' }); cv.poly(shape([[cx - 12, y - 4], [cx - 9, y - 8.4], [cx, y - 9.6], [cx + 9, y - 8.4], [cx + 12, y - 4], [cx + 12.4, y + 2.4], [cx, y - 0.6], [cx - 12.4, y + 2.4]], 3), o.pad, { cy: 0.4 }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[cx - 12.4, y + 2.4], [cx - 11.8, y - 4], [cx - 9, y - 8.2]], 3), 0.6, o.trim || gold); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[cx + 12.4, y + 2.4], [cx + 11.8, y - 4], [cx + 9, y - 8.2]], 3), 0.6, o.trim || gold); }
      return;
    }
    for (const [d, st] of [[-1, A.fn], [1, A.ff]]) { cv.home(0, 0); const q = pawLeg(cv, [cx + d * w * 0.92, y + 4.6 + S.bob], [cx + d * w, gy - lift(st)], { ...base(lf), r: [4.2, 2.8, 2.4], pw: (lf.pw || 3) * 1.05, dir: 0, bend: d * 0.25 }); o.legF?.(cv, S, q, d); }
    cv.home(0, S.bob);
    const id = cv.part({ ol: 'soft', root: true });
    const P = shape([[cx - 10.6, y - 2], [cx - 7, y - 6], [cx, y - 7.4], [cx + 7, y - 6], [cx + 10.6, y - 2], [cx + 10.8, y + 5], [cx + 6, y + 9.6], [cx, y + 10.8], [cx - 6, y + 9.6], [cx - 10.8, y + 5]], 4);
    cv.poly(P, o.chestM || o.m, { n: 'sphere', cx: 0.95 });
    o.chest?.(cv, S, id, cx, y);
    const T = at(cx, y + (o.head.fy ?? 0.6) + S.nod * 0.5, 0, o.head.fs || 1);
    o.head.front(cv, T, S, o);
    o.over?.(cv, S, 'front', cx, y, T);
  }
  function back(cv, S, layer) {
    const y = by, cx = FX, A = L(S.t);
    cv0.c = cv;
    const w = o.fw || 6.8;
    if (layer === 'back') {
      cv.home(0, 0);
      for (const [d, st] of [[-1, A.fn], [1, A.ff]]) pawLeg(cv, [cx + d * w * 0.9, y + 3 + S.bob], [cx + d * w * 0.9, gy - lift(st)], { ...base(lf, true), dir: 0, bend: d * 0.25 });
      cv.home(0, S.bob);
      o.head.back?.(cv, at(cx, y - 10, 0, 1), S, o);
      o.behind?.(cv, S, 'back', cx, y);
      return;
    }
    cv.home(0, S.bob); o.tailU?.(cv, S, cx, y);
    for (const [d, st] of [[-1, A.hn], [1, A.hf]]) { cv.home(0, 0); const q = pawLeg(cv, [cx + d * w * 0.95, y + 4 + S.bob], [cx + d * (w + 0.5), gy - lift(st)], { ...base(lh), r: [5.2, 2.9, 2.4], pw: (lh.pw || 3) * 1.05, dir: 0, bend: d * 0.25, claw: null }); o.legF?.(cv, S, q, d); }
    cv.home(0, S.bob);
    const id = cv.part({ ol: 'soft', root: true });
    const P = shape([[cx - 11.4, y + 1], [cx - 10, y - 5], [cx - 5, y - 8.4], [cx, y - 9], [cx + 5, y - 8.4], [cx + 10, y - 5], [cx + 11.4, y + 1], [cx + 9.8, y + 7], [cx + 5, y + 10], [cx, y + 9.4], [cx - 5, y + 10], [cx - 9.8, y + 7]], 4);
    cv.poly(o.tuft ? tufted(P, o.tuft, o.gap || 2.2) : P, o.m, { n: 'sphere', cx: 0.9 });
    cv.part({ ol: 'none', clip: id, cast: false });
    for (const d of [-1, 1]) cv.ell(cx + d * 6.6, y + 2.4, 5.4, 7.4, o.m, { bulge: 0.55 });
    const all = [id, cv.cur];
    if (o.seam) cv.crease([[cx, y + 4], [cx, y + 9]], 0.4, -0.2, { parts: all });
    o.rump?.(cv, S, all, cx, y);
    if (o.pad) { const pid = cv.part({ ol: 'line' }); cv.poly(shape([[cx - 11.4, y - 5], [cx - 7, y - 9.6], [cx, y - 10.4], [cx + 7, y - 9.6], [cx + 11.4, y - 5], [cx + 11.8, y + 1], [cx, y - 1.6], [cx - 11.8, y + 1]], 3), o.pad, { cy: 0.4 }); cv.part({ ol: 'soft', clip: pid, cast: false }); cv.stroke(curve([[cx - 11.8, y + 0.8], [cx, y - 1.8], [cx + 11.8, y + 0.8]], 6), 0.75, o.trim || gold, { n: [-0.1, -0.3] }); o.padB?.(cv, cx, y - 5, pid); }
    o.tailB?.(cv, S, cx, y);
    o.over?.(cv, S, 'back', cx, y);
  }
  return { paint(cv, v, l, S) { (v === 'side' ? side : v === 'front' ? front : back)(cv, S, l); }, fx: o.fx, alt: o.alt, roof: o.roof, off: o.off };
}

// ───────────── ねこの なかまの 顔 ─────────────
//  h: m, ruff（ほおの 毛）, muz（口もと）, ear・earIn・earTip, iris, lid, tilt, nose, marks・marksF, fang, brow
export function catSide(h) {
  return (cv, T, S) => {
    const e = S.ear * 0.5;
    const ear = (dx, m, near) => {
      const id = cv.part({ ol: 'line' });
      if (h.ear === 'round') { const p = T([5 + dx, -8.4]); cv.ell(p[0], p[1], 3.3 * T.s, 3.4 * T.s, m); if (near) { cv.part({ ol: 'soft', clip: id, cast: false }); const q = T([4.6 + dx, -7.8]); cv.ell(q[0], q[1], 1.9 * T.s, 2.1 * T.s, h.earIn, { bias: -0.1 }); } } else {
        const H = h.earH || 6.6;
        cv.poly(T.all(shape([[1.6 + dx, -6.4], [2.4 + dx - e, -8 - H * 0.6], [4.8 + dx - e * 1.6, -8 - H], [7.6 + dx - e, -7 - H * 0.5], [8.6 + dx, -4.6]], 2)), m, { n: 'sphere' });
        if (h.earTip) { cv.part({ ol: 'none', clip: id, cast: false }); const q = T([4.8 + dx - e * 1.6, -8 - H]); cv.ell(q[0], q[1], 2.9 * T.s, 2.9 * T.s, h.earTip); }
        if (near) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(T.all(shape([[3 + dx, -6.6], [3.8 + dx - e, -8 - H * 0.5], [5 + dx - e, -8 - H * 0.72], [6.6 + dx - e, -7.4 - H * 0.35], [6.8 + dx, -5.6]], 2)), h.earIn, { n: [0.3, 0.1] }); }
      }
      return id;
    };
    ear(-3.6, h.far || h.m, false);
    // ほおの 毛
    const rid = cv.part({ ol: 'line' });
    cv.poly(T.all(tufted(shape([[4, -7.6], [10.4, -5], [13, 0.8], [11.4, 7], [6, 9.6], [0.4, 8.6], [-1, 2]], 4), (x, y) => (x > 3 ? 1.6 : 0.2), 2, -0.5)), h.ruff, { n: 'sphere' });
    void rid;
    const id = cv.part({ ol: 'soft' });
    const c = T([3, 0]);
    cv.poly(T.all(shape([[-3.4, -3.6], [-1, -7], [3.4, -8.6], [8.4, -7], [10.6, -2.4], [9.8, 3.4], [6, 7], [0.6, 7.6], [-3.4, 6.4], [-5.6, 4.6], [-6, 2], [-4.8, -0.8]], 4)), h.m, { n: 'sphere', sph: [c[0], c[1], 10 * T.s, 8.8 * T.s] });
    h.marks?.(cv, T, id);
    // 口もと
    cv.part({ ol: 'soft', cast: false });
    const q = T([-3.8, 6.4]); cv.ell(q[0], q[1], 3 * T.s, 1.9 * T.s, h.muz, { bias: -0.1 });
    if (h.fang) { cv.part({ ol: 'line', cast: false }); const f = T([-4, 5.8]); cv.poly([[f[0] - 0.8, f[1]], [f[0] + 0.8, f[1]], [f[0] + 0.1, f[1] + 2.6 * T.s]], softWhite, { n: [-0.3, -0.3] }); }
    const mz = cv.part({ ol: 'soft' });
    const p = T([-3.8, 4]); cv.ell(p[0], p[1], 3.7 * T.s, 2.9 * T.s, h.muz);
    ink(cv, T.all(curve([[-6.8, 5.6], [-5.2, 6.8], [-3, 6.5], [-0.8, 5]], 4)), h.line || INK);
    void mz;
    for (const [x, y] of [[-3, 3.4], [-1.8, 4.2], [-3.4, 4.8]]) { const w = T([x, y]); dot(cv, w[0], w[1], 0.2, 0.2, h.line || INK); }
    nose(cv, T([-6.7, 2.2]), 1 * T.s, h.nose);
    const E = T([-0.9, -1]); eye(cv, E[0], E[1], 3.9 * T.s, 4.3 * T.s, { side: 1, iris: h.iris, lid: h.lid ?? 0.2, tilt: h.tilt ?? 0.14, pupil: h.pupil || 'slit', pr: h.pr ?? 0.62, shut: S.shut, smile: h.smile, look: [-0.3, 0], ir: 0.88, bold: h.bold, ...(h.eye || {}) });
    if (h.brow) { cv.part({ ol: 'none', cast: false }); const b = T.all(curve([[-4.2, -3.6], [-1.6, -5], [1.8, -5.6]], 4)); cv.stroke(b, [0.3, ...b.slice(2).map(() => 0.62), 0.2], h.brow); }
    // ひげ
    for (const k of [0, 1]) ink(cv, T.all(curve([[-2, 4.6 + k * 0.9], [1.6, 5 + k * 1.4], [4.8, 4.2 + k * 2.4]], 4)), '#ffffff');
    ear(0, h.m, true);
    h.extraS?.(cv, T, S);
  };
}
export function catFront(h) {
  return (cv, T, S) => {
    for (const d of [-1, 1]) {
      const e = (d < 0 ? S.ear : S.ear2) * 0.5, P = (x, y) => T([d * x, y]);
      const id = cv.part({ ol: 'line' });
      if (h.ear === 'round') { const p = P(7.4, -8.4); cv.ell(p[0], p[1], 3.5 * T.s, 3.5 * T.s, h.m); cv.part({ ol: 'soft', clip: id, cast: false }); const q = P(7, -7.8); cv.ell(q[0], q[1], 2 * T.s, 2.1 * T.s, h.earIn, { bias: -0.1 }); } else {
        const H = h.earH || 6.6;
        cv.poly(shape([P(2.6, -7), P(5.2 + e, -8 - H * 0.6), P(7.8 + e * 1.6, -8 - H), P(9.4 + e, -6.6 - H * 0.4), P(9.6, -3)], 2), h.m, { n: 'sphere' });
        if (h.earTip) { cv.part({ ol: 'none', clip: id, cast: false }); const q = P(7.8 + e * 1.6, -8 - H); cv.ell(q[0], q[1], 2.9 * T.s, 2.9 * T.s, h.earTip); }
        cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([P(4.4, -7), P(6 + e, -8 - H * 0.5), P(7.5 + e, -8 - H * 0.7), P(8.3 + e, -7 - H * 0.3), P(8.2, -4.6)], 2), h.earIn, { n: [0.2, 0.1] });
      }
    }
    cv.part({ ol: 'line' });
    const half = [[0, -8.4], [5, -7.4], [9, -4], [11.4, 1], [11, 6], [7.4, 9.6], [3, 11.4], [0, 11.6]];
    const full = [...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])];
    cv.poly(T.all(tufted(shape(full, 4), (x, y) => (Math.abs(x) > 6 && y > -3 ? 1.7 : 0.15), 1.9, 0.2)), h.ruff, { n: 'sphere' });
    const id = cv.part({ ol: 'soft' });
    const h2 = [[0, -8.6], [4.6, -7.8], [8, -4.6], [9, 0], [8, 4.4], [5, 8], [0, 9.4]];
    const c = T([0, 0]);
    cv.poly(T.all(shape([...h2, ...h2.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4)), h.m, { n: 'sphere', sph: [c[0], c[1], 9.6 * T.s, 9.6 * T.s] });
    h.marksF?.(cv, T, id);
    // 鼻すじ
    for (const d of [-1, 1]) cv.crease(T.all([[d * 1.7, -2], [d * 1.8, 3]]), 0.35, d < 0 ? 0.12 : -0.24, { parts: [id] });
    cv.part({ ol: 'soft', cast: false });
    { const p = T([0, 8.4]); cv.ell(p[0], p[1], 2.7 * T.s, 1.9 * T.s, h.muz, { bias: -0.12 }); }
    if (h.fang) for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); const f = T([d * 2.3, 7.4]); cv.poly([[f[0] - 0.75, f[1]], [f[0] + 0.75, f[1]], [f[0] - d * 0.1, f[1] + 2.4 * T.s]], softWhite, { n: [-0.3, -0.3] }); }
    for (const d of [-1, 1]) { cv.part({ ol: d < 0 ? 'soft' : 'soft', cast: d < 0 }); const p = T([d * 2.3, 6]); cv.ell(p[0], p[1], 2.9 * T.s, 2.4 * T.s, h.muz); }
    ink(cv, T.all(curve([[-4.6, 6.8], [-2.6, 8.2], [0, 7], [2.6, 8.2], [4.6, 6.8]], 4)), h.line || INK);
    ink(cv, T.all([[0, 5], [0, 7]]), h.line || INK);
    for (const d of [-1, 1]) for (const [x, y] of [[2.6, 5.4], [3.7, 6], [2.7, 6.6]]) { const w = T([d * x, y]); dot(cv, w[0], w[1], 0.2, 0.2, h.line || INK); }
    nose(cv, T([0, 4.1]), 1.15 * T.s, h.nose);
    for (const d of [-1, 1]) {
      const p = T([d * 4.7, -0.6]);
      eye(cv, p[0], p[1], 4.3 * T.s, 4.7 * T.s, { side: d, iris: h.iris, lid: h.lid ?? 0.2, tilt: h.tilt ?? 0.18, pupil: h.pupil || 'slit', pr: h.pr ?? 0.62, shut: S.shut, smile: h.smile, look: [-d * 0.2, 0.05], ir: 0.88, bold: h.bold, ...(h.eye || {}) });
      if (h.brow) { cv.part({ ol: 'none', cast: false }); const b = T.all(curve([[d * 1.8, -3.2], [d * 4, -4.8], [d * 7.2, -5.8]], 4)); cv.stroke(b, [0.45, ...b.slice(2).map(() => 0.7), 0.2], h.brow); }
      for (const k of [0, 1]) ink(cv, T.all(curve([[d * 4.8, 5.8 + k], [d * 8, 5.4 + k * 1.6], [d * 11.4, 4.4 + k * 3]], 4)), '#ffffff');
    }
    h.extraF?.(cv, T, S);
  };
}
const catBack = (h) => (cv, T) => {
  for (const d of [-1, 1]) { const P = (x, y) => T([d * x, y]); const id = cv.part({ ol: 'line' }); if (h.ear === 'round') { const p = P(8, -5); cv.ell(p[0], p[1], 3.4, 3.4, h.m); } else { cv.poly(shape([P(3, -3), P(6, -9), P(9, -12.6), P(10.8, -7), P(9.6, -1)], 2), h.m, { n: 'sphere' }); if (h.earTip) { cv.part({ ol: 'none', clip: id, cast: false }); const q = P(9, -12.6); cv.ell(q[0], q[1], 3, 3, h.earTip); } } }
  cv.part({ ol: 'line' }); const p = T([0, 0]); cv.ell(p[0], p[1], 11, 8.8, h.m);
};
const catBody = (y) => [[17, y - 4], [17, y + 3], [21, y + 7.6], [30, y + 8.4], [40, y + 7], [47, y + 7.4], [52.6, y + 2], [52, y - 4.4], [46.6, y - 7.8], [38, y - 6.6], [30, y - 6.4], [23, y - 8]];
// もりあがった ふとい しっぽ（根もと → さき）
export function bushy(cv, pts, rs, m, o = {}) {
  const P = curve(pts, 4), R = P.map((_, i) => { const u = (i / (P.length - 1)) * (rs.length - 1), k = Math.min(rs.length - 2, Math.floor(u)); return mix(rs[k], rs[k + 1], u - k); });
  const up = [], dn = [];
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; up.push([p[0] + nx * R[i], p[1] + ny * R[i]]); dn.unshift([p[0] - nx * R[i], p[1] - ny * R[i]]); });
  const id = cv.part({ ol: 'line' });
  const out = [...up, ...dn];
  cv.poly(o.amp ? tufted(out, o.amp, o.gap || 2, o.bend ?? 0.6) : out, m, { n: 'sphere', cx: 0.85 });
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(P, R.map((r) => r * 0.92), m, { lw: 0.8 });
  return { id, all: [id, cv.cur], P, R };
}

// ───── 大きなトラ ─────
const tiger = (() => {
  const m = fineMat({ r: ['#6a2410', '#a8440f', '#d9701c', '#f29a34', '#ffc060', '#ffe6a8'], th: [-0.42, -0.08, 0.3, 0.7, 0.93], ln: '#4c1a10' });
  const far = cloth6('#a8501e'), K = black, W = softWhite;
  const st = (cv, id, list) => { for (const [r, ...p] of list) stripe(cv, id, p, r, K); };
  const h = {
    m, far, ruff: W, muz: W, ear: 'round', earIn: cloth6('#e8a8a0'), iris: ['#8a4a08', '#f0a818', '#fff08a'], lid: 0.26, tilt: 0.24, pr: 0.5, pupil: 'round', nose: cloth6('#d8606a'), fang: true, line: '#3a1420', brow: K, bold: true,
    eye: { ir: 0.72 },
    marks(cv, T, id) { st(cv, id, [[0.8, ...T.all([[2.4, -8.6], [2, -6.6], [2.6, -4.8]])], [0.7, ...T.all([[5, -8.4], [4.8, -6.2], [5.4, -4.2]])], [0.65, ...T.all([[-0.2, -7.8], [-0.2, -6.4], [0.2, -5.4]])], [0.75, ...T.all([[10.6, -3], [8.2, -2], [6, -1.6]])], [0.75, ...T.all([[10.6, 0.6], [8, 1.2], [5.6, 1.2]])], [0.7, ...T.all([[9.8, 4], [7.4, 4.2], [5.2, 3.8]])]]); },
    marksF(cv, T, id) { st(cv, id, [[0.85, ...T.all([[0, -8.6], [0, -6.4], [0, -4.4]])], [0.7, ...T.all([[-3.8, -7.9], [-2.6, -6], [-0.4, -5.4]])], [0.7, ...T.all([[3.8, -7.9], [2.6, -6], [0.4, -5.4]])]]); for (const d of [-1, 1]) st(cv, id, [[0.75, ...T.all([[d * 9.2, -1.6], [d * 8, -0.6], [d * 7.6, 0.8]])], [0.8, ...T.all([[d * 9.2, 2], [d * 7.4, 2.8], [d * 5.8, 2.8]])], [0.75, ...T.all([[d * 8, 5], [d * 6.6, 5], [d * 5.4, 4.4]])]]); },
  };
  return beast({
    m, far, legM: m, claw: W, pad: cloth6('#24489c'), belly: W, outline: catBody,
    lf: { l: [7.6, 7.6], r: [4.4, 2.9, 2.5], pw: 3.5 }, lh: { l: [8.4, 8], r: [5.6, 2.8, 2.3], pw: 3.4 }, gait: { st: 15, lf: 4.6 },
    body(cv, S, all, y) { st(cv, all, [[1, [26.4, y - 8], [27.4, y - 4], [26.6, y + 0.6]], [1, [23, y - 8.4], [22.4, y - 4], [23.4, y - 0.4]], [1, [42.4, y - 8], [42, y - 3.6], [43.4, y + 1.6]], [1.05, [46, y - 8.4], [46.4, y - 3], [48.4, y + 1.6]], [1, [50, y - 7], [50.6, y - 2.4], [52.6, y + 0.6]], [0.8, [30.4, y + 9], [30.6, y + 5.6], [32, y + 3]], [0.8, [35.4, y + 8.8], [35.4, y + 5.4], [36.8, y + 3]], [0.8, [40, y + 8], [40.4, y + 5], [41.6, y + 3.4]], [0.8, [19.6, y - 3], [20.4, y + 1], [19, y + 4]]]); },
    legS(cv, S, a, b) { for (const q of [a, b]) for (const u of [0.15, 0.5]) { const x = mix(q.kn[0], q.ank[0], u), y = mix(q.kn[1], q.ank[1], u); cv.part({ ol: 'none', clip: q.id, cast: false }); cv.stroke([[x - 3, y - 0.6], [x + 0.6, y + 0.3], [x + 3, y - 0.4]], [0.5, 0.62, 0.3], K); } },
    legF(cv, S, q) { for (const u of [0.05, 0.42]) { const x = mix(q.kn[0], q.ank[0], u), y = mix(q.kn[1], q.ank[1], u); cv.part({ ol: 'none', clip: q.id, cast: false }); cv.stroke([[x - 3, y - 0.8], [x, y + 0.4], [x + 3, y - 0.8]], [0.55, 0.62, 0.55], K); } },
    tack(cv, S, y) { saddleSide(cv, 34.6, y - 6, { pad: cloth6('#24489c'), seat: leather, trim: gold, strap: leather, metal: gold, w: 6.8, h: 8, mark: (x, yy) => crest(cv, x + 2.4, yy + 1.2, 1, cloth6('#b02a38')) }); },
    head: { side: catSide(h), front: catFront(h), back: catBack(h), x: 9.4, y: -11, s: 1.02, fs: 0.98, fy: 1.4 },
    chestM: m,
    chest(cv, S, id, cx, y) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(cx, y + 6, 5.4, 6, W); for (const d of [-1, 1]) st(cv, id, [[0.9, [cx + d * 11, y - 1], [cx + d * 9, y + 0.6], [cx + d * 7.6, y + 0.4]], [0.9, [cx + d * 11, y + 3.4], [cx + d * 9, y + 4.6], [cx + d * 7.4, y + 4.2]]]); },
    rump(cv, S, all, cx, y) { for (const d of [-1, 1]) st(cv, all, [[0.95, [cx + d * 11.6, y - 1.6], [cx + d * 8, y + 0.4], [cx + d * 4, y - 0.2]], [0.95, [cx + d * 11.6, y + 2.6], [cx + d * 8, y + 4.4], [cx + d * 4, y + 3.6]], [0.9, [cx + d * 10.4, y + 6.4], [cx + d * 7.4, y + 7.6], [cx + d * 4.4, y + 6.8]]]); },
    tailS(cv, S, y) { const w = wave(S.t, -0.3) * 1.6, w2 = wave(S.t, -0.5) * 2; const q = bushy(cv, [[50, y - 3], [55, y - 3.4 + w * 0.3], [59.6, y - 7 + w], [62.4, y - 13 + w2]], [2, 1.9, 1.9, 1.7], m); for (const i of [4, 7]) { cv.part({ ol: 'none', clip: q.all, cast: false }); const p = q.P[i], n = q.P[i + 1]; const dx = n[0] - p[0], dy = n[1] - p[1], L = Math.hypot(dx, dy); cv.stroke([[p[0] - (dy / L) * 3, p[1] + (dx / L) * 3], [p[0] + (dy / L) * 3, p[1] - (dx / L) * 3]], 0.75, K); } cv.part({ ol: 'none', clip: q.all, cast: false }); const e = q.P[q.P.length - 1]; cv.ell(e[0], e[1], 3, 3.4, K); },
    tailF(cv, S, cx, y) { const w = wave(S.t, -0.3) * 1.4; const q = bushy(cv, [[cx + 6, y - 4], [cx + 13, y - 7], [cx + 16 + w * 0.4, y - 13], [cx + 14 + w, y - 18]], [1.9, 1.9, 1.8, 1.6], far); cv.part({ ol: 'none', clip: q.all, cast: false }); const e = q.P[q.P.length - 1]; cv.ell(e[0], e[1], 3, 3.4, K); },
    tailB(cv, S, cx, y) { const w = wave(S.t, -0.2) * 2; const q = bushy(cv, [[cx, y - 0.6], [cx + 2 + w * 0.3, y + 5], [cx + 1 + w, y + 10], [cx + 5 + w * 1.4, y + 13.6]], [2, 2, 1.9, 1.6], m); for (const i of [3, 6]) { cv.part({ ol: 'none', clip: q.all, cast: false }); const p = q.P[i]; cv.stroke([[p[0] - 3, p[1] - 0.4], [p[0] + 3, p[1] + 0.4]], 0.7, K); } cv.part({ ol: 'none', clip: q.all, cast: false }); const e = q.P[q.P.length - 1]; cv.ell(e[0], e[1], 3.2, 3, K); },
  });
})();

// ───── 二またの大ねこ ─────
const flameM = fineMat({ r: ['#b0300c', '#e8601a', '#ff9a2a', '#ffc84a', '#fff09a', '#ffffff'], ln: '#8a2410', emit: true });
export function flameTuft(cv, x, y, s, S, k = 0, m = flameM, dir = 1) {
  const w = wave(S.t, k), w2 = wave(S.t * 2, k + 0.3);
  cv.part({ ol: 'line', cast: false });
  cv.poly(shape([[x - 2.2 * s, y], [x - 2.4 * s, y - 2 * s], [x - 1.1 * s + dir * 0.6, y - (4.4 + w2 * 0.6) * s], [x - 0.3 * s, y - 2.6 * s], [x + (0.9 + w * 0.5) * s + dir * 1.2, y - (6 + w) * s], [x + 1.4 * s, y - 2.8 * s], [x + (2.8 + w2 * 0.3) * s + dir * 0.7, y - 3.8 * s], [x + 2.4 * s, y - 0.6 * s], [x + 1 * s, y + 0.7 * s], [x - 1 * s, y + 0.7 * s]], 3), m, { n: 'sphere' });
  cv.part({ ol: 'none', cast: false, clip: cv.cur });
  cv.ell(x + 0.2, y - 0.6 * s, 1.3 * s, 1.7 * s, m, { bias: 0.5 });
}
const twinCat = (() => {
  const m = fineMat({ r: ['#6e4c44', '#a87c60', '#d8b088', '#f0d2a6', '#fdebca', '#fffaf0'], th: [-0.44, -0.12, 0.2, 0.6, 0.92], ln: '#5a3a38' });
  const far = cloth6('#b8916e'), tip = cloth6('#6a2c3a'), W = softWhite, rus = cloth6('#b85a34');
  const swirl = (cv, id, x, y, r, d = 1) => { const p = []; for (let i = 0; i <= 14; i++) { const a = i * 0.44, q = r * (1 - i * 0.06); p.push([x + Math.cos(a) * q * d, y + Math.sin(a) * q]); } cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(p, p.map((_, i) => 0.62 - i * 0.022), rus); };
  const h = {
    m, far, ruff: W, muz: W, ear: 'tall', earH: 7.4, earTip: tip, earIn: cloth6('#e8a8a0'), iris: ['#8a1420', '#e8343c', '#ffb07a'], lid: 0.26, tilt: 0.3, pr: 0.5, nose: cloth6('#c85a68'), fang: true, line: '#4a2430', bold: true,
    marks(cv, T, id) { cv.part({ ol: 'soft', clip: id, cast: false }); const p = T([-0.8, -5.9]); cv.poly(starPts(p[0], p[1], 1.6), rus); stripe(cv, id, T.all([[10.4, 0], [7.4, 1], [5.4, 0.6]]), 0.6, rus); stripe(cv, id, T.all([[10, 3.4], [7.4, 4], [5, 3.2]]), 0.6, rus); },
    marksF(cv, T, id) { cv.part({ ol: 'soft', clip: id, cast: false }); const p = T([0, -5.6]); cv.poly(starPts(p[0], p[1], 2.1), rus); for (const d of [-1, 1]) { stripe(cv, id, T.all([[d * 9, 1.6], [d * 7.4, 2.8], [d * 5.8, 2.6]]), 0.65, rus); stripe(cv, id, T.all([[d * 8, 4.8], [d * 6.6, 5], [d * 5.4, 4.2]]), 0.6, rus); } },
    extraS(cv, T) { for (const k of [0, 1]) { const a = T([4.8, -15]), b = T([5.6 + k * 1.4, -18.4 + k]); lock(cv, a, [a[0], a[1] - 1.6], b, 0.7, tip, { tip: 0.15, ol: 'line' }); } },
    extraF(cv, T) { for (const d of [-1, 1]) { const a = T([d * 7.8, -15]), b = T([d * 8.8, -18.6]); lock(cv, a, [a[0], a[1] - 1.6], b, 0.7, tip, { tip: 0.15, ol: 'line' }); } },
  };
  const tail = (cv, pts) => { const q = bushy(cv, pts, [1.7, 2.3, 2.9, 2.6, 0.9], m, { amp: 0.9, gap: 2.4 }); cv.part({ ol: 'none', clip: q.all, cast: false }); const n = q.P.length; cv.stroke(q.P.slice(n - 5), 4, tip); return q; };
  const collar = (cv, a, b, c) => { cv.part({ ol: 'line' }); cv.stroke(curve([a, b, c], 5), 0.95, cloth6('#b02a48'), { n: [-0.2, -0.3] }); };
  return beast({
    m, far, legM: m, claw: W, belly: W, pad: cloth6('#7a2a5a'), lf: { l: [8, 7.8], r: [3.8, 2.4, 2], pw: 3 }, lh: { l: [8.4, 8.2], r: [5.2, 2.4, 2], pw: 3 }, gait: { st: 15, lf: 5 },
    outline: (y) => [[17.6, y - 5], [16.8, y + 2], [20.6, y + 7.4], [30, y + 7], [40, y + 5.6], [47, y + 6.4], [52, y + 1.6], [51.4, y - 4], [46.4, y - 7.2], [38, y - 6], [30, y - 6], [23.4, y - 8]],
    body(cv, S, all, y) { swirl(cv, all, 46.6, y - 0.6, 3.6); swirl(cv, all, 23.4, y + 0.6, 2.8, -1); for (const x of [39.6, 42]) stripe(cv, all, [[x, y - 7.6], [x + 0.6, y - 4.4], [x + 0.2, y - 1.8]], 0.7, rus); },
    legS(cv, S, a, b) { flameTuft(cv, a.ank[0] + 1.6, a.ank[1] + 1, 0.8, S, 0.2); flameTuft(cv, b.ank[0] + 1.6, b.ank[1] + 1, 0.8, S, 0.6); },
    legF(cv, S, q, d) { flameTuft(cv, q.ank[0] + d * 2.4, q.ank[1] + 1, 0.8, S, 0.3 + d * 0.2, flameM, d); },
    tack(cv, S, y) { saddleSide(cv, 34.6, y - 5.8, { pad: cloth6('#7a2a5a'), seat: cloth6('#a84a6a'), trim: gold, strap: leather, metal: gold, w: 6.4, h: 7.4, mark: (x, yy) => { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x + 3, yy + 1, 1.5), gold); } }); },
    neck(cv, S, T, y) { cv.part({ ol: 'soft' }); cv.poly(tufted(shape([[16, y - 8], [22, y - 10], [26, y - 6], [24.6, y + 1], [20, y + 5.4], [16.4, y + 3]], 4), 1.2, 2, -0.3), W, { n: 'sphere' }); },
    head: { side: catSide(h), front: catFront(h), back: catBack(h), x: 9.6, y: -13, s: 0.94, fs: 0.92, fy: 1 },
    chestM: W,
    chest(cv, S, id, cx, y) { fur(cv, id, [[cx - 6, y + 4, 1.4], [cx + 5, y + 5, 1.8], [cx - 2, y + 7, 1.6], [cx + 2, y + 6, 1.5]]); },
    over(cv, S, v, cx, y, T) { if (v === 'back') return; if (v === 'side') { const p = T([7.4, 9.4]); collar(cv, T([3, 9.6]), T([8.6, 9]), T([13, 4.4])); cv.part({ ol: 'line' }); cv.ell(p[0] - 1.6, p[1] + 1.6, 1.5, 1.6, gold); cv.crease([[p[0] - 2.8, p[1] + 1.9], [p[0] - 0.4, p[1] + 1.9]], 0.2, -0.7); } },
    tailS(cv, S, y) { const w = wave(S.t, -0.3) * 1.6, w2 = wave(S.t, -0.55) * 1.8; tail(cv, [[50, y - 3], [56, y - 5 + w * 0.4], [60.4, y - 11 + w], [60, y - 18 + w], [55.6 + w * 0.3, y - 22.6 + w]]); tail(cv, [[50, y - 2], [56.4, y - 2 + w2 * 0.4], [62.4, y - 4.6 + w2], [66, y - 10 + w2], [65, y - 15.6 + w2]]); },
    tailF(cv, S, cx, y) { const w = wave(S.t, -0.3) * 1.2; for (const d of [-1, 1]) tail(cv, [[cx + d * 5, y - 3], [cx + d * 11, y - 5], [cx + d * (15.4 + w * 0.3), y - 10], [cx + d * (16.6 + w * 0.6), y - 16.4], [cx + d * (13.6 + w), y - 21.6]]); },
    tailB(cv, S, cx, y) { const w = wave(S.t, -0.2) * 1.6; for (const d of [-1, 1]) tail(cv, [[cx + d * 1, y - 2], [cx + d * 5.6, y + 1], [cx + d * (11.6 + w * 0.3 * d), y - 1], [cx + d * (15.6 + w * 0.5 * d), y - 6.6], [cx + d * (15 + w * 0.8 * d), y - 13]]); },
    fx(g, v, S, l) { if (l !== 'over') return; for (let i = 0; i < 7; i++) { const p = (S.t + i * 0.31) % 1, w = v === 'side' ? 54 : 30; g.ell(4 + ((i * 0.618) % 1) * w + p * 4, 48 - p * 9, 0.55 * (1 - p) + 0.15, 0.6 * (1 - p) + 0.15, i % 2 ? '#ffb040' : '#ffe48a', 1 - p * 0.6); } },
  });
})();

// ───── 大きな白い犬 ─────
// storm … 黒い おおかみ「あらしのおおかみ」（家族ダンジョン ★5の ごほうび）: 角・逆立つ たてがみ・いなずまの 尾
const canine = (storm = false) => {
  const W = storm ? fineMat({ r: ['#08080f', '#12121f', '#1f1f33', '#34365a', '#5c6090', '#b0b8e8'], th: [-0.42, -0.1, 0.24, 0.58, 0.9], ln: '#05050c' }) : fineMat({ r: ['#6c6c98', '#9ea4cc', '#c8d0ea', '#ebeffb', '#ffffff', '#ffffff'], th: [-0.42, -0.1, 0.24, 0.58, 0.9], ln: '#565680' }), far = cloth6(storm ? '#141422' : '#aeb2d0'), red = cloth6(storm ? '#ffc83a' : '#cf2a3a'), red2 = cloth6(storm ? '#c8881c' : '#a01c30'), inner = cloth6(storm ? '#7a5a1c' : '#e8a4b0'), pad5 = storm ? cloth6('#2c2f58') : red;
  const tooth = storm ? cloth6('#f4ecd4') : W;
  // いなずまの 角・毛の たば
  const zig = (cv, l, w) => { const n = l.length - 1, up = [], dn = []; l.forEach(([x, y], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w * (1 - i / n) ** 0.8; up.push([x - (b[1] - a[1]) / L * q, y + (b[0] - a[0]) / L * q]); dn.unshift([x + (b[1] - a[1]) / L * q, y - (b[0] - a[0]) / L * q]); }); cv.part({ ol: 'line', cast: false }); cv.poly([...up, ...dn], red, { n: 'sphere' }); };
  const spikes = (cv, l, m = W) => { for (const [x, y, a, n, r = 2.2] of l) lock(cv, [x, y], [x + Math.cos(a - 0.2) * n * 0.5, y + Math.sin(a - 0.2) * n * 0.5], [x + Math.cos(a) * n, y + Math.sin(a) * n], r, m, { ol: 'line', tip: 0.1 }); };
  const am = (x, y, nx, ny) => 1.5;
  const iris = storm ? ['#ffb020', '#ffe860', '#ffffff'] : ['#6a3a06', '#e09a1c', '#ffe68a'];
  const mark = (cv, id, pts, r) => stripe(cv, id, pts, r, red);
  // ない まぜの なわ
  const rope = (cv, pts, r) => { const P = curve(pts, 5); cv.part({ ol: 'line' }); cv.stroke(P, r, red); const id = cv.cur; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; cv.crease([[a[0] - nx * r, a[1] - ny * r], [b[0] + nx * r, b[1] + ny * r]], 0.17, -0.65, { parts: [id] }); } };
  const ribbon = (cv, p, S, k, len, d = 1) => { const w = wave(S.t, k), w2 = wave(S.t, k - 0.25); cv.part({ ol: 'line' }); const P = curve([p, [p[0] + d * len * 0.35, p[1] + 1.4 + w], [p[0] + d * len * 0.7, p[1] + 0.8 + w2 * 1.8], [p[0] + d * len, p[1] + 3 + w * 2]], 4); cv.stroke(P, P.map((_, i) => 0.8 + (i / P.length) * 0.5), k > 0.3 ? red2 : red, { n: [-0.1, -0.3 + w * 0.1] }); };
  const bell = (cv, x, y, s) => { cv.part({ ol: 'line' }); cv.ell(x, y, 1.9 * s, 1.9 * s, gold); const id = cv.cur; cv.crease([[x - 1.7 * s, y + 0.3 * s], [x + 1.7 * s, y + 0.3 * s]], 0.2, -0.7, { parts: [id] }); dot(cv, x, y + 1 * s, 0.36 * s, 0.42 * s, '#4a2408'); };
  const side = (cv, T, S) => {
    const e = S.ear * 0.5;
    const ear = (dx, m, near) => { const id = cv.part({ ol: 'line' }); cv.poly(T.all(shape([[1.4 + dx, -5.6], [2.6 + dx - e, -11], [5 + dx - e * 1.6, -14.6], [7.4 + dx - e, -10], [8.4 + dx, -3.6]], 2)), m, { n: 'sphere' }); if (near) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(T.all(shape([[3 + dx, -6], [4 + dx - e, -10], [5 + dx - e, -12], [6.2 + dx - e, -9], [6.6 + dx, -4.6]], 2)), inner, { n: [0.3, 0.1] }); } };
    ear(-3.4, far, false);
    // えりの 毛
    cv.part({ ol: 'line' }); cv.poly(T.all(tufted(shape([[4, -6.6], [11, -4], [15, 2], [15.4, 9], [11, 15], [4.6, 15], [1, 9], [0, 3]], 4), 2.2, 2.2, -0.5)), W, { n: 'sphere' });
    const id = cv.part({ ol: 'soft' });
    const c = T([1, 0]);
    // 頭と 長い 鼻すじ
    cv.poly(T.all(shape([[-2.4, -3.6], [0.4, -6.4], [4.4, -7], [8.4, -4.4], [9.6, 0], [8, 4.8], [3.4, 6.8], [-1, 6.4], [-5.4, 6.6], [-9.4, 6], [-10.8, 3.6], [-9.6, 1.6], [-5.6, 0.6], [-3.6, -1.4]], 4)), W, { n: 'sphere', sph: [c[0], c[1], 11 * T.s, 8 * T.s] });
    cv.crease(T.all([[-3.4, 0.6], [-6.4, 2], [-9, 2.8]]), 0.4, -0.16, { parts: [id] });
    fur(cv, id, [[...T([6.6, 0.6]), 0.9, 2], [...T([5.4, 3.4]), 0.8, 2], [...T([7.8, -2]), 1.1, 1.8]], 0.26);
    // ほおと ひたいの 赤い もよう
    mark(cv, id, T.all([[8.6, 0.6], [5.6, 2], [3, 1.8]]), 0.62); mark(cv, id, T.all([[7.8, 3.4], [5.4, 4.2], [3.2, 3.8]]), 0.55);
    { cv.part({ ol: 'soft', clip: id, cast: false }); const p = T([-0.4, -5]); cv.ell(p[0], p[1], 0.9, 1.5, red, { rot: 0.5 }); }
    ink(cv, T.all(curve([[-9.8, 4.6], [-7, 5.4], [-4, 5], [-1.6, 3.8]], 4)), '#3a2c4a');
    { cv.part({ ol: 'line', cast: false }); const f = T([-6.8, 5.2]); cv.poly([[f[0] - 0.6, f[1]], [f[0] + 0.6, f[1]], [f[0], f[1] + (storm ? 2.6 : 1.7)]], tooth); }
    nose(cv, T([-10.4, 2]), 1.05 * T.s, black);
    const E = T([-0.4, -0.9]); eye(cv, E[0], E[1], 3.8 * T.s, 3.9 * T.s, { side: 1, iris, lid: 0.26, tilt: 0.26, pr: 0.46, shut: S.shut, look: [-0.3, 0], ir: 0.76, bold: true });
    ear(0, W, true);
    if (storm) { zig(cv, T.all([[2.6, -6.4], [5.4, -11], [3.2, -12], [7.4, -17], [5.4, -18], [9.6, -24.4]]), 1.7 * T.s); zig(cv, T.all([[-0.6, -6.4], [1.4, -11], [-0.4, -12], [3, -17], [1.2, -18], [4, -25]]), 1.8 * T.s); }
  };
  const front = (cv, T, S) => {
    for (const d of [-1, 1]) { const e = (d < 0 ? S.ear : S.ear2) * 0.5, P = (x, y) => T([d * x, y]); const id = cv.part({ ol: 'line' }); cv.poly(shape([P(2, -6.4), P(4.4 + e, -11.6), P(7 + e * 1.6, -15.4), P(9.2 + e, -10), P(9.2, -3)], 2), W, { n: 'sphere' }); cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([P(3.8, -6.6), P(5.4 + e, -10.6), P(6.9 + e, -12.8), P(7.9 + e, -9.4), P(7.8, -4.4)], 2), inner, { n: [0.2, 0.1] }); }
    cv.part({ ol: 'line' });
    const half = [[0, -7.6], [5, -7], [9.6, -3.4], [12.4, 2], [12, 7.4], [8, 11.4], [3.4, 13.6], [0, 14]];
    cv.poly(T.all(tufted(shape([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4), (x, y) => (y > -2 ? 2.1 : 0.2), 2, 0.2)), W, { n: 'sphere' });
    const id = cv.part({ ol: 'soft' });
    const h2 = [[0, -8], [4.4, -7.4], [7.8, -4.4], [8.6, 0], [6.8, 3.8], [4.4, 6.4], [3.6, 9], [0, 10.4]], c = T([0, 0]);
    cv.poly(T.all(shape([...h2, ...h2.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4)), W, { n: 'sphere', sph: [c[0], c[1], 9.4 * T.s, 10 * T.s] });
    for (const d of [-1, 1]) { cv.crease(T.all([[d * 1.8, -2.4], [d * 2, 2], [d * 3.4, 6]]), 0.4, d < 0 ? -0.12 : -0.28, { parts: [id] }); fur(cv, id, [[...T([d * 6.6, 2]), Math.PI / 2 - d * 0.6, 1.8], [...T([d * 5.4, 4.4]), Math.PI / 2 - d * 0.6, 1.6]], 0.24); mark(cv, id, T.all([[d * 8.4, 1], [d * 7, 2.6], [d * 5.2, 2.8]]), 0.62); mark(cv, id, T.all([[d * 7, 4], [d * 5.8, 4.8], [d * 4.6, 4.6]]), 0.52); }
    { cv.part({ ol: 'soft', clip: id, cast: false }); const p = T([0, -5]); cv.ell(p[0], p[1], 1, 1.9, red); }
    cv.part({ ol: 'soft', cast: false }); { const p = T([0, 6.8]); cv.ell(p[0], p[1], 3.9 * T.s, 3.4 * T.s, W, { bias: 0.04 }); }
    ink(cv, T.all(curve([[-3.6, 7.8], [-1.8, 9], [0, 7.8], [1.8, 9], [3.6, 7.8]], 4)), '#3a2c4a'); ink(cv, T.all([[0, 6], [0, 7.8]]), '#3a2c4a');
    for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); const f = T([d * 2.4, 8.6]); cv.poly([[f[0] - 0.55, f[1]], [f[0] + 0.55, f[1]], [f[0], f[1] + (storm ? 2.4 : 1.6)]], tooth); }
    nose(cv, T([0, 4.9]), 1.45 * T.s, black);
    for (const d of [-1, 1]) { const p = T([d * 4.6, -0.8]); eye(cv, p[0], p[1], 4 * T.s, 4.1 * T.s, { side: d, iris, lid: 0.28, tilt: 0.28, pr: 0.46, shut: S.shut, look: [-d * 0.2, 0.05], ir: 0.76, bold: true }); }
    if (storm) for (const d of [-1, 1]) zig(cv, T.all([[d * 3, -6.6], [d * 4.6, -11], [d * 3, -12], [d * 6, -17], [d * 4.4, -18], [d * 7.4, -25]]), 1.8 * T.s);
  };
  const tail = (cv, pts, rs) => { const q = bushy(cv, pts, rs, W, { amp: 1.5, gap: 3.2, bend: 1.1 }); for (let i = 2; i < q.P.length - 1; i += 2) { const p = q.P[i], n = q.P[i + 1], a = Math.atan2(n[1] - p[1], n[0] - p[0]); fur(cv, cv.cur, [[p[0], p[1], a + 0.5, 3], [p[0] + 1.4, p[1] + 1, a - 0.3, 2.6]], 0.3); } };
  return beast({
    m: W, far, legM: W, claw: black, tuft: (x, y) => (y > 33 ? 2 : 0.7), gap: 2.4, lf: { l: [8.2, 8], r: [4.4, 2.8, 2.3], pw: 3.4 }, lh: { l: [8.6, 8.4], r: [6, 2.8, 2.3], pw: 3.4 }, gait: { st: 17, lf: 5.4 }, pad: pad5, 
    outline: (y) => [[16.6, y - 5], [16.4, y + 3], [21, y + 8.6], [30, y + 8.2], [40, y + 6.2], [47, y + 7], [53, y + 2], [52.4, y - 5], [46.6, y - 8.4], [38, y - 6.6], [30, y - 6.4], [23, y - 9]],
    body(cv, S, all, y) { fur(cv, all[1] ? all[all.length - 1] : all[0], [[44, y - 3, 0.6, 2.6], [47, y, 0.7, 2.6], [44.6, y + 3, 0.7, 2.4], [49.6, y - 3, 0.7, 2.4], [22, y - 1, 1, 2.6], [25, y + 2.4, 1, 2.4]], 0.24); if (storm) { for (const l of [[[43, y - 4], [46, y - 1], [47.4, y - 4], [50.4, y + 0.6]], [[20, y + 1], [23, y - 2.4], [25, y + 1.6], [28, y - 1.6]]]) stripe(cv, all, l, 0.7, red); return; } cv.part({ ol: 'none', clip: all, cast: false }); const s = []; for (let i = 0; i <= 12; i++) { const a = i * 0.5 - 0.6, q = 3.6 - i * 0.24; s.push([47.6 + Math.cos(a) * q, y - 1.4 + Math.sin(a) * q]); } cv.stroke(s, s.map((_, i) => 0.62 - i * 0.03), red); },
    tack(cv, S, y) { saddleSide(cv, 34.6, y - 6, { pad: pad5, seat: cloth6(storm ? '#4a2c1c' : '#6a2438'), trim: gold, stirrup: false, w: 6.6, h: 7.6, mark: (x, yy) => crest(cv, x + 0.6, yy + 1.6, 1.15, storm ? red : cloth6('#2a4a9c')) }); if (!storm) rope(cv, [[27.4, y - 6], [26.8, y], [28.4, y + 7]], 0.9); },
    head: { side, front, x: 10, y: -14, s: 0.98, fs: 0.94, fy: 0.4, back(cv, T) { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([T([d * 3, -3]), T([d * 6, -10]), T([d * 9, -14]), T([d * 11, -8]), T([d * 9.6, -1])], 2), W, { n: 'sphere' }); } cv.part({ ol: 'line' }); const p = T([0, 0]); cv.ell(p[0], p[1], 11, 9, W); if (storm) for (const d of [-1, 1]) zig(cv, T.all([[d * 3, -6.6], [d * 4.6, -11], [d * 3, -12], [d * 6, -17], [d * 4.4, -18], [d * 7.4, -25]]), 1.8); } },
    neck(cv, S, T, y) { if (storm) spikes(cv, [[24, y - 9, -0.75, 9], [21, y - 11, -0.95, 11], [18, y - 13, -1.15, 12], [22, y - 4, -0.3, 8], [20, y + 1, 0.2, 7]]); },
    over(cv, S, v, cx, y, T) { if (storm) { if (v === 'side') spikes(cv, [[45, y - 8, -0.8, 7, 1.9], [48.4, y - 7, -0.6, 6.4, 1.8]]); return; } if (v === 'side') { for (const [k, l] of [[0.4, 10], [0.1, 13]]) ribbon(cv, [50.4, y - 3.4], S, k, l); cv.part({ ol: 'line' }); for (const d of [-1, 1]) cv.ell(50 + d * 1.6, y - 4 + d * 0.4, 1.8, 1.3, red, { rot: d * 0.5 }); cv.part({ ol: 'line' }); cv.ell(50, y - 3.8, 1, 1, gold); const a = T([3.6, 12.6]), b = T([11.6, 11]), c = T([16.4, 4]); rope(cv, [a, b, c], 1.1); bell(cv, a[0] + 1.6, a[1] + 1.4, 1); } if (v === 'front') { const a = T([-9.6, 10]), b = T([0, 13.6]), c = T([9.6, 10]); rope(cv, [a, b, c], 1.1); bell(cv, b[0], b[1] + 0.8, 1.15); } },
    chest(cv, S, id, cx, y) { fur(cv, id, [[cx - 6, y + 6, 1.4, 2.4], [cx + 6, y + 6, 1.8, 2.4]], 0.24); },
    rump(cv, S, all, cx, y) { fur(cv, all[1], [[cx - 7, y - 1, 1.9, 2.6], [cx + 6.6, y - 1, 1.3, 2.6], [cx - 6, y + 4, 1.8, 2.4], [cx + 6, y + 4, 1.3, 2.4]], 0.24); },
    tailS(cv, S, y) { if (storm) { const w = wave(S.t, -0.3) * 1.4, l = [[49, y - 4], [55.4, y - 6.6 + w * 0.2], [55.6, y - 12 + w * 0.5], [61.4, y - 13 + w * 0.7], [61, y - 19 + w], [67, y - 24 + w * 1.4]]; for (let i = 1; i < l.length; i++) { const [a, b] = [l[i - 1], l[i]]; lock(cv, a, [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5)], [b[0] + (b[0] - a[0]) * 0.35, b[1] + (b[1] - a[1]) * 0.35], 3.4 - i * 0.36, W, { ol: 'line', tip: 0.3 }); } zig(cv, l.slice(1), 0.8); return; } const w = wave(S.t, -0.3) * 1.4, w2 = wave(S.t, -0.5) * 1.6; tail(cv, [[49, y - 4], [55, y - 7 + w * 0.3], [60.4, y - 13 + w], [60.6, y - 21 + w2], [55, y - 26 + w2]], [2.4, 4, 5, 4.4, 1]); },
    tailF(cv, S, cx, y) { if (storm) { const w = wave(S.t, -0.3) * 1.2; spikes(cv, [[cx + 5, y - 5, -0.9, 14, 3.2], [cx + 12 + w * 0.4, y - 14, -1.5, 13, 2.6]]); return; } const w = wave(S.t, -0.3) * 1.2; tail(cv, [[cx + 5, y - 5], [cx + 12, y - 8], [cx + 16 + w * 0.3, y - 14], [cx + 16 + w, y - 22], [cx + 12 + w, y - 27]], [2.4, 3.6, 4.4, 3.8, 0.8]); },
    tailB(cv, S, cx, y) { if (storm) { const w = wave(S.t, -0.2) * 1.6; spikes(cv, [[cx, y - 1, 0.1, 11, 3.6], [cx + 8 + w * 0.3, y - 1, -1.1, 12, 3], [cx + 12 + w * 0.6, y - 10, -1.7, 11, 2.4]]); zig(cv, [[cx + 3, y - 0.6], [cx + 9 + w * 0.3, y - 1], [cx + 10 + w * 0.5, y - 7], [cx + 13 + w * 0.6, y - 9], [cx + 12 + w * 0.8, y - 18]], 0.9); return; } const w = wave(S.t, -0.2) * 1.6; tail(cv, [[cx, y - 1], [cx + 4, y + 2], [cx + 10 + w * 0.3, y - 1], [cx + 13 + w * 0.7, y - 9], [cx + 9 + w, y - 16]], [2.4, 4.2, 5.2, 4.6, 1]); ribbon(cv, [cx - 6, y - 5], S, 0.1, 8, -1); },
    fx(g, v, S, l) { if (storm) { if (l === 'under') return; const n = Math.floor(S.t * 8), w = v === 'side' ? 58 : 34; for (let i = 0; i < 3; i++) if ((n + i * 3) % 4 < 2) { let x = 6 + ((n * 11 + i * 19) % w), y = 16 + i * 11; for (let j = 0; j < 3; j++) { const a = x + ((n + j) % 2 ? 2.6 : -1.8), b = y + 3; g.line([[x, y], [a, b]], j % 2 ? '#ffffff' : '#ffe060', 0.9, 0.7); x = a; y = b; } } return; }
      if (l === 'under') { if (v === 'side') for (let i = 0; i < 6; i++) { const p = (S.t + i * 0.27) % 1, y = [12, 22, 30, 38, 45, 49][i], x = 20 + p * 36; g.line([[x, y], [x + 9, y]], '#f4fbff', 0.75 * Math.sin(p * Math.PI), 1); g.line([[x + 2, y + 0.25], [x + 7, y + 0.25]], '#d4ecff', 0.6 * Math.sin(p * Math.PI), 1); } return; }
      for (let i = 0; i < 6; i++) { const p = (S.t + i * 0.23) % 1, w = v === 'side' ? 60 : 36, x = ((i * 0.618) % 1) * w + p * 6, y = 10 + i * 6 + Math.sin(p * 6) * 1.5; g.ell(x, y, 0.95, 0.55, i % 2 ? '#ffd0dc' : '#ffffff', 0.95); g.ell(x + 0.5, y + 0.4, 0.5, 0.5, '#f8a8c0', 0.95); }
    },
  });
};
const whiteDog = canine(), stormWolf = canine(true);

// ───── パンダ ─────
// 本体は 1つ。かざり（赤い くらぬの・雨雲）で わける
function pandaArt(o = {}) {
  const W = fineMat({ r: ['#6c6684', '#a8a4ba', '#d6d2dc', '#f3f0f2', '#fffefc', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.48, 0.9], ln: '#56506c' });
  const K = black, far = cloth6('#2a2634'), iris = ['#2a1a14', '#5a3a26', '#a87a4a'];
  const patch = (cv, id, x, y, rx, ry, rot) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, rx, ry, K, { rot, bulge: 0.7 }); };
  const leaf = (cv, p, S) => { const g1 = cloth6('#4aa046'), st = cloth6('#7ab84a'), w = wave(S.t, 0.1) * 0.5; cv.part({ ol: 'line', cast: false }); cv.stroke([p, [p[0] - 3.4, p[1] + 1.2 + w * 0.3], [p[0] - 6.6, p[1] + 0.8 + w]], 0.42, st); for (const [a, b] of [[-6.4, -1.6], [-5.8, 2.6], [-8.6, 0.8]]) lock(cv, [p[0] - 5.4, p[1] + 0.8 + w], [p[0] + (a - 5.4) / 2, p[1] + b * 0.4 + w], [p[0] + a - 1.2, p[1] + b + 0.6 + w], 0.8, g1, { tip: 0.1, ol: 'line' }); };
  const side = (cv, T, S) => {
    const ear = (x, m, y = -8.6) => { cv.part({ ol: 'line' }); const p = T([x, y]); cv.ell(p[0], p[1], 3.5, 3.4, m); cv.part({ ol: 'none', clip: cv.cur, cast: false }); const q = T([x - 0.3, y + 0.6]); cv.ell(q[0], q[1], 1.7, 1.7, cloth6('#4c4456')); };
    ear(-1.4, far, -8.4);
    const id = cv.part({ ol: 'line' }), c = T([3, 0]);
    cv.poly(T.all(shape([[-3.6, -4.4], [0, -8], [5, -9.2], [10.4, -7], [13.2, -1.6], [12.4, 4.6], [8, 8.8], [2, 9.6], [-3, 8.2], [-6.6, 6.2], [-7.6, 3.2], [-6, 0]], 4)), W, { n: 'sphere', sph: [c[0], c[1], 11.6, 10.2] });
    { const p = T([-0.4, -0.2]); patch(cv, id, p[0], p[1], 3.1, 4, 0.5); }
    { const p = T([5.4, 4]); cv.glaze(p[0], p[1], 2.2, 1.4, '#f8a0a8', 0.5); }
    cv.part({ ol: 'soft', cast: false }); { const p = T([-5.4, 4.6]); cv.ell(p[0], p[1], 3.1, 2.6, W, { bias: 0.05 }); }
    ink(cv, T.all(curve([[-7.4, 5.4], [-5.6, 6.6], [-3.2, 6.2], [-1.6, 4.8]], 4)), '#3a3040');
    nose(cv, T([-7.7, 2.9]), 1.05, K);
    { const p = T([-0.9, -0.7]); eye(cv, p[0], p[1], 2.9, 3.4, { side: 1, iris, lid: 0.02, tilt: -0.05, pr: 0.55, white: null, shut: S.shut, smile: true, rim: S.shut ? '#cfc6d8' : '#0a0810', low: '#0a0810', hi: [3, 3] }); }
    ear(7.4, K, -8.4);
    if (o.bamboo) leaf(cv, T([-4, 6]), S);
    o.hatS?.(cv, T, S);
  };
  const front = (cv, T, S) => {
    for (const d of [-1, 1]) { cv.part({ ol: 'line' }); const p = T([d * 8.6, -8 + (d < 0 ? S.ear : S.ear2) * 0.4]); cv.ell(p[0], p[1], 3.7, 3.6, K); cv.part({ ol: 'none', clip: cv.cur, cast: false }); const q = T([d * 8.2, -7.4]); cv.ell(q[0], q[1], 1.9, 1.9, cloth6('#4c4456')); }
    const half = [[0, -9], [5, -8.4], [9.6, -5], [12, 0], [11.4, 5.4], [7.4, 9.4], [3, 10.8], [0, 11]];
    const id = cv.part({ ol: 'line' });
    cv.poly(T.all(tufted(shape([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4), (x, y) => (Math.abs(x) > 7 && y > 1 ? 0.8 : 0), 2, 0.2)), W, { n: 'sphere' });
    for (const d of [-1, 1]) { const p = T([d * 5.1, 0.6]); patch(cv, id, p[0], p[1], 3.5, 4.4, d * -0.55); const b = T([d * 7.4, 5.4]); cv.glaze(b[0], b[1], 2.2, 1.4, '#f8a0a8', 0.5); }
    cv.part({ ol: 'soft', cast: false }); { const p = T([0, 5.8]); cv.ell(p[0], p[1], 4.4, 3.2, W, { bias: 0.05 }); }
    ink(cv, T.all(curve([[-2.8, 6.6], [-1.4, 7.8], [0, 6.8], [1.4, 7.8], [2.8, 6.6]], 4)), '#3a3040'); ink(cv, T.all([[0, 5.4], [0, 6.8]]), '#3a3040');
    nose(cv, T([0, 4.2]), 1.3, K);
    for (const d of [-1, 1]) { const p = T([d * 4.7, 0]); eye(cv, p[0], p[1], 3.3, 4, { side: d, iris, lid: 0, tilt: -0.08, pr: 0.55, white: null, shut: S.shut, smile: true, rim: S.shut ? '#cfc6d8' : '#0a0810', low: '#0a0810', hi: [3, 4] }); }
    if (o.bamboo) leaf(cv, T([-2.4, 7]), S);
    o.hatF?.(cv, T, S);
  };
  const back = (cv, T) => { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); const p = T([d * 9.6, -5]); cv.ell(p[0], p[1], 3.6, 3.6, K); } cv.part({ ol: 'line' }); const p = T([0, 0]); cv.ell(p[0], p[1], 12, 9, W); };
  const rump = (cv, S, all, cx, y) => { cv.part({ ol: 'soft' }); cv.poly(tufted(shape([[cx - 2.6, y + 3], [cx, y + 1], [cx + 2.6, y + 3], [cx + 2, y + 6.4], [cx, y + 7.4], [cx - 2, y + 6.4]], 3), 0.6, 1.4), W, { n: 'sphere' }); };
  return beast({
    m: W, far, legM: K, pad: o.pad || cloth6('#c42a34'), lf: { l: [6.6, 6.4], r: [5, 3.7, 3.2], pw: 3.8 }, lh: { l: [6.6, 6.4], r: [5.4, 3.7, 3.2], pw: 3.7 }, gait: { st: 10, lf: 3.2, stance: 0.5 }, fx0: 22.6, hx0: 45.4, fw: 7.4, bw: 13, ground: o.ground,
    outline: (y) => [[16, y - 4], [16, y + 4], [21, y + 9.4], [31, y + 10], [42, y + 9.6], [49, y + 8.6], [54, y + 3], [53, y - 4.4], [47.6, y - 8.8], [38, y - 8], [30, y - 7.4], [22, y - 9]],
    sph: (y) => [35, y + 0.6, 20, 10.4],
    body(cv, S, all, y) { cv.part({ ol: 'none', clip: all, cast: false }); cv.poly(shape([[14, y - 10], [25.6, y - 10], [29.6, y - 2], [29, y + 12], [14, y + 12]], 4), K, { n: 'sphere', sph: [22, y, 8.4, 10], cx: 0.9 }); cv.part({ ol: 'line' }); cv.poly(tufted(shape([[52, y - 3], [55.4, y - 4.6], [56.8, y - 2], [55, y + 0.6], [52.6, y + 0.4]], 3), 0.5, 1.4), W, { n: 'sphere' }); },
    tack(cv, S, y) { saddleSide(cv, 35.4, y - 7, { pad: o.pad || cloth6('#c42a34'), seat: o.seat || leather, trim: gold, strap: leather, metal: gold, stirrup: false, w: 6.8, h: 8, mark: o.mark || ((x, yy) => { cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x, yy + 1.6, 2), gold); }) }); },
    head: { side, front, back, x: 9, y: -9, s: 1, fs: 0.96, fy: 1.6 },
    chestM: K, chest(cv, S, id, cx, y) { void id; void cx; void y; void S; },
    rump, seam: false, behind: o.behind, over: o.over, fx: o.fx, alt: o.alt, padB: o.padB,
  });
}
// 「はなまる」の かんばん（うらから 見ても 字が さかさに ならない）
function signOf(cv, T, S, v) {
  if (!S.alt) return;
  const [x, y] = v === 'side' ? T([-5.6, 5.8]) : T([-9, 7]), up = Math.min(1, Math.sin(clamp(S.t + 0.08) * Math.PI) * 1.6) * 4;
  const wood = tone('wood'), pap = cloth6('#fff2c8');
  cv.part({ ol: 'line' }); cv.stroke([[x, y + 3], [x, y - 8 - up]], 0.62, wood);
  const id = cv.part({ ol: 'line' }), Y = y - 13 - up; cv.poly(shape([[x - 6, Y - 5], [x + 6, Y - 5], [x + 6, Y + 5], [x - 6, Y + 5]], 1), pap, { n: 'bevel', bw: 0.6 });
  void id;
  const red = '#e0384a', P = []; for (let i = 0; i <= 26; i++) { const a = i * 0.42 - 1, q = 0.5 + i * 0.09; P.push([x + Math.cos(a) * q, Y + Math.sin(a) * q]); } ink(cv, P, red, 2);
  const F = []; for (let i = 0; i <= 48; i++) { const a = (i / 48) * TAU, q = 3.6 + Math.abs(Math.sin(a * 3)) * 0.95; F.push([x + Math.cos(a) * q, Y + Math.sin(a) * q]); } ink(cv, F, red, 2);
  cv.part({ ol: 'line' }); cv.ell(x + 0.2, y + 2.4, 2.5, 2.3, black);
}
const panda = pandaArt({ bamboo: true, alt: true, over(cv, S, v, cx, y, T) { if (v !== 'back') signOf(cv, T, S, v); } });

const cloudM = fineMat({ r: ['#565c7c', '#7c84a4', '#a2aac6', '#c6cde0', '#e6ebf6', '#ffffff'], th: [-0.4, -0.06, 0.28, 0.6, 0.88], ln: '#4a5070' });
export const fluff = fineMat({ r: ['#7a88b8', '#a8b8dc', '#d0dcf2', '#ecf3fd', '#ffffff', '#ffffff'], th: [-0.4, -0.1, 0.2, 0.5, 0.86], ln: '#6a7aac' });
export function puffs(cv, list, m) { cv.part({ ol: 'line', cast: false }); for (const [x, y, r, q = 0.8] of list) { cv.ell(x, y, r, r * q, m); } }
const pandaCloud = (() => {
  const navy = cloth6('#2e6ad0'), sky = cloth6('#6ab4f0');
  const umbrella = (cv, x, y, r, S) => {
    const w = wave(S.t, 0.1) * 0.06;
    cv.part({ ol: 'line' }); cv.stroke([[x, y - r * 0.2], [x + 0.2, y + r * 0.95], [x - 0.6, y + r * 1.16], [x - 1.5, y + r * 1.02]], 0.42, tone('wood'));
    const T = at(x, y, w), n = 6;
    for (let i = 0; i < n; i++) { const a = -r + (i * 2 * r) / n, b = a + (2 * r) / n, m = (a + b) / 2; cv.part({ ol: 'soft', cast: i === 0 }); cv.poly(T.all([[0, -r * 0.82], ...bez([a * 0.55, -r * 0.72], [a * 0.95, -r * 0.45], [a, 0], 5), [m, -r * 0.16], [b, 0], ...bez([b, 0], [b * 0.95, -r * 0.45], [b * 0.55, -r * 0.72], 5)]), i % 2 ? sky : navy, { n: [m / r * 0.8, -0.35] }); }
    cv.part({ ol: 'line' }); const p = T([0, -r * 0.92]); cv.ell(p[0], p[1], 0.6, 1, gold);
  };
  const cloud = (cv, S, v, layer) => {
    const w = v === 'side' ? 64 : 36, c = w / 2, b = wave(S.t) * 0.3;
    if (layer === 'behind') cloudBank(cv, v === 'side' ? [[8, 46.6 + b, 5], [20, 45.6, 6.4], [34, 45.4 + b, 6.8], [48, 46, 6], [58, 47 + b, 4.4]] : [[c - 13, 46.6 + b, 5], [c, 45.4, 7], [c + 13, 46.6 - b, 5]], 49, cloudM);
    else cloudBank(cv, v === 'side' ? [[3.4, 49 + b, 3.4], [10.6, 48.2, 4.8], [20, 49 - b, 4.4], [29, 48 + b, 5.4], [39, 49, 4.6], [48, 48.2 - b, 5], [56.6, 48.8, 4.2], [62.6, 49.4 + b, 2.8]] : [[c - 17, 49 + b, 3.6], [c - 9.4, 48.4, 4.8], [c - 1, 49 - b, 4.6], [c + 8, 48.4, 5], [c + 16.4, 49 + b, 3.6]], 51.4, cloudM);
  };
  const A = pandaArt({
    ground: 46, pad: navy, seat: cloth6('#2a4a86'), mark: (x, yy) => { const cv = cv0.c; for (const [a, b, s] of [[-2.8, 1.4, 1], [1, 3.2, 1.15], [3.8, 0.6, 0.9]]) { cv.part({ ol: 'none', cast: false }); cv.poly(shape([[x + a, yy + b - 1.9 * s], [x + a + 1 * s, yy + b + 0.2 * s], [x + a, yy + b + 1.2 * s], [x + a - 1 * s, yy + b + 0.2 * s]], 3), cloth6('#bfeaff'), { n: 'sphere' }); } },
    behind(cv, S, v) { cloud(cv, S, v, 'behind'); },
    over(cv, S, v, cx, y, T) { cloud(cv, S, v, 'front'); if (v === 'side') { const p = T([3.4, -9]); umbrella(cv, p[0], p[1] - 6.4, 9, S); } if (v === 'front') { cv.part({ ol: 'line' }); cv.stroke([[cx - 9, y + 3], [cx - 14, y + 0.4], [cx - 15, y - 4]], [2.6, 2.4, 2], black); umbrella(cv, cx - 15, y - 13, 7, S); cv.part({ ol: 'line' }); cv.ell(cx - 15, y - 5.6, 2.4, 2.3, black); } void T; },
    fx(g, v, S, l) {
      const w = v === 'side' ? 64 : 36, c = w / 2;
      if (l === 'under') { const cols = ['#ff5a5a', '#ffa03c', '#ffe65a', '#5ad87a', '#4aa8ff', '#9a6af0']; const RX = v === 'side' ? 26 : 20, cx = v === 'side' ? 40 : c, top = v === 'side' ? 16 : 14; cols.forEach((k, i) => { const r = RX - i * 0.95; for (let a = 0; a <= 180; a += 0.6) { const q = (a * Math.PI) / 180, x = cx + Math.cos(q) * r, y = 46 - Math.sin(q) * (46 - top - i * 0.95); g.ell(x, y, 0.6, 0.6, k, 0.5); } }); return; }
      for (let i = 0; i < 12; i++) { const p = (S.t + i * 0.37) % 1, x = ((i * 0.618) % 1) * w, y = 6 + ((i * 7) % 30) + p * 14; if (y < 44) { g.line([[x, y], [x - 0.5, y + 1.6]], '#bfe6ff', 0.95, 1); g.ell(x - 0.5, y + 1.9, 0.35, 0.45, '#eaf8ff', 0.95); } }
    },
  });
  return A;
})();

// ───── 空飛ぶカバ・金の空飛ぶ大カバ ─────
function hippoArt(o = {}) {
  const W = fineMat({ r: o.r || ['#74708e', '#a8a4c2', '#d2cfe2', '#eeecf5', '#ffffff', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.48, 0.9], ln: '#5c5678' });
  const far = cloth6('#aca8c4'), pink = cloth6('#f4b6c2'), muz = fineMat({ r: ['#86708c', '#bba0b4', '#e0c6d0', '#f6e2e6', '#fff6f4', '#ffffff'], th: [-0.46, -0.16, 0.14, 0.52, 0.9], ln: '#64506e' }), iris = o.iris || ['#2a1c3a', '#5a4078', '#b49ae0'];
  const nail = cloth6('#8a86a4');
  const cloud = (cv, S, v, layer) => { const w = v === 'side' ? 64 : 36, c = w / 2, b = wave(S.t) * 0.35; const m = fluff; if (layer === 0) cloudBank(cv, v === 'side' ? [[18, 46.6 + b, 4.6], [32, 46, 5.4], [46, 46.4 - b, 4.8]] : [[c - 7, 46.6 + b, 4.6], [c + 6, 46.2 - b, 5]], 49, m); else if (o.cl) { const q = o.cl; cloudBank(cv, v === 'side' ? [[7, 48 + q + b, 3], [14.6, 46 + q, 5], [24, 47 + q - b, 4.6], [34, 45 + q + b, 6.6], [44.6, 46.6 + q, 5], [52.6, 46.4 + q - b, 4.6], [59, 48.4 + q, 2.6]] : [[c - 17, 48 + q + b, 3.4], [c - 9, 46.4 + q, 5.4], [c, 47 + q - b, 5], [c + 9, 46 + q, 5.6], [c + 17, 48 + q, 3.4]], 50.6 + q, m); } else cloudBank(cv, v === 'side' ? [[9.6, 49 + b, 2.6], [15.6, 48, 3.8], [24, 48.4 - b, 3.8], [32.6, 47.6 + b, 4.8], [42, 48.4, 3.9], [49.6, 48 - b, 3.6], [55, 49.2, 2.2]] : [[c - 15, 48.8 + b, 2.8], [c - 8, 48, 4.2], [c, 48.6 - b, 3.8], [c + 8, 47.8, 4.4], [c + 15, 48.8, 2.8]], 50.6, m); };
  const ear = (cv, p, m, d, S) => { cv.part({ ol: 'line' }); cv.ell(p[0], p[1] + S.ear * 0.3, 1.9, 2.3, m, { rot: d * 0.5 }); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.ell(p[0], p[1] + 0.4 + S.ear * 0.3, 1, 1.4, pink, { rot: d * 0.5 }); };
  const side = (cv, T, S) => {
    ear(cv, T([1.4, -8]), far, -1, S);
    const id = cv.part({ ol: 'line' }), c = T([2, 0]);
    cv.poly(T.all(shape([[-2.6, -5], [2, -8], [8, -7.4], [12.6, -3], [13, 4], [8, 9], [0, 9], [-6, 7], [-8, 2], [-6, -2]], 4)), W, { n: 'sphere', sph: [c[0], c[1], 13, 9.6] });
    cv.glaze(...T([4.4, 3.2]), 2.6, 1.7, '#ff9ab0', 0.55);
    // 大きな 口もと
    cv.part({ ol: 'soft', cast: false }); cv.poly(T.all(shape([[-13.6, 4.4], [-10, 9.6], [-3, 10.6], [2, 8], [1, 4.4], [-6, 3.4]], 4)), muz, { n: 'sphere', bias: -0.12 });
    for (const x of [-9.2, -6]) { cv.part({ ol: 'line', cast: false }); const p = T([x, 6]); cv.poly(shape([[p[0] - 0.9, p[1]], [p[0] + 0.9, p[1]], [p[0] + 0.7, p[1] + 2], [p[0] - 0.7, p[1] + 2]], 2), softWhite); }
    const mz = cv.part({ ol: 'soft' }); cv.poly(T.all(shape([[-14, 0.6], [-11, -2.6], [-5.6, -2.8], [-0.6, -0.6], [2.2, 4], [0, 6.4], [-6, 6.8], [-12, 6.2], [-14.4, 3.6]], 4)), muz, { n: 'sphere' });
    ink(cv, T.all(curve([[-13.2, 5.4], [-8, 6.9], [-1, 6.4], [2.4, 3.8]], 4)), '#5a4458');
    for (const [x, y] of [[-11.8, -1], [-8.4, -1.7]]) { const p = T([x, y]); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 1.25, 1.1, muz, { bias: 0.1 }); dot(cv, p[0] - 0.2, p[1] + 0.1, 0.55, 0.62, '#4a3448'); }
    void mz;
    const p = T([-0.6, -2.4]); eye(cv, p[0], p[1], 3.2, 3.9, { side: 1, iris, lid: 0.26, tilt: -0.16, arch: 0.2, pr: 0.54, white: '#ffffff', ir: 0.9, lash: true, shut: S.shut, smile: true, look: [-0.25, 0.1] });
    ear(cv, T([7, -8]), W, 1, S);
    o.hatS?.(cv, T, S);
  };
  const front = (cv, T, S) => {
    for (const d of [-1, 1]) ear(cv, T([d * 7.8, -7.6]), W, d, S);
    const half = [[0, -8.8], [5, -8], [9.4, -4.6], [11, 0], [11.4, 5], [8, 9], [0, 10.4]];
    cv.part({ ol: 'line' }); cv.poly(T.all(shape([...half, ...half.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4)), W, { n: 'sphere' });
    for (const d of [-1, 1]) cv.glaze(...T([d * 8.8, 1.6]), 2, 1.5, '#ff9ab0', 0.55);
    cv.part({ ol: 'soft', cast: false }); { const p = T([0, 9.2]); cv.ell(p[0], p[1], 7.4, 3.6, muz, { bias: -0.14 }); }
    for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); const p = T([d * 3.2, 8.6]); cv.poly(shape([[p[0] - 1, p[1]], [p[0] + 1, p[1]], [p[0] + 0.8, p[1] + 2.2], [p[0] - 0.8, p[1] + 2.2]], 2), softWhite); }
    const h2 = [[0, 0.8], [5, 0.4], [9.4, 2], [10.8, 5.4], [8.4, 8.6], [4, 9], [0, 8.4]];
    cv.part({ ol: 'soft' }); cv.poly(T.all(shape([...h2, ...h2.slice(1, -1).reverse().map(([x, y]) => [-x, y])], 4)), muz, { n: 'sphere' });
    ink(cv, T.all(curve([[-9.6, 6.6], [-5, 9], [0, 8.4], [5, 9], [9.6, 6.6]], 5)), '#5a4458');
    for (const d of [-1, 1]) { const p = T([d * 3.4, 2.6]); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 1.6, 1.3, muz, { bias: 0.12 }); dot(cv, p[0], p[1] + 0.2, 0.72, 0.72, '#4a3448'); }
    for (const d of [-1, 1]) { const p = T([d * 5, -2.6]); eye(cv, p[0], p[1], 3.7, 4.3, { side: d, iris, lid: 0.24, tilt: -0.18, arch: 0.2, pr: 0.54, ir: 0.9, lash: true, shut: S.shut, smile: true, look: [-d * 0.15, 0.1] }); }
    o.hatF?.(cv, T, S);
  };
  const back = (cv, T, S) => { for (const d of [-1, 1]) ear(cv, T([d * 8.6, -6]), W, d, S); cv.part({ ol: 'line' }); const p = T([0, 0]); cv.ell(p[0], p[1], 10.6, 8.6, W); };
  const b = beast({
    m: W, far, legM: W, paw: null, by: 28.6, ground: 45 + (o.leg || 0), lf: { l: [5, 5.4], r: [4.4, 3.4, 3.1], pw: 3.5 }, lh: { l: [5, 5.4], r: [4.8, 3.4, 3.1], pw: 3.5 }, gait: { st: 7, lf: 2.4, stance: 0.5 }, fx0: 24.4, hx0: 45, fw: 6.6, bw: 12, pad: o.pad || cloth6('#3a6ad0'),
    outline: (y) => [[18, y - 3], [18, y + 4], [23, y + 9.4], [33, y + 10.6], [43, y + 9.4], [50, y + 6], [52.6, y], [50.6, y - 5], [45, y - 8], [37, y - 7.8], [29, y - 7.4], [22, y - 7]],
    sph: (y) => [35, y + 1, 18, 10.6],
    legS(cv, S, a, h) { void a; void h; void nail; },
    tack(cv, S, y) { saddleSide(cv, 35.6, y - 6.4, { pad: o.pad || cloth6('#3a6ad0'), seat: o.seat || cloth6('#7a90d8'), trim: gold, stirrup: false, w: 7, h: 8.4, mark: o.mark || ((x, yy) => { puffs(cv, [[x - 2.4, yy + 2.4, 1.6], [x, yy + 1.6, 2], [x + 2.4, yy + 2.4, 1.6]], fluff); }) }); o.tackS?.(cv, S, y); },
    head: { side, front, back, x: 12, y: -6.4, s: 0.96, fs: 0.96, fy: 2.4 },
    chestM: W, behind(cv, S, v, cx, y) { cloud(cv, S, v, 0); o.behind?.(cv, S, v, cx, y); },
    chest: o.chest, rump(cv, S, all, cx, y) { o.rump?.(cv, S, all, cx, y); },
    tailS(cv, S, y) { const w = wave(S.t, -0.2); cv.part({ ol: 'line' }); cv.stroke(curve([[51, y - 3], [54, y - 4 + w * 0.4], [55.6, y - 2 + w]], 4), [1.2, 1.1, 1, 0.9, 0.8, 0.8, 0.7, 0.7, 0.7], W); cv.part({ ol: 'line' }); cv.ell(55.8, y - 1.4 + w, 1.1, 1.4, far); },
    tailB(cv, S, cx, y) { const w = wave(S.t, -0.2); cv.part({ ol: 'line' }); cv.stroke(curve([[cx, y + 1.6], [cx + 0.6, y + 4], [cx + w, y + 6]], 4), 0.95, W); cv.part({ ol: 'line' }); cv.ell(cx + w, y + 6.6, 1.2, 1.5, far); },
    over(cv, S, v, cx, y, T) { cv.home(0, 0); cloud(cv, S, v, 1); cv.home(0, S.bob); o.over?.(cv, S, v, cx, y, T); }, fx: o.fx, roof: o.roof, off: o.off,
  });
  return b;
}
const skyHippo = hippoArt({ hatS(cv, T, S) { flower(cv, T([4.4, -9]), 1, S); }, hatF(cv, T, S) { flower(cv, T([6.4, -8.6]), 1.05, S); } });
function flower(cv, p, s) { const y = cloth6('#ffd34a'), w = cloth6('#fff4fa'); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; cv.part({ ol: 'line', cast: i === 0 }); cv.ell(p[0] + Math.cos(a) * 1.5 * s, p[1] + Math.sin(a) * 1.5 * s, 1.2 * s, 1.2 * s, w); } cv.part({ ol: 'soft' }); cv.ell(p[0], p[1], 0.95 * s, 0.95 * s, y); }
const goldHippo = (() => {
  const red = cloth6('#b81e34'), navy = cloth6('#24367c'), wood = tone('wood');
  const fringe = (cv, x0, x1, y0, S, n, dip = 0) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), x = mix(x0, x1, u), y = y0 + Math.sin(u * Math.PI) * dip, w = wave(S.t, u * 0.5) * 0.5; lock(cv, [x, y], [x + w * 0.4, y + 1.6], [x + w, y + 3.2], 0.7, gold, { tip: 0.42, ol: 'line', cast: false }); } };
  // 会議の 日がさ: 人の 頭の 上に（顔は かくさない）
  const roof = (cv, x, y, w, S) => {
    const k = wave(S.t, 0.1) * 0.3;
    for (let i = 0; i < 8; i++) { const a = -w + (i * w) / 4, b = a + w / 4, m = (a + b) / 2; cv.part({ ol: 'soft', cast: false }); cv.poly([[x, y - 5.4], ...bez([x + a * 0.35, y - 4.8], [x + a * 0.8, y - 3], [x + a, y], 5), [x + m, y + 0.5], [x + b, y], ...bez([x + b, y], [x + b * 0.8, y - 3], [x + b * 0.35, y - 4.8], 5)], i % 2 ? red : gold, { n: [m / w * 0.8, -0.4] }); }
    fringe(cv, x - w + 0.6, x + w - 0.6, y + 0.2, S, Math.round(w * 1.1));
    cv.part({ ol: 'line' }); cv.ell(x, y - 6.2 + k * 0, 1.5, 1.6, gold); cv.part({ ol: 'line', cast: false }); cv.poly(starPts(x, y - 8.6, 1.9), gold, { n: 'bevel', bw: 0.6 });
  };
  const pole = (cv, x, y0, y1) => { cv.part({ ol: 'line' }); cv.stroke([[x, y0], [x, y1]], 0.6, gold, { n: [-0.4, 0] }); };
  const flag = (cv, x, y, S, d = 1) => { const w = wave(S.t, 0) * 0.8, w2 = wave(S.t, -0.3) * 0.9; pole(cv, x, y - 1, y + 20); const id = cv.part({ ol: 'line' }); cv.poly(shape([[x, y], [x + d * 4, y + 0.6 + w * 0.5], [x + d * 9, y + w2], [x + d * 8.6, y + 6.4 + w2], [x + d * 4, y + 7 + w * 0.5], [x, y + 6.6]], 3), navy, { cx: 0.6 }); cv.crease([[x + d * 3, y + 1], [x + d * 3.4, y + 6]], 0.6, -0.3, { parts: [id] }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x + d * 5, y + 3.4 + w * 0.4, 2), gold); };
  const crown = (cv, p, s) => { cv.part({ ol: 'line' }); cv.poly([[p[0] - 3.2 * s, p[1]], [p[0] - 3.6 * s, p[1] - 3.4 * s], [p[0] - 1.6 * s, p[1] - 1.9 * s], [p[0], p[1] - 4.4 * s], [p[0] + 1.6 * s, p[1] - 1.9 * s], [p[0] + 3.6 * s, p[1] - 3.4 * s], [p[0] + 3.2 * s, p[1]]], gold, { n: 'bevel', bw: 0.8 }); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1] - 1.3 * s, 0.85 * s, 0.95 * s, gem6('#e03048')); };
  return hippoArt({
    roof: -5.4,
    iris: ['#3a2408', '#a8701c', '#ffdc80'], pad: red, seat: cloth6('#d8a030'), mark: (x, yy) => crest(cv0.c, x, yy + 1.4, 1.35, navy),
    tackS(cv, S, y) { cv.part({ ol: 'line' }); cv.stroke(curve([[44, y - 5], [48, y - 1.4], [52, y - 1.6]], 4), 0.75, red); fringe(cv, 26, 46, y + 7.6, S, 12, 1.6); cv.part({ ol: 'line' }); cv.stroke(curve([[25.4, y + 7], [36, y + 9.2], [46.6, y + 7]], 5), 0.85, gold, { n: [-0.2, -0.4] }); },
    hatS(cv, T) { crown(cv, T([4.2, -8.2]), 1); }, hatF(cv, T) { crown(cv, T([0, -8]), 1.1); },
    behind(cv, S, v, cx, y) { if (v === 'side') { pole(cv, 50, y - 30, y - 4); flag(cv, 53.4, y - 24, S); } else { flag(cv, cx + (v === 'front' ? 14 : -14), y - 22, S, v === 'front' ? 1 : -1); for (const d of [-1, 1]) pole(cv, cx + d * 12, y - 30, y - 3); } },
    chest(cv, S, id, cx, y) { fringe(cv, cx - 11, cx + 11, y + 3, S, 12, 5); },
    rump(cv, S, all, cx, y) { fringe(cv, cx - 11.6, cx + 11.6, y + 0.4, S, 13, -1.6); },
    over(cv, S, v, cx, y) {
      if (v === 'side') { roof(cv, 35.6, y - 32.6, 16.4, S); pole(cv, 21.4, y - 31, y - 6);
        // 会議の つくえと 地図
        cv.part({ ol: 'line' }); cv.poly(shape([[19.4, y - 8.4], [28, y - 9.4], [28.4, y - 7.8], [19.6, y - 6.8]], 1), wood, { n: [-0.1, -0.4] }); cv.part({ ol: 'line', cast: false }); cv.poly([[20.6, y - 9.2], [25.8, y - 9.9], [26.4, y - 9], [21, y - 8.2]], cloth6('#fff2c8'), { n: [-0.1, -0.5] }); }
      else { roof(cv, cx, y - 32.6, 16, S); }
    },
    fx(g, v, S, l) { if (l !== 'over') return; const w = v === 'side' ? 64 : 36; for (let i = 0; i < 6; i++) { const p = (S.t + i * 0.21) % 1; g.star([2, w - 3, 8, w - 8, w * 0.4, 1][i], [12, 16, 40, 38, 47, 30][i] - p * 2, 1.5 * Math.sin(p * Math.PI) + 0.1, '#ffe07a'); } },
  });
})();

// ───── 空飛ぶカバの軍師台: 木の 台・白と 黒の はた・作戦の 地図 ─────
const stageHippo = (() => {
  const wood = tone('wood'), navy = cloth6('#28346e'), dark = cloth6('#2c2a3c'), pap = cloth6('#fff0c4');
  const flag = (cv, x, y, S, m, sg, d) => { const w = wave(S.t, d * 0.1) * 0.8, w2 = wave(S.t, d * 0.1 - 0.3) * 0.9; cv.part({ ol: 'line' }); cv.stroke([[x, y - 1.4], [x, y + 21]], 0.55, wood); cv.part({ ol: 'line', cast: false }); cv.ell(x, y - 1.8, 0.95, 0.95, gold); const id = cv.part({ ol: 'line' }); cv.poly(shape([[x, y], [x + d * 3.4, y + 0.6 + w * 0.5], [x + d * 7.4, y + w2], [x + d * 5.4, y + 4 + w2], [x + d * 7.4, y + 8 + w2], [x + d * 3.4, y + 8 + w * 0.5], [x, y + 7.4]], 2), m, { cx: 0.6 }); cv.crease([[x + d * 2.6, y + 1], [x + d * 3, y + 7]], 0.5, -0.25, { parts: [id] }); cv.part({ ol: 'none', cast: false }); cv.poly(starPts(x + d * 3, y + 4 + w * 0.4, 1.8), sg); };
  const deck = (cv, x, y, w, h, S) => {
    const id = cv.part({ ol: 'line' }); cv.poly([[x - w, y], [x + w, y], [x + w - 0.8, y + h], [x - w + 0.8, y + h]], wood, { cx: 0.35, cy: 0.5 });
    for (const k of [0.34, 0.67]) cv.crease([[x - w, y + h * k], [x + w, y + h * k]], 0.17, -0.45, { parts: [id] });
    for (let i = -2; i <= 2; i++) cv.crease([[x + i * w * 0.4 + 1, y + h * 0.36], [x + i * w * 0.4 + 1, y + h * 0.66]], 0.14, -0.4, { parts: [id] });
    for (const q of [0, h]) { cv.part({ ol: 'line', cast: q === 0 }); cv.stroke([[x - w - 0.4, y + q], [x + w + 0.4, y + q]], 0.85, gold, { n: [-0.15, -0.4] }); }
    crest(cv, x, y + h * 0.5, 1.35, navy);
    for (const d of [-1, 1]) tassel(cv, x + d * w, y + h, 4, gold, gold, wave(S.t, d * 0.2) * 0.6);
  };
  // 軍師の ぼうし（四角い 板 と ふさ）
  const hat = (cv, T, S, x) => { const p = T([x, -8.6]); cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 3.6, p[1] + 1.2], [p[0] - 3, p[1] - 2], [p[0] + 3, p[1] - 2], [p[0] + 3.6, p[1] + 1.2]], 2), navy, { n: 'sphere' }); cv.part({ ol: 'line' }); cv.poly([[p[0] - 5.6, p[1] - 2.4], [p[0], p[1] - 4.4], [p[0] + 5.6, p[1] - 2.4], [p[0], p[1] - 0.6]], navy, { n: [-0.2, -0.5] }); cv.part({ ol: 'line' }); cv.stroke([[p[0], p[1] - 2.4], [p[0] + 4.6, p[1] - 2]], 0.4, gold); tassel(cv, p[0] + 4.8, p[1] - 2, 3.4, gold, gold, wave(S.t, 0.1) * 0.6); };
  return hippoArt({
    iris: ['#142c5c', '#2c6ab8', '#a8dcff'], pad: navy, seat: dark, cl: 6, leg: 4, off: (v) => (v === 'side' ? [4, 3] : [5, 3]),
    hatS(cv, T, S) { hat(cv, T, S, 3.4); }, hatF(cv, T, S) { hat(cv, T, S, 0); },
    behind(cv, S, v, cx, y) { if (v === 'side') { flag(cv, 49, y - 24, S, dark, cloth6('#ffffff'), 1); flag(cv, 25, y - 21, S, softWhite, navy, -1); } else { flag(cv, cx + 15.4, y - 22, S, v === 'front' ? dark : softWhite, v === 'front' ? cloth6('#ffffff') : navy, 1); flag(cv, cx - 15.4, y - 22, S, v === 'front' ? softWhite : dark, v === 'front' ? navy : cloth6('#ffffff'), -1); } },
    over(cv, S, v, cx, y) {
      if (v === 'side') { deck(cv, 36, y - 9.4, 12.4, 6.4, S); cv.part({ ol: 'line' }); cv.poly([[25.4, y - 11.6], [31.4, y - 12.8], [32.4, y - 9.6], [26, y - 9]], pap, { n: [-0.2, -0.5] }); ink(cv, [[26.6, y - 10.8], [28.4, y - 11.4], [29.4, y - 10.4], [31, y - 11]], '#c8404a', 1); }
      else if (v === 'back') deck(cv, cx, y - 9.4, 12, 6.6, S);
    },
    chest(cv, S, id, cx, y) { deck(cv, cx, y - 9, 12, 5, S); },
    fx(g, v, S, l) { if (l !== 'under') return; const w = v === 'side' ? 64 : 36; for (let i = 0; i < 8; i++) { const p = (S.t + i * 0.23) % 1, x = ((i * 0.618) % 1) * w, y = 8 + i * 5 - p * 4, r = 0.75 * Math.sin(p * Math.PI) + 0.15; g.ell(x, y, r + 0.25, r + 0.25, i % 2 ? '#8a86b0' : '#ffffff', 0.7); g.ell(x, y, r, r, i % 2 ? '#201c34' : '#ffffff', 0.95); } },
  });
})();

// ───── 大きなぷるりん ─────
const slime = (() => {
  const m = fineMat({ r: ['#143a92', '#1f5cc4', '#3a86ea', '#62adf8', '#9ad6ff', '#e8fbff'], th: [-0.44, -0.12, 0.26, 0.64, 0.9], ln: '#122c74' });
  const paint = (cv, v, layer, S) => {
    const side = v === 'side', cx = side ? 22 : 20, q = wave(S.t * 2) * 0.9, W = 19 + q, top = 32, bot = 50;
    const lean = side ? wave(S.t, 0.2) * 0.4 : 0;
    cv.home(0, 0);
    if (layer === 'back') { cv.part({ ol: 'line' }); cv.poly(shape([[cx - 13, 38], [cx - 10.4, 32.6 - q * 0.3], [cx, 30.8 - q * 0.4], [cx + 10.4, 32.6 - q * 0.3], [cx + 13, 38], [cx, 43]], 5), m, { n: 'sphere', bias: -0.12 }); if (v !== 'back') sprout(cv, cx + (side ? -11 : 0), 0, S, side, v); return; }
    const id = cv.part({ ol: 'line' });
    cv.poly(shape([[cx - W, 44.4], [cx - W * 0.86, 38.6], [cx - W * 0.5 + lean, 35], [cx + lean, 34.4], [cx + W * 0.5 + lean, 35], [cx + W * 0.86, 38.6], [cx + W, 44.4], [cx + W * 0.84, bot - 1], [cx + W * 0.4, bot], [cx, bot - 0.2], [cx - W * 0.4, bot], [cx - W * 0.84, bot - 1]], 5), m, { n: 'sphere', sph: [cx - 1, 42.6, W + 1, 9], cx: 0.98 });
    void top;
    // すきとおった からだ: 下の てりかえし・中の あわ・上の つや
    cv.glaze(cx + W * 0.3, bot - 3, W * 0.55, 2.4, '#b8f0ff', 0.5, { parts: [id] });
    for (const [x, y, r] of [[W * 0.62, 40.6, 1.1], [W * 0.74, 44, 0.7], [-W * 0.74, 46.4, 0.8], [W * 0.5, 37.6 + q * 0.2, 0.7]]) { cv.glaze(cx + x, y, r, r, '#d8f6ff', 0.6, { parts: [id] }); cv.glaze(cx + x + 0.2, y + 0.25, r * 0.6, r * 0.6, '#3a86ea', 0.7, { parts: [id] }); }
    cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([[cx - W * 0.78, 40.4], [cx - W * 0.62, 37.8], [cx - W * 0.38, 36.4]], 4), [0.5, 0.8, 1, 1.1, 1, 0.9, 0.8, 0.6, 0.4], fineMat('#f2fdff')); dot(cv, cx - W * 0.82, 42.4, 0.6, 0.8, '#f2fdff');
    if (v === 'back') { sprout(cv, cx, 1, S, false, v); return; }
    const fx = side ? cx - 9.4 : cx, I = ['#0c1a4a', '#1c3c9a', '#7ac8ff'];
    for (const d of side ? [-0.9, 0.86] : [-1, 1]) { const x = fx + d * (side ? 5 : 6.2), w = side && d < 0 ? 3 : 3.9; eye(cv, x, 40.6, w, 5.1, { side: d < 0 ? -1 : 1, iris: I, white: null, lid: 0.02, tilt: 0, pr: 0.5, shut: S.shut, smile: true, rim: '#0a1238', low: '#0a1238', hi: [3, 5] }); cv.glaze(x + (d < 0 ? -2.2 : 2.2), 44.6, 2, 1.2, '#ff9ac8', 0.75); }
    // にっこり
    cv.part({ ol: 'line', cast: false }); cv.poly(shape([[fx - 2.6, 43.6], [fx, 44.3], [fx + 2.6, 43.6], [fx + 1.7, 46.2], [fx, 47], [fx - 1.7, 46.2]], 3), cloth6('#8a2444')); cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.ell(fx, 47, 1.7, 1.2, cloth6('#ff8aa0'));
  };
  // 頭の 上の ふたば
  function sprout(cv, x, back, S, side, v) { const g1 = cloth6('#55b84a'), w = wave(S.t, 0.2) * 0.8, y = v === 'front' ? 35.2 : back ? 47 : 33.6; if (v !== 'side') return; cv.part({ ol: 'line' }); cv.stroke([[x, y], [x - 0.2, y - 3]], 0.5, g1); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[x - 0.2, y - 2.8], [x + d * 2.4, y - 5.4 + w * d * 0.4], [x + d * 5, y - 4.6 + w * d], [x + d * 3, y - 2.6 + w * d * 0.5]], 4), g1, { n: 'sphere' }); } }
  return { calm: true, paint, fx(g, v, S, l) { if (l !== 'over') return; for (let i = 0; i < 6; i++) { const p = (S.t * 2 + i * 0.41) % 1, w = v === 'side' ? 44 : 40, d = i % 2 ? 1 : -1; g.ell(w / 2 + d * (17 + p * 4 + (i % 3)), 49 - Math.sin(p * Math.PI) * (3 + i % 3), 0.55, 0.6, '#aee6ff', 0.95); } } };
})();

// ───── 日輪の大ガマ ─────
const toad = (() => {
  const m = fineMat({ r: ['#5a1c12', '#8e3218', '#bc5426', '#da7c3a', '#f0a65c', '#ffd89a'], th: [-0.44, -0.1, 0.26, 0.66, 0.92], ln: '#44140f' });
  const far = cloth6('#8a3a20'), bel = fineMat({ r: ['#8a5a34', '#c08a50', '#e6ba78', '#f8dca4', '#fff2ce', '#ffffff'], ln: '#6a3a24' }), rope = cloth6('#f0e2c0'), navy = cloth6('#28407e');
  const sun = (g, cx, cy, S) => {
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + S.t * TAU / 16, r0 = 16.4, L = i % 2 ? 6.5 : 4, w = 0.09; const p = [[cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0], [cx + Math.cos(a) * (r0 + L), cy + Math.sin(a) * (r0 + L)], [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0]]; for (let k = 0; k <= 8; k++) { const u = k / 8; g.line([[mix(p[0][0], p[2][0], u), mix(p[0][1], p[2][1], u)], p[1]], i % 2 ? '#ffb030' : '#ffe06a', 0.8, 1); } }
    g.ell(cx, cy, 16, 16, '#d85a14', 0.95); g.ell(cx, cy, 15.2, 15.2, '#ff8a24', 1); g.ell(cx, cy, 12, 12, '#ffb43a', 1); g.ell(cx - 0.6, cy - 0.6, 9, 9, '#ffd860', 1); g.ell(cx - 1.4, cy - 1.4, 5.6, 5.6, '#fff0a4', 1);
  };
  const spots = (cv, id, list) => { for (const [x, y, r] of list) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x, y, r, r * 0.8, far, { bulge: 0.6 }); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(x - r * 0.15, y - r * 0.2, r * 0.55, r * 0.42, m, { bias: 0.15 }); } };
  const toadEye = (cv, x, y, S, d, r = 5.2) => {
    const sk = cv.part({ ol: 'line' }); cv.ell(x, y - 0.6, r, r * 0.96, m);
    eye(cv, x + (d === 0 ? -0.8 : -d * 0.3), y, r * 1.36, r * 1.3, { side: d || 1, iris: ['#b05a08', '#f8c02c', '#fff6a0'], white: null, pupil: 'bar', pr: 0.44, lid: 0.27, tilt: 0.22, shut: S.shut, bold: true, hi: [4, 3] });
    void sk;
  };
  const claws = (cv, x, y, s, d, mm) => { for (const k of [-1, 0, 1]) { cv.part({ ol: 'line', cast: false }); cv.stroke([[x, y - 1.4], [x + (d * 2.6 + k * 2.2) * s, y - 0.9 + Math.abs(k) * 0.1]], [1.2 * s, 0.85 * s], mm); cv.part({ ol: 'none', cast: false }); cv.ell(x + (d * 2.9 + k * 2.4) * s, y - 0.9, 1.15 * s, 0.95 * s, mm, { bias: 0.1 }); } };
  // はねる 高さ（今の 3コマ 0・-5・-2 と おなじ）
  return {
    hopY: (S) => -Math.sin(S.t * Math.PI) * 5,
    paint(cv, v, layer, S) {
      const y = this.hopY(S), G2 = 70, u = -y / 5;
      cv.home(0, y);
      if (v === 'side') {
        if (layer === 'back') { cv.part({ ol: 'line' }); cv.stroke([[50, 58], [58, 62 + u], [52, 66 + u * 3]], [5.6, 4, 3], far); claws(cv, 53, G2 - 0.4 + u * 1.4, 0.95, -1, far); return; }
        const id = cv.part({ ol: 'line' });
        cv.poly(shape([[9, 56], [10, 49.6], [17, 46], [27, 46.2], [38, 46.8], [50, 48.6], [59, 53], [64, 60], [63.4, 66.4], [56, 69.6], [40, 70], [24, 69.8], [13, 67], [7.6, 62]], 5), m, { n: 'sphere', sph: [36, 58, 30, 13] });
        cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[7, 61], [16, 62.6], [30, 64], [42, 67], [40, 72], [10, 72]], 4), bel, { n: 'sphere', cy: 0.6 });
        for (let i = 0; i < 4; i++) cv.crease(curve([[14 + i * 5, 64.4 + i * 0.6], [17 + i * 5, 67], [22 + i * 5, 68.6]], 4), 0.24, -0.35, { parts: [cv.cur] });
        spots(cv, id, [[40, 52, 2.6], [47, 55.6, 2], [54, 57.4, 2.6], [34.4, 50.4, 1.5], [59, 62, 1.6], [28, 52, 1.7]]);
        // うしろ足（たたんだ もも）
        cv.part({ ol: 'soft' }); cv.poly(shape([[45, 66], [45.4, 59], [51, 55.4], [58, 57.4], [62.6, 63], [60, 68.6], [52, 70]], 4), m, { n: 'sphere' }); cv.part({ ol: 'line' }); cv.stroke([[59, 67.6], [52, 69.4 + u * 1.2], [48, 69.6 + u * 1.6]], [2.6, 2, 1.6], m); claws(cv, 47.6, G2 + 0.2 + u * 1.4, 1, -1, m);
        // 前足
        cv.part({ ol: 'soft' }); cv.stroke([[25, 60], [22, 65], [20, 68.4 + u]], [4, 2.8, 2], m); claws(cv, 19.6, G2 + 0.1 + u, 1, -1, m);
        // 口・ほお・鼻
        const lip = curve([[7.6, 59.4], [12, 60.4], [19, 60.8], [26.6, 58.6], [29, 56]], 5); ink(cv, lip, '#3c120e', 2); cv.crease(lip.map(([a, b]) => [a, b + 0.8]), 0.36, 0.4);
        cv.crease(curve([[9, 57], [16, 58], [24, 56.4]], 4), 0.4, 0.2, { parts: [id] });
        dot(cv, 9.4, 55.6, 0.5, 0.55, '#3c120e'); cv.glaze(23, 56.6, 2.4, 1.5, '#ff8a5a', 0.5);
        toadEye(cv, 17.6, 48.4, S, 0);
        // しめなわ と 足ばの ざぶとん
        cv.part({ ol: 'line' }); const R = curve([[31, 47], [30, 55], [32.4, 63.6], [35, 69.6]], 5); cv.stroke(R, 1.35, rope); const rid = cv.cur; for (let i = 0; i + 1 < R.length; i++) cv.crease([[R[i][0] - 1.3, R[i][1]], [R[i + 1][0] + 1.3, R[i + 1][1] + 0.4]], 0.2, -0.6, { parts: [rid] });
        cv.part({ ol: 'line' }); cv.poly(shape([[28.4, 45.2], [38, 44], [47.6, 45.6], [48, 48.4], [38, 48.8], [28.4, 48]], 4), navy, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[28.4, 48], [38, 48.8], [48, 48.4]], 4), 0.6, gold);
        crest(cv, 31.6, 60, 1.5, navy);
        return;
      }
      const cx = 28, fr = v === 'front';
      if (layer === 'back') { for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(shape([[cx + d * 14, 54], [cx + d * 22, 53], [cx + d * 26, 60], [cx + d * 24, 68], [cx + d * 15, 69]], 4), fr ? far : far, { n: 'sphere' }); } if (!fr) return; return; }
      if (fr) {
        const id = cv.part({ ol: 'line' });
        cv.poly(shape([[cx - 22, 58], [cx - 18, 50], [cx - 9, 46.6], [cx, 46.4], [cx + 9, 46.6], [cx + 18, 50], [cx + 22, 58], [cx + 20, 66], [cx + 10, 69.8], [cx, 70], [cx - 10, 69.8], [cx - 20, 66]], 5), m, { n: 'sphere', sph: [cx, 57, 23, 13.6] });
        cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape([[cx - 18.6, 61], [cx - 9, 64], [cx, 64.6], [cx + 9, 64], [cx + 18.6, 61], [cx + 15, 70], [cx, 72], [cx - 15, 70]], 4), bel, { n: 'sphere' });
        for (const k of [66, 68]) cv.crease(curve([[cx - 11, k - 0.6], [cx, k + 0.4], [cx + 11, k - 0.6]], 4), 0.22, -0.35, { parts: [cv.cur] });
        spots(cv, id, [[cx - 4, 50.4, 1.8], [cx + 4.4, 51.4, 1.5], [cx, 48.6, 1.2], [cx - 19, 56, 1.5], [cx + 19.4, 57, 1.7]]);
        const lip = curve([[cx - 19.4, 57.8], [cx - 14, 61.6], [cx - 6, 63], [cx, 62.4], [cx + 6, 63], [cx + 14, 61.6], [cx + 19.4, 57.8]], 5); ink(cv, lip, '#3c120e', 2); cv.crease(lip.map(([a, b]) => [a, b + 0.9]), 0.4, 0.4);
        for (const d of [-1, 1]) { dot(cv, cx + d * 2.2, 57.4, 0.55, 0.6, '#3c120e'); cv.glaze(cx + d * 15.6, 57.6, 2.8, 1.7, '#ff8a5a', 0.5); cv.part({ ol: 'line' }); cv.stroke([[cx + d * 14, 62], [cx + d * 15.6, 66.4], [cx + d * 14.6, 69 + u]], [3.6, 2.8, 2], m); claws(cv, cx + d * 14.6, G2 + 0.2 + u, 1, 0, m); toadEye(cv, cx + d * 11.4, 48.6, S, d, 5.6); }
        crest(cv, cx, 67.4, 1.35, navy);
        return;
      }
      const id = cv.part({ ol: 'line' });
      cv.poly(shape([[cx - 22, 59], [cx - 18, 51], [cx - 9, 47], [cx, 46.6], [cx + 9, 47], [cx + 18, 51], [cx + 22, 59], [cx + 20, 67], [cx + 10, 69.8], [cx, 69.4], [cx - 10, 69.8], [cx - 20, 67]], 5), m, { n: 'sphere', sph: [cx, 57, 23, 13.6] });
      spots(cv, id, [[cx - 9, 55, 2.8], [cx + 8, 54, 2.3], [cx + 2, 59.6, 2.6], [cx - 14.6, 60.4, 1.9], [cx + 14, 60, 2.2], [cx - 5, 63.6, 1.6], [cx + 9.6, 64.6, 1.7]]);
      for (const d of [-1, 1]) { cv.part({ ol: 'soft' }); cv.poly(shape([[cx + d * 11, 68], [cx + d * 12, 60.4], [cx + d * 18.6, 57], [cx + d * 24, 61], [cx + d * 23.4, 67.4], [cx + d * 17, 70]], 4), m, { n: 'sphere' }); claws(cv, cx + d * 17.6, G2 + 0.2 + u, 1, 0, m); cv.part({ ol: 'line' }); cv.ell(cx + d * 11.4, 46.6, 4.8, 3.4, m); }
      cv.part({ ol: 'line' }); cv.poly(shape([[cx - 10, 46.8], [cx, 45.4], [cx + 10, 46.8], [cx + 10, 50], [cx, 51.4], [cx - 10, 50]], 4), navy, { n: 'sphere' }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[cx - 10, 50], [cx, 51.4], [cx + 10, 50]], 4), 0.6, gold);
      const R = curve([[cx - 20.6, 55], [cx - 8, 60.4], [cx, 61.4], [cx + 8, 60.4], [cx + 20.6, 55]], 5); cv.part({ ol: 'line' }); cv.stroke(R, 1.3, rope); const rid = cv.cur; for (let i = 0; i + 1 < R.length; i++) cv.crease([[R[i][0], R[i][1] - 1.3], [R[i + 1][0], R[i + 1][1] + 1.3]], 0.2, -0.6, { parts: [rid] });
    },
    fx(g, v, S, l) {
      const y = this.hopY(S), side = v === 'side';
      if (l === 'under') { sun(g, side ? 44 : 28, 24 + y, S); return; }
      const w = side ? 68 : 56, u = Math.abs(S.t - 0.5) * 2; for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, x = w / 2 + d * (w * 0.36 + (i >> 1) * 2.2); g.ell(x, 69.6 - (i % 3) * 0.7, 2.2 * u + 0.2, 1.1 * u + 0.1, '#f4e6cc', 0.6 * u); }
    },
  };
})();

export const BEASTS = { big_tiger: tiger, twin_cat: twinCat, white_dog: whiteDog, fd_storm_wolf: stormWolf, panda, panda_amagumo: pandaCloud, sky_hippo: skyHippo, kin_kaba: goldHippo, hippo_stage: stageHippo, slime, sun_toad: toad };
void steel; void motes; void tassel;
