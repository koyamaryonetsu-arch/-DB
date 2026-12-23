// 魔物の ほねぐみ: 4本足（よこむき・ひだりむき）と けものの 頭。色・毛・かざりは 1ぴきずつ
import { shape, at, curve, lock, eye, ink, dot, tufted, spike, fang, mouthIn, tongue, claw as clawM, ouch, mix, clamp, INK, M6 } from './mon-fine-kit.js';
import { knee } from './vehicle-fine-kit.js';

export const softWhite = M6(['#6a688c', '#a2a6c8', '#d0d6ea', '#f0f3fb', '#ffffff', '#ffffff'], '#4c4870', [-0.46, -0.16, 0.14, 0.48, 0.9]);
// 太さの かわる 体の ぼう（しっぽ・くび）: pts を なめらかに つなぐ
export function tube(cv, pts, rs, m, o = {}) {
  const P = curve(pts, o.n || 5), n = P.length - 1;
  const R = P.map((_, i) => { const u = (i / n) * (rs.length - 1), k = Math.min(rs.length - 2, Math.floor(u)); return mix(rs[k], rs[k + 1], u - k); });
  if (o.part !== false) cv.part({ ol: o.ol || 'line', root: o.root, cast: o.cast });
  if (!o.amp) { cv.stroke(P, R, m, { lw: o.lw ?? 0.95, bias: o.bias || 0 }); return { P, R, id: cv.cur }; }
  const up = [], dn = [];
  P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; up.push([p[0] + nx * R[i], p[1] + ny * R[i]]); dn.unshift([p[0] - nx * R[i], p[1] - ny * R[i]]); });
  cv.poly(tufted([...up, ...dn], o.amp, o.gap || 3, o.bend ?? 0.7), m, { n: 'sphere', cx: 0.85, bias: o.bias || 0 });
  return { P, R, id: cv.cur };
}
// しま（りょうはしが とがる）
export function stripe(cv, id, pts, r, m) {
  const P = curve(pts, 5), n = P.length - 1;
  cv.part({ ol: 'none', clip: id, cast: false });
  cv.stroke(P, P.map((_, i) => Math.max(0.2, r * Math.pow(Math.sin(Math.PI * clamp(i / n * 0.9 + 0.07)), 0.8))), m);
}

// けものの 足: もも → すね → まるい 足さき（ゆび 3本・つめ）。d … つまさきの むき
export function pawLeg(cv, hip, foot, o) {
  const d = -1, r = o.r, w = o.pw, h = w * 0.86, b = o.bias || 0, up = foot[1] < -4 ? 0.5 : 0;
  const ank = [foot[0] + w * 0.42, foot[1] - h * 0.9], kn = knee(hip, ank, o.l[0], o.l[1], o.bend);
  const id = cv.part({ ol: o.ol || 'line', root: true, cast: o.cast });
  cv.stroke([hip, [mix(hip[0], kn[0], 0.55), mix(hip[1], kn[1], 0.55)], kn], [r[0], mix(r[0], r[1], 0.55), r[1]], o.m, { bias: b });
  cv.stroke([kn, ank], [r[1], r[2]], o.m, { bias: b });
  const F = at(foot[0], foot[1], -up);
  const pid = cv.part({ ol: 'soft', cast: false });
  cv.poly(shape(F.all([[w * 0.86, -h * 0.9], [-w * 0.1, -h * 1.08], [-w * 0.92, -h * 0.72], [-w * 1.06, -h * 0.2], [-w * 0.7, 0], [w * 0.7, 0], [w * 0.98, -h * 0.4]]), 4), o.paw || o.m, { n: 'sphere', bias: b });
  for (const k of [-0.62, -0.12]) cv.crease(F.all([[w * k, -h * 0.5], [w * (k - 0.06), -h * 0.04]]), 0.32, -0.5, { parts: [pid] });
  if (o.claw) for (const k of [-0.98, -0.5, 0.02]) { cv.part({ ol: 'line', cast: false }); cv.poly(F.all([[w * k - 0.9, -h * 0.26], [w * k + 0.9, -h * 0.26], [w * k + d * 1.3, h * 0.08]]), o.claw, { n: [-0.3, -0.4] }); }
  return { kn, ank, id };
}

// ひづめの 足（ひざ・くるぶし・ひづめ）
export function hoof(cv, hip, foot, o) {
  const ank = [foot[0] + 1.6 + (o.lift || 0) * 2, foot[1] - 6], kn = knee(hip, ank, o.l[0], o.l[1], o.bend), r = o.r, b = o.bias || 0;
  const id = cv.part({ ol: o.ol || 'line', root: true, cast: o.cast });
  cv.stroke([hip, [mix(hip[0], kn[0], 0.55), mix(hip[1], kn[1], 0.55)], kn], [r[0], mix(r[0], r[1], 0.62), r[1]], o.m, { bias: b });
  cv.stroke([kn, [mix(kn[0], ank[0], 0.5), mix(kn[1], ank[1], 0.5)], ank], [r[1] * 0.95, r[2] * 0.86, r[2]], o.m, { bias: b });
  cv.stroke([ank, [foot[0] + 0.3, foot[1] - 3.4]], [r[2], r[2] * 1.02], o.m, { bias: b });
  cv.part({ ol: 'line', cast: false });
  const w = o.hw || 3.4, H = at(foot[0], foot[1], (o.lift || 0) * 0.5);
  cv.poly(H.all([[-w * 0.7, -4.2], [w * 0.74, -4.2], [w, 0], [-w * 1.15, 0]]), o.hoof, { cy: 0.5, bias: b });
  return { kn, ank, id };
}

// ───────────── けものの 頭（ひだりむき） ─────────────
// 原点 = ほおの まんなか。半径 約 11。h: m, far, muz（口もと）, snout（鼻の ながさ 4〜14）, ruff・ruffAmp, ear:{h, w, tip, in}, nose, iris, pupil, lid, tilt, ew・eh（目）, fang, saber, marks(cv,T,id), brow
export function beastHead(cv, T, S, h) {
  const s = T.s, L = h.snout ?? 10, m = h.m, op = Math.max(h.open || 0, S.open), P = (l) => T.all(l), E = h.ear || {};
  const ear = (dx, mt, k, near) => {
    if (h.ear === null) return;
    const H = E.h || 13, w = E.w || 5, back = S.hurt * 5 + S.hit * 2.4 + S.down * 5, q = k * 0.9;
    const id = cv.part({ ol: 'line' });
    if (E.round) { const p = T([dx + 5, -13]); cv.ell(p[0], p[1], w * s, w * s, mt); if (near) { cv.part({ ol: 'soft', clip: id, cast: false }); const r = T([dx + 4.4, -12.4]); cv.ell(r[0], r[1], w * 0.58 * s, w * 0.6 * s, E.in, { bias: -0.1 }); } return; }
    const tip = [dx + 5 + back + q, -8 - H + back * 0.6];
    cv.poly(P(shape([[dx - w * 0.75, -7.4], [mix(dx - w * 0.6, tip[0], 0.55) - 0.8, mix(-8, tip[1], 0.55)], tip, [dx + w * 1.05 + back * 0.5 + 2, -8 - H * 0.42], [dx + w * 1.2 + 1, -4]], 3)), mt, { n: 'sphere' });
    if (E.tip) { cv.part({ ol: 'none', clip: id, cast: false }); const p = T(tip); cv.ell(p[0], p[1], H * 0.42 * s, H * 0.42 * s, E.tip); }
    if (near) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(P(shape([[dx - w * 0.2, -7.6], [mix(dx, tip[0], 0.5) - 0.4, mix(-8, tip[1], 0.5)], [mix(dx, tip[0], 0.82), mix(-8, tip[1], 0.78)], [dx + w * 0.72 + back * 0.4, -8 - H * 0.32], [dx + w * 0.8, -5.4]], 3)), E.in, { n: [0.35, 0.1] }); }
  };
  ear(-4.6, h.far || m, S.ear2, false);
  if (h.ruff) { cv.part({ ol: 'line' }); cv.poly(P(tufted(shape([[4, -9], [12.6, -6], [16, 1.6], [14, 9.6], [7.4, 13.6], [0, 11.8], [-2, 3]], 4), (x, y) => (x > 6 || y > 9 ? h.ruffAmp ?? 2.6 : 0.2), 4.4, 0.5)), h.ruff, { n: 'sphere' }); }
  // した あご
  const J = at(...T([3, 4.6]), T.rot + 0 - op * 0.62, s);
  if (op > 0.05) { cv.part({ ol: 'line', cast: false }); cv.poly([...P([[-L - 6.6, 2.4], [2, -1], [6, 5]]), ...J.all([[-1, 5], [-L - 6, 3.4]])], mouthIn, { n: [0.1, 0.1] }); }
  if (op > 0.2) { cv.part({ ol: 'none', cast: false }); cv.poly(shape(J.all([[-L - 5, 1.6], [-L * 0.6 - 3, 0.2], [0, 1.4], [-2, 4], [-L - 3, 3.6]]), 3), tongue, { n: 'sphere' }); }
  cv.part({ ol: 'line' });
  cv.poly(shape(J.all([[-L - 6.6, 0.6], [-L - 7, 2.8], [-L - 3.6, 4.6], [-6, 5], [1, 5.4], [6, 2.4], [4, -2], [-3, 0.6]]), 4), h.jaw || h.muz, { n: 'sphere', bias: -0.06 });
  if (op > 0.2) for (const x of [-L - 4.8, -L * 0.7 - 3]) { const p = J([x, 1.2]); fang(cv, p[0], p[1], 0.8 * s, 2.6 * s, -1); }
  if (h.fang !== false && op > 0.2) for (const x of [-L - 4.6, -L * 0.72 - 3, -L * 0.4 - 2]) { const p = T([x, 3]); fang(cv, p[0], p[1], 0.9 * s, 2.8 * s, 1); }
  // うえの 頭
  const id = cv.part({ ol: 'line' }), c = T([1.4, -1.6]);
  const top = h.top || [[-L - 7.6, 2.4], [-L - 8.4, -0.6], [-L - 6, -3.6], [-L * 0.55 - 4, -4.6], [-5.4, -8.6], [-1, -12], [5, -12.4], [10.6, -8.6], [12.8, -1], [10.4, 6.6], [4.6, 9.4], [-1.6, 7.4], [-6, 4.8], [-L - 3, 4.4]];
  cv.poly(P(h.cheek ? tufted(shape(top, 4), (x, y) => (x > 3 && y > -1 ? h.cheek : 0), 4, 0.5) : shape(top, 4)), m, { n: 'sphere', sph: [c[0], c[1], 15 * s, 11.6 * s] });
  // 口もと
  const mz = cv.part({ ol: 'none', clip: id, cast: false });
  cv.poly(P(shape([[-L - 9, 5], [-L - 9, -1.4], [-L - 4, -1.6], [-L * 0.4 - 4, 0.4], [-3, 3.4], [-1.4, 8], [-5, 7]], 3)), h.muz, { n: 'sphere' });
  h.marks?.(cv, T, id);
  ink(cv, P(curve([[-L - 6.8, 3.8], [-L - 3.4, 4.6], [-L * 0.4 - 3, 4.2], [-3.4, 4.4], [-1.6, 2.8 - (h.smirk || 0)]], 4)), h.line || INK, 2);
  if (h.saber) for (const [x, k] of [[-L - 4.4, 1], [-L * 0.5 - 4, 0.8]]) { const p = T([x, 3.2]); lock(cv, p, [p[0] - 0.4 * s, p[1] + h.saber * 0.55 * k * s], [p[0] + 1.4 * s, p[1] + h.saber * k * s], 1.5 * s, clawM, { tip: 0.2, root: false, ol: 'line' }); }
  // 鼻
  if (h.nose !== null) { cv.part({ ol: 'line', cast: false }); const p = T([-L - 7.2, -1.8]); cv.ell(p[0], p[1], 2.4 * s, 1.9 * s, h.nose || M6(['#120c18', '#1e1626', '#2e2438', '#4a3c56', '#7a6a88', '#d8d0e0']), { rot: -0.2 }); }
  void mz;
  // 目
  const ew = (h.ew || 6.4) * s, eh = (h.eh || 6.6) * s, p = T([-3.6, -3]);
  if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], ew * 0.42, 1, h.line || INK, 3); } else {
    eye(cv, p[0], p[1], ew, eh, { side: 1, iris: h.iris, lid: S.wind || S.hit ? Math.max(0.24, h.lid ?? 0.2) : h.lid ?? 0.2, tilt: (h.tilt ?? 0.16) + (S.wind || S.hit ? 0.06 : 0), pupil: h.pupil || 'slit', pr: h.pr ?? 0.55, shut: S.shut, look: [-0.35, 0], ir: 0.86, bold: true, white: h.white });
  }
  if (h.brow) { cv.part({ ol: 'none', cast: false }); const b = P(curve([[-9, -6.4], [-4.6, -9], [1, -9.4]], 5)); cv.stroke(b, b.map((_, i) => (0.5 + 0.7 * Math.sin(Math.PI * i / (b.length - 1))) * s), h.brow); }
  ear(1.6, m, S.ear, true);
  if (h.whisker) for (const k of [0, 1]) ink(cv, P(curve([[-L * 0.5 - 2, 2 + k * 1.4], [1, 3 + k * 2.4], [6.4, 1.6 + k * 4]], 4)), h.whisker);
}

// ───────────── 4本足 ─────────────
// 肩 (-15,-31)・こし (18,-31)、せなか y = -41、じめん 0。s … ぜんたいの 大きさ
//  o: s, x, m, far, belly, paw, claw, legF・legB（l, r, pw）, amp（毛ばだち）, head:{x,y,s,h}, neck:{m,amp}, tail(cv,K,S), body(cv,K,S,ids), back(cv,K,S)（むこうがわ）, over
export function quad(o) {
  const s = o.s || 1;
  return (cv, S) => {
    const low = S.wind * 4.4 + S.hurt * 2 + S.down * 17 - S.hit * 3 - S.breath * 0.55, fw = -S.hit * 6 + S.wind * 4 + S.hurt * 3.4, ox = o.x || 0;
    const rot = S.wind * -0.07 + S.hit * 0.13 + S.hurt * 0.05; // 前が さがる／あがる
    const K = at(ox + fw * s, -31 * s + low * s, rot, s), B = (l) => K.all(l.map(([x, y]) => [x, y + 31]));
    const Gp = (x, y = 0) => [ox + x * s, y * s];
    const lf = o.legF || { l: [12.6, 11.6], r: [7, 4.2, 3.5], pw: 5.4 }, lb = o.legB || { l: [14, 13], r: [9, 4.6, 3.5], pw: 5.6 };
    const sc = (l) => ({ l: l.l.map((v) => v * s), r: l.r.map((v) => v * s), pw: l.pw * s });
    const LF = { ...sc(lf), bend: o.bendF ?? 1 }, LB = { ...sc(lb), bend: -1 };
    const near = { m: o.m, paw: o.paw, claw: o.claw }, far = { m: o.far, paw: o.pawFar || o.far, claw: o.claw, bias: -0.1 };
    const leg = o.leg || pawLeg;
    const dn = S.down, st = (x, y) => (dn ? [x, 0] : [x, y]);
    // むこうがわ
    const HD = o.head || {}, hx = (HD.x ?? -31), hy = (HD.y ?? -49), nod = S.breath * 0.5 + S.hurt * 4 + dn * 12 + S.wind * 3 - S.hit * 2;
    const T = at(...K([hx, hy + 31 + nod]), (HD.rot || 0) + rot * 0.4 - S.hurt * 0.12 + S.hit * 0.04 - S.wind * 0.12 + dn * -0.1, (HD.s || 1) * s);
    o.back?.(cv, K, S, T);
    o.tail?.(cv, K, S);
    leg(cv, K([-9, 6]), Gp(...st(-7 - dn * 13 - S.hit * 10, -S.hit * 6)), { ...LF, ...far });
    leg(cv, K([23, 3]), Gp(...st(27 - S.hit * -4, 0)), { ...LB, ...far });
    // 体
    const line = o.outline || [[-26, -35], [-26, -27], [-20, -18.6], [-8, -17], [6, -20], [16, -21.6], [27, -22], [31, -31], [28, -40], [18, -42.6], [4, -40.6], [-8, -42], [-18, -46], [-25, -43]];
    const id = cv.part({ ol: 'line' }), P = shape(B(line), 5), c = K([2, 0]);
    cv.poly(o.amp ? tufted(P, (x, y, nx, ny) => (typeof o.amp === 'function' ? o.amp(x, y, nx, ny) : o.amp), o.gap || 3.4) : P, o.m, { n: 'sphere', sph: [c[0], c[1], 32 * s, 15 * s], cx: 0.95 });
    const all = [id];
    if (o.belly) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(B([[-27, -30], [-19, -26], [-4, -23.6], [12, -25], [22, -24], [20, -14], [-22, -12]]), 4), o.belly, { cy: 0.6, bias: -0.05 }); all.push(cv.cur); }
    cv.part({ ol: 'none', clip: all.slice(), cast: false }); cv.ell(...K([20, 1]), 11.4 * s, 12.6 * s, o.m, { bulge: 0.74 }); all.push(cv.cur);
    cv.part({ ol: 'none', clip: all.slice(), cast: false }); cv.ell(...K([-15, 0]), 10 * s, 13 * s, o.m, { bulge: 0.74, rot: 0.15 }); all.push(cv.cur);
    for (const l of [[[-5, -7], [-4, 2], [-8, 10]], [[9.4, -6], [8.4, 2], [12, 9]]]) cv.crease(K.all(l), 0.8 * s, -0.18, { parts: all });
    o.body?.(cv, K, S, all);
    const a = leg(cv, K([-15, 5]), Gp(...st(-17 - dn * 14 - S.hit * 13, -S.hit * 13)), { ...LF, ...near, ol: 'soft' });
    const b = leg(cv, K([20, 2.4]), Gp(...st(21 + S.hit * 5, 0)), { ...LB, ...near, ol: 'soft' });
    o.legs?.(cv, K, S, a, b);
    // くび → 頭
    if (o.neck) { const n = T([5, 3]), N = o.neck; tube(cv, [K([-13, -3]), K([-20, -10]), n], (N.r || [13, 11.5, 9.5]).map((v) => v * s), N.m || o.m, { amp: N.amp, gap: N.gap || 3.4, bend: 0.5, ol: 'soft', root: true }); N.over?.(cv, K, S, T, cv.cur); }
    HD.pre?.(cv, T, S);
    if (HD.h) beastHead(cv, T, S, HD.h); else HD.paint?.(cv, T, S);
    HD.post?.(cv, T, S);
    o.over?.(cv, K, S, T);
  };
}
export { spike, dot };
