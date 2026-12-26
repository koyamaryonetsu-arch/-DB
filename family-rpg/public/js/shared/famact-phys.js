// 横から見る 冒険の 計算（画面と サーバー・テストで 同じ 物を 使う）: 人の 動き・敵の 居場所・ボスの 動きと 当たる 所
//   敵と ボスは「動きの 札（seg）」と 時こく t（サーバーの 時計・ミリ秒）だけで 居場所が 決まる。
//   だから 札が かわった 時だけ 送れば よく、通信が おくれても、どの 画面でも 同じ 時こくに 同じ 所に いる
import { FOES, BOSS, KB_MS, KB_LEN, SIDE_H, HOP, BOMB, CRUM, ROCK } from './data/famact.js';
import { nebAt, garAt } from './famact-high.js';

const cl = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const PH = { run: 6.6, acc: 58, air: 44, stop: 64, g: 44, jump: 17.2, cut: 7, fall: 19, coyote: 0.1, buffer: 0.13, half: 0.32, tall: 1.45 };
export const JUMP_H = (PH.jump * PH.jump) / (2 * PH.g);

export const cellAt = (L, x, y) => (x < 0 || x >= L.w ? 1 : y < 0 || y >= SIDE_H ? 0 : L.cell[y * L.w + x]);
export const solidAt = (L, x, y) => cellAt(L, Math.floor(x), Math.floor(y)) === 1;

export const newBody = (x, y) => ({ x, y, vx: 0, vy: 0, face: 1, ground: true, on: null, coy: 0, buf: 0, rise: false, lock: 0 });
// 1歩（dt 秒・1/60 くらい まで）。inp { dx: -1〜1, jump: 今 押した, held: 押して いる, g?: 重さ（★5の 急降下。ない … 1）, fall?: 落ちる はやさの 上 }
//   plats … 動く 床（乗る 床・つたの 段・家族の 肩）{ id, x0, x1, y, dx, dy }（dx・dy … この 1歩で 動いた 分。step … 歩いて そのまま 乗れる 高さ・boost … ふむと この はやさで はね上がる）
//   walls … 動く かべ（大きな 岩）[{ x0, x1, y0, y1 }]
//   返す: 'jump' | 'land' | 'spring' | null
export function stepBody(b, inp, dt, L, plats = [], walls = []) {
  let ev = null;
  const was = b.ground, dx = b.lock > 0 ? 0 : cl(inp.dx || 0, -1, 1);
  b.lock = Math.max(0, b.lock - dt);
  const want = dx * PH.run, a = (dx ? (b.ground ? PH.acc : PH.air) : b.ground ? PH.stop : b.lock > 0 ? 4 : 26) * dt;
  b.vx += cl(want - b.vx, -a, a);
  if (dx) b.face = dx > 0 ? 1 : -1;
  b.buf = inp.jump ? PH.buffer : Math.max(0, b.buf - dt);
  b.coy = b.ground ? PH.coyote : Math.max(0, b.coy - dt);
  // 乗って いる 物が 動いた
  if (b.on) {
    const p = plats.find((q) => q.id === b.on);
    if (p) { b.y = p.y; if (p.dx && !hitX(L, b.x + p.dx, b.y, walls)) b.x += p.dx; } else b.on = null;
  }
  if (b.buf > 0 && b.coy > 0 && !(b.lock > 0)) { b.vy = -PH.jump; b.ground = false; b.on = null; b.coy = b.buf = 0; b.rise = true; ev = 'jump'; }
  if (b.rise && (!inp.held || b.vy >= 0)) { if (b.vy < -PH.cut) b.vy = -PH.cut; b.rise = false; }
  b.vy = Math.min(inp.fall || PH.fall, b.vy + PH.g * (inp.g || 1) * dt);
  // よこ（動いて きた 岩に めりこんだら、近い 方へ おし出す）
  for (const w of walls) if (inWall(w, b.x, b.y)) b.x = b.x < (w.x0 + w.x1) / 2 ? w.x0 - PH.half - 0.002 : w.x1 + PH.half + 0.002;
  const nx = b.x + b.vx * dt;
  if (!hitX(L, nx, b.y, walls)) b.x = nx;
  else if (walls.some((w) => inWall(w, nx, b.y)) && !hitX(L, nx, b.y)) { const w = walls.find((q) => inWall(q, nx, b.y)); b.x = b.vx > 0 ? w.x0 - PH.half - 0.002 : w.x1 + PH.half + 0.002; b.vx = 0; } else { const s = Math.sign(b.vx); b.x = s > 0 ? Math.floor(nx + PH.half) - PH.half - 0.001 : Math.floor(nx - PH.half) + 1 + PH.half + 0.001; if (hitX(L, b.x, b.y, walls)) b.x = nx - b.vx * dt; b.vx = 0; }
  // たて
  const y0 = b.y, y1 = b.y + b.vy * dt;
  b.ground = false;
  if (b.vy >= 0) {
    let top = null, on = null;
    for (const X of [b.x - PH.half + 0.02, b.x + PH.half - 0.02]) for (let r = Math.floor(y0 - 0.001); r <= Math.floor(y1); r++) {
      const c = cellAt(L, Math.floor(X), r);
      if (c && r >= y0 - 0.02 && r <= y1 && (top === null || r < top)) { top = r; on = null; }
    }
    for (const p of plats) if (b.x + PH.half > p.x0 && b.x - PH.half < p.x1 && y0 - (p.dy || 0) <= p.y + (b.on === p.id ? 0.3 : was && p.step ? p.step : 0.14) && y1 >= p.y - (b.on === p.id ? 0.3 : 0) && (top === null || p.y <= top)) { top = p.y; on = p.id; }
    const sp = on && plats.find((p) => p.id === on).boost;
    if (sp) { b.y = top; b.vy = -sp; b.on = null; b.rise = false; ev = 'spring'; } else if (top !== null) { b.y = top; b.vy = 0; b.ground = true; b.on = on; if (!was) ev = 'land'; } else { b.y = y1; b.on = null; }
  } else {
    const r = Math.floor(y1 - PH.tall);
    if ([b.x - PH.half + 0.02, b.x + PH.half - 0.02].some((X) => cellAt(L, Math.floor(X), r) === 1)) { b.y = r + 1 + PH.tall + 0.001; b.vy = 0; b.rise = false; } else b.y = y1;
    b.on = null;
  }
  return ev;
}
const inWall = (w, x, y) => x + PH.half > w.x0 && x - PH.half < w.x1 && y - 0.02 > w.y0 && y - PH.tall + 0.05 < w.y1;
function hitX(L, x, y, walls = []) {
  for (const w of walls) if (inWall(w, x, y)) return true;
  for (let r = Math.floor(y - PH.tall + 0.05); r <= Math.floor(y - 0.02); r++) if (cellAt(L, Math.floor(x - PH.half), r) === 1 || cellAt(L, Math.floor(x + PH.half), r) === 1) return true;
  return false;
}

// ───── 敵 ─────
// 歩ける はんい: 足もとが あって、かべの ない 所（左右 4マスまで）
export function patrolOf(L, x, y, kind, len = 4) {
  const fly = FOES[kind].move === 'fly';
  const ok = (cx) => cellAt(L, cx, Math.floor(y - 0.5)) !== 1 && (fly || cellAt(L, cx, Math.floor(y + 0.1)) !== 0);
  let a = Math.floor(x), b = a;
  while (a - 1 >= Math.floor(x) - len && ok(a - 1)) a--;
  while (b + 1 <= Math.floor(x) + len && ok(b + 1)) b++;
  return [a + 0.5, b + 0.5];
}
// 札: { t: はじまり, x, y, d: 向き ±1, a, b: はんい, k: 0 か たたかれた 向き ±1, q: はやさの 倍, z: 目を 回して いる, p: [ばくだんの 落ちる 所] }
export function foePos(kind, s, t) {
  const F = FOES[kind], fly = F.move === 'fly';
  let x = s.x, tt = t - s.t;
  if (s.k) {
    const to = cl(s.x + s.k * KB_LEN, Math.min(s.a, s.x), Math.max(s.b, s.x));
    const u = cl(tt / KB_MS);
    x = s.x + (to - s.x) * (1 - (1 - u) * (1 - u));
    if (tt < KB_MS) return { x, y: s.y - (fly ? 0 : Math.sin(u * Math.PI) * 0.35), d: F.guard ? s.d : -s.k, kb: 1 - u, step: 0 };
    tt -= KB_MS;
  }
  const T = Math.max(0, tt) * (s.q || 1), len = s.b - s.a;
  let d = s.d, go = (T / 1000) * F.v, up = 0, air = 0;
  if (s.z || F.move === 'stand') return { x, y: s.y, d, kb: 0, step: 0 };
  if (F.move === 'hop') { const n = Math.floor(T / (HOP.wait + HOP.air)), r = T - n * (HOP.wait + HOP.air); air = cl((r - HOP.wait) / HOP.air); go = (n + air) * Math.min(HOP.len, Math.max(0.01, len)); up = Math.sin(air * Math.PI) * HOP.up; if (!air) air = -cl(r / HOP.wait); }
  if (len > 0.05) {
    let q = (d > 0 ? x - s.a : 2 * len - (x - s.a)) + go;
    q = ((q % (2 * len)) + 2 * len) % (2 * len);
    d = q < len ? 1 : -1;
    x = s.a + (q < len ? q : 2 * len - q);
  }
  return { x, y: s.y - up + (F.amp ? Math.sin(t / 420 + s.a) * F.amp : 0), d, kb: 0, step: go, air };
}
// たて: 前（たてを 向けて いる 方）から たたいた … きかない
export const blocked = (kind, pos, sh, d) => !!FOES[kind].guard && sh > 0 && d === -pos.d;
// ばくだん（札の p）: [{ x, y, st: 'mark'|'air'|'fuse'|'burst', f, x1, y1 }]（mark … 落ちる 所の しるし だけ）
export function bombsOf(L, s, t) {
  if (!s.p) return [];
  const u = t - s.t, B = BOMB;
  if (u < B.raise || u > B.throw + B.fly + B.fuse + B.burst) return [];
  return s.p.map((x1) => {
    const y1 = floorAt(L, x1, s.y - 3), q = u - B.throw, f = cl(q / B.fly), X0 = s.x + s.d * 0.5, Y0 = s.y - 1.9;
    const st = q < 0 ? 'mark' : q < B.fly ? 'air' : q < B.fly + B.fuse ? 'fuse' : 'burst';
    return { x1, y1, st, f, k: cl(u / (B.throw + B.fly)), x: X0 + (x1 - X0) * f, y: Y0 + (y1 - 0.35 - Y0) * f - Math.sin(f * Math.PI) * 2.4, b: st === 'fuse' ? (q - B.fly) / B.fuse : st === 'burst' ? (q - B.fly - B.fuse) / B.burst : 0 };
  });
}
export const bombHurt = (o) => ({ x0: o.x1 - BOMB.r, x1: o.x1 + BOMB.r, y0: o.y1 - 1.5, y1: o.y1 + 0.1 });
// x の 所の、y から 下で はじめの 立てる 所（ない … 画面の 下）
export function floorAt(L, x, y) { for (let r = Math.max(0, Math.floor(y)); r < SIDE_H; r++) if (cellAt(L, Math.floor(x), r) && !cellAt(L, Math.floor(x), r - 1)) return r; return SIDE_H + 3; }
export const foeBox = (kind, p) => { const F = FOES[kind]; return { x0: p.x - F.w / 2, x1: p.x + F.w / 2, y0: p.y - F.h, y1: p.y }; };
export const hit = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
// 人の 体（当たる 所は 絵より 小さい … やさしく）
export const bodyBox = (b) => ({ x0: b.x - 0.24, x1: b.x + 0.24, y0: b.y - 1.2, y1: b.y - 0.1 });
// 武器の とどく 所
export const armBox = (A, b) => ({ x0: b.face > 0 ? b.x - 0.2 : b.x - A.reach, x1: b.face > 0 ? b.x + A.reach : b.x + 0.2, y0: b.y - A.up, y1: b.y + A.low });

// ───── ボス ─────
// 札: { m: 動き, t, x, d, dur, to?: 着く 所, pts?: 火の玉・岩の 落ちる 所, a, b: 部屋の はし, y: 床 }
export function bossDur(m, late, n = 3) {
  const B = BOSS;
  if (m === 'rest') return B.rest[late ? 1 : 0];
  if (m === 'stomp') return B.stomp.wind + B.stomp.air + B.stomp.after;
  if (m === 'fire') return B.fire.wind + B.fire.gap * (n - 1) + B.fire.fly + B.fire.burst + 200;
  if (m === 'breath') return B.breath.wind + B.breath.on + B.breath.after;
  if (m === 'tail') return B.tail.wind + B.tail.gap * (B.tail.n - 1) + B.tail.on + B.tail.after;
  if (m === 'rocks') return B.rocks.wind + B.rocks.mark + B.rocks.drop + B.rocks.after;
  return 1500;
}
// t の 時の ようす: { x, y, d, pose: 'idle'|'wind'|'hit'|'air', k, hurt: [四角], balls, rocks, zone, waves, tail }
//   四角の g … 防御で 防げる（名前。しるしは 青。ない 物は 赤 … よけるしか ない）
export function bossAt(s, t) {
  if (s.w) return s.w === 'gar' ? garAt(s, t) : nebAt(s, t); // ★4から（famact-high.js）
  const u = t - s.t, B = BOSS, o = { x: s.x, y: s.y, d: s.d, pose: 'idle', k: 0, hurt: [], balls: [], rocks: [], waves: [], zone: null };
  if (s.m === 'stomp') {
    const S = B.stomp;
    if (u < S.wind) { o.pose = 'wind'; o.k = cl(u / S.wind); } else if (u < S.wind + S.air) {
      const q = (u - S.wind) / S.air;
      o.pose = 'air'; o.k = q; o.x = s.x + (s.to - s.x) * q; o.y = s.y - Math.sin(q * Math.PI) * 4.6;
      if (q > 0.55) o.hurt.push({ x0: o.x - 1.35, x1: o.x + 1.35, y0: o.y - 1.6, y1: o.y });
    } else {
      const q = (u - S.wind - S.air) / 1000;
      o.x = s.to; o.pose = q < 0.35 ? 'hit' : 'idle'; o.k = cl(q / 0.35);
      for (const w of [-1, 1]) {
        const x = s.to + w * (1.3 + S.wave * q);
        if (x > s.a && x < s.b && q < S.after / 1000) { o.waves.push({ x, d: w }); o.hurt.push({ x0: x - S.w / 2, x1: x + S.w / 2, y0: s.y - S.h, y1: s.y, g: `w${w}` }); }
      }
    }
  } else if (s.m === 'fire') {
    const S = B.fire;
    if (u < S.wind) { o.pose = 'wind'; o.k = cl(u / S.wind); } else o.pose = u < S.wind + S.gap * s.pts.length ? 'hit' : 'idle';
    s.pts.forEach((x, i) => {
      const q = u - S.wind - i * S.gap;
      if (q < 0 || q > S.fly + S.burst) return;
      const f = cl(q / S.fly), X0 = s.x + s.d * 1.2, Y0 = s.y - 3.9;
      const ball = { i, to: x, f, x: X0 + (x - X0) * f, y: Y0 + (s.y - 0.3 - Y0) * f - Math.sin(f * Math.PI) * 3.2, burst: q > S.fly ? (q - S.fly) / S.burst : 0 };
      o.balls.push(ball);
      if (ball.burst) o.hurt.push({ x0: x - S.r, x1: x + S.r, y0: s.y - 1.2, y1: s.y, g: `b${i}` });
      else o.hurt.push({ x0: ball.x - 0.32, x1: ball.x + 0.32, y0: ball.y - 0.32, y1: ball.y + 0.32, g: `b${i}` });
    });
  } else if (s.m === 'tail') { // 左右へ 走る 風の 輪が 2回。青い しるし … 防げる
    const S = B.tail, q = u - S.wind, i = Math.floor(q / S.gap), v = q - i * S.gap;
    o.tail = { len: S.len, h: S.h, k: cl(u / S.wind), i: -1, u: 0 };
    if (q < 0) { o.pose = 'wind'; o.k = o.tail.k; } else if (i < S.n) { o.pose = 'hit'; o.k = cl(v / S.on); if (v < S.on) { o.tail.i = i; o.tail.u = v / S.on; for (const w of [-1, 1]) { const x = s.x + w * (1.2 + (S.len - 1.2) * o.tail.u); if (x > s.a && x < s.b) o.hurt.push({ x0: x - 0.6, x1: x + 0.6, y0: s.y - S.h, y1: s.y, g: `t${i}` }); } } } else o.tail = null;
  } else if (s.m === 'breath') {
    const S = B.breath, x0 = s.d > 0 ? s.x + 0.9 : s.a, x1 = s.d > 0 ? s.b : s.x - 0.9;
    o.zone = { x0, x1, y0: s.y - S.h, y1: s.y, k: cl(u / S.wind), on: u >= S.wind && u < S.wind + S.on ? (u - S.wind) / S.on : 0 };
    if (u < S.wind) { o.pose = 'wind'; o.k = o.zone.k; } else if (u < S.wind + S.on) { o.pose = 'hit'; o.hurt.push({ x0, x1, y0: s.y - S.h + 0.2, y1: s.y }); } else o.zone = null;
  } else if (s.m === 'rocks') {
    const S = B.rocks;
    o.pose = u < S.wind ? 'wind' : u < S.wind + 700 ? 'hit' : 'idle'; o.k = cl(u / S.wind);
    if (u > S.wind) for (const x of s.pts) {
      const q = (u - S.wind - S.mark) / S.drop;
      if (q < 1.5) o.rocks.push({ x, k: cl((u - S.wind) / S.mark), y: s.y - 12 * (1 - cl(q) * cl(q)), q: Math.max(0, q) });
      if (q > 0.25 && q < 1.12) o.hurt.push({ x0: x - S.r * 0.8, x1: x + S.r * 0.8, y0: s.y - 12 * (1 - cl(q) * cl(q)) - 1.1, y1: s.y - 12 * (1 - cl(q) * cl(q)) });
    }
  } else if (s.m === 'down') { o.pose = 'down'; o.k = cl(u / 900); }
  o.box = { x0: o.x - B.w / 2, x1: o.x + B.w / 2, y0: o.y - B.h, y1: o.y };
  return o;
}

// ───── 乗る 床・つた ─────
// 床の 札 { t, y, v }（v マス/秒。上が マイナス）
export const liftY = (l, s, t) => cl(s.y + s.v * Math.max(0, t - s.t) / 1000, l.top, l.low);
// つたの 札 { t, p, v }（p 0〜1 … 1で 段が 使える）
export const vineP = (s, t) => cl(s.p + s.v * Math.max(0, t - s.t) / 1000);

// ───── ひとりでに 動く 床・くずれる 板・大きな 岩 ─────
// 動く 床は 時こくだけで きまる（送らなくて よい）。はしで ゆっくり
export function moverAt(m, t) {
  const len = Math.abs(m.x1 - m.x0) + Math.abs(m.y1 - m.y0), T = Math.max(3200, len * 1050), p = (1 - Math.cos(((t % T) / T) * Math.PI * 2)) / 2;
  return { x: m.x0 + (m.x1 - m.x0) * p, y: m.y0 + (m.y1 - m.y0) * p };
}
// くずれる 板。t0 … ふんだ 時（0 … まだ）: 0 ふつう ／ 0〜1 ゆれて いる ／ 2 なくなって いる（落ちる 絵は u）
export function crumAt(t0, t) {
  const u = t - t0;
  if (!t0 || u >= CRUM.gone || u < 0) return { st: 0, u: 0, back: t0 ? cl((u - CRUM.gone) / 250) : 1 };
  return u < CRUM.shake ? { st: 1, u: u / CRUM.shake } : { st: 2, u: (u - CRUM.shake) / 1000 };
}
// 岩の 札 { t, x, v }。r … { x, tx, y }。返す { x, y（下の はし）, in: 0〜1 穴に おさまった }
export function rockAt(r, s, t) {
  const x = s.x + (s.v * Math.max(0, t - s.t)) / 1000;
  if (x < r.tx) return { x, y: r.y, in: 0 };
  const at = s.v > 0 ? s.t + ((r.tx - s.x) / s.v) * 1000 : s.t, u = cl((t - at) / 420);
  return { x: r.tx, y: r.y + ROCK.h * u * u, in: u };
}
