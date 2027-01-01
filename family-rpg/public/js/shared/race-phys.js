// レースの 計算（画面も サーバーも 同じ）: 道を 作る・乗り物を 1コマ 動かす・相手の 走り。絵は 知らない
//   アクセルは 自動。ハンドルと ブレーキは 人が 決める。
//   ・道の 曲がりと 速さの 2乗で、外へ 引かれる 力が 決まる。にぎる 力より 大きいと、いっぱいに 切っても 外へ ふくらむ → 道の 外は おそい・かべ・落ちる
//   ・曲がりながら ブレーキ … すべる（ドリフト）。速さを あまり 落とさずに 向きが 変わる。うまく ぬけると 加速
import { SEG, TOP } from './data/race.js';
export const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const rnd = (a, b = 0) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const ease = (u) => u * u * (3 - 2 * u);
export const GRIP = 19, BRAKE = 27, SPIN_S = 1.7, SAFE_S = 2.8, FALL_S = 1.8, HAND = 9, EDGE = 1.9; // EDGE … 道の 外へ これだけ 出ると 落ちる（★4・★5） // SAFE_S … 当たった あと、続けては 当たらない 時間

// 道: 節ごとの 場所（X・Y・Z）と 向き（a）・曲がり（c）
//   flip … 左右 さかさまの 道（3レースの 時に 使う）
export function buildTrack(course, flip = false) {
  if (flip) course = { ...course, parts: course.parts.map(([m, k, h]) => [m, -k, h]) };
  const n = course.parts.reduce((s, p) => s + p[0], 0) + 140, S = new Array(n + 1), objs = [], bends = [];
  let i = 0, X = 0, Z = 0, a = 0, y0 = 0;
  const put = (c, y) => { S[i] = { X, Y: y, Z, a, c }; a += c; X += Math.sin(a) * SEG; Z += Math.cos(a) * SEG; i++; };
  for (const [m, k, h] of course.parts) {
    if (Math.abs(k) >= 40) bends.push({ i, m, k });
    for (let j = 0; j < m; j++) { const u = j / m; put((k / 1000) * ease(cl(u * 5)) * ease(cl((1 - u) * 5)), y0 + h * ease(u)); } y0 += h;
  }
  const goal = i; while (i <= n) put(0, y0);
  // 看板: きつい 曲がり角の 外がわ
  for (const b of bends) if (course.sign === 2 || (course.sign === 1 && Math.abs(b.k) >= 70)) for (const q of [-9, -5, -1, 4, 9]) if (b.i + q > 0) objs.push({ i: b.i + q, k: 'sign', x: -Math.sign(b.k) * (course.w + 2.6), d: Math.sign(b.k) });
  // 道の 上の 物（同じ コースなら いつも 同じ 所）: 直線に 置く
  for (let q = 26, k = 0; q < goal - 20; k++, q += 7 + Math.floor(rnd(k, course.star) * 6)) {
    const near = (e) => bends.some((b) => q > b.i - 12 && q < b.i + b.m + e), r = rnd(k, 71 + course.star), x = (Math.floor(rnd(k, 5) * 3) - 1) * 0.6 * course.w, bend = near(1);
    if (bend) { const b = bends.find((b) => q > b.i - 12 && q < b.i + b.m + 1); if (r < 0.5) objs.push({ i: b.i + Math.floor(b.m / 2), k: 'gem', x: Math.sign(b.k) * course.w * 0.62 }); q = b.i + b.m; continue; } // 曲がりの 内がわに 結晶
    if (r < 0.34) for (let j = 0; j < 3; j++) objs.push({ i: q + j * 2, k: 'gem', x }); else if (r < 0.48) objs.push({ i: q, k: 'dash', x }); else if (r < 0.58) objs.push({ i: q, k: 'ramp', x: 0 });
    else if (r < 0.58 + 0.06 * course.star) objs.push({ i: q, k: 'rock', x }); else if (r < 0.62 + 0.075 * course.star) objs.push({ i: q, k: 'slow', x });
  }
  const at = new Map(); for (const o of objs) { if (!at.has(o.i)) at.set(o.i, []); at.get(o.i).push(o); }
  return { S, goal, len: goal * SEG, objs, at, w: course.w, fall: !!course.fall, ice: course.ice || 1, star: course.star, id: course.id, flip };
}
// 道の 上の 点 s（m）の 場所
export function posAt(T, s, x = 0, y = 0) {
  const f = cl(s / SEG, 0, T.S.length - 2), i = Math.floor(f), u = f - i, A = T.S[i], B = T.S[i + 1], a = A.a + (B.a - A.a) * u;
  return { X: A.X + (B.X - A.X) * u + Math.cos(a) * x, Y: A.Y + (B.Y - A.Y) * u + y, Z: A.Z + (B.Z - A.Z) * u - Math.sin(a) * x, a, c: A.c };
}
export const curveAt = (T, s) => T.S[cl(Math.floor(s / SEG), 0, T.S.length - 1)].c / SEG;

export const newRacer = (o = {}) => ({ s: 0, x: 0, y: 0, v: 0, vx: 0, vy: 0, boost: 0, slide: 0, side: 0, spin: 0, safe: 0, gone: 0, out: false, gauge: 0, tow: 0, slow: 0, ram: 0, guard: 0, cheer: 0, ward: 0, hand: 0, st: { v: 3, a: 3, t: 3, w: 3 }, got: new Set(), ...o });
export const topOf = (r) => TOP * (r.pace || 1) * (1 + 0.012 * (r.st.v - 3)), gripOf = (T, r) => GRIP * T.ice * (1 + 0.024 * (r.st.t - 3));
// 1コマ。inp … { x: -1〜1, brake }・dt 秒・tail … おくれた 人の 追い風（0〜1。ひかえめ）・tow … 前の 人の かげで 風よけ（0〜1。家族の 後ろは LEE_UP）・fill … ゲージの たまる 早さの 倍。もどり値: 起きた 事の 名前
export function stepRacer(T, r, inp, dt, { tail = 0, tow = 0, fill = 1 } = {}) {
  const ev = [], R = r.st, air = r.y > 0.01 || r.vy > 0, k = curveAt(T, r.s), brake = !!inp.brake && !air && !r.spin;
  r.hand += cl((r.spin ? 0 : cl(inp.x, -1, 1)) - r.hand, -HAND * dt, HAND * dt); const turn = Math.abs(r.hand) < 0.02 ? 0 : r.hand; // ハンドルは、押した しゅんかんから 少しずつ 切れる
  for (const q of ['boost', 'spin', 'safe', 'slow', 'ram', 'guard', 'cheer', 'ward']) r[q] = Math.max(0, r[q] - dt);
  if (r.gone) { r.gone = Math.max(0, r.gone - dt); r.y -= 14 * dt; if (!r.gone) { Object.assign(r, { x: 0, y: 0, v: 18, hand: 0, vx: 0, vy: 0, safe: SAFE_S }); ev.push('back'); } return ev; } // 落ちた: 決まった 時間の あと、同じ 所から
  r.tow += (tow - r.tow) * Math.min(1, dt * 1.5);
  const off = Math.abs(r.x) > T.w && !air;
  // ───── 速さ ─────
  let top = topOf(r) * (1 + 0.035 * tail + 0.05 * r.tow); if (r.boost) top *= 1.2; if (off) top *= 0.52; if (r.wet) top *= 0.6; if (r.cheer) top *= 1.1; if (r.slow) top *= 0.55; if (r.spin) top = 4;
  // すべり: 曲がりながら ブレーキ
  if (!r.slide && brake && Math.abs(turn) > 0.5 && r.v > 22 && !off) { r.slide = 1e-6; r.side = Math.sign(turn); r.good = 0; ev.push('slide'); }
  if (r.slide) {
    r.slide += dt; if (Math.sign(turn) === r.side && Math.sign(k) === r.side) r.good += dt * Math.min(1.3, Math.abs(k) * r.v * r.v / GRIP);
    if (!brake || Math.sign(turn) !== r.side || off || r.spin || r.v < 15) { const g = r.good; if (!off && !r.spin && g > 0.45) { r.boost = Math.max(r.boost, g > 1.15 ? 1.25 : 0.65); r.gauge += g > 1.15 ? 0.16 : 0.08; ev.push(g > 1.15 ? 'exit2' : 'exit1'); } r.slide = 0; r.side = 0; }
  }
  if (brake) r.v = Math.max(9, r.v - (r.slide ? 6.5 : BRAKE) * dt);
  else r.v += (top - r.v) * (1 - Math.exp(-dt * (r.v > top ? (off ? 2.6 : 1.4) : (0.62 + 0.06 * (R.a - 3)) * (r.boost ? 3 : 1))));
  if (r.spin) r.v += (3 - r.v) * (1 - Math.exp(-dt * 5));
  r.s += r.v * dt;
  // ───── 横の 動き: にぎる 力と、外へ 引かれる 力 ─────
  const grip = gripOf(T, r) * (off ? (T.fall ? 1.25 : 0.6) : 1) * (r.slide ? 1.42 : 1) * (air ? 0.12 : 1), pull = air ? 0 : k * r.v * r.v;
  r.vx += (turn * grip - pull) * dt; r.vx -= r.vx * (1 - Math.exp(-dt * (turn ? 1.3 : 3.4))); if (!turn && Math.abs(pull) < 5) r.vx += pull * dt; // 手を はなすと まっすぐに もどる。ゆるい 曲がりは そのまま ついて いく
  r.x += r.vx * dt; r.load = Math.abs(pull) / grip;
  if (T.fall && Math.abs(r.x) > T.w + EDGE && !air) { r.gone = FALL_S; r.v = 0; r.slide = r.boost = 0; ev.push('fall'); return ev; }
  const wall = T.w + 4.2; if (Math.abs(r.x) > wall) { r.x = Math.sign(r.x) * wall; if (r.v > 16) { r.v *= 0.35; ev.push('wall'); } r.vx = -Math.sign(r.x) * 5; r.slide = r.boost = 0; }
  // ジャンプ台で とぶ
  if (r.y > 0 || r.vy > 0) { r.vy -= 20 * dt; r.y += r.vy * dt; if (r.y <= 0) { r.y = 0; r.vy = 0; ev.push('land'); } }
  // ───── 道の 物 ─────
  r.wet = false;
  for (const o of T.at.get(Math.floor(r.s / SEG)) || []) {
    const dx = Math.abs(r.x - o.x); if (o.k === 'slow' && dx < 2.2 && !air) r.wet = true; if (r.got.has(o)) continue;
    if (o.k === 'gem' && dx < 1.7 && r.y < 2) { r.got.add(o); r.gauge += 0.05; ev.push('gem'); }
    if (o.k === 'dash' && dx < 1.8 && !air) { r.got.add(o); r.boost = Math.max(r.boost, 1); ev.push('dash'); }
    if (o.k === 'ramp' && !air && dx < T.w * 0.5) { r.got.add(o); r.vy = 4 + r.v * 0.13; r.y = 0.6; ev.push('ramp'); }
    if (o.k === 'rock' && dx < 1.5 && r.y < 1.2) { r.got.add(o); { const h = hitRacer(r, true); if (h) ev.push(h === 'block' ? 'block' : 'hit'); } }
  }
  r.gauge = cl(r.gauge + dt * (0.02 * fill + 0.012 * tail));
  return ev;
}
// 技・物が 当たった: 回って 止まる。重い 乗り物は 少し 短い。続けては 当たらない
//   守りの 光（guard）… はね返して 加速し 'block'
//   ward … 1回だけ 防ぐ 守り（伝説・幻の 技。加速は しない・岩には 効かない）
export function slowRacer(r, s) { if (r.guard) { r.boost = Math.max(r.boost, 0.8); return 'block'; } if (r.safe || r.gone || r.spin) return false; if (r.ward) return shed(r); r.slow = Math.max(r.slow, s); r.boost = 0; return true; }
const shed = (r) => { r.ward = 0; r.safe = Math.max(r.safe, 0.6); return 'block'; };
export function hitRacer(r, rock = false) { if (r.guard) { r.boost = Math.max(r.boost, 0.8); return 'block'; } if (r.safe || r.gone) return false; if (r.ward && !rock) return shed(r); r.spin = SPIN_S * (1 - 0.09 * (r.st.w - 3)); r.safe = r.spin + SAFE_S; r.slide = r.boost = r.ram = 0; return true; }
// 風よけ: 同じ 列の near〜far m 前に 人（o）が いるか
export const inLee = (r, o, near, far, w) => o.s - r.s > near && o.s - r.s < far && Math.abs(o.x - r.x) < w;
// となりの 人と ぶつかった: 自分だけ よこへ おされる（重い ほうが 動かない）。相手が 突進中なら はじき飛ばされる。もどり値 'bump' | 'ram' | ''
export function bumpRacer(r, o, dt) {
  if (r.gone || o.gone || Math.abs(r.s - o.s) > 3 || Math.abs(r.x - o.x) > 2.1 || Math.abs((r.y || 0) - (o.y || 0)) > 1.5) return '';
  if (o.ram && !r.ram) return hitRacer(r) === true ? 'ram' : '';
  const m = (o.st?.w ?? 3) / (r.st.w + (o.st?.w ?? 3)); r.vx += (r.x >= o.x ? 1 : -1) * dt * 92 * m; return 'bump';
}

// ───── 相手（と 切れた 人の かわり）の 走り。sk … うで 0〜1、lane … 走る 所 -1〜1 ─────
export function drive(T, r, sk, lane = 0) {
  const k = curveAt(T, r.s), grip = gripOf(T, r) * (0.8 + 0.2 * sk); let brake = false, sharp = 0;
  for (let d = 0; d < 74; d += SEG) { const q = Math.abs(curveAt(T, r.s + d)), safe = Math.sqrt((grip * (sk > 0.45 ? 1.24 : 1)) / Math.max(1e-4, q)), can = Math.sqrt(safe * safe + 2 * BRAKE * 0.8 * Math.max(0, d - 2)); if (r.v > can) brake = true; if (q > Math.abs(sharp)) sharp = curveAt(T, r.s + d); }
  let tx = lane * T.w * 0.6; if (Math.abs(sharp) > 0.006) tx = Math.sign(sharp) * T.w * (Math.abs(k) > 0.005 ? 0.45 : -0.35) * (0.4 + 0.6 * sk);
  for (let i = Math.floor(r.s / SEG) + 1, e = i + 9; i < e; i++) for (const o of T.at.get(i) || []) if ((o.k === 'rock' || o.k === 'slow') && Math.abs(o.x - tx) < 2.4) tx = o.x + (o.x > 0 ? -3.4 : 3.4); else if ((o.k === 'dash' || o.k === 'gem') && sk > 0.5 && Math.abs(o.x - r.x) < 5) tx = o.x;
  const pull = k * r.v * r.v, want = (cl(tx - r.x, -4, 4) * 2.4 - r.vx) * 3 + pull, x = cl(want / gripOf(T, r), -1, 1);
  if (sk > 0.45 && !r.slide && brake && Math.abs(k) > 0.0085 && Math.sign(x) === Math.sign(k)) return { x: Math.sign(k), brake: true };
  if (r.slide) { const over = k * r.v * r.v < 0 ? r.x < -T.w * 0.75 : r.x > T.w * 0.75; if (Math.abs(k) > 0.006 && !over && r.v > 20) return { x: r.side, brake: true }; return { x, brake: false }; }
  return { x, brake };
}
