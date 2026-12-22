



import {
LAB_FLAGS, WARP_FLAGS, REST_FLOORS, LAB_NAMES, FLOOR_POS, CITY_POS, ringPos, labMapId, LAB_FLOORS,
} from '../maps/labyrinth.js?v=a8f9a6908581';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const F = LAB_FLAGS;


export const LAB_STORY_SCRIPTS = ['lab_guards', 'lab_dragon'];



export function grantMedals(c, key, n, now = Date.now()) {
c.medalSpots = c.medalSpots && typeof c.medalSpots === 'object' ? c.medalSpots : {};
for (let i = 1; i <= n; i++) if (!c.medalSpots[`lab_${key}_${i}`]) c.medalSpots[`lab_${key}_${i}`] = now;
}
export function medalSteps(key, n) {
return [
['call', (run) => { grantMedals(run.init.char, key, n, run.world.now()); run.world.markDirty(); }],
['sfx', 'key'], ['say', null, `{name}は小さなメダルを${n}枚手に入れた！`],
];
}


function restFire() {
return [
...N('古代の休み所だ。', '石の台の上で、聖なる火が、優しくゆれている…。'),
['choice', '聖なる火で休む？', ['休む', 'やめる'], [
[['fade', 'out'], ['sfx', 'heal'], ['heal'], ['wait', 700], ['fade', 'in'],
...N('聖なる火が、ふわりと大きくなった…。\nみんなのHPとMPが、すっかり回復した！'), ['church']],
[],
]],
];
}



const floorLabel = (k) => (k === 0 ? '砂の古代都市' : `地下${k}階`);
function ringDest(k) {
const r = ringPos(k);
return ['teleport', labMapId(k), r.x + 0.5, r.y + 1.6, 'down'];
}
export function ringSteps(x, n) {
const out = [];
const lit = n === 0 || x.flag(WARP_FLAGS[n]);
if (!lit) {
out.push(['sfx', 'sparkle'], ['flag', WARP_FLAGS[n]], ['sync'], ['flash'],
...N('足元の、古い転送の門に、光がともった！', '（砂の古代都市の転送の門から、この階へ一気に来られるようになった！）'));
}
const dests = [0, ...REST_FLOORS].filter((k) => k !== n && (k === 0 || x.flag(WARP_FLAGS[k])));
if (!dests.length) {
out.push(...N('古い転送の門だ。', 'まだ、どこにもつながっていない…。\n（大迷宮の地下3階・6階・9階にも、同じ門があるらしい）'));
return out;
}
out.push(...N('古い転送の門が、青白く光っている…。'));
out.push(['choice', 'どこへ行く？', [...dests.map(floorLabel), 'やめる'], [
...dests.map((k) => [['sfx', 'spell'], ['fade', 'out'], ringDest(k), ['fade', 'in'], ...N(`${floorLabel(k)}の転送の門に着いた。`)]),
[],
]]);
return out;
}


const ENTER = {
1: () => [
...N('長い石の階段を下りると、大きな通りが続いていた…。', '馬車が何台もならんで通れそうな、広い石畳の道だ。'),
...N('（ここは魔物が出る。古代の大迷宮は、地下10階まであるらしい）'),
],
2: () => N('大きな石のとびらが、南への道をふさいでいる…。', '東と西に、何かがありそうだ。'),
3: () => N('優しい光が見える…。', '（この階には、休み所と転送の門があるようだ）'),
4: () => N('ザザザザ…。', '大きな砂の川が、東へ向かって流れている…！'),
5: () => [
...N('かべいちめんに、絵が刻まれている…。'),
...N('はいはいする赤ん坊の絵。\n2本の足で歩く大人の絵。\nつえをついて歩く、年寄りの絵…。'),
],
6: () => N('古い本棚が、ずらりとならんでいる…。', '（この階にも、休み所があるようだ。だれかの話し声も聞こえる…？）'),
7: () => N('まっくらだ…。', '自分の足元しか見えない…。\n（はぐれないように、気を付けて進もう）'),
8: () => N('ガシャン…ガシャン…。', '通路のおくから、重いよろいの音がひびいてくる…。'),
9: () => [
...N('ひんやりとした空気…。', '通路に、とても大きな竜の骨が横たわっている…！'),
...N('（この階には、最後の休み所がある。下の階には、何かがねむっているようだ…）'),
],
10: () => [
['bgm', null],
...N('階段を下りきると、大きな広間に出た…。', '広間の奥で、山のように大きな何かが、ゆっくりと息をしている…。'),
['bgm', 'resume'],
],
};

function enterScript(n) {
return () => [...ENTER[n](), ['flag', `lab_b${n}_seen`]];
}


function dragonEvent() {
const P = FLOOR_POS[10];
return [
['bgm', null],
['look', P.dragon.x + 0.5, P.dragon.y],
...N('ゴオオ……ゴオオ……', '大きな竜が、丸くなってねむっている…。', 'こはく色のうろこが、ゆっくりと光ったり、消えたりしている…。'),
['shake'], ['sfx', 'rumble'],
...N('…竜の目が、ゆっくりと開いた！'),
...S('古竜オルドラ', '……だれだ。\nわたしのねむりを、さますのは……。'),
...S('古竜オルドラ', 'わたしはオルドラ。\nこの古代都市カルナを、千年の間守ってきた竜だ。'),
...S('古竜オルドラ', '都市の人びとは、とうにいなくなった。\nそれでも、わたしは約束を守り、ここでねむってきた。',
'「いつか、本当に強い心を持つ者が来たら、わたしの力を渡せ」…と。'),
...S('古竜オルドラ', '紋章の子らよ。おまえたちの力、見せてもらおう。\n……手加減は、せぬぞ！'),
['showMon', 'old_dragon'],
['battle', 'lab_dragon'],
['bgm', null],
...N('古竜オルドラは、静かに目を閉じた…。'),
...S('古竜オルドラ', '……見事だ。', 'おまえたちの力は、一人の力ではない。\nたがいを信じ合う、きずなの力だ。'),
...S('古竜オルドラ', '約束どおり、わたしの力を分けよう。\nこのうろこを持っていけ。', '…鍛える者がいれば、よい武器になるだろう。'),
['item', 'old_dragon_scale', 1],
...S('古竜オルドラ', 'それから、空のかなたへ旅立った、わが友…星の竜によろしくな。',
'空にうかぶ島が、少しずつ下りてきていると、地の底でも感じる…。\n大きなことが、また起こるのかもしれぬ。'),
['flag', F.boss], ['sync'],
...N('（広間に、宝箱が現れた！）'),
['look'],
['bgm', 'resume'],
];
}

export const LAB_SCRIPTS = {

lab_isle_gate: (x) => (x.flag('c4_clear')
? N('古代都市の門だ。', '砂の下へ、広い石の階段が続いている…。')
: N('砂に半分うもれた、大きな石の門だ。', '（砂がつまっていて、今は通れない）')),


lab_city_enter: () => [
['bgm', null],
...N('門をくぐると、くずれた石の町が広がっていた…。', '大きな石の柱、かけた石像…。\n砂にうもれた、大昔の都市だ。'),
['bgm', 'resume'],
...S('学者の弟子ユスフ', 'あっ、あなたたちは…！\nピラミッドの時の、紋章の旅人さんですね！'),
...S('学者の弟子ユスフ', 'ここは「古代都市カルナ」。\n砂の国ができるより、ずっと前の都市です。',
'神殿の奥の階段から、地下の大迷宮へ下りられます。\n地下10階まであるそうですよ。'),
...S('学者の弟子ユスフ', '広場の西の「聖なる火」で、休んで記録もできます。\n東の「転送の門」は、迷宮のおくとつながっているらしいんです。'),
['flag', F.city],
],
lab_yusuf: (x) => {
if (x.flag(F.boss)) {
return S('学者の弟子ユスフ', 'ええっ！古竜オルドラに、認められたんですか！？\nすごい…ハサン先生に、早く知らせなくちゃ！',
'地下10階のかべの石板、写してきてもらえましたか？\n先生が、ずっと読みたがっていたんです。');
}
const far = REST_FLOORS.filter((k) => x.flag(WARP_FLAGS[k])).pop();
return [
...S('学者の弟子ユスフ', '大迷宮は、地下10階まであります。\n地下3階・6階・9階に、ここと同じ「休み所」と「転送の門」があるそうです。'),
...S('学者の弟子ユスフ', far ? `転送の門をくぐれば、地下${far}階まで一気に行けますよ。` : '一度その階の転送の門をふめば、ここから一気に行けるようになりますよ。',
'迷宮の中でも、馬車は一緒に入れます。\n広い通りが続いていますから。'),
...S('学者の弟子ユスフ', '一番下には、都市を守った竜がねむっているという言い伝えです。\n…導きの糸を、忘れずに！'),
];
},
lab_city_mural: () => [
...N('古いかべ画だ。', 'こはく色の大きな竜が、町の人たちと一緒に描かれている。'),
...N('かべ画の下に、文字が刻まれている。\n「古き竜オルドラ、カルナを守る。\n砂の海の嵐も、竜の前に静まる」'),
],
lab_city_statue: () => N('古代都市の番人の石像だ。', '台座に、文字が刻まれている。\n「下へ行く者よ。火で休み、門を覚えよ。\n一番の力は、仲間と合わせる力なり」'),
lab_rest: () => restFire(),
...Object.fromEntries([0, ...REST_FLOORS].map((n) => [`lab_ring${n}`, (x) => ringSteps(x, n)])),
...Object.fromEntries(Array.from({ length: LAB_FLOORS }, (_, i) => [`lab_enter${i + 1}`, enterScript(i + 1)])),


lab_b1_mural: () => [
...N('大きなかべ画だ。', '王様と竜が、ならんで大通りを歩いている。\nその後ろに、町の人たちの長い行列…。'),
...N('かべ画の下に、文字が刻まれている。\n「王と竜は、友であった。\n王がねむりについた日、竜もまた、地の底でねむりについた」'),
],


lab_plate_w: (x) => plate(x, 'w'),
lab_plate_e: (x) => plate(x, 'e'),
lab_b2_door: () => N('大きな石のとびらだ。', 'びくともしない…。\n（東と西の石のスイッチと、何か関係がありそうだ）'),


lab_sphinx: (x) => {
if (x.flag(F.sphinx)) return N('スフィンクスの石像だ。', 'もう、何も言わない…。\n宝物庫のとびらは、開いている。');
const right = [
...S('スフィンクスの石像', '……見事だ。', '赤ん坊は4本の足ではい、大人は2本の足で歩き、\n年よりはつえをついて、3本の足で歩く。', 'それは「人」だ。'),
['sfx', 'door'], ['shake'],
['flag', F.sphinx], ['sync'],
...N('ゴゴゴゴ…！', '宝物庫のとびらが、ゆっくりと開いた！'),
];
const wrong = [
...S('スフィンクスの石像', 'ちがう！'),
['sfx', 'dark'], ['shake'],
...N('石像の目が赤く光った！', '周りの石が動き出し、ゴーレムになった！'),
['battle', 'lab_sphinx_guard'],
...N('（もう一度、スフィンクスのなぞに答えられそうだ。\nこの階のかべ画が、ヒントになるかもしれない）'),
];
return [
...S('スフィンクスの石像', 'われは、宝物庫の番人。\n宝がほしくば、なぞに答えよ。'),
...S('スフィンクスの石像', '「朝は4本の足、昼は2本の足、\n夜は3本の足で歩くもの。それは何か？」'),
['choice', '答えは？', ['ライオン', '人', 'ラクダ', 'やめる'], [wrong, right, wrong, []]],
];
},


lab_books: () => N('古い本棚だ。', '石の板の本に、こう書いてある。\n「竜のうろこは、鉄よりかたく、羽よりかるい。\n鍛えれば、竜のように光る武器となる」'),


lab_guards: (x) => (x.flag(F.guards) ? [] : [
['bgm', null],
...N('ガシャン…！', '通路をふさいでいた、古いよろいが動き出した！'),
...S('古代の番兵', 'ココヨリ下ハ…竜ノ…ネドコ…。', '力ナキ者ハ…トオサヌ…！'),
['battle', 'lab_guardians'],
['bgm', null],
...N('古代の番兵は、くずれおちた…。', '番兵のよろいのおくから、小さな光が、下の階へ吸い込まれていった…。'),
['flag', F.guards], ['sync'],
['bgm', 'resume'],
]),


lab_b9_mural: () => [
...N('竜を描いたかべ画だ。'),
...N('かべ画の下に、文字が刻まれている。\n「竜、大きく息をすうとき、みな身を守れ。\n竜、しっぽをかかげるとき、つるぎをおさめ、呪文を唱えよ」'),
...N('「竜は、氷をきらう」'),
],


lab_dragon: (x) => (x.flag(F.boss) ? [] : dragonEvent()),
lab_dragon_after: () => [
...S('古竜オルドラ', 'おまえたちの旅に、星の光があらんことを。'),
['choice', 'オルドラの背中で、地上へ送ってもらう？', ['送ってもらう', 'やめる'], [
[['fade', 'out'], ...N('オルドラは、大きなつばさで、みんなを包み込んだ…。'),
['teleport', 'lab_city', CITY_POS.ring.x - 2.5, CITY_POS.ring.y + 1.5, 'down'], ['fade', 'in'], ...N('気がつくと、砂の古代都市の広場にいた。')],
[],
]],
],

lab_tablet: (x) => {
if (!x.flag(F.boss)) return N('かべに、大きな石板がはめこまれている。', '古い文字がびっしりと刻まれているが、\n大きな竜がねむっていて、近づけない…。');
if (x.flag(F.tablet)) return N('大きな石板だ。', '（石板の文字は、もう写した。学者ハサンに届けよう）');
return [
...N('かべに、大きな石板がはめこまれている。', '古い文字が、びっしりと刻まれている…。'),
...N('{name}は、石板の文字を、丁寧に紙に写した。'),
['item', 'tablet_copy', 1],
['flag', F.tablet],
...N('（学者のハサンなら、この文字が読めるかもしれない）'),
];
},
};


function plate(x, side) {
const mine = side === 'w' ? F.plateW : F.plateE;
const other = side === 'w' ? F.plateE : F.plateW;
if (x.flag(mine)) return [];
const steps = [['sfx', 'door'], ['flag', mine], ['sync'], ...N('カチッ…。', '足元の石のスイッチが、しずんだ！')];
if (x.flag(other)) {
steps.push(['sfx', 'rumble'], ['shake'], ['flag', F.door2], ['sync'], ...N('ゴゴゴゴ…！', '2つのスイッチがそろった！\n南の大きな石のとびらが開いた！'));
} else {
steps.push(...N(`（${side === 'w' ? '東' : '西'}にも、同じスイッチがあったはずだ）`));
}
return steps;
}

export { LAB_NAMES };
