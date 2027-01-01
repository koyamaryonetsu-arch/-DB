// プレイヤー（人）の ドットえ（できあがりの こまかさで ちょくせつ かく）
// みため（体・かみがた・かみの色・はだ・目もと）と、しょくぎょう・そうび（ぶき・よろい・たて・かぶと）から かく
//   heroImage(look, job, equip, dir, frame, res) → { w, h, res, rgba }
// res 8: 128×168（こまかい 絵）  res 4: 64×84（粗い 絵。res 8 を 半分に ちぢめた 物）
import { HeroCanvas, mat, ramp, TH, mixC, rgbaCanvas, halve } from './hero-raster.js';
import { faceFront, faceSide, faceMarks, faceOver } from './hero-face.js';
import { drawHair } from './hero-hair.js';
import { outfitOf, jobBody, wearsJob, drawTorsoFront, drawTorsoBack, drawTorsoSide, drawSkirt, drawCape, drawPauldron, drawBelt, drawNeckwear, drawPack, drawApron, drawWings, drawTail, drawCollar } from './hero-outfit.js';
import { drawAura } from './hero-aura.js';
// 第26回の 職業（羽織・こうら・ネコ型ロボットの おなか・もちもの・かおの しるし）
import { R26_HAIR, R26_SKIN, drawR26, face26, drawProp26 } from './hero-r26.js';
// 第29回の るろうに剣士の 道の 赤毛
import { R29_HAIR } from './hero-r29.js';
// 第33回の 職業の かみの いろと、手ぶくろの れん金の 円
import { R33_HAIR, handMark33 } from './hero-r33.js';
// 第40回の 職業の かみの いろと、両手の 竜の紋章
import { R40_HAIR, handMark40 } from './hero-r40.js';
// 第41回 B の 職業の かみの いろ（白っぽい 金）
import { R41B_HAIR } from './hero-r41b.js';
// 第43回の ももの姫・おてんば姫・ピーチの 金の かみ
import { R43J_HAIR } from './hero-r43j.js';
// 第66回 E2: さいきくすおの ピンクの かみ（hero-r66e2.js）
import { R66E2_HAIR } from './hero-r66e2.js';
// 第79回: 幻の職業の かみの いろと 両手の 光（hero-r79.js）
import { R79_HAIR, handMark79 } from './hero-r79.js';
// 第82回 A: 犬夜叉の 系統の 銀色の かみ（hero-r82a.js）
import { R82A_HAIR } from './hero-r82a.js';
// 第83回 B班: ぬ〜べ〜の 系統の 左手の 手ぶくろ（hero-r83b.js）
import { handMark83 } from './hero-r83b.js';
// 第85回 B班: 烈火の炎の 系統の 右うでの こて（伝説は 竜の 印。hero-r85b.js）
import { koteMark85 } from './hero-r85b.js';
// 第86回 A班: 竜神の剣士の 左右の こて（右 ＝ 赤い 炎・左 ＝ 青い 雷。hero-r86a.js）
import { koteMark86 } from './hero-r86a.js';
import { weaponOf, shieldOf, headOf, drawWeapon, drawShield, drawHeadgear, isLongSide, backHand, restAngle } from './hero-gear.js';
// なめらかな うごき（見本。7つめの 引数 motion を わたした ときだけ）
import { MotionCanvas, startMotion, marginOf, MARGIN } from './hero-motion.js';
// こまかい 部品（res 8 の とき。登録された 部品だけ さしかえる。hero-fine.js）
import { FineCanvas, FINE_RES, fineKit } from './hero-fine.js';
import { regalHat } from './hero-fine-regal.js';
import { wornAcc } from './hero-fine-acc.js';
import { hatLook } from './hero-fine-gear-hats.js';
import { SHOWN_ACC } from '../../shared/look-equip.js';
import { lookIds, HCOL_BY_ID, TONE_BY_ID, CLOTH_COLORS } from '../../shared/data/looks.js';
import { STARTER_EQUIP } from '../../shared/stats.js';
import { wornId } from '../../shared/data/items.js';

// そうびの かきかた: 'ぶき,よろい,たて,あたま' の もじれつ か { weapon, armor, shield, head }（ない ときは しょくぎょうの はじめの そうび）
export function parseEquip(eq, job) {
  if (eq === undefined || eq === null) return { ...(STARTER_EQUIP[job] || {}) };
  if (typeof eq === 'string') {
    const [weapon, armor, shield, head, acc] = eq.split(',');
    return { weapon: weapon || null, armor: armor || null, shield: shield || null, head: head || null, ...(acc ? { acc } : {}) };
  }
  return eq;
}

// からだの よこはば・あたまの 大きさ
// （ほかの 人の え（32×42）と ならんでも 見おとり しない 大きさ。あたまが 大きい ほど 顔も よく 見える）
const BODY_SX = 1.2;
const LONG_HAIR = new Set(['long', 'hime', 'wavy', 'twin']);
const HEAD_S = 1.25;
const HEAD_Y = 13.9;

// ───────────── ポーズ ─────────────
// まえ（down）・うしろ（up）: arms[0] = がめんの ひだり、arms[1] = がめんの みぎ
// よこ: facing -1（ひだりむき）/ 1（みぎむき）。arms[0]・legs[0] = おく、[1] = てまえ
export function pose(dir, f, fem) {
  if (dir === 'left' || dir === 'right') return poseSide(f, fem, dir === 'left' ? -1 : 1);
  const back = dir === 'up';
  const sw = f === 0 ? 1 : -1;
  const shW = fem ? 5.1 : 5.7;
  const legX = fem ? 2.2 : 2.4;
  const P = {
    dir, f, fem, side: false, back, facing: 0,
    head: { x: 16, y: HEAD_Y, rx: 7.2, ry: 7.0 },
    shY: 21.2, waistY: 28.6, hipY: 31.4, cx: 16, shW, legX,
    X: (dx) => 16 + dx,
  };
  P.legs = [-1, 1].map((s) => {
    const up = s * sw > 0 ? 0.8 : 0;
    const x = 16 + s * legX;
    return { s, near: true, hip: [x, 30.4], knee: [x + s * 0.12, 34.9 - up * 0.55], ankle: [x + s * 0.08, 38.5 - up], foot: [x + s * 0.2, 39.5 - up], up };
  });
  P.arms = [-1, 1].map((s) => {
    const fw = s * sw > 0 ? -1 : 1; // -1: まえに ふる
    const sx = 16 + s * (shW - 0.15);
    return {
      s, near: true,
      sh: [sx, 22.7],
      el: [sx + s * 0.95, 26.2 + fw * 0.1],
      wr: [sx + s * 1.15, 28.9 + fw * 0.35],
      hand: [sx + s * 1.2, 29.9 + fw * 0.4],
      right: back ? s > 0 : s < 0,
    };
  });
  // ぶきを もつ ては すこし うちがわ（ももの まえ）に。大きな ぶきも えの なかに おさまる
  P.carry = (a) => {
    a.wr = [a.sh[0] + a.s * 0.75, a.wr[1]];
    a.hand = [a.sh[0] + a.s * 0.55, a.hand[1] - 0.2];
  };
  return P;
}

function poseSide(f, fem, facing) {
  const X = (dx) => 16 + dx * facing; // dx: まえ（むいている ほう）が ＋
  const bob = f === 1 ? -0.5 : 0;
  const P = {
    dir: facing < 0 ? 'left' : 'right', f, fem, side: true, back: false, facing,
    head: { x: X(0.4), y: HEAD_Y + bob, rx: 7.0, ry: 7.0 },
    shY: 21.3 + bob, waistY: 28.6 + bob, hipY: 31.4 + bob, cx: X(-0.1), bob, X,
  };
  P.legs = f === 0
    ? [{ near: false, hip: [X(-0.5), 30.4 + bob], knee: [X(-2.2), 34.7], ankle: [X(-3.5), 38.4], foot: [X(-3.1), 39.6], up: 0 },
      { near: true, hip: [X(0.5), 30.4 + bob], knee: [X(1.9), 34.8], ankle: [X(2.8), 38.6], foot: [X(3.4), 39.7], up: 0 }]
    : [{ near: false, hip: [X(-0.3), 30.4 + bob], knee: [X(0.5), 34.5 + bob], ankle: [X(-1.2), 37.6 + bob], foot: [X(-0.8), 38.7 + bob], up: 1 },
      { near: true, hip: [X(0.3), 30.4 + bob], knee: [X(0.7), 34.7 + bob], ankle: [X(0.3), 38.6], foot: [X(0.9), 39.7], up: 0 }];
  const sw = f === 0 ? 1 : 0.25;
  P.arms = [
    { near: false, sh: [X(-0.2), 22.7 + bob], el: [X(1.2 * sw - 0.1), 26.3 + bob], wr: [X(2.1 * sw + 0.1), 28.9 + bob], hand: [X(2.4 * sw + 0.2), 29.8 + bob] },
    { near: true, sh: [X(-0.3), 22.7 + bob], el: [X(-1.1 * sw - 0.3), 26.3 + bob], wr: [X(-1.8 * sw - 0.3), 28.9 + bob], hand: [X(-2.0 * sw - 0.35), 29.8 + bob] },
  ];
  // ひだりむき: おく = 右手。みぎむき: おく = 左手
  for (const a of P.arms) a.right = facing < 0 ? !a.near : a.near;
  P.carry = (a, long) => {
    // ぶきを もつ うでは まえに かまえる（からだの まえを よこぎらない。ながい ぶきは もっと まえ）
    const r = long ? 1.25 : 1;
    a.el = [X(1.5 * r), 26.0 + bob];
    a.wr = [X(3.2 * r), 28.0 + bob];
    a.hand = [X(3.7 * r), 28.6 + bob];
  };
  return P;
}

// ───────────── いろ ─────────────
export const SKIN_RAMPS = {
  fair: ['#c98576', '#eab097', '#fbdcc6', '#fff1e4'],
  light: ['#c27e64', '#e6aa86', '#f7d4ae', '#fff0d6'],
  tan: ['#975a3e', '#c7895c', '#e0ae80', '#f5cfa2'],
  brown: ['#683a26', '#8e5636', '#b27a50', '#d29c6c'],
  deep: ['#3e2219', '#5c3424', '#7e4a32', '#a0663f'],
};
// め の いろ（かみの色に あわせる）
const IRIS = {
  black: '#4a3a7a', brown: '#7a4a26', blonde: '#3a72c4', red: '#a83a2a', blue: '#2a58c4', silver: '#5a78b8', pink: '#c03a76', green: '#2a7a4a',
  darkbrown: '#5a3420', tea: '#8a5a2a', honey: '#a86a18', orange: '#b8501c', auburn: '#8a2e1e', wine: '#8a1e3a', lavender: '#6a50b0',
  purple: '#5a2a9a', navy: '#24387a', aqua: '#1e7a96', mint: '#2a8a6a', gray: '#4a4a6a', white: '#4a6ab8',
};
function hairRamp(hc) {
  const base = HCOL_BY_ID.get(hc)?.hex || '#6b4226';
  if (hc === 'black') return ['#110c18', '#1e1626', '#2d2330', '#4a3e5e', '#7a6e96'];
  if (hc === 'white') return ['#8a86a4', '#c4c0d8', '#f0eef6', '#ffffff', '#ffffff'];
  if (hc === 'silver') return ['#6a6a88', '#a4a4be', '#d4d4e6', '#eeeef8', '#ffffff'];
  if (hc === 'gray') return ['#3a3848', '#5e5c70', '#86849a', '#acaabe', '#dad8e6'];
  if (hc === 'darkbrown') return ['#1c0e0a', '#2e1a12', '#45291d', '#6a4430', '#a07a5a'];
  return ramp(base, 5, { dark: 1.05 });
}

// ───────────── からだの パーツ ─────────────
// うで・あしに そった 線（ジャージの 2本線・ネオンの 線）。out: そとがわの むき（よこむきは 0 で まんなかに）
// path: [かた・ひじ・…]、clip: その パーツの うえ だけ
function sideLines(cv, path, out, n, r, m, clip) {
  for (let j = 0; j < n; j++) {
    const off = out ? out * (r * 0.62 - j * 0.58) : (j - (n - 1) / 2) * 0.62;
    const pts = path.map((p, i) => {
      const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
      // ほうせん（よこむきの ときは どちらでも よい。まえ・うしろは x が そとがわの むき）
      let nx = dy / l, ny = -dx / l;
      if (out && Math.sign(nx || 1) !== Math.sign(out)) { nx = -nx; ny = -ny; }
      const k = out ? Math.abs(off) : off;
      return [p[0] + nx * k, p[1] + ny * k];
    });
    cv.part({ ol: 'none', clip });
    cv.stroke(pts, 0.2, m, { n: [0, 0] });
  }
}

function legShape(cv, L, P, O) {
  const fem = P.fem;
  const t0 = (fem ? 1.85 : 2.05) * (O.legW || 1), t1 = (fem ? 1.5 : 1.7) * (O.legW || 1), t2 = fem ? 1.25 : 1.4;
  if (O.shorts) {
    // 半ズボン: あしは はだ、ももの うえだけ ズボン（すこし ひろがる）
    const f = O.shorts;
    const mid = [L.hip[0] + (L.knee[0] - L.hip[0]) * f, L.hip[1] + (L.knee[1] - L.hip[1]) * f];
    cv.cap(L.hip[0], L.hip[1], t0 * 0.92, L.knee[0], L.knee[1], t1 * 0.88, O.skin);
    cv.cap(L.knee[0], L.knee[1], t1 * 0.88, L.ankle[0], L.ankle[1], t2 * 0.95, O.skin);
    cv.part({ ol: 'soft' });
    cv.cap(L.hip[0], L.hip[1], t0 * 1.08, mid[0], mid[1], (t0 + (t1 - t0) * f) * 1.2, O.pants, { cap1: false });
    if (O.shortsCuff) {
      // すその おりかえし（ゴム人間の 半ズボン）
      const g = f - 0.2;
      const top = [L.hip[0] + (L.knee[0] - L.hip[0]) * g, L.hip[1] + (L.knee[1] - L.hip[1]) * g];
      const w = (t0 + (t1 - t0) * f) * 1.24;
      cv.part({ ol: 'soft' });
      cv.cap(top[0], top[1], w * 0.97, mid[0], mid[1] + 0.15, w, O.shortsCuff, { cap: false, n: [0, -0.15] });
    }
    return;
  }
  const lid = cv.cur;
  const tx = O.pantsTex ? O.pantsTex(cv.k) : null;
  cv.cap(L.hip[0], L.hip[1], t0, L.knee[0], L.knee[1], t1, O.pants, { tex: tx });
  cv.cap(L.knee[0], L.knee[1], t1, L.ankle[0], L.ankle[1], t2 * (O.ankleW ?? O.legW ?? 1), O.pants, { tex: tx });
  if (O.pantsLines) sideLines(cv, [L.hip, L.knee, L.ankle], P.side ? 0 : L.s, O.pantsLines.n, t1, O.pantsLines.m, lid);
  if (O.anklet) {
    // あしくびの 金の わ（はかい神。だぼっと した ズボンを しぼる）
    const p = (t) => [L.knee[0] + (L.ankle[0] - L.knee[0]) * t, L.knee[1] + (L.ankle[1] - L.knee[1]) * t];
    cv.part({ ol: 'soft' });
    cv.cap(...p(0.72), t2 * (O.ankleW ?? 1) * 1.12, ...p(0.94), t2 * (O.ankleW ?? 1) * 1.12, O.anklet, { cap: false, n: [0, -0.1] });
  }
  if (O.pantsBand) {
    // ひかる おび（消防士の ズボン）
    const a = 0.14, c = 0.3;
    const p = (t) => [L.knee[0] + (L.ankle[0] - L.knee[0]) * t, L.knee[1] + (L.ankle[1] - L.knee[1]) * t];
    cv.part({ ol: 'none', clip: cv.cur });
    cv.cap(...p(a), t1 * 1.1, ...p(c), t2 * 1.1, O.pantsBand, { cap: false, n: [0, -0.1] });
  }
}

function bootShape(cv, L, P, O) {
  const B = O.boots;
  const [fx, fy] = L.foot;
  const fem = P.fem;
  // ブーツの つつ（ひざ まで など）。shaft: くつした（くつと ちがう 色）
  if (B.h > 0) {
    cv.part({ ol: 'soft' });
    const top = [L.ankle[0] + (L.knee[0] - L.ankle[0]) * B.h, L.ankle[1] + (L.knee[1] - L.ankle[1]) * B.h];
    const sock = B.shaft ? 0.9 : 1;
    cv.cap(top[0], top[1], (fem ? 1.55 : 1.75) * (B.wide || 1) * sock, L.ankle[0], L.ankle[1], (fem ? 1.35 : 1.5) * (B.wide || 1) * sock, B.shaft || B.m, { cap0: false });
    if (B.cuff) {
      cv.part({ ol: 'soft' });
      cv.cap(top[0], top[1] - 0.15, (fem ? 1.68 : 1.88) * (B.wide || 1), top[0], top[1] + 0.75, (fem ? 1.62 : 1.82) * (B.wide || 1), B.cuff, { n: [0, -0.2], cap: false });
    }
  }
  cv.group?.('foot', L);
  cv.part({ ol: 'soft' });
  if (B.sandal === 'strap') {
    // サンダル（そこ・はだの あし・こうの ひも）
    if (P.side) {
      const d = P.facing;
      cv.poly([[fx - d * 1.9, fy + 0.0], [fx + d * 2.3, fy + 0.0], [fx + d * 2.4, fy + 0.75], [fx - d * 2.0, fy + 0.75]], B.m, { cx: 0.5, cy: 0.6 });
      cv.part({ ol: 'soft' });
      cv.poly([[fx - d * 1.5, fy - 1.5], [fx + d * 0.4, fy - 1.6], [fx + d * 1.9, fy - 0.6], [fx + d * 2.1, fy + 0.1], [fx - d * 1.6, fy + 0.1]], O.skin, { cx: 0.5, cy: 0.8 });
      cv.part({ ol: 'soft' });
      cv.poly([[fx - d * 0.1, fy - 1.6], [fx + d * 0.8, fy - 1.3], [fx + d * 1.2, fy - 0.4], [fx + d * 0.3, fy - 0.5]], B.strap, { cx: 0.5 });
    } else {
      cv.ell(fx, fy + 0.4, fem ? 1.75 : 1.95, 0.62, B.m, { bulge: 0.6 });
      cv.part({ ol: 'soft' });
      cv.ell(fx, fy - 0.25, fem ? 1.4 : 1.55, 0.95, O.skin, { bulge: 0.85 });
      cv.part({ ol: 'soft' });
      cv.ell(fx, fy - 0.5, fem ? 1.2 : 1.35, 0.42, B.strap, { bulge: 0.6 });
    }
    return;
  }
  if (P.side) {
    const d = P.facing;
    cv.poly([[fx - d * 1.7, fy - 1.7], [fx + d * 0.5, fy - 1.8], [fx + d * 2.1, fy - 0.7], [fx + d * 2.3, fy + 0.6], [fx - d * 1.9, fy + 0.6]], B.m, { cx: 0.5, cy: 0.8 });
  } else {
    cv.ell(fx, fy - 0.2, fem ? 1.7 : 1.9, 1.2, B.m, { bulge: 0.9 });
  }
  // つまさき（ちがう 色）・こうの おび（スリッパ）
  const fid = cv.cur;
  if (B.toe) {
    cv.part({ ol: 'soft', clip: fid });
    if (P.side) cv.poly([[fx + P.facing * 0.9, fy - 1.6], [fx + P.facing * 3.0, fy - 1.6], [fx + P.facing * 3.0, fy + 1.0], [fx + P.facing * 0.7, fy + 1.0]], B.toe, { cx: 0.5, cy: 0.6 });
    else cv.ell(fx, fy + 0.45, fem ? 1.7 : 1.9, 0.8, B.toe, { bulge: 0.7 });
  }
  if (B.band) {
    cv.part({ ol: 'soft' });
    if (P.side) cv.poly([[fx - P.facing * 0.3, fy - 1.85], [fx + P.facing * 0.9, fy - 1.7], [fx + P.facing * 1.5, fy - 0.6], [fx - P.facing * 0.2, fy - 0.7]], B.band, { cx: 0.5 });
    else cv.ell(fx, fy - 0.55, fem ? 1.5 : 1.7, 0.6, B.band, { bulge: 0.6 });
  }
}

function armShape(cv, A, P, O, { hand = true, sleeveOnly = false } = {}) {
  const fem = P.fem;
  // armW: きんにくの ふとい うで（筋肉ニンニク）
  const aw = O.armW || 1;
  const r0 = (fem ? 1.5 : 1.7) * aw, r1 = (fem ? 1.32 : 1.5) * aw, r2 = (fem ? 1.15 : 1.3) * (1 + (aw - 1) * 0.6);
  // sleeveR: 右うでだけ ちがう そで（はがねの れん金術師の 機械の うで）
  const S = (A.right && O.sleeveR) || O.sleeve;
  const wide = S.wide || 1;
  const sid = cv.cur;
  // そでの もよう（チェック・ラメ。はだの ところには つけない）
  const tx = S.tex ? S.tex(cv.k) : null;
  cv.cap(A.sh[0], A.sh[1], r0 * (S.puff || 1), A.el[0], A.el[1], r1 * Math.min(wide, 1.15), S.upper, { tex: tx });
  if (sleeveOnly) {
    // うしろむきで まえに かまえた うで: ひじから さきは からだの むこう。二のうでの かざりだけ かく
    const at = (t) => [A.sh[0] + (A.el[0] - A.sh[0]) * t, A.sh[1] + (A.el[1] - A.sh[1]) * t];
    if (S.lines) sideLines(cv, [A.sh, A.el], A.s, S.lineN || 1, r1, S.lines, sid);
    if (S.rings) { cv.part({ ol: 'soft' }); cv.cap(...at(0.4), r0 * 1.1, ...at(0.62), r1 * 1.12, S.rings, { cap: false, n: [0, -0.1] }); }
    if (S.armband && !A.right) { cv.part({ ol: 'soft' }); cv.cap(...at(0.38), r0 * 1.06, ...at(0.72), r1 * 1.08, S.armband, { cap: false }); }
    return;
  }
  cv.cap(A.el[0], A.el[1], r1 * Math.min(wide, 1.2), A.wr[0], A.wr[1], r2 * wide, S.lower, { tex: S.lower === S.upper ? tx : null });
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  // ライン（ジャージ・ネオン・ユニフォーム）: そでぐちの てまえまで
  if (S.lines) sideLines(cv, [A.sh, A.el, lerp(A.el, A.wr, 0.66)], P.side ? 0 : A.s, S.lineN || 1, r1, S.lines, sid);
  if (S.cuff) {
    cv.part({ ol: 'soft' });
    const cw = S.cuffW || 1.12;
    const cx = A.el[0] + (A.wr[0] - A.el[0]) * 0.72, cy = A.el[1] + (A.wr[1] - A.el[1]) * 0.72;
    cv.cap(cx, cy, r2 * wide * cw, A.wr[0], A.wr[1], r2 * wide * (cw + 0.03), S.cuff, { cap1: false });
  }
  // まくった そで（ひじの すぐ したに ぬのの わ。ブラックきぎょうの星）
  if (S.roll) {
    cv.part({ ol: 'soft' });
    cv.cap(...lerp(A.el, A.wr, -0.04), r1 * 1.17, ...lerp(A.el, A.wr, 0.28), r2 * 1.2, S.roll, { cap: false, n: [0, -0.15] });
  }
  // 金の うでわ（にのうで。はかい神）
  if (S.rings) {
    cv.part({ ol: 'soft' });
    cv.cap(...lerp(A.sh, A.el, 0.4), r0 * 1.1, ...lerp(A.sh, A.el, 0.62), r1 * 1.12, S.rings, { cap: false, n: [0, -0.1] });
  }
  // ほうたい（中二病の 右うで: ひじから てくびまで まいて、はしが たれる）
  if (S.bandage && A.right) {
    for (let j = 0; j < 5; j++) {
      const t0 = 0.08 + j * 0.19;
      cv.part({ ol: 'soft' });
      cv.cap(...lerp(A.el, A.wr, t0), r2 * 1.16, ...lerp(A.el, A.wr, Math.min(1.04, t0 + 0.16)), r2 * 1.2, S.bandage, { cap: false, n: [-0.25, -0.1 + (j % 2) * 0.2] });
    }
    cv.part({ ol: 'soft' });
    const sw = P.f === 0 ? 0.25 : -0.25;
    cv.lock(lerp(A.el, A.wr, 0.9), [A.wr[0] + (P.side ? -P.facing * 0.9 : (A.s || 1) * 0.9) + sw, A.wr[1] + 1.2], [A.wr[0] + (P.side ? -P.facing * 1.1 : (A.s || 1) * 1.3), A.wr[1] + 2.6], 0.36, 0.22, S.bandage);
  }
  // ひかる おび（そでの まんなか）・うでしょう（ひだりうでの 上）
  if (S.band) {
    cv.part({ ol: 'none' });
    cv.cap(...lerp(A.el, A.wr, 0.3), r1 * 1.08, ...lerp(A.el, A.wr, 0.48), r2 * 1.1, S.band, { cap: false, n: [0, -0.1] });
  }
  if (S.armband && !A.right) {
    cv.part({ ol: 'soft' });
    cv.cap(...lerp(A.sh, A.el, 0.38), r0 * 1.06, ...lerp(A.sh, A.el, 0.72), r1 * 1.08, S.armband, { cap: false });
  }
  if (hand) handShape(cv, A, P, O);
}

function handShape(cv, A, P, O) {
  cv.part({ ol: 'soft' });
  const r = (P.fem ? 1.22 : 1.38) * (1 + ((O.armW || 1) - 1) * 0.4);
  cv.ell(A.hand[0], A.hand[1], r, r * 1.05, O.glove || O.skin, { bulge: 0.85 });
  handMarks(cv, A, P, O);
  if (O.fingerless) {
    // ゆびの ない 手ぶくろ（ゆびさきは はだ）
    cv.part({ ol: 'soft', clip: cv.cur });
    cv.ell(A.hand[0], A.hand[1] + r * 0.72, r * 0.95, r * 0.5, O.skin, { bulge: 0.8 });
  }
}
// 手の しるし（れん金の 円・竜の紋章・こて など）
function handMarks(cv, A, P, O) {
  if (O.handMark) handMark33(cv, A, P, O);
  if (O.handCrest40) handMark40(cv, A, P, O);
  if (O.body?.hand79) handMark79(cv, A, P, O);
  if (O.body?.hand83) handMark83(cv, A, P, O);
  if (O.body?.kote85) koteMark85(cv, A, P, O);
  if (O.body?.kote86) koteMark86(cv, A, P, O);
}

function neckShape(cv, P, O) {
  cv.part({ ol: 'line' });
  const x = P.side ? P.X(-0.3) : 16;
  const w = P.fem ? 1.5 : 1.7;
  cv.rect(x - w, P.head.y + 5.4, w * 2, 3.4, O.skin, { cx: 0.6 });
}

function headPts(P) {
  const { x, y, rx, ry } = P.head;
  const pts = [];
  const chinK = P.fem ? 0.3 : 0.27;
  for (let i = 0; i < 44; i++) {
    const t = (i / 44) * Math.PI * 2;
    const c = Math.cos(t), s = Math.sin(t);
    const chin = s > 0 ? 1 - chinK * s * s : 1;
    pts.push([x + rx * c * chin, y + (s > 0 ? ry * 0.94 : ry) * s]);
  }
  return pts;
}

function headFront(cv, P, O) {
  const { x, y, rx, ry } = P.head;
  cv.part({ ol: 'soft' });
  for (const s of [-1, 1]) cv.ell(x + s * (rx - 0.15), y + 1.4, 1.15, 1.55, O.skin, { bulge: 0.7 });
  cv.part({ ol: 'line' });
  cv.poly(headPts(P), O.skin, { n: 'sphere', sph: [x - 0.7, y - 1.0, rx * 1.05, ry * 1.12], cx: 0.9 });
}

function headBack(cv, P, O) {
  const { x, y, rx, ry } = P.head;
  cv.part({ ol: 'line' });
  cv.poly(headPts(P), O.skin, { n: 'sphere', sph: [x - 0.7, y - 1.0, rx * 1.05, ry * 1.12], cx: 0.9 });
  cv.part({ ol: 'soft' });
  for (const s of [-1, 1]) cv.ell(x + s * (rx - 0.1), y + 1.5, 1.1, 1.5, O.skin, { bulge: 0.6 });
}

function headSide(cv, P, O) {
  const { x, y, rx, ry } = P.head;
  const X = (u) => x + u * P.facing; // u: かおの ほう ＋
  cv.part({ ol: 'line' });
  const back = [];
  for (let i = 0; i <= 26; i++) {
    const t = -Math.PI / 2 - (i / 26) * Math.PI * 1.0; // うえ → うしろ → した
    back.push([X(Math.cos(t) * rx), y + Math.sin(t) * ry]);
  }
  const fem = P.fem;
  const nose = fem ? 0.45 : 0.6;
  const prof = [[X(-2.4), y + 5.8], [X(1.4), y + 6.8], [X(rx - 2.9), y + 6.8], [X(rx - 1.4), y + 6.1], [X(rx - 0.5), y + 5.1], [X(rx - 0.1), y + 4.3], [X(rx + 0.2), y + 3.6], [X(rx + 0.05), y + 3.0], [X(rx + nose), y + 2.5], [X(rx + 0.2), y + 1.6], [X(rx + 0.15), y + 0.4], [X(rx - 0.15), y - 1.2], [X(rx - 0.5), y - 2.6]];
  const top = [];
  for (let i = 0; i <= 10; i++) {
    const t = -Math.PI * 0.18 - (i / 10) * Math.PI * 0.32;
    top.push([X(Math.cos(t) * rx), y + Math.sin(t) * ry]);
  }
  // ひたい → あたまの てっぺん → うしろ → あご → ひたい（ひとふでで）
  cv.poly([...top, ...back.slice(1), ...prof], O.skin, { n: 'sphere', sph: [X(0.4), y - 1.0, rx * 1.1, ry * 1.15], cx: 0.9 });
  cv.part({ ol: 'soft' });
  cv.ell(X(-1.2), y + 1.5, 1.2, 1.6, O.skin, { bulge: 0.55 });
  cv.crease([[X(-1.0), y + 0.8], [X(-1.4), y + 1.6], [X(-1.0), y + 2.4]], 0.25, -0.5, { parts: [cv.cur] });
}

// 職業で かわる かみの いろ（スーパーサイヤ人の 金・ニカの しろ）。まゆも おなじ いろ
const JOB_HAIR_RAMP = {
  ssgold: ['#9a5410', '#e0961a', '#ffd034', '#fff07a', '#fffbd8'],
  nikawhite: ['#9e9aba', '#d2d0e4', '#f6f5fb', '#ffffff', '#ffffff'],
  // 最強のおかんの むらさきに そめた パーマ
  obapurple: ['#2e1638', '#5a2c6c', '#8a52a0', '#b886cc', '#e4c8f0'],
};
Object.assign(JOB_HAIR_RAMP, R26_HAIR, R29_HAIR, R33_HAIR, R40_HAIR);
Object.assign(JOB_HAIR_RAMP, R41B_HAIR);
Object.assign(JOB_HAIR_RAMP, R43J_HAIR);
Object.assign(JOB_HAIR_RAMP, R66E2_HAIR);
Object.assign(JOB_HAIR_RAMP, R79_HAIR);
Object.assign(JOB_HAIR_RAMP, R82A_HAIR);
const jobHairMemo = new Map();
function jobHair(id) {
  let v = jobHairMemo.get(id);
  if (!v) {
    const hr = JOB_HAIR_RAMP[id];
    v = { hair: mat({ r: hr, th: TH.hair, ln: mixC(hr[0], '#1b1330', 0.5) }), brow: mixC(hr[1], '#21182c', 0.3) };
    jobHairMemo.set(id, v);
  }
  return v;
}

// ───────────── みための じゅんび ─────────────
const looksMemo = new Map();
function looksOf(look) {
  const L = lookIds(look);
  const key = `${L.body}|${L.style}|${L.hcol}|${L.tone}|${L.face}|${L.color}`;
  let v = looksMemo.get(key);
  if (!v) {
    v = makeLooks(L);
    if (looksMemo.size > 400) looksMemo.clear();
    looksMemo.set(key, v);
  }
  return v;
}
function makeLooks(L) {
  const tone = TONE_BY_ID.has(L.tone) ? L.tone : 'light';
  const skinR = SKIN_RAMPS[tone];
  const hr = hairRamp(L.hcol);
  return {
    ...L,
    skinR,
    skin: mat({ r: skinR, th: TH.skin, ln: mixC(skinR[0], '#2a1420', 0.45) }),
    skinBase: skinR[2], skinD: skinR[1],
    hair: mat({ r: hr, th: TH.hair, ln: mixC(hr[0], '#1b1330', 0.5) }),
    hairR: hr,
    stubble: mat({ r: [mixC(hr[0], skinR[1], 0.35), mixC(hr[1], skinR[2], 0.4), mixC(hr[2], skinR[2], 0.45), mixC(hr[3], skinR[3], 0.45)], th: TH.matte }),
    iris: IRIS[L.hcol] || '#4a6ab8',
    brow: mixC(hr[1], '#21182c', 0.35),
    cloth: CLOTH_COLORS[L.color] || CLOTH_COLORS[0],
  };
}

// 職業で かわる はだの いろ（カッパの 緑）。かおの いろも あわせる
const skinMemo = new Map();
function jobSkin(Lk, id) {
  const key = `${id}|${Lk.skinBase}`;
  let v = skinMemo.get(key);
  if (!v) {
    const r = R26_SKIN[id];
    v = { skinR: r, skin: mat({ r, th: TH.skin, ln: mixC(r[0], '#10220e', 0.45) }), skinBase: r[2], skinD: r[1] };
    skinMemo.set(key, v);
  }
  return { ...Lk, ...v };
}

// あたまの かぶりもののうち、ぬのや リボンで ゆれる もの（motion の とき）
const SOFT_HAT = new Set(['headband', 'wizard', 'ribbon', 'fruitbow', 'bandana', 'veil', 'hood', 'towel']);
// ぶきの 大きさの ちぢめかた（hero-gear.js の fitScale）を、いつもの 32×42 の えで さきに おぼえさせる。
// motion の えは よはくが 広いので、そのまま はかると ちがう 大きさが のこって しまう
const warmed = new Set();
function warmFit(cv, P0, A0, W, phase) {
  const key = `${W.id}|${W.plus ? 1 : 0}|${P0.side ? P0.facing : P0.back ? 'b' : 'f'}|${A0.hand}|${cv.res}|${cv.T ? `${cv.T.sx},${cv.T.ax}` : ''}|${phase}|${P0.backHold ? 1 : 0}`;
  if (cv.fine?.weapon || warmed.has(key)) return; // こまかい 武器は fitScale が よはくの ぶんも 考えて はかる
  warmed.add(key);
  const c = new HeroCanvas(cv.res);
  c.T = cv.T;
  drawWeapon(c, P0, A0, W, phase);
}

const NO_KIT = {};
// ───────────── くみたて ─────────────
// res 8 は こまかい 部品（hero-fine.js）。motion.expr: 表情（hero-fine-face.js の EXPRESSIONS。res 8 だけ）
// motion: { act, t, blink }（hero-motion.js）。ない ときは これまでと まったく おなじ 絵
// room: 止まった 絵（res 8）の まわりの よはく（hero-motion.js の MARGIN）。背の 高い 髪・ぼうしが 切れない
// wear: { cv } … 着る物だけを かく（人・ぶき・ぼうしは かかない。よろいの 札の 絵 gear-icon-paint.js）
// res 4（粗い 絵）も、こまかい 絵（res 8）を かいて から 半分に ちぢめる（hero-raster.js の halve）: 同じ 装備は、どちらでも 同じ 色・同じ 形
export function paintHero(look, job, equip, dir, f, res = 4, motion = null, room = null, wear = null) {
  const coarse = res * 2 === FINE_RES;
  if (coarse) res = FINE_RES;
  const fine = res === FINE_RES;
  const cv = wear ? wear.cv : fine ? new FineCanvas(motion ? marginOf(motion.act) : room || undefined) : motion ? new MotionCanvas(res, marginOf(motion.act)) : new HeroCanvas(res);
  const JB0 = jobBody(job);
  const Lk = JB0?.skin && R26_SKIN[JB0.skin] ? jobSkin(looksOf(look), JB0.skin) : looksOf(look);
  const fem = Lk.body === 1;
  const mo = motion ? startMotion(motion, dir, fem, res, pose) : null;
  const P = mo ? mo.P : pose(dir, f, fem);
  const G = mo ? (g, A, L) => mo.group(cv, g, A, L) : () => {};
  if (mo) cv.group = G;
  const e0 = parseEquip(equip, job);
  const eq = { ...e0, weapon: wornId(e0.weapon), armor: wornId(e0.armor), shield: wornId(e0.shield), head: wornId(e0.head) }; // 第145回: 写しの 品は もとの 品の 絵
  const O = outfitOf(Lk, job, eq.armor, fem);
  O.skin = Lk.skin;
  O.glove = O.glove || null;
  const W = weaponOf(eq.weapon, job);
  const SH = shieldOf(eq.shield);
  const HD = (fine && regalHat(job, eq)) || headOf(eq.head, job, eq.armor, O);
  const hat = HD ? HD.hides : null;
  const H = {
    x: P.head.x, y: P.head.y, rx: P.head.rx, ry: P.head.ry, k: cv.k,
    facing: P.facing || 1, facing0: P.side ? P.facing : 1, side: P.side,
    X: P.side ? (u) => P.head.x + u * P.facing : (u) => P.head.x + u,
  };
  // 職業の からだの とくちょう（スーパーサイヤ人・ニカの かみ・目の いろ・まゆ・わらい顔・眼帯・きず）
  let B = O.body || null;
  const JH = B?.hcol ? jobHair(B.hcol) : null;
  // かみを ぜんぶ かくす ぼうし（ネコ型ロボットの フード・はなかっぱの 花）は かみを かかない
  const hairStyle = HD?.hides === 'all' ? 'none' : B?.hair || Lk.style;
  const hairM = JH ? JH.hair : Lk.hair;
  const hairO = { hat, stubble: Lk.stubble, tie: O.tie || '#e04a6a' };
  const faceO = { face: Lk.face, fem, iris: B?.iris || Lk.iris, skinBase: Lk.skinBase, skinD: Lk.skinD, browCol: B?.noBrow ? null : JH ? JH.brow : Lk.brow, grin: !!B?.grin, tired: !!B?.tired, fire: !!B?.fire, blink: mo ? mo.blink : 0 };
  // こまかい 部品（K.xx が あれば それを、なければ 今の 部品を かく）
  const K = fine ? fineKit(cv, { Lk, B, O, HD, fem, hairStyle, hairM, hairO, faceO, W, SH, expr: motion?.expr, mo, job, eq, worn: wearsJob(eq.armor), ownHat: !eq.head && wearsJob(eq.armor) }) : NO_KIT;
  if (K.body) B = K.body;
  const HL = fine && SHOWN_ACC.has(e0.acc) && !wear ? hatLook(eq.head) || { type: HD?.kind, hides: HD?.kind === 'regal' && !K.hat ? null : hat } : null;
  const AC = HL && wornAcc(cv, { acc: e0.acc, O, B, hides: HL.hides, hatType: HL.type, style: hairStyle }); // 体に 見える アクセサリー
  const dressed = (draw) => { const from = cv.parts.length; torso(draw); deco('over'); if (AC?.body) AC.body(P, from, G); };
  const hatted = HD || K.hat;
  const deco = (where) => { if (K.deco) K.deco(P, where); else drawR26(cv, P, O, where); };
  const pauldron = (A) => { if (K.pauldron) K.pauldron(P, A); else drawPauldron(cv, P, A, O); };
  const wings = (where) => { if (K.wings) K.wings(P, where); else drawWings(cv, P, O, where); };
  const hands1 = (A, grip) => { if (K.hand) { K.hand(A, P, grip); if (K.marks) K.marks(A, P); else handMarks(cv, A, P, O); } else handShape(cv, A, P, O); };
  const hatG = () => (HD && SOFT_HAT.has(HD.kind) && (!K.hat || K.softHat) ? 'hat' : 'head');
  const armIn = (A, o) => { if (K.arm) K.arm(A, P, !!o.sleeveOnly); else { cv.part(); armShape(cv, A, P, O, { hand: false, ...o }); } };
  const cape = (where) => { if (K.cape) K.cape(P, where); else drawCape(cv, P, O, where); };
  const hair = (layer, v) => { if (K.hair) K.hair(H, layer, v); else drawHair(cv, H, layer, v, hairStyle, hairM, hairO); };
  const cardOr = (v) => { if (K.cardFace) K.cardFace(H, v); else face26(cv, H, B, v, 'over'); };
  const neckwear = () => { if (K.neckwear) K.neckwear(P); else drawNeckwear(cv, P, O); };
  const hatOn = (v) => { if (K.hat) K.hat(H, v); else drawHeadgear(cv, P, H, HD, v); };
  // かみの うえに かく もの（あせ・イヤリング）
  const over = B && (B.sweat || B.earring);
  const view = P.side ? 'side' : P.back ? 'back' : 'front';
  const weaponArm = P.arms.find((a) => a.right);
  const shieldArm = P.arms.find((a) => !a.right);
  if (mo && SH && SH.kind !== 'case') mo.keepShield(shieldArm);
  if (mo?.atk && W) mo.aim(restAngle(W, view));
  if ((W || mo?.atk) && P.carry) P.carry(weaponArm, isLongSide(W));
  // ぶき・盾は 止まった 手で かいて、手の うごきの ぶんだけ ずらす（P0・rest）。motion が ない ときは P・A の まま
  const P0 = mo ? mo.P0 : P;
  const rest = mo ? mo.restArm : (A) => A;
  const weapon = (A, phase) => {
    if (mo && (P.side || P.back) && K.weapon && !mo.reach) { cv.warp = null; cv.setOff(0, 0); mo.reach = drawWeapon(cv, P0, rest(A), W, 'reach') || []; }
    G('weapon', A);
    if (mo) warmFit(cv, P0, rest(A), W, phase);
    drawWeapon(cv, P0, rest(A), W, phase);
    G('torso');
  };
  const shield = (A) => { G('shield', A, SH); drawShield(cv, P0, rest(A), SH); G('torso'); };
  const prop = (A) => { G('weapon', A); if (K.prop) K.prop(P0, rest(A)); else drawProp26(cv, P0, rest(A), O); G('torso'); };

  // からだは よこに すこし ふとく、あたまは すこし 大きく（ほかの 人と ならんでも 小さく 見えないように）
  // ちびキャラ（はなかっぱ）: からだを あしもとに むかって ちぢめ、あたまを 大きく して したに ずらす
  const CH = O.chibi || null;
  const body = () => { if (CH) cv.xf(BODY_SX * (O.bodySX || 1), CH.sy, 16, 40); else cv.xf(BODY_SX * (O.bodySX || 1), 1, 16, 21); G('torso'); };
  const head = () => {
    cv.xf(HEAD_S * (CH ? CH.s : 1), HEAD_S * (CH ? CH.s : 1), H.x, H.y, CH ? CH.top : 3.4);
    if (CH) cv.T.ay += CH.dy;
    G('head');
  };
  const arm = (A) => {
    armIn(A, {});
    if (O.pauldron) pauldron(A);
    if (A === weaponArm && W) weapon(A, 'grip');
    else if (A === weaponArm && mo?.atk) { G('weapon', A); G('torso'); } // 何も 持たない 手の いち（ムチは 画面の がわで かく）
    if (A === shieldArm && !SH) prop(A);
    hands1(A, A === weaponArm && (!!W || !!mo?.atk));
    if (A === weaponArm && W) weapon(A, 'over');
    if (A === shieldArm && SH) shield(A);
  };
  const legs = (list) => {
    for (const L of list) { if (K.leg) K.leg(G, L, P); else { G('leg'); cv.part(); legShape(cv, L, P, O); bootShape(cv, L, P, O); } }
    G('torso');
  };
  const torso = (draw) => {
    if (K.torso) { K.torso(P, G); return; }
    if (O.skirt && !O.skirt.over) { G('skirt', null, O.skirt); drawSkirt(cv, P, O); G('torso'); }
    draw(cv, P, O);
    if (O.skirt?.over) { G('skirt', null, O.skirt); drawSkirt(cv, P, O); G('torso'); }
    if (O.apron) drawApron(cv, P, O);
    if (O.belt) drawBelt(cv, P, O);
  };
  const hands = () => {
    for (const A of P.arms) {
      if (A === weaponArm && W) weapon(A, 'grip');
      if (A === shieldArm && !SH) prop(A);
      hands1(A, A === weaponArm && !!W);
      if (A === weaponArm && W) weapon(A, 'over');
      if (A === shieldArm && SH) shield(A);
    }
  };

  // うしろむき: ぶき・盾・もちものを もつ 手は からだの まえ（むこうがわ）に ある。
  // だから、その うでの さき・手・もちものは いちばん はじめに かいて、からだ・うで・マント・かみで かくす
  const held = view !== 'back' ? [] : P.arms.filter((A) => (A === weaponArm ? W : SH || O.body?.prop));
  for (const A of held) {
    const fw = P.f === (A.s > 0 ? 0 : 1) ? -0.3 : 0.3; // あるくと すこし 上下
    // かばんは さげたまま（からだの よこ）
    if (A === shieldArm && SH?.kind === 'case') continue;
    const h = A === weaponArm ? backHand(W, A.s) : [16 + A.s * (SH ? 4.4 : 6.2), SH ? 27.8 : 27.0];
    const r = rest(A);
    r.hand = [h[0], h[1] + fw];
    r.el = [r.sh[0] + r.s * 0.75, 26.0 + fw * 0.4];
    r.wr = [r.el[0] + (r.hand[0] - r.el[0]) * 0.72, r.el[1] + (r.hand[1] - r.el[1]) * 0.72];
    if (mo) mo.hold(A, r, A === weaponArm);
  }
  P.backHold = view === 'back' && !!W;
  P.slim = !O.cape; // マントが ない: からだが ほそいので、盾を うちがわへ
  P.longHair = LONG_HAIR.has(hairStyle); // せなかの 長い 髪: 盾を そとがわへ（髪の よこから 見える）
  P0.backHold = P.backHold;
  P0.slim = P.slim;
  P0.longHair = P.longHair;
  const farHands = () => {
    for (const A of held) {
      armIn(A, {});
      if (A === weaponArm) weapon(A, 'grip');
      else if (!SH) prop(A);
      hands1(A, A === weaponArm);
      if (A === weaponArm) weapon(A, 'over');
      else if (SH) shield(A);
    }
  };

  if (wear) {
    body();
    if (O.wings) wings('behind');
    if (O.cape) cape('behind');
    legs(P.legs);
    torso(drawTorsoFront);
    deco('over');
    neckwear();
    for (const A of P.arms) armIn(A, {});
    for (const A of P.arms) if (O.pauldron) pauldron(A);
    if (O.usekh) drawCollar(cv, P, O);
    deco('neck');
    return { P, O, K, Lk };
  }
  if (view === 'front') {
    body();
    if (O.wings) wings('behind');
    if (O.tail) { G('cape'); drawTail(cv, P, O, 'behind'); G('torso'); }
    if (O.cape) { G('cape'); cape('behind'); G('torso'); }
    if (O.pack) drawPack(cv, P, O, 'behind');
    deco('behind');
    head();
    if (K.halo) K.halo(P, H);
    cv.part();
    G('hair');
    hair('behind', 'front');
    G('head');
    body();
    legs(P.legs);
    dressed(drawTorsoFront);
    if (K.neck) K.neck(P); else neckShape(cv, P, O);
    neckwear();
    if (O.pack) drawPack(cv, P, O, 'straps');
    for (const A of P.arms) {
      armIn(A, {});
    }
    for (const A of P.arms) if (O.pauldron) pauldron(A);
    if (O.usekh) drawCollar(cv, P, O);
    deco('neck');
    head();
    if (K.headFront) K.headFront(P, H); else headFront(cv, P, O);
    if (K.face) K.face(H); else if (!B?.hana) faceFront(cv, H, faceO);
    if (B) faceMarks(cv, H, B, 'front');
    if (B) face26(cv, H, B, 'front', 'face');
    if (O.glasses && !AC?.face) { if (K.glasses) K.glasses(H); else drawGlasses(cv, P, H); }
    if (AC?.face) AC.face(H);
    cv.part();
    G('hair');
    hair('head', 'front');
    G('head');
    if (K.brow) K.brow(H);
    if (B) face26(cv, H, B, 'front', 'top');
    if (over) faceOver(cv, H, B, 'front');
    if (AC?.hair) AC.hair(H, 'front');
    if (hatted) { G(hatG()); hatOn('front'); G('head'); }
    if (B) cardOr('front');
    body();
    hands();
  } else if (view === 'back') {
    body();
    farHands();
    legs(P.legs);
    dressed(drawTorsoBack);
    if (O.tail) { G('cape'); drawTail(cv, P, O, 'back'); G('torso'); }
    for (const A of P.arms) {
      armIn(A, { sleeveOnly: held.includes(A) && !(A === shieldArm && SH?.kind === 'case') });
    }
    if (O.cape) { G('cape'); cape('back'); G('torso'); }
    if (O.wings) wings('back');
    for (const A of P.arms) if (O.pauldron) pauldron(A);
    deco('backTop');
    if (K.neck) K.neck(P); else neckShape(cv, P, O);
    neckwear();
    if (O.usekh) drawCollar(cv, P, O);
    if (O.pack) drawPack(cv, P, O, 'back');
    // なにも もって いない 手だけ 手まえに（こまかい 絵は 長い 髪が 手の 上に かかる）
    const bare = () => { for (const A of P.arms) if (!held.includes(A)) hands1(A, false); };
    if (fine) bare();
    head();
    if (K.headBack) K.headBack(P, H); else headBack(cv, P, O);
    cv.part();
    G('hair');
    hair('head', 'back');
    G('head');
    if (B) faceMarks(cv, H, B, 'back');
    if (B) face26(cv, H, B, 'back', 'top');
    if (over) faceOver(cv, H, B, 'back');
    if (AC?.hair) AC.hair(H, 'back');
    if (hatted) { G(hatG()); hatOn('back'); G('head'); }
    if (B) cardOr('back');
    body();
    if (!fine) bare();
  } else {
    const far = P.arms[0], near = P.arms[1];
    body();
    if (O.wings) wings('far');
    arm(far);
    legs([P.legs[0]]);
    if (O.tail) { G('cape'); drawTail(cv, P, O, 'side'); G('torso'); }
    if (O.cape) { G('cape'); cape('side'); G('torso'); }
    if (O.wings) wings('side');
    if (O.pack) drawPack(cv, P, O, 'side');
    deco('side');
    head();
    if (K.halo) K.halo(P, H);
    cv.part();
    G('hair');
    hair('behind', 'side');
    G('head');
    body();
    legs([P.legs[1]]);
    dressed(drawTorsoSide);
    if (K.neck) K.neck(P); else neckShape(cv, P, O);
    if (K.mantle) K.mantle(P);
    neckwear();
    if (O.pack) drawPack(cv, P, O, 'sideStrap');
    deco('neck');
    head();
    if (K.headSide) K.headSide(P, H); else headSide(cv, P, O);
    if (K.face) K.face(H); else if (!B?.hana) faceSide(cv, H, faceO);
    if (B) faceMarks(cv, H, B, 'side');
    if (B) face26(cv, H, B, 'side', 'face');
    if (O.glasses && !AC?.face) { if (K.glasses) K.glasses(H); else drawGlasses(cv, P, H); }
    if (AC?.face) AC.face(H);
    cv.part();
    G('hair');
    hair('head', 'side');
    G('head');
    if (K.brow) K.brow(H);
    if (B) face26(cv, H, B, 'side', 'top');
    if (over) faceOver(cv, H, B, 'side');
    if (AC?.hair) AC.hair(H, 'side');
    if (hatted) { G(hatG()); hatOn('side'); G('head'); }
    if (B) cardOr('side');
    body();
    arm(near);
    // 金の えりは かたの うえに のる（てまえの うでより まえ）
    if (O.usekh) drawCollar(cv, P, O);
  }
  if (K.shine) { body(); K.shine(P); }
  cv.xf(null);
  if (mo) cv.warp = null;
  let img = cv.finish({ outline: res >= 8 ? 2 : 1, cast: 0.8 });
  if (coarse) img = halve(img);
  if (mo || (fine && room)) img.mg = cv.mg;
  // オーラ・いなずま・ホログラム（えの まわりの すきまに うすく。りんかくは つけない）
  if (B?.aura || B?.spark || B?.holo) drawAura(img, B, mo ? (mo.t < 0.5 ? 0 : 1) : f, dir);
  if (fine) img.parts = Object.keys(K); // つかった こまかい 部品（しらべる とき 用）
  if (mo) img.grip = mo.grip;
  return img;
}

// めがね（部長・社長）
function drawGlasses(cv, P, H) {
  const k = cv.k;
  cv.part({ ol: 'none', cast: false });
  const c = '#2a2438', g = '#d8ecff';
  const y = cv.Y(H.y + 1.5);
  if (P.side) {
    const x = cv.X(H.X(H.rx - 2.3));
    const w = Math.round(1.6 * k), h = Math.round(1.2 * k);
    for (let i = -w; i <= w; i++) { cv.px(x + i, y - h, c); cv.px(x + i, y + h, c); }
    for (let j = -h; j <= h; j++) { cv.px(x - w, y + j, c); cv.px(x + w, y + j, c); }
    cv.line(x - w * P.facing, y, cv.X(H.X(-1.0)), y - 1, c);
    return;
  }
  for (const s of [-1, 1]) {
    const x = cv.X(H.x + s * 2.95);
    const w = Math.round(1.7 * k), h = Math.round(1.3 * k);
    for (let i = -w; i <= w; i++) { cv.px(x + i, y - h, c); cv.px(x + i, y + h, c); }
    for (let j = -h; j <= h; j++) { cv.px(x - w, y + j, c); cv.px(x + w, y + j, c); }
    if (k >= 4) cv.px(x - w + 1, y - h + 1, g);
  }
  cv.line(cv.X(H.x - 1.3), y - 1, cv.X(H.x + 1.3), y - 1, c);
}

// こまかい 止まった 絵（res 8・よはく つき 168×200。c.mg … よはく。おきかたは rider.js）
export function heroRoomy(look, job, equip, dir, f) {
  const img = paintHero(look, job, equip, dir, f, 8, null, MARGIN);
  const c = rgbaCanvas(img);
  c.mg = img.mg;
  return c;
}

// キャンバスに（ブラウザ）
export function heroCanvas(look, job, equip, dir, f, res = 4) {
  return rgbaCanvas(paintHero(look, job, equip, dir, f, res));
}

// おなじ みための look は おなじ キー（むかしの セーブの look と あたらしい look が おなじ なら おなじ え）
export function heroLookKey(look) {
  const L = lookIds(look);
  return `${L.body}${L.style}.${L.hcol}.${L.tone}.${L.face}.${L.color}`;
}
