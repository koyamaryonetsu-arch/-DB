import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JOBS, ALL_JOBS, JOB_ORDER, ADVANCED_ORDER, SUPER_ORDER, JOB_MAX_LEVEL, jobBattlesForLevel, jobBases } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import {
  newCharacter, changeJob, jobUnlocked, gainJobBattles, jobTrainMult, migrateJobs, comboAllowed, mpCost, jobPower, learnedAbilities, fullHeal, gainExp, expForLevel,
} from '../public/js/shared/stats.js';
import { Battle } from '../public/js/shared/battle.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { makeRng } from '../public/js/shared/rng.js';
import { Bot } from './helpers.js';

const master = (c, ...jobs) => { for (const j of jobs) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 999 }; };

test('職業データ: 上級職は 基本職 2つ（新しい 職業は 1つの ものも）、わざは 全部 ある', () => {
  // 第29回: るろうに剣士（基本職）と 人斬りばっ刀さい（上級職）を 足した
  // 第33回: 手品師・れん金術師（基本職）と かいとう・魔法学校の生徒・国家れん金術師・美少女戦士（上級職）を 足した
  // 第43回: ももの姫（配管工。基本職）と おてんば姫（ひげおやじ。上級職）を 足した
  // 第51回 W: 気象予報士（基本職）と お天気キャスター（上級職）を 足した
  // 第64回: 名探てい（上級職）を 超級職に した
  // 第82回 A: 半ようの少年（基本職）と 鉄さいがの使い手（上級職）を 足した
  // 第82回 B班: サムライ小ぞう（基本職）と 雷神けんの剣士（上級職）を 足した
  // 第83回 B班: 小学校の先生（上級職。地方公務員＋小学生）を 足した
  // 第83回 A班: つりをする道士（基本職）と せん人界の道士（上級職）を 足した
  // 第84回 B班: 無差別格闘流の門下生（上級職。武闘家 ＋ 遊び人）を 足した
  // 第84回 A班: ふりょう（基本職）と れい界探てい（上級職）を 足した
  assert.equal(JOB_ORDER.length, 32);
  // 第85回 A班: 大食いの旅の魔道士（上級職。魔法使い ＋ 料理人）を 足した
  // 第84回 A班（れい界探てい）と 第85回 A班（大食いの旅の魔道士）を 合わせて 50
  assert.equal(ADVANCED_ORDER.length, 50); // 第64回: 名探ていは 超級職へ
  assert.ok(SUPER_ORDER.length >= 14);
  // はじめの 基本職 5つの くみあわせ 10とおりに 1つずつ 上級職
  const pairs = new Set(ADVANCED_ORDER.slice(0, 10).map((j) => JOBS[j].req.slice().sort().join('+')));
  assert.equal(pairs.size, 10);
  assert.deepEqual(JOBS.samurai.req, ['warrior', 'monk']);
  assert.deepEqual(JOBS.bucho.req, ['salaryman']);
  assert.deepEqual(JOBS.shacho.req, ['bucho']);
  assert.deepEqual(JOBS.major_leaguer.req, ['ballplayer']);
  assert.deepEqual(JOBS.nitoryu.req, ['major_leaguer']);
  assert.deepEqual(JOBS.shogun.req, ['samurai', 'ninja']);
  assert.deepEqual(JOBS.sword_master.req, ['samurai', 'paladin', 'magic_knight']);
  for (const id of ALL_JOBS) assert.ok(ALL_JOBS.indexOf(id) === ALL_JOBS.lastIndexOf(id), `${id} は 1つだけ`);
  for (const id of ALL_JOBS) {
    const j = JOBS[id];
    for (const [lv, a] of j.learn) {
      assert.ok(lv >= 1 && lv <= JOB_MAX_LEVEL, `${id} ${a} Lv${lv}`);
      assert.ok(ABILITIES[a], `${id}: ${a}`);
      assert.ok(ABILITIES[a].anim, `${a} anim`);
    }
    for (const r of j.req || []) assert.ok(JOBS[r], `${id} req ${r}`);
  }
  assert.ok(JOBS.dragon_knight && JOBS.archmage && JOBS.hero, '竜の騎士・大魔道士・勇者');
});

test('職業レベルは かった 戦いの かずで あがる（さいだい 10）', () => {
  const c = newCharacter({ id: 'a', name: 'a', job: 'warrior' });
  assert.equal(c.jobs.warrior.lv, 1);
  const ups = gainJobBattles(c, jobBattlesForLevel(2));
  assert.equal(c.jobs.warrior.lv, 2);
  assert.ok(ups[0].learned.includes('kabau'), 'Lv2で かばう');
  gainJobBattles(c, 999);
  assert.equal(c.jobs.warrior.lv, JOB_MAX_LEVEL);
  assert.equal(gainJobBattles(c, 5).length, 0, 'マスターした あとは あがらない');
});

test('ワンパンチで 終わった 戦いは しゅぎょうが 半分（ほかは まるごと 1回ぶん）', () => {
  assert.equal(jobTrainMult(true), 0.5, 'ワンパンチは 半分');
  assert.equal(jobTrainMult(false), 1, 'ほかは 1回ぶん');
  // 半分ずつでも たまって レベルが 上がる
  const c = newCharacter({ id: 'a', name: 'a', job: 'monk' });
  const lv0 = c.jobs.monk.lv;
  for (let i = 0; i < 2 * jobBattlesForLevel(lv0 + 1); i++) gainJobBattles(c, jobTrainMult(true));
  assert.ok(c.jobs.monk.lv > lv0);
});

test('基本職を 2つ マスターすると 上級職に なれる（どうぐは いらない）', () => {
  const c = newCharacter({ id: 'a', name: 'a', job: 'warrior' });
  assert.equal(jobUnlocked(c, 'battlemaster'), false);
  assert.equal(changeJob(c, 'battlemaster').locked, true);
  master(c, 'warrior');
  assert.equal(jobUnlocked(c, 'battlemaster'), false, '武闘家も ひつよう');
  // 武闘家を たたかいで マスターすると その ときに おしらせ
  changeJob(c, 'monk');
  const ups = gainJobBattles(c, 999);
  const last = ups[ups.length - 1];
  assert.equal(last.lv, JOB_MAX_LEVEL);
  assert.ok(last.unlocked.includes('battlemaster'), 'バトルマスターに なれるように なった');
  assert.equal(changeJob(c, 'battlemaster').ok, true);
  assert.deepEqual(jobBases('battlemaster'), ['warrior', 'monk']);
  // 超級職: 上級職を マスター
  assert.equal(jobUnlocked(c, 'dragon_knight'), false);
  master(c, 'battlemaster', 'magic_knight');
  assert.equal(jobUnlocked(c, 'dragon_knight'), true, '竜の騎士');
  assert.equal(jobUnlocked(c, 'hero'), false, '勇者は バトルマスター＋賢者＋パラディン');
  master(c, 'sage', 'paladin');
  assert.equal(jobUnlocked(c, 'hero'), true);
});

test('掛け合わせ技は もとの 職業を あわせもつ 上級職以上 だけ', () => {
  const c = newCharacter({ id: 'a', name: 'a', job: 'mage' });
  master(c, 'mage', 'priest', 'warrior');
  c.hirameki = ['medoro', 'kaen_senpu', 'mahouken'];
  assert.ok(learnedAbilities(c).includes('medoro'), 'ひらめいた メドロ');
  assert.equal(comboAllowed(c, 'medoro'), false, '魔法使いの ままでは 使えない');
  assert.equal(comboAllowed(c, 'kaen_senpu'), false);
  changeJob(c, 'sage');
  assert.equal(comboAllowed(c, 'medoro'), true, '賢者なら メドロ');
  assert.equal(comboAllowed(c, 'kaen_senpu'), true, '賢者なら 火炎旋風（ギラ＋バギ）');
  assert.equal(comboAllowed(c, 'mahouken'), false, '魔法剣は 戦士の 系統も ひつよう');
  changeJob(c, 'magic_knight');
  assert.equal(comboAllowed(c, 'mahouken'), true, '魔法戦士なら 魔法剣');
  assert.equal(comboAllowed(c, 'kaen_senpu'), false, '魔法戦士に 僧侶は ふくまれない');
  // たたかいでも ことわられる
  const m = newCharacter({ id: 'b', name: 'b', job: 'mage' });
  master(m, 'mage');
  fullHeal(m);
  const b = new Battle({ rng: makeRng(2), allies: [{ char: m, controller: 's1' }], enemies: ['pururin'] });
  for (let i = 0; i < 400 && !b.allies[0].ready; i++) b.tick(50);
  assert.equal(b.command(b.allies[0].id, { type: 'ability', id: 'medoro', target: b.enemies[0].id }, 's1').ok, false);
});

// 第118回 R1（K5）: 前は ほかの 系統の 技に ペナルティが あった。今は どの 技も 同じ MP・同じ 威力
test('上級職は もとの 基本職の わざも、ほかの 系統の わざも ペナルティなしで 使える', () => {
  const c = newCharacter({ id: 'a', name: 'a', job: 'warrior' });
  master(c, 'warrior', 'monk');
  master(c, 'mage');
  const mage = { ...c, job: 'mage' };
  changeJob(c, 'battlemaster');
  for (const id of ['daichi', 'seiken', 'mera']) {
    assert.equal(jobPower(c, id), 1 + 0.04 * 9, id);
    assert.ok(learnedAbilities(c).includes(id), id);
  }
  assert.equal(mpCost(c, 'mera'), mpCost(mage, 'mera'), 'メラ（ほかの 系統）も 魔法使いの 時と 同じ MP');
});

test('まえの バージョンの 職業レベル（1〜20）を 1〜10に なおす', () => {
  const c = newCharacter({ id: 'a', name: 'a', job: 'warrior' });
  c.jobs = { warrior: { lv: 20, exp: 5000 }, mage: { lv: 7, exp: 300 }, priest: { lv: 1, exp: 0 } };
  delete c.jobSys;
  migrateJobs(c);
  assert.deepEqual(Object.fromEntries(Object.entries(c.jobs).map(([k, v]) => [k, v.lv])), { warrior: 10, mage: 4, priest: 1 });
  assert.equal(c.jobs.mage.b, jobBattlesForLevel(4));
  migrateJobs(c);
  assert.equal(c.jobs.mage.lv, 4, '2かい なおしても かわらない');
});

test('ワールド: ログインしていない 家族の キャラも よみこみの ときに なおす', () => {
  const old = newCharacter({ id: 'fam1', name: 'パパ', job: 'mage' });
  old.jobs = { mage: { lv: 16, exp: 2000 } };
  delete old.jobSys;
  const world = new GameWorld({ offline: true, rng: makeRng(5), rateLimit: false, data: { characters: { fam1: old } } });
  assert.deepEqual(world.data.characters.fam1.jobs.mage, { lv: 8, b: jobBattlesForLevel(8) });
});

test('ワールド: かった 戦いで 職業レベルが 進む。ワンパンチで 終わると 半分（てきの レベルは 見ない）', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(21), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.guests = [];
  c.partyKeys = [];
  gainExp(c, expForLevel(40) - c.exp);
  fullHeal(c);
  // 1体ずつ 攻撃して 勝つ（Lv40 なので 1回の 攻撃で 1体 たおせる）
  const b0rng = world.rng;
  const fight = async (group) => {
    startFieldBattle(world, bot.s, { id: 't' + Math.random(), sp: group[0], group, zone: 'outskirts', table: 'outskirts', busy: false });
    const ctx = world.battles.get(bot.s.battleId);
    const b = ctx.battle;
    for (const e of b.enemies) e.actions = [{ w: 1, id: 'm_nothing' }];
    b.rng = { ...b.rng, chance: (p) => p > 0.9 || b0rng.chance(p) }; // 攻撃は かならず 当たる（10回に 1回 くらい 外れて 回数が ずれて いた）
    const me = b.allies.find((a) => a.controller === bot.s.id);
    for (let i = 0; i < 4000 && !b.over; i++) {
      if (me.ready && !me.queued) {
        const foe = b.enemies.find((e) => e.alive);
        if (foe) b.command(me.id, { type: 'attack', target: foe.id }, bot.s.id);
      }
      world.tick(50);
    }
    await bot.settle(8000);
    return { r: bot.battles[bot.battles.length - 1], acts: b.allyActs };
  };
  // Lv40 で ぷるりん（Lv1）でも、2回 こうどうした たたかいは まるごと 1回ぶん（前は レベルの ちがいで 半分）
  let b0 = c.jobs.warrior.b;
  let f = await fight(['pururin', 'pururin']);
  assert.equal(f.r.outcome, 'win');
  assert.equal(f.acts, 2);
  assert.equal(c.jobs.warrior.b, b0 + 1, '2回 こうどうした 戦いは 1回ぶん');
  assert.ok(!f.r.lines.some((l) => l.includes('半分しか進まなかった')));
  // ワンパンチ（1回めの 攻撃で おわった）は 半分
  b0 = c.jobs.warrior.b;
  f = await fight(['pururin']);
  assert.equal(f.r.outcome, 'win');
  assert.equal(f.acts, 1);
  assert.equal(c.jobs.warrior.b, b0 + 0.5, 'ワンパンチは 半分');
  assert.ok(f.r.lines.some((l) => l.includes('一撃で終わったので、職業の修行は半分')));
});

test('上級職・超級職・新しい 基本職の わざは 全部 戦いで 使える（エラーが でない）', () => {
  const ids = [...JOB_ORDER.slice(5), ...ADVANCED_ORDER, ...SUPER_ORDER];
  let used = 0;
  for (const jid of ids) {
    const c = newCharacter({ id: jid, name: jid, job: 'warrior' });
    // フルーツジッパーは 女性、アラシは 男性だけ
    if (JOBS[jid].body !== undefined) c.look.body = JOBS[jid].body;
    gainExp(c, expForLevel(40));
    for (const r of [...(JOBS[jid].req || [])]) master(c, r);
    for (const r of JOBS[jid].req || []) for (const rr of JOBS[r].req || []) master(c, rr);
    master(c, jid);
    assert.equal(changeJob(c, jid).ok, true, jid);
    const wcat = JOBS[jid].weapons.find((w) => w !== 'none');
    c.equip.weapon = { sword: 'iron_sword', axe: 'iron_axe', dagger: 'bronze_knife', spear: 'iron_spear', claw: 'iron_claw', staff: 'oak_staff', fan: 'feather_fan', whip: 'leather_whip', bat: 'wood_bat' }[wcat] || null;
    fullHeal(c);
    const mate = newCharacter({ id: 'mate', name: 'mate', job: 'priest' });
    gainExp(mate, expForLevel(30));
    fullHeal(mate);
    mate.hp = 0; // ザオリクなどの ため
    for (const [, aid] of JOBS[jid].learn) {
      const b = new Battle({ rng: makeRng(used + 1), allies: [{ char: c, controller: 's1' }, { char: mate, auto: true, kind: 'support' }], enemies: ['rockman', 'rockman', 'skeleton'], canFlee: false });
      for (const e of b.enemies) e.actions = [{ w: 1, id: 'm_nothing' }];
      for (let i = 0; i < 600 && !b.allies[0].ready; i++) b.tick(50);
      const a = ABILITIES[aid];
      // 第82回 A: つめの 技は 剣を もつと 使えない（武器で 戦い方が かわる。test/jobs-r82a.test.js で しらべる）
      if (a.weapon === 'fist' && wcat === 'sword') continue;
      const target = ['ally', 'deadAlly'].includes(a.target) ? (a.target === 'deadAlly' ? b.allies[1].id : b.allies[0].id) : b.enemies[0].id;
      // 第85回 A班: 大砲の 呪文（ドラグ・スレイブ）は 先に となえて おく（shared/battle-r85a.js。test/jobs-r85a.test.js で しらべる）
      if (a.effect.r85aBig) b.allies[0].r85aChant = { left: 3 };
      const r = b.command(b.allies[0].id, a.effect.type === 'mahouken' ? { type: 'mahouken', spell: 'mera', skill: 'daichi', target } : { type: 'ability', id: aid, target }, 's1');
      // フィールドだけの 呪文（ルーラ）は たたかいでは つかえない（コマンドにも 出ない）
      if (a.fieldOnly) {
        assert.equal(r.ok, false, `${jid}: ${aid} は 戦いでは 使えない`);
        continue;
      }
      assert.equal(r.ok, true, `${jid}: ${aid} ${r.reason || ''}`);
      const evs = [];
      for (let i = 0; i < 200 && !evs.some((e) => e.t === 'act' && e.id === b.allies[0].id); i++) evs.push(...b.tick(50));
      assert.ok(evs.some((e) => e.t === 'act' && e.id === b.allies[0].id), `${aid} が じっこう された`);
      used++;
    }
  }
  assert.ok(used >= 150, `使った わざ ${used}`);
});
