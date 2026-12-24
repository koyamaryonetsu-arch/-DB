// 第5部「名もない大地」第1章 第3幕「ドンドコ村」の 品（戦いの 係。items.js で まぜる。物語の 係が 店・拾い物・村の お礼で 使う）
// docs/plan-part5.md の 6・さいごの「実装メモ」
//
// ・店の ランク 20 の 終わり（C15C_SHOP_ADD。8こ）: 太鼓・葉っぱ・木の実の 品。第1幕・第2幕に なかった 使い道
//   武器 4 … 太鼓のばち（バット。力）・木の実割りのツメ（会心）・花かさのおうぎ（回復と魔力）・つり橋のやり（HPと守り）
//   防具 3 … 木の皮のよろい（重い）・密林のローブ・太鼓たたきの道着（ローブと 道着は 第1幕と べつの おまけ）／ アクセサリー 1 … 木の実の首飾り
//   強さは 第1幕・第2幕と 同じ 段（武器 k 2.12〜2.135・防具 k 2.60〜2.62。職業の ★5 より 下）
// ・見た目の 品 6こ（C15C_FUN。src: 'c15cf'）: 強くない・着て 楽しい 物。ランク5・★2。村の お礼・船の 忘れ物など（物語の 係）
// ・素材: からくりのねじ（おり）・曲がった釣り針（船長）。鍛冶屋の 効果の わく
// id の 先頭: c15cs_（店）・c15cf_（見た目）・c15c_（素材）
const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { bat: 0.95, claw: 0.9, fan: 0.66, spear: 0.92 };
const ARMOR_K = { heavy: 1.65, robe: 1.1, gi: 1.2 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (R, rarity, k) => ({ type: 'head', rank: R, rarity, def: Math.round(CLOTH[R] * 0.4 * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });
const X = (R, rarity) => ({ type: 'acc', rank: R, rarity });

const SHOP = {
  c15cs_bat: { ...W('bat', 10, 0, 2.135), name: '太鼓のばち', price: 79600, bonus: { str: 5, agi: 4 }, desc: '村の大太鼓をたたく、太くて長いばち。ふるたびに、「ドン」と、おなかにひびく。力と素早さが少し上がる。' },
  c15cs_claw: { ...W('claw', 10, 0, 2.13), name: '木の実割りのツメ', price: 78400, bonus: { str: 3 }, crit: 0.02, desc: 'かたい木の実を割るための、丈夫なツメ。コツをつかむと、一発で割れる。力が少し上がり、会心が少し出やすい。' },
  c15cs_fan: { ...W('fan', 10, 0, 2.13), name: '花かさのおうぎ', price: 77200, bonus: { heal: 16, mag: 8 }, desc: 'パックンカサの花びらの形のおうぎ。開くと、ぽんと音がする。回復の力と魔力が少し上がる。' },
  c15cs_spear: { ...W('spear', 10, 0, 2.13), name: 'つり橋のやり', price: 79000, bonus: { hp: 20, def: 4 }, desc: 'つり橋と同じつるを巻いた、よくしなるやり。何人乗っても、折れない。HPと守りが少し上がる。' },
  c15cs_mail: { ...A('heavy', 10, 0, 2.61), name: '木の皮のよろい', price: 82400, bonus: { hp: 30, agi: 6 }, desc: '厚い木の皮を何まいも重ねたよろい。見た目より軽くて、森のにおいがする。HPと素早さが少し上がる。' },
  c15cs_robe: { ...A('robe', 10, 0, 2.61), name: '密林のローブ', price: 80200, bonus: { heal: 14, mp: 18 }, desc: '大きな葉っぱとつるを編んだローブ。すそに、小さな花がさく。回復の力とMPが少し上がる。' },
  c15cs_gi: { ...A('gi', 10, 0, 2.61), name: '太鼓たたきの道着', price: 79800, bonus: { str: 5, hp: 22 }, desc: '太鼓をたたく日に着る、うでを回しやすい道着。背中に、うずまきのしるし。力とHPが少し上がる。' },
  c15cs_neck: { ...X(10, 0), name: '木の実の首飾り', price: 53500, bonus: { hp: 24, mp: 14 }, desc: '色とりどりの木の実をつないだ首飾り。歩くと、からころ鳴る。HPとMPが上がる。' },
};

const F = { src: 'c15cf', price: 0 };
const FUN = {
  c15cf_zukin: { ...H(5, 2, 1), ...F, name: '葉のずきん', bonus: { def: 2, mp: 5 }, sell: 410, desc: '大きな葉っぱを重ねたずきん。じっとしていると、小さな虫が、とまりに来る。' },
  c15cf_acorn: { ...H(5, 2, 1), ...F, name: 'どんぐりぼうし', bonus: { hp: 9, def: 1 }, sell: 410, desc: 'どんぐりのかさそっくりの、丸いぼうし。大人が見ると、みんな、頭をなでたくなる。' },
  c15cf_drum: { ...S(5, 2, 1), ...F, name: 'ドンドコだいこ', bonus: { hp: 8 }, sell: 440, desc: '子ども用の、小さな太鼓。たてにもなるが、たたかれると、いい音がしてしまう。' },
  c15cf_captain: { ...H(5, 2, 1), ...F, name: '羽の船長ぼうし', bonus: { str: 2, agi: 4 }, sell: 430, desc: '魚のしるしと、大きな羽のついた、船長のぼうし。かぶると、わっはっはと笑いたくなる。' },
  c15cf_hook: { ...W('claw', 5, 2, 1), ...F, name: '釣り針の手', bonus: { agi: 3, def: 2 }, sell: 440, desc: '大きな釣り針の形の手袋。やわらかくできていて、安全。ただし、自分の服に、よく引っかかる。' },
  c15cf_clock: { ...X(5, 2), ...F, name: '大きな目覚まし時計', bonus: { agi: 5, hp: 6 }, sell: 420, desc: '首から下げる、大きな目覚まし時計。チクタク鳴ると、どこかで、だれかがおびえる。' },
};

export const GEAR_SCREW = 'c15c_screw';
export const BENT_HOOK = 'c15c_bent_hook';
const MATS = {
  [GEAR_SCREW]: { name: 'からくりのねじ', type: 'mat', price: 0, sell: 520, desc: 'からくりおりから、ぽろりと落ちた大きなねじ。まだ、少し回っている。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [BENT_HOOK]: { name: '曲がった釣り針', type: 'mat', price: 0, sell: 530, desc: 'いろいろな物に引っかかりすぎて、曲がった釣り針。魚は、一度もつれていない。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果（からくりのねじ … 物の 魔物に 強い ／ 守備力・曲がった釣り針 … HP吸収 ／ みかわし）。1こ で 入れられて 値が 1 上がる
export const C15C_FX_MATS = { [GEAR_SCREW]: { weapon: 'slay_material', armor: 'def', plus: 1, n: 1 }, [BENT_HOOK]: { weapon: 'drain', armor: 'evade', plus: 1, n: 1 } };

export const ITEMS_C15C = { ...SHOP, ...FUN, ...MATS };
export const C15C_SHOP_ADD = Object.keys(SHOP);
export const C15C_FUN = Object.keys(FUN);
// 読みがな（あいうえお順の ならびかえ）
export const C15C_ITEM_KANA = {
  c15cs_bat: 'たいこのばち', c15cs_claw: 'きのみわりのつめ', c15cs_fan: 'はなかさのおうぎ', c15cs_spear: 'つりばしのやり', c15cs_mail: 'きのかわのよろい', c15cs_robe: 'みつりんのろーぶ', c15cs_gi: 'たいこたたきのどうぎ', c15cs_neck: 'きのみのくびかざり',
  c15cf_zukin: 'はのずきん', c15cf_acorn: 'どんぐりぼうし', c15cf_drum: 'どんどこだいこ', c15cf_captain: 'はねのせんちょうぼうし', c15cf_hook: 'つりばりのて', c15cf_clock: 'おおきなめざましどけい',
  [GEAR_SCREW]: 'からくりのねじ', [BENT_HOOK]: 'まがったつりばり',
};
