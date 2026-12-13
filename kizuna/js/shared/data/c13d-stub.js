// 第127回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c13d_pocket … かりは ゴールドン 3体（ポケット団の かわり）/ ボス c13d_shadow … かりは ゴールドン 2体（ほしがりの 影の かわり）
import { FIXED_ENCOUNTERS } from './encounters.js?v=a83bcfedeb14';
import { C13D_BATTLE } from '../maps/c13d-flags.js?v=a83bcfedeb14';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC13dStub() {
  FIXED_ENCOUNTERS[C13D_BATTLE.pocket] ||= boss('goldoon', 3);
  FIXED_ENCOUNTERS[C13D_BATTLE.shadow] ||= boss('goldoon', 2);
}
