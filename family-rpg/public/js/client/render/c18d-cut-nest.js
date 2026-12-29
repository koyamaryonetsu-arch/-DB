// 第6部 第1章 第4幕の 大写し: こわれた 巣（d_su）・からの 巣の 森（d_mori）※ ネタバレ注意。約束は c18a-cut-art.js と おなじ
import { scene, fine, put, glow, vig, sm, mix, cl, rnd, so, full, box, lin, TAU } from './c18d-cut-kit.js';
import { headSide, neck, FM } from './fuura-art.js';
import { turn18, TURN_A } from './c18d-turn.js';
import { makeCanvas } from './pixel.js';

const { sin, cos, atan2 } = Math;
export const SILVT = so(['#4a4844', '#68665f', '#88877e', '#a8a89c', '#c8c9bc', '#eceee0'], '#262624'), BROT = so(['#33261f', '#4a382c', '#66503e', '#846a52', '#a48a6c', '#ccb494'], '#1a1413'), BLKT = so(['#121013', '#1b181b', '#272327', '#363034', '#4c4446', '#746a66'], '#0a090c');
export const WBARK = so(['#8a8c80', '#b2b5a6', '#d4d7c8', '#eceee2', '#fbfcf4', '#ffffff'], '#4a4a44'), PITH = so(['#7c8c4c', '#a0b064', '#c4d088', '#dee6ac', '#f0f6cc', '#ffffff'], '#4c5a30'), SHELL = so(['#a49a90', '#c4bab0', '#ddd4cc', '#efe8e0', '#fbf7f0', '#ffffff'], '#5c524c'), SHIN = so(['#76706a', '#96908a', '#b4aea6', '#ccc6bc', '#e0dace', '#f6f2e8'], '#4a443e'), OLDM = so(['#2c322a', '#3c4438', '#505a48', '#68735c', '#889276', '#b4bca0'], '#1a1e1a');
const DOWN = so(['#9aa0a0', '#b8bebc', '#d4d8d4', '#e8ebe6', '#f8f9f4', '#ffffff'], '#6c7270');

// 白い 皮の 新しい 枝。まん中が 原点、右の はしが 切り口（ぬれて いる）
export function whiteBranch(K, L = 60, r = 2.3) {
  const P = [[-L * 0.5, 1.4], [-L * 0.28, -0.6], [0, 0.4], [L * 0.26, -0.5], [L * 0.5, 0.2]], id = K.tube(P, [r * 0.5, r * 0.8, r * 0.95, r, r * 1.02], WBARK, { cast: true });
  for (const [t, a, l] of [[-0.3, -0.7, 9], [-0.08, 0.66, 7]]) { const x = L * t, y = -0.2; K.tube([[x, y], [x + cos(a + Math.PI) * l * 0.5, y + sin(a) * l * 0.5], [x - l * 0.86, y + sin(a) * l * 1.05]], [r * 0.5, r * 0.36, r * 0.18], WBARK, { cast: true }); }
  for (let i = 0; i < 15; i++) { const x = mix(-L * 0.44, L * 0.44, (i + rnd(i, 3) * 0.7) / 15), h = r * (0.3 + rnd(i, 4) * 0.4), y = (rnd(i, 5) - 0.5) * r * 0.9; K.crease([[x, y - h], [x + 0.5, y], [x + 0.1, y + h]], 0.6, -0.42, [id]); if (i % 3 === 0) K.crease([[x + 1, y - h], [x + 1.4, y], [x + 1, y + h]], 0.4, 0.3, [id]); }
  K.ball(L * 0.5 + 0.2, 0.2, r * 0.62, r * 1.02, PITH, { cast: false }); K.ball(L * 0.5 + 0.4, 0.2, r * 0.24, r * 0.42, PITH, { cast: false, ol: 'none', bias: 0.4 }); K.ink([[L * 0.5 - 0.2, -r * 0.5], [L * 0.5 + 0.5, -r * 0.2]], 2, '#ffffff', 0);
  K.ink([[-L * 0.4, -r * 0.4], [-L * 0.1, -r * 0.62]], 2, '#ffffff', 2); K.ink([[L * 0.1, -r * 0.6], [L * 0.4, -r * 0.62]], 2, '#ffffff', 2);
}
// 枝 1本（まん中・むき・長さ）
const twig = (K, x, y, a, L, r, m, o = {}) => { const c = cos(a) * L / 2, s = sin(a) * L / 2, b = (o.bend || 0) * L, X = -sin(a) * b, Y = cos(a) * b; const id = K.tube([[x - c, y - s], [x + X, y + Y], [x + c, y + s]], [r * 0.7, r, r * 0.45], m, { cast: o.cast !== false, bias: o.bias || 0, ol: o.ol || 'line' }); if (r > 1) K.crease([[x - c * 0.7, y - s * 0.7 + r * 0.2], [x + X, y + Y + r * 0.1], [x + c * 0.7, y + s * 0.7 + r * 0.2]], 0.5, -0.26, [id]); return id; };
export { twig };
// 巣の ふちと 中。A・B … 半分の はば と 高さ、gap … こわれた 所（角度の はんい）
function bowl(K, cx, cy, A, B, z, gap) {
  const inG = (t) => { const u = ((t % TAU) + TAU) % TAU; return gap && u > gap[0] && u < gap[1] ? sin((u - gap[0]) / (gap[1] - gap[0]) * Math.PI) : 0; };
  const at = (t, q) => [cx + cos(t) * A * q, cy + sin(t) * B * q], tan = (t) => atan2(cos(t) * B, -sin(t) * A);
  const ring = (q, n, sd, m, r, L, bias, jit = 0.1) => { const O = Array.from({ length: n }, (_, i) => { const t = (i + rnd(i, sd) * 0.8) / n * TAU; return [t, i]; }).sort((a, b) => sin(a[0]) - sin(b[0])); for (const [t, i] of O) { const g = inG(t); if (g > 0.35 && q > 0.8) continue; const [x, y] = at(t, q + (rnd(i, sd + 1) - 0.5) * 0.1), a = tan(t) + (rnd(i, sd + 2) - 0.5) * jit * 5, l = L * (0.7 + rnd(i, sd + 3) * 0.6) * z; const k = sin(t) * 0.12 + (rnd(i, sd + 4) - 0.5) * 0.26; twig(K, x, y, a, l, r * (0.6 + rnd(i, sd + 5) * 0.7) * z, m[Math.floor(rnd(i, sd + 6) * m.length)], { bias: bias + k, bend: (rnd(i, sd + 7) - 0.5) * 0.12 - 0.07 * (q > 0.5 ? 1 : 0) }); } };
  return { at, tan, ring, inG };
}
const shard = (K, P, edge, o = {}) => { const id = K.poly(P, o.in ? SHIN : SHELL, { cast: true, sph: o.sph, bias: o.bias || 0 }, 4); for (let i = 1; i < edge.length; i++) K.ink([edge[i - 1], edge[i]], 3, '#fffdf4', 0); for (const [x, y] of o.sp || []) K.glow(x, y, 0.9, 0.7, '#8a7c6c', 0.3); return id; };

const A0 = -0.3, BL = 62;
// 枝の 向きを 直す 大写し（6秒）。巣の フウラと、うろの 白い 大鳥が、おなじ 動き・おなじ 速さ・おなじ 所で うごく
//   o: { k 頭の 大きさ, tip くちばしの 先, neck(K), head(K, 口), beak(K) 手前の 上くちばし }。(g, u 秒, s ゆれの 秒)
const FUU = { k: 2.5, tip: [-12.6, 3], neck: (K) => neck(K, [[52, 8], [38, 10], [24, 10], [12, 6], [4, 1]], 9.6, 4.6), head: (K, op) => headSide(K, { w: 0, back: 0.2, lid: 0.34, look: [-0.5, 0.6], open: op * 1.5 }), beak: (K) => K.poly([[-9.4, -2.3], [-12.4, -0.2], [-13.1, 3.8, 1], [-11.4, 1.9], [-9, 1.8]], FM.beak, { cast: false }, 4) };
export function turner(f, o) {
  const wide = f.wide, PIV = wide ? [-12, 5] : [-17, 7], HK = o.k, tip = o.tip, HA = wide ? -0.62 : -1.16, br = fine(BL + 14, 34, (K) => whiteBranch(K, BL, 2.5)), S = 100 * HK;
  const Hd = (fn) => fine(S, S, (K) => fn(K.sub(0, 0, HA, HK))), tp = [(tip[0] * cos(HA) - tip[1] * sin(HA)) * HK, (tip[0] * sin(HA) + tip[1] * cos(HA)) * HK];
  const heads = [0, 0.5, 1].map((op) => Hd((K) => { o.neck(K); o.head(K, op); })), beakUp = Hd((K) => o.beak(K)), cv = PIV, gr = BL / 2 - 7 - PIV[0] + 8, rest = [cv[0] + 0, cv[1]]; void rest;
  return (g, u, s = u) => {
    const m = turn18(u), a = A0 + TURN_A * m.turn, q = [cv[0] + cos(a) * gr, cv[1] + sin(a) * gr];
    g.save(); g.globalCompositeOperation = 'multiply'; g.translate(cv[0], cv[1] + 3); g.rotate(a); g.scale(1, 0.13); { const R0 = BL * 0.56, q0 = g.createRadialGradient(0, 0, R0 * 0.3, 0, 0, R0); q0.addColorStop(0, `rgba(26,26,30,${o.sh ?? 0.6})`); q0.addColorStop(0.7, `rgba(26,26,30,${(o.sh ?? 0.6) * 0.6})`); q0.addColorStop(1, 'rgba(26,26,30,0)'); g.fillStyle = q0; g.fillRect(-R0, -R0, R0 * 2, R0 * 2); } g.restore();
    const br1 = () => { g.save(); g.translate(...cv); g.rotate(a); g.drawImage(br, -br.width / 8 - PIV[0], -br.height / 8, br.width / 4, br.height / 4); g.restore(); };
    g.save(); g.globalCompositeOperation = 'screen'; glow(g, cv[0] + 10, cv[1], 38, '240,248,220', 0.14 + 0.03 * sin(s * 0.7), 14); g.restore();
    if (u <= 0 || m.away >= 1) return br1();
    const far = (1 - m.reach) + m.away, dx = far * (wide ? 92 : 40) * (o.far || 1) + sin(u * 1.3) * 0.2, dy = -far * (wide ? 84 : 110) * (o.far || 1), r = (m.turn - 0.5) * 0.16 * (m.reach - m.away);
    const dr = (c) => { g.save(); g.translate(q[0] + dx, q[1] + dy); g.rotate(r); g.drawImage(c, -c.width / 8 - tp[0], -c.height / 8 - tp[1], c.width / 4, c.height / 4); g.restore(); }, hd = heads[m.open > 0.7 ? 2 : m.open > 0.25 ? 1 : 0];
    g.save(); g.globalCompositeOperation = 'multiply'; glow(g, q[0] + dx * 0.7 + 22, q[1] + dy * 0.5 + 12, 40, '40,48,52', 0.5 * (1 - far), 22); g.restore();
    if (far > 0.3) { br1(); dr(hd); } else { dr(hd); br1(); dr(beakUp); }
  };
}
// ═════ こわれた 巣と、新しい 枝が 一本（7）═════  0〜7秒 巣だけ → 7〜13秒 フウラの 首が のびて、枝を くわえ、少し 回し、はなす
export function su(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, cx = 0, cy = wide ? 8 : 6, A = wide ? 88 : 60, B = wide ? 47 : 72, z = wide ? 1 : 0.92, gap = [5.02, 6.0], old = A0 + TURN_A;
    const st = fine(f.w + 8, f.h + 8, (K) => {
      const N = bowl(K, cx, cy, A, B, z, gap);
      N.ring(1.2, 40, 10, [SILVT, BROT], 1.7, 34, -0.14); N.ring(1.1, 52, 20, [SILVT, SILVT, BROT], 1.8, 36, 0.02);
      K.poly(Array.from({ length: 40 }, (_, i) => { const [x, y] = N.at(i / 40 * TAU, 0.95); return [x, y]; }), BLKT, { cast: false, n: 'flat', bias: -0.3 }, 3);
      N.ring(1.0, 64, 30, [SILVT, SILVT, BROT], 1.9, 34, 0.1); N.ring(0.9, 58, 40, [BROT, SILVT, BROT], 1.7, 30, -0.1); N.ring(0.78, 52, 50, [BROT, BROT, BLKT], 1.6, 27, -0.2); N.ring(0.66, 44, 60, [BLKT, BROT], 1.6, 24, -0.18); N.ring(0.54, 34, 70, [BLKT], 1.5, 22, -0.1);
      // 底: かわいた こけと、古い わた毛
      const Q = Array.from({ length: 260 }, (_, i) => { const t = rnd(i, 80) * TAU, r = Math.sqrt(rnd(i, 81)) * 0.56; return [cx + cos(t) * A * r, cy + 3 + sin(t) * B * r, i]; }).sort((a, b) => a[1] - b[1]);
      for (const [x, y, i] of Q) for (let k = 0; k < 3; k++) { const a = -2.6 + k * 0.8 + rnd(i, 82 + k) * 0.6, l = 2.4 + rnd(i, 86 + k) * 2.4; K.tube([[x, y + 1], [x + cos(a) * l * 0.6, y + sin(a) * l * 0.4], [x + cos(a) * l * 1.3, y + sin(a) * l * 0.6]], [1.2, 0.8, 0.3], OLDM, { cast: false, ol: k ? 'none' : 'soft', bias: -0.2 + (rnd(i, 90) - 0.5) * 0.4 }); }
      // 黒く なった 古い 枝。どれも 向きが そろって いる
      for (const [x, y, L, r, d, b] of [[-28, -16, 54, 2, 0.02, 0.05], [20, -18, 60, 2.5, -0.04, 0], [-38, 14, 44, 1.8, 0.05, 0.04], [26, 3, 50, 2.1, 0.03, 0.02], [2, 26, 74, 2.8, -0.03, 0.06], [40, 20, 44, 1.9, 0.02, 0], [-4, -8, 40, 1.5, -0.02, 0], [-22, 32, 56, 2.1, 0.04, 0.06]]) twig(K, x * z, y * z + 4, old + d, L * z, r * z, BLKT, { bend: 0.035, bias: 0.12 + b });
      // こわれた ふち: 折れて、外へ たおれた 枝・中へ 落ちた 枝
      for (const [t, q, da, L, r, m] of [[5.1, 1.02, 0.5, 26, 1.9, SILVT], [5.24, 1.12, 1.1, 22, 1.6, BROT], [5.4, 0.86, 0.9, 24, 1.7, SILVT], [5.66, 0.82, -0.5, 26, 1.8, BROT], [5.84, 1.1, -0.9, 24, 1.8, SILVT], [5.96, 1.0, -0.34, 28, 2, SILVT], [5.5, 0.7, 0.5, 20, 1.4, SILVT]]) { const [x, y] = N.at(t, q), a = N.tan(t) + da; twig(K, x, y, a, L * z, r * z, m, { bias: 0.12 }); K.ball(x + cos(a) * L * z / 2, y + sin(a) * L * z / 2, r * 0.7, r * 0.7, PITH, { cast: false, bias: -0.3 }); }
      // 殻の かけら 三つ（色が ぬけて いる）
      const s1 = K.sub(-24 * z, 16 * z, -0.12, 1.06 * z); s1.poly([[-13, -3], [-11.4, 4], [-6, 8.6], [2, 9.4], [8.6, 6], [11.6, -1.4], [8, -4.6, 1], [5.4, -1.8, 1], [1.6, -5.4, 1], [-2.4, -2.2, 1], [-6, -6.4, 1], [-9, -2.8, 1]], SHELL, { cast: true, sph: [-4, 0, 16, 13] }, 4); s1.poly([[-11.4, -2.6], [-9, -2.6, 1], [-6, -5.8, 1], [-2.4, -1.8, 1], [1.6, -4.8, 1], [5.4, -1.4, 1], [8, -4, 1], [10.4, -1.6], [6, 2], [-0.6, 3.2], [-7.4, 1.6]], SHIN, { cast: false, bias: -0.24, ol: 'soft' }, 3); for (const [x, y] of [[-8, 4.4], [-3, 7], [3, 6.6], [6.6, 3.4], [-1, 5]]) s1.glow(x, y, 0.8, 0.6, '#8a7c6c', 0.34); s1.crease([[2.6, 9], [3.6, 6], [2.4, 4]], 0.5, -0.4); s1.ink([[-11.8, -3], [-9, -3, 1], [-6, -6.2, 1], [-2.4, -2.2], [1.6, -5.2], [5.4, -1.8], [8, -4.4], [11.2, -1.8]], 3, '#fffef6', 0);
      const s2 = K.sub(13 * z, 26 * z, 0.3, z); shard(s2, [[-7, 1.4, 1], [-5.4, -4.6], [0, -7], [5.4, -4.4], [8, 0.6, 1], [4.2, -0.6, 1], [2.4, 2.8, 1], [-1.4, 0.4, 1], [-4, 3, 1]], [[-7, 1.4], [-4, 3], [-1.4, 0.4], [2.4, 2.8], [4.2, -0.6], [8, 0.6]], { sph: [-2, -3, 10, 8], sp: [[-3, -3], [1, -4.6], [3.6, -2.4], [-0.6, -1.4]] });
      const s3 = K.sub(-46 * z, 5 * z, 0.5, z); shard(s3, [[-4.6, 2, 1], [-3, -3.4], [1.4, -4], [5, -0.6, 1], [1.6, 0.6, 1], [0, 3.4, 1]], [[-4.6, 2], [0, 3.4], [1.6, 0.6], [5, -0.6]], { sph: [-1, -2, 6, 5], sp: [[-1, -1.6], [1.6, -2]] });
      // 古い 羽が 2まい、枝に 引っかかって いる
      for (const [x, y, a, k] of [[34, -8, -0.5, 0.9], [-8, 38, 0.24, 0.8]]) { const T = K.sub(x * z, y * z, a, k), v = T.poly([[-8, 1], [-3, -2.4], [4, -2.6], [9, 0, 1], [3, 1.8], [-4, 2]], DOWN, { cast: true, bias: -0.24 }, 4); T.tube([[-11, 1.6], [0, 0], [8, 0]], [0.5, 0.4, 0.2], DOWN, { cast: false, ol: 'soft' }); for (let i = 0; i < 6; i++) T.crease([[-5 + i * 2.2, 0], [-3.4 + i * 2.2, -1.8]], 0.4, -0.26, [v]); }
    });
    const T = turner(f, FUU);
    return {
      paint(g) {
        box(g, f, lin(g, f.x0, f.y0, f.x1 * 0.6, f.y1, [0, '#b4c8a8'], [0.4, '#93aa94'], [0.8, '#a8bfa0'], [1, '#5c7264']));
        for (let i = 0; i < 60; i++) { const y = mix(f.y0, f.y1, rnd(i, 101)); glow(g, mix(f.x0, f.x1, rnd(i, 100)), y, 10 + rnd(i, 102) * 22, y < -10 && rnd(i, 103) < 0.7 ? '218,232,196' : '44,64,54', 0.24); }
        // 外の 地面: 羽と こけ
        for (let i = 0; i < 160; i++) { const x = mix(f.x0, f.x1, rnd(i, 110)), y = mix(f.y0, f.y1, rnd(i, 111)), l = 3 + rnd(i, 112) * 6, a = rnd(i, 113) * 3.1; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = `rgba(${i % 3 ? '222,230,218' : '86,112,82'},${0.2 + rnd(i, 114) * 0.4})`; g.beginPath(); g.ellipse(0, 0, l, l * 0.22, 0, 0, TAU); g.fill(); g.restore(); }
        full(g, st);
        g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, lin(g, f.x0 * 0.7, f.y0, f.x1 * 0.7, f.y1, [0, '#fbfdee'], [0.5, '#dfe8d6'], [1, '#9aacaa'])); g.restore();
        g.save(); g.globalCompositeOperation = 'screen'; glow(g, wide ? 58 : 34, wide ? -44 : -62, wide ? 60 : 50, '232,244,204', 0.7); glow(g, -8, 6, 46, '214,228,190', 0.2, 30); g.restore();
      },
      tick(g, s) {
        T(g, s - 7, s);
        g.save(); g.globalCompositeOperation = 'multiply'; box(g, f, 'rgba(236,242,228,1)'); g.restore(); vig(g, f, '14,24,26', 0.5, 0.62);
      },
    };
  });
}

// ═════ からの 巣の 森（6-1）═════  0.3〜6.7秒で、一番 下から 一番 上まで。その あとは、光だけ
const SBARK = so(['#6c7672', '#929d96', '#b6c0b6', '#d4dbd0', '#ecf0e6', '#ffffff'], '#3a423e');
const GMOSS = so(['#2c4434', '#3e5c44', '#567a56', '#74986a', '#98b888', '#c8dcb0'], '#1c2e26');
const LIN = so(['#1e1c1a', '#2c2824', '#3e3832', '#524a40', '#6e6454', '#988c78'], '#141210');
// 横から 見た 巣。r … 半分の はば、up … 下から 見あげる（中は 見えない）。原点は 底の まん中
export function nestSide(K, r, sd, up = 0, m = [SILVT, BROT]) {
  const h = r * (0.56 + rnd(sd, 1) * 0.2), n = Math.round(9 + r * 1.7), e = up ? 0.05 : 0.26, w = Math.max(0.42, Math.min(1.5, r * 0.1));
  if (!up) K.poly(Array.from({ length: 16 }, (_, i) => [cos(i / 16 * TAU) * r * 0.96, -h + sin(i / 16 * TAU) * r * e]), LIN, { cast: false, bias: -0.3 }, 3);
  if (!up) for (let i = 0; i < n * 0.5; i++) { const t = Math.PI + (i + rnd(i, sd)) / (n * 0.5) * Math.PI, x = cos(t) * r, y = -h + sin(t) * r * e; twig(K, x, y, (rnd(i, sd + 1) - 0.5) * 0.7, r * 0.7, w, m[i % m.length], { bias: 0.04, cast: false }); }
  const id = K.poly([[-r, -h, 1], [-r * 0.9, -h * 0.5], [-r * 0.52, -h * 0.08], [0, 0], [r * 0.52, -h * 0.08], [r * 0.9, -h * 0.5], [r, -h, 1], [r * 0.5, -h + r * e], [0, -h + r * e * 1.2], [-r * 0.5, -h + r * e]], m[0], { cast: true, sph: [-r * 0.3, -h * 0.8, r * 1.4, h * 1.4], bias: up ? -0.3 : -0.18 }, 3); void id;
  const R = r > 16 ? 5 : r > 7 ? 4 : 3; for (let q = 0; q < R; q++) { const v = (q + 0.5) / R, k = Math.sqrt(1 - (1 - v) ** 2.2); for (let i = 0; i < n * (0.5 + k * 0.6); i++) { const u = ((i + rnd(i, sd + 9 + q)) / (n * (0.5 + k * 0.6)) * 2 - 1) * 0.94, L = r * (0.44 + rnd(i, sd + 20 + q) * 0.34) * (1 - Math.abs(u) * 0.42), x = u * r * k, y = -h * v - u * u * h * 0.2 * (1 - v) + (up ? 0 : (1 - u * u) * r * e * 1.15 * v) + (rnd(i, sd + 12 + q) - 0.5) * h * 0.26; twig(K, x, y, -u * (1 - v * 0.8) * 1.05 + (rnd(i, sd + 15 + q) - 0.5) * 0.44, L, w * (0.7 + rnd(i, sd + 24 + q) * 0.6), m[Math.floor(rnd(i, sd + 30 + q) * m.length)], { bias: (up ? -0.24 : -0.06) + v * (up ? -0.02 : 0.2) - u * 0.14, bend: 0.1 * (1 - v), cast: r > 6 }); } }
  for (let i = 0; i < 5; i++) { const u = rnd(i, sd + 50) * 2 - 1, d = Math.sign(u); twig(K, u * r * 0.9, -h * (0.7 + rnd(i, sd + 51) * 0.4), d * -(0.2 + rnd(i, sd + 52) * 0.7) + (d < 0 ? Math.PI : 0), r * 0.5, w * 0.8, m[i % m.length], { cast: false }); } // はねた 枝
}
const trunk = (K, x, y0, y1, r0, r1, sd, before) => { // 根もと → 上
  const n = 8, P = Array.from({ length: n + 1 }, (_, i) => [x + sin(i * 0.9 + sd) * r0 * 0.7 * (i ? 1 : 0), mix(y0, y1, i / n)]), at = (y) => { const u = cl((y - y0) / (y1 - y0)) * n, i = Math.min(n - 1, Math.floor(u)); return mix(P[i][0], P[i + 1][0], u - i); }, rr = (y) => mix(r0, r1, cl((y - y0) / (y1 - y0))); before?.({ at, rr }); const id = K.tube(P, P.map((_, i) => (i ? mix(r0, r1, i / n) : r0 * 1.6)), SBARK, { cast: true, bias: -0.04 }), L = Math.abs(y1 - y0);
  for (let i = 0; i < L / (r0 * 0.9); i++) { const y = mix(y0, y1, rnd(i, sd + 3)), r = rr(y), a = (rnd(i, sd + 4) - 0.5) * 1.2, X = at(y) + a * r, l = r * (0.2 + rnd(i, sd + 5) * 0.5); K.crease([[X - l, y], [X, y + 0.4], [X + l, y - 0.1]], r > 3 ? 0.7 : 0.45, i % 4 ? -0.4 : 0.3, [id]); }
  return { at, rr };
};
// 白い 枝: 幹から 横へ、先は 上へ。巣を のせる 所を 返す
const limb = (K, x, y, d, L, r, sd) => { const up = L * (0.2 + rnd(sd, 1) * 0.34), P = [[x, y + r], [x + d * L * 0.3, y - up * 0.06], [x + d * L * 0.62, y - up * 0.42], [x + d * L, y - up * 1.1]]; K.tube(P, [r * 1.2, r * 0.8, r * 0.5, r * 0.14], WBARK, { cast: true, bias: 0.02 });
  for (const [t, e] of [[1, 1], [1, -1], [2, 1], [2, -1]]) { const [a, b] = P[t], l = L * (0.2 + rnd(sd, t * 3 + e) * 0.2), q = e > 0 ? 1.15 : -0.12 - rnd(sd, t) * 0.5, X = a + d * l * 0.5, Y = b - l * 0.5 * q; K.tube([[a, b], [X, Y], [X + d * l * 0.5, Y - l * 0.7 * Math.max(0.1, q)]], [r * 0.42, r * 0.28, r * 0.1], WBARK, { cast: false }); if (r > 0.9) K.tube([[X, Y], [X + d * l * 0.5, Y + l * 0.1 * e], [X + d * l * 0.8, Y - l * 0.1]], [r * 0.24, r * 0.16, r * 0.08], WBARK, { cast: false }); } return P; };
export function mori(W, H) {
  return scene(W, H, (f) => {
    const wide = f.wide, T = f.h + (wide ? 250 : 200), gy = f.y1 - (wide ? 28 : 44), topY = gy - T, nw = f.w + 12, span = T + 40, my = gy - T / 2 + 12; // 層の まん中
    const lay = (pal, fn) => { const c = fine(nw, span, (K) => fn(K.sub(0, -my))); const g = c.getContext('2d'); if (pal) { g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, 0, 0, c.height); q.addColorStop(0, `rgba(${pal[0]},${pal[2]})`); q.addColorStop(1, `rgba(${pal[1]},${pal[3] ?? pal[2]})`); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; } return c; };
    const eye = gy - 34; // これより 上の 巣は、下から 見あげる
    const grove = (K, L) => L.forEach(([x, r, sd, nl, rmin, rmax]) => { const N = []; trunk(K, x, gy + 22, topY - 20, r, r * 0.42, sd, (o) => { for (let i = 0; i < nl; i++) { const y = gy - (wide ? 16 : 26) - (i + rnd(i, sd + 40) * 0.8) / nl * (T - 24), d = (i + Math.floor(sd)) % 2 ? 1 : -1, ln = Math.min(46, r * (6 + rnd(i, sd + 41) * 6)), P = limb(K, o.at(y), y, d, ln, o.rr(y) * 0.5, sd * 7 + i), nr = mix(rmin, rmax, rnd(i, sd + 42) ** 2 * (0.5 + 0.5 * cl((gy - y) / T * 1.4))); N.push([P[2][0], P[2][1] + nr * 0.1, nr, sd * 5 + i]); if (i % 3 !== 1) N.push([P[1][0], P[1][1], nr * 0.5, sd * 9 + i]); } }); for (const [a, b, nr, q] of N) nestSide(K.sub(a, b), nr, q, b < eye ? 1 : 0); });
    const X = (u) => u * f.w / 2, L2 = wide ? [[X(-0.8), 1.9, 3], [X(-0.6), 1.6, 7], [X(-0.24), 2, 11], [X(-0.06), 1.6, 13], [X(0.24), 1.8, 15], [X(0.46), 1.6, 19], [X(0.84), 1.9, 23]] : [[X(-0.6), 1.8, 3], [X(-0.06), 1.9, 11], [X(0.4), 1.6, 19]], L3 = wide ? [[X(-0.9), 3.9, 31], [X(-0.4), 3.3, 35], [X(0.1), 3, 43], [X(0.66), 4.2, 39]] : [[X(-0.74), 3.4, 31], [X(0.66), 3.8, 39]];
    const mid = lay(['206,226,190', '112,140,122', 0.5, 0.56], (K) => grove(K, L2.map(([x, r, s]) => [x, r, s, wide ? 11 : 13, 2, 7])));
    const near = lay(['190,212,176', '60,84,74', 0.16, 0.22], (K) => {
      const lm = (x, y, r, sd, d) => { const o = X(d); for (const q of [-0.5, 0.1, 0.6]) K.tube([[o + Math.sign(x - o) * 1.4, y + 26 + q * 20], [mix(o, x, 0.5), y + 10 + q * 6], [x + q * r, y - 1], [x + q * r * 1.5, y - r * 0.5]], [r * 0.075, r * 0.06, r * 0.045, r * 0.015], WBARK, { cast: true }); }, big = (x, y, r, sd) => nestSide(K.sub(x, y), r, sd, 1), BG = wide ? [[X(0.34), gy - T * 0.5, 36, 61, 0.66], [X(-0.62), gy - T * 0.8, 29, 65, -0.4]] : [[X(0.1), gy - T * 0.52, 27, 61, 0.66], [X(-0.3), gy - T * 0.83, 23, 65, -0.74]];
      BG.forEach((q) => lm(...q));
      grove(K, L3.map(([x, r, s], i) => [x, r, s, wide ? 7 : 9, 4, wide ? 13 : 11]));
      BG.forEach((q) => big(...q)); });
    // 足もと: こけの 山と、つもった 羽。茶わんほどの 巣が 一つ
    const gr = fine(nw, 70, (K0) => { const K = K0.sub(0, 0), g0 = K.poly([[-nw, -6], [-nw * 0.3, -11], [0, -8], [nw * 0.26, -12], [nw, -5], [nw, 60], [-nw, 60]], GMOSS, { bias: 0.02, n: [0, -0.3] }, 5); void g0; for (let i = 0; i < (wide ? 620 : 340); i++) { const x = mix(-nw / 2, nw / 2, rnd(i, 200)), q = i / (wide ? 620 : 340), y = mix(-9, 34, q ** 1.2), z = mix(0.6, 2, q); if (i % 5) for (let k = 0; k < 3; k++) { const a = -2.5 + k * 0.7 + rnd(i, 201 + k) * 0.5, l = (2 + rnd(i, 204 + k) * 2) * z; K.tube([[x, y], [x + cos(a) * l * 0.6, y + sin(a) * l * 0.7], [x + cos(a) * l * 1.2, y + sin(a) * l]], [1.1 * z, 0.8 * z, 0.3], GMOSS, { cast: false, ol: k ? 'none' : 'soft', bias: (rnd(i, 209) - 0.5) * 0.4 + 0.05 }); } else { const T2 = K.sub(x, y, (rnd(i, 210) - 0.5) * 1.3 + (i % 2 ? Math.PI : 0), 0.5 * z), v = T2.poly([[-8, 1], [-3, -2.2], [4, -2.4], [9, 0, 1], [3, 1.8], [-4, 2]], DOWN, { cast: true, bias: (rnd(i, 211) - 0.5) * 0.24 }, 4); T2.crease([[-8, 0.6], [0, 0], [7, 0]], 0.5, -0.3, [v]); } } });
    const low = fine(110, 40, (K) => { K.tube([[56, 12], [16, 7], [-6, 9], [-26, 4]], [2.6, 2.1, 1.4, 0.4], WBARK, { cast: true }); K.tube([[-4, 9], [-12, 1], [-15, -7]], [1.1, 0.7, 0.2], WBARK, { cast: true }); nestSide(K.sub(4, 8), 9, 71, 0); });
    const far = makeFar(f, T, gy, topY, nw, span, my);
    const pan = (s) => sm(0.3, 6.7, s) * (T - f.h + (wide ? 26 : 40));
    return { paint() {}, tick(g, s) {
      const p = pan(s), at = (c, k) => g.drawImage(c, -c.width / 8, my + p * k - c.height / 8 + (1 - k) * 0, c.width / 4, c.height / 4);
      const v = p / (T - f.h + 30); box(g, f, lin(g, 0, f.y0, 0, f.y1, [0, css(mixC3([150, 176, 146], [224, 238, 200], v))], [0.6, css(mixC3([104, 132, 112], [186, 212, 170], v))], [1, css(mixC3([66, 90, 80], [142, 172, 142], v))]));
      glow(g, wide ? 26 : 8, f.y0 - 30 + p * 0.34, wide ? 150 : 110, '240,250,214', 0.5 + 0.3 * v); at(far, 0.72); 
      g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 4; i++) { const x = mix(f.x0, f.x1, 0.14 + i * 0.26) + sin(s * 0.2 + i) * 3; pgl(g, [[x, f.y0], [x + 14, f.y0], [x - 8, f.y1], [x - 34, f.y1]], `rgba(228,244,200,${0.1 + 0.03 * sin(s * 0.6 + i * 2)})`); } g.restore();
      at(mid, 0.86); at(near, 1); if (p < 90) { g.drawImage(gr, -gr.width / 8, gy + p * 1.04 - 8, gr.width / 4, gr.height / 4); put(g, low, f.x1 - (wide ? 40 : 24), gy - (wide ? 8 : 12) + p * 1.1); }
      g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 16; i++) { const y = f.y0 + ((rnd(i, 60) * f.h + s * (1.4 + rnd(i, 61))) % f.h), x = mix(f.x0, f.x1, rnd(i, 62)) + sin(s * 0.5 + i) * 4; g.fillStyle = `rgba(244,252,226,${0.3 + 0.3 * sin(s + i)})`; g.fillRect(x, y, 0.6, 0.6); } g.restore();
      g.save(); g.globalCompositeOperation = 'soft-light'; box(g, f, 'rgba(206,232,178,0.25)'); g.restore(); vig(g, f, '20,34,32', 0.5, 0.6);
    } };
  });
}
const css = (c, a = 1) => `rgba(${c.map(Math.round).join()},${a})`, mixC3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), pgl = (g, P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); };
// 遠くの 木と、星の 数ほどの 小さな 巣
function makeFar(f, T, gy, topY, nw, span, my) {
  const c = makeCanvas(Math.round(nw * 4), Math.round(span * 4)), g = c.getContext('2d'); g.setTransform(4, 0, 0, 4, nw * 2, span * 2 - my * 4); g.lineCap = 'round';
  for (const [n, w, a, col, dk, nr] of [[f.wide ? 34 : 17, 0.6, 0.55, '222,234,208', '116,140,118', 1.1], [f.wide ? 20 : 10, 1.1, 0.8, '230,238,220', '96,116,96', 1.9]]) for (let i = 0; i < n; i++) {
    const x = -nw / 2 + (i + rnd(i, w * 90)) / n * nw, sw = (y) => x + sin(y * 0.02 + i) * w * 2; g.strokeStyle = `rgba(${dk},${a})`; g.lineWidth = w * 1.5; g.beginPath(); for (let y = gy + 12; y > topY - 20; y -= 8) g.lineTo(sw(y) + w * 0.3, y); g.stroke(); g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = w; g.beginPath(); for (let y = gy + 12; y > topY - 20; y -= 8) g.lineTo(sw(y), y); g.stroke();
    for (let y = gy - 14 - rnd(i, 301) * 10, k = 0; y > topY - 20; y -= (w > 1 ? 8 : 5) * (0.6 + rnd(k, i + 9)), k++) { const d = rnd(k, i + 302) < 0.5 ? -1 : 1, L = w * (8 + rnd(k, i + 303) * 9), X = sw(y) + d * L * 0.74, Y = y - L * 0.22, r = nr * (0.6 + rnd(k, i + 304) ** 2 * 1.5); g.strokeStyle = `rgba(${col},${a})`; g.lineWidth = w * 0.42; g.beginPath(); g.moveTo(sw(y), y); g.quadraticCurveTo(sw(y) + d * L * 0.5, y, sw(y) + d * L, y - L * 0.36); g.stroke(); g.fillStyle = `rgba(${dk},${Math.min(1, a * 1.3)})`; g.beginPath(); g.ellipse(X, Y - r * 0.3, r, r * 0.72, 0, 0, Math.PI); g.fill(); g.strokeStyle = `rgba(${col},${a * 0.9})`; g.lineWidth = Math.max(0.24, r * 0.16); g.beginPath(); g.moveTo(X - r * 1.05, Y - r * 0.34); g.lineTo(X + r * 1.05, Y - r * 0.3); g.stroke(); } }
  return c;
}
