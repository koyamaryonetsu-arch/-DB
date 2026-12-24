// 第5部 第3章 第3幕「名前が消える朝」の てきの くみあわせ（戦いの 係。encounters.js で まぜる）
import { C17C_TSUMA } from './monsters-c17c.js';
import { C17C_BATTLE, C17C_BG, C17C_TABLE } from '../maps/c17c-flags.js';
import './boss-hints-c17c.js'; // 負けた 時の ヒントの 文

export const ENCOUNTERS_C17C = {
  // 番号の 大地（竜たちは 浮いて ねて いる ので、船の 荷物だけ）
  [C17C_TABLE.land]: [
    { w: 4, group: [['c17c_parcel', 1, 2]] },
    { w: 2, group: [['c17c_parcel', 1, 1], ['c17b_petal', 1, 1]] },
    { w: 1, group: [['c17c_parcel', 1, 1], ['c17b_lamp', 1, 1]] },
  ],
};
// きまった 戦い。台本は ['battle', 'c17c_tsumamia']。たおさない（HP 1 で つめを 開く ＝ 勝ち）。にげられない
export const FIXED_C17C = { [C17C_BATTLE.tsuma]: { group: [[C17C_TSUMA, 1, 1]], bg: C17C_BG.sky, bgm: 'c17_mid', canFlee: false, boss: true } };
export const ZONE_BG_C17C = { [C17C_TABLE.land]: C17C_BG.land };
