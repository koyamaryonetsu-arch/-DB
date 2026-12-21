// 第4部 第2章 第3幕「風の国」の 品（B: 品。items.js で まぜる。A班が 店と 先回りクエストで 使う）
// docs/plan-part4.md の 10-0・13-0（店は ランク 17 の まま。国の 町に 店）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・風車の都 ウィンデルの 店: ランク 17 の 品（水の都・ハーベスタ・ランプールと 同じ ならび）。新しい 装備は 作らない
//   （第2章の 大事な 装備は 第4幕に 1つ … 10-0）
//   C13C_TOWN_ARMS  … 武具屋の ならび
//   C13C_TOWN_TOOLS … 道具屋の ならび
//   店の 足し方は 第1幕・第2幕と おなじ: 新しい 町の 店なら はじめから items: [...C13C_TOWN_ARMS]（A班。町の データ）
// ・先回りの 品 金のくつ（c13c_boots）… A班の 先回りクエストで わたす だいじな 物（品の 中みは A班。ここは id だけ）。
//   西の魔女の 戦いで、魔女が ほうきを 回して いる 間（前ぶれの 間）だけ「道具」から 使える（その たつまきが 消える）。
//   使っても 消えない。1つの 戦いで 1回（つぎの 戦いでも また 1回）。戦いの 道具の 一覧では、使える 時に 光る（client/battle-c13c.js）
// ・この 幕の 宝箱（A班）: お金・素材・メダル だけ（装備は 入れない）
// ・ボスの ごほうび（monsters-c13c.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: 魔女のほうきの柄（c13c_broom。鍛冶屋の 効果の わく … 武器 風の力 ／ 防具 すばやさ。1こ で 入れられる・値 +1）
// ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる
// id の 先頭: c13c_
import { C13B_TOWN_ARMS, C13B_TOWN_TOOLS } from './items-c13b.js?v=b5ffe0e7bff6';
import { C13C_BOOTS_B } from '../maps/c13c-flags.js?v=b5ffe0e7bff6';

// ───── 風車の都 ウィンデルの 店（ランク 17 の まま。ランプールと 同じ ならび）─────
export const C13C_TOWN_ARMS = [...C13B_TOWN_ARMS];
export const C13C_TOWN_TOOLS = [...C13B_TOWN_TOOLS];
// 店の ランク（A班の しるし。第1幕・第2幕と 同じ）
export const C13C_SHOP_RANK = 17;

// ───── 先回りの 品（だいじな 物。品の 中みは A班）─────
export const BOOTS = C13C_BOOTS_B;
// A班の 品が まだ ない 時の 名前（戦いの 道具の 一覧で 使う）
export const BOOTS_NAME = '金のくつ';

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const BROOM_STICK = 'c13c_broom';
const MATS = {
  [BROOM_STICK]: { name: '魔女のほうきの柄', type: 'mat', price: 0, sell: 420, desc: '西の魔女の、おれたほうきの柄。持つと、ふわりと体が軽くなる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … 風の力・防具 … すばやさ）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C13C_FX_MATS = { [BROOM_STICK]: { weapon: 'el_wind', armor: 'agi', plus: 1, n: 1 } };

export const ITEMS_C13C = { ...MATS };

// 読みがな（あいうえお順の ならびかえ）
export const C13C_ITEM_KANA = {
  [BROOM_STICK]: 'まじょのほうきのえ',
};
