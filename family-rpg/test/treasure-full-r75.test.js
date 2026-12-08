// 第75回: 宝の地図が いっぱいの ときは、今 持っている 地図を 捨てるか 選ばせる
// （家族の 声:「宝の地図が一杯の時は、今持っている地図を捨てるか選ばせて。」）
// 第89回: もらった その 場で 聞く（test/treasure-join-r89.test.js）。
// 第117回 T班（宝の地図 2.0）: 持てる 地図を 20 → 99まいに して、「あずかり」（c.tmPending）と 捨てる 地図を えらぶ まどを なくした。
//   いっぱいの 時は もう 持てない（だまって 入れかえない・なくさない）。いらない 地図は 地図の まどの「地図を捨てる」で 捨てる。
//   前の セーブの あずかりの 地図は 持って いる 地図に 入る。この ファイルの テストは 新しい きまりに 合わせて 書き直した
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import {
  caveInfo, floorMapId, clearedFlag, foundFlag, tmTitle, repairTreasureMaps, TM_MAX, tmFlagsOf, seed36,
} from '../public/js/shared/data/treasure.js';
import { grantTreasureMap, treasureAfterBattle, normalizeTreasure, pickDigSpot } from '../public/js/shared/world/treasure.js';
import { tmPlaceShort } from '../public/js/shared/data/treasure-hint.js';
import { tmInfoLine } from '../public/js/client/ui/treasure.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { gainExp, expForLevel } from '../public/js/shared/stats.js';
import { Bot, tickN } from './helpers.js';

function strong(c, level = 60) {
  gainExp(c, expForLevel(level) - c.exp);
  c.equip.weapon = 'thunder_sword';
  c.equip.armor = 'silver_mail';
  c.jobs[c.job] = { lv: 10, b: 999 };
  c.hp = 9999;
  c.mp = 9999;
}

async function hero(seed = 7, name = 'ソラ', opts = {}) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false, ...opts });
  const bot = new Bot(world, name);
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  for (const f of STORY_STEPS.slice(0, STORY_STEPS.indexOf('c1_clear') + 1)) c.flags[f] = true;
  return { world, bot, c };
}

// 地図を いっぱいに（cleared … 主を たおした ことに する）
function fill(world, c, { cleared = false } = {}) {
  while ((c.treasureMaps || []).length < TM_MAX) {
    const t = grantTreasureMap(world, c, { lv: 1 });
    if (cleared) { t.cleared = true; t.found = true; c.flags[clearedFlag(t.seed)] = true; c.flags[foundFlag(t.seed)] = true; }
  }
}
// 金の 地図（主を たおすと いつも 次の 地図）
function goldMap(c, lv) {
  const seed = [...Array(5000).keys()].map((i) => i * 7717 + 3).find((x) => tmFlagsOf(x).gold && !tmFlagsOf(x).mystery);
  const spot = pickDigSpot(seed, 'overworld');
  const rec = { id: seed36(seed), seed, lv, map: 'overworld', x: spot.x, y: spot.y, found: false, cleared: false };
  c.treasureMaps = [...(c.treasureMaps || []), rec];
  return rec;
}
const lastRes = (bot) => bot.msgs.filter((m) => m.t === 'menuRes').pop();
const said = (bot, re) => bot.msgs.some((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'say' && re.test(s[2] || '')));

test('第117回: いっぱい（99まい）→ もう 持てない（預かりは ない）。1まい 捨てると また もらえる', async () => {
  const { world, bot, c } = await hero(31);
  assert.equal(TM_MAX, 99);
  fill(world, c);
  const ids0 = c.treasureMaps.map((t) => t.id);
  // 主を たおした 地図が あっても、だまって 入れかえない
  c.treasureMaps[0].cleared = true;
  const nw = grantTreasureMap(world, c, { lv: 4 });
  assert.equal(nw, null, 'もう 持てない');
  assert.deepEqual(c.treasureMaps.map((t) => t.id), ids0, '持っている 地図は そのまま');
  assert.equal(c.tmPending, undefined, '預かりは ない');
  // 捨てる 地図の 宝箱・フラグも わすれる
  const drop = c.treasureMaps[3];
  c.chests[`tm_${drop.id}_1_0`] = true;
  bot.send({ t: 'menu', action: 'tmap', op: 'discard', id: drop.id });
  const res = lastRes(bot);
  assert.ok(res.ok, res.text);
  assert.match(res.text, /を捨てた。$/);
  assert.equal(c.treasureMaps.length, TM_MAX - 1);
  assert.ok(!c.chests[`tm_${drop.id}_1_0`]);
  // 空いたので また もらえる
  const nw2 = grantTreasureMap(world, c, { lv: 4 });
  assert.ok(nw2 && c.treasureMaps.length === TM_MAX && c.treasureMaps.includes(nw2));
  // 第75回・第89回の えらぶ 口（pendKeep・pendGive）は もう ない
  bot.send({ t: 'menu', action: 'tmap', op: 'pendKeep', pid: nw2.id, id: c.treasureMaps[0].id });
  assert.equal(lastRes(bot).ok, false);
  bot.send({ t: 'menu', action: 'tmap', op: 'pendGive', pid: nw2.id });
  assert.equal(lastRes(bot).ok, false);
  assert.equal(c.treasureMaps.length, TM_MAX, '何も かわらない');
});

test('第117回: いっぱいでも 何も なくならない（新しい 地図は 入らない）', async () => {
  const { world, c } = await hero(32);
  fill(world, c);
  const before = JSON.stringify(c.treasureMaps);
  for (let i = 0; i < 5; i++) assert.equal(grantTreasureMap(world, c, { lv: 2 }), null);
  assert.equal(JSON.stringify(c.treasureMaps), before, '持っている 地図は そのまま');
});

test('第117回: 99まいの 前は ふつうに 入る（前の 20まいより 多く 持てる）', async () => {
  const { world, c } = await hero(33);
  for (let i = 0; i < 30; i++) assert.ok(grantTreasureMap(world, c, { lv: 1 }));
  assert.equal(c.treasureMaps.length, 30);
  assert.equal(new Set(c.treasureMaps.map((t) => t.seed)).size, 30, 'おなじ 地図は できない');
});

test('第117回: 洞窟の 主を 倒して いっぱい →「もう持てない」。今 いる 洞窟の 地図は 捨てられない', { timeout: 120000 }, async () => {
  const { world, bot, c } = await hero(23);
  strong(c);
  const tm = goldMap(c, 2); // 金の 地図の 主は いつも 次の 地図を くれる
  tm.found = true;
  tm.at = 0;
  c.flags[foundFlag(tm.seed)] = true;
  fill(world, c, { cleared: true });
  const ids0 = c.treasureMaps.map((t) => t.id).sort();
  const info = caveInfo(tm.seed, tm.lv);
  const last = MAPS[floorMapId(tm, info.floors)];
  const boss = last.npcById.tm_boss;
  world.placeSession(bot.s, last.id, boss.x + 0.5, boss.y + 2.5, 'up');
  Object.assign(bot, { map: last.id, x: boss.x + 0.5, y: boss.y + 2.5, seq: bot.s.posSeq });
  bot.send({ t: 'interact', kind: 'npc', id: 'tm_boss' });
  for (let i = 0; i < 400 && !world.battles.size; i++) { bot.flushQueue(); await tickN(world, 1); }
  const ctx = [...world.battles.values()][0];
  assert.ok(ctx, '主と 戦う');
  for (const x of ctx.battle.enemies) x.hp = 1;
  for (let i = 0; i < 4000 && (bot.inBattle || bot.s.busy === 'script' || bot.s.busy === 'battle' || bot.queue.length); i++) { bot.flushQueue(); await tickN(world, 1); }
  assert.equal(bot.battles.pop().outcome, 'win');
  assert.ok(c.flags[clearedFlag(tm.seed)]);
  assert.deepEqual(c.treasureMaps.map((t) => t.id).sort(), ids0, '主を 倒した 地図も ふくめて、どれも 消えない');
  assert.equal(c.tmPending, undefined, '預かりは ない');
  assert.ok(said(bot, /宝の地図を見つけた！\nしかし、地図がいっぱいで、もう持てない/), '「もう持てない」と 知らせる');
  assert.ok(!bot.msgs.some((m) => m.t === 'script' && m.steps.some((s) => s[0] === 'tmAsk')), 'えらぶ まどは 出さない');
  assert.ok(!bot.s.busy, 'すぐ 動ける');
  // 今 いる 洞窟の 地図は 捨てられない（主が また あらわれない ように）
  bot.send({ t: 'menu', action: 'tmap', op: 'discard', id: tm.id });
  assert.equal(lastRes(bot).ok, false);
  assert.match(lastRes(bot).text, /今は捨てられない/);
  assert.ok(c.treasureMaps.some((t) => t.id === tm.id) && c.flags[clearedFlag(tm.seed)]);
  assert.ok(!condOk(boss.show, (f) => !!c.flags[f]), '主は もう いない');
  for (let i = 0; i < 60; i++) { bot.flushQueue(); await tickN(world, 1); }
  assert.equal(world.battles.size, 0, '主の 戦いは もう 始まらない');
});

test('第117回: 戦いで 拾った 地図も いっぱいなら「もう持てない」（結果の 窓で 知らせる）', async () => {
  const { world, bot, c } = await hero(34);
  fill(world, c);
  const s = bot.s;
  const fake = { battle: { result: { outcome: 'win' }, boss: false, combatants: [{ side: 'enemy', lv: 14, species: 'wolf' }] }, opts: {}, map: 'overworld' };
  const rng = world.rng;
  world.rng = { ...rng, chance: () => true, next: () => 0.5 };
  const per = { [s.id]: { lines: [] } };
  treasureAfterBattle(world, fake, [s], per);
  assert.equal(c.treasureMaps.length, TM_MAX);
  assert.equal(c.tmPending, undefined);
  assert.ok(per[s.id].lines.some((l) => /もう持てない/.test(l)), 'だまって なくさない');
  assert.ok(!per[s.id].lines.some((l) => /あとで/.test(l)));
  world.rng = rng;
});

test('第117回: 宝探しのダイゴも いっぱいなら くれない（捨ててから 来なされ）', async () => {
  const { world, bot, c } = await hero(35);
  c.flags.tm_intro = true;
  fill(world, c, { cleared: true }); // 全部 クリア・Lv1 → ダイゴが もう1まい くれる はず
  const n = MAPS.overworld.npcById.tm_hunter;
  world.placeSession(bot.s, 'overworld', n.x + 0.5, n.y + 1.5, 'up');
  Object.assign(bot, { map: 'overworld', x: n.x + 0.5, y: n.y + 1.5, seq: bot.s.posSeq });
  bot.send({ t: 'interact', kind: 'npc', id: 'tm_hunter' });
  for (let i = 0; i < 400 && (bot.s.busy === 'script' || bot.queue.length); i++) { bot.flushQueue(); await tickN(world, 1); }
  assert.equal(c.treasureMaps.length, TM_MAX);
  assert.equal(c.tmPending, undefined);
  assert.ok(said(bot, /地図がいっぱいじゃな/));
  assert.ok(!bot.s.busy, 'すぐ 動ける');
});

test('第117回: 前の セーブの 預かりの 地図は、持っている 地図に 入る（なくさない）', async () => {
  const { world, bot, c } = await hero(36);
  for (let i = 0; i < 20; i++) grantTreasureMap(world, c, { lv: 1 });
  const rec = (seed) => ({ id: seed36(seed), seed, lv: 3, map: 'overworld', x: 10, y: 10, found: true, cleared: true });
  c.tmPending = [rec(777001), rec(777002)];
  // セーブの 形（JSON）→ 読みなおし
  const raw = JSON.parse(JSON.stringify(world.data));
  const up = upgradeSave(raw).data.characters[c.id];
  assert.equal(up.tmPending, undefined, '預かりは なくなる');
  assert.equal(up.treasureMaps.length, 22, '預かりの 地図は 持っている 地図へ');
  const moved = up.treasureMaps.slice(-2);
  assert.deepEqual(moved.map((t) => t.seed), [777001, 777002]);
  assert.ok(moved.every((t) => !t.found && !t.cleared), 'まだ ほって いない 新しい 地図');
  // つなぎなおし（おなじ キャラで もう一度 あそぶ。ログインの 手直し normalizeTreasure）
  world.disconnect(bot.s, bot.conn);
  await tickN(world, 2);
  const b2 = new Bot(world, 'ソラ');
  await b2.login();
  b2.send({ t: 'play', id: c.id });
  await b2.settle();
  assert.equal(b2.char.tmPending, undefined);
  assert.equal(b2.char.treasureMaps.length, 22);
  assert.ok(!b2.msgs.some((m) => m.t === 'tmAsk'), 'えらぶ まどは 出さない');
});

test('第117回: セーブの 手直し（前の 預かり・おなじ 地図・こわれた 地図）', () => {
  const rec = (seed, extra = {}) => ({ id: String(seed), seed, lv: 1, map: 'overworld', x: 10, y: 10, found: false, cleared: false, ...extra });
  // 持っている 地図と おなじ 地図・こわれた 地図は のぞく。ほった・たおした しるしは 消す（新しい 地図）
  const a = { treasureMaps: [rec(1)], tmPending: [rec(1), null, { seed: -3 }, rec(2, { found: true, cleared: true }), rec(3), rec(4), rec(5)] };
  repairTreasureMaps(a);
  assert.deepEqual(a.treasureMaps.map((t) => t.seed), [1, 2, 3, 4, 5], '前の 3まいまで では なく 全部');
  assert.ok(a.treasureMaps.slice(1).every((t) => !t.found && !t.cleared));
  assert.ok(!('tmPending' in a));
  // 空の 預かりも 項目ごと 消す
  const b = { treasureMaps: [rec(1)], tmPending: [] };
  repairTreasureMaps(b);
  assert.ok(!('tmPending' in b));
  assert.equal(b.treasureMaps.length, 1);
  // 99まいより 多い 地図（家族サーバーと 合わせた など）は 99まいまで
  const many = { treasureMaps: Array.from({ length: TM_MAX + 2 }, (_, i) => rec(100 + i)) };
  repairTreasureMaps(many);
  assert.equal(many.treasureMaps.length, TM_MAX);
  assert.ok(!('tmPending' in many));
  // ログインの とき（normalizeTreasure）も おなじ
  const c = { flags: {}, chests: {}, explored: {}, treasureMaps: [rec(7)], tmPending: [rec(8)] };
  normalizeTreasure(c);
  assert.deepEqual(c.treasureMaps.map((t) => t.seed), [7, 8]);
  assert.ok(!('tmPending' in c));
  // 謎の 地図の「入った」しるし（known）は のこる
  const k = { treasureMaps: [rec(9, { known: true })] };
  repairTreasureMaps(k);
  assert.equal(k.treasureMaps[0].known, true);
});

test('第75回: 画面に 出す 地図の 説明（場所・主）', () => {
  const t = { seed: 12345, lv: 3, map: 'overworld', x: 120, y: 45 };
  const place = tmPlaceShort(t);
  assert.ok(place.startsWith(MAPS.overworld.name), place);
  assert.match(tmTitle(t), /Lv3$/);
  // 第117回: テーマと 主（謎の 地図は 入るまで「？」）
  const plain = [...Array(300).keys()].find((s) => !tmFlagsOf(s).mystery);
  assert.match(tmInfoLine({ ...t, seed: plain }), /・主：/);
  const myst = [...Array(3000).keys()].find((s) => tmFlagsOf(s).mystery);
  assert.match(tmInfoLine({ ...t, seed: myst }), /^謎の洞窟・主：？/);
  assert.doesNotMatch(tmInfoLine({ ...t, seed: myst, known: true }), /謎/);
});
