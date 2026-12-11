// 第121回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
// ・中ボス c12b_eels … かりは ゴールドン 2体（2ひきの うつぼの かわり）/ ボス c12b_uzura … かりは ゴールドン 1体
import { FIXED_ENCOUNTERS } from './encounters.js?v=a3984d5a74f6';
import { C12B_BATTLE } from '../maps/c12b-flags.js?v=a3984d5a74f6';

const boss = (sp, n = 1, bg = 'sea') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC12bStub() {
  FIXED_ENCOUNTERS[C12B_BATTLE.eels] ||= boss('goldoon', 2, 'cave_boss');
  FIXED_ENCOUNTERS[C12B_BATTLE.uzura] ||= boss('goldoon', 1, 'cave_boss');
}
