









import {
C7I, ARRIVE7I, CF7, KAI4, SHADOW7, WIN7I, DRAGON7I, LETTER7I, LETTER7I_CASTLE, SPIRIT_LETTER, C7I_SNOW, PRESENT_SNOW, CASTLE_DOOR, WITCH_POS, c7icMapId,
} from '../maps/c7i-flags.js?v=920969a41edb';
import { C7S } from '../maps/c7s-flags.js?v=920969a41edb';
import { C7I_POS } from '../maps/c7i-snow.js?v=920969a41edb';
import { C7IC_POS } from '../maps/c7i-castle.js?v=920969a41edb';
import { MAPS } from '../maps/index.js?v=920969a41edb';
import { FIXED_ENCOUNTERS } from './encounters.js?v=920969a41edb';
import { MONSTERS } from './monsters.js?v=920969a41edb';
import { SHOPS } from './shops.js?v=920969a41edb';
import { SHOPS_C7I } from './shops-c7i.js?v=920969a41edb';
import { GLASS_TEXT } from '../world/time-glass.js?v=920969a41edb';
import { applyC7iSide } from './sidequests-c7i.js?v=920969a41edb';
import { innSteps } from './inn.js?v=920969a41edb';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);

export const VILLAIN7I = '茨の魔女マレフィナ';

export const SHADOW_NAME = 'カイの影';
export const DRAGON_NAME = '氷の竜シラネ';

export const monOf7i = (id) => (MONSTERS[id] ? id : FIXED_ENCOUNTERS[id]?.group?.[0]?.[0] || id);


export const CH7I_STEPS = [C7I.snow, C7I.frost, C7I.witch, C7I.icecastle, C7I.clear];


GLASS_TEXT.c7iwait = '時の砂時計をかざした…\n砂の中から、しんしんと、雪のふる音が聞こえる…。\n（でも、まだ時を越える力が足りないようだ）';


for (const [id, shop] of Object.entries(SHOPS_C7I)) if (!SHOPS[id]) SHOPS[id] = shop;


export const C7I_OBJ = {
snow: 'シロガネ地方へ行って、竜守りの村の外で時の砂時計を使ってみよう。千年前のシロガネ地方へ行ける',
arrive: '千年前のシロガネ地方。今の竜守りの村の場所にある、小さな里へ行ってみよう',
frost: '里の北の「氷の竜の城」へ（今の竜の試練の神殿の場所）。城の前に、茨の魔女がいるらしい',
witch: '茨がほどけた！一人で走っていったカイを追いかけて、氷の竜の城の中へ',
icecastle: '1階。千年前は、南の泉の水が渡れない。時の砂時計で今にもどれば、凍っているかも',
cf2: '2階。つるつるの氷の上は、ぶつかるまで止まれない。氷の塊で止まりながら、北のかべのすきまへ',
cf3: '3階。千年前は竜の氷、今は泉の氷だけがすべれる。すべって着いた島で、時代を変えよう',
cf4: '4階の休み所。泉で休んで、記録しよう。だれかがかくれているようだ…',
cf5: '5階。竜のとびらの先は、千年前はあつい氷のかべ。今のとびらは、竜の本当の名前をよばないと開かない。4階の雪の精に聞いてみよう',
spirit: '5階の竜のとびらの横の氷の箱に、千年前で、雪の精の手紙を入れよう',
l4bury: '今の時代で、5階の氷の箱を開けてみよう（千年前の手紙が、残っているはず）',
l4found: '竜のとびらが開いた！今の時代のとびらを通って東の部屋へ。上への階段は千年前で',
cf6: '6階。氷の塊は、千年前はその手前で、今はとけた水たまりの上で止まる。止まった所で時代を変えて、北のすきまへ',
cf7: '7階。つららは、代わりばんこに落ちてくる。間のゆかで待って、すきに進もう。奥に休み所がある',
rest7: '7階の休み所で、準備を整えよう。階段の上で、カイが待っている…',
cf8: '竜の玉座の間に、カイがいる…（準備を整えてから進もう）',
win: '氷の竜シラネに話しかけよう（白雪の里の里長に話しても、続きが見られる）',
dragon: '白雪の里の里長ハクロウに、話しかけよう',

clear: '第7章クリア！今のほしみの丘のトキネに会いに行こう（第8章「千年の約束」の始まり…）',
};


export const CH7I_STORY_SCRIPTS = ['c7i_arrive', 'c7i_frost_arrive', 'c7i_witch_event', 'c7i_boss_event', 'c7i_cboss_after', 'c7i_cf1', 'c7i_cf4', 'c7i_c7_shadow', 'c7i_c5_box_now', 'c7i_c5_box_past', 'c7i_c5_door'];


function tokineSnow() {
return [
...S('トキネ', '{name}、おかえりなさい。\nカイのこと、本当にありがとう。'),
...S('トキネ', 'リオンの仲間が、4人そろったわ。', '…なのに、時の砂時計が、また鳴っているの。\n今度は北。シロガネ地方のほうから…しんしんと、雪のふる音がする。'),
...S('トキネ', 'それにね…オリハさんの星読み、覚えてる？', '「一つの紋章が、ひとりぼっちの星になる」。\n…あの星が、北の空で、だんだん強く光り始めているの。'),
...S('トキネ', 'シロガネ地方へ行ったら、竜守りの村の外で、砂時計を使ってみて。', '…なんだか、むねがざわざわするの。'),
['sfx', 'sparkle'],
['flag', C7I.snow], ['sync'],
['objective', C7I_OBJ.snow],
...N('（シロガネ地方の、竜守りの村の外で時の砂時計を使うと、千年前のシロガネ地方へ行ける。今の時代へは、また砂時計でもどれる）'),
];
}


const arriveSteps = () => [
['chapter', '第7章　第3幕', 'ひとりぼっちの星'],
...N('しんしん…と、雪がふっている。', '千年前のシロガネ地方も、白い雪におおわれていた。'),
...N('でも、風が、今よりずっと冷たい…。\n北の山のふもとで、氷でできた白い城が、きらりと光った。'),
...S('トキネの声', '（今の竜守りの村の場所に、小さな里があるみたい。\nまずは、行ってみましょう）'),
['flag', ARRIVE7I], ['sync'],
['objective', C7I_OBJ.arrive],
];


function frostSteps() {
return [['call', async (run) => {
const s = run.init;
const [px, py] = [s.x, s.y];
const P = C7I_POS.villageIn;
const [hx, hy] = [P.x + 0.5, P.y + 0.5];
await run.runSteps([
['bgm', null],
...N('雪にうもれた、小さな里だ…。', '家のえんとつから、白いけむりが、細くのぼっている。'),
['actor', 'kai_e', { sprite: 'kai', x: px + 1.4, y: py + 0.3, dir: 'left' }],
...S('カイ', '{name}！おーい！'),
...S('カイ', 'へへっ、おいらも来ちゃった！\nトキネにたのんで、砂時計の光に乗せてもらったんだ。', 'うわあ、さむーい！\nおいらの島とは、大ちがいだ！'),
['fade', 'out'],
['remove', 'kai_e'],
['teleport', C7I_SNOW, hx, hy, 'up'],
['actor', 'kai_e', { sprite: 'kai', x: hx + 1.2, y: hy + 0.2, dir: 'up' }],
['actor', 'elder_e', { sprite: 'dragon_elder', x: hx, y: hy - 1.3, dir: 'down' }],
['fade', 'in'],
['bgm', 'snowtown'],
...S('里長ハクロウ', 'おお…手に、光る紋章…。\n旅の方々、よう来なすった。', 'わしは、この白雪の里の里長、ハクロウじゃ。'),
...S('里長ハクロウ', 'この里は、北の「氷の竜の城」にすむ、氷の竜シラネさまと、共に暮らしてきた。', 'シラネさまは、こごえる北風から、里を守ってくださる、優しい竜なのじゃ。'),
...S('里長ハクロウ', 'ところが、三日前…黒い「茨の魔女」が現れて、城を、茨で包んでしもうた。', 'それから、シラネさまは、ねむったまま、目をさまさん…。'),
...S('里長ハクロウ', 'シラネさまがねむっておると、里には、毎晩、吹雪がおそってくる。\n…このままでは、里は、雪にうもれてしまう。'),
['face', 'kai_e', 'left'],
...S('カイ', '茨の魔女…！\nよーし、おいらたちに、任せてよ！'),
...S('里長ハクロウ', 'なんと、たのもしい。\n…じゃが、気をつけなされ。魔女は、城の前の広場に、いすわっておる。'),
['remove', 'elder_e'],
['face', 'kai_e', 'down'],
...S('カイ', '…なあ、{name}。', 'おいらの紋章、ここでも、やっぱり光らないや。'),
...S('カイ', '…へへっ。でも、へっちゃらさ！'),
...N('カイは、いつものように、明るく笑った。', '…ほんの一瞬、さびしそうに見えたのは、気のせいだろうか。'),
...S('カイ', 'おいら、里の広場で待ってる。\n準備ができたら、城へ行こうぜ！'),
['remove', 'kai_e'],
['flag', C7I.frost], ['sync'],
['objective', C7I_OBJ.frost],
...N('（白雪の里で、宿屋・竜のほこら〈記録〉・店が使える。城は、里の北の道の先）'),
['bgm', 'resume'],
]);
}]];
}


function witchEvent() {
const gx = C7I_POS.gate.x + 0.5;
return [['call', async (run) => {
const s = run.init;
const [px, py] = [s.x, s.y];
await run.runSteps([
['bgm', null],
['look', WITCH_POS.x + 0.5, WITCH_POS.y - 1],
...N('城の前に、黒いいばらが、うねうねと、からみついている…。'),
['actor', 'kai_e', { sprite: 'kai', x: px + 1.2, y: py + 0.4, dir: 'up' }],
...S('カイ', '待ってよー、{name}！\n…うわっ、なんだ、あの茨！'),
['sfx', 'dark'], ['flash'],
...S(VILLAIN7I, 'ほほほ…。\nようこそ、小さな紋章の子どもたち。'),
...S(VILLAIN7I, 'わたくしは、茨の魔女マレフィナ。', 'この城の竜は、わたくしの茨で、深い、深い、ねむりの中…。'),
...S('カイ', 'シラネさまを、起こしてやれよ！\n里のみんなが、困ってるんだぞ！'),
...S(VILLAIN7I, 'まあ、げんきな子。…おや？', 'おまえの手の紋章、光っていないのねえ。\nほほほ…かわいそうに。選ばれなかった子、なのね。'),
...S('カイ', '…っ！'),
...N('{name}たちは、だまって、カイの前に立った。'),
...S('カイ', '…へっちゃらさ。', '光らなくたって、おいらには、仲間がいるもん！'),
...S(VILLAIN7I, 'ならば、そのきずなごと、いばらでつつんであげましょう！'),
['showMon', monOf7i(C7I.witch)],
['sfx', 'dark'], ['flash'],
['showMon', null],
['look'],
['bgm', 'boss6'],
['battle', C7I.witch],
['bgm', null],
['hideNpc', 'c7i_witch_npc'],
...N('黒い竜の姿が、ぱらぱらと、茨の花びらになって、くずれていく…。'),
...S(VILLAIN7I, 'くっ…このわたくしが…！', '…ほほ…。でも、覚えておおき。'),
...S(VILLAIN7I, 'わたくしを、この北の地へよんだのは…\n「ひとりぼっちの星」の声…。', 'その星は、もう、すぐそばで、目をさまそうとしているわ…。'),
...N('マレフィナは、吹雪の中に、すうっと消えていった。'),
['sfx', 'door'], ['shake'],
['flag', C7I.witch], ['sync'],
...N('城の前の茨が、しゅるしゅると、ほどけていく！'),
['face', 'kai_e', 'down'],
...S('カイ', '…ひとりぼっちの、星…。'),
...N('カイは、自分の手の紋章を、じっと見つめている…。'),
['face', 'kai_e', 'up'],
...S('カイ', '…{name}！おいら、さきに行ってる！', 'シラネさまは、おいらがおこすんだ！\nおいらだって…おいらだって、できるんだ！'),
['move', 'kai_e', [[gx, py], [gx, CASTLE_DOOR.y + 0.6]]],
['remove', 'kai_e'],
...N('カイは、城の中へ、一人で、かけこんでいってしまった！'),
...S('トキネの声', '（カイ…！なんだか、様子がへんだわ。\n{name}、追いかけて！）'),
['objective', C7I_OBJ.witch],
['bgm', 'resume'],
]);
}]];
}


const CF_TEXT = {
1: () => [
...N('ひんやり…。城の中は、何もかも、凍りついている。', '凍ったゆかの上に、小さな足跡が、奥へ続いている。\n（カイの足跡だ）'),
...N('南のゆかの先では、温かいいずみの水が、ゆらゆらとゆれている…。'),
...S('トキネの声', '（ねえ。今の時代のこの城は、竜がいなくなって、ずっとたっているはず）', '（竜のいきで凍った水は、溶けているかも。\n代わりに、かれたいずみの水が、凍っているかも…。時の砂時計で、確かめてみて）'),
...S('トキネの声', '（つるつるの氷の上は、何かにぶつかるか、氷が終わるまで、止まれないわ）'),
['flag', C7I.icecastle], ['sync'], ['objective', C7I_OBJ.icecastle],
],
2: () => [
...N('大きな広間いっぱいに、つるつるの氷がはりつめている…。', '北のかべには、すきまが1つだけ。'),
...S('トキネの声', '（氷の塊に、ぶつかると止まるのね。\nどこで止まるか、よく見てからすべりましょう）'),
['flag', CF7(2)], ['sync'], ['objective', C7I_OBJ.cf2],
],
3: () => [
...N('氷と水が、しまもようのように、ならんでいる…。', '小さな島のようなゆかが、ところどころに見える。'),
...S('トキネの声', '（千年前に凍っている所と、今凍っている所が、ちがうのね。\nすべって島に着いたら、時代を変えてみて）'),
['flag', CF7(3)], ['sync'], ['objective', C7I_OBJ.cf3],
],
4: () => [
['bgm', null],
...N('すずしい風がふいている…。', '部屋の真ん中で、泉の水が、こんこんとわいている。'),
['call', async (run) => {
const F = C7IC_POS[4].font, U = C7IC_POS[4].up;
const [kx, ky] = [F.x + 0.5, F.y + 1.5];
await run.runSteps([
['actor', 'kai_e', { sprite: 'kai', x: kx, y: ky, dir: 'down' }],
['look', kx, ky],
...S('カイ', 'あ…{name}。\nへへっ、追いつかれちゃった。'),
...S('カイ', 'なあ、{name}。\n紋章って、どうして光るんだろうな。'),
...S('カイ', 'リオンも、ミナモも、カリムも…\nみんなの紋章は、ちゃんと光るのに。', '…おいらだけ、えらばれなかったのかな。'),
['sfx', 'dark'],
...N('カイの足元の影が、ゆらり…と、ゆれた。', '…火も、ないのに。'),
...S('カイ', '…なーんてな！\nへへっ、ちょっと休んでただけさ！'),
...S('カイ', 'おいら、てっぺんで待ってるよ！\nシラネさまは、おいらが起こすんだ！'),
['face', 'kai_e', 'up'],
['move', 'kai_e', [[kx, U.y + 1.5], [U.x + 0.5, U.y + 1.5], [U.x + 0.5, U.y + 0.6]]],
['remove', 'kai_e'],
['look'],
...N('カイは、階段をかけ上がっていった…。'),
...S('トキネの声', '（今…カイの影が、かってに動いたような…。\n{name}、急ぎましょう。でも、まずは、ここで休んでいってね）'),
]);
}],
['flag', CF7(4)], ['flag', KAI4], ['sync'], ['objective', C7I_OBJ.cf4],
['bgm', 'resume'],
],
5: () => [
...N('部屋の東に、大きな竜の絵が刻まれた、石のとびらがある…。'),
...S('トキネの声', '（とびらは開いているけれど…その先は、ぶあつい氷のかべで、ふさがっているわ）'),
['flag', CF7(5)], ['sync'],
['if', (x) => x.flag(LETTER7I.found(LETTER7I_CASTLE)), [['objective', C7I_OBJ.l4found]], [['if', (x) => x.flag(LETTER7I.bury(LETTER7I_CASTLE)), [['objective', C7I_OBJ.l4bury]], [['if', (x) => x.flag(LETTER7I.start(LETTER7I_CASTLE)), [['objective', C7I_OBJ.spirit]], [['objective', C7I_OBJ.cf5]]]]]]],
],
6: () => [
...N('部屋じゅう、全部、つるつるの氷…。', 'ところどころに、大きな氷の塊がある。'),
...S('トキネの声', '（今の時代なら、氷の塊は、とけて水たまりになっているかも。\n水たまりの上なら、すべっても、そこで止まれるわ）'),
['flag', CF7(6)], ['sync'], ['objective', C7I_OBJ.cf6],
],
7: () => [
...N('ピシッ…ピシッ…。', '天井から、大きなつららが、代わりばんこに落ちてくる！'),
...S('トキネの声', '（つららが落ちていないすきに、1歩ずつ進みましょう。\n間のゆかなら、大丈夫）'),
['flag', CF7(7)], ['sync'], ['objective', C7I_OBJ.cf7],
],
8: () => [
['bgm', null],
...N('しんと、静まり返った、竜の玉座の間…。', '茨に包まれて、白い大きな竜が、ねむっている。\n…そのそばに、小さな人影が見える。'),
['flag', CF7(8)], ['sync'], ['objective', C7I_OBJ.cf8],
['bgm', 'resume'],
],
};


const MURAL = {
1: (past) => (past ? N('かべ画だ。城の上で、竜が、白いいきをはいている。', '「竜がいきをはけば、水は凍る」') : N('かべ画は、半分くずれている…。', '「竜が去れば、氷はとける。\n泉がかれれば、水は凍る」')),
2: () => N('かべ画だ。氷の上を、すべっていく人の絵…。', '「氷の上では、止まれない。塊を、目印に」'),
3: () => N('かべ画だ。凍った川と、とけた川が、ならんで描かれている。', '「島で、時を変えよ」'),
4: (past) => (past ? N('かべ画だ。白い竜と、小さな雪の精が、ならんでいる。', '「竜の本当の名は、雪の精だけが知る」') : N('かべ画だ。小さな雪の精の絵が、うすくのこっている…。', '「言葉は、時を越える」')),
5: () => N('かべ画だ。竜のとびらと、氷の箱の絵…。', '「竜の名は、千年たっても、とびらが覚えている」'),
6: () => N('かべ画だ。氷の塊と、水たまりの絵…。', '「塊は手前で、水たまりはその上で、止まる」'),
7: () => N('かべ画だ。天井のつららと、その間を進む人の絵…。', '「つららが落ちる間を、1歩ずつ」'),
};


const fontSteps = () => [
...N('泉だ。透き通った水が、こんこんとわいている…。'),
['choice', '泉で休む？', ['休む', 'やめる'], [
[['fade', 'out'], ['sfx', 'heal'], ['heal'], ['wait', 700], ['fade', 'in'], ...N('泉の水が、体にしみわたった…。\nみんなのHPとMPが、すっかり回復した！'), ['church']],
[],
]],
];


function spiritSteps(x) {
const L = LETTER7I_CASTLE;
if (x.flag(C7I.clear) || x.flag(DRAGON7I)) return S('雪の精', 'シラネさまが、目をさましたの！', 'ありがとう、紋章の子たち。\n…あの海の子にも、よろしくね。');
if (x.flag(LETTER7I.found(L))) return S('雪の精', '竜のとびらが、開いたのね！', 'シラネさまの名前、千年たっても、ちゃんと届いたんだ…。\nてっぺんへ、急いで。');
if (x.flag(LETTER7I.bury(L))) return S('雪の精', '手紙は、氷の箱に入れてくれた？', 'あの箱の氷は、絶対にとけないの。\n今の時代で、箱を開けてみて。');
if (x.flag(LETTER7I.start(L))) {
return [
...S('雪の精', '5階の竜のとびらの、横の氷の箱よ。', '千年前のうちに、そこへ手紙を入れておいてね。'),
...(x.has(SPIRIT_LETTER) ? [] : [['item', SPIRIT_LETTER, 1], ...N('（雪の精は、もう一度、手紙を書いてくれた）')]),
];
}
return [
...S('雪の精', 'ひゃっ！？\n…び、びっくりした。'),
...N('泉のかげから、ふわふわの、小さな雪の子が、顔を出した。'),
...S('雪の精', 'わたしは、この城の雪の精。', '魔女が来てから、ずっと、ここにかくれていたの。\n…さっき、日焼けした男の子が、上へかけていったわ。'),
...S('雪の精', '5階の「竜のとびら」はね、シラネさまの、本当の名前をよばないと、開かないの。', '…でも、今は、とびらの先が、ぶあつい氷でふさがっているはず。'),
...S('雪の精', 'え？あなたたち、未来から来たの？', '未来なら、氷は、とけているかもしれない。\nでも、とびらは、きっと、しまったまま…。'),
...S('雪の精', 'そうだ！\nシラネさまの本当の名前を、手紙に書くわ。', 'とびらの横の「氷の箱」に入れておけば、\n千年先まで、とけずに残るはず！'),
['sfx', 'item'],
...N('雪の精は、氷のペンで、さらさらと手紙を書いて、{name}にわたした。'),
['item', SPIRIT_LETTER, 1],
['flag', LETTER7I.start(L)], ['sync'],
...S('雪の精', '千年前のうちに、5階の氷の箱に、この手紙を入れてね。'),
['objective', C7I_OBJ.spirit],
];
}


function boxPastSteps(x) {
const L = LETTER7I_CASTLE;
if (x.flag(LETTER7I.bury(L))) return N('とびらの横の、氷の箱だ。', 'しっかりと、ふたが凍りついている。\n（雪の精の手紙は、この中で、千年先を待っている）');
if (!x.has(SPIRIT_LETTER)) {
return [
...N('とびらの横の、小さな氷の箱だ。', '中は、空っぽだ。'),
...S('トキネの声', '（とびらのことを知っている人が、どこかにいないかしら。\n4階の休み所に、だれかかくれていたような…）'),
];
}
return [
...N('とびらの横の、小さな氷の箱だ。'),
['choice', '雪の精の手紙を、氷の箱に入れる？', ['入れる', 'やめる'], [
[
['takeItem', SPIRIT_LETTER, 1],
['sfx', 'door'],
...N('…パキン。', '手紙を入れると、氷の箱のふたが、一人でに凍りついた。'),
['sfx', 'sparkle'],
...S('トキネの声', '（時を越える手紙ね。\n…今の時代で、この箱を開けてみて）'),
['flag', LETTER7I.bury(L)], ['sync'],
['objective', C7I_OBJ.l4bury],
],
[],
]],
];
}

function letterFoundSteps() {
return [
...N('古い氷の箱が、きらきらと光っている…！'),
['sfx', 'sparkle'], ['flash'],
...N('ふたを開けると、中から、千年前の手紙が出てきた…！', '千年たっても、氷は、少しもとけていない。'),
...N('「竜のとびらに、こうよびかけて。\n『目をさませ、ゆきあかりのシラネ』\n――雪の精より」'),
...N('{name}は、とびらに向かって、手紙の言葉を、大きな声で呼びかけた。'),
...N('「目をさませ、ゆきあかりのシラネ」！'),
['sfx', 'rumble'], ['shake'],
['flag', LETTER7I.found(LETTER7I_CASTLE)], ['sync'],
...N('ゴゴゴ…。', '竜のとびらが、ゆっくりと開いた！'),
...S('トキネの声', '（雪の精の言葉が、千年たって、届いたのね…！）'),
['objective', C7I_OBJ.l4found],
];
}
function boxNowSteps(x) {
const L = LETTER7I_CASTLE;
if (x.flag(LETTER7I.found(L))) return N('古い氷の箱だ。', '中は、空っぽになっている。');
if (!x.flag(LETTER7I.bury(L))) return N('古い氷の箱だ。', 'ふたが凍りついていて…中には、何も入っていないようだ。');
return letterFoundSteps();
}
function doorSteps(x) {
const L = LETTER7I_CASTLE;
if (x.flag(LETTER7I.found(L))) return [];
if (x.flag(LETTER7I.bury(L))) return letterFoundSteps();
return [
...N('大きな竜の絵が刻まれた、石のとびらだ。', 'とびらの真ん中に、文字が刻まれている。\n「竜の、本当の名を、よべ」'),
...S('トキネの声', '（竜の本当の名前…？\n千年前のこの城に、知っている人はいないかしら）'),
];
}


function shadow7Steps() {
const F = C7IC_POS[7].font;
const [sx, sy] = [F.x + 0.5, F.y + 1.5];
return [
['bgm', null],
['look', sx, sy],
...N('泉のそばに、だれかが立っている…。'),
['actor', 'shadow_e', { sprite: 'kai_shadow', x: sx, y: sy, dir: 'down' }],
...S('トキネの声', '（カイ…？）'),
['sfx', 'dark'],
...S('カイの影', '…ちがうよ。\nおいらは、カイの「影」さ。'),
...S('カイの影', '光らない紋章。選ばれなかった子。', '…本当は、ずっと、さびしかったんだろ？\nみんなが笑ってるときも、ずっと。'),
...S('カイの影', 'もうすぐさ。\nもうすぐ、おいらが、ほんものになる…。'),
['flash'],
['remove', 'shadow_e'],
...N('影は、ふっと、かき消えた。'),
...S('カイの声', '…{name}…。\nおいら…なんだか、へんなんだ…。'),
...S('トキネの声', '（てっぺんからだわ！\n…{name}、泉で休んで、準備を整えてから行きましょう）'),
['look'],
['flag', SHADOW7], ['sync'], ['objective', C7I_OBJ.rest7],
['bgm', 'resume'],
];
}


function bossEvent() {
const B = C7IC_POS[8].dragon;
const [bx, by] = [B.x + 0.5, B.y + 0.5];
const [kx, ky] = [bx, by + 3.4];
return [
['bgm', null],
['look', bx, by],
...N('茨に包まれて、氷の竜シラネが、ねむっている…。', 'そのそばに、カイが、一人で立っていた。'),
['actor', 'kai_e', { sprite: 'kai', x: kx, y: ky, dir: 'down' }],
['look', kx, ky],
...S('カイ', '{name}…！\n来ちゃ、だめだ…！', 'おいらの中で…だれかが、しゃべるんだ…。'),
['sfx', 'dark'], ['shake'],
...N('カイの足元から、黒い影が、ずるり…と、離れた！'),
['actor', 'shadow_e', { sprite: 'kai_shadow', x: kx + 1.4, y: ky - 0.6, dir: 'left' }],
...S('カイの影', 'ふふっ。やっと、出られた。'),
...S('カイの影', 'なあ、カイ。おまえの紋章は、光らない。\nだれも、おまえを、選ばなかった。', 'だったら…全部、ひとりぼっちにしちゃえばいいんだ。\nそうすれば、もう、さびしくないだろ？'),
...S('カイ', 'ち、ちがう…。\nおいらは…おいらは…！'),
...N('カイは、ひざをついてしまった…。'),
['sfx', 'sparkle'], ['flash'],
...N('そのとき――{name}の時の砂時計が、まぶしく光った！'),
...S('トキネの声', '（{name}！今の時代から、だれかが、カイに話しかけようとしているわ！\n…つなぐわね！）'),
['actor', 'nocto_e', { sprite: 'nocto', x: kx - 1.4, y: ky - 0.4, dir: 'right' }],
['flash'],
...N('砂時計の光の中に、一人の少年の姿が、浮かび上がった。'),
...S('ノクト', '…聞こえる？カイ。', 'ぼくは、ノクト。\n…きみより、ずっと先の時代の、紋章の子だ。'),
...S('カイ', '…ノクト…？'),
...S('ノクト', 'ぼくもね、紋章が、光らなかったんだ。', 'みんなが、ぼくを、こわがった。\n…だから、ぼくは、一人でいいって、思ってた。'),
...S('ノクト', 'ひとりなら、もう、だれにも、きずつけられないから。', '…でも、ちがったんだ。'),
...S('ノクト', '手を、つかんでくれた人たちが、いたんだ。', '…ほら。\nきみのそばにも、いるだろ？'),
['face', 'kai_e', 'up'],
...S('カイ', '…{name}…。\n…みんな…。'),
...S('ノクト', '選ばれなかった子どうし、だから、分かるよ。', 'カイ。…きみは、ひとりじゃない。'),
['face', 'kai_e', 'down'],
...S('カイ', '…うん。', '…うん！\nおいら、ひとりじゃない！'),
['flash'],
['remove', 'nocto_e'],
...N('光が消えると、ノクトの姿も、消えていた…。', 'カイは、ぐいっと、目をこすって、立ち上がった。'),
['face', 'kai_e', 'right'],
...S('カイ', 'おいらの影！\nおまえも、おいらの一部なんだろ。', 'だったら、一緒に帰ろう！\n…ひとりぼっちになんか、させないぞ！'),
...S('カイの影', 'うるさい…うるさい！\n光らない紋章のくせに！', 'みんな、まとめて、ひとりぼっちの星の中に、沈めてやる！'),
...S('カイ', '{name}！\n一緒に、戦って！'),
['remove', 'kai_e'], ['remove', 'shadow_e'],
['showMon', monOf7i('c7_shadow')],
['sfx', 'dark'], ['flash'],
['showMon', null],
['look'],
['bgm', 'boss6'],
['battle', 'c7_shadow'],
['bgm', null],
['flag', WIN7I], ['sync'],
['objective', C7I_OBJ.win],
...afterBoss(),
];
}


function afterBoss() {
const B = C7IC_POS[8].dragon;
const [bx, by] = [B.x + 0.5, B.y + 0.5];
const [kx, ky] = [bx, by + 3.4];
return [
['actor', 'kai_e', { sprite: 'kai', x: kx, y: ky, dir: 'right' }],
['actor', 'shadow_e', { sprite: 'kai_shadow', x: kx + 1.4, y: ky - 0.6, dir: 'left' }],
['look', kx, ky],
...N('カイの影は、ゆらゆらと、うすくなっていく…。'),
...S('カイの影', '…どうして…。\nおいらは…ひとりで…。'),
...S('カイ', '…ひとりじゃないよ。', 'おまえも、おいらだもん。\n…おかえり。'),
['remove', 'shadow_e'],
...N('カイが手を伸ばすと、影は、すうっと、カイの足元へ、もどっていった。'),
['sfx', 'dark'], ['shake'], ['flash'],
...N('そのとき――', 'カイの胸の中から、小さな黒い星のかけらが、飛び出した！'),
...S('黒い星のかけら', '…この子の心は、もう、温かすぎる…。', '…ならば…時の、ずっと向こうで…\n待っているぞ…。'),
['look', bx, by - 2],
...N('黒い星のかけらは、城の窓をつきぬけて、北の空のかなたへ、にげていった…。'),
...S('トキネの声', '（あれは…時の流れの中ににげた、ソリトゥスのかけら…！）', '（ずっと、カイの心の中に、かくれていたのね…）'),
['look', kx, ky],
...S('カイ', '…おいらの中に…？', '…おいらが、ずっと、さびしいって思ってたから…かな。'),
['sfx', 'sparkle'], ['flash'],
...N('竜を包んでいたいばらが、ほろほろと、くずれて消えた。'),
['look', bx, by],
['sfx', 'rumble'],
...N('…ゴゴゴ…。', '氷の竜シラネが、ゆっくりと、目を開けた。'),
...S(DRAGON_NAME, '…長い、夢を見ていた…。', '冷たくて、さびしい、星の夢じゃった…。\n…起こしてくれたのは、そなたたちか。'),
...S(DRAGON_NAME, '海の子よ。', 'そなたの心の中で、黒い星が、ずっと、ないておったのじゃな。\n…よく、がんばった。'),
...S('カイ', 'シラネさま…。'),
...S(DRAGON_NAME, 'あの黒い星は、時のずっと先へ、にげていった。', 'いつか、また、そなたたちの前に、現れるじゃろう。\n…じゃが、今は、休むがよい。'),
...S(DRAGON_NAME, '紋章の子らよ。礼じゃ。\nわしのうろこと、星の鉄を、持っていくがよい。'),
['item', 'dragon_scale', 3],
['item', 'star_iron', 1],
['look', kx, ky],
...N('カイは、そっと、自分の手を見つめた。', '…紋章が、ほんの一瞬、かすかに光った…ような気がした。'),
...S('カイ', '…へへっ。今の、見た？', '…ううん、気のせいかな。\nでも、なんだか、あったかいや。'),
['remove', 'kai_e'],
['look'],
['flag', DRAGON7I], ['sync'],
['objective', C7I_OBJ.dragon],
...villageEnding(),
];
}
function villageEnding() {
const P = C7I_POS.villageIn;
const [hx, hy] = [P.x + 0.5, P.y + 0.5];
return [
['fade', 'out'],
['teleport', C7I_SNOW, hx, hy, 'up'],
['actor', 'kai_e', { sprite: 'kai', x: hx + 1.2, y: hy + 0.2, dir: 'up' }],
['actor', 'elder_e', { sprite: 'dragon_elder', x: hx - 0.4, y: hy - 1.3, dir: 'down' }],
['actor', 'yukino_e', { sprite: 'yukina', x: hx + 0.8, y: hy - 1.4, dir: 'down' }],
['fade', 'in'],
['bgm', 'snowtown'],
['sfx', 'sparkle'],
...N('空を、白い竜が、ゆうゆうととんでいく。', '吹雪がやんで、里に、青い空がもどった！'),
...S('里長ハクロウ', 'シラネさまが、目をさまされた…！', '紋章の子らよ、海の子よ。\n里のみんなに変わって、礼を言うぞ。'),
...S('竜の世話係ユキノ', 'わたし、決めました。', 'これからは、もっとちゃんと、シラネさまのお世話をします。\nもう二度と、ひとりぼっちで、ねむらせたりしない。'),
...S('里長ハクロウ', 'うむ。この里の者は、これから先も、ずっと、竜を守っていこう。', '今日から、この里を「竜守りの里」と、よぼうかのう。'),
...S('トキネの声', '（竜守りの里…。\n千年ののち、ここは「竜守りの村」になるのね）'),
['remove', 'elder_e'], ['remove', 'yukino_e'],
['face', 'kai_e', 'left'],
...S('カイ', '{name}。', 'おいら、もう、大丈夫。\n…さびしいって思ったら、ちゃんと、みんなに言うよ。'),
...S('カイ', 'ノクトってやつにも、会ってみたいな。\n未来の酒場に、いるんだろ？'),
...fourScene(hx, hy),
];
}

function fourScene(hx, hy) {
return [
...S('トキネの声', '（…ねえ、{name}。\nもう一度だけ、時の光を、つないでみるわね）'),
['sfx', 'sparkle'], ['flash'],
['actor', 'rion_e', { sprite: 'rion', x: hx - 1.6, y: hy + 1.2, dir: 'up' }],
['actor', 'minamo_e', { sprite: 'minamo', x: hx - 0.6, y: hy + 1.6, dir: 'up' }],
['actor', 'karim_e', { sprite: 'karim', x: hx + 0.6, y: hy + 1.6, dir: 'up' }],
['face', 'kai_e', 'down'],
...N('砂時計の光の中に、なつかしい顔が、次々と現れた…！'),
...S('リオン', 'カイ！'),
...S('ミナモ', '星読みで、ずっと見えていたの。\n北の空で、ひとりぼっちの星が、ないているのが。'),
...S('ミナモ', '…でも、今は、もう、光が4つ。\nひとりぼっちの星は、どこにもいないわ。'),
...S('カリム', 'カイ。ぼくたちは、4人で1つのチームだ。\n…忘れるな。'),
...S('カイ', 'へへっ。…うん！'),
['face', 'rion_e', 'right'],
...S('リオン', 'あの黒い星のかけらは、きっと、また来る。', 'そのときは、みんなで、一緒に立ち向かおう。\n…未来の紋章の子たちも、一緒に。'),
...S('リオン', '…約束だ。'),
['sfx', 'sparkle'],
...N('4人の紋章が、雪の中で、優しく光った。', '…カイの手の紋章も、ほんの少しだけ、光っているように見えた。'),
['remove', 'rion_e'], ['remove', 'minamo_e'], ['remove', 'karim_e'], ['remove', 'kai_e'],
...S('トキネの声', '（ありがとう、{name}。\n…千年前の4人と、未来のあなたたち。時を越えた、約束ね）'),
['flag', C7I.clear], ['sync'],
['sfx', 'join'],
['objective', C7I_OBJ.clear],
...N('第7章クリア！'),
...N('（ごほうび：氷の竜シラネのうろこと、星の鉄。\nモンスター闘技場や、サファラ闘技場にも、新しい強い相手が来たといううわさだ…）'),
['chapter', '第7章「最初の紋章の勇者たち」　完', '第8章「千年の約束」へ　続く'],
...S('トキネの声', '（…{name}。今のほしみの丘で、待っているわね）'),
['bgm', 'resume'],
];
}
const midBoss = (x) => x.flag(WIN7I) && !x.flag(DRAGON7I);
const midVillage = (x) => x.flag(DRAGON7I) && !x.flag(C7I.clear);


function elderSteps(x) {
if (midVillage(x)) return villageEnding();
if (x.flag(C7I.clear)) return S('里長ハクロウ', 'シラネさまの羽ばたきで、今朝は、雪がきらきら光っておったよ。', '竜守りの里は、これから先も、ずっと、竜と共にある。\n…千年先も、きっとな。');
if (x.flag(WIN7I)) return S('里長ハクロウ', '城のほうから、温かい風が…！', 'シラネさまの城で、何かあったようじゃな。\n…氷の竜シラネさまに、会っておいで。');
if (x.flag(C7I.witch)) return S('里長ハクロウ', 'いばらが、ほどけたか！', '海の子は、城へ走っていったと？\n…あの子の目は、どこか、さびしそうじゃった。追いかけてやりなされ。');
if (x.flag(C7I.frost)) return S('里長ハクロウ', '氷の竜の城は、里の北じゃ。', '城の前の広場に、魔女がいすわっておる。\n店で、しっかり、準備をしていきなされ。');
return S('里長ハクロウ', 'よう来なすった、旅の方。');
}
function keeperSteps(x) {
if (x.flag(C7I.clear)) return S('竜の世話係ユキノ', 'シラネさまったら、目をさましたら、おなかがすいたって！', '氷いちごを、山ほど持っていったの。\n…ふふっ、竜のお世話って、楽しいね。');
if (x.flag(C7I.frost)) return S('竜の世話係ユキノ', 'わたし、シラネさまのお世話係なの。', 'シラネさま、一人で、さびしい夢を見ていないかな…。\nお願い、シラネさまを、起こしてあげて。');
return S('竜の世話係ユキノ', 'こんにちは。\n雪の中、たいへんだったでしょう？');
}
function kaiVillageSteps() {
return S('カイ', 'じゅんびはいい？', '氷の竜の城は、里の北の道の先だよ！\nおいら、すぐに追いかけるからさ！');
}
const LINES = {

c7i_kid: () => S('白雪の里の子ども', 'シラネさまの背中に、乗せてもらったことがあるんだ！'),
c7i_fisher: () => S('湖の若い漁師', '湖の氷に、あなを開けてね。\nそこから、さかなをつるんだ。'),
c7i_traveler: () => S('湯煙の旅人', 'この谷の、湧き出るお湯は、最高ですぞ。'),
c7i_inn: (x) => [...S('宿屋のおかみ', 'いらっしゃい！\nあつあつの雪菜のスープが、自慢の宿だよ。'), ...innSteps('宿屋のおかみ', 70, x)],
c7i_priest: (x) => [
...S('竜のほこらの神官', x.flag(C7I.clear) ? 'シラネさまの声が、ほこらまで、届きましたよ。\n…ありがとう。' : '竜のほこらへ、ようこそ。', '旅の記録をしていきますか？'),
['church'],
],
c7i_altar: () => [...N('竜のほこらの祭壇だ。', '白い竜のうろこが、一まいだけ、大事にかざられている…。\n（ここで、旅の記録ができる）'), ['church']],
c7i_well: () => N('里の井戸だ。', 'あつい氷が、ふたのようにはっている…。'),
c7i_statue: (x) => N('竜の石像だ。', x.flag(C7I.clear) ? '雪をはらうと、石像が、ほんの少し、ほほえんでいるように見えた。' : '頭に、雪がこんもりと、のっかっている。'),
c7i_weapon: () => [['shop', 'c7i_weapon']],
c7i_armor: () => [['shop', 'c7i_armor']],
c7i_item: () => [['shop', 'c7i_item']],
c7i_thorns: () => N('黒いいばらだ。', 'とげとげのつるが、城のとびらを、すきまなくふさいでいる…。'),
c7i_town1: (x) => (x.flag(C7I.clear)
? S('かりゅうど', '吹雪がやんで、また、えものを追えるよ！', '…あの海の子、雪の上を走るのも、すばしっこかったなあ。')
: S('かりゅうど', '吹雪のせいで、山へ、かりに行けないんだ。', '城の前の茨は、切っても切っても、伸びてくる…。')),
c7i_town2: (x) => (x.flag(C7I.clear)
? S('毛糸をあむおばあさん', 'あの海の子に、毛糸のぼうしを、あんであげようかねえ。', '…未来の酒場まで、届くかのう。ふぉっふぉっ。')
: S('毛糸をあむおばあさん', 'シラネさまは、昔から、この里の守り神様じゃ。', '子どもらは、みんな、シラネさまのことが、大好きなんじゃよ。')),
c7i_town3: () => S('里のむすめ', 'ユキノはね、ちっちゃいころから、ずーっと、シラネさまのお世話をしてるのよ。', '竜の言葉も、少しわかるんだって！'),
c7i_kai: () => kaiVillageSteps(),
};
const witchFar = () => N('城の前に、黒いいばらが、うねうねとからみついている…。', '（今は、近づかないほうがよさそうだ。まずは、里へ行ってみよう）');


export const CH7I_SCRIPTS = {
c7i_arrive: (x) => (x.flag(ARRIVE7I) ? [] : arriveSteps()),
c7i_frost_arrive: (x) => (x.flag(C7I.frost) ? [] : frostSteps()),
c7i_witch_event: (x) => (!x.flag(C7I.frost) ? witchFar() : x.flag(C7I.witch) ? [] : witchEvent()),
c7i_elder: (x) => elderSteps(x),
c7i_keeper: (x) => keeperSteps(x),
...LINES,
...Object.fromEntries(Object.keys(CF_TEXT).map((n) => [`c7i_cf${n}`, () => CF_TEXT[n]()])),
...Object.fromEntries(Object.entries(MURAL).map(([n, fn]) => [`c7i_cmural_${n}`, () => [['call', (run) => run.runSteps(fn(!!MAPS[run.init.map]?.past))]]])),
c7i_crubble: () => N('かいだんは、がれきで、すっかりうまっている…。', '（上へ進むのは、千年前の時代で）'),
c7i_cfont: () => fontSteps(),
c7i_spirit: (x) => spiritSteps(x),
c7i_c5_box_past: (x) => boxPastSteps(x),
c7i_c5_box_now: (x) => boxNowSteps(x),
c7i_c5_door: (x) => doorSteps(x),
c7i_c5_icewall: () => N('ぶあつい氷のかべだ。', 'たたいても、びくともしない…。\n（今の時代なら、とけているかもしれない）'),
c7i_c7_shadow: (x) => (x.flag(SHADOW7) ? [] : shadow7Steps()),
c7i_boss_event: (x) => (x.flag(WIN7I) ? [] : bossEvent()),
c7i_cboss_after: (x) => (midBoss(x) ? afterBoss() : []),
c7i_dragon: (x) => (midBoss(x) ? afterBoss() : midVillage(x) ? villageEnding() : x.flag(C7I.clear)
? S(DRAGON_NAME, 'ふぉっふぉっ。紋章の子らよ。', '海の子は、元気にしておるか？\n…あの子の紋章は、きっと、いつか光る。わしは、そう思うぞ。')
: N('茨に包まれて、白い大きな竜が、ねむっている…。', 'すう…すう…と、静かな、ねいきが聞こえる。')),
};


const at = (n, p, now = false) => ({ map: c7icMapId(n, now), x: p.x, y: p.y });
const P = C7IC_POS;
const east5 = { x: 26, y: 9 };
const gap = (n) => ({ x: P[n].up.x, y: P[n].up.y + 2 });
export const CH7I_OBJECTIVE_TARGETS = {
[C7I_OBJ.snow]: [{ map: PRESENT_SNOW, ...C7I_POS.glass }],
[C7I_OBJ.arrive]: [{ map: C7I_SNOW, x: C7I_POS.villageIn.x, y: C7I_POS.villageIn.y }],
[C7I_OBJ.frost]: [{ npc: 'c7i_witch_npc' }],
[C7I_OBJ.witch]: [{ map: C7I_SNOW, ...CASTLE_DOOR }],
[C7I_OBJ.icecastle]: [at(1, { x: 15, y: 12 }, true), at(1, P[1].up)],
[C7I_OBJ.cf2]: [at(2, gap(2)), at(2, P[2].up)],
[C7I_OBJ.cf3]: [at(3, { x: 25, y: 12 }, true), at(3, P[3].up)],
[C7I_OBJ.cf4]: [at(4, P[4].font), { npc: 'c7i_spirit' }],
[C7I_OBJ.cf5]: [{ npc: 'c7i_spirit' }, at(5, P[5].door, true)],
[C7I_OBJ.spirit]: [at(5, P[5].box)],
[C7I_OBJ.l4bury]: [at(5, P[5].box, true)],
[C7I_OBJ.l4found]: [at(5, east5, true), at(5, P[5].up)],
[C7I_OBJ.cf6]: [at(6, gap(6)), at(6, P[6].up)],
[C7I_OBJ.cf7]: [at(7, P[7].font), at(7, P[7].up)],
[C7I_OBJ.rest7]: [at(7, P[7].font), at(7, P[7].up)],
[C7I_OBJ.cf8]: [{ npc: 'c7i_dragon_npc' }],
[C7I_OBJ.win]: [{ npc: 'c7i_dragon_npc' }, { npc: 'c7i_elder' }],
[C7I_OBJ.dragon]: [{ npc: 'c7i_elder' }],
[C7I_OBJ.clear]: [{ npc: 'tokine_c6' }],
};


const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH7I_OBJECTIVE_TALK = {
[C7I_OBJ.snow]: T4('シロガネ地方の、竜守りの村の外で時の砂時計を使おう。アステルにのれば、すぐに行ける。', '北の雪の国だ！村の外で砂時計だぞ！',
'シロガネ地方へ行って、竜守りの村の外で砂時計を使ってみましょう。あったかくしていかないとね。', 'ゆきのくにで、すなどけいをつかおう！'),
[C7I_OBJ.arrive]: T4('千年前のシロガネ地方。今の竜守りの村の場所に、小さな里がある。', 'うおっ、寒い！里へ行ってみようぜ！',
'なんだか、今よりずっと寒いわ。今の竜守りの村の場所の、里へ行ってみましょう。', 'さとへ、いってみよう！'),
[C7I_OBJ.frost]: T4('里の北の氷の竜の城へ。城の前に茨の魔女がいるらしい。店で準備をしておこう。', '魔女なんか、ぶっとばしてやる！城は北だ！',
'城の前に、魔女がいるそうです。お店で、しっかりじゅんびをしてから行きましょう。', 'おしろへいこう！まじょがいるって！'),
[C7I_OBJ.witch]: T4('カイが、一人で城へ走っていった。追いかけよう。', 'カイのやつ、一人で行っちまった！追いかけるぞ！',
'カイくんの様子が、へんでした。急いで追いかけましょう。', 'カイくんを、おいかけよう！'),
[C7I_OBJ.icecastle]: T4('千年前は南の水が渡れない。今の時代なら、凍っているかも。北の水は、千年前に凍っている。', '水は今の時代、氷は千年前だ！',
'時代を変えると、水が氷になったり、とけたりするみたいです。', '今の時代なら、凍ってるかも！'),
[C7I_OBJ.cf2]: T4('氷の上は、ぶつかるまで止まれない。氷の塊で止まりながら、北のかべのすきまへ。', 'すべるぞー！塊で止まるんだ！',
'どこで止まるか、よく見てからすべりましょう。北のかべのすきまが、出口です。', 'つるつる！かたまりでとまろう！'),
[C7I_OBJ.cf3]: T4('千年前は竜の氷、今は泉の氷だけがすべれる。島に着いたら、時代を変えよう。', '島に着いたら、時代チェンジだ！',
'すべって島に着いたら、時の砂時計で時代をかえましょう。', 'しまについたら、じだいをかえよう！'),
[C7I_OBJ.cf4]: T4('休み所の泉で休んで、記録しよう。だれかがかくれている。', '一休みだ！…だれかいるぞ？',
'ここで、しっかり休みましょう。だれかの気配がします。', 'いずみでやすもう！だれかいるよ！'),
[C7I_OBJ.cf5]: T4('竜のとびらは、竜の本当の名前で開く。4階の雪の精に聞いてみよう。', '4階にもどって、名前を聞こうぜ！',
'4階の雪の精さんなら、竜の名前を知っているはずです。', 'りゅうの名前を、きいてみよう！'),
[C7I_OBJ.spirit]: T4('千年前の5階の氷の箱に、雪の精の手紙を入れよう。千年先まで残る。', '手紙を氷の箱に入れるんだ！千年前でな！',
'千年前のうちに、氷の箱に手紙を入れましょう。', 'おてがみを、こおりのはこにいれよう！'),
[C7I_OBJ.l4bury]: T4('今の時代で、5階の氷の箱を開けよう。千年前の手紙が、残っているはず。', '今の時代の氷の箱を開けようぜ！',
'今の時代の氷の箱には、千年前の手紙が、残っているはずです。', '今の時代の、はこを開けよう！'),
[C7I_OBJ.l4found]: T4('竜のとびらが開いた。今の時代のとびらを通って東の部屋へ。階段は千年前で。', '道が開いた！東の部屋へ行くぞ！',
'今の時代のとびらを通って、東の部屋へ。そこで千年前にもどって、階段を上りましょう。', 'とびらがあいた！東へいこう！'),
[C7I_OBJ.cf6]: T4('氷の塊は、千年前は手前で、今は水たまりの上で止まる。止まった所で時代を変えて、北のすきまへ。', '塊と水たまり、うまく使い分けるんだ！',
'千年前と今で、止まる場所がちがいます。止まった所で、時代を変えてみましょう。', 'みずたまりのうえなら、とまれるよ！'),
[C7I_OBJ.cf7]: T4('つららは、代わりばんこに落ちてくる。間のゆかで待って、すきに進もう。奥に休み所がある。', 'つららが落ちてないすきに、ダッシュだ！',
'つららが落ちていない間に、1歩ずつ進みましょう。間のゆかは、安全です。', 'つららに、きをつけて！'),
[C7I_OBJ.rest7]: T4('休み所で準備を整えよう。てっぺんで、カイが待っている。', 'カイ、今行くからな！',
'しっかり休んでから、てっぺんへ行きましょう。カイくんが、待っています。', 'カイくんのところへ、いこう！'),
[C7I_OBJ.cf8]: T4('竜の玉座の間に、カイがいる。準備を整えてから進もう。', 'カイを、助けるぞ！',
'カイくんを、一人にはしません。一緒に行きましょう。', 'カイくん、待ってて！'),
[C7I_OBJ.win]: T4('氷の竜シラネに話しかけると、続きが見られる。白雪の里の里長に話してもいい。', '竜に話しかけてみようぜ！',
'シラネさまに、話しかけてみましょう。', 'りゅうに、話しかけよう！'),
[C7I_OBJ.dragon]: T4('白雪の里の里長に、話しかけよう。', '里長のところへ、もどろうぜ！',
'里長さんに、話しかけましょう。', 'さとちょうさんに、話しかけよう！'),
[C7I_OBJ.clear]: T4('第7章クリア。今のほしみの丘のトキネに会いに行こう。第8章「千年の約束」が始まる。', 'やったな！トキネのところへ行こうぜ！',
'第7章クリアです。トキネさんが、待っています。ほしみの丘へ行きましょう。', 'トキネに、あいにいこう！'),
};


export const CH7I_PROGRESS = [
[C7I.snow, C7I_OBJ.snow],
[ARRIVE7I, C7I_OBJ.arrive],
[C7I.frost, C7I_OBJ.frost],
[C7I.witch, C7I_OBJ.witch],
[C7I.icecastle, C7I_OBJ.icecastle],
[CF7(2), C7I_OBJ.cf2],
[CF7(3), C7I_OBJ.cf3],
[CF7(4), C7I_OBJ.cf4],
[CF7(5), C7I_OBJ.cf5],
[LETTER7I.start(LETTER7I_CASTLE), C7I_OBJ.spirit],
[LETTER7I.bury(LETTER7I_CASTLE), C7I_OBJ.l4bury],
[LETTER7I.found(LETTER7I_CASTLE), C7I_OBJ.l4found],
[CF7(6), C7I_OBJ.cf6],
[CF7(7), C7I_OBJ.cf7],
[SHADOW7, C7I_OBJ.rest7],
[CF7(8), C7I_OBJ.cf8],
[WIN7I, C7I_OBJ.win],
[DRAGON7I, C7I_OBJ.dragon],
[C7I.clear, C7I_OBJ.clear],
];


export function applyCh7i(SCRIPTS, STORY_SCRIPTS) {
Object.assign(SCRIPTS, CH7I_SCRIPTS);
for (const id of CH7I_STORY_SCRIPTS) STORY_SCRIPTS.add(id);

const tokine = SCRIPTS.c6_tokine || (() => []);
SCRIPTS.c6_tokine = Object.assign((x) => {
if (x.flag(C7S.kai) && !x.flag(C7I.snow)) return tokineSnow();
if (x.flag(C7I.snow) && !x.flag(ARRIVE7I)) return S('トキネ', 'シロガネ地方の、竜守りの村の外で、砂時計を使ってみてね。', 'あったかくして、行ってらっしゃい。');
return tokine(x);
}, tokine);

applyC7iSide(SCRIPTS);
}
