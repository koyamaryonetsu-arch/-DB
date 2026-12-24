// 第5部 第1章 第3幕「ドンドコ村」の 小さな しるし・人の 名前（第153回 物語の 係）※ ネタバレ注意。フラグ・id は セーブに のこるので かえない
import { C15C } from './c15c-flags.js';
import { LAND, PLACE_KEYS } from '../land-names.js';
export { C15C };
// この 幕で 名前を つける 所（1つ）: 密林の 滝
if (!LAND.fall1) { LAND.fall1 = { kind: '滝', before: '名もない滝', ideas: ['ごうごう滝', '虹の滝', '秘密の滝', 'びしょぬれ滝', '白いひげの滝', 'カーテン滝', '太鼓の滝', 'おふろの滝'] }; PLACE_KEYS.push('fall1'); }
export const C15C_CHEST_IDS = ['c15c_v1', 'c15c_v2', 'c15c_j1c', 'c15c_j2c', 'c15c_j3c', 'c15c_j4c', 'c15c_j5c', 'c15c_f1', 'c15c_f2', 'c15c_f3', 'c15c_o1'];
export const C15C_MARK = {
  wild: 'c15c_j1', // 密林に 入った
  clue1: 'c15c_j2', clue2: 'c15c_j3', clue3: 'c15c_j4', // 手がかり
  fall: 'c15c_j5', // 滝に 着いた（名前を つけた）
  call: 'c15c_w9', // 広場に みんなが 集まった（食べっこが 始まる）
  hat: 'c15c_i1', hook: 'c15c_i2', // 船団の 忘れ物を 拾った（羽の船長ぼうし・釣り針の手）
  weak: 'c15c_i3', // からくりおりの 前の ひとこと（レベルの 低い 仲間が いる 時。1回だけ）
  cage1: 'c15c_g1', cage2: 'c15c_g2', cage3: 'c15c_g3', cage4: 'c15c_g4', cage5: 'c15c_g5', // 開けた おり
};
// ドンドコ族（名前は 音と 仕事から。村の 人は 合図を おぼえる 前も 名前だけは 読める）
export const C15C_FOLK = {
  oodon: { name: 'オオドン', art: 'c15c_oodon' }, // 長
  doko: { name: 'ドコ', art: 'c15c_doko' }, // 葉の ずきんの 子
  master: { name: 'タタドン', art: 'c15c_master' }, // 太鼓名人
  cook: { name: 'グツドン', art: 'c15c_cook' }, // 料理
  watch: { name: 'トオドン', art: 'c15c_watch' }, // 見はり
  rope: { name: 'ユラドン', art: 'c15c_rope' }, // つり橋を 編む
  garden: { name: 'ハナドコ', art: 'c15c_garden' }, // 花と 木の 実
  horn: { name: 'プオドン', art: 'c15c_horn' }, // 花ラッパ
  herb: { name: 'ニガドン', art: 'c15c_herb' }, // 薬草
  keeper: { name: 'ノシドコ', art: 'c15c_keeper' }, // 恐竜の 世話
  fisher: { name: 'ザブドン', art: 'c15c_fisher' }, // 川の 人
  nurse: { name: 'ネンドコ', art: 'c15c_nurse' }, // 子守り
};
export const C15C_VILLAGE_NAME = '太鼓の村', C15C_JUNGLE_NAME = '密林', C15C_FALL_NAME = '名もない滝', C15C_CAVE_NAME = '滝の裏', C15C_COVE_NAME = '船の入江';
