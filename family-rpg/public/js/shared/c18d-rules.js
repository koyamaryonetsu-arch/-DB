// 第6部 第1章 第4幕「からの巣」の しかけの きまり（画面と サーバーで おなじ 計算）※ ネタバレ注意（docs/part6/plan-c18d.md の 3章）
//   ・フウラの 重さ: 止まり木に フウラが とまると、枝が 下がって 上の 段への 道に なる。白い 皮は フウラが 降りると もどる・黒い 皮は もどらない（冒険の 印に のこる）
//   ・落ちる 巣: 静か → きしむ（音と ゆれ）→ 落ちる → … を くり返す。落ちた 所に いると 痛くて、少しの 間 羽だらけで 足が おそい（場所は かわらない）
//   ・木の 息: 8秒 上がる → 8秒 止まる。上がる 間は、葉の 船で 上の 足場へ・根の 橋の 上では 体が うく。止まる 間は、根の 橋を 歩いて わたれる。はしごは いつでも（どちらの 間でも 進める）
export const FALL18D = { calm: 4600, warn: 1400, fall: 700, rate: 0.06, slow: 3000 };
const CYCLE = FALL18D.calm + FALL18D.warn + FALL18D.fall, mod = (v, n) => ((v % n) + n) % n;
export const fallMs = (t, now) => mod(now + t.x * 1370 + t.y * 2090, CYCLE);
export function fallAt(t, now) { const m = fallMs(t, now); return m < FALL18D.calm ? 0 : m < FALL18D.calm + FALL18D.warn ? 1 : 2; } // 0 静か・1 きしむ・2 落ちる
export const IKI18D = { up: 8000, still: 8000, warn: 1500 };
export function ikiAt(now) { // { up 上がって いる, k 0〜1, warn もうすぐ 上がる（葉が ふるえる）}
  const m = mod(now, IKI18D.up + IKI18D.still), up = m < IKI18D.up, t = up ? m : m - IKI18D.up;
  return { up, k: t / (up ? IKI18D.up : IKI18D.still), warn: !up && t >= IKI18D.still - IKI18D.warn };
}
// 道の 線（[[x, y], …]）を、長さで たどる
export function track18(pts) {
  const seg = []; let len = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], n = Math.hypot(c - a, d - b); seg.push({ a, b, c, d, n, s: len }); len += n; }
  const at = (p) => { const v = Math.max(0, Math.min(len, p)), e = seg.find((q) => v <= q.s + q.n) || seg[seg.length - 1], u = e.n ? (v - e.s) / e.n : 0; return { x: e.a + (e.c - e.a) * u + 0.5, y: e.b + (e.d - e.b) * u + 0.5 }; };
  const near = (x, y) => { let best = 0, bd = 1e9; for (let p = 0; p <= len; p += 0.5) { const q = at(p), d = Math.hypot(q.x - x, q.y - y); if (d < bd - 1e-6) { bd = d; best = p; } } return { p: best, d: bd }; };
  return { len, at, near };
}
export const dir18 = (dx, dy, old = 'down') => (Math.abs(dx) + Math.abs(dy) < 1e-3 ? old : Math.abs(dx) > Math.abs(dy) * 1.2 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
// 印と 印の 間だけ 立つ しるし（人・置き物の 出し入れ。画面と サーバーで おなじ）: '@…' → [この 印の 後, この 印の 前]
export const SPAN18D = { '@yo18d': ['c18d_start', 'c18d_doors'], '@hi18d': ['c18d_m_lc', 'c18d_doors'], '@asa18d': ['c18d_doors', 'c18d_told'], '@ko18d': ['c18_act3', 'c18d_start'], '@miti18d': ['c18d_told', 'c18_act4'], '@oru18d': ['c18_act4', 'c18d_m_oruka'] };
export const span18 = (k, has) => { const s = SPAN18D[k]; return s ? !!has(s[0]) && !has(s[1]) : undefined; }; // yo … 灯を つけて 回る 夜・hi … 灯の番の 人が 戸口に いる・asa … 朝の 広場まで・ko … 帰りを 待つ 二日・miti … おかみが 町に いない
