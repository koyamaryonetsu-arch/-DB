









import { DUNA_POS, CASTLE_PLATES, CASTLE_GATE_FLAG, SANDSEA_POS } from '../maps/duna.js?v=9cac4326539a';
import { GUESTS } from './shops.js?v=9cac4326539a';
import { CH4_GUESTS } from './items-ch4.js?v=9cac4326539a';
import { innSteps } from './inn.js?v=9cac4326539a';


Object.assign(GUESTS, CH4_GUESTS);

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);

const C = (p) => [p.x + 0.5, p.y + 0.5];




export const DUNA_STEPS = ['c4_duna', 'c4_sara', 'c4_castle', 'c4_ship', 'c4_whale'];



export const DUNA_OBJ = {
duna: '砂の港ドゥナの「かしらの館」（広場の東）で、砂の海賊のかしらバルガに会おう',
sara: '町の東の門を出て、がけの道を北へ。「砂の古城」から、ぬすまれた「船のかじ」を取り戻そう',
castlegate: '鉄のこうしが開いた！北の階段から、砂の古城の2階へ上ろう',
castle: '取り戻した船のかじを、ドゥナのかしらバルガ（かしらの館）に届けよう',
ship: 'さんばしの先の「すなかぜ号」で砂の海へ。真ん中の「クジラのねどこ」をめざそう',

whale: 'ドゥナのさんばしで待つサラに、声をかけよう（砂クジラの力は、もどったかな？）',
};


export const DUNA_STORY_SCRIPTS = [
'c4_duna_arrive', 'c4_barga', 'c4_castle_enter', 'c4_castle2_enter', 'c4_castle_plate', 'c4_rudder_event', 'c4_rudder',
'c4_sand_ship', 'c4_sea_to_duna', 'c4_whale_event',
];



function bargaFirst() {
const [s0x, s0y] = [DUNA_POS.barga.x + 4.5, DUNA_POS.barga.y + 1.5];
const [s1x, s1y] = [DUNA_POS.barga.x + 2.5, DUNA_POS.barga.y + 1.5];
return [
['bgm', null],
...S('かしらバルガ', '…おまえたちか。王国の手紙を持ってきたというのは。'),
...N('（女王様の手紙を、バルガにわたした…）'),
['takeItem', 'queen_letter'],
...N('バルガは、だまって手紙を読んでいる…。'),
...S('かしらバルガ', '「砂の海賊のみなさんに、あやまらなければ」…だと？', '…フン。口だけなら、何とでも言える。'),
...S('かしらバルガ', 'ひと月前、王国はおれたちに罪をきせて、国から追い出した。\n…おれの妻のミラが、守り星と一緒に消えたってのにな。',
'王国のやつらは、ミラを探すどころか、\nおれたちを「泥棒」とよんだんだ！'),
...S('かしらバルガ', '帰んな。王国の者の手は、かりねえ。'),
['hideNpc', 'sara_duna'],
['actor', 'sara_c', { sprite: 'sara', x: s0x, y: s0y, dir: 'left' }],
...S('少女の声', '待って、父さん！'),
['move', 'sara_c', [[s1x, s1y]]],
['face', 'sara_c', 'left'],
['if', (y) => y.flag('c4_sara_seen'), S('サラ', 'あんたたち…王都で会った…！'), []],
...S('サラ', '父さん、聞いて！\nネフィは…女王は、ずっと大臣に操られてたんだよ。', 'この人たちが、ネフィを助けてくれたんだ！'),
...S('かしらバルガ', '…サラ。'),
...S('サラ', '母さんは、水の神殿にいたの。きっと、まだ生きてる。', 'あたし、この人たちと一緒に、母さんを探しに行く！'),
...S('かしらバルガ', '……。'),
...S('かしらバルガ', '…よかろう。そこまで言うなら、試してやる。'),
...S('かしらバルガ', 'おれたちの砂の船「すなかぜ号」の、船のかじがぬすまれちまってな。\n東の「砂の古城」に住みついた、魔物どものしわざだ。'),
...S('かしらバルガ', 'かじを取り戻してきたら、話を聞いてやる。\n…それができなきゃ、口だけのやつらと同じだ。'),
...S('サラ', 'あたしも行く！古城への道なら、あたしが知ってる。', 'あたしはサラ。ムチなら、だれにも負けないよ！'),
['remove', 'sara_c'],
['sync'], ['guest', 'sara'], ['sfx', 'join'],
...N('サラが仲間に加わった！'),
['flag', 'c4_sara'], ['sync'],
...S('かしらバルガ', '東の門の見張りには、話を通しておく。\n…サラ。むちゃは、するなよ。'),
['bgm', 'resume'],
['objective', DUNA_OBJ.sara],
];
}


function bargaAccept() {
return [
['bgm', null],
...S('サラ', '父さん！見て、船のかじ…取り戻してきたよ！'),
...N('（船のかじを、バルガにわたした…）'),
['takeItem', 'ship_rudder'],
...S('かしらバルガ', '…！まちがいねえ。すなかぜ号のかじだ…。'),
...S('サラ', 'この人たちが、古城の魔物をやっつけて、取り戻してくれたんだよ！'),
...S('かしらバルガ', '……。'),
...S('かしらバルガ', '…むすめが、あんたたちを信じると言うなら。', '…いや。おれも、信じよう。\n王国の手紙じゃねえ。あんたたちの、その目をな。'),
['bgm', 'duna'],
...S('かしらバルガ', '水の守り星と、ミラは…きっと、砂の海の底の「砂の底の神殿」だ。\nおれたち砂の海賊が、ずっと昔から守ってきた、古い神殿よ。'),
...S('かしらバルガ', 'だが、神殿は砂の海の底にしずんでいて、\n入口の場所は、もう、だれも知らねえ…。'),
...S('かしらバルガ', 'それに、ひと月前から、砂の海の主「砂クジラ」が暴れだしてな。\n砂の海の真ん中の「クジラのねどこ」には、だれも近づけねえ。', '…もしかしたら、そこに何かあるのかもしれん。'),
['sfx', 'key'],
...S('かしらバルガ', 'すなかぜ号に、かじをつけておいた。\nさんばしの先の船に話しかければ、いつでも砂の海へ出られる。'),
...S('かしらバルガ', 'サラ。この人たちを、たのんだぞ。'),
...S('サラ', '任せて、父さん！'),
...N('（すなかぜ号で、砂の海へ出られるようになった！）'),
['flag', 'c4_ship'], ['sync'],
['bgm', 'resume'],
['objective', DUNA_OBJ.ship],
];
}

function bargaTalk(x) {
if (!x.flag('c4_sara')) return bargaFirst();
if (!x.flag('c4_castle')) {
return S('かしらバルガ', '砂の古城は、町の東の門を出て、がけの道を北だ。', 'ぬすまれた船のかじを取り戻してこい。\n…話は、それからだ。');
}
if (!x.flag('c4_ship')) return bargaAccept();
if (!x.flag('c4_whale')) {
return S('かしらバルガ', 'すなかぜ号は、さんばしの先につないである。',
'砂クジラは、ひと月前から、ずっとあれくるっている。\n砂にもぐったら、どこから飛び出してくるか分からねえ。気をつけろよ。');
}
return S('かしらバルガ', '砂の底の神殿の入口は、クジラのねどこの下か…。', 'ミラ…。待っていろ。\n必ず、迎えに行く。');
}




const OPEN_GATE = () => [
['sfx', 'click'],
...N('2つの石の板が、同時にゴトン…としずんだ！'),
['flag', CASTLE_GATE_FLAG], ['sync'],
['sfx', 'door'], ['shake'],
...N('ゴゴゴゴ…！北の鉄のこうしが、ゆっくりと上がっていく！'),
['objective', DUNA_OBJ.castlegate],
];

export async function castlePlates(run) {

const { people: all, helpers } = run.partyNow();
const people = all.filter((m) => m.inWorld && m.map === 'sand_castle1');
const onPlate = CASTLE_PLATES.map(([px, py]) => people.find((m) => Math.floor(m.x) === px && Math.floor(m.y) === py) || null);
const players = onPlate.filter(Boolean).length;
if (!players) return;
if (players >= CASTLE_PLATES.length) {
await run.runSteps(OPEN_GATE());
return;
}
const [ox, oy] = CASTLE_PLATES[onPlate.findIndex((m) => !m)];

if (people.length >= 2) {
await run.runSteps(N('石の板が、ゴトン…としずんだ。', '（反対側の石の板にも、だれかが乗らないと…！\n家族のもう1人に、ふんでもらおう）'));
return;
}

const sara = helpers.find((h) => h.id === CH4_GUESTS.sara.id);
const helper = sara || helpers[0];
if (!helper) {
await run.runSteps(N('石の板が、ゴトン…としずんだ。', 'しかし、何も起こらない…。',
'（1人では、2つの板を同時にふめない。\n仲間を連れてこよう。酒場や「仲間」のメニューで、仲間を集められるよ）'));
return;
}
if (helper === sara) {
await run.runSteps([
...N('石の板が、ゴトン…としずんだ。'),
...S('サラ', 'もう1つの板は、あたしに任せて！'),
['actor', 'sara_c', { sprite: 'sara', x: ox + 0.5, y: oy + 0.5, dir: 'up' }],
['look', ox + 0.5, oy + 0.5],
['sfx', 'whip'],
...N('サラはムチを柱にまきつけて、ひらりと反対側の板に飛びうつった！'),
...OPEN_GATE(),
['remove', 'sara_c'],
['look'],
]);
return;
}
await run.runSteps([...N('石の板が、ゴトン…としずんだ。', `${helper.name}が、反対側の石の板に乗った！`), ...OPEN_GATE()]);
}


function rudderEvent() {
return [
['bgm', null],
...N('部屋の奥に、大きな船のかじが立てかけてある！'),
...S('サラ', 'あった！すなかぜ号のかじだ！'),
['sfx', 'rumble'], ['shake'],
...N('そのとき、かじの両わきのよろいが、ギギギ…と動き出した！'),
...S('古城のよろい', 'ガシャン…ガシャン…！\nタカラ…ワタサヌ…！'),
['battle', 'rudder_guard'],
['bgm', null],
...N('古城のよろいは、ガラガラとくずれおちた…。'),
['item', 'ship_rudder'],
['flag', 'c4_castle'], ['sync'],
...S('サラ', 'やった…！これで、父さんも分かってくれるはず！', '早く、ドゥナへもどろう！'),
['bgm', 'resume'],
['objective', DUNA_OBJ.castle],
];
}


const toSandSea = () => [
['sfx', 'door'], ['fade', 'out'],
['teleport', 'sand_sea', SANDSEA_POS.arrive.x, SANDSEA_POS.arrive.y, 'down'],
['bgm', 'sand_sea'], ['fade', 'in'],
];


function whaleEvent() {
const [nx, ny] = C(SANDSEA_POS.nest);
return [
['bgm', null],
['shake'],
...N('とつぜん、砂の海が大きくうねった…！'),
...S('サラ', 'なに、これ…！？\n砂の下に、何か大きなものがいる！'),
['look', nx, ny],
['sfx', 'rumble'], ['shake'],
['showMon', 'sand_whale'],
...N('ザバアアン…！', '砂の中から、山のように大きなクジラが飛び出した！'),
...S('サラ', '砂クジラ…！砂の海の主だよ！', 'でも、目が赤く光ってる…！\nいつもの、優しい砂クジラじゃない！'),
...S('砂クジラ', 'グオオオオ…ン……！'),
['showMon', null],
['look'],
...S('サラ', '来るよ！すなかぜ号の上で、迎えうつしかない！'),
['bgm', 'whale'],
['battle', 'sand_whale'],
...whaleAfter(),
];
}


function whaleAfter() {
const [nx, ny] = C(SANDSEA_POS.nest);
return [
['bgm', null],
...N('砂クジラは、大きく体をふるわせると――', '赤く光っていた目が、ゆっくりと、おだやかな青にもどっていった…。'),
['flag', 'c4_whale'], ['sync'],
['look', nx, ny],
['bgm', 'sand_sea'],
...S('砂クジラ', '…わたしは…何を…。', '…そうか。ひと月前、水鏡の魔人のあやしい歌を聞いてから、\nずっと、悪い夢を見ていたようだ…。'),
...S('砂クジラ', '小さき者たちよ。わたしを止めてくれたこと、礼を言う。'),
...S('サラ', '砂クジラ…！母さんを…水のみこのミラを、知らない？'),
...S('砂クジラ', 'みこ…。ひと月前の夜、水鏡の魔人が、青く光る星と、\n1人のみこをつれて、砂の海の底へしずんでいった…。'),
...S('砂クジラ', '砂の底の神殿の入口は、わたしがねむっていた所の下だ。\nあの魔人は、わたしを操って、入口の番をさせていたのだ。'),
...S('砂クジラ', '…だが、わたしの体には、まだ魔人の呪いが残っている。\n力がもどるまで、少し時を待ってくれ。',
'その時は、わたしが、そなたたちを神殿へ導こう。'),
...S('サラ', '母さん…やっぱり、生きてるんだ…！', '待っててね、母さん。きっと、助けに行くから！'),
['look'],
...whaleHome(),
];
}


function whaleHome() {
const [px, py] = [DUNA_POS.pierTop.x + 0.5, DUNA_POS.pierTop.y + 4.5];
return [
['fade', 'out'],
...N('――すなかぜ号は、ドゥナの港へもどった。'),
['teleport', 'duna', px, py, 'up'],
['hideNpc', 'sara_pier'],
['actor', 'barga_c', { sprite: 'barga', x: px, y: py - 3, dir: 'down' }],
['actor', 'sara_c', { sprite: 'sara', x: px + 1, y: py - 1, dir: 'down' }],
['bgm', 'duna'],
['fade', 'in'],
...S('かしらバルガ', '…砂クジラが、正気にもどっただと！？', '…そうか。砂の底の神殿の入口は、クジラのねどこの下…。'),
...S('かしらバルガ', 'ミラ…。待っていろ。\n必ず、迎えに行く。'),
...S('かしらバルガ', 'あんたたちには、礼を言わなきゃならねえ。\n…女王への手紙の返事は、いつか、おれが自分で届けるとしよう。'),
...S('サラ', 'あたしは、ここで父さんたちと、船の準備をしておく。\n砂クジラの力がもどって、神殿へ行く時は…また、声をかけてね！'),
['sync'], ['unguest', 'sara'],

['move', 'sara_c', [[DUNA_POS.pierTop.x + 1.5, DUNA_POS.pierTop.y + 2.5]]],
['remove', 'sara_c'], ['hideNpc', 'sara_pier', false],
['move', 'barga_c', [[px, py - 6]]],
['remove', 'barga_c'],
['bgm', 'resume'],
['objective', DUNA_OBJ.whale],
];
}


export const DUNA_SCRIPTS = {

c4_duna_arrive: () => [
['bgm', 'duna'],
...N('砂の港ドゥナに着いた！', '町の南には、金色の砂の海が、どこまでも広がっている…。\nさんばしの先には、大きな砂の船がうかんでいる！'),
...S('砂の海賊', 'おい、見ろよ…。王国から来たやつらだ。'),
...S('砂の海賊', 'フン。かしらが、手紙を持ってきたやつに会ってやるとさ。\nかしらの館は、広場の東だ。…へんなまねをしたら、ただじゃすまねえぞ。'),
['flag', 'c4_duna_seen'],
],
c4_barga: (x) => bargaTalk(x),

c4_sara_duna: (x) => S('サラ', x.flag('c4_sara_seen') ? 'あんたたち…王都で会った…！？' : 'あんたたち、だれ？', '…父さんに用があるなら、そこの机の前で話して。'),

c4_sara_after: () => S('サラ', '砂クジラの力がもどったら、すぐに神殿へ行こうね！', '母さん…待っててね。\nあたし、ここで船の準備をして待ってるから！'),


c4_d_gate: (x) => {
if (x.flag('c4_whale')) return S('砂の海賊', '砂クジラが正気にもどったって！？\n…あんたたちには、かなわねえな。');
if (x.flag('c4_castle')) return S('砂の海賊', '古城からかじを取り戻したって？\n…あんたたち、口だけじゃねえんだな。');
if (x.flag('c4_sara')) return S('砂の海賊', 'サラがついて行くなら、まあ、いいだろう…。', '古城の魔物は手ごわいぞ。気をつけな。');
return S('砂の海賊', 'ここは砂の海賊の港、ドゥナだ。', '王国の者が、何の用だ。…かしらの館は、広場の東だよ。');
},

c4_d_eastgate: () => [
...N('東の門には、カギがかかっている。'),
...S('門の向こうの声', 'この先は、砂の古城への道だ。\nかしらの許しがなきゃ、通せねえ。'),
],
c4_d_east: (x) => {
if (x.flag('c4_castle')) return S('見張りの海賊', '船のかじを取り戻したのか！やるじゃねえか。');
return S('見張りの海賊', 'かしらから話は聞いてる。\nこの道を北へ行けば、砂の古城だ。',
'古城の中には、2つの石の板を同時にふまないと開かない、\n鉄のこうしの門があるらしいぜ。');
},
c4_inn_duna: (x) => innSteps('宿屋のおかみ', 60, x),
c4_shop_duna: () => [['shop', 'duna_item']],
c4_d_hall1: (x) => (x.flag('c4_whale')
? S('海賊のガブ', '砂クジラが、正気にもどったんだってな！\n今夜は、うたげだ！')
: S('海賊のガブ', '砂の海には、砂ザメが出るんだ。\nせびれだけ出して、砂の中を泳ぎ回ってる。', 'やつらは、雷に弱いぜ。')),
c4_d_hall2: (x) => (x.flag('c4_sara')
? S('海賊のミーシャ', 'サラは、ミラさまのむすめなんだ。\nミラさまは、砂の海賊の一族から出た、水のみこなのさ。', 'サラのこと、たのんだよ。')
: S('海賊のミーシャ', '王国の者が、何の用？', '…あたしたちは、何もぬすんじゃいない。\nミラさまだって、守り星を守ろうとして…。')),
c4_d_oldman: (x) => (x.flag('c4_whale')
? S('年寄りの海賊', '砂クジラが、正気にもどったか…。\nよかった…。本当に、よかった…。')
: S('年寄りの海賊', '砂の海の主、砂クジラは、\n昔から、砂の海の底の神殿を守ってきたんじゃ。', 'そのクジラが、暴れるとは…。\n何か、悪いものにとりつかれたにちがいない。')),
c4_d_kid: (x) => (x.flag('c4_sara')
? S('海賊の子ども', 'サラねえちゃんのムチ、すごいんだよ！\n高い屋根にだって、ひょいって上っちゃうんだ！')
: S('海賊の子ども', 'おまえたち、王国の人？', '…父ちゃんが、王国の人と話しちゃだめって。')),
c4_d_wright: (x) => (x.flag('c4_ship')
? S('船大工のドック', 'すなかぜ号のかじは、しっかりつけといたぜ。', '砂の上を、すべるように走るんだ。\n砂の海の小島には、宝箱がのっているらしいぞ。')
: S('船大工のドック', 'すなかぜ号は、おれが作った砂の船よ。\n…だが、かじがなきゃ、ちっとも動かねえ。', 'かじをぬすんでいったのは、古城の魔物どもだ。')),
c4_d_mate: (x) => {
if (x.flag('c4_whale')) return S('副長のガロ', '砂クジラを止めてくれたんだな…。\n砂の海の男として、礼を言うぜ。');
if (x.flag('c4_ship')) {
return S('副長のガロ', '砂クジラは、砂にもぐると、攻撃が届かねえ。', '砂がもり上がったら、すぐに飛び出してくる合図だ。\nみんなで身を守れ！雷と氷が、よく効くはずだ。');
}
return S('副長のガロ', '砂クジラは、もともとはおとなしいやつだったんだ。\n…ひと月前から、急に暴れだしてな。');
},
c4_d_fisher: (x) => (x.flag('c4_ship')
? S('砂の海の漁師', '砂の海の小島には、宝箱がのっているらしいぜ。\nすなかぜ号で、探してみな！')
: S('砂の海の漁師', '砂クジラが暴れてから、\n砂の海に、漁に出られなくなっちまった…。')),


c4_castle_enter: () => [
['bgm', 'sand_castle'],
...N('砂の古城に入った…。', 'ひんやりとした空気。\n古い石のかべに、たいまつの火がゆれている…。'),
...S('サラ', 'ここは昔、砂の海を見張るお城だったんだって。\n今は、魔物のすみかだけど…。'),
['flag', 'c4_castle_seen'],
],

c4_castle_plate: Object.assign(() => [['call', castlePlates]], { sameMap: true }),
c4_castle_gate: (x) => (x.flag(CASTLE_GATE_FLAG) ? [] : N('鉄のこうしが、がっちりと閉ざされている…。',
'（北の広間の、西と東のすみに、石の板があった。\n2つの板を同時にふめば、開くのかもしれない）')),
c4_castle2_enter: () => [
...N('上の方から、ガシャン…ガシャン…と、よろいの音がひびいてくる…。'),
...S('サラ', '船のかじは、きっと北の奥の部屋だよ。\n…気をつけて。'),
['flag', 'c4_castle2_seen'],
],
c4_rudder_event: (x) => (x.flag('c4_castle') ? [] : rudderEvent()),
c4_rudder: (x) => (x.flag('c4_castle') ? [] : rudderEvent()),


c4_sand_ship: (x) => {
if (!x.flag('c4_ship')) {
return N('大きな砂の船だ。「すなかぜ号」と書いてある。',
x.flag('c4_castle') ? '（船のかじを、かしらバルガに届けよう）' : '…よく見ると、船のかじがついていない。');
}
return [
['choice', 'すなかぜ号で、砂の海へ出る？', ['出航する', 'やめる'], [
[...toSandSea(), ['if', (y) => !y.flag('c4_sailed'), [
...N('すなかぜ号は、砂の海へ滑り出した！', '（砂の上では、行きたい方へそのまま進めるよ。\n「クジラのねどこ」は、砂の海の真ん中だ）'),
['flag', 'c4_sailed'],
], []]],
[],
]],
];
},
c4_sea_to_duna: () => [
['choice', 'ドゥナの港にもどる？', ['もどる', 'やめる'], [
[['fade', 'out'], ['teleport', 'duna', DUNA_POS.ship.x, DUNA_POS.ship.y - 2, 'up'], ['bgm', 'duna'], ['fade', 'in']],
[],
]],
],
c4_whale_event: (x) => (x.flag('c4_whale') ? [] : whaleEvent()),

c4_whale_talk: () => S('砂クジラ', '砂の底の神殿の入口は、この下だ…。', 'わたしの力がもどるまで、もう少し待ってくれ。\nその時は、そなたたちを神殿へ導こう。'),
};


export const DUNA_TARGETS = {
[DUNA_OBJ.duna]: [{ npc: 'barga' }],
[DUNA_OBJ.sara]: [{ map: 'duna', x: DUNA_POS.castleDoor.x, y: DUNA_POS.castleDoor.y }, { map: 'sand_castle1', x: 15, y: 3 }],
[DUNA_OBJ.castlegate]: [{ npc: 'ship_rudder' }],
[DUNA_OBJ.castle]: [{ npc: 'barga' }],
[DUNA_OBJ.ship]: [{ npc: 'sand_ship' }, { map: 'sand_sea', x: SANDSEA_POS.nest.x, y: SANDSEA_POS.nest.y }],
[DUNA_OBJ.whale]: [{ npc: 'sara_pier' }],
};


export const DUNA_TALK = {
[DUNA_OBJ.duna]: {
self: '門が開いた。谷を下りれば、砂の港ドゥナだ。かしらバルガの館は、広場の東らしい。',
bold: 'やっと入れてもらえたな。かしらってのに、会いに行こうぜ。広場の東の館だ。',
kind: '海賊のみなさん、王国をとてもうらんでいるのですね…。かしらさんの館は、広場の東だそうです。',
kid: '海賊の町だ！かしらさんのお家は、広場の東だって！',
},
[DUNA_OBJ.sara]: {
self: '砂の古城は、町の東の門を出て、がけの道を北だ。中には、2つの石の板を同時にふむしかけがあるらしい。家族なら2人で、一人ならサラが手伝ってくれる。',
bold: 'かじを取り返して、海賊どもを見返してやろうぜ！古城は東の門から北だ。石の板は、2人で同時にふむんだってよ。',
kind: 'サラさんと、一緒に古城へ行きましょう。2つの石の板は、同時にふまないと開かないそうです。一人の時は、サラさんがもう1つをふんでくれますよ。',
kid: 'サラと一緒に古城へ行こう！石の板は、2つ同時にふむんだって！',
},
[DUNA_OBJ.castlegate]: {
self: 'こうしが開いた。北の階段から2階へ。船のかじは、奥の部屋にあるはずだ。古城のよろいには、雷が効く。',
bold: '開いたぜ！2階へ急ごう。よろいの魔物には、雷をおみまいしてやれ！',
kind: 'こうしが開きましたね。2階の奥に、かじがあるはずです。よろいの魔物は、雷に弱いそうですよ。',
kid: 'やったー！ガシャンって開いたね！2階へ行こう！',
},
[DUNA_OBJ.castle]: {
self: '船のかじを取り戻した。ドゥナのかしらの館へもどろう。',
bold: 'これで、かしらもだまっちゃいねえだろ。ドゥナへもどるぞ！',
kind: 'かじを取り戻せて、よかったですね。かしらさんに、届けましょう。',
kid: 'かじ、ゲット！かしらさんに見せに行こう！',
},
[DUNA_OBJ.ship]: {
self: 'すなかぜ号で、砂の海の真ん中の「クジラのねどこ」へ。砂クジラが砂にもぐったら、攻撃は届かない。砂がもり上がったら、身を守ろう。雷と氷が効く。',
bold: '砂クジラだろうが、なんだろうが、かかってこい！…だが、砂がもり上がったら、身を守れよ。でかいのが来るぞ。',
kind: '砂クジラが砂にもぐったら、攻撃が届きません。砂がもり上がってきたら、みんなで身を守りましょう。雷と氷の呪文が効くそうです。',
kid: '砂クジラが砂にもぐったら、どこにいるか分からないよ！砂がもり上がったら、みんなで身を守ろうね！',
},
[DUNA_OBJ.whale]: {
self: '砂の底の神殿の入口は、クジラのねどこの下。ドゥナのさんばしで待っているサラに、声をかけよう。神殿の中では、糸もルーラも使えない。薬草と魔法の聖水を、多めに持っていこう。',
bold: 'ミラさんは、まだ生きてる。サラに声をかけて、神殿へ乗り込むぞ！',
kind: 'サラさんのお母さん、きっと待っていますね。神殿へ行く時は、さんばしのサラさんに声をかけましょう。',
kid: 'サラのお母さん、助けに行こうね！さんばしのサラに、声をかけよう！',
},
};


export const DUNA_PROGRESS = [
['c4_duna', DUNA_OBJ.duna],
['c4_sara', DUNA_OBJ.sara],
[CASTLE_GATE_FLAG, DUNA_OBJ.castlegate],
['c4_castle', DUNA_OBJ.castle],
['c4_ship', DUNA_OBJ.ship],
['c4_whale', DUNA_OBJ.whale],
];
