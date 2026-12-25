// 第5部 第1章 第2幕「草の海」（第151回 物語の 係）※ ネタバレ注意（docs/plan-part5.md の 5。芯「大きいものは、こわいものではない」）
//   0 太鼓の 道しるべ（c15b_start）→ 1 見晴らし岩・名前（c15b_view）→ 2 首長の 群れ・ぬかるみの 子（c15b_herd。遊びは world/qv-scenes-c15b.js）
//   → 3 背中の 上の 1日（c15b_back）→ 4 渡り鳥の 岩（中ボス c15b_mid）→ 5 草が たおれた 丸い 所（ボス c15b_boss）→ 6 煙・足ぶみの あいさつ（c15_act2）
// きまり: 鉄の 足跡の ことと、相棒の わけは 書かない。相棒の 名前は '{buddy}'・場所は '{n:look1}'・主人公は '{name}'
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A, C15A_MAP } from '../maps/c15a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { GRASS_POS15A } from '../maps/c15a-rows.js';
import { PART5_C15C_OPEN, C15C_GO_OBJ } from '../maps/c15c-flags.js';
import { C15B, C15B_NEED, C15B_MAP, C15B_BATTLE, C15B_SHOWMON, C15B_MON_NAMES, C15B_TRACKS, C15B_ACT_TITLE, C15B_GO_OBJ, C15B_END_OBJ } from '../maps/c15b-flags.js';
import { QV_ITEM } from './qv-items.js';
import { C15B_MARK, C15B_LOOK, C15B_DIG } from '../maps/c15b-names.js';
import { SEA_POS15B, BACK_POS15B, ROCK_POS15B, NEST_POS15B } from '../maps/c15b-rows.js';
import { MONSTERS } from './monsters.js';
import { C15B_FUN } from './items-c15b.js';
import { mergeBossHints } from './boss-hints.js';
import { QV_HOOKS } from './quests-v2-scripts.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, WI = 'オオツバサ', DO = 'ドスン', KO = '？？？';
const { sea: SEA, back: BACK, rock: ROCK, nest: NEST } = C15B_MAP;
const P = SEA_POS15B, BP = BACK_POS15B, RP = ROCK_POS15B, NP = NEST_POS15B;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // 前の 文を 読み終わってから しるし（とちゅうで 切れたら、場面の はじめから）
const markNow = (f) => [['flag', f], ['sync']]; // 戦い・名前・ごほうびの すぐ あと（やり直すと 2回に なる・止まる 所）は 先に しるし
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const DON = (far = true) => [['sfx', far ? 'c15_dondoko_far' : 'c15_dondoko'], ...N('ドン、ドコ、ドン。')];

export const C15B_TITLE = { chapter: '第1章　初めての足跡', act: `第2幕　${C15B_ACT_TITLE}`, end: `第2幕　${C15B_ACT_TITLE}` };
export const C15B_OBJ = {
  go: C15B_GO_OBJ,
  start: '太鼓の鳴る方の、大きな岩に登ってみよう',
  view: '北西の、首長の広場へ行こう',
  near: '足音に合わせて、群れに近づこう',
  calm: 'せーので、子どもの首長を引っ張り上げよう',
  herd: '母さん首長に、話しかけよう',
  climb: '背中の上で、一日を過ごそう',
  back: '渡り鳥の岩の、上へ行こう',
  mid: '岩の北の、草が倒れた所へ行こう',
  boss: '北の草の向こうの、煙を見に行こう',
  act2: PART5_C15C_OPEN ? C15C_GO_OBJ : C15B_END_OBJ, // 第153回: 第3幕が 開いて いれば 第3幕の はじまりの 文
};
export const C15B_OBJ_ALL = Object.values(C15B_OBJ);
const ORDER = [[C15B.act2, 'act2'], [C15B.boss, 'boss'], [C15B.mid, 'mid'], [C15B.back, 'back'], [C15B_MARK.climb, 'climb'], [C15B.herd, 'herd'], [C15B_MARK.calm, 'calm'], [C15B_MARK.near, 'near'], [C15B.view, 'view'], [C15B.start, 'start']];
export const objective15b = (has) => C15B_OBJ[ORDER.find(([f]) => has(f))?.[1] || 'go'];
const objStep = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective15b((f) => !!c.flags?.[f])]]); }];

// ───── 0 太鼓の 道しるべ ─────
const drumScene = () => [
  ['bgm', null],
  ...N('草だ。右も、左も、前も。\n…上も草だ。'),
  ...S(SP, 'こんなに広いのに、\n自分の足しか、見えないね。'),
  ['wait', 600],
  ...DON(),
  ['wait', 500],
  ...S(NO, '太鼓だ。…どっちだ？'),
  ...N('{buddy}の耳がぴくんと動いた。\nひざの高さになった体で、前へ出る。'),
  ...DON(),
  ...S(CZ, 'お返事みたいに、鳴ってます！\n聞こえる方へ、行きましょう！'),
  ['bgm', C15B_TRACKS.title],
  ['chapter', C15B_TITLE.chapter, C15B_TITLE.act],
  ['bgm', C15B_TRACKS.sea],
  ...N('草をかき分けると、ぱさりと倒れた。\n後ろに、道が一本できている。'),
  ...S(CZ, '…わたしたちが歩いた所が、道になるんだ。\n地図職人、もう、いらないかも！'),
  ...S(NO, '迷ったら、自分の道をもどればいい。'),
  ...mark(C15B_MARK.first), ...mark(C15B.start),
  objStep(),
  ['bgm', 'resume'],
];

// 見た目の 品（items-c15b.js の C15B_FUN）を 別々の 所で 1つずつ（いっしょに いる 人 みんな・1人 1回）
//   葉っぱ … 東の 岩 / 綿毛 … 北の 岩 / 虫取りあみ … ひなに 虫を 3びき / ねこじゃらし … つりで 魚 / トンボの羽 … 埋まった 品 12 / ぬいぐるみ … ドスンと 話す
export const giveFun = (id) => ['call', async (run) => {
  const i = C15B_FUN.indexOf(id);
  const need = run.everyone.filter((m) => i >= 0 && !((Number(m.char.quests?.c15bFun) || 0) & (1 << i)));
  if (!need.length) return;
  for (const m of need) (m.char.quests ||= {}).c15bFun = (Number(m.char.quests.c15bFun) || 0) | (1 << i);
  await run.runSteps([['item', id, 1]]); // いっしょに 見て いる 人 みんなに
  run.world.markDirty();
}];
// ───── 1 見晴らし岩 ─────
const look1Scene = (x) => {
  const L = P.looks[0], name = [['nameLand', 'look1', {}], ...mark(C15B.view), objStep(), ['bgm', 'resume']];
  if (x.flag(C15B_MARK.far)) return [...S(CZ, 'この岩の、名前、\nまだ、決めてませんでした。'), ...name];
  return [
    ['c10Wide', true],
    ...N('草から顔が出た。\n…空だ。'),
    ['wait', 1200],
    ...S(SP, 'わあ…！　ぜーんぶ、草！'),
    ['look', L.x + 6, L.y + 6],
    ['wait', 1500],
    ...S(CZ, '見てください、あれ！\n草の中に、くねくねの、線が一本。'),
    ...N('歩いてきた道だ。\n遠回りも行き止まりも全部見える。'),
    ...S(NO, '…おれは、真っ直ぐ歩いてたつもりだぞ。'),
    ['wait', 600],
    ['look', L.x, L.y - 7],
    ['sfx', 'c15_stomp'],
    ...N('ずしん。\n北の方で大きな首が何本もゆれている。'),
    ...S(SP, '首長さんだ！\n…でも、同じ所を、ぐるぐるしてる。'),
    ...N('どどん。どどん。足を踏み鳴らしている。\nその真ん中で小さな首が一本、動かない。'),
    ...S(NO, '何か、あったな。'),
    ['c10Wide', false], ['look'],
    ...mark(C15B_MARK.far),
    ...S(CZ, '行きましょう！　…あ、その前に。\nもどって来られるように、この岩に、名前を！'),
    ...name,
  ];
};
// 遠くの けしき（画面の 上に 1まい絵。client/c15b-view.js の updateFar。だれも 名前を 言わない）
const farScene = (i) => [
  ['actor', 'far', { sprite: 'c15bx_none', x: P.looks[i].x + 0.5, y: P.looks[i].y - 3, dir: i === 1 ? 'left' : 'right', shadow: false }],
  ['wait', 2600],
  ...(i === 1 ? [
    ...N('東のはるか向こう。\n白い大きな輪が、いくつも並んでいる。'),
    ...S(CZ, '門…でしょうか。\n山より、大きいです。'),
    ...N('{buddy}は、そっちを見なかった。\nしっぽを足の間にはさんでいる。'),
  ] : [
    ...N('北のはるか向こう。\n赤い山と青い山が、背中合わせに立っている。'),
    ...S(SP, '片方は、けむり。片方は、きらきら。\n…お隣さん同士、なのかな。'),
    ...S(NO, '暑いのか寒いのか、はっきりしない所だな。'),
  ]),
  ['remove', 'far'],
];
const lookScene = (k, i) => (x) => (x.flag(C15B_MARK[`rock${i + 1}`]) ? [] : [
  ['c10Wide', true],
  ...N(i === 1 ? '東の岩の上だ。\n背中が、ぽかぽかする。' : '北の岩の上だ。\n遠くの草が、虹みたいに、波打っている。'),
  ['wait', 1000],
  ...farScene(i),
  ...S(CZ, i === 1 ? 'お昼寝に、ぴったり。\nここにも、名前を、付けますか？' : 'ここが、一番、遠くまで見えます。\n名前、付けますか？'),
  ['c10Wide', false],
  ['nameLand', k, { skip: true }],
  ...(i === 1 ? N('岩のくぼみに、丸い葉っぱが引っかかっていた。\n…頭にぴったりだ。') : N('綿毛がふわふわ集まってきた。\n…服みたいに体にくっついた。')), giveFun(i === 1 ? 'c15bf_leaf' : 'c15bf_fluff'),
  ...mark(C15B_MARK[`rock${i + 1}`]),
]);

// ───── 2 首長の 群れ ─────
const herdScene = () => {
  const B = P.baby;
  return [
    ['fade', 'out'], ['night', false], ['fade', 'in'], // 見せ場: いつ 来ても 明るい 朝（このあとは map.morning）
    ...N('草の海の向こうが明るくなった。\n…朝だ。'),
    ['look', B.x + 0.5, B.y + 0.5],
    ['c10Wide', true],
    ['wait', 900],
    ...N('ぬかるみに、子どもの首長がはまっている。\nひざまでどろの中だ。'),
    ...N('「ぴい」\n体のわりに小さな声だった。'),
    ['shake'], ['sfx', 'c15_stomp'],
    ...N('大人たちが、周りで足を踏み鳴らしている。\nどどん。どどん。'),
    ...S(SP, 'おこってるの…？'),
    ...S(NO, 'いや。…よく見ろ。\nひざが、ふるえてる。'),
    ...N('大きな体が四つ。\nみんな、どうしていいか分からないのだ。'),
    ...S(CZ, 'わたしたちが、こわいんでしょうか。\nこんなに、小さいのに？'),
    ['wait', 500],
    ...N('{buddy}が足踏みをした。\nドシンに合わせて、とん。'),
    ...N('ドシン。とん。\n…群れは{buddy}を見なかった。'),
    ...S(NO, '足音に、まぎれるのか。\nあいつらの一歩に、合わせて歩く。'),
    ...S(SP, 'ドシン、の時だけ、歩く。\n静かになったら、止まる！'),
    ['c10Wide', false], ['look'],
    ...mark(C15B_MARK.near),
    objStep(),
  ];
};
// 遊びの 間の 場面（world/qv-scenes-c15b.js から）
export const C15B_HOOKS = {
  calm: () => [
    ...N('大きな顔がすぐ目の前に下りてきた。\n息が温かい。草のにおいがする。'),
    ...N('鼻の先で、{name}の頭をちょんとおした。'),
    ...S(SP, '助けたいの。いい？'),
    ['fade', 'out'], ['sfx', 'c15_stomp'],
    ...mark(C15B_MARK.calm),
    ['fade', 'in'],
    ...N('ずしん。ずしん。\n群れが下がって道を開けた。'),
    ...N('踏み鳴らす足が止まっている。\n…みんな、こっちを見ている。'),
    ...S(NO, 'せーので、引くぞ。\n{buddy}、お前もだ。'),
    objStep(),
  ],
  pulled: () => [
    ['sfx', 'c15_stomp'], ['shake'],
    ...N('ずぼぼぼっ…すぽん！'),
    ['fade', 'out'],
    ...mark(C15B.herd),
    ['fade', 'in'],
    ...N('子どもの首長が転がり出た。\n全員どろだらけのしりもちだ。'),
    ['wait', 500],
    ...S(SP, 'あははは！　ノクト、顔！'),
    ...S(NO, 'お前もだ。'),
    ...N('子どもの首長は、ぶるぶるっと体をふった。\n…どろが、全部チズにかかった。'),
    ...S(CZ, '地図は…無事です！\nわたしは、無事じゃないです！'),
    ['wait', 600],
    ...N('母さん首長が、子どもの顔をゆっくりなめた。\nそれから、こっちを見て頭を下げた。'),
    objStep(),
  ],
  fed: () => [...N('おなかがいっぱいのひなが\n巣の下から何かを引っ張り出した。'), giveFun('c15bf_net')],
  fish: () => [...N('魚がふさふさの草をくわえていた。\n…ねこじゃらしだ。'), giveFun('c15bf_jarashi')],
  night: () => [
    ['c10Wide', true],
    ...N('日が草の海にしずんでいく。\n草の先が一本ずつ金色になった。'),
    ['wait', 1600],
    ...S(SP, 'わたしたち、どこに向かってるの？'),
    ...S(CZ, '分かりません。\n…地図を描く人が、分からないって、いいですね。'),
    ['wait', 700],
    ...N('ずしん。　…ずしん。\n首長の足音は、ゆりかごみたいに同じ速さだ。'),
    ['wait', 1200],
    ...N('一番星が出た。\n二番星が出たら、あとは数え切れなかった。'),
    ...S(NO, '下から見た時は、こわかったが。\n…上は、こんなに静かなんだな。'),
    ...N('{buddy}があくびをした。\nつられて、全員あくびをした。'),
    ['c10Wide', false],
  ],
  sleep: (again) => [
    ['choice', '倒れた草に、ねころがる？', ['ねる', 'もう少し、起きている'], [[
      ...N('{buddy}が一番先に丸くなった。\nとなりに{name}もねころがる。'),
      ['fade', 'out'], ['sfx', 'heal'], ['heal'],
      ...N('草の布団の下で、大きな心臓が\nとくん。　…とくん。'),
      ['wait', 1200],
      ['call', (run) => QV_HOOKS.scene(run, 'c15b_day', 'morn')],
      ['wait', 400], ['fade', 'in'], ['c10Wide', true],
      ...N('朝だ。\n草の海にもやがたまっている。'),
      ...N('その中から、首が一本、また一本。\nほかの群れも同じ方へ歩いている。'),
      ...S(SP, 'おはよう。\n…おはよーう！'),
      ...N('首長たちがこっちを向いて\nゆっくりまばたきをした。'),
      ['wait', 700],
      ...S(CZ, again ? 'おはようございます。\nぐるっと、一周、してきたみたいです。' : '岩が、見えます！　鳥が、いっぱい！\n…着いた、みたいです。'),
      ['c10Wide', false],
      ['fade', 'out'],
      ...(again ? downSteps() : [...mark(C15B.back),
      ['teleport', ROCK, RP.arrive.x + 0.5, RP.arrive.y + 0.5, 'up'],
      ['fade', 'in'],
      ...rockScene()]),
    ], N('もう少しだけ星を見ていよう。')]],
  ],
};
const motherTalk = (x) => (x.flag(C15B.back)
  ? [...N('母さん首長が頭を下げてくれた。'), ['choice', '背中に、乗せてもらう？', ['渡り鳥の岩へ', '背中で、のんびりする', 'やめておく'], [[['fade', 'out'], ['sfx', 'c15_stomp'], ['teleport', ROCK, RP.arrive.x + 0.5, RP.arrive.y + 0.5, 'up'], ['fade', 'in'], ...(x.flag(C15B_MARK.land) ? [] : rockScene())], [['fade', 'out'], ['call', (run) => { run.owner.qvAgain = 'c15b_day'; }], ['teleport', BACK, BP.arrive.x + 0.5, BP.arrive.y + 0.5, 'left'], ['fade', 'in'], ['bgm', C15B_TRACKS.back]], []]]]
  : [
    ...N('母さん首長は、頭を地面にぺたりと付けた。\n首が、長い長い坂道になった。'),
    ...S(SP, '…乗っていいの？'),
    ['choice', '首を、登ってみる？', ['登る', 'まだ、やめておく'], [[
      ['fade', 'out'],
      ...mark(C15B_MARK.climb),
      ['teleport', BACK, BP.arrive.x + 0.5, BP.arrive.y + 0.5, 'left'],
      ['fade', 'in'],
      ['bgm', C15B_TRACKS.back],
      ['c10Wide', true],
      ...N('首の坂を、登りきったら。\n…野原があった。'),
      ['wait', 1500],
      ...S(SP, 'お花、咲いてる！\n木も！　鳥さんの、おうちも！'),
      ...S(NO, '背中、だよな。ここ。'),
      ...N('ずしん。\n野原がゆらりと動き出した。'),
      ['wait', 800],
      ...S(CZ, '動く、野原…。\nこんなの、地図の、どこに描けば！'),
      ['c10Wide', false],
      objStep(),
    ], N('母さん首長は待っていてくれるようだ。')]],
  ]);
const rideTalk = () => [...N('母さん首長が、草を食べながら待っている。'), ['choice', '背中に、乗せてもらう？', ['首長の広場へ', 'やめておく'], [[['fade', 'out'], ['sfx', 'c15_stomp'], ['teleport', SEA, P.mother.x + 0.5, P.mother.y + 3.5, 'down'], ['fade', 'in']], []]]];
const chizuBack = (x) => [
  ...S(CZ, x.flag(C15B.back) ? '背中の野原、描けました。\n「歩きます」って、書いておきました。' : '小さいころね。地図の海の真ん中に、\nよく、島を描いてたんです。', ...(x.flag(C15B.back) ? [] : ['うその島は、描いちゃだめって、\nおこられました。', '…あの島、本当に、あったのかも。\nいま、立ってる所に。'])),
  ['call', (run) => QV_HOOKS.scene(run, 'c15b_day', 'chizu')],
  ...(x.flag(C15B.back) ? [['choice', '首長の広場へ、下りる？', ['下りる', 'まだ、いる'], [downSteps(), []]]] : []),
];
const downSteps = () => [['fade', 'out'], ['call', (run) => { run.owner.qvAgain = null; }], ['teleport', SEA, P.mother.x + 0.5, P.mother.y + 3.5, 'down'], ['fade', 'in']];
const headLook = () => [
  ['c10Wide', true],
  ...N('頭の上に出た。\n首長と同じ高さで同じ方を見る。'),
  ['wait', 1300],
  ...N('草の海が足の下を流れていく。\n昨日の道も岩も、もうあんなに小さい。'),
  ...N('首長が、鼻でふうっと風を起こした。'),
  ['wait', 500],
  ['c10Wide', false],
  ...mark(C15B_MARK.top),
  ['call', (run) => QV_HOOKS.scene(run, 'c15b_day', 'look')],
];

// ───── 相棒が 鼻で 見つける、草に 埋まった 品 12（1人ずつ）─────
const DIGS = [
  ['つるつるの丸い石だ。\n…お守りによさそう。', 'land_shard', 6], ['大きな羽のじくだ。\nペンにしたら字も大きくなりそう。', 'star_shard', 6], ['虹色の貝のかけらだ。\n海までこんなに遠いのに。', 'silver_shard', 7],
  ['木の実のからだ。\n二つにきれいに割ってある。', 'star_sand', 6], ['だれかの丸い葉っぱの皿だ。\n…お弁当を食べた所らしい。', 'land_shard', 7], ['ぴかぴかの小石が三つ。\n一列に並べてあった。', 'star_shard', 7],
  ['首長の抜けた歯だ。\n…顔くらいある。', 'silver_shard', 8], ['固くなった木のみつだ。\n中で虫がねむっている。', 'star_sand', 7], ['太鼓のばちが一本。\n…もう一本はどこだろう。', 'land_shard', 8],
  ['つるで編んだひもだ。\n三回結んでほどけない。', 'star_shard', 8], ['丸くて平たいうろこだ。\nのぞくと空が青く見える。', 'silver_shard', 9], ['太鼓のばちだ。\n…あった！　もう一本！', 'star_sand', 9],
];
const digSteps = (i) => (x) => {
  const b = Number(x.c?.quests?.[C15B_DIG]) || 0;
  if (b & (1 << i)) return [];
  const n = [...Array(12)].filter((_, k) => (b | (1 << i)) & (1 << k)).length, [text, item, num] = DIGS[i];
  return [
    ...N('{buddy}が、ここだ、ここだと足踏みをした。\nざくざくざく。'),
    ['sfx', 'item'], ...N(text), ['item', item, num],
    ['call', (run) => { const q = (run.init.char.quests ||= {}); q[C15B_DIG] = (Number(q[C15B_DIG]) || 0) | (1 << i); run.world.sendSelf(run.init); run.world.markDirty(); }],
    ...(n === 6 ? [...S(CZ, 'もう、六つ目！　すごい鼻です！\nこれ、わたしからの、賞品です。'), ['item', QV_ITEM.jobSeed, 2]] : []),
    ...(n === 12 ? [...S(CZ, '十二、全部…！\n草の海の、宝物係、決定です！'), ['item', QV_ITEM.jobSeed, 3], ['gold', 20000], giveFun('c15bf_wings'), ...N('{buddy}はどろだらけの鼻を\n得意そうに上げた。')] : []),
  ];
};
const babyCamp = () => [...N('首長の子が野営地をのぞきこんでいる。\nしっぽがテントに当たりそうだ。'), ['choice', '目が合った。', ['鼻を、なでる', '葉っぱを、あげる'], [N('ぶふっ。\n温かい鼻息で髪が逆立った。'), N('むしゃ。むしゃ。\n…おかわりを待つ顔だ。')]]];

// ───── 4 渡り鳥の 岩 ─────
const rockScene = () => [
  ...N('大きな岩だ。\nくぼみに、鳥の巣がいくつも、いくつも。'),
  ...S(SP, 'みんな、ここまで、飛んできたんだね。'),
  ...N('小さなトカゲが巣に登ってきた。\n鳥たちが一斉に大きな声で鳴いた。'),
  ...N('ぴいいーーっ！！\nトカゲはひっくり返ってにげていった。'),
  ...S(SP, 'みんなの、おっきな声。強いね！\nわたしも、出せるよ。わああーーっ！'),
  ['wait', 500],
  ...N('…ぴたりと鳥の声が止まった。'),
  ['wait', 700],
  ['shake'], ['sfx', 'wind'],
  ...N('大きな影が岩の上をすべっていった。\n首長たちが子どもを体で隠す。'),
  ...S(NO, '上だ。'),
  ...mark(C15B_MARK.land),
  objStep(),
];
const wingScene = (first) => [
  ['bgm', null],
  ['look', RP.boss.x + 0.5, RP.boss.y + 0.5],
  ...(first ? [
    ...N('岩のてっぺんに翼が広がった。\n空が半分なくなった。'),
    ...showMon(C15B_SHOWMON.wing),
    ...S(WI, 'キエエーーッ！'),
    ...S(NO, '首長の子を、ねらってるな。'),
    ...S(SP, 'だめ！\n昨日、やっと、出られたんだよ！'),
  ] : [...showMon(C15B_SHOWMON.wing), ...S(WI, 'キエーッ！')]),
  ['battle', C15B_BATTLE.wing],
  ['showMon', null],
  ['flag', C15B_MARK.won], // 勝った すぐ あとで 切れても、もう 1度 戦わない（ごほうびが 2回に ならない）
  ...wingAfter(),
];
// 戦いの あと（とちゅうで 切れても ここから）
const wingAfter = () => [
  ...N('オオツバサは羽をたたんで\nじっと動かない。'),
  ['wait', 600],
  ...N('「ぴや」\n…後ろで小さな声がした。'),
  ...S(SP, '…ひなだ。\nお口が、三つ。'),
  ...N('空っぽの巣でひなが三羽\n大きく口を開けている。'),
  ...S(CZ, 'おなかが、すいてたんですね。\n…ごはんを、さがしてたんだ。'),
  ['choice', 'どうする？', ['お弁当の魚を、あげる', '木の実を、あげる'], [N('干した魚を三つに分けた。\nぱくん。ぱくん。ぱくん。'), N('木の実を三つ並べた。\nぱくん。ぱくん。…もっと、という顔だ。')]],
  ...N('オオツバサはそれをじっと見ていた。\nそれから、羽を一本ぬいて置いた。'),
  ...S(NO, '…おつり、らしいぞ。'),
  ['wait', 500],
  ...N('大きな翼は岩の北へ飛んでいった。\nその下の草が丸く倒れている。'),
  ['look'],
  ...markNow(C15B.mid),
  objStep(),
  ['bgm', 'resume'],
];

// ───── 5 草が たおれた 丸い 所 ─────
const dosunScene = (first) => [
  ['bgm', null],
  ['look', NP.boss.x + 0.5, NP.boss.y + 1],
  ...(first ? [
    ...N('草が丸く倒れている。\n真ん中に、草の生えた小さな山。'),
    ...S(CZ, '山…？　こんな所に？\n地図、直さなきゃ。'),
    ...N('山がふくらんだ。\n…しぼんだ。'),
    ['wait', 700],
    ...S(NO, '…おい。\n今、息をしなかったか。'),
    ...N('息に合わせて、丸い石が一つ転がってきた。\nころころころ…。'),
    ...N('{buddy}は、ぴょんと横へ飛んだ。\n石は真っ直ぐ通り過ぎていった。'),
    ...S(NO, '真っ直ぐ来る物は、横へ、か。\n…こいつ、うまいな。'),
    ...N('{buddy}が、山のふもとの草に鼻を付けた。\nくん。くんくん。'),
    ['wait', 500],
    ...N('は。は…。'),
    ...S(SP, '{buddy}、だめ、だめ…！'),
    ...N('はくしゅん！！'),
    ['wait', 900],
    ['shake'], ['sfx', 'c15_stomp'],
    ...N('山が目を開けた。'),
    ...showMon(C15B_SHOWMON.dosun),
    ...S(DO, '…………ねむい。'),
    ...S(DO, 'だれだ。\nおれの、鼻を、くすぐったのは。'),
    ...N('全員で{buddy}を隠した。\n…{buddy}が、自分で前に出た。'),
  ] : [...showMon(C15B_SHOWMON.dosun), ...S(DO, '…また、来たのか。\nねむいのに。')]),
  ['bgm', C15B_TRACKS.boss],
  ['battle', C15B_BATTLE.dosun],
  ['showMon', null],
  ['bgm', null],
  ...N('草の山からねむそうな声がした。'),
  ...S(DO, '…よく、動いた。\nひさしぶりだ。'),
  ...S(DO, 'おれが動くと、みんな、にげる。\n「こわい、こわい」って。'),
  ...S(DO, 'だから、ねてる。\nねてると、鳥が、来る。'),
  ...N('背中の木に鳥の巣が一つ。\nあんなに暴れたのに、卵が割れていない。'),
  ...S(SP, '…ずっと、気を付けて、転がってたんだ。'),
  ['wait', 700],
  ...N('{buddy}が大きな鼻先に\n自分の小さな鼻をくっつけた。'),
  ...S(DO, '…お前は、にげないな。'),
  ['wait', 800],
  ...S(DO, '北へ行くなら、通れ。\n寝返り打つまで、あと、百年だ。'),
  ...N('ドスンはまた山になった。'),
  ['look'],
  ...markNow(C15B.boss),
  objStep(),
  ['bgm', 'resume'],
];

// ───── 6 煙と 足ぶみ ─────
const smokeScene = () => {
  const y = NP.smoke.y;
  return [
    ['bgm', null],
    ...N('草の向こうに煙が見えた。\n一本。二本。…五本。'),
    ...S(CZ, '焼いた木の実の、においがします。'),
    ['wait', 500],
    ...DON(false),
    ...N('近い。\nすぐそこだ。'),
    ['wait', 700],
    ...N('がさ。\n草がゆれた。'),
    ['actor', 'dk', { sprite: 'c15c_doko', x: 17.5, y: y - 1.5, dir: 'down' }],
    ['look', 17.5, y - 0.5],
    ...N('大きな葉っぱの下から\n丸い目が二つのぞいた。'),
    ['wait', 900],
    ...S(SP, '……。'),
    ...S(KO, '……。'),
    ['wait', 700],
    ...N('先に動いたのは向こうだった。\n右足で、とん。'),
    ['sfx', 'c15_dondoko'],
    ...S(KO, 'ドン、ドコ、ドン！'),
    ['choice', '…返事を、待っている。', ['同じ足踏みを、返す', '{buddy}と、一緒に返す'], [
      [['sfx', 'c15_dondoko'], ['shake'], ...N('右、左右、左。\nドン、ドコ、ドン！')],
      [['sfx', 'c15_dondoko'], ['shake'], ...N('{name}の足と小さな足が\nぴったりそろった。ドン、ドコ、ドン！')],
    ]],
    ['wait', 700],
    ...N('丸い目がもっと丸くなって。\nそれから、にいっと笑った。'),
    ...S(KO, 'ドン！　ドコドコ、ドン！！'),
    ...S(NO, '…何て言ってるんだ？'),
    ...S(SP, '分かんない。\nでもね、うれしいって、言ってる！'),
    ['move', 'dk', [[17.5, y - 3]], { speed: 3 }], ['remove', 'dk'],
    ...N('葉っぱのぼうしが草の中を走っていく。\n時々、止まって振り返る。'),
    ...S(CZ, '「おいで」…ですよね。\nあれは、どこの言葉でも、「おいで」です！'),
    ...mark(C15B.act2),
    ['look'],
    ['bgm', C15B_TRACKS.title],
    ['chapter', C15B_TITLE.end, 'クリア！'],
    ['objective', C15B_OBJ.act2],
    ['bgm', 'resume'],
  ];
};

// ───── だいほん ─────
const SEEN = { wing: '__c15bWing', dosun: '__c15bDosun' };
const seen = (x, k) => !!x.c?.[SEEN[k]];
const see = (k) => ['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN[k], { value: true, enumerable: false, configurable: true, writable: true }); }];
export function c15bScripts(open, OLD = {}) {
  const on = (f) => (x) => (open ? f(x) : []);
  const out = {
    c15a_deep: (x) => (open && x.flag(C15B_NEED) ? [] : OLD.c15a_deep?.(x) || []),
    c15b_drum_event: on((x) => (x.flag(C15B_NEED) && !x.flag(C15B.start) ? drumScene() : [])),
    c15b_look1_event: on((x) => (x.flag(C15B.start) && !x.flag(C15B.view) ? look1Scene(x) : [])),
    c15b_look2_event: on(lookScene('look2', 1)), c15b_look3_event: on(lookScene('look3', 2)),
    ...Object.fromEntries(C15B_LOOK.map((k) => [`c15b_plate_${k}`, () => [['nameLand', k, { rename: true }]]])),
    c15b_herd_event: on((x) => (x.flag(C15B.view) && !x.flag(C15B_MARK.near) ? herdScene() : [])),
    ...Object.fromEntries(DIGS.map((_, i) => [`c15b_dig${i}`, digSteps(i)])), c15b_baby_camp: babyCamp,
    c15b_mother: motherTalk, c15b_ride: rideTalk, c15b_chizu_b: chizuBack, c15b_head: headLook,
    c15b_rock_event: on((x) => (x.flag(C15B.back) && !x.flag(C15B_MARK.land) ? rockScene() : [])), // 岩に 着いた 場面の とちゅうで 切れた 時の つづき
    c15b_wing_event: on((x) => (x.flag(C15B_MARK.land) && !x.flag(C15B.mid) ? (x.flag(C15B_MARK.won) ? [['bgm', null], ['look', RP.boss.x + 0.5, RP.boss.y + 0.5], ...wingAfter()] : [see('wing'), ...wingScene(!seen(x, 'wing'))]) : [])),
    c15b_dosun_event: on((x) => (x.flag(C15B.boss) ? [...S(DO, '…すう。　…ぐう。'), ...((Number(x.c?.quests?.c15bFun) || 0) & (1 << C15B_FUN.indexOf('c15bf_plush')) ? [] : [...N('いびきに合わせて何かが転がってきた。\n…ドスンにそっくりだ。'), giveFun('c15bf_plush')])] : x.flag(C15B.mid) ? [see('dosun'), ...dosunScene(!seen(x, 'dosun'))] : [])),
    c15b_smoke_event: on((x) => (x.flag(C15B.boss) && !x.flag(C15B.act2) ? smokeScene() : [])),
  };
  // 行き来は、リーダーが もう むこうに いても できる（後から 来た 人・残った 人が、背中や 岩へ 追いつける・岩から もどれる）。はじめて 登る 場面だけは いっしょに
  out.c15b_mother.splitIf = (x) => x.flag(C15B_MARK.climb);
  out.c15b_ride.splitIf = () => true;
  out.c15b_head.split = true; // 背中の 1日: すきな ことを 分かれて（首の 先は、池や 巣から 遠い）
  return out;
}
export const CH15B_STORY_SCRIPTS = ['c15b_drum_event', 'c15b_look1_event', 'c15b_look2_event', 'c15b_look3_event', 'c15b_herd_event', 'c15b_mother', 'c15b_ride', 'c15b_head', 'c15b_rock_event', 'c15b_wing_event', 'c15b_dosun_event', 'c15b_smoke_event'];

const at = (map, p, o = {}) => ({ map, x: p.x, y: p.y, ...o });
const G = at(C15A_MAP.grass, GRASS_POS15A.deep[0]);
export const CH15B_OBJECTIVE_TARGETS = {
  [C15B_OBJ.go]: [G, at(SEA, P.drum)],
  [C15B_OBJ.start]: [G, at(SEA, P.looks[0])],
  [C15B_OBJ.view]: [G, at(SEA, P.baby)], [C15B_OBJ.near]: [G, at(SEA, P.baby)], [C15B_OBJ.calm]: [G, at(SEA, P.baby)],
  [C15B_OBJ.herd]: [G, at(SEA, { x: P.mother.x, y: P.mother.y + 1 })],
  [C15B_OBJ.climb]: [at(BACK, BP.bed)],
  [C15B_OBJ.back]: [at(SEA, { x: P.mother.x, y: P.mother.y + 1 }), at(ROCK, RP.boss)],
  [C15B_OBJ.mid]: [at(SEA, { x: P.mother.x, y: P.mother.y + 1 }), at(ROCK, RP.up[1]), at(NEST, NP.boss)],
  [C15B_OBJ.boss]: [at(ROCK, RP.up[1]), at(NEST, { x: NP.smoke.x + 3, y: NP.smoke.y })],
  [C15B_OBJ.act2]: [at(ROCK, RP.up[1]), at(NEST, { x: NP.smoke.x + 3, y: NP.smoke.y })],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH15B_OBJECTIVE_TALK = {
  [C15B_OBJ.go]: T4('丘の北の、もっと高い草の方だ。', '太鼓が、おれを呼んでるぜ！', '{buddy}も、もう、平気みたいですよ。', 'どんどこさんに、あいにいくの！'),
  [C15B_OBJ.start]: T4('音の大きい方へ、歩いてみよう。', 'どこを歩いても、道になるぜ！', '迷ったら、来た道をもどりましょう。', 'くさ、ぱさぱさ！　みちができた！'),
  [C15B_OBJ.view]: T4('北西に、首長の首が見えた。行ってみよう。', '何か、困ってるみたいだぞ！', '小さい子が、いましたね。心配です。', 'ちいさい、くびながさん、いた！'),
  [C15B_OBJ.near]: T4('ドシン、の時だけ歩く。静かな時は、止まる。', 'そーっとは、苦手なんだよな…。', 'あわてなくても、何度でも、大丈夫。', 'どしん、で、あるくんだよ！'),
  [C15B_OBJ.calm]: T4('せーの、で合わせて引こう。', '力仕事は、任せろ！', '息を合わせましょう。せーの。', 'せーの！　よいしょ！'),
  [C15B_OBJ.herd]: T4('母さん首長が、こっちを見ている。', 'あの首、登れるんじゃねえか？', 'お礼を、言いたいみたいですね。', 'おかあさん、なでなでして、いい？'),
  [C15B_OBJ.climb]: T4('今日は、急がなくていい。', '虫とりに、つりに、忙しいぜ！', '鳥の巣に、ひながいましたよ。', 'おそらに、一番、ちかいの！'),
  [C15B_OBJ.back]: T4('岩の上に、何かいる。気を付けよう。', 'でっかい影だったな！', '首長さんたちを、守りましょう。', 'こわいけど、いっしょなら、へいき。'),
  [C15B_OBJ.mid]: T4('岩の北に、丸く倒れた草がある。', 'だれかの、寝床か？', '草が、同じ向きに、倒れていますね。', 'まるい！　おおきい、おふとん？'),
  [C15B_OBJ.boss]: T4('煙が見える。だれかいるはずだ。', 'いいにおいだ。腹がへったぜ！', '起こさないように、そっと行きましょう。', 'しーっ。おやま、ねてるからね。'),
  [C15B_OBJ.act2]: T4('あの子は、村へ案内してくれるようだ。', '足踏みなら、負けねえぞ！', '言葉は、これから、覚えましょう。', 'どん、どこ、どん！　おぼえたよ！'),
};
export const CH15B_PROGRESS = [[C15B_NEED, C15B_OBJ.go], ...ORDER.slice().reverse().map(([f, k]) => [f, C15B_OBJ[k]])];

const WRAPPED = ['c15a_deep'], OLDS = new WeakMap();
export function applyCh15b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  if (!OLDS.has(SCRIPTS)) OLDS.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c15bScripts(open, OLDS.get(SCRIPTS)));
  for (const id of CH15B_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}
mergeBossHints({}, { retry: { [C15B_BATTLE.wing]: 'c15b_wing_event', [C15B_BATTLE.dosun]: 'c15b_dosun_event' }, who: { [C15B_BATTLE.wing]: NO, [C15B_BATTLE.dosun]: NO } });
export { C15A, C15B_MON_NAMES };
