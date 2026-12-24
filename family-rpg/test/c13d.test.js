// 第4部 第2章 第4幕「四つの王の約束」の 通し（第127回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・3つの 国を クリアした セーブから c13_act4（第2章 クリア）まで、決まった 戦い（ポケット団・ほしがりの影）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch13.mjs の 知って いる 手
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { C14A_GO_OBJ } from '../public/js/shared/maps/c14a-flags.js';
import { PART4_C13D_OPEN, C13D, C13D_ACT0, C13D_NEED, C13D_BATTLE, C13D_BRACELET, C13D_GO_OBJ, C13_END_TITLE } from '../public/js/shared/maps/c13d-flags.js';
import { C13D_MAP, C13D_MARK, C13D_CAPITAL, C13D_SIGN_ITEMS, C13D_SIGNS } from '../public/js/shared/maps/c13d-names.js';
import { CAPITAL_SOUTH13D, CAPITAL_BACK13D, LAKE_POS13D, TOWER_POS13D, TOP_POS13D } from '../public/js/shared/maps/c13d-rows.js';
import { CAPITAL_POS12C } from '../public/js/shared/maps/c12c-rows.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C13D_OBJ } from '../public/js/shared/data/story-c13d.js';
import { C13_ALL_OBJ, C13_WAIT_OBJ } from '../public/js/shared/data/c13-kingdoms.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { fullHeal, ownsItem } from '../public/js/shared/stats.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';
import { ch9Party, MODES9 } from '../tools/sim-ch9.mjs';
import { CH13_LV } from '../tools/sim-ch13.mjs';
import { Bot, tickN } from './helpers.js';
import { fixedWorld, said, D4, addPlayer, pathTo } from './c9a-play.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { SKY_FLAG } from '../public/js/shared/data/sky.js';

// 3つの 国を クリアした（はじまりと クリアの フラグ）
const DONE3 = [...C13_KINGDOMS.flatMap((k) => [k.start, k.clear]), ...C13D_NEED];
const COPY = ['level', 'exp', 'job', 'jobs', 'jobSys', 'skillUse', 'hirameki', 'equip', 'hp', 'mp', 'status'];
function gear(chars, boss) {
  const kit = ch9Party(boss, CH13_LV[boss], true);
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
  const { bot, c } = await addPlayer(world, name, C13D_ACT0, [SKY_FLAG, ...DONE3]);
  c.objective = C13D_GO_OBJ;
  c[SHIP_NAME_KEY] = 'ひかり丸';
  c.keyItems = [...new Set([...(c.keyItems || []), ...Object.values(C13D_SIGN_ITEMS)])];
  const fam = ids.map((id) => world.data.characters[id]);
  for (const f of fam) for (const k of DONE3) f.flags[k] = true;
  gear([c, ...fam], 'pocket');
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
// modeAll … 2回めからも その やり方（ない 時は 知って いる 動き）
async function untilWin(bot, battle, flag, go, { mode0 = 'know', modeAll = null, max = 6, fought, bots = [], sent } = {}) {
  const res = [];
  for (let k = 0; k < max; k++) {
    healAll([bot, ...bots]);
    const v0 = bot.msgs.length;
    const o = { fought, bots, sent, real: (fid) => (fid === battle && k === 0 ? mode0 : modeAll || 'know') };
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
// 場面 0〜1（水の 都の 王の 間 → 南の 門 → まんなかの 湖 → 船 → 話し合いの 島）
async function opening(bot, o) {
  const c = bot.s.char;
  const K = CAPITAL_POS12C.kingScene;
  await place(bot, C13D_CAPITAL, K.x + 2, K.y + 3, o);
  await walkTo(bot, K.x + 2, K.y + 1, o);
  assert.ok(c.flags[C13D.start] && said(bot, '第2章　四つの王国') && said(bot, '第4幕　四つの王の約束'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第2章 第4幕');
  await place(bot, C13D_CAPITAL, CAPITAL_BACK13D.x, CAPITAL_BACK13D.y, o, 'down');
  await walkTo(bot, CAPITAL_SOUTH13D[0].x, CAPITAL_SOUTH13D[0].y, o);
  assert.equal(bot.s.map, C13D_MAP.lake, '水の 都の 南の 門から 湖へ');
  await walkTo(bot, LAKE_POS13D.boatN[0].x, LAKE_POS13D.boatN[0].y, o);
  assert.equal(Math.floor(bot.s.y), LAKE_POS13D.pierI.y, '船で 島へ');
  await walkTo(bot, LAKE_POS13D.scene.x, LAKE_POS13D.scene.y, o);
  assert.ok(c.flags[C13D.island] && said(bot, '四つ角の塔じゃ'), '場面 1');
  assert.equal(c.objective, C13D_OBJ.island);
}
const ped = (n, i = 0) => ({ x: TOWER_POS13D[n].ped[i][1], y: TOWER_POS13D[n].ped[i][2] });
async function putSign(bot, map, p, o) {
  await place(bot, map, p.x + 1, p.y, o);
  bot.send({ t: 'interact', kind: 'tile', x: p.x, y: p.y });
  await playReal(bot, o);
}
const goPocket = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13D_MAP.lake, LAKE_POS13D.doorBack.x, LAKE_POS13D.doorBack.y, o, 'down');
    await walkTo(bot, LAKE_POS13D.door[0].x, LAKE_POS13D.door[0].y, o);
    assert.equal(bot.s.map, C13D_MAP.tower1, '四つ角の 塔へ');
    await putSign(bot, C13D_MAP.tower1, ped(0), o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C13D_MARK.water), '水の しるしで 階段');
    await walkTo(bot, TOWER_POS13D[0].up[0].x, TOWER_POS13D[0].up[0].y, o);
    assert.equal(bot.s.map, C13D_MAP.tower2);
  }
  await place(bot, C13D_MAP.tower2, 12, 6, o);
  const S = TOWER_POS13D[1].scene;
  await walkTo(bot, S.x, S.y + 5, o);
};
const goShadow = (bot) => async (o, k) => {
  if (k === 0) {
    await putSign(bot, C13D_MAP.tower2, ped(1), o);
    await walkTo(bot, TOWER_POS13D[1].up[0].x, TOWER_POS13D[1].up[0].y, o);
    assert.equal(bot.s.map, C13D_MAP.tower3);
    await putSign(bot, C13D_MAP.tower3, ped(2, 0), o);
    await putSign(bot, C13D_MAP.tower3, ped(2, 1), o);
    await walkTo(bot, TOWER_POS13D[2].up[0].x, TOWER_POS13D[2].up[0].y, o);
    assert.equal(bot.s.map, C13D_MAP.top, '塔の 上の 円い 部屋へ');
  }
  await place(bot, C13D_MAP.top, TOP_POS13D.arrive.x, TOP_POS13D.arrive.y, o);
  const S = TOP_POS13D.scene;
  await walkTo(bot, S.x + 6, S.y, o);
};
// 場面 3〜5 の あと（湖の 南の 岸）
function ending(bot, fam = []) {
  const c = bot.s.char;
  assert.ok(c.flags[C13D.shadow] && said(bot, '五十年前') && said(bot, 'ほしがりの影'), '場面 3〜4');
  assert.ok(c.flags[C13D.act4] && said(bot, '空っぽの谷') && said(bot, C13_END_TITLE), '場面 5');
  assert.equal(bot.s.map, C13D_MAP.lake);
  assert.equal(c.objective, C14A_GO_OBJ); // 第140回: 第3章が 開いた（前は C13D_END_OBJ「…続きはアップデートで！」）
  const st = storyPlace(c);
  assert.ok(st.cleared && st.chapterClear && st.label === '第4部 第2章', st.label);
  assert.ok(C13D_SIGNS.every((f) => c.flags[f]), 'しるしの 台 4つ');
  for (const id of Object.values(C13D_SIGN_ITEMS)) assert.ok(c.keyItems.includes(id), `しるしは へらない ${id}`);
  assert.ok(ITEMS[C13D_BRACELET], '四つの約束の腕輪（B班の 品）');
  for (const x of [c, ...fam]) assert.ok(ownsItem(x, C13D_BRACELET), `${x.name} も 腕輪`);
  assert.ok(said(bot, `${ITEMS[C13D_BRACELET].name}を、1つずつ、手に入れた`));
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13D_MAP.lake), 'ルーラに まんなかの湖');
  const has = bot.world.hasFlagFn(bot.s);
  assert.ok(condOk(MAPS[C13D_MAP.top].npcById.c13d_tking_water.show, has) && condOk(MAPS[C13D_MAP.lake].npcById.c13d_gang_boss.show, has));
}

// ───── 1 ─────
test('幕が 開いた: 3つの 国を クリアした 人の 目標は「水の都の、ミズハ王に会いに行こう」・ほかの 人は 変わらない・水の 都の 南の 門', async () => {
  assert.equal(PART4_C13D_OPEN, true);
  const world = fixedWorld(12751);
  const all = await addPlayer(world, 'ソラ', C13D_ACT0, [SKY_FLAG, ...DONE3]);
  all.c.objective = C13_ALL_OBJ; // 幕を 開ける 前に 3つの 国を クリアした 人の セーブ
  const two = await addPlayer(world, 'ハナ', C13D_ACT0, [SKY_FLAG, 'c13a_start', 'c13_act1', 'c13b_start', 'c13_act2']);
  two.c.objective = C13_WAIT_OBJ;
  const mid = await addPlayer(world, 'ミナ', C13D_ACT0, [SKY_FLAG, ...DONE3, C13D.start, C13D.island]);
  mid.c.objective = C13D_OBJ.island;
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12752), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  assert.equal((await enter(all)).c.objective, C13D_GO_OBJ, '古い「めぐった！」は なおる');
  assert.equal((await enter(two)).c.objective, '四つの王国をめぐろう（残り：風の国）', '2つの 国の 人は 風の国へ');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  const cap = MAPS[C13D_CAPITAL];
  const p = CAPITAL_SOUTH13D[0];
  assert.ok(!isBlocked(cap, p.x, p.y, (f) => f === C13D.start), '場面 0 の あと 開く');
  assert.ok(isBlocked(cap, p.x, p.y, (f) => f !== C13D.start), '前は かべ');
});

// ───── 2 ─────
test('通し（家族の 仲間 3人）: 王の 間（題）→ 南の 門 → 湖 → 船 → 島 → 塔（ポケット団: はじめは 完全オート・負けたら ヒント → 勝つまで）→ 円い 部屋（ほしがりの影）→ 南の 岸（腕輪・第2章 完）', async () => {
  const world = fixedWorld(12762);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'pocket');
  const r1 = await untilWin(bot, C13D_BATTLE.pocket, C13D.pocket, goPocket(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `ポケット団 ${r1}`);
  assert.equal(c.objective, C13D_OBJ.pocket);
  gear([c, ...bot.fam], 'shadow');
  // 影は 家族 みんな オート（ゲームの 中の オートは 前ぶれの 間 攻撃を 集める。この テストの 人の 手〈decideAlly〉は 集めない ので、
  //   人の 手で 戦わせると 負けが つづいた … docs に 書いた）
  const r2 = await untilWin(bot, C13D_BATTLE.shadow, C13D.shadow, goShadow(bot), { fought, sent, mode0: 'auto', modeAll: 'auto' });
  assert.equal(r2.at(-1), 'win', `影 ${r2}`);
  ending(bot, bot.fam);
  console.log('# family3', JSON.stringify({ pocket: r1, shadow: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12771);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  gear([c], 'pocket');
  rs.pocket = await untilWin(bot, C13D_BATTLE.pocket, C13D.pocket, goPocket(bot), { fought, max: 8 });
  assert.equal(rs.pocket.at(-1), 'win', `pocket ${rs.pocket}`);
  gear([c], 'shadow');
  rs.shadow = await untilWin(bot, C13D_BATTLE.shadow, C13D.shadow, goShadow(bot), { fought, max: 8 });
  assert.equal(rs.shadow.at(-1), 'win', `shadow ${rs.shadow}`);
  ending(bot);
  console.log('# solo', JSON.stringify(rs));
});
