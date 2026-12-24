// 第4部 第3章 第4幕「わけあう日」の 品（B: 品。items.js で まぜる。物語の 係が 店・台本で 使う）
// docs/plan-part4.md の 19-2・さいごの B班の 実装メモ
//
// ・店の ランク 19（C14D_SHOP_OPEN から）: 谷灯りの 品 11こ（ランク10・★1）
//   武器 6 … 職業の ★5（k 2.14。test/job5-r117）より 下に する きまりなので、攻撃力は ランク18（朝霧の 品）と 同じ。その かわり おまけ（bonus）を 大きく した
//   防具 5 … k 2.56〜2.58（ランク18 の 2.52〜2.54 から ＋0.04）
//   C14D_SHOP_ADD … 上の ぜんぶ（店の more に { show: { all: [C14D_SHOP_OPEN] }, items: [...C14D_SHOP_ADD] }）
// ・大事な 装備「わけあう日の…」（ITEMS_C14D_WAKEAU。id は c14d_t_<種類>）: 武器 10種 ＋ 素手の 人の エプロン（だれでも 着られる 服）
//   家族 ひとりずつに 1つ（台本が わたす。どれに するかは shared/wakeau-gear.js の wakeauOf）。★5（ランク10・unique は レア度 3 … test/rare-gear）・鍛えられる・ほかの 人に あげられない
//   強さ … 職業の ★5 の まん中（k 2.2）。エプロンの 守りは 今の 服の いちばん（128）まで（上げると、作品の 伝説の 服が つられて 強く なる … items-r88.js の fitR88Legends）。おまけは 選びやすい ように HP と その 種類の 得意な 強さ
// ・宝箱には 装備を 入れない。新しい 素材は なし
// id の 先頭: c14ds_（店）・c14d_t_（大事な 装備）
import { C14D_TREASURE, C14D_TREASURE_ID } from '../maps/c14d-flags.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const R = 10;
const W = (cat, k) => ({ type: 'weapon', cat, rank: R, rarity: 0, atk: Math.round(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, k) => ({ type: 'armor', armorType, rank: R, rarity: 0, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const S = (k) => ({ type: 'shield', rank: R, rarity: 0, def: Math.round(CLOTH[R] * k) });
const H = (k) => ({ type: 'head', rank: R, rarity: 0, helm: true, def: Math.round(CLOTH[R] * 0.6 * k) });

export const C14D_WEAPON_K = { lo: 2.12, mid: 2.125, hi: 2.13 };
export const C14D_SHOP_K = { lo: 2.56, mid: 2.57, hi: 2.58 };
const WK = C14D_WEAPON_K, SK = C14D_SHOP_K;

// ───── 店の ランク 19（谷灯りの 品。ランク10・★1）─────
const WEAPONS = {
  c14ds_sword: { ...W('sword', WK.hi), name: '谷灯りの剣', price: 75200, bonus: { str: 6, hp: 16 }, desc: '谷の底の、小さな灯りの下で打った剣。つばに、灯りが一つ下がっている。力とHPが少し上がる。' },
  c14ds_spear: { ...W('spear', WK.hi), name: '谷灯りのやり', price: 72400, bonus: { def: 8, hp: 14 }, desc: '穂先のそばに、灯りを下げたやり。暗い道でも、遠くまで見える。守りとHPが少し上がる。' },
  c14ds_axe: { ...W('axe', WK.mid), name: '谷灯りのオノ', price: 73300, bonus: { hp: 34 }, desc: 'まきを割ると、明日の分まで割れてしまう、大きなオノ。HPが上がる。' },
  c14ds_fan: { ...W('fan', WK.lo), name: '谷灯りのおうぎ', price: 70900, bonus: { mag: 20, agi: 8 }, desc: 'あおぐと、灯りが消えずに、明るくなるおうぎ。魔力と素早さが上がる。' },
  c14ds_boomerang: { ...W('boomerang', WK.hi), name: '谷灯りのブーメラン', price: 72500, bonus: { agi: 12, str: 4 }, desc: '投げると、灯りの線を引いて、必ず帰ってくる。敵全体に当たる。素早さが上がる。' },
  c14ds_staff: { ...W('staff', WK.lo), name: '谷灯りのつえ', price: 68400, bonus: { mag: 26, heal: 22 }, desc: '長いつえの先に、小さな灯り。夜道で、だれかがついてくる。魔力と回復の力が上がる。' },
};
const ARMOR = {
  c14ds_mail: { ...A('heavy', SK.lo), name: '谷灯りのよろい', price: 75600, bonus: { hp: 48 }, desc: '灯りをうつして、やわらかく光るよろい。HPが上がる。' },
  c14ds_robe: { ...A('robe', SK.mid), name: '谷灯りのローブ', price: 73700, bonus: { mag: 20 }, desc: '夜の色の布に、灯りのもようを縫ったローブ。魔力が上がる。' },
  c14ds_gi: { ...A('gi', SK.mid), name: '谷灯りの道着', price: 73100, bonus: { agi: 18 }, desc: '走っても、すそが足にからまない道着。えりまきが、あたたかい。素早さが上がる。' },
  c14ds_shield: { ...S(SK.mid), name: '谷灯りのたて', price: 71300, bonus: { def: 6 }, desc: '真ん中に灯りをはめた、丸いたて。後ろの人の足元も、明るい。' },
  c14ds_helm: { ...H(SK.hi), name: '谷灯りのかぶと', price: 71900, bonus: { hp: 16 }, desc: 'ひたいに灯りのついたかぶと。本を読みながら歩いてはいけない。' },
};

// ───── 大事な 装備「わけあう日の…」─────
const T_K = 2.2;
const T = { rarity: 3, src: 'c14dw', unique: true, price: 0, sell: 5180 };
const tw = (cat, bonus, desc, o = {}) => ({ ...W(cat, T_K), ...T, name: C14D_TREASURE[cat], bonus, ...o, desc });
const TREASURE = {
  sword: tw('sword', { hp: 40, str: 16, def: 8 }, '四つの国の光を集めて打った剣。パンも、きれいに切れる。HPと力と守りが上がる。'),
  axe: tw('axe', { hp: 56, str: 16 }, '大なべのまきを、最後の一本まで割ったおの。HPと力が上がる。'),
  dagger: tw('dagger', { hp: 34, agi: 18, str: 8 }, '果物の皮を、最後までつなげてむける小刀。HPと素早さと力が上がる。会心が出やすい。', { crit: 0.03 }),
  claw: tw('claw', { hp: 44, str: 14, agi: 10 }, '熱いなべも持てる、ふかふかの大きな手袋。だれかの手も、あたためられる。HPと力と素早さが上がる。'),
  staff: tw('staff', { hp: 34, mag: 32, heal: 28 }, 'スープを、みんなの分まで、なみなみとすくえる大さじ。HPと魔力と回復の力が上がる。'),
  spear: tw('spear', { hp: 40, str: 14, def: 12 }, '長い食卓の、向こう側にも届く大フォーク。HPと力と守りが上がる。'),
  fan: tw('fan', { hp: 34, mag: 24, agi: 12 }, '焼きたてのにおいを、谷じゅうに届けたおうぎ。HPと魔力と素早さが上がる。'),
  whip: tw('whip', { hp: 38, str: 12, agi: 14 }, '祭りのかざりの、赤いひもで編んだむち。HPと力と素早さが上がる。'),
  boomerang: tw('boomerang', { hp: 36, agi: 16, str: 10 }, '「おかわり！」と投げると、くるくる回って帰ってくるお皿。敵全体に当たる。HPと素早さと力が上がる。'),
  bat: tw('bat', { hp: 48, str: 14 }, '四百と十二人分のパン生地を、のばしためんぼう。HPと力が上がる。'),
  apron: { ...A('cloth', 2.37), ...T, name: C14D_TREASURE.apron, bonus: { def: 12, hp: 60, str: 14, agi: 14 }, desc: 'わけあう日に、みんなとおそろいで着たエプロン。大きなポケットに、パンが入る。だれでも着られる。HPと守り、力と素早さが上がる。' },
};

export const ITEMS_C14D = { ...WEAPONS, ...ARMOR };
export const ITEMS_C14D_WAKEAU = Object.fromEntries(Object.entries(TREASURE).map(([k, it]) => [C14D_TREASURE_ID[k], it]));
export const C14D_SHOP_WEAPONS = Object.keys(WEAPONS);
export const C14D_SHOP_ARMOR = Object.keys(ARMOR);
export const C14D_SHOP_ADD = [...C14D_SHOP_WEAPONS, ...C14D_SHOP_ARMOR];
// 読みがな（あいうえお順の ならびかえ）
const T_KANA = { sword: 'つるぎ', axe: 'おの', dagger: 'こがたな', claw: 'てぶくろ', staff: 'おおさじ', spear: 'おおふぉーく', fan: 'おうぎ', whip: 'むち', boomerang: 'まわるおさら', bat: 'めんぼう', apron: 'えぷろん' };
export const C14D_ITEM_KANA = {
  c14ds_sword: 'たにあかりのつるぎ', c14ds_spear: 'たにあかりのやり', c14ds_axe: 'たにあかりのおの', c14ds_fan: 'たにあかりのおうぎ', c14ds_boomerang: 'たにあかりのぶーめらん', c14ds_staff: 'たにあかりのつえ',
  c14ds_mail: 'たにあかりのよろい', c14ds_robe: 'たにあかりのろーぶ', c14ds_gi: 'たにあかりのどうぎ', c14ds_shield: 'たにあかりのたて', c14ds_helm: 'たにあかりのかぶと',
  ...Object.fromEntries(Object.entries(T_KANA).map(([k, v]) => [C14D_TREASURE_ID[k], `わけあうひの${v}`])),
};
