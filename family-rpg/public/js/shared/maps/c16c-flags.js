// 第5部「名もない大地」第2章「燃える氷」第3幕「氷の山」の フラグ・名前の 約束（第157回 物語の 係）
// ※ ネタバレ注意（docs/plan-part5-ch2.md）。第3幕 ＝ c16c。名前は scratchpad/r157/common.md と 同じ。2つの 山は 好きな 順・家族で 分かれても よい（始まる 条件は どちらも 第1幕の おわり）
// 第1幕の ファイル（c16a-flags.js）は 読まない（べつの 係が 作って いる。約束は この 印 1つ だけ）
export const PART5_C16C_OPEN = false;
export function hideC16c(table, add, open = PART5_C16C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
export const C16C_NEED = 'c16_act1';

// ───── 物語の すすみぐあい（幕の 中の 線）─────
export const C16C = {
  start: 'c16c_start', // 氷の 山に 来た（題）
  wool: 'c16c_wool_met', // 毛の 竜の 群れに 会った
  door: 'c16c_door', // 火種を ともして、氷の 戸が 開いた
  slope: 'c16c_slope', // 灯りの 坂を 下りた
  cave: 'c16c_cave', // 息の 文字の 洞くつを ぬけた
  boss: 'c16c_boss', // モフ大王
  act3: 'c16_act3', // 氷の 根が 開いた（第3幕 クリア）
};
export const C16C_LINE = Object.values(C16C);

export const C16C_MAP = {
  foot: 'c16c_1', // 氷の 戸・灯りの 坂（渡し台）
  cave: 'c16c_2', // 息の 文字の 洞くつ
  hall: 'c16c_3', // 大王の 広間
};
export const C16C_MAP_IDS = Object.values(C16C_MAP);
export const C16C_ACT_TITLE = '氷の山';
export const C16C_GO_OBJ = '谷の東の、青い山へ行ってみよう';
export const C16C_END_OBJ = '赤い山と青い山の根が、つながる所へ…（続きはアップデートで！）';

// ───── 魔物・戦い（戦いの 係。名前は common.md）─────
export const C16C_REGION = 8;
export const C16C_MON_PREFIX = 'c16c_';
export const C16C_BATTLE = { mofu: 'c16c_mofu' };
export const C16C_TABLE = { slope: 't16c_slope', cave: 't16c_cave' };
export const C16C_LV = { slope: 165, cave: 166, mofu: 167 };
export const C16C_BG = { slope: 'c16c_slope', cave: 'c16c_cave', hall: 'c16c_hall' };
export const C16C_TRACKS = { slope: 'c16c_slope', cave: 'c16c_slope', boss: 'c16c_mofu' };
