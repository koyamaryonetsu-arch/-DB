// 第5部: 首長の 大恐竜の 群れ（第150回 絵の 係）。場所は 時こく だけで 決まる（サーバーも 家族 みんなの 画面も 同じ 所に 見える）
//   herd … { y, x0, x1, dir, list: [{ s 大きさ, off おくれ（マス）, dy たての ずれ }], speed }。立って いる 物は list の 1つに { stand: true, x, dir }
//   ・herdNow(herd, now) … 今の 1ぴきずつ（x・y … 体の まん中の 足もと。マス）/ footSpots(d) … 4本の 足の 場所 / underFoot … その 所を ふんで いる 足 / footfalls … その 間に 下りた 足
//   ・足は 地面に ついて いる 間 うごかない（体だけ 進む）
// ほかの ファイルを 読まない

// 絵の ものさし（1マス ＝ 16ドット。s ＝ 1 の 時の ドット）。duty … 1歩の うち 地面に ついて いる わりあい / legs … [まえ F・うしろ H, 手前 1・おく -1, はじまり]
export const LONGNECK = {
  h: 104, hipF: [-34, 10], hipH: [36, 12], thigh: 50, shin: 48, stride: 64, cycle: 5400, duty: 0.68, wide: 15,
  legs: [['H', 1, 0], ['F', 1, 0.25], ['H', -1, 0.5], ['F', -1, 0.75]],
};
export const HERD_SPEED = (LONGNECK.stride * 0.72) / 16 / LONGNECK.cycle; // マス／ミリ秒（およそ 1びょうに 半マス）
const cycleOf = (s) => (LONGNECK.cycle * s) / 0.72; // 小さい 子は ちょこちょこ
const mod = (a, n) => ((a % n) + n) % n;
const DEFAULT_HERD = [{ s: 0.8, off: 0, dy: 0 }, { s: 0.7, off: 22, dy: -0.4 }, { s: 0.3, off: 34, dy: 0.8 }];

export function herdNow(herd, now) {
  if (!herd) return [];
  const list = herd.list || DEFAULT_HERD, dir = herd.dir === 'right' ? 1 : -1, x0 = herd.x0 ?? -26, x1 = herd.x1 ?? 120, span = x1 - x0, v = HERD_SPEED * (herd.speed || 1);
  return list.map((e, i) => {
    const s = e.s || 0.72, C = cycleOf(s) / (herd.speed || 1), d = v * now - (e.off || 0), p = mod(d, span);
    const x = e.stand ? e.x : dir > 0 ? x0 + p : x1 - p;
    return { i, s, x, y: (herd.y ?? 0) + (e.dy || 0), dir: e.stand ? (e.dir === 'right' ? 1 : -1) : dir, stand: !!e.stand, C, t: now + i * 1370, feet: feetAt(s, C, v, e.stand ? null : now + i * 977) };
  });
}
// 足の 場所。t = null … 立って いる
export function feetAt(s, C, v, t) {
  const L = LONGNECK, D = L.duty, S = v * C * D * 16; // ついて いる 間に 体が すすむ 長さ（ドット）
  return L.legs.map(([leg, side, ph]) => {
    if (t === null) return { leg, side, dx: (ph - 0.35) * 8 * s, up: 0, down: true, k: 9999 };
    const p = mod(t / C + ph, 1);
    if (p < D) return { leg, side, dx: S * (0.5 - p / D), up: 0, down: true, k: p * C }; // ついて いる（k … ついてから ミリ秒）
    const q = (p - D) / (1 - D), e = q * q * (3 - 2 * q);
    return { leg, side, dx: S * (e - 0.5), up: Math.sin(q * Math.PI) * 13 * s, down: false, k: -(1 - q) * (1 - D) * C }; // 上がって いる（k … 下りるまで）
  });
}
// 足の 場所（マス）
export function footSpots(d) {
  const L = LONGNECK;
  return d.feet.map((f) => {
    const x = ((f.leg === 'F' ? L.hipF : L.hipH)[0] * d.s - f.dx) / 16;
    return { x: d.x + (d.dir > 0 ? -x : x), y: d.y + (f.side * L.wide * d.s) / 16, s: d.s, leg: f.leg, side: f.side, down: f.down, k: f.k };
  });
}
// その 所を ふんで いる（下りて いる）足。いなければ null
export function underFoot(herd, x, y, now) {
  for (const d of herdNow(herd, now)) for (const f of footSpots(d)) if (f.down && Math.hypot(f.x - x, (f.y - y) * 1.3) < 0.95 * (d.s / 0.72)) return f;
  return null;
}
// t0 から t1 の 間に 下りた 足（しりもち・地ひびき）
export function footfalls(herd, t0, t1) {
  if (!herd || t1 <= t0) return [];
  const dt = Math.min(t1 - t0, 1000);
  return herdNow(herd, t1).filter((d) => !d.stand).flatMap((d) => footSpots(d).filter((f) => f.down && f.k >= 0 && f.k < dt));
}
