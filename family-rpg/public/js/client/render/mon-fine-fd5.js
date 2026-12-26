// おいかけっこの森 ★5「あらしの森」の 主 2ひき（はじめから こまかい 絵 res 8。ひだりむき）
//   fd_raiga … 雷の「ライガ」: 黒い 体・逆立つ たてがみ・いなずまの 形の 角・体の ひびから もれる 光・長い 牙
//   fd_fuuga … 風の「フウガ」: 灰色の やせた 体・うしろへ なびく 長い 毛・骨の 面・三日月の 尾
//     ~run（走る）・~tired（息を つく）・~dizzy（つかまった）
import { M6, lock, dot, fang, mix, shape, at } from './mon-fine-kit.js';
import { beastHead, stripe } from './mon-fine-rig.js';
import { side, furs, sprinkle } from './mon-fine-d1-kit.js';
import { soft } from './mon-fine-d3.js';

const TAU = Math.PI * 2;
const RA = { m: soft(['#08080f', '#0f0f1c', '#18182b', '#272840', '#42456a', '#8a90c0'], '#040409'), f: soft(['#050509', '#0a0a13', '#11111e', '#1b1b2e', '#30324e', '#5c6088'], '#030306'), l: soft(['#1c1a30', '#2a2844', '#3e3c5e', '#58587e', '#8084ac', '#bcc4e8'], '#0a0a16'),
  g: soft(['#a86a10', '#e09a1c', '#ffc83a', '#ffe478', '#fff8c8', '#ffffff'], '#5a3208'), claw: soft(['#6a5a34', '#a89050', '#dcc684', '#f6eabc', '#ffffff', '#ffffff'], '#2a2010'), iris: ['#ffb020', '#ffe860', '#ffffff'], glow: '#ffd84a' };
const FU = { m: soft(['#262e38', '#3a4650', '#586670', '#7e8c94', '#aebabe', '#eef6f6'], '#12181e'), f: soft(['#1a2028', '#2a333c', '#404c56', '#5c6a74', '#84929a', '#bcc8cc'], '#0d1116'), l: soft(['#4c5a64', '#6c7a82', '#929ea4', '#b8c4c8', '#dce4e6', '#ffffff'], '#1c242a'),
  g: soft(['#0c5a5c', '#14888a', '#30b8b0', '#74e0d0', '#c4fff0', '#ffffff'], '#083436'), claw: soft(['#3c4a54', '#5c6c78', '#8898a2', '#b8c6cc', '#e4eef0', '#ffffff'], '#18222a'), iris: ['#18b8a8', '#90ffe8', '#ffffff'], glow: '#5af0dc' };
const BONE = soft(['#6e665c', '#9c9488', '#cdc6b4', '#ece6d6', '#fcfaf0', '#ffffff'], '#2c2824'), MAW = M6(['#14060c', '#2c0c16', '#541826', '#8a2a38', '#c04a52', '#f08a88'], '#070204');
// いなずまの 形（ぎざぎざ。根もと → 先）
const zig = (cv, F, l, w, m, o = {}) => { const n = l.length - 1, up = [], dn = []; l.forEach(([x, y], i) => { const a = l[Math.max(0, i - 1)], b = l[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, q = w * (1 - i / n) ** 0.8; up.push([x - (b[1] - a[1]) / L * q, y + (b[0] - a[0]) / L * q]); dn.unshift([x + (b[1] - a[1]) / L * q, y - (b[0] - a[0]) / L * q]); }); const id = cv.part({ ol: 'line', cast: false, ...o }); cv.poly([...up, ...dn].map((p) => F(p)), m, { n: 'sphere' }); return id; };

function wolf(P, kind, k) {
  const rai = kind === 'rai';
  return (cv, S0) => {
    const run = k === 'run', diz = k === 'dizzy', tir = k === 'tired', q = (S0.t || 0) * TAU, go = run && S0.idle !== 0;
    const S = diz ? { ...S0, down: Math.max(S0.down || 0, 0.8) } : S0;
    const st = go ? Math.sin(q) : 0, c2 = go ? Math.cos(q) : 0, hop = run ? -5 - Math.abs(c2) * 4 : tir ? 4 : 0, G = { ...cv }; void G;
    const wv = (S.sway || 0) * 2.4 + (run ? st * 1.6 : 0), back = run ? 1 : 0;
    // 走る … 前足と うしろ足を 大きく ひらく → とじる
    const L = (f, F, near) => (run ? f + (F ? -1 : 1) * (6 + st * 13) + (near ? 0 : 3) : f);
    const o = {
      c: [6, -41 - hop * 0], leg: 'paw', m: P.m, far: P.f, claw: P.claw, sink: 17, fwd: 9, amp: (x, y, nx, ny) => (ny > 0.4 ? (rai ? 3 : 3.6) : rai ? 2 : 1), gap: rai ? 4 : 5,
      body: (rai
        ? [[-33, -50], [-32, -35], [-22, -26], [-8, -26], [10, -31], [24, -33], [37, -32], [44, -41], [41, -52], [28, -56], [10, -55], [-6, -57], [-20, -63], [-30, -59]]
        : [[-34, -48], [-32, -36], [-23, -29], [-8, -30], [10, -34], [25, -35], [38, -33], [44, -41], [41, -50], [28, -53], [10, -51.6], [-6, -53], [-20, -58], [-30, -55]]).map(([x, y]) => [x, y + hop]),
      belly: [(rai ? [[-26, -32], [-10, -31], [8, -35], [24, -37], [22, -24], [-24, -20]] : [[-28, -36], [-10, -35], [8, -38], [26, -39], [22, -26], [-24, -24]]).map(([x, y]) => [x, y + hop]), P.l],
      bulge: [[32, -43 + hop, rai ? 12 : 10.4, 13.4, 0.1], [-20, -45 + hop, rai ? 12 : 10, 15, 0.15]],
      legs: [
        { h: [-13, -35 + hop], f: L(-10, true, false), F: true, r: rai ? [8, 5, 4.2] : [6.6, 3.9, 3.2], pw: rai ? 6.4 : 5.2 }, { h: [33, -37 + hop], f: L(38, false, false), r: rai ? [10, 5, 4] : [8.6, 4.1, 3.2], pw: rai ? 6.2 : 5.2 },
        { h: [-22, -35 + hop], f: L(-26, true, true), F: true, near: true, r: rai ? [9, 5.3, 4.4] : [7.2, 4.2, 3.4], pw: rai ? 7 : 5.8 }, { h: [31, -38 + hop], f: L(26, false, true), near: true, r: rai ? [11.6, 5.4, 4.2] : [9.6, 4.4, 3.4], pw: rai ? 6.8 : 5.6 },
      ],
      legX(c, l, Z, t) { for (const [x, a, n] of rai ? [[4, -0.5, 7], [4.6, 0.1, 6]] : [[4, -0.2, 10], [4.6, 0.2, 8]]) lock(c, [l.ank[0] + x * 0.4, l.ank[1] - 1], [l.ank[0] + x * 0.7 + Math.cos(a) * n * 0.5, l.ank[1] - 2 + Math.sin(a) * n * 0.5], [l.ank[0] + x * 0.4 + Math.cos(a) * n, l.ank[1] - 1 + Math.sin(a) * n], 1.9, t.near ? P.m : P.f, { ol: 'line', tip: 0.2, root: false, cast: false }); },
      back(c, B, Z) {
        if (rai) { // せなかの 逆立つ 毛と、その 間の いなずま
          for (const [x, y, a, n] of [[30, -53, -0.7, 13], [22, -55, -0.86, 17], [13, -55, -0.96, 20], [4, -55, -1.08, 23], [-5, -56, -1.16, 25]]) { const r = a + back * 0.3 - Z.hit * 0.1 + (diz ? 0.5 : 0) + wv * 0.01; lock(c, B([x, y + 4 + hop]), B([x + Math.cos(r - 0.2) * n * 0.5, y + hop + Math.sin(r - 0.2) * n * 0.5]), B([x + Math.cos(r) * n, y + hop + Math.sin(r) * n]), 5, P.f, { ol: 'line', tip: 0.1, cast: false }); }
          if (!diz) for (const [x, y, d] of [[18, -56, 1], [0, -58, -1]]) zig(c, B, [[x, y + hop], [x + 5, y - 9 + hop], [x + 1, y - 11 + hop], [x + 8 + d, y - 21 + hop], [x + 4, y - 22 + hop], [x + 12 + d * 2, y - 33 + hop]], 2.4, P.g);
        } else for (const [x, y, n, h] of [[20, -50, 30, -3], [8, -51, 36, -8], [-6, -53, 40, -14], [-14, -56, 40, -21]]) { const e = h * (run ? 0.5 : 1) + wv + (diz ? 16 : 0); lock(c, B([x, y + 3 + hop]), B([x + n * 0.5, y + e * 0.9 - 4 + hop]), B([x + n, y + e + hop]), 5.4, P.f, { ol: 'line', tip: 0.06, cast: false }); }
      },
      tail(c, B) {
        if (rai) { const t = [[40, -46], [50, -50], [51, -60], [61, -62], [60, -73], [72, -82]].map(([x, y], i) => [x + i * back * 1.5, y + hop + (diz ? i * 6 : tir ? i * 3 : 0) + (i % 2 ? wv * 0.5 : 0) + back * i * 2]); for (let i = 1; i < t.length; i++) { const [a, b] = [t[i - 1], t[i]]; lock(c, B(a), B([mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) - 1]), B([b[0] + (b[0] - a[0]) * 0.35, b[1] + (b[1] - a[1]) * 0.35]), 6.6 - i * 0.7, P.m, { ol: 'line', tip: 0.3, cast: false }); } if (!diz) zig(c, B, t.slice(1).map(([x, y]) => [x + 1, y]), 1.7, P.g); return; }
        // 三日月の 長い 尾（3本の 房）
        for (const [d, n, w] of [[-10, 30, 6.4], [0, 38, 7.4], [9, 30, 5.8]]) { const e = diz ? 24 : tir ? 12 : run ? 8 : 0; lock(c, B([38, -43 + hop]), B([48 + n * 0.4, -48 + d * 0.6 + e * 0.5 + wv + hop]), B([44 + n, -66 + d * 1.5 + e * 1.6 + wv * 2 + hop]), w, d ? P.f : P.m, { ol: 'line', tip: 0.05, cast: false }); }
      },
      skin(c, B, Z, all) {
        furs(c, all, B, sprinkle(-28, -54 + hop, 40, -36 + hop, 9, 5.4, 5), { a: 0.55, l: 4.6, d: -0.24 });
        if (rai) { for (const l of [[[-27, -40], [-22, -46], [-19, -41], [-13, -50], [-9, -44], [-2, -49]], [[16, -36], [21, -44], [24, -40], [29, -50], [33, -45], [38, -48]], [[0, -40], [5, -45], [8, -41], [13, -46]]]) { stripe(c, all, l.map(([x, y]) => B([x, y + hop])), diz ? 0.7 : 1.7, P.g); } }
        else for (const [x, y, r] of [[30, -43, 7], [-19, -46, 7]]) { const l = Array.from({ length: 13 }, (_, i) => B([x + Math.cos(i * 0.52) * r * (1 - i * 0.066), y + hop + Math.sin(i * 0.52) * r * (1 - i * 0.066)])); stripe(c, all, l, diz ? 0.6 : 1.1, P.g); }
      },
      mid(c, B) { if (!rai) for (const [x, y, n, h] of [[-12, -53, 28, 3], [-16, -47, 25, 7], [-20, -42, 18, 11]]) lock(c, B([x, y + hop]), B([x + n * 0.5, y + h * 0.2 - 3 + wv * 0.5 + hop]), B([x + n, y + h * (1 - back * 0.4) + wv + hop]), 5.2, P.m, { ol: 'line', tip: 0.06, cast: false }); },
      neck: { from: [-20, -46 + hop], mid: [-30, -53 + hop], to: [6, 3], r: rai ? [16, 14, 11] : [12.4, 11, 9], m: P.m, amp: rai ? 4.4 : 3, gap: rai ? 4.6 : 5, over(c, B) {
        if (!rai) return; for (const [x, y, a, n] of [[-12, -60, -1.0, 21], [-18, -65, -1.2, 24], [-25, -68, -1.42, 23], [-31, -62, -0.7, 13], [-24, -56, -0.5, 14], [-18, -50, -0.2, 14], [-24, -44, 0.5, 11]]) { const r = a + back * 0.32 + (diz ? 0.5 : 0); lock(c, B([x, y + hop]), B([x + Math.cos(r - 0.25) * n * 0.5, y + hop + Math.sin(r - 0.25) * n * 0.5]), B([x + Math.cos(r) * n, y + hop + Math.sin(r) * n]), 5.4, P.m, { ol: 'line', tip: 0.1, cast: false }); }
      } },
      head: {
        x: run ? -46 : -42, y: (rai ? -56 : -53) + hop + (tir ? 9 : run ? 3 : 0), s: rai ? 1.18 : 1.1, rot: run ? 0.1 : tir ? -0.2 : -0.04,
        paint(c, T, Z) {
          const op = run ? 0.42 : tir ? 0.5 : 0.24;
          if (rai) for (const [x, d] of [[7, 0], [2, 1]]) if (d === 0) zig(c, T, [[x, -8], [x + 5, -16], [x + 1, -18], [x + 9, -27], [x + 4, -29], [x + 13, -41]], 3.2, P.g);
          beastHead(c, T, Z, { m: P.m, far: P.f, muz: rai ? P.l : BONE, jaw: rai ? P.l : BONE, snout: rai ? 11 : 12.4, cheek: rai ? 5 : 3.4, open: op, ear: { h: rai ? 12 : 16, w: 5.4, in: rai ? P.g : MAW, tip: P.f }, iris: P.iris, pupil: 'slit', pr: 0.34, lid: diz ? 0.66 : 0.4, tilt: diz ? 0.02 : 0.36, ew: 7, eh: 5.8, brow: rai ? P.f : BONE, line: rai ? '#05050c' : '#141c22', white: rai ? '#ffe89a' : '#c8fff4', saber: rai ? 9 : 6.4,
            marks(h, t, id) { if (rai) { stripe(h, id, t.all([[-10, -4], [-6, -7], [-4, -4.6], [1, -11]]), 1.5, P.g); furs(h, [id], t, [[6, -2], [8, 4], [4, 8]], { a: 0.5, l: 3.4 }); return; } h.part({ ol: 'soft', clip: id, cast: false }); h.poly(shape(t.all([[-24, 3], [-22, -5], [-12, -7], [-3, -13.6], [6, -12], [4, -6], [5, -1], [-1, 1.6], [-9, 1], [-16, 3]]), 3), BONE, { n: 'sphere' }); stripe(h, id, t.all([[-3, -0.6], [-5, 4], [-3.6, 8]]), 1, P.g); } });
          for (const [x, h] of [[-14.6, 3.4], [-10.4, 2.4], [-6.6, 2.4], [-3.2, 2]]) if (!diz) fang(c, ...T([x, 4]), 1.1, h);
          if (rai) zig(c, T, [[1, -8], [5, -17], [0, -19], [7, -29], [2, -31], [8, -44]], 3.6, P.g);
        },
        post(c, T) { if (!rai) for (const [x, y, n, h] of [[5, -9, 24, -8], [7, -5, 26, -2], [7, 0, 22, 4]]) lock(c, T([x, y]), T([x + n * 0.5, y + h - 3 + wv * 0.3]), T([x + n, y + h + wv * 0.7 + (diz ? 10 : 0)]), 4, P.m, { ol: 'line', tip: 0.06, cast: false }); if (!diz) { const e = T([-3.6, -3]); void e; dot(c, ...T([-4.4, -3.4]), 0.8, 0.8, '#ffffff'); } },
      },
    };
    side(o)(cv, S);
  };
}
// 体の まわりの 光・風（すきとおった こうか）
const sparks = (P, k) => (g, S) => {
  const t = S.idle ? S.t : 0, n = Math.floor(t * 8);
  g.ell(-44, -58, 20, 17, P.glow, k === 'dizzy' ? 0.04 : 0.12, true);
  if (k !== 'dizzy') for (let i = 0; i < 4; i++) if ((n + i * 3) % 4 < 2) { let x = -34 + i * 24, y = -74 + ((n * 7 + i * 13) % 11); for (let j = 0; j < 4; j++) { const a = x + ((n + i + j) % 2 ? 5 : -3), b = y - 5; for (let q = 0; q < 1; q += 0.12) g.ell(mix(x, a, q), mix(y, b, q), 0.75, 0.85, j % 2 ? '#ffffff' : P.glow, 0.85); x = a; y = b; } }
  dizFx(g, S, k);
};
const winds = (P, k) => (g, S) => {
  const t = S.idle ? S.t : 0; g.ell(-44, -56, 18, 15, P.glow, k === 'dizzy' ? 0.04 : 0.1, true);
  if (k !== 'dizzy') for (let i = 0; i < 5; i++) { const q = (t + i * 0.2) % 1, y = -14 - i * 15; for (let j = 0; j < 14; j++) g.ell(-50 + q * 70 + j * 3, y + Math.sin(j * 0.3 + i + q * 4) * 3, 1.6, 0.55, '#dffcf6', 0.5 * Math.sin(q * 3.14) * (1 - j / 16)); }
  dizFx(g, S, k);
};
const dizFx = (g, S, k) => { if (k !== 'dizzy' && !S.down) return; const t = S.idle ? S.t : 0; for (let i = 0; i < 4; i++) { const a = (t + i / 4) * TAU; g.star(-44 + Math.cos(a) * 22, -66 + Math.sin(a) * 6, 3.4, '#ffe85a', 1); } };
void dot; void at;
const Z = { size: [88, 60], u: 2, pad: [16, 6], kind: 'bite', under: (g, S) => g.ell(S.hit * -8, 0.2, 48, 3, '#05030c', 0.5, true) };
export const FD5_ART = Object.fromEntries([['fd_raiga', RA, 'rai', sparks], ['fd_fuuga', FU, 'fuu', winds]].flatMap(([id, P, n, fx]) => ['', 'run', 'tired', 'dizzy'].map((k) => [`${id}${k ? `~${k}` : ''}`, { ...Z, paint: wolf(P, n, k), over: fx(P, k) }])));
