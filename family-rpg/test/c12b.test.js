// 第4部 第1章 第2幕「大うずの帯」の 通し（第121回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・第1幕を クリアした セーブ（c12_act1）から c12_act2 まで、決まった 戦い（ヌルリと ニュルリ・海の魔女ウズーラ）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch12.mjs の 知って いる 手
// ・幕は 開いた（PART4_C12B_OPEN = true）。本体の 台本の まま（まぜなおさない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { PART4_C12B_OPEN, C12B, C12B_ACT0, C12B_BATTLE, C12B_GANG } from '../public/js/shared/maps/c12b-flags.js';
import { C12B_MAP, C12B_SHELL_MAPS, C12B_MARK, C12B_NECKLACE_ITEM } from '../public/js/shared/maps/c12b-names.js';
import { SEA_POS12B, PUSH12B, REEF_POS12B, SHELL_POS12B, TOWN_POS12B } from '../public/js/shared/maps/c12b-rows.js';
import { KAMOME_SCENE12B } from '../public/js/shared/maps/c12b.js';
import { SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { C12A_OBJ } from '../public/js/shared/data/story-c12a.js';
import { C12B_OBJ } from '../public/js/shared/data/story-c12b.js';
import { c12bAct2Objective } from '../public/js/shared/data/story-c12.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { fullHeal } from '../public/js/shared/stats.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { SHOPS } from '../public/js/shared/data/shops.js';
import { C12B_PORT_ARMS } from '../public/js/shared/data/items-c12b.js';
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
  const { bot, c } = await addPlayer(world, name, C12B_ACT0, [SKY_FLAG]);
  c.objective = C12A_OBJ.act1; // 第2幕を 開ける 前に 第1幕を クリアした 人の セーブ（古い 文）
  c[SHIP_NAME_KEY] = 'ひかり丸';
  const fam = ids.map((id) => world.data.characters[id]);
  gear([c, ...fam], 'eels');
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
  const side = D4.map(([dx, dy]) => [p.x + dx, p.y + dy]).find(([x, y]) => pathTo(map, x, y, x, y, has) && !map.warpAt.has(y * map.w + x));
  await place(bot, mapId, side[0], side[1], o);
  bot.choice = choice;
  bot.send({ t: 'interact', kind: 'tile', x: p.x, y: p.y });
  await playReal(bot, o);
  bot.choice = 0;
}
// 場面 0〜3（船出・灯台・人魚の 岩場・ポケット団）
async function opening(bot, o) {
  const c = bot.s.char;
  await place(bot, 'sea', KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y - 1, o, 'down');
  await step(bot, KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y, o);
  assert.ok(c.flags[C12B.start] && said(bot, '第2幕　大うずの帯') && said(bot, '「ひかり丸」の帆が'), '場面 0・題の 画面・船の 名前');
  assert.equal(storyPlace(c).label, '第4部 第1章 第2幕');
  assert.equal(bot.s.map, C12B_MAP.sea);
  // 帯で おし もどされる
  await place(bot, C12B_MAP.sea, PUSH12B.x - 1, 30, o, 'right');
  await step(bot, PUSH12B.x, 30, o);
  assert.ok(said(bot, 'おしもどされた') && Math.floor(bot.s.x) === PUSH12B.back);
  // 灯台
  await place(bot, C12B_MAP.sea, SEA_POS12B.lightBack.x, SEA_POS12B.lightBack.y, o, 'right');
  await step(bot, SEA_POS12B.lightPier[1].x, SEA_POS12B.lightPier[1].y, o);
  assert.equal(bot.s.map, C12B_MAP.light);
  await talk(bot, C12B_MAP.light, 'c12b_keeper', o);
  assert.ok(c.flags[C12B.keeper], '場面 2');
  // 人魚の 岩場
  await toReef(bot, o);
  assert.ok(c.flags[C12B.necklace] && c.keyItems.includes(C12B_NECKLACE_ITEM), '場面 3');
  // ポケット団（戦い なし）
  const G = SEA_POS12B.gang;
  await place(bot, C12B_MAP.sea, G.x - 1, G.y + 2, o, 'right');
  await step(bot, G.x, G.y + 2, o);
  assert.ok(c.flags[C12B_GANG], "場面 3'");
  assert.equal(c.objective, C12B_OBJ.necklace);
}
async function toReef(bot, o) {
  await place(bot, C12B_MAP.sea, SEA_POS12B.reefBack.x, SEA_POS12B.reefBack.y, o);
  await step(bot, SEA_POS12B.reefPier[1].x, SEA_POS12B.reefPier[1].y, o);
  assert.equal(bot.s.map, C12B_MAP.reef);
  await step(bot, REEF_POS12B.arrive.x, REEF_POS12B.arrive.y - 1, o);
}
// 館 1〜3階（もぐる・岩・中ボスの 部屋の 入口まで）
const goEels = (bot) => async (o, k) => {
  if (k === 0) {
    await touchTile(bot, C12B_MAP.sea, SEA_POS12B.whirl, o);
    assert.equal(bot.s.map, C12B_MAP.shell1, '海の 底へ');
    await walkTo(bot, SHELL_POS12B[0].down[0].x, SHELL_POS12B[0].down[0].y, o);
    const R = SHELL_POS12B[1].rock;
    await touchTile(bot, C12B_MAP.shell2, R, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12B_MARK.rock2), '2階の 岩');
    await walkTo(bot, SHELL_POS12B[1].down[0].x, SHELL_POS12B[1].down[0].y, o);
    assert.equal(bot.s.map, C12B_MAP.shell3);
  } else await place(bot, C12B_MAP.shell3, SHELL_POS12B[2].arrive.x, SHELL_POS12B[2].arrive.y, o);
  const S = SHELL_POS12B[2].scene;
  await walkTo(bot, S.x + 5, S.y, o);
};
const goUzura = (bot) => async (o, k) => {
  if (k === 0) {
    await walkTo(bot, SHELL_POS12B[2].down[0].x, SHELL_POS12B[2].down[0].y, o);
    const R = SHELL_POS12B[3].rock;
    await touchTile(bot, C12B_MAP.shell4, R, o);
    assert.ok(bot.world.hasFlagFn(bot.s)(C12B_MARK.rock4), '4階の 岩');
    await walkTo(bot, SHELL_POS12B[3].down[0].x, SHELL_POS12B[3].down[0].y, o);
    assert.equal(bot.s.map, C12B_MAP.hall);
  } else await place(bot, C12B_MAP.hall, SHELL_POS12B[4].arrive.x, SHELL_POS12B[4].arrive.y, o);
  const S = SHELL_POS12B[4].scene;
  await walkTo(bot, S.x + 6, S.y, o);
};
// 場面 6・7（声が もどる・しおさいの 港）
async function ending(bot, o) {
  const c = bot.s.char;
  await walkTo(bot, SHELL_POS12B[4].bubble.x, SHELL_POS12B[4].bubble.y, o);
  assert.equal(bot.s.map, C12B_MAP.sea, 'あわの わで 海の 上へ');
  await toReef(bot, o);
  assert.ok(c.flags[C12B.voice] && said(bot, '大陸の、王様たちだって'), '場面 6');
  await place(bot, C12B_MAP.sea, SEA_POS12B.townBack.x, SEA_POS12B.townBack.y, o, 'right');
  for (let x = SEA_POS12B.townBack.x + 1; x <= SEA_POS12B.town[0].x; x++) await step(bot, x, SEA_POS12B.town[0].y, o);
  assert.equal(bot.s.map, C12B_MAP.town);
  await step(bot, TOWN_POS12B.arrive.x + 1, TOWN_POS12B.arrive.y, o);
  assert.ok(c.flags[C12B.act2] && said(bot, 'からからに、かれていた'), '場面 7');
  assert.equal(c.objective, c12bAct2Objective(), '第3幕が 開くと「続き」の ない 文（第122回 A班）');
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C12B_MAP.town));
}

// ───── 1 ─────
test('幕が 開いた: 第1幕を クリアした 人の セーブ（古い 目標の 文）は ログインで「船で、大うずの帯へ向かおう」に なおる・前の 人は 変わらない・港の 店', async () => {
  assert.equal(PART4_C12B_OPEN, true);
  const world = fixedWorld(12201);
  const done = await addPlayer(world, 'ソラ', C12B_ACT0, [SKY_FLAG]);
  done.c.objective = C12A_OBJ.act1; // 幕を 開ける 前に 第1幕を クリアした 人の セーブ
  const mid = await addPlayer(world, 'ミナ', 'c12a_parts', [SKY_FLAG, 'c12a_wood', 'c12a_anchor', 'c12a_sail']);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, mid.c.objective], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12202), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  const A = await enter(done);
  assert.equal(A.c.objective, C12B_OBJ.go, '古い 文は なおる');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  // しおさいの 港の 店（B班の 品）
  assert.deepEqual(SHOPS.c12b_town_arms.items, [...C12B_PORT_ARMS]);
});

// ───── 2 ─────
test('通し（家族の 仲間 3人）: 船出 → 灯台 → 人魚の 岩場 → ポケット団 → 館（ヌルリと ニュルリ: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ ウズーラ → 声が もどる → しおさいの 港', async () => {
  const world = fixedWorld(12211);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  gear([c, ...bot.fam], 'eels');
  const r1 = await untilWin(bot, C12B_BATTLE.eels, C12B.eels, goEels(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r1.at(-1), 'win', `うつぼ ${r1}`);
  gear([c, ...bot.fam], 'uzura');
  const r2 = await untilWin(bot, C12B_BATTLE.uzura, C12B.uzura, goUzura(bot), { fought, sent });
  assert.equal(r2.at(-1), 'win', `ウズーラ ${r2}`);
  assert.ok(said(bot, 'こんな、子どもたちに'));
  await ending(bot, { fought, sent });
  console.log('# family3', JSON.stringify({ eels: r1, uzura: r2 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('ひとり（仲間なし）: 2つの 戦いとも 勝つまで（知って いる 動き）・名前の ない 船は「きずな号」', async () => {
  const world = fixedWorld(12221);
  const { bot, c } = await player(world, 'ソラ');
  delete c[SHIP_NAME_KEY];
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await place(bot, 'sea', KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y - 1, o, 'down');
  await step(bot, KAMOME_SCENE12B.x + 1, KAMOME_SCENE12B.y, o);
  assert.ok(said(bot, '「きずな号」の帆が'), '名前の ない 船は きずな号');
  for (const f of [C12B.keeper, C12B.necklace]) c.flags[f] = true;
  c.keyItems.push(C12B_NECKLACE_ITEM);
  const rs = {};
  gear([c], 'eels');
  rs.eels = await untilWin(bot, C12B_BATTLE.eels, C12B.eels, goEels(bot), { fought, max: 8 });
  assert.equal(rs.eels.at(-1), 'win', `eels ${rs.eels}`);
  gear([c], 'uzura');
  rs.uzura = await untilWin(bot, C12B_BATTLE.uzura, C12B.uzura, goUzura(bot), { fought, max: 8 });
  assert.equal(rs.uzura.at(-1), 'win', `uzura ${rs.uzura}`);
  await ending(bot, o);
  console.log('# solo', JSON.stringify(rs));
});
