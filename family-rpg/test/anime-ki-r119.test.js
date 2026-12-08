// 第119回 R8: ためた 気が ドラゴンボールの 技 ぜんぶに 効く・気の 札／作品の しくみ（雷玉・れい丸・水と お湯）は その 作品の 職業の 時 だけ
//   （家族の 声 2026-12-08。docs/plan-r118-trim.md の「R8の 実装メモ」）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { KI_JOBS, KI_MAX, KI_RATE, KI_NOTE, kiBoosted, kiSkill, kiMult } from '../public/js/shared/data/ki-r119.js';
import { RIVAL_DOORS } from '../public/js/shared/data/rivals-r88.js';
import { JOB_MAX_LEVEL } from '../public/js/shared/data/jobs.js';
import { newCharacter, gainExp, expForLevel, fullHeal } from '../public/js/shared/stats.js';
import { Battle, pub } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { tamaSet } from '../public/js/shared/battle-r82b.js';
import { reiMax } from '../public/js/shared/battle-r84a.js';
import { formPct, formOf } from '../public/js/shared/battle-r84b.js';
import { kiMarks, kiText } from '../public/js/client/battle-ki.js';
import { r82bMarks } from '../public/js/client/battle-r82b.js';
import { r84aMarks } from '../public/js/client/battle-r84a.js';
import { r84bMarks } from '../public/js/client/battle-r84b.js';
import { unitMarks } from '../public/js/client/battle-buffs.js';
import { kiInfoLine, battleSkillText } from '../public/js/client/ui/skillinfo.js';
import { checkText } from '../tools/kanji-check.mjs';

const textOk = (s, what) => assert.deepEqual(checkText(s), [], `${what}: ${s}`);
const master = (c, ...jobs) => { for (const j of jobs) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 999 }; };
const SH = ['saiyan', 'super_saiyan', 'ss2', 'ss3', 'hero', 'loto_hero', 'super_hero'];

function setup(job, { seed = 1, chain = SH, enemies = ['rockman', 'rockman'] } = {}) {
  const c = newCharacter({ id: 'p0', name: 'ヒナ', job: 'warrior' });
  gainExp(c, expForLevel(60));
  master(c, ...chain);
  c.job = job;
  c.equip.weapon = null;
  fullHeal(c);
  const pal = newCharacter({ id: 'p1', name: 'ミナ', job: 'priest' });
  gainExp(pal, expForLevel(60));
  fullHeal(pal);
  const b = new Battle({ rng: makeRng(seed), allies: [{ char: c, controller: 's1' }, { char: pal, controller: 's2' }], enemies, canFlee: true });
  for (const e of b.enemies) { e.actions = [{ w: 1, id: 'm_nothing' }]; e.hp = e.maxHp = 500000; }
  for (const a of b.allies) a.mp = a.maxMp = 999;
  return { b, c, me: b.allies[0] };
}
const readyUp = (b, a) => { for (let i = 0; i < 1200 && !a.ready; i++) b.tick(50); return a.ready; };
const runUntilAct = (b, id) => {
  const evs = [];
  for (let i = 0; i < 400 && !evs.some((e) => e.t === 'act' && e.id === id); i++) evs.push(...b.tick(50));
  return evs.find((e) => e.t === 'act' && e.id === id);
};
function use(b, me, id, target) {
  assert.ok(readyUp(b, me), `${id}: 番が 来る`);
  const r = b.command(me.id, { type: 'ability', id, target: target ?? b.enemies[0].id }, 's1');
  assert.equal(r.ok, true, `${id} ${r.reason || ''}`);
  const act = runUntilAct(b, me.id);
  assert.ok(act, id);
  return act;
}
const dealt = (act) => (act.results || []).filter((r) => r.dmg > 0 && !String(r.id).startsWith('p')).reduce((s, r) => s + r.dmg, 0);

// ───────────── 気 ─────────────
test('第119回 R8 の 気: ドラゴンボールの 職業は 作品の しるし（回ろうの とびら）と 同じ・上限・倍率は かめはめデインと 同じ', () => {
  const door = RIVAL_DOORS.find((d) => d.work === 'dragonball');
  assert.deepEqual([...KI_JOBS].sort(), [...door.jobs].sort());
  assert.equal(KI_MAX, 3);
  const sig = ABILITIES.super_hero_sig.effect.parts.find((p) => p.ki);
  assert.equal(KI_RATE, sig.ki, 'かめはめデインの 倍率に そろえる');
  assert.equal(kiMult(3), 2.35);
  assert.equal(kiMult(9), 2.35, '上限まで');
  textOk(KI_NOTE, 'KI_NOTE');
});

test('第119回 R8 の 気: 効く 技 ＝ ドラゴンボールの 職業の 攻撃の 技 ぜんぶ（補助は 入らない）・説明は さいごの 1行の 前', () => {
  const ids = Object.keys(ABILITIES).filter((id) => kiBoosted(ABILITIES[id]));
  for (const id of ['sy_kidan', 'sy_kamehameha', 'sy_renzoku', 'sy_bigbang', 'sz_kame', 'sz_final', 'sz_kikouha', 's2_kame', 's2_final', 's3_kame', 's3_ryuuken', 's3_genki', 'hi_kienzan', 'hi_bigbang_kame', 'hi_juubai_kame']) {
    if (!ABILITIES[id]) continue;
    assert.ok(ids.includes(id), `${id} に 気が 効く`);
  }
  for (const id of ['sy_kiai', 'sy_bukuu', 'sy_taiyou', 'sz_aura', 'sz_ikari', 's3_aura', 'sh_ken', 'sh_ki']) {
    if (!ABILITIES[id]) continue;
    assert.ok(!ids.includes(id), `${id} は 気で 強く ならない`);
  }
  // 自分で 気を 持つ 技（かめはめデイン・雷光かめはめ斬り）は その まま（気で 強く なる 技には 入る）
  assert.ok(!kiBoosted(ABILITIES.super_hero_sig) && kiSkill(ABILITIES.super_hero_sig));
  assert.ok(ids.length >= 15, `${ids.length}こ`);
  for (const id of ids) {
    const a = ABILITIES[id];
    assert.ok(KI_JOBS.includes(a.job), id);
    assert.ok(a.desc.includes(KI_NOTE), `${id} の 説明: ${a.desc}`);
    if (a.idLine) assert.ok(a.desc.endsWith(`${KI_NOTE}${a.idLine}`), `${id}: 気の 文は 型・場面の 1行の 前`);
    textOk(a.desc, id);
  }
  textOk(ABILITIES.sh_ki.desc, 'sh_ki');
  assert.match(ABILITIES.sh_ki.desc, /ドラゴンボール/);
});

test('第119回 R8 の 気: ためた 気で かめはめ波が 強く なり、使うと 0 に もどる（補助・ほかの 作品の 技では へらない）', () => {
  let base = 0, up = 0;
  for (let seed = 1; seed <= 6; seed++) {
    for (const lv of [0, 2]) {
      const { b, me } = setup('super_hero', { seed });
      me.ki = lv;
      const act = use(b, me, 'sy_kamehameha');
      if (lv) {
        up += dealt(act);
        assert.equal(me.ki, 0, '使うと 0');
        assert.ok(act.lines.some((l) => l.includes('ためた気を、2だんかいぶん')), act.lines.join('/'));
      } else base += dealt(act);
    }
  }
  const r = up / base;
  assert.ok(Math.abs(r - kiMult(2)) < 0.02, `2だんかいで ${kiMult(2)}倍（${r.toFixed(3)}）`);
  // 気を ためる → 札・説明の 1行
  const { b, me } = setup('super_hero');
  assert.equal(pub(me).ki, 0, '気を ためる 技を 覚えて いる 人は 0 から');
  assert.deepEqual(kiMarks(pub(me)), [], '0 の 時は 札なし');
  use(b, me, 'sh_ki', me.id);
  use(b, me, 'sh_ki', me.id);
  assert.equal(me.ki, 2);
  const p = pub(me);
  assert.equal(p.ki, 2);
  assert.equal(p.pow.ki, 2);
  assert.deepEqual(kiMarks(p), [{ text: '気●●○', cls: 'ki' }]);
  assert.ok(unitMarks(p).some((m) => m.text === '気●●○'), 'バフの 札と 同じ 所');
  assert.equal(kiText(3), '気●●●');
  assert.equal(kiInfoLine(ABILITIES.sz_kame, { pow: p.pow }), '気：2／3（この技は気で強くなる）');
  assert.equal(kiInfoLine(ABILITIES.sh_ken, { pow: p.pow }), '', 'ほかの 作品の 技には 出さない');
  assert.ok(battleSkillText('s3_kame', { job: 'super_hero', jobs: {}, pow: p.pow }).includes('気：2／3'));
  textOk('気：2／3（この技は気で強くなる）', 'kiInfoLine');
  // 補助・ほかの 作品の 技では へらない
  use(b, me, 'sy_bukuu', me.id);
  use(b, me, 'sh_ken');
  assert.equal(me.ki, 2);
  // 2つの ダメージの 部分が ある 技（ビッグバンアタック）は さいしょの 部分で 使い切る
  const act = use(b, me, 'sy_bigbang');
  assert.equal(me.ki, 0);
  assert.equal(act.lines.filter((l) => l.includes('ためた気を')).length, 1);
  assert.equal(pub(me).ki, 0, '画面にも 0（前の 中みに かさねても のこらない）');
});

test('第119回 R8 の 気: 元気玉は 倍率に かける（集める HP・だれも HP 1 より 下に ならない 所は そのまま）', () => {
  let base = 0, up = 0;
  for (const lv of [0, 3]) {
    const { b, me } = setup('super_hero');
    me.ki = lv;
    const act = use(b, me, 's3_genki');
    if (lv) { up = dealt(act); assert.equal(me.ki, 0); } else base = dealt(act);
    for (const a of b.allies) assert.ok(a.hp >= 1);
  }
  assert.ok(Math.abs(up / base - kiMult(3)) < 0.03, `${(up / base).toFixed(3)}`);
});

test('第119回 R8 の 気: 気を ためる 技を 知らない 人は 気の 数を 出さない（説明の 1行も なし）・力ため の 札', () => {
  const { b, me } = setup('ss3', { chain: ['saiyan', 'super_saiyan', 'ss2', 'ss3'] });
  const p = pub(me);
  assert.equal(p.ki, null);
  assert.equal(p.pow.ki, null);
  assert.equal(kiInfoLine(ABILITIES.s3_kame, { pow: p.pow }), '');
  assert.equal(p.chargeX, 0);
  use(b, me, 'sy_kiai', me.id);
  assert.equal(pub(me).chargeX, 2);
  assert.ok(kiMarks(pub(me)).some((m) => m.text === 'ため2倍'));
  use(b, me, 'sy_kamehameha');
  assert.equal(pub(me).chargeX, 0, '使うと もどる');
});

// ───────────── 作品の しくみは その 作品の 職業の 時 だけ ─────────────
test('第119回 R8 の 雷玉: YAIBA を マスター して ほかの 職業に なると 玉の 札が 出ない（YAIBA の 職業では 出る）', () => {
  const chain = ['samurai_kid', 'raijin_sword', 'yaiba', 'ryujin_samurai'];
  const w = setup('warrior', { chain });
  assert.ok(w.me.abilities.includes('yb_tamagae'));
  assert.deepEqual(tamaSet(w.me), []);
  assert.equal(pub(w.me).tama, undefined);
  assert.deepEqual(r82bMarks(pub(w.me)), []);
  assert.ok(!unitMarks(pub(w.me)).some((m) => /玉$/.test(m.text)));
  const y = setup('yaiba', { chain });
  assert.equal(pub(y.me).tama, 'bolt');
  assert.deepEqual(r82bMarks(pub(y.me)).map((m) => m.text), ['雷玉']);
  // 竜神の剣士・天下無そうの剣ごう（きずな）も YAIBA の 系統
  assert.ok(tamaSet({ job: 'ryujin_kenshi', abilities: [] }).length > 0);
  assert.ok(tamaSet({ job: 'tenka_kengou', abilities: [] }).length > 0);
});

test('第119回 R8 の れい丸・水と お湯: ほかの 職業では いつもの 札を 出さない（れい丸は うった 時・姿は かぶった 時）', () => {
  const r = setup('warrior', { chain: ['furyo', 'reikai_tantei', 'yusuke'] });
  assert.equal(reiMax(r.me), 2, '2発は 技の 決まり なので 残す');
  assert.equal(pub(r.me).r84aRei.other, true);
  assert.deepEqual(r84aMarks(pub(r.me)), [], 'まんたんの 間は 札なし');
  use(r.b, r.me, 'rt_reigan');
  assert.deepEqual(r84aMarks(pub(r.me)).map((m) => m.text), ['霊丸1']);
  const y = setup('yusuke', { chain: ['furyo', 'reikai_tantei', 'yusuke'] });
  assert.ok(r84aMarks(pub(y.me)).length, '幽☆遊☆白書の 職業では はじめから 出る');

  const m = setup('warrior', { chain: ['musabetsu_student', 'ranma'] });
  assert.ok(m.me.abilities.includes('ms_mizu'));
  assert.equal(formPct(m.me), 0);
  assert.equal(formOf(m.me), null);
  assert.equal(pub(m.me).r84bForm, undefined);
  assert.deepEqual(r84bMarks(pub(m.me)), []);
  use(m.b, m.me, 'ms_mizu', m.me.id);
  assert.equal(formOf(m.me), 'mizu', 'かぶった あとは 水の 姿（15%）');
  assert.equal(formPct(m.me), 0.15);
  assert.equal(pub(m.me).r84bForm, 'mizu');
  const rm = setup('ranma', { chain: ['musabetsu_student', 'ranma'] });
  assert.equal(pub(rm.me).r84bForm, 'oyu', 'らんまの 職業では はじめから お湯');
});
