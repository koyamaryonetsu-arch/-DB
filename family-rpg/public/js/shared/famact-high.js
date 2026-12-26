// 横から見る 冒険の ★4・★5 の 計算（famact-phys.js から 読む。画面・サーバー・テストで 同じ 物）: 突風・落雷・海竜 ネブラスの 動き
//   どれも「札」か「時こく」だけで きまるので、通信が おくれても 同じ 時に 同じ 事が おこる
import { WIND, BOLT, NEB, hash } from './data/famact-high.js';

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
  return z.slots.map((l, i) => { const p = l[Math.floor(hash(z.key, n, i) * l.length)]; return { x: p[0], y: p[1], k: cl(u / BOLT.mark), on: u >= BOLT.mark ? Math.max(0.001, (u - BOLT.mark) / BOLT.hit) : 0, n }; });
}
export const boltBox = (o) => ({ x0: o.x - BOLT.r * 0.92, x1: o.x + BOLT.r * 0.92, y0: -9, y1: o.y });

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
