// 第4部 第3章 第1幕の おみやげ集め（風の国）の、少し 強めの 魔物（第140回 A班。docs/plan-part4.md の 16-1）
// 今 ある 風の国の 魔物（暴れつむじ・風車カブト … data/monsters-c13c.js）の 組。負けても 全滅に しない（その 場で やり直せる）
//   強さの なおしは B班（ここの 組だけ かえる）
import { C14A_GIFT_BATTLE } from '../maps/c14a-flags.js';
// 人数で 合わせる（[1人, 2人, 3人, 4人, 5人]。店の 品・Lv146・完全オートで、1人でも 16回とも 勝つ 強さ。2分くらい）
const GIFT_PEOPLE = { hp: [0.4, 0.8, 0.9, 1, 1], atk: [0.6, 0.9, 1, 1, 1], spd: [0.85, 1, 1, 1, 1] };
export const FIXED_C14A_GIFT = {
  [C14A_GIFT_BATTLE]: { group: [['c13c_whirl', 2, 2], ['c13c_beetle', 1, 1]], bg: 'c13c_tower', bgm: 'boss', canFlee: false, loseOk: true, boss: true, people: GIFT_PEOPLE },
};
