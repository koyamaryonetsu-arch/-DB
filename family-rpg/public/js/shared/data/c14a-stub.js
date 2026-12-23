// 第140回 A班: B班（戦いと 品）が 入るまでの かりの 戦い（テストと ブラウザの 道具だけが 読む。合わせる 時に 消す）
// ※ 本体（maps・data・world・client）は この ファイルを 読まない
import { FIXED_ENCOUNTERS } from './encounters.js';
import { C14A_BATTLE } from '../maps/c14a-flags.js';

const boss = (sp, n = 1, bg = 'cave_boss') => ({ group: [[sp, n, n]], bg, bgm: 'boss', canFlee: false, boss: true });
export function installC14aStub() {
  FIXED_ENCOUNTERS[C14A_BATTLE.rat] ||= boss('goldoon', 2);
  FIXED_ENCOUNTERS[C14A_BATTLE.piper] ||= boss('goldoon', 3);
}
