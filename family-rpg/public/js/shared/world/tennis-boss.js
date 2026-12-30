// テニスの サーバー: ボス戦（場面の つづき・打って くる 球・当たった 分・弱点・目を 回す。表 data/tennis-boss.js）
//   G.boss … hp max hearts hmax ／ x 今の 横・gx 行く 所 ／ sc 今の 場面 { k, t0 始まり, until, no 何回目, miss, pw 一球勝負の 威力, n 打ち合い } ／ last 前の 場面 ／ next つぎの 場面の 時こく
//     back … ここまで 後ろへ 下がって いる・trip … ここまで くずれて いる（次の 1球が よく 効く）・softN 続けて 読まれた ドロップ・easy 次は ゆるい 高い 球
//     q これから 打つ 時こく ／ wind 打つ 前の 動き ／ weak 弱点 { k -1 … 画面の 左の 手・0 … 頭・1 … 右の 手, t 出た 時こく } ／ diz 目を 回して いる 間 ／ step 0 はじめ・1 半分・2 4分の1 ／ run 落とさず 返した 数
import { BOSS_Y, TENNIS_FORMS, AIR, GOLD } from '../data/tennis.js';
import { SCENES, FIGHTS, HP_N, HEARTS, DMG, DIZZY_MS, DIZZY_AT, LAST_AT, MAD, PUSH, POWER, POWER_AT, WEAK_MS, TRIP, ballsOf } from '../data/tennis-boss.js';
import { cl, shapeAt } from '../tennis-ball.js';
import { DT, r2, rnd, pick, near, tier, serve } from './tennis-util.js';

const START = 1100, GAP = 700; // 名前が 出てから 1球目まで・場面と 場面の 間
export function newBoss(star, n) { const max = Math.round(FIGHTS[star - 1].hp * HP_N[n - 1]), h = HEARTS[star - 1][n - 1]; return { hp: max, max, hearts: h, hmax: h, x: 0, gx: 0, gt: 0, sc: null, last: '', no: 0, next: 0, q: [], wind: null, weak: null, diz: 0, dizN: 0, step: 0, fresh: 0, slow: 0, run: 0, back: 0, backAt: 0, trip: 0, softN: 0, easy: 0, turn: new Map(), feed: new Map() }; }
export function grow(G) { const n = cl(G.teams[0].length, 1, 5), b = G.boss, was = G.n; G.n = n; const max = Math.round(FIGHTS[G.star - 1].hp * HP_N[n - 1]), H = HEARTS[G.star - 1], add = Math.max(0, H[n - 1] - H[was - 1]); b.hp = (b.hp / b.max) * max; b.max = max; b.hmax += add; b.hearts = Math.max(1, b.hearts + add); }

// ───── 当たった ─────
export function land(world, st, b, now) {
  const G = st.G, B = G.boss, sc = B.sc, p = st.ps.get(b.by), dizzy = now < B.diz, form = b.form && b.kind !== 'big'; G.balls = G.balls.filter((q) => q !== b);
  let d = (form ? TENNIS_FORMS[b.form].dmg * tier(p).pow : DMG.q[b.pow] || 0.5) * (b.aim === 'weak' ? DMG.weak : b.aim === 'open' ? DMG.open : 1) * (dizzy ? DMG.dizzy : 1) * (b.was === 'mini' && !form ? DMG.mini : 1) * (b.kind === 'serve' ? DMG.serve : 1) * (b.fire ? DMG.fire : 1), how = b.aim || ''; const soft = b.kind === 'soft', bent = !soft && now < B.trip; if (bent) { B.trip = 0; d *= TRIP.dmg; how = 'trip'; }
  if (b.kind === 'big') { d = DMG.big * (1 + (G.n - 1) * 0.35) * (b.pow > 2 ? 1.25 : 1); how = 'big'; if (sc?.k === 'big') sc.until = 0; }
  else if (sc?.k === 'one' && b.was === 'duel') { // 一球勝負: 威力が たまると 決まる。たまるまでは 打ち返して くる
    sc.pw += (form ? 3 : POWER[b.pow]) + (b.aim ? 0.6 : 0); sc.n++; if (sc.pw >= POWER_AT) { d += DMG.one * (1 + (G.n - 1) * 0.3); how = 'one'; sc.until = 0; } else { d *= 0.5; B.q = [now + 60]; }
  }
  B.hp = Math.max(0, B.hp - d); if (p) p.dmg = (p.dmg || 0) + d; st.out.push(['d', r2(B.hp), r2(d), b.id, how, b.fire ? 1 : 0]); if (b.aim === 'weak') turnWeak(world, st, now);
  if (B.hp <= 0) { G.endT = now; G.over = now + 3400; G.balls = []; B.wind = null; st.out.push(['O', 1]); return; }
  const k = B.hp / B.max; if (!B.dizN && k <= DIZZY_AT) { B.dizN = 1; B.step = 1; B.diz = Math.round(now + DIZZY_MS); close(st); G.balls = []; G.env = null; B.feed = new Map(); st.out.push(['D', B.diz]); return; } // 目を 回した: 全員で 打ちこむ
  if (B.step < 2 && !dizzy && k <= LAST_AT) { B.step = 2; st.out.push(['A']); }
  if (b.kind === 'serve') { B.next = now + 300; return; }
  if (!dizzy) stance(world, st, b, soft, now);
  if (!b.free && sc && !['one', 'many', 'big'].includes(sc.k)) again(B, now + (B.read ? 60 : FIGHTS[G.star - 1].rest));
}
// 下がる・ドロップで くずれる・ドロップを 読む
function stance(world, st, b, soft, now) {
  const B = st.G.boss, W = B.wind, wide = W && ['high', 'curve', 'split'].includes(W.act) && now < W.t1 && now > B.backAt; B.read = 0;
  if (soft && (now < B.back || wide)) { B.back = 0; B.backAt = now + TRIP.gap; B.tripAt = now; B.trip = Math.round(now + TRIP.ms); B.softN = 0; B.easy = 1; if (W) W.act = 'high'; st.out.push(['T', B.trip]); return; }
  if (soft && b.t0 <= (B.tripAt ?? -1e9) + 400) return; // 味方と 同時に、合図へ 打って いた ドロップ: 読まれた ことに しない
  if (soft) { if (++B.softN >= TRIP.read) { B.read = 1; st.out.push(['T', -1]); } return; }
  B.softN = Math.max(0, B.softN - 0.5); if (now > B.backAt && now > B.trip && b.pow > 0 && b.kind !== 'serve' && B.sc && !['one', 'many', 'big'].includes(B.sc.k) && now < B.sc.until - 2500 && rnd(world) < TRIP.p) { B.back = Math.round(now + TRIP.win); B.backAt = B.back + TRIP.gap; st.out.push(['T', 0, B.back]); }
}
const again = (B, t) => { if (B.sc && t < B.sc.until - 900) B.q.push(t); };
const close = (st) => { const B = st.G.boss; B.sc = null; if (B.back) st.out.push(['T', 0, 0]); B.back = 0; B.read = 0; B.wind = null; B.q = []; };
// 落とした → へる ハート
export function missed(st, b, now) {
  const G = st.G, B = G.boss, sc = B.sc; B.run = 0; let n = 1; if (b.kind === 'big') { n = FIGHTS[G.star - 1].drop; if (sc?.k === 'big') sc.until = 0; } else if (b.kind === 'mini') { if (sc) sc.miss++; n = !sc || sc.miss % 2 ? 1 : 0; } else if (b.kind === 'duel') { if (sc?.k === 'one') sc.until = 0; } else if (sc) again(B, now + 700); return n;
}

// ───── 進む ─────
const say = (B, now) => ({ k: B.sc.k, no: B.sc.no, t: Math.round(now) });
function turnWeak(world, st, now) { const B = st.G.boss, l = [-1, 0, 1].filter((k) => k !== B.weak?.k); B.weak = { k: l[Math.floor(rnd(world) * l.length)], t: Math.round(now), was: B.weak?.k ?? null }; st.out.push(['K', B.weak]); }
export function bossStep(world, st, now) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1], live = G.teams[0].map((i) => st.ps.get(i)), slow = B.slow > now ? 1.4 : 1, mad = MAD[B.step], W = B.wind;
  if (B.diz) {
    if (now > B.diz) { B.diz = 0; G.balls = G.balls.filter((b) => b.fly); st.out.push(['D', 0]); serve(st, 0, ++B.no, now); return; }
    for (const p of live) if (!G.balls.some((b) => b.for === p.i) && now > (B.feed.get(p.i) || 0) && now < B.diz - 1100) { B.feed.set(p.i, now + 250); const t0 = Math.round(now + 100), y = Math.min(-2.2, p.y); throwAt(st, { kind: 'high', free: 1, t0, t1: t0 + 1100, from: [r2(p.x * 0.5), 8, 4], to: near(world, G, { ...p, y }, 0.9), h: 2.4, pow: 0, for: p.i }, 'feed'); }
    return;
  }
  // 左右に 動く（打つ 前は 止まる）
  if (now > B.gt) { B.gt = now + 1300 + rnd(world) * 1300; B.gx = r2((rnd(world) * 2 - 1) * 3.3); } B.x += cl((G.sv ? 0 : W ? W.x : B.gx) - B.x, -DT * 3.6 / slow, DT * 3.6 / slow);
  if (G.sv || G.balls.some((b) => b.kind === 'serve')) return; // こちらの サーブを 待つ
  if (!B.weak || now - B.weak.t > WEAK_MS) turnWeak(world, st, now);
  if (!B.sc) { if (now >= B.next) open(world, st, now, C, mad); return; }
  const sc = B.sc, free = !G.balls.length && !W; if (sc.until && now > sc.until) B.q = []; if ((!sc.until || now > sc.until) && free && !B.q.length) { B.last = sc.k; close(st); B.next = now + GAP; return; }
  if (W) { if (now >= W.t1) { B.wind = null; fire(world, st, W, now, live, mad * slow); } return; }
  const i = B.q.findIndex((t) => t <= now); if (i < 0) return; B.q.splice(i, 1); const own = ['one', 'many', 'big'].includes(sc.k), read = B.read && !own, act = B.easy && !own ? 'high' : read ? 'fast' : actOf(world, st, sc, C), many = ballsOf(G.star, G.n);
  const ms = sc.k === 'many' ? 130 : sc.k === 'one' && sc.n ? 300 : act === 'big' ? 1100 : read ? 420 : C.wind * mad * slow * (1 - 0.14 * Math.max(0, many - 2)); B.easy = B.read = 0; B.wind = { act, ...(read ? { read: 1 } : {}), t0: Math.round(now), t1: Math.round(now + ms), x: r2(sc.k === 'many' || ms < 400 ? B.x : cl(B.x + (rnd(world) * 2 - 1) * 1.4, -3.4, 3.4)) }; st.out.push(['W', B.wind]);
}
// 場面を えらぶ・始める
function open(world, st, now, C, mad) {
  const G = st.G, B = G.boss, l = [...C.base, ...(B.step > 0 ? C.half : []), ...(B.step > 1 ? C.last : [])].filter(([k]) => k !== B.last), k = !B.no && !B.last ? C.base[0][0] : B.fresh < B.step ? (B.fresh ? C.last : C.half)[0][0] : pick(world, l), S = SCENES[k], n = ballsOf(G.star, G.n), t = now + START; B.fresh = Math.min(B.step, B.fresh + 1); // 体力が へった 時は、新しい 場面から（半分の 分 → 4分の1の 分）
  B.no++; B.sc = { k, no: B.no, t0: now, until: now + S.ms, miss: 0, pw: 0, n: 0, i: 0, side: rnd(world) < 0.5 ? -1 : 1 }; B.q = []; st.out.push(['Q', say(B, now)]);
  if (k === 'many') { let q = t; for (let j = 0; j < 4 + G.n * 2; j++) { B.q.push(q); q += (rnd(world) < 0.25 ? 760 : 190 + rnd(world) * 330) * mad * (G.n < 2 ? 1.9 : G.n < 3 ? 1.35 : 1); } B.sc.until = q + 200; } else if (k === 'one' || k === 'big') { B.q.push(t); } else for (let j = 0; j < (k === 'lob' ? Math.min(n, G.n) : n); j++) B.q.push(t + j * 620);
  if (S.env) { const t1 = Math.round(t - 100); G.env = { k: S.env, t1, t2: Math.round(now + S.ms + 400), d: envOf(world, S.env) }; st.out.push(['E', G.env]); }
}
export function envOf(world, k, vs) {
  const S = () => (rnd(world) < 0.5 ? -1 : 1); if (k === 'wind') return [S() * (0.9 + rnd(world) * 0.5), vs ? 0 : S() * 0.4].map(r2); if (k !== 'ice') return 0;
  const d = []; for (let j = 0; j < 40 && d.length < 3; j++) { const q = [r2((rnd(world) * 2 - 1) * 3.6), r2(-3.4 - rnd(world) * 6), r2(1.5 + rnd(world) * 0.6)]; if (d.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 3.2)) d.push(q); } return vs ? [...d, ...d.map(([x, y, r]) => [-x, -y, r])] : d;
}
// 場面ごとの 打ち方
function actOf(world, st, sc, C) {
  const r = rnd(world), hard = C.more; switch (sc.k) { case 'one': return 'duel'; case 'many': return 'mini'; case 'big': return 'big'; case 'lob': return r < 0.85 ? 'high' : 'hit'; case 'ghost': return r < 0.7 ? 'split' : 'hit'; case 'curve': return r < 0.75 ? 'curve' : 'hit'; case 'shake': return r < 0.26 ? 'drop' : r < 0.6 ? 'fast' : 'slow'; case 'rally': return r < 0.14 ? 'high' : r < 0.26 ? 'drop' : 'hit'; default: return r < 0.2 ? 'high' : r < 0.45 && hard ? 'curve' : 'hit'; }
}
function throwAt(st, b, how) { const G = st.G, q = { id: ++G.ids, by: 'B', side: 0, curve: 0, h: 0.6, pow: 1, ...b }; G.balls.push(q); st.out.push(['b', q, 0, how]); return q; }
function fire(world, st, w, now, live, m) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1], sc = B.sc, from = [r2(B.x), BOSS_Y - 0.6, 4.2], t0 = Math.round(now), late = 1 - cl((now - G.t0 - 240000) / 600000, 0, 0.3), side = rnd(world) < 0.5 ? -1 : 1; if (!sc) return; let act = w.act;
  const busy = (p) => G.balls.filter((b) => b.for === p.i && !b.fly).length * 1e9 + (B.turn.get(p.i) || 0) + rnd(world) * 900, p = live.slice().sort((a, b) => busy(a) - busy(b))[0]; if (!p) return; B.turn.set(p.i, now); // 全員に 順に
  if (['hit', 'fast', 'slow'].includes(act) && Math.abs(p.y) < AIR.deep && rnd(world) < 0.4) act = 'high'; // 前に 出た 人は 頭の 上を ねらう
  const half = shapeAt(G.env, now + 1200).half - 0.5; let to = near(world, G, p, C.run), d = C.dur, h = 0.6; const o = {};
  if (act === 'high') { d += 380; h = 4.6; to = [to[0], r2(-6.5 - rnd(world) * 3)]; } else if (act === 'drop') { d += 60; h = 2; to[1] = r2(-3 - rnd(world) * 0.9); } else if (act === 'curve') o.curve = r2(side * (1.9 + rnd(world) * 1.5)); else if (act === 'split') o.fakes = [side * 2.4, side * -2.4].slice(0, G.star > 4 && rnd(world) < 0.6 ? 2 : 1);
  else if (act === 'fast' || act === 'slow') { sc.side *= -1; to = [r2(cl(G.n > 1 && rnd(world) < 0.5 ? p.x + sc.side * 3 : sc.side * (3 + rnd(world) * 1.4), -half, half)), r2(-5 - rnd(world) * 5)]; d *= act === 'fast' ? (w.read ? 0.76 : 0.84) : 1.22; if (act === 'slow') h = 2.4; }
  else if (act === 'mini') { d *= 0.95 + rnd(world) * 0.4; h = 0.6 + rnd(world) * 1.6; } else if (act === 'duel') { d *= 1.06 * 0.93 ** sc.n; to = near(world, G, p, Math.min(4.2, 2.4 + sc.n * 0.4)); o.n = sc.n; } else if (act === 'big') { d = 1800; h = 1.8; to = near(world, G, p, 2.4); o.push = 0; o.big = 1; }
  if (!['big', 'mini', 'duel'].includes(act) && now > (B.gold || G.t0 + 9000) && rnd(world) < GOLD.boss) { B.gold = now + GOLD.gap; o.gold = 1; delete o.fakes; }
  throwAt(st, { kind: ['split', 'fast', 'slow'].includes(act) ? 'hit' : act, t0, t1: Math.round(t0 + d * m * late), from, to, h, for: p.i, ...o }, 'boss');
}
// 大玉に 当てた: たまったら ボスへ・足りなければ 少し おし返されて、もう 1回 打てる
export function pushBig(world, st, p, b, h, id) {
  const G = st.G, n = b.push + (h.kind === 'skill' || h.how === 'smash' ? PUSH.just : PUSH[h.q]), t0 = Math.round(h.t), from = [r2(p.x), r2(p.y), 1.2]; if (n >= PUSH.need) return { id, by: p.i, side: 1, kind: 'big', t0, t1: t0 + 900, from, to: [G.boss.x, BOSS_Y].map(r2), h: 1.4, curve: 0, pow: h.q === 'just' ? 3 : 2, fly: 1, n: 0 };
  const to = [r2(cl(p.x + (rnd(world) * 2 - 1) * 1.1, -4.4, 4.4)), r2(cl(p.y - 0.7, -10, -2.5))], q = G.teams[0].map((i) => st.ps.get(i)).sort((a, c) => Math.hypot(a.x - to[0], a.y - to[1]) + (a === p ? 1.5 : 0) - Math.hypot(c.x - to[0], c.y - to[1]) - (c === p ? 1.5 : 0))[0]; return { id, by: p.i, side: 0, kind: 'big', big: 1, push: r2(n), t0, t1: t0 + 1150, from, to, h: 2.8, curve: 0, pow: 1, for: q.i, n: 0 };
}
