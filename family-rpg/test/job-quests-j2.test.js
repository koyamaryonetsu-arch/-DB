// 職業クエスト 2.0 の 2回目の 6こ（J2。docs/plan-job-quests-v2.md の J2 実装メモ）
//   1. 表・人・ボス・ごほうび（J1 と ちがう 町・ちがう 見せ場・ちがう しかけ・ちがう ★5）・その 町に 行ける ころから
//   2. 6こ それぞれを 最後まで（受ける → 調べる 3か所 → 見せ場〈まちがえて やり直し〉→ ボスに 勝つ → 結末 → ごほうび・町が かわる）
//   3. ボスの 強さが パーティーの 平均Lv に 合わせて かわる（最低 Lv … その 町の ころ。J1 の 6体も）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, condOk } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { JOB_QUESTS, JQ_BY_LINE, jqf, jqStage } from '../public/js/shared/data/job-quests.js';
import {
  POL_FORKS, KID_RIDDLES, COOK_PARTS, cookCheck, BALL_KINDS, BALL_SWINGS, ballOrder, RAIL_JUNCTIONS, IDOL_ROUNDS,
} from '../public/js/shared/data/job-quests2-scripts.js';
import { POL_TRAIL, KID_FOUND } from '../public/js/shared/maps/job-quests2.js';
import { JQ_ENTRIES } from '../public/js/shared/maps/job-quests.js';
import { JQ_MON, jqLvScale, jqPartyLv, jqLvK, JQ_LV_K } from '../public/js/shared/data/jq-monsters.js';
import { boardList } from '../public/js/shared/data/sidequests-family.js';
import { subQuests } from '../public/js/shared/data/quest-targets.js';
import { labDoneQuests } from '../public/js/shared/data/sidequests.js';
import { QV_ITEM } from '../public/js/shared/data/qv-items.js';
import { itemCount } from '../public/js/shared/stats.js';
import { medalsFound } from '../public/js/shared/data/casino.js';
import { enemyFromSpecies } from '../public/js/shared/battle.js';
import { jqBatch } from '../tools/sim-job-quests.mjs';
import { setup as setup0, talkTo, talkPick, said, npcAnywhere, play } from './fq-helpers.js';

const J2 = ['pol', 'kid', 'cook', 'ball', 'rail', 'idol'];
const J1 = ['war', 'mag', 'pri', 'mon', 'per', 'biz'];
async function setup(seed, job, flags = []) {
  const r = await setup0(seed);
  r.c.job = job;
  r.c.jobs[job] = r.c.jobs[job] || { lv: 1, b: 0 };
  for (const f of flags) r.c.flags[f] = true;
  r.world.sendSelf(r.bot.s);
  return r;
}
const F = (c) => (k) => !!c.flags[k];
const shown = (c, id) => condOk(npcAnywhere(id).n.show, F(c));
const mark = (c, q) => subQuests(c).find((x) => x.name === q.name);
const battled = (msgs) => msgs.some((m) => m.t === 'battleStart');
async function accept(bot, c, q) {
  await talkTo(bot, q.npc, [0]);
  assert.ok(c.flags[jqf(q, 'on')], `${q.id}: 受けた`);
  const m = mark(c, q);
  assert.ok(m && !m.ready && q.clues.some((x) => x.at === m.find), `${q.id}: 調べる 所の しるし`);
}
async function enterRoom(bot, id) {
  await talkTo(bot, id, [0]);
  assert.equal(bot.s.map, JQ_ENTRIES[id].room, `${id}: 中へ`);
}
async function finish(bot, c, q) {
  const gold0 = c.gold, medals0 = medalsFound(c), seed0 = itemCount(c, QV_ITEM.jobSeed);
  assert.equal(jqStage(F(c), q), 4, `${q.id}: ボスの あと`);
  assert.ok(mark(c, q)?.ready, `${q.id}: 知らせに 行く しるし`);
  const msgs = await talkTo(bot, q.npc);
  assert.ok(c.flags[jqf(q, 'done')], `${q.id}: おわった`);
  assert.equal(itemCount(c, q.reward.item), 1, `${q.id}: ★5`);
  assert.equal(itemCount(c, QV_ITEM.jobSeed), seed0 + 2, `${q.id}: 職業の種`);
  assert.equal(c.gold, gold0 + q.reward.gold, `${q.id}: お金`);
  assert.equal(medalsFound(c), medals0 + q.reward.medals, `${q.id}: メダル`);
  assert.ok(said(msgs, new RegExp(`称号「${q.reward.title}」`)), `${q.id}: 称号`);
  assert.ok(labDoneQuests(c).some((n) => n.includes(q.name)), `${q.id}: クエストの 画面`);
  assert.ok(!c.keyItems.some((k) => k.startsWith(`jq_${q.line}_`)), `${q.id}: 大事な物は かえす`);
  await talkTo(bot, q.npc);
  assert.equal(itemCount(c, q.reward.item), 1, `${q.id}: 1回だけ`);
}

// ───────────── 1. 表 ─────────────
test('J2 の 表: 6つの 系統・J1 と かぶらない 町・ちがう ボスの しかけ・ちがう ★5・その 町に 行ける ころから', () => {
  assert.equal(JOB_QUESTS.length, 16, 'J3 で 4こ ふえた（test/job-quests-j3.test.js）');
  const qs = J2.map((l) => JQ_BY_LINE[l]);
  assert.deepEqual(qs.map((q) => q.roots[0]), ['civil_local', 'schoolkid', 'cook', 'ballplayer', 'railman', 'idol']);
  assert.equal(new Set(JOB_QUESTS.map((q) => q.town)).size, 16, '16の 町は ばらばら');
  // 町の マップも J1 と かぶらない
  const mapOf = (q) => npcAnywhere(q.npc).map;
  const j1Maps = new Set(J1.map((l) => mapOf(JQ_BY_LINE[l])));
  assert.ok(qs.filter((q) => !j1Maps.has(mapOf(q))).length >= 4, 'ほとんど ちがう 地方');
  // しかけ（ボスの 技の 形）は 6体 ちがう
  const kinds = qs.map((q) => {
    const m = MONSTERS[JQ_MON[q.line]];
    if (m.mirage) return 'mirage';
    const types = m.actions.map((a) => ABILITIES[a.id]?.effect?.type).filter(Boolean);
    const ab = m.actions.map((a) => ABILITIES[a.id]).find((a) => a?.effect?.chant || ['callHelp', 'drainHp', 'burrow', 'stance'].includes(a?.effect?.type));
    return ab?.effect?.chant ? 'chant' : ab?.effect?.type || types.join();
  });
  assert.deepEqual(kinds, ['callHelp', 'mirage', 'drainHp', 'chant', 'burrow', 'stance']);
  // ★5 は どれも ちがう 強さの 組み合わせ
  const sig = JOB_QUESTS.map((q) => JSON.stringify([ITEMS[q.reward.item].bonus, ITEMS[q.reward.item].resist, ITEMS[q.reward.item].crit, ITEMS[q.reward.item].mpRegen]));
  assert.equal(new Set(sig).size, 16);
  for (const q of qs) {
    const enc = FIXED_ENCOUNTERS[`jq_${q.line}_boss`];
    assert.ok(enc.loseOk && enc.boss && !enc.canFlee && enc.partyLv === q.lv, `${q.id}: ボス戦（いちばん 低い Lv は その 町の ころ）`);
    assert.ok(q.lv >= 58);
  }
  // いらい板: 第1部 クリアでは 地方公務員だけ。あとの 町は 行ける ころから
  const ids = (flags) => boardList({ flag: (k) => flags.includes(k), partyChars: () => [] }).map((q) => q.id).filter((id) => /^jq_(pol|kid|cook|ball|rail|idol)$/.test(id));
  assert.deepEqual(ids(['c5_clear']), ['jq_pol']);
  assert.deepEqual(ids(['c5_clear', 'c9_starfall', 'c9_act2']), ['jq_pol', 'jq_kid', 'jq_cook']);
  assert.deepEqual(ids(['c5_clear', 'c9_starfall', 'c9_act2', 'c12c_village', 'c13a_start', 'c13b_start']), qs.map((q) => q.id));
  const c0 = { flags: { c5_clear: true } };
  assert.ok(!shown(c0, 'jq_kid_host') && shown(c0, 'jq_pol_host'), 'たのむ 人も 行ける ころから');
});

// ───────────── 2. 6こを 最後まで ─────────────
test('地方公務員「王都サファラの、夜の宝石泥棒」: 窓（手袋）・砂ハゲタカ（金のすず）・地下水路のかくれが → 足跡をたどる（まちがえると最初から）→ 大泥棒（子分を呼ぶ）→ 結末', async () => {
  const { bot, c } = await setup(951, 'civil_local');
  const q = JQ_BY_LINE.pol;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_pol_window');
  assert.ok(c.flags[jqf(q, 'c1')] && c.keyItems.includes('jq_pol_glove'));
  let msgs = await talkTo(bot, 'jq_pol_birds');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')] && !shown(c, 'jq_pol_birds'));
  await enterRoom(bot, 'jq_pol_well');
  await talkTo(bot, 'jq_pol_den');
  assert.equal(jqStage(F(c), q), 2);
  assert.ok(shown(c, 'jq_pol_fp0') && !shown(c, 'jq_pol_fp1'), '宝石屋の前の 足跡だけ');
  // 1つめは 正しく → 2つめで まちがえる → たどった しるしが 消える
  await talkTo(bot, 'jq_pol_fp0', [POL_FORKS[0].answer]);
  assert.ok(c.flags[POL_TRAIL[0]] && shown(c, 'jq_pol_fp1'), '市場の 足跡が 見える');
  msgs = await talkTo(bot, 'jq_pol_fp1', [POL_FORKS[1].answer === 0 ? 1 : 0]);
  assert.ok(!c.flags[POL_TRAIL[0]] && !shown(c, 'jq_pol_fp1') && said(msgs, /もう一度たどろう/), 'まちがえると 最初から');
  // 町を 歩いて 3つの 分かれ道を たどる → 行き止まりで 大泥棒
  for (let i = 0; i < POL_FORKS.length; i++) {
    await talkTo(bot, `jq_pol_fp${i}`, [POL_FORKS[i].answer]);
    assert.ok(c.flags[POL_TRAIL[i]], `分かれ道 ${i + 1}`);
  }
  assert.ok(shown(c, 'jq_pol_fp3'));
  msgs = await talkTo(bot, 'jq_pol_fp3');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')], '行き止まりで そのまま ボス');
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_pol_jeweler') && shown(c, 'jq_pol_kid') && !shown(c, 'jq_pol_window'), '町が かわる');
});

test('小学生「ホシフル村の、なぞなぞかくれんぼ」: 黒板・カラス・ひみつ基地（なぞなぞの紙3まい）→ なぞなぞをといて村を歩いて宝物を探す → いたずら大ザル（分身）→ 結末', async () => {
  const { bot, c } = await setup(952, 'schoolkid', ['c9_starfall']);
  const q = JQ_BY_LINE.kid;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_kid_board');
  let msgs = await talkTo(bot, 'jq_kid_crows');
  assert.ok(battled(msgs) && c.keyItems.includes('jq_kid_q2'));
  await enterRoom(bot, 'jq_kid_base_in');
  await talkTo(bot, 'jq_kid_base');
  assert.ok(['jq_kid_q1', 'jq_kid_q2', 'jq_kid_q3'].every((k) => c.keyItems.includes(k)) && jqStage(F(c), q) === 2);
  // タケルが なぞなぞを 読む（答えの 場所は 地図に 出さない）
  msgs = await talkTo(bot, q.npc);
  assert.ok(KID_RIDDLES.every((r) => said(msgs, new RegExp(r.split('\n')[0]))));
  assert.equal(mark(c, q).find, q.skill.at);
  for (let i = 0; i < 3; i++) {
    msgs = await talkTo(bot, `jq_kid_s${i + 1}`);
    assert.ok(c.flags[KID_FOUND[i]], `宝物 ${i + 1}`);
  }
  assert.ok(battled(msgs) && c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')] && c.keyItems.includes('jq_kid_treasure'), '3つめで 大ザル');
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_kid_friend') && shown(c, 'jq_kid_k1') && !shown(c, 'jq_kid_board'));
});

test('料理人「ヒカリゴケの里の、光るなべ」: 大なべ（レシピ）・モグラ（ヒカリダケ）・食料庫（みるく）→ 材料を組み合わせる（だめな理由を言ってやり直し）→ 大モグラ（つまみ食い）→ 結末', async () => {
  // 組み合わせの きまり（からい・かたい・にごる・光が 足りない）。こたえは 2とおり
  assert.match(cookCheck(2, 1, 2), /からーい/);
  assert.match(cookCheck(1, 1, 2), /かたくて/);
  assert.equal(cookCheck(1, 2, 2), null, '岩キノコは みるくで にこめば よい');
  assert.match(cookCheck(0, 0, 2), /光を消して/);
  assert.match(cookCheck(0, 1, 1), /光る材料を、2つ/);
  assert.equal(cookCheck(0, 1, 2), null);
  const { bot, c } = await setup(953, 'cook', ['c9_starfall', 'c9_act2']);
  const q = JQ_BY_LINE.cook;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_cook_pot');
  assert.ok(c.keyItems.includes('jq_cook_recipe'));
  let msgs = await talkTo(bot, 'jq_cook_moles');
  assert.ok(battled(msgs) && c.keyItems.includes('jq_cook_kinoko'));
  await enterRoom(bot, 'jq_cook_store_in');
  await talkTo(bot, 'jq_cook_shelf');
  assert.equal(jqStage(F(c), q), 2);
  msgs = await talkTo(bot, 'jq_cook_pot', [0, 0, 2]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /光を消して/) && said(msgs, /作り直そう/), 'まちがえると 理由と やり直し');
  msgs = await talkTo(bot, 'jq_cook_pot', [0, 1, 2]);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')], 'できあがると 大モグラ');
  assert.ok(shown(c, 'jq_cook_pot2') && !shown(c, 'jq_cook_bossmon'));
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_cook_kid'));
  assert.equal(COOK_PARTS.length, 3);
});

test('プロ野球選手「かれ川の村の、川原の野球」: ノート・ハゲタカ（ボール）・ひみつの練習場（くせ3つ）→ くせを見て打つ・当てる・見送る（三振でやり直し）→ 大ガエル（魔球のかまえ）→ 結末', async () => {
  const { bot, c } = await setup(954, 'ballplayer', ['c9_starfall', 'c9_act2', 'c12c_village']);
  const q = JQ_BY_LINE.ball;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_ball_note');
  let msgs = await talkTo(bot, 'jq_ball_birds');
  assert.ok(battled(msgs) && c.keyItems.includes('jq_ball_ball'));
  await enterRoom(bot, 'jq_ball_pipe');
  await talkTo(bot, 'jq_ball_watch');
  assert.equal(jqStage(F(c), q), 2);
  // 球の じゅんは 打席の たびに かわる。しっぽの 球は 3球目から・1球目で いきなり 終わらない
  const orders = new Set(Array.from({ length: 60 }, () => ballOrder().slice(0, 5).join()));
  assert.ok(orders.size >= 4 && [...orders].every((o) => !o.split(',').slice(0, 2).includes('tail') && o.includes('tail')), '毎回 同じ じゅんばんに しない');
  const swing = (ok) => (labels, ask, texts) => {
    const kind = Object.values(BALL_KINDS).find((k) => texts.at(-1).includes(k.look));
    return ok ? kind.answer : (kind.answer + 1) % BALL_SWINGS.length;
  };
  msgs = await talkPick(bot, 'jq_ball_plate', swing(false));
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /ワン/) && said(msgs, /ツー/) && said(msgs, /さんしん/) && said(msgs, /打席に立てる/), '3つ まちがえて さんしん');
  msgs = await talkPick(bot, 'jq_ball_plate', swing(true));
  assert.ok(said(msgs, /サヨナラ勝ち/) && battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_ball_kid1') && !shown(c, 'jq_ball_plate'));
});

test('鉄道員「ハーベスタの、実りのトロッコ」: トロッコ（線路の図）・ネズミ（レバーの取っ手）・トンネル（切れた線路）→ 分かれ道の切りかえ（まちがえると止まる）→ 大ネズミ（もぐる）→ 結末', async () => {
  const { bot, c } = await setup(955, 'railman', ['c9_starfall', 'c9_act2', 'c12c_village', 'c13a_start']);
  const q = JQ_BY_LINE.rail;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_rail_cart');
  let msgs = await talkTo(bot, 'jq_rail_rats');
  assert.ok(battled(msgs) && c.keyItems.includes('jq_rail_grip'));
  await enterRoom(bot, 'jq_rail_tunnel_in');
  await talkTo(bot, 'jq_rail_holes');
  assert.equal(jqStage(F(c), q), 2);
  const right = RAIL_JUNCTIONS.map((j) => j.answer);
  msgs = await talkTo(bot, 'jq_rail_lever', [right[0], right[1], 1 - right[2]]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /線路が切れている/) && said(msgs, /もう一度/), '切れた 線路で 止まる');
  msgs = await talkTo(bot, 'jq_rail_lever', right);
  assert.ok(said(msgs, /食料庫に着いた/) && battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_rail_kid'));
});

test('アイドル「ランプールの、光の歌」: 大ランプ（楽譜）・コウモリ（楽譜の残り）・衣装部屋（ペンライト）→ ランプの色と音を覚えて歌う（外れると最初から）→ かげの歌い手（歌い返しの構え）→ 結末', async () => {
  const { bot, c } = await setup(956, 'idol', ['c9_starfall', 'c9_act2', 'c12c_village', 'c13a_start', 'c13b_start']);
  const q = JQ_BY_LINE.idol;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_idol_lamp');
  let msgs = await talkTo(bot, 'jq_idol_bats');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')]);
  await enterRoom(bot, 'jq_idol_cellar_in');
  await talkTo(bot, 'jq_idol_trunk');
  assert.equal(jqStage(F(c), q), 2);
  // 合図を 見せてから 選ぶ（選たくしの 前に 色の 合図）
  msgs = await talkTo(bot, 'jq_idol_stage', [...IDOL_ROUNDS[0], (IDOL_ROUNDS[1][0] + 1) % 4]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /音が外れた/) && said(msgs, /やり直せる/), '外れると 最初から');
  assert.ok(msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor' && st[2].sprite === 'mon:jq_light_r')), 'ランプは 画面で 光る（文では 言わない）');
  assert.ok(!said(msgs, /赤！/));
  msgs = await talkTo(bot, 'jq_idol_stage', IDOL_ROUNDS.flat());
  assert.ok(battled(msgs) && c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_idol_lamp2') && !shown(c, 'jq_idol_lamp') && shown(c, 'jq_idol_fan1'));
});

test('条件: だれも その 系統で ないと 見せ場で「〇〇をマスターした人が…」。マスター 済みなら できる（J2 の 足跡）', async () => {
  const { bot, c } = await setup(957, 'warrior');
  const q = JQ_BY_LINE.pol;
  for (const k of ['on', 'c1', 'c2', 'c3']) c.flags[jqf(q, k)] = true;
  let msgs = await talkTo(bot, 'jq_pol_fp0', [POL_FORKS[0].answer]);
  assert.ok(said(msgs, /地方公務員をマスターした人が、パーティーにいれば/) && !c.flags[POL_TRAIL[0]]);
  c.jobs.police = { lv: 10, b: 999 };
  msgs = await talkTo(bot, 'jq_pol_fp0', [POL_FORKS[0].answer]);
  assert.ok(c.flags[POL_TRAIL[0]], '警察官を マスター 済み');
});

// ───────────── 3. Lv に 合わせる ─────────────
test('ボスの 強さ: いっしょに 戦う 人の 平均Lv（最低 その 町の ころ）に 合わせて 強く なる（J1 の 6体も）', async () => {
  // 平均Lv（魔物の 仲間は 数えない・最低 Lv）
  assert.equal(jqPartyLv([{ level: 150 }, { level: 170 }, { level: 40, species: 'slime' }], 58), 160);
  assert.equal(jqPartyLv([{ level: 30 }], 58), 58);
  assert.equal(jqPartyLv([{ level: 120 }], 136), 136);
  // 表は Lv が 上がるほど 強い（HP・守り・ダメージ）
  for (let i = 1; i < JQ_LV_K.length; i++) for (const k of [1, 2, 4, 5]) assert.ok(JQ_LV_K[i][k] >= JQ_LV_K[i - 1][k]);
  assert.equal(jqLvK(58).hp, 1);
  // 第135回: Lv130 → 131 の 段差は ない（となりの Lv との 差は 1わり まで。超級職で そろう Lv66〜80 だけ 少し 急）
  for (const line of [...J1, ...J2]) for (let L = 70; L < 180; L++) {
    const [a, b] = [L, L + 1].map((l) => jqLvScale(enemyFromSpecies(JQ_MON[line]), l));
    const hit = (m) => m.atk * m.dmgK * m.speed;
    assert.ok(Math.abs(hit(b) / hit(a) - 1) < (L < 80 ? 0.25 : 0.1) && Math.abs(b.maxHp / a.maxHp - 1) < 0.05 && Math.abs(b.dfn / a.dfn - 1) < 0.05, `${line} Lv${L}`);
  }
  for (const line of [...J1, ...J2]) {
    const sp = JQ_MON[line];
    const at = (L) => jqLvScale(enemyFromSpecies(sp), L);
    const a = at(58), b = at(120), z = at(180);
    assert.equal(a.maxHp, MONSTERS[sp].hp, `${line}: Lv58 は 表の まま`);
    // 第135回: HP は 魔物ごとに ちがう（Lv が 上がると 戦いが 長く なりすぎる ボスは へらす）。攻撃の 強さ（攻撃 × ダメージの 倍率 × 速さ）と 守りは かならず ふえる
    const hit = (m) => m.atk * (m.dmgK || 1) * (m.speed || 1);
    assert.ok(hit(b) > hit(a) * 2 && hit(z) > hit(b), `${line}: 攻撃の 強さ ${[a, b, z].map((m) => Math.round(hit(m)))}`);
    assert.ok(z.dfn > b.dfn && b.dfn > a.dfn && z.atk > b.atk && b.atk > a.atk, `${line}: 守り・攻撃`);
    assert.equal(z.lv, 180);
  }
  // 戦いの 中で: Lv170 の 2人と 戦うと ボスは Lv170（world/battles.js の startFixedBattle）
  const { bot, c, world } = await setup0(958);
  c.level = 170;
  const q = JQ_BY_LINE.war;
  for (const k of ['on', 'c1', 'c2', 'c3', 'skill']) c.flags[jqf(q, k)] = true;
  world.sendSelf(bot.s);
  const at = npcAnywhere('jq_war_bossmon');
  world.placeSession(bot.s, at.map, Math.floor(at.n.x) + 0.5, Math.floor(at.n.y) + 1.5, 'up', true);
  await play(bot);
  let seen = null;
  const orig = bot.onMsg;
  bot.onMsg = (m) => {
    if (m.t === 'script' && !m.spectator && m.steps[m.steps.length - 1]?.[0] === 'choice') bot.choice = 0;
    if (m.t === 'battleStart' && !seen) seen = [...world.battles.values()][0]?.battle.enemies[0];
    orig.call(bot, m);
  };
  bot.send({ t: 'interact', kind: 'npc', id: 'jq_war_bossmon' });
  await play(bot);
  bot.onMsg = orig;
  assert.ok(seen && seen.lv === 170 && seen.atk > MONSTERS.jq_b_yeti.str * 1.8, `Lv170 の 人と 戦う ボス: Lv${seen?.lv} 攻撃 ${seen?.atk}`);
  assert.ok(c.flags[jqf(q, 'boss')]);
});

test('ボスの 強さ（sim）: 12体 どれも いろいろな Lv の 4人・完全オートで 勝てるが 楽勝では ない（めやす ★の 装備で 7〜9わり。第135回に 作れない 装備の 物さしを 直した）', () => {
  const lvs = { war: [58, 150], mag: [100, 180], pri: [80, 120], mon: [58, 180], per: [100, 150], biz: [80, 180], pol: [58, 120], kid: [100, 180], cook: [100, 150], ball: [133, 180], rail: [136, 165], idol: [138, 180] };
  for (const [line, list] of Object.entries(lvs)) {
    for (const lv of list) {
      const r = jqBatch(line, 'p4', 16, lv, 'star');
      assert.ok(r.win >= 0.5 && r.hp <= 0.88, `${line} Lv${lv}: 4人の 勝率 ${r.win}`);
    }
  }
});
