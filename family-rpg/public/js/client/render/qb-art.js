// 第142回 Q: サブクエスト 12この 絵（docs/plan-r142-quests.md）
// ・addQbArt(ART) … 場面の 物（'mon:qv_…'。今の 絵に ない 物だけ）: 竜の卵・矢印の 板・わらの山・石のつぼ・流れ星・光の輪・星座の 星・つらら・材料
// ・addQbVehicleArt(ART, kit) … ごほうびの 乗り物（きのこの 合唱カー・モグラのドリルそり・流れ星のそり・ちびトロッコ）
// かきかたは jq-art.js と おなじ
import { spark } from './ch3-draw.js';

const C = { k: '#1a1026', w: '#ffffff', y: '#f2c14e', yl: '#fff0a8', yd: '#c88a2a', r: '#e04a3a', rd: '#9a2a2a', rl: '#ff9a8a', b: '#3a7ad8', bl: '#8ac0ff', bd: '#24508e', g: '#4ab85a', gl: '#a8e88a', gd: '#2a7a3a', n: '#a8683a', nd: '#6e4022', nl: '#d09a5a', s: '#a8a4b8', sd: '#6a6680', sl: '#dcd8ec', o: '#f08a2a', p: '#b87ad8', pd: '#7a4a9a', i: '#c8ecff', id: '#6ab0e0' };

// 竜の卵（c … 体の 色・m … もよう・k … 0 寒い・1 ふつう・2 熱い）
const egg = (c, cl, m, k) => (g, f) => {
  const u = k === 2 && f ? 0.03 : 0;
  g.ell(0.5, 0.58 - u, 0.4, 0.42, C.k); g.ell(0.5, 0.58 - u, 0.36, 0.385, c); g.ell(0.42, 0.44 - u, 0.17, 0.17, cl);
  for (const [x, y, r] of [[0.32, 0.66, 0.07], [0.62, 0.5, 0.08], [0.56, 0.78, 0.07], [0.68, 0.7, 0.05]]) g.ell(x, y - u, r, r, m);
  if (k === 0) { for (const x of [0.12, 0.88]) g.line([[x, 0.2], [x + (f ? 0.05 : -0.05), 0.3], [x, 0.4]], C.bl, 1.4); }
  if (k === 2) { for (const x of [0.22, 0.5, 0.78]) g.line([[x, 0.02], [x + (f ? 0.06 : -0.06), 0.09], [x, 0.16]], C.o, 1.6); }
};
// 矢印の 板（立て札。d … 'u' 'd' 'l' 'r'）
const arrow = (d) => (g) => {
  g.rect(0.44, 0.6, 0.12, 0.38, C.nd);
  g.rect(0.04, 0.02, 0.92, 0.66, C.k); g.rect(0.08, 0.06, 0.84, 0.58, C.yl);
  const R = { u: (x, y) => [x, y], d: (x, y) => [1 - x, 0.7 - y], l: (x, y) => [0.5 + (y - 0.35) * 1.2, 0.35 - (x - 0.5) * 0.85], r: (x, y) => [0.5 - (y - 0.35) * 1.2, 0.35 + (x - 0.5) * 0.85] }[d];
  g.poly([[0.5, 0.09], [0.78, 0.36], [0.6, 0.36], [0.6, 0.6], [0.4, 0.6], [0.4, 0.36], [0.22, 0.36]].map(([x, y]) => R(x, y)), C.r);
};
function hay(g) {
  g.ell(0.5, 0.86, 0.48, 0.13, C.yd); g.poly([[0.04, 0.86], [0.24, 0.36], [0.5, 0.1], [0.76, 0.36], [0.96, 0.86]], C.yd); g.poly([[0.1, 0.84], [0.28, 0.4], [0.5, 0.16], [0.72, 0.4], [0.9, 0.84]], C.y);
  for (const [a, b, c, d] of [[0.3, 0.5, 0.2, 0.74], [0.46, 0.26, 0.4, 0.54], [0.56, 0.3, 0.64, 0.6], [0.4, 0.62, 0.34, 0.84], [0.7, 0.56, 0.78, 0.8], [0.54, 0.6, 0.56, 0.86]]) g.line([[a, b], [c, d]], C.yl, 1.2);
  for (const [a, b, c, d] of [[0.36, 0.4, 0.3, 0.62], [0.62, 0.46, 0.68, 0.72], [0.48, 0.5, 0.48, 0.74]]) g.line([[a, b], [c, d]], C.yd, 1.2);
}
// 石の王の つぼ（さかさに ふせた 石の つぼ）
function jar(g) {
  g.poly([[0.24, 0.1], [0.76, 0.1], [0.96, 0.94], [0.04, 0.94]], C.k); g.poly([[0.28, 0.14], [0.72, 0.14], [0.9, 0.9], [0.1, 0.9]], C.s); g.poly([[0.28, 0.14], [0.42, 0.14], [0.32, 0.9], [0.1, 0.9]], C.sl); g.poly([[0.64, 0.14], [0.72, 0.14], [0.9, 0.9], [0.74, 0.9]], C.sd);
  g.rect(0.17, 0.62, 0.66, 0.07, C.y); g.rect(0.22, 0.36, 0.56, 0.05, C.sd); g.eye(0.4, 0.5, 0.05, 0); g.eye(0.6, 0.5, 0.05, 0);
}
const fallStar = (c, cl) => (g, f) => {
  for (const [x, w] of [[0.36, 1.4], [0.5, 2.4], [0.64, 1.4]]) g.line([[x, 0.02], [x, 0.5]], cl, w);
  spark(g, 0.5, 0.68, f ? 0.36 : 0.32, c, C.w); g.ell(0.5, 0.68, 0.16, 0.12, cl); g.eye(0.44, 0.67, 0.04, 0); g.eye(0.56, 0.67, 0.04, 0);
};
function ring(g, f) { g.ell(0.5, 0.5, 0.48, 0.46, f ? 'rgba(255,240,168,0.75)' : 'rgba(255,240,168,0.45)'); g.ell(0.5, 0.5, 0.36, 0.33, 'rgba(255,255,255,0.35)'); }
const node = (on) => (g, f) => { if (on) g.ell(0.5, 0.5, 0.46, 0.46, 'rgba(255,240,168,0.35)'); spark(g, 0.5, 0.5, on ? 0.46 : f ? 0.34 : 0.28, on ? C.y : C.bl, C.w); };
function dot(g) { g.ell(0.5, 0.5, 0.4, 0.4, 'rgba(255,240,168,0.9)'); }
function icicle(g, f) { for (const [x, w, h] of [[0.2, 0.13, 0.6], [0.5, 0.2, 0.98], [0.8, 0.13, 0.68]]) { g.poly([[x - w, 0], [x + w, 0], [x, h]], C.id); g.poly([[x - w * 0.6, 0], [x + w * 0.2, 0], [x, h * 0.86]], C.i); } if (f) spark(g, 0.42, 0.3, 0.12, C.w, C.w); }
// 材料（0 太陽のオレンジ・1 泣き虫レモン・2 ラクダのミルク・3 とげとげサボテン・4 火の山トウガラシ・5 おばけハチミツ）
const FRUIT = [
  (g) => { g.ell(0.5, 0.56, 0.42, 0.4, C.k); g.ell(0.5, 0.56, 0.37, 0.35, C.o); g.ell(0.38, 0.44, 0.12, 0.1, C.yl); g.poly([[0.5, 0.2], [0.76, 0.04], [0.7, 0.24]], C.g); },
  (g) => { g.ell(0.5, 0.55, 0.45, 0.33, C.k); g.ell(0.5, 0.55, 0.4, 0.28, C.y); g.ell(0.36, 0.45, 0.12, 0.08, C.yl); g.eye(0.42, 0.55, 0.05, 0); g.eye(0.6, 0.55, 0.05, 0); g.ell(0.36, 0.68, 0.04, 0.07, C.bl); g.ell(0.66, 0.68, 0.04, 0.07, C.bl); },
  (g) => { g.poly([[0.32, 0.04], [0.68, 0.04], [0.68, 0.24], [0.86, 0.42], [0.86, 0.96], [0.14, 0.96], [0.14, 0.42], [0.32, 0.24]], C.k); g.poly([[0.37, 0.09], [0.63, 0.09], [0.63, 0.27], [0.81, 0.45], [0.81, 0.91], [0.19, 0.91], [0.19, 0.45], [0.37, 0.27]], C.w); g.rect(0.19, 0.56, 0.62, 0.2, C.n); g.rect(0.34, 0.05, 0.32, 0.08, C.r); },
  (g) => { g.ell(0.5, 0.58, 0.3, 0.4, C.k); g.ell(0.5, 0.58, 0.25, 0.36, C.g); for (const [x, y] of [[0.36, 0.4], [0.5, 0.3], [0.64, 0.42], [0.4, 0.62], [0.6, 0.66], [0.5, 0.5], [0.5, 0.8]]) g.line([[x - 0.05, y - 0.05], [x + 0.05, y + 0.05]], C.w, 1.2); spark(g, 0.5, 0.14, 0.16, C.rl, C.w); },
  (g) => { g.poly([[0.2, 0.16], [0.52, 0.12], [0.8, 0.5], [0.94, 0.94], [0.56, 0.8], [0.26, 0.5]], C.k); g.poly([[0.27, 0.21], [0.5, 0.18], [0.74, 0.52], [0.84, 0.84], [0.58, 0.72], [0.32, 0.46]], C.r); g.line([[0.4, 0.28], [0.6, 0.56]], C.rl, 1.6); g.line([[0.34, 0.2], [0.22, 0.02]], C.gd, 2.4); },
  (g) => { g.rect(0.16, 0.2, 0.68, 0.76, C.k); g.rect(0.21, 0.28, 0.58, 0.63, C.y); g.rect(0.21, 0.28, 0.16, 0.63, C.yl); g.rect(0.12, 0.1, 0.76, 0.16, C.n); g.eye(0.42, 0.56, 0.07, 0); g.eye(0.64, 0.56, 0.07, 0); g.ell(0.53, 0.76, 0.08, 0.06, C.yd); },
];
const PAL = [...new Set([...Object.values(C)])];
export function addQbArt(ART) {
  const add = (id, w, h, draw) => { ART[`qv_${id}`] = { size: [w, h], field: Math.max(w, h), pal: PAL, draw }; };
  const E = [['#f4e4c0', '#ffffff', C.r], ['#c8e8ff', '#ffffff', C.b], ['#e0f4c0', '#ffffff', C.g]];
  E.forEach(([c, cl, m], i) => { for (const k of [0, 1, 2]) add(`egg${i}_${k}`, 16, 19, egg(c, cl, m, k)); });
  for (const d of ['u', 'd', 'l', 'r']) add(`arrow_${d}`, 20, 22, arrow(d));
  add('hay', 40, 30, hay); add('jar', 22, 22, jar);
  add('star_y', 18, 26, fallStar(C.y, C.yl)); add('star_g', 28, 38, fallStar(C.o, C.yl)); add('star_b', 18, 26, fallStar(C.b, C.bl));
  add('f_ring', 22, 10, ring); add('node_0', 14, 14, node(false)); add('node_1', 18, 18, node(true)); add('f_dot', 4, 4, dot);
  add('icicle', 26, 24, icicle);
  FRUIT.forEach((d, i) => add(`fr_${i}`, 14, 15, d));
}

// ───────────── 乗り物 ─────────────
export function addQbVehicleArt(ART, kit) {
  const { carArt, box, rgba } = kit;
  // きのこの 合唱カー: 赤い かさの やね・白い 水玉・前に 音ぷ
  ART.qv_kinoko_car = carArt({
    body: '#f4e4c0', len: 54, h: 12, roof: 'cab', cab: [12, 42], stripe: '#a8683a', rim: '#d09a5a', wheelR: 5, wheelX: [12, 42], seatX: 20, roofCol: '#d83a3a', winH: 14,
    extra(p, view, f, layer, g) {
      if (layer !== 'front') return;
      const cx = view === 'side' ? 27 : g.cx, y = g.top - 17;
      p.ellipse(cx, y, view === 'side' ? 23 : 19, 8, '#9a2a2a'); p.ellipse(cx, y - 1, view === 'side' ? 22 : 18, 7, '#d83a3a');
      for (const [dx, dy, r] of [[-13, -2, 3], [0, -4, 4], [13, -2, 3]]) p.ellipse(cx + dx, y + dy, r, r * 0.7, '#ffffff');
    },
    fx(p, view, f, { w, top }) {
      const x = (view === 'side' ? 48 : w / 2 + 16), y = top - 26 - (f ? 2 : 0);
      p.vline(x, y, y + 6, '#f2c14e'); p.hline(x, x + 3, y, '#f2c14e'); p.ellipse(x - 1.5, y + 6, 2, 1.5, '#f2c14e');
    },
    shadowScale: 2,
  });
  // モグラの ドリルそり: 茶色の 車体・前に ぐるぐる 回る ドリル
  ART.qv_drill_sled = carArt({
    body: '#8a5a32', len: 58, h: 11, roof: 'open', cab: [16, 40], stripe: '#f2c14e', rim: '#c8ccd8', wheelR: 4, wheelX: [16, 38], seatX: 16,
    extra(p, view, f, layer, g) {
      if (layer !== 'front') return;
      if (view !== 'side') { p.ellipse(g.cx, g.top + 5, 8, 6, '#5a5a6a'); p.ellipse(g.cx, g.top + 5, 5, 4, '#c8ccd8'); p.ellipse(g.cx, g.top + 5, 2, 1.5, '#5a5a6a'); return; }
      for (let i = 0; i < 12; i++) { const h = 6 - i * 0.5; p.vline(-1 + 11 - i, Math.round(g.top + 6 - h), Math.round(g.top + 6 + h), (i + (f ? 2 : 0)) % 4 < 2 ? '#c8ccd8' : '#6a7088'); }
    },
    shadowScale: 2,
  });
  // 流れ星の そり: 夜の 青い そり・うしろに 大きな 星と 光の しっぽ
  ART.qv_star_sled = carArt({
    body: '#3a4ab0', len: 54, h: 10, roof: 'open', cab: [14, 36], stripe: '#f2c14e', rim: '#f2c14e', wheelR: 4, wheelX: [13, 40], seatX: 14,
    extra(p, view, f, layer, g) {
      if (layer !== 'front') return;
      const x = view === 'side' ? 44 : g.cx + 13, y = g.top - 7;
      for (const [dx, dy, w] of [[0, -7, 1], [0, -6, 1], [0, -5, 2], [0, -4, 2], [0, -3, 3], [0, -2, 8], [0, -1, 7], [0, 0, 5], [0, 1, 5], [0, 2, 5], [0, 3, 6]]) p.hline(x + dx - w, x + dx + w, y + dy, dy < 0 ? '#fff0a8' : '#f2c14e');
      p.set(x - 2, y - 1, '#1a1026'); p.set(x + 2, y - 1, '#1a1026');
    },
    fx(p, view, f, { w, top }) {
      const x = view === 'side' ? 52 : w / 2 + 13;
      for (let k = 0; k < 5; k++) p.set(x - (k % 2) * 3, top - 2 + k * 2 + (f ? 1 : 0), rgba('#fff0a8', 0.9 - k * 0.15));
    },
    shadowScale: 2,
  });
  // ちびトロッコ: 鉄の 箱・木の ふち・わらが 少し
  ART.qv_mini_cart = carArt({
    body: '#6a7088', len: 46, h: 13, roof: 'open', cab: [12, 34], stripe: '#3a3f52', rim: '#c8ccd8', wheelR: 5, wheelX: [11, 34], seatX: 9,
    extra(p, view, f, layer, g) {
      if (layer !== 'front') return;
      const x0 = view === 'side' ? 1 : g.cx - 18, w = view === 'side' ? 44 : 36;
      box(p, x0, g.top - 2, w, 4, '#a8683a', { r: 1 });
      for (let i = 0; i < 6; i++) p.vline(x0 + 26 + i * 2, g.top - 5 - (i % 2) * 2, g.top - 2, i % 2 ? '#fff0a8' : '#f2c14e');
      p.ellipse(x0 + 8, g.top + 6, 2, 2, '#fff0a8');
    },
    shadowScale: 1.8,
  });
}
