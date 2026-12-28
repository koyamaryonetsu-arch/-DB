// 第133回 G1: Lv100 から 上は もらう 経験値が へる（data/exp-slow.js・docs/plan-r133-growth.md の 1章）
//   倍率の 表・物語の 追いつき・魔物の 仲間（配合の 追いつき）・経験の書・セーブ・戦いの あとの 画面（家族で 遊ぶ 時も）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { gainExp, expForLevel, computeStats, newCharacter, newMonsterCompanion, addItem, MAX_LEVEL, CATCH_UP_MULT } from '../public/js/shared/stats.js';
import { GROW_MULT, GROW_SLOW_FROM, STORY_MARGIN, levelExpMult, catchUpMult, CATCH_FADE, storyTopLv, expGain, expCatchingUp, enemyCatchLv, battleCatchLv } from '../public/js/shared/data/exp-slow.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { ensureSdTable, sdEnemyLv, sdPower, registerSdVariants } from '../public/js/shared/data/secret.js';
import { scaleEnemy, scaledRewardBonus } from '../public/js/shared/data/treasure.js';
import { rewardExp } from '../public/js/shared/data/difficulty.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { growCompanion, creditSupportOwner } from '../public/js/shared/world/party.js';
import { menuAction } from '../public/js/shared/world/services.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { fileURLToPath } from 'node:url';
import { checkFile } from '../tools/kanji-check.mjs';
import { Bot, tickN } from './helpers.js';

const at = (lv) => {
  const c = newCharacter({ name: 'テスト', job: 'warrior' });
  c.level = lv;
  c.exp = expForLevel(lv);
  return c;
};

// ───────────── 倍率の 表 ─────────────
test('第133回 G1: 倍率 … Lv99 までは 1・Lv100 から へる・なめらか（段に ならない）・Lv175 から 同じ', () => {
  assert.equal(GROW_SLOW_FROM, 100);
  for (const lv of [1, 10, 50, 98, 99]) assert.equal(levelExpMult(lv), 1);
  // 表の 行は その まま
  for (const [lv, m] of GROW_MULT) assert.ok(Math.abs(levelExpMult(lv) - m) < 1e-9, `Lv${lv}`);
  assert.equal(levelExpMult(100), 0.85);
  assert.equal(levelExpMult(120), 0.28);
  assert.equal(levelExpMult(140), 0.13);
  assert.equal(levelExpMult(160), 0.06);
  for (const lv of [175, 178, MAX_LEVEL, 999]) assert.equal(levelExpMult(lv), 0.03);
  // 下がる 一方・1つ 上がっても 2わり いじょうは かわらない（Lv99 → 100 の 0.85 が いちばん 大きい）
  for (let lv = 100; lv <= MAX_LEVEL; lv++) {
    const a = levelExpMult(lv - 1), b = levelExpMult(lv);
    assert.ok(b <= a + 1e-12, `Lv${lv}`);
    assert.ok(b / a >= 0.85 - 1e-9, `Lv${lv}: ${a} → ${b}`);
  }
  // 小数の レベル・へんな 値でも こわれない
  assert.equal(levelExpMult(undefined), 1);
  assert.ok(Number.isFinite(levelExpMult(120.7)));
});

test('第133回 G1: めやす … その レベルの 魔物と 戦って 1つ 上がるまで Lv100：6回・120：12回・140：25回・160：50回・175：100回 くらい', () => {
  // その レベルの 魔物が 出る 所（ひみつのダンジョンの 階 = レベル − 3。どの レベルでも ある）。tools/sim-r133-exp.mjs と 同じ 計算
  registerSdVariants();
  const battleExp = (L) => {
    const f = L - 3;
    let W = 0, E = 0;
    for (const g of ENCOUNTER_TABLES[ensureSdTable(f)]) {
      let e = 0;
      for (const [sp, a, b] of g.group) {
        const m0 = MONSTERS[sp];
        const m = { ...m0, maxHp: m0.hp, maxMp: m0.mp, atk: m0.str, dfn: m0.def, healPow: m0.mag };
        scaleEnemy(m, sdEnemyLv(f), sdPower(f));
        e += ((a + b) / 2) * (m0.exp + scaledRewardBonus({ combatants: [{ side: 'enemy', alive: false, species: sp, rewardK: m.rewardK }] }).exp);
      }
      W += g.w; E += g.w * e;
    }
    return rewardExp(E / W);
  };
  for (const [L, want] of [[100, 6], [120, 12], [140, 25], [160, 50], [175, 100]]) {
    const n = (expForLevel(L + 1) - expForLevel(L)) / (battleExp(L) * levelExpMult(L));
    assert.ok(n > want * 0.7 && n < want * 1.4, `Lv${L}: ${n.toFixed(1)}回（めやす ${want}回）`);
  }
});

// ───────────── 追いつき ─────────────
test('第133回 G1: 物語の 追いつき … 敵の いちばん 高い レベルより 低い 間は へらない（物語の 魔物の 上限まで）', () => {
  const top = storyTopLv();
  assert.ok(top >= 140 && top <= MAX_LEVEL, `物語の 上限 ${top}`); // 第6部 第1章 第1幕で 180（レベルの 上限と 同じ）
  const c = at(130);
  // 戦い いがい（敵の レベル なし）・弱い 敵・同じ レベル … へる
  assert.equal(expGain(c, 10000), Math.round(10000 * levelExpMult(130)));
  assert.equal(expGain(c, 10000, 90), Math.round(10000 * levelExpMult(130)));
  assert.equal(expGain(c, 10000, 130), Math.round(10000 * levelExpMult(130)));
  // 強い 敵（5つ 上から）… へらない（今と 同じ）。1〜4つ 上は あいだ（第135回 F2。test/exp-catchup-r135.test.js）
  assert.equal(expCatchingUp(c, 130 + CATCH_FADE), true);
  assert.equal(expGain(c, 10000, 130 + CATCH_FADE), 10000);
  // 追いつきの レベルは 物語の 上限 ＋3 まで（ひみつのダンジョンの 深い 階で 倍率が なく ならない）
  assert.equal(STORY_MARGIN, 3);
  const hi = at(top + STORY_MARGIN);
  assert.equal(expCatchingUp(hi, 999), false);
  assert.equal(expGain(hi, 10000, 999), Math.round(10000 * levelExpMult(top + STORY_MARGIN)));
  assert.equal(expGain(at(top + STORY_MARGIN - CATCH_FADE), 10000, 999), 10000);
  // 0・マイナス・へんな 値
  assert.equal(expGain(c, 0, 200), 0);
  assert.equal(expGain(c, -5), 0);
  assert.equal(expGain(c, 1), 1, '0 には ならない');
  // Lv99 いかは いつも その まま
  assert.equal(expGain(at(99), 12345), 12345);
});

test('第133回 G1: gainExp … 入る 所 ぜんぶで かかる（戦いの 敵の レベルは opt.enemyLv）。追いつきで 物語の レベルは 今と 同じ 早さ', () => {
  // Lv120 で 弱い 敵 … 倍率
  const a = at(120);
  gainExp(a, 10000, { catchLv: 100 });
  assert.equal(a.exp - expForLevel(120), Math.round(10000 * levelExpMult(120)));
  // 同じ 量を、強い 敵（追いつき）… その まま
  const b = at(120);
  gainExp(b, 10000, { catchLv: 125 });
  assert.equal(b.exp - expForLevel(120), 10000);
  // 追いつきの レベル（Lv149）の 5つ 下（Lv144）を こえるまでは、上げる 経験値は 今と 同じ
  const c = at(130);
  let n = 0;
  while (c.level < 145 && n < 10000) { gainExp(c, 12000, { catchLv: 149 }); n++; }
  assert.equal(c.level, 145);
  assert.equal(n, Math.ceil((expForLevel(145) - expForLevel(130)) / 12000));
  // 追いついたら へる（同じ 敵でも）
  const e0 = c.exp;
  gainExp(c, 12000, { catchLv: 145 });
  assert.equal(c.exp - e0, Math.round(12000 * levelExpMult(145)));
  // 倍率は もらう 時の レベルで 1回だけ（Lv99 で 大きく もらうと その まま）
  const d = at(99);
  gainExp(d, expForLevel(101) - d.exp);
  assert.equal(d.level, 101);
  // raw … 倍率なし（テスト・sim で レベルを そろえる 時）
  const e = at(150);
  gainExp(e, expForLevel(160) - e.exp, { raw: true });
  assert.equal(e.level, 160);
});

// ───────────── 魔物の 仲間・酒場の 仲間 ─────────────
test('第133回 G1: 魔物の 仲間 … 同じ 倍率。配合の 追いつき（3倍）は その あとに かかる', () => {
  const m = newMonsterCompanion({ id: 'm', species: 'pururin', level: 120 });
  m.plus = 60;
  m.catchUp = 150;
  const e0 = m.exp;
  gainExp(m, 1000, { catchLv: 50 });
  assert.equal(m.exp - e0, Math.round(1000 * levelExpMult(120)) * CATCH_UP_MULT);
  // 戦いの 追いつき（強い 敵）の 時は 3倍だけ
  const m2 = newMonsterCompanion({ id: 'm2', species: 'pururin', level: 120 });
  m2.catchUp = 150;
  const e2 = m2.exp;
  gainExp(m2, 1000, { catchLv: 140 });
  assert.equal(m2.exp - e2, 1000 * CATCH_UP_MULT);
  // 酒場の 仲間（growCompanion）も 同じ
  const t = at(140);
  const t0 = t.exp;
  growCompanion(t, 5000, 0, 60);
  assert.equal(t.exp - t0, Math.round(5000 * levelExpMult(140)));
  const u = at(140);
  growCompanion(u, 5000, 0, 145);
  assert.equal(u.exp - expForLevel(140), 5000);
});

test('第133回 G1: サポートの おれい … 家族の キャラにも 同じ きまり。記録は 実際に 入った 数', () => {
  const owner = at(150);
  const world = { data: { characters: { o: owner } } };
  creditSupportOwner(world, 'o', 20000, 400, 'パパ', 80);
  const got = Math.round(10000 * levelExpMult(150));
  assert.equal(owner.exp - expForLevel(150), got);
  assert.equal(owner.supportLog.at(-1).exp, got);
  const kid = at(60);
  world.data.characters.k = kid;
  creditSupportOwner(world, 'k', 20000, 400, 'パパ', 80);
  assert.equal(kid.supportLog.at(-1).exp, 10000);
});

// ───────────── セーブ ─────────────
test('第133回 G1: 今の セーブ … レベル・経験値は そのまま（下がらない）。必要経験値の 表も かわらない', () => {
  // 第111回 L班の 数（test/level-cap-r111.test.js）と 同じ
  assert.equal(expForLevel(150), 7223955);
  assert.equal(expForLevel(180), 12546722);
  const c = at(150);
  c.exp = expForLevel(150) + 123456;
  const saved = JSON.parse(JSON.stringify(c));
  repairChar(saved);
  assert.equal(saved.level, 150);
  assert.equal(saved.exp, expForLevel(150) + 123456);
  gainExp(saved, 1);
  assert.equal(saved.level, 150);
  assert.ok(saved.exp >= expForLevel(150) + 123456);
  // 前の 決まりで 上がりすぎて いた 人（レベルの 上限）
  const m = at(MAX_LEVEL);
  assert.equal(gainExp(m, 1e9).length, 0);
  assert.equal(m.level, MAX_LEVEL);
});

// ───────────── 経験の書 ─────────────
async function player(seed, level) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ハル');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(level) - c.exp, { raw: true });
  c.hp = computeStats(c).maxHp;
  return { world, bot, c };
}
test('第133回 G1: 経験の書 … Lv100 から 上は その 人の レベルで へる（数も 実際に 入った 数）', { timeout: 60000 }, async () => {
  const p = await player(133, 120);
  const { c } = p;
  addItem(c, 'pz_exp_book2', 1);
  const e0 = c.exp;
  menuAction(p.world, p.bot.s, { action: 'useItem', id: 'pz_exp_book2', ref: 'self' });
  const r = p.bot.msgs.filter((m) => m.t === 'menuRes').pop();
  assert.equal(r.ok, true, r.text);
  const got = Math.round((expForLevel(121) - expForLevel(120)) * levelExpMult(120));
  assert.equal(c.exp - e0, got);
  assert.equal(c.level, 120, 'Lv120 では 1冊で 上がらない');
  assert.ok(r.text.includes(`${got}ポイントの経験値をかくとく！`), r.text);
});

// ───────────── 戦いの あとの 画面（家族で 遊ぶ 時も）─────────────
const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
async function winOnce(world, bot, group, enemyLv = 0) {
  const sym = { id: 'r133' + Math.random(), sp: group[0], group, zone: 'outskirts', table: 'outskirts', busy: false };
  const ctx = startFieldBattle(world, bot.s, sym);
  for (const e of ctx.battle.enemies) {
    if (enemyLv) e.lv = enemyLv;
    e.hp = 0; e.alive = false; ctx.battle.killed.push(e.species);
  }
  ctx.battle.checkEnd();
  for (let i = 0; i < 300 && world.battles.size; i++) await tickN(world, 1);
  return bot.msgs.filter((m) => m.t === 'battleEnd').pop();
}
test('第133回 G1: 戦いの あと … 家族 それぞれ 自分の レベルで。行の 数は 実際に 入った 数・強い 敵なら へらない', { timeout: 90000 }, async () => {
  const t0 = Date.now();
  const world = new GameWorld({ offline: false, rng: makeRng(133), checkPassword: () => true, rateLimit: false, now: () => t0 + (Date.now() - t0) });
  const papa = new Bot(world, 'パパ');
  const kid = new Bot(world, 'ユイ');
  await papa.login();
  await kid.login();
  await papa.createAndPlay('warrior');
  await kid.createAndPlay('mage');
  await papa.settle();
  await kid.settle();
  const pc = world.data.characters[papa.char.id];
  const kc = world.data.characters[kid.char.id];
  gainExp(pc, expForLevel(130) - pc.exp, { raw: true });
  gainExp(kc, expForLevel(40) - kc.exp, { raw: true });
  for (const c of [pc, kc]) c.hp = computeStats(c).maxHp;
  papa.send({ t: 'party', action: 'invite', sid: kid.s.id });
  kid.send({ t: 'party', action: 'accept' });
  assert.equal(papa.party.members.length, 2);
  for (const x of [papa, kid]) Object.assign(x.s, { map: 'overworld', x: FIELD.x, y: FIELD.y });
  const run = async (enemyLv) => {
    const p0 = pc.exp, k0 = kc.exp;
    await winOnce(world, papa, ['wolf', 'wolf'], enemyLv);
    const lines = (bot) => bot.msgs.filter((m) => m.t === 'battleEnd').pop().lines;
    return { p: pc.exp - p0, k: kc.exp - k0, pl: lines(papa), kl: lines(kid) };
  };
  const weak = await run(0);
  assert.ok(weak.k > 0);
  // ユイ（Lv40）は その まま・パパ（Lv130）は へる
  assert.equal(weak.p, Math.round(weak.k * levelExpMult(130)));
  assert.ok(weak.p < weak.k);
  assert.ok(weak.pl.includes(`パパは${weak.p}ポイントの経験値をかくとく！`), weak.pl.join('/'));
  assert.ok(weak.kl.includes(`ユイは${weak.k}ポイントの経験値をかくとく！`), weak.kl.join('/'));
  // 敵が パパより 強い（Lv140）… 追いつき。パパも へらない（同じ 魔物なので ユイの 1回めと 同じ 数）
  const strong = await run(140);
  assert.equal(strong.p, weak.k);
  assert.ok(strong.pl.includes(`パパは${strong.p}ポイントの経験値をかくとく！`), strong.pl.join('/'));
});

test('第133回 G1: 文 … 経験の書の せつめい・新しい ファイルの 字', () => {
  for (const f of ['public/js/shared/data/exp-slow.js', 'public/js/shared/data/items-prize-r50.js', 'public/js/shared/world/wagon.js', 'public/js/shared/world/monarena.js']) {
    const r = checkFile(fileURLToPath(new URL(`../${f}`, import.meta.url)));
    assert.deepEqual(r.map((x) => `${x.line}: ${x.text}`), [], f);
  }
});

test('第133回 G1: 追いつきの レベル … 物語の 魔物は ＋3（ボスまで 今と 同じ 早さ）・レベルを かえた 魔物は 物語の 上限まで', () => {
  const top = storyTopLv();
  // 物語の 魔物（レベル その まま）… ＋3
  const wolf = { side: 'enemy', species: 'wolf', lv: MONSTERS.wolf.lv };
  assert.equal(enemyCatchLv(wolf), MONSTERS.wolf.lv + 3);
  // レベルを かえた 魔物（ひみつのダンジョン・宝の洞窟・強敵 など）… その レベル。物語の 上限まで
  assert.equal(enemyCatchLv({ side: 'enemy', species: 'wolf', lv: 120 }), 120);
  assert.equal(enemyCatchLv({ side: 'enemy', species: 'wolf', lv: 400 }), top);
  // レベルは 同じでも 強くした 魔物（ひみつのダンジョンの 深い 階で 階と 同じ レベルの 魔物）… ＋3 なし
  assert.equal(enemyCatchLv({ side: 'enemy', species: 'wolf', lv: MONSTERS.wolf.lv, rewardK: 1.7 }), MONSTERS.wolf.lv);
  // 戦い 1つ … いちばん 高い 敵（味方は 見ない）
  assert.equal(battleCatchLv(null), 0);
  assert.equal(battleCatchLv({ combatants: [{ side: 'ally', lv: 170 }, wolf, { side: 'enemy', species: 'wolf', lv: 133 }, { side: 'enemy' }] }), 133);
  // 第3部〜第4部: 物語の ボスの レベル（tools/sim-ch9〜13 の 物さし）は、その 場所の 魔物の 追いつきで 届く
  //   （ボスより 前の 場所の 出現表の 魔物 ＋3 ≧ ボスの レベル）
  const fieldTop = (pre) => Math.max(...Object.entries(ENCOUNTER_TABLES).filter(([k, t]) => k.startsWith(pre) && Array.isArray(t))
    .flatMap(([, t]) => t.flatMap((g) => g.group.map(([sp]) => MONSTERS[sp]?.lv || 0))));
  const BOSS = { t9a_: 98, t9b_: 100, t9c_: 102, t9d_: 104, t10g_: 108, t10b_: 113, t10c_: 118, t11a_: 120, t11b_: 122, t11c_: 124, t11d_: 126,
    t12a_: 129, t12b_: 131, t12c_: 133, t12d_: 135, t13a_: 139, t13b_: 141, t13c_: 143, t13d_: 146 };
  for (const [pre, boss] of Object.entries(BOSS)) assert.ok(fieldTop(pre) + STORY_MARGIN >= boss, `${pre}: 魔物 Lv${fieldTop(pre)} → ボス Lv${boss}`);
});
