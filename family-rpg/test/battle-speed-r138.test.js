// 第138回: 素早さの 差を ゆるやかに（shared/battle-tempo.js。docs/plan-r138-speed.md）
// ・バフ なしなら、始めの 3巡は「ほかの 人が 1回 動く 前に 2回」が 起きない。そのあとも、いちばん 速い 人と 遅い 人で 6巡に 1回 いか
// ・戦い 全体の 速さ（へいきん）は 前と 同じ・ピオリムなどの 効き目は 前と 同じ・ボスの 速さは 前と 同じ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle, ATB, agiFactor, speedMult, atbRate } from '../public/js/shared/battle.js';
import { TEMPO, squeeze, readyFirst, turnActs } from '../public/js/shared/battle-tempo.js';
import { MonArenaBattle, monFighterChar, monAllyInit } from '../public/js/shared/battle-monarena.js';
import { makeRng } from '../public/js/shared/rng.js';
import { makeChar } from '../tools/sim.js';
import { speedRun, doubles, foesAt } from '../tools/sim-speed.mjs';

const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const oldRate = (c) => (100 * agiFactor(c.agi) * speedMult(c)) / ATB.base; // 前の 式

test('バフ なしなら、始めの 3巡で「1回の 前に 2回」は だれにも 起きない（Lv10〜180・職業ボーナス 満タン・素早い 飾り）', () => {
  for (const lv of [10, 30, 58, 100, 145, 180]) {
    for (let seed = 1; seed <= 8; seed++) {
      const { b, order } = speedRun({ lv, seed: seed * 131, ms: 40000 });
      const ids = b.combatants.map((c) => c.id);
      const bad = [...doubles(order, ids)].filter(([, e]) => e.early > 0).map(([k]) => k);
      assert.deepEqual(bad, [], `Lv${lv} seed ${seed}: ${order.slice(0, 24).join(' ')}`);
    }
  }
});

test('そのあとも、いちばん 速い 人が 1回 多く 動けるのは 6巡に 1回 いか。差は 1.2倍 より 小さい', () => {
  let n = 0, d = 0;
  for (const lv of [58, 100, 180]) for (let seed = 1; seed <= 4; seed++) {
    const { b, order } = speedRun({ lv, seed: seed * 77 });
    const e = doubles(order, b.combatants.map((c) => c.id)).get(`${b.allies[3].id}>${b.allies[0].id}`);
    n += e.n; d += e.d;
    const r = b.combatants.map(atbRate);
    assert.ok(Math.max(...r) / Math.min(...r) < 1.2, String(Math.max(...r) / Math.min(...r)));
  }
  assert.ok(d / n <= 1 / 6, `${d} / ${n}`);
  assert.ok(d > 0, '素早さの 値打ちは 少し のこる');
});

test('平均の テンポは 前と 同じ。順は 素早さの じゅん（遠い 人どうしは 入れかわらない）', () => {
  for (const lv of [10, 58, 145]) for (let seed = 1; seed <= 6; seed++) {
    const { b, order } = speedRun({ lv, seed: seed * 19, ms: 15000 });
    assert.ok(Math.abs(mean(b.combatants.map(atbRate)) / mean(b.combatants.map(oldRate)) - 1) < 1e-9);
    const at = (c) => order.indexOf(c.id);
    assert.ok(at(b.allies[3]) < at(b.allies[0]), `Lv${lv}: 速い 人が 先`);
  }
  // 差の 縮め方: じゅんは かわらない・かぎりが ある
  for (let x = 0.3; x < 3; x += 0.05) assert.ok(squeeze(x + 0.05) > squeeze(x));
  assert.ok(squeeze(50) / squeeze(0.02) < 1.18);
  assert.equal(squeeze(1), 1);
});

test('ピオリム・ボミエ・作戦の 倍率は 前と 同じだけ 効く（差を 縮めない）', () => {
  const { b } = speedRun({ lv: 58, seed: 5, ms: 100 });
  const [a] = b.allies;
  const r0 = atbRate(a);
  a.buffs.agi = { mult: 1.35, left: 5 };
  assert.ok(Math.abs(atbRate(a) / r0 - (1 + 0.35 * ATB.buff)) < 1e-9);
  a.buffs = {}; a.debuffs.agi = { mult: 0.7, left: 5 };
  assert.ok(Math.abs(atbRate(a) / r0 - (1 - 0.3 * ATB.buff)) < 1e-9);
  a.debuffs = {}; a.r83aPlan = { kind: 'sokkou', pct: 20 };
  assert.ok(Math.abs(atbRate(a) / r0 - 1.2) < 1e-9);
});

test('ボスの 速さは 前の まま。味方の へいきんも 前の まま。人が 入れかわると 計算しなおす', () => {
  const chars = ['warrior', 'priest', 'mage', 'monk'].map((j, i) => makeChar(j, 30, 10, `人${i}`, 23));
  const b = new Battle({ rng: makeRng(3), boss: true, canFlee: false, enemies: ['flame_witch'], allies: chars.map((char) => ({ char, kind: 'support', auto: true })) });
  const [e] = b.enemies;
  assert.ok(Math.abs(atbRate(e) - oldRate(e)) < 1e-12);
  assert.ok(Math.abs(mean(b.allies.map(atbRate)) / mean(b.allies.map(oldRate)) - 1) < 1e-9);
  b.allies[0].agi *= 3; // 戦いの とちゅうで 素早さが かわる 技
  b.lock = 0; b.queue = [];
  b.advance(1);
  assert.ok(Math.abs(mean(b.allies.map(atbRate)) / mean(b.allies.map(oldRate)) - 1) < 1e-9);
});

test('宝の地図の 主: 番は 味方と 同じくらいの 間で 来て、2回・1回と 動く。同じ 時間に 動く 回数は 前と ほぼ 同じ', () => {
  const chars = ['warrior', 'priest', 'mage', 'monk'].map((j, i) => makeChar(j, 14, 10, `人${i}`));
  const b = new Battle({ rng: makeRng(3), boss: true, canFlee: false, enemies: ['tm_golem'], allies: chars.map((char) => ({ char, kind: 'support', auto: true })) });
  const [e] = b.enemies;
  assert.equal(e.speed, ATB.boss, 'speed の 数は かえない');
  assert.ok(atbRate(e) / mean(b.allies.map(atbRate)) > 0.9);
  const acts = [...Array(200)].map(() => turnActs(e));
  assert.deepEqual([...new Set(acts)].sort(), [1, 2]);
  assert.ok(Math.abs((mean(acts) * atbRate(e)) / (2 * oldRate(e)) - TEMPO.bossActs) < 0.02);
});

test('同じ きざみで いっぱいに なる 時は、本当に 早い 人から', () => {
  const c = (id, atb, r) => ({ id, atb, r, alive: true });
  const l = [c('a', 98, 1), c('b', 99, 1), c('c', 10, 1), c('d', 98.5, 2)];
  assert.deepEqual(readyFirst(l, 5, (x) => x.r).map((x) => x.id), ['d', 'b', 'a', 'c']);
  assert.equal(readyFirst(l, 1.2, (x) => x.r === 2 ? 0 : 1).length, 4);
});

test('魔物の 闘技場・対戦も 同じ 決まり（敵の がわの 仲間も 入れて ならす）', () => {
  const f = (species, name) => monFighterChar({ species, name, level: 40, equip: {}, jobs: {}, status: {} });
  const b = new MonArenaBattle({ rng: makeRng(8), canFlee: false, allies: [monAllyInit(f('crow', 'カー')), monAllyInit(f('goblin', 'ゴブ'))], foes: [{ char: f('wolf', 'ウル') }, { char: f('pururin', 'プル') }] });
  assert.ok(b.combatants.every((c) => c.tempo > 0));
  const r = b.combatants.map(atbRate);
  assert.ok(Math.max(...r) / Math.min(...r) < 1.2);
  assert.ok(Math.abs(mean(r) / mean(b.combatants.map(oldRate)) - 1) < 1e-9);
  const byRate = [...b.combatants].sort((x, y) => atbRate(y) - atbRate(x));
  assert.deepEqual([...b.combatants].sort((x, y) => y.atb - x.atb), byRate);
  assert.ok(foesAt(58).length === 3);
});
