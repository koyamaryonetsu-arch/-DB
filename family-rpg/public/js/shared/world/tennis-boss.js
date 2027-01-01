// テニスの サーバー: ボス戦（ボスが 走る・打ち返す・返せない・目を 回す。表 data/tennis-boss.js・とどくかの 計算 tennis-boss-ball.js）
//   こちらの 球が とんだ 時に、ボスが いつ どこで 打つか・とどくかを 決めて（plan）、画面へ 知らせる（'m'）。走る 道は 時こくだけで きまるので、どの 画面でも 同じ
//   G.boss … { hp max hearts hmax, x y 今の 所, mv 走る 道（tennis-boss-ball.js の bossAt）, slow おそい 間, run 落とさず 返した 数, softN 続けて 使われた ドロップ, q つぎの 球を 出す 時こく, diz 目を 回して いる 間, dizN 1 … もう 回した }
//     jobs … 打つ 仕事 { b 球, see 走りだす 時こく, t 打つ 時こく, a 着く 時こく, x, y, k 'ok'|'far'|'miss', s 手の 側, w かまえ, rest 打った 後 動けない 間, feed はじめの 球, lock もう かわらない, sent 打った（球を 出した）, done 決まった }
import { AIR, GOLD, TENNIS_FORMS } from '../data/tennis.js';
import { FIGHTS, HP_N, LEG_N, REST_N, RUN_N, BALLS, HEARTS, DMG, DIZZY_MS, DIZZY_AT, PUSH, GAP, FEED, HOLD, LEAD, ENV, SKILL } from '../data/tennis-boss.js';
import { cl, shapeAt } from '../tennis-ball.js';
import { bossAt, bossShot, reachBall, tempo } from '../tennis-boss-ball.js';
import { r2, rnd, pick, near, tier, gauss } from './tennis-util.js';

const CAPE = 0.5; // よゆうの ある 球で、大きな 打ち方を する わりあい
export function newBoss(star, n) { const C = FIGHTS[star - 1], max = r2(C.hp * HP_N[n - 1]), h = HEARTS[star - 1][n - 1]; return { hp: max, max, hearts: h, hmax: h, x: 0, y: C.home, mv: [[0, 1, 0, C.home, 0, C.home]], jobs: [], q: [], diz: 0, dizN: 0, slow: 0, run: 0, softN: 0, envAt: 0, turn: new Map(), feed: new Map() }; }
export function grow(G) { const n = cl(G.teams[0].length, 1, 5), b = G.boss, was = G.n; G.n = n; const max = r2(FIGHTS[G.star - 1].hp * HP_N[n - 1]), H = HEARTS[G.star - 1], add = Math.max(0, H[n - 1] - H[was - 1]); b.hp = (b.hp / b.max) * max; b.max = max; b.hmax += add; b.hearts = Math.max(1, b.hearts + add); }
export const actsOf = (B) => B.jobs.map(({ k, w, a, t, s, rest }) => ({ k, w, a: Math.round(a), t: Math.round(t), s, rest })); // 画面が ポーズを えらぶ

// ───── とどくか ─────
const legs = (G, now) => { const C = FIGHTS[G.star - 1], v = LEG_N[G.n - 1] * (G.boss.slow > now ? SKILL.slow : 1); return { side: C.side * v, fore: C.fore * v, rear: C.rear * v, reach: C.reach, long: C.long }; };
const seeAt = (C, b, B, now, fooled) => (b.form === 'drop' ? b.t0 + (b.t1 - b.t0) * SKILL.lost : b.t0 + C.react * (B.slow > now ? 1.3 : 1) + (fooled ? SKILL.fooled : 0));
// こちらの 球が とんだ
export function incoming(world, st, b, now) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1]; B.softN = b.kind === 'soft' ? Math.min(3, B.softN + 1) : Math.max(0, B.softN - 0.4); if (B.diz) return;
  B.jobs.push({ b, see: seeAt(C, b, B, now, b.fakes && rnd(world) < SKILL.fake) }); plan(world, st, now);
}
const restOf = (G, C, k, w, b) => (k === 'miss' ? 760 : k === 'far' ? C.weak + (b?.heavy ? SKILL.heavy : 0) : w === 'wind' ? C.rest * REST_N[G.n - 1] : C.big);
function tryOrder(G, l, now, last, soon) { // l の 順に 取りに 行く（soon … 1つ目は 早めに 打って、2つ目へ）
  const B = G.boss, C = FIGHTS[G.star - 1], L = legs(G, now), out = []; let x, y, T = last ? last.t + last.rest : 0, sum = 0;
  for (const j of l) {
    let t = Math.max(now, j.see, T), p = out.length ? { x, y } : bossAt(B.mv, t); if (!out.length && p.go && C.turn && p.dx * (j.b.to[0] - p.x) < 0 && Math.abs(j.b.to[0] - p.x) > C.reach) { t += C.turn; p = bossAt(B.mv, t); } // 逆を つかれた: すべって 止まれない
    let q = reachBall(L, j.b, p.x, p.y, t, soon && !out.length), stuck = 0; if (q.k === 'miss' && T > j.see) { const o = reachBall({ ...L, side: 0.01, fore: 0.01, rear: 0.01, long: 0 }, j.b, p.x, p.y, Math.max(now, j.see, T - 900)); if (o.k === 'ok') { q = o; stuck = 1; } } // 打った 後の すきでも、すぐ 横の 球には 手が 出る（浮いた 球）
    const hard = C.shell && j.b.pow > 1 && !j.b.heavy && !j.b.form, k = q.k === 'far' && hard ? 'ok' : q.k === 'ok' && (j.b.heavy || stuck) ? 'far' : q.k;
    x = q.x; y = q.y; sum += { ok: 3, far: 2, miss: 0 }[k] + cl(q.slack, -1, 1) * 0.1; T = q.t + restOf(G, C, k, 'wind'); out.push({ j, q, k, t, p });
  } return { out, sum };
}
function plan(world, st, now) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1], half = B.hp / B.max <= DIZZY_AT, l = B.jobs.filter((j) => !j.lock).sort((a, b) => a.b.t1 - b.b.t1), last = B.jobs.filter((j) => j.lock).at(-1);
  let best = tryOrder(G, l, now, last); if (l.length === 2) for (const [q, soon] of [[l, 1], [[l[1], l[0]], 0], [[l[1], l[0]], 1]]) { const o = tryOrder(G, q, now, last, soon); if (o.sum > best.sum) best = o; }
  let { x, y } = last && !l.length ? last : bossAt(B.mv, now), T = last ? last.t + last.rest : now, rush = !!last?.rush; const first = best.out[0]; if (first) B.mv = B.mv.filter((m) => m[0] < first.t);
  for (const { j, q, k, t, p } of best.out) {
    B.mv.push([t, q.a, p.x, p.y, q.x, q.y].map(r2)); if (j.k !== k) { j.w = 'wind'; if (k === 'ok') { const f = G.teams[0].map((i) => st.ps.get(i)); if (q.t - q.a > HOLD && rnd(world) < CAPE) j.w = pick(world, [...C.hits, ...(half ? C.half : [])]); else if (f.some((o) => Math.abs(o.y) < AIR.deep) && rnd(world) < 0.35) j.w = 'high'; } j.rush = k === 'ok' && rnd(world) < C.rush; }
    Object.assign(j, { k, t: q.t, a: q.a, x: q.x, y: q.y, s: q.s, at: q.at, rest: restOf(G, C, k, j.w, j.b) }); ({ x, y } = q); T = q.t + j.rest; rush = j.rush;
  }
  if (!l.length) B.mv = B.mv.filter((m) => m[0] <= Math.max(now, last?.t || 0)); const hy = rush ? C.front : Math.max(5, C.home - B.softN * C.read); B.mv.push([T, T + (Math.hypot(x, hy - y) * 1000) / C.back, x, y, 0, hy].map(r2)); while (B.mv.length > 1 && B.mv[1][0] < now - 400) B.mv.shift();
  B.jobs = [...B.jobs.filter((j) => j.lock), ...best.out.map((o) => o.j)]; st.out.push(['m', B.mv, actsOf(B)]);
}

// ───── 決まった・落とした ─────
const DONE = { soft: 'soft', high: 'high', smash: 'smash', big: 'big', serve: 'serve' };
export function land(world, st, b, now) {
  const G = st.G, B = G.boss, p = st.ps.get(b.by); G.balls = G.balls.filter((q) => q !== b);
  const d = r2((b.form ? 1 + TENNIS_FORMS[b.form].dmg * DMG.form * tier(p).pow : b.kind === 'big' ? DMG.big : b.kind === 'smash' ? DMG.smash : DMG.q[b.pow] || 1) * (b.fire ? DMG.fire : 1) * (B.diz ? DMG.dizzy : 1));
  B.hp = Math.max(0, r2(B.hp - d)); if (B.hp < 0.1) B.hp = 0; if (p) p.dmg = (p.dmg || 0) + d; st.out.push(['d', B.hp, d, b.id, B.diz ? 'dizzy' : b.form ? 'skill' : DONE[b.kind] || '', b.fire ? 1 : 0]);
  if (B.hp <= 0) { G.endT = now; G.over = now + 3400; G.balls = []; st.out.push(['O', 1]); return; }
  if (!B.dizN && B.hp / B.max <= DIZZY_AT) { const { x, y } = bossAt(B.mv, now); B.dizN = 1; B.diz = Math.round(now + DIZZY_MS); B.mv = [[now, now + 1, x, y, x, y].map(r2)]; B.jobs = []; B.q = []; G.balls = []; G.env = null; B.feed = new Map(); st.out.push(['m', B.mv, []], ['D', B.diz]); } // 目を 回した: 全員で 打ちこむ
}
export function missed(st, b) { st.G.boss.run = 0; return b.kind === 'big' ? FIGHTS[st.G.star - 1].drop : 1; } // へる ハート

// ───── 進む ─────
export function bossStep(world, st, now) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1]; Object.assign(B, bossAt(B.mv, now));
  if (B.diz) {
    if (now > B.diz) { B.diz = 0; G.balls = []; st.out.push(['D', 0]); plan(world, st, now); return; }
    for (const b of G.balls.filter((q) => q.side === 1 && now >= q.t1)) { land(world, st, b, now); if (G.over) return; }
    for (const p of G.teams[0].map((i) => st.ps.get(i))) if (!G.balls.some((b) => b.for === p.i) && now > (B.feed.get(p.i) || 0) && now < B.diz - 1100) { B.feed.set(p.i, now + 250); const t0 = Math.round(now + 100), y = Math.min(-2.2, p.y); throwAt(st, { kind: 'high', free: 1, t0, t1: t0 + 1100, from: [r2(p.x * 0.5), 8, 4], to: near(world, G, { ...p, y }, 0.9), h: 2.4, for: p.i }, 0, 'feed'); }
    return;
  }
  for (const j of B.jobs) {
    if (!j.sent && now >= j.t - LEAD) { j.lock = j.sent = 1; if (j.k !== 'miss') fire(world, st, j, now); }
    if (j.k === 'miss' && !j.done && now >= j.t + 60) { j.done = 1; land(world, st, j.b, now); if (G.over || B.diz) return; }
  }
  B.jobs = B.jobs.filter((j) => now < j.t + j.rest); if (G.sv || G.balls.some((b) => b.kind === 'toss')) return; // こちらの サーブを 待つ
  // 球が たりない: つぎの 球を 出す
  const due = B.jobs.filter((j) => j.feed && !j.sent).length + G.balls.length + B.q.length; for (let i = due; i < BALLS[G.n - 1]; i++) B.q.push(now + GAP + i * 500);
  if (B.q.length && now >= B.q[0] && !B.jobs.some((j) => j.lock || j.feed || j.t - now < (now > B.q[0] + 1400 ? 760 : FEED + C.rest + 400))) { B.q.shift(); feed(world, st, now, C); }
}
function feed(world, st, now, C) {
  const G = st.G, B = G.boss, { x, y } = bossAt(B.mv, now), half = B.hp / B.max <= DIZZY_AT, l = C.env; let w = 'wind';
  if (l.length && now > Math.max(B.envAt, G.t0 + 12000) && rnd(world) < ENV.p * (half ? 1.5 : 1)) { w = 'call'; B.envAt = now + ENV.ms + ENV.gap; } else if (rnd(world) < CAPE * 0.7) w = pick(world, [...C.hits, ...(half ? C.half : [])]);
  const t = now + FEED + (w === 'wind' ? 0 : 160); B.mv = [...B.mv.filter((m) => m[0] < now), [now, now + 1, x, y, x, y].map(r2)]; B.jobs.push({ feed: 1, lock: 1, k: 'ok', w, a: now, t, x, y, s: -1, at: [x - 1, y, 2.4], rest: C.rest }); plan(world, st, now);
}
export function envOf(world, k, vs) {
  const S = () => (rnd(world) < 0.5 ? -1 : 1); if (k === 'wind') return [S() * (0.9 + rnd(world) * 0.5), vs ? 0 : S() * 0.4].map(r2); if (k !== 'ice') return 0;
  const d = []; for (let j = 0; j < 40 && d.length < 3; j++) { const q = [r2((rnd(world) * 2 - 1) * 3.6), r2(-3.4 - rnd(world) * 6), r2(1.5 + rnd(world) * 0.6)]; if (d.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 3.2)) d.push(q); } return vs ? [...d, ...d.map(([x, y, r]) => [-x, -y, r])] : d;
}
function throwAt(st, b, prev, how) { const G = st.G, q = { id: ++G.ids, by: 'B', side: 0, curve: 0, h: 0.6, pow: 1, n: 0, ...b }; G.balls.push(q); st.out.push(['b', q, prev, how]); return q; }
// ボスが 打つ（j.t に ラケットに 当たる）
function fire(world, st, j, now) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1], b = j.b, n = b ? (b.n || 0) + 1 : 0, sp = tempo(n, 'boss'), t0 = Math.round(j.t), live = G.teams[0].map((i) => st.ps.get(i)), side = rnd(world) < 0.5 ? -1 : 1, from = [r2(cl(j.at[0], -6, 6)), r2(j.at[1]), r2(Math.max(1.3, j.at[2] || 1))]; G.balls = G.balls.filter((q) => q !== b); let act = j.k === 'far' ? 'weak' : j.w;
  const busy = (p) => G.balls.filter((q) => q.for === p.i && q.side === 0).length * 1e9 + (B.turn.get(p.i) || 0) + rnd(world) * 900, p = live.slice().sort((a, c) => busy(a) - busy(c))[0]; if (!p) return; B.turn.set(p.i, now); // 全員に 順に
  if (act === 'call') { const l = C.env.filter((k) => k !== B.envK), k = B.envK = l[Math.floor(rnd(world) * l.length)] || C.env[0]; G.env = { k, t1: t0 + 500, t2: t0 + 500 + ENV.ms, d: envOf(world, k) }; st.out.push(['E', G.env]); act = 'wind'; }
  const half = shapeAt(G.env, j.t + 1200).half - 0.5, o = {}; let to = near(world, G, p, C.run * RUN_N[G.n - 1]), d = C.dur * (0.55 + (0.45 * Math.hypot(from[0] - to[0], from[1] - to[1])) / 17), h = 0.7;
  if (act === 'weak') { to = [r2(cl(p.x * 0.5 + (rnd(world) * 2 - 1) * 2, -half, half)), -8.2]; d = 1700; h = 4.6; o.bk = 0.88; } else if (act === 'high') { to = [to[0], r2(-7.5 - rnd(world) * 2)]; d += 380; h = 4.6; } else if (act === 'drop') { to[1] = r2(-3 - rnd(world) * 0.9); d += 120; h = 2; } else if (act === 'curve') o.curve = r2(side * (1.9 + rnd(world) * 1.5)); else if (act === 'split') o.fakes = [side * 2.4, side * -2.4].slice(0, G.star > 4 && rnd(world) < 0.6 ? 2 : 1);
  else if (act === 'fast') { to = [r2((p.x > 0 ? -1 : 1) * (1.5 + rnd(world) * (half - 1.5))), r2(-6.5 - rnd(world) * 3)]; d *= 0.86; } else if (act === 'big') { d = 1750; h = 1.8; to = near(world, G, p, 2.2); o.push = 0; o.big = 1; }
  if (!o.big && act !== 'weak' && now > (B.gold || G.t0 + 9000) && rnd(world) < GOLD.boss) { B.gold = now + GOLD.gap; o.gold = 1; delete o.fakes; }
  throwAt(st, { kind: ['split', 'fast', 'wind'].includes(act) ? 'hit' : act, t0, t1: Math.round(t0 + d / (o.big ? 1 : sp)), from, to, h, for: p.i, n, ...o }, b?.id ?? 0, 'boss');
}
// 重い 球に 当てた: たまったら ボスへ（とどいても、浮いた 球しか 返せない）・足りなければ 少し おし返されて、もう 1回 打てる
export function pushBig(world, st, p, b, h, id) {
  const G = st.G, n = b.push + (h.kind === 'skill' || h.how === 'smash' ? PUSH.just : PUSH[h.q]), t0 = Math.round(h.t), from = [r2(p.x), r2(p.y), 1.2]; if (n >= PUSH.need) return { id, by: p.i, side: 1, kind: 'big', heavy: 1, t0, t1: t0 + 820, from, to: [r2(cl(h.ax || 0, -1, 1) * 4), 9.5], h: 1, curve: 0, pow: h.q === 'just' ? 3 : 2, fly: 1, n: (b.n || 0) + 1 };
  const to = [r2(cl(p.x + (rnd(world) * 2 - 1) * 1.1, -4.4, 4.4)), r2(cl(p.y - 0.7, -10, -2.5))], q = G.teams[0].map((i) => st.ps.get(i)).sort((a, c) => Math.hypot(a.x - to[0], a.y - to[1]) + (a === p ? 1.5 : 0) - Math.hypot(c.x - to[0], c.y - to[1]) - (c === p ? 1.5 : 0))[0]; return { id, by: p.i, side: 0, kind: 'big', big: 1, push: r2(n), t0, t1: t0 + 1150, from, to, h: 2.8, curve: 0, pow: 1, for: q.i, n: b.n || 0 };
}
// コンピューターの ねらい: ボスから いちばん 遠い 所へ（少し まちがえる）
export function cpuAim(world, st, p, c, now) {
  const G = st.G, B = G.boss, C = FIGHTS[G.star - 1], L = legs(G, now), h = { i: p.i, team: 0, x: p.x, y: p.y, z: c.z, how: c.how, t: now, q: c.q }, l = [['hit', -0.9], ['hit', 0.9], ...(c.how === 'smash' ? [] : [['high', -0.7], ['high', 0.7], ['soft', B.x > 0 ? -0.6 : 0.6]])];
  return l.map(([kind, ax]) => { const b = bossShot({ ...h, kind, ax }, { n: 1 }), t = seeAt(C, b, B, now), o = bossAt(B.mv, t); return { kind, ax, v: reachBall(L, b, o.x, o.y, t).slack + gauss(world) * 0.22 }; }).sort((a, b) => a.v - b.v)[0];
}
