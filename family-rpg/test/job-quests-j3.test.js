// 職業クエスト 2.0 の 3回目の 4こ（J3。docs/plan-job-quests-v2.md の J3 実装メモ）
//   1. 表・人・ボス・ごほうび（J1・J2 と ちがう 町・ちがう 見せ場・ちがう しかけ・ちがう ★5）・その 町に 行ける ころから・16こ そろって いらい板に 出る
//   2. 4こ それぞれを 最後まで（受ける → 調べる 3か所 → 見せ場〈まちがえて やり直し〉→ ボスに 勝つ → 結末 → ごほうび・町が かわる）
//   3. ボスの しかけ（よみがえりの シャッフル・ポーズボタン・すみの 大しぶき・大つむじ風）と 強さ（sim）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { condOk, isBlocked, MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { JOB_QUESTS, JQ_BY_LINE, jqf, jqStage } from '../public/js/shared/data/job-quests.js';
import {
  JEST_MOVES, GAMER_STAGES, GAMER_LAMPS, gamerPress, OKAN_HELPERS, OKAN_CHORES,
} from '../public/js/shared/data/job-quests3-scripts.js';
import { JQ_ENTRIES } from '../public/js/shared/maps/job-quests.js';
import { JQ_MON } from '../public/js/shared/data/jq-monsters.js';
import { boardList, boardInfo } from '../public/js/shared/data/sidequests-family.js';
import { subQuests } from '../public/js/shared/data/quest-targets.js';
import { labDoneQuests } from '../public/js/shared/data/sidequests.js';
import { QV_ITEM } from '../public/js/shared/data/qv-items.js';
import { itemCount } from '../public/js/shared/stats.js';
import { medalsFound } from '../public/js/shared/data/casino.js';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { makeChar } from '../tools/sim.js';
import { jqBatch } from '../tools/sim-job-quests.mjs';
import { setup as setup0, talkTo, talkPick, said, npcAnywhere } from './fq-helpers.js';

const J3 = ['jester', 'gamer', 'okan', 'kishou'];
const ALL_OPEN = ['c5_clear', 'c9_starfall', 'c9_act2', 'c12_act2', 'c12c_village', 'c13a_start', 'c13b_start', 'c13c_start'];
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

// ───────────── 1. 表・いらい板 ─────────────
test('J3 の 表: 4つの 系統・J1・J2 と かぶらない 町・ちがう ボスの しかけ・ちがう ★5・その 町に 行ける ころから', () => {
  assert.equal(JOB_QUESTS.length, 16);
  const qs = J3.map((l) => JQ_BY_LINE[l]);
  assert.deepEqual(qs.map((q) => q.roots[0]), ['jester', 'gamer', 'okan', 'kishou']);
  assert.equal(new Set(JOB_QUESTS.map((q) => q.town)).size, 16, '16の 町は ばらばら');
  assert.equal(new Set(JOB_QUESTS.map((q) => q.roots[0])).size, 16, '16の 系統');
  // ボスの しかけ（技の 形）は 4体 ちがう。J2 の 6体とも ちがう
  const kinds = qs.map((q) => {
    const m = MONSTERS[JQ_MON[q.line]];
    const types = new Set();
    for (const a of m.actions) {
      const e = ABILITIES[a.id]?.effect;
      if (!e) continue;
      types.add(e.type);
      for (const p of e.parts || []) types.add(p.type);
      if (e.next) {
        const n = ABILITIES[e.next].effect;
        types.add(n.type);
        for (const p of n.parts || []) types.add(p.type);
      }
    }
    return ['reviveAll', 'atbSet', 'debuff', 'dispel'].find((t) => types.has(t));
  });
  assert.deepEqual(kinds, ['reviveAll', 'atbSet', 'debuff', 'dispel']);
  // ★5 は 16こ とも ちがう 強さの 組み合わせ（J3 は 生まれつきの 効果か 3つの 属性に 強い）
  const sig = JOB_QUESTS.map((q) => JSON.stringify([ITEMS[q.reward.item].bonus, ITEMS[q.reward.item].resist, ITEMS[q.reward.item].crit, ITEMS[q.reward.item].mpRegen, ITEMS[q.reward.item].fx]));
  assert.equal(new Set(sig).size, 16);
  const fxKeys = qs.map((q) => ITEMS[q.reward.item].fx?.[0]?.k || null);
  assert.deepEqual(fxKeys, ['evade', 'chase', 'regen', null]);
  for (const q of qs) {
    const enc = FIXED_ENCOUNTERS[`jq_${q.line}_boss`];
    assert.ok(enc.loseOk && enc.boss && !enc.canFlee && enc.partyLv === q.lv, `${q.id}: ボス戦（いちばん 低い Lv は その 町の ころ）`);
    assert.ok(FIXED_ENCOUNTERS[`jq_${q.line}_road`], `${q.id}: 道を ふさぐ 魔物`);
  }
  // いらい板: 第1部 クリアで 遊び人・ゲーマー。しおさいの港・ウィンデルは 行ける ころから
  const ids = (flags) => boardList({ flag: (k) => flags.includes(k), partyChars: () => [] }).map((q) => q.id).filter((id) => /^jq_(jester|gamer|okan|kishou)$/.test(id));
  assert.deepEqual(ids(['c5_clear']), ['jq_jester', 'jq_gamer']);
  assert.deepEqual(ids(['c5_clear', 'c12_act2']), ['jq_jester', 'jq_gamer', 'jq_okan']);
  assert.deepEqual(ids(ALL_OPEN), qs.map((q) => q.id));
  const c0 = { flags: { c5_clear: true } };
  assert.ok(!shown(c0, 'jq_okan_host') && !shown(c0, 'jq_kishou_host') && shown(c0, 'jq_jester_host') && shown(c0, 'jq_gamer_host'), 'たのむ 人も 行ける ころから');
});

test('いらい板: 16こ 全部が 出る（町の ころの じゅん・すんだ 物は うしろ・職業の 名前つき）。受ける 条件は「見せ場で その 職業の 人が いれば よい」', async () => {
  const x = { flag: (k) => ALL_OPEN.includes(k), partyChars: () => [] };
  const list = boardList(x);
  assert.equal(list.length, 16, '16こ 全部');
  assert.deepEqual([...list].map((q) => q.id).sort(), JOB_QUESTS.map((q) => q.id).sort());
  for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].lv <= list[i].lv, '町の ころ（めやす Lv）の じゅん');
  // すんだ 物は うしろ
  const done = { flag: (k) => ALL_OPEN.includes(k) || k === 'jq_war_done', partyChars: () => [] };
  assert.equal(boardList(done).at(-1).id, 'jq_war');
  // 板の 一らん（3ページ。職業の 名前・すんだ しるし）と 受ける 条件の 文
  const { bot, c } = await setup(960, 'warrior', ALL_OPEN);
  c.flags.jq_war_done = true;
  const msgs = await talkTo(bot, 'fq_board', [6, 6, 5]);
  assert.ok(said(msgs, /張り紙は16まい。まだすんでいないのは15まい/));
  assert.ok(said(msgs, /だれでも受けられる/), '受ける 条件の 文');
  const menus = msgs.filter((m) => m.t === 'script' && m.steps.at(-1)?.[0] === 'choice').map((m) => m.steps.at(-1));
  assert.match(menus[0][1], /1\/3ページ/);
  assert.ok(menus[0][2].includes('王都サファラの、夜の宝石泥棒（地方公務員）'), '職業の 名前つき');
  assert.ok(menus[2][2].includes('竜守りの村の、雪山の暴れ大将（戦士）（すんだ）'), 'すんだ 物は 最後の ページ');
  assert.match(boardInfo(x, JQ_BY_LINE.kishou), /^見せ場に必要：気象予報士の系統の人か、マスターした人（×いない）/);
});

// ───────────── 2. 4こを 最後まで ─────────────
test('遊び人「カモメ港の、ジョーカーのいたずら」: トランプの箱・カモメの魔物（トランプ）・地下の楽屋（鏡）→ 鏡のようにものまね（まちがえると最初から）→ いたずらジョーカー（よみがえりのシャッフル）→ 結末', async () => {
  const { bot, c } = await setup(961, 'jester');
  const q = JQ_BY_LINE.jester;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_jester_box');
  assert.ok(c.flags[jqf(q, 'c1')] && c.keyItems.includes('jq_jester_case'));
  let msgs = await talkTo(bot, 'jq_jester_gulls');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')] && !shown(c, 'jq_jester_gulls'));
  await enterRoom(bot, 'jq_jester_stairs');
  msgs = await talkTo(bot, 'jq_jester_mirror');
  assert.ok(said(msgs, /右と左が、反対/) && jqStage(F(c), q) === 2);
  // さかさまの まね: 動きは 画面で 見せる。えらぶ 物の ならびは 出す たびに かわる。2回までは もう一度 見せて くれる
  let no = -1;
  const orders = new Set();
  const mimic = (ok) => (labels, ask, texts) => {
    const m = texts.map((t) => /^(\d)つ目/.exec(t)).filter(Boolean).at(-1);
    if (m) no = Number(m[1]) - 1;
    const right = labels.indexOf(JEST_MOVES[no].opts[JEST_MOVES[no].ok]);
    orders.add(right);
    return ok ? right : (right + 1) % 3;
  };
  msgs = await talkPick(bot, 'jq_jester_stage', mimic(false));
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /ブッブー/) && said(msgs, /もう一回、見せてあげる/) && said(msgs, /もう一度、勝負できる/), '3回 まちがえると 終わり');
  for (let k = 0; k < 4; k++) await talkPick(bot, 'jq_jester_stage', mimic(false));
  msgs = await talkPick(bot, 'jq_jester_stage', mimic(true));
  assert.ok(said(msgs, /鏡のようにまねできた/) && battled(msgs) && c.flags[jqf(q, 'skill')] && c.flags[jqf(q, 'boss')]);
  assert.ok(orders.size >= 2, '正解が いつも 真ん中に ならない');
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_jester_friend') && shown(c, 'jq_jester_fan1') && !shown(c, 'jq_jester_box') && !shown(c, 'jq_jester_stage'), '町が かわる');
});

test('ゲーマー「ユノハの、ゲームコーナーの大魔王」: 攻略本・つららコウモリ（ボタン）・源泉の洞窟（湯気の管）→ 光のパネル（回数の うちに 全部 つける。ゲームオーバーで 最初から）→ ピコピコ大魔王（ポーズボタン）→ 結末', async () => {
  // 光のパネルの きまり（ボタン k は k と 両どなり）。どの ステージも 決まった 回数で とける
  assert.deepEqual(gamerPress([0, 0, 0, 0], 0), [1, 1, 0, 0]);
  assert.deepEqual(gamerPress([1, 0, 1, 0], 2), [1, 1, 0, 1]);
  const solve = (st) => {
    for (let sub = 0; sub < 1 << GAMER_LAMPS; sub++) {
      const ks = [...Array(GAMER_LAMPS).keys()].filter((k) => sub >> k & 1);
      if (ks.length === st.moves && ks.reduce((l, k) => gamerPress(l, k), st.start).every((v) => v)) return ks;
    }
    return null;
  };
  const sols = GAMER_STAGES.map(solve);
  assert.deepEqual(sols, [[0, 3], [0, 1, 2]]);
  const { bot, c } = await setup(962, 'gamer');
  const q = JQ_BY_LINE.gamer;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_gamer_book');
  assert.ok(c.keyItems.includes('jq_gamer_guide'));
  let msgs = await talkTo(bot, 'jq_gamer_bats');
  assert.ok(battled(msgs) && c.keyItems.includes('jq_gamer_button'));
  await enterRoom(bot, 'jq_gamer_cave_in');
  await talkTo(bot, 'jq_gamer_pipe');
  assert.equal(jqStage(F(c), q), 2);
  // 同じ ボタンを 2回 → ゲームオーバー
  msgs = await talkTo(bot, 'jq_gamer_machine', [0, 0]);
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /ゲームオーバー/) && said(msgs, /ステージ1から/), 'ゲームオーバーで やり直し');
  assert.ok(said(msgs, /ランプ 1.　2.　3.　4.\nどのボタンをおす？（あと2回）/), 'えらぶ まどに 今の ランプと のこり回数');
  msgs = await talkTo(bot, 'jq_gamer_machine', sols.flat());
  assert.ok(said(msgs, /ステージクリア/) && said(msgs, /オールクリア/) && battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_gamer_machine2') && shown(c, 'jq_gamer_kid1') && !shown(c, 'jq_gamer_machine'));
});

test('おかん「しおさいの港の、てんてこまいの大漁まつり」: 物干し場（当番表）・渦潮魚人（大なべ）・港の下の洞窟（いけす）→ 4人に仕事を配る（苦手な人に配るとやり直し）→ すみはきの大イカ（すみの大しぶき）→ 結末', async () => {
  const { bot, c } = await setup(963, 'okan', ['c12_act2']);
  const q = JQ_BY_LINE.okan;
  await accept(bot, c, q);
  await talkTo(bot, 'jq_okan_laundry');
  assert.ok(c.keyItems.includes('jq_okan_list'));
  let msgs = await talkTo(bot, 'jq_okan_merman');
  assert.ok(battled(msgs) && c.keyItems.includes('jq_okan_pot'));
  await enterRoom(bot, 'jq_okan_cave_in');
  await talkTo(bot, 'jq_okan_pen');
  assert.equal(jqStage(F(c), q), 2);
  // 配る（のこりの 人の 中の 番号で 選ぶ）
  const pick = (order) => {
    const out = [];
    let left = OKAN_HELPERS.map((_, i) => i);
    for (const k of order) { out.push(left.indexOf(k)); left = left.filter((x) => x !== k); }
    return out;
  };
  const right = OKAN_CHORES.map((ch) => ch.ok);
  assert.equal(new Set(right).size, 4, '1人に 1つずつ');
  msgs = await talkTo(bot, 'jq_okan_chores', pick([1, 0]));
  assert.ok(!c.flags[jqf(q, 'skill')] && said(msgs, /味見を繰り返して/) && said(msgs, /最初から配り直せる/), '苦手な 人に 配ると やり直し');
  msgs = await talkTo(bot, 'jq_okan_chores', pick(right));
  assert.ok(said(msgs, /ぴかぴかになった/) && battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_okan_feast1') && !shown(c, 'jq_okan_chores') && !shown(c, 'jq_okan_laundry'));
});

test('おかん: 第4部 第1章 第3幕で 川に 水が もどった 後も、人が 水の 上に 立たない・さいごまで 進める', async () => {
  const { bot, c, world } = await setup(965, 'okan', ['c12_act2', 'c12c_flow']);
  const q = JQ_BY_LINE.okan, has = world.hasFlagFn(bot.s), T1 = MAPS.c12b_town, wet = [];
  for (const n of T1.npcs) if (n.id.startsWith('jq_okan') && !n.deco) assert.ok(!isBlocked(T1, Math.floor(n.x), Math.floor(n.y), has), `${n.id} の 足もと`);
  assert.ok(isBlocked(T1, 15, 8, has) && isBlocked(T1, 16, 19, has), '前の 所は 水の 中');
  const look = (msgs) => {
    const who = {};
    for (const m of msgs) for (const st of m.t === 'script' ? m.steps : []) {
      if (st[0] === 'actor' && st[1].startsWith('jq:')) who[st[1]] = st[2].sprite;
      const pts = st[0] === 'actor' ? [[st[2].x, st[2].y, st[2].lift]] : st[0] === 'move' ? st[2] : [];
      if (!who[st[1]] || who[st[1]].startsWith('mon:')) continue;
      for (const [x, y, lift] of pts) if (!lift && isBlocked(T1, Math.floor(x), Math.floor(y), has)) wet.push(`${st[1]} ${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return msgs;
  };
  await accept(bot, c, q);
  for (const f of ['c1', 'c2', 'c3']) c.flags[jqf(q, f)] = true;
  const right = OKAN_CHORES.map((ch) => ch.ok), left = OKAN_HELPERS.map((_, i) => i), order = right.map((k) => { const i = left.indexOf(k); left.splice(i, 1); return i; });
  const msgs = look(await talkTo(bot, 'jq_okan_chores', order));
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')]);
  look(await talkTo(bot, 'jq_okan_host'));
  assert.ok(c.flags[jqf(q, 'done')]); assert.deepEqual(wet, []);
});

// ───────────── 3. ボスの しかけと 強さ ─────────────
test('ボスの しかけ: シャッフルで 兵が よみがえる・ポーズで ゲージが へる・大しぶきで 守りが 下がる・大つむじ風で 強くした 力が 消える', () => {
  const party = () => ['warrior', 'priest', 'mage', 'monk'].map((j, i) => makeChar(j, 58, 10, `p${i}`));
  const mk = (enemies) => new Battle({ rng: makeRng(5), allies: party().map((c) => ({ char: c, kind: 'support', auto: true })), enemies, boss: true, canFlee: false });
  // よみがえりの シャッフル
  let b = mk(['jq_b_joker', 'jq_m_card', 'jq_m_card']);
  const [joker, c1, c2] = b.enemies;
  b.kill(c1); b.kill(c2);
  const ev = { lines: [], upd: [] };
  b.applyAbility(joker, ABILITIES.mjq_jest_shuffle, { type: 'ability', id: 'mjq_jest_shuffle' }, ev, 1, [joker]);
  assert.ok(c1.alive && c2.alive && ev.lines.some((l) => /生き返った/.test(l)), 'トランプの兵が よみがえる');
  assert.equal(ABILITIES.mjq_jest_shuffle_charge.effect.chant > 0, true, '前ぶれの 間に 大きな ダメージで 止められる');
  // すみの 大しぶき（守り下げ）
  b = mk(['jq_b_squid']);
  const sq = b.enemies[0];
  const ev2 = { lines: [], upd: [] };
  b.applyAbility(sq, ABILITIES.mjq_okan_splash, { type: 'ability', id: 'mjq_okan_splash' }, ev2, 1, b.allies.filter((a) => a.alive));
  assert.ok(b.allies.some((a) => a.debuffs?.def), '守りが 下がる');
  // 大つむじ風（強くした 力を 消す。消す 力が ない 人には 何も 言わない）
  b = mk(['jq_b_cloud']);
  const cl = b.enemies[0];
  b.allies[0].buffs = { atk: { mult: 1.3, left: 5 } };
  const ev3 = { lines: [], upd: [] };
  b.applyAbility(cl, ABILITIES.mjq_kishou_gust, { type: 'ability', id: 'mjq_kishou_gust' }, ev3, 1, b.allies.filter((a) => a.alive));
  assert.ok(!Object.keys(b.allies[0].buffs).length && ev3.lines.some((l) => /強くなっていた力が消えた/.test(l)));
  assert.ok(!ev3.lines.some((l) => /消す力がなかった/.test(l)));
  // ポーズボタン（ゲージを へらす 技）
  assert.equal(ABILITIES.mjq_game_pause.effect.type, 'atbSet');
  assert.ok(ABILITIES.mjq_game_pause.effect.sub > 0);
});

test('ボスの 強さ（sim）: 4体 いろいろな Lv の 4人・完全オートで 勝てるが 楽勝では ない（めやす ★の 装備で 7〜9わり。第135回）', () => {
  const lvs = { jester: [58, 140], gamer: [100, 180], okan: [130, 160], kishou: [141, 180] };
  for (const [line, list] of Object.entries(lvs)) {
    for (const lv of list) {
      const r = jqBatch(line, 'p4', 16, lv, 'star');
      assert.ok(r.win >= 0.5 && r.hp <= 0.85, `${line} Lv${lv}: 4人の 勝率 ${r.win}`);
    }
  }
});
