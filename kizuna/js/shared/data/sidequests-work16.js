// お仕事いらい板の たのまれごと 59〜61（第125回 A班。docs/plan-part4.md の 12-2）の だいほん
// 人の 置き場所は maps/work-quests16.js
// 一らん（WORK16_QUESTS）・だいほん（WORK16_SCRIPTS）・クエストの 画面（workSubQuests16）は data/sidequests-family.js で まぜる
//
// ・第4部 第2章 第2幕の よいやみ村・ランプール。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（ほかの 国）・第1部・第2部の ひみつには ふれない
//
// 59. よいやみ村の、消えたランプ（設備屋の 流れ）… 火を 消して さわる・すすを ふく・しんを そろえる。とけると 村の 小さな ランプが ともる
// 60. よいやみ村の、こわがりな子どもたち（アイドルの 流れ）… 目の 高さで 話す・手拍子の 歌・手を つなぐ
// 61. ランプールの、影絵しばい（旅芸人の 流れ。酒場の 仲間の 旅芸人でも できる）… 周りを 少し 暗く・手を 明かりに 近づける・お話に 合わせる
import { S, N, proOf, need } from './fq-common.js?v=fe13f94bb44c';
import { rewardSteps } from './sidequests-work2.js?v=fe13f94bb44c';
import { quiz } from './sidequests-work9.js?v=fe13f94bb44c';
import { WQ16, WQ16_OPEN } from '../maps/work-quests16.js?v=fe13f94bb44c';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK16_QUESTS = [
  { id: 'ylamp', name: 'よいやみ村の、消えたランプ', done: WQ16.ylampDone, roots: ['setsubiya'], job: '設備屋', legend: 'facility_genius', town: 'よいやみ村', open: [WQ16_OPEN.ylamp],
    start: WQ16.ylampStart, who: 'ランプ番のトモス', npc: 'fq_ylamp_host', where: 'よいやみ村の、井戸の東',
    paper: '村の、古いランプが、みんな、消えたままです。\n明かりの道具に、詳しい人、来てください！',
    reward: { gold: 11500, medals: 3, goods: [['seed_def', 2], ['silver_shard', 8], ['star_sand', 4]] } },
  { id: 'ykids', name: 'よいやみ村の、こわがりな子どもたち', done: WQ16.ykidsDone, roots: ['idol'], job: 'アイドル', legend: 'new_kawaii', town: 'よいやみ村', open: [WQ16_OPEN.ykids],
    start: WQ16.ykidsStart, who: '子どものお母さんヨナ', npc: 'fq_ykids_host', where: 'よいやみ村の、南の原っぱ',
    paper: '暗い夜が、こわくて、子どもたちが、泣いてばかり。\n歌で、元気にしてくれる人、いませんか？',
    reward: { gold: 11500, medals: 3, goods: [['seed_agi', 2], ['toku_herb', 3], ['land_shard', 6]] } },
  { id: 'kagee', name: 'ランプールの、影絵しばい', done: WQ16.kageeDone, roots: ['performer'], job: '旅芸人', legend: 'oogosho', town: '灯りの都ランプール', open: [WQ16_OPEN.kagee],
    start: WQ16.kageeStart, who: '影絵師のカゲロウ', npc: 'fq_kagee_host', where: 'ランプールの、南東の小屋',
    paper: '町が、明るすぎて、影絵が、うまく、映りません。\n芸の道の人、助けて！（酒場の仲間でも大丈夫）',
    reward: { gold: 11500, medals: 3, goods: [['seed_mp', 2], ['magic_water', 2], ['star_shard', 4]] } },
];
const Q = Object.fromEntries(WORK16_QUESTS.map((q) => [q.id, q]));

// ───────────── 59. よいやみ村の、消えたランプ ─────────────
const TOMOS = 'ランプ番のトモス';
const NEJI = '灯台の技師ネジマキ';
export const YLAMP_PLAN = [
  { pre: N('古い、ランプが、ずらりと、ならんでいる。\nどれも、ガラスが、くもっている。'),
    ask: 'ランプを、直す前に、\nまず、することは？', opts: ['火を、ともしたまま、さわる', '火を消して、冷めるのを、待つ', '強く、たたいてみる'],
    ans: 1,
    miss: ['…いや、熱いままでは、やけどを、してしまう。', '…いや、たたいたら、ガラスが、われてしまう。'],
    yes: '火を消して、冷めるのを、待つ。\n安全が、一番、大事だ！' },
  { pre: S(TOMOS, 'ガラスの中が、真っ黒で…。'),
    ask: 'すすで、真っ黒な、\nガラスは？', opts: ['やわらかい布で、そっと、ふく', 'そのまま、使う', '砂で、ごしごし、こする'],
    ans: 0,
    miss: ['…いや、黒いままだと、光が、外へ出ない。', '…いや、砂だと、ガラスに、傷が、つく。'],
    yes: 'やわらかい布で、そっと、ふく。\nこれで、光が、よく通る！' },
  { pre: S(TOMOS, '油が、すぐに、なくなるんだ。'),
    ask: '長く、明るく、\nともすには？', opts: ['しんを、うんと、長く出す', 'しんを、少し短く、そろえる', '油を、あふれるほど、入れる'],
    ans: 1,
    miss: ['…いや、長すぎると、けむりばかり、出てしまう。', '…いや、あふれたら、危ない。'],
    yes: 'しんを、少し短く、そろえる。\n小さな火でも、長く、明るい！' },
];
const ylampScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('ぽっ…ぽっ…ぽっ。\n村の、小さなランプに、明かりが、ともった！'),
  ...S(TOMOS, 'ともった…！\n何年ぶりだろう、この明かり。'),
  ...S(pro.name, 'こまめに、すすを、ふいて。\nしんを、そろえれば、長持ちしますよ。'),
  ...S(NEJI, '見事な、手並みだ。\n灯台の、手入れと、同じだね。'),
  ...S(TOMOS, 'これは、村みんなからの、お礼だ！'),
  ...rewardSteps(Q.ylamp),
];
const ylampHost = (x) => {
  if (x.flag(WQ16.ylampDone)) return S(TOMOS, '毎晩、ランプを、ふいてるよ。\n村が、少し、明るくなった！');
  if (!x.flag(WQ16_OPEN.ylamp)) return S(TOMOS, 'わしは、村の、ランプ番じゃ。');
  const pro = proOf(x, Q.ylamp);
  if (x.flag(WQ16.ylampStart)) {
    if (!pro) return [...S(TOMOS, '明かりの道具に、詳しい人は？'), ...need(Q.ylamp)];
    return [
      ...S(TOMOS, `${pro.name}さん！\nランプを、たのむ！`),
      ...quiz(pro, YLAMP_PLAN, ylampScene(pro), S(TOMOS, '…うーん。\n都の、灯台の技師さんに、聞いてくれ。')),
    ];
  }
  return [
    ...S(TOMOS, '村の、古いランプが、\nみんな、消えたままでな。'),
    ...S(TOMOS, '都から、油も、来なくなって…\n直し方も、もう、分からん。'),
    ...(pro ? S(TOMOS, `${pro.name}さん…道具に、詳しそうじゃな？\nランプを、見てくれんか。`) : S(TOMOS, '明かりの道具に、詳しい人が、いたらのう…。')),
    ...accept('ランプを、直すのを、手伝う？', [
      ...S(TOMOS, 'たすかる！', '都の、大灯台の、技師さんも、\nランプのことに、詳しいぞ。'),
    ], S(TOMOS, 'そうか…。'), WQ16.ylampStart),
  ];
};
const ylampV1 = voiceOf(WQ16.ylampStart, WQ16.ylampDone)(NEJI, ['さわる前に、火を消して、冷ます。\nすすは、やわらかい布で、ふく。', 'しんは、少し短く、そろえる。\n長すぎると、けむりが、出るんだ。'],
  ['わたしは、大灯台の、技師。\n毎晩、灯台の、火を見ているよ。'], 'よいやみ村に、明かりが、\nともったそうだね。よかった！');

// ───────────── 60. よいやみ村の、こわがりな子どもたち ─────────────
const YONA = '子どものお母さんヨナ';
const MERO = '旅の歌うたいメロ';
export const YKIDS_PLAN = [
  { pre: N('子どもたちが、ひざを、かかえて、\nふるえている。'),
    ask: 'こわがる子に、\nまずは？', opts: ['大きな声で、おどかす', 'しゃがんで、目を見て、話す', 'だまって、見ている'],
    ans: 1,
    miss: ['…いや、おどかしたら、もっと、こわがってしまう。', '…いや、だまっていると、もっと、さみしくなる。'],
    yes: 'しゃがんで、目を見て、話す。\n子どもたちが、顔を、上げた！' },
  { pre: S(YONA, '歌は、好きな子たちなの。'),
    ask: 'みんなで、歌うなら？', opts: ['難しい、長い歌', '手拍子できる、短い歌', '一人で、歌う'],
    ans: 1,
    miss: ['…いや、難しいと、みんなが、歌えない。', '…いや、一人では、みんなが、置いてけぼりだ。'],
    yes: '手拍子できる、短い歌！\nパン、パン、と、みんなの手が、鳴る！' },
  { pre: S(YONA, '最後に、もうひと工夫！'),
    ask: '暗くても、こわくないように、\nするには？', opts: ['みんなで、手を、つなぐ', 'すぐに、家へ、帰る', '暗い方へ、走っていく'],
    ans: 0,
    miss: ['…いや、帰ってしまったら、またひとりで、こわくなる。', '…いや、走ったら、転んで、危ない。'],
    yes: 'みんなで、手を、つなぐ。\nひとりじゃないって、分かるから！' },
];
const ykidsScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('手をつないで、歌が、ひびく。\n子どもたちが、笑った！'),
  ...S('こわがりの子ども', '暗いのも、みんなと、一緒なら、\nこわくないや！'),
  ...S(pro.name, 'こわい時は、この歌を、歌ってね。\nいつでも、みんなと、一緒だよ。'),
  ...S(MERO, 'すてきな、歌声！\n夜の村に、ぴったりね。'),
  ...S(YONA, 'これは、村の母さんたちからの、お礼よ！'),
  ...rewardSteps(Q.ykids),
];
const ykidsHost = (x) => {
  if (x.flag(WQ16.ykidsDone)) return S(YONA, '子どもたち、毎晩、\nあの歌を、歌っているのよ。');
  if (!x.flag(WQ16_OPEN.ykids)) return S(YONA, 'うちの子は、こわがりでね。');
  const pro = proOf(x, Q.ykids);
  if (x.flag(WQ16.ykidsStart)) {
    if (!pro) return [...S(YONA, '歌で、元気にしてくれる人は？'), ...need(Q.ykids)];
    return [
      ...S(YONA, `${pro.name}さん！\n子どもたちを、お願い！`),
      ...quiz(pro, YKIDS_PLAN, ykidsScene(pro), S(YONA, '…あらら。\n都の、歌うたいさんに、こつを、聞いてみて。')),
    ];
  }
  return [
    ...S(YONA, 'この村は、夜が、とても暗くて。\n子どもたちが、こわがって、泣くの。'),
    ...S(YONA, '外で、遊ぶことも、できなくて…。'),
    ...(pro ? S(YONA, `${pro.name}さん、歌が、上手なのね？\n子どもたちを、元気にしてくれない？`) : S(YONA, '歌で、元気にしてくれる人が、いたらねえ…。')),
    ...accept('子どもたちを、元気にする？', [
      ...S(YONA, 'ありがとう！', '都の、広場にいる、歌うたいさんも、\n子どもの扱いが、上手なのよ。'),
    ], S(YONA, 'そう…。'), WQ16.ykidsStart),
  ];
};
const ykidsV1 = voiceOf(WQ16.ykidsStart, WQ16.ykidsDone)(MERO, ['こわがる子には、しゃがんで、目を見て。\n歌は、手拍子できる、短い歌が、一番。', '最後は、みんなで、手をつなぐの。\nひとりじゃないって、分かるでしょう？'],
  ['わたしは、旅の、歌うたい。\n明るい町は、歌が、よく合うわ。'], 'よいやみ村から、歌が、\n聞こえてくるわ。すてき！');

// ───────────── 61. ランプールの、影絵しばい ─────────────
const KAGERO = '影絵師のカゲロウ';
const KAGEKO = '影絵ずきの子';
export const KAGEE_PLAN = [
  { pre: N('白い幕に、手の影を、映してみる。\n…周りが、明るすぎて、影が、うすい。'),
    ask: 'くっきりした、影を、\n映すには？', opts: ['周りを、少し、暗くする', 'もっと、明かりを、増やす', '幕を、外してしまう'],
    ans: 0,
    miss: ['…いや、明かりを、増やすと、影が、もっと、うすくなる。', '…いや、幕が、ないと、影が、映らない。'],
    yes: '周りを、少し、暗くする。\n影が、くっきり、浮かんだ！' },
  { pre: S(KAGERO, '大きな、竜の影を、出したいんだ。'),
    ask: '影を、大きくするには？', opts: ['手を、明かりに、近づける', '手を、幕に、近づける', '手を、後ろに、隠す'],
    ans: 0,
    miss: ['…いや、幕に近づけると、影は、小さくなる。', '…いや、隠したら、影が、消えてしまう。'],
    yes: '手を、明かりに、近づける。\n大きな、竜の影だ！' },
  { pre: S(KAGERO, 'いよいよ、本番だ！'),
    ask: 'お客さんを、楽しませるには？', opts: ['お話に、合わせて、動かす', 'ずっと、同じ形のまま', 'だまって、すぐ、終わる'],
    ans: 0,
    miss: ['…いや、同じ形だと、お客さんが、あきてしまう。', '…いや、それでは、お話が、伝わらない。'],
    yes: 'お話に、合わせて、動かす。\n影が、生きているみたいだ！' },
];
const kageeScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('幕の上で、影の竜が、空を、飛ぶ。\n小屋いっぱいに、拍手が、ひびいた！'),
  ...S(KAGERO, 'やった…！\n町の子たちが、こんなに、笑ってる！'),
  ...S(pro.name, '光と影は、仲良しなんだ。\n明るすぎても、暗すぎても、だめなのさ。'),
  ...S(KAGEKO, '影絵って、すごい！\nわたしも、やってみたい！'),
  ...S(KAGERO, 'これは、影絵小屋からの、お礼だよ！'),
  ...rewardSteps(Q.kagee),
];
const kageeHost = (x) => {
  if (x.flag(WQ16.kageeDone)) return S(KAGERO, '影絵しばい、毎晩、大入りさ！\n光と影は、仲良しだね。');
  if (!x.flag(WQ16_OPEN.kagee)) return S(KAGERO, 'ここは、影絵の、小屋だよ。');
  const pro = proOf(x, Q.kagee);
  if (x.flag(WQ16.kageeStart)) {
    if (!pro) return [...S(KAGERO, '芸の道の人は、来たかい？'), ...need(Q.kagee)];
    return [
      ...S(KAGERO, `${pro.name}さん！\n影絵しばい、手伝ってくれ！`),
      ...quiz(pro, KAGEE_PLAN, kageeScene(pro), S(KAGERO, '…うまく、いかないな。\n影絵ずきの子にも、聞いてみて。')),
    ];
  }
  return [
    ...S(KAGERO, 'この町は、明るすぎて、\n影絵が、ぼんやりするんだ。'),
    ...S(KAGERO, 'お客さんも、来なくなって…。'),
    ...(pro ? S(KAGERO, `${pro.name}さん、芸の道の人だね？\n影絵しばいを、手伝ってくれないか。`) : S(KAGERO, '芸の道の人が、いてくれたらなあ…。')),
    ...accept('影絵しばいを、手伝う？', [
      ...S(KAGERO, 'ありがとう！', '東の、影絵ずきの子も、\n影の作り方に、詳しいんだ。'),
    ], S(KAGERO, 'そうかい…。'), WQ16.kageeStart),
  ];
};
const kageeV1 = voiceOf(WQ16.kageeStart, WQ16.kageeDone)(KAGEKO, ['影は、周りが、少し暗い方が、\nくっきり、映るんだよ。', '手を、明かりに、近づけると、大きな影。\nお話に、合わせて、動かすの！'],
  ['影絵、大好き！\nでも、町が、明るすぎるの。'], '影絵の竜、かっこよかった！\nまた、見に行くね！');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests16(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ16.ylampStart) && !f(WQ16.ylampDone)) q('ylamp', { who: 'fq_ylamp_host', ready: false, text: 'ランプ番のトモスに、話しかけよう', hint: `よいやみ村の、井戸の東。火の消し方・すす・しん…都の灯台の技師の話が、ヒントになる。${jobHint('ylamp')}` });
  if (f(WQ16.ykidsStart) && !f(WQ16.ykidsDone)) q('ykids', { who: 'fq_ykids_host', ready: false, text: '子どものお母さんヨナに、話しかけよう', hint: `よいやみ村の、南の原っぱ。話し方・歌・最後のひと工夫…都の歌うたいの話が、ヒントになる。${jobHint('ykids')}` });
  if (f(WQ16.kageeStart) && !f(WQ16.kageeDone)) q('kagee', { who: 'fq_kagee_host', ready: false, text: '影絵師のカゲロウに、話しかけよう', hint: `ランプールの、南東の小屋。明るさ・影の大きさ・動かし方…影絵ずきの子の話が、ヒントになる。${jobHint('kagee')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK16_SCRIPTS = {
  fq_ylamp_host: ylampHost, fq_ylamp_v1: ylampV1,
  fq_ykids_host: ykidsHost, fq_ykids_v1: ykidsV1,
  fq_kagee_host: kageeHost, fq_kagee_v1: kageeV1,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK16_STORY_SCRIPTS = [];
