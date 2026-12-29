// よろい・ローブ・道着・マント・服の 細かい 絵（res 8）: 職業の 服いがいを きた 時。品の 形・色は hero-fine-gear-list.js の 表
//   gearKit(cv, a, K, skin): K の torso・leg・arm・cape・pauldron・deco・neckwear を 入れる。職業の からだ（オーラ・しっぽ・こうら・髪）は そのまま
//   板・ローブ・マントは hero-fine-regal-*.js、道着・背広・羽織は hero-fine-wear-*.js の 部品を つかう
import { gearStarsOf } from '../../shared/data/gear-looks.js';
import { baseItem } from './hero-outfit.js';
import { ARMOR, readLook, levelOf } from './hero-fine-gear-list.js';
import { metalOf, silk6, fur6, gem6, cloth6, glint, emblem, jewel, edge, bez } from './hero-fine-regal-kit.js';
import { surfOf } from './hero-fine-gear-kit.js';
import { fold, stitch } from './hero-fine-canvas.js';
import { mixC } from './hero-raster.js';
import { fab, up, white6, dark6, satin6, gold, silver, tone, button, ball } from './hero-fine-wear-kit.js';
import { pads2 } from './hero-fine-gear-pads.js';
import * as armor from './hero-fine-regal-armor.js';
import * as robe from './hero-fine-regal-robe.js';
import * as cp from './hero-fine-regal-cape.js';
import * as wb from './hero-fine-wear-body.js';
import { haori, stand } from './hero-fine-wear-cloak.js';
import { LEO, TEX } from './hero-fine-wear-low.js';
import { drawR26 } from './hero-r26.js';

const INK = '#140c26', W = '#ffffff';
const dk = (c, t) => mixC(c, INK, t), lt = (c, t) => mixC(c, W, t);
// 表に ない 品（これから ふえる 品）: 名前の ことば → 色。形は よろいの 種類から
const WORDS = [[/竜|ドラゴン|龍/, '#2c7a54 #143c2a #f4e4b0 e=dragon'], [/炎|火|ほのお|溶岩/, '#b43c24 #48140e #ffd890 e=flame'], [/氷|雪|冬/, '#7cb4e0 #34608c #ffffff e=flake'], [/海|波|水|潮|川/, '#2c84b4 #14425c #ecfaff e=wave'],
  [/月|夜/, '#34407c #161c44 #fff2b8 e=moon'], [/星/, '#34489c #1a2450 #fff0b0 e=star stars=1'], [/風|羽|空|雲/, '#6cb0d8 #2c5c84 #ffffff e=feather'], [/森|葉|木|草/, '#5c8c44 #2c4420 #f0ecc0 e=leaf'], [/砂|王/, '#d0a050 #6c4420 #fff4d0 e=sand'], [/金|光|聖/, '#e0b450 #8c5c20 #fffbe0 e=sky'], [/黒|闇|影|魔/, '#40305c #1a1428 #d0b8f0 e=night'], [/鉄|鋼|銀/, '#4c6088 #242e48 #ffffff e=shield']];
function guess(it) {
  const n = it.name || '', w = WORDS.find(([re]) => re.test(n))?.[1] || '#5c6ca8 #2a3254 #f4f0e0 e=spark';
  const type = it.armorType === 'heavy' || /よろい|メイル|アーマー/.test(n) ? 'plate' : it.armorType === 'robe' || /ローブ|ころも|衣/.test(n) ? 'robe' : it.armorType === 'gi' ? 'gi' : /ドレス/.test(n) ? 'gown' : /スーツ/.test(n) ? 'suit' : /コート/.test(n) ? 'coat' : 'trav';
  return `${type} ${w} t=gold g=#ffd84a hem=smooth band=dia`.split(' ');
}
const TYPES = { plate: 1, robe: 1, gown: 1, coat: 1, trav: 1 };

const memo = new Map();
export function buildGear(id, it, fem, clothC) {
  const row = ARMOR.get(id) || guess(it);
  const key = `${id}|${fem ? 1 : 0}|${row.includes('cloth') ? clothC : ''}`;
  let C = memo.get(key);
  if (C) return C;
  const S = readLook(row), lv = S.lv ? +S.lv : levelOf(it, gearStarsOf(it));
  const [a0 = '#5c6ca8', b0 = '#2a3254', c = '#f4f0e0'] = S.c, a = a0 === 'cloth' ? clothC : a0, b = b0 === 'cloth' ? dk(clothC, 0.4) : b0, T = S.type;
  C = { S, lv, tier: lv, fem, type: T, emb: S.e || null, band: lv > 1 && S.band ? S.band : null, stars: !!S.stars && T !== 'plate', a, b, c };
  C.trim = metalOf(S.t && !(lv < 1 && S.t === 'gold') ? S.t : lv < 1 ? 'bronze' : 'gold');
  C.gem = gem6(S.g || '#ffd84a'); C.gem2 = gem6(S.g2 || S.g || '#ffd84a'); C.gemC = S.g || '#ffd84a';
  C.horn = fur6(S.horn || '#e4dcc4');
  if (S.k) { C.plate = metalOf(S.k); C.p2 = metalOf(S.p2 || S.k); }
  const sz = [0.86, 0.92, 0.98, 1.04, 1.1][lv];
  if (S.pad) C.pad = { kind: S.pad, size: sz, right: S.right ? metalOf(S.right) : null, lames: S.lames ? +S.lames : undefined };
  if (C.pad && !C.plate) { C.plate = metalOf(S.t || 'gold'); C.p2 = metalOf(lt(b, 0.12)); }
  if (S.fur) C.fur = fur6(S.fur);
  // ── マント ──
  const capeC = S.cape === 0 ? null : S.cape || (T === 'plate' && lv > 1 ? a : null);
  if (capeC) {
    const cl = Math.max(1, lv), dark = parseInt(capeC.slice(1, 3), 16) + parseInt(capeC.slice(3, 5), 16) < 330;
    C.cape = { m: silk6(capeC), in: silk6(S.in || b), m2: S.m2 ? silk6(S.m2) : null, hem: S.hem || 'smooth', w: [0, 6.8, 7.1, 7.4, 7.9][cl], len: [0, 35.6, 37.0, 38.2, 39.1][cl], band: lv > 2 && S.band && S.hem !== 'wing' ? S.band : null, bg: dark ? null : silk6(b),
      emb: lv > 1 ? S.e || null : null, emR: [0, 2, 2.4, 2.9, 3.4][cl], glow: lv > 3 ? lt(capeC, 0.62) : null, collar: S.col || 'roll', fur: C.fur || null, stars: !!S.stars };
  }
  if (S.wings) { const [m, m2, tip] = S.wings.split(','); C.wings = { m: silk6(m), m2: silk6(m2), tip, small: true }; }
  if (T === 'plate') {
    C.lite = lv < 2; C.scale = !!S.scale;
    C.surf = lv < 1 && S.tex !== 'crack' ? null : surfOf({ ...S, type: T }, fab(lt(a, 0.24)));
    C.under = silk6(dk(b, 0.12)); C.tab = silk6(a); C.tabE = S.e && lv > 3 ? S.e : 'spark';
    if (S.hip || lv > 3) C.hip = { m: silk6(a), in: silk6(b) };
    return memo.set(key, C), C;
  }
  if (TYPES[T]) {
    C.main = silk6(a); C.lapel = silk6(b); C.sash = silk6(b); C.cuff = silk6(b); C.inn = silk6(dk(b, 0.25)); C.panel = silk6(c);
    C.sub = lv > 1 && S.p2 ? silk6(S.p2) : null; C.boot = metalOf(mixC(b, '#5a4030', 0.45)); C.legs = cloth6(mixC(b, '#3a3448', 0.4)); C.hemM = silk6(b);
    C.capelet = S.capelet === true; C.slim = !!S.slim;
    if (T === 'gown') { C.gown = fem; C.puff = true; if (!fem) C.slim = true; C.sleeve = C.main; }
    if (T === 'coat' || T === 'trav' || S.open) { C.open = true; C.slim = true; C.panel = null; C.shirt = silk6(S.shirt || c); C.short = T === 'trav'; C.sub = null; }
    if (T === 'trav') { C.band = null; C.sleeve = lv > 0 && c !== W ? silk6(mixC(c, a, 0.25)) : C.main; if (lv < 1) C.sleeve = C.main; }
    if (S.pad) C.pad = { ...C.pad, size: sz * 0.9 };
    return memo.set(key, C), C;
  }
  // ── 道着・背広・羽織・服（hero-fine-wear-body.js の 部品） ──
  C.st = {}; C.m = fab(a); C.pants = fab(b); C.trimM = null; C.O = { torso: { kind: T } }; C.legs = 'suit'; C.arms = 'slim'; C.shoe = 'dress'; C.beltM = satin6('#1c1826'); C.btn = S.t === 'silver' ? silver() : gold();
  const gild = lv > 1 ? C.trim : null;
  if (S.fur && !C.fur) C.fur = fur6(S.fur);
  if (S.muf) C.muf = { m: fab(S.muf), trim: gild, big: lv > 2 };
  C.monDraw = S.mon ? (cv, x, y, r) => emblem(cv, S.mon, x, y, r, S.monc ? metalOf(S.monc) : lum(S.hc || S.vest || a) > 190 ? metalOf(b) : C.trim, C.gem, { flat: true }) : null;
  C.st.monDraw = C.monDraw; C.st.mon = S.mon && lv > 0 ? S.mon : null;
  if (T === 'gi') {
    const tr = S.trim ? fab(S.trim) : white6();
    C.legs = 'gi'; C.arms = 'gi'; C.shoe = lv > 2 ? (S.vest ? 'boots' : 'kyahan') : 'tabi'; C.shoeH = 0.78; C.trimM = S.trim || lv > 0 ? tr : null; C.longGi = !!S.long;
    C.pants = fab(mixC(b, a, lv > 1 ? 0 : 0.55)); C.obi = fab(S.obi || (lv > 1 ? S.vest || S.muf || b : b0 === 'cloth' ? '#24202c' : b)); C.obiTrim = gild;
    C.band = S.trim ? tr : white6(); C.bandTrim = gild; C.shoeM = dark6(dk(b, 0.3)); if (C.shoe === 'boots') { C.shoeM = fab(dk(b, 0.12)); C.shoeCuff = tr; C.shoeLine = gild; } C.wrap = white6('#efeadf', '#a89a8a'); C.st.lapLine = gild;
    if (S.weights) { C.band = metalOf('iron'); C.wrap = metalOf('iron'); }
    if (S.pad) C.pad = { kind: 'dome', size: 0.84, lames: 1 }, C.lite = true;
    if (S.vest) C.haori = { m: fab(S.vest), edge: fab(dk(S.vest, 0.42)), inner: fab(b), trim: gild, lapLine: gild, mon: C.monDraw, len: 36.4, hem: S.hemf ? 'flame' : null, hot: S.hemf === 'fire' && lum(S.vest) < 110, cold: S.hemf === 'blue', cord: gild };
  } else if (T === 'haori' || T === 'hak') {
    const hc = T === 'haori' ? S.hc : S.vest, lat = hc === 'lattice', uro = hc === 'uroko';
    C.arms = 'wide'; C.sleeveIn = dark6('#1c1c28');
    if (T === 'hak') { C.shoe = 'zori'; C.legs = 'loose'; C.hak = fab(S.hak || b); C.hakBelt = fab(b); C.collar = white6(); C.obi = fab(b); C.obiTrim = gild; C.sleeve = C.m; C.hipM = C.hak; C.st.lapLine = gild; } else { C.m = fab(S.under || a); C.pants = fab(b); C.shoe = 'kyahan'; C.trimM = null; C.beltM = white6(); C.O.haori = true; }
    if (hc) {
      const hm = lat ? fab('#2f8a58') : uro ? fab('#e8a838') : fab(hc);
      C.haori = { m: hm, tex: lat ? CHECK : uro ? TEX.uroko : null, edge: lat || uro ? dark6('#24202c') : fab(S.trimh || dk(hc, 0.36)), inner: fab(mixC(b, W, 0.3)), trim: gild, lapLine: gild, mon: C.monDraw, len: S.short ? 33.4 : 36.8, hem: S.hemf ? 'flame' : null, hot: false, cord: gild };
      if (S.m2) C.haori.half = fab(S.m2);
      C.sleeve = hm; if (S.sl2) C.sleeve2 = C.haori.half; C.sleeveTex = C.haori.tex; C.sleeveTrim = gild;
    }
  } else if (T === 'suit') {
    C.lapel = lum(a) > 190 ? satin6(mixC(b, W, 0.1)) : satin6(dk(a, 0.32)); C.shirt = white6(); C.shirtCuff = C.shirt; C.tie = S.tie ? cloth6(S.tie) : null; C.bow = S.bow ? cloth6(S.bow) : null;
    C.vest = S.vest ? fab(S.vest === true ? dk(a, 0.2) : S.vest) : null; C.pants = fab(S.pants || dk(a, 0.12)); C.cuff = null; C.sleeveBtn = C.btn; C.tiePin = lv > 1 ? gold() : null; C.link = gild; C.pocket = lv > 1 ? fab(S.bow || S.tie || c) : null;
    if (S.check) { C.tex = TEX.plaid; C.armTex = TEX.plaid; }
    if (S.vest === true) { C.sleeve = white6(); C.pants = dark6('#241f2e'); C.sleeveBtn = null; }
    C.O.torso = { kind: 'suit' };
  } else if (T === 'school') {
    C.beltM = S.belt ? fab(S.belt) : null; C.O.belt = !!S.belt; C.trimM = null; if (S.jump) { C.yoke = fab(b); C.pants = C.m; C.legs = 'work'; C.shoe = 'boots'; C.shoeM = dark6('#22283c'); C.shoeH = 0.5; } else C.pants = fab(dk(a, 0.1));
  } else if (T === 'tunic' || T === 'leather' || T === 'chain' || T === 'overall' || T === 'apron' || T === 'gaitou') {
    C.edge = cloth6(mixC(a, '#fff4d0', 0.42)); C.cuff = tone('leather'); C.cuffT = 0.35; C.cuffTrim = tone('tan'); C.shoe = 'boots'; C.shoeM = tone('leather'); C.shoeH = 0.62; C.shoeCuff = tone('tan'); C.legs = 'loose'; C.pants = fab(T === 'tunic' ? mixC(b, '#5a4a48', 0.5) : '#5a4c52');
    if (T === 'leather') { C.m = fab(clothC); C.hide = metalOf('#a06a3a'); C.hide2 = metalOf('#6e4424'); }
    if (T === 'chain') { C.mail = metalOf('iron'); C.tab = fab(clothC); C.sleeve = C.mail; C.armTex = MAIL; C.cuffT = 0.2; }
    if (T === 'overall') { C.m = cloth6(S.sh); C.bib = fab(a); C.pants = C.bib; C.cuff = null; }
    if (T === 'apron') { C.apron = fab(S.ap); C.shoe = 'dress'; C.cuff = null; }
  } else if (T === 'fur') {
    C.hide = fur6(a); C.fur = fur6(S.fur); C.m = C.hide; C.pants = fab('#5a4a42'); C.shoe = 'boots'; C.shoeM = tone('leather'); C.shoeH = 0.7; C.shoeCuff = C.fur; C.cuff = C.fur; C.cuffT = 0.66; C.tusk = !!S.tusk;
  } else if (T === 'kigu') {
    C.belly = white6(); C.pants = C.m; C.shoe = 'dress'; C.shoeM = cloth6('#f0a83a'); C.cuff = null;
  } else if (T === 'jersey') {
    C.tee = fab('#a6a6b4'); C.rib = dark6(b); C.cuff = C.rib; C.armLine = white6(); C.legLine = white6(); C.legs = 'loose'; C.pants = C.m; C.shoeM = cloth6('#3a66c0'); C.sock = white6(); C.sockH = 0.2;
  } else if (T === 'sailor' || T === 'sailorman') {
    C.m = white6(); C.collarM = fab(b); C.scarfM = cloth6('#d8343a'); C.pleatM = C.collarM; C.pants = T === 'sailor' ? C.collarM : fab(b); C.bareLeg = T === 'sailor'; C.sock = white6(); C.sockH = 0.5; C.shoeM = T === 'sailor' ? tone('leather') : satin6('#1c1826'); C.cuff = C.collarM; C.cuffTrim = white6(); C.cuffT = 0.6;
  }
  return memo.set(key, C), C;
}
const lum = (c) => { if (c[0] !== '#') return 60; const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
// くさりの あみめ・ひしがたの いちまつ
const MAIL = (k) => { const s = Math.max(3, Math.round(k * 0.42)); return (ix, iy) => { const r = Math.floor(iy / s), u = (ix + (r & 1 ? s >> 1 : 0)) % s, v = iy % s; return v === 0 ? -0.5 : u === 0 ? -0.42 : v === 1 ? 0.34 : 0; }; };
const CHECK = (k) => (ix, iy) => { const u = ix / k / 1.2, v = iy / k; return (Math.floor((u + v) / 1.72) + Math.floor((u - v) / 1.72)) & 1 ? -1.0 : 0.05; }; // ひしがたの 織り（きずなの もよう）

// ───────────── つけたしの 部品 ─────────────
// よろいの 腰の 布: 草ずりの 下から ひろがる（まえは あいて 足が 見える）
function hipCloth(cv, P, C) {
  const H = C.hip, X = P.side ? P.X : (u) => 16 + u, q = C.fem ? 0.94 : 1;
  cv.group?.('skirt', null, { y0: 29, y1: 38 });
  const one = (p, h, folds) => {
    cv.part({ ol: 'line' });
    const id = cv.cur;
    cv.poly([...p, ...h.slice().reverse()].map(([u, v]) => [X(u), v]), H.m, { cx: 0.82, cy: 0.22 });
    for (const [a, b] of folds) { const l = [[X(a), 30.4], [X(b), h[1][1] + 0.2]]; cv.crease(l, 0.26, -0.46, { parts: [id] }); cv.crease(l.map(([x, y]) => [x - 0.52, y]), 0.2, 0.28, { parts: [id] }); }
    const e = h.map(([u, v]) => [X(u), v - 0.34]); edge(cv, e[0][0] < e[e.length - 1][0] ? e : e.reverse(), id, C.trim, 0.34);
  };
  if (P.side) { cv.part({ ol: 'line' }); cv.poly([[-2.8, 29], [2.0, 29], [1.4, 36.2], [-3.4, 36.8]].map(([u, v]) => [X(u), v]), H.in, { cx: 0.7, bias: -0.1 }); one([[-3.0, 28.8], [1.5, 28.8], [1.3, 33]], [[-6.2, 36.6], [-3.6, 37.6], [-0.6, 37.2]], [[-1.4, -3.9], [0.2, -1.4]]); } else if (P.back) one([[-4.8 * q, 28.8], [4.8 * q, 28.8]], [[-6.9 * q, 36.8], [-3.4, 37.7], [0, 37.2], [3.4, 37.7], [6.9 * q, 36.8]], [[-2.6, -4.2], [0, 0], [2.6, 4.2]]);
  else for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[s * 1.6, 29], [s * 4.4, 29], [s * 5.4 * q, 36.4], [s * 3.0, 36.0]].map(([u, v]) => [X(u), v]), H.in, { cx: 0.7, bias: -0.1 }); one([[s * 2.9, 28.8], [s * 4.9 * q, 28.8]], [[s * 4.0, 36.7], [s * 5.7 * q, 37.6], [s * 7.3 * q, 36.6]], [[s * 4.0 * q, s * 5.7 * q]]); }
  cv.group?.('torso');
}
// えりまき: 首に まいて、うしろへ 2本 たなびく
function mufTail(cv, P, C, where, run) {
  const M = C.muf, z = M.big ? 1 : 0.8;
  const tail = (p, w) => {
    const q = bez(...p, 8), L = [], R = [];
    q.forEach(([x, y], i) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(8, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, r = w * (0.55 + 0.6 * (i / 8)); L.push([x - (dy / l) * r, y + (dx / l) * r]); R.push([x + (dy / l) * r, y - (dx / l) * r]); });
    cv.part({ ol: 'line' });
    const id = cv.cur, n = q[8], m = q[7];
    cv.poly([...L, [n[0] + (n[0] - m[0]) * -0.4, n[1] + (n[1] - m[1]) * -0.4], ...R.reverse()], M.m, { cx: 0.75, cy: 0.5 });
    cv.crease(q.map(([x, y]) => [x + 0.24, y]), 0.16, -0.4, { parts: [id] }); cv.crease(q.map(([x, y]) => [x - 0.3, y]), 0.14, 0.32, { parts: [id] });
    if (M.trim) { const e = [L[7], R[1]]; edge(cv, e, id, M.trim, 0.3); }
  };
  if (where === 'side') { const X = P.X, k = run ? 0.86 : 1; tail([[X(-1.8), 21.8], [X(-5.6 * k), 22.6], [X(-7.4 * k), 27.2 + 3 * z]], 1.15 * z); tail([[X(-1.6), 22.4], [X(-4.6 * k), 25.4], [X(-9.2 * k), 25.6 + 2.0 * z]], 1.05 * z); return; }
  if (where === 'back') { tail([[17.0, 22.4], [19.4, 26.8], [20.4 + z, 30.6 + 4.6 * z]], 1.35 * z); tail([[15.2, 22.4], [13.8, 27.2], [14.2, 32.0 + 5.0 * z]], 1.45 * z); return; }
  tail([[19.4, 22.0], [22.4, 24.6], [23.6 + z, 29.0 + 3.4 * z]], 1.2 * z); tail([[12.6, 22.0], [9.6, 24.0], [8.6 - z * 0.6, 27.0 + 2.6 * z]], 1.1 * z);
}
function mufNeck(cv, P, C) {
  const m = C.muf.m, X = P.side ? P.X : (u) => 16 + u;
  const L = P.side ? [[[-3.0, 21.2], [-0.4, 22.8], [2.6, 21.8]], [[-2.6, 20.2], [0, 21.4], [2.4, 20.6]]] : P.back ? [[[-3.8, 21.2], [0, 22.6], [3.8, 21.2]]] : [[[-4.0, 21.0], [0, 24.6], [4.0, 21.0]], [[-3.4, 20.0], [0, 22.6], [3.4, 20.0]]];
  for (const l of L) { cv.part({ ol: 'line' }); const id = cv.cur, p = bez(...l.map(([u, v]) => [X(u), v]), 8); cv.stroke(p, 1.02, m, { lw: 0.9 }); cv.crease(p.map(([x, y]) => [x, y + 0.24]), 0.14, -0.36, { parts: [id] }); }
  if (P.back) { cv.part({ ol: 'line' }); cv.ell(16.4, 22.6, 1.3, 1.05, m, { bulge: 0.9 }); }
}
// 肩に かさねる 羽（はねの ケープ）
function featherCape(cv, P, C) {
  const W2 = C.W2 || (C.W2 = silk6('#fdfdff')), G2 = C.G2 || (C.G2 = silk6(lt(C.S.p2 || C.S.cape || C.b, 0.5)));
  const F = (x0, y0, x1, y1, w, m) => { cv.part({ ol: 'line' }); const id = cv.cur, p = bez([x0, y0], [(x0 + x1) / 2 + (x1 - x0) * 0.16, (y0 + y1) / 2 - 0.3], [x1, y1], 5); cv.stroke(p, [w * 0.7, w, w * 1.08, w, w * 0.72, 0.2], m, { lw: 0.9 }); cv.crease(p, 0.11, -0.36, { parts: [id] }); };
  if (P.side) { const X = P.X; for (const [a, b, c] of [[-3.0, -5.0, 27.4], [-1.6, -2.8, 28.2], [0, -0.4, 28.2], [1.4, 1.8, 27.2]]) F(X(a), 22.4, X(b), c, 1.15, G2); for (const [a, b, c] of [[-2.6, -4.0, 25.2], [-1.0, -1.6, 25.8], [0.6, 0.8, 25.6], [1.8, 2.7, 24.6]]) F(X(a), 21.6, X(b), c, 1.1, W2); } else {
    const q = C.fem ? 0.93 : 1, n = P.back ? [[0.7, 0.9, 27.4], [2.2, 2.8, 27.8], [3.8, 4.8, 27.4], [5.2, 6.6, 26.4]] : [[2.2, 2.4, 27.0], [3.8, 4.6, 27.4], [5.2, 6.6, 26.6]], u = P.back ? [[0.4, 0.5, 25.0], [1.8, 2.2, 25.4], [3.4, 4.2, 25.2], [4.8, 6.3, 24.4]] : [[1.8, 1.8, 24.6], [3.2, 3.8, 25.2], [4.8, 6.2, 24.4]];
    for (const [R, m] of [[n, G2], [u, W2]]) for (const [a, b, c] of R) for (const s of [-1, 1]) F(16 + s * a * q, m === G2 ? 22.4 : 21.4, 16 + s * b * q, c, 1.15, m);
  }
  if (!P.back) { const x = P.side ? P.X(2.2) : 16; jewel(cv, x, 22.6, P.side ? 0.5 : 0.8, 0.84, C.gem, null, C.trim); }
}
function furNeck(cv, P, C) { const l = P.side ? [[-3.2, 21.8], [-1.6, 22.4], [0.2, 22.6], [1.8, 22.0]].map(([u, v]) => [P.X(u), v]) : P.back ? [[10.8, 21.6], [12.8, 22.6], [16, 23.0], [19.2, 22.6], [21.2, 21.6]] : [[10.8, 21.6], [12.4, 22.6], [19.6, 22.6], [21.2, 21.6], [14.4, 23.6], [17.6, 23.6]]; cp.furRow(cv, C.fur, l, 1.4); }

// 前かけに ゆわえた 小さな 札（c18bf_maekake）: [よこ, 上の 高さ, かたむき, 紙の 色]。下の だんから かさねる。字は まだ ない
const FUDA = [[-4.2, 33.0, 0.2, 1], [-1.5, 33.5, -0.08, 0], [1.2, 33.4, 0.1, 2], [4.0, 32.9, -0.2, 0], [-3.7, 31.0, 0.1, 0], [-1.1, 31.3, 0.16, 2], [1.5, 31.2, -0.12, 0], [4.1, 30.8, -0.1, 1], [-3.0, 29.0, -0.14, 2], [-0.3, 29.3, 0.05, 1], [2.6, 29.0, 0.15, 0], [-1.6, 26.4, 0.1, 0], [1.4, 26.2, -0.12, 2], [0, 24.1, 0.04, 0]];
const FUDA_S = [[0.4, 33.2, 0.1, 0], [2.8, 32.9, -0.16, 1], [0.7, 31.0, -0.08, 2], [2.6, 30.7, 0.1, 0], [1.6, 28.8, 0.05, 1], [2.3, 26.2, -0.1, 0], [2.4, 24.0, 0.06, 2]];
const FUDA_C = ['#fff6dc', '#f0dcb0', '#ffeec8'];
function tags(cv, list, X, C) {
  const M = C.fudaM || (C.fudaM = FUDA_C.map((c) => cloth6(c))), red = C.fudaR || (C.fudaR = cloth6(C.S.g || '#a84838'));
  for (const [u, v, r, i] of list) {
    const q = (l) => l.map(([a, b]) => [X(u + a - b * r), v + b + a * r]);
    cv.part({ ol: 'line' }); const id = cv.cur;
    cv.poly(q([[-0.62, 0], [0.62, 0], [1.05, 0.55], [1.05, 2.9], [-1.05, 2.9], [-1.05, 0.55]]), M[i], { n: 'bevel', bw: 0.35, bs: 0.5, tilt: [0, i * 0.1 - 0.1] });
    cv.glaze(q([[0.55, 2.4]])[0][0], v + 2.4, 0.5, 0.4, '#a87c4c', 0.16, { parts: [id] });
    cv.part({ ol: 'none', cast: false }); cv.stroke(q([[0, 0.62], [0, -0.55]]), 0.17, red, { lw: 0.5 });
    const h = q([[0, 0.6]])[0]; cv.ell(h[0], h[1], 0.27, 0.27, red);
  }
}

// ───────────── からだ（ここだけの 形） ─────────────
const TORSO = {
  leather(cv, P, C) {
    wb.base(cv, P, C, { hem: 31.6, flare: 0.5 });
    const X = P.side ? P.X : (u) => 16 + u, q = C.fem ? 0.92 : 1, st = '#e8c890';
    // こしの 皮の 短ざく
    for (const u of P.side ? [-2.4, 0, 2.2] : [-4.0, 4.0, -1.4, 1.4]) { cv.part({ ol: 'line' }); const id = cv.cur; cv.poly([[u - 1.35, 29], [u + 1.35, 29], [u * 1.12 + 1.4, 32.4], [u * 1.12, 33.2], [u * 1.12 - 1.4, 32.4]].map(([a, b]) => [X(a), b]), C.hide2, { cx: 0.8, cy: 0.4 }); stitch(cv, [[X(u * 1.1 - 0.9), 32.2], [X(u * 1.1), 32.8], [X(u * 1.1 + 0.9), 32.2]], id, st, 0.7); }
    cv.part({ ol: 'line' });
    const id = cv.cur;
    if (P.side) { cv.poly([[1.6, 21.2], [-2.4, 21.2], [-3.2, 22.8], [-3.0, 26], [-2.8, 29.2], [2.7, 29.2], [2.9, 26], [3.3, 23.8]].map(([u, v]) => [X(u), v]), C.hide, { cx: 0.85, cy: 0.5 }); cv.crease([[X(-0.6), 22.4], [X(-0.6), 29]], 0.17, -0.5, { parts: [id] }); stitch(cv, [[X(-0.1), 22.6], [X(-0.1), 28.6]], id, st, 0.8); } else {
      cv.poly([[-3.4, 20.8], [-4.6 * q, 21.4], [-5.8 * q, 23], [-5.4 * q, 25], [-4.6 * q, 27.4], [-4.8 * q, 29.2], [4.8 * q, 29.2], [4.6 * q, 27.4], [5.4 * q, 25], [5.8 * q, 23], [4.6 * q, 21.4], [3.4, 20.8], ...(P.back ? [[0, 21.8]] : [[1.8, 22.6], [0, 23.4], [-1.8, 22.6]])].map(([u, v]) => [X(u), v]), C.hide, { n: 'sphere', sph: [15.4, 24, 6.8, 7], cx: 0.86, cy: 0.7 });
      for (const s of [-1, 1]) { const p = bez([X(s * 5.2 * q), 24.8], [X(s * 2.6), 26.8], [X(0), 26.2], 6); cv.crease(p, 0.18, -0.46, { parts: [id] }); stitch(cv, p.map(([x, y]) => [x, y + 0.5]), id, st, 0.8); }
      cv.crease([[16, 23.4], [16, 29]], 0.15, -0.5, { parts: [id] }); cv.glaze(X(-2.8 * q), 23.8, 0.8, 1.3, W, 0.36, { parts: [id], rot: 0.5 });
      if (!P.back) for (const s of [-1, 1]) button(cv, X(s * 2.5), 22.4, tone('bronze'), 0.42);
    }
    wb.belt(cv, P, C, { m: tone('leather'), buckle: tone('bronze'), y: 28.2 });
  },
  chain(cv, P, C) {
    const id = wb.base(cv, P, { ...C, tex: MAIL }, { hem: 33.0, flare: 1.0, m: C.mail }), X = P.side ? P.X : (u) => 16 + u;
    if (!P.side) { cv.part({ ol: 'line', clip: id }); const t = cv.cur; cv.poly([[-2.4, 20], [2.4, 20], [2.9, 33.6], [-2.9, 33.6]].map(([u, v]) => [X(u), v]), C.tab, { cx: 0.7, cy: 0.2 }); for (const s of [-1, 1]) edge(cv, [[X(s * 2.35), 20], [X(s * 2.85), 33.6]], t, tone('tan'), 0.2); fold(cv, [[X(-0.8), 29.8], [X(-1.2), 33]], t, 0.3); } else { cv.part({ ol: 'line', clip: id }); cv.poly([[X(1.6), 20], [X(4), 20], [X(4), 34], [X(2.2), 34]], C.tab, { cx: 0.5 }); }
    wb.belt(cv, P, C, { m: tone('leather'), buckle: silver(), y: 28.2 });
  },
  tunic(cv, P, C) {
    const id = wb.base(cv, P, C, { hem: 32.2, flare: 0.7 }), X = P.side ? P.X : (u) => 16 + u, S = C.S;
    if (!P.side && !P.back) {
      if (S.open) { for (const s of [-1, 1]) { cv.part({ ol: 'line', clip: id }); cv.poly([[X(0), 20], [X(s * 1.6), 20.4], [X(s * 1.5), 32.6], [X(0), 32.6]], C.skin, { cx: 0.6 }); } cv.crease([[16, 23], [16, 27]], 0.14, -0.3, { parts: [cv.cur] }); for (const s of [-1, 1]) edge(cv, [[X(s * 1.6), 20.4], [X(s * 1.5), 32.4]], id, C.edge, 0.3); } else { cv.part({ ol: 'line' }); cv.poly([[14.1, 20.6], [17.9, 20.6], [16, 24.6]], tone('cream'), { n: [0, -0.1] }); wb.throat(cv, C, 22.8, 1.2); }
    }
    for (const u of [-3.6, -1.4, 1.6, 3.7]) fold(cv, [[X(P.side ? u * 0.6 : u), 29.8], [X(P.side ? u * 0.7 : u * 1.08), 32]], id, 0.36);
    edge(cv, P.side ? [[X(-4.6), 31.8], [X(4.6), 31.8]] : [[9, 31.8], [23, 31.8]], id, C.edge, 0.26);
    if (S.swirl && !P.back) emblem(cv, 'swirl', P.side ? X(1.6) : 16, 26.2, 1.5, white6(), C.gem, { flat: true, sx: P.side ? 0.5 : 1 });
    wb.belt(cv, P, C, { m: tone('leather'), buckle: gold(), y: 28.2 });
  },
  overall(cv, P, C) {
    const id = wb.base(cv, P, { ...C, hipM: C.bib }, { hem: 29.4, flare: 0.1 }), X = P.side ? P.X : (u) => 16 + u; void id;
    cv.part({ ol: 'line' }); const b = cv.cur;
    if (P.side) cv.poly([[-3.2, 27], [0.4, 25.6], [2.9, 24.2], [3.0, 31.6], [-3.4, 31.6]].map(([u, v]) => [X(u), v]), C.bib, { cx: 0.82, cy: 0.3 }); else cv.poly([[-3.0, 24], [3.0, 24], [3.4, 26.8], [4.9, 27.6], [5.2, 31.8], [-5.2, 31.8], [-4.9, 27.6], [-3.4, 26.8]].map(([u, v]) => [X(u), v]), C.bib, { cx: 0.84, cy: 0.3 });
    for (const s of P.side ? [0] : [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke(P.side ? [[X(1.8), 24.8], [X(0.4), 21]] : [[X(s * 2.5), 24.6], [X(s * 3.2), 20.9]], 0.66, C.bib, { lw: 0.7 }); if (!P.back) button(cv, P.side ? X(2.0) : X(s * 2.5), 24.8, gold(), 0.5); }
    if (!P.side && !P.back) { cv.part({ ol: 'soft', clip: b }); cv.poly([[14.4, 25.6], [17.6, 25.6], [17.4, 27.8], [16, 28.4], [14.6, 27.8]], C.bib, { n: 'bevel', bw: 0.3, bs: 0.7 }); }
  },
  // 塩の外とう: 塩で 固く 織った 布を 肩から かぶる。すそは 真っ直ぐ、折り目が 四つ（たて 三つ・よこ 一つ。第6部 第2章 第2幕）
  gaitou(cv, P, C, G) {
    wb.base(cv, P, C, { hem: 31.0, flare: 0.3 }); const X = P.side ? P.X : (u) => 16 + u, m = C.gai || (C.gai = silk6('#eeecf4')), dm = C.gad || (C.gad = cloth6('#b4b2cc')), gl = C.gag || (C.gag = cloth6('#e8c468'));
    G('skirt', null, { y0: 29, y1: 36 }); cv.part({ ol: 'line' }); const id = cv.cur, q = C.fem ? 0.93 : 1;
    cv.poly((P.side ? [[1.6, 20.8], [-2.4, 20.8], [-4.0, 23.4], [-4.7, 29.6], [-5.2, 34.4], [4.9, 34.4], [4.2, 28.4], [3.4, 23.4]] : [[-3.0, 20.6], [-5.2, 21.6], [-6.6, 24.4], [-7.0, 29.6], [-7.6, 34.4], [7.6, 34.4], [7.0, 29.6], [6.6, 24.4], [5.2, 21.6], [3.0, 20.6]]).map(([u, v]) => [X(u * q), v]), m, { cx: 0.82, cy: 0.3 });
    const V = P.side ? [-2.4, 0, 2.4] : [-3.7, 0, 3.7], line = (a, b) => { cv.crease([a, b], 0.3, -0.62, { parts: [id] }); cv.crease([[a[0] - 0.42, a[1] - (a[1] === b[1] ? 0.4 : 0)], [b[0] - 0.42, b[1] - (a[1] === b[1] ? 0.4 : 0)]], 0.22, 0.5, { parts: [id] }); };
    for (const u of V) line([X(u * 0.8 * q), 22.0], [X(u * 1.12 * q), 34.4]); line([X(-7.4 * q), 28.4], [X(7.4 * q), 28.4]);
    const hem = P.side ? [[X(-5.2), 33.9], [X(4.9), 33.9]] : [[X(-7.6 * q), 33.9], [X(7.6 * q), 33.9]]; edge(cv, hem, id, gl, 0.26);
    G('torso'); cv.part({ ol: 'line' }); cv.stroke(P.side ? bez([X(-2.6), 21.0], [X(0), 22.2], [X(2.2), 21.2], 6) : bez([X(-3.4), 20.9], [X(0), P.back ? 21.6 : 23.0], [X(3.4), 20.9], 8), 0.8, dm, { lw: 0.9 }); if (!P.back) { cv.part({ ol: 'line' }); cv.poly([[-0.8, -1.0], [0.8, -1.0], [0.9, 0.8], [0, 1.5], [-0.9, 0.8]].map(([u, v]) => [X(P.side ? 1.9 : 0) + u, 22.6 + v]), C.gab || (C.gab = silk6('#ffffff')), { n: 'bevel', bw: 0.3 }); }
  },
  apron(cv, P, C, G) {
    wb.base(cv, P, C, { hem: 31.4, flare: 0.3 });
    const X = P.side ? P.X : (u) => 16 + u;
    if (P.back) { for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.stroke([[16 + s * 3.2, 21], [16 - s * 2.4, 28]], 0.42, C.apron, { lw: 0.7 }); } if (C.S.fuda) tags(cv, [[-3.0, 28.7, 0.12, 0], [3.0, 28.5, -0.12, 1]], X, C); wb.bow(cv, 16, 28.6, C.apron); return; }
    if (!P.side) wb.throat(cv, C, 22.8, 1.3);
    G('skirt', null, { y0: 29, y1: 35.6 });
    cv.part({ ol: 'line' }); const id = cv.cur;
    cv.poly((P.side ? [[2.0, 23.4], [3.3, 23.6], [2.9, 28], [4.2, 35], [-0.6, 35.4], [-1.2, 28.6], [0.6, 27.8]] : [[-2.7, 23.2], [2.7, 23.2], [3.2, 27.6], [4.8, 28.4], [5.6, 34.8], [2.8, 35.5], [0, 35.2], [-2.8, 35.5], [-5.6, 34.8], [-4.8, 28.4], [-3.2, 27.6]]).map(([u, v]) => [X(u), v]), C.apron, { cx: 0.82, cy: 0.25 });
    for (const u of P.side ? [1.4] : [-2.8, 2.8]) fold(cv, [[X(u), 29.6], [X(u * 1.2), 34.6]], id, 0.36);
    if (C.S.fuda) {
      tags(cv, P.side ? FUDA_S : FUDA, X, C); G('torso'); return;
    }
    if (C.S.tane) { // 種まきの前かけ: ポケットが 九つ。右下の 一つだけ、底が 抜けている（第6部 第2章 第1幕）
      const th = C.nui || (C.nui = cloth6('#6a5438')), sd = C.sd || (C.sd = ['#8c4c24', '#e0b058', '#5c7c3c'].map((c) => cloth6(c))), st = (a, b) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([a, b], 0.12, th, { n: [0, 0] }); };
      const pk = (u, v, w, h, n) => { cv.part({ ol: 'soft', clip: id }); cv.poly([[X(u - w), v], [X(u + w), v], [X(u + w * 0.94), v + h], [X(u - w * 0.94), v + h]], C.apron, { n: 'bevel', bw: 0.22, bs: 0.7 }); st([X(u - w * 0.94), v + 0.3], [X(u + w * 0.94), v + 0.3]); if (n % 3 === 1) for (const d of [-0.4, 0.1, 0.5]) { cv.part({ ol: 'line', clip: id, cast: false }); cv.ell(X(u + d * w), v - 0.1, 0.28, 0.24, sd[(n + 1) % 3], { bulge: 1 }); } if (n === 8) { cv.part({ ol: 'soft', clip: id, cast: false }); cv.poly([[X(u - w * 0.8), v + h - 0.3], [X(u + w * 0.8), v + h - 0.3], [X(u + w * 0.6), v + h + 0.3], [X(u - w * 0.6), v + h + 0.3]], th, {}); cv.part({ ol: 'line', cast: false }); cv.ell(X(u + 0.2), v + h + 1.0, 0.26, 0.24, sd[0], { bulge: 1 }); } };
      if (P.side) { for (let i = 0; i < 3; i++) pk(1.5 + i * 0.2, 29.0 + i * 2.05, 1.5, 1.5, i === 2 ? 8 : i); } else { for (let i = 0; i < 9; i++) { const c = i % 3 - 1, r = (i / 3) | 0; pk(c * (3.0 + r * 0.22), 28.9 + r * 2.05 + Math.abs(c) * -0.1, 1.2, 1.5, i); } }
      G('torso'); return;
    }
    if (C.S.yado) { // 宿の前かけ: 厚い 布に 紺の すじ 二本。前で むすんだ 長い ひもが 下がる（第6部 第2章 第2幕）
      const nv = C.nui || (C.nui = cloth6('#4c5c84')); for (const v of [32.6, 33.6]) { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke(P.side ? [[X(-1.4), v + 0.3], [X(4.4), v]] : [[X(-6), v - 0.2], [X(0), v + 0.3], [X(6), v - 0.2]], v < 33 ? 0.34 : 0.17, nv); }
      const k = P.side ? 2.6 : 0.4, y = 28.0; cv.part({ ol: 'line' }); cv.stroke(P.side ? [[X(-3.0), 28.2], [X(2.9), 28.0]] : bez([X(-4.8), 28.0], [X(0), 28.7], [X(4.8), 28.0], 8), 0.44, C.apron, { lw: 0.8 });
      for (const l of P.side ? [[[k, y], [k + 1.0, y + 2.2], [k + 0.5, y + 4.6]]] : [[[k, y], [k - 1.3, y + 2.2], [k - 0.9, y + 4.9]], [[k, y], [k + 1.4, y + 1.8], [k + 1.1, y + 3.9]]]) { cv.part({ ol: 'line' }); cv.stroke(bez(...l.map(([u, v]) => [X(u), v]), 7), [0.34, 0.38, 0.4, 0.42, 0.42, 0.44, 0.46, 0.5], C.apron, { lw: 0.8 }); }
      for (const s of P.side ? [1] : [-1, 1]) { cv.part({ ol: 'line' }); cv.ell(X(k + s * 0.95), y - 0.2, 0.85, 0.52, C.apron, { rot: s * 0.35 }); } cv.part({ ol: 'line' }); cv.ell(X(k), y, 0.5, 0.5, C.apron); G('torso'); return;
    }
    if (C.S.nui) { // すその ぬい目が 細かい（第6部 第1章 第4幕）
      const th = C.nui || (C.nui = cloth6('#6c7c8c')), h = P.side ? [[-0.5, 34.5], [4.1, 34.2]] : [[-5.4, 33.9], [-2.8, 34.6], [0, 34.3], [2.8, 34.6], [5.4, 33.9]], L = (a, b) => { cv.part({ ol: 'none', clip: id, cast: false }); cv.stroke([a, b], 0.13, th, { n: [0, 0] }); };
      for (const dy of [0, -0.8]) for (let i = 1; i < h.length; i++) { const [a, b] = [h[i - 1], h[i]], n = P.side ? 7 : 5; for (let k = 0; k < n; k++) { const at = (t) => [X(a[0] + (b[0] - a[0]) * t), a[1] + (b[1] - a[1]) * t + dy]; L(at((k + 0.2) / n), at((k + 0.72) / n)); } }
      if (!P.side) { cv.part({ ol: 'soft', clip: id }); cv.poly([[X(-2.2), 29.8], [X(2.2), 29.8], [X(2.0), 32.2], [X(-2.0), 32.2]], C.apron, { n: 'bevel', bw: 0.3, bs: 0.7 }); for (const u of [-1.4, -0.5, 0.5, 1.4]) L([X(u - 0.25), 30.4], [X(u + 0.25), 30.4]); }
      G('torso'); return;
    }
    if (!P.side) { cv.part({ ol: 'soft', clip: id }); cv.poly([[13.4, 30], [18.6, 30], [18.4, 32.6], [16, 33.2], [13.6, 32.6]], C.apron, { n: 'bevel', bw: 0.3, bs: 0.7 }); emblem(cv, 'star', 16, 25.6, 1.1, white6(), C.gem, { flat: true }); }
    G('torso');
  },
  fur(cv, P, C) {
    const id = wb.base(cv, P, C, { hem: 33.4, flare: 1.4, m: C.hide }), X = P.side ? P.X : (u) => 16 + u;
    for (let i = 0; i < 12; i++) { const u = (i % 4) * 2.4 - 3.6 + (Math.floor(i / 4) % 2) * 1.2, v = 24.2 + Math.floor(i / 4) * 2.6; cv.crease([[X(P.side ? u * 0.55 : u), v], [X(P.side ? u * 0.55 + 0.2 : u + 0.3), v + 1.1]], 0.15, -0.44, { parts: [id] }); }
    if (!P.back && !P.side) cv.crease([[16, 22.4], [16, 33.4]], 0.24, -0.7, { parts: [id] });
    cp.furRow(cv, C.fur, (P.side ? [-3.8, -1.9, 0, 1.9, 3.6] : [-5.8, -3.6, -1.3, 1.3, 3.6, 5.8]).map((u) => [X(u), 33.0]), 1.3);
    if (C.tusk && !P.back && !P.side) for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.lock([16 + s * 0.6, 23.4], [16 + s * 2.4, 25.4], [16 + s * 0.9, 26.8], 0.6, 0.14, C.horn); }
    wb.belt(cv, P, C, { m: tone('leather'), buckle: tone('bronze'), y: 28.4 });
  },
  kigu(cv, P, C) {
    const id = wb.base(cv, P, C, { hem: 34.4, flare: 1.7 }), X = P.side ? P.X : (u) => 16 + u;
    cv.part({ ol: 'soft', clip: id });
    if (C.S?.bones) { // ホネホネの きぐるみ（第154回）: 胸に 白い あばら骨と 背骨
      const w = C.belly, y0 = 24.6; for (let i = 0; i < 4; i++) { cv.part({ ol: 'none', clip: id, cast: false }); const y = y0 + i * 2.1, r = 4.6 - i * 0.35; cv.stroke(P.side ? [[X(0.6), y], [X(4.4), y + 0.9]] : [[16 - r, y + 0.9], [16, y], [16 + r, y + 0.9]], 0.52, w, { n: [0, 0] }); } cv.part({ ol: 'none', clip: id, cast: false }); if (!P.side) cv.stroke([[16, y0 - 1], [16, y0 + 9]], 0.6, w, { n: [0, 0] }); return;
    }
    if (P.side) cv.ell(X(3.4), 28.6, 2.7, 6.6, C.belly, { bulge: 0.7 }); else if (!P.back) cv.ell(16, 28.6, 4.5, 6.9, C.belly, { bulge: 0.7 });
    if (!P.back && !P.side) { cv.part({ ol: 'line' }); wb.bow(cv, 16, 23.4, C.C1 || (C.C1 = cloth6('#e8a03a'))); }
  },
  sailorman(cv, P, C) {
    const id = wb.base(cv, P, C, { hem: 31.4, flare: 0.3 }), X = P.side ? P.X : (u) => 16 + u, nv = C.collarM;
    if (P.back) { cv.part({ ol: 'line' }); const c = cv.cur; cv.poly([[11.6, 20.4], [20.4, 20.4], [21, 25.4], [11, 25.4]], nv, { cx: 0.8, cy: 0.3 }); edge(cv, [[11, 24.7], [21, 24.7]], c, white6(), 0.16); } else if (P.side) { cv.part({ ol: 'line' }); const c = cv.cur; cv.poly([[-2.6, 20.5], [1.6, 20.5], [2.9, 23.8], [1.2, 22.8], [-0.8, 22.6], [-1.6, 25.2], [-3.8, 25]].map(([u, v]) => [X(u), v]), nv, { cx: 0.7, cy: 0.4 }); edge(cv, [[X(-3.8), 24.5], [X(-1.8), 24.7]], c, white6(), 0.16); } else {
      cv.part({ ol: 'soft' }); const t = cv.cur; cv.poly([[14, 20.4], [18, 20.4], [16, 25]], white6(), { n: [0, 0] }); for (const y of [21.4, 22.6, 23.8]) { cv.part({ ol: 'none', clip: t, cast: false }); cv.stroke([[13.6, y], [18.4, y]], 0.24, nv, { n: [0, 0] }); }
      for (const s of [-1, 1]) { cv.part({ ol: 'line' }); const c = cv.cur, Q = (l) => l.map(([u, v]) => [16 + s * u, v]); cv.poly(Q([[1.7, 20.3], [4.5, 20.4], [5.1, 22.4], [0.2, 26], [0, 24.8]]), nv, { cx: 0.6, cy: 0.3 }); edge(cv, Q([[4.8, 22.0], [0.2, 25.4]]), c, white6(), 0.15); }
      cv.part({ ol: 'line' }); ball(cv, 16, 25.6, 0.8, C.scarfM); for (const s of [-1, 1]) { cv.part({ ol: 'line' }); cv.poly([[16, 25.8], [16 + s * 1.5, 26.2], [16 + s * 1.2, 28.2], [16 + s * 0.4, 27.6]], C.scarfM, { cx: 0.6 }); }
    }
    edge(cv, P.side ? [[X(-4), 30.8], [X(4), 30.8]] : [[10, 30.8], [22, 30.8]], id, nv, 0.26);
  },
};
const HAND_BARE = new Set(['gi', 'haori', 'hak', 'suit', 'tunic', 'school', 'sailor', 'sailorman', 'jersey', 'overall', 'apron', 'gaitou', 'leopard', 'coat', 'trav', 'robe', 'gown']);

// ───────────── 登録 ─────────────
// 葉を 色の 順に 重ねる（葉重ねのローブ）。y0 〜 y1 に 4だん、下ほど 黄・だいだい
const HA = ['#7cac48', '#a8c454', '#dcc050', '#e09448'];
function leafRows(cv, P, C, y0, y1, w, n, clip = null) {
  const M = C.haM || (C.haM = HA.map((c) => silk6(c))), X = P.side ? P.X : (u) => 16 + u, k = P.side ? 0.68 : 1;
  for (let r = n - 1; r >= 0; r--) { const y = y0 + (y1 - y0) * r / n, W = (4.4 + (w - 4.4) * Math.min(1, (r + 1.2) / n)) * k, m = Math.round(W * 2 / 1.9), h = (y1 - y0) / n + 1.5;
    for (let i = 0; i <= m; i++) { const u = -W + (i + (r % 2 ? 0.5 : 0)) * (W * 2 / m); if (u > W + 0.1) continue; if (!P.side && !P.back && C.panel && Math.abs(u) < 2.3 + r * 0.16) continue; const l = u * 0.07; cv.part({ ol: 'soft', ...(clip ? { clip } : {}) }); const id = cv.cur; cv.poly([[u - 0.5, y], [u - 1.2 + l * 0.5, y + h * 0.45], [u + l, y + h], [u + 1.2 + l * 0.5, y + h * 0.45], [u + 0.5, y]].map(([a, b]) => [X(a), b]), M[(r + (i % 3 === 2 ? 1 : 0)) % 4], { cx: 0.8, cy: 0.5 }); cv.crease([[X(u), y + 0.3], [X(u + l), y + h * 0.86]], 0.13, 0.42, { parts: [id] }); } }
}
// ひざの 当て皮（木登りの道着）
function kneePad(cv, G, L, P, m) { G('leg'); cv.part({ ol: 'line' }); const id = cv.cur, [x, y] = L.knee; cv.ell(x + (P.side ? P.facing * 0.5 : 0), y, 1.55, 1.7, m, { bulge: 0.9 }); for (const [a, b] of [[-0.8, -0.8], [0.8, 0.8]]) cv.crease([[x + a, y + b], [x + a * 0.3, y + b * 0.3]], 0.16, -0.5, { parts: [id] }); G('torso'); }
export function gearKit(cv, a, K, skin) {
  if (a.worn) return;
  const it = baseItem(a.eq?.armor);
  if (!it) return;
  const row = ARMOR.get(it.id);
  if (row?.[0] === 'keep') return; // 今の 絵の まま（元の 作品の 服）
  const { O, fem, mo } = a;
  const C0 = buildGear(it.id, it.it, fem, O.clothC), C = { ...C0, skin }, T = C.type, S = C.S, run = !!mo?.run;
  if (T === 'leopard') { Object.assign(C, { m: LEO(), tex: TEX.leopard, armTex: TEX.leopard, shoeM: satin6('#1a1622'), O: { torso: O.torso } }); }
  const bob = (P, fn) => { const b = P.side ? P.bob || 0 : 0; cv.oy += b; fn(); cv.oy -= b; };
  let G = () => {};
  K.gear = true; // よろいの 絵を ここで かいた しるし（parts に 出る）
  const mech = O.sleeveR ? { ...C, sleeve: up(O.sleeveR.lower), cuff: up(O.sleeveR.cuff || O.sleeveR.lower), arms: 'slim', puff: false, armTex: null, cuffTrim: null, trim: C.trim } : null; // 機械の 右うで（職業の からだ）
  const front = (P) => {
    if (C.haori) return;
    if (C.capelet) robe.capelet(cv, P, C);
    if (C.cape) cp.capeFront(cv, P, C); else if (C.fur) furNeck(cv, P, C);
    if (S.capelet === 'feather') featherCape(cv, P, C);
  };
  if (T === 'plate') {
    K.leg = (g, L, P) => armor.plateLeg(cv, g, L, P, C);
    K.arm = (A, P, u) => armor.plateArm(cv, A, P, C, u);
    K.torso = (P) => bob(P, () => { if (C.hip) hipCloth(cv, P, C); (P.side ? armor.plateSide : armor.plateFront)(cv, P, C); });
    K.mantle = (P) => bob(P, () => { armor.gorgetSide(cv, P, C); front(P); });
    O.glove = C.plate;
  } else if (TYPES[T]) {
    const wide = !C.slim && !C.gown && !C.open;
    K.leg = (g, L, P) => robe.bootLeg(cv, g, L, P, C);
    K.arm = (A, P, u) => (mech && A.right ? robe.slimArm(cv, A, P, mech, u) : (wide ? robe.wideArm : robe.slimArm)(cv, A, P, C, u));
    K.torso = (P) => bob(P, () => { (P.side ? robe.robeSide : robe.robeFront)(cv, P, C); if (S.mon && P.back) emblem(cv, S.mon, 16, 25.0, 2.6, C.trim, C.gem, { flat: true }); if (S.ha) leafRows(cv, P, C, 30.6, 38.2, 6.9 * (fem ? 0.95 : 1), 4); });
    K.mantle = (P) => bob(P, () => front(P));
    O.glove = null;
  } else {
    const ate = S.ate ? fab(S.ate) : null;
    K.leg = (g, L, P) => { wb.leg(cv, g, L, P, C); if (ate && !P.back) kneePad(cv, g, L, P, ate); };
    K.arm = (A, P, u) => { wb.arm(cv, A, P, mech && A.right ? mech : C, u); if (ate) { cv.part({ ol: 'line' }); cv.ell(A.el[0], A.el[1], 1.6, 1.5, ate, { bulge: 0.9 }); } };
    const body = TORSO[T] || wb.TORSO[T === 'school' || T === 'haori' ? 'gakuran' : T === 'hak' ? 'hakama' : T];
    K.torso = (P, g) => bob(P, () => {
      G = g; body(cv, P, C, g);
      if (C.yoke && !P.side) { cv.part({ ol: 'line' }); cv.poly([[-5.2, 20.6], [5.2, 20.6], [6.0, 22.6], [5.4, 23.8], [0, 24.6], [-5.4, 23.8], [-6.0, 22.6]].map(([u, v]) => [16 + u * (fem ? 0.9 : 1), v]), C.yoke, { cx: 0.84, cy: 0.5 }); if (P.back) emblem(cv, 'leaf', 16, 27.0, 1.9, C.yoke, C.gem, { flat: true }); }
      if (S.mark && !P.side && !P.back) emblem(cv, 'star', 16, 26.4, 1.9, fab(S.mark), C.gem, { flat: true });
      if (T === 'gi' && C.emb && !P.side && !P.back && C.lv > 1) emblem(cv, C.emb, 12.7, 24.5, C.lv > 2 ? 1.4 : 1.15, C.trim, C.gem, {});
      if (T === 'gi' && S.frog && !P.back && !P.side) for (const y of [23.4, 25.2, 27.0]) { cv.part({ ol: 'none' }); cv.stroke([[14.9, y], [17.1, y]], 0.26, C.trimM, { n: [0, -0.3] }); ball(cv, 16, y, 0.36, C.trimM); }
    });
    K.mantle = (P) => bob(P, () => front(P));
    if (HAND_BARE.has(T)) O.glove = null;
  }
  // ── マント・えりまき・つばさ・肩当て ──
  const keepWings = O.wings; // 職業の つばさ
  O.cape = C.cape ? { len: C.cape.len } : C.muf ? { len: 34 } : null;
  if (C.cape) K.cape = (P, where) => bob(P, () => cp.cape(cv, P, C, where, run));
  else if (C.muf) { K.cape = (P, where) => bob(P, () => mufTail(cv, P, C, where, run)); }
  K.neckwear = (P) => bob(P, () => {
    if (C.muf) mufNeck(cv, P, C);
    else if (T === 'school' || T === 'haori') stand(cv, P, C.yoke || C.m, C.lv > 1 ? C.btn : white6());
    else if (T === 'suit' && (P.back || P.side)) stand(cv, P, C.shirt, null, { h: -0.6 });
    else if (T === 'overall' || T === 'jersey') stand(cv, P, C.m, null, { open: true });
  });
  if (C.wings && !keepWings) { O.wings = C.wings; K.wings = (P, where) => bob(P, () => cp.wings(cv, P, C, where, mo)); }
  O.pauldron = C.pad || (T === 'leather' ? { kind: 'leather' } : null);
  if (O.pauldron) K.pauldron = (P, A) => { if (!pads2(cv, P, A, C, T === 'leather' ? 'leather' : C.pad.kind)) armor.pauldron(cv, P, A, C); };
  O.usekh = null;
  // ── つけたし: 職業の からだの もの（こうら・鈴 など）は 今の 部品 ──
  const gown = (P) => { if (P.side || P.back) G('cape'); else G('skirt', null, { y0: 27, y1: 38 }); haori(cv, P, C.haori); if (C.haori.half) halfHaori(cv, P, C.haori); G('torso'); };
  K.deco = (P, where) => {
    if (where === 'over' && C.haori) bob(P, () => gown(P));
    if (where === 'neck' && !P.side && !P.back) { front(P); if (C.haori && C.fur) furNeck(cv, P, C); }
    if (where === 'neck' && P.side && C.haori && C.fur) bob(P, () => furNeck(cv, P, C));
    if (where === 'backTop') { if (C.capelet && !C.cape) robe.capelet(cv, P, C); if (C.fur && !C.cape) furNeck(cv, P, C); if (S.capelet === 'feather') featherCape(cv, P, C); }
    drawR26(cv, P, O, where);
  };
  // きらめき: いちばん 上の 段と、強化した 品
  const spark = C.lv > 3 ? 3 : it.plus > 0 ? 1 : 0;
  if (spark) K.shine = (P) => bob(P, () => {
    const on = new Set([C.trim, C.gem, C.plate, C.p2, C.main, C.sash, C.lapel, C.cape?.m, C.cape?.m2, C.m, C.obi, C.haori?.m, C.muf?.m, C.trimM]), t = mo ? mo.t : 0.1, Q = P.side ? [[P.X(-0.4), 21.0], [P.X(-6.4), 36.6], [P.X(2.4), 28.4]] : P.back ? [[16 - 6.8, 21.4], [17.4, 28.0], [16 + 7.2, 36.4]] : [[16 - 7.4, 21.0], [16 + 6.6, 21.2], [17.0, 28.2]];
    Q.slice(0, spark).forEach(([x, y], i) => { const v = Math.sin((t + i * 0.37) * Math.PI * 2); if (v > 0.25) glint(cv, x, y, v > 0.75 ? 3 : 2, on); });
  });
}
// 片身がわり: みぎ半分だけ ちがう 色
function halfHaori(cv, P, D) {
  if (P.side) return;
  const s = P.back ? 1 : -1, n = cv.w * cv.h, x0 = cv.X(16);
  for (let i = 0; i < n; i++) if (cv.m[i] === D.m && ((i % cv.w) - x0) * s > 0) cv.m[i] = D.half;
}
