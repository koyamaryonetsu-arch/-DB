// 第5部「名もない大地」第1章「はじめての足あと」第1幕「大きな足あと」の フラグ・名前の 約束（第150回 物語の 係 … まとめ役）
// ※ ネタバレ注意（docs/plan-part5.md）。第5部 第1章 ＝ c15。第1幕 ＝ c15a
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める）
// 物語・戦い・絵・曲の 係は、ここの 名前を 使う（scratchpad/r150/common.md の「約束の 名前」と 同じ）
// ※ 復元の 途中の 小さな 形（曲の 係が 読む 名前だけ）。物語の 係の 版が 来たら、そちらを 使う

// ───── 幕を 開ける 切りかえ ─────
// ★ 第4部の おわり（c14d）を 届けた あとで true に する。
//   false … 今の まま（第4部を クリアしても 何も 始まらない・図鑑などの 一覧にも 出ない）
//   true  … 第4部を クリアした 人の 目標が C15A_GO_OBJ に なる
export const PART5_C15A_OPEN = false;

// 幕が 開くまで、この 幕の 物を 一覧に 出さない（第4部 第3章の hideC14a と 同じ 形）: table の うち add の 物（と、きたえた 'id+1'）を
//   Object.keys・entries に 出ない 形に する。table[id] では 引ける（作りかけの 幕の テスト・道具の ため）。開けたら 何も しない
export function hideC15a(table, add, open = PART5_C15A_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 物語の すすみぐあい（幕の 中の 線。STORY_STEPS には 入れない … data/story-c15.js）─────
export const C15A = {
  start: 'c15a_start', // まつりの 村で、大きな 葉と 卵を 見た（題の 画面。場面 0）
  land: 'c15a_land', // はじまりの 海岸に 上がって、名前を つけた（場面 1・2）
  camp: 'c15a_camp', // 野営地に 火が ついた（場面 2 の おわり）
  hatch: 'c15a_hatch', // 卵が かえって、相棒に 名前を つけた（場面 3）
  grass: 'c15a_grass', // 草の 海で、首長の 足の 間を くぐった（場面 4）
  mid: 'c15a_mid', // 貝がらの どうくつの 中ボスと 仲直り（場面 5）
  boss: 'c15a_boss', // てっぺんの 主に 勝った（場面 6）
  act1: 'c15_act1', // 太鼓の 返事を 聞いた（第1幕 クリア）
};
export const C15A_LINE = [C15A.start, C15A.land, C15A.camp, C15A.hatch, C15A.grass, C15A.mid, C15A.boss, C15A.act1];

// ───── マップ ─────
export const C15A_MAP = {
  sea: 'c15a_sea', // 遠い 海（船で すすむ）
  beach: 'c15a_beach', // はじまりの 海岸（野営地を ふくむ フィールド）
  grass: 'c15a_grass', // 草の 海の 入口
  cave1: 'c15a_cave_1', // 貝がらの どうくつ（下から 上へ のぼる）
  cave2: 'c15a_cave_2',
  cave3: 'c15a_cave_3',
};
export const C15A_MAP_IDS = Object.values(C15A_MAP);
export const C15A_CAVE_MAPS = [C15A_MAP.cave1, C15A_MAP.cave2, C15A_MAP.cave3];

// ───── 曲の id（曲の 係。client/audio-c15a.js。ない 間は 鳴らない だけ）─────
export const C15A_TRACKS = {
  title: 'c15_title', // 題の 画面（第5部　名もない大地）
  land: 'c15_land', // 海岸（広くて、少し こわい）
  camp: 'c15_camp', // 野営地の 夜
  grass: 'c15_grass', // 草の 海
  shell: 'c15_shell', // 貝がらの どうくつ
  hermit: 'c15_hermit', // ボス
  buddy: 'c15_buddy', // 相棒の ふし（卵が かえる 所）
  twin: 'c13_nibble', // 中ボス（今 ある 曲）
};
export const C15A_TRACK_IDS = Object.values(C15A_TRACKS);
