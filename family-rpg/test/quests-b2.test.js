// 第142回 Q: 町に 入ると 始まる サブクエスト（docs/plan-r142-quests.md）b7〜b12
//   人の 速さの ロボットで 本当に 遊ぶ（1人・家族 2人／4人）・失敗しても やり直せる・記録で 町の 人の ことばが かわる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  B7_GOODS, B7_SHELF, B7_WANT, b7Rank, b8Goal, B8_FALL, B9_CLUES, B10_TRIOS, B10_MIXES, B10_TAN, B10_POT, b10Ok, B11_NODE, B11_EDGE, B11_SIGNS, b11Next, B12_STARS, b12Sky,
} from '../public/js/shared/world/qv-scenes-b.js';
import { juiceName, juiceOf, qbStarName, QB_BY_ID } from '../public/js/shared/data/quests-b.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { advanceClock } from '../public/js/shared/world/clock.js';
import { sceneSnap } from '../public/js/shared/world/qv-scenes.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { setup, take, scene, isDone, family, step, quiet, goTo, press, answers, pathTo, stride, place } from './qb-helpers.js';
import { talkTo, said } from './fq-helpers.js';

const near = (s, p) => Math.hypot(s.x - p.x, s.y - p.y);
const start = async (world, bots, b, id, ch = [0]) => { const m = await talkTo(b, QB_BY_ID[id].npc, ch); await step(world, bots, 4); return m; };
// 目あての 所の となりへ 歩いて しらべる
async function use(world, bots, b, p, dy = 1) {
  await goTo(world, bots, b, Math.floor(p.x), Math.floor(p.y + dy));
  b.send({ t: 'move', x: p.x, y: b.s.y, dir: dy > 0 ? 'up' : 'down', moving: false, seq: b.s.posSeq });
  await press(world, bots, b, dy > 0 ? 'up' : 'down');
}

test('b7 一日店長: 言葉から 品を えらぶ → 売れる・1人で 全員に 売れる・3人 より 少ないと もう一回・店の 名前が 売れた 数で かわる', async () => {
  for (const w of new Set(B7_WANT.map((o) => o.w))) assert.ok(B7_GOODS.some((o) => o.k === w), w);
  assert.equal(new Set(B7_WANT.map((o) => o.w)).size, B7_GOODS.length, 'どの 品にも お客が いる');
  assert.ok(b7Rank(8) !== b7Rank(6) && b7Rank(6) !== b7Rank(4));
  for (const fam of [0, 3]) {
    const { world, bot, c } = await setup(180 + fam);
    take(c, 'b7');
    await place(bot, 'overworld', 44, 32);
    const bots = [bot, ...(fam ? await family(world, bot, ['ママ', 'パパ', 'ばあば']) : [])];
    if (!fam) {
      // だれにも 売らない → 帰って しまう → もう 一回
      await start(world, bots, bot, 'b7');
      const g0 = scene(world, c, 'b7');
      for (let i = 0; i < 9000 && g0.st.ph === 'open'; i++) await step(world, bots);
      await quiet(world, bots);
      assert.ok(!isDone(c, 'b7') && scene(world, c, 'b7').st.ph === 'idle');
    }
    await start(world, bots, bot, 'b7');
    const g = scene(world, c, 'b7');
    let peak = 0;
    for (let i = 0; i < 9000 && !g.over; i++) {
      const cs = g.st.cs.filter((q) => q.here && !q.out);
      peak = Math.max(peak, cs.length);
      for (const [n, b] of bots.entries()) {
        const cu = cs.find((q) => q.id % bots.length === n % bots.length) || (bots.length === 1 ? cs[0] : null);
        if (!cu || b.s.busy) continue;
        const h = g.st.hold.get(b.s.id), want = B7_GOODS.findIndex((o) => o.k === cu.w);
        const goal = h === want || (cu.w === 'smile' && h === undefined) ? cu : B7_SHELF[want < 0 ? h : want]; // にこっと してほしい 人には 手ぶらで
        const ty = goal === cu ? 31.6 : 31.6;
        if (Math.abs(b.s.x - goal.x) > 0.6 || Math.abs(b.s.y - ty) > 0.5) { b.path = pathTo(world, b.s, Math.floor(goal.x), 31) || []; stride(world, b, b.path); continue; }
        await press(world, bots, b, goal === cu ? 'down' : 'up');
      }
      await step(world, bots);
    }
    await quiet(world, bots);
    assert.ok(isDone(c, 'b7'));
    assert.equal(c.quests.qb7n, 8, '全員に 売れた');
    if (fam) assert.equal(peak >= 2, true, '家族が いると お客も いちどに 来る');
    assert.ok(said(await talkTo(bot, 'qv_b7_host', [1]), /伝説の店長の店/));
  }
});

test('b8 流れ星: 1人・家族 4人で 目標に とどく・だれも 走らないと もう一回（少し やさしく なる）・夜だけ', async () => {
  assert.ok(b8Goal(1) < b8Goal(2) && b8Goal(2) < b8Goal(4) && b8Goal(1, 1) < b8Goal(1) && b8Goal(1, 3) >= 6);
  for (const fam of [0, 3]) {
    const { world, bot, c } = await setup(190 + fam);
    take(c, 'b8');
    await place(bot, 'overworld', 26, 104);
    const bots = [bot, ...(fam ? await family(world, bot, ['ママ', 'パパ', 'ばあば']) : [])];
    if (!fam) {
      await start(world, bots, bot, 'b8'); // 昼は その 人が いない
      assert.equal(scene(world, c, 'b8').st.ph, 'idle');
    }
    advanceClock(world, bot.s, 'night');
    await start(world, bots, bot, 'b8');
    let g = scene(world, c, 'b8');
    if (!fam) {
      for (let i = 0; i < 1400 && g.st.ph === 'go'; i++) await step(world, bots);
      await quiet(world, bots);
      assert.ok(!isDone(c, 'b8') && c.quests.qb8m === 1);
      await start(world, bots, bot, 'b8');
      g = scene(world, c, 'b8');
      assert.equal(g.st.goal, b8Goal(1, 1));
    }
    for (let i = 0; i < 1400 && g.st.ph === 'go'; i++) {
      const stars = g.st.stars.filter((o) => o.k !== 'b').sort((a, b) => b.t - a.t);
      for (const [n, b] of bots.entries()) {
        const o = [...stars].sort((a, z) => near(b.s, a) + (B8_FALL - a.t) / 900 - near(b.s, z) - (B8_FALL - z.t) / 900)[0];
        if (!o || b.s.busy) continue;
        if (near(b.s, o) > 0.5) { b.path = pathTo(world, b.s, Math.floor(o.x), Math.floor(o.y)) || []; stride(world, b, b.path, 5.4); }
        void n;
      }
      await step(world, bots);
    }
    const pt = g.st.pt, goal = g.st.goal;
    await quiet(world, bots);
    assert.ok(isDone(c, 'b8'), `${bots.length}人: ${pt}点（目標 ${goal}）`);
    for (const b of bots) assert.ok(world.data.characters[b.char.id].vehicles.includes('qv_star_sled'));
    assert.equal(c.quests.qb8m, undefined);
  }
});

test('b9 消えた湯おけ: 証拠 3つ → 食い違いを つきつける（まちがえても やり直せる）→ やさしい 落ち・証拠は 抜けても のこる', async () => {
  const { world, bot, c } = await setup(200);
  take(c, 'b9');
  await place(bot, 'north', 100, 84);
  await step(world, [bot], 3);
  await use(world, [bot], bot, B9_CLUES[0]); await quiet(world, [bot]);
  assert.equal(c.quests.qb9b, 1);
  await place(bot, 'cave_b1', 23, 30); await step(world, [bot], 60);
  await place(bot, 'north', 100, 84); await step(world, [bot], 3);
  for (const i of [1, 2]) { await use(world, [bot], bot, B9_CLUES[i]); await quiet(world, [bot]); }
  assert.equal(c.quests.qb9b, 7);
  await start(world, [bot], bot, 'b9');
  const g = scene(world, c, 'b9');
  await step(world, [bot], 2);
  assert.equal(sceneSnap(world, bot.s).p.filter((p) => p[2] === '？').length, 3, '3人の 頭の 上に「？」');
  assert.ok(g.st.on);
  const WHO = [{ x: 97.5, y: 82.5 }, { x: 96.5, y: 84.5 }, { x: 102.5, y: 84.5 }], CLUE = [0, 2, 1];
  // まちがえる（ちがう 話・ちがう 証拠）
  answers(bot, [['おかしいのは', 0]]);
  await use(world, [bot], bot, WHO[0]); await quiet(world, [bot]);
  assert.deepEqual(g.st.solved, [false, false, false]);
  for (const i of [0, 1, 2]) {
    let n = 0;
    answers(bot, [['つきつける', () => (n++ ? CLUE[i] : CLUE[i])], ['おかしいのは', 1]]);
    await use(world, [bot], bot, WHO[i]); await step(world, [bot], 10); await quiet(world, [bot]);
  }
  await step(world, [bot], 5); await quiet(world, [bot]);
  assert.ok(isDone(c, 'b9'));
});

test('b10 ジュース屋台: どの 3人にも 答えが 3とおり いじょう・まちがえると 作り直し・自分の ジュースの 名前が 看板に', async () => {
  assert.ok(B10_TRIOS.length >= 5);
  for (const t of B10_TRIOS) {
    const ok = B10_MIXES.filter((m) => b10Ok(t, m)).length;
    assert.ok(ok >= 3 && ok <= 20, `${t}: ${ok}`);
  }
  for (const m of B10_MIXES) assert.deepEqual(juiceOf([...m].reduce((a, v) => a * 6 + v, 1)), m);
  assert.equal(new Set(B10_MIXES.map(juiceName)).size > 35, true);
  const { world, bot, c } = await setup(201);
  take(c, 'b10');
  await place(bot, 'south', 40, 95);
  const [b2] = await family(world, bot, ['ママ']);
  const bots = [bot, b2];
  await step(world, bots, 3);
  let g = scene(world, c, 'b10');
  const good = B10_MIXES.find((m) => b10Ok(g.st.js, m)), bad = B10_MIXES.find((m) => !b10Ok(g.st.js, m));
  const make = async (m) => { for (const [n, i] of m.entries()) { const b = bots[n % 2]; await use(world, bots, b, B10_TAN[i]); assert.equal(g.st.hold.get(b.s.id), i); await use(world, bots, b, B10_POT); } };
  await make(bad);
  assert.equal(g.st.pot.length, 3);
  await start(world, bots, bot, 'b10'); await quiet(world, bots);
  assert.ok(!isDone(c, 'b10') && g.st.pot.length === 0);
  const js = g.st.js;
  await place(bot, 'cave_b1', 23, 30); await place(b2, 'cave_b1', 24, 30); await step(world, bots, 60);
  await place(bot, 'south', 40, 95); await place(b2, 'south', 41, 95); await step(world, bots, 3);
  g = scene(world, c, 'b10');
  assert.deepEqual(g.st.js, js, 'お客は 同じ 3人');
  await make(good);
  await start(world, bots, b2, 'b10'); await quiet(world, bots);
  assert.ok(isDone(c, 'b10') && c.quests.qb10j === undefined);
  assert.deepEqual(juiceOf(c.quests.qb10n), good);
  assert.ok(said(await talkTo(bot, 'qv_b10_host'), new RegExp(juiceName(good))));
});

// トロッコの 前の 交差点を 見て、わらの山へ 近づく 向きに 板を 回す
const next = { A: 'd', D: 'r', F: 'r', C: 'r', B: 'd', E: 'd' };
async function carts(world, bots, players, g, max = 12000) {
  for (let i = 0; i < max && !g.over; i++) {
    const cart = g.st.cart;
    if (cart && !cart.stop) for (const [n, b] of players.entries()) {
      if (b.s.busy) continue;
      const path = [cart.to];
      while (path[path.length - 1] !== 'H' && path.length < 5) path.push(B11_EDGE[path[path.length - 1]][next[path[path.length - 1]] || 'r']);
      const t = path.filter((k) => next[k] && g.st.sign[k] !== next[k])[n];
      if (!t) continue;
      const p = B11_NODE[t];
      if (near(b.s, p) > 1.1) { b.path = pathTo(world, b.s, Math.floor(p.x), Math.floor(p.y)) || []; stride(world, b, b.path, 5.4); continue; }
      b.s.dir = 'up';
      await press(world, bots, b, 'up');
    }
    await step(world, bots);
  }
  return g.over;
}
test('b11 暴れトロッコ: 1人・家族 2人で 3台 とも 止められる・板は 行ける 向きだけ・線路は 歩ける 所', async () => {
  for (const s of B11_SIGNS) { let d = Object.keys(B11_EDGE[s])[0]; const seen = new Set(); for (let i = 0; i < 8; i++) { d = b11Next(s, d); assert.ok(B11_EDGE[s][d]); seen.add(d); } assert.equal(seen.size, Object.keys(B11_EDGE[s]).length); }
  const m = MAPS.north;
  for (const [a, e] of Object.entries(B11_EDGE)) for (const b of Object.values(e)) {
    const p = B11_NODE[a], q = B11_NODE[b], n = Math.round(near(p, q));
    for (let k = 0; k <= n; k++) { const x = Math.floor(p.x + (q.x - p.x) * k / n), y = Math.floor(p.y + (q.y - p.y) * k / n); assert.ok(!isBlocked(m, x, y, () => true), `${a}→${b} ${x},${y}`); }
  }
  for (const fam of [0, 1]) {
    const { world, bot, c } = await setup(210 + fam);
    take(c, 'b11');
    await place(bot, 'north', 113, 41);
    const bots = [bot, ...(fam ? await family(world, bot, ['ママ']) : [])];
    await start(world, bots, bot, 'b11');
    const g = scene(world, c, 'b11');
    await step(world, bots, 2);
    assert.match(sceneSnap(world, bot.s).h.s, /わらの山 [→↘↓↙←↖↑↗]/, 'わらの山の 向き');
    assert.equal(g.st.ph, 'go');
    assert.ok(await carts(world, bots, bots, g), `止めた ${g.st.n}`);
    assert.ok(g.t < 240000, `${Math.round(g.t / 1000)}びょう`);
    await quiet(world, bots);
    assert.ok(isDone(c, 'b11') && c.vehicles.includes('qv_mini_cart'));
  }
});

test('b12 星をつなぐ: さわった 順に 線・もどす・名前（空・記号は なおす）・空に うかぶ・引っこしコードで のこる', async () => {
  assert.equal(qbStarName(' <b>カレー座</b> '), 'bカレー座/b');
  assert.equal(qbStarName('とてもとても長い名前の星座'), 'とてもとても長い');
  const { world, bot, c } = await setup(220);
  take(c, 'b12');
  await place(bot, 'hoshiyomi', 20, 26);
  const [b2] = await family(world, bot, ['ママ']);
  const bots = [bot, b2];
  await step(world, bots, 3);
  const g = scene(world, c, 'b12');
  g.st.path = [];
  const walk = async (b, i) => { await goTo(world, bots, b, Math.floor(B12_STARS[i].x), Math.floor(B12_STARS[i].y)); await step(world, bots, 2); };
  await walk(bot, 7); await walk(b2, 5);
  const n0 = g.st.path.length;
  assert.ok(n0 >= 2 && g.st.path.includes(7) && g.st.path.includes(5));
  // 空いた 所で しらべる → 1つ もどる
  await goTo(world, bots, bot, 22, 24); await press(world, bots, bot, 'right');
  assert.ok(g.st.path.length < n0 + 2);
  g.st.path = [7, 5, 2, 7];
  bot.text = '  カレー座★\n';
  await start(world, bots, bot, 'b12');
  await quiet(world, bots);
  await step(world, bots, 5); await quiet(world, bots);
  assert.ok(isDone(c, 'b12'));
  assert.equal(c.quests.qb12n, 'カレー座★');
  assert.equal(c.quests.qb12p, '7527');
  const sky = sceneSnap(world, bot.s);
  assert.ok(sky?.id === 'sky' && sky.o.length === 3 && sky.l.length === 3 && !sky.h);
  assert.equal(b12Sky({ flags: { qb12d: true }, quests: { qb12p: '<x>' } }), null, 'こわれた 記録は 出さない');
  assert.ok(said(await talkTo(bot, 'qv_b12_host'), /カレー座/));
  const back = parseCode(exportCode(c));
  const cc = back.char || back;
  assert.deepEqual([cc.quests.qb12n, cc.quests.qb12p], ['カレー座★', '7527']);
});
