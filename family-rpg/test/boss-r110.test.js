// 第110回 T班: 第3部の ボス 25戦の 新しい 物さしと、第1部・第2部の 時代の 倍率（docs/plan-r110-power.md の「T班の 実装メモ」）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, dmgKFor } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { BOSS_R110, setBossR110 } from '../public/js/shared/data/boss-r110.js';
import { ERA_BOSS, ERA_FIELD, eraK, eraOn, isPart3 } from '../public/js/shared/data/era-r110.js';
import { CH9_IDS, LV9, ch9Party } from '../tools/sim-ch9.mjs';
import '../tools/sim-ch11.mjs';
import { BOSSES25 } from '../tools/sim-r110.mjs';

const groupOf = (boss) => FIXED_ENCOUNTERS[CH9_IDS[boss]].group.flatMap(([sp, n]) => Array(n).fill(sp));
// 物さしの 4人（超級職・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品）
function yardstick(boss) {
  const four = ch9Party(boss, LV9[boss], 'shop');
  return new Battle({ rng: makeRng(5), boss: true, canFlee: false, allies: four.map((c) => ({ char: c, kind: 'player', controller: 'sim', auto: true })), enemies: groupOf(boss) });
}

test('25戦: どの ボスにも 新しい 数（ダメージの 倍率 dmgK・HP・速さ）が かさなって いる', () => {
  assert.equal(BOSSES25.length, 25);
  for (const boss of BOSSES25) {
    const sps = [...new Set(groupOf(boss))];
    assert.ok(sps.every((sp) => BOSS_R110.mon[sp]?.dmgK), `${boss}: dmgK`);
    const b = yardstick(boss);
    for (const e of b.enemies) assert.ok(e.dmgK > 0 && e.dmgK < 1, `${boss} ${e.name}: dmgK ${e.dmgK}`);
  }
});

test('攻撃の 上限: 物さしの 4人に ふつうの 技 1回（会心・弱点 なし の 見こみ）は、単体 … いちばん HPの 少ない 人の 45% まで・全体 … 1人 30% まで', () => {
  const over = [];
  for (const boss of BOSSES25) {
    const b = yardstick(boss);
    const minHp = Math.min(...b.allies.map((a) => a.maxHp));
    for (const e of b.enemies) {
      const k = (e.dmgRate > 0 ? e.dmgRate : 1) * (e.dmgK > 0 ? e.dmgK : 1);
      for (const x of e.actions) {
        const ab = x.id === 'attack' ? { target: 'enemy', effect: { type: 'phys', mult: 1 } } : ABILITIES[x.id];
        const eff = ab?.effect?.type === 'multi' ? ab.effect.parts[0] : ab?.effect;
        if (!eff || !['phys', 'magic'].includes(eff.type)) continue;
        const est = (t) => (eff.type === 'phys' ? b.calcPhys(e, t, eff, 1, eff.element || 'phys', true).dmg * (eff.random ? 1 : eff.hits || 1) : b.calcMagic(e, t, eff, 1, true).dmg) * k;
        if (ab.target === 'enemies') {
          const worst = Math.max(...b.allies.map((t) => est(t) / t.maxHp));
          if (worst > 0.3 * 1.05) over.push(`${boss} ${e.name} ${x.id} 全体 ${Math.round(worst * 100)}%`);
        } else if (ab.target === 'enemy') {
          const worst = Math.max(...b.allies.map((t) => est(t))) / minHp;
          if (worst > 0.45 * 1.05) over.push(`${boss} ${e.name} ${x.id} 単体 ${Math.round(worst * 100)}%`);
        }
      }
    }
  }
  assert.deepEqual(over, []);
});

test('人数で かわる ダメージの 倍率（dmgKFor）: ひとり → solo・仲間なしの 2人・3人 → bare・ほかは 家族の キャラの 数（few）。ゲストは 数えない', () => {
  const d = { k: 0.5, few: [0.1, 0.2, 0.3, 0.4, 0.6], bare: [0.7, 0.8], solo: 0.9 };
  const al = (...kinds) => kinds.map((kind) => ({ kind }));
  assert.equal(dmgKFor(d, al('player')), 0.45);
  assert.equal(dmgKFor(d, al('player', 'guest')), 0.45, 'ゲストは 数えない');
  assert.equal(dmgKFor(d, al('player', 'player')), 0.35);
  assert.equal(dmgKFor(d, al('player', 'player', 'player')), 0.4);
  assert.equal(dmgKFor(d, al('player', 'support', 'support', 'support')), 0.05, '1人＋仲間');
  assert.equal(dmgKFor(d, al('player', 'player', 'player', 'player')), 0.2);
  assert.equal(dmgKFor(d, al('support', 'support', 'support', 'support')), 0.2, '家族の キャラが いない（テスト）は 4人');
  assert.equal(dmgKFor({ solo: 0.5 }, al('player', 'player', 'player', 'player')), 1, '表に ない 時は 1');
});

test('もとの 数に もどせる（setBossR110 … 前の しくみを ためす テストの withOld が 使う）', () => {
  const q = MONSTERS.c11d_queen;
  const now = { hp: q.hp, speed: q.speed, dmgK: q.dmgK, strike: ABILITIES.m11q_strike.effect.mult };
  setBossR110(false, MONSTERS, ABILITIES);
  try {
    assert.equal(q.hp, 52000);
    assert.equal(q.speed, 1.3);
    assert.equal(q.dmgK, undefined);
    assert.equal(ABILITIES.m11q_strike.effect.mult, 0.85);
  } finally {
    setBossR110(true, MONSTERS, ABILITIES);
  }
  assert.deepEqual({ hp: q.hp, speed: q.speed, dmgK: q.dmgK, strike: ABILITIES.m11q_strike.effect.mult }, now);
});

test('時代の 倍率: 第1部・第2部の ボスと フィールドの 魔物に かける・第3部の ボス戦と 人の いない 戦いには かけない', () => {
  for (const t of [ERA_BOSS, ERA_FIELD]) for (const [, a, h] of t) assert.ok(a > 0.7 && a <= 1 && h > 0.75 && h <= 1);
  assert.ok(isPart3('c9a_suitoru') && isPart3('c10d_shard') && isPart3('c11d_queen'));
  assert.ok(!isPart3('c8_solitus') && !isPart3('c7_gate') && !isPart3('goldoon'));
  const human = [{ kind: 'player' }];
  assert.equal(eraOn(human, ['goldoon'], MONSTERS, true), true, '第1部の ボス');
  assert.equal(eraOn(human, ['wolf'], MONSTERS, false), true, 'フィールド');
  assert.equal(eraOn(human, ['c11d_queen'], MONSTERS, true), false, '第3部の ボス');
  assert.equal(eraOn(human, ['c10d_shard'], MONSTERS, true), false, '第3部の 門の 番人（ボスの いない ボス戦）');
  assert.equal(eraOn(human, ['c11d_knight'], MONSTERS, false), true, '第3部の フィールド');
  assert.equal(eraOn([{ kind: 'monster', mon: 'x' }], ['wolf'], MONSTERS, false), false, '魔物だけ');
  // 本物の 戦いで かかる
  const b = new Battle({ rng: makeRng(1), canFlee: false, allies: [{ char: ch9Party('king', 100, 'shop')[0], kind: 'player' }], enemies: ['goldoon'], boss: true });
  const k = eraK({ lv: MONSTERS.goldoon.lv, boss: true });
  assert.equal(b.enemies[0].maxHp, Math.round(MONSTERS.goldoon.hp * k.hp));
  assert.equal(b.enemies[0].atk, Math.round(MONSTERS.goldoon.str * k.atk));
});
