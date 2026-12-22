// 第4部 第1章 第4幕「みなもとの約束」の 通し（第123回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・第3幕を クリアした セーブ（c12_act3）から c12_act4 まで、決まった 戦い（ポケット団の ロボ・水のみ竜）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch12.mjs の 知って いる 手
// ・幕は 開いた（PART4_C12D_OPEN = true）。本体の 台本の まま（まぜなおさない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { PART4_C12D_OPEN, C12D, C12D_ACT0, C12D_BATTLE, C12D_NECKLACE, C12_END_TITLE } from '../public/js/shared/maps/c12d-flags.js';
import { C12D_MAP, C12D_MARK, C12D_CAPITAL, C12D_FIELD, C12D_PROMISE_ITEM } from '../public/js/shared/maps/c12d-names.js';
import { OLDROOM_POS12D, CASTLE_BACK12D, CASTLE_STAIRS12D, FIELD_CAVE12D, FIELD_BACK12D, MT_POS12D, LAKE_POS12D } from '../public/js/shared/maps/c12d-rows.js';
import { CAPITAL_POS12C } from '../public/js/shared/maps/c12c-rows.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C12C_OBJ } from '../public/js/shared/data/story-c12c.js';
import { C12D_OBJ } from '../public/js/shared/data/story-c12d.js';
import { c12dAct4Objective } from '../public/js/shared/data/story-c12.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { fullHeal, ownsItem } from '../public/js/shared/stats.js';
import { decideAlly } from '../public/js/shared/ai.js';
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
  const { bot, c } = await addPlayer(world, name, C12D_ACT0, [SKY_FLAG]);
  c.objective = C12C_OBJ.act3; // 第4幕を 開ける 前に 第3幕を クリアした 人の セーブ（古い 文）
  c[SHIP_NAME_KEY] = 'ひかり丸';
  const fam = ids.map((id) => world.data.characters[id]);
  gear([c, ...fam], 'robo');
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
// 場面 0〜1（王・古い 部屋）
async function opening(bot, o) {
  const c = bot.s.char;
  const K = CAPITAL_POS12C.kingScene;
  await place(bot, C12D_CAPITAL, K.x + 2, K.y + 3, o);
  await step(bot, K.x + 2, K.y + 1, o);
  assert.ok(c.flags[C12D.start] && said(bot, '第4幕　みなもとの約束'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第1章 第4幕');
  await place(bot, C12D_CAPITAL, CASTLE_BACK12D.x, CASTLE_BACK12D.y, o);
  await walkTo(bot, CASTLE_STAIRS12D[0].x, CASTLE_STAIRS12D[0].y, o);
  assert.equal(bot.s.map, C12D_MAP.oldroom);
  await step(bot, OLDROOM_POS12D.arrive.x + 1, OLDROOM_POS12D.arrive.y - 1, o);
  assert.ok(c.flags[C12D.secret] && said(bot, '水のみ竜'), '場面 1');
  assert.equal(c.objective, C12D_OBJ.secret);
}
// 山 1〜3階（入口・ハンドル・中ボスの 部屋の 戸まで）
const goPocket = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C12D_FIELD, FIELD_BACK12D.x, FIELD_BACK12D.y + 1, o);
    await walkTo(bot, FIELD_CAVE12D[0].x, FIELD_CAVE12D[0].y, o);
    assert.equal(bot.s.map, C12D_MAP.mt1, '山の 中へ');
    await walkTo(bot, MT_POS12D[0].up[0].x, MT_POS12D[0].up[0].y, o);
    assert.equal(bot.s.map, C12D_MAP.mt2);
    await touchTile(bot, C12D_MAP.mt2, MT_POS12D[1].handle, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12D_MARK.handle2), '2階の ハンドル');
    await walkTo(bot, MT_POS12D[1].up[0].x, MT_POS12D[1].up[0].y, o);
    assert.equal(bot.s.map, C12D_MAP.mt3);
  }
  await place(bot, C12D_MAP.mt3, 11, 14, o);
  const S = MT_POS12D[2].scene;
  await walkTo(bot, S.x + 6, S.y + 1, o);
};
const goGabryu = (bot) => async (o, k) => {
  if (k === 0) {
    await walkTo(bot, MT_POS12D[2].up[0].x, MT_POS12D[2].up[0].y, o);
    assert.equal(bot.s.map, C12D_MAP.mt4);
    await touchTile(bot, C12D_MAP.mt4, MT_POS12D[3].handle, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12D_MARK.handle4), '4階の ハンドル');
    await walkTo(bot, MT_POS12D[3].up[0].x, MT_POS12D[3].up[0].y, o);
    assert.equal(bot.s.map, C12D_MAP.lake);
  }
  await place(bot, C12D_MAP.lake, LAKE_POS12D.arrive.x, LAKE_POS12D.arrive.y - 1, o);
  const S = LAKE_POS12D.scene;
  await walkTo(bot, S.x + 13, S.y + 1, o);
};
// 場面 4〜5 の あと（都の 広場・第1章 完）
function ending(bot, fam = []) {
  const c = bot.s.char;
  assert.ok(c.flags[C12D.share] && said(bot, 'わしは、まちがって、おった'), '場面 4');
  assert.ok(c.flags[C12D.act4] && said(bot, C12_END_TITLE) && said(bot, 'わしが、水門を、見る'), '場面 5・第1章 完');
  assert.equal(bot.s.map, C12D_CAPITAL);
  // 第124回 A班: 第2章 第1幕が 開いた ので、第1章の さいごの 目標は「四つの王国をめぐろう（残り：食べ物の国）」（c12dAct4Objective）
  assert.equal(c.objective, c12dAct4Objective());
  // 第125回 A班: 第2幕 明かりの国も 開いた
  assert.equal(c.objective, '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）'); // 第126回: 風の国も 開いた
  const st = storyPlace(c);
  assert.ok(st.cleared && st.chapterClear && st.label === '第4部 第1章', st.label);
  assert.ok(c.keyItems.includes(C12D_PROMISE_ITEM), '約束のしるし（水）');
  for (const ch of [c, ...fam]) assert.ok(ownsItem(ch, C12D_NECKLACE), `${ch.name}: みなもとの首飾り`);
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C12D_MAP.lake), 'ルーラに 湖');
  assert.ok(condOk(MAPS[C12D_MAP.lake].npcById.c12d_dragon_sleep.show, bot.world.hasFlagFn(bot.s)), 'ねむる 竜');
}

// ───── 1 ─────
test('幕が 開いた: 第3幕を クリアした 人の セーブ（古い 目標の 文）は ログインで「水の国の王に会いに行こう」に なおる・前の 人は 変わらない・首飾り', async () => {
  assert.equal(PART4_C12D_OPEN, true);
  const world = fixedWorld(12401);
  const done = await addPlayer(world, 'ソラ', C12D_ACT0, [SKY_FLAG]);
  done.c.objective = C12C_OBJ.act3; // 幕を 開ける 前に 第3幕を クリアした 人の セーブ
  const mid = await addPlayer(world, 'ミナ', 'c12c_king', [SKY_FLAG]);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12402), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  const A = await enter(done);
  assert.equal(A.c.objective, C12D_OBJ.go, '古い 文は なおる');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  assert.equal(ITEMS[C12D_NECKLACE].type, 'acc');
});

// ───── 2 ─────
test('通し（家族の 仲間 3人）: 王 → 古い 部屋 → 山（ポケット団: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ 水のみ竜 → わけあう → 都の 広場（首飾りは 家族 みんなに）', async () => {
  const world = fixedWorld(12411);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'robo');
  const r1 = await untilWin(bot, C12D_BATTLE.pocket, C12D.pocket, goPocket(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `ポケット団 ${r1}`);
  gear([c, ...bot.fam], 'gabryu');
  const r2 = await untilWin(bot, C12D_BATTLE.gabryu, C12D.gabryu, goGabryu(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `ガブリュウ ${r2}`);
  ending(bot, bot.fam);
  console.log('# family3', JSON.stringify({ pocket: r1, gabryu: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12421);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  gear([c], 'robo');
  rs.pocket = await untilWin(bot, C12D_BATTLE.pocket, C12D.pocket, goPocket(bot), { fought, max: 8 });
  assert.equal(rs.pocket.at(-1), 'win', `pocket ${rs.pocket}`);
  gear([c], 'gabryu');
  rs.gabryu = await untilWin(bot, C12D_BATTLE.gabryu, C12D.gabryu, goGabryu(bot), { fought, max: 8 });
  assert.equal(rs.gabryu.at(-1), 'win', `gabryu ${rs.gabryu}`);
  ending(bot);
  console.log('# solo', JSON.stringify(rs));
});
