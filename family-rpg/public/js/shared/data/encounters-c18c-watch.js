// 第6部 第1章 第3幕 より道3「夜の屋根番」の 戦い（しかけの 係。しくみは world/c18c-watch.js）※ ネタバレ注意
//   虫は、帆の 上の 出現表（戦いの 係）の「糸切り虫」。見つからない 間は、表から ふつうに えらぶ。新しい 魔物・新しい 戦いの しくみは 足さない
//   loseOk … 負けても お金は へらない。はしごの 下で 目を さます
import { C18C_BG, C18C_TABLE } from '../maps/c18c-flags.js';
export const YANE_ENC = 'c18c_yane', YANE_TABLE = C18C_TABLE.sail, YANE_NAME = '糸切り虫';
export const yaneNext = { group: null }; // 次の 戦いの 群れ（ふれた 群れ。startFixedBattle の すぐ 前に 入れる）
export const YANE_TALK = { end: null }; // 終わりの 話（data/story-c18c-play.js が 入れる。({ how, kept, lost }) => 段）
export const FIXED_C18C_WATCH = { [YANE_ENC]: { group: [], pick: () => (yaneNext.group || []).map((sp) => [sp, 1, 1]), bg: C18C_BG.sail, bgm: 'battle', canFlee: true, loseOk: true } };
