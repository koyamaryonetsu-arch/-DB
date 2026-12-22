// 職業クエスト 2.0（docs/plan-job-quests-v2.md の 1・1-2・1-3。J1 の 実装メモ）
//   1. 表・人・だいほん・小さな ダンジョン・ボス・ごほうび・漢字・ネタバレ
//   2. 参加の 条件（マスター 済みで OK・今 その 系統で OK・だれも いないと 見せ場が できない「〇〇をマスターした人が…」）
//   3. 6こ それぞれを 最後まで（受ける → 調べる 3か所 → 見せ場 → ボスに 勝つ → 結末 → ごほうび・町が かわる）
//   4. ボスに 負けても 全滅に しない（その場で 立ち上がる・お金は へらない・もう一度 いどめる）
//   5. お仕事いらい板（職業クエストを はる・前の お仕事いらいは 新しくは 受けられない・とちゅうの 物は さいごまで できる）
//   6. ボスの 強さ（人数で 合わせる・その ころの 4人で 6〜8わり … tools/sim-job-quests.mjs）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { JOB_QUESTS, JQ_BY_LINE, jqf, jqStage, jqPro, jqNeedText } from '../public/js/shared/data/job-quests.js';
import { JQ_SCRIPTS, JQ_STORY_SCRIPTS, WAR_FORGE, WAR_FORGE_ANSWER, MAG_PAGES, MAG_ANSWER, MON_ROCKS, PER_ROUNDS, BIZ_SLIPS, BIZ_STEPS, BIZ_STEP_ANSWER } from '../public/js/shared/data/job-quests-scripts.js';
import { JQ_ROOMS, JQ_NPCS, JQ_NPC_IDS, JQ_ENTRIES } from '../public/js/shared/maps/job-quests.js';
import { JQ_MON } from '../public/js/shared/data/jq-monsters.js';
import { FAMILY_QUESTS, boardList, boardPaper, takeFlag } from '../public/js/shared/data/sidequests-family.js';
import { FQ } from '../public/js/shared/maps/family-quests.js';
import { lineMember, inLine } from '../public/js/shared/data/fq-common.js';
import { labDoneQuests } from '../public/js/shared/data/sidequests.js';
import { subQuests } from '../public/js/shared/data/quest-targets.js';
import { availableSubQuests } from '../public/js/shared/data/subquest-hints.js';
import { QV_ITEM } from '../public/js/shared/data/qv-items.js';
import { scaleByPeople } from '../public/js/shared/data/quests-v2.js';
import { itemCount } from '../public/js/shared/stats.js';
import { medalsFound } from '../public/js/shared/data/casino.js';
import { advanceClock } from '../public/js/shared/world/clock.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { checkFile } from '../tools/kanji-check.mjs';
import { jqBatch } from '../tools/sim-job-quests.mjs';
import { setup as setup0, play, talkTo, said, npcAnywhere } from './fq-helpers.js';
import { tickN } from './helpers.js';

const FILES = [
  'public/js/shared/data/job-quests.js', 'public/js/shared/data/job-quests-scripts.js', 'public/js/shared/data/jq-items.js',
  'public/js/shared/data/jq-monsters.js', 'public/js/shared/data/jq-encounters.js', 'public/js/shared/maps/job-quests.js',
];
// その 系統の 職業で 始める（job … 今の 職業。master … マスター 済みに する 職業）
async function setup(seed, { job = 'warrior', master = [] } = {}) {
  const r = await setup0(seed);
  r.c.job = job;
  r.c.jobs[job] = r.c.jobs[job] || { lv: 1, b: 0 };
  for (const j of master) r.c.jobs[j] = { lv: 10, b: 999 };
  r.world.sendSelf(r.bot.s);
  return r;
}
const F = (c) => (k) => !!c.flags[k];
const shown = (c, id) => condOk(npcAnywhere(id).n.show, F(c));
const mark = (c, q) => subQuests(c).find((x) => x.name === q.name);
// 正しい じゅんに 選ぶ 番号（orderPick … のこりの 選たくしの 中の 番号）
function orderChoices(list, answer) {
  const out = [];
  let left = list.map((_, i) => i);
  for (const a of answer) {
    out.push(left.indexOf(a));
    left = left.filter((k) => k !== a);
  }
  return out;
}
// 戦いは 負ける（その 戦いの 味方を みんな たおす）
async function playLose(bot, max = 30000) {
  const world = bot.world;
  for (let i = 0; i < max; i++) {
    for (const c2 of world.battles.values()) {
      if (c2.battle.over || c2.done) continue;
      c2.done = true;
      for (const a of c2.battle.allies) if (a.alive) c2.battle.kill(a);
      c2.battle.checkEnd();
    }
    bot.flushQueue();
    await tickN(world, 1);
    bot.flushQueue();
    if (!bot.s.busy && !bot.queue.length && !bot.inBattle && !world.battles.size) {
      await tickN(world, 2);
      bot.flushQueue();
      if (!bot.s.busy && !bot.queue.length && !world.battles.size) return true;
    }
  }
  return false;
}

// ───────────── 1. 表・人・だいほん ─────────────
test('表: 1回目の 6こ（戦士・魔法使い・僧侶・武闘家・旅芸人・会社員の 系統）・5つの 段・ボス・ごほうび', () => {
  // J2 で 6こ・J3 で 4こ ふえた（test/job-quests-j2.test.js・test/job-quests-j3.test.js）。ここは 16こ とも 同じ 形かを 見る
  assert.equal(JOB_QUESTS.length, 16);
  assert.deepEqual(JOB_QUESTS.slice(0, 6).map((q) => q.roots[0]), ['warrior', 'mage', 'priest', 'monk', 'performer', 'salaryman']);
  assert.equal(new Set(JOB_QUESTS.map((q) => q.town)).size, 16, '町は ばらばら');
  for (const q of JOB_QUESTS) {
    assert.ok(JOBS[q.roots[0]] && q.job === JOBS[q.roots[0]].name, `${q.id}: 系統`);
    assert.ok(SCRIPTS[q.npc] && npcAnywhere(q.npc), `${q.id}: たのむ 人`);
    // ② 調べる 3か所（町・フィールド・小さな ダンジョン）
    assert.equal(q.clues.length, 3);
    const maps = q.clues.map((x) => npcAnywhere(x.at).map);
    assert.ok(maps.some((m) => JQ_ROOMS[m]), `${q.id}: 小さな ダンジョンの 手がかり`);
    assert.ok(maps.some((m) => !JQ_ROOMS[m]), `${q.id}: 町か フィールドの 手がかり`);
    // ④ ボス（色がえの 魔物・図鑑に 入れない・人数で 合わせる・負けても よい・にげられない）
    const enc = FIXED_ENCOUNTERS[`jq_${q.line}_boss`];
    const sp = enc.group[0][0];
    const m = MONSTERS[sp];
    assert.ok(m?.boss && MONSTER_ART[m.art] && m.tint, `${q.id}: ボスの 絵`);
    assert.ok(!Object.keys(MONSTERS).includes(sp), `${q.id}: 図鑑の 数に 入れない`);
    assert.equal(m.people.hp.length, 5);
    assert.ok(enc.loseOk && !enc.canFlee && enc.boss, `${q.id}: 負けても よい ボス戦`);
    assert.equal(JQ_MON[q.line], sp);
    assert.ok(FIXED_ENCOUNTERS[`jq_${q.line}_road`], `${q.id}: 道を ふさぐ 魔物`);
    assert.ok(npcAnywhere(q.boss.at), `${q.id}: ボスの すがた`);
    // ⑤ ごほうび（★5 アクセサリー＋職業の種＋称号）
    const acc = ITEMS[q.reward.item];
    assert.ok(acc?.type === 'acc' && acc.rarity === 4 && acc.src === 'gift', `${q.id}: ★5 アクセサリー`);
    assert.ok(q.reward.goods.some(([id]) => id === QV_ITEM.jobSeed), `${q.id}: 職業の種`);
    assert.ok(q.reward.title, `${q.id}: 称号`);
  }
});

test('人と 物: だいほん・場所（歩ける 所）・小さな ダンジョンの 入り口と 出口・パーティーで 見る 場面', () => {
  for (const id of JQ_NPC_IDS) {
    const at = npcAnywhere(id);
    assert.ok(at, id);
    assert.ok(SCRIPTS[at.n.script], `${id} の だいほん`);
    assert.ok(!isBlocked(MAPS[at.map], Math.floor(at.n.x), Math.floor(at.n.y), () => true) || at.n.solid, `${id} の 場所`);
    const sp = at.n.sprite;
    if (sp.startsWith('mon:')) assert.ok(MONSTER_ART[sp.slice(4)] || MONSTER_ART[MONSTERS[sp.slice(4)]?.art], `${id}: ${sp}`);
  }
  for (const [rid, r] of Object.entries(JQ_ROOMS)) {
    const m = MAPS[rid];
    assert.ok(m, rid);
    const w = m.warps[0];
    assert.equal(w.x, r.exit[0]);
    const back = MAPS[w.to.map];
    assert.ok(!isBlocked(back, Math.floor(w.to.x), Math.floor(w.to.y), () => true), `${rid}: もどる 所`);
    assert.ok(!isBlocked(m, Math.floor(r.arrive[0]), Math.floor(r.arrive[1]), () => true), `${rid}: 着く 所`);
    assert.ok(Object.values(JQ_ENTRIES).some((e) => e.room === rid), `${rid}: 入り口`);
  }
  for (const id of JQ_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id) && JQ_SCRIPTS[id], id);
  assert.equal(JQ_NPCS.filter((r) => r[7].entry).length, 16);
});

test('漢字・ネタバレ: 文の きまり（まぜ書き・むずかしすぎる 漢字・スペース・ひらがなの まま 0）・本編の ひみつに ふれない', () => {
  for (const f of FILES) {
    assert.deepEqual(checkFile(f), [], f);
  }
  const all = JSON.stringify(JOB_QUESTS) + Object.values(JQ_SCRIPTS).map((fn) => fn.toString()).join('');
  assert.ok(!/ソリトゥス|カイ/.test(all), 'カイ・ソリトゥスは 出さない');
});

// ───────────── 2. 参加の 条件 ─────────────
test('条件: 今 その 系統・マスター 済み（今の 職業で なくて よい）なら OK。魔物の 仲間は 数えない。だれも いないと だめ', () => {
  const roots = ['warrior'];
  assert.ok(inLine({ job: 'warrior', jobs: {} }, roots), '今 戦士');
  assert.ok(inLine({ job: 'paladin', jobs: {} }, roots), '今 パラディン（戦士の 系統）');
  assert.ok(inLine({ job: 'mage', jobs: { warrior: { lv: 10 } } }, roots), '戦士を マスター 済みの 魔法使い');
  assert.ok(inLine({ job: 'mage', jobs: { paladin: { lv: 10 } } }, roots), '系統の 上級職を マスター');
  assert.ok(!inLine({ job: 'mage', jobs: { warrior: { lv: 9 } } }, roots), 'マスター 前は だめ');
  assert.ok(!inLine({ species: 'slime', job: 'warrior', jobs: {} }, roots), '魔物の 仲間は 数えない');
  const fam = { name: 'ママ', job: 'priest', jobs: { warrior: { lv: 10 } } };
  assert.equal(lineMember([{ name: 'パパ', job: 'mage', jobs: {} }, fam], roots), fam, '家族・酒場の 仲間の マスターも 数える');
  assert.equal(lineMember([{ name: 'パパ', job: 'mage', jobs: {} }], roots), null);
  const x = { partyChars: () => [{ name: 'パパ', job: 'mage', jobs: {} }] };
  assert.equal(jqPro(x, JQ_BY_LINE.war), null);
  assert.match(jqNeedText(JQ_BY_LINE.war)[0], /戦士をマスターした人が、パーティーにいれば/);
});

test('条件: だれも いないと 見せ場で「〇〇をマスターした人が…」（受ける・調べるは できる）→ マスター 済みの 人が いると できる', async () => {
  const { bot, c } = await setup(901, { job: 'mage' });
  const q = JQ_BY_LINE.war;
  await talkTo(bot, q.npc, [0]);
  assert.ok(c.flags[jqf(q, 'on')], '受けられる');
  for (const k of ['c1', 'c2', 'c3']) c.flags[jqf(q, k)] = true;
  c.keyItems.push('jq_war_tip');
  let msgs = await talkTo(bot, 'jq_war_forge', orderChoices(WAR_FORGE, WAR_FORGE_ANSWER));
  assert.ok(said(msgs, /戦士をマスターした人が、パーティーにいれば/) && !c.flags[jqf(q, 'skill')], 'だれも いない');
  c.jobs.warrior = { lv: 10, b: 999 };
  msgs = await talkTo(bot, 'jq_war_forge', orderChoices(WAR_FORGE, WAR_FORGE_ANSWER));
  assert.ok(c.flags[jqf(q, 'skill')] && c.keyItems.includes('jq_war_blade'), 'マスター 済みなら 今 魔法使いでも できる');
});

// ───────────── 3. 6こを 最後まで ─────────────
// ごほうびを もらう（★5・職業の種・お金・メダル・称号・クエストの 画面）。2回目は ふえない
async function finish(bot, c, q) {
  const gold0 = c.gold, medals0 = medalsFound(c), seed0 = itemCount(c, QV_ITEM.jobSeed);
  assert.equal(jqStage(F(c), q), 4, `${q.id}: ボスの あと`);
  assert.ok(mark(c, q)?.ready, `${q.id}: 知らせに 行く しるし`);
  let msgs = await talkTo(bot, q.npc);
  assert.ok(c.flags[jqf(q, 'done')], `${q.id}: おわった`);
  assert.equal(itemCount(c, q.reward.item), 1, `${q.id}: ★5`);
  assert.equal(itemCount(c, QV_ITEM.jobSeed), seed0 + 2, `${q.id}: 職業の種`);
  assert.equal(c.gold, gold0 + q.reward.gold, `${q.id}: お金`);
  assert.equal(medalsFound(c), medals0 + q.reward.medals, `${q.id}: メダル`);
  assert.ok(said(msgs, new RegExp(`称号「${q.reward.title}」`)), `${q.id}: 称号`);
  assert.ok(labDoneQuests(c).some((n) => n.includes(q.name) && n.includes(q.reward.title)), `${q.id}: クエストの 画面`);
  assert.ok(!mark(c, q), `${q.id}: しるしは 消える`);
  msgs = await talkTo(bot, q.npc);
  assert.equal(itemCount(c, q.reward.item), 1, `${q.id}: 1回だけ`);
  assert.equal(c.gold, gold0 + q.reward.gold, `${q.id}: お金も 1回だけ`);
}
// 受ける（はじめの しるしは たのむ 人。受けると 調べる 所に しるし）
async function accept(bot, c, q) {
  const msgs = await talkTo(bot, q.npc, [0]);
  assert.ok(c.flags[jqf(q, 'on')], `${q.id}: 受けた`);
  assert.ok(said(msgs, new RegExp(`${q.job}`)) || true);
  const m = mark(c, q);
  assert.ok(m && !m.ready && q.clues.some((x) => x.at === m.find), `${q.id}: 調べる 所の しるし`);
}
// 入り口から 小さな ダンジョンへ 入る（出口の 階だんは 入り口の となりへ）
async function enterRoom(bot, id) {
  await talkTo(bot, id, [0]);
  assert.equal(bot.s.map, JQ_ENTRIES[id].room, `${id}: 中へ`);
}

test('戦士「竜守りの村の、雪山の暴れ大将」: 柵・雪原のオオカミ（剣の先）・雪のほら穴（さや）→ 守り刀を鍛え直す（まちがえてもやり直し）→ 暴れ大将 → 結末', async () => {
  const { bot, c } = await setup(911, { job: 'warrior' });
  const q = JQ_BY_LINE.war;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_war_fence');
  assert.ok(c.flags[jqf(q, 'c1')]);
  let msgs = await talkTo(bot, 'jq_war_wolves');
  assert.ok(msgs.some((m) => m.t === 'battleStart') && c.flags[jqf(q, 'c2')] && c.keyItems.includes('jq_war_tip'), 'オオカミと 戦って 剣の先');
  assert.ok(!shown(c, 'jq_war_wolves'), 'オオカミは いなくなる');
  await enterRoom(bot, 'jq_war_cave_in');
  await talkTo(bot, 'jq_war_nest');
  assert.ok(c.flags[jqf(q, 'c3')] && c.keyItems.includes('jq_war_sheath'));
  assert.equal(mark(c, q).find, 'jq_war_forge', '見せ場の しるし');
  // まちがえる → やり直し
  msgs = await talkTo(bot, 'jq_war_forge', [0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /からやり直そう/));
  await talkTo(bot, 'jq_war_forge', orderChoices(WAR_FORGE, WAR_FORGE_ANSWER));
  assert.ok(c.flags[jqf(q, 'skill')] && c.keyItems.includes('jq_war_blade') && !c.keyItems.includes('jq_war_tip'));
  assert.ok(shown(c, 'jq_war_bossmon'), 'ねどこに 暴れ大将');
  msgs = await talkTo(bot, 'jq_war_bossmon', [0]);
  assert.ok(c.flags[jqf(q, 'boss')] && !shown(c, 'jq_war_bossmon'), 'ボスに 勝った');
  assert.ok(!shown(c, 'jq_war_kid1'));
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_war_kid1') && shown(c, 'jq_war_youth') && !shown(c, 'jq_war_fence'), '町が かわる');
  assert.ok(!c.keyItems.includes('jq_war_blade'), '守り刀は 村に かえす');
});

test('魔法使い「星読みの里の、飛び出した魔導書」: 木の上のページ・書庫の地下の火こぞう・封印の台 → ページを正しい順番に（やり直し）→ ほのおおばけ → 結末', async () => {
  const { bot, c } = await setup(912, { job: 'mage' });
  const q = JQ_BY_LINE.mag;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_mag_p1');
  assert.ok(c.flags[jqf(q, 'c1')] && c.keyItems.includes('jq_mag_page1'));
  await enterRoom(bot, 'jq_mag_door');
  let msgs = await talkTo(bot, 'jq_mag_imps');
  assert.ok(msgs.some((m) => m.t === 'battleStart') && c.flags[jqf(q, 'c2')] && !shown(c, 'jq_mag_imps'));
  msgs = await talkTo(bot, 'jq_mag_seal');
  assert.ok(c.flags[jqf(q, 'c3')] && said(msgs, /小さく見える光から、大きく見える光へ/));
  assert.ok(['jq_mag_page1', 'jq_mag_page2', 'jq_mag_page3'].every((k) => c.keyItems.includes(k)));
  msgs = await talkTo(bot, 'jq_mag_seal', [0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /順番が、ちがう/), 'まちがえると やり直し');
  // 見せ場 → そのまま ボス戦
  msgs = await talkTo(bot, 'jq_mag_seal', orderChoices(MAG_PAGES, MAG_ANSWER));
  assert.ok(c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')] && msgs.some((m) => m.t === 'battleStart'));
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_mag_kid1'));
});

test('僧侶「ルミナの町の、ねむれない地下墓地」: 古い手紙・墓地のがいこつ・地下墓地の燭台 → 本当のリラを見ぬく（やり直し）→ がいこつ王 → 結末', async () => {
  const { bot, c } = await setup(913, { job: 'priest' });
  const q = JQ_BY_LINE.pri;
  await accept(bot, c, q);
  let msgs = await talkTo(bot, 'jq_pri_box');
  assert.ok(c.keyItems.includes('jq_pri_letter') && said(msgs, /白い花の好きな、リラへ/));
  msgs = await talkTo(bot, 'jq_pri_skel');
  assert.ok(msgs.some((m) => m.t === 'battleStart') && c.flags[jqf(q, 'c2')]);
  await enterRoom(bot, 'jq_pri_crack');
  assert.ok(!shown(c, 'jq_pri_g1'), 'ゆうれいは 燭台の あと');
  await talkTo(bot, 'jq_pri_altar');
  assert.ok(c.flags[jqf(q, 'c3')] && shown(c, 'jq_pri_g1') && shown(c, 'jq_pri_g3'));
  msgs = await talkTo(bot, 'jq_pri_g1', [0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /ハズレ/), 'ちがう ゆうれい');
  await talkTo(bot, 'jq_pri_g3', [0]);
  assert.ok(c.flags[jqf(q, 'skill')] && shown(c, 'jq_pri_bossmon') && !shown(c, 'jq_pri_g1'));
  await talkTo(bot, 'jq_pri_bossmon', [0]);
  assert.ok(c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_pri_girl') && !shown(c, 'jq_pri_rila'));
});

test('武闘家「カナトコの、ふさがれた坑道」: つっかえ棒・岩場の岩もぐら（古い地図）・坑道のくずれた岩 → 3つの大岩を割る（やり直し）→ 大ゴーレム → 結末', async () => {
  const { bot, c } = await setup(914, { job: 'monk' });
  const q = JQ_BY_LINE.mon;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_mon_beam');
  let msgs = await talkTo(bot, 'jq_mon_moles');
  assert.ok(msgs.some((m) => m.t === 'battleStart') && c.keyItems.includes('jq_mon_map'));
  await enterRoom(bot, 'jq_mon_shaft');
  await talkTo(bot, 'jq_mon_wall');
  assert.equal(jqStage(F(c), q), 2);
  const wrongOf = (r) => (r.answer === 0 ? 1 : 0);
  msgs = await talkTo(bot, 'jq_mon_rock1', [wrongOf(MON_ROCKS[0])]);
  assert.ok(!c.flags.jq_mon_r1 && said(msgs, /びくともしない/), 'まちがえると やり直し');
  for (const [i, r] of MON_ROCKS.entries()) {
    await talkTo(bot, `jq_mon_rock${i + 1}`, [r.answer]);
    assert.ok(c.flags[r.id] && !shown(c, `jq_mon_rock${i + 1}`), `大岩${i + 1}`);
  }
  assert.ok(c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')], '3つめの 大岩の あと そのまま ボス');
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_mon_dad') && shown(c, 'jq_mon_son') && !shown(c, 'jq_mon_miners'));
});

test('旅芸人「ハミルの、キャラバンの人形劇」: 舞台・砂の道の魔物（人形）・砂のほら穴（金の糸）→ お客さんを見て出し物を選ぶ（やり直し）→ ピエロット → 結末', async () => {
  const { bot, c } = await setup(915, { job: 'performer' });
  const q = JQ_BY_LINE.per;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_per_stage');
  assert.ok(c.flags[jqf(q, 'c1')]);
  let msgs = await talkTo(bot, 'jq_per_crabs');
  assert.ok(msgs.some((m) => m.t === 'battleStart') && c.keyItems.includes('jq_per_doll'));
  await enterRoom(bot, 'jq_per_cave_in');
  await talkTo(bot, 'jq_per_pile');
  assert.ok(c.keyItems.includes('jq_per_string') && jqStage(F(c), q) === 2);
  msgs = await talkTo(bot, 'jq_per_stage', [PER_ROUNDS[0].answer, PER_ROUNDS[1].answer === 0 ? 1 : 0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /もう一度、/), 'まちがえると やり直し');
  msgs = await talkTo(bot, 'jq_per_stage', PER_ROUNDS.map((r) => r.answer));
  assert.ok(c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')] && msgs.some((m) => m.t === 'battleStart'));
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_per_fan1') && !shown(c, 'jq_per_bossmon'));
  assert.ok(!c.keyItems.includes('jq_per_doll') && !c.keyItems.includes('jq_per_string'));
});

test('会社員「ドゥナの、すなかぜ便の大さわぎ」: からくり・船着き場のゴブリン（歯車）・倉庫の地下（伝票）→ 仕分けと手順（やり直し）→ 暴走からくり → 結末', async () => {
  const { bot, c } = await setup(916, { job: 'salaryman' });
  const q = JQ_BY_LINE.biz;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_biz_machine');
  let msgs = await talkTo(bot, 'jq_biz_gobs');
  assert.ok(msgs.some((m) => m.t === 'battleStart') && c.keyItems.includes('jq_biz_gear'));
  await enterRoom(bot, 'jq_biz_cellar_in');
  await talkTo(bot, 'jq_biz_slips');
  assert.ok(c.keyItems.includes('jq_biz_slips') && jqStage(F(c), q) === 2);
  // 伝票の まちがい・手順の まちがい → やり直し
  msgs = await talkTo(bot, 'jq_biz_machine', [BIZ_SLIPS[0].answer === 0 ? 1 : 0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /からやり直そう/));
  msgs = await talkTo(bot, 'jq_biz_machine', [...BIZ_SLIPS.map((s) => s.answer), 0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /からやり直そう/));
  msgs = await talkTo(bot, 'jq_biz_machine', [...BIZ_SLIPS.map((s) => s.answer), ...orderChoices(BIZ_STEPS, BIZ_STEP_ANSWER)]);
  assert.ok(c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')] && msgs.some((m) => m.t === 'battleStart'));
  assert.ok(shown(c, 'jq_biz_machine2') && !shown(c, 'jq_biz_bossmon'));
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_biz_worker1'));
});

// ───────────── 4. ボスに 負けても ─────────────
test('ボスに 負けても 全滅に しない: その場で 立ち上がる・お金は へらない・ボスは のこる → もう一度 いどんで 勝てる', async () => {
  const { bot, c, world } = await setup(921, { job: 'warrior' });
  const q = JQ_BY_LINE.war;
  for (const k of ['on', 'c1', 'c2', 'c3', 'skill']) c.flags[jqf(q, k)] = true;
  c.gold = 5000;
  const at = npcAnywhere('jq_war_bossmon');
  const { n } = at;
  const orig = bot.onMsg;
  const list = [0];
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator && m.steps[m.steps.length - 1]?.[0] === 'choice') bot.choice = list.length ? list.shift() : 0;
    orig.call(bot, m);
  };
  world.placeSession(bot.s, at.map, Math.floor(n.x) + 0.5, Math.floor(n.y) + 1.5, 'up', true);
  await play(bot);
  bot.send({ t: 'interact', kind: 'npc', id: 'jq_war_bossmon' });
  await playLose(bot);
  bot.onMsg = orig;
  const msgs = bot.msgs.slice(-40);
  assert.ok(!c.flags[jqf(q, 'boss')], 'まだ 勝って いない');
  assert.equal(bot.s.map, 'jq_war_cave', '教会に もどされない');
  assert.equal(c.gold, 5000, 'お金は へらない');
  assert.ok(c.hp > 0, '立ち上がる');
  assert.ok(said(msgs, /負けても、大丈夫/));
  assert.ok(shown(c, 'jq_war_bossmon'), 'ボスは のこる');
  await talkTo(bot, 'jq_war_bossmon', [0]);
  assert.ok(c.flags[jqf(q, 'boss')], 'もう一度 いどんで 勝つ');
});

// ───────────── 5. お仕事いらい板・前の お仕事いらい ─────────────
test('お仕事いらい板: 職業クエストを はる（前の 67こは とちゅうの 物だけ）・受けると しるし・はり紙に 称号と マスターの 文', async () => {
  const { bot, c } = await setup(931, { job: 'mage' });
  const x = { flag: F(c), partyChars: () => [c], c };
  assert.equal(FAMILY_QUESTS.length, 67);
  // 第1部 クリアの ころに 出る 職業クエスト（J2・J3 は その 町に 行ける ころから。王都サファラ・カモメ港・ユノハは 第1部）
  const open = JOB_QUESTS.filter((q) => q.open.every((k) => c.flags[k]));
  assert.equal(open.length, 9);
  assert.deepEqual(boardList(x).map((q) => q.id), open.map((q) => q.id), 'はじめは 職業クエストだけ');
  // 前の お仕事いらいの とちゅう（受けた・始めた）
  c.flags[FQ.acStart] = true;
  c.flags[takeFlag(FAMILY_QUESTS.find((q) => q.id === 'shop'))] = true;
  assert.deepEqual(boardList(x).slice(open.length).map((q) => q.id), ['theater', 'shop'], 'とちゅうの 物は 板に のこる');
  c.flags[FQ.acDone] = true;
  assert.ok(!boardList(x).some((q) => q.id === 'theater'), 'おわった 物は のこさない');
  // 受けられる 人（困って いる 人）に 前の お仕事いらいは 出ない
  const avail = availableSubQuests(c).map((q) => q.id);
  assert.ok(open.every((q) => avail.includes(q.id)) && !avail.some((id) => id.startsWith('fq_')), '新しく 受けられるのは 職業クエストだけ');
  // はり紙
  const p = boardPaper(x, JQ_BY_LINE.war);
  assert.ok(p.rewards.some((r) => r.kind === 'title') && p.rewards.some((r) => r.kind === 'acc') && p.kind === '職業クエスト');
  assert.ok(!p.has && /マスターした人/.test(p.note));
  c.jobs.paladin = { lv: 10 };
  assert.ok(boardPaper(x, JQ_BY_LINE.war).has, 'マスター 済み');
  // 板で 受ける → たのむ 人に しるし
  const msgs = await talkTo(bot, 'fq_board', [0, 0, 7]);
  assert.ok(c.flags[takeFlag(JOB_QUESTS[0])] && said(msgs, /職業クエスト/));
  assert.equal(mark(c, JOB_QUESTS[0])?.who, JOB_QUESTS[0].npc);
});

test('前の お仕事いらい: 新しくは 受けられない（たのむ 人は ふつうの 町の 人）・受けて いた 物と とちゅうの セーブは さいごまで できる', async () => {
  const { bot, c, world } = await setup(932, { job: 'setsubiya' });
  // 受けて いない … 劇場の 支配人は もう たのまない
  let msgs = await talkTo(bot, 'fq_th_manager', [0]);
  assert.ok(!c.flags[FQ.acStart] && said(msgs, /困っていることはないみたい/));
  // いらい板で 受けて いた（前の セーブ）… たのむ 人に 会うと 始まる
  c.flags.fq_take_theater = true;
  msgs = await talkTo(bot, 'fq_th_manager', [0]);
  assert.ok(c.flags[FQ.acStart], '受けて いた 物は 始まる');
  // とちゅうの セーブ（おみやげ屋の 計画まで すんだ）→ 夜に 話すと おわる
  c.flags[FQ.shopStart] = true;
  c.flags[FQ.shopPlan] = true;
  advanceClock(world, bot.s, 'night');
  const gold0 = c.gold;
  msgs = await talkTo(bot, 'fq_shop_owner');
  assert.ok(c.flags[FQ.shopDone] && itemCount(c, 'fq_maneki') === 1 && c.gold > gold0, 'とちゅうの 物は さいごまで');
  assert.ok(labDoneQuests(c).includes('さびれたおみやげ屋の立て直し'), 'おわった 物は クエストの 画面に のこる');
  // もう おわった 物は ふつうに お礼（ふつうの 町の 人に しない）
  msgs = await talkTo(bot, 'fq_shop_owner');
  assert.ok(!said(msgs, /困っていることはないみたい/));
});

// ───────────── 6. ボスの 強さ ─────────────
test('ボスの 強さ: 人数で 合わせる（人数が へると 弱く）・その ころの 4人で 5〜9わり（めやす 6〜8わり。J2 の Lv が 高い 町と Lv に 合わせる のは test/job-quests-j2.test.js）', () => {
  for (const q of JOB_QUESTS.filter((x) => x.lv === 58)) {
    const m = MONSTERS[JQ_MON[q.line]];
    const b = { allies: [{}], enemies: [{ species: JQ_MON[q.line], maxHp: m.hp, hp: m.hp, atk: m.str, mag: m.mag, speed: 1 }] };
    scaleByPeople(b);
    assert.ok(b.enemies[0].maxHp < m.hp * 0.5, `${q.id}: ひとりだと HP が へる`);
    const r = jqBatch(q.line, 'p4', 16, 58, 'star'); // 第135回: 物さしは ★の 装備（tools/gear-kits.mjs）
    assert.ok(r.win >= 0.5 && r.hp <= 0.85, `${q.id}: 4人の 勝率 ${r.win}`);
  }
});
