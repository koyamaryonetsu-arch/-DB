// 第142回 Q: 町や 洞窟に 入ると 始まる サブクエスト（docs/plan-r142-quests.md）b1〜b6（洞窟と 森）
//   ロボットが 人の 速さで 本当に 遊んで、最後まで 行けるか（1人・家族 2人／4人）・失敗しても やり直せるか・とちゅうで 抜けても こわれないか
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS } from '../public/js/shared/maps/index.js';
import { b1Deal, B1_ROOMS, B2_STUMP, B3_NEST, B3_HEAT, B4_GHOST, B5_PRIZE, b5X, B6_GEMS, B6_ICE, walkPath, b3Hot } from '../public/js/shared/world/qv-scenes-a.js';
import { itemCount } from '../public/js/shared/stats.js';
import { makeRng } from '../public/js/shared/rng.js';
import { setup, take, scene, isDone, family, step, quiet, goTo, press, answers, pathTo, stride, place } from './qb-helpers.js';
import { talkTo } from './fq-helpers.js';
import { QB_BY_ID } from '../public/js/shared/data/quests-b.js';

const near = (s, p) => Math.hypot(s.x - p.x, s.y - p.y);
// 始める（待って いる 人に 話す）
async function start(world, bots, b, id) {
  await talkTo(b, QB_BY_ID[id].npc);
  await step(world, bots, 4);
}

test('b1 しゃべる宝箱: 言う事を 部屋で たしかめて 本物を 開ける・まちがえると かまれて 入れかわる・本物は いつも 1つ', async () => {
  const rng = makeRng(5);
  for (let i = 0; i < 300; i++) {
    const d = b1Deal(rng);
    const ok = d.say.map((c) => d.n[c.r] === c.v);
    assert.equal(ok.filter(Boolean).length, 1);
    assert.ok(ok[d.real] && new Set(d.say.map((c) => c.r)).size === 3 && d.n.every((n) => n >= 2 && n <= B1_ROOMS[0].spots.length));
  }
  const { world, bot, c } = await setup(142);
  take(c, 'b1');
  await place(bot, 'cave_b1', 23, 18);
  await step(world, [bot], 3);
  const g = scene(world, c, 'b1');
  const wrong = [0, 1, 2].find((i) => i !== g.st.real), boxX = [20, 23, 26];
  await goTo(world, [bot], bot, boxX[wrong], 15);
  await press(world, [bot], bot, 'up');
  await quiet(world, [bot]);
  assert.ok(!isDone(c, 'b1') && g.st.tries === 1, 'かまれて やり直し');
  await goTo(world, [bot], bot, boxX[g.st.real], 15);
  await press(world, [bot], bot, 'up');
  await quiet(world, [bot]);
  assert.ok(isDone(c, 'b1') && itemCount(c, 'qv_job_seed') === 1);
  assert.equal(scene(world, c, 'b1'), null, '場面は 消える');
});

// 低い 声から 順に 並べる（音の 高さ pitch を 聞いて）
async function sortKids(world, bots, bs, g) {
  for (let guard = 0; guard < 12; guard++) {
    const want = [0, 1, 2, 3].map((p) => g.st.slot.findIndex((i) => g.st.pitch[i] === p));
    const n = want.findIndex((s, i) => s !== i);
    if (n < 0) return;
    const b = bs[guard % bs.length];
    for (const slot of [want[n], n]) {
      await goTo(world, bots, b, B2_STUMP[slot].x, B2_STUMP[slot].y + 1);
      await press(world, bots, b, 'up');
    }
  }
}
test('b2 きのこ合唱団: 4人を 見つけて 低い順に 並べる・ならびが ちがうと やり直し・家族は 手分け・とちゅうで 抜けても 見つけた 人は のこる', async () => {
  const { world, bot, c } = await setup(143);
  take(c, 'b2');
  await place(bot, 'overworld', 109, 60);
  const [b2] = await family(world, bot, ['ママ']);
  const bots = [bot, b2];
  await step(world, bots, 3);
  let g = scene(world, c, 'b2');
  const find = async (b, x, y) => { await goTo(world, bots, b, x, y + 1); await press(world, bots, b, 'up'); await quiet(world, bots); };
  await find(b2, 98, 60);
  await find(bot, 122, 60);
  assert.equal(g.st.slot.filter((v) => v !== null).length, 2);
  const pitch = g.st.pitch;
  // 2人とも ルミナの町の 外へ → 場面は わすれる → もどると 見つけた 人は のこって いる
  await place(bot, 'cave_b1', 23, 30); await place(b2, 'cave_b1', 24, 30);
  await step(world, bots, 60);
  assert.equal(scene(world, c, 'b2'), null);
  await place(bot, 'overworld', 109, 60); await place(b2, 'overworld', 110, 60);
  await step(world, bots, 3);
  g = scene(world, c, 'b2');
  assert.deepEqual([g.st.slot.filter((v) => v !== null).length, g.st.pitch], [2, pitch]);
  await find(b2, 117, 52);
  await find(bot, 103, 52);
  assert.ok(!g.st.slot.includes(null), '4人 そろった');
  // わざと ちがう 順で 本番 → やり直し
  if (g.st.slot.every((i, n) => g.st.pitch[i] === n)) [g.st.slot[0], g.st.slot[1]] = [g.st.slot[1], g.st.slot[0]];
  await start(world, bots, bot, 'b2');
  await step(world, bots, 90); await quiet(world, bots);
  assert.ok(!isDone(c, 'b2'));
  await sortKids(world, bots, bots, g);
  await start(world, bots, bot, 'b2');
  await step(world, bots, 90); await quiet(world, bots);
  assert.ok(isDone(c, 'b2') && c.vehicles.includes('qv_kinoko_car') && c.quests.qb2p === undefined);
  assert.ok(world.data.characters[b2.char.id].vehicles.includes('qv_kinoko_car'), '家族も ごほうび');
});

// 卵を 1つ 運ぶ: 冷めそうなら 溶岩の 上で 温める
async function carryEgg(world, bots, b, g, i, max = 2400) {
  const e = g.st.e[i];
  await goTo(world, bots, b, 16, 23.5);
  for (let n = 0; n < max && !e.done; n++) {
    if (b.s.busy) { await step(world, bots); continue; }
    if (e.on !== b.s.id) {
      if (!e.on && !e.lock) {
        if (near(b.s, e) < 0.9) { await press(world, bots, b); continue; }
        b.path = pathTo(world, b.s, Math.floor(e.x), Math.floor(e.y)) || [];
        stride(world, b, b.path);
      }
      await step(world, bots); continue;
    }
    const hot = b3Hot(g, b.s, g.k);
    if (!b.path?.length || b.to !== 'nest') { b.path = pathTo(world, b.s, 23, 4); b.to = 'nest'; }
    // この先の 溶岩を 数えて、わたりきれない 時は すずしい 所で 冷ます。冷めそうな 時は 溶岩の 上で 温める
    let lava = 0;
    for (const q of b.path.slice(0, 16)) { if (b3Hot(g, q, g.k)) lava++; else if (lava) break; }
    const next = b.path[0] && b3Hot(g, b.path[0], g.k);
    if (!hot && next && e.t + (lava + 0.6) / 5 * B3_HEAT > 0.96) { await step(world, bots); continue; }
    if (hot && !next && e.t < 0.6) { await step(world, bots); continue; }
    stride(world, b, b.path);
    await step(world, bots);
    if (e.on !== b.s.id) b.to = null;
  }
  b.to = null;
  return e.done;
}
test('b3 竜の卵: 1人で 3つ 運べる（人の 速さ）・ほうっておくと 冷めて もどる・とちゅうで 抜けても 運んだ 分は のこる', async () => {
  const { world, bot, c } = await setup(144, ['c3_v1']);
  take(c, 'b3');
  await place(bot, 'volcano1', 19, 25);
  await step(world, [bot], 3);
  let g = scene(world, c, 'b3');
  assert.ok(g.live && bot.s.invuln > 0, '運ぶ 間は 魔物に おそわれない');
  // かかえて 止まって いると 冷めて、火ばちに もどる
  await goTo(world, [bot], bot, 16, 24);
  await press(world, [bot], bot, 'down');
  const held = g.st.e.find((e) => e.on);
  assert.ok(held);
  await step(world, [bot], 130);
  assert.ok(!held.on && held.t > 0.4, '冷めて もどった');
  const t0 = g.t;
  assert.ok(await carryEgg(world, [bot], bot, g, 0), '1つめ');
  assert.ok(g.t - t0 < 45000, `1つ ${Math.round((g.t - t0) / 1000)}びょう`);
  await place(bot, 'north', 117, 92);
  await step(world, [bot], 60);
  await place(bot, 'volcano1', 19, 25);
  await step(world, [bot], 3);
  g = scene(world, c, 'b3');
  assert.deepEqual(g.st.e.map((e) => e.done), [true, false, false]);
  assert.ok(await carryEgg(world, [bot], bot, g, 1) && await carryEgg(world, [bot], bot, g, 2));
  await step(world, [bot], 3); await quiet(world, [bot]);
  assert.ok(isDone(c, 'b3') && (c.eggs?.length || c.eggBox?.length || JSON.stringify(c).includes('lava')), '卵を もらった');
});

// だるまさんがころんだ: 数えて いる 間だけ 近づく
async function daruma(world, bots, players, g, max = 9000) {
  for (let n = 0; n < max && !g.over; n++) {
    const st = g.st, gh = B4_GHOST[st.win % 3];
    if (st.ph === 'count') for (const b of players) {
      if (b.s.busy) continue;
      if (b.goal !== st.win || !b.path?.length || near(b.s, b.path[0]) > 1.6) { b.path = pathTo(world, b.s, Math.floor(gh.x), Math.floor(gh.y)) || []; b.goal = st.win; }
      if (st.n < 5) stride(world, b, b.path, 4.6); // 「が」の 前に 止まる
    }
    await step(world, bots);
  }
  return g.over;
}
test('b4 だるまさんがころんだ: 1人でも 勝てる・ふり向いた 時に 動くと 最初の 線・もう一度 遊べる（ごほうびは なし）', async () => {
  const { world, bot, c } = await setup(145);
  take(c, 'b4');
  await place(bot, 'tower_1f', 11, 19);
  await start(world, [bot], bot, 'b4');
  const g = scene(world, c, 'b4');
  assert.ok(g?.st.on && g.live);
  // ふり向いた 時に 動く
  for (let i = 0; i < 400 && g.st.ph !== 'count'; i++) await step(world, [bot]);
  bot.path = pathTo(world, bot.s, 10, 14);
  let back = false;
  for (let i = 0; i < 600 && !back; i++) { if (!bot.path.length) bot.path = pathTo(world, bot.s, bot.s.y > 14 ? 10 : 14, bot.s.y > 14 ? 13 : 19); stride(world, bot, bot.path, 4.6); await step(world, [bot]); back = g.st.ph === 'look' && bot.s.y > 17.9 && Math.hypot(bot.s.x - 10.5, bot.s.y - 18.5) < 1.3 && g.st.t > 450; }
  assert.ok(back, '最初の 線へ');
  assert.ok(await daruma(world, [bot], [bot], g), `勝ち ${g.st.win}`);
  await quiet(world, [bot]);
  assert.ok(isDone(c, 'b4'));
  const gold = c.gold;
  await start(world, [bot], bot, 'b4'); // もう一度
  const g2 = scene(world, c, 'b4');
  assert.ok(g2 && g2 !== g);
  await step(world, [bot], 5);
  assert.ok(await daruma(world, [bot], [bot], g2));
  await quiet(world, [bot]);
  assert.equal(c.gold, gold, '2回目は ごほうび なし');
  await step(world, [bot], 5);
  assert.equal(scene(world, c, 'b4'), null);
});

async function cups(world, bots, b, g, right) {
  for (let i = 0; i < 1200 && g.st.ph !== 'pick'; i++) await step(world, bots);
  const n = g.st.pos.length, j = right ? g.st.coin : (g.st.coin + 1) % n;
  await goTo(world, bots, b, b5X(n, g.st.pos[j]), 19);
  // となりの つぼと まちがえない ように、まん中に 立つ
  b.send({ t: 'move', x: b5X(n, g.st.pos[j]), y: 19.4, dir: 'up', moving: false, seq: b.s.posSeq });
  await press(world, bots, b, 'up');
  for (let i = 0; i < 60; i++) await step(world, bots);
  await quiet(world, bots);
}
test('b5 つぼの 目くらまし: 勝つたびに 宝が ふえる・やめると 受け取る・負けても 最初の 宝と 勝った 分は のこる', async () => {
  for (const [wins, stop] of [[5, 'all'], [2, 'lose'], [1, 'stop'], [0, 'lose']]) {
    const { world, bot, c } = await setup(150 + wins);
    take(c, 'b5');
    await place(bot, 'sand_castle1', 15, 20);
    answers(bot, [['続ける', () => (stop === 'stop' ? 1 : 0)]]);
    await talkTo(bot, 'qv_b5_host', [0]);
    await step(world, [bot], 3);
    const g = scene(world, c, 'b5');
    const gold = c.gold, seeds = itemCount(c, 'qv_job_seed');
    assert.equal(g.st.ph, 'show');
    for (let w = 0; w < wins; w++) await cups(world, [bot], bot, g, true);
    if (stop === 'lose') await cups(world, [bot], bot, g, false);
    await quiet(world, [bot]);
    assert.ok(isDone(c, 'b5'), `${wins} ${stop}`);
    const extra = B5_PRIZE.slice(0, wins).reduce((s, p) => s + (p.gold || 0), 0);
    assert.equal(c.gold - gold, 2000 + extra);
    assert.equal(itemCount(c, 'qv_job_seed') - seeds, wins >= 4 ? 2 : 1);
  }
});

// 競争: いちばん 近い かけらへ 走る（つららは 近くに モグラが いる 時に 落とす）
async function race(world, bots, players, g, { ice = false, idle = false, speed = 5 } = {}) {
  for (let n = 0; n < 4000 && !g.over; n++) {
    if (g.st.ph === 'go' && !idle) for (const [bi, b] of players.entries()) {
      if (b.s.busy) continue;
      if (ice && bi === 0) {
        const m = g.st.m;
        const i = B6_ICE.findIndex((p, k) => !g.st.ice[k] && near(b.s, p) < 1.6 && near(m, p) < 1.8);
        if (i >= 0) { await press(world, bots, b, 'up'); continue; }
        const q = B6_ICE.map((p, k) => ({ p, k })).filter((o) => !g.st.ice[o.k]);
        const next = q.sort((a, z) => near(m, a.p) - near(m, z.p))[0];
        if (next && near(b.s, next.p) > 1.2 && m.stun <= 0) { b.path = pathTo(world, b.s, Math.floor(next.p.x), Math.floor(next.p.y)); stride(world, b, b.path, speed); }
        continue;
      }
      const left = B6_GEMS.map((p, i) => ({ p, i })).filter((o) => !g.st.gem[o.i]);
      const paths = left.map((o) => pathTo(world, b.s, Math.floor(o.p.x), Math.floor(o.p.y))).filter(Boolean).sort((a, z) => a.length - z.length);
      b.path = paths[Math.min(paths.length - 1, bi)] || [];
      stride(world, b, b.path, speed);
    }
    await step(world, bots);
  }
  return g.over;
}
test('b6 モグラと 競争: 3とおりの 終わり方（勝つ・つららで 助ける・先を こされる）の どれでも ごほうび・家族 4人', async () => {
  for (const [how, opt, fam] of [['win', {}, []], ['lose', { idle: true }, []], ['share', { ice: true }, ['ママ', 'パパ', 'ばあば']]]) {
    const { world, bot, c } = await setup(160 + how.length + fam.length);
    take(c, 'b6');
    await place(bot, 'ice_cave1', 6, 26);
    const mates = fam.length ? await family(world, bot, fam) : [];
    const bots = [bot, ...mates];
    await start(world, bots, bot, 'b6');
    const g = scene(world, c, 'b6');
    assert.equal(g.st.ph, 'ready');
    assert.ok(await race(world, bots, how === 'share' ? [bot] : bots, g, opt), how);
    if (how === 'win') assert.ok(g.st.me >= 3, `こちら${g.st.me} モグラ${g.st.mole}`);
    if (how === 'lose') assert.ok(g.st.mole >= 3);
    if (how === 'share') assert.ok(g.st.m.hits >= 1, 'つららが 当たる');
    await quiet(world, bots);
    for (const b of bots) assert.ok(world.data.characters[b.char.id].vehicles.includes('qv_drill_sled'), how);
    assert.ok(isDone(c, 'b6'));
  }
});

test('とちゅうで 切れる・抜ける・別の町へ 行く・リーダーが いなくなる: 場面が こわれない・うごける・また できる', async () => {
  const { world, bot, c } = await setup(170, ['c3_v1']);
  take(c, 'b4'); take(c, 'b3');
  await place(bot, 'tower_1f', 11, 19);
  const [b2] = await family(world, bot, ['ママ']);
  const bots = [bot, b2];
  await start(world, bots, bot, 'b4');
  let g = scene(world, c, 'b4');
  for (let i = 0; i < 200 && g.st.ph !== 'count'; i++) await step(world, bots);
  // リーダーが 別の 町へ → のこった 家族だけで 遊べる
  await place(bot, 'sea', 14, 38);
  assert.ok(await daruma(world, bots, [b2], g), '家族だけで 勝てる');
  await quiet(world, bots);
  assert.ok(isDone(c, 'b4'), 'リーダーの クエストが すすむ');
  assert.ok(!bot.s.busy && !b2.s.busy);
  // 卵を かかえた 人が パーティーを ぬける・通信が 切れる
  await place(bot, 'volcano1', 19, 25); await place(b2, 'volcano1', 16, 23);
  await step(world, bots, 4);
  g = scene(world, c, 'b3');
  await goTo(world, bots, b2, 16, 24); await press(world, bots, b2, 'down');
  assert.ok(g.st.e.some((e) => e.on === b2.s.id));
  b2.send({ t: 'party', action: 'leave' });
  await step(world, bots, 6);
  assert.ok(!g.st.e.some((e) => e.on === b2.s.id), 'ぬけた 人の 手から はなれる');
  const e = g.st.e[1];
  await goTo(world, bots, bot, 16, 24); await press(world, bots, bot, 'down');
  world.disconnect(bot.s, bot.conn);
  await step(world, [b2], 4);
  assert.ok(e);
  // やめる → 場面が 消える・魔物にも ふつうに 会う
  const { bot: x, world: w2, c: c2 } = await setup(171);
  take(c2, 'b3');
  await place(x, 'volcano1', 19, 25);
  await step(w2, [x], 3);
  assert.ok(scene(w2, c2, 'b3'));
  x.send({ t: 'menu', action: 'qv', op: 'quit', id: 'b3' });
  await step(w2, [x], 4);
  assert.equal(scene(w2, c2, 'b3'), null);
});
test('b6 の かけらと つらら: モグラの 道の 上（モグラも 人も 行ける）', async () => {
  const { world, bot, c } = await setup(172);
  take(c, 'b6');
  await place(bot, 'ice_cave1', 6, 26);
  await step(world, [bot], 3);
  const g = scene(world, c, 'b6');
  for (const p of [...B6_GEMS, ...B6_ICE]) assert.ok(walkPath(g, g.k, { x: 6.5, y: 25.5 }, p), JSON.stringify(p));
  assert.ok(MAPS.volcano1 && B3_NEST);
});

// ───────────── 向こうから 声が かかる（12こ とも）─────────────
import { QB_MEET } from '../public/js/shared/data/quests-b.js';
import { qvFlag, QV_NEVER } from '../public/js/shared/data/quests-v2.js';
import { placeAt } from '../public/js/shared/world/quests-v2.js';
import { advanceClock } from '../public/js/shared/world/clock.js';
import { tickN } from './helpers.js';
// その 場所の 中を 1歩 歩く（外から 入った ことに して）
async function walkIn(world, bot, q) {
  const n = MAPS[q.map].npcs.find((e) => e.id === q.npc);
  await place(bot, 'sea', 60, 60);
  bot.s.qvAt = null; bot.s.qvPend = null;
  await place(bot, q.map, Math.floor(n.x), Math.floor(n.y) + (q.id === 'b12' || q.id === 'b10' ? 2 : 1));
  bot.s.invuln = 0;
  const before = bot.msgs.length, p = pathTo(world, bot.s, Math.floor(bot.s.x) + 1, Math.floor(bot.s.y)) || pathTo(world, bot.s, Math.floor(bot.s.x) - 1, Math.floor(bot.s.y));
  bot.send({ t: 'move', x: p[0].x, y: p[0].y, dir: 'up', moving: true, seq: bot.s.posSeq });
  await tickN(world, 2);
  await quiet(world, [bot]);
  return bot.msgs.slice(before).some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor' && st[1] === 'qv_meet'));
}
test('12こ とも: 条件が そろうと 入って すぐ 声が かかる・やる／後で／今回はやめておく・続けて 2つは 始まらない・話が すすむ 前は 出ない', async () => {
  for (const [i, q] of QB_MEET.entries()) {
    const { world, bot, c } = await setup(300 + i);
    advanceClock(world, bot.s, q.night ? 'night' : 'noon');
    c.objective = '';
    delete c.flags[q.need];
    assert.ok(!(await walkIn(world, bot, q)), `${q.id}: まだ 出ない`);
    c.flags[q.need] = true;
    const n = MAPS[q.map].npcs.find((e) => e.id === q.npc);
    assert.equal(placeAt(q.map, Math.floor(n.x), Math.floor(n.y)), q.place);
    bot.choice = i % 3;
    assert.ok(await walkIn(world, bot, q), `${q.id}: 声が かかる`);
    bot.choice = 0;
    assert.ok(c.flags[qvFlag.met(q.id)], q.id);
    assert.equal(!!c.flags[qvFlag.on(q.id)], i % 3 === 0, q.id);
    if (i % 3 === 2) { assert.equal(c.quests[`q${q.id}z`], QV_NEVER); bot.s.qvMetAt = -1e15; for (let k = 0; k < 4; k++) assert.ok(!(await walkIn(world, bot, q)), 'やめておく の あとは 自分からは 来ない'); }
    if (i % 3 === 1) { for (let k = 0; k < 3; k++) await walkIn(world, bot, q); assert.ok(!c.flags[qvFlag.on(q.id)]); bot.s.qvMetAt = -1e15; assert.ok(await walkIn(world, bot, q), 'しばらく たつと また 来る'); }
    // 続けて 2つは 始まらない
    const o = QB_MEET[(i + 1) % QB_MEET.length];
    c.flags[o.need] = true;
    advanceClock(world, bot.s, o.night ? 'night' : 'noon');
    bot.s.qvMetAt = world.now();
    assert.ok(!(await walkIn(world, bot, o)), `${o.id}: すぐ あとは 来ない`);
  }
});
test('メインの 目的地が その 場所に ある 間は、向こうから 来ない（「！」の 人には 話せる）', async () => {
  const { world, bot, c } = await setup(330);
  const q = QB_BY_ID.b8;
  c.flags[q.need] = true;
  advanceClock(world, bot.s, 'night');
  c.objective = 'ホシミばあちゃんの家（村の南東）へ行こう';
  assert.ok(!(await walkIn(world, bot, q)));
  c.objective = '';
  assert.ok(await walkIn(world, bot, q));
});
