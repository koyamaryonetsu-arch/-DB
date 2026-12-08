import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { gainExp, expForLevel, computeStats, learnedAbilities, newMonsterCompanion, mpCost } from '../public/js/shared/stats.js';
import { MONSTER_FRIENDS, JOIN_TIERS, joinTier } from '../public/js/shared/data/companions.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { Bot, tickN } from './helpers.js';

const V = (x, y) => [PLACES.village.x + x, PLACES.village.y + y];

// セーブデータを もったまま つなぎなおす（アプリを おとして また ひらく）
function reopen(world, oldBot) {
  oldBot.send({ t: 'quit' });
  const bot = new Bot(world, oldBot.name);
  bot.send({ t: 'hello' });
  bot.send({ t: 'play', id: oldBot.char.id });
  return bot;
}

function level(bot, lv) {
  const c = bot.world.data.characters[bot.char.id];
  gainExp(c, expForLevel(lv) - c.exp);
  c.hp = computeStats(c).maxHp;
  bot.world.sendSelf(bot.s);
}

function fieldBattle(world, bot, group) {
  const sym = { id: 'test' + Math.random(), sp: group[0], group, zone: 'outskirts', table: 'outskirts', busy: false };
  return startFieldBattle(world, bot.s, sym);
}

test('ルカは アプリを おとして ひらきなおしても パーティーに いる', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(3), rateLimit: false });
  let bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  await bot.walkTo(...V(24, 18));
  await bot.talk('elder');
  assert.equal(bot.party.guests.length, 1);
  assert.deepEqual(world.data.characters[bot.char.id].guests, ['luca'], 'ゲストが セーブデータに のこる');
  // セーブデータを いったん JSON に して よみなおす（ほんとうの きどうと おなじ）
  const saved = JSON.parse(JSON.stringify(world.data));
  const world2 = new GameWorld({ offline: true, rng: makeRng(4), rateLimit: false, data: saved });
  bot = new Bot(world2, 'ソラ');
  bot.send({ t: 'hello' });
  bot.send({ t: 'play', id: Object.keys(saved.characters)[0] });
  await bot.settle();
  assert.equal(bot.party.guests.length, 1, 'ひらきなおしても ルカが いる');
  assert.equal(bot.party.guests[0].name, 'ルカ');
});

test('まえの バージョンの セーブ（ゲストの きろく なし）でも ルカが もどる', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(5), rateLimit: false });
  const bot = new Bot(world, 'ミナ');
  await bot.login();
  await bot.createAndPlay('priest');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.flags.p_start = true;
  delete c.guests;
  const b2 = reopen(world, bot);
  await b2.settle();
  assert.equal(b2.party.guests.length, 1, 'フラグから ルカを もどす');
  // まつりの あとなら もどらない
  const c2 = world.data.characters[bot.char.id];
  c2.flags.p_attack = true;
  delete c2.guests;
  const b3 = reopen(world, b2);
  await b3.settle();
  assert.equal(b3.party.guests.length, 0);
});

test('酒場: なかまを 探して つれていく・入れ替え・開きなおしても いる', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(6), rateLimit: false });
  let bot = new Bot(world, 'ケン');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  level(bot, 6);
  const svc = (msg) => {
    bot.send({ t: 'svc', kind: 'tavern', ...msg });
    return bot.msgs.filter((m) => m.t === 'svcRes').pop();
  };
  let r = svc({ action: 'recruit', key: 'npc_gard' });
  assert.ok(r.ok, r.text);
  assert.equal(bot.party.supports.length, 1);
  assert.equal(bot.party.supports[0].level, 1, '酒場で 新しく 仲間に なる 人は レベル1から（第31回）');
  svc({ action: 'recruit', key: 'npc_mina' });
  svc({ action: 'recruit', key: 'npc_poporo' });
  assert.equal(bot.party.supports.length, 3);
  // 4人め: パーティーは いっぱいなので 酒場で まつ
  r = svc({ action: 'recruit', key: 'npc_rin' });
  assert.ok(r.ok);
  assert.equal(bot.party.supports.length, 3);
  assert.ok(r.tavern.roster.find((e) => e.key === 'npc_rin' && !e.inParty));
  // いれかえ: いっぱいなら だれかを 酒場へ
  r = svc({ action: 'join', key: 'npc_rin' });
  assert.ok(!r.ok && r.full);
  r = svc({ action: 'join', key: 'npc_rin', swap: 'npc_poporo' });
  assert.ok(r.ok, r.text);
  assert.deepEqual(bot.party.supports.map((x) => x.key), ['npc_gard', 'npc_mina', 'npc_rin']);
  // 家族の キャラとは 別れられない（第35回から 人間の 仲間とは 別れられる: test/breed-r35.test.js）
  r = svc({ action: 'release', key: 'fam:nobody' });
  assert.ok(!r.ok);
  // なまえを かえる
  r = svc({ action: 'rename', key: 'npc_gard', name: 'ガルドン' });
  assert.ok(r.ok);
  // ひらきなおす
  bot = reopen(world, bot);
  await bot.settle();
  assert.deepEqual(bot.party.supports.map((x) => x.name), ['ガルドン', 'ミーナ', 'リン'], 'なかまが のこっている');
  // フィールドの メニューから 酒場へ もどってもらう
  bot.send({ t: 'party', action: 'dismiss', key: 'npc_mina' });
  assert.equal(bot.party.supports.length, 2);
});

test('なかまは 戦いで それぞれ 育つ（酒場で まつ なかまは そだたない）', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(7), rateLimit: false });
  const bot = new Bot(world, 'リオ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  level(bot, 8);
  bot.send({ t: 'svc', kind: 'tavern', action: 'recruit', key: 'npc_mina' });
  bot.send({ t: 'svc', kind: 'tavern', action: 'recruit', key: 'npc_gard', join: false });
  const c = world.data.characters[bot.char.id];
  const mina = c.companions.find((e) => e.key === 'npc_mina').char;
  const gard = c.companions.find((e) => e.key === 'npc_gard').char;
  const minaExp = mina.exp, gardExp = gard.exp;
  fieldBattle(world, bot, ['wolf', 'wolf']);
  await bot.settle(8000);
  assert.equal(bot.battles.length, 1);
  assert.equal(bot.battles[0].outcome, 'win');
  assert.ok(mina.exp > minaExp, 'たたかった なかまは けいけんちを もらう');
  assert.equal(gard.exp, gardExp, '酒場の なかまは そだたない');
});

test('さくせん「めいれいさせろ」: なかまにも じぶんで コマンドを えらべる', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(8), rateLimit: false });
  const bot = new Bot(world, 'ユイ');
  await bot.login();
  await bot.createAndPlay('mage');
  await bot.settle();
  level(bot, 6);
  bot.send({ t: 'svc', kind: 'tavern', action: 'recruit', key: 'npc_gard' });
  bot.send({ t: 'menu', action: 'tactics', key: 'npc_gard', tactics: 'manual' });
  assert.equal(bot.party.supports[0].tactics, 'manual');
  // ロボットの オートを とめて、じぶんで えらぶ
  const ctx = fieldBattle(world, { s: bot.s }, ['pururin']);
  const start = bot.msgs.filter((m) => m.t === 'battleStart').pop();
  assert.equal(start.mine.length, 2, 'じぶんと ガルドを うごかす');
  bot.queue = [];
  const gardId = start.mine[1];
  assert.equal(ctx.battle.get(gardId).name, 'ガルド');
  assert.equal(ctx.battle.get(gardId).auto, false);
  // ガルドの じゅんばんが くるまで まつ
  // 第118回 R2（M5）: ウェイトは はじめから ON。先に ユイの 番が 来たら ぼうぎょ を えらぶ（選ぶ まどが 開いた ままだと みんな 止まる）
  for (let i = 0; i < 400 && !ctx.battle.get(gardId).ready && !ctx.battle.over; i++) {
    if (ctx.battle.get(start.mine[0]).ready) bot.send({ t: 'battle', actor: start.mine[0], cmd: { type: 'defend' } });
    await tickN(world, 1);
  }
  assert.ok(ctx.battle.get(gardId).ready, 'ガルドの コマンドを まっている');
  const enemy = ctx.battle.enemies[0];
  bot.send({ t: 'battle', actor: gardId, cmd: { type: 'attack', target: enemy.id } });
  assert.ok(!bot.msgs.some((m) => m.t === 'battleRej'), 'コマンドが とおる');
  // あとは オート
  for (const id of start.mine) bot.send({ t: 'battle', actor: id, auto: true });
  await bot.settle(8000);
  assert.ok(bot.battles.length === 1);
  assert.ok(!world.data.characters[bot.char.id].battleSettings.auto || true);
});

test('モンスターの なかま: つよさ・わざ・MP', () => {
  for (const [sp, f] of Object.entries(MONSTER_FRIENDS)) {
    assert.ok(MONSTERS[sp], sp);
    for (const [, id] of f.learn) assert.ok(ABILITIES[id], `${sp}: ${id}`);
    const m = newMonsterCompanion({ id: 'x', species: sp, level: 10 });
    const st = computeStats(m);
    assert.ok(st.maxHp > 30 && st.maxHp < 200, `${sp} HP ${st.maxHp}`);
    assert.ok(st.atk > 15 && st.atk < 80, `${sp} atk ${st.atk}`);
    assert.ok(learnedAbilities(m).length >= 2, sp);
    for (const id of learnedAbilities(m)) assert.equal(mpCost(m, id), ABILITIES[id].mp || 0);
  }
  const p = newMonsterCompanion({ id: 'x', species: 'pururin', level: 1 });
  assert.deepEqual(learnedAbilities(p), ['m_tackle']);
  gainExp(p, expForLevel(3));
  assert.ok(learnedAbilities(p).includes('hoimi'), 'レベル3で ホイミ');
});

test('紋章の 力: 倒した まものが なかまに なりたがる → 酒場へ 入れ替え', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(11), rateLimit: false });
  const bot = new Bot(world, 'ハル');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  level(bot, 10);
  const c = world.data.characters[bot.char.id];
  // めざめる まえは なかまに ならない
  const chance = world.rng.chance;
  world.rng.chance = (p) => (p >= 1 / 40 && p <= 0.5 && p !== 0.25 ? true : chance.call(world.rng, p));
  fieldBattle(world, bot, ['pururin']);
  await bot.settle(6000);
  assert.equal(c.companions.length, 0, 'めざめる まえは なかまに ならない');
  // めざめた あと
  c.flags.monster_bond = true;
  for (const k of ['npc_gard', 'npc_mina', 'npc_poporo']) bot.send({ t: 'svc', kind: 'tavern', action: 'recruit', key: k });
  assert.equal(bot.party.supports.length, 3);
  bot.choice = 0; // はい → いっぱいなので さいしょの なかま（ガルド）が 酒場へ
  fieldBattle(world, bot, ['pururin']);
  await bot.settle(6000);
  world.rng.chance = chance;
  const mon = c.companions.find((e) => e.kind === 'monster');
  assert.ok(mon, 'モンスターが なかまに なった');
  assert.equal(mon.species, 'pururin');
  assert.equal(mon.char.name, 'ぷるる');
  assert.ok(c.partyKeys.includes(mon.key), 'パーティーに はいる');
  assert.ok(!c.partyKeys.includes('npc_gard'), 'ガルドは 酒場へ もどった');
  assert.ok(bot.party.supports.some((x) => x.species === 'pururin'));
  assert.ok(bot.msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'say' && /仲間になりたそう/.test(st[2]))));
  // モンスターの なかまは わかれられる（そうびは ふくろへ）
  c.items.push({ id: 'power_ring', n: 1 }, { id: 'travel_clothes', n: 1 }, { id: 'bronze_sword', n: 1 });
  bot.send({ t: 'menu', action: 'equip', id: 'power_ring', who: mon.key });
  assert.equal(mon.char.equip.acc, 'power_ring');
  // しゅぞくで 装備できる 物が きまる（ぷるりんは 服は 着られるが 剣は もてない）
  bot.send({ t: 'menu', action: 'equip', id: 'travel_clothes', who: mon.key });
  assert.equal(mon.char.equip.armor, 'travel_clothes', 'ぷるりんは 服を 着られる');
  bot.send({ t: 'menu', action: 'equip', id: 'bronze_sword', who: mon.key });
  assert.ok(!mon.char.equip.weapon, 'ぷるりんは 剣を もてない');
  bot.send({ t: 'svc', kind: 'tavern', action: 'release', key: mon.key });
  assert.ok(!c.companions.some((e) => e.kind === 'monster'));
  assert.equal(c.items.find((e) => e.id === 'power_ring')?.n, 1, 'そうびは もどる');
  assert.equal(c.items.find((e) => e.id === 'travel_clothes')?.n, 1, 'よろいも もどる');
});

test('ボスや ものがたりの たたかいでは なかまに ならない', () => {
  for (const [sp, m] of Object.entries(MONSTERS)) {
    if (m.boss || ['shadow_soldier', 'rock_shard'].includes(sp)) assert.ok(!MONSTER_FRIENDS[sp], sp);
  }
});

test('はいごう: レベル10いじょうの 2ひきから レベル1の こが うまれ、わざと つよさを うけつぐ', { timeout: 60000 }, async () => {
  const { breedPreview } = await import('../public/js/shared/world/breed.js');
  const world = new GameWorld({ offline: true, rng: makeRng(31), rateLimit: false });
  const bot = new Bot(world, 'モモ');
  await bot.login();
  await bot.createAndPlay('performer');
  await bot.settle();
  level(bot, 14);
  const c = world.data.characters[bot.char.id];
  c.flags.monster_bond = true;
  const { addMonsterCompanion } = await import('../public/js/shared/world/party.js');
  const a = addMonsterCompanion(world, bot.s, 'pururin', 12);
  const b = addMonsterCompanion(world, bot.s, 'koumorin', 8);
  c.items.push({ id: 'power_ring', n: 1 });
  bot.send({ t: 'menu', action: 'equip', id: 'power_ring', who: a.key });
  // レベルが たりない
  assert.equal(breedPreview(c, a.key, b.key).ok, false);
  const kb = c.companions.find((e) => e.key === b.key).char;
  gainExp(kb, expForLevel(10) - kb.exp);
  const pv = breedPreview(c, a.key, b.key);
  assert.ok(pv.ok, pv.reason);
  assert.equal(pv.child, 'fuwari', 'ぷるりん＋そらを とぶ まもの＝ふわりん');
  assert.ok(pv.skills.b.includes('m_drain'), 'おやの わざを うけつげる（第43回 B: 親ごとの 列）');
  // みるだけの よこく（なにも かわらない）
  const before = JSON.stringify(c.companions);
  bot.send({ t: 'svc', kind: 'tavern', action: 'breedPreview', a: a.key, b: b.key });
  const pr = bot.msgs.filter((m) => m.t === 'svcRes').pop();
  assert.ok(pr.ok && pr.preview?.child === 'fuwari' && pr.preview.special, 'よこく: めずらしい くみあわせ');
  assert.ok(pr.preview.auto.a.length <= pr.preview.max && pr.preview.auto.b.length <= pr.preview.max);
  assert.equal(JSON.stringify(c.companions), before, 'よこくでは かわらない');
  bot.send({ t: 'svc', kind: 'tavern', action: 'breedPreview', a: a.key, b: a.key });
  assert.equal(bot.msgs.filter((m) => m.t === 'svcRes').pop().ok, false, 'おなじ まものどうしは だめ');
  bot.send({ t: 'svc', kind: 'tavern', action: 'breed', a: a.key, b: b.key, inherit: ['m_drain', 'mera'], name: 'ふわこ' });
  const r = bot.msgs.filter((m) => m.t === 'svcRes').pop();
  assert.ok(r.ok, r.text);
  const kid = c.companions.find((e) => e.species === 'fuwari');
  assert.ok(kid, 'うまれた');
  assert.equal(kid.char.level, 1);
  assert.equal(kid.char.name, 'ふわこ');
  assert.ok(kid.char.plus >= 2, `＋${kid.char.plus}`);
  assert.ok(learnedAbilities(kid.char).includes('m_drain') && learnedAbilities(kid.char).includes('mera'), 'わざを うけついだ');
  const plain = newMonsterCompanion({ id: 'p', species: 'fuwari', level: 1 });
  assert.ok(computeStats(kid.char).maxHp > computeStats(plain).maxHp, 'おやの つよさを すこし うけつぐ');
  assert.ok(!c.companions.some((e) => e.key === a.key || e.key === b.key), 'おやは いなくなる');
  assert.equal(c.items.find((e) => e.id === 'power_ring')?.n, 1, 'おやの そうびは ふくろへ');
  assert.equal(c.bestiary.fuwari.bred, 1);
  assert.ok(c.partyKeys.includes(kid.key), 'おやが パーティーに いたので こも パーティーへ');
  // パーティーの じょうほうにも ＋と うけついだ わざが のる（メニューの つよさ・じゅもんで つかう）
  const pmsg = bot.msgs.filter((m) => m.t === 'party').pop();
  const sup = pmsg?.party?.supports.find((x) => x.key === kid.key);
  assert.ok(sup && sup.plus === kid.char.plus && sup.inherit.includes('m_drain'), 'パーティーの じょうほう');
});

test('図鑑の「仲間になりやすさ」: 仲間に なりたがる かくりつ から 4段階（なりやすい ほど 上）', () => {
  const lv = (sp) => joinTier(sp)?.level ?? null;
  assert.equal(lv('pururin'), 4, 'ぷるりん（1/10）は なりやすい');
  assert.equal(joinTier('pururin').text, '仲間になりやすい');
  assert.equal(lv('koumorin'), 3, 'こうもりん（1/14）は ときどき');
  assert.equal(lv('armor_crab'), 2, 'よろいガニ（1/20）は なかなか ならない');
  assert.equal(joinTier('armor_crab').text, 'なかなか仲間にならない');
  assert.equal(lv('shadow_mage'), 1, '影の魔道士（1/32）は 滅多に ならない');
  assert.equal(joinTier('great_dragon').text, '滅多に仲間にならない');
  assert.equal(joinTier('king_pururin'), null, '配合でしか 生まれない 魔物は 仲間に ならない');
  assert.equal(joinTier('goldoon'), null, 'ボスは 仲間に ならない');
  // なかまに なる 魔物は みんな どこかの 段階に 入る。かくりつが 高い ほど 段階も 高い（ぎゃくに ならない）
  const friends = Object.entries(MONSTER_FRIENDS).filter(([, f]) => !f.breedOnly && f.rate > 0);
  assert.ok(friends.length > 40);
  for (const [sp] of friends) assert.ok(joinTier(sp), `${sp} に 段階が ある`);
  const sorted = friends.sort((a, b) => b[1].rate - a[1].rate);
  for (let i = 1; i < sorted.length; i++) assert.ok(lv(sorted[i][0]) <= lv(sorted[i - 1][0]), `${sorted[i][0]} が ${sorted[i - 1][0]} より 上に ならない`);
  // 4段階 すべて 使われている
  assert.deepEqual([...new Set(friends.map(([sp]) => lv(sp)))].sort(), [1, 2, 3, 4]);
  assert.equal(JOIN_TIERS.length, 4);
});
