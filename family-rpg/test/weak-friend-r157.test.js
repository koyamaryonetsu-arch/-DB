// 第157回: 仲間を つれて 行った 方が 負けやすく なる ことを なくす（public/js/shared/battle-count.js）
//   第3部からの ボスで、仲間が 1匹 いるだけで、ひとり・2人だけの 時の やさしい 表が 4人用に かわって いた
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { newMonsterCompanion, fullHeal } from '../public/js/shared/stats.js';
import { countedAllies, counted, actOf, skipRevive, solidPal, fullParty, SOLID, FULL_AVG } from '../public/js/shared/battle-count.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { CH9_IDS, LV9, ch9Allies } from '../tools/sim-ch9.mjs';
import { CH12_IDS, CH12_LV, registerCh12 } from '../tools/sim-ch12.mjs';
import { CH13_IDS, CH13_LV, registerCh13 } from '../tools/sim-ch13.mjs';
import { CH14_IDS, CH14_LV, registerCh14 } from '../tools/sim-ch14.mjs';

registerCh12(); registerCh13(); registerCh14();
const IDS = { ...CH9_IDS, ...CH12_IDS, ...CH13_IDS, ...CH14_IDS }, LV = { ...LV9, ...CH12_LV, ...CH13_LV, ...CH14_LV };
const BOSSES = Object.keys(IDS).filter((k) => LV[k] && FIXED_ENCOUNTERS[IDS[k]]);
const mon = (lv, i = 0) => { const c = newMonsterCompanion({ id: `w${i}`, name: 'てした', species: 'c14d_m_page', level: lv }); fullHeal(c); return { char: c, kind: 'monster', auto: true }; };
const men = (boss, n) => ch9Allies(boss, LV[boss], n === 1 ? 'solo' : `p${n}`, 'shop').map((x) => ({ char: structuredClone(x.char), kind: 'player', controller: x.char.id, auto: true }));
const groupOf = (boss) => FIXED_ENCOUNTERS[IDS[boss]].group.flatMap(([sp, n]) => Array(n).fill(sp));
const fight = (boss, allies) => new Battle({ rng: makeRng(5), boss: true, canFlee: false, allies, enemies: groupOf(boss) });
// 強い 仲間（人の 強さの まま）: いる 数だけが 同じ → 今までの 表
const strong = (boss, k) => Array.from({ length: k }, (_, i) => ({ char: { ...structuredClone(ch9Allies(boss, LV[boss], 'solo', 'shop')[0].char), id: `g${i}` }, kind: 'monster', auto: true }));
const power = (b) => b.enemies.map((e) => [e.species, e.maxHp, (e.dmgK || 1) * e.atk * (e.dmgRate || 1), e.speed || 1]);

// 今までの 数え方で 作る（強さを 見る 前の 形）: 味方の 強さを 見えなく する
const OLD = (f) => { const d = Object.getOwnPropertyDescriptor(Battle.prototype, 'allies'); Object.defineProperty(Battle.prototype, 'allies', { ...d, get() { return d.get.call(this).map((a) => Object.create(a, { maxHp: { value: NaN } })); } }); try { return f(); } finally { Object.defineProperty(Battle.prototype, 'allies', d); } };
const actMax = (b) => Math.max(...b.enemies.map((e) => parseInt(actOf(e.species) || 0, 10)));

test('仲間なしの 時より きびしく ならない（人1〜3人 × 仲間1〜3人・弱い 仲間も しっかりした 仲間も。4人 そろうまで）', () => {
  assert.ok(BOSSES.length >= 30, `${BOSSES.length}`);
  const kept = new Set();
  for (const boss of BOSSES) for (const n of [1, 2, 3]) {
    const alone = fight(boss, men(boss, n)), want = power(alone);
    if (actMax(alone) < 9) continue;
    for (const pals of [[mon(17)], [mon(17, 0), mon(17, 1)], strong(boss, 1), strong(boss, 2)]) {
      if (n + pals.length > 4 || n + (pals[0].char.id[0] === 'g' ? pals.length : 0) >= 4) continue;
      const b = fight(boss, [...men(boss, n), ...pals]);
      try { assert.deepEqual(power(b), want); } catch { kept.add(`${boss}${n}`); }
    }
  }
  // 仲間なしの 表の 方が きびしい 物の いる 幕だけ、今まで どおり
  for (const k of kept) assert.ok(/^(trio|trial|mu|tamagon|mold|colonel|algol|beast|pirate)\d$/.test(k), k);
  assert.ok(![...kept].some((k) => k.endsWith('1')), '1人の 時は どの ボスも 仲間なしと 同じ');
});

test('今までより きびしく なる 組み合わせは ない（HP × こうげき × 速さ）', () => {
  // 今まで … 仲間の 数だけで 表が きまる（強さの ない 味方と して 表を 引く ＝ countedAllies が さわらない）
  const old = (boss, n, k) => { const al = [...men(boss, n), ...Array.from({ length: k }, (_, i) => mon(17, i))]; return OLD(() => power(fight(boss, al))); };
  for (const boss of BOSSES) for (const n of [1, 2, 3]) for (const k of [1, 2, 3]) {
    if (n + k > 4) continue;
    const now = power(fight(boss, [...men(boss, n), ...Array.from({ length: k }, (_, i) => mon(17, i))])), was = old(boss, n, k);
    now.forEach((x, i) => assert.ok(x[1] * x[2] * x[3] <= was[i][1] * was[i][2] * was[i][3] * 1.001, `${boss} ${n}人＋${k} ${x[0]}`));
  }
});

test('4人 そろって いれば 今まで どおり（転職した 酒場の 3人・人3人＋しっかりした 仲間 など）・仲間なしも その まま', () => {
  for (const boss of ['rat', 'big', 'gabryu', 'queen']) {
    for (const [n, k] of [[1, 3], [2, 2], [3, 1]]) {
      const b = fight(boss, [...men(boss, n), ...strong(boss, k)]), al = b.allies, act = actOf(b.enemies[0].species);
      assert.ok(countedAllies(al, act) === al && counted(b, act) === b, `${boss} ${n}＋${k}`);
      assert.ok(!al.some((a) => skipRevive(b, a)));
    }
    const npc = fight(boss, ch9Allies(boss, LV[boss], 'k1npc', 'shop').map((x, i) => ({ char: structuredClone(x.char), kind: x.know ? 'player' : 'support', controller: x.know ? 'p' : null, auto: true })));
    assert.equal(npc.allies.filter((a) => a.kind === 'support').length, 3);
    assert.ok(counted(npc, '14a') === npc, `${boss}: 転職した 酒場の 3人`);
    const one = fight(boss, men(boss, 2));
    assert.ok(counted(one, '14a') === one, '仲間なし');
  }
  const p = { kind: 'player', maxHp: 100, dfn: 100 }, w = { kind: 'monster', maxHp: 1, dfn: 1 }, l2 = [p, w], l0 = [w];
  assert.ok(countedAllies(l0, '14a') === l0, '人が いない（テスト など）');
  for (const act of ['', '8', '8s']) assert.ok(countedAllies(l2, act) === l2, '第2部までは 見ない');
  assert.equal(countedAllies(l2, '9c').length, 1);
});

test('4人ぶんの 力の 線: 最大HP（★の 装備の 人と くらべても、転職した 酒場の 3人は 4人ぶん・初めの 職業の 3人は ちがう）', () => {
  const p = { kind: 'player', maxHp: 1000 }, w = (hp) => ({ kind: 'support', maxHp: hp });
  assert.ok(!solidPal(w(1000 * SOLID - 1), [p]) && solidPal(w(1000 * SOLID + 1), [p]));
  assert.ok(fullParty([p, w(460), w(600), w(600)]) && !fullParty([p, w(440), w(900), w(900)]) && !fullParty([p, w(500), w(500), w(500)]) && !fullParty([p, w(5000), w(5000)]));
  assert.ok(fullParty([p, p, p, w(1000 * FULL_AVG + 1)]) && !fullParty([p, p, p, w(1000 * FULL_AVG - 1)]));
  for (const boss of BOSSES) for (const kit of ['shop', undefined]) {
    const of = (name) => fight(boss, ch9Allies(boss, LV[boss], name, ...(kit ? [kit] : [])).map((x) => ({ char: structuredClone(x.char), kind: x.know ? 'player' : 'support', auto: true }))).allies;
    assert.ok(fullParty(of('k1npc')), `${boss} ${kit || '★'}: 転職した 3人`);
    assert.ok(!fullParty(of('k1tav')), `${boss} ${kit || '★'}: 初めの 職業の 3人`);
  }
});

test('自動の 人は、倒れた 弱い 仲間を 生き返らせ つづけない（倒れた 人・しっかりした 仲間は 生き返らせる）', () => {
  const b = fight('rat', [...men('rat', 2), mon(17)]);
  const [me, pal, m] = b.allies;
  m.alive = false; m.hp = 0;
  assert.ok(skipRevive(b, m) && !skipRevive(b, pal) && !skipRevive(b, me));
  let n = 0;
  for (let i = 0; i < 20; i++) if (decideAlly(b, pal)?.target === m.id) n++;
  assert.equal(n, 0);
  const c = fight('rat', [...men('rat', 1), ...strong('rat', 1)]);
  assert.ok(!skipRevive(c, c.allies[1]));
});
