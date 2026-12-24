// 第5部「名もない大地」第1章 第1幕「大きな足跡」の 品（戦いの 係。items.js で まぜる。物語の 係が 店・野営地・宝箱で 使う）
// docs/plan-part5.md の 3・さいごの「実装メモ（戦いと 品）」
//
// ・店の ランク 20（新しい 1だん。海岸と 恐竜の 品。みんな 落とし物・ひろい物から 作る）
//   C15A_SHOP_WEAPONS … 武器 10（ランク10・★1。k 2.13〜2.135。職業の ★5〈2.14〉より 下。武器ごとに 小さな おまけ）
//   C15A_SHOP_ARMOR … 防具 7つ（k 2.60〜2.62 … ランク 18 の 2.52〜2.54 から 2だん）
//   C15A_SHOP_ADD … 上の ぜんぶ（店の more に { show: { all: [C15A_SHOP_OPEN] }, items: [...C15A_SHOP_ADD] }）・C15A_SHOP_TOOLS … 道具屋の ならび
//   値段 … 7万4千〜8万1千
// ・見た目装備 8こ（C15A_FUN。src: 'c15af'）: 強くない・着て 楽しい 物。海岸の ひろい物・野営地の おくり物など（物語の 係）。装備の ランク 5・★2 くらいの 強さ
// ・素材: 大きな真珠（c15a_big_pearl … 大ガニ）・巻き貝のかけら（c15a_shell_flute … ヤドロック）。鍛冶屋の 効果の わく
// ・宝箱には 装備を 入れない（お金・素材・たね・メダル）
// id の 先頭: c15as_（店）・c15af_（見た目）・c15a_（素材）
import { C12A_SHOP_TOOLS } from './items-c12a.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

// 店の かけ算（防具は data/shop-rank.js の SHOP_RANK_K[20] と 同じ。shop-rank.js は items.js を 読む ので ここでは 読まない）
export const C15A_WEAPON_K = { lo: 2.13, hi: 2.135 };
export const C15A_SHOP_K = { lo: 2.6, mid: 2.61, hi: 2.62 };
const WK = C15A_WEAPON_K, SK = C15A_SHOP_K;

// ───── 店の ランク 20（海岸と 恐竜の 品。ランク10・★1）─────
const WEAPONS = {
  c15as_sword: { ...W('sword', 10, 0, WK.hi), name: '大きなキバの剣', price: 80600, bonus: { str: 4 }, desc: '自然にぬけた、大きな竜のキバを磨いた剣。持ち主の竜は、もう新しいのが生えている。力が少し上がる。' },
  c15as_spear: { ...W('spear', 10, 0, WK.hi), name: '背びれのやり', price: 78200, bonus: { def: 6 }, desc: '背中の板のような、平たい先のやり。日に当てると、ぽかぽかする。守りが少し上がる。' },
  c15as_axe: { ...W('axe', 10, 0, WK.hi), name: '石頭のオノ', price: 79400, bonus: { hp: 18 }, desc: 'ゴッツンリュウの頭そっくりの、丸い石をつけたオノ。切るより、割る。HPが少し上がる。' },
  c15as_claw: { ...W('claw', 10, 0, WK.hi), name: '走り竜のツメ', price: 77800, bonus: { agi: 11 }, desc: '砂浜で拾った、かぎ形のツメ。つけると、なぜか走りたくなる。素早さが少し上がる。' },
  c15as_whip: { ...W('whip', 10, 0, WK.hi), name: '長いしっぽのムチ', price: 76000, bonus: { agi: 6 }, desc: '首長の竜のしっぽをまねて編んだ、長い長いムチ。ふると、いい音がする。素早さが少し上がる。' },
  c15as_staff: { ...W('staff', 10, 0, 2.12), name: 'うずまき貝のつえ', price: 74800, bonus: { mag: 20, heal: 18 }, desc: '先に、大きな巻き貝がついたつえ。耳に当てると、海の音がする。魔力と回復の力が少し上がる。' },
  c15as_fan: { ...W('fan', 10, 0, WK.hi), name: '翼竜のおうぎ', price: 76400, bonus: { mag: 15, agi: 5 }, desc: '空を飛ぶ竜の、翼の形のおうぎ。あおぐと、体が少し軽くなる。魔力と素早さが少し上がる。' },
  c15as_dagger: { ...W('dagger', 10, 0, WK.hi), name: '貝殻のナイフ', price: 76600, bonus: { agi: 12 }, crit: 0.02, desc: '七色に光る貝をといだナイフ。魚をさばくのも、うまい。素早さが少し上がり、会心が少し出やすい。' },
  c15as_boomerang: { ...W('boomerang', 10, 0, WK.hi), name: 'ろっこつのブーメラン', price: 78000, bonus: { agi: 6 }, desc: '曲がった大きな骨を、そのまま使ったブーメラン。投げると、敵全体に当たる。素早さが少し上がる。' },
  c15as_bat: { ...W('bat', 10, 0, WK.hi), name: 'こぶしっぽのバット', price: 79200, bonus: { hp: 20 }, desc: 'コブンブンのしっぽを見て、思いついたバット。先のこぶが、ずしりと重い。HPが少し上がる。' },
};
const ARMOR = {
  c15as_mail: { ...A('heavy', 10, 0, SK.lo), name: 'よろい竜のよろい', price: 81400, bonus: { hp: 46 }, desc: '背中の板を重ねた形の、重いよろい。後ろから見ても、かっこいい。HPが少し上がる。' },
  c15as_robe: { ...A('robe', 10, 0, SK.mid), name: '波打ちぎわのローブ', price: 79600, bonus: { mag: 18 }, desc: 'すそに、白い波の模様が入ったローブ。歩くと、さざ波のように広がる。魔力が少し上がる。' },
  c15as_gi: { ...A('gi', 10, 0, SK.mid), name: '足跡の道着', price: 79000, bonus: { agi: 17 }, desc: '背中に、大きな足跡のしるしが入った道着。だれの足跡かは、まだ分からない。素早さが少し上がる。' },
  c15as_cloak: { ...A('cloth', 10, 0, 2.42), name: '草の海のマント', price: 78600, bonus: { agi: 10, mp: 18 }, desc: '長い草を編んだマント。深い草にしゃがむと、家族でも見つけられない。素早さとMPが少し上がる。' },
  c15as_shield: { ...S(10, 0, SK.mid), name: '大きな貝のたて', price: 77400, desc: '人がかくれるほど、大きな二枚貝の片方。もう片方は、まだ見つかっていない。' },
  c15as_helm: { ...H(true, 10, 0, SK.hi), name: '三本角のかぶと', price: 78000, desc: '前に3本の角がついたかぶと。せまい戸口では、横を向いて通ろう。' },
  c15as_hat: { ...H(false, 10, 0, SK.hi), name: '卵のからのぼうし', price: 75400, bonus: { mag: 8 }, desc: '大きな卵の、からの上半分。ぎざぎざの所が、おしゃれ。魔力が少し上がる。' },
};

// ───── 見た目装備（ランク5・★2。強くない）─────
const F = { src: 'c15af', price: 0 };
const FUN = {
  c15af_kigu: { ...A('cloth', 5, 2, 1), ...F, name: 'ちび竜のきぐるみ', bonus: { hp: 12, def: 2 }, sell: 440, desc: 'ちび竜になりきれる、もこもこのきぐるみ。しっぽが、ドアによくはさまる。' },
  c15af_hood: { ...H(false, 5, 2, 1), ...F, name: 'ちび竜のずきん', bonus: { hp: 8, agi: 3 }, sell: 410, desc: '小さな角とギザギザがついた、ちび竜のずきん。かぶると、「がおー」と言いたくなる。' },
  c15af_claw: { ...W('claw', 5, 2, 1), ...F, name: 'カニばさみの手袋', bonus: { def: 3, agi: 3 }, sell: 440, desc: '大きなカニのはさみの手袋。じゃんけんでは、チョキしか出せない。' },
  c15af_bone: { ...W('bat', 5, 2, 1), ...F, name: '大きな骨のバット', bonus: { str: 3, hp: 6 }, sell: 440, desc: '絵にかいたような形の、大きな骨。だれの骨でもない。木をけずって、白くぬった。' },
  c15af_board: { ...S(5, 2, 1), ...F, name: '波乗り板のたて', bonus: { agi: 4 }, sell: 430, desc: 'しま模様の波乗り板。たてにもなる。波がない日は、だいたい、たて。' },
  c15af_star: { ...H(false, 5, 2, 1), ...F, name: 'ヒトデの髪飾り', bonus: { mag: 4, mp: 6 }, sell: 400, desc: '本物そっくりの、ヒトデの髪飾り。海に行くと、仲間だと思われる。' },
  c15af_float: { type: 'acc', rank: 5, rarity: 2, ...F, name: 'しましまのうきわ', bonus: { hp: 10, def: 2 }, sell: 410, desc: '赤と白の、しましまのうきわ。泳がない日も、外さない人がいる。' },
  c15af_foot: { type: 'acc', rank: 5, rarity: 2, ...F, name: 'のしのしスリッパ', bonus: { hp: 6, agi: 5 }, sell: 410, desc: '恐竜の足の形のスリッパ。砂の上を歩くと、大きな足跡がつく。…あれ？' },
};

// ───── 素材 ─────
export const BIG_PEARL = 'c15a_big_pearl';
export const SHELL_CHIP = 'c15a_shell_flute';
const MATS = {
  [BIG_PEARL]: { name: '大きな真珠', type: 'mat', price: 0, sell: 480, desc: '大ガニの兄弟が、砂の中で大事にしていた真珠。スイカくらい大きい。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [SHELL_CHIP]: { name: '主の巻き貝のかけら', type: 'mat', price: 0, sell: 490, desc: 'ヤドロックが着がえた、古い貝のかけら。ふくと、「ぽー」と、優しい音がする。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（大きな真珠 … 会心 ／ 毒に 強い・巻き貝 … ドラゴン系に 強い ／ 守り）。1こ で 入れられて 値が 1 上がる
export const C15A_FX_MATS = { [BIG_PEARL]: { weapon: 'crit', armor: 'guard_poison', plus: 1, n: 1 }, [SHELL_CHIP]: { weapon: 'slay_dragon', armor: 'def', plus: 1, n: 1 } };

export const ITEMS_C15A = { ...WEAPONS, ...ARMOR, ...FUN, ...MATS };
export const C15A_SHOP_WEAPONS = Object.keys(WEAPONS);
export const C15A_SHOP_ARMOR = Object.keys(ARMOR);
export const C15A_SHOP_ADD = [...C15A_SHOP_WEAPONS, ...C15A_SHOP_ARMOR];
export const C15A_SHOP_TOOLS = [...C12A_SHOP_TOOLS];
export const C15A_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C15A_ITEM_KANA = {
  c15as_sword: 'おおきなきばのつるぎ', c15as_spear: 'せびれのやり', c15as_axe: 'いしあたまのおの', c15as_claw: 'はしりりゅうのつめ', c15as_whip: 'ながいしっぽのむち', c15as_staff: 'うずまきがいのつえ', c15as_fan: 'よくりゅうのおうぎ', c15as_dagger: 'かいがらのないふ', c15as_boomerang: 'ろっこつのぶーめらん', c15as_bat: 'こぶしっぽのばっと',
  c15as_mail: 'よろいりゅうのよろい', c15as_robe: 'なみうちぎわのろーぶ', c15as_gi: 'あしあとのどうぎ', c15as_cloak: 'くさのうみのまんと', c15as_shield: 'おおきなかいのたて', c15as_helm: 'さんぼんづののかぶと', c15as_hat: 'たまごのからのぼうし',
  c15af_kigu: 'ちびりゅうのきぐるみ', c15af_hood: 'ちびりゅうのずきん', c15af_claw: 'かにばさみのてぶくろ', c15af_bone: 'おおきなほねのばっと', c15af_board: 'なみのりいたのたて', c15af_star: 'ひとでのかみかざり', c15af_float: 'しましまのうきわ', c15af_foot: 'のしのしすりっぱ',
  [BIG_PEARL]: 'おおきなしんじゅ', [SHELL_CHIP]: 'ぬしのまきがいのかけら',
};
