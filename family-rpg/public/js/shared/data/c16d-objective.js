// 第5部 第2章 第4幕「燃える氷」の 目標の 文（第158回 物語の 係）※ ネタバレ注意。c16bc-objective.js から つなぐ（2つの 山が 両方 終わった あと）
import { C16D } from '../maps/c16d-flags.js';
import { C16D_MARK } from '../maps/c16d-names.js';
import { PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { objective17a } from './c17a-objective.js'; // 第159回: とびらの あとは 第3章

export const C16D_OBJ = {
  go: '根の道を、下りてみよう',
  start: '光る森の奥へ、進もう',
  swamp: '暗い沢を、わたろう',
  dark: 'ドン、ドコ、ドンの音の方へ行こう',
  heart: '心臓の石を、打とう',
  beat: '生まれた竜を、落ち着かせよう',
  boss: '谷で、二つの山の名前を考えよう',
  name: '心臓の奥の、光の下へ行ってみよう',
  act4: 'とびらの向こうは…（続きはアップデートで！）',
};
export const C16D_OBJ_ALL = Object.values(C16D_OBJ);
const ORDER = [[C16D.act4, 'act4'], [C16D.name, 'name'], [C16D.boss, 'boss'], [C16D.beat, 'beat'], [C16D.heart, 'heart'], [C16D.dark, 'dark'], [C16D_MARK.swamp, 'swamp'], [C16D.start, 'start']];
export const objective16d = (has) => (PART5_C17A_OPEN && has(C16D.act4) ? objective17a(has) : own16d(has));
const own16d = (has) => C16D_OBJ[ORDER.find(([f]) => has(f))?.[1] || 'go'];
