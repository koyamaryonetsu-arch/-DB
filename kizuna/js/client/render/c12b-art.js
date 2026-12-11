// 第4部 第1章 第2幕（B）「大うずの帯」の 魔物・ヌルリと ニュルリ・海の魔女ウズーラ の え（shared/data/monsters-c12b.js）
// render/c9b-art.js の addC9bArt の さいごで addC12bArt を よぶ。かきかたは c12a-art.js と おなじ（g … w・h の わりあいで かく。f … コマ）
// ・色がえ 6しゅ（今 ある 絵。新しい 絵では ない）… うずまきクラゲ（鏡くらげ）・うずしおイカ（大王イカを 半分の 大きさ）・
//   うずしお魚人（魚人の海賊）・まき貝の番兵（うずまきガイを 1.2ばい）・真珠ゴーレム（サンゴゴーレム）・うずの歌姫（あわの歌姫）
// ・うつぼ 2ひき（84×80。ふつうの こまかさ）… 岩の あなから 出た 太い うつぼ。ヌルリ … 黄緑・黄色い 目 ／ ニュルリ … 青むらさき・青い 目
//   おこった すがた（c12b_nururi_mad・c12b_nyururi_mad）… 赤い 体・つり上がった 目
// ・ウズーラ（2倍の こまかさ。176×208・artScale: 0.5）… うすむらさきの はだ・うずを まいた 白い かみ・こい 紺の ドレス・
//   むらさきの しょく手 6本・まき貝の つえ・むねに 金の まき貝の 首かざり
//   コマ 0・1 … ふつう ／ 2・3 … 首かざりが ない ／ 4・5 … しぼんで ひざを ついた（勝った あと）
// ・大きく なった ウズーラ（c12b_uzura_big。240×240 を 2倍の こまかさ … 数えない 形の 魔物 c12b_uzura_big の artScale 0.5）
//   うでを 大きく 広げる・光る 黄色い 目・大きな しょく手・足もとの 大うず。コマ 0・1 … 首かざり あり ／ 2・3 … なし
// ・貝の首かざり（64×64・artScale: 0.5）… 金の まき貝と ひも。コマで 光が ゆれる
//   もとの 作品の 顔・ドレス・色は そのまま 使わない（ウズーラは うずの かみ・まき貝が しるし）
import { fit, spark, bez } from './ch3-draw.js?v=4c2bd1337371';

const EYE = ['#ffffff', '#1a1026'];
const pal = (P) => [...new Set([...Object.values(P), ...EYE])];

// ───── うつぼ（84×80）─────
const EEL_N = { B: '#9ab83a', BD: '#5a7a1a', BL: '#d8f07a', S: '#3a5a10', Y: '#ffe040', R: '#6a5a4a', RD: '#3a3028', RL: '#8a7a68', T: '#ffffff', M: '#5a1020', F: '#c8d860' };
const EEL_Y = { B: '#6a6ad0', BD: '#3a3a8a', BL: '#a8b0ff', S: '#24245a', Y: '#60d8ff', R: '#6a5a4a', RD: '#3a3028', RL: '#8a7a68', T: '#ffffff', M: '#5a1020', F: '#9aa0f0' };
const MAD = (P) => ({ ...P, B: '#d0402a', BD: '#8a1a10', BL: '#ff9a7a', S: '#5a0a08', Y: '#fff060', F: '#ff8060' });
function eel(g0, f, C, mad) {
  const g = fit(g0, 84);
  const k = g.w / g.h;
  const sw = f % 2 ? 0.03 : -0.02;
  // 岩の あな（左下）
  g.ell(0.24, 0.9, 0.24, 0.1, C.RD);
  g.ell(0.24, 0.87, 0.22, 0.08, C.R);
  g.ell(0.18, 0.84, 0.08, 0.03, C.RL);
  g.ell(0.26, 0.88, 0.12, 0.05, '#1a1026');
  // 体（S の 形。下から 頭へ 太さを 少し へらす）
  const pts = bez([[0.26, 0.9], [0.22 + sw, 0.55], [0.7 - sw, 0.62], [0.62 + sw, 0.3]], 16);
  for (let i = 0; i < pts.length - 1; i++) {
    const t = i / (pts.length - 1);
    const lw = 26 - t * 6;
    g.line([pts[i], pts[i + 1]], C.BD, lw + 3);
    g.line([pts[i], pts[i + 1]], C.B, lw);
  }
  // せなかの ひれ（ぎざぎざ）と もよう
  for (let i = 2; i < pts.length - 3; i += 2) {
    const [x, y] = pts[i];
    g.poly([[x - 0.05, y - 0.03], [x - 0.02, y - 0.1], [x + 0.02, y - 0.04]], C.F);
    g.ell(x + 0.02, y + 0.01, 0.018, 0.016 * k, C.S);
  }
  // おなか（明るい 線）
  g.line(pts.slice(2, -2).map(([x, y]) => [x + 0.04, y + 0.03]), C.BL, 4);
  // 頭（口を 開けた）
  const hx = 0.66 + sw, hy = 0.24;
  g.ell(hx, hy, 0.17, 0.12 * k * 1.1, C.BD);
  g.ell(hx, hy - 0.005, 0.16, 0.11 * k * 1.1, C.B);
  // 口・きば
  g.poly([[hx + 0.02, hy + 0.03], [hx + 0.22, hy - 0.04], [hx + 0.22, hy + 0.12], [hx + 0.04, hy + 0.08]], C.M);
  for (const [x, y, up] of [[0.1, 0.0, 1], [0.15, -0.015, 1], [0.19, -0.03, 1], [0.12, 0.1, -1], [0.17, 0.11, -1]]) {
    const tx = hx + x, tyy = hy + y + (up > 0 ? 0.02 : 0);
    g.poly([[tx - 0.015, tyy], [tx + 0.015, tyy], [tx, tyy + up * 0.04]], C.T);
  }
  // 目（光る。おこった 時は つり上がる まゆ）
  g.ell(hx - 0.04, hy - 0.05, 0.05, 0.05 * k, C.Y);
  g.ell(hx - 0.035, hy - 0.05, 0.018, 0.035 * k, '#1a1026');
  g.ell(hx - 0.05, hy - 0.065, 0.012, 0.012 * k, '#ffffff');
  if (mad) {
    g.line([[hx - 0.11, hy - 0.13], [hx + 0.02, hy - 0.08]], C.S, 5);
    for (const [x, y] of [[0.88, 0.12], [0.92, 0.22]]) spark(g, x, y + (f % 2 ? 0.02 : 0), 0.035, '#ff5a3a', '#ffe0a0');
  } else g.line([[hx - 0.1, hy - 0.1], [hx + 0.02, hy - 0.11]], C.S, 3);
}

// ───── ウズーラ（176×208。大きく なった すがたは 240×240）─────
const UZ = {
  S: '#b8a0d8', SD: '#8a70b0', SL: '#d8c8f0', // はだ
  H: '#f0f0f8', HD: '#b8b8d0', // うずの かみ
  D: '#1c1a44', DD: '#0e0c26', DL: '#3c3a7a', // ドレス
  T: '#5a2a7a', TD: '#381450', TL: '#8a5aaa', P: '#d8a0d0', // しょく手・すいばん
  L: '#d0204a', E: '#6a2a9a', // くちびる・目の まわり
  G: '#f0c040', GD: '#a87818', GL: '#fff0a0', // 金の まき貝
  W: '#6a4a2a', WL: '#9a7a4a', // つえ
  Y: '#ffe060', O: '#2a5a9a', OL: '#6aa0e0', OD: '#163a6a', // 光る 目・海
  K: '#1a1026',
};
// o … { neck: 首かざりが ある, big: 大きく なった, down: しぼんだ, f: コマ }
function witch(g, o) {
  const C = UZ;
  const s = o.down ? 0.7 : o.big ? 0.9 : 1;
  const up = o.f % 2 ? 0.008 : 0;
  // うつし方（しぼんだ 時は 小さく・下に）
  const P = ([x, y]) => [0.5 + (x - 0.5) * s, 1 + (y - 1) * s];
  const k = g.w / g.h;
  const poly = (pts, c) => g.poly(pts.map(P), c);
  const ell = (x, y, rx, ry, c) => { const [X, Y] = P([x, y]); g.ell(X, Y, rx * s, ry * s, c); };
  const line = (pts, c, w) => g.line(pts.map(P), c, w * s);
  const R = (x, y, r, c) => ell(x, y, r, r * k, c);
  const big = !!o.big;
  // 足もとの 海・大うず（大きい 時）
  if (big) {
    ell(0.5, 0.95, 0.5, 0.06, C.OD);
    ell(0.5, 0.94, 0.46, 0.045, C.O);
    for (let i = 0; i < 3; i++) line(bez([[0.2 + i * 0.05, 0.94], [0.5, 0.9 - i * 0.01], [0.8 - i * 0.05, 0.95]], 8), C.OL, 2);
  } else {
    ell(0.5, 0.96, 0.4, 0.035, C.OD);
  }
  // しょく手（6本。うしろ → 前）
  const sway = o.f % 2 ? 0.02 : -0.02;
  const reach = big ? 0.48 : 0.36;
  const tent = o.down
    ? [[-1, 0.3], [-1, 0.16], [1, 0.16], [1, 0.3]]
    : [[-1, reach], [1, reach], [-1, reach * 0.66], [1, reach * 0.66], [-1, reach * 0.3], [1, reach * 0.3]];
  for (const [side, r] of tent) {
    const x0 = 0.5 + side * 0.08, y0 = 0.72;
    const pts = bez([[x0, y0], [x0 + side * r * 0.4, 0.8 + sway * side], [x0 + side * r * 0.8, 0.98], [x0 + side * r + sway, 0.86]], 14);
    for (let i = 0; i < pts.length - 1; i++) {
      const t = i / (pts.length - 1);
      const lw = (big ? 24 : 17) * (1 - t * 0.7);
      line([pts[i], pts[i + 1]], C.TD, lw + 3);
      line([pts[i], pts[i + 1]], C.T, lw);
    }
    for (let i = 2; i < pts.length - 2; i += 3) {
      const [x, y] = pts[i];
      R(x, y + 0.012, 0.012 * (big ? 1.3 : 1), C.P);
    }
  }
  // ドレス（すそが 広がる）
  poly([[0.38, 0.38 - up], [0.62, 0.38 - up], [0.74, 0.76], [0.26, 0.76]], C.DD);
  poly([[0.39, 0.39 - up], [0.61, 0.39 - up], [0.72, 0.75], [0.28, 0.75]], C.D);
  poly([[0.45, 0.42 - up], [0.52, 0.42 - up], [0.42, 0.74], [0.34, 0.74]], C.DL);
  // うで・つえ
  const hx0 = big ? 0.14 : 0.2, hy0 = big ? 0.34 : 0.46;
  if (!o.down) {
    // 左手: まき貝の つえ
    line([[0.4, 0.42 - up], [hx0, hy0 - up]], C.SD, big ? 10 : 8);
    line([[0.4, 0.42 - up], [hx0, hy0 - up]], C.S, big ? 8 : 6);
    line([[hx0, hy0 - 0.2], [hx0, big ? 0.62 : 0.92]], C.W, 4);
    line([[hx0 + 0.005, hy0 - 0.2], [hx0 + 0.005, big ? 0.62 : 0.92]], C.WL, 1.5);
    R(hx0, hy0 - 0.24, 0.05, C.GD);
    R(hx0, hy0 - 0.245, 0.043, C.G);
    line(bez([[hx0 - 0.02, hy0 - 0.25], [hx0, hy0 - 0.28], [hx0 + 0.025, hy0 - 0.245], [hx0, hy0 - 0.22]], 8), C.GD, 1.5);
    R(hx0, hy0 - up, 0.03, C.S);
    // 右手: 大きい 時は 上へ（くらい 光）・ふだんは こし
    if (big) {
      line([[0.6, 0.42 - up], [0.84, 0.24 - up]], C.SD, 10);
      line([[0.6, 0.42 - up], [0.84, 0.24 - up]], C.S, 8);
      R(0.84, 0.23 - up, 0.03, C.S);
      R(0.86, 0.15, 0.06, C.E);
      R(0.86, 0.15, 0.035, C.TL);
      spark(g, ...P([0.86, 0.15]), 0.03 * s, C.Y, '#ffffff');
    } else {
      line([[0.6, 0.42 - up], [0.72, 0.56 - up], [0.64, 0.6 - up]], C.SD, 8);
      line([[0.6, 0.42 - up], [0.72, 0.56 - up], [0.64, 0.6 - up]], C.S, 6);
    }
  } else {
    // しぼんだ: 両手を ついて
    line([[0.4, 0.44], [0.3, 0.74]], C.S, 6);
    line([[0.6, 0.44], [0.7, 0.74]], C.S, 6);
  }
  // くび
  poly([[0.47, 0.32 - up], [0.53, 0.32 - up], [0.54, 0.4 - up], [0.46, 0.4 - up]], C.SD);
  // うずの かみ（うしろ。大きな まき毛）
  const hy = 0.22 - up;
  R(0.5, hy - 0.06, 0.15, C.HD);
  R(0.5, hy - 0.07, 0.14, C.H);
  R(0.38, hy - 0.02, 0.07, C.H);
  R(0.62, hy - 0.02, 0.07, C.H);
  line(bez([[0.5, hy - 0.08], [0.56, hy - 0.16], [0.62, hy - 0.08], [0.54, hy - 0.04], [0.5, hy - 0.1]], 14), C.HD, 2);
  line(bez([[0.4, hy - 0.12], [0.44, hy - 0.2], [0.52, hy - 0.2]], 10), C.HD, 2);
  // 顔
  R(0.5, hy + 0.01, 0.085, C.SD);
  R(0.5, hy + 0.005, 0.08, C.S);
  R(0.47, hy - 0.03, 0.03, C.SL);
  const eyeY = hy;
  for (const sx of [-1, 1]) {
    const ex = 0.5 + sx * 0.035;
    if (o.down) {
      // ぐるぐる 目
      line(bez([[ex - 0.015, eyeY], [ex, eyeY - 0.015], [ex + 0.015, eyeY], [ex, eyeY + 0.012]], 8), C.K, 1.5);
      continue;
    }
    ell(ex, eyeY - 0.008, 0.028, 0.014, C.E);
    ell(ex, eyeY, 0.02, 0.016 * k * 1.2, big ? C.Y : '#ffffff');
    ell(ex + sx * -0.004, eyeY + 0.002, 0.009, 0.012 * k, big ? '#8a2a00' : C.K);
    line([[ex - sx * 0.03, eyeY - 0.035], [ex + sx * 0.025, eyeY - 0.025]], C.K, 2);
  }
  // くちびる（にやり）
  if (o.down) line([[0.48, hy + 0.05], [0.52, hy + 0.048]], C.L, 2);
  else {
    poly([[0.46, hy + 0.04], [0.5, hy + 0.035], [0.54, hy + 0.04], [0.5, hy + 0.06]], C.L);
    R(0.545, hy + 0.03, 0.006, '#e8d8f8');
  }
  // 金の まき貝の 首かざり
  if (o.neck && !o.down) {
    line(bez([[0.43, 0.36 - up], [0.5, 0.42 - up], [0.57, 0.36 - up]], 8), C.GD, 1.5);
    R(0.5, 0.45 - up, 0.04, C.GD);
    R(0.5, 0.445 - up, 0.034, C.G);
    line(bez([[0.5, 0.445 - up], [0.52, 0.43 - up], [0.53, 0.45 - up], [0.51, 0.47 - up], [0.48, 0.455 - up], [0.49, 0.42 - up]], 12), C.GD, 1.5);
    R(0.49, 0.43 - up, 0.008, C.GL);
    spark(g, ...P([0.56, 0.42 - up]), 0.018 * s, C.GL);
  }
  // しぼんだ: 頭の 上の 星
  if (o.down) for (let i = 0; i < 3; i++) spark(g, ...P([0.38 + i * 0.12, 0.06 + (o.f % 2 ? 0.02 : 0)]), 0.03 * s, C.Y);
}
function uzura(g0, f) {
  const g = fit(g0, 176);
  witch(g, { neck: f < 2, down: f >= 4, f });
}
function uzuraBig(g0, f) {
  const g = fit(g0, 240);
  witch(g, { neck: f < 2, big: true, f });
}

// ───── 貝の首かざり（64×64）─────
const NK = { G: '#f0c040', GD: '#a87818', GL: '#fff0a0', C: '#8a5a2a', V: '#a0f0ff', VL: '#e0ffff', B: '#2a1a4a' };
function necklace(g0, f) {
  const g = fit(g0, 64);
  const C = NK;
  const k = g.w / g.h;
  const R = (x, y, r, c) => g.ell(x, y, r, r * k, c);
  // ひも
  g.line(bez([[0.12, 0.1], [0.2, 0.5], [0.5, 0.62], [0.8, 0.5], [0.88, 0.1]], 16), C.C, 3);
  // 光
  R(0.5, 0.6, f % 2 ? 0.34 : 0.3, C.B);
  R(0.5, 0.6, f % 2 ? 0.26 : 0.23, C.V);
  // まき貝
  g.poly([[0.5, 0.28], [0.7, 0.5], [0.66, 0.78], [0.5, 0.9], [0.34, 0.78], [0.3, 0.5]], C.GD);
  g.poly([[0.5, 0.31], [0.67, 0.5], [0.63, 0.76], [0.5, 0.86], [0.37, 0.76], [0.33, 0.5]], C.G);
  g.line(bez([[0.5, 0.36], [0.62, 0.48], [0.58, 0.66], [0.44, 0.66], [0.42, 0.54], [0.52, 0.52]], 16), C.GD, 2.4);
  R(0.42, 0.44, 0.04, C.GL);
  spark(g, 0.7, 0.32 + (f % 2 ? 0.03 : 0), 0.06, C.VL);
}

export function addC12bArt(ART) {
  // 色がえ（今の 絵。新しい 絵では ない）。大きさを かえる 物は size だけ かえる（かき方は わりあい なので そのまま）
  const re = (base, tint, k = 1) => (ART[base] ? { ...ART[base], ...(k !== 1 ? { size: ART[base].size.map((v) => Math.round(v * k)) } : {}), tint } : null);
  const set = (id, v) => { if (v) ART[id] = v; };
  set('c12b_jelly', re('mirror_jelly', { hueTo: 200, sat: 0.75, light: 1.05 }));
  set('c12b_squid', re('giant_squid', { hueTo: 260, sat: 0.55, light: 0.85 }, 0.5));
  set('c12b_merman', re('fish_pirate', { hueTo: 170, sat: 0.6, light: 0.9 }));
  set('c12b_conch', re('uzumaki_gai', { hueTo: 30, sat: 0.25, light: 1.2 }, 1.2));
  set('c12b_coral', re('coral_golem', { hueTo: 300, sat: 0.12, light: 1.3 }));
  set('c12b_siren', re('foam_siren', { hueTo: 280, sat: 0.6, light: 0.95 }));
  // うつぼ 2ひき（ふつう・おこった すがた）
  ART.c12b_nururi = { size: [84, 80], pal: pal(EEL_N), draw: (g, f) => eel(g, f, EEL_N, false) };
  ART.c12b_nyururi = { size: [84, 80], pal: pal(EEL_Y), draw: (g, f) => eel(g, f, EEL_Y, false) };
  ART.c12b_nururi_mad = { size: [84, 80], pal: pal(MAD(EEL_N)), draw: (g, f) => eel(g, f, MAD(EEL_N), true) };
  ART.c12b_nyururi_mad = { size: [84, 80], pal: pal(MAD(EEL_Y)), draw: (g, f) => eel(g, f, MAD(EEL_Y), true) };
  // ボス（2倍の こまかさ。monsters-c12b.js の artScale 0.5。台本の showMon でも 大きく）
  ART.c12b_uzura = { size: [176, 208], npc: 0.6, pal: pal(UZ), draw: uzura };
  ART.c12b_uzura_big = { size: [240, 240], npc: 0.6, pal: pal(UZ), draw: uzuraBig };
  ART.c12b_necklace = { size: [64, 64], npc: 0.6, pal: pal(NK), draw: necklace };
}
