

















export const DOOR_NEED = 3;

export const RIVAL_GOLD_PER_LV = 30;





export const RIVAL_DOORS = [
{ work: 'houshin', mark: 'r88_houshin', bg: 'kumoi', room: 'cloud', jobs: ['fishing_doshi', 'sennin_doshi', 'taikobo', 'hoshin_gunshi', 'chaos_gunshi', 'kuni_saishou'] }, // 第98回 K3班: 国を動かす名さいしょう
{ work: 'yaiba', mark: 'r88_yaiba', bg: 'hoshiyomi', room: 'wood', jobs: ['samurai_kid', 'raijin_sword', 'yaiba', 'ryujin_samurai', 'ryujin_kenshi', 'tenka_kengou'] }, // 第98回 K2班: きずなの職業（新しい 系統の 方の 作品）

{ work: 'slayers', mark: 'r88_slayers', bg: 'tower', room: 'stone', jobs: ['tabi_madoshi', 'lina', 'doramata', 'touka_madoushi'] },
{ work: 'rekka', mark: 'r88_rekka', bg: 'volcano', room: 'volcano', jobs: ['enjutsushi', 'rekka', 'kuuchou_master', 'hachiryu_hokage'] }, // 第98回: きずなの職業は 新しい 系統の 方の 作品（data/jobs-r98-*.js の work）  // G7班: 犬夜しゃ（森の 部屋・森）・ゆう☆遊☆白書（石の 広間・闘技場）
{ work: 'inuyasha', mark: 'r88_inuyasha', bg: 'forest', room: 'forest', jobs: ['hanyo_boy', 'tessaiga_user', 'inuyasha', 'bakuryuha', 'hyakki_taishou'] }, // 第98回 K2班: きずなの職業（新しい 系統の 方の 作品）
{ work: 'yuhaku', mark: 'r88_yuhaku', bg: 'arena', room: 'stone', jobs: ['furyo', 'reikai_tantei', 'yusuke', 'makai_prince', 'motoyan_keiji'] }, // 第98回 K4班: 元ヤンのけいじ
...g8Doors(), // G8班: らんま1/2・じごく先生ぬ〜べ〜（ファイルの さいご）
...g10Doors(), // G10班: ナルト・きめつのやいば（ファイルの さいご）
...g9Doors(), // G9班: ドラゴンボール・ワンピース（ファイルの さいご）
...g11Doors(), // G11班: るろうに剣心・コナンと快と（ファイルの さいご）
...g12Doors(), // G12班: ドラえもん・セーラームーン（ファイルの さいご）
...g14Doors(), // G14班: 鋼のれん金術師・アナと雪の女王（ファイルの さいご）
...g15Doors(), // G15班: ダイの大冒険（2まい）・ドラゴンクエスト（ファイルの さいご）
...g13Doors(), // G13班: ハリー・ポッター・マリオ（ファイルの さいご）
...g16Doors(), // G16班: ポケモン（ファイルの さいご）
...g19Doors(), // G19班: SPY×FAMILY・オリジナル（ファイルの さいご）
...g18Doors(), // G18班: はなかっぱ・おしり探てい／暴れんぼう将軍・3年B組（ファイルの さいご）
...g17Doors(), // G17班: フリーレン・さいきくすお（ファイルの さいご）
];


const L = (body, style, hcol, color, tone = 'light', face = 'sharp') => ({ body, hair: 0, hairColor: 0, skin: 0, color, style, hcol, tone, face });










export const RIVALS = [

{
id: 'h_chou', work: 'houshin', n: 1, name: 'ちょう公明', lv: 80, job: 'magic_swordsman', look: L(0, 'wavy', 'blonde', 4),
use: 'r88_kinkosen', reward: ['r88_kinkosen'], words: 'ノーブルに、美しく戦おうではないか！',
sig: { name: '七色の竜の嵐', el: 'fire', anim: 'r83a_fire', charge: '{a}が金こうせんを大きく開いた！\n七色の竜が、空でうずを巻き始めた…！', cast: '{a}の金こうせんから、七色の竜が一斉におそいかかった！' },
tune: { hp: 0.85, dmg: 1 },
},
{
id: 'h_dakki', work: 'houshin', n: 2, name: 'だっき', lv: 80, job: 'star_diva', look: L(1, 'hime', 'black', 6, 'fair', 'calm'),
use: 'r88_keisei', reward: ['r88_keisei'], words: 'あら、かわいいお客さん。少しあそんであげるわ。',
sig: { name: '羽衣のまどわしの光', el: 'dark', anim: 'dark1', charge: '{a}の羽衣が、不思議な色にゆらめき始めた…！', cast: '{a}の羽衣から、まどわしの光があふれ出した！' },
tune: { hp: 0.92, dmg: 1 },
},
{
id: 'h_bunchu', work: 'houshin', n: 3, name: '聞仲', lv: 82, job: 'monster_master', look: L(0, 'long', 'black', 3, 'light', 'sharp'),
use: 'r88_kinben', reward: ['r88_kinben'], words: '国を守るためなら、わたしは何度でも立ちはだかる。',
sig: { name: '禁べん・千里打ち', at: 0.8, after: 3, anim: 'r83a_whip', charge: '{a}が禁べんを、天高く振り上げた！\nムチが、遠くの空まで伸びていく…！', cast: '{a}の禁べんが、雨のように降り注いだ！' },
tune: { hp: 1.07, dmg: 1 },
},
{
id: 'h_sansen', work: 'houshin', n: 4, name: '三人の大仙人', lv: 84,
members: [
{ name: '元始天尊', job: 'daikenja', look: L(0, 'bald', 'white', 7, 'light', 'calm') },
{ name: '通天教主', job: 'archmage', look: L(0, 'long', 'silver', 3, 'fair', 'sharp') },
{ name: '太上老君', job: 'high_priest', look: L(0, 'long', 'white', 5, 'light', 'calm') },
],


use: 'r88_banko', reward: ['r88_banko', 'r88_rokkon', 'r88_taikyoku'], added: ['r88_taikyoku'], words: '仙人界の三人が、そなたらの力を見届けよう。',
sig: { name: 'ばん古ばんの大重力', anim: 'debuff', charge: '{a}が、ばん古ばんの旗を大きくかかげた！\n周りが、ずしりと重くなっていく…！', cast: '{a}のばん古ばんから、大地をゆらす重力がおしよせた！' },
tune: { hp: 0.83, dmg: 1 },
},
{
id: 'h_shinkou', work: 'houshin', n: 5, name: '申公ひょう', lv: 100, job: 'summoner', look: L(0, 'spiky', 'white', 7, 'fair', 'sharp'),
use: 'r88_raikoben', reward: ['r88_raikoben'], words: 'わたしは、面白いものの味方ですよ。さあ、見せてください。',
sig: { name: '雷公べんの天いかずち', el: 'bolt', anim: 'r88_raikou', charge: '{a}が雷公べんを高くかかげた！\n空いっぱいに、黒い雲がうずを巻く…！', cast: '{a}が雷公べんをふり下ろすと、空がまっぷたつに裂けた！' },
tune: { hp: 0.71, dmg: 1 },
},


{
id: 'y_hakki', work: 'yaiba', n: 1, name: '八おに', lv: 60,
members: [
{ name: 'バットマン', job: 'black_org', look: L(0, 'slick', 'black', 3, 'tan', 'sharp') },
{ name: 'へび男', job: 'dragon_knight', look: L(0, 'buzz', 'green', 2, 'tan', 'sharp') },
{ name: 'カエル男', job: 'kinniku_kappa', look: L(0, 'bald', 'green', 2, 'light', 'round') },
],
use: 'r88_saber', reward: ['r88_saber', 'r88_snake_spear', 'r88_frog_axe'], words: 'おれたち八おにを、倒せるものか！',
sig: { name: 'こうもりの大急こう', anim: 'slash_heavy', charge: '{a}が、天井まで舞い上がった！\n翼を大きく広げている…！', cast: '{a}が、目にも止まらぬ速さでおそいかかった！' },
tune: { hp: 0.8, dmg: 1 },
},
{
id: 'y_goemon', work: 'yaiba', n: 2, name: '石川五右衛門', lv: 60, job: 'kaito_kid', look: L(0, 'wild', 'black', 4, 'tan', 'brave'),
use: 'r88_iron_kasa', reward: ['r88_iron_kasa'], words: 'ぜっけい、ぜっけい！さて、ひと勝負といこうか。',
sig: { name: '鉄のかさ大回転', anim: 'slash_heavy', charge: '{a}が、鉄のかさをくるくる回し始めた！\n回るたびに、速くなっていく…！', cast: '{a}の鉄のかさが、うなりを上げてとんできた！' },
tune: { hp: 1.05, dmg: 1 },
},
{
id: 'y_okita', work: 'yaiba', n: 3, name: '沖田総司', lv: 62, job: 'himura', look: L(0, 'pony', 'black', 1, 'fair', 'calm'),
use: 'r88_kikuichi', reward: ['r88_kikuichi'], words: 'ぼくの剣は速いですよ。ついてこられますか？',
sig: { name: 'きく一文字・三だんづき', anim: 'slash_fast', charge: '{a}が、すっと刀を構えた…！\nするどい気配が、辺りを包む…！', cast: '{a}が、目にも見えない三だんづきをはなった！' },
tune: { hp: 1.02, dmg: 1 },
},
{
id: 'y_kojiro', work: 'yaiba', n: 4, name: '佐々木小次ろう', lv: 64, job: 'sword_master', look: L(0, 'long', 'black', 6, 'fair', 'sharp'),
use: 'r88_monohoshi', reward: ['r88_monohoshi'], words: 'この長い刀の届く所、全てがわたしの間合いだ。',
sig: { name: '物ほしざお・つばめ切り', at: 0.8, after: 3, anim: 'slash_heavy', charge: '{a}が、長い刀を大きく引いた！\nつばめが、空を一直線にとんでいく…！', cast: '{a}の長い刀が、つばめのようにひるがえった！' },
tune: { hp: 0.63, dmg: 1 },
},
{
id: 'y_oni', work: 'yaiba', n: 5, name: 'おに丸', lv: 66, job: 'magic_swordsman', look: L(0, 'spiky', 'black', 0, 'light', 'sharp'),
use: 'r88_fujin_sword', reward: ['r88_fujin_sword'], words: 'ふん、また会ったな。今日こそ決着をつけるぞ！',
sig: { name: '風神剣・大竜巻', el: 'wind', anim: 'r82b_slash', charge: '{a}が風神剣をかかげた！\n周りの風が、ごうごうとうなり始めた…！', cast: '{a}の風神剣から、大きな竜巻がまき起こった！' },
tune: { hp: 1.5, dmg: 1 },
},
{
id: 'y_oniking', work: 'yaiba', n: 6, name: 'おにの王・おに丸', lv: 100, job: 'maou', look: L(0, 'wild', 'black', 0, 'light', 'sharp'), bg: 'rift_moon',
use: 'r88_maou_sword', reward: ['r88_maou_sword'], words: '月の力を手に入れたおれは、もう止められんぞ！',
sig: { name: '魔王剣・満月', el: 'dark', anim: 'r82b_slash', charge: '{a}の魔王剣のあなが、丸い満月の形になった…！\n黒い光が、あふれ出す…！', cast: '{a}の魔王剣から、満月のような黒い光のやいばが放たれた！' },
tune: { hp: 0.52, dmg: 1 },
},


{
id: 's_naga', work: 'slayers', n: 1, name: 'ナーガ', lv: 60, job: 'archmage', look: L(1, 'long', 'black', 3, 'fair', 'smile'),
use: 'r88_naga_spike', reward: ['r88_naga_spike'], words: 'おーっほっほっほ！このナーガさまが相手よ！',
sig: { name: 'トゲのかたあて大突進', anim: 'laugh', charge: '{a}が、高らかに笑い始めた！\nトゲのかたあてが、きらりと光る…！', cast: '{a}が、笑いながらトゲのかたあてで体当たりしてきた！' },
tune: { hp: 1.37, dmg: 1 },
},
{
id: 's_zangulus', work: 'slayers', n: 2, name: 'ザングルス', lv: 62, job: 'sword_master', look: L(0, 'wild', 'brown', 4, 'tan', 'brave'),
use: 'r88_zangulus', reward: ['r88_zangulus'], words: '剣の勝負なら、だれにも負けん！',
sig: { name: 'ザングルスの剣・大回転切り', anim: 'slash_heavy', charge: '{a}が、剣を大きくふりかぶった！\n「今度こそ、負けん！」…！', cast: '{a}の剣が、うなりを上げてふりぬかれた！' },
tune: { hp: 0.7, dmg: 1 },
},
{
id: 's_xellos', work: 'slayers', n: 3, name: 'ゼロス', lv: 80, job: 'datenshi', look: L(0, 'bob', 'purple', 3, 'fair', 'smile'),
use: 'r88_demonblood', reward: ['r88_demonblood'], words: 'それは、秘密です。さあ、始めましょうか。',
sig: { name: '魔血玉の闇のうず', el: 'dark', anim: 'dark1', charge: '{a}が、にこにこしながらつえをかかげた…！\n4つの玉が、不思議な色に光り始めた…！', cast: '{a}の回りから、闇のうずがおしよせた！' },
tune: { hp: 0.96, dmg: 1 },
},
{
id: 's_igai', work: 'slayers', n: 4, name: 'エルロゴスとシーリウス', lv: 82,
members: [
{ name: 'エルロゴス', job: 'guardian', look: L(0, 'buzz', 'gray', 0, 'tan', 'sharp') },
{ name: 'シーリウス', job: 'magic_swordsman', look: L(0, 'short', 'blonde', 1, 'fair', 'calm') },
],
use: 'r88_bodigar', reward: ['r88_bodigar', 'r88_nezard'], words: '異界の魔王の武器の力、見せてあげよう。',
sig: { name: 'ボーディガーの大地割れ', anim: 'quake', charge: '{a}が、大きなつちを高く振り上げた！\n地面が、ぐらぐらゆれ始めた…！', cast: '{a}のボーディガーが、大地をたたきわった！' },
tune: { hp: 0.76, dmg: 1 },
},
{
id: 's_shabra', work: 'slayers', n: 5, name: '赤い目の魔王', lv: 100, job: 'grand_magus', look: L(0, 'long', 'red', 0, 'fair', 'sharp'), bg: 'castle_fire',
use: 'r88_gorun', reward: ['r88_gorun'], words: 'よくぞ来た。光の剣の持ち主にふさわしいか、見せてもらおう。',
sig: { name: '赤い目の魔王の大火', el: 'fire', anim: 'fire3', charge: '{a}の赤い目が、ぎらりと光った！\n周りが、真っ赤に染まっていく…！', cast: '{a}から、赤い炎の大波がおしよせた！' },
tune: { hp: 0.56, dmg: 1 },
},


{
id: 'r_mokuren', work: 'rekka', n: 1, name: '木れん', lv: 60, job: 'monster_master', look: L(0, 'bob', 'green', 2, 'light', 'smile'),
use: 'r88_kodama', reward: ['r88_kodama'], words: 'ぼくの木は、どこまでも伸びるよ！',
sig: { name: '木だまの大きな根', anim: 'r83a_whip', charge: '{a}の体から、木の根がのび始めた！\n根が、ぐんぐん大きくなっていく…！', cast: '{a}の木の根が、一斉におそいかかった！' },
tune: { hp: 1.4, dmg: 1 },
},
{
id: 'r_kai', work: 'rekka', n: 2, name: 'かい', lv: 62, job: 'snow_queen', look: L(0, 'long', 'silver', 1, 'fair', 'calm'),
use: 'r88_hyoma', reward: ['r88_hyoma'], words: '氷魔えんの冷たさ、教えてやろう。',
sig: { name: '氷魔えん・氷のやいば', el: 'ice', anim: 'blizzard', charge: '{a}の刀から、冷たい空気があふれ出した！\n周りが、白くこおっていく…！', cast: '{a}の氷魔えんから、氷のやいばが降り注いだ！' },
tune: { hp: 1.05, dmg: 1 },
},
{
id: 'r_joker', work: 'rekka', n: 3, name: 'ジョーカー', lv: 64, job: 'psychicer', look: L(0, 'spiky', 'orange', 6, 'light', 'smile'),
use: 'r88_taishaku', reward: ['r88_taishaku'], words: 'ほな、ちょっとあそぼか！',
sig: { name: 'たいしゃくかい天・大重力', at: 0.8, after: 3, anim: 'debuff', charge: '{a}が、三つまたのほこをくるくる回し始めた！\n周りが、ずしりと重くなっていく…！', cast: '{a}のたいしゃくかい天から、大きな重力がおしよせた！' },
tune: { hp: 1.32, dmg: 1 },
},
{
id: 'r_koganei', work: 'rekka', n: 4, name: '小金井', lv: 80, job: 'konoha', look: L(0, 'spiky', 'brown', 4, 'light', 'brave'),
use: 'r88_kougon_kiba', reward: ['r88_kougon_kiba'], words: 'へへっ、おいらの鋼金暗器、見せてやるよ！',
sig: { name: '鋼金暗器・三日月まわし', anim: 'slash_multi', charge: '{a}の鋼金暗器が、かちゃかちゃと形をかえ始めた！\n大きな三日月の形になっていく…！', cast: '{a}の三日月のやいばが、うなりを上げてとんできた！' },
tune: { hp: 0.78, dmg: 1 },
},
{
id: 'r_raiha', work: 'rekka', n: 5, name: '雷は', lv: 100, job: 'summoner', look: L(0, 'long', 'blonde', 4, 'fair', 'calm'), bg: 'arena',
use: 'r88_raijin', reward: ['r88_raijin'], words: 'いい戦いにしましょう。手加減はしませんよ。',
sig: { name: '雷神・百のいかずち', el: 'bolt', anim: 'r88_raijin', charge: '{a}の雷神が、ばちばちと光り始めた！\n空いっぱいに、雷の力が集まっていく…！', cast: '{a}の雷神から、百のいかずちが降り注いだ！' },
tune: { hp: 0.72, dmg: 1 },
},


{
id: 'iy_kagura', work: 'inuyasha', n: 1, name: '神楽', lv: 60, job: 'tenkou_tsukai', look: L(1, 'bob', 'black', 6, 'fair', 'sharp'),
use: 'r88_iy_kagura', reward: ['r88_iy_kagura'], words: '風はだれにもしばられないのさ。',
sig: { name: '神楽のおうぎ・風のやいばのまい', el: 'wind', anim: 'wind2', charge: '{a}が、おうぎを大きく広げた！\n周りの風が、うずを巻き始めた…！', cast: '{a}のおうぎから、たくさんの風のやいばがまいおどった！' },
tune: { hp: 1.04, dmg: 1 },
},
{
id: 'iy_kouga', work: 'inuyasha', n: 2, name: 'こうが', lv: 62, job: 'god_hand', look: L(0, 'pony', 'black', 4, 'tan', 'brave'),
use: 'r88_iy_goraishi', reward: ['r88_iy_goraishi'], words: 'おれの足の速さに、ついてこられるか！',
sig: { name: '五雷指・稲妻のツメ', el: 'bolt', anim: 'bolt2', charge: '{a}のツメが、ばちばちと光り始めた！\nつむじ風のように走り回っている…！', cast: '{a}の五雷指から、稲妻がほとばしった！' },
tune: { hp: 1.19, dmg: 1 },
},
{
id: 'iy_shichinin', work: 'inuyasha', n: 3, name: '七人隊', lv: 64,
members: [
{ name: 'ばんこつ', job: 'guardian', look: L(0, 'long', 'black', 1, 'tan', 'brave') },
{ name: 'じゃこつ', job: 'sword_master', look: L(0, 'long', 'black', 6, 'fair', 'smile') },
],
use: 'r88_iy_banryu', reward: ['r88_iy_banryu', 'r88_iy_jakotsu'], words: 'おれたち七人隊の、腕を見せてやる！',
sig: { name: 'ばん竜・大竜雷せん', el: 'bolt', anim: 'bolt2', charge: '{a}が、大きなほこを空に突き上げた！\n空に、雷の力が集まっていく…！', cast: '{a}のばん竜から、雷が一斉に落ちてきた！' },
tune: { hp: 0.81, dmg: 1 },
},
{
id: 'iy_sessho', work: 'inuyasha', n: 4, name: 'せっしょう丸', lv: 66, job: 'magic_swordsman', look: L(0, 'long', 'silver', 7, 'fair', 'calm'),
use: 'r88_iy_toukijin', reward: ['r88_iy_tenseiga', 'r88_iy_toukijin'], words: 'ふん。少しはできるようになったか。',
sig: { name: 'とうきじん・そう竜は', el: 'dark', anim: 'dark1', charge: '{a}が、とうきじんをすっと引いた…！\n刀に、黒い力がうずを巻いていく…！', cast: '{a}のとうきじんから、黒いいなずまの竜がほとばしった！' },
tune: { hp: 1.39, dmg: 1 },
},
{
id: 'iy_sessho2', work: 'inuyasha', n: 5, name: '本気のせっしょう丸', lv: 100, job: 'sword_master', look: L(0, 'long', 'silver', 7, 'fair', 'sharp'), bg: 'hoshiyomi',
use: 'r88_iy_bakusaiga', reward: ['r88_iy_bakusaiga'], words: 'わたし自身の刀で、相手をしてやろう。',
sig: { name: '爆さいが・くずれる光', at: 0.8, after: 3, anim: 'r88_bakusai', charge: '{a}の左うでから、緑の光の刀が生まれた…！\n周りの空気が、ぴりぴりとふるえている…！', cast: '{a}が爆さいがをふりぬくと、光が次々とはじけた！' },
tune: { hp: 0.33, dmg: 1 },
},


{
id: 'yh_hihou', work: 'yuhaku', n: 1, name: '三大秘宝の3人', lv: 60,
members: [
{ name: '飛影', job: 'magic_swordsman', look: L(0, 'spiky', 'black', 0, 'fair', 'sharp') },
{ name: 'くらま', job: 'monster_master', look: L(0, 'long', 'red', 6, 'fair', 'calm') },
{ name: 'ごうき', job: 'god_hand', look: L(0, 'buzz', 'blue', 2, 'tan', 'sharp') },
],
use: 'r88_yh_goma', reward: ['r88_yh_goma', 'r88_yh_ankoku', 'r88_yh_gakidama'], words: '霊界の秘宝は、簡単には渡さない。',
sig: { name: '降魔の剣・闇切り', el: 'dark', anim: 'dark_slash', charge: '{a}が、降魔の剣を構えた…！\n剣が、黒い光を吸い込んでいく…！', cast: '{a}の降魔の剣が、闇のやいばをはなった！' },
tune: { hp: 1.05, dmg: 1 },
},
{
id: 'yh_urotogi', work: 'yuhaku', n: 2, name: 'うら御とぎチーム', lv: 62,
members: [
{ name: 'ししわか丸', job: 'sword_master', look: L(0, 'long', 'blue', 3, 'fair', 'sharp') },
{ name: '黒もも太ろう', job: 'guardian', look: L(0, 'short', 'black', 0, 'light', 'brave') },
],
use: 'r88_yh_makoku', reward: ['r88_yh_makoku', 'r88_yh_kibidango'], words: '昔話のヒーローは、わたしたちだ！',
sig: { name: '魔こく鳴斬剣・なきさけぶ刀', el: 'dark', anim: 'dark_slash', charge: '{a}が刀をふると、不思議ななき声がひびき始めた…！\n声が、どんどん大きくなっていく…！', cast: '{a}の刀から、なき声のようなやいばがとんできた！' },
tune: { hp: 0.81, dmg: 1 },
},
{
id: 'yh_bui', work: 'yuhaku', n: 3, name: '武威', lv: 64, job: 'guardian', look: L(0, 'bald', 'black', 0, 'tan', 'sharp'),
use: 'r88_yh_bui_ono', reward: ['r88_yh_bui_yoroi', 'r88_yh_bui_ono'], words: 'よろいをぬがせてみろ。',
sig: { name: '武威の大オノ・とう気のうず', anim: 'slash_heavy', charge: '{a}が、大オノを頭の上で回し始めた！\nとう気が、うずを巻いていく…！', cast: '{a}の大オノから、とう気のうずがおしよせた！' },
tune: { hp: 1.43, dmg: 1 },
},
{
id: 'yh_shigure', work: 'yuhaku', n: 4, name: '時雨', lv: 66, job: 'sword_master', look: L(0, 'bald', 'black', 1, 'light', 'calm'),
use: 'r88_yh_rinka', reward: ['r88_yh_rinka'], words: 'わが剣の道、見せてやろう。',
sig: { name: 'りん火円れき刀・大回転', hit: 1.3, anim: 'slash_multi', charge: '{a}が、大きな輪の刀を回し始めた！\n輪が、うなりを上げて速くなっていく…！', cast: '{a}の輪の刀が、うなりを上げてとんできた！' },
tune: { hp: 0.8, dmg: 1 },
},
{
id: 'yh_genkai', work: 'yuhaku', n: 5, name: '幻海', lv: 100, job: 'yusuke', look: L(1, 'short', 'pink', 1, 'light', 'calm'), bg: 'temple3',
use: 'r88_yh_reikou', reward: ['r88_yh_reikou'], words: 'わたしの修行は、厳しいよ。',
sig: { name: 'れい光波動・大はどう', el: 'light', anim: 'r88_reikou', charge: '{a}の両手に、青白い光が集まっていく…！\n霊力が、どんどん大きくなっていく…！', cast: '{a}の両手から、大きな光のはどうが放たれた！' },
tune: { hp: 0.63, dmg: 1 },
},
...g8Rivals(), // G8班: らんま1/2・じごく先生ぬ〜べ〜（ファイルの さいご）
...g10Rivals(), // G10班: ナルト・きめつのやいば（ファイルの さいご）
...g9Rivals(), // G9班: ドラゴンボール・ワンピース（ファイルの さいご）
...g11Rivals(), // G11班: るろうに剣心・コナンと快と（ファイルの さいご）
...g12Rivals(), // G12班: ドラえもん・セーラームーン（ファイルの さいご）
...g14Rivals(), // G14班: 鋼のれん金術師・アナと雪の女王（ファイルの さいご）
...g15Rivals(), // G15班: ダイの大冒険・大魔王の城・ドラゴンクエスト（ファイルの さいご）
...g13Rivals(), // G13班: ハリー・ポッター・マリオ（ファイルの さいご）
...g16Rivals(), // G16班: ポケモン（ジムリーダーは 曜日で かわる。ファイルの さいご）
...g19Rivals(), // G19班: SPY×FAMILY・オリジナル（ファイルの さいご）
...g18Rivals(), // G18班: はなかっぱ・おしり探てい／暴れんぼう将軍・3年B組（ファイルの さいご）
...g17Rivals(), // G17班: フリーレン・さいきくすお（ファイルの さいご）
];


export const SAME_WORDS = 'ほう、同じ道を行く者か。ならば、手加減はせぬぞ。';

export const SIG_AT = 0.6;
export const SIG_AFTER = 5;


export const RIVAL_BY_ID = Object.fromEntries(RIVALS.map((r) => [r.id, r]));
export const doorOf = (work) => RIVAL_DOORS.find((d) => d.work === work) || null;

export const doorWorks = (work) => doorOf(work)?.works || [work];

export const doorFlag = (work) => `r88door_${work}`;

export function rivalsOf(work) {
return RIVALS.filter((r) => r.work === work).sort((a, b) => a.n - b.n);
}

export function rivalMembers(rv) {
return rv?.members?.length ? rv.members : [{ name: rv?.name, job: rv?.job, look: rv?.look }];
}

export function rivalTier(lv) {
return lv >= 95 ? 100 : lv >= 75 ? 80 : 60;
}
export const rivalEnc = (id) => `rival_${id}`;
export const sigChargeId = (id) => `r88r_${id}_c`;
export const sigId = (id) => `r88r_${id}`;


export function rivalWon(c, id) {
return !!(c?.rivals && c.rivals[id]);
}
export function markRivalWin(c, id) {
if (!c || !RIVAL_BY_ID[id]) return false;
const first = !rivalWon(c, id);
c.rivals = { ...(c.rivals && typeof c.rivals === 'object' && !Array.isArray(c.rivals) ? c.rivals : {}), [id]: 1 };
return first;
}

export function nextRival(c, work) {
return rivalsOf(work).find((r) => !rivalWon(c, r.id)) || null;
}

export function rivalOpen(c, id) {
const rv = RIVAL_BY_ID[id];
if (!rv) return false;
return prevWon(c, rv); // G16班: 曜日の ライバル（ジムリーダー）は 組の だれか 1人で よい（ファイルの さいご）
}

export function repairRivals(c) {
if (!c || c.rivals === undefined) return;
if (!c.rivals || typeof c.rivals !== 'object' || Array.isArray(c.rivals)) {
delete c.rivals;
return;
}
const out = {};
for (const [k, v] of Object.entries(c.rivals)) if (v && /^[a-z0-9_]{1,40}$/.test(k)) out[k] = 1;
if (Object.keys(out).length) c.rivals = out;
else delete c.rivals;
}

export function mergeRivals(b, a, t) {
const ok = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const out = {};
for (const [k, v] of [...Object.entries(ok(a)), ...Object.entries(ok(t))]) if (v) out[k] = 1;
void b;
return Object.keys(out).length ? out : undefined;
}




export const SIG_HIT = 1.15;
export const SIG_GUARD = 0.45;
export function rivalAbilities() {
const out = {};
for (const rv of RIVALS) {
const s = rv.sig;
if (!s) continue;
out[sigChargeId(rv.id)] = {
name: `${s.name}の前触れ`, kind: 'monster', target: 'self',
effect: { type: 'telegraph', next: sigId(rv.id) }, cast: `${s.charge}\n（次の番に大技が来る！身を守ろう）`, anim: 'charge',
desc: `次の番に「${s.name}」。身を守ろう。`,
};
out[sigId(rv.id)] = {
name: s.name, kind: 'monster', target: 'enemies',
effect: { type: 'r88Rival', hit: s.hit ?? SIG_HIT, guard: s.guard ?? SIG_GUARD, ...(s.el ? { element: s.el } : {}) }, cast: s.cast, anim: s.anim || 'slash_heavy',
desc: `${s.name}。全員に大ダメージ。身を守ると、たえられる。`,
};
}
return out;
}



const STATUS = { sleep: 0.15, poison: 0.3, confuse: 0.15, blind: 0.3, silence: 0.3, paralyze: 0.15 };
const phantom = (lv, hp, str, def, agi, mag, speed, exp) => ({
name: 'ライバルのまぼろし', lv, hp, mp: 999, str, def, agi, mag, dmgRate: 0.55, exp, gold: 0,
race: 'human', size: 'm', boss: true, turns: 2, speed, hit: 'slash', art: 'utsushimi',
resist: { ...STATUS },
actions: [{ w: 1, id: 'attack' }],
phases: [{ hpBelow: 0.35, msg: ['まぼろしの体から、するどい気があふれ出した！', '…攻撃力が上がった！'], buff: { atk: 1.12 } }],
desc: 'まぼろしの回廊で戦う、ライバルのまぼろし。職業の技と、自分の品の大技を使ってくる。',
});
export const RIVAL_MONSTERS = {
rival_phantom60: phantom(60, 25500, 237, 154, 102, 221, 0.72, 12000),
rival_phantom80: phantom(80, 50000, 310, 198, 122, 282, 0.75, 30000),
rival_phantom100: phantom(100, 80000, 380, 240, 140, 345, 0.78, 50000),
};

export const FIXED_RIVAL = Object.fromEntries(RIVALS.map((rv) => [rivalEnc(rv.id), {
group: [[`rival_phantom${rivalTier(rv.lv)}`, rivalMembers(rv).length]],
bg: rv.bg || doorOf(rv.work)?.bg || 'mirror_hall', bgm: 'boss', canFlee: false, loseOk: true, boss: true, trial: true,
}]));

export function addRivalHidden(table) {
for (const [id, m] of Object.entries(RIVAL_MONSTERS)) {
if (Object.prototype.hasOwnProperty.call(table, id)) continue;
Object.defineProperty(table, id, { value: { noBefriend: true, ...m }, enumerable: false, configurable: true, writable: true });
}
}





function g8Doors() {
return [
{ work: 'ranma', mark: 'r88_ranma', bg: 'grass', room: 'onsen', jobs: ['musabetsu_student', 'ranma', 'hiryu_master', 'otenki_shihan'] }, // 第98回 K4班: おてんき格闘流の師はん
{ work: 'nube', mark: 'r88_nube', bg: 'village_night', room: 'school', jobs: ['elem_teacher', 'nube', 'jigoku_sensei', 'pta_kaichou'] }, // 第98回 K3班: 伝説のPTA会長
];
}
function g8Rivals() {
return [

{
id: 'rm_kuno', work: 'ranma', n: 1, name: '九能帯刀', lv: 60, job: 'sword_master', look: L(0, 'short', 'brown', 6, 'fair', 'brave'),
use: 'r88_rm_bokuto', reward: ['r88_rm_bokuto'], words: '風林館高校の青いいかずち、九能帯刀、参る！',
sig: { name: '木刀・つきつきつき', at: 0.8, after: 3, anim: 'slash_multi', charge: '{a}が、木刀を真っ直ぐに構えた！\n「つきつきつき…！」…！', cast: '{a}の木刀から、目にも止まらぬつきがとんできた！' },
tune: { hp: 0.27, dmg: 1.2 },
},
{
id: 'rm_shampoo', work: 'ranma', n: 2, name: 'シャンプー', lv: 62, job: 'god_hand', look: L(1, 'long', 'purple', 6, 'fair', 'smile'),
use: 'r88_rm_sosui', reward: ['r88_rm_sosui'], words: 'ニーハオ！わたし、強いね。かくごするよろし！',
sig: { name: 'そうすい・大回転', anim: 'punch_multi', charge: '{a}が、2本のこん棒をくるくる回し始めた！\n回るたびに、速くなっていく…！', cast: '{a}のこん棒が、うなりを上げてふりおろされた！' },
tune: { hp: 1.19, dmg: 1 },
},
{
id: 'rm_ryoga', work: 'ranma', n: 3, name: '良が', lv: 64, job: 'guardian', look: L(0, 'wild', 'black', 3, 'tan', 'brave'),
use: 'r88_rm_bangasa', reward: ['r88_rm_bangasa'], words: 'ここはどこだ…？まあいい、勝負だ！',
sig: { name: '番がさ・大地くだき', anim: 'quake', charge: '{a}が、重い番がさを高く振り上げた！\n地面に、ひびが走っていく…！', cast: '{a}の番がさが、地面ごと打ち砕いた！' },
tune: { hp: 1.43, dmg: 1 },
},
{
id: 'rm_happosai', work: 'ranma', n: 4, name: '八宝さい', lv: 66, job: 'kaito_kid', look: L(0, 'bald', 'white', 5, 'light', 'smile'),
use: 'r88_rm_happo', reward: ['r88_rm_happo', 'r88_rm_nanban'], words: 'ほっほっほ！わしの花火、よけられるかの？',
sig: { name: '八宝大か輪・特大花火', el: 'fire', anim: 'r88_hanabi', charge: '{a}が、大きな花火玉に火をつけた！\nじりじりと、火花がちっていく…！', cast: '{a}の花火玉が、空いっぱいにはれつした！' },
tune: { hp: 1.25, dmg: 1 },
},
{
id: 'rm_cologne', work: 'ranma', n: 5, name: 'コロン', lv: 80, job: 'daikenja', look: L(1, 'long', 'white', 6, 'light', 'calm'),
use: 'r88_rm_kaen', reward: ['r88_rm_kaen', 'r88_rm_hanten'], words: 'ほう、若いの。女傑族の長の力、見せてやろうかの。',
same: 'ほう、むこどのと同じ道の者か。ならば、えんりょはせんぞ。',
sig: { name: '火炎上・竜の大炎', el: 'fire', anim: 'r88_kaen', charge: '{a}が、火炎上で地面をとんとついた！\nつえの竜が、ゆっくりと口を開いていく…！', cast: '{a}の火炎上の竜が、大きな炎を吐き出した！' },
tune: { hp: 0.98, dmg: 1 },
},

{
id: 'nb_izuna', work: 'nube', n: 1, name: 'いずな', lv: 60, job: 'monster_master', look: L(1, 'pony', 'brown', 5, 'fair', 'smile'),
use: 'r88_nb_kuda', reward: ['r88_nb_kuda'], words: 'うちの管ぎつねは、なんでもお見通しやで！',
sig: { name: '管ぎつね・百ぴき行進', at: 0.8, after: 3, anim: 'r83a_fire', charge: '{a}が、竹筒のふたをぽんと開けた！\n小さなきつねが、次々に顔を出す…！', cast: '{a}の竹筒から、管ぎつねがどっと飛び出した！' },
tune: { hp: 1.39, dmg: 1 },
},
{
id: 'nb_yukime', work: 'nube', n: 2, name: 'ゆきめ', lv: 62, job: 'snow_queen', look: L(1, 'long', 'silver', 1, 'fair', 'calm'),
use: 'r88_nb_kimono', reward: ['r88_nb_kimono'], words: 'わたしの雪、とっても冷たいですよ。',
sig: { name: '雪女の大吹雪', el: 'ice', anim: 'blizzard', charge: '{a}の周りに、雪がまい始めた！\n辺りが、白くこおっていく…！', cast: '{a}から、大きなふぶきがふきつけた！' },
tune: { hp: 1.02, dmg: 1 },
},
{
id: 'nb_tamamo', work: 'nube', n: 3, name: '玉も', lv: 64, job: 'enjutsushi', look: L(0, 'long', 'blonde', 3, 'fair', 'sharp'),
use: 'r88_nb_karin', reward: ['r88_nb_sasumata', 'r88_nb_karin'], words: '人間の力、少し調べさせてもらおう。',
sig: { name: '火輪びの術', el: 'fire', anim: 'fire3', charge: '{a}の後ろで、きつねのしっぽがゆらめいた！\n青白いきつね火が、集まっていく…！', cast: '{a}のきつね火が、うずを巻いておしよせた！' },
tune: { hp: 1.16, dmg: 1 },
},
{
id: 'nb_minki', work: 'nube', n: 4, name: 'みんき', lv: 66, job: 'datenshi', look: L(1, 'twin', 'red', 0, 'fair', 'smile'),
use: 'r88_nb_yoroi', reward: ['r88_nb_yoroi'], words: 'お兄ちゃんのために、わたしもがんばるんだから！',
sig: { name: 'おにのよろい・空からの一撃', anim: 'slash_heavy', charge: '{a}が、翼を広げて天井まで舞い上がった！\nぐんぐん速さをましていく…！', cast: '{a}が、空からまっすぐに降りてきた！' },
tune: { hp: 1.43, dmg: 1 },
},
{
id: 'nb_haki', work: 'nube', n: 5, name: '鬼の手のおに', lv: 100, job: 'jigoku_sensei', look: L(0, 'wild', 'red', 0, 'tan', 'sharp'),
use: 'r88_nb_onite', reward: ['r88_nb_onite'], words: 'ふん、先生の手の中はたいくつでな。少しあばれさせてもらうぞ！',
same: 'ほう、おまえも手袋の先生か。面白い、力比べだ！',
sig: { name: '鬼の手・大きなこぶし', anim: 'r88_onite', charge: '{a}の大きな手が、赤くかがやき始めた！\nこぶしに、ものすごい力が集まっていく…！', cast: '{a}の大きなこぶしが、ふりおろされた！' },
tune: { hp: 0.5, dmg: 1 },
},
];
}





function g10Doors() {
return [
{ work: 'naruto', mark: 'r88_naruto', bg: 'forest', room: 'forest', jobs: ['konoha', 'hokage'] },
{ work: 'kimetsu', mark: 'r88_kimetsu', bg: 'village_night', room: 'wood', jobs: ['kisatsu', 'enbashira', 'hinokami'] },
];
}
function g10Rivals() {
return [

{
id: 'nr_zabuza', work: 'naruto', n: 1, name: '再不斬', lv: 60, job: 'magic_swordsman', look: L(0, 'buzz', 'black', 0, 'light', 'sharp'), bg: 'swamp',
use: 'r88_nr_kubikiri', reward: ['r88_nr_kubikiri'], words: 'きりの里の大刀、受けてみるか？',
sig: { name: '断刀・かくれ切り', anim: 'slash_heavy', charge: '{a}の周りに、白いもやが立ち込めた！\n大きな刀のかげが、ゆらりと動く…！', cast: '{a}が、もやの中から大きな刀をふりぬいた！' },
tune: { hp: 1.18, dmg: 1 },
},
{
id: 'nr_kisame', work: 'naruto', n: 2, name: 'きさめ', lv: 80, job: 'guardian', look: L(0, 'spiky', 'blue', 3, 'light', 'sharp'), bg: 'sea',
use: 'r88_nr_samehada', reward: ['r88_nr_samehada'], words: 'さめはだが、おまえのチャクラを食べたがっている。',
sig: { name: 'さめはだ・大さめの水', at: 0.8, after: 3, anim: 'whirlpool', charge: '{a}の周りに、水がうずを巻き始めた！\n大きなさめの形になっていく…！', cast: '{a}の水のさめが、大口を開けておそいかかった！' },
tune: { hp: 0.96, dmg: 1 },
},
{
id: 'nr_kinkaku', work: 'naruto', n: 3, name: '金角と銀角', lv: 82,
members: [
{ name: '金角', job: 'tenkou_tsukai', look: L(0, 'wild', 'blonde', 4, 'tan', 'brave') },
{ name: '銀角', job: 'archmage', look: L(0, 'wild', 'silver', 3, 'tan', 'smile') },
],
use: 'r88_nr_basho', reward: ['r88_nr_basho', 'r88_nr_benihyoutan'], words: 'おれたち兄弟の宝具、見せてやるぜ！',
sig: { name: 'ばしょうせん・大嵐', el: 'wind', anim: 'r88_basho', charge: '{a}が、大きなうちわをふりかぶった！\n炎と雷と風が、うちわに集まっていく…！', cast: '{a}伸ばしょうせんから、大嵐が吹き出した！' },
tune: { hp: 0.82, dmg: 1 },
},
{
id: 'nr_minato', work: 'naruto', n: 4, name: '四代目火影', lv: 84, job: 'konoha', look: L(0, 'spiky', 'blonde', 7, 'fair', 'calm'),
use: 'r88_nr_hiraishin', reward: ['r88_nr_hiraishin'], words: '里を守る火影の速さ、見せてあげよう。',
sig: { name: '飛雷神・一瞬の光', el: 'bolt', anim: 'slash_multi', charge: '{a}が、三つまたのクナイをあちこちに投げた！\nクナイのしるしが、光り始めた…！', cast: '{a}が、光のようにクナイからクナイへ飛びうつった！' },
tune: { hp: 0.85, dmg: 1 },
},
{
id: 'nr_itachi', work: 'naruto', n: 5, name: 'イタチ', lv: 100, job: 'enjutsushi', look: L(0, 'long', 'black', 0, 'fair', 'calm'), bg: 'palace_night',
use: 'r88_nr_totsuka', reward: ['r88_nr_totsuka', 'r88_nr_yata'], words: '許せ。これで最後だ。',
sig: { name: 'スサノオ・とつかの剣', anim: 'void', charge: '{a}の周りに、大きなよろいの武者が現れた…！\n武者が、とつかの剣を構える…！', cast: '{a}の武者が、とつかの剣をふりおろした！' },
tune: { hp: 0.56, dmg: 1 },
},

{
id: 'km_giyu', work: 'kimetsu', n: 1, name: 'とみおか義勇', lv: 60, job: 'kisatsu', look: L(0, 'pony', 'black', 1, 'fair', 'calm'),
use: 'r88_km_mizu', reward: ['r88_km_mizu'], words: '…けいこだ。かまえろ。',
sig: { name: '水の呼吸・ねじれうず', anim: 'whirlpool', charge: '{a}が、静かに刀を構えた…！\n水のうずが、周りをめぐり始めた…！', cast: '{a}の刀から、大きな水のうずがおしよせた！' },
tune: { hp: 1.32, dmg: 1 },
},
{
id: 'km_rengoku', work: 'kimetsu', n: 2, name: '炎柱れんごく', lv: 62, job: 'enbashira', look: L(0, 'wild', 'blonde', 0, 'fair', 'brave'),
use: 'r88_km_honoo', reward: ['r88_km_honoo'], words: 'うむ！心を燃やせ！いざ、けいこだ！',
same: 'うむ！同じ炎の道を行く者か！よもや、えんりょはいらんな！',
sig: { name: '炎の呼吸・れんごく', el: 'fire', anim: 'fire_wave', charge: '{a}が、刀を大きくふりかぶった！\n刀の周りに、炎がうずを巻く…！', cast: '{a}が、大きな炎と共につっこんできた！' },
tune: { hp: 1.04, dmg: 1 },
},
{
id: 'km_tengen', work: 'kimetsu', n: 3, name: '宇ずい天元', lv: 64, job: 'konoha', look: L(0, 'long', 'white', 4, 'fair', 'smile'),
use: 'r88_km_oto', reward: ['r88_km_oto'], words: 'はでにいくぜ！ついてこられるか？',
sig: { name: '音の呼吸・とどろき', el: 'fire', anim: 'blast2', charge: '{a}が、火薬玉をばらまいた！\n二本の刀を、大きくかまえる…！', cast: '{a}の刀が火薬玉をたたき、爆発がとどろいた！' },
tune: { hp: 1.21, dmg: 1 },
},
{
id: 'km_himejima', work: 'kimetsu', n: 4, name: 'ひめじま', lv: 80, job: 'god_hand', look: L(0, 'bald', 'black', 3, 'tan', 'calm'),
use: 'r88_km_tekkyu', reward: ['r88_km_tekkyu'], words: 'なむあみだぶつ…。さあ、けいこを始めよう。',
sig: { name: '岩の呼吸・岩くだき', anim: 'quake', charge: '{a}が、くさりの鉄球を回し始めた！\nくさりが、うなりを上げる…！', cast: '{a}の鉄球が、地面ごと打ち砕いた！' },
tune: { hp: 0.82, dmg: 1 },
},
{
id: 'km_yoriichi', work: 'kimetsu', n: 5, name: '始まりの剣士', lv: 100, job: 'enbashira', look: L(0, 'long', 'red', 1, 'fair', 'calm'), bg: 'hoshiyomi',
use: 'r88_km_hajimari', reward: ['r88_km_hajimari'], words: 'あなたたちの剣を、見せてほしい。',
sig: { name: '日の呼吸・日のまい', el: 'fire', anim: 'r88_kakuto', charge: '{a}が、静かに刀を構えた…！\n周りが、朝日のように明るくなっていく…！', cast: '{a}の刀が、日の光のようにまいおどった！' },
tune: { hp: 0.54, dmg: 1 },
},
];
}





function g9Doors() {
return [
{ work: 'dragonball', mark: 'r88_dragonball', bg: 'arena', room: 'stone', jobs: ['saiyan', 'super_saiyan', 'ss2', 'ss3'] },
{ work: 'onepiece', mark: 'r88_onepiece', bg: 'whale_deck', room: 'ship', jobs: ['pirate', 'rubber', 'nika', 'pirate_king'] },
];
}
function g9Rivals() {
return [

{
id: 'db_piccolo', work: 'dragonball', n: 1, name: 'ピッコロ', lv: 60, job: 'god_hand', look: L(0, 'bald', 'green', 6, 'light', 'sharp'),
use: 'r88_db_turban', reward: ['r88_db_turban'], words: '重いマントを外させてみろ。修行をつけてやる。',
sig: { name: 'まかんこうさっぽう', anim: 'ki_blast', charge: '{a}が、指を2本額に当てた！\n指先に、ばちばちと気が集まっていく…！', cast: '{a}の指先から、うずを巻く光線が放たれた！' },
tune: { hp: 1.12, dmg: 1 },
},
{
id: 'db_vegeta', work: 'dragonball', n: 2, name: 'ベジータ', lv: 62, job: 'super_saiyan', look: L(0, 'spiky', 'black', 2, 'light', 'sharp'),
use: 'r88_db_scouter', reward: ['r88_db_scouter', 'r88_db_suit'], words: 'ふん、サイヤ人の王子の力を見せてやる！',
same: 'ほう、きさまもサイヤ人か。だが、王子はこのおれだ！',
sig: { name: 'ギャリックほう', at: 0.8, after: 3, el: 'light', anim: 'kamehameha', charge: '{a}が、両手を体の前で構えた！\n紫色の気が、ぐんぐん大きくなっていく…！', cast: '{a}の両手から、大きな気の光線が放たれた！' },
tune: { hp: 1.29, dmg: 1 },
},
{
id: 'db_dabura', work: 'dragonball', n: 3, name: 'ダーブラ', lv: 64, job: 'magic_swordsman', look: L(0, 'bald', 'red', 0, 'tan', 'sharp'),
use: 'r88_db_dabura', reward: ['r88_db_dabura'], words: 'わたしは魔界の王。少しあそんでやろう。',
sig: { name: '魔界の大剣', el: 'dark', anim: 'dark_slash', charge: '{a}の手に、大きな剣が現れた！\n剣から、黒いほのおがゆらめき始めた…！', cast: '{a}の大剣が、黒いほのおと一緒にふり下ろされた！' },
tune: { hp: 1.34, dmg: 1 },
},
{
id: 'db_beerus', work: 'dragonball', n: 4, name: 'ビルス', lv: 66, job: 'archmage', look: L(0, 'bald', 'purple', 5, 'fair', 'calm'),
use: 'r88_db_beerus', reward: ['r88_db_beerus'], words: 'ふあぁ…。おいしい物を持ってきたら、手加減してあげるよ。',
sig: { name: '破壊の玉', anim: 'hakai', charge: '{a}が、指先を空に向けた！\n小さな光の玉が、どんどん大きくなっていく…！', cast: '{a}の光の玉が、真っ直ぐ落ちてきた！' },
tune: { hp: 1.59, dmg: 1 },
},
{
id: 'db_whis', work: 'dragonball', n: 5, name: 'ウイス', lv: 100, job: 'daikenja', look: L(0, 'long', 'white', 5, 'fair', 'smile'), bg: 'kumoi',
use: 'r88_db_whis', reward: ['r88_db_whis'], words: 'ほっほっほ。では、少しだけ修行の相手をしましょうか。',
sig: { name: '天使のつえ・光のうず', el: 'light', anim: 'r88_whis', charge: '{a}が、つえで地面をこつんとついた！\nつえの玉が、不思議な光を集めていく…！', cast: '{a}のつえから、光のうずがあふれ出した！' },
tune: { hp: 0.81, dmg: 1 },
},

{
id: 'op_crocodile', work: 'onepiece', n: 1, name: 'クロコダイル', lv: 60, job: 'magic_swordsman', look: L(0, 'slick', 'black', 3, 'light', 'sharp'),
use: 'r88_op_claw', reward: ['r88_op_claw'], words: 'クハハハ！砂の力、見せてやろう。',
sig: { name: '砂嵐', el: 'wind', anim: 'wind2', charge: '{a}が、右手を地面につけた！\n周りの砂が、うずを巻いて集まっていく…！', cast: '{a}の砂嵐が、ごうごうとふきあれた！' },
tune: { hp: 1.2, dmg: 1 },
},
{
id: 'op_smoker', work: 'onepiece', n: 2, name: 'スモーカー', lv: 62, job: 'guardian', look: L(0, 'short', 'white', 7, 'tan', 'sharp'),
use: 'r88_op_jitte', reward: ['r88_op_jitte'], words: '海軍の名にかけて、ここは通さねえ。',
sig: { name: '白いけむりのこぶし', anim: 'punch_multi', charge: '{a}の体から、白いけむりがもくもくとあふれ出した！\nけむりが、大きなこぶしの形になっていく…！', cast: '{a}のけむりのこぶしが、いっせいにとんできた！' },
tune: { hp: 1.35, dmg: 1 },
},
{
id: 'op_bigmom', work: 'onepiece', n: 3, name: 'ビッグ・マム', lv: 66, job: 'star_diva', look: L(1, 'wavy', 'pink', 0, 'light', 'smile'),
use: 'r88_op_napoleon', reward: ['r88_op_napoleon'], words: 'ハ〜ハハママママ！おかしはどこだい！',
sig: { name: 'ゼウスの大雷', el: 'bolt', anim: 'r88_zeus', charge: '{a}のそばで、しゃべる雷雲がむくむくふくらんだ！\n「ママ、任せて〜！」…！', cast: '{a}の雷雲ゼウスから、大きな雷が落ちてきた！' },
tune: { hp: 1.3, dmg: 1 },
},
{
id: 'op_mihawk', work: 'onepiece', n: 4, name: 'ミホーク', lv: 80, job: 'sword_master', look: L(0, 'slick', 'black', 0, 'light', 'sharp'),
use: 'r88_op_yoru', reward: ['r88_op_yoru'], words: '世界一の剣、見せてやろう。かかってこい。',
same: 'ほう、海の者か。その心意気、見せてみろ。',
sig: { name: '黒刀・大ざん', at: 0.8, after: 3, hit: 1.3, anim: 'slash_heavy', charge: '{a}が、背中の大きな黒い刀に手をかけた…！\nするどい気配が、辺りを包む…！', cast: '{a}の黒刀から、大きな切り返しがとんできた！' },
tune: { hp: 0.27, dmg: 1.2 },
},
{
id: 'op_kaido', work: 'onepiece', n: 5, name: 'カイドウ', lv: 100, job: 'dragon_knight', look: L(0, 'long', 'black', 0, 'tan', 'sharp'), bg: 'castle_fire',
use: 'r88_op_hassaikai', reward: ['r88_op_hassaikai'], words: 'ウォロロロ…！おもしろい。かかってこい！',
sig: { name: '雷鳴八け', el: 'bolt', anim: 'r88_zeus', charge: '{a}が、金棒を大きくふりかぶった！\n金棒の周りで、雷がばちばち鳴り始めた…！', cast: '{a}の金棒が、雷と一緒にふり下ろされた！' },
tune: { hp: 0.62, dmg: 1 },
},
];
}







function g11Doors() {
return [
{ work: 'kenshin', mark: 'r88_kenshin', bg: 'plains_east', room: 'wood', jobs: ['rurouni', 'hitokiri', 'himura', 'hiten'] },
{
work: 'conan', works: ['conan', 'kaito'], name: 'コナン・快斗', mark: 'r88_conan', bg: 'village_night', room: 'stone',
jobs: ['shonen_tantei', 'meitantei', 'detective_king', 'koan_zero', 'triple_face', 'black_org', 'ano_kata', 'magician', 'kaito', 'kaito_kid', 'gekka'],
},
];
}
function g11Rivals() {
return [

{
id: 'ks_aoshi', work: 'kenshin', n: 1, name: 'しのもりあおし', lv: 60, job: 'ninja', look: L(0, 'short', 'black', 3, 'fair', 'sharp'),
use: 'r88_ks_kodachi', reward: ['r88_ks_kodachi'], words: '御庭番衆の御頭として、手加減はしない。',
sig: { name: '小太刀二刀・回天けんぶ', anim: 'slash_multi', charge: '{a}が、2本の小太刀をさか手に構えた！\nするどい気配が、うずを巻いていく…！', cast: '{a}の小太刀が、うずのように回りながらおそいかかった！' },
tune: { hp: 1.63, dmg: 1 },
},
{
id: 'ks_sojiro', work: 'kenshin', n: 2, name: 'せた宗次ろう', lv: 62, job: 'hitokiri', look: L(0, 'short', 'black', 1, 'fair', 'smile'),
use: 'r88_ks_kikuichi', reward: ['r88_ks_kikuichi'], words: 'あはは。ぼく、ちょっと速いですよ。',
sig: { name: 'しゅく地の一太刀', anim: 'slash_fast', charge: '{a}が、にこにこしたまま、とんとんと足踏みを始めた…！\n足音が、だんだん聞こえなくなっていく…！', cast: '{a}が消えた…と思った瞬間、一太刀が届いた！' },
tune: { hp: 1.46, dmg: 1 },
},
{
id: 'ks_enishi', work: 'kenshin', n: 3, name: '雪代えにし', lv: 64, job: 'sword_master', look: L(0, 'spiky', 'white', 0, 'fair', 'sharp'),
use: 'r88_ks_wato', reward: ['r88_ks_wato'], words: 'わ刀術の力、見せてやる。',
sig: { name: 'わ刀術・大回転', at: 0.8, after: 3, hit: 1.3, anim: 'slash_heavy', charge: '{a}が、わ刀を体ごと大きくひねった！\n周りの空気が、ぴりぴりとふるえる…！', cast: '{a}が、回りながらわ刀をふりぬいた！' },
tune: { hp: 0.5, dmg: 1.2 },
},
{
id: 'ks_shishio', work: 'kenshin', n: 4, name: 'ししお真実', lv: 80, job: 'enjutsushi', look: L(0, 'bald', 'black', 0, 'light', 'sharp'), bg: 'castle_fire',
use: 'r88_ks_mugen', reward: ['r88_ks_mugen'], words: 'この国のてっぺんを取るのは、おれだ。',
sig: { name: '紅蓮かいな・大火', el: 'fire', anim: 'r88_guren', charge: '{a}が、無限じんを地面にこすりつけた！\n火花が飛び散り、刀が赤く燃え上がる…！', cast: '{a}の燃える手から、大きな火の玉がはじけた！' },
tune: { hp: 0.72, dmg: 1 },
},
{
id: 'ks_hiko', work: 'kenshin', n: 5, name: '比古清十ろう', lv: 100, job: 'magic_swordsman', look: L(0, 'long', 'black', 7, 'tan', 'calm'), bg: 'peak',
use: 'r88_ks_fuyutsuki', reward: ['r88_ks_mantle', 'r88_ks_fuyutsuki'], words: 'ばか弟子の仲間か。少し、見てやろう。',
same: 'ほう、飛天の剣を学ぶ者か。ならば、手加減はせん。',
sig: { name: '師匠の九つの竜の一撃', anim: 'slash_multi', charge: '{a}が、白いマントをばさりとぬぎすてた！\n周りの空気が、ずしりと重くなっていく…！', cast: '{a}の刀から、九つの竜のような一撃が、同時におそいかかった！' },
tune: { hp: 0.65, dmg: 1 },
},

{
id: 'cn_kyogoku', work: 'conan', n: 1, name: '京極真', lv: 60, job: 'god_hand', look: L(0, 'buzz', 'black', 0, 'tan', 'brave'),
use: 'r88_cn_kyogoku', reward: ['r88_cn_kyogoku'], words: 'おす！全力でお相手します！',
sig: { name: 'けりの大れんげき', anim: 'punch_multi', charge: '{a}が、深く、深くこしを落とした！\n足に、ものすごい力がたまっていく…！', cast: '{a}のけりが、あらしのようにおそいかかった！' },
tune: { hp: 1.12, dmg: 1 },
},
{
id: 'kt_hakuba', work: 'conan', n: 2, name: '白馬探', lv: 62, job: 'meitantei', look: L(0, 'wavy', 'blonde', 7, 'fair', 'calm'),
use: 'r88_kt_watch', reward: ['r88_kt_watch'], words: 'ぼくの推理に、まちがいはありません。',
sig: { name: 'ワトソンの急こう', anim: 'slash_fast', charge: '{a}が、懐中時計をぱちんと開いた！\n空の上で、タカが大きく回っている…！', cast: '{a}の合図で、タカのワトソンが一斉にまいおりた！' },
tune: { hp: 1.41, dmg: 1 },
},
{
id: 'cn_akai', work: 'conan', n: 3, name: '赤井しゅう一', lv: 64, job: 'koan_zero', look: L(0, 'long', 'black', 0, 'light', 'sharp'),
use: 'r88_cn_knit', reward: ['r88_cn_knit'], words: 'ここから先は、通さない。',
sig: { name: 'ジークンドーのれんげき', anim: 'punch_multi', charge: '{a}が、ニットぼうを目ぶかにかぶり直した！\n静かに、構えを取る…！', cast: '{a}のするどいこぶしが、つぎつぎにとんできた！' },
tune: { hp: 1.16, dmg: 1 },
},
{
id: 'kt_kid', work: 'conan', n: 4, name: '怪盗キッド', lv: 66, job: 'kaito_kid', look: L(0, 'short', 'white', 7, 'fair', 'smile'),
use: 'r88_kt_card', reward: ['r88_kt_card', 'r88_kt_suit'], words: 'こんばんは。今夜のショーへ、ようこそ。',
same: 'おや、同じ手品の道の方ですか。では、マジック勝負といきましょう。',
sig: { name: 'トランプのあらし', anim: 'r88_kid', charge: '{a}が、パチンと指を鳴らした！\nシルクハットから、トランプがどんどんあふれ出す…！', cast: '{a}のトランプじゅうから、トランプのあらしがふきあれた！' },
tune: { hp: 1.25, dmg: 1 },
},
{
id: 'kt_kidmoon', work: 'conan', n: 5, name: '月夜の怪盗キッド', lv: 100, job: 'gekka', look: L(0, 'short', 'white', 7, 'fair', 'smile'), bg: 'tower_top',
use: 'r88_kt_pandora', reward: ['r88_kt_pandora'], words: '月が出ましたね。さあ、最後のマジックです。',
same: 'おや、同じ手品の道の方ですか。では、マジック勝負といきましょう。',
sig: { name: '満月のイリュージョン', el: 'light', anim: 'r88_kid', charge: '{a}が、大きな宝石を月にかざした！\n宝石の中で、赤い光がゆらめく…！', cast: '{a}のマントがひるがえり、月の光が一斉に降り注いだ！' },
tune: { hp: 0.4, dmg: 1 },
},
];
}





function g12Doors() {
return [
{ work: 'doraemon', mark: 'r88_doraemon', bg: 'grass', room: 'wood', jobs: ['neko_robot', 'mimi_robot', 'doraemon', 'nobu_dora'] },
{ work: 'sailormoon', mark: 'r88_sailormoon', bg: 'palace_night', room: 'stone', jobs: ['sailor_soldier', 'sailor_moon', 'neo_queen'] },
];
}
function g12Rivals() {
return [

{
id: 'dr_nobita', work: 'doraemon', n: 1, name: 'のび太', lv: 60, job: 'kaito_kid', look: L(0, 'short', 'black', 4, 'light', 'round'),
use: 'r88_dr_shock', reward: ['r88_dr_shock'], words: 'あやとりとうつのだけは、だれにも負けないぞ！',
sig: { name: 'ショックガン・早うち', anim: 'bolt2', charge: '{a}が、めがねをくいっと上げた…！\nショックガンを、すっと構える…！', cast: '{a}のショックガンから、光線が次々とんできた！' },
tune: { hp: 1.05, dmg: 1 },
},
{
id: 'dr_gian', work: 'doraemon', n: 2, name: 'ガキ大将', lv: 60, job: 'god_hand', look: L(0, 'short', 'black', 4, 'tan', 'brave'),
use: 'r88_dr_mic', reward: ['r88_dr_mic', 'r88_dr_bat'], words: 'おれさまのリサイタルを、聞いていけ！',
sig: { name: 'ボエ〜リサイタル', anim: 'blast2', charge: '{a}がマイクをにぎって、大きくいきを吸い込んだ！\nみんな、耳をふさいで！…！', cast: '{a}の、とんでもない歌声がひびきわたった！' },
tune: { hp: 1.1, dmg: 1 },
},
{
id: 'dr_suneo', work: 'doraemon', n: 3, name: 'スネ夫', lv: 64, job: 'kaito_kid', look: L(0, 'slick', 'black', 5, 'light', 'smile'),
use: 'r88_dr_houdai', reward: ['r88_dr_houdai'], words: 'ぼくの無敵砲台は、未来のデパートで買ったんだぞ！',
sig: { name: '無敵砲台・発射', el: 'blast', anim: 'blast2', charge: '{a}が、こっちを指さした！\n砲台が、くるりとこちらを向く…！', cast: '{a}「発射！」砲台の玉が、真っ直ぐとんできた！' },
tune: { hp: 1.18, dmg: 1 },
},
{
id: 'dr_dorami', work: 'doraemon', n: 4, name: 'ドラミ', lv: 66, job: 'daikenja', look: L(1, 'bald', 'blonde', 4, 'fair', 'smile'),
use: 'r88_dr_ribbon', reward: ['r88_dr_ribbon', 'r88_dr_melonpan'], words: 'お兄ちゃんの友達？わたしもテストするわね！',
sig: { name: 'ひみつ道具・大掃除', anim: 'wind2', charge: '{a}が、ポケットに手を入れた！\n大きな道具が、出てきそうだ…！', cast: '{a}の道具から、つむじ風が吹き出した！' },
tune: { hp: 1.46, dmg: 1 },
},
{
id: 'dr_dora', work: 'doraemon', n: 5, name: 'ドラえもんのまぼろし', lv: 100, job: 'doraemon', look: L(0, 'bald', 'blue', 1, 'fair', 'round'), bg: 'kumoi',
use: 'r88_dr_moshimo', reward: ['r88_dr_moshimo'], words: 'ひみつ道具のテストだよ。ぼくに勝てるかな？',
same: 'きみもネコ型ロボットなの？どら焼き、すき？',
sig: { name: 'もしもの大嵐', el: 'wind', anim: 'r88_moshimo', charge: '{a}が、ポケットから電話ボックスを出した！\n「もしも、ここが大嵐だったら…」', cast: '{a}の言葉どおり、大嵐がまき起こった！' },
tune: { hp: 0.83, dmg: 1 },
},

{
id: 'sm_beryl', work: 'sailormoon', n: 1, name: 'クイン・ベリル', lv: 60, job: 'archmage', look: L(1, 'long', 'red', 3, 'fair', 'sharp'),
use: 'r88_sm_beryl', reward: ['r88_sm_beryl'], words: '笑わの闇の力、思い知るがよい！',
sig: { name: '黒水晶の闇', el: 'dark', anim: 'dark1', charge: '{a}のつえの黒い水晶が、あやしく光り始めた…！', cast: '{a}のつえから、黒い光があふれ出した！' },
tune: { hp: 1.39, dmg: 1 },
},
{
id: 'sm_sisters', work: 'sailormoon', n: 2, name: 'あやかしの姉妹', lv: 62,
members: [
{ name: 'コーアン', job: 'enjutsushi', look: L(1, 'long', 'purple', 3, 'fair', 'sharp') },
{ name: 'ベルチェ', job: 'snow_queen', look: L(1, 'wavy', 'blue', 1, 'fair', 'calm') },
],
use: 'r88_sm_pierce', reward: ['r88_sm_pierce'], words: 'わたしたち姉妹に、勝てるかしら？',
sig: { name: '姉妹の黒い光', el: 'dark', anim: 'dark1', charge: '{a}たちが、手をつないで輪になった！\n黒い水晶のピアスが、光り始めた…！', cast: '{a}たちの黒い光が、一斉におそいかかった！' },
tune: { hp: 0.8, dmg: 0.8 },
},
{
id: 'sm_outer', work: 'sailormoon', n: 3, name: '3人の戦士', lv: 64,
members: [
{ name: 'ウラヌス', job: 'sword_master', look: L(1, 'short', 'blonde', 4, 'light', 'sharp') },
{ name: 'ネプチューン', job: 'star_diva', look: L(1, 'wavy', 'aqua', 5, 'fair', 'calm') },
{ name: 'プルート', job: 'guardian', look: L(1, 'long', 'green', 3, 'tan', 'calm') },
],
use: 'r88_sm_sword', reward: ['r88_sm_sword', 'r88_sm_mirror', 'r88_sm_orb'], words: 'タリスマンを渡すかどうか、力で見せてもらう。',
sig: { name: '3つのタリスマンの光', anim: 'holy', charge: '{a}たちが、剣と鏡と玉をかかげた！\n3つの光が、1つに集まっていく…！', cast: '{a}たちのタリスマンから、大きな光が放たれた！' },
tune: { hp: 0.27, dmg: 1 },
},
{
id: 'sm_saturn', work: 'sailormoon', n: 4, name: 'サターン', lv: 80, job: 'monster_master', look: L(1, 'bob', 'black', 3, 'fair', 'calm'),
use: 'r88_sm_glaive', reward: ['r88_sm_glaive'], words: '…あなたたちの力、確かめさせて。',
sig: { name: 'サイレンス・グレイブ・ふり下ろし', el: 'dark', anim: 'dark_slash', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、大きなグレイブを高くかかげた…！\n辺りが、しんと静まり返る…！', cast: '{a}のグレイブが、静かにふり下ろされた！' },
tune: { hp: 1.02, dmg: 1 },
},
{
id: 'sm_galaxia', work: 'sailormoon', n: 5, name: 'ギャラクシア', lv: 100, job: 'grand_magus', look: L(1, 'long', 'orange', 4, 'tan', 'sharp'), bg: 'rift_moon',
use: 'r88_sm_bracelet', reward: ['r88_sm_bracelet'], words: '銀河で一番の力、見せてあげよう。',
sig: { name: '銀河の大はどう', el: 'light', anim: 'holy', charge: '{a}の金のブレスレットが、まぶしく光り始めた！\n星の光が、どんどん集まっていく…！', cast: '{a}から、銀河の光の大きな波がおしよせた！' },
tune: { hp: 0.56, dmg: 1 },
},
];
}







function g14Doors() {
return [
{ work: 'hagaren', mark: 'r88_hagaren', bg: 'plains_east', room: 'stone', jobs: ['alchemist', 'state_alchemist', 'fullmetal', 'truth_gate'] },
{ work: 'frozen', mark: 'r88_frozen', bg: 'snowfield', room: 'snow', jobs: ['snow_queen', 'fifth_spirit'] },
];
}
function g14Rivals() {
return [

{
id: 'hg_scar', work: 'hagaren', n: 1, name: 'スカー', lv: 60, job: 'god_hand', look: L(0, 'buzz', 'white', 0, 'brown', 'sharp'), bg: 'desert',
use: 'r88_hg_scar', reward: ['r88_hg_scar'], words: '…錬金術師か。手加減はしない。',
sig: { name: '分解の錬金術', anim: 'blast2', charge: '{a}が、模様のある右腕を大きくかまえた！\n腕の模様が、青く光り始めた…！', cast: '{a}の右腕から、分解の光がはじけた！' },
tune: { hp: 1.12, dmg: 1 },
},
{
id: 'hg_greed', work: 'hagaren', n: 2, name: 'グリードとラスト', lv: 62,
members: [
{ name: 'グリード', job: 'guardian', look: L(0, 'spiky', 'black', 0, 'light', 'smile') },
{ name: 'ラスト', job: 'magic_swordsman', look: L(1, 'long', 'black', 7, 'fair', 'calm') },
],
use: 'r88_hg_hoko', reward: ['r88_hg_tate', 'r88_hg_hoko'], words: '最強のたてと、最強のほこ。どっちが上か、ためしてみな。',
sig: { name: 'たてとほこの大攻撃', anim: 'slash_multi', charge: '{a}たちが、たてとツメをかまえた！\nツメが、ぐんぐんのびていく…！', cast: '{a}たちの、のびるツメがいっせいにおそいかかった！' },
tune: { hp: 1.18, dmg: 0.8 },
},
{
id: 'hg_olivier', work: 'hagaren', n: 3, name: 'オリヴィエ', lv: 64, job: 'sword_master', look: L(1, 'long', 'blonde', 1, 'fair', 'sharp'), bg: 'snowfield',
use: 'r88_hg_meito', reward: ['r88_hg_meito'], words: '北のとりでは、弱い者を通さない。',
sig: { name: '名刀・北の吹雪', el: 'ice', anim: 'slash_fast', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、家に伝わる名刀をすらりとぬいた！\n冷たい風が、ふき始めた…！', cast: '{a}の名刀が、吹雪のようにひらめいた！' },
tune: { hp: 0.42, dmg: 1.2 },
},
{
id: 'hg_mustang', work: 'hagaren', n: 4, name: 'マスタング', lv: 80, job: 'state_alchemist', look: L(0, 'short', 'black', 1, 'light', 'sharp'),
use: 'r88_hg_hakka', reward: ['r88_hg_hakka'], words: '指をならせば、それで終わりだ。',
same: 'ほう、同じ国家錬金術師か。手加減はしないぞ。',
sig: { name: '真っ赤な大炎', el: 'fire', anim: 'r88_snap', charge: '{a}が、白い手袋の指をこすり合わせた！\n火花が、ちりちりと光る…！', cast: '{a}が指を鳴らすと、大きな炎が吹き上がった！' },
tune: { hp: 1.14, dmg: 1 },
},
{
id: 'hg_bradley', work: 'hagaren', n: 5, name: '大総統', lv: 100, job: 'sword_master', look: L(0, 'short', 'black', 1, 'light', 'sharp'), bg: 'palace_night',
use: 'r88_hg_saber', reward: ['r88_hg_saber', 'r88_hg_patch'], words: 'わたしの目から、のがれられるかね。',
sig: { name: '2本のサーベル', anim: 'slash_multi', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、がんたいを外した…！\n2本のサーベルを、静かに構える…！', cast: '{a}の2本のサーベルが、目にも止まらぬ速さでおそいかかった！' },
tune: { hp: 0.32, dmg: 1 },
},

{
id: 'fz_marshmallow', work: 'frozen', n: 1, name: 'マシュマロウ', lv: 60, job: 'guardian', look: L(0, 'bald', 'white', 7, 'fair', 'round'), bg: 'ice_cave',
use: 'r88_fz_claw', reward: ['r88_fz_claw'], words: 'ここから先は、入っちゃだめ！',
sig: { name: '雪の大男のふみつけ', el: 'ice', anim: 'blizzard', charge: '{a}が、大きくいきを吸い込んだ！\n周りの雪が、ぐんぐん集まっていく…！', cast: '{a}が足をふみならすと、吹雪がおしよせた！' },
tune: { hp: 1.27, dmg: 1 },
},
{
id: 'fz_hans', work: 'frozen', n: 2, name: 'ハンス', lv: 62, job: 'magic_swordsman', look: L(0, 'short', 'auburn', 5, 'fair', 'smile'),
use: 'r88_fz_hans', reward: ['r88_fz_hans'], words: 'ぼくは南の島の王子。よろしくね。',
sig: { name: '王子の剣・ふり下ろし', anim: 'slash_heavy', charge: '{a}が、にっこりわらって剣をぬいた…！\n剣を、高く振り上げる…！', cast: '{a}の剣が、勢いよくふり下ろされた！' },
tune: { hp: 1.25, dmg: 1 },
},
{
id: 'fz_bruni', work: 'frozen', n: 3, name: 'ブルーニ', lv: 64, job: 'enjutsushi', look: L(0, 'bald', 'aqua', 5, 'fair', 'round'), bg: 'forest',
use: 'r88_fz_bruni', reward: ['r88_fz_bruni'], words: '（小さなサラマンダーが、ぺろりと舌を出した）',
sig: { name: '森をかけるむらさきの炎', el: 'fire', anim: 'fire_wave', charge: '{a}の体が、青くかがやき始めた！\n森の中を、ぐるぐる走り回る…！', cast: '{a}の走ったあとから、炎が一斉に吹き上がった！' },
tune: { hp: 1.16, dmg: 1 },
},
{
id: 'fz_nokk', work: 'frozen', n: 4, name: 'ノック', lv: 66, job: 'tenkou_tsukai', look: L(0, 'long', 'aqua', 1, 'fair', 'calm'), bg: 'sea',
use: 'r88_fz_mane', reward: ['r88_fz_mane'], words: '（水の馬が、大きな波の上で、ひとこえいなないた）',
sig: { name: '暗い海の大波', anim: 'big_wave', charge: '{a}が、前足を高く上げた！\n海が、大きくもり上がっていく…！', cast: '{a}と一緒に、大きな波がおしよせた！' },
tune: { hp: 1.15, dmg: 1 },
},
{
id: 'fz_giant', work: 'frozen', n: 5, name: 'アース・ジャイアント', lv: 100, job: 'god_hand', look: L(0, 'bald', 'gray', 6, 'brown', 'calm'), bg: 'summit',
use: 'r88_fz_rock', reward: ['r88_fz_rock'], words: '（岩の巨人が、ゆっくりと目を開けた…）',
sig: { name: '大地の巨人の大岩', anim: 'quake', charge: '{a}が、大きな岩を持ち上げた！\n地面が、ぐらぐらゆれ始めた…！', cast: '{a}の大岩が、ずしんと投げつけられた！' },
tune: { hp: 0.63, dmg: 1 },
},
];
}










function g15Doors() {
return [
{ work: 'dai', mark: 'r88_dai', bg: 'grass', room: 'stone', jobs: ['dragon_knight', 'ryumajin'] },
{ work: 'dai_maou', works: ['dai'], name: '大魔王の城', goods: 'ダイの大冒険', mark: 'r88_daimaou', bg: 'palace_night', room: 'stone', jobs: ['maou'] },
{ work: 'dq', mark: 'r88_dq', bg: 'plains_east', room: 'stone', jobs: ['hero', 'loto_hero', 'super_hero'] },
];
}
function g15Rivals() {
return [

{
id: 'da_crocodine', work: 'dai', n: 1, name: 'クロコダイン', lv: 60, job: 'guardian', look: L(0, 'bald', 'green', 2, 'tan', 'brave'), bg: 'forest',
use: 'r88_da_shinku', reward: ['r88_da_shinku'], words: 'わしはじゅう王クロコダイン！正面から行くぞ！',
sig: { name: '真空のオノ・大つむじ風', el: 'wind', anim: 'wind2', charge: '{a}が、真空のオノを大きくふりかぶった！\n周りの空気が、うずを巻き始めた…！', cast: '{a}の真空のオノから、大きなつむじ風がまき起こった！' },
tune: { hp: 1.3, dmg: 1 },
},
{
id: 'da_hyunckel', work: 'dai', n: 2, name: 'ヒュンケル', lv: 62, job: 'magic_swordsman', look: L(0, 'short', 'silver', 3, 'fair', 'sharp'), bg: 'cave',
use: 'r88_da_makenarmor', reward: ['r88_da_makenarmor'], words: 'よろいの魔剣の力、見せてやろう。',
same: 'ほう、同じ竜の力を持つ者か。手加減はしない。',
sig: { name: 'よろいの魔剣・大うずまきづき', anim: 'slash_heavy', charge: '{a}が、よろいの魔剣を体の前で構えた！\n剣の先に、うずまく力が集まっていく…！', cast: '{a}の魔剣が、うずを巻いて突き進んだ！' },
tune: { hp: 1.24, dmg: 1 },
},
{
id: 'da_laharl', work: 'dai', n: 3, name: 'ラーハルト', lv: 64, job: 'sword_master', look: L(0, 'short', 'blonde', 1, 'tan', 'sharp'),
use: 'r88_da_masou', reward: ['r88_da_masou'], words: 'おれの速さに、ついてこられるか。',
sig: { name: 'よろいの魔そう・千本づき', anim: 'slash_fast', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、すっと魔そうを構えた…！\n足元の風が、ぴたりと止まった…！', cast: '{a}の魔そうが、目にも止まらぬ速さで、何本もつきささった！' },
tune: { hp: 0.5, dmg: 1.2 },
},
{
id: 'da_baran', work: 'dai', n: 4, name: 'バラン', lv: 100, job: 'dragon_knight', look: L(0, 'wild', 'brown', 3, 'tan', 'sharp'), bg: 'summit',
use: 'r88_da_shinma', reward: ['r88_da_shinma'], words: '竜の騎士の力、その身で知るがよい。',
same: 'ほう…竜の紋章を持つ者か。ならば、本気で行くぞ。',
sig: { name: '真魔ごう竜剣・竜のいかずち', el: 'bolt', anim: 'r88_raikou', charge: '{a}が、真魔ごう竜剣を天に向けた！\n空に、黒い雲がうずを巻いていく…！', cast: '{a}の剣に、大きないかずちが落ちて、そのままふり下ろされた！' },
tune: { hp: 0.63, dmg: 1 },
},

{
id: 'da_killvearn', work: 'dai_maou', n: 1, name: 'キルバーン', lv: 60, job: 'kaito_kid', look: L(0, 'slick', 'black', 0, 'fair', 'smile'),
use: 'r88_da_fue', reward: ['r88_da_fue'], words: 'ウフフ…ゲームを始めようか。',
sig: { name: '不思議な笛の音', anim: 'debuff', charge: '{a}が、笛をそっと口にあてた…！\n不思議な音が、少しずつ大きくなる…！', cast: '{a}の笛の音が、辺りいっぱいにひびきわたった！' },
tune: { hp: 1.05, dmg: 1 },
},
{
id: 'da_sigma', work: 'dai_maou', n: 2, name: 'シグマ', lv: 80, job: 'guardian', look: L(0, 'buzz', 'silver', 6, 'light', 'calm'),
use: 'r88_da_shahal', reward: ['r88_da_shahal'], words: '親衛騎団のシグマ。いざ、しょう負！',
sig: { name: 'シャハルの鏡・光の跳ね返し', el: 'light', anim: 'r88_mirror', charge: '{a}が、シャハルの鏡を高くかかげた！\n鏡に、まぶしい光が集まっていく…！', cast: '{a}の鏡から、集めた光が一斉に跳ね返された！' },
tune: { hp: 0.94, dmg: 1 },
},
{
id: 'da_hadlar', work: 'dai_maou', n: 3, name: 'ハドラー', lv: 82, job: 'magic_swordsman', look: L(0, 'wild', 'white', 0, 'brown', 'sharp'),
use: 'r88_da_hasha', reward: ['r88_da_hellclaw', 'r88_da_hasha'], words: 'おれは、ほこりをかけて戦う！',
sig: { name: '腕の剣の大ばく炎', el: 'fire', anim: 'r88_kaen', charge: '{a}が、腕の剣に黒いほのおをまとわせた！\n炎が、どんどん大きくなる…！', cast: '{a}が腕の剣をふりぬくと、炎が大きくはじけた！' },
tune: { hp: 0.9, dmg: 1 },
},
{
id: 'da_mist', work: 'dai_maou', n: 4, name: 'ミストバーン', lv: 84, job: 'datenshi', look: L(0, 'long', 'white', 0, 'fair', 'calm'),
use: 'r88_da_yami', reward: ['r88_da_yami'], words: '……。',
sig: { name: '闇の糸のしばり', el: 'dark', anim: 'dark1', charge: '{a}の指先から、黒い糸がのび始めた…！', cast: '{a}の闇の糸が、みんなにからみついた！' },
tune: { hp: 1.03, dmg: 1 },
},
{
id: 'da_vearn', work: 'dai_maou', n: 5, name: '大魔王バーン', lv: 100, job: 'maou', look: L(0, 'long', 'white', 0, 'fair', 'calm'), bg: 'castle_fire',
use: 'r88_da_kouma', reward: ['r88_da_kouma', 'r88_da_kigan'], words: '余の前に、よくぞ来た。少しあそんでやろう。',
same: 'ほう、魔王を名乗る者か。面白い。',
sig: { name: '光魔のつえ・大きな光のかべ', anim: 'r88_raikou', charge: '{a}が、光魔のつえを静かに構えた…！\nつえに、ものすごい魔力が流れ込んでいく…！', cast: '{a}の光魔のつえから、大きな光のかべがおしよせた！' },
tune: { hp: 0.52, dmg: 1 },
},

{
id: 'dq_ryuou', work: 'dq', n: 1, name: '竜王', lv: 60, job: 'dragon_knight', look: L(0, 'long', 'purple', 6, 'fair', 'sharp'), bg: 'castle_fire',
use: 'r88_dq_hikaritama', reward: ['r88_dq_hikaritama'], words: 'よくぞ来た、勇者よ。わしが王の中の王、竜王だ。',
same: 'ほう、ロトの名をつぐ者か。ならば、手加減はせぬぞ。',
sig: { name: '竜王の激しいほのお', el: 'fire', anim: 'fire_wave', charge: '{a}が、大きくいきを吸い込んだ！\nのどのおくが、赤く光っている…！', cast: '{a}が、激しいほのおを吐き出した！' },
tune: { hp: 1.12, dmg: 1 },
},
{

id: 'dq_akuma', work: 'dq', n: 2, name: 'あくまのきし', lv: 80, job: 'paladin', look: L(0, 'buzz', 'gray', 3, 'light', 'sharp'), bg: 'cave',
use: 'r88_dq_roto_armor', reward: ['r88_dq_roto_armor'], words: 'このよろいは、わたさぬぞ！',
sig: { name: '悪魔のきしの大ぶり', anim: 'slash_heavy', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、大きなオノをゆっくりふりかぶった！\nよろいが、ぎしぎしと鳴っている…！', cast: '{a}のオノが、うなりを上げてふり下ろされた！' },
tune: { hp: 0.96, dmg: 1 },
},
{
id: 'dq_psaro', work: 'dq', n: 3, name: 'デスピサロ', lv: 80, job: 'magic_swordsman', look: L(0, 'long', 'silver', 3, 'fair', 'sharp'), bg: 'palace_night',
use: 'r88_dq_tenku_shield', reward: ['r88_dq_tenku_shield'], words: '人間め…。この剣で、思い知らせてやろう。',
sig: { name: 'まわりをこおらせるふぶき', el: 'ice', anim: 'blizzard', charge: '{a}の周りが、急にひえこんできた…！\n白い息が、うずを巻く…！', cast: '{a}から、こごえるふぶきがふきつけた！' },
tune: { hp: 0.85, dmg: 1 },
},
{
id: 'dq_zoma', work: 'dq', n: 4, name: 'ゾーマ', lv: 100, job: 'archmage', look: L(0, 'long', 'white', 7, 'fair', 'calm'), bg: 'rift_moon',
use: 'r88_dq_roto_sword', reward: ['r88_dq_roto_sword', 'r88_dq_roto_shield'], words: 'なにゆえ、もがき生きるのか。',
sig: { name: '闇の衣のこごえるいき', el: 'ice', anim: 'blizzard', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、闇の衣を大きく広げた！\n辺りが、しんとひえていく…！', cast: '{a}から、全てを凍らせるいきが吐き出された！' },
tune: { hp: 0.93, dmg: 1 },
},
{
id: 'dq_hiko', work: 'dq', n: 5, name: '竜王のひ孫', lv: 100, job: 'ryumajin', look: L(0, 'short', 'purple', 6, 'fair', 'smile'), bg: 'castle_fire',

needSet: { set: 'roto', n: 5, text: 'ロトの装備を5つそろえると、挑戦できる' },
use: 'r88_dq_ryuken', reward: ['r88_dq_ryuken'], words: 'ロトの装備の勇者よ、ひいおじいさんに変わって、手合わせだ！',
sig: { name: '竜のひ孫の炎', el: 'fire', anim: 'fire_wave', at: 0.8, after: 3, hit: 1.3, charge: '{a}の体が、竜の姿に変わっていく…！\n大きなつばさが、広がった…！', cast: '{a}が、竜の炎をいっぱいに吐き出した！' },
tune: { hp: 0.5, dmg: 1.2 },
},
];
}






function g13Doors() {
return [
{ work: 'harrypotter', mark: 'r88_harrypotter', bg: 'tower', room: 'stone', jobs: ['wizard_student', 'harry', 'grand_magus'] },
{ work: 'mario', mark: 'r88_mario', bg: 'grass', room: 'wood', jobs: ['plumber', 'mustache', 'mario', 'rosetta'] },
];
}
function g13Rivals() {
return [

{
id: 'hp_draco', work: 'harrypotter', n: 1, name: 'ドラコ', lv: 60, job: 'wizard_student', look: L(0, 'slick', 'blonde', 3, 'fair', 'sharp'),
use: 'r88_hp_hawthorn', reward: ['r88_hp_hawthorn'], words: 'ぼくのほうが上だって、見せてやる！',
same: 'きみも魔法学校の生徒か。決闘だ！',
sig: { name: 'サンザシのつえ・決闘の呪文', anim: 'bolt2', charge: '{a}が、つえを真っ直ぐかまえた…！\n「決闘だ！」', cast: '{a}のつえから、するどい光が次々とんできた！' },
tune: { hp: 1.72, dmg: 1 },
},
{
id: 'hp_twins', work: 'harrypotter', n: 2, name: 'フレッドとジョージ', lv: 62,
members: [
{ name: 'フレッド', job: 'nitoryu', look: L(0, 'short', 'red', 4, 'light', 'smile') },
{ name: 'ジョージ', job: 'major_leaguer', look: L(0, 'short', 'red', 4, 'light', 'brave') },
],
use: 'r88_hp_club', reward: ['r88_hp_club'], words: 'クィディッチの練習相手、たのむぜ！',
sig: { name: '双子のブラッジャー打ち', anim: 'blast2', charge: '{a}が、こん棒を大きくふりかぶった！\n2つの玉が、こっちをねらっている…！', cast: '{a}の打った玉が、2つまとめてとんできた！' },
tune: { hp: 1.22, dmg: 0.8 },
},
{
id: 'hp_snape', work: 'harrypotter', n: 3, name: 'スネイプ', lv: 64, job: 'archmage', look: L(0, 'long', 'black', 3, 'fair', 'sharp'),
use: 'r88_hp_book', reward: ['r88_hp_book'], words: '…授業を始める。よく見ておくことだ。',
sig: { name: '魔法薬の大なべ', el: 'dark', anim: 'dark1', charge: '{a}が、大なべに何かを入れた…！\nあやしいけむりが、ぶくぶく上がっていく…！', cast: '{a}の大なべから、黒いけむりがあふれ出した！' },
tune: { hp: 1.53, dmg: 1 },
},
{
id: 'hp_basilisk', work: 'harrypotter', n: 4, name: '毒の大へび', lv: 80, job: 'monster_master', look: L(0, 'bald', 'green', 2, 'tan', 'sharp'), bg: 'sea_cave',
use: 'r88_hp_gsword', reward: ['r88_hp_gsword'], words: 'シャーッ…………',
same: 'シャーッ！（勇気のある者のにおいがする…）',
sig: { name: '大へびのしっぽ', anim: 'quake', at: 0.8, after: 3, charge: '{a}が、長い体をぐるりとまいた…！\n大きなしっぽが、持ち上がっていく…！', cast: '{a}の大きなしっぽが、勢いよくふり下ろされた！' },
tune: { hp: 1.02, dmg: 1 },
},
{
id: 'hp_voldemort', work: 'harrypotter', n: 5, name: 'ヴォルデモート', lv: 100, job: 'grand_magus', look: L(0, 'bald', 'white', 3, 'fair', 'sharp'), bg: 'castle_top',
use: 'r88_hp_yew', reward: ['r88_hp_yew', 'r88_hp_stone'], words: 'わたしの魔法に、勝てるかな？',
same: 'その目……あの少年と同じ目だ。',
sig: { name: 'イチイのつえの大魔法', el: 'dark', anim: 'dark1', charge: '{a}が、白いつえを高くかかげた…！\n辺りが、すうっと暗くなっていく…！', cast: '{a}のつえから、黒い光の大きな波がおしよせた！' },
tune: { hp: 0.56, dmg: 1 },
},

{
id: 'mr_noko', work: 'mario', n: 1, name: 'ノコノコ', lv: 60, job: 'guardian', look: L(0, 'bald', 'green', 2, 'light', 'round'),
use: 'r88_mr_spiny', reward: ['r88_mr_spiny'], words: 'こうらレースなら、絶対1位だよ！',
sig: { name: 'トゲゾーこうら・大爆発', el: 'blast', anim: 'blast2', charge: '{a}が、とげとげの青いこうらを取り出した！\nこうらが、ぶるぶるふるえている…！', cast: '{a}のトゲゾーこうらが、空からまっすぐおちてきた！' },
tune: { hp: 1.28, dmg: 1 },
},
{
id: 'mr_wario', work: 'mario', n: 2, name: 'ワリオ', lv: 62, job: 'mustache', look: L(0, 'short', 'brown', 5, 'light', 'brave'),
use: 'r88_mr_garlic', reward: ['r88_mr_garlic'], words: 'ガハハ！お宝は、全部いただきだ！',
same: 'お、ひげ仲間か？でも、お宝は渡さないぞ！',
sig: { name: 'ニンニクパワー・体当たり', anim: 'quake', charge: '{a}が、ニンニクをむしゃむしゃ食べた！\n体が、むくむく大きくなっていく…！', cast: '{a}が、ものすごいいきおいで体当たりしてきた！' },
tune: { hp: 1.43, dmg: 1 },
},
{
id: 'mr_kingboo', work: 'mario', n: 3, name: 'キングテレサ', lv: 64, job: 'datenshi', look: L(0, 'bald', 'white', 0, 'fair', 'smile'), bg: 'village_night',
use: 'r88_mr_poltergust', reward: ['r88_mr_poltergust'], words: 'ケケケ…かくれんぼ、しようよ！',
sig: { name: 'おばけの大行進', el: 'dark', anim: 'dark1', charge: '{a}のかんむりが、ぼんやり光った…！\n小さなおばけが、どんどん集まってくる…！', cast: '{a}のおばけたちが、いっせいにとびかかってきた！' },
tune: { hp: 1.39, dmg: 1 },
},
{
id: 'mr_bowser', work: 'mario', n: 4, name: 'クッパ', lv: 66, job: 'enjutsushi', look: L(0, 'wild', 'red', 4, 'tan', 'brave'), bg: 'castle_fire',
use: 'r88_mr_bshell', reward: ['r88_mr_bshell'], words: 'ガハハ！このクッパさまに勝てるかな？',
sig: { name: 'クッパの火の息', el: 'fire', anim: 'fire3', charge: '{a}が、大きくいきを吸い込んだ！\n口のおくが、真っ赤に光っている…！', cast: '{a}の口から、ごうごうと火が吹き出した！' },
tune: { hp: 1.2, dmg: 1 },
},
{
id: 'mr_gbowser', work: 'mario', n: 5, name: '星の世界のクッパ', lv: 100, job: 'maou', look: L(0, 'wild', 'orange', 4, 'tan', 'brave'), bg: 'hoshimichi',
use: 'r88_mr_grand', reward: ['r88_mr_grand'], words: '今度こそ、星の世界はワガハイのものだ！',
same: 'またおまえか、ひげの配管工め！',
sig: { name: 'ギガクッパの大じしん', anim: 'quake', charge: '{a}が、星を飲み込んで大きくなっていく…！\n足元が、ぐらぐらゆれ始めた…！', cast: '{a}が、大きな足で星の地面をふみならした！' },
tune: { hp: 0.52, dmg: 1 },
},
];
}








const JST_MS = 9 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;
export const WEEKDAY_NAMES = ['日', '月', '火', '水', '木', '金', '土'];

export const weekdayOf = (now = Date.now()) => ((Math.floor((Number(now) + JST_MS) / DAY_MS) + 4) % 7 + 7) % 7;

export const rivalToday = (rv, now = Date.now()) => !rv || rv.day === undefined || rv.day === weekdayOf(now);

export const dailyRivalOf = (work, group, now = Date.now()) => RIVALS.find((r) => r.work === work && r.daily === group && rivalToday(r, now)) || null;

function prevWon(c, rv) {
const groups = new Map();
for (const r of rivalsOf(rv.work)) {
if (r.n >= rv.n || (rv.daily && r.daily === rv.daily)) continue;
const k = r.daily ? `daily:${r.daily}` : r.id;
groups.set(k, [...(groups.get(k) || []), r]);
}
return [...groups.values()].every((g) => g.some((r) => rivalWon(c, r.id)));
}

function g16Doors() {
return [
{ work: 'pokemon', mark: 'r88_pokemon', bg: 'arena', room: 'stone', jobs: ['poke_master', 'monster_master', 'tamer'], daily: { group: 'gym', label: 'ジムリーダー', set: 'gym_badge' } },
];
}
function g16Rivals() {

const gym = (n, day, id, name, lv, job, look, badge, sig, extra = {}) => ({
id, work: 'pokemon', n, daily: 'gym', day, name, lv, job, look, use: badge, reward: [badge], sig, ...extra,
});
return [
{
id: 'pk_rocket', work: 'pokemon', n: 1, name: 'ムサシとコジロウ', lv: 60, bg: 'village_night',
members: [
{ name: 'ムサシ', job: 'kaito', look: L(1, 'long', 'red', 7, 'fair', 'smile') },
{ name: 'コジロウ', job: 'tamer', look: L(0, 'short', 'blue', 7, 'fair', 'smile') },
],
use: 'r88_pk_uniform', reward: ['r88_pk_uniform', 'r88_pk_koban'], words: 'なんだかんだと聞かれたら、答えてあげるが世のなさけ！',
sig: { name: '悪い団の大作戦', anim: 'blast2', charge: '{a}が、大きなメカのスイッチに手をかけた！\n「今日こそ、うまくいくはず！」…！', cast: '{a}のメカが、どかーんと大爆発した！' },
tune: { hp: 1.17, dmg: 1 },
},
gym(2, 1, 'pk_takeshi', 'タケシ', 62, 'guardian', L(0, 'spiky', 'brown', 3, 'tan', 'calm'), 'r88_pk_b_gray',
{ name: 'いわなだれ', anim: 'quake', charge: '{a}が、大きな岩をいくつも持ち上げた！\nごろごろと、地面がゆれ始めた…！', cast: '{a}の岩が、なだれのようにおしよせた！' },
{ tune: { hp: 1.34, dmg: 1 }, bg: 'cave', words: 'かたい石のような、我慢強さで行くぞ！' }),
gym(3, 2, 'pk_kasumi', 'カスミ', 64, 'snow_queen', L(1, 'pony', 'orange', 1, 'fair', 'smile'), 'r88_pk_b_blue',
{ name: 'ハイドロポンプ', el: 'ice', anim: 'blizzard', charge: '{a}の周りに、水のうずが集まっていく！\n水しぶきが、どんどん高く上がる…！', cast: '{a}から、ものすごい水が勢いよくはなたれた！' },
{ tune: { hp: 1.12, dmg: 1 }, bg: 'sea', words: 'おてんば人魚の、水の力を見せてあげる！' }),
gym(4, 3, 'pk_matis', 'マチス', 66, 'summoner', L(0, 'buzz', 'blonde', 2, 'tan', 'brave'), 'r88_pk_b_orange',
{ name: '10まんボルト', el: 'bolt', anim: 'r88_raikou', charge: '{a}の周りで、ばちばちと電気が走り始めた！\n空気が、ぴりぴりしてきた…！', cast: '{a}から、ものすごい電気がほとばしった！' },
{ tune: { hp: 1.3, dmg: 1 }, bg: 'tower', words: 'ヘイ、キッド！しびれる勝負をしようぜ！' }),
gym(5, 4, 'pk_erika', 'エリカ', 68, 'hanakappa', L(1, 'bob', 'black', 2, 'fair', 'calm'), 'r88_pk_b_rainbow',
{ name: 'はなびらのまい', anim: 'r88_hanabi', charge: '{a}の周りで、花びらがくるくるまい始めた…！\nあまいかおりが、ただよってくる…！', cast: '{a}の花びらが、うずを巻いておそいかかった！' },
{ tune: { hp: 1.99, dmg: 1 }, bg: 'forest', words: 'お花のように、優しく、でも負けませんわ。' }),
gym(6, 5, 'pk_kyou', 'キョウ', 70, 'ninja', L(0, 'long', 'purple', 6, 'light', 'sharp'), 'r88_pk_b_pink',
{ name: 'どくどくのきり', anim: 'dark1', charge: '{a}が、すっと姿を消した…！\nむらさきのきりが、ただよい始めた…！', cast: '{a}のどくのきりが、辺りいっぱいに広がった！' },
{ tune: { hp: 2.03, dmg: 1 }, bg: 'swamp', words: 'しのびの技、見切れるかな？' }),
gym(7, 6, 'pk_natsume', 'ナツメ', 72, 'psychicer', L(1, 'long', 'black', 3, 'fair', 'calm'), 'r88_pk_b_gold',
{ name: 'サイコキネシス', anim: 'debuff', charge: '{a}の目が、不思議な光をおびた…！\n周りの物が、ふわりと浮き上がる…！', cast: '{a}の不思議な力が、みんなを持ち上げてゆさぶった！' },
{ tune: { hp: 1.65, dmg: 1 }, bg: 'palace_night', words: 'あなたが来ることは、分かっていたわ。' }),
gym(8, 0, 'pk_katsura', 'カツラ', 74, 'enjutsushi', L(0, 'bald', 'white', 0, 'light', 'smile'), 'r88_pk_b_crimson',
{ name: 'だいもんじ', el: 'fire', anim: 'fire3', charge: '{a}が、大きくむねをはった！\n「クイズ！炎に強いのは？」…！', cast: '{a}から、大の字の大きなほのおが放たれた！' },
{ tune: { hp: 1.48, dmg: 1 }, bg: 'volcano', words: 'うおーっす！燃えるクイズと勝負だ！' }),
{
id: 'pk_sakaki', work: 'pokemon', n: 9, name: 'サカキ', lv: 80, job: 'god_hand', look: L(0, 'slick', 'black', 0, 'light', 'sharp'), bg: 'cave',
use: 'r88_pk_inochi', reward: ['r88_pk_b_green', 'r88_pk_inochi'], words: 'ここまで来たか。わたしの力を見せてやろう。',
sig: { name: 'じしん', anim: 'quake', charge: '{a}が、ゆっくりと地面に手をついた…！\n地の底から、ごごご…と音がする…！', cast: '{a}の力で、大地が大きくゆれた！' },
tune: { hp: 0.81, dmg: 1 },
},
{
id: 'pk_shigeru', work: 'pokemon', n: 10, name: 'シゲル', lv: 90, job: 'monster_master', look: L(0, 'spiky', 'brown', 6, 'fair', 'smile'), bg: 'grass',
use: 'r88_pk_zukan', reward: ['r88_pk_zukan', 'r88_pk_tsume'], words: 'よう！おまえなんかに、負けるもんか！',
sig: { name: 'ハイドロカノン', el: 'ice', anim: 'blizzard', at: 0.8, after: 3, charge: '{a}が、ポケモンに大声で合図をした！\n水の大きなかたまりが、ふくらんでいく…！', cast: '{a}のポケモンから、大きな水の塊が放たれた！' },
tune: { hp: 1.26, dmg: 1 },
},
{
id: 'pk_wataru', work: 'pokemon', n: 11, name: 'チャンピオン・ワタル', lv: 100, job: 'dragon_knight', look: L(0, 'spiky', 'red', 0, 'fair', 'brave'),

needSet: { set: 'gym_badge', n: 8, text: 'ジムバッジを8つそろえると、ちょうせんできる' },
use: 'r88_pk_masterball', reward: ['r88_pk_masterball'], words: 'ドラゴン使いのワタル、全力で相手をしよう！',
sig: { name: 'はかいこうせん', el: 'fire', anim: 'fire_wave', charge: '{a}のドラゴンが、大きく口を開けた！\n口の奥に、まぶしい光がたまっていく…！', cast: '{a}のドラゴンから、太い光のすじが放たれた！' },
tune: { hp: 0.63, dmg: 1 },
},
];
}






function g19Doors() {
return [
{ work: 'spyfamily', mark: 'r88_spyfamily', bg: 'village_night', room: 'wood', jobs: ['spy', 'assassin'] },
{ work: 'original', mark: 'r88_original', bg: 'rift_moon', room: 'stone', jobs: ['chuuni', 'datenshi', 'kenshin', 'kishou', 'otenki_caster', 'tenkou_tsukai', 'weather_god'] },
];
}
function g19Rivals() {
return [

{
id: 'sf_franky', work: 'spyfamily', n: 1, name: 'フランキー', lv: 60, job: 'guardian', look: L(0, 'wild', 'brown', 6, 'light', 'smile'),
use: 'r88_sf_exo', reward: ['r88_sf_exo'], words: '見ろ！おれさまの発明、超人外こっかくだ！',
sig: { name: '超人外こっかくパンチ', anim: 'blast2', charge: '{a}のきかいが、ガタガタふるえ始めた！\n「出力さいだい！…あれ？けむりが…」', cast: '{a}のきかいが、どかーんとこわれて、ばく風がおそいかかった！' },
tune: { hp: 1.28, dmg: 1 },
},
{
id: 'sf_yuri', work: 'spyfamily', n: 2, name: 'ユーリ', lv: 64, job: 'magic_swordsman', look: L(0, 'short', 'black', 0, 'fair', 'sharp'), bg: 'palace_night',
use: 'r88_sf_cap', reward: ['r88_sf_cap'], words: '姉さんに近づく者は、ぼくが調べる！',
sig: { name: '秘密けいさつの取り調べ', anim: 'slash_fast', charge: '{a}が、ぼうしをぐっとかぶり直した！\n「姉さんのために…！」', cast: '{a}の、すばやいれんぞくこうげき！' },
tune: { hp: 1.34, dmg: 1 },
},
{
id: 'sf_fiona', work: 'spyfamily', n: 3, name: 'フィオナ〈よとばり〉', lv: 70, job: 'major_leaguer', look: L(1, 'long', 'silver', 0, 'fair', 'calm'), bg: 'arena',
use: 'r88_sf_racket', reward: ['r88_sf_racket'], words: '……先輩のとなりは、わたしの場所です。',
sig: { name: 'ものすごいサーブ', anim: 'blast2', charge: '{a}が、テニスのボールを高くなげ上げた…！\nラケットを、大きくふりかぶる…！', cast: '{a}のサーブが、ものすごい速さでとんできた！' },
tune: { hp: 1.56, dmg: 1 },
},
{
id: 'sf_twilight', work: 'spyfamily', n: 4, name: '〈たそがれ〉', lv: 90, job: 'kaito_kid', look: L(0, 'short', 'blonde', 0, 'fair', 'calm'),
use: 'r88_sf_mask', reward: ['r88_sf_mask'], words: 'これも、世界の平和のためだ。',
same: 'ほう、同じスパイの道か。手加減はしない。',
sig: { name: '変装からのふいうち', anim: 'slash_multi', at: 0.8, after: 3, charge: '{a}の姿が、ふっと消えた…！\nどこかで、マスクをかぶり直す音がする…！', cast: 'べつの人に変装した{a}が、後ろからおそいかかった！' },
tune: { hp: 0.9, dmg: 1 },
},
{
id: 'sf_thorn', work: 'spyfamily', n: 5, name: '〈茨姫〉', lv: 100, job: 'ninja', look: L(1, 'long', 'black', 0, 'fair', 'calm'), bg: 'palace_night',
use: 'r88_sf_stiletto', reward: ['r88_sf_stiletto'], words: 'あの…お相手を、つとめさせていただきます。',
sig: { name: '金のはなびらのまい・茨', anim: 'r88_ibara', at: 0.8, after: 3, charge: '{a}が、2本の金色のスティレットをさか手に構えた…！\n周りの空気が、しんと静まる…！', cast: '{a}のスティレットが、はなびらのようにまいおどった！' },
tune: { hp: 1.06, dmg: 1 },
},

{
id: 'or_chuuni', work: 'original', n: 1, name: '中二病のかげ', lv: 60, job: 'chuuni', look: L(0, 'spiky', 'black', 6, 'fair', 'sharp'), bg: 'village_night',
use: 'r88_or_maken', reward: ['r88_or_maken'], words: 'われこそは、漆黒の闇の王…！（と、自分で言う）',
sig: { name: '漆黒の魔剣・ファイナルやみ', el: 'dark', anim: 'chuuni_flame', charge: '{a}「くっ…右手がうずく…！みんな、離れていろ…！」\n黒い気が、ぐるぐるうずまく…！', cast: '{a}「くらえ、漆黒の魔剣・ファイナルやみ！」' },
tune: { hp: 1.56, dmg: 1 },
},
{
id: 'or_datenshi', work: 'original', n: 2, name: '落ちた天使のかげ', lv: 80, job: 'datenshi', look: L(1, 'long', 'purple', 6, 'fair', 'calm'),
use: 'r88_or_keiyaku', reward: ['r88_or_keiyaku'], words: '天から落ちたこの身…あなたに分かるかしら。',
sig: { name: '禁断の契約・黒い光', el: 'dark', anim: 'dark_wings', charge: '{a}が、古い紙をかかげた…！\n背中に、黒いつばさが広がっていく…！', cast: '{a}の黒い光が、空からふりそそいだ！' },
tune: { hp: 0.97, dmg: 1 },
},
{
id: 'or_soranokami', work: 'original', n: 3, name: '空の神', lv: 100, job: 'tenkou_tsukai', look: L(0, 'long', 'white', 1, 'fair', 'calm'), bg: 'kumoi',
use: 'r88_or_kumo', reward: ['r88_or_kumo'], words: '晴れも雨も、わが心一つ。',
same: 'ほう、空をよむ者か。ならば、空の大きさを見せよう。',
sig: { name: '空のいかずち', el: 'bolt', anim: 'r88_zeus', charge: '{a}が、雲の衣を広げた！\n空が、みるみるくらくなっていく…！', cast: '{a}の空から、大きないかずちが落ちてきた！' },
tune: { hp: 0.7, dmg: 1 },
},
{
id: 'or_kenshin', work: 'original', n: 4, name: '光と闇の剣神のかげ', lv: 100, job: 'paladin', look: L(0, 'long', 'white', 0, 'fair', 'sharp'), bg: 'hoshimichi',
use: 'r88_or_white', reward: ['r88_or_white', 'r88_or_black'], words: '光だけでも、闇だけでもない。来い。',
sig: { name: '夜明けとたそがれの十字', anim: 'r88_kouan', at: 0.8, after: 3, hit: 1.3, charge: '{a}が、白い剣と黒い剣を十字に重ねた…！\n光と闇が、一つにまざっていく…！', cast: '{a}の2本の剣が、光と闇の十字を描いた！' },
tune: { hp: 0.74, dmg: 1 },
},
];
}







function g18Doors() {
return [
{
work: 'hanakappa', works: ['hanakappa', 'oshiri'], name: 'はなかっぱ・おしりたんてい', mark: 'r88_kids', bg: 'grass', room: 'wood',
jobs: ['kappa', 'hanakappa', 'kinniku_kappa', 'kappa_king', 'shonen_tantei', 'oshiri_tantei'],
},
{
work: 'abarenbo', works: ['abarenbo', 'class3b'], name: '暴れん坊将軍・3年B組', mark: 'r88_jidai', bg: 'plains_east', room: 'wood',
jobs: ['shogun', 'abarenbo_shogun', 'sword_saint', 'homeroom_3b', 'cosmic_okan'],
},
];
}
function g18Rivals() {
const CHO = L(0, 'slick', 'black', 0, 'fair', 'sharp');
const GARI = L(0, 'buzz', 'black', 6, 'light', 'smile');
const KU = L(0, 'short', 'black', 7, 'fair', 'smile');
return [

{
id: 'hk_garizo', work: 'hanakappa', n: 1, name: 'がりぞー', lv: 60, job: 'ninja', look: GARI, bg: 'forest',
use: 'r88_hk_megane', reward: ['r88_hk_megane'], words: 'ちょう兵衛さまのために、がんばるぞー！',
sig: { name: 'ガリガリだっしゅ', anim: 'slash_fast', charge: '{a}が、メガネをくいっと上げた！\nその場の足踏みが、どんどん速くなる…！', cast: '{a}が、ものすごい速さでつっこんできた！' },
tune: { hp: 1.63, dmg: 1 },
},
{
id: 'hk_chobee', work: 'hanakappa', n: 2, name: '黒羽屋ちょう兵衛', lv: 64, job: 'datenshi', look: CHO, bg: 'forest',
use: 'r88_hk_ougi', reward: ['r88_hk_ougi'], words: 'わかランの花は、わしがいただく！',
sig: { name: '黒い羽根のつむじ風', el: 'dark', anim: 'dark1', charge: '{a}が、黒い羽根のおうぎを大きく広げた！\n黒い羽根が、くるくるまい始めた…！', cast: '{a}のおうぎから、黒い羽根のつむじ風がふきあれた！' },
tune: { hp: 1.39, dmg: 1 },
},
{
id: 'os_kaitou', work: 'hanakappa', n: 3, name: '怪盗U', lv: 80, job: 'kaito', look: KU, bg: 'village_night',
use: 'r88_os_hensou', reward: ['r88_os_hensou'], words: 'こんばんは。今夜のお宝は、いただきますよ。',
same: 'おや、名探偵のお仲間ですか。では、なぞときで勝負です。',
sig: { name: '変装の早変わり', anim: 'slash_multi', charge: '{a}が、マントでさっと体を隠した！\nだれかに化けて、すぐそばまで近づいてくる…！', cast: '{a}の早変わりから、一斉におそいかかった！' },
tune: { hp: 1.04, dmg: 1 },
},
{
id: 'hk_wakaran', work: 'hanakappa', n: 4, name: 'ちょう兵衛とがりぞー', lv: 90, bg: 'forest',
members: [
{ name: '黒羽屋ちょう兵衛', job: 'datenshi', look: CHO },
{ name: 'がりぞー', job: 'ninja', look: GARI },
],
use: 'r88_hk_wakaran', reward: ['r88_hk_wakaran'], words: 'わかランの花を、手に入れたぞ！返してほしくば、勝ってみよ！',
sig: { name: 'わかランの大つむじ風', el: 'wind', anim: 'wind2', charge: '{a}が、わかランの花を高くかかげた！\n花びらと黒い羽根が、うずを巻いていく…！', cast: '{a}の大つむじ風が、みんなを巻き込んだ！' },
tune: { hp: 1.03, dmg: 1 },
},
{
id: 'os_kaitou_moon', work: 'hanakappa', n: 5, name: '満月の怪盗U', lv: 100, job: 'triple_face', look: KU, bg: 'tower_top',
use: 'r88_os_michishirube', reward: ['r88_os_michishirube'], words: '満月の夜は、わたしの時間です。さあ、ショーの始まり！',
same: 'おや、名探偵のお仲間ですか。では、なぞときで勝負です。',
sig: { at: 0.8, after: 3, name: '風のみちしるべ・大せんぷう', el: 'wind', anim: 'r88_fujin', charge: '{a}が、青く光る石を満月にかざした！\n空飛ぶ島の風が、ごうごうと集まっていく…！', cast: '{a}の回りから、大きな風がふきあれた！' },
tune: { hp: 0.39, dmg: 1 },
},

{
id: 'ab_daikan', work: 'abarenbo', n: 1, name: '悪代官と用心棒', lv: 60, bg: 'village_night',
members: [
{ name: '悪代官', job: 'shacho', look: L(0, 'bald', 'black', 3, 'light', 'sharp') },
{ name: '用心棒', job: 'samurai', look: L(0, 'long', 'black', 0, 'tan', 'sharp') },
],
use: 'r88_ab_shinobi', reward: ['r88_ab_shinobi'], words: 'ふっふっふ。この町は、わしらのものじゃ！',
sig: { name: '用心棒の大立ち回り', anim: 'slash_heavy', charge: '{a}が「先生、お願いしますぞ！」と声をかけた！\n用心棒が、ゆっくりと刀をぬいた…！', cast: '{a}の合図で、用心棒の刀が大きくふりぬかれた！' },
tune: { hp: 1.07, dmg: 1 },
},
{
id: 'cb_kinpachi', work: 'abarenbo', n: 2, name: '金八先生', lv: 64, job: 'homeroom_3b', look: L(0, 'long', 'black', 2, 'light', 'calm'), bg: 'grass',
use: 'r88_3b_album', reward: ['r88_3b_album'], words: '人という字は、人と人とが支え合っているんです。',
same: 'おや、同じ先生の道を行く人ですか。一緒に学びましょう。',
sig: { at: 0.8, after: 3, name: '愛のじゅぎょう', anim: 'warcry', charge: '{a}が、黒板に大きな字を書き始めた…！\n「みなさん、よーく聞いてください」…！', cast: '{a}の愛のじゅぎょうが、みんなの心にずしんとひびいた！' },
tune: { hp: 0.78, dmg: 1 },
},
{
id: 'ab_oyadama', work: 'abarenbo', n: 3, name: '悪代官の親玉', lv: 70, job: 'sword_master', look: L(0, 'slick', 'white', 3, 'light', 'sharp'), bg: 'palace_night',
use: 'r88_ab_ougi', reward: ['r88_ab_ougi'], words: 'えーい、であえ、であえ！',
sig: { at: 0.8, after: 3, name: '親玉の大号令', anim: 'slash_multi', charge: '{a}が、大きな声で家来をよび集めた！\n「であえ、であえーっ！」…！', cast: '{a}の家来たちが、一斉におそいかかった！' },
tune: { hp: 0.87, dmg: 1 },
},
{
id: 'ab_uesama', work: 'abarenbo', n: 4, name: '上様', lv: 80, job: 'abarenbo_shogun', look: L(0, 'slick', 'black', 4, 'light', 'brave'), bg: 'sea',
use: 'r88_ab_meito', reward: ['r88_ab_meito'], words: '余の顔を、見忘れたか！',
same: 'ほう、同じ上様の道を行く者か。ならば、手加減はせぬぞ。',
sig: { name: '成敗のみねうち', anim: 'slash_heavy', charge: '{a}が、刀をくるりと返した！\n「みねうちじゃ、安心いたせ」…！', cast: '{a}のみねうちが、次々と決まった！' },
tune: { hp: 0.39, dmg: 1 },
},
];
}




function g17Doors() {
return [
{ work: 'frieren', mark: 'r88_frieren', bg: 'plains_east', room: 'forest', jobs: ['sennen_mage'] },
{ work: 'saiki', mark: 'r88_saiki', bg: 'grass', room: 'school', jobs: ['saiki'] },
];
}
function g17Rivals() {
return [

{
id: 'fr_mimic', work: 'frieren', n: 1, name: 'ミミック', lv: 60, job: 'guardian', look: L(0, 'bald', 'darkbrown', 3, 'tan', 'smile'), bg: 'cave',
use: 'r88_fr_chest', reward: ['r88_fr_chest'], words: 'パカッ！…ただの宝箱だよ？ほんとだよ？',
sig: { name: '宝箱のパクッとかみつき', anim: 'slash_heavy', charge: '{a}のふたが、そ〜っと開き始めた…！\n中から、キラキラした光が見える…！', cast: '{a}が、パクッ！と大きくかみついてきた！' },
tune: { hp: 1.3, dmg: 1 },
},
{
id: 'fr_aura', work: 'frieren', n: 2, name: 'アウラ', lv: 80, job: 'monster_master', look: L(1, 'braid', 'pink', 6, 'fair', 'smile'), bg: 'grass',
use: 'r88_fr_tenbin', reward: ['r88_fr_tenbin'], words: 'わたしの天秤に、魔力を乗せてごらんなさい。',
same: 'あら、千年の魔法使い？…天秤に乗せるのは、やめておこうかしら。',
sig: { name: '天秤の大きなかたむき', el: 'dark', anim: 'r88_tenbin', charge: '{a}が、金の天秤を高くかかげた！\n天秤が、ゆっくりとかたむいていく…！', cast: '{a}の天秤が、ガクンと大きくかたむいた！' },
tune: { hp: 1.05, dmg: 1 },
},
{
id: 'fr_macht', work: 'frieren', n: 3, name: 'マハト', lv: 90, job: 'archmage', look: L(0, 'long', 'blonde', 0, 'light', 'calm'), bg: 'desert',
use: 'r88_fr_sekirin', reward: ['r88_fr_sekirin'], words: '人の心を知りたいのです。少し、つき合ってください。',
sig: { name: '石の輪の大きな魔法', el: 'dark', anim: 'dark1', at: 0.8, after: 3, hit: 1.3, charge: '{a}の石の輪が、にぶく光り始めた…！\n辺りの空気が、ずしりと重くなる…！', cast: '{a}の大きな魔法が、みんなにおしよせた！' },
tune: { hp: 1.32, dmg: 1 },
},
{
id: 'fr_copy', work: 'frieren', n: 4, name: 'フリーレンのふくせい体', lv: 100, job: 'sennen_mage', look: L(1, 'twin', 'silver', 7, 'fair', 'calm'), bg: 'temple3',
use: 'r88_fr_staff', reward: ['r88_fr_staff'], words: '水鏡の魔物が作った写しだよ。手加減は、しないよ。',
same: '千年の魔法使いが2人…。どっちが本物か、確かめよう。',
sig: { name: '千年の魔法の一斉うち', anim: 'r66a_beam', charge: '{a}が、つえを静かに構えた…！\n周りに、光の玉がいくつもうかんでいく…！', cast: '{a}の光の魔法が、雨のように降り注いだ！' },
tune: { hp: 0.6, dmg: 1 },
},

{
id: 'sk_kaido', work: 'saiki', n: 1, name: 'かいどう', lv: 60, job: 'datenshi', look: L(0, 'short', 'black', 0, 'light', 'sharp'), bg: 'village_night',
use: 'r88_sk_houtai', reward: ['r88_sk_houtai'], words: 'われこそは「漆黒の翼」！右手がうずく…！',
sig: { name: '漆黒の翼・右手の封印', el: 'dark', anim: 'dark1', charge: '{a}が、右手の包帯をおさえた！\n「くっ…右手の力が、暴れだす…！」', cast: '{a}「ダークネス・フレイム！」\n…右手から、それっぽい光が出た！' },
tune: { hp: 1.25, dmg: 1 },
},
{
id: 'sk_haido', work: 'saiki', n: 2, name: 'はいろ', lv: 62, job: 'god_hand', look: L(0, 'short', 'brown', 1, 'tan', 'brave'), bg: 'arena',
use: 'r88_sk_hachimaki', reward: ['r88_sk_hachimaki'], words: 'みんなで、全力でがんばろう！うおおお！',
sig: { name: '熱血の全力ダッシュ', anim: 'slash_heavy', charge: '{a}が、はちまきをぎゅっとしめ直した！\n「うおおお！燃えてきたぁぁ！」', cast: '{a}が、全力ダッシュでつっこんできた！' },
tune: { hp: 1.19, dmg: 1 },
},
{
id: 'sk_teruhashi', work: 'saiki', n: 3, name: '照橋', lv: 64, job: 'star_diva', look: L(1, 'long', 'tea', 6, 'fair', 'smile'), bg: 'grass',
use: 'r88_sk_aura', reward: ['r88_sk_aura'], words: 'あら？わたしを見ても、「おっふ」しないの？',
sig: { name: 'かんぺきなほほえみ', el: 'light', anim: 'r88_hikari', charge: '{a}が、にっこりほほえんだ…！\n周りが、きらきらとかがやき始めた…！', cast: '{a}のほほえみ！\nみんな思わず「おっふ」…！' },
tune: { hp: 1.27, dmg: 1 },
},
{
id: 'sk_kusuke', work: 'saiki', n: 4, name: '兄の空助', lv: 100, job: 'psychicer', look: L(0, 'short', 'black', 3, 'fair', 'smile'), bg: 'tower_top',
use: 'r88_sk_seigyo', reward: ['r88_sk_seigyo'], words: 'やあ、くすお。ぼくの発明で、今度こそ勝つよ。',
same: 'くすおと同じ力の持ち主か。ますます、比べてみたいね。',
sig: { name: '天才の大発明ロボ', anim: 'blast2', charge: '{a}が、ポケットから赤いボタンを取り出した！\n地面がゆれて、何かが近づいてくる…！', cast: '{a}「スイッチ、オン！」\n大きなロボが、みんなをなぎはらった！' },
tune: { hp: 0.87, dmg: 1 },
},
];
}
