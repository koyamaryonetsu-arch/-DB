// 第5部 第2章の より道「溶岩すべり大会」（第158回）の 走り方。サーバー（world/qv-scenes-c16side.js）と 画面（client/c16side-view.js）が 同じ 計算を つかう
//   ・前へ 進む 分は 時間だけで 決まる（V マス／秒）。おそい 機械・画面が 止まった 時も、同じ 時こくには 同じ 所に いる
//   ・岩に 当たったか・水晶を 取ったかは、その 人の 画面で 決める（まわりの 人は 止めない）。岩は BUMP ミリ秒 だけ 止まって、すりぬける（HPは へらない・何度 当たっても、おくれは LOST まで）
//   ・岸は 体を 川の 中へ もどす（はしに ぶつかって 止まる ことは ない）→ 何も しなくても ゴールに 着く
// ほかの ファイルを 読まない
export const RACE16 = { V: 6.4, LEN: 256, BUMP: 450, LOST: 3600, SIDE: 5.6, HALF: 5, W: 25, Y0: 268, MID: 12.5 }; // Y0 … 出発の 線（北へ 進む）
// 地図の 名前・もどる 所（大会の カメの 前）・ゴールの 岸（maps/c16side.js）
export const RACE_MAP16 = 'c16b_race', RACE_BACK16 = { map: 'c16b_2', x: 19.5, y: 63.5 }, RACE_GOAL16 = { x: 12.5, y: 6.5 };
export const RACE_MS = Math.round(RACE16.LEN / RACE16.V * 1000); // 岩に 当たらない 人の 時間
const { V, LEN, BUMP, LOST, HALF, Y0, MID } = RACE16;
// 川の まん中（出発・ゴールの 近くは まっすぐ）
export function mid16(d) {
  const k = Math.max(0, Math.min(1, (d - 8) / 18, (LEN - 6 - d) / 18));
  return MID + k * (2.6 * Math.sin(d / 17) + 1.1 * Math.sin(d / 7.3 + 1));
}
export const yOf16 = (d) => Y0 - d;
const edge = (row) => Math.floor(mid16(Y0 - row - 0.5) - HALF); // その 行の 川の 左はし（はば 11）
export const river16 = (row) => [edge(row), edge(row) + 10];
// その 所で 体が いられる x
export function lane16(d) {
  const y = Math.floor(yOf16(d)); let lo = -1, hi = 99;
  for (const r of [y - 1, y, y + 1]) { const [a, b] = river16(r); lo = Math.max(lo, a); hi = Math.min(hi, b); }
  return [lo + 0.7, hi + 0.3];
}
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// 道の 曲がり方 [波, うねり, 岩の ならび]。左右に 動かなくても、どの コースでも 水晶が 20こ ぐらい 取れる 形を えらんだ
const BEND = [[1.75, 2.45, 2], [0, 0, 2], [2.8, 1.75, 0]];
export const COURSES16 = BEND.length;
const made = [];
// コース: 岩 [{ x, d }]・水晶 [{ x, d }]。水晶は 岩の 間を ぬう 道に ならぶ（道の 上に 岩は ない）
export function course16(seed = 0) {
  const s = ((Math.floor(seed) % COURSES16) + COURSES16) % COURSES16;
  if (made[s]) return made[s];
  const [u, w, k] = BEND[s], gems = [], rocks = [], path = (d) => mid16(d) + 3.7 * Math.sin(d / 9.4 + u) * Math.cos(d / 37 + w);
  for (let g = 0, d = 14; d < LEN - 12; d += 13.6, g++) for (let i = 0; i < 5; i++) { const e = d + i * 1.7; if (e < LEN - 8) gems.push({ x: path(e), d: e }); }
  for (let i = 0, d = 22; d < LEN - 14; d += 5.8, i++) {
    const p = path(d), m = mid16(d), side = hash(i, k * 7 + 3) < 0.5 ? -1 : 1, x = p + side * (2.3 + hash(i, k * 7 + 5) * 3);
    const q = Math.abs(x - m) < 4.4 ? x : p - side * (2.3 + hash(i, k * 7 + 9) * 1.6);
    if (Math.abs(q - m) < 4.6) rocks.push({ x: q, d });
  }
  return (made[s] = { gems, rocks });
}
export const makeRun16 = (x = MID, lost = 0) => ({ d: 0, x, lost, hold: 0, hits: new Set(), got: new Set(), fin: false });
// ms … 「スタート」からの 時間・x … 今 いる 横の 所・frame … この コマの 長さ（長く 止まった あとの コマでは 岩に 当てない）
//   もどり値 { hit: 岩の 番号 か -1, took: [水晶の 番号] }
export function stepRun16(R, C, ms, x, frame = 50) {
  const out = { hit: -1, took: [] }; if (R.fin) return out;
  const [lo, hi] = lane16(R.d), x0 = R.x, d0 = R.d; R.x = Math.max(lo, Math.min(hi, x));
  let to = Math.max(d0, Math.min(LEN, V * (ms - R.lost) / 1000));
  if (frame < 400) for (let i = 0; i < C.rocks.length; i++) {
    const r = C.rocks[i], at = r.d - 0.9; if (R.hits.has(i) || at < d0 - 0.4 || at > to || Math.abs(r.x - R.x) > 0.95) continue;
    R.hits.add(i); out.hit = i; if (R.lost < LOST) R.lost += BUMP; to = Math.max(d0, Math.min(to, at)); break;
  }
  for (let i = 0; i < C.gems.length; i++) {
    const g = C.gems[i]; if (R.got.has(i) || g.d < d0 - 0.7 || g.d > to + 0.7) continue;
    const u = to > d0 ? Math.max(0, Math.min(1, (g.d - d0) / (to - d0))) : 1; if (Math.abs(x0 + (R.x - x0) * u - g.x) > 1) continue;
    R.got.add(i); out.took.push(i);
  }
  R.d = to; const [a, b] = lane16(to); R.x = Math.max(a, Math.min(b, R.x)); if (to >= LEN) R.fin = true;
  return out;
}
// 着いた 順の おまけ（水晶の 数に 足す）。おくれ（岩に 当たった 分）だけで くらべる ＝ 回線の おくれは 入らない
export const BONUS16 = [10, 6, 3];
export function rank16(list) { // [{ lost, n }] → 同じ 並びに { order, sum, place } を 足した もの。同じ 分なら 同じ 順
  const L = list.map((e) => ({ ...e }));
  for (const e of L) { e.order = 1 + L.filter((o) => o.lost < e.lost).length; e.bonus = BONUS16[e.order - 1] || 0; e.sum = e.n + e.bonus; }
  for (const e of L) e.place = 1 + L.filter((o) => o.sum > e.sum).length;
  return L;
}
