// 第6部 第1章 第4幕の 鳥（地図の 上）※ ネタバレ注意。名前の 表は docs/part6-c18d-art.md
//   フウラ c18a_fuura に 足す 形: _aruku・_furi・_nobori・_eda・_kuwae・_kuwaru・_oku・_mawasu・_naku・_suwaru・_sotosu（c18a-fuura-art.js の ACT に つなぐ）
//   白い 大鳥 c18d_shiro（なし 目を とじて すわる・_me・_okosu・_hane・_oku・_mawasu・_soto・_hikuku。うしろに _eda）／ 小さな 1羽 c18d_ichiwa（なし・_tobu・_mawaru・_nemuru）
import { renderNpc } from './c15-buddy-art.js';
import { kit, FM, tails, headSide, neck, pendant, leg, bodySide, folded, plume, PLUMES, standSide, standFront, standBack } from './fuura-art.js';
import { fineMat, at } from './vehicle-fine-kit.js';
import { shiroSit, shiroFront, shiroBack, twig18 } from './c18d-bird.js';

const { sin, cos } = Math, so = (r, ln) => fineMat({ r, ln, th: [-0.46, -0.14, 0.2, 0.56, 0.9] });
export const WB18 = so(['#8a8c80', '#b2b5a6', '#d4d7c8', '#eceee2', '#fbfcf4', '#ffffff'], '#4a4a44');
const N0 = [[-17, -50], [-26, -60], [-27, -71], [-21, -80], [-20, -87]], N1 = [[-17, -50], [-32, -52], [-45, -44], [-50, -32], [-51, -22]], H0 = [-22, -89, 0], H1 = [-54, -16, -0.86];
const mixP = (A, B, t) => A.map((p, i) => p.map((v, k) => v + (B[i][k] - v) * t)), beak = (H, x = -12.8, y = 1.4) => { const c = cos(H[2]), n = sin(H[2]); return [H[0] + x * c - y * n, H[1] + x * n + y * c]; };
// 立つ 形（よこ・まえ・うしろ）。t … 首を 下げる 0〜1、eda … くちばしの 枝、step … あゆみ
function pose(K, v, S, o = {}) {
  const w = S.w, st = o.step ? w : 0, G = o.step ? K.sub(0, w > 0 ? -1.2 : 0, w * 0.012) : K, t = o.t || 0, M = { ...S, lid: S.lid ?? 0.24, open: o.open, ...(o.S || {}) };
  if (v === 's') {
    const H = o.head || mixP([H0], [H1], t)[0], N = o.neck || mixP(N0, N1, t); if (o.eda) twig18(K, ...beak(H, -21, 0.4), H[2] + 0.1, 28, WB18);
    return standSide(G, M, { neck: N, head: H, flip: o.flip, pend: t > 0.3 ? [[-30, -57], [-29, -44], [-13, -56]] : o.pend, legs: o.step ? (Q) => { const a = st > 0; leg(Q, [6, -22], [a ? 17 : -5, a ? -3 : 0], { side: 1, far: 1, t: a ? 0.4 : 0 }); leg(Q, [-3, -24], [a ? -13 : 9, a ? 0 : -3], { side: 1, t: a ? 0 : 0.4 }); } : undefined });
  }
  const hy = o.hy ?? (v === 'f' ? -84 + t * 34 : -84 + t * 24); (v === 'f' ? standFront : standBack)(G, M, { hy, hx: o.hx, ha: o.ha, step: st, out: o.out }); if (o.eda && v === 'f') twig18(G, 0, hy + 5.6, 0.06, 30, WB18); if (o.eda && v === 'b') twig18(G, 0, hy + 1, 0.06, 32, WB18);
}
// すわる（目は あけて いる）
const RT = [[[28, -14], [44, -9], [62, -4], [84, -2]], [[28, -13], [42, -7], [56, -2.4], [74, -1.6]], [[28, -15], [48, -12], [66, -7], [87, -6]], [[27, -12], [38, -6], [50, -2], [66, -1]], [[28, -16], [50, -14], [68, -11], [84, -10]]];
export function fuuraSuwaru(K, S) { const b = (S.w || 0) * 0.3, T = K.sub(2, -16.4 + b * 0.3, 0.07), M = { lid: 0.3, ...S }; tails(K, RT, S.w || 0); folded(T.sub(-14, -6, 0.02), { ...M, far: 1 }); bodySide(T, M); neck(K, [[-18, -23], [-30, -28], [-33, -40], [-28, -50 + b], [-26, -56 + b]], 9.2); pendant(K, [-32, -33], [-31, -21], [-16, -28]); headSide(K.sub(-28, -59 + b, 0), M); folded(T.sub(-13, -4, 0.03, 1.04), M); }
export const fuuraBackSit = (K, S = { w: 0 }, out = 1) => standBack(K.sub(0, 16), { lid: 0.24, ...S }, { low: 1, out, hy: -80 });
const sit = (K, v, S) => (v === 's' ? fuuraSuwaru(K, S) : v === 'b' ? fuuraBackSit(K, S, 0) : standFront(K.sub(0, 16), { ...S, lid: 0.26 }, { low: 1, hy: -80 + S.w * 0.3 }));
// くちばしと 足で 登る: よこは みきに つかまる、うしろは 上へ
function climb(K, v, S) {
  const u = S.w > 0 ? 1 : 0; if (v !== 's') { const G = K.sub(0, -20 - u * 5, S.w * 0.05); (v === 'f' ? standFront : standBack)(G, S, { hang: 1, grip: 1, hy: -88 - (1 - u) * 6, step: S.w }); return; }
  const G = K.sub(6, -30 - u * 8), T = G.sub(0, -14, 1.2); [[8, 34], [2, 30], [14, 40], [-2, 24], [18, 34]].forEach(([x, y], i) => plume(G, [[10, 8], [12 + x * 0.3, 18], [12 + x * 0.6, y - 6], [12 + x, y + sin(i + S.w)]], PLUMES[i], 2));
  folded(T.sub(-14, -6, 0), { ...S, far: 1 }); leg(G, [0, -2], [-24, u ? -12 : -2], { side: 1, far: 1, k: [-12, -2], t: 1.3, grip: 1 }); leg(G, [-1, -8], [-24, u ? 2 : -20], { side: 1, k: [-13, -11], t: 1.3, grip: 1 }); bodySide(T, S); const hy = u ? -62 : -76;
  neck(G, [[-6, -36], [-8, -48], [-9, hy + 8], [-10, hy + 2]], 9); pendant(G, [-13, -42], [-18, -31], [-4, -38]); headSide(G.sub(-12, hy, 0.24), { ...S, open: u ? 0 : 0.5, lid: 0.2 }); folded(T.sub(-13, -4, 0, 1.04), S);
}
// 白い 皮の 枝に 止まる
function onBranch(K, v, S, base) { K.tube(v === 's' ? [[-50, -33], [-14, -35], [22, -36], [56, -40]] : [[-54, -34], [0, -35.4], [54, -37]], [2.2, 3.6, 4.6], WB18); for (const x of [-34, -8, 30]) K.crease([[x, -38], [x + 1, -35], [x, -32]], 0.7, -0.4); base(K, v, S); }

export const FUURA18D = (mast) => ({
  aruku: [[92, 57], (K, v, S) => pose(K, v, S, { step: 1 })], furi: [[92, 57], (K, v, S) => { const h = S.w * 0.4; pose(K, v, S, { flip: 1, neck: [[-17, -50], [-29, -59], [-32, -72], [-24, -83], [-14 + h, -88]], head: [-11 + h, -90, 0.04], hx: v === 'b' ? 5 : h, out: v === 'b' }); }],
  nobori: [[92, 82], (K, v, S) => climb(K.sub(0, -10), v, S)], eda: [[92, 78], (K, v, S) => onBranch(K, v, S, (Q, a, s) => mast(Q, a, s, 0))], kuwae: [[92, 57], (K, v, S) => pose(K, v, S, { eda: 1, head: [H0[0], H0[1] + S.w * 0.3, 0] })], kuwaru: [[92, 57], (K, v, S) => pose(K, v, S, { eda: 1, step: 1 })],
  oku: [[92, 57], (K, v, S) => { const d = S.w > 0; if (d && v === 's') twig18(K, -74, -2, 0.1, 30, WB18); pose(K, v, S, d && v === 's' ? { t: 1, S: { lid: 0.34 } } : { eda: 1, t: d ? 1 : 0.55 }); }], mawasu: [[92, 57], (K, v, S) => { const u = S.w > 0; twig18(K, v === 's' ? -70 : 0, -2, u ? 0.16 : -0.3, 30, WB18); pose(K, v, S, { t: 1, S: { lid: 0.34 } }); }],
  naku: [[92, 66], (K, v, S) => { const u = S.w > 0; pose(K, v, S, { open: u ? 1.6 : 0.5, neck: [[-17, -50], [-27, -62], [-29, -76], [-26, -88], [-25, -95]], head: [-28, -99, u ? 0.72 : 0.6], hy: -96, pend: [[-29, -59], [-26, -49], [-13, -56]] }); }],
  suwaru: [[92, 46], sit], sotosu: [[62, 46], (K, v, S) => fuuraBackSit(K, S)],
});

// ───── 白い 大鳥 ─────  フウラの 1.5ばい
const SP = { '': ['sit', { shut: 1 }], me: ['me', { lid: 0.26 }], okosu: ['okosu', { lid: 0.12 }], hane: ['hane', { lid: 0.12 }], oku: ['oku', { lid: 0.34, look: [-0.4, 0.5] }], mawasu: ['oku', { lid: 0.34, look: [-0.4, 0.5] }], soto: ['soto', { lid: 0.24 }], hikuku: ['low', { lid: 0.5 }] }, KS = 1.5;
function shiro(K0, v, S) {
  const [p, o] = SP[S.act], K = K0.sub(v === 's' ? -14 : 0, 0, 0, KS), M = { ...o, w: S.w, pose: p, eda: S.eda }, tw = (x) => { const u = S.w > 0; twig18(K, x, -1, u ? 0.16 : -0.3, 26, WB18); twig18(K, x + 4, 1.4, 0.16, 28); };
  if (S.act === 'oku') M.lid = 0.3; if (S.act === 'mawasu') tw(v === 's' ? -77 : 0); if (S.act === 'oku' && S.w > 0) twig18(K, v === 's' ? -77 : 0, 0, 0.1, 28);
  (S.act === 'soto' ? shiroBack : v === 's' ? shiroSit : v === 'b' ? shiroBack : shiroFront)(K, S.act === 'oku' && S.w < 0 ? { ...M, pose: 'sit', eda: 1 } : M);
}
// ───── 小さな 1羽 ─────  羽は ぼろぼろ、足に こけ。鉄の 森の ロボットの 巣に いる 黄色い 鳥（c17a-robo-art.js の bird）と おなじ 色が、日に やけて うすい
const C1 = so(['#8c6a34', '#b08a42', '#d2ae5a', '#ead084', '#f8ecbc', '#fffbe8'], '#4a3420'), C2 = so(['#a8916a', '#c8b288', '#e4d2aa', '#f4e8cc', '#fdf8ea', '#ffffff'], '#5c4a32'), C3 = so(['#5e4630', '#7c5e3e', '#9c7a50', '#ba9a6a', '#d8c090', '#f2e4c0'], '#33241a'), BK = so(['#8c4a30', '#ac603c', '#cc8050', '#e4a474', '#f8cca4', '#ffe8cc'], '#44221a'), MS = so(['#2c4a34', '#3e6444', '#5a8456', '#7ca06c', '#a4c08c', '#d4e4b8'], '#1a2e22');
export function ichiwa(K, S = {}) {
  const p = S.pose || '', w = S.w || 0, D = p === 'tobu', Z = p === 'nemuru', eye = (x, y) => { if (S.shut || Z) K.ink([[x - 1.1, y], [x, y + 0.6], [x + 1.1, y - 0.1]], 2, '#262e34', 0); else { K.dot(x, y, 1, 1.1, '#1c2228'); K.dot(x - 0.4, y - 0.4, 0.4, 0.4, '#ffffff'); } };
  const fea = (a, b, r, m) => { K.poly([[a[0], a[1] - r], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - r * 1.1], [b[0], b[1], 1], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + r], [a[0], a[1] + r]], m, { cast: false, ol: 'soft' }, 3); };
  if (D) { // ゆれて 飛ぶ。かたほうの 羽は 先が 折れて いる
    const u = w > 0; for (const [d, L] of [[1, 15], [-1, 12]]) for (let i = 4; i >= 0; i--) { if (d > 0 && i === 2) continue; const a = (u ? -0.7 : 0.34) + i * 0.3 + (d < 0 ? 0.3 : 0), l = L - i * 1.4 - (i % 2 ? 2 : 0); fea([d * 3, -10], [d * (3 + cos(a) * l), -10 + sin(a) * l], 1.5, i % 2 ? C3 : C1); }
    for (const a of [1.3, 1.6, 1.9]) fea([0, -5], [cos(a) * 9, -5 + sin(a) * 9], 1.3, C3); K.ball(0, -9, 5.6, 5, C1, { sph: [-1.4, -11, 7, 6] }); K.ball(0, -7.4, 3.8, 3.2, C2, { cast: false, ol: 'none' }); K.ball(0, -14, 3.9, 3.6, C1); for (const d of [-1, 1]) eye(d * 1.7, -14.2); K.poly([[-0.9, -13], [0.9, -13], [0, -11, 1]], BK, { cast: false }); for (const [a, b] of [[-1.4, -2], [1.4, 2.4]]) { K.tube([[a, -4.6], [b, -1.8]], 0.5, BK); for (const u of [-1, 0, 1]) K.tube([[b, -1.9], [b + u * 0.8, -0.5]], [0.4, 0.25], BK, { cast: false }); K.ball(b, -2.2, 0.9, 0.8, MS, { cast: false, ol: 'soft' }); } K.lock([0.8, -16.8], [1.8, -17.8], [3, -18], 0.7, C1); K.lock([-2, -5.4], [-3, -4], [-3.2, -3], 0.8, C1); return; }
  const G = Z ? K.sub(0, 1.6) : K, hx = Z ? -4 : S.back ? 3.4 : -5, hy = Z ? -9.4 : -14.6 + w * 0.3; if (!Z) for (const x of [-1.6, 2]) { G.tube([[x, -4], [x - 0.6, -0.4]], 0.6, BK, { cast: false }); for (const [u, v] of [[-1.8, 0.1], [-0.9, 0.6], [0.7, 0.3]]) G.tube([[x - 0.6, -0.5], [x - 0.6 + u * 0.6, -0.5], [x - 0.6 + u, v]], [0.5, 0.45, 0.3], BK, { cast: false }); for (const [u, v, r] of [[-1.2, -1.2, 0.9], [0.1, -0.9, 0.95], [-0.7, -2, 0.8]]) G.ball(x + u, v, r, r * 0.8, MS, { cast: false, ol: 'soft' }); G.tube([[x + 0.4, -0.8], [x + 0.9, 0.5], [x + 0.5, 1.3]], [0.4, 0.3, 0.15], MS, { cast: false, ol: 'soft' }); }
  for (const [y, l] of [[-5, 9.6], [-6.4, 7], [-4, 7.6]]) { const a = [4, y], b = [4 + l, y + 2.2 + (Z ? -0.6 : 1)]; G.poly([[a[0], a[1] - 1.2], [b[0], b[1] - 0.5, 1], [b[0] - 1.6, b[1] + 0.4, 1], [b[0] - 0.6, b[1] + 1.3, 1], [a[0], a[1] + 1.4]], C3, { cast: false }, 3); }
  const id = G.ball(0, -7, 7.2, Z ? 5.4 : 5.8, C1, { sph: [-2, -9, 9, 8] }); G.ball(-2.6, -5, 4.6, 3.8, C2, { clip: id, cast: false, ol: 'none' });
  G.ball(hx, hy, 4.1, 3.8, C1, { sph: [hx - 1, hy - 1.4, 5.4, 5] }); const q = S.back ? -1 : 1; G.poly([[hx - q * 3.4, hy - 0.8], [hx - q * 7, hy + 0.7, 1], [hx - q * 3.4, hy + 1.6]], BK, { cast: false }); G.ball(hx - q * 1.6, hy + 1.6, 2, 1.5, C2, { cast: false, ol: 'none' }); const e = [hx - q * 1.3, hy - 0.4]; if (S.shut || Z) G.ink([[e[0] - 1.2, e[1]], [e[0], e[1] + 0.7], [e[0] + 1.2, e[1]]], 2, '#262e34', 0); else { G.dot(...e, 1, 1.1, '#1c2228'); G.dot(e[0] - 0.4, e[1] - 0.4, 0.4, 0.4, '#ffffff'); }
  for (const [x, y, r, m] of [[8.6, -4.4, 1.9, C3], [7, -6.6, 1.8, C1], [5, -8.6, 1.8, C1]]) G.poly([[-1.6, y - 1.6], [2.6, y - r - 0.6], [x, y, 1], [x - 1.4, y + 0.9, 1], [x - 0.4, y + 2, 1], [1, y + r + 0.4]], m, { cast: false }, 3); for (const [a, b] of [[[1.6, -12.4], [3.4, -14]], [[-1, -1.8], [-2.4, -0.6]], [[4, -11.4], [6.4, -12]], [[-6, -5], [-8, -3.4]], [[-5.4, -3.6], [-6.8, -1.8]], [[2.4, -2], [2.2, -0.4]], [[hx + q * 2, hy - 2.8], [hx + q * 4, hy - 4.2]]]) G.lock(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.5], b, 0.8, C1);
}

const memo = new Map(), V = (d) => (d === 'left' ? 's' : d === 'up' ? 'b' : 'f'), SZ = { okosu: [150, 90], hane: [158, 96] };
export function paintC18dBird(kind, dir, f) {
  const i1 = kind.startsWith('c18d_ichiwa'); if (!i1 && !kind.startsWith('c18d_shiro')) return null; const l = kind.split('_').slice(2), d = dir === 'right' ? 'left' : dir, key = `${kind}|${dir}|${f % 2}`; if (memo.has(key)) return { done: memo.get(key) }; const w = f % 2 ? 1 : -1; let q;
  if (i1) { const p = l[0] || ''; if (!['', 'tobu', 'mawaru', 'nemuru'].includes(p)) return null; q = renderNpc([24, 18], 2, (cv, F) => ichiwa(kit(cv, F).sub(0, 0, 0, 0.92), { pose: p, w: p === 'mawaru' ? 0 : w, back: p === 'mawaru' && w > 0 })); if (dir === 'right' && p !== 'tobu') q = q.flipX(); }
  else { const eda = l.includes('eda'), act = l.find((x) => x !== 'eda') || ''; if (!SP[act]) return null; q = renderNpc(SZ[act] || [150, 74], 2, (cv, F) => shiro(kit(cv, F), V(d), { act, eda, w })); if (dir === 'right' && act !== 'soto') q = q.flipX(); }
  if (memo.size > 24) memo.clear(); memo.set(key, q); return { done: q };
}
export const C18D_BIRDS = [...Object.keys(SP).flatMap((a) => ['', 'eda'].map((e) => ['c18d_shiro', a, e].filter(Boolean).join('_'))), 'c18d_ichiwa', 'c18d_ichiwa_tobu', 'c18d_ichiwa_mawaru', 'c18d_ichiwa_nemuru'];
void FM; void at;
