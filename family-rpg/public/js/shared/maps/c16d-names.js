// 第5部 第2章 第4幕「燃える氷」の 小さな しるし・名前（第158回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { LAND, PLACE_KEYS } from '../land-names.js';
export { C16D } from './c16d-flags.js';
export const C16D_MARK = {
  swamp: 'c16d_m1', // 暗い 沢を はじめて 見た
  b1: 'c16d_m2', b2: 'c16d_m3', // 太鼓: 3分の1・3分の2 そろった（とちゅうで 切れても ここから）
  calm: 'c16d_m4', // ヒエモエに 勝った（とちゅうで 切れても ここから）
  seen: 'c16d_m5', // とびらの 場面を さいごまで 見た（1人ずつ。まだの 人は、後で 自分で とびらの 前に 立てば 見られる）
  g1: 'c16d_g1', g2: 'c16d_g2', g3: 'c16d_g3', // お礼の 品（ぬいぐるみ・ばち・ぼうし。1人 1回）
};
export const C16D_LAMPS = ['c16d_l1', 'c16d_l2', 'c16d_l3', 'c16d_l4', 'c16d_l5']; // さわると つく きのこの 灯り
export const C16D_CHEST_IDS = ['c16d_b1', 'c16d_b2', 'c16d_b3', 'c16d_b4', 'c16d_b5', 'c16d_b6'];
export const C16D_ROOT_NAME = '根の道', C16D_FOREST_NAME = '光る森', C16D_SWAMP_NAME = '暗い沢', C16D_HEART_NAME = '山の心臓', C16D_DOOR_NAME = '光の下';
// この 幕で 名前を つける 所: 2つの 山。2つで 1組（pair。同じ 番めの 案どうしが 1組）
if (!LAND.mt_red) {
  LAND.mt_red = { kind: '山', word: '赤い山', before: '赤い山', pair: 'mt_blue', ideas: ['ほかほか山', 'ドン山', 'おはよう山', 'すう山', 'とうがらし山', 'くしゃみ山', 'みかん山', 'にこにこ山', 'いただき山'] };
  LAND.mt_blue = { kind: '山', word: '青い山', before: '青い山', ideas: ['ひえひえ山', 'ドコ山', 'おやすみ山', 'はあ山', 'かき氷山', '鼻水山', 'ラムネ山', 'すやすや山', 'ごちそう山'] };
  PLACE_KEYS.push('mt_red', 'mt_blue');
}
