// お仕事いらい板の たのまれごと 53〜55（第123回 A班。docs/plan-part4.md の 9-2）の だいほん
// 人の 置き場所は maps/work-quests14.js
// 一らん（WORK14_QUESTS）・だいほん（WORK14_SCRIPTS）・クエストの 画面（workSubQuests14）は data/sidequests-family.js で まぜる
//
// ・第4部 第1章 第4幕の 水の 都・かれ川の 村。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（ほかの 国）・第1部・第2部の ひみつには ふれない
//
// 53. 都の子どもと、水のめぐり（先生の 流れ）… 水が 温められると・空で ひえると・山に ふった 雨
// 54. かれ川の村の、水を分ける畑（カッパの 流れ）… 水やりの 時刻・土の 上に しく 物・畑どうしの 分け方
// 55. かれ川の村の、重たい水がめ（戦士の 流れ。酒場の 仲間の 戦士でも できる）… 持ち上げ方・坂道・こぼさない 入れ方
import { S, N, proOf, need } from './fq-common.js?v=bd2ce6914a77';
import { rewardSteps } from './sidequests-work2.js?v=bd2ce6914a77';
import { quiz } from './sidequests-work9.js?v=bd2ce6914a77';
import { WQ14, WQ14_OPEN } from '../maps/work-quests14.js?v=bd2ce6914a77';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK14_QUESTS = [
  { id: 'cycle', name: '都の子どもと、水のめぐり', done: WQ14.cycleDone, roots: ['elem_teacher'], job: '小学校の先生', legend: 'jigoku_sensei', town: '水の都アクアリア', open: [WQ14_OPEN.cycle],
    start: WQ14.cycleStart, who: '学びやの校長ナガレ', npc: 'fq_cycle_host', where: '水の都の、噴水の広場の東',
    paper: '水は、どこから来て、どこへ行くの？\n子どもたちに、水のめぐりを、教えてくれる先生、来てください！',
    reward: { gold: 10000, medals: 3, goods: [['seed_mag', 2], ['magic_water', 2], ['star_sand', 5]] } },
  { id: 'kfield', name: 'かれ川の村の、水を分ける畑', done: WQ14.kfieldDone, roots: ['kappa'], job: 'カッパ', legend: 'kappa_king', town: 'かれ川の村', open: [WQ14_OPEN.kfield],
    start: WQ14.kfieldStart, who: '畑の水番カブタ', npc: 'fq_kfield_host', where: 'かれ川の村の、橋の北',
    paper: '川に、水がもどったけれど、畑どうしで、もめています。\n水と畑に、詳しいカッパさん、来てください！',
    reward: { gold: 10000, medals: 3, goods: [['seed_hp', 2], ['toku_herb', 3], ['land_shard', 5]] } },
  { id: 'jar', name: 'かれ川の村の、重たい水がめ', done: WQ14.jarDone, roots: ['warrior'], job: '戦士', legend: 'sword_saint', town: 'かれ川の村', open: [WQ14_OPEN.jar],
    start: WQ14.jarStart, who: '水がめ運びのマツ', npc: 'fq_jar_host', where: 'かれ川の村の、井戸のそば',
    paper: 'お年寄りの家まで、重い水がめを、運びたいのです。\n力のある戦士さん、手を貸して！（酒場の仲間でも大丈夫）',
    reward: { gold: 10000, medals: 3, goods: [['seed_str', 2], ['silver_shard', 8], ['elf_drink', 1]] } },
];
const Q = Object.fromEntries(WORK14_QUESTS.map((q) => [q.id, q]));

// ───────────── 53. 都の子どもと、水のめぐり ─────────────
const NAGARE = '学びやの校長ナガレ';
const SORAMI = '雲見のおじいさんソラミ';
export const CYCLE_PLAN = [
  { pre: N('噴水の前に、都の子どもたちが、\nわくわくした顔で、集まっている。'),
    ask: '海や川の水が、お日様で、\n温められると？', opts: ['石に、なる', '目に見えない、湯気になって、空へ', '海の底に、しずむ'],
    ans: 1,
    miss: ['…いや、水は、石には、ならないよ。', '…いや、温まった水は、上へ、上るんだ。'],
    yes: '目に見えない、湯気になって、\nふわふわ、空へ、上っていく！' },
  { pre: S('都の子ども', 'じゃあ、空に上った、湯気は？'),
    ask: '空の、高い所で、\n湯気が、ひえると？', opts: ['小さな水のつぶになって、雲になる', '星に、なる', '消えて、なくなる'],
    ans: 0,
    miss: ['…いや、星には、ならないよ。', '…いや、水は、消えたりしない。形が、変わるだけ。'],
    yes: 'ひえると、小さな水のつぶになって、\n集まって、雲になるんだ！' },
  { pre: S('都の子ども', '雲から、雨がふるよね！\nじゃあ、山にふった雨は？'),
    ask: '山にふった、雨は、\nどこへ行く？', opts: ['ずっと、山に、残る', '川や、みずうみになって、海へもどる', 'すぐ、空へ、もどる'],
    ans: 1,
    miss: ['…いや、山から、流れ出していくよ。', '…いや、まずは、地面を、流れていくんだ。'],
    yes: '川や、みずうみになって、海へ。\nそしてまた、空へ。ぐるぐる、めぐる！' },
];
const cycleScene = (pro) => [
  ['sfx', 'sparkle'],
  ...S('都の子ども', '水って、ぐるぐる、\n旅をしてるんだね！'),
  ...S(pro.name, 'そう。だから、だれかが、ひとりじめ、\nしなくても、また、めぐってくる。'),
  ...S(pro.name, 'みんなで、分け合えば、\n水は、なくならないんだよ。'),
  ...S(NAGARE, '素晴らしい、授業でした…！\nわたしも、勉強に、なりました。'),
  ...S(NAGARE, 'これは、子どもたちからの、お礼です。'),
  ...rewardSteps(Q.cycle),
];
const cycleHost = (x) => {
  if (x.flag(WQ14.cycleDone)) return S(NAGARE, '子どもたち、毎日、雲を見ては、\n「水の旅だ！」って、言ってますよ。');
  if (!x.flag(WQ14_OPEN.cycle)) return S(NAGARE, 'わたしは、都の学びやの、校長です。');
  const pro = proOf(x, Q.cycle);
  if (x.flag(WQ14.cycleStart)) {
    if (!pro) return [...S(NAGARE, '先生の方は、来てくれましたか？'), ...need(Q.cycle)];
    return [
      ...S(NAGARE, `${pro.name}先生！\nさあ、子どもたちが、待っていますよ。`),
      ...quiz(pro, CYCLE_PLAN, cycleScene(pro), S(NAGARE, '…うーん。\n雲見のソラミさんの、話を、聞いてみては？')),
    ];
  }
  return [
    ...S(NAGARE, '都の子どもたちは、水は、\nいくらでも、あると、思っています。'),
    ...S(NAGARE, '水は、どこから来て、どこへ行くのか。\nちゃんと、教えたいのですが…。'),
    ...(pro ? S(NAGARE, `${pro.name}さん…先生の方ですね？\n授業を、お願いできませんか。`) : S(NAGARE, '子どもに、教えるのが、上手な先生が、\nいたらなあ…。')),
    ...accept('水のめぐりの、授業を、する？', [
      ...S(NAGARE, 'ありがとうございます！', '南東の、雲見のソラミさんも、\n空のことに、詳しいですよ。'),
    ], S(NAGARE, 'そうですか…。'), WQ14.cycleStart),
  ];
};
const cycleV1 = voiceOf(WQ14.cycleStart, WQ14.cycleDone)(SORAMI, ['お日様に、温められた水は、湯気になって、\n空へ、上る。', '空で、ひえると、雲になる。雨は、川になって、\n海へもどる。水は、めぐっておるのじゃ。'],
  ['わしは、毎日、雲を見ておる。\n雲は、空を流れる、水じゃよ。'], '子どもたちに、水の旅を、\n教えてくれたそうじゃな。ありがとう。');

// ───────────── 54. かれ川の村の、水を分ける畑 ─────────────
const KABUTA = '畑の水番カブタ';
const URIKO = 'キュウリ作りのウリコ';
export const KFIELD_PLAN = [
  { pre: S(KABUTA, 'まずは、水やりの、時刻だ！'),
    ask: '畑の水やりは、\nいつが、いい？', opts: ['お昼の、一番、暑い時', '朝の、すずしい時か、夕方', '真夜中'],
    ans: 1,
    miss: ['…いや、暑い時は、水が、すぐ、かわいてしまう。', '…いや、夜中は、暗くて、見回れない。'],
    yes: '朝の、すずしい時か、夕方。\nそうすれば、水が、むだにならない！' },
  { pre: S(KABUTA, 'つぎは、土の、守り方だ！'),
    ask: '水が、少ない時、\n畑の土の上には？', opts: ['わらや、かれ草を、しく', '何も、しない', '石を、ぎっしり、並べる'],
    ans: 0,
    miss: ['…いや、そのままだと、土が、すぐ、かわく。', '…いや、石だらけでは、野菜が、育たない。'],
    yes: 'わらや、かれ草を、しけば、\n土が、かわきにくくなる！' },
  { pre: S(KABUTA, '最後は、一番の、もめごとだ。'),
    ask: '川の水を、畑どうしで、\nどう、分ける？', opts: ['上の畑が、先に、全部使う', '日と時間を決めて、順番に', '早い者、勝ち'],
    ans: 1,
    miss: ['…いや、それじゃあ、下の畑が、かれてしまう。', '…いや、それでは、けんかに、なってしまう。'],
    yes: '日と、時間を、決めて、順番に。\nみんなの畑に、水が、行きわたる！' },
];
const kfieldScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('畑のみんなで、水の、順番を、\n決めた。わらも、しいた。'),
  ...S(KABUTA, 'これなら、上の畑も、下の畑も、\nけんか、しなくて、すむ！'),
  ...S(pro.name, '水と、キュウリのことなら、\n任せてください！'),
  ...S(URIKO, 'あら、キュウリ、好きなの？\nとれたら、一番に、あげるわね。'),
  ...S(KABUTA, 'これは、畑みんなからの、お礼だ！'),
  ...rewardSteps(Q.kfield),
];
const kfieldHost = (x) => {
  if (x.flag(WQ14.kfieldDone)) return S(KABUTA, '水の、順番表、\nちゃんと、守ってるぞ！');
  if (!x.flag(WQ14_OPEN.kfield)) return S(KABUTA, 'わしは、村の、畑の水番じゃ。');
  const pro = proOf(x, Q.kfield);
  if (x.flag(WQ14.kfieldStart)) {
    if (!pro) return [...S(KABUTA, '水と畑に、詳しい人は、来たかい？'), ...need(Q.kfield)];
    return [
      ...S(KABUTA, `${pro.name}さん！\n畑の水の、分け方を、たのむ！`),
      ...quiz(pro, KFIELD_PLAN, kfieldScene(pro), S(KABUTA, '…うーん。\nキュウリ作りの、ウリコの話を、聞いてくれ。')),
    ];
  }
  return [
    ...S(KABUTA, '川に、水が、もどった。\nありがたいことじゃ。'),
    ...S(KABUTA, 'じゃが、上の畑と、下の畑で、\n水の、取り合いに、なってしもうた。'),
    ...(pro ? S(KABUTA, `${pro.name}さん…あんた、カッパじゃな？\n水と畑のことを、教えてくれんか。`) : S(KABUTA, '水と、畑に、詳しい人が、いたらのう…。')),
    ...accept('畑の水の、分け方を、考える？', [
      ...S(KABUTA, 'たすかる！', '北の道の、ウリコも、\n畑のことに、詳しいぞ。'),
    ], S(KABUTA, 'そうか…。'), WQ14.kfieldStart),
  ];
};
const kfieldV1 = voiceOf(WQ14.kfieldStart, WQ14.kfieldDone)(URIKO, ['水やりは、朝か、夕方。\n土の上には、わらを、しくのよ。', '水の分け方？\n日と時間を、決めて、順番に、でしょう。'],
  ['わたしは、キュウリ作りの、ウリコ。\n水が、もどって、うれしいわ。'], '畑の、順番表、\nよくできてるわね！');

// ───────────── 55. かれ川の村の、重たい水がめ ─────────────
const MATSU = '水がめ運びのマツ';
const TARO = '力自慢のタロ';
export const JAR_PLAN = [
  { pre: N('井戸のそばに、大きな水がめが、\nいくつも、ならんでいる。'),
    ask: '重い水がめ。\nどう、持ち上げる？', opts: ['こしを曲げて、腕の力だけで', 'ひざを曲げ、体に近づけて、足の力で', '走って、勢いで'],
    ans: 1,
    miss: ['…いや、それでは、こしを、いためてしまう。', '…いや、勢いでは、こぼして、しまう。'],
    yes: 'ひざを曲げて、体に近づけて、\n足の力で、ぐっと、持ち上げる！' },
  { pre: S(MATSU, 'おじいさんの家は、\nあの、坂の上なのよ。'),
    ask: '坂道を、運ぶ時は？', opts: ['一人で、一気に、かけ上がる', '二人で、声をかけあって、ゆっくり', '転がして、運ぶ'],
    ans: 1,
    miss: ['…いや、一気に行くと、つまずいて、危ない。', '…いや、転がしたら、水がめが、われてしまう。'],
    yes: '二人で、声を、かけあって、\nゆっくり、一歩ずつ！' },
  { pre: S(MATSU, '最後に、水を、入れましょう。'),
    ask: '水を、こぼさない、\n入れ方は？', opts: ['8分目まで入れて、ふたをする', 'ふちまで、いっぱいに入れる', 'ふたは、しない'],
    ans: 0,
    miss: ['…いや、いっぱいだと、ゆれて、こぼれる。', '…いや、ふたがないと、ちゃぷちゃぷ、こぼれる。'],
    yes: '8分目まで、入れて、ふたをする。\nこれで、一てきも、むだにしない！' },
];
const jarScene = (pro) => [
  ['sfx', 'item'],
  ...N('村の人と、声をかけあって、\n水がめを、坂の上まで、運んだ！'),
  ...S('坂の上のおじいさん', 'おお…井戸の水じゃ。\nありがたい、ありがたい。'),
  ...S(pro.name, '力だけじゃ、ないんだ。\n体の使い方と、声のかけあいさ。'),
  ...S(MATSU, 'これで、お年寄りの家にも、\n毎日、水を、届けられるわ。'),
  ...S(MATSU, 'これは、ほんの、お礼よ。'),
  ...rewardSteps(Q.jar),
];
const jarHost = (x) => {
  if (x.flag(WQ14.jarDone)) return S(MATSU, '今日も、二人で、声をかけあって、\n水を、運んだわ！');
  if (!x.flag(WQ14_OPEN.jar)) return S(MATSU, 'わたしは、村の、水がめ運び。');
  const pro = proOf(x, Q.jar);
  if (x.flag(WQ14.jarStart)) {
    if (!pro) return [...S(MATSU, '力のある、戦士さんは、来てくれた？'), ...need(Q.jar)];
    return [
      ...S(MATSU, `${pro.name}さん！\n水がめ運び、手伝ってちょうだい。`),
      ...quiz(pro, JAR_PLAN, jarScene(pro), S(MATSU, '…あらあら。\n力自慢の、タロに、こつを、聞いてみて。')),
    ];
  }
  return [
    ...S(MATSU, '井戸に、水が、もどったの。\nでも、坂の上の、お年寄りの家は、遠くて。'),
    ...S(MATSU, '重たい水がめを、運ぶのは、\nわたし一人じゃ、とても…。'),
    ...(pro ? S(MATSU, `${pro.name}さん、戦士さんね？\n手を、貸してくれないかしら。`) : S(MATSU, '力のある、戦士さんが、いたらねえ…。')),
    ...accept('水がめ運びを、手伝う？', [
      ...S(MATSU, 'ありがとう！', '東の、力自慢のタロも、\n運び方の、こつを、知ってるわ。'),
    ], S(MATSU, 'そう…。'), WQ14.jarStart),
  ];
};
const jarV1 = voiceOf(WQ14.jarStart, WQ14.jarDone)(TARO, ['重い物は、ひざを曲げて、体に近づけて、\n足の力で、持ち上げるんだ。', '坂は、二人で、声をかけあって、ゆっくり。\n水は、8分目で、ふたをする。'],
  ['おれは、力自慢の、タロ！\n…でも、こしを、いためちゃってさ。'], '水がめ運び、うまくいったって？\nさすがだな！');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests14(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ14.cycleStart) && !f(WQ14.cycleDone)) q('cycle', { who: 'fq_cycle_host', ready: false, text: '学びやの校長ナガレに、話しかけよう', hint: `水の都の、噴水の広場。湯気・雲・山にふった雨…雲見のソラミの話が、ヒントになる。${jobHint('cycle')}` });
  if (f(WQ14.kfieldStart) && !f(WQ14.kfieldDone)) q('kfield', { who: 'fq_kfield_host', ready: false, text: '畑の水番カブタに、話しかけよう', hint: `かれ川の村の、橋の北。水やりの時刻・土の上・分け方…ウリコの話が、ヒントになる。${jobHint('kfield')}` });
  if (f(WQ14.jarStart) && !f(WQ14.jarDone)) q('jar', { who: 'fq_jar_host', ready: false, text: '水がめ運びのマツに、話しかけよう', hint: `かれ川の村の、井戸のそば。持ち上げ方・坂道・水の入れ方…タロの話が、ヒントになる。${jobHint('jar')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK14_SCRIPTS = {
  fq_cycle_host: cycleHost, fq_cycle_v1: cycleV1,
  fq_kfield_host: kfieldHost, fq_kfield_v1: kfieldV1,
  fq_jar_host: jarHost, fq_jar_v1: jarV1,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK14_STORY_SCRIPTS = [];
