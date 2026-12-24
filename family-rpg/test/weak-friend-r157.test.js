// 第157回: まだ 弱い 仲間は、第3部からの ボスの 人数の 手かげんで 数えない（public/js/shared/battle-count.js）
//   Lv1 で 仲間に なった 魔物や、やとった ままの 酒場の 仲間が 1人 いるだけで、ひとり・2人だけの 手かげんが 消えて いた
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { newMonsterCompanion, fullHeal } from '../public/js/shared/stats.js';
import { weakPals, countedAllies, counted, actOf, skipRevive, WEAK_LINE } from '../public/js/shared/battle-count.js';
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

test('弱い 仲間だけなら、ボスの 強さは 仲間なしと 同じ（第4部は 1〜3人・第3部は 1人の 時）', () => {
  assert.ok(BOSSES.length >= 30, `${BOSSES.length}`);
  for (const boss of BOSSES) for (const n of [1, 2, 3]) {
    const b = fight(boss, [...men(boss, n), mon(17)]), act = Math.max(...b.enemies.map((e) => actOf(e.species)));
    if (act < 12 && n > 1) assert.deepEqual(power(b), power(fight(boss, [...men(boss, n), ...strong(boss, 1)])), `${boss} ${n}人: 今まで どおり`);
    else assert.deepEqual(power(b), power(fight(boss, men(boss, n))), `${boss} ${n}人`);
  }
});

test('今までより きびしく なる 組み合わせは ない（HP × こうげき × 速さ）', () => {
  for (const boss of BOSSES) for (const n of [1, 2, 3]) for (const k of [1, 2]) {
    if (n + k > 4) continue;
    const now = power(fight(boss, [...men(boss, n), ...Array.from({ length: k }, (_, i) => mon(17, i))])), old = power(fight(boss, [...men(boss, n), ...strong(boss, k)]));
    now.forEach((x, i) => assert.ok(x[1] * x[2] * x[3] <= old[i][1] * old[i][2] * old[i][3] * 1.001, `${boss} ${n}人＋${k} ${x[0]}`));
  }
});

test('しっかりした 仲間が 1人でも いれば、今まで どおり（何も かわらない）', () => {
  for (const boss of ['rat', 'big', 'gabryu']) {
    const b = fight(boss, [...men(boss, 1), ...strong(boss, 1), mon(17)]);
    const al = b.allies;
    assert.ok(countedAllies(al, 14) === al);
    assert.ok(counted(b, 14) === b);
    assert.ok(!b.allies.some((a) => skipRevive(b, a)));
  }
  const b = fight('rat', men('rat', 2));
  assert.ok(counted(b, 14) === b, '仲間なしは その まま');
  assert.equal(weakPals([{ kind: 'support', maxHp: 1, dfn: 1 }], 14), null, '人が いない（テスト など）');
  assert.equal(weakPals([{ kind: 'player', maxHp: 100, dfn: 100 }, { kind: 'monster', maxHp: 1, dfn: 1 }], 8), null, '第2部までは 見ない');
});

test('見分け方の 線: 最大HP × 守り', () => {
  const p = { kind: 'player', maxHp: 1000, dfn: 100 }, w = (d) => ({ kind: 'support', maxHp: 1000, dfn: d });
  assert.ok(weakPals([p, w(100 * WEAK_LINE - 1)], 14));
  assert.equal(weakPals([p, w(100 * WEAK_LINE + 1)], 14), null);
});

test('自動の 人は、倒れた 弱い 仲間を 生き返らせ つづけない（倒れた 人は 生き返らせる）', () => {
  const b = fight('rat', [...men('rat', 2), mon(17)]);
  const [me, pal, m] = b.allies;
  m.alive = false; m.hp = 0;
  assert.ok(skipRevive(b, m) && !skipRevive(b, pal) && !skipRevive(b, me));
  const revives = () => { let n = 0; for (let i = 0; i < 20; i++) { const a = decideAlly(b, pal); if (a?.target === m.id) n++; } return n; };
  assert.equal(revives(), 0);
});
