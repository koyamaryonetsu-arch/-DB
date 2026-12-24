// 第4部 第3章「わけあう日」第2幕「五つめの国」の フラグ・名前の 約束（第146回）
// ※ ネタバレ注意（docs/plan-part4.md の 17）。第2幕 ＝ c14b。名前は scratchpad/r146/common.md の「約束の名前」と 同じ
// ほかの ファイルを 読まない（maps・data・world・client・tools・test の どこからでも 読める。c14a-flags.js だけは 読んで よい）
// ★ この ファイルは B班が 戦いの 分だけ 先に 作った。物語の 印・目標の 文・マップなどは A班が 足す（A班の 物と 合わせる 時は、下の export を のこす）

// ───── 幕を 開ける 切りかえ（17-4）─────
export const PART4_C14B_OPEN = false;
// 幕が 開くまで、この 幕の 物を 一覧に 出さない（c14a-flags.js の hideC14a と おなじ 形。table[id] では 引ける）
export function hideC14b(table, add, open = PART4_C14B_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}

// ───── 物語の すすみぐあい ─────
export const C14B = {
  start: 'c14b_start', fair: 'c14b_fair', song: 'c14b_song', empty: 'c14b_empty', goose: 'c14b_goose', giant: 'c14b_giant', vow: 'c14b_vow', act2: 'c14_act2',
};

// ───── 魔物・戦い（17-3。B班）─────
export const C14B_MON_PREFIX = 'c14b_';
// 決まった 戦いの id（台本は ['battle', id]。魔物の id も 同じ）
//   goose … 中ボス「金の卵の大ガチョウ」（屋敷の 番。Lv150）/ giant … ボス「ドン・ガリガン」（屋敷の 奥。Lv151）
export const C14B_BATTLE = { goose: 'c14b_goose', giant: 'c14b_giant' };
export const C14B_SHOWMON = { goose: 'c14b_goose', giant: 'c14b_giant' };
// 出現表: stalk … 豆の木 1・2（Lv149）/ house … 雲の上の屋敷 1・2（Lv150）
export const C14B_TABLE = { stalk: 't14b_stalk', house: 't14b_house' };
export const C14B_LV = { stalk: 149, house: 150, goose: 150, giant: 151 };
// 戦いの 背景（C班。client/render/c14b-bg.js）: 豆の木・屋敷・屋敷の 奥の 広間
export const C14B_BG = { stalk: 'c14b_stalk', house: 'c14b_house', hall: 'c14b_hall' };
// 曲（F班）。中ボスは 今 ある 中ボスの 曲
export const C14B_TRACKS = { fair: 'c14b_fair', empty: 'c14b_empty', stalk: 'c14b_stalk', house: 'c14b_house', giant: 'c14b_giant', vow: 'c14b_vow', goose: 'c13_nibble' };
