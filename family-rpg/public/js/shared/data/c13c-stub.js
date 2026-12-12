// 第126回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c13c_monkeys … かりは ゴールドン 3体（空とぶ 猿の 兵たちの かわり）/ ボス c13c_witch … かりは ゴールドン 2体
import { FIXED_ENCOUNTERS } from './encounters.js';
import { C13C_BATTLE } from '../maps/c13c-flags.js';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC13cStub() {
  FIXED_ENCOUNTERS[C13C_BATTLE.monkeys] ||= boss('goldoon', 3);
  FIXED_ENCOUNTERS[C13C_BATTLE.witch] ||= boss('goldoon', 2);
}
