// 第5部 第1章 第1幕の 攻めの クエスト 3つと 天気を、旗を 開けた 形で 遊ぶ（test/c15a-quest-r150.test.js から べつの node で 動かす）
import assert from 'node:assert/strict';
import { addPlayer, UPTO, said, place, talkTo, walkTo, play, fixedWorld } from './c9a-play.js';
import { PART4, UP15 } from './c15a-play.js';
import { C13D_ACT0 } from '../public/js/shared/maps/c13d-flags.js';
import { MAPS, isBlocked } from '../public/js/shared/maps/index.js';
import { PART5_C15A_OPEN, C15A, C15A_MAP } from '../public/js/shared/maps/c15a-flags.js';
import { QV_MEET, QV_MEET_BY_ID, qvFlag, qvScreen, qvSubQuests } from '../public/js/shared/data/quests-v2.js';
import { QV_SCRIPTS } from '../public/js/shared/data/quests-v2-scripts.js';
import { C15A_QV_NPCS } from '../public/js/shared/maps/c15a-quests.js';
import { weatherAtPlace, WX_SLOT_MS } from '../public/js/shared/world/weather.js';
import { C15A_NEED } from '../public/js/shared/maps/c15a-flags.js';

assert.equal(PART5_C15A_OPEN, true);
void UPTO; void C15A_NEED;
const { beach: B, grass: G } = C15A_MAP;
assert.deepEqual(QV_MEET.filter((q) => q.part === 5).map((q) => q.id).filter((id) => !/^a(2\d|3\d)$/.test(id)), ['a14', 'a15', 'a16']);
for (const id of [...C15A_QV_NPCS.map((r) => r[1]), 'qv_a14_host', 'qv_a15_host', 'qv_a16_host']) {
  const m = MAPS[C15A_QV_NPCS.find((r) => r[1] === id)?.[0] || B], n = m.npcs.find((e) => e.id === id);
  assert.ok(n && QV_SCRIPTS[n.script] && !isBlocked(m, Math.floor(n.x), Math.floor(n.y), () => true), id);
}
const DONEQ = QV_MEET.filter((q) => q.part < 5).flatMap((q) => [qvFlag.met(q.id), qvFlag.done(q.id)]);
const world = fixedWorld(15050);
const { bot, c } = await addPlayer(world, 'ソラ', C13D_ACT0, [...PART4, ...DONEQ, ...UP15(C15A.act1)], 'elem_teacher');
c.job = 'elem_teacher'; c.jobs.elem_teacher = { lv: 1 };
const f = (k) => !!c.flags[k];
const next = (id) => qvSubQuests(c).find((q) => q.name === QV_MEET_BY_ID[id].name);
const go = async (map, id) => { // となりまで 本当に 歩いて から 話す
  const n = MAPS[map].npcs.find((e) => e.id === id), x = Math.floor(n.x), y = Math.floor(n.y);
  if (bot.s.map !== map) await place(bot, map, map === B ? 44 : 39, map === B ? 43 : 40);
  const [tx, ty] = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dy]) => [x + dx, y + dy]).find(([a, b]) => !isBlocked(MAPS[map], a, b, f) && !MAPS[map].npcs.some((q) => q.solid && Math.floor(q.x) === a && Math.floor(q.y) === b));
  await walkTo(bot, tx, ty, {});
  assert.ok(Math.hypot(bot.s.x - n.x, bot.s.y - n.y) < 2, `${id} まで 歩ける（${bot.s.map} ${bot.s.x},${bot.s.y}）`);
  bot.send({ t: 'interact', kind: 'npc', id });
  await play(bot);
};

// a14
await talkTo(bot, B, 'qv_a14_host');
assert.ok(f(qvFlag.on('a14')) && next('a14').find === 'qv_a14_t1');
for (const id of ['qv_a14_t1', 'qv_a14_t2', 'qv_a14_t3', 'qv_a14_nest']) { assert.equal(next('a14').find, id); await go(B, id); }
assert.ok(next('a14').ready && said(bot, 'おにぎりを九つ'));
let g = c.gold;
await talkTo(bot, B, 'qv_a14_host');
assert.ok(f(qvFlag.done('a14')) && c.gold === g + 9000 && !f('qa14t1') && qvScreen(c).done.some((q) => q.title === '足跡の名探偵'));

// a15: 歩いた 数が 出る（寄り道を すると ふえる）
await talkTo(bot, B, 'qv_a15_host');
assert.ok(f(qvFlag.on('a15')));
await go(G, 'qv_a15_toe');
assert.ok(said(bot, 'かかとから、数えて'));
await go(G, 'qv_a15_heel'); await go(G, 'qv_a15_toe');
const n1 = c.quests.qa15x;
assert.ok(n1 >= 5 && n1 <= 14, `足の 長さ ${n1}歩`);
await go(G, 'qv_a15_heel'); await go(G, 'qv_a15_next');
const n2 = c.quests.qa15y;
assert.ok(n2 >= 28 && n2 <= 80, `一歩 ${n2}歩`);
assert.ok(next('a15').ready);
await talkTo(bot, B, 'qv_a15_host');
assert.ok(f(qvFlag.done('a15')) && said(bot, `足の長さが${n1}歩で、一歩が…${n2}歩`) && !c.quests.qa15x);

// a16（先生）
await talkTo(bot, B, 'qv_a16_host');
for (const id of ['qv_a16_leaf', 'qv_a16_coal', 'qv_a16_vine']) await go(B, id);
g = c.gold;
await talkTo(bot, B, 'qv_a16_host');
assert.ok(f(qvFlag.done('a16')) && c.gold === g + 6000 && said(bot, '当番表です'));
await talkTo(bot, B, 'qv_a16_pachi');
assert.ok(said(bot, '明日は、チョキの日'));

// 先生が いない 組
const P = await addPlayer(world, 'ハナ', C13D_ACT0, [...PART4, ...DONEQ, ...UP15(C15A.mid), qvFlag.met('a16'), qvFlag.on('a16')], 'warrior');
P.c.quests.qa16b = 7; P.c.quests.qa16 = 2;
await talkTo(P.bot, B, 'qv_a16_host');
assert.ok(!P.c.flags[qvFlag.done('a16')] && said(P.bot, '先生はどこだ'));

// 野営地に 入ると、向こうから 来る
const R = await addPlayer(world, 'リク', C13D_ACT0, [...PART4, ...DONEQ, ...UP15(C15A.grass), 'c15a_dr'], 'warrior');
R.c.objective = ''; await place(R.bot, B, 60, 41); await walkTo(R.bot, 50, 41, {});
await play(R.bot);
assert.ok(R.c.flags[qvFlag.met('a14')], '野営地に 入ると ダシが 来る');

// 天気: 海岸は にわか雨と 強い 風・草の 海は 風（雨は ふらない）・卵が かえる 夜までは 雨なし
const kinds = (map, has) => new Set(Array.from({ length: 200 }, (_, i) => weatherAtPlace(MAPS[map], 40, 40, i * WX_SLOT_MS, has).kind));
const all = () => true, no = () => false;
assert.deepEqual([...kinds(B, all)].sort(), ['clear', 'cloud', 'rain', 'wind']);
assert.deepEqual([...kinds(G, all)].sort(), ['clear', 'cloud', 'wind']);
assert.ok(!kinds(B, no).has('rain') && weatherAtPlace(MAPS[C15A_MAP.cave1], 5, 5, 0, all) === null);
console.log('@@ok');
process.exit(0);
