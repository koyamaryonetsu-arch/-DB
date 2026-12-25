// 第5部 第2章 第3幕「氷の山」の 小さな しるし・名前（第157回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
export { C16C } from './c16c-flags.js';
export const C16C_MARK = {
  sent: 'c16c_m1', // とけない 氷を となりの 山へ 送った
  got: 'c16c_m2', // 消えない 火種を 受けとった
  calm: 'c16c_m3', // モフ大王に 勝った（とちゅうで 切れても ここから）
  on: 'c16c_m5', // 坂の 灯りを いっしょに ともして いた（1人ずつ。坂の ごほうびを もらうと きえる ＝ のこって いたら まだ もらって いない）
  g1: 'c16c_g1', g2: 'c16c_g2', g3: 'c16c_g3', // お礼を もらった（1人ずつ）
  root: 'c16c_m4', // くしゃみで 奥の かべが ひらいた（絵だけ。通れるのは 幕の あと）
  l1: 'c16c_l1', l2: 'c16c_l2', l3: 'c16c_l3', l4: 'c16c_l4', l5: 'c16c_l5', // 坂の 灯り
};
export const C16C_LAMPS = ['l1', 'l2', 'l3', 'l4', 'l5'].map((k) => C16C_MARK[k]);
export const C16C_CHEST_IDS = ['c16c_b1', 'c16c_b2', 'c16c_b3', 'c16c_b4', 'c16c_b5'];
export const C16C_FOOT_NAME = '氷の山の戸', C16C_SLOPE_NAME = '灯りの坂', C16C_CAVE_NAME = '息の文字の洞くつ', C16C_HALL_NAME = '大王の広間';
