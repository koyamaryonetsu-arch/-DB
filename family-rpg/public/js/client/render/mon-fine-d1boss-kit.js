// 第139回 D1 ボスの どうぐ: 今の 絵の わりあい（0〜1）の 場所を そのまま つかう ざひょう・岩・溶岩・人の 顔・マント など
//   大きい 絵は scaled(…, u / 2) で まるごと 縮める（mon-fine-d2-kit.js）。中では どれも 1ドット = 2マス
import { M6, shape, curve, at, lock, eye, ink, dot, mix, clamp, INK, fang, ouch, mouthIn, tongue } from './mon-fine-kit.js';
import { body, lump, limb, slab, facet, grain, rnd, crack, pits, scaled, scaledFx } from './mon-fine-d2-kit.js';

// わりあい → マス。U … 体の うごき（body）。P(x, y)・P.a([[x, y]…])・P.m(s) … 左右 はんてん（s = 1 / -1、x は まんなかから）
export function norm(w, h, U) {
  const P = (x, y) => U((x - 0.5) * 2 * w, (y - 1) * 2 * h);
  P.a = (l) => l.map(([x, y]) => P(x, y));
  P.m = (s) => { const Q = (x, y) => P(0.5 + s * x, y); Q.a = (l) => l.map(([x, y]) => Q(x, y)); return Q; };
  return P;
}
// つえなどの 下の はし: L まで（じめんより 下へ 出ない）
export const reach = (T, L, lim = -4) => { let l = L; while (l > 4 && T([0, l])[1] > lim) l -= 1; return l; };
export const still = (x, y) => [x, y];
// ボス 1ぴき。u … 1ドットの マス（小さいほど 軽い）、fx … 上の 光、un … うしろの 光
export const boss = (size, u, kind, pad, paint, fx, un) => ({ size, u, pad, kind, paint: scaled(paint, u / 2), ...(fx ? { over: scaledFx(fx, u / 2) } : {}), ...(un ? { under: scaledFx(un, u / 2) } : {}) });

// ───────────── 岩 ─────────────
// まるい 岩: ざらざら・けずれた 面・あな・ひび。o: seed, chips（面の かず）, pits, cracks, k（縮める ばい）, U
export function rock(cv, pts, m, o = {}) {
  const S = o.raw ? pts : shape(pts, o.k0 || 4), xs = S.map((p) => p[0]), ys = S.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2, R = rnd(o.seed || 1);
  const id = lump(cv, S, m, { raw: true, ol: o.ol, bias: o.bias, sph: o.sph, cast: o.cast, tex: grain(o.seed || 1, o.g ?? 0.09, 6, o.U, o.k || 0.7) }), all = [id];
  for (let i = 0; i < (o.chips ?? 7); i++) {
    const a = R() * 6.283, d = Math.sqrt(R()) * 0.8, x = cx + Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry, r = (0.16 + R() * 0.16) * Math.min(rx, ry) * (o.cs || 1), n = 5 + Math.floor(R() * 2), q = [];
    for (let j = 0; j < n; j++) { const t = (j / n) * 6.283 + R() * 0.5; q.push([x + Math.cos(t) * r * (1 + R() * 0.7), y + Math.sin(t) * r * (0.75 + R() * 0.5)]); }
    cv.part({ ol: 'none', clip: all.slice(), cast: false }); all.push(cv.cur);
    cv.poly(q, m, { n: [Math.cos(a) * d * 0.72 + (R() - 0.5) * 0.24, Math.sin(a) * d * 0.72 + (R() - 0.5) * 0.24], bias: (o.bias || 0) + 0.02 });
    crack(cv, all, [q[0], q[1], q[2]], 0.34, 0.22);
  }
  pits(cv, all, x0, y0, x1, y1, o.pits ?? 14, (o.seed || 1) + 5, 1.3);
  for (const [l, r = 0.9] of o.cracks || []) crack(cv, all, l, r, 0.6);
  return all;
}
// 溶岩の すじ: 赤 → だいだい → 黄 → 白。ねもとが 太く さきが 細い
export const L1 = M6(['#6a0e0a', '#8c180e', '#b02414', '#cc3018', '#e04a22', '#f07038']), L2 = M6(['#d84a10', '#ee6414', '#ff7e1e', '#ff9634', '#ffb458', '#ffd890']), L3 = M6(['#ffb83c', '#ffcc50', '#ffde74', '#ffec9c', '#fff8cc', '#ffffff']);
export function lava(cv, pts, w = 2.4, o = {}) {
  const P = o.raw ? pts : curve(pts, 3), n = P.length - 1, r = (k) => P.map((_, i) => Math.max(0.3, w * k * (o.even ? 1 : 1 - 0.55 * (i / n)) * (1 + 0.2 * Math.sin(i * 2.3))));
  for (const [m, k] of [[L1, 1], [L2, 0.62], [L3, 0.26]]) { cv.part({ ol: 'none', cast: false, clip: o.clip }); cv.stroke(P, r(k), m, { n: [-0.15, -0.3] }); }
}

// ───────────── 人の 顔 ─────────────
// T … 顔の まんなか（はば 約14・高さ 約17）。o: skin, iris, brow, lip, w・h（はんぶん）, eyeY, ex, ew, eh, lid, tilt, lash, glow, blush, smile, nose
export function face(cv, T, S, o) {
  const w = o.w || 14, h = o.h || 17, s = T.s, P = (l) => T.all(l), f = o.half || [[0, -h], [w * 0.66, -h * 0.9], [w, -h * 0.36], [w * 0.97, h * 0.16], [w * 0.78, h * 0.56], [w * 0.36, h * 0.9], [0, h]];
  const c = T([-w * 0.16, -h * 0.12]), id = cv.part({ ol: 'line' });
  cv.poly(shape(P([...f, ...f.slice().reverse().filter(([x]) => x > 0.01).map(([x, y]) => [-x, y])]), 4), o.skin, { n: 'sphere', sph: [c[0], c[1], w * 1.3 * s, h * 1.24 * s] });
  if (o.blush) for (const d of [-1, 1]) cv.glaze(...T([d * w * 0.58, h * 0.24]), w * 0.26 * s, h * 0.13 * s, o.blush, 0.34, { parts: [id] });
  const ey = o.eyeY ?? -h * 0.02, ex = o.ex ?? w * 0.47, ew = o.ew ?? w * 0.52, eh = o.eh ?? h * 0.3;
  if (o.shadow) for (const d of [-1, 1]) cv.glaze(...T([d * ex, ey - eh * 0.5]), ew * 0.8 * s, eh * 0.7 * s, o.shadow, 0.42, { parts: [id] });
  for (const d of [-1, 1]) {
    const p = T([d * ex, ey]);
    if (S.hurt && !S.shut) ouch(cv, p[0], p[1], ew * 0.42 * s, d, o.ink || '#3a1420', 3);
    else eye(cv, p[0], p[1], ew * s, eh * s, { side: d, iris: o.iris, lid: (o.lid ?? 0.22) + (S.wind ? 0.06 : 0), tilt: o.tilt ?? 0.24, pupil: o.pupil || 'round', pr: o.pr ?? 0.42, ir: o.ir ?? 0.66, rim: o.ink || '#3a1420', bold: true, lash: o.lash !== false, shut: S.shut, look: [-d * 0.14, 0.08], white: o.white, pc: o.pc });
    const bw = o.browW ?? 1.1, by = ey - eh * 0.5 - (o.browUp ?? 2.6) - S.raise * 0.8 + S.hurt * -0.6;
    cv.part({ ol: 'none', cast: false }); cv.stroke(curve(P([[d * (ex - ew * 0.52), by + (o.browIn ?? 1.6) - (S.hurt ? 2.6 : 0)], [d * (ex + ew * 0.1), by - 0.6], [d * (ex + ew * 0.62), by - (o.browOut ?? 0.4)]]), 4), [bw * 1.1, bw * 1.1, bw, bw * 0.8, bw * 0.6, bw * 0.5, bw * 0.4, bw * 0.3, bw * 0.25].map((v) => v * s), o.brow, { n: [-0.2, -0.3] });
  }
  if (o.nose !== false) { cv.crease(curve(P([[0.6, h * 0.12], [1.3, h * 0.27], [-0.4, h * 0.32]]), 4), 0.42 * s, -0.3, { parts: [id] }); cv.crease(P([[-0.7, h * 0.06], [-0.5, h * 0.24]]), 0.4 * s, 0.16, { parts: [id] }); }
  const my = o.my ?? h * 0.56, mw = o.mw ?? w * 0.3, sm = S.hurt ? -0.8 : o.smile ?? 0.7;
  if (S.open > 0.5 || S.hurt) { const oh = 2.4 + S.open * 2.6; cv.part({ ol: 'line', lc: 0x3a1420, cast: false }); cv.poly(shape(P([[-mw, my - 0.4 - sm], [0, my + 0.2], [mw, my - 0.4 - sm], [mw * 0.62, my + oh * 0.7], [0, my + oh], [-mw * 0.62, my + oh * 0.7]]), 4), mouthIn, { n: [0, 0] }); cv.part({ ol: 'none', cast: false }); cv.ell(...T([0, my + oh * 0.78]), mw * 0.5 * s, oh * 0.24 * s, tongue); }
  else { cv.part({ ol: 'none', cast: false }); cv.poly(shape(P([[-mw, my - sm * 0.9], [-mw * 0.4, my - 0.9], [0, my - 0.4], [mw * 0.4, my - 0.9], [mw * 1.1, my - sm * 1.4], [mw * 0.42, my + 1.1], [0, my + 1.5], [-mw * 0.42, my + 1]]), 3), o.lip, { n: 'sphere' }); ink(cv, curve(P([[-mw, my - sm * 0.9], [0, my + 0.2], [mw * 1.14, my - sm * 1.5]]), 5), o.lipInk || '#6a1024', 2); }
  return id;
}
// 女の人の ほそい 手: p … 手のひら、a … 指の むき、s … 大きさ
export function hand(cv, p, a, m, s = 1, o = {}) {
  const T = at(p[0], p[1], a + Math.PI / 2, s, o.fx || 1);
  for (const [x, y, q, L] of o.grip ? [] : [[-3.2, -3, -0.3, 5.4], [-1.2, -4, -0.1, 7], [1, -4, 0.08, 6.8], [3, -3, 0.26, 5.4]]) { const e = [x + Math.sin(q + (o.curl || 0)) * L, y - Math.cos(q + (o.curl || 0)) * L]; limb(cv, T.all([[x, y], [(x + e[0]) / 2 + (o.curl || 0), (y + e[1]) / 2], e]), [1.35 * s, 1.25 * s, 0.7 * s], m, { ol: 'line', cast: false }); if (o.nail) dot(cv, ...T(e), 0.8 * s, 0.8 * s, o.nail); }
  const id = lump(cv, T.all([[-4, -3.6], [0, -5], [4, -3.4], [4, 1.6], [2.4, 4.6], [-2.6, 4.6], [-4, 1.6]]), m, { k: 3, cast: false });
  if (o.grip) for (const y of [-2.6, -0.4, 1.8]) crack(cv, id, T.all([[-3.8, y], [2.6, y + 0.3]]), 0.42 * s, 0.4);
  limb(cv, T.all([[3, 1.4], [5.4, -1.4], [5, -3.6]]), [1.6 * s, 1.4 * s, 0.9 * s], m, { ol: 'line', cast: false });
  return id;
}
// ぬのの ひだ: 長い 三角の 面を 明るさ ちがいで（u … 上の 線、v … 下の 線。どちらも 左 → 右）
export function pleats(cv, ids, top, bot, m, o = {}) {
  const A = Array.isArray(ids) ? ids : [ids], n = o.n || 9, R = rnd(o.seed || 3), at0 = (l, u) => { const q = u * (l.length - 1), i = Math.min(l.length - 2, Math.floor(q)); return [mix(l[i][0], l[i + 1][0], q - i), mix(l[i][1], l[i + 1][1], q - i)]; };
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5 + (R() - 0.5) * 0.4) / n, a = at0(top, u), b = at0(bot, u), g = o.w || 2.2, k = (o.d ?? 0.26) * (0.7 + R() * 0.5);
    const mid = [mix(a[0], b[0], 0.55) + (u - 0.5) * (o.bow ?? 6), mix(a[1], b[1], 0.5)], q = curve([[mix(a[0], b[0], 0.1), mix(a[1], b[1], 0.1)], mid, b], 5), N = q.length - 1;
    for (let j = 0; j < 2; j++) { const dx = j ? g * 0.9 : 0; const l = q.map(([x, y], z) => [x + dx * (0.3 + z / N), y]); cv.crease(l.slice(0, Math.ceil(N * 0.6)), g * (j ? 0.24 : 0.3), j ? k * 0.6 : -k, { parts: A }); cv.crease(l.slice(Math.floor(N * 0.4)), g * (j ? 0.34 : 0.5), j ? k * 0.6 : -k, { parts: A }); }
  }
}
export { M6, shape, curve, at, lock, eye, ink, dot, mix, clamp, INK, fang, ouch, mouthIn, tongue, body, lump, limb, slab, facet, grain, rnd, crack, pits };
