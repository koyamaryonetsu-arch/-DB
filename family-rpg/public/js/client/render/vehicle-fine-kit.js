// 生き物の 乗り物の こまかい 絵（res 8）の どうぐ。絵は vehicle-fine-*.js、登録と よびだしは vehicle-fine.js
//   ざひょうは 今の 乗り物の 絵（vehicle-art.js）と おなじ マス（1マス = 4ドット。じめんは y = 50）。
//   光・色の だんかい・りんかくは 主人公の こまかい 絵（hero-fine-canvas.js）と おなじ
import { FineCanvas, cloth6, clothRamp, fineMat, tone, gem6, curve, bez, arc, T6 } from './hero-fine-canvas.js';
import { mixC, hex, OUTLINE } from './hero-raster.js';

export { cloth6, clothRamp, fineMat, tone, gem6, curve, bez, arc, mixC, T6 };
export const VX = 16, VY = 20, VW = 108, VH = 94; // よはく（ひだり・うえ）と 大きさ（マス）
export const TAU = Math.PI * 2;
export const INK = '#1a1026';
export const mix = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const wave = (t, p = 0) => Math.sin((t + p) * TAU);

export class VehCanvas extends FineCanvas {
  // w・h … よはくも ふくめた 大きさ（マス）
  // off … ぜんたいを ずらす（わくの 大きさが ちがう 乗り物）
  constructor([w, h] = [VW, VH], off = [0, 0]) {
    super({ l: (w - 32) / 2, t: h - 42, b: 0 });
    this.off = off;
    this.home();
  }
  // うごかす（マス。ドットに そろえる）
  home(dx = 0, dy = 0) {
    this.ox = VX + this.off[0] + Math.round(dx * 4) / 4;
    this.oy = VY + this.off[1] + Math.round(dy * 4) / 4;
  }
}

// なめらかに とじた かたち
export const shape = (pts, n = 5) => curve(pts, n, true);
// 部品の ざひょうを うごかす（x・y へ、rot まわし、s ばい、fx … 左右 はんてん）
export function at(x, y, rot = 0, s = 1, fx = 1) {
  const c = Math.cos(rot) * s, n = Math.sin(rot) * s;
  const f = (p) => [x + (p[0] * c - p[1] * n) * fx, y + p[0] * n + p[1] * c];
  f.all = (ps) => ps.map(f);
  f.s = s;
  f.rot = rot * fx;
  f.fx = fx;
  return f;
}

// 毛・たてがみの たば（ねもと → まがり → さき）。1本ずつ べつの 部品
export function lock(cv, p0, p1, p2, r, m, o = {}) {
  const id = cv.part({ ol: o.ol || 'soft', root: o.root !== false, cast: !!o.cast, lc: o.lc });
  cv.lock(p0, p1, p2, r, o.tip ?? 0.25, m, { seg: o.seg || 7, ease: o.ease || 1.3, bias: o.bias || 0, lw: o.lw ?? 0.85, sph: o.sph });
  return id;
}

// ───────────── 足 ─────────────
// 足さきの 道: u 0〜1。ついて いる 間は うしろへ、うかせて まえへ（ひだりむき）
export function step(t, phase, stride, lift, stance = 0.42) {
  let u = (t + phase) % 1;
  if (u < 0) u += 1;
  if (u < stance) return [mix(-stride / 2, stride / 2, u / stance), 0];
  const v = (u - stance) / (1 - stance), e = v * v * (3 - 2 * v);
  return [mix(stride / 2, -stride / 2, e), -Math.sin(v * Math.PI) * lift];
}
// ひざの いち（2本の ほね）。bend … 1: みぎへ まげる / -1: ひだりへ
export function knee(a, b, l1, l2, bend) {
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1e-3;
  const D = Math.min(d, (l1 + l2) * 0.995), q = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - q * q));
  dx /= d; dy /= d;
  return [a[0] + dx * q + dy * h * bend, a[1] + dy * q - dx * h * bend];
}
// ひづめの 足。hip … もも の ねもと、foot … ひづめの そこの まんなか
//   o: m（毛）, hoof（ひづめ）, l:[もも, すね], bend, r:[ねもと, ひざ, くるぶし], sock（くつした）
export function hoofLeg(cv, hip, foot, o) {
  const lean = clamp((hip[0] - foot[0]) * 0.05, -0.8, 0.8);
  const up = clamp((50 - foot[1]) / 4), ank = [foot[0] + 0.55 + lean + up * 1.2, foot[1] - 3.2 + up * 0.6];
  const kn = knee(hip, ank, o.l[0], o.l[1], o.bend);
  const r = o.r;
  const id = cv.part({ ol: o.ol || 'line', root: true, cast: o.cast });
  cv.stroke([hip, [mix(hip[0], kn[0], 0.55), mix(hip[1], kn[1], 0.55)], kn], [r[0], mix(r[0], r[1], 0.62), r[1]], o.m, { bias: o.bias || 0 });
  cv.stroke([kn, [mix(kn[0], ank[0], 0.5), mix(kn[1], ank[1], 0.5)], ank], [r[1] * 0.96, r[2] * 0.86, r[2]], o.m, { bias: o.bias || 0 });
  // くるぶしの 毛・くつした
  if (o.sock) {
    cv.part({ ol: 'none', clip: id, cast: false });
    cv.stroke([[mix(kn[0], ank[0], 0.55), mix(kn[1], ank[1], 0.55)], [ank[0], ank[1] + 1]], r[2] * 1.5, o.sock, { bias: o.bias || 0 });
  }
  cv.part({ ol: 'soft', cast: false });
  cv.stroke([ank, [foot[0] + 0.15, foot[1] - 1.7]], [r[2] * 1.02, r[2] * 0.95], o.sock || o.m, { bias: (o.bias || 0) });
  if (o.feather) for (const k of [-0.5, 0.3, 1]) { cv.part({ ol: 'soft', cast: false }); cv.lock([ank[0] + k, ank[1]], [ank[0] + k * 1.7 + 0.3, ank[1] + 1.2], [ank[0] + k * 1.9 + 0.6, foot[1] - 0.7], 0.8, 0.2, o.feather, { bias: o.bias || 0 }); }
  // ひづめ
  cv.part({ ol: 'line', cast: false });
  const w = o.hw || 2, q = up * 0.5;
  const H = at(foot[0], foot[1], q * 0.7);
  cv.poly(H.all([[-w * 0.72, -2.1], [w * 0.74, -2.1], [w * 0.98, 0], [-w * 1.12, 0]]), o.hoof, { cy: 0.5, bias: o.bias || 0 });
  if (o.shoe) { cv.part({ ol: 'none', cast: false }); cv.poly(H.all([[-w * 1.12, -0.5], [w * 0.98, -0.5], [w * 0.98, 0], [-w * 1.14, 0]]), o.shoe, { n: [0, -0.2] }); }
  return { kn, ank, id };
}
// 毛・うろこの 足（けものの 手・りゅうの つめ）。o: m, paw（足さきの 色）, claw（つめ）, l, bend, r, pw（足さきの 大きさ）, dir（つまさきの むき。0 … まえむき）
export function pawLeg(cv, hip, foot, o) {
  const d = o.dir ?? -1, r = o.r, pw = o.pw || 2.6;
  const ank = [foot[0] - d * pw * 0.35, foot[1] - 2.2];
  const kn = knee(hip, ank, o.l[0], o.l[1], o.bend);
  const id = cv.part({ ol: o.ol || 'line', root: true, cast: o.cast });
  const b = o.bias || 0;
  cv.stroke([hip, [mix(hip[0], kn[0], 0.55), mix(hip[1], kn[1], 0.55)], kn], [r[0], mix(r[0], r[1], 0.55), r[1]], o.m, { bias: b });
  cv.stroke([kn, ank], [r[1], r[2]], o.m2 || o.m, { bias: b });
  const pid = cv.part({ ol: o.paw ? 'line' : 'soft', cast: false });
  if (d) cv.poly(shape([[ank[0] - r[2] * 0.95 * d * -1, foot[1] - 3.1], [ank[0] + d * r[2], foot[1] - 3.1], [foot[0] + d * pw * 0.85, foot[1] - 2.2], [foot[0] + d * pw, foot[1] - 0.6], [foot[0] + d * pw * 0.6, foot[1]], [foot[0] - d * pw * 0.8, foot[1]], [ank[0] - d * r[2] * 1.05, foot[1] - 1.2]], 3), o.paw || o.m, { n: 'sphere', bias: b });
  else cv.poly(shape([[foot[0] - pw, foot[1] - 1.3], [foot[0] - pw * 0.7, foot[1] - 3], [foot[0], foot[1] - 3.5], [foot[0] + pw * 0.7, foot[1] - 3], [foot[0] + pw, foot[1] - 1.3], [foot[0] + pw * 0.7, foot[1]], [foot[0] - pw * 0.7, foot[1]]], 3), o.paw || o.m, { n: 'sphere', bias: b });
  // ゆび
  const toes = d ? [0.2, 0.62] : [-0.34, 0.34];
  for (const k of toes) cv.crease([[foot[0] + (d || 1) * pw * k, foot[1] - 1.7], [foot[0] + (d || 1) * pw * (k + (d ? 0.06 : 0)), foot[1] - 0.2]], 0.14, -0.55, { parts: [pid] });
  if (o.claw) {
    cv.part({ ol: 'line', cast: false });
    for (const k of d ? [0.42, 0.85, 1.1] : [-0.66, 0, 0.66]) { const x = foot[0] + (d || 1) * pw * k; cv.poly([[x - 0.55, foot[1] - 1.1], [x + 0.55, foot[1] - 1.1], [x + d * 0.7, foot[1] + 0.25]], o.claw, { n: [-0.2, -0.4] }); }
  }
  return { kn, ank, id };
}

// ───────────── 目 ─────────────
// x・y … まんなか（マス）、w・h … はば・高さ（マス）
//  iris: [かげ, まんなか, あかるい]、pupil: 'round' | 'slit' | 'bar'、white: 白目の 色（null … なし）
//  lid: 上まぶたの さがり 0〜1、tilt: 目じりの つりあがり（＋ … そとがわが 上）、side: 1 … みぎの 目（そとが みぎ）/ -1 … ひだりの 目
//  look: ひとみの ずれ [x, y]（-1〜1）、shut: とじる（0 / 1）、smile: とじた 目を 上むきの 弓に、rim: ふちの 色
export function eye(cv, x, y, w, h, o = {}) {
  const z = cv.tr(1), X = cv.tx(x) * 4, Y = cv.ty(y) * 4, RX = w * 2 * z, RY = h * 2 * z;
  const s = o.side || 1, tilt = (o.tilt || 0) * s, rim = o.rim || INK;
  if (o.under !== false) cv.part({ ol: 'none', cast: false });
  if (o.shut) {
    const up = o.smile ? -1 : 1;
    for (let i = Math.round(-RX); i <= Math.round(RX); i++) {
      const u = i / RX, yy = Y + RY * 0.25 + (1 - u * u) * RY * 0.42 * up - tilt * u * RY * 0.7;
      const t = Math.abs(u) < 0.75 ? 2 : 1.2;
      for (let k = 0; k < t; k++) cv.px(X + i, yy + k, rim);
    }
    for (const k of [0.75, 1.05]) cv.px(X + s * RX * k, Y + RY * 0.25 - tilt * s * k * RY * 0.7 + 1, rim);
    return;
  }
  const I = o.iris || ['#3a2418', '#6e4426', '#b98146'], wh = o.white === undefined ? '#fbf7f2' : o.white;
  const lid = o.lid ?? 0.16, look = o.look || [0, 0];
  const ir = Math.min(RX * (o.ir ?? 0.82), RY * 1.05), iy = o.iry ?? RY * 0.92;
  const cx = X + look[0] * RX * 0.3, cy = Y + RY * 0.06 + look[1] * RY * 0.3;
  const pr = (o.pr ?? 0.5);
  const inside = (px, py) => {
    const u = (px - X) / RX, v = (py - Y) / RY;
    if (Math.abs(u) ** 2.3 + Math.abs(v) ** 2.1 > 1) return false;
    return v > -1 + lid * 2 - tilt * u * 1.3 - (o.arch ?? 0.12) * (1 - u * u);
  };
  const x0 = Math.floor(X - RX) - 2, x1 = Math.ceil(X + RX) + 2, y0 = Math.floor(Y - RY) - 3, y1 = Math.ceil(Y + RY) + 2;
  for (let j = y0; j <= y1; j++) {
    for (let i = x0; i <= x1; i++) {
      const px = i + 0.5, py = j + 0.5;
      if (!inside(px, py)) {
        // まつげ（上 2ドット・目じりへ のびる）・下の 線
        const up = inside(px, py + 1) || inside(px, py + 2) || (o.bold && inside(px, py + 3)), dn = inside(px, py - 1);
        const lr = inside(px + 1, py) || inside(px - 1, py);
        if (up || lr) cv.px(i, j, rim);
        else if (dn) cv.px(i, j, o.low || mixC(rim, '#7a5a5a', 0.35));
        continue;
      }
      const dx = (px - cx) / ir, dy = (py - cy) / iy, d2 = dx * dx + dy * dy;
      let c;
      if (d2 <= 1 || wh === null) {
        c = dy < -0.28 ? I[0] : dy < 0.34 ? I[1] : I[2];
        if (d2 > 0.74 && wh !== null) c = I[0];
        let p = false;
        if (o.pupil === 'slit') p = Math.abs(dx) < pr * 0.55 * (1 - dy * dy * 0.9);
        else if (o.pupil === 'bar') p = Math.abs(dy) < pr * 0.7 && Math.abs(dx) < pr * 1.5;
        else p = dx * dx + dy * dy < pr * pr;
        if (p) c = o.pc || INK;
      } else {
        c = py < Y - RY * (0.5 - lid) ? mixC(wh, '#7a6a90', 0.42) : wh;
      }
      cv.px(i, j, c);
    }
  }
  // ひかり（いつも ひだりうえ）と 下の 小さな ひかり
  const hi = o.hi || [Math.max(2, Math.round(ir * 0.5)), Math.max(2, Math.round(iy * 0.44))];
  const hx = Math.round(cx - ir * 0.52), hy = Math.round(cy - iy * (o.hy ?? 0.5) + lid * RY * 0.5);
  for (let j = 0; j < hi[1]; j++) for (let i = 0; i < hi[0]; i++) if (!(hi[0] > 2 && hi[1] > 2 && (i === hi[0] - 1) && (j === hi[1] - 1))) cv.px(hx + i, hy + j, '#ffffff');
  if (o.hi2 !== false) { const q = ir > 5 ? 2 : 1; for (let i = 0; i < q; i++) cv.px(cx + ir * 0.34 + i, cy + iy * 0.42, mixC(I[2], '#ffffff', 0.7)); }
  if (o.lash) for (let k = 1; k <= 3; k++) { cv.px(X + s * (RX + k * 0.9), Y - RY * (0.42 - lid * 0.8) - tilt * s * RY - k * 0.9, rim); }
}
// 1ドットの 点の あつまり（もよう・はなの あな など）
export function dot(cv, x, y, rx, ry, col, rot = 0) {
  if (!cv.free) { cv.part({ ol: 'none', cast: false }); }
  const z = cv.tr(1), X = cv.tx(x) * 4, Y = cv.ty(y) * 4, RX = rx * 4 * z, RY = ry * 4 * z, c = Math.cos(rot), s = Math.sin(rot), e = Math.max(RX, RY);
  for (let j = Math.floor(Y - e); j <= Y + e; j++) for (let i = Math.floor(X - e); i <= X + e; i++) {
    const dx = i + 0.5 - X, dy = j + 0.5 - Y, u = (dx * c + dy * s) / RX, v = (-dx * s + dy * c) / RY;
    if (u * u + v * v <= 1) cv.px(i, j, col);
  }
}
// ほそい 線（ドット）。t … ふとさ（ドット）
export function ink(cv, pts, col = INK, t = 1) {
  cv.part({ ol: 'none', cast: false });
  for (let i = 0; i + 1 < pts.length; i++) {
    const x0 = cv.tx(pts[i][0]) * 4, y0 = cv.ty(pts[i][1]) * 4, x1 = cv.tx(pts[i + 1][0]) * 4, y1 = cv.ty(pts[i + 1][1]) * 4;
    for (let k = 0; k < t; k++) cv.line(x0 - 0.5, y0 - 0.5 + k, x1 - 0.5, y1 - 0.5 + k, col);
  }
}

// ───────────── つばさ ─────────────
// 鳥の つばさ: root … かたの つけね、a … 腕の むき（ラジアン）、len … ながさ、side … 1: みぎへ / -1: ひだりへ
//   o: m（おおばね）, m2（なかの はね）, m3（うえの こまかい はね）, tip（さきの 色）, fold（0 … ひろげる / 1 … たたむ）, bias
export function wing(cv, root, a, len, side, o) {
  const P = (d, ang) => [Math.cos(ang) * d * side, Math.sin(ang) * d];
  const fold = o.fold || 0, b = o.bias || 0;
  const el = [root[0] + P(len * 0.34, a)[0], root[1] + P(len * 0.34, a)[1]];            // ひじ
  const wr = [el[0] + P(len * 0.32, a + 0.12)[0], el[1] + P(len * 0.32, a + 0.12)[1]];     // 手くび
  const n = o.n || 7, back = a + (o.sweep ?? 1.45) - fold * 0.5;
  // おおばね: 手くび → ひじの じゅんに うしろへ。さき（そと）ほど ながい
  const row = (cnt, L0, L1, m, w, a0, a1, from, to, bias, tip) => {
    for (let i = cnt - 1; i >= 0; i--) {
      const u = cnt < 2 ? 0 : i / (cnt - 1);
      const p = [mix(from[0], to[0], u), mix(from[1], to[1], u)];
      const ang = mix(a0, a1, Math.pow(u, 0.8)), L = mix(L0, L1, u);
      const mid = P(L * 0.55, ang - 0.16), end = P(L, ang);
      const q0 = [p[0] + mid[0], p[1] + mid[1]], q1 = [p[0] + end[0], p[1] + end[1]];
      const id = cv.part({ ol: 'line', cast: i % 2 === 0, lc: o.lc });
      cv.stroke([p, [mix(p[0], q0[0], 0.6), mix(p[1], q0[1], 0.6)], q0, [mix(q0[0], q1[0], 0.7), mix(q0[1], q1[1], 0.7)], q1], [w * 0.6, w, w * 1.05, w * 0.8, w * 0.25], m, { bias: b + bias });
      if (tip) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([[mix(q0[0], q1[0], 0.45), mix(q0[1], q1[1], 0.45)], q1], [w * 1.2, w], tip, { bias: b + bias }); }
      cv.crease([p, q0, q1], 0.13, -0.3, { parts: [id] });
    }
  };
  row(n, len * 0.62, len * 0.4, o.m, len * 0.062, a + 0.14, back, wr, root, 0, o.tip);
  row(Math.max(4, n - 1), len * 0.4, len * 0.27, o.m2 || o.m, len * 0.06, a + 0.2, back, wr, root, 0.06);
  // 腕（こまかい はね）
  const id = cv.part({ ol: 'line', cast: true, lc: o.lc });
  cv.stroke([root, el, wr, [wr[0] + P(len * 0.1, a + 0.1)[0], wr[1] + P(len * 0.1, a + 0.1)[1]]], [len * 0.085, len * 0.088, len * 0.07, len * 0.03], o.m3 || o.m2 || o.m, { bias: b });
  for (const u of [0.2, 0.42, 0.64, 0.86]) {
    const p = u < 0.5 ? [mix(root[0], el[0], u * 2), mix(root[1], el[1], u * 2)] : [mix(el[0], wr[0], u * 2 - 1), mix(el[1], wr[1], u * 2 - 1)];
    const q = P(len * 0.09, back - 0.2);
    cv.crease([[p[0] - q[0] * 0.2, p[1] - q[1] * 0.2], [p[0] + q[0], p[1] + q[1]]], 0.14, -0.35, { parts: [id] });
  }
  return { el, wr };
}
// 竜の つばさ（ほね と まく）: tips … ゆびの さき（そと → うち）
export function batWing(cv, root, el, wr, tips, o) {
  const b = o.bias || 0;
  const pts = [root, el, wr];
  tips.forEach((p, i) => {
    pts.push(p);
    const q = tips[i + 1] || o.end || root;
    // ゆびの さきの 間は うちへ くぼむ
    const m = [mix(p[0], q[0], 0.5), mix(p[1], q[1], 0.5)];
    pts.push([mix(m[0], wr[0], o.dip ?? 0.24), mix(m[1], wr[1], o.dip ?? 0.24)]);
  });
  if (o.end) pts.push(o.end);
  const id = cv.part({ ol: 'line', cast: true });
  cv.poly(pts, o.web, { n: 'sphere', cx: 0.55, bias: b });
  // まくの ひだ
  tips.forEach((p, i) => {
    const q = tips[i + 1] || o.end || root;
    const m = [mix(p[0], q[0], 0.5), mix(p[1], q[1], 0.5)];
    cv.crease([[mix(m[0], wr[0], 0.3), mix(m[1], wr[1], 0.3)], [mix(m[0], wr[0], 0.85), mix(m[1], wr[1], 0.85)]], 0.5, -0.26, { parts: [id] });
    cv.crease([[mix(p[0], wr[0], 0.12) + 0.5, mix(p[1], wr[1], 0.12) + 0.4], [mix(p[0], wr[0], 0.9) + 0.4, mix(p[1], wr[1], 0.9) + 0.4]], 0.3, 0.3, { parts: [id] });
  });
  for (let i = tips.length - 1; i >= 0; i--) {
    cv.part({ ol: 'soft', cast: false });
    const p = tips[i], m = [mix(wr[0], p[0], 0.5) + (o.bow || 0), mix(wr[1], p[1], 0.5) - 0.5];
    cv.lock(wr, m, p, 0.62, 0.22, o.bone, { bias: b });
  }
  cv.part({ ol: 'line', cast: true });
  cv.stroke([root, el, wr], [1.5, 1.05, 0.85], o.bone, { bias: b });
  if (o.claw) { cv.part({ ol: 'line' }); cv.lock(wr, [wr[0] + 0.2, wr[1] - 1.2], [wr[0] - (o.cs || 0) * 1.4, wr[1] - 2.3], 0.7, 0.15, o.claw); }
  return id;
}

// ───────────── うろこ ─────────────
// 部品の うえに、かさなった うろこの 線（弓なり）。gx・gy … 間（マス）
export function scales(cv, id, x0, y0, x1, y1, o = {}) {
  const g = o.gap || 1.7, h = o.h || 1.25, d = o.d ?? 0.3;
  let j = 0;
  for (let y = y0; y <= y1; y += h, j++) for (let x = x0 + (j % 2 ? g / 2 : 0); x <= x1; x += g) {
    if (o.skip?.(x, y)) continue;
    cv.crease([[x - g * 0.46, y - 0.32], [x - g * 0.22, y + 0.26], [x + g * 0.22, y + 0.26], [x + g * 0.46, y - 0.32]], 0.12, -d, { parts: [id] });
    cv.crease([[x - 0.2, y - 0.2], [x + 0.2, y - 0.2]], 0.12, d * 0.6, { parts: [id] });
  }
}
// 毛なみ: みじかい すじ。pts … [x, y, むき(ラジアン), ながさ]
export function fur(cv, id, list, d = 0.3) {
  for (const [x, y, a, l = 1.6] of list) {
    const ex = Math.cos(a) * l, ey = Math.sin(a) * l;
    cv.crease([[x, y], [x + ex * 0.5 + ey * 0.1, y + ey * 0.5 - ex * 0.1], [x + ex, y + ey]], 0.14, -d, { parts: [id] });
  }
}
// 毛ばだった ふち: なめらかな 線の そとがわに とんがりを 足した かたち（amp … 高さ、n … かず）
export function tufted(pts, amp, gap, bend = 0.35) {
  const out = [];
  let area = 0;
  const N = pts.length;
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1]; }
  const sg = area > 0 ? 1 : -1;
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const a = pts[i], b = pts[(i + 1) % N], ex = b[0] - a[0], ey = b[1] - a[1], L = Math.hypot(ex, ey) || 1e-3;
    out.push(a);
    acc += L;
    if (acc >= gap) {
      acc = 0;
      const nx = (ey / L) * sg, ny = (-ex / L) * sg;
      // 毛は 下・うしろへ ながれる
      const A = typeof amp === 'function' ? amp(a[0], a[1], nx, ny) : amp;
      if (A > 0.05) out.push([mix(a[0], b[0], 0.6) + nx * A + ex / L * A * bend, mix(a[1], b[1], 0.6) + ny * A + ey / L * A * bend], [mix(a[0], b[0], 0.7), mix(a[1], b[1], 0.7)]);
    }
  }
  return out;
}

// ───────────── ひかり・けむり（すきとおった 層） ─────────────
export class Glow {
  constructor([w, h] = [VW, VH], off = [0, 0]) { this.X = VX + off[0]; this.Y = VY + off[1]; this.w = w * 4; this.h = h * 4; this.p = new Float32Array(this.w * this.h * 4); this.any = false; }
  put(ix, iy, r, g, b, a) {
    if (ix < 0 || iy < 0 || ix >= this.w || iy >= this.h || a <= 0) return;
    this.any = true;
    const i = (iy * this.w + ix) * 4, p = this.p, k = 1 - a;
    p[i] = p[i] * k + r * a; p[i + 1] = p[i + 1] * k + g * a; p[i + 2] = p[i + 2] * k + b * a; p[i + 3] = p[i + 3] * k + a;
  }
  // soft … ふちが うすく なる
  ell(x, y, rx, ry, col, a = 0.5, soft = false) {
    const c = hex(col), X = (x + this.X) * 4, Y = (y + this.Y) * 4, RX = rx * 4, RY = ry * 4;
    for (let j = Math.floor(Y - RY); j <= Y + RY; j++) for (let i = Math.floor(X - RX); i <= X + RX; i++) {
      const u = (i + 0.5 - X) / RX, v = (j + 0.5 - Y) / RY, d = u * u + v * v;
      if (d <= 1) this.put(i, j, (c >> 16) & 255, (c >> 8) & 255, c & 255, soft ? a * (d < 0.3 ? 1 : d < 0.6 ? 0.66 : 0.33) : a);
    }
  }
  line(pts, col, a = 0.8, t = 1) {
    const c = hex(col);
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, ay] = pts[k], [bx, by] = pts[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 4));
      for (let i = 0; i < n; i++) {
        const X = Math.floor((mix(ax, bx, i / n) + this.X) * 4), Y = Math.floor((mix(ay, by, i / n) + this.Y) * 4);
        for (let q = 0; q < t; q++) for (let r = 0; r < t; r++) this.put(X + q, Y + r, (c >> 16) & 255, (c >> 8) & 255, c & 255, a);
      }
    }
  }
  // 4つの さきの 星（r … 大きさ）
  star(x, y, r, col, a = 0.95, core = '#ffffff') {
    const X = Math.round((x + this.X) * 4), Y = Math.round((y + this.Y) * 4), R = Math.max(1, Math.round(r * 4)), c = hex(col), w = hex(core);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) {
      const q = Math.sqrt(Math.abs(i) / R) + Math.sqrt(Math.abs(j) / R);
      if (q > 1.02) continue;
      const k = Math.abs(i) + Math.abs(j) <= R * 0.3 ? w : c;
      this.put(X + i, Y + j, (k >> 16) & 255, (k >> 8) & 255, k & 255, a);
    }
  }
  // ぎざぎざの いなずま
  bolt(pts, col = '#ffe95a', a = 1) { this.line(pts.map(([x, y]) => [x - 0.5, y - 0.25]), mixC(col, '#8a5a10', 0.4), a * 0.85, 5); this.line(pts.map(([x, y]) => [x - 0.25, y]), col, a, 3); this.line(pts, '#ffffff', a, 2); }
  // base（りんかくまで できた 絵）の 上（over）か 下に かさねる。base が なければ これだけ
  onto(base, over) {
    if (!this.any) return base;
    const mine = this.done();
    if (!base) return mine;
    const a = over ? base.rgba : mine.rgba, b = over ? mine.rgba : base.rgba; // a の 上に b
    for (let i = 0; i < a.length; i += 4) {
      const k = b[i + 3];
      if (!k) continue;
      if (k === 255 || !a[i + 3]) { a[i] = b[i]; a[i + 1] = b[i + 1]; a[i + 2] = b[i + 2]; a[i + 3] = k; continue; }
      const u = k / 255, v = (a[i + 3] / 255) * (1 - u), t = u + v;
      a[i] = (b[i] * u + a[i] * v) / t; a[i + 1] = (b[i + 1] * u + a[i + 1] * v) / t; a[i + 2] = (b[i + 2] * u + a[i + 2] * v) / t; a[i + 3] = t * 255;
    }
    return { ...base, rgba: a };
  }
  done() {
    if (!this.any) return null;
    const { w, h, p } = this, rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h * 4; i += 4) { const a = p[i + 3]; if (a > 0) { rgba[i] = p[i] / a; rgba[i + 1] = p[i + 1] / a; rgba[i + 2] = p[i + 2] / a; rgba[i + 3] = a * 255; } }
    return { w, h, res: 8, rgba };
  }
}

// ───────────── くら・手づな など ─────────────
// よこの くら: x … まんなか、y … せなかの 高さ。o: pad（しきもの）, seat, trim（ふち）, gem, w・h
export function saddleSide(cv, x, y, o) {
  const w = o.w || 7.5, h = o.h || 8.5;
  const id = cv.part({ ol: 'line' });
  const P = shape([[x - w, y - 1.2], [x, y - 0.6], [x + w, y - 1.4], [x + w + 0.4, y + h * 0.5], [x + w - 1.2, y + h], [x, y + h + 0.5], [x - w + 0.8, y + h], [x - w - 0.4, y + h * 0.45]], 4);
  cv.poly(P, o.pad, { cy: 0.5, cx: 0.5 });
  if (o.trim) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke([...P, P[0]], 0.62, o.trim, { n: [-0.15, -0.35] }); }
  o.mark?.(x, y + h * 0.5, id);
  // はらおび
  if (o.girth) { cv.part({ ol: 'line', cast: false }); cv.stroke([[x - 1, y + h], [x - 0.6, y + h + 4.2]], 0.7, o.girth, { n: [-0.2, 0] }); }
  const sid = cv.part({ ol: 'line' });
  cv.poly(shape([[x - 6.4, y - 3], [x - 4.6, y - 2.2], [x, y - 1.6], [x + 4, y - 2.4], [x + 6.4, y - 3.8], [x + 6.6, y - 1.4], [x + 4, y + 1.6], [x, y + 2.2], [x - 4.6, y + 1.2]], 4), o.seat, { n: 'sphere' });
  cv.crease([[x - 5, y + 0.4], [x, y + 1.1], [x + 5, y - 0.2]], 0.2, -0.4, { parts: [sid] });
  // あぶみ
  if (o.stirrup !== false) {
    cv.part({ ol: 'line', cast: true });
    cv.stroke([[x - 0.6, y + 1.4], [x - 1, y + 6.4]], 0.48, o.strap || o.seat, { n: [-0.3, 0] });
    cv.part({ ol: 'line', cast: false });
    cv.stroke([[x - 2.2, y + 9], [x - 2, y + 7], [x - 1, y + 6.2], [x, y + 7], [x + 0.2, y + 9], [x - 2.2, y + 9]], 0.36, o.metal || tone('steel'));
  }
  return id;
}

// けものの 鼻先・口は それぞれの ファイルで
export const outlineHex = OUTLINE;

// ───────────── かざり ─────────────
// 五つの かどの 星
export const starPts = (x, y, r, q = 0.45, rot = 0) => Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + rot + (i * Math.PI) / 5, R = i % 2 ? r * q : r; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; });
// きずなの 紋章: たての 中に 星
export function crest(cv, x, y, s, field, rim = tone('gold'), star = tone('gold')) {
  const P = (k) => [[-1.7, -1.9], [0, -2.4], [1.7, -1.9], [1.7, 0.3], [0, 2.4], [-1.7, 0.3]].map(([a, b]) => [x + a * s * k, y + b * s * k]);
  cv.part({ ol: 'line' });
  cv.poly(P(1), rim, { n: 'bevel', bw: 0.5 * s });
  cv.part({ ol: 'none', cast: false });
  cv.poly(P(0.74), field, { n: [-0.15, -0.25] });
  cv.part({ ol: 'none', cast: false });
  cv.poly(starPts(x, y - 0.1 * s, 1.15 * s), star, { n: [-0.3, -0.5] });
}
// ふさ（ひも と たれ）
export function tassel(cv, x, y, len, m, knot = m, sway = 0) {
  for (const k of [-0.5, 0.5, 0]) lock(cv, [x + k * 0.4, y + 0.6], [x + k * 1.6 + sway * 0.4, y + len * 0.6], [x + k * 2.2 + sway, y + len], 0.9, m, { tip: 0.45, ol: k ? 'line' : 'soft', cast: false });
  cv.part({ ol: 'line', cast: false });
  cv.ell(x, y + 0.4, 0.95, 0.9, knot);
}
// 足もとの 光の つぶ（空を とぶ 馬など）
export function motes(g, S, w, y, cols, n = 6, r = 0.95) {
  for (let i = 0; i < n; i++) {
    const p = (S.t + i * 0.37) % 1, x = ((i * 0.618 + 0.1) % 1) * w + p * 3;
    g.star(x, y + ((i * 5) % 6) - 1 + p * 1.5, r * Math.sin(p * Math.PI) * (i % 3 ? 0.75 : 1.2) + 0.2, cols[i % cols.length], 0.95);
  }
}

// ───────────── くも ─────────────
// 上は もくもく、下は たいらな 雲。list … [x, y, はんけい]、base … 下の はし
export function cloudBank(cv, list, base, m) {
  const x0 = Math.min(...list.map(([x, , r]) => x - r)), x1 = Math.max(...list.map(([x, , r]) => x + r)), up = [];
  for (let x = x0; x <= x1 + 0.01; x += 0.4) { let y = base - 1.1; for (const [a, b, r] of list) { const d = x - a; if (Math.abs(d) < r) y = Math.min(y, b - Math.sqrt(r * r - d * d) * 0.86); } up.push([x, y]); }
  const id = cv.part({ ol: 'line', cast: false });
  cv.poly([...up, [x1 + 0.4, base - 0.9], [x1 - 1.2, base], [x0 + 1.2, base], [x0 - 0.4, base - 0.9]], m, { n: [0.1, 0.42] });
  const ids = [id];
  for (const [x, y, r] of list) { cv.part({ ol: 'none', clip: ids.slice(), cast: false }); ids.push(cv.cur); cv.ell(x, y - r * 0.12, r * 0.95, r * 0.78, m, { bulge: 0.7, bias: 0.04 }); }
  for (const [x, y, r] of list) cv.crease(arc(x, y, r * 0.9, r * 0.74, 20, 80, 6), 0.3, -0.22, { parts: ids });
}
