// 第120回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・森の 長老 c12a_elder … かりは ゴールドン 1体 / 中ボス c12a_pocket … かりは ゴールドン 3体（ポケット団の かわり）/
//   ボス c12a_octo … かりは ゴールドン 2体（大ダコの かわり）
import { FIXED_ENCOUNTERS } from './encounters.js?v=b5f13ce0e4e4';
import { C12A_BATTLE } from '../maps/c12a-names.js?v=b5f13ce0e4e4';

const boss = (sp, n = 1, bg = 'forest') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC12aStub() {
  FIXED_ENCOUNTERS[C12A_BATTLE.elder] ||= boss('goldoon', 1, 'forest');
  FIXED_ENCOUNTERS[C12A_BATTLE.pocket] ||= boss('goldoon', 3, 'cave_boss');
  FIXED_ENCOUNTERS[C12A_BATTLE.octo] ||= boss('goldoon', 2, 'sea');
}
