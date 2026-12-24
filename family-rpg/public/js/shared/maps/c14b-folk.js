// 第4部 第3章 第2幕の、50年前の 祭りの 人（第146回 A班）。maps/c14b.js が 村に 置く・ことばは data/story-c14b-fair.js の FOLK_TALK
// ※ ネタバレ注意（docs/plan-part4.md の 17）
// 第1幕で しらべた 空の 席の 一つ一つに、人が いる（席の 番号は maps/c14a-rows.js の seatIndex14a）
//   北がわの いす … 下（食卓）を 向く / 南がわの いす … 上を 向く。話す 時は こちらを 向く
import { C14B_FAIR_ART as F, C14B_ART, C14B_KID } from './c14b-names.js';
import { TOWN_POS14B } from './c14b-rows.js';
import { C14A_ART } from './c14a-names.js';

// [id, 名前, 絵, x, y, 向き]
const N1 = (n, name, sprite, x) => [`c14b_f_n${n}`, name, sprite, x, 12, 'down'];
const S1 = (n, name, sprite, x) => [`c14b_f_s${n}`, name, sprite, x, 14, 'up'];
const N2 = (n, name, sprite, x) => [`c14b_f_o${n}`, name, sprite, x, 19, 'down'];
const S2 = (n, name, sprite, x) => [`c14b_f_u${n}`, name, sprite, x, 21, 'up'];
export const FOLK_SEATS = [
  // 北の 食卓 … 北がわ（席 0〜3）
  N1(0, '走って来た人', F(7), 17), N1(1, 'となりの人', F(2), 18), N1(2, '旅の若者', F(12), 19), N1(3, 'おしゃれな婦人', F(5), 20), N1(4, '婦人の子', F('11c'), 21),
  N1(5, 'うさぎの皿の子', F(4), 22), N1(6, '半分ずつの子', F('8c'), 23), N1(7, '席を決めるおばあさん', F(6), 24), N1(8, '大食いの人', F('3c'), 25), N1(9, 'その奥さん', F(10), 26),
  // 北の 食卓 … 南がわ（席 4〜7）
  //   （21・22 は うしろが 大皿の 台で 立てない ので、話さない 人 … 7つめが true）
  S1(0, '暑がりのおじさん', F(1), 17), S1(1, 'もっと暑がりの人', F(9), 18), S1(2, '皿を落とした若者', F('7b'), 19), S1(3, 'お皿好きの人', F('2c'), 20), [...S1(4, '食べている人', F('12b'), 21), true], [...S1(5, '食べている人', F('5b'), 22), true],
  S1(6, 'はしの人', F('9b'), 23), S1(7, 'フォークの人', F('5c'), 24), S1(8, 'さじのおじいさん', F('1b'), 25), S1(9, '船乗りの奥さん', F('2b'), 26),
  // 南の 食卓 … 北がわ（席 8〜12）
  N2(0, 'ムギ', F('8b'), 16), N2(1, 'ムギのお姉さん', F('2b'), 17), N2(2, '数える子', F(11), 18), N2(3, '数える子の父', F('3b'), 19),
  N2(4, 'いす直しの大工', F('12c'), 23), N2(5, '赤ちゃんの母', F('10c'), 24), N2(6, '指をにぎられた人', F('9c'), 25), N2(7, 'さとうのスープの人', F('7c'), 26), N2(8, '塩の係', F('6b'), 27),
  // 南の 食卓 … 南がわ（席 13〜17）
  S2(0, '花の話の人', F('6c'), 16), S2(1, 'のどがかわいた人', F('1c'), 17), S2(2, 'ナミ', F('4b'), 18), S2(3, 'ナミのとなりの子', F('11b'), 19),
  S2(4, '金の線の夫', F(7), 23), S2(5, '金の線の妻', F(2), 24), S2(6, '言いたい人', F(3), 25), S2(7, 'ヒカリ', F('4c'), 26), S2(8, 'フウ', F(8), 27),
];
export const FOLK_STAND = [
  ['c14b_f_flute', '笛吹き', C14A_ART.piper, 14, 18, 'right'],
  ['c14b_f_drum', '太鼓の人', F(12), 11, 18, 'right'],
  ['c14b_f_cook', '大なべのコック', F(3), 13, 15, 'left'],
  ['c14b_f_mouse', '小さなネズミ', 'c14ax_mz_cheese', 28, 14, 'left'],
  ['c14b_f_gate', '道の番の人', F('7b'), 16, 2, 'left'],
  ['c14b_f_pot', '味見の人', F('9b'), 8, 6, 'up'],
  ['c14b_f_kid', '絵をかく子', F(11), 21, 7, 'left'],
  ['c14b_f_book', 'おきゃくさん帳の係', F('1b'), 35, 6, 'left'],
  ['c14b_f_inn', '傘の人', F('9c'), 7, 16, 'right'],
  ['c14b_f_wash', '洗い場の人', F(10), 5, 25, 'up'],
  ['c14b_f_cloth', '布を織る人', F('5c'), 7, 33, 'right'],
];
const K = TOWN_POS14B.kids;
export const FOLK_KIDS = Object.keys(C14B_KID).map((k) => [`c14b_kid_${k}`, C14B_KID[k], C14B_ART.king[k], K[k].x, K[k].y, 'down']);
export const FOLK = [...FOLK_SEATS, ...FOLK_STAND];
