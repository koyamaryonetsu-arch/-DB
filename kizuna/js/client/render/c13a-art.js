// 第4部 第2章 第1幕（B）「食べ物の国」の 魔物・つまみぐい 3きょうだい・みどりの グリンチョ の え（shared/data/monsters-c13a.js）
// render/c9b-art.js の addC9bArt の さいごで addC13aArt を よぶ。かきかたは c12d-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色がえ 6しゅ（今 ある 絵。新しい 絵では ない）… むぎつぶドリ（ひばなドリ）・ころがりイモ（どんぐりん）・チーズネズミ（ひのこネズミ）・
//   ジャムぷるりん（ぷるりん）・もりもりキノコ（こぶしキノコ）・ぬすみばこ（ばけばこ）
// ・つまみぐい 3きょうだい（パック・モグ・ペロ）… いたずらゴブリンの 色がえ（3びき べつの 色・大きさ）
// ・みどりの グリンチョ（2倍の こまかさ。224×224・artScale: 0.5）… みどりの 毛むくじゃら（ぼさぼさの 毛・黄色い 大きな 目・
//   にやっと 笑う 大きな 口・太い まゆ・長い うで・大きな 足）。かたに つぎはぎの ふくろ。
//   コマ 0・1 … ふつう ／ 2・3 … ごちそうの 山（大皿に ケーキ・パン・とり肉・くだもの）を 頭の 上に 抱えあげた（前ぶれ）
// ・すわりこんだ グリンチョ（c13a_grincho_sit。224×176）… ぺたんと すわって、目を こすって ないて いる（なみだ・からの ふくろ）
//   もとの お話の 名前・え は 使わない（毛の 色が みどり いがいは べつの すがた）
import { fit, bez } from './ch3-draw.js?v=9dd8a46ba8ff';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── グリンチョ ─────
const GR = {
  G: '#5aa83a', GD: '#2e6a24', GL: '#8ad860', // 毛
  U: '#c8e890', // おなかの 毛
  Y: '#ffe84a', YD: '#e0a020', // 目
  M: '#3a1020', T: '#fffbe0', P: '#e87890', // 口・歯・した
  S: '#8a5a2a', SD: '#5a3a1a', SL: '#c89a5a', // ふくろ
  B: '#e0a050', BL: '#f8d090', // パン
  C: '#fff0f4', R: '#e8384a', // ケーキ・いちご
  N: '#a8582a', O: '#f8f0e0', // とり肉・ほね
  V: '#8a3ab8', A: '#e84030', L: '#4ac040', // ぶどう・りんご・はっぱ
  D: '#d8dce8', DD: '#8a90a8', // 大皿
  W: '#9ad8ff', K: '#1a1026',
};
// ぼさぼさの 毛の ふち（まわりに 小さな 三角）
function shag(g, cx, cy, rx, ry, c, n = 14, from = 0, to = Math.PI * 2) {
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * (i + 0.5)) / n;
    const x0 = cx + Math.cos(a) * rx, y0 = cy + Math.sin(a) * ry;
    const x1 = cx + Math.cos(a) * rx * 1.14, y1 = cy + Math.sin(a) * ry * 1.14;
    const da = (to - from) / n / 2;
    g.poly([[cx + Math.cos(a - da) * rx * 0.96, cy + Math.sin(a - da) * ry * 0.96], [x1, y1], [cx + Math.cos(a + da) * rx * 0.96, cy + Math.sin(a + da) * ry * 0.96], [x0, y0]], c);
  }
}
// ごちそうの 山（大皿の 上。cx・cy … 大皿の まん中）
function feastPile(g, C, cx, cy, k) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  // 大皿
  g.ell(cx, cy + 0.02, 0.27, 0.035, C.DD);
  g.ell(cx, cy, 0.26, 0.03, C.D);
  // パンの 山
  for (const [x, y] of [[-0.16, -0.03], [-0.08, -0.035], [0.12, -0.03], [-0.12, -0.08]]) {
    g.ell(cx + x, cy + y, 0.06, 0.035, C.B);
    g.ell(cx + x - 0.01, cy + y - 0.01, 0.035, 0.015, C.BL);
  }
  // ケーキ（まん中・高い）
  g.rect(cx - 0.07, cy - 0.15, 0.14, 0.12, C.C);
  g.rect(cx - 0.07, cy - 0.1, 0.14, 0.015, C.R);
  g.ell(cx, cy - 0.15, 0.07, 0.02, C.C);
  for (const x of [-0.04, 0, 0.04]) R(cx + x, cy - 0.17, 0.014, C.R);
  // とり肉
  g.ell(cx + 0.15, cy - 0.08, 0.06, 0.045, C.N);
  g.line([[cx + 0.2, cy - 0.11], [cx + 0.25, cy - 0.15]], C.O, 4);
  R(cx + 0.255, cy - 0.155, 0.012, C.O);
  // ぶどう・りんご
  for (const [x, y] of [[-0.2, -0.09], [-0.18, -0.11], [-0.22, -0.11], [-0.2, -0.13]]) R(cx + x, cy + y, 0.016, C.V);
  R(cx + 0.06, cy - 0.04, 0.03, C.A);
  g.poly([[cx + 0.06, cy - 0.07], [cx + 0.08, cy - 0.09], [cx + 0.07, cy - 0.065]], C.L);
}
function grinchoBody(g, C, k, f, lift) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const up = f % 2 ? 0.008 : 0;
  // かげ
  g.ell(0.5, 0.95, 0.3, 0.03, C.K);
  // 足（大きな みどりの 足）
  for (const sx of [0.38, 0.62]) {
    g.rect(sx - 0.05, 0.78, 0.1, 0.12, C.GD);
    g.ell(sx + (sx < 0.5 ? -0.03 : 0.03), 0.91, 0.09, 0.035, C.GD);
    g.ell(sx + (sx < 0.5 ? -0.03 : 0.03), 0.9, 0.08, 0.025, C.G);
  }
  // 体（ずんぐり）
  g.ell(0.5, 0.64 - up, 0.24, 0.2, C.GD);
  shag(g, 0.5, 0.64 - up, 0.23, 0.19, C.GD, 16, 0, Math.PI);
  g.ell(0.5, 0.63 - up, 0.22, 0.185, C.G);
  g.ell(0.5, 0.68 - up, 0.13, 0.12, C.U);
  // おなかの 毛の すじ
  for (const x of [0.45, 0.5, 0.55]) g.line([[x, 0.62 - up], [x + 0.01, 0.66 - up]], C.GL, 2);
  // かたの ふくろ（ふつうの 時だけ … 抱えあげた 時は 地面）
  if (!lift) {
    g.line([[0.36, 0.46 - up], [0.7, 0.66 - up]], C.SD, 5);
    g.ell(0.74, 0.7 - up, 0.1, 0.11, C.SD);
    g.ell(0.74, 0.69 - up, 0.09, 0.1, C.S);
    g.rect(0.7, 0.66 - up, 0.05, 0.05, C.SL);
    g.line([[0.69, 0.6 - up], [0.79, 0.6 - up]], C.SD, 3);
  } else {
    g.ell(0.82, 0.86, 0.09, 0.07, C.SD);
    g.ell(0.82, 0.855, 0.08, 0.06, C.S);
    g.rect(0.79, 0.84, 0.04, 0.03, C.SL);
  }
  // 頭（体と くっついた 大きな まるい 頭）
  const hy = lift ? 0.38 : 0.34;
  g.ell(0.5, hy - up, 0.19, 0.15, C.GD);
  shag(g, 0.5, hy - up, 0.18, 0.14, C.GD, 14, Math.PI, Math.PI * 2);
  g.ell(0.5, hy + 0.005 - up, 0.175, 0.135, C.G);
  // 頭の 上の くるっと した 毛
  g.line(bez([[0.5, hy - 0.13 - up], [0.47, hy - 0.2 - up], [0.53, hy - 0.22 - up], [0.54, hy - 0.17 - up]], 10), C.GD, 4);
  // 太い まゆ（いじわるそうに 内がわが 下がる）
  g.poly([[0.38, hy - 0.07 - up], [0.47, hy - 0.04 - up], [0.47, hy - 0.025 - up], [0.38, hy - 0.05 - up]], C.GD);
  g.poly([[0.62, hy - 0.07 - up], [0.53, hy - 0.04 - up], [0.53, hy - 0.025 - up], [0.62, hy - 0.05 - up]], C.GD);
  // 黄色い 大きな 目（抱えあげた 時は 目を まるく する）
  const er = lift ? 0.042 : 0.036;
  for (const x of [0.43, 0.57]) {
    R(x, hy - up, er, C.YD);
    R(x, hy - up, er * 0.85, C.Y);
    R(x + (lift ? 0 : 0.006), hy + 0.004 - up, er * 0.38, C.K);
    R(x - 0.008, hy - 0.01 - up, er * 0.2, '#ffffff');
  }
  // 鼻
  g.ell(0.5, hy + 0.045 - up, 0.025, 0.015, C.GD);
  // にやっと 笑う 大きな 口
  const my = hy + 0.075 - up;
  if (lift) {
    // 大きく あけた 口（ケッケッケ）
    g.ell(0.5, my + 0.015, 0.08, 0.045, C.M);
    g.ell(0.5, my + 0.04, 0.04, 0.015, C.P);
    g.rect(0.46, my - 0.025, 0.025, 0.02, C.T);
    g.rect(0.515, my - 0.025, 0.025, 0.02, C.T);
  } else {
    g.poly([[0.38, my - 0.02], [0.5, my + 0.015], [0.62, my - 0.02], [0.6, my + 0.02], [0.5, my + 0.045], [0.4, my + 0.02]], C.M);
    // ちょっと まがった 歯
    g.poly([[0.46, my + 0.005], [0.49, my + 0.012], [0.48, my + 0.03]], C.T);
    g.poly([[0.53, my + 0.01], [0.56, my + 0.002], [0.55, my + 0.025]], C.T);
  }
  // うで（長い。lift … 両手を 上に）
  const arms = lift
    ? [[[0.32, 0.52], [0.22, 0.4], [0.24, 0.24]], [[0.68, 0.52], [0.78, 0.4], [0.76, 0.24]]]
    : [[[0.3, 0.52], [0.2, 0.62], [0.24, 0.72 - (f % 2 ? 0.015 : 0)]], [[0.7, 0.52], [0.8, 0.5], [0.84, 0.58]]];
  for (const pts of arms) {
    const p = pts.map(([x, y]) => [x, y - up]);
    g.line(p, C.GD, 16);
    g.line(p, C.G, 11);
    const [hx, hy2] = p[2];
    R(hx, hy2, 0.04, C.GD);
    R(hx, hy2, 0.032, C.G);
    // 長い ゆび
    for (const s of [-1, 0, 1]) g.line([[hx + s * 0.02, hy2 + (lift ? -0.02 : 0.02)], [hx + s * 0.03, hy2 + (lift ? -0.055 : 0.055)]], C.GD, 3);
  }
  // ごちそうの 山（抱えあげた 時）
  if (lift) feastPile(g, C, 0.5, 0.2 - up, k);
}
function grincho(g0, f) {
  const g = fit(g0, 224);
  grinchoBody(g, GR, g.w / g.h, f, f >= 2);
}
// すわりこんだ グリンチョ（224×176）… ぺたんと すわって ないて いる
function grinchoSit(g0, f) {
  const g = fit(g0, 224);
  const C = GR;
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const sob = f % 2 ? 0.01 : 0;
  g.ell(0.5, 0.94, 0.36, 0.04, C.K);
  // からっぽの ふくろ（よこに くたっと）
  g.ell(0.82, 0.86, 0.1, 0.05, C.SD);
  g.ell(0.82, 0.85, 0.09, 0.04, C.S);
  g.rect(0.78, 0.84, 0.04, 0.025, C.SL);
  // パンくず
  for (const [x, y] of [[0.18, 0.9], [0.24, 0.93], [0.7, 0.93], [0.3, 0.88]]) R(x, y, 0.008, C.B);
  // 足（前に なげだす）
  for (const sx of [0.36, 0.64]) {
    g.ell(sx, 0.86, 0.1, 0.06, C.GD);
    g.ell(sx + (sx < 0.5 ? -0.07 : 0.07), 0.84, 0.05, 0.07, C.G);
  }
  // 体（すわった）
  g.ell(0.5, 0.7 + sob, 0.24, 0.18, C.GD);
  shag(g, 0.5, 0.7 + sob, 0.23, 0.17, C.GD, 16, 0, Math.PI);
  g.ell(0.5, 0.69 + sob, 0.22, 0.165, C.G);
  g.ell(0.5, 0.73 + sob, 0.13, 0.1, C.U);
  // 頭（少し うつむく）
  const hy = 0.4 + sob;
  g.ell(0.5, hy, 0.19, 0.16, C.GD);
  shag(g, 0.5, hy, 0.18, 0.15, C.GD, 14, Math.PI, Math.PI * 2);
  g.ell(0.5, hy + 0.005, 0.175, 0.145, C.G);
  // 下がった まゆ（かなしい）
  g.poly([[0.38, hy - 0.04], [0.47, hy - 0.07], [0.47, hy - 0.055], [0.38, hy - 0.025]], C.GD);
  g.poly([[0.62, hy - 0.04], [0.53, hy - 0.07], [0.53, hy - 0.055], [0.62, hy - 0.025]], C.GD);
  // ぎゅっと とじた 目
  g.line(bez([[0.4, hy], [0.43, hy - 0.02], [0.46, hy]], 6), C.K, 3);
  g.line(bez([[0.54, hy], [0.57, hy - 0.02], [0.6, hy]], 6), C.K, 3);
  // なみだ（たきの ように）
  for (const x of [0.4, 0.6]) {
    g.line([[x, hy + 0.01], [x + (x < 0.5 ? -0.02 : 0.02), hy + 0.12]], C.W, 4);
    R(x + (x < 0.5 ? -0.025 : 0.025), hy + 0.14 + sob, 0.014, C.W);
  }
  // わあわあ ないて いる 口
  g.ell(0.5, hy + 0.08, 0.06, 0.04 + sob, C.M);
  g.ell(0.5, hy + 0.1 + sob, 0.03, 0.012, C.P);
  // うで（目を こする）
  for (const s of [-1, 1]) {
    const p = [[0.5 + s * 0.2, 0.6 + sob], [0.5 + s * 0.24, 0.5 + sob], [0.5 + s * 0.12, hy + 0.02]];
    g.line(p, C.GD, 16);
    g.line(p, C.G, 11);
    R(0.5 + s * 0.12, hy + 0.02, 0.04, C.GD);
    R(0.5 + s * 0.12, hy + 0.02, 0.032, C.G);
  }
  // 頭の 上の しずく（かなしい しるし）
  for (const [x, y] of [[0.3, 0.16], [0.7, 0.14]]) {
    g.poly([[x, y - 0.04 - sob], [x - 0.015, y], [x + 0.015, y]], C.W);
    R(x, y + 0.004, 0.016, C.W);
  }
}

export function addC13aArt(ART) {
  // 色がえ（今の 絵。新しい 絵では ない）。大きさを かえる 物は size だけ かえる（かき方は わりあい なので そのまま）
  const re = (base, tint, kk = 1) => (ART[base] ? { ...ART[base], ...(kk !== 1 ? { size: ART[base].size.map((v) => Math.round(v * kk)) } : {}), tint } : null);
  const set = (id, v) => { if (v) ART[id] = v; };
  set('c13a_bird', re('ember_bird', { hueTo: 45, sat: 0.7, light: 1.05 }, 1.3));
  set('c13a_potato', re('donguri', { hueTo: 30, sat: 0.4, light: 0.85 }, 1.5));
  set('c13a_rat', re('hinezumi', { hueTo: 52, sat: 0.75, light: 1.1 }, 1.3));
  set('c13a_jam', re('pururin', { hueTo: 345, sat: 0.75, light: 0.85 }, 1.6));
  set('c13a_mush', re('kobushi', { hueTo: 320, sat: 0.5, light: 0.8 }, 1.4));
  set('c13a_box', re('mimic', { hueTo: 110, sat: 0.4, light: 0.75 }, 1.25));
  // つまみぐい 3きょうだい（いたずらゴブリンの 色がえ。パック … だいだい・モグ … むらさき・ペロ … もも色）
  set('c13a_pack', re('goblin', { hueTo: 28, sat: 0.65, light: 1.0 }, 1.4));
  set('c13a_mog', re('goblin', { hueTo: 275, sat: 0.45, light: 0.95 }, 1.55));
  set('c13a_pero', re('goblin', { hueTo: 335, sat: 0.55, light: 1.1 }, 1.25));
  // ボス（2倍の こまかさ。monsters-c13a.js の artScale 0.5）
  ART.c13a_grincho = { size: [224, 224], npc: 0.6, pal: pal(GR), draw: grincho };
  ART.c13a_grincho_sit = { size: [224, 176], npc: 0.6, pal: pal(GR), draw: grinchoSit };
}
