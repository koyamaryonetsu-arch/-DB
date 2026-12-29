// 第6部 第2章 第2幕の 品（戦いの 係。items.js で まぜる）※ ネタバレ注意。docs/part6/plan-c19b.md
//
// ・店の ランク 31（C19B_SHOP_ADD。10こ）: 音の 島の 塩と、夕けむりの 島の 台所の 品。売る 所は 音の 島の 舟着きの オクミ（SHOPS.c19b_shop。shops.js は 物語の 係）
//   武器 6 … 強さは ランク 22〜30 と 同じ 段（職業の ★5〈k 2.14〉より 上に しない）。おまけが ランク 30 より 少し 多い
//   防具 4 … k 2.96〜2.98（data/shop-rank.js の SHOP_RANK_K[31] と 同じ）
// ・合わせの品 2つ（C19B_CRAFT。src: 'c19bc'）: 鍛冶屋の「作る」（C19B_RECIPES）
// ・見た目の 品 4つ（C19B_FUN。src: 'c19bf'）: 強さは 無し。結晶の耳飾り・宿の前かけ・塩の外とうは より道の ほうび（1人 1つ）・えんとつ帽は 店（C19B_SHOP_FUN）
// ・素材 4つ: 鳴る塩（音の 島の 魔物・宝箱）・夕焼けのすす（夕けむりの 島の 魔物・宝箱）・塩の花（鳴りやまず）・えんとつれんが（くすぶり）
import { HIGE19, ITO19 } from './items-c19a.js';

const SWORD = [0, 6, 12, 20, 30, 40, 50, 61, 72, 85, 100];
const CLOTH = [0, 5, 10, 14, 17, 22, 27, 33, 39, 46, 54];
const CAT_K = { sword: 1, spear: 0.92, axe: 1.1, claw: 0.9, fan: 0.66, boomerang: 0.62, staff: 0.36 };
const ARMOR_K = { cloth: 1, gi: 1.2, heavy: 1.65, robe: 1.1 };
const W = (cat, R, rarity, k) => ({ type: 'weapon', cat, rank: R, rarity, atk: Math.floor(SWORD[R] * CAT_K[cat] * k) });
const A = (armorType, R, rarity, k) => ({ type: 'armor', armorType, rank: R, rarity, def: Math.round(CLOTH[R] * ARMOR_K[armorType] * k) });
const H = (helm, R, rarity, k) => ({ type: 'head', rank: R, rarity, ...(helm ? { helm: true } : {}), def: Math.round(CLOTH[R] * (helm ? 0.6 : 0.4) * k) });
const S = (R, rarity, k) => ({ type: 'shield', rank: R, rarity, def: Math.round(CLOTH[R] * k) });

export const C19B_SHOP_OPEN = 'c19b_m_o1'; // 店が 開く 印（ランク 31 も この 印から。data/shop-rank.js）
export const C19B_SHOP_K = { lo: 2.96, mid: 2.97, hi: 2.98 };
const WK = 2.139, SK = C19B_SHOP_K; // 斧は、宝の地図の 主の 武器（j5）に 1つ とどかない 数を じかに 書く（items-c19a.js と 同じ）
const fx = (k) => [{ k, v: 3 }];
const SHOP = {
  c19bs_sword: { ...W('sword', 10, 0, WK), name: '塩切りの剣', price: 109200, bonus: { str: 16, hp: 38 }, fx: fx('el_ice'), desc: '塩の結晶を、目にそって割るための、真っ直ぐな刃。切り口が、鏡のようになる。力とHPが少し上がり、氷の技が少し強くなる。' },
  c19bs_spear: { ...W('spear', 10, 0, WK), name: '火ばしのヤリ', price: 109200, bonus: { str: 14, agi: 16 }, fx: fx('el_fire'), desc: '大きなかまどの火を、遠くから直すための、二本足のヤリ。先は、いつも少し温かい。力と素早さが少し上がり、炎の技が少し強くなる。' },
  c19bs_axe: { ...W('axe', 10, 0, WK), atk: 234, name: '薪割りのオノ', price: 109200, bonus: { hp: 66, str: 10 }, fx: fx('el_wind'), desc: '一日に、百本割ってきたオノ。柄の、手の当たる所だけ、色がちがう。HPと力が少し上がり、風の技が少し強くなる。' },
  c19bs_fan: { ...W('fan', 10, 0, WK), name: 'ふいごのおうぎ', price: 107600, bonus: { mag: 20, agi: 14 }, fx: fx('el_wind'), desc: 'ふいごの皮を、張り直したおうぎ。あおぐと、火が一回り大きくなる。魔力と素早さが少し上がり、風の技が少し強くなる。' },
  c19bs_boomerang: { ...W('boomerang', 10, 0, WK), name: 'なべぶたのブーメラン', price: 106800, bonus: { agi: 22, str: 9 }, fx: fx('el_light'), desc: '投げると、かたかた鳴って、もどって来る。落とすと、しばらく回り続ける。素早さと力が少し上がり、光の技が少し強くなる。' },
  c19bs_staff: { ...W('staff', 10, 0, 2.12), name: '鳴り石のつえ', price: 105800, bonus: { mag: 42, heal: 46 }, fx: fx('el_bolt'), desc: '先に、小さな石が二つ。歩くと、低い音で鳴る。石どうしは、さわっていない。魔力と回復の力が上がり、雷の技が少し強くなる。' },
  c19bs_mail: { ...A('heavy', 10, 0, SK.lo), name: 'れんがのよろい', price: 112000, bonus: { hp: 100, str: 10 }, resist: { fire: 0.9 }, desc: '焼いたれんがを、鉄のわくに並べたよろい。夕方になっても、まだ温かい。HPと力が少し上がり、炎に少し強くなる。' },
  c19bs_robe: { ...A('robe', 10, 0, SK.mid), name: '夕焼けのローブ', price: 109400, bonus: { mag: 28, mp: 30 }, resist: { fire: 0.9 }, desc: '夕焼けのすすで、三回染めたローブ。朝に着ても、夕方の色をしている。魔力とMPが上がり、炎に少し強くなる。' },
  c19bs_shield: { ...S(10, 0, SK.mid), name: '結晶のたて', price: 107600, bonus: { hp: 54, def: 9 }, resist: { light: 0.94, dark: 0.94 }, desc: '一まいの、大きな塩の結晶。向こう側が、少し曲がって見える。HPと守りが少し上がり、光と闇に、ほんの少し強くなる。' },
  c19bs_hat: { ...H(false, 10, 0, SK.hi), name: '耳当ての帽子', price: 108200, bonus: { mag: 18, agi: 16 }, resist: { ice: 0.9 }, desc: 'フェルトの耳当てが、付いた帽子。着けると、自分の声が、近くなる。魔力と素早さが少し上がり、氷に少し強くなる。' },
};

// 見た目だけ（強さは 無し）・売れない（sell 0）。より道の ほうびは 1人 1つ（unique … ゆずる・分解も できない）
const F = { rank: 5, rarity: 2, src: 'c19bf', sell: 0 }, GIFT = { ...F, unique: true, price: 0 };
const LOOK = '見た目を楽しむ品で、強さは変わらない。', LOOK_ACC = '見た目を楽しむ品で、強さは上がらない。着けると、今のアクセは袋にもどる。'; // アクセには 見た目の わくが ない（items-c19a.js の ランタンと 同じ）
const SHOP_FUN = {
  c19bf_entotsu: { type: 'head', ...F, price: 18000, def: 0, name: 'えんとつ帽', desc: `夕けむりの島の、かさ付きのえんとつに、そっくり。けむりは、出ない。${LOOK}` },
};
const FUN = {
  c19bf_mimi: { type: 'acc', ...GIFT, name: '結晶の耳飾り', desc: `小さな塩の結晶が、一つずつ。ゆれても、鳴らない。${LOOK_ACC}` },
  c19bf_maekake: { type: 'armor', armorType: 'cloth', ...GIFT, def: 0, name: '宿の前かけ', desc: `洗い物の水が、はねても平気な、厚い布。ひもが長い。${LOOK}` },
  c19bf_gaitou: { type: 'armor', armorType: 'cloth', ...GIFT, def: 0, name: '塩の外とう', desc: `塩で固く織り直した布。折り目が、四つある。${LOOK}` },
  ...SHOP_FUN,
};

export const NARUSHIO19 = 'c19b_narushio', SUSU19 = 'c19b_yususu', HANA19 = 'c19b_hana', RENGA19 = 'c19b_renga';
const MATS = {
  [NARUSHIO19]: { name: '鳴る塩', type: 'mat', price: 0, sell: 138, desc: '耳元で、ふると、海の音。なめると、ただ、しょっぱい。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [SUSU19]: { name: '夕焼けのすす', type: 'mat', price: 0, sell: 138, desc: '指に付くと、だいだい色。洗っても、朝まで、落ちない。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [HANA19]: { name: '塩の花', type: 'mat', price: 0, sell: 880, desc: '白い、六まいの花。水に入れると、花だけ、とける。鍛冶屋で、鍛えた装備のわくに入れられる。' },
  [RENGA19]: { name: 'えんとつれんが', type: 'mat', price: 0, sell: 880, desc: 'まだ、少し、温かい。いつの夕飯かは、分からない。鍛冶屋で、鍛えた装備のわくに入れられる。' },
};
// 鍛冶屋の 効果: 鳴る塩 … 氷の 技 ／ MPのいずみ・すす … 炎の 技 ／ HP・塩の花 … 光の 技 ／ 守り・れんが … 炎の 技 ／ 炎に 強い（下の 2つは 1こで 入り、値が 1 上がる）
export const C19B_FX_MATS = { [NARUSHIO19]: { weapon: 'el_ice', armor: 'mpregen' }, [SUSU19]: { weapon: 'el_fire', armor: 'hp' }, [HANA19]: { weapon: 'el_light', armor: 'def', plus: 1, n: 1 }, [RENGA19]: { weapon: 'el_fire', armor: 'res_fire', plus: 1, n: 1 } };

// ───── 合わせの品 ─────
const T = { rarity: 3, src: 'c19bc', forge: true, price: 0, sell: 6400 };
const CRAFT = {
  c19bc_claw: { ...W('claw', 10, 3, 2.12), ...T, name: '鳴り塩のツメ', bonus: { str: 18, agi: 17 }, fx: [{ k: 'el_ice', v: 3 }, { k: 'el_light', v: 3 }], desc: '塩の花を、指の先に並べたツメ。振ると、高い音がする。力と素早さが上がり、氷と光の技が少し強くなる。' },
  c19bc_mantle: { ...A('cloth', 10, 3, 2.44), ...T, name: '夕すすの外とう', bonus: { hp: 72, mp: 42 }, resist: { fire: 0.87, dark: 0.87 }, desc: '夕焼けのすすで染めた、だいだい色の外とう。日が落ちるころ、少しだけ明るい。HPとMPが上がり、炎と闇に強くなる。' },
};
// レシピ（data/forge.js が この 幕が 開いて いる 時だけ 足す）
const need = [C19B_SHOP_OPEN];
export const C19B_RECIPES = [
  { id: 'c19bc_claw', gold: 61000, mats: [[NARUSHIO19, 6], [HIGE19, 3], [HANA19, 1]], open: need },
  { id: 'c19bc_mantle', gold: 57000, mats: [[SUSU19, 6], [ITO19, 3], [RENGA19, 1]], open: need },
];

export const ITEMS_C19B = { ...SHOP, ...FUN, ...MATS, ...CRAFT };
export const C19B_SHOP_ADD = Object.keys(SHOP), C19B_SHOP_FUN = Object.keys(SHOP_FUN), C19B_FUN = Object.keys(FUN), C19B_CRAFT = Object.keys(CRAFT);
// 読みがな（あいうえお順の ならびかえ）
export const C19B_ITEM_KANA = {
  c19bs_sword: 'しおきりのけん', c19bs_spear: 'ひばしのやり', c19bs_axe: 'まきわりのおの', c19bs_fan: 'ふいごのおうぎ', c19bs_boomerang: 'なべぶたのぶーめらん', c19bs_staff: 'なりいしのつえ',
  c19bs_mail: 'れんがのよろい', c19bs_robe: 'ゆうやけのろーぶ', c19bs_shield: 'けっしょうのたて', c19bs_hat: 'みみあてのぼうし',
  c19bf_mimi: 'けっしょうのみみかざり', c19bf_maekake: 'やどのまえかけ', c19bf_gaitou: 'しおのがいとう', c19bf_entotsu: 'えんとつぼう',
  [NARUSHIO19]: 'なるしお', [SUSU19]: 'ゆうやけのすす', [HANA19]: 'しおのはな', [RENGA19]: 'えんとつれんが',
  c19bc_claw: 'なりしおのつめ', c19bc_mantle: 'ゆうすすのがいとう',
};
