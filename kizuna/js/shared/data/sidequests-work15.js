// お仕事いらい板の たのまれごと 56〜58（第124回 A班。docs/plan-part4.md の 11-2）の だいほん
// 人の 置き場所は maps/work-quests15.js
// 一らん（WORK15_QUESTS）・だいほん（WORK15_SCRIPTS）・クエストの 画面（workSubQuests15）は data/sidequests-family.js で まぜる
//
// ・第4部 第2章 第1幕の ハーベスタ・ワラビ村。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（ほかの 国）・第1部・第2部の ひみつには ふれない
//
// 56. ワラビ村の、よみがえる畑（気象予報士の 流れ。畑の 職業は ないので、空と 畑の 天気に くわしい 人）… たねまき・霜・ひでり
// 57. 大食料庫の、合わない帳面（会社員の 流れ）… たるの 数・へった 数・まつりで 使った 数
// 58. 収穫まつりの、大かまど（魔法使いの 流れ。酒場の 仲間の 魔法使いでも できる）… 火の 強さ・まき・パンの 焼き方
import { S, N, proOf, need } from './fq-common.js?v=9dd8a46ba8ff';
import { rewardSteps } from './sidequests-work2.js?v=9dd8a46ba8ff';
import { quiz } from './sidequests-work9.js?v=9dd8a46ba8ff';
import { WQ15, WQ15_OPEN } from '../maps/work-quests15.js?v=9dd8a46ba8ff';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK15_QUESTS = [
  { id: 'wfield', name: 'ワラビ村の、よみがえる畑', done: WQ15.wfieldDone, roots: ['kishou'], job: '気象予報士', legend: 'weather_god', town: 'ワラビ村', open: [WQ15_OPEN.wfield],
    start: WQ15.wfieldStart, who: '畑のおじさんムギオ', npc: 'fq_wfield_host', where: 'ワラビ村の、井戸の西',
    paper: '村の畑が、かれてしまいました。たねを、まき直したいのです。\n空と天気に、詳しい人、来てください！',
    reward: { gold: 11000, medals: 3, goods: [['seed_hp', 2], ['toku_herb', 3], ['land_shard', 6]] } },
  { id: 'tally', name: '大食料庫の、合わない帳面', done: WQ15.tallyDone, roots: ['salaryman'], job: '会社員', legend: 'kaichou', town: '実りの国ハーベスタ', open: [WQ15_OPEN.tally],
    start: WQ15.tallyStart, who: '帳面係のカゾエ', npc: 'fq_tally_host', where: 'ハーベスタの、大食料庫の前',
    paper: '食料庫の、たるの数が、帳面と、合いません。\n数字に強い、会社員さん、助けてください！',
    reward: { gold: 11000, medals: 3, goods: [['seed_mag', 2], ['magic_water', 2], ['star_sand', 6]] } },
  { id: 'oven', name: '収穫まつりの、大がま', done: WQ15.ovenDone, roots: ['mage'], job: '魔法使い', legend: 'sennen_mage', town: '実りの国ハーベスタ', open: [WQ15_OPEN.oven],
    start: WQ15.ovenStart, who: 'かま番のホムラ', npc: 'fq_oven_host', where: 'ハーベスタの、広場の西',
    paper: 'まつりの、大がまの火が、うまく、つきません。\n火の魔法が、使える人、来て！（酒場の仲間でも大丈夫）',
    reward: { gold: 11000, medals: 3, goods: [['seed_str', 2], ['silver_shard', 8], ['elf_drink', 1]] } },
];
const Q = Object.fromEntries(WORK15_QUESTS.map((q) => [q.id, q]));

// ───────────── 56. ワラビ村の、よみがえる畑 ─────────────
const MUGIO = '畑のおじさんムギオ';
const KUMONE = '空見のおばあさんクモネ';
export const WFIELD_PLAN = [
  { pre: N('かれた畑に、町から、分けてもらった、\nたねの、袋が、ならんでいる。'),
    ask: 'たねを、まくのは、\nいつが、いい？', opts: ['からからに、晴れた日が続く時', '雨が、ふる前の日', '大風の、ふく日'],
    ans: 1,
    miss: ['…いや、晴ればかりだと、たねが、かわいてしまう。', '…いや、大風だと、たねが、とんでいってしまう。'],
    yes: '雨が、ふる前の日に、まこう。\n雨が、土を、しめらせてくれる！' },
  { pre: S(MUGIO, '朝は、冷えるんだよなあ。\n葉っぱが、白くなる日も、ある。'),
    ask: '霜が、おりそうな、\n寒い夜の前には？', opts: ['わらや、ぬので、芽を、おおう', '水を、たっぷり、まいておく', '何も、しない'],
    ans: 0,
    miss: ['…いや、ぬれた芽は、かえって、凍ってしまう。', '…いや、それでは、芽が、凍ってしまう。'],
    yes: 'わらや、ぬので、芽を、おおう。\n冷たい空気から、守れる！' },
  { pre: S(MUGIO, '最後に、晴れが、続く時は？'),
    ask: '雨が、ふらない日が、\n続きそうな時は？', opts: ['お昼に、水を、たっぷり', '朝か夕方に、根元へ、水を', '畑を、あきらめる'],
    ans: 1,
    miss: ['…いや、お昼は、水が、すぐ、かわいてしまう。', '…いや、あきらめるのは、まだ早い！'],
    yes: '朝か、夕方に、根元へ、水を。\n水が、むだにならない！' },
];
const wfieldScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('村のみんなで、たねを、まいた。\nわらも、しいた。'),
  ...S(MUGIO, '空を見て、畑を、守る…\nこれなら、また、実るぞ！'),
  ...S(pro.name, '明日は、雨の予報です。\nたねまきには、ちょうど、いい日ですよ。'),
  ...S(KUMONE, 'ほっほ。空の読める人が、\nもう一人、増えたのう。'),
  ...S(MUGIO, 'これは、村みんなからの、お礼だ！'),
  ...rewardSteps(Q.wfield),
];
const wfieldHost = (x) => {
  if (x.flag(WQ15.wfieldDone)) return S(MUGIO, '見てくれ！\n畑に、緑の芽が、いっぱいだ！');
  if (!x.flag(WQ15_OPEN.wfield)) return S(MUGIO, 'わしは、村の、畑の番じゃ。');
  const pro = proOf(x, Q.wfield);
  if (x.flag(WQ15.wfieldStart)) {
    if (!pro) return [...S(MUGIO, '空に、詳しい人は、来たかい？'), ...need(Q.wfield)];
    return [
      ...S(MUGIO, `${pro.name}さん！\n畑のことを、たのむ！`),
      ...quiz(pro, WFIELD_PLAN, wfieldScene(pro), S(MUGIO, '…うーん。\n空見の、クモネばあさんに、聞いてくれ。')),
    ];
  }
  return [
    ...S(MUGIO, '畑が、かれて、何も、とれん。\nたねを、まき直したいんじゃが…。'),
    ...S(MUGIO, 'いつ、まけばいいか、\n空のことが、さっぱり、分からん。'),
    ...(pro ? S(MUGIO, `${pro.name}さん…空に、詳しいそうじゃな？\n畑を、見てくれんか。`) : S(MUGIO, '空と、天気に、詳しい人が、いたらのう…。')),
    ...accept('畑の、たねまきを、手伝う？', [
      ...S(MUGIO, 'たすかる！', '東の、空見のクモネばあさんも、\n空のことに、詳しいぞ。'),
    ], S(MUGIO, 'そうか…。'), WQ15.wfieldStart),
  ];
};
const wfieldV1 = voiceOf(WQ15.wfieldStart, WQ15.wfieldDone)(KUMONE, ['たねは、雨の前の日に、まくんじゃ。\n霜の夜は、わらで、芽を、おおう。', '晴れが続いたら、朝か夕方に、\n根元へ、水を、やるんじゃよ。'],
  ['わしは、毎日、空を見ておる。\n雲の形で、明日の天気が、分かるのじゃ。'], '畑に、芽が出たのう。\n空も、喜んでおるわい。');

// ───────────── 57. 大食料庫の、合わない帳面 ─────────────
const KAZOE = '帳面係のカゾエ';
const GORON = 'たる運びのゴロン';
export const TALLY_PLAN = [
  { pre: N('帳面には、たるの数が、\nびっしりと、書いてある。'),
    ask: '麦のたるが、30。\n小鬼に、8つ、取られたら？', opts: ['38', '22', '24'],
    ans: 1,
    miss: ['…いや、取られたなら、へるはずだ。', '…いや、もう一度、引き算を、してみよう。'],
    yes: '30から、8を、引いて、22。\n帳面に、書いておこう！' },
  { pre: S(KAZOE, 'つぼの方は、どうでしょう？'),
    ask: 'はちみつのつぼが、\n1列に、6つ。それが、4列。', opts: ['10', '24', '20'],
    ans: 1,
    miss: ['…いや、足すのでは、なくて、かけ算だ。', '…いや、6が、4つで…もう少し、多い。'],
    yes: '6つが、4列で、24！\nかけ算で、すぐ、数えられる！' },
  { pre: S(KAZOE, '最後に、まつりの分です。'),
    ask: '帳面を、合わせる時、\n一番、大事なことは？', opts: ['だいたいで、いいことにする', '使った時に、すぐ、書いておく', '数えるのを、やめる'],
    ans: 1,
    miss: ['…いや、だいたいだと、また、合わなくなる。', '…いや、やめたら、だれにも、分からなくなる。'],
    yes: '使った時に、すぐ、書いておく。\nそれが、一番の、近道です！' },
];
const tallyScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('帳面の数と、たるの数が、\nぴったり、合った！'),
  ...S(KAZOE, '合いました…！\nこれで、王様に、報告できます！'),
  ...S(pro.name, '報告・連絡・相談。\nそれから、すぐ書く、ですね。'),
  ...S(GORON, 'さすがだなあ。\nおれも、運ぶたびに、書くよ。'),
  ...S(KAZOE, 'これは、食料庫からの、お礼です。'),
  ...rewardSteps(Q.tally),
];
const tallyHost = (x) => {
  if (x.flag(WQ15.tallyDone)) return S(KAZOE, '帳面は、毎日、ぴったりです。\nすぐ書く、くせが、つきました！');
  if (!x.flag(WQ15_OPEN.tally)) return S(KAZOE, 'わたしは、食料庫の、帳面係です。');
  const pro = proOf(x, Q.tally);
  if (x.flag(WQ15.tallyStart)) {
    if (!pro) return [...S(KAZOE, '数字に強い、会社員さんは？'), ...need(Q.tally)];
    return [
      ...S(KAZOE, `${pro.name}さん！\n一緒に、帳面を、合わせてください。`),
      ...quiz(pro, TALLY_PLAN, tallyScene(pro), S(KAZOE, '…あれれ。\nたる運びの、ゴロンさんにも、聞いてみて。')),
    ];
  }
  return [
    ...S(KAZOE, 'たるの数が、帳面と、\n全然、合わないんです…。'),
    ...S(KAZOE, '小鬼に、取られた分も、あって…\nもう、頭が、こんがらがって。'),
    ...(pro ? S(KAZOE, `${pro.name}さん、会社員さんですね？\n数字の整理、お願いできませんか。`) : S(KAZOE, '数字に強い、会社員さんが、いたら…。')),
    ...accept('帳面を、合わせるのを、手伝う？', [
      ...S(KAZOE, 'ありがとうございます！', '西の、たる運びのゴロンさんも、\n数え方を、知っていますよ。'),
    ], S(KAZOE, 'そうですか…。'), WQ15.tallyStart),
  ];
};
const tallyV1 = voiceOf(WQ15.tallyStart, WQ15.tallyDone)(GORON, ['取られた分は、引き算。\nならんだ分は、かけ算で、数えるんだ。', '運んだら、すぐ、書く。\n後で、まとめて書くと、まちがえる。'],
  ['おれは、たる運びの、ゴロン！\n毎日、たるを、運んでるんだ。'], '帳面、ぴったりだってな！\nさすがだぜ。');

// ───────────── 58. 収穫まつりの、大かまど ─────────────
const HOMURA = 'かま番のホムラ';
const CHEF = 'まつりの料理長';
export const OVEN_PLAN = [
  { pre: N('広場の、大きな、石のかま。\n中は、真っ暗で、冷えている。'),
    ask: 'かまに、火を、つける。\nまずは？', opts: ['いきなり、大きな炎の呪文', '小さな火で、細い枝から', '水を、かける'],
    ans: 1,
    miss: ['…いや、いきなりでは、かまどが、こわれてしまう。', '…いや、水では、火が、消えてしまう。'],
    yes: '小さな火を、細い枝から。\nだんだん、大きく、育てる！' },
  { pre: S(HOMURA, 'まきは、どれを、使う？'),
    ask: 'よく燃える、まきは？', opts: ['よく、かわいた、まき', 'ぬれた、まき', '青い、生の枝'],
    ans: 0,
    miss: ['…いや、ぬれた、まきは、けむりばかり出る。', '…いや、生の枝は、なかなか、燃えない。'],
    yes: 'よく、かわいた、まきだ！\nぱちぱち、いい音で、燃える！' },
  { pre: S(HOMURA, 'さあ、パンを、焼くよ！'),
    ask: 'パンを、おいしく、\n焼くには？', opts: ['一番強い火で、一気に', 'ほどよい火で、じっくり', '火を、消してから、入れる'],
    ans: 1,
    miss: ['…いや、強すぎると、外だけ、こげてしまう。', '…いや、火を消したら、焼けない。'],
    yes: 'ほどよい火で、じっくり。\n中まで、ふっくら、焼ける！' },
];
const ovenScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('大がまに、あかあかと、火が、ともった！\n焼きたてパンの、いいにおい！'),
  ...S(HOMURA, 'やった！\nこれで、まつりの、パンが、焼ける！'),
  ...S(pro.name, '魔法の火も、普通の火も、\n育て方は、同じなんだ。'),
  ...S(CHEF, 'ふっくら、焼けてるじゃないか！\nこりゃあ、いい、パンだ。'),
  ...S(HOMURA, 'これは、まつりからの、お礼だよ！'),
  ...rewardSteps(Q.oven),
];
const ovenHost = (x) => {
  if (x.flag(WQ15.ovenDone)) return S(HOMURA, '大がまの火、毎日、\nちょうどいい、ほどよい火さ！');
  if (!x.flag(WQ15_OPEN.oven)) return S(HOMURA, 'あたしは、まつりの、かま番。');
  const pro = proOf(x, Q.oven);
  if (x.flag(WQ15.ovenStart)) {
    if (!pro) return [...S(HOMURA, '火の魔法の、使い手は、来た？'), ...need(Q.oven)];
    return [
      ...S(HOMURA, `${pro.name}さん！\n大がまの火、たのむよ！`),
      ...quiz(pro, OVEN_PLAN, ovenScene(pro), S(HOMURA, '…あちち。\nまつりの、料理長にも、こつを、聞いてみて。')),
    ];
  }
  return [
    ...S(HOMURA, '大がまの火が、うまく、つかなくて。\nまつりの、パンが、焼けないんだ。'),
    ...S(HOMURA, 'けむりばっかり、出ちゃってさ…。'),
    ...(pro ? S(HOMURA, `${pro.name}さん、魔法使いだね？\n火を、つけてくれないかい。`) : S(HOMURA, '火の魔法が、使える人が、いたらねえ…。')),
    ...accept('大がまの、火を、つける？', [
      ...S(HOMURA, 'ありがとう！', '東の、まつりの料理長も、\nかまのことに、詳しいよ。'),
    ], S(HOMURA, 'そうかい…。'), WQ15.ovenStart),
  ];
};
const ovenV1 = voiceOf(WQ15.ovenStart, WQ15.ovenDone)(CHEF, ['火は、小さな火から、細い枝で、\n育てるんだ。まきは、かわいた物を。', 'パンは、ほどよい火で、じっくり。\n強すぎると、こげちまうぞ。'],
  ['わしは、まつりの、料理長。\nかまの火が、つかんと、困るのう。'], '大がまの、パン、\nふっくらで、最高じゃ！');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests15(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ15.wfieldStart) && !f(WQ15.wfieldDone)) q('wfield', { who: 'fq_wfield_host', ready: false, text: '畑のおじさんムギオに、話しかけよう', hint: `ワラビ村の、井戸の西。たねまき・霜・晴れの日の水…空見のクモネの話が、ヒントになる。${jobHint('wfield')}` });
  if (f(WQ15.tallyStart) && !f(WQ15.tallyDone)) q('tally', { who: 'fq_tally_host', ready: false, text: '帳面係のカゾエに、話しかけよう', hint: `ハーベスタの、大食料庫の前。引き算・かけ算・書き方…たる運びのゴロンの話が、ヒントになる。${jobHint('tally')}` });
  if (f(WQ15.ovenStart) && !f(WQ15.ovenDone)) q('oven', { who: 'fq_oven_host', ready: false, text: 'かま番のホムラに、話しかけよう', hint: `ハーベスタの、広場の西。火のつけ方・まき・焼き方…まつりの料理長の話が、ヒントになる。${jobHint('oven')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK15_SCRIPTS = {
  fq_wfield_host: wfieldHost, fq_wfield_v1: wfieldV1,
  fq_tally_host: tallyHost, fq_tally_v1: tallyV1,
  fq_oven_host: ovenHost, fq_oven_v1: ovenV1,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK15_STORY_SCRIPTS = [];
