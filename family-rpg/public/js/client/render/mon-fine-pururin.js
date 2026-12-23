// こまかい ぷるりんの 家族。体・顔・とがりは 1つの 作り（blob）で、色と かざりだけ 1ぴきずつ
//   割合（体・目・口の いち）は これまでの 絵（monsters.js の jelly）と おなじ: 横に 広い たまご形・上に とがり・左上に つや
//   とがりは くるんと 巻いて おくれて ゆれる。体は 透けて、下に 光が たまる
import { M6, tone, gem6, fineMat, mixC, shape, curve, mirror, ink, dot, ouch, blush, lock, at, starPts, spike, mix, arc } from './mon-fine-kit.js';

const gold = tone('gold'), silver = tone('silver');
// 色の だんを なめらかに（ゼリーの つや）。r … 6色、th … さかい
const softs = new Map();
function soft(r, ln, th = [-0.62, -0.28, 0.1, 0.6, 0.94]) {
  const k = r.join() + th;
  if (softs.has(k)) return softs.get(k);
  const cols = [r[0]], ths = [];
  th.forEach((t, i) => { for (const [d, q] of [[-0.12, 0.2], [-0.06, 0.4], [0, 0.6], [0.06, 0.8], [0.12, 1]]) { ths.push(t + d); cols.push(mixC(r[i], r[i + 1], q)); } });
  const m = fineMat({ r: cols, th: ths, ln });
  softs.set(k, m);
  return m;
}
const skin = (r, ln, o) => ({ m: soft(r, ln, o.th), line: ln, lid: mixC(r[3], ln, 0.14), eye: '#101a3e', iris: ['#1e48b0', '#3f8cf0', '#8fe0ff'], cheek: '#ff86b0', clear: 1.3, ...o });
export const SKINS = {
  sky: skin(['#1f3f9f', '#2a62ce', '#3a88ee', '#4fa8ff', '#80c6ff', '#e0f6ff'], '#142a6e', { deep: '#2450c0', glow: '#8ff0ff', rim: '#c8f6ff' }),
  red: skin(['#8a1c2c', '#b42e36', '#dc443e', '#fc6050', '#ff8c74', '#ffe8dc'], '#5a1024', { deep: '#b02438', glow: '#ffc890', rim: '#ffe0c8', iris: ['#7a2a1c', '#c8583a', '#ffc08a'], eye: '#2a0e1c', cheek: '#ff4a78' }),
  ice: skin(['#3a78b8', '#5aa4dc', '#7cccf4', '#9ae6ff', '#ccf4ff', '#ffffff'], '#20508c', { deep: '#4a90d0', glow: '#e8ffff', rim: '#ffffff' }),
  silver: skin(['#3c4266', '#666e92', '#949db8', '#bec6d8', '#e0e5f0', '#ffffff'], '#30344e', { deep: '#6a7298', glow: '#ffffff', rim: '#ffffff', metal: '#717a9e', iris: ['#3a4a8a', '#7a90d0', '#d0e4ff'], clear: 0.6 }),
  gold: skin(['#7a4a0e', '#b47a18', '#e4aa28', '#ffd23a', '#ffe98a', '#fffce0'], '#4a2a0a', { deep: '#b87a14', glow: '#fff4b0', rim: '#fffbd8', metal: '#c88a1c', iris: ['#6a3a10', '#b8761e', '#ffd878'], eye: '#2a160a', clear: 0.6 }),
  sea: skin(['#0e5a6a', '#1c8288', '#30aca8', '#4ad0c8', '#96ecdc', '#ecfffa'], '#0a3c4a', { deep: '#187888', glow: '#b8fff0', rim: '#d8fff8', iris: ['#0e6a7a', '#28a8b0', '#90f4e8'] }),
  moon: skin(['#342a78', '#54449e', '#6e5cc4', '#8a78e0', '#bcaef6', '#f2eeff'], '#221a54', { deep: '#4a3a9c', glow: '#ffd8f8', rim: '#e4dcff', iris: ['#3e2e90', '#7a62d8', '#d0c0ff'], eye: '#1a1240' }),
  glow: skin(['#1c6a3c', '#2e9650', '#50c468', '#7ae890', '#b8fab8', '#f4fff0'], '#10462c', { deep: '#289050', glow: '#fbffb0', rim: '#ecffd8', iris: ['#1a6a4a', '#30b070', '#b0ffc0'], eye: '#0e2a24', clear: 1.7 }),
  snow: skin(['#6a86b8', '#94b4dc', '#bcd4f0', '#dcecfc', '#f4faff', '#ffffff'], '#44608c', { deep: '#88acd8', glow: '#ffffff', rim: '#ffffff', iris: ['#2a50a0', '#5a90e0', '#b8e0ff'], cheek: '#ff7a9a' }),
  ore: skin(['#34302e', '#4e4844', '#6c645e', '#8c847c', '#b0a89e', '#dcd6cc'], '#201c1c', { deep: '#48403c', glow: '#b8b0a4', rim: '#c8c0b4', clear: 0.25, rock: true, iris: ['#5a3a20', '#a06a34', '#e8b870'], eye: '#1c1412', cheek: null }),
  magma: skin(['#7a1410', '#b42c14', '#e44c1c', '#ff6e2a', '#ffa850', '#fff0b0'], '#4a0c10', { deep: '#c0300c', glow: '#ffe45a', rim: '#ffd880', iris: ['#8a2a08', '#e07818', '#ffe070'], eye: '#2a0a0a', cheek: null }),
  hot: skin(['#7a5410', '#b48818', '#e4b828', '#ffda48', '#fff094', '#fffde0'], '#4a320a', { deep: '#c08c14', glow: '#fffbc0', rim: '#fff6b8', iris: ['#7a4a08', '#c88a1c', '#ffe070'], eye: '#2a1a08', cheek: null }),
  sand: skin(['#7a5020', '#a8762e', '#d09a40', '#eebc58', '#fcdc94', '#fff8e0'], '#4a2e12', { deep: '#b07c30', glow: '#fff0b8', rim: '#fff0c8', iris: ['#6a3e14', '#b0742a', '#f4cc80'], eye: '#2a180a', clear: 0.7 }),
  leaf: skin(['#1e6a34', '#36923e', '#58ba58', '#7cda74', '#b4f49c', '#f4ffe4'], '#12442a', { deep: '#2e8c3c', glow: '#e8ffa0', rim: '#e4ffc8', iris: ['#1a6a3a', '#38a858', '#b0f4a0'], eye: '#0e2a1c' }),
  star: skin(['#0a0f38', '#141b52', '#1c266c', '#283686', '#4256ac', '#a4b8f8'], '#080c2a', { deep: '#141c5a', glow: '#8a9cff', rim: '#a0b8ff', iris: ['#2a3a9a', '#6a8cf0', '#d0e4ff'], eye: '#070a24', stars: true }),
  dim: skin(['#1a1a22', '#2c2c36', '#3e3e4a', '#52525e', '#787886', '#c4c4d0'], '#0e0e16', { deep: '#26262e', glow: '#8c8ca0', rim: '#9c9cb0', iris: ['#3a3a5a', '#70709a', '#c0c0e0'], eye: '#0a0a14', stars: true, cheek: null, clear: 0.8 }),
  lake: skin(['#2c5668', '#457686', '#6496a4', '#88b4be', '#bcdce0', '#f4ffff'], '#1c3c4c', { deep: '#3a6c80', glow: '#d8ffff', rim: '#e8ffff', iris: ['#1e5a70', '#4a9ab0', '#b0f0f4'], clear: 1.9 }),
  dew: skin(['#4a7c8c', '#6c9eac', '#8cbcc8', '#aed4dc', '#dcf2f4', '#ffffff'], '#305868', { deep: '#6098a8', glow: '#ffffff', rim: '#ffffff', iris: ['#2a6a80', '#5aacbe', '#c0f4f8'], clear: 1.9 }),
  jam: skin(['#7a0e32', '#a4183e', '#c6264a', '#e43a5e', '#f8687c', '#ffdcdc'], '#4e0824', { deep: '#a01038', glow: '#ff9a70', rim: '#ffc0b8', iris: ['#7a1a2c', '#c84050', '#ffb0a8'], eye: '#2a0818', cheek: '#ff5a8a', clear: 1.6 }),
  rose: skin(['#8a2a6a', '#b8468c', '#dc62a8', '#ff7cc0', '#ffb2da', '#fff0f8'], '#581a48', { deep: '#c0408c', glow: '#ffe0f4', rim: '#ffd8ee', iris: ['#7a2a7a', '#c050b0', '#ffb8f0'], eye: '#2c0e30', cheek: '#ff4a88' }),
};
const mouthM = M6(['#3a0c22', '#54142e', '#701e3c', '#8c2e4c', '#a84460', '#c86078'], '#2a0a1c', [-0.2, 0.3, 0.6, 0.85, 0.97]);
const tongueM = M6(['#a83a58', '#d85c74', '#f47e90', '#ff9ca6', '#ffc4c8', '#ffeaea'], '#7a2440');
const YELLOW = soft(['#a86a14', '#d89a20', '#f8c43a', '#ffe06a', '#fff2a8', '#ffffff'], '#6a3e0e');

const MOONM = M6(['#b87c1c', '#e0a82c', '#fccc48', '#ffe07a', '#fff2b0', '#ffffff'], '#6a4210');
const TIP = [[0, -36], [-0.9, -42.6], [1.3, -48], [6.6, -49], [8.6, -45.6]], TIPR = [7.4, 4.3, 2.8, 2.2, 1.4];

// ───────────── 体と 顔 ─────────────
// o: C, s（大きさ）, x・y（ずれ）, tip（false … なし）, tipM（とがりの 色）, flat（たての ちぢみ）, look（顔: happy・angry・sulk・lady）, noFace, bub, calm（すわり）
// へんじ: { P(x, y) … 体の ざひょう → 絵、id, s }
export function blob(cv, S, o = {}) {
  const C = o.C, s = o.s || 1, fl = o.flat || 1, soften = o.calm ?? 1;
  const sy = 1 + (0.035 * S.breath - 0.16 * S.wind + 0.1 * S.hit - 0.12 * S.hurt - 0.5 * S.down) * soften, sx = 1 + (1 - sy) * (S.down ? 0.2 : 0.55), lean = -S.lean * 1.3 * soften;
  const X0 = o.x || 0, Y0 = o.y || 0, P = (x, y) => [X0 + (x * sx + lean * (y / 30)) * s, Y0 + y * sy * s * fl];
  const N = 40, RX = 26.6, cy = -20.6, wob = S.sway * 1.4 - S.lean * 2;
  const body = [], gap = o.tip === false ? 0 : 0.6, NN = o.tip === false ? N - 1 : N;
  for (let i = 0; i <= NN; i++) { const a = -Math.PI / 2 + gap + (i / N) * (Math.PI * 2 - gap * 2), q = Math.sin(a); body.push(P(Math.cos(a) * RX * (1 - 0.05 * Math.max(0, -q)), cy + q * (q < 0 ? 19.6 : 19.8))); }
  let outline = body, T = null, n = 0, rad = null;
  if (o.tip !== false) {
    T = curve(TIP.map(([x, y], i) => P(x + wob * (i / 4) ** 1.6 * 1.6, y)), 7); n = T.length - 1;
    rad = (i) => { const u = (i / n) * 4, k = Math.min(3, Math.floor(u)); return mix(TIPR[k], TIPR[k + 1], u - k) * s; };
    const L = [], R = [];
    T.forEach((p, i) => { const a = T[Math.max(0, i - 1)], b = T[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, r = rad(i); R.push([p[0] + nx * r, p[1] + ny * r]); L.push([p[0] - nx * r, p[1] - ny * r]); });
    const e = T[n], lr = rad(n), dir = Math.atan2(e[1] - T[n - 1][1], e[0] - T[n - 1][0]), cap = [-0.9, 0, 0.9].map((a) => [e[0] + Math.cos(dir + a) * lr, e[1] + Math.sin(dir + a) * lr]);
    const J = Math.round(n * 0.34), join = (a, b, d) => { const q = P(d * 6.2, -39.2), w = []; for (let i = 1; i < 8; i++) { const u = i / 8, v = 1 - u; w.push([v * v * a[0] + 2 * u * v * q[0] + u * u * b[0], v * v * a[1] + 2 * u * v * q[1] + u * u * b[1]]); } return w; };
    outline = [...body, ...join(body[N], L[J], -1), ...L.slice(J), ...cap, ...R.slice(J).reverse(), ...join(R[J], body[0], 1)];
    if (R[J][0] < L[J][0]) outline = [...body, ...join(body[N], R[J], -1), ...R.slice(J), ...cap.reverse(), ...L.slice(J).reverse(), ...join(L[J], body[0], 1)];
  }
  const id = cv.part({ ol: 'line' }), c = P(0, cy), top = (P(0, -39.4)[1] + cv.oy) * cv.k;
  // tex: とがりは 体の つづきの 明るさで（まん中に 色の 切れ目を ださない）
  cv.poly(outline, C.m, { n: 'sphere', sph: [c[0], c[1], RX * 1.02 * s, 21 * s * fl], cx: 0.94, cy: 0.94, tex: (ix, iy) => (iy < top ? 0.1 : 0) });
  const g = (x, y, rx, ry, col, a, rot = 0) => { const p = P(x, y); cv.glaze(p[0], p[1], rx * s, ry * s, col, a, { parts: [id], rot }); };
  const t = C.clear;
  if (o.tip !== false) {
    // とがりの かげ（曲がりの 内がわに そって）と つや
    if (o.tipM) { cv.part({ ol: 'none', clip: id, cast: false }); const k = Math.round(n * 0.3); cv.stroke(T.slice(k), T.slice(k).map((_, i) => rad(i + k) * 1.5), o.tipM, { lw: 0.7 }); cv.glaze(T[k][0], T[k][1] + 1.6 * s, 5.4 * s, 2.4 * s, mixC('#ffd66b', '#ffffff', 0.1), 0.4, { parts: [id] }); }
    const tid = cv.cur;
    if (!o.tipM) for (let i = Math.round(n * 0.3); i <= n; i++) { const a = T[Math.max(0, i - 1)], b = T[Math.min(n, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d, r = rad(i); cv.glaze(T[i][0] + nx * r * 0.72, T[i][1] + ny * r * 0.72, r * 0.62, r * 0.62, C.deep, 0.16, { parts: [id] }); }
    { const i = Math.round(n * 0.46), p = T[i], r = rad(i), ang = Math.atan2(T[i + 1][1] - T[i - 1][1], T[i + 1][0] - T[i - 1][0]); cv.glaze(p[0] - r * 0.4, p[1], r * 0.3, r * 0.95, '#ffffff', 0.8, { parts: [id, tid], rot: ang + 1.57 }); }
  }
  const arcs = (a0, a1, k, r, col, al = 1) => { const Q = []; for (let i = 0; i <= 14; i++) { const a = mix(a0, a1, i / 14) * Math.PI / 180; Q.push(P(Math.cos(a) * RX * k, cy + Math.sin(a) * 19.8 * k)); } for (let i = 0; i < 14; i++) { const w = Math.sin(((i + 0.5) / 14) * Math.PI), p = Q[i], q = Q[i + 1]; cv.glaze((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.7, r * s * (0.5 + 0.7 * w), col, (0.4 + 0.35 * w) * al, { parts: [id], rot: Math.atan2(q[1] - p[1], q[0] - p[0]) }); } };
  if (C.metal) {
    // 金ぞく: うつりこみの おび → 下から 照り返し
    for (const [k, a] of [[1, 0.2], [0.8, 0.22], [0.56, 0.22]]) g(1, -8.6, 25 * k, 5 * k, C.metal, a); g(2, -3.4, 18, 2.2, C.glow, 0.6); g(17, -31, 1.5, 6, '#ffffff', 0.75, -0.7); g(20.4, -27, 0.9, 3, '#ffffff', 0.7, -0.6);
  } else if (!C.rock) {
    g(-3, -24, 21, 13, C.deep, 0.09 * t); g(-4, -25, 15, 9, C.deep, 0.08 * t);
    for (const [k, a] of [[1, 0.1], [0.86, 0.1], [0.72, 0.12], [0.56, 0.14], [0.4, 0.16], [0.24, 0.18]]) g(5, -6.6, 20 * k, 6.6 * k, C.glow, a * t, -0.08);
    g(15, -9, 7, 3.4, '#ffffff', 0.12 * t, -0.62); g(15.6, -8.8, 4.6, 2, '#ffffff', 0.12 * t, -0.62);
  }
  arcs(8, 96, 0.92, 0.8, C.rim, C.rock ? 0.4 : 1); if (t > 1) arcs(116, 160, 0.92, 0.55, C.rim);
  if (C.stars) for (const [x, y, r, p] of [[-15, -9, 1.7, 0], [-6, -4.6, 1.1, 0.3], [9, -6.4, 1.3, 0.6], [16, -11, 1.8, 0.15], [20, -22, 1.4, 0.5], [13, -32, 1.1, 0.8], [-20, -17, 1.1, 0.7], [3, -34, 1, 0.45]]) { const q = P(x, y), k = 0.6 + 0.4 * Math.sin((S.t + p) * 6.283); cv.part({ ol: 'none', cast: false, clip: id }); cv.poly(starPts(q[0], q[1], r * s * k, 0.34), M6(['#d8e4ff', '#e4ecff', '#f0f4ff', '#ffffff', '#ffffff', '#ffffff']), { n: [-0.3, -0.5] }); } else if (o.bub !== false && !C.metal && !C.rock) {
    for (const [x, y, r, p] of [[16.6, -28.4, 1.5, 0], [20.4, -22.4, 0.9, 0.4], [-20, -11.6, 1.1, 0.7], [10, -33.4, 0.8, 0.2]]) { const q = P(x + S.sway * 0.4, y - 1.4 * Math.sin((S.t + p) * 6.283)), b = r * s; cv.glaze(q[0], q[1], b, b, C.rim, 0.55, { parts: [id] }); cv.glaze(q[0] + b * 0.2, q[1] + b * 0.2, b * 0.62, b * 0.62, C.glow, 0.35, { parts: [id] }); cv.glaze(q[0] - b * 0.3, q[1] - b * 0.35, b * 0.36, b * 0.36, '#ffffff', 0.95, { parts: [id] }); }
  }
  // ひだりうえの 白い つや（これまでと おなじ 2つ）
  g(-13.4, -31, 6.8, 3.4, '#ffffff', C.rock ? 0.25 : 0.5, -0.56); g(-13.6, -31.2, 5.4, 2.5, '#ffffff', C.rock ? 0.2 : 0.85, -0.56); g(-19.6, -23, 1.9, 2.9, '#ffffff', C.rock ? 0.3 : 0.85, 0.3);
  const B = { P, id, s, C };
  if (!o.noFace) face(cv, S, B, o);
  return B;
}
function face(cv, S, B, o) {
  const { P, s, C } = B, look = o.look || 'happy', fy = o.faceY || 0;
  if (C.cheek) for (const d of [-1, 1]) { const p = P(d * 15.4, -14.6 + fy); blush(cv, p[0], p[1], 4 * s, 2.3 * s, C.cheek, 0.62); }
  const ew = 4.9 * s, eh = 6.2 * s;
  for (const d of [-1, 1]) {
    const p = P(d * 7.8, -21.8 + fy);
    if (S.hurt && !S.shut) { cv.part({ ol: 'none', cast: false }); ouch(cv, p[0], p[1], 3.4 * s, d, C.eye, 3); continue; }
    if (S.shut) { ink(cv, curve([[p[0] - ew * 0.86, p[1] + 0.2], [p[0], p[1] + 2.2 * s], [p[0] + ew * 0.86, p[1] + 0.2]], 6), C.eye, 3); continue; }
    cv.part({ ol: 'none', cast: false }); cv.free = true;
    dot(cv, p[0], p[1], ew + 0.55, eh + 0.55, C.line); dot(cv, p[0], p[1], ew, eh, '#ffffff');
    const q = [p[0] - d * ew * 0.1, p[1] + 0.3], iw = ew * 0.84, ih = eh * 0.9;
    dot(cv, q[0], q[1], iw, ih, C.eye); dot(cv, q[0], q[1] + ih * 0.4, iw * 0.8, ih * 0.52, C.iris[0]); dot(cv, q[0], q[1] + ih * 0.56, iw * 0.64, ih * 0.34, C.iris[1]); dot(cv, q[0], q[1] + ih * 0.7, iw * 0.4, ih * 0.17, C.iris[2]);
    dot(cv, q[0], q[1] - ih * 0.06, iw * 0.4, ih * 0.4, C.eye);
    dot(cv, q[0] - iw * 0.3, q[1] - ih * 0.42, iw * 0.4, ih * 0.3, '#ffffff'); dot(cv, q[0] + iw * 0.4, q[1] + ih * 0.3, iw * 0.2, ih * 0.15, '#ffffff');
    cv.free = false;
    // まぶた（おこる・すねる）
if (look === 'angry' || look === 'sulk') {
      const Z = cv.k, X = cv.tx(p[0]) * Z, Y = cv.ty(p[1]) * Z, RX = (ew + 0.55) * Z, RY = (eh + 0.55) * Z, t0 = look === 'angry' ? -0.2 : -0.5, t1 = look === 'angry' ? -0.78 : -0.3; // そと → うちの 高さ
      for (let j = Math.floor(-RY); j <= RY; j++) for (let i = Math.floor(-RX); i <= RX; i++) { const u = i / RX, v = j / RY, w = u * d; if (u * u + v * v > 1) continue; const y = mix(t1, t0, (w + 1) / 2) ; if (v < (look === 'angry' ? mix(-0.2, -0.78, (w + 1) / 2) : y)) cv.px(X + i, Y + j, C.lid); }
      const hi = look === 'angry' ? [-0.2, -0.78] : [t1, t0], e = curve([[p[0] - d * (ew + 0.9), p[1] + eh * hi[0]], [p[0] + d * (ew + 1.1), p[1] + eh * hi[1]]], 5);
      cv.part({ ol: 'none', cast: false }); cv.stroke(e, (look === 'angry' ? 1.2 : 0.62) * s, M6([C.line, C.line, C.line, C.line, C.line, C.line]));
    }
    if (look === 'lady') for (const k of [0, 1, 2]) ink(cv, [[p[0] + d * ew * (0.72 + k * 0.12), p[1] - eh * (0.8 - k * 0.24)], [p[0] + d * (ew + 2.2 + (k === 1 ? 0.8 : 0)), p[1] - eh * (1.12 - k * 0.3)]], C.eye, 2);
  }
  const p = P(0, -13.6 + fy), k = S.open;
  if (look === 'sulk' || (look === 'frown' && k < 0.3)) { ink(cv, curve([[p[0] - 2.6 * s, p[1] + 2.8 * s], [p[0], p[1] + 0.8 * s], [p[0] + 2.6 * s, p[1] + 2.8 * s]], 5), C.eye, 3); return; }
  const w = ((look === 'angry' ? 4.6 : 3.9) + k * 0.9) * s, h = ((look === 'angry' ? 3.8 : 4.3) + k * 2.4 - S.down * 1.6) * s;
  const m = cv.part({ ol: 'line', cast: false, lc: '#2a0a1c' }); cv.poly(shape([[p[0] - w, p[1] - 0.7 * s], [p[0] - w * 0.4, p[1] + 0.25], [p[0] + w * 0.4, p[1] + 0.25], [p[0] + w, p[1] - 0.7 * s], [p[0] + w * 0.78, p[1] + h * 0.6], [p[0], p[1] + h], [p[0] - w * 0.78, p[1] + h * 0.6]], 5), mouthM, { n: [0, 0] });
  cv.part({ ol: 'none', clip: m, cast: false }); cv.ell(p[0] + 0.3, p[1] + h * 0.98, w * 0.7, h * 0.46, tongueM); cv.glaze(p[0] - 0.6 * s, p[1] + h * 0.78, 0.9 * s, 0.4 * s, '#ffffff', 0.7);
  if (look === 'angry') { cv.part({ ol: 'none', cast: false }); const f = [p[0] - w * 0.55, p[1] + 0.1]; cv.poly([[f[0] - 1.2 * s, f[1]], [f[0] + 1.2 * s, f[1]], [f[0], f[1] + 2.4 * s]], M6(['#e8e0d0', '#f0e8d8', '#f8f4e8', '#ffffff', '#ffffff', '#ffffff']), { n: [-0.3, -0.4] }); }
}
// 地面に うつる 光
export const floor = (C, s = 1, x = 0) => (g, S) => { const w = 27 * s * (1 + S.down * 0.12 + S.wind * 0.06 - S.hit * 0.04); g.ell(x + 1.5, 0.4, w + 3, 2.6, mixC(C.line, '#000000', 0.1), 0.22, true); if (!C.rock) g.ell(x + 3, 0.6, w * 0.7, 2, C.glow, C.metal ? 0.2 : 0.45, true); };
const twinkle = (list, col = '#fff2b0') => (g, S) => { for (const [x, y, r, p, c] of list) g.star(x, y, r * (0.3 + 0.8 * Math.sin(((S.t + p) % 1) * Math.PI)), c || col, 0.95); };

// ───────────── かざり ─────────────
// きずなの 星の かんむり（まえの 絵の 金の かんむり）
function crown(cv, x, y, k, o = {}) {
  const K = (a, b) => [x + a * k, y + b * k], n = o.big ? 1 : 0;
  cv.part({ ol: 'line' }); cv.poly((n ? [[-15, 3], [-17.6, -9], [-9.6, -2.4], [-6.4, -12], [0, -3.6], [6.4, -12], [9.6, -2.4], [17.6, -9], [15, 3], [7, 5], [0, 5.6], [-7, 5]] : [[-13, 3], [-14.4, -9], [-7, -2.6], [0, -13.6], [7, -2.6], [14.4, -9], [13, 3], [6.4, 4.8], [0, 5.4], [-6.4, 4.8]]).map((p) => K(...p)), gold, { n: 'sphere', cx: 0.75, cy: 0.6 });
  cv.part({ ol: 'soft', cast: false }); const w = n ? 15 : 13; cv.stroke(curve([K(-w, 2.2), K(0, 4.6), K(w, 2.2)], 6), 1 * k, gold);
  for (const [a, b] of n ? [[-17.6, -9.8], [-6.4, -12.8], [6.4, -12.8], [17.6, -9.8]] : [[-14.4, -9.8], [14.4, -9.8]]) { cv.part({ ol: 'line', cast: false }); cv.ell(...K(a, b), 1.7 * k, 1.7 * k, M6(['#8890b8', '#b8c0dc', '#dce4f4', '#f4f8ff', '#ffffff', '#ffffff'], '#50507a')); }
  if (!n) { cv.part({ ol: 'line', cast: false }); cv.poly(starPts(...K(0, -13.8), 3.8 * k, 0.5), YELLOW, { n: 'bevel', bw: 1.3 * k }); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...K(0, -0.6), 2.7 * k, 3 * k, gem6(o.gem || '#e8384a')); for (const d of [-1, 1]) { cv.part({ ol: 'soft', cast: false }); cv.ell(...K(d * 8, -0.2), 1.4 * k, 1.5 * k, gem6(o.gem2 || '#38b8e8')); }
}
// 頭の 貝がら（海・湖の ぷるりん）
function shell(cv, B, S, m) {
  const p = B.P(S.sway * 0.6, -41.4), T = at(p[0], p[1], 0.12 + S.sway * 0.06, B.s);
  cv.part({ ol: 'line' }); cv.poly(shape(T.all([[-2.6, 3.4], [-3.4, 0], [-9.4, -5], [-7.6, -10], [-3.6, -11.6], [0, -12.2], [3.6, -11.6], [7.6, -10], [9.4, -5], [3.4, 0], [2.6, 3.4]]), 4), m, { n: 'sphere' }); const id = cv.cur;
  for (const x of [-5.6, -2, 2, 5.6]) { cv.crease(T.all([[x * 0.24, 0.6], [x * 1.1, -10]]), 0.5 * B.s, -0.36, { parts: [id] }); cv.crease(T.all([[x * 0.24 - 0.7, 0.6], [x * 1.1 - 0.9, -10]]), 0.34 * B.s, 0.26, { parts: [id] }); }
  cv.part({ ol: 'line', cast: false }); cv.ell(...T([0, 1.6]), 2.2 * B.s, 1.7 * B.s, m);
}
function shard(cv, a, b, w, m) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * w, ny = ux * w, q = [mix(a[0], b[0], 0.7), mix(a[1], b[1], 0.7)], e = nx < 0 ? 1 : -1;
  cv.part({ ol: 'line', cast: false }); cv.poly([[a[0] + nx * 0.8 * e, a[1] + ny * 0.8 * e], [q[0] + nx * e, q[1] + ny * e], b, q, a], m, { n: [-0.5, -0.45] });
  cv.part({ ol: 'none', cast: false }); cv.poly([a, q, b, [q[0] - nx * e, q[1] - ny * e], [a[0] - nx * 0.8 * e, a[1] - ny * 0.8 * e]], m, { n: [0.62, 0.1] });
}
const ICEM = M6(['#4a88c0', '#74b4e0', '#a8dcf8', '#d4f4ff', '#ffffff', '#ffffff'], '#285888'), CRY = M6(['#2a6a9c', '#4c98c4', '#7cc4e4', '#b0e6f8', '#e8fcff', '#ffffff'], '#1c4468');
const WHITE = M6(['#8098c4', '#b0c4e4', '#d4e2f4', '#eef5fd', '#ffffff', '#ffffff'], '#5a70a0'), PINK = M6(['#a83a6a', '#d05c8c', '#f084ac', '#ffaac8', '#ffd4e4', '#ffffff'], '#6a1e46'), LEAFM = M6(['#1c5a34', '#2c7c40', '#46a250', '#74c866', '#b0ec94', '#f0ffe0'], '#123a24'), RED = M6(['#5a1226', '#8c1f34', '#c4343f', '#e65a50', '#fa8e76', '#ffd4bc'], '#3e0c1e');

const simple = (C, o = {}) => (cv, S) => { o.back?.(cv, S); const B = blob(cv, S, { C, ...o }); o.deco?.(cv, S, B); };
const big = (size, C, o = {}, x = {}) => ({ size, u: 2, pad: [2, 3], kind: 'dash', paint: simple(C, o), under: floor(C, o.s || 1), ...x });
const K = SKINS;

// マグマ・ねっぷう: ひえた 岩の かけら（中が 光る）・したたり
function crust(cv, S, B, dark, hotc) {
  for (const [x, y, a, w, h] of [[-17.6, -30, -0.6, 5.4, 3.8], [17.6, -30, 0.6, 5.4, 3.8]]) { const p = B.P(x, y), T = at(p[0], p[1], a, B.s); cv.part({ ol: 'soft', clip: B.id, cast: false }); cv.poly(T.all([[-w, 0.6], [-w * 0.5, -h * 0.9], [w * 0.3, -h], [w, -h * 0.2], [w * 0.7, h * 0.8], [-w * 0.3, h]]), dark, { n: 'bevel', bw: 1.6 }); ink(cv, T.all([[-w * 0.5, 0.4], [-w * 0.1, -0.8], [w * 0.2, 0.6], [w * 0.6, -0.4]]), hotc, 2); }
}
const melt = (C) => (cv, S) => { const w = S.sway * 0.6; cv.part({ ol: 'line' }); cv.poly(shape([[-25, -5], [-26 - w, -1.8], [-20, 0], [-8, -0.4], [6, 0.2], [19, 0], [27 + w, -1.2], [24, -5]], 4), C.m, { n: 'sphere', bias: -0.1 }); };

// ───── 騎士: 自分が 騎士の ぷるりん（銀の かぶと・赤い 羽根・剣・丸い 盾） ─────
function knight(cv, S) {
  const s = 1.22, sw = S.swing, C = K.sky, dn = S.down;
  // 赤い マント
  { const f = S.sway * 1.6, k = 1 - dn * 0.45; const id = cv.part({ ol: 'line' }); cv.poly(shape([[-18, -44 * k], [0, -47 * k], [18, -44 * k], [32, -24 * k], [37 + f, -6], [31 + f, -1.6], [24 + f, -3.6], [0, -2], [-24 + f, -3.6], [-31 + f, -1.6], [-37 + f, -6], [-32, -24 * k]], 4), RED, { n: 'sphere', cx: 0.8 }); for (const d of [-1, 1]) cv.crease(curve([[d * 22, -38 * k], [d * 30, -20 * k], [d * 32 + f, -4]], 5), 0.6, -0.28, { parts: [id] }); }
  const hand = [32 - S.hit * 6, -19 - (sw < 0 ? 12 * -sw : 0) + dn * 11 - S.breath * 0.6], A = 0.34 + (sw < 0 ? -0.5 * -sw : -1.5 * sw) - dn * 0.1, T = at(hand[0], hand[1], A);
  const blade = () => {
    cv.part({ ol: 'line' }); cv.poly(T.all([[-3, -4], [-2.6, -30], [0, -36], [2.6, -30], [3, -4]]), silver, { n: 'bevel', bw: 2.4, bs: 0.95 }); cv.crease(T.all([[0, -5], [0, -30]]), 0.5, -0.32, { parts: [cv.cur] });
    cv.part({ ol: 'line' }); cv.stroke(T.all([[0, -2], [0, 6]]), 1.4, RED); cv.part({ ol: 'line' }); cv.ell(...T([0, 7.4]), 1.9, 1.9, gold); cv.part({ ol: 'line' }); cv.stroke(curve(T.all([[-6.4, -2.4], [0, -4], [6.4, -2.4]]), 4), 1.5, gold);
    const i = cv.part({ ol: 'line' }); cv.ell(hand[0], hand[1], 4.8, 4.4, C.m); cv.glaze(hand[0] - 1.4, hand[1] - 1.6, 1.5, 1.1, '#ffffff', 0.9, { parts: [i] });
  };
  if (sw <= 0) blade();
  const B = blob(cv, S, { C, s, tip: false, faceY: 2.4 });
  // かぶと（まえを あげて 顔が 見える）
  const h0 = B.P(0, -29), H = (x, y) => [h0[0] + x * 1.18 - S.lean * 0.6, h0[1] + y * 1.12 * (1 - dn * 0.25)];
  const hid = cv.part({ ol: 'line' }); cv.poly(shape([[-24.6, 3], [-23.4, -5], [-17, -12.4], [-7, -16], [7, -16], [17, -12.4], [23.4, -5], [24.6, 3], [16, -0.6], [8, -2.8], [0, -3.4], [-8, -2.8], [-16, -0.6]].map((p) => H(...p)), 4), silver, { n: 'sphere', sph: [...H(-1, -2), 30, 19] }); cv.crease(curve([H(-20, -5.4), H(0, -10.8), H(20, -5.4)], 6), 0.5, -0.36, { parts: [hid] });
  cv.part({ ol: 'line', cast: true }); cv.stroke(curve([H(-25, 3.4), H(-16, -0.4), H(-8, -2.6), H(0, -3.2), H(8, -2.6), H(16, -0.4), H(25, 3.4)], 5), 1.5, gold);
  for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(...H(d * 23.6, -1), 3, 3.2, gold); }
  cv.part({ ol: 'line' }); cv.poly(starPts(...H(0, -7), 5, 0.5), gold, { n: 'bevel', bw: 1.7, bs: 0.9 });
  { const w = S.sway * 1.4, P = curve([H(0, -15), H(-2 + w * 0.4, -25), H(7 + w, -31), H(16 + w * 1.4, -26)], 7), n = P.length - 1; const f = cv.part({ ol: 'line' }); cv.stroke(P, P.map((_, i) => 1.9 + 3.5 * Math.sin(Math.PI * Math.min(1, (i / n) * 0.88 + 0.1))), RED, { lw: 0.95 }); for (let i = 3; i < n - 1; i += 2) cv.crease([P[i], [P[i][0] + 2.4, P[i][1] + 5]], 0.5, -0.32, { parts: [f] }); cv.part({ ol: 'line', cast: false }); cv.ell(...H(0, -15.4), 2.6, 1.9, gold); }
  if (sw > 0) blade();
  // 丸い 盾
  const q = [-32 - S.hit * 1.4 + S.wind, -17 + dn * 5 - S.breath * 0.4]; cv.part({ ol: 'line' }); cv.ell(q[0], q[1], 13.4, 13.8, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(q[0], q[1], 10.6, 11, M6(['#141c4a', '#22306e', '#324a98', '#4a6cc0', '#7a9ee0', '#c8dcff'], '#0e1236'), { bulge: 0.55 });
  cv.part({ ol: 'line' }); cv.poly(starPts(q[0], q[1], 7.2, 0.5), gold, { n: 'bevel', bw: 2.2, bs: 0.9 }); for (let i = 0; i < 8; i++) { const a = i * 0.7854 + 0.39; dot(cv, q[0] + Math.cos(a) * 12, q[1] + Math.sin(a) * 12.4, 0.7, 0.7, '#fffbe0'); }
}
// ───── クイーン: ピンクの まるい 体・大きな かんむり・むらさきの マント ─────
function queen(cv, S) {
  const VIO = M6(['#2e1460', '#4a2492', '#6a38bc', '#8a58da', '#b48af2', '#e8d8ff'], '#200c44'), k = 1 - S.down * 0.42 - S.wind * 0.1 + S.hit * 0.05, f = S.sway * 1.2;
  const id = cv.part({ ol: 'line' }); cv.poly(shape([[-16, -52 * k], [-29, -55 * k + f], [-34, -47 * k + f], [-30, -36 * k], [-35, -16], [-40 + f, -2.6], [-24, 0], [0, -3], [24, 0], [40 + f, -2.6], [35, -16], [30, -36 * k], [34, -47 * k - f], [29, -55 * k - f], [16, -52 * k], [0, -56 * k]], 4), VIO, { n: 'sphere', cx: 0.8, cy: 0.5 });
  for (const d of [-1, 1]) { cv.crease(curve([[d * 27, -34 * k], [d * 30, -18], [d * 33 + f, -3]], 5), 0.7, -0.26, { parts: [id] }); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[d * 14, -52.6 * k], [d * 28, -55 * k - d * f], [d * 33.4, -47 * k - d * f], [d * 29.6, -36 * k]], 6), 1.25, gold); cv.part({ ol: 'soft', cast: false }); cv.stroke(curve([[d * 20, -1.4], [d * 30, -1.2], [d * 39.4 + f, -3.6]], 5), 1.2, gold); }
  const B = blob(cv, S, { C: K.rose, s: 1.08, tip: false, look: 'lady' }), p = B.P(S.sway * 0.3, -39.6);
  crown(cv, p[0], p[1], 1.24, { gem: '#38c0ec', gem2: '#ff5a8a' });
  { const q = B.P(0, -2.4); cv.part({ ol: 'line' }); cv.poly(starPts(q[0], q[1] - 0.6, 4, 0.5), gold, { n: 'bevel', bw: 1.4 }); }
}
// ───── タワー: 4ひき（下から 青・緑・赤・黄） ─────
function tower(cv, S) {
  const list = [[K.sky, 0.72, 0], [K.leaf, 0.64, 1], [K.red, 0.6, 2], [K.hot, 0.54, 3]], dn = S.down; let y = 0;
  const pos = list.map(([C, s, i]) => { const o = { C: { ...C, cheek: C.cheek || '#ff8a7a' }, s, x: (S.sway2 * 0.7 - S.lean * 1.6) * i + (dn ? [0, -9, 8, -4][i] : 0), y, calm: 0.7 + i * 0.12, tip: i === 3 ? undefined : false, bub: false }; y -= (39.4 * s - 2.6) * (dn ? 0.5 : 1 - 0.13 * S.wind + 0.05 * S.hit); return o; });
  pos.forEach((o, i) => { const B = blob(cv, S, o); if (i === 3) { const p = B.P(17, -30), w = S.sway; cv.part({ ol: 'line' }); cv.stroke([p, [p[0] + 3, p[1] - 14]], 0.7, tone('wood')); cv.part({ ol: 'line' }); cv.poly(shape([[p[0] + 3, p[1] - 15], [p[0] + 9, p[1] - 14 + w * 0.6], [p[0] + 13, p[1] - 10.6 - w * 0.6], [p[0] + 8, p[1] - 9 + w * 0.6], [p[0] + 2.2, p[1] - 8]], 2), RED, { cy: 0.6 }); } });
}

export const PURURINS = {
  pururin: big([30, 28], K.sky),
  pururin_beth: big([30, 28], K.red, { tipM: YELLOW }),
  kirakira: big([30, 28], K.silver, {}, { over: twinkle([[24, -46, 4.4, 0.1], [-26, -26, 3.8, 0.6], [-14, -47, 2, 0.4, '#ffffff']]) }),
  ice_pururin: big([30, 28], K.ice, { deco(cv, S, B) { for (const d of [-1, 1]) shard(cv, B.P(d * 14.6, -36), B.P(d * (18.6 + S.sway * 0.2), -49), 2.8, ICEM); } }),
  marine_slime: big([30, 28], K.sea, { tip: false, deco(cv, S, B) { shell(cv, B, S, PINK); } }),
  glow_jelly: big([30, 28], K.glow, { tip: false, deco(cv, S, B) { shell(cv, B, S, YELLOW); } }, { over(g, S) { for (const [x, y, p] of [[26, -44, 0], [-27, -32, 0.5], [22, -8, 0.3]]) { const k = 0.5 + 0.5 * Math.sin((S.t + p) * 6.283); g.ell(x, y - k * 2, 3.4, 3.4, '#f8ffb0', 0.25 + 0.3 * k, true); g.ell(x, y - k * 2, 1.4, 1.4, '#ffffff', 0.9); } } }),
  moon_pururin: big([30, 28], K.moon, { back(cv, S) { const x = 13 + S.sway * 0.7, y = -48 + S.wind * 5 + S.down * 18; cv.part({ ol: 'line' }); cv.poly([...arc(x, y, 7.8, 7.8, -100, 120, 18), ...arc(x - 3.4, y - 1.6, 6.6, 6.8, 104, -78, 16)], MOONM, { n: 'sphere' }); } }, { pad: [2, 4], over: twinkle([[-17, -48, 2.8, 0.1], [27, -38, 2.4, 0.6]]) }),
  snow_slime: big([30, 30], K.snow, { tip: false, deco(cv, S, B) { const p = B.P(S.sway * 0.3, -38), s = B.s; const id = cv.part({ ol: 'line' }); for (const [x, y, r, q] of [[-8.4, -0.6, 7, 0.66], [8.4, -0.6, 7, 0.66], [0, 0.6, 8.6, 0.6], [-4, -5.6, 6.6, 0.82], [4.6, -5.4, 6.4, 0.82], [0.4, -10.4, 5, 0.9], [2.6, -14, 2.7, 0.9]]) cv.ell(p[0] + x * s, p[1] + y * s, r * s, r * q * s, WHITE, { bulge: 0.85, bias: 0.24 }); for (const [x, y] of [[-6, -1], [4, -6.4], [6.4, 0]]) cv.crease(arc(p[0] + x, p[1] + y, 2.6, 1.6, 20, 150, 7), 0.45, -0.28, { parts: [id] }); } }, { over: twinkle([[-26, -44, 3.6, 0, '#e4f4ff'], [27, -34, 2.8, 0.5, '#e4f4ff']]) }),
  ore_slime: big([32, 30], K.ore, { s: 1.04, tip: false, look: 'angry', deco(cv, S, B) {
    for (const [x0, x1, y, w] of [[-4.6, -4.4, -57, 3.6], [4, 6.4, -51, 3], [9.4, 13.6, -46, 2.3]]) shard(cv, B.P(x0, -37.6), B.P(x1, y), w, CRY);
    for (const [x, y, r, m, a] of [[-15, -35, 3, silver, 0.3], [17, -34, 3.4, gold, -0.4], [-19, -11, 3.6, gold, 0.5], [18.4, -9.6, 3.6, silver, -0.3], [9, -9.4, 3.8, gem6('#e8304a'), 0]]) { const p = B.P(x, y), T = at(p[0], p[1], a, B.s); cv.part({ ol: 'line', cast: false }); cv.poly(T.all([[-r, -r * 0.2], [-r * 0.3, -r], [r * 0.7, -r * 0.8], [r, r * 0.2], [r * 0.1, r], [-r * 0.8, r * 0.6]]), m, { n: 'bevel', bw: r * 0.5 }); }
    for (const l of [[[-8, -34], [-5, -31], [-7, -29]], [[-24, -22], [-20.6, -21], [-19.4, -18]], [[22, -20], [18.6, -18.6]]]) ink(cv, l.map((q) => B.P(...q)), '#3a3430', 2);
  } }, { pad: [2, 4] }),
  magma_slime: big([32, 30], K.magma, { s: 1.02, look: 'angry', tipM: YELLOW, back: melt(K.magma), deco(cv, S, B) { crust(cv, S, B, M6(['#1e0e10', '#30181a', '#482826', '#643a34', '#8a5a4a', '#c89a80'], '#12080a'), '#ffb02a'); } }, { over(g, S) { for (const [x, p] of [[-24, 0], [22, 0.5], [2, 0.75]]) { const k = (S.t + p) % 1; g.ell(x, -40 - k * 14, 1.3, 1.5, '#ffb84a', Math.sin(k * Math.PI)); } } }),
  c10r_slime: big([32, 30], K.hot, { s: 1.02, look: 'angry', back: melt(K.hot), deco(cv, S, B) { crust(cv, S, B, M6(['#3a2a0a', '#54400e', '#725818', '#927426', '#b8983c', '#e8d080'], '#221806'), '#fff4a0'); } }, { over(g, S) { for (const d of [-1, 1]) for (const k of [0, 1]) { const p = (S.t + k * 0.5) % 1; g.line(curve([[d * (27 + p * 3), -14 - k * 10], [d * (30 + p * 3), -17 - k * 10], [d * (28 + p * 3), -20 - k * 10]], 4), '#fff6b8', 0.8 * Math.sin(p * Math.PI), 2); } } }),
  sand_slime: big([32, 30], K.sand, { s: 0.98, y: -2.6, deco(cv, S, B) {
    for (const [x, y] of [[-14, -34], [5, -35], [16, -30], [22, -20], [-23, -22], [-21, -14], [18, -12], [12, -6.6], [-10, -6], [2, -8]]) { const p = B.P(x, y); dot(cv, p[0], p[1], 0.55, 0.55, '#a87430'); dot(cv, p[0] - 0.3, p[1] - 0.4, 0.3, 0.3, '#fff0b8'); }
    const w = S.sway * 0.4, id = cv.part({ ol: 'line' }); cv.poly(shape([[-32, -0.6], [-27, -4.4], [-20, -6.4 + w], [-11, -5], [-2, -7.4 - w], [8, -5.2], [18, -7 + w], [26, -4.6], [32, -0.6], [16, 0.4], [-16, 0.4]], 4), K.sand.m, { n: 'sphere', cy: 0.7 }); for (const l of [[[-24, -2.6], [-16, -3.8], [-8, -2.4]], [[0, -3.6], [9, -2.4], [17, -3.6]]]) cv.crease(curve(l, 5), 0.5, -0.24, { parts: [id] });
  } }, { over: twinkle([[24, -46, 2.2, 0, '#ffe49a'], [-26, -36, 1.8, 0.5, '#ffe49a']]) }),
  hana_pururin: big([30, 30], K.leaf, { tip: false, deco(cv, S, B) {
    const p = B.P(S.sway * 0.8, -46), s = B.s, r0 = S.sway * 0.08; cv.part({ ol: 'line' }); cv.stroke([B.P(0, -38), [p[0], p[1] + 2]], 1.7 * s, LEAFM);
    for (const d of [-1, 1]) { const T = at(...B.P(d * 2, -39.4), d * (1.12 + S.sway * 0.05), s); cv.part({ ol: 'line' }); cv.poly(shape(T.all([[0, 1], [-3.6, -5], [0, -13], [3.6, -5]]), 4), LEAFM, { n: 'sphere' }); cv.crease(T.all([[0, 0], [0, -10.6]]), 0.45, -0.34, { parts: [cv.cur] }); }
    for (let i = 0; i < 5; i++) { const a = r0 - 1.57 + i * 1.2566; cv.part({ ol: i ? 'soft' : 'line', cast: false }); cv.ell(p[0] + Math.cos(a) * 5.4 * s, p[1] + Math.sin(a) * 5.4 * s, 5 * s, 4.2 * s, PINK, { rot: a }); cv.crease([[p[0] + Math.cos(a) * 3 * s, p[1] + Math.sin(a) * 3 * s], [p[0] + Math.cos(a) * 8 * s, p[1] + Math.sin(a) * 8 * s]], 0.4, -0.2, { parts: [cv.cur] }); }
    cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 3 * s, 2.9 * s, YELLOW);
  } }, { pad: [2, 5] }),
  gold_pururin: big([32, 30], K.gold, { s: 0.96, x: -2.4, deco(cv, S, B) { const p = B.P(23.6, -11 + S.breath * 0.4), s = B.s; cv.part({ ol: 'line' }); cv.ell(p[0], p[1], 8.4 * s, 8.4 * s, gold); cv.part({ ol: 'soft', cast: false }); cv.ell(p[0], p[1], 6.2 * s, 6.2 * s, gold, { bulge: 0.5, bias: -0.1 }); cv.part({ ol: 'line', cast: false }); cv.poly(starPts(p[0], p[1], 4.4 * s, 0.5), YELLOW, { n: 'bevel', bw: 1.4 }); } }, { over: twinkle([[-24, -46, 4, 0], [22, -44, 3.2, 0.5], [-28, -20, 2.4, 0.3]]) }),
  stardust_slime: big([40, 36], K.star, { s: 1.34 }, { over: twinkle([[32, -58, 3.4, 0.2, '#c8d8ff'], [-34, -48, 2.6, 0.7, '#c8d8ff']]) }),
  c11b_dim: big([40, 36], K.dim, { s: 1.34, look: 'sulk' }),
  c12d_slime: big([30, 28], K.lake, { tip: false, deco(cv, S, B) { shell(cv, B, S, WHITE); } }),
  c13d_jelly: big([42, 39], K.dew, { s: 1.4, tip: false, deco(cv, S, B) { shell(cv, B, S, WHITE); } }, { over(g, S) { for (const [x, y, r, p] of [[36, -56, 3, 0], [-36, -44, 2.2, 0.5]]) { const k = Math.sin((S.t + p) * 6.283) * 1.4; g.ell(x, y + k, r, r, '#e8ffff', 0.6); g.ell(x - r * 0.3, y + k - r * 0.35, r * 0.35, r * 0.35, '#ffffff', 1); } } }),
  c13a_jam: big([48, 45], K.jam, { s: 1.6, deco(cv, S, B) { for (const [x, y, r] of [[-18, -9, 0.5], [-12, -5.4, -0.3], [11, -7, 0.4], [19, -13, -0.5], [20, -25, 0.3], [-22, -18, 0.2], [14, -33, -0.2]]) { const p = B.P(x, y), T = at(p[0], p[1], r, B.s); cv.part({ ol: 'none', cast: false, clip: B.id }); cv.poly(shape(T.all([[0, -1.5], [0.95, 0.4], [0, 1.3], [-0.95, 0.4]]), 3), YELLOW, { n: 'sphere' }); } } }),
  king_pururin: big([42, 40], K.sky, { s: 1.38, tip: false, deco(cv, S, B) { const p = B.P(S.sway * 0.3, -39.4); crown(cv, p[0], p[1], 1.34); } }, { pad: [2, 3] }),
  silver_king: big([50, 46], K.silver, { s: 1.7, flat: 0.88, tip: false, deco(cv, S, B) { const p = B.P(S.sway * 0.3, -39.6); crown(cv, p[0], p[1], 1.5, { big: true, gem: '#3a78f0', gem2: '#e8384a' }); } }, { pad: [2, 4], over: twinkle([[-42, -62, 4.4, 0], [40, -58, 3.4, 0.5]]) }),
  queen_pururin: { size: [40, 40], u: 2, pad: [2, 2], kind: 'cast', paint: queen, under: floor(K.rose, 1.1), over: twinkle([[-36, -62, 3.4, 0.1], [36, -36, 2.8, 0.6, '#ffd0f0']]) },
  pururin_knight: { size: [46, 50], u: 2, pad: [3, 0], kind: 'swing', paint: knight, under: floor(K.sky, 1.22) },
  pururin_tower: { size: [34, 56], u: 2, pad: [2, 1], kind: 'dash', paint: tower, under: floor(K.sky, 0.72) },
};
void lock; void spike; void mirror;
