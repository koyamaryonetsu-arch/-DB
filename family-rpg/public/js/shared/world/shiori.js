// 第78回: 冒険のしおり（docs/plan-r78-shiori.md）
//   「つぎに 何を すれば いいか」「何が のこって いるか」を 1まいで 見せる ための まとめ。
//   キャラ（c）だけを 見て 答えを 作る 純粋な 関数（c は かえない）。サーバーでも ひとりモードでも おなじ
//   （client/ui/shiori.js が g.me を わたす。サーバーは キャラを まるごと 'self' で おくって いるので、たのむ 物は ない）
//
// ネタバレの きまり（docs の 4）:
//   ・まだ 開いて いない しくみは 出さない（数にも 入れない）。先の 章で 開く 物も 入れない
//   ・ボスの 名前・物語の 先・かくれた 職業の じょうけんは 書かない。名前を 知らない 物は「？？？」
//   ・物語の 幕の 名前は、その 幕の はじまりの 文字（ゲームの 中の chapter）を 見た あとだけ
import { OBJECTIVE_TARGETS, liveTargets, whereName, subQuests } from '../data/quest-targets.js';
import { OBJECTIVE_TALK } from '../data/party-talk.js';
import { subQuestHints, availableSubQuests, subQuestStarted } from '../data/subquest-hints.js';
import { jobLine, inLine } from '../data/fq-common.js';
import { ARENA_RANKS, rankOpen, rankCleared, rankLabel, arenaOpen } from '../data/arena.js';
import { MONARENA_RANKS, MONARENA_OPEN_FLAG, monRankOpen, monRankCleared } from '../data/monarena.js';
import { tmLvCap, tmTitle } from '../data/treasure.js';
import { tmPlaceShort } from '../data/treasure-hint.js';
import { tierInfo, TIER_MAX, tmClearCount } from '../data/casino-tier.js';
import { sdRecordOf, SD_OPEN_FLAG, SD_GUARD_EVERY } from '../data/secret.js';
import { phantomBook } from '../data/phantom.js';
import { JOBS, JOB_MAX_LEVEL } from '../data/jobs.js';
import { TRIALS, trialJob, trialsCleared, trialState } from '../data/job-trials.js';
import { bestiaryCounted } from '../data/companions.js';
import { MONSTERS } from '../data/monsters.js';
import { medalsFound, medalsGiven, medalsHeld, nextMedalReward } from '../data/casino.js';
import { ITEMS } from '../data/items.js';
import { MAPS, condOk } from '../maps/index.js';
import { jobLabel } from '../job-label.js';
// 第80回 E班: ボスに 負けた 時の ヒント（今までに 出た 物。物語の だんに 出す）
import { bossHintsSeen } from '../data/boss-hints.js';
// 第88回 G4班: 作品の ガチャガチャ・七つの玉
import { GACHA_PRICE, GACHA_PITY, gachaWorks, gachaPool, gachaGot, ORB_PLACES, orbChestId, orbsFound, SEVEN_ORBS, ownsR88 } from '../data/gacha-r88.js';
import { workName } from '../data/works.js';
// 第88回 G9班: ドラゴンボール（data/shenron-r88.js）
import { DB_PLACES, dbChestId, ballsAll, ballsFound, hasRadar, wishWaitLeft, wishWaitDays, WISH_AT_FLAG, WISH_N_FLAG } from '../data/shenron-r88.js';
// 第88回 G3班: まぼろしの回廊（shared/rivals-r88.js）
import { rivalTrack, rivalRec } from '../rivals-r88.js';
// 第120回 Z班: 第4部 第1章の 名前の 約束（maps/c12a-flags.js）
import { C12A, C12_CHAPTER_TITLE, C12A_ACT_TITLE } from '../maps/c12a-flags.js';
// 第121回 A班: 第4部 第1章 第2幕（maps/c12b-flags.js）
import { C12B, C12B_ACT_TITLE } from '../maps/c12b-flags.js';
// 第122回 A班: 第4部 第1章 第3幕（maps/c12c-flags.js）
import { C12C, C12C_ACT_TITLE } from '../maps/c12c-flags.js';
// 第123回 A班: 第4部 第1章 第4幕（maps/c12d-flags.js）
import { C12D, C12D_ACT_TITLE } from '../maps/c12d-flags.js';
// 第124回 A班: 第4部 第2章（すきな じゅんの 国。maps/c13-flags.js の 国の 表）
import { C13_CHAPTER, C13_TITLE_TEXT, C13_KINGDOMS, C13_STARTS } from '../maps/c13-flags.js';
// 第127回 A班: 第4部 第2章 第4幕（3つの 国の あと。maps/c13d-flags.js）
import { C13D, C13D_ACT_TITLE } from '../maps/c13d-flags.js';
// 第140回 A班: 第4部 第3章（maps/c14a-flags.js）
import { C14A, C14_CHAPTER_TITLE, C14A_ACT_TITLE } from '../maps/c14a-flags.js';
import { C14B, C14B_ACT_TITLE } from '../maps/c14b-flags.js';
import { C14C, C14C_ACT_TITLE } from '../maps/c14c-flags.js'; // 第147回 A役
import { C14D, C14D_ACT_TITLE } from '../maps/c14d-flags.js'; // 第148回 A役
// 第150回: 第5部 第1章（maps/c15a-flags.js）
import { C15A, C15_CHAPTER_TITLE, C15A_ACT_TITLE } from '../maps/c15a-flags.js';
import { C15B, C15B_ACT_TITLE, PART5_C15B_OPEN } from '../maps/c15b-flags.js';
import { C15C, C15C_ACT_TITLE, PART5_C15C_OPEN } from '../maps/c15c-flags.js';
import { C15D, C15D_ACT_TITLE, PART5_C15D_OPEN } from '../maps/c15d-flags.js';
// 第5部 第2章・第3章（開いた 幕だけ）
import { C16A, C16A_ACT_TITLE, PART5_C16A_OPEN } from '../maps/c16a-flags.js';
import { C16B, C16B_ACT_TITLE, PART5_C16B_OPEN } from '../maps/c16b-flags.js';
import { C16C, C16C_ACT_TITLE, PART5_C16C_OPEN } from '../maps/c16c-flags.js';
import { C16D, C16D_ACT_TITLE, PART5_C16D_OPEN } from '../maps/c16d-flags.js';
import { C17A, C17A_ACT_TITLE, PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { C17B, C17B_ACT_TITLE, PART5_C17B_OPEN } from '../maps/c17b-flags.js';
import { C17C, C17C_ACT_TITLE, PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { C17D, C17D_ACT_TITLE, PART5_C17D_OPEN } from '../maps/c17d-flags.js';
import { C18A, C18A_ACT_TITLE, C18_CHAPTER_TITLE, PART6_C18A_OPEN } from '../maps/c18a-flags.js'; // 第6部
import { C18B, C18B_ACT_TITLE, PART6_C18B_OPEN } from '../maps/c18b-flags.js';
import { C18C, C18C_ACT_TITLE, PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { C18D, C18D_ACT_TITLE, PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { C19B, C19B_ACT_TITLE, PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { C19A, C19A_ACT_TITLE, C19_CHAPTER_TITLE, PART6_C19A_OPEN } from '../maps/c19a-flags.js';
import { C17D_OBJ } from '../data/c17d-objective.js';

const flagFn = (c) => (k) => !!c?.flags?.[k];
const npcWhere = (id) => whereName({ npc: id }) || '';

// ───────────── 1. 物語（今の 部・章・幕）─────────────
// start … その 章が 始まった しるし / clear … クリアの しるし / title … 章の 名前（seen の しるしの あとだけ 出す）
// acts … 幕（start … 幕の はじまり、title … 幕の 名前、seen … その 名前を 見た しるし）
export const CHAPTERS = [
  { n: 0, part: 1, start: null, clear: 'p_attack', title: 'ホシフル村の祭り' },
  { n: 1, part: 1, start: 'p_attack', clear: 'c1_clear', title: '始まりの星' },
  { n: 2, part: 1, start: 'c2_start', clear: 'c2_clear', title: '海を渡る風' },
  { n: 3, part: 1, start: 'c3_start', clear: 'c3_clear', title: '星の竜がねむる山' },
  { n: 4, part: 1, start: 'c4_start', clear: 'c4_clear', title: '砂の海にしずむ星' },
  { n: 5, part: 1, start: 'c5_start', clear: 'c5_clear', title: '空にうかぶ大地' },
  {
    n: 6, part: 2, start: 'c6_start', clear: 'c6_clear', title: '時の砂時計',
    acts: [
      { n: 1, start: 'c6_start' },
      { n: 2, start: 'c6_tree' },
      { n: 3, start: 'c6_flow', title: '星読みの社', seen: 'c6_flow' },
      { n: 4, start: 'c6_kanata', title: '止まった時計塔', seen: 'c6_kanata' },
    ],
  },
  {
    // 章の 名前は 千年前の コガネ地方に 着いた 時の 文字で はじめて 出る
    n: 7, part: 2, start: 'c7_start', clear: 'c7_clear', title: '最初の紋章の勇者たち', titleSeen: 'c7_arrive',
    acts: [
      { n: 1, start: 'c7_start' },
      { n: 2, start: 'c7_karim', title: '海の紋章', seen: 'c7s_arrive' },
      { n: 3, start: 'c7_kai', title: 'ひとりぼっちの星', seen: 'c7i_arrive' },
    ],
  },
  {
    n: 8, part: 2, start: 'c8_start', clear: null, title: '千年の約束',
    acts: [
      { n: 1, start: 'c8_start', title: '月の王宮の裏切り', seen: 'c8a_arrive', clear: 'c8_jafar' },
      { n: 2, start: 'c8_jafar', title: 'よみの青い火', seen: 'c8b_arrive', clear: 'c8_hades' },
      { n: 3, start: 'c8_hades', title: 'くろがねの空中要塞', seen: 'c8c_arrive', clear: 'c8_bowser' },
      { n: 4, start: 'c8_bowser', title: '時のはざま', seen: 'c8r_arrive', clear: 'c8_solitus' },
    ],
  },
  {
    // 第90回 Z班: 第3部「ほしのね」第1章（中の 番号は 9。表示は chapterLabel で「第1章」）。幕の 名前は 題の 画面（c9_festival）の あと
    n: 9, part: 3, start: 'c9_festival', clear: null, title: '落ちてきた星の子',
    acts: [
      { n: 1, start: 'c9_festival', title: '星ふるえの夜', seen: 'c9_festival', clear: 'c9_act1' },
      // 第91回 A班: 第2幕（くぼ地で 星の音さを 鳴らして 題の 画面を 見た あと）
      { n: 2, start: 'c9_ring2', title: '鉱山の底の先', seen: 'c9_ring2', clear: 'c9_act2' },
      // 第92回 A班: 第3幕（船着き場で いかだに 乗って 題の 画面を 見た あと）
      { n: 3, start: 'c9_raft_go', title: 'さかさのピラミッド', seen: 'c9_raft_go', clear: 'c9_act3' },
      // 第93回 A班: 第4幕（くぼ地の 黄の 台で スピカが 歌って 題の 画面を 見た あと）
      { n: 4, start: 'c9_song1', title: '星の墓場', seen: 'c9_song1', clear: 'c9_act4' },
    ],
  },
  {
    // 第94回 A班: 第3部 第2章（中の 番号は 10。表示は chapterLabel で「第2章」）。くぼ地で 星の音さを 鳴らして 題の 画面を 見た あと
    n: 10, part: 3, start: 'c10_start', clear: null, title: '七つの星の音',
    acts: [
      { n: 1, start: 'c10_start', title: '赤と緑', seen: 'c10_start', clear: 'c10_act1' },
      // 第95回 A班: 第2幕（くぼ地で 星の音さを 鳴らして 題の 画面を 見た あと）
      { n: 2, start: 'c10b_start', title: '青と白', seen: 'c10b_start', clear: 'c10_act2' },
      // 第97回 A班: 第3幕（くぼ地で 星の音さを 鳴らして 題の 画面を 見た あと）
      { n: 3, start: 'c10c_start', title: 'むらさきと、うばわれた音', seen: 'c10c_start', clear: 'c10_act3' },
      // 第99回 A班: 第4幕（くぼ地で 星の音さを 鳴らして 題の 画面を 見た あと）
      { n: 4, start: 'c10d_start', title: '金の音と、星の橋', seen: 'c10d_start', clear: 'c10_act4' },
    ],
  },
  {
    // 第100回 A班: 第3部 第3章（中の 番号は 11。表示は chapterLabel で「第3章」）。くぼ地で ガンツと 話して 題の 画面を 見た あと
    n: 11, part: 3, start: 'c11a_start', clear: null, title: '星の海',
    acts: [
      { n: 1, start: 'c11a_start', title: '星の船と、星座の島', seen: 'c11a_start', clear: 'c11_act1' },
      // 第102回 A班: 第2幕（星座の門の むこうで きりが 晴れて、題の 画面を 見た あと）
      { n: 2, start: 'c11b_start', title: '月の都と、名前のランプ', seen: 'c11b_start', clear: 'c11_act2' },
      // 第103回 A班: 第3幕（名前の 塔の 前で アルゴルが 下りて 来て、題の 画面を 見た あと）
      { n: 3, start: 'c11c_start', title: 'はかりの回廊と、二つの光', seen: 'c11c_start', clear: 'c11_act3' },
      // 第104回 A班: 第4幕（大とびらの 中・光の はかりの 広間で 女王に 会って、題の 画面を 見た あと）。第3部の さいごの 幕（クリアで「第3部」の クリア）
      { n: 4, start: 'c11d_start', title: 'かがやきの女王と、八つめの音', seen: 'c11d_start', clear: 'c11_act4', partClear: true },
    ],
  },
  {
    // 第120回 Z班: 第4部「まだ見ぬ大陸 ― 四つの王国」第1章（中の 番号は 12。表示は chapterLabel で「第1章」）。
    //   星の橋で 雲が ひらいて 題の 画面を 見た あと（c12a_start。幕が 開く〈maps/c12a-flags.js の PART4_C12A_OPEN〉までは だれも 持たない）
    //   第2幕からは A班が acts に 足す。第2章（c13）・第3章（c14）も 同じ 形で 足す
    n: 12, part: 4, start: C12A.start, clear: null, title: C12_CHAPTER_TITLE,
    acts: [
      { n: 1, start: C12A.start, title: C12A_ACT_TITLE, seen: C12A.start, clear: C12A.act1 },
      // 第121回 A班: 第2幕（カモメ港の さん橋で 家族の 船に 乗って 題の 画面を 見た あと。maps/c12b-flags.js）
      { n: 2, start: C12B.start, title: C12B_ACT_TITLE, seen: C12B.start, clear: C12B.act2 },
      // 第122回 A班: 第3幕（しおさいの 港の 東の さくで 題の 画面を 見た あと。maps/c12c-flags.js）
      { n: 3, start: C12C.start, title: C12C_ACT_TITLE, seen: C12C.start, clear: C12C.act3 },
      // 第123回 A班: 第4幕（水の 都の 城で 王の 話を 聞いて 題の 画面を 見た あと。maps/c12d-flags.js）。第1章の さいごの 幕（クリアで「第4部 第1章」の クリア）
      { n: 4, start: C12D.start, title: C12D_ACT_TITLE, seen: C12D.start, clear: C12D.act4, chapterClear: true },
    ],
  },
  {
    // 第124回 A班: 第4部 第2章「四つの王国」（中の 番号は 13。表示は chapterLabel で「第2章」）。
    //   第1〜3幕は すきな じゅんの 国（anyOrder）: どの 国の 題の 画面を 見ても 章が 始まる（start が 国の はじまりの ならび）。
    //   幕は「はじめて いて まだ クリアして いない 国」（なければ さいごに 始めた 国）。国の 表（maps/c13-flags.js）に 足すと ここにも 出る
    n: C13_CHAPTER, part: 4, start: C13_STARTS, clear: null, title: C13_TITLE_TEXT, anyOrder: true,
    acts: [
      ...C13_KINGDOMS.map((k) => ({ n: k.n, start: k.start, title: k.title, seen: k.start, clear: k.clear })),
      // 第127回 A班: 第4幕（水の 都の 王の 間で 使いの 話を 聞いて 題の 画面を 見た あと）。第2章の さいごの 幕（クリアで「第4部 第2章」の クリア）
      { n: 4, start: C13D.start, title: C13D_ACT_TITLE, seen: C13D.start, clear: C13D.act4, chapterClear: true },
    ],
  },
  {
    // 第140回 A班: 第4部 第3章「わけあう日」（中の 番号は 14。表示は chapterLabel で「第3章」）。
    //   湖の 南の 岸で 霧の 前の 石の 台を 見て 題の 画面を 見た あと（c14a_start。幕が 開くまでは だれも 持たない）
    n: 14, part: 4, start: C14A.start, clear: C14D.clear, title: C14_CHAPTER_TITLE,
    acts: [
      { n: 1, start: C14A.start, title: C14A_ACT_TITLE, seen: C14A.start, clear: C14A.act1 },
      { n: 2, start: C14B.start, title: C14B_ACT_TITLE, seen: C14B.start, clear: C14B.act2 }, // 第146回 A班
      { n: 3, start: C14C.start, title: C14C_ACT_TITLE, seen: C14C.start, clear: C14C.act3 }, // 第147回 A役
      { n: 4, start: C14D.start, title: C14D_ACT_TITLE, seen: C14D.start, clear: C14D.act4 }, // 第148回 A役
    ],
  },
  {
    // 第150回: 第5部「名もない大地」第1章（中の 番号は 15。表示は chapterLabel で「第1章」）。第2章 ＝ 16・第3章 ＝ 17
    //   まつりの 村で 大きな 葉を 見て 題の 画面を 見た あと（c15a_start。幕が 開くまでは だれも 持たない）
    n: 15, part: 5, start: C15A.start, clear: PART5_C15D_OPEN ? C15D.clear : null, title: C15_CHAPTER_TITLE,
    acts: [
      { n: 1, start: C15A.start, title: C15A_ACT_TITLE, seen: C15A.start, clear: C15A.act1 },
      ...(PART5_C15B_OPEN ? [{ n: 2, start: C15B.start, title: C15B_ACT_TITLE, seen: C15B.start, clear: C15B.act2 }] : []), // 第154回: 開いた 幕だけ
      ...(PART5_C15C_OPEN ? [{ n: 3, start: C15C.start, title: C15C_ACT_TITLE, seen: C15C.start, clear: C15C.act3 }] : []),
      ...(PART5_C15D_OPEN ? [{ n: 4, start: C15D.start, title: C15D_ACT_TITLE, seen: C15D.start, clear: C15D.act4 }] : []),
    ],
  },
  ...(PART5_C16A_OPEN ? [{
    // 第2章（中の 番号は 16）。第2・3幕は すきな じゅんの 山（anyOrder: 始めて いて まだ クリアして いない 山）
    n: 16, part: 5, start: C16A.start, clear: PART5_C16D_OPEN ? C16D.act4 : null, title: '燃える氷', anyOrder: true,
    acts: [
      ...(PART5_C16A_OPEN ? [{ n: 1, start: C16A.start, title: C16A_ACT_TITLE, seen: C16A.start, clear: C16A.act1 }] : []),
      ...(PART5_C16B_OPEN ? [{ n: 2, start: C16B.start, title: C16B_ACT_TITLE, seen: C16B.start, clear: C16B.act2 }] : []),
      ...(PART5_C16C_OPEN ? [{ n: 3, start: C16C.start, title: C16C_ACT_TITLE, seen: C16C.start, clear: C16C.act3 }] : []),
      ...(PART5_C16D_OPEN ? [{ n: 4, start: C16D.start, title: C16D_ACT_TITLE, seen: C16D.start, clear: C16D.act4, chapterClear: true }] : []),
    ],
  }] : []),
  ...(PART5_C17A_OPEN ? [{
    // 第3章（中の 番号は 17）
    n: 17, part: 5, start: C17A.start, clear: PART5_C17D_OPEN ? C17D.clear : null, title: '落ちてきた星',
    acts: [
      ...(PART5_C17A_OPEN ? [{ n: 1, start: C17A.start, title: C17A_ACT_TITLE, seen: C17A.start, clear: C17A.act1 }] : []),
      ...(PART5_C17B_OPEN ? [{ n: 2, start: C17B.start, title: C17B_ACT_TITLE, seen: C17B.start, clear: C17B.act2 }] : []),
      ...(PART5_C17C_OPEN ? [{ n: 3, start: C17C.start, title: C17C_ACT_TITLE, seen: C17C.start, clear: C17C.act3 }] : []),
      ...(PART5_C17D_OPEN ? [{ n: 4, start: C17D.start, title: C17D_ACT_TITLE, seen: C17D.start, clear: C17D.clear, chapterClear: true }] : []),
    ],
  }] : []),
  ...(PART6_C18A_OPEN ? [{
    // 第6部 第1章（中の 番号は 18）。章・幕の 名前は、題の 札（場面 10）を 見てから
    n: 18, part: 6, start: C18A.start, clear: null, title: C18_CHAPTER_TITLE, titleSeen: C18A.act1,
    acts: [
      { n: 1, start: C18A.start, title: C18A_ACT_TITLE, seen: C18A.act1, clear: C18A.act1 },
      ...(PART6_C18B_OPEN ? [{ n: 2, start: C18B.start, title: C18B_ACT_TITLE, seen: C18B.act2, clear: C18B.act2 }] : []),
      ...(PART6_C18C_OPEN ? [{ n: 3, start: C18C.start, title: C18C_ACT_TITLE, seen: C18C.act3, clear: C18C.act3 }] : []),
      ...(PART6_C18D_OPEN ? [{ n: 4, start: C18D.start, title: C18D_ACT_TITLE, seen: C18D.act4, clear: C18D.act4 }] : []),
    ],
  }] : []),
  ...(PART6_C19A_OPEN ? [{ // 第2章（中の 番号は 19）
    n: 19, part: 6, start: C19A.start, clear: null, title: C19_CHAPTER_TITLE, titleSeen: C19A.act1,
    acts: [{ n: 1, start: C19A.start, title: C19A_ACT_TITLE, seen: C19A.act1, clear: C19A.act1 },
      ...(PART6_C19B_OPEN ? [{ n: 2, start: C19B.start, title: C19B_ACT_TITLE, seen: C19B.act2, clear: C19B.act2 }] : [])],
  }] : []),
];
const PART_NAMES = { 1: '第1部', 2: '第2部', 3: '第3部', 4: '第4部', 5: '第5部', 6: '第6部' };
// 部の はじめの 章の 中の 番号（第3部から 部の 中の 番号で 出す。第1・2部は 通しの 番号「第8章」の まま）
//   第120回 Z班: 第4部（c12〜。第1章 ＝ 12・第2章 ＝ 13・第3章 ＝ 14）
//   第150回: 第5部（c15〜）・第173回: 第6部（c18〜）
const PART_FIRST_CHAPTER = { 3: 9, 4: 12, 5: 15, 6: 18 };
export function partOfChapter(n) {
  const p = CHAPTERS.find((C) => C.n === n)?.part;
  if (p) return p;
  if (n >= PART_FIRST_CHAPTER[6]) return 6;
  if (n >= PART_FIRST_CHAPTER[5]) return 5;
  if (n >= PART_FIRST_CHAPTER[4]) return 4;
  return n >= PART_FIRST_CHAPTER[3] ? 3 : 0;
}

// 章の 表示（0 … 序章 / 1〜8 … 第○章 / 9〜11 … 第3部の 中の 番号「第1章」/ 12〜 … 第4部の 中の 番号「第1章」）
export function chapterLabel(n) {
  if (!n) return '序章';
  const first = PART_FIRST_CHAPTER[partOfChapter(n)];
  return `第${first ? n - first + 1 : n}章`;
}

// 今の 章・幕。{ part, chapter, act, label, title, actTitle, cleared }
export function storyPlace(c) {
  const f = flagFn(c);
  let ch = CHAPTERS[0];
  // 第124回 A班: start が ならびの 章（すきな じゅんの 国）は、どれか 1つで 始まる
  const begun = (C) => (Array.isArray(C.start) ? C.start.some(f) : !!C.start && f(C.start));
  for (const C of CHAPTERS) if (begun(C)) ch = C;
  let act = null;
  for (const A of ch.acts || []) if (f(A.start)) act = A;
  // すきな じゅんの 幕は、始めて いて まだ クリアして いない 幕（さいしょの 1つ）を 今の 幕に する
  if (ch.anyOrder) act = (ch.acts || []).find((A) => f(A.start) && !(A.clear && f(A.clear))) || act;
  const cleared = act?.clear ? f(act.clear) : !!(ch.clear && f(ch.clear) && ch.n > 0);
  const chName = chapterLabel(ch.n);
  const title = !ch.titleSeen || f(ch.titleSeen) ? ch.title : '';
  const actTitle = act?.title && f(act.seen) ? act.title : '';
  const parts = [ch.n === 0 ? '' : PART_NAMES[ch.part], chName, act ? `第${act.n}幕` : ''].filter(Boolean);
  // 第104回 A班: 部の さいごの 幕を クリアした 後は「第3部」の クリア
  // 第123回 A班: 章の さいごの 幕（chapterClear）を クリアした 後は「第4部 第1章」の クリア（幕の 番号を 出さない）
  const chClear = !!act?.chapterClear && cleared;
  const label = act?.partClear && cleared ? PART_NAMES[ch.part] : chClear ? parts.slice(0, -1).join(' ') : parts.join(' ');
  return { part: ch.n === 0 ? 0 : ch.part, chapter: ch.n, act: act?.n || 0, label, title, actTitle, cleared, ...(act?.partClear && cleared ? { partClear: true } : {}), ...(chClear ? { chapterClear: true } : {}) };
}

// 物語の つぎ（目標の 文・仲間の ひとこと・場所）
// 物語の ひと区切りの 文（「続きは…」を わざと 付けて いない 物）。第5部 第3章の 朝（c17d_morning）の あと。
//   つぎの 章を 足すと 目標が その 章の 文に かわる（objective17d の 先・progress.js の PART5_END）ので、ここは さわらなくて よい
const REST_OBJ = new Set([C17D_OBJ.walk]);
export function storyNext(c) {
  const obj = String(c?.objective || '');
  const specs = OBJECTIVE_TARGETS[obj];
  // 第94回 A班: すきな じゅんの 幕（目標が 2行）は 2つの 行き先を ならべる（赤・緑）
  const names = specs ? liveTargets(c, specs).map((s) => whereName(s)).filter(Boolean) : [];
  const where = obj.includes('\n') ? [...new Set(names)].join('／') : names[0] || '';
  const talk = OBJECTIVE_TALK[obj];
  const hint = talk ? talk.kind || '' : '';
  // 今は 物語の 先が ない（「続きはアップデートで！」か、物語の ひと区切りの 文）
  const end = /アップデート/.test(obj) || REST_OBJ.has(obj);
  return { objective: obj, where, hint, end };
}

// ───────────── 2. のこって いる こと（しくみごとの 進みぐあい）─────────────
// 1つの しくみ: { id, name, now, total（ない ときは null）, unit, note, where, items: [{ name, where, state, right }] }
//   state … 'done'（すんだ）・'now'（とちゅう・受けている）・'open'（できる）・'wait'（まだ）・'unknown'（？？？）
const STATE_ORDER = { now: 0, open: 1, wait: 2, unknown: 3, done: 4 };
const byState = (a, b) => STATE_ORDER[a.state] - STATE_ORDER[b.state];

const BOARD_WHERE = () => npcWhere('fq_board') || 'ルミナの町';

// お仕事いらい・より道（data/subquest-hints.js の 一らん。開いた 物だけ）
function questRows(c, board) {
  const f = flagFn(c);
  const ready = new Set(subQuests(c).filter((q) => q.ready).map((q) => q.name));
  // 職業クエスト 2.0: 前の お仕事いらい（retired）は 受けた・おわった 物だけ
  return subQuestHints().filter((q) => !!q.board === board && q.open.every(f) && (!q.retired || f(q.done) || subQuestStarted(c, q))).map((q) => {
    const done = f(q.done);
    const started = !done && subQuestStarted(c, q);
    const right = done ? 'すんだ' : ready.has(q.name) ? '報告できる' : started ? '受けている' : '受けられる';
    const can = board && q.roots && !done && !started ? ((q.jq ? inLine(c, q.roots) : jobLine(q.roots).has(c?.job)) ? '（今の職業かマスターした職業で解決できそう）' : `（${q.job}の職業）`) : '';
    return { id: q.id, name: q.name, where: `${q.place}・${q.who}${can}`, state: done ? 'done' : started ? 'now' : 'open', right };
  });
}

function boardTrack(c) {
  const items = questRows(c, true);
  if (!items.length) return null;
  const done = items.filter((x) => x.state === 'done').length;
  return {
    id: 'board', name: 'お仕事いらい', now: done, total: items.length, unit: 'こ', where: `${BOARD_WHERE()}のお仕事いらい板`,
    note: '張り紙を読むと、だれに会えば始まるか分かる。', items: items.sort(byState),
  };
}

function sideTrack(c) {
  const items = questRows(c, false);
  if (!items.length) return null;
  const done = items.filter((x) => x.state === 'done').length;
  return { id: 'side', name: '寄り道（たのまれごと）', now: done, total: items.length, unit: 'こ', where: '', note: '町や村で、困っている人の話を聞こう。', items: items.sort(byState) };
}

// サファラ闘技場（物語で 開いた ランクだけ。王者の 名前は 出さない）
function arenaTrack(c) {
  const f = flagFn(c);
  if (!arenaOpen(f)) return null;
  const ranks = ARENA_RANKS.filter((R) => !R.needFlag || f(R.needFlag));
  const items = ranks.map((R) => {
    const done = rankCleared(c, R.rank);
    const ok = rankOpen(R.rank, f, c).ok;
    return { name: rankLabel(R.rank), where: `おすすめLv${R.lv}`, state: done ? 'done' : ok ? 'open' : 'wait', right: done ? '勝ち抜いた' : ok ? 'ちょうせんできる' : 'まだ' };
  });
  return {
    id: 'arena', name: 'サファラ闘技場', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: 'ランク',
    where: `${npcWhere('arena_desk') || '王都サファラ'}の闘技場`, note: '1つのランクは3連戦。物語を進めると、上のランクが開く。', items,
  };
}

// モンスター闘技場
function monArenaTrack(c) {
  const f = flagFn(c);
  if (!f(MONARENA_OPEN_FLAG)) return null;
  const ranks = MONARENA_RANKS.filter((R) => f(R.need));
  const items = ranks.map((R) => {
    const done = monRankCleared(c, R.rank);
    const ok = monRankOpen(R.rank, f, c).ok;
    return { name: `ランク${R.rank}「${R.title}」`, where: `魔物のおすすめLv${R.lv}`, state: done ? 'done' : ok ? 'open' : 'wait', right: done ? '勝ち抜いた' : ok ? 'ちょうせんできる' : 'まだ' };
  });
  if (!items.length) return null;
  return {
    id: 'monarena', name: 'モンスター闘技場', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: 'ランク',
    where: 'ルミナの町の東門を出てすぐ北の、モンスター闘技場', note: '育てた魔物4ひきで戦う3連戦。', items,
  };
}

// 宝の地図（ふかさ ＝ 持っている 地図の いちばん 高い レベル）とカジノの 段
//   第80回 C: 分母は 今 手に入る 地図の 上限（第8章クリアで 45 → 50。data/treasure.js の tmLvCap）
function tmapTrack(c) {
  const maps = Array.isArray(c?.treasureMaps) ? c.treasureMaps.filter((t) => t && Number.isFinite(t.lv)) : [];
  const clears = tmClearCount(c);
  if (!c?.flags?.tm_intro && !maps.length && !clears) return null;
  const best = Math.max(0, ...maps.map((t) => t.lv));
  const tier = tierInfo(c);
  const left = maps.filter((t) => !t.cleared).sort((a, b) => a.lv - b.lv);
  const items = left.map((t) => ({ name: tmTitle(t), where: tmPlaceShort(t), state: t.found ? 'now' : 'open', right: t.found ? '洞窟が開いた' : 'まだほっていない' }));
  const casino = tier.tier >= TIER_MAX ? `カジノの段：${tier.name}（一番上）` : `カジノの段：${tier.name}（つぎの段まで、あと${tier.left}まい）`;
  return {
    id: 'tmap', name: '宝の地図', now: best, total: tmLvCap(c), unit: 'Lv', where: '地図の場所で地面を調べる',
    note: `宝をほった地図：${clears}まい\n${casino}`, items,
  };
}

// ひみつのダンジョン（終わりが ない ので、つぎの 番人の 階までの 棒）
function sdTrack(c) {
  if (!c?.flags?.[SD_OPEN_FLAG]) return null;
  const r = sdRecordOf(c);
  const goal = (Math.floor(r.best / SD_GUARD_EVERY) + 1) * SD_GUARD_EVERY;
  return {
    id: 'sd', name: 'ひみつのダンジョン', now: r.best, total: goal, unit: '階', where: 'ルミナの町の南門の近く',
    note: `一番深い所：${r.best ? `${r.best}階` : 'まだ入っていない'}${r.save ? `\n記録した階：${r.save}階` : ''}\n10階ごとに番人がいる。`, items: [],
  };
}

// 職業（ついた ことの ある 職業だけ。まだ ついて いない 職業の 名前・なりかたは 出さない）
function jobsTrack(c) {
  const ids = Object.keys(c?.jobs || {}).filter((id) => JOBS[id]);
  if (!ids.length) return null;
  const items = ids.map((id) => {
    const lv = c.jobs[id]?.lv || 1;
    const done = lv >= JOB_MAX_LEVEL;
    return { name: jobLabel(id, c), where: id === c.job ? '今の職業' : '', state: done ? 'done' : id === c.job ? 'now' : 'open', right: done ? `マスター（Lv${lv}）` : `Lv${lv}/${JOB_MAX_LEVEL}` };
  }).sort(byState);
  return {
    id: 'jobs', name: '職業のマスター', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: 'こ',
    where: `${npcWhere('priestess') || 'ルミナの町'}の神殿`, note: 'ついたことのある職業の数。マスターすると、新しい職業への道が開くことがある。', items,
  };
}

// 職業の 試練（超級職より 上の 職業だけ。物語で まだ 受けられない 試練は 数に 入れない）
function trialsTrack(c) {
  const ids = Object.keys(c?.jobs || {}).filter((id) => JOBS[id] && trialJob(id));
  if (!ids.length) return null;
  const f = flagFn(c);
  const per = TRIALS.filter((T) => !T.flag || f(T.flag)).length;
  const items = ids.map((id) => {
    const n = Math.min(per, trialsCleared(id, c.jobs[id]));
    const st = trialState(c, id);
    // 第118回 K6: 修行の 段は なくした（「途中」は ない。受けられる ＝ すぐ 師匠のまぼろしと 戦える）
    const right = n >= per ? `${n}/${per}すんだ` : st.canTake ? `${st.next.name}を受けられる` : `${n}/${per}`;
    return { name: jobLabel(id, c), where: st.why === 'lv' ? `職業Lv${st.next.needLv}で受けられる` : '', state: n >= per ? 'done' : st.canTake ? 'open' : 'wait', right };
  }).sort(byState);
  return {
    id: 'trials', name: '職業の試練', now: ids.reduce((s, id) => s + Math.min(per, trialsCleared(id, c.jobs[id])), 0), total: ids.length * per, unit: 'こ',
    where: `${npcWhere('trial_keeper') || 'ルミナの町'}の試練の番人`, note: '試練を越えると、職業レベルの上限が上がる。', items,
  };
}

// 幻の職業（名前を 知らない 物は ？？？。条件は 幻の書で）
function phantomTrack(c) {
  const rows = phantomBook(c);
  if (!rows.some((r) => r.known)) return null;
  const items = rows.map((r) => (r.known
    ? { name: r.name, where: '', state: r.got ? 'done' : r.ready ? 'open' : 'now', right: r.got ? 'なった' : r.ready ? 'なれる！' : `条件${r.conds.filter((x) => x.done).length}/${r.conds.length}` }
    : { name: '？？？', where: '', state: 'unknown', right: '' })).sort(byState);
  return {
    id: 'phantom', name: '幻の職業', now: rows.filter((r) => r.got).length, total: rows.length, unit: 'こ',
    where: `${npcWhere('priestess') || 'ルミナの町'}の神殿`, note: '詳しい条件は、メニューの「幻の書」で見られる。', items,
  };
}

// 限界とっぱ（第65回）… 第117回 G1班で 新しくは できなく した（家族が 決めた）ので、しおりにも 出さない（TRACK_IDS の 'limit' は 前の 設定の ため のこす）
function limitTrack() {
  return null;
}

// 魔物ずかん（メニューの 図鑑と おなじ 数え方）・仲間・配合
function zukanTrack(c) {
  const order = bestiaryCounted(MONSTERS);
  const bs = c?.bestiary || {};
  const kills = c?.kills || {};
  let seen = 0, friend = 0, bred = 0;
  for (const sp of order) {
    const b = bs[sp] || {};
    const fr = (b.friend || 0) > 0;
    const br = (b.bred || 0) > 0;
    if ((b.seen || 0) > 0 || (kills[sp] || 0) > 0 || fr || br) seen++;
    if (fr) friend++;
    if (br) bred++;
  }
  return {
    id: 'zukan', name: '魔物図鑑', now: seen, total: order.length, unit: 'しゅ', where: 'メニューの「図鑑」',
    note: `仲間にした魔物：${friend}しゅ\n配合で生んだ魔物：${bred}しゅ`, items: [],
    extra: [{ name: '仲間にした魔物', right: `${friend}しゅ` }, { name: '配合で生んだ魔物', right: `${bred}しゅ` }],
  };
}

// 小さなメダル（メダル王の つぎの ごほうびまで）
function medalTrack(c) {
  const found = medalsFound(c);
  if (!found) return null;
  const given = medalsGiven(c);
  const held = medalsHeld(c);
  const next = nextMedalReward(c);
  return {
    id: 'medal', name: '小さなメダル', now: given + held, total: next ? next.at : given + held, unit: 'まい', where: npcWhere('medal_king') || 'メダル王の城',
    note: `見つけたメダル：${found}まい\nメダル王にわたした：${given}まい\n${next ? `つぎのごほうびは${next.at}まいで` : '今もらえるごほうびは、全部もらった'}`, items: [],
  };
}

// ダンジョンの 宝箱（宝箱を 1つでも 開けた ダンジョンだけ。開ける 前の ダンジョンは 数えない）
function chestGroups(c) {
  const f = flagFn(c);
  const opened = c?.chests || {};
  const groups = new Map();
  for (const m of Object.values(MAPS)) {
    if (m.kind !== 'dungeon' || !m.chests?.length) continue;
    const key = String(m.name || m.id).split('　')[0];
    const g = groups.get(key) || { name: key, total: 0, open: 0 };
    for (const ch of m.chests) {
      if (!condOk(ch.show, f) && !opened[ch.id]) continue;
      g.total++;
      if (opened[ch.id]) g.open++;
    }
    groups.set(key, g);
  }
  return [...groups.values()].filter((g) => g.open > 0 && g.total > 0);
}
function chestTrack(c) {
  const groups = chestGroups(c);
  if (!groups.length) return null;
  const items = groups.map((g) => ({ name: g.name, where: '', state: g.open >= g.total ? 'done' : 'now', right: g.open >= g.total ? '全部開けた' : `あと${g.total - g.open}こ` })).sort(byState);
  return {
    id: 'chest', name: 'ダンジョンの宝箱', now: groups.reduce((s, g) => s + g.open, 0), total: groups.reduce((s, g) => s + g.total, 0), unit: 'こ',
    where: '', note: '宝箱を1つでも開けたダンジョンの数。', items,
  };
}

// 第88回 G4班: 作品の ガチャガチャ（店の 人に 話した あと）・七つの玉（うわさを 聞くか 1つ 見つけた あと。data/gacha-r88.js）
function gachaTrack(c) {
  if (!c?.flags?.r88_gacha_seen) return null;
  const items = gachaWorks().map((w) => {
    const n = gachaPool(w).all.length, got = gachaGot(c, w);
    return { name: workName(w), where: '', state: got >= n ? 'done' : 'now', right: got >= n ? '全部そろった' : `${got}/${n}（残り${n - got}こ）` };
  }).sort(byState);
  return {
    id: 'gacha', name: '作品のガチャガチャ', now: items.filter((x) => x.state === 'done').length, total: items.length, unit: '作品', where: 'ルミナの町・王都サファラ',
    note: `1回${GACHA_PRICE}ゴールド。まだ持っていない作品の品が1つ出る（同じ品は出ない）。\n${GACHA_PITY}回続けて名品が出ないと、次は必ず名品。`, items,
  };
}
function orbTrack(c) {
  const n = orbsFound(c);
  if (!n && !c?.flags?.r88_orb_heard) return null;
  const items = ORB_PLACES.map((p) => (c?.chests?.[orbChestId(p)]
    ? { name: ITEMS[p.item]?.name || p.item, where: '', state: 'done', right: '見つけた' }
    : { name: '？？？', where: '', state: 'unknown', right: '' })).sort(byState);
  return {
    id: 'orbs', name: '七つの玉', now: n, total: ORB_PLACES.length, unit: 'つ', where: npcWhere('r88_gacha_keeper_0') || 'ルミナの町',
    note: '世界のあちこちに1つずつねむる玉。\nガチャガチャ屋が、うわさを1つずつ教えてくれる。\n7つそろえて山の上のほこらへ。', items,
  };
}

// 第78回 3-10: 家族ミッション（家族サーバーの 世界の 側の 数。ctx.missions … サーバーの 返事 world/missions.js の missionView。ひとりモードでは 出さない）
function missionTrack(c, ctx) {
  const m = ctx?.missions;
  if (!m || m.offline || !m.week) return null;
  const list = m.week.list || [];
  return {
    id: 'mission', name: '家族ミッション', now: list.filter((x) => x.done).length, total: list.length, unit: 'つ', where: 'メニューの「家族ミッション」',
    note: `今週のミッション（残り${m.week.days}日）。\n家族サーバーで、2人以上が一緒に遊ぶと進む。`,
    items: list.map((x) => ({ name: x.text, right: x.done ? '達成！' : `${x.now}/${x.need}`, state: x.done ? 'done' : 'now' })),
  };
}

const TRACKS = [missionTrack, boardTrack, sideTrack, arenaTrack, monArenaTrack, tmapTrack, sdTrack, limitTrack, phantomTrack, jobsTrack, trialsTrack, zukanTrack, medalTrack, chestTrack, gachaTrack, orbTrack];
export const TRACK_IDS = ['mission', 'board', 'side', 'arena', 'monarena', 'tmap', 'sd', 'limit', 'phantom', 'jobs', 'trials', 'zukan', 'medal', 'chest', 'gacha', 'orbs'];
// 第88回 G3班: まぼろしの回廊（職業の 試練の つぎ）
TRACKS.splice(TRACKS.indexOf(trialsTrack) + 1, 0, rivalTrack);
TRACK_IDS.splice(TRACK_IDS.indexOf('trials') + 1, 0, 'rival');
// 第88回 G9班: ドラゴンボール（七つの玉の つぎ）
TRACKS.splice(TRACKS.indexOf(orbTrack) + 1, 0, dballTrack);
TRACK_IDS.splice(TRACK_IDS.indexOf('orbs') + 1, 0, 'dballs');

export function shioriTracks(c, ctx = {}) {
  const out = [];
  for (const fn of TRACKS) {
    const t = fn(c || {}, ctx || {});
    if (t) out.push(t);
  }
  return out;
}

// ───────────── 3. おすすめ（3つまで。物語 1つ と より道）─────────────
// { kind: 'story' | 'side', text, where, go（えらんだ ときに 開く しくみの id）}
export const REC_MAX = 3;
function sideRecs(c, tracks) {
  const f = flagFn(c);
  const T = Object.fromEntries(tracks.map((t) => [t.id, t]));
  const out = [];
  const push = (go, text, where) => { if (!out.some((r) => r.go === go)) out.push({ kind: 'side', text, where, go }); };
  // 1. 報告できる たのまれごと
  const boardNames = new Set(subQuestHints().filter((q) => q.board).map((q) => q.name));
  const ready = subQuests(c).find((q) => q.ready);
  if (ready) push(boardNames.has(ready.name) ? 'board' : 'side', `たのまれごと「${ready.name}」を報告できます`, npcWhere(ready.who));
  // 2. 幻の職業に なれる
  const ph = T.phantom?.items.find((x) => x.state === 'open');
  if (ph) push('phantom', `幻の職業「${ph.name}」になれます`, T.phantom.where);
  // 3. メダル王の ごほうび
  if (T.medal && T.medal.now >= T.medal.total && nextMedalReward(c)) push('medal', 'メダル王から、ごほうびがもらえます', T.medal.where);
  // 4. 職業の 試練（今の 職業）
  const st = c?.job && JOBS[c.job] ? trialState(c, c.job) : null;
  // 第118回 K6: 受けられる ＝ すぐ 師匠のまぼろしと 戦える
  if (st?.canTake) push('trials', `${jobLabel(c.job, c)}の${st.next.name}で、師匠のまぼろしと戦えます`, T.trials?.where || '');
  // 4.5 第88回 G3班: まぼろしの回廊で ちょうせん できる ライバル
  const rv = T.rival ? rivalRec(c) : null;
  if (rv) push('rival', rv.text, rv.where);
  // 5. 闘技場の つぎの ランク
  const ar = T.arena?.items.find((x) => x.state === 'open');
  if (ar) push('arena', `サファラ闘技場の${ar.name}に、挑戦できます`, T.arena.where);
  const mr = T.monarena?.items.find((x) => x.state === 'open');
  if (mr) push('monarena', `モンスター闘技場の${mr.name}に、挑戦できます`, T.monarena.where);
  // 6. 受けられる お仕事いらい・より道
  const avail = availableSubQuests(c);
  const board = avail.filter((q) => q.board);
  if (board.length) {
    const mine = board.filter((q) => q.roots && (q.jq ? inLine(c, q.roots) : jobLine(q.roots).has(c?.job))).length;
    push('board', `受けられるお仕事いらいが${board.length}つあります${mine ? `（今の職業で解決できそうなのが${mine}つ）` : ''}`, T.board?.where || BOARD_WHERE());
  }
  const side = avail.filter((q) => !q.board);
  if (side.length) push('side', `困っている人が${side.length}人います`, side[0].place);
  // 7. 限界とっぱ（第117回 G1班で なくした）
  // 8. まだ ほって いない 宝の地図
  if (T.tmap?.items.length) push('tmap', `まだ宝をほっていない地図が${T.tmap.items.length}まいあります`, T.tmap.items[0].where);
  // 9. 今の 職業が もう 上がらない（試練も ない）
  const cur = c?.jobs?.[c?.job];
  if (cur && (cur.lv || 1) >= JOB_MAX_LEVEL && (!st || st.why === 'tier' || st.all)) push('jobs', `${jobLabel(c.job, c)}はマスターずみ。神殿で、ほかの職業にもなってみよう`, T.jobs?.where || '');
  // 10. 宝箱の のこり
  const ch = T.chest?.items.find((x) => x.state === 'now');
  if (ch) push('chest', `${ch.name}に、まだ開けていない宝箱があります`, ch.name);
  // 第88回 G4班: 七つの玉が ぜんぶ 見つかった（まだ 竜神の玉に かえて いない）
  if (T.orbs && SEVEN_ORBS.every((id) => ownsR88(c, id))) push('orbs', '七つの玉がそろいました。山の上のほこらへ行ってみよう', '');
  // 第88回 G9班: ドラゴンボールが 7つ そろった（神龍の さいだんへ）
  if (T.dballs && ballsAll(c)) push('dballs', 'ドラゴンボールが7つそろいました。星見の丘の祭壇へ行ってみよう', '星見の丘');
  // 11. ひみつのダンジョン
  if (T.sd && f(SD_OPEN_FLAG)) push('sd', `秘密のダンジョンの${T.sd.total}階をめざそう`, T.sd.where);
  return out;
}

export function shioriRecs(c, tracks = shioriTracks(c)) {
  const next = storyNext(c);
  const out = [];
  if (next.objective && !next.end) {
    out.push({ kind: 'story', text: next.where ? `物語のつぎの場所は「${next.where}」です` : '物語のつぎの目標があります', where: next.where, go: 'story' });
  }
  for (const r of sideRecs(c, tracks)) {
    if (out.length >= REC_MAX) break;
    out.push(r);
  }
  return out;
}

// ───────────── まとめ ─────────────
// ctx.missions … 家族ミッション（client/ui/missions.js が サーバーに 聞いた 物。なければ 出さない）
export function shioriOf(c, ctx = {}) {
  const ch = c || {};
  const tracks = shioriTracks(ch, ctx);
  return { story: { ...storyPlace(ch), ...storyNext(ch), bossHints: bossHintsSeen(ch) }, tracks, recs: shioriRecs(ch, tracks) };
}

// 1行の 数（「12/32」）。total が ない ときは now だけ
export function trackCount(t) {
  if (t.unit === 'Lv') return `Lv${t.now}/${t.total}`;
  if (t.unit === '階') return `${t.now}階`;
  return t.total === null || t.total === undefined ? `${t.now}${t.unit}` : `${t.now}/${t.total}`;
}
// 棒の 長さ（0〜1）
export function trackRate(t) {
  if (!t.total) return 0;
  return Math.max(0, Math.min(1, t.now / t.total));
}

// 第88回 G9班: ドラゴンボール（1つ 見つけるか、ドラゴンレーダーを 持つか、ねがった ことが ある 時から）
//   ドラゴンレーダーを 持って いると、まだの 玉の 地方が わかる。ねがいの あとは、また 集められるまでの 日数
function dballTrack(c, ctx) {
  const n = ballsFound(c);
  const radar = hasRadar(c);
  const wished = Number(c?.flags?.[WISH_N_FLAG]) || 0;
  if (!n && !radar && !wished) return null;
  const items = DB_PLACES.map((p) => (c?.chests?.[dbChestId(p)]
    ? { name: ITEMS[p.item]?.name || p.item, where: p.where, state: 'done', right: '見つけた' }
    : { name: '？？？', where: radar ? p.area : '', state: 'unknown', right: radar ? 'レーダーに反応' : '' })).sort(byState);
  const wait = c?.flags?.[WISH_AT_FLAG] ? wishWaitLeft(c, ctx?.now || Date.now()) : 0;
  const note = [
    '世界のダンジョンの宝箱に、1つずつねむる7つの玉。',
    radar ? 'ドラゴンレーダーで、まだの玉の地方が分かる。' : 'ドラゴンレーダーがあれば、玉の地方が分かる。',
    '7つそろえて星見の丘の祭壇へ。願いを1つかなえてもらえる。',
    ...(wished ? [`これまでの願い ${wished}回。`] : []),
    ...(wait > 0 ? [`玉は石になってねむっている。また集められるのは、${wishWaitDays(wait)}日くらいあと。`] : []),
  ].join('\n');
  return { id: 'dballs', name: 'ドラゴンボール', now: n, total: DB_PLACES.length, unit: 'つ', where: '星見の丘', note, items };
}
