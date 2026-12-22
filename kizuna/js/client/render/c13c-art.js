// 第4部 第2章 第3幕（B）「風の国」の 魔物・空とぶ猿の兵たち・西の魔女 ウエスティア の え（shared/data/monsters-c13c.js）
// render/c9b-art.js の addC9bArt の さいごで addC13cArt を よぶ。かきかたは c13b-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色がえ 6しゅ（今 ある 絵。新しい 絵では ない）… 高原ヒツジ（雲ひつじ）・かざみガラス（大ガラス）・粉ひきネズミ（ひのこネズミ）・
//   つむじこぞう（風こぞう）・風車カブト（歯車カブト）・暴れつむじ（塔のつむじ風）
// ・空とぶ猿の兵（2倍の こまかさ。128×128・artScale: 0.5）… 青い 毛の 猿・小さな 赤い ぼうしと チョッキ・大きな 鳥の つばさ・長い しっぽ
//   コマ 0・1 … ふつう（はばたく）／ 2・3 … 仲間を つかんで 飛び上がった（高く 飛んで、足の 下に 人の かげが ぶらさがる）
// ・西の魔女 ウエスティア（2倍の こまかさ。224×224）… みどりの はだ・黒い とんがりぼうし・黒い 服・むらさきの リボン・
//   ほうき・とがった くつ・黄色い 目
//   コマ 0・1 … ふつう（ほうきを 持つ）／ 2・3 … ほうきを 頭の 上で くるくる 回す（前ぶれ。まわりに つむじ風）／
//   4・5 … ほうきが ぐらついた（風で 弱まった・金のくつで 止まった。目が ぐるぐる）
// ・ほうきが おれて 落ちた ウエスティア（c13c_witch_fall。224×208）… ゆかに しりもち・ぼうしが ずれて・おれた ほうき 2本
//   もとの お話の 名前・え は 使わない（べつの すがた）
import { fit, bez } from './ch3-draw.js?v=02dbed481f9d';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── 空とぶ猿の兵 ─────
const MK = {
  F: '#5a6a8e', FD: '#3a4868', FL: '#8a9ac0', // 毛（青い 灰色）
  S: '#e2b88a', SD: '#b88a5a', // 顔・手・足の はだ
  R: '#c83030', RD: '#8a1a1a', RL: '#ff7060', // ぼうし・チョッキ
  G: '#ffd860', // ボタン
  N: '#3a4a6a', ND: '#222c44', NL: '#7a90b8', // つばさ
  P: '#6a6a7a', PD: '#4a4a58', // つかまれた 人の かげ
  W: '#ffffff', K: '#1a1026',
};
function wing(g, C, sx, up, y0) {
  // sx … -1 左・1 右。up … はねが 上（1）か 下（0）
  const tip = up ? -0.16 : 0.1;
  const base = [0.5 + sx * 0.1, y0];
  const pts = [base, [0.5 + sx * 0.3, y0 + tip - 0.04], [0.5 + sx * 0.47, y0 + tip], [0.5 + sx * 0.44, y0 + tip + 0.1], [0.5 + sx * 0.36, y0 + tip + 0.12], [0.5 + sx * 0.3, y0 + tip + 0.18], [0.5 + sx * 0.2, y0 + 0.16]];
  g.poly(pts, C.ND);
  g.poly(pts.map(([x, y], i) => (i ? [x - sx * 0.01, y - 0.01] : [x, y])), C.N);
  // 羽の すじ
  for (let i = 1; i <= 3; i++) g.line([[0.5 + sx * 0.14, y0 + 0.04], [0.5 + sx * (0.2 + i * 0.07), y0 + tip + 0.04 + i * 0.04]], C.NL, 1.5);
}
function monkeyBody(g, C, k, f, mode) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const grab = mode === 'grab';
  const up = f % 2;
  const dy = grab ? -0.12 : up ? -0.015 : 0;
  // かげ（地面）
  g.ell(0.5, 0.95, grab ? 0.14 : 0.2, 0.025, C.K);
  // つかまれた 人の かげ（足の 下に ぶらさがる）
  if (grab) {
    const sw = up ? 0.015 : -0.015;
    g.line([[0.44, 0.62 + dy], [0.47 + sw, 0.7]], C.SD, 4);
    g.line([[0.56, 0.62 + dy], [0.53 + sw, 0.7]], C.SD, 4);
    R(0.5 + sw, 0.72, 0.05, C.PD);
    R(0.5 + sw, 0.72, 0.044, C.P);
    g.poly([[0.44 + sw, 0.76], [0.56 + sw, 0.76], [0.58 + sw, 0.88], [0.42 + sw, 0.88]], C.P);
    g.line([[0.46 + sw, 0.88], [0.44 + sw * 2, 0.95]], C.PD, 4);
    g.line([[0.54 + sw, 0.88], [0.56 + sw * 2, 0.95]], C.PD, 4);
    g.line([[0.43 + sw, 0.78], [0.36 + sw * 2, 0.84]], C.PD, 3);
    g.line([[0.57 + sw, 0.78], [0.64 + sw * 2, 0.84]], C.PD, 3);
    // びっくり マーク
    g.rect(0.73, 0.62, 0.03, 0.08, C.RL);
    g.rect(0.73, 0.72, 0.03, 0.025, C.RL);
  }
  // つばさ（体の うしろ）
  for (const sx of [-1, 1]) wing(g, C, sx, grab ? 1 : up, 0.34 + dy);
  // しっぽ（くるり）
  g.line(bez([[0.58, 0.62 + dy], [0.72, 0.66 + dy], [0.78, 0.54 + dy], [0.7, 0.5 + dy]], 12), C.FD, 4);
  // 足（grab … 下に のばして つかむ・ふだん … 立つ）
  if (!grab) {
    for (const sx of [0.42, 0.58]) {
      g.line([[sx, 0.66], [sx + (sx < 0.5 ? -0.02 : 0.02), 0.86]], C.FD, 7);
      g.ell(sx + (sx < 0.5 ? -0.03 : 0.03), 0.88, 0.05, 0.025, C.SD);
    }
  }
  // 体
  g.ell(0.5, 0.56 + dy, 0.14, 0.15, C.FD);
  g.ell(0.5, 0.55 + dy, 0.13, 0.14, C.F);
  // チョッキ（赤）と 金の ボタン
  g.poly([[0.38, 0.47 + dy], [0.46, 0.46 + dy], [0.47, 0.66 + dy], [0.4, 0.64 + dy]], C.R);
  g.poly([[0.62, 0.47 + dy], [0.54, 0.46 + dy], [0.53, 0.66 + dy], [0.6, 0.64 + dy]], C.R);
  for (let i = 0; i < 2; i++) R(0.455, 0.52 + dy + i * 0.06, 0.012, C.G);
  // うで（grab … 下へ のばす・ふだん … こしに）
  for (const s of [-1, 1]) {
    const p = grab
      ? [[0.5 + s * 0.12, 0.5 + dy], [0.5 + s * 0.1, 0.58 + dy], [0.5 + s * 0.06, 0.64 + dy]]
      : [[0.5 + s * 0.12, 0.5], [0.5 + s * 0.2, 0.58], [0.5 + s * 0.17, 0.66 - (up ? 0.02 : 0)]];
    g.line(p, C.FD, 7);
    const [hx, hy] = p[2];
    R(hx, hy, 0.026, C.SD);
  }
  // 頭
  const hy = 0.32 + dy;
  for (const s of [-1, 1]) {
    R(0.5 + s * 0.12, hy + 0.01, 0.04, C.FD);
    R(0.5 + s * 0.12, hy + 0.01, 0.024, C.S);
  }
  R(0.5, hy, 0.12, C.FD);
  R(0.5, hy, 0.112, C.F);
  // 顔（ハートがた）
  g.ell(0.5, hy + 0.025, 0.085, 0.08, C.S);
  g.ell(0.465, hy - 0.01, 0.045, 0.045, C.S);
  g.ell(0.535, hy - 0.01, 0.045, 0.045, C.S);
  // 目（いたずらっぽい）
  for (const s of [-1, 1]) {
    R(0.5 + s * 0.035, hy - 0.005, 0.018, C.W);
    R(0.5 + s * 0.035 + (grab ? 0 : 0.004), hy - 0.002, 0.01, C.K);
  }
  // 鼻と 口（grab … あけて「キーッ」）
  R(0.49, hy + 0.035, 0.006, C.SD);
  R(0.51, hy + 0.035, 0.006, C.SD);
  if (grab) {
    g.ell(0.5, hy + 0.07, 0.03, 0.022, C.RD);
    g.rect(0.485, hy + 0.055, 0.03, 0.008, C.W);
  } else g.line(bez([[0.47, hy + 0.06], [0.5, hy + 0.075], [0.53, hy + 0.06]], 6), C.K, 2);
  // 小さな 赤い ぼうし（あごひも つき）
  g.poly([[0.43, hy - 0.08], [0.57, hy - 0.08], [0.55, hy - 0.15], [0.45, hy - 0.15]], C.RD);
  g.poly([[0.44, hy - 0.085], [0.56, hy - 0.085], [0.545, hy - 0.14], [0.455, hy - 0.14]], C.R);
  g.rect(0.44, hy - 0.095, 0.12, 0.015, C.G);
  R(0.5, hy - 0.16, 0.012, C.G);
  g.line([[0.44, hy - 0.085], [0.41, hy + 0.04]], C.K, 1);
}
function monkey(g0, f) {
  const g = fit(g0, 128);
  monkeyBody(g, MK, g.w / g.h, f, f >= 2 ? 'grab' : 'normal');
}

// ───── 西の魔女 ウエスティア ─────
const WI = {
  S: '#7ac46a', SD: '#4f9a48', SL: '#a8e098', // はだ（みどり）
  D: '#1e1a26', DD: '#0e0c14', DL: '#3a3448', // 服・ぼうし
  V: '#6a2a8a', VL: '#9a5ac0', // むらさきの リボン
  H: '#2a2a30', HL: '#4a4a56', // かみ
  B: '#8a5a2a', BD: '#5a3a1a', // ほうきの 柄
  Y: '#d8b048', YD: '#a8802a', YL: '#f0d878', // ほうきの ほさき
  E: '#ffe040', // 目
  O: '#5a5a6a', OL: '#8a8a9a', // くつ
  A: '#c8e8ff', AL: '#ffffff', // つむじ風
  W: '#ffffff', K: '#1a1026', R: '#c85a5a',
};
// ほうき（x0,y0 … 柄の はし・x1,y1 … ほさきの ねもと）
function broom(g, C, x0, y0, x1, y1, lw = 6, snap = false) {
  if (snap) {
    // おれた ほうき（2本）
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    g.line([[x0, y0], [mx - 0.01, my - 0.01]], C.BD, lw + 2);
    g.line([[x0, y0], [mx - 0.01, my - 0.01]], C.B, lw);
    g.poly([[mx - 0.01, my - 0.01], [mx + 0.02, my - 0.03], [mx + 0.005, my + 0.005]], C.YL);
    return;
  }
  g.line([[x0, y0], [x1, y1]], C.BD, lw + 2);
  g.line([[x0, y0], [x1, y1]], C.B, lw);
  // ほさき（柄の むきに ひろがる）
  const dx = x1 - x0, dy = y1 - y0;
  const n = Math.hypot(dx, dy) || 1;
  const ux = dx / n, uy = dy / n;
  const px = -uy, py = ux;
  const L = 0.14, Wd = 0.05;
  const pts = [[x1 + px * 0.015, y1 + py * 0.015], [x1 + ux * L + px * Wd, y1 + uy * L + py * Wd], [x1 + ux * L - px * Wd, y1 + uy * L - py * Wd], [x1 - px * 0.015, y1 - py * 0.015]];
  g.poly(pts, C.YD);
  g.poly(pts.map(([x, y], i) => (i === 1 || i === 2 ? [x - ux * 0.01, y - uy * 0.01] : [x, y])), C.Y);
  for (let i = -2; i <= 2; i++) g.line([[x1 + ux * 0.03 + px * i * 0.008, y1 + uy * 0.03 + py * i * 0.008], [x1 + ux * (L - 0.01) + px * i * 0.02, y1 + uy * (L - 0.01) + py * i * 0.02]], C.YL, 1);
  g.line([[x1 - px * 0.018, y1 - py * 0.018], [x1 + px * 0.018, y1 + py * 0.018]], C.V, 3);
}
// つむじ風（cx・cy … まん中・s … 大きさ）
function whirl(g, C, cx, cy, s, f) {
  const a = f % 2 ? 0.6 : 0;
  for (let i = 0; i < 4; i++) {
    const r = s * (1 - i * 0.2);
    const y = cy - i * s * 0.35;
    g.line(bez([[cx - r, y], [cx - r * 0.3, y - s * 0.12 + Math.sin(a + i) * 0.01], [cx + r * 0.6, y + s * 0.05], [cx + r, y - s * 0.02]], 10), i % 2 ? C.AL : C.A, 2);
  }
}
function witchHat(g, C, hx, hy, tilt = 0) {
  // つば
  g.ell(hx + tilt * 0.3, hy - 0.04, 0.13, 0.03, C.DD, tilt);
  // とんがり（先が 少し まがる）
  g.poly([[hx - 0.08 + tilt * 0.3, hy - 0.05], [hx + 0.08 + tilt * 0.3, hy - 0.05], [hx + 0.03 + tilt, hy - 0.2], [hx + 0.09 + tilt * 1.5, hy - 0.26], [hx + tilt * 0.8, hy - 0.22]], C.D);
  g.line([[hx - 0.04 + tilt * 0.3, hy - 0.1], [hx + tilt * 0.6, hy - 0.18]], C.DL, 2);
  // むらさきの リボン
  g.poly([[hx - 0.075 + tilt * 0.3, hy - 0.06], [hx + 0.075 + tilt * 0.3, hy - 0.06], [hx + 0.07 + tilt * 0.35, hy - 0.085], [hx - 0.07 + tilt * 0.35, hy - 0.085]], C.V);
}
function witchHead(g, C, k, hx, hy, mode) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  // かみ（ぼさぼさ。かたまで）
  g.poly([[hx - 0.1, hy - 0.04], [hx + 0.1, hy - 0.04], [hx + 0.12, hy + 0.1], [hx + 0.08, hy + 0.08], [hx + 0.09, hy + 0.14], [hx - 0.09, hy + 0.14], [hx - 0.08, hy + 0.08], [hx - 0.12, hy + 0.1]], C.H);
  // 顔（とがった あご・長い 鼻）
  g.poly([[hx - 0.075, hy - 0.03], [hx + 0.075, hy - 0.03], [hx + 0.07, hy + 0.05], [hx + 0.02, hy + 0.11], [hx - 0.02, hy + 0.11], [hx - 0.07, hy + 0.05]], C.SD);
  g.poly([[hx - 0.07, hy - 0.025], [hx + 0.07, hy - 0.025], [hx + 0.065, hy + 0.045], [hx + 0.018, hy + 0.1], [hx - 0.018, hy + 0.1], [hx - 0.065, hy + 0.045]], C.S);
  g.poly([[hx - 0.008, hy + 0.0], [hx + 0.012, hy + 0.0], [hx + 0.04, hy + 0.05], [hx + 0.006, hy + 0.045]], C.SD);
  R(hx + 0.03, hy + 0.035, 0.007, C.SD);
  // 目
  if (mode === 'wobble') {
    for (const s of [-1, 1]) g.line(bez([[hx + s * 0.035 - 0.014, hy + 0.0], [hx + s * 0.035, hy - 0.014], [hx + s * 0.035 + 0.014, hy], [hx + s * 0.035, hy + 0.014], [hx + s * 0.035 - 0.004, hy]], 10), C.K, 2);
  } else {
    for (const s of [-1, 1]) {
      g.poly([[hx + s * 0.012, hy - 0.02], [hx + s * 0.06, hy - 0.04], [hx + s * 0.062, hy - 0.03], [hx + s * 0.012, hy - 0.012]], C.H);
      R(hx + s * 0.035, hy, 0.016, C.E);
      R(hx + s * 0.035, hy + 0.002, 0.008, C.K);
    }
  }
  // 口（spin … にやり と 大きく 笑う・wobble … へのじ・ふだん … にやり）
  if (mode === 'spin') {
    g.poly([[hx - 0.04, hy + 0.065], [hx + 0.045, hy + 0.058], [hx + 0.02, hy + 0.085], [hx - 0.02, hy + 0.085]], C.K);
    g.rect(hx - 0.01, hy + 0.062, 0.012, 0.01, C.W);
  } else if (mode === 'wobble') {
    g.line(bez([[hx - 0.03, hy + 0.082], [hx, hy + 0.066], [hx + 0.03, hy + 0.082]], 6), C.K, 2);
  } else {
    g.line(bez([[hx - 0.035, hy + 0.068], [hx + 0.005, hy + 0.078], [hx + 0.04, hy + 0.06]], 6), C.K, 2);
  }
  // いぼ
  R(hx - 0.045, hy + 0.05, 0.007, C.SD);
}
function witchBody(g, C, k, f, mode) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const bob = f % 2 ? 0.008 : 0;
  const sway = mode === 'wobble' ? (f % 2 ? 0.02 : -0.02) : 0;
  g.ell(0.5, 0.95, 0.3, 0.03, C.K);
  // とがった くつ
  for (const s of [-1, 1]) {
    g.poly([[0.5 + s * 0.04, 0.88], [0.5 + s * 0.12, 0.88], [0.5 + s * 0.2, 0.86], [0.5 + s * 0.12, 0.93], [0.5 + s * 0.04, 0.93]], C.O);
    g.line([[0.5 + s * 0.06, 0.9], [0.5 + s * 0.14, 0.89]], C.OL, 2);
  }
  // 服（すそが ぎざぎざ）
  const hem = [];
  for (let i = 0; i <= 8; i++) hem.push([0.28 + i * 0.055, 0.88 + (i % 2 ? -0.03 : 0)]);
  g.poly([[0.4 + sway, 0.42], [0.6 + sway, 0.42], ...hem.slice().reverse()], C.DD);
  g.poly([[0.41 + sway, 0.43], [0.59 + sway, 0.43], ...hem.slice().reverse().map(([x, y]) => [x + (x < 0.5 ? 0.01 : -0.01), y - 0.01])], C.D);
  g.line([[0.5 + sway, 0.46], [0.5, 0.85]], C.DL, 2);
  // むらさきの ベルト
  g.rect(0.39 + sway, 0.56, 0.22, 0.03, C.V);
  g.rect(0.48 + sway, 0.555, 0.04, 0.04, C.VL);
  // マント（かたから）
  g.poly([[0.38 + sway, 0.42], [0.3, 0.6], [0.26, 0.82], [0.36, 0.74], [0.42 + sway, 0.46]], C.DD);
  g.poly([[0.62 + sway, 0.42], [0.7, 0.6], [0.74, 0.82], [0.64, 0.74], [0.58 + sway, 0.46]], C.DD);
  // うでと ほうき
  if (mode === 'spin') {
    // 両手を 上げて、頭の 上で ほうきを 回す
    const a = f % 2 ? 0.5 : 0;
    const cx = 0.5, cy = 0.1;
    const x0 = cx - Math.cos(a) * 0.22, y0 = cy - Math.sin(a) * 0.04, x1 = cx + Math.cos(a) * 0.14, y1 = cy + Math.sin(a) * 0.03;
    for (const s of [-1, 1]) {
      g.line([[0.5 + s * 0.09 + sway, 0.45], [0.5 + s * 0.12, 0.3], [0.5 + s * 0.05, 0.14]], C.DD, 12);
      R(0.5 + s * 0.05, 0.13, 0.022, C.S);
    }
    broom(g, C, x0, y0, x1, y1, 6);
    // 回る すじ と つむじ風
    g.line(bez([[0.22, 0.08], [0.35, -0.0], [0.65, -0.0], [0.82, 0.1]], 12), C.A, 2);
    g.line(bez([[0.2, 0.14], [0.35, 0.2], [0.65, 0.2], [0.82, 0.12]], 12), C.AL, 2);
    whirl(g, C, 0.16, 0.86, 0.08, f);
    whirl(g, C, 0.85, 0.84, 0.07, f + 1);
  } else if (mode === 'wobble') {
    // ほうきが ぐらつく（かたむいて、ふらふら）
    g.line([[0.41 + sway, 0.46], [0.32, 0.56], [0.28, 0.66]], C.DD, 12);
    g.line([[0.59 + sway, 0.46], [0.68, 0.52], [0.74, 0.46]], C.DD, 12);
    R(0.28, 0.67, 0.022, C.S);
    R(0.74, 0.45, 0.022, C.S);
    broom(g, C, 0.84, 0.3, 0.2, 0.74, 6);
    // ほこり
    for (const [x, y] of [[0.18, 0.86], [0.24, 0.9], [0.82, 0.88]]) R(x, y, 0.025, C.HL);
  } else {
    // ほうきを 右手に たてて 持つ
    g.line([[0.41 + sway, 0.46], [0.34, 0.58], [0.4, 0.66 - bob]], C.DD, 12);
    g.line([[0.59, 0.46], [0.68, 0.56], [0.7, 0.62]], C.DD, 12);
    R(0.4, 0.66 - bob, 0.022, C.S);
    R(0.7, 0.62, 0.022, C.S);
    broom(g, C, 0.7, 0.24 - bob, 0.72, 0.78, 6);
  }
  // 頭と ぼうし
  const hy = 0.31 + bob;
  witchHead(g, C, k, 0.5 + sway, hy, mode);
  witchHat(g, C, 0.5 + sway, hy, mode === 'wobble' ? (f % 2 ? 0.04 : -0.04) : 0);
  // ぐらついた: 頭の 上に 星
  if (mode === 'wobble') {
    for (let i = 0; i < 3; i++) {
      const t = (f % 2 ? 0.6 : 0) + (i * Math.PI * 2) / 3;
      const sx = 0.5 + Math.cos(t) * 0.12, sy = 0.06 + Math.sin(t) * 0.025;
      g.poly([[sx, sy - 0.02], [sx + 0.007, sy - 0.006], [sx + 0.02, sy], [sx + 0.007, sy + 0.006], [sx, sy + 0.02], [sx - 0.007, sy + 0.006], [sx - 0.02, sy], [sx - 0.007, sy - 0.006]], C.E);
    }
  }
}
function witch(g0, f) {
  const g = fit(g0, 224);
  witchBody(g, WI, g.w / g.h, f, f >= 4 ? 'wobble' : f >= 2 ? 'spin' : 'normal');
}
// ほうきが おれて 落ちた ウエスティア（224×208）… ゆかに しりもち・ぼうしが ずれた・おれた ほうき
function witchFall(g0, f) {
  const g = fit(g0, 224);
  const C = WI;
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const sh = f % 2 ? 0.005 : -0.005;
  g.ell(0.5, 0.94, 0.36, 0.035, C.K);
  // おれた ほうき（2本。ゆかに ころがる）
  broom(g, C, 0.08, 0.9, 0.3, 0.82, 5, true);
  broom(g, C, 0.92, 0.9, 0.7, 0.84, 5);
  // 足（前に なげだす）と くつ
  for (const s of [-1, 1]) {
    g.line([[0.5 + s * 0.06, 0.78], [0.5 + s * 0.2, 0.86]], C.DD, 10);
    g.poly([[0.5 + s * 0.18, 0.83], [0.5 + s * 0.28, 0.82], [0.5 + s * 0.33, 0.78], [0.5 + s * 0.27, 0.88], [0.5 + s * 0.18, 0.89]], C.O);
  }
  // 服（すわった）
  g.poly([[0.38 + sh, 0.5], [0.62 + sh, 0.5], [0.7, 0.86], [0.3, 0.86]], C.DD);
  g.poly([[0.39 + sh, 0.51], [0.61 + sh, 0.51], [0.68, 0.84], [0.32, 0.84]], C.D);
  g.rect(0.39 + sh, 0.62, 0.22, 0.03, C.V);
  // うで（ゆかに 手を つく）
  for (const s of [-1, 1]) {
    g.line([[0.5 + s * 0.1 + sh, 0.53], [0.5 + s * 0.2, 0.66], [0.5 + s * 0.24, 0.8]], C.DD, 12);
    R(0.5 + s * 0.24, 0.81, 0.022, C.S);
  }
  // 頭
  const hy = 0.4 + sh;
  witchHead(g, C, k, 0.5, hy, 'wobble');
  // ぼうしは ずれて 横に
  witchHat(g, C, 0.56, hy + 0.02, 0.1);
  // ほこりと 小さな 星
  for (const [x, y] of [[0.16, 0.8], [0.84, 0.78], [0.22, 0.72]]) R(x, y, 0.03, C.HL);
  for (let i = 0; i < 3; i++) {
    const t = (f % 2 ? 0.7 : 0) + (i * Math.PI * 2) / 3;
    const sx = 0.5 + Math.cos(t) * 0.13, sy = 0.16 + Math.sin(t) * 0.03;
    g.poly([[sx, sy - 0.02], [sx + 0.007, sy - 0.006], [sx + 0.02, sy], [sx + 0.007, sy + 0.006], [sx, sy + 0.02], [sx - 0.007, sy + 0.006], [sx - 0.02, sy], [sx - 0.007, sy - 0.006]], C.E);
  }
}

export function addC13cArt(ART) {
  // 色がえ（今の 絵。新しい 絵では ない）。大きさを かえる 物は size だけ かえる（かき方は わりあい なので そのまま）
  const re = (base, tint, kk = 1) => (ART[base] ? { ...ART[base], ...(kk !== 1 ? { size: ART[base].size.map((v) => Math.round(v * kk)) } : {}), tint } : null);
  const set = (id, v) => { if (v) ART[id] = v; };
  set('c13c_sheep', re('cloud_sheep', { hueTo: 42, sat: 0.45, light: 0.95 }, 1.2));
  set('c13c_crow', re('crow', { hueTo: 170, sat: 0.35, light: 0.9 }, 1.4));
  set('c13c_mouse', re('hinezumi', { hueTo: 40, sat: 0.12, light: 1.25 }, 1.4));
  set('c13c_imp', re('wind_imp', { hueTo: 45, sat: 0.5, light: 0.95 }, 1.5));
  set('c13c_beetle', re('gear_beetle', { hueTo: 28, sat: 0.45, light: 0.85 }, 1.2));
  set('c13c_whirl', re('tower_wind', { hueTo: 110, sat: 0.4, light: 1.0 }, 1.5));
  // ボス（2倍の こまかさ。monsters-c13c.js の artScale 0.5）
  ART.c13c_monkey = { size: [128, 128], npc: 0.6, pal: pal(MK), draw: monkey };
  ART.c13c_witch = { size: [224, 224], npc: 0.6, pal: pal(WI), draw: witch };
  ART.c13c_witch_fall = { size: [224, 208], npc: 0.6, pal: pal(WI), draw: witchFall };
}
