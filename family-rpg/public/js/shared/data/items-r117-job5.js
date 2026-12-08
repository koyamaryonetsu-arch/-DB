// 第117回 G2班: 職業ごとの ★5 の 武器（210本。docs/plan-r117-now.md の「G の 決まり」5・plan-winter-overhaul.md の 1.・plan-treasure-v2.md の 2-3）
//   宝の地図の 主（地図 Lv 高め・金の 地図）の ごほうび。職業 1つに 1本、その 職業が 持てる 武器の 種類で、その 職業らしい 名前・形・効果。
//   items.js が ITEMS に まぜる（作品の 装備〈items-r88.js〉と 同じ 形。fitR88Legends の あと なので、作品の 伝説の 数字は かわらない）。
//   地図の 主の ごほうびの 表（T班）からは shared/job5-loot.js の jobStar5For を よぶ。
//
// 1本の 形（ふつうの 装備と 同じ。鍛える・効果の わく〈G1班〉に そのまま のる）
//   type: 'weapon'・cat・rank 10・rarity 5（★5）・src 'job5'（宝の洞窟・ひみつのダンジョン・店の 入れ物に 入らない）
//   job … その 職業の id（data/jobs.js）/ jobTier … 段（0 基本職 〜 4 幻の職業）/ theme … 宝の地図の テーマ（JOB5_THEMES）
//   atk … 100（ランク10の 剣）× 武器の 種類の わりあい × 段の 強さ（JOB5_K）
//   bonus … 得意な 強さ 2つ（その 職業の 倍率の 高い 強さ。1つめ 大きく・2つめ 小さく。つえで 魔力・回復が 得意なら もっと 大きく）
//   fx … 生まれつきの 効果 1つ（data/gear-fx.js の GEAR_FX の 武器の 効果。shared/gear-r88.js の innateFx が 計算する。+3 ごとに 1 上がる）
//
// 強さの 決め方（docs/plan-r117-now.md の「G2班の 実装メモ」）
//   ・地図の 主から 出る ころ（地図 Lv30〜50・第2部 第8章の あと 〜 第3部）の 店の いちばん よい 武器
//     （くぼ地の 武具屋〈ランク10・剣 208・ブーメラン 131〉）より 強い
//   ・今 ある ★5 の 武器の いちばん 上（剣 228 ＝ 2.28倍）と 同じ くらい。基本職 2.14 → 幻の職業 2.28 で 少しずつ 上がる

const CAT_K = { sword: 1, axe: 1.1, dagger: 0.72, spear: 0.92, claw: 0.9, whip: 0.85, staff: 0.36, fan: 0.66, boomerang: 0.62, bat: 0.95 };
export const JOB5_SRC = 'job5';
export const JOB5_RANK = 10;
// 段（基本職・上級職・超級職・伝説・幻）ごとの 強さ（ランク10の 剣 100 に かける）
export const JOB5_K = [2.14, 2.17, 2.2, 2.24, 2.28];
// 生まれつきの 効果の 値（段ごと）。ねむり・マヒ・毒は 出る 確率が ひくいので 少し 足す
const FX_V = [6, 6, 7, 7, 8];
const FX_V_UP = { sleep: 4, paralyze: 4, poison: 2 };
// 得意な 強さの 上がり方（段ごと。1つめ・2つめ）。つえで 魔力・回復が 得意な 職業は 攻撃力が ひくい ぶん 足す
const BONUS_MAIN = [14, 15, 16, 18, 20];
const BONUS_SUB = [8, 9, 10, 11, 12];
const STAFF_UP = [8, 4];
const CASTER = new Set(['mag', 'heal']);
// 売り値（items-r88-kit.js の 伝説と 同じ 式: 4500 ×（0.7 ＋ 0.15 × 5））
const SELL = 6530;

// 宝の地図の テーマ（plan-treasure-v2.md の 4. の 10テーマ）
export const JOB5_THEMES = ['fire', 'ice', 'earth', 'thunder', 'water', 'wind', 'dark', 'forest', 'light', 'machine'];
export const JOB5_THEME_NAMES = { fire: '炎', ice: '氷', earth: '大地', thunder: '雷', water: '水', wind: '風', dark: '闇', forest: '森', light: '光', machine: '機械' };

// 効果の 説明の さいご（説明の 文の あとに つける）
const EL = { fire: '炎', ice: '氷', bolt: '雷', wind: '風', light: '光', dark: '闇' };
const RACE = { dragon: 'ドラゴン', undead: 'ゾンビ', beast: 'けもの', demon: 'あくま', material: '物質', slime: 'スライム', spirit: 'ゆうれい', plant: '草' };
export function job5FxTail(k) {
  if (k.startsWith('el_')) return `普通の攻撃が${EL[k.slice(3)]}の力になる。`;
  if (k.startsWith('slay_')) return `${RACE[k.slice(5)]}系の敵に強い。`;
  return {
    atk: '攻撃力が上がる。', crit: '会心の一撃が出やすい。', chase: '時々もう1回攻撃する。', drain: '与えたダメージでHPが回復する。',
    mana: '攻撃が当たるとMPが回復する。', poison: '時々敵を毒にする。', sleep: '時々敵をねむらせる。', paralyze: '時々敵をマヒさせる。',
  }[k] || '';
}

// 1行: [職業, 武器の 種類, 形（data/gear-looks.js）, 名前, 読み, 効果, テーマ, 得意な 強さ（1つめ,2つめ）, 説明]
// ───── 基本職（32）─────
const T0 = [
  ['warrior', 'sword', 'great', '大地斬りの大剣', 'だいちぎりのたいけん', 'atk', 'earth', 'str,def', '大地ごと敵を切りふせる、戦士の大きな剣。'],
  ['monk', 'claw', 'fist', '百裂拳のこて', 'ひゃくれつけんのこて', 'chase', 'wind', 'agi,str', '目にも止まらぬ速さで打ち込む、武闘家のこて。'],
  ['priest', 'staff', 'healing', '聖なる祈りのつえ', 'せいなるいのりのつえ', 'slay_undead', 'light', 'heal,def', '祈ると、白い光があふれ出す僧侶のつえ。'],
  ['mage', 'staff', 'wizard', '炎の魔導師のつえ', 'ほのおのまどうしのつえ', 'el_fire', 'fire', 'mag,agi', '先から赤い火の玉が飛び出す、魔法使いのつえ。'],
  ['performer', 'fan', 'wing', '大歓声のおうぎ', 'だいかんせいのおうぎ', 'mana', 'wind', 'agi,mag', 'ひとまいするたびに、拍手が鳴りやまないおうぎ。'],
  ['jester', 'boomerang', 'star', '気まぐれ星のブーメラン', 'きまぐれぼしのぶーめらん', 'crit', 'wind', 'agi,mag', 'どこへ飛ぶか分からないのに、なぜか当たる星のブーメラン。'],
  ['salaryman', 'dagger', 'pen', '社運をかけた万年筆', 'しゃうんをかけたまんねんひつ', 'chase', 'machine', 'def,str', '大事な契約をいくつもまとめてきた、会社員の万年筆。'],
  ['idol', 'fan', 'mic', '虹色ステージのマイク', 'にじいろすてーじのまいく', 'el_light', 'light', 'agi,heal', '歌うと、ステージのような七色の光があふれるマイク。'],
  ['railman', 'staff', 'flag', '出発進行の合図旗', 'しゅっぱつしんこうのあいずばた', 'paralyze', 'machine', 'def,str', 'ふると、敵もぴたりと止まる鉄道員の旗。'],
  ['ballplayer', 'bat', 'mbat', '満塁ホームランのバット', 'まんるいほーむらんのばっと', 'crit', 'earth', 'str,agi', '満塁で打った大ホームランの、思い出の金属バット。'],
  ['schoolkid', 'boomerang', 'cross', '夏休みの大ブーメラン', 'なつやすみのおおぶーめらん', 'chase', 'wind', 'agi,heal', '夏休みの工作で作った、とてもよく飛ぶブーメラン。'],
  ['civil_local', 'spear', 'pennant', '町を守る防災の旗やり', 'まちをまもるぼうさいのはたやり', 'paralyze', 'earth', 'def,heal', '防災訓練の先頭に立つ、町の公務員の旗やり。'],
  ['cook', 'dagger', 'chefknife', '名人の三徳包丁', 'めいじんのさんとくぼうちょう', 'slay_beast', 'fire', 'heal,str', 'どんな肉もさばいてしまう、料理名人の包丁。'],
  ['parttimer', 'dagger', 'knife', 'がんばり屋のカッター', 'がんばりやのかったー', 'chase', 'machine', 'agi,str', 'ダンボールを次々に開けてきた、アルバイトのカッター。'],
  ['neet', 'fan', 'pillow', '極上の羽毛まくら', 'ごくじょうのうもうまくら', 'sleep', 'dark', 'mag,heal', 'たたかれた敵も、ついねむりたくなる、ふかふかのまくら。'],
  ['saiyan', 'claw', 'fist', '戦闘民族のこて', 'せんとうみんぞくのこて', 'atk', 'earth', 'str,agi', '戦うほどに強くなる、戦闘民族の古いこて。'],
  ['youtuber', 'staff', 'selfie', '百万回再生の自撮り棒', 'ひゃくまんかいさいせいのじどりぼう', 'mana', 'machine', 'agi,mag', '百万回見られた動画をとった、思い出の自撮り棒。'],
  ['gamer', 'boomerang', 'pad', '連射のゲームパッド', 'れんしゃのげーむぱっど', 'chase', 'machine', 'agi,str', 'ボタンを1秒に16回おせる、ゲーマーのパッド。'],
  ['okan', 'staff', 'ladle', '母の味のおたま', 'ははのあじのおたま', 'sleep', 'fire', 'heal,str', 'あったかいみそしるの香りで、敵もうとうとしてしまうおたま。'],
  ['spy', 'dagger', 'stiletto', '影の任務の短剣', 'かげのにんむのたんけん', 'paralyze', 'dark', 'agi,str', '先にしびれ薬がぬられた、スパイの隠し短剣。'],
  ['shonen_tantei', 'boomerang', 'ball', '探偵団のサッカーボール', 'たんていだんのさっかーぼーる', 'crit', 'wind', 'agi,mag', 'みんなの名前が書かれた、探偵団のサッカーボール。'],
  ['neko_robot', 'boomerang', 'boomer', '未来の不思議ブーメラン', 'みらいのふしぎぶーめらん', 'atk', 'machine', 'def,str', 'おなかのポケットから出てきた、未来のブーメラン。'],
  ['kappa', 'claw', 'claw', '清流の水かきツメ', 'せいりゅうのみずかきつめ', 'drain', 'water', 'str,agi', '川の主のカッパが使った、水かきのついたツメ。'],
  ['rurouni', 'sword', 'katana', '人を守る誓いの刀', 'ひとをまもるちかいのかたな', 'crit', 'wind', 'agi,str', 'だれも傷つけないと誓った、旅の剣士の刀。'],
  ['magician', 'staff', 'cane', '奇跡のマジックステッキ', 'きせきのまじっくすてっき', 'chase', 'light', 'agi,mag', 'ふると花やハトが飛び出す、手品師のステッキ。'],
  ['alchemist', 'spear', 'spear2', '錬成の石のやり', 'れんせいのいしのやり', 'atk', 'earth', 'mag,def', '地面から作り出した、とがった石のやり。'],
  ['plumber', 'axe', 'hammer', 'キノコ王国の大づち', 'きのこおうこくのおおづち', 'chase', 'forest', 'agi,str', 'キノコの国で、ジャンプしながら振り回す大づち。'],
  ['kishou', 'staff', 'clima', 'にわか雨の観測棒', 'にわかあめのかんそくぼう', 'mana', 'water', 'mag,agi', '空と雲を毎日見てきた、気象予報士の観測棒。'],
  ['hanyo_boy', 'claw', 'beast', '月夜の妖のツメ', 'つきよのあやかしのつめ', 'slay_demon', 'forest', 'str,agi', '月の夜に、妖怪の血でするどくなるツメ。'],
  ['samurai_kid', 'sword', 'wood', '天下一をめざす大木刀', 'てんかいちをめざすおおぼくとう', 'crit', 'thunder', 'str,agi', '天下一のサムライをめざして、毎日ふった大きな木刀。'],
  ['fishing_doshi', 'whip', 'dashin', '真っ直ぐ針の釣り竿', 'まっすぐばりのつりざお', 'el_wind', 'water', 'agi,mag', '曲がっていない針の、のんびり道士の釣り竿。ふると風がふく。'],
  ['furyo', 'bat', 'bat', '気合いの番長バット', 'きあいのばんちょうばっと', 'atk', 'earth', 'str,agi', '仲間を守るためだけにふる、けんか番長のバット。'],
];

// ───── 上級職（50）─────
const T1 = [
  ['battlemaster', 'sword', 'great', '無双の大剣', 'むそうのたいけん', 'atk', 'earth', 'str,agi', '戦いの達人が、敵をなぎ倒すために鍛えた大剣。'],
  ['paladin', 'spear', 'lance', '聖騎士の守りのやり', 'せいきしのまもりのやり', 'slay_demon', 'light', 'def,heal', '聖なる光が宿る、聖騎士のやり。'],
  ['magic_knight', 'sword', 'crystal', '三つの力の魔法剣', 'みっつのちからのまほうけん', 'el_ice', 'ice', 'str,mag', '炎と氷と雷の呪文を乗せられる、魔法戦士の剣。'],
  ['pirate', 'sword', 'saber', '七つの海のカトラス', 'ななつのうみのかとらす', 'chase', 'water', 'str,def', '七つの海を暴れ回った、海賊のカトラス。'],
  ['holyfist', 'claw', 'fist', '聖光のこぶし', 'せいこうのこぶし', 'el_light', 'light', 'agi,str', '聖なる光をこぶしに宿す、聖拳士のこて。'],
  ['ninja', 'boomerang', 'cross', '風神の大手裏剣', 'ふうじんのおおしゅりけん', 'el_wind', 'wind', 'agi,str', 'つむじ風をまとって飛ぶ、忍びの大きな手裏剣。'],
  ['tamer', 'whip', 'royal', '心をつなぐムチ', 'こころをつなぐむち', 'slay_beast', 'forest', 'str,agi', '魔物と心を通わせる、魔物使いのムチ。'],
  ['sage', 'staff', 'star', '悟りの賢者のつえ', 'さとりのけんじゃのつえ', 'el_ice', 'ice', 'mag,heal', '全ての呪文を学んだ賢者の、氷のように青いつえ。'],
  ['superstar', 'whip', 'star', 'スポットライトのムチ', 'すぽっとらいとのむち', 'mana', 'light', 'agi,heal', 'ふるたびに、スポットライトがあたるムチ。'],
  ['fortune', 'staff', 'crystal', '運命の水晶のつえ', 'うんめいのすいしょうのつえ', 'sleep', 'dark', 'mag,agi', '月のカードの力をこめた、占い師の水晶のつえ。'],
  ['samurai', 'sword', 'katana', '居合の名刀', 'いあいのめいとう', 'crit', 'ice', 'str,agi', '氷のようにすみきった、サムライの名刀。さやから一瞬でぬく。'],
  ['bucho', 'staff', 'cane', '会議室の指し棒', 'かいぎしつのさしぼう', 'sleep', 'machine', 'def,str', '長い会議で、だれもがねむくなる部長の指し棒。'],
  ['major_leaguer', 'bat', 'gbat', 'グランドスラムのバット', 'ぐらんどすらむのばっと', 'atk', 'thunder', 'str,agi', '海の向こうで、満塁ホームランを打った金のバット。'],
  ['middleschooler', 'bat', 'mbat', '部活の金属バット', 'ぶかつのきんぞくばっと', 'chase', 'earth', 'agi,str', '毎日の特訓でへこんだ、部活の金属バット。'],
  ['civil_national', 'staff', 'pen', '国の大印のつえ', 'くにのおおいんのつえ', 'mana', 'earth', 'def,heal', '国の大事な書類に押す、大きな印がついたつえ。'],
  ['police', 'spear', 'rod', '正義の警棒', 'せいぎのけいぼう', 'paralyze', 'machine', 'str,def', '町の平和を守る、おまわりさんの警棒。'],
  ['firefighter', 'axe', 'battle', '消火の大オノ', 'しょうかのおおおの', 'atk', 'water', 'def,str', '燃える建物のとびらも開く、消防士の大オノ。'],
  ['train_driver', 'fan', 'flag', '警笛の合図旗', 'けいてきのあいずばた', 'chase', 'machine', 'def,str', '白い手袋でふる、運転士の合図の旗。'],
  ['patissier', 'staff', 'whisk', '魔法の泡立て器', 'まほうのあわだてき', 'drain', 'forest', 'heal,agi', 'あわ立てると、あまいかおりが広がる泡立て器。'],
  ['seishain', 'sword', 'broad', '誇りの社員章の剣', 'ほこりのしゃいんしょうのけん', 'atk', 'earth', 'str,def', '社員章が光る、頼れる仕事人の剣。'],
  ['comedian', 'fan', 'harisen', '爆笑のハリセン', 'ばくしょうのはりせん', 'crit', 'wind', 'agi,mag', 'いい音がするほど、よく効くツッコミのハリセン。'],
  ['chuuni', 'sword', 'yoru', '漆黒の封印剣', 'しっこくのふういんけん', 'el_dark', 'dark', 'mag,agi', '右手に封印されし力が目覚める…と本人は言う黒い剣。'],
  ['super_saiyan', 'claw', 'fist', '黄金の気のこぶし', 'おうごんのきのこぶし', 'el_light', 'light', 'str,agi', '金色の気が燃え上がる、サイヤ人のこて。'],
  ['setsubiya', 'axe', 'monkey', '冷房名人のモンキーレンチ', 'れいぼうめいじんのもんきーれんち', 'el_ice', 'ice', 'def,str', 'どんな空調も直す、設備屋のレンチ。ひんやりつめたい。'],
  ['streamer', 'staff', 'standmic', '百万人の配信マイク', 'ひゃくまんにんのはいしんまいく', 'el_fire', 'fire', 'mag,agi', '大炎上した配信でも使っていた、人気配信者のマイク。'],
  ['pro_gamer', 'axe', 'keyboard', '光るゲーミングキーボード', 'ひかるげーみんぐきーぼーど', 'crit', 'machine', 'agi,str', '1フレームも見逃さない、七色に光るキーボード。'],
  ['saikyo_okan', 'fan', 'moon', '雷おかんの大うちわ', 'かみなりおかんのおおうちわ', 'el_bolt', 'thunder', 'heal,str', 'おかんの雷と一緒に振り下ろされる、最強の大うちわ。'],
  ['shachiku', 'dagger', 'stiletto', '終電のネクタイピン', 'しゅうでんのねくたいぴん', 'atk', 'dark', 'str,def', '毎晩、終電まで働いた社畜のネクタイピン。'],
  ['rakuten_cardman', 'fan', 'fan', '赤いカードのおうぎ', 'あかいかーどのおうぎ', 'mana', 'fire', 'agi,str', '赤いカードを広げたおうぎ。ふるたびにポイントがたまる。'],
  ['kisatsu', 'sword', 'katana', '流水の刀', 'りゅうすいのかたな', 'slay_demon', 'water', 'str,agi', '水の流れのように、なめらかに切る剣士の刀。'],
  ['assassin', 'dagger', 'kris', '一撃必殺の短剣', 'いちげきひっさつのたんけん', 'crit', 'ice', 'agi,str', '氷のように冷たい、殺し屋の短剣。急所だけをねらう。'],
  ['esper', 'staff', 'ring', '念力で曲がったスプーン', 'ねんりきでまがったすぷーん', 'el_bolt', 'thunder', 'mag,agi', '念力で曲げた、超能力者の銀のスプーン。'],
  ['oshiri_tantei', 'staff', 'cane', 'ププッとガスのステッキ', 'ぷぷっとがすのすてっき', 'poison', 'forest', 'mag,agi', '失礼してからふると、くさいガスが出るステッキ。'],
  ['creator', 'staff', 'healing', '万能の調合さじ', 'ばんのうのちょうごうさじ', 'mana', 'forest', 'heal,agi', '薬草を調合する、薬局のプロのさじ。'],
  ['mimi_robot', 'boomerang', 'ball', 'ネズミよけの青いボール', 'ねずみよけのあおいぼーる', 'slay_beast', 'machine', 'def,str', 'ネズミが二度と近づかないように作った、青いボール。'],
  ['hanakappa', 'staff', 'oak', '満開の花のつえ', 'まんかいのはなのつえ', 'drain', 'water', 'agi,mag', '先に色々な花がさく、はなかっぱのつえ。'],
  ['hitokiri', 'sword', 'katana', '闇夜の抜刀の刀', 'やみよのばっとうのかたな', 'drain', 'dark', 'agi,str', '闇夜に一太刀をふるった、昔の剣士の刀。'],
  ['kaito', 'fan', 'fan', '予告状のトランプおうぎ', 'よこくじょうのとらんぷおうぎ', 'crit', 'wind', 'agi,str', 'トランプを広げたおうぎ。風に乗って空も飛べそう。'],
  ['wizard_student', 'staff', 'broom', '空飛ぶ練習ほうき', 'そらとぶれんしゅうほうき', 'el_wind', 'wind', 'mag,agi', '魔法の学校で、空を飛ぶ練習に使うほうき。'],
  ['state_alchemist', 'staff', 'ring', '国家の銀時計のつえ', 'こっかのぎんどけいのつえ', 'el_fire', 'fire', 'mag,str', '銀時計がはめこまれた、火花を飛ばす錬金術師のつえ。'],
  ['sailor_soldier', 'boomerang', 'crescent', '正義の三日月ティアラ', 'せいぎのみかづきてぃあら', 'el_light', 'light', 'agi,mag', '投げると光の輪になる、愛と正義のティアラ。'],
  ['mustache', 'boomerang', 'boomer', '火の玉の花ブーメラン', 'ひのたまのはなぶーめらん', 'el_fire', 'fire', 'str,agi', '花の力で、火の玉のように燃えるブーメラン。'],
  ['otenki_caster', 'staff', 'cane', '天気図の指し棒', 'てんきずのさしぼう', 'el_bolt', 'thunder', 'mag,agi', '天気図をさすと、雷が落ちてくる指し棒。'],
  ['tessaiga_user', 'sword', 'tessaiga', '風の傷の大刀', 'かぜのきずのたいとう', 'el_wind', 'wind', 'str,agi', 'ふると、風のすじが敵をなぎはらう大きな刀。'],
  ['raijin_sword', 'sword', 'raijin', '雷の玉の宝剣', 'かみなりのたまのほうけん', 'el_bolt', 'thunder', 'str,agi', 'つばに雷の玉がはまった、いなびかりの宝剣。'],
  ['elem_teacher', 'staff', 'healing', '子どもを守る先生のつえ', 'こどもをまもるせんせいのつえ', 'slay_spirit', 'dark', 'def,str', '子どもたちを守るため、体をはる先生のつえ。'],
  ['sennin_doshi', 'fan', 'feather', '仙界の風のおうぎ', 'せんかいのかぜのおうぎ', 'el_wind', 'wind', 'mag,agi', '空にうかぶ仙人の世界で作られた、風をよぶおうぎ。'],
  ['musabetsu_student', 'claw', 'knuckle', '水とお湯のこて', 'みずとおゆのこて', 'chase', 'water', 'agi,str', '水をかぶると速く、お湯をかぶると強くなるこて。'],
  ['reikai_tantei', 'claw', 'fist', '霊光のこぶし', 'れいこうのこぶし', 'slay_spirit', 'dark', 'str,agi', '指先から青い光の玉をうつ、霊界探偵のこて。'],
  ['tabi_madoshi', 'staff', 'dragon', '大盛りの火炎のつえ', 'おおもりのかえんのつえ', 'el_fire', 'fire', 'mag,agi', 'ごはんを大盛りにするほど、火の力が強くなるつえ。'],
];

// ───── 超級職（56）─────
const T2 = [
  ['dragon_knight', 'sword', 'dai', '竜の紋章の大剣', 'りゅうのもんしょうのたいけん', 'el_bolt', 'thunder', 'str,def', '竜の力を受け継いだ騎士の、雷をよぶ大剣。'],
  ['archmage', 'staff', 'kouma', '炎と氷の大魔道のつえ', 'ほのおとこおりのだいまどうのつえ', 'el_ice', 'ice', 'mag,agi', '炎と氷を1つに合わせる、大魔道士のつえ。'],
  ['high_priest', 'staff', 'ankh', '神託のアンク', 'しんたくのあんく', 'slay_undead', 'light', 'heal,def', '神の言葉を聞く、大神官の聖なるアンク。'],
  ['god_hand', 'claw', 'fist', '神速のこぶし', 'しんそくのこぶし', 'chase', 'earth', 'str,agi', '神のこぶしを持つ武人の、大地をゆらすこて。'],
  ['summoner', 'fan', 'tessen', '天地の精霊のおうぎ', 'てんちのせいれいのおうぎ', 'el_bolt', 'thunder', 'mag,heal', '天と地の精霊を呼び出す、雷のおうぎ。'],
  ['magic_swordsman', 'sword', 'yoru', '魂を食らう魔剣', 'たましいをくらうまけん', 'drain', 'dark', 'str,mag', '闇の力が宿り、敵の命を吸う魔剣。'],
  ['guardian', 'spear', 'halberd', '不動の城壁のやり', 'ふどうのじょうへきのやり', 'atk', 'earth', 'def,str', '城の壁のように、一歩も引かない守りのやり。'],
  ['hero', 'sword', 'bolt', '雷鳴の勇者の剣', 'らいめいのゆうしゃのけん', 'el_bolt', 'thunder', 'str,def', '空から雷をよび、闇をはらう勇者の剣。'],
  ['monster_master', 'whip', 'royal', '魔物の王のムチ', 'まもののおうのむち', 'slay_dragon', 'forest', 'agi,str', '竜でさえ心を開く、魔物の達人のムチ。'],
  ['star_diva', 'staff', 'star', '守り星の歌のつえ', 'まもりぼしのうたのつえ', 'mana', 'light', 'heal,mag', '歌うと、空の星が一つずつ光るつえ。'],
  ['sword_master', 'sword', 'holy', '剣聖の聖なる剣', 'けんせいのせいなるけん', 'crit', 'light', 'str,def', 'あらゆる剣技を極めた者の、聖なる剣。'],
  ['shogun', 'sword', 'katana', '天下人の太刀', 'てんかびとのたち', 'atk', 'earth', 'str,def', '天下をおさめる者だけがふるう、長い太刀。'],
  ['shacho', 'fan', 'tessen', '大号令の金のおうぎ', 'だいごうれいのきんのおうぎ', 'chase', 'earth', 'def,str', 'ふると、社員みんながすぐ動く金のおうぎ。'],
  ['nitoryu', 'bat', 'gbat', '二刀流の黄金バット', 'にとうりゅうのおうごんばっと', 'chase', 'earth', 'str,agi', '投げても打っても世界一の選手の、金色のバット。'],
  ['highschooler', 'bat', 'bamboo', '青春の竹刀', 'せいしゅんのしない', 'crit', 'wind', 'agi,str', '三年間の部活で、何度も折れては直した竹刀。'],
  ['career', 'spear', 'pennant', '改革の旗じるし', 'かいかくのはたじるし', 'mana', 'earth', 'def,mag', '国を変えると決めた日にかかげた、旗のやり。'],
  ['fruit_idol', 'fan', 'fan', 'フルーツミックスのおうぎ', 'ふるーつみっくすのおうぎ', 'drain', 'forest', 'agi,heal', 'あまいフルーツのかおりがする、カラフルなおうぎ。'],
  ['storm_idol', 'fan', 'wing', '嵐をよぶおうぎ', 'あらしをよぶおうぎ', 'el_wind', 'wind', 'agi,mag', 'おどりながらふると、旋風が起こるおうぎ。'],
  ['keikyu_driver', 'spear', 'lance', '赤い快特のレールやり', 'あかいかいとくのれーるやり', 'chase', 'machine', 'str,def', '赤い電車のレールを鍛えて作った、真っ直ぐなやり。'],
  ['star_chef', 'axe', 'wok', '三ツ星の炎の中華なべ', 'みつぼしのほのおのちゅうかなべ', 'el_fire', 'fire', 'heal,str', '強い炎で一気にいためる、世界一の料理人のなべ。'],
  ['tatakiage', 'axe', 'pick', '現場上がりのつるはし', 'げんばあがりのつるはし', 'atk', 'earth', 'str,def', 'アルバイトのころから使い続けた、社長のつるはし。'],
  ['m1_champion', 'staff', 'mic', '頂点のセンターマイク', 'ちょうてんのせんたーまいく', 'paralyze', 'thunder', 'agi,mag', '日本一のまんざいが生まれた、舞台の真ん中のマイク。'],
  ['daikenja', 'staff', 'wing', '全ての呪文のつえ', 'すべてのじゅもんのつえ', 'el_ice', 'ice', 'mag,heal', '回復と攻撃の呪文を全て覚えた、賢者の頂点のつえ。'],
  ['datenshi', 'fan', 'feather', '黒い翼のおうぎ', 'くろいつばさのおうぎ', 'el_dark', 'dark', 'mag,agi', '天から落ちた天使の、黒い羽根のおうぎ。'],
  ['ss2', 'claw', 'fist', '青い稲妻のこぶし', 'あおいいなずまのこぶし', 'el_bolt', 'thunder', 'str,agi', '体の周りを青い稲妻が走る、サイヤ人のこて。'],
  ['ryonetsu', 'axe', 'pipewrench', '省エネの大レンチ', 'しょうえねのおおれんち', 'mana', 'machine', 'def,mag', '建物の全てを最適に動かす、プロの大きなレンチ。'],
  ['rubber', 'claw', 'fist', 'どこまでも伸びるこぶし', 'どこまでものびるこぶし', 'chase', 'water', 'str,agi', '海を越えて、どこまでも伸びていくこぶし。'],
  ['black_star', 'dagger', 'pen', '眠らずの赤ペン', 'ねむらずのあかぺん', 'drain', 'dark', 'str,def', '会社に泊まりこんで、書類を直し続けた赤ペン。'],
  ['enbashira', 'sword', 'flame', '炎の柱の刀', 'ほのおのはしらのかたな', 'el_fire', 'fire', 'str,agi', '燃えるような心で、炎の型をふるう剣士の刀。'],
  ['black_org', 'dagger', 'kris', '黒いコートの隠し短剣', 'くろいこーとのかくしたんけん', 'poison', 'dark', 'str,agi', '黒いコートの下に隠した、毒をぬった短剣。'],
  ['doraemon', 'staff', 'cane', '四次元の秘密ステッキ', 'よじげんのひみつすてっき', 'mana', 'machine', 'def,mag', '四次元のポケットから出てきた、秘密のステッキ。'],
  ['kinniku_kappa', 'axe', 'hammer', 'ムキムキ筋肉の大づち', 'むきむききんにくのおおづち', 'atk', 'water', 'str,def', 'ニンニクを食べた力で、軽々と振り回す大づち。'],
  ['konoha', 'dagger', 'kunai', '木の葉の里のクナイ', 'このはのさとのくない', 'chase', 'forest', 'agi,str', 'あきらめない忍びが、いつもにぎっていたクナイ。'],
  ['himura', 'sword', 'katana', '九つの竜の刀', 'ここのつのりゅうのかたな', 'chase', 'wind', 'str,agi', '九つの竜のように、一度に何度も切りかかる刀。'],
  ['kaito_kid', 'staff', 'cane', '月夜の白いステッキ', 'つきよのしろいすてっき', 'sleep', 'ice', 'agi,str', '月夜に現れる大泥棒の、白いステッキ。'],
  ['harry', 'staff', 'wand33', '稲妻の守護のつえ', 'いなずまのしゅごのつえ', 'el_bolt', 'thunder', 'mag,agi', '稲妻のような光を放つ、守りの呪文の魔法のつえ。'],
  ['fullmetal', 'spear', 'spear2', '鋼の腕の錬成やり', 'はがねのうでのれんせいやり', 'slay_material', 'earth', 'str,def', '両手を合わせて、大地から作り出したやり。'],
  ['sailor_moon', 'staff', 'moonstick', '月の王国のロッド', 'つきのおうこくのろっど', 'el_light', 'light', 'agi,mag', '月の光を集めて放つ、月のプリンセスのロッド。'],
  ['snow_queen', 'staff', 'crystal', '永遠の雪のつえ', 'えいえんのゆきのつえ', 'el_ice', 'ice', 'mag,agi', 'ふると、雪の結晶がまい散る女王のつえ。'],
  ['mario', 'boomerang', 'star', '無敵の星のブーメラン', 'むてきのほしのぶーめらん', 'el_light', 'light', 'str,agi', '虹色に光り輝く、無敵の星のブーメラン。'],
  ['tenkou_tsukai', 'fan', 'wing', '台風の目のおうぎ', 'たいふうのめのおうぎ', 'el_wind', 'wind', 'mag,agi', 'あおぐと、台風がうずをまくおうぎ。'],
  ['meitantei', 'boomerang', 'ball', '真実を射ぬくボール', 'しんじつをいぬくぼーる', 'sleep', 'light', 'mag,agi', 'けりこむと、どんななぞも解ける名探偵のボール。'],
  ['koan_zero', 'claw', 'knuckle', '秘密任務のナックル', 'ひみつにんむのなっくる', 'chase', 'dark', 'agi,str', 'かげから国を守る、警察官のナックル。'],
  ['hyper_rescue', 'spear', 'halberd', '特別救助のやり', 'とくべつきゅうじょのやり', 'el_ice', 'water', 'def,heal', '大きな事故でも仲間を助け出す、救助隊のやり。水を放つ。'],
  ['top_streamer', 'whip', 'star', 'コメントの嵐のムチ', 'こめんとのあらしのむち', 'chase', 'machine', 'mag,agi', '千万人のコメントが、嵐のように降り注ぐムチ。'],
  ['esports_king', 'sword', 'saber', '世界王者のコンボ剣', 'せかいおうじゃのこんぼけん', 'chase', 'machine', 'agi,str', '世界大会で、むげんのコンボをつないだ剣。'],
  ['gold_cardman', 'fan', 'tessen', '金のカードのおうぎ', 'きんのかーどのおうぎ', 'atk', 'machine', 'str,agi', '金色のカードを広げた、ヒーローのおうぎ。'],
  ['psychicer', 'staff', 'kouma', '超念力のつえ', 'ちょうねんりきのつえ', 'paralyze', 'ice', 'mag,agi', '強い念力で、敵の動きを止めてしまうつえ。'],
  ['inuyasha', 'sword', 'tessaiga', '風を返す牙の大刀', 'かぜをかえすきばのたいとう', 'el_wind', 'forest', 'str,agi', '敵の大技を風に巻き込んで返す、牙の大刀。'],
  ['yaiba', 'sword', 'raijin', '四つの玉の刀', 'よっつのたまのかたな', 'chase', 'thunder', 'str,agi', '雷・火・水・氷の玉をはめかえて戦う刀。'],
  ['nube', 'staff', 'kouma', '観音の経文のつえ', 'かんのんのきょうもんのつえ', 'slay_demon', 'dark', 'def,str', 'お経の書かれた、霊能力教師のつえ。'],
  ['taikobo', 'whip', 'dashin', '風を打つ神のムチ', 'かぜをうつかみのむち', 'el_wind', 'wind', 'mag,agi', 'ふるたびに、大きな風が起こる天才軍師のムチ。'],
  ['ranma', 'claw', 'tiger', '昇り竜のこて', 'のぼりりゅうのこて', 'crit', 'water', 'agi,str', '水とお湯を使い分ける、おさげの格闘家のこて。'],
  ['yusuke', 'claw', 'fist', '霊光の弾丸のこぶし', 'れいこうのだんがんのこぶし', 'crit', 'dark', 'str,agi', '一発がとても重い、けんか屋の青く光るこぶし。'],
  ['enjutsushi', 'dagger', 'kunai', '火竜の宿るクナイ', 'かりゅうのやどるくない', 'el_fire', 'fire', 'agi,str', '体の中の火竜が、炎を宿らせるクナイ。'],
  ['lina', 'staff', 'dragon', '大食い魔道士の爆炎つえ', 'おおぐいまどうしのばくえんつえ', 'el_fire', 'fire', 'mag,agi', '大爆発の呪文を何度もうった、天才魔道士のつえ。'],
];

// ───── 伝説の職業（47）─────
const T3 = [
  ['loto_hero', 'sword', 'roto', '光の血筋の剣', 'ひかりのちすじのけん', 'el_light', 'light', 'str,def', '伝説の勇者の血をひく者だけがふるえる、光の剣。'],
  ['ss3', 'claw', 'dragon', '金色の竜拳のこぶし', 'こんじきのりゅうけんのこぶし', 'atk', 'earth', 'str,agi', '長い金色の髪をなびかせて打つ、竜のこぶし。'],
  ['nika', 'claw', 'fist', '太陽の神のこぶし', 'たいようのかみのこぶし', 'el_light', 'light', 'str,agi', '太陽の神の力で、何でも自由自在になるこぶし。'],
  ['maou', 'staff', 'kouma', '闇の帝王のつえ', 'やみのていおうのつえ', 'el_dark', 'dark', 'mag,str', '全ての魔物を従える、闇の王のつえ。'],
  ['facility_genius', 'staff', 'pad', '予兆を見抜くタブレット', 'よちょうをみぬくたぶれっと', 'mana', 'machine', 'heal,mag', '建物の全てを見守る、天才管理者のタブレット。'],
  ['hakaishin', 'claw', 'fist', '破壊の神のこぶし', 'はかいのかみのこぶし', 'atk', 'dark', 'str,def', 'ふれた物を全て消し去る、破壊の神のこぶし。'],
  ['hinokami', 'sword', 'flame', '夜明けの太陽の刀', 'よあけのたいようのかたな', 'el_fire', 'fire', 'str,agi', '夜明けまで、炎のようにまい続ける剣士の刀。'],
  ['hokage', 'boomerang', 'cross', '里の長の大手裏剣', 'さとのおさのおおしゅりけん', 'atk', 'forest', 'agi,str', '木の葉の里を守る長の、大きな手裏剣。'],
  ['abarenbo_shogun', 'sword', 'katana', '成敗の峰打ちの刀', 'せいばいのみねうちのかたな', 'paralyze', 'earth', 'str,def', '悪いやつを峰打ちでこらしめる、将軍さまの刀。'],
  ['hiten', 'sword', 'katana', '天かける竜の刀', 'あまかけるりゅうのかたな', 'crit', 'wind', 'str,agi', '奥義を受け継いだ剣士の、竜のように速い刀。'],
  ['homeroom_3b', 'staff', 'cane', '熱血授業の指し棒', 'ねっけつじゅぎょうのさしぼう', 'crit', 'fire', 'str,def', '生徒みんなに体当たりでぶつかる、熱い先生の指し棒。'],
  ['ryumajin', 'sword', 'shinma', '竜と魔と人の剣', 'りゅうとまとひとのけん', 'slay_dragon', 'thunder', 'str,def', '竜と魔と人、3つの力を全て目覚めさせた剣。'],
  ['neo_queen', 'staff', 'heartrod', '月の都の銀のつえ', 'つきのみやこのぎんのつえ', 'el_ice', 'ice', 'heal,mag', '未来の月の都をおさめる、優しい女王のつえ。'],
  ['fifth_spirit', 'fan', 'moon', '四つの精霊の雪のおうぎ', 'よっつのせいれいのゆきのおうぎ', 'el_ice', 'ice', 'mag,agi', '4つの精霊の力を、氷と光で1つにするおうぎ。'],
  ['keikyu_president', 'spear', 'pennant', '号令の社旗のやり', 'ごうれいのしゃきのやり', 'mana', 'machine', 'str,def', '全ての赤い電車に号令をかける、社長の旗のやり。'],
  ['hall_of_fame', 'bat', 'gbat', '殿堂の予告ホームランバット', 'でんどうのよこくほーむらんばっと', 'crit', 'light', 'str,agi', '予告したとおりに打った、伝説の名選手のバット。'],
  ['guard_god', 'spear', 'winged', '守りの神の光のやり', 'まもりのかみのひかりのやり', 'slay_demon', 'light', 'def,heal', '仲間をかばう光のたてにもなる、守りの神のやり。'],
  ['kenshin', 'sword', 'hikari', '光と闇の双剣', 'ひかりとやみのそうけん', 'drain', 'light', 'str,def', '光の剣ではらい、闇の剣で力を吸う、剣の神の剣。'],
  ['poke_master', 'boomerang', 'ball', '仲間をよぶ紅白の玉', 'なかまをよぶこうはくのたま', 'slay_beast', 'forest', 'agi,str', '世界中の魔物と友達になった、紅白のボール。'],
  ['sennen_mage', 'staff', 'frieren', '千年の旅のつえ', 'せんねんのたびのつえ', 'slay_demon', 'forest', 'mag,agi', '千年も旅を続けてきた、エルフの魔法使いのつえ。'],
  ['new_kawaii', 'staff', 'heartrod', 'ハートのきらめきロッド', 'はーとのきらめきろっど', 'mana', 'light', 'agi,heal', '新しい「かわいい」がつまった、ハートのロッド。'],
  ['smap', 'whip', 'raikou', '五つ星の稲妻のムチ', 'いつつぼしのいなずまのむち', 'el_bolt', 'thunder', 'agi,mag', '5人の歌声でかがやく、稲妻のステージのムチ。'],
  ['oogosho', 'fan', 'tessen', '大御所の金の扇子', 'おおごしょのきんのせんす', 'paralyze', 'wind', 'agi,mag', '一言で、だれもが動けなくなるお笑いの扇子。'],
  ['five_star_chef', 'dagger', 'chefknife', '五つ星の極みの包丁', 'いつつぼしのきわみのほうちょう', 'slay_dragon', 'fire', 'heal,str', '竜の肉でもさばけるという、世界一のシェフの包丁。'],
  ['souri', 'fan', 'tessen', '国を導く号令のおうぎ', 'くにをみちびくごうれいのおうぎ', 'mana', 'light', 'def,mag', '国のみんなを引っ張る、リーダーのおうぎ。'],
  ['kaichou', 'axe', 'crescent', '黄金の会長のオノ', 'おうごんのかいちょうのおの', 'atk', 'earth', 'def,str', 'いくつもの会社を束ねた、会長の金色のオノ。'],
  ['hatarakikata', 'sword', 'broad', '定時退社の剣', 'ていじたいしゃのけん', 'chase', 'wind', 'str,def', '仕事を早く終わらせて、定時で帰るための剣。'],
  ['ano_kata', 'whip', 'chain', 'カラスの黒いくさり', 'からすのくろいくさり', 'poison', 'dark', 'str,agi', 'だれも顔を知らない組織のボスの、黒いくさり。'],
  ['gekka', 'boomerang', 'star', '満月の光るトランプ', 'まんげつのひかるとらんぷ', 'paralyze', 'light', 'agi,str', '満月の夜にだけ光る、奇術師のトランプ。'],
  ['nobu_dora', 'boomerang', 'ball', 'なつかしの空気ボール', 'なつかしのくうきぼーる', 'chase', 'machine', 'def,mag', 'なつかしいひみつ道具の、空気でふくらむボール。'],
  ['kappa_king', 'spear', 'trident', '大王の三つまたやり', 'だいおうのみつまたやり', 'atk', 'water', 'str,def', '全てのカッパの上に立つ、大王の三つまたのやり。'],
  ['truth_gate', 'spear', 'glaive', '真理の錬成大やり', 'しんりのれんせいおおやり', 'slay_material', 'earth', 'str,def', '真理のとびらを開いた者が、一瞬で作り出す大やり。'],
  ['rosetta', 'staff', 'star', 'ほうき星の天文台のつえ', 'ほうきぼしのてんもんだいのつえ', 'el_light', 'light', 'agi,mag', 'ほうき星の天文台で、星の世界を見守る女王のつえ。'],
  ['triple_face', 'claw', 'katar', '三つの顔のカタール', 'みっつのかおのかたーる', 'crit', 'dark', 'agi,str', '3つの顔を使い分ける、伝説の警察官の武器。'],
  ['hikeshi_god', 'spear', 'matoi', '火消しの神のまとい', 'ひけしのかみのまとい', 'el_ice', 'water', 'def,str', 'どんな大火事も鎮める、火消しの神のまとい。'],
  ['world_streamer', 'fan', 'wing', '世界中の声援のおうぎ', 'せかいじゅうのせいえんのおうぎ', 'chase', 'machine', 'mag,agi', '世界中の声援が、風になってふきつけるおうぎ。'],
  ['game_god', 'sword', 'tenku', '無限コンボの神剣', 'むげんこんぼのしんけん', 'crit', 'machine', 'agi,str', 'どんなゲームもクリアした神の、光る剣。'],
  ['black_cardman', 'fan', 'tessen', '黒いカードのおうぎ', 'くろいかーどのおうぎ', 'atk', 'dark', 'str,agi', '黒いカードを広げた、カードマンの頂点のおうぎ。'],
  ['saiki', 'staff', 'ring', '力をおさえるアンテナのつえ', 'ちからをおさえるあんてなのつえ', 'mana', 'wind', 'mag,agi', '何でもできる力を、わざとおさえるアンテナのつえ。'],
  ['bakuryuha', 'sword', 'tessaiga', '大妖の牙の大刀', 'たいようのきばのたいとう', 'el_wind', 'wind', 'str,agi', '妖怪の力も人の心も、自分のものにした者の大刀。'],
  ['ryujin_samurai', 'sword', 'raijin', '竜の神の光の刀', 'りゅうのかみのひかりのかたな', 'el_light', 'light', 'str,agi', '7つの玉の光が、1つに集まった竜の神の刀。'],
  ['jigoku_sensei', 'staff', 'kouma', '鬼の手を封じるつえ', 'おにのてをふうじるつえ', 'slay_spirit', 'dark', 'def,str', '生徒を守るためだけに鬼の力を使う、先生のつえ。'],
  ['hoshin_gunshi', 'fan', 'feather', '大軍師の羽のおうぎ', 'だいぐんしのはねのおうぎ', 'el_wind', 'wind', 'mag,agi', '大きな戦いを、ちえと作戦で導いたおうぎ。'],
  ['hiryu_master', 'claw', 'fujin', '昇り竜の竜巻のこて', 'のぼりりゅうのたつまきのこて', 'el_wind', 'wind', 'agi,str', '空から竜巻を落とす、伝説の格闘家のこて。'],
  ['makai_prince', 'claw', 'beast', '魔界の王の血のツメ', 'まかいのおうのちのつめ', 'el_dark', 'dark', 'str,agi', '魔界の王の血に目覚めた者の、するどいツメ。'],
  ['rekka', 'dagger', 'kris', '八つの火竜の短剣', 'やっつのかりゅうのたんけん', 'el_fire', 'fire', 'str,agi', '8ひきの火竜を宿す、伝説の炎術士の短剣。'],
  ['doramata', 'dagger', 'jambiya', '虚無のやいばの短剣', 'きょむのやいばのたんけん', 'el_dark', 'dark', 'mag,agi', '闇のやいばを生み出す、伝説の魔道士の短剣。'],
];

// ───── 幻の職業（25）─────
const T4 = [
  ['pirate_king', 'claw', 'fist', '全ての海を越えたこぶし', 'すべてのうみをこえたこぶし', 'chase', 'water', 'str,agi', '自由をつらぬいて、全ての海を越えた王のこぶし。'],
  ['super_hero', 'sword', 'tenku', '金色の雷の超勇者の剣', 'こんじきのかみなりのちょうゆうしゃのけん', 'el_bolt', 'thunder', 'str,agi', '勇者の雷と金色の気が、1つになった伝説の剣。'],
  ['sun_hokage', 'sword', 'hikari', '日輪の里の長の刀', 'にちりんのさとのおさのかたな', 'el_light', 'light', 'str,agi', '日の光と忍びの術を、どちらも極めた長の刀。'],
  ['facility_ai', 'staff', 'ring', '全館を見守るAIのつえ', 'ぜんかんをみまもるえーあいのつえ', 'chase', 'machine', 'heal,mag', '建物も仲間の体調も、全てを見守るAIのつえ。'],
  ['detective_king', 'staff', 'cane', '探偵王の金のステッキ', 'たんていおうのきんのすてっき', 'paralyze', 'wind', 'mag,agi', '敵が動く前に、次の行動を言い当てるステッキ。'],
  ['galaxy_queen', 'staff', 'star', '銀河の星くずのつえ', 'ぎんがのほしくずのつえ', 'el_light', 'light', 'mag,heal', '星の海をおさめる者の、星くずがまうつえ。'],
  ['grand_magus', 'staff', 'dragon', '二重呪文の王のつえ', 'にじゅうじゅもんのおうのつえ', 'el_ice', 'ice', 'mag,agi', '2つの呪文を同時に放つ、魔法の王のつえ。'],
  ['sword_saint', 'sword', 'holy', '天下無双の名刀', 'てんかむそうのめいとう', 'crit', 'wind', 'str,agi', '天下に並ぶ者のない、剣の道の頂点の名刀。'],
  ['cosmic_okan', 'axe', 'pan', '銀河一のフライパン', 'ぎんがいちのふらいぱん', 'drain', 'light', 'heal,str', '星の数ほどの家族に、ごはんを作ってきたフライパン。'],
  ['chaos_creator', 'axe', 'dragon', '破壊と創造の大オノ', 'はかいとそうぞうのおおおの', 'atk', 'earth', 'str,agi', 'こわすことと作ることを、同時にできる神のオノ。'],
  ['dream_stadium', 'bat', 'gbat', '満員スタジアムの金のバット', 'まんいんすたじあむのきんのばっと', 'chase', 'machine', 'str,def', '線路の終点の、満員のスタジアムでかがやくバット。'],
  ['weather_god', 'staff', 'clima', '空の神の天候のつえ', 'そらのかみのてんこうのつえ', 'el_bolt', 'thunder', 'mag,agi', '晴れも雨も雷も、思いのままによぶ空の神のつえ。'],
  ['tenkaichi_king', 'claw', 'fist', '天下一の格闘王のこぶし', 'てんかいちのかくとうおうのこぶし', 'crit', 'earth', 'str,agi', '武術会のリングで、だれにも負けなかったこぶし。'],
  ['chaos_gunshi', 'whip', 'gringham', '混沌の軍略のムチ', 'こんとんのぐんりゃくのむち', 'el_dark', 'dark', 'mag,agi', '作戦と大魔法を、1つに組み立てる大軍師のムチ。'],
  ['yokai_bridge', 'sword', 'tessaiga', '人と妖の架け橋の刀', 'ひととあやかしのかけはしのかたな', 'slay_demon', 'dark', 'str,def', '人の心と妖怪の力を、どちらも大切にする者の刀。'],
  ['ryujin_kenshi', 'sword', 'dragon', '雷と火の竜の刀', 'かみなりとひのりゅうのかたな', 'el_fire', 'fire', 'str,agi', '雷の竜と火の竜を、1本に宿した剣士の刀。'],
  ['kuuchou_master', 'claw', 'fujin', '熱と風の空調こて', 'ねつとかぜのくうちょうこて', 'el_ice', 'ice', 'str,mag', '温めて、冷やして、風で悪い物を吹き飛ばすこて。'],
  ['hachiryu_hokage', 'boomerang', 'cross', '八竜の火の手裏剣', 'はちりゅうのひのしゅりけん', 'el_fire', 'fire', 'str,agi', '火竜をつれた分身たちが、一斉に投げる手裏剣。'],
  ['hyakki_taishou', 'axe', 'crescent', '百鬼を従える大まさかり', 'ひゃっきをしたがえるおおまさかり', 'slay_spirit', 'forest', 'str,def', 'たくさんの妖怪を従える、大将の大まさかり。'],
  ['tenka_kengou', 'sword', 'raijin', '七つの玉の神速の刀', 'ななつのたまのしんそくのかたな', 'el_bolt', 'thunder', 'str,def', '7つの玉を宿し、神のような速さでふるう刀。'],
  ['kuni_saishou', 'fan', 'tessen', '国を動かす知恵のおうぎ', 'くにをうごかすちえのおうぎ', 'mana', 'light', 'mag,heal', '会議と作戦で国を動かした、伝説の大臣のおうぎ。'],
  ['pta_kaichou', 'axe', 'hammer', '子どもを守る大づち', 'こどもをまもるおおづち', 'slay_demon', 'earth', 'str,def', '子どもたちを守るためなら、鬼にもなる会長の大づち。'],
  ['motoyan_keiji', 'claw', 'knuckle', '手錠つきのナックル', 'てじょうつきのなっくる', 'paralyze', 'earth', 'str,agi', '昔のけんかの腕で、悪いやつをつかまえるナックル。'],
  ['otenki_shihan', 'claw', 'fujin', '雨をよぶ師範のこて', 'あめをよぶしはんのこて', 'chase', 'water', 'agi,str', '雨の中で、水のこぶしがもっと強くなる師範のこて。'],
  ['touka_madoushi', 'staff', 'ring', '等価交換の錬成のつえ', 'とうかこうかんのれんせいのつえ', 'drain', 'dark', 'mag,def', 'HPをはらって力を得る、大魔道士のつえ。'],
];

export const JOB5_TIERS = [T0, T1, T2, T3, T4];

// ───── 品を 作る ─────
export function job5Atk(cat, tier) {
  return Math.round(100 * (CAT_K[cat] || 1) * JOB5_K[tier]);
}
export function job5Bonus(cat, tier, stats) {
  const [a, b] = String(stats).split(',');
  const up = cat === 'staff' && CASTER.has(a);
  const out = { [a]: BONUS_MAIN[tier] + (up ? STAFF_UP[0] : 0) };
  if (b && b !== a) out[b] = BONUS_SUB[tier] + (up ? STAFF_UP[1] : 0);
  return out;
}
export const job5FxV = (k, tier) => FX_V[tier] + (FX_V_UP[k] || 0);
export const job5Id = (job) => `j5_${job}`;

export const ITEMS_R117_JOB5 = {};
export const R117_JOB5_KANA = {};
// 職業 → 武器の id
export const JOB5_BY_JOB = {};
JOB5_TIERS.forEach((rows, tier) => {
  for (const [job, cat, look, name, kana, fx, theme, stats, text] of rows) {
    const id = job5Id(job);
    ITEMS_R117_JOB5[id] = {
      type: 'weapon', cat, rank: JOB5_RANK, rarity: 5, src: JOB5_SRC, job, jobTier: tier, theme,
      name, atk: job5Atk(cat, tier), bonus: job5Bonus(cat, tier, stats), fx: [{ k: fx, v: job5FxV(fx, tier) }],
      look, desc: `${text}${job5FxTail(fx)}`, price: 0, sell: SELL,
    };
    R117_JOB5_KANA[id] = kana;
    JOB5_BY_JOB[job] = id;
  }
});
