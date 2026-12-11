// 第122回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c12c_bubble … かりは ゴールドン 1体（あわの ロボの かわり）/ ボス c12c_waidam … かりは ゴールドン 2体
import { FIXED_ENCOUNTERS } from './encounters.js?v=9882236ef485';
import { C12C_BATTLE } from '../maps/c12c-flags.js?v=9882236ef485';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC12cStub() {
  FIXED_ENCOUNTERS[C12C_BATTLE.bubble] ||= boss('goldoon', 1);
  FIXED_ENCOUNTERS[C12C_BATTLE.waidam] ||= boss('goldoon', 2);
}
