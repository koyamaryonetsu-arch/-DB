// 第5部 第1章 第2幕「草の海」（第151回 物語の 係）※ ネタバレ注意（docs/plan-part5.md の 5）。幕は 閉じた まま、開いた 形の 台本で ためす
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { player15 } from './c15a-play.js';
import { said, place, stepOn, talkTo, walkTo, fixedWorld } from './c9a-play.js';
import { step, quiet, pathTo, stride, press, joinParty } from './qb-helpers.js';
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { OBJECTIVE_TARGETS } from '../public/js/shared/data/quest-targets.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C15B_OPEN, C15B, C15B_LINE, C15B_MAP, C15B_MAP_IDS, C15B_BATTLE, C15B_GO_OBJ } from '../public/js/shared/maps/c15b-flags.js';
import { C15B_MARK, C15B_CHEST_IDS } from '../public/js/shared/maps/c15b-names.js';
import { SEA_POS15B as P, BACK_POS15B as BP, ROCK_POS15B as RP, NEST_POS15B as NP } from '../public/js/shared/maps/c15b-rows.js';
import { HERD_BEAT } from '../public/js/shared/maps/c15b.js';
import { applyCh15b, c15bScripts, objective15b, C15B_OBJ, C15B_OBJ_ALL, CH15B_OBJECTIVE_TARGETS, CH15B_OBJECTIVE_TALK } from '../public/js/shared/data/story-c15b.js';
import { packTrail, unpackTrail, emptyTrail, setBit, stepCells } from '../public/js/shared/c15b-trail.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';

applyCh15b(SCRIPTS, STORY_SCRIPTS, { open: true });
Object.assign(OBJECTIVE_TARGETS, CH15B_OBJECTIVE_TARGETS);
for (const id of Object.values(C15B_BATTLE)) FIXED_ENCOUNTERS[id] ||= { group: [['pururin', 1, 1]], canFlee: false };
const { sea: SEA, back: BACK, rock: ROCK, nest: NEST } = C15B_MAP;
const FILES = ['shared/maps/c15b-flags.js', 'shared/maps/c15b-names.js', 'shared/maps/c15b.js', 'shared/data/story-c15b.js', 'shared/world/qv-scenes-c15b.js'].map((f) => `public/js/${f}`);
const player = (world, name, extra = []) => player15(world, name, C15A.act1, ['c15a_hl', ...extra]);
const scene = (world, c, id) => world.qvScenes?.get(`${c.id}:${id}`);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

test('下じき: 幕は 閉じて いる・名前の 約束・閉じて いる 間は 始まらない・目標の 文と 行き先と ひとこと', () => {
  assert.equal(PART5_C15B_OPEN, false);
  assert.deepEqual(C15B_LINE, ['c15b_start', 'c15b_view', 'c15b_herd', 'c15b_back', 'c15b_mid', 'c15b_boss', 'c15_act2']);
  const x = { flag: () => true, c: {} }, closed = c15bScripts(false, { c15a_deep: () => [['say', null, 'まだ']] });
  assert.deepEqual(closed.c15a_deep(x), [['say', null, 'まだ']]);
  for (const k of ['c15b_drum_event', 'c15b_look1_event', 'c15b_herd_event', 'c15b_wing_event', 'c15b_smoke_event']) assert.deepEqual(closed[k]({ ...x, flag: (f) => f !== C15B.act2 && f === C15B.start }), [], k);
  assert.ok(!MAPS.c15a_grass.warps.some((w) => w.to.map === SEA), '北の 草は まだ 通れない');
  for (const t of C15B_OBJ_ALL) { assert.ok(CH15B_OBJECTIVE_TARGETS[t]?.length, t); assert.ok(Object.values(CH15B_OBJECTIVE_TALK[t]).every((s) => s.length >= 9), t); }
  assert.equal(objective15b(() => false), C15B_GO_OBJ);
});

test('字の きまり・せりふの 長さ・書かない こと（鉄の 足跡・相棒の わけ）・宝箱は 装備なし', () => {
  let n = 0;
  for (const f of FILES) {
    assert.ok(gameFiles().some((q) => q.endsWith(f)), `kanji-check が 見る: ${f}`);
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
    const src = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
    for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) { if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue; n++; const ls = m[1].replace(/\{buddy\}|\{name\}/g, 'ああああ').split('\\n'); assert.ok(ls.length <= 2 && ls.every((l) => [...l].length <= 32), m[1]); }
    for (const w of ['鉄', 'カイ', 'ロボット', '四角い足', '卵から']) assert.ok(!src.includes(w), `「${w}」を 書かない: ${f}`);
  }
  assert.ok(n > 150, `せりふ ${n}`);
  assert.deepEqual(C15B_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => c.id)).sort(), [...C15B_CHEST_IDS].sort());
});

test('地図: どこへも 行ける（見晴らし岩・宝箱・広場・北の 出口）・1マス はばの 曲がりかどが ない', () => {
  const reach = (m, s) => { const seen = new Set([s.y * m.w + s.x]), q = [[s.x, s.y]]; while (q.length) { const [x, y] = q.pop(); for (const [a, b] of D4) { const k = (y + b) * m.w + x + a; if (x + a < 0 || y + b < 0 || x + a >= m.w || y + b >= m.h || seen.has(k) || isBlocked(m, x + a, y + b, () => false)) continue; seen.add(k); q.push([x + a, y + b]); } } return seen; };
  for (const [id, from, list] of [[SEA, P.arrive, [...P.looks, P.baby, P.mother, P.south[0]]], [BACK, BP.arrive, [BP.head, BP.bed, { x: BP.nest.x, y: BP.nest.y + 1 }, { x: BP.pond.x, y: BP.pond.y - 3 }]], [ROCK, RP.arrive, [RP.up[1], { x: RP.boss.x, y: RP.boss.y + 3 }]], [NEST, NP.arrive, [NP.down[1], { x: NP.smoke.x + 3, y: NP.smoke.y + 1 }]]]) {
    const m = MAPS[id], s = reach(m, from);
    for (const p of list) assert.ok(s.has(p.y * m.w + p.x), `${id} ${p.x},${p.y}`);
    for (const c of m.chests) assert.ok(D4.some(([a, b]) => s.has((c.y + b) * m.w + c.x + a)), c.id);
    for (const t of m.tiles) assert.ok(TILE_INFO[t] || t === T.VOID, `${id}: タイル ${t}`);
  }
});

test('草の 道: ふんだ 所が のこる・家族 みんなで 1つ・入って 来た 人には ぜんぶ・セーブの 形は 小さい', async () => {
  const m = MAPS[SEA], b = emptyTrail(m);
  for (let i = 0; i < 400; i++) setBit(b, (i * 37) % (m.w * m.h));
  assert.deepEqual(unpackTrail(packTrail(b), b.length), b);
  const world = fixedWorld(15101), { bot } = await player(world, 'ソラ', [C15B.start]), { bot: b2 } = await player(world, 'ハナ', [C15B.start]);
  await place(bot, SEA, 47, 89, 'up', { bots: [b2] }); await place(b2, SEA, 48, 91, 'up', { bots: [bot] }); await step(world, [bot, b2], 4);
  const from = 47, path = pathTo(world, bot.s, from, 80);
  for (let i = 0; i < 400 && path.length; i++) { stride(world, bot, path, 4.6); await step(world, [bot, b2]); }
  const saved = unpackTrail(world.data.grass[SEA], b.length), at = (x, y) => (saved[(y * m.w + x) >> 3] >> ((y * m.w + x) & 7)) & 1;
  assert.ok(at(from, 85) && at(from - 1, 85) && at(from + 1, 85), '足もとと 左右が たおれる');
  assert.ok(!at(from + 4, 85), 'はなれた 草は たって いる');
  assert.ok(b2.msgs.some((q) => q.t === 'trail' && q.add?.length), 'いっしょに いる 人にも とどく');
  const { bot: b3 } = await player(world, 'ツキ', [C15B.start]); await place(b3, SEA, 47, 90, 'up', { bots: [bot, b2] }); await step(world, [bot, b2, b3], 3);
  const all = b3.msgs.filter((q) => q.t === 'trail' && q.b).at(-1);
  assert.deepEqual(unpackTrail(all.b, b.length), unpackTrail(world.data.grass[SEA], b.length), '後から 来た 人には ぜんぶ');
  assert.ok(world.data.grass[SEA].length < 1700, `セーブの 大きさ ${world.data.grass[SEA].length}`);
  assert.deepEqual(stepCells(m, 47, 92), [], '短い 草は たおれない');
});

// 群れの 遊び: careful … ドシン！ の 間だけ 歩く / rush … ずっと 走る（4回 下がったら 近づける）/ mash … でたらめに おす
const BABY = { x: P.baby.x + 0.5, y: P.baby.y + 0.5 };
async function herd(seed, how, two = false) {
  const F = [C15B_MARK.first, C15B.start, C15B.view, C15B_MARK.near], world = fixedWorld(seed), { bot, c } = await player(world, 'ソラ', F), bots = [bot];
  if (two) { const B = await player(world, 'ハナ', F); joinParty(world, bot, B.bot); bots.push(B.bot); }
  await place(bot, SEA, P.baby.x, P.baby.y + 10, 'up', { bots: bots.slice(1) }); if (two) await place(bots[1], SEA, P.baby.x + 1, P.baby.y + 10, 'up', { bots: [bot] });
  const t0 = world.now(); let miss = 0, t = 0;
  for (; t < 9000 && !c.flags[C15B.herd]; t++) {
    const st = scene(world, c, 'c15b_herd')?.st;
    miss = Math.max(miss, st?.miss || 0);
    for (const [i, b] of bots.entries()) {
      if (b.s.busy) continue;
      if (st?.ph === 'near') {
        const open = world.now() % HERD_BEAT < 800 && !st.look;
        if (how === 'careful' && !open) { if (b.s.moving) b.send({ t: 'move', x: b.s.x, y: b.s.y, dir: b.s.dir, moving: false, seq: b.s.posSeq }); continue; }
        const p = pathTo(world, b.s, P.baby.x + i, P.baby.y + 2); if (p?.length) stride(world, b, p, how === 'careful' ? 4 : 6.2);
      } else if (st?.ph === 'pull') {
        const q = world.now() % HERD_BEAT;
        if (how === 'mash' ? (t + i) % 7 === 0 : q > HERD_BEAT - 300) { if (how === 'mash' || b.beat !== Math.floor(world.now() / HERD_BEAT)) { b.beat = Math.floor(world.now() / HERD_BEAT); await press(world, bots, b, 'up'); } }
      }
    }
    await step(world, bots); if (bots.some((b) => b.s.busy)) await quiet(world, bots);
  }
  return { ok: !!c.flags[C15B.herd], miss, sec: Math.round((world.now() - t0) / 1000) };
}
test('群れ: 1人・2人・でたらめに おす 人、どの 遊び方でも さいごまで（4回 下がれば 近づける）', async () => {
  for (const [seed, how, two] of [[15110, 'careful', false], [15111, 'rush', true], [15112, 'mash', false]]) {
    const r = await herd(seed, how, two);
    assert.ok(r.ok, `${how}: ${JSON.stringify(r)}`); assert.ok(r.miss <= 5 && r.sec < 400, `${how}: ${JSON.stringify(r)}`);
  }
});

test('通し（1人）: 太鼓 → 岩に 名前 → 群れ → 背中の 1日 → 渡り鳥の 岩 → 丸い 所 → 足ぶみの あいさつ', async () => {
  const world = fixedWorld(15120), { bot, c } = await player(world, 'ソラ'), at0 = (f) => assert.ok(c.flags[f], f);
  await place(bot, SEA, P.arrive.x, P.arrive.y, 'up'); await walkTo(bot, P.drum.x + 1, P.drum.y); at0(C15B.start);
  assert.equal(c.objective, C15B_OBJ.start);
  await place(bot, SEA, P.looks[0].x, P.looks[0].y + 5, 'up'); await stepOn(bot, P.looks[0].x, P.looks[0].y + 2); await quiet(world, [bot]); at0(C15B.view);
  await place(bot, SEA, P.baby.x, P.baby.y + 14, 'up'); await stepOn(bot, P.baby.x, P.baby.y + 12); at0(C15B_MARK.near);
  Object.assign(c.flags, { [C15B_MARK.calm]: true, [C15B.herd]: true }); // 遊びは 上の テスト
  await place(bot, SEA, P.mother.x, P.mother.y + 5, 'up');
  await talkTo(bot, SEA, 'c15b_mother', 0); assert.equal(bot.s.map, BACK); at0(C15B_MARK.climb);
  // 背中: 首の 先・チズ で 夜 → ねる → 朝
  await place(bot, BACK, BP.head.x, BP.head.y + 2, 'up'); await stepOn(bot, BP.head.x, BP.head.y); at0(C15B_MARK.top);
  await talkTo(bot, BACK, 'c15b_chizu_b', 0);
  for (let i = 0; i < 300 && scene(world, c, 'c15b_day')?.st.ph !== 'night'; i++) { await step(world, [bot]); await quiet(world, [bot]); }
  assert.equal(scene(world, c, 'c15b_day')?.st.ph, 'night');
  await place(bot, BACK, BP.bed.x, BP.bed.y + 1, 'up'); await step(world, [bot], 3);
  for (let i = 0; i < 200 && !c.flags[C15B.back]; i++) { if (!bot.s.busy) await press(world, [bot], bot, 'up'); await step(world, [bot]); await quiet(world, [bot]); }
  at0(C15B.back); await quiet(world, [bot]); assert.equal(bot.s.map, ROCK); at0(C15B_MARK.land);
  await place(bot, ROCK, RP.boss.x, RP.scene.y + 2, 'up'); await stepOn(bot, RP.boss.x, RP.scene.y); await quiet(world, [bot]); at0(C15B.mid);
  await place(bot, NEST, NP.boss.x, NP.scene.y + 2, 'up'); await stepOn(bot, NP.boss.x, NP.scene.y); await quiet(world, [bot]); at0(C15B.boss);
  await place(bot, NEST, NP.smoke.x + 3, NP.smoke.y + 2, 'up'); await stepOn(bot, NP.smoke.x + 3, NP.smoke.y); await quiet(world, [bot]); at0(C15B.act2);
  assert.equal(c.objective, C15B_OBJ.act2);
  assert.ok(said(bot, 'ドン！　ドコドコ、ドン！！') && said(bot, '同じ速さだ') !== undefined);
});

test('攻めの クエスト a21〜a23（幕を 開けた 形。べつの node で）', () => {
  const r = spawnSync(process.execPath, ['--import', './test/c15a-open-hook.mjs', 'test/c15b-quests-play.mjs'], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8', timeout: 240000 });
  assert.equal(r.status, 0, r.stderr.slice(-1500) || r.stdout.slice(-1500));
});


test('家族 2人: 後から 来た 人・別の 場所に 残った 人も、自分で 背中や 岩へ 行ける・岩から もどれる（はじめて 登る 場面だけは リーダーと いっしょ）', async () => {
  const world = fixedWorld(15190);
  const A = await player(world, 'パパ', [C15B_MARK.first, C15B.start, C15B.view, C15B_MARK.near, C15B_MARK.calm, C15B.herd]), B = await player(world, 'ママ');
  joinParty(world, A.bot, B.bot);
  const put = async (X, Y, map, x, y) => place(X.bot, map, x, y, 'up', { bots: [Y.bot] });
  const o = { bots: [A.bot] }, go = (id, map, n = 0) => talkTo(B.bot, map, id, n, o);
  await put(A, B, SEA, 47, 85);
  await go('c15b_mother', SEA);
  assert.ok(B.bot.s.map === SEA && !A.c.flags[C15B_MARK.climb], 'はじめては リーダーと');
  A.c.flags[C15B_MARK.climb] = true;
  await put(A, B, BACK, BP.arrive.x, BP.arrive.y);
  await go('c15b_mother', SEA);
  assert.ok(B.bot.s.map === BACK && !B.c.flags[C15B_MARK.climb], '背中へ 追いつく（しるしは つかない）');
  // 首の 先は、池に いる リーダーから 遠くても 見られる
  await put(A, B, BACK, 24, 13); await put(B, A, BACK, BP.head.x, BP.head.y + 2);
  await stepOn(B.bot, BP.head.x, BP.head.y, o);
  assert.ok(A.c.flags[C15B_MARK.top] && said(B.bot, '頭の上に出た'));
  for (const f of [C15B.back, C15B_MARK.land]) A.c.flags[f] = true;
  await put(A, B, ROCK, RP.arrive.x, RP.arrive.y); await put(B, A, SEA, P.mother.x, P.mother.y + 4);
  await go('c15b_mother', SEA);
  assert.equal(B.bot.s.map, ROCK, '岩へ 追いつく');
  await put(A, B, SEA, 47, 85);
  await go('c15b_ride', ROCK);
  assert.equal(B.bot.s.map, SEA, '岩から もどる');
});
