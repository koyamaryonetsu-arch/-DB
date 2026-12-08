// 第118回 R1: 戦いの きまりを けずる（docs/plan-r118-trim.md の K5・K2・K9。「R1の 実装メモ」）
//  ・K5 転職の ペナルティを なくす: 覚えた 技は どの 職業でも 同じ 威力・同じ MP（同じ 系統・マスター・上級職・旅芸人の 例外も なし）
//  ・K2 技の Lv（Lv1〜5）を なくす: 画面に 出さない・じわじわ回復は 技なら いつも 4回・使った 回数の 記録は 残る
//  ・K9 ようかい化の「命令を 聞かない」を なくす: 強く なる 所は 残る・自分で 技を 選べる・オートの 人は オート
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as STATS from '../public/js/shared/stats.js';
import * as BA from '../public/js/shared/buff-acts.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { Battle, pub } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { skillPower } from '../public/js/shared/skill-power.js';
import { battleSkillText, skillCardInfo, skillPowerLine } from '../public/js/client/ui/skillinfo.js';
import { abilityDetail } from '../public/js/client/ui/info.js';
import { YOUKAI_AT } from '../public/js/shared/battle-r82a.js';
import { checkText } from '../tools/kanji-check.mjs';

const { newCharacter, gainExp, expForLevel, fullHeal, mpCost, jobPower, learnedAbilities, changeJob } = STATS;
const src = (p) => readFileSync(new URL(`../public/js/${p}`, import.meta.url), 'utf8');
const textOk = (s, what) => assert.deepEqual(checkText(s), [], `${what}: ${s}`);

function mk(job, lv = 40, masters = []) {
  const c = newCharacter({ id: 'p_' + job, name: 'ソラ', job: 'warrior' });
  gainExp(c, expForLevel(lv));
  for (const j of masters) c.jobs[j] = { lv: 10, b: 999 };
  c.job = job;
  c.jobs[job] = c.jobs[job] || { lv: 1, b: 0 };
  fullHeal(c);
  return c;
}

// ───────────── K5 転職の ペナルティ ─────────────
test('K5: ペナルティの きまりは ない（penaltyFor・旅芸人などの versatile）', () => {
  assert.equal(STATS.penaltyFor, undefined);
  for (const [id, j] of Object.entries(JOBS)) assert.equal(j.versatile, undefined, id);
  const s = src('shared/stats.js');
  assert.doesNotMatch(s, /basePenalty|mpMult|マスターしたので軽め/);
});

test('K5: 覚えた 技は どの 職業でも 同じ MP・同じ 威力（同じ 系統・ほかの 系統・上級職・旅芸人・マスター 前と 後）', () => {
  // 魔法使い・僧侶・武闘家・戦士・旅芸人を マスターした 人
  const masters = ['mage', 'priest', 'monk', 'warrior', 'performer'];
  const ids = ['mera', 'merami', 'hoimi', 'behoimi', 'seiken', 'daichi', 'baikiruto', 'sukuruto'].filter((id) => ABILITIES[id]);
  assert.ok(ids.length >= 6);
  for (const id of ids) {
    const home = mk(ABILITIES[id].job, 40, masters);
    for (const j of ['warrior', 'mage', 'priest', 'monk', 'performer', 'battlemaster', 'sage', 'hero']) {
      if (!JOBS[j]) continue;
      const c = mk(j, 40, masters);
      assert.ok(learnedAbilities(c).includes(id), `${j} ${id}`);
      assert.equal(mpCost(c, id), mpCost(home, id), `${j} の ${id} の MP`);
      assert.equal(jobPower(c, id), jobPower(home, id), `${j} の ${id} の 威力`);
      assert.equal(skillPower(id, c, { st: { mag: 100, heal: 100 } }).text, skillPower(id, home, { st: { mag: 100, heal: 100 } }).text, `${j} の ${id} の 目安`);
    }
  }
  // マスター 前（職業レベル 3）でも ペナルティは ない（職業レベルの 威力だけ）
  const c = mk('mage', 10);
  c.jobs.mage = { lv: 3, b: 0 };
  const mp0 = mpCost(c, 'mera');
  changeJob(c, 'warrior');
  assert.equal(mpCost(c, 'mera'), mp0);
  assert.equal(jobPower(c, 'mera'), 1 + STATS.JOB_POWER * 2);
});

test('K5: 戦いでも ほかの 職業の 呪文の ダメージは 本職と 同じ', () => {
  const run = (job) => {
    const c = mk(job, 40, ['mage']);
    c.equip = {};
    const b = new Battle({ rng: makeRng(3), allies: [{ char: c, kind: 'support', auto: true }], enemies: ['rockman'], canFlee: false });
    const me = b.allies[0], t = b.enemies[0];
    me.mag = 120;
    return { mp: mpCost(me.penChar, 'merami'), dmg: b.calcMagic(me, t, ABILITIES.merami.effect, STATS.jobPower(me.penChar, 'merami'), true).dmg };
  };
  assert.deepEqual(run('warrior'), run('mage'));
});

test('K5: 画面に「他」の しるし・⚠ペナルティ・本来× を 出さない', () => {
  for (const f of ['client/battle.js', 'client/ui/menu.js', 'client/ui/skillinfo.js', 'client/ui/info.js', 'shared/skill-power.js']) {
    const s = src(f);
    assert.doesNotMatch(s, /tag warn">他</, f);
    assert.doesNotMatch(s, /penaltyFor|penalized|転職ペナルティ:|本来×/, f);
  }
  const c = mk('warrior', 40, ['mage', 'priest']);
  for (const id of ['mera', 'hoimi']) {
    const t = battleSkillText(id, c);
    assert.doesNotMatch(t, /⚠|ペナルティ|の技：/, t);
    assert.equal(skillCardInfo(id, c).warn, '');
    assert.doesNotMatch(abilityDetail(id, c), /⚠|ペナルティ/);
    assert.doesNotMatch(abilityDetail(id, c, { brief: true }), /⚠|ペナルティ/);
    assert.doesNotMatch(skillPowerLine(id, c), /本来/);
  }
  // メニューの 下の 説明にも「他」の しるしの 説明は ない
  assert.doesNotMatch(src('client/ui/menu.js'), /他…今の職業|「他」は|威力が下がったり/);
  // 神殿の せつめい・旅芸人の せつめい
  assert.match(src('client/ui/services.js'), /他の職業で覚えた技も、同じ威力・同じMPで使える。/);
  assert.doesNotMatch(src('client/ui/services.js'), /MPが増えたり威力が下がる/);
  assert.doesNotMatch(JOBS.performer.desc, /他の職業の技/);
  textOk(JOBS.performer.desc, 'performer');
  textOk('他の職業で覚えた技も、同じ威力・同じMPで使える。', 'temple');
});

// ───────────── K2 技の Lv ─────────────
test('K2: 技の Lv は ない（buff-acts の きまり・戦いの slv・メニューの 技Lv）', () => {
  for (const k of ['skillLevel', 'skillLvOf', 'skillLvLeft', 'regenTimes', 'SKILL_LV_USES', 'SKILL_LV_MAX', 'REGEN_TIMES']) assert.equal(BA[k], undefined, k);
  assert.equal(BA.REGEN_SKILL, 4);
  assert.equal(BA.REGEN_BASE, 3);
  for (const f of ['client/battle.js', 'client/ui/menu.js', 'client/ui/skillinfo.js', 'shared/battle.js']) {
    const s = src(f);
    assert.doesNotMatch(s, /技Lv|skillLvMap|skillLevel|class="tag slv">Lv/, f);
  }
  const cook = { job: 'cook', jobs: { cook: { lv: 1 } }, skillUse: { ck_soup: 999 } };
  const t = battleSkillText('ck_soup', cook);
  assert.match(t, /回復・4回/);
  assert.doesNotMatch(t, /Lv\d/);
});

test('K2: じわじわ回復は 使った 回数に よらず 4回。道具・合体技・敵は 3回。使った 回数は 数える', () => {
  for (const n of [0, 5, 15, 30, 50, 999]) {
    const chars = ['cook', 'warrior'].map((j, i) => {
      const c = mk(j, 30, ['cook']);
      c.id = 'p' + i;
      c.skillUse = { ck_soup: n };
      return c;
    });
    const b = new Battle({ rng: makeRng(5), allies: chars.map((c, i) => ({ char: c, controller: 's' + i })), enemies: ['rockman'], canFlee: true });
    for (const e of b.enemies) { e.actions = [{ w: 1, id: 'm_nothing' }]; e.hp = e.maxHp = 99999; }
    const [p, w] = b.allies;
    p.mp = p.maxMp = 999;
    b.queue = [];
    b.enqueue(p, { type: 'ability', id: 'ck_soup', target: w.id });
    b.executeNext();
    assert.equal(w.regen?.left, 4, `使った 回数 ${n}`);
    assert.equal(p.use.ck_soup, n + 1, '使った 回数は ふえる');
    assert.equal(pub(p).slv, undefined);
    assert.equal(b.regenTimesOf(p, { ability: 'ck_soup', dual: { id: 'x' } }), 3, '合体技');
    assert.equal(b.regenTimesOf(b.enemies[0], { ability: 'ck_soup' }), 3, '敵');
    assert.equal(b.regenTimesOf(p, {}), 3, '道具');
  }
});

// ───────────── K9 ようかい化 ─────────────
function inu({ manual = true, auto = false } = {}) {
  const c = mk('hanyo_boy', 40, ['hanyo_boy']);
  c.equip.weapon = null;
  const b = new Battle({ rng: makeRng(9), allies: [{ char: c, controller: 's1', manual, auto }], enemies: ['rockman', 'rockman'], canFlee: true });
  for (const e of b.enemies) { e.actions = [{ w: 1, id: 'm_nothing' }]; e.hp = e.maxHp = 50000; }
  const me = b.allies[0];
  me.mp = me.maxMp = 999;
  me.hp = Math.floor(me.maxHp * YOUKAI_AT) - 1;
  return { b, me };
}
const until = (b, f) => { const evs = []; for (let i = 0; i < 1600 && !f(evs); i++) evs.push(...b.tick(50)); return evs; };

test('K9: 妖怪化しても 命令 できる（強く なる 所は 残る）', () => {
  const { b, me } = inu();
  const atk0 = me.atk;
  until(b, () => me.ready);
  assert.equal(me.ready, true, 'HP が 少なくても コマンドが 出る');
  assert.equal(b.command(me.id, { type: 'attack', target: b.enemies[0].id }, 's1').ok, true);
  const evs = until(b, (e) => e.some((x) => x.t === 'act' && x.id === me.id));
  const a0 = evs.find((x) => x.t === 'act' && x.id === me.id);
  assert.equal(a0.youkaiOn, me.id);
  assert.equal(me.youkai, true);
  assert.ok(me.atk > atk0, '攻撃力が 上がる');
  assert.equal(a0.name, '攻撃');
  for (const l of a0.lines) { assert.doesNotMatch(l, /命令|暴れている/); textOk(l, 'line'); }
  // 妖怪化の 間も つめで ない 技（身を 守る）を 選べる
  until(b, () => me.ready);
  assert.equal(me.ready, true, '妖怪化の 間も コマンドが 出る');
  assert.equal(b.command(me.id, { type: 'defend' }, 's1').ok, true);
  assert.equal(me.defending, true);
  assert.equal(pub(me).youkai, 1);
});

test('K9: オートの 人は 今までどおり オートで 動く', () => {
  const { b, me } = inu({ auto: true });
  const evs = until(b, (e) => e.filter((x) => x.t === 'act' && x.id === me.id).length >= 2);
  assert.ok(!evs.some((x) => x.t === 'ready' && x.id === me.id), 'オートには コマンドを 出さない');
  assert.ok(evs.filter((x) => x.t === 'act' && x.id === me.id).length >= 2);
  assert.equal(me.youkai, true);
});

test('K9: 命令を 聞かない しくみと 文は ない', () => {
  const r = src('shared/battle-r82a.js');
  assert.doesNotMatch(r, /export (const|function) youkai(Auto|Cmd)/);
  assert.doesNotMatch(r, /命令が聞こえない|血のままに暴れている/);
  assert.doesNotMatch(src('shared/battle.js'), /youkaiAuto|youkaiCmd/);
  assert.doesNotMatch(src('client/battle-r82a.js'), /命令が届かない/);
  for (const id of ['hanyo_boy', 'tessaiga_user', 'inuyasha', 'bakuryuha']) {
    assert.doesNotMatch(JOBS[id].desc, /命令/, id);
    textOk(JOBS[id].desc, id);
  }
  for (const id of ['bry_daiyou', 'r86a_kizuna']) if (ABILITIES[id]) assert.doesNotMatch(ABILITIES[id].desc, /命令/, id);
  for (const a of Object.values(ABILITIES)) if (a.effect?.type === 'daiyoukai' || a.effect?.type === 'r86aKizuna') {
    assert.doesNotMatch(a.desc, /命令/, a.name);
    textOk(a.desc, a.name);
  }
});
