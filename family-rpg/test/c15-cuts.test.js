// 第5部 第1章: とちゅうで 切れても・抜けても、進める（遊びの 点検で 見つかった 切り方と、同じ 形の 所）※ ネタバレ注意
//   話の とちゅうで 3分より 長く 切れた（しるしだけ 先に 付く）／ 持ったまま 切れた・抜けた ／ 古い 目標の 文 ／ 名前の 中の 装備の 色
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { player15 } from './c15a-play.js';
import { place, talkTo, stepOn, fixedWorld } from './c9a-play.js';
import { step, quiet, joinParty } from './qb-helpers.js';
import { Bot, tickN } from './helpers.js';
import { C15A } from '../public/js/shared/maps/c15a-flags.js';
import { C15B, C15B_LINE, C15B_MAP } from '../public/js/shared/maps/c15b-flags.js';
import { C15B_MARK } from '../public/js/shared/maps/c15b-names.js';
import { BACK_POS15B as BP, ROCK_POS15B as RP } from '../public/js/shared/maps/c15b-rows.js';
import { C15C, C15C_LINE, C15C_MAP } from '../public/js/shared/maps/c15c-flags.js';
import { C15C_MARK } from '../public/js/shared/maps/c15c-names.js';
import { VIL_POS15C as V, COVE_POS15C as COVE } from '../public/js/shared/maps/c15c-rows.js';
import { C15D, C15D_LINE, C15D_MAP } from '../public/js/shared/maps/c15d-flags.js';
import { C15D_MARK } from '../public/js/shared/maps/c15d-names.js';
import { RUN_POS15D as R, BONE_POS15D as BONE } from '../public/js/shared/maps/c15d-rows.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { sigFlag } from '../public/js/shared/drum-talk.js';
import { MAPS, canStand } from '../public/js/shared/maps/index.js';
import { C15B_OBJ, objective15b } from '../public/js/shared/data/story-c15b.js';
import { objective15c, C15C_OBJ } from '../public/js/shared/data/story-c15c.js';
import { c15StaleObjective, CH15_PROGRESS, CH15_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c15.js';
import { repairObjective, objectiveFromFlags } from '../public/js/shared/data/progress.js';
import { EVE_WAIT } from '../public/js/shared/world/qv-scenes-c15b.js';
import { EATERS } from '../public/js/shared/world/qv-scenes-c15c.js';
import { slow, size } from '../public/js/shared/world/qv-scenes-c15c2.js';
import { sceneUse } from '../public/js/shared/world/qv-scenes.js';
import { liveTargets } from '../public/js/shared/data/quest-targets.js';
import { rareTextHtml, paintRare, useNames, gameNames } from '../public/js/client/ui/rarity.js';

const SIG = [1, 2, 3, 4, 5].map(sigFlag);
const HERD = [C15B.start, C15B.view, 'c15b_h1', 'c15b_h2', C15B.herd, C15B_MARK.climb];
const ACT2 = [...C15B_LINE, ...Object.values(C15B_MARK)];
const sc = (w, c, id) => w.qvScenes?.get(`${c.id}:${id}`);
const said = (bot, t) => bot.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes(t));
async function family(seed, n, flags) {
  const world = fixedWorld(seed, { offline: false }), P = [];
  for (let i = 0; i < n; i++) P.push(await player15(world, ['ソラ', 'ハナ'][i], C15A.act1, ['c15a_hl', ...flags]));
  if (n > 1) joinParty(world, P[0].bot, P[1].bot);
  return { world, P, c: P[0].c };
}
const bots = (P) => P.map((p) => p.bot);
const put = async (P, map, x, y) => { for (const [i, p] of P.entries()) await place(p.bot, map, x + i, y, 'up', { bots: bots(P).filter((b) => b !== p.bot) }); };
// text が 出る ところまで 進めて、その 文を 読んで いる 間に who の 通信を 切る
async function cutAt(world, P, text, who = P[0]) {
  for (let i = 0; i < 6000; i++) {
    if (who.bot.msgs.some((m) => m.t === 'script' && JSON.stringify(m.steps).includes(text))) return cut(world, who);
    for (const p of P) { const q = p.bot.queue; p.bot.queue = []; for (const f of q) { f(); } }
    await tickN(world, 1);
  }
  assert.fail(`「${text}」が 出ない`);
}
const cut = (world, p) => { p.bot.queue = []; world.disconnect(p.bot.s, p.bot.conn); };
// 3分より 長く もどらない（のこった 人は 文を 読み続ける）
async function long(world, rest = []) { for (let i = 0; i < 200; i++) { for (const p of rest) p.bot.flushQueue(); await tickN(world, 1, 1000); } }
async function back(world, P, p) {
  const b = new Bot(world, p.bot.name);
  await b.login(); b.send({ t: 'play', id: p.c.id }); b.s.repelUntil = 1e15; p.bot = b;
  await quiet(world, bots(P));
}
const wait = async (world, P, ok, max = 1500) => { for (let i = 0; i < max && !ok(); i++) await step(world, bots(P)); await quiet(world, bots(P)); return !!ok(); };

for (const n of [1, 2]) {
  test(`背中の 朝の すぐ あと、岩の 話で 切れて、3分より 長く もどらない（${n}人）: 岩で つづきが 始まり、鳥の ボスまで 行ける`, async () => {
    const { world, P, c } = await family(15800 + n, n, HERD), [a] = P;
    await put(P, C15B_MAP.back, BP.bed.x, BP.bed.y + 1); await step(world, bots(P), 5);
    sc(world, c, 'c15b_day').st.ph = 'night';
    sceneUse(world, a.bot.s);
    await cutAt(world, P, '大きな影が岩の上を');
    await long(world, P.slice(1));
    assert.ok(c.flags[C15B.back] && !c.flags[C15B_MARK.land], '朝の しるしだけ 付いて いる（岩の 話の とちゅう）');
    if (n === 2) { assert.ok(!P[1].bot.s.busy, 'のこった 人は 動ける'); assert.equal(P[1].c.objective, objective15b((f) => !!P[1].c.flags[f]), 'のこった 人の 目標も 今の 文'); }
    await back(world, P, a);
    assert.equal(c.objective, C15B_OBJ.back, '目標は「岩の 上へ」');
    if (n === 2) joinParty(world, a.bot, P[1].bot);
    // 目標の とおり、母さん首長に 乗せて もらって 岩へ
    await talkTo(a.bot, C15B_MAP.sea, 'c15b_mother', 0, { bots: bots(P).slice(1) }); await quiet(world, bots(P));
    assert.equal(a.bot.s.map, C15B_MAP.rock);
    if (!c.flags[C15B_MARK.land]) { await stepOn(a.bot, RP.arrive.x, RP.arrive.y - 1, { bots: bots(P).slice(1) }); await quiet(world, bots(P)); }
    assert.ok(c.flags[C15B_MARK.land], '岩の 場面'); assert.ok(said(a.bot, '大きな影が岩の上を'));
    await place(a.bot, C15B_MAP.rock, RP.boss.x, RP.scene.y + 2, 'up', { bots: bots(P).slice(1) }); await stepOn(a.bot, RP.boss.x, RP.scene.y, { bots: bots(P).slice(1) }); await quiet(world, bots(P));
    assert.ok(c.flags[C15B.mid], '鳥の ボスの 先へ');
  });
}

test('もう 止まって いる セーブ: 岩の どこに いても、1歩 動けば つづきが 始まる・2回は 出ない', async () => {
  const m = MAPS[C15B_MAP.rock], has = (f) => [...HERD, C15B.back].includes(f);
  const t = m.triggers.find((q) => q.script === 'c15b_rock_event'), R0 = t.rect || t;
  for (let y = 3; y < 28; y++) for (let x = 0; x < m.w; x++) if (canStand(m, x + 0.5, y + 0.5, has)) assert.ok(x >= R0.x && x < R0.x + R0.w && y >= R0.y && y < R0.y + R0.h, `${x},${y}`);
  const { world, P, c } = await family(15805, 1, [...HERD, C15B.back]), b = P[0].bot;
  await place(b, C15B_MAP.rock, 17, 18); await stepOn(b, 17, 17); await quiet(world, [b]);
  assert.ok(c.flags[C15B_MARK.land]);
  b.msgs = []; await stepOn(b, 17, 18); await quiet(world, [b]); assert.ok(!said(b, '大きな影が岩の上を'));
});

test('背中の 1日: 虫を 持ったまま 切れた・抜けた 人は 待たない（虫は もどる）・持って 立って いるだけの 人も、ずっとは 待たない', async () => {
  for (const how of ['切れた', '抜けた', '立って いる', '1人']) {
    const { world, P, c } = await family(15810, how === '1人' ? 1 : 2, HERD), [a, b] = P;
    await put(P, C15B_MAP.back, BP.arrive.x, BP.arrive.y); await step(world, bots(P), 5);
    const st = sc(world, c, 'c15b_day').st, h = b || a;
    st.hold.set(h.bot.s.id, 0); st.bugs[0].on = false; st.did.add('chizu'); st.did.add('look');
    await step(world, bots(P), 10); assert.equal(st.ph, 'eve', '持って いる 間は 少し 待つ');
    if (how === '切れた') cut(world, b); if (how === '抜けた') { b.bot.send({ t: 'quit' }); }
    const t0 = world.now(), rest = how === '切れた' || how === '抜けた' ? [a] : P;
    assert.ok(await wait(world, rest, () => st.ph === 'night'), `${how}: 夜が 来る`);
    const ms = world.now() - t0;
    if (rest.length < P.length) { assert.ok(ms < 60000 && st.bugs[0].on && !st.hold.size, `${how}: 虫は 花へ`); } else assert.ok(ms > EVE_WAIT - 1500 && st.hold.size === 1, `${how}: ${ms}`);
  }
});

test('太鼓の 村: 木の 実を 持ったまま 切れたら、実は もとの 所へ', async () => {
  const { world, P, c } = await family(15820, 2, [...ACT2, C15C.start, SIG[0]]), [a, b] = P;
  await put(P, C15C_MAP.village, V.arrive.x, V.arrive.y); await step(world, bots(P), 5);
  const st = sc(world, c, 'c15c_words').st, q = st.s[2], f = q.fruit[1];
  world.placeSession(b.bot.s, C15C_MAP.village, f.x, f.y, 'up', true); assert.ok(sceneUse(world, b.bot.s)); assert.equal(q.fruit[1], null); assert.equal(st.hold.get(b.bot.s.id), 1);
  cut(world, b); await step(world, [a.bot], 5);
  assert.ok(q.fruit[1] && !st.hold.size); assert.equal(q.fruit.filter(Boolean).length, V.fruits.length);
});

test('太鼓の 村: 5つ目の 言葉の あとで 切れた・もう 止まって いる セーブ（言葉だけ・合図の 前）でも、食べっこが 始まる', async () => {
  for (const n of [1, 2]) {
    const { world, P, c } = await family(15830 + n, n, [...ACT2, C15C.start, ...SIG.slice(0, 4)]), [a] = P;
    const w = V.sig[5]; await put(P, C15C_MAP.village, w.x, w.y + 1); await step(world, bots(P), 5);
    // 2人の 時は、話を 進める 人（リーダーでない 方）が 切れる
    const p = P.at(-1); if (n === 2) world.placeSession(a.bot.s, C15C_MAP.village, V.arrive.x + 0.5, V.arrive.y + 0.5, 'up', true);
    sc(world, c, 'c15c_words').st.s[5].done = true;
    await cutAt(world, [p], '「食べよう」だった', p); assert.ok(!c.flags[SIG[4]] && !c.flags[C15C.words], '読み終わるまで しるしは 付かない');
    if (n === 1) { await long(world); await back(world, P, a); await put(P, C15C_MAP.village, w.x, w.y + 1); } else { for (let i = 0; i < 1800; i++) await step(world, [a.bot]); assert.ok(!c.flags[C15C.words], '切れた 人の つづきを 待つ'); await long(world, [a]); await put([a], C15C_MAP.village, w.x, w.y + 1); }
    await step(world, n === 1 ? bots(P) : [a.bot], 5); sc(world, c, 'c15c_words').st.s[5].done = true; // もう 1度 合図を 覚えて
    assert.ok(await wait(world, n === 1 ? P : [a], () => c.flags[C15C.words] && sc(world, c, 'c15c_feast')), `${n}人`); assert.equal(c.objective, objective15c((f) => !!c.flags[f]));
  }
  for (const f of [SIG, [...SIG, C15C.words]]) {
    const { world, P, c } = await family(15835, 1, [...ACT2, C15C.start, ...f]);
    await put(P, C15C_MAP.village, V.drum.x + 1, V.drum.y + 3); assert.ok(await wait(world, P, () => sc(world, c, 'c15c_feast')), '食べっこ');
  }
});

test('食べっこ: 食べかけで 切れた・立って いる 人が いても おわる', async () => {
  for (const how of ['切れた', '立って いる']) {
    const { world, P, c } = await family(15840, 2, [...ACT2, C15C.start, ...SIG, C15C.words, C15C_MARK.call]), [a, b] = P;
    await put(P, C15C_MAP.village, V.drum.x + 1, V.drum.y + 3); await step(world, bots(P), 5);
    const st = sc(world, c, 'c15c_feast').st; st.eat.forEach((e) => { e.ate = true; }); assert.equal(st.eat.length, EATERS.length);
    st.hold.delete(b.bot.s.id); st.bite.set(b.bot.s.id, { d: 1, n: 0 });
    if (how === '切れた') { cut(world, b); assert.ok(await wait(world, [a], () => c.flags[C15C.feast]), how); }
    if (how === '立って いる') assert.ok(await wait(world, P, () => c.flags[C15C.feast]), how);
  }
});

test('入り江: 恐竜の子を つれた まま 切れた・やめた・ほかの 地図へ 行った・パーティーを 抜けたら、子どもは その 場から 自分で にげて、先へ 進める', async () => {
  for (const how of ['切れた', 'やめた', 'ほかの 地図', '抜けた']) {
    const { world, P, c } = await family(15850, 2, [...ACT2, ...C15C_LINE.slice(0, C15C_LINE.indexOf(C15C.jungle) + 1), ...SIG]), [a, b] = P;
    await put([a], C15C_MAP.cove, COVE.arrive.x, COVE.arrive.y); const m = MAPS[C15C_MAP.cove], y = [...Array(m.h).keys()].find((q) => q > 3 && canStand(m, 12.5, q + 0.5, () => false)); await place(b.bot, C15C_MAP.cove, 12, y, 'up', { bots: [a.bot] }); await step(world, bots(P), 5);
    const g = sc(world, c, 'c15c_sneak'); assert.ok(g, '入り江の 遊び'); g.st.howl = 1e9; g.st.home = 4; g.st.tail.set(b.bot.s.id, [4]);
    await step(world, bots(P), 10); assert.equal(g.st.home, 4);
    let rest = P;
    if (how === '切れた') { cut(world, b); rest = [a]; }
    if (how === 'やめた') { b.bot.send({ t: 'quit' }); rest = [a]; }
    if (how === 'ほかの 地図') world.placeSession(b.bot.s, C15C_MAP.village, V.arrive.x + 0.5, V.arrive.y + 0.5, 'up', true);
    if (how === '抜けた') b.bot.send({ t: 'party', action: 'leave' });
    for (let i = 0; i < 4000 && !g.st.gone.length; i++) await step(world, rest.map((p) => p.bot));
    assert.ok(g.st.gone.length === 1 && Math.abs(g.st.gone[0].x - 12.5) < 2.5, `${how}: いた 所から（${g.st.gone[0]?.x}）`);
    assert.ok(await wait(world, [a], () => c.flags[C15C.sneak]), `${how}: 5匹`);
  }
});

test('入り江の 灯り: 5回までは 前と 同じ、そのあと 2倍で やさしく（速さ 4割・大きさ 6割まで）', () => {
  const v = (f) => [slow({ found: f }), size({ found: f })].map((x) => +x.toFixed(2));
  assert.deepEqual([0, 1, 5, 6, 7, 30].map(v), [[1, 1], [0.9, 0.94], [0.5, 0.7], [0.4, 0.6], [0.4, 0.6], [0.4, 0.6]]);
});

test('出前: 料理を 持ったまま 切れたら、また なべで 受け取れる', async () => {
  const { world, P, c } = await family(15855, 2, [...ACT2, ...C15C_LINE, ...SIG]), [a, b] = P;
  a.bot.s.qvAgain = 'a26'; await put(P, C15C_MAP.village, V.drum.x + 1, V.drum.y + 3); a.bot.s.qvAgain = 'a26'; await step(world, bots(P), 5);
  const st = sc(world, c, 'a26').st; assert.equal(st.ph, 'go'); st.done.fill(true); st.done[2] = false; st.bag.set(b.bot.s.id, [{ i: 2, t: 9000 }]);
  await step(world, bots(P), 3); assert.equal(st.bag.size, 1); cut(world, b); await step(world, [a.bot], 3); assert.equal(st.bag.size, 0);
});

test('足音の 道: 王に においを かがれて いる 間に ほかの 地図へ 行った 人を、引きもどさない', async () => {
  const { world, P, c } = await family(15857, 2, [...ACT2, ...C15C_LINE, C15D.start, C15D_MARK.gate, C15D_MARK.road]), [a, b] = P;
  await put(P, C15D_MAP.bone, BONE.roadIn.x, BONE.roadIn.y); await step(world, bots(P), 5);
  const st = sc(world, c, 'c15d_hide').st; Object.assign(st, { ph: 'walk', k: { x: 40, y: BONE.lane, dir: 1, dist: 0, act: '' }, cx: 40, hit: { s: b.bot.s, t: 1300 } });
  world.placeSession(b.bot.s, C15C_MAP.village, V.arrive.x + 0.5, V.arrive.y + 0.5, 'up', true);
  await step(world, bots(P), 40); assert.equal(b.bot.s.map, C15C_MAP.village); assert.equal(st.hit, null, '遊びは つづく'); assert.equal(a.bot.s.map, C15D_MAP.bone);
});

test('卵の 箱・王の おじぎ: 品を もらう 所と「すんだ」しるしの 間に 切れ目が ない（切れても 2回 もらえない）', () => {
  for (const [id, flags, done, item] of [['c15d_ship_event', [C15D.nest], C15D.egg, 'star_sand'], ['c15d_king_event', [C15D.egg, C15D_MARK.roar], C15D.king, 'silver_shard']]) {
    const L = SCRIPTS[id]({ flag: (f) => flags.includes(f), char: { flags: {} } }), i = L.findIndex((q) => q[0] === 'item' && q[1] === item), j = L.findIndex((q) => q[0] === 'flag' && q[1] === done);
    assert.ok(i > 0 && j > i && !L.slice(i, j).some((q) => q[0] === 'sync'), id);
  }
});

test('丘の 夜: 幕の しるしだけ 付いて いる セーブも、章の おわりまで 行って 村へ もどる', async () => {
  const { world, P, c } = await family(15860, 1, [...ACT2, ...C15C_LINE, ...C15D_LINE.filter((f) => f !== C15D.clear), ...Object.values(C15D_MARK).filter((f) => typeof f === 'string')]), b = P[0].bot;
  assert.ok(!c.flags[C15D.clear]); await place(b, C15D_MAP.run, R.goal + 1, R.hill.y); await stepOn(b, R.goal + 2, R.hill.y); await quiet(world, [b]);
  assert.ok(c.flags[C15D.clear]); assert.equal(b.s.map, C15C_MAP.village);
});

test('古い 目標: しるしと 合わない 第5部の 文だけ、入り直した 時に なおす（合って いる 文・ほかの 部の 文は そのまま）', () => {
  const c = { flags: {}, chests: {}, objective: '' };
  for (const f of [C15A.start, ...HERD, C15B.back]) c.flags[f] = true;
  c.objective = C15B_OBJ.climb; assert.ok(c15StaleObjective(c)); assert.ok(repairObjective(c)); assert.equal(c.objective, C15B_OBJ.back);
  assert.ok(!repairObjective(c));
  for (const f of [...ACT2, C15C.start]) c.flags[f] = true;
  c.objective = C15B_OBJ.mid; repairObjective(c); assert.equal(c.objective, objective15c((f) => !!c.flags[f]));
  // 1つずつ 進む どの 所でも、台本が 出す 文は なおされない
  const d = { flags: {}, chests: {} };
  for (const f of [C15A.start, ...C15B_LINE]) { d.flags[f] = true; d.objective = objectiveFromFlags(d); assert.ok(!c15StaleObjective(d), f); }
  assert.ok(!c15StaleObjective({ flags: {}, objective: CH15_PROGRESS[3][1] }), '第5部を まだ 始めて いない 人には 何も しない');
  assert.ok(!c15StaleObjective({ flags: c.flags, objective: 'ほかの 文' }));
});

test('古い 目標: 第3・4幕の どの しるしの あとで 切れても（食べっこ・密林・おり・船長・夜 など）、入り直すと 今の 文に なる', () => {
  const flags = { [C15A.start]: true }, chests = {}; for (const f of [...ACT2, ...SIG, C15C_MARK.call]) flags[f] = true;
  let old = objectiveFromFlags({ flags, chests }), n = 0;
  for (const f of [...C15C_LINE, ...C15D_LINE]) {
    flags[f] = true;
    const now = objectiveFromFlags({ flags, chests });
    if (now === old) continue;
    const c = { flags: { ...flags }, chests, objective: old }; assert.ok(c15StaleObjective(c), f); repairObjective(c); assert.equal(c.objective, now, f);
    assert.ok(!c15StaleObjective({ flags, objective: now }), f); old = now; n++;
  }
  assert.ok(n >= 12, `${n}か所`);
});

test('太鼓の 合図を 習う 間、地図の しるしは 今 習える 先生だけ', () => {
  const T = CH15_OBJECTIVE_TARGETS[C15C_OBJ.start], at = (...f) => liveTargets({ flags: Object.fromEntries(f.map((k) => [k, true])) }, T).map((q) => T.indexOf(q) + 1);
  assert.deepEqual(at(), [1]); assert.deepEqual(at(SIG[0]), [2, 3, 4]); assert.deepEqual(at(SIG[0], SIG[2]), [2, 4]); assert.deepEqual(at(...SIG.slice(0, 4)), [5]);
});

test('文の 中の 装備の 色: 人・仲間・土地・相棒の 名前の 中には 付けない。名前が ない 文は 前と 同じ', () => {
  const star = '<span class="rar r4">サンダー<span class="rs">★★★★</span></span>', nm = (s) => `<span class="hname">${s}</span>`;
  try {
    useNames(null);
    const L = ['アレキサンダーは、サンダーを手に入れた！', '草なぎの剣+2を手に入れた！', '鉄の剣を手に入れた！', '「ふう」 <b>', '雷神の剣を持っていた！'], before = L.map((t) => rareTextHtml(t));
    assert.equal(before[0], `アレキ${star}は、${star}を手に入れた！`);
    // 装備の 名前を ふくまない 名前・文に 出て こない 名前: 1文字も かわらない
    useNames(() => ['ソラ', 'ハナ', 'マチコ', undefined, '', '草なぎ', '雷神']);
    assert.deepEqual(L.map((t) => rareTextHtml(t)), before);
    // 名前の 中は そのまま・外の 装備は 今まで どおり
    useNames(() => gameNames({ me: { name: 'アレキサンダー丸', companions: [{ char: { name: 'マチコ' } }] }, party: { members: [{ name: 'ソラ' }], supports: [] }, players: [] }, { names: { beach: { n: 'サンダー浜', by: 'ソラ' } }, buddy: { n: 'サンダーくん', by: 'ソラ' } }));
    assert.equal(rareTextHtml('アレキサンダー丸は、サンダーを手に入れた！'), `${nm('アレキサンダー丸')}は、${star}を手に入れた！`);
    assert.equal(rareTextHtml('サンダー浜で、サンダーくんが笑った。'), `${nm('サンダー浜')}で、${nm('サンダーくん')}が笑った。`);
    assert.equal(rareTextHtml('マチコは、草なぎの剣を手に入れた！'), `${nm('マチコ')}は、<span class="rar r4">草なぎの剣<span class="rs">★★★★</span></span>を手に入れた！`);
    // 1文字ずつ 出す とちゅうでも ★を 出さない
    const full = 'アレキサンダー丸だ！'; for (let i = 1; i <= full.length; i++) { const e = { textContent: '' }; paintRare(e, full.slice(0, i), full); assert.ok(!/★|rar/.test(e.innerHTML ?? e.textContent), full.slice(0, i)); }
    // 名前が 装備と ぴったり 同じ: 手に入れた 文は 装備、ほかは 名前
    useNames(() => ['サンダー']); assert.equal(rareTextHtml('サンダーを手に入れた！'), `${star}を手に入れた！`); assert.equal(rareTextHtml('サンダーは笑った'), `${nm('サンダー')}は笑った`);
  } finally { useNames(null); }
});
