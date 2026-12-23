// 第135回 F1係: 職業クエストの 道を ふさぐ 魔物（jq_<系統>_road）を いっしょに 戦う 人の 平均Lv に 合わせる（data/jq-monsters.js の jqRoadMod）
//   めやす: 店の 装備の 4人・完全オートで 30〜60びょう・ほとんど 負けない・少しは HP が へる。もらえる 経験値は 前と 同じ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { jqRoadMod } from '../public/js/shared/data/jq-monsters.js';
import { scaleEnemy, scaledRewardBonus } from '../public/js/shared/data/treasure.js';
import { startFixedBattle } from '../public/js/shared/world/battles.js';
import { expForLevel } from '../public/js/shared/stats.js';
import { jqBatch, JQ_SIM_LEAD } from '../tools/sim-job-quests.mjs';
import { setup, CLEAR } from './fq-helpers.js';

const LINES = Object.keys(JQ_SIM_LEAD);

test('16の 戦い: 平均Lv に 合わせる（roadLv ＝ ボスの いちばん 低い Lv）・Lv が 上がっても 経験値の もとは ふえない・人数が へると 弱く', () => {
  for (const id of LINES) {
    const enc = FIXED_ENCOUNTERS[`jq_${id}_road`];
    assert.equal(enc.roadLv, FIXED_ENCOUNTERS[`jq_${id}_boss`].partyLv, id);
    const foe = () => ({ species: enc.group[0][0], side: 'enemy', alive: false, lv: MONSTERS[enc.group[0][0]].lv, maxHp: 100, atk: 10, dfn: 10, mag: 10, healPow: 0, agi: 10, maxMp: 0 });
    const plain = scaleEnemy(foe(), enc.enemyLv, enc.enemyPow);
    const at = (L, n) => jqRoadMod(L, n)(scaleEnemy(foe(), enc.enemyLv, enc.enemyPow));
    assert.deepEqual(scaledRewardBonus({ combatants: [at(180, 4)] }), scaledRewardBonus({ combatants: [plain] }), `${id}: ほうしゅうは 前と 同じ`);
    assert.ok(at(180, 4).maxHp > at(80, 4).maxHp * 2 && at(180, 4).lv === 180);
    assert.ok(at(150, 1).maxHp < at(150, 4).maxHp * 0.5 && at(150, 1).dmgK < at(150, 4).dmgK);
  }
});

test('本物の 世界: Lv170 の 人が 戦うと Lv170 の 強さ', async () => {
  const { world, bot, c } = await setup(960, { flags: CLEAR });
  c.level = 170;
  c.exp = expForLevel(170);
  startFixedBattle(world, bot.s, [bot.s], 'jq_pri_road');
  const b = [...world.battles.values()][0].battle;
  assert.ok(b.enemies.every((e) => e.lv === 170 && e.maxHp > 800), b.enemies.map((e) => `Lv${e.lv} HP${e.maxHp}`).join());
});

test('強さ（sim）: 店の 装備の 4人・完全オートで だいたい 25〜60びょう（第138回: 大技の 後の 待ちが 短く なった 分 少し 短い）・負けない・少しは へる', () => {
  let sec = 0, hp = 0, n = 0;
  for (const [id, lv] of [['war', 58], ['war', 150], ['mag', 100], ['pri', 180], ['pol', 80], ['kid', 100], ['cook', 120], ['ball', 140], ['okan', 131], ['kishou', 165]]) {
    const r = jqBatch(id, 'p4', 6, lv, 'shop', true);
    assert.equal(r.win, 1, `${id} Lv${lv}`);
    assert.ok(r.sec >= 13 && r.sec <= 90, `${id} Lv${lv}: ${r.sec}秒`);
    sec += r.sec; hp += r.hp; n++;
  }
  assert.ok(sec / n >= 22 && sec / n <= 62, `平均 ${sec / n}秒`);
  assert.ok(hp / n >= 0.6 && hp / n <= 0.95, `HP残 ${hp / n}`);
});
