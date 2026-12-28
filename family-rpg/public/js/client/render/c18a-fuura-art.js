// 第6部 第1章 第1幕の 大鳥フウラ c18a_fuura（地上の すがた。体の 部品は fuura-art.js ＝ 空の 絵と おなじ 鳥）
//   （そのまま）立つ・_land 降りる・_rest たたんで 休む・_leg 足を 上げて 見せる・_east ふり返って 見る（体は 左、顔は 右）・_mast 帆柱に とまる（_perch … 柱なし）・_neck 首を のばす
//   _out … 外を 向く（体は 後ろ姿、顔は 画面の 右上。むきは どれでも おなじ）・_mastout … 帆柱の 上で 外を 向く
//   うしろに 足せる もの: _nuno 足に 帆布の 切れはし・_ara 羽の 乱れ（例 c18a_fuura_rest_nuno_ara）
import { renderNpc } from './c15-buddy-art.js';
import { M6 } from './mon-fine-kit.js';
import { kit, FM, PLUMES, plume, tails, headSide, neck, pendant, leg, bodySide, folded, spread, standSide, standFront, standBack } from './fuura-art.js';

const so = (r, l) => M6(r, l, [-0.48, -0.16, 0.18, 0.54, 0.88]);
const SAIL = so(['#6e6656', '#8e866e', '#b0a888', '#d0c8aa', '#e8e0c6', '#fffaec'], '#3c363a'), WOOD = so(['#4c3a30', '#685042', '#886c54', '#a88c6c', '#c8b08c', '#e8d8b8'], '#2a1e1c'), ROPE = so(['#7c6848', '#9c865c', '#bca678', '#d8c498', '#eedcb8', '#fff6dc'], '#40321f');

// 足に からまった 古い 帆布の 切れはし（ふちは ほつれ、こまかい 返しぬいが 残る）
function rag(K, x, y, w, a = 0, s = 1.3) {
  const T = K.sub(x, y, a, s), id = T.poly([[0.4, -1.4], [4, -2.4 + w * 0.4], [8.4, -1 + w * 0.8, 1], [7.6, 1 + w * 0.7, 1], [9.6, 3 + w * 0.8, 1], [7, 4 + w * 0.6, 1], [6.8, 6 + w * 0.6, 1], [3, 4.6], [0.6, 2.4]], SAIL, { cast: false }, 3);
  T.crease([[1, 0], [4, 1], [7, 0.6 + w * 0.7]], 0.6, -0.34, [id]); for (let i = 0; i < 6; i++) T.ink([[1.6 + i * 1.05, 2.4 + i * 0.3], [2.2 + i * 1.05, 2.65 + i * 0.3]], 2, '#4a6a88', 0); for (const [p, q] of [[8.4, -1], [9.6, 3], [6.8, 6]]) T.ink([[p, q + w * 0.7], [p + 1.5, q + 0.5 + w]], 2, '#d8d0b4', 0);
  for (const q of [-1.2, 0.1, 1.3]) T.tube([[-1.7, q + 0.4], [0, q + 0.8], [1.8, q - 0.2]], 0.74, SAIL, { cast: false });
}
const stray = (K, l) => { for (const [x, y, a, m, s = 1] of l) { const T = K.sub(x, y, a, s * 1.3), id = T.poly([[-4, 0, 1], [-1, -1.3], [3, -1.1], [4.6, 0, 1], [3, 1.1], [-1, 1.2]], m, { cast: false }, 3); T.crease([[-4, 0], [4, 0]], 0.3, -0.4, [id]); } };
const side = (K, S, o = {}) => { standSide(K, S, o); if (S.nuno && !o.leg) rag(K, -1.6, -6, S.w, 0); };
const ragF = (K, S) => { if (S.nuno) rag(K, 8, -7, S.w, 0.1); };
const pick = (K, v, S, a = {}, b = {}) => { if (v === 's') side(K, S, a); else { (v === 'f' ? standFront : standBack)(K, S, b); ragF(K, S); } };
const { sin } = Math;

// 降りる: 体を 起こし、つばさで 風を おさえ、足を 前へ
function land(K, v, S) {
  const w = S.w, up = w > 0, G = K.sub(0, up ? -4 : -9), M = { ...S, mess: 1 };
  if (v !== 's') { for (const d of [-1, 1]) spread(G, [d * 11, -52], up ? -0.26 : -0.74, 74, d, { sw: 1.5, bend: up ? 0.44 : 0.24, mess: 1 }); (v === 'f' ? standFront : standBack)(G, M, { noWing: 1 }); ragF(G, S); } else {
    spread(G, [-4, -58], up ? -0.72 : -1.2, 68, 1, { far: 1, sw: 1.2, bend: up ? 0.4 : 0.2 }); [[26, 4], [20, 10], [31, -2], [15, 14], [35, -8]].forEach(([x, y], i) => plume(G, [[20, -34], [32, -26 + y * 0.2], [44 + x * 0.3, -16 + y * 0.2], [50 + x, -8 + y * 0.6 + sin(i + w)]], PLUMES[i], 2));
    leg(G, [4, -26], [-10, 0], { side: 1, far: 1, k: [2, -12], t: 0.2 }); leg(G, [-3, -27], [-19, -2], { side: 1, k: [-7, -13], t: 0.3 }); if (S.nuno) rag(G, -16, -8, w, -0.3); bodySide(G.sub(0, -45, 0.62), M);
    neck(G, [[-13, -57], [-23, -66], [-28, -76], [-31, -86]], 9.4); pendant(G, [-26, -66], [-24.6, -56], [-9, -63]); headSide(G.sub(-34, -89, 0.1), { ...M, lid: 0.36 }); spread(G, [-6, -56], up ? -0.46 : -1, 74, 1, { sw: 1.25, bend: up ? 0.4 : 0.2, mess: 1 });
  }
  stray(K, up ? [[-52, -26, 0.6, FM.sky], [60, -20, -0.4, FM.teal, 0.9], [-40, -104, 0.9, FM.W, 0.9]] : [[-54, -40, 0.2, FM.sky], [63, -36, 0.3, FM.teal, 0.9], [-43, -114, 0.5, FM.W, 0.9]]);
}
// たたんで 休む: 腹を つけて すわり、首を たたみ、目を とじる
const REST = [[[28, -14], [44, -9], [62, -4], [84, -2]], [[28, -13], [42, -7], [56, -2.4], [74, -1.6]], [[28, -15], [48, -12], [66, -7], [87, -6]], [[27, -12], [38, -6], [50, -2], [66, -1]], [[28, -16], [50, -14], [68, -11], [84, -10]]];
function rest(K, v, S) {
  const b = S.w * 0.4, M = { ...S, shut: 1, lid: 0.5 }; if (v !== 's') { const G = K.sub(0, 16); (v === 'f' ? standFront : standBack)(G, M, { low: 1, hy: -70 + b }); if (S.nuno) { leg(K, [7, -5], [9, -1], { k: [8, -5], tw: 3 }); rag(K, 8, -8, S.w, 0.1); } return; }
  const T = K.sub(2, -16.4 + b * 0.3, 0.07); tails(K, REST, S.w); folded(T.sub(-14, -6, 0.02), { ...M, far: 1 }); leg(K, [-10, -5], [-26, -0.6], { side: 1, k: [-14, -3], tw: 4 }); bodySide(T, M); if (S.nuno) rag(K, -22, -7, S.w, 0);
  neck(K, [[-18, -23], [-31, -26], [-38, -37 + b], [-31, -47 + b], [-24, -45 + b]], 9); pendant(K, [-31, -34], [-31, -22], [-15, -29]); headSide(K.sub(-25, -42 + b, -0.32), M); folded(T.sub(-13, -4, 0.03, 1.04), M);
}
// 帆柱に とまる: 帆げたを つかみ、かざり羽が 下へ たれる
const HANG = [[[27, -31], [38, -16], [46, 4], [52, 30]], [[26, -30], [34, -12], [40, 10], [42, 33]], [[28, -32], [42, -20], [53, -2], [62, 22]], [[25, -29], [30, -8], [33, 12], [33, 28]], [[28, -33], [46, -24], [60, -8], [71, 14]]];
function mast(K, v, S, pole, out) {
  const Q = K.sub(0, -36), y = S.w * 0.3;
  const wood = () => { if (!pole) return; Q.tube([[17, 38], [17, -40], [17, -74]], [4.4, 3.8, 3], WOOD); Q.ball(17, -75, 3.6, 2.6, FM.gold); for (const u of [18, 21, -40, -43]) Q.tube([[12.8, u], [17, u + 1], [21.4, u - 0.4]], 0.9, ROPE, { cast: false }); };
  const yard = () => { if (!pole) return; Q.poly([[-52, 3.6], [-28, 8], [0, 6], [26, 9], [54, 4], [52, 0], [-50, 0]], SAIL, {}, 4); for (const x of [-40, -22, 4, 30, 45]) Q.tube([[x, -0.6], [x + 1.6, 4], [x + 0.6, 8]], 0.9, ROPE, { cast: false }); Q.tube([[-58, 2.6], [0, 1.8], [58, 2.6]], [2, 3, 2], WOOD); };
  if (v === 's') { wood(); HANG.forEach((p, i) => plume(Q, p.map(([a, b], k) => [a + (k > 1 ? sin(i + S.w) * 0.5 * k : 0), b]), PLUMES[i], 2.1)); yard(); standSide(Q, S, { noTail: 1, grip: 1 }); if (S.nuno) rag(Q, -1.6, -6, S.w, 0.2); return; }
  if (v === 'f') { wood(); standFront(Q, S, { hang: 1, grip: 1, hy: -84 + y, under: yard }); } else { wood(); yard(); standBack(Q, S, { hang: 1, grip: 1, hy: -84 + y, out }); } ragF(Q, S);
}

const V = (d) => (d === 'left' ? 's' : d === 'up' ? 'b' : 'f');
const ACT = {
  '': [[92, 57], (K, v, S) => pick(K, v, S)], land: [[106, 72], land], rest: [[92, 34], rest],
  leg: [[104, 48], (K, v, S) => { const h = S.w * 0.4; pick(K, v, S, { leg: (Q) => { leg(Q, [-6, -25], [-20, -9], { side: 1, k: [-10, -14], t: 0.1 }); if (S.nuno) rag(Q, -17.4, -15, S.w, 0); }, neck: [[-17, -50], [-28, -60], [-38, -62], [-44, -52 + h]], head: [-46, -47 + h, -0.62], pend: [[-29, -60], [-26, -49], [-13, -56]] }); }],
  // 体は 左、顔は 右（東）。首が かるく ゆれる
  east: [[92, 57], (K, v, S) => { const h = S.w * 1.1; pick(K, v, S, { flip: 1, neck: [[-17, -50], [-29, -59], [-32, -72], [-24, -83], [-14 + h, -88]], head: [-11 + h, -90, 0.06] }, { hx: h }); }],
  neck: [[92, 66], (K, v, S) => { const h = S.w * 0.5; pick(K, v, { ...S, lid: 0.16 }, { neck: [[-17, -50], [-28, -63], [-32, -80], [-35, -101 + h]], head: [-38, -104 + h, 0.12], pend: [[-30, -60], [-27, -50], [-13, -56]] }, { hy: -102 + h }); }],
  mast: [[92, 78], (K, v, S) => mast(K, v, S, 1)], perch: [[92, 78], (K, v, S) => mast(K, v, S, 0)],
  out: [[62, 57], (K, v, S) => pick(K, 'b', S, {}, { out: 1, hy: -85 + S.w * 0.3 })], mastout: [[76, 78], (K, v, S) => mast(K, 'b', S, 1, 1)],
};
const memo = new Map();
export function paintC18aFuura(kind, dir, f) {
  if (!kind.startsWith('c18a_fuura')) return null; const l = kind.slice(11).split('_').filter(Boolean), act = l.find((x) => ACT[x]) || '', S = { w: f % 2 ? 1 : -1, nuno: l.includes('nuno'), mess: l.includes('ara') };
  if (l.some((x) => x !== act && x !== 'nuno' && x !== 'ara')) return null; const key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) };
  const [size, fn] = ACT[act], d = dir === 'right' ? 'left' : dir, p = renderNpc(size, 2, (cv, F) => fn(kit(cv, F), V(d), S)), q = dir === 'right' && !/out/.test(act) ? p.flipX() : p; if (memo.size > 24) memo.clear(); memo.set(key, q); return { done: q };
}
export const C18A_FUURA = Object.keys(ACT).flatMap((a) => ['', 'nuno', 'nuno_ara'].map((m) => ['c18a_fuura', a, m].filter(Boolean).join('_')));
