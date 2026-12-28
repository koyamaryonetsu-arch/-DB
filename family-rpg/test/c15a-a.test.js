// 第5部 第1章 第1幕「大きな足跡」（第150回 物語の 係）※ ネタバレ注意（物語の 中みを ためす）
//   本体は 閉じた まま（PART5_C15A_OPEN = false）。test/c15a-play.js が この 中だけで 開ける。戦いは すぐ 勝たせる（戦いの 中みは 戦いの 係）
import { test } from 'node:test';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { player15, UP15, PART4 } from './c15a-play.js';
import { UPTO, flagsOf, said, place, stepOn, talkTo, walkTo, touch, play, fixedWorld } from './c9a-play.js';
import { tickN } from './helpers.js';
import { MAPS, SEA_PLACES, isBlocked, effectiveTile, condOk } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { C15A_FUN, C15A_SHOP_ADD } from '../public/js/shared/data/items-c15a.js';
import { PART5_C15B_OPEN, C15B_GO_OBJ } from '../public/js/shared/maps/c15b-flags.js';
import { PART5_C15A_OPEN, C15A, C15A_LINE, C15A_NEED, C15A_MAP, C15A_MAP_IDS, C15A_CAVE_MAPS, C15A_BATTLE, C15A_GO_OBJ, C15A_END_OBJ, C15A_SHOP_RANK, hideC15a } from '../public/js/shared/maps/c15a-flags.js';
import { C15A_MARK, C15A_WORKS, C15A_WOODS, C15A_CHEST_IDS, C15A_VILLAGE } from '../public/js/shared/maps/c15a-names.js';
import { C15A_CHESTS, FINDS15A } from '../public/js/shared/maps/c15a.js';
import { BEACH_POS15A, GRASS_POS15A, CAVE_POS15A, SEA_POS15A, HERD15A, GRASS_ROWS15A } from '../public/js/shared/maps/c15a-rows.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { ch15Tables, CH15_PROGRESS, C15_CHAPTER } from '../public/js/shared/data/story-c15.js';
import { C15A_OBJ, C15A_OBJ_ALL, C15A_TITLE, objective15a, workObjective, WORK_OBJ_ALL, c15aScripts, c15aTitleSteps, CH15A_STORY_SCRIPTS } from '../public/js/shared/data/story-c15a.js';
import { KNOWN_OBJECTIVES, objectiveFromFlags, repairObjective } from '../public/js/shared/data/progress.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';
import { storyPlace, chapterLabel, partOfChapter } from '../public/js/shared/world/shiori.js';
import { buddyAt } from '../public/js/shared/world/c15a-steps.js';
import { footSpots, herdNow } from '../public/js/shared/c15-herd.js';
import { FIND_KEYS, LAND } from '../public/js/shared/land-names.js';
import { paintC9aSpecial, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C9A_PAINTERS } from '../public/js/client/render/tiles-c9a.js';
import { SFX_C15AX } from '../public/js/client/sfx-c15ax.js';
import { checkFile } from '../tools/kanji-check.mjs';

const { beach: BEACH, grass: GRASS, sea: SEA } = C15A_MAP;
const B = BEACH_POS15A, G = GRASS_POS15A, V = CAVE_POS15A;
const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [{ name: 'ソラ', job: 'warrior' }], quest: () => undefined, kills: () => 0, ...extra });
const hasOf = (list) => (f) => list.includes(f);
const BASE = [...UPTO('c12_act4'), ...PART4];
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y, has) => m.npcs.some((n) => n.solid && condOk(n.show, has) && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
function reach(m, starts, has) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !npcBlock(m, x, y, has) && !m.chestAt.has(y * m.w + x);
  const seen = new Set(starts.map((s) => s.y * m.w + s.x)), q = starts.map((s) => [s.x, s.y]);
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of D4) { const k = (y + dy) * m.w + x + dx; if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } }
  }
  return { seen, ok };
}
const seenAt = (r, m, p) => r.seen.has(p.y * m.w + p.x);
const nextTo = (r, m, p) => D4.some(([dx, dy]) => r.seen.has((p.y + dy) * m.w + p.x + dx));
const LANDTEXT = { beach: 'ハナの浜', camp: 'ただいま村', buddy: 'ごはん', cave: 'ぐるぐる洞窟' };

const STORY_SRC15 = () => c15aScripts(c15aTitleSteps, true).c15a_twin_event({ flag: (f) => f !== C15A.mid });

test('下じき: 閉じて いる・約束の 名前・一覧に 出さない しくみ・しおりの 章', () => {
  assert.deepEqual(C15A_LINE, ['c15a_start', 'c15a_land', 'c15a_camp', 'c15a_hatch', 'c15a_grass', 'c15a_mid', 'c15a_boss', 'c15_act1']);
  assert.deepEqual([C15A_NEED, C15A_SHOP_RANK], ['c14_clear', 20]);
  for (const f of C15A_LINE) assert.ok(!STORY_STEPS.includes(f));
  // 閉じて いる 間: 目標の 表は 空・台本は 始まらない・船の 台本は 前の まま
  const shut = ch15Tables(false);
  assert.deepEqual([shut.progress.length, Object.keys(shut.targets).length, Object.keys(shut.talk).length], [0, 0, 0]);
  assert.equal(CH15_PROGRESS.length > 0, PART5_C15A_OPEN);
  const old = () => [['say', null, '前の ことば']];
  const closed = c15aScripts(c15aTitleSteps, false, { c12a_ship_look: old });
  const x = ctx(flagsOf(...BASE, ...UP15(C15A.act1)));
  assert.deepEqual(closed.c12a_ship_look(x), old());
  assert.ok(!closed.c12a_ship_look.storyIf?.(x));
  assert.deepEqual(closed.c15a_start_event(ctx(flagsOf(...BASE))), []);
  assert.equal(KNOWN_OBJECTIVES.has(C15A_GO_OBJ), PART5_C15A_OPEN);
  assert.ok(!ruraPlaceIds(flagsOf(...BASE)).includes(C15A_MAP.beach));
  const t = hideC15a({ a: 1, c15a_x: 2, 'c15a_x+1': 3 }, { c15a_x: 1 }, false);
  assert.deepEqual([Object.keys(t), t.c15a_x], [['a'], 2]);
  // しおり
  assert.equal(C15_CHAPTER, 15);
  assert.deepEqual([partOfChapter(15), chapterLabel(15), chapterLabel(14)], [5, '第1章', '第3章']);
  const p = storyPlace({ flags: flagsOf(...BASE, ...UP15(C15A.camp)) });
  assert.deepEqual([p.label, p.actTitle], ['第5部 第1章 第1幕', '大きな足跡']);
  assert.ok(C15A_TITLE.part.includes('名もない大地'));
});

test('目標: 線の どこでも 台本と 表の 文が 同じ・行き先と 仲間の ひとことが ある・火の 用意の のこり 7とおり', () => {
  const { progress: P, targets, talk } = ch15Tables(true, false);
  const last = (fl) => { const c = { flags: flagsOf(...fl) }; for (let i = P.length - 1; i >= 0; i--) if (P[i][0](c)) return P[i][1]; return null; };
  assert.equal(last(BASE), C15A_GO_OBJ);
  const END = PART5_C15B_OPEN ? C15B_GO_OBJ : C15A_END_OBJ; // 第2幕が 開いたら、その 先へ
  for (const f of C15A_LINE.slice(0, -1)) assert.equal(last([...BASE, ...UP15(f)]), objective15a(hasOf([...BASE, ...UP15(f)])), f);
  for (const k of [C15A_MARK.chart, C15A_MARK.down]) assert.equal(last([...BASE, C15A.start, k]), objective15a(hasOf([C15A.start, k])));
  assert.equal(last([...BASE, ...UP15(C15A.act1)]), END);
  assert.equal(objective15a(hasOf([...BASE, ...UP15(C15A.act1)])), END);
  assert.equal(new Set(WORK_OBJ_ALL).size, 7);
  for (let b = 0; b < 8; b++) {
    const got = [...(b & 1 ? C15A_WOODS : []), ...(b & 2 ? [C15A_WORKS[3]] : []), ...(b & 4 ? [C15A_WORKS[4]] : [])];
    assert.equal(last([...BASE, ...UP15(C15A.land), ...got]), workObjective(hasOf(got)));
  }
  for (const t of C15A_OBJ_ALL) {
    assert.ok(targets[t]?.length, `行き先: ${t}`);
    for (const q of targets[t]) assert.ok(MAPS[q.map] && q.x >= 0 && q.x < MAPS[q.map].w && q.y >= 0 && q.y < MAPS[q.map].h, t);
    assert.ok(Object.values(talk[t]).length === 4 && Object.values(talk[t]).every((s) => s.length >= 5), `ひとこと: ${t}`);
  }
  assert.equal(objectiveFromFlags({ flags: flagsOf(...BASE) }) === C15A_GO_OBJ, PART5_C15A_OPEN, '閉じて いる 間は 前の 文');
  const old = { flags: flagsOf(...BASE), objective: '好きな所へ、行こう' }; // 幕が 開く 前に 第4部を おえた 人
  assert.equal(repairObjective(old) && old.objective === C15A_GO_OBJ, PART5_C15A_OPEN, '開いたら、入った 時に 第5部の 始まりへ');
});

test('字の 決まり・絵・宝箱・音', () => {
  for (const f of ['maps/c15a-flags.js', 'maps/c15a-names.js', 'maps/c15a-rows.js', 'maps/c15a.js', 'data/story-c15.js', 'data/story-c15a.js', 'data/story-c15a-camp.js', 'land-names.js', 'world/land.js', 'world/c15a-steps.js'].map((q) => `public/js/shared/${q}`).concat(['public/js/client/ui/name-land.js'])) {
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
  }
  const src = ['data/story-c15a.js', 'data/story-c15a-camp.js'].map((f) => readFileSync(new URL(`../public/js/shared/${f}`, import.meta.url), 'utf8').split('\n').filter((l) => !l.trim().startsWith('//')).join('\n')).join('\n');
  let n = 0;
  for (const m of src.matchAll(/'((?:[^'\\\n]|\\.)*)'/g)) {
    if (!/[ぁ-んァ-ン一-龠]/.test(m[1])) continue;
    n++;
    const ls = m[1].split('\\n');
    assert.ok(ls.length <= 2, `2行 まで: ${m[1]}`);
    for (const l of ls) assert.ok([...l].length <= 34, `長い 行: ${l}`);
  }
  assert.ok(n > 350, `せりふ ${n}`);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', '第1部', '千年前', 'ロボット', '機械']) assert.ok(!src.includes(w), `「${w}」は 書かない`);
  for (const id of [...src.matchAll(/'sfx', '(c15_\w+)'/g)].map((m) => m[1])) assert.ok(SFX_C15AX[id], `音: ${id}`);
  // タイルと 人・小物の 絵
  for (const [k, v] of Object.entries(T)) if (/^C15AX?_/.test(k)) assert.ok(C9A_PAINTERS[v] && TILE_INFO[v] && v >= 1301 && v <= 1440, `タイルの 絵: ${k}`);
  for (const id of C15A_MAP_IDS) for (const n2 of MAPS[id].npcs) if (/^c15/.test(n2.sprite)) assert.ok(paintC9aSpecial(n2.sprite, 'down', 0) || C9A_NPC_LOOKS[n2.sprite], `絵: ${n2.sprite}`);
  // 宝箱（お金・素材・メダル 1つ）
  const chests = C15A_MAP_IDS.flatMap((id) => MAPS[id].chests);
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C15A_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C15A_CHESTS).sort(), [...C15A_CHEST_IDS].sort());
  assert.equal(chests.filter((c) => c.item === 'small_medal').length, 1);
});

test('地図: どこも 歩いて 行ける（宝箱・人・発見帳・しらべる 物・出入り口・どうくつの 上まで）', () => {
  const beach = MAPS[BEACH], all = hasOf([...BASE, ...UP15(C15A.act1), '@night', C15A_MARK.river, 'c15a_hl']);
  const chest = (r, m) => { for (const c of m.chests) assert.ok(nextTo(r, m, c), `${m.id} 宝箱 ${c.id}`); };
  const folk = (r, m) => { for (const n of m.npcs) if (!n.deco && condOk(n.show, all)) assert.ok(nextTo(r, m, { x: Math.floor(n.x), y: Math.floor(n.y) }) || nextTo(r, m, { x: Math.floor(n.x), y: Math.floor(n.y) + 1 }) || (n.big && [-2, 2].some((d) => r.seen.has(Math.floor(n.y) * m.w + Math.floor(n.x) + d))), `${m.id} 人 ${n.id}`); };
  // 上陸の 時から 野営地・まき・水・川
  const land = hasOf([...BASE, ...UP15(C15A.land)]);
  const r0 = reach(beach, [B.arrive], land);
  for (const p of [...B.woods, B.sit]) assert.ok(seenAt(r0, beach, p) || nextTo(r0, beach, p));
  assert.ok(nextTo(r0, beach, B.water) || seenAt(r0, beach, B.water));
  assert.ok(nextTo(r0, beach, B.fire) && nextTo(r0, beach, { x: B.tent.x, y: B.tent.y + 1 }));
  const r1 = reach(beach, [B.arrive], all);
  chest(r1, beach); folk(r1, beach);
  for (const p of [...B.caveDoor, B.north[1], B.caveBack]) assert.ok(seenAt(r1, beach, p));
  const grass = MAPS[GRASS], r2 = reach(grass, [G.arrive], all);
  chest(r2, grass); folk(r2, grass);
  for (const p of [G.deep[0], G.south[1], { x: G.top.x + 4, y: G.top.y + 2 }]) assert.ok(seenAt(r2, grass, p));
  assert.ok(GRASS_ROWS15A.length === 60 && HERD15A.list.length === 9);
  // どうくつ: 1階の 口 → まん中 → 2階 → 外がわ → 3階 → ふたが 開くまで てっぺんへ 行けない
  const [M1, M2, M3] = C15A_CAVE_MAPS.map((id) => MAPS[id]);
  const c1 = reach(M1, [V[0].arrive], all); chest(c1, M1); assert.ok(seenAt(c1, M1, V[0].up[0]));
  const c2 = reach(M2, [V[1].arrive], all); chest(c2, M2); assert.ok(seenAt(c2, M2, V[1].up[0]) && nextTo(c2, M2, V[1].ash) && nextTo(c2, M2, V[1].drum));
  const shut = reach(M3, [V[2].arrive], hasOf([...BASE, ...UP15(C15A.mid)]));
  assert.ok(nextTo(shut, M3, V[2].drum) && !seenAt(shut, M3, V[2].stand));
  const c3 = reach(M3, [V[2].arrive], all); chest(c3, M3); assert.ok(seenAt(c3, M3, V[2].stand));
  // てっぺんの 階の 休める 所（真珠と 手前の 湯だまり）は、ふたが 開く 前から さわれて、目じるしが ある
  const rest = M3.actions.filter((q) => q.script === 'c15a_rest3');
  assert.ok(rest.length === 6 && M3.npcs.filter((n) => n.sprite === 'c15ax_yu' && n.deco).length === 3 && rest.some((q) => seenAt(shut, M3, q)));
  // 出入り口の 行き先に 立てる
  for (const id of C15A_MAP_IDS) for (const w of MAPS[id].warps) { const m = MAPS[w.to.map]; assert.ok(!isBlocked(m, Math.floor(w.to.x), Math.floor(w.to.y), all), `${id} → ${w.to.map}`); }
  // 野営地が 育つ（テント → 大きな テント → 小屋）
  const tile = (f) => effectiveTile(beach, B.tent.x, B.tent.y, hasOf([...BASE, ...UP15(f)]));
  assert.deepEqual([C15A.land, C15A.camp, C15A.grass, C15A.act1].map(tile), [T.C15AX_TENTSPOT, T.C15A_TENT_NW, T.C15A_TENT2, T.C15A_HUT]);
  assert.ok(SEA_PLACES[BEACH].need === C15A.camp && SEA_PORT(SEA_POS15A));
});
const SEA_PORT = (p) => p.shore.x > p.shadow.x && p.shadow.x > p.chart.x;

test('みんなで 見る 場面の 名前が 台本に ある', () => {
  const S = c15aScripts(c15aTitleSteps, true);
  for (const id of CH15A_STORY_SCRIPTS) assert.ok(S[id], id);
  for (const id of C15A_MAP_IDS) { const m = MAPS[id]; for (const k of [...m.npcs, ...m.triggers, ...m.actions].map((q) => q.script)) assert.ok(S[k] || /^(c15b_|qv_)/.test(k) || (/^c1[678][a-ds]_/.test(k) && SCRIPTS[k]), `${id}: ${k}`); } // c16・c17・c18 … 先の 章が 足した 人（台本に あること）・qv_ … クエスト・c15b_ … 第2幕で 足した 人（首長の 子）
  assert.ok(C15A_OBJ.go === C15A_GO_OBJ);
});

test('遊ぶ 1: まつりの 村の 葉 → 船 → 上陸 → 名前 → 火の 用意 → 野営地', async () => {
  const world = fixedWorld(15001), { bot, c } = await player15(world, 'ソラ');
  const f = (k) => !!c.flags[k];
  bot.landText = (k) => LANDTEXT[k];
  await place(bot, C15A_VILLAGE, 14, 3);
  for (const y of [4, 5]) await stepOn(bot, 14, y);
  assert.ok(f(C15A.start) && said(bot, 'どの海図にもねえ') && said(bot, '地図職人の見習い') && c.objective === C15A_OBJ.start);
  await place(bot, 'sea', 52, 39);
  bot.send({ t: 'interact', kind: 'npc', id: 'c12a_ship_sea' });
  await play(bot);
  assert.equal(bot.s.map, SEA);
  await place(bot, SEA, 15, 20); await stepOn(bot, 16, 20);
  assert.ok(f(C15A_MARK.chart) && said(bot, 'そっとつないだ'));
  await place(bot, SEA, 31, 20); await stepOn(bot, 32, 20);
  assert.ok(f(C15A_MARK.shadow) && said(bot, 'まばたきをした'));
  await place(bot, SEA, 52, 20); await stepOn(bot, 53, 20);
  assert.equal(bot.s.map, BEACH);
  await walkTo(bot, 21, 33, {});
  assert.ok(f(C15A_MARK.down) && f(C15A.land) && said(bot, '指が三本ある') && said(bot, '「ハナの浜」'));
  assert.deepEqual([world.data.names.beach.n, world.data.names.beach.by, MAPS[BEACH].name], ['ハナの浜', 'ソラ', 'ハナの浜']);
  assert.equal(c.objective, workObjective(f), 'セーブには しるしの まま');
  // 火の 用意（すきな じゅん）
  await touch(bot, { x: B.tent.x, y: B.tent.y + 1 });
  for (let i = 1; i <= 3; i++) await talkTo(bot, BEACH, `c15a_wood${i}`);
  await talkTo(bot, BEACH, 'c15a_water');
  assert.ok(C15A_WORKS.every(f) && c.objective === C15A_OBJ.fire && said(bot, 'よーし、そろったな'));
  await touch(bot, B.fire);
  assert.ok(f(C15A.camp) && !C15A_WORKS.some(f) && said(bot, '初めてのたき火だ') && said(bot, '「ただいま村」、か。') && c.objective === C15A_OBJ.camp);
});

test('遊ぶ 2: 卵が かえる → 相棒の 名前 → 草の 海 → 首長の 足の 間 → 丘 → 巻き貝の 名前', async () => {
  const world = fixedWorld(15002), { bot, c } = await player15(world, 'ソラ', C15A.camp);
  const f = (k) => !!c.flags[k];
  bot.landText = (k) => LANDTEXT[k] ?? (k === 'hill' ? '風の丘' : '');
  world.data.names = { beach: { n: 'ハナの浜', by: 'ハナ', t: 1, ch: 0 }, camp: { n: 'ただいま村', by: 'パパ', t: 2, ch: 0 } };
  await place(bot, BEACH, 44, 43);
  await touch(bot, B.fire);
  assert.ok(f(C15A.hatch) && !f(C15A_MARK.crack) && c.c15pal === c.id && world.data.buddy.n === 'ごはん' && said(bot, '「ごはん」') && c.objective === C15A_OBJ.hatch);
  assert.equal(buddyAt(world, bot.s), 1);
  // 相棒と 遊ぶ
  await place(bot, BEACH, 46, 45);
  bot.send({ t: 'interact', kind: 'buddy' });
  await play(bot);
  assert.ok(said(bot, 'ごはんと…'));
  // 草の 海
  await place(bot, GRASS, 39, 57);
  await place(bot, GRASS, 39, 55); await stepOn(bot, 39, 54);
  assert.ok(f(C15A_MARK.first) && said(bot, 'ごはんの鼻の向く方'));
  await place(bot, GRASS, 39, 37); await stepOn(bot, 39, 36);
  assert.ok(f(C15A_MARK.edge) && said(bot, '…木が、歩いてる') && c.objective === C15A_OBJ.edge);
  await place(bot, GRASS, 39, 26); await stepOn(bot, 39, 25);
  assert.ok(f(C15A.grass) && said(bot, 'くぐり抜けた！') && said(bot, 'だれか、いる。') && c.objective === C15A_OBJ.grass);
  // 丘の 名前は あとでも よい（つける）
  await place(bot, GRASS, 40, 14); await walkTo(bot, 40, 10, {});
  assert.ok(f('c15a_hl') && world.data.names.hill.n === '風の丘');
  // 巻き貝
  await place(bot, BEACH, 40, 67);
  await walkTo(bot, 36, 67, {});
  assert.ok(f(C15A_MARK.door) && world.data.names.cave.n === 'ぐるぐる洞窟' && c.objective === C15A_OBJ.door);
  assert.equal(MAPS[C15A_CAVE_MAPS[0]].name, 'ぐるぐる洞窟　1階');
});

test('遊ぶ 3: どうくつ（たき火の あと・小さな 太鼓・大ガニ）→ 貝の ふた → ヤドロック → 太鼓の 返事', async () => {
  const world = fixedWorld(15003), { bot, c } = await player15(world, 'ソラ', C15A.grass, [C15A_MARK.door]);
  const f = (k) => !!c.flags[k], fought = [];
  world.data.names = { cave: { n: 'ぐるぐる洞窟', by: 'ママ', t: 1, ch: 0 } };
  world.data.buddy = { n: 'ノッシ', by: 'ソラ', t: 1, ch: 0 };
  await place(bot, C15A_CAVE_MAPS[1], V[1].arrive.x, V[1].arrive.y);
  await touch(bot, V[1].ash); await touch(bot, V[1].drum);
  assert.ok(f(C15A_MARK.ash) && f(C15A_MARK.tap) && said(bot, '十二ひき') && said(bot, 'ごつごつの貝にきらきらの星の呪文'));
  await place(bot, C15A_CAVE_MAPS[1], V[1].before.x, V[1].before.y);
  await walkTo(bot, V[1].boss.x - 2, V[1].boss.y + 1, { fought });
  assert.ok(f(C15A.mid) && fought.includes(C15A_BATTLE.twin) && said(bot, 'すんなり通っていった') && c.objective === C15A_OBJ.mid);
  // ふた: まちがえても 相棒が 教える・あたると 開く
  await place(bot, C15A_CAVE_MAPS[2], V[2].drum.x, V[2].drum.y + 1);
  bot.choice = 0;
  await touch(bot, V[2].drum);
  assert.ok(!f(C15A_MARK.lid) && f(C15A_MARK.miss) && said(bot, 'かべの絵を見て足踏みした'));
  c.flags[C15A_MARK.lid] = true;
  bot.send({ t: 'move', x: bot.x, y: bot.y, dir: 'up', moving: false, seq: bot.seq });
  await place(bot, C15A_CAVE_MAPS[2], 17, 17);
  await walkTo(bot, 17, 14, { fought });
  assert.ok(f(C15A.boss) && f(C15A.act1) && fought.includes(C15A_BATTLE.hermit) && c.objective === (PART5_C15B_OPEN ? C15B_GO_OBJ : C15A_END_OBJ));
  assert.ok(said(bot, '……きゃう。') && said(bot, '一人じゃ、ない') && said(bot, '四角い'));
  // もう 一度 行っても 場面は くり返さない
  await place(bot, C15A_CAVE_MAPS[2], 17, 16);
  const n = bot.msgs.length;
  await walkTo(bot, 17, 12, {});
  assert.ok(!said(bot, 'まいった', n));
});

test('とちゅうで 切れた 時の つづき: 上陸の 名前・野営地の 名前・相棒の 名前・ボスの あと', async () => {
  const world = fixedWorld(15011);
  const A = await player15(world, 'ソラ', C15A.start, [C15A_MARK.chart, C15A_MARK.shadow, C15A_MARK.down]);
  A.bot.landText = (k) => LANDTEXT[k];
  await place(A.bot, BEACH, 20, 33);
  await stepOn(A.bot, 21, 33);
  assert.ok(A.c.flags[C15A.land] && !said(A.bot, 'ざぶん。'), '名前の 所から');
  for (const k of [...C15A_WORKS, C15A_MARK.lit]) A.c.flags[k] = true;
  await touch(A.bot, B.fire);
  assert.ok(A.c.flags[C15A.camp] && !said(A.bot, 'かちっ'));
  A.c.flags[C15A_MARK.crack] = true;
  await touch(A.bot, B.fire);
  assert.ok(A.c.flags[C15A.hatch] && !said(A.bot, 'くしゅん'));
  const Q = await player15(world, 'ハナ', C15A.boss);
  await place(Q.bot, C15A_CAVE_MAPS[2], 17, 16);
  await walkTo(Q.bot, 17, 14, {});
  assert.ok(Q.c.flags[C15A.act1] && !said(Q.bot, 'だれじゃ'));
});

test('2つめの 冒険: 家族が もう つけた 名前は 聞かずに 使う・卵の 場面は 見られる', async () => {
  const world = fixedWorld(15012);
  world.data.names = { beach: { n: 'リクの浜', by: 'リク', t: 1, ch: 0 }, camp: { n: 'リクの家', by: 'リク', t: 1, ch: 0 } };
  world.data.buddy = { n: 'ポコ', by: 'リク', t: 1, ch: 0 };
  const { bot, c } = await player15(world, 'ソラ', C15A.camp);
  await place(bot, BEACH, 44, 43);
  await touch(bot, B.fire);
  assert.deepEqual([!!c.flags[C15A.hatch], (bot.asked || []).length, said(bot, 'リク'), said(bot, '「ポコ」')], [true, 0, true, true]);
});

test('家族で: 火の 用意は 分かれて 同時に（リーダーの しるし）・相棒は はじめて 見た 顔の 人の そば・組を ぬけたら リーダーへ', async () => {
  const world = fixedWorld(15013);
  const A = await player15(world, 'ソラ', C15A.land), H = await player15(world, 'ハナ');
  A.bot.landText = H.bot.landText = (k) => LANDTEXT[k];
  await place(A.bot, BEACH, 40, 40); await place(H.bot, BEACH, 41, 41);
  A.bot.send({ t: 'party', action: 'invite', sid: H.bot.s.id });
  await tickN(world, 2); A.bot.flushQueue(); H.bot.flushQueue();
  H.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2); A.bot.flushQueue(); H.bot.flushQueue();
  const both = (o) => ({ bots: [o] });
  await place(H.bot, BEACH, B.woods[0].x, B.woods[0].y + 1, 'up', both(A.bot));
  H.bot.send({ t: 'interact', kind: 'npc', id: 'c15a_wood1' });
  await play(H.bot, both(A.bot));
  assert.ok(A.c.flags[C15A_WOODS[0]] && !H.c.flags[C15A_WOODS[0]], '遠くの 人が 拾うと、リーダーの しるしに');
  A.c.flags[C15A.camp] = A.c.flags[C15A.hatch] = true;
  A.c.c15pal = H.c.id;
  assert.deepEqual([buddyAt(world, A.bot.s), buddyAt(world, H.bot.s)], [0, 1]);
  await place(H.bot, GRASS, 39, 57, 'up', both(A.bot));
  assert.deepEqual([buddyAt(world, A.bot.s), buddyAt(world, H.bot.s)], [0, 1], '別の 地図でも 1ぴきだけ');
  await place(H.bot, 'overworld', 40, 40, 'up', both(A.bot));
  assert.deepEqual([buddyAt(world, A.bot.s), buddyAt(world, H.bot.s)], [1, 0], '第5部の 土地だけ（いない 時は リーダーの そば）');
});

test('首長: 足が 下りる 所に いると しりもち（HPは へらない）・立って いる 足や はなれた 所では 何も ない・くぐり抜けると 知らせ', async () => {
  const world = fixedWorld(15014), { bot, c } = await player15(world, 'ソラ', C15A.grass);
  await place(bot, GRASS, 39, 35);
  const hp = c.hp, toast = (w) => bot.msgs.filter((m) => m.t === 'toast' && m.text.includes(w)).length;
  // つぎに 下りる 足の 所で 待つ
  let hit = null;
  for (let ms = 200; ms < 60000 && !hit; ms += 50) for (const d of herdNow(HERD15A, world.now() + ms)) if (d.s > 0.6 && d.x > 10 && d.x < 70) for (const q of footSpots(d)) if (q.k >= 0 && q.k < 50 && Math.abs(q.y - HERD15A.y) < 2.2) hit ||= { ms, ...q };
  assert.ok(hit);
  bot.s.x = hit.x; bot.s.y = hit.y; bot.s.map = GRASS; bot.s.invuln = 0;
  for (let i = 0; i < hit.ms / 50 + 3; i++) { bot.s.invuln = 0; await tickN(world, 1); }
  assert.ok(toast('しりもち') >= 1 && c.hp === hp && Math.abs(bot.s.y - (HERD15A.y + 0.5)) >= 3);
  const n = toast('しりもち');
  bot.s.x = 39.5; bot.s.y = 40.5;
  for (let i = 0; i < 200; i++) { bot.s.invuln = 0; await tickN(world, 1); }
  assert.equal(toast('しりもち'), n);
  // 南から 北へ（だれかの 下を）
  let x = null;
  for (let i = 0; i < 400 && x === null; i++) { await tickN(world, 1); x = herdNow(HERD15A, world.now()).find((d) => d.s > 0.6 && d.x > 34 && d.x < 45)?.x ?? null; }
  assert.ok(x !== null, '通り道には いつも だれかが いる');
  for (const y of [34.5, 31.5, 27.5]) { bot.s.x = x; bot.s.y = y; bot.s.invuln = 500; await tickN(world, 1); }
  assert.equal(toast('くぐり抜けた'), 1);
});

test('発見帳: 見つけた 人の 名前が 残る・3つと 10の ごほうびは 1人 1回・立て札で 1回だけ かえる', async () => {
  const world = fixedWorld(15015), { bot, c } = await player15(world, 'ソラ', C15A.act1);
  bot.landText = '';
  for (const k of FIND_KEYS.slice(0, 3)) {
    const [map, id, p] = FINDS15A.find((r) => `d_${r[1]}` === k);
    bot.s.map = map; bot.s.x = p.x + 0.5; bot.s.y = p.y + 1.2; bot.map = map;
    bot.send({ t: 'interact', kind: 'npc', id: `c15a_f_${id}` });
    await play(bot);
    assert.deepEqual([world.data.names[k].n, world.data.names[k].by], [LAND[k].ideas[0], 'ソラ']);
  }
  const g0 = c.gold;
  for (let i = 0; i < 2; i++) { await talkTo(bot, BEACH, 'c15a_chizu'); assert.equal(c.gold, g0 + 15000, 'ごほうびは 1回'); }
  for (const k of FIND_KEYS) world.data.names[k] ||= { n: 'あ', by: 'ハナ', t: 1, ch: 0 };
  await talkTo(bot, BEACH, 'c15a_chizu');
  assert.ok(c.gold === g0 + 80000 && c.items.some((e) => e.id === 'qv_job_seed'));
  // 立て札
  world.data.names.beach = { n: '海岸', by: 'ハナ', t: 1, ch: 0 };
  Object.defineProperty(bot, 'choice', { configurable: true, get: () => (bot.msgs.at(-1).steps?.at(-1)?.[1].includes('一回だけ') ? 1 : 0) });
  bot.landText = 'ソラの浜';
  await place(bot, BEACH, B.board.x, B.board.y + 1);
  await bot.examine(B.board.x, B.board.y); await play(bot);
  assert.deepEqual([world.data.names.beach.n, world.data.names.beach.ch, world.data.names.beach.alt.by], ['ソラの浜', 1, 'ハナ']);
});

test('野営地の 店（ランク 20）・見た目の 品 8こは べつべつの 場所で 1人 1つ・ボスの そなえの 話', async () => {
  const world = fixedWorld(15016), { bot, c } = await player15(world, 'ソラ', C15A.act1);
  bot.landText = '';
  await talkTo(bot, BEACH, 'c15a_musa');
  const shop = bot.msgs.flatMap((m) => m.steps || []).find((q) => q[0] === 'ui' && q[1] === 'shop');
  assert.ok(shop && C15A_SHOP_ADD.every((id) => JSON.stringify(shop).includes(id)), '店が 開いて、新しい 品が ぜんぶ ならぶ');
  const has = (id) => c.items.filter((e) => e.id === id).reduce((n, e) => n + (e.n || 1), 0) + Object.values(c.equip || {}).filter((v) => v === id).length;
  world.data.names ||= {};
  const look = async (id) => { const a = MAPS[BEACH].actions.find((q) => q.script === id); await place(bot, BEACH, a.x, a.y + 1); await bot.examine(a.x, a.y); await play(bot); };
  for (const k of FIND_KEYS) world.data.names[k] ||= { n: 'あ', by: 'ハナ', t: 1, ch: 0 };
  for (let i = 0; i < 2; i++) {
    for (const id of ['c15a_koji', 'c15a_orca', 'c15a_chizu']) await talkTo(bot, BEACH, id);
    for (const id of ['c15a_pool', 'c15a_x_shell2', 'c15a_x_bath']) await look(id);
    if (ITEMS[C15A_FUN[0]]) assert.deepEqual(C15A_FUN.map(has), C15A_FUN.map(() => 1), `${i + 1}回目`); // 品の 表は 戦いの 係（items.js）
  }
  const all = [JSON.stringify(STORY_SRC15())];
  assert.ok(/石の貝.*呪文/.test(all[0]) && /鏡の貝.*武器/.test(all[0]));
});

test('家族で: はじめての 船出は みんな いっしょに 乗る・上陸の あとは ひとりずつ', async () => {
  const world = fixedWorld(15017);
  const A = await player15(world, 'ソラ', C15A.start), H = await player15(world, 'ハナ');
  await place(A.bot, 'sea', 52, 39); await place(H.bot, 'sea', 52, 40);
  A.bot.send({ t: 'party', action: 'invite', sid: H.bot.s.id });
  await tickN(world, 2); A.bot.flushQueue(); H.bot.flushQueue();
  H.bot.send({ t: 'party', action: 'accept', from: A.bot.s.id });
  await tickN(world, 2); A.bot.flushQueue(); H.bot.flushQueue();
  A.bot.send({ t: 'interact', kind: 'npc', id: 'c12a_ship_sea' });
  await play(A.bot, { bots: [H.bot] });
  assert.deepEqual([A.bot.s.map, H.bot.s.map], [SEA, SEA]);
});
