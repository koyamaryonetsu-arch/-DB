// 今の目標: 古い 版の 文や からっぽの 目標は、ストーリーの すすみぐあいから なおす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { OBJECTIVE_TALK } from '../public/js/shared/data/party-talk.js';
import { CH1_CLEAR_OBJECTIVE } from '../public/js/shared/data/story.js';
import { SKY_FLAG, SKY_OBJECTIVE, C3_LEAD_OBJECTIVE } from '../public/js/shared/data/sky.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { Bot } from './helpers.js';
import { C13_KINGDOMS, C13_ACT0 } from '../public/js/shared/maps/c13-flags.js';
import { CH13_PROGRESS } from '../public/js/shared/data/story-c13.js';
import { CH13A_PROGRESS } from '../public/js/shared/data/story-c13a.js';
import { CH13B_PROGRESS } from '../public/js/shared/data/story-c13b.js';
import { kingdomsObjective } from '../public/js/shared/data/c13-kingdoms.js';

const flags = (...ks) => Object.fromEntries(ks.map((k) => [k, true]));

test('進みぐあいの 目標は 全部 仲間の 会話（はなす）にも ある', () => {
  for (const o of KNOWN_OBJECTIVES) {
    if (/続きはアップデート/.test(o) && o !== SKY_OBJECTIVE) continue;
    assert.ok(OBJECTIVE_TALK[o], `会話が ない: ${o}`);
  }
});

test('フラグから 今の 目標が 分かる', () => {
  assert.equal(objectiveFromFlags({ flags: {} }), 'ホシミばあちゃんの家（村の南東）へ行こう');
  assert.equal(objectiveFromFlags({ flags: flags('p_opening', 'p_start', 'p_flower', 'p_attack', 'c1_town', 'c1_mayor') }), '大工のガンテツ（町の南東の家）に会おう');
  assert.equal(objectiveFromFlags({ flags: flags('p_start', 'c1_cave'), chests: { b2_key: true } }), 'カギで、奥のとびらを開けよう');
  assert.equal(objectiveFromFlags({ flags: flags('c1_cave', 'c1_door'), chests: { b2_key: true } }), '奥の部屋へ進もう（泉で回復してから行こう）');
  assert.equal(objectiveFromFlags({ flags: flags('c1_clear') }), CH1_CLEAR_OBJECTIVE);
  assert.equal(objectiveFromFlags({ flags: flags('c1_clear', 'c2_start', 'c2_ship', 'c2_port_seen', 'c2_port') }), '南の小島の「海鳴りの洞窟」で、光の玉を取り戻そう');
  // 風の笛を もらったら 第3章の 入り口（ホシミばあちゃん）。むかしの 文も 知っている 文の まま
  assert.equal(objectiveFromFlags({ flags: flags('c2_clear', SKY_FLAG) }), C3_LEAD_OBJECTIVE);
  assert.ok(KNOWN_OBJECTIVES.has(SKY_OBJECTIVE));
});

test('古い 文・空っぽの 目標だけ なおす（今の 文は そのまま）', () => {
  const old = { flags: flags('p_start', 'p_flower', 'p_attack', 'c1_town'), objective: 'ちょうちょうの いえを たずねよう' };
  assert.equal(repairObjective(old), true);
  assert.equal(old.objective, '町長の家（町の北西の建物）を訪ねよう');
  const empty = { flags: flags('p_start') };
  repairObjective(empty);
  assert.equal(empty.objective, '星見の丘（村の東門の先）で星の花をつもう');
  const now = { flags: flags('p_start', 'p_flower', 'p_attack'), objective: '北のルミナの町へ行き、町長に会おう' };
  assert.equal(repairObjective(now), false, '今の 版に ある 文は さわらない');
  assert.equal(now.objective, '北のルミナの町へ行き、町長に会おう');
});

// 前は「今の 版に ある 文は さわらない」の 例が、しるしより 前の 段の 文だった（場面が 切れて 古い まま 残る 形）。今は それを なおすので、例を 分けた
test('しるしだけ 先へ 進んで、文が 前の 段の まま（場面の とちゅうで 切れた）なら 今の 段の 文に なおす', () => {
  const cut = { flags: flags('p_start', 'p_flower', 'p_attack', 'c1_town'), objective: '北のルミナの町へ行き、町長に会おう' };
  assert.equal(repairObjective(cut), true);
  assert.equal(cut.objective, '町長の家（町の北西の建物）を訪ねよう');
  assert.equal(repairObjective(cut), false, '2回めは 変わらない');
  // しるしより 先の 文・表に ない 文（案内など）は そのまま
  for (const o of ['大工のガンテツ（町の南東の家）に会おう', SKY_OBJECTIVE]) {
    const c = { flags: flags('p_start', 'p_flower', 'p_attack', 'c1_town'), objective: o };
    assert.equal(repairObjective(c), false, o);
    assert.equal(c.objective, o);
  }
});

test('国めぐり（順番が 自由）: 2つの 国を 同時に 進めても、今 出て いる 国の 文は 変わらない。同じ 国の 前の 文は なおす', () => {
  const [a, b] = C13_KINGDOMS, rows = (k) => CH13_PROGRESS.filter(([w]) => w.road === k.key);
  const step = (k, i) => Object.keys(flagsAt(k, i));
  const flagsAt = (k, n) => flags(...(k === a ? CH13A_PROGRESS : CH13B_PROGRESS).slice(0, n + 1).map(([f]) => f));
  const c = { flags: flags(C13_ACT0, ...step(a, 1), ...step(b, 0)) };
  for (const o of [rows(a)[1][1], rows(b)[0][1], kingdomsObjective((f) => !!c.flags[f])]) {
    c.objective = o;
    assert.equal(repairObjective(c), false, o);
  }
  delete c.flags[CH13B_PROGRESS[0][0]];
  c.objective = rows(a)[0][1];
  assert.equal(repairObjective(c), true);
  assert.equal(c.objective, rows(a)[1][1]);
});

test('セーブを 読み込むと 古い 目標が なおる', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(3), rateLimit: false });
  const bot = new Bot(world, 'ユイ');
  await bot.login();
  const id = await bot.createAndPlay('priest');
  await bot.settle();
  const c = world.data.characters[id];
  c.flags = { ...c.flags, ...flags('p_opening', 'p_start') };
  c.objective = 'ほしみの おかで ほしの はなを つもう';
  bot.send({ t: 'play', id });
  await bot.settle();
  assert.equal(world.data.characters[id].objective, '星見の丘（村の東門の先）で星の花をつもう');
});
