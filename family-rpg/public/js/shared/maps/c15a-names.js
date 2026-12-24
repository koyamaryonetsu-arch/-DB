// 第5部 第1章 第1幕「大きな足跡」の 物語の 係の 名前（第150回）。小さな しるし・火の 用意・人・宝箱・発見帳の ごほうび
// ※ ネタバレ注意（docs/plan-part5.md）。フラグ・id は 幕が 開いた あと セーブに のこるので かえない
//
// 幕の ながれ（maps/c15a-flags.js の C15A）:
//   0 まつりの 村（c15a_start）→ 1 船（chart・shadow）→ 2 海岸（down → c15a_land → 火の 用意 → lit → c15a_camp）→ 3 夜（crack → c15a_hatch）
//   → 4 草の 海（first・edge → c15a_grass）
//   → 5 貝がらの どうくつ（中ボス c15a_mid）→ 6 てっぺん（ボス c15a_boss・太鼓の 返事 c15_act1）
import { C15A, C15_BUDDY_ART } from './c15a-flags.js';

// ───── 今の マップの 名前 ─────
export const C15A_VILLAGE = 'c14a_town'; // まつりの 村（谷の村ナカツ）
export const C15A_PORT = 'sea'; // カモメ港（風の海）

// ───── 線に 入れない しるし（リーダーの フラグ）─────
export const C15A_MARK = {
  chart: 'c15a_ch', shadow: 'c15a_sh', // 海図の はしを こえた・島ほどの 影を 見た
  down: 'c15a_dn', // 足跡の 水たまりを 見た（海岸の 名前の 前に 切れても、名前の 所から）
  lit: 'c15a_lt', // 火が ついた（野営地の 名前の 前に 切れても つづく。名前が つくと 消える）
  crack: 'c15a_ck', // 卵が かえった（相棒の 名前の 前に 切れても つづく。名前が つくと 消える）
  river: 'c15a_rv', // 川を 見つけた（立て札が 立つ）
  first: 'c15a_g1', edge: 'c15a_g2', // 草の 海に 入った・首長の 群れを 見た
  door: 'c15a_dr', // 巻き貝に 名前を つけた（口が 開く）
  ash: 'c15a_as', tap: 'c15a_tp', // だれかの たき火の あと・小さな 太鼓を たたいた
  miss: 'c15a_ms', lid: 'c15a_ld', // ふたの 太鼓を まちがえた・貝の ふたが 開いた
};

// ───── 火の 用意（まき 3・水・テント。すきな じゅん・手分けして）─────
export const C15A_WORK = { wood1: 'c15a_w1', wood2: 'c15a_w2', wood3: 'c15a_w3', water: 'c15a_w4', tent: 'c15a_w5' };
export const C15A_WOODS = [C15A_WORK.wood1, C15A_WORK.wood2, C15A_WORK.wood3];
export const C15A_WORKS = Object.values(C15A_WORK);

// ───── 場所の 名前（家族が つけない 物）─────
export const C15A_SEA_NAME = '遠い海';
export const C15A_GRASS_NAME = '草の海の入口';
export const C15A_FLOORS = ['1階', '2階', 'てっぺん'];

// ───── 人 ─────
export const C15A_CHIZU = 'チズ'; // 地図職人の 見習い（世界の 地図は もう ぜんぶ かき終わって いて、自分の 分が なかった）
export const C15A_CHIZU_ART = 'c15_chizu';
export const C15A_ORCA = 'オルカじいさん';
export const C15A_ORCA_ART = 'c12a_orca';
export const C15A_YADO = 'ヤドロック';
export const C15A_CHOKI = 'チョキ';
export const C15A_PACHI = 'パチ';
export const C15A_ART = {
  buddy: C15_BUDDY_ART, egg: 'c15_egg', crack: 'c15_egg_crack', leaf: 'c15_leaf_empty', hatch: 'c15_egg_hatch', shadow: 'c15_shadow', tower: 'c15_shelltower', smoke: 'c15ax_smoke', iron: 'c15ax_iron',
  twin: 'mon:c15a_twin', twin2: 'mon:c15a_twin2', hermit: 'mon:c15a_hermit',
};

// ───── 宝箱（海岸 4・草の 海 4・どうくつ 2＋2＋2）─────
export const C15A_CHEST_IDS = ['c15a_t1', 'c15a_t2', 'c15a_t3', 'c15a_t4', 'c15a_g1c', 'c15a_g2c', 'c15a_g3c', 'c15a_g4c', 'c15a_s1', 'c15a_s2', 'c15a_s3', 'c15a_s4', 'c15a_s5', 'c15a_s6'];

// ───── 発見帳（10。チズに 話すと 3つ・6つ・10で ごほうび。1人 1回ずつ）─────
export const C15A_BOOK_AT = [3, 6, 10];
export const C15A_BOOK = { 3: 'c15a_bk3', 6: 'c15a_bk6', 10: 'c15a_bk10' };
// 夜だけ 会える 物
export const C15A_NIGHT_FINDS = ['bug3'];
export { C15A };
