// 第5部 第1章 第3幕の つなぎ（魔物・店・見た目の 品・負けた 時）を たしかめる（幕を 開けた 形。test/c15c-a.test.js から べつの node で）
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, stepOn, talkTo, touch, fixedWorld } from './c9a-play.js';
import { step, quiet } from './qb-helpers.js';
import { C15C, C15C_LINE, C15C_MAP, C15C_TABLE, C15C_BATTLE } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_FUN, C15C_SHOP_ADD } from '../public/js/shared/data/items-c15c.js';
import { SHOPS, shopItems } from '../public/js/shared/data/shops.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { weakMate15c } from '../public/js/shared/data/story-c15c.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { addMonsterCompanion } from '../public/js/shared/world/party.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';

const C15C_FRIEND = 'c15c_frog';
const SIG = [1, 2, 3, 4, 5].map((n) => `c15c_sig${n}`), upto = (n) => [...C15C_LINE.slice(0, n), 'c15c_w9', ...SIG, 'c15c_j1', 'c15c_j5'];
const player = async (seed, n) => { const world = fixedWorld(seed), P = await player15(world, 'ソラ', 'c15_act2', upto(n)); return { world, ...P }; };
const settle = async (world, bot, n = 60) => { for (let i = 0; i < n; i++) { await step(world, [bot]); await quiet(world, [bot]); } };

// 魔物: 密林・滝は いつも、入江は 船長の あと だけ
for (const [id, t] of [['jungle', C15C_TABLE.jungle], ['fall', C15C_TABLE.fall], ['cove', C15C_TABLE.cove]]) assert.ok(MAPS[C15C_MAP[id]].spawnCounts[t] > 0, id);
{
  const { world, bot, c } = await player(15501, 6); // おりを 開けて いる とちゅう
  await place(bot, C15C_MAP.cove, 10, 20, 'right'); await settle(world, bot, 200);
  assert.equal(world.mapStates.get(C15C_MAP.cove)?.symbols.size || 0, 0, '灯りを よける 間は 出ない');
  for (const f of C15C_LINE) c.flags[f] = true;
  bot.s.repelUntil = world.now() + 1e9; await settle(world, bot, 200);
  assert.ok(world.mapStates.get(C15C_MAP.cove).symbols.size > 0, '太鼓の 夜の あとは 出る');
  delete c.flags[C15C.boss]; await settle(world, bot, 4);
  assert.equal(world.mapStates.get(C15C_MAP.cove).symbols.size, 0, 'まだの 人が 来たら 消える');
}
// 店: 野営地の ポケット屋に 8品（村に 着いてから）
{
  const at = (n) => { const l = shopItems(SHOPS.c15a_stall, (f) => ['c15a_land', 'c15b_start', ...upto(n)].includes(f)); return (l?.items || l).map((i) => i.id || i); };
  assert.ok(C15C_SHOP_ADD.every((id) => at(1).includes(id)), '着いた あと'); assert.ok(!at(0).some((id) => C15C_SHOP_ADD.includes(id)), '着く 前');
}
// 見た目の 6品: 別々の 所で 1つずつ・2回めは もらえない
{
  const { world, bot, c } = await player(15502, 8), has = (id) => (c.bag?.[id] || 0) + (c.items?.[id] || 0) + (Array.isArray(c.gear) ? c.gear.filter((g) => (g.id || g) === id).length : 0);
  bot.s.repelUntil = world.now() + 1e9;
  const V = C15C_MAP.village, spots = [[V, 'c15c_x_doko'], [V, 'c15c_x_watch'], [V, 'c15c_x_master'], [C15C_MAP.cove, 'c15c_drop_hat'], [C15C_MAP.fall, 'c15c_drop_hook'], [V, 'c15c_x_fisher']];
  let n = 0;
  for (const [map, id] of spots) {
    assert.ok(MAPS[map].npcById[id], id);
    await talkTo(bot, map, id, 0); await settle(world, bot, 10); n++;
    const bits = Number(c.quests?.c15cFun) || 0; assert.equal([...bits.toString(2)].filter((b) => b === '1').length, n, `${id} で 1つ`);
  }
  assert.equal(n, C15C_FUN.length); const j = JSON.stringify(c); for (const id of C15C_FUN) assert.ok(j.includes(id), `もって いる ${id}`);
  const was = JSON.stringify(c.quests.c15cFun); await talkTo(bot, V, 'c15c_x_doko', 0); assert.equal(JSON.stringify(c.quests.c15cFun), was); void has;
}
// 負けた 時: 入江を のぞいた あとは 滝の 裏の 出口・「もう一度」は ボスの 手前・太鼓の 夜の あとは 村
{
  const { world, bot, c } = await player(15503, 3);
  bot.s.repelUntil = world.now() + 1e9;
  await place(bot, C15C_MAP.fall, 72, 10, 'right'); for (let i = 0; i < 400 && !c.flags[C15C.jungle]; i++) { if (i % 30 === 0 && !bot.s.busy) await stepOn(bot, 73 + (i / 30) % 2, 10); await step(world, [bot]); await quiet(world, [bot]); }
  await settle(world, bot, 30);
  assert.ok(c.flags[C15C.jungle], '入江を のぞいた'); assert.equal(c.spawn.map, C15C_MAP.fall);
  world.respawn(bot.s); assert.equal(bot.s.map, C15C_MAP.fall); assert.ok(Math.hypot(bot.s.x - 77, bot.s.y - 10) < 4, `${bot.s.x},${bot.s.y}`);
  for (const f of ['sneak']) c.flags[C15C[f]] = true;
  assert.ok(retrySpot(C15C_BATTLE.cage, C15C_MAP.cove, world.hasFlagFn(bot.s)), 'おりに もう一度');
  c.flags[C15C.mid] = true; assert.ok(retrySpot(C15C_BATTLE.captain, C15C_MAP.cove, world.hasFlagFn(bot.s)), '船長に もう一度');
}
// からくりおりの 前の ひとこと: レベルの 低い 仲間が いる 時だけ・1回だけ・戦いは 止めない
for (const [seed, lv, want] of [[15504, 1, 1], [15505, 'same', 0]]) {
  const { world, bot, c } = await player(seed, 5); bot.s.repelUntil = world.now() + 1e9;
  const r = addMonsterCompanion(world, bot.s, C15C_FRIEND, 1); assert.ok(r.joined);
  const mate = c.companions.find((x) => x.key === r.key).char; if (lv === 'same') mate.level = c.level;
  assert.equal(weakMate15c(world, bot.s), want ? mate.name : null);
  let said = 0; const send = world.send.bind(world); world.send = (m, o) => { const j = JSON.stringify(o); if (o?.t === 'script' && j.includes('まだこれからだな')) said++; return send(m, o); };
  c.flags[C15C.sneak] = true;
  for (let k = 0; k < 2; k++) { // 2回めは「もう一度」
    delete c.flags[C15C.mid]; await place(bot, C15C_MAP.cove, 37, 27, 'right');
    for (let i = 0; i < 300 && !c.flags[C15C.mid]; i++) { if (i % 30 === 0 && !bot.s.busy) await stepOn(bot, 40 + (i / 30) % 2, 27); await step(world, [bot]); await quiet(world, [bot]); }
    assert.ok(c.flags[C15C.mid], '止めずに 戦いへ すすむ'); assert.equal(said, want); assert.equal(!!c.flags[C15C_MARK.weak], !!want);
  }
}
// ほんとうの 出番は おりを 5つ 開けた すぐ あと（まだ 並びを かえられる 時）
{
  const { world, bot, c } = await player(15507, 5); bot.s.repelUntil = world.now() + 1e9; delete c.flags[C15C.sneak];
  assert.ok(addMonsterCompanion(world, bot.s, C15C_FRIEND, 1).joined); for (let i = 1; i <= 5; i++) c.flags[C15C_MARK[`cage${i}`]] = true;
  await place(bot, C15C_MAP.cove, 7, 20, 'right'); for (let i = 0; i < 200 && !c.flags[C15C.sneak]; i++) await settle(world, bot, 5);
  assert.ok(c.flags[C15C.sneak], 'おりの あと'); assert.ok(c.flags[C15C_MARK.weak], 'ひとこと'); assert.ok(!c.flags[C15C.mid]);
}
// 滝の 裏の 水場: 入江の 手前で HPと MPが もどる
{
  const { world, bot, c } = await player(15506, 5); bot.s.repelUntil = world.now() + 1e9;
  await place(bot, C15C_MAP.fall, 73, 8, 'up'); c.hp = 5; c.mp = 0; await touch(bot, { x: 73, y: 7 }, 0); await settle(world, bot, 10);
  assert.ok(c.hp > 5 && c.mp > 0, `${c.hp} ${c.mp}`);
}
console.log('ok'); process.exit(0);
