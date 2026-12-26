// 家族ダンジョンの 部屋と「リーダーの 所へ 動かす」道: 部屋に いる 人は 先に 広間へ・リーダーが 部屋の 中なら 広間まで（部屋へは 扉から）
//   前は、別の 冒険の 名ぼに 残った まま リーダーの 部屋に 立って、サーバーの エラーが 出つづけた
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, joinFdRun, fdRunOf, fdInside, leaveFd, endFd, fdOnPlay, fdMayEnter } from '../public/js/shared/world/family-dungeon.js';
import { answerRide } from '../public/js/shared/world/travel.js';
import { FD_LIST, clearedOf, bestOf, markClear, fdOf, FD_HALLS } from '../public/js/shared/data/family-dungeon.js';
import { jstDay } from '../public/js/shared/data/missions.js';
import { FD_TITLES } from '../public/js/shared/data/fd-night.js';
import { takeAndLeave, fdSettle } from '../public/js/shared/world/family-dungeon.js';
import { crew, extra, tick } from './famdun-play.js';

const OUT = 'overworld';
const accept = (A, B) => { A.send({ t: 'party', action: 'accept', sid: B.s.id }); };
const said = (b, re) => b.msgs.some((m) => m.t === 'toast' && re.test(m.text));
// その 間の サーバーの エラーを 数える
async function quiet(f) { const old = console.error, l = []; console.error = (...a) => l.push(a.map((e) => e?.stack || String(e)).join(' ')); try { await f(); } finally { console.error = old; } assert.deepEqual(l.slice(0, 2), [], 'サーバーの エラーは 出ない'); }
// 名ぼと 立って いる 所が 合って いる（部屋に いる 人は、その 冒険の 人だけ・1人 1つまで）
const sane = (world, bots) => { for (const b of bots) { assert.ok([...(world.fdRuns?.values() || [])].filter((r) => r.ids.has(b.s.charId)).length < 2); if (isFdRunMap(b.s.map)) assert.ok(fdMayEnter(world, b.s, b.s.map), b.s.map); else assert.ok(!fdRunOf(world, b.s)); } };
// A・Aの 家族（2人）と B・Bの 家族（2人）。AがBを さそって おく
async function four(seed) {
  const { world, bots } = await crew(seed, 2), [A, A2] = bots, B = await extra(world, 2), B2 = await extra(world, 3); bots.push(B, B2);
  B.send({ t: 'party', action: 'invite', sid: B2.s.id }); accept(B2, B); assert.equal(B2.s.partyId, B.s.partyId); delete B2.s.char.soloPos; // 1人に なっても 帰る 所が ない 人（部屋に 残る）
  for (const b of bots) { b.s.char.vehicles = ['horse']; world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); }
  A.send({ t: 'party', action: 'invite', sid: B.s.id }); await tick(world, bots, 3); return { world, bots, A, A2, B, B2 };
}

test('さそいを 受ける: Aが 練習・本番の 中、Bが 別の 本番の 中（どの 組み合わせでも）→ Bは 広間へ。名ぼから 消え、エラーは 出ず、扉の「とちゅうから入る」で 入れる', async () => {
  let n = 0;
  for (const [ga, pa] of [['chase', true], ['chase', false], ['side', true], ['race', false]]) for (const gb of ['chase', 'side', 'race']) await quiet(async () => {
    const { world, bots, A, A2, B, B2 } = await four(600 + n++), k = `${ga}${pa ? '練習' : ''} ← ${gb}`;
    const rb = startFdRun(world, [B.s, B2.s], gb, 1), ra = startFdRun(world, pa ? [A.s] : [A.s, A2.s], ga, 1, pa); assert.ok(ra && rb, k); await tick(world, bots, 10); const lead = [A.s.map, A.s.x, A.s.y];
    accept(B, A); assert.equal(B.s.partyId, A.s.partyId, k); assert.equal(B.s.map, FD_LOBBY, k); assert.ok(!rb.ids.has(B.s.charId) && !ra.ids.has(B.s.charId) && !B.s.prac, k); assert.ok(said(B, /扉の中にいる/)); assert.equal(B.s.char.soloPos.map, FD_LOBBY); assert.deepEqual([A.s.map, A.s.x, A.s.y], lead);
    await tick(world, bots, 40); sane(world, bots); assert.equal(B.s.map, FD_LOBBY); assert.ok(rb.ids.has(B2.s.charId) && isFdRunMap(B2.s.map), '残った 家族は 続けられる');
    joinFdRun(world, ra, B.s); await tick(world, bots, 20); assert.equal(B.s.map, A.s.map, k); assert.equal(!!B.s.prac, pa); sane(world, bots);
    // パーティーから はなれる: 部屋では なく 広間へ もどる
    B.send({ t: 'party', action: 'leave' }); await tick(world, bots, 40); assert.equal(B.s.map, FD_LOBBY, k); assert.ok(!B.s.prac); sane(world, bots);
  });
});
test('外・広間に いる 人が 受けた 時・リーダーが 終わりの 部屋に いる 時は 広間まで。リーダーが 外・広間なら その そばへ（今まで どおり。本番の 部屋からは 先に 出る）。同じ 冒険の 中なら そのまま', () => quiet(async () => {
  for (const at of ['out', 'lobby', 'hall']) {
    const { world, bots, A, A2, B } = await four(630), ra = startFdRun(world, [A.s, A2.s], 'side', 1); if (at !== 'lobby') world.placeSession(B.s, OUT, 18.5, 95.5, 'up', true); if (at === 'hall') endFd(world, ra, { ms: 9e4 });
    const x = B.s.x; accept(B, A); assert.equal(B.s.map, FD_LOBBY, at); if (at === 'lobby') assert.equal(B.s.x, x); else assert.equal(B.s.char.soloPos.map, OUT, '帰る 所は 元の 町'); await tick(world, bots, 20); sane(world, bots);
  }
  for (const map of [OUT, FD_LOBBY]) {
    const { world, bots, A, B, B2 } = await four(640), rb = startFdRun(world, [B.s, B2.s], 'race', 1); if (map !== FD_LOBBY) world.placeSession(A.s, map, 18.5, 95.5, 'up', true);
    accept(B, A); assert.equal(B.s.map, map); assert.ok(Math.hypot(B.s.x - A.s.x, B.s.y - A.s.y) <= 6 && !rb.ids.has(B.s.charId)); assert.equal(B.s.char.soloPos.map, FD_LOBBY); await tick(world, bots, 20); sane(world, bots);
  }
  const { world, bots, A, A2, B, B2 } = await four(650), r = startFdRun(world, [A.s, A2.s], 'chase', 1); void B2; joinFdRun(world, r, B.s); await tick(world, bots, 5); assert.equal(B.s.map, A.s.map); const xy = [B.s.map, B.s.x, B.s.y];
  accept(B, A); assert.deepEqual([B.s.map, B.s.x, B.s.y], xy); assert.ok(r.ids.has(B.s.charId) && B.s.partyId === A.s.partyId); assert.equal(B.s.char.soloPos.map, FD_LOBBY); await tick(world, bots, 20); sane(world, bots); assert.equal(fdInside(world, r).length, 3);
}));
test('ほかの 道: 空の さそい・1人に なって 帰る・入り直し・直に 部屋へ 置く … 名ぼは いつも 立って いる 所と 同じ', () => quiet(async () => {
  // 本番の 部屋から 空へ
  { const { world, bots, A, B, B2 } = await four(660), rb = startFdRun(world, [B.s, B2.s], 'side', 1); void B2; A.send({ t: 'party', action: 'invite', sid: B.s.id }); B.s.partyId = A.s.partyId; world.parties.get(A.s.partyId).members.push(B.s.id); world.placeSession(A.s, 'overworld', 40, 90, 'up', true, { fly: true }); A.s.flying = true; (world.flyAsks ||= new Map()).set(B.s.id, { id: 'r', leader: A.s.id, until: world.now() + 1e5 });
    const ok = answerRide(world, B.s, { id: 'r', yes: true }); if (ok) assert.ok(B.s.map === 'overworld' && !rb.ids.has(B.s.charId)); await tick(world, bots, 5); sane(world, bots); }
  // 部屋へ 直に 置かれる（ほかの 組・ほかの ダンジョン・外から）: 広間へ
  { const { world, bots, A, A2, B, B2 } = await four(670), ra = startFdRun(world, [A.s, A2.s], 'chase', 1), rb = startFdRun(world, [B.s, B2.s], 'race', 1); assert.ok(ra && rb); world.placeSession(B.s, A.s.map, A.s.x, A.s.y, 'up', true); assert.equal(B.s.map, FD_LOBBY); assert.ok(!rb.ids.has(B.s.charId)); await tick(world, bots, 30); sane(world, bots);
    // 帰る 所が 部屋の セーブ（前の 版で できた 物）でも、広間へ
    B.s.char.soloPos = { map: A.s.map, x: A.s.x, y: A.s.y, dir: 'up' }; world.returnHome(B.s); assert.equal(B.s.map, FD_LOBBY); await tick(world, bots, 10); sane(world, bots);
    // 入り直し: ほかの 組の 部屋に いる 事に なって いる 人・外に いるのに 名ぼに 残って いる 人
    ra.ids.add(B.s.charId); B.s.map = B2.s.map; fdOnPlay(world, B.s); assert.equal(B.s.map, FD_LOBBY); assert.ok(!ra.ids.has(B.s.charId)); ra.ids.add(B.s.charId); B.s.map = OUT; fdOnPlay(world, B.s); assert.ok(B.s.map === OUT && !ra.ids.has(B.s.charId));
    // 自分の 冒険へは、これまで どおり もどれる
    const map = A.s.map; fdOnPlay(world, A.s); assert.ok(A.s.map === map && ra.ids.has(A.s.charId)); leaveFd(world, A.s); assert.equal(A.s.map, FD_LOBBY); sane(world, [A, A2]); }
}));

// ───── 勝った 後、宝箱の 前に 部屋から 出る（自分で「やめる」では ない 道）─────
const clone = (o) => JSON.parse(JSON.stringify(o));
// 勝った ところに する（中の 数は それぞれの ダンジョンの win・end・after と 同じ 所）
function win(world, run) { const st = run.st, now = world.now(); if (run.game === 'side') { st.t0 = now - 3e5; st.ph = 'win'; st.win = now; st.boss = { ...(st.boss || {}), seg: { a: 0, b: 10, y: 4, x: 5, m: 'down', t: now, dur: 1e9 } }; } else if (run.game === 'race') { st.won = 1; st.part = 0.6; st.wonMs = 2e5; } else { st.ph = 'won'; st.t = 0; run.t0 = now - 3e5; } }
const bag = (b) => { const c = b.s.char, q = c.quests || {}; return clone([c.gold, c.items, q.fdDay, q.fdLook, c.vehicles]); };
const gains = (b) => b.msgs.filter((m) => m.t === 'toast' && /^クリア！/.test(m.text)).length;
// 部屋から 出る 道: さそい（よそへ・部屋の 中の リーダーへ）・鐘・パーティーが 変わって 帰る・空の さそい
const ROADS = {
  accept: (o) => accept(o.B, o.A),
  room: (o) => { assert.ok(startFdRun(o.world, [o.A.s, o.A2.s], o.game === 'side' ? 'race' : 'side', 1)); accept(o.B, o.A); },
  bell: (o) => { o.B.s.fdCall = { sid: o.A.s.id, partyId: o.A.s.partyId, at: o.world.now(), inP: false, inv: { sid: o.A.s.id, partyId: o.A.s.partyId, at: o.world.now() } }; o.B.send({ t: 'party', action: 'accept', fd: o.A.s.id }); },
  home: async (o) => { o.B.s.char.soloPos = { map: OUT, x: 18.5, y: 95.5, dir: 'up' }; o.B2.send({ t: 'party', action: 'leave' }); await tick(o.world, o.bots, 3); },
  ride: (o) => { const { world, A, B } = o; o.world.parties.get(A.s.partyId).members.push(B.s.id); B.s.partyId = A.s.partyId; world.placeSession(A.s, OUT, 40, 90, 'up', true, { fly: true }); A.s.flying = true; (world.flyAsks ||= new Map()).set(B.s.id, { id: 'r', leader: A.s.id, until: world.now() + 1e5 }); assert.ok(answerRide(world, B.s, { id: 'r', yes: true })); },
};
async function wonAt(seed, game, prac = false, day = false) { const o = await four(seed); for (const b of o.bots) b.s.char.quests = { ...(b.s.char.quests || {}), fdSeen: 1, ...(day ? { fdDay: jstDay(o.world.now()) } : {}) }; const run = startFdRun(o.world, prac ? [o.B.s] : [o.B.s, o.B2.s], game, 1, prac); assert.ok(run); await tick(o.world, o.bots, 3); return { ...o, run, game }; }

test('勝った 後、宝箱の 前に 出る 道 ぜんぶ × 3つの ダンジョン: 中身を 1回だけ（やめる と 同じ 数）。残った 家族は 自分の 宝箱・もどって きても 2つ目は ない', () => quiet(async () => {
  let n = 0;
  for (const game of ['side', 'race', 'chase']) {
    // 手本: とりでの「やめる」と 同じ 道
    const T = await wonAt(700, game), t0 = bag(T.B); win(T.world, T.run); if (game === 'race') { T.run.star = 1; T.run.part = 0.6; } takeAndLeave(T.world, T.run, T.B.s, { ms: 3e5, best: game !== 'race' }); const want = bag(T.B); assert.ok(want[0] > t0[0] && want[2]);
    for (const [name, road] of Object.entries(ROADS)) {
      const o = await wonAt(700, game), { world, bots, B, B2, run } = o, k = `${game} ${name}`; n++; assert.deepEqual(bag(B), t0, k); win(world, run); await road(o); assert.ok(!isFdRunMap(B.s.map), k); assert.ok(!run.ids.has(B.s.charId));
      assert.deepEqual(bag(B), want, k); assert.equal(gains(B), 1, k); assert.equal(clearedOf(B.s.char, fdOf(game)), 1, k); assert.equal(bestOf(B.s.char, fdOf(game), 1) > 0, game !== 'race', k); assert.ok(run.paid.has(B.s.charId));
      if (name === 'home') continue; // B2は もう いない
      assert.equal(gains(B2), 0); if (name === 'room' || name === 'ride') continue;
      // 同じ 冒険へ もどって、もう 一度 同じ 事: 何も ふえない。終わりの 部屋でも 2つ目は ない
      joinFdRun(world, run, B.s); win(world, run); fdSettle(world, B.s); assert.deepEqual(bag(B), want, k); if (game === 'race') { run.star = 1; run.part = 0.6; } endFd(world, run, { ms: 3e5 }); assert.ok(FD_HALLS.includes(B.s.map)); assert.ok(run.hall.got.has(B.s.charId) && !run.hall.got.has(B2.s.charId)); fdSettle(world, B.s); leaveFd(world, B.s); await tick(world, bots, 3); assert.deepEqual(bag(B), want, k); assert.equal(gains(B), 1);
      // 残った B2: 終わりの 部屋で 開ける 前に さそわれた → 1回だけ
      const b0 = bag(B2); o.A2.send({ t: 'party', action: 'invite', sid: B2.s.id }); o.A.send({ t: 'party', action: 'invite', sid: B2.s.id }); accept(B2, o.A); assert.equal(B2.s.partyId, o.A.s.partyId); assert.ok(!isFdRunMap(B2.s.map)); assert.ok(bag(B2)[0] > b0[0]); assert.equal(gains(B2), 1); fdSettle(world, B2.s); assert.equal(gains(B2), 1); sane(world, bots);
    }
  }
  assert.equal(n, 15);
}));
test('わたさない 時: まだ 勝って いない・練習・もう 開けた・広間へ 自分で 出た 後。大きい ごほうびは 今まで どおり 1日 1回', () => quiet(async () => {
  for (const game of ['side', 'race', 'chase']) {
    for (const how of ['まだ', '練習', '開けた']) for (const name of ['accept', 'room', 'bell', 'ride']) {
      const o = await wonAt(720, game, how === '練習'), { world, run, B } = o; const was = bag(B), q = clearedOf(B.s.char, fdOf(game)); if (how !== 'まだ') win(world, run); if (how === '開けた') { endFd(world, run, { ms: 3e5 }); run.hall.got.add(B.s.charId); }
      ROADS[name](o); assert.ok(!isFdRunMap(B.s.map) && !B.s.prac); assert.deepEqual(bag(B), was, `${game} ${how} ${name}`); assert.equal(gains(B), 0); if (how !== '開けた') assert.equal(clearedOf(B.s.char, fdOf(game)), q);
    }
    // 今日の 大きい ごほうびを もう もらった 日: 小さい 分だけ・日の 印は そのまま。まだの 日: 印が つき、同じ 日の 次の 冒険は 小さい 分だけ
    const a = await wonAt(730, game, false, true), b = await wonAt(730, game), g = [a, b].map((o) => { const x = bag(o.B); win(o.world, o.run); accept(o.B, o.A); return [x, bag(o.B)]; });
    assert.equal(g[0][1][2], g[0][0][2]); assert.deepEqual(g[0][1][3], g[0][0][3], '見た目の 装備は なし'); assert.ok(g[1][1][0] - g[1][0][0] > g[0][1][0] - g[0][0][0]); assert.equal(g[1][1][2], jstDay(b.world.now()));
    const again = startFdRun(b.world, [b.B.s, b.B2.s], game, 1); win(b.world, again); const x = bag(b.B); fdSettle(b.world, b.B.s); assert.equal(bag(b.B)[0] - x[0], g[0][1][0] - g[0][0][0], '次の 冒険は 小さい 分'); assert.equal(gains(b.B), 2);
  }
  // 森の ★4 の 称号の 帽子も、同じ 道で もらえる
  const o = await wonAt(740, 'chase'); markClear(o.B.s.char, FD_LIST[0], 3); markClear(o.B2.s.char, FD_LIST[0], 3); const r = startFdRun(o.world, [o.B.s, o.B2.s], 'chase', 4); assert.ok(r); win(o.world, r); accept(o.B, o.A); assert.ok(said(o.B, new RegExp(FD_TITLES[4]))); assert.equal(clearedOf(o.B.s.char, FD_LIST[0]), 4);
}));
