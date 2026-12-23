// 上の 職業の ローブ・ドレス・長い 上着（res 8）
//   C: { main おもて, sub したの 段, panel まえの 布, trim, gem, emb, band すその もよう, sash 帯, inn そでの うら, boot くつ, fem, open まえが ひらく（足が 見える） }
import { fold } from './hero-fine-canvas.js';
import { edge, emblem, hemBand, jewel, bez, lerp } from './hero-fine-regal-kit.js';

// ───────────── くつ・ブーツ ─────────────
export function bootLeg(cv, G, L, P, C) {
  const z = C.fem ? 0.88 : 1, d = P.side ? P.facing : L.s || 1, k = L.knee, a = L.ankle, [fx, fy] = L.foot;
  G('leg');
  cv.part();
  const lg = cv.cur;
  cv.cap(L.hip[0], L.hip[1], 2.05 * z, k[0], k[1], 1.7 * z, C.legs);
  fold(cv, [[k[0] - 1.4, k[1] - 1.4], [k[0] + 0.7 * d, k[1] - 0.9]], lg, 0.36);
  const t = lerp(a, k, C.bootH ?? 0.8);
  cv.part({ ol: 'line' });
  const b = cv.cur;
  cv.cap(t[0], t[1], 1.85 * z, a[0], a[1], 1.45 * z, C.boot, { cap0: false });
  cv.glaze(lerp(t, a, 0.45)[0] - 0.7 * z, lerp(t, a, 0.45)[1], 0.3, 1.1, '#ffffff', 0.3, { parts: [b] });
  fold(cv, [[a[0] - 1.3, a[1] - 0.9], [a[0] + 1.3, a[1] - 1.2]], b, 0.34);
  cv.part({ ol: 'line' });
  cv.poly([[t[0] - 2.1 * z, t[1] - 0.7], [t[0], t[1] - 0.1], [t[0] + 2.1 * z, t[1] - 0.7], [t[0] + 1.95 * z, t[1] + 0.7], [t[0], t[1] + 1.5], [t[0] - 1.95 * z, t[1] + 0.7]], C.trim, { n: 'bevel', bw: 0.4, bs: 0.8 });
  G('foot', L);
  cv.part({ ol: 'line' });
  const ft = cv.cur;
  if (P.side) {
    const q = P.facing;
    cv.poly([[fx - q * 1.75, fy - 1.75], [fx + q * 0.45, fy - 1.85], ...bez([fx + q * 0.9, fy - 1.5], [fx + q * 2.3, fy - 1.1], [fx + q * 2.55, fy + 0.4], 5), [fx + q * 2.5, fy + 0.65], [fx - q * 1.85, fy + 0.65]], C.boot, { n: 'sphere', cx: 0.7, cy: 0.75 });
    edge(cv, [[fx - q * 1.9, fy + 0.45], [fx + q * 2.6, fy + 0.45]], ft, C.trim, 0.2);
  } else {
    cv.ell(fx, fy - 0.2, 1.9 * z, 1.24, C.boot, { bulge: 0.92 });
    if (!P.back) cv.glaze(fx - 0.55, fy - 0.5, 0.6, 0.32, '#ffffff', 0.4, { parts: [ft] });
    edge(cv, bez([fx - 1.95 * z, fy + 0.35], [fx, fy + 1.4], [fx + 1.95 * z, fy + 0.35], 5), ft, C.trim, 0.2);
  }
  G('torso');
}

// ───────────── そで ─────────────
// 広い そで: 手くびで ひらいて 下に たれる（うら地と ぬいとり）
export function wideArm(cv, A, P, C, upper) {
  const z = C.fem ? 0.9 : 1;
  cv.part();
  const s0 = cv.cur;
  cv.cap(A.sh[0], A.sh[1], 1.78 * z, A.el[0], A.el[1], 1.72 * z, C.main);
  fold(cv, [[A.el[0] - 1.3, A.el[1] - 0.7], [A.el[0] + 1.0, A.el[1] - 1.1]], s0, 0.36);
  if (upper) return;
  const dx = A.wr[0] - A.el[0], dy = A.wr[1] - A.el[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
  // n: 下がわ・うしろがわ（たれる ほう）
  let nx = -uy, ny = ux;
  if (P.side ? nx * P.facing > 0 : nx * A.s < 0) { nx = -nx; ny = -ny; }
  const at = (t, o) => [A.el[0] + dx * t + nx * o, A.el[1] + dy * t + ny * o];
  const drop = [at(1.02, 3.3 * z)[0], Math.max(at(1.02, 3.3 * z)[1], A.wr[1]) + 2.6];
  cv.part({ ol: 'line' });
  cv.poly([at(0.9, -1.9 * z), at(1.18, -1.5 * z), at(1.2, 1.4 * z), drop, at(0.9, 1.6 * z)], C.inn, { n: [0.2, 0.3] });
  cv.part({ ol: 'line' });
  const id = cv.cur, cuffA = at(1.02, -1.95 * z), cuffB = drop;
  cv.poly([at(-0.25, -1.66 * z), cuffA, lerp(cuffA, cuffB, 0.5), cuffB, at(0.45, 2.5 * z), at(-0.25, 1.66 * z)], C.main, { cx: 0.8, cy: 0.3 });
  fold(cv, [at(0, 0.4), [lerp(cuffA, cuffB, 0.6)[0], lerp(cuffA, cuffB, 0.6)[1]]], id, 0.42, 0.24);
  fold(cv, [at(0.1, 1.2), [lerp(cuffA, cuffB, 0.85)[0], lerp(cuffA, cuffB, 0.85)[1]]], id, 0.34);
  const back = (p, k) => [p[0] - ux * k, p[1] - uy * k];
  cv.part({ ol: 'soft', clip: id, cast: false });
  cv.poly([cuffA, cuffB, back(cuffB, 1.25), back(cuffA, 1.05)].map((p) => [p[0], p[1]]), C.cuff, { cx: 0.7 });
  edge(cv, [back(cuffA, 0.12), back(cuffB, 0.15)], cv.cur, C.trim, 0.3);
  edge(cv, [back(cuffA, 1.05), back(cuffB, 1.25)], id, C.trim, 0.2);
}
// 細い そで・長い 手ぶくろ
export function slimArm(cv, A, P, C, upper) {
  const z = C.fem ? 0.88 : 1;
  cv.part();
  const s = cv.cur;
  cv.cap(A.sh[0], A.sh[1], 1.74 * z * (C.puff ? 1.12 : 1), A.el[0], A.el[1], 1.5 * z, C.sleeve || C.main);
  if (!upper) cv.cap(A.el[0], A.el[1], 1.5 * z, A.wr[0], A.wr[1], 1.3 * z, C.sleeve || C.main);
  fold(cv, [[A.el[0] - 1.2, A.el[1] - 0.5], [A.el[0] + 1.1, A.el[1] - 0.8]], s, 0.4);
  fold(cv, [[A.el[0] - 1.0, A.el[1] + 0.5], [A.el[0] + 1.0, A.el[1] + 0.3]], s, 0.32);
  if (C.puff) {
    cv.part({ ol: 'line' });
    const p = cv.cur, c = lerp(A.sh, A.el, 0.22), o = P.side ? 0 : A.s * 0.35;
    cv.ell(c[0] + o, c[1], 2.2 * z, 1.75, C.main, { bulge: 0.9 });
    for (const u of [-0.9, 0.1, 1.0]) cv.crease([[c[0] + o + u * 0.6, c[1] - 1.5], [c[0] + o + u, c[1] + 1.6]], 0.16, -0.4, { parts: [p] });
    edge(cv, bez([c[0] + o - 2.1 * z, c[1] + 0.7], [c[0] + o, c[1] + 2.2], [c[0] + o + 2.1 * z, c[1] + 0.7], 5), p, C.trim, 0.3);
  }
  if (upper) return;
  const a = lerp(A.el, A.wr, 0.3), b = lerp(A.el, A.wr, 1.05), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l];
  cv.part({ ol: 'line' });
  const g = cv.cur;
  cv.cap(a[0], a[1], 1.78 * z, b[0], b[1], 1.5 * z, C.cuff, { cap: false });
  for (const t of [0.08, 0.95]) { const p = lerp(a, b, t); edge(cv, [[p[0] - n[0] * 2, p[1] - n[1] * 2], [p[0] + n[0] * 2, p[1] + n[1] * 2]], g, C.trim, 0.28); }
}

// ───────────── からだ ─────────────
const HY = 38.7;
function skirtGroup(cv, y0, y1) { cv.group?.('skirt', null, { y0, y1 }); }
const done = (cv) => cv.group?.('torso');
// ひだ
function pleats(cv, id, qs, w0, y0, w1, y1, d = 0.46) {
  for (const q of qs) {
    const p = bez([16 + q * w0, y0], [16 + q * (w0 + w1) * 0.46, (y0 + y1) / 2], [16 + q * w1, y1 + 0.6], 5);
    cv.crease(p, 0.3, -d, { parts: [id] });
    cv.crease(p.map(([x, y]) => [x - 0.6, y]), 0.25, d * 0.52, { parts: [id] });
  }
}
const hemLine = (w, y, n = 8, amp = 0.45) => Array.from({ length: n + 1 }, (_, i) => [16 - w + (i * 2 * w) / n, y + (i % 2 ? amp : 0) - (i === 0 || i === n ? 0.3 : 0)]);
// すその かざり（band: null は 金の 線だけ ＝ 上級の 服）
const hb = (cv, h, id, C, up, n) => { if (C.band) return hemBand(cv, h, id, C.trim, up, { n, motif: C.band, g: C.gem, bg: C.hemM }); edge(cv, h.map(([x, y]) => [x, y - 0.35]), id, C.trim, 0.36); };
export function robeFront(cv, P, C) {
  const f = C.fem, back = P.back, X = (u) => 16 + u, q = f ? 0.88 : 1, w = C.gown && !C.short ? 8.3 : (C.short ? 6.4 : C.tier > 1 ? 7.2 : 6.6) * (f ? 0.95 : 1), wt = 4.6 * q, oy = C.short ? 34.4 : HY;
  skirtGroup(cv, 28.4, C.short ? 34.4 : HY);
  if (C.open && !back) {
    // 長い 上着: 左右の すそ だけ（あしが 見える）。おくの うら地 → おもて
    cv.part({ ol: 'line' });
    cv.poly([[X(-4.4), 28], [X(4.4), 28], [X(4.9), 32.4], [X(-4.9), 32.4]], C.legs, { cx: 0.8 });
    for (const s of [-1, 1]) {
      cv.part({ ol: 'line' });
      const id = cv.cur, p = [[X(s * 1.5), 28.4], [X(s * wt * 1.05), 28.2], [X(s * w * 0.94), C.short ? 31.6 : 34], [X(s * w * 1.06), oy - 1.2], [X(s * w * 0.72), oy - 0.2], [X(s * w * 0.46), oy - 0.9], [X(s * 2.5), C.short ? 31 : 33]];
      cv.poly(p, s > 0 && C.half ? C.half : C.main, { cx: 0.8, cy: 0.25 });
      for (const u of [0.5, 0.78]) { const e = [[X(s * wt * u), 29.6], [X(s * w * (u + 0.12)), oy]]; cv.crease(e, 0.28, -0.46, { parts: [id] }); cv.crease(e.map(([x, y]) => [x - 0.55, y]), 0.24, 0.24, { parts: [id] }); }
      const h = [p[5], p[4], p[3]]; hb(cv, s > 0 ? h : h.slice().reverse(), id, C, 1.9, 2);
      edge(cv, [p[0], p[6], p[5]], id, C.trim, 0.36);
    }
  } else {
    // 下の 段（すそが すこし 長く 見える）
    if (C.sub && !C.open) {
      cv.part({ ol: 'line' });
      const id = cv.cur, h = hemLine(w * 0.94, oy + 0.7, 10, 0.4);
      cv.poly([[X(-4.6), oy - 6], [X(4.6), oy - 6], ...h.slice().reverse()], C.sub, { cx: 0.8, cy: 0.2 });
      pleats(cv, id, [-0.8, -0.45, 0, 0.45, 0.8], 4, oy - 6, w * 0.94, oy + 0.7);
      edge(cv, h.map(([x, y]) => [x, y - 0.3]), id, C.trim, 0.22);
    }
    cv.part({ ol: 'line' });
    const id = cv.cur, hy = C.open || (C.short && !C.sub) ? oy : C.sub ? oy - 0.9 : HY, h = hemLine(w, hy);
    cv.poly([[X(-wt), 28], [X(wt), 28], [X(w * (C.gown ? 0.92 : 0.8)), C.short ? 31 : C.gown ? 31.6 : 32], [X(w), hy - 1.5], ...h.slice().reverse(), [X(-w), hy - 1.5], [X(-w * (C.gown ? 0.92 : 0.8)), C.short ? 31 : C.gown ? 31.6 : 32]], C.main, { cx: 0.82, cy: 0.22 });
    pleats(cv, id, back ? [-0.84, -0.5, -0.16, 0.2, 0.54, 0.86] : [-0.86, -0.6, 0.6, 0.86], wt * 0.8, 29.6, w, hy);
    hb(cv, h, id, C, 2.1, 8);
    if (!back && C.panel) {
      // まえの 布（たてに ぬいとり）
      cv.part({ ol: 'line' });
      const t = cv.cur, pw = C.gown ? 3.6 : 2.7;
      cv.poly([[X(-1.7), 28.4], [X(1.7), 28.4], [X(pw), hy - 0.3], [X(pw * 0.5), hy + 0.3], [X(0), hy], [X(-pw * 0.5), hy + 0.3], [X(-pw), hy - 0.3]], C.panel, { cx: 0.7, cy: 0.2 });
      fold(cv, [[X(-0.9), 31], [X(-1.5), hy]], t, 0.32); fold(cv, [[X(0.95), 31], [X(1.6), hy]], t, 0.32);
      edge(cv, [[X(-1.8), 28.4], [X(-pw + 0.1), hy - 0.2]], t, C.trim, 0.36); edge(cv, [[X(1.8), 28.4], [X(pw - 0.1), hy - 0.2]], t, C.trim, 0.36);
      edge(cv, [[X(-pw), hy - 0.5], [X(-pw * 0.5), hy + 0.05], [X(0), hy - 0.25], [X(pw * 0.5), hy + 0.05], [X(pw), hy - 0.5]], t, C.trim, 0.26);
      if (C.tier > 1 && C.emb) emblem(cv, C.emb, 16, 34.9, 1.25, C.trim, C.gem, { clip: t, flat: true });
    }
    if (C.stars) for (const [u, y] of [[-4.4, 31.6], [-5.4, 34.6], [4.6, 32.6], [5.6, 35.2], [-3.8, 35.4], [3.9, 30.4]]) { cv.part({ ol: 'none', clip: id, cast: false }); const x = cv.X(X(u)), Y = cv.Y(y); for (const [a, b, c] of [[0, 0, '#ffffff'], [1, 0, '#ffe9a0'], [-1, 0, '#ffe9a0'], [0, 1, '#ffe9a0'], [0, -1, '#ffe9a0']]) cv.px(x + a, Y + b, c); }
  }
  done(cv);
  // 上半身
  cv.part({ ol: 'line' });
  const id = cv.cur;
  const R = f ? [[4.5, 20.9], [5.5, 22.3], [4.9, 24.6], [4.05, 27.6], [4.2, 29]] : [[5.1, 20.9], [6.2, 22.3], [5.6, 24.6], [4.75, 28], [4.9, 29]];
  cv.poly([...R.map(([u, v]) => [X(u), v]), ...R.map(([u, v]) => [X(-u), v]).reverse()], C.main, { cx: 0.8, cy: 0.35 });
  if (C.half) { cv.part({ ol: 'soft', clip: id, cast: false }); const r = back ? -1 : 1; cv.poly([[16, 20], [X(r * 8), 20], [X(r * 8), 30], [16, 30]], C.half, { n: [0.06, -0.06] }); }
  if (!back) {
    for (const s of [-1, 1]) { fold(cv, bez([X(s * 4.9 * q), 24.8], [X(s * 3.6), 26.6], [X(s * 2.0), 27.8], 5), id, 0.36); fold(cv, [[X(s * 3.9), 26.8], [X(s * 3.3), 28.2]], id, 0.28); }
    // まえの 合わせ
    cv.part({ ol: 'line' });
    const t = cv.cur;
    cv.poly([[X(-2.5), 20.6], [X(2.5), 20.6], [X(1.75), 28.6], [X(-1.75), 28.6]], C.shirt || C.panel || C.legs, { cx: 0.6, cy: 0.2 });
    edge(cv, [[X(-2.55), 20.6], [X(-1.75), 28.6]], t, C.trim, 0.36); edge(cv, [[X(2.55), 20.6], [X(1.75), 28.6]], t, C.trim, 0.36);
    if (C.chest === 'skin') { cv.part({ ol: 'soft', clip: t }); cv.poly([[X(-1.9), 20.4], [X(1.9), 20.4], [X(0.5), 26.6], [X(-0.5), 26.6]], C.skin, { cx: 0.6, cy: 0.3 }); }
    // えり
    for (const s of [-1, 1]) {
      cv.part({ ol: 'line' });
      const l = cv.cur;
      cv.poly([[X(s * 1.1), 20.2], [X(s * 4.0 * q), 20.6], [X(s * 5.2 * q), 22.6], [X(s * 3.4), 24.4], [X(s * 1.5), 25.6]], C.lapel, { cx: 0.75, cy: 0.5 });
      edge(cv, [[X(s * 5.2 * q), 22.5], [X(s * 3.4), 24.25], [X(s * 1.5), 25.4]], l, C.trim, 0.3);
    }
    if (C.chest !== 'skin' && C.emb) emblem(cv, C.emb, 16, 25.2, C.tier > 3 ? 1.75 : C.tier > 1 ? 1.5 : 1.15, C.trim, C.gem);
  } else cv.crease([[16, 21.5], [16, 28.4]], 0.2, -0.4, { parts: [id] });
  // 帯
  cv.part({ ol: 'line' });
  const b = cv.cur;
  cv.poly([[X(-4.85 * q), 27.6], [X(4.85 * q), 27.6], [X(5.05 * q), 29.7], [X(-5.05 * q), 29.7]], C.sash, { cx: 0.8, cy: 0.6 });
  edge(cv, [[X(-5), 27.85], [X(5), 27.85]], b, C.trim, 0.22); edge(cv, [[X(-5.1), 29.5], [X(5.1), 29.5]], b, C.trim, 0.22);
  if (back && !C.cape) { // せなかの 帯の むすび
    for (const s of [-1, 1]) {
      cv.part({ ol: 'line' });
      const t = cv.cur, p = [[X(s * 0.3), 29.6], [X(s * (C.gown ? 2.0 : 1.4)), 29.8], ...(C.gown ? [[X(s * 3.6), 35.6], [X(s * 2.3), 34.9], [X(s * 1.4), 35.9]] : [[X(s * 2.2), 33.4], [X(s * 1.4), 33.0], [X(s * 0.8), 33.7]])];
      cv.poly(p, C.sash, { cx: 0.7 }); edge(cv, p.slice(2), t, C.trim, 0.26);
      if (!C.gown) continue; // ドレスだけ 大きな リボン。ほかは 結びめと たれ
      cv.part({ ol: 'line' });
      const l = cv.cur;
      cv.poly([[X(s * 0.2), 28.5], [X(s * 2.6), 26.0], [X(s * 5.0), 26.2], [X(s * 5.4), 29.2], [X(s * 4.6), 31.2], [X(s * 2.2), 30.6]], C.sash, { n: 'sphere', cx: 0.8, cy: 0.8 });
      fold(cv, [[X(s * 0.8), 28.6], [X(s * 3.8), 28.2]], l, 0.42);
    }
    jewel(cv, 16, 28.7, 0.8, 0.9, C.gem, null, C.trim);
  }
  if (!back) {
    jewel(cv, 16, 28.65, 0.85, 0.85, C.gem, null, C.trim);
  }
}
export function robeSide(cv, P, C) {
  const X = P.X, f = C.fem, z = f ? 0.92 : 1, w = C.gown && !C.short ? 1.0 : 0, oy = C.short ? 34.4 : HY;
  skirtGroup(cv, 28.4, C.short ? 34.4 : HY);
  const skirt = (m, hy, k) => {
    cv.part({ ol: 'line' });
    const id = cv.cur, h = [[-5.6 - w, -0.4], [-4.0 - w, 0.3], [-1.8, 0], [0.4, 0.35], [2.6, 0], [4.6 + w, -0.4]].map(([u, v]) => [X(u * k), hy + v]);
    cv.poly([[X(-3.0), 28.2], [X(2.7), 28.2], [X(3.6 + w), 32], ...h.slice().reverse(), [X(-4.4 - w), 32]], m, { cx: 0.84, cy: 0.22 });
    for (const u of [-3.4, -1.2, 1.0]) { const p = [[X(u * 0.6), 29.6], [X(u * k), hy + 0.6]]; cv.crease(p, 0.3, -0.48, { parts: [id] }); cv.crease(p.map(([x, y]) => [x - 0.58, y]), 0.25, 0.26, { parts: [id] }); }
    return [id, h[0][0] < h[5][0] ? h : h.slice().reverse()];
  };
  if (C.open) {
    cv.part({ ol: 'line' });
    cv.poly([[X(-3), 28], [X(2.7), 28], [X(2.9), 31.8], [X(-3.2), 31.8]], C.legs, { cx: 0.8 });
    cv.part({ ol: 'line' });
    const id = cv.cur, p = [[X(-3.1), 28.2], [X(1.8), 28.2], [X(1.2), C.short ? 31 : 32.6], [X(C.short ? 0.9 : 0.2), oy - 1.2], [X(-2.4), oy - 0.2], [X(C.short ? -4.7 : -5.8), oy - 0.9], [X(C.short ? -4.2 : -4.6), C.short ? 31 : 32]];
    cv.poly(p, C.main, { cx: 0.84, cy: 0.25 });
    for (const u of [-2.6, -0.8]) { const e = [[X(u * 0.7), 29.6], [X(u * 1.4), oy]]; cv.crease(e, 0.28, -0.46, { parts: [id] }); cv.crease(e.map(([x, y]) => [x - 0.55, y]), 0.24, 0.24, { parts: [id] }); }
    const h = [p[5], p[4], p[3]]; hb(cv, h[0][0] < h[2][0] ? h : h.reverse(), id, C, 1.9, 3);
    edge(cv, [p[1], p[2], p[3]], id, C.trim, 0.34);
  } else {
    if (C.sub) { const [id, h] = skirt(C.sub, oy + 0.7, 0.96); edge(cv, h.map(([x, y]) => [x, y - 0.3]), id, C.trim, 0.22); }
    const [id, h] = skirt(C.main, C.sub ? oy - 0.9 : oy, 1);
    hb(cv, h, id, C, 2.1, 5);
    if (C.panel) {
      cv.part({ ol: 'line', clip: id });
      const t = cv.cur, hy = C.sub ? oy - 0.9 : oy;
      cv.poly([[X(1.7), 28.2], [X(4), 28.2], [X(6.5), 32], [X(6.5), hy + 0.6], [X(2.9), hy + 0.6]], C.panel, { cx: 0.5 });
      edge(cv, [[X(1.8), 28.2], [X(3.0), hy + 0.5]], t, C.trim, 0.36);
      edge(cv, [[X(2.8), hy - 0.2], [X(6), hy - 0.5]], t, C.trim, 0.24);
    }
  }
  done(cv);
  cv.part({ ol: 'line' });
  const id = cv.cur;
  cv.poly([[X(1.5), 20.8], [X(-2.4), 20.8], [X(-3.3 * z), 22.5], [X(-3.0 * z), 26], [X(-2.8 * z), 29], [X(2.6 * z), 29], [X(2.8 * z), 26], [X(3.2 * z), 23.6], [X(2.4), 21.6]], C.main, { cx: 0.84, cy: 0.35 });
  fold(cv, bez([X(-1.6), 25.6], [X(0.2), 27], [X(2), 27.4], 5), id, 0.36);
  cv.part({ ol: 'line', clip: id });
  const l = cv.cur;
  cv.poly([[X(1.0), 20.4], [X(3.6), 20.4], [X(3.6), 28.4], [X(2.0), 28.4], [X(2.0), 25], [X(0.4), 23]], C.lapel, { cx: 0.6 });
  edge(cv, [[X(1.0), 20.6], [X(0.5), 23], [X(2.0), 25.2], [X(2.0), 28.4]], l, C.trim, 0.32);
  cv.part({ ol: 'line' });
  const b = cv.cur;
  cv.poly([[X(-3.0 * z), 27.6], [X(2.85 * z), 27.6], [X(2.95 * z), 29.7], [X(-3.1 * z), 29.7]], C.sash, { cx: 0.8, cy: 0.6 });
  edge(cv, [[X(-3.2), 27.85], [X(3), 27.85]], b, C.trim, 0.22); edge(cv, [[X(-3.2), 29.5], [X(3.1), 29.5]], b, C.trim, 0.22);
  jewel(cv, X(2.2), 28.65, 0.55, 0.72, C.gem, null, C.trim);
}
// 肩の ケープ（ローブの 上に かさねる）
export function capelet(cv, P, C) {
  if (P.side) {
    const X = P.X;
    cv.part({ ol: 'line' });
    const id = cv.cur, h = [[X(-4.4), 24.6], [X(-2.4), 25.9], [X(0), 26.3], [X(2.0), 25.6], [X(3.4), 24]];
    cv.poly([[X(1.9), 20.2], [X(-2.6), 20.2], [X(-3.9), 22], ...h], C.lapel, { cx: 0.8, cy: 0.5 });
    for (const [a, b] of [[-1.2, -2.6], [0.4, 0.2], [1.4, 2.0]]) fold(cv, [[X(a), 21.6], [X(b), 26]], id, 0.4);
    edge(cv, h.map(([x, y]) => [x, y - 0.25]), id, C.trim, 0.36);
    return;
  }
  const back = P.back, q = C.fem ? 0.92 : 1;
  for (const s of [-1, 1]) {
    cv.part({ ol: 'line' });
    const id = cv.cur, h = [[16 + s * (back ? -0.1 : 1.6), back ? 26.2 : 24.2], [16 + s * 2.8 * q, 26.0], [16 + s * 5.2 * q, 26.2], [16 + s * 7.6 * q, 25.2]];
    cv.poly([[16 + s * (back ? -0.1 : 1.0), 20.2], [16 + s * 4.6 * q, 20.4], [16 + s * 7.0 * q, 22.2], ...h.slice().reverse()], C.lapel, { cx: 0.78, cy: 0.5 });
    for (const [a, b] of [[2.0, 2.8], [3.6, 4.9], [5.0, 6.6]]) fold(cv, bez([16 + s * a * q, 21.2], [16 + s * (a + b) * 0.52 * q, 23], [16 + s * b * q, 26], 4), id, 0.42);
    edge(cv, h.map(([x, y]) => [x, y - 0.28]), id, C.trim, 0.38);
  }
}
