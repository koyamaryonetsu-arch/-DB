// 第154回 第5部 第1章 第4幕: 乗り物「相棒」（大きく なった 三本角の子の 背中に 乗って 走る）
//   c15_buddy_ride（赤い くら）・c15_buddy_ride_ao（青）・c15_buddy_ride_mi（緑）。くびまきも くらと おなじ 色
//   c15_buddy_run_5・c15_buddy_ride_5・_ao_5・_mi_5（第158回）… 相棒が 5段めに 育った あとの 絵。頭だけ ちがう（角の ふし・えりの とげ・目の 上の ほね）。体・くら・乗る 人の 場所は おなじ。grownRide が 切りかえる
//   頭・色は 相棒の 絵（c15-buddy-art.js）の ものを そのまま つかう ＝ 種類（KIND）を かえると こちらも かわる
//   走る 1まわり（6コマ）: まえ足 2本 → うしろ足 2本 の はや足。足さきは step()、ひざは knee()
import { step, knee, cloth6, wave, mix, TAU } from './vehicle-fine-kit.js';
import { at } from './mon-fine-kit.js';
import { kit, KINDS, KIND, STAGES, LEAF } from './c15-buddy-art.js';

const Z = 2.25, G0 = 85, H0 = 89, W = { side: 104, front: 64, back: 64 }; // Z … 1の 大きさ（マス）、G0 … じめん
const L = 8, D = KINDS[KIND], st4 = { ...STAGES[4], horn: 2, eye: 0.8 }, st5 = { ...STAGES[5], horn: 2.36, eye: 0.78 }, st6 = { ...STAGES[6], horn: 2.66, eye: 0.7 };
const CLOTH = { red: ['#d8323e', '#ffd05a'], blue: ['#2f6fd0', '#ffe28a'], green: ['#2f9a58', '#fff0c0'] };
const hide = cloth6('#a8643a'), hideD = cloth6('#7a4428'), gold = cloth6('#f4c04a');
const bobOf = (S) => -(0.5 - 0.5 * Math.cos(S.t * TAU * 2)) * 0.8; // 1まわりに 2回 はねる
const X = (x) => (x > 0 ? x * (1 + L * 0.042) : x);

// 走る 足。hip … ももの ねもと、foot … 足の うら、l … 長さ
function runLeg(G, hip, foot, m, l, b, bias = 0) {
  const up = Math.min(1, -foot[1] / 5), a = up * 0.7, ank = [foot[0] + 0.4 + up * 1.4, foot[1] - 2.8], kn = knee(hip, ank, l[0], l[1], b);
  G.tube([hip, [mix(hip[0], kn[0], 0.55), mix(hip[1], kn[1], 0.55)], kn, ank], [5.6, 5, 4, 3.5], m, { root: true, bias });
  const Q = G.sub(foot[0], foot[1], a * (b < 0 ? 1 : 0.8));
  Q.poly([[-4.6, 0], [-4.7, -2.4], [-2.6, -4.4], [2.2, -4.4], [3.7, -2.2], [3.5, 0]], m, { ol: 'soft', cast: false, bias });
  for (const k of [-3.5, -1.2, 1.1]) Q.ball(k, -1, 1.2, 1.15, D.toe, { ol: 'line', cast: false });
}
// 足あとの しるし（三本ゆび）
const print = (K, x, y, r, m, clip) => { K.ball(x, y + r * 0.4, r * 0.66, r * 0.56, m, { ol: 'none', clip, cast: false }); for (const [a, b] of [[-0.8, -0.5], [0, -0.86], [0.8, -0.5]]) K.ball(x + a * r, y + b * r, r * 0.3, r * 0.42, m, { ol: 'none', clip, cast: false }); };

function make(color, grown) {
  const st = grown ? (grown === 6 ? st6 : st5) : st4;
  const bare = !color, [c0, c1] = CLOTH[color || 'red'], pad = cloth6(c0), trim = cloth6(c1), scarf = pad;
  // くら: しき布・足あとの しるし・はらおび・すわる ところ
  const saddle = (K, S, id) => {
    K.poly([[2.4, -9], [4.6, -9], [4.8, -3], [3, -3]], hideD, { ol: 'soft', clip: id, cast: false }, 0);
    const P = [[-4.6, -23.4], [3, -24.4], [11, -23], [12, -16], [10.8, -10.4], [3.6, -9], [-3.6, -10.4], [-5.2, -16]], pid = K.poly(P, pad, { cx: 0.5, cy: 0.5 }, 4);
    K.tube([[-5, -14], [-3.8, -11.4], [3.6, -10], [10.6, -11.4], [11.8, -14]], 0.62, trim, { ol: 'soft', clip: pid, cast: false }); print(K, 3.6, -15, 2.7, trim, pid);
    for (let i = 0; i < 5; i++) { const x = -2.8 + i * 3.2, y = -9 - Math.abs(i - 2) ** 2 * 0.3; K.tube([[x, y - 0.4], [x + 0.3 + wave(S.t, i * 0.1) * 0.4, y + 1.8]], [0.7, 0.4], trim, { ol: 'soft', cast: false }); }
    const sid = K.poly([[-4.4, -25.6], [-3.6, -27.2], [-1.8, -25.4], [3, -24.8], [8, -25.6], [10.4, -28], [11.8, -27], [11, -22.8], [6, -21.4], [-1.6, -21.6], [-4.6, -23]], hide, { n: 'sphere' }); K.crease([[-3, -23.4], [3, -22.8], [9, -23.8]], 0.3, -0.4, [sid]);
    K.ball(-3.9, -27.4, 1.1, 1, gold, { ol: 'line', cast: false });
  };
  const side = (cv, l, S) => {
    const G = kit(cv, at(43, 50, 0, Z)), b = bobOf(S), K = G.sub(2, b - L, wave(S.t, 0.1) * 0.022), hs = st.head;
    const leg = (p, x, hx, hy, m, bend, bias) => { const f = step(S.t, p, 13, 5.4, 0.42); runLeg(G, [hx, hy + b], [x + f[0], f[1]], m, bend < 0 ? [6.6, 7.4] : [7, 7.4], bend, bias); };
    if (l === 'back') {
      const w = wave(S.t * 2 % 1, -0.2), Q = K.sub(X(14) - 14, 0);
      Q.tube([[12, -13], [19, -13.6], [24, -16 + w], [28, -20 + w * 1.7]], [5.4, 3.8, 2.4, 1.2], D.skin, { root: true });
      Q.lock([27.4, -18.6 + w * 1.7], [30.4, -20.4 + w], [33, -18.6 + w * 2], 1.7, LEAF); Q.lock([27.6, -19 + w * 1.7], [28, -23.6 + w], [31, -25.4 + w], 1.7, LEAF);
      leg(0.12, X(13), X(12.4), -16, D.far, -1, -0.1); leg(0.62, -3.6, -2.6, -15, D.far, -1, -0.1);
      return;
    }
    const xs = (q) => q.map(([x, y]) => [X(x), y]);
    const id = K.poly(xs([[-9.4 - L * 0.24, -17], [-6, -22.4], [1, -23.4], [9, -21.6], [15.6, -16.6], [17, -10], [13.4, -6.4], [4, -4.6], [-5, -4], [-11, -9.6]]), D.skin, { sph: [2.4, -14.6, 16, 11] }, 5);
    K.poly(xs([[-13, -9.6], [-5, -8], [4, -7], [13, -8.4], [18, -9], [14, 0], [-10, 0]]), D.belly, { ol: 'none', clip: id, cast: false, bias: -0.02 });
    for (const [x, y, r] of [[13.4, -16.4, 1.8], [15, -12.8, 1.3], [11.8, -13, 1.2], [-6, -18.6, 1.6]]) K.ball(X(x), y, r, r * 0.8, D.spot, { ol: 'none', clip: id, cast: false, bulge: 0.35 });
    for (let i = 0; i < 2; i++) K.lock([X(11.4 + i * 2.6), -20.4 + i * 1.8], [X(12.2 + i * 2.8), -22.8 + i * 1.8], [X(14 + i * 2.8), -23.6 + i * 2], 1.6, LEAF);
    if (bare) { for (let i = 0; i < 3; i++) K.lock([X(-1.4 + i * 4.4), -22.6 + i * 0.3], [X(-0.6 + i * 4.4), -25 + i * 0.4], [X(1.4 + i * 4.6), -26.6 + i * 0.6], 1.6, LEAF); for (const [x, y, r] of [[1, -20, 2.4], [6.6, -19.4, 2.1], [3.6, -15.6, 1.4], [8.6, -14.6, 1.2]]) K.ball(X(x), y, r, r * 0.8, D.spot, { ol: 'none', clip: id, cast: false, bulge: 0.35 }); } else saddle(K, S, id);
    leg(0, X(10.6), X(10), -14, D.skin, -1, 0); leg(0.5, -6, -5, -13.4, D.skin, -1, 0);
    // くびまき → 頭
    const u = wave(S.t * 2 % 1, 0.15);
    if (!bare) {
    K.tube([[-1.6, -21], [2.6, -21.4 + u], [6.6, -19.4 - u], [10.4, -20.6 + u * 1.4]], [1.2, 1.9, 1.8, 0.7], scarf, { cast: false }); K.tube([[-1.4, -20], [2, -18.6 + u * 0.8], [5.4, -17 - u * 0.8], [8, -17.6 + u]], [1.2, 1.6, 1.4, 0.6], scarf, { cast: false, bias: -0.08 });
    K.tube([[-9.6, -8.6], [-5, -11.6], [-2.4, -17], [-2, -22]], [2, 2.5, 2.4, 1.8], scarf); K.ball(-1.8, -20.6, 1.7, 1.6, scarf, { ol: 'line', cast: false });
    }
    const n = wave(S.t * 2 % 1, 0.3), H = K.sub(-11.8, -18.6 + n * 0.5, 0.06 + n * 0.035, hs * 1.04);
    D.side(H, { shut: S.shut, mood: '', act: 'joy', open: 0.34 + n * 0.1, eye: st.eye }, st);
  };
  const face = (cv, l, S, back) => { // 前・うしろ
    const cx = 32, G = kit(cv, at(cx, 50, 0, Z)), b = bobOf(S), sw = wave(S.t) * 0.5, K = G.sub(sw * 0.5, b - L, wave(S.t) * 0.02), n = wave(S.t * 2 % 1, 0.3), w = wave(S.t);
    const leg = (p, x, h, m, bias) => { const f = step(S.t, p, 13, 5.4, 0.42), z = (back ? 1 : -1) * f[0] * 0.13, y = f[1] + z - (bias ? 1 : 0); G.tube([[x * 0.92, -h + b], [x, (-h + b + y) / 2], [x, y - 2.4]], [5, 4.3, 3.6], m, { root: true, bias }); const Q = G.sub(x, y); Q.poly([[-4, 0], [-4.2, -2.4], [-2.4, -4.2], [2.4, -4.2], [4.2, -2.4], [4, 0]], m, { ol: 'soft', cast: false, bias }); if (!back || !bias) for (const k of [-2.6, 0, 2.6]) Q.ball(k, -1, 1.2, 1.1, D.toe, { ol: 'line', cast: false }); };
    const collar = () => { if (!bare) K.tube([[-8.4, -20], [-4, -17.6], [0, -17], [4, -17.6], [8.4, -20]], [1.7, 2.2, 2.4, 2.2, 1.7], scarf); };
    if (!back) {
      if (l === 'back') {
        K.tube([[6, -14], [12, -14], [16.4 + w, -19], [17 + w * 1.6, -24]], [4, 3, 2, 1.1], D.far, { root: true }); K.lock([17 + w * 1.6, -23], [20 + w, -25], [22 + w, -24.8], 1.5, LEAF); K.lock([17 + w * 1.6, -23], [16 + w, -27], [18 + w, -29], 1.5, LEAF);
        for (const d of [-1, 1]) leg(d < 0 ? 0 : 0.12, d * 7.8, 13, D.far, -0.12);
        if (!bare) K.poly([[-6.4, -24], [-5.6, -28], [0, -29], [5.6, -28], [6.4, -24]], hideD); return;
      }
      if (!bare) for (const d of [-1, 1]) K.poly([[d * 5, -22.4], [d * 11.4, -19.4], [d * 14, -13], [d * 13.6, -7.6], [d * 9, -7]], pad, {}, 4);
      const id = K.poly([[0, -22.6], [7, -21.6], [11.6, -14], [11, -7.6], [6, -3.4], [0, -2.8], [-6, -3.4], [-11, -7.6], [-11.6, -14], [-7, -21.6]], D.skin, { sph: [-1, -13.4, 12, 11] }); K.ball(0, -7, 6.8, 7, D.belly, { ol: 'none', clip: id, cast: false });
      leg(0.5, -5.4, 13, D.skin, 0); leg(0.62, 5.4, 13, D.skin, 0); collar();
      D.front(K.sub(0, -13.4 + n * 0.6, 0, st.head * 1.06), { shut: S.shut, mood: '', act: 'joy', open: 0, eye: st.eye }, st);
      return;
    }
    if (l === 'back') { for (const d of [-1, 1]) leg(d < 0 ? 0.5 : 0.62, d * 5.4, 13, D.far, -0.12); D.back(K.sub(0, -25 + n * 0.5 + 3.6, 0, st.head * 1.1), { act: '', mood: '' }, { ...st, horn: 1.4 }); collar(); return; }
    for (const d of [-1, 1]) leg(d < 0 ? 0 : 0.12, d * 7, 13, D.skin, 0);
    const id = K.poly([[0, -21.6], [7.4, -20.6], [12.4, -13.4], [11.8, -6.4], [6.4, -3], [0, -2.4], [-6.4, -3], [-11.8, -6.4], [-12.4, -13.4], [-7.4, -20.6]], D.skin, { sph: [-1, -13, 13, 11] });
    for (const [x, y, r] of [[-6.4, -9.6, 1.7], [6.6, -8.6, 1.6], [3, -5.8, 1.2], [-3.4, -6, 1.1]]) K.ball(x, y, r, r * 0.8, D.spot, { ol: 'none', clip: id, cast: false, bulge: 0.35 });
    if (!bare) { const pid = K.poly([[-7, -22.4], [0, -23.4], [7, -22.4], [12.6, -16], [13.4, -9.4], [9.6, -9], [6, -12.6], [0, -13.6], [-6, -12.6], [-9.6, -9], [-13.4, -9.4], [-12.6, -16]], pad, { cy: 0.3 }, 4); K.tube([[-13, -10.6], [-9.6, -10.6], [-6, -14], [0, -15], [6, -14], [9.6, -10.6], [13, -10.6]], 0.6, trim, { ol: 'soft', clip: pid, cast: false });
    K.poly([[-6.6, -22], [-6, -26.4], [0, -27.8], [6, -26.4], [6.6, -22], [0, -20.8]], hide, { n: 'sphere' }); print(K, 0, -24, 2, trim); } else for (let i = 0; i < 3; i++) K.lock([-0.9, -10.6 - i * 3.8], [0, -13.4 - i * 3.8], [0.6, -15.4 - i * 3.8], 1.7, LEAF);
    K.tube([[0, -10], [w * 1.6, -7.4], [w * 4.4, -6], [w * 8, -8.4]], [4.4, 3.4, 2.4, 1.3], D.skin); K.lock([w * 7.4, -8], [w * 10, -11], [w * 12, -11.4], 1.6, LEAF); K.lock([w * 7.4, -8], [w * 10, -7.6], [w * 12.4, -7], 1.5, LEAF);
  };
  return {
    dim: [150, 110], off: [0, G0 - 50], ms: 78, size: (v) => [W[v], H0], hopY: (S) => bobOf(S) * Z, crop: () => 40,
    paint(cv, v, l, S) { if (v === 'side') side(cv, l, S); else face(cv, l, S, v === 'back'); },
    fx(g, v, S, l) {
      if (l !== 'under') return;
      const c = v === 'side' ? 52 : 32; g.ell(c, 50, v === 'side' ? 42 : 27, 3, '#1a1440', 0.2, true);
      for (let i = 0; i < 4; i++) { const p = (S.t + i / 4) % 1, x = v === 'side' ? 74 + i * 5 + p * 14 : c + (i % 2 ? 1 : -1) * (16 + p * 9 + i); g.ell(x, 48.6 - p * 7, 1.6 + p * 3.4, 1.4 + p * 2.6, '#f0e2c0', 0.5 * (1 - p)); }
    },
  };
}
// c15_buddy_run … くらの ない 相棒が 走る（台本の 役者 'ride:c15_buddy_run'。field.js の actorSprite）
export const BUDDY_RIDES = { c15_buddy_run: make(null), c15_buddy_ride: make('red'), c15_buddy_ride_ao: make('blue'), c15_buddy_ride_mi: make('green'), c15_buddy_run_5: make(null, true), c15_buddy_ride_5: make('red', true), c15_buddy_ride_ao_5: make('blue', true), c15_buddy_ride_mi_5: make('green', true), c15_buddy_run_6: make(null, 6), c15_buddy_ride_6: make('red', 6), c15_buddy_ride_ao_6: make('blue', 6), c15_buddy_ride_mi_6: make('green', 6) };
// 相棒の 段（buddyStage）に あう 絵の 名前。5段めは「_5」・6段め（第159回）は「_6」。ほかの 乗り物・4段めまでは そのまま
export const grownRide = (id, stage) => (stage >= 5 && typeof id === 'string' && id.startsWith('c15_buddy_') && Object.hasOwn(BUDDY_RIDES, `${id}_5`) ? `${id}_${stage >= 6 ? 6 : 5}` : id);
