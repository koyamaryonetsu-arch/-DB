// 第4部 第2章 第4幕（B）「四つの王の約束」の 魔物・ポケット団・ほしがりの影 の え（shared/data/monsters-c13d.js）
// render/c9b-art.js の addC9bArt の さいごで addC13dArt を よぶ。かきかたは c13c-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色がえ 6しゅ（今 ある 絵。新しい 絵では ない）… みずうみカモメ（あばれカモメ）・しずくぷるりん（夜光ぷるりん）・ぬしヘビ（海蛇）・
//   約束ランプ（ひとだまランプ）・四つ角ガーゴイル（石のガーゴイル）・塔の見はり騎士（からくり騎士）
// ・ポケット団（c13d_musa・c13d_koji・c13d_nyanji）は 第1章の ポケット団の え（c12a-art.js）を そのまま 使う
//   （コマ 2・3 … 手を 高く 上げた すがた ＝ 道具を 掲げた 時。道具の え は client/battle-c13d.js が 頭の 上に かく）
// ・ほしがりの影（2倍の こまかさ。224×224・artScale: 0.5）… 黒むらさきの 大きな 影・金色の 2つの 目・長い うで と 細い 指・
//   すそは けむりの ように ゆらゆら（もとの お話の ない オリジナル）
//   コマ 2×n ＋ 0・1（n … うばった しるしの 数 0〜4）… まわりを しるしの 玉が 回る（水 … 青い しずく・実り … 金色の 麦・
//     明かり … 黄色い 星・風 … みどりの うず）。数が ふえるほど 体が 大きく、目が あやしく 光る
//   コマ 10・11 … しるしに 手を のばした すがた（前ぶれ。右うでが 前へ のびる）
// ・ポケット団 3人 そろった え（c13d_pocket。台本の showMon）… 第1章の 3人の え を 1まいに ならべる
// ・湖へ にげる ほしがりの影（c13d_shadow_flee。224×208）… 細く なって 右下の 湖へ すいこまれて いく・しるしの 玉が 4つ 落ちる
import { fit, bez, taper, spark } from './ch3-draw.js';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── ほしがりの影 ─────
const SH = {
  D: '#1a1026', B: '#2e1a40', M: '#4a2a62', L: '#6a4a8a', // 影の 体（黒むらさき）
  E: '#ffd860', EL: '#fff6c0', ER: '#e8803a', // 目（金色）
  W: '#4aa0e8', WL: '#bfe4ff', // 水の しるし
  H: '#e0b040', HL: '#fff0a0', HG: '#7ab048', // 実りの しるし
  Y: '#fff080', YL: '#ffffff', // 明かりの しるし
  G: '#4ac08a', GL: '#c0f8d8', // 風の しるし
  K: '#0a0612',
};
const SEAL_ORDER = ['water', 'harvest', 'light', 'wind'];
// しるしの 玉（cx・cy … まん中・r … 大きさ）
function sealOrb(g, C, kind, cx, cy, r) {
  const k = g.w / g.h;
  const R = (x, y, rr, c) => g.ell(x, y, rr, rr * k, c);
  if (kind === 'water') {
    g.poly([[cx, cy - r * 1.4], [cx + r * 0.85, cy + r * 0.1], [cx, cy + r], [cx - r * 0.85, cy + r * 0.1]], C.W);
    R(cx, cy + r * 0.2, r * 0.82, C.W);
    R(cx - r * 0.3, cy, r * 0.25, C.WL);
  } else if (kind === 'harvest') {
    R(cx, cy, r, C.H);
    for (let i = -1; i <= 1; i++) g.line([[cx + i * r * 0.35, cy + r * 0.6], [cx + i * r * 0.5, cy - r * 0.6]], C.HG, 2);
    for (let i = -1; i <= 1; i++) R(cx + i * r * 0.5, cy - r * 0.6, r * 0.22, C.HL);
  } else if (kind === 'light') {
    R(cx, cy, r * 1.1, C.Y);
    spark(g, cx, cy, r * 1.3, C.YL, C.Y);
  } else {
    R(cx, cy, r, C.G);
    g.line(bez([[cx - r * 0.6, cy], [cx - r * 0.2, cy - r * 0.7], [cx + r * 0.6, cy - r * 0.2], [cx + r * 0.1, cy + r * 0.3], [cx - r * 0.1, cy]], 10), C.GL, 2);
  }
}
// 影の 体（n … しるしの 数・mode … 'normal'|'reach'）
function shadowBody(g, C, k, f, n, mode) {
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const sway = f % 2 ? 0.012 : -0.012;
  const grow = 1 + n * 0.035;
  const reach = mode === 'reach';
  // 足もとの かげ
  g.ell(0.5, 0.95, 0.3 * grow, 0.03, C.K);
  // すそ（けむりの ように ゆらゆら）
  const hem = [];
  for (let i = 0; i <= 8; i++) {
    const x = 0.5 + (i / 8 - 0.5) * 0.52 * grow;
    hem.push([x + sway * (i % 2 ? 1 : -1), 0.9 + (i % 2 ? 0.035 : -0.01)]);
  }
  g.poly([[0.5 - 0.18 * grow, 0.42], [0.5 + 0.18 * grow, 0.42], ...hem.slice().reverse()], C.D);
  g.poly([[0.5 - 0.16 * grow, 0.44], [0.5 + 0.16 * grow, 0.44], ...hem.slice().reverse().map(([x, y]) => [0.5 + (x - 0.5) * 0.9, y - 0.02])], C.B);
  // むねの もや
  g.ell(0.5, 0.56, 0.13 * grow, 0.16, C.M);
  g.ell(0.48, 0.52, 0.06, 0.08, C.L);
  // うで（左は 下へ だらり・右は reach で 前へ のびる）
  taper(g, bez([[0.36, 0.46], [0.24, 0.56 + sway], [0.2, 0.72], [0.24, 0.8]], 10), 0.07, 0.03, C.D);
  hand(g, C, 0.24, 0.82, -1, f);
  if (reach) {
    taper(g, bez([[0.62, 0.46], [0.76, 0.44], [0.86, 0.5], [0.92, 0.6]], 10), 0.07, 0.035, C.D);
    taper(g, bez([[0.63, 0.47], [0.76, 0.46], [0.85, 0.52]], 8), 0.035, 0.015, C.M);
    hand(g, C, 0.93, 0.63, 1, f, true);
  } else {
    taper(g, bez([[0.64, 0.46], [0.76, 0.56 - sway], [0.8, 0.72], [0.76, 0.8]], 10), 0.07, 0.03, C.D);
    hand(g, C, 0.76, 0.82, 1, f);
  }
  // 頭（丸い もや・とがった みみの ような 2つの 角）
  const hy = 0.3 + (f % 2 ? -0.008 : 0);
  g.poly([[0.4, hy - 0.04], [0.36, hy - 0.16], [0.45, hy - 0.08]], C.D);
  g.poly([[0.6, hy - 0.04], [0.64, hy - 0.16], [0.55, hy - 0.08]], C.D);
  R(0.5, hy, 0.13 * grow, C.D);
  R(0.5, hy + 0.01, 0.115 * grow, C.B);
  // 目（金色。しるしが ふえると あやしく 大きく）
  const er = 0.03 + n * 0.004;
  for (const ex of [0.45, 0.55]) {
    g.ell(ex, hy, er * 1.2, er * 1.5 * k, reach ? C.ER : C.E);
    g.ell(ex, hy + 0.004, er * 0.5, er * 0.9 * k, C.K);
    g.ell(ex - er * 0.35, hy - er * 0.5, er * 0.3, er * 0.3 * k, C.EL);
  }
  // 口（ほしがって にやり）
  g.line(bez([[0.45, hy + 0.06], [0.5, hy + (reach ? 0.1 : 0.08)], [0.55, hy + 0.06]], 8), C.L, 2);
}
// 手（細い 4本の 指。open … ひらいて つかもうと する）
function hand(g, C, x, y, side, f, open = false) {
  const k = g.w / g.h;
  g.ell(x, y, 0.03, 0.03 * k, C.D);
  const n = 4;
  for (let i = 0; i < n; i++) {
    const a = (open ? -0.9 : 0.6) + (i - (n - 1) / 2) * (open ? 0.45 : 0.3) + (f % 2 ? 0.08 : 0);
    const dx = Math.cos(a) * 0.06 * side, dy = Math.sin(a) * 0.06 + (open ? 0 : 0.02);
    g.line([[x, y], [x + dx, y + dy]], C.D, 3);
  }
}
function shadow(g0, f) {
  const g = fit(g0, 224);
  const C = SH;
  const k = g.w / g.h;
  const reach = f >= 10;
  const n = reach ? 0 : Math.max(0, Math.min(4, Math.floor(f / 2)));
  // しるしの 玉（体の うしろを 回る … 上の 半分）
  const orbs = SEAL_ORDER.slice(0, n).map((kind, i) => {
    const t = (f % 2 ? 0.35 : 0) + (i * Math.PI * 2) / Math.max(1, n) - Math.PI / 2;
    return { kind, x: 0.5 + Math.cos(t) * 0.36, y: 0.5 + Math.sin(t) * 0.18, front: Math.sin(t) > 0 };
  });
  for (const o of orbs) if (!o.front) sealOrb(g, C, o.kind, o.x, o.y, 0.045);
  shadowBody(g, C, k, f, n, reach ? 'reach' : 'normal');
  for (const o of orbs) if (o.front) sealOrb(g, C, o.kind, o.x, o.y, 0.045);
  // 手を のばした 先: ねらって いる しるしの かすかな 光
  if (reach) for (let i = 0; i < 3; i++) spark(g, 0.86 + i * 0.03, 0.72 + (i % 2) * 0.04, 0.02, C.EL, C.E);
}
// 湖へ にげる ほしがりの影（224×208）
function shadowFlee(g0, f) {
  const g = fit(g0, 224);
  const C = SH;
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  const sh = f % 2 ? 0.01 : -0.01;
  // 湖の 水面（右下）
  g.ell(0.74, 0.9, 0.24, 0.05, '#2a4a7a');
  g.ell(0.74, 0.89, 0.2, 0.035, C.W);
  // 細く のびた 影（左上 → 右下の 水面へ）
  taper(g, bez([[0.3, 0.32 + sh], [0.38, 0.5], [0.56, 0.62], [0.72, 0.88]], 14), 0.2, 0.04, C.D);
  taper(g, bez([[0.31, 0.34 + sh], [0.39, 0.5], [0.56, 0.63]], 10), 0.12, 0.03, C.B);
  // 頭（小さく なった）と 目（おどおど）
  R(0.3, 0.3 + sh, 0.09, C.D);
  R(0.3, 0.31 + sh, 0.078, C.B);
  for (const ex of [0.27, 0.33]) {
    g.ell(ex, 0.3 + sh, 0.018, 0.012 * k, C.E);
    g.ell(ex, 0.302 + sh, 0.008, 0.008 * k, C.K);
  }
  // 落ちて いく しるし（4つ）
  SEAL_ORDER.forEach((kind, i) => sealOrb(g, C, kind, 0.16 + i * 0.12, 0.6 + (i % 2) * 0.08 + (f % 2 ? 0.02 : 0), 0.035));
  // 水しぶき
  for (const [x, y] of [[0.66, 0.82], [0.82, 0.8], [0.74, 0.76]]) R(x, y - (f % 2 ? 0.02 : 0), 0.015, C.WL);
}

// ───── ポケット団 3人 そろった え（c13d_pocket。台本の showMon。224×160）─────
// 第1章の 3人の え（c12a-art.js）を 1まいに ならべる（左 ムーサ・右 コージ・まん中の 前に ニャンジ）。
//   sub … g の 中の 小さな まど（ox・oy … 左上・sx・sy … 大きさの わりあい）に かく g
function sub(g, ox, oy, sx, sy) {
  const P = (pts) => pts.map(([x, y]) => [ox + x * sx, oy + y * sy]);
  return {
    w: g.w * sx, h: g.h * sy,
    ell: (cx, cy, rx, ry, c, rot) => g.ell(ox + cx * sx, oy + cy * sy, rx * sx, ry * sy, c, rot),
    poly: (pts, c) => g.poly(P(pts), c),
    rect: (x, y, w, h, c) => g.rect(ox + x * sx, oy + y * sy, w * sx, h * sy, c),
    line: (pts, c, lw) => g.line(P(pts), c, lw),
    eye: (...a) => g.eye?.(...a),
    dot: (x, y, c) => g.dot?.(ox + x * sx, oy + y * sy, c),
  };
}
function pocketGroup(ART) {
  return (g, f) => {
    const fr = f % 2;
    ART.c12a_musa?.draw(sub(g, 0, 0.08, 0.5, 0.9), fr);
    ART.c12a_koji?.draw(sub(g, 0.5, 0.08, 0.5, 0.9), fr);
    ART.c12a_nyanji?.draw(sub(g, 0.34, 0.44, 0.327, 0.55), fr);
  };
}

export function addC13dArt(ART) {
  // 色がえ（今の 絵。新しい 絵では ない）。大きさを かえる 物は size だけ かえる（かき方は わりあい なので そのまま）
  const re = (base, tint, kk = 1) => (ART[base] ? { ...ART[base], ...(kk !== 1 ? { size: ART[base].size.map((v) => Math.round(v * kk)) } : {}), tint } : null);
  const set = (id, v) => { if (v) ART[id] = v; };
  set('c13d_gull', re('wild_gull', { hueTo: 205, sat: 0.25, light: 1.1 }, 1.3));
  set('c13d_jelly', re('glow_jelly', { hueTo: 190, sat: 0.55, light: 1.1 }, 1.4));
  set('c13d_serpent', re('sea_serpent', { hueTo: 150, sat: 0.45, light: 0.8 }, 1.1));
  set('c13d_wisp', re('wisp_lamp', { hueTo: 45, sat: 0.7, light: 1.1 }, 1.4));
  set('c13d_gargoyle', re('stone_gargoyle', { hueTo: 100, sat: 0.18, light: 0.95 }, 1.1));
  set('c13d_knight', re('clockwork_knight', { hueTo: 260, sat: 0.35, light: 1.0 }, 1.15));
  // ポケット団（第1章の え を そのまま）
  for (const [id, from] of [['c13d_musa', 'c12a_musa'], ['c13d_koji', 'c12a_koji'], ['c13d_nyanji', 'c12a_nyanji']]) if (ART[from]) ART[id] = ART[from];
  // 3人 そろった え（台本の showMon … maps/c13d-names.js の C13D_BOSS_MON.pocket）
  if (ART.c12a_musa && ART.c12a_nyanji) ART.c13d_pocket = { size: [224, 160], npc: 0.6, pal: [...new Set([...ART.c12a_musa.pal, ...ART.c12a_nyanji.pal])], draw: pocketGroup(ART) };
  // ボス（2倍の こまかさ。monsters-c13d.js の artScale 0.5）
  ART.c13d_shadow = { size: [224, 224], npc: 0.6, pal: pal(SH), draw: shadow };
  ART.c13d_shadow_flee = { size: [224, 208], npc: 0.6, pal: pal({ ...SH, X: '#2a4a7a' }), draw: shadowFlee };
}
