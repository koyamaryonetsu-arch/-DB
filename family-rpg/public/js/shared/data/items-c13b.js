// 第4部 第2章 第2幕「明かりの国」の 品（B: 品。items.js で まぜる。A班が 店と 先回りクエストで 使う）
// docs/plan-part4.md の 10-0・12-0（店は ランク 17 の まま。国の 町に 店）・第117回の きまり（物語の 宝箱には 装備を 入れない・店の 品は ★1）
//
// ・灯りの都 ランプールの 店: ランク 17 の 品（水の都・ハーベスタと 同じ ならび）。新しい 装備は 作らない
//   （第2章の 大事な 装備は 第4幕に 1つ … 10-0）
//   C13B_TOWN_ARMS  … 武具屋の ならび
//   C13B_TOWN_TOOLS … 道具屋の ならび
//   店の 足し方は 第1幕と おなじ: 新しい 町の 店なら はじめから items: [...C13B_TOWN_ARMS]（A班。町の データ）
// ・先回りの 品 朝日のかけら（c13b_dawn）… A班の 先回りクエストで わたす。だいじな 物では ない（使うと なくなる 道具。売れない）。
//   夜の伯爵の 戦いで こうもりの むれに なった 時だけ 使える（すぐ 本体に もどして、ふらつかせる。1つの 戦いで 1回）。
//   戦いの 道具の 一覧では、使える 時に 光る（client/battle-c13b.js）。フィールドでは 使えない
// ・この 幕の 宝箱（A班）: お金・素材・メダル だけ（装備は 入れない）
// ・ボスの ごほうび（monsters-c13b.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: 伯爵の黒いマント地（c13b_cape。鍛冶屋の 効果の わく … 武器 HPを すいとる ／ 防具 闇に強い。1こ で 入れられる・値 +1）
// ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる
// id の 先頭: c13b_
import { C13A_TOWN_ARMS, C13A_TOWN_TOOLS } from './items-c13a.js';
import { C13B_DAWN_B } from './c13b-names-b.js';

// ───── 灯りの都 ランプールの 店（ランク 17 の まま。水の都・ハーベスタと 同じ ならび）─────
export const C13B_TOWN_ARMS = [...C13A_TOWN_ARMS];
export const C13B_TOWN_TOOLS = [...C13A_TOWN_TOOLS];
// 店の ランク（A班の しるし。第1幕と 同じ）
export const C13B_SHOP_RANK = 17;

// ───── 先回りの 品（使うと なくなる 道具）─────
export const DAWN = C13B_DAWN_B;
const USE = {
  [DAWN]: {
    name: '朝日のかけら', type: 'use', battle: true, target: 'self', price: 0, sell: 0, c13bDawn: true,
    effect: { type: 'c13bDawn' },
    desc: '東の崖の上で拾った、朝日の光を閉じ込めたかけら。夜の伯爵のまくをはらう。\n（夜の伯爵との戦いで、こうもりの群れに化けた時に使える。使うとなくなる）',
  },
};

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const CAPE_CLOTH = 'c13b_cape';
const MATS = {
  [CAPE_CLOTH]: { name: '伯爵の黒いマント地', type: 'mat', price: 0, sell: 400, desc: '夜の伯爵のマントの、はしきれ。うらがわが、赤くつやつや光る。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … HPを すいとる・防具 … 闇に強い）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C13B_FX_MATS = { [CAPE_CLOTH]: { weapon: 'drain', armor: 'res_dark', plus: 1, n: 1 } };

export const ITEMS_C13B = { ...USE, ...MATS };

// 読みがな（あいうえお順の ならびかえ）
export const C13B_ITEM_KANA = {
  [DAWN]: 'あさひのかけら',
  [CAPE_CLOTH]: 'はくしゃくのくろいまんとじ',
};
