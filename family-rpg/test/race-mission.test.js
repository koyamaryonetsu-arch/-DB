// レース「ボスを抜く」の ミッション（全員で抜く・エースを勝たせる・みんなで止める）: きめ方・勝ち負け・家族の 技は 家族に 当たらない・風よけと 技の 助け・切れた 人／エースが 抜けた 時
import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSIONS, BOSSES, ANGRY, STAGGER, AID_R, ACE_R, HELP, LEE, needOf, paceOf, aided } from '../public/js/shared/data/race-boss.js';
import { clearedOf, bestOf, fdOf } from '../public/js/shared/data/family-dungeon.js';
import { inLee, newRacer, stepRacer } from '../public/js/shared/race-phys.js';
import { startFdRun } from '../public/js/shared/world/family-dungeon.js';
import { trackOf } from '../public/js/shared/world/race.js';
import { crew, tick } from './famdun-play.js';
import { playRace, withClock, cutLine, comeBack } from './race-play.js';

const D = fdOf('race');
// 画面の ない 家族（たよりだけ とどく）。走る 所は こちらで 決める
async function team(n, opt = {}, { jobs = null, star = 1, prac = false } = {}) {
  const { world, bots } = await crew(opt.seed || 5, n); for (const [i, b] of bots.entries()) { b.s.char.vehicles = ['horse']; if (jobs) b.s.char.job = jobs[i]; if (star > 1) b.s.char.quests = { ...(b.s.char.quests || {}), fdStar: { race: star - 1 } }; }
  const run = startFdRun(world, bots.map((b) => b.s), 'race', star), st = run.st, off = new Set(), ev = (i, ...e) => world.handle(bots[i].s, { t: 'rc', no: st.no, e }, bots[i].conn); if (prac) run.prac = true;
  const go = async (ms, until = () => false) => { for (let t = 0; t < ms && !until(); t += 50) { bots.forEach((_, i) => { if (!off.has(i)) world.handle(bots[i].s, { t: 'rc', k: 'ping', no: st.no }, bots[i].conn); }); await tick(world, bots); } };
  const P = (i) => st.ps.get(i), pick = (o, i = 0) => ev(i, ['o', { mode: 'boss', star, ...o }]);
  const race = async (o = opt) => { pick(o); ev(0, ['go']); bots.forEach((_, i) => ev(i, ['ok'])); await go(4000, () => st.ph === 'load'); bots.forEach((_, i) => ev(i, ['L'])); await go(30000, () => { bots.forEach((_, i) => ev(i, ['L'])); return st.ph === 'race'; }); await go(6000, () => world.now() > st.t0 + 100); st.t0 -= 90000; st.boss.next = 1e15; for (const p of st.ps.values()) Object.assign(p.r, { v: 0, s: 1000 }); st.boss.r.s = 1100; };
  const at = (i, s, v = 0) => Object.assign(P(i).r, { s, v }), goal = (i, ms = world.now() - st.t0) => { at(i, st.T.len - 20); ev(i, ['F', ms]); }, past = (s = st.T.len + 1) => { st.boss.r.s = s; };
  return { world, bots, run, st, off, ev, go, P, pick, race, at, goal, past };
}
const hit = (t, i) => { t.st.boss.angry = 0; t.P(i).r.ram = 1; t.ev(i, ['B']); };

test('ミッションを きめるのは えらぶ 人だけ。知らない 物・前の 画面は「エース＝えらぶ 人」。「家族で競う」は 今まで どおり', async () => {
  const t = await team(3); t.ev(0, ['o', { mode: 'boss', star: 1 }]); assert.deepEqual([t.st.opt.mission, t.st.opt.ace], ['ace', 0]);
  for (const mission of Object.keys(MISSIONS)) { t.pick({ mission, ace: 2 }); assert.deepEqual([t.st.opt.mission, t.st.opt.ace], [mission, 2]); }
  for (const bad of ['toString', 'x', null, 3]) { t.pick({ mission: bad, ace: 9 }); assert.deepEqual([t.st.opt.mission, t.st.opt.ace], ['ace', 0]); }
  t.pick({ mission: 'all' }); t.pick({ mission: 'stop' }, 1); assert.equal(t.st.opt.mission, 'all');
  t.pick({ mission: 'ace', ace: 2 }); t.ev(2, ['q']); await t.go(200); assert.equal(t.st.opt.ace, 0, '走る 前に エースが 抜けた: えらぶ 人に');
  for (let star = 1; star <= 5; star++) for (let n = 1; n <= 5; n++) { const q = needOf(star, n); assert.ok(q >= 2 && q >= needOf(Math.max(1, star - 1), n) && q >= needOf(star, Math.max(1, n - 1)) && q * (STAGGER + ANGRY) < 75000, `★${star} ${n}人 ${q}`); }
  await playRace({ n: 2, star: 1, seed: 3, maxMin: 2, on: (k, play) => { const st = play.run.st; if (st.ph !== 'race') return; assert.ok(!st.boss && !st.need && !st.vd && [...st.ps.values()].length === 8); return false; } });
});
test('全員で抜く: 1人 抜いた だけでは 勝ちに ならない。全員が 先なら 勝ち。1人でも 残れば 負け（わけと 距離が とどく）', async () => {
  let t = await team(3); await t.race({ mission: 'all' }); t.goal(0); t.goal(1); await t.go(500); assert.ok(!t.st.vd); t.goal(2); await t.go(200); assert.deepEqual([t.st.vd.win, t.st.vd.n, t.st.vd.of], [1, 3, 3]);
  await t.go(6000, () => t.st.ph === 'result'); assert.equal(t.st.res.win, 1); for (const b of t.bots) { assert.equal(clearedOf(b.s.char, D), 1); assert.ok(bestOf(b.s.char, D, 1) > 0); }
  t = await team(3, { seed: 6 }); await t.race({ mission: 'all' }); t.goal(0); t.goal(1); t.at(2, t.st.T.len - 150); t.past(); await t.go(1000, () => t.st.vd); assert.deepEqual([t.st.vd.win, t.st.vd.why, t.st.vd.n, t.st.vd.of, t.st.vd.gap], [0, 'late', 2, 3, 150]);
  await t.go(6000, () => t.st.ph === 'result'); assert.equal(t.st.res.win, 0); for (const b of t.bots) assert.equal(clearedOf(b.s.char, D), 0); assert.ok(bestOf(t.bots[0].s.char, D, 1) > 0, '負けても、ゴールした 人の タイムは のこる'); assert.equal(bestOf(t.bots[2].s.char, D, 1), 0, '走り切って いない 人には つかない');
});
test('ゴールの 知らせが おくれて とどいても、時間で くらべる。ボスより 後の ゴールは 数えない', async () => {
  let t = await team(2); await t.race({ mission: 'all' }); t.goal(0); t.at(1, t.st.T.len - 20); t.past(); await t.go(200); assert.ok(t.st.boss.done && !t.st.vd); t.ev(1, ['F', t.st.boss.done - 60]); await t.go(100); assert.equal(t.st.vd.win, 1);
  t = await team(2, { seed: 6 }); await t.race({ mission: 'all' }); t.goal(0); t.past(); await t.go(200); t.goal(1, t.st.boss.done + 100); await t.go(600); assert.deepEqual([t.st.vd.win, t.st.vd.why], [0, 'late']);
});
test('全員で抜く: 切れた 人（かわりが 走る）は 勝ち負けに 数えない。もどって いれば 数える。走って いない 人も 数えない', async () => {
  let t = await team(3); await t.race({ mission: 'all' }); t.off.add(2); await t.go(7000); t.at(2, 300); t.goal(0); t.goal(1); await t.go(200); assert.deepEqual([t.st.vd.win, t.st.vd.of], [1, 2]);
  t = await team(3, { seed: 6 }); await t.race({ mission: 'all' }); t.off.add(2); await t.go(7000); t.off.delete(2); await t.go(200); t.at(2, 300); t.goal(0); t.goal(1); await t.go(300); assert.ok(!t.st.vd, 'もどった 人を 待つ'); t.past(); await t.go(1000, () => t.st.vd); assert.equal(t.st.vd.win, 0);
});
test('エースを勝たせる: エースが 先なら 勝ち（ほかの 人は 何位でも よい）。エースが 負ければ 負け', async () => {
  let t = await team(3); await t.race({ mission: 'ace', ace: 1 }); t.goal(0); await t.go(300); assert.ok(!t.st.vd); t.goal(1); await t.go(100); assert.equal(t.st.vd.win, 1); await t.go(6000, () => t.st.ph === 'result'); assert.deepEqual([t.st.res.win, t.st.res.ace, t.st.res.mission], [1, 1, 'ace']); assert.equal(clearedOf(t.bots[2].s.char, D), 1, 'クリアは 全員'); assert.equal(bestOf(t.bots[2].s.char, D, 1), 0);
  t = await team(3, { seed: 6 }); await t.race({ mission: 'ace', ace: 1 }); t.goal(0); t.goal(2); t.at(1, t.st.T.len - 90); t.past(); await t.go(1000, () => t.st.vd); assert.deepEqual([t.st.vd.win, t.st.vd.gap], [0, 90]);
});
test('エースが 抜けた・切れた: いちばん 先に いる 家族が 引きつぐ。少しの 間の とぎれでは 変わらない。えらぶ 人が 変わっても ミッションは そのまま', async () => {
  const t = await team(4); await t.race({ mission: 'ace', ace: 0 }); t.at(1, 1020); t.at(2, 1300); t.at(3, 1200); t.off.add(0); await t.go(4000); assert.equal(t.st.opt.ace, 0); await t.go(4000); assert.deepEqual([t.st.opt.ace, t.st.host, t.st.opt.mission], [2, 1, 'ace']);
  t.off.delete(0); await t.go(300); assert.equal(t.st.opt.ace, 2, 'もどっても、引きついだ 人の まま'); t.at(0, 500); t.at(1, 600); t.ev(2, ['q']); await t.go(300); assert.equal(t.st.opt.ace, 3); t.goal(3); await t.go(100); assert.equal(t.st.vd.win, 1);
});
test('みんなで止める: 決まった 数で ボスが くずれて、その場で 勝ち。怒って いる 間は 数えない。1人の 連打では 止まらない', async () => {
  const t = await team(3); await t.race({ mission: 'stop' }); const n = t.st.need, b = t.st.boss; assert.equal(n, needOf(1, 3)); t.at(0, 1095);
  for (let k = 0; k < n + 2; k++) hit(t, 0); assert.equal(b.hits, n - 1, 'さいごの 1回は ほかの 人'); assert.ok(!t.st.vd);
  t.P(1).r.ram = 1; t.ev(1, ['B']); assert.equal(b.hits, n - 1, '怒って いる 間'); hit(t, 1); await t.go(100); assert.deepEqual([b.hits, t.st.vd.win, b.down, b.over], [n, 1, true, true]); const u = await team(2, { seed: 8 }); await u.race({ mission: 'stop' }); u.P(1).aid = 1; for (let k = 0; k < u.st.need; k++) hit(u, 0); assert.equal(u.st.boss.hits, u.st.need, '技で 助けて いる 人が いれば、数える');
  const s = b.r.s; b.next = 0; await t.go(3000); assert.ok(b.r.s - s < 60 && b.r.v < 3 && !t.st.ents.some((e) => e.by === 'B')); await t.go(3000, () => t.st.ph === 'result'); assert.deepEqual([t.st.res.win, t.st.res.hits, t.st.res.need], [1, n, n]); assert.equal(clearedOf(t.bots[2].s.char, D), 1); assert.equal(bestOf(t.bots[0].s.char, D, 1), 0, '走り切る 前に 勝った 時、タイムは つかない');
});
test('みんなで止める: あと 1回を ほかの 人に ゆずる 時、当てた 人と ほかの 人で 言葉が ちがう', async () => {
  let got = null; await playRace({ n: 3, mode: 'boss', mission: 'stop', star: 1, seed: 3, stay: true, on: (_, play) => {
    const l = play.ps.map((p) => p.g); if (got || !l.every((g) => g.st?.ph === 'race' && g.st.boss && g.st.r)) return; got = l.map((g) => { let m = ''; const say = g.say; g.say = (t, c, sub) => { m = `${sub}${t}`; }; g.event(['b', l[0].st.me, 1, 1], performance.now()); g.say = say; return m; });
  } });
  assert.deepEqual(got, ['あと1回！最後はほかの人が当てる', 'あと1回！あなたが当てる番', 'あと1回！あなたが当てる番']);
});
test('みんなで止める: 怒って いる 間に 技が 当たると、怒りは はじめから（1つの 技で 1回だけ）。ほかの ミッションでは のびない', async () => {
  for (const mission of ['stop', 'all']) {
    const t = await team(2, {}, { jobs: ['mage', 'mage'] }); await t.race({ mission }); const b = t.st.boss, now = () => t.world.now(); hit(t, 0); await t.go(STAGGER + 2000); const was = b.angry; assert.ok(was > now());
    const shot = { id: 'z', by: 1, k: 'bolt', f: 'shot', t0: now(), t1: now() + 3000, s: b.r.s, x: b.r.x, t: now(), v: b.r.v, rs: 40, rx: 20, kind: 'spin' }; t.st.ents.push(shot); await t.go(400); assert.equal(b.hits, 1); if (mission === 'stop') assert.ok(b.angry > was + 1000 && b.angry < now() + ANGRY, `${b.angry - was}`); else assert.equal(b.angry, was);
  }
});
test('みんなで止める: ボスの ゴール・全員の ゴールまでに 足りなければ 負け（わけが とどく）。1人に なった 時は、1人の 技だけでも 止まる', async () => {
  let t = await team(2); await t.race({ mission: 'stop' }); hit(t, 0); t.past(); await t.go(1000, () => t.st.vd); assert.deepEqual([t.st.vd.win, t.st.vd.why], [0, 'late']);
  t = await team(2, { seed: 6 }); await t.race({ mission: 'stop' }); t.goal(0); await t.go(300); assert.ok(!t.st.vd); t.goal(1); await t.go(100); assert.deepEqual([t.st.vd.win, t.st.vd.why], [0, 'out']);
  t = await team(2, { seed: 7 }); await t.race({ mission: 'stop' }); t.off.add(1); await t.go(7000); t.st.boss.r.s = 1100; for (let k = 0; k < t.st.need; k++) hit(t, 0); await t.go(100); assert.equal(t.st.vd.win, 1);
});
test('家族の 技は 家族に 当たらない・体も ぶつからない。近くの 家族は 加速し、回って いる 人は 立ち直る。エースには 遠くまで とどく', async () => {
  for (const [mission, far] of [['all', false], ['ace', true]]) {
    const t = await team(4, {}, { jobs: ['mage', 'warrior', 'priest', 'monk'] }); await t.race({ mission, ace: 1 }); t.off.add(3); await t.go(2000); // 3番は かわりが 走る（当たりは サーバーが きめる）
    for (let i = 0; i < 3; i++) t.at(i, 1000); t.at(3, 1000 + AID_R - 20); t.at(1, 1000 + AID_R + 60); Object.assign(t.P(3).r, { spin: 1, x: 0 }); t.at(2, 1000 + ACE_R + 20); t.st.boss.r.s = 2000; t.P(0).r.gauge = 1;
    t.ev(0, ['s', 1, t.world.now(), 1000, 0, 30, []]); const e = t.st.out.find((q) => q[0] === 's'); assert.deepEqual(e[6].sort(), far ? [1, 3] : [3]); assert.ok(!t.P(3).r.spin && t.P(3).r.boost >= 1); assert.equal(t.P(0).aid, e[6].length);
    t.at(0, t.P(3).r.s); t.P(0).r.x = t.P(3).r.x; const from = t.st.out.length; t.st.ents.push({ id: 'y', by: 0, k: 'bolt', f: 'shot', t0: 0, t1: 1e15, s: t.P(3).r.s, x: t.P(3).r.x, t: 0, v: 0, rs: 50, rx: 20, kind: 'spin' }); await t.go(300); assert.ok(!t.P(3).r.spin && !t.st.out.slice(from).some((q) => q[0] === 'h'));
  }
  for (const r of [{ spin: 1 }, { slow: 2 }, { gone: 0.6 }]) { const q = newRacer({}); Object.assign(q, r); aided(q); assert.ok(!q.spin && !q.slow && q.gone < 0.01 && q.boost > 1); }
});
test('風よけ: 家族の すぐ 後ろだけ。少し 速く なる（目に 見えて、でも 小さい）', () => {
  const T = trackOf(1, false), a = newRacer({ s: 100 }), b = newRacer({ s: 88 }); assert.ok(inLee(b, a, ...LEE)); assert.ok(!inLee(a, b, ...LEE)); b.x = a.x + LEE[2] + 1; assert.ok(!inLee(b, a, ...LEE)); b.x = a.x; b.s = 100 - LEE[1] - 2; assert.ok(!inLee(b, a, ...LEE));
  const run = (tow) => { const r = newRacer({ s: 20 }); for (let i = 0; i < 240; i++) { r.x = 0; stepRacer(T, r, { x: 0, brake: false }, 1 / 30, { tow }); } return r.v; }, up = run(1.4) / run(0); assert.ok(up > 1.015 && up < 1.12, `${up}`);
});
test('本物の 画面: 家族が 回って いる 間だけ、ゲージ 半分で 技が 使える。のこりは へるだけ。言葉も ミッションに 合う', () => withClock(async () => {
  let done = 0; await playRace({ n: 2, mode: 'boss', mission: 'ace', ace: 1, star: 1, seed: 8, skill: 0.6, jobs: ['mage', 'mage'], maxMin: 3, on: (k, play) => {
    const [p, q] = play.ps, st = play.run.st, g = p.g; if (st.ph !== 'race' || !g.st?.r || play.world.now() < st.t0 + 6000) return;
    if (!done) { assert.match(g.aim(), /^ママが、.+より先にゴール$/); assert.match(q.g.aim(), /^あなたが、/); assert.equal(g.mission(), MISSIONS.ace.name); g.read = () => ({ x: 0, brake: false, skill: false }); g.st.r.gauge = 0.6; if (q.g.st.r.spin || g.down(g.st.r)) return; done = k; q.g.st.r.spin = 1.2; return; }
    if (done > 0 && k > done + 12) { assert.ok(g.down(g.st.r), '助けられる'); const was = g.st.r.gauge; g.read = () => ({ x: 0, brake: false, skill: true }); play.was = was; done = -k; return; }
    if (done < 0 && k === -done + 1) { assert.ok(g.st.uses > 0); assert.ok(Math.abs(g.st.r.gauge - (play.was - HELP)) < 0.05, `${g.st.r.gauge}`); g.read = () => ({ x: 0, brake: false, skill: false }); }
    if (done < 0 && k > -done + 20) { assert.ok(!q.g.st.r.spin && q.g.st.aid, '立ち直った'); return false; }
  } }); assert.ok(done < 0);
}));
test('止めて 勝った 時間は、ボスが 止まった 時（宝箱の 部屋にも 出る）。1人 止めた 後の 順位や タイムは つかない', async () => {
  const t = await team(2); await t.race({ mission: 'stop' }); hit(t, 0); hit(t, 1); hit(t, 0); await t.go(100); const ms = t.st.vd.ms; assert.ok(ms > 80000 && Math.abs(ms - (t.world.now() - t.st.t0)) < 300); await t.go(6000, () => t.st.ph === 'result'); assert.equal(t.st.wonMs, ms); t.ev(0, ['E']); await t.go(200); assert.ok(t.run.hall); assert.equal(t.run.hall.ms, ms);
});
test('とちゅうで 人が へったら、のこった 人数の 強さに なる（上がらない・数は さいごの 1回が のこる）。もどっても そのまま', async () => {
  let t = await team(5, {}, { star: 2 }); await t.race({ mission: 'stop' }); assert.equal(t.st.need, needOf(2, 5)); hit(t, 0); for (const i of [2, 3, 4]) t.ev(i, ['q']); await t.go(300); assert.equal(t.st.need, needOf(2, 2));
  t = await team(5, { seed: 6 }, { star: 2 }); await t.race({ mission: 'stop' }); hit(t, 0); hit(t, 1); hit(t, 0); hit(t, 1); for (const i of [2, 3, 4]) t.ev(i, ['q']); await t.go(300); assert.deepEqual([t.st.need, t.st.boss.hits, t.st.vd], [5, 4, null], '急に 勝ちに ならない');
  t = await team(3, { seed: 7 }); await t.race({ mission: 'ace', ace: 0 }); const was = t.st.boss.pace; t.off.add(2); await t.go(3000); assert.equal(t.st.boss.pace, was, '少しの 間の とぎれ'); await t.go(5000); const low = BOSSES[0].pace * paceOf('ace', 1, 2); assert.equal(t.st.boss.pace, low); assert.ok(low < was); t.off.delete(2); await t.go(500); assert.equal(t.st.boss.pace, low);
});
test('走る 前: エースが 少し 切れた だけでは 変わらない。本当に 出て いったら、えらぶ 人に なり、みんなに 知らせる。1人に なった「全員で抜く」は「ボスを抜く」と 同じ', async () => {
  const t = await team(3); t.pick({ mission: 'ace', ace: 2 }); t.off.add(2); await t.go(9000); assert.equal(t.st.opt.ace, 2); t.pick({ mission: 'ace', ace: 2, star: 1 }); assert.equal(t.st.opt.ace, 2); t.ev(0, ['go']); await t.go(300); assert.equal(t.st.opt.ace, 2);
  const from = t.bots[1].msgs.length; t.ev(2, ['q']); await t.go(300); assert.equal(t.st.opt.ace, 0); const l = t.bots[1].msgs.slice(from); assert.ok(l.some((m) => m.t === 'toast' && /エースは、ソラに変わりました/.test(m.text))); assert.ok(l.filter((m) => m.k === 'in').every((m) => m.who.some((w) => w.i === m.opt.ace)), 'いない 人が エースの 間は ない');
  const u = await team(2, { seed: 6 }); u.pick({ mission: 'all' }); u.ev(0, ['go']); u.ev(1, ['q']); u.ev(0, ['ok']); await u.go(4000, () => u.st.ph === 'load'); assert.deepEqual([u.st.opt.mission, u.st.opt.ace, u.st.boss.pace], ['ace', 0, BOSSES[0].pace * paceOf('ace', 1, 1)]);
});
test('1人の 練習: 家族の 言葉は 出ない。全員と エースは 同じ「ボスを抜く」。記録は つかない', async () => {
  await withClock(async () => { for (const [mission, name] of [['ace', /^ボスを抜く$/], ['all', /^ボスを抜く$/], ['stop', /^ボスを止める$/]]) await playRace({ n: 1, mode: 'boss', mission, star: 1, seed: 4, maxMin: 2, on: (k, play) => { const g = play.ps[0].g; if (g.st?.ph !== 'ride') return; assert.match(g.mission(), name); assert.ok(!/全員|家族/.test(g.aim()), g.aim()); return false; } }); });
  const t = await team(1, {}, { prac: true }); await t.race({ mission: 'all' }); assert.ok(t.st.boss.pace < BOSSES[0].pace); t.goal(0); await t.go(6000, () => t.st.ph === 'result'); assert.equal(t.st.res.win, 1); assert.deepEqual([clearedOf(t.bots[0].s.char, D), bestOf(t.bots[0].s.char, D, 1)], [0, 0]);
});
test('走って いる 間に 切れて もどる・とちゅうで 来た 人: ミッション・エース・当てた 数・いる 数が、もどった 画面に とどく', () => withClock(async () => {
  let cut = 0, back = 0, ok = 0; await playRace({ n: 3, mode: 'boss', mission: 'stop', star: 1, seed: 5, skill: 0.7, maxMin: 4, on: async (k, play) => {
    const st = play.run.st; if (st.ph !== 'race') return; if (!cut && play.world.now() > st.t0 + 9000) { cut = k; cutLine(play, 2); return; }
    if (cut && !back && k > cut + 200) { back = k; await comeBack(play, 2); return; }
    if (back && k > back + 120) { const g = play.ps[2].g; assert.ok(g.st?.r); assert.deepEqual([g.st.opt.mission, g.st.need, g.st.boss.hits], ['stop', st.need, st.boss.hits]); ok = 1; return false; }
  } }); assert.ok(ok);
}));
test('どの ミッションも、はじめから 結果まで 止まらない（おくれ 0.1秒。腕前は まぜて）。うまい 家族は 勝てる', async () => {
  for (const mission of Object.keys(MISSIONS)) { let win = 0; for (let seed = 1; seed < 7 && !win; seed++) { const p = await playRace({ n: 3, mode: 'boss', mission, ace: 1, star: 1, seed, skill: [1, 0.8, 0.5], coop: true, up: 100, down: 100, jit: 40, stay: true, maxMin: 5 }); assert.equal(p.res.length, 1); assert.equal(p.res[0].mission, mission); assert.equal(p.res[0].l.length, 3); win = p.res[0].win; } assert.ok(win, mission); }
});
