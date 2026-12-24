// 第5部「名もない大地」第1章 第4幕「大あごの王」の 品（戦いの 係。items.js で まぜる。物語の 係が 店・拾い物・章の 終わりの お礼で 使う）
// docs/plan-part5.md の 7・さいごの「実装メモ」
//
// ・店の ランク 21（C15D_SHOP_ADD。11こ）: 骨・化石・朝の 草の海の 品。C15D_SHOP_OPEN（＝ c15d_start）から
//   武器 6 … 強さは ランク 20 と 同じ 段（職業の ★5〈k 2.14〉より 下に すると、もう 上がらない）。その ぶん、おまけが 1.5倍 くらい
//   防具 5 … k 2.64〜2.66（ランク 20 の 2.60〜2.62 から 1だん。data/shop-rank.js の SHOP_RANK_K[21] と 同じ）
// ・見た目の 品 6こ（C15D_FUN。src: 'c15df'）: 強くない・着て 楽しい 物。ランク5・★2。谷の 拾い物・サブクエストの お礼など（物語の 係）
// ・記念の 品（C15D_MEMORY）「初めての足跡のお守り」: 第1章の 終わりに 家族 ひとりずつ 1つ。売れない・強すぎない（ランク8・★3 くらい）
// ・素材: 夜色のたてがみ（長）・王のうろこ（王。自然に ぬけた 物）。鍛冶屋の 効果の わく
// id の 先頭: c15ds_（店）・c15df_（見た目）・c15d_（記念・素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, whip: 0.85, staff: 0.36, boomerang: 0.62, bat: 0.95 };
const ARMOR_K = { cloth: 1, heavy: 1.65, robe: 1.1, gi: 1.2 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

export const C15D_SHOP_K = { lo: 2.64, mid: 2.65, hi: 2.66 };
const WK = 2.135, SK = C15D_SHOP_K;
const SHOP = {
  c15ds_sword: { ...W('sword', 10, 0, WK), name: '化石の大剣', price: 83600, bonus: { str: 7, hp: 10 }, desc: '岩の中から出てきた化石を、そのまま使った大剣。うずまきの貝が、3つうまっている。力とHPが少し上がる。' },
  c15ds_axe: { ...W('axe', 10, 0, WK), name: '大あごのオノ', price: 83200, bonus: { hp: 20, str: 4 }, desc: '王の口をまねて作った、ギザギザのオノ。大きく開けて、がぶり。HPと力が少し上がる。' },
  c15ds_whip: { ...W('whip', 10, 0, WK), name: '背骨のムチ', price: 81800, bonus: { agi: 9, def: 4 }, desc: '小さな骨を、たくさんつないだムチ。ふると、カラカラと、楽しい音がする。素早さと守りが少し上がる。' },
  c15ds_staff: { ...W('staff', 10, 0, 2.12), name: '骨笛のつえ', price: 80400, bonus: { mag: 26, heal: 24 }, desc: '風がふくと、ひとりでに鳴るつえ。谷の風の歌を、覚えている。魔力と回復の力が上がる。' },
  c15ds_dagger: { ...W('dagger', 10, 0, WK), name: 'うずまき化石のナイフ', price: 81400, bonus: { agi: 14 }, crit: 0.03, desc: 'ぐるぐるもようの化石をといだナイフ。じっと見ていると、少しねむくなる。素早さと会心が少し上がる。' },
  c15ds_boomerang: { ...W('boomerang', 10, 0, WK), name: '三日月骨のブーメラン', price: 82600, bonus: { agi: 8, str: 4 }, desc: '三日月の形の、軽い骨のブーメラン。投げると、敵全体に当たる。素早さと力が少し上がる。' },
  c15ds_mail: { ...A('heavy', 10, 0, SK.lo), name: '骨組みのよろい', price: 86400, bonus: { hp: 54, str: 3 }, desc: '大きなあばら骨の形をした、白いよろい。中は広くて、風通しもいい。HPと力が少し上がる。' },
  c15ds_robe: { ...A('robe', 10, 0, SK.mid), name: '朝の草の海のローブ', price: 84600, bonus: { mag: 14, mp: 24 }, desc: '朝日にかがやく草の海の色をうつしたローブ。すそに、つゆの玉が光る。魔力とMPが少し上がる。' },
  c15ds_gi: { ...A('gi', 10, 0, SK.mid), name: '影走りの道着', price: 84000, bonus: { agi: 16, str: 5 }, desc: '夜の色をした、軽い道着。着て走ると、足音がしない。くしゃみの音は、する。素早さと力が少し上がる。' },
  c15ds_shield: { ...S(10, 0, SK.mid), name: 'あばら骨のたて', price: 82200, bonus: { hp: 24, def: 3 }, desc: 'あばら骨をならべた形のたて。すき間から、向こうがよく見える。HPと守りが少し上がる。' },
  c15ds_helm: { ...H(true, 10, 0, SK.hi), def: 85, name: '王の背びれのかぶと', price: 82800, bonus: { def: 5, mag: 8 }, desc: 'だいだい色の背びれがついた、強そうなかぶと。後ろの席の人は、前が見えない。守りと魔力が少し上がる。' }, // def は 85 まで（86 だと 前から ある 天空のかぶとの 数字が 1 上がる。items-r88.js の fitR88Legends）
};

const F = { src: 'c15df', price: 0 };
const FUN = {
  c15df_kigu: { ...A('cloth', 5, 2, 1), ...F, name: 'ホネホネのきぐるみ', bonus: { hp: 10, agi: 3 }, sell: 450, desc: '白い骨の絵がかいてある、黒いきぐるみ。暗い所では、骨だけが走っているように見える。' },
  c15df_jaw: { ...H(false, 5, 2, 1), ...F, name: '大あごのぼうし', bonus: { str: 3, hp: 5 }, sell: 430, desc: '大あごの王に、頭からぱっくり食べられたように見えるぼうし。中は、ふわふわ。' },
  c15df_niku: { ...W('bat', 5, 2, 1), ...F, name: '骨つき肉のバット', bonus: { hp: 10 }, sell: 450, desc: '骨つき肉にそっくりのバット。本物だと思った魔物が、時々、じっと見てくる。' },
  c15df_dig: { ...H(false, 5, 2, 1), ...F, name: '発掘隊のぼうし', bonus: { def: 2, mag: 3 }, sell: 420, desc: '化石をほる人の、つばの広いぼうし。かぶると、どの石も、すごい石に見えてくる。' },
  c15df_crown: { ...H(false, 5, 2, 1), ...F, name: '朝つゆの花かんむり', bonus: { mp: 8, heal: 4 }, sell: 420, desc: '朝の草の海でつんだ花のかんむり。つゆの玉が、昼になっても消えない。' },
  c15df_plush: { ...X(5, 2), ...F, name: '相棒のぬいぐるみ', bonus: { hp: 8, def: 3 }, sell: 430, desc: '相棒が小さかったころの、ぬいぐるみ。本物の相棒が、毎日、となりにならんで立つ。' },
};

// 記念の 品（家族 ひとりずつ）
export const C15D_MEMORY = 'c15d_first_step';
const KEEP = {
  [C15D_MEMORY]: { ...X(8, 3), src: 'c15dm', unique: true, price: 0, sell: 0, name: '初めての足跡のお守り', bonus: { hp: 24, def: 5, agi: 5 }, desc: '相棒の足跡と、みんなの足跡を、ならべて型に取ったお守り。第1章を歩き終えた、家族の印。HPと守りと素早さが少し上がる。' },
};

export const NIGHT_MANE = 'c15d_night_mane';
export const KING_SCALE = 'c15d_king_scale';
const MATS = {
  [NIGHT_MANE]: { name: '夜色のたてがみ', type: 'mat', price: 0, sell: 540, desc: 'カゲバシリの長が、道をあける時に、そっと落としていった毛。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [KING_SCALE]: { name: '王のうろこ', type: 'mat', price: 0, sell: 560, desc: '自然にぬけた、大あごの王のうろこ。ごつごつして、少しだけ温かい。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（たてがみ … 会心 ／ みかわし・王の うろこ … ドラゴン系に 強い ／ HP）。1こ で 入れられて 値が 1 上がる
export const C15D_FX_MATS = { [NIGHT_MANE]: { weapon: 'crit', armor: 'evade', plus: 1, n: 1 }, [KING_SCALE]: { weapon: 'slay_dragon', armor: 'hp', plus: 1, n: 1 } };

export const ITEMS_C15D = { ...SHOP, ...FUN, ...KEEP, ...MATS };
export const C15D_SHOP_ADD = Object.keys(SHOP);
export const C15D_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C15D_ITEM_KANA = {
  c15ds_sword: 'かせきのたいけん', c15ds_axe: 'おおあごのおの', c15ds_whip: 'せぼねのむち', c15ds_staff: 'ほねぶえのつえ', c15ds_dagger: 'うずまきかせきのないふ', c15ds_boomerang: 'みかづきぼねのぶーめらん',
  c15ds_mail: 'ほねぐみのよろい', c15ds_robe: 'あさのくさのうみのろーぶ', c15ds_gi: 'かげばしりのどうぎ', c15ds_shield: 'あばらぼねのたて', c15ds_helm: 'おうのせびれのかぶと',
  c15df_kigu: 'ほねほねのきぐるみ', c15df_jaw: 'おおあごのぼうし', c15df_niku: 'ほねつきにくのばっと', c15df_dig: 'はっくつたいのぼうし', c15df_crown: 'あさつゆのはなかんむり', c15df_plush: 'あいぼうのぬいぐるみ',
  [C15D_MEMORY]: 'はじめてのあしあとのおまもり', [NIGHT_MANE]: 'よるいろのたてがみ', [KING_SCALE]: 'おうのうろこ',
};
