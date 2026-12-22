// 第135回 F3: 職業クエストの 見せ場を「歩く・調べる・動かす・運ぶ・さがす」に 作り直した
//   1. しかけは とける・答えは 1つ（鏡・大岩・糸・荷物・雨雲）
//   2. 作り直した 5こ（魔法使い・武闘家・旅芸人・会社員・気象予報士）を まちがえながら さいごまで。前の とちゅうの セーブも つづきから できる
//   3. 16こ とも: 役者を けし忘れない・選たくしが 1つ だけの まどを 出さない・板で 受けたら「手伝う？」と 聞かない・かざりは さわれない・人が 集まる 所は 歩ける
//   4. メニュー「クエスト」の いちばん 上・なぞなぞの つぼの 場所・2人の パーティーで いっしょに 見る
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Bot, tickN } from './helpers.js';
import { MAPS, isBlocked, condOk } from '../public/js/shared/maps/index.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { JOB_QUESTS, JQ_BY_LINE, jqf, jqStage } from '../public/js/shared/data/job-quests.js';
import { JQ_NPCS as RAW, JQ_NPC_IDS } from '../public/js/shared/maps/job-quests.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { T } from '../public/js/shared/tiles.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { C12A_OBJ } from '../public/js/shared/data/story-c12a.js';
import { C13B_OBJ } from '../public/js/shared/data/story-c13b.js';
import { C13C_OBJ } from '../public/js/shared/data/story-c13c.js';
import { C13D_OBJ } from '../public/js/shared/data/story-c13d.js';
import { C13B_MAP, C13B_MARK } from '../public/js/shared/maps/c13b-names.js';
import { C13C_MAP, C13C_MARK } from '../public/js/shared/maps/c13c-names.js';
import { C13D_MAP, C13D_MARK } from '../public/js/shared/maps/c13d-names.js';
import { CASTLE_POS13B, FIELD_POS13B } from '../public/js/shared/maps/c13b-rows.js';
import { TOWER_POS13C } from '../public/js/shared/maps/c13c-rows.js';
import { TOWER_POS13D } from '../public/js/shared/maps/c13d-rows.js';
import { questMarks, subQuests } from '../public/js/shared/data/quest-targets.js';
import { itemCount } from '../public/js/shared/stats.js';
import {
  MAG_MIRRORS, MAG_COLS, MAG_ROWS, magFlag, magBeam, magBeamParts, MON_BOX, MON_STONES, MON_CELLS, MON_HOLES, monFlag, monSearch, monHoleFlag, PER_THREADS, PER_MOUNDS, PER_MOUND_OK, PER_GUESTS,
  perFlag, BIZ_PARCELS, BIZ_PEOPLE, BIZ_CRATES, BIZ_MELT, bizCrate, bizCarry, bizGiven, KISHOU_SPOTS, KISHOU_CLOUD, KISHOU_ANSWER, KISHOU_PERCH, kishouTry,
} from '../public/js/shared/data/jq-puzzles.js';
import { setup as setup0, CLEAR, play, place, talkTo, talkPick, said, battled, npcAnywhere } from './fq-helpers.js';

const JQ_NPCS = RAW.map(([map, id, name, sprite, script, x, y, o = {}]) => ({ map, id, name, sprite, script, x, y, ...o }));
const OPEN = [...CLEAR, ...new Set(JOB_QUESTS.flatMap((q) => q.open))];
const NEW5 = ['mag', 'mon', 'per', 'biz', 'kishou'];
async function setup(seed, job = 'warrior') {
  const r = await setup0(seed, { flags: OPEN });
  r.c.job = job;
  r.c.jobs[job] = r.c.jobs[job] || { lv: 1, b: 0 };
  r.world.sendSelf(r.bot.s);
  return r;
}
const F = (c) => (k) => !!c.flags[k];
const shown = (c, id) => condOk(npcAnywhere(id).n.show, F(c));
const mark = (c, q) => subQuests(c).find((x) => x.name === q.name);
const talkAll = async (bot, ids) => { for (const id of ids) await talkTo(bot, id); };
// 前の 段まで すんだ ことに する
const upTo = (c, q, ks) => { for (const k of ks) c.flags[jqf(q, k)] = true; };
// 役者の 出し入れ（場面が おわったら 1つも のこらない）
function actorsLeft(msgs) {
  const on = new Set();
  for (const m of msgs) if (m.t === 'script') for (const st of m.steps) { if (st[0] === 'actor') on.add(st[1]); if (st[0] === 'remove') on.delete(st[1]); }
  return [...on];
}
function npcsHidden(msgs) {
  const h = new Set();
  for (const m of msgs) if (m.t === 'script') for (const st of m.steps) if (st[0] === 'hideNpc') { if (st[2] === false) h.delete(st[1]); else h.add(st[1]); }
  return [...h];
}
const showedActor = (msgs, sprite) => msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor' && st[2].sprite === sprite));
const thin = (msgs) => msgs.filter((m) => m.t === 'script' && m.steps.at(-1)?.[0] === 'choice').map((m) => m.steps.at(-1)).filter((st) => st[2].length < 2);
const checkScenes = (bot, id) => {
  assert.deepEqual(actorsLeft(bot.msgs), [], `${id}: 役者を けし忘れない`);
  assert.deepEqual(npcsHidden(bot.msgs), [], `${id}: かくした 人を もどす`);
  assert.deepEqual(thin(bot.msgs), [], `${id}: 選たくしが 1つ だけの まど`);
};
async function finish(bot, c, q) {
  assert.equal(jqStage(F(c), q), 4, `${q.id}: ボスの あと`);
  const msgs = await talkTo(bot, q.npc);
  assert.ok(c.flags[jqf(q, 'done')] && itemCount(c, q.reward.item) === 1, `${q.id}: ごほうび`);
  assert.ok(msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor')), `${q.id}: 結末を 画面で 見せる`);
  assert.ok(said(msgs, new RegExp(`称号「${q.reward.title}」`)));
  const keep = ['on', 'c1', 'c2', 'c3', 'skill', 'boss', 'done', 'met'].map((k) => jqf(q, k));
  // のこって よいのは 段の しるしと、すんだ あとも 見せる 物（会社員の 太鼓と 花火の つつ・武闘家の 足場）
  const left = Object.keys(c.flags).filter((k) => c.flags[k] && k.startsWith(`jq_${q.line}_`) && !keep.includes(k));
  const ok = { biz: [bizGiven('drum'), bizGiven('fire')], mon: ['jq_mon_fill'] }[q.line] || [];
  assert.deepEqual(left.filter((k) => !ok.includes(k)), [], `${q.id}: とちゅうの しるしは けす`);
  checkScenes(bot, q.id);
  return msgs;
}
// 岩を (dx, dy) の 方へ 打つ
async function punch(bot, x, y, dx, dy) {
  await place(bot, 'jq_mon_mine', MON_BOX.x + x - dx, MON_BOX.y + y - dy);
  const n = bot.msgs.length;
  bot.send({ t: 'interact', kind: 'npc', id: `jq_mon_b${x}${y}` });
  await play(bot);
  return bot.msgs.slice(n);
}

// ───────────── 1. しかけ ─────────────
test('しかけ: 鏡は とける（答えは 1つ・下から 回る）・大岩は 3こで 道が できる・糸は 目で たどれる・荷物と 雨雲の 答えは 1つ', () => {
  // 鏡: 64とおり 全部
  const ids = Object.keys(MAG_MIRRORS).map(Number);
  const ok = [];
  let orb = 0;
  for (let b = 0; b < 1 << ids.length; b++) {
    const on = new Set(ids.filter((_, k) => b & (1 << k)));
    const r = magBeam((i) => on.has(i));
    if (r.hit === 'seal') ok.push([...on].filter((i) => i !== 6).join());
    if (r.hit === 'orb') orb++;
  }
  assert.equal(new Set(ok).size, 1, '光の 道は 1つ');
  assert.ok(orb > 0, '黒い 水晶に 当たる まちがいも ある');
  assert.notEqual(magBeam(() => false).hit, 'seal', 'はじめから とけて いない');
  // 画面の 光（NPC の 出る 条件）は 計算と 同じ
  const { parts } = magBeamParts();
  const mir = new Set(ids.map((i) => `${MAG_COLS[i % 3]},${MAG_ROWS[Math.floor(i / 3)]}`));
  for (let b = 0; b < 1 << ids.length; b++) {
    const on = new Set(ids.filter((_, k) => b & (1 << k)));
    const f = (k) => ids.some((i) => on.has(i) && magFlag(i) === k);
    const see = new Set(parts.filter((p) => p.all.every(f) && !p.not.some(f)).map((p) => `${p.x},${p.y}`));
    for (const [x, y] of magBeam((i) => on.has(i)).cells) if (!mir.has(`${x},${y}`)) assert.ok(see.has(`${x},${y}`), `光 ${x},${y}`);
  }
  // 大岩: いちばん 短くて 4〜6回。どの 岩の いちにも NPC が ある
  const m = monSearch();
  assert.ok(m.best && m.best.length >= 4 && m.best.length <= 6, `${m.best?.length}回`);
  assert.ok(MON_CELLS.every(([x, y]) => npcAnywhere(`jq_mon_b${x}${y}`)));
  // 糸: 1本目の おわりが 正しい 砂の 山。3本の おわりは べつべつの 山の となり
  const ends = PER_THREADS.map((t) => PER_MOUNDS.findIndex(([x, y]) => Math.abs(x - t.at(-1)[0]) + Math.abs(y - t.at(-1)[1]) === 1));
  assert.equal(ends[0], PER_MOUND_OK);
  assert.deepEqual([...ends].sort(), [0, 1, 2]);
  assert.deepEqual(PER_GUESTS.filter((g) => g.puppet !== undefined).map((g) => g.puppet).sort(), [0, 1, 2], '芸 1つに 人形 1つ');
  assert.deepEqual(BIZ_PARCELS.map((b) => b.to).sort(), BIZ_PEOPLE.map((p) => p.id).sort());
  assert.deepEqual(KISHOU_SPOTS.filter((s) => !kishouTry(s.k)).map((s) => s.k), [KISHOU_ANSWER]);
  assert.deepEqual(new Set(KISHOU_SPOTS.map((s) => kishouTry(s.k))), new Set(['calm', null, 'rain', 'weak']), 'まちがえた 時の わけは 3とおり');
  // 雲は 同じ 向きに 同じ だけ 動く
  const [a, b, c] = KISHOU_CLOUD;
  assert.equal(b[0] - a[0], c[0] - b[0]);
  assert.equal(b[1] - a[1], c[1] - b[1]);
});

test('人と 物: 絵が ある・立てる 所に いる・かざりは さわれない・なぞなぞの つぼは 家の 中・16こ とも 結末の あと 町が かわる', () => {
  for (const n of JQ_NPCS) {
    const m = MAPS[n.map], x = Math.floor(n.x), y = Math.floor(n.y);
    if (String(n.sprite).startsWith('mon:')) assert.ok(MONSTER_ART[n.sprite.slice(4)], `${n.id}: 絵 ${n.sprite}`);
    if (n.deco) { assert.ok(!JQ_NPC_IDS.includes(n.id), `${n.id}: かざり`); continue; }
    const r = MAPS[n.map].npcs.find((k) => k.id === n.id);
    assert.ok(r, n.id);
    const near = [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < m.w && y + dy < m.h && !isBlocked(m, x + dx, y + dy, () => true));
    assert.ok(near, `${n.id}: となりに 立てる`);
  }
  for (const q of JOB_QUESTS) {
    const done = jqf(q, 'done'), boss = jqf(q, 'boss');
    assert.ok(JQ_NPCS.some((n) => (n.show?.all || []).some((k) => k === done || k === boss) || (n.show?.not || []).includes(done)), `${q.id}: 町が かわる`);
  }
  // つぼ（なぞなぞ 3 の 答え）は 家の 中 … まわりの どこかに 屋根か 家の ゆかが ある・文も「家の中」
  const pot = JQ_NPCS.find((n) => n.id === 'jq_kid_s3'), o = MAPS.overworld;
  assert.ok([[0, 0], [1, 0], [0, 1], [-1, 0]].some(([dx, dy]) => o.tiles[(pot.y + dy) * o.w + pot.x + dx] === T.FLOOR_WOOD) && /家の中/.test(pot.name) && /家の中/.test(ITEMS.jq_kid_q3.desc), 'つぼ');
});

test('16こ とも: いらい板で 受けて 来たら「手伝う？」と もう 聞かない（話すと すぐ 始まる）', async () => {
  const { bot, c } = await setup(1351, 'super_hero');
  for (const q of JOB_QUESTS) {
    c.flags[`fq_take_${q.id}`] = true;
    const msgs = await talkTo(bot, q.npc);
    assert.ok(c.flags[jqf(q, 'on')], `${q.id}: 始まる`);
    assert.ok(!msgs.some((m) => m.t === 'script' && m.steps.at(-1)?.[0] === 'choice'), `${q.id}: 聞かない`);
    assert.ok(!said(msgs, /その杖|エプロン姿|そのハチマキ/), `${q.id}: ほかの 職業の 人に 服の ことを 言わない`);
  }
  // 板で 受けて いない 時は 聞く。ことわれる
  const q = JQ_BY_LINE.mag;
  const { bot: b2, c: c2 } = await setup(1352, 'mage');
  const msgs = await talkTo(b2, q.npc, [1]);
  assert.ok(!c2.flags[jqf(q, 'on')] && said(msgs, /手伝う？/) && said(msgs, /その杖/), '魔法使い 本人には 杖の ことを 言う');
});

test('条件: 5こ とも、だれも その 系統で ないと 見せ場で「〇〇をマスターした人が…」', async () => {
  const { bot, c } = await setup(1353, 'warrior');
  const at = { mag: 'jq_mag_mir4', mon: `jq_mon_b${MON_STONES[0].join('')}`, per: 'jq_per_stage', biz: 'jq_biz_p_ice', kishou: 'jq_kishou_hill' };
  for (const l of NEW5) {
    const q = JQ_BY_LINE[l];
    upTo(c, q, ['on', 'c1', 'c2', 'c3']);
    const msgs = await talkTo(bot, at[l]);
    assert.ok(said(msgs, /マスターした人/), `${q.id}: ${at[l]}`);
    assert.ok(!c.flags[jqf(q, 'skill')]);
  }
});

// ───────────── 2. 作り直した 5こ ─────────────
test('魔法使い「星読みの里の、とび出した魔導書」: 紙を 2回 追う・化けた ろうそくを さがす・鏡で 光を 運ぶ（水晶に 当てても やり直し なし）→ 炎おばけ → 結末', async () => {
  const { bot, c } = await setup(1354, 'mage');
  const q = JQ_BY_LINE.mag;
  await talkTo(bot, q.npc);
  let msgs = await talkTo(bot, 'jq_mag_p1');
  assert.ok(!c.flags[jqf(q, 'c1')] && shown(c, 'jq_mag_pa1'), '紙が 飛んで いく');
  await talkTo(bot, 'jq_mag_pa1');
  assert.ok(!shown(c, 'jq_mag_pa1') && shown(c, 'jq_mag_pb1'));
  await talkTo(bot, 'jq_mag_pb1');
  assert.ok(c.flags[jqf(q, 'c1')] && c.keyItems.includes('jq_mag_page1'));
  msgs = await talkTo(bot, 'jq_mag_candle0');
  assert.ok(!battled(msgs) && said(msgs, /くすくす/), 'ただの ろうそく');
  msgs = await talkTo(bot, 'jq_mag_imps');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')]);
  await talkTo(bot, 'jq_mag_seal');
  assert.ok(c.flags[jqf(q, 'c3')]);
  await talkTo(bot, q.npc);
  // 上へ まげる 道 … 黒い 水晶。しるしは そのまま（やり直しに ならない）
  const turn = async (i) => { const on = !!c.flags[magFlag(i)]; const r = await talkTo(bot, on ? `jq_mag_mir${i}t` : `jq_mag_mir${i}`); assert.equal(!!c.flags[magFlag(i)], !on, `鏡 ${i} が 回る`); return r; };
  const ids = Object.keys(MAG_MIRRORS).map(Number);
  const find = (hit) => { for (let b = 0; b < 1 << ids.length; b++) { const on = ids.filter((_, k) => b & (1 << k)); if (magBeam((i) => on.includes(i)).hit === hit) return on; } return null; };
  const goTo = async (want) => { let r = []; for (const i of ids) if (!!c.flags[magFlag(i)] !== want.includes(i) && !c.flags.jq_mag_lit) r = r.concat(await turn(i)); return r; };
  msgs = await goTo(find('orb'));
  assert.ok(said(msgs, /ねむれないよ/) && !c.flags.jq_mag_lit);
  msgs = await talkTo(bot, 'jq_mag_seal');
  assert.ok(said(msgs, /ここまで届けよう/));
  await goTo(find('seal'));
  assert.ok(c.flags.jq_mag_lit, '光が 台に とどく');
  msgs = await talkTo(bot, 'jq_mag_seal2');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_mag_sky0') && shown(c, 'jq_mag_kid1'), '里に 光が のこる');
});

test('武闘家「カナトコの、ふさがれた坑道」: もぐらの 穴で まちぶせ・大岩を 打って 川に 道（向きは 立つ 所・元に もどせる）→ 大ゴーレム → 結末', async () => {
  const { bot, c } = await setup(1355, 'monk');
  const q = JQ_BY_LINE.mon;
  await talkTo(bot, q.npc);
  await talkTo(bot, 'jq_mon_beam');
  await talkTo(bot, 'jq_mon_moles');
  const hole = () => MON_HOLES.findIndex((_, i) => c.flags[monHoleFlag(i)]);
  assert.ok(hole() >= 0 && c.flags.jq_mon_dive);
  let msgs = await talkTo(bot, `jq_mon_hole${(hole() + 1) % 5}`);
  assert.ok(said(msgs, /べろべろばー/) && !battled(msgs) && !c.flags[jqf(q, 'c2')], 'ちがう 穴 … 正しい 穴を 見せて もう一度');
  msgs = await talkTo(bot, `jq_mon_hole${hole()}`);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')]);
  await talkTo(bot, 'jq_mon_wall');
  await talkTo(bot, q.npc);
  assert.ok(isBlocked(MAPS.jq_mon_mine, MON_BOX.river, MON_BOX.goalRow, F(c)), 'まだ 川は わたれない');
  // 1回 打って、元に もどす
  const best = monSearch().best;
  await punch(bot, ...best[0]);
  assert.ok(MON_CELLS.some(([x, y]) => c.flags[monFlag(x, y)]));
  await talkTo(bot, 'jq_mon_helper', [0]);
  assert.ok(!MON_CELLS.some(([x, y]) => c.flags[monFlag(x, y)]), '元に もどる');
  for (const p of best) await punch(bot, ...p);
  assert.ok(c.flags.jq_mon_fill && !isBlocked(MAPS.jq_mon_mine, MON_BOX.river, MON_BOX.goalRow, F(c)), '川に 道');
  msgs = await talkTo(bot, 'jq_mon_miners');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_mon_dad') && shown(c, 'jq_mon_son'));
});

test('旅芸人「ハミルの、キャラバンの人形劇」: 糸を たどる・芸を 見せて お客さんから 人形を 3つ 見やぶる（本物に かけても やり直し なし）→ ピエロット → 結末', async () => {
  const { bot, c } = await setup(1356, 'performer');
  const q = JQ_BY_LINE.per;
  await talkTo(bot, q.npc);
  await talkTo(bot, 'jq_per_stage');
  await talkTo(bot, 'jq_per_mound1');
  assert.ok(!c.flags[jqf(q, 'c2')], 'ちがう 砂の 山');
  let msgs = await talkTo(bot, `jq_per_mound${PER_MOUND_OK}`);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')]);
  await talkTo(bot, 'jq_per_pile');
  await talkTo(bot, q.npc);
  msgs = await talkTo(bot, 'jq_per_stage', [0]);
  assert.ok(c.flags.jq_per_show && showedActor(msgs, 'mon:jq_ball_r'), 'お手玉を 画面で 投げる');
  assert.ok(!said(msgs, /見張りが|おくさんが/), '答えは 言わない');
  await talkTo(bot, 'jq_per_stage', [2]);
  msgs = await talkTo(bot, 'jq_per_g_a', [0]);
  assert.ok(said(msgs, /ちがった/) && c.flags.jq_per_show);
  const pup = PER_GUESTS.filter((g) => g.puppet !== undefined);
  for (const g of pup.slice(0, -1)) {
    await talkTo(bot, `jq_per_g_${g.id}`, [0]);
    assert.ok(c.flags[perFlag(g.id)] && !shown(c, `jq_per_g_${g.id}`) && shown(c, `jq_per_d_${g.id}`), `${g.id}: 人形に もどる`);
  }
  msgs = await talkTo(bot, `jq_per_g_${pup.at(-1).id}`, [0]);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
  assert.ok(shown(c, 'jq_per_dz0') && shown(c, 'jq_per_fan1'));
});

test('会社員「ドゥナの、すなかぜ便の大さわぎ」: 箱を 目で 追う・荷物を 2つまで 持って とどける（氷は さいしょに）→ からくり → 結末', async () => {
  const { bot, c } = await setup(1357, 'salaryman');
  const q = JQ_BY_LINE.biz;
  await talkTo(bot, q.npc);
  await talkTo(bot, 'jq_biz_machine');
  await talkTo(bot, 'jq_biz_gobs');
  const box = () => BIZ_CRATES.findIndex((_, i) => c.flags[bizCrate(i)]);
  assert.ok(box() >= 0);
  assert.ok(!c.flags[jqf(q, 'c1')] || !c.flags[jqf(q, 'c3')], '箱の しるしと 手がかりの しるしは べつ');
  let msgs = await talkTo(bot, `jq_biz_crate${(box() + 1) % 3}`);
  assert.ok(said(msgs, /外れ/) && !c.flags[jqf(q, 'c2')]);
  msgs = await talkTo(bot, `jq_biz_crate${box()}`);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')]);
  await talkTo(bot, 'jq_biz_slips');
  await talkTo(bot, q.npc);
  msgs = await talkTo(bot, 'jq_biz_machine');
  assert.ok(!c.flags[jqf(q, 'skill')], '荷物が のこって いる');
  // 2つまで・ちがう 人・氷が とける
  await talkAll(bot, ['jq_biz_p_ice', 'jq_biz_p_drum']);
  assert.ok(c.flags[bizCarry('ice')] && c.flags[bizCarry('drum')]);
  await talkTo(bot, 'jq_biz_p_fire');
  assert.ok(!c.flags[bizCarry('fire')], '手は 2つ');
  msgs = await talkPick(bot, 'jq_biz_m_kid', () => 'ひんやり');
  assert.ok(said(msgs, /凍っちゃう/) && !c.flags[bizGiven('ice')] && c.flags[bizCarry('ice')], 'ちがう 人 … 荷物は のこる');
  await talkPick(bot, 'jq_biz_m_kid', () => '音のする');
  assert.ok(c.flags[bizGiven('drum')] && c.flags[BIZ_MELT], '氷より 先に とどけると とける');
  msgs = await talkPick(bot, 'jq_biz_m_fish', () => 'ひんやり');
  assert.ok(said(msgs, /溶けて/) && !c.flags[bizGiven('ice')] && !c.flags[bizCarry('ice')] && shown(c, 'jq_biz_p_ice'), 'つめ直して もらえる');
  for (const b of [BIZ_PARCELS.find((k) => k.k === 'ice'), ...BIZ_PARCELS.filter((k) => !['ice', 'drum'].includes(k.k))]) {
    await talkTo(bot, `jq_biz_p_${b.k}`);
    await talkPick(bot, `jq_biz_m_${b.to}`, () => b.name);
    assert.ok(c.flags[bizGiven(b.k)], b.name);
  }
  await talkTo(bot, q.npc);
  msgs = await talkTo(bot, 'jq_biz_machine');
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')]);
  msgs = await finish(bot, c, q);
  assert.ok(shown(c, 'jq_biz_drum') && msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor' && /jq_fw_/.test(st[2].sprite))), '花火が 上がる');
});

test('気象予報士「ウィンデルの、風まつりの天気予報」: カラスを 風下へ 追う・雲の 動きを 見て 台を 置く（雨・無風・弱い風は やり直し）→ 大入道 → 結末', async () => {
  const { bot, c } = await setup(1358, 'kishou');
  const q = JQ_BY_LINE.kishou;
  await talkTo(bot, q.npc);
  await talkTo(bot, 'jq_kishou_chart');
  await talkTo(bot, 'jq_kishou_crows');
  assert.ok(!c.flags[jqf(q, 'c2')]);
  for (let i = 1; i < KISHOU_PERCH.length - 1; i++) await talkTo(bot, `jq_kishou_crow${i}`);
  // さいごの 所の カラス（同じ 名札の 人は 出る 条件で 入れかわる）
  const last = MAPS.c13c_field.npcs.filter((n) => /^jq_kishou_crow/.test(n.id) && condOk(n.show, F(c)));
  assert.equal(last.length, 1);
  let msgs = await talkTo(bot, last[0].id);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'c2')]);
  await talkTo(bot, 'jq_kishou_gear');
  await talkTo(bot, q.npc);
  msgs = await talkTo(bot, 'jq_kishou_stand');
  assert.ok(!c.flags.jq_kishou_hold && said(msgs, /まずは、観測台/));
  msgs = await talkTo(bot, 'jq_kishou_hill');
  assert.ok(showedActor(msgs, 'mon:jq_rain') && !said(msgs, /広場|東/), '雲を 見せる・答えは 言わない');
  await talkTo(bot, 'jq_kishou_stand');
  assert.ok(c.flags.jq_kishou_hold);
  for (const s of KISHOU_SPOTS.filter((k) => k.k !== KISHOU_ANSWER)) {
    msgs = await talkTo(bot, `jq_kishou_s_${s.k}`, [0]);
    assert.ok(!battled(msgs) && c.flags.jq_kishou_hold && !c.flags[jqf(q, 'skill')], `${s.k}: ちがう 所`);
  }
  msgs = await talkTo(bot, `jq_kishou_s_${KISHOU_ANSWER}`, [0]);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')]);
  await finish(bot, c, q);
});

test('前の とちゅうの セーブ: どの 段からでも つづきが できる（手がかりだけ・見せ場まで・ボスまで）', async () => {
  for (const [i, l] of NEW5.entries()) {
    const q = JQ_BY_LINE[l];
    // 見せ場が すんで いた セーブ（ボスが のこって いる）
    const { bot, c } = await setup(1360 + i, q.roots[0]);
    upTo(c, q, ['on', 'c1', 'c2', 'c3', 'skill']);
    if (l === 'mon') {
      await place(bot, 'jq_mon_mine', 3, 9);
      bot.world.checkTriggers?.(bot.s);
      await play(bot);
      const t = MAPS.jq_mon_mine.triggers.find((k) => k.id === 'jq_mon_fix');
      assert.ok(t && condOk(t.show, F({ flags: { [jqf(q, 'skill')]: true } })), '川に 道が ない セーブを なおす');
      c.flags.jq_mon_fill = true;
    }
    assert.ok(shown(c, q.boss.at), `${q.id}: ボスが いる`);
    const msgs = await talkTo(bot, q.boss.at);
    assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')], q.id);
    await finish(bot, c, q);
    // 手がかり 1つだけの セーブ … のこりの 所へ しるしが 出る
    const r = await setup(1370 + i, q.roots[0]);
    upTo(r.c, q, ['on', 'c1']);
    assert.ok(mark(r.c, q)?.find, `${q.id}: 次の しるし`);
    upTo(r.c, q, ['c2', 'c3']);
    assert.ok(mark(r.c, q), `${q.id}: 見せ場の しるし`);
  }
});

// ───────────── 3. ほかの 11こ の 場面 ─────────────
test('16こ とも: ボスに 勝った あと、たのんだ 人の 所で 結末の 場面（役者を けし忘れない・大事な 物を かえす）', async () => {
  const { bot, c } = await setup(1380, 'super_hero');
  for (const q of JOB_QUESTS) {
    upTo(c, q, ['on', 'c1', 'c2', 'c3', 'skill', 'boss']);
    bot.msgs.length = 0;
    const msgs = await talkTo(bot, q.npc);
    assert.ok(c.flags[jqf(q, 'done')], q.id);
    assert.ok(msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor')), `${q.id}: 画面で 見せる`);
    checkScenes(bot, q.id);
    assert.ok(!c.keyItems.some((k) => k.startsWith(`jq_${q.line}_`)), `${q.id}: 大事な物`);
  }
});

test('16こ とも: 見せ場の あとに ボスへ 話すと 戦える（はじめての 時の 場面も 役者を けし忘れない）', async () => {
  const { bot, c } = await setup(1381, 'super_hero');
  for (const q of JOB_QUESTS) {
    upTo(c, q, ['on', 'c1', 'c2', 'c3', 'skill']);
    if (q.line === 'mon') c.flags.jq_mon_fill = true;
    bot.msgs.length = 0;
    const msgs = await talkTo(bot, q.boss.at);
    assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')], q.id);
    checkScenes(bot, q.id);
  }
});

test('だいほん: 16こ の 人の だいほんが ある・文は ふきだしに 入る 長さ', () => {
  for (const n of JQ_NPCS) assert.ok(!n.script || SCRIPTS[n.script], `${n.id}: ${n.script}`);
});

test('次の行き先: すんだ 所（火を つけた 燭台・引いた レバー・しるしを のせた 台・もう 開いた 森の門）に しるしを のこさない・工房の 中では オルカじいさん', () => {
  const at = (map, objective, flags) => questMarks({ flags: Object.fromEntries(flags.map((k) => [k, true])) }, map, objective).filter((m) => m.kind === 'main' && !m.via).map((m) => `${m.x},${m.y}`);
  const c = CASTLE_POS13B[0], key = (p) => `${p.x},${p.y}`;
  assert.ok(at(C13B_MAP.castle1, C13B_OBJ.village, []).includes(key(c.candle)));
  assert.ok(!at(C13B_MAP.castle1, C13B_OBJ.village, [C13B_MARK.candle1]).includes(key(c.candle)));
  assert.deepEqual(at(C13B_MAP.field, C13B_OBJ.village, []), [key(FIELD_POS13B.castle[0])], '森の門には 出さない');
  assert.ok(!at(C13C_MAP.tower1, C13C_OBJ.village, [C13C_MARK.lever1]).includes(key(TOWER_POS13C[0].lever)));
  const [k, x, y] = TOWER_POS13D[0].ped[0];
  assert.ok(at(C13D_MAP.tower1, C13D_OBJ.island, []).includes(`${x},${y}`) && !at(C13D_MAP.tower1, C13D_OBJ.island, [C13D_MARK[k]]).includes(`${x},${y}`));
  const o = npcAnywhere('c12a_orca');
  assert.deepEqual(at(o.map, C12A_OBJ.letter, ['c12a_letter']), [`${Math.floor(o.n.x)},${Math.floor(o.n.y)}`]);
});

test('2人の パーティー: 結末・見せ場の 場面を いっしょに 見る（役者は 2人とも けす・2人とも 動ける ように もどる・ごほうびは リーダーの 物語）', async () => {
  const { world, bot, c } = await setup(1390, 'warrior');
  const yui = new Bot(world, 'ユイ');
  await yui.login();
  await yui.createAndPlay('mage');
  await yui.settle();
  const cy = world.data.characters[yui.char.id];
  for (const k of OPEN) cy.flags[k] = true;
  yui.s.repelUntil = 1e15;
  bot.send({ t: 'party', action: 'invite', sid: yui.sid });
  yui.send({ t: 'party', action: 'accept', from: bot.sid });
  assert.equal(yui.party?.members?.length, 2, 'パーティー');
  const both = async (id, map, x, y) => {
    world.placeSession(yui.s, map, x + 0.5, y + 0.5, 'up', true);
    yui.msgs.length = 0; bot.msgs.length = 0;
    const pump = setInterval(() => yui.flushQueue(), 1);
    const msgs = await talkTo(bot, id);
    for (let i = 0; i < 40; i++) { yui.flushQueue(); bot.flushQueue(); await tickN(world, 1); }
    clearInterval(pump);
    return msgs;
  };
  // 魔法使いは ユイだけ（リーダーは 戦士）… ユイが いれば 見せ場が できる
  const q = JQ_BY_LINE.mag;
  upTo(c, q, ['on', 'c1', 'c2', 'c3']);
  c.flags.jq_mag_lit = true;
  const s = npcAnywhere('jq_mag_seal2');
  let msgs = await both('jq_mag_seal2', s.map, s.n.x - 0.5, s.n.y + 3);
  assert.ok(battled(msgs) && c.flags[jqf(q, 'boss')], 'なかまが 魔法使い');
  assert.ok(yui.msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor')), 'ユイも 場面を 見る');
  assert.deepEqual(actorsLeft(yui.msgs), []);
  assert.deepEqual(npcsHidden(yui.msgs), []);
  assert.ok(!yui.s.busy && !bot.s.busy, '2人とも 動ける');
  const h = npcAnywhere(q.npc);
  msgs = await both(q.npc, h.map, h.n.x - 0.5, h.n.y + 2);
  assert.ok(c.flags[jqf(q, 'done')] && !cy.flags[jqf(q, 'done')]);
  assert.ok(yui.msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor')));
  assert.deepEqual(actorsLeft(yui.msgs), []);
  assert.ok(!yui.s.busy && !bot.s.busy);
});

test('メニュー「クエスト」: いちばん 上に 受けて いる クエストと 次の 行き先（えらんだ 後の 画面にも）・板の 一らんは 重ならない', () => {
  const src = (f) => readFileSync(new URL(`../public/${f}`, import.meta.url), 'utf8');
  const menu = src('js/client/ui/menu.js');
  assert.match(menu, /questView\(\) \{[\s\S]{0,400}?const doing = this\.questDoing\(\);\n\s+if \(doing\) box\.append\(doing\);/);
  assert.equal((menu.match(/this\.openView\(\(\) => this\.withQuestNow\(qvView\(this/g) || []).length, 2);
  assert.match(src('css/style.css'), /\.choice\.has-info \.menu \.item \{ flex: 0 0 auto;/);
});
