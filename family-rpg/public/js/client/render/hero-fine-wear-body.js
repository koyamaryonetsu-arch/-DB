// こまかい 服の からだ・うで・あし（道着・はかま・背広・コート・作業服・制服・エプロン など）。hero-fine-wear.js から
//   C: { O, S（職業の 服の きめごと）, st（職業ごとの かざり: hero-fine-wear.js の STYLE）, fem, skin, m（服）, pants, ... }
import { bez, lerp, arc, fold, stitch, trim, tone, gem6, cloth6, mixC, gold, silver, leather, dark6, satin6, white6, glow6, fab, up, sym, at16, sx, ball, button, glint, mark, starPts } from './hero-fine-wear-kit.js';

const SKIN_LINE = 0.2;
// ───────────── くつ ─────────────
function shoe(cv, L, P, m, o = {}) {
  const [fx, fy] = L.foot, z = (P.fem ? 0.89 : 1) * (o.wide || 1), sole = o.sole || dark6('#1a1622');
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P.side) {
    const d = P.facing, Q = (l) => l.map(([u, v]) => [fx + d * u * z, fy + v]);
    cv.poly(Q([[-1.65, -1.75], [0.45, -1.85], [1.0, -1.15], [2.0, -0.75], [2.45, -0.1], [2.4, 0.62], [-1.85, 0.62], [-1.9, -0.3]]), m, { cx: 0.55, cy: 0.8 });
    if (o.toe) { cv.part({ ol: 'soft', clip: id }); cv.poly(Q([[1.1, -1.5], [3, -1.5], [3, 1], [0.9, 1]]), o.toe, { cx: 0.5, cy: 0.7 }); }
    else cv.glaze(fx + d * 1.35 * z, fy - 0.45, 0.62, 0.26, o.shine || '#dfe6ff', o.gl ?? 0.6, { parts: [id], rot: d * 0.35 });
    cv.part({ ol: 'none', clip: id });
    cv.poly(Q([[-2.2, o.thick ? 0.1 : 0.3], [2.7, o.thick ? 0.1 : 0.3], [2.7, 0.8], [-2.2, 0.8]]), sole, { n: [0, 0.1] });
    if (o.lace) { cv.part({ ol: 'none', clip: id }); cv.stroke(Q([[0.2, -1.5], [1.1, -0.95]]), 0.2, o.lace, { n: [0, -0.3] }); }
    return id;
  }
  cv.ell(fx, fy - 0.22, 1.85 * z, 1.24, m, { bulge: 0.92 });
  if (o.toe && !P.back) { cv.part({ ol: 'soft', clip: id }); cv.ell(fx, fy + 0.35, 1.7 * z, 0.75, o.toe, { bulge: 0.8 }); }
  else if (!P.back) cv.glaze(fx - 0.55, fy - 0.1, 0.5, 0.28, o.shine || '#dfe6ff', o.gl ?? 0.6, { parts: [id] });
  cv.part({ ol: 'none', clip: id });
  cv.stroke(bez([fx - 1.95 * z, fy + 0.22], [fx, fy + (o.thick ? 1.05 : 1.32)], [fx + 1.95 * z, fy + 0.22], 6), o.thick ? 0.42 : 0.24, sole, { n: [0, 0.1] });
  if (o.lace && !P.back) { cv.part({ ol: 'none', clip: id }); cv.stroke([[fx - 0.7, fy - 0.85], [fx + 0.7, fy - 0.85]], 0.17, o.lace, { n: [0, -0.3] }); }
  return id;
}
// つつ（ブーツ・きゃはん・くつした）。h: 高さ（0〜1 ＝ 足くび〜ひざ）
function shaft(cv, L, P, m, h, o = {}) {
  const z = (P.fem ? 0.89 : 1) * (o.wide || 1), top = lerp(L.ankle, L.knee, h);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.cap(top[0], top[1], 1.72 * z, L.ankle[0], L.ankle[1], 1.45 * z, m, { cap0: false });
  if (o.wrap) for (let t = 0.12; t < h; t += 0.17) { const p = lerp(L.ankle, L.knee, t); cv.crease([[p[0] - 1.8, p[1] + 0.3], [p[0] + 1.8, p[1] - 0.3]], 0.14, -0.4, { parts: [id] }); }
  else cv.glaze(top[0] - 0.75 * z, (top[1] + L.ankle[1]) / 2, 0.3, 1.1, o.gl || '#c8d4ff', 0.35, { parts: [id] });
  if (o.cuff) {
    cv.part({ ol: 'line' });
    const c = cv.cur;
    cv.cap(top[0], top[1] - 0.3, 1.9 * z, top[0], top[1] + 0.55, 1.84 * z, o.cuff, { cap: false });
    if (o.cuffLine) trim(cv, [[top[0] - 2, top[1] + 0.42], [top[0] + 2, top[1] + 0.42]], c, o.cuffLine, 0.16);
  }
  return id;
}
export function leg(cv, G, L, P, C) {
  const { O, st } = C, f = C.fem, K = C.legs || 'suit', d = P.side ? P.facing : L.s || 1;
  const W = K === 'gi' ? [2.35, 2.2, 1.7] : K === 'work' ? [2.08, 1.84, 1.62] : K === 'loose' ? [2.15, 1.95, 1.6] : [1.95, 1.58, 1.36];
  const z = f ? 0.9 : 1;
  G('leg');
  cv.part();
  const id = cv.cur;
  const bare = C.bareLeg; // はだの あし（スカートの 下）
  const m = bare ? C.tights || C.skin : C.pants, w = bare ? [1.8, 1.45, 1.2] : W;
  const tx = !bare && C.pantsTex ? { tex: C.pantsTex(cv.k) } : {};
  cv.cap(L.hip[0], L.hip[1], w[0] * z, L.knee[0], L.knee[1], w[1] * z, m, tx);
  cv.cap(L.knee[0], L.knee[1], w[1] * z, L.ankle[0], L.ankle[1], w[2] * z, m, tx);
  if (C.shorts) {
    // 半ズボン（ももの うえだけ。すそに おりかえし）
    const q = lerp(L.hip, L.knee, C.shorts);
    cv.part({ ol: 'line' });
    const h = cv.cur;
    cv.cap(L.hip[0], L.hip[1], 2.05 * z, q[0], q[1], 2.05 * z, C.pants, { cap1: false, ...(C.pantsTex ? { tex: C.pantsTex(cv.k) } : {}) });
    trim(cv, [[q[0] - 2.2, q[1] - 0.3], [q[0] + 2.2, q[1] - 0.3]], h, C.pants, 0.2);
  }
  if (!bare) {
    const n = K === 'gi' || K === 'loose' ? 1 : 0;
    fold(cv, [[L.knee[0] - 1.5, L.knee[1] - 1.0], [L.knee[0] + 0.8 * d, L.knee[1] - 0.55]], id, 0.3);
    if (n) {
      fold(cv, bez([L.hip[0] + 1.0 * d, L.hip[1] + 1.6], [L.knee[0] + 1.2 * d, L.knee[1] - 1.0], [L.knee[0] + 0.4 * d, L.knee[1] + 1.4]), id, 0.4, 0.22);
      fold(cv, [[L.ankle[0] - 1.6, L.ankle[1] - 1.7], [L.ankle[0] + 0.9, L.ankle[1] - 1.2]], id, 0.4);
    } else if (K === 'suit') {
      // おりめ（まんなかの ひかる 線）
      const p = [[L.hip[0] - 0.25, L.hip[1] + 0.8], [L.knee[0] - 0.2, L.knee[1]], [L.ankle[0] - 0.15, L.ankle[1] - 0.6]];
      cv.crease(p, 0.16, 0.34, { parts: [id] });
      cv.crease(p.map(([x, y]) => [x + 0.42, y]), 0.16, -0.26, { parts: [id] });
      fold(cv, [[L.ankle[0] - 1.3, L.ankle[1] - 0.9], [L.ankle[0] + 0.7, L.ankle[1] - 0.6]], id, 0.3);
    } else fold(cv, [[L.knee[0] - 1.6, L.knee[1] + 0.7], [L.knee[0] + 1.0, L.knee[1] + 0.35]], id, 0.3);
    // よこの 線（ひかる 線・ユニフォーム）
    const ln = C.legLine && (Array.isArray(C.legLine) ? C.legLine[(L.s || (P.facing > 0 ? 1 : -1)) > 0 ? 1 : 0] : C.legLine);
    if (ln && !(P.side && !L.near)) {
      const e = P.side ? [0, 0, 0] : [w[0] * 0.62 * z * L.s, w[1] * 0.6 * z * L.s, w[2] * 0.55 * z * L.s];
      cv.part({ ol: 'none', clip: id });
      cv.stroke([[L.hip[0] + e[0], L.hip[1]], [L.knee[0] + e[1], L.knee[1]], [L.ankle[0] + e[2], L.ankle[1]]], C.legLineW || 0.22, ln, { n: [0, -0.2] });
    }
  }
  if (C.legBand) {
    const a = lerp(L.knee, L.ankle, 0.1), b = lerp(L.knee, L.ankle, 0.34);
    cv.part({ ol: 'soft', clip: id });
    cv.cap(a[0], a[1], 2.1 * z, b[0], b[1], 2.0 * z, C.legBand[0], { cap: false });
    trim(cv, [[lerp(a, b, 0.5)[0] - 2, lerp(a, b, 0.5)[1]], [lerp(a, b, 0.5)[0] + 2, lerp(a, b, 0.5)[1]]], cv.cur, C.legBand[1], 0.18);
  }
  // くつ
  const s = C.shoe || 'dress';
  const blk = satin6('#1c1826');
  if (s === 'tabi') { shaft(cv, L, P, C.wrap || white6('#efeadf', '#a89a8a'), 0.42, { wrap: true, wide: 1.02 }); G('foot', L); shoe(cv, L, P, C.shoeM || dark6('#2a2234'), { gl: 0.3 }); }
  else if (s === 'zori') { shaft(cv, L, P, white6(), 0.2); G('foot', L); shoe(cv, L, P, white6(), { gl: 0, sole: tone('tan'), thick: true, lace: C.obi || cloth6('#b02030') }); }
  else if (s === 'kyahan') { shaft(cv, L, P, C.wrap || white6('#efeadf', '#a89a8a'), 0.8, { wrap: true, wide: 0.98 }); G('foot', L); shoe(cv, L, P, white6('#e9e2d2', '#94826a'), { gl: 0, sole: tone('tan'), thick: true, lace: tone('tan') }); }
  else if (s === 'boots') { shaft(cv, L, P, C.shoeM || blk, C.shoeH || 0.72, { cuff: C.shoeCuff, cuffLine: C.shoeLine, wide: 1.04 }); G('foot', L); shoe(cv, L, P, C.shoeM || blk, { toe: C.shoeToe, wide: 1.03 }); }
  else if (s === 'work') { shaft(cv, L, P, C.shoeM || dark6('#24283c'), 0.4, { cuff: C.shoeCuff, wide: 1.1 }); G('foot', L); shoe(cv, L, P, C.shoeM || dark6('#24283c'), { toe: C.shoeToe, thick: true, wide: 1.08, sole: C.sole, lace: C.lace }); }
  else if (s === 'sneaker') { shaft(cv, L, P, C.shoeM, 0.26, { wide: 1.05, cuff: C.shoeCuff }); G('foot', L); shoe(cv, L, P, C.shoeM, { thick: true, sole: C.sole || white6(), lace: C.lace, wide: 1.05, toe: C.shoeToe }); }
  else if (s === 'spike') { shaft(cv, L, P, C.sock, 0.62, { wide: 0.96 }); G('foot', L); shoe(cv, L, P, blk, { lace: C.sock }); }
  else { if (C.sock) shaft(cv, L, P, C.sock, C.sockH || 0.5, { wide: 0.9 }); G('foot', L); shoe(cv, L, P, C.shoeM || blk); }
  G('torso');
  void st; void O;
}

// ───────────── うで ─────────────
const ringAt = (a, b, t, w) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, p = lerp(a, b, t); return [[p[0] - (dy / l) * w, p[1] + (dx / l) * w], [p[0] + (dy / l) * w, p[1] - (dx / l) * w]]; };
export function arm(cv, A, P, C, upper = false) {
  const K = C.arms || 'slim', f = C.fem, z = (f ? 0.89 : 1) * (K === 'slim' ? 0.97 : 1);
  if (K === 'gi') return armGi(cv, A, P, C, upper, z);
  if (K === 'wide') return armWide(cv, A, P, C, upper, z);
  if (K === 'short') return armShort(cv, A, P, C, upper, z);
  const m = C.sleeve || C.m, r0 = 1.72 * z, r1 = 1.5 * z, r2 = 1.32 * z;
  cv.part();
  const id = cv.cur;
  const tx = C.armTex ? { tex: C.armTex(cv.k) } : {};
  cv.cap(A.sh[0], A.sh[1], r0, A.el[0], A.el[1], r1, m, tx);
  if (!upper) cv.cap(A.el[0], A.el[1], r1, A.wr[0], A.wr[1], r2, m, tx);
  const n = P.side ? P.facing : -(A.s || 1);
  fold(cv, [[A.el[0] + 1.3 * n * z, A.el[1] - 0.6], [A.el[0] - 0.7 * n * z, A.el[1] - 0.05]], id, 0.4);
  if (!upper) fold(cv, [[A.el[0] + 1.3 * n * z, A.el[1] + 0.35], [A.el[0] - 0.3 * n * z, A.el[1] + 0.6]], id, 0.3);
  const s = P.side ? (P.facing > 0 ? 1 : -1) : A.s;
  const ln = C.armLine && (Array.isArray(C.armLine) ? C.armLine[s > 0 ? 1 : 0] : C.armLine);
  if (ln && !(P.side && !A.near)) {
    const e = P.side ? 0 : 0.95 * z * A.s;
    cv.part({ ol: 'none', clip: id });
    cv.stroke(upper ? [[A.sh[0] + e, A.sh[1] - 1], [A.el[0] + e * 0.9, A.el[1]]] : [[A.sh[0] + e, A.sh[1] - 1], [A.el[0] + e * 0.9, A.el[1]], [A.wr[0] + e * 0.8, A.wr[1]]], C.armLineW || 0.2, ln, { n: [0, -0.2] });
  }
  if (C.armBand) {
    // 反射材（銀に ひかる おび。上下に 色の ふち）
    const a = lerp(A.sh, A.el, 0.6), b = lerp(A.sh, A.el, 0.9);
    cv.part({ ol: 'soft', clip: id });
    cv.cap(a[0], a[1], r0 * 1.1, b[0], b[1], r1 * 1.12, C.armBand[0], { cap: false });
    trim(cv, ringAt(a, b, 0.5, 2), cv.cur, C.armBand[1], 0.18);
  }
  if (C.wrapArm && !A.right) { const a = lerp(A.sh, A.el, 0.5), b = lerp(A.sh, A.el, 0.92); cv.part({ ol: 'line' }); cv.cap(a[0], a[1], r0 * 1.1, b[0], b[1], r1 * 1.14, C.wrapArm, { cap: false }); }
  if (C.epaulet && !(P.side && !A.near)) {
    // かたの かざり（金の ふち・ふさ）
    const x = A.sh[0] + (P.side ? 0 : A.s * 0.35), y = A.sh[1] - 1.0;
    cv.part({ ol: 'line' });
    const e = cv.cur;
    cv.ell(x, y, 1.95 * z, 0.95, C.epaulet, { bulge: 0.8 });
    for (const u of [-1.1, -0.4, 0.3, 1.0]) cv.crease([[x + u, y - 0.1], [x + u * 1.2, y + 1.0]], 0.13, -0.42, { parts: [e] });
    cv.part({ ol: 'soft' });
    cv.ell(x - (P.side ? 0 : A.s * 0.3), y - 0.35, 1.2 * z, 0.42, C.epaulet, { bulge: 0.8, bias: 0.1 });
  }
  if (upper) return;
  // そでぐち: ふち・ボタン・シャツの カフス
  const cuff = C.cuff;
  if (C.shirtCuff) { const a = lerp(A.el, A.wr, 0.86), b = lerp(A.el, A.wr, 1.06); cv.part({ ol: 'line' }); cv.cap(a[0], a[1], r2 * 0.98, b[0], b[1], r2 * 1.0, C.shirtCuff, { cap: false }); if (C.link) { cv.part({ ol: 'none' }); ball(cv, b[0] + (P.side ? 0 : A.s * 0.7), b[1] - 0.25, 0.26, C.link); } }
  if (cuff) {
    const a = lerp(A.el, A.wr, C.cuffT ?? 0.62), b = lerp(A.el, A.wr, C.shirtCuff ? 0.86 : 1.02);
    cv.part({ ol: 'line' });
    const c = cv.cur;
    cv.cap(a[0], a[1], r2 * 1.12, b[0], b[1], r2 * 1.16, cuff, { cap: false });
    if (C.cuffTrim) trim(cv, ringAt(a, b, 0.14, 2), c, C.cuffTrim, 0.18);
    if (C.cuffTrim2) trim(cv, ringAt(a, b, 0.86, 2), c, C.cuffTrim2, 0.16);
  } else if (C.sleeveBtn) {
    for (const t of [0.72, 0.9]) { const p = lerp(A.el, A.wr, t); cv.part({ ol: 'none' }); ball(cv, p[0] + (P.side ? P.facing * -0.5 : A.s * 0.75), p[1], 0.26, C.sleeveBtn); }
  }
}
// 道着: ふくらんだ 半そで（きりっぱなしの ふち）・はだの うで・手首の まき布
function armGi(cv, A, P, C, upper, z) {
  const sk = C.sleeve2 || C.skin, long = C.longGi;
  if (!upper && !long) {
    cv.part();
    const id = cv.cur;
    cv.cap(A.sh[0], A.sh[1], 1.6 * z, A.el[0], A.el[1], 1.42 * z, sk);
    cv.cap(A.el[0], A.el[1], 1.42 * z, A.wr[0], A.wr[1], 1.2 * z, sk);
    fold(cv, [[A.el[0] - 0.9, A.el[1] + 0.05], [A.el[0] + 0.7, A.el[1] + 0.15]], id, 0.22);
    // 手首の まき布
    const a = lerp(A.el, A.wr, 0.34), b = lerp(A.el, A.wr, 1.0);
    cv.part({ ol: 'line' });
    const w = cv.cur;
    cv.cap(a[0], a[1], 1.44 * z, b[0], b[1], 1.36 * z, C.band || white6(), { cap: false });
    for (const t of [0.25, 0.5, 0.75]) { const r = ringAt(a, b, t, 1.8); cv.crease([[r[0][0], r[0][1] - 0.2], [r[1][0], r[1][1] + 0.2]], 0.13, -0.36, { parts: [w] }); }
    if (C.bandTrim) { trim(cv, ringAt(a, b, 0.05, 2), w, C.bandTrim, 0.2); trim(cv, ringAt(a, b, 0.95, 2), w, C.bandTrim, 0.2); }
  }
  const e = long ? 1 : 0.9, end = lerp(A.sh, A.el, e);
  cv.part({ ol: 'line' });
  const id = cv.cur, m = C.sleeve || C.m;
  if (long) {
    cv.cap(A.sh[0], A.sh[1], 1.78 * z, A.el[0], A.el[1], 1.66 * z, m);
    if (!upper) { cv.cap(A.el[0], A.el[1], 1.66 * z, A.wr[0], A.wr[1], 1.5 * z, m); fold(cv, [[A.el[0] - 1.4, A.el[1] + 0.2], [A.el[0] + 0.9, A.el[1] + 0.5]], id, 0.36); }
  } else {
    cv.cap(A.sh[0], A.sh[1], 1.86 * z, end[0], end[1], 2.05 * z, m, { cap1: false });
    fold(cv, [lerp(A.sh, end, 0.2), lerp(A.sh, end, 0.95)].map(([x, y]) => [x + 0.5, y]), id, 0.34);
    fold(cv, [lerp(A.sh, end, 0.35), lerp(A.sh, end, 1.0)].map(([x, y]) => [x - 0.8, y]), id, 0.24);
    if (C.trimM) trim(cv, ringAt(A.sh, end, 0.95, 2.4), id, C.trimM, 0.3);
  }
}
// ひろい そで（はかま・羽織）: 手首から たれる ふくろ。うらの 色が そでぐちに 見える
function armWide(cv, A, P, C, upper, z) {
  const s = P.side ? -P.facing : A.s, m = (C.sleeve2 && !P.side && (P.back ? s : -s) > 0 && C.sleeve2) || C.sleeve || C.m, tex = C.sleeveTex ? C.sleeveTex(cv.k) : null;
  const w = C.sleeveW || 1;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (upper) { cv.cap(A.sh[0], A.sh[1], 1.85 * z, A.el[0], A.el[1], 1.95 * z, m, { tex }); fold(cv, [[A.sh[0] + s * 0.4, A.sh[1] + 0.6], [A.el[0] + s * 0.6, A.el[1]]], id, 0.3); return; }
  const [ex, ey] = A.el, [wx, wy] = A.wr;
  const dx = wx - ex, dy = wy - ey, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  // そでの はば: ひじ → 手首で ひろがり、下（からだの そと・うしろ）へ たれる
  const up0 = [wx - s * 1.5 * z + ux * 0.2, wy + uy * 0.1], lowA = [wx + s * 1.9 * z * w, wy + 0.4], lowB = [wx + s * 1.5 * z * w, wy + 2.5 * w], lowC = [wx - s * 0.6 * z, wy + 2.7 * w];
  // うちがわ（くらい うら地）
  cv.poly([up0, lowA, lowB, lowC], C.sleeveIn || dark6('#241a30'), { n: [0, 0.2] });
  cv.part({ ol: 'line' });
  const o = cv.cur;
  cv.poly([[A.sh[0] - s * 1.35 * z, A.sh[1] - 1.2], [A.sh[0] + s * 0.9 * z, A.sh[1] - 1.5], [A.sh[0] + s * 1.9 * z, A.sh[1] + 0.2], [ex + s * 1.95 * z * w, ey], [wx + s * 2.3 * z * w, wy + 0.2], [wx + s * 2.0 * z * w, wy + 2.3 * w], [wx + s * 0.6, wy + 1.5 * w], [wx - s * 1.0 * z, wy + 0.1], [ex - s * 1.35 * z, ey]], m, { cx: 0.8, cy: 0.35, tex });
  fold(cv, bez([ex - s * 1.0, ey - 0.6], [ex + s * 0.4, ey - 0.2], [ex + s * 1.5, ey + 0.8]), o, 0.38);
  fold(cv, bez([ex - s * 0.4, ey + 0.8], [ex + s * 0.6, ey + 1.6], [wx + s * 1.3, wy + 1.4]), o, 0.34);
  fold(cv, [[A.sh[0] + s * 0.4, A.sh[1] + 0.6], [ex + s * 0.8, ey - 0.8]], o, 0.24);
  const e = [[wx - s * 1.1 * z, wy - 0.05], [wx + s * 0.5, wy + 1.35 * w], [wx + s * 1.95 * z * w, wy + 2.1 * w]];
  trim(cv, e, o, C.sleeveTrim || C.trimM || m, C.sleeveTrim || C.trimM ? 0.34 : 0.2);
  void id;
}
// 半そで（ベスト・ゆるシャツ。まくった そで）
function armShort(cv, A, P, C, upper, z) {
  const end = lerp(A.el, A.wr, C.rollT ?? 0.1);
  if (!upper) {
    cv.part();
    const id = cv.cur;
    cv.cap(A.el[0], A.el[1] - 0.6, 1.38 * z, A.wr[0], A.wr[1], 1.2 * z, C.skin);
    void id;
    if (C.watch && (P.side ? A.near : A.s > 0)) { const a = lerp(A.el, A.wr, 0.72), b = lerp(A.el, A.wr, 0.94); cv.part({ ol: 'line' }); cv.cap(a[0], a[1], 1.34 * z, b[0], b[1], 1.34 * z, C.watch, { cap: false }); }
    if (C.wristM) { const a = lerp(A.el, A.wr, 0.55), b = lerp(A.el, A.wr, 1.0); cv.part({ ol: 'line' }); cv.cap(a[0], a[1], 1.46 * z, b[0], b[1], 1.42 * z, C.wristM, { cap: false }); }
  }
  cv.part();
  const id = cv.cur, m = C.sleeve || C.m;
  cv.cap(A.sh[0], A.sh[1], 1.74 * z, A.el[0], A.el[1], 1.62 * z, m);
  fold(cv, [[A.sh[0] - 0.6, A.sh[1] + 1.0], [A.el[0] - 0.4, A.el[1] - 0.4]], id, 0.28);
  if (upper) return;
  const a = lerp(A.sh, A.el, 0.86);
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.cap(a[0], a[1], 1.8 * z, end[0], end[1], 1.7 * z, C.roll || m, { cap: false, bias: 0.04 });
  if (C.rollTrim) trim(cv, ringAt(a, end, 0.8, 2.2), c, C.rollTrim, 0.2);
  else cv.crease(ringAt(a, end, 0.45, 2), 0.13, -0.36, { parts: [c] });
}

// ───────────── からだ（まえ・うしろ・よこの どだい） ─────────────
function base(cv, P, C, o = {}) {
  const f = C.fem, m = o.m || C.m, hem = o.hem ?? 31.4, fl = o.flare ?? 0.3, tex = C.tex ? C.tex(cv.k) : null;
  cv.part({ ol: 'line' });
  if (P.side) {
    const X = P.X, ch = f ? 0.15 : 0;
    if (!C.noPelvis) cv.poly([[X(-3.0), 28.2], [X(2.7), 28.2], [X(2.6), 31.6], [X(-3.1), 31.6]], C.hipM || C.pants, { cx: 0.8 });
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[X(1.5), 20.9], [X(-2.2), 20.9], [X(-3.1), 22.6], [X(-3.0), 25.8], [X(-2.55), 28.3], [X(-3.2 - fl), hem], [X(3.0 + fl), hem], [X(2.35), 28.3], [X(2.8 - ch), 25.2], [X(3.0 - ch), 23.3], [X(2.4), 21.7]], m, { cx: 0.84, cy: 0.3, tex });
    fold(cv, bez([X(-1.8), 25.4], [X(-0.2), 26.9], [X(1.9), 27.6]), id, 0.3);
    fold(cv, bez([X(-2.6), 26.6], [X(-1.4), 27.5], [X(-0.2), 28.0]), id, 0.24);
    if (hem > 29.5) fold(cv, [[X(-0.4), 29.6], [X(-0.8), hem - 0.1]], id, 0.3);
    return id;
  }
  const a = f ? 4.6 : 5.2, b = f ? 5.6 : 6.3, c = f ? 4.9 : 5.5, w = f ? 3.9 : 4.5, h = f ? 5.0 : 5.2;
  if (!C.noPelvis) cv.poly([[16 - w - 0.3, 28.0], [16 + w + 0.3, 28.0], [16 + h, 31.8], [16 - h, 31.8]], C.hipM || C.pants, { cx: 0.8 });
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly(sym([[a, 20.9], [b, 22.4], [c, 24.6], [w, 28.2], ...(hem > 28.8 ? [[h - 0.1, 30.2], [h + fl, hem]] : [[w, hem]])]), m, { cx: 0.84, cy: 0.28, tex });
  if (!P.back && !o.plain) {
    const s = f ? 0.9 : 1;
    for (const q of [-1, 1]) {
      fold(cv, bez([16 + q * 4.7 * s, 25.0], [16 + q * 3.4 * s, 26.4], [16 + q * 1.8 * s, 27.7]), id, 0.28);
      fold(cv, [[16 + q * 3.7 * s, 27.0], [16 + q * 3.0 * s, 28.2]], id, 0.22);
    }
  } else if (P.back) {
    // せなか: まんなかの ぬいめと、けんこうこつの しわ
    if (!o.plain) cv.crease([[16, 22.2], [16, hem - 0.2]], 0.15, -0.36, { parts: [id] });
    for (const q of [-1, 1]) { fold(cv, bez([16 + q * 4.6, 24.4], [16 + q * 3.0, 25.4], [16 + q * 2.2, 27.4]), id, 0.3); fold(cv, bez([16 + q * 1.2, 26.4], [16 + q * 2.4, 27.6], [16 + q * 4.0, 28.0]), id, 0.26); }
  }
  return id;
}
// はだの V（くびもと）
function throat(cv, C, y = 22.7, w = 1.25) { cv.part({ ol: 'soft' }); cv.poly([[16 - w, 20.6], [16 + w, 20.6], [16, y]], C.skin, { n: [0.1, 0.35] }); }
// ベルト（革・金具）
export function belt(cv, P, C, o = {}) {
  const y = o.y ?? 28.2, h = o.h ?? 1.3, m = o.m || satin6('#1e1a26'), bk = o.buckle || silver(), f = C.fem;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P.side) {
    const X = P.X;
    cv.poly([[X(-2.8), y], [X(2.6), y], [X(2.75), y + h], [X(-2.95), y + h]], m, { cx: 0.8, cy: 0.5 });
    cv.crease([[X(-3), y + 0.16], [X(3), y + 0.16]], 0.12, 0.36, { parts: [id] });
    cv.part({ ol: 'line' });
    cv.poly([[X(1.95), y - 0.18], [X(2.9), y - 0.18], [X(2.9), y + h + 0.18], [X(1.95), y + h + 0.18]], bk, { n: 'bevel', bw: 0.32 });
    return id;
  }
  const w = f ? 4.05 : 4.65;
  cv.poly([[16 - w, y], [16 + w, y], [16 + w + 0.2, y + h], [16 - w - 0.2, y + h]], m, { cx: 0.8, cy: 0.5 });
  cv.crease([[16 - w, y + 0.15], [16 + w, y + 0.15]], 0.12, 0.36, { parts: [id] });
  if (P.back) return id;
  if (o.big) {
    cv.part({ ol: 'line' });
    ball(cv, 16, y + h / 2, 1.25, bk, { bulge: 0.8 });
    cv.part({ ol: 'soft' });
    ball(cv, 16, y + h / 2, 0.62, o.gem || bk, { bulge: 1 });
    glint(cv, 15.75, y + h / 2 - 0.3, 0);
  } else {
    cv.part({ ol: 'line' });
    cv.poly([[14.95, y - 0.2], [17.05, y - 0.2], [17.05, y + h + 0.2], [14.95, y + h + 0.2]], bk, { n: 'bevel', bw: 0.36, bs: 0.9 });
    cv.part({ ol: 'soft' });
    cv.poly([[15.5, y + 0.3], [16.5, y + 0.3], [16.5, y + h - 0.3], [15.5, y + h - 0.3]], o.gem || m, { n: [0.2, 0.3] });
  }
  return id;
}
// おび（ぬの。2重に まいて、むすびめと たれ。さきに 金の ふち）
export function obi(cv, P, C, G, o = {}) {
  const y = o.y ?? 27.8, h = o.h ?? 1.9, m = o.m || C.obi, t = o.trim, f = C.fem, w = f ? 4.15 : 4.8;
  const L = o.len || 5.2;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P.side) {
    const X = P.X;
    cv.poly([[X(-2.9), y], [X(2.65), y], [X(2.75), y + h], [X(-3.05), y + h]], m, { cx: 0.8, cy: 0.5 });
    cv.crease([[X(-3), y + h * 0.52], [X(3), y + h * 0.46]], 0.15, -0.42, { parts: [id] });
    if (t) trim(cv, [[X(-3), y + 0.2], [X(3), y + 0.2]], id, t, 0.16);
    G('skirt', null, { y0: y + h, y1: y + h + L });
    for (const [a, l] of [[-0.5, 0.86], [0.25, 1]]) tail(cv, [X(2.3 + a * 0.5), y + h * 0.6], [X(2.9 + a), y + h * 0.7 + L * l * 0.5], [X(2.5 + a * 1.6), y + h * 0.7 + L * l], m, t);
    G('torso');
    return id;
  }
  cv.poly([[16 - w, y], [16 + w, y], [16 + w + 0.2, y + h], [16 - w - 0.2, y + h]], m, { cx: 0.8, cy: 0.5 });
  cv.crease([[16 - w, y + h * 0.5], [16 + w, y + h * 0.56]], 0.15, -0.42, { parts: [id] });
  if (t) { trim(cv, [[16 - w - 0.2, y + 0.2], [16 + w + 0.2, y + 0.2]], id, t, 0.16); trim(cv, [[16 - w - 0.2, y + h - 0.2], [16 + w + 0.2, y + h - 0.2]], id, t, 0.16); }
  const kx = P.back ? 16 : 16 + (o.kx ?? 1.7);
  G('skirt', null, { y0: y + h, y1: y + h + L });
  tail(cv, [kx - 0.3, y + h * 0.6], [kx - 1.0, y + h + L * 0.4], [kx - 1.2, y + h * 0.7 + L * 0.88], m, t);
  tail(cv, [kx + 0.3, y + h * 0.6], [kx + 1.3, y + h + L * 0.44], [kx + 1.5, y + h * 0.7 + L], m, t);
  G('torso');
  cv.part({ ol: 'line' });
  cv.poly([[kx - 0.95, y + 0.05], [kx + 0.85, y - 0.15], [kx + 1.0, y + h * 0.95], [kx - 0.8, y + h * 1.08]], m, { n: 'sphere', cx: 0.8, cy: 0.7 });
  cv.crease([[kx - 0.6, y + 0.5], [kx + 0.6, y + h * 0.75]], 0.14, -0.4, { parts: [cv.cur] });
  return id;
}
function tail(cv, a, b, c, m, t) {
  const p = bez(a, b, c, 6), n = p.length - 1;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const L = [], R = [];
  p.forEach(([x, y], i) => { const w = 0.46 + (i / n) * 0.36; L.push([x - w, y]); R.push([x + w, y + (i === n ? 0.35 : 0)]); });
  cv.poly([...L, ...R.reverse()], m, { cx: 0.7, cy: 0.2 });
  cv.crease(p.map(([x, y]) => [x + 0.2, y]), 0.13, -0.32, { parts: [id] });
  if (t) trim(cv, [[p[n][0] - 1.2, p[n][1] - 0.45], [p[n][0] + 1.3, p[n][1] - 0.15]], id, t, 0.26);
}
// ながい すそ（はかま・コート・まえかけ）は 'skirt' の ゆれ
const skirtG = (G, y0, y1, fn) => { G('skirt', null, { y0, y1 }); fn(); G('torso'); };

// ── 道着 ──
function gi(cv, P, C, G) {
  const { O, st } = C, T = O.torso;
  const id = base(cv, P, C, { hem: 31.8, flare: 0.75 });
  const ed = C.trimM || white6();
  if (P.side) {
    const X = P.X;
    if (C.under) { cv.part({ ol: 'soft' }); cv.poly([[X(1.0), 20.8], [X(2.6), 21.4], [X(2.95), 23.4], [X(2.3), 23.6]], C.under, { cx: 0.4 }); }
    cv.part({ ol: 'soft', clip: id });
    cv.stroke(bez([X(0.9), 20.8], [X(2.0), 23.2], [X(3.1), 26.4]), 0.55, ed, { n: [0, -0.15] });
    if (C.trimM) trim(cv, [[X(-4.4), 31.5], [X(4.4), 31.5]], id, C.trimM, 0.26);
  } else {
    if (!P.back) {
      cv.part({ ol: 'soft' });
      cv.poly([[13.9, 20.8], [18.1, 20.8], [16.3, 24.9]], C.under || C.skin, { n: [0.05, 0.25] });
      if (C.under) throat(cv, C, 22.0, 1.15);
      // むねの きんにくの かげ
      if (!C.under && !C.fem) cv.crease([[16.1, 22.6], [16.2, 24.4]], 0.14, -0.3, { parts: [cv.cur] });
      // えり（みぎ → ひだりの じゅんに かさねる）
      const lap = (p, w) => { cv.part({ ol: 'line' }); const l = cv.cur; const q = bez(...p, 7); const A = q.map(([x, y]) => [x - w, y]), B = q.map(([x, y]) => [x + w, y]); cv.poly([...A, ...B.reverse()], ed, { cx: 0.6, cy: 0.1 }); if (st.lapLine) trim(cv, q.map(([x, y]) => [x - w * 0.55, y]), l, st.lapLine, 0.12); return l; };
      lap([[18.9, 20.7], [17.9, 22.8], [16.6, 24.6]], 0.66);
      cv.crease(bez([17.6, 25.0], [18.4, 26.6], [18.8, 28.2]), 0.16, -0.36, { parts: [id] });
      lap([[13.1, 20.7], [14.6, 24.0], [18.3, 28.4]], 0.7);
      // すその われめ
      cv.crease([[16.4, 29.6], [16.7, 31.9]], 0.2, -0.6, { parts: [id] });
    } else {
      cv.part({ ol: 'soft', clip: id });
      cv.stroke([[13.0, 20.6], [16, 21.5], [19.0, 20.6]], 0.6, ed, { n: [0, -0.2] });
    }
    for (const u of [-3.6, -1.6, 2.6, 4.0]) fold(cv, [[16 + u * 0.92, 29.7], [16 + u * 1.06, 31.6]], id, 0.36);
    if (C.trimM) trim(cv, [[9.6, 31.5], [22.4, 31.5]], id, C.trimM, 0.26);
    if (!P.back && st.chest) mark(cv, C.fem ? 12.9 : 12.6, 24.5, 1.15, st.chest, st.chestM || gold(), {});
    if (P.back && st.mon && !O.cape && !O.haori) st.monDraw(cv, 16, 24.6, 2.7, id);
  }
  obi(cv, P, C, G, { m: C.obi, trim: C.obiTrim, kx: 1.4 });
  void T;
}
// ── はかま ──
function hakama(cv, P, C, G) {
  const { O, st } = C;
  C.noPelvis = true;
  const id = base(cv, P, C, { hem: 29.4, flare: 0 });
  const ed = C.collar || white6();
  if (P.side) {
    const X = P.X;
    cv.part({ ol: 'soft', clip: id });
    cv.stroke(bez([X(0.8), 20.7], [X(1.9), 23.0], [X(2.9), 26.2]), 0.6, ed, { n: [0, -0.15] });
    if (C.collar2) { cv.part({ ol: 'none', clip: id }); cv.stroke(bez([X(1.7), 20.7], [X(2.6), 22.6], [X(3.3), 24.8]), 0.28, C.collar2, { n: [0, -0.15] }); }
  } else if (!P.back) {
    throat(cv, C, 23.6, 1.5);
    const lap = (p, w, m) => { const q = bez(...p, 7); cv.part({ ol: 'line' }); const l = cv.cur; cv.poly([...q.map(([x, y]) => [x - w, y]), ...q.map(([x, y]) => [x + w, y]).reverse()], m, { cx: 0.6, cy: 0.1 }); return l; };
    // したぎの えり → うわぎの えり
    if (C.collar2) { lap([[18.3, 20.6], [17.4, 22.4], [16.3, 23.9]], 0.46, C.collar2); lap([[13.7, 20.6], [14.8, 22.9], [17.0, 25.6]], 0.46, C.collar2); }
    lap([[18.9, 20.6], [18.0, 23.0], [16.6, 25.2]], 0.62, ed);
    const l = lap([[13.0, 20.6], [14.4, 24.0], [17.8, 28.2]], 0.68, ed);
    if (st.lapLine) trim(cv, bez([13.0, 20.6], [14.4, 24.0], [17.8, 28.2], 7).map(([x, y]) => [x - 0.4, y]), l, st.lapLine, 0.13);
  } else { cv.part({ ol: 'soft', clip: id }); cv.stroke([[12.9, 20.5], [16, 21.4], [19.1, 20.5]], 0.62, ed, { n: [0, -0.2] }); if (st.mon && !O.cape && !O.haori) st.monDraw(cv, 16, 24.4, 2.5, id); }
  skirtG(G, 28.4, 39.2, () => hakamaSkirt(cv, P, C));
  // こしひも（むすびめ）
  const o = { m: C.hakBelt || C.hak, y: 27.5, h: 1.7 };
  cv.part({ ol: 'line' });
  const b = cv.cur, w = C.fem ? 4.1 : 4.7, X = P.X;
  if (P.side) cv.poly([[X(-2.9), o.y], [X(2.6), o.y], [X(2.75), o.y + o.h], [X(-3.1), o.y + o.h]], o.m, { cx: 0.8, cy: 0.5 });
  else cv.poly([[16 - w, o.y + (P.back ? -0.7 : 0)], [16 + w, o.y + (P.back ? -0.7 : 0)], [16 + w + 0.2, o.y + o.h], [16 - w - 0.2, o.y + o.h]], o.m, { cx: 0.8, cy: 0.5 });
  if (P.side) cv.crease([[X(-3), o.y + 0.85], [X(3), o.y + 0.85]], 0.14, -0.42, { parts: [b] });
  else cv.crease([[10, o.y + 0.85], [22, o.y + 0.85]], 0.14, -0.42, { parts: [b] });
  if (C.obiTrim && !P.side) trim(cv, [[10, o.y + 0.2], [22, o.y + 0.2]], b, C.obiTrim, 0.15);
  if (!P.side && !P.back) {
    // 十字に むすんだ ひも
    for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[16 + s * 0.3, o.y + 0.3], [16 + s * 2.0, o.y - 0.05], [16 + s * 2.2, o.y + 1.3], [16 + s * 0.3, o.y + 1.1]], o.m, { cx: 0.6, bias: 0.04 }); }
    skirtG(G, 29, 34, () => { for (const s of [-1, 1]) tail(cv, [16 + s * 0.3, o.y + 1.2], [16 + s * 0.9, o.y + 3.2], [16 + s * 0.8, o.y + 5.0 + s * 0.3], o.m, C.obiTrim); });
    cv.part({ ol: 'line' });
    cv.poly([[15.4, o.y + 0.05], [16.6, o.y + 0.05], [16.7, o.y + 1.5], [15.3, o.y + 1.5]], C.obiTrim || o.m, { n: 'bevel', bw: 0.35 });
  }
}
function hakamaSkirt(cv, P, C) {
  const m = C.hak, y0 = 28.6, y1 = 39.3, X = P.X, tm = C.hakTrim;
  cv.part({ ol: 'line' });
  const id = cv.cur;
  if (P.side) {
    const hem = [[-5.2, 38.7], [-3.4, 39.3], [-1.4, 39.0], [0.6, 39.4], [2.6, 39.0], [4.6, 38.9]].map(([u, v]) => [X(u), v]);
    cv.poly([[X(-2.9), y0], [X(2.7), y0], [X(3.6), 33.5], ...hem.slice().reverse(), [X(-3.9), 33.5]], m, { cx: 0.84, cy: 0.18 });
    for (const [a, b, d] of [[-1.6, -3.0, 0.42], [0.2, 0.0, 0.5], [1.8, 2.6, 0.42]]) pleat(cv, id, bez([X(a), y0 + 0.8], [X((a + b) / 2), 34], [X(b), y1 - 0.2]), d);
    if (tm) trim(cv, hem.map(([x, y]) => [x, y - 0.42]), id, tm, 0.26);
    return;
  }
  const w = C.fem ? 4.3 : 4.8, q = C.fem ? 0.95 : 1;
  const hem = [-7.8, -6.0, -4.2, -2.0, -0.5, 0.5, 2.0, 4.2, 6.0, 7.8].map((u, i) => [16 + u * q, y1 - (Math.abs(u) > 7 ? 0.7 : i % 2 ? 0 : 0.35)]);
  cv.poly([[16 - w, y0], [16 + w, y0], [16 + (w + 1.3), 33], [16 + 7.3 * q, 37], ...hem.slice().reverse(), [16 - 7.3 * q, 37], [16 - (w + 1.3), 33]], m, { cx: 0.86, cy: 0.18 });
  for (const [a, b, d] of P.back ? [[-3.2, -5.4, 0.4], [-1.4, -2.4, 0.42], [0, 0, 0.55], [1.4, 2.4, 0.42], [3.2, 5.4, 0.4]] : [[-3.4, -5.8, 0.4], [-2.2, -3.6, 0.46], [-0.9, -1.4, 0.42], [0.9, 1.4, 0.42], [2.2, 3.6, 0.46], [3.4, 5.8, 0.4]]) pleat(cv, id, bez([16 + a, y0 + 0.7], [16 + (a + b) * 0.48, 34], [16 + b * q, y1 - 0.1]), d);
  // まんなかの われめ
  if (!P.back) cv.crease([[16, 33.4], [16, y1 + 0.2]], 0.34, -0.8, { parts: [id] });
  if (tm) trim(cv, hem.map(([x, y]) => [x, y - 0.42]), id, tm, 0.28);
}
function pleat(cv, id, p, d) {
  cv.crease(p, 0.24, -d, { parts: [id] });
  cv.crease(p.map(([x, y]) => [x - 0.5, y]), 0.22, d * 0.62, { parts: [id] });
  cv.crease(p.slice(3).map(([x, y]) => [x + 0.42, y]), 0.2, -d * 0.4, { parts: [id] });
}
// ── 背広 ──
function suit(cv, P, C, G) {
  const { O, st } = C, T = O.torso, f = C.fem, long = O.skirt?.kind === 'coat' || !!st.coat;
  const id = base(cv, P, C, { hem: long ? 29.6 : 31.9, flare: 0.35 });
  const lp = C.lapel, bt = C.btn || silver();
  if (C.lame) for (const [u, v] of P.side ? [[-1.4, 24], [0.6, 26.6], [-1.0, 30]] : [[-3.6, 25.4], [3.8, 26.2], [-2.8, 30.4], [4.2, 30.0], [-4.4, 23.0], [2.6, 29.0]]) glint(cv, P.side ? P.X(u) : 16 + u, v, 1, '#fff2b0');
  if (C.pleatM) skirtG(G, 28.6, 34.2, () => pleatSkirt(cv, P, C));
  if (C.pencil && f && !long) skirtG(G, 28.6, 34.6, () => {
    cv.part({ ol: 'line' });
    const s = cv.cur;
    if (P.side) cv.poly([[P.X(-3.0), 30.8], [P.X(3.0), 30.8], [P.X(3.5), 34.6], [P.X(-3.6), 34.6]], C.pencil, { cx: 0.82, cy: 0.2 });
    else { cv.poly([[11, 30.8], [21, 30.8], [21.7, 34.6], [10.3, 34.6]], C.pencil, { cx: 0.84, cy: 0.2 }); cv.crease([[17.8, 32.4], [18.0, 34.7]], 0.18, -0.5, { parts: [s] }); }
    if (C.pencilTrim) trim(cv, [[P.side ? P.X(-4) : 9, 34.2], [P.side ? P.X(4) : 23, 34.2]], s, C.pencilTrim, 0.2);
  });
  if (P.side) {
    const X = P.X;
    // シャツの むね・ネクタイ・えり
    cv.part({ ol: 'soft', clip: id });
    cv.poly([[X(1.5), 20.6], [X(3.4), 21.2], [X(3.4), 25.8], [X(2.3), 26.6]], C.shirt, { cx: 0.4 });
    if (C.tie && !C.bow) { cv.part({ ol: 'line', clip: id }); cv.poly([[X(2.4), 21.6], [X(3.4), 21.6], [X(3.5), 26.6], [X(2.7), 26.4]], C.tie, { cx: 0.4 }); }
    cv.part({ ol: 'line' });
    const l = cv.cur;
    cv.poly([[X(0.6), 20.6], [X(1.9), 20.8], [X(2.5), 23.6], [X(2.9), 27.2], [X(1.7), 25.2], [X(0.8), 24.0], [X(1.2), 23.3], [X(0.2), 22.2]], lp, { cx: 0.5, cy: 0.3 });
    if (st.lapLine) trim(cv, [[X(0.3), 22.2], [X(1.1), 23.3], [X(0.8), 24.0], [X(1.7), 25.2], [X(2.8), 27.1]], l, st.lapLine, 0.13);
    cv.crease([[X(-0.6), 29.0], [X(0.8), 29.2]], 0.16, -0.5, { parts: [id] });
    button(cv, X(2.5), 28.2, bt, 0.36);
    if (C.strap) { cv.part({ ol: 'soft' }); cv.stroke([[X(1.4), 21.4], [X(2.9), 26.6]], 0.24, C.strap, { n: [0, -0.2] }); cv.part({ ol: 'line' }); cv.poly([[X(2.3), 26.6], [X(3.3), 26.6], [X(3.4), 29.0], [X(2.4), 29.0]], white6(), { n: [0, -0.1] }); }
    coatTail(cv, P, C, G, long);
    return;
  }
  if (P.back) {
    if (!long) cv.crease([[16, 29.0], [16, 32]], 0.22, -0.6, { parts: [id] });
    cv.part({ ol: 'soft', clip: id });
    cv.poly([[12.6, 20.4], [19.4, 20.4], [19.0, 21.6], [16, 22.0], [13.0, 21.6]], lp, { n: [0, -0.25] });
    if (st.mon && !O.cape && !O.haori) st.monDraw(cv, 16, 25.0, 2.5, id);
    coatTail(cv, P, C, G, long);
    return;
  }
  // シャツ → ベスト → ネクタイ → えり
  const vy = C.bow ? 27.6 : C.vest ? 27.4 : 27.2, vw = 2.15;
  cv.part({ ol: 'soft' });
  const sh = cv.cur;
  cv.poly([[16 - vw, 20.6], [16 + vw, 20.6], [16 + 1.6, 24.4], [16, vy], [16 - 1.6, 24.4]], C.shirt, { n: [-0.05, -0.05] });
  if (C.vest) {
    cv.part({ ol: 'line', clip: sh });
    const v = cv.cur;
    cv.poly([[16 - 2.6, 22.2], [16, 25.6], [16 + 2.6, 22.2], [16 + 2.6, 29], [16 - 2.6, 29]], C.vest, { cx: 0.5 });
    void v;
  }
  // シャツの えり
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[16 + s * 0.1, 21.6], [16 + s * 0.9, 20.5], [16 + s * 2.1, 20.5], [16 + s * 1.35, 22.7]], C.shirt, { n: [s * 0.2, -0.3] }); }
  if (C.bow) bow(cv, 16, 22.3, C.bow);
  else if (C.tie && C.loose) {
    // ゆるめた ネクタイ（えりもとが あいて、むすびめが 下がる）
    throat(cv, C, 22.9, 1.15);
    cv.part({ ol: 'line' }); cv.poly([[15.5, 24.0], [16.6, 23.8], [17.3, 26.6], [16.5, 27.8], [15.5, 26.8]], C.tie, { cx: 0.6, cy: 0.2 });
    cv.part({ ol: 'line' }); cv.poly([[15.2, 22.9], [16.7, 22.8], [16.6, 24.1], [15.5, 24.2]], C.tie, { n: 'sphere', cx: 0.7, bias: 0.06 });
  } else if (C.tie) {
    cv.part({ ol: 'line' });
    const t = cv.cur;
    cv.poly([[15.55, 22.5], [16.45, 22.5], [16.95, 25.6], [16, 27.0], [15.05, 25.6]], C.tie, { cx: 0.6, cy: 0.2 });
    for (const y of [23.6, 24.8]) cv.crease([[15.1, y + 0.6], [16.9, y]], 0.14, 0.4, { parts: [t] });
    cv.part({ ol: 'line' });
    cv.poly([[15.3, 21.55], [16.7, 21.55], [16.4, 22.75], [15.6, 22.75]], C.tie, { n: 'sphere', cx: 0.7, bias: 0.06 });
    if (C.tiePin) { cv.part({ ol: 'none' }); cv.stroke([[15.0, 24.3], [16.8, 24.2]], 0.18, C.tiePin, { n: [-0.3, -0.5] }); }
  }
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const l = cv.cur, Q = (l2) => l2.map(([u, v]) => [16 + s * u, v]);
    cv.poly(Q([[1.7, 20.4], [3.0, 20.6], [3.95, 22.7], [2.95, 23.0], [3.55, 23.9], [0.35, 28.0], [0.0, 27.4], [1.45, 24.4], [1.9, 22.0]]), lp, { cx: 0.55, cy: 0.3 });
    cv.crease(Q([[2.9, 22.9], [2.1, 22.6]]), 0.13, -0.55, { parts: [l] });
    if (st.lapLine) trim(cv, Q([[3.9, 22.6], [3.0, 22.9], [3.5, 23.9], [0.5, 27.8]]), l, st.lapLine, 0.14);
  }
  // まえの あわせ・ボタン・ポケット
  cv.crease([[16.15, 28.0], [16.5, 32]], 0.18, -0.6, { parts: [id] });
  if (!long) for (const s of [-1, 1]) { cv.part({ ol: 'soft', clip: id }); cv.poly([[16 + s * 2.4, 29.2], [16 + s * 4.7, 29.0], [16 + s * 4.8, 29.8], [16 + s * 2.4, 30.0]], C.m, { n: [0, -0.35] }); }
  button(cv, 15.95, 28.4, bt, 0.42);
  if (!long) button(cv, 16.1, 30.0, bt, 0.36);
  // むねの ハンカチ・バッジ
  if (C.pocket) { cv.part({ ol: 'soft' }); cv.poly([[18.7, 24.1], [19.3, 23.4], [19.8, 24.0], [20.3, 23.5], [20.4, 24.6], [18.8, 24.7]], C.pocket, { n: 'bevel', bw: 0.25 }); }
  if (T.pin || st.chest) mark(cv, 12.7, 22.7, st.chest ? 1.0 : 0.62, st.chest || 'star', gold());
  if (T.medal) medal(cv, 16, 26.2, up(T.medal));
  if (C.strap) lanyard(cv, C.strap);
  if (C.rumple) for (const l of [[[12.0, 29.2], [13.6, 30.0], [14.8, 29.6]], [[20.4, 25.6], [19.0, 26.6], [18.0, 26.4]], [[19.8, 30.4], [18.4, 30.0], [17.4, 30.8]], [[11.8, 25.2], [13.2, 26.0], [13.9, 25.6]]]) fold(cv, bez(...l), id, 0.42);
  coatTail(cv, P, C, G, long);
}
// 首から さげる 名札
export function lanyard(cv, m, y = 27.0) {
  for (const s of [-1, 1]) { cv.part({ ol: 'soft' }); cv.stroke([[16 + s * 1.9, 21.6], [16 + s * 0.2, y - 0.3]], 0.24, m, { n: [s * 0.2, -0.2] }); }
  cv.part({ ol: 'line' });
  const c = cv.cur;
  cv.poly([[14.85, y - 0.2], [17.15, y - 0.2], [17.15, y + 2.6], [14.85, y + 2.6]], white6(), { n: 'bevel', bw: 0.25, bs: 0.4 });
  cv.part({ ol: 'none', clip: c, cast: false }); cv.poly([[14.7, y - 0.3], [17.3, y - 0.3], [17.3, y + 0.55], [14.7, y + 0.55]], m, { n: [0, -0.2] });
  cv.part({ ol: 'none', clip: c, cast: false }); cv.poly([[15.15, y + 0.95], [15.95, y + 0.95], [15.95, y + 2.0], [15.15, y + 2.0]], cloth6('#8a9cc8'), { n: [0, 0] });
  cv.part({ ol: 'none', clip: c, cast: false }); for (const v of [1.15, 1.75]) cv.stroke([[16.25, y + v], [16.85, y + v]], 0.12, cloth6('#7a7a94'), { n: [0, 0] });
}
// ひだスカート（学生服）
export function pleatSkirt(cv, P, C, o = {}) {
  const m = C.pleatM, y0 = 29.0, y1 = o.y1 || 34.0, X = P.X, tx = C.pleatTex ? C.pleatTex(cv.k) : null;
  cv.part({ ol: 'line' });
  const id = cv.cur, us = [-6.9, -5.2, -3.4, -1.2, 1.2, 3.4, 5.2, 6.9], at = P.side ? (u) => X(u * 0.66) : (u) => 16 + u * (C.fem ? 0.94 : 1);
  const hem = us.map((u, i) => [at(u), y1 - (i % 2 ? 0 : 0.28)]);
  cv.poly([[at(-4.5), y0], [at(4.5), y0], [at(5.8), 31.2], ...hem.slice().reverse(), [at(-5.8), 31.2]], m, { cx: 0.84, cy: 0.2, tex: tx });
  for (const u of us.slice(1, -1)) { const p = [[at(u * 0.7), y0 + 0.8], [at(u), y1]]; cv.crease(p, 0.2, -0.42, { parts: [id] }); cv.crease(p.map(([x, y]) => [x - 0.42, y]), 0.18, 0.24, { parts: [id] }); }
  if (C.pleatTrim) trim(cv, hem.map(([x, y]) => [x, y - 0.5]), id, C.pleatTrim, 0.2);
}
function bow(cv, x, y, m) {
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const b = cv.cur; cv.poly([[x, y - 0.1], [x + s * 1.7, y - 0.95], [x + s * 1.9, y + 0.1], [x + s * 1.6, y + 1.05], [x, y + 0.25]], m, { cx: 0.6, cy: 0.5 }); cv.crease([[x + s * 0.5, y], [x + s * 1.4, y - 0.2]], 0.13, -0.4, { parts: [b] }); }
  cv.part({ ol: 'line' });
  ball(cv, x, y + 0.05, 0.6, m);
}
function medal(cv, x, y, rib) {
  cv.part({ ol: 'line' });
  for (const s of [-1, 1]) cv.stroke([[x + s * 1.7, 21.2], [x + s * 0.2, y - 1.1]], 0.38, rib, { n: [s * 0.2, -0.2] });
  cv.part({ ol: 'line' });
  ball(cv, x, y, 1.5, gold(), { bulge: 0.7 });
  mark(cv, x, y, 0.95, 'star', gold(), { ol: 'soft' });
  glint(cv, x - 0.6, y - 0.7, 1);
}
// コートの すそ（まえが ひらいて うら地が 見える。ひるがえる）
export function coatTail(cv, P, C, G, on, o = {}) {
  if (!on) return;
  const y0 = o.y0 || 28.6, y1 = o.y1 || C.coatLen || 37.4, m = o.m || C.coatM || C.m, inn = C.lining || dark6('#3a1020'), tm = C.coatTrim;
  skirtG(G, y0, y1, () => {
    if (P.side) {
      const X = P.X;
      cv.part({ ol: 'line' });
      cv.poly([[X(1.0), y0], [X(2.7), y0], [X(4.6), y1 - 0.6], [X(2.2), y1 - 0.2]], inn, { cx: 0.5 });
      cv.part({ ol: 'line' });
      const id = cv.cur, hem = [[-6.2, y1 - 0.7], [-4.6, y1 + 0.1], [-2.6, y1 - 0.2], [-0.8, y1 + 0.2], [1.6, y1 - 0.1]].map(([u, v]) => [X(u), v]);
      cv.poly([[X(-2.9), y0], [X(1.9), y0], [X(2.1), 32.5], ...hem.slice().reverse(), [X(-4.2), 33]], m, { cx: 0.84, cy: 0.2 });
      for (const [a, b] of [[-1.6, -3.4], [0.2, -0.6]]) pleat(cv, id, bez([X(a), y0 + 1], [X((a + b) / 2), 33], [X(b), y1 - 0.1]), 0.4);
      if (tm) { trim(cv, hem.map(([x, y]) => [x, y - 0.4]), id, tm, 0.22); trim(cv, [[X(1.8), y0], [X(2.0), 32.5], [X(1.55), y1]], id, tm, 0.2); }
      return;
    }
    const q = C.fem ? 0.93 : 1;
    if (P.back) {
      cv.part({ ol: 'line' });
      const id = cv.cur, hem = [-7.6, -5.8, -3.6, -1.4, 0, 1.4, 3.6, 5.8, 7.6].map((u, i) => [16 + u * q, y1 + (i % 2 ? 0.25 : -0.15) - (Math.abs(u) > 7 ? 0.6 : 0)]);
      cv.poly([[16 - 4.7 * q, y0], [16 + 4.7 * q, y0], [16 + 6.3 * q, 33], ...hem.slice().reverse(), [16 - 6.3 * q, 33]], m, { cx: 0.85, cy: 0.2 });
      for (const [a, b] of [[-2.6, -4.6], [2.6, 4.6]]) pleat(cv, id, bez([16 + a, y0 + 1], [16 + (a + b) / 2, 33], [16 + b * q, y1]), 0.44);
      cv.crease([[16, 31], [16, y1 + 0.3]], 0.26, -0.7, { parts: [id] });
      if (tm) trim(cv, hem.map(([x, y]) => [x, y - 0.4]), id, tm, 0.24);
      return;
    }
    for (const s of [-1, 1]) {
      const X = (u) => 16 + s * u * q;
      cv.part({ ol: 'line' });
      cv.poly([[X(0.4), y0], [X(2.6), y0], [X(4.4), y1 - 0.2], [X(2.4), y1 - 0.1], [X(1.2), 33]], inn, { cx: 0.5, bias: -0.05 });
      cv.part({ ol: 'line' });
      const id = cv.cur, hem = [[3.3, y1 + 0.3], [5.0, y1 - 0.1], [6.6, y1 + 0.2], [8.0, y1 - 0.7]].map(([u, v]) => [X(u), v]);
      cv.poly([[X(0.25), y0], [X(4.75), y0], [X(6.3), 32.6], ...hem.slice().reverse(), [X(1.9), 32.8]], m, { cx: 0.8, cy: 0.2 });
      pleat(cv, id, bez([X(2.8), y0 + 0.9], [X(3.8), 33], [X(5.0), y1]), 0.42);
      if (tm) { trim(cv, hem.map(([x, y]) => [x, y - 0.4]), id, tm, 0.22); }
      trim(cv, [[X(0.35), y0], [X(1.95), 32.8], [X(3.35), y1 + 0.2]], id, tm || C.lapel || m, 0.22);
    }
  });
}
// ── ロングコート（くろの コート） ──
function coat(cv, P, C, G) {
  const { st } = C, id = base(cv, P, C, { hem: 29.6, flare: 0 });
  if (!P.side && !P.back) {
    cv.part({ ol: 'soft' });
    cv.poly([[14.2, 20.6], [17.8, 20.6], [17.0, 24.6], [16, 27.6], [15.0, 24.6]], C.shirt, { cx: 0.4 });
    throat(cv, C, 22.0, 1.1);
    for (const s of [-1, 1]) {
      const Q = (l) => l.map(([u, v]) => [16 + s * u, v]);
      cv.part({ ol: 'line' });
      const l = cv.cur;
      cv.poly(Q([[1.5, 20.4], [3.6, 20.4], [4.7, 22.6], [3.5, 23.4], [4.0, 24.4], [0.5, 28.4], [0.0, 27.8], [1.2, 24.4]]), C.lapel, { cx: 0.55, cy: 0.3 });
      trim(cv, Q([[4.6, 22.5], [3.5, 23.3], [3.95, 24.4], [0.6, 28.2]]), l, st.lapLine || C.lining, 0.16);
      for (const y of [25.6, 27.2]) button(cv, 16 + s * 3.0, y + 0.3, C.btn, 0.38);
    }
  } else if (P.side) {
    const X = P.X;
    cv.part({ ol: 'line' });
    const l = cv.cur;
    cv.poly([[X(0.4), 20.4], [X(2.2), 20.8], [X(3.1), 24.0], [X(2.8), 28.0], [X(1.4), 25.4], [X(0.6), 24.0], [X(1.0), 23.2], [X(-0.2), 22.2]], C.lapel, { cx: 0.5 });
    trim(cv, [[X(-0.1), 22.2], [X(1.0), 23.2], [X(0.6), 24.0], [X(1.4), 25.4], [X(2.7), 27.8]], l, st.lapLine || C.lining, 0.16);
  } else if (st.mon && !C.O.cape) st.monDraw(cv, 16, 24.8, 2.6, id);
  coatTail(cv, P, C, G, true);
  belt(cv, P, C, { m: C.beltM, buckle: C.beltB });
  if (C.chain && !P.back) { const X = P.X; cv.part({ ol: 'none' }); cv.stroke(P.side ? bez([X(2.4), 29], [X(1.4), 31.4], [X(-0.4), 29.2]) : bez([17.0, 29.2], [18.8, 32.2], [20.4, 29.2]), 0.22, silver(), { n: [-0.1, -0.4] }); }
}
// ── 作業服（施設管理・空調・消防） ──
function work(cv, P, C, G) {
  const { O, st } = C, T = O.torso, id = base(cv, P, C, { hem: 31.2, flare: 0.25 });
  const yk = C.yoke, X = P.X, gl = (s) => (Array.isArray(C.line) ? C.line[s > 0 ? 1 : 0] : C.line);
  const band = C.reflect;
  if (P.side) {
    cv.part({ ol: 'soft', clip: id });
    cv.poly([[X(-3.6), 20.6], [X(2.4), 20.6], [X(3.4), 22.8], [X(3.2), 24.0], [X(-0.4), 23.6], [X(-3.6), 24.4]], yk, { cx: 0.8, cy: 0.3 });
    if (C.line) trim(cv, [[X(-3.6), 24.35], [X(-0.4), 23.55], [X(3.3), 23.95]], id, gl(P.facing), 0.17);
    if (band) { for (const y of [25.6]) { cv.part({ ol: 'soft', clip: id }); cv.poly([[X(-3.6), y], [X(3.4), y], [X(3.4), y + 1.3], [X(-3.6), y + 1.3]], band[0], { cx: 0.8, cy: 0.3 }); trim(cv, [[X(-3.6), y + 0.65], [X(3.4), y + 0.65]], cv.cur, band[1], 0.2); } }
  } else {
    // かたの きりかえ（こい 色）と V の 反射材
    cv.part({ ol: 'soft', clip: id });
    const y = cv.cur;
    cv.poly(P.back ? [[8, 20], [24, 20], [24, 23.6], [16, 24.6], [8, 23.6]] : [[8, 20], [24, 20], [24, 23.4], [19.4, 23.6], [16.6, 26.2], [15.4, 26.2], [12.6, 23.6], [8, 23.4]], yk, { cx: 0.8, cy: 0.3 });
    if (C.line) for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id }); cv.stroke(P.back ? [[16, 24.5], [16 + s * 8, 23.5]] : [[16 + s * 0.6, 26.2], [16 + s * 3.4, 23.6], [16 + s * 8, 23.4]], 0.19, gl(s), { n: [0, -0.2] }); }
    if (band) {
      cv.part({ ol: 'soft', clip: id });
      cv.poly([[8, 25.9], [24, 25.9], [24, 27.3], [8, 27.3]], band[0], { cx: 0.8, cy: 0.3 });
      trim(cv, [[8, 26.6], [24, 26.6]], cv.cur, band[1], 0.22);
    }
    if (!P.back) {
      if (C.tie) {
        cv.part({ ol: 'soft' }); cv.poly([[14.2, 20.6], [17.8, 20.6], [16, 24.6]], white6(), { n: [0, -0.1] });
        cv.part({ ol: 'line' }); cv.poly([[15.5, 22.0], [16.5, 22.0], [16.9, 25.4], [16, 26.8], [15.1, 25.4]], C.tie, { cx: 0.6, cy: 0.2 });
        cv.part({ ol: 'line' }); cv.poly([[15.3, 21.2], [16.7, 21.2], [16.4, 22.3], [15.6, 22.3]], C.tie, { n: 'sphere', cx: 0.7 });
      }
      // チャック・えり・ポケット・名札
      if (!C.apron && !C.tie) { cv.part({ ol: 'soft', clip: id }); cv.stroke([[16, 21.6], [16, 31.4]], 0.3, T.zip ? silver() : C.m, { n: [-0.1, -0.2] }); cv.crease([[16.4, 22], [16.4, 31]], 0.12, -0.5, { parts: [id] }); }
      for (const s of [-1, 1]) { if (C.pocketLine && !C.apron) { cv.part({ ol: 'soft', clip: id }); cv.poly([[16 + s * 1.6, 29.0], [16 + s * 4.2, 28.8], [16 + s * 4.3, 29.5], [16 + s * 1.6, 29.7]], yk, { n: [0, -0.3] }); } }
      if (T.fire) mark(cv, 12.7, 23.4, 1.1, 'flame', gold());
      if (T.tag && !C.apron) { cv.part({ ol: 'line' }); cv.poly([[17.4, 23.0], [20.0, 23.0], [20.0, 24.6], [17.4, 24.6]], white6(), { n: 'bevel', bw: 0.2, bs: 0.4 }); cv.part({ ol: 'none' }); cv.stroke([[17.8, 23.9], [19.6, 23.9]], 0.14, cloth6('#3aa060'), { n: [0, 0] }); }
      if (T.mark && !C.apron) chip(cv, C.fem ? 13.0 : 12.7, 23.3, 1.0, C, st);
    } else if (st.mon && !O.cape) st.monDraw(cv, 16, 25.0, 2.6, id);
    void y;
  }
  // えり（たった えり。うちがわは 明るい）
  if (C.apron) tabard(cv, P, C, G);
  belt(cv, P, C, { m: C.beltM, buckle: C.beltB || silver(), y: 28.0 });
  if (st.tools && !st.coat) tools(cv, P, C);
}
// むねの しるし（チップ・風の はね）
function chip(cv, x, y, r, C, st) {
  if (st.chest) { cv.part({ ol: 'line' }); ball(cv, x, y, r * 1.15, dark6('#1a2140'), { bulge: 0.4 }); mark(cv, x, y, r * 0.95, st.chest, st.chestM || C.glowM || silver(), { ol: 'none', cast: false }); return; }
  cv.part({ ol: 'line' });
  cv.poly([[x - r * sx, y - r], [x + r * sx, y - r], [x + r * sx, y + r], [x - r * sx, y + r]], dark6('#1c2a4a'), { n: 'bevel', bw: 0.3 });
  cv.part({ ol: 'none', cast: false });
  ball(cv, x, y, r * 0.45, C.glowM || glow6('#28ccff'));
}
// 薬の エプロン（施設管理者AI。むねに ひかる しるし）
function tabard(cv, P, C, G) {
  const m = C.apron, gm = C.glowM || C.apronD;
  skirtG(G, 28, 36.6, () => {
    cv.part({ ol: 'line' });
    const id = cv.cur, X = P.X;
    if (P.side) { cv.poly([[X(1.3), 21.8], [X(2.7), 22.4], [X(2.9), 28], [X(3.9), 35.6], [X(0.4), 35.9], [X(0.6), 28]], m, { cx: 0.6, cy: 0.2 }); trim(cv, [[X(0.6), 35.5], [X(4), 35.2]], id, gm, 0.2); trim(cv, [[X(1.35), 22], [X(0.75), 28], [X(0.55), 35.8]], id, gm, 0.16); return; }
    if (P.back) { for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([[16 + s * 3.2, 20.8], [16 + s * 0.4, 27.8]], 0.42, m, { n: [s * 0.2, -0.2] }); } return; }
    const pts = [[13.1, 22.4], [18.9, 22.4], [19.3, 26.0], [20.2, 28.2], [21.6, 35.0], [19.0, 35.9], [16, 36.4], [13.0, 35.9], [10.4, 35.0], [11.8, 28.2], [12.7, 26.0]];
    cv.poly(pts, m, { cx: 0.8, cy: 0.2 });
    pleat(cv, id, bez([13.8, 29.6], [13.4, 32.6], [12.8, 35.8]), 0.34);
    pleat(cv, id, bez([18.4, 29.6], [18.8, 32.6], [19.4, 35.8]), 0.34);
    trim(cv, [[10.5, 34.6], [13.0, 35.5], [16, 36.0], [19.0, 35.5], [21.5, 34.6]], id, gm, 0.2);
    trim(cv, [[13.2, 22.7], [18.8, 22.7]], id, gm, 0.18);
    for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([[16 + s * 2.7, 22.6], [16 + s * 3.4, 20.8]], 0.42, m, { n: [s * 0.1, -0.2] }); }
    cv.part({ ol: 'none', cast: false });
    cv.poly([[15.62, 23.6], [16.38, 23.6], [16.38, 24.7], [17.3, 24.7], [17.3, 25.6], [16.38, 25.6], [16.38, 26.7], [15.62, 26.7], [15.62, 25.6], [14.7, 25.6], [14.7, 24.7], [15.62, 24.7]], C.glowM ? glow6('#d8fbff') : white6(), { n: [0, 0] });
  });
}
// 道具ベルト（工具・メーター）
export function tools(cv, P, C) {
  const y = 28.6, tan = tone('leather'), st = tone('steel');
  const pouch = (x, s) => {
    cv.part({ ol: 'line' }); cv.stroke([[x - 0.45, y + 1], [x - 0.55, y - 1.0]], 0.26, st, { lw: 0.8 });
    cv.part({ ol: 'line' }); cv.poly([[x - 1.1, y - 1.9], [x - 0.75, y - 1.2], [x - 0.35, y - 1.2], [x, y - 1.9], [x - 0.05, y - 0.8], [x - 0.55, y - 0.45], [x - 1.05, y - 0.8]], st, { n: 'bevel', bw: 0.25 });
    cv.part({ ol: 'line' }); cv.stroke([[x + 0.65, y + 1], [x + 0.7, y - 0.8]], 0.34, C.toolM || cloth6('#e8802a'), { lw: 0.8 });
    cv.part({ ol: 'line' });
    const p = cv.cur;
    cv.poly([[x - 1.35, y + 0.4], [x + 1.35, y + 0.4], [x + 1.3, y + 2.9], [x + 0.8, y + 3.4], [x - 0.9, y + 3.4], [x - 1.3, y + 2.9]], tan, { n: 'sphere', cx: 0.7, cy: 0.6 });
    trim(cv, [[x - 1.4, y + 0.75], [x + 1.4, y + 0.75]], p, tone('tan'), 0.24);
    stitch(cv, [[x - 1.0, y + 1.5], [x - 0.9, y + 3.0], [x + 0.9, y + 3.0], [x + 1.0, y + 1.5]], p, '#e4bc84', 0.6);
    void s;
  };
  const X = P.X;
  if (P.side) { pouch(X(-0.7), 1); return; }
  const s = P.back ? -1 : 1;
  pouch(16 + s * 4.1, s);
  // メーター（みどりの 数字が ひかる）
  const mx = 16 - s * 4.0;
  cv.part({ ol: 'line' });
  cv.poly([[mx - 0.95, y + 0.5], [mx + 0.95, y + 0.5], [mx + 0.95, y + 2.9], [mx - 0.95, y + 2.9]], C.toolM || cloth6('#e8802a'), { n: 'bevel', bw: 0.35 });
  cv.part({ ol: 'none', cast: false });
  cv.poly([[mx - 0.6, y + 0.85], [mx + 0.6, y + 0.85], [mx + 0.6, y + 1.7], [mx - 0.6, y + 1.7]], glow6('#9affc8'), { n: [0, 0] });
}
// ── つめえり（学生服ふう） ──
function gakuran(cv, P, C, G) {
  const { O, st } = C, id = base(cv, P, C, { hem: O.haori ? 30.6 : 32.0, flare: 0.3 }), tm = C.trimM;
  if (!P.side && !P.back) {
    cv.crease([[16, 21.6], [16, 32]], 0.16, -0.6, { parts: [id] });
    if (tm) trim(cv, [[15.5, 21.6], [15.5, 32]], id, tm, 0.15);
    for (const y of [23.0, 25.0, 27.0, 29.4]) button(cv, 16.05, y, C.btn, 0.46);
    if (!O.haori) for (const s of [-1, 1]) { cv.part({ ol: 'soft', clip: id }); cv.poly([[16 + s * 2.2, 29.0], [16 + s * 4.6, 28.8], [16 + s * 4.7, 29.5], [16 + s * 2.2, 29.7]], C.m, { n: [0, -0.35] }); }
    if (st.chest) mark(cv, 12.7, 23.6, 1.0, st.chest, st.chestM || C.btn);
  } else if (P.side) { if (tm) trim(cv, [[P.X(-3.5), 31.6], [P.X(3.5), 31.6]], id, tm, 0.16); } else if (st.mon && !O.cape && !O.haori) st.monDraw(cv, 16, 25.0, 2.5, id);
  if (tm && !P.side) trim(cv, [[10, 31.6], [22, 31.6]], id, tm, 0.18);
  if (O.belt || O.haori) belt(cv, P, C, { m: C.beltM || white6(), buckle: C.btn, y: 28.1 });
  void G;
}
// ── 火影の 上下（かたの 黒い きりかえ・チャック） ──
function jump(cv, P, C) {
  const { st } = C, id = base(cv, P, C, { hem: 31.2, flare: 0.25 }), bk = C.black, X = P.X;
  cv.part({ ol: 'line', clip: id });
  const y = cv.cur;
  if (P.side) { cv.poly([[X(-3.6), 20.4], [X(2.6), 20.4], [X(3.4), 23.0], [X(0.8), 24.8], [X(-3.6), 23.8]], bk, { cx: 0.8, cy: 0.3 }); trim(cv, [[X(3.4), 23.0], [X(0.8), 24.75], [X(-3.6), 23.75]], id, C.pipe || gold(), 0.15); } else {
    cv.poly(P.back ? [[8, 20], [24, 20], [24, 23.6], [16, 25.2], [8, 23.6]] : [[8, 20], [24, 20], [24, 23.4], [19.2, 24.8], [16, 23.8], [12.8, 24.8], [8, 23.4]], bk, { cx: 0.84, cy: 0.3 });
    trim(cv, P.back ? [[8, 23.6], [16, 25.2], [24, 23.6]] : [[8, 23.4], [12.8, 24.8], [16, 23.8], [19.2, 24.8], [24, 23.4]], id, C.pipe || gold(), 0.16);
    if (!P.back) {
      cv.part({ ol: 'soft', clip: id }); cv.stroke([[16, 21.4], [16, 31.4]], 0.3, silver(), { n: [-0.1, -0.2] });
      cv.part({ ol: 'soft' }); cv.poly([[15.7, 22.6], [16.3, 22.6], [16.35, 23.9], [15.65, 23.9]], gold(), { n: 'bevel', bw: 0.2 });
      if (st.chest) mark(cv, 12.6, 26.4, 0.95, st.chest, st.chestM || gold());
    }
  }
  // えり
  void y;
  belt(cv, P, C, { m: C.beltM || dark6('#1c1a28'), buckle: gold(), y: 28.3 });
}
// ── 野球の ユニフォーム（金の ふちどり・番号） ──
function baseball(cv, P, C) {
  const { O, st } = C, id = base(cv, P, C, { hem: 29.0, flare: 0 }), tm = C.trimM, X = P.X;
  if (P.side) { cv.part({ ol: 'none', clip: id }); cv.stroke([[X(-1.4), 21], [X(-1.2), 29]], 0.2, tm, { n: [0, -0.2] }); cv.part({ ol: 'soft', clip: id }); cv.stroke(bez([X(1.6), 20.8], [X(2.6), 22.4], [X(2.8), 29]), 0.3, tm, { n: [0, -0.2] }); } else if (!P.back) {
    // えりから すそへ（ふちどり2本）・ボタン・むねの しるし
    throat(cv, C, 23.0, 1.5);
    for (const s of [-1, 1]) { cv.part({ ol: 'soft', clip: id }); cv.stroke([[16 + s * 1.9, 20.6], [16 + s * 0.45, 23.2], [16 + s * 0.45, 29.4]], 0.27, tm, { n: [0, -0.2] }); if (C.trim2) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * 2.6, 20.6], [16 + s * 1.05, 23.4], [16 + s * 1.05, 29.4]], 0.13, C.trim2, { n: [0, -0.2] }); } }
    for (const y of [24.0, 25.6, 27.2]) button(cv, 16, y, C.btn || silver(), 0.34);
    if (st.chest) mark(cv, 12.6, 24.4, 1.3, st.chest, st.chestM || C.trimM);
    if (st.chest2) mark(cv, 19.4, 24.6, 1.1, st.chest2, gold());
  } else {
    // せばんごう
    if (!O.cape && !st.gown && st.monDraw) st.monDraw(cv, 16, 24.8, 2.7, id);
  }
  belt(cv, P, C, { m: C.beltM, buckle: gold(), y: 28.2, h: 1.2 });
}
// ── おかん（カーディガン・白い エプロン・ハートの ポケット） ──
const dotTex = (k) => { const s = Math.round(k * 1.5); return (ix, iy) => { const r = Math.floor(iy / s), u = ((ix + (r & 1 ? s >> 1 : 0)) % s) - s / 2, v = (iy % s) - s / 2; return u * u + v * v < s * s * 0.055 ? 1.1 : 0; }; };
function okan(cv, P, C, G) {
  const { O, st } = C, f = C.fem;
  if (O.skirt) skirtG(G, 28.6, 36.4, () => {
    cv.part({ ol: 'line' });
    const id = cv.cur, m = up(O.skirt.m), X = P.X, edge2 = C.plain ? m : gold();
    if (P.side) cv.poly([[X(-2.8), 28.4], [X(2.7), 28.4], [X(4.2), 36.0], [X(-4.8), 36.4]], m, { cx: 0.84, cy: 0.2 });
    else cv.poly([[11.8, 28.4], [20.2, 28.4], [22.6, 36.0], [16, 36.6], [9.4, 36.0]], m, { cx: 0.85, cy: 0.2 });
    for (const u of [-3, 0, 3]) pleat(cv, id, P.side ? [[X(u * 0.6), 29.4], [X(u * 0.85), 33], [X(u), 36.2]] : [[16 + u * 0.8, 29.4], [16 + u * 1.1, 33], [16 + u * 1.4, 36.4]], 0.34);
    trim(cv, P.side ? [[X(-5), 36.0], [X(4.4), 35.6]] : [[9, 35.6], [16, 36.2], [23, 35.6]], id, edge2, 0.2);
  });
  const id = base(cv, P, C, { hem: 31.6, flare: 0.4 }), ap = up(O.apron.m), X = P.X;
  const edge = C.trimM || gold(), dots = C.dots ? dotTex(cv.k) : null;
  if (P.side) trim(cv, bez([X(1.4), 20.8], [X(2.4), 23], [X(2.7), 28]), id, edge, 0.24);
  if (P.back) {
    trim(cv, [[10, 31.3], [22, 31.3]], id, edge, 0.2);
    // エプロンの ひも（せなかで ちょうむすび）
    for (const s of [-1, 1]) { cv.part({ ol: 'soft', clip: id }); cv.stroke([[16 + s * 3.4, 20.8], [16 + s * 0.6, 27.6]], 0.42, ap, { n: [s * 0.2, -0.2] }); }
    if (st.mon && !O.cape) st.monDraw(cv, 16, 24.2, 2.2, id);
    obi(cv, P, C, G, { m: ap, y: 27.6, h: 1.4, trim: edge });
    bow(cv, 16, 28.0, ap);
    return;
  }
  // ブラウス（リボン）→ エプロン
  if (!P.side) { cv.part({ ol: 'soft' }); cv.poly([[14, 20.6], [18, 20.6], [16.9, 23.4], [15.1, 23.4]], white6(), { n: [0, -0.1] }); throat(cv, C, 22.0, 1.1); }
  skirtG(G, 28, 35.8, () => {
    cv.part({ ol: 'line' });
    const a = cv.cur;
    if (P.side) {
      cv.poly([[X(1.2), 22.4], [X(2.7), 22.8], [X(2.7), 28], [X(4.2), 34.8], [X(2.4), 35.6], [X(0.4), 35.0], [X(-0.6), 34.8], [X(0.2), 28]], ap, { cx: 0.7, cy: 0.2, tex: dots });
      pleat(cv, a, [[X(1.4), 29.4], [X(1.6), 32], [X(1.9), 35.2]], 0.32);
      trim(cv, [[X(-0.7), 34.4], [X(0.4), 34.6], [X(2.4), 35.2], [X(4.3), 34.4]], a, edge, 0.24);
    } else {
      const hem = [[22.0, 34.4], [20.6, 35.5], [18.9, 35.1], [17.4, 35.9], [16, 35.4], [14.6, 35.9], [13.1, 35.1], [11.4, 35.5], [10.0, 34.4]];
      cv.poly([[13.3, 22.8], [18.7, 22.8], [19.0, 26.4], [20.3, 28.0], ...hem, [11.7, 28.0], [13.0, 26.4]], ap, { cx: 0.82, cy: 0.2, tex: dots });
      for (const [u, v] of [[-2.7, -3.9], [2.7, 3.9]]) pleat(cv, a, bez([16 + u, 29.2], [16 + (u + v) / 2, 32], [16 + v, 35.0]), 0.34);
      trim(cv, hem.map(([x, y]) => [x, y - 0.42]), a, edge, 0.24);
      trim(cv, [[13.2, 23.1], [18.8, 23.1]], a, edge, 0.2);
      for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([[16 + s * 2.5, 22.9], [16 + s * 3.3, 20.8]], 0.46, ap, { n: [s * 0.15, -0.2] }); }
      // ポケットと ハートの しるし
      cv.part({ ol: 'line', clip: a });
      const p = cv.cur;
      cv.poly([[13.6, 30.4], [18.4, 30.4], [18.2, 33.2], [16, 33.8], [13.8, 33.2]], ap, { n: 'bevel', bw: 0.35, bs: 0.5 });
      trim(cv, [[13.4, 30.75], [18.6, 30.75]], p, edge, 0.2);
      mark(cv, 16, 32.2, 0.85, 'heart', gem6('#f03a5a'), { ol: 'soft' });
      if (!C.plain) { mark(cv, 16, 25.4, 1.35, st.chest || 'heart', st.chestM || gem6('#f03a5a')); glint(cv, 15.5, 24.8, 0); }
    }
  });
  if (!P.side) { cv.part({ ol: 'line' }); const b = cv.cur; cv.poly([[16 - (f ? 4.1 : 4.7), 27.7], [16 + (f ? 4.1 : 4.7), 27.7], [16 + (f ? 4.3 : 4.9), 28.9], [16 - (f ? 4.3 : 4.9), 28.9]], ap, { cx: 0.8, cy: 0.5 }); trim(cv, [[10, 28.0], [22, 28.0]], b, edge, 0.14); }
}
// ── シェフ（ダブルの 上着・スカーフ・長い 前かけ） ──
function chef(cv, P, C, G) {
  const { O, st } = C, id = base(cv, P, C, { hem: 31.0, flare: 0.2 }), X = P.X, g = C.btn, ap = up(O.apron.m);
  if (!P.side && !P.back) {
    cv.part({ ol: 'line', clip: id });
    const d = cv.cur;
    cv.poly([[12.4, 20.4], [19.4, 20.4], [19.6, 23.4], [18.2, 29], [13.2, 29], [12.4, 23.4]], C.m, { cx: 0.6, cy: 0.2, bias: 0.04 });
    trim(cv, [[19.3, 20.6], [19.5, 23.4], [18.1, 29]], d, g, 0.17);
    if (C.scarf && !C.plain) { cv.part({ ol: 'line' }); const e = cv.cur; cv.poly([[17.4, 21.0], [20.0, 20.8], [20.3, 23.6], [18.6, 25.0]], C.scarf, { n: [-0.1, -0.1] }); trim(cv, [[17.5, 21.1], [18.65, 24.9], [20.3, 23.6]], e, g, 0.16); }
    for (const y of [23.4, 25.2, 27.0]) for (const s of [-1, 1]) button(cv, 16 + s * 1.9 - 0.1, y, g, 0.42);
  } else if (P.side) { cv.part({ ol: 'none', clip: id }); cv.stroke(bez([X(1.6), 21], [X(2.0), 24], [X(1.7), 29]), 0.17, g, { n: [0, -0.3] }); button(cv, X(2.4), 24, g, 0.36); button(cv, X(2.3), 26, g, 0.36); }
  if (st.mon && P.back) st.monDraw(cv, 16, 24.6, 2.4, id);
  const y1 = C.apronLen || 37.8;
  if (C.pleatM) skirtG(G, 28.6, 34, () => pleatSkirt(cv, P, C, { y1: 34.6 }));
  skirtG(G, 28, y1, () => {
    cv.part({ ol: 'line' });
    const a = cv.cur;
    if (P.side) { cv.poly([[X(-1.8), 28], [X(2.7), 28], [X(4.2), y1 - 0.4], [X(-2.6), y1]], ap, { cx: 0.8, cy: 0.18 }); pleat(cv, a, [[X(0.8), 29.5], [X(1.0), 33], [X(1.2), y1]], 0.34); trim(cv, [[X(-2.8), y1 - 0.4], [X(4.4), y1 - 0.8]], a, g, 0.24); } else if (P.back) {
      for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const q = cv.cur; cv.poly([[16 + s * 2.4, 28.2], [16 + s * 4.8, 28.2], [16 + s * 6.0, y1 - 0.6], [16 + s * 3.2, y1 - 0.2]], ap, { cx: 0.7, cy: 0.2 }); trim(cv, [[16 + s * 2.8, y1 - 0.6], [16 + s * 6.2, y1 - 1]], q, g, 0.22); }
    } else {
      const hem = [[22.3, y1 - 0.9], [19.6, y1 - 0.1], [16, y1 + 0.3], [12.4, y1 - 0.1], [9.7, y1 - 0.9]];
      cv.poly([[11.3, 28], [20.7, 28], ...hem], ap, { cx: 0.84, cy: 0.16 });
      for (const [u, v] of [[-2.4, -3.6], [0.3, 0.4], [2.8, 4.0]]) pleat(cv, a, bez([16 + u, 29.6], [16 + (u + v) / 2, 33.4], [16 + v, y1]), 0.34);
      trim(cv, hem.map(([x, y]) => [x, y - 0.45]), a, g, 0.26);
      if (C.towel) { cv.part({ ol: 'line' }); const w = cv.cur; cv.poly([[19.0, 29.2], [20.9, 29.2], [21.4, 33.6], [19.2, 33.8]], C.towel, { cx: 0.7, cy: 0.2 }); trim(cv, [[19, 32.8], [21.5, 32.6]], w, white6(), 0.2); }
      if (C.berry) { cv.part({ ol: 'line' }); mark(cv, 13.2, 32.6, 0.95, 'heart', cloth6('#e8304a')); cv.part({ ol: 'soft' }); cv.ell(13.2, 31.8, 0.6, 0.3, cloth6('#3aa04a'), { bulge: 0.6 }); }
      if (st.stars) for (let i = 5 - st.stars >> 1; i < 5 - (5 - st.stars >> 1); i++) { const u = (i - 2) * 1.75; cv.part({ ol: 'soft' }); cv.poly(starPts(16 + u, 34.6 + Math.abs(i - 2) * -0.28, 0.82), gold(), { n: 'bevel', bw: 0.25 }); }
    }
  });
  obi(cv, P, C, G, { m: C.obi || ap, y: 27.5, h: 1.5, trim: C.plain ? null : g, len: 4.2, kx: 2.2 });
}
// ── パーカー・ユニフォーム（配信者・ゲームの神） ──
function hoodie(cv, P, C) {
  const { st } = C, id = base(cv, P, C, { hem: 31.4, flare: 0.3 }), X = P.X, ln = C.line;
  if (P.side) { if (ln) { cv.part({ ol: 'none', clip: id }); cv.stroke([[X(-3.5), 24.8], [X(0.2), 26.0], [X(3.4), 24.6]], 0.2, ln[0], { n: [0, -0.2] }); } cv.part({ ol: 'soft', clip: id }); cv.poly([[X(0.2), 28.4], [X(3.2), 27.8], [X(3.2), 30.4], [X(-0.6), 30.4]], C.m, { n: [0.1, -0.2] }); } else {
    if (ln) for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * 7, 23.6], [16 + s * 3.2, 25.6], [16, P.back ? 26.8 : 25.4]], 0.21, ln[s > 0 ? 1 : 0], { n: [0, -0.2] }); }
    if (!P.back) {
      cv.part({ ol: 'line', clip: id });
      const p = cv.cur;
      cv.poly([[13.2, 27.8], [18.8, 27.8], [20.3, 30.4], [11.7, 30.4]], C.m, { n: 'bevel', bw: 0.4, bs: 0.6 });
      if (ln) { trim(cv, [[13.0, 28.0], [11.6, 30.3]], p, ln[0], 0.17); trim(cv, [[19.0, 28.0], [20.4, 30.3]], p, ln[1], 0.17); }
      if (st.chest) mark(cv, 16, 25.0, 1.35, st.chest, st.chestM || gold());
    } else if (st.mon && !C.O.cape) st.monDraw(cv, 16, 26, 2.2, id);
  }
  cv.part({ ol: 'soft', clip: id });
  cv.poly(P.side ? [[X(-4), 30.5], [X(4), 30.5], [X(4), 32], [X(-4), 32]] : [[9, 30.5], [23, 30.5], [23, 32], [9, 32]], C.rib, { cx: 0.8, cy: 0.4 });
}
function esports(cv, P, C) {
  const { st } = C, id = base(cv, P, C, { hem: 31.4, flare: 0.3 }), X = P.X, tm = C.trimM;
  if (P.side) { cv.part({ ol: 'soft', clip: id }); cv.poly([[X(-3.6), 23.4], [X(-1.2), 21], [X(-0.2), 21], [X(-2.6), 31.8], [X(-4), 31.8]], tm, { cx: 0.6 }); } else {
    for (const s of [-1, 1]) {
      cv.part({ ol: 'soft', clip: id });
      cv.poly([[16 + s * 7, 21.6], [16 + s * 4.4, 21.0], [16 + s * 2.6, 26.4], [16 + s * 4.2, 31.8], [16 + s * 7, 31.8]], tm, { cx: 0.6 });
      if (C.line) { cv.part({ ol: 'none', clip: id }); cv.stroke([[16 + s * 4.3, 21.0], [16 + s * 2.5, 26.4], [16 + s * 4.1, 31.8]], 0.18, C.line[s > 0 ? 1 : 0], { n: [0, -0.2] }); }
    }
    if (!P.back) { throat(cv, C, 22.4, 1.4); mark(cv, 16, 25.2, 1.55, st.chest || 'star', st.chestM || gold()); } else if (st.mon && !C.O.cape) st.monDraw(cv, 16, 25.4, 2.3, id);
  }
  if (C.beltM) belt(cv, P, C, { m: C.beltM, buckle: gold(), y: 28.6 });
}
// ── ワイシャツ（働き方改革の星。ベストと ネクタイ） ──
function shirt(cv, P, C) {
  const { st } = C, id = base(cv, P, C, { hem: 29.0, flare: 0 }), X = P.X, v = C.vest;
  if (P.side) { cv.part({ ol: 'line', clip: id }); cv.poly([[X(-3.6), 20.6], [X(0.4), 20.6], [X(1.4), 24], [X(3.4), 27], [X(3.4), 29.6], [X(-3.6), 29.6]], v, { cx: 0.8, cy: 0.3 }); } else {
    cv.part({ ol: 'line', clip: id });
    cv.poly(P.back ? [[10.4, 20.4], [21.6, 20.4], [20.6, 25], [21, 29.6], [11, 29.6], [11.4, 25]] : [[11.2, 20.4], [13.6, 20.4], [16, 26.0], [18.4, 20.4], [20.8, 20.4], [20.4, 25], [21, 29.6], [11, 29.6], [11.6, 25]], v, { cx: 0.8, cy: 0.3 });
    const q = cv.cur;
    if (!P.back) {
      trim(cv, [[13.6, 20.4], [16, 26.0], [18.4, 20.4]], q, C.trimM || gold(), 0.17);
      if (C.tie) {
        cv.part({ ol: 'line' });
        cv.poly([[15.5, 22.2], [16.5, 22.2], [16.8, 24.6], [16, 25.7], [15.2, 24.6]], C.tie, { cx: 0.6, cy: 0.2 });
        cv.part({ ol: 'line' });
        cv.poly([[15.3, 21.3], [16.7, 21.3], [16.4, 22.4], [15.6, 22.4]], C.tie, { n: 'sphere', cx: 0.7, bias: 0.06 });
      } else throat(cv, C, 23.4, 1.2);
      for (const y of [26.6, 27.7]) button(cv, 16, y, C.btn || gold(), 0.36);
      mark(cv, 19.0, 24.2, 1.25, 'star', gold());
      glint(cv, 18.7, 23.8, 0);
    } else if (st.mon) st.monDraw(cv, 16, 24.8, 2.2, id);
  }
  belt(cv, P, C, { m: C.beltM, buckle: gold(), y: 28.4 });
}
// ── 旅の ベスト（モンスターの 先生） ──
function vest(cv, P, C, G) {
  const { st } = C, id = base(cv, P, C, { m: C.shirt, hem: 31.2, flare: 0.3 }), X = P.X, v = C.vest, tm = C.trimM;
  if (P.side) { cv.part({ ol: 'line', clip: id }); const q = cv.cur; cv.poly([[X(-3.8), 20.6], [X(1.0), 20.6], [X(1.6), 24], [X(1.4), 31.6], [X(-3.9), 31.6]], v, { cx: 0.8, cy: 0.3 }); trim(cv, [[X(1.0), 20.6], [X(1.6), 24], [X(1.4), 31.6]], q, tm, 0.24); } else if (P.back) {
    cv.part({ ol: 'line', clip: id }); cv.poly([[9, 20], [23, 20], [23, 32], [9, 32]], v, { cx: 0.8, cy: 0.3 });
    const vb = cv.cur;
    trim(cv, [[9, 31.2], [23, 31.2]], id, tm, 0.24); if (st.mon) st.monDraw(cv, 16, 24.6, 2.7, vb);
  } else {
    throat(cv, C, 22.4, 1.3);
    for (const s of [-1, 1]) {
      const Q = (l) => l.map(([u, w]) => [16 + s * u, w]);
      cv.part({ ol: 'line', clip: id });
      const q = cv.cur;
      cv.poly(Q([[2.0, 20.2], [7, 20.2], [7, 32], [1.9, 32], [1.6, 26]]), v, { cx: 0.7, cy: 0.3 });
      fold(cv, bez(Q([[4.8, 24.8]])[0], Q([[3.6, 26]])[0], Q([[2.4, 27.6]])[0]), q, 0.32);
      trim(cv, Q([[2.0, 20.2], [1.65, 26], [1.95, 32]]), q, tm, 0.26);
    }
    if (st.chest) mark(cv, 19.6, 24.0, 1.2, st.chest, st.chestM || gold());
  }
  obi(cv, P, C, G, { m: C.obi, trim: C.obiTrim, y: 28.0, kx: 2.4 });
}
// ── ステージ衣装（SMAP） ──
function stage(cv, P, C) {
  const id = base(cv, P, C, { hem: 31.4, flare: 0.3 }), X = P.X, tm = C.trimM;
  if (P.side) { cv.part({ ol: 'line' }); const l = cv.cur; cv.poly([[X(0.4), 20.5], [X(2.0), 20.8], [X(2.9), 24.2], [X(2.6), 28.0], [X(1.2), 25.0], [X(0.0), 22.6]], C.lapel, { cx: 0.5 }); trim(cv, [[X(0.0), 22.6], [X(1.2), 25.0], [X(2.5), 27.8]], l, tm, 0.18); } else if (!P.back) {
    cv.part({ ol: 'soft' }); cv.poly([[14.2, 20.6], [17.8, 20.6], [17.2, 25], [16, 28], [14.8, 25]], C.shirt, { cx: 0.5 });
    throat(cv, C, 22.6, 1.1);
    for (const s of [-1, 1]) {
      const Q = (l) => l.map(([u, v]) => [16 + s * u, v]);
      cv.part({ ol: 'line' });
      const l = cv.cur;
      cv.poly(Q([[1.6, 20.4], [3.4, 20.4], [4.4, 22.8], [0.3, 28.4], [0.0, 27.8], [1.3, 24.4]]), C.lapel, { cx: 0.55, cy: 0.3 });
      trim(cv, Q([[4.3, 22.7], [0.4, 28.2]]), l, tm, 0.2);
      // 金の ひも（あばらの かざり）
      for (const [i, y] of [[0, 25.6], [1, 27.0], [2, 28.4]].map((q) => q)) { cv.part({ ol: 'soft', clip: id }); cv.stroke(bez([16 + s * (2.6 - i * 0.7), y], [16 + s * 3.6, y + 0.7], [16 + s * 4.8, y - 0.1]), 0.2, tm, { n: [-0.1, -0.4] }); }
    }
    mark(cv, 12.6, 23.2, 1.1, 'star', gold());
  } else if (C.st.mon) C.st.monDraw(cv, 16, 24.8, 2.6, id);
  cv.part({ ol: 'none', clip: id, cast: false });
  belt(cv, P, C, { m: C.beltM, buckle: gold(), y: 28.6, big: true, gem: gem6('#4a9aff') });
}
// ── ヒーローの 服（黒い カードの 男） ──
function tights(cv, P, C) {
  const { st } = C, id = base(cv, P, C, { hem: 31.0, flare: 0, plain: true }), X = P.X, tm = C.trimM;
  if (P.side) { fold(cv, bez([X(2.6), 24.6], [X(0.6), 25.4], [X(-0.6), 24]), id, 0.3); trim(cv, [[X(-3.4), 23.6], [X(0), 24.6], [X(3.3), 22.6]], id, tm, 0.17); } else {
    // むねと はらの きんにく
    for (const s of [-1, 1]) { fold(cv, bez([16 + s * 0.4, 24.9], [16 + s * 2.6, 26.0], [16 + s * 4.8, 23.9]), id, 0.4); cv.crease([[16 + s * 1.7, 26], [16 + s * 1.6, 28.2]], 0.14, -0.3, { parts: [id] }); trim(cv, [[16 + s * 7, 22.2], [16 + s * 3.4, 24.4], [16 + s * 2.9, 28.6]], id, tm, 0.17); }
    cv.crease([[16, 22.4], [16, 28]], 0.15, -0.36, { parts: [id] });
    if (!P.back) {
      cv.part({ ol: 'line' });
      const c = cv.cur;
      cv.poly([[13.9, 22.8], [18.1, 22.8], [18.1, 25.8], [13.9, 25.8]], C.cardM || gold(), { n: 'bevel', bw: 0.4 });
      cv.part({ ol: 'soft', clip: c }); cv.poly([[14.4, 23.3], [15.4, 23.3], [15.4, 24.2], [14.4, 24.2]], silver(), { n: 'bevel', bw: 0.2 });
      mark(cv, 17.1, 24.4, 0.75, 'star', cloth6('#c8202c'), { ol: 'soft' });
      if (!C.plain) glint(cv, 14.4, 23.0, 1);
    }
  }
  belt(cv, P, C, { m: C.beltM, buckle: gold(), y: 28.0, big: true, gem: gem6('#e83848') });
  void st;
}
export const TORSO = { gi, hakama, suit, coat, work, gakuran, jump26: jump, baseball, okan, chef, hoodie, esports, shirt, vest, stage, tights26: tights };
export { arc, SKIN_LINE, bow, tail, pleat, at16, base, throat, skirtG, shoe, shaft, ringAt, medal };
// 上級・はじめの 職業の 服（hero-fine-wear-low.js）は ここに たす
export const addTorso = (o) => Object.assign(TORSO, o);
