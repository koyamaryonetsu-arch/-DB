// 第111回 L班: レベルの 上限 150 → 180（docs/plan-r111-tactics.md の 4）
//   ・経験値（expForLevel。Lv99 より 上は 2.5倍）は 同じ 式で 180 まで のびる。数が あふれない
//   ・強さの のびは 今の 式の まま（ひかえめ）。Lv150〜180 で へんな 値に ならない
//   ・魔物の 仲間・配合の 上限・セーブの 合わせ（merge）・ゲストの 上限（126 の まま）
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_LEVEL, expForLevel, baseStats, computeStats, newCharacter, newMonsterCompanion, gainExp,
  HIGH_LEVEL, HIGH_EXP_MULT, EXP_RATE,
} from '../public/js/shared/stats.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTER_FRIENDS, monsterLevelCap } from '../public/js/shared/data/companions.js';
import { GUEST_MAX_LEVEL } from '../public/js/shared/guest-rule.js';
import { breedForecast } from '../public/js/shared/breed-calc.js';
import { mergeChars } from '../public/js/shared/world/merge.js';

const STAT_OUT = ['maxHp', 'maxMp', 'str', 'def', 'agi', 'mag', 'heal', 'atk', 'dfn'];
const old = (lv) => (lv <= 1 ? 0 : Math.round((6 * Math.pow(lv - 1, 2.5) + 6 * (lv - 1)) * EXP_RATE));

test('第111回 L班: レベルの 上限は 180。ゲストの 上限（126）は 変わらない', () => {
  assert.equal(MAX_LEVEL, 180);
  assert.equal(GUEST_MAX_LEVEL, 143); // 第120回 Z班: 第4部で 126 → 129・第124回 A班: 第4部 第2章で 129 → 139・第126回 A班: 第3幕で 139 → 143
  // monsterLevelCap の max を わたさない 時（酒場の 画面）も MAX_LEVEL と 同じ
  assert.equal(monsterLevelCap({ level: 1 }, MONSTERS), MAX_LEVEL);
  assert.equal(monsterLevelCap({ species: 'pururin', level: 1 }, MONSTERS), MAX_LEVEL, 'ranked なし');
  assert.equal(monsterLevelCap({ species: 'ss_gaia', ranked: 1, level: 1, plus: 99 }, MONSTERS), MAX_LEVEL, 'SS ＋99 でも 180 まで');
});

test('第111回 L班: 経験値は 同じ 式で 180 まで 伸びる（Lv150 = 7223955・Lv180 = 12546722）。数は あふれない', () => {
  assert.equal(HIGH_LEVEL, 99);
  assert.equal(HIGH_EXP_MULT, 2.5);
  assert.equal(expForLevel(150), 7223955);
  assert.equal(expForLevel(180), 12546722);
  for (let lv = 2; lv <= MAX_LEVEL; lv++) {
    const v = expForLevel(lv);
    assert.ok(Number.isSafeInteger(v) && v < 2 ** 31, `Lv${lv}: ${v}`);
    assert.ok(v > expForLevel(lv - 1), `Lv${lv} は 前より 大きい`);
  }
  // Lv100 から 上の 1レベルぶんは、前の 式の 2.5倍（Lv151〜180 も 同じ）
  for (let lv = 151; lv <= MAX_LEVEL; lv++) {
    const step = expForLevel(lv) - expForLevel(lv - 1);
    const was = old(lv) - old(lv - 1);
    assert.ok(Math.abs(step / was - 2.5) < 0.001, `Lv${lv}: ${step} / ${was}`);
  }
  // 「強さ」の「次のレベルまで」の 数は 6けた まで（Lv150 の 前と 同じ けたで はみ出さない）
  for (let lv = 1; lv < MAX_LEVEL; lv++) assert.ok(String(expForLevel(lv + 1) - expForLevel(lv)).length <= 6, `Lv${lv}`);
  assert.equal(`最大（Lv${MAX_LEVEL}）`.length, `最大（Lv150）`.length);
});

test('第111回 L班: 強さの のびは 今の 式の まま。Lv150〜180 で へんな 値に ならない（どの 職業でも）', () => {
  // 基本の 強さは 前と 同じ 式（ひかえめ）
  for (const lv of [150, 165, 180]) {
    const L = lv - 1, b = baseStats(lv);
    assert.equal(b.hp, 26 + 3.6 * L + 0.015 * L * L);
    assert.equal(b.str, 13 + 1.0 * L);
    assert.equal(b.def, 8 + 0.7 * L);
  }
  for (const job of Object.keys(JOBS)) {
    const c = newCharacter({ name: 'テスト', job: 'warrior' });
    c.job = job;
    c.jobs = { [job]: { lv: 1, b: 0 } };
    let prev = null;
    for (let lv = 150; lv <= MAX_LEVEL; lv++) {
      c.level = lv;
      const st = computeStats(c);
      for (const k of STAT_OUT) {
        assert.ok(Number.isFinite(st[k]) && st[k] >= 0 && st[k] < 100000, `${job} Lv${lv} ${k}=${st[k]}`);
        if (prev) assert.ok(st[k] >= prev[k], `${job} Lv${lv} ${k} が 下がった（${prev[k]} → ${st[k]}）`);
      }
      prev = st;
    }
    // Lv150 → 180 の のびは ひかえめ（1.3倍 より 下）
    c.level = 150;
    const a = computeStats(c);
    c.level = 180;
    const z = computeStats(c);
    for (const k of STAT_OUT) if (a[k] > 0) assert.ok(z[k] / a[k] < 1.3, `${job} ${k}: ${a[k]} → ${z[k]}`);
  }
});

test('第111回 L班: 人は 経験値を たくさん もらっても 180 で 止まる（1回で 149 → 180 も）', () => {
  const c = newCharacter({ name: 'テスト', job: 'mage' });
  c.level = 149;
  c.exp = expForLevel(149);
  // 第133回 G1: Lv100 から 上の 倍率は ここでは 見ない（上限の しくみだけ。倍率は test/exp-slow-r133.test.js）
  const ups = gainExp(c, expForLevel(MAX_LEVEL) * 3, { raw: true });
  assert.equal(c.level, 180);
  assert.equal(ups.length, 31);
  assert.deepEqual(ups.map((u) => u.level), Array.from({ length: 31 }, (_, i) => 150 + i));
  for (const u of ups) for (const v of Object.values(u.gains)) assert.ok(Number.isFinite(v) && v > 0 && v < 1000, JSON.stringify(u.gains));
  assert.equal(gainExp(c, 1e9).length, 0);
  assert.equal(c.level, 180);
  assert.ok(c.hp <= computeStats(c).maxHp && c.mp <= computeStats(c).maxMp);
});

test('第111回 L班: 魔物の 仲間も 180 まで（ランクと ＋の 上限は 同じ。SS ＋40 で 180）。強さは へんに ならない', () => {
  assert.equal(newMonsterCompanion({ id: 'm', species: 'pururin', level: 999 }).level, 180);
  // SS ＋40 は 140 ＋ 40 = 180
  const ss = { ...newMonsterCompanion({ id: 's', species: 'ss_gaia', level: 150 }), plus: 40 };
  assert.equal(monsterLevelCap(ss, MONSTERS, MAX_LEVEL), 180);
  gainExp(ss, expForLevel(MAX_LEVEL) * 2, { raw: true });
  assert.equal(ss.level, 180);
  // SS ＋10 は 150 で とまる（ランクの 上限は かわらない）
  const s10 = { ...newMonsterCompanion({ id: 't', species: 'ss_gaia', level: 140 }), plus: 10 };
  gainExp(s10, expForLevel(MAX_LEVEL) * 2, { raw: true });
  assert.equal(s10.level, 150);
  // むかしの 仲間（ranked なし）は 180 まで
  const old = newMonsterCompanion({ id: 'o', species: 'pururin', level: 150 });
  delete old.ranked;
  gainExp(old, expForLevel(MAX_LEVEL) * 2, { raw: true });
  assert.equal(old.level, 180);
  // どの 魔物でも Lv150〜180 の 強さは 有限・下がらない
  for (const sp of Object.keys(MONSTER_FRIENDS)) {
    if (!MONSTERS[sp]) continue;
    const m = newMonsterCompanion({ id: 'x', species: sp, level: 150 });
    const a = computeStats(m);
    m.level = 180;
    const z = computeStats(m);
    for (const k of STAT_OUT) {
      assert.ok(Number.isFinite(z[k]) && z[k] >= 0 && z[k] < 100000, `${sp} Lv180 ${k}=${z[k]}`);
      assert.ok(z[k] >= a[k], `${sp} ${k}: ${a[k]} → ${z[k]}`);
    }
  }
});

test('第111回 L班: 配合の 目安の 上限も 180（SS ＋40）。親が Lv180 でも 育ちは 上限まで', () => {
  const A = { species: 'ss_gaia', level: 180, plus: 40 };
  const B = { species: 'ss_gaia', level: 175, plus: 40 };
  assert.equal(breedForecast(A, B, 'ss_gaia', 40).cap, 180);
  assert.equal(breedForecast(A, B, 'ss_gaia', 40).grownLv, 180);
  assert.equal(breedForecast(A, B, 'ss_gaia', 10).cap, 150);
  assert.equal(breedForecast(A, B, 'ss_gaia', 10).grownLv, 150);
});

test('第111回 L班: セーブの 合わせ（merge）で 経験値から 決める レベルも 180 まで', () => {
  const base = { id: 'p', level: 150, exp: expForLevel(150) };
  const ours = { id: 'p', level: 170, exp: expForLevel(170), items: [] };
  const theirs = { id: 'p', level: 160, exp: expForLevel(160), items: [] };
  const m = mergeChars(base, ours, theirs);
  assert.ok(m.level >= 170 && m.level <= 180, `Lv${m.level}`);
  const big = mergeChars(base, { ...ours, exp: expForLevel(180) * 2 }, { ...theirs, exp: expForLevel(180) * 2 });
  assert.equal(big.level, 180);
});
