// より道 2.0「攻めの クエスト」（docs/plan-quests-v2.md の Q1の 実装メモ）
//   1. 表・人・だいほん・絵・ごほうび（装備は 入れない）・漢字・ネタバレ
//   2. 出会い（A）: 条件で 始まる・1つ だけ・はい／あとで（「！」で 待つ・しばらく 来ない）・やめる（つづきから）・出さない 時
//   3. 出会いの 4つを 最後まで（ごほうび・しょうごう）
//   4. 手配（B）: 手配書で 受ける → 光る 魔物が 1体 出る → たおす → ごほうび（1回だけ）・まれに 仲間・やめる・夜だけ
//   5. 家族で 遊ぶ 時（リーダーの フラグ・リーダーが 入った 時だけ・家族 3人）
//   6. 先回り（C）の わく
//   7. 前の セーブ・セーブの 大きさ
import { PART4_C14C_OPEN } from '../public/js/shared/maps/c14c-flags.js';
import { PART5_C15A_OPEN } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C15B_OPEN } from '../public/js/shared/maps/c15b-flags.js';
import { PART5_C15C_OPEN } from '../public/js/shared/maps/c15c-flags.js';
const N15 = [PART5_C15A_OPEN, PART5_C15A_OPEN && PART5_C15B_OPEN, PART5_C15A_OPEN && PART5_C15B_OPEN && PART5_C15C_OPEN].filter(Boolean).length; // 第5部: 1つの 幕に 3つずつ
import { PART5_C16B_OPEN } from '../public/js/shared/maps/c16b-flags.js';
import { PART5_C16C_OPEN } from '../public/js/shared/maps/c16c-flags.js';
const N16 = +PART5_C16B_OPEN + +PART5_C16C_OPEN; // 第158回 第2章: 山に 1つずつ
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { PART5_C17B_OPEN } from '../public/js/shared/maps/c17b-flags.js';
const N17 = +PART5_C17A_OPEN + +PART5_C17B_OPEN; // 第159回 第3章: 鉄の森と ゆりかごの間に 1つずつ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MAPS, isBlocked, canStand, condOk, PLACES, SEA_PLACES } from '../public/js/shared/maps/index.js';
import { PAST_PLACES } from '../public/js/shared/data/past-places.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { VEHICLES } from '../public/js/shared/data/vehicles.js';
import { FX_BY_MAT } from '../public/js/shared/data/forge-fx.js';
import { MAT_DROPS } from '../public/js/shared/data/loot.js';
import { colorMon } from '../public/js/shared/data/variants.js';
import {
  QV_MEET, QV_WANTED, QV_PREP, peopleCount, scaleByPeople, QV_SNOOZE, QV_TAKEN, qvFlag, qvKey, qvStep, qvScreen, qvTitles, qvSubQuests, meetCondOk, prepsFor, prepReady, prepUse, applyPrep,
} from '../public/js/shared/data/quests-v2.js';
import { QV_SCRIPTS, QV_STORY_SCRIPTS, QV_SPOTS, rewardText } from '../public/js/shared/data/quests-v2-scripts.js';
import { QV_NPC_IDS } from '../public/js/shared/maps/quests-v2.js';
import { placeAt, wantedTiles, qvSyms } from '../public/js/shared/world/quests-v2.js';
import { mapState } from '../public/js/shared/world/monsters.js';
import { subQuests, questMarks } from '../public/js/shared/data/quest-targets.js';
import { labDoneQuests } from '../public/js/shared/data/sidequests.js';
import { advanceClock, isNightFor } from '../public/js/shared/world/clock.js';
import { addMonsterCompanion } from '../public/js/shared/world/party.js';
import { itemCount, addItem } from '../public/js/shared/stats.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { exportCode } from '../public/js/shared/world/transfer.js';
import { MONSTER_ART } from '../public/js/client/render/monsters.js';
import { npcOpts } from '../public/js/client/render/chars.js';
import { C9A_SPECIALS } from '../public/js/client/render/c9a-npc-art.js';
import { VEHICLE_ART } from '../public/js/client/render/vehicle-art.js';
import { QB_MEET } from '../public/js/shared/data/quests-b.js'; // 第142回 Q: 町や 洞窟に 入ると 始まる 物（くわしい テストは test/quests-b*.test.js）
import { checkFile } from '../tools/kanji-check.mjs';
import { setup as setup0, play, place, talkTo, npcAnywhere, said, CLEAR } from './fq-helpers.js';
import { Bot, tickN } from './helpers.js';

// 第1部 クリアの キャラ（job … 職業。flags … 足す フラグ。港の はじめての 場面は 見た ことに）
async function setup(seed, { job = 'warrior', flags = [] } = {}) {
  const r = await setup0(seed, { flags: [...CLEAR, 'c2_port_seen', ...flags] });
  r.c.job = job;
  r.c.jobs[job] = r.c.jobs[job] || { lv: 1, b: 0 };
  r.world.sendSelf(r.bot.s);
  return r;
}
const QA = Object.fromEntries(QV_MEET.map((q) => [q.id, q]));
const QW = Object.fromEntries(QV_WANTED.map((w) => [w.id, w]));
const QV_FILES = [
  'public/js/shared/data/quests-v2.js', 'public/js/shared/data/quests-v2-scripts.js', 'public/js/shared/data/qv-items.js', 'public/js/shared/data/qv-monsters.js',
  'public/js/shared/data/qv-encounters.js', 'public/js/shared/maps/quests-v2.js', 'public/js/shared/world/quests-v2.js',
  'public/js/client/ui/quests-v2.js', 'public/js/client/render/qv-art.js',
  'public/js/shared/data/quests-b.js', 'public/js/shared/data/quests-b-talk.js', 'public/js/shared/data/quests-b-scripts.js', 'public/js/shared/world/qv-scenes.js', 'public/js/shared/world/qv-scenes-a.js', 'public/js/shared/world/qv-scenes-b.js', 'public/js/client/qv-scene-view.js',
];
const withRect = (id) => QV_MEET.find((q) => q.place === id && q.rect); // 洞窟・第5部の わく（表の rect）
const placeRect = (id) => (withRect(id) ? [withRect(id).map, withRect(id).rect] : PLACES[id] ? ['overworld', [PLACES[id].x, PLACES[id].y, PLACES[id].w, PLACES[id].h]] : SEA_PLACES[id] ? [SEA_PLACES[id].map, SEA_PLACES[id].rect] : [PAST_PLACES[id].map, PAST_PLACES[id].rect]);
// 町の わくの 外の 歩ける マスと、そこから 1歩で 入れる わくの 中の マス
function doorOf(pid) {
  const [map, [rx, ry, rw, rh]] = placeRect(pid);
  const m = MAPS[map];
  const ok = (x, y) => x > 0 && y > 0 && x < m.w - 1 && y < m.h - 1 && !isBlocked(m, x, y, () => true);
  // in … わくの 中 / out … 外の 1歩 / far … 外の 2歩（そこから 歩いて 入る）
  const two = (ix, iy, ox, oy) => ok(ix, iy) && ok(ox, oy) && ok(2 * ox - ix, 2 * oy - iy);
  const res = (ix, iy, ox, oy) => ({ map, out: [ox, oy], in: [ix, iy], far: [2 * ox - ix, 2 * oy - iy] });
  for (let x = rx; x < rx + rw; x++) {
    for (const [ix, iy, ox, oy] of [[x, ry + rh - 1, x, ry + rh], [x, ry, x, ry - 1]]) if (two(ix, iy, ox, oy)) return res(ix, iy, ox, oy);
  }
  for (let y = ry; y < ry + rh; y++) {
    for (const [ix, iy, ox, oy] of [[rx, y, rx - 1, y], [rx + rw - 1, y, rx + rw, y]]) if (two(ix, iy, ox, oy)) return res(ix, iy, ox, oy);
  }
  return null;
}
// 町の 外から 1歩 入る（入った しるしの 場面を まつ）。choice … 場面の 選たくし（0 … はい・1 … あとで）
async function enter(bot, pid, choice = 0) {
  const d = doorOf(pid);
  assert.ok(d, `${pid} の 入口`);
  // 外を 1歩 歩いてから 入る（町を 出た ことに なる）
  await place(bot, d.map, d.far[0], d.far[1]);
  bot.send({ t: 'move', x: d.out[0] + 0.5, y: d.out[1] + 0.5, dir: 'up', moving: true, seq: bot.s.posSeq });
  await tickN(bot.world, 1);
  bot.s.invuln = 0;
  const before = bot.msgs.length;
  bot.choice = choice;
  bot.send({ t: 'move', x: d.in[0] + 0.5, y: d.in[1] + 0.5, dir: 'up', moving: true, seq: bot.s.posSeq });
  await play(bot);
  bot.choice = 0;
  return bot.msgs.slice(before);
}
const met = (msgs) => msgs.some((m) => m.t === 'script' && m.steps.some((st) => st[0] === 'actor' && st[1] === 'qv_meet'));
const night = (world, bot) => { advanceClock(world, bot.s, 'night'); assert.ok(isNightFor(world, bot.s)); };
const day = (world, bot) => { advanceClock(world, bot.s, 'morning'); assert.ok(!isNightFor(world, bot.s)); };
// 出会った ことに して 受ける（場面を とばす）
const takeQ = (c, id) => { c.flags[qvFlag.met(id)] = true; c.flags[qvFlag.on(id)] = true; c.quests = { ...(c.quests || {}), [qvKey(id)]: QV_TAKEN }; };

// ───────────── 1. 表・人・だいほん・絵 ─────────────
test('表: 出会い 10こ（第1部〜第4部の 町に 1つずつ・第4部 第2章 第4幕の 1つ・第3章 第1幕の 3つ・第2幕の 2つ）・手配 4体（大陸に 2・前の 世界に 2）・先回りの わく 2つ', () => {
  // 第127回 A班: 第4部 第2章 第4幕の 出会い（ハーベスタ）が うしろに ふえた
  assert.deepEqual(QV_MEET.filter((q) => !QB_MEET.includes(q)).map((q) => q.part), [1, 2, 3, 4, 4, 4, 4, 4, 4, 4, ...(PART4_C14C_OPEN ? [4, 4] : []), ...Array(N15 * 3 + N16 + N17).fill(5)]); // 第147回 A役: 第3幕の a11・a12（幕が 開いて いる 時だけ）
  // 第140回 A班: 第3章 第1幕の a6〜a8・第146回 A班: 第2幕の a9・a10
  assert.equal(new Set(QV_MEET.map((q) => q.place)).size, 8 + QB_MEET.length + N15 + N16 + N17, 'a9・a10 は 第1幕の a6・a5 と 同じ 町');
  for (const q of QV_MEET) {
    const [map] = placeRect(q.place);
    assert.equal(map, q.map, q.id);
    assert.ok(MAPS[q.map], q.id);
    // 条件が ばらばら（職業・夜・魔物の 種族・家族の 人数・持ち物）
    assert.ok(q.need && q.reward?.title && q.npc && q.spot && q.cond, q.id); // 待つ 人・場所は データから 読める（地図の しるし）
  }
  assert.ok(QA.a1.night === true && QA.a1.roots.includes('setsubiya'), '設備屋が いて 夜に 港');
  assert.equal(QA.a4.fam, 3, '家族 3人で 水の都');
  assert.equal(QA.a4.map, 'c12c_capital');
  assert.equal(QA.a2.race, 'dragon');
  assert.ok(QA.a3.roots.includes('cook') && QA.a3.item && QA.a3.night === false);
  assert.deepEqual(QV_WANTED.map((w) => w.land).sort(), ['new', 'new', 'old', 'old']);
  for (const w of QV_WANTED) {
    const m = MONSTERS[w.mon];
    assert.ok(m?.boss && m.art && MONSTER_ART[m.art], `${w.id}: 魔物と 絵`);
    assert.ok(!Object.keys(MONSTERS).includes(w.mon), `${w.id}: 図鑑の 数に 入れない`);
    assert.equal(FIXED_ENCOUNTERS[w.enc]?.group[0][0], w.mon, w.id);
    assert.ok(FIXED_ENCOUNTERS[w.enc].canFlee, `${w.id}: にげられる`);
    assert.ok(wantedTiles(w).length >= 30, `${w.id}: 出る 所 ${wantedTiles(w).length}`);
    const mk = MAPS[w.mark.map];
    assert.ok(!isBlocked(mk, w.mark.x, w.mark.y, () => false) && mk.zoneAt(w.mark.x, w.mark.y) === w.zone, `${w.id}: しるし`);
    assert.ok(MONSTER_FRIENDS[w.base] && MONSTERS[colorMon(w.base, w.color)]?.variant, `${w.id}: 仲間に なる めずらしい 色`);
  }
  assert.equal(QW.w2.night, true, '夜だけ 出る 鳥');
  // 先回り: 明かりの国の「朝日のかけら」（第2幕 A班の 品と フラグ）に つないだ・風の国の「金のくつ」（第126回 A班）も
  assert.equal(QV_PREP.length, 2);
  const [c1, c2] = QV_PREP;
  assert.ok(c1.open && c1.fight === 'c13b_dracul' && ITEMS[c1.item]?.type === 'key' && c1.found === 'c13b_village', '明かりの国');
  assert.ok(c2.open && c2.fight === 'c13c_witch' && ITEMS[c2.item]?.type === 'key' && c2.found === 'c13c_village', '風の国（第126回 A班。幕が 閉じて いる 間は うわさの フラグが ない ので 出ない）');
});

test('人と 物: 町の 歩ける 所・だいほん・絵・「！」・出会う 前は 町に いない', () => {
  for (const id of QV_NPC_IDS) {
    const at = npcAnywhere(id);
    assert.ok(at, id);
    const { map, n } = at;
    assert.ok(!isBlocked(MAPS[map], Math.floor(n.x), Math.floor(n.y), () => false) || n.solid, `${id} の 場所`);
    assert.ok(SCRIPTS[n.script] && QV_SCRIPTS[n.script], `${id} の だいほん`);
    if (n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART[n.sprite.slice(4)] || MONSTER_ART[MONSTERS[n.sprite.slice(4)]?.art], `${id} の 絵`);
    else assert.ok(npcOpts(n.sprite) || C9A_SPECIALS.includes(n.sprite) || n.sprite === 'monkey', `${id} の みため`);
    assert.equal(condOk(n.show, () => false), false, `${id} は はじめは 出ない`);
    // ほかの 人と かさならない
    for (const o of MAPS[map].npcs) if (o !== n && o.solid !== false && n.solid !== false && condOk(o.show, () => true)) assert.ok(Math.floor(o.x) !== Math.floor(n.x) || Math.floor(o.y) !== Math.floor(n.y), `${id} と ${o.id}`);
  }
  for (const q of QV_MEET) {
    const { map, n } = npcAnywhere(q.npc);
    if (q.part === 5 && q.rect) assert.equal(map, q.map, `${q.id}: 同じ 地図`); // 第5部の わくは 入り口だけ（人は 遊びの 場所に いる）
    else assert.equal(placeAt(map, Math.floor(n.x), Math.floor(n.y)), q.place, `${q.id}: 町の 中`);
    assert.ok(n.bang, `${q.id}: 「！」`);
    const has = (f) => f === qvFlag.met(q.id) || f === q.wait || f === '@night';
    assert.ok(condOk(n.show, has) && condOk(n.bang, has), `${q.id}: あとで → 町で「！」`);
    const on = (f) => [qvFlag.met(q.id), qvFlag.on(q.id), q.wait, '@night'].includes(f);
    assert.ok(condOk(n.show, on) && !condOk(n.bang, on), `${q.id}: 受けたら「！」は 消える`);
  }
  for (const id of QV_STORY_SCRIPTS) assert.ok(STORY_SCRIPTS.has(id), id);
  // 手配書の 板: ルミナの町の 南門の 内がわ（お仕事いらい板とは 6マス以上 離す）・大陸の しおさいの港
  const b1 = npcAnywhere('qv_board'), fb = npcAnywhere('fq_board');
  assert.equal(b1.map, fb.map);
  assert.ok(Math.hypot(b1.n.x - fb.n.x, b1.n.y - fb.n.y) >= 6, 'いらい板と 離れて いる');
  for (const [k, b] of [['手配書の板', b1], ['お仕事いらい板', fb]]) {
    const x = Math.floor(b.n.x), y = Math.floor(b.n.y);
    assert.equal(placeAt('overworld', x, y), 'town', `${k}: 町の 中`);
    assert.ok(canStand(MAPS.overworld, x + 0.5, y + 1.5, () => false), `${k}: 前に 立って 読める`);
  }
  assert.equal(npcAnywhere('qv_board2').map, 'c12b_town');
});

test('板・立て札: どの 地図でも、絵の はば（2マス近い）が 重ならない ように 3マスより 離れて いる', () => {
  for (const m of Object.values(MAPS)) {
    const l = [...(m.npcs || []).filter((n) => /^mon:\w*_board$/.test(n.sprite || '')).map((n) => [n.id, n.x, n.y]), ...(m.signs || []).map((g) => [g.text, g.x, g.y])];
    l.forEach((a, i) => l.slice(i + 1).forEach((b) => assert.ok(Math.max(Math.abs(a[1] - b[1]), Math.abs(a[2] - b[2])) > 3, `${m.id}: ${a} と ${b}`)));
  }
});

test('ごほうび: ここでしか もらえない 物（卵・乗り物・しょうごう・職業の種・素材）・装備は 入れない', () => {
  const all = [...QV_MEET, ...QV_WANTED];
  const kinds = new Set();
  for (const q of all) {
    const r = q.reward;
    assert.ok(r.title && r.gold > 0, q.id);
    for (const [id] of r.items || []) {
      const it = ITEMS[id];
      assert.ok(it, id);
      assert.ok(['use', 'mat'].includes(it.type), `${id}: 装備は 入れない`);
      assert.ok(!(it.price > 0), `${id}: 店で 売らない`);
      kinds.add(it.type === 'use' ? 'seed' : 'mat');
      if (it.type === 'mat' && !['star_shard', 'silver_shard'].includes(id)) assert.ok(FX_BY_MAT[id]?.n === 1, `${id}: 鍛冶屋の 効果の わく`);
    }
    if (r.vehicle) { assert.ok(VEHICLES[r.vehicle]?.gift && !VEHICLES[r.vehicle].jobs.length && VEHICLE_ART[r.vehicle], r.vehicle); kinds.add('vehicle'); }
    if (r.egg) kinds.add('egg');
    assert.ok(rewardText(q).includes(r.title), q.id);
    // 手配の 魔物は めずらしい 素材を かならず 落とす（たおす たびに）
    if (q.drop) {
      assert.equal(MAT_DROPS[q.mon]?.[0], q.drop, `${q.id}: たおすと 落とす`);
      assert.ok(r.items.some(([id]) => id === q.drop), `${q.id}: はじめは ごほうびで`);
      assert.ok(ITEMS[q.drop]?.type === 'mat' && FX_BY_MAT[q.drop]?.n === 1, `${q.drop}: 鍛冶屋の 効果の わく`);
      kinds.add('mat');
    }
  }
  assert.deepEqual([...kinds].sort(), ['egg', 'mat', 'seed', 'vehicle']);
  assert.equal(ITEMS.qv_job_seed.effect.type, 'jobBook');
  assert.equal(new Set(all.map((q) => q.reward.title)).size, all.length, 'しょうごうは みんな ちがう');
});

test('漢字・ネタバレ: 4項目 0件・カイや 第1部・第2部の ひみつの 名前を 出さない', () => {
  for (const f of QV_FILES) {
    assert.deepEqual(checkFile(f), [], f);
    // 文字（コメントを のぞく）
    const text = fs.readFileSync(f, 'utf8').split('\n').filter((l) => !/^\s*(\/\/|\*)/.test(l)).map((l) => l.replace(/\/\/ .*$/, '')).join('\n');
    for (const word of ['カイ', 'ソリトゥス', 'ノクト', 'ミナモ', 'リオン', 'アステル', 'イグニア', '千年前', '紋章の勇者']) assert.ok(!text.includes(word), `${f}: ${word}`);
  }
});

// ───────────── 2. 出会い（A）─────────────
test('出会い: 条件で 始まる（設備屋の 系統・夜・第1部 クリア）・1つの 町に 1つ だけ・はい で 受ける', async () => {
  const { world, bot, c } = await setup(201, { job: 'setsubiya' });
  // 昼は 来ない
  day(world, bot);
  assert.ok(!met(await enter(bot, 'port')));
  // 夜 → 来る
  night(world, bot);
  const msgs = await enter(bot, 'port', 0);
  assert.ok(met(msgs), '向こうから 人が 来る');
  assert.ok(said(msgs, /灯台/));
  assert.ok(c.flags.qa1m && c.flags.qa1s, '受けた');
  assert.equal(qvStep(c, 'a1'), QV_TAKEN);
  const sc = qvScreen(c);
  assert.deepEqual(sc.active.map((x) => x.id), ['a1']);
  // 受けて いる 物は もう 来ない
  assert.ok(!met(await enter(bot, 'port')));
  // 地図の しるし・クエストの 画面（たのまれごとの 一らんには 出さない … qv）
  assert.ok(subQuests(c).some((q) => q.qv && q.find === 'qv_a1_gen'));
  assert.ok(questMarks(c, 'sea').some((m) => m.label === QA.a1.name));
  // 系統が いない（せんし）と 来ない
  const w2 = await setup(202, { job: 'warrior' });
  night(w2.world, w2.bot);
  assert.ok(!met(await enter(w2.bot, 'port')));
  assert.ok(!w2.c.flags.qa1m);
  // 第1部 クリアの 前も 来ない
  const w3 = await setup0(203, { flags: ['c4_clear', 'c2_port_seen'] });
  w3.c.job = 'setsubiya';
  night(w3.world, w3.bot);
  assert.ok(!met(await enter(w3.bot, 'port')));
});

test('あとで: 町で「！」で 待つ・しばらく（町に 3回 入るまで）自分からは 来ない・話すと 受けられる', async () => {
  const { world, bot, c } = await setup(204, { job: 'setsubiya' });
  night(world, bot);
  assert.ok(met(await enter(bot, 'port', 1)));
  assert.ok(c.flags.qa1m && !c.flags.qa1s, 'あとで');
  assert.equal(c.quests.qa1z, QV_SNOOZE);
  assert.deepEqual(qvScreen(c).found.map((x) => x.id), ['a1']);
  for (let i = 0; i < QV_SNOOZE; i++) assert.ok(!met(await enter(bot, 'port')), `${i + 1}回め は 来ない`);
  // しばらく たったら また 来る（また あとで）
  assert.ok(met(await enter(bot, 'port', 1)));
  // 「！」の 人に 話して 受ける
  await talkTo(bot, 'qv_a1_host', [0]);
  assert.ok(c.flags.qa1s);
  assert.equal(qvStep(c, 'a1'), QV_TAKEN);
});

test('やめる: クエストの 画面から いつでも・しらべる 所が 消える・「！」の 人に 話すと つづきから', async () => {
  const { world, bot, c } = await setup(205, { job: 'setsubiya' });
  takeQ(c, 'a1');
  c.quests.qa1 = 4;
  const gen = npcAnywhere('qv_a1_gen').n;
  assert.ok(condOk(gen.show, (f) => !!c.flags[f]));
  bot.send({ t: 'menu', action: 'qv', op: 'quit', id: 'a1' });
  await play(bot);
  assert.ok(!c.flags.qa1s && c.flags.qa1m, 'やめた');
  assert.ok(!condOk(gen.show, (f) => !!c.flags[f]), 'しらべる 所が 消える');
  assert.ok(!subQuests(c).some((q) => q.qv), '地図の しるしも 消える');
  assert.equal(qvScreen(c).found[0].id, 'a1');
  // やめた 物は 自分からは 来ない（「！」の 人に 話すと つづき）
  night(world, bot);
  assert.ok(!met(await enter(bot, 'port')));
  const msgs = await talkTo(bot, 'qv_a1_host', [0]);
  assert.ok(said(msgs, /続き/));
  assert.ok(c.flags.qa1s);
  assert.equal(qvStep(c, 'a1'), 4, 'つづきから');
  // 物語は 止まらない（目標は そのまま）
  assert.equal(c.objective, (await setup(205, { job: 'setsubiya' })).c.objective);
});

test('出さない 時: 戦いの すぐ あと・物語の 場面の とちゅう・家族の だれかが 場面を 見て いる 時（おちついたら 出す）', async () => {
  const { world, bot, c } = await setup(206, { job: 'setsubiya' });
  night(world, bot);
  const d = doorOf('port');
  await place(bot, d.map, d.out[0], d.out[1]);
  // 戦いの すぐ あと（むてきの 間）
  bot.s.invuln = 3000;
  bot.send({ t: 'move', x: d.in[0] + 0.5, y: d.in[1] + 0.5, dir: 'up', moving: true, seq: bot.s.posSeq });
  await tickN(world, 1);
  assert.ok(!c.flags.qa1m, '戦いの すぐ あとは 出ない');
  assert.equal(bot.s.qvPend, 'port', '入った しるしは のこる');
  // 家族の だれかが 場面の 中
  const kid = new Bot(world, 'ユイ');
  await kid.login();
  await kid.createAndPlay('priest');
  await kid.settle();
  bot.send({ t: 'party', action: 'invite', sid: kid.s.id });
  kid.send({ t: 'party', action: 'accept' });
  await play(bot);
  kid.s.busy = 'script';
  bot.s.invuln = 0;
  bot.send({ t: 'move', x: d.in[0] + 1.5, y: d.in[1] + 0.5, dir: 'right', moving: true, seq: bot.s.posSeq });
  await tickN(world, 1);
  assert.ok(!c.flags.qa1m, '家族が 場面を 見て いる 間は 出ない');
  kid.s.busy = null;
  // おちついたら 出る
  bot.s.invuln = 0;
  bot.choice = 0;
  bot.send({ t: 'move', x: d.in[0] + 0.5, y: d.in[1] + 0.5, dir: 'left', moving: true, seq: bot.s.posSeq });
  await play(bot);
  assert.ok(c.flags.qa1m, 'おちついたら 出る');
});

// ───────────── 3. 出会いの 4つを 最後まで ─────────────
test('A1 灯台: 戦い → 設備屋が ベルトを 直す → 配電盤（まちがえても やり直せる）→ ごほうび（1回だけ）', async () => {
  const { bot, c } = await setup(207, { job: 'setsubiya' });
  takeQ(c, 'a1');
  let msgs = await talkTo(bot, 'qv_a1_gen');
  assert.ok(msgs.some((m) => m.t === 'battleStart'), '戦い');
  assert.equal(qvStep(c, 'a1'), 3);
  await talkTo(bot, 'qv_a1_gen');
  assert.equal(qvStep(c, 'a1'), 4, '設備屋が 直した');
  await talkTo(bot, 'qv_a1_panel', [0]);
  assert.equal(qvStep(c, 'a1'), 4, 'まちがえた');
  await talkTo(bot, 'qv_a1_panel', [1]);
  assert.equal(qvStep(c, 'a1'), 5);
  const gold = c.gold, seed = itemCount(c, 'qv_job_seed');
  msgs = await talkTo(bot, 'qv_a1_host');
  assert.ok(c.flags.qa1d && !c.flags.qa1s);
  assert.ok(c.vehicles.includes('qv_lamp_car'));
  assert.equal(itemCount(c, 'qv_job_seed'), seed + 1);
  assert.equal(c.gold, gold + QA.a1.reward.gold);
  assert.ok(qvTitles(c).includes('灯台の明かり番'));
  assert.ok(said(msgs, /称号/));
  assert.ok(!('qa1' in c.quests), 'おわったら すすみの 数は けす（セーブを 小さく）');
  assert.deepEqual(qvScreen(c).done.map((x) => x.id), ['a1']);
  assert.ok(!labDoneQuests(c).includes(QA.a1.name), 'たのまれごとの 一らんとは べつ');
  await talkTo(bot, 'qv_a1_host');
  assert.equal(c.gold, gold + QA.a1.reward.gold, '1回だけ');
  // 設備屋が いないと 直せない
  const w = await setup(208, { job: 'warrior' });
  takeQ(w.c, 'a1');
  w.c.quests.qa1 = 3;
  assert.ok(said(await talkTo(w.bot, 'qv_a1_gen'), /設備屋の人/));
  assert.equal(qvStep(w.c, 'a1'), 3);
});

test('A2 雪の竜（竜の 仲間）・A3 お弁当（料理人）・A4 自まん大会: 最後まで', async () => {
  // A2
  {
    const { world, bot, c } = await setup(209, { job: 'warrior', flags: ['c7_clear'] });
    c.flags.monster_bond = true;
    addMonsterCompanion(world, bot.s, 'chibi_dragon', 1);
    takeQ(c, 'a2');
    for (const id of QV_SPOTS.snow) await talkTo(bot, id);
    assert.equal(c.quests.qa2b, 7);
    await talkTo(bot, 'qv_a2_host', [1]);
    assert.ok(!c.flags.qa2d, 'まちがえた');
    const eggs = (c.eggs || []).length + (c.eggBox || []).length;
    await talkTo(bot, 'qv_a2_host', [0]);
    assert.ok(c.flags.qa2d);
    const all = [...(c.eggs || []), ...(c.eggBox || [])];
    assert.equal(all.length, eggs + 1, '卵');
    assert.equal(all.at(-1).rar, 'sr', 'めずらしい 卵');
  }
  // A3（料理人）
  {
    const { bot, c } = await setup(210, { job: 'cook', flags: ['c11_act1'] });
    takeQ(c, 'a3');
    for (const id of QV_SPOTS.star) await talkTo(bot, id);
    await talkTo(bot, 'qv_a3_host', [1]);
    assert.ok(!c.flags.qa3d);
    await talkTo(bot, 'qv_a3_host', [0]);
    assert.ok(c.flags.qa3d);
    assert.equal(itemCount(c, 'qv_job_seed'), 3);
  }
  // A4
  {
    const { bot, c } = await setup(211, { job: 'warrior', flags: ['c12_act3', 'c12d_start'] });
    takeQ(c, 'a4');
    await talkTo(bot, 'qv_a4_mc', [0]);
    assert.equal(qvStep(c, 'a4'), 3);
    for (const id of QV_SPOTS.pail) await talkTo(bot, id);
    await talkTo(bot, 'qv_a4_mc', [2]);
    assert.ok(!c.flags.qa4d, 'まちがえた');
    assert.equal(qvStep(c, 'a4'), 4);
    await talkTo(bot, 'qv_a4_mc', [0]);
    assert.ok(c.flags.qa4d);
    assert.ok(c.vehicles.includes('qv_family_bike'));
  }
});

// ───────────── 4. 手配（B）─────────────
async function nearSym(bot, w) {
  const ms = mapState(bot.world, w.map);
  const sym = ms.symbols.get(`q${w.id}`);
  assert.ok(sym, `${w.id} が 出て いる`);
  await place(bot, w.map, Math.floor(sym.x), Math.floor(sym.y));
  sym.x = bot.s.x;
  sym.y = bot.s.y + 1;
  bot.s.invuln = 0;
  return sym;
}
test('A6 お皿の持ち主探し（第140回 A班）: 谷の村に 入ると 来る・「！」でも 待つ・三枚は どの じゅんでも・ヒカリの 話の あとで フウ・ごほうび・いつでも やめられる', async () => {
  const { bot, c } = await setup(231, { flags: ['c13_act4', 'c14a_start', 'c14a_open', 'c14a_seen'] });
  const host = npcAnywhere('qv_a6_host').n, has = (f) => !!c.flags[f];
  assert.ok(!condOk(host.show, has), '子に 会う 前は まだ');
  c.flags.c14a_child = true;
  assert.ok(condOk(host.show, has) && condOk(host.bang, has), '会う 前でも「！」で 待って いる');
  // お年よりは、受ける 前は いない
  for (const id of ['nami', 'mugi', 'hikari', 'fuu']) assert.ok(!condOk(npcAnywhere(`qv_a6_${id}`).n.show, has), id);
  // 谷の 道から 歩いて 入る（村は 地図 ぜんぶが 町の わく）
  const w = MAPS.c14a_road.warps.find((e) => e.to.map === 'c14a_town');
  await place(bot, 'c14a_road', w.x, w.y - 1 > 0 && !isBlocked(MAPS.c14a_road, w.x, w.y - 1, () => true) ? w.y - 1 : w.y + 1);
  const from = bot.msgs.length;
  bot.send({ t: 'move', x: w.x + 0.5, y: w.y + 0.5, dir: 'down', moving: true, seq: bot.s.posSeq });
  await play(bot);
  bot.s.invuln = 0;
  bot.send({ t: 'move', x: bot.s.x, y: bot.s.y + 1, dir: 'down', moving: true, seq: bot.s.posSeq });
  await play(bot);
  const msgs = bot.msgs.slice(from);
  assert.ok(met(msgs) && said(msgs, /名前入りのお皿/) && c.flags.qa6s, '向こうから 来て 受けた');
  // フウは、ヒカリの 話を 聞くまで
  assert.ok(said(await talkTo(bot, 'qv_a6_fuu'), /まず、ヒカリちゃんに/) && !((c.quests.qa6b || 0) & 4));
  assert.equal(qvSubQuests(c).find((q) => q.id === 'a6' || /お皿/.test(q.name))?.find, 'qv_a6_nami');
  assert.ok(said(await talkTo(bot, 'qv_a6_hikari'), /半分ずつ使ったの/));
  assert.ok(said(await talkTo(bot, 'qv_a6_fuu'), /今から行く/));
  assert.ok(said(await talkTo(bot, 'qv_a6_mugi'), /この歯形/));
  // とちゅうで やめても、のこりは そのまま
  bot.send({ t: 'menu', action: 'qv', op: 'quit', id: 'a6' });
  await play(bot);
  assert.ok(!c.flags.qa6s);
  await talkTo(bot, 'qv_a6_host', [0]);
  assert.ok(c.flags.qa6s && said(await talkTo(bot, 'qv_a6_host'), /あと1枚/));
  assert.ok(said(await talkTo(bot, 'qv_a6_nami'), /走って帰ったの/));
  const gold = c.gold, end = await talkTo(bot, 'qv_a6_host');
  assert.ok(said(end, /また行くから/) && c.flags.qa6d && c.gold - gold === 8000);
  assert.ok(c.vehicles.includes('qv_dish_sled') && itemCount(c, 'qv_job_seed') === 3 && qvTitles(c).includes('お皿の届け人'));
  // そのあと、ヒカリと フウは いっしょに いる
  assert.ok(condOk(npcAnywhere('qv_a6_fuu2').n.show, has) && !condOk(npcAnywhere('qv_a6_fuu').n.show, has));
  assert.ok(said(await talkTo(bot, 'qv_a6_fuu2'), /五十年分/));
  await talkTo(bot, 'qv_a6_host');
  assert.equal(c.gold - gold, 8000, 'ごほうびは 1回だけ');
});

test('A7 飛んだお弁当（小学校の先生）・A8 消える幻灯会（設備屋）: 向こうから 来る・系統が いない 時も 話は 聞ける・まちがえても やり直せる・負けても やり直せる', async () => {
  const F = ['c13_act4', 'c14a_start', 'c14a_open', 'c14a_seen', 'c14a_child']; // 設備屋の 依頼は 谷の 村の 子に 会った あと（第145回）
  for (const [seed, id, root, spots, place14, wrong, right, re] of [
    [232, 'a7', 'elem_teacher', ['qv_a7_box3', 'qv_a7_box1', 'qv_a7_box2'], 'c13c_town', [1, 1], 0, /一番、ごうかだ/],
    [233, 'a8', 'setsubiya', ['qv_a8_spot3', 'qv_a8_spot2', 'qv_a8_spot1'], 'c13b_town', [0, 1], 0, /こわれていたんじゃ、なかった/],
  ]) {
    const q = QA[id], { bot, c } = await setup(seed, { job: root, flags: F });
    const msgs = await enter(bot, place14, 0);
    assert.ok(met(msgs) && c.flags[qvFlag.on(id)], `${id}: 来る`);
    for (const sp of spots) await talkTo(bot, sp);
    assert.equal(c.quests[qvKey(id, 'b')], 7, `${id}: 三つ`);
    // その 系統の 人が いない → 話だけ
    c.job = 'warrior';
    await talkTo(bot, q.npc);
    assert.ok(!c.flags[qvFlag.done(id)]);
    c.job = root;
    const gold = c.gold, end = await talkTo(bot, q.npc, [...wrong, right]);
    assert.ok(c.flags[qvFlag.done(id)] && said(end, re), `${id}: おわった`);
    assert.equal(c.gold - gold, 5000);
    assert.ok(qvTitles(c).includes(q.reward.title) && itemCount(c, 'qv_job_seed') === 2);
    // その 系統で なくても、「！」の 人の 話は 聞ける（自分からは 来ない）
    const o = await setup(seed + 10, { job: 'warrior', flags: F });
    assert.ok(!met(await enter(o.bot, place14)), `${id}: 自分からは 来ない`);
    await talkTo(o.bot, q.npc, [0]);
    assert.ok(o.c.flags[qvFlag.on(id)], `${id}: 話せば 受けられる`);
    assert.ok(FIXED_ENCOUNTERS[id === 'a7' ? 'qv_a7_crow' : 'qv_a8_bat'].loseOk);
    // ひとりの 時は 弱く なる（4人は 前の まま）
    const enc = FIXED_ENCOUNTERS[id === 'a7' ? 'qv_a7_crow' : 'qv_a8_bat'], foe = () => ({ species: enc.group[0][0], hp: 1000, maxHp: 1000, atk: 100, mag: 100, speed: 1 });
    const one = { allies: [{}], enemies: [foe()] }, four = { allies: [{}, {}, {}, {}], enemies: [foe()] };
    scaleByPeople(one, undefined, enc.people); scaleByPeople(four, undefined, enc.people);
    assert.ok(one.enemies[0].maxHp <= 400 && one.enemies[0].atk === 60 && four.enemies[0].maxHp === 1000 && four.enemies[0].atk === 100, `${id}: 人数`);
  }
});

test('手配: 手配書で 受ける → 光る 名前つきの 魔物が 1体 → ふれて たおす → ごほうび（1回だけ）・また さがせる・やめる', async () => {
  const { world, bot, c } = await setup(212, { job: 'warrior' });
  day(world, bot);
  const w = QW.w1;
  // 受ける 前は 出ない
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(world, 25);
  assert.ok(!mapState(world, w.map).symbols.has('qw1'));
  const msgs = await talkTo(bot, 'qv_board', [0, 0]);
  assert.ok(said(msgs, /黄金の角/));
  assert.ok(c.flags.qw1s, '受けた');
  // 手がかり（クエストの 画面と 地図の しるし）
  assert.ok(qvScreen(c).active.some((x) => x.id === 'w1' && /静か雪の森/.test(x.text)));
  assert.ok(questMarks(c, 'north').some((m) => m.x === w.mark.x && m.y === w.mark.y));
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(world, 25);
  const ms = mapState(world, w.map);
  const sym = ms.symbols.get('qw1');
  assert.ok(sym && sym.qv === 'w1' && sym.sp === w.mon, '出た');
  assert.equal([...ms.symbols.values()].filter((s) => s.qv).length, 1, '1体 だけ');
  // 画面に 送る（光の 色）
  const snap = bot.msgs.filter((m) => m.t === 'snap' && m.map === w.map).at(-1);
  assert.equal(snap.syms.find((s) => s.id === 'qw1')?.w, w.glow);
  // 受けて いない 人には 見えない
  const other = { char: { flags: {} }, night: false };
  assert.ok(!qvSyms({ worldFlags: () => ({}), now: () => world.now() }, other, [{ id: 'qw1' }, { id: 'm1' }]).some((x) => x.id === 'qw1'));
  // やめる（手配書から）→ 消える → また 受ける
  await talkTo(bot, 'qv_board', [0, 0]);
  assert.ok(!c.flags.qw1s, 'やめた');
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(world, 25);
  assert.ok(!ms.symbols.has('qw1'), 'やめたら 消える');
  await talkTo(bot, 'qv_board', [0, 0]);
  assert.ok(c.flags.qw1s);
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(world, 25);
  // ふれる → 戦い → 勝つ
  const s2 = await nearSym(bot, w);
  const gold = c.gold;
  const chance0 = world.rng.chance;
  world.rng.chance = () => false;
  bot.send({ t: 'touch', id: s2.id });
  await play(bot);
  assert.ok(bot.msgs.some((m) => m.t === 'battleStart'), '戦った');
  assert.ok(c.flags.qw1d && !c.flags.qw1s, 'たおした');
  assert.ok(!ms.symbols.has('qw1'), '消えた');
  assert.equal(itemCount(c, 'qv_gold_antler'), 1);
  assert.ok(c.gold >= gold + w.reward.gold);
  assert.ok(qvTitles(c).includes(w.reward.title));
  // また さがす（仲間に なりたがる かも。ごほうびは もう ない）
  await talkTo(bot, 'qv_board', [0, 0]);
  assert.ok(c.flags.qw1s);
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(world, 25);
  const s3 = await nearSym(bot, w);
  world.rng.chance = () => true;
  bot.send({ t: 'touch', id: s3.id });
  await play(bot);
  world.rng.chance = chance0;
  assert.equal(itemCount(c, 'qv_gold_antler'), 2, '素材は たおす たびに・ほかの ごほうびは 1回だけ');
  assert.equal(itemCount(c, 'qv_job_seed'), 1, 'ごほうびは 1回だけ');
  const friend = (c.companions || []).find((e) => e.species === w.base);
  assert.ok(friend && friend.char.color === w.color, '仲間に なった（めずらしい 色）');
  assert.ok(c.flags.qw1f);
  // 仲間に なった あとも、強さの 段を えらんで また さがせる（H 係。仲間に なりたがるのは 1回だけ）
  const again = await talkTo(bot, 'qv_board', [0, 9]);
  assert.ok(said(again, /仲間になってくれた/) && said(again, /どの強さで/));
  assert.ok(!c.flags.qw1s);
});

test('手配: 夜だけ 出る 鳥・にげたら また うごく・お話の 前は 手配書に ない', async () => {
  const { world, bot, c } = await setup(213, { job: 'warrior', flags: ['c7_clear'] });
  const w = QW.w2;
  c.flags.qw2s = true;
  day(world, bot);
  await place(bot, w.map, w.mark.x, w.mark.y);
  await tickN(world, 25);
  assert.ok(!mapState(world, w.map).symbols.has('qw2'), '昼は 出ない');
  night(world, bot);
  await tickN(world, 25);
  const sym = mapState(world, w.map).symbols.get('qw2');
  assert.ok(sym?.tod === 'night', '夜は 出る');
  // 第1部 クリアの 前は 手配書に 何も ない
  const pre = SCRIPTS.qv_board({ flag: () => false, quest: () => 0 });
  assert.ok(!JSON.stringify(pre).includes('"choice"'));
  // 大陸の 手配は 大陸の 話の あとから
  const mid = SCRIPTS.qv_board({ flag: (f) => ['c5_clear', 'c7_clear'].includes(f), quest: () => 0 });
  assert.ok(JSON.stringify(mid).includes('青い火の鳥') && !JSON.stringify(mid).includes('大ガニ'));
});

// ───────────── 4b. 手配の 魔物の 強さは 戦いの 人数で 合わせる ─────────────
test('手配: 戦いの 人数（家族・仲間・ゲスト。魔物の 仲間は 半人ぶん）で HP・攻撃・速さを 合わせる・4人と 5人は 前の まま', async () => {
  const P = (k) => ({ kind: k });
  assert.equal(peopleCount([P('player')]), 1);
  assert.equal(peopleCount([P('player'), P('support')]), 2);
  assert.equal(peopleCount([P('player'), P('monster'), P('monster'), P('monster')]), 3, '魔物の 仲間は 半人ぶん');
  assert.equal(peopleCount([P('player'), P('support'), P('support'), P('guest')]), 4, 'ゲストも 数える');
  assert.equal(peopleCount([P('player'), P('support'), P('support'), P('support'), P('support'), P('guest')]), 5);
  for (const w of QV_WANTED) {
    const t = MONSTERS[w.mon].people;
    assert.ok(t, w.id);
    for (const k of ['hp', 'atk', 'spd']) {
      assert.deepEqual(t[k].slice(3), [1, 1], `${w.id}: 4人・5人は 前の まま`);
      assert.ok(t[k].every((v, i) => v > 0 && v <= 1 && (i === 0 || v >= t[k][i - 1])), `${w.id}: 人が 少ない ほど 弱い`);
    }
    const m = MONSTERS[w.mon];
    const mk = (n) => ({ allies: Array(n).fill(P('player')), enemies: [{ species: w.mon, maxHp: m.hp, hp: m.hp, atk: m.str, mag: m.mag, speed: m.speed }] });
    const one = mk(1), four = mk(4);
    scaleByPeople(one); scaleByPeople(four);
    assert.equal(four.enemies[0].maxHp, m.hp);
    assert.ok(one.enemies[0].maxHp < m.hp * 0.5 && one.enemies[0].atk < m.str && one.enemies[0].speed < m.speed, w.id);
  }
  // ふつうの 魔物・ボスは かわらない
  const b = { allies: [P('player')], enemies: [{ species: 'gear_beetle', maxHp: 100, hp: 100, atk: 10, mag: 10, speed: 1 }] };
  scaleByPeople(b);
  assert.equal(b.enemies[0].maxHp, 100);
  // 本当の 戦い: ひとりで ふれると 弱く なって いる
  const { world, bot, c } = await setup(217, { job: 'warrior' });
  day(world, bot);
  c.flags.qw1s = true;
  await place(bot, 'north', QW.w1.mark.x, QW.w1.mark.y);
  await tickN(world, 25);
  const sym = await nearSym(bot, QW.w1);
  bot.send({ t: 'touch', id: sym.id });
  for (let i = 0; i < 50 && !world.battles.size; i++) { bot.flushQueue(); await tickN(world, 1); }
  const ctx = [...world.battles.values()][0];
  assert.ok(ctx, '戦い');
  const e = ctx.battle.enemies[0];
  assert.equal(e.species, QW.w1.mon);
  assert.ok(e.maxHp <= Math.round(MONSTERS[QW.w1.mon].hp * MONSTERS[QW.w1.mon].people.hp[0]), `ひとりの HP ${e.maxHp}`);
  const st = bot.msgs.find((m) => m.t === 'battleStart');
  assert.equal(st.snap.enemies?.[0]?.maxHp ?? st.snap.combatants?.find((x) => x.side === 'enemy')?.maxHp ?? e.maxHp, e.maxHp, 'はじめの 画面も 合わせた 数');
  await play(bot);
});

// ───────────── 5. 家族で 遊ぶ 時 ─────────────
test('家族で 遊ぶ 時: リーダーが 入った 時だけ・リーダーの フラグで 進む・家族 3人で 水の都', async () => {
  const { world, bot: papa, c } = await setup(214, { job: 'warrior', flags: ['c12_act3', 'c12d_start'] });
  const kids = [];
  for (const name of ['ユイ', 'ソウ']) {
    const k = new Bot(world, name);
    await k.login();
    await k.createAndPlay('priest');
    await k.settle();
    kids.push(k);
  }
  // 2人では 来ない
  papa.send({ t: 'party', action: 'invite', sid: kids[0].s.id });
  kids[0].send({ t: 'party', action: 'accept' });
  await play(papa);
  assert.ok(!met(await enter(papa, 'c12c_capital')));
  // 3人 そろうと 来る（家族も いっしょに 見る）
  papa.send({ t: 'party', action: 'invite', sid: kids[1].s.id });
  kids[1].send({ t: 'party', action: 'accept' });
  await play(papa);
  // 家族は リーダーの そばに いる
  const d = doorOf('c12c_capital');
  for (const k of kids) await place(k, d.map, d.far[0], d.far[1] + 1);
  const k0 = kids[0].msgs.length;
  assert.ok(met(await enter(papa, 'c12c_capital', 0)));
  assert.ok(kids[0].msgs.slice(k0).some((m) => m.t === 'script' && m.spectator), '家族も 見る');
  assert.ok(c.flags.qa4s, 'リーダーの フラグ');
  for (const k of kids) assert.ok(!world.data.characters[k.char.id].flags.qa4m, '手伝う 人の フラグは かえない');
  // 大会を 最後まで（家族も 見る・品は いっしょに いる みんなに・称号は リーダー）
  await talkTo(papa, 'qv_a4_mc', [0]);
  for (const id of QV_SPOTS.pail) await talkTo(papa, id);
  await talkTo(papa, 'qv_a4_mc', [0]);
  assert.ok(c.flags.qa4d && c.vehicles.includes('qv_family_bike'));
  for (const k of kids) assert.ok(world.data.characters[k.char.id].vehicles?.includes('qv_family_bike'), `${k.name} も 乗り物`);
  assert.ok(qvTitles(c).includes(QA.a4.reward.title));
  // 手伝う 人が 町に 入っても 始まらない
  const kc = world.data.characters[kids[1].char.id];
  kc.flags.c12_act3 = true;
  assert.ok(!met(await enter(kids[1], 'c12c_capital')));
});

// ───────────── 6. 先回り（C）の わく ─────────────
test('先回り（わく）: 品を 持って いると ボスが 1回 弱まる（ボスの 戦いの がわで 見る）・今は 中みなし', async () => {
  const list = [{ id: 'cx', kingdom: 'ためし', open: true, fight: 'qv_a1_bug', item: 'tablet_copy', weak: 'ためしの大技' }];
  assert.deepEqual(prepsFor('qv_a1_bug', () => true), [], 'ほかの 戦いには 効かない');
  assert.equal(prepsFor('c13b_dracul', (id) => id === 'c13b_dawn').length, 1, '明かりの国の ボス');
  assert.deepEqual(prepsFor('c13b_dracul', () => false), [], '持って いない 時は 効かない');
  // クエストの 画面: うわさを 聞いたら 受けている・見つけたら おわった（やめる は ない … 行かなくても 先へ 進める）
  const ch = { flags: { c13b_village: true }, keyItems: [] };
  assert.ok(qvScreen(ch).active.some((x) => x.id === 'c1' && !x.quit));
  ch.keyItems.push('c13b_dawn');
  assert.ok(qvScreen(ch).done.some((x) => x.id === 'c1'));
  assert.deepEqual(prepsFor('qv_a1_bug', () => false, list), []);
  const b = {};
  assert.equal(applyPrep(b, 'qv_a1_bug', (id) => id === 'tablet_copy', list).length, 1);
  assert.ok(prepReady(b, 'cx'));
  assert.match(prepUse(b, 'cx', list), /ためしの大技が1回弱まった/);
  assert.ok(!prepReady(b, 'cx') && prepUse(b, 'cx', list) === null, '1回 だけ');
  // 本当の 戦い: 表に 足すと、リーダーが 持って いる 時だけ 戦いに 入る
  const { bot, c } = await setup(215, { job: 'setsubiya' });
  QV_PREP.push(list[0]);
  try {
    takeQ(c, 'a1');
    addItem(c, 'tablet_copy', 1);
    const seen = [];
    const orig = bot.world.battles.set.bind(bot.world.battles);
    bot.world.battles.set = (k, ctx) => { seen.push(ctx); return orig(k, ctx); };
    await talkTo(bot, 'qv_a1_gen');
    assert.ok(seen.some((x) => x.battle.prep?.cx === 1), '戦いに 入った');
  } finally {
    QV_PREP.pop();
  }
});

// ───────────── 7. 前の セーブ・セーブの 大きさ ─────────────
test('前の セーブ: クエストの きろくが ない キャラでも こわれない・おわった あとの セーブは 小さい', async () => {
  const old = repairChar({ id: 'x', name: 'むかし', job: 'warrior', flags: { c5_clear: true } });
  assert.deepEqual(qvScreen(old), { active: [], found: [], done: [] });
  assert.deepEqual(qvSubQuests(old), []);
  assert.deepEqual(qvTitles(old), []);
  assert.ok(meetCondOk(QA.a1, { flag: (f) => f === 'c5_clear', night: true, chars: [{ job: 'setsubiya' }] }));
  assert.ok(!meetCondOk(QA.a1, { flag: (f) => f === 'c5_clear', night: true, chars: [{ job: 'warrior' }] }));
  // ぜんぶ おわった キャラの ふえる 長さ（短い id と 数字だけ）
  const { c } = await setup(216, { job: 'warrior' });
  const before = exportCode(c).length;
  for (const q of [...QV_MEET, ...QV_WANTED]) { c.flags[qvFlag.met(q.id)] = true; c.flags[qvFlag.done(q.id)] = true; }
  for (const w of QV_WANTED) c.flags[qvFlag.friend(w.id)] = true;
  c.quests = { ...(c.quests || {}), qa1: 4, qa2b: 3, qa3z: 2 };
  const after = exportCode(c).length;
  assert.ok(after - before < 200 + (QB_MEET.length + (PART4_C14C_OPEN ? 2 : 0) + N15 * 3 + N16 + N17) * 14, `ふえた 長さ ${after - before}文字`);
  const back = repairChar(JSON.parse(JSON.stringify(c)));
  assert.equal(qvScreen(back).done.length, 14 + QB_MEET.length + (PART4_C14C_OPEN ? 2 : 0) + N15 * 3 + N16 + N17); // 第140回 A班: 出会い 10こ ＋ 手配 4体
});
