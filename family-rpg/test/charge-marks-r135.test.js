// 第135回 F2: 力ため（ため2倍）の 文・画面への 知らせ・札の じゅんばん（docs/plan-r135-review.md の「F2 実装メモ」）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, pub } from '../public/js/shared/battle.js';
import { newCharacter, fullHeal } from '../public/js/shared/stats.js';
import { JOBS, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { makeRng } from '../public/js/shared/rng.js';
import { r88mResolve } from '../public/js/shared/battle-r88m.js';
import { r51bPerform } from '../public/js/shared/battle-r51b.js';
import { unitMarks, drawEnemyMarks } from '../public/js/client/battle-buffs.js';
import { battleSkillText } from '../public/js/client/ui/skillinfo.js';
import { checkText } from '../tools/kanji-check.mjs';

function char(job, name) {
  const c = newCharacter({ id: name, name, look: {}, job });
  c.level = 40;
  c.jobs[job] = { lv: 5, b: jobBattlesForLevel(5, JOBS[job].tier) };
  fullHeal(c);
  return c;
}
function setup({ jobs = ['monk'], seed = 3 } = {}) {
  const b = new Battle({ rng: makeRng(seed), allies: jobs.map((j, i) => ({ char: char(j, ['ユウ', 'ミナ'][i]), controller: `s${i}` })), enemies: ['goldoon'], canFlee: false });
  for (const e of b.enemies) e.actions = [{ w: 1, id: 'm_nothing' }];
  for (const a of b.combatants) { a.mp = a.maxMp = 999; a.hp = a.maxHp = 99999; }
  return b;
}
// 1回の 行動を ほんとうの 道（executeNext）で。知らせ（ev.upd は pub の 形）を そのまま 見る
function turn(b, c, cmd) {
  b.lock = 0;
  b.queue = [{ id: c.id, cmd, last: true }];
  b.executeNext();
  const ev = b.flush().filter((e) => e.t === 'act' && e.id === c.id).pop();
  assert.ok(ev, '行動の 知らせ');
  return ev;
}
const count = (ev, l) => ev.lines.filter((x) => x === l).length;
const used = (c) => `${c.name}は、ためた力を解き放った！`;
// わざと 外す・当てる（calcPhys の さいしょの 判定）
const miss = (b, who) => {
  const was = b.calcPhys;
  b.calcPhys = function (c, ...a) { return c === who && a[4] !== true ? { miss: true, dmg: 0 } : was.call(this, c, ...a); };
};

test('第135回 F2: 反撃で ためた 力を 使うと 文が 出る（敵・味方）・画面の 札も 消える', () => {
  for (const side of ['enemy', 'ally']) {
    const b = setup();
    const me = b.allies[0], e = b.enemies[0];
    const [by, on] = side === 'enemy' ? [e, me] : [me, e];
    b.rng.chance = (p) => p > 0.5; // いつも 当たる
    by.stance = { kind: 'counter', mult: 1.3, ignoreDef: 0 };
    by.charge = 2;
    const ev = turn(b, on, { type: 'attack', target: by.id });
    assert.equal(count(ev, `${by.name}の反撃！`), 1, ev.lines.join(' / '));
    assert.equal(count(ev, used(by)), 1, ev.lines.join(' / '));
    assert.ok(ev.lines.indexOf(used(by)) > ev.lines.indexOf(`${by.name}の反撃！`), '反撃！の あと');
    assert.equal(ev.upd.find((u) => u.id === by.id)?.chargeX, 0, '画面の 札が 消える');
  }
});

test('第135回 F2: 攻撃が 外れて 反撃された 時も、反撃した 人が 画面の 知らせに 入る（古い「ため」の 札が のこらない）', () => {
  const b = setup();
  const me = b.allies[0], e = b.enemies[0];
  b.rng.chance = (p) => p > 0.5;
  miss(b, me);
  e.stance = { kind: 'counter', mult: 1.3, ignoreDef: 0 };
  e.charge = 2;
  const ev = turn(b, me, { type: 'attack', target: e.id });
  assert.ok(ev.results.some((r) => r.id === e.id && r.miss), '攻撃は 外れた');
  assert.equal(count(ev, used(e)), 1, ev.lines.join(' / '));
  const u = ev.upd.find((x) => x.id === e.id);
  assert.ok(u, '反撃した 敵の 知らせ');
  assert.equal(u.chargeX, 0);
  assert.ok(!unitMarks(u).some((m) => m.cls === 'chg'));
});

test('第135回 F2: 攻撃した 人と 反撃した 人が どちらも ためて いた 時は、1人ずつ 文が 出る・反撃が 外れたら ためは のこる', () => {
  const b = setup();
  const me = b.allies[0], e = b.enemies[0];
  b.rng.chance = (p) => p > 0.5;
  me.charge = 2.5; e.charge = 2;
  e.stance = { kind: 'counter', mult: 1.3, ignoreDef: 0 };
  const ev = turn(b, me, { type: 'attack', target: e.id });
  assert.equal(count(ev, used(me)), 1, ev.lines.join(' / '));
  assert.equal(count(ev, used(e)), 1, ev.lines.join(' / '));
  const b2 = setup();
  const m2 = b2.allies[0], e2 = b2.enemies[0];
  b2.rng.chance = (p) => p > 0.5;
  miss(b2, e2);
  e2.charge = 2;
  e2.stance = { kind: 'counter', mult: 1.3, ignoreDef: 0 };
  const ev2 = turn(b2, m2, { type: 'attack', target: e2.id });
  assert.equal(count(ev2, used(e2)), 0, '外れたら 使わない');
  assert.equal(ev2.upd.find((u) => u.id === e2.id)?.chargeX, 2, '札も のこる');
});

test('第135回 F2: ほかの 反撃（天地魔闘の 手刀・名探てい王の 先読み）でも 文が 出る', () => {
  const b = setup();
  const me = b.allies[0], e = b.enemies[0];
  b.rng.chance = (p) => p > 0.5;
  me.charge = 2;
  const ev = { lines: [], upd: [], r88mPend: [{ by: me.id, on: e.id }] };
  r88mResolve(b, ev);
  assert.equal(count(ev, used(me)), 1, ev.lines.join(' / '));
  assert.equal(me.charge, 1);
  me.charge = 2;
  e.yomi = { by: me.id, mult: 2, chance: 1 };
  const ev2 = { lines: [], upd: [] };
  r51bPerform(b, e, { type: 'attack', target: me.id }, ev2);
  assert.equal(count(ev2, used(me)), 1, ev2.lines.join(' / '));
  assert.ok(ev2.upd.includes(me));
});

const chargesOf = (e) => (!e ? [] : e.type === 'charge' ? [e] : (e.parts || []).flatMap(chargesOf));
test('第135回 F2: ためない 技（界王拳 など mult 1）は「もうたまっている！」と 言わない。ためる 技は 文・札・説明の 数が 同じ', () => {
  let none = 0, some = 0;
  for (const [id, a] of Object.entries(ABILITIES)) {
    const ch = chargesOf(a.effect);
    if (!ch.length) continue;
    const mult = Math.max(...ch.map((x) => x.mult));
    const b = setup({ seed: 5 });
    const me = b.allies[0];
    const ev = { t: 'act', id: me.id, lines: [], upd: [], fx: null };
    b.applyAbility(me, a, { target: a.target === 'self' ? me.id : b.enemies[0].id }, ev, 1);
    const said = ev.lines.filter((l) => /次の一撃の力が[\d.]+倍になる！$/.test(l));
    assert.ok(!ev.lines.some((l) => l.includes('もうたまっている')), `${id}: ${ev.lines.join(' / ')}`);
    if (mult <= 1) {
      none++;
      assert.equal(said.length, 0, `${id}: ${ev.lines.join(' / ')}`);
      // もう ためて いる 時に 使っても 言わない・ためは のこる
      if (id !== 'hyb_hijin') {
        me.charge = 2;
        const ev2 = { t: 'act', id: me.id, lines: [], upd: [], fx: null };
        b.applyAbility(me, a, { target: me.id }, ev2, 1);
        assert.ok(!ev2.lines.some((l) => l.includes('もうたまっている')), `${id}: ${ev2.lines.join(' / ')}`);
        assert.equal(me.charge, 2);
      }
      continue;
    }
    some++;
    assert.equal(said.length, 1, `${id}: ${ev.lines.join(' / ')}`);
    assert.equal(said[0], `${me.name}の次の一撃の力が${mult}倍になる！`);
    assert.ok(unitMarks(pub(me)).some((m) => m.text === `ため${mult}倍`), `${id} の 札`);
    // 説明・技の 文に 数が あれば 同じ 数
    for (const m of `${a.desc || ''}${a.cast || ''}`.matchAll(/([\d.]+)倍/g)) assert.equal(Number(m[1]), mult, `${id}: ${a.desc}`);
    // 説明: 1回の 一撃だけに のる ことが わかる（運しだいの 中みの 技〈説明なし〉は もとの 技に 書く）
    const told = a.desc ? a : ABILITIES.ne_honki;
    assert.match(told.desc, /次の一撃の力が?を?[\d.]+倍/, `${id}: ${told.desc}`);
    assert.ok(told.desc.includes('（何回も当たる技や全体の技は、最初の1回だけ。呪文には効かない）'), `${id}: ${told.desc}`);
    assert.ok(battleSkillText(id, me.penChar).includes(`次の一撃の力が${mult}倍`) || !a.desc, `${id}: ${battleSkillText(id, me.penChar)}`);
    // もう 1回 … 今までどおり
    const ev3 = { t: 'act', id: me.id, lines: [], upd: [], fx: null };
    b.applyAbility(me, a, { target: me.id }, ev3, 1);
    if (a.effect.type === 'charge') assert.ok(ev3.lines.includes(`${me.name}の力は、もうたまっている！`), `${id}: ${ev3.lines.join(' / ')}`);
    for (const l of [...ev.lines, ...ev3.lines]) assert.deepEqual(checkText(l), [], l);
  }
  assert.ok(none >= 3 && some >= 12, `${none}・${some}`);
});

// 絵を かかない キャンバス（かいた 字だけ おぼえる）
function fakeCtx() {
  const texts = [];
  return { texts, save() {}, restore() {}, fillRect() {}, strokeRect() {}, measureText: (t) => ({ width: [...String(t)].reduce((n, c) => n + (c < '\x7f' ? 4 : 7), 0) }), fillText: (t) => texts.push(t) };
}
test('第135回 F2: 札が 多い 時も「前触れ」「ため」「反撃」が 先（「…」に かくれない）', () => {
  const foe = {
    side: 'enemy', alive: true, buffs: ['+atk2', '+def2', '+agi', '-mag'], buffLeft: { '+atk': 3, '+def': 3 }, regen: 4, r83aSeal: 2, r84bIkari: 2,
    chargeX: 2, telegraph: true, chant: null, stance: 'counter', barrierN: 120, yomiOn: true,
  };
  assert.deepEqual(unitMarks(foe).slice(0, 3).map((m) => m.text), ['前触れ', 'ため2倍', '反撃']);
  // ほかの 札の じゅんばんは そのまま・数も へらない
  const rest = unitMarks({ ...foe, chargeX: 0, telegraph: false, stance: null }).map((m) => m.text);
  assert.deepEqual(unitMarks(foe).slice(3).map((m) => m.text), rest);
  assert.ok(rest.length >= 6, rest.join(' '));
  // 敵の 足もと: 小さな 敵で 入りきらない 時も、のこるのは 大事な 札
  for (const [rows, w] of [[1, 46], [2, 46], [1, 20]]) {
    const x = fakeCtx();
    drawEnemyMarks(x, { x: 50, y: 40, w, h: 40 }, foe, 150, { rows });
    assert.equal(x.texts[0], '前触れ');
    assert.equal(x.texts[1], 'ため2倍');
    assert.equal(x.texts.at(-1), '…', 'のこりは「…」');
  }
  // 味方の まども ためが 先
  const me = { side: 'ally', alive: true, buffs: ['+atk', '+def'], buffLeft: {}, ki: 2, chargeX: 3 };
  assert.equal(unitMarks(me)[0].text, 'ため3倍');
});

test('第135回 F2: ためは 最初に 当たった 1回だけに のる（文と 説明の とおり。強さは かえて いない）', () => {
  for (const id of ['hf_hyakka', 'kiku_all']) {
    const hitsOf = (charge) => {
      const b = setup();
      const me = b.allies[0];
      Object.assign(b.rng, { chance: (p) => p > 0.5, float: (lo, hi) => (lo + hi) / 2 });
      me.charge = charge;
      const e2 = b.enemies[0];
      const ev = { t: 'act', id: me.id, lines: [], upd: [], fx: null };
      const a = id === 'kiku_all' ? { effect: { type: 'phys', mult: 1 }, target: 'enemies', name: 'x', kind: 'skill' } : ABILITIES[id];
      if (id === 'kiku_all') { b.combatants.push(Object.assign(Object.create(Object.getPrototypeOf(e2)), structuredClone({ ...e2, char: null, penChar: null }), { id: 'e99' })); }
      b.applyAbility(me, a, { target: e2.id }, ev, 1);
      return ev.results.filter((r) => r.dmg > 0).map((r) => r.dmg);
    };
    const n = hitsOf(1), c = hitsOf(3);
    assert.ok(n.length >= 2 && n.length === c.length, `${id}: ${n} / ${c}`);
    assert.ok(c[0] > n[0] * 2.5, `${id}: 1回目に のる ${n} / ${c}`);
    assert.deepEqual(c.slice(1), n.slice(1), `${id}: 2回目からは のらない`);
  }
});

test('第135回 F2: 止められる 前触れ … 呪文では ない 技（投球・シャッフル・まい・声）は「技」・札は「前触れ」。となえる 呪文は「呪文」', () => {
  const seen = { spell: [], skill: [] };
  for (const [id, a] of Object.entries(ABILITIES)) {
    if (a.effect?.type !== 'telegraph' || !a.effect.chant) continue;
    const b = setup();
    const e = b.enemies[0];
    const ev = { t: 'act', id: e.id, lines: [], upd: [], fx: null };
    b.applyAbility(e, a, { target: e.id }, ev, 1);
    const spell = ['m_anku_chant', 'mnu_ryu_uta'].includes(id); // となえる 呪文（よみがえりの呪文・星渡りの竜の 星を呼ぶ呪文）
    seen[spell ? 'spell' : 'skill'].push(id);
    assert.ok(ev.lines.includes(`（${e.name}に大きなダメージを与えれば、${spell ? '呪文' : '技'}を止められそうだ…！）`), `${id}: ${ev.lines.join(' / ')}`);
    assert.equal(ev.fx.chantSpell, spell);
    assert.equal(unitMarks(pub(e))[0].text, spell ? '呪文' : '前触れ', id);
    // 止めた 時の 文
    const ev2 = { t: 'act', id: 'x', lines: [], upd: [], fx: null };
    b.damage(b.allies[0], e, e.chant.need, ev2, { element: 'phys' });
    assert.ok(ev2.lines.includes(spell ? `${e.name}の呪文がとぎれた！` : `${e.name}の技が止まった！`), `${id}: ${ev2.lines.join(' / ')}`);
    assert.equal(ev2.chantSpell, spell);
    assert.equal(unitMarks(pub(e)).length, 0);
    for (const l of [...ev.lines, ...ev2.lines]) assert.deepEqual(checkText(l), [], l);
  }
  assert.equal(seen.spell.length, 2);
  assert.ok(seen.skill.includes('mjq_ball_windup') && seen.skill.includes('mjq_jest_shuffle_charge') && seen.skill.length >= 6);
});
