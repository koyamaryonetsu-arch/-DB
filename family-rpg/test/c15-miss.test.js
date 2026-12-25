// 第5部 第1章の おわり: 家族が 話を 進めて いる 間に リーダーの 通信が 長く 切れても、見のがした 話の 続きを 後で 見られる（第154回）※ ネタバレ注意
//   朝の 草の 海へ 来た 時（c15d_hill_again）か、村の オオドンに 話した 時。品・くらは 2つに ならない・先の 目標は もどらない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, talkTo, stepOn, fixedWorld } from './c9a-play.js';
import { quiet, joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { goods, diff } from './c15-goods.mjs';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C15B_LINE } from '../public/js/shared/maps/c15b-flags.js';
import { C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15D, C15D_LINE, C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK, C15D_MISSED } from '../public/js/shared/maps/c15d-names.js';
import { RUN_POS15D as R } from '../public/js/shared/maps/c15d-rows.js';
import { VIL_FOLK } from '../public/js/shared/maps/c15c.js';
import { C15D_HOOKS, C15D_OBJ } from '../public/js/shared/data/story-c15d.js';
import { C15D_MEMORY } from '../public/js/shared/data/items-c15d.js';
import { repairObjective } from '../public/js/shared/data/progress.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';

const RIDDEN = [...C15B_LINE, ...C15C_LINE, ...C15D_LINE.slice(0, C15D_LINE.indexOf(C15D.king) + 1), ...Object.values(C15D_MARK).filter((f) => typeof f === 'string' && f !== C15D_MARK.goal)];
const saw = (bot, t) => bot.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes(t));
const LINES = ['朝日が真っ直ぐ', 'この丘にも、名前', '空しか見えない', 'よく帰った、客人']; // 1 丘・2 名前・3 夜・4 おわり
const CUT = { 1: '一番新しい道', 2: 'この丘にも、名前', 3: 'ねむる前に、これ', 4: 'よく帰った、客人' };

// 手伝いの 人（ハナ）が 先に 着いて 話を 進める。リーダー（ソラ）は text の 所で 切れる（null … 切れない・'' … はじめから いない）
//   stop … 家族も この 文で 切れる
async function ending(seed, text, stop = null) {
  const world = fixedWorld(seed, { offline: false }), P = [];
  for (const n of ['ソラ', 'ハナ']) P.push(await player15(world, n, C15A.act1, RIDDEN));
  joinParty(world, P[0].bot, P[1].bot);
  for (const [i, p] of P.entries()) { p.bot.s.repelUntil = 1e15; world.placeSession(p.bot.s, C15D_MAP.run, R.hill.x - i, R.hill.y + 0.5, 'right', true); }
  await tickN(world, 1); world.qvScenes?.clear();
  const [a, b] = P, g0 = goods(a.c), cut = () => { a.bot.queue = []; world.disconnect(a.bot.s, a.bot.conn); };
  if (text === '') { cut(); await tickN(world, 2); }
  const run = new ScriptRun(world, b.bot.s, text === '' ? [b.bot.s] : [b.bot.s, a.bot.s], C15D_HOOKS.rideEnd(), { owner: a.bot.s });
  const end = run.start(); let done = false; end.then(() => { done = true; });
  let off = text === '' || text === null;
  for (let i = 0; i < 4000 && !done; i++) {
    if (stop && saw(b.bot, stop)) { b.bot.queue = []; world.disconnect(b.bot.s, b.bot.conn); for (let t = 0; t < 250; t++) await tickN(world, 1, 1000); return { world, a, b, g0 }; }
    if (!off && saw(b.bot, text)) { cut(); off = true; }
    if (off && text !== null && i % 10 === 0) for (let t = 0; t < 3; t++) await tickN(world, 1, 1000);
    b.bot.flushQueue(); if (text === null || !off) a.bot.flushQueue();
    await tickN(world, 1);
  }
  assert.ok(done && a.c.flags[C15D.clear], '家族の 話は さいごまで 進む');
  if (text !== null) for (let t = 0; t < 200; t++) { b.bot.flushQueue(); await tickN(world, 1, 1000); } // 3分より 長く
  return { world, a, b, g0 };
}
async function back(world, p) { const n = new Bot(world, p.bot.name); await n.login(); n.send({ t: 'play', id: p.c.id }); n.s.repelUntil = 1e15; p.bot = n; await quiet(world, [n]); n.msgs.length = 0; }

for (const [from, text, way] of [[1, '', 'oodon'], [1, CUT[1], 'run'], [2, CUT[2], 'oodon'], [3, CUT[3], 'run'], [4, CUT[4], 'oodon']]) {
  test(`リーダーが 切れた 所（${from}）から、後で 続きを 見られる（${way === 'run' ? '朝の 草の 海で' : 'オオドンに 話して'}）`, async () => {
    const { world, a, g0 } = await ending(9300 + from + (way === 'run' ? 50 : 0) + (text ? 100 : 0), text);
    assert.ok(a.c.flags[C15D_MISSED]); assert.equal(a.c.quests.c15dMiss, from);
    assert.equal(a.c.objective, C15D_OBJ.miss, '目標で、オオドンの 所へ 案内する'); assert.ok(!repairObjective(a.c));
    a.c.objective = C15D_OBJ.act4; await back(world, a); // 前の 版で 見のがした 人も、入り直すと 案内が 出る
    if (a.c.flags[C15D_MISSED]) assert.equal(a.c.objective, C15D_OBJ.miss);
    if (!saw(a.bot, LINES[from - 1]) && a.c.flags[C15D_MISSED]) {
      if (way === 'run') { await place(a.bot, C15D_MAP.run, R.hill.x - 6, R.hill.y); if (a.c.flags[C15D_MISSED]) await stepOn(a.bot, R.hill.x - 5, R.hill.y); }
      else { a.bot.choice = 0; await place(a.bot, C15C_MAP.village, VIL_FOLK.oodon[0], VIL_FOLK.oodon[1] + 1); a.bot.msgs.length = 0; await talkTo(a.bot, C15C_MAP.village, 'c15c_x_oodon', 0); }
      await quiet(world, [a.bot]);
    }
    LINES.forEach((t, i) => assert.equal(saw(a.bot, t), i >= from - 1, `${t}（${i + 1}）`));
    assert.ok(!a.c.flags[C15D_MISSED] && !a.c.quests.c15dMiss, 'さいごまで 見たら 消える');
    assert.equal(a.bot.s.map, C15C_MAP.village); assert.ok(!a.bot.s.busy);
    const got = diff(g0, goods(a.c)); assert.equal(got.filter((d) => d.startsWith(`${C15D_MEMORY} 0→1`)).length, 1, `お守りは 1つ ${got}`);
    assert.equal((a.c.vehicles || []).filter((v) => /^c15_buddy_ride/.test(v)).length, 1, 'くらは 1つ');
    assert.equal(a.c.objective, C15D_OBJ.act4);
    // もう 出ない
    a.bot.msgs.length = 0; await place(a.bot, C15D_MAP.run, R.hill.x - 6, R.hill.y); await stepOn(a.bot, R.hill.x - 5, R.hill.y); await quiet(world, [a.bot]);
    assert.ok(LINES.every((t) => !saw(a.bot, t)));
  });
}

test('リーダーが さいごまで いっしょに 見た 時は、見のがしの しるしは 付かない', async () => {
  const { a } = await ending(9390, null);
  assert.ok(!a.c.flags[C15D_MISSED] && !a.c.quests.c15dMiss);
});

test('先の 章へ 進んだ 後で 見直しても、今の 目標は そのまま・「後で」を えらぶと 残る', async () => {
  const { world, a } = await ending(9391, CUT[3]); await back(world, a);
  a.c.objective = '先の章の目標'; a.bot.choice = 1;
  await place(a.bot, C15C_MAP.village, VIL_FOLK.oodon[0], VIL_FOLK.oodon[1] + 1); await talkTo(a.bot, C15C_MAP.village, 'c15c_x_oodon', 1); await quiet(world, [a.bot]);
  assert.ok(a.c.flags[C15D_MISSED]);
  a.bot.choice = 0; await talkTo(a.bot, C15C_MAP.village, 'c15c_x_oodon', 0); await quiet(world, [a.bot]);
  assert.ok(!a.c.flags[C15D_MISSED]); assert.equal(a.c.objective, '先の章の目標');
});

test('リーダーが 切れた 後で、進めて いた 家族も とちゅうで 切れた: リーダーは もどると、見のがした 所から さいごまで 見られる', async () => {
  const { world, a } = await ending(9392, CUT[1], '空しか見えない');
  assert.ok(a.c.flags[C15D.ride] && !a.c.flags[C15D.clear]); assert.equal(a.c.quests.c15dMiss, 1);
  await back(world, a);
  if (!saw(a.bot, LINES[0])) { await place(a.bot, C15D_MAP.run, R.hill.x - 6, R.hill.y); if (!a.c.flags[C15D.clear]) await stepOn(a.bot, R.hill.x - 5, R.hill.y); await quiet(world, [a.bot]); }
  assert.ok(LINES.every((t) => saw(a.bot, t))); assert.ok(a.c.flags[C15D.clear] && !a.c.flags[C15D_MISSED]);
});
