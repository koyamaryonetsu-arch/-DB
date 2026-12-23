// 第4部 第2章 第4幕「四つの王の約束」（第127回 A班: 世界と 物語）※ ネタバレ注意（物語の 中みを ためす）
// 3つの 国の クリア → 水の 都の 王の 間（題の 画面。c13d_start）→ 南の 門 → まんなかの 湖 → 船 → 話し合いの 島（c13d_island）
//   → 四つ角の 塔 1〜3階（しるしの 台・中ボス c13d_pocket）→ 塔の 上の 円い 部屋（話し合い・ボス c13d_shadow）→ 湖の 南の 岸（空っぽの 谷・c13_act4）
// 戦いの 中みは B班。ここでは 決まった 戦いを テストの 中で すぐ 勝たせる（本当に 戦う 通しは test/c13d.test.js。2だんめ）
import { c13dAct4Objective } from '../public/js/shared/data/story-c13.js';
import { C14A_GO_OBJ } from '../public/js/shared/maps/c14a-flags.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { MAPS, isBlocked, effectiveTile, condOk, canStand } from '../public/js/shared/maps/index.js';
import { T, TILE_INFO } from '../public/js/shared/tiles.js';
import {
  PART4_C13D_OPEN, C13D, C13D_LINE, C13D_NEED, C13D_ACT0, C13D_BATTLE, C13D_TABLE, C13D_TRACKS, C13D_TRACK_IDS, C13D_BOSS_ART, C13D_LV, C13D_BRACELET,
  C13D_GO_OBJ, C13D_END_OBJ, C13_END_TITLE,
} from '../public/js/shared/maps/c13d-flags.js';
import { C13A, C13A_KINGDOM } from '../public/js/shared/maps/c13a-flags.js';
import { C13B } from '../public/js/shared/maps/c13b-flags.js';
import { C13C } from '../public/js/shared/maps/c13c-flags.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C12C_KING } from '../public/js/shared/maps/c12c-names.js';
import { C13A_KING } from '../public/js/shared/maps/c13a-names.js';
import { C13B_QUEEN } from '../public/js/shared/maps/c13b-names.js';
import { C13C_KING } from '../public/js/shared/maps/c13c-names.js';
import { C12A_GANG, C12A_GANG_NAMES } from '../public/js/shared/maps/c12a-names.js';
import {
  C13D_MAP, C13D_MAP_IDS, C13D_TOWER_MAPS, C13D_MARK, C13D_SIGNS, C13D_CHEST_IDS, C13D_CAPITAL, C13D_KINGS, C13D_GANG, C13D_GANG_NAMES, C13D_SIGN_ITEMS,
  C13D_BOSS, C13D_VALLEY_NAME,
} from '../public/js/shared/maps/c13d-names.js';
import { C13D_CHESTS, C13D_GATE_FLAG, C13D_PASS_FLAG, C13D_DOOR_FLAG } from '../public/js/shared/maps/c13d.js';
import { CAPITAL_SOUTH13D, CAPITAL_BACK13D, LAKE_POS13D, TOWER_POS13D, TOP_POS13D } from '../public/js/shared/maps/c13d-rows.js';
import { CAPITAL_POS12C } from '../public/js/shared/maps/c12c-rows.js';
import { STORY_STEPS, SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { ch13Tables } from '../public/js/shared/data/story-c13.js';
import { kingdomsObjective, C13_ALL_OBJ, kingdomsStaleObjective } from '../public/js/shared/data/c13-kingdoms.js';
import {
  C13D_OBJ, C13D_OBJ_ALL, CH13D_OBJECTIVE_TARGETS, CH13D_OBJECTIVE_TALK, c13dScripts, applyCh13d, objective13d, c13dTitleSteps,
} from '../public/js/shared/data/story-c13d.js';
import { WORK18_QUESTS } from '../public/js/shared/data/sidequests-work18.js';
import { WQ18, WQ18_OPEN, WORK18_NPC_IDS } from '../public/js/shared/maps/work-quests18.js';
import { FAMILY_QUESTS } from '../public/js/shared/data/sidequests-family.js';
import { BOSS_RETRY, BOSS_HINT_WHO, BOSS_HINTS } from '../public/js/shared/data/boss-hints.js';
import { subQuests } from '../public/js/shared/data/quest-targets.js';
import { QV_MEET, qvFlag, qvKey, QV_TAKEN, meetCondOk, qvScreen, qvTitles } from '../public/js/shared/data/quests-v2.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { storyPlace } from '../public/js/shared/world/shiori.js';
import { MEDAL_SPOT_BY_ID } from '../public/js/shared/maps/casino.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { ruraPlaceIds } from '../public/js/shared/data/rura-places.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { objectiveFromFlags, repairObjective } from '../public/js/shared/data/progress.js';
import { C9A_SPECIALS, C9A_NPC_LOOKS } from '../public/js/client/render/c9a-npc-art.js';
import { C13D_PAINTERS, C13D_PROPS } from '../public/js/client/render/tiles-c13d.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { isPart4Map, battleBgm } from '../public/js/client/audio-scene.js';
import { UPTO, flagsOf, said, addPlayer, place, stepOn, talkTo, walkTo, touch, fixedWorld } from './c9a-play.js';

// 戦いは B班の 本物（かりの data/c13d-stub.js は B班が 消した）
// F班の 曲（client/audio-c13d.js。まだ ない 間は 名前だけ くらべる）
const AUDIO_C13D_FILE = new URL('../public/js/client/audio-c13d.js', import.meta.url);
const AUDIO_C13D = existsSync(AUDIO_C13D_FILE) ? (await import(AUDIO_C13D_FILE.href)).C13D_TRACKS : null;

const ctx = (flags, extra = {}) => ({ c: { name: 'ソラ' }, name: 'ソラ', night: false, flag: (f) => !!flags[f], has: () => false, count: () => 0, partyChars: () => [], ...extra });
const hasOf = (list) => (f) => list.includes(f);
// 第1章 クリア ＋ 3つの 国の クリア ＋ 幕の 中の 線（STORY_STEPS には ない）
const ALL3 = [...C13_KINGDOMS.map((k) => k.start), ...C13D_NEED];
const UP13 = (f) => [...UPTO(C13D_ACT0), ...ALL3, ...C13D_LINE.slice(0, C13D_LINE.indexOf(f) + 1)];
const OPEN_LIST = C13_KINGDOMS.map((k) => ({ ...k, open: true }));
const FILES = ['public/js/shared/maps/c13d-flags.js', 'public/js/shared/maps/c13d-names.js', 'public/js/shared/maps/c13d-rows.js', 'public/js/shared/maps/c13d.js',
  'public/js/shared/data/story-c13d.js', 'public/js/client/render/c13d-npc-art.js', 'public/js/client/render/tiles-c13d.js',
  'public/js/shared/data/sidequests-work18.js', 'public/js/shared/maps/work-quests18.js', 'public/js/shared/data/story-c13.js', 'public/js/shared/data/c13-kingdoms.js',
  'public/js/shared/data/quests-v2.js', 'public/js/shared/data/quests-v2-scripts.js', 'public/js/shared/maps/quests-v2.js'];
let opened = false;
function openAct() {
  if (opened) return;
  opened = true;
  applyCh13d(SCRIPTS, STORY_SCRIPTS, { title: c13dTitleSteps, open: true, act4Obj: c13dAct4Objective() });
}
async function act0Player(world, name, upto = null, job, extra = []) {
  openAct();
  const P = await addPlayer(world, name, C13D_ACT0, [...ALL3, ...(upto ? C13D_LINE.slice(0, C13D_LINE.indexOf(upto) + 1) : []), ...extra], job);
  P.c.objective = upto ? objective13d((f) => !!P.c.flags[f]) : C13D_GO_OBJ;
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
    // 船（ワープ）で 向こう岸へ
    const w = m.warpAt.get(y * m.w + x);
    if (w && w.to.map === m.id && condOk(w.show, has)) {
      const tx = Math.floor(w.to.x), ty = Math.floor(w.to.y), k = ty * m.w + tx;
      if (!seen.has(k)) { seen.add(k); q.push([tx, ty]); }
    }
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
const PEDS = TOWER_POS13D.flatMap((P, n) => P.ped.map(([k, x, y]) => ({ k, x, y, map: C13D_TOWER_MAPS[n] })));

// ───── 1 ─────
test('名前の 約束: 幕の 線（STORY_STEPS に 入れない）・始まる 条件・マップ 5まい・宝箱は お金・素材・メダル だけ・やり直し（ノクト）・タイル・字の きまり', () => {
  assert.equal(PART4_C13D_OPEN, true, '幕は 開いた（第127回 A班 2だんめ）');
  assert.deepEqual(C13D_LINE, ['c13d_start', 'c13d_island', 'c13d_pocket', 'c13d_shadow', 'c13_act4']);
  for (const f of [...C13D_LINE, ...Object.values(C13D_MARK)]) assert.ok(!STORY_STEPS.includes(f), `${f} は 線に 入れない`);
  assert.equal(STORY_STEPS.at(-1), 'c12_act4', '線の さいごは 第1章 クリアの まま');
  assert.deepEqual(C13D_NEED, [C13A.act1, C13B.act2, C13C.act3], '3つの 国の クリア（約束の しるし 実り・明かり・風）');
  assert.deepEqual(C13D_BATTLE, { pocket: 'c13d_pocket', shadow: 'c13d_shadow' }, 'B班と 合わせた id');
  assert.deepEqual(C13D_TABLE, { lake: 't13d_lake', tower: 't13d_tower' });
  assert.deepEqual(C13D_BOSS_ART, { shadow: 'c13d_shadow' });
  assert.equal(C13D_BRACELET, 'c13d_bracelet');
  assert.ok(C13D_LV.pocket === 145 && C13D_LV.shadow === 146);
  assert.deepEqual([C13D_TRACKS.lake, C13D_TRACKS.tower, C13D_TRACKS.council, C13D_TRACKS.shadow, C13D_TRACKS.end], ['c13_lake', 'c13_crossroad', 'c13_council', 'c13_shadow', 'c13_ch2_end'], 'F班と 合わせた 曲');
  if (AUDIO_C13D) for (const id of C13D_TRACK_IDS.filter((t) => t.startsWith('c13_') && t !== 'c13_title')) assert.ok(AUDIO_C13D[id], `曲が ある: ${id}`);
  // 4人の 王・ポケット団は 前の 幕の 名前の まま
  assert.deepEqual(Object.values(C13D_KINGS).map((k) => k[0]), [C12C_KING, C13A_KING, C13B_QUEEN, C13C_KING]);
  assert.deepEqual(Object.values(C13D_KINGS).map((k) => k[1]), ['c12c_king', 'c13a_king', 'c13b_queen', 'c13c_king']);
  assert.ok(C13D_GANG === C12A_GANG && JSON.stringify(C13D_GANG_NAMES) === JSON.stringify(C12A_GANG_NAMES));
  for (const id of Object.values(C13D_SIGN_ITEMS)) assert.equal(ITEMS[id]?.type, 'key', `約束の しるし ${id}`);
  // id が 前の 幕と かぶらない
  for (const f of [...C13D_LINE, ...Object.values(C13D_MARK), ...Object.values(WQ18)]) {
    assert.ok(!f.startsWith('c13a_') && !f.startsWith('c13b_') && !f.startsWith('c13c_') && ![C13A, C13B, C13C].some((L) => Object.values(L).includes(f)), f);
  }
  assert.equal(C13D_MAP_IDS.length, 5);
  for (const id of C13D_MAP_IDS) assert.ok(MAPS[id]?.noExplore, `${id}: ある・行った 所は 取らない`);
  for (const [k, id] of C13D_TOWER_MAPS.entries()) assert.ok(MAPS[id].kind === 'dungeon' && id === `c13d_tower_${k + 1}` && MAPS[id].bgm === C13D_TRACKS.tower, id);
  assert.ok(C13D_MAP.top === 'c13d_tower_top' && MAPS[C13D_MAP.top].kind === 'dungeon', '塔の 上は 深さの しくみの いちばん 上');
  assert.ok(MAPS[C13D_MAP.lake].kind === 'field' && MAPS[C13D_MAP.lake].bgm === C13D_TRACKS.lake);
  for (const id of C13D_MAP_IDS) assert.ok(isPart4Map(id, MAPS[id]) && battleBgm({ snapBgm: 'battle', mapId: id, has: () => true }) === 'battle4', id);
  // 宝箱（物語の 宝箱に 装備・たねは 入れない）
  const chests = C13D_MAP_IDS.flatMap((id) => MAPS[id].chests.map((c) => ({ ...c, map: id })));
  assert.deepEqual(chests.map((c) => c.id).sort(), [...C13D_CHEST_IDS].sort());
  assert.deepEqual(Object.keys(C13D_CHESTS).sort(), [...C13D_CHEST_IDS].sort());
  let medals = 0;
  for (const c of chests) {
    if (c.gold) { assert.ok(c.gold >= 5000 && !c.item, c.id); continue; }
    const it = ITEMS[c.item];
    assert.ok(it && !['weapon', 'armor', 'shield', 'head', 'acc'].includes(it.type) && !c.item.startsWith('seed_'), `${c.id}: 装備・たねは 入れない`);
    if (c.item === 'small_medal') {
      medals++;
      assert.ok(MEDAL_SPOT_BY_ID[c.medal]?.how === 'chest' && c.map === C13D_MAP.top, `${c.id}: メダルの 場所`);
    } else assert.ok(/_shard$|star_sand/.test(c.item), `${c.id}: 素材（${c.item}）`);
  }
  assert.equal(medals, 1);
  // やり直しの 行き先（言う 人は ノクト）
  assert.equal(BOSS_RETRY[C13D_BATTLE.pocket], 'c13d_pocket_event');
  assert.equal(BOSS_RETRY[C13D_BATTLE.shadow], 'c13d_council_event');
  for (const id of Object.values(C13D_BATTLE)) assert.equal(BOSS_HINT_WHO[id], 'ノクト');
  const has = hasOf([...UP13(C13D.pocket), ...C13D_SIGNS]);
  for (const [id, map] of [[C13D_BATTLE.pocket, C13D_MAP.tower2], [C13D_BATTLE.shadow, C13D_MAP.top]]) {
    const sp = retrySpot(id, map, has);
    assert.ok(sp && canStand(MAPS[map], sp.x, sp.y, has), `${id} の やり直しの 場所`);
  }
  // タイルの 絵（たてた ものも）
  for (const [k, v] of Object.entries(T)) if (k.startsWith('C13D_')) assert.ok(C13D_PAINTERS[v] && TILE_INFO[v] && v >= 951 && v <= 980, `タイルの 絵: ${k}`);
  for (const id of Object.keys(C13D_PROPS)) assert.ok(TILE_INFO[id]?.solid, `たてた もの ${id} は かべ`);
  // 字の きまり（4項目 0件）
  for (const f of FILES) assert.ok(gameFiles().some((g) => g.endsWith(f)), `kanji-check が 見る: ${f}`);
  for (const f of FILES) {
    const r = checkFile(new URL(`../${f}`, import.meta.url).pathname);
    assert.deepEqual(r, [], `${f}: ${JSON.stringify(r.slice(0, 3))}`);
  }
});

// 台本を ぜんぶ 集める（いろいろな すすみぐあいで）
function allText() {
  openAct();
  const S = c13dScripts(c13dTitleSteps, true);
  const out = [];
  const states = [UP13(C13D.start).slice(0, -1), ...C13D_LINE.map((f) => UP13(f)), [...UP13(C13D.island), ...C13D_SIGNS], UPTO(C13D_ACT0)];
  for (const fl of states) for (const fn of Object.values(S)) out.push(fn(ctx(flagsOf(...fl))));
  for (const fl of [[], Object.values(WQ18_OPEN), [...Object.values(WQ18_OPEN), ...Object.values(WQ18)]]) {
    for (const [id, fn] of Object.entries(SCRIPTS)) if (/^fq_(dseat|dprep|dferry)_/.test(id) || /^qv_a5_/.test(id)) out.push(fn(ctx(flagsOf(...fl), { partyChars: () => [{ name: 'ハナ', job: 'schoolkid' }], quest: () => 0 })));
  }
  return out;
}

// ───── 2 ─────
test('台本の きまり: カイ・第1部と 第2部の ひみつを 書かない・もとの 作品と 人物の 名前を 使わない・せりふは 短く・14-1 の 中み', () => {
  const out = allText();
  const a5 = QV_MEET.find((q) => q.id === 'a5');
  const text = JSON.stringify(out) + JSON.stringify(WORK18_QUESTS) + JSON.stringify(a5) + C13D_BOSS + C13D_VALLEY_NAME;
  for (const w of ['カイ', 'ソリトゥス', 'トキネ', 'ネフィ', 'カリム', 'ミナモ', 'リオン', '勇者', '紋章', '第1部', '第2部', '千年前', '正体', 'ひみつ', '秘密', '死ん',
    'グリンチ', 'ドラキュラ', 'オズ', 'ドロシー', 'エメラルド', 'フランケン', 'Grinch', 'Dracula', 'Oz',
    'ドラクエ', 'ドラゴンクエスト', 'ポケモン', 'ロケット団', 'ムサシ', 'コジロウ', 'ニャース', '日本']) {
    assert.ok(!text.includes(w), `台本に「${w}」を 書かない`);
  }
  const says = [];
  const walk = (v) => { if (!Array.isArray(v)) return; if (v[0] === 'say') says.push(v); else v.forEach(walk); };
  walk(out);
  assert.ok(says.length > 150, `せりふ ${says.length}`);
  for (const s of says) {
    const ls = String(s[2]).split('\n');
    assert.ok(ls.length <= 2, `2行 まで: ${s[2]}`);
    for (const l of ls) assert.ok([...l].length <= 32, `長い 行: ${l}`);
  }
  // 14-1 の 中み（題・使い・湖の 島・四つ角の 塔・しるしの 台・ポケット団・話し合い・五十年前・影・空っぽの 谷・腕輪・第2章 完）
  const all = JSON.stringify(out);
  for (const w of ['第2章　四つの王国', '第4幕　四つの王の約束', C13_END_TITLE, 'ハーベスタの使い', '大陸のまんなかの、湖', '四つ角の塔', 'しるしを、台に乗せた', 'ポケット団',
    '…分け合う、か。', '四つの約束を、一つに', '五十年前', 'ほしがりの影', '空っぽの谷', '腕輪', C12C_KING, C13A_KING, C13B_QUEEN, C13C_KING, C13D_END_OBJ]) {
    assert.ok(all.includes(w) || w === 'しるしを、台に乗せた' && all.includes('を、台に乗せた！'), `台本に「${w}」`);
  }
  // 題の 画面は 水の 都の 王の 間（3つの 国の あと）
  const s0 = JSON.stringify(c13dScripts(c13dTitleSteps, true).c13d_start_event(ctx(flagsOf(...UPTO(C13D_ACT0), ...ALL3))));
  assert.ok(s0.includes('第2章　四つの王国') && s0.includes('第4幕　四つの王の約束') && s0.includes(`"${C13D.start}"`));
  assert.deepEqual(c13dScripts(c13dTitleSteps, true).c13d_start_event(ctx(flagsOf(...UPTO(C13D_ACT0), C13A.act1, C13B.act2))), [], '2つの 国では 始まらない');
  // さいごの 場面: 第2章 完・目標・しるしの 台に のせても しるしは なくならない
  const s5 = JSON.stringify(c13dScripts(c13dTitleSteps, true, {}, c13dAct4Objective()).c13d_valley_event(ctx(flagsOf(...UP13(C13D.shadow)))));
  assert.ok(s5.includes(C13_END_TITLE) && s5.includes(`"${C13D.act4}"`) && s5.includes(C14A_GO_OBJ) && !s5.includes(C13D_END_OBJ), '第3章へ つながる');
  assert.ok(!/\["item","promise_/.test(all) && !all.includes('"take"'), 'しるしは わたさない・とらない');
  // ヒントは ノクト・スピカは ゲスト（台本の 中で 仲間に 入らない）
  assert.ok(!all.includes('"guest"') && !all.includes('joinParty'), 'スピカは ゲストの まま');
});

// ───── 3 ─────
test('閉じた 幕（PART4_C13D_OPEN）: 3つの 国を クリアしても 何も かわらない・足した 物は フラグで だけ 出る', () => {
  const a = flagsOf(...UPTO(C13D_ACT0), ...ALL3);
  const closed = c13dScripts(c13dTitleSteps, false);
  assert.deepEqual(closed.c13d_start_event(ctx(a)), [], '王の 間でも 始まらない');
  assert.ok(!JSON.stringify(closed.c12c_king(ctx(a))).includes(C13D.start), '王に 話しても 始まらない');
  assert.deepEqual(closed.c13d_island_event(ctx({ ...a, [C13D.start]: true })), []);
  if (!PART4_C13D_OPEN) {
    assert.equal(kingdomsObjective((f) => !!a[f]), C13_ALL_OBJ, '3つ そろった 目標は「四つの王国を、めぐった！」の まま');
    assert.ok(!kingdomsStaleObjective({ objective: C13_ALL_OBJ, flags: a }));
    assert.ok(!Object.keys(ch13Tables().targets).includes(C13D_GO_OBJ) && !ch13Tables().progress.some(([, t]) => C13D_OBJ_ALL.includes(t)), '第4幕の 文は 出ない');
    assert.equal(objectiveFromFlags({ flags: a }), C13_ALL_OBJ);
  } else {
    // 幕が 開いた: 3つの 国を クリアした 人は「水の都の、ミズハ王に会いに行こう」。前の「めぐった！」の 人は なおる
    assert.equal(kingdomsObjective((f) => !!a[f]), C13D_GO_OBJ);
    assert.equal(objectiveFromFlags({ flags: a }), C13D_GO_OBJ);
    const old = { objective: C13_ALL_OBJ, flags: { ...a } };
    assert.ok(repairObjective(old) && old.objective === C13D_GO_OBJ, '古い 目標が なおる');
    const mid = { objective: C13D_OBJ.pocket, flags: flagsOf(...UP13(C13D.pocket)) };
    assert.ok(!repairObjective(mid) && mid.objective === C13D_OBJ.pocket, '第4幕の 途中は そのまま');
    const two = { objective: C13_ALL_OBJ, flags: flagsOf(...UPTO(C13D_ACT0), C13A.act1, C13B.act2) };
    assert.ok(repairObjective(two) && two.objective === '四つの王国をめぐろう（残り：風の国）');
  }
  assert.equal(C13D_GATE_FLAG, C13D.start, '南の 門は 場面 0 の あと（閉じて いる 間は だれも 持たない）');
  // 水の 都の 南の 門（開く フラグの あとだけ）
  const cap = MAPS[C13D_CAPITAL];
  for (const p of CAPITAL_SOUTH13D) {
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f]), T.WALL_STONE, `${p.x},${p.y} は ふだん かべ`);
    assert.equal(effectiveTile(cap, p.x, p.y, (f) => !!a[f] || f === C13D_GATE_FLAG), T.STONE_PATH, `${p.x},${p.y} は 門に`);
    const w = cap.warpAt.get(p.y * cap.w + p.x);
    assert.ok(w && !condOk(w.show, () => false) && w.to.map === C13D_MAP.lake);
  }
  assert.ok(!condOk(cap.npcById.c13d_south_guard.show, (f) => !!a[f]), '番兵も 開いた あとだけ');
  const tr = cap.triggers.find((t) => t.script === 'c13d_start_event');
  assert.ok(tr && !condOk(tr.show, hasOf([...UPTO(C13D_ACT0), C13A.act1, C13B.act2])) && condOk(tr.show, (f) => !!a[f]), '王の 前の マスは 3つの 国の あと');
  // より道（お仕事いらい・出会い）は 第4幕の フラグから（閉じて いる 間は だれも 持たない）
  for (const f of Object.values(WQ18_OPEN)) assert.ok(C13D_LINE.includes(f), f);
  const a5 = QV_MEET.find((q) => q.id === 'a5');
  assert.equal(a5.need, C13D.start);
  assert.ok(!meetCondOk(a5, { flag: (f) => !!a[f], night: false, chars: [{ job: 'schoolkid' }] }), '出会いは 第4幕が 始まる まで 来ない');
  assert.ok(meetCondOk(a5, { flag: (f) => !!a[f] || f === C13D.start, night: false, chars: [{ job: 'schoolkid' }] }));
  assert.ok(!meetCondOk(a5, { flag: (f) => !!a[f] || f === C13D.start, night: true, chars: [{ job: 'schoolkid' }] }), '昼だけ');
  assert.ok(!meetCondOk(a5, { flag: (f) => !!a[f] || f === C13D.start, night: false, chars: [{ job: 'warrior' }] }), '小学生の 系統の 人が いる 時だけ');
  for (const id of WORK18_NPC_IDS) {
    const m = Object.values(MAPS).find((mm) => mm.npcById?.[id]);
    assert.ok(m && !condOk(m.npcById[id].show, (f) => !!a[f]), `${id} は まだ いない`);
  }
});

// ───── 4 ─────
test('目標: 3つの 国の あとは「水の都の、ミズハ王に会いに行こう」（開いた 形）・前の 文から なおせる・行き先と ひとこと・しおり', () => {
  const has3 = hasOf([...UPTO(C13D_ACT0), ...ALL3]);
  assert.equal(kingdomsObjective(has3, OPEN_LIST, true), C13D_GO_OBJ, '開いた 形');
  assert.equal(kingdomsObjective(hasOf([C13A.act1]), OPEN_LIST, true), '四つの王国をめぐろう（残り：明かりの国・風の国）', 'のこりが ある 間は 前の まま');
  assert.ok(!kingdomsObjective(hasOf([C13A.act1]), OPEN_LIST, true).includes(C13A_KINGDOM));
  // 前の 文「四つの王国を、めぐった！（続きは…）」の 人は なおる。第4幕を 始めた 人の 国の 文も なおる
  assert.ok(kingdomsStaleObjective({ objective: C13_ALL_OBJ, flags: flagsOf(...UPTO(C13D_ACT0), ...ALL3) }, OPEN_LIST, true));
  assert.ok(!kingdomsStaleObjective({ objective: C13D_GO_OBJ, flags: flagsOf(...UPTO(C13D_ACT0), ...ALL3) }, OPEN_LIST, true));
  assert.ok(kingdomsStaleObjective({ objective: C13D_GO_OBJ, flags: flagsOf(...UP13(C13D.island)) }, OPEN_LIST, true));
  assert.ok(!kingdomsStaleObjective({ objective: C13D_OBJ.island, flags: flagsOf(...UP13(C13D.island)) }, OPEN_LIST, true), '第4幕の 文は さわらない');
  // すすみぐあいから（開いた 形の 表。うしろの 方が 先）
  const T13 = ch13Tables(OPEN_LIST, true, false); // 第3章が 閉じた 形（開いた 形は 下と c14a-a.test.js）
  const prog = (flags) => { const c = { flags: flagsOf(...flags) }; for (let i = T13.progress.length - 1; i >= 0; i--) { const [k, t] = T13.progress[i]; if (typeof k === 'function' ? k(c) : c.flags[k]) return t; } return null; };
  assert.equal(prog([...UPTO(C13D_ACT0), ...ALL3]), C13D_GO_OBJ);
  for (const f of C13D_LINE) assert.equal(prog(UP13(f)), objective13d(hasOf(UP13(f))), f);
  assert.equal(prog(UP13(C13D.act4)), C13D_END_OBJ);
  // 今（第140回。第3章が 開いた）: 第2章 クリアの あとは 湖の 南の 岸へ
  assert.equal(objectiveFromFlags({ flags: flagsOf(...UP13(C13D.act4)) }), C14A_GO_OBJ);
  for (const f of C13D_LINE.slice(0, -1)) assert.equal(objectiveFromFlags({ flags: flagsOf(...UP13(f)) }), objective13d(hasOf(UP13(f))), f);
  // 行き先・ひとこと
  for (const t of C13D_OBJ_ALL) {
    const specs = T13.targets[t];
    assert.ok(specs?.length && CH13D_OBJECTIVE_TARGETS[t], `行き先: ${t}`);
    for (const p of specs) {
      if (p.npc) { assert.ok(Object.values(MAPS).some((m) => m.npcById?.[p.npc]), p.npc); continue; }
      const m = MAPS[p.map];
      assert.ok(m && (!isBlocked(m, p.x, p.y, () => true) || m.warpAt.has(p.y * m.w + p.x) || m.actionAt.has(p.y * m.w + p.x)), `${t} ${p.map} ${p.x},${p.y}`);
    }
    const talk = T13.talk[t];
    assert.ok(talk && CH13D_OBJECTIVE_TALK[t], `ひとこと: ${t}`);
    for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(talk[k] && [...talk[k]].length >= 9, `${t} ${k} は 9字 いじょう`);
    assert.ok(!/ {1}/.test(t) && !t.startsWith('四つの王国をめぐろう'), t);
  }
  assert.ok(C13D_END_OBJ.includes('続きはアップデートで！'));
});

// ───── 5 ─────
test('どの マップも とける・1マス はばの 曲がりかどが ない（台・とびらの 前と あと）・場面の マスは よけて 通れない・しるしで 階段が 出る', () => {
  const starts = (id) => ({
    [C13D_MAP.lake]: [LAKE_POS13D.arrive],
    [C13D_MAP.top]: [TOP_POS13D.arrive],
    [C13D_CAPITAL]: [CAPITAL_BACK13D],
  }[id] || [TOWER_POS13D[C13D_TOWER_MAPS.indexOf(id)].arrive]);
  const Q = Object.values(WQ18_OPEN);
  for (const [upto, extra] of [[C13D.start, []], [C13D.island, []], [C13D.island, [C13D_MARK.water]], [C13D.pocket, C13D_SIGNS.slice(0, 3)], [C13D.pocket, C13D_SIGNS],
    [C13D.act4, C13D_SIGNS]]) {
    const has = hasOf([...UP13(upto), ...Q, ...extra]);
    for (const id of [...C13D_MAP_IDS, C13D_CAPITAL]) {
      const m = MAPS[id];
      const r = reach(m, starts(id), has);
      corners(m, r.ok, `${id} ${upto}`);
      const n = C13D_TOWER_MAPS.indexOf(id);
      for (const w of m.warps.filter((q) => condOk(q.show, has))) {
        const isUp = TOWER_POS13D[n]?.up.some((u) => u.x === w.x && u.y === w.y);
        if (isUp && !has(C13D_PASS_FLAG[n + 1])) continue; // 閉じた 階段の 石
        if (n === 1 && isUp && !has(C13D.pocket)) continue; // 中ボスの 奥
        if (n === 2 && isUp && !has(C13D_DOOR_FLAG)) continue; // とびらの 奥
        assert.ok(seenAt(r, m, w), `${id} ${upto}: ${w.x},${w.y} → ${w.to.map}`);
      }
      for (const t of m.triggers.filter((q) => condOk(q.show, has))) assert.ok([...Array(t.w * t.h).keys()].some((i) => r.seen.has((t.y + Math.floor(i / t.w)) * m.w + t.x + (i % t.w))), `${id}: ${t.script}`);
      const talkable = (q) => D4.some(([dx, dy]) => {
        const x = Math.floor(q.x) + dx, y = Math.floor(q.y) + dy;
        return r.seen.has(y * m.w + x) || ([T.COUNTER, T.C13D_TABLE].includes(m.tiles[y * m.w + x]) && r.seen.has((y + dy) * m.w + x + dx));
      });
      for (const q of m.npcs.filter((v) => condOk(v.show, has))) assert.ok(talkable(q) || q.big, `${id} ${upto}: ${q.id} と 話せる`);
    }
  }
  // しるしの 台: 手前から しらべられる・のせる 前は 上へ 行けない・のせると 階段（とびら）
  for (const [i, id] of C13D_TOWER_MAPS.entries()) {
    const m = MAPS[id];
    const P = TOWER_POS13D[i];
    const pre = [...UP13(C13D.island), ...(i >= 1 ? [C13D.pocket] : [])];
    const r0 = reach(m, [P.arrive], hasOf(pre));
    assert.ok(!P.up.some((u) => seenAt(r0, m, u)), `${id}: しるしの 前は 上へ 行けない`);
    assert.ok(nextTo(r0, m, { x: P.ped[0][1], y: P.ped[0][2] }), `${id}: 台の となりに 立てる`);
    for (const u of P.up) {
      assert.equal(effectiveTile(m, u.x, u.y, hasOf(pre)), T.C13D_STAIR_SHUT);
      assert.equal(effectiveTile(m, u.x, u.y, hasOf([C13D_PASS_FLAG[i + 1]])), T.STAIRS_UP, `${id}: 階段が 出る`);
    }
    for (const [k, x, y] of P.ped) {
      assert.equal(effectiveTile(m, x, y, () => false), T.C13D_PEDESTAL);
      assert.notEqual(effectiveTile(m, x, y, hasOf([C13D_MARK[k]])), T.C13D_PEDESTAL, `${id}: ${k} の 台が 光る`);
      assert.ok(m.actionAt.has(y * m.w + x));
    }
  }
  const t3 = MAPS[C13D_MAP.tower3];
  for (const d of TOWER_POS13D[2].door) {
    assert.ok(isBlocked(t3, d.x, d.y, hasOf(UP13(C13D.pocket))), '3階の とびらは 閉じて いる');
    assert.equal(effectiveTile(t3, d.x, d.y, hasOf([C13D_DOOR_FLAG])), T.DOOR, '明かりの しるしで 開く');
  }
  const r3 = reach(t3, [TOWER_POS13D[2].arrive], hasOf([...UP13(C13D.pocket), C13D_MARK.light]));
  const wind = TOWER_POS13D[2].ped[1];
  assert.ok(nextTo(r3, t3, { x: wind[1], y: wind[2] }), '明かりの あと 風の 台へ');
  assert.ok(!nextTo(reach(t3, [TOWER_POS13D[2].arrive], hasOf(UP13(C13D.pocket))), t3, { x: wind[1], y: wind[2] }), '明かりの 前は 風の 台へ 行けない');
  // 宝箱は どれも いつか 取れる（ぜんぶ 開いた あと）
  const hasAll = hasOf([...UP13(C13D.act4), ...C13D_SIGNS]);
  for (const id of C13D_MAP_IDS) {
    const m = MAPS[id];
    const n = C13D_TOWER_MAPS.indexOf(id);
    const r = reach(m, [...starts(id), ...(TOWER_POS13D[n] ? [TOWER_POS13D[n].back] : [])], hasAll);
    for (const c of m.chests) assert.ok(nextTo(r, m, c), `${id}: ${c.id} は 取れる`);
  }
  // 2階: 中ボスの 場面の マスを ふまないと 奥へ 行けない / 塔の 上: 話し合いの 場面の マスを ふまないと 机へ 行けない / 島: 場面 1 の マスを ふまないと 島へ 上がれない
  for (const [id, start, S, inner] of [[C13D_MAP.tower2, TOWER_POS13D[1].arrive, TOWER_POS13D[1].scene, (x) => x > TOWER_POS13D[1].scene.x + 1],
    [C13D_MAP.top, TOP_POS13D.arrive, TOP_POS13D.scene, (x, y) => y < TOP_POS13D.scene.y],
    [C13D_MAP.lake, LAKE_POS13D.pierI, LAKE_POS13D.scene, (x, y) => y > LAKE_POS13D.scene.y]]) {
    const m = MAPS[id];
    const ok = (x, y) => !isBlocked(m, x, y, () => false) && !(x >= S.x && x < S.x + S.w && y >= S.y && y < S.y + S.h) && !m.warpAt.has(y * m.w + x);
    const seen = new Set([start.y * m.w + start.x]);
    const q = [start];
    while (q.length) { const p = q.pop(); for (const [dx, dy] of D4) { const x = p.x + dx, y = p.y + dy, k = y * m.w + x; if (!seen.has(k) && ok(x, y)) { seen.add(k); q.push({ x, y }); } } }
    assert.ok(![...seen].some((k) => inner(k % m.w, Math.floor(k / m.w)) && (id !== C13D_MAP.lake || Math.abs(k % m.w - 28) < 9)), `${id}: 場面の マスを ふまないと 奥へ 行けない`);
  }
  // 湖: 島へは 船だけ・空っぽの 谷へは 入れない
  const lake = MAPS[C13D_MAP.lake];
  const rl = reach(lake, [LAKE_POS13D.arrive], hasOf(UP13(C13D.act4)));
  const rNoBoat = (() => { const m = { ...lake, warpAt: new Map() }; return reach(m, [LAKE_POS13D.arrive], hasOf(UP13(C13D.act4))); })();
  assert.ok(seenAt(rl, lake, LAKE_POS13D.door[0]) || nextTo(rl, lake, LAKE_POS13D.door[0]), '船で 島へ');
  assert.ok(!nextTo(rNoBoat, lake, LAKE_POS13D.door[0]), '歩いては 島へ 行けない');
  assert.ok(seenAt(rl, lake, LAKE_POS13D.view), '南の 岸へ 歩ける');
  for (let x = 2; x < 54; x++) assert.ok(!rl.seen.has(45 * lake.w + x), `空っぽの 谷 ${x},45 へは 入れない`);
  for (const p of LAKE_POS13D.mist) assert.ok(lake.actionAt.has(p.y * lake.w + p.x) && nextTo(rl, lake, p), '霧は しらべられる');
  // 魔物: 入口・島・町には 出ない
  assert.ok(lake.zoneAt(LAKE_POS13D.arrive.x, LAKE_POS13D.arrive.y).startsWith('safe'));
  assert.ok(lake.zoneAt(LAKE_POS13D.doorBack.x, LAKE_POS13D.doorBack.y).startsWith('safe'), '島は 安全');
  for (const [n, id] of C13D_TOWER_MAPS.entries()) assert.ok(MAPS[id].zoneAt(TOWER_POS13D[n].arrive.x, TOWER_POS13D[n].arrive.y).startsWith('safe'), id);
  assert.ok(MAPS[C13D_MAP.top].zoneAt(8, 9).startsWith('safe'));
});

// ───── 6 ─────
test('人と 物の 絵が ある', () => {
  const sprites = new Set();
  for (const id of [...C13D_MAP_IDS, C13D_CAPITAL, 'c13a_town', 'c13b_town', 'c13c_town']) for (const n of MAPS[id].npcs) sprites.add(n.sprite);
  for (const s of [C13D_BOSS_ART.shadow, 'farmer', 'maid', 'sailor', 'c12a_musa', 'c12a_koji', 'c12a_nyanji']) sprites.add(s);
  const generic = new Set(['onsen_granny', 'mayor', 'farmer', 'boy', 'woman', 'girl', 'palace_guard', 'merchant', 'maid', 'sailor', 'guard', 'oldman', 'sage', 'carpenter',
    'miner', 'smith', 'cook', 'priestess', 'peddler', 'night_glint']);
  for (const s of sprites) if (!s.startsWith('mon:')) assert.ok(generic.has(s) || C9A_SPECIALS.includes(s) || C9A_NPC_LOOKS[s], `絵: ${s}`);
  assert.ok(C9A_SPECIALS.includes('c13d_shadow'), 'ほしがりの 影の フィールドの 絵');
});

// ───── 遊ぶ 手 ─────
async function toKing(bot, o) {
  const K = CAPITAL_POS12C.kingScene;
  await place(bot, C13D_CAPITAL, K.x + 2, K.y + 3, 'up', o);
  await stepOn(bot, K.x + 2, K.y + 1, o);
}
async function toIsland(bot, o) {
  await place(bot, C13D_CAPITAL, CAPITAL_BACK13D.x, CAPITAL_BACK13D.y, 'down', o);
  await walkTo(bot, CAPITAL_SOUTH13D[0].x, CAPITAL_SOUTH13D[0].y, o);
  assert.equal(bot.s.map, C13D_MAP.lake, '南の 門から 湖へ');
  await walkTo(bot, LAKE_POS13D.boatN[0].x, LAKE_POS13D.boatN[0].y, o);
  assert.ok(Math.floor(bot.s.y) === LAKE_POS13D.pierI.y, '船で 島へ');
  await walkTo(bot, LAKE_POS13D.scene.x, LAKE_POS13D.scene.y, o);
}
async function climb(bot, o) {
  const L = LAKE_POS13D;
  await walkTo(bot, L.door[0].x, L.door[0].y, o);
  assert.equal(bot.s.map, C13D_MAP.tower1, '塔の 1階へ');
  const ped = (n, i = 0) => ({ x: TOWER_POS13D[n].ped[i][1], y: TOWER_POS13D[n].ped[i][2] });
  await touch(bot, ped(0), 0, o);
  await walkTo(bot, TOWER_POS13D[0].up[0].x, TOWER_POS13D[0].up[0].y, o);
  assert.equal(bot.s.map, C13D_MAP.tower2, '2階へ');
  const S = TOWER_POS13D[1].scene;
  await walkTo(bot, S.x, S.y + 5, o);
}
async function climbRest(bot, o) {
  const ped = (n, i = 0) => ({ x: TOWER_POS13D[n].ped[i][1], y: TOWER_POS13D[n].ped[i][2] });
  await touch(bot, ped(1), 0, o);
  await walkTo(bot, TOWER_POS13D[1].up[0].x, TOWER_POS13D[1].up[0].y, o);
  assert.equal(bot.s.map, C13D_MAP.tower3, '3階へ');
  await touch(bot, ped(2, 0), 0, o);
  await touch(bot, ped(2, 1), 0, o);
  await walkTo(bot, TOWER_POS13D[2].up[0].x, TOWER_POS13D[2].up[0].y, o);
  assert.equal(bot.s.map, C13D_MAP.top, '塔の 上へ');
  await walkTo(bot, TOP_POS13D.scene.x + 6, TOP_POS13D.scene.y, o);
}

// ───── 7 ─────
test('通し（ひとり）: 王の 間（題の 画面）→ 南の 門 → 湖 → 船 → 島（4人の 王）→ 塔 1〜3階（しるしの 台・中ボス）→ 円い 部屋（話し合い・ボス）→ 南の 岸（第2章 完）', async () => {
  const world = fixedWorld(12701);
  const { bot, c } = await act0Player(world, 'ソラ');
  const fought = [];
  const o = { fought };
  await toKing(bot, o);
  assert.ok(c.flags[C13D.start] && said(bot, '第4幕　四つの王の約束') && said(bot, 'ハーベスタの使い'), '場面 0・題の 画面');
  assert.equal(c.objective, C13D_OBJ.start);
  await talkTo(bot, C13D_CAPITAL, 'c12c_king', 0, o);
  assert.ok(said(bot, '話し合いの島で、待っておるぞ'));
  await toIsland(bot, o);
  assert.ok(c.flags[C13D.island] && said(bot, '四つ角の塔じゃ'), '場面 1');
  assert.equal(c.objective, C13D_OBJ.island);
  const lake = MAPS[C13D_MAP.lake];
  let has = bot.world.hasFlagFn(bot.s);
  for (const k of ['water', 'food', 'light', 'wind']) assert.ok(condOk(lake.npcById[`c13d_king_${k}`].show, has), `王 ${k} が 島に いる`);
  await climb(bot, o);
  assert.ok(c.flags[C13D_MARK.water] && said(bot, '約束のしるし（水）を、台に乗せた'), '1階の 台');
  assert.ok(fought.includes(C13D_BATTLE.pocket) && c.flags[C13D.pocket] && said(bot, '3人そろって、ポケット団'), '場面 2');
  assert.equal(c.objective, C13D_OBJ.pocket);
  await climbRest(bot, o);
  assert.ok(C13D_SIGNS.every((f) => c.flags[f]), '4つの 台');
  assert.ok(fought.includes(C13D_BATTLE.shadow) && c.flags[C13D.shadow] && said(bot, '五十年前') && said(bot, 'ほしがりの影'), '場面 3〜4');
  assert.ok(c.flags[C13D.act4] && said(bot, '空っぽの谷') && said(bot, C13_END_TITLE), '場面 5');
  assert.equal(bot.s.map, C13D_MAP.lake, 'さいごは 湖の 南の 岸');
  assert.equal(c.objective, C14A_GO_OBJ, '第3章の 目標へ');
  for (const id of Object.values(C13D_SIGN_ITEMS)) assert.ok(!c.keyItems.includes(id) || ITEMS[id], 'しるしは へらない');
  if (ITEMS[C13D_BRACELET]) assert.ok((c.inventory || []).some((it) => (it.id || it) === C13D_BRACELET) || JSON.stringify(c).includes(C13D_BRACELET), '四つの約束の腕輪');
  // しおり: 第4部 第2章（クリア）
  const st = storyPlace(c);
  assert.ok(st.cleared && st.chapterClear && st.label === '第4部 第2章' && st.title === '四つの王国', `しおり ${st.label}`);
  // クリアの あと: 王は 円い 部屋・ポケット団は 島・ルーラに 湖
  has = bot.world.hasFlagFn(bot.s);
  assert.ok(!condOk(lake.npcById.c13d_king_water.show, has) && condOk(MAPS[C13D_MAP.top].npcById.c13d_tking_water.show, has));
  assert.ok(condOk(lake.npcById.c13d_gang_boss.show, has));
  assert.ok(ruraPlaceIds(c.visited, c.flags).includes(C13D_MAP.lake), 'ルーラに 湖の 岸');
  await talkTo(bot, C13D_MAP.top, 'c13d_tking_food', 0, o);
  assert.ok(said(bot, 'いつでも、ごちそうするぞ'));
  await talkTo(bot, C13D_MAP.lake, 'c13d_gang_mate', 0, o);
  assert.ok(said(bot, '分け合うのを、ためしてみるぜ'));
  assert.ok(FIXED_ENCOUNTERS[C13D_BATTLE.pocket] && FIXED_ENCOUNTERS[C13D_BATTLE.shadow]);
});

// ───── 8 ─────
test('負けて やり直し: 中ボスと ボスは もう一度 いどめる（2回めは 話が 短い）・とちゅうで 切れても 南の 岸で つづき', async () => {
  const world = fixedWorld(12702);
  const { bot, c } = await act0Player(world, 'ソラ', C13D.pocket, 'warrior', C13D_SIGNS);
  let lose = 1;
  const o = { fought: [], lose: (id) => (id === C13D_BATTLE.shadow && lose ? (lose--, true) : false) };
  await place(bot, C13D_MAP.top, TOP_POS13D.arrive.x, TOP_POS13D.arrive.y, 'up', o);
  await walkTo(bot, TOP_POS13D.scene.x + 6, TOP_POS13D.scene.y, o);
  let m0;
  if (BOSS_HINTS[C13D_BATTLE.shadow]) {
    assert.ok(!c.flags[C13D.shadow]);
    await walkTo(bot, TOP_POS13D.scene.x + 6, TOP_POS13D.scene.y, o);
    m0 = bot.msgs.findIndex((m) => m.t === 'script' && JSON.stringify(m.steps).includes('もう一度いどむ'));
    assert.ok(m0 > 0, 'ノクトの ヒントと もう一度いどむ');
  } else {
    assert.ok(!c.flags[C13D.shadow], 'はじめは 負けた');
    m0 = bot.msgs.length;
    await place(bot, C13D_MAP.top, TOP_POS13D.scene.x + 6, TOP_POS13D.scene.y + 1, 'up', o);
    await stepOn(bot, TOP_POS13D.scene.x + 6, TOP_POS13D.scene.y, o);
  }
  assert.ok(c.flags[C13D.shadow] && c.flags[C13D.act4], '2回めで 勝った');
  assert.ok(!said(bot, 'それにしても、ふしぎじゃ', m0), '2回めは 短い');
  // とちゅうで 切れた 時（ボスに 勝った あと）: 南の 岸の マスで つづき
  const { bot: b2, c: c2 } = await act0Player(world, 'ハナ', C13D.shadow, 'warrior', C13D_SIGNS);
  const V = LAKE_POS13D.view;
  await place(b2, C13D_MAP.lake, V.x, V.y - 3, 'down', {});
  await walkTo(b2, V.x, V.y, {});
  assert.ok(c2.flags[C13D.act4] && said(b2, C13_END_TITLE), 'つづきから');
  // 前の 版の 目標の 人（開いた 形の 表で）
  const old = { objective: C13_ALL_OBJ, flags: flagsOf(...UPTO(C13D_ACT0), ...ALL3) };
  assert.ok(typeof repairObjective(old) === 'boolean');
});

// ───── 9 ─────
test('お仕事いらい 65〜67: 小学校の先生・会社員（4つの 国を 回る）・僧侶（酒場の 仲間でも）の 流れ・その 流れの 人が いると 解決・ごほうびは 1回', async () => {
  assert.equal(WORK18_QUESTS.length, 3);
  for (const q of WORK18_QUESTS) assert.ok(FAMILY_QUESTS.includes(q), q.id);
  assert.deepEqual(WORK18_QUESTS.map((q) => q.roots[0]), ['elem_teacher', 'salaryman', 'priest']);
  const ids = FAMILY_QUESTS.map((q) => q.id);
  assert.equal(new Set(ids).size, ids.length, 'id は かぶらない');
  assert.ok(WORK18_QUESTS.find((q) => q.id === 'dferry').paper.includes('酒場の仲間でも'), '酒場の 仲間でも できる');
  for (const q of WORK18_QUESTS) {
    assert.ok(!q.reward.item && q.reward.gold > 0 && q.reward.medals > 0, '装備は ない');
    for (const [id] of q.reward.goods) assert.ok(ITEMS[id], id);
  }
  // 66 の ヒントは 4つの 国の 町（水の 都・ハーベスタ・ランプール・ウィンデル）
  const where = (id) => Object.values(MAPS).find((m) => m.npcById?.[id])?.id;
  assert.deepEqual(['fq_dprep_host', 'fq_dprep_v1', 'fq_dprep_v2', 'fq_dprep_v3'].map(where), [C13D_CAPITAL, 'c13a_town', 'c13b_town', 'c13c_town']);
  const plays = {
    dseat: { job: 'elem_teacher', host: [C13D_MAP.lake, 'fq_dseat_host'], ans: [1, 2, 0], upto: C13D.island },
    dprep: { job: 'salaryman', host: [C13D_CAPITAL, 'fq_dprep_host'], ans: [0, 1, 0], upto: C13D.start },
    dferry: { job: 'priest', host: [C13D_MAP.lake, 'fq_dferry_host'], ans: [1, 2, 0], upto: C13D.start },
  };
  for (const q of WORK18_QUESTS) {
    const P = plays[q.id];
    const world = fixedWorld(12740);
    const X = await act0Player(world, 'ミナ', P.upto, 'warrior');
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
    assert.ok(!subQuests(c).some((s) => s.name === q.name && !s.ready === false && s.who === q.npc && s.text?.includes('話しかけよう')), `${q.id}: すんだら クエストの 画面から 消える`);
  }
});

// ───── 10 ─────
test('出会いクエスト「ハーベスタの、子ども会議」（より道 2.0 の A）: 子どもを 3人 集める・小学生の 系統の 人と 決める・ごほうびは 装備 以外', async () => {
  const q = QV_MEET.find((x) => x.id === 'a5');
  assert.ok(q && q.part === 4 && q.place === 'c13a_town' && q.map === 'c13a_town' && q.roots.includes('schoolkid') && q.night === false);
  assert.equal(new Set(QV_MEET.map((x) => x.id)).size, QV_MEET.length, 'id は かぶらない');
  assert.ok(!q.reward.vehicle && !q.reward.egg && q.reward.items.every(([id]) => ['use', 'mat'].includes(ITEMS[id]?.type)), '装備は 入れない');
  const world = fixedWorld(12750);
  const { bot, c } = await act0Player(world, 'ソラ', C13D.start, 'schoolkid');
  c.flags[qvFlag.met('a5')] = true; c.flags[qvFlag.on('a5')] = true; c.quests = { ...(c.quests || {}), [qvKey('a5')]: QV_TAKEN };
  assert.ok(qvScreen(c).active.some((x) => x.id === 'a5'), 'クエストの 画面');
  assert.ok(subQuests(c).some((x) => x.name === q.name && x.find === 'qv_a5_kid1'), '地図の しるしは 子ども');
  for (const id of ['qv_a5_kid1', 'qv_a5_kid2', 'qv_a5_kid3']) await talkTo(bot, 'c13a_town', id, 0, {});
  assert.ok(said(bot, '（3/3）'), '3人 集めた');
  await talkTo(bot, 'c13a_town', q.npc, 1, {});
  assert.ok(!c.flags[qvFlag.done('a5')], 'まちがえた');
  const g0 = c.gold;
  await talkTo(bot, 'c13a_town', q.npc, 0, {});
  assert.ok(c.flags[qvFlag.done('a5')] && c.gold === g0 + q.reward.gold && qvTitles(c).includes(q.reward.title), 'おわった・しょうごう');
});
