// こまかい 服の つづき: 制服（警察・運転士・鉄道）・忍びの ベスト・セーラー服・ヒョウがら・こどもの 服・武者の よろい・ジャージ・店員・ゲーマー
//   hero-fine-wear-body.js の TORSO に たす。強さの 段は 色と 光だけで 上げ、金の かざりは つけない
import { bez, arc, fold, trim, tone, gem6, cloth6, gold, silver, leather, dark6, satin6, white6, fab, up, button, mark, glint, ball, sx } from './hero-fine-wear-kit.js';
import { base, throat, skirtG, belt, obi, bow, pleat, pleatSkirt, lanyard, addTorso } from './hero-fine-wear-body.js';
import { fineMat } from './hero-fine-canvas.js';

// ───────────── もよう（res 8 の ドット。k: 1マスの ドット数） ─────────────
export const TEX = {
  // チェック（太い 線と 細い 線）
  plaid: (k) => { const s = Math.round(k * 1.9), t = Math.round(k * 0.62), h = s >> 1; return (ix, iy) => { const a = ix % s, b = iy % s; return (a < t ? -0.3 : a === h ? 0.24 : 0) + (b < t ? -0.3 : b === h ? 0.24 : 0); }; },
  // こまかい いちまつ
  check: (k) => { const s = Math.max(2, Math.round(k * 0.5)); return (ix, iy) => ((Math.floor(ix / s) + Math.floor(iy / s)) & 1 ? -0.5 : 0.2); },
  // うろこ（三角を ならべる）
  uroko: (k) => { const s = Math.round(k * 1.7); return (ix, iy) => { const r = Math.floor(iy / s), v = (iy % s) / s, u = (((ix + (r & 1 ? s >> 1 : 0)) % s) / s - 0.5) * 2; return Math.abs(u) < v ? 0.75 : -0.1; }; },
  // ヒョウの はん（わの 形。なかは 茶）
  leopard: (k) => {
    const s = k * 2.05;
    return (ix, iy) => {
      const r = Math.floor(iy / s), o = (r & 1) * s * 0.5 + ((r * 7) % 3) * k * 0.3, c = Math.floor((ix + o) / s), h = ((c * 5 + r * 3) % 7 + 7) % 7;
      const x = (ix + o - (c + 0.5) * s) / s + (h % 3 - 1) * 0.07, y = (iy - (r + 0.5) * s) / s + (h % 2 - 0.5) * 0.12, d = Math.hypot(x, y * (1 + (h % 3) * 0.1)), a = Math.atan2(y, x) + h;
      return d < 0.2 ? -0.45 : d < 0.36 && Math.sin(a * 2.5) > -0.72 ? -2.2 : 0;
    };
  },
};
const LEO = () => fineMat({ r: ['#2c140c', '#4a2412', '#a8641e', '#d8983a', '#f0be5e', '#ffe6a4'], th: [-1.0, -0.62, -0.02, 0.42, 0.82], ln: '#2c140c' });

// ── 制服（ひらいた えり＋ネクタイ、または つめえり） ──
function uniform(cv, P, C, G) {
  const { O, st } = C, T = O.torso, id = base(cv, P, C, { hem: 31.8, flare: 0.3 }), X = P.X, bt = C.btn, police = T.police, dbl = st.dbl;
  if (P.side) {
    if (C.tie) {
      cv.part({ ol: 'soft', clip: id }); cv.poly([[X(1.5), 20.6], [X(3.4), 21.2], [X(3.4), 24.2], [X(2.4), 24.6]], C.shirt, { cx: 0.4 });
      cv.part({ ol: 'line', clip: id }); cv.poly([[X(2.4), 21.6], [X(3.4), 21.6], [X(3.4), 24.6], [X(2.7), 24.4]], C.tie, { cx: 0.4 });
      cv.part({ ol: 'line' }); cv.poly([[X(0.5), 20.6], [X(1.9), 20.8], [X(2.9), 24.8], [X(1.6), 24.2], [X(0.6), 22.8]], C.lapel, { cx: 0.5, cy: 0.3 });
    }
    for (const y of [25.6, 27.2]) button(cv, X(2.4), y, bt, 0.34);
  } else if (!P.back) {
    if (C.tie) {
      cv.part({ ol: 'soft' }); cv.poly([[14, 20.6], [18, 20.6], [17.2, 23.4], [16, 25.4], [14.8, 23.4]], C.shirt, { n: [-0.05, -0.05] });
      for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[16 + s * 0.1, 21.6], [16 + s * 0.9, 20.5], [16 + s * 2.0, 20.5], [16 + s * 1.3, 22.6]], C.shirt, { n: [s * 0.2, -0.3] }); }
      cv.part({ ol: 'line' }); cv.poly([[15.55, 22.4], [16.45, 22.4], [16.8, 24.4], [16, 25.4], [15.2, 24.4]], C.tie, { cx: 0.6, cy: 0.2 });
      cv.part({ ol: 'line' }); cv.poly([[15.3, 21.5], [16.7, 21.5], [16.4, 22.6], [15.6, 22.6]], C.tie, { n: 'sphere', cx: 0.7, bias: 0.06 });
      for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[1.7, 20.4], [3.0, 20.6], [3.8, 22.6], [2.8, 22.9], [3.2, 23.6], [0.3, 26.0], [0, 25.4], [1.3, 23.4]].map(([u, v]) => [16 + s * u, v]), C.lapel, { cx: 0.55, cy: 0.3 }); }
    } else { cv.crease([[16, 21.6], [16, 32]], 0.16, -0.6, { parts: [id] }); }
    const ys = C.tie ? [26.3, 27.5] : [23.2, 25.0, 26.8];
    if (dbl) for (const y of [26.2, 27.4]) for (const s of [-1, 1]) button(cv, 16 + s * 1.5, y, bt, 0.38); else for (const y of ys) button(cv, 16, y, bt, 0.4);
    // ポケットの ふた
    for (const s of [-1, 1]) { cv.part({ ol: 'soft', clip: id }); cv.poly([[16 + s * 2.4, 24.6], [16 + s * 4.6, 24.5], [16 + s * 4.6, 25.3], [16 + s * 3.5, 25.7], [16 + s * 2.4, 25.4]], C.m, { n: [0, -0.35] }); }
    if (police) { mark(cv, 12.6, 23.3, 1.05, 'star', gold()); cv.part({ ol: 'soft' }); cv.stroke(bez([19.6, 22.0], [20.2, 24.4], [18.6, 25.4]), 0.2, white6(), { n: [0, -0.3] }); }
    if (st.pinM) { cv.part({ ol: 'line' }); cv.poly([[12.0, 23.0], [14.0, 23.0], [14.0, 23.8], [12.0, 23.8]], st.pinM, { n: 'bevel', bw: 0.25 }); }
  }
  if (!police && C.trimM) trim(cv, P.side ? [[X(-4), 31.4], [X(4), 31.4]] : [[10, 31.4], [22, 31.4]], id, C.trimM, 0.15);
  belt(cv, P, C, { m: C.beltM, buckle: bt, y: 28.3 });
  if (police) for (const u of P.side ? [-1.2] : [-3.4, 3.4]) { const x = P.side ? X(u) : 16 + u; cv.part({ ol: 'line' }); const p = cv.cur; cv.poly([[x - 1.0, 28.9], [x + 1.0, 28.9], [x + 1.0, 31.0], [x - 1.0, 31.0]], satin6('#1c1a26'), { n: 'bevel', bw: 0.35 }); cv.crease([[x - 1, 29.7], [x + 1, 29.7]], 0.13, -0.4, { parts: [p] }); }
  void G;
}
// ── 忍びの ベスト（まきもの入れ・あつみの ある たて。せなかに この ゲームの 葉の しるし） ──
function vest26(cv, P, C) {
  const { O, st } = C, id = base(cv, P, C, { hem: 31.2, flare: 0.3 }), v = C.vest, X = P.X;
  void O;
  const pocket = (x, y, s) => { cv.part({ ol: 'line' }); const p = cv.cur; cv.poly([[x - 1.05, y], [x + 1.05, y], [x + 1.1, y + 2.0], [x - 1.1, y + 2.0]], v, { n: 'bevel', bw: 0.4, bs: 0.7 }); cv.crease([[x - 1.1, y + 0.7], [x + 1.1, y + 0.7]], 0.14, -0.5, { parts: [p] }); void s; };
  cv.part({ ol: 'line' });
  if (P.side) {
    const q = cv.cur;
    cv.poly([[X(1.4), 20.6], [X(-2.4), 20.6], [X(-3.6), 22.6], [X(-3.5), 30.0], [X(3.3), 30.0], [X(3.2), 23.2]], v, { cx: 0.84, cy: 0.35 });
    cv.crease([[X(-0.4), 22], [X(-0.4), 30]], 0.18, -0.5, { parts: [q] }); trim(cv, [[X(-4), 29.5], [X(4), 29.5]], q, C.vestD, 0.3);
    pocket(X(1.6), 23.8); pocket(X(1.6), 26.8); return;
  }
  const q = cv.cur;
  cv.poly([[-5.2, 20.5], [5.2, 20.5], [6.1, 22.4], [5.7, 25], [5.1, 28.4], [5.5, 30.2], [-5.5, 30.2], [-5.1, 28.4], [-5.7, 25], [-6.1, 22.4]].map(([u, w]) => [16 + u * (C.fem ? 0.92 : 1), w]), v, { cx: 0.84, cy: 0.35 });
  trim(cv, [[9, 29.7], [23, 29.7]], q, C.vestD, 0.3);
  if (P.back) { for (const s of [-1, 1]) cv.crease([[16 + s * 3.4, 21.4], [16 + s * 3.2, 30]], 0.18, -0.4, { parts: [q] }); mark(cv, 16, 25.0, 2.6, 'leaf', cloth6('#f2b84a'), { cast: false }); return; }
  cv.crease([[16, 21.8], [16, 30.2]], 0.22, -0.7, { parts: [q] });
  for (const s of [-1, 1]) { for (const y of [23.6, 26.6]) pocket(16 + s * 2.7, y, s); }
  // かたの あつい えり
  cv.part({ ol: 'line' }); cv.poly([[12.0, 20.0], [20.0, 20.0], [20.6, 21.6], [17.4, 23.0], [14.6, 23.0], [11.4, 21.6]], v, { n: 'sphere', cx: 0.8, cy: 0.8, bias: 0.03 });
  void st; void id;
}
// ── セーラー服（中学校。白・紺の えり・赤い スカーフ） ──
function sailor(cv, P, C, G) {
  skirtG(G, 28.6, 34.2, () => pleatSkirt(cv, P, C));
  const id = base(cv, P, C, { hem: 29.8, flare: 0.1 }), nv = C.collarM, X = P.X, w = white6();
  if (P.side) {
    cv.part({ ol: 'line' }); const c = cv.cur;
    cv.poly([[X(-2.6), 20.5], [X(1.6), 20.5], [X(2.9), 23.6], [X(1.4), 22.8], [X(-0.6), 22.4], [X(-1.6), 25.2], [X(-3.8), 25.0]], nv, { cx: 0.7, cy: 0.4 });
    trim(cv, [[X(2.7), 23.2], [X(1.4), 22.4], [X(-0.8), 22.0], [X(-1.8), 24.8], [X(-3.8), 24.6]], c, w, 0.13);
    cv.part({ ol: 'line' }); cv.poly([[X(2.4), 23.4], [X(3.3), 23.6], [X(3.6), 26.4], [X(2.7), 26.0]], C.scarfM, { cx: 0.5 });
    return;
  }
  if (P.back) {
    cv.part({ ol: 'line' }); const c = cv.cur;
    cv.poly([[11.8, 20.4], [20.2, 20.4], [20.8, 25.6], [11.2, 25.6]], nv, { cx: 0.8, cy: 0.3 });
    for (const y of [24.8, 24.3]) trim(cv, [[11, y], [21, y]], c, w, 0.12);
    return;
  }
  throat(cv, C, 23.8, 1.5);
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const c = cv.cur; const Q = (l) => l.map(([u, v]) => [16 + s * u, v]); cv.poly(Q([[1.6, 20.4], [4.4, 20.4], [5.0, 22.4], [0.2, 25.8], [0, 24.6]]), nv, { cx: 0.6, cy: 0.3 }); trim(cv, Q([[4.7, 22.0], [0.2, 25.2]]), c, w, 0.13); }
  for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const c = cv.cur; cv.poly([[16, 25.0], [16 + s * 1.4, 24.8], [16 + s * 1.9, 27.4], [16 + s * 0.6, 28.0]], C.scarfM, { cx: 0.7, cy: 0.3 }); cv.crease([[16 + s * 0.4, 25.4], [16 + s * 1.1, 27.4]], 0.14, -0.36, { parts: [c] }); }
  cv.part({ ol: 'line' }); ball(cv, 16, 25.1, 0.72, C.scarfM);
  void id;
}
// ── ヒョウがらの 服（金の くさり） ──
function leopard(cv, P, C) {
  const id = base(cv, P, C, { hem: 31.2, flare: 0.5 }), X = P.X;
  void id;
  if (P.back) return;
  if (!P.side) throat(cv, C, 23.2, 1.8);
  if (C.O.torso.necklace) {
    const l = P.side ? [[0.8, 21.6], [1.8, 23.2], [2.8, 24.4]].map(([u, v]) => [X(u), v]) : arc(16, 21.2, 3.0, 3.4, 0, 180, 9);
    for (const [x, y] of l) { cv.part({ ol: 'soft' }); ball(cv, x, y, 0.52, gold()); }
    cv.part({ ol: 'line' }); ball(cv, P.side ? X(2.9) : 16, 25.2, 0.95, gold()); cv.part({ ol: 'soft' }); ball(cv, P.side ? X(2.9) : 16, 25.2, 0.5, gem6('#e8303a'));
  }
}
// ── こどもの 服（はんそで シャツ・名札・スカート／半ズボン） ──
function kid(cv, P, C, G) {
  if (C.pleatM) skirtG(G, 28.6, 33.6, () => pleatSkirt(cv, P, C, { y1: 33.4 }));
  const id = base(cv, P, C, { hem: C.pleatM ? 29.4 : 30.2, flare: 0.1 }), X = P.X;
  if (P.back) return;
  if (P.side) { button(cv, X(2.6), 25.4, silver(), 0.26); return; }
  throat(cv, C, 22.6, 1.1);
  cv.crease([[16, 22.8], [16, 30]], 0.13, -0.4, { parts: [id] });
  for (const y of [24.4, 26.2, 28.0]) button(cv, 16, y, cloth6('#c8ccdc'), 0.28);
  cv.part({ ol: 'soft', clip: id }); cv.poly([[17.6, 24.0], [20.0, 24.0], [20.0, 26.2], [18.8, 26.8], [17.6, 26.2]], C.m, { n: 'bevel', bw: 0.25, bs: 0.6 });
  if (C.O.badge26) { mark(cv, 13.0, 24.4, 1.0, 'star', gold()); } else { cv.part({ ol: 'line' }); cv.poly([[12.0, 23.6], [14.0, 23.6], [14.0, 25.0], [12.0, 25.0]], cloth6('#ffd84a'), { n: 'bevel', bw: 0.2, bs: 0.5 }); }
  if (C.bowM) bow(cv, 16, 22.8, C.bowM);
}
// ── 武者の よろい（おどし糸の 小さな いた・金の 金具・あつい 絹の おび） ──
const lace = (cv, id, pts, C) => { trim(cv, pts, id, C.lace, 0.24); };
function yoroi(cv, P, C, G) {
  const X = P.X, m = C.m, g = gold(), row = (Q, y0, y1, w0, w1) => {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly(Q([[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]]), m, { cx: 0.84, cy: 0.55 });
    lace(cv, id, Q([[-9, y1 - 0.34], [9, y1 - 0.34]]), C);
    for (let u = -Math.floor(w1); u <= w1; u += 1.5) cv.crease(Q([[u, y0], [u * 1.02, y1 - 0.5]]), 0.1, -0.3, { parts: [id] });
    return id;
  };
  // 草ずり（こしの いた 4まい）
  skirtG(G, 29, 35.4, () => {
    if (P.side) { for (let r = 2; r >= 0; r--) row((l) => l.map(([u, v]) => [X(u * 0.62), v]), 28.8 + r * 1.9, 31.1 + r * 1.9, 4.6 + r * 0.5, 5.1 + r * 0.5); } else for (const c of P.back ? [-3.6, 0, 3.6] : [-4.1, 4.1, 0]) for (let r = 2; r >= 0; r--) row((l) => l.map(([u, v]) => [16 + c * (1 + r * 0.09) + u * (C.fem ? 0.94 : 1), v]), 28.8 + r * 1.9, 31.1 + r * 1.9, 1.85, 1.98);
  });
  base(cv, P, { ...C, noPelvis: true }, { hem: 29.2, flare: 0, m: C.under, plain: true });
  const w = C.fem ? 0.93 : 1;
  if (P.side) { for (let r = 3; r >= 0; r--) row((l) => l.map(([u, v]) => [X(u * 0.62), v]), 21.8 + r * 1.7, 23.9 + r * 1.7, 4.9 - r * 0.15, 4.8 - r * 0.12); } else {
    for (let r = 3; r >= 0; r--) row((l) => l.map(([u, v]) => [16 + u * w, v]), 22.4 + r * 1.55, 24.3 + r * 1.55, 5.5 - r * 0.3, 5.35 - r * 0.28);
    // むねの いた（つやの くろ・金の ふち・しるし）
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([[-4.6, 20.8], [4.6, 20.8], [5.2, 23.0], [3.6, 24.4], [-3.6, 24.4], [-5.2, 23.0]].map(([u, v]) => [16 + u * w, v]), satin6('#241c2a'), { cx: 0.84, cy: 0.6 });
    trim(cv, [[-5.1, 22.9], [-3.6, 24.1], [3.6, 24.1], [5.1, 22.9]].map(([u, v]) => [16 + u * w, v]), id, g, 0.22);
    if (!P.back) mark(cv, 16, 22.6, 1.25, 'star', g); else { cv.part({ ol: 'line' }); for (const s of [-1, 1]) cv.poly([[16, 22.4], [16 + s * 2.4, 21.2], [16 + s * 2.6, 23.6]], C.lace, { cx: 0.6 }); ball(cv, 16, 22.4, 0.7, C.lace); }
  }
  obi(cv, P, C, G, { m: C.obi, y: 27.7, h: 1.5, len: 4.4, kx: 0 });
}
// ── ジャージ ──
function jersey(cv, P, C) {
  const id = base(cv, P, C, { hem: 31.4, flare: 0.4 }), X = P.X, w = white6();
  if (P.side) { cv.part({ ol: 'soft', clip: id }); cv.stroke(bez([X(1.6), 20.8], [X(2.8), 23], [X(2.9), 26]), 0.3, w, { n: [0, -0.2] }); } else if (!P.back) {
    cv.part({ ol: 'soft' }); cv.poly([[14.0, 20.6], [18.0, 20.6], [16.2, 25.6], [15.8, 25.6]], C.tee, { n: [0, 0.05] }); throat(cv, C, 22.2, 1.2);
    for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[16 + s * 1.6, 20.2], [16 + s * 3.6, 20.0], [16 + s * 3.9, 21.8], [16 + s * 0.3, 25.8]], C.m, { n: [s * 0.3, -0.15] }); trim(cv, [[16 + s * 3.8, 21.4], [16 + s * 0.4, 25.4]], cv.cur, w, 0.14); }
    cv.part({ ol: 'none', clip: id }); cv.stroke([[16, 25.6], [16, 31.4]], 0.2, silver(), { n: [-0.1, -0.2] });
    for (const s of [-1, 1]) fold(cv, [[16 + s * 2.6, 28.6], [16 + s * 4.4, 29.6]], id, 0.36);
  }
  trim(cv, P.side ? [[X(-4), 31.0], [X(4), 31.0]] : [[9, 31.0], [23, 31.0]], id, C.rib, 0.34);
}
// ── 店員の しまの ベスト ──
function store(cv, P, C) {
  const id = base(cv, P, C, { hem: 31.0, flare: 0.3 }), X = P.X;
  for (let u = -5.4; u <= 5.5; u += 1.8) { cv.part({ ol: 'none', clip: id, cast: false }); const f = P.side ? (a) => X(a * 0.6) : (a) => 16 + a; cv.stroke([[f(u), 20], [f(u * 0.94), 28], [f(u), 32]], 0.36, C.stripe, { n: [u * 0.06, -0.15] }); }
  if (!P.side && !P.back) {
    cv.part({ ol: 'soft' }); cv.poly([[13.8, 20.4], [18.2, 20.4], [16, 24.6]], C.tee, { n: [0, 0] }); throat(cv, C, 22.0, 1.2);
    cv.part({ ol: 'none' }); cv.stroke([[16, 24.4], [16, 31]], 0.2, silver(), { n: [-0.1, -0.2] });
    cv.part({ ol: 'line' }); cv.poly([[17.4, 24.4], [20.2, 24.4], [20.2, 26.0], [17.4, 26.0]], white6(), { n: 'bevel', bw: 0.2, bs: 0.4 }); cv.part({ ol: 'none' }); cv.stroke([[17.8, 25.3], [19.8, 25.3]], 0.16, C.stripe, { n: [0, 0] });
  }
}
// ── ゲーマー（ハートの Tシャツ・ひらいた チェックの シャツ） ──
function gamer(cv, P, C) {
  const id = base(cv, P, { ...C, tex: null }, { hem: 31.2, flare: 0.3, m: C.tee }), X = P.X, m = C.m, tx = TEX.plaid(cv.k);
  if (P.back) { cv.part({ ol: 'line', clip: id }); cv.poly([[8, 20], [24, 20], [24, 33], [8, 33]], m, { cx: 0.8, cy: 0.3, tex: tx }); } else if (P.side) { cv.part({ ol: 'line', clip: id }); cv.poly([[X(-4), 20], [X(1.0), 20], [X(1.7), 25], [X(1.3), 33], [X(-4), 33]], m, { cx: 0.8, cy: 0.3, tex: tx }); } else {
    throat(cv, C, 22.0, 1.3);
    mark(cv, 16, 25.4, 1.4, 'heart', cloth6('#e8384a'), { ol: 'soft' });
    for (const s of [-1, 1]) { cv.part({ ol: 'line', clip: id }); cv.poly([[16 + s * 2.4, 20], [16 + s * 8, 20], [16 + s * 8, 33], [16 + s * 2.8, 33], [16 + s * 2.6, 26]], m, { cx: 0.7, cy: 0.3, tex: tx }); }
  }
}
export function phones(cv, P) {
  // くびに かけた ヘッドホン
  const m = satin6('#1c1c28'), X = P.X;
  if (P.back) { cv.part({ ol: 'line' }); cv.stroke(arc(16, 21.8, 3.6, 1.6, 190, 350, 8), 0.5, m, { lw: 0.8 }); return; }
  for (const x of P.side ? [X(1.6)] : [13.3, 18.7]) { cv.part({ ol: 'line' }); ball(cv, x, 21.9, 1.25, m); cv.part({ ol: 'soft' }); ball(cv, x, 21.9, 0.6, cloth6('#e8384a')); }
}
// ── たびの 服（戦士） ──
function tunic(cv, P, C, G) {
  if (C.O.skirt) skirtG(G, 29, 33.6, () => pleatSkirt(cv, P, { ...C, pleatM: C.m, pleatTrim: C.edge }, { y1: 33.4 }));
  const id = base(cv, P, C, { hem: C.O.skirt ? 30 : 32.0, flare: 0.5 }), X = P.X;
  if (!P.side && !P.back) { cv.part({ ol: 'line' }); cv.poly([[14.1, 20.6], [17.9, 20.6], [16, 24.6]], tone('cream'), { n: [0, -0.1] }); throat(cv, C, 22.8, 1.2); for (const [a, b] of [[14.9, 22.6], [15.4, 23.6]]) { cv.part({ ol: 'none' }); cv.stroke([[a, b], [32 - a, b + 0.3]], 0.14, leather(), { n: [0, 0] }); } }
  if (!C.O.skirt) { for (const u of [-3.6, -1.4, 1.6, 3.7]) fold(cv, P.side ? [[X(u * 0.6), 29.8], [X(u * 0.7), 31.9]] : [[16 + u, 29.8], [16 + u * 1.08, 31.9]], id, 0.36); trim(cv, P.side ? [[X(-4), 31.6], [X(4), 31.6]] : [[9, 31.6], [23, 31.6]], id, C.edge, 0.24); }
  belt(cv, P, C, { m: leather(), buckle: gold(), y: 28.3 });
}
addTorso({ uniform, vest26, sailor, leopard, kid, yoroi, jersey, store, gamer, tunic });
export { LEO, dark6, fab, up, glint, sx, lanyard, pleat };
