// 第124回 A班: 第4部 第2章「四つの王国」の 下じき（docs/plan-part4.md の 10。第1章の Z班と 同じ 形）
// 表示「第4部 第2章」・しおりの 第2章（すきな じゅんの 国）・目標「四つの王国をめぐろう（残り：…）」の しくみ（国の 表に 足すだけ）・
// 第1章の さいごの 文は 前の 文として のこし repairObjective で なおす・ゲストの 上限 139（第126回 A班: 風の国で 143）・第2章の 曲の わく
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { C13_KINGDOMS, C13_STARTS, C13_CHAPTER, C13_TITLE_TEXT, C13_ACT0, C13_TRACKS, C13_GUEST_MAX } from '../public/js/shared/maps/c13-flags.js';
import { PART4_C13A_OPEN, C13A, C13A_LINE, C13A_TRACK_IDS, C13_CHAPTER_TITLE, C13A_ACT_TITLE } from '../public/js/shared/maps/c13a-flags.js';
import { PART4_C13B_OPEN, C13B } from '../public/js/shared/maps/c13b-flags.js';
// 第126回 A班: 第3幕 風の国
import { PART4_C13C_OPEN, C13C } from '../public/js/shared/maps/c13c-flags.js';
import { C12D } from '../public/js/shared/maps/c12d-flags.js';
import { C13_WAIT_OBJ, kingdomsObjective, kingdomsProgress, kingdomsTexts, openKingdoms, anyKingdomOpen } from '../public/js/shared/data/c13-kingdoms.js';
import { CH13_STEPS, ch13Tables, CH13_PROGRESS } from '../public/js/shared/data/story-c13.js';
import { ch12Tables, c12dAct4Objective } from '../public/js/shared/data/story-c12.js';
import { C12D_OBJ } from '../public/js/shared/data/story-c12d.js';
import { STORY_STEPS } from '../public/js/shared/data/story.js';
import { objectiveFromFlags, KNOWN_OBJECTIVES, repairObjective } from '../public/js/shared/data/progress.js';
import { CHAPTERS, storyPlace, storyNext, chapterLabel, partOfChapter } from '../public/js/shared/world/shiori.js';
import { GUEST_MAX_LEVEL, guestLevelCap } from '../public/js/shared/guest-rule.js';
import { isPart4Map, isPart4Track, battleBgm } from '../public/js/client/audio-scene.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { C13A_TRACKS as AUDIO_C13A } from '../public/js/client/audio-c13a.js';
import { C12C_TRACKS as AUDIO_C12C } from '../public/js/client/audio-c12c.js';

const UPTO = (f) => STORY_STEPS.slice(0, STORY_STEPS.indexOf(f) + 1);
const flagsOf = (...l) => Object.fromEntries(l.map((k) => [k, true]));
const OLD = '四つの王国をめぐろう（続きはアップデートで！）';
const LEFT = '四つの王国をめぐろう（残り：食べ物の国）';
// 第125回 A班: 第2幕 明かりの国・第126回 A班: 第3幕 風の国も 開いた（本体の 目標）
const BOTH = '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）';
// 第125回 A班: 国の 表に 明かりの国が 入った ので、食べ物の国 だけの 開いた 形で ためす（明かりの国は test/c13b-a.test.js）
const OPEN_LIST = C13_KINGDOMS.filter((k) => k.key === 'c13a').map((k) => ({ ...k, open: true }));
const lastOf = (progress, c) => { for (let i = progress.length - 1; i >= 0; i--) { const [k, t] = progress[i]; if (typeof k === 'function' ? k(c) : c.flags?.[k]) return t; } return null; };

test('名前の 約束: 第2章 ＝ c13・始まりは 第1章 クリア・国の 表（すきな じゅん）・一本の 線には 入れない', () => {
  assert.equal(C13_CHAPTER, 13);
  assert.equal(C13_TITLE_TEXT, '四つの王国');
  assert.equal(C13_CHAPTER_TITLE, '四つの王国');
  assert.equal(C13A_ACT_TITLE, '食べ物の国');
  assert.equal(C13_ACT0, C12D.act4);
  assert.equal(C13_ACT0, 'c12_act4');
  assert.deepEqual(C13_KINGDOMS.map(({ n, key, name, start, clear }) => ({ n, key, name, start, clear })),
    [{ n: 1, key: 'c13a', name: '食べ物の国', start: 'c13a_start', clear: 'c13_act1' }, { n: 2, key: 'c13b', name: '明かりの国', start: 'c13b_start', clear: 'c13_act2' },
      { n: 3, key: 'c13c', name: '風の国', start: 'c13c_start', clear: 'c13_act3' }],
    '明かりの国（第125回 A班）・風の国（第126回 A班）を 足した');
  assert.equal(C13_KINGDOMS[0].open, PART4_C13A_OPEN);
  assert.equal(C13_KINGDOMS[1].open, PART4_C13B_OPEN);
  assert.equal(C13_KINGDOMS[2].open, PART4_C13C_OPEN);
  assert.deepEqual(C13_STARTS, [C13A.start, C13B.start, C13C.start]);
  assert.deepEqual(CH13_STEPS, [], 'すきな じゅんの 国は 一本の 線に 入れない');
  assert.equal(STORY_STEPS.at(-1), 'c12_act4');
  for (const f of C13A_LINE) assert.ok(!STORY_STEPS.includes(f), f);
  // 字の きまり
  for (const f of ['public/js/shared/maps/c13-flags.js', 'public/js/shared/data/c13-kingdoms.js', 'public/js/shared/data/story-c13.js']) {
    assert.ok(gameFiles().some((g) => g.endsWith(f)), f);
    assert.deepEqual(checkFile(new URL(`../${f}`, import.meta.url).pathname), [], f);
  }
});

test('目標の しくみ: 開いて いて まだ クリアして いない 国だけ・国の 表に 足すだけで 残りが ならぶ・ぜんぶ クリアすると「続きは…」', () => {
  assert.equal(kingdomsObjective(() => false, OPEN_LIST), LEFT);
  assert.equal(kingdomsObjective((f) => f === C13A.act1, OPEN_LIST), C13_WAIT_OBJ);
  assert.ok(/アップデート/.test(C13_WAIT_OBJ) && C13_WAIT_OBJ !== OLD, 'しおりの おわりの しるし・前の 文とは ちがう');
  const L = [...OPEN_LIST, { n: 2, key: 'b', name: '明かりの国', open: true, start: 'b0', clear: 'b9' }, { n: 3, key: 'c', name: '風の国', open: true, start: 'c0', clear: 'c9' }];
  assert.equal(kingdomsObjective(() => false, L), '四つの王国をめぐろう（残り：食べ物の国・明かりの国・風の国）');
  assert.equal(kingdomsObjective((f) => f === 'b9', L), '四つの王国をめぐろう（残り：食べ物の国・風の国）');
  assert.equal(kingdomsObjective((f) => ['b9', C13A.act1].includes(f), L), '四つの王国をめぐろう（残り：風の国）');
  // すすみぐあいの 表: くみあわせ ごとに 1つ（2の 3じょう ＝ 8）。どの フラグでも ちょうど 1つ 当てはまる
  const P = kingdomsProgress(L);
  assert.equal(P.length, 8);
  assert.equal(kingdomsTexts(L).length, 8);
  for (const fl of [[], ['b9'], ['c9', C13A.act1], ['b9', 'c9', C13A.act1]]) {
    const c = { flags: flagsOf('c12_act4', ...fl) };
    assert.equal(P.filter(([k]) => k(c)).length, 1, fl.join('+'));
  }
  assert.equal(openKingdoms(L).length, 3);
  assert.equal(anyKingdomOpen(), PART4_C13A_OPEN);
});

test('第1章の さいごの 文: 閉じて いる 間は 今の まま・開くと「残り：食べ物の国」に かわり、前の 文は 表から ぬけて ログインで なおる', () => {
  assert.equal(C12D_OBJ.act4, OLD);
  const flags = flagsOf(...UPTO('c12_act4'));
  if (!PART4_C13A_OPEN) {
    assert.equal(c12dAct4Objective(), OLD);
    assert.equal(objectiveFromFlags({ flags }), OLD, '閉じて いる 間は 今の まま');
    assert.ok(KNOWN_OBJECTIVES.has(OLD));
    assert.deepEqual(CH13_PROGRESS, []);
    const c = { flags, objective: OLD };
    assert.equal(repairObjective(c), false, '今の 文は さわらない');
  } else {
    assert.equal(objectiveFromFlags({ flags }), BOTH);
    assert.ok(!KNOWN_OBJECTIVES.has(OLD));
    const c = { flags, objective: OLD };
    assert.equal(repairObjective(c), true);
    assert.equal(c.objective, BOTH);
  }
  // 開いた 形（ためし）: 第1章の 表から 前の 文を ぬき、第2章の 表が 新しい 文を 出す
  assert.equal(c12dAct4Objective(true), BOTH);
  const T12 = ch12Tables(true, true, true, true, true);
  const T13 = ch13Tables(OPEN_LIST);
  const progress = [...T12.progress, ...T13.progress];
  assert.ok(!progress.some(([, t]) => t === OLD), '前の 文は 知らない 文に なる（repairObjective が なおす）');
  assert.equal(lastOf(progress, { flags }), LEFT);
  assert.equal(lastOf(progress, { flags: { ...flags, [C13A.start]: true } }), '収穫まつりの広場で、料理比べに出よう');
  assert.equal(lastOf(progress, { flags: { ...flags, ...flagsOf(...C13A_LINE) } }), C13_WAIT_OBJ);
  // 第1章の 間の 人は かわらない
  assert.equal(lastOf(progress, { flags: flagsOf(...UPTO(C12D.share)) }), C12D_OBJ.share);
  assert.ok(T13.talk[LEFT] && T13.targets[LEFT]?.length && T13.talk[C13_WAIT_OBJ]);
  // 閉じた 形の 第1章の 表は 今の まま
  assert.ok(ch12Tables(true, true, true, true, false).progress.some(([, t]) => t === OLD));
});

test('しおり: 第2章は「第4部 第2章」（中の 番号 13）。すきな じゅんの 国（どれか 1つで 章が 始まる）・第1章 クリアの 人は かわらない', () => {
  assert.equal(chapterLabel(13), '第2章');
  assert.equal(partOfChapter(13), 4);
  const ch13 = CHAPTERS.find((C) => C.n === 13);
  assert.ok(ch13 && ch13.part === 4 && ch13.anyOrder && ch13.title === '四つの王国');
  assert.deepEqual(ch13.start, C13_STARTS);
  assert.deepEqual(ch13.acts, [{ n: 1, start: 'c13a_start', title: '食べ物の国', seen: 'c13a_start', clear: 'c13_act1' }, { n: 2, start: 'c13b_start', title: '明かりの国', seen: 'c13b_start', clear: 'c13_act2' },
    { n: 3, start: 'c13c_start', title: '風の国', seen: 'c13c_start', clear: 'c13_act3' },
    // 第127回 A班: 第4幕（3つの 国の あと。第2章の さいごの 幕）
    { n: 4, start: 'c13d_start', title: '四つの王の約束', seen: 'c13d_start', clear: 'c13_act4', chapterClear: true }]);
  // 第1章 クリア（まだ 国に 行って いない）
  const c0 = storyPlace({ flags: flagsOf(...UPTO('c12_act4')) });
  assert.ok(c0.label === '第4部 第1章' && c0.chapterClear, c0.label);
  // 食べ物の国に 着いた（題の 画面）
  const c1 = storyPlace({ flags: flagsOf(...UPTO('c12_act4'), C13A.start) });
  assert.deepEqual(c1, { part: 4, chapter: 13, act: 1, label: '第4部 第2章 第1幕', title: '四つの王国', actTitle: '食べ物の国', cleared: false });
  const c2 = storyPlace({ flags: flagsOf(...UPTO('c12_act4'), ...C13A_LINE) });
  assert.ok(c2.cleared && c2.label === '第4部 第2章 第1幕' && !c2.chapterClear, '国の クリアは 章の クリアでは ない');
  // ぜんぶ クリアの 文は しおりの「おわり」の しるし
  assert.equal(storyNext({ objective: C13_WAIT_OBJ }).end, true);
  assert.equal(storyNext({ objective: LEFT }).end, false);
});

test('ゲストの 上限 143（第126回 A班: 風の国で 139 → 143）・第2章の 曲の わく（第4部の マップ・battle4）', () => {
  assert.equal(GUEST_MAX_LEVEL, 143);
  assert.equal(C13_GUEST_MAX, GUEST_MAX_LEVEL);
  assert.equal(guestLevelCap({ minLevel: 131, maxLevel: 150 }), 143);
  assert.equal(guestLevelCap({ minLevel: 118, maxLevel: 126 }), 126, '今 いる ゲストは かわらない');
  assert.equal(C13_TRACKS.title, 'c13_title');
  // F班の 曲（c13_ で 始まる 第4部の 曲）か、今 ある 曲（東の 道 c12_dryriver・森の 洞窟 forest）
  for (const id of C13A_TRACK_IDS) assert.ok((isPart4Track(id) && id.startsWith('c13_')) || ['c12_dryriver', 'forest'].includes(id), `曲: ${id}`);
  for (const id of C13A_TRACK_IDS) assert.ok(AUDIO_C13A[id] || AUDIO_C12C[id] || id === 'forest', `曲が ある: ${id}`);
  assert.ok(AUDIO_C13A[C13_TRACKS.title]);
  for (const id of Object.keys(MAPS).filter((k) => k.startsWith('c13'))) {
    assert.ok(isPart4Map(id, MAPS[id]), id);
    assert.equal(battleBgm({ snapBgm: 'battle', mapId: id, has: () => true }), 'battle4', id);
  }
});
