// 空の 乗り物の こまかい 絵: 風の大鳥フウラ・星の竜アステル（星の羽を えた すがたも）
//   ざひょうは 今の 絵（sky-art.js の 44×42・dragon-art.js の 62×52）を 2ばい した マス。seat … 人の わくの 左上
import {
  VX, VY, cloth6, fineMat, tone, gem6, shape, at, curve, lock, eye, ink, tufted, fur, scales, wing, batWing, starPts, wave, mix, TAU,
} from './vehicle-fine-kit.js';
import { kit } from './paint-kit.js';
import { flySide, flyFront, flyBack } from './fuura-art.js';
import { bushy } from './vehicle-fine-beast.js';
import { dragonSide, dragonFront } from './vehicle-fine-dragon.js';

const gold = tone('gold');

// ───────────── 風の大鳥フウラ ─────────────（体の 部品は fuura-art.js。地上の すがたと おなじ 鳥）
const FS = 0.86; // sky.js の big 1.15 と あわせて、地上の 人・フウラと おなじ 大きさに なる
const fuura = {
  ms: 160, dim: [136 + VX * 2, 104 + VY + 8], size: [136, 104], crop: 28, seat: (v) => (v === 'side' ? [44, 23] : [52, 23]), still: true,
  paint(cv, v, layer, S) {
    cv.home(0, 0); const a = S.t * TAU, q = { k: -Math.cos(a) * 0.96, w: a, shut: S.shut ? 1 : 0, L: 72 };
    if (v === 'side') flySide(kit(cv, at(64, 92, 0, FS)), q, layer); else (v === 'back' ? flyBack : flyFront)(kit(cv, at(68, 96, 0, FS)), q, layer);
  },
  fx(g, v, S, l) {
    if (l !== 'over') return;
    // 風の すじ
    for (let i = 0; i < 5; i++) { const p = (S.t + i * 0.27) % 1, a = 0.6 * Math.sin(p * Math.PI); if (v === 'side') { const y = [86, 94, 36, 78, 100][i], x = [30, 58, 88, 84, 16][i] + p * 18; g.line([[x, y], [x + 11, y - 0.8], [x + 20, y - 0.2]], '#d8f4fc', a, 1); } else { const x = [12, 122, 30, 104, 68][i], y = [78, 74, 84, 82, 86][i] - p * 9 * (v === 'back' ? -1 : 1); g.line([[x, y], [x + 0.4, y + 8]], '#d8f4fc', a, 1); } }
  },
};

// ───────────── 星の竜アステル ─────────────
function asterArt(o = {}) {
  const m = fineMat({ r: ['#080a2a', '#101846', '#1b286c', '#2a3e96', '#4a68cc', '#9cc0ff'], th: [-0.42, -0.06, 0.34, 0.76, 0.95], ln: '#0a0c30' }), far = cloth6('#141c52');
  const bel = fineMat({ r: ['#6a74b0', '#9aa8dc', '#c8d4f6', '#e8effe', '#ffffff', '#ffffff'], ln: '#3c4484' }), web = fineMat({ r: ['#0e1244', '#182266', '#24348c', '#3850b8', '#6a88e8', '#c4dcff'], th: [-0.3, 0.1, 0.48, 0.8, 0.95], ln: '#10144a' }), webFar = cloth6('#1a2466');
  const cry = fineMat({ r: ['#2a6aa0', '#5aa8d4', '#94dcf4', '#ccf6ff', '#ffffff', '#ffffff'], ln: '#1c4a80' }), mane = cloth6('#e8cf8c'), mane2 = cloth6('#fff0c0');
  const star = (cv, x, y, r) => { cv.part({ ol: 'none', cast: false }); if (!cv.partAt(cv.X(x), cv.Y(y))) return; cv.poly(starPts(x, y, r, 0.36), fineMat('#fff6c8')); };
  const spark = (cv, list, S) => list.forEach(([x, y], i) => { cv.part({ ol: 'none', cast: false }); const X = cv.X(x), Y = cv.Y(y); if (!cv.partAt(X, Y)) return; const on = (i + S.f) % 3; cv.px(X, Y, '#ffffff'); if (on) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) cv.px(X + a, Y + b, '#bcd8ff'); });
  const maneL = (cv, S, list) => list.forEach(([a, b, c, r = 1.9], i) => { const w = wave(S.t, -i * 0.12) * 1; lock(cv, a, [b[0], b[1] + w * 0.4], [c[0] + w * 0.3, c[1] + w], r, i % 2 ? mane2 : mane, { tip: 0.15, ol: 'line', cast: i % 2 === 0, ease: 1.6 }); });
  const h = {
    m, bel, horn: cry, hornL: 9.6, web: null, iris: ['#9a5a0c', '#ffc02c', '#fff8b0'], lid: 0.2, tilt: 0.2, pr: 0.46, ir: 0.86, fang: false, brow: m, bold: true,
    extraS(cv, T, S) { maneL(cv, S, [[T([9, 5]), T([13, 8]), T([17.6, 11]), 1.8], [T([9.6, 2]), T([15, 3]), T([20.4, 5.4]), 1.9], [T([9, -1.6]), T([14.6, -2.6]), T([20, -1.6]), 1.9], [T([6.6, -4.4]), T([12, -7]), T([17.4, -7]), 1.8]]); cv.part({ ol: 'line' }); const p = T([-1.6, -5.4]); cv.poly(starPts(p[0], p[1], 2), gold, { n: 'bevel', bw: 0.7 }); const w = wave(S.t, 0.1); cv.part({ ol: 'line' }); const P = curve([T([-10, 5.4]), T([-11.4, 9 + w * 0.4]), T([-7, 12 + w])], 5); cv.stroke(P, P.map((_, i) => 0.66 - i * 0.04), mane2); },
    extraF(cv, T, S) { cv.part({ ol: 'line' }); const p = T([0, -4.8]); cv.poly(starPts(p[0], p[1], 2.7), gold, { n: 'bevel', bw: 0.8 }); const w = wave(S.t, 0.1); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); const P = curve([T([d * 5, 9.4]), T([d * 9, 11.4 + w * 0.4]), T([d * 12, 9.4 + w])], 5); cv.stroke(P, P.map((_, i) => 0.7 - i * 0.045), mane2); } },
  };
  const side = dragonSide(h), front = dragonFront(h);
  const crystal = (cv, p, a, s = 1) => { const f = at(p[0], p[1], a, s); cv.part({ ol: 'line' }); cv.poly(f.all([[-1.6, 0], [1.6, -2.6], [7.4, 0], [1.6, 2.6]]), cry, { n: 'bevel', bw: 1.6 }); cv.crease(f.all([[-1, 0], [6.6, 0]]), 0.2, 0.4); };
  // 羽ばたき: 上 → 下
  const wR = (cv, S, x, y, L, isFar) => { const f = wave(S.t, 0), a = -0.55 + f * 0.85, P = (d, q) => [x + Math.cos(a + q) * d, y + Math.sin(a + q) * d]; const id = batWing(cv, [x, y], P(L * 0.42, -0.28), P(L * 0.74, -0.05), [P(L * 1.24, 0.06), P(L * 1.2, 0.42), P(L * 1.04, 0.8), P(L * 0.8, 1.16)], { web: isFar ? webFar : web, bone: isFar ? far : m, bias: isFar ? -0.1 : 0, end: P(L * 0.44, 1.5), claw: cry, cs: 0.4, dip: 0.2 }); if (!isFar) { for (const [d, q, r] of [[0.95, 0.24, 1.7], [0.72, 0.62, 1.2], [1.06, 0.6, 1], [0.6, 1, 1.3]]) star(cv, ...P(L * d, q), r); } void id; };
  const wF = (cv, S, cx, y, L, bk) => { for (const d of [-1, 1]) { const f = wave(S.t, 0), a = -0.32 + f * 0.62, P = (q, k) => [cx + d * (8 + Math.cos(a + k) * q), y + Math.sin(a + k) * q]; batWing(cv, [cx + d * 8, y], P(L * 0.42, -0.28), P(L * 0.74, -0.04), [P(L * 1.24, 0.08), P(L * 1.18, 0.4), P(L * 1.02, 0.76), P(L * 0.76, 1.14)], { web, bone: m, end: P(L * 0.4, 1.5), claw: cry, cs: -d * 0.4, dip: 0.2, bias: bk ? -0.04 : 0 }); for (const [q, k, r] of [[0.95, 0.24, 1.8], [0.7, 0.6, 1.2], [1.05, 0.58, 1.1], [0.52, 0.9, 1.3]]) star(cv, ...P(L * q, k), r); } };
  const claws = (cv, x, y, d, mm) => { cv.part({ ol: 'line' }); cv.stroke([[x, y], [x + 4, y + 3.4], [x + 2, y + 6]], [3.4, 2.2, 1.7], mm); for (const k of [-1, 0.2, 1.3]) { cv.part({ ol: 'line', cast: false }); cv.lock([x + 2 + k, y + 6], [x + 1 + k * 1.2, y + 7.6], [x - 0.4 + k * 1.3, y + 8.6], 0.85, 0.2, cry); } void d; };
  return {
    ms: 150, dim: [124 + VX * 2, 104 + VY + 8], size: [124, 104], crop: 28, seat: (v) => (v === 'side' ? [36, 28] : [46, 30]), still: true,
    paint(cv, v, layer, S) {
      cv.home(0, -wave(S.t, 0.2) * 0.4);
      if (v === 'side') {
        if (layer === 'back') { wR(cv, S, 62, 56, 38, true); return; }
        const w = wave(S.t, -0.3) * 1.6, w2 = wave(S.t, -0.55) * 2.2;
        const q = bushy(cv, [[74, 62], [86, 66 + w * 0.3], [98, 65 + w], [110, 59 + w2]], [8, 5.4, 3.2, 1.3], m); scales(cv, q.id, 76, 58, 96, 68, { d: 0.26, gap: 2, h: 1.5 }); crystal(cv, q.P[q.P.length - 1], -0.42, 1.15); for (const i of [2, 5, 8]) { const p = q.P[i]; crystal(cv, [p[0], p[1] - q.R[i]], -0.95, 0.5); }
        claws(cv, 76, 68, -1, far);
        const id = cv.part({ ol: 'soft', root: false });
        cv.poly(shape([[42, 54], [45, 64], [54, 71], [66, 73], [77, 70], [84, 63], [80, 56], [70, 52.6], [58, 52], [48, 50]], 5), m, { n: 'sphere', sph: [62, 61, 21, 11.6] });
        const b = cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly(shape([[40, 58], [50, 64], [62, 67.4], [74, 66.6], [74, 75], [44, 73]], 4), bel, { n: 'sphere' }); for (let x = 46; x < 74; x += 3.2) cv.crease([[x, 62 + (x - 46) * 0.12], [x + 1, 68], [x + 0.4, 73]], 0.22, -0.45, { parts: [b] });
        scales(cv, id, 46, 54, 80, 62, { d: 0.26, gap: 2, h: 1.5, skip: (x, y) => cv.partAt(cv.X(x), cv.Y(y)) !== id }); spark(cv, [[52, 57], [60, 60], [70, 57.6], [76, 62], [66, 63.6]], S);
        cv.part({ ol: 'soft' }); cv.ell(74, 65, 6.4, 6.6, m); claws(cv, 73, 69, -1, m); claws(cv, 52, 68, -1, m);
        const T = at(18.6, 39.6 + wave(S.t, 0.15) * 0.8, 0.06 + wave(S.t, 0.15) * 0.03, 1.16);
        const N = curve([[55, 60], [44, 58], [33, 51], T([6, 2])], 6), nid = cv.part({ ol: 'soft', root: true }); cv.stroke(N, N.map((_, i) => mix(8.4, 6, i / (N.length - 1))), m);
        const nb = cv.part({ ol: 'soft', clip: nid, cast: false }); cv.stroke(N.map(([x, y], i) => [x - 2.4 - i * 0.05, y + 6]), 4, bel); for (let i = 1; i < N.length - 2; i += 2) cv.crease([[N[i][0] - 5, N[i][1] + 1.6], [N[i][0] - 2.4, N[i][1] + 8]], 0.22, -0.45, { parts: [nb] });
        scales(cv, nid, 28, 42, 52, 58, { d: 0.26, gap: 2, h: 1.5, skip: (x, y) => cv.partAt(cv.X(x), cv.Y(y)) !== nid }); star(cv, 40, 53, 1.5);
        maneL(cv, S, [[[39, 48.4], [43, 48.4], [47.6, 51.6], 1.8], [[35.4, 46], [40, 45.6], [44.4, 48.4], 1.9], [[31.6, 43], [36, 42], [41, 44.4], 1.9]]);
        side(cv, T, { ...S, nod: 0 });
        wR(cv, S, 60, 58, 41, false);
        return;
      }
      const cx = 62, bk = v === 'back';
      if (layer === 'back') {
        if (bk) { const T = at(cx, 36, 0, 1.1); for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.lock(T([d * 4.6, -4]), T([d * 10, -8]), T([d * 13.4, -15]), 2, 0.3, cry); } cv.part({ ol: 'line' }); cv.ell(cx, 37, 10.4, 10, m); } else { const w = wave(S.t, -0.3) * 1.4, q = bushy(cv, [[cx, 48], [cx + 10, 40 + w * 0.3], [cx + 21, 33 + w], [cx + 23 + w, 20]], [7, 5, 3.4, 1.3], far); crystal(cv, q.P[q.P.length - 1], -1.4, 1.05); }
        wF(cv, S, cx, 55, 42, bk);
        cv.part({ ol: 'line' }); cv.poly(shape([[cx - 13.6, 58], [cx - 9.6, 50], [cx, 47], [cx + 9.6, 50], [cx + 13.6, 58], [cx + 10, 71], [cx, 76], [cx - 10, 71]], 4), m, { n: 'sphere' });
        return;
      }
      if (bk) {
        const id = cv.part({ ol: 'soft', root: true }); cv.poly(shape([[cx - 13.4, 57], [cx, 55.4], [cx + 13.4, 57], [cx + 11, 68], [cx + 5, 75], [cx - 5, 75], [cx - 11, 68]], 4), m, { n: 'sphere' }); scales(cv, id, cx - 11, 59, cx + 11, 71, { d: 0.24, gap: 2.2, h: 1.7 }); star(cv, cx + 7, 62, 1.8); star(cv, cx - 7.4, 66, 1.3); star(cv, cx - 3, 60, 1);
        for (const d of [-1, 1]) { cv.part({ ol: 'soft' }); cv.ell(cx + d * 10, 69, 5, 6, m); cv.part({ ol: 'line' }); cv.stroke([[cx + d * 10, 73], [cx + d * 11, 77.6]], [2.6, 1.9], m); for (const k of [-1, 0, 1]) { cv.part({ ol: 'line', cast: false }); cv.lock([cx + d * 11 + k * 1.3, 77.4], [cx + d * 11 + k * 1.8, 79], [cx + d * 11 + k * 1.9, 80.6], 0.85, 0.2, cry); } }
        const w = wave(S.t, -0.2) * 2, q = bushy(cv, [[cx, 66], [cx - 2 + w * 0.3, 76], [cx + 3 + w, 86], [cx + w * 1.4, 95]], [6.6, 5.2, 3.4, 1.3], m); scales(cv, q.id, cx - 5, 68, cx + 6, 86, { d: 0.26, gap: 2, h: 1.6 }); for (const i of [1, 4, 7, 10]) if (q.P[i]) crystal(cv, q.P[i], 1.57, 0.6 - i * 0.02); crystal(cv, q.P[q.P.length - 1], 1.5, 1.1);
        maneL(cv, S, [[[cx - 6, 57], [cx - 7, 60], [cx - 5, 64], 1.7], [[cx + 6, 57], [cx + 7, 60], [cx + 5, 64], 1.7], [[cx, 57], [cx, 61], [cx, 66], 2]]);
        return;
      }
      const id = cv.part({ ol: 'soft', root: true }); cv.poly(shape([[cx - 13.4, 57], [cx, 54.6], [cx + 13.4, 57], [cx + 10.6, 70], [cx, 77], [cx - 10.6, 70]], 4), m, { n: 'sphere' }); scales(cv, id, cx - 11.6, 59, cx + 11.6, 68, { d: 0.24, gap: 2.2, h: 1.7 });
      for (const d of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([[cx + d * 10, 68], [cx + d * 14, 73], [cx + d * 13.4, 77.6]], [3.6, 2.4, 1.9], m); for (const k of [-1.1, 0, 1.1]) { cv.part({ ol: 'line', cast: false }); cv.lock([cx + d * 13.4 + k * 1.2, 77.4], [cx + d * 13.4 + k * 1.7, 79], [cx + d * 13.4 + k * 1.8, 80.8], 0.9, 0.2, cry); } }
      const T = at(cx, 73.6 + wave(S.t, 0.15) * 0.6, 0, 1.22);
      for (const d of [-1, 1]) maneL(cv, S, [[T([d * 5, -4]), T([d * 11, -5.6]), T([d * 15, -9]), 2], [T([d * 6.4, -1]), T([d * 12.6, -0.6]), T([d * 17, -1.6]), 2.1], [T([d * 6.6, 3]), T([d * 12, 5]), T([d * 15.6, 7]), 2], [T([d * 5.6, 6.6]), T([d * 9, 9.6]), T([d * 11.6, 13]), 1.8]]);
      front(cv, T, S);
      spark(cv, [[...T([-3, -6]), 0], [...T([5.4, 4.8]), 0], [...T([-5.8, 5.6]), 0]], S);
    },
    fx(g, v, S, l) {
      const s = v === 'side';
      if (o.wings) {
        // 星の 光の 羽（すきとおった 長い 羽が 5まいずつ）
        if (l === 'under') {
          const fan = (x, y, d, k) => { for (let i = 0; i < 6; i++) { const a = -(0.12 + i * 0.27 + wave(S.t, 0) * -0.14), L = (46 - i * 3.4) * k; const ex = Math.cos(a) * L * d, ey = Math.sin(a) * L; for (let u = 0.12; u <= 1; u += 0.008) { const r = 2.5 * Math.sin(Math.min(1, u * 1.1) * Math.PI * 0.9) + 0.3; const c = u < 0.5 ? '#8ac4ff' : u < 0.8 ? '#c8e8ff' : '#fff4b8'; g.ell(x + ex * u, y + ey * u - Math.sin(u * Math.PI) * 2.4, r * 0.62, r, c, 0.055 + u * 0.05); } g.line([[x + ex * 0.15, y + ey * 0.15 - 1], [x + ex * 0.5, y + ey * 0.5 - 2.4], [x + ex, y + ey]], '#f4fcff', 0.75, 1); g.star(x + ex, y + ey, 2.5 + wave(S.t, i * 0.21) * 0.6, i % 2 ? '#fff0a0' : '#bfe4ff'); } };
          if (s) fan(60, 55, 1, 0.98); else for (const d of [-1, 1]) fan(62 + d * 7, 54, d, 1.06);
        }
      }
      if (l !== 'over') return;
      for (let i = 0; i < 9; i++) { const p = (S.t + i * 0.23) % 1, x = 8 + ((i * 0.618) % 1) * 106 + p * 5, y = 74 + ((i * 7) % 22) + p * 2; g.star(x, y, 1.6 * Math.sin(p * Math.PI) + 0.1, ['#fff2b0', '#bcd8ff', '#ffffff'][i % 3]); }
    },
  };
}
export const SKY = { sky_bird: fuura, sky_dragon: asterArt(), star_dragon: asterArt({ wings: true }) };
void tufted; void ink; void TAU;
