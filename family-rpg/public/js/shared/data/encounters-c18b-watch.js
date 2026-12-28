// 第6部 第1章 第2幕 より道3「夜の山番」の 戦い（しかけの 係。しくみは world/c18b-watch.js）※ ネタバレ注意
//   群れは びんの 山の 出現表（C18B_TABLE.bottle。戦いの 係）から 1組ぶん（2組 重ねると 4人で 1分・2人で 2分を こえ、5分の めやすに とどかない。tools/sim-ch18.mjs zako で はかった）。新しい 魔物・新しい 戦いの しくみは 足さない
//   loseOk … 負けても お金は へらない。入口で 元気に なって、もう 一回か 帰るかを 選ぶ
import { C18B_BG, C18B_TABLE } from '../maps/c18b-flags.js';
export const YAMA_ENC = 'c18b_yama', YAMA_TABLE = C18B_TABLE.bottle, YAMA_MAX = 4; // 1つの 群れの 数の 上限
export const yamaNext = { group: null }; // 次の 戦いの 群れ（ふれた 群れ。startFixedBattle の すぐ 前に 入れる）
export const YAMA_TALK = { end: null }; // 終わりの 話（data/story-c18b-play.js が 入れる。(how) => 段）
export const FIXED_C18B_WATCH = { [YAMA_ENC]: { group: [], pick: () => (yamaNext.group || []).map((sp) => [sp, 1, 1]), bg: C18B_BG.bottle, bgm: 'battle', canFlee: true, loseOk: true } };
