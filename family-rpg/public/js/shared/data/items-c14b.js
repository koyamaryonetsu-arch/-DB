// 第4部 第3章 第2幕「五つめの国」の 品（B: 品。items.js で まぜる。A班が 店・屋台・宝箱で 使う）
// docs/plan-part4.md の 17-2・17-3・さいごの B班の 実装メモ
//
// ・店の ランク 18 の つづき: 豆の木の 品（第1幕の 朝霧の 品に なかった 種類。強さ・値段は 朝霧の 品と おなじ 段）
//   C14B_SHOP_WEAPONS … おうぎ・ナイフ・ブーメラン・バット（ランク10・★1。k 2.12〜2.13。職業の ★5〈2.14〉より 下）・C14B_SHOP_ARMOR … 服・ぼうし（k 2.52〜2.54）
//   C14B_SHOP_ADD … 上の ぜんぶ（店の more に { show: { all: ['c14b_start'] }, items: [...C14B_SHOP_ADD] }）
// ・祭りの 見た目装備 8こ（C14B_FEST。src: 'c14bf'）: 強くない・着て 楽しい 物。まつりの 屋台の 景品（A班）。装備の ランク 5・★2 くらいの 強さ
// ・素材: 金の卵（c14b_gold_egg … 大ガチョウの 卵を わらずに、かえる 前に 勝つと 1つに つき 1こ。高く 売れる・鍛冶屋の 効果の わく）・大きなボタン（c14b_big_button … ガリガン）
// ・宝箱には 装備を 入れない（お金・素材・たね・メダル）。強い 装備は 鍛冶屋と 宝の地図の まま
// id の 先頭: c14bs_（店）・c14bf_（祭り）・c14b_（素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { dagger: 0.72, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (R, rarity, k) => ({ type: 'armor', armorType: 'cloth', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const H = (R, rarity, k) => ({ type: 'head', rank: R, rarity, def: Math.round(CLOTH[R] * 0.4 * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

// ───── 店の ランク 18 の つづき（豆の木の 品。ランク10・★1）─────
const WEAPONS = {
  c14bs_fan: { ...W('fan', 10, 0, 2.13), name: '豆の木のおうぎ', price: 66800, bonus: { mag: 12, agi: 4 }, desc: '豆の木の、大きな葉で作ったおうぎ。あおぐと、青い空のにおいがする。魔力が少し上がる。' },
  c14bs_dagger: { ...W('dagger', 10, 0, 2.13), name: '豆の木のナイフ', price: 67000, bonus: { agi: 10 }, crit: 0.02, desc: 'さやをむくのにちょうどいい、細身のナイフ。素早さが少し上がり、会心が少し出やすい。' },
  c14bs_boomerang: { ...W('boomerang', 10, 0, 2.13), name: '豆の木のブーメラン', price: 68400, bonus: { agi: 5 }, desc: '曲がった枝を、そのままけずったブーメラン。投げると、敵全体に当たる。素早さが少し上がる。' },
  c14bs_bat: { ...W('bat', 10, 0, 2.125), name: '豆の木のバット', price: 69600, bonus: { hp: 16 }, desc: '太い幹からけずり出したバット。大きなまめも、打ち返せそう。HPが少し上がる。' },
};
const ARMOR = {
  c14bs_cloak: { ...A(10, 0, 2.34), name: '豆の木のマント', price: 68600, bonus: { agi: 8, mp: 14 }, desc: '葉っぱをつないだ、軽いマント。風をはらんで、ふわりと広がる。素早さとMPが少し上がる。' },
  c14bs_hat: { ...H(10, 0, 2.54), name: '豆の木のぼうし', price: 65600, bonus: { mag: 6 }, desc: '緑の葉のとんがりぼうし。てっぺんの豆が、歩くたびにゆれる。魔力が少し上がる。' },
};

// ───── 祭りの 見た目装備（ランク5・★2。強くない）─────
const F = { src: 'c14bf', price: 0 };
const FEST = {
  c14bf_happi: { ...A(5, 2, 1), ...F, name: '祭りのはっぴ', bonus: { hp: 10, agi: 4 }, sell: 420, desc: '背中に、大きなお皿のしるしが入ったはっぴ。着ると、太鼓の音に、体が勝手にゆれる。' },
  c14bf_bowl: { ...H(5, 2, 1), ...F, name: '金魚ばちのぼうし', bonus: { mp: 10 }, sell: 400, desc: '金魚ばちの形をしたぼうし。中の金魚は、おもちゃ。…今、動いた？' },
  c14bf_mask: { ...H(5, 2, 1), ...F, name: '白ぎつねのお面', bonus: { agi: 6 }, sell: 400, desc: '赤いもようの、白ぎつねのお面。横にずらしてかぶるのが、祭りの通。' },
  c14bf_uchiwa: { ...W('fan', 5, 2, 1), ...F, name: 'わっしょいうちわ', bonus: { mag: 5 }, sell: 430, desc: '真ん中に「祭」の字のうちわ。暑い日は敵より先に、自分をあおいでしまう。' },
  c14bf_apple: { ...W('bat', 5, 2, 1), ...F, name: 'りんごあめのバット', bonus: { str: 3, hp: 6 }, sell: 440, desc: '大きなりんごあめの形をしたバット。なめても甘くない。3人が、もう試した。' },
  c14bf_candy: { ...W('staff', 5, 2, 1.1), ...F, name: 'わたあめのつえ', bonus: { mag: 6, heal: 6 }, sell: 430, desc: 'わたあめの形をした、ふわふわのつえ。雨の日も、しぼまない。' },
  c14bf_tray: { ...S(5, 2, 1), ...F, name: 'おぼんのたて', bonus: { def: 3 }, sell: 420, desc: 'ごちそうを運ぶ、丸いおぼん。いざという時は、たてになる。いざという時だけにしよう。' },
  c14bf_ring: { type: 'acc', rank: 5, rarity: 2, ...F, name: '輪投げの首飾り', bonus: { hp: 8, agi: 4 }, sell: 400, desc: '輪投げの輪を、3つつないだ首飾り。カラカラと、楽しい音がする。' },
};

// ───── 素材 ─────
export const GOLD_EGG = 'c14b_gold_egg';
export const BIG_BUTTON = 'c14b_big_button';
const MATS = {
  [GOLD_EGG]: { name: '金の卵', type: 'mat', price: 0, sell: 9000, desc: '大ガチョウの、金の卵。もう、中は動かない。店で高く売れる。鍛冶屋で、鍛えた装備のわくに入れることもできる。' },
  [BIG_BUTTON]: { name: '大きなボタン', type: 'mat', price: 0, sell: 470, desc: 'ガリガンの上着のボタン。大きすぎて、お皿とまちがえる。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果。1こ で 入れられて 値が 1 上がる
export const C14B_FX_MATS = { [GOLD_EGG]: { weapon: 'crit', armor: 'mpregen', plus: 1, n: 1 }, [BIG_BUTTON]: { weapon: 'slay_material', armor: 'hp', plus: 1, n: 1 } };

export const ITEMS_C14B = { ...WEAPONS, ...ARMOR, ...FEST, ...MATS };
export const C14B_SHOP_WEAPONS = Object.keys(WEAPONS);
export const C14B_SHOP_ARMOR = Object.keys(ARMOR);
export const C14B_SHOP_ADD = [...C14B_SHOP_WEAPONS, ...C14B_SHOP_ARMOR];
export const C14B_FEST = Object.keys(FEST);
// 読みがな（あいうえお順の ならびかえ）
export const C14B_ITEM_KANA = {
  c14bs_fan: 'まめのきのおうぎ', c14bs_dagger: 'まめのきのないふ', c14bs_boomerang: 'まめのきのぶーめらん', c14bs_bat: 'まめのきのばっと', c14bs_cloak: 'まめのきのまんと', c14bs_hat: 'まめのきのぼうし',
  c14bf_happi: 'まつりのはっぴ', c14bf_bowl: 'きんぎょばちのぼうし', c14bf_mask: 'しろぎつねのおめん', c14bf_uchiwa: 'わっしょいうちわ', c14bf_apple: 'りんごあめのばっと', c14bf_candy: 'わたあめのつえ', c14bf_tray: 'おぼんのたて', c14bf_ring: 'わなげのくびかざり',
  [GOLD_EGG]: 'きんのたまご', [BIG_BUTTON]: 'おおきなぼたん',
};
