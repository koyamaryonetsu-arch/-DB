// 第5部 第3章 第4幕「名前をよぶ」の 小さな しるし・場所・名前（第159回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { LAND } from '../land-names.js';
import { C15A_MAP } from './c15a-flags.js';
import { C16A_MAP } from './c16a-flags.js';
import { BEACH_POS15A as B } from './c15a-rows.js';

export const C17D_MARK = {
  won: 'c17d_m1', // ゼロバンの 戦いが おわった（とちゅうで 切れても ここから）
};
// 見た目の 品（だれでも 1人 1回。キャラごとの しるし）: 第1〜4幕で まだ 手に 入る 所の なかった 12こ
export const C17D_GIFT = { kasa: 'c17d_g1', robo: 'c17d_g2', makura: 'c17d_g3', mobile: 'c17d_g4', nemuri: 'c17d_g5', kubi: 'c17d_g6', hat: 'c17d_g7', kozutsumi: 'c17d_g8', bag: 'c17d_g9', brooch: 'c17d_g10', moufu: 'c17d_g11', boushi: 'c17d_g12' };
export const ZERO17 = 'ゼロバン', HOME17 = 'ただいま号';
// 大地の 名前（この 幕で 家族 みんなで つける。場所では ないので PLACE_KEYS には 入れない ＝ ルーラ・立て札には 出ない）
if (!LAND.land) LAND.land = { kind: '大地', before: '名もない大地', ideas: ['始まりの大地', 'ただいまの大地', 'ドンドコ大陸', 'のっしのし大陸', 'みんなの大地', '恐竜の国', 'ごはんだよ大陸', 'おかえり大陸', 'こつん大陸', 'もふもふ大陸', 'でっかい足跡島', 'おーいの大地', 'ぽかひや大陸', 'くしゃみ大陸'] };
// ただいま号が すわって いる 丘（谷の 北西）。at … 船の 足もと / stand … 見上げる 所 / feather … 章の あと、大きな 羽が 一枚
export const HILL17D = { map: C16A_MAP.valley, at: { x: 24, y: 9 }, stand: { x: 24, y: 12 }, feather: { x: 28, y: 12 } };
// 野営地の 朝。zone … 歩いて 入ると はじまる 所
export const MORN17D = { map: C15A_MAP.beach, stand: { x: 43, y: 40 }, zone: { x: B.campRect.x - 1, y: B.campRect.y - 1, w: B.campRect.w + 2, h: B.campRect.h }, pot: { x: B.fire.x + 1, y: B.fire.y - 1 } };
