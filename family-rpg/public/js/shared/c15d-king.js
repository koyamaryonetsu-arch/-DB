// 第5部 第1章 第4幕（第154回）: フィールドを 歩く 大あごの王（場所・足・足音・見つかる 所。時刻だけで きまる ＝ 全員に おなじに 見える）
//   map.king = { path: [[x, y]…]（行って もどる）, s?（大きさ 0.8）, speed?（1秒に 1.6マス）, wait?（かどで 立ちどまる ミリ秒 2600）, flag?, not? }。描くのは client/render/c15d-king.js
//   ※ 12/24 に 消えた ファイルを、記録から もどした もの（2つの 定数・関数は 元の まま）
const mod = (a, b) => ((a % b) + b) % b;
export const KING = { stride: 62, duty: 0.62, lift: 20, hip: 102, side: 0.5, s: 0.8 }; // stride … 足が ついて いる 間に すすむ 長さ（ドット。s = 1）
export const KING_STEP = KING.stride / KING.duty / 16; // 1しゅう（2歩）で すすむ マス（s = 1）
const legsOf = (k) => { const out = []; let at = 0; const v = k.speed || 1.6, w = k.wait ?? 2600, P = k.path, L = [...P, ...P.slice(1, -1).reverse()]; let d = 0; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), T = len / v * 1000; out.push({ t0: at, a, b, len, T, d0: d, w }); at += T + w; d += len; } return { list: out, total: at, dist: d }; };
const memo = new WeakMap();
// いま どこ → { x, y, dir（-1 左・1 右）, s, dist（歩いた マス）, act, look（立ちどまって いる 間 0〜1） }
export function kingNow(k, now) {
  if (!k?.path || k.path.length < 2) return null;
  let M = memo.get(k); if (!M) memo.set(k, (M = legsOf(k)));
  const t = mod(now, M.total), n = Math.floor(now / M.total) % 1000, e = M.list.findLast((q) => q.t0 <= t), u = t - e.t0, r = Math.min(1, e.T ? u / e.T : 1), dx = e.b[0] - e.a[0], prev = M.list[(M.list.indexOf(e) + M.list.length - 1) % M.list.length];
  const face = dx || prev.b[0] - prev.a[0] || -1;
  return { x: e.a[0] + dx * r, y: e.a[1] + (e.b[1] - e.a[1]) * r, dir: face < 0 ? -1 : 1, s: k.s || KING.s, dist: n * M.dist + e.d0 + e.len * r, go: r < 1 && e.len ? 1 : 0, act: '', look: r < 1 ? 0 : Math.sin(Math.min(1, (u - e.T) / Math.max(1, e.w)) * Math.PI) };
}
// 足 2本 → [{ side（-1 おく・1 手前）, dx（前が ＋。ドット）, up, down, p }]
export function kingFeet(d) {
  return [-1, 1].map((side) => {
    if (!d.go) return { side, dx: side > 0 ? 11 : -17, up: 0, down: true, p: 0 };
    const p = mod(d.dist / (KING_STEP * d.s) + (side > 0 ? 0 : 0.5), 1), S = KING.stride;
    if (p < KING.duty) return { side, dx: S * (0.5 - p / KING.duty), up: 0, down: true, p };
    const q = (p - KING.duty) / (1 - KING.duty), e = q * q * (3 - 2 * q); return { side, dx: S * (e - 0.5), up: KING.lift * Math.sin(Math.PI * q), down: false, p };
  });
}
// a 〜 b（ミリ秒）の 間に ついた 足 → [{ x, y, s }]（地ひびき・音・砂ぼこり。map.king 用）
export function kingSteps(k, a, b) {
  const A = kingNow(k, a), B = kingNow(k, b); if (!A || !B || b <= a || b - a > 1000 || !B.go) return [];
  const u = (d, side) => Math.floor(d.dist / (KING_STEP * d.s) + (side > 0 ? 0 : 0.5)); return [-1, 1].filter((side) => u(B, side) > u(A, side)).map((side) => ({ x: B.x + B.dir * (KING.stride / 32) * B.s, y: B.y + side * KING.side * B.s, s: B.s }));
}
// 見つかる: 顔の 前の ひろい 所（r … マス）。骨の かげに いるか どうかは 物語の がわで
export function kingSees(d, x, y, r = 7) { const hx = d.x + d.dir * 6 * d.s, ax = (x - hx) * d.dir; return ax > -2 && ax < r && Math.abs(y - d.y) < 2 + Math.max(0, ax) * 0.45; }
