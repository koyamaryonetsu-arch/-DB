// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第2幕「五つめの国」の フラグ・名前の 約束（第146回 A班 … まとめ役）
// ※ ネタバレ注意（docs/plan-part4.md の 15・17）。第2幕 ＝ c14b
// c14a-flags.js の ほかは 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// A（世界と 物語）・B（戦いと 品）・C（絵）・F（曲）の 係は、ここの 名前を 使う（scratchpad/r146/common.md の「約束の名前」と 同じ）
import { C14A } from './c14a-flags.js';

// ───── 幕を 開ける 切りかえ（17-4）─────
// ★ A班が さいごに（B・C・F を 取りこんで つなぐ 時に）true に する。
//   false … 今の まま（第1幕を クリアした 人の 目標は「五十年前の、わけあう日へ（続きはアップデートで！）」）
//   true  … 第1幕を クリアした 人の 目標が「空の台の前で、時の砂時計を使おう」に かわる（data/story-c14.js の 1か所）
export const PART4_C14B_OPEN = false;

// 幕が 開くまで、この 幕の 物を 一覧に 出さない（c14a-flags.js の hideC14a と 同じ 形）: table の うち add の 物を Object.keys・entries に 出ない 形に する
export function hideC14b(table, add, open = PART4_C14B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 始まる 条件（17-0）: 第1幕 クリア ─────
export const C14B_NEED = C14A.act1;

// ───── 物語の すすみぐあい（幕の 中の 線。STORY_STEPS には 入れない … data/story-c14.js）─────
export const C14B = {
  start: 'c14b_start', // 空の 台の 前で、時の砂時計を 使った（題の 画面を 見た。場面 0）
  fair: 'c14b_fair', // 50年前の 祭りに 着いて、あの子に 会った（場面 1）
  song: 'c14b_song', // 歌の つづきが 4つ そろった（場面 2）
  empty: 'c14b_empty', // 空の 荷車・大皿が 運ばれて いった・豆を 植えた（場面 3・4 の はじめ。豆の木が 開く）
  goose: 'c14b_goose', // 豆の木の 上の 中ボスに 勝った（場面 4。屋敷が 開く）
  giant: 'c14b_giant', // 屋敷の ボスに 勝って、わけを 聞いた（場面 5・6）
  vow: 'c14b_vow', // 夜の 食卓の 約束（場面 7）
  act2: 'c14_act2', // 今の 村（場面 8・第2幕 クリア）
};
export const C14B_LINE = [C14B.start, C14B.fair, C14B.song, C14B.empty, C14B.goose, C14B.giant, C14B.vow, C14B.act2];

// ───── 歌の つづき 4つ（すきな じゅん。家族で 分かれて 同時に。フラグは リーダーの もの）─────
export const C14B_VERSE = { water: 'c14b_v_water', bread: 'c14b_v_bread', lamp: 'c14b_v_lamp', wind: 'c14b_v_wind' };
export const C14B_VERSE_KEYS = ['water', 'bread', 'lamp', 'wind'];
export const C14B_VERSES = C14B_VERSE_KEYS.map((k) => C14B_VERSE[k]);

// ───── 題の 画面の 文字 ─────
export const C14B_ACT_TITLE = '五つめの国';

// ───── 目標の 文 ─────
export const C14B_GO_OBJ = '空の台の前で、時の砂時計を使おう';
export const C14B_END_OBJ = '四つに分かれた声を、追いかけよう（続きはアップデートで！）';

// ───── 魔物（17-3。B班）─────
export const C14B_REGION = 7;
export const C14B_MON_PREFIX = 'c14b_';
// 決まった 戦いの id（台本は ['battle', id]。魔物の id も 同じ）
//   goose … 中ボス「金の卵の大ガチョウ」（豆の木 2 の 上。Lv150）/ giant … ボス「ドン・ガリガン」（屋敷 2。Lv151）
export const C14B_BATTLE = { goose: 'c14b_goose', giant: 'c14b_giant' };
//   fair … 祭りの、軽い 戦い（風に ころがって きた 樽。負けても やり直せる。data/encounters-c14b-fair.js）
export const C14B_FAIR_BATTLE = 'c14b_fair_barrel';
export const C14B_SHOWMON = { goose: 'c14b_goose', giant: 'c14b_giant' };
export const C14B_TABLE = { stalk: 't14b_stalk', house: 't14b_house' };
export const C14B_LV = { stalk: 149, house: 150, goose: 150, giant: 151 };

// ───── 戦いの 背景（C班）─────
export const C14B_BG = { stalk: 'c14b_stalk', house: 'c14b_house', hall: 'c14b_hall' };

// ───── 曲の id（F班。client/audio-c14b.js。ない 間は 鳴らない だけ）─────
export const C14B_TRACKS = {
  title: 'c14_title', // 題の 画面（第1幕と 同じ）
  fair: 'c14b_fair', // 50年前の 祭り
  empty: 'c14b_empty', // 空の 荷車（場面 3。楽器が 1つずつ いなくなる）
  stalk: 'c14b_stalk', // 豆の木
  house: 'c14b_house', // 雲の上の 屋敷
  giant: 'c14b_giant', // ボス（ドン・ガリガン）
  vow: 'c14b_vow', // 約束の 夜（場面 7・8）
  goose: 'c13_nibble', // 中ボス（今 ある 曲。第1幕の 中ボスと 同じ）
};
export const C14B_TRACK_IDS = [...new Set(Object.values(C14B_TRACKS))];
