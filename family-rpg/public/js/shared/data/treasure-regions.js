// 第142回 T: 宝の地図の 場所に なる 地方の 表（どの 地方に 地図が 出るか・どこを ほれるか）
//
//   map … マップの id / short … 一覧に 出す みじかい 名前 / code … 洞窟の マップ ID（tm_…_<code><x>x<y>_<階>）の 1文字。1度 決めたら かえない（セーブに のこる）
//   need … その 地方へ 行ける ように なった しるし（フラグ）。null なら はじめから
//     ・北・南 … 空の 旅で 行ける ように なる しるし（data/sky.js の need と 同じ）
//     ・千年前 … その 時代の 町に 着いた しるし（data/past-places.js の seen と 同じ。時の砂時計で いつでも 行ける）
//     ・第4部の 道と 湖 … その 国の 幕を クリアした あと（とちゅうの 場面と かさならない ように）
//   w … えらばれやすさの もと（広い 地方 1・せまい 地方は 小さく）
//   start … 歩いて（船で）行ける 所を しらべはじめる マス（ない ときは world/treasure.js で きめる）
//   gates … true なら、その 人の 今の フラグで 開いて いる 道だけで 行ける 所に かぎる（とちゅうで とざされて いる 地方）
//   ground … ほれる 地面 / zone … ほれる 場所（zoneAt の なまえ）。ない ときは 'safe' で ない 所
//   fly … 空から どこへでも おりられる（島が はなれて いる 雲の上） / chestR … 宝箱から はなす マス（ふつう 3） / rura … いちばん 近い ルーラの 行き先（地図が つながって いない 時）
//   入れて いない 地図: 物語で かわる・1度きりの 所（星の海・大うずの海・大地の下・地下の川）、ダンジョンの 森、町の 地図
import { T } from '../tiles.js';

const FIELD = [T.GRASS, T.FLOWERS, T.TALLGRASS, T.SAND, T.HILL, T.FOREST_FLOOR];
const SNOWY = [T.SNOW, T.DEEP_SNOW, T.ASH];
const DRY = [T.DESERT, T.SAND, T.GRASS, T.TALLGRASS, T.FLOWERS];

export const TM_REGIONS = [
  { map: 'overworld', short: 'ミドリナ', code: 'o', need: null, w: 1, ground: FIELD },
  // 海は 島だけ（嵐の うずの 中は のぞく）
  { map: 'sea', short: '風の海', code: 's', need: 'c2_ship', w: 1, ground: FIELD, zone: (z) => z === 'isle' },
  { map: 'north', short: 'シロガネ', code: 'n', need: 'c3_start', w: 1, ground: SNOWY, start: [64, 97], gates: true },
  { map: 'south', short: 'コガネ', code: 'g', need: 'c4_start', w: 1, ground: DRY, start: [72, 9], gates: true },
  // 砂の海の 砂浜と 小島（砂の 船で 行く。小島は せまい ので 宝箱の すぐ となりだけ さける）
  { map: 'sand_sea', short: '砂の海', code: 'd', need: 'c4_whale', w: 0.5, ground: DRY, start: [20, 7], gates: true, zone: (z) => z === 'safe:land', chestR: 1, rura: 'duna' },
  // 雲の上は、どの 島へも 飛べる ように なってから（c5_village。それまでは 風の道の 向きで 行けない 島が ある）
  { map: 'kumoi', short: 'クモイ', code: 'k', need: 'c5_village', w: 0.8, ground: FIELD, start: [59, 31], fly: true },
  { map: 'overworld_past', short: '千年前ミドリナ', code: 'p', need: 'c6_past', w: 0.8, ground: FIELD, gates: true },
  { map: 'c7_field', short: '千年前コガネ', code: 'q', need: 'c7_kingdom', w: 0.8, ground: FIELD, gates: true },
  { map: 'c7s_sea', short: '千年前クモイ', code: 'r', need: 'c7_isle', w: 0.8, ground: FIELD, gates: true },
  { map: 'c7i_snow', short: '千年前シロガネ', code: 't', need: 'c7_frost', w: 0.8, ground: SNOWY, gates: true },
  { map: 'c12c_field', short: 'かれ川の道', code: 'a', need: 'c12_act3', w: 0.6, ground: FIELD, start: [23, 19], gates: true },
  { map: 'c12d_lake', short: 'みなもと湖', code: 'b', need: 'c12_act4', w: 0.4, ground: FIELD, start: [15, 20], gates: true },
  { map: 'c13a_road', short: '実りの道', code: 'c', need: 'c13_act1', w: 0.6, ground: FIELD, start: [2, 16], gates: true },
  { map: 'c13b_field', short: '北の暗い道', code: 'e', need: 'c13_act2', w: 0.6, ground: FIELD, start: [20, 37], gates: true },
  { map: 'c13c_field', short: '西の山道', code: 'f', need: 'c13_act3', w: 0.6, ground: FIELD, start: [57, 30], gates: true },
  { map: 'c13d_lake', short: 'まんなかの湖', code: 'h', need: 'c13_act4', w: 0.6, ground: FIELD, start: [27, 3], gates: true },
  { map: 'c14a_road', short: '霧の谷の道', code: 'i', need: 'c14_act1', w: 0.6, ground: [T.C14A_GRASS, T.C14A_TALLGRASS, T.C14A_FLOWER], start: [19, 2], gates: true },
];
export const TM_REGION = Object.fromEntries(TM_REGIONS.map((r) => [r.map, r]));

// その 人（フラグの 表）が もう 行ける 地方か
export const tmRegionOpen = (r, flags) => !!r && (!r.need || !!flags?.[r.need]);
export const tmOpenRegions = (flags) => TM_REGIONS.filter((r) => tmRegionOpen(r, flags));

// 地方の えらばれやすさ: まだ 見つけて いない 地図（counts[map] まい）が 少ない 地方ほど えらばれやすい
export const tmRegionWeight = (r, n = 0) => r.w / (1 + n) ** 2;
