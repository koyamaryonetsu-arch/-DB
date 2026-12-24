// 第4部 第3章 第2幕の 祭りの、軽い 戦い（第146回 A班。docs/plan-part4.md の 17-1 の 場面 2）
// 今 ある 魔物（第1幕の ころがりダル … data/monsters-c14a.js）の 組。負けても 全滅に しない（その 場で やり直せる）
import { C14B_FAIR_BATTLE } from '../maps/c14b-flags.js';
const FAIR_PEOPLE = { hp: [0.4, 0.7, 0.9, 1, 1], atk: [0.6, 0.85, 1, 1, 1], spd: [0.85, 1, 1, 1, 1] };
export const FIXED_C14B_FAIR = {
  [C14B_FAIR_BATTLE]: { group: [['c14a_barrel', 3, 3]], bg: 'c14a_road', bgm: 'battle4', canFlee: false, loseOk: true, people: FAIR_PEOPLE },
};
