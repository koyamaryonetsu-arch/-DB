// 第5部 第3章 第1幕「とびらの中」の 小さな しるし・名前（第159回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { LAND } from '../land-names.js';
export const C17A_MARK = {
  early: 'c17a_m0', // 第2章の あとで、とびらを たたいて みた（卵番の あとの ひとこと）
  met: 'c17a_m1', // 卵番に 会った（名前を つける とちゅうで 切れても ここから）
  done: 'c17a_m2', // 毛布が 行きわたった（おわりの 場面の 前で 切れても ここから）
  seen: 'c17a_m3', // ピカピカンに 会った（もう 一度の 時は 短い 話）
  calm: 'c17a_m4', // ピカピカンに 勝った（とちゅうで 切れても ここから）
  told: 'c17a_m5', // 王の 卵の ことを 教えた → みんなで 毛布を かける
};
export const C17A_ROBOS = Array.from({ length: 10 }, (_, i) => `c17a_z${i + 1}`); // 毛布を かけた ロボット（とちゅうで 抜けても のこる）
export const C17A_CHEST_IDS = ['c17a_b1', 'c17a_b2', 'c17a_b3', 'c17a_b4', 'c17a_b5'];
export const C17A_IRON_NAME = '鉄の森', C17A_PLAZA_NAME = '森の広場', C17A_CRACK_NAME = '海への割れ目', C17A_ROOM_NAME = '明かりの部屋';
export const C17A_SHOP = 'c17a_shop'; // 店番の ロボット（品は 戦いと 品の 係。ランク 24）
export const PIKA17 = 'ピカピカン';
export const KP17 = '{n:keeper}'; // 話す 人の 名前にも つかえる（world/scripts.js の flush）
// この 幕で 名前を つける 人: 卵番（場所では ないので PLACE_KEYS には 入れない ＝ 地図・ルーラ・立て札には 出ない）
if (!LAND.keeper) LAND.keeper = { kind: 'ひと', before: '四角いひと', ideas: ['コツン', 'ドスンコ', 'こけまる', 'ハッパ', 'トコトコ', 'しかっくん', 'もこけ', 'コロリン', 'フワドス', 'トントン', 'チリン'] };
// ねむる ロボットは 4しゅ（四角・背が 高い・まるい・小さい）。後ろに '_b' 毛布・'_nest' 鳥の 巣・'_walk' 歩く
export const roboArt17 = (i, s = '') => `c17x_robo${['', '2', '3', '4'][i % 4]}${s}`;
// 森が 鳴る 場面: 絵の 係の c17x_wave（役者 1人で 地図じゅうの 葉が ゆれる）が できたので true（第159回）。false に すると c17x_ring を 木ごとに 出す
export const C17A_WAVE = true;
