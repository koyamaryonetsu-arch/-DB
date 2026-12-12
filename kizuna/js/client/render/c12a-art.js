// 第4部 第1章 第1幕（B）「流れついた手紙」の 魔物・ポケット団・大ダコ の え（shared/data/monsters-c12a.js）
// render/c9b-art.js の addC9bArt の さいごで addC12aArt を よぶ。かきかたは c11a-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色ちがい 6しゅ（今 ある 絵。新しい 絵では ない）… もりのこだま（古木の子ども）・もりかげオオカミ（ほしかげオオカミ）・
//   ふなのりミイラ（ミイラ兵）・すなぶねサソリ（サソリ兵）・つきわたひつじ（雲ひつじ）・つきうさぎ（ときうさぎ）
// ・ボスは 2倍の こまかさ（size は 2倍で かき、artScale: 0.5）
//   ムーサ … 長い ピンクの かみ・白い 服に ポケットの しるし（星つきの ポケット）・リボンの ムチ
//   コージ … みじかい 青むらさきの かみ・白い 服に ポケットの しるし・赤い 花
//   ニャンジ … 2本足で 立つ クリーム色の ねこ・おでこに 金の ボタン・道具の ふくろ
//     ムーサ・コージの コマ 2・3 … 名のりの ポーズ（うでを 上げる・きらきら）
//   大ダコ … 赤い 大きな 頭・おこった 目・足の ねもと。頭の 上に 小さな ポケット団（3人）。コマ 2・3 … 目を 回す（ポケット団は いない）
//   大ダコの足 … 海から 出た 太い 足（すいばん）。コマ 2・3 … ぐったり
//   もとの 作品の しるし（R の 文字）・ふく・顔は 使わない
import { fit, spark, bez } from './ch3-draw.js?v=0be2d07988a7';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── ポケット団の 服（2人 おそろい）─────
const PK = {
  W: '#f4f4f8', WD: '#c8c8d8', // 白い 服
  K: '#1a1026', KD: '#2a2a3a', // 手ぶくろ・ブーツ
  S: '#f8d8b8', SD: '#d8b090', // はだ
  P: '#3a6ad8', PL: '#8ab0ff', // ポケットの しるし
  Y: '#ffd860', // 星
  M: '#e0508a', ML: '#ff8ab8', MD: '#a8306a', // ムーサの かみ
  B: '#6a6ad8', BL: '#9a9aff', BD: '#4040a0', // コージの かみ
  R: '#e83a4a', G: '#3a9a4a', // 花・くき
  L: '#ff6ab0', // リボン
  E: '#2a6a3a', // コージの 目
};
// ポケットの しるし（むねの まん中。星つき）
function pocketMark(g, cx, cy, s) {
  g.poly([[cx - s, cy - s * 0.6], [cx + s, cy - s * 0.6], [cx + s * 0.85, cy + s * 0.7], [cx, cy + s], [cx - s * 0.85, cy + s * 0.7]], PK.P);
  g.rect(cx - s, cy - s * 0.6, s * 2, s * 0.35, PK.PL);
  spark(g, cx, cy + s * 0.25, s * 0.45, PK.Y, '#ffffff');
}
// 人の 体（白い 服・ブーツ・手ぶくろ）。pose … 名のりの ポーズ（うでを 上げる）
function trioBody(g, k, pose, up, side) {
  const C = PK;
  // 足（ブーツ）
  for (const x of [0.42, 0.58]) {
    g.rect(x - 0.05, 0.7 - up, 0.1, 0.18, C.WD);
    g.rect(x - 0.055, 0.82, 0.11, 0.1, C.K);
  }
  // 体（白い 服）
  g.poly([[0.32, 0.4 - up], [0.68, 0.4 - up], [0.66, 0.74 - up], [0.34, 0.74 - up]], C.WD);
  g.poly([[0.34, 0.41 - up], [0.66, 0.41 - up], [0.64, 0.72 - up], [0.36, 0.72 - up]], C.W);
  g.rect(0.34, 0.68 - up, 0.32, 0.04, C.KD);
  pocketMark(g, 0.5, 0.52 - up, 0.06);
  // うで
  if (pose) {
    // 名のり: かた手を 高く・もう かた手は こしに
    const hx = side > 0 ? 0.82 : 0.18;
    g.line([[side > 0 ? 0.66 : 0.34, 0.44 - up], [hx, 0.2 - up]], C.W, 9);
    g.ell(hx, 0.18 - up, 0.05, 0.05 * k, C.K);
    const ox = side > 0 ? 0.3 : 0.7;
    g.line([[side > 0 ? 0.34 : 0.66, 0.44 - up], [ox, 0.58 - up]], C.W, 9);
    g.ell(ox, 0.6 - up, 0.04, 0.04 * k, C.K);
  } else {
    g.line([[0.34, 0.44 - up], [0.26, 0.62 - up]], C.W, 9);
    g.ell(0.26, 0.64 - up, 0.045, 0.045 * k, C.K);
    g.line([[0.66, 0.44 - up], [0.74, 0.62 - up]], C.W, 9);
    g.ell(0.74, 0.64 - up, 0.045, 0.045 * k, C.K);
  }
}
function face(g, k, hx, hy, eye, happy) {
  const C = PK;
  g.ell(hx, hy, 0.12, 0.12 * k, C.SD);
  g.ell(hx, hy - 0.004, 0.115, 0.115 * k, C.S);
  for (const ex of [hx - 0.045, hx + 0.045]) {
    g.ell(ex, hy, 0.026, 0.032 * k, C.W);
    g.ell(ex, hy + 0.004, 0.016, 0.02 * k, eye);
    g.ell(ex - 0.006, hy - 0.006, 0.006, 0.006 * k, C.W);
  }
  if (happy) g.line(bez([[hx - 0.03, hy + 0.05], [hx, hy + 0.075], [hx + 0.03, hy + 0.05]], 6), '#a83a3a', 2);
  else g.line([[hx - 0.025, hy + 0.06], [hx + 0.025, hy + 0.055]], '#a83a3a', 2);
}

// ───── ムーサ（112×144）─────
function musa(g0, f) {
  const g = fit(g0, 112);
  const C = PK;
  const k = g.w / g.h;
  const pose = f >= 2;
  const up = f % 2 ? 0.008 : 0;
  // 長い かみ（うしろ。大きく くるん）
  g.poly([[0.38, 0.12 - up], [0.2, 0.3], [0.1, 0.56 - up], [0.2, 0.72], [0.3, 0.5], [0.36, 0.34]], C.MD);
  g.poly([[0.4, 0.13 - up], [0.24, 0.3], [0.16, 0.54 - up], [0.24, 0.66], [0.32, 0.48], [0.38, 0.33]], C.M);
  g.ell(0.18, 0.66 - up, 0.06, 0.05 * k, C.M);
  trioBody(g, k, pose, up, -1);
  // リボンの ムチ（右手から）
  const rx = pose ? 0.7 : 0.74, ry = pose ? 0.6 : 0.64;
  g.line(bez([[rx, ry - up], [0.9, ry - 0.2], [0.98, ry + 0.06], [0.86, ry + 0.2]], 12), C.L, 3);
  // 顔・前がみ
  const hx = 0.5, hy = 0.26 - up;
  face(g, k, hx, hy, '#2a5ab0', pose);
  g.poly([[hx - 0.13, hy - 0.02], [hx - 0.1, hy - 0.13], [hx + 0.08, hy - 0.14], [hx + 0.14, hy - 0.04], [hx + 0.04, hy - 0.08], [hx - 0.04, hy - 0.05]], C.M);
  g.ell(hx + 0.08, hy - 0.11, 0.04, 0.03, C.ML);
  // イヤリング（金の 星）
  spark(g, hx - 0.12, hy + 0.05, 0.02, C.Y);
  if (pose) for (const [x, y] of [[0.12, 0.12], [0.86, 0.3], [0.9, 0.08]]) spark(g, x, y + (f % 2 ? 0.02 : 0), 0.035, C.Y);
}
// ───── コージ（112×144）─────
function koji(g0, f) {
  const g = fit(g0, 112);
  const C = PK;
  const k = g.w / g.h;
  const pose = f >= 2;
  const up = f % 2 ? 0.008 : 0;
  trioBody(g, k, pose, up, 1);
  // 赤い 花（左手）
  const fx = pose ? 0.3 : 0.26, fy = pose ? 0.58 : 0.62;
  g.line([[fx, fy - up], [fx - 0.04, fy - 0.12 - up]], C.G, 2);
  g.ell(fx - 0.04, fy - 0.14 - up, 0.035, 0.035 * k, C.R);
  g.ell(fx - 0.04, fy - 0.14 - up, 0.015, 0.015 * k, '#ff9aa0');
  // 顔・かみ（みじかい・前がみが さらり）
  const hx = 0.5, hy = 0.26 - up;
  g.ell(hx, hy - 0.04, 0.13, 0.1 * k, C.BD);
  face(g, k, hx, hy, C.E, pose);
  g.poly([[hx - 0.13, hy - 0.03], [hx - 0.1, hy - 0.13], [hx + 0.1, hy - 0.14], [hx + 0.14, hy - 0.02], [hx + 0.06, hy - 0.06], [hx + 0.02, hy + 0.02], [hx - 0.04, hy - 0.06]], C.B);
  g.ell(hx - 0.04, hy - 0.1, 0.05, 0.025, C.BL);
  if (pose) for (const [x, y] of [[0.88, 0.12], [0.14, 0.3], [0.1, 0.08]]) spark(g, x, y + (f % 2 ? 0.02 : 0), 0.035, C.Y);
}
// ───── ニャンジ（80×96）─────
const NY = {
  C: '#f4e6c0', CD: '#d0bc8a', CL: '#fff8e0', // 毛
  E: '#e8a0a0', // 耳の 中
  Y: '#ffd040', YD: '#c89a20', // 金の ボタン
  BG: '#a07040', BGD: '#704a28', // ふくろ
  K: '#1a1026', W: '#ffffff', N: '#e86a7a',
};
function nyanji(g0, f) {
  const g = fit(g0, 80);
  const C = NY;
  const k = g.w / g.h;
  const fr = f % 2;
  const up = fr ? 0.01 : 0;
  // しっぽ
  g.line(bez([[0.62, 0.72], [0.86, 0.7], [0.9, 0.5], [0.8, 0.4 + (fr ? 0.03 : 0)]], 10), C.CD, 5);
  // 足
  for (const x of [0.42, 0.58]) g.ell(x, 0.9, 0.07, 0.04 * k, C.CD);
  // 体
  g.ell(0.5, 0.68 - up, 0.17, 0.2 * k * 0.95, C.CD);
  g.ell(0.5, 0.67 - up, 0.15, 0.18 * k * 0.95, C.C);
  g.ell(0.5, 0.71 - up, 0.08, 0.1 * k, C.CL);
  // ふくろ（右手。道具が のぞく）
  g.line([[0.62, 0.6 - up], [0.74, 0.66]], C.C, 6);
  g.ell(0.8, 0.7, 0.09, 0.09 * k, C.BGD);
  g.ell(0.8, 0.69, 0.08, 0.08 * k, C.BG);
  g.ell(0.78, 0.6, 0.03, 0.03 * k, '#3a3a3a'); // ばくだん
  g.line([[0.78, 0.58], [0.8, 0.54]], '#ffb040', 1.5);
  // 左手（グー）
  g.line([[0.38, 0.6 - up], [0.28, 0.52 - up * 2]], C.C, 6);
  g.ell(0.27, 0.51 - up * 2, 0.04, 0.04 * k, C.CL);
  // 頭・耳
  const hx = 0.5, hy = 0.34 - up;
  for (const s of [-1, 1]) {
    g.poly([[hx + s * 0.08, hy - 0.12], [hx + s * 0.2, hy - 0.3], [hx + s * 0.22, hy - 0.06]], C.CD);
    g.poly([[hx + s * 0.1, hy - 0.12], [hx + s * 0.19, hy - 0.25], [hx + s * 0.2, hy - 0.08]], C.E);
  }
  g.ell(hx, hy, 0.24, 0.2 * k * 1.05, C.CD);
  g.ell(hx, hy - 0.005, 0.225, 0.19 * k * 1.05, C.C);
  // おでこの 金の ボタン
  g.ell(hx, hy - 0.1, 0.05, 0.045 * k, C.YD);
  g.ell(hx, hy - 0.103, 0.04, 0.036 * k, C.Y);
  g.ell(hx - 0.012, hy - 0.112, 0.012, 0.01 * k, C.W);
  // 目（ずるそうな 半目）・ひげ・口
  for (const s of [-1, 1]) {
    g.ell(hx + s * 0.08, hy, 0.045, 0.04 * k, C.W);
    g.ell(hx + s * 0.08, hy + 0.006, 0.02, 0.03 * k, C.K);
    g.line([[hx + s * 0.04, hy - 0.035], [hx + s * 0.125, hy - 0.025]], C.CD, 2.4);
    for (const dy of [0.04, 0.07]) g.line([[hx + s * 0.12, hy + dy], [hx + s * 0.28, hy + dy - 0.02]], C.K, 1);
  }
  g.ell(hx, hy + 0.05, 0.02, 0.014, C.N);
  g.line(bez([[hx - 0.05, hy + 0.07], [hx - 0.02, hy + 0.1], [hx, hy + 0.075], [hx + 0.02, hy + 0.1], [hx + 0.05, hy + 0.07]], 8), C.K, 1.4);
  // きば
  g.poly([[hx - 0.03, hy + 0.08], [hx - 0.02, hy + 0.11], [hx - 0.01, hy + 0.08]], C.W);
}

// ───── 大ダコ（本体。224×192）─────
const TK = {
  R: '#d84a3a', RD: '#9a2a22', RL: '#f08070', // 体
  S: '#f8c0b0', // すいばん
  W: '#ffffff', K: '#1a1026', Y: '#ffe060',
  O: '#2a5a9a', OL: '#6aa0e0', OD: '#1a3a6a', // 海
};
function octopus(g0, f) {
  const g = fit(g0, 224);
  const C = TK;
  const k = g.w / g.h;
  const dizzy = f >= 2;
  const fr = f % 2;
  const up = fr ? 0.01 : 0;
  // 海の 波（足もとだけ。まるく）
  g.ell(0.5, 0.84, 0.46, 0.07, C.OD);
  g.ell(0.5, 0.83, 0.44, 0.055, C.O);
  for (let i = 0; i < 5; i++) g.ell(0.18 + i * 0.16 + (fr ? 0.02 : 0), 0.82, 0.06, 0.014, C.OL);
  // 足の ねもと（海から 少し）
  for (const [x, s] of [[0.22, -1], [0.38, -1], [0.62, 1], [0.78, 1]]) {
    g.line(bez([[x, 0.8], [x + s * 0.04, 0.72 - up], [x + s * 0.09, 0.76]], 8), C.RD, 16);
    g.line(bez([[x, 0.8], [x + s * 0.04, 0.72 - up], [x + s * 0.09, 0.76]], 8), C.R, 12);
  }
  // 頭（大きな ドーム）
  g.ell(0.5, 0.5 - up, 0.34, 0.36 * k * 0.86, C.RD);
  g.ell(0.5, 0.49 - up, 0.32, 0.34 * k * 0.86, C.R);
  g.ell(0.4, 0.32 - up, 0.1, 0.07, C.RL);
  for (const [x, y] of [[0.3, 0.55], [0.7, 0.58], [0.62, 0.36], [0.36, 0.42]]) g.ell(x, y - up, 0.025, 0.022 * k, C.RD);
  // 目
  for (const s of [-1, 1]) {
    const ex = 0.5 + s * 0.12, ey = 0.56 - up;
    g.ell(ex, ey, 0.075, 0.075 * k, C.W);
    if (dizzy) {
      // ぐるぐる
      g.line(bez([[ex - 0.04, ey], [ex, ey - 0.05], [ex + 0.04, ey], [ex, ey + 0.04], [ex - 0.02, ey]], 12), C.K, 2);
    } else {
      g.ell(ex + s * -0.01, ey + 0.01, 0.035, 0.04 * k, C.K);
      g.ell(ex - 0.012, ey - 0.012, 0.012, 0.012 * k, C.W);
      // おこった まゆ
      g.line([[ex - s * 0.08, ey - 0.1], [ex + s * 0.06, ey - 0.06]], C.RD, 6);
    }
  }
  // 口（つつ）
  g.ell(0.5, 0.7 - up, 0.06, 0.05 * k, C.RD);
  g.ell(0.5, 0.7 - up, 0.035, 0.03 * k, dizzy ? '#3a1a1a' : C.K);
  if (dizzy) for (let i = 0; i < 3; i++) spark(g, 0.3 + i * 0.2, 0.18 + (fr ? 0.02 : 0), 0.03, C.Y);
  else {
    // 頭の 上の ポケット団（小さな 3人。え だけ）
    const top = 0.17 - up;
    // ムーサ
    g.poly([[0.38, top - 0.02], [0.33, top + 0.06], [0.36, top + 0.08]], PK.M);
    g.rect(0.375, top + 0.02, 0.05, 0.06, PK.W);
    g.ell(0.4, top, 0.03, 0.03 * k, PK.S);
    g.ell(0.4, top - 0.02, 0.032, 0.018 * k, PK.M);
    // コージ
    g.rect(0.475, top + 0.02, 0.05, 0.06, PK.W);
    g.ell(0.5, top, 0.03, 0.03 * k, PK.S);
    g.ell(0.5, top - 0.02, 0.032, 0.018 * k, PK.B);
    // ニャンジ
    g.ell(0.6, top + 0.05, 0.03, 0.03 * k, NY.C);
    g.ell(0.6, top + 0.01, 0.035, 0.032 * k, NY.C);
    for (const s of [-1, 1]) g.poly([[0.6 + s * 0.01, top - 0.01], [0.6 + s * 0.035, top - 0.05], [0.6 + s * 0.035, top]], NY.C);
    g.ell(0.6, top, 0.01, 0.008 * k, NY.Y);
    // ポケットの はた
    g.line([[0.66, top + 0.08], [0.66, top - 0.08]], '#5a3a20', 2);
    g.poly([[0.66, top - 0.08], [0.76, top - 0.05 + (fr ? 0.01 : 0)], [0.66, top - 0.02]], PK.W);
    spark(g, 0.69, top - 0.05, 0.015, PK.P);
  }
}
// ───── 大ダコの足（64×128）─────
function leg(g0, f) {
  const g = fit(g0, 64);
  const C = TK;
  const k = g.w / g.h;
  const limp = f >= 2;
  const sw = f % 2 ? 0.06 : -0.06;
  // 海の 波（足もとだけ）
  g.ell(0.5, 0.93, 0.42, 0.04, C.O);
  g.ell(0.5, 0.92, 0.3, 0.015, C.OL);
  const pts = limp
    ? bez([[0.5, 0.92], [0.7, 0.8], [0.9, 0.86], [0.96, 0.78]], 14)
    : bez([[0.5, 0.92], [0.3 + sw, 0.6], [0.8 - sw, 0.36], [0.46 + sw, 0.08]], 16);
  // 太い 足（下から 先へ 細く）
  for (let i = 0; i < pts.length - 1; i++) {
    const t = i / (pts.length - 1);
    const lw = (limp ? 18 : 22) * (1 - t * 0.75);
    g.line([pts[i], pts[i + 1]], C.RD, lw + 3);
    g.line([pts[i], pts[i + 1]], C.R, lw);
  }
  // すいばん（内がわ）
  for (let i = 1; i < pts.length - 2; i += 2) {
    const t = i / (pts.length - 1);
    const [x, y] = pts[i];
    g.ell(x + 0.04, y, 0.045 * (1 - t * 0.6), 0.03 * k * (1 - t * 0.6), C.S);
  }
  void k;
}

export function addC12aArt(ART) {
  // 色ちがい（今の 絵。新しい 絵では ない）
  if (ART.elder_sprout) ART.c12a_kodama = { ...ART.elder_sprout, tint: { hueTo: 135, sat: 0.7, light: 0.85 } };
  if (ART.star_wolf) ART.c12a_wolf = { ...ART.star_wolf, tint: { hueTo: 95, sat: 0.45, light: 0.8 } };
  if (ART.mummy_soldier) ART.c12a_mummy = { ...ART.mummy_soldier, tint: { hueTo: 200, sat: 0.3, light: 1.1 } };
  if (ART.scorpion_soldier) ART.c12a_scorp = { ...ART.scorpion_soldier, tint: { hueTo: 20, sat: 0.6, light: 0.8 } };
  if (ART.cloud_sheep) ART.c12a_sheep = { ...ART.cloud_sheep, tint: { hueTo: 48, sat: 0.6, light: 1.05 } };
  if (ART.toki_hare) ART.c12a_hare = { ...ART.toki_hare, tint: { hueTo: 50, sat: 0.35, light: 1.2 } };
  // ボス（2倍の こまかさ。monsters-c12a.js の artScale 0.5。台本の showMon でも 大きく）
  ART.c12a_musa = { size: [112, 144], npc: 0.6, pal: pal(PK), draw: musa };
  ART.c12a_koji = { size: [112, 144], npc: 0.6, pal: pal(PK), draw: koji };
  ART.c12a_nyanji = { size: [80, 96], npc: 0.6, pal: pal(NY), draw: nyanji };
  ART.c12a_octopus = { size: [224, 192], npc: 0.6, pal: [...pal(TK), ...pal(PK), ...pal(NY)], draw: octopus };
  ART.c12a_tako_leg = { size: [64, 128], npc: 0.6, pal: pal(TK), draw: leg };
}
