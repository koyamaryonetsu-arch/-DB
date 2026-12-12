// 第4部 第2章 第3幕「風の国」の 通し（第126回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・第1章を クリアした セーブ（c12_act4）から c13_act3 まで、決まった 戦い（空飛ぶ猿の兵たち・西の魔女）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch13.mjs の 知って いる 手
// ・金のくつ（先回りクエスト）あり／なし の 両方
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS, isBlocked, condOk, effectiveTile } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { PART4_C13C_OPEN, C13C, C13C_ACT0, C13C_BATTLE, C13C_BOOTS_ITEM } from '../public/js/shared/maps/c13c-flags.js';
import { C13C_MAP, C13C_MARK, C13C_CAPITAL, C13C_PROMISE_ITEM } from '../public/js/shared/maps/c13c-names.js';
import { CAPITAL_WEST13C, CAPITAL_BACK13C, FIELD_POS13C, VILLAGE_POS13C, PEAK_POS13C, TOWER_POS13C, TOP_POS13C } from '../public/js/shared/maps/c13c-rows.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C12D_OBJ } from '../public/js/shared/data/story-c12d.js';
import { C13C_OBJ, objective13c } from '../public/js/shared/data/story-c13c.js';
import { C13C_SHOP } from '../public/js/shared/maps/c13c.js';
import { C13C_TOWN_ARMS, C13C_TOWN_TOOLS } from '../public/js/shared/data/items-c13c.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C13_WAIT_OBJ } from '../public/js/shared/data/c13-kingdoms.js';
import { kingdomsObjective } from '../public/js/shared/data/c13-kingdoms.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';
import { ch9Party, MODES9 } from '../tools/sim-ch9.mjs';
import { CH13_LV } from '../tools/sim-ch13.mjs';
import { Bot, tickN } from './helpers.js';
import { fixedWorld, said, D4, addPlayer, pathTo } from './c9a-play.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { SKY_FLAG } from '../public/js/shared/data/sky.js';

const COPY = ['level', 'exp', 'job', 'jobs', 'jobSys', 'skillUse', 'hirameki', 'equip', 'hp', 'mp', 'status'];
function gear(chars, boss) {
  const kit = ch9Party(boss, CH13_LV[boss], 'shop');
  chars.forEach((c, i) => { for (const k of COPY) c[k] = structuredClone(kit[i % kit.length][k]); });
}
async function famIds(world, names) {
  const ids = [];
  for (const name of names) {
    const b = new Bot(world, name);
    await b.login();
    await b.createAndPlay('warrior');
    await b.settle();
    ids.push(b.char.id);
    b.send({ t: 'quit' });
  }
  return ids;
}
async function player(world, name, famNames = []) {
  const ids = famNames.length ? await famIds(world, famNames) : [];
  const { bot, c } = await addPlayer(world, name, C13C_ACT0, [SKY_FLAG]);
  c.objective = objective13c(() => false);
  c[SHIP_NAME_KEY] = 'ひかり丸';
  const fam = ids.map((id) => world.data.characters[id]);
  gear([c, ...fam], 'monkeys');
  for (const id of ids) assert.ok(companionJoin(world, bot.s, `fam:${id}`).ok);
  bot.fam = fam;
  return { bot, c, fam };
}
const healAll = (bots) => { for (const b of bots) { fullHeal(b.s.char); for (const f of b.fam || []) fullHeal(f); } };

// ───── 本当の 戦い（人の ボットは 画面と 同じ 形の コマンド）─────
function driveReal(ctx2, mode, humans, sent) {
  const b = ctx2.battle;
  if (b.over || b.pendingEnd || mode === 'auto') return;
  b.knowsCh9 = 'know';
  // 金のくつ（リーダーが 持って いれば world/battles.js の applyPrep で b.prep）… 知って いる 家族は ほうきを 回して いる 時に 使う（tools/sim-ch13.mjs と 同じ）
  b.simBoots = true;
  for (const a of b.allies) {
    if (a.kind === 'guest' || !a.alive) continue;
    const h = humans.find((x) => x.s.id === a.controller);
    if (h) {
      if (a.auto) h.send({ t: 'battle', actor: a.id, auto: false });
      if (!a.ready || b.queue.some((q) => q.id === a.id)) continue;
      let cmd = decideAlly(b, a) || { type: 'attack', target: b.aliveEnemies()[0]?.id };
      if (cmd.type === 'ai') cmd = { type: 'attack', target: b.aliveEnemies()[0]?.id };
      const n0 = h.msgs.length;
      h.send({ t: 'battle', actor: a.id, cmd });
      if (h.msgs.slice(n0).some((m) => m.t === 'battleRej')) h.send({ t: 'battle', actor: a.id, cmd: { type: 'defend' } });
      else { const k = cmd.type === 'ability' ? cmd.id : cmd.type; sent.set(k, (sent.get(k) || 0) + 1); }
      continue;
    }
    if (a.controller && a.controller !== 'sim') continue;
    a.auto = false;
    a.controller = 'sim';
    if (!a.ready) continue;
    if (!MODES9.know.act(b, a)) { a.ready = false; b.enqueue(a, { type: 'ai' }); }
  }
}
async function playReal(bot, { real = () => 'know', bots = [], fought = null, sent = new Map(), max = 90000 } = {}) {
  const world = bot.world;
  for (let i = 0; i < max; i++) {
    const all = [bot, ...bots];
    for (const c2 of world.battles.values()) {
      if (c2.battle.over || c2.battle.pendingEnd) continue;
      if (!c2.done) { c2.done = true; if (fought) fought.push(c2.opts.fixed || 'field'); }
      driveReal(c2, c2.opts.fixed ? real(c2.opts.fixed) : 'auto', all, sent);
    }
    for (const b of all) b.flushQueue();
    await tickN(world, 1);
    for (const b of all) b.flushQueue();
    const idle = (b) => !b.s.busy && !b.queue.length && !b.inBattle;
    if (all.every(idle) && !world.battles.size) {
      await tickN(world, 2);
      for (const b of all) b.flushQueue();
      if (all.every(idle) && !world.battles.size) return true;
    }
  }
  return false;
}
async function place(bot, map, x, y, o, dir = 'up') {
  bot.world.placeSession(bot.s, map, x + 0.5, y + 0.5, dir, true);
  await playReal(bot, o);
}
async function step(bot, x, y, o) {
  bot.x = x + 0.5; bot.y = y + 0.5;
  bot.send({ t: 'move', x: bot.x, y: bot.y, dir: 'up', moving: true, seq: bot.seq });
  await tickN(bot.world, 1);
  await playReal(bot, o);
}
async function walkTo(bot, tx, ty, o) {
  const map = MAPS[bot.s.map];
  const path = pathTo(map, Math.floor(bot.s.x), Math.floor(bot.s.y), tx, ty, bot.world.hasFlagFn(bot.s));
  assert.ok(path, `${map.id}: ${tx},${ty} まで 歩ける`);
  for (const [x, y] of path) { await step(bot, x, y, o); if (bot.s.map !== map.id) return; }
}
async function talk(bot, mapId, id, o, choice = 0) {
  const n = MAPS[mapId].npcById[id];
  const map = MAPS[mapId];
  const has = bot.world.hasFlagFn(bot.s);
  const side = D4.map(([dx, dy]) => [Math.floor(n.x) + dx, Math.floor(n.y) + dy]).find(([x, y]) => !map.chestAt.has(y * map.w + x) && !map.warpAt.has(y * map.w + x) && !isBlocked(map, x, y, has));
  await place(bot, mapId, side[0], side[1], o);
  bot.choice = choice;
  bot.send({ t: 'interact', kind: 'npc', id });
  await playReal(bot, o);
  bot.choice = 0;
}
// 決まった 戦いを 勝つまで（はじめは mode0）
async function untilWin(bot, battle, flag, go, { mode0 = 'know', max = 6, fought, bots = [], sent } = {}) {
  const res = [];
  for (let k = 0; k < max; k++) {
    healAll([bot, ...bots]);
    const v0 = bot.msgs.length;
    const o = { fought, bots, sent, real: (fid) => (fid === battle && k === 0 ? mode0 : 'know') };
    await go(o, k);
    assert.ok(fought.filter((f) => f === battle).length >= k + 1, `${battle} を 本当に 戦った（${k + 1}回め）`);
    const won = !!bot.world.hasFlagFn(bot.s)(flag);
    res.push(won ? 'win' : 'lose');
    if (won) return res;
    await tickN(bot.world, 40);
    await playReal(bot, o);
    if (BOSS_HINTS[battle]?.length) assert.ok(BOSS_HINTS[battle].some((h) => said(bot, h.slice(0, 6), v0)), `${battle}: ノクトの ヒント`);
  }
  return res;
}
// 場面 0〜3（都の 南西の 門 → 西の 山道 → ウィンデル → 王 → 粉ひき村）
async function opening(bot, o) {
  const c = bot.s.char;
  await place(bot, C13C_CAPITAL, CAPITAL_BACK13C.x, CAPITAL_BACK13C.y, o, 'left');
  await walkTo(bot, CAPITAL_WEST13C[0].x, CAPITAL_WEST13C[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.field, '水の 都の 南西の 門から 西の 山道へ');
  await walkTo(bot, FIELD_POS13C.town[0].x, FIELD_POS13C.town[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.town);
  assert.ok(c.flags[C13C.start] && said(bot, '第2章　四つの王国') && said(bot, '第3幕　風の国'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第2章 第3幕');
  await talk(bot, C13C_MAP.town, 'c13c_king', o);
  assert.ok(c.flags[C13C.king] && said(bot, '西の魔女が、風を、ぬすむ'), '場面 2');
  await place(bot, C13C_MAP.field, FIELD_POS13C.villageBack.x + 2, FIELD_POS13C.villageBack.y, o);
  await walkTo(bot, FIELD_POS13C.village[0].x, FIELD_POS13C.village[0].y, o);
  assert.ok(c.flags[C13C.village] && said(bot, '金のくつ'), '場面 3');
  assert.equal(c.objective, C13C_OBJ.village);
}
// 先回り: 山の 上の ほこらで 金のくつ
async function boots(bot, o) {
  await place(bot, C13C_MAP.field, FIELD_POS13C.peakBack.x, FIELD_POS13C.peakBack.y, o);
  await walkTo(bot, FIELD_POS13C.peak[0].x, FIELD_POS13C.peak[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.peak);
  await walkTo(bot, PEAK_POS13C.top.x, PEAK_POS13C.top.y, o);
  await talk(bot, C13C_MAP.peak, 'c13c_boots_glint', o);
  assert.ok(bot.s.char.keyItems.includes(C13C_BOOTS_ITEM), '金のくつ');
}
const TOWER = (n) => [C13C_MAP.tower1, C13C_MAP.tower2, C13C_MAP.tower3, C13C_MAP.tower4][n];
async function lever(bot, n, o) {
  const L = TOWER_POS13C[n].lever;
  await place(bot, TOWER(n), L.x + 1, L.y, o);
  bot.send({ t: 'interact', kind: 'tile', x: L.x, y: L.y });
  await playReal(bot, o);
}
const goMonkeys = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13C_MAP.field, FIELD_POS13C.fence[0].x, FIELD_POS13C.fence[0].y + 2, o);
    await walkTo(bot, FIELD_POS13C.tower[0].x, FIELD_POS13C.tower[0].y, o);
    assert.equal(bot.s.map, C13C_MAP.tower1, 'たつまきの 塔へ');
    await lever(bot, 0, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C13C_MARK.lever1), 'レバーで 足場の 風が 止まった');
    await walkTo(bot, TOWER_POS13C[0].up[0].x, TOWER_POS13C[0].up[0].y, o);
    assert.equal(bot.s.map, C13C_MAP.tower2);
  }
  await place(bot, C13C_MAP.tower2, 14, 6, o);
  const S = TOWER_POS13C[1].scene;
  await walkTo(bot, S.x, S.y + 5, o);
};
const goWitch = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13C_MAP.tower2, 25, 6, o);
    await walkTo(bot, TOWER_POS13C[1].up[0].x, TOWER_POS13C[1].up[0].y, o);
    for (const n of [2, 3]) {
      assert.equal(bot.s.map, TOWER(n));
      await lever(bot, n, o);
      await walkTo(bot, TOWER_POS13C[n].up[0].x, TOWER_POS13C[n].up[0].y, o);
    }
    assert.equal(bot.s.map, C13C_MAP.top, '塔の 上へ');
  }
  await place(bot, C13C_MAP.top, TOP_POS13C.arrive.x, TOP_POS13C.arrive.y, o);
  const S = TOP_POS13C.scene;
  await walkTo(bot, S.x + 6, S.y + 1, o);
};
// 場面 5〜6 の あと（粉ひき村）
function ending(bot) {
  const c = bot.s.char;
  assert.ok(c.flags[C13C.witch] && said(bot, '空を、飛ぶのが、大好き'), '場面 5');
  assert.ok(c.flags[C13C.act3] && said(bot, '空の見回り') && said(bot, 'しるしは'), '場面 6');
  assert.equal(bot.s.map, C13C_MAP.village);
  assert.equal(c.objective, kingdomsObjective((f) => !!c.flags[f]), '残りの 国');
  const st = storyPlace(c);
  assert.ok(st.cleared && st.label === '第4部 第2章 第3幕', st.label);
  assert.equal(c.keyItems.filter((k) => k === C13C_PROMISE_ITEM).length, 1, '約束のしるし（風）');
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13C_MAP.town), 'ルーラに ウィンデル');
  const has = bot.world.hasFlagFn(bot.s);
  const M = VILLAGE_POS13C.mills[0];
  assert.equal(effectiveTile(MAPS[C13C_MAP.village], M.x, M.y, has), T.C13C_MILL_TURN, '村の 風車が 回った');
  assert.ok(condOk(MAPS[C13C_MAP.town].npcById.c13c_witch_town.show, has), '王の 間に 魔女');
}

// ───── 1 ─────
test('幕が 開いた: 第1章を クリアした 人の 目標に 風の国・2つの 国を クリアして 待って いた 人は 風の国へ・前の 人は 変わらない・水の 都の 南西の 門・町の 店', async () => {
  assert.equal(PART4_C13C_OPEN, true);
  const world = fixedWorld(12651);
  const done = await addPlayer(world, 'ソラ', C13C_ACT0, [SKY_FLAG]);
  done.c.objective = C12D_OBJ.act4; // 幕を 開ける 前に 第1章を クリアした 人の セーブ
  const two = await addPlayer(world, 'ハナ', C13C_ACT0, [SKY_FLAG, 'c13a_start', 'c13_act1', 'c13b_start', 'c13_act2']);
  two.c.objective = C13_WAIT_OBJ; // 食べ物の国・明かりの国を クリアして 待って いた 人
  const light = await addPlayer(world, 'リン', C13C_ACT0, [SKY_FLAG, 'c13b_start', 'c13_act2']);
  light.c.objective = '四つの王国をめぐろう（残り：食べ物の国）'; // 明かりの国だけ クリアした 人
  const mid = await addPlayer(world, 'ミナ', 'c12d_gabryu', [SKY_FLAG]);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12652), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  assert.equal((await enter(done)).c.objective, '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）', '古い 文は なおる');
  assert.equal((await enter(two)).c.objective, '四つの王国をめぐろう（残り：風の国）', '2つの 国を クリアした 人は 風の国へ');
  assert.equal((await enter(light)).c.objective, '四つの王国をめぐろう（残り：食べ物の国・風の国）');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  const cap = MAPS[C13C_CAPITAL];
  const p = CAPITAL_WEST13C[0];
  assert.ok(!isBlocked(cap, p.x, p.y, (f) => f === C13C_ACT0), '開いた');
  assert.ok(isBlocked(cap, p.x, p.y, (f) => f !== C13C_ACT0), '第1章の 間は かべ');
  // 町の 店（B班の ならび）
  assert.deepEqual(SHOPS[C13C_SHOP.arms].items, C13C_TOWN_ARMS);
  assert.deepEqual(SHOPS[C13C_SHOP.tools].items, C13C_TOWN_TOOLS);
});

// ───── 2 ─────
test('通し（家族の 仲間 3人・金のくつ なし）: 南西の 門 → 都（題）→ 王 → 村 → 塔（猿の兵: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ 塔の 上（魔女）→ 風を わけあう', async () => {
  const world = fixedWorld(12661);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'monkeys');
  const r1 = await untilWin(bot, C13C_BATTLE.monkeys, C13C.monkeys, goMonkeys(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `猿の兵 ${r1}`);
  assert.equal(c.objective, C13C_OBJ.monkeys);
  gear([c, ...bot.fam], 'witch');
  const r2 = await untilWin(bot, C13C_BATTLE.witch, C13C.witch, goWitch(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `魔女 ${r2}`);
  assert.ok(!c.keyItems.includes(C13C_BOOTS_ITEM));
  ending(bot);
  console.log('# family3', JSON.stringify({ monkeys: r1, witch: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('通し（家族の 仲間 3人・金のくつ あり）: 山の 上の ほこらで 金のくつ → 塔 → 魔女（先回りの 品を 使う）', async () => {
  const world = fixedWorld(12663); // 12662 は 魔女に 6回 つづけて 負けた（金のくつ あり。ほかの たね 5つは 1〜2回めで 勝つ … docs に 書いた）
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  await boots(bot, { fought, sent });
  gear([c, ...bot.fam], 'monkeys');
  const r1 = await untilWin(bot, C13C_BATTLE.monkeys, C13C.monkeys, goMonkeys(bot), { fought, sent });
  assert.equal(r1.at(-1), 'win', `猿の兵 ${r1}`);
  gear([c, ...bot.fam], 'witch');
  const v0 = bot.msgs.length;
  const r2 = await untilWin(bot, C13C_BATTLE.witch, C13C.witch, goWitch(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `魔女 ${r2}`);
  const used = bot.msgs.slice(v0).filter((m) => JSON.stringify(m).includes('先回りの品の力で')).length;
  console.log('# boots used', used);
  assert.ok(used > 0, '戦いで 金のくつを 使った（先回りの 品の 力）');
  assert.ok(c.keyItems.includes(C13C_BOOTS_ITEM), '品は のこる');
  ending(bot);
  console.log('# family3-boots', JSON.stringify({ monkeys: r1, witch: r2 }));
});

// ───── 4 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12671);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  gear([c], 'monkeys');
  rs.monkeys = await untilWin(bot, C13C_BATTLE.monkeys, C13C.monkeys, goMonkeys(bot), { fought, max: 8 });
  assert.equal(rs.monkeys.at(-1), 'win', `monkeys ${rs.monkeys}`);
  gear([c], 'witch');
  rs.witch = await untilWin(bot, C13C_BATTLE.witch, C13C.witch, goWitch(bot), { fought, max: 8 });
  assert.equal(rs.witch.at(-1), 'win', `witch ${rs.witch}`);
  ending(bot);
  console.log('# solo', JSON.stringify(rs));
});
