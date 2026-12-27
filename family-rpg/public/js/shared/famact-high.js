// 横から見る 冒険の ★4・★5 の 計算（famact-phys.js から 読む。画面・サーバー・テストで 同じ 物）: 突風・落雷・海竜 ネブラスの 動き
//   どれも「札」か「時こく」だけで きまるので、通信が おくれても 同じ 時に 同じ 事が おこる
import { WIND, BOLT, NEB, SKY, GAR, hash } from './data/famact-high.js';

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const FARBOX = { x0: -999, x1: -998, y0: -999, y1: -998 }; // どこにも 当たらない

// ───── 突風 ─────
// { up: ふき流しの 上がり方 0〜1（1 … 真横）, warn: 0〜1（真横に なってから 風まで）, on: 0〜1（ふいて いる 間）, n: 何回めか, left: ふく まで（ミリ秒） }
export function gustAt(w, t) {
  const T = WIND.every, q = (((t + w.off) % T) + T) % T, b = T - WIND.blow, a = b - WIND.warn, r = a - WIND.rise;
  return { up: q >= a ? 1 : q > r ? (q - r) / WIND.rise : q < 500 ? 1 - q / 500 : 0, warn: q >= a && q < b ? (q - a) / WIND.warn : 0, on: q >= b ? Math.max(0.001, (q - b) / WIND.blow) : 0, n: Math.floor((t + w.off) / T), left: q < b ? b - q : 0 };
}
export const windOf = (L, x) => L.winds.find((w) => x > w.x0 && x < w.x1) || null;

// ───── 落雷 ─────
// 今 見えて いる 輪: [{ x, y, k: 0〜1（輪が せばまる）, on: 0〜1（落ちて いる 間）, n }]
export function boltsAt(z, t) {
  const n = Math.floor((t + z.off) / BOLT.every), u = t + z.off - n * BOLT.every - (BOLT.every - BOLT.mark - BOLT.hit);
  if (u < 0) return [];
  if (z.w) { const h = t - u + BOLT.mark; if ([h - 250, h + BOLT.hit].some((q) => { const g = gustAt(z.w, q); return g.warn || g.on; })) return []; } // 突風で ふんばって いる 時には 落ちない（どちらかしか よけられない 事が ない ように）
  return z.slots.map((l, i) => { const p = l[Math.floor(hash(z.key, n, i) * l.length)]; return { x: p[0], y: p[1], k: cl(u / BOLT.mark), on: u >= BOLT.mark ? Math.max(0.001, (u - BOLT.mark) / BOLT.hit) : 0, n }; });
}
export const boltBox = (o) => ({ x0: o.x - BOLT.r * 0.92, x1: o.x + BOLT.r * 0.92, y0: -9, y1: o.y });

// ───── ★5 竜の 動き ─────
// z … 道の 所（L.skies）。返す { k: 'tilt'|'dive', d: 低い 方 ±1, n, warn: 0〜1, on: 0〜1, u: はじまってから（ミリ秒）, left: はじまる まで, lean: 今の かたむき -1〜1 } か null
const hazOf = (k, d, n, u) => { // u … はじまりから（前ぶれは マイナス）
  const D = SKY[k].on; if (u < -SKY.warn || u > D + 500) return null;
  return { k, d, n, u, warn: u < 0 ? (u + SKY.warn) / SKY.warn : 0, on: u >= 0 && u < D ? Math.max(0.001, u / D) : 0, left: Math.max(0, -u), lean: k === 'tilt' ? d * (u < 0 ? 0.25 * ease(cl((u + SKY.warn) / 500)) : u < D ? 0.25 + 0.75 * ease(cl(u / 500)) : 1 - ease(cl((u - D) / 500))) : 0 };
};
export function skyAt(z, t) { const n = Math.floor((t + z.off) / SKY.every); return hazOf(z.kinds[n % z.kinds.length], hash(z.key, n) < 0.62 ? -1 : 1, n, t + z.off - n * SKY.every - (SKY.every - 500 - SKY[z.kinds[n % z.kinds.length]].on)); }
export const skyOn = (L, x) => L.skies.find((z) => x > z.x0 && x < z.x1) || null;
// ボスの 部屋の 竜の 動き（札 { k, t, d }。t … はじまる 時こく）
export const bossSky = (h, t) => (h ? hazOf(h.k, h.d, Math.floor(h.t), t - h.t) : null);
// 転がる 鉄球 [{ x, y（下）, a 回り, i }]
export function ballsAt(z, h) {
  if (!h || h.k !== 'tilt' || h.u < 0) return [];
  const T = SKY.tilt, l = [];
  T.at.forEach((at, i) => {
    const u = h.u - at; if (u < 0) return;
    const s = T.v * (u / 1000 - 0.28 * (1 - Math.exp(-u / 280))), x = h.d > 0 ? z.x0 + s : z.x1 - s; if (s > z.x1 - z.x0) return;
    const p = z.ups.find((q) => x > q.a && x < q.b);
    l.push({ x, y: z.y - (p ? Math.sin(((x - p.a) / (p.b - p.a)) * Math.PI) ** 0.7 * p.h : 0), a: (h.d * s) / T.r, i });
  });
  return l;
}
export const ballBox = (o) => ({ x0: o.x - 0.42, x1: o.x + 0.42, y0: o.y - 1, y1: o.y });

// ───── 黒翼の将 ガルザード ─────
// 札 { w: 'gar', m, t, x, y: 床, a, b, d, dur, to?: うつる 先・斧の 落ちる 所, from?: なぎはらいの 前に いた 所, n?: 斧の 何回めか, y0?: 落ちはじめの 高さ, up?: 空から（1）, pts?: 槍の ささる 所, lay?, z? }
export function garDur(s) {
  const G = GAR;
  if (s.m === 'spear') return G.spear.wind + (s.pts.length - 1) * G.spear.gap + G.spear.fly + G.spear.after;
  if (s.m === 'axe') return (s.n ? G.axe.next : G.axe.wind) + G.axe.hit + G.axe.after;
  if (s.m === 'mow') return G.mow.wind + ((s.c || G.mow.n) - 1) * G.mow.gap + G.mow.on + G.mow.after;
  if (s.m === 'fall') return G.fall + s.lay;
  return G[s.m] ?? 900;
}
export const garAir = (s) => s.w === 'gar' && (s.m === 'hover' || s.m === 'spear' || (s.m === 'axe' && !!s.up) || s.m === 'rise'); // 空に いる（当たると 落ちる）
// 返す: nebAt と 同じ 形 ＋ y … 足の 高さ・spears [{ x, y, a 向き, st: 'mark'|'air'|'stuck', to, k }]・sky … 技だけが とどく 四角・axe（斧を ふる 0〜1）
export function garAt(s, t) {
  const G = GAR, u = t - s.t, hi = s.y - G.up, o = { x: s.x, y: s.y, d: s.d, pose: 'idle', k: 0, hurt: [], balls: [], rocks: [], waves: [], spears: [], zone: null, box: null, sky: null, mark: null, lay: null, swing: null, air: 0 };
  const bob = Math.sin(t / 330) * 0.14, body = () => { o.box = { x0: o.x - G.w / 2, x1: o.x + G.w / 2, y0: o.y - G.h, y1: o.y - (o.air ? 1.6 : 0) }; if (o.air > 0.4) o.sky = { x0: o.x - 1.9, x1: o.x + 1.9, y0: o.y - G.h, y1: s.y }; };
  if (s.m === 'roar') { const q = cl(u / 1100); o.pose = u > 1100 ? 'roar' : 'fly'; o.k = cl((u - 1100) / 300) * cl((s.dur - u) / 300); o.air = 1; o.y = hi - 9 * (1 - ease(q)) + bob; o.box = FARBOX; return o; }
  if (s.m === 'hover') { const q = cl(u / s.dur); o.pose = 'fly'; o.air = 1; o.x = s.x + ((s.to ?? s.x) - s.x) * ease(q); o.y = hi + bob; body(); return o; }
  if (s.m === 'spear') {
    const S = G.spear, i = Math.floor((u - S.wind + 330) / S.gap); o.air = 1; o.y = hi + bob;
    o.pose = u < S.wind ? 'wind' : i < s.pts.length && (u - S.wind + 330) % S.gap < 330 ? 'aim' : 'throw'; o.k = u < S.wind ? cl(u / S.wind) : 1;
    s.pts.forEach((X, n) => {
      const v = u - S.wind - n * S.gap, hx = o.x + s.d * 1.5, hy = hi - 3.1, dx = X - hx, dy = s.y - 0.55 - hy, a = Math.atan2(dy, dx); if (v > S.fly + S.stuck) return;
      if (v < 0) { o.spears.push({ x: hx, y: hy, a, st: 'mark', to: X, k: cl((v + S.wind * 0.75) / (S.wind * 0.75)), n }); return; }
      const f = v / S.fly; if (f < 1) { const x = hx + dx * f, y = hy + dy * f; o.spears.push({ x, y, a, st: 'air', to: X, k: f, n }); if (f > 0.35) o.hurt.push({ x0: x - 0.5, x1: x + 0.5, y0: y - 0.55, y1: y + 0.55, g: `b${n}`, from: x - Math.sign(dx || 1) * 0.7 }); } else o.spears.push({ x: X, y: s.y - 0.55, a, st: 'stuck', to: X, k: (v - S.fly) / S.stuck, n });
    });
    body(); return o;
  }
  if (s.m === 'fall') { const y0 = s.y0 ?? hi, q = cl(u / G.fall); if (q < 1) { o.pose = 'fall'; o.k = q; o.y = y0 + (s.y - y0) * q * q; o.box = FARBOX; } else { const v = u - G.fall; o.pose = 'lay'; o.k = v / s.lay; o.lay = { u: v, left: Math.max(0, s.lay - v) }; body(); } return o; }
  if (s.m === 'axe') {
    const A = G.axe, w = s.n ? A.next : A.wind, go = ease(cl((u - w * 0.62) / (w * 0.38))), at = s.to - s.d * 1.7; o.x = s.x + (at - s.x) * go;
    if (u < w) { o.pose = 'raise'; o.k = u / w; o.y = s.y - (s.up ? G.up * (1 - go) : Math.sin(go * Math.PI) * 1.4); o.air = s.up && go < 0.7 ? 1 : 0; o.mark = { x: s.to, r: A.r, k: o.k }; body(); return o; }
    o.x = at; const h = u - w; o.pose = 'chop'; o.k = cl(h / A.hit); if (h < A.hit) { o.hurt.push({ x0: s.to - A.r, x1: s.to + A.r, y0: s.y - A.h, y1: s.y }); o.mark = { x: s.to, r: A.r, k: 1 }; } body(); return o;
  }
  if (s.m === 'mow') {
    const M = s.c ? { ...G.mow, n: s.c } : G.mow; let i = Math.floor((u - M.wind) / M.gap); i = cl(i, -1, M.n - 1); const v = u - M.wind - Math.max(0, i) * M.gap, X = (n) => Math.max(s.a + 1.6, Math.min(s.b - 1.6, s.x + s.d * M.step * n));
    if (i < 0) { o.pose = 'mowup'; o.k = cl(u / M.wind); o.x = (s.from ?? s.x) + (X(0) - (s.from ?? s.x)) * ease(cl(o.k * 1.5)); } else { const next = cl((v - M.on - 60) / (M.gap - M.on - 60)); o.x = X(i + (i < M.n - 1 ? ease(next) : 0)); o.pose = v < M.on ? 'mow' : i < M.n - 1 ? 'mowup' : 'chop'; o.k = v < M.on ? v / M.on : i < M.n - 1 ? next : 1; if (v < M.on) o.hurt.push({ x0: s.d > 0 ? o.x : o.x - M.len, x1: s.d > 0 ? o.x + M.len : o.x, y0: s.y - M.h, y1: s.y, g: `m${i}`, from: o.x }); }
    o.swing = { i: Math.max(0, o.pose === 'mowup' && i >= 0 ? i + 1 : i), n: M.n, d: s.d, len: M.len, h: M.h, on: o.pose === 'mow' }; body(); return o;
  }
  if (s.m === 'rise') { const q = ease(cl(u / G.rise)); o.pose = 'fly'; o.air = q; o.y = s.y - G.up * q; body(); return o; }
  if (s.m === 'down') { const q = cl(u / 500), y0 = s.y0 ?? s.y; o.pose = 'down'; o.k = cl(u / 900); o.y = y0 + (s.y - y0) * q * q; o.box = FARBOX; return o; }
  o.k = u / s.dur; body(); return o; // rest
}

// ───── 海竜 ネブラス ─────
// 札 { w: 'neb', m, t, x, y: 橋の 高さ, a, b: 橋の はし, d: 首の 出る 向き（1 … 左から 右を 向く）, dur, to?: 影の 行く 先, pts?: かみつく 所（じゅんに）, lay?: 頭が 乗る 時間, z?: 目を 回す, n?: なぎはらう 回数 }
export const biteAt0 = (i) => (i ? NEB.bite.wind + (i - 1) * NEB.bite.next + i * (NEB.bite.hit + NEB.bite.back) : 0); // i 回めの 影が 止まる 時
export function nebDur(s) {
  const B = NEB.bite, S = NEB.sweep;
  if (s.m === 'bite') { const i = s.pts.length - 1; return biteAt0(i) + (i ? B.next : B.wind) + B.hit + s.lay + B.sink; }
  if (s.m === 'sweep') return S.wind + S.go + (s.n - 1) * (S.gap + S.go) + S.after;
  return s.m === 'roar' ? NEB.roar : NEB.dive[0];
}
// 頭が 橋に 乗って いる 間の はじまりと おわり（札の はじまりから。かみつき だけ）
export function layAt(s) { if (s.m !== 'bite') return null; const i = s.pts.length - 1, a = biteAt0(i) + (i ? NEB.bite.next : NEB.bite.wind) + NEB.bite.hit; return [a, a + s.lay]; }
export const softAt = (s, t) => { const l = s.w === 'neb' && layAt(s); return !!l && t - s.t >= l[0] - 60 && t - s.t <= l[1] + 120; }; // 技が 2倍 効く 間
// 返す: famact-phys.js の bossAt と 同じ 形 ＋ up … 頭の 高さ（橋から 上へ マス。-3 より 下 … 海の 中）・shade … 影・mark … 赤い 輪・band … 青い 帯・lay
export function nebAt(s, t) {
  const u = t - s.t, o = { x: s.x, y: s.y, d: s.d, pose: 'dive', k: 0, hurt: [], balls: [], rocks: [], waves: [], zone: null, up: -5, box: FARBOX, shade: null, mark: null, band: null, lay: null };
  if (s.m === 'roar') { const q = cl(u / 700), e = cl((s.dur - u) / 500); o.pose = 'roar'; o.k = cl((u - 500) / 400) * e; o.up = -5 + 6.4 * ease(q) * ease(e); return o; }
  if (s.m === 'dive') { const q = cl(u / s.dur); o.x = s.x + ((s.to ?? s.x) - s.x) * (q * q * (3 - 2 * q)); o.shade = { x: o.x, k: cl(u / 300) * 0.55 }; return o; }
  if (s.m === 'bite') {
    const B = NEB.bite, n = s.pts.length; let i = 0; while (i < n - 1 && u >= biteAt0(i + 1)) i++;
    const wind = i ? B.next : B.wind, q = u - biteAt0(i), to = s.pts[i], from = i ? s.pts[i - 1] : s.x, last = i === n - 1;
    o.i = i;
    if (q < wind) { // 影が 走って 来て 止まる → 首が のび上がる
      const g = cl(q / (wind * 0.4)), up = cl((q - wind + 480) / 400);
      o.pose = 'wind'; o.k = cl(q / wind); o.x = from + (to - from) * (1 - (1 - g) ** 2); o.shade = { x: o.x, k: 1 }; o.mark = { x: to, r: B.r, k: o.k }; o.up = -5 + 7.6 * ease(up); if (i && q < B.back) o.up = Math.max(o.up, 0.1 - 5 * (q / B.back)); if (up > 0) o.x = to;
      return o;
    }
    const h = q - wind; o.x = to;
    if (h < B.hit) { o.pose = 'hit'; o.k = h / B.hit; o.up = 2.6 * (1 - (h / B.hit) ** 2); o.hurt.push({ x0: to - B.r, x1: to + B.r, y0: s.y - B.h, y1: s.y }); o.mark = { x: to, r: B.r, k: 1 }; return o; }
    if (!last) { o.pose = 'back'; o.up = -5 * cl((h - B.hit) / B.back); return o; }
    const v = h - B.hit;
    if (v < s.lay) { o.pose = 'lay'; o.k = v / s.lay; o.lay = { u: v, left: s.lay - v }; o.up = Math.sin(v / 260) * 0.06; o.box = { x0: to - NEB.w / 2, x1: to + NEB.w / 2, y0: s.y - NEB.h, y1: s.y }; } else { o.pose = 'back'; o.up = -5 * ease(cl((v - s.lay) / B.sink)); }
    return o;
  }
  if (s.m === 'sweep') {
    const S = NEB.sweep, w = S.gap + S.go; let i = 0, q = u - S.wind; while (i < s.n - 1 && q >= S.go + (S.gap * 0.35)) { q -= w; i++; }
    const d = i % 2 ? -s.d : s.d, x0 = d > 0 ? s.a - 3 : s.b + 3, x1 = d > 0 ? s.b + 3 : s.a - 3, wind = i ? S.gap * 0.65 : S.wind;
    o.d = d; o.i = i; o.band = { d, k: cl((q + wind) / wind), h: S.h, on: q >= 0 && q < S.go };
    if (q < 0) { o.pose = 'wind'; o.k = o.band.k; o.x = x0; o.up = i ? 0.1 : -5 + 5.1 * ease(cl((q + wind) / 500)); return o; }
    if (q < S.go) { const f = q / S.go; o.pose = 'hit'; o.k = f; o.x = x0 + (x1 - x0) * f; o.up = 0.1; o.hurt.push({ x0: o.x - S.w, x1: o.x + S.w, y0: s.y - S.h, y1: s.y, g: `s${i}`, from: o.x - d * 1.4 }); o.box = { x0: o.x - 1.6, x1: o.x + 1.6, y0: s.y - 2.2, y1: s.y }; return o; }
    o.pose = 'back'; o.x = x1; o.band = null; o.up = 0.1 - 5.1 * cl((q - S.go) / S.after); return o;
  }
  if (s.m === 'down') { o.pose = 'down'; o.k = cl(u / 900); o.up = -0.9 * cl((u - 2200) / 1600) * 6; o.box = FARBOX; }
  return o;
}
const ease = (q) => q * q * (3 - 2 * q);
