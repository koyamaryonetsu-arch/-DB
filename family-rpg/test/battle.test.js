import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, fillTime } from '../public/js/shared/battle.js';
import { newCharacter, learnedAbilities, mpCost, changeJob, gainExp, computeStats, mahoukenOptions, fullHeal, oldComboUnlocks, jobPower, JOB_POWER } from '../public/js/shared/stats.js';
import { JOBS, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import { makeRng } from '../public/js/shared/rng.js';

function char(job, level = 5, jobLv = 5, id = job) {
  const c = newCharacter({ id, name: id, look: {}, job });
  c.level = level;
  c.jobs[job] = { lv: jobLv, b: jobBattlesForLevel(jobLv, JOBS[job].tier) };
  fullHeal(c);
  return c;
}

function run(b, ms, step = 50) {
  const out = [];
  for (let t = 0; t < ms && !b.over; t += step) out.push(...b.tick(step));
  return out;
}

test('素早さが 高いほど ゲージが はやく たまる（でも 差は 少しだけ）', () => {
  assert.ok(fillTime(60) < fillTime(20));
  assert.ok(fillTime(20) < fillTime(5));
  // 武闘家(はやい) と 戦士(おそい) の こうどう回数を くらべる（はやい ほうが すこし 多い。2倍には ならない）
  const fast = char('monk', 10, 1, 'はやい');
  const slow = char('warrior', 10, 1, 'おそい');
  const b = new Battle({
    rng: makeRng(1),
    allies: [{ char: fast, auto: true, kind: 'support' }, { char: slow, auto: true, kind: 'support' }],
    enemies: ['goldoon'], // HPが おおいので なかなか おわらない
    canFlee: false,
  });
  // ボスの こうげきで しなないように する
  b.enemies[0].atk = 0;
  b.enemies[0].actions = [{ w: 1, id: 'm_nothing' }];
  // すばやさ 45 と 15（3ばい）で くらべる
  b.allies.find((a) => a.name === 'はやい').agi = 45;
  b.allies.find((a) => a.name === 'おそい').agi = 15;
  // 第138回: 素早さだけを くらべる（武闘家の「打った後すぐに次の順番が来る」技が 回数に まざらない ように、2人とも ふつうの 攻撃だけ）。呼ばれた 手下に 倒されない ように HP も 多く
  for (const a of b.allies) { a.abilities = []; a.hp = a.maxHp = 1e6; }
  b.enemies[0].hp = b.enemies[0].maxHp = 1e7;
  const evs = run(b, 300000);
  const count = (id) => evs.filter((e) => e.t === 'act' && e.id === id).length;
  const monkId = b.allies.find((a) => a.name === 'はやい').id;
  const warId = b.allies.find((a) => a.name === 'おそい').id;
  assert.ok(count(monkId) > count(warId), `monk ${count(monkId)} warrior ${count(warId)}`);
  assert.ok(count(monkId) < count(warId) * 1.2, `monk ${count(monkId)} warrior ${count(warId)}`);
});

test('プレイヤーは ゲージが たまると コマンドを えらべる', () => {
  const me = char('warrior', 5, 3, 'me');
  const b = new Battle({ rng: makeRng(2), allies: [{ char: me, controller: 's1' }], enemies: ['pururin'] });
  b.enemies[0].actions = [{ w: 1, id: 'm_nothing' }];
  let evs = [];
  for (let i = 0; i < 400 && !evs.some((e) => e.t === 'ready'); i++) evs.push(...b.tick(50));
  const ready = evs.find((e) => e.t === 'ready');
  assert.ok(ready, 'ready event');
  // ほかの人の コマンドは うけつけない
  assert.equal(b.command(ready.id, { type: 'attack', target: b.enemies[0].id }, 'someone').ok, false);
  assert.equal(b.command(ready.id, { type: 'attack', target: b.enemies[0].id }, 's1').ok, true);
  evs = run(b, 5000);
  assert.ok(evs.some((e) => e.t === 'act' && e.id === ready.id));
});

test('ウェイトモードでは 選んでいる 間 時間が 止まる', () => {
  const me = char('warrior', 5, 3, 'me');
  const b = new Battle({ rng: makeRng(3), allies: [{ char: me, controller: 's1' }], enemies: ['pururin'], wait: true });
  for (let i = 0; i < 400 && !b.allies[0].ready; i++) b.tick(50);
  assert.ok(b.allies[0].ready);
  const t0 = b.time;
  run(b, 3000);
  assert.equal(b.time, t0);
});

// 第118回 R1（K5）: 転職の ペナルティは なくした（前は MP が 増えて 威力が 下がった）
test('転職しても まえの職業の 呪文は 同じ MP・同じ 威力（職業レベルの 威力は のこる）', () => {
  const c = char('mage', 5, 3, 'm');
  assert.equal(mpCost(c, 'mera'), 2);
  changeJob(c, 'warrior');
  assert.ok(learnedAbilities(c).includes('mera'), 'まえの呪文も 使える');
  assert.equal(mpCost(c, 'mera'), 2);
  // 魔法使いLv3 の 威力（+8%）だけ
  const jp = jobPower(c, 'mera');
  assert.equal(jp, 1 + JOB_POWER * 2);
  for (const j of ['priest', 'performer']) {
    changeJob(c, j);
    assert.equal(mpCost(c, 'mera'), 2, j);
    assert.equal(jobPower(c, 'mera'), jp, j);
  }
});

test('掛け合わせ技は 技を 覚えただけでは 覚えない（ひらめいた ものだけ）', () => {
  const c = char('monk', 5, 1, 'x');
  changeJob(c, 'priest');
  assert.ok(!learnedAbilities(c).includes('senka'), '覚えただけでは ひらめかない');
  assert.ok(oldComboUnlocks(c).includes('senka'), '昔の 決まりでは 閃華裂光拳');
  c.hirameki = ['senka'];
  assert.ok(learnedAbilities(c).includes('senka'), 'ひらめいた 技は 使える');
  const w = char('warrior', 5, 1, 'w');
  changeJob(w, 'mage');
  changeJob(w, 'warrior');
  w.hirameki = ['mahouken'];
  const opts = mahoukenOptions(w);
  assert.ok(opts.some((o) => o.name === 'メラ大地斬'));
});

test('魔法剣で 攻撃できる（魔法戦士 だけ。戦士の ままでは 使えない）', () => {
  const w = char('warrior', 8, 3, 'w');
  changeJob(w, 'mage');
  changeJob(w, 'warrior');
  w.hirameki = ['mahouken'];
  w.equip.weapon = 'bronze_sword';
  fullHeal(w);
  const b0 = new Battle({ rng: makeRng(4), allies: [{ char: w, controller: 's1' }], enemies: ['kobushi'] });
  for (let i = 0; i < 400 && !b0.allies[0].ready; i++) b0.tick(50);
  assert.equal(b0.command(b0.allies[0].id, { type: 'mahouken', spell: 'mera', skill: 'daichi', target: b0.enemies[0].id }, 's1').ok, false, '戦士の ままでは 使えない');
  // 戦士と 魔法使いを マスターして 魔法戦士に
  w.jobs.warrior = { lv: 10, b: 999 };
  w.jobs.mage = { lv: 10, b: 999 };
  assert.equal(changeJob(w, 'magic_knight').ok, true);
  fullHeal(w);
  const b = new Battle({ rng: makeRng(4), allies: [{ char: w, controller: 's1' }], enemies: ['kobushi'] });
  b.enemies[0].actions = [{ w: 1, id: 'm_nothing' }];
  for (let i = 0; i < 400 && !b.allies[0].ready; i++) b.tick(50);
  const r = b.command(b.allies[0].id, { type: 'mahouken', spell: 'mera', skill: 'daichi', target: b.enemies[0].id }, 's1');
  assert.equal(r.ok, true);
  const evs = run(b, 4000);
  const act = evs.find((e) => e.t === 'act' && e.name === 'メラ大地斬');
  assert.ok(act, 'メラ大地斬');
});

test('ボスの ためこみ（いきを 吸い込む）の あとは すぐに 大技が こない', () => {
  const party = ['warrior', 'priest', 'mage', 'monk'].map((j) => char(j, 11, 8, j));
  const b = new Battle({ rng: makeRng(5), allies: party.map((c) => ({ char: c, auto: true, kind: 'support' })), enemies: ['goldoon'], boss: true, canFlee: false });
  const boss = b.enemies[0];
  boss.actions = [{ w: 1, id: 'm_inhale' }];
  let inhaleAt = null;
  let avalancheAt = null;
  for (let t = 0; t < 60000 && !b.over; t += 50) {
    for (const e of b.tick(50)) {
      if (e.t === 'act' && e.id === boss.id && e.name === '息を吸い込む' && inhaleAt === null) inhaleAt = b.time;
      if (e.t === 'act' && e.id === boss.id && e.name === '岩なだれ' && avalancheAt === null) avalancheAt = b.time;
    }
    if (avalancheAt !== null) break;
  }
  assert.ok(inhaleAt !== null && avalancheAt !== null);
  assert.ok(avalancheAt - inhaleAt > 2000, `猶予 ${avalancheAt - inhaleAt}ms`);
});

// 第31回: きずなゲージ・きずな技は なくなった（ミナデインは 合体技。test/dual-r31.test.js）
test('きずな技（前の 版の ミナデインの コマンド）は もう 使えない', () => {
  const party = ['warrior', 'priest'].map((j) => char(j, 8, 5, j));
  const b = new Battle({
    rng: makeRng(6),
    allies: [{ char: party[0], controller: 's1' }, { char: party[1], auto: true, kind: 'support' }],
    enemies: ['goblin', 'goblin'],
    bond: 100,
  });
  for (const e of b.enemies) e.actions = [{ w: 1, id: 'm_nothing' }];
  for (let i = 0; i < 400 && !b.allies[0].ready; i++) b.tick(50);
  assert.equal(b.command(b.allies[0].id, { type: 'bond', target: b.enemies[0].id }, 's1').ok, false);
  assert.equal(b.command(b.allies[0].id, { type: 'bondJoin' }, 's1').ok, false);
  assert.equal(b.bond, undefined);
  assert.equal('bond' in b.snapshot(), false);
  assert.equal(b.command(b.allies[0].id, { type: 'attack', target: b.enemies[0].id }, 's1').ok, true, '普通に 続けられる');
});

test('しょうり・ぜんめつの けっか', () => {
  const strong = char('warrior', 20, 10, '強い');
  strong.equip.weapon = 'iron_sword';
  let b = new Battle({ rng: makeRng(7), allies: [{ char: strong, auto: true }], enemies: ['pururin'] });
  run(b, 20000);
  assert.equal(b.result.outcome, 'win');
  assert.deepEqual(b.result.killed, ['pururin']);
  const weak = char('mage', 1, 1, '弱い');
  b = new Battle({ rng: makeRng(8), allies: [{ char: weak, auto: true }], enemies: ['goldoon'], canFlee: false });
  run(b, 60000);
  assert.equal(b.result.outcome, 'lose');
});

test('レベルアップで 呪文を 覚える', () => {
  const c = newCharacter({ id: 'p', name: 'p', look: {}, job: 'priest' });
  const ups = gainExp(c, 100000);
  assert.ok(c.level > 10);
  assert.ok(ups.length > 5);
  const st = computeStats(c);
  assert.ok(st.maxHp > 60);
});

test('ねむると じゅんばんが とばされ、やがて めを さます', () => {
  const me = char('warrior', 5, 3, 'me');
  const b = new Battle({ rng: makeRng(9), allies: [{ char: me, auto: true }], enemies: ['pururin'] });
  b.allies[0].status.sleep = { turns: 2 };
  b.allies[0].atb = 99;
  b.enemies[0].actions = [{ w: 1, id: 'm_nothing' }];
  b.enemies[0].atk = 0;
  const evs = run(b, 20000);
  const lines = evs.filter((e) => e.t === 'act').flatMap((e) => e.lines);
  assert.ok(lines.some((l) => l.includes('ねむっている')));
  assert.ok(lines.some((l) => l.includes('目を覚ました')));
});
