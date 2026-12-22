// 第4部 第1章 第3幕「水をためる国」の 通し（第122回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・第2幕を クリアした セーブ（c12_act2）から c12_act3 まで、決まった 戦い（バブルボーイ・ワイダムマシン）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch12.mjs の 知って いる 手
// ・幕は 開いた（PART4_C12C_OPEN = true）。本体の 台本の まま（まぜなおさない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { PART4_C12C_OPEN, C12C, C12C_ACT0, C12C_BATTLE } from '../public/js/shared/maps/c12c-flags.js';
import { C12C_MAP, C12C_MARK, C12C_PORT } from '../public/js/shared/maps/c12c-names.js';
import { FIELD_POS12C, VILLAGE_POS12C, CAPITAL_POS12C, DAM_POS12C } from '../public/js/shared/maps/c12c-rows.js';
import { PORT_SCENE12C } from '../public/js/shared/maps/c12c.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C12B_OBJ } from '../public/js/shared/data/story-c12b.js';
import { C12C_OBJ } from '../public/js/shared/data/story-c12c.js';
import { c12cAct3Objective } from '../public/js/shared/data/story-c12.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from '../public/js/shared/data/items-c12c.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';
import { ch9Party, MODES9 } from '../tools/sim-ch9.mjs';
import { CH12_LV } from '../tools/sim-ch12.mjs';
import { Bot, tickN } from './helpers.js';
import { fixedWorld, said, D4, addPlayer, pathTo } from './c9a-play.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { SKY_FLAG } from '../public/js/shared/data/sky.js';

const COPY = ['level', 'exp', 'job', 'jobs', 'jobSys', 'skillUse', 'hirameki', 'equip', 'hp', 'mp', 'status'];
function gear(chars, boss) {
  const kit = ch9Party(boss, CH12_LV[boss], 'shop');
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
  const { bot, c } = await addPlayer(world, name, C12C_ACT0, [SKY_FLAG]);
  c.objective = C12B_OBJ.act2; // 第3幕を 開ける 前に 第2幕を クリアした 人の セーブ（古い 文）
  c[SHIP_NAME_KEY] = 'ひかり丸';
  const fam = ids.map((id) => world.data.characters[id]);
  gear([c, ...fam], 'bubble');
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
  const side = D4.map(([dx, dy]) => [Math.floor(n.x) + dx, Math.floor(n.y) + dy]).find(([x, y]) => !map.chestAt.has(y * map.w + x) && !MAPS[mapId].warpAt.has(y * map.w + x) && pathTo(map, x, y, x, y, () => true));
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
// しらべる（となりに 立って）
async function touchTile(bot, mapId, p, o, choice = 0) {
  const map = MAPS[mapId];
  const has = bot.world.hasFlagFn(bot.s);
  const side = D4.map(([dx, dy]) => [p.x + dx, p.y + dy]).find(([x, y]) => !isBlocked(map, x, y, has) && !map.warpAt.has(y * map.w + x));
  await place(bot, mapId, side[0], side[1], o);
  bot.choice = choice;
  bot.send({ t: 'interact', kind: 'tile', x: p.x, y: p.y });
  await playReal(bot, o);
  bot.choice = 0;
}
// 場面 0〜2（港の さく・村・都・王）
async function opening(bot, o) {
  const c = bot.s.char;
  await place(bot, C12C_PORT, PORT_SCENE12C.x - 1, PORT_SCENE12C.y + 1, o, 'right');
  await step(bot, PORT_SCENE12C.x, PORT_SCENE12C.y + 1, o);
  assert.ok(c.flags[C12C.start] && said(bot, '第3幕　水をためる国'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第1章 第3幕');
  assert.equal(bot.s.map, C12C_MAP.field);
  await walkTo(bot, FIELD_POS12C.villageW[0].x, FIELD_POS12C.villageW[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.village);
  await step(bot, VILLAGE_POS12C.arriveW.x + 1, VILLAGE_POS12C.arriveW.y, o);
  assert.ok(c.flags[C12C.village] && said(bot, '空っぽだった'), '場面 0 の 村');
  await walkTo(bot, VILLAGE_POS12C.east[0].x, VILLAGE_POS12C.east[0].y, o);
  await walkTo(bot, FIELD_POS12C.capital[0].x, FIELD_POS12C.capital[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.capital);
  await step(bot, CAPITAL_POS12C.arrive.x + 1, CAPITAL_POS12C.arrive.y, o);
  assert.ok(c.flags[C12C.mio], '場面 1');
  await walkTo(bot, CAPITAL_POS12C.kingScene.x + 2, CAPITAL_POS12C.kingScene.y + 1, o);
  assert.ok(c.flags[C12C.king] && said(bot, '大ひでり'), '場面 2');
  assert.equal(c.objective, C12C_OBJ.king);
}
// ダム 1〜3階（戸・レバー・中ボスの 部屋の 入口まで）
const goBubble = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C12C_MAP.field, FIELD_POS12C.doorBack.x, FIELD_POS12C.doorBack.y, o);
    await walkTo(bot, FIELD_POS12C.door[0].x, FIELD_POS12C.door[0].y, o);
    assert.equal(bot.s.map, C12C_MAP.dam1, 'ダムの 中へ');
    await walkTo(bot, DAM_POS12C[0].down[0].x, DAM_POS12C[0].down[0].y, o);
    await touchTile(bot, C12C_MAP.dam2, DAM_POS12C[1].lever, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12C_MARK.lever2), '2階の レバー');
    await walkTo(bot, DAM_POS12C[1].down[0].x, DAM_POS12C[1].down[0].y, o);
    assert.equal(bot.s.map, C12C_MAP.dam3);
  } else await place(bot, C12C_MAP.dam3, DAM_POS12C[2].arrive.x, DAM_POS12C[2].arrive.y, o);
  const S = DAM_POS12C[2].scene;
  await walkTo(bot, S.x + 5, S.y, o);
};
const goWaidam = (bot) => async (o, k) => {
  if (k === 0) {
    await walkTo(bot, DAM_POS12C[2].down[0].x, DAM_POS12C[2].down[0].y, o);
    await touchTile(bot, C12C_MAP.dam4, DAM_POS12C[3].lever, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12C_MARK.lever4), '4階の レバー');
    await walkTo(bot, DAM_POS12C[3].down[0].x, DAM_POS12C[3].down[0].y, o);
    assert.equal(bot.s.map, C12C_MAP.control);
  } else await place(bot, C12C_MAP.control, DAM_POS12C[4].arrive.x, DAM_POS12C[4].arrive.y, o);
  const S = DAM_POS12C[4].scene;
  await walkTo(bot, S.x + 6, S.y, o);
};
// 場面 5（水門を 半分・村の 井戸）
async function ending(bot, o) {
  const c = bot.s.char;
  await touchTile(bot, C12C_MAP.control, DAM_POS12C[4].panel[0], o);
  assert.ok(c.flags[C12C.flow] && said(bot, '半分の方が、ダムに、優しい…だと？'), '水門を 半分');
  assert.equal(bot.s.map, C12C_MAP.field);
  await walkTo(bot, FIELD_POS12C.villageE[0].x, FIELD_POS12C.villageE[0].y, o);
  assert.equal(bot.s.map, C12C_MAP.village);
  await step(bot, VILLAGE_POS12C.arriveE.x - 1, VILLAGE_POS12C.arriveE.y, o);
  assert.ok(c.flags[C12C.act3] && said(bot, 'おこっておられる'), '場面 5 の 村');
  // 第123回 A班: 第4幕が 開いた ので、さいごの 目標は「続きは…」の ない 文（data/story-c12.js の c12cAct3Objective）
  assert.equal(c.objective, c12cAct3Objective());
  assert.equal(storyPlace(c).cleared, true);
  for (const id of [C12C_MAP.village, C12C_MAP.capital]) assert.ok(ruraPlaceIds(c.visited, c.flags).includes(id), `ルーラ ${id}`);
}

// ───── 1 ─────
test('幕が 開いた: 第2幕を クリアした 人の セーブ（古い 目標の 文）は ログインで「水の国の都へ行こう」に なおる・前の 人は 変わらない・都の 店', async () => {
  assert.equal(PART4_C12C_OPEN, true);
  const world = fixedWorld(12301);
  const done = await addPlayer(world, 'ソラ', C12C_ACT0, [SKY_FLAG]);
  done.c.objective = C12B_OBJ.act2; // 幕を 開ける 前に 第2幕を クリアした 人の セーブ
  const mid = await addPlayer(world, 'ミナ', 'c12b_necklace', [SKY_FLAG]);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12302), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  const A = await enter(done);
  assert.equal(A.c.objective, C12C_OBJ.go, '古い 文は なおる');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  // 水の 都の 店（B班の 品）
  assert.deepEqual(SHOPS.c12c_city_arms.items, [...C12C_CAPITAL_ARMS]);
  assert.deepEqual(SHOPS.c12c_city_tools.items, [...C12C_CAPITAL_TOOLS]);
});

// ───── 2 ─────
test('通し（家族の 仲間 3人）: 港の さく → 村 → 都 → 王 → 大ダム（バブルボーイ: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ ワイダムマシン → 水門を 半分 → 村の 井戸', async () => {
  const world = fixedWorld(12311);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'bubble');
  const r1 = await untilWin(bot, C12C_BATTLE.bubble, C12C.bubble, goBubble(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `バブルボーイ ${r1}`);
  gear([c, ...bot.fam], 'waidam');
  const r2 = await untilWin(bot, C12C_BATTLE.waidam, C12C.waidam, goWaidam(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `ワイダム ${r2}`);
  assert.ok(said(bot, 'カプセルで'));
  await ending(bot, { fought, sent });
  console.log('# family3', JSON.stringify({ bubble: r1, waidam: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12321);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  gear([c], 'bubble');
  rs.bubble = await untilWin(bot, C12C_BATTLE.bubble, C12C.bubble, goBubble(bot), { fought, max: 8 });
  assert.equal(rs.bubble.at(-1), 'win', `bubble ${rs.bubble}`);
  gear([c], 'waidam');
  rs.waidam = await untilWin(bot, C12C_BATTLE.waidam, C12C.waidam, goWaidam(bot), { fought, max: 8 });
  assert.equal(rs.waidam.at(-1), 'win', `waidam ${rs.waidam}`);
  await ending(bot, o);
  console.log('# solo', JSON.stringify(rs));
});
