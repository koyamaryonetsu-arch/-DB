// 第5部: 首長の 群れ（第150回）。どこに いるかは 時こくだけで きまる ＝ サーバーも 家族の 画面も、みんな おなじ
//   map.herd = { y（通り道。マス）, x0, x1（ひとまわりの はし）, dir: 'left' | 'right', speed?, flag?, list: [{ s（大きさ）, off（うしろへ 何マス）, dy?, stand?（立ち止まる）, x?, dir?, 第151回: show（出る 時の 条件。画面だけ）・beat（その場で 足ぶみ。1回の ミリ秒）・walk（その場で 歩く。地面の 方が 流れる）・sunk（ぬかるみに しずんで いる） }] }
//   herdNow … いまの 1ぴきずつ { i, s, x, y, dir, stand, C（1歩の まわり。ミリ秒）, t, feet }
//   footSpots … 足の 場所（マス）／footfalls … その 間に 足が 下りた 所（しりもち・ゆれ）／underFoot … 下りて くる 足の 下か／herdCovers … 体の うしろか
// 絵の ざひょう（ドット。x は 頭の 方が マイナス、y は 下が プラス。体の まん中が 0）。render/c15-dino.js と おなじ 数字
export const LONGNECK = {
  h: 98, hipF: [-46, 10], hipH: [46, 8], thigh: 48, shin: 44, gap: 0.95, // gap … 手前と おくの 足の はなれ（マス。大きさ 1 で）
  cycle: 5400, stride: 64, duty: 0.7, lift: 13,
  legs: [['H', 1, 0], ['F', 1, 0.24], ['H', -1, 0.5], ['F', -1, 0.74]], // [足, 手前 1・おく −1, ずれ]
};
const DEFAULT_HERD = [{ s: 0.72, off: 0 }, { s: 0.3, off: 11, dy: 0.8 }, { s: 0.64, off: 24, dy: -0.3 }], mod = (a, n) => ((a % n) + n) % n;
const cycleOf = (s) => LONGNECK.cycle * (s / 0.72);
export const HERD_SPEED = (LONGNECK.stride * 0.72) / 16 / LONGNECK.cycle; // マス／ミリ秒（およそ 1びょうに 半マス）

export function herdNow(herd, now) {
  if (!herd) return [];
  const list = herd.list || DEFAULT_HERD, dir = herd.dir === 'right' ? 1 : -1, x0 = herd.x0 ?? -26, x1 = herd.x1 ?? 120, span = x1 - x0, v = HERD_SPEED * (herd.speed || 1);
  return list.map((e, i) => {
    const s = e.s || 0.72, C = cycleOf(s) / (herd.speed || 1), d = v * now - (e.off || 0), p = mod(d, span);
    const x = e.stand ? e.x : dir > 0 ? x0 + p : x1 - p;
    return { i, s, x, y: (herd.y ?? 0) + (e.dy || 0), dir: e.stand ? (e.dir === 'right' ? 1 : -1) : dir, stand: !!e.stand, C, t: now + i * 1370, feet: e.beat ? beatFeet(s, e.beat, now) : feetAt(s, C, v, e.stand && !e.walk ? null : now + i * 977), ...(e.show ? { show: e.show } : {}), ...(e.walk ? { walk: true } : {}), ...(e.sunk ? { sunk: true } : {}) };
  });
}
// その場で 足ぶみ（第151回）: beat ミリ秒ごとの はじめに 1本ずつ、みんな そろって ドシン（world/qv-scenes-c15b.js と おなじ 時計）
function beatFeet(s, beat, now) {
  const n = Math.floor(now / beat), p = mod(now, beat), up = beat * 0.42;
  return LONGNECK.legs.map(([leg, side, ph], i) => { const lift = p > beat - up && mod(n + 1, 4) === i, on = mod(n, 4) === i; return { leg, side, dx: (ph - 0.35) * 8 * s, up: lift ? Math.sin(((p - beat + up) / up) * Math.PI * 0.94) * LONGNECK.lift * 1.5 * s : 0, down: !lift, k: on ? p : 9999 }; });
}
// 足の 場所。t = null … 立って いる
export function feetAt(s, C, v, t) {
  const L = LONGNECK, D = L.duty, S = v * C * D * 16; // ついて いる 間に 体が すすむ 長さ（ドット）
  return L.legs.map(([leg, side, ph]) => {
    if (t === null) return { leg, side, dx: (ph - 0.35) * 8 * s, up: 0, down: true, k: 9999 };
    const p = mod(t / C + ph, 1);
    if (p < D) return { leg, side, dx: S * (0.5 - p / D), up: 0, down: true, k: p * C }; // k … 下りてから（ミリ秒）
    const q = (p - D) / (1 - D), e = q * q * (3 - 2 * q);
    return { leg, side, dx: S * (e - 0.5), up: Math.sin(q * Math.PI) * L.lift * s, down: false, k: -1, q };
  });
}
// 1ぴきの 足の 場所（マス）: [{ x, y, s, k, down, side }]
export const footSpots = (d) => d.feet.map((f) => { const r = ((f.leg === 'F' ? LONGNECK.hipF : LONGNECK.hipH)[0] * d.s - f.dx) / 16; return { x: d.x + (d.dir > 0 ? -r : r), y: d.y + f.side * LONGNECK.gap * d.s, s: d.s, k: f.k, q: f.q, down: f.down, side: f.side }; });
// last 〜 now の 間に 足が 下りた 所
export function footfalls(herd, last, now) {
  if (!herd || !(now > last)) return [];
  const w = Math.min(now - last, 1200);
  return herdNow(herd, now).filter((d) => !d.stand).flatMap((d) => footSpots(d).filter((f) => f.k >= 0 && f.k < w).map((f) => ({ ...f, i: d.i })));
}
// 下りて くる（下りた ばかりの）足の 下に いるか。いれば その 足
export function underFoot(herd, x, y, now) {
  for (const d of herdNow(herd, now)) if (!d.stand) for (const f of footSpots(d)) if ((f.down ? f.k >= 0 && f.k < 120 : f.q > 0.72) && Math.hypot(f.x - x, (f.y - y) * 1.3) < 1.15 * (f.s / 0.72)) return f;
  return null;
}
// 体に かくれるか（list … herdNow の ならび）
export const herdCovers = (list, x, y) => (list || []).some((d) => { const u = (x - d.x) * d.dir / d.s, w = (d.y - y) / d.s; return w > 1.4 && ((Math.abs(u) < 4.4 && w > 2.4 && w < 8.6) || (u >= 4.4 && u < 10.4 && Math.abs(w - 6.6 - (u - 4.4) * 0.7) < 1.7)); });
