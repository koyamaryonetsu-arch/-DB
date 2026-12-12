// 第4部 第1章 第4幕「みなもとの約束」の 品（B: 品。items.js で まぜる。A班が 台本・店で 使う）
// docs/plan-part4.md の 9-3（第1章の 大事な 装備）・第117回の きまり（物語の 宝箱には 装備を 入れない・章に 1つ だけ 大事な 装備）
//
// ・第1章の 大事な 装備「みなもとの首飾り」（c12d_necklace。アクセサリー）
//   水の 王家に 伝わる 首飾り。物語の さいごに ミズハ王が 家族 1人に 1つずつ わたす（A班の 台本。宝箱には 入れない）
//   強さ … 店の アクセサリー（いちばん よい 物でも よい 力の 合計 14 くらい）より 上・時の魔物の アクセ（287）や
//     作品の 伝説の アクセより ずっと 下（よい 力の 合計 106）。★5（ランク10。1人 1つ〈unique〉の 品は レア度 3 … test/rare-gear の きまり）
//   効果 … 水の 力（湖の 水で 炎を やわらげる ＝ 炎に 少し 強い）・MP の いずみ（行動する たびに MP+2）。
//     水に 強い 装備は 作らない（第47回の 4つだけの きまり。test/water-r47.test.js）
//   手に 入る 所 … 水の国の 王から（rare-loot.js の SRC_TEXT c12d・item-sources.js の EXTRA_SOURCES）
// ・水の都の 店: ランク 17 の まま（第3幕の C12C_CAPITAL_ARMS・C12C_CAPITAL_TOOLS と 同じ。新しい 店・装備は 作らない）
// ・ボスの ごほうび（monsters-c12d.js の drops）: お金（魔物の gold）・素材（bonus）・小さな メダル（drops.medal。1人 1まい）
//   新しい 素材 1つ: みなもとのしずく（c12d_spring_drop。鍛冶屋の 効果の わく … 武器 HP吸収 ／ 防具 いやし。1こ で 入れられる・値 +1）
// ・前の 章の「店の いちばん よい 品」に まざらない ように、items.js の PART3_LATE_ITEMS に 入れる
// id の 先頭: c12d_
import { C12C_CAPITAL_ARMS, C12C_CAPITAL_TOOLS } from './items-c12c.js?v=0be2d07988a7';

// ───── 水の都の 店（ランク 17 の まま。第3幕と 同じ）─────
export const C12D_CAPITAL_ARMS = [...C12C_CAPITAL_ARMS];
export const C12D_CAPITAL_TOOLS = [...C12C_CAPITAL_TOOLS];

// ───── 第1章の 大事な 装備（物語で 王が わたす。1人 1つ）─────
export const C12D_NECKLACE = 'c12d_necklace';
// 売り値（items-c11d.js の ボスの 品と 同じ 決め方 … ランク10 の 売り値 × (0.7 + 0.15 × レア度)）
const SELL10 = 4500;
const NECK = {
  [C12D_NECKLACE]: {
    name: 'みなもとの首飾り', type: 'acc', rank: 10, rarity: 3, src: 'c12d', unique: true,
    bonus: { hp: 48, mp: 20, mag: 14, heal: 14, def: 10 }, mpRegen: 2, resist: { fire: 0.85 },
    price: 0, sell: Math.round((SELL10 * (0.7 + 0.15 * 3)) / 10) * 10,
    desc: '水の国の王家に伝わる首飾り。みなもと湖の水のしずくが、青く光っている。だれでも装備でき、HPとMP、呪文と回復の力が上がる。行動するたびにMPが2もどる。湖の水の力で、炎に少し強い。',
  },
};

// ───── 素材（ボスの ごほうび。forge-fx.js の 効果の わくに つなぐ … addFxMaterials）─────
export const SPRING_DROP = 'c12d_spring_drop';
const MATS = {
  [SPRING_DROP]: { name: 'みなもとのしずく', type: 'mat', price: 0, sell: 360, desc: 'ガブリュウが飲みのこした、みなもと湖の水のしずく。いつまでも、冷たくすんでいる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（武器 … HP吸収・防具 … いやし）。めずらしい ので 1こ で 入れられて 値が 1 上がる
export const C12D_FX_MATS = { [SPRING_DROP]: { weapon: 'drain', armor: 'regen', plus: 1, n: 1 } };

export const ITEMS_C12D = { ...NECK, ...MATS };

// 読みがな（あいうえお順の ならびかえ）
export const C12D_ITEM_KANA = {
  [C12D_NECKLACE]: 'みなもとのくびかざり',
  [SPRING_DROP]: 'みなもとのしずく',
};
