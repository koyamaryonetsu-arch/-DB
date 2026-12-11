// 第123回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c12d_pocket … かりは ゴールドン 1体（ポケット団の ロボの かわり）/ ボス c12d_gabryu … かりは ゴールドン 2体
import { FIXED_ENCOUNTERS } from './encounters.js?v=bd2ce6914a77';
import { C12D_BATTLE } from '../maps/c12d-flags.js?v=bd2ce6914a77';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC12dStub() {
  FIXED_ENCOUNTERS[C12D_BATTLE.pocket] ||= boss('goldoon', 1);
  FIXED_ENCOUNTERS[C12D_BATTLE.gabryu] ||= boss('goldoon', 2);
}
