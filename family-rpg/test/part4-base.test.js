// 第120回 Z班: 第4部の 下じき（docs/plan-part4.md の 5・6。物語は まだ 進まない）
// 名前の 約束・幕が 開くまで（PART4_C12A_OPEN が false）は 何も かわらない・開いた 時の 目標の 文・しおりの「第4部 第1章」・
// 店の ランク 17・ゲストの 上限 129・第4部の 曲の わく・地方 7 の 魔物の わく・tools/sim-ch12.mjs
// 第4部 第1章 第1幕 B班: 戦いと 魔物の データ（下の 2つの テストで 見る）
import { PART4_C14A_OPEN } from '../public/js/shared/maps/c14a-flags.js'; // 第141回: 幕が 開くまで 一覧に 出ない
import { C14A_SHOP_ADD, C14A_SHOP_TOOLS } from '../public/js/shared/data/items-c14a.js';
import { C14B_SHOP_ADD } from '../public/js/shared/data/items-c14b.js';
import { MONSTERS_C12A, C12A_MINIONS } from '../public/js/shared/data/monsters-c12a.js';
// 第4部 第1章 第2幕 B班（ふつうの 魔物 6・ヌルリと ニュルリ・ウズーラと 首飾り）
import { MONSTERS_C12B, C12B_MINIONS } from '../public/js/shared/data/monsters-c12b.js';
// 第4部 第1章 第3幕 B班（ふつうの 魔物 6・バブルボーイ・ワイダムマシン）
import { MONSTERS_C12C, C12C_MINIONS } from '../public/js/shared/data/monsters-c12c.js';
// 第4部 第1章 第4幕 B班（ふつうの 魔物 6・ポケットロボ・ガブリュウ）
import { MONSTERS_C12D, C12D_MINIONS } from '../public/js/shared/data/monsters-c12d.js';
// 第4部 第2章 第1幕 B班（ふつうの 魔物 6・つまみぐい 3きょうだい・みどりの グリンチョ）
import { MONSTERS_C13A, C13A_MINIONS } from '../public/js/shared/data/monsters-c13a.js';
// 第4部 第2章 第2幕 B班（ふつうの 魔物 6・城の門番 フランケボルト・夜の伯爵 ドラキュロン）
import { MONSTERS_C13B, C13B_MINIONS } from '../public/js/shared/data/monsters-c13b.js';
// 第4部 第2章 第3幕 B班（ふつうの 魔物 6・空飛ぶ猿の兵たち・西の魔女 ウエスティア）
import { MONSTERS_C13C, C13C_MINIONS } from '../public/js/shared/data/monsters-c13c.js';
// 第4部 第2章 第4幕 B班（ふつうの 魔物 6・ポケット団 さいごの 挑戦・ほしがりの影）
import { MONSTERS_C13D, C13D_MINIONS } from '../public/js/shared/data/monsters-c13d.js';
import { MONSTERS_C14A, C14A_MINIONS } from '../public/js/shared/data/monsters-c14a.js';
import { MONSTERS_C14B, C14B_MINIONS } from '../public/js/shared/data/monsters-c14b.js';
import { PART4_C14B_OPEN } from '../public/js/shared/maps/c14b-flags.js';
import { MONSTERS_C14C, C14C_MINIONS } from '../public/js/shared/data/monsters-c14c.js';
import { MONSTERS_C14D, C14D_MINIONS } from '../public/js/shared/data/monsters-c14d.js';
import { PART4_C14D_OPEN } from '../public/js/shared/maps/c14d-flags.js'; // 第148回: 第4幕（開くまで 一覧に 出ない）
import { PART4_C14C_OPEN } from '../public/js/shared/maps/c14c-flags.js'; // 第147回: 第3幕（開くまで 一覧に 出ない）
import { PART5_C15D_OPEN } from '../public/js/shared/maps/c15d-flags.js';
import { PART5_C16D_OPEN } from '../public/js/shared/maps/c16d-flags.js';
import { PART5_C17A_OPEN } from '../public/js/shared/maps/c17a-flags.js';
import { PART6_C18A_OPEN } from '../public/js/shared/maps/c18a-flags.js'; // 第173回
import { PART6_C18B_OPEN } from '../public/js/shared/maps/c18b-flags.js';
import { PART6_C18C_OPEN } from '../public/js/shared/maps/c18c-flags.js';
import { PART6_C18D_OPEN } from '../public/js/shared/maps/c18d-flags.js';
import { PART6_C19A_OPEN } from '../public/js/shared/maps/c19a-flags.js';
import { PART6_C19B_OPEN } from '../public/js/shared/maps/c19b-flags.js';
import { PART5_C17C_OPEN } from '../public/js/shared/maps/c17c-flags.js';
import { PART5_C15A_OPEN } from '../public/js/shared/maps/c15a-flags.js';
import { PART5_C16A_OPEN } from '../public/js/shared/maps/c16a-flags.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PART4_C12A_OPEN, C12A_ACT0, C12A, C12A_LINE, C12A_PARTS, C12A_POCKET, PART4_TITLE, C12_CHAPTER_TITLE, C12A_ACT_TITLE,
  C12A_PORT, C12A_GAMON, C12A_REGION, C12A_MON_PREFIX, C12A_SHOP_OPEN, C12A_SHOP_RANK, C12A_TRACKS, C12A_TRACK_IDS,
} from '../public/js/shared/maps/c12a-flags.js';
import { C12B_LINE } from '../public/js/shared/maps/c12b-flags.js';
import { C12C_LINE } from '../public/js/shared/maps/c12c-flags.js';
import { C12D_LINE } from '../public/js/shared/maps/c12d-flags.js';
import {
  CH12_STEPS, C12_TITLE, c12aTitleSteps, PART3_END_OBJ, C12_OBJ, part3ClearObjective, isPart3EndOld, C12_START_TALK, C12_START_TARGETS,
  ch12Tables, CH12_PROGRESS, CH12_OBJECTIVE_TARGETS, CH12_OBJECTIVE_TALK, applyCh12,
} from '../public/js/shared/data/story-c12.js';
import { C11D_OBJ, c11dScripts } from '../public/js/shared/data/story-c11d.js';
import { CH11_PROGRESS, CH11_OBJECTIVE_TARGETS, CH11_OBJECTIVE_TALK } from '../public/js/shared/data/story-c11.js';
import { C11D } from '../public/js/shared/maps/c11d-flags.js';
import { STORY_STEPS, SCRIPTS } from '../public/js/shared/data/story.js';
import { objectiveFromFlags, KNOWN_OBJECTIVES, repairObjective } from '../public/js/shared/data/progress.js';
import { OBJECTIVE_TARGETS } from '../public/js/shared/data/quest-targets.js';
import { OBJECTIVE_TALK, objectiveChapter } from '../public/js/shared/data/party-talk.js';
import { CHAPTERS, storyPlace, storyNext, chapterLabel, partOfChapter, shioriOf } from '../public/js/shared/world/shiori.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { ITEMS, RANK_MAX, EQUIP_RANKS } from '../public/js/shared/data/items.js';
import { SHOP_RANK_TOP, STORY_SHOP_RANK_OPEN, SHOP_RANK_K, equipRankOfShop, storyShopRank } from '../public/js/shared/data/shop-rank.js';
import { COPY_RANKS, shopRankNow, copyRankFor, copyIdFor, makeCopyItem, copyId } from '../public/js/shared/data/gacha-copy.js';
import { RECIPE_OPEN, recipeOpen } from '../public/js/shared/data/forge.js';
import { SHOPS, shopItems, GUESTS } from '../public/js/shared/data/shops.js';
import { gachaPool } from '../public/js/shared/data/gacha-r88.js';
import { GUEST_MAX_LEVEL, guestLevelCap } from '../public/js/shared/guest-rule.js';
import { isPart2Map, isPart3Map, isPart4Map, isPart4Track, battleBgm, PART4_PREFIX, PART4_BATTLE, PART3_BATTLE } from '../public/js/client/audio-scene.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { regionOf, regionRareList, REGION_NAMES } from '../public/js/shared/data/rare-loot.js';
import { BANDS, ALL_BANDS, PART4_C1_TABLES, PART4_C2_TABLES } from '../tools/gen-monster-ranks.mjs';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { canEquip } from '../public/js/shared/stats.js';

const UPTO = (f) => STORY_STEPS.slice(0, STORY_STEPS.indexOf(f) + 1);
const flagsOf = (...l) => Object.fromEntries(l.map((k) => [k, true]));
const P3_END = '第3部　クリア！　おめでとう！（星の橋で、空と地上を行き来できるよ）';
const NEW_OBJ = 'カモメ港へ行こう（流れついた手紙が届いた）';

// ───────────── 名前の 約束 ─────────────
test('名前の 約束: 幕は 開いた（第120回 A班）・一本の 線は c11_act4 の すぐ 後ろ・題・カモメ港', () => {
  assert.equal(PART4_C12A_OPEN, true, 'A班が まとめて 開けた');
  assert.equal(C12A_ACT0, 'c11_act4');
  assert.deepEqual(C12A_LINE, ['c12a_start', 'c12a_letter', 'c12a_orca', 'c12a_parts', 'c12a_octo', 'c12_act1']);
  // 第121回 A班: 第2幕の 線（maps/c12b-flags.js の C12B_LINE）が 第1幕の うしろに
  // 第122回 A班: 第3幕の 線（maps/c12c-flags.js の C12C_LINE）が 第2幕の うしろに
  // 第123回 A班: 第4幕の 線（maps/c12d-flags.js の C12D_LINE）が 第3幕の うしろに
  assert.deepEqual(CH12_STEPS, [...C12A_LINE, ...C12B_LINE, ...C12C_LINE, ...C12D_LINE]);
  const i = STORY_STEPS.indexOf(C12A_ACT0);
  assert.deepEqual(STORY_STEPS.slice(i + 1), [...C12A_LINE, ...C12B_LINE, ...C12C_LINE, ...C12D_LINE], 'c11_act4 の すぐ 後ろが 第4部で、それで 終わり');
  assert.equal(new Set(STORY_STEPS).size, STORY_STEPS.length);
  // 材料・中ボスは 線に 入れない
  for (const f of [...Object.values(C12A_PARTS), C12A_POCKET]) assert.ok(!STORY_STEPS.includes(f) && f.startsWith('c12a_'), f);
  assert.equal(C12A.act1, 'c12_act1');
  // 題（6-1 の 場面 0）
  assert.equal(PART4_TITLE, 'まだ見ぬ大陸 ― 四つの王国');
  assert.deepEqual(C12_TITLE, { part: '第4部　まだ見ぬ大陸 ― 四つの王国', chapter: '第1章　海の向こうへ', act: '第1幕　流れついた手紙' });
  assert.deepEqual(c12aTitleSteps(), [['chapter', C12_TITLE.part, C12_TITLE.chapter], ['chapter', C12_TITLE.chapter, C12_TITLE.act]]);
  assert.equal(C12_CHAPTER_TITLE, '海の向こうへ');
  assert.equal(C12A_ACT_TITLE, '流れついた手紙');
  // カモメ港（港長ガモン）は 風の海の マップの 中
  assert.ok(MAPS[C12A_PORT]?.npcs.some((n) => n.id === C12A_GAMON), '港長ガモン');
  assert.equal(C12A_REGION, 7);
  assert.equal(C12A_MON_PREFIX, 'c12a_');
});

// ───────────── 幕が 開いた（第120回 A班。前は「開く まで 何も かわらない」を 見て いた）─────────────
test('幕が 開いた: 第3部を クリアした セーブの 目標は「カモメ港へ」に なおる・しおり・台本・マップ・前の 文は 知らない 文', () => {
  assert.equal(PART3_END_OBJ, P3_END);
  assert.equal(C11D_OBJ.act4, P3_END);
  assert.equal(part3ClearObjective(), NEW_OBJ);
  const flags = flagsOf(...UPTO(C11D.act4));
  assert.equal(objectiveFromFlags({ flags }), NEW_OBJ);
  assert.ok(!KNOWN_OBJECTIVES.has(P3_END), '前の 文は もう 出ない');
  assert.ok(KNOWN_OBJECTIVES.has(NEW_OBJ));
  const c = { flags, objective: P3_END };
  assert.equal(repairObjective(c), true, 'ログインで なおす');
  assert.equal(c.objective, NEW_OBJ);
  // 表に 第4部の 文・第3部の 表から 前の 文は ぬけた
  assert.deepEqual(CH12_PROGRESS[0], [C12A_ACT0, NEW_OBJ]);
  assert.ok(CH12_OBJECTIVE_TARGETS[NEW_OBJ] && CH12_OBJECTIVE_TALK[NEW_OBJ]);
  assert.ok(!CH11_PROGRESS.some(([, t]) => t === P3_END) && !CH11_OBJECTIVE_TARGETS[P3_END] && !CH11_OBJECTIVE_TALK[P3_END]);
  assert.ok(OBJECTIVE_TARGETS[NEW_OBJ] && OBJECTIVE_TALK[NEW_OBJ]);
  // しおりは 第4部が 始まる（c12a_start）まで「第3部（クリア！）」・行き先は カモメ港
  const st = storyPlace(c);
  assert.equal(st.label, '第3部');
  assert.equal(st.partClear, true);
  assert.equal(storyNext(c).objective, NEW_OBJ);
  assert.equal(storyPlace({ flags: flagsOf(...UPTO('c12a_start')) }).label, '第4部 第1章 第1幕');
  // 第3部の さいごの 場面（E4）の 目標も 新しい 文
  const e4 = JSON.stringify(SCRIPTS.c11d_end_event({ flag: (f) => [C11D.queen, C11D.lamp, C11D.bridge].includes(f), has: () => false, count: () => 0, name: 'ソラ' }));
  assert.ok(e4.includes(`["objective","${NEW_OBJ}"]`), 'E4 の 目標');
  // 星見の丘の 場面・港長ガモンの 場面が 始まる
  const x4 = { flag: (f) => !!flags[f], has: () => false, count: () => 0, name: 'ソラ', c: {} };
  assert.ok(JSON.stringify(SCRIPTS.c12a_start_event(x4)).includes('"c12a_start"'), '星見の丘の 場面');
  assert.ok(JSON.stringify(SCRIPTS.harbor_master(x4)).includes('"c12a_letter"'), '港長ガモンの 場面');
  assert.deepEqual(Object.keys(MAPS).filter((k) => isPart4Map(k)).sort(), ['c12a_forest', 'c12a_house', 'c12a_isle', 'c12a_ship_b1', 'c12a_ship_b2', 'c12a_ship_b3', 'c12a_ship_b4',
    // 第121回 A班: 第2幕の マップ
    'c12b_light', 'c12b_reef', 'c12b_sea', 'c12b_shell_b1', 'c12b_shell_b2', 'c12b_shell_b3', 'c12b_shell_b4', 'c12b_shell_b5', 'c12b_town',
    // 第122回 A班: 第3幕の マップ
    'c12c_capital', 'c12c_dam_b1', 'c12c_dam_b2', 'c12c_dam_b3', 'c12c_dam_b4', 'c12c_dam_b5', 'c12c_field', 'c12c_village',
    // 第123回 A班: 第4幕の マップ
    'c12d_lake', 'c12d_mt_1', 'c12d_mt_2', 'c12d_mt_3', 'c12d_mt_4', 'c12d_oldroom',
    // 第124回 A班: 第2章 第1幕の マップ
    'c13a_cave', 'c13a_road', 'c13a_store_b1', 'c13a_store_b2', 'c13a_store_b3', 'c13a_town', 'c13a_village',
    // 第125回 A班: 第2章 第2幕の マップ
    'c13b_castle_1', 'c13b_castle_2', 'c13b_castle_3', 'c13b_castle_4', 'c13b_castle_top', 'c13b_cliff', 'c13b_field', 'c13b_town', 'c13b_village',
    // 第126回 A班: 第2章 第3幕の マップ
    'c13c_field', 'c13c_peak', 'c13c_tower_1', 'c13c_tower_2', 'c13c_tower_3', 'c13c_tower_4', 'c13c_tower_top', 'c13c_town', 'c13c_village',
    // 第127回 A班: 第2章 第4幕の マップ
    'c13d_lake', 'c13d_tower_1', 'c13d_tower_2', 'c13d_tower_3', 'c13d_tower_top',
    // 第140回 A班: 第3章 第1幕の マップ
    'c14a_road', 'c14a_store_1', 'c14a_store_2', 'c14a_store_3', 'c14a_town',
    // 第146回 A班: 第3章 第2幕の マップ（幕が 閉じて いる 間は 入れない）
    'c14b_foot', 'c14b_house_1', 'c14b_house_2', 'c14b_stalk_1', 'c14b_stalk_2', 'c14b_town',
    'c14d_deep_1', 'c14d_deep_2', // 第148回: 第3章 第4幕の 谷の いちばん 下（閉じて いる 間は だれも 行けない）
    'c14c_bread', 'c14c_lamp', 'c14c_water', 'c14c_wind'].sort()); // 第147回: 第3章 第3幕の 4つの 道（幕が 閉じて いる 間は だれも 行けない）
  assert.deepEqual(Object.keys(FIXED_ENCOUNTERS).filter((k) => /^c1[234]/.test(k)), ['c12a_elder', 'c12a_pocket', 'c12a_octopus', 'c12b_eels', 'c12b_uzura', 'c12c_bubble', 'c12c_waidam', 'c12d_pocket', 'c12d_gabryu',
    // 第4部 第2章 第1幕 B班
    'c13a_snack', 'c13a_grincho',
    // 第4部 第2章 第2幕 B班
    'c13b_franken', 'c13b_dracul',
    // 第4部 第2章 第3幕 B班
    'c13c_monkeys', 'c13c_witch',
    // 第4部 第2章 第4幕 B班
    'c13d_pocket', 'c13d_shadow',
    // 第4部 第3章 第1幕 B班
    'c14a_bigrat', 'c14a_piper',
    // 第4部 第3章 第1幕 A班: おみやげ集めの 風の国
    'c14a_gift_wind', 'c14b_fair_barrel',
    // 第4部 第3章 第2幕 B班（幕は 閉じて いても、決まった 戦いの 表には ある）
    'c14b_goose', 'c14b_giant',
    // 第4部 第3章 第3幕 B班
    'c14c_hw', 'c14c_hb', 'c14c_hl', 'c14c_hf',
    // 第4部 第3章 第4幕 B班
    'c14d_big']);
  assert.deepEqual(Object.keys(MONSTERS).filter((k) => /^c1[234]/.test(k)), [...Object.keys(MONSTERS_C12A), ...Object.keys(MONSTERS_C12B), ...Object.keys(MONSTERS_C12C), ...Object.keys(MONSTERS_C12D), ...Object.keys(MONSTERS_C13A), ...Object.keys(MONSTERS_C13B), ...Object.keys(MONSTERS_C13C), ...Object.keys(MONSTERS_C13D), ...(PART4_C14A_OPEN ? Object.keys(MONSTERS_C14A) : []), ...(PART4_C14B_OPEN ? Object.keys(MONSTERS_C14B) : []), ...(PART4_C14C_OPEN ? Object.keys(MONSTERS_C14C) : []), ...(PART4_C14D_OPEN ? Object.keys(MONSTERS_C14D) : [])]);
  // 第3部の 間の 人は かわらない
  assert.equal(objectiveFromFlags({ flags: flagsOf(...UPTO(C11D.queen)) }), C11D_OBJ.end);
});

test('開いた 時（PART4_C12A_OPEN を true に した 時）の 目標の 文・行き先・ひとこと・前の 文は なおる', () => {
  assert.equal(C12_OBJ.start, NEW_OBJ);
  assert.equal(part3ClearObjective(true), NEW_OBJ);
  assert.equal(part3ClearObjective(false), P3_END);
  assert.ok(!/アップデート/.test(NEW_OBJ));
  const t = ch12Tables(true);
  assert.deepEqual(t.progress[0], ['c11_act4', NEW_OBJ]);
  assert.ok(t.progress.length > 1, '第1幕の すすみぐあい（A班）も まざる');
  assert.deepEqual(t.targets[NEW_OBJ], [{ npc: 'harbor_master' }]);
  assert.deepEqual(C12_START_TARGETS, [{ npc: 'harbor_master' }]);
  for (const k of ['self', 'bold', 'kind', 'kid']) assert.ok(C12_START_TALK[k] && C12_START_TALK[k].includes('カモメ港'), k);
  assert.deepEqual(t.talk[NEW_OBJ], C12_START_TALK);
  // 前の 文は 表から ぬく（story-c11.js）→ 知らない 文に なり、すすみぐあいから なおる
  assert.equal(isPart3EndOld(P3_END, true), true);
  assert.equal(isPart3EndOld(P3_END, false), false);
  assert.equal(isPart3EndOld(NEW_OBJ, true), false);
  const progress = [...CH11_PROGRESS.filter(([, x]) => !isPart3EndOld(x, true)), ...t.progress];
  const flags = flagsOf(...UPTO(C11D.act4));
  const last = [...progress].reverse().find(([f]) => flags[f]);
  assert.equal(last[1], NEW_OBJ, 'c11_act4 の 目標は 新しい 文');
  assert.ok(!progress.some(([, x]) => x === P3_END));
  // E4 の さいごの 目標も 新しい 文（story-c11.js が act4Obj で わたす）
  const ctx = { flag: (f) => [C11D.queen, C11D.lamp, C11D.bridge].includes(f), has: () => false, count: () => 0, name: 'ソラ' };
  try {
    const s1 = JSON.stringify(c11dScripts(() => [], true, {}, NEW_OBJ).c11d_end_event(ctx));
    assert.ok(s1.includes(`["objective","${NEW_OBJ}"]`) && !s1.includes(P3_END));
  } finally {
    c11dScripts(() => [], true, {}, part3ClearObjective()); // もとに もどす
  }
  // かくし要素の ヒントの 章（第4部も 第5章 あつかい）は 表に ある 文だけ
  assert.equal(objectiveChapter(NEW_OBJ), 5, '第4部も 第5章 あつかい（表に 入った）');
});

// ───────────── しおり ─────────────
test('しおり: 第4部は「第4部 第1章」（中の 番号は 12〜14）。かりに c12a_start を 立てた 時・第1〜3部は 変わらない', () => {
  assert.deepEqual([0, 1, 8, 9, 11, 12, 13, 14].map(chapterLabel), ['序章', '第1章', '第8章', '第1章', '第3章', '第1章', '第2章', '第3章']);
  assert.deepEqual([8, 9, 11, 12, 13, 14].map(partOfChapter), [2, 3, 3, 4, 4, 4]);
  const ch12 = CHAPTERS.find((C) => C.n === 12);
  assert.deepEqual({ part: ch12.part, start: ch12.start, title: ch12.title }, { part: 4, start: 'c12a_start', title: '海の向こうへ' });
  // 第121回 A班: 第2幕「大うずの帯」（カモメ港の さん橋で 船出して 題の 画面を 見た あと）
  assert.deepEqual(ch12.acts, [{ n: 1, start: 'c12a_start', title: '流れついた手紙', seen: 'c12a_start', clear: 'c12_act1' },
    { n: 2, start: 'c12b_start', title: '大うずの帯', seen: 'c12b_start', clear: 'c12_act2' },
    // 第122回 A班: 第3幕
    { n: 3, start: 'c12c_start', title: '水をためる国', seen: 'c12c_start', clear: 'c12_act3' },
    // 第123回 A班: 第4幕（第1章の さいごの 幕。クリアで「第4部 第1章」の クリア）
    { n: 4, start: 'c12d_start', title: 'みなもとの約束', seen: 'c12d_start', clear: 'c12_act4', chapterClear: true }]);
  assert.equal(storyPlace({ flags: flagsOf(...UPTO('c12b_start')) }).label, '第4部 第1章 第2幕');
  assert.equal(storyPlace({ flags: flagsOf(...UPTO('c12c_start')) }).label, '第4部 第1章 第3幕');
  assert.equal(storyPlace({ flags: flagsOf(...UPTO('c12_act3')) }).cleared, true);
  assert.equal(storyPlace({ flags: flagsOf(...UPTO('c12_act2')) }).cleared, true);
  const c = { flags: flagsOf(...UPTO('c12a_start')), objective: NEW_OBJ };
  assert.deepEqual(storyPlace(c), { part: 4, chapter: 12, act: 1, label: '第4部 第1章 第1幕', title: '海の向こうへ', actTitle: '流れついた手紙', cleared: false });
  const done = storyPlace({ flags: flagsOf(...UPTO('c12_act1')) });
  assert.equal(done.cleared, true);
  assert.equal(done.label, '第4部 第1章 第1幕');
  // 前の 部の 表示
  for (const [f, label] of [['c8_solitus', '第2部 第8章 第4幕'], ['c9_festival', '第3部 第1章 第1幕'], ['c11a_start', '第3部 第3章 第1幕'], ['c11d_start', '第3部 第3章 第4幕'], ['c11_act4', '第3部']]) {
    assert.equal(storyPlace({ flags: flagsOf(...UPTO(f)) }).label, label, f);
  }
  const sh = shioriOf({ ...c, name: 'ソラ', level: 127, job: 'hero', jobs: {}, equip: {}, items: [], keyItems: [], chests: {}, quests: {} });
  assert.equal(sh.story.label, '第4部 第1章 第1幕');
});

// ───────────── 店の ランク 17 ─────────────
test('店の ランク 17: 物語の しるしで 17・装備の ランクは 10 に まるめる（ガチャの 写し・鍛冶屋・物語の 店）', () => {
  assert.equal(C12A_SHOP_RANK, 17);
  assert.equal(SHOP_RANK_TOP, PART6_C19B_OPEN ? 31 : PART6_C19A_OPEN ? 30 : PART6_C18D_OPEN ? 29 : PART6_C18C_OPEN ? 28 : PART6_C18B_OPEN ? 27 : PART6_C18A_OPEN ? 26 : PART5_C17C_OPEN ? 25 : PART5_C17A_OPEN ? 24 : PART5_C16D_OPEN ? 23 : PART5_C16A_OPEN ? 22 : PART5_C15D_OPEN ? 21 : PART5_C15A_OPEN ? 20 : 18, '第4部 第3章で もう 1段（第5部は 20・21、第2章は 22・23、第3章は 24・25）');
  assert.equal(C12A_SHOP_OPEN, C12A.start);
  assert.equal(STORY_SHOP_RANK_OPEN[17], 'c12a_start');
  assert.equal(STORY_SHOP_RANK_OPEN[18], 'c14a_start');
  assert.ok(SHOP_RANK_K[18].lo > SHOP_RANK_K[17].hi && SHOP_RANK_K[18].hi < 2.6);
  assert.deepEqual([1, 9, 10, 11, 16, 17, 99, 0].map(equipRankOfShop), [1, 9, 10, 10, 10, 10, 10, 1]);
  assert.ok(SHOP_RANK_K[17].lo > SHOP_RANK_K[16].hi && SHOP_RANK_K[17].lo <= SHOP_RANK_K[17].mid && SHOP_RANK_K[17].mid <= SHOP_RANK_K[17].hi);
  assert.ok(SHOP_RANK_K[17].lo > 2.46, '第3部 クリアの 店（2.44〜2.46）より 上');
  // 物語の 進みと 店の ランク
  assert.equal(storyShopRank({ flags: {} }), 2);
  assert.equal(storyShopRank({ flags: flagsOf(...Object.values(RECIPE_OPEN).filter(Boolean)) }), 10);
  assert.equal(storyShopRank({ flags: flagsOf(...UPTO('c9_festival')) }), 14);
  assert.equal(storyShopRank({ flags: flagsOf(...UPTO('c10_start')) }), 15);
  assert.equal(storyShopRank({ flags: flagsOf(...UPTO(C11D.act4)) }), 16, '第3部 クリア');
  assert.equal(storyShopRank({ flags: flagsOf(...UPTO('c12a_start')) }), 17, '第4部 第1章');
  assert.equal(storyShopRank({ flags: { ...flagsOf(...UPTO('c12a_start')), c14a_start: true } }), 18, '第4部 第3章');
  // ガチャの 写し: 店の ランク 17 でも 写しの ランクは 10 まで（今の 写しの 品が ある）
  const c = { flags: flagsOf(...UPTO('c12a_start')) };
  assert.equal(shopRankNow(c), 17);
  const mei = gachaPool('yaiba').mei[0];
  const r = copyRankFor(c, mei);
  assert.ok(COPY_RANKS.includes(r) && r <= RANK_MAX && r <= ITEMS[mei].rank, `写しの ランク ${r}`);
  assert.equal(copyRankFor(c, mei), copyRankFor({ flags: flagsOf(...UPTO(C11D.act4)) }, mei), '第3部 クリアと 同じ');
  assert.equal(copyIdFor(c, mei), copyId(mei, r));
  assert.ok(ITEMS[copyIdFor(c, mei)]);
  // 写しを 店の ランク 17 で 作っても 強さは ランク10 の 店の 品まで（数が こわれない）
  const sword = Object.keys(ITEMS).find((id) => ITEMS[id].src === 'r88' && ITEMS[id].type === 'weapon' && ITEMS[id].cat === 'sword' && !ITEMS[id].orig && !ITEMS[id].base && ITEMS[id].rank === 10);
  if (sword) {
    const it = makeCopyItem(sword, 17);
    assert.equal(it.rank, 10);
    assert.ok(Number.isFinite(it.atk) && it.atk > 0 && it.atk <= EQUIP_RANKS[9].sword, `攻撃力 ${it.atk}`);
    assert.ok(Number.isFinite(it.sell) && it.sell > 0);
  }
  // 鍛冶屋: ランクで 開く 表は 10 まで。第4部の レシピは open の しるし で 開く
  assert.ok(Object.keys(RECIPE_OPEN).every((k) => Number(k) <= RANK_MAX));
  const anyRank10 = Object.keys(ITEMS).find((id) => ITEMS[id].rank === 10 && ITEMS[id].type === 'armor');
  const rec = { id: anyRank10, gold: 1, mats: [], open: C12A_SHOP_OPEN };
  assert.equal(recipeOpen(rec, (f) => !!flagsOf(...UPTO(C11D.act4))[f]), false, '第3部 クリアでは まだ');
  assert.equal(recipeOpen(rec, (f) => !!flagsOf(...UPTO('c12a_start'))[f]), true, '第4部 第1章で 開く');
  // 物語の 店: more の しるしに C12A_SHOP_OPEN を 使えば、幕が 始まってから ならぶ（今は どの 店にも ない）
  const shop = { items: ['herb'], more: [{ show: { all: [C12A_SHOP_OPEN] }, items: [anyRank10] }] };
  assert.deepEqual(shopItems(shop, (f) => !!flagsOf(...UPTO(C11D.act4))[f]), ['herb']);
  assert.deepEqual(shopItems(shop, (f) => !!flagsOf(...UPTO('c12a_start'))[f]), ['herb', anyRank10]);
  // 第140回 A班: 四つの 国の 武具屋に、第3章が 始まったら（c14a_start）ランク 18 の 品
  const KINGDOM_ARMS = ['c12c_city_arms', 'c13a_town_arms', 'c13b_town_arms', 'c13c_town_arms'];
  for (const id of KINGDOM_ARMS) {
    assert.ok(!shopItems(SHOPS[id], (f) => /^c1[0-3]/.test(f)).includes(C14A_SHOP_ADD[0]), `${id}: 第3章の 前は まだ`);
    assert.ok(C14A_SHOP_ADD.every((x) => shopItems(SHOPS[id], (f) => f === 'c14a_start').includes(x)), `${id}: c14a_start から`);
  }
  // 第146回 A班: 第2幕が 始まったら（c14b_start）豆の木の 品
  for (const id of [...KINGDOM_ARMS, 'c14a_stall']) {
    assert.ok(!shopItems(SHOPS[id], (f) => f !== 'c14b_start').includes(C14B_SHOP_ADD[0]), `${id}: 第2幕の 前は まだ`);
    assert.ok(C14B_SHOP_ADD.every((x) => shopItems(SHOPS[id], (f) => f === 'c14b_start').includes(x)), `${id}: c14b_start から`);
  }
  assert.ok([...C14A_SHOP_ADD, ...C14A_SHOP_TOOLS].every((x) => SHOPS.c14a_stall.items.includes(x)), 'ポケット屋');
  // 第120回 A班: 第4部の 品が ならぶ 店は カモメ港と くぼ地の 武具屋 だけ（c12a_start から）
  for (const [id, s] of Object.entries(SHOPS)) if ((s.more || []).some((m) => (m.show?.all || []).some((f) => /^c1[234]/.test(f)))) assert.ok(['port_arms', 'c10d_crater', 'c14a_stall', ...KINGDOM_ARMS].includes(id), `${id}: 第4部の 品`);
  for (const id of ['port_arms', 'c10d_crater']) {
    assert.ok(!shopItems(SHOPS[id], (f) => !!flagsOf(...UPTO(C11D.act4))[f]).some((x) => x.startsWith('c12as_')), `${id}: 第3部 クリアでは まだ`);
    assert.ok(shopItems(SHOPS[id], (f) => !!flagsOf(...UPTO('c12a_start'))[f]).some((x) => x.startsWith('c12as_')), `${id}: c12a_start から`);
  }
});

// ───────────── ゲスト ─────────────
test('ゲストの レベルの 上限 126 → 129（第4部 第1章 第1幕）→ 139（第2章。第124回 A班）→ 143（第2章 第3幕。第126回 A班）: 今 いる ゲストの 強さは 変わらない', () => {
  assert.equal(GUEST_MAX_LEVEL, 143);
  const at126 = (def) => Math.max(def.minLevel || 1, Math.min(126, def.maxLevel || (def.minLevel || 1) + 8));
  for (const [id, def] of Object.entries(GUESTS)) assert.equal(guestLevelCap(def), at126(def), id);
  assert.equal(guestLevelCap({ minLevel: 127, maxLevel: 150 }), 143);
  assert.equal(guestLevelCap({ minLevel: 125 }), 133);
  assert.equal(guestLevelCap({ minLevel: 118, maxLevel: 126 }), 126);
});

// ───────────── 曲の わく ─────────────
test('曲の わく: 第4部の マップ（c12〜c14）は battle4（ない 間は battle）。第3部・今の 場所の 曲は 変わらない', () => {
  assert.deepEqual(PART4_PREFIX, ['c12', 'c13', 'c14']);
  assert.equal(PART4_BATTLE, 'battle4');
  for (const id of ['c12a_wreck_b1', 'c12a_forest', 'c13a_x', 'c14d_y']) {
    assert.ok(isPart4Map(id) && !isPart3Map(id) && !isPart2Map(id), id);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: id, has: (t) => t !== 'battle4' }), 'battle', `${id}: 曲が まだ ない（battle3 には しない）`);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: id, has: () => true }), 'battle4', `${id}: F班の 曲が できたら`);
  }
  for (const id of ['c9a_forest', 'c10d_summit', 'c11d_throne', 'c1_cave', 'overworld', 'sea']) assert.ok(!isPart4Map(id), id);
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c11d_tower1', has: () => true }), PART3_BATTLE);
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'c8r_hall', has: () => true }), 'battle2');
  assert.equal(battleBgm({ snapBgm: 'battle', mapId: 'overworld', has: () => true }), 'battle');
  for (const id of Object.keys(MAPS).filter((k) => !/^c1[234]/.test(k))) assert.ok(!isPart4Map(id, MAPS[id]), `${id} は 第4部では ない`);
  // F班の 曲の id（c12a_ で 始まる・かぶらない）
  assert.equal(new Set(C12A_TRACK_IDS).size, C12A_TRACK_IDS.length);
  // 第120回 A班: F班の id（c12_ で 始まる 第4部の 曲）か、今 ある 曲（森 forest・月の わたの 島 c11b_back）
  for (const id of C12A_TRACK_IDS) assert.ok((isPart4Track(id) && id.startsWith('c12_')) || ['forest', 'c11b_back'].includes(id), id);
  assert.ok(C12A_TRACKS.octo && C12A_TRACKS.pocket && C12A_TRACKS.open);
});

// ───────────── 地方 7 の 魔物 ─────────────
test('地方 7（第4部の 魔物）の わく: regionOf・まれに 落とす 品は まだ ない・魔物の ランクの 章わけ', () => {
  assert.equal(REGION_NAMES[7], 'まだ見ぬ大陸');
  assert.equal(REGION_NAMES[6], '空');
  const sp = '__z12_test_mon';
  MONSTERS[sp] = { name: 'ためし', lv: 127, exp: 100, region: C12A_REGION };
  try {
    assert.equal(regionOf(sp), 7);
    assert.deepEqual(regionRareList(sp), [], 'まだ 落とす 品は ない');
  } finally {
    delete MONSTERS[sp];
  }
  // 地方 7 の 魔物は B班の ふつうの 魔物（第4部 第1章 第1幕・第2幕・第3幕 B班が 6しゅずつ 作った）
  assert.deepEqual(Object.keys(MONSTERS).filter((k) => MONSTERS[k].region === 7), [...C12A_MINIONS, ...C12B_MINIONS, ...C12C_MINIONS, ...C12D_MINIONS, ...C13A_MINIONS, ...C13B_MINIONS, ...C13C_MINIONS, ...C13D_MINIONS, ...(PART4_C14A_OPEN ? C14A_MINIONS : []), ...(PART4_C14B_OPEN ? C14B_MINIONS : []), ...(PART4_C14C_OPEN ? C14C_MINIONS : []), ...(PART4_C14D_OPEN ? C14D_MINIONS : [])]);
  assert.ok(ALL_BANDS.includes('第4部 第1章'));
  assert.ok(Array.isArray(PART4_C1_TABLES));
  assert.equal(BANDS.includes('第4部 第1章'), PART4_C1_TABLES.length > 0, '出現表が できたら 章わけに 入る');
  // 第4部 第2章 第1幕 B班: 第2章の 出現表（PART4_C2_TABLES）が できたので、さいごの 章わけは 第2章（第140回: 第3章が できたので 第3章）
  assert.deepEqual(BANDS.filter((b) => /^第[56]部/.test(b)), ['第5部 第1章', '第5部 第2章', '第5部 第3章', '第6部 第1章', ...(PART6_C19A_OPEN ? ['第6部 第2章'] : [])]);
  assert.ok(BANDS.includes('第4部 第2章') && PART4_C2_TABLES.length);
  assert.ok(ALL_BANDS.includes('第4部 第2章'));
});

// ───────────── 強さを はかる 道具 ─────────────
test('強さを はかる 道具の わく（tools/sim-ch12.mjs）: Lv128・129・第3部の さいごの ★装備・かりの 戦いで 動く', async () => {
  const sim = await import('../tools/sim-ch12.mjs');
  const s9 = await import('../tools/sim-ch9.mjs');
  // 第4部 第1章 第1幕 B班: 森の長老（elder。力比べ・Lv128）も はかる（A班の たのみで 足した 戦い）
  assert.deepEqual(sim.CH12A_LV, { elder: 128, pocket: 128, octo: 129 });
  // 第4部 第1章 第2幕 B班: 中ボス・ボス（eels・uzura。Lv130・131）も 同じ わくで はかる
  // 第4部 第1章 第3幕 B班: 中ボス・ボス（bubble・waidam。Lv132・133）も 同じ わくで はかる
  // 第4部 第1章 第4幕 B班: 中ボス・ボス（robo・gabryu。Lv134・135）も 同じ わくで はかる
  assert.deepEqual(Object.keys(sim.CH12_IDS), ['elder', 'pocket', 'octo', 'eels', 'uzura', 'bubble', 'waidam', 'robo', 'gabryu']);
  assert.deepEqual(sim.CH12B_LV, { eels: 130, uzura: 131 });
  assert.deepEqual(sim.CH12C_LV, { bubble: 132, waidam: 133 });
  assert.deepEqual(sim.CH12D_LV, { robo: 134, gabryu: 135 });
  for (const [boss, kit] of Object.entries(sim.CH12_KIT)) {
    for (const [job, list] of Object.entries(kit)) {
      for (const id of list) if (id) assert.ok(ITEMS[id] && canEquip(job, id), `${boss} ${job}: ${id}`);
    }
  }
  assert.ok(sim.CH12_FLAGS.includes('c11_act4'));
  // B班が 戦いを 入れるまでは はからない
  for (const boss of Object.keys(sim.CH12_IDS)) if (!sim.CH12_IDS[boss]) assert.equal(sim.ch12Ready(boss), false);
  // かりの 戦い（このテストの 中だけ）で 1回 動く
  const id = '__z12_test_fight';
  FIXED_ENCOUNTERS[id] = { group: [['pururin', 1]], boss: true, canFlee: false };
  const before = sim.CH12_IDS.pocket;
  sim.CH12_IDS.pocket = id;
  try {
    assert.equal(sim.ch12Ready('pocket'), true);
    const r = sim.ch12Run('pocket', 128, 'know', 1, { react: 0 });
    assert.equal(r.outcome, 'win');
    assert.equal(s9.LV9.pocket, 128);
    assert.equal(s9.CH9_KIT.pocket, sim.CH12_KIT.pocket);
    assert.match(sim.ch12Batch('pocket', 'auto', 1, { react: 0 }).text, /勝率 +\d+%/);
  } finally {
    sim.CH12_IDS.pocket = before;
    delete FIXED_ENCOUNTERS[id];
    delete s9.CH9_IDS.pocket;
    delete s9.LV9.pocket;
    delete s9.CH9_KIT.pocket;
  }
});

// ───────────── 字の きまり ─────────────
test('字の きまり: 第4部の 下じきの ファイルは gameFiles に あり、4つの 決まりを 守る', () => {
  const gf = gameFiles().map((x) => x.replace(/\\/g, '/'));
  for (const f of ['public/js/shared/maps/c12a-flags.js', 'public/js/shared/data/story-c12.js', 'public/js/shared/data/shop-rank.js', 'public/js/shared/world/shiori.js', 'public/js/shared/data/rare-loot.js', 'public/js/client/audio-scene.js']) {
    const g = gf.find((x) => x.endsWith(f));
    assert.ok(g, `${f} は gameFiles に ある`);
    assert.deepEqual(checkFile(g), [], f);
  }
});
