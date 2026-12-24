// 第142回 E班: 魔物の 闘技場の 貸し出し装備（shared/monarena-gear.js）
//   本当の 装備・持ち物が 1文字も 変わらない・サーバーの たしかめ（持っていない・1つを 2ひきに・装備できない）・
//   ランク戦・家族の 登録チーム・その場の 対戦・とちゅうで 切れた 時・なくした 物・おまかせ・借りる・セーブ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ITEMS, SLOTS } from '../public/js/shared/data/items.js';
import { computeStats, canEquipMonster, expForLevel } from '../public/js/shared/stats.js';
import { addMonsterEntry } from '../public/js/shared/world/party.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { monArenaRecord, setMonArena, monRankInfo } from '../public/js/shared/data/monarena.js';
import { teamWear, gearLoan, gearLoanChoices, borrowPatch, autoGear } from '../public/js/shared/monarena-gear.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { Bot, tickN } from './helpers.js';

// ナイト 2ひき・オオカミ・コウモリ（あずかり中）と、いろいろな 所に 置いた 装備
async function player(world, name = 'ソラ') {
  const bot = new Bot(world, name);
  await bot.login('x');
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.flags.monster_bond = true;
  for (const sp of ['pururin_knight', 'pururin_knight', 'wolf', 'dark_bat']) addMonsterEntry(c, sp, 16);
  const [A, B, W, S] = c.companions;
  A.char.name = 'アオ';
  B.char.name = 'ビビ';
  c.partyKeys = [A.key, W.key];
  c.storage = [c.companions.pop()];
  c.equip.weapon = 'silver_sword'; // 自分が 装備している 物
  A.char.equip.weapon = 'iron_sword'; // 仲間が 装備している 物
  B.char.equip.armor = 'leather_armor';
  c.items = [{ id: 'bronze_sword', n: 1 }, { id: 'iron_sword+3', n: 1 }, { id: 'herb', n: 5 }, { id: 'wood_sword', n: 2 }];
  c.bank = { gold: 10, items: [{ id: 'storm_sword', n: 1 }, { id: 'herb', n: 3 }] };
  c.gold = 1000;
  bot.s.repelUntil = 1e15;
  return { bot, c, A, B, W, S };
}
const newWorld = (seed) => {
  const clock = { t: 1_800_000_000_000 };
  return { clock, world: new GameWorld({ offline: false, rng: makeRng(seed), checkPassword: () => true, rateLimit: false, now: () => clock.t }) };
};
const svc = (bot, msg, kind = 'monarena') => {
  const from = bot.msgs.length;
  bot.send({ t: 'svc', kind, ...msg });
  return bot.msgs.slice(from).filter((m) => m.t === 'svcRes').pop();
};
// 本当の 装備・持ち物（ぜんぶの 場所）
const belongings = (c) => JSON.stringify([c.items, c.keyItems, c.equip, c.gearFx, c.lookEquip, c.bank, [...c.companions, ...c.storage].map((e) => [e.key, e.char.equip, e.char.gearFx, e.char.items])]);

async function step(world, bots, n = 1) {
  for (let i = 0; i < n; i++) {
    for (const b of bots) b.flushQueue();
    await tickN(world, 1);
  }
  for (const b of bots) b.flushQueue();
}
// 戦いを さいごまで（how … 'win'・'lose'）。みかたの 装備（写し）を かえす
async function play(bot, how = 'win') {
  const seen = [];
  for (let i = 0; i < 20000; i++) {
    for (const x of bot.world.battles.values()) {
      if (x.battle.over || x.battle.pendingEnd || x.seen) continue;
      x.seen = true;
      seen.push({ allies: x.battle.allies.map((a) => ({ name: a.name, atk: a.atk, weapon: x.actorMap[a.id].char.equip.weapon })), enemies: x.battle.enemies.map((e) => ({ name: e.name, atk: e.atk, weaponId: e.weaponId })) });
      for (const e of how === 'win' ? x.battle.enemies : x.battle.allies) if (e.alive) x.battle.kill(e);
      x.battle.checkEnd();
    }
    await step(bot.world, [bot], 1);
    if (!bot.s.busy && !bot.queue.length && !bot.world.battles.size && !bot.s.monArenaGo) return seen;
  }
  throw new Error('終わらない');
}

test('前提: 使う 品と 装備できる 魔物', () => {
  for (const id of ['silver_sword', 'iron_sword', 'iron_sword+3', 'bronze_sword', 'wood_sword', 'storm_sword', 'leather_armor']) assert.ok(ITEMS[id], id);
  assert.ok(canEquipMonster('pururin_knight', 'silver_sword'));
  assert.ok(!canEquipMonster('wolf', 'silver_sword'));
});

test('貸し出し: ふくろ・自分・仲間・預かり所の 物を 選べて、闘技場の 強さだけ 変わる', async () => {
  const { world } = newWorld(1);
  const { bot, c, A, B } = await player(world);
  const b0 = belongings(c);
  const team = [A.key, B.key];
  const g = svc(bot, { action: 'gear', team });
  assert.equal(g.ok, true);
  const ids = gearLoanChoices(g.gear, B.key, 'weapon');
  assert.deepEqual(new Set(ids.map((x) => x.id)), new Set(['silver_sword', 'iron_sword', 'bronze_sword', 'iron_sword+3', 'wood_sword', 'storm_sword']));
  assert.equal(ids.find((x) => x.id === 'silver_sword').tag, 'ソラ', '自分が 装備している 物');
  assert.equal(ids.find((x) => x.id === 'storm_sword').tag, '預かり所');
  assert.equal(ids.find((x) => x.id === 'iron_sword').from, A.key, 'チームの アオが 使っている');
  assert.equal(ids.find((x) => x.id === 'wood_sword').n, 2);
  for (const id of ['silver_sword', 'storm_sword', 'iron_sword+3']) {
    const r = svc(bot, { action: 'setGear', team, gear: { [B.key]: { weapon: id } } });
    assert.equal(r.ok, true, r.text);
    const m = r.gear.mons[1];
    assert.equal(m.now.weapon, id);
    assert.equal(m.equip.weapon, null, 'いつもの 装備は そのまま');
    assert.equal(m.row.atk, computeStats({ ...B.char, equip: { ...B.char.equip, weapon: id } }).atk);
    assert.equal(svc(bot, { action: 'status' }).monsters.find((x) => x.key === B.key).atk, m.row.atk, '受付の 一覧の 強さも 同じ');
  }
  assert.equal(belongings(c), b0);
  // 外す・いつもの 装備に もどす
  assert.equal(svc(bot, { action: 'setGear', team, gear: { [B.key]: { armor: null } } }).gear.mons[1].now.armor, null);
  const back = svc(bot, { action: 'resetGear', team });
  assert.deepEqual(back.gear.mons.map((m) => m.now), back.gear.mons.map((m) => m.equip));
  assert.equal(c.monArena?.gear, undefined, '覚えも からに');
  assert.equal(belongings(c), b0);
});

test('サーバーの たしかめ: 持っていない・装備できない・部位ちがい・ほかの人の魔物・1つを 2ひきに は 通さない', async () => {
  const { world } = newWorld(2);
  const { bot, c, A, B, W } = await player(world);
  const other = await player(world, 'ユイ');
  other.c.companions[0].key = 'mX';
  const b0 = belongings(c);
  const team = [A.key, B.key, W.key];
  const bad = (gear, t = team) => {
    const r = svc(bot, { action: 'setGear', team: t, gear });
    assert.equal(r.ok, false, JSON.stringify(gear));
    assert.equal(c.monArena?.gear, undefined, JSON.stringify(gear));
  };
  bad({ [B.key]: { weapon: 'flame_sword' } }); // 持っていない
  bad({ [B.key]: { weapon: 'iron_sword+5' } }); // きたえた 回数が ちがう
  bad({ [W.key]: { weapon: 'silver_sword' } }); // オオカミは 剣を 持てない
  bad({ [B.key]: { armor: 'silver_sword' } }); // 部位ちがい
  bad({ [B.key]: { weapon: 'herb' } });
  bad({ [B.key]: { weapon: 'constructor' } });
  bad({ [B.key]: { pocket: 'silver_sword' } });
  bad({ [B.key]: { weapon: 12 } });
  bad({ mX: { weapon: 'silver_sword' } });
  bad({ mX: { weapon: 'silver_sword' } }, ['mX']);
  bad({ [A.key]: { weapon: 'silver_sword' }, [B.key]: { weapon: 'silver_sword' } }); // 1つを 2ひきに
  bad({ [B.key]: { weapon: 'iron_sword' } }); // アオが いつも 使っている（借りる ことを 言わずに）
  bad({}); bad(null); bad('x'); bad([1]);
  // 前に 貸した 物を、もう 1ぴきへ
  assert.equal(svc(bot, { action: 'setGear', team, gear: { [A.key]: { weapon: 'silver_sword' } } }).ok, true);
  assert.equal(svc(bot, { action: 'setGear', team, gear: { [B.key]: { weapon: 'silver_sword' } } }).ok, false);
  // 2つ ある 物は 2ひきまで
  assert.equal(svc(bot, { action: 'setGear', team, gear: { [A.key]: { weapon: 'wood_sword' }, [B.key]: { weapon: 'wood_sword' } } }).ok, true);
  assert.equal(belongings(c), b0);
  // セーブを いじって 2ひきに 同じ 1つを 覚えさせても、戦いでは 1ぴきだけ
  setMonArena(c, { gear: { [A.key]: { weapon: 'storm_sword' }, [B.key]: { weapon: 'storm_sword' } } });
  assert.equal(svc(bot, { action: 'rank', rank: 'F', team }).ok, true);
  const [f] = await play(bot, 'lose');
  assert.deepEqual(f.allies.map((a) => a.weapon), ['storm_sword', null, null]);
  assert.equal(belongings(c), b0);
});

test('借りる: チームの 魔物から。相手は 今の 物を 受けとる・もどすと 持ち主に 返る', async () => {
  const { world } = newWorld(3);
  const { bot, c, A, B } = await player(world);
  const b0 = belongings(c);
  const team = [A.key, B.key];
  let info = svc(bot, { action: 'setGear', team, gear: { [B.key]: { weapon: 'bronze_sword' } } }).gear;
  const x = borrowPatch(info, B.key, 'weapon', 'iron_sword', A.key);
  assert.equal(x.back, 'bronze_sword');
  let r = svc(bot, { action: 'setGear', team, gear: x.patch });
  assert.equal(r.ok, true, r.text);
  assert.deepEqual(r.gear.mons.map((m) => m.now.weapon), ['bronze_sword', 'iron_sword']);
  assert.equal(gearLoan(r.gear, 'iron_sword').usedFrom[B.key], 'アオ');
  // アオを いつもの 装備に → ビビは 返す
  r = svc(bot, { action: 'resetGear', team, keys: [A.key] });
  assert.equal(r.ok, true);
  assert.match(r.text, /返した/);
  assert.deepEqual(r.gear.mons.map((m) => m.now.weapon), ['iron_sword', null]);
  // アオが チームに いない 時に ビビが 借りる → アオと いっしょの チームでは、アオの いつもの 装備が 先
  assert.equal(svc(bot, { action: 'setGear', team: [B.key], gear: { [B.key]: { weapon: 'iron_sword' } } }).ok, true);
  r = svc(bot, { action: 'gear', team });
  assert.deepEqual(r.gear.mons.map((m) => m.now.weapon), ['iron_sword', null]);
  assert.match(r.text, /ほかの魔物が使う/);
  assert.equal(svc(bot, { action: 'gear', team: [B.key] }).gear.mons[0].now.weapon, 'iron_sword', '覚えは のこる');
  assert.equal(belongings(c), b0);
});

test('おまかせ: 持っている 数を こえない・前より 弱く ならない・サーバーが 通す', async () => {
  const { world } = newWorld(4);
  const { bot, c, A, B, W } = await player(world);
  const b0 = belongings(c);
  const team = [B.key, A.key, W.key];
  const info = svc(bot, { action: 'gear', team }).gear;
  const { patch, rows } = autoGear(info, team);
  assert.equal(patch[B.key].weapon, 'storm_sword', '先の 魔物から');
  assert.ok(rows.every((p) => p.after.atk + p.after.dfn >= p.before.atk + p.before.dfn));
  const r = svc(bot, { action: 'setGear', team, gear: patch });
  assert.equal(r.ok, true, r.text);
  assert.equal(autoGear(r.gear, team).rows.length, 0, 'もう 変わらない');
  // 1ぴきだけの おまかせは、ほかの 魔物の 物を 取らない
  const one = autoGear(r.gear, [A.key]);
  assert.equal(one.rows.length, 0);
  assert.equal(belongings(c), b0);
});

test('ランク戦: 着て 戦う・負けても 勝っても 本当の 装備と 持ち物は そのまま（勝った ごほうびだけ ふえる）・レベルが 上がっても 着たまま', async () => {
  const { world } = newWorld(5);
  const { bot, c, A, B } = await player(world);
  const b0 = belongings(c);
  const team = [A.key, B.key];
  svc(bot, { action: 'setGear', team, gear: { [A.key]: { weapon: 'silver_sword' }, [B.key]: { weapon: 'storm_sword' } } });
  assert.equal(svc(bot, { action: 'rank', rank: 'F', team }).ok, true);
  const lose = await play(bot, 'lose');
  assert.deepEqual(lose[0].allies.map((a) => a.weapon), ['silver_sword', 'storm_sword']);
  assert.equal(lose[0].allies[1].atk, computeStats({ ...B.char, equip: { ...B.char.equip, weapon: 'storm_sword' } }).atk);
  assert.equal(belongings(c), b0, '負けた 後');
  // 勝つ（1戦目で レベルが 上がる ように 経験値を つめておく）
  const lv = A.char.level;
  for (const e of [A, B]) e.char.exp = expForLevel(lv + 1) - 1;
  assert.equal(svc(bot, { action: 'rank', rank: 'F', team }).ok, true);
  const win = await play(bot, 'win');
  assert.equal(win.length, 3);
  assert.ok(win.every((f) => f.allies[0].weapon === 'silver_sword' && f.allies[1].weapon === 'storm_sword'), '3戦とも 着たまま');
  assert.ok(A.char.level > lv, 'レベルが 上がった');
  const after = JSON.parse(belongings(c)), before = JSON.parse(b0);
  assert.deepEqual(after.slice(1), before.slice(1), '勝った 後の 装備・預かり所');
  for (const [id, n] of monRankInfo('F').first.items) {
    const e = after[0].find((x) => x.id === id);
    e.n -= n;
  }
  assert.deepEqual(after[0].filter((x) => x.n > 0), before[0], 'ごほうびの ほかは そのまま');
  // 2回目（ごほうびは お金だけ）は 1文字も 変わらない
  const b1 = belongings(c);
  svc(bot, { action: 'rank', rank: 'F', team });
  await play(bot, 'win');
  assert.equal(belongings(c), b1);
});

test('とちゅうで 切れる・セーブして 読みなおす: 装備と 持ち物は そのまま', async () => {
  const { world, clock } = newWorld(6);
  const { bot, c, A, B } = await player(world);
  const b0 = belongings(c);
  const team = [A.key, B.key];
  svc(bot, { action: 'setGear', team, gear: { [A.key]: { weapon: null, armor: 'leather_armor' }, [B.key]: { weapon: 'silver_sword', armor: null } } });
  assert.equal(svc(bot, { action: 'rank', rank: 'F', team }).ok, true);
  for (let i = 0; i < 400 && !world.battles.size; i++) await step(world, [bot], 1);
  assert.equal(world.battles.size, 1, '戦いの とちゅう');
  await step(world, [bot], 20);
  assert.equal(belongings(c), b0, '戦いの とちゅう');
  // とちゅうの セーブ（サーバーが 止まった 時）
  const saved = repairChar(JSON.parse(JSON.stringify(c)), c.id);
  assert.equal(belongings(saved), b0, '読みなおした セーブ');
  assert.deepEqual(saved.monArena.gear, c.monArena.gear);
  // 切断
  world.disconnect(bot.s, bot.conn);
  clock.t += 3600_000;
  await tickN(world, 400);
  assert.equal(belongings(world.data.characters[c.id]), b0, '切れた 後');
});

test('登録チームと 家族の 対戦・その場の 対戦: 2人とも 貸し出し装備で 戦う・本当の 装備は そのまま', async () => {
  const { world } = newWorld(7);
  const P = await player(world, 'ソラ');
  const Q = await player(world, 'ユイ');
  const p0 = belongings(P.c), q0 = belongings(Q.c);
  svc(Q.bot, { action: 'setGear', team: [Q.B.key], gear: { [Q.B.key]: { weapon: 'storm_sword' } } });
  assert.equal(svc(Q.bot, { action: 'register', team: [Q.B.key] }).ok, true);
  assert.equal(Q.c.monArena.regSnap[0].equip.weapon, 'storm_sword');
  const lvAtk = computeStats({ ...Q.B.char, equip: { ...Q.B.char.equip, weapon: 'storm_sword' } }).atk;
  assert.equal(svc(P.bot, { action: 'family', charId: Q.c.id, team: [P.A.key] }).ok, true);
  const [f] = await play(P.bot, 'win');
  assert.equal(f.enemies[0].atk, lvAtk, '相手に 見える 強さ');
  assert.equal(f.enemies[0].weaponId, 'storm_sword');
  // 装備を 変えると 登録の 写しも 新しく
  svc(Q.bot, { action: 'setGear', team: [Q.B.key], gear: { [Q.B.key]: { weapon: 'silver_sword' } } });
  assert.equal(Q.c.monArena.regSnap[0].equip.weapon, 'silver_sword');
  // その場の 対戦
  svc(P.bot, { action: 'setGear', team: [P.A.key], gear: { [P.A.key]: { weapon: 'bronze_sword' } } });
  for (const x of [P, Q]) Object.assign(x.bot.s, { map: 'monarena', x: 13.5, y: 13.5 });
  assert.equal(svc(P.bot, { op: 'invite', sid: Q.bot.s.id }, 'monlive').ok, true);
  const id = Q.bot.msgs.filter((m) => m.t === 'monLive').pop().id;
  assert.equal(svc(Q.bot, { op: 'answer', id, ok: true }, 'monlive').ok, true);
  svc(P.bot, { op: 'team', id, team: [P.A.key] }, 'monlive');
  assert.equal(svc(Q.bot, { op: 'team', id, team: [Q.B.key] }, 'monlive').go, true);
  await step(world, [P.bot, Q.bot], 2);
  const ctx = [...world.battles.values()].find((x) => x.live);
  assert.equal(ctx.battle.allies[0].weaponId, 'bronze_sword');
  assert.equal(ctx.battle.enemies[0].weaponId, 'silver_sword');
  for (const e of ctx.battle.enemies) ctx.battle.kill(e);
  ctx.battle.checkEnd();
  for (let i = 0; i < 3000 && world.battles.size; i++) await step(world, [P.bot, Q.bot], 1);
  assert.equal(belongings(P.c), p0);
  assert.equal(belongings(Q.c), q0);
});

test('売った・なくした 物: その 部位だけ いつもの 装備に もどして 1回だけ 知らせる', async () => {
  const { world } = newWorld(8);
  const { bot, c, A, B } = await player(world);
  const team = [A.key, B.key];
  svc(bot, { action: 'setGear', team, gear: { [A.key]: { weapon: 'iron_sword+3', armor: 'leather_armor' }, [B.key]: { armor: null } } });
  c.items = c.items.filter((e) => e.id !== 'iron_sword+3');
  assert.equal(svc(bot, { action: 'status' }).monsters.find((m) => m.key === A.key).gearOn, true);
  let r = svc(bot, { action: 'gear', team });
  assert.match(r.text, new RegExp(ITEMS['iron_sword+3'].name.replace(/[+]/g, '\\+')));
  assert.equal(r.gear.mons[0].now.weapon, 'iron_sword', 'いつもの 装備');
  assert.equal(r.gear.mons[0].now.armor, 'leather_armor', 'ほかの 部位は そのまま');
  r = svc(bot, { action: 'gear', team });
  assert.equal(r.text, '');
  // 魔物が いなくなったら 覚えも きえる
  c.companions = c.companions.filter((e) => e !== B);
  svc(bot, { action: 'setGear', team: [A.key], gear: { [A.key]: { weapon: 'silver_sword' } } });
  assert.deepEqual(Object.keys(c.monArena.gear), [A.key]);
});

test('teamWear: でたらめな 覚えでも、着ている 数は 持っている 数を こえない・持っている 物から だけ', () => {
  const rng = makeRng(9);
  const ids = ['wood_sword', 'iron_sword', 'silver_sword', 'leather_armor', 'storm_sword', 'nothing', 'herb'];
  const pick = () => ids[Math.floor(rng.next() * ids.length)];
  for (let i = 0; i < 400; i++) {
    const team = ['a', 'b', 'c', 'd'].map((key) => ({ key, species: rng.next() < 0.8 ? 'pururin_knight' : 'wolf', equip: rng.next() < 0.5 ? { weapon: pick(), armor: pick() } : {} }));
    const book = { items: ids.filter(() => rng.next() < 0.6).map((id) => [id, Math.floor(rng.next() * 2), Math.floor(rng.next() * 2)]), worn: team.filter((m) => m.equip.weapon).map((m) => ({ key: m.key, name: m.key, eq: Object.fromEntries(Object.entries(m.equip).filter(([, id]) => SLOTS.includes(ITEMS[id]?.type))) })) };
    const gear = Object.fromEntries(team.filter(() => rng.next() < 0.8).map((m) => [m.key, { weapon: rng.next() < 0.2 ? null : pick(), ...(rng.next() < 0.5 ? { armor: pick() } : {}) }]));
    const have = {};
    for (const [id, a, b] of book.items) have[id] = (have[id] || 0) + a + b;
    for (const w of book.worn) for (const id of Object.values(w.eq)) have[id] = (have[id] || 0) + 1;
    const { now } = teamWear(book, team, gear);
    const used = {};
    for (const eq of Object.values(now)) for (const id of Object.values(eq)) if (id) used[id] = (used[id] || 0) + 1;
    for (const [id, n] of Object.entries(used)) assert.ok(n <= (have[id] || 0), `${id} ${n} > ${have[id]}`);
  }
});

test('セーブ: 昔の セーブ（ない）・こわれた 覚えも 読める', () => {
  const c = { id: 'x', name: 'ソラ', monArena: { team: ['m1'], gear: { m1: { weapon: 'iron_sword', armor: 5, foo: 'x', acc: null }, m2: 3, m3: {} } } };
  assert.deepEqual(monArenaRecord(c).gear, { m1: { weapon: 'iron_sword', acc: null } });
  assert.deepEqual(monArenaRecord({}).gear, {});
  setMonArena(c, { gear: {} });
  assert.equal(c.monArena.gear, undefined);
  assert.deepEqual(c.monArena.team, ['m1']);
});

test('文字: 使えない 漢字が ない', () => {
  for (const f of gameFiles().filter((x) => /monarena/.test(String(x)))) assert.deepEqual(checkFile(f), [], String(f));
});
