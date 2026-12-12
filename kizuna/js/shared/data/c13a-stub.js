// 第124回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c13a_snack … かりは ゴールドン 1体（つまみ食いの 小鬼の かわり）/ ボス c13a_grincho … かりは ゴールドン 2体
import { FIXED_ENCOUNTERS } from './encounters.js?v=41d75ba4891a';
import { C13A_BATTLE } from '../maps/c13a-flags.js?v=41d75ba4891a';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC13aStub() {
  FIXED_ENCOUNTERS[C13A_BATTLE.snack] ||= boss('goldoon', 1);
  FIXED_ENCOUNTERS[C13A_BATTLE.grincho] ||= boss('goldoon', 2);
}
