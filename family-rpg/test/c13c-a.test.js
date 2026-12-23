// 第4部 第2章 第3幕「風の国」（第126回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// c12_act4 → 水の 都の 南西の 門 → 西の 山道 → ウィンデル（題の 画面。c13c_start）→ 城の 王（c13c_king）→ 粉ひき村（c13c_village）
//   →（より道: 山の 上の ほこらの 金のくつ）→ たつまきの 塔 1〜4階（レバー・中ボス c13c_monkeys）→ 塔の 上（ボス c13c_witch）→ 風を わけあう（c13_act3）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c13c.test.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MONSTER_ART as MONSTER_ART_ALL } from '../public/js/client/render/monsters.js';
import { MONSTERS as MONSTERS_ALL } from '../public/js/shared/data/monsters.js';
const MONSTER_ART_JQ = (sp) => MONSTER_ART_ALL[sp] || MONSTER_ART_ALL[MONSTERS_ALL[sp]?.art];
import { existsSync } from 'node:fs';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import {
  PART4_C13C_OPEN, C13C, C13C_LINE, C13C_ACT0, C13C_BATTLE, C13C_TABLE, C13C_TRACKS, C13C_TRACK_IDS, C13C_BOSS_ART, C13C_LV, C13C_BOOTS_ITEM, C13C_PREP,
} from '../public/js/shared/maps/c13c-flags.js';
import { C13A } from '../public/js/shared/maps/c13a-flags.js';
import { C13B } from '../public/js/shared/maps/c13b-flags.js';
import { C13_KINGDOMS, C13_GUEST_MAX, C13_KINGDOM_COUNT } from '../public/js/shared/maps/c13-flags.js';
import {
  C13C_MAP, C13C_MAP_IDS, C13C_TOWER_MAPS, C13C_MARK, C13C_LEVERS, C13C_CHEST_IDS, C13C_CAPITAL, C13C_PROMISE_ITEM, C13C_BOSS, C13C_MONKEYS,
} from '../public/js/shared/maps/c13c-names.js';
import { C13C_CHESTS, C13C_GATE_FLAG, C13C_PASS_FLAG } from '../public/js/shared/maps/c13c.js';
import {
  CAPITAL_WEST13C, CAPITAL_BACK13C, FIELD_POS13C, TOWN_POS13C, VILLAGE_POS13C, PEAK_POS13C, TOWER_POS13C, TOP_POS13C, FIELD_MILLS13C,
} from '../public/js/shared/maps/c13c-rows.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch13Tables } from '../public/js/shared/data/story-c13.js';
import { kingdomsObjective, C13_WAIT_OBJ, C13_ALL_OBJ, kingdomsStaleObjective, kingdomsAllText } from '../public/js/shared/data/c13-kingdoms.js';
// 第127回 A班: 第4幕が 開いた ので、3つ そろった 時の 文は 第4幕の はじまり（kingdomsAllText。閉じて いれば C13_ALL_OBJ）
const ALL_DONE = kingdomsAllText();
import {
  C13C_OBJ, C13C_OBJ_ALL, CH13C_OBJECTIVE_TARGETS, CH13C_OBJECTIVE_TALK, CH13C_GO_TARGETS, c13cScripts, applyCh13c, objective13c, c13cTitleSteps, c13cSubQuests,
  C13C_BOOTS_QUEST,
} from '../public/js/shared/data/story-c13c.js';
import { WORK17_QUESTS } from '../public/js/shared/data/sidequests-work17.js';
import { WQ17, WQ17_OPEN, WORK17_NPC_IDS } from '../public/js/shared/maps/work-quests17.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO, BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { subQuests, questMarks } from '../public/js/shared/data/quest-targets.js';
import { QV_PREP, prepsFor, qvScreen } from '../public/js/shared/data/quests-v2.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ruraPlaceIds, ruraCastOk } from '../public/js/shared/data/rura-places.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { GUEST_MAX_LEVEL, guestLevelCap } from '../public/js/shared/guest-rule.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C13C_PAINTERS, C13C_PROPS } from '../public/js/client/render/tiles-c13c.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { isPart4Map, battleBgm } from '../public/js/client/audio-scene.js';
import { UPTO, flagsOf, said, addPlayer, place, stepOn, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

// 戦いは B班の 本物（data/encounters-c13c.js。かりの 戦い data/c13c-stub.js は 第3幕 B班が 消した）
// F班の 曲（client/audio-c13c.js。まだ ない 間は 名前だけ くらべる）
const AUDIO_C13C_FILE = new URL('../public/js/client/audio-c13c.js', import.meta.url);
const AUDIO_C13C = existsSync(AUDIO_C13C_FILE) ? (await import(AUDIO_C13C_FILE.href)).C13C_TRACKS : null;

const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
// 第1章 クリア ＋ 幕の 中の 線（すきな じゅんの 国なので STORY_STEPS には ない）
const UP13 = (f) => [...UPTO(C13C_ACT0), ...C13C_LINE.slice(0, C13C_LINE.indexOf(f) + 1)];
// 開いた 形の 国の 表（ためす 時）
const OPEN_LIST = C13_KINGDOMS.map((k) => ({ ...k, open: true }));
const FILES = ['public/js/shared/maps/c13c-flags.js', 'public/js/shared/maps/c13c-names.js', 'public/js/shared/maps/c13c-rows.js', 'public/js/shared/maps/c13c.js',
  'public/js/shared/data/story-c13c.js', 'public/js/client/render/c13c-npc-art.js', 'public/js/client/render/tiles-c13c.js', 'public/js/shared/data/items-c13c-key.js',
  'public/js/shared/data/sidequests-work17.js', 'public/js/shared/maps/work-quests17.js', 'public/js/shared/maps/c13-flags.js', 'public/js/shared/data/story-c13.js',
  'public/js/shared/data/c13-kingdoms.js'];
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh13c(SCRIPTS, STORY_SCRIPTS, { title: c13cTitleSteps, open: true, act3Obj: (has) => kingdomsObjective(has, OPEN_LIST) });
}
async function act0Player(world, name, upto = C13C_ACT0, job, extra = []) {
  openAct();
  const P = await addPlayer(world, name, C13C_ACT0, [...(upto === C13C_ACT0 ? [] : UP13(upto).filter((f) => !STORY_STEPS.includes(f))), ...extra], job);
  P.c.objective = objective13c((f) => !!P.c.flags[f]);
  return P;
}
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const npcBlock = (m, x, y, has) => m.npcs.some((n) => n.solid && condOk(n.show, has) && (n.big ? Math.abs(x + 0.5 - n.x) < 1.5 && y <= Math.floor(n.y) && y >= Math.floor(n.y) - 1 : Math.floor(n.x) === x && Math.floor(n.y) === y));
function reach(m, starts, has) {
  const ok = (x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h && !isBlocked(m, x, y, has) && !npcBlock(m, x, y, has) && !m.chestAt.has(y * m.w + x);
  const seen = new Set(starts.map((s) => s.y * m.w + s.x));
  const q = starts.map((s) => [s.x, s.y]);
  while (q.length) {
    const [x, y] = q.pop();
    for (const [dx, dy] of D4) {
      const nx = x + dx, ny = y + dy, k = ny * m.w + nx;
      if (seen.has(k) || !ok(nx, ny)) continue;
      seen.add(k);
      q.push([nx, ny]);
    }
  }
  return { seen, ok };
}
function corners(m, ok, id) {
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
    if (!ok(x, y)) continue;
    const N = ok(x, y - 1), S = ok(x, y + 1), E = ok(x + 1, y), W = ok(x - 1, y);
    if (N + S + E + W === 2 && (N || S) && (E || W)) assert.ok(ok(x + (E ? 1 : -1), y + (S ? 1 : -1)), `${id} ${x},${y} は 1マス はばの 曲がりかど`);
  }
}
const seenAt = (r, m, p) => r.seen.has(p.y * m.w + p.x);
const nextTo = (r, m, p) => D4.some(([dx, dy]) => r.seen.has((p.y + dy) * m.w + p.x + dx));

// ───── 1 ─────
test('名前の 約束: 幕の 線（STORY_STEPS に 入れない）・マップ 9まい・宝箱は お金・素材・メダル だけ・だいじな 物・やり直しの 行き先（ノクト）・タイル・字の きまり', () => {
  assert.equal(PART4_C13C_OPEN, true, '幕は 開いた（第126回 A班 2だんめ）');
  assert.deepEqual(C13C_LINE, ['c13c_start', 'c13c_king', 'c13c_village', 'c13c_monkeys', 'c13c_witch', 'c13_act3']);
  for (const f of [...C13C_LINE, ...Object.values(C13C_MARK)]) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない（すきな じゅんの 国）`);
  assert.equal(STORY_STEPS.at(-1), 'c12_act4', '線の さいごは 第1章 クリアの まま');
  assert.equal(C13C_ACT0, 'c12_act4');
  assert.deepEqual(C13C_BATTLE, { monkeys: 'c13c_monkeys', witch: 'c13c_witch' }, 'B班と 合わせた id');
  assert.deepEqual(C13C_TABLE, { road: 't13c_road', village: 't13c_village', tower: 't13c_tower' });
  assert.deepEqual(C13C_BOSS_ART, { monkeys: 'c13c_monkey', witch: 'c13c_witch' });
  assert.equal(C13C_BOOTS_ITEM, 'c13c_boots', 'B班の ボスが 見る 品');
  assert.ok(C13C_LV.monkeys === 142 && C13C_LV.witch === 143);
  // id が 前の 幕と かぶらない（フラグ・マップ・宝箱・お仕事いらい）
  for (const f of [...C13C_LINE, ...Object.values(C13C_MARK), ...Object.values(WQ17)]) {
    assert.ok(!f.startsWith('c13a_') && !f.startsWith('c13b_') && !Object.values(C13A).includes(f) && !Object.values(C13B).includes(f), f);
  }
  assert.equal(C13C_MAP_IDS.length, 9);
  for (const id of C13C_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない（セーブを 小さく）`);
  for (const [k, id] of C13C_TOWER_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id === `c13c_tower_${k + 1}` && MAPS[id].bgm === C13C_TRACKS.tower, id);
  assert.ok(C13C_MAP.top === 'c13c_tower_top' && MAPS[C13C_MAP.top].kind === 'dungeon' && MAPS[C13C_MAP.top].bgm === C13C_TRACKS.tower, '塔の 上は 深さの しくみの いちばん 上');
  assert.equal(MAPS[C13C_MAP.field].kind, 'field');
  // 曲（F班に すすめた id。F班の ファイルが ある 時は 曲が ある こと）
  assert.deepEqual([C13C_TRACKS.road, C13C_TRACKS.town, C13C_TRACKS.tower, C13C_TRACKS.monkeys, C13C_TRACKS.witch, C13C_TRACKS.back],
    ['c13_highland', 'c13_windel', 'c13_tower', 'c13_monkeys', 'c13_witch', 'c13_wind_back']);
  if (AUDIO_C13C) for (const id of C13C_TRACK_IDS.filter((t) => t.startsWith('c13_') && t !== 'c13_title')) assert.ok(AUDIO_C13C[id], `曲が ある: ${id}`);
  for (const id of C13C_MAP_IDS) assert.ok(isPart4Map(id, MAPS[id]) && battleBgm({ snapBgm: 'battle', mapId: id, has: () => true }) === 'battle4', id);
  // 風: 都の 中だけ 風車が 回る（大風車も）。外の 風車は 止まって いて 場面 6 の あと 回る
  const town = MAPS[C13C_MAP.town];
  assert.ok(town.tiles.includes(T.C13C_BIG_MILL) && town.tiles.includes(T.C13C_MILL_TURN) && !town.tiles.includes(T.C13C_MILL_STOP), '都の 中は 回る');
  const field = MAPS[C13C_MAP.field];
  for (const p of FIELD_MILLS13C) {
    assert.equal(effectiveTile(field, p.x, p.y, () => false), T.C13C_MILL_STOP, `高原の 風車 ${p.x},${p.y} は 止まって いる`);
    assert.equal(effectiveTile(field, p.x, p.y, hasOf([C13C.act3])), T.C13C_MILL_TURN, '場面 6 の あと 回る');
  }
  // 宝箱（物語の 宝箱に 装備・たねは 入れない）
  const chests = C13C_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C13C_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C13C_CHESTS).sort(), [...C13C_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it, `${c.id}: ${c.item}`);
    assert.ok(!['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type), `${c.id}: 装備は 入れない`);
    assert.ok(!c.item.startsWith('seed_'), `${c.id}: たねは 入れない`);
    if (c.item === 'small_medal') {
      medals++;
      assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest' && MEDAL_SPOT_BY_ID[c.medal].map === c.map && c.map === C13C_MAP.top, `${c.id}: メダルの 場所`);
    } else assert.ok(/_shard$|star_sand/.test(c.item), `${c.id}: 素材（${c.item}）`);
  }
  assert.equal(medals, 1);
  // だいじな 物
  assert.equal(ITEMS[C13C_PROMISE_ITEM].type, 'key');
  assert.equal(ITEMS[C13C_PROMISE_ITEM].name, '約束のしるし（風）');
  assert.equal(ITEMS[C13C_BOOTS_ITEM].type, 'key');
  assert.equal(ITEMS[C13C_BOOTS_ITEM].name, '金のくつ');
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C13C_BATTLE.monkeys], 'c13c_monkeys_event');
  assert.equal(BOSS_RETRY[C13C_BATTLE.witch], 'c13c_witch_event');
  for (const id of Object.values(C13C_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf(UP13(C13C.monkeys));
  for (const [id, map] of [[C13C_BATTLE.monkeys, C13C_MAP.tower2], [C13C_BATTLE.witch, C13C_MAP.top]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // タイルの 絵（たてた ものも）
  for (const [k, v] of Object.entries(T)) if (k.startsWith('C13C_')) assert.ok(C13C_PAINTERS[v] && TILE_INFO[v] && v >= 921 && v <= 950, `タイルの 絵: ${k}`);
  for (const id of Object.keys(C13C_PROPS)) assert.ok(TILE_INFO[id]?.solid, `たてた もの ${id} は かべ`);
  // 字の きまり（4項目 0件）
  for (const f of FILES) assert.ok(gameFiles().some((g) => g.endsWith(f)), `kanji-check が 見る: ${f}`);
  for (const f of FILES) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r.slice(0, 3))}`);
  }
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで。しるし・金のくつ・ほかの 国の クリア あり／なし）
function allText() {
  openAct();
  const S = c13cScripts(c13cTitleSteps, true);
  const out = [];
  const states = [UP13(C13C_ACT0), ...C13C_LINE.map((f) => UP13(f)), [...UP13(C13C.village), C13C_MARK.inside, ...C13C_LEVERS, C13C_MARK.boots],
    [...UP13(C13C.witch), C13A.act1], [...UP13(C13C.witch), C13A.act1, C13B.act2]];
  for (const fl of states) for (const h of [false, true]) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl), { has: () => h })));
  for (const fl of [[], Object.values(WQ17_OPEN), [...Object.values(WQ17_OPEN), ...Object.values(WQ17)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(wvane|wbread|wstone)_/.test(id)) out.push(fn(ctx(flagsOf(...fl), { partyChars: () => [{ name: 'ハナ', job: 'cook' }] })));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品と 人物の 名前を 使わない・せりふは 短く・13-1 の 中み', () => {
  const out = allText();
  const text = JSON.stringify(out) + JSON.stringify(WORK17_QUESTS) + C13C_BOSS + C13C_MONKEYS + JSON.stringify(c13cSubQuests({}, () => true)) + JSON.stringify(ITEMS[C13C_BOOTS_ITEM]);
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'オズ', 'ドロシー', 'エメラルド', 'カンザス', 'ブリキ', 'かかし', 'グリンダ', 'ルビー', '銀のくつ', 'ウィキッド', 'Oz', 'Dorothy',
    'ドラクエ', 'ドラゴンクエスト', 'ポケモン', 'ロケット団', '日本']) {
    assert.ok(!text.includes(w), `台本に「${w}」を 書かない`);
  }
  const says = [];
  const walk = (v) => { if (!Array.isArray(v)) return; if (v[0] === 'say') says.push(v); else v.forEach(walk); };
  walk(out);
  assert.ok(says.length > 200, `せりふ ${says.length}`);
  for (const s of says) {
    const ls = String(s[2]).split('\n');
    assert.ok(ls.length <= 2, `2行 まで: ${s[2]}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  // 13-1 の 中み（題・止まった 風車・都の 中だけ 風・王・西の 魔女・粉ひき村・金のくつ・レバー・中ボス・ボス・空の 見回り・約束）
  const all = JSON.stringify(out);
  for (const w of ['第2章　四つの王国', '第3幕　風の国', '風車の都ウィンデル', '止まったまま', '都の中だけ、風がふく', 'ゼフィル', '西の魔女', '粉ひき村', '金のくつ',
    '山の上の', 'レバーを、ぐっと、引いた', '足場の風が、ぴたりと、やんだ', '空飛ぶ、猿の、兵たち', 'ウエスティア', '風は、全部、わたしのもの', 'おれた、ほうき',
    '空の見回り', '村の風車が、回り出した', '風を、分け合う', C13C_PROMISE_ITEM, C13C_BOOTS_ITEM]) {
    assert.ok(all.includes(w), `台本に「${w}」`);
  }
  // 題の 画面は 都に 着いた 場面
  const s0 = JSON.stringify(c13cScripts(c13cTitleSteps, true).c13c_start_event(ctx(flagsOf(...UP13(C13C_ACT0)))));
  assert.ok(s0.includes('第2章　四つの王国') && s0.includes('第3幕　風の国') && s0.includes(`"${C13C.start}"`));
  // しるしの 数（水の国・食べ物の国・明かりの国〈クリアして いれば〉・風の国）
  const share = (fl) => JSON.stringify(c13cScripts(c13cTitleSteps, true).c13c_share_event(ctx(flagsOf(...fl))));
  assert.ok(share(UP13(C13C.witch)).includes('二つめ'));
  assert.ok(share([...UP13(C13C.witch), C13A.act1]).includes('三つめ') && share([...UP13(C13C.witch), C13B.act2]).includes('三つめ'));
  assert.ok(share([...UP13(C13C.witch), C13A.act1, C13B.act2]).includes('四つめ') && share([...UP13(C13C.witch), C13A.act1, C13B.act2]).includes('四つの国を、全部、めぐったね'));
  // しるしを もう 持って いれば 2つめは わたさない（とちゅうで 切れた 時）
  const S1 = c13cScripts(c13cTitleSteps, true).c13c_share_event(ctx(flagsOf(...UP13(C13C.witch)), { has: (id) => id === C13C_PROMISE_ITEM }));
  assert.ok(!JSON.stringify(S1).includes(`["item","${C13C_PROMISE_ITEM}"`) && JSON.stringify(S1).includes(`"${C13C.act3}"`));
  // 金のくつの うわさは 場面 3（行かなくても 先へ 進める）
  const s3 = JSON.stringify(c13cScripts(c13cTitleSteps, true).c13c_village_event(ctx(flagsOf(...UP13(C13C.king)))));
  assert.ok(s3.includes('金のくつ') && s3.includes('行かなくても') && s3.includes(`"${C13C.village}"`));
  // ヒントは ノクト・スピカは ゲスト（台本の 中で 仲間に 入らない）
  assert.ok(!all.includes('"guest"') && !all.includes('joinParty'), 'スピカは ゲストの まま');
});

// ───── 3 ─────
test('閉じた 幕（PART4_C13C_OPEN）: 第1章 クリアの あとも 何も かわらない・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C13C_ACT0));
  const closed = c13cScripts(c13cTitleSteps, false);
  assert.deepEqual(closed.c13c_start_event(ctx(a)), [], '都に 着いても 始まらない');
  assert.ok(!JSON.stringify(closed.c13c_king(ctx({ ...a, [C13C.start]: true }))).includes(C13C.king));
  assert.deepEqual(closed.c13c_village_event(ctx({ ...a, [C13C.king]: true })), []);
  if (!PART4_C13C_OPEN) {
    assert.equal(C13C_GATE_FLAG, C13C.start, '水の 都の 南西の 門は、閉じて いる 間は だれも 通れない');
    assert.ok(!C13_KINGDOMS.find((k) => k.key === 'c13c').open);
    // 目標の「残り：」に 風の国は 出ない
    assert.ok(!kingdomsObjective(() => false).includes('風の国'));
    assert.ok(!Object.keys(ch13Tables().targets).some((t) => t.includes('風の国')));
    assert.ok(!ch13Tables().progress.some(([, t]) => C13C_OBJ_ALL.includes(t)), '幕の 中の 文も 出ない');
    assert.ok(!kingdomsObjective(hasOf([C13A.act1, C13B.act2])).includes('めぐった！'), '開いた 国が 2つの 間は「ほかの国は、続きは…」');
  }
  // 水の 都の 南西の 門（開く フラグの あとだけ）
  const cap = MAPS[C13C_CAPITAL];
  for (const p of CAPITAL_WEST13C) {
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] && f !== C13C_GATE_FLAG), T.WALL_STONE, `${p.x},${p.y} は ふだん かべ`);
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] || f === C13C_GATE_FLAG), T.STONE_PATH, `${p.x},${p.y} は 門に`);
    const w = cap.warpAt.get(p.y * cap.w + p.x);
    assert.ok(w && !condOk(w.show, () => false) && w.to.map === C13C_MAP.field);
  }
  assert.ok(!condOk(cap.npcById.c13c_west_guard.show, (f) => f !== C13C_GATE_FLAG), '番兵も 開いた あとだけ');
  // 都の 場面 0 の マスは 第1章 クリアから
  const town = MAPS[C13C_MAP.town];
  const tr = town.triggers.find((t) => t.script === 'c13c_start_event');
  assert.ok(tr && !condOk(tr.show, hasOf(UPTO('c12d_share'))) && condOk(tr.show, (f) => !!a[f]));
  // 先回りの わく（より道 2.0 の C）: 風の国の 品と ボス（うわさの フラグが ない 間は 画面に 出ない）
  const c2 = QV_PREP.find((p) => p.id === C13C_PREP);
  assert.ok(c2 && c2.open && c2.fight === C13C_BATTLE.witch && c2.item === C13C_BOOTS_ITEM && c2.found === C13C.village && c2.end === C13C.act3 && c2.name === C13C_BOOTS_QUEST);
  assert.equal(prepsFor(C13C_BATTLE.witch, (id) => id === C13C_BOOTS_ITEM).length, 1, '金のくつで 魔女の 戦いに 効く');
  assert.deepEqual(prepsFor(C13C_BATTLE.witch, () => false), []);
  assert.ok(!qvScreen({ flags: flagsOf(...UPTO(C13C_ACT0)), keyItems: [] }).active.some((x) => x.id === C13C_PREP), 'うわさの 前は 出ない');
  assert.ok(qvScreen({ flags: flagsOf(...UP13(C13C.village)), keyItems: [] }).active.some((x) => x.id === C13C_PREP));
  assert.ok(qvScreen({ flags: flagsOf(...UP13(C13C.village)), keyItems: [C13C_BOOTS_ITEM] }).done.some((x) => x.id === C13C_PREP));
});

// ───── 4 ─────
test('目標: 「四つの王国をめぐろう（残り：…）」に 風の国（開いた 国だけ）・3つ そろうと「四つの王国を、めぐった！」・すすみぐあいから なおせる・行き先と ひとこと', () => {
  const ALL3 = '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）';
  const WIND = '四つの王国をめぐろう（残り：風の国）';
  assert.deepEqual(C13_KINGDOMS.map((k) => [k.n, k.key, k.name, k.start, k.clear]),
    [[1, 'c13a', '食べ物の国', 'c13a_start', 'c13_act1'], [2, 'c13b', '明かりの国', 'c13b_start', 'c13_act2'], [3, 'c13c', '風の国', 'c13c_start', 'c13_act3']]);
  assert.equal(C13_KINGDOM_COUNT, 3);
  assert.equal(kingdomsObjective(() => false, OPEN_LIST), ALL3);
  assert.equal(kingdomsObjective(hasOf([C13A.act1, C13B.act2]), OPEN_LIST), WIND);
  assert.equal(kingdomsObjective(hasOf([C13C.act3]), OPEN_LIST), '四つの王国をめぐろう（残り：食べ物の国・明かりの国）');
  assert.equal(kingdomsObjective(hasOf([C13A.act1, C13B.act2, C13C.act3]), OPEN_LIST), ALL_DONE, '3つ そろった');
  assert.ok(C13_ALL_OBJ.includes('続きはアップデートで！') && C13_ALL_OBJ !== C13_WAIT_OBJ);
  // 前の 文（「ほかの国は、続きは…」）の 人は なおる。3つ そろった 文の 人は そのまま
  const c0 = { objective: C13_WAIT_OBJ, flags: flagsOf(...UPTO(C13C_ACT0), C13A.act1, C13B.act2) };
  assert.ok(kingdomsStaleObjective(c0, OPEN_LIST));
  assert.ok(!kingdomsStaleObjective({ objective: ALL_DONE, flags: flagsOf(...UPTO(C13C_ACT0), C13A.act1, C13B.act2, C13C.act3) }, OPEN_LIST));
  assert.equal(kingdomsStaleObjective({ objective: C13_ALL_OBJ, flags: flagsOf(...UPTO(C13C_ACT0), C13A.act1, C13B.act2, C13C.act3) }, OPEN_LIST), ALL_DONE !== C13_ALL_OBJ, '第4幕が 開くと「めぐった！」の 人も なおる');
  assert.ok(kingdomsStaleObjective({ objective: C13_ALL_OBJ, flags: flagsOf(...UPTO(C13C_ACT0), C13A.act1) }, OPEN_LIST), '3つ そろって いないのに めぐった！の 時も なおす');
  // すすみぐあいから（第2章の 表。国の 中の 文は クリアまで。ほかの 国と まざっても よい）
  const T13 = ch13Tables(OPEN_LIST);
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T13.progress.length - 1; i >= 0; i--) { const [k, t] = T13.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  assert.equal(prog(UPTO(C13C_ACT0)), ALL3);
  for (const f of C13C_LINE.slice(0, -1)) assert.equal(prog(UP13(f)), objective13c(hasOf(UP13(f))), f);
  assert.equal(prog(UP13(C13C.act3)), '四つの王国をめぐろう（残り：食べ物の国・明かりの国）');
  assert.equal(prog([...UP13(C13C.act3), C13A.act1, C13B.act2]), ALL_DONE);
  assert.equal(objective13c(hasOf(UP13(C13C.village))), C13C_OBJ.village);
  // 行き先・ひとこと
  for (const t of [...C13C_OBJ_ALL, ALL3, WIND]) {
    const specs = T13.targets[t];
    assert.ok(specs?.length, `行き先: ${t}`);
    for (const p of specs) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
  }
  for (const t of [...C13C_OBJ_ALL, ALL3, WIND, ALL_DONE]) {
    const talk = T13.talk[t];
    assert.ok(talk, `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
  }
  assert.deepEqual(T13.targets[WIND], CH13C_GO_TARGETS);
  for (const t of C13C_OBJ_ALL) assert.ok(CH13C_OBJECTIVE_TARGETS[t] && CH13C_OBJECTIVE_TALK[t], t);
  for (const t of [ALL3, WIND, ALL_DONE, ...C13C_OBJ_ALL]) assert.ok(!/ {1}/.test(t), t);
});

// ───── 5 ─────
test('どの マップも とける・1マス はばの 曲がりかどが ない（さく・足場・とびらが 開く 前と あと）・場面の マスは よけて 通れない・レバーで 足場の 風が 止まる', () => {
  const Q = Object.values(WQ17_OPEN);
  const starts = (id) => ({
    [C13C_MAP.field]: [FIELD_POS13C.arrive],
    [C13C_MAP.town]: [TOWN_POS13C.arrive],
    [C13C_MAP.village]: [VILLAGE_POS13C.arrive],
    [C13C_MAP.peak]: [PEAK_POS13C.arrive],
    [C13C_MAP.top]: [TOP_POS13C.arrive],
    [C13C_CAPITAL]: [CAPITAL_BACK13C],
  }[id] || [TOWER_POS13C[C13C_TOWER_MAPS.indexOf(id)].arrive]);
  for (const [upto, extra] of [[C13C.start, []], [C13C.village, []], [C13C.village, C13C_LEVERS], [C13C.monkeys, C13C_LEVERS],
    [C13C.act3, [...C13C_LEVERS, C13C_MARK.boots, WQ17.wvaneDone]]]) {
    const has = hasOf([...UP13(upto), ...Q, ...extra, C13C_GATE_FLAG]);
    for (const id of [...C13C_MAP_IDS, C13C_CAPITAL]) {
      const m = MAPS[id];
      const r = reach(m, starts(id), has);
      corners(m, r.ok, `${id} ${upto}`);
      const n = C13C_TOWER_MAPS.indexOf(id);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) {
        const isUp = TOWER_POS13C[n]?.up.some((u) => u.x === w.x && u.y === w.y);
        if (isUp && !has(C13C_PASS_FLAG[n + 1])) continue; // 足場の 風・とびらの 奥
        if (id === C13C_MAP.field && w.to.map === C13C_MAP.tower1 && !has(C13C.village)) continue; // 荒れ野の さくの 奥（場面 3 の あと）
        assert.ok(seenAt(r, m, w), `${id} ${upto}: ${w.x},${w.y} → ${w.to.map}`);
      }
      for (const t of m.triggers.filter((q) => condOk(q.show, has))) assert.ok([...Array(t.w * t.h).keys()].some((i) => r.seen.has((t.y + Math.floor(i / t.w)) * m.w + t.x + (i % t.w))), `${id}: ${t.script}`);
      const talkable = (q) => D4.some(([dx, dy]) => {
        const x = Math.floor(q.x) + dx, y = Math.floor(q.y) + dy;
        return r.seen.has(y * m.w + x) || ([T.COUNTER, T.C13C_THRONE].includes(m.tiles[y * m.w + x]) && r.seen.has((y + dy) * m.w + x + dx));
      });
      for (const q of m.npcs.filter((v) => condOk(v.show, has))) assert.ok(talkable(q) || q.big, `${id} ${upto}: ${q.id} と 話せる`);
      // レバーは 手前から しらべられる
      if (TOWER_POS13C[n]?.lever) assert.ok(nextTo(r, m, TOWER_POS13C[n].lever), `${id}: レバーの となりに 立てる`);
    }
  }
  // 宝箱は どれも いつか 取れる（ぜんぶ 開いた あと）
  const hasAll = hasOf([...UP13(C13C.act3), ...C13C_LEVERS, C13C_GATE_FLAG]);
  for (const id of C13C_MAP_IDS) {
    const m = MAPS[id];
    const n = C13C_TOWER_MAPS.indexOf(id);
    const r = reach(m, [...starts(id), ...(TOWER_POS13C[n] ? [TOWER_POS13C[n].back] : [])], hasAll);
    for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id} は 取れる`);
  }
  // レバー・中ボスの あとで 足場の 風が 止まる・とびらが 開く
  for (const [i, id] of C13C_TOWER_MAPS.entries()) {
    const m = MAPS[id];
    const P = TOWER_POS13C[i];
    const flag = C13C_PASS_FLAG[i + 1];
    for (const g of P.gust) {
      assert.ok(isBlocked(m, g.x, g.y, hasOf(UP13(C13C.village))), `${id}: 足場は 風で わたれない`);
      assert.equal(effectiveTile(m, g.x, g.y, () => false), T.C13C_GUST);
      assert.equal(effectiveTile(m, g.x, g.y, hasOf([...UP13(C13C.village), flag])), T.C13C_BRIDGE, `${id}: 足場の 風が 止まる`);
    }
    for (const d of P.door) {
      assert.ok(isBlocked(m, d.x, d.y, hasOf(UP13(C13C.village))), `${id}: とびらは 閉じて いる`);
      assert.equal(effectiveTile(m, d.x, d.y, hasOf([...UP13(C13C.village), flag])), T.DOOR, `${id}: とびらが 開く`);
    }
    assert.ok(P.gust.length + P.door.length >= 2, `${id}: どの 階も しかけが 1つ`);
    const L = P.lever;
    if (L) {
      assert.equal(effectiveTile(m, L.x, L.y, () => false), T.C13C_LEVER);
      assert.equal(effectiveTile(m, L.x, L.y, hasOf([flag])), T.C13C_LEVER_ON);
      assert.ok(m.actionAt.has(L.y * m.w + L.x));
    }
    // 足場（風が やむ 前）の 先へは 行けない
    const r0 = reach(m, [P.arrive], hasOf(UP13(C13C.village)));
    assert.ok(!P.up.some((u) => seenAt(r0, m, u)), `${id}: しかけの 前は 上へ 行けない`);
  }
  // 荒れ野の さく（場面 3 の あと）
  const field = MAPS[C13C_MAP.field];
  for (const p of FIELD_POS13C.fence) {
    assert.ok(isBlocked(field, p.x, p.y, hasOf(UP13(C13C.king))), 'さくは 閉じて いる');
    assert.ok(!isBlocked(field, p.x, p.y, hasOf(UP13(C13C.village))), 'さくが 開く');
  }
  const r0 = reach(field, [FIELD_POS13C.arrive], hasOf(UP13(C13C.king)));
  assert.ok(!r0.seen.has(FIELD_POS13C.towerBack.y * field.w + FIELD_POS13C.towerBack.x), 'さくが 閉じて いる 間は 塔へ 行けない');
  for (const p of [...FIELD_POS13C.town, ...FIELD_POS13C.village, ...FIELD_POS13C.peak, ...FIELD_POS13C.east]) assert.ok(seenAt(r0, field, p), `道 ${p.x},${p.y}`);
  // 2階: 中ボスの 場面の マスを ふまないと 奥へ 行けない / 塔の 上: ボスの 場面の マスを ふまないと ボスへ 行けない
  for (const [id, P, inner, goal] of [[C13C_MAP.tower2, TOWER_POS13C[1], (x) => x > TOWER_POS13C[1].scene.x + 1, { x: 25, y: 6 }],
    [C13C_MAP.top, TOP_POS13C, (x, y) => y < TOP_POS13C.scene.y, { x: TOP_POS13C.boss.x, y: 5 }]]) {
    const m = MAPS[id];
    const S = P.scene;
    const ok = (x, y) => !isBlocked(m, x, y, () => false) && !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h);
    const seen = new Set([P.arrive.y * m.w + P.arrive.x]);
    const q = [P.arrive];
    while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m.w + x; if (!seen.has(k) && ok(x, y)) { seen.add(k); q.push({ x, y }); } } }
    assert.ok(![...seen].some((k) => inner(k % m.w, Math.floor(k / m.w))), `${id}: 場面の マスを ふまないと 奥へ 行けない`);
    assert.ok(!seen.has(goal.y * m.w + goal.x), `${id}: 奥`);
  }
  // 粉ひき村: 村の 風車（場面 6）・丘の 小さな 風車（お仕事いらい 62）
  const v = MAPS[C13C_MAP.village];
  for (const p of VILLAGE_POS13C.mills) {
    assert.equal(effectiveTile(v, p.x, p.y, () => false), T.C13C_MILL_STOP);
    assert.equal(effectiveTile(v, p.x, p.y, hasOf([C13C.act3])), T.C13C_MILL_TURN);
  }
  const vane = VILLAGE_POS13C.vane;
  assert.ok(effectiveTile(v, vane.x, vane.y, hasOf([C13C.act3])) === T.C13C_MILL_STOP && effectiveTile(v, vane.x, vane.y, hasOf([WQ17.wvaneDone])) === T.C13C_MILL_TURN);
  // 魔物: 入口の まわりは 出ない・町と 村には 出ない
  assert.ok(field.zoneAt(FIELD_POS13C.arrive.x, FIELD_POS13C.arrive.y).startsWith('safe'));
  for (const [n, id] of C13C_TOWER_MAPS.entries()) assert.ok(MAPS[id].zoneAt(TOWER_POS13C[n].arrive.x, TOWER_POS13C[n].arrive.y).startsWith('safe'), id);
  for (const id of [C13C_MAP.town, C13C_MAP.village, C13C_MAP.top]) assert.ok(MAPS[id].zoneAt(5, 5).startsWith('safe'), `${id} に 魔物は 出ない`);
  assert.ok(canStand(MAPS[C13C_CAPITAL], CAPITAL_BACK13C.x + 0.5, CAPITAL_BACK13C.y + 0.5, () => true));
});

// ───── 6 ─────
test('人と 物の 絵が ある', () => {
  const sprites = new Set();
  // 職業クエスト 2.0 の 物（道を ふさぐ 魔物・黒板 など。jq_）は 'mon:' の 絵で よい（下で 絵が あるかを 見る）
  for (const id of [...C13C_MAP_IDS, C13C_CAPITAL]) for (const n of MAPS[id].npcs) if (!/^(jq|qv|c14a)_/.test(n.id)) sprites.add(n.sprite);
  for (const s of ['c13c_king', 'c13c_witch', 'c13c_monkey', 'girl', 'boy', 'palace_guard', 'oldman']) sprites.add(s);
  const generic = new Set(['onsen_granny', 'mayor', 'farmer', 'boy', 'woman', 'girl', 'palace_guard', 'merchant', 'maid', 'sailor', 'guard', 'oldman', 'sage', 'carpenter',
    'miner', 'smith', 'cook', 'priestess', 'peddler', 'night_glint']);
  for (const s of sprites) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  for (const id of Object.keys(MAPS)) for (const n of MAPS[id].npcs) if (/^(jq|qv|c14a)_/.test(n.id) && n.sprite.startsWith('mon:')) assert.ok(MONSTER_ART_JQ(n.sprite.slice(4)), `絵: ${n.sprite}`);
});

// ───── 遊ぶ 手 ─────
async function toTown(bot, o) {
  await place(bot, C13C_MAP.field, FIELD_POS13C.townBack.x, FIELD_POS13C.townBack.y + 2, 'up', o);
  await walkTo(bot, FIELD_POS13C.town[0].x, FIELD_POS13C.town[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.town, '都へ');
}
async function toKing(bot, o) {
  const K = TOWN_POS13C.kingScene;
  await place(bot, C13C_MAP.town, K.x + 2, K.y + 3, 'up', o);
  await stepOn(bot, K.x + 2, K.y + 1, o);
}
async function toVillage(bot, o) {
  await place(bot, C13C_MAP.field, FIELD_POS13C.villageBack.x + 2, FIELD_POS13C.villageBack.y, 'left', o);
  await walkTo(bot, FIELD_POS13C.village[0].x, FIELD_POS13C.village[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.village, '村へ');
}
async function toPeakTop(bot, o) {
  await place(bot, C13C_MAP.field, FIELD_POS13C.peakBack.x, FIELD_POS13C.peakBack.y, 'up', o);
  await walkTo(bot, FIELD_POS13C.peak[0].x, FIELD_POS13C.peak[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.peak, '山道へ');
  await walkTo(bot, PEAK_POS13C.top.x, PEAK_POS13C.top.y, o);
}
async function toTower(bot, o) {
  await place(bot, C13C_MAP.field, FIELD_POS13C.fence[0].x, FIELD_POS13C.fence[0].y + 2, 'up', o);
  await walkTo(bot, FIELD_POS13C.tower[0].x, FIELD_POS13C.tower[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.tower1, '塔の 1階へ');
}
async function climbTower(bot, o) {
  // 1階: レバー → 足場 → 階段
  await touch(bot, TOWER_POS13C[0].lever, 0, o);
  await walkTo(bot, TOWER_POS13C[0].up[0].x, TOWER_POS13C[0].up[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.tower2, '2階へ');
  // 2階: 中ボス → 東の とびら → 階段
  const S = TOWER_POS13C[1].scene;
  await walkTo(bot, S.x, S.y + 5, o);
}
async function climbRest(bot, o) {
  await walkTo(bot, TOWER_POS13C[1].up[0].x, TOWER_POS13C[1].up[0].y, o);
  assert.equal(bot.s.map, C13C_MAP.tower3, '3階へ');
  for (const n of [2, 3]) {
    await touch(bot, TOWER_POS13C[n].lever, 0, o);
    await walkTo(bot, TOWER_POS13C[n].up[0].x, TOWER_POS13C[n].up[0].y, o);
  }
  assert.equal(bot.s.map, C13C_MAP.top, '塔の 上へ');
  await walkTo(bot, TOP_POS13C.scene.x + 6, TOP_POS13C.scene.y + 1, o);
}

// ───── 7 ─────
test('通し（ひとり・金のくつ なし）: 都（題の 画面）→ 王 → 粉ひき村 → たつまきの 塔 1〜4階（レバー・中ボス）→ 塔の 上（ボス）→ 風を わけあう（約束のしるし）', async () => {
  const world = fixedWorld(12601);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  await toTown(bot, o);
  assert.ok(c.flags[C13C.start] && said(bot, '第3幕　風の国') && said(bot, 'うちの村の風車は'), '場面 0・題の 画面');
  assert.equal(c.objective, C13C_OBJ.start);
  // 村に 先に 行っても 場面 3 は まだ
  await toVillage(bot, o);
  assert.ok(!c.flags[C13C.village]);
  await toKing(bot, o);
  assert.ok(c.flags[C13C.king] && said(bot, '西の魔女が、風を、ぬすむ'), '場面 2');
  assert.equal(c.objective, C13C_OBJ.king);
  await toVillage(bot, o);
  assert.ok(c.flags[C13C.village] && said(bot, '金のくつ') && said(bot, 'さくの、かぎを、預かった'), '場面 3');
  assert.equal(c.objective, C13C_OBJ.village);
  assert.ok(subQuests(c).some((q) => q.name === C13C_BOOTS_QUEST), 'クエストの 画面に 金のくつ');
  await toTower(bot, o);
  assert.ok(c.flags[C13C_MARK.inside] && said(bot, 'レバーが、あるな'), 'はじめて 入った');
  await climbTower(bot, o);
  assert.ok(c.flags[C13C_MARK.lever1], '1階の レバー');
  assert.ok(fought.includes(C13C_BATTLE.monkeys) && c.flags[C13C.monkeys] && said(bot, '空飛ぶ、猿の'), '場面 4');
  assert.equal(c.objective, C13C_OBJ.monkeys);
  await climbRest(bot, o);
  assert.ok(c.flags[C13C_MARK.lever3] && c.flags[C13C_MARK.lever4], '3階・4階の レバー');
  assert.ok(fought.includes(C13C_BATTLE.witch) && c.flags[C13C.witch] && said(bot, '空を、飛ぶのが、大好き'), '場面 5');
  assert.ok(c.flags[C13C.act3] && said(bot, '空の見回り') && said(bot, '二つめ'), '場面 6');
  assert.equal(bot.s.map, C13C_MAP.village, 'さいごは 粉ひき村');
  assert.equal(c.objective, kingdomsObjective((f) => !!c.flags[f], OPEN_LIST), '残りの 国');
  assert.ok(c.keyItems.includes(C13C_PROMISE_ITEM), '約束のしるし（風）');
  assert.ok(!c.keyItems.includes(C13C_BOOTS_ITEM), '金のくつは なくても 進める');
  assert.ok(!subQuests(c).some((q) => q.name === C13C_BOOTS_QUEST), 'クリアの あとは クエストの 画面に 出さない');
  // しおり: 第4部 第2章 第3幕（クリア。国の 表が 閉じた 形でも、はじめた 幕は 出る）
  const st = storyPlace(c);
  if (PART4_C13C_OPEN) assert.ok(st.cleared && st.label === '第4部 第2章 第3幕' && st.title === '四つの王国' && st.actTitle === '風の国', `しおり ${st.label}`);
  // クリアの あと: 風車・魔女が 王の 間に・ルーラ
  const has = bot.world.hasFlagFn(bot.s);
  const v = MAPS[C13C_MAP.village];
  const M0 = VILLAGE_POS13C.mills[0];
  assert.equal(effectiveTile(v, M0.x, M0.y, has), T.C13C_MILL_TURN);
  assert.ok(condOk(MAPS[C13C_MAP.town].npcById.c13c_witch_town.show, has) && !condOk(MAPS[C13C_MAP.top].npcById.c13c_west_witch.show, has));
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13C_MAP.town), 'ルーラに ウィンデル');
  assert.ok(ruraCastOk(C13C_MAP.town, TOWN_POS13C.arrive.x + 1, TOWN_POS13C.arrive.y, c.flags));
  await talkTo(bot, C13C_MAP.town, 'c13c_king', 0, o);
  assert.ok(said(bot, '風は、分け合うもの'));
  await talkTo(bot, C13C_MAP.town, 'c13c_witch_town', 0, o);
  assert.ok(said(bot, '空の見回りは、最高だよ'));
  assert.ok(FIXED_ENCOUNTERS[C13C_BATTLE.monkeys] && FIXED_ENCOUNTERS[C13C_BATTLE.witch]);
});

// ───── 8 ─────
test('先回りクエスト「金のくつ」: うわさの 前は 光らない・山の 上の ほこらで 見つける・地図の しるし・1回だけ', async () => {
  const world = fixedWorld(12602);
  const { bot, c } = await act0Player(world, 'ソラ', C13C.king);
  const peak = MAPS[C13C_MAP.peak];
  assert.ok(!condOk(peak.npcById.c13c_boots_glint.show, (f) => !!c.flags[f]), 'うわさの 前は 光らない');
  assert.deepEqual(c13cSubQuests(c, (f) => !!c.flags[f]), []);
  assert.ok(!JSON.stringify(SCRIPTS.c13c_shrine(ctx(c.flags))).includes(C13C_BOOTS_ITEM), 'うわさの 前は ほこらを しらべても 見つからない');
  c.flags[C13C.village] = true;
  // 地図の しるし（山の 上の 光る もの。西の 山道では 登り口）
  assert.ok(questMarks(c, C13C_MAP.peak).some((m) => m.label === C13C_BOOTS_QUEST && m.x === Math.floor(peak.npcById.c13c_boots_glint.x)));
  assert.ok(questMarks(c, C13C_MAP.field).some((m) => m.label === C13C_BOOTS_QUEST && FIELD_POS13C.peak.some((p) => p.x === m.x && p.y === m.y)), '道では 山の 登り口');
  await toPeakTop(bot, {});
  await talkTo(bot, C13C_MAP.peak, 'c13c_boots_glint', 0, {});
  assert.ok(c.keyItems.includes(C13C_BOOTS_ITEM) && c.flags[C13C_MARK.boots] && said(bot, 'これが、金のくつか'), '見つけた');
  assert.ok(!condOk(peak.npcById.c13c_boots_glint.show, (f) => !!c.flags[f]), 'もう 光らない');
  assert.deepEqual(c13cSubQuests(c, (f) => !!c.flags[f]), []);
  assert.deepEqual(SCRIPTS.c13c_boots_glint(ctx(c.flags)), [], '1回だけ');
  assert.ok(!JSON.stringify(SCRIPTS.c13c_shrine(ctx(c.flags))).includes(`["item","${C13C_BOOTS_ITEM}"`), 'ほこらからも 1回だけ');
  await talkTo(bot, C13C_MAP.village, 'c13c_elder', 0, {});
  assert.ok(said(bot, '金のくつを、見つけたかい'));
  // 持った まま 塔へ（ボスの 戦いで B班が 見る）
  const { bot: b2, c: c2 } = await act0Player(world, 'ミナ', C13C.monkeys, 'warrior', [...C13C_LEVERS]);
  b2.s.char.keyItems.push(C13C_BOOTS_ITEM);
  await place(b2, C13C_MAP.top, TOP_POS13C.arrive.x, TOP_POS13C.arrive.y, 'up', {});
  await walkTo(b2, TOP_POS13C.scene.x + 6, TOP_POS13C.scene.y + 1, {});
  assert.ok(c2.flags[C13C.act3] && c2.keyItems.includes(C13C_BOOTS_ITEM), '金のくつ ありでも 勝てる・品は のこる');
});

// ───── 9 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）・とちゅうで 切れても 王の 間で つづき', async () => {
  const world = fixedWorld(12603);
  const { bot, c } = await act0Player(world, 'ソラ', C13C.village, 'warrior', [C13C_MARK.inside, C13C_MARK.lever1]);
  const fought = [];
  let lose = 1;
  const o = { fought, lose: (id) => (id === C13C_BATTLE.witch && lose ? (lose--, true) : false) };
  await place(bot, C13C_MAP.tower2, TOWER_POS13C[1].arrive.x, TOWER_POS13C[1].arrive.y, 'down', o);
  await walkTo(bot, TOWER_POS13C[1].scene.x, TOWER_POS13C[1].scene.y + 5, o);
  assert.ok(c.flags[C13C.monkeys]);
  c.flags[C13C_MARK.lever3] = true; c.flags[C13C_MARK.lever4] = true;
  await place(bot, C13C_MAP.top, TOP_POS13C.arrive.x, TOP_POS13C.arrive.y, 'up', o);
  await walkTo(bot, TOP_POS13C.scene.x + 6, TOP_POS13C.scene.y + 1, o);
  let m0;
  if (BOSS_HINTS[C13C_BATTLE.witch]) {
    assert.ok(!c.flags[C13C.witch]);
    await walkTo(bot, TOP_POS13C.scene.x + 6, TOP_POS13C.scene.y + 1, o);
    m0 = bot.msgs.findIndex((m) => m.t === 'script' && JSON.stringify(m.steps).includes('もう一度いどむ'));
    assert.ok(m0 > 0, 'ノクトの ヒントと もう一度いどむ');
  } else {
    // B班が 入る 前（1だんめ）: 自分で 場面の マスへ もどって もう一度
    assert.ok(!c.flags[C13C.witch], 'はじめは 負けた');
    m0 = bot.msgs.length;
    await place(bot, C13C_MAP.top, TOP_POS13C.scene.x + 6, TOP_POS13C.scene.y + 3, 'up', o);
    await stepOn(bot, TOP_POS13C.scene.x + 6, TOP_POS13C.scene.y + 1, o);
  }
  assert.ok(c.flags[C13C.witch] && c.flags[C13C.act3], '2回めで 勝った');
  assert.ok(!said(bot, 'くるりと、振り返った', m0), '2回めは 短い');
  assert.equal(c.keyItems.filter((k) => k === C13C_PROMISE_ITEM).length, 1);
  // とちゅうで 切れた 時（ボスに 勝った あと）: 王の 間の マスで つづき・しるしは 1つ
  const { bot: b2, c: c2 } = await act0Player(world, 'ハナ', C13C.witch);
  await toKing(b2, {});
  assert.ok(c2.flags[C13C.act3] && c2.keyItems.includes(C13C_PROMISE_ITEM) && b2.s.map === C13C_MAP.village, 'つづきから');
});

// ───── 10 ─────
test('お仕事いらい 62〜64: 気象予報士・料理人・武闘家（酒場の 仲間でも）の 流れ・その 流れの 人が いると 解決・ごほうびは 1回・丘の 風車が 回る', async () => {
  assert.equal(WORK17_QUESTS.length, 3);
  for (const q of WORK17_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK17_QUESTS.map((q) => q.roots[0]), ['kishou', 'cook', 'monk']);
  const ids = FAMILY_QUESTS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length, 'id は かぶらない');
  assert.ok(WORK17_QUESTS.find((q) => q.id === 'wstone').paper.includes('酒場の仲間でも'), '酒場の 仲間でも できる');
  for (const q of WORK17_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  for (const id of WORK17_NPC_IDS) assert.ok([C13C_MAP.town, C13C_MAP.village].some((m) => MAPS[m].npcById[id]), id);
  const plays = {
    wvane: { job: 'kishou', host: [C13C_MAP.village, 'fq_wvane_host'], ans: [0, 1, 2], upto: C13C.start },
    wbread: { job: 'cook', host: [C13C_MAP.village, 'fq_wbread_host'], ans: [0, 2, 0], upto: C13C.act3 },
    wstone: { job: 'monk', host: [C13C_MAP.town, 'fq_wstone_host'], ans: [1, 2, 0], upto: C13C.start },
  };
  for (const q of WORK17_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12640);
    assert.ok(!condOk(MAPS[P.host[0]].npcById[P.host[1]].show, hasOf(UPTO(C13C_ACT0))), `${q.id}: まだ いない`);
    const X = await act0Player(world, 'ミナ', P.upto, 'priest');
    // 職業クエスト 2.0: 前の お仕事いらいは いらい板で 受けて いた とちゅうの セーブで 始める（新しくは 受けられない）
    X.c.flags[`fq_take_${q.id}`] = true;
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(X.c.flags[q.start], `${q.id}: 受けた`);
    await talkTo(X.bot, ...P.host, 0, {});
    assert.ok(!X.c.flags[q.done], `${q.id}: その 流れの 人が いないと とけない`);
    const { bot, c } = await act0Player(world, 'ソラ', P.upto);
    c.flags[`fq_take_${q.id}`] = true;
    c.job = P.job;
    c.jobs[P.job] = { lv: 1, b: 0 };
    await talkTo(bot, ...P.host, 0, {});
    assert.ok(c.flags[q.start]);
    const g0 = c.gold;
    let k = 0;
    const orig = bot.onMsg.bind(bot);
    bot.onMsg = (m) => {
      if (m.t === 'script' && !m.spectator) {
        const last = m.steps[m.steps.length - 1];
        bot.choice = last?.[0] === 'choice' && last[2].length === 3 ? P.ans[k++] : 0;
      }
      orig(m);
    };
    await talkTo(bot, ...P.host, 0, {});
    assert.ok(c.flags[q.done], `${q.id}: とけた`);
    assert.equal(c.gold, g0 + q.reward.gold, `${q.id}: ごほうび`);
    k = 0;
    await talkTo(bot, ...P.host, 0, {});
    assert.equal(c.gold, g0 + q.reward.gold, `${q.id}: ごほうびは 1回`);
    if (q.id === 'wvane') {
      const v = MAPS[C13C_MAP.village];
      const vane = VILLAGE_POS13C.vane;
      assert.equal(effectiveTile(v, vane.x, vane.y, bot.world.hasFlagFn(bot.s)), T.C13C_MILL_TURN, '丘の 小さな 風車が 回る');
    }
  }
});

// ───── 11 ─────
test('ゲストの 上限 143（風の国の B班が 強さを はかる 時に 合わせる）', () => {
  assert.equal(GUEST_MAX_LEVEL, 143);
  assert.equal(C13_GUEST_MAX, GUEST_MAX_LEVEL);
  assert.equal(guestLevelCap({ minLevel: 131, maxLevel: 150 }), 143);
  assert.equal(guestLevelCap({ minLevel: 118, maxLevel: 126 }), 126, '今 いる ゲストは かわらない');
});
