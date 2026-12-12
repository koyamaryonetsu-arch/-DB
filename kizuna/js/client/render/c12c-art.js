// 第4部 第1章 第3幕（B）「水をためる国」の 魔物・バブルボーイ・ワイダムマシン の え（shared/data/monsters-c12c.js）
// render/c9b-art.js の addC9bArt の さいごで addC12cArt を よぶ。かきかたは c12b-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色がえ 6しゅ（今 ある 絵。新しい 絵では ない）… ひでりガエル（からからガエルを 1.2ばい）・かれ谷ハゲタカ（砂ハゲタカ）・
//   ひからびウオ（ホネギョを 1.2ばい）・ダムの番兵ロボ（からくりの守り手）・ポンプカブト（歯車カブト）・バルブグモ（とけいグモ）
// ・バブルボーイ（2倍の こまかさ。160×176・artScale: 0.5）… 水色の まるい ロボ・まるい ガラスの かぶと・うでの ホース・せなかの タンク
//   コマ 0・1 … ふつう ／ 2・3 … 止まった（目が ×・頭から あわ）
// ・あわ（96×96・artScale: 0.5）… すきとおった 大きな あわ（中は かかない。client/battle-c12c.js が 中の 人を かさねる）
// ・ワイダムマシン（2倍の こまかさ。200×200・artScale: 0.5）… 大きな 四角い 体・2本の 太い うで・キャタピラ・
//   上の ガラスの ドームに ワイダム（黄色い ヘルメット・まるい ゴーグル・白い まき ひげ）。
//   ボディの 色: 赤（c12c_waidam。うでに 火の あな）・青（c12c_waidam_blue。水の ノズル）・黄（c12c_waidam_yellow。いなずまの コイル）
// ・カプセル（c12c_capsule。96×96・artScale: 0.5）… プロペラの ついた たまごの 形の のりもの。まどから ワイダムの 顔
// ・ワイダム（c12c_doctor。96×128・artScale: 0.5）… 白衣・黄色い ヘルメット・ゴーグル・白い まき ひげ（台本の showMon でも 使える）
//   もとの 作品の 顔・すがた・しるしは そのまま 使わない（ワイダムは ヘルメットと まき ひげ・ダムの しるし〈水の しずくと 歯車〉）
import { fit, spark, bez } from './ch3-draw.js?v=9d84e321cc0a';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── バブルボーイ（160×176）─────
const BB = {
  B: '#5ab8e8', BD: '#2f78b0', BL: '#bfe6ff', // 体
  G: '#e6fbff', GD: '#9ad8ff', // ガラスの かぶと
  M: '#8a8ea0', MD: '#5a5e70', ML: '#c8ccd8', // 金属
  V: '#ffd66b', VD: '#c89a2a', // 目の まど
  T: '#4a8ac8', R: '#ff6a5a', K: '#1a1026', W: '#ffffff',
};
function bubbleBoy(g0, f) {
  const g = fit(g0, 160);
  const C = BB;
  const k = g.w / g.h;
  const down = f >= 2;
  const up = f % 2 ? 0.01 : 0;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const dy = down ? 0.06 : 0;
  // かげ
  g.ell(0.5, 0.95, 0.32, 0.03, '#1a1026');
  // せなかの タンク
  g.ell(0.72, 0.5 + dy, 0.1, 0.18, C.MD);
  g.ell(0.72, 0.5 + dy, 0.08, 0.16, C.T);
  g.ell(0.7, 0.42 + dy, 0.02, 0.06, C.BL);
  // 足（太い ブーツ）
  for (const sx of [0.38, 0.6]) {
    g.rect(sx - 0.05, 0.74 + dy * 0.5, 0.1, 0.12, C.MD);
    g.ell(sx, 0.9, 0.09, 0.04, C.BD);
    g.ell(sx, 0.89, 0.08, 0.03, C.B);
  }
  // 体（まるい）
  g.ell(0.5, 0.6 + dy - up, 0.24, 0.2, C.BD);
  g.ell(0.5, 0.59 + dy - up, 0.22, 0.18, C.B);
  g.ell(0.44, 0.53 + dy - up, 0.08, 0.05, C.BL);
  // むねの あわの しるし
  R(0.5, 0.63 + dy - up, 0.05, C.G);
  R(0.53, 0.6 + dy - up, 0.025, C.GD);
  R(0.48, 0.62 + dy - up, 0.012, C.W);
  // うで: 左は ホース（あわの 出る 口）・右は まるい 手
  const ay = down ? 0.74 : 0.56 - up;
  g.line([[0.3, 0.56 + dy - up], [0.16, ay]], C.MD, 14);
  g.line([[0.3, 0.56 + dy - up], [0.16, ay]], C.M, 10);
  R(0.13, ay, 0.06, C.MD);
  R(0.13, ay, 0.045, C.T);
  R(0.13, ay, 0.025, C.K);
  g.line([[0.7, 0.56 + dy - up], [0.82, down ? 0.76 : 0.62 - up]], C.MD, 14);
  g.line([[0.7, 0.56 + dy - up], [0.82, down ? 0.76 : 0.62 - up]], C.M, 10);
  R(0.84, down ? 0.78 : 0.64 - up, 0.05, C.B);
  // 頭（ロボの 顔）と ガラスの かぶと
  const hy = 0.3 + dy * 1.5 - up;
  R(0.5, hy, 0.17, C.GD);
  R(0.5, hy, 0.155, C.G);
  g.rect(0.38, hy - 0.04, 0.24, 0.12, C.ML);
  g.rect(0.39, hy - 0.03, 0.22, 0.1, C.M);
  // 目の まど
  g.rect(0.41, hy - 0.01, 0.18, 0.05, C.K);
  if (down) {
    for (const ex of [0.45, 0.55]) {
      g.line([[ex - 0.025, hy], [ex + 0.025, hy + 0.035]], C.R, 3);
      g.line([[ex + 0.025, hy], [ex - 0.025, hy + 0.035]], C.R, 3);
    }
  } else {
    for (const ex of [0.45, 0.55]) g.rect(ex - 0.025, hy + 0.0, 0.05, 0.03, C.V);
  }
  // アンテナ
  g.line([[0.5, hy - 0.15], [0.5, hy - 0.22]], C.MD, 3);
  R(0.5, hy - 0.23, 0.02, down ? C.MD : C.R);
  // かぶとの 光
  g.ell(0.42, hy - 0.08, 0.03, 0.05, C.W);
  // 止まった: 頭から あわ
  if (down) for (const [x, y, r] of [[0.6, hy - 0.2, 0.03], [0.66, hy - 0.27, 0.02], [0.56, hy - 0.3, 0.025]]) {
    R(x, y + (f % 2 ? 0.01 : 0), r, C.GD);
    R(x - r * 0.3, y - r * 0.3, r * 0.3, C.W);
  }
}

// ───── あわ（96×96。中は かかない）─────
const BL = { A: '#9ad8ff', B: '#5ab8e8', C: '#e6fbff', W: '#ffffff', P: '#ffb8e8' };
function ball(g0, f) {
  const g = fit(g0, 96);
  const C = BL;
  const k = g.w / g.h;
  const s = f % 2 ? 0.01 : 0;
  // わ（ふちだけ。中は すきとおる）
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    pts.push([0.5 + Math.cos(a) * (0.42 + s), 0.52 + Math.sin(a) * (0.42 + s) * k]);
  }
  g.line(pts, C.B, 5);
  g.line(pts, C.A, 3);
  // にじの 色
  g.line(pts.slice(4, 14), C.P, 2);
  g.line(pts.slice(24, 32), C.C, 2);
  // 光
  g.ell(0.32, 0.3, 0.07, 0.1, C.W);
  g.ell(0.26, 0.4, 0.025, 0.035, C.W);
  g.ell(0.7, 0.76, 0.04, 0.03, C.C);
}

// ───── ワイダムマシン（200×200）─────
// 色ごとの ボディ（B 体・BD こい・BL うすい・X かざりの 色）
const WD_BASE = {
  M: '#8a8ea0', MD: '#4a4e60', ML: '#c8ccd8', // 金属
  T: '#3a332a', TL: '#6a6258', // キャタピラ
  G: '#bfe6ff', GD: '#7ab8d8', GL: '#e6fbff', // ガラスの ドーム
  S: '#f4d0a0', SD: '#c89a70', // はだ
  H: '#ffd02a', HD: '#c89a10', // ヘルメット
  Wh: '#f0f0f8', K: '#1a1026', E: '#ff4a4a', Q: '#2a68b0', QL: '#7ab0e6',
};
const WD_COL = {
  red: { B: '#d8402a', BD: '#8a1a10', BL: '#ff8a6a', X: '#ffb02a' },
  blue: { B: '#2a68d0', BD: '#163a7a', BL: '#7ab0f0', X: '#9ae6ff' },
  yellow: { B: '#e8c02a', BD: '#9a7a10', BL: '#fff08a', X: '#7a5aff' },
};
const WD_PAL = (key) => ({ ...WD_BASE, ...WD_COL[key] });
// ワイダムの 顔（cx, cy … 顔の まん中・r … 大きさ）
function doctorFace(g, cx, cy, r, C, f) {
  const k = g.w / g.h;
  const R = (x, y, rr, c) => g.ell(x, y, rr, rr * k, c);
  // 顔
  R(cx, cy, r, C.SD);
  R(cx, cy - r * 0.04, r * 0.94, C.S);
  // よこの 白い かみ
  for (const sx of [-1, 1]) {
    g.ell(cx + sx * r * 0.95, cy + r * 0.05, r * 0.28, r * 0.4 * k, C.Wh);
  }
  // 黄色い ヘルメット
  g.ell(cx, cy - r * 0.45, r * 1.05, r * 0.6 * k, C.HD);
  g.ell(cx, cy - r * 0.5, r * 0.98, r * 0.52 * k, C.H);
  g.rect(cx - r * 1.15, cy - r * 0.42, r * 2.3, r * 0.16, C.HD);
  g.line([[cx, cy - r * 1.02], [cx, cy - r * 0.45]], C.HD, 2);
  // まるい ゴーグル
  for (const sx of [-1, 1]) {
    R(cx + sx * r * 0.36, cy + r * 0.02, r * 0.3, C.K);
    R(cx + sx * r * 0.36, cy + r * 0.02, r * 0.22, C.GL);
    R(cx + sx * r * 0.36 - r * 0.06, cy - r * 0.04, r * 0.07, C.Wh);
  }
  g.line([[cx - r * 0.08, cy], [cx + r * 0.08, cy]], C.K, 2);
  // 鼻と 白い まき ひげ
  R(cx, cy + r * 0.3, r * 0.14, C.SD);
  const wig = f % 2 ? 0.04 : 0;
  for (const sx of [-1, 1]) {
    g.line(bez([[cx, cy + r * 0.45], [cx + sx * r * 0.5, cy + r * 0.5], [cx + sx * r * 0.75, cy + r * (0.3 - wig)], [cx + sx * r * 0.6, cy + r * 0.2]], 10), C.Wh, 5);
  }
  // 口（にやり）
  g.line([[cx - r * 0.18, cy + r * 0.62], [cx + r * 0.18, cy + r * 0.6]], C.K, 2);
}
function machine(g0, f, key) {
  const g = fit(g0, 200);
  const C = WD_PAL(key);
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const up = f % 2 ? 0.008 : 0;
  // かげ
  g.ell(0.5, 0.95, 0.42, 0.035, C.K);
  // キャタピラ
  for (const sx of [0.26, 0.74]) {
    g.ell(sx, 0.86, 0.14, 0.08, C.T);
    g.ell(sx, 0.85, 0.12, 0.06, C.TL);
    for (let i = 0; i < 4; i++) R(sx - 0.08 + i * 0.053, 0.86, 0.02, C.T);
  }
  // 体（四角）
  g.rect(0.2, 0.42 - up, 0.6, 0.38, C.BD);
  g.rect(0.22, 0.44 - up, 0.56, 0.34, C.B);
  g.rect(0.24, 0.46 - up, 0.52, 0.05, C.BL);
  // むねの しるし（水の しずくと 歯車 … ダムの しるし）
  R(0.5, 0.62 - up, 0.08, C.MD);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + (f % 2 ? 0.2 : 0);
    R(0.5 + Math.cos(a) * 0.085, 0.62 - up + Math.sin(a) * 0.085 * k, 0.02, C.MD);
  }
  R(0.5, 0.62 - up, 0.065, C.ML);
  g.poly([[0.5, 0.57 - up], [0.535, 0.635 - up], [0.5, 0.665 - up], [0.465, 0.635 - up]], C.Q);
  R(0.5, 0.635 - up, 0.032, C.Q);
  R(0.49, 0.62 - up, 0.01, C.QL);
  // ボルト
  for (const [x, y] of [[0.25, 0.49], [0.75, 0.49], [0.25, 0.75], [0.75, 0.75]]) R(x, y - up, 0.012, C.ML);
  // 2本の 太い うで（色の かざり）
  for (const sx of [-1, 1]) {
    const x0 = 0.5 + sx * 0.3, x1 = 0.5 + sx * 0.4;
    g.line([[x0, 0.5 - up], [x1, 0.62]], C.MD, 20);
    g.line([[x0, 0.5 - up], [x1, 0.62]], C.M, 15);
    R(x1, 0.66, 0.07, C.BD);
    R(x1, 0.66, 0.058, C.B);
    if (key === 'red') {
      // 火の あな
      for (let i = 0; i < 3; i++) R(x1 - 0.03 + i * 0.03, 0.66, 0.01, C.X);
      if (f % 2) spark(g, x1, 0.6, 0.025, C.X, '#ffffff');
    } else if (key === 'blue') {
      // 水の ノズル
      g.rect(x1 - 0.02, 0.7, 0.04, 0.05, C.MD);
      R(x1, 0.76, 0.02, C.X);
      if (f % 2) R(x1, 0.8, 0.012, C.X);
    } else {
      // いなずまの コイル
      for (let i = 0; i < 3; i++) g.line([[x1 - 0.05, 0.62 + i * 0.03], [x1 + 0.05, 0.62 + i * 0.03]], C.MD, 2);
      g.poly([[x1 - 0.01, 0.56], [x1 + 0.03, 0.6], [x1, 0.6], [x1 + 0.02, 0.64], [x1 - 0.03, 0.59], [x1, 0.59]], f % 2 ? C.X : '#ffffff');
    }
  }
  // 肩の ライト
  R(0.24, 0.42 - up, 0.03, C.E);
  R(0.76, 0.42 - up, 0.03, f % 2 ? C.E : C.ML);
  // 上の ガラスの ドームと ワイダム
  g.rect(0.36, 0.38 - up, 0.28, 0.05, C.MD);
  g.ell(0.5, 0.28 - up, 0.17, 0.15, C.GD);
  g.ell(0.5, 0.285 - up, 0.155, 0.135, C.G);
  doctorFace(g, 0.5, 0.29 - up, 0.085, C, f);
  g.ell(0.42, 0.2 - up, 0.03, 0.05, C.GL);
}

// ───── カプセル（96×96）─────
function capsule(g0, f) {
  const g = fit(g0, 96);
  const C = WD_PAL('red');
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  // けむり
  for (const [x, y, r] of [[0.42, 0.9, 0.07], [0.56, 0.93, 0.06], [0.5, 0.86, 0.05]]) R(x + (f % 2 ? 0.02 : 0), y, r, C.ML);
  // プロペラ
  g.line([[0.5, 0.18], [0.5, 0.08]], C.MD, 3);
  const w = f % 2 ? 0.24 : 0.16;
  g.ell(0.5, 0.07, w, 0.025, C.M);
  // たまごの 形の 体
  g.ell(0.5, 0.5, 0.3, 0.34, C.MD);
  g.ell(0.5, 0.49, 0.28, 0.32, C.ML);
  g.rect(0.22, 0.6, 0.56, 0.05, C.B);
  // まど
  R(0.5, 0.42, 0.17, C.MD);
  R(0.5, 0.42, 0.15, C.G);
  doctorFace(g, 0.5, 0.44, 0.09, C, f);
  g.ell(0.43, 0.35, 0.025, 0.04, C.GL);
  // あせ
  R(0.68, 0.3 + (f % 2 ? 0.02 : 0), 0.02, C.QL);
}

// ───── ワイダム（96×128。立った すがた）─────
function doctor(g0, f) {
  const g = fit(g0, 96);
  const C = WD_PAL('red');
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  g.ell(0.5, 0.96, 0.26, 0.025, C.K);
  // 足
  g.rect(0.38, 0.8, 0.08, 0.14, C.K);
  g.rect(0.54, 0.8, 0.08, 0.14, C.K);
  // 白衣
  g.poly([[0.3, 0.42], [0.7, 0.42], [0.76, 0.86], [0.24, 0.86]], '#b8b8c8');
  g.poly([[0.31, 0.43], [0.69, 0.43], [0.74, 0.85], [0.26, 0.85]], C.Wh);
  g.line([[0.5, 0.44], [0.5, 0.84]], '#b8b8c8', 2);
  g.rect(0.42, 0.44, 0.16, 0.08, C.Q);
  // うで（右手を 上げる）
  g.line([[0.32, 0.48], [0.2, 0.66]], C.Wh, 8);
  R(0.2, 0.68, 0.035, C.S);
  const ry = f % 2 ? 0.26 : 0.3;
  g.line([[0.68, 0.48], [0.8, ry]], C.Wh, 8);
  R(0.81, ry - 0.02, 0.035, C.S);
  // 顔
  doctorFace(g, 0.5, 0.3, 0.13, C, f);
}

export function addC12cArt(ART) {
  // 色がえ（今の 絵。新しい 絵では ない）。大きさを かえる 物は size だけ かえる（かき方は わりあい なので そのまま）
  const re = (base, tint, k = 1) => (ART[base] ? { ...ART[base], ...(k !== 1 ? { size: ART[base].size.map((v) => Math.round(v * k)) } : {}), tint } : null);
  const set = (id, v) => { if (v) ART[id] = v; };
  set('c12c_frog', re('dry_frog', { hueTo: 30, sat: 0.45, light: 0.9 }, 1.2));
  set('c12c_vulture', re('sand_vulture', { hueTo: 20, sat: 0.4, light: 0.75 }));
  set('c12c_bonefish', re('bone_fish', { hueTo: 40, sat: 0.12, light: 1.2 }, 1.2));
  set('c12c_guard', re('clockwork_guard', { hueTo: 210, sat: 0.15, light: 1.05 }));
  set('c12c_beetle', re('gear_beetle', { hueTo: 205, sat: 0.6, light: 0.95 }));
  set('c12c_spider', re('clock_spider', { hueTo: 15, sat: 0.6, light: 0.8 }));
  // ボス（2倍の こまかさ。monsters-c12c.js の artScale 0.5）
  ART.c12c_bubbleboy = { size: [160, 176], npc: 0.6, pal: pal(BB), draw: bubbleBoy };
  ART.c12c_bubble_ball = { size: [96, 96], pal: pal(BL), draw: ball };
  ART.c12c_waidam = { size: [200, 200], npc: 0.6, pal: pal(WD_PAL('red')), draw: (g, f) => machine(g, f, 'red') };
  ART.c12c_waidam_blue = { size: [200, 200], npc: 0.6, pal: pal(WD_PAL('blue')), draw: (g, f) => machine(g, f, 'blue') };
  ART.c12c_waidam_yellow = { size: [200, 200], npc: 0.6, pal: pal(WD_PAL('yellow')), draw: (g, f) => machine(g, f, 'yellow') };
  ART.c12c_capsule = { size: [96, 96], npc: 0.6, pal: pal({ ...WD_PAL('red'), b: '#b8b8c8' }), draw: capsule };
  ART.c12c_doctor = { size: [96, 128], npc: 0.6, pal: pal({ ...WD_PAL('red'), b: '#b8b8c8' }), draw: doctor };
}
