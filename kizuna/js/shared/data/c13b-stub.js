// 第125回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c13b_franken … かりは ゴールドン 1体（城の 門番の かわり）/ ボス c13b_dracul … かりは ゴールドン 2体
import { FIXED_ENCOUNTERS } from './encounters.js?v=9dd8a46ba8ff';
import { C13B_BATTLE } from '../maps/c13b-flags.js?v=9dd8a46ba8ff';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC13bStub() {
  FIXED_ENCOUNTERS[C13B_BATTLE.franken] ||= boss('goldoon', 1);
  FIXED_ENCOUNTERS[C13B_BATTLE.dracul] ||= boss('goldoon', 2);
}
