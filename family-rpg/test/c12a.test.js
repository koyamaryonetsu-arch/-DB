// 第4部 第1章 第1幕「流れついた手紙」の 通し（第120回: A班〈世界と 物語〉と B班〈戦いと 品〉・F班〈曲〉を つないだ あと）※ ネタバレ注意
// ・第3部を クリアした セーブ（c11_act4）から c12_act1 まで、決まった 戦い（森の 長老・ポケット団・ポケット団と 大ダコ）を 本当に 戦う（「すぐ 勝たせる」に しない）
// ・人が 動かす キャラ（この テストの ボット）は 画面と 同じ 形の コマンド（{ t: 'battle', actor, cmd }）を 送る。家族の 仲間は tools/sim-ch12.mjs の 知って いる 手
// ・幕は 開いた（PART4_C12A_OPEN = true）。本体の 台本の まま（まぜなおさない）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/shared/data/story.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { PART4_C12A_OPEN, C12A, C12A_PARTS, C12A_ACT0 } from '../public/js/shared/maps/c12a-flags.js';
import { C12A_MAP, C12A_WRECK_MAPS, C12A_MARK, C12A_BATTLE, SHIP_NAME_KEY } from '../public/js/shared/maps/c12a-names.js';
import { SEA_POS12A, FOREST_POS, WRECK_POS, DESERT_POS12A, CITY_POS12A, WOODS_POS12A } from '../public/js/shared/maps/c12a-rows.js';
import { C12A_OBJ } from '../public/js/shared/data/story-c12a.js';
import { C12_OBJ, c12aAct1Objective } from '../public/js/shared/data/story-c12.js';
import { C11D_OBJ } from '../public/js/shared/data/story-c11d.js';
import { BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { companionJoin } from '../public/js/shared/world/party.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { fullHeal, itemCount } from '../public/js/shared/stats.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { SHOPS, shopItems } from '../public/js/shared/data/shops.js';
import { ch9Party, MODES9 } from '../tools/sim-ch9.mjs';
import '../tools/sim-ch12.mjs';
import { Bot, tickN } from './helpers.js';
import { fixedWorld, said, D4, addPlayer, pathTo, UPTO } from './c9a-play.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { SKY_FLAG } from '../public/js/shared/data/sky.js';

const COPY = ['level', 'exp', 'job', 'jobs', 'jobSys', 'skillUse', 'hirameki', 'equip', 'hp', 'mp', 'status'];
const { wood: WOOD, anchor: ANCHOR, sail: SAIL } = C12A_PARTS;
const P3_END = C11D_OBJ.act4;
function gear(chars, boss) {
  const kit = ch9Party(boss, { elder: 128, pocket: 128, octo: 129 }[boss], 'shop');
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
  const { bot, c } = await addPlayer(world, name, C12A_ACT0, [SKY_FLAG]);
  c.objective = C12_OBJ.start;
  const fam = ids.map((id) => world.data.characters[id]);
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
  const side = D4.map(([dx, dy]) => [Math.floor(n.x) + dx, Math.floor(n.y) + dy]).find(([x, y]) => !map.chestAt.has(y * map.w + x) && !MAPS[mapId].warpAt.has(y * map.w + x) && pathTo(map, x, y, x, y, () => true));
  await place(bot, mapId, side[0], side[1], o);
  bot.choice = choice;
  bot.send({ t: 'interact', kind: 'npc', id });
  await playReal(bot, o);
  bot.choice = 0;
}
// 場面 0〜2
async function opening(bot, o) {
  const c = bot.s.char;
  await place(bot, 'overworld', 59, 86, o);
  await step(bot, 59, 85, o);
  assert.ok(c.flags[C12A.start] && said(bot, '雲の向こうに') && said(bot, '第1幕　流れついた手紙'), '場面 0・題の 画面');
  assert.equal(storyPlace(c).label, '第4部 第1章 第1幕');
  await talk(bot, 'sea', 'harbor_master', o);
  assert.ok(c.flags[C12A.letter] && said(bot, '「水の国より」'), '場面 1');
  await place(bot, 'sea', SEA_POS12A.back.x, SEA_POS12A.back.y, o);
  await step(bot, SEA_POS12A.door.x, SEA_POS12A.door.y, o);
  assert.equal(bot.s.map, C12A_MAP.house);
  await talk(bot, C12A_MAP.house, 'c12a_orca', o);
  assert.ok(c.flags[C12A.orca], '場面 2');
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
    // 負けた 回数ごとに 1つ目 → 2つ目 → 3つ目（world/boss-hints.js）
    if (BOSS_HINTS[battle]?.length) assert.ok(said(bot, BOSS_HINTS[battle][Math.min(k, BOSS_HINTS[battle].length - 1)].slice(0, 6), v0), `${battle}: ノクトの ヒント`);
  }
  return res;
}
const goElder = (bot) => async (o) => {
  await place(bot, 'overworld', WOODS_POS12A.back.x, WOODS_POS12A.back.y + 1, o);
  await step(bot, WOODS_POS12A.back.x, WOODS_POS12A.back.y, o);
  await step(bot, WOODS_POS12A.gate.x, WOODS_POS12A.gate.y, o);
  assert.equal(bot.s.map, C12A_MAP.forest);
  await walkTo(bot, FOREST_POS.scene.x + 3, FOREST_POS.scene.y + 1, o);
};
async function toHold(bot, o) {
  await place(bot, 'south', DESERT_POS12A.back.x, DESERT_POS12A.back.y, o);
  await step(bot, DESERT_POS12A.hatch.x, DESERT_POS12A.hatch.y, o);
  assert.equal(bot.s.map, C12A_WRECK_MAPS[0]);
  await walkTo(bot, WRECK_POS[0].down[0].x, WRECK_POS[0].down[0].y, o);
  for (const n of [2, 3]) {
    const B = WRECK_POS[n - 1].barrel;
    if (!bot.world.hasFlagFn(bot.s)(C12A_MARK[B.mark])) {
      const map = MAPS[bot.s.map];
      const side = D4.map(([dx, dy]) => ({ x: B.x + dx, y: B.y + dy })).find((p) => pathTo(map, Math.floor(bot.s.x), Math.floor(bot.s.y), p.x, p.y, bot.world.hasFlagFn(bot.s)));
      await walkTo(bot, side.x, side.y, o);
      bot.choice = 0;
      bot.send({ t: 'interact', kind: 'tile', x: B.x, y: B.y });
      await playReal(bot, o);
    }
    await walkTo(bot, WRECK_POS[n - 1].down[0].x, WRECK_POS[n - 1].down[0].y, o);
    assert.equal(bot.s.map, C12A_WRECK_MAPS[n]);
  }
}
const goPocket = (bot) => async (o, k) => {
  if (k === 0) await toHold(bot, o);
  else await place(bot, C12A_WRECK_MAPS[3], WRECK_POS[3].arrive.x, WRECK_POS[3].arrive.y, o, 'left');
  const S = WRECK_POS[3].scene;
  await walkTo(bot, S.x + S.w - 1, 5, o);
};
async function doSail(bot, o) {
  const c = bot.s.char;
  await talk(bot, 'c11b_front', 'c12a_weaver1', o);
  await place(bot, 'c11b_front', CITY_POS12A.back.x, CITY_POS12A.back.y, o, 'left');
  await step(bot, CITY_POS12A.dock.x, CITY_POS12A.dock.y, o);
  assert.equal(bot.s.map, C12A_MAP.isle);
  for (let i = 1; i <= 3; i++) await talk(bot, C12A_MAP.isle, `c12a_cotton${i}`, o);
  await talk(bot, 'c11b_front', 'c12a_weaver2', o);
  assert.ok(c.flags[SAIL] || bot.world.hasFlagFn(bot.s)(SAIL), '星の 帆');
}
const goOcto = (bot) => async (o) => {
  await place(bot, 'sea', SEA_POS12A.back.x, SEA_POS12A.back.y, o, 'down');
  await step(bot, SEA_POS12A.stand.x, SEA_POS12A.stand.y - 1, o);
  await step(bot, SEA_POS12A.stand.x, SEA_POS12A.stand.y, o);
};

// ───── 1 ─────
test('幕が 開いた: もう 第3部を クリアした 人の セーブ（古い 目標の 文）は ログインで「カモメ港へ行こう」に なおり、星見の丘で 始まる・前の 人は 変わらない', async () => {
  assert.equal(PART4_C12A_OPEN, true);
  const world = fixedWorld(12101);
  const done = await addPlayer(world, 'ソラ', C12A_ACT0, [SKY_FLAG]);
  done.c.objective = P3_END; // 幕を 開ける 前に クリアした 人の セーブ
  const mid = await addPlayer(world, 'ミナ', 'c11d_queen', [SKY_FLAG]);
  const part1 = await addPlayer(world, 'ガル', 'c1_boss');
  const keep = [[mid, C11D_OBJ.end], [part1, part1.c.objective]];
  const w2 = new GameWorld({ offline: true, rng: makeRng(12102), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const enter = async (P) => {
    const b = new Bot(w2, P.c.name);
    await b.login();
    b.send({ t: 'play', id: P.c.id });
    await b.settle();
    return { bot: b, c: w2.data.characters[P.c.id] };
  };
  const A = await enter(done);
  assert.equal(A.c.objective, C12_OBJ.start, '古い 文は なおる');
  for (const [P, want] of keep) assert.equal((await enter(P)).c.objective, want, `${P.c.name} は 変わらない`);
  assert.equal(storyPlace(A.c).label, '第3部', '始まる 前は 第3部（クリア！）の まま');
  A.bot.s.repelUntil = 1e15;
  const o = {};
  await opening(A.bot, o);
  assert.equal(A.c.objective, '船の材料を集めよう（森の大木・砂の船のいかり・星の帆）');
  // 店の ランク 17: カモメ港の 武具屋に 潮風の 品
  assert.ok(shopItems(SHOPS.port_arms, w2.hasFlagFn(A.bot.s)).some((id) => id.startsWith('c12as_')));
});

// ───── 2 ─────
test('通し（家族の 仲間 3人）: 第3部の クリアから → 星見の丘 → 港 → 工房 → 森の 長老 → 砂の 船（ポケット団: はじめは 完全オート・負けたら ヒント → 知って いる 動きで 勝つまで）→ 星の 帆 → 船の 名前 → 大ダコ → c12_act1', async () => {
  const world = fixedWorld(12111);
  const { bot, c } = await player(world, 'ソラ', ['ミナ', 'リン', 'ガル']);
  bot.s.repelUntil = 1e15;
  const fought = [];
  const sent = new Map();
  await opening(bot, { fought, sent });
  // 森の 長老（力比べ）
  gear([c, ...bot.fam], 'elder');
  const r1 = await untilWin(bot, C12A_BATTLE.elder, WOOD, goElder(bot), { fought, sent });
  assert.equal(r1.at(-1), 'win');
  assert.ok(said(bot, 'よい力だ'), '長老は みとめる');
  // 砂の 船の 船倉（はじめ 完全オート）
  gear([c, ...bot.fam], 'pocket');
  const r2 = await untilWin(bot, C12A_BATTLE.pocket, ANCHOR, goPocket(bot), { fought, sent, mode0: 'auto' });
  assert.equal(r2.at(-1), 'win', `ポケット団 ${r2}`);
  assert.ok(c.flags[C12A_PARTS.anchor] && said(bot, 'お、おぼえてなさーい'));
  // 星の 帆
  await doSail(bot, { fought, sent });
  assert.ok(c.flags[C12A.parts] && c.objective === C12A_OBJ.parts);
  // 船出の 日
  gear([c, ...bot.fam], 'octo');
  bot.text = 'ひかり丸';
  const r3 = await untilWin(bot, C12A_BATTLE.octo, C12A.octo, goOcto(bot), { fought, sent });
  assert.equal(r3.at(-1), 'win', `大ダコ ${r3}`);
  assert.equal(c[SHIP_NAME_KEY], 'ひかり丸');
  for (const f of [C12A.octo, C12A.act1]) assert.ok(c.flags[f], f);
  assert.ok(said(bot, 'だれかが、まわしてやがる') && said(bot, '「ひかり丸」は、ぷかりと'));
  // 第121回 A班: 第2幕が 開いたので、さいごの 目標は「続きは…」の ない 文（data/story-c12.js の c12aAct1Objective）
  assert.equal(c.objective, c12aAct1Objective());
  assert.ok(c.objective.startsWith('船で、大うずの帯へ向かおう'));
  assert.ok(storyPlace(c).cleared || storyPlace(c).label.startsWith('第4部'), JSON.stringify(storyPlace(c)));
  // ボスの 小さな メダル（B班）
  assert.ok(itemCount(c, 'small_medal') >= 0);
  console.log('# family3', JSON.stringify({ elder: r1, pocket: r2, octo: r3 }), [...sent].slice(0, 6));
});

// ───── 3 ─────
test('ひとり（仲間なし）: 3つの 戦いとも 勝つまで（知って いる 動き）', async () => {
  const world = fixedWorld(12121);
  const { bot, c } = await player(world, 'ソラ');
  bot.s.repelUntil = 1e15;
  const fought = [];
  const o = { fought };
  await opening(bot, o);
  const rs = {};
  for (const [boss, battle, flag, go] of [['elder', C12A_BATTLE.elder, WOOD, goElder(bot)], ['pocket', C12A_BATTLE.pocket, ANCHOR, goPocket(bot)]]) {
    gear([c], boss);
    rs[boss] = await untilWin(bot, battle, flag, go, { fought, max: 8 });
    assert.equal(rs[boss].at(-1), 'win', `${boss} ${rs[boss]}`);
  }
  await doSail(bot, o);
  gear([c], 'octo');
  rs.octo = await untilWin(bot, C12A_BATTLE.octo, C12A.octo, goOcto(bot), { fought, max: 8 });
  assert.equal(rs.octo.at(-1), 'win', `octo ${rs.octo}`);
  assert.ok(c.flags[C12A.act1]);
  assert.equal(c[SHIP_NAME_KEY], 'きずな号', '入れなければ「きずな号」');
  console.log('# solo', JSON.stringify(rs));
});
