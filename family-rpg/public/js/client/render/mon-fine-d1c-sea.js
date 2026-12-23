// 第139回 D1 のこりの 魔物 その4: 水門の ウツボ（ザブン・ドブンは 色ちがい）・うつぼの ヌルリと ニュルリ（ふつう・おこった すがた）・うずの魔女オクタリア
//   オクタリア … うすむらさきの はだ・白い ゆい上げがみ・くらい 8本の 足・金の 声の貝・三つまたの ほこ。かみは 波の かたちに、さんごと 真珠の くしで とめる（うちの 海の 魔女）
import { M6, tone, shape, at, curve, mirror, lock, ink, dot, arc, ouch, starPts, gem6, mix, clamp, fang, mouthIn, tongue } from './mon-fine-kit.js';
import { twinkle } from './mon-fine-d1-kit.js';
import { ribbon } from './mon-fine-d1-kit.js';
import { body, lump, limb, slab, ball, crack, pits, folds, sheen, WHITE, moss, grain } from './mon-fine-d2-kit.js';
import { norm, boss, reach, pleats, face, hand } from './mon-fine-d1boss-kit.js';
import { soft, crisp, glow, rise } from './mon-fine-d3.js';
import { tress } from './mon-fine-d1boss-witch.js';

const silver = tone('silver');
const TOOTH = M6(['#a89c98', '#d0c8c0', '#f0ece4', '#ffffff', '#ffffff', '#ffffff'], '#3a2c30');
const bez4 = (a, b, c, d, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; return [0, 1].map((j) => a[j] * k[0] + b[j] * k[1] + c[j] * k[2] + d[j] * k[3]); });
// ───────────── うつぼの 頭（みぎむき。ひだりむきは at の fx = -1） ─────────────
// o: m, dark（まゆ・せびれ）, belly, mouth, iris, flat（たての ひらたさ）, L（口の ながさ）, brow（かたむき）, gape（いつもの 口の あき）, teeth（かず）, th（歯の 大きさ）
function eelHead(cv, T, S, o) {
  const f = o.flat || 1, L = o.L || 34, s = T.s, op = (o.gape ?? 0.5) + S.open * 0.5 + S.wind * 0.1 - S.shut * 0.2, A = (l) => T.all(l.map(([x, y]) => [x > 8 ? 8 + (x - 8) * (L - 8) / 26 : x, y * f])), J0 = T([0, 8 * f]), J = at(J0[0], J0[1], T.rot * T.fx + op * 0.62, s, T.fx), B = (l) => J.all(l.map(([x, y]) => [x > 8 ? 8 + (x - 8) * (L - 8) / 26 : x, y * f]));
  // したあご
  const jw = B([[-8, 2], [2, -3], [12, -3], [26, -1.6], [32, 1.4], [30, 6], [18, 9.4], [6, 11], [-8, 10]]);
  cv.part({ ol: 'line' }); cv.poly([...A([[-2, 4], [10, 2], [31, -2]]), ...B([[30, 2], [14, 3], [-2, 6]])], o.mouth, { n: [0.1, 0.05] });
  { const c = B([[13, 0]])[0]; cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.poly(shape(B([[0, -3], [10, -6.4], [22, -3.6], [24, 0], [10, 2]]), 4), tongue, { n: 'sphere' }); void c; }
  const jid = lump(cv, jw, o.m, { k: 4, bias: -0.05 }); { cv.part({ ol: 'none', clip: jid, cast: false }); cv.poly(shape(B([[-6, 8], [10, 5], [28, 3], [26, 9], [4, 14]]), 4), o.belly, { n: 'sphere' }); }
  const n = o.teeth || 5, th = o.th || 1; for (let i = 0; i < n; i++) { const x = 12 + (i / (n - 1)) * 17, p = B([[x, -2.2 + (i / n) * 0.8]])[0], q = B([[x + 0.6, -2.2 - (i % 2 ? 5 : 7.4) * th / f]])[0], w = B([[x + 1.7 * Math.max(0.7, th), -2]])[0], w0 = B([[x - 1.7 * Math.max(0.7, th), -2]])[0]; cv.part({ ol: 'line', cast: false }); cv.poly([w0, w, q], TOOTH, { n: [-0.3, -0.3] }); void p; }
  // うえの 頭
  const up = shape(A([[-26, 6], [-25, -8], [-16, -19], [-2, -22.6], [10, -18.4], [22, -12.6], [31, -9.6], [35, -5], [33, -0.6], [24, 0.4], [12, 2.4], [2, 8], [-8, 15], [-20, 16]]), 5), c = T([-6, -8 * f]);
  for (let i = 0; i < n; i++) { const x = 9.6 + (i / (n - 1)) * 21, y = 2.6 - (i / n) * 3, q = A([[x + 0.4, y + (i % 2 ? 5 : 7.6) * th / f]])[0], w0 = A([[x - 1.8 * Math.max(0.7, th), y - 1.4]])[0], w = A([[x + 1.8 * Math.max(0.7, th), y - 1.4]])[0]; cv.part({ ol: 'line', cast: false }); cv.poly([w0, w, q], TOOTH, { n: [-0.3, -0.3] }); }
  const id = lump(cv, up, o.m, { raw: true, sph: [c[0], c[1], 33 * s, 27 * f * s], tex: o.tex }), G = glow(cv, id); G(T([-6, -16 * f]), 9 * s, 3 * s, '#ffffff', 0.3, -0.1 * T.fx);
  { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(shape(A([[36, 1], [24, -1.6], [11, 0.4], [1, 6.4], [-8, 13], [-4, 18], [14, 10], [36, 6]]), 4), o.belly, { n: [0.1, 0.1] }); }
  crack(cv, id, curve(A([[-19, 13], [-13, 6], [-12, -2]]), 5), 0.8, 0.36); crack(cv, id, curve(A([[-23, 8], [-18.6, 2], [-18, -5]]), 5), 0.7, 0.28); crack(cv, id, curve(A([[3, 4.6], [0, 2], [1, -1]]), 4), 0.7, 0.32);
  for (const [x, y, r] of [[-19, -9, 2], [-12, -15.6, 1.7], [-4, -18, 1.3], [16, -12, 1.4], [21, -7, 1.2], [-15.6, 0, 1.5]]) { const p = A([[x, y]])[0]; cv.glaze(p[0], p[1], r * 1.5 * s, r * 1.2 * s, o.spot, 0.7, { parts: [id] }); }
  { const p = A([[29.6, -7]])[0]; dot(cv, p[0], p[1], 1.3 * s, 0.9 * s, o.ink, -0.3 * T.fx); } { const a = A([[26, -11], [27.6, -14.6], [30.4, -15]]); limb(cv, a, [1.4 * s, 1.1 * s, 0.8 * s], o.m, { cast: false }); }
  // 目
  const e = A([[o.ex ?? -0.4, o.ey ?? -8.4]])[0], r = (o.er || 7.4) * s;
  if (S.shut) { limb(cv, curve([[e[0] - r, e[1]], [e[0], e[1] + r * 0.4], [e[0] + r, e[1]]], 4), 1, o.dark, { ol: 'none', cast: false }); } else if (S.hurt) ouch(cv, e[0], e[1], r * 0.7, T.fx, o.ink, 4); else {
    ball(cv, e, r * 1.2, r * 1.16, o.dark, { cast: false }); const q = ball(cv, e, r, r, M6([o.iris[0], o.iris[0], o.iris[1], o.iris[1], o.iris[2], '#ffffff'], o.ink), { ol: 'soft', cast: false, bulge: 0.5 }); cv.glaze(e[0], e[1] + r * 0.5, r * 0.8, r * 0.4, o.iris[2], 0.7, { parts: [q] }); cv.part({ ol: 'none', clip: q, cast: false }); const k = S.wind || S.hit ? 0.24 : 0.34; cv.poly(shape([[e[0] + T.fx * r * 0.1, e[1] - r * 0.86], [e[0] + T.fx * r * (0.1 + k), e[1]], [e[0] + T.fx * r * 0.1, e[1] + r * 0.86], [e[0] + T.fx * r * (0.1 - k), e[1]]], 4), M6(['#0c0818', '#141022', '#1a1026', '#241a34', '#342848', '#544868']), { n: [0, 0] }); dot(cv, e[0] - r * 0.36, e[1] - r * 0.42, r * 0.24, r * 0.22, '#ffffff'); dot(cv, e[0] + r * 0.36, e[1] + r * 0.4, r * 0.12, r * 0.12, '#ffffff');
    const g = (S.wind || S.hit ? 1 : 0) + (o.brow || 0); slab(cv, A([[(o.ex ?? 0) - 12, (o.ey ?? -8) - 7.4 - g * 2.2], [(o.ex ?? 0) - 9, (o.ey ?? -8) - 11.4 - g * 1.6], [(o.ex ?? 0) + 6, (o.ey ?? -8) - 8.6 + g * 1.4], [(o.ex ?? 0) + 11.4, (o.ey ?? -8) - 4.4 + g * 2], [(o.ex ?? 0) + 8, (o.ey ?? -8) - 3.8 + g * 1.8], [(o.ex ?? 0) - 4, (o.ey ?? -8) - 6 + g * 0.6]]), o.dark, { r: 1.4, bw: 1.8 }); }
  return id;
}
// 体の つつ: P（道）, R（太さ）, side（せなかの がわ 1 / -1）
function eelBody(cv, P, R, o) {
  const n = P.length - 1, N = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / L * o.side, -(b[0] - a[0]) / L * o.side]; }), off = (i, k) => [P[i][0] + N[i][0] * R[i] * k, P[i][1] + N[i][1] * R[i] * k];
  // せびれ: まくと すじ
  { const pts = [], rays = []; for (let i = o.f0 ?? 2; i <= n - (o.f1 ?? 2); i++) { const tip = (i - (o.f0 ?? 2)) % 3 === 0; const t = Math.min(1, (i - (o.f0 ?? 2)) / 3, (n - (o.f1 ?? 2) - i) / 3 + 0.3), h = 1 + (tip ? o.fin : o.fin * 0.46) / R[i] * t, u = off(i, h); u[1] -= tip ? 2 * t : 0; pts.push(u); if (tip) rays.push([off(i, 0.8), u]); } const base = []; for (let i = n - (o.f1 ?? 2); i >= (o.f0 ?? 2); i--) base.push(off(i, 0.7)); cv.part({ ol: 'line' }); cv.poly([...pts, ...base], o.finM, { n: 'sphere', cx: 0.7 }); for (const r of rays) { cv.part({ ol: 'soft', cast: false }); cv.stroke(r, [1.5, 0.5], o.dark); } }
  const id = cv.part({ ol: 'line' }); cv.stroke(P, R, o.m, { lw: 0.95, tex: o.tex, cap0: false, bias: 0.1 });
  // おなかの 明るい おび
  const bl = []; for (let i = 0; i <= n; i++) bl.push(off(i, -0.5)); cv.part({ ol: 'none', clip: id, cast: false }); const bid = cv.cur; cv.stroke(bl, R.map((r) => r * (o.bw || 0.36)), o.belly, { lw: 0.9, cap0: false }); const ids = [id, bid];
  for (let i = 1; i < n; i++) { const a = off(i, -0.86), b = off(i, -0.18), m = off(Math.max(0, i - 1), -0.5); cv.crease(curve([a, [mix(m[0], P[i][0], 0.2), mix(m[1], P[i][1], 0.2)], b], 3), 0.6, -0.2, { parts: [bid] }); if (i % 2) { const c = off(i, 0.9), d = off(i, 0.1), q = off(Math.max(0, i - 1), 0.5); cv.crease(curve([c, q, d], 4), 0.8, -0.2, { parts: [id] }); } }
  for (let i = 2; i < n; i += 2) for (const [k, r] of [[0.5, 0.16], [0.12, 0.1]]) { const p = off(i + (k < 0.3 ? 1 : 0), k); cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(p[0], p[1], R[i] * r * 1.3, R[i] * r, o.spotM, { bulge: 0.4 }); }
  for (let i = 1; i < n - 1; i++) { const a = off(i, 0.66), b = off(i + 1, 0.66); if (i % 3) cv.crease([[mix(a[0], b[0], 0.2), mix(a[1], b[1], 0.2)], [mix(a[0], b[0], 0.8), mix(a[1], b[1], 0.8)]], 0.8, 0.26, { parts: [id] }); }
  return ids;
}
const blackish = M6(['#0a0812', '#12101c', '#1a1628', '#241e36', '#342c4c', '#5a5078']), ROCK = M6(['#2c241e', '#443a30', '#5e5042', '#7a6a58', '#9c8a74', '#d8c8ac'], '#1c1610', [-0.42, -0.06, 0.32, 0.68, 0.92]);

// ───── ヌルリ・ニュルリ: 岩の あなから 体を くねらせる うつぼ。おこると 体が まっ赤
const eelC = (r, d, b, f, iris, sp) => ({ m: M6(r, d), dark: M6([...f.slice(0, 3)].concat(f.slice(3)), d), belly: M6(b), iris, spot: sp[0], spotM: M6(sp[1]), ink: d });
const NURU = { m: M6(['#3e5612', '#587618', '#789826', '#9ab83a', '#c4de6a', '#f4ffc0'], '#22300a'), dark: M6(['#1c2c08', '#2c420c', '#3a5a10', '#50761c', '#7a9e3c', '#c0dc84'], '#121c06'), belly: M6(['#98b444', '#b8d458', '#d8f07a', '#e8f89c', '#f8ffc8', '#ffffff'], '#4a6018'), finM: M6(['#5e7a22', '#88a438', '#aec64c', '#c8d860', '#e6f090', '#ffffd8'], '#2c3c0c'), iris: ['#c8941c', '#ffe040', '#fff8b0'], spot: '#3a5a10', spotM: M6(['#24380a', '#2e480c', '#3a5a10', '#4a6e1a', '#66902c', '#90b850']), ink: '#1c2808' };
const NYURU = { m: M6(['#28286a', '#3a3a8a', '#5252b0', '#6a6ad0', '#9a9ef4', '#e0e4ff'], '#16163e'), dark: M6(['#121236', '#1a1a46', '#24245a', '#363678', '#5656a4', '#9a9ae0'], '#0c0c26'), belly: M6(['#6e74c8', '#8c94e4', '#a8b0ff', '#c0c8ff', '#e0e6ff', '#ffffff'], '#30347a'), finM: M6(['#4a4ea2', '#6a70c8', '#8890e4', '#9aa0f0', '#c0c8ff', '#f0f4ff'], '#22245a'), iris: ['#1c84b8', '#60d8ff', '#d8f8ff'], spot: '#24245a', spotM: M6(['#16163c', '#1c1c4a', '#24245a', '#323272', '#4a4a98', '#7070c4']), ink: '#121236' };
const MADC = (c) => ({ ...c, m: M6(['#5e0e08', '#8a1a10', '#b02c1c', '#d0402a', '#f07858', '#ffd4c0'], '#380604'), dark: M6(['#2c0404', '#440606', '#5a0a08', '#7c1610', '#a83a2a', '#e88a74'], '#200202'), belly: M6(['#c85038', '#e87458', '#ff9a7a', '#ffb498', '#ffd8c4', '#ffffff'], '#6a1c10'), finM: M6(['#9c2a1c', '#cc4a34', '#f06c4c', '#ff8060', '#ffac8c', '#ffe8d8'], '#4c0c06'), iris: ['#e0a01c', '#fff060', '#ffffd0'], spot: '#5a0a08', spotM: M6(['#3a0604', '#4a0806', '#5a0a08', '#741610', '#9a2c20', '#c85c48']), ink: '#2c0404' });
const nuruPaint = (c, mad) => (cv, S) => {
  const lunge = S.hit * 8 - S.wind * 6 - S.hurt * 5, dn = S.down * 26, X = (x, y) => (x - 0.5) * 168 + lunge * clamp((0.9 - y) / 0.6), Y = (y) => Math.min(-3, (y - 1) * 160 + (S.breath * -1 + S.wind * 4 + S.hurt * 2 - S.hit * 1 + dn) * clamp((0.86 - y) / 0.5)), sw = S.sway * 0.016;
  // 岩（うしろの ふち）
  const rk = lump(cv, shape([[-83, -4], [-80, -16], [-68, -24], [-52, -30], [-34, -29.4], [-16, -26], [-6, -17], [-2, -4], [-20, -1], [-60, -1]], 4), ROCK, { raw: true, tex: grain(5, 0.07, 6) }); lump(cv, shape(arc(-42, -16, 30, 9.6, 0, 340, 14), 2), blackish, { raw: true, ol: 'soft', cast: false }); void rk;
  const P0 = bez4([0.265, 0.935], [0.2 + sw, 0.58], [0.7 - sw, 0.68], [0.62 + sw * 1.4, 0.33], 15).map(([x, y]) => [X(x, y), Y(y)]), n = P0.length - 1, R = P0.map(([, y], i) => Math.min(26 - (6.6 * i) / n, -y - 3.4)); // 岩の あなの 下へ 出ない
  eelBody(cv, P0, R, { ...c, side: 1, fin: 11, f0: 3, f1: 1, bw: 0.34, tex: grain(9, 0.05, 5) });
  // 岩（まえの ふち）
  { const f = lump(cv, shape([[-83, -3], [-81, -16], [-74, -20], [-66, -16], [-52, -13], [-34, -12.4], [-20, -14], [-10, -18], [-3, -15], [0, -3], [-16, -1], [-62, -1]], 4), ROCK, { raw: true, tex: grain(6, 0.07, 6) }); pits(cv, f, -78, -13, -6, -3, 14, 4, 1.4); for (const l of [[[-70, -15], [-66, -8], [-69, -2]], [[-24, -13], [-20, -5]], [[-46, -12], [-43, -4]]]) crack(cv, f, l, 0.8, 0.5); moss(cv, f, -75, -18, 7, 2.8, 5); moss(cv, f, -8, -16, 6, 2.4, 7); }
  const e = P0[n], H = at(e[0] + 6 + S.hit * 4, e[1] - 12 + S.breath * -0.6, 0.06 + S.hurt * -0.16 + S.wind * -0.1 + S.hit * 0.04 + S.down * 0.24 + S.sway * 0.02, 1.06); eelHead(cv, H, S, { ...c, mouth: mad ? M6(['#3a0410', '#5a0a18', '#7a1424', '#9a2434', '#c04858', '#e8808c'], '#200208') : M6(['#30081a', '#4c0e1e', '#681a2a', '#86283a', '#ac4a5a', '#d88494'], '#1e0410'), gape: mad ? 0.7 : 0.5, brow: mad ? 1.2 : -0.5, teeth: 5, th: 1 });
};
const nuruFx = (g, S) => { rise(g, S, [[46, -128, 0], [56, -120, 0.4], [40, -112, 0.75]], ['#ffffff', '#bfe8ff'], 16, 1.6); };
const madFx = (g, S) => { for (const [x, y, r, p] of [[64, -140, 6, 0], [72, -122, 5, 0.4], [-2, -146, 4.4, 0.7]]) g.star(x, y, r * (0.6 + 0.4 * Math.sin((S.t + p) * 6.283)), '#ff6a3a', 0.95, '#ffe0a0'); for (const [x, y, p] of [[4, -140, 0], [22, -146, 0.5]]) { const k = (S.t + p) % 1; g.ell(x + k * 4, y - k * 12, 3 + k * 4, 2.4 + k * 3, '#ffffff', 0.6 * Math.sin(k * Math.PI), true); } };

// ───── ウツボのザブン: 水門の 石の よこで、水から S字に 立ち上がる みどりの うつぼ（ひだりむき）
const GATE = { m: M6(['#344a1c', '#50702c', '#6e8e3a', '#8aa848', '#b4cc74', '#eefac0'], '#1e2c10'), dark: M6(['#1c2c10', '#2c4218', '#3e5a22', '#527234', '#7a9a54', '#b8d490'], '#142008'), belly: M6(['#86a048', '#a8c45e', '#c8e080', '#daee9c', '#f0fcc8', '#ffffff'], '#44581c'), finM: M6(['#2e4a1a', '#426424', '#5a8032', '#76a046', '#a0c870', '#dcf4b4'], '#182a0c'), iris: ['#b88a1c', '#ffe060', '#fffbc8'], spot: '#4a6a2a', spotM: M6(['#2c401a', '#3a5420', '#4a6a2a', '#5c7e38', '#7ea054', '#a8c880']), ink: '#1e2c10' };
const STN = M6(['#3c4854', '#566472', '#728290', '#93a1ae', '#b8c4ce', '#eef4f8'], '#242e38', [-0.4, -0.04, 0.34, 0.68, 0.92]), SEA = soft(['#123f60', '#1e6084', '#3088ac', '#4cacd0', '#84d4ec', '#ecfcff'], '#0c2c44');
function gateEel(cv, S) {
  const lunge = -S.hit * 9 + S.wind * 7 + S.hurt * 6, dn = S.down * 30, sw = S.sway * 0.02 + S.hit * -0.02, X = (x, y) => (x - 0.5) * 200 + lunge * clamp((0.88 - y) / 0.5), Y = (y) => (y - 1) * 184 + (-S.breath * 1.2 + S.wind * 5 + S.hurt * 2 + dn) * clamp((0.86 - y) / 0.5);
  // 水門の 石
  { const id = slab(cv, [[-97, -126], [-51, -126], [-51, -8], [-97, -8]], STN, { r: 3, bw: 4, tex: grain(3, 0.05, 6) }); for (let i = 0; i < 5; i++) { const y = -124 + i * 23.4; slab(cv, [[-93.6, y + 1.2], [-54.6, y + 1.2], [-54.6, y + 21.6], [-93.6, y + 21.6]], STN, { r: 2.4, bw: 3, ol: 'soft', cast: false, tex: grain(4 + i, 0.04, 6), bias: i % 2 ? 0.02 : 0.07 }); pits(cv, cv.cur, -90, y + 4, -58, y + 19, 5, 7 + i, 1.4); if (i === 1 || i === 3) crack(cv, cv.cur, i === 1 ? [[-90, y + 14], [-84, y + 10], [-80, y + 15], [-75, y + 12]] : [[-58, y + 6], [-64, y + 9], [-66, y + 15]], 0.8, 0.6); } slab(cv, [[-100, -131], [-48, -131], [-48, -122], [-100, -122]], STN, { r: 2, bw: 2.6 }); moss(cv, cv.cur, -84, -130, 12, 3.6, 3); moss(cv, id, -62, -36, 9, 5, 5); moss(cv, id, -90, -58, 6, 3.4, 8);
    // くさりの わ
    ball(cv, [-74, -88], 7, 7, silver); ball(cv, [-74, -88], 4.4, 4.4, STN, { ol: 'soft', cast: false, bias: -0.3 }); }
  // 水（うしろ）
  const pool = (y, rx, ry, m, o) => lump(cv, shape(arc(8, y, rx, ry, 0, 345, 22), 2), m, { raw: true, ...o }); pool(-17, 90, 15.4, SEA, { bias: -0.26 }); const wid = pool(-20, 85, 11.6, SEA, { ol: 'none', cast: false, bias: 0.02 }); for (const [x, y, r] of [[-54, -22, 13], [-18, -26, 10], [40, -26, 12], [70, -19, 11], [-30, -14, 14], [52, -13, 13]]) { cv.part({ ol: 'none', clip: wid, cast: false }); const k = 1 + 0.16 * Math.sin((S.t + x * 0.01) * 6.283); cv.stroke(curve([[x - r * k, y + 1], [x - r * 0.4, y - 1.2], [x + r * 0.4, y + 1], [x + r * k, y - 0.6]], 4), 1.1, WHITE, { n: [-0.1, -0.2] }); }
  // しっぽ（みぎの 水から）
  { const w = S.sway2 * 3, T = curve([[68, -20], [76, -32], [83 + w * 0.5, -44], [80 + w, -57]], 5), id = limb(cv, T, T.map((_, i) => 9 - (i / (T.length - 1)) * 4.6), GATE.m); void id; lump(cv, crisp([[77 + w, -52], [70 + w, -62], [74 + w * 1.4, -70, 1], [80 + w, -64], [88 + w * 1.4, -72, 1], [90 + w, -60], [85 + w, -50]], 4), GATE.finM, { raw: true }); for (const q of [[74, -66], [80, -61], [87, -67]]) cv.crease([[81 + w, -53], [q[0] + w, q[1]]], 0.6, -0.3, { parts: [cv.cur] }); lump(cv, arc(68, -17, 13, 4, 0, 340, 10), SEA, { raw: true, cast: false }); }
  // 体
  const P = [], R = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = 0.885 - u * 0.6; P.push([X(0.62 + Math.sin(u * 3.2 + 0.4) * (0.14 + sw) * (1 - u * 0.3), y), Math.min(-14, Y(y))]); R.push(21.6 - u * 3.8); }
  eelBody(cv, P, R, { ...GATE, side: -1, fin: 10, f0: 2, f1: 2, bw: 0.42, tex: grain(9, 0.05, 5) });
  // 足もとの 水しぶき
  { const p = P[0]; const id = lump(cv, crisp([[p[0] - 33, -12], [p[0] - 28, -20], [p[0] - 24, -15], [p[0] - 18, -24, 1], [p[0] - 12, -14], [p[0], -12], [p[0] + 12, -14], [p[0] + 18, -23, 1], [p[0] + 24, -15], [p[0] + 29, -19], [p[0] + 33, -12], [p[0] + 20, -5], [p[0], -3.4], [p[0] - 20, -5]], 4), SEA, { raw: true, bias: 0.1 }); for (const d of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(curve([[p[0] + d * 6, -8], [p[0] + d * 18, -10], [p[0] + d * 28, -13.6]], 4), 1.4, WHITE, { n: [-0.1, -0.2] }); } }
  const e = P[14], H = at(e[0] - 8 - S.hit * 4, e[1] - 5, (0.02 + S.hurt * -0.14 + S.wind * -0.1 + S.hit * 0.06 + S.down * 0.2) * -1 + S.sway * 0.02, 1.12, -1); eelHead(cv, H, S, { ...GATE, flat: 0.74, L: 38, mouth: M6(['#8a2c3e', '#b44458', '#dc6272', '#f07a88', '#ffa4ac', '#ffd8d8'], '#4a1420'), gape: 0.42, brow: -0.2, teeth: 7, th: 0.5, ex: -3, ey: -11.4, er: 6.8 });
}
const gateFx = (g, S) => { rise(g, S, [[-4, -24, 0], [46, -24, 0.4], [20, -18, 0.7], [-40, -20, 0.2]], ['#ffffff', '#c8f4ff'], 14, 1.8); twinkle([[-50, -30, 3.4, 0.1], [84, -26, 3, 0.6]], '#ffffff')(g, S); };

// ───── オクタリア
const OSK = M6(['#583082', '#7446a4', '#9260c2', '#ac78d8', '#cc9ef2', '#fbeeff'], '#371a56', [-0.6, -0.2, 0.16, 0.62, 0.94]), OD = M6(['#120a1c', '#1e122c', '#2c1c40', '#402c5a', '#60487e', '#a08cc0'], '#0a0612'), ODR = M6(['#0e0818', '#181024', '#241834', '#34244a', '#4e3a68', '#8a74aa'], '#080410'), SUCK = M6(['#6a3a98', '#8c58bc', '#b07ad8', '#c89aec', '#e6c8ff', '#ffffff'], '#3a1c5c'), OH = [M6(['#8a8ab0', '#b0b0ca', '#d2d2e2', '#ececf4', '#ffffff', '#ffffff'], '#56567e', [-0.46, -0.14, 0.18, 0.54, 0.9]), M6(['#b4b4ce', '#d0d0e2', '#e8e8f2', '#fafaff', '#ffffff', '#ffffff'])], SGOLD = M6(['#7a4e10', '#ac7a1e', '#dcac38', '#f4cc5c', '#ffeca4', '#fffdec'], '#42280a', [-0.38, -0.04, 0.32, 0.66, 0.9]), COR = M6(['#8c2438', '#b83c50', '#e05c6c', '#f8808a', '#ffb0b4', '#ffe4e0'], '#54121e'), PEARL = M6(['#a8a0c0', '#ccc8dc', '#ecebf4', '#ffffff', '#ffffff', '#ffffff'], '#5c5678'), POOL2 = soft(['#0e3e58', '#185a78', '#267c9a', '#3c9eba', '#70c8dc', '#e0f8ff'], '#0a2a3e');
function octaria(cv, S) {
  const U = body(S, { dn: 34, y0: 40, y1: 110, br: 1.4, wd: 4 }), P = norm(112, 124, U), P0 = norm(112, 124, (x, y) => [x, y]), w = S.sway, sp = S.hit * 0.03 + S.raise * 0.015;
  lump(cv, shape(arc(0, -11.4, 95, 10, 0, 345, 24), 2), POOL2, { raw: true, bias: -0.1 }); for (const [x, y, r] of [[-60, -14, 16], [-10, -7, 18], [54, -13, 17], [24, -17, 12]]) { cv.part({ ol: 'none', clip: cv.cur, cast: false }); cv.stroke(curve([[x - r, y], [x, y - 1.4], [x + r, y + 0.4]], 4), 1, WHITE, { n: [-0.1, -0.2] }); }
  // 足 8本（うしろ → まえ）。うらがわに きゅうばん
  const legs = [0, 7, 1, 6, 2, 5, 3, 4]; for (const i of legs) {
    const s = (i - 3.5) / 3.5, d = s < 0 ? -1 : 1, q = Math.sin((S.t + i * 0.17) * 6.283) * 0.008, a = [0.5 + s * 0.09, 0.585], b = [0.5 + s * (0.25 + sp) , 0.71 + Math.abs(s) * -0.02], c = [0.5 + s * (0.36 + sp * 1.4) + d * 0.02, 0.86 - Math.abs(s) * 0.06 + q], e = [0.5 + s * (0.44 + sp * 1.6) + d * 0.045, 0.925 - Math.abs(s) * 0.105 + q * 2], t = [e[0] + d * 0.012, e[1] - 0.045 - Math.abs(s) * 0.012], u = [e[0] - d * 0.022, e[1] - 0.05];
    const Q = curve([P(...a), P(...b), P0(...c), P0(...e), P0(...t), P0(...u)], 7).map(([x, y]) => [x, Math.min(-5, y)]), n = Q.length - 1, R = Q.map((_, k) => 11.4 * (1 - k / n) ** 0.72 + 1.5), m = i % 2 ? OD : ODR, id = cv.part({ ol: 'line' }); cv.poly(ribbon(Q, R), m, { n: 'sphere' }); cv.part({ ol: 'none', clip: id, cast: false }); const l = cv.cur; cv.stroke(Q, R.map((r) => r * 0.98), m, { lw: 0.95 });
    const N = (k, g) => { const A = Q[Math.max(0, k - 1)], B = Q[Math.min(n, k + 1)], L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return [Q[k][0] - d * (B[1] - A[1]) / L * R[k] * g, Q[k][1] + d * (B[0] - A[0]) / L * R[k] * g]; }; for (let k = 9; k < n - 1; k += 2) { const p = N(k, 0.5), r = R[k] * 0.34; if (r < 0.8) break; cv.part({ ol: 'none', clip: [id, l], cast: false }); cv.ell(p[0], p[1], r * 1.2, r, SUCK, { bulge: 0.7 }); dot(cv, p[0], p[1], r * 0.42, r * 0.34, '#6a3a98'); } cv.crease(Q.slice(6, n - 4).map((_, k) => N(k + 6, -0.5)), 1, 0.24, { parts: [id, l] });
  }
  // ほこ と みぎの うで（がめんの ひだり）
  const armR = () => {
    const h = P(0.24 - S.hit * 0.02, 0.51 - S.raise * 0.05 + S.wind * 0.01), T = at(h[0], h[1], -S.hit * 0.1 + S.wind * 0.05 + S.down * -0.1, 1), L = reach(T, 104, -6);
    limb(cv, T.all([[0, -98], [0, L]]), 2.9, SGOLD); for (const y of [-70, -36, 30, 62]) if (y < L) { limb(cv, T.all([[0, y - 1.4], [0, y + 1.4]]), 3.9, SGOLD, { cast: false }); } { const Q = Array.from({ length: 20 }, (_, i) => T([Math.sin(i * 0.8) * 2.4, -62 + i * 1.2])); limb(cv, Q, 0.8, COR, { cast: false }); }
    limb(cv, curve(T.all([[-19, -116], [-18.4, -103], [-9, -97], [0, -96], [9, -97], [18.4, -103], [19, -116]]), 5), 2.8, SGOLD); for (const [x, y, H] of [[-19, -113, 15], [0, -98, 30], [19, -113, 15]]) { const i = slab(cv, T.all([[x - 3, y + 2], [x - 5.4, y - H * 0.46], [x, y - H], [x + 5.4, y - H * 0.46], [x + 3, y + 2]]), SGOLD, { r: 0.6, bw: 3, bs: 0.95 }); cv.crease(T.all([[x, y], [x, y - H + 3]]), 0.5, -0.3, { parts: [i] }); } { const p = T([0, -95]); ball(cv, p, 5.4, 5.2, SGOLD); ball(cv, p, 3.4, 3.3, gem6('#3ad0c0'), { ol: 'soft', cast: false }); }
    const s = P(0.385, 0.365), e = P(0.285, 0.455), q = [h[0] + 1, h[1] + 2]; limb(cv, [s, [mix(s[0], e[0], 0.5) - 1, mix(s[1], e[1], 0.5) + 1], e], [7.4, 6, 5], OSK, { root: true }); limb(cv, [e, q], [5, 3.6], OSK); for (const k of [0.62, 0.74]) limb(cv, [[mix(e[0], q[0], k), mix(e[1], q[1], k)], [mix(e[0], q[0], k + 0.05), mix(e[1], q[1], k + 0.05)]], 4.8, SGOLD, { cast: false }); hand(cv, h, 0.1, OSK, 1, { grip: true, fx: 1 });
  };
  // こし・ドレス
  const hip = lump(cv, crisp([P(0.36, 0.5), P(0.5, 0.49), P(0.64, 0.5), P(0.675, 0.57), [...P(0.7, 0.655), 1], P(0.63, 0.625), [...P(0.585, 0.675), 1], P(0.54, 0.635), [...P(0.5, 0.69), 1], P(0.46, 0.635), [...P(0.415, 0.675), 1], P(0.37, 0.625), [...P(0.3, 0.655), 1], P(0.325, 0.57)], 4), ODR, { raw: true }); folds(cv, hip, [P.a([[0.42, 0.53], [0.37, 0.58], [0.35, 0.62]]), P.a([[0.58, 0.53], [0.63, 0.58], [0.65, 0.62]]), P.a([[0.5, 0.55], [0.5, 0.66]])], 0.9);
  // むねと かた（はだ）→ ドレスの 上
  const sk = lump(cv, P.a([[0.45, 0.28], [0.55, 0.28], [0.56, 0.315], [0.625, 0.33], [0.65, 0.37], [0.6, 0.43], [0.4, 0.43], [0.35, 0.37], [0.375, 0.33], [0.44, 0.315]]), OSK), G = glow(cv, sk); G(P(0.41, 0.345), 5, 2.4, '#ffffff', 0.4, -0.2); for (const d of [-1, 1]) crack(cv, sk, curve(P.m(d).a([[0.02, 0.335], [0.06, 0.332], [0.11, 0.345]]), 4), 0.6, 0.24);
  const dr = lump(cv, crisp([[...P(0.375, 0.375), 1], P(0.43, 0.37), P(0.47, 0.385), [...P(0.5, 0.405), 1], P(0.53, 0.385), P(0.57, 0.37), [...P(0.625, 0.375), 1], P(0.63, 0.43), P(0.608, 0.49), P(0.645, 0.545), P(0.5, 0.565), P(0.355, 0.545), P(0.392, 0.49), P(0.37, 0.43)], 4), ODR, { raw: true, sph: [...P(0.47, 0.45), 34, 30] }), GD = glow(cv, dr); GD(P(0.425, 0.46), 4, 14, '#7a5aa0', 0.5, 0.1); crack(cv, dr, P.a([[0.5, 0.41], [0.5, 0.56]]), 0.7, 0.4); for (const d of [-1, 1]) crack(cv, dr, curve(P.m(d).a([[0.07, 0.38], [0.05, 0.46], [0.08, 0.55]]), 5), 0.6, 0.32); limb(cv, curve(P.a([[0.375, 0.376], [0.43, 0.371], [0.47, 0.386], [0.5, 0.405], [0.53, 0.386], [0.57, 0.371], [0.625, 0.376]]), 4), 1.2, SUCK);
  { const b = lump(cv, P.a([[0.362, 0.525], [0.5, 0.548], [0.638, 0.525], [0.642, 0.55], [0.5, 0.575], [0.358, 0.55]]), SGOLD, { k: 3 }); void b; const p = P(0.5, 0.56); cv.part({ ol: 'line' }); cv.poly(starPts(p[0], p[1], 7, 0.5), COR, { n: 'bevel', bw: 2.4 }); dot(cv, p[0], p[1], 1.4, 1.4, '#ffe4e0'); }
  armR();
  // ひだりの うで（がめんの みぎ）: 前へ のばす
  { const k = Math.max(S.hit, S.raise * 0.8), h = P(mix(0.765, 0.875, k), mix(0.5, 0.385, k) + S.breath * 0.004), s = P(0.615, 0.365), e = P(mix(0.695, 0.735, k), mix(0.45, 0.42, k)), a = Math.atan2(h[1] - e[1], h[0] - e[0]); limb(cv, [s, [mix(s[0], e[0], 0.5) + 1, mix(s[1], e[1], 0.5) + 1], e], [7.4, 6, 5], OSK, { root: true }); limb(cv, [e, h], [5, 3.6], OSK); for (const q of [0.62, 0.74]) limb(cv, [[mix(e[0], h[0], q), mix(e[1], h[1], q)], [mix(e[0], h[0], q + 0.05), mix(e[1], h[1], q + 0.05)]], 4.8, SGOLD, { cast: false }); hand(cv, [h[0] + Math.cos(a) * 3, h[1] + Math.sin(a) * 3], a, OSK, 1, { curl: 0.12, nail: '#c02848' }); }
  // 声の貝（金の ほたて貝）
  { limb(cv, curve(P.a([[0.44, 0.31], [0.465, 0.35], [0.5, 0.37], [0.535, 0.35], [0.56, 0.31]]), 6), 0.9, SGOLD); const T = at(...P(0.5, 0.41), w * 0.05, 1 + S.hit * 0.06), id = lump(cv, crisp([[-4.4, -11], [4.4, -11], [8, -8], [13, 1], [10, 7.6], [5, 10.4], [0, 12, 0], [-5, 10.4], [-10, 7.6], [-13, 1], [-8, -8]].map(([x, y, c]) => [...T([x, y]), c]), 3), SGOLD, { raw: true }); for (const [x, y] of [[-10, 4], [-5.4, 8.6], [0, 10.4], [5.4, 8.6], [10, 4]]) { cv.crease(T.all([[x * 0.2, -9], [x * 0.9, y]]), 0.6, -0.42, { parts: [id] }); cv.crease(T.all([[x * 0.2 + 0.8, -9], [x * 0.9 + 1.2, y]]), 0.4, 0.26, { parts: [id] }); } ball(cv, T([0, -10]), 3, 2.6, PEARL); glow(cv, id)(T([0, 1]), 9, 8, '#fff6c0', 0.24 + S.breath * 0.08 + S.raise * 0.4 + S.hit * 0.2); }
  // 頭（白い かみは 波の ように 高く ゆい上げる）
  const H = at(...P(0.5, 0.215), S.hurt * 0.1 - S.hit * 0.05 + S.down * 0.16 + w * 0.012 - S.wind * 0.05, 1);
  const HA = (l) => H.all(l.map(([x, y]) => [x, y < -12 ? -12 + (y + 12) * 0.84 : y])); // かみの 高さ（戦いの 画面の 上に おさまる）
  for (const [pts, r] of [[[[-13, -4], [-19, 6], [-17, 17], [-21 + w * 1.4, 27]], 4.6], [[[13, -4], [18, 6], [17, 15], [20 + w * 1.4, 24]], 4.2]]) tress(cv, H.all(pts), r, OH);
  const HR = [[-15, -1], [-21, -13], [-21.4, -28], [-14, -43], [-1, -53], [14, -56], [25 + w * 0.6, -50], [28 + w * 0.8, -41, 1], [22, -45], [16, -43], [15.4, -36], [20, -27], [20, -13], [15, 0], [0, -6]]; lump(cv, crisp(HR.map(([x, y, c]) => [...HA([[x, y]])[0], c]), 5), OH[0], { raw: true });
  limb(cv, [H([0, 12]), P(0.5, 0.33)], [5.6, 6.4], OSK, { ol: 'soft' });
  for (const d of [-1, 1]) { ball(cv, H([d * 15.8, 1]), 3, 4.4, OSK); ball(cv, H([d * 16.6, 7]), 2.2, 2.6, PEARL); }
  const f = face(cv, H, S, { w: 15.4, h: 18.4, skin: OSK, iris: ['#0c5a58', '#1e9a90', '#9af0e0'], pc: '#140a1c', brow: M6(['#3a1c58', '#4a266c', '#5a3080', '#6e4096', '#8a5cb4', '#b088d4']), lip: M6(['#8a1430', '#b42444', '#e8486a', '#ff6c88', '#ffa0b0', '#ffe0e4']), lipInk: '#6a0c24', lid: 0.36, tilt: 0.36, shadow: '#5ad8c8', smile: 1.5, ink: '#241034', ew: 8.4, eh: 6, ex: 6.8, eyeY: 0.6, browIn: 2.6, browOut: 3, browUp: 3.4, browW: 1.2, pr: 0.4, ir: 0.66, mw: 5.2, blush: '#e070c8' }); dot(cv, ...H([7.6, 7]), 0.9, 0.8, '#1a1026'); void f;
  // 前がみの 波
  for (const [pts, r] of [[[[14, -4], [19, -14], [15, -26], [12, -36], [15, -45]], 6.4], [[[-14, -3], [-20, -16], [-18, -34], [-4, -48], [15, -52], [26 + w * 0.7, -43]], 7], [[[-13, -8], [-15, -22], [-7, -38], [6, -46], [17, -46]], 7], [[[-8, -13], [-7, -24], [0, -35], [10, -42]], 6.6], [[[3, -13], [4, -23], [6, -32], [12, -40]], 6.4], [[[-15, -2], [-8, -13], [3, -16], [15, -8]], 5.4]]) tress(cv, HA(pts), r, OH, { ol: 'soft' });
  // さんごの くしと 真珠
  { const T = at(...H([-17, -22]), -0.6 + H.rot, 0.9); for (const l of [[[0, 4], [-1, -5], [-5, -13]], [[-1, -4], [4, -9], [5, -15]], [[-2.6, -8], [-7.4, -9], [-10, -12]]]) { limb(cv, T.all(l), [2, 1.7, 1.3], COR, { cast: false }); ball(cv, T(l[2]), 1.7, 1.6, COR, { cast: false }); } ball(cv, T([0, 4.6]), 3.4, 3.3, SGOLD); ball(cv, T([0, 4.6]), 2.1, 2, PEARL, { ol: 'soft', cast: false }); for (const [x, y] of [[-8, -18.6], [-1.4, -21], [5.4, -20.6], [11.6, -17.4]]) ball(cv, H([x, y]), 1.7, 1.7, PEARL, { cast: false }); }
}
const octFx = (g, S) => { g.ell(0, -146, 16 + S.raise * 12, 14 + S.raise * 12, '#fff0a0', 0.12 + 0.05 * S.breath + S.raise * 0.24, true); if (S.raise > 0.4) for (let i = 0; i < 6; i++) { const a = i * 1.047 + S.f, r = 20 + S.hit * 8; g.star(Math.cos(a) * r, -146 + Math.sin(a) * r, 5, '#ffe680', 0.95, '#ffffff'); } rise(g, S, [[-70, -20, 0], [64, -22, 0.4], [-20, -12, 0.7], [30, -14, 0.2]], ['#ffffff', '#a8ecf4'], 18, 2); twinkle([[-59, -232, 5, 0.1], [-26, -214, 3.4, 0.5], [2, -138, 3.6, 0.8]], '#fff6d0')(g, S); };

export const D1CS = {
  c12b_nururi: boss([84, 80], 1.6, 'bite', [5, 4], nuruPaint(NURU, false), nuruFx),
  c12b_nyururi: boss([84, 80], 1.6, 'bite', [5, 4], nuruPaint(NYURU, false), nuruFx),
  c12b_nururi_mad: boss([84, 80], 1.6, 'bite', [5, 4], nuruPaint(MADC(NURU), true), madFx),
  c12b_nyururi_mad: boss([84, 80], 1.6, 'bite', [5, 4], nuruPaint(MADC(NYURU), true), madFx),
  c7_gate: boss([100, 92], 1.5, 'bite', [5, 4], gateEel, gateFx),
  c7_temple: boss([112, 124], 1.3, 'cast', [13, 9], octaria, octFx),
};
void mirror; void lock; void fang; void mouthIn; void sheen; void pleats; void eelC; void ink; void dot;
