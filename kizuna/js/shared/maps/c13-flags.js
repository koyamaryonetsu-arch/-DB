// 第4部 第2章「四つの王国」の 下じき（第124回 A班。docs/plan-part4.md の 10）
// ※ ネタバレ注意。第2章 ＝ c13。第1〜3幕は すきな じゅんの 3つの 国（食べ物の国 c13a・明かりの国 c13b・風の国 c13c）。第4幕（c13d）は あとで
// 国の 幕の フラグ（maps/c13a-flags.js など）だけを 読む（data・world・client・tools・test の どこからでも 読める）
//
// ★ 明かりの国・風の国の 幕を 足す 時は、下の C13_KINGDOMS に 1行 足すだけ
//   （目標「四つの王国をめぐろう（残り：…）」・しおりの 第2章・行き先 は この 表を 見る。data/story-c13.js・world/shiori.js）
import { PART4_C13A_OPEN, C13A_ACT0, C13A, C13A_KINGDOM, C13A_ACT_TITLE, C13_CHAPTER_TITLE } from './c13a-flags.js?v=d93f4cd22876';
// 第125回 A班: 第2幕 明かりの国（maps/c13b-flags.js）
import { PART4_C13B_OPEN, C13B, C13B_KINGDOM, C13B_ACT_TITLE } from './c13b-flags.js?v=d93f4cd22876';
// 第126回 A班: 第3幕 風の国（maps/c13c-flags.js）
import { PART4_C13C_OPEN, C13C, C13C_KINGDOM, C13C_ACT_TITLE } from './c13c-flags.js?v=d93f4cd22876';

// ───── 章の 名前（10-0）─────
export const C13_CHAPTER = 13; // 中の 番号（しおりの 表示は「第4部 第2章」）
export const C13_TITLE_TEXT = C13_CHAPTER_TITLE;
// どの 国の 幕も 第1章 クリアだけで 始められる
export const C13_ACT0 = C13A_ACT0;

// ───── 国の 表（すきな じゅん）─────
// n … 幕の 番号 / key … 中の 名前 / name … 目標に 出す 国の 名前 / open … 幕が 開いて いるか（作って いない 国は 出さない）
// start … 幕の はじまり（題の 画面を 見た）/ clear … 国の クリア / line … 幕の 中の すすみぐあい（STORY_STEPS には 入れない）
export const C13_KINGDOMS = [
  { n: 1, key: 'c13a', name: C13A_KINGDOM, title: C13A_ACT_TITLE, open: PART4_C13A_OPEN, start: C13A.start, clear: C13A.act1 },
  // 第125回 A班: 第2幕 明かりの国（c13b）
  { n: 2, key: 'c13b', name: C13B_KINGDOM, title: C13B_ACT_TITLE, open: PART4_C13B_OPEN, start: C13B.start, clear: C13B.act2 },
  // 第126回 A班: 第3幕 風の国（c13c）
  { n: 3, key: 'c13c', name: C13C_KINGDOM, title: C13C_ACT_TITLE, open: PART4_C13C_OPEN, start: C13C.start, clear: C13C.act3 },
];
// 第2章の 国の 数（食べ物・明かり・風）。この 数の 国が ぜんぶ 開いて ぜんぶ クリアすると「四つの王国を、めぐった！」（data/c13-kingdoms.js の C13_ALL_OBJ）
export const C13_KINGDOM_COUNT = 3;
export const C13_STARTS = C13_KINGDOMS.map((k) => k.start);

// ───── 曲の わく（第2章 みんなで 使う。F班の id に そろえる）─────
export const C13_TRACKS = { title: 'c13_title' };

// ───── ゲストの 上限（10-0・11-0・13-0。第1幕で 139。明かりの国は 139 の まま。風の国の 幕で 143 … guest-rule.js の GUEST_MAX_LEVEL）─────
export const C13_GUEST_MAX = 143;
