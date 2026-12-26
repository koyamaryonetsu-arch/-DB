// レースの 計算（画面も サーバーも 同じ）: 道を 作る・乗り物を 1コマ 動かす。絵は 知らない
import { SEG, ROAD, CRUISE } from './data/race.js';
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const rnd = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ease = (u) => u * u * (3 - 2 * u);

// 道: 節ごとの 本当の 場所（X・Y・Z）と 向き（a）。c … 曲がり
export function buildTrack(course) {
  const n = course.parts.reduce((s, p) => s + p[0], 0) + 140, S = new Array(n + 1), objs = [];
  let i = 0, X = 0, Z = 0, a = 0, y0 = 0;
  const put = (c, y) => { S[i] = { X, Y: y, Z, a, c }; a += c; X += Math.sin(a) * SEG; Z += Math.cos(a) * SEG; i++; };
  for (const [m, k, h] of course.parts) { for (let j = 0; j < m; j++) { const u = j / m, e = ease(cl(u * 4)) * ease(cl((1 - u) * 4)); put((k / 1000) * e, y0 + h * ease(u)); } y0 += h; }
  const goal = i; while (i <= n) put(0, y0);
  // 置く 物（かりの 置き方: 同じ コースなら いつも 同じ 所）
  for (let q = 24, k = 0; q < goal - 14; k++, q += 9 + Math.floor(rnd(k, course.star) * 8)) {
    const r = rnd(k, 71 + course.star), x = (Math.floor(rnd(k, 5) * 3) - 1) * 0.6, flat = Math.abs(S[q].c) < 0.004;
    if (r < 0.36) for (let j = 0; j < 4; j++) objs.push({ i: q + j, k: 'coin', x });
    else if (r < 0.52) objs.push({ i: q, k: 'dash', x });
    else if (r < 0.68 && flat) { objs.push({ i: q, k: 'ramp', x: 0 }, { i: q + 5, k: 'ring', x: 0 }, { i: q + 7, k: 'ring', x: 0 }); q += 8; }
    else if (r < 0.86) objs.push({ i: q, k: 'rock', x }, ...(course.star > 2 ? [{ i: q, k: 'rock', x: x > 0 ? -0.6 : 0.6 }] : []));
    else objs.push({ i: q, k: 'slow', x });
  }
  const at = new Map(); for (const o of objs) { if (!at.has(o.i)) at.set(o.i, []); at.get(o.i).push(o); }
  return { S, goal, len: goal * SEG, objs, at, star: course.star, id: course.id };
}
// 道の 上の 点 s（m）の 場所
export function posAt(T, s, x = 0, y = 0) {
  const f = cl(s / SEG, 0, T.S.length - 2), i = Math.floor(f), u = f - i, A = T.S[i], B = T.S[i + 1], a = A.a + (B.a - A.a) * u;
  return { X: A.X + (B.X - A.X) * u + Math.cos(a) * x, Y: A.Y + (B.Y - A.Y) * u + y, Z: A.Z + (B.Z - A.Z) * u - Math.sin(a) * x, a, c: A.c };
}

export const newRacer = (o = {}) => ({ s: 0, x: 0, y: 0, v: 0, vx: 0, vy: 0, boost: 0, drift: 0, side: 0, spin: 0, safe: 0, slow: 0, gauge: 0, bump: 0, st: { v: 3, t: 3, g: 3, j: 3 }, got: new Set(), ...o });
// 1コマ。inp … { x: -1〜1, jump }。dt … 秒。tail … おくれた 人の 追い風（0〜1）。もどり値: 起きた 事の 名前
export function stepRacer(T, r, inp, dt, tail = 0) {
  const ev = [], R = r.st, S = T.S[cl(Math.floor(r.s / SEG), 0, T.S.length - 1)], air = r.y > 0.01 || r.vy > 0;
  for (const k of ['boost', 'spin', 'safe', 'slow', 'bump']) r[k] = Math.max(0, r[k] - dt);
  // 速さ: いつも 前へ。加速・追い風で 速く、かべ・足もとで 少し おそく（止まらない）
  let top = CRUISE * (1 + 0.014 * (R.v - 3)) * (1 + 0.1 * tail); if (r.boost) top *= 1.32; if (r.slow) top *= 0.62; if (r.spin) top *= 0.45;
  r.v += (top - r.v) * (1 - Math.exp(-dt * (r.v < top ? (r.boost ? 5 : 1.5) : 2.6)));
  r.s += r.v * dt;
  // ハンドル: 曲がり角では 外へ ふくらむ。何も しなくても 少し もどる（小さい 子でも 走り切れる）
  const turn = r.spin ? 0 : cl(inp.x, -1, 1), hard = 13 + R.t * 1.3, want = turn * hard * (air ? 0.5 : 1);
  r.vx += (want - r.vx) * (1 - Math.exp(-dt * (T.id === 'snow' ? 4.5 : 9)));
  r.x += (r.vx - S.c * r.v * r.v * 0.55 * (air ? 0.3 : 1)) * dt; if (!turn) r.x -= r.x * dt * 0.55;
  const w = ROAD - 0.9; if (Math.abs(r.x) > w) { r.x = Math.sign(r.x) * w; if (!air && r.v > CRUISE * 0.8) { r.v -= r.v * 0.9 * dt; if (!r.bump) { r.bump = 0.5; ev.push('wall'); } } }
  // すべり: 曲がり角で 内がわへ 切り つづけると 火花が たまる → はなす・角が おわると 加速
  if (!air && turn && Math.abs(S.c) > 0.0045 && Math.sign(turn) === Math.sign(S.c) && !r.spin) { r.drift += dt; r.side = Math.sign(S.c); } else if (r.drift) { if (r.drift > 0.7) { r.boost = Math.max(r.boost, r.drift > 1.5 ? 1.1 : 0.6); r.gauge += 0.1; ev.push('drift'); } r.drift = 0; r.side = 0; }
  // ジャンプ
  if (inp.jump && !air && !r.spin) { r.vy = 7.2 + R.j * 0.35; r.y = 0.02; ev.push('jump'); }
  if (r.y > 0 || r.vy > 0) { r.vy -= 21 * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; ev.push('land'); } }
  // 道の 物
  const i = Math.floor(r.s / SEG);
  for (const o of T.at.get(i) || []) {
    const id = `${o.i}${o.k}${o.x}`, dx = Math.abs(r.x - o.x * ROAD * 0.8); if (r.got.has(id)) continue;
    if (o.k === 'coin' && dx < 1.6 && r.y < 1.8) { r.got.add(id); r.gauge += 0.045; ev.push('coin'); }
    if (o.k === 'dash' && dx < 1.7 && r.y < 0.3) { r.got.add(id); r.boost = Math.max(r.boost, 0.9); ev.push('dash'); }
    if (o.k === 'ramp' && r.y < 0.6) { r.got.add(id); r.vy = 11 + R.j * 0.45; r.y = 0.7; ev.push('ramp'); }
    if (o.k === 'ring' && r.y > 1 && Math.abs(r.x) < 3) { r.got.add(id); r.boost = Math.max(r.boost, 0.8); r.gauge += 0.08; ev.push('ring'); }
    if (o.k === 'rock' && dx < 1.4 && r.y < 1 && !r.safe) { r.got.add(id); r.v *= 0.55 + R.g * 0.05; r.safe = 1.2; r.bump = 0.6; ev.push('rock'); }
    if (o.k === 'slow' && dx < 1.9 && r.y < 0.3) { r.slow = 0.25; }
  }
  r.gauge = cl(r.gauge + dt * (0.028 + 0.03 * tail));
  return ev;
}
