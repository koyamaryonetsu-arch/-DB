// 第4部 第2章 第2幕「明かりの国」の 通し（第125回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉・Q1〈先回りの わく〉を つないだ あと）※ ネタバレ注意
// ・第1章を クリアした セーブ（c12_act4）から c13_act2 まで、決まった 戦い（城の門番・夜の伯爵）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch13.mjs の 知って いる 手
// ・朝日のかけら（先回りクエスト）あり／なし の 両方
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS, isBlocked, condOk, effectiveTile } from '../public/js/shared/maps/index.js';
import { T } from '../public/js/shared/tiles.js';
import { PART4_C13B_OPEN, C13B, C13B_ACT0, C13B_BATTLE, C13B_DAWN_ITEM } from '../public/js/shared/maps/c13b-flags.js';
import { C13B_MAP, C13B_MARK, C13B_CAPITAL, C13B_PROMISE_ITEM } from '../public/js/shared/maps/c13b-names.js';
import { CAPITAL_NORTH13B, CAPITAL_BACK13B, FIELD_POS13B, TOWN_POS13B, VILLAGE_POS13B, CLIFF_POS13B, CASTLE_POS13B, TOWER_POS13B } from '../public/js/shared/maps/c13b-rows.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C12D_OBJ } from '../public/js/shared/data/story-c12d.js';
import { C13B_OBJ, objective13b } from '../public/js/shared/data/story-c13b.js';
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
  const { bot, c } = await addPlayer(world, name, C13B_ACT0, [SKY_FLAG]);
  c.objective = objective13b(() => false);
  c[SHIP_NAME_KEY] = 'ひかり丸';
  const fam = ids.map((id) => world.data.characters[id]);
  gear([c, ...fam], 'franken');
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
  // 朝日のかけら（リーダーが 持って いれば world/battles.js の applyPrep で b.prep）… 知って いる 家族は こうもりの 時に 使う（tools/sim-ch13.mjs と 同じ）
  b.simDawn = true;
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
// 場面 0〜3（都の 北の 門 → 北の 暗い 道 → ランプール → 女王 → よいやみ村）
async function opening(bot, o) {
  const c = bot.s.char;
  await place(bot, C13B_CAPITAL, CAPITAL_BACK13B.x, CAPITAL_BACK13B.y, o, 'up');
  await walkTo(bot, CAPITAL_NORTH13B[0].x, CAPITAL_NORTH13B[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.field, '水の 都の 北の 門から 北の 暗い 道へ');
  await walkTo(bot, FIELD_POS13B.town[0].x, FIELD_POS13B.town[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.town);
  assert.ok(c.flags[C13B.start] && said(bot, '第2章　四つの王国') && said(bot, '第2幕　明かりの国'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第2章 第2幕');
  await talk(bot, C13B_MAP.town, 'c13b_queen', o);
  assert.ok(c.flags[C13B.queen] && said(bot, '夜の伯爵が、やって来る'), '場面 2');
  await place(bot, C13B_MAP.field, FIELD_POS13B.villageBack.x + 2, FIELD_POS13B.villageBack.y, o);
  await walkTo(bot, FIELD_POS13B.village[0].x, FIELD_POS13B.village[0].y, o);
  assert.ok(c.flags[C13B.village] && said(bot, '朝日のかけら'), '場面 3');
  assert.equal(c.objective, C13B_OBJ.village);
}
// 先回り: 東の 崖の 上で 朝日のかけら
async function dawn(bot, o) {
  await place(bot, C13B_MAP.field, FIELD_POS13B.cliffBack.x, FIELD_POS13B.cliffBack.y, o);
  await walkTo(bot, FIELD_POS13B.cliff[0].x, FIELD_POS13B.cliff[0].y, o);
  assert.equal(bot.s.map, C13B_MAP.cliff);
  await walkTo(bot, CLIFF_POS13B.top.x, CLIFF_POS13B.top.y, o);
  await talk(bot, C13B_MAP.cliff, 'c13b_dawn_glint', o);
  assert.ok(bot.s.char.keyItems.includes(C13B_DAWN_ITEM), '朝日のかけら');
}
const goFranken = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13B_MAP.field, FIELD_POS13B.forestGate[0].x, FIELD_POS13B.forestGate[0].y + 2, o);
    await walkTo(bot, FIELD_POS13B.castle[0].x, FIELD_POS13B.castle[0].y, o);
    assert.equal(bot.s.map, C13B_MAP.castle1, '伯爵の 城へ');
    const cd = CASTLE_POS13B[0].candle;
    await place(bot, C13B_MAP.castle1, cd.x + 1, cd.y, o);
    bot.send({ t: 'interact', kind: 'tile', x: cd.x, y: cd.y });
    await playReal(bot, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C13B_MARK.candle1), '燭台に 火');
    await walkTo(bot, CASTLE_POS13B[0].up[0].x, CASTLE_POS13B[0].up[0].y, o);
    assert.equal(bot.s.map, C13B_MAP.castle2);
  }
  await place(bot, C13B_MAP.castle2, 14, 6, o);
  const S = CASTLE_POS13B[1].scene;
  await walkTo(bot, S.x, S.y + 5, o);
};
const goDracul = (bot) => async (o, k) => {
  if (k === 0) {
    await place(bot, C13B_MAP.castle2, 25, 6, o);
    await walkTo(bot, CASTLE_POS13B[1].up[0].x, CASTLE_POS13B[1].up[0].y, o);
    for (const n of [2, 3]) {
      assert.equal(bot.s.map, C13B_CASTLE(n));
      const cd = CASTLE_POS13B[n].candle;
      await place(bot, C13B_CASTLE(n), cd.x + 1, cd.y, o);
      bot.send({ t: 'interact', kind: 'tile', x: cd.x, y: cd.y });
      await playReal(bot, o);
      await walkTo(bot, CASTLE_POS13B[n].up[0].x, CASTLE_POS13B[n].up[0].y, o);
    }
    assert.equal(bot.s.map, C13B_MAP.tower, '塔の 上へ');
  }
  await place(bot, C13B_MAP.tower, TOWER_POS13B.arrive.x, TOWER_POS13B.arrive.y, o);
  const S = TOWER_POS13B.scene;
  await walkTo(bot, S.x + 6, S.y + 1, o);
};
const C13B_CASTLE = (n) => [C13B_MAP.castle1, C13B_MAP.castle2, C13B_MAP.castle3, C13B_MAP.castle4][n];
// 場面 5〜6 の あと（よいやみ村）
function ending(bot) {
  const c = bot.s.char;
  assert.ok(c.flags[C13B.dracul] && said(bot, '星が、好きなのだ'), '場面 5');
  assert.ok(c.flags[C13B.act2] && said(bot, '星見の時間') && said(bot, 'しるしは'), '場面 6');
  assert.equal(bot.s.map, C13B_MAP.village);
  assert.equal(c.objective, kingdomsObjective((f) => !!c.flags[f]), '残りの 国');
  const st = storyPlace(c);
  assert.ok(st.cleared && st.label === '第4部 第2章 第2幕', st.label);
  assert.equal(c.keyItems.filter((k) => k === C13B_PROMISE_ITEM).length, 1, '約束のしるし（明かり）');
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13B_MAP.town), 'ルーラに ランプール');
  const has = bot.world.hasFlagFn(bot.s);
  const L = VILLAGE_POS13B.lanterns[0];
  assert.equal(effectiveTile(MAPS[C13B_MAP.village], L.x, L.y, has), T.C13B_LANTERN_ON, '村の 灯ろうが ともった');
  assert.ok(condOk(MAPS[C13B_MAP.town].npcById.c13b_dracul_town.show, has), '女王の 間に 伯爵');
}

// ───── 1 ─────
test('幕が 開いた: 第1章を クリアした 人の 目標に 明かりの国・前の 人は 変わらない・水の 都の 北の 門・町の 店', async () => {
  assert.equal(PART4_C13B_OPEN, true);
  const world = fixedWorld(12551);
  const done = await addPlayer(world, 'ソラ', C13B_ACT0, [SKY_FLAG]);
  done.c.objective = C12D_OBJ.act4; // 幕を 開ける 前に 第1章を クリアした 人の セーブ
  const food = await addPlayer(world, 'ハナ', C13B_ACT0, [SKY_FLAG, 'c13a_start', 'c13a_festa', 'c13a_king', 'c13a_snack', 'c13a_grincho', 'c13_act1']);
  food.c.objective = '四つの王国をめぐろう（ほかの国は、続きはアップデートで！）'; // 食べ物の国を クリアして 待って いた 人
  const mid = await addPlayer(world, 'ミナ', 'c12d_gabryu', [SKY_FLAG]);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12552), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  assert.equal((await enter(done)).c.objective, '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）', '古い 文は なおる（第126回: 風の国も）');
  assert.equal((await enter(food)).c.objective, '四つの王国をめぐろう（残り：明かりの国・風の国）', '食べ物の国を クリアした 人は 明かりの国・風の国へ');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  const cap = MAPS[C13B_CAPITAL];
  const p = CAPITAL_NORTH13B[0];
  assert.ok(!isBlocked(cap, p.x, p.y, (f) => f === C13B_ACT0), '開いた');
  assert.ok(isBlocked(cap, p.x, p.y, (f) => f !== C13B_ACT0), '第1章の 間は かべ');
});

// ───── 2 ─────
test('通し（家族の 仲間 3人・朝日のかけら なし）: 北の 門 → 都（題）→ 女王 → 村 → 城（門番: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ 塔の 上（伯爵）→ 夜を わけあう', async () => {
  const world = fixedWorld(12561);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'franken');
  const r1 = await untilWin(bot, C13B_BATTLE.franken, C13B.franken, goFranken(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `門番 ${r1}`);
  assert.equal(c.objective, C13B_OBJ.franken);
  gear([c, ...bot.fam], 'dracul');
  const r2 = await untilWin(bot, C13B_BATTLE.dracul, C13B.dracul, goDracul(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `伯爵 ${r2}`);
  assert.ok(!c.keyItems.includes(C13B_DAWN_ITEM));
  ending(bot);
  console.log('# family3', JSON.stringify({ franken: r1, dracul: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('通し（家族の 仲間 3人・朝日のかけら あり）: 東の 崖で 朝日のかけら → 城 → 伯爵（先回りの 品を 使う）', async () => {
  const world = fixedWorld(12562);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  await dawn(bot, { fought, sent });
  gear([c, ...bot.fam], 'franken');
  const r1 = await untilWin(bot, C13B_BATTLE.franken, C13B.franken, goFranken(bot), { fought, sent });
  assert.equal(r1.at(-1), 'win', `門番 ${r1}`);
  gear([c, ...bot.fam], 'dracul');
  const v0 = bot.msgs.length;
  const r2 = await untilWin(bot, C13B_BATTLE.dracul, C13B.dracul, goDracul(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `伯爵 ${r2}`);
  const used = bot.msgs.slice(v0).filter((m) => JSON.stringify(m).includes('先回りの品の力で')).length;
  console.log('# dawn used', used);
  assert.ok(used > 0, '戦いで 朝日のかけらを 使った（先回りの 品の 力）');
  assert.ok(c.keyItems.includes(C13B_DAWN_ITEM), '品は のこる');
  ending(bot);
  console.log('# family3-dawn', JSON.stringify({ franken: r1, dracul: r2 }));
});

// ───── 4 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12571);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  gear([c], 'franken');
  rs.franken = await untilWin(bot, C13B_BATTLE.franken, C13B.franken, goFranken(bot), { fought, max: 8 });
  assert.equal(rs.franken.at(-1), 'win', `franken ${rs.franken}`);
  gear([c], 'dracul');
  rs.dracul = await untilWin(bot, C13B_BATTLE.dracul, C13B.dracul, goDracul(bot), { fought, max: 8 });
  assert.equal(rs.dracul.at(-1), 'win', `dracul ${rs.dracul}`);
  ending(bot);
  console.log('# solo', JSON.stringify(rs));
});
