// そうびの かぶと・ぼうし（res 8）。品 → 形・色は hero-fine-gear-list.js の HEAD
//   gearHat(cv, a, K): K.hat を 入れる（職業の ぼうしの ときは なにも しない）  hatHides(a): 髪を ぼうしの 中で つぶすか（'top'）・そのままか（'band'）
//   冠・額の飾り・三角帽子・ずきん・バンダナ・船長の 帽子は hero-fine-regal-head.js の 部品
import { gearStarsOf } from '../../shared/data/gear-looks.js';
import { baseItem } from './hero-outfit.js';
import { HEAD, readLook, levelOf } from './hero-fine-gear-list.js';
import { metalOf, silk6, fur6, gem6, emblem, jewel, edge, bez, arc, DEG } from './hero-fine-regal-kit.js';
import { surfOf, crescent } from './hero-fine-gear-kit.js';
import { HEADS } from './hero-fine-regal-head.js';
import { scales } from './hero-fine-regal-armor.js';
import { fab, white6, satin6, glow6, gold } from './hero-fine-wear-kit.js';
import { cloth6, curve } from './hero-fine-canvas.js';
import { mixC } from './hero-raster.js';

const at = (H, l) => l.map(([u, v]) => [H.X(u), H.y + v]);
const dk = (c, t) => mixC(c, '#140c26', t), lt = (c, t) => mixC(c, '#ffffff', t);
const BAND = new Set(['crown', 'tiara', 'band', 'plateband', 'glasses', 'mask', 'horns', 'halo', 'ribbon', 'pin', 'plume', 'bunny', 'scouter', 'leafone', 'starfish', 'tenugui', 'kusawa']);
const SOFT = new Set(['turban', 'hat', 'leaf', 'flower', 'wizard', 'cowl', 'bandana', 'band', 'ribbon', 'plume', 'knit', 'fedora', 'straw', 'kasa', 'cowboy', 'plateband']); // ぬの・わら: すこし ゆれる
const star = (x, y, r0, r1, n = 5, a0 = -90) => Array.from({ length: n * 2 }, (_, i) => { const a = (a0 + (i * 180) / n) * DEG, r = i % 2 ? r1 : r0; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
// 1まいの 羽（ねもと a・まんなか b・さき c）
function plume(cv, H, a, b, c, w, m, barb = 0) {
  const p = at(H, bez(a, b, c, 8)); cv.part({ ol: 'line' }); const id = cv.cur;
  cv.stroke(p, [0.35, 0.75, 1, 1.05, 1, 0.92, 0.76, 0.5, 0.16].map((q) => q * w), m, { lw: 0.9 });
  cv.crease(p, 0.13, 0.42, { parts: [id] });
  for (let i = 2; i < 8; i++) cv.crease([p[i], [p[i][0] + barb * H.facing0 * 1.0, p[i][1] + 1.0]], 0.11, -0.4, { parts: [id] });
}
// 頭に そった まるい 山（v0: ふち）。r・h: 大きさ
function dome(cv, H, view, m, { r = 8.3, h = 8.5, v0 = -2.2, y = -1.7, n = 'sphere' } = {}) {
  cv.part({ ol: 'line' }); const id = cv.cur, side = view === 'side';
  cv.poly(at(H, side ? [[r - 1.6, v0 - 0.4], ...arc(-0.6, y, r - 0.1, h, -16, -184, 16), [-r - 0.3, v0 + 0.6]] : [[-r, v0], ...arc(0, y, r, h, 184, 356, 18), [r, v0], [0, v0 + (view === 'back' ? 1 : -0.6)]]), m, { n, sph: [H.X(side ? 0.2 : -1.3), H.y - 3.4, r * 1.16, h * 1.18], cx: 0.94 });
  return id;
}
const rim = (view, v, r = 8.5, dip = 1.3) => (view === 'side' ? [[r - 1.4, v], [2.8, v + 0.35], [-3.2, v + 0.65], [-r - 0.2, v + 0.75]] : arc(0, v + 0.4, r, dip, 186, 354, 12));
function band(cv, H, view, m, v0, v1, r = 8.55, o = { n: 'bevel', bw: 0.45, bs: 0.95 }) { cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [...rim(view, v0, r), ...rim(view, v1, r + 0.05).reverse()]), m, o); return id; }
const shineAt = (cv, H, id, u, v, rx = 1.9, ry = 0.8, a = 0.65) => cv.glaze(H.X(u), H.y + v, rx, ry, '#ffffff', a, { parts: [id], rot: -0.45 * H.facing0 });

// ───────────── かぶと ─────────────
function helm(cv, H, view, C) {
  const S = C.S, side = view === 'side', back = view === 'back', m = C.plate, tr = C.trim, big = C.lv > 2, z = [0.8, 0.86, 0.94, 1, 1.08][C.lv], roomy = cv.mg.l ? 1 : 0.76;
  const block = S.sh === 'block';
  // 両わきの かざり（まえ・うしろは 山の 奥）
  const wing = (s) => {
    const T = (q) => at(H, q.map(([a, b]) => (side ? [1.0 - a * z, b * z] : [s * (7.5 + a * z * roomy), b * z])));
    const lock = (L, w, mm, rings) => { cv.part({ ol: 'line' }); const id = cv.cur, q = T(L); cv.lock(...q, w, 0.16, mm); const c = bez(...q, 10); if (rings) for (const i of rings) cv.crease([[c[i][0] - 1.5, c[i][1] + 0.5], [c[i][0] + 1.5, c[i][1] - 0.3]], 0.15, -0.5, { parts: [id] }); else cv.crease(q, 0.13, -0.42, { parts: [id] }); };
    if (S.side === 'horn') lock(side ? [[0.2, -3.4], [4.6, -5.6], [5.2, -11.2]] : [[-0.8, -3.4], [4.6, -4.8], [3.4, -11.4]], 1.6, C.horn, [1, 3, 5, 7]);
    else if (S.side === 'wing') for (const [a, b, c, d, r] of C.lv < 2 ? [[0.4, -3.8, 1.8, -9.4, 1.05], [0.8, -2.8, 3.2, -7.0, 1.0]] : [[0.4, -4.4, 2.0, -11.6, 1.0], [0.8, -3.6, 4.2, -9.8, 1.05], [1.0, -2.6, 5.4, -7.2, 1.0], [0.8, -1.4, 5.2, -4.2, 0.9]]) lock([[a - 0.8, b], [(a + c) / 2 + 0.9, (b + d) / 2 + 0.8], [c, d]], r, C.wing);
    else if (S.side === 'fin') { // ひれ（すじの ある まく）
      cv.part({ ol: 'line' }); const id = cv.cur, tips = side ? [[0.6, -8.6], [3.0, -7.8], [5.0, -5.6], [5.8, -2.8], [4.8, 0.2]] : [[-0.2, -8.8], [2.2, -8.2], [4.0, -5.8], [4.8, -3.0], [3.8, 0]], p = [[-0.4, -3.0]]; tips.forEach((t, i) => { p.push(t); if (i < 4) { const n = tips[i + 1]; p.push([(t[0] + n[0]) / 2 * 0.76, (t[1] + n[1]) / 2 + 0.7]); } }); p.push([0, -0.8]);
      cv.poly(T(p), C.p2, { cx: 0.8, cy: 0.7 }); for (const t of tips) { cv.part({ ol: 'soft', clip: id }); cv.stroke(T([[0, -2.0], t]), [0.34, 0.2], tr, { lw: 0.8 }); }
    } else if (S.side === 'gear') { cv.part({ ol: 'line' }); const g = []; for (let i = 0; i < 9; i++) for (const [d, r] of [[0, 2.6], [0.16, 3.5], [0.5, 3.5], [0.66, 2.6]]) { const a = ((i + d) / 9) * Math.PI * 2; g.push([0.6 + Math.cos(a) * r * (side ? 1 : 0.7), -2.6 + Math.sin(a) * r]); } cv.poly(T(g), tr, { n: 'bevel', bw: 0.6, bs: 0.9 }); } else if (S.side === 'crystal' || S.side === 'star') { cv.part({ ol: 'line' }); cv.poly(T(star(1.2, -4.6, 3.4, 1.3, S.side === 'star' ? 5 : 4)), tr, { n: 'bevel', bw: 0.8, bs: 0.9 }); } else if (S.side === 'leaf') for (const L of [[[-0.4, -3.2], [1.6, -5.8], [1.0, -8.8]], [[0, -2.6], [2.6, -4.2], [3.8, -6.8]], [[0, -1.8], [2.6, -2.4], [4.4, -4.0]]]) lock(L, 0.95, C.crestM); else if (S.side === 'coral') for (const L of [[[-0.6, -3], [1.8, -6], [1.2, -10.4]], [[0.8, -5.6], [2.8, -6.6], [3.8, -8.8]], [[0.2, -3.2], [2.6, -3.4], [4.6, -5.4]]]) { cv.part({ ol: 'line' }); cv.stroke(T(bez(...L, 5)), [0.9, 0.8, 0.7, 0.66, 0.62, 0.7], C.crestM, { lw: 0.9 }); } else if (S.side === 'teeth') for (const [a, b] of [[0.2, -4.6], [1.0, -2.6], [0.8, -0.6]]) { cv.part({ ol: 'line' }); cv.poly(T([[a - 0.8, b - 0.9], [a + 2.6, b + 0.1], [a - 0.8, b + 0.9]]), C.horn, { n: 'bevel', bw: 0.5, bs: 0.8 }); }
  };
  if (S.side === 'drape') { // 砂よけの たれ布
    cv.part({ ol: 'line' }); const id = cv.cur;
    if (side) cv.poly(at(H, [[-1.6, -2.4], [-8.6, -3.0], [-10.2, 4.6], [-9.0, 8.6], [-4.4, 8.0], [-2.6, 3.0]]), C.crestM, { cx: 0.8, cy: 0.3 }); else if (back) cv.poly(at(H, [[-8.6, -2.4], [8.6, -2.4], [9.4, 6.6], [4.6, 8.6], [0, 8.0], [-4.6, 8.6], [-9.4, 6.6]]), C.crestM, { cx: 0.8, cy: 0.3 });
    else for (const s of [-1, 1]) { if (s > 0) cv.part({ ol: 'line' }); cv.poly(at(H, [[s * 7.0, -2.4], [s * 9.0, -2.2], [s * 10.0, 5.6], [s * 8.4, 8.4], [s * 6.6, 6.6], [s * 7.4, 2]]), C.crestM, { cx: 0.8, cy: 0.3 }); }
    for (const u of side ? [-5, -7.4] : back ? [-5.4, -1.8, 1.8, 5.4] : []) cv.crease(at(H, [[u * 0.9, -1.6], [u, 7.6]]), 0.24, -0.46, { parts: [id] });
  } else if (!side) for (const s of [-1, 1]) wing(s);
  if (C.fur) furRim(cv, H, view, C.fur, 0.2);
  // てっぺん（鉢より 奥の もの）
  const TB = { sun: 1 };
  if (TB[S.top]) top(cv, H, view, C, z);
  // 鉢
  cv.part({ ol: 'line' });
  const id = cv.cur, sph = { n: 'sphere', sph: [H.X(side ? 0.6 : -1.4), H.y - 3.4, 9.8, 9.8], cx: 0.95 };
  const A = (a0, a1, n) => (block ? null : arc(side ? -0.6 : 0, -1.7, side ? 8.3 : 8.5, 8.7, a0, a1, n));
  if (side) cv.poly(at(H, [[7.0, -2.8], ...(A(-14, -186, 16) || [[7.6, -5.0], [6.0, -9.0], [2.6, -10.9], [-4.0, -10.9], [-7.8, -8.4], [-9.0, -3.2]]), ...(S.side === 'drape' ? [[-8.8, -2.0]] : [[-8.9, 3.4], [-6.4, 5.2], [-3.6, 4.2], [-3.4, 0.6]]), [-1.2, -1.8]]), m, sph);
  else if (back) cv.poly(at(H, S.side === 'drape' ? [[-8.5, -1.6], ...arc(0, -1.7, 8.5, 8.7, 180, 360, 18), [8.5, -1.6], [0, -0.6]] : [[-8.4, 1.0], ...(A(180, 360, 18) || [[-8.8, -4.0], [-7.4, -8.6], [-3.6, -10.9], [3.6, -10.9], [7.4, -8.6], [8.8, -4.0]]), [8.4, 1.0], [7.6, 4.6], [0, 5.8], [-7.6, 4.6]]), m, sph);
  else cv.poly(at(H, [[-8.5, -1.6], ...(A(180, 360, 18) || [[-8.8, -4.0], [-7.4, -8.6], [-3.6, -10.9], [3.6, -10.9], [7.4, -8.6], [8.8, -4.0]]), [8.5, -1.6], [5, -2.9], [0, -3.4], [-5, -2.9]]), m, sph);
  if (S.scale) scales(cv, H.X(0) - 8.6, H.X(0) + 8.6, H.y - 9.4, H.y - 4.6, id, 0.3); else if (C.surf) C.surf(cv, H.X(0) - 7.4, H.X(0) + 7.4, H.y - 9.4, H.y - 4.2, id, 'chest');
  if (block) for (const u of side ? [3.4, -5.4] : [-4.8, 4.8]) cv.crease(at(H, [[u * 0.7, -10.6], [u, -4]]), 0.2, -0.5, { parts: [id] });
  shineAt(cv, H, id, side ? 2.4 : -3.6, -7.4, 2.2, 0.9, 0.7);
  if (S.side !== 'drape' && (side || back)) { // えりくびの 板
    cv.part({ ol: 'line' }); const g = cv.cur;
    const t = side ? bez([-3.7, 1.2], [-6.4, 0.8], [-9.1, 1.0], 5) : bez([-8.6, 0.6], [0, 3.0], [8.6, 0.6], 8), low = side ? bez([-3.8, 5.2], [-6.6, 7.2], [-10.4, 5.2], 6) : bez([-9.3, 4.0], [0, 8.8], [9.3, 4.0], 8);
    cv.poly(at(H, [...t, ...low.slice().reverse()]), C.p2, { cx: 0.85, cy: 0.6 });
    for (const u of side ? [-5.4, -7.2] : [-5.4, -1.9, 1.9, 5.4]) cv.crease(at(H, side ? [[u + 0.3, 1.2], [u - 0.4, 6.4]] : [[u * 0.95, 1.6], [u * 1.08, 7.0]]), 0.2, -0.45, { parts: [g] });
    edge(cv, at(H, low.map(([u, v]) => [u * 0.99, v - 0.35])), g, tr, 0.42); edge(cv, at(H, t.map(([u, v]) => [u, v + 0.3])), g, tr, 0.28);
  }
  if (S.side !== 'drape' && !side && !back) for (const s of [-1, 1]) { // ほお当て
    cv.part({ ol: 'line' }); const c = cv.cur;
    cv.poly(at(H, [[s * 8.8, -2.6], [s * 6.7, -2.4], [s * 6.9, 1.6], [s * 6.1, 4.4], [s * 8.2, 3.6], [s * 9.3, 0.4]]), m, { cx: 0.8, cy: 0.5 });
    edge(cv, at(H, [[s * 6.8, -2.2], [s * 7.0, 1.6], [s * 6.2, 4.3]]), c, tr, 0.28);
  }
  if (C.visor && !back) { cv.part({ ol: 'line' }); const v = cv.cur; cv.poly(at(H, side ? [[7.4, -1.6], [7.6, 2.6], [2.2, 3.0], [1.4, -1.4]] : [[-6.6, -1.6], [6.6, -1.6], [6.0, 3.0], [0, 3.6], [-6.0, 3.0]]), C.visor, { cx: 0.7, cy: 0.7 }); shineAt(cv, H, v, side ? 4.6 : -3.2, 0, 1.6, 0.6, 0.6); }
  band(cv, H, view, tr, side ? -4.0 : -3.9, side ? -2.3 : -2.2, 8.7);
  if (!TB[S.top]) top(cv, H, view, C, z);
  if (side) { if (S.side !== 'drape') wing(1); cv.part({ ol: 'line' }); cv.ell(H.X(1.0), H.y - 2.6, 1.6, 1.6, tr, { bulge: 0.95 }); if (big) jewel(cv, H.X(1.0), H.y - 2.6, 0.76, 0.84, C.gem); }
  if (back) return;
  if (S.e === 'eye') { cv.part({ ol: 'line' }); const u = side ? 6.6 : 0; cv.ell(H.X(u), H.y - 4.6, side ? 0.9 : 2.0, 1.3, white6(), { bulge: 0.7 }); jewel(cv, H.X(u), H.y - 4.6, side ? 0.5 : 0.9, 1.05, C.gem); } else if (S.e) emblem(cv, S.e, H.X(side ? 6.6 : 0), H.y - 4.4, [1.4, 1.6, 1.9, 2.1, 2.3][C.lv], tr, C.gem, { sx: side ? 0.45 : 1.2 });
}
// てっぺんの かざり
function top(cv, H, view, C, z) {
  const S = C.S, side = view === 'side', back = view === 'back', c = C.crestM, tr = C.trim, k = S.top, Y = -9.2;
  const T = (l) => at(H, l.map(([u, v]) => [u * z, Y + v * z]));
  if (k === 'none' || !k) return;
  if (k === 'ridge') { cv.part({ ol: 'line' }); cv.poly(at(H, side ? [[6.6, -5.0], ...arc(-0.6, -1.6, 9.0, 9.4, -28, -170, 12), ...arc(-0.6, -1.6, 8.0, 8.3, -170, -28, 12)] : [[-0.8, -4.6], [-0.9, -9.4], [0, -11.4], [0.9, -9.4], [0.8, back ? 2 : -4.6]]), tr, { n: 'bevel', bw: 0.5, bs: 0.9 }); return; }
  if (k === 'crest') { // 毛の とさか
    cv.part({ ol: 'line' }); const id = cv.cur;
    if (side) { cv.poly(at(H, [[5.8, -6.4], [6.4, -9.4], [4.4, -12.6], [0, -14.6], [-5.2, -14.4], [-9.6, -11.6], [-11.4, -6.8], [-10.8, -2.2], [-9.0, -3.4], [-8.4, -6.6], [-5.6, -9.4], [-1.4, -10.4], [3.0, -9.0]]), c, { cx: 0.8, cy: 0.8 }); if (C.crest2) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(at(H, [[-3.0, -16], [-13, -16], [-13, 0], [-6.6, -4], [-3.0, -9.4]]), C.crest2, { cx: 0.8, cy: 0.8 }); } for (const [p, q] of [[[4.6, -8.8], [5.2, -11.4]], [[2.6, -10], [2.0, -13.4]], [[-0.4, -10.6], [-1.6, -14.2]], [[-3.2, -10.2], [-5.4, -13.8]], [[-5.8, -9.0], [-9.0, -11.6]], [[-7.6, -7.2], [-10.8, -8.0]], [[-8.6, -5.0], [-11.0, -4.4]]]) cv.crease(at(H, [p, q]), 0.17, -0.5, { parts: [id, cv.cur] }); cv.part({ ol: 'soft' }); cv.stroke(at(H, bez([5.8, -6.2], [1.6, -12.4], [-8.8, -5.0], 10)), 0.42, tr, { lw: 0.9 }); } else {
      cv.poly(at(H, back ? [[-1.5, -3.6], [-2.1, -9.0], [-1.7, -13.4], [0, -15.0], [1.7, -13.4], [2.1, -9.0], [1.5, -3.6]] : [[-1.3, -6.4], [-2.0, -10.6], [-1.4, -13.6], [0, -15.0], [1.4, -13.6], [2.0, -10.6], [1.3, -6.4]]), c, { cx: 0.9, cy: 0.6 }); if (C.crest2) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(at(H, [[0, -16], [3, -16], [3, 0], [0, 0]].map(([u, v]) => [back ? -u : u, v])), C.crest2, { n: [0.2, 0] }); } for (const v of [-8.4, -10.4, -12.4]) for (const s of [-1, 1]) cv.crease(at(H, [[s * 0.2, v + 0.8], [s * 1.8, v - 0.6]]), 0.14, -0.46, { parts: [id, cv.cur] });
      cv.part({ ol: 'soft' }); cv.stroke(at(H, [[-1.4, back ? -3.8 : -6.6], [0, back ? -3.4 : -6.2], [1.4, back ? -3.8 : -6.6]]), 0.42, tr, { lw: 0.9 });
    }
    return;
  }
  if (k === 'blade' || k === 'fin' || k === 'spines') {
    cv.part({ ol: 'line' }); const id = cv.cur;
    const P = { blade: [[6.4, -5.2], [6.2, -8.0], [3.6, -11.2], [-0.8, -13.8], [-6.4, -15.0], [-11.0, -14.2], [-8.8, -12.6], [-10.6, -10.8], [-8.6, -9.8], [-9.6, -7.6], [-7.6, -7.2], [-5.0, -8.6], [-1.6, -9.9], [2.0, -9.4], [4.8, -7.2]], fin: [[4.8, -8.0], [2.0, -11.0], [-2.4, -14.6], [-7.6, -16.2], [-6.2, -12.2], [-6.6, -8.4], [-3.0, -10.0], [1.0, -10.2]], spines: [[5.4, -7.0], [5.6, -10.0], [3.0, -9.6], [1.6, -13.4], [-0.6, -10.6], [-4.0, -14.2], [-4.4, -10.2], [-9.0, -12.2], [-7.6, -7.8], [-11.4, -7.6], [-8.8, -4.4], [-5.8, -8.4], [-1.0, -9.8], [3.0, -8.6]] }[k];
    if (side) { cv.poly(at(H, P), c, { cx: 0.8, cy: 0.85 }); for (const [q, r] of k === 'fin' ? [[[1.6, -10.4], [-3.4, -14.8]], [[-1.6, -10.2], [-6.4, -15.2]], [[-4.0, -9.6], [-6.4, -12.4]]] : [[[4.6, -8.0], [-9.4, -13.4]], [[2.6, -9.4], [-9.4, -10.6]]]) cv.crease(at(H, bez(q, [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2 - 1.2], r, 6)), 0.18, -0.45, { parts: [id] }); cv.part({ ol: 'soft' }); cv.stroke(at(H, bez([6.2, -4.8], [3.4, -9.8], [-7.2, -8.0], 9)), 0.42, tr, { lw: 0.9 }); return; }
    cv.poly(at(H, back ? [[-1.0, -4.0], [-1.6, -9.4], [-1.0, -13.4], [0, -15.6], [1.0, -13.4], [1.6, -9.4], [1.0, -4.0]] : [[-0.9, -6.4], [-1.4, -10.6], [0, -15.4], [1.4, -10.6], [0.9, -6.4]]), c, { n: 'bevel', bw: 0.7, bs: 0.95 });
    if (k === 'spines') for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(at(H, [[s * 2.2, -9.2], [s * 4.0, -12.6], [s * 4.6, -7.8]]), c, { n: 'bevel', bw: 0.6, bs: 0.9 }); }
    if (!back) for (const q of [-1, 1]) { cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, bez([q * 3.4, -3.0], [q * 3.8, -7.4], [q * 1.2, -10.4], 6)), 0.22, tr, { lw: 0.8 }); }
    return;
  }
  if (k === 'moon') { const r = 4.9; cv.part({ ol: 'line' }); cv.poly(T(crescent(r, 0.86, 0, -1.7).map(([u, v]) => [(side ? u * 0.6 + 4.2 : u), v - 0.4 + (side ? 0.8 : 0)])), tr, { n: 'bevel', bw: 0.8, bs: 0.95 }); jewel(cv, T([[side ? 4.6 : 0, 0]])[0][0], H.y + (Y + 2.4 * z), side ? 0.8 : 1.15, 1.2, C.gem, null, tr); return; }
  if (k === 'sun') { for (let i = 0; i < 7; i++) { const a = (-78 + i * 26) * DEG, s = Math.sin(a) * (side ? 0.6 : 1), q = -Math.cos(a), r = i % 2 ? 7.4 : 9.4; cv.part({ ol: 'line' }); cv.poly(T([[s * 2.6 - 1.2 * Math.abs(q), 1.4 + q * 2.6 + s * 0.8], [s * r, 1.4 + q * r], [s * 2.6 + 1.2 * Math.abs(q), 1.4 + q * 2.6 - s * 0.8]]), tr, { n: 'bevel', bw: 0.6, bs: 0.9 }); } return; }
  if (k === 'gear') { const g = [], n = 10; for (let i = 0; i < n; i++) for (const [d, r] of [[0, 3.9], [0.16, 5.1], [0.5, 5.1], [0.66, 3.9]]) { const a = ((i + d) / n) * Math.PI * 2; g.push([Math.cos(a) * r * (side ? 0.5 : 1) * 0.94 + (side ? 3.4 : 0), 0.2 + Math.sin(a) * r * 0.94]); } cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T(g), c, { n: 'bevel', bw: 0.7, bs: 0.95 }); cv.crease(T(arc(side ? 3.4 : 0, 0.2, side ? 1.4 : 2.8, 2.8, 0, 360, 14)), 0.22, -0.55, { parts: [id] }); jewel(cv, T([[side ? 3.4 : 0, 0]])[0][0], T([[0, 0.2]])[0][1], side ? 0.8 : 1.4, 1.45, C.gem, null, tr); return; }
  if (k === 'star') { cv.part({ ol: 'line' }); cv.poly(T(star(0, 0, 4.9, 2.1).map(([u, v]) => [side ? u * 0.56 + 3.8 : u, v])), tr, { n: 'bevel', bw: 1.1, bs: 0.95 }); jewel(cv, T([[side ? 3.9 : 0, 0.1]])[0][0], T([[0, 0.1]])[0][1], side ? 0.6 : 0.95, 1.0, C.gem); return; }
  if (k === 'flame') { const L = side ? [[4.6, 2.0], [5.4, -2.8], [3.4, -2.6], [3.0, -8.4], [0.8, -5.0], [-0.6, -6.4], [-2.6, -12.4], [-3.4, -5.6], [-5.4, -6.0], [-9.2, -9.4], [-7.6, -3.4], [-11.4, -3.6], [-7.4, 2.6], [0, 1.0]] : [[-4.8, 1.6], [-6.2, -1.6], [-5.8, -5.2], [-4.2, -2.4], [-3.4, -4.4], [-3.2, -9.0], [-1.4, -5.0], [-0.4, -7.4], [0.8, -14.0], [2.0, -6.4], [3.2, -8.6], [4.0, -3.4], [5.6, -6.0], [6.0, -1.4], [4.8, 1.6], [0, 0.6]]; const M = [c, C.f2 || (C.f2 = cloth6(lt(S.c, 0.35))), C.f3 || (C.f3 = cloth6('#fff2b0'))]; [1, 0.68, 0.36].forEach((q, i) => { cv.part({ ol: i ? 'none' : 'line' }); cv.poly(T(L.map(([u, v]) => [u * q, 0.6 + (v - 0.6) * q])), M[i], { cx: 0.5, cy: 0.5 }); }); return; }
  if (k === 'wave') { const L = side ? [[5.0, 2.6], [5.0, -1.2], [2.6, -4.6], [-1.6, -5.8], [-5.6, -4.8], [-7.8, -1.8], [-6.6, 0.4], [-5.0, -1.8], [-2.2, -2.2], [0, -0.6], [1.4, 2.4]] : [[-4.8, 2.4], [-5.4, -2.0], [-3.0, -5.6], [1.0, -6.4], [4.2, -4.4], [4.4, -1.6], [2.6, -3.2], [0.4, -2.6], [0, -0.4], [2.8, 1.0], [4.8, 2.4]]; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T(L), c, { n: 'bevel', bw: 1.2, bs: 0.95 }); edge(cv, T(L.slice(1, 6)), id, white6(), 0.4); return; }
  if (k === 'feather') { for (const [a, b, e, w] of side ? [[[1.0, 0.6], [-3.6, -6.6], [-10.2, -4.6], 1.4], [[0.6, 1.0], [-4.4, -3.6], [-10.6, 0.2], 1.3], [[2.0, 0.2], [-0.6, -7.4], [-7.0, -7.8], 1.3]] : [[[-0.6, 0.8], [-6.0, -3.4], [-8.4, -5.0], 1.4], [[0.6, 0.8], [6.0, -3.4], [8.4, -5.0], 1.4], [[-0.4, 0.6], [-3.4, -5.6], [-4.4, -10.4], 1.5], [[0.4, 0.6], [3.4, -5.6], [4.4, -10.4], 1.5], [[0, 0.6], [0.4, -5.6], [0, -12.4], 1.6]]) { const q = (p) => [p[0] * z, Y + p[1] * z]; plume(cv, H, q(a), q(b), q(e), w * z, c, side ? -1 : a[0] < 0 ? -1 : 1); } cv.part({ ol: 'line' }); cv.ell(H.X(side ? 1 : 0), H.y + Y + 0.6, 1.4, 1.1, tr, { bulge: 0.9 }); if (!back) jewel(cv, H.X(side ? 1 : 0), H.y + Y + 0.6, 0.66, 0.66, C.gem); return; }
  if (k === 'shell') { const F = []; for (let i = 0; i <= 12; i++) { const a = (-96 + i * 16) * DEG, r = i % 2 ? 6.2 : 5.7; F.push([Math.sin(a) * r * (side ? 0.6 : 1), 1.6 - Math.cos(a) * r]); } cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T([...F, [1, 2.2], [-1, 2.2]]), c, { n: 'sphere', cx: 0.9, cy: 0.8 }); for (let i = 1; i < 12; i += 2) { cv.crease(T([[0, 1.8], F[i]]), 0.18, -0.5, { parts: [id] }); } edge(cv, T(F).map(([x, y]) => [x, y + 0.3]), id, tr, 0.34); jewel(cv, H.X(0), H.y + Y + 1.4 * z, 0.8, 0.8, C.gem, null, tr); return; }
  if (k === 'nest') { for (const [u, r, m] of side ? [[2.0, -8, white6()], [-0.8, 6, cloth6('#a8dce8')]] : [[-1.9, -10, white6()], [1.9, 10, cloth6('#a8dce8')]]) { cv.part({ ol: 'line' }); const [x, y] = T([[u, -2.4]])[0]; cv.ell(x, y, 1.6, 2.1, m, { bulge: 0.9 }); void r; } const w = side ? 4.4 : 5.2; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T([[-w, -1.8], [-w * 0.5, -1.0], [0, -0.8], [w * 0.5, -1.0], [w, -1.8], [w * 0.8, 1.6], [0, 2.6], [-w * 0.8, 1.6]]), c, { n: 'bevel', bw: 0.8, bs: 0.9 }); for (const [a, b] of [[[-w, -0.6], [w * 0.4, 1.4]], [[-w * 0.6, 1.8], [w, -0.6]], [[-w * 0.8, 0.8], [w * 0.7, 0.2]]]) cv.crease(T([a, b]), 0.2, -0.5, { parts: [id] }); for (const s of [-1, 1]) { cv.part({ ol: 'soft' }); cv.stroke(T([[s * w * 0.7, 0], [s * (w + 1.5), -1.6]]), 0.32, c, { lw: 0.7 }); } return; }
  if (k === 'ice') { for (const [u, v, w] of side ? [[3.4, -4.0, 1.1], [0.4, -6.4, 1.5], [-3.2, -5.2, 1.3], [-6.2, -2.8, 1.1]] : [[-3.8, -3.8, 1.2], [3.8, -3.8, 1.2], [0, -7.0, 1.6]]) { cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(T([[u * 0.8 - w, 1.8], [u - w * 0.9, v * 0.5], [u * 1.1, v], [u + w * 0.9, v * 0.5], [u * 0.8 + w, 1.8]]), c, { n: 'bevel', bw: 0.9, bs: 0.95 }); cv.crease(T([[u * 0.8, 1.4], [u * 1.1, v]]), 0.13, 0.45, { parts: [id] }); } return; }
  if (k === 'tower') { for (const u of side ? [4, 0, -4] : [-4.4, 0, 4.4]) { cv.part({ ol: 'line' }); cv.poly(T([[u - 1.5, 2.2], [u - 1.4, -2.6 - (u ? 0 : 1)], [u + 1.4, -2.6 - (u ? 0 : 1)], [u + 1.5, 2.2]]), c, { n: 'bevel', bw: 0.7, bs: 0.95 }); } return; }
  if (k === 'lamp') { cv.part({ ol: 'line' }); cv.poly(T([[-2.4, 0.6], [-2.0, -4.2], [2.0, -4.2], [2.4, 0.6]]), glow6('#ffd84a'), { n: [0, 0] }); for (const u of [-1.9, 0, 1.9]) { cv.part({ ol: 'none' }); cv.stroke(T([[u * 1.1, 0.6], [u * 0.95, -4.2]]), 0.24, tr, { lw: 0.6 }); } cv.part({ ol: 'line' }); cv.poly(T([[-2.8, -4.0], [0, -7.0], [2.8, -4.0]]), c, { n: 'bevel', bw: 0.7, bs: 0.9 }); band2(cv, T([[-2.8, 0.2], [2.8, 0.2], [2.8, 1.4], [-2.8, 1.4]]), tr); return; }
  if (k === 'coral') { for (const L of [[[0, 1.4], [0.6, -3], [-0.2, -7.0]], [[0.2, -1.4], [2.4, -3], [2.8, -5.8]], [[0, -0.6], [-2.4, -2.2], [-3.2, -4.8]]]) { cv.part({ ol: 'line' }); cv.stroke(T(bez(...L, 6)), [0.95, 0.86, 0.8, 0.74, 0.7, 0.7, 0.8], c, { lw: 0.9 }); } return; }
  if (k === 'spikes') { for (const [u, v] of side ? [[4.0, -2.6], [0.6, -4.6], [-3.4, -4.0], [-7.0, -1.2]] : [[-4.6, -2.8], [-1.6, -4.4], [1.6, -4.4], [4.6, -2.8]]) { cv.part({ ol: 'line' }); cv.poly(T([[u * 0.8 - 1.2, 1.6 + Math.abs(u) * 0.2], [u * 1.2, v], [u * 0.8 + 1.2, 1.6 + Math.abs(u) * 0.2]]), c, { n: 'bevel', bw: 0.8, bs: 0.95 }); } return; }
  if (k === 'eyes') { for (const [u, v] of side ? [[3.6, -7.0], [0, -8.4], [-3.8, -7.0], [-0.6, -5.6]] : [[-4.8, -6.2], [4.8, -6.2], [-1.8, -8.6], [1.8, -8.6]]) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + v, 1.15, 0.86, white6(), { bulge: 0.8 }); jewel(cv, H.X(u), H.y + v, 0.6, 0.72, C.gem); } return; }
  if (k === 'crowntop' || k === 'crowndown') { const s = k === 'crowndown' ? -1 : 1, P = [[-4.6, 1.8], [-5.2, -2.6], [-2.6, -0.4], [0, -4.4], [2.6, -0.4], [5.2, -2.6], [4.6, 1.8]].map(([u, v]) => [u * (side ? 0.86 : 1), s > 0 ? v : -v - 1.6]); cv.part({ ol: 'line' }); cv.poly(T(P), c === C.crestM && k === 'crowntop' ? c : tr, { n: 'bevel', bw: 0.7, bs: 0.95 }); for (const u of [-3.2, 0, 3.2]) jewel(cv, T([[u * (side ? 0.86 : 1), 0]])[0][0], H.y + (Y + (s > 0 ? 0.6 : -2.2) * z), 0.5, 0.56, C.gem); }
}
const band2 = (cv, p, m) => { cv.part({ ol: 'line' }); cv.poly(p, m, { n: 'bevel', bw: 0.4, bs: 0.9 }); };
function furRim(cv, H, view, m, dv = 0) {
  const l = view === 'side' ? [6.4, 4.0, 1.4, -1.4, -4.2, -6.8, -8.8].map((u, i) => [u, -2.8 + i * 0.12]) : [-8.4, -6.6, -4.2, -1.5, 1.5, 4.2, 6.6, 8.4].map((u) => [u, -2.9 + (view === 'back' ? 0.9 : -0.9) * Math.sqrt(Math.max(0, 1 - (u / 8.8) ** 2)) + 0.3]);
  for (const [i, [u, v]] of l.entries()) { cv.part({ ol: 'soft' }); const id = cv.cur; cv.ell(H.X(u), H.y + v + dv, 1.7, 1.5, m, { bulge: 0.9 }); for (const [a, b] of [[-0.7, 0.3], [0.5, 0.5]]) cv.crease([[H.X(u + a), H.y + v + dv + b - 0.4], [H.X(u + a * 1.3), H.y + v + dv + b + 0.6]], 0.12, -0.42, { parts: [id] }); void i; }
}

// ───────────── ぼうし ─────────────
const HATS = {
  helm,
  // ターバン: ななめに まいた 布・まんなかの 宝石・羽
  turban(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', z = S.big ? 1.1 : 1;
    if (S.plume) { const m = C.pl || (C.pl = fur6(S.plume)); for (const [b, c, w] of side ? [[[4.6, -13.6], [0.6, -16.4], 1.3], [[6.4, -11.8], [4.8, -16.2], 1.1]] : [[[-1.4, -13.4], [0.4, -17.4], 1.4], [[2.4, -12.4], [4.0, -15.8], 1.2]]) plume(cv, H, [side ? 5.2 : 0.4, -8.0], b, c, w, m, 1); }
    if (side || back) for (const L of side ? [[[-7.4, -2.4], [-10.4, 1.0], [-9.4, 6.2]]] : [[[0.8, -2.0], [2.6, 2.2], [2.0, 7.0]]]) { cv.part({ ol: 'line' }); const id = cv.cur, q = at(H, bez(...L, 6)); cv.stroke(q, [0.8, 1.2, 1.4, 1.5, 1.5, 1.4, 0.9], C.m, { lw: 0.85 }); cv.crease(q, 0.14, -0.4, { parts: [id] }); }
    const id = dome(cv, H, view, C.m, { r: 8.5 * z, h: 9.0 * z, v0: -1.9 });
    for (const q of side ? [[[5.2, -8.0], [-1.6, -11.0], [-8.4, -5.4]], [[6.8, -5.4], [-1.0, -8.4], [-8.8, -2.6]], [[3.0, -9.6], [0.4, -7.4], [5.8, -3.0]]] : [[[-7.6, -5.8], [-1.4, -8.2], [6.0, -8.6]], [[-8.4, -3.4], [0.6, -5.0], [7.8, -6.0]], [[-4.8, -9.0], [2.6, -10.4], [5.0, -8.8]]]) { const p = at(H, bez(...q, 8).map(([u, v]) => [u * z, v * z])); cv.crease(p, 0.3, -0.5, { parts: [id] }); cv.crease(p.map(([x, y]) => [x, y - 0.56]), 0.26, 0.36, { parts: [id] }); }
    // 前で 交わる おび
    for (const s of side ? [1] : [1, -1]) { cv.part({ ol: 'line' }); const b = cv.cur, p = at(H, side ? [[7.4, -4.8], [0, -3.8], [-9.0, -3.2], [-9.0, -0.8], [0, -1.8], [7.4, -2.9]] : [[-8.8 * s, -4.2], [0, -5.8], [4.0 * s, -7.0], [5.2 * s, -4.4], [0, -3.4], [-8.8 * s, -1.6]].map(([u, v]) => [u, back ? v + 0.6 : v])); cv.poly(p, s > 0 ? C.m : C.m, { cx: 0.8, cy: 0.7, bias: 0.05 }); cv.crease([p[5], p[4], p[3]].map(([x, y]) => [x, y - 1.0]), 0.2, -0.36, { parts: [b] }); if (C.lv > 2) edge(cv, [p[5], p[4], p[3]].map(([x, y]) => [x, y - 0.3]), b, C.trim, 0.3); }
    if (S.crown && !back) for (const u of side ? [6.0, 3.2] : [-4.4, 4.4, 0]) { cv.part({ ol: 'line' }); cv.poly(at(H, [[u - 1.2, -5.2], [u, -9.6 - (u ? 0 : 1.4)], [u + 1.2, -5.2]]), C.trim, { n: 'bevel', bw: 0.5, bs: 0.95 }); }
    if (!back && C.lv > 1) jewel(cv, H.X(side ? 6.2 : 0), H.y - 4.8, side ? 0.7 : 1.15, 1.35, C.gem, null, C.trim);
  },
  // 麦わら: 広い つば・あみめ・りぼん
  straw(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', w = S.big ? 13.2 : 11.4, tex = STRAW(cv.k);
    if (!back) { cv.part({ ol: 'line' }); cv.ell(H.X(side ? -0.3 : 0), H.y - 2.6, w * 0.98 * (H.nar || 1), 2.2, C.dark, { bulge: 0.5, bias: -0.2 }); }
    cv.part({ ol: 'line' }); const id = cv.cur;
    cv.poly(at(H, side ? [[6.6, -3.4], [6.2, -8.2], [3.4, -10.6], [-4.4, -10.6], [-7.6, -8.2], [-8.2, -3.2]] : [[-7.8, -3.4], [-7.4, -8.0], [-4.6, -10.7], [4.6, -10.7], [7.4, -8.0], [7.8, -3.4]]), C.m, { cx: 0.86, cy: 0.5, tex }); void id;
    const b = band(cv, H, view, C.b, -6.2, -3.9, 8.0, { cx: 0.8, cy: 0.5 }); void b;
    const y = back ? -2.4 : -3.6; cv.part({ ol: 'line' }); const br = cv.cur;
    cv.poly(at(H, [...arc(side ? -0.3 : 0, y, w, 2.5, 180, 360, 18), ...(back ? arc(0, y, w, 2.4, 0, 180, 18) : arc(side ? -0.3 : 0, y, w, 1.2, 0, 180, 18))]), C.m, { cx: 0.7, cy: 0.7, bias: 0.05, tex });
    if (!back) { cv.part({ ol: 'soft', clip: null }); cv.poly(at(H, side ? [[6.4, -5.9], [-8, -5.7], [-8.4, -3.9], [6.9, -4.4]] : [[-7.8, -6.0], ...bez([-7.8, -4.0], [0, -2.9], [7.8, -4.0], 8), [7.8, -6.0], [0, -5.0]]), C.b, { cx: 0.8, cy: 0.5 }); }
    for (const q of [0.7, 0.4]) cv.crease(at(H, back ? arc(0, y, w * (0.62 + q * 0.4), 2.4 * q + 0.2, 10, 170, 14) : arc(side ? -0.3 : 0, y, w * (0.62 + q * 0.4), 1.2 * q, 10, 170, 14)), 0.12, -0.35, { parts: [br] });
    edge(cv, at(H, (back ? arc(0, y, w, 2.4, 4, 176, 16) : arc(side ? -0.3 : 0, y, w, 1.2, 2, 178, 16)).map(([u, v]) => [u, v - 0.24])), br, C.light, 0.24);
    if (S.fl && !back) flower5(cv, H, side ? 4.4 : -4.8, -5.8, 2.2, fab(S.fl), C.gem);
  },
  // やわらかい ぼうし（つば・おび・かざり d・羽）
  hat(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', tall = S.tall ? 1.24 : 1, brim = S.br !== 0, sg = back ? -1 : 1;
    const F = [S.feather, S.feather2].filter((c) => c && c !== true);
    F.forEach((c, i) => { const m = C['fe' + i] || (C['fe' + i] = fur6(c)); if (S.robin) plume(cv, H, side ? [1.6, -4.6] : [5.4 * sg, -4.4], side ? [-4.0, -11.6] : [8.8 * sg, -9.4], side ? [-9.6, -10.4] : [8.2 * sg, -14.6], 1.2, m, -1); else for (const L of side ? [[[1.6, -4.8 + i], [-2.6, -12.6 + i * 2.6], [-9.0, -13.0 + i * 3.4]]] : [[[5.4 * sg, -4.6], [(8.0 + i * 1.6) * sg, -10.6 + i * 1.8], [(7.0 + i * 3.0) * sg, -15.6 + i * 2.8]]]) plume(cv, H, ...L, 1.45, m, side ? -1 : sg); });
    if (S.wings) for (const s of side ? [1] : [-1, 1]) for (const [a, b] of [[1.0, -8.6], [2.8, -6.4], [3.4, -3.8]]) { const m = C.wm || (C.wm = fur6(S.wings)); plume(cv, H, side ? [0.6, -3.4] : [s * 7.0, -3.4], side ? [-1.0 - a * 0.6, b * 0.7 - 1.6] : [s * (7.6 + a * 0.8), b * 0.7 - 1.4], side ? [-1.6 - a * 1.7, b - 2.4] : [s * (7.6 + a), b - 1.8], 1.0, m, side ? -1 : s); }
    // 山
    cv.part({ ol: 'line' }); const id = cv.cur, t = tall;
    const soft = S.soft ? [[-7.9, -3.0], [-9.0, -6.4], [-7.4, -9.6], [-2.6, -11.4], [3.4, -11.0], [8.0, -8.6], [8.8, -5.2], [7.8, -3.0]] : [[-7.8, -3.0], [-7.7, -7.2], [-5.6, -10.4 * t], [0, -11.4 * t], [5.6, -10.4 * t], [7.7, -7.2], [7.8, -3.0]];
    cv.poly(at(H, side ? (S.soft ? [[6.8, -3.2], [7.6, -6.4], [5.4, -9.6], [0.4, -11.2], [-6.0, -10.8], [-10.2, -8.0], [-10.4, -4.6], [-8.4, -2.8]] : [[6.8, -3.4], [6.8, -7.4], [4.6, -10.2 * t], [-0.8, -11.2 * t], [-6.0, -9.8 * t], [-8.4, -6.8], [-8.4, -3.0]]) : soft.map(([u, v]) => [u * sg, v])), C.m, { n: 'sphere', sph: [H.X(side ? 0 : -1.4), H.y - 5.2, 10, 8.4], cx: 0.92 });
    for (const q of side ? [[[3.0, -9.4], [-1.4, -8.0], [-7.6, -8.6]], [[4.8, -6.8], [-2.0, -7.0], [-9.0, -5.8]]] : [[[-5.4, -9.4], [-1.0, -7.8], [5.4, -9.2]], [[-7.2, -6.6], [-4.6, -7.4], [-2.6, -6.4]]]) { const p = at(H, bez(...q, 6)); cv.crease(p, 0.26, -0.42, { parts: [id] }); cv.crease(p.map(([x, y]) => [x, y - 0.5]), 0.2, 0.3, { parts: [id] }); }
    if (S.stars) for (const [u, v] of side ? [[2.4, -8.2], [-3.4, -7.4], [-7.4, -8.4]] : [[-5.2, -7.6], [4.6, -8.4], [0.6, -9.6]]) sparkle(cv, H, u, v, id);
    if (S.tip) { cv.part({ ol: 'line' }); cv.stroke(at(H, side ? bez([-6.0, -9.4], [-11.4, -11.6], [-10.6, -5.6], 7) : bez([3.0 * sg, -10.4], [10.4 * sg, -13.6], [10.0 * sg, -6.4], 7)), [2.0, 1.9, 1.7, 1.4, 1.1, 0.8, 0.6, 0.5], C.m, { lw: 0.9 }); jewel(cv, H.X(side ? -10.6 : 10.0 * sg), H.y - (side ? 5.0 : 5.8), 1.0, 1.05, C.gem, null, C.trim); }
    if (S.d === 'moss') for (const [u, v, r] of side ? [[3.6, -8.6, 1.7], [-1.0, -10.4, 2.0], [-6.0, -8.8, 1.9], [-2.6, -7.0, 1.4]] : [[-5.2, -8.2, 1.8], [-1.4, -10.2, 2.0], [3.6, -9.6, 1.9], [6.2, -6.8, 1.5], [0.8, -7.4, 1.3]]) { cv.part({ ol: 'soft' }); const g = cv.cur; cv.ell(H.X(u), H.y + v, r, r * 0.76, C.b2 || (C.b2 = fur6('#8cc85c')), { bulge: 0.95 }); cv.part({ ol: 'none', clip: g, cast: false }); cv.ell(H.X(u + 0.3), H.y + v - 0.2, 0.36, 0.4, glow6('#d8ff9a'), { n: [0, 0] }); }
    // つば・おび
    if (S.peak) { band(cv, H, view, C.b, -5.2, -2.8, 8.3, { cx: 0.8, cy: 0.5 }); if (!back) { cv.part({ ol: 'line' }); const p = cv.cur; cv.poly(at(H, side ? [[5.6, -3.4], [10.2, -2.6], [10.6, -1.6], [5.4, -1.9]] : [[-6.6, -3.0], [0, -3.8], [6.6, -3.0], [6.2, -1.4], [0, -0.6], [-6.2, -1.4]]), C.dark, { cx: 0.7, cy: 0.8 }); shineAt(cv, H, p, side ? 8 : -2, -2.2, 1.8, 0.4, 0.5); } } else {
      band(cv, H, view, C.b, brim ? -5.4 : -4.6, brim ? -3.4 : -2.3, 8.2, { cx: 0.8, cy: 0.5 }); if (C.lv > 1) edge(cv, at(H, rim(view, brim ? -5.0 : -4.2, 8.2)), cv.cur, C.trim, 0.22);
      if (brim) { cv.part({ ol: 'line' }); const b = cv.cur, w = S.soft ? 9.8 : 10.8, y = back ? -2.7 : -3.5; cv.poly(at(H, S.robin ? (side ? [[11.0, -4.0], [6.6, -2.6], [0, -2.2], [-7.0, -3.2], [-10.4, -5.8], [-8.6, -5.6], [0, -4.4], [6.4, -4.4]] : [[-9.8, -5.6], [-8.0, -5.4], [0, -4.4], [8.0, -5.4], [9.8, -5.6], [7.6, -2.6], [0, -1.9], [-7.6, -2.6]]) : [...arc(side ? -0.3 : 0, y, w, 1.6, 180, 360, 14), ...arc(side ? -0.3 : 0, y, w, back ? 2.0 : 1.4, 0, 180, 14)]), S.robin ? C.m : C.m, { cx: 0.75, cy: 0.8, bias: 0.05 }); if (!S.robin) edge(cv, at(H, arc(side ? -0.3 : 0, y, w, back ? 2.0 : 1.4, 4, 176, 14).map(([u, v]) => [u, v - 0.25])), b, C.lv > 0 ? C.trim : C.b, 0.26); }
    }
    if (back) { if (S.d === 'ball') jewel(cv, H.X(0), H.y - 12, 1.7, 1.8, C.gem, null, C.trim); return; }
    if (S.d === 'ball') jewel(cv, H.X(side ? -0.8 : 0), H.y - 12, 1.7, 1.8, C.gem, null, C.trim);
    else if (S.d === 'gear' || S.d) { if (S.d !== 'moss') emblem(cv, S.d, H.X(side ? 5.2 : S.peak ? 0 : S.feather ? 4.8 : 0), H.y - (S.peak ? 6.2 : side ? 5.6 : 5.2), [1.6, 1.7, 1.9, 2.1, 2.4][C.lv], C.trim, C.gem, { sx: side ? 0.6 : 1.2 }); } else if (F.length) jewel(cv, H.X(side ? 1.8 : 5.0), H.y - 4.6, 0.9, 1.0, C.gem, null, C.trim);
  },
  // 葉の ぼうし: 大きな 葉を かさねる
  leaf(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', z = S.big ? 1.12 : 1;
    if (S.bark) { const id = dome(cv, H, view, fab(S.bark), { h: 8.2, v0: -1.8 }); for (const u of [-5, -1.6, 2, 5.4]) cv.crease(at(H, bez([u * 0.5, -9.4], [u, -6], [u * 1.1, -2.2], 5)), 0.22, -0.55, { parts: [id] }); }
    const L = (a, b, c, w, m) => { const q = at(H, bez(...[a, b, c].map(([u, v]) => [u * z, v * z]), 8)); cv.part({ ol: 'line' }); const id = cv.cur; cv.stroke(q, [0.5, 1.6, 2.4, 2.9, 3.0, 2.7, 2.0, 1.1, 0.2].map((r) => r * w * z), m, { lw: 0.8 }); cv.crease(q, 0.15, -0.5, { parts: [id] }); for (let i = 2; i < 7; i++) for (const s of [-1, 1]) { const dx = q[i + 1][0] - q[i][0], dy = q[i + 1][1] - q[i][1], l = Math.hypot(dx, dy) || 1; cv.crease([q[i], [q[i][0] + (dx * 0.9 - s * dy * 1.6) / l * 1.3, q[i][1] + (dy * 0.9 + s * dx * 1.6) / l * 1.3]], 0.12, -0.34, { parts: [id] }); } };
    const m = C.m, n = C.bm;
    if (side) { L([-0.6, -10.2], [-7.6, -9.4], [-11.4, -1.0], 1, n); L([0, -10.4], [6.6, -9.8], [9.0, -2.6], 0.95, m); L([-1.0, -10.2], [-5.0, -7.6], [-6.4, 0.2], 1.1, m); L([-0.4, -10.4], [1.4, -7.4], [2.2, -1.4], 1.05, n); } else { L([0, -10.4], [-7.6, -10.0], [-10.6, -1.0], 1, n); L([0, -10.4], [7.6, -10.0], [10.6, -1.0], 1, n); L([0, -10.4], [-4.4, -8.0], [-5.6, back ? 1.4 : -1.2], 1.1, m); L([0, -10.4], [4.4, -8.0], [5.6, back ? 1.4 : -1.2], 1.1, m); L([0, -10.6], [0.2, -7.4], [0, back ? 2.4 : -1.6], 1.05, n); }
    cv.part({ ol: 'line' }); cv.stroke(at(H, bez([0, -10.4], [side ? -0.6 : 0.4, -12.6], [side ? -2.2 : 2.0, -14.2], 5)), [0.8, 0.6, 0.5, 0.44, 0.44, 0.5], fab(S.bark || '#8c6838'), { lw: 0.8 });
    if (C.lv > 2 && !back) { const u = side ? 5.6 : 0; jewel(cv, H.X(u), H.y - 4.0, side ? 0.7 : 1.05, 1.15, C.gem, null, C.trim); if (S.bark) for (const s of side ? [0] : [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(H.X(u + s * 2.6 - (side ? 2.6 : 0)), H.y - 3.6, 0.8, 0.8, C.gem, { bulge: 1 }); } }
  },
  // 花の ぼうし
  flower(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back';
    const P = C.pm1 || (C.pm1 = silk6(S.p)), P2 = C.pm2 || (C.pm2 = silk6(S.p2)), G = C.gm || (C.gm = silk6(S.leaf));
    if (S.lily) { // はすの 葉
      cv.part({ ol: 'line' }); if (!back) cv.ell(H.X(0), H.y - 2.9, 11.6, 2.0, C.dark, { bulge: 0.5, bias: -0.2 }); cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [...arc(side ? -0.4 : 0, back ? -2.8 : -4.0, 12, 6.4, 180, 360, 18), ...arc(side ? -0.4 : 0, back ? -2.8 : -4.0, 12, back ? 2.8 : 1.3, 0, 180, 16)]), C.m, { cx: 0.8, cy: 0.7 }); for (const u of [-9, -5.4, -1.8, 1.8, 5.4, 9]) cv.crease(at(H, bez([0, -9.4], [u * 0.7, -7], [u, back ? -1.4 : -3.2], 6)), 0.2, -0.42, { parts: [id] });
    } else { dome(cv, H, view, C.m, { v0: -2.0 }); for (const s of side ? [0] : [-1, 1]) for (const [u, v, a] of [[6.6, -3.6, 0.5], [8.0, -1.6, 0.9]]) { cv.part({ ol: 'line' }); const x = side ? -u + 1 : s * u; const id = cv.cur, q = at(H, bez([x * 0.7, v - 1.4], [x, v - 1.6], [x * 1.3, v + 1.2 + a], 5)); cv.stroke(q, [0.4, 1.0, 1.3, 1.2, 0.8, 0.14], G, { lw: 0.8 }); cv.crease(q, 0.12, -0.46, { parts: [id] }); } band(cv, H, view, C.b, -3.6, -1.9, 8.5, { cx: 0.8, cy: 0.5 }); }
    // 大きな 花（はなびらを 2じゅうに）
    const cx = side ? -0.4 : 0, cy = S.lily ? -9.6 : -8.6, R = S.lily ? 5.4 : 6.6, ps = S.lotus ? [[-74, 1], [74, 1], [-48, 1.06], [48, 1.06], [-22, 1.1], [22, 1.1], [0, 1.14]] : [[-88, 1], [88, 1], [-56, 1.02], [56, 1.02], [-26, 1.02], [26, 1.02], [0, 1.06]];
    for (const [q, m] of [[1, P], [0.62, P2]]) for (const [a, k] of ps) { const s = Math.sin(a * DEG), c = -Math.cos(a * DEG), r = R * k * q, w = R * 0.27 * q; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[cx, cy + 1.6], [cx + s * r * 0.55 - c * w, cy + 1.6 + c * r * 0.55 + s * w], [cx + s * r * (S.lotus ? 0.86 : 0.98) - c * w * (S.lotus ? 0.5 : 0.9), cy + 1.6 + c * r * 0.9 + s * w * 0.6], [cx + s * r, cy + 1.6 + c * r], [cx + s * r * (S.lotus ? 0.86 : 0.98) + c * w * (S.lotus ? 0.5 : 0.9), cy + 1.6 + c * r * 0.9 - s * w * 0.6], [cx + s * r * 0.55 + c * w, cy + 1.6 + c * r * 0.55 - s * w]]), m, { n: 'sphere', cx: 0.7, cy: 0.7 }); cv.crease(at(H, [[cx + s * r * 0.3, cy + 1.6 + c * r * 0.3], [cx + s * r * 0.86, cy + 1.6 + c * r * 0.86]]), 0.13, -0.36, { parts: [id] }); }
    jewel(cv, H.X(cx), H.y + cy + 1.0, 1.4, 1.3, C.gem);
  },
  // 毛糸の ぼうし（おりかえし・ぼんぼん）
  knit(cv, H, view, C) {
    const S = C.S, side = view === 'side'; cv.part({ ol: 'line' }); const id = cv.cur, tex = KNIT(cv.k);
    cv.poly(at(H, side ? [[6.8, -2.8], ...arc(-0.6, -1.8, 8.2, 8.9, -16, -184, 16), [-8.6, -1.8]] : [[-8.3, -2.2], ...arc(0, -1.8, 8.3, 8.9, 184, 356, 18), [8.3, -2.2], [0, view === 'back' ? -1 : -2.8]]), C.m, { n: 'sphere', sph: [H.X(side ? 0.2 : -1.3), H.y - 3.4, 9.6, 10], cx: 0.92, tex }); void id;
    const b = band(cv, H, view, C.b, -5.0, -1.9, 8.7, { cx: 0.85, cy: 0.6, bias: 0.04 }); for (let u = -8; u <= 8; u += 1.05) cv.crease(at(H, [[u, -7], [u, 1]]), 0.13, -0.36, { parts: [b] });
    if (S.pom) { cv.part({ ol: 'line' }); const p = cv.cur; cv.ell(H.X(side ? -0.6 : 0), H.y - 11.6, 2.7, 2.5, fur6(S.pom), { bulge: 0.95 }); for (let i = 0; i < 8; i++) { const a = i * 0.8; cv.crease([[H.X(Math.cos(a) * 1.0 - (side ? 0.6 : 0)), H.y - 11.6 + Math.sin(a) * 1.0], [H.X(Math.cos(a) * 2.2 - (side ? 0.6 : 0)), H.y - 11.6 + Math.sin(a) * 2.1]], 0.12, -0.4, { parts: [p] }); } }
  },
  // けものの 毛皮: 耳・目・きば
  beast(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', m = C.fm || (C.fm = fur6(S.c[0] || S.a)), l = C.fl || (C.fl = fur6(S.b));
    if (S.mane) { cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, side ? [[2, -6], [-6, -9.6], [-10.4, -4], [-11.8, 3], [-9.4, 9], [-5.0, 7.4], [-3, 1]] : [[-7, -7], [-10, -2], [-10.6, 5], [-8.2, 8.6], ...(back ? [[-4, 10], [0, 9], [4, 10]] : [[-6.4, 6], [-7, -1], [7, -1], [6.4, 6]]), [8.2, 8.6], [10.6, 5], [10, -2], [7, -7]]), m, { cx: 0.8, cy: 0.3 }); for (let u = -9; u <= 9; u += 1.8) cv.crease(at(H, [[u * 0.8, -4], [u, 8]]), 0.2, -0.42, { parts: [id] }); }
    const ear = (u, s) => { if (!S.ears) return; cv.part({ ol: 'line' }); const r = S.ears === 'round'; if (r) { cv.ell(H.X(u), H.y - 9.6, 2.4, 2.3, m, { bulge: 0.9 }); if (!back) { cv.part({ ol: 'soft' }); cv.ell(H.X(u), H.y - 9.3, 1.3, 1.3, l, { bulge: 0.6 }); } } else { const h = S.ears === 'tuft' ? 6.4 : 5.0; cv.poly(at(H, [[u - 1.8, -7.6], [u + s * 1.4, -7.6 - h], [u + 2.0, -6.8]]), m, { cx: 0.7, cy: 0.5 }); if (!back) { cv.part({ ol: 'soft' }); cv.poly(at(H, [[u - 0.7, -7.6], [u + s * 0.9, -7.6 - h * 0.62], [u + 1.0, -7.2]]), l, { cx: 0.6 }); } } };
    for (const s of side ? [0] : [-1, 1]) ear(side ? -1.8 : s * 5.6, side ? -0.6 : s);
    const id = dome(cv, H, view, m, { r: 8.7, h: 9.2, v0: -1.8 });
    for (let i = 0; i < 16; i++) { const u = ((i * 5) % 16) - 7.6, v = -9.6 + (i % 5) * 1.5 + Math.abs(u) * 0.2; cv.crease(at(H, [[u, v], [u + u * 0.06, v + 1.2]]), 0.16, -0.42, { parts: [id] }); cv.crease(at(H, [[u - 0.4, v], [u - 0.4, v + 1.0]]), 0.13, 0.36, { parts: [id] }); }
    furRim(cv, H, view, l, 0.1);
    if (S.eyes && !back) for (const u of side ? [4.4] : [-3.2, 3.2]) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y - 6.8, side ? 1.2 : 1.7, 1.7, white6(), { bulge: 0.7 }); jewel(cv, H.X(u + (side ? 0.3 : 0)), H.y - 6.7, side ? 0.7 : 1.0, 1.15, gem6(S.eyes)); }
    if (S.beak && !back) { cv.part({ ol: 'line' }); const u = side ? 7.2 : 0; cv.poly(at(H, [[u - 1.0, -6.0], [u + 1.0, -6.0], [u + (side ? 0.8 : 0), -3.6]]), gold(), { n: 'bevel', bw: 0.5, bs: 0.9 }); }
    if (S.tusk && !back) { cv.part({ ol: 'line' }); const u = side ? 6.6 : 0; cv.ell(H.X(u), H.y - 4.8, side ? 1.6 : 2.4, 1.5, l, { bulge: 0.9 }); for (const s of side ? [0.2] : [-0.8, 0.8]) { cv.part({ ol: 'none' }); cv.ell(H.X(u + s), H.y - 4.8, 0.36, 0.5, C.dark, { n: [0, 0] }); } for (const s of side ? [1] : [-1, 1]) { cv.part({ ol: 'line' }); cv.lock([H.X(u + (side ? -0.8 : s * 2.4)), H.y - 4.0], [H.X(u + (side ? 1.6 : s * 4.6)), H.y - 4.4], [H.X(u + (side ? 1.6 : s * 4.2)), H.y - 7.0], 0.7, 0.14, white6()); } }
  },
  wizard(cv, H, view, C) { HEADS.wizard(cv, H, view, C.R); if (C.S.patch && view !== 'back') { cv.part({ ol: 'soft' }); const p = cv.cur; cv.poly(at(H, view === 'side' ? [[0.4, -11.6], [2.8, -11.0], [2.4, -8.6], [0, -9.0]] : [[-3.8, -10.6], [-1.2, -10.8], [-1.0, -8.2], [-3.6, -8.0]]), C.b, { n: 'bevel', bw: 0.3, bs: 0.6 }); void p; } },
  crown(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back';
    if (S.cap) { const id = dome(cv, H, view, C.capM || (C.capM = silk6(S.cap)), { r: 7.6, h: 9.4, v0: -4.0 }); for (const u of side ? [-4, 0.6, 4] : [-4.4, 0, 4.4]) cv.crease(at(H, bez([side ? -0.6 : 0, -10.6], [u * 0.9, -8.6], [u * 1.2, -4.6], 5)), 0.24, -0.46, { parts: [id] }); }
    const pk = { star: 1, shell: 1, sun: 1, wave: 1, ice: 1, broken: 1 }[S.peak];
    if (!pk) { HEADS.crown(cv, H, view, C.R); if (S.rainbow && !back) for (const [i, u] of (side ? [5.0, 1.4, -2.4, -6] : [-6, -3.6, 3.6, 6]).entries()) jewel(cv, H.X(u), H.y - 3.0, 0.56, 0.62, gem6(['#ff5a5a', '#ffc83a', '#5ad86a', '#5a8aff'][i])); if (!back && C.lv > 2) emblem(cv, S.e || 'star', H.X(side ? 6.0 : 0), H.y - 2.4, 1.5, C.trim, C.gem, { sx: side ? 0.5 : 1.2 }); return; }
    // 形の ちがう 冠
    const m = C.R.head.pm || C.trim, L = side ? [[5.6, 1], [1.4, 0.82], [-3.0, 0.72], [-7.0, 0.6]] : back ? [[-5.4, 0.68], [5.4, 0.68], [0, 0.8]] : [[-6.6, 0.66], [6.6, 0.66], [-3.4, 0.86], [3.4, 0.86], [0, 1.16]];
    for (const [i, [u, k]] of L.entries()) {
      const h = 6.0 * k, y = -4.2; cv.part({ ol: 'line' }); const id = cv.cur;
      if (S.peak === 'star') cv.poly(at(H, [[u - 0.9, y + 0.6], ...star(u, y - h * 0.6, 2.7 * k, 1.2 * k).slice(0), [u + 0.9, y + 0.6]].filter((_, j) => j !== 0 && j !== 11)), m, { n: 'bevel', bw: 0.7, bs: 0.95 });
      else if (S.peak === 'sun') { cv.poly(at(H, [[u - 1.0, y + 0.8], [u - 0.3, y - h * 1.24], [u + 0.3, y - h * 1.24], [u + 1.0, y + 0.8]]), C.trim, { n: 'bevel', bw: 0.6, bs: 0.95 }); if (!side && i > 1 && i < 4) { cv.part({ ol: 'line' }); cv.poly(at(H, [[u * 0.3, y], [u * 0.66, y - h * 1.2], [u * 0.8, y]]), C.trim, { n: 'bevel', bw: 0.5, bs: 0.9 }); } } else if (S.peak === 'ice') { cv.poly(at(H, [[u - 1.3, y + 0.8], [u - 1.1, y - h * 0.5], [u + u * 0.06, y - h * 1.3], [u + 1.1, y - h * 0.5], [u + 1.3, y + 0.8]]), m, { n: 'bevel', bw: 0.9, bs: 0.95 }); cv.crease(at(H, [[u, y], [u + u * 0.06, y - h * 1.2]]), 0.13, 0.45, { parts: [id] }); } else if (S.peak === 'shell') { const F = []; for (let j = 0; j <= 8; j++) { const a = (-100 + j * 25) * DEG, r = (j % 2 ? 3.0 : 2.7) * k; F.push([u + Math.sin(a) * r, y - 0.6 - Math.cos(a) * r * 1.3]); } cv.poly(at(H, [...F, [u, y + 1]]), m, { n: 'sphere', cx: 0.9, cy: 0.8 }); for (const j of [1, 3, 5, 7]) cv.crease(at(H, [[u, y + 0.4], F[j]]), 0.14, -0.46, { parts: [id] }); } else if (S.peak === 'wave') cv.poly(at(H, [[-1.6, 0.8], [-1.6, -0.5], [-0.6, -1.0], [1.4, -0.9], [2.0, -0.5], [1.4, -0.32], [0.8, -0.5], [0.5, -0.2], [1.4, 0.8]].map(([a, b]) => [u + a * (u < 0 && !side ? -1 : 1), y + (b > 0 ? b : b * h)])), m, { n: 'bevel', bw: 0.7, bs: 0.95 }); else { const q = [0.6, 0.9, 1.1, 0.4, 0.8][i % 5]; cv.poly(at(H, [[u - 1.4, y + 0.8], [u - 0.9, y - h * 0.5 * q], [u - 0.2, y - h * q], [u + 0.3, y - h * 0.6 * q], [u + 1.0, y - h * 0.7 * q], [u + 1.4, y + 0.8]]), C.trim, { n: 'bevel', bw: 0.6, bs: 0.9 }); }
      if (S.peak !== 'ice' && S.peak !== 'wave') jewel(cv, H.X(u), H.y + y - (S.peak === 'star' ? h * 0.6 : 0.4), 0.5 * k + 0.2, 0.6 * k + 0.2, i === L.length - 1 && !side ? C.gem : C.gem2);
    }
    band(cv, H, view, C.trim, -4.2, -2.5, 8.45); if (!back) emblem(cv, S.e || 'star', H.X(side ? 6.2 : 0), H.y - 3.0, C.lv > 2 ? 1.9 : 1.5, C.trim, C.gem, { sx: side ? 0.5 : 1.2 });
  },
  tiara(cv, H, view, C) { HEADS.diadem(cv, H, view, C.R); },
  cowl(cv, H, view, C) { HEADS.cowl(cv, H, view, C.R); if (C.S.stars) for (const [u, v] of view === 'side' ? [[1.6, -8.6], [-4.4, -6.4], [-6.4, 0.6]] : [[-4.8, -7.8], [4.4, -8.2], [0.6, -9.2]]) sparkle(cv, H, u, v); if (C.fur && view !== 'back') { const l = view === 'side' ? [[6.2, -4.4], [3.6, -3.4], [1.0, -1.6], [-0.9, 1.0], [-1.2, 3.8], [-2.0, 6.6]] : [[-7.0, 5.4], [-7.4, 2.6], [-7.2, -0.4], [-5.6, -3.0], [-2.6, -4.6], [0, -5.0], [2.6, -4.6], [5.6, -3.0], [7.2, -0.4], [7.4, 2.6], [7.0, 5.4]]; for (const [u, v] of l) { cv.part({ ol: 'soft' }); cv.ell(H.X(u), H.y + v, 1.35, 1.3, C.fur, { bulge: 0.9 }); } } },
  bandana(cv, H, view, C) { HEADS.bandana(cv, H, view, C.R); },
  captain(cv, H, view, C) { HEADS.captain(cv, H, view, C.R); },
  band(cv, H, view, C) { HEADS.bandana(cv, H, view, C.R); if (view === 'back' || !C.S.e) return; const side = view === 'side', u = side ? 6.4 : 0; if (C.S.e === 'eye') { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y - 3.4, side ? 0.8 : 1.7, 1.0, white6(), { bulge: 0.6 }); jewel(cv, H.X(u), H.y - 3.4, side ? 0.5 : 0.8, 0.86, C.gem); } else { cv.part({ ol: 'line' }); cv.poly(at(H, [[0.5, -6.6], [-1.5, -3.2], [-0.2, -3.2], [-0.8, -0.8], [1.5, -4.2], [0.2, -4.2], [1.2, -6.6]].map(([a, b]) => [u + a * (side ? 0.5 : 1), b])), C.trim, { n: 'bevel', bw: 0.4, bs: 0.8 }); } },
  plateband(cv, H, view, C) { HEADS.bandana(cv, H, view, C.R); if (view === 'back') return; const side = view === 'side'; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, side ? [[7.2, -5.2], [3.6, -4.8], [3.6, -2.2], [7.2, -2.6]] : [[-4.8, -5.6], [0, -6.0], [4.8, -5.6], [4.8, -2.8], [0, -3.2], [-4.8, -2.8]]), metalOf('steel'), { n: 'bevel', bw: 0.5, bs: 0.9 }); emblem(cv, C.S.mark, H.X(side ? 5.6 : 0), H.y - (side ? 3.8 : 4.4), 1.0, metalOf('iron'), C.gem, { flat: true, sx: side ? 0.6 : 1.2, clip: id }); },
  // 笠
  kasa(cv, H, view, C) { const side = view === 'side', back = view === 'back', y = back ? -2.4 : -3.4; if (!back) { cv.part({ ol: 'line' }); cv.ell(H.X(0), H.y - 2.5, 12.4 * (H.nar || 1), 2.3, C.dark, { bulge: 0.5, bias: -0.2 }); } cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[-13, y], [-6.4, -8.6], [0, -12.4], [6.4, -8.6], [13, y], ...arc(0, y, 13, back ? 2.6 : 1.5, 0, 180, 16)].map(([u, v]) => [side ? u - 0.4 : u, v])), C.m, { cx: 0.8, cy: 0.5 }); for (const u of [-10, -6.6, -3.2, 0, 3.2, 6.6, 10]) cv.crease(at(H, [[0, -12], [u, y + 0.9]]), 0.15, -0.36, { parts: [id] }); edge(cv, at(H, arc(0, y, 12.8, back ? 2.5 : 1.4, 2, 178, 16)), id, C.b, 0.5); if (!back) emblem(cv, C.S.mark, H.X(side ? 4.4 : 0), H.y - 6.8, 2.2, C.b, C.gem, { flat: true, sx: side ? 0.6 : 1.2 }); },
  // つばの ある 野球ぼう・工事の ヘルメット
  cap(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', rev = S.back, id = dome(cv, H, view, S.hard ? C.shell : C.m, { v0: -2.2, h: S.high ? 9.6 : 8.7 });
    for (const u of side ? [-3.8, 3.6] : [-4.4, 0, 4.4]) cv.crease(at(H, bez([side ? -0.6 : 0, -10.2], [u, -7.4], [u * 1.2, -2.6], 6)), 0.15, -0.42, { parts: [id] }); shineAt(cv, H, id, side ? 2.4 : -3.6, -7.4, 1.8, 0.7, S.hard ? 0.75 : 0.34);
    cv.part({ ol: 'soft' }); cv.ell(H.X(side ? -0.7 : 0), H.y - (S.high ? 11.1 : 10.2), 0.8, 0.5, C.b, { bulge: 0.9 });
    if (rev ? back : !back) { cv.part({ ol: 'line' }); const p = cv.cur, f = side && rev ? -1 : 1; cv.poly(at(H, side ? [[5.4, -3.6], [9.8, -3.2], [11.6, -1.8], [11.0, -1.0], [5.2, -1.7]].map(([u, v]) => [u * f, v]) : [[-6.9, -3.2], [0, -4.2], [6.9, -3.2], [8.0, -1.4], [0, -0.7], [-8.0, -1.4]]), S.brimc ? C.b : C.m, { cx: 0.75, cy: 0.85 }); edge(cv, at(H, side ? [[11.2 * f, -1.2], [5.2 * f, -1.9]] : [[-8, -1.7], [0, -1.0], [8, -1.7]]), p, C.b, 0.2); }
    if (side && rev) { cv.part({ ol: 'line' }); cv.poly(at(H, [[-5.4, -3.6], [-9.8, -3.2], [-11.4, -1.6], [-5.2, -1.6]]), C.m, { cx: 0.7, cy: 0.8 }); }
    if (!back && !(rev && !side)) { cv.part({ ol: 'line' }); cv.ell(H.X(side ? 5.0 : 0), H.y - 6.0, side ? 1.3 : 2.1, 2.1, C.b, { bulge: 0.6 }); emblem(cv, S.d, H.X(side ? 5.0 : 0), H.y - 6.0, 1.5, S.b === '#ffffff' || S.b === '#f4f4fa' ? C.m : C.b === C.m ? C.trim : C.m, C.gem, { flat: true, sx: side ? 0.6 : 1.2 }); }
  },
  // 皮の ぼうし（はじめの 品）
  cap0(cv, H, view, C) { const side = view === 'side', id = dome(cv, H, view, C.hide || (C.hide = metalOf('#a0683a')), { v0: -2.0 }); for (const u of side ? [-3.8, 3.6] : [-4.6, 0, 4.6]) { const p = at(H, bez([side ? -0.6 : 0, -10], [u, -7.4], [u * 1.2, -2.6], 6)); cv.crease(p, 0.18, -0.5, { parts: [id] }); cv.crease(p.map(([x, y]) => [x - 0.4, y]), 0.14, 0.34, { parts: [id] }); } shineAt(cv, H, id, side ? 2.4 : -3.6, -7.2, 1.7, 0.7, 0.36); const b = band(cv, H, view, C.hide2 || (C.hide2 = metalOf('#6e4424')), -4.0, -1.9, 8.6, { cx: 0.8, cy: 0.6 }); void b; if (view === 'front') { cv.part({ ol: 'soft' }); cv.ell(H.X(0), H.y - 3.6, 0.9, 0.8, metalOf('bronze'), { bulge: 0.9 }); } },
  // 中おれ帽・シルクハット（つばの ある）
  fedora(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', h = S.tall ? -16.4 : -11.6; if (!back) { cv.part({ ol: 'line' }); cv.ell(H.X(side ? -0.3 : 0), H.y - 2.8, 10.6, 1.9, C.dark, { bulge: 0.5, bias: -0.2 }); }
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, S.tall ? (side ? [[6.4, -3.6], [6.6, h + 0.6], [-0.6, h - 0.4], [-7.8, h + 0.6], [-7.8, -3.4]] : [[-7.4, -3.6], [-7.8, h + 0.4], [0, h - 0.5], [7.8, h + 0.4], [7.4, -3.6]]) : side ? [[6.6, -3.6], [6.4, -8.4], [4.4, -11.2], [0, -10.4], [-5.4, -11.6], [-7.8, -8.6], [-8.2, -3.4]] : [[-7.8, -3.6], [-7.2, -8.6], [-5.2, -11.6], [-1.8, -11.4], [0, -10.4], [1.8, -11.4], [5.2, -11.6], [7.2, -8.6], [7.8, -3.6]]), C.sat, { cx: 0.88, cy: 0.5 }); if (!S.tall) cv.crease(at(H, side ? [[3.8, -10.4], [-5, -10.6]] : [[0, -10.4], [0, -7.6]]), 0.3, -0.5, { parts: [id] }); shineAt(cv, H, id, side ? 2.6 : -4.0, h * 0.66, 0.8, 2.0, 0.34);
    band(cv, H, view, C.b, -6.4, -4.0, 7.9, { cx: 0.8, cy: 0.5 }); if (C.lv > 1) edge(cv, at(H, rim(view, -6.0, 7.9)), cv.cur, C.trim, 0.2);
    cv.part({ ol: 'line' }); const b = cv.cur, y = back ? -2.7 : -3.7; cv.poly(at(H, side ? [[11.2, -2.8], [7, -4.4], [-7.4, -4.6], [-11.4, -4.2], [-9.4, -2.6], [0, -2.2]] : [...arc(0, y, 11.2, 1.6, 184, 356, 14), ...arc(0, y, 11.2, back ? 2.2 : 1.5, 0, 180, 14)]), C.sat, { cx: 0.75, cy: 0.8, bias: 0.05 }); edge(cv, at(H, side ? [[11, -2.7], [0, -2.4], [-9.6, -2.8]] : arc(0, y, 11, back ? 2.1 : 1.4, 4, 176, 14).map(([u, v]) => [u, v - 0.2])), b, C.trim, 0.2);
    if (S.card && !back) { cv.part({ ol: 'line' }); const u = side ? 2.0 : 4.6, p = cv.cur; cv.poly(at(H, [[u - 1.3, -9.4], [u + 1.1, -9.8], [u + 1.5, -5.6], [u - 0.9, -5.2]]), white6(), { n: 'bevel', bw: 0.25, bs: 0.4 }); emblem(cv, 'heart', H.X(u + 0.1), H.y - 7.6, 0.8, cloth6('#d82c3c'), gem6('#d82c3c'), { flat: true, clip: p }); }
    if (S.glasses && !back) lens(cv, H, view, C, { m: satin6('#1c1a24'), g: '#ffffff' }); if (S.maskw && !back) eyeMask(cv, H, view, white6());
  },
  cowboy(cv, H, view, C) { const side = view === 'side', back = view === 'back'; if (!back) { cv.part({ ol: 'line' }); cv.ell(H.X(0), H.y - 3.0, 10.4 * (H.nar || 1), 1.9, C.dark, { bulge: 0.5, bias: -0.2 }); } cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, side ? [[6.8, -3.6], [6.0, -9.4], [3.0, -12.2], [-0.6, -10.8], [-5.0, -12.2], [-7.6, -8.6], [-8.2, -3.4]] : [[-7.8, -3.6], [-7.2, -9.0], [-4.2, -12.4], [0, -10.8], [4.2, -12.4], [7.2, -9.0], [7.8, -3.6]]), C.m, { cx: 0.88, cy: 0.5 }); cv.crease(at(H, [[0, -10.8], [0, -7.4]]), 0.3, -0.5, { parts: [id] }); band(cv, H, view, C.b, -6.2, -4.2, 8.0, { cx: 0.8, cy: 0.5 }); cv.part({ ol: 'line' }); const b = cv.cur, P = side ? [[11.4, -4.4], [6.0, -3.6], [-7.0, -3.8], [-11.8, -5.0], [-10.0, -2.6], [0, -1.8], [9.4, -2.4]] : [[-13.0, -7.6], [-9.4, -4.8], [0, -3.8], [9.4, -4.8], [13.0, -7.6], [11.6, -3.6], [6.0, -1.8], [0, -1.6], [-6.0, -1.8], [-11.6, -3.6]]; cv.poly(at(H, P), C.m, { cx: 0.8, cy: 0.8, bias: 0.05 }); edge(cv, at(H, side ? P.slice(4) : [P[5], P[6], P[7], P[8], P[9]]), b, C.light, 0.24); if (!back) for (const u of side ? [4.6] : [-1.8, 1.8]) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y - 4.9, 0.95, 0.95, u < 0 ? C.trim : metalOf('gold'), { bulge: 0.9 }); } },
  propeller(cv, H, view, C) { const side = view === 'side', id = dome(cv, H, view, C.b, { v0: -2.2 }); for (const [u, w] of side ? [[3.0, 3.4], [-5.0, 3.0]] : [[-5.4, 3.0], [0, 3.6], [5.4, 3.0]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(at(H, [[u * 0.3, -11], [u - w * 0.5, -6], [u - w * 0.55, 0], [u + w * 0.55, 0], [u + w * 0.5, -6]]), C.m, { cx: 0.8, cy: 0.5 }); } band(cv, H, view, C.b, -3.8, -2.0, 8.5, { cx: 0.8, cy: 0.6 }); cv.part({ ol: 'line' }); cv.stroke(at(H, [[side ? -0.6 : 0, -10], [side ? -0.6 : 0, -12.4]]), 0.5, C.trim, { lw: 0.8 }); for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(H.X(s * 3.0), H.y - 12.6 - s * 0.3, 2.9, 0.9, s > 0 ? metalOf('#5ab8f0') : metalOf('gold'), { bulge: 0.8 }); } jewel(cv, H.X(0), H.y - 12.7, 0.8, 0.8, C.gem); },
  // ── 顔・髪の かざり（髪は つぶさない） ──
  glasses(cv, H, view, C) { lens(cv, H, view, C, { m: C.frame || (C.frame = metalOf(C.S.a)), g: C.S.g, dark: C.S.dark, wide: C.S.wide }); },
  scouter(cv, H, view, C) { if (view === 'back') return; const side = view === 'side', u = side ? 4.6 : 3.0; cv.part({ ol: 'line' }); cv.poly(at(H, side ? [[-2.4, -0.6], [1.8, -0.8], [1.8, 2.8], [-2.4, 3.2]] : [[6.4, -1.0], [8.6, -0.8], [8.8, 3.0], [6.6, 3.2]]), C.shell, { n: 'bevel', bw: 0.6, bs: 0.9 }); const p = at(H, side ? [[1.6, -0.4], [6.8, -0.2], [7.0, 3.2], [2.0, 2.8]] : [[0.6, -0.6], [5.8, -0.8], [6.6, 0.6], [5.6, 3.6], [0.8, 3.2]]); cv.glaze(H.X(u), H.y + 1.4, side ? 2.6 : 2.7, 1.9, C.S.g, 0.75); cv.part({ ol: 'none', cast: false }); cv.stroke([...p, p[0]], 0.22, metalOf(C.S.g), { lw: 0.6 }); cv.glaze(H.X(u - 1), H.y + 0.6, 0.9, 0.35, '#ffffff', 0.8); },
  mask(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back';
    if (S.low) { if (back) return; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, side ? [[7.2, 2.8], [8.6, 4.4], [6.6, 6.4], [1.6, 6.2], [-0.6, 3.0], [3, 2.9]] : [[-6.4, 2.6], [0, 3.6], [6.4, 2.6], [5.0, 5.6], [2.2, 7.0], [0, 7.4], [-2.2, 7.0], [-5.0, 5.6]]), C.sat, { n: 'sphere', cx: 0.8, cy: 0.7 }); cv.crease(at(H, side ? [[4, 3.2], [4.4, 6.2]] : [[0, 3.8], [0, 7.2]]), 0.18, 0.4, { parts: [id] }); edge(cv, at(H, side ? [[7.2, 3.0], [-0.6, 3.2]] : [[-6.4, 2.8], [0, 3.8], [6.4, 2.8]]), id, C.b, 0.22); return; }
    // あたまの よこに かけた お面（顔は 見える）
    const u = side ? -2.4 : back ? -5.8 : 5.8, v = -5.4, r = side ? 4.0 : 3.6, q = side ? 1 : 0.8; cv.part({ ol: 'line' }); cv.stroke(at(H, side ? [[7.0, -4.2], [-8.4, -3.6]] : bez([-8.3, -3.6], [0, back ? -1.6 : -5.8], [8.3, -3.6], 8)), 0.34, C.b, { lw: 0.7 }); if (back) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + v, 2.2, 3.6, C.dark, { bulge: 0.6 }); return; }
    if (S.fox) for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(at(H, [[u + s * 0.8 * q, v - 2.6], [u + s * 2.7 * q, v - 6.6], [u + s * 3.4 * q, v - 1.4]]), C.shell, { cx: 0.7 }); }
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[u - r * 0.94 * q, v - 1.6], [u - r * 0.5 * q, v - 3.7], [u + r * 0.5 * q, v - 3.7], [u + r * 0.94 * q, v - 1.6], [u + r * 0.7 * q, v + 1.6], [u, v + (S.fox ? 4.4 : 3.6)], [u - r * 0.7 * q, v + 1.6]]), C.shell, { n: 'sphere', cx: 0.85, cy: 0.8 });
    for (const s of [-1, 1]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, [[u + s * 0.6 * q, v - 0.5], [u + s * 2.3 * q, v - 1.0]]), 0.42, C.dark, { n: [0, 0] }); cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, [[u + s * 0.7 * q, v - 1.7], [u + s * 2.4 * q, v - 2.3]]), 0.3, C.b, { n: [0, 0] }); }
    if (S.nose) { cv.part({ ol: 'soft' }); cv.stroke(at(H, [[u, v - 0.2], [u + (side ? 1.4 : 0.4), v + 0.9], [u + (side ? 2.6 : 0.6), v + 1.4]]), [0.7, 0.62, 0.5], C.shell, { lw: 0.9 }); } else { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(H.X(u), H.y + v + 0.7, 0.5, 0.36, C.b, { n: [0, 0] }); } cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, bez([u - 1.0 * q, v + 1.9], [u, v + 2.6], [u + 1.0 * q, v + 1.9], 4)), 0.24, C.b, { n: [0, 0] });
  },
  horns(cv, H, view, C) { const S = C.S, side = view === 'side'; if (S.small) { for (const s of side ? [0] : [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(at(H, side ? [[-1.6, -7.6], [-0.4, -11.6], [1.6, -7.8]] : [[s * 3.4, -8.4], [s * 6.2, -11.8], [s * 6.8, -6.6]]), C.sat, { n: 'bevel', bw: 0.8, bs: 0.9 }); cv.part({ ol: 'soft' }); cv.stroke(at(H, side ? [[-1.6, -7.8], [1.6, -8.0]] : [[s * 3.4, -8.3], [s * 6.8, -6.7]]), 0.42, C.trim, { lw: 0.8 }); } return; } for (const s of side ? [1] : [-1, 1]) { const T = (l) => at(H, l.map(([a, b]) => (side ? [0.6 - a * 0.9, b] : [s * (5.4 + a), b]))); if (S.antler) { for (const [L, w] of [[[[0, -6.4], [1.4, -10.4], [3.4, -14.6]], 0.9], [[[1.0, -9.4], [3.4, -10.2], [5.4, -9.8]], 0.7], [[[1.9, -11.8], [0.8, -13.6], [0.6, -15.6]], 0.62]]) { cv.part({ ol: 'line' }); cv.stroke(T(bez(...L, 6)), [w, w, w * 0.95, w * 0.9, w * 0.84, w * 0.74, w * 0.5], C.fm0 || (C.fm0 = fur6(S.a)), { lw: 0.9 }); } } else { cv.part({ ol: 'line' }); const id = cv.cur, q = T([[0, -6.0], [3.0, -7.4], [2.2, -13.0]]); cv.lock(...q, 1.35, 0.16, C.fm0 || (C.fm0 = fur6(S.a))); const c = bez(...q, 10); for (const i of [2, 4, 6]) cv.crease([[c[i][0] - 1.2, c[i][1] + 0.3], [c[i][0] + 1.2, c[i][1] - 0.2]], 0.14, -0.5, { parts: [id] }); } } if (!S.small) { band(cv, H, view, C.trim, -6.2, -5.2, 7.9); } },
  // ドンドコ村（第153回）: どんぐりの かさ（ひし形の うろこ・くき）
  acorn(cv, H, view, C) {
    const S = C.S, side = view === 'side', m = C.em || (C.em = fab(S.a)), id = dome(cv, H, view, m, { r: 9.2, h: 8.6, v0: -2.4 }), q = side ? -0.6 : 0;
    for (let i = -4; i <= 4; i++) for (const s of [-1, 1]) cv.crease(at(H, bez([q + i * 2.4 - s * 4, -1.8], [q + i * 2.0, -6.4], [q + i * 1.2 + s * 3.4, -10.6], 6)), 0.17, s > 0 ? -0.5 : 0.36, { parts: [id] });
    band(cv, H, view, C.es || (C.es = fab(S.b)), -3.6, -1.8, 9.3, { cx: 0.8, cy: 0.5 });
    cv.part({ ol: 'line' }); cv.stroke(at(H, bez([q, -9.8], [q + 0.4, -12.0], [q + 2.0, -13.4], 5)), [1.1, 0.9, 0.75, 0.7, 0.8], fab('#7a4e28'), { lw: 0.8 }); shineAt(cv, H, id, side ? 2.2 : -3.8, -7.6, 1.5, 0.8, 0.4);
  },
  // 木の実の かぶと（第6部 第1章 第4幕）: 半分に 割った 殻。まん中に つぎ目の すじ、しわ、ふちに 白い 切り口、横に 葉
  kinomi(cv, H, view, C) {
    const S = C.S, side = view === 'side', q = side ? -0.6 : 0, m = C.em || (C.em = fab(S.a)), w = C.es || (C.es = fab(S.b)), g = C.gm || (C.gm = silk6(S.c)); cv.part({ ol: 'line' }); const id = cv.cur;
    cv.poly(at(H, [[q - 9.6, -2.0], [q - 9.0, -6.2], [q - 6.2, -9.6], [q - 2.2, -11.2], [q, -13.6], [q + 2.2, -11.2], [q + 6.2, -9.6], [q + 9.0, -6.2], [q + 9.6, -2.0], ...arc(q, -2.0, 9.6, 1.5, 0, 180, 14)]), m, { n: 'sphere', sph: [H.X(q - 1.4), H.y - 6.4, 11, 11.6], cx: 0.95 });
    for (const [u, z] of side ? [[-6.0, 1], [-2.4, -1], [1.6, 1], [5.4, -1]] : [[-6.6, 1], [-3.6, -1], [3.6, 1], [6.6, -1]]) { const p = at(H, curve([[q + u * 0.34, -10.6], [q + u * 0.86 + z * 0.8, -8.0], [q + u * 1.02 - z * 0.7, -6.0], [q + u * 1.16, -2.6]], 4)); cv.crease(p, 0.26, -0.56, { parts: [id] }); cv.crease(p.map(([x, y]) => [x + 0.5, y]), 0.18, 0.36, { parts: [id] }); }
    if (!side) { cv.part({ ol: 'soft', clip: id }); const r = cv.cur; cv.stroke(at(H, [[q, -13.0], [q, -8.0], [q, -1.0]]), [0.7, 1.0, 1.1], m, { lw: 1 }); cv.crease(at(H, [[q, -12.8], [q, -0.8]]), 0.2, -0.6, { parts: [r] }); }
    cv.part({ ol: 'line' }); const b = cv.cur; cv.stroke(at(H, arc(q, -2.4, 9.5, 1.5, 180, 0, 18)), 0.95, w, { lw: 0.9 }); cv.crease(at(H, arc(q, -2.3, 9.3, 1.5, 175, 5, 16)), 0.16, -0.44, { parts: [b] });
    for (const s of side ? [-1] : [1]) for (const [a, l] of [[0.2, side ? 5.4 : 4.4], [-0.7, side ? 4.4 : 3.8]]) { const u = q + s * (side ? 1.0 : 6.6), v = -5.6, d = s * Math.cos(a), e = Math.sin(a) - 0.5, N = [-e, d]; cv.part({ ol: 'line' }); const i = cv.cur; cv.poly(at(H, [[u, v], [u + d * l * 0.45 + N[0] * 1.2, v + e * l * 0.45 + N[1] * 1.2], [u + d * l, v + e * l], [u + d * l * 0.45 - N[0] * 1.2, v + e * l * 0.45 - N[1] * 1.2]]), g, { cx: 0.7 }); cv.crease(at(H, [[u, v], [u + d * l * 0.9, v + e * l * 0.9]]), 0.14, 0.4, { parts: [i] }); }
    shineAt(cv, H, id, side ? 2.0 : -4.4, -9.4, 1.6, 1.0, 0.4);
  },
  // 巣の 帽子: 枝を 編んだ 巣を そのまま。白い 枝と 羽と 葉が 一つずつ はみ出す
  subo(cv, H0, view, C) {
    const H = { ...H0, X: H0.X, y: H0.y + 2.5 }; // 上の わくに 入る ように 深く かぶる
    const S = C.S, side = view === 'side', q = side ? -0.6 : 0, m = C.em || (C.em = fab(S.a)), d = C.es || (C.es = fab(dk(S.a, 0.34))), w = C.gm || (C.gm = fab(S.b)), W = side ? 10.2 : 11.2, rn = (i) => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
    cv.part({ ol: 'line' }); cv.ell(H.X(q), H.y - 11.0, W * 0.94, 2.2, C.dn || (C.dn = fab(dk(S.a, 0.6))), { bulge: 0.2 });
    for (let i = 0; i < 9; i++) { const u = -W * 0.9 + i * W * 0.225; cv.part({ ol: 'line', cast: false }); cv.stroke(at(H, [[q + u, -11.4], [q + u * 1.16 + (rn(i) - 0.5) * 1.4, -13.6 - rn(i + 9)]]), [0.42, 0.24], i % 3 ? d : w); }
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[q - W, -11.2], ...arc(q, -11.2, W, 1.9, 180, 0, 14).slice(1, -1), [q + W, -11.2], [q + W * 0.97, -8.6], [q + W * 0.84, -6.2], [q + W * 0.68, -4.8], ...arc(q, -4.8, W * 0.68, 1.3, 0, 180, 12), [q - W * 0.68, -4.8], [q - W * 0.84, -6.2], [q - W * 0.97, -8.6]]), m, { n: 'sphere', sph: [H.X(q - 1.4), H.y - 7.4, 12, 9], cx: 0.95 });
    for (let i = 0; i < 30; i++) { const v = -10.4 + (i % 6) * 1.1 + rn(i) * 0.5, z = W * (1 - Math.max(0, v + 9.6) ** 1.5 * 0.022), u = (rn(i + 40) * 2 - 1) * z * 0.82, l = 2.6 + rn(i + 70) * 1.6, t = (rn(i + 90) - 0.5) * 2.0, y = (a) => v + 1.6 * Math.sqrt(Math.max(0, 1 - (a / z) ** 2)); const a = Math.max(-z * (1 + rn(i + 5) * 0.14), u - l), b = Math.min(z * (1 + rn(i + 6) * 0.14), u + l); cv.part({ ol: 'soft', cast: false }); cv.stroke(at(H, [[q + a, y(a) - t * 0.5], [q + (a + b) / 2, y((a + b) / 2)], [q + b, y(b) + t * 0.5]]), [0.3, 0.46, 0.26], i % 7 === 3 ? w : i % 3 ? m : d); }
    const s = view === 'back' ? -1 : 1, u0 = q + s * (side ? -3.4 : 5.2); cv.part({ ol: 'line' }); const f = cv.cur; cv.poly(at(H, [[u0, -10.4], [u0 + s * 0.4, -13.4], [u0 + s * 2.8, -15.8], [u0 + s * 3.4, -13.0], [u0 + s * 1.6, -10.4]]), white6(), { cx: 0.8, cy: 0.5 }); cv.crease(at(H, [[u0 + s * 0.8, -10.6], [u0 + s * 2.5, -15.2]]), 0.15, -0.44, { parts: [f] });
    const u1 = q - s * (side ? -4.6 : 6.0); cv.part({ ol: 'line' }); const g = cv.cur; cv.poly(at(H, [[u1, -10.0], [u1 - s * 1.9, -11.6], [u1 - s * 2.8, -14.4], [u1 - s * 0.2, -12.8]]), C.lf || (C.lf = silk6('#8cc054')), { cx: 0.8, cy: 0.5 }); cv.crease(at(H, [[u1, -10.2], [u1 - s * 2.4, -13.8]]), 0.14, 0.4, { parts: [g] });
  },
  // 草かんむり（第6部 第2章 第1幕）: 抜いた草を よって まるくした 輪。あちこちから 草の先と、小さい 白い花
  kusawa(cv, H, view, C) {
    const side = view === 'side', back = view === 'back', q = side ? -0.4 : 0, W = side ? 9.0 : 8.8, G = [C.g0 || (C.g0 = silk6('#6f9a4a')), C.g1 || (C.g1 = silk6('#a8b85c')), C.g2 || (C.g2 = silk6('#4c7a44'))], y = (u) => (back ? -5.4 : -4.6) + (back ? 0.8 : cv.icon ? 3.4 : 1.5) * Math.sqrt(Math.max(0, 1 - (u / W) ** 2)), rn = (i) => { const v = Math.sin(i * 12.9898 + 7.3) * 43758.5453; return v - Math.floor(v); };
    if (cv.icon) for (const [k, dy] of [[2, 0.4], [1, -0.3]]) { const P = []; for (let i = 0; i <= 18; i++) { const u = (i / 18 * 2 - 1) * W; P.push([q + u, -4.8 - 4.4 * Math.sqrt(Math.max(0, 1 - (u / W) ** 2)) + dy + Math.sin(i * 1.7 + k) * 0.25]); } cv.part({ ol: 'line' }); const id = cv.cur; cv.stroke(at(H, P), 0.8, G[k], { lw: 0.8 }); for (let i = 1; i < 18; i++) cv.crease(at(H, [[P[i][0] - 0.5, P[i][1] - 0.6], [P[i][0] + 0.5, P[i][1] + 0.6]]), 0.15, i % 2 ? -0.5 : 0.36, { parts: [id] }); } // 札の 絵では 輪の おくも
    for (let i = 0; i < 13; i++) { const u = (i / 12 * 2 - 1) * W * 0.96, d = u < 0 ? -1 : 1, l = 1.8 + rn(i) * 1.8, up = i % 3 !== 1; cv.part({ ol: 'line', cast: false }); cv.stroke(at(H, [[q + u, y(u)], [q + u + d * 0.5, y(u) - (up ? l * 0.6 : -0.5)], [q + u + d * (0.9 + rn(i + 20)), y(u) - (up ? l : -1.2)]]), [0.44, 0.34, 0.1], G[i % 3]); } // はみ出た 草の先
    for (const [k, dy, r] of [[2, 0.5, 0.86], [0, -0.35, 0.92]]) { const P = []; for (let i = 0; i <= 18; i++) { const u = (i / 18 * 2 - 1) * W; P.push([q + u, y(u) + dy + Math.sin(i * 1.5 + k) * 0.3]); } cv.part({ ol: 'line' }); const id = cv.cur; cv.stroke(at(H, P), r, G[k], { lw: 0.8 }); for (let i = 1; i < 18; i++) cv.crease(at(H, [[P[i][0] - 0.5, P[i][1] - r * 0.8], [P[i][0] + 0.5, P[i][1] + r * 0.8]]), 0.15, i % 2 ? -0.5 : 0.36, { parts: [id] }); } // よった 二本
    for (const u of side ? [-5.4, 0.6, 5.6] : [-6.6, -2.2, 3.2, 6.8]) { const x = q + u, v = y(u); for (let i = 0; i < 5; i++) { const t = (i / 5) * Math.PI * 2 - 1.57 + u; cv.part({ ol: 'line', cast: false }); cv.ell(H.X(x + Math.cos(t) * 0.92), H.y + v + Math.sin(t) * 0.92, 0.66, 0.6, white6(), { bulge: 0.6 }); } cv.part({ ol: 'none', cast: false }); cv.ell(H.X(x), H.y + v, 0.5, 0.46, C.g3 || (C.g3 = silk6('#e8c04c')), { bulge: 0.8 }); }
  },
  // 雨よけの大葉（第6部 第2章 第1幕）: 大きな 葉を 1まい、くきを うしろに して かぶる。葉脈に 雨つぶ
  ooba(cv, H0, view, C) {
    const H = { ...H0, X: (u) => H0.X(cv.icon ? u : view === 'side' ? u * 0.88 - 0.2 : u * 0.95) }; // 葉の 先が 絵の ふちで 切れない はば
    const side = view === 'side', back = view === 'back', m = C.m, id0 = [];
    const O = side ? [[13.4, -1.2], [10.6, -5.6], [5.6, -9.6], [-1.6, -11.2], [-8.0, -9.4], [-11.4, -5.2], [-10.8, -0.6], [-7.4, 0.8], [-5.8, -1.6], [-2.4, -2.4], [1.6, -3.6], [4.6, -4.6], [7.8, -4.0], [10.6, -2.0]] : back ? [[0, -11.6], [6.4, -10.6], [11.4, -6.4], [12.4, -0.8], [9.4, 1.6], [5.4, 3.2], [0, 4.4], [-5.4, 3.2], [-9.4, 1.6], [-12.4, -0.8], [-11.4, -6.4], [-6.4, -10.6]] : [[0, -11.6], [6.4, -10.6], [11.4, -6.4], [12.6, -1.2], [9.8, -1.6], [6.6, -3.8], [3.4, -4.4], [0, -2.0], [-3.4, -4.4], [-6.6, -3.8], [-9.8, -1.6], [-12.6, -1.2], [-11.4, -6.4], [-6.4, -10.6]];
    if (!back) { cv.part({ ol: 'line' }); cv.ell(H.X(side ? -0.4 : 0), H.y - 3.0, side ? 9.6 : 10.4, 1.8, C.dark, { bulge: 0.4, bias: -0.3 }); }
    cv.part({ ol: 'line' }); const id = cv.cur; id0.push(id); cv.poly(at(H, O), m, { n: 'sphere', sph: [H.X(side ? 0 : -1.4), H.y - 5.2, 13.4, 9.4], cx: 0.95 });
    const V = side ? [[[-6.6, -9.4], [0, -10.4], [7, -7.6], [13.0, -1.4]], [[-5, -9.8], [-7.4, -5], [-8.4, -0.4]], [[-2, -10.4], [-2.6, -6], [-3.8, -2.6]], [[2.6, -9.8], [3.0, -7], [2.4, -4.2]], [[6.6, -7.8], [7.4, -6], [7.4, -4.4]]] : [[[0, -11], [0, -7], [0, back ? 3.8 : -2.4]], ...[-1, 1].flatMap((s) => [[[0, -9.8], [s * 5, -9.2], [s * 10.8, -5.2]], [[0, -7.8], [s * 5.4, -6.4], [s * 11.4, -1.6]], ...(back ? [[[0, -4.6], [s * 4.4, -2.6], [s * 8.4, 1.4]], [[0, -1.6], [s * 2.6, 0], [s * 4.6, 2.6]]] : [])])];
    for (const [i, l] of V.entries()) { cv.crease(at(H, l), i ? 0.16 : 0.3, 0.46, { parts: id0 }); cv.crease(at(H, l.map(([u, v]) => [u, v + 0.34])), 0.14, -0.4, { parts: id0 }); }
    cv.part({ ol: 'line' }); cv.stroke(at(H, side ? [[-6.0, -9.4], [-9.4, -10.4], [-12.0, -8.6], [-12.6, -5.6]] : [[0, -11.2], [0.6, -13.2], [2.4, -14.4], [4.2, -13.6]]), [0.8, 0.62, 0.5, 0.44], silk6('#8cb45c'), { lw: 0.8 }); // くき
    for (const [u, v, r] of side ? [[4.4, -8.0, 0.62], [-3.8, -7.6, 0.5], [10.2, -3.6, 0.7]] : [[-4.6, -8.0, 0.62], [6.8, -5.8, 0.54], [2.2, -9.2, 0.46], [-9.6, -3.2, 0.66]]) { cv.part({ ol: 'line', cast: false }); cv.ell(H.X(u), H.y + v, r, r * 0.9, C.dr || (C.dr = silk6('#bfe4f0')), { bulge: 1 }); }
    if (!back) { cv.part({ ol: 'line', cast: false }); const [u, v] = side ? [13.2, 0.4] : [0, -0.9]; cv.ell(H.X(u), H.y + v, 0.5, 0.72, C.dr || (C.dr = silk6('#bfe4f0')), { bulge: 1 }); } // 葉先から 落ちる しずく
  },
  // 耳当ての帽子（第6部 第2章 第2幕）: フェルトの 丸い 帽子。両わきの 耳当てが 下がり、うらは 白い 毛。あごの ひも
  mimiate(cv, H, view, C) {
    const side = view === 'side', back = view === 'back', m = C.em || (C.em = fab(C.S.a)), w = C.es || (C.es = fur6(C.S.b)), d = C.eg || (C.eg = fab(dk(C.S.a, 0.3)));
    const flap = (u, z) => { cv.part({ ol: 'line' }); const wi = cv.cur; cv.poly(at(H, [[u - 3.0 * z, -3.4], [u + 3.0 * z, -3.4], [u + 3.1 * z, 2.6], [u + 1.5 * z, 5.8], [u - 1.5 * z, 5.8], [u - 3.1 * z, 2.6]]), w, { n: 'sphere' }); void wi; cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[u - 2.2 * z, -4.0], [u + 2.2 * z, -4.0], [u + 2.3 * z, 2.2], [u + 1.0 * z, 4.6], [u - 1.0 * z, 4.6], [u - 2.3 * z, 2.2]]), m, { n: 'bevel', bw: 0.5 }); cv.crease(at(H, [[u - 1.5 * z, -2], [u - 1.5 * z, 2.0], [u, 3.8], [u + 1.5 * z, 2.0], [u + 1.5 * z, -2]]), 0.13, -0.42, { parts: [id] }); cv.part({ ol: 'line', cast: false }); cv.stroke(at(H, [[u, 5.4], [u + 0.2, 7.4], [u - 0.1, 9.0]]), 0.26, d, { lw: 0.7 }); };
    for (const u of side ? [-1.4] : [-7.9, 7.9]) flap(u, side ? 1.1 : 0.78);
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, side ? [[8.0, -3.4], ...arc(-0.6, -3.2, 8.6, 8.2, -4, -176, 16), [-9.2, -2.4]] : [[-8.8, -3.0], ...arc(0, -3.2, 8.8, 8.2, 182, 358, 18), [8.8, -3.0], [0, back ? -1.6 : -3.4]]), m, { n: 'sphere', sph: [H.X(side ? 0.2 : -1.4), H.y - 4.6, 10, 9.8], cx: 0.95 });
    for (const l of side ? [[[-0.6, -11.4], [1.0, -7], [1.4, -4.6]]] : [[[0, -11.4], [-3.4, -9.4], [-4.8, -4.6]], [[0, -11.4], [3.4, -9.4], [4.8, -4.6]]]) cv.crease(at(H, l), 0.18, -0.44, { parts: [id] });
    const p = side ? bez([8.4, -3.8], [-0.6, -2.2], [-9.4, -3.2], 10) : bez([-9.0, -3.4], [0, back ? -1.2 : -4.0], [9.0, -3.4], 12); cv.part({ ol: 'line' }); const f = cv.cur; cv.stroke(at(H, p), 1.35, w, { lw: 0.9 }); for (let i = 1; i < p.length - 1; i++) cv.crease(at(H, [[p[i][0] - 0.3, p[i][1] - 0.8], [p[i][0] + 0.3, p[i][1] + 0.8]]), 0.14, -0.34, { parts: [f] });
    cv.part({ ol: 'line' }); cv.ell(H.X(side ? -0.6 : 0), H.y - 11.6, 1.0, 0.7, d);
  },
  // えんとつ帽（第6部 第2章 第2幕）: れんがの 太い えんとつ。上に 鉄の かさ。けむりは 出ない
  entotsu(cv, H, view, C) {
    const V = (v) => (cv.icon ? v : v < -12.8 ? -7.0 + (v + 12.8) * 0.82 : -2.2 + (v + 2.8) * 0.48), at = (h, l) => l.map(([u, v]) => [h.X(u), h.y + V(v)]), side = view === 'side', q = side ? -0.6 : 0, m = C.em || (C.em = fab(C.S.a)), mo = C.es || (C.es = fab(lt(C.S.a, 0.5))), dm = C.eg || (C.eg = fab(dk(C.S.a, 0.32))), ir = C.ir || (C.ir = metalOf(C.S.b)), sm = C.sm || (C.sm = fab('#2c2630'));
    const br = (x0, x1, y0, y1, id, sl) => { let r = 0; for (let y = y1; y > y0; y -= 1.7, r++) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, bez([q + x0 - 1, y - 0.3], [q, y + 0.7], [q + x1 + 1, y - 0.3], 8)), 0.17, mo); for (let i = -4; i <= 4; i++) { const u = (i + (r % 2) * 0.5) * 3.0, k = 1 - (y1 - y) * sl; cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, [[q + u * k, y + 0.3 - Math.abs(u) * 0.03], [q + u * (k - 0.02), y - 1.4 - Math.abs(u) * 0.03]]), 0.16, mo); if ((i * 5 + r * 3 + 40) % 7 === 0) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, [[q + (u + 0.5) * k, y - 0.6], [q + (u + 2.5) * k, y - 0.6]]), 0.55, dm); } } } };
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[q - 8.6, -2.8], [q - 6.7, -11.4], [q + 6.7, -11.4], [q + 8.6, -2.8], ...arc(q, -2.8, 8.6, 1.3, 0, 180, 12)]), m, { n: 'sphere', sph: [H.X(q - 1), H.y - 6, 11, 14], cx: 0.95 }); br(-9, 9, -11, -1.9, id, 0.022);
    cv.part({ ol: 'line' }); const c = cv.cur; cv.poly(at(H, [[q - 7.7, -10.8], [q - 7.7, -12.8], ...arc(q, -12.8, 7.7, 1.2, 180, 360, 12), [q + 7.7, -10.8], ...arc(q, -10.8, 7.7, 1.2, 0, 180, 12)]), m, { n: 'sphere', bias: 0.08 }); br(-8, 8, -13, -10.6, c, 0);
    cv.part({ ol: 'soft', cast: false }); cv.ell(H.X(q), H.y + V(-12.9), 5.6, 0.85, sm); for (const u of side ? [-3.6, 3.6] : [-4.4, 0, 4.4]) { cv.part({ ol: 'line' }); cv.stroke(at(H, [[q + u, -12.7 + (u ? 0 : 0.4)], [q + u, -15.2]]), 0.36, ir, { lw: 0.8 }); }
    cv.part({ ol: 'line' }); const k = cv.cur; cv.poly(at(H, [[q - 6.8, -14.6], [q, -17.4], [q + 6.8, -14.6], ...arc(q, -14.6, 6.8, 0.9, 0, 180, 10)]), ir, { n: 'bevel', bw: 0.5 }); cv.crease(at(H, [[q, -17.2], [q + 1.6, -13.8]]), 0.2, -0.4, { parts: [k] }); cv.crease(at(H, [[q - 0.6, -17.0], [q - 4.4, -14.4]]), 0.2, 0.5, { parts: [k] });
  },
  // 名もない大地（第150回）: 卵の からの ぼうし（ぎざぎざの ふち・まだら）
  eggshell(cv, H, view, C) {
    const S = C.S, side = view === 'side', m = C.em || (C.em = silk6(S.a)), s = C.es || (C.es = silk6(S.b)); cv.part({ ol: 'line' }); const id = cv.cur, z = [-0.6, -3.4, -0.9, -3.6, -1.0, -3.5, -0.8, -3.6, -0.6], w = 9.0;
    cv.poly(at(H, [...arc(side ? -0.6 : 0, -2.4, w, 11.0, 180, 360, 20), ...z.map((v, i) => [(side ? -0.6 : 0) + w - (i + 0.5) * (w * 2 / z.length), v])]), m, { n: 'sphere', sph: [H.X(side ? 0.2 : -1.6), H.y - 5.0, 10, 11.4], cx: 0.95 });
    for (const [u, v, r] of [[-4.6, -8.4, 1.5], [2.0, -10.6, 1.2], [5.6, -6.6, 1.4], [-0.8, -6.0, 1.0], [-6.6, -4.6, 0.9]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(H.X(u), H.y + v, r, r * 0.9, s, { bulge: 0.3 }); }
    cv.crease(at(H, [[3.6, -3.4], [2.6, -5.4], [4.0, -7.0]]), 0.2, -0.5, { parts: [id] }); shineAt(cv, H, id, side ? 1.6 : -4.2, -10.2, 1.7, 1.1, 0.8);
  },
  // ちび竜の ずきん（大きな 目・ギザギザの 歯・小さな 角・せなかの とげ・耳あて）
  dinohood(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', m = C.dm || (C.dm = silk6(S.a)), o = C.dsp || (C.dsp = silk6(S.b)), w = white6(), tri = (p, k) => { cv.part({ ol: 'line' }); cv.poly(at(H, p), k, { n: 'bevel', bw: 0.5, bs: 0.8 }); };
    if (side) for (const p of [[[-7.4, -8.0], [-11.6, -8.6], [-8.6, -4.8]], [[-8.8, -3.4], [-12.4, -3.0], [-9.2, 0.2]], [[-3.0, -10.4], [-4.6, -13.4], [-0.2, -11.0]]]) tri(p, o); else tri([[-1.5, -9.6], [0, -13.2], [1.5, -9.6]], o);
    for (const s of side ? [0] : [-1, 1]) tri(side ? [[1.0, -9.4], [3.4, -12.8], [4.0, -8.8]] : [[s * 4.2, -8.8], [s * 7.8, -12.4], [s * 7.6, -6.6]], w);
    cv.part({ ol: 'line' }); const f = cv.cur; if (side) cv.poly(at(H, [[-1.6, -3.4], [-9.0, -3.0], [-9.2, 3.6], [-6.4, 7.0], [-2.8, 5.8], [-2.0, 1.0]]), m, { cx: 0.8, cy: 0.5 }); else if (back) cv.poly(at(H, [[-8.8, -3.0], [-9.0, 4.6], [-6.0, 7.6], [6.0, 7.6], [9.0, 4.6], [8.8, -3.0]]), m, { cx: 0.85, cy: 0.5 }); else { for (const s of [-1, 1]) { if (s > 0) cv.part({ ol: 'line' }); cv.poly(at(H, [[s * 6.9, -3.0], [s * 9.2, -2.4], [s * 9.4, 4.4], [s * 8.0, 7.4], [s * 6.2, 5.6], [s * 6.8, 1.0]]), m, { cx: 0.7, cy: 0.5 }); } } void f;
    const id = dome(cv, H, view, m, { r: 8.8, h: 9.4, v0: -2.4 }); shineAt(cv, H, id, side ? -1.0 : -4.6, -9.0, 1.6, 0.8, 0.5);
    if (back) { tri([[-1.6, -6.4], [0, -3.4], [1.6, -6.4]], o); tri([[-1.6, 0.6], [0, 3.6], [1.6, 0.6]], o); return; }
    for (const u of side ? [3.8] : [-3.9, 3.9]) { cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y - 7.0, side ? 1.8 : 2.3, 2.5, w, { bulge: 0.7 }); cv.part({ ol: 'none', cast: false }); cv.ell(H.X(u + (side ? 0.5 : 0)), H.y - 6.8, side ? 1.0 : 1.35, 1.6, C.dpu || (C.dpu = silk6('#241c30')), { n: [0, 0] }); cv.glaze(H.X(u - 0.5), H.y - 7.6, 0.5, 0.5, '#ffffff', 0.95); }
    for (const u of side ? [6.0, 3.4, 0.8] : [-6.6, -4.0, -1.3, 1.3, 4.0, 6.6]) { cv.part({ ol: 'soft' }); cv.poly(at(H, [[u - 1.2, -3.3 + Math.abs(side ? 0 : u) * 0.06], [u, -0.9], [u + 1.2, -3.3 + Math.abs(side ? 0 : u) * 0.06]]), w, { n: 'bevel', bw: 0.3, bs: 0.5 }); }
  },
  // ヒトデの 髪飾り（頭の 横）
  starfish(cv, H, view, C) {
    const S = C.S, side = view === 'side', back = view === 'back', m = C.sf || (C.sf = silk6(S.a)), d = C.sd || (C.sd = silk6(S.b)), u = side ? -1.0 : back ? -5.4 : 5.4, v = -7.8, z = side ? 0.86 : 1; cv.part({ ol: 'line' });
    const pts = star(u, v, 4.7 * z, 2.2 * z, 5, -78); cv.poly(at(H, pts), m, { n: 'bevel', bw: 1.2, bs: 0.7, cx: 0.85 });
    for (let i = 0; i < 5; i++) { const a = (-78 + i * 72) * DEG; for (const r of [1.5, 2.9]) { cv.part({ ol: 'none', cast: false }); cv.ell(H.X(u + Math.cos(a) * r * z), H.y + v + Math.sin(a) * r * z, 0.42, 0.42, d, { bulge: 0.6 }); } } cv.part({ ol: 'none', cast: false }); cv.ell(H.X(u), H.y + v, 0.6, 0.6, d, { bulge: 0.6 });
  },
  // 金魚ばち（第146回。丸い ガラス・水・赤い 金魚と 水草）
  kinbachi(cv, H, view, C) {
    const x = H.X(0), y = H.y, g = C.gl || (C.gl = silk6('#d4f0fa')), w = C.wa || (C.wa = silk6(C.S.a)), r = C.fi || (C.fi = silk6('#f0502c')), side = view === 'side';
    cv.part({ ol: 'line' }); const id = cv.cur; cv.ell(x, y - 6.6, 9.0, 5.7, g, { bulge: 0.9 }); cv.part({ ol: 'none', clip: id, cast: false }); cv.poly(at(H, [...arc(0, -7.0, 8.5, 1.2, 180, 360, 14), ...arc(0, -6.8, 8.5, 5.4, 0, 180, 18)]), w, { n: 'sphere' });
    for (const [u, h] of [[-5.4, 4.6], [-4.0, 3.2]]) { cv.part({ ol: 'none', clip: null, cast: false }); cv.stroke(at(H, bez([u, -1.8], [u - 1.2, -3.6], [u + 0.4, -1.8 - h], 6)), 0.5, silk6('#3c9c4c')); }
    const fish = (u, v, s, k) => { cv.part({ ol: 'soft', clip: null, cast: false }); cv.poly(at(H, [[u - s * 1.8 * k, v], [u - s * 4.0 * k, v - 1.5 * k], [u - s * 3.4 * k, v], [u - s * 4.0 * k, v + 1.5 * k]]), r, { n: 'bevel', bw: 0.4 }); cv.part({ ol: 'soft', clip: null, cast: false }); cv.ell(H.X(u), H.y + v, 2.3 * k, 1.5 * k, r, { bulge: 0.8 }); if (view !== 'back') { cv.part({ ol: 'none', clip: null, cast: false }); cv.ell(H.X(u + s * 1.3 * k), H.y + v - 0.3, 0.4, 0.4, silk6('#1c1420')); } };
    fish(1.6, -4.6, 1, 1); if (!side) fish(-2.6, -6.3, -1, 0.7);
    cv.part({ ol: 'line' }); cv.ell(x, y - 11.4, 6.0, 1.2, w, { bulge: 0.3 }); cv.part({ ol: 'soft' }); cv.stroke(at(H, arc(0, -11.4, 6.0, 1.2, 0, 360, 24)), 0.62, C.trim, { lw: 0.8 });
    cv.glaze(H.X(-5.0), H.y - 8.4, 1.2, 2.1, '#ffffff', 0.7, { parts: [id] });
  },
  // 湯おけの かぶと（第156回。さかさに かぶった 木の おけ。金の たが 2本）
  okehat(cv, H, view, C) {
    const side = view === 'side', q = side ? -0.6 : 0, m = C.em || (C.em = fab(C.S.a)), dkm = C.es || (C.es = fab(dk(C.S.a, 0.3))), g = C.eg || (C.eg = metalOf(C.S.b)); cv.part({ ol: 'line' }); const id = cv.cur;
    cv.poly(at(H, [[q - 9.4, -2.6], [q - 7.6, -11.6], ...arc(q, -11.6, 7.6, 1.5, 180, 360, 14), [q + 9.4, -2.6], ...arc(q, -2.6, 9.4, 1.6, 0, 180, 14)]), m, { n: 'sphere', sph: [H.X(q - 1), H.y - 6, 11, 12], cx: 0.95 });
    for (let i = -2; i <= 2; i++) cv.crease(at(H, [[q + i * 3.0, -11.6], [q + i * 3.7, -1.6]]), 0.2, -0.4, { parts: [id] });
    for (const [v, r] of [[-9.0, 8.2], [-3.4, 9.35]]) { cv.part({ ol: 'soft' }); cv.stroke(at(H, arc(q, v, r, 1.5, 180, 0, 16)), 0.62, g, { lw: 0.8 }); }
    cv.part({ ol: 'line' }); cv.ell(H.X(q), H.y - 11.7, 7.6, 1.5, dkm, { bulge: 0.3 }); shineAt(cv, H, id, side ? 2.2 : -4.0, -7.4, 1.2, 1.4, 0.4);
  },
  // ユキノコの ぼうし（第157回。雪を かぶった きのこの かさ）
  kinokohat(cv, H, view, C) {
    const side = view === 'side', q = side ? -0.6 : 0, m = C.em || (C.em = fab(C.S.a)), w = C.es || (C.es = white6()); cv.part({ ol: 'line' }); const id = cv.cur;
    cv.poly(at(H, [[q - 11.6, -3.4], [q - 10.4, -8.4], [q - 6.0, -12.0], [q, -13.2], [q + 6.0, -12.0], [q + 10.4, -8.4], [q + 11.6, -3.4], ...arc(q, -3.4, 11.6, 1.7, 0, 180, 14)]), m, { n: 'sphere', sph: [H.X(q - 1), H.y - 7, 13, 11], cx: 0.95 });
    for (const [u, v, r] of [[-8.6, -5.2, 0.95], [-3.4, -4.2, 1.1], [2.6, -4.4, 1.0], [8.2, -5.4, 0.95]]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.ell(H.X(q + u), H.y + v, r, r * 0.85, silk6(C.S.b)); }
    if (C.S.lit) { for (const [u, v, r] of [[-5.2, -9.2, 1.7], [1.2, -11.0, 1.5], [6.0, -8.4, 1.8]]) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.ell(H.X(q + u), H.y + v, r, r * 0.85, silk6(C.S.b)); } return; } // 光る きのこ（第158回）
    cv.part({ ol: 'line' }); cv.poly(at(H, [[q - 9.2, -7.4], [q - 7.4, -12.4], [q - 2.8, -15.4], [q + 2.8, -15.4], [q + 7.4, -12.4], [q + 9.2, -7.4], [q + 6.0, -6.6], [q + 3.4, -8.4], [q, -6.4], [q - 3.6, -8.2], [q - 6.4, -6.4]]), w, { n: 'sphere' });
  },
  // 湯上がり手ぬぐい（たたんで 頭に ちょこん。青い すじ）
  tenugui(cv, H, view, C) {
    const side = view === 'side', q = side ? -0.4 : 0, m = C.em || (C.em = white6()), b = C.es || (C.es = silk6(C.S.b)), w = side ? 4.6 : 5.8; cv.part({ ol: 'line' }); cv.poly(at(H, [[q - w, -8.4], [q - w - 0.6, -5.8], [q, -6.8], [q + w + 0.6, -5.8], [q + w, -8.4]]), m, { n: 'sphere' });
    cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[q - w - 0.2, -8.2], [q - w + 0.4, -11.6], [q, -12.4], [q + w - 0.4, -11.6], [q + w + 0.2, -8.2], [q, -9.0]]), m, { n: 'sphere' });
    for (const v of [-10.6, -9.6]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(at(H, [[q - w, v + 0.4], [q, v - 0.4], [q + w, v + 0.4]]), 0.3, b); }
    if (view !== 'back') { cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, [[q - w - 0.2, -6.7], [q, -7.6], [q + w + 0.2, -6.7]]), 0.3, b); }
  },
  halo(cv, H, view, C) { cv.part({ ol: 'line', cast: false }); cv.stroke(at(H, arc(view === 'side' ? -0.6 : 0, -12.6, 5.4, 1.5, 0, 360, 26)), 0.62, C.hm || (C.hm = metalOf('gold')), { lw: 0.8 }); },
  ribbon(cv, H, view, C) { const side = view === 'side', u = side ? -2.4 : view === 'back' ? -4.6 : 4.6, v = -7.6; for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const id = cv.cur; cv.poly(at(H, [[u, v], [u + s * 2.6, v - 2.6], [u + s * 4.4, v - 1.8], [u + s * 4.4, v + 1.6], [u + s * 2.6, v + 2.0]]), C.m, { n: 'sphere', cx: 0.8, cy: 0.8 }); cv.crease(at(H, [[u + s * 0.8, v], [u + s * 3.4, v - 0.5]]), 0.2, -0.46, { parts: [id] }); } cv.part({ ol: 'line' }); cv.ell(H.X(u), H.y + v, 1.15, 1.25, C.m, { bulge: 0.9 }); },
  pin(cv, H, view, C) { const S = C.S, side = view === 'side', back = view === 'back', b = S.big ? 1.25 : 1, u = side ? -0.4 : back ? -5.0 : 5.0, v = -6.6; const g = C.gm || (C.gm = silk6(S.leaf)); if (S.bud) { cv.part({ ol: 'line' }); cv.stroke(at(H, bez([0, -8.6], [0.4, -10.4], [0, -12], 4)), 0.42, g, { lw: 0.8 }); for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(at(H, [[0, -9.4], [s * 1.6, -11.0], [s * 3.4, -10.4], [s * 1.8, -9.2]]), g, { cx: 0.7 }); } cv.part({ ol: 'line' }); cv.poly(at(H, [[-1.4, -11.8], [-1.3, -13.8], [0, -15.6], [1.3, -13.8], [1.4, -11.8], [0, -11.0]]), C.b, { n: 'sphere', cx: 0.9, cy: 0.8 }); return; } for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly(at(H, [[u, v + 0.6], [u + s * 2.6 * b, v + 1.0], [u + s * 4.2 * b, v + 3.0], [u + s * 1.6 * b, v + 2.8]]), g, { cx: 0.7, cy: 0.6 }); } flower5(cv, H, u, v, 2.6 * b, C.m, gem6(S.b)); },
  plume(cv, H, view, C) { const side = view === 'side', back = view === 'back', sg = back ? -1 : 1, A = C.fA || (C.fA = fur6(C.S.a)), B = C.fB || (C.fB = fur6(C.S.b)); for (const [b, c, m, w] of side ? [[[-4.0, -9.0], [-11.0, -7.6], B, 1.2], [[-3.0, -12.0], [-10.4, -13.0], A, 1.5], [[-0.6, -12.6], [-5.6, -16.0], B, 1.3]] : [[[10.6 * sg, -5.6], [12.0 * sg, -9.4], B, 1.2], [[8.4 * sg, -10.6], [8.6 * sg, -16.0], A, 1.5], [[6.0 * sg, -10.0], [4.6 * sg, -14.2], B, 1.2]]) plume(cv, H, side ? [0.8, -4.0] : [6.2 * sg, -4.0], b, c, w, m, side ? -1 : sg); band(cv, H, view, C.trim, -4.4, -3.1, 8.35); if (!back || C.lv > 2) jewel(cv, H.X(side ? 1.0 : 6.0 * sg), H.y - 4.2, 1.1, 1.2, C.gem, null, C.trim); },
  bunny(cv, H, view, C) { const side = view === 'side', back = view === 'back'; for (const s of side ? [0, 1] : [-1, 1]) { const u0 = side ? -1.4 + s * 1.6 : s * 3.4, u1 = side ? -4.0 + s * 1.8 : s * 5.2; cv.part({ ol: 'line' }); const p = at(H, bez([u0, -8.0], [u0 * 0.9, -13.0], [u1, -17.4], 7)); cv.stroke(p, [1.0, 1.5, 1.8, 1.9, 1.8, 1.6, 1.2, 0.5], C.fm || (C.fm = fur6(C.S.a)), { lw: 0.9 }); if (!back) { const id = cv.cur; cv.part({ ol: 'soft', clip: id, cast: false }); cv.stroke(p.slice(1, 7), [0.4, 0.8, 0.95, 0.9, 0.7, 0.3], C.b, { lw: 0.6 }); } } cv.part({ ol: 'line' }); cv.stroke(at(H, side ? [[-0.6, -9.2], [-0.4, -2.0]] : arc(0, -1.4, 8.0, 8.0, 200, 340, 14)), 0.62, C.fm, { lw: 0.8 }); },
  leafone(cv, H, view, C) { const side = view === 'side', p = side ? [[4.4, -7.6], [0, -12.4], [-7.4, -11.0]] : [[-3.4, -7.6], [0.4, -12.6], [6.0, -11.6]], q = at(H, bez(...p, 8)); cv.part({ ol: 'line' }); const id = cv.cur; cv.stroke(q, [0.4, 1.3, 2.0, 2.4, 2.5, 2.2, 1.6, 0.9, 0.2], C.m, { lw: 0.8 }); cv.crease(q, 0.16, -0.5, { parts: [id] }); for (let i = 2; i < 7; i++) for (const s of [-1, 1]) cv.crease([q[i], [q[i][0] + 0.7 * (side ? -H.facing : 1), q[i][1] + s * 1.5 - 0.3]], 0.12, -0.34, { parts: [id] }); },
};

const STRAW = (k) => { const a = Math.max(2, Math.round(k * 0.5)); return (ix, iy) => (((Math.floor(ix / a) + Math.floor(iy / a)) & 1) ? -0.16 : 0.12) + (iy % (a * 2) === 0 ? -0.2 : 0); };
const KNIT = (k) => { const a = Math.max(3, Math.round(k * 0.8)); return (ix, iy) => { const u = ix % a, v = (iy + (u < a / 2 ? u : a - u)) % a; return u === 0 ? -0.44 : v === 0 ? -0.34 : 0.06; }; };
function sparkle(cv, H, u, v) { const x = cv.X(H.X(u)), y = cv.Y(H.y + v); cv.part({ ol: 'none', cast: false }); cv.px(x, y, '#ffffff'); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cv.px(x + a, y + b, '#ffe9a0'); }
function flower5(cv, H, u, v, r, m, g) { for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * DEG; cv.part({ ol: 'line' }); cv.ell(H.X(u + Math.cos(a) * r * 0.62), H.y + v + Math.sin(a) * r * 0.62, r * 0.5, r * 0.5, m, { bulge: 0.9 }); } jewel(cv, H.X(u), H.y + v, r * 0.34, r * 0.36, g); }
// めがね: まるい レンズ（目は すけて 見える）
function lens(cv, H, view, C, { m, g, dark, wide }) {
  if (view === 'back') return; const side = view === 'side';
  const L = side ? [[H.rx - 2.4, wide ? 2.2 : 1.6]] : [[-2.95, wide ? 2.5 : 1.95], [2.95, wide ? 2.5 : 1.95]], v = 1.4;
  for (const [u, r] of L) { if (dark) { cv.part({ ol: 'none', cast: false }); const id = cv.cur; cv.ell(H.X(u), H.y + v, r, 1.55, satin6('#1e1c2a'), { bulge: 0.5 }); cv.glaze(H.X(u - 0.5), H.y + v - 0.6, 0.7, 0.3, '#ffffff', 0.7, { parts: [id], rot: -0.4 }); } else { cv.glaze(H.X(u), H.y + v, r, 1.85, g, wide ? 0.5 : 0.26); cv.glaze(H.X(u - r * 0.4), H.y + v - 0.9, 0.55, 0.26, '#ffffff', 0.85); } cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, arc(u, v, r, wide || dark ? 1.6 : 1.9, 0, 360, 18)), 0.24, m, { lw: 0.6 }); }
  cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, side ? [[H.rx - 4.0, v - 0.2], [-1.0, v - 0.4]] : [[-1.0, v - 0.2], [0, v - 0.6], [1.0, v - 0.2]]), 0.22, m, { lw: 0.6 });
}
function eyeMask(cv, H, view, m) { const side = view === 'side', L = side ? [[H.rx - 2.4, 1.7]] : [[-2.95, 2.1], [2.95, 2.1]]; for (const [u, r] of L) { cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, arc(u, 1.3, r, 1.9, 0, 360, 18)), 0.62, m, { lw: 0.6 }); } if (!side) { cv.part({ ol: 'none', cast: false }); cv.stroke(at(H, [[-1.2, 0.8], [1.2, 0.8]]), 0.6, m, { lw: 0.6 }); } }

// ───────────── くみたて ─────────────
const memo = new Map();
export function buildHat(id, it, clothC) {
  const row = HEAD.get(id) || guess(it), key = `${id}|${row.includes('a=cloth') ? clothC : ''}`;
  let C = memo.get(key); if (C) return C;
  const S = readLook(row), lv = levelOf(it, gearStarsOf(it)), a = S.a === 'cloth' ? clothC : S.a || '#6c5ca8', b = S.b || dk(a, 0.4);
  C = { S, lv, tier: lv, fem: false };
  C.trim = metalOf(S.t || 'gold'); C.gem = gem6(S.g || '#ffd84a'); C.gem2 = gem6(S.g2 || S.g || '#ffd84a');
  if (S.type === 'helm') { C.plate = metalOf(S.k); C.p2 = metalOf(S.p2 || S.k); C.crestM = S.c ? (typeof S.c === 'string' ? (['blade', 'spines', 'spikes', 'gear', 'tower', 'shell', 'ice', 'crowntop'].includes(S.top) ? metalOf(S.c) : silk6(S.c)) : C.p2) : C.p2; C.crest2 = S.c2 ? silk6(S.c2) : null; C.horn = fur6(S.horn || '#e4dcc4'); C.wing = S.big || lv > 2 ? fur6('#ffffff') : C.trim; C.visor = S.visor ? satin6(S.visor) : null; C.surf = surfOf(S, null); } else {
    C.m = silk6(a); C.b = silk6(b); C.bm = silk6(b); C.dark = silk6(dk(a, 0.52)); C.light = silk6(lt(a, 0.34)); C.sat = satin6(a); C.shell = metalOf(a);
    if (S.type === 'straw') { C.m = cloth6(a); C.light = cloth6(lt(a, 0.36)); C.dark = cloth6(dk(a, 0.5)); }
  }
  if (S.fur) C.fur = fur6(S.fur);
  // hero-fine-regal-head.js の 部品へ わたす 形
  const RK = { wizard: 'wizard', crown: 'crown', tiara: 'diadem', cowl: 'cowl', bandana: 'bandana', band: 'bandana', plateband: 'bandana', captain: 'captain' }[S.type];
  if (RK) {
    C.R = { tier: Math.max(1, lv), trim: C.trim, gem: C.gem, gem2: C.gem2, p2: C.trim, plate: C.trim, horn: fur6('#e8dcc0'), emb: S.e || 'star',
      head: { kind: RK, m: S.type === 'tiara' ? null : C.m, in: C.dark || silk6(dk(b, 0.3)), band: S.type === 'band' ? C.m : S.b ? silk6(b) : S.b === 0 ? silk6(dk(a, 0.16)) : null, plume: S.plume ? fur6(S.plume) : null, pm: S.pm ? metalOf(S.pm) : null, tm: null, side: S.side || 'none', front: S.front, peak: S.peak, h: +S.h || [2.8, 3.0, 3.6, 4.4, 5.4][lv], headband: S.type === 'band' || S.type === 'plateband', plain: lv < 3, small: lv < 3, jewel: lv > 1 && S.type === 'bandana' } };
    if (S.type === 'wizard' && !S.e) C.R.emb = lv > 1 ? 'star' : 'spark';
  }
  memo.set(key, C); return C;
}
// 表に ない 品（これから ふえる 品）
function guess(it) {
  const n = it.name || '', c = [[/竜|葉|森/, '#3c8c54 #1f4c30'], [/炎|火/, '#c8482c #5c1c14'], [/氷|雪/, '#d8e8f8 #6c94c4'], [/海|水|波|潮/, '#2c84b4 #14425c'], [/月|夜|星/, '#34468c #c8b46c'], [/金|光|王/, '#e0b450 #8c5c20'], [/黒|闇|影/, '#3c3450 #1c1628']].find(([re]) => re.test(n))?.[1] || '#6c5ca8 #e0c070', [a, b] = c.split(' ');
  if (/かぶと|ヘルム|兜|メット/.test(n) || it.helm) return ['helm', `k=${a}`, `p2=${b}`, 't=gold', 'g=#ffd84a', 'e=star', 'top=crest', 'side=none', `c=${b}`];
  if (/かんむり|王冠/.test(n)) return ['crown', 't=gold', `g=${a}`, 'peak=spire', 'e=star'];
  if (/ティアラ|サークレット/.test(n)) return ['tiara', 't=gold', `g=${a}`, 'side=leaf'];
  if (/フード|ずきん/.test(n)) return ['cowl', `a=${a}`, `b=${b}`, 't=gold'];
  if (/バンダナ/.test(n)) return ['bandana', `a=${a}`, `b=${b}`, 't=bronze'];
  if (/はちまき|ハチマキ/.test(n)) return ['band', `a=${a}`, `b=${b}`, 't=bronze', 'e=0'];
  if (/メガネ|めがね|サングラス/.test(n)) return ['glasses', `a=${b}`, 'g=#e8f4ff'];
  if (/ターバン/.test(n)) return ['turban', `a=${lt(a, 0.5)}`, `b=${b}`, 't=gold', `g=${a}`];
  if (/リボン/.test(n)) return ['ribbon', `a=${a}`];
  if (/羽/.test(n)) return ['hat', `a=${a}`, `b=${b}`, 't=gold', 'g=#8ae0ff', 'd=0', 'feather=#ffffff', 'soft=1'];
  return ['hat', `a=${a}`, `b=${b}`, 't=gold', 'g=#ffd84a', 'd=star', 'soft=1'];
}
const NARROW = { straw: 0.83, kasa: 0.82, cowboy: 0.86, leaf: 0.88 };
const SKIP = new Set(['spy_glasses', 'kappa_sara']); // 職業の 顔・頭の 一部として かいて ある 品（hero-gear.js の FACE_HEADS）
const itemOf = (a) => { const b = baseItem(a.eq?.head); return b && b.it.type === 'head' && !SKIP.has(b.id) ? b : null; };
// かぶって いる 品の 形と、髪の かくれ方（hero-fine-acc.js の めがね・かんざしの 置き場）
export const hatLook = (head) => { const b = itemOf({ eq: { head } }); if (!b) return null; const { S } = buildHat(b.id, b.it, '#3f7fd0'); return { type: S.type, hides: BAND.has(S.type) && !S.cap ? 'band' : 'top' }; };
export function hatHides(a) {
  const b = itemOf(a); if (!b) return;
  const S = buildHat(b.id, b.it, a.O.clothC).S;
  a.hairO = { ...a.hairO, hat: BAND.has(S.type) && !S.cap ? 'band' : 'top' };
}
export function gearHat(cv, a, K) {
  const b = itemOf(a); if (!b) return;
  const C = buildHat(b.id, b.it, a.O.clothC), draw = HATS[C.S.type];
  const nar = cv.mg.l ? 1 : NARROW[C.S.type] || 1; // よはくの ない 絵（メニュー）では、広い つばを すこし せまく
  K.hat = (H, view) => { const X = H.X; draw(cv, nar < 1 ? { ...H, nar, X: (u) => X(u * nar) } : H, view, C); };
  K.gearHat = true;
  K.softHat = SOFT.has(C.S.type);
}
export const HAT_TYPES = Object.keys(HATS);
