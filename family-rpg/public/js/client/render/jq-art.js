// 職業クエスト 2.0 の 場面で 使う 物の 絵（第135回 F3。'mon:jq_…' の NPC・台本の actor。render/monsters.js が よぶ）
//   文に 書いて ある 物（凧・ページ・荷物・足跡・花火 など）を 画面に 出す ための 小さな 絵。かきかたは monsters.js と おなじ
//   （g … w・h の わりあいで かく。f … 0 か 1 の コマ）
import { spark } from './ch3-draw.js';

const K = '#1a1026', W = '#ffffff';
const P = { p: '#f4ecd4', pd: '#cfc0a0', ink: '#5a4a3a', y: '#f2c14e', yl: '#fff0a8', yd: '#c88a2a', r: '#e04a3a', rd: '#9a2a2a', rl: '#ff9a8a', b: '#3a7ad8', bd: '#24508e', bl: '#8ac0ff', g: '#4ac86a', gd: '#2a8a4a', n: '#a8743a', nd: '#6a4420', nl: '#d4a060', s: '#9aa0b0', sd: '#5a6078', sl: '#d8dce8', v: '#7a4ac8', vl: '#b48aff', vd: '#3a1f6a', o: '#f28a2a', k: '#ff8ab8' };

// 凧（ひし形・しっぽ。c … 色）
const kite = (c, cl, cd) => (g, f) => {
  const t = f ? 0.05 : -0.05;
  g.line([[0.5, 0.62], [0.5 + t, 0.74], [0.5 - t, 0.86], [0.5 + t, 0.98]], P.ink, 1);
  for (const [i, y] of [0.72, 0.82, 0.92].entries()) g.poly([[0.38 + (i % 2 ? t : -t), y - 0.03], [0.5, y], [0.38 + (i % 2 ? t : -t), y + 0.04]], cl), g.poly([[0.62 + (i % 2 ? t : -t), y - 0.03], [0.5, y], [0.62 + (i % 2 ? t : -t), y + 0.04]], cl);
  g.poly([[0.5, 0.02], [0.92, 0.26], [0.5, 0.64], [0.08, 0.26]], c);
  g.poly([[0.5, 0.02], [0.92, 0.26], [0.5, 0.26]], cl);
  g.poly([[0.5, 0.64], [0.08, 0.26], [0.5, 0.26]], cd);
  g.line([[0.5, 0.02], [0.5, 0.64]], P.ink, 0.8); g.line([[0.08, 0.26], [0.92, 0.26]], P.ink, 0.8);
};
// 大凧（丸い 顔の 絵・長い しっぽ）
function bigKite(g, f) {
  const t = f ? 0.04 : -0.04;
  for (const x of [0.3, 0.5, 0.7]) g.line([[x, 0.6], [x + t, 0.74], [x - t, 0.86], [x + t, 0.99]], x === 0.5 ? P.r : P.y, 2);
  g.poly([[0.12, 0.06], [0.88, 0.06], [0.94, 0.6], [0.06, 0.6]], P.r);
  g.poly([[0.16, 0.1], [0.84, 0.1], [0.89, 0.56], [0.11, 0.56]], P.p);
  g.ell(0.5, 0.33, 0.24, 0.2, P.y); g.ell(0.5, 0.32, 0.2, 0.17, P.yl);
  g.eye(0.41, 0.3, 0.05, 0); g.eye(0.59, 0.3, 0.05, 0);
  g.poly([[0.38, 0.4], [0.62, 0.4], [0.5, 0.47]], P.r);
  g.ell(0.32, 0.38, 0.04, 0.03, P.k); g.ell(0.68, 0.38, 0.04, 0.03, P.k);
}
// 魔導書の ページ（i … 0 星・1 月・2 太陽）
const page = (i) => (g, f) => {
  const u = f ? -0.04 : 0;
  g.poly([[0.14, 0.12 + u], [0.84, 0.06 + u], [0.9, 0.86 + u], [0.2, 0.92 + u]], P.pd);
  g.poly([[0.17, 0.15 + u], [0.81, 0.1 + u], [0.86, 0.83 + u], [0.23, 0.88 + u]], P.p);
  if (i === 0) spark(g, 0.52, 0.48 + u, 0.28, P.y, W);
  if (i === 1) { g.ell(0.52, 0.48 + u, 0.24, 0.22, P.y); g.ell(0.62, 0.44 + u, 0.2, 0.19, P.p); }
  if (i === 2) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.line([[0.52, 0.48 + u], [0.52 + Math.cos(a) * 0.3, 0.48 + u + Math.sin(a) * 0.28]], P.o, 1.4); } g.ell(0.52, 0.48 + u, 0.17, 0.16, P.r); }
};
// 光の 鏡（台に のった ななめの 鏡。k … 1 が「／」・-1 が「＼」）
const mirror = (k) => (g, f) => {
  g.ell(0.5, 0.86, 0.36, 0.11, P.nd); g.ell(0.5, 0.82, 0.32, 0.1, P.n);
  g.rect(0.44, 0.5, 0.12, 0.32, P.yd);
  const a = [[0.5 - 0.42 * k, 0.76], [0.5 - 0.3 * k, 0.84], [0.5 + 0.42 * k, 0.16], [0.5 + 0.3 * k, 0.08]];
  g.poly(a, P.yd);
  g.poly([[0.5 - 0.37 * k, 0.75], [0.5 - 0.31 * k, 0.79], [0.5 + 0.37 * k, 0.17], [0.5 + 0.31 * k, 0.13]], f ? P.sl : P.bl);
  g.line([[0.5 - 0.2 * k, 0.6], [0.5 + 0.12 * k, 0.32]], W, 1.2);
};
// 光の すじ（h … よこ・v … たて。床の 上）
const beamH = (g, f) => { g.rect(0, 0.36, 1, 0.3, f ? P.yl : P.y); g.rect(0, 0.44, 1, 0.14, W); };
const beamV = (g, f) => { g.rect(0.34, 0, 0.32, 1, f ? P.yl : P.y); g.rect(0.43, 0, 0.14, 1, W); };
// 星の ランプ（光の 出る 所）
function beamLamp(g, f) {
  g.ell(0.5, 0.88, 0.34, 0.1, P.sd); g.rect(0.42, 0.56, 0.16, 0.3, P.s);
  g.ell(0.5, 0.38, 0.34, 0.28, P.yd); g.ell(0.5, 0.37, 0.28, 0.23, P.y);
  spark(g, 0.5, 0.36, f ? 0.26 : 0.2, P.yl, W);
}
// 黒い 水晶（光が 当たると いやがる）
const orb = (lit) => (g, f) => {
  g.ell(0.5, 0.86, 0.34, 0.11, P.sd); g.ell(0.5, 0.83, 0.28, 0.08, P.s);
  const z = lit && f ? 0.04 : 0;
  g.ell(0.5 + z, 0.46, 0.34, 0.34, P.vd); g.ell(0.48 + z, 0.44, 0.27, 0.27, lit ? P.v : '#24143e');
  g.ell(0.38 + z, 0.32, 0.08, 0.07, lit ? W : P.vl);
  if (lit) { g.ell(0.4 + z, 0.48, 0.06, 0.08, P.r); g.ell(0.6 + z, 0.48, 0.06, 0.08, P.r); }
};
// 封印の 台（石の 台の 上に 魔導書。lit … 光って いる）
const seal = (lit) => (g, f) => {
  g.poly([[0.1, 0.62], [0.9, 0.62], [0.98, 0.94], [0.02, 0.94]], P.sd); g.rect(0.08, 0.56, 0.84, 0.1, P.s); g.rect(0.08, 0.56, 0.84, 0.03, P.sl);
  if (lit) { g.ell(0.5, 0.4, 0.46, 0.34, f ? '#fff6c8' : P.yl); }
  g.poly([[0.5, 0.5], [0.14, 0.42], [0.16, 0.24], [0.5, 0.33]], P.v); g.poly([[0.5, 0.5], [0.86, 0.42], [0.84, 0.24], [0.5, 0.33]], P.vd);
  g.poly([[0.5, 0.46], [0.18, 0.38], [0.2, 0.22], [0.5, 0.3]], P.p); g.poly([[0.5, 0.46], [0.82, 0.38], [0.8, 0.22], [0.5, 0.3]], P.pd);
  if (lit) spark(g, 0.5, 0.2, f ? 0.16 : 0.12, P.y, W);
  else g.line([[0.2, 0.64], [0.36, 0.76], [0.3, 0.9]], K, 1);
};
// ろうそく（eyes … 火こぞうが 化けて いる。ときどき 目を あける）
const candle = (eyes) => (g, f) => {
  g.ell(0.5, 0.9, 0.38, 0.09, P.yd); g.ell(0.5, 0.87, 0.32, 0.07, P.y);
  g.rect(0.34, 0.44, 0.32, 0.44, P.p); g.rect(0.56, 0.44, 0.1, 0.44, P.pd); g.ell(0.5, 0.44, 0.16, 0.05, P.p); g.ell(0.38, 0.54, 0.05, 0.08, W);
  const s = f ? 0.03 : -0.03;
  g.poly([[0.36, 0.34], [0.42 + s, 0.16], [0.5 + s, 0.02], [0.6 + s, 0.18], [0.64, 0.34], [0.5, 0.42]], P.o);
  g.poly([[0.43, 0.34], [0.5 + s, 0.16], [0.57, 0.34], [0.5, 0.39]], P.yl);
  if (eyes && f) { g.ell(0.43, 0.6, 0.045, 0.05, K); g.ell(0.57, 0.6, 0.045, 0.05, K); g.poly([[0.42, 0.7], [0.58, 0.7], [0.5, 0.77]], P.rd); }
};
// 丸い 大岩（1マス。正けんで とばせる）・水に しずんだ 岩（足場）
function boulder(g) {
  g.ell(0.5, 0.56, 0.47, 0.42, '#5a564e'); g.ell(0.48, 0.52, 0.44, 0.39, '#8a8478'); g.ell(0.4, 0.38, 0.24, 0.17, '#aaa498');
  g.line([[0.58, 0.3], [0.66, 0.5], [0.56, 0.62]], '#3a3632', 1); g.line([[0.3, 0.68], [0.42, 0.78]], '#3a3632', 1);
}
function sunkStone(g, f) {
  g.ell(0.5, 0.56, 0.5, 0.42, f ? P.bl : '#5a9ae0'); g.ell(0.5, 0.54, 0.45, 0.36, '#5a564e'); g.ell(0.5, 0.48, 0.42, 0.32, '#8a8478'); g.ell(0.44, 0.4, 0.26, 0.15, '#aaa498');
}
// もぐらの 穴
function moleHole(g) {
  g.ell(0.5, 0.62, 0.48, 0.32, P.nd); g.ell(0.5, 0.56, 0.44, 0.27, P.n); g.ell(0.5, 0.56, 0.31, 0.17, K);
  for (const [x, y] of [[0.12, 0.52], [0.84, 0.7], [0.3, 0.84]]) g.ell(x, y, 0.06, 0.05, P.nl);
}
// 砂の 上の 糸（むき ごとに つなぐ。l・r・u・d … つながる 方）
const thread = (dirs) => (g) => {
  const to = { l: [0, 0.5], r: [1, 0.5], u: [0.5, 0], d: [0.5, 1] };
  for (const [c, w] of [[P.o, 2.4], [P.yl, 1.4]]) for (const k of dirs) g.line([[0.5, 0.5], to[k]], c, w);
};
// 糸が 交わる 所（たての 糸が 上を 通る）
const threadCross = (g) => { thread('lr')(g); g.rect(0.34, 0.24, 0.32, 0.52, '#e8c88a'); thread('ud')(g); };
// 砂の 山（糸の 先が うまって いる）
function mound(g) {
  g.poly([[0.02, 0.9], [0.24, 0.42], [0.5, 0.2], [0.76, 0.44], [0.98, 0.9]], '#a8844a'); g.poly([[0.06, 0.86], [0.26, 0.42], [0.48, 0.22], [0.6, 0.5], [0.56, 0.86]], '#e8c88a');
  g.line([[0.5, 0.24], [0.46, 0.1], [0.58, 0.02]], P.y, 1.6);
}
// 芸の 道具: お手玉・びっくり箱・音ぷ
const ball = (c, cl) => (g) => { g.ell(0.5, 0.5, 0.46, 0.46, c); g.ell(0.36, 0.34, 0.16, 0.14, cl); };
const jackBox = (open) => (g, f) => {
  if (open) {
    const s = f ? 0.05 : 0;
    g.line([[0.5, 0.62], [0.36, 0.54], [0.64, 0.46], [0.36, 0.38], [0.5, 0.3]], P.s, 1.6);
    g.ell(0.5, 0.2 + s, 0.2, 0.17, P.p); g.ell(0.5, 0.22 + s, 0.05, 0.05, P.r); g.eye(0.42, 0.17 + s, 0.05, 0); g.eye(0.58, 0.17 + s, 0.05, 0);
    g.poly([[0.32, 0.1 + s], [0.5, -0.02 + s], [0.68, 0.1 + s]], P.b);
    g.poly([[0.12, 0.62], [0.02, 0.5], [0.16, 0.46], [0.3, 0.62]], P.v);
  } else g.rect(0.12, 0.54, 0.76, 0.1, P.vl);
  g.rect(0.14, 0.62, 0.72, 0.34, P.v); g.rect(0.14, 0.62, 0.72, 0.05, P.vl); spark(g, 0.5, 0.8, 0.14, P.y, W);
};
const musicNote = (c) => (g, f) => { const u = f ? -0.05 : 0; g.ell(0.32, 0.8 + u, 0.2, 0.14, c); g.rect(0.44, 0.14 + u, 0.1, 0.66, c); g.poly([[0.44, 0.14 + u], [0.86, 0.3 + u], [0.86, 0.46 + u], [0.5, 0.34 + u]], c); };
// すなかぜ便の 荷物（kind … しるし）
const box = (c, cd, cl, mark) => (g, f) => {
  g.rect(0.06, 0.26, 0.88, 0.68, cd); g.rect(0.08, 0.28, 0.84, 0.62, c); g.poly([[0.06, 0.28], [0.18, 0.12], [0.82, 0.12], [0.94, 0.28]], cl);
  g.rect(0.44, 0.12, 0.12, 0.78, P.pd);
  mark?.(g, f);
};
const BOX_MARK = {
  ice: (g, f) => { g.ell(0.5, 0.58, 0.22, 0.2, P.bl); g.poly([[0.5, 0.42], [0.62, 0.6], [0.5, 0.74], [0.38, 0.6]], W); if (f) { g.ell(0.2, 0.96, 0.05, 0.05, P.bl); g.ell(0.78, 0.95, 0.04, 0.05, P.bl); } },
  drum: (g) => { g.ell(0.5, 0.58, 0.26, 0.24, P.p); g.rect(0.36, 0.54, 0.28, 0.18, P.r); g.ell(0.5, 0.54, 0.14, 0.07, P.y); g.line([[0.36, 0.38], [0.48, 0.52]], P.nd, 1.2); g.line([[0.64, 0.38], [0.52, 0.52]], P.nd, 1.2); },
  fire: (g) => { g.ell(0.5, 0.58, 0.24, 0.22, P.p); g.poly([[0.38, 0.7], [0.4, 0.52], [0.5, 0.4], [0.6, 0.54], [0.62, 0.7]], P.r); g.line([[0.32, 0.42], [0.68, 0.76]], K, 1.6); },
  soft: (g) => { g.ell(0.5, 0.58, 0.24, 0.22, P.p); g.ell(0.44, 0.56, 0.1, 0.1, P.k); g.ell(0.56, 0.56, 0.1, 0.1, P.k); g.poly([[0.36, 0.6], [0.64, 0.6], [0.5, 0.76]], P.k); },
};
// たいこ・花火の つつ・空の 花火
function drum(g, f) {
  g.ell(0.5, 0.78, 0.42, 0.16, P.rd); g.rect(0.08, 0.38, 0.84, 0.4, P.r); g.ell(0.5, 0.36, 0.42, 0.16, P.nd); g.ell(0.5, 0.34, 0.38, 0.14, P.p);
  for (const x of [0.14, 0.38, 0.62, 0.86]) g.ell(x, 0.5, 0.04, 0.04, P.y);
  g.line([[0.2, f ? 0.02 : 0.12], [0.44, f ? 0.28 : 0.32]], P.nl, 1.8); g.line([[0.82, f ? 0.12 : 0.02], [0.58, f ? 0.32 : 0.28]], P.nl, 1.8);
}
function fireTube(g) { for (const [x, c] of [[0.12, P.r], [0.4, P.b], [0.68, P.g]]) { g.rect(x, 0.2, 0.2, 0.68, c); g.ell(x + 0.1, 0.2, 0.1, 0.05, K); } g.rect(0.04, 0.68, 0.92, 0.12, P.nd); }
const firework = (c, cl) => (g, f) => {
  const r = f ? 0.48 : 0.4;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + (f ? 0.13 : 0); const x = 0.5 + Math.cos(a) * r, y = 0.5 + Math.sin(a) * r; g.line([[0.5 + Math.cos(a) * 0.14, 0.5 + Math.sin(a) * 0.14], [x, y]], i % 2 ? c : cl, 1.6); g.ell(x, y, 0.045, 0.045, cl); }
  g.ell(0.5, 0.5, 0.08, 0.08, W);
};
// 風ぐるま（0 … 止まって いる・1 … ゆっくり・2 … びゅんびゅん）
const pinwheel = (sp) => (g, f) => {
  g.rect(0.46, 0.4, 0.08, 0.58, P.nd); g.ell(0.5, 0.97, 0.2, 0.03, P.gd);
  const cx = 0.5, cy = 0.32, R = 0.3, asp = g.w / g.h;
  if (sp === 2) { g.ell(cx, cy, R + 0.05, (R + 0.05) * asp, f ? P.sl : W); g.ell(cx, cy, R * 0.8, R * 0.8 * asp, f ? P.bl : P.sl); }
  const a0 = sp === 0 ? 0.3 : f ? 0.8 : 0;
  [P.r, P.y, P.b, P.g].forEach((c, i) => { const a = a0 + i * Math.PI / 2; const q = (t, r) => [cx + Math.cos(t) * r, cy + Math.sin(t) * r * asp]; g.poly([[cx, cy], q(a, R), q(a + 0.8, R * 0.72)], c); });
  g.ell(cx, cy, 0.05, 0.05 * asp, W);
  if (sp === 2) for (const y of [0.1, 0.34, 0.54]) g.line([[f ? 0 : 0.06, y], [f ? 0.14 : 0.2, y]], W, 1);
};
// 大凧の 台・雨雲（顔は ない）・木の葉・春の 風の すじ
const kiteStand = (g) => { g.poly([[0.1, 0.94], [0.44, 0.3], [0.56, 0.3], [0.9, 0.94], [0.78, 0.94], [0.5, 0.42], [0.22, 0.94]], P.nd); g.rect(0.24, 0.66, 0.52, 0.09, P.n); g.ell(0.5, 0.3, 0.2, 0.18, P.n); g.ell(0.5, 0.3, 0.13, 0.12, P.p); g.ell(0.5, 0.3, 0.05, 0.05, P.nd); };
function rainCloud(g, f) {
  for (let i = 0; i < 7; i++) { const x = 0.12 + i * 0.125, y = 0.64 + ((i * 37 + (f ? 13 : 0)) % 20) / 70; g.line([[x, y], [x - 0.03, y + 0.1]], P.bl, 1.4); }
  g.ell(0.26, 0.4, 0.24, 0.2, '#5a6078'); g.ell(0.74, 0.4, 0.24, 0.19, '#5a6078'); g.ell(0.5, 0.3, 0.3, 0.27, '#5a6078'); g.rect(0.1, 0.4, 0.8, 0.18, '#5a6078');
  g.ell(0.3, 0.34, 0.18, 0.14, '#7a8098'); g.ell(0.52, 0.22, 0.22, 0.17, '#7a8098'); g.ell(0.72, 0.34, 0.16, 0.12, '#7a8098');
}
const leaf = (g, f) => { g.ell(0.5, 0.5, 0.44, 0.24, P.gd, f ? 0.6 : -0.4); g.ell(0.46, 0.46, 0.32, 0.15, P.g, f ? 0.6 : -0.4); };
// 直した 柵・台の 上の 守り刀・白い 花・宝石
function fence(g) { for (const x of [0.06, 0.29, 0.52, 0.75]) { g.poly([[x, 0.94], [x, 0.26], [x + 0.09, 0.1], [x + 0.18, 0.26], [x + 0.18, 0.94]], P.nd); g.poly([[x + 0.02, 0.92], [x + 0.02, 0.28], [x + 0.09, 0.15], [x + 0.13, 0.28], [x + 0.13, 0.92]], P.nl); } g.rect(0.02, 0.36, 0.96, 0.1, P.n); g.rect(0.02, 0.68, 0.96, 0.1, P.n); }
const sword = (glow) => (g, f) => {
  if (glow) g.ell(0.5, 0.36, 0.34, 0.34, f ? '#c8ecff' : P.bl);
  g.poly([[0.46, 0.62], [0.44, 0.12], [0.5, 0.0], [0.56, 0.12], [0.54, 0.62]], glow ? W : P.sl); g.line([[0.5, 0.06], [0.5, 0.6]], glow ? P.b : P.s, 1);
  g.rect(0.3, 0.6, 0.4, 0.07, P.y); g.rect(0.45, 0.66, 0.1, 0.14, P.rd); g.ell(0.5, 0.81, 0.07, 0.05, P.y);
  g.poly([[0.16, 0.8], [0.84, 0.8], [0.94, 0.98], [0.06, 0.98]], P.nd); g.rect(0.16, 0.8, 0.68, 0.05, P.n);
};
function whiteFlowers(g, f) { for (const [x, y] of [[0.2, 0.62], [0.42, 0.4], [0.62, 0.62], [0.8, 0.44], [0.34, 0.8], [0.72, 0.82]]) { g.line([[x, y], [0.5, 1]], P.gd, 1.2); for (let i = 0; i < 5; i++) { const a = i * 1.257 + (f ? 0.2 : 0); g.ell(x + Math.cos(a) * 0.075, y + Math.sin(a) * 0.075, 0.055, 0.055, W); } g.ell(x, y, 0.045, 0.045, P.y); } }
const gem = (c, cl) => (g, f) => { g.poly([[0.24, 0.24], [0.76, 0.24], [0.96, 0.46], [0.5, 0.94], [0.04, 0.46]], c); g.poly([[0.32, 0.28], [0.52, 0.28], [0.4, 0.46], [0.16, 0.46]], cl); if (f) spark(g, 0.72, 0.24, 0.2, W, W); };
// ランプ（光のパネル … 丸い 1つ・光の 歌 … 4色）
const lamp = (c, cl, on) => (g, f) => { if (on) g.ell(0.5, 0.46, 0.48, 0.44, f ? cl : c); g.ell(0.5, 0.46, 0.34, 0.32, on ? c : P.sd); g.ell(0.5, 0.46, 0.27, 0.25, on ? cl : '#3a3f52'); g.ell(0.4, 0.36, 0.08, 0.07, on ? W : P.s); g.rect(0.4, 0.78, 0.2, 0.16, P.nd); };
// 大なべ（空・中身が 光る）
const cauldron = (glow) => (g, f) => {
  if (glow) g.ell(0.5, 0.3, 0.46, 0.3, f ? '#c8f8ff' : '#8ae8f0');
  g.ell(0.5, 0.62, 0.44, 0.34, K); g.ell(0.5, 0.6, 0.4, 0.31, '#3a3f52'); g.ell(0.3, 0.6, 0.07, 0.14, '#6a7088');
  g.ell(0.5, 0.36, 0.42, 0.14, '#5a6078'); g.ell(0.5, 0.36, 0.34, 0.1, glow ? '#4ad8e8' : K);
  if (glow) { g.ell(0.38, 0.34, 0.09, 0.05, P.p); g.ell(0.6, 0.37, 0.1, 0.05, P.o); spark(g, 0.52, f ? 0.12 : 0.18, 0.1, W, W); }
  g.rect(0.2, 0.9, 0.1, 0.09, K); g.rect(0.7, 0.9, 0.1, 0.09, K);
};
// 実りを 山もりに つんだ トロッコ
function cartFull(g) {
  g.ell(0.28, 0.36, 0.17, 0.15, P.o); g.ell(0.52, 0.3, 0.19, 0.17, P.o); g.ell(0.74, 0.37, 0.16, 0.14, P.o); g.line([[0.52, 0.16], [0.52, 0.08]], P.gd, 2); g.line([[0.28, 0.24], [0.26, 0.17]], P.gd, 2);
  for (const x of [0.4, 0.64]) g.line([[x, 0.4], [x + 0.03, 0.12]], P.y, 1.6);
  g.poly([[0.04, 0.42], [0.96, 0.42], [0.86, 0.8], [0.14, 0.8]], P.sd); g.rect(0.04, 0.42, 0.92, 0.08, P.s); g.rect(0.2, 0.54, 0.6, 0.06, P.s);
  for (const x of [0.28, 0.72]) { g.ell(x, 0.86, 0.12, 0.12, K); g.ell(x, 0.86, 0.06, 0.06, P.s); }
}
// 野球の 球・まつりの 旗・足跡（ぎざぎざ。左だけ 深い）・洗たく物・人形（糸が ついた）
const baseball = (g, f) => { g.ell(0.5, 0.5, 0.46, 0.46, W); g.line([[0.3, 0.12], [0.4, 0.5], [0.3, 0.88]], P.r, 1); if (f) g.line([[0.7, 0.12], [0.6, 0.5], [0.7, 0.88]], P.r, 1); };
const bunting = (g, f) => { g.line([[0, 0.16], [0.5, 0.34], [1, 0.16]], P.ink, 1.2); [P.r, P.y, P.b, P.g, P.k].forEach((c, i) => { const x = 0.06 + i * 0.19, y = 0.2 + (i === 2 ? 0.13 : i % 4 ? 0.08 : 0); g.poly([[x, y], [x + 0.13, y], [x + 0.065 + (f ? 0.02 : 0), y + 0.42]], c); }); };
// 足跡（sole … zig ぎざぎざ・flat 平ら・bare はだし・cat ネコ。l・r … その 足が 深い）
const print = (sole, l, r) => (g) => {
  const one = (x, y, deep) => {
    const c = deep ? '#4a3018' : '#a8844a';
    if (sole === 'cat') { g.ell(x, y, 0.08, 0.07, c); for (const d of [-0.09, -0.03, 0.03, 0.09]) g.ell(x + d, y - 0.1, 0.028, 0.035, c); return; }
    if (deep) { g.ell(x, y, 0.15, 0.21, P.nl); g.ell(x, y + 0.27, 0.12, 0.1, P.nl); }
    g.ell(x, y, 0.11, 0.17, c); g.ell(x, y + 0.26, 0.085, 0.07, c);
    if (sole === 'bare') for (const d of [-0.09, -0.045, 0, 0.045, 0.09]) g.ell(x + d, y - 0.2, 0.025, 0.035, c);
    if (sole === 'zig') for (const d of [-0.1, -0.02, 0.06]) g.line([[x - 0.09, y + d], [x - 0.03, y + d + 0.05], [x + 0.03, y + d], [x + 0.09, y + d + 0.05]], P.p, 0.9);
  };
  if (sole === 'cat') { one(0.28, 0.3); one(0.7, 0.24); one(0.3, 0.74); one(0.72, 0.68); return; }
  one(0.28, 0.5, l); one(0.7, 0.28, r);
};
const laundry = (clean) => (g, f) => { const s = f ? 0.03 : 0; g.rect(0.03, 0.06, 0.05, 0.92, P.nd); g.rect(0.92, 0.06, 0.05, 0.92, P.nd); g.line([[0.05, 0.14], [0.95, 0.14]], P.ink, 1); for (const [x, c] of [[0.13, P.sl], [0.39, P.bl], [0.65, P.k]]) { g.poly([[x, 0.14], [x + 0.22, 0.14], [x + 0.22 + s, 0.7], [x + s, 0.7]], clean ? c : P.sd); if (!clean) { g.ell(x + 0.1, 0.36, 0.09, 0.1, K); g.ell(x + 0.15, 0.56, 0.06, 0.07, K); } } if (clean && f) spark(g, 0.5, 0.3, 0.1, W, W); };
function puppet(g, f) {
  const s = f ? 0.03 : -0.03;
  g.line([[0.3, 0], [0.24, 0.56 + s]], P.y, 0.8); g.line([[0.7, 0], [0.76, 0.56 - s]], P.y, 0.8); g.line([[0.5, 0], [0.5, 0.1]], P.y, 0.8);
  g.ell(0.5, 0.26, 0.2, 0.17, P.p); g.poly([[0.28, 0.18], [0.5, 0.02], [0.72, 0.18]], P.r); g.ell(0.42, 0.27, 0.03, 0.04, K); g.ell(0.58, 0.27, 0.03, 0.04, K); g.ell(0.36, 0.33, 0.035, 0.03, P.k); g.ell(0.64, 0.33, 0.035, 0.03, P.k); g.line([[0.45, 0.34], [0.55, 0.34]], P.rd, 1);
  g.poly([[0.34, 0.42], [0.66, 0.42], [0.72, 0.74], [0.28, 0.74]], P.b); g.line([[0.36, 0.46], [0.22, 0.58 + s]], P.p, 2.2); g.line([[0.64, 0.46], [0.78, 0.58 - s]], P.p, 2.2); g.rect(0.36, 0.74, 0.1, 0.2, P.nd); g.rect(0.54, 0.74, 0.1, 0.2, P.nd); g.rect(0.48, 0.44, 0.04, 0.26, P.y);
}
// 当番表（名前が 書いて ある 黒板）・けむり・水しぶき
const smoke = (g, f) => { const k = f ? 0.05 : 0; for (const [x, y, r] of [[0.3, 0.6, 0.24], [0.66, 0.56, 0.26], [0.48, 0.34, 0.24]]) g.ell(x, y - k, r, r, '#c8ccd4'); for (const [x, y, r] of [[0.28, 0.54, 0.14], [0.62, 0.48, 0.16], [0.46, 0.28, 0.14]]) g.ell(x, y - k, r, r, W); };
const splash = (g, f) => { const k = f ? 0.08 : 0; g.ell(0.5, 0.86, 0.46, 0.12, P.b); g.ell(0.5, 0.84, 0.36, 0.08, P.bl); for (const [x, y] of [[0.2, 0.44], [0.4, 0.22], [0.6, 0.18], [0.8, 0.42]]) { g.poly([[x - 0.06, 0.82], [x, y - k], [x + 0.06, 0.82]], P.bl); g.ell(x, y - k - 0.06, 0.05, 0.06, W); } };

const PAL = [...new Set([...Object.values(P), K, W, '#24143e', '#fff6c8', '#5a564e', '#8a8478', '#aaa498', '#3a3632', '#5a9ae0', '#e8c88a', '#a8844a', '#c8ccd4', '#c8ecff', '#3a3f52', '#6a7088', '#c8f8ff', '#8ae8f0', '#4ad8e8', '#7a8098', '#4a3018', '#d8b47a'])];

export function addJqArt(ART) {
  const add = (id, w, h, draw, big = 0) => { ART[`jq_${id}`] = { size: [w, h], field: Math.max(w, h), pal: PAL, draw, ...(big ? { npc: big } : {}) }; };
  add('kite_r', 16, 26, kite(P.r, P.rl, P.rd)); add('kite_b', 16, 26, kite(P.b, P.bl, P.bd)); add('kite_y', 16, 26, kite(P.y, P.yl, P.yd)); add('kite_g', 16, 26, kite(P.g, '#c8f8ff', P.gd));
  add('kite_big', 34, 44, bigKite);
  ['page_star', 'page_moon', 'page_sun'].forEach((id, i) => add(id, 14, 16, page(i)));
  add('mirror_a', 18, 20, mirror(1)); add('mirror_b', 18, 20, mirror(-1)); add('beam_h', 16, 12, beamH); add('beam_v', 12, 16, beamV); add('beam_lamp', 18, 22, beamLamp);
  add('orb', 18, 20, orb(false)); add('orb_lit', 18, 20, orb(true)); add('seal', 30, 26, seal(false)); add('seal_lit', 30, 26, seal(true));
  add('candle', 14, 22, candle(false)); add('candle_x', 14, 22, candle(true));
  add('boulder', 17, 17, boulder); add('sunk', 16, 14, sunkStone); add('hole', 18, 14, moleHole);
  for (const d of ['lr', 'ud', 'lu', 'ld', 'ru', 'rd', 'l', 'r', 'u', 'd']) add(`thread_${d}`, 16, 16, thread(d));
  add('thread_x', 16, 16, threadCross); add('mound', 20, 16, mound);
  add('ball_r', 8, 8, ball(P.r, P.rl)); add('ball_y', 8, 8, ball(P.y, P.yl)); add('ball_b', 8, 8, ball(P.b, P.bl));
  add('jack', 16, 20, jackBox(false)); add('jack_open', 18, 30, jackBox(true)); add('note_y', 10, 14, musicNote(P.y)); add('note_k', 10, 14, musicNote(P.k)); add('note_b', 10, 14, musicNote(P.bl));
  add('box', 17, 16, box(P.n, P.nd, P.nl)); add('box_ice', 17, 16, box(P.b, P.bd, P.bl, BOX_MARK.ice)); add('box_drum', 17, 16, box(P.n, P.nd, P.nl, BOX_MARK.drum)); add('box_fire', 17, 16, box(P.r, P.rd, P.rl, BOX_MARK.fire)); add('box_soft', 17, 16, box(P.g, P.gd, P.yl, BOX_MARK.soft));
  add('drum', 20, 20, drum); add('tube', 18, 16, fireTube); add('fw_r', 40, 40, firework(P.r, P.yl)); add('fw_b', 40, 40, firework(P.b, P.bl)); add('fw_y', 40, 40, firework(P.y, P.k));
  add('pin_0', 16, 28, pinwheel(0)); add('pin_1', 16, 28, pinwheel(1)); add('pin_2', 16, 28, pinwheel(2));
  add('stand', 18, 20, kiteStand); add('rain', 52, 36, rainCloud); add('leaf', 9, 7, leaf);
  add('fence', 28, 20, fence); add('sword', 14, 28, sword(false)); add('sword_lit', 16, 30, sword(true)); add('flowers', 20, 16, whiteFlowers); add('gem', 12, 12, gem(P.b, P.bl)); add('gold', 12, 12, gem(P.y, P.yl));
  add('lamp_0', 12, 14, lamp(P.y, P.yl, false)); add('lamp_1', 12, 14, lamp(P.y, P.yl, true));
  [['r', P.r, P.rl], ['b', P.b, P.bl], ['y', P.y, P.yl], ['g', P.gd, P.g]].forEach(([k, c, cl]) => { add(`light_${k}`, 16, 18, lamp(c, cl, true)); });
  add('light_0', 16, 18, lamp(P.y, P.yl, false));
  add('pot', 32, 28, cauldron(false)); add('pot_lit', 34, 32, cauldron(true)); add('cart', 24, 24, cartFull); add('baseball', 7, 7, baseball); add('bunting', 34, 16, bunting);
  for (const [id, a] of [['zl', ['zig', 1, 0]], ['zr', ['zig', 0, 1]], ['zz', ['zig', 0, 0]], ['zd', ['zig', 1, 1]], ['fl', ['flat', 1, 0]], ['ba', ['bare', 0, 0]], ['ca', ['cat', 0, 0]]]) add(`print_${id}`, 26, 26, print(...a));
  add('wash_0', 34, 26, laundry(false)); add('wash_1', 34, 26, laundry(true)); add('puppet', 16, 24, puppet); add('smoke', 22, 20, smoke); add('splash', 26, 26, splash);
}
