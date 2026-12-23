// 第139回 D1の 2回目: 虫と カニ
import { M6, gem6, shape, at, curve, mirror, lock, eye, ink, dot, starPts, spike, ouch, mix, tufted, blush, arc, claw, mouthIn } from './mon-fine-kit.js';
import { eyeOf } from './mon-fine-rig2.js';
import { crystal } from './mon-fine-beast.js';
import { stand, bugLeg, gold, steel, iron, gear, stars, furs, mouth, twinkle } from './mon-fine-d1-kit.js';
import { crab } from './mon-fine-d1-shell.js';

// ───────────── カブトムシ（よこむき） ─────────────
// o: c, body（りんかく）, m, m2, th（むねの 色）, head:[x, y], legs:[[ねもとx, つまさきx, おく]], legM, hy（足の ねもとの 高さ）, horn(cv, H, S), iris, back(cv, U, S)・skin(cv, U, S, id)・over(cv, U, S)
function beetleSide(o) {
  return (cv, S) => {
    const h = -Math.min(...o.body.map((p) => p[1])), U = stand(S, h, { fwd: 7, low: 3, b: 0.9, sq: 0.18 }), R = (x, y) => U(x, y), hy = o.hy || -26;
    for (const [hx, fx, far] of o.legs) if (far) { const q = Math.sin((S.t + hx * 0.03) * 6.283) * 0.4; bugLeg(cv, U(hx, hy), U(mix(hx, fx, 0.4) + 2, hy * 0.62), [fx + q - S.down * 4, -0.8], o.legR || 3.2, o.legM, { bow: -1, tip: 0.36, bias: -0.16 }); }
    o.back?.(cv, U, S);
    const id = cv.part({ ol: 'line' }), c = U(o.c[0] - 3, o.c[1] - 3), xs = o.body.map((p) => p[0]), ys = o.body.map((p) => p[1]);
    cv.poly(shape(o.body.map((p) => U(...p)), 5), o.m, { n: 'sphere', sph: [c[0], c[1], (Math.max(...xs) - Math.min(...xs)) * 0.55, (Math.max(...ys) - Math.min(...ys)) * 0.6] });
    o.skin?.(cv, U, S, id);
    for (const [hx, fx, far] of o.legs) if (!far) { const q = Math.sin((S.t + hx * 0.04) * 6.283) * 0.4 - (hx < -5 ? S.hit * 5 : 0); bugLeg(cv, U(hx, hy), U(mix(hx, fx, 0.36) - S.down * 3, hy * 0.6), [fx + q - S.down * 5, hx < -5 && S.hit ? -5 * S.hit : 0], (o.legR || 3.2) * 1.1, o.legM, { bow: -1.6, tip: 0.4 }); }
    o.mid?.(cv, U, S);
    const H = at(...U(...o.head), S.wind * 0.22 + S.hit * 0.22 - S.hurt * 0.1 + S.sway * 0.012, o.hs || 1);
    o.horn(cv, H, S);
    const hd = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all([[-9, -1], [-7, -6.6], [0, -8.8], [7, -6.6], [9.4, 0], [6.4, 6.6], [-1, 8.2], [-7.4, 5]]), 4), o.m2, { n: 'sphere', sph: [hc[0], hc[1], 11 * H.s, 9.6 * H.s] }); cv.crease(curve(H.all([[-5, 5.6], [0, 5.4], [4, 3.6]]), 4), 0.5, -0.5, { parts: [hd] });
    if (S.open > 0.3) { cv.part({ ol: 'line', cast: false }); cv.ell(...H([-6, 5]), 2.2, 1.6, mouthIn); }
    const p = H([-2.8, -1.4]); if (S.hurt && !S.shut) ouch(cv, p[0], p[1], 2.8, 1, o.glow || '#1a1026'); else { if (o.glow && !S.shut) cv.glaze(p[0], p[1], 6, 5.4, o.glow, 0.3); eye(cv, p[0], p[1], o.ew || 6.2, o.eh || 6.4, { side: 1, iris: o.iris, white: o.white || '#fff6e8', pr: o.pr || 0.42, lid: (o.lid ?? 0.12) + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.24 : o.tilt || 0.04, ir: 0.84, shut: S.shut, bold: true, look: [-0.3, 0], rim: S.shut && o.glow ? o.glow : '#0a1018' }); }
    o.over?.(cv, U, S, H); 
  };
}
const seam = (cv, id, a, d = -0.4) => { cv.crease(curve(a, 6), 0.7, d, { parts: [id] }); cv.crease(curve(a.map(([x, y]) => [x + 1.4, y]), 6), 0.5, 0.26, { parts: [id] }); };
// 丸い ハンドル（バルブ）: スポークと わ
export function valve(cv, p, r, rot, m, n = 5) {
  const T = at(p[0], p[1], rot), W = Array.from({ length: 25 }, (_, i) => T([Math.cos(i * 0.2618) * r, Math.sin(i * 0.2618) * r]));
  for (let i = 0; i < n; i++) { const a = i * 6.283 / n; cv.part({ ol: 'line', cast: false }); cv.stroke([T([0, 0]), T([Math.cos(a) * r, Math.sin(a) * r])], r * 0.1 + 0.3, m); }
  const id = cv.part({ ol: 'line' }); cv.stroke(W, r * 0.17 + 0.3, m); for (let i = 0; i < n * 2; i++) { const a = i * 3.1416 / n + 0.3; cv.crease([T([Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86]), T([Math.cos(a) * r * 1.16, Math.sin(a) * r * 1.16])], 0.4, -0.26, { parts: [id] }); }
  cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r * 0.28, r * 0.28, gold); dot(cv, p[0], p[1], r * 0.09, r * 0.09, '#5a3a10');
}
const pipe = (cv, pts, r, m, joints = []) => { const id = cv.part({ ol: 'line' }); cv.stroke(pts, r, m); for (const [i, u] of joints) { const p = [mix(pts[i][0], pts[i + 1][0], u), mix(pts[i][1], pts[i + 1][1], u)], a = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); cv.part({ ol: 'line' }); cv.poly(at(p[0], p[1], a).all([[-1.6, -r * 1.35], [1.6, -r * 1.35], [1.6, r * 1.35], [-1.6, r * 1.35]]), m, { n: [0, -0.1] }); } return id; };

// ───── ポンプカブト: ダムの 水を くむ 虫。青い ハンドルが 2つ、ツノは 水の 出る 口
const PU = M6(['#1a242a', '#2a383f', '#3e5058', '#566c76', '#7e98a4', '#c4dce6'], '#0e1518', [-0.38, -0.02, 0.34, 0.66, 0.9]), PU2 = M6(['#121a1f', '#1e292f', '#2c3a42', '#40525c', '#607682', '#a4bcc8'], '#0a0f12', [-0.38, -0.02, 0.34, 0.66, 0.9]), BV = M6(['#1c4470', '#2a6298', '#4484bc', '#6aa8dc', '#a4d2f6', '#ffffff'], '#122c4a', [-0.38, -0.02, 0.34, 0.66, 0.9]), BV2 = M6(['#2e6a9c', '#4a8cc0', '#72b0e0', '#a0d0f4', '#d4eeff', '#ffffff'], '#1c4468', [-0.38, -0.02, 0.34, 0.66, 0.9]);
const pump = beetleSide({
  c: [8, -38], m: PU, m2: PU2, legM: PU2, legR: 3.4, head: [-29, -37], iris: ['#1c6ab8', '#58b0f0', '#d0f0ff'], glow: '#6ac4ff',
  body: [[-22, -32], [-21, -43], [-12, -52], [4, -56], [20, -55], [33, -49], [40, -38], [37, -28], [26, -23], [8, -21], [-10, -23]],
  legs: [[8, 14, true], [22, 30, true], [-12, -26], [2, -9], [16, 8]],
  skin(cv, U, S, id) {
    // たるの ような 帯と びょう、水位の まど
    for (const x of [-8, 7, 22]) { const a = [[x + 1, x < 0 ? -53 : x > 15 ? -54 : -56], [x + 3.6, -40], [x + 1, -21.6]]; cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve(a.map((p) => U(...p)), 6), 2, BV); const b = cv.cur; for (const y of [-50, -44, -37, -30, -25]) { const p = U(x + 3 - Math.abs(y + 40) * 0.12, y); dot(cv, p[0], p[1], 0.7, 0.7, '#d4eeff'); } }
    { const p = U(-0.6, -37); cv.part({ ol: 'line' }); cv.poly(shape([[p[0] - 3.6, p[1] - 8], [p[0] + 3.6, p[1] - 8], [p[0] + 3.6, p[1] + 8], [p[0] - 3.6, p[1] + 8]], 2), gold, { n: 'sphere' }); const g = cv.part({ ol: 'soft', cast: false }); cv.poly(shape([[p[0] - 2, p[1] - 6.4], [p[0] + 2, p[1] - 6.4], [p[0] + 2, p[1] + 6.4], [p[0] - 2, p[1] + 6.4]], 2), M6(['#1c2c3c', '#26405a', '#34587a', '#466e94', '#6a94b8', '#c4e4f8']), { n: 'sphere' }); cv.part({ ol: 'none', clip: g, cast: false }); const y = p[1] - 1 + S.sway * 1.2 + S.hit * 4; cv.poly([[p[0] - 3, y], [p[0], y - 0.6], [p[0] + 3, y + 0.4], [p[0] + 3, p[1] + 9], [p[0] - 3, p[1] + 9]], M6(['#2a8cd0', '#44a8ea', '#6cc4fa', '#98dcff', '#c8f0ff', '#ffffff']), { n: [-0.1, -0.1] }); }
    cv.glaze(...U(-14, -46), 5, 2.2, '#e8f8ff', 0.6, { rot: -0.7, parts: [id] });
  },
  mid(cv, U, S) {
    const r = S.t * 1.2566 + S.hit * 1.2 - S.wind * 0.8;
    pipe(cv, [U(-17, -45), U(-14, -58), U(0, -60)], 2.4, BV, [[0, 0.5]]); cv.part({ ol: 'line' }); cv.stroke([U(13, -52), U(13, -57)], 3, BV); valve(cv, U(13, -58), 13, r, BV); cv.part({ ol: 'line' }); cv.stroke([U(30, -44), U(31, -48)], 2.2, BV2); valve(cv, U(31, -48), 7, -r * 1.4, BV2, 4);
    const n = cv.part({ ol: 'line' }), c = U(-17, -40); cv.poly(shape([U(-26, -34), U(-25, -43), U(-18, -48), U(-11, -46), U(-9, -36), U(-12, -26), U(-22, -26)], 4), PU, { n: 'sphere', sph: [c[0], c[1], 11, 13] }); cv.part({ ol: 'soft', cast: false }); cv.ell(...U(-17, -37), 1.9, 1.9, gold);
  },
  horn(cv, H, S) { const P = H.all([[-1, -5], [-8, -13], [-14, -19]]), id = pipe(cv, P, 3, PU, [[0, 0.4], [1, 0.2]]); const T = at(...H([-16, -21.6]), H.rot - 0.82); cv.part({ ol: 'line' }); cv.poly(T.all([[-3.4, 4], [3.4, 4], [5.4, -4], [-5.4, -4]]), BV, { n: 'row' }); cv.part({ ol: 'line' }); cv.ell(...T([0, -4]), 5.6, 2.2, BV2, { rot: T.rot }); cv.part({ ol: 'soft', cast: false }); cv.ell(...T([0, -4]), 3.8, 1.3, M6(['#0c1822', '#14283a', '#1c3a54', '#285070', '#3c6c90', '#80b0d0']), { rot: T.rot, bulge: -0.6 }); if (!S.hit) { const d = T([1, -7 - S.t * 2]); cv.part({ ol: 'line', cast: false }); cv.poly(shape([[d[0], d[1] - 2.6], [d[0] + 1.7, d[1] + 0.6], [d[0], d[1] + 2], [d[0] - 1.7, d[1] + 0.6]], 3), BV2, { n: 'sphere' }); } },
});
const waterFx = (g, S) => { if (S.hit) for (let i = 0; i < 16; i++) { const u = i / 15; g.ell(-49 - u * 11, -66 - Math.sin(u * 3) * 6 + u * u * 40, 2.6 + u * 2, 2.4 + u * 2, i % 2 ? '#5ab4f4' : '#d0f0ff', 0.6 * S.hit, true); } else { const k = S.t; g.ell(-49, -56 + k * 24, 1, 1.5, '#9ad8ff', 0.9 * (1 - k)); } };

// ───── 風車カブト: 塔の 風車に すむ カブト。せなかに 木の 風車の 羽根、ツノの 先は 木の 歯車
const WD = M6(['#241c16', '#382c22', '#524234', '#6e5a48', '#94806a', '#d4c2a8'], '#140f0b', [-0.4, -0.04, 0.34, 0.68, 0.92]), WD2 = M6(['#1a1410', '#292018', '#3c3026', '#544436', '#746250', '#b4a08a'], '#0e0a07', [-0.4, -0.04, 0.34, 0.68, 0.92]), WG1 = M6(['#4a3424', '#6a4c36', '#8c6a4e', '#ac886a', '#ceac8c', '#f6e2c8'], '#2c1e14'), WG2 = M6(['#6a4a34', '#8e684c', '#b48a68', '#d0a886', '#ecccac', '#fff4e4'], '#3e2a1c'), SAIL = M6(['#8c7c64', '#b4a488', '#dccdb0', '#f2e8d2', '#fffaf0', '#ffffff'], '#50443a');
const windmill = beetleSide({
  c: [6, -46], m: WD, m2: WD2, legM: M6(['#14141a', '#202028', '#30303a', '#444450', '#646472', '#a8a8b8'], '#0a0a0e', [-0.4, -0.04, 0.34, 0.68, 0.92]), legR: 3.7, head: [-34, -44], hs: 1.14, hy: -31, iris: ['#8a4c1c', '#d08a4c', '#ffd8a4'], glow: '#ffb46a',
  body: [[-28, -38], [-26, -52], [-14, -62], [4, -67], [22, -66], [38, -59], [48, -47], [45, -36], [32, -28], [10, -25], [-12, -28]],
  legs: [[10, 18, true], [28, 37, true], [-12, -31], [4, -11], [20, 9]],
  skin(cv, U, S, id) {
    // 木の 板の つぎめ・木目・よこの 帯
    seam(cv, id, [U(8, -67), U(11, -48), U(8, -26)]);
    for (const [x, y, l] of [[-18, -52, 14], [-20, -42, 20], [-14, -34, 16], [16, -44, 18], [18, -34, 14], [26, -52, 12]]) { cv.crease(curve([U(x, y), U(x + l * 0.5, y - 1.4), U(x + l, y + 0.6)], 5), 0.46, -0.3, { parts: [id] }); cv.crease(curve([U(x + 1, y + 1), U(x + l * 0.5, y - 0.4), U(x + l - 2, y + 1.4)], 5), 0.34, 0.2, { parts: [id] }); }
    for (const [x, y] of [[-6, -44], [27, -40]]) { const p = U(x, y); for (const r of [2.6, 1.4]) cv.crease(Array.from({ length: 11 }, (_, i) => [p[0] + Math.cos(i * 0.628) * r * 1.3, p[1] + Math.sin(i * 0.628) * r]), 0.34, -0.3, { parts: [id] }); }
    cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(-28, -37), U(-8, -32), U(12, -30), U(32, -33), U(48, -43)], 6), 2, WG1); for (const [x, y] of [[-16, -34], [0, -31], [18, -30.4], [34, -34]]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...U(x, y), 1.5, 1.5, iron); }
    cv.glaze(...U(-11, -57), 9, 2.4, '#fff0dc', 0.42, { rot: -0.4, parts: [id] });
  },
  mid(cv, U, S) {
    const r = S.t * 0.7854 + S.hit * 1.1 - S.wind * 0.7, p = U(16, -68);
    gear(cv, U(38, -57), 9, { n: 9, rot: -r * 1.8, m: WG2, hub: iron, hole: '#4a3020' });
    gear(cv, p, 14.6, { n: 12, rot: r, m: WG1, hub: iron, hole: '#33221a' });
    // 風車の 羽根（4まい）
    for (let i = 0; i < 4; i++) { const T = at(p[0], p[1], r + i * Math.PI / 2 + 0.5); cv.part({ ol: 'line' }); cv.poly(T.all([[0.6, -4.4], [5.6, -5.4], [6.4, -17.6], [0.6, -18.6]]), SAIL, { n: [-0.1 + (i % 2) * 0.16, -0.1] }); const s = cv.cur; for (const y of [-8.6, -12.4, -16]) cv.crease(T.all([[0.6, y], [6.2, y - 0.4]]), 0.36, -0.34, { parts: [s] }); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, 0], [0, -19.4]]), 1, WG1); }
    cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 3.4, 3.4, gold); dot(cv, p[0], p[1], 1, 1, '#5a3a10');
    const n = cv.part({ ol: 'line' }), c = U(-20, -48); cv.poly(shape([U(-30, -41), U(-29, -52), U(-21, -58), U(-13, -56), U(-11, -44), U(-14, -32), U(-26, -32)], 4), WD, { n: 'sphere', sph: [c[0], c[1], 12, 15] }); cv.crease(curve([U(-27, -48), U(-20, -52), U(-14, -50)], 4), 0.5, 0.24, { parts: [n] }); cv.crease(curve([U(-15, -54), U(-13.4, -44), U(-16, -34)], 5), 0.5, -0.3, { parts: [n] });
  },
  horn(cv, H, S) { const P = curve(H.all([[-1, -5], [-7, -12], [-13, -18], [-19, -24]]), 6), id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 4 - (i / P.length) * 1.4), WG1); for (const i of [3, 8, 13]) { cv.crease([[P[i][0] - 2.6, P[i][1] + 1.8], [P[i][0] + 2.4, P[i][1] - 2]], 0.5, -0.36, { parts: [id] }); } gear(cv, H([-20.4, -26]), 7, { n: 8, rot: -S.t * 0.7854 - S.hit * 1.2 + S.wind * 0.6, m: WG2, hub: iron, hole: '#4a3020' }); for (const [x, y, a, b] of [[-7, 1, -14, -1], [-5, 4, -12.4, 7]]) lock(cv, H([x, y]), H([mix(x, a, 0.6), y - 2]), H([a - S.sway * 0.5, b - S.ear]), 1.1, WG1, { ol: 'line', root: false, tip: 0.5 }); },
});
const creak = (g, S) => { for (const [x, y, p] of [[44, -78, 0], [-20, -80, 0.5]]) { const k = (S.t + p) % 1; g.line(curve([[x - 8 + k * 6, y], [x + k * 6, y - 2], [x + 6 + k * 6, y + 1]], 5), '#ffffff', 0.6 * Math.sin(k * Math.PI), 2); } if (S.hit) for (const [x, y] of [[-64, -70], [-66, -58], [-58, -82]]) g.star(x, y, 2.6, '#ffe0a8', S.hit); };

// ───── ねっこカブト: 根を かじって 育った 緑の カブト。木の 根の ツノ、せなかに 光る たね
const NG = M6(['#1a2a14', '#283f1f', '#3a582c', '#4f723c', '#75985a', '#bcd898'], '#121e0e', [-0.4, -0.04, 0.34, 0.68, 0.92]), NG2 = M6(['#17260f', '#24391c', '#365028', '#4c6c3a', '#6e9254', '#b0d08c'], '#0e1809', [-0.4, -0.04, 0.34, 0.68, 0.92]), ROOT = M6(['#2e2018', '#463226', '#624836', '#80624a', '#a68668', '#dcc4a0'], '#1a110c'), SEED = M6(['#98a83c', '#c0cc54', '#e4ee80', '#f6fcb4', '#ffffff', '#ffffff'], '#4a5a20');
const rootBug = beetleSide({
  c: [8, -36], m: NG, m2: NG2, legM: ROOT, legR: 3, head: [-32, -37], hy: -22, iris: ['#241a14', '#5a4030', '#b0906a'], white: '#ffffff', ew: 6.6, eh: 7, pr: 0.6,
  body: [[-24, -34], [-20, -46], [-8, -54], [8, -57.6], [24, -55], [36, -47], [41, -36], [37, -26], [24, -19.6], [8, -17.4], [-10, -19.6], [-21, -25]],
  legs: [[10, 18, true], [-4, -3, true], [-14, -29], [2, -12], [18, 10], [27, 35]],
  skin(cv, U, S, id) {
    seam(cv, id, [U(6, -57), U(8.4, -40), U(6, -18)]); cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(curve([U(-24, -31), U(-8, -22.6), U(10, -20.6), U(28, -23.6), U(42, -35)], 6), 1.7, NG2);
    // 葉脈の ような すじ
    for (const [a, b, c] of [[[6, -50], [-6, -46], [-16, -38]], [[7, -40], [-4, -35], [-14, -28]], [[9, -50], [20, -47], [32, -40]], [[10, -40], [20, -36], [34, -32]]]) { cv.crease(curve([U(...a), U(...b), U(...c)], 5), 0.44, -0.26, { parts: [id] }); cv.crease(curve([U(a[0], a[1] + 1), U(b[0], b[1] + 1), U(c[0], c[1] + 1)], 5), 0.34, 0.2, { parts: [id] }); }
    for (const [x, y, r, p] of [[-7, -32.6, 3, 0], [18, -42.6, 3.2, 0.35], [22.6, -31, 3, 0.7]]) { const q = U(x, y); cv.glaze(q[0], q[1], 6 + Math.sin((S.t + p) * 6.283), 5.4, '#f0ff9a', 0.4); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], r, r * 0.76, SEED); }
    cv.glaze(...U(-6, -48.6), 8, 2.6, '#e8ffd0', 0.5, { rot: -0.3, parts: [id] });
  },
  mid(cv, U) { const n = cv.part({ ol: 'line' }), c = U(-20, -40); cv.poly(shape([U(-29, -34), U(-28, -43), U(-20, -47.6), U(-13, -46), U(-11, -35), U(-14, -25), U(-24, -26)], 4), NG, { n: 'sphere', sph: [c[0], c[1], 11, 13] }); cv.crease(curve([U(-15, -45), U(-13, -35), U(-16, -27)], 5), 0.5, -0.32, { parts: [n] }); for (const [x, y, a] of [[-22, -46.6, -1.9], [-15, -47, -1.4]]) { const p = U(x, y); for (const d of [-1, 1]) lock(cv, p, [p[0] + d * 2, p[1] - 2.6], [p[0] + d * 4 + Math.cos(a), p[1] - 3.4], 1.4, M6(['#3a7028', '#549238', '#7cb850', '#a8dc78', '#d4f8a8', '#ffffff'], '#1e4a18'), { ol: 'line', tip: 0.2, cast: false }); } },
  horn(cv, H, S) {
    const seg = (pts, r0, r1) => { const P = curve(H.all(pts), 6), n = P.length - 1, id = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => (mix(r0, r1, i / n)) * (1 + 0.12 * Math.sin(i * 1.9))), ROOT); for (let i = 1; i < n; i += 2) cv.crease([[P[i][0] - 1.6, P[i][1] + 1], [P[i][0] + 0.8, P[i][1] - 1.6]], 0.36, i % 4 === 1 ? -0.34 : 0.2, { parts: [id] }); return P; };
    const w = S.sway * 0.5;
    seg([[-13, -36], [-18, -33], [-24, -35]], 2.4, 0.9); seg([[-6, -27], [2, -35], [6 + w, -47]], 3.2, 1.2); seg([[2, -36], [8, -38], [11 + w, -43]], 1.6, 0.6);
    seg([[1, -5], [-3, -16], [-8, -27], [-15, -37], [-21 + w, -48]], 5.4, 1.4); seg([[-13, -34], [-12, -41], [-14 + w, -46]], 1.8, 0.6);
    for (const [x, y, d] of [[-9, -29, -1], [-2, -14, 1]]) { const p = H([x, y]); lock(cv, p, [p[0] + d * 3, p[1] - 1.6], [p[0] + d * 5, p[1] - 4.4], 1.6, M6(['#3a7028', '#549238', '#7cb850', '#a8dc78', '#d4f8a8', '#ffffff'], '#1e4a18'), { ol: 'line', tip: 0.2, cast: false }); }
  },
});
const seedFx = (g, S) => { for (const [x, y, p] of [[-10, -30, 0], [18, -40, 0.4], [30, -26, 0.7]]) { const k = (S.t + p) % 1; g.star(x + Math.sin(k * 6) * 2, y - 6 - k * 14, 1.7 * Math.sin(k * Math.PI) + 0.2, '#ecffa0'); } if (S.hit) for (const [x, y] of [[-58, -66], [-60, -54]]) g.star(x, y, 2.6, '#f4ffc0', S.hit); };

// ───── 暗闇虫: まっ黒な まるい 虫。大きな 黄色い 目だけが 光る。こわがりで 明るい 所が にがて
const YM = M6(['#0f0f1e', '#17172b', '#22223c', '#323254', '#4e4e78', '#9090c4'], '#0a0a16', [-0.4, -0.02, 0.38, 0.72, 0.94]), YMD = M6(['#0e0e1c', '#161628', '#22223a', '#323252', '#4c4c74', '#8888b4'], '#080812', [-0.4, -0.02, 0.38, 0.72, 0.94]);
const darkBug = (cv, S) => {
  const U = stand(S, 50, { fwd: 5, low: 3, sq: 0.2, b: 1 });
  for (let i = 0; i < 6; i++) { const x = -20 + i * 8.4, q = Math.sin((S.t + i * 0.3) * 6.283) * 0.5; bugLeg(cv, U(x + 3, -13), U(x + 3 + q, -8), [x + 1 + q - S.down * 3, -0.8], 2.9, YMD, { bow: -0.6, tip: 0.5 }); }
  const id = cv.part({ ol: 'line' }), c = U(1, -34); cv.poly(tufted(shape([[-18, -30], [-14, -42], [-2, -49], [12, -50.4], [26, -46], [35, -37], [37, -27], [32, -17], [18, -11.4], [0, -10.6], [-14, -15]].map((p) => U(...p)), 6), (x, y, nx, ny) => (ny < -0.2 ? 0.9 : 0.3), 3.4), YM, { n: 'sphere', sph: [c[0], c[1], 32, 23] });
  seam(cv, id, [U(5, -50), U(8, -32), U(5, -11)], -0.5); for (const x of [18, 28]) cv.crease(curve([U(x, -48 + (x - 18) * 0.5), U(x + 2.6, -31), U(x, -13)], 5), 0.5, -0.3, { parts: [id] });
  for (const [x, y] of [[-6, -26], [0, -36], [14, -38], [22, -26], [14, -20], [28, -34], [-10, -36]]) { const p = U(x, y); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 1.6, 1.3, YMD, { bulge: -0.6 }); } cv.glaze(...U(-5, -41.6), 7, 2.4, '#8c8cc4', 0.5, { rot: -0.4, parts: [id] });
  const H = at(...U(-24, -28), S.wind * -0.06 + S.hit * 0.08 + S.hurt * -0.08 + S.sway * 0.014, 1);
  for (const [x, y, a, b, c2, d] of [[-7, -11, -12, -20, -17.4, -24], [2, -12, 5, -23, 11, -31]]) { const w = S.sway * 1.4, P = curve(H.all([[x, y], [a, b], [c2 - w, d - S.ear + S.down * 6]]), 7), n = P.length - 1, q = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.8 - (i / n) * 0.5), YM); for (let i = 3; i < n; i += 3) cv.crease([[P[i][0] - 1.6, P[i][1]], [P[i][0] + 1.6, P[i][1] + 0.6]], 0.36, -0.4, { parts: [q] }); cv.part({ ol: 'line' }); cv.ell(...P[n], 2.5, 2.3, YM); }
  const h = cv.part({ ol: 'line' }), hc = H([-2, -3]); cv.poly(tufted(shape(H.all([[-16, -1], [-13.4, -9.4], [-5, -13.6], [6, -13], [13.6, -6], [14.6, 3], [10, 12], [0, 16], [-10, 13.4], [-15.4, 7]]), 5), 0.5, 3.4), YM, { n: 'sphere', sph: [hc[0], hc[1], 18, 17] });
  for (const [x, d] of [[-6.6, -1], [5.4, 1]]) { const p = H([x, -1.6]); if (S.hurt && !S.shut) { ouch(cv, p[0], p[1], 3.4, d, '#ffe860', 4); continue; } if (!S.shut) cv.glaze(p[0], p[1], 9, 9, '#ffe860', 0.2); eye(cv, p[0], p[1], 10.6, 11.4, { side: d, iris: ['#1a1026', '#1a1026', '#3a2c50'], white: '#ffe860', pr: 0.9, ir: 0.5, iry: 11.4, lid: 0.02 + (S.wind || S.hit ? 0.22 : 0), tilt: S.wind || S.hit ? 0.3 : -0.04, shut: S.shut, look: [-0.24 + S.sway * 0.2, 0.06], rim: S.shut ? '#ffe860' : '#0a0a16', hi: [5, 5] }); }
  { const p = H([-0.6, 9]); if (S.open > 0.3) mouth(cv, S, p, 3); else { ink(cv, curve([[p[0] - 2.6, p[1] + 0.8], [p[0] - 0.8, p[1] - 0.3], [p[0] + 0.8, p[1] + 0.7], [p[0] + 2.8, p[1] - 0.3]], 4), '#7c7cb0', 2); } }
};
const gloom = (g, S) => { for (const [x, y, p] of [[-34, -8, 0], [38, -10, 0.35], [10, -52, 0.7]]) { const k = (S.t + p) % 1; g.ell(x + Math.sin(k * 6) * 2, y - k * 7, 3.4 * (1 - k * 0.4), 2.4 * (1 - k * 0.4), '#2a2a4c', 0.3 * (1 - k), true); } if (S.hit) for (const x of [-46, -42, -38]) g.star(x, -30 + (x + 42) * 2, 2, '#ffe860', S.hit); };

// ───── こがねスカラベ: ぴかぴかの こがね虫。せなかに お日さまの もん、青緑の 石の えり。まえ足で 砂の 玉
const SCG = M6(['#8a560c', '#bc801a', '#eab030', '#ffd454', '#ffee9c', '#fffce4'], '#4e2e08', [-0.42, -0.06, 0.32, 0.68, 0.92]), SCD = M6(['#4a300c', '#6e4a12', '#94681e', '#ba8a34', '#dcb464', '#fbe8b8'], '#2a1a06'), TEAL = M6(['#0c4a52', '#127078', '#1e9c9c', '#40ccc0', '#96f0e4', '#ffffff'], '#08303a');
const scarab = (cv, S) => {
  const k = 1 + S.breath * 0.012 - S.wind * 0.06 + S.hit * 0.04 - S.down * 0.24, lx = S.hurt * 2.4 + S.hit * 0, U = (x, y) => [x + lx, y * k + S.wind * 0.6], open = S.hit * 3 + Math.max(0, S.flap) * 0.2;
  for (const d of [-1, 1]) for (const [a, b, c, r, w] of [[[17, -36], [24, -40], [26.6, -46], 2.6, S.sway], [[18, -24], [26, -24], [30, -12], 2.8, -S.sway], [[12, -14], [19, -14.6], [21, -1], 2.8, S.sway2]]) { const f = [d * (c[0] + w * 0.4) + lx, Math.min(-1, c[1])]; bugLeg(cv, U(d * a[0], a[1]), U(d * b[0], b[1] - S.hit * 1.6), f, r, SCD, { bow: d * 1.4, tip: 0.5 }); for (const t of [0.4, 0.7]) { const B = U(d * b[0], b[1] - S.hit * 1.6), p = [mix(B[0], f[0], t), mix(B[1], f[1], t)]; spike(cv, [p[0] + d * 1.2, p[1]], c[1] < -30 ? (d > 0 ? 0.2 : Math.PI - 0.2) : (d > 0 ? 0.5 : Math.PI - 0.5), 2.6, 0.9, SCD); } }
  // うすい 羽
  if (S.hit) for (const d of [-1, 1]) { cv.part({ ol: 'line', cast: false }); cv.poly(shape([U(d * 3, -42), U(d * 14, -52), U(d * 26, -50), U(d * 27, -38), U(d * 14, -30)], 4), M6(['#c8a860', '#e4cc8c', '#f8ecc0', '#fffbe4', '#ffffff', '#ffffff'], '#7a5a24'), { n: [0.1, -0.1] }); }
  cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -48], [12, -46.4], [20.6, -39], [22.6, -29], [18, -20], [0, -17]]).map((p) => U(...p)), 4), SCD, { n: 'sphere' });
  const c = U(-2, -34);
  for (const d of [-1, 1]) { const T = at(...U(0, -46), d * open * 0.05, 1), q = (x, y) => T([d * x, (y + 46) * k]), id = cv.part({ ol: 'line', cast: false }); cv.poly(shape([q(0.3, -48.4), q(10, -47.4), q(19.4, -41), q(22.8, -30), q(18.6, -21), q(9, -17.6), q(0.3, -17)], 4), SCG, { n: 'sphere', sph: [c[0], c[1], 25, 19] }); for (const x of [6, 12, 17.4]) cv.crease(curve([q(x * 0.7, -46.6 + x * 0.22), q(x * 1.04, -31), q(x * 0.8, -19)], 6), 0.42, -0.2, { parts: [id] }); cv.crease([q(1.4, -46), q(1.4, -19)], 0.5, -0.42, { parts: [id] }); { const s = q(0, -32), i = cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(s[0], s[1], 4.2, 4.2, TEAL); for (let j = 0; j < 4; j++) { const a = -1.2 + j * 0.8, p = [s[0] + Math.cos(a) * 6 * d, s[1] + Math.sin(a) * 6], e = [s[0] + Math.cos(a) * 10.4 * d, s[1] + Math.sin(a) * 10.4]; cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke([p, e], [1.1, 0.4], SCD); } } }
  cv.glaze(...U(-11, -40), 6, 3, '#ffffff', 0.8, { rot: -0.6 }); cv.glaze(...U(9, -42), 3, 1, '#ffffff', 0.6, { rot: 0.5 });
  cv.part({ ol: 'soft', cast: false }); cv.poly(starPts(...U(0, -32), 3, 0.5), SCG, { n: 'bevel', bw: 1 });
  // えり
  { const n = cv.part({ ol: 'line' }); cv.poly(shape(mirror([[0, -23.4], [10, -22.6], [15.4, -18], [13.6, -12.6], [0, -10.6]]).map((p) => U(...p)), 4), SCG, { n: 'sphere' }); for (const x of [-9.6, -4.8, 0, 4.8, 9.6]) { const p = U(x, -18.6 + x * x * 0.016); cv.part({ ol: 'soft', cast: false }); cv.poly([[p[0] - 1.9, p[1]], [p[0], p[1] - 2.4], [p[0] + 1.9, p[1]], [p[0], p[1] + 2.4]], x % 9.6 ? gem6('#ff8a5a') : TEAL, { n: 'bevel', bw: 0.8 }); } }
  // 頭
  const H = at(...U(0, -10.6), S.hurt * 0.06, 1), h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -7.4], [8, -6.6], [12.4, -2], [11.4, 3.4], [6.4, 7], [0, 7.8]])), 4), SCG, { n: 'sphere', sph: [hc[0], hc[1], 14, 10.4] });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 6.2, -1.4]), 6, 6.8, d, { iris: ['#5a340c', '#b07420', '#ffd27a'], lid: 0.06 + (S.wind || S.hit ? 0.12 : 0), tilt: S.wind || S.hit ? 0.2 : 0, pupil: 'round', pr: 0.54 }); blush(cv, ...H([d * 9.4, 2.8]), 2, 1.2, '#ff7a5a', 0.55); const P = curve(H.all([[d * 3.4, -6.6], [d * 6, -11], [d * 10 + S.sway * 0.4, -12.4 - S.ear]]), 5), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, 0.8, SCD); for (const q of [-0.5, 0.1, 0.7]) lock(cv, P[n], [P[n][0] + d * Math.cos(q) * 1.6, P[n][1] + Math.sin(q) * 1.6 - 0.6], [P[n][0] + d * Math.cos(q) * 3, P[n][1] + Math.sin(q) * 3 - 0.6], 0.8, SCG, { ol: 'line', tip: 0.6, cast: false }); }
  mouth(cv, S, H([0, 3]), 1.9, { col: '#6a3a08' });
};
const goldFx = (g, S) => { twinkle([[23, -52, 4.4, 0], [-25, -27, 3, 0.35], [-20, -8, 2, 0.6], [11, -4, 2.2, 0.8], [0, -53, 1.8, 0.5]], '#fffbe0')(g, S); };

// ───── こはくのガ: かどばった こはく色の はね。目玉もようの 中の 針が 止まって いる
const AM = M6(['#8c5410', '#b47420', '#dc9c3a', '#f2ba5c', '#ffdc98', '#fff6dc'], '#54300a'), AMH = M6(['#b0802c', '#d29e44', '#f0c468', '#ffdc90', '#fff0c4', '#ffffff'], '#6a4818'), AME = M6(['#5e3810', '#7e4e18', '#a46c24', '#c48a38', '#e4b468', '#ffe8bc'], '#361e08'), AMB = M6(['#2c1c12', '#442c1c', '#614430', '#806048', '#a88a6c', '#e4ccac'], '#180e08'), AMF = M6(['#6a4c30', '#8c6a48', '#b49068', '#d4b48c', '#f0dabc', '#ffffff'], '#3e2a18');
const amberMoth = (cv, S) => {
  const f = 1 - (0.5 + 0.5 * S.flap) * 0.14 - S.wind * 0.2 + S.hit * 0.08 - S.down * 0.22, x0 = S.hurt * 2.4, y0 = -S.breath * 1.3 + S.wind * 2 - S.hit * 2 + S.hurt * 2 + S.down * 10, U = (x, y) => [x + x0, Math.min(-1.4, y + y0)];
  for (const d of [-1, 1]) {
    const W = (x, y) => U(d * x * f, y - (1 - f) * x * 0.45), poly = (l, n = 2) => shape(l.map((p) => W(...p)), n), rib = (id, l, k = -0.24) => l.forEach(([a, b]) => { cv.crease([W(...a), W(...b)], 0.42, k, { parts: [id] }); });
    const hind = [[6, -38], [20, -39], [37, -37], [38, -30], [33, -15], [28, -17], [12, -23], [6, -28]], h = cv.part({ ol: 'line' }), hc = W(18, -32); cv.poly(poly(hind), AME, { n: 'sphere', sph: [hc[0], hc[1], 26, 20] }); cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(poly([[6, -37], [20, -37], [33.6, -35], [34, -30], [30, -20], [13, -25], [6, -29]]), AMH, { n: 'sphere', sph: [hc[0], hc[1], 26, 20] }); const h2 = cv.cur; rib(h2, [[[8, -34], [33, -33]], [[8, -32], [30, -22]], [[8, -30], [18, -24]]]); { const p = W(24, -29.4); cv.part({ ol: 'soft', clip: [h, h2], cast: false }); cv.poly([[p[0], p[1] - 3.6], [p[0] + 3 * f, p[1]], [p[0], p[1] + 3.6], [p[0] - 3 * f, p[1]]], AME, { n: 'bevel', bw: 1 }); }
    const fore = [[5, -50], [16, -60], [34, -71], [48, -79], [52, -75], [53, -61], [44, -51], [33, -40], [20, -39.6], [6, -42]], g = cv.part({ ol: 'line', cast: true }), gc = W(24, -60); cv.poly(poly(fore), AME, { n: 'sphere', sph: [gc[0], gc[1], 34, 26] }); cv.part({ ol: 'soft', clip: g, cast: false }); cv.poly(poly([[6, -50], [18, -58.6], [34, -67.6], [46, -74], [49, -72], [49.4, -62], [41, -52.6], [31.6, -43], [20, -42.4], [6, -43.6]]), AM, { n: 'sphere', sph: [gc[0], gc[1], 34, 26] }); const gi = cv.cur; rib(gi, [[[8, -48], [46, -72]], [[8, -47], [48, -62]], [[8, -46], [40, -52]], [[8, -45], [28, -43]]]);
    // こはくの 中の あわ・つや
    for (const [x, y, r] of [[16, -53, 1], [42, -63, 1.1], [20, -46, 0.8], [38, -51, 0.9]]) { const p = W(x, y); cv.part({ ol: 'none', clip: [g, gi], cast: false }); cv.ell(p[0], p[1], r * f, r, AMH, { n: [-0.2, -0.4] }); } cv.glaze(...W(26, -61), 9 * f, 2.2, '#fffbe0', 0.5, { rot: -0.52 * d, parts: [gi] });
    { const p = W(30.4, -56.6), r = 7.8, i = cv.part({ ol: 'soft', clip: [g, gi], cast: false }); cv.ell(p[0], p[1], r * f, r, AME); cv.part({ ol: 'soft', clip: [i], cast: false }); cv.ell(p[0], p[1], 5.8 * f, 5.8, M6(['#d8a848', '#f0cc70', '#ffec9c', '#fff8d0', '#ffffff', '#ffffff'])); ink(cv, [[p[0], p[1] - 4.6], p, [p[0] + d * 3 * f, p[1] + 1.4]], '#6a4010', 3); }
    for (const [x, y] of [[49.6, -76], [51.4, -68], [50.4, -61]]) { const p = W(x - 0.6, y); dot(cv, p[0], p[1], 0.7, 0.7, '#ffe8a8'); }
  }
  for (const d of [-1, 1]) { const P = curve([U(d * 3.4, -68), U(d * 7, -76), U(d * 16 + S.sway * 0.7, -82 - S.ear)], 7), n = P.length - 1; cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.5 - (i / n) * 0.7), AMB); for (let i = 2; i < n; i += 2) for (const k of [-1, 1]) lock(cv, P[i], [P[i][0] + d * 1.6, P[i][1] + k * 1.6], [P[i][0] + d * 2.8, P[i][1] + k * 3.4 - 0.6], 0.6, AMB, { ol: 'soft', tip: 0.3, cast: false }); }
  for (let i = 4; i >= 0; i--) { const r = [6.2, 6, 5.6, 4.8, 3.4][i], p = U(S.sway * 0.12 * i, -42 + i * 5); cv.part({ ol: 'line' }); cv.ell(p[0], p[1], r, 4, i % 2 ? AMB : AMF); cv.crease(curve([[p[0] - r * 0.7, p[1] + 1], [p[0], p[1] + 2.2], [p[0] + r * 0.7, p[1] + 1]], 4), 0.4, -0.24, { parts: [cv.cur] }); }
  const b = cv.part({ ol: 'line' }); cv.poly(tufted(shape(mirror([[0, -59], [6, -58], [8.4, -51], [7, -43], [0, -40.4]]).map((p) => U(...p)), 5), 1.4, 2.8), AMF, { n: 'sphere' }); furs(cv, [b], (p) => U(...p), [[-4, -53], [0, -52], [4, -53], [-2, -47], [2, -47], [0, -44]], { a: 1.57, l: 2.8, d: -0.26 });
  const H = at(...U(0, -63), S.sway * 0.03 + S.hurt * 0.1, 1); cv.part({ ol: 'line' }); cv.poly(tufted(shape(H.all(mirror([[0, -7.4], [6.4, -6.6], [9, -1], [7, 5.4], [0, 7.4]])), 4), (x, y) => (y < H([0, 0])[1] ? 0.9 : 0.2), 2.6), AMB, { n: 'sphere' });
  for (const d of [-1, 1]) { eyeOf(cv, S, H([d * 4.4, -0.2]), 6, 6.8, d, { iris: ['#b8781c', '#ffd868', '#fffbd0'], lid: 0.1 + (S.wind || S.hit ? 0.14 : 0), tilt: S.wind || S.hit ? 0.24 : -0.04, pupil: 'round', pr: 0.4, rim: S.shut ? '#ffe098' : '#180e08' }); blush(cv, ...H([d * 6, 4.4]), 1.8, 1, '#ff9a5a', 0.55); }
  mouth(cv, S, H([0, 4.2]), 1.7, { col: '#ffe0b0' });
};
const scaleFx = (g, S) => { twinkle([[35, -76, 3, 0], [-42, -28, 1.8, 0.4], [44, -34, 1.6, 0.7]], '#fff4c0')(g, S); for (let i = 0; i < 5; i++) { const k = (S.t + i * 0.2) % 1; g.ell(-32 + i * 16 + Math.sin(k * 6 + i) * 3, -18 + k * 14 - 6, 0.9, 0.9, '#ffdf8a', 0.8 * Math.sin(k * Math.PI)); } if (S.hit) for (let i = 0; i < 10; i++) g.star(-36 + i * 8, -14 + (i % 3) * 5, 1.8 * S.hit, '#ffe8a0'); };

// ───── バルブグモ: ダムの パイプに すむ クモ。腹は 圧力の 計器、足は 管の つぎて。じょうきを ふく
const VS = M6(['#1c1613', '#2e2521', '#453a35', '#5e504a', '#847470', '#c8b8b0'], '#100c0a', [-0.4, -0.04, 0.34, 0.68, 0.92]), VSD = M6(['#14100e', '#211a17', '#332a26', '#483c37', '#685a54', '#a89890'], '#0a0807', [-0.4, -0.04, 0.34, 0.68, 0.92]), COPR = M6(['#5a2c1c', '#80442c', '#aa6446', '#cc8864', '#ecb494', '#ffeadc'], '#341710', [-0.38, -0.02, 0.34, 0.66, 0.9]), RVAL = M6(['#701c14', '#9c2e20', '#cc4a34', '#ea7054', '#ffa88c', '#ffe4d8'], '#420e0a', [-0.38, -0.02, 0.34, 0.66, 0.9]), PFACE = M6(['#8a6c64', '#b0908a', '#d2b0a6', '#ecd2c8', '#fdf0ea', '#ffffff'], '#50382f'), OEYE = M6(['#7c2a10', '#b0441c', '#e06a38', '#ff9464', '#ffccac', '#ffffff'], '#3e1206', [-0.4, -0.06, 0.3, 0.6, 0.86]);
const valveSpider = (cv, S) => {
  const U = stand(S, 70, { fwd: 5, b: 1.2, low: 4, sq: 0.24 }), st = S.hit, cx = 14, c = U(cx, -43);
  // 上の 管（天井へ つながる）
  { const a = U(cx - 1, -64); cv.part({ ol: 'line', cast: false }); cv.stroke([a, [12, -91]], 2, PFACE); for (const y of [-74, -84]) { cv.part({ ol: 'line', cast: false }); cv.poly([[8.8, y - 1.8], [16, y - 1.8], [16, y + 1.8], [8.8, y + 1.8]], COPR, { n: [0, -0.1] }); } }
  // 足 = 管（ひじの つぎて）
  const leg = (h, k, f, r, m, near) => { const q = (near ? S.sway : S.sway2) * 0.5, A = U(...h), K = U(k[0] + q, k[1] - S.wind * 2 + S.down * 4), F = [f[0] + Math.sign(f[0] - 6) * S.down * 5, f[1]], M = [mix(K[0], F[0], 0.5), mix(K[1], F[1], 0.5)], bs = near ? 0 : -0.12; cv.part({ ol: 'line' }); cv.stroke([A, K], r, m, { bias: bs }); cv.part({ ol: 'line' }); cv.stroke([K, M], r, m, { bias: bs }); cv.part({ ol: 'line' }); cv.stroke([M, [F[0], F[1] - 4]], [r * 0.84, r * 0.7], m, { bias: bs }); const a = Math.atan2(F[1] - K[1], F[0] - K[0]); cv.part({ ol: 'line' }); cv.poly(at(M[0], M[1], a).all([[-1.7, -r * 1.3], [1.7, -r * 1.3], [1.7, r * 1.3], [-1.7, r * 1.3]]), COPR, { n: [0, -0.1], bias: bs }); cv.part({ ol: 'line' }); cv.ell(K[0], K[1], r * 1.36, r * 1.36, COPR, { bias: bs }); cv.part({ ol: 'soft', cast: false }); cv.ell(K[0], K[1], r * 0.5, r * 0.5, VSD); cv.part({ ol: 'line' }); cv.poly(shape([[F[0] - r * 1.1, F[1]], [F[0] - r * 0.8, F[1] - 4], [F[0] + r * 0.8, F[1] - 4], [F[0] + r * 1.1, F[1]]], 2), m, { n: 'sphere', bias: bs }); };
  leg([-4, -46], [-22, -60], [-44, -1], 2.6, VSD); leg([24, -50], [44, -62], [47, -1], 2.6, VSD);
  // 腹
  cv.part({ ol: 'line' }); cv.ell(c[0], c[1], 24.4, 24.4 - S.down * 3, VS); for (let i = 0; i < 12; i++) { const a = i * 0.5236 + 0.26; cv.part({ ol: 'soft', cast: false }); cv.ell(c[0] + Math.cos(a) * 22.4, c[1] + Math.sin(a) * (22.4 - S.down * 3), 1.4, 1.4, COPR); }
  cv.part({ ol: 'line', cast: false }); cv.ell(c[0], c[1], 20, 20, COPR); const f = cv.part({ ol: 'soft', cast: false }); cv.ell(c[0], c[1], 17.4, 17.4, PFACE, { bulge: 0.5 });
  // めもり（半円）・あぶない 赤い 所・針
  for (let i = 0; i <= 10; i++) { const a = 2.6 + i * 0.4084, q = (r) => [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; ink(cv, [q(i % 5 ? 13.6 : 11.6), q(15.4)], i > 7 ? '#c83a24' : '#5a3c34', i % 5 ? 2 : 3); } cv.part({ ol: 'none', cast: false }); cv.stroke(arc(c[0], c[1], 15.8, 15.8, 338, 385, 10), 0.9, RVAL);
  { const a = -0.75 + S.sway * 0.12 + (S.wind ? 1.0 : 0) + S.hit * 1.5 + (S.hurt ? 0.5 : 0) - S.down * 1.2, T = at(c[0], c[1], a + 0.5); cv.part({ ol: 'none', cast: false }); cv.poly(T.all([[-1.1, 3], [-1.1, -8], [0, -14], [1.1, -8], [1.1, 3]]), RVAL, { n: [0, 0] }); }
  valve(cv, [c[0], c[1] + 9.4], 6, S.t * 1.2566 + S.hit * 1.4, RVAL, 5); cv.part({ ol: 'soft', cast: false }); cv.ell(c[0], c[1], 2.2, 2.2, gold); cv.glaze(c[0] - 6, c[1] - 8.4, 6.4, 2.6, '#ffffff', 0.55, { rot: -0.6, parts: [f] });
  leg([-12, -40], [-35, -51], [-34, 0], 3.2, VS, true); leg([38, -42], [52, -52], [57, 0], 3.2, VS, true); leg([-10, -34], [-4, -27], [-11, 0], 2.8, VS, true); leg([36, -30], [45, -36], [45, 0], 3, VS, true);
  // 頭（はちまきの ような びょう）
  const H = at(...U(-20, -39 + st * 2), S.sway * 0.02 + st * 0.14 - S.wind * 0.1 + S.hurt * -0.1, 1);
  for (const d of [-1, 1]) { const T = at(...H([d * 4.4, 8]), -d * S.open * 0.5); cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -1], [d * 0.6, 4]]), [3.4, 2.8], VS); cv.part({ ol: 'line' }); lock(cv, T([d * 0.6, 5]), T([d * 1.4, 9]), T([-d * 1.6, 13]), 1.9, steel, { ol: 'line', root: false, tip: 0.14 }); }
  const h = cv.part({ ol: 'line' }), hc = H([-1, -1]); cv.poly(shape(H.all(mirror([[0, -13], [7, -11.6], [12, -5], [12, 3], [7, 9], [0, 10.4]])), 5), VS, { n: 'sphere', sph: [hc[0], hc[1], 14, 13] }); cv.part({ ol: 'soft', clip: h, cast: false }); cv.poly(shape(H.all([[-14, -8], [0, -10.6], [14, -8], [14, -4.4], [0, -7], [-14, -4.4]]), 3), COPR, { n: 'sphere' }); for (const x of [-8, 0, 8]) dot(cv, ...H([x, -7.6 + Math.abs(x) * 0.2]), 0.8, 0.8, '#ffeadc');
  for (const [x, y, r, d] of [[-4.6, -0.6, 3.3, -1], [4.6, -0.6, 3.3, 1], [-5.6, 5, 1.8, -1], [5.6, 5, 1.8, 1]]) { const p = H([x, y]); if (S.hurt && !S.shut && r > 3) { ouch(cv, p[0], p[1], 2.4, d, '#ff9464'); continue; } if (S.shut) { ink(cv, [[p[0] - r * 0.8, p[1]], [p[0] + r * 0.8, p[1]]], '#e06a38', r > 3 ? 3 : 2); continue; } if (S.hurt) continue; if (r > 3) cv.glaze(p[0], p[1], 5.6, 5.2, '#ff8a50', 0.34); cv.part({ ol: 'line', cast: false }); cv.ell(p[0], p[1], r + 0.7, r + 0.7, COPR); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], r, r, OEYE); dot(cv, p[0] - r * 0.3, p[1] - r * 0.36, r * 0.26 + 0.1, r * 0.26 + 0.1, '#ffffff'); }
  if (S.wind || S.hit) for (const d of [-1, 1]) ink(cv, H.all([[d * 1.6, -2.6], [d * 8, -5]]), '#100c0a', 4);
};
const steamFx = (g, S) => { for (const [x, y, p] of [[32, -66, 0], [36, -60, 0.5], [-28, -56, 0.25]]) { const k = (S.t + p) % 1; g.ell(x + k * 3, y - k * 12, 1.6 + k * 3, 1.4 + k * 2.4, '#ffffff', 0.42 * (1 - k), true); } if (S.hit) for (let i = 0; i < 9; i++) g.ell(-26 - i * 2.6, -26 + i * 1.6 - (i % 2) * 3, 2.6 + i * 0.7, 2.2 + i * 0.6, '#ffffff', 0.45 * S.hit, true); };

// ───── すいしょうの カニ: 青緑の こうらから 透きとおった すいしょうが 生える。はさみの 先も すいしょう
const CC = M6(['#16383f', '#245660', '#3a7c88', '#549ca6', '#86c8d0', '#d4f6f8'], '#0c2228', [-0.42, -0.06, 0.34, 0.7, 0.93]), CC2 = M6(['#102a30', '#1b434b', '#2c626c', '#42808a', '#6aa8b0', '#b0e0e4'], '#0a1a1e', [-0.42, -0.06, 0.34, 0.7, 0.93]), CRY = M6(['#3c94ac', '#68bcd0', '#a0e0ec', '#d0f6fa', '#f4ffff', '#ffffff'], '#205a6c');
const facet = (cv, p, a, L, w) => crystal(cv, p, a, L, w, CRY);
const crystalCrab = crab({
  m: CC, m2: CC2, cy: -39, sph: [40, 20], half: [[0, -55], [12, -56], [24, -51], [30, -47], [37.6, -39], [36, -30], [24, -21.6], [10, -19], [0, -18.6]], arm: [[31, -42], [41, -44], [46, -47]], armR: 4.8, rot: -0.2, open: 0.3, bow: 3.4, move: { sq: 0.3 }, legTip: 0.3,
  claw: { w: 9.2, h: 13, L: 11, tip: CRY, gap: 0.16, teeth: false, palm(cv, T, id) { cv.crease(T.all([[-6, -4], [-1, -9], [5, -6]]), 0.6, 0.26, { parts: [id] }); facet(cv, T([-7.6, -8]), T.rot * T.fx * 0 + (T.fx > 0 ? -2.5 : -0.64), 6, 1.7); } },
  legs: [[[33, -35], [47, -37], [61, -5], 3.9], [[32, -30], [44, -32], [55, -2.4], 4.2], [[26, -25], [37, -28], [46, -0.8], 4.5]],
  eye: { x: 10, y: -67, r: 4.8, base: [8, -53], iris: ['#164a58', '#3a9cb0', '#b8f4fa'], lid: 0.08 },
  back(cv, S) { const y = S.breath * -0.9 + S.wind * 3 + S.down * 14 + S.hurt * 2, x = S.hurt * 3 - S.hit * 3; for (const [a, b, r, L, w] of [[-26, -48, -2.0, 15, 3.2], [-19, -52, -1.78, 21, 3.8], [19, -52, -1.36, 20, 3.8], [26, -48, -1.1, 14, 3.2], [-1, -54, -1.6, 12, 3]]) facet(cv, [a + x, b + y], r, L, w); },
  shell(cv, U, S, id) {
    // けずった 面の ような こうら
    for (const l of [[[-34, -38], [-18, -44], [0, -40], [18, -44], [34, -38]], [[-18, -44], [-14, -55]], [[18, -44], [14, -55]], [[0, -40], [0, -20]], [[-18, -44], [-24, -26]], [[18, -44], [24, -26]]]) { cv.crease(l.map((p) => U(...p)), 0.6, -0.26, { parts: [id] }); cv.crease(l.map(([x, y]) => U(x + 0.8, y + 0.9)), 0.4, 0.26, { parts: [id] }); }
    cv.glaze(...U(-13, -50), 9, 2.4, '#e4ffff', 0.6, { rot: -0.24, parts: [id] });
    // 光る すじ（前の 絵の 白い 線）
    stars(cv, [[-21, -37], [-10, -45], [2.4, -42], [13, -47], [23, -37.4], [7.6, -30]].map((p) => U(...p)), [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], { line: CRY, m: M6(['#a0e8f0', '#ccf6fa', '#eeffff', '#ffffff', '#ffffff', '#ffffff'], '#2c6c7c'), r: [2.8, 3.2, 3.6, 3.2, 2.8, 3].map((r, i) => r * (1 + 0.16 * Math.sin((S.t + i * 0.17) * 6.283))), w: 0.8, glow: '#a8f4ff' });
    for (const [x, y, a, L, w] of [[-29, -31, -2.3, 8, 2], [29, -31, -0.84, 8, 2]]) facet(cv, U(x, y), a, L, w); mouth(cv, S, U(0, -24.6), 3, { col: '#0c2228' });
  },
});
const crystalFx = twinkle([[-48, -78, 2, 0], [41, -82, 4, 0.3], [0, -88, 2, 0.6], [51, -36, 2, 0.8], [-38, -12, 3, 0.45], [20, -8, 3, 0.15]], '#f0ffff');

// ───── みずうみガニ: 湖の むらさきの カニ。さざ波の もようの こうら、大きな まるい はさみ
const LC = M6(['#242050', '#34306c', '#4a4488', '#605aa6', '#8a84cc', '#d6d2fa'], '#181538', [-0.42, -0.06, 0.34, 0.7, 0.93]), LC2 = M6(['#1e1b46', '#2e2a60', '#423d7c', '#5a549a', '#807ac0', '#c4c0f0'], '#12102a', [-0.42, -0.06, 0.34, 0.7, 0.93]), LCB = M6(['#7470b0', '#9590cc', '#b6b2e4', '#d4d0f6', '#f0eeff', '#ffffff'], '#3e3a74');
const lakeCrab = crab({
  m: LC, m2: LC2, cy: -33, sph: [36, 20], half: [[0, -48.6], [10, -47.6], [20, -44], [28, -38], [32.6, -29], [29, -20], [18, -14.6], [0, -12.8]], arm: [[25, -36], [33, -41], [36, -45]], armR: 5.4, rot: -0.2, open: 0.14, bow: 1.8, legTip: 0.45,
  claw: { w: 12, h: 13, L: 14, gap: 0.1, palm(cv, T, id) { for (const [x, y] of [[-5, -6], [0, -9], [5, -6], [0, -4]]) { const p = T([x, y]); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], 1.3, 1.2, LCB, { n: [-0.2, -0.3] }); } cv.glaze(...T([-5, -9]), 3.2, 1.6, '#f4f2ff', 0.7, { rot: -0.5 * T.fx }); } },
  legs: [[[25, -26], [35, -28], [39, -4], 3.6], [[22, -21], [30, -23], [32, -1.2], 3.9], [[16, -16], [21, -17], [21, -0.6], 4.1]],
  eye: { x: 10.4, y: -59, r: 6.6, base: [8.4, -45], iris: ['#1c1846', '#4c449c', '#b0a8ff'], lid: 0.06, pr: 0.6, ir: 0.74 },
  shell(cv, U, S, id) {
    // さざ波の もよう
    for (const [y, w] of [[-41, 17], [-35.4, 24], [-29.6, 27]]) { const P = []; for (let i = 0; i <= 12; i++) { const u = i / 12 * 2 - 1; P.push(U(u * w, y + u * u * 3 + Math.sin(i * 1.571 + S.t * 6.283) * 0.8)); } cv.crease(P, 0.6, -0.24, { parts: [id] }); cv.crease(P.map(([x, q]) => [x, q + 1.2]), 0.46, 0.26, { parts: [id] }); }
    cv.glaze(...U(-15, -42), 6, 2, '#f0eeff', 0.65, { rot: -0.34, parts: [id] });
    for (const d of [-1, 1]) for (const [x, y, a] of [[29.4, -35.6, 0.9], [24, -41, 0.6]]) spike(cv, U(d * x, y), -Math.PI / 2 + d * a, 4.4, 1.9, LC);
    cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape(mirror([[0, -27.4], [8, -26.8], [12.6, -22.6], [9, -18], [0, -16.4]]).map((p) => U(...p)), 4), LCB, { n: 'sphere' }); mouth(cv, S, U(0, -23), 3.4, { col: '#2e2a60' }); for (const d of [-1, 1]) blush(cv, ...U(d * 16.6, -23), 2.6, 1.5, '#ff9ad8', 0.45);
  },
  front(cv, U, S) { const w = S.sway * 0.8; for (const [x, r] of [[-3, 1.8], [3.6, 1.3]]) { cv.part({ ol: 'line', cast: false }); const p = U(x + w, -17.6 - S.t * 2); cv.ell(p[0], p[1], r, r, LCB, { bias: 0.2 }); } },
});
const rippleFx = (g, S) => { for (const [x, y, r, p] of [[-46, -72, 1.6, 0], [46, -74, 1.4, 0.4], [-8, -14, 1.5, 0.7]]) { const k = (S.t + p) % 1, q = r * (0.6 + k * 0.6); g.ell(x + Math.sin(k * 6) * 1.6, y - k * 6, q, q, '#e4e8ff', 0.5 * (1 - k)); } if (S.hit) for (const d of [-1, 1]) for (let i = 0; i < 5; i++) g.ell(d * (34 + i * 2), -8 - Math.sin(i * 0.8) * 9, 1.4, 1.8, '#a8c8ff', 0.8 * S.hit); };

export const D1B_BUG = {
  c12c_beetle: { size: [56, 44], u: 2, pad: [6, 3], kind: 'dash', paint: pump, over: waterFx },
  c13c_beetle: { size: [67, 53], u: 2, pad: [4, 3], kind: 'dash', paint: windmill, over: creak },
  c10g_beetle: { size: [56, 48], u: 2, pad: [5, 4], kind: 'dash', paint: rootBug, over: seedFx },
  c9a_yamimushi: { size: [44, 34], u: 2, pad: [3, 2], kind: 'bite', paint: darkBug, over: gloom },
  c9c_scarab: { size: [32, 28], u: 2, pad: [4, 3], kind: 'dash', paint: scarab, over: goldFx },
  amber_moth: { size: [56, 46], u: 2, pad: [3, 3], kind: 'cast', paint: amberMoth, over: scaleFx },
  c12c_spider: { size: [60, 46], u: 2, pad: [3, 2], kind: 'cast', paint: valveSpider, over: steamFx },
  c9b_crab: { size: [64, 48], u: 2, pad: [4, 2], kind: 'swing', paint: crystalCrab, over: crystalFx },
  c12d_crab: { size: [53, 38], u: 2, pad: [4, 4], kind: 'swing', paint: lakeCrab, over: rippleFx },
};
