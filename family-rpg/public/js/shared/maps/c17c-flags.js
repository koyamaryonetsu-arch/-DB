// 第5部「名もない大地」第3章「落ちてきた星」第3幕（名前が消える朝） の 名前の 約束（第159回。土台だけ 曲の 係が おいた。地図・進みの 印・目標は 物語の 係が 足す）
// ※ ネタバレ注意（docs/plan-part5-ch3.md）。旗は さいごの まとめで 開けるまで false の まま
export const PART5_C17C_OPEN = false;
export function hideC17c(table, add, open = PART5_C17C_OPEN) {
  if (open) return table;
  const ids = new Set(Object.keys(add));
  for (const k of Object.keys(table)) if (ids.has(k.split('+')[0])) Object.defineProperty(table, k, { enumerable: false });
  return table;
}
// 名前を よぶ 7つの 所の 印（台本 serifu-c17cd.txt。よぶ 順は 自由。どの 印が あるかで 曲 c17c の 楽器が もどる。audio-scene.js の name17Tags）。
//   キーは 名前の 置き場所（land-names.js）と 同じ。2つの 山は、両方 よんだ 時に 印を 1つ。チズが まとめて よぶ 時も、のこりの 印を 立てる
export const C17C_CALLS = { camp: 'c17c_call_camp', beach: 'c17c_call_beach', river: 'c17c_call_river', hill1: 'c17c_call_hill1', cave: 'c17c_call_cave', valley1: 'c17c_call_valley1', mt: 'c17c_call_mt' };
export const C17C_FLOAT = 'c17c_float'; // 相棒が ねむって 浮いた あと（曲は 七つ そろった 元気な 形）
export const C17C_TRACKS = { land: 'c17c' };

// ───── 魔物・戦い（戦いの 係。形は c17a-flags.js と 同じ）─────
export const C17C_REGION = 8;
export const C17C_MON_PREFIX = 'c17c_';
export const C17C_BATTLE = { tsuma: 'c17c_tsumamia' }; // つめの 運び手 ツマミーア
export const C17C_TABLE = { land: 't17c_land' }; // 番号の 大地
export const C17C_LV = { land: 176, tsuma: 178 };
export const C17C_BG = { land: 'c17c_land', sky: 'c17c_sky' };
// 店の ランク 25（data/items-c17c.js の C17C_SHOP_ADD。太鼓の村の店 … maps/c15d.js。番号に ならない ただ 1つの 村）・合わせの品が 作れる ように なる 印 ＝ 野営地の 名前を よんだ
export const C17C_SHOP_OPEN = C17C_CALLS.camp;

// ───── 物語の すすみぐあい（第159回 物語の 係）─────
export const C17C_NEED = 'c17_act2'; // 第2幕（空が 白く なった）の あと
export const C17C = {
  start: C17C_CALLS.camp, // 野営地で 名前を よんだ（題・旅の はじまり）
  rest: 'c17c_rest', // のこりも ぜんぶ よんだ（野営地 ＋ 好きな 4つで、あとは チズ。または 自分たちで 7つ）
  ship: 'c17c_ship', // 船長たちが 海に もどった
  song: 'c17c_song', // 子守り歌の ひみつ
  claw: 'c17c_claw', // ツマミーアが おじぎを した
  float: C17C_FLOAT, // 相棒が ねむって 浮いた（起こしに 行く）
  act3: 'c17_act3', // 第3幕 クリア（星の 甲板へ。第4幕が はじまる 条件）
};
export const C17C_LINE = [C17C.start, ...Object.values(C17C_CALLS).filter((f) => f !== C17C.start), C17C.rest, C17C.ship, C17C.song, C17C.claw, C17C.float, C17C.act3];
export const C17C_HOME = 'c17d_home'; // 相棒が 帰って きた・大地の 色が ぜんぶ もどった（第4幕が 立てる 印。それまで 相棒は 船の 中）
export const C17C_MAP = { back: 'c17c_back' }; // 友だちの 背中の 道（空の 船まで）
export const C17C_ACT_TITLE = '名前が消える朝';
export const palAway17 = (flags) => !!flags?.[C17C.float] && !flags?.[C17C_HOME]; // 相棒が いない 間
