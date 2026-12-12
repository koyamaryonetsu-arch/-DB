// 第4部 第1章 第4幕（B）「みなもとの約束」の 魔物・ポケットロボ・水のみ竜 ガブリュウ の え（shared/data/monsters-c12d.js）
// render/c9b-art.js の addC9bArt の さいごで addC12dArt を よぶ。かきかたは c12c-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色がえ 6しゅ（今 ある 絵。新しい 絵では ない）… たきうらコウモリ（つららコウモリ）・こけむしゴーレム（ストーンゴーレム）・
//   いわしみずモグラ（岩もぐら）・みなもとぷるりん（マリンぷるりん）・みずうみガニ（よろいガニを 1.2ばい）・あおぬしウオ（しずくウオ）
// ・ポケットロボ（2倍の こまかさ。192×192・artScale: 0.5）… ワイダムの 古い ロボ（さびた 四角い 体・つぎはぎ・太い うで・2本の 足）。
//   頭の ガラスの まどに ポケット団の 3人の 顔（ムーサ・コージ・ニャンジ）。むねに ポケットの しるしの はり紙
// ・ロボから 出て くる 3人（c12d_musa・c12d_koji・c12d_nyanji）は 第1幕の ポケット団の え（c12a-art.js）を そのまま 使う
// ・ガブリュウ（2倍の こまかさ。224×192・artScale: 0.5）… 湖に 体を しずめた 大きな 青い 竜（長い 首・ひれの ような 耳・
//   まるい 大きな 目・あごの 下の ふくろ）。コマ 0・1 … ふつう ／ 2・3 … 湖に 口を 近づけた（水を 飲もうと して いる）
// ・ねむった ガブリュウ（c12d_gabryu_sleep。224×160）… まるく なって ねむる・Zzz（台本の showMon でも 使える）
//   もとの お話の ない オリジナル
import { fit, spark, bez } from './ch3-draw.js?v=a6da5a1da926';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── ポケットロボ（192×192）─────
const RB = {
  M: '#8a7e6a', MD: '#5a4e3e', ML: '#b8aa90', // さびた 金属
  R: '#a8562a', RL: '#d08a5a', // さび
  P: '#6a8aa8', PD: '#3a5a78', // つぎはぎの 板
  G: '#bfe6ff', GD: '#7ab8d8', GL: '#e6fbff', // ガラスの まど
  W: '#f4f4f8', Y: '#ffd860', B: '#3a6ad8', K: '#1a1026', E: '#ff4a4a',
  // 3人の 顔（c12a-art.js と 同じ 色）
  S: '#f8d8b8', HM: '#e0508a', HK: '#6a6ad8', C: '#f4e6c0', CY: '#ffd040',
};
function robo(g0, f) {
  const g = fit(g0, 192);
  const C = RB;
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const up = f % 2 ? 0.008 : 0;
  // かげ
  g.ell(0.5, 0.95, 0.36, 0.03, C.K);
  // 足（太い つつ・四角い 足）
  for (const sx of [0.36, 0.64]) {
    g.rect(sx - 0.06, 0.7, 0.12, 0.18, C.MD);
    g.rect(sx - 0.05, 0.71, 0.1, 0.16, C.M);
    for (let i = 0; i < 3; i++) g.rect(sx - 0.05, 0.74 + i * 0.045, 0.1, 0.01, C.MD);
    g.rect(sx - 0.09, 0.87, 0.18, 0.06, C.MD);
  }
  // 体（さびた 四角）
  g.rect(0.24, 0.4 - up, 0.52, 0.34, C.MD);
  g.rect(0.26, 0.42 - up, 0.48, 0.3, C.M);
  g.rect(0.26, 0.42 - up, 0.48, 0.04, C.ML);
  // さびと つぎはぎ
  g.ell(0.32, 0.66 - up, 0.04, 0.025, C.R);
  g.ell(0.68, 0.52 - up, 0.03, 0.02, C.RL);
  g.rect(0.6, 0.6 - up, 0.1, 0.08, C.PD);
  g.rect(0.605, 0.605 - up, 0.09, 0.07, C.P);
  for (const [x, y] of [[0.61, 0.61], [0.685, 0.61], [0.61, 0.665], [0.685, 0.665]]) R(x, y - up, 0.006, C.ML);
  // むねの はり紙（ポケットの しるし）
  g.rect(0.36, 0.52 - up, 0.16, 0.14, C.W);
  g.poly([[0.39, 0.55 - up], [0.49, 0.55 - up], [0.48, 0.61 - up], [0.44, 0.63 - up], [0.4, 0.61 - up]], C.B);
  spark(g, 0.44, 0.585 - up, 0.02, C.Y);
  // ボルト
  for (const [x, y] of [[0.28, 0.45], [0.72, 0.45], [0.28, 0.7], [0.72, 0.7]]) R(x, y - up, 0.01, C.ML);
  // うで（太い じゃばら・大きな 手）
  for (const sx of [-1, 1]) {
    const x0 = 0.5 + sx * 0.25, x1 = 0.5 + sx * 0.38, y1 = sx < 0 ? 0.66 : 0.6 - (f % 2 ? 0.03 : 0);
    g.line([[x0, 0.46 - up], [x1, y1]], C.MD, 18);
    g.line([[x0, 0.46 - up], [x1, y1]], C.M, 13);
    for (let i = 1; i < 4; i++) {
      const t = i / 4;
      R(x0 + (x1 - x0) * t, 0.46 - up + (y1 - 0.46 + up) * t, 0.025, C.MD);
    }
    R(x1, y1 + 0.04, 0.065, C.MD);
    R(x1, y1 + 0.04, 0.052, C.ML);
    g.line([[x1 - 0.03, y1 + 0.08], [x1 - 0.04, y1 + 0.12]], C.MD, 4);
    g.line([[x1 + 0.03, y1 + 0.08], [x1 + 0.04, y1 + 0.12]], C.MD, 4);
  }
  // 頭（ガラスの まどの ドーム）と 3人の 顔
  g.rect(0.34, 0.36 - up, 0.32, 0.05, C.MD);
  g.ell(0.5, 0.26 - up, 0.2, 0.14, C.GD);
  g.ell(0.5, 0.265 - up, 0.185, 0.125, C.G);
  const fy = 0.28 - up;
  // ムーサ（左）
  g.ell(0.4, fy - 0.03, 0.05, 0.03, C.HM);
  R(0.4, fy, 0.035, C.S);
  g.poly([[0.36, fy - 0.02], [0.33, fy + 0.05], [0.36, fy + 0.04]], C.HM);
  // コージ（まん中）
  g.ell(0.5, fy - 0.03, 0.045, 0.028, C.HK);
  R(0.5, fy, 0.035, C.S);
  // ニャンジ（右）
  R(0.6, fy, 0.04, C.C);
  for (const s of [-1, 1]) g.poly([[0.6 + s * 0.01, fy - 0.03], [0.6 + s * 0.04, fy - 0.07], [0.6 + s * 0.04, fy - 0.01]], C.C);
  R(0.6, fy - 0.02, 0.01, C.CY);
  // 目（3人 とも 小さく）
  for (const x of [0.39, 0.41, 0.49, 0.51, 0.59, 0.61]) R(x, fy + 0.002, 0.006, C.K);
  // まどの 光
  g.ell(0.42, 0.19 - up, 0.03, 0.04, C.GL);
  // アンテナと 赤い ランプ
  g.line([[0.5, 0.12 - up], [0.5, 0.05 - up]], C.MD, 3);
  R(0.5, 0.045 - up, 0.02, f % 2 ? C.E : C.RL);
  // 古い ロボの けむり
  for (const [x, y, r] of [[0.74, 0.36, 0.02], [0.77, 0.31, 0.015]]) R(x + (f % 2 ? 0.01 : 0), y - up, r, C.ML);
}

// ───── ガブリュウ（224×192）─────
const GB = {
  B: '#3a7ac8', BD: '#1e4a8a', BL: '#8ac0f0', // 体
  F: '#5ad0c8', FD: '#2a9a96', // ひれ・耳
  U: '#d8ecff', // おなか
  W: '#2a68b0', WL: '#7ab0e6', WD: '#1a3a6a', // 湖
  Y: '#ffe06a', K: '#1a1026', P: '#ff9ab0',
};
function gabryuBody(g, C, k, f, lean) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const up = f % 2 ? 0.008 : 0;
  // 湖の 水面（足もと）
  g.ell(0.5, 0.86, 0.48, 0.08, C.WD);
  g.ell(0.5, 0.85, 0.46, 0.065, C.W);
  for (let i = 0; i < 6; i++) g.ell(0.12 + i * 0.15 + (f % 2 ? 0.02 : 0), 0.84, 0.05, 0.012, C.WL);
  // しっぽ（水から 出た 先）
  g.line(bez([[0.82, 0.82], [0.94, 0.7], [0.96, 0.56 - up], [0.88, 0.5]], 12), C.BD, 12);
  g.line(bez([[0.82, 0.82], [0.94, 0.7], [0.96, 0.56 - up], [0.88, 0.5]], 12), C.B, 8);
  g.poly([[0.88, 0.5], [0.82, 0.44], [0.92, 0.46]], C.F);
  // 体（水から 出た せなか）
  g.ell(0.58, 0.72 - up, 0.3, 0.17, C.BD);
  g.ell(0.58, 0.71 - up, 0.28, 0.155, C.B);
  g.ell(0.52, 0.66 - up, 0.12, 0.05, C.BL);
  // せなかの ひれ
  for (const [x, y] of [[0.48, 0.57], [0.58, 0.56], [0.68, 0.58]]) g.poly([[x - 0.03, y + 0.03 - up], [x, y - 0.05 - up], [x + 0.03, y + 0.03 - up]], C.F);
  // 首（lean … 湖に 口を 近づける）
  const hx = lean ? 0.22 : 0.3, hy = lean ? 0.62 : 0.26;
  const neck = lean ? [[0.48, 0.66], [0.36, 0.52], [0.28, 0.54], [hx + 0.04, hy - 0.02]] : [[0.48, 0.66], [0.4, 0.5], [0.3, 0.42], [hx + 0.02, hy + 0.08]];
  g.line(bez(neck, 12), C.BD, 30);
  g.line(bez(neck, 12), C.B, 24);
  g.line(bez(neck.map(([x, y]) => [x + 0.02, y + 0.02]), 12), C.U, 8);
  // 頭
  g.ell(hx, hy - up, 0.13, 0.1, C.BD);
  g.ell(hx, hy - 0.005 - up, 0.12, 0.09, C.B);
  // 鼻づら（前へ）
  g.ell(hx - 0.1, hy + 0.03 - up, 0.07, 0.05, C.B);
  g.ell(hx - 0.14, hy + 0.02 - up, 0.012, 0.008, C.BD);
  // あごの 下の ふくろ（水を ためる）
  g.ell(hx - 0.04, hy + 0.08 - up, 0.06, 0.035, C.U);
  // ひれの ような 耳
  for (const s of [-1, 1]) g.poly([[hx + 0.05, hy - 0.04 - up], [hx + 0.14 + s * 0.02, hy - 0.12 + s * 0.03 - up], [hx + 0.1, hy - up]], C.F);
  // まるい 大きな 目（lean … 目を ほそめる）
  if (lean) g.line([[hx - 0.02, hy - 0.02 - up], [hx + 0.04, hy - 0.025 - up]], C.K, 3);
  else {
    R(hx + 0.01, hy - 0.02 - up, 0.035, '#ffffff');
    R(hx, hy - 0.015 - up, 0.02, C.K);
    R(hx - 0.006, hy - 0.025 - up, 0.007, '#ffffff');
  }
  // 口
  if (lean) {
    // 口を 水に つけて いる（水の わ）
    for (let i = 0; i < 3; i++) g.ell(hx - 0.14, 0.8 + i * 0.012, 0.04 + i * 0.03 + (f % 2 ? 0.01 : 0), 0.01 + i * 0.006, C.WL);
  } else g.line([[hx - 0.16, hy + 0.05 - up], [hx - 0.06, hy + 0.055 - up]], C.BD, 2);
  // ほっぺ
  g.ell(hx + 0.02, hy + 0.03 - up, 0.02, 0.012, C.P);
}
function gabryu(g0, f) {
  const g = fit(g0, 224);
  gabryuBody(g, GB, g.w / g.h, f, f >= 2);
}
// ねむった ガブリュウ（224×160）… 湖の ほとりで まるく なる・Zzz
function gabryuSleep(g0, f) {
  const g = fit(g0, 224);
  const C = GB;
  const k = g.w / g.h;
  const breath = f % 2 ? 0.01 : 0;
  // 湖の ほとり
  g.ell(0.5, 0.88, 0.48, 0.07, C.W);
  g.ell(0.5, 0.88, 0.42, 0.04, C.WL);
  // まるく なった 体
  g.ell(0.52, 0.66, 0.32 + breath, 0.2 + breath, C.BD);
  g.ell(0.52, 0.65, 0.3 + breath, 0.185 + breath, C.B);
  g.ell(0.48, 0.58, 0.14, 0.06, C.BL);
  for (const [x, y] of [[0.42, 0.48], [0.52, 0.46], [0.62, 0.48]]) g.poly([[x - 0.03, y + 0.03], [x, y - 0.04], [x + 0.03, y + 0.03]], C.F);
  // しっぽを まいて いる
  g.line(bez([[0.78, 0.74], [0.86, 0.82], [0.6, 0.86], [0.34, 0.8]], 12), C.BD, 12);
  g.line(bez([[0.78, 0.74], [0.86, 0.82], [0.6, 0.86], [0.34, 0.8]], 12), C.B, 8);
  // 頭（しっぽの 上に のせる）
  g.ell(0.3, 0.7, 0.12, 0.09, C.BD);
  g.ell(0.3, 0.695, 0.11, 0.08, C.B);
  g.ell(0.2, 0.72, 0.06, 0.045, C.B);
  g.poly([[0.36, 0.64], [0.44, 0.56], [0.4, 0.67]], C.F);
  // とじた 目・にっこり
  g.line(bez([[0.27, 0.68], [0.3, 0.7], [0.33, 0.68]], 6), C.K, 2.4);
  g.line(bez([[0.17, 0.75], [0.2, 0.77], [0.23, 0.75]], 6), C.BD, 2);
  g.ell(0.32, 0.72, 0.02, 0.012, C.P);
  // Zzz
  const z = (x, y, s) => g.line([[x, y], [x + s, y], [x, y + s * k], [x + s, y + s * k]], C.WL, 2);
  z(0.16, 0.42 - breath * 2, 0.05);
  z(0.24, 0.32 - breath * 2, 0.04);
  z(0.3, 0.24 - breath * 2, 0.03);
}

export function addC12dArt(ART) {
  // 色がえ（今の 絵。新しい 絵では ない）。大きさを かえる 物は size だけ かえる（かき方は わりあい なので そのまま）
  const re = (base, tint, kk = 1) => (ART[base] ? { ...ART[base], ...(kk !== 1 ? { size: ART[base].size.map((v) => Math.round(v * kk)) } : {}), tint } : null);
  const set = (id, v) => { if (v) ART[id] = v; };
  set('c12d_bat', re('ice_bat', { hueTo: 175, sat: 0.55, light: 0.8 }));
  set('c12d_golem', re('golem', { hueTo: 105, sat: 0.4, light: 0.85 }));
  set('c12d_mole', re('rock_mole', { hueTo: 30, sat: 0.35, light: 0.75 }));
  set('c12d_slime', re('marine_slime', { hueTo: 190, sat: 0.5, light: 1.15 }));
  set('c12d_crab', re('armor_crab', { hueTo: 245, sat: 0.45, light: 0.9 }, 1.2));
  set('c12d_fish', re('c10b_fish', { hueTo: 225, sat: 0.7, light: 0.75 }));
  // ボス（2倍の こまかさ。monsters-c12d.js の artScale 0.5）
  ART.c12d_robo = { size: [192, 192], npc: 0.6, pal: pal(RB), draw: robo };
  ART.c12d_gabryu = { size: [224, 192], npc: 0.6, pal: pal(GB), draw: gabryu };
  ART.c12d_gabryu_sleep = { size: [224, 160], npc: 0.6, pal: pal(GB), draw: gabryuSleep };
  // ロボから 出て くる 3人は 第1幕の ポケット団の え（c12a-art.js。addC12aArt の あとに よばれる）
  for (const [id, from] of [['c12d_musa', 'c12a_musa'], ['c12d_koji', 'c12a_koji'], ['c12d_nyanji', 'c12a_nyanji']]) if (ART[from]) ART[id] = ART[from];
}
