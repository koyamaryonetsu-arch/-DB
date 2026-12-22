// 第4部 第2章 第1幕「食べ物の国」の 通し（第124回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・第1章を クリアした セーブ（c12_act4）から c13_act1 まで、決まった 戦い（つまみ食い3兄弟・緑のグリンチョ）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch13.mjs の 知って いる 手
// ・幕は 開いた（PART4_C13A_OPEN = true）。本体の 台本の まま（まぜなおさない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { PART4_C13A_OPEN, C13A, C13A_ACT0, C13A_BATTLE } from '../public/js/shared/maps/c13a-flags.js';
import { C13A_MAP, C13A_MARK, C13A_CAPITAL, C13A_PROMISE_ITEM } from '../public/js/shared/maps/c13a-names.js';
import { CAPITAL_EAST13A, CAPITAL_BACK13A, ROAD_POS13A, TOWN_POS13A, STORE_POS13A, CAVE_POS13A } from '../public/js/shared/maps/c13a-rows.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C12D_OBJ } from '../public/js/shared/data/story-c12d.js';
import { C13A_OBJ } from '../public/js/shared/data/story-c13a.js';
import { C13_WAIT_OBJ } from '../public/js/shared/data/c13-kingdoms.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C13A_TOWN_ARMS } from '../public/js/shared/data/items-c13a.js';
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

// 第125回 A班: 第2幕 明かりの国・第126回 A班: 第3幕 風の国も 開いた
const LEFT = '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）';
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
  const { bot, c } = await addPlayer(world, name, C13A_ACT0, [SKY_FLAG]);
  c.objective = LEFT;
  c[SHIP_NAME_KEY] = 'ひかり丸';
  const fam = ids.map((id) => world.data.characters[id]);
  gear([c, ...fam], 'snack');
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
    if (BOSS_HINTS[battle]?.length) assert.ok(said(bot, BOSS_HINTS[battle][Math.min(k, BOSS_HINTS[battle].length - 1)].slice(0, 6), v0), `${battle}: ノクトの ヒント`);
  }
  return res;
}
// 場面 0〜2（都の 東の 門 → 実りの道 → 町 → 料理比べ → 王）
async function opening(bot, o) {
  const c = bot.s.char;
  await place(bot, C13A_CAPITAL, CAPITAL_BACK13A.x, CAPITAL_BACK13A.y, o, 'right');
  await walkTo(bot, CAPITAL_EAST13A[0].x, CAPITAL_EAST13A[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.road, '水の 都の 東の 門から 実りの道へ');
  await walkTo(bot, ROAD_POS13A.town[0].x, ROAD_POS13A.town[0].y, o);
  assert.equal(bot.s.map, C13A_MAP.town);
  assert.ok(c.flags[C13A.start] && said(bot, '第2章　四つの王国') && said(bot, '第1幕　食べ物の国'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第2章 第1幕');
  await talk(bot, C13A_MAP.town, 'c13a_host', o);
  assert.ok(c.flags[C13A.festa] && said(bot, '優勝は'), '場面 1');
  const K = TOWN_POS13A.kingScene;
  await place(bot, C13A_MAP.town, K.x + 2, K.y + 3, o);
  await step(bot, K.x + 2, K.y + 1, o);
  assert.ok(c.flags[C13A.king] && said(bot, 'ぬすまれた'), '場面 2');
  assert.equal(c.objective, C13A_OBJ.king);
}
// 大食料庫 1〜3階（中ボスの 部屋の 戸まで）
const goSnack = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13A_MAP.town, TOWN_POS13A.storeDoor[0].x, TOWN_POS13A.storeDoor[0].y + 2, o);
    await walkTo(bot, TOWN_POS13A.storeDown[0].x, TOWN_POS13A.storeDown[0].y, o);
    assert.equal(bot.s.map, C13A_MAP.store1, '大食料庫へ');
    await walkTo(bot, STORE_POS13A[0].down[0].x, STORE_POS13A[0].down[0].y, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C13A_MARK.inside), 'はじめて 入った');
    assert.equal(bot.s.map, C13A_MAP.store2);
    await walkTo(bot, STORE_POS13A[1].down[0].x, STORE_POS13A[1].down[0].y, o);
    assert.equal(bot.s.map, C13A_MAP.store3);
  }
  await place(bot, C13A_MAP.store3, 11, 14, o);
  const S = STORE_POS13A[2].scene;
  await walkTo(bot, S.x + 6, S.y + 1, o);
};
const goGrincho = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13A_MAP.road, ROAD_POS13A.caveBack.x, ROAD_POS13A.caveBack.y + 2, o);
    await walkTo(bot, ROAD_POS13A.cave[0].x, ROAD_POS13A.cave[0].y, o);
    assert.equal(bot.s.map, C13A_MAP.cave, '森の 洞窟へ');
  }
  await place(bot, C13A_MAP.cave, CAVE_POS13A.arrive.x, CAVE_POS13A.arrive.y - 4, o);
  const S = CAVE_POS13A.scene;
  await walkTo(bot, S.x + 4, S.y + 1, o);
};
// 場面 4〜5 の あと（ハーベスタの 広場）
function ending(bot) {
  const c = bot.s.char;
  assert.ok(c.flags[C13A.grincho] && said(bot, 'ひとりぼっち'), '場面 4');
  assert.ok(c.flags[C13A.act1] && said(bot, '南の、大門を、開けよ') && said(bot, '分けるほど'), '場面 5');
  assert.equal(bot.s.map, C13A_MAP.town);
  assert.equal(c.objective, '四つの王国をめぐろう（残り：明かりの国・風の国）', '残りの 国は 明かりの国（第125回）・風の国（第126回）');
  const st = storyPlace(c);
  assert.ok(st.cleared && st.label === '第4部 第2章 第1幕', st.label);
  assert.ok(c.keyItems.includes(C13A_PROMISE_ITEM), '約束のしるし（実り）');
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13A_MAP.town), 'ルーラに ハーベスタ');
  const has = bot.world.hasFlagFn(bot.s);
  assert.ok(condOk(MAPS[C13A_MAP.town].npcById.c13a_grincho_town.show, has), '広場に ボス');
  assert.ok(!isBlocked(MAPS[C13A_MAP.town], TOWN_POS13A.south[0].x, TOWN_POS13A.south[0].y, has), '南の 大門が 開いた');
}

// ───── 1 ─────
test('幕が 開いた: 第1章を クリアした 人の セーブ（古い 目標の 文）は ログインで「残り：食べ物の国」に なおる・前の 人は 変わらない・水の 都の 東の 門・町の 店', async () => {
  assert.equal(PART4_C13A_OPEN, true);
  const world = fixedWorld(12451);
  const done = await addPlayer(world, 'ソラ', C13A_ACT0, [SKY_FLAG]);
  done.c.objective = C12D_OBJ.act4; // 幕を 開ける 前に 第1章を クリアした 人の セーブ
  const mid = await addPlayer(world, 'ミナ', 'c12d_gabryu', [SKY_FLAG]);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12452), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  const A = await enter(done);
  assert.equal(A.c.objective, LEFT, '古い 文は なおる');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  // 水の 都の 東の 門は 第1章 クリアの 人だけ
  const cap = MAPS[C13A_CAPITAL];
  const p = CAPITAL_EAST13A[0];
  assert.ok(!isBlocked(cap, p.x, p.y, (f) => !!A.c.flags[f]), '開いた');
  assert.ok(isBlocked(cap, p.x, p.y, (f) => f !== C13A_ACT0), '第1章の 間は かべ');
  assert.deepEqual(SHOPS.c13a_town_arms.items, C13A_TOWN_ARMS);
});

// ───── 2 ─────
test('通し（家族の 仲間 3人）: 東の 門 → 町（題）→ 料理比べ → 王 → 大食料庫（3兄弟: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ 森の 洞窟（ボス）→ 広場で わけあう', async () => {
  const world = fixedWorld(12461);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'snack');
  const r1 = await untilWin(bot, C13A_BATTLE.snack, C13A.snack, goSnack(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `3兄弟 ${r1}`);
  assert.equal(c.objective, C13A_OBJ.snack);
  gear([c, ...bot.fam], 'grincho');
  const r2 = await untilWin(bot, C13A_BATTLE.grincho, C13A.grincho, goGrincho(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `グリンチョ ${r2}`);
  ending(bot);
  console.log('# family3', JSON.stringify({ snack: r1, grincho: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12471);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  gear([c], 'snack');
  rs.snack = await untilWin(bot, C13A_BATTLE.snack, C13A.snack, goSnack(bot), { fought, max: 8 });
  assert.equal(rs.snack.at(-1), 'win', `snack ${rs.snack}`);
  gear([c], 'grincho');
  rs.grincho = await untilWin(bot, C13A_BATTLE.grincho, C13A.grincho, goGrincho(bot), { fought, max: 8 });
  assert.equal(rs.grincho.at(-1), 'win', `grincho ${rs.grincho}`);
  ending(bot);
  console.log('# solo', JSON.stringify(rs));
});
