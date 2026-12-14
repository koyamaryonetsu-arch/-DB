// お仕事いらい板の たのまれごと 65〜67（第127回 A班。docs/plan-part4.md の 14-2）の だいほん
// 人の 置き場所は maps/work-quests18.js
// 一らん（WORK18_QUESTS）・だいほん（WORK18_SCRIPTS）・クエストの 画面（workSubQuests18）は data/sidequests-family.js で まぜる
//
// ・第4部 第2章 第4幕の 話し合いの 島・水の 都・湖の 北の 岸・4つの 国の 町。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ 決まり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先・第1部・第2部の ひみつには ふれない
//
// 65. 話し合いの島の、王様の席（小学校の先生の 流れ）… 丸く ならべる・1人ずつ じゅんに 話す・さいごまで 聞く
// 66. 四つの国の、話し合いの下準備（会社員の 流れ。4つの 国を 回る）… 話し合う ことを 先に くばる・時間を 決める・決まった ことを 書き残す
// 67. まんなかの湖の、渡し守（僧侶の 流れ。酒場の 仲間でも できる）… まず 休ませる・はれた 所を 冷やす・温かい 物を 食べて よく ねむる
import { S, N, proOf, need } from './fq-common.js?v=979fc85421d7';
import { rewardSteps } from './sidequests-work2.js?v=979fc85421d7';
import { quiz } from './sidequests-work9.js?v=979fc85421d7';
import { WQ18, WQ18_OPEN } from '../maps/work-quests18.js?v=979fc85421d7';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK18_QUESTS = [
  { id: 'dseat', name: '話し合いの島の、王様の席', done: WQ18.dseatDone, roots: ['elem_teacher'], job: '小学校の先生', legend: 'jigoku_sensei', town: '話し合いの島', open: [WQ18_OPEN.dseat],
    start: WQ18.dseatStart, who: '島の世話係トモエ', npc: 'fq_dseat_host', where: '話し合いの島の、塔の西',
    paper: '四人の王様が、話し合いをします。\nみんなが、気持ちよく話せる、席の並べ方を、教えて！',
    reward: { gold: 13000, medals: 3, goods: [['seed_mag', 2], ['star_sand', 5], ['silver_shard', 8]] } },
  { id: 'dprep', name: '四つの国の、話し合いの下準備', done: WQ18.dprepDone, roots: ['salaryman'], job: '会社員', legend: 'black_cardman', town: '水の都アクアリア', open: [WQ18_OPEN.dprep],
    start: WQ18.dprepStart, who: '王の書記官フミ', npc: 'fq_dprep_host', where: '水の都アクアリアの、広場の東',
    paper: '大きな話し合いの、準備が、間に合いません。\n会議の、段取りに強い人、四つの国を回って、助けて！',
    reward: { gold: 13000, medals: 3, goods: [['seed_def', 2], ['magic_water', 2], ['land_shard', 6]] } },
  { id: 'dferry', name: 'まんなかの湖の、渡し守', done: WQ18.dferryDone, roots: ['priest'], job: '僧侶', legend: 'guard_god', town: 'まんなかの湖', open: [WQ18_OPEN.dferry],
    start: WQ18.dferryStart, who: '渡し守のじいさんロウ', npc: 'fq_dferry_host', where: 'まんなかの湖の、北のさん橋',
    paper: '船をこぎすぎて、こしと手が、痛くてたまらん。\n手当ての得意な人、来ておくれ。（酒場の仲間でも大丈夫）',
    reward: { gold: 13000, medals: 3, goods: [['seed_hp', 2], ['toku_herb', 3], ['star_shard', 4]] } },
];
const Q = Object.fromEntries(WORK18_QUESTS.map((q) => [q.id, q]));

// ───────────── 65. 話し合いの島の、王様の席 ─────────────
const TOMOE = '島の世話係トモエ';
const KANADE = '都の先生カナデ';
export const DSEAT_PLAN = [
  { pre: N('島の広場に、四つのいすが、\nばらばらに、置いてある。'),
    ask: 'いすは、\nどう並べる？', opts: ['一列に、ずらりと並べる', '丸く並べて、みんなの顔が見えるように', '一番えらい王様だけ、高い席に'],
    ans: 1,
    miss: ['…いや、一列では、となりの人の顔が、見えない。', '…いや、高い席があると、話しにくくなる。'],
    yes: '丸く並べて、みんなの顔が見えるように。\nどの席も、同じ高さだ！' },
  { pre: S(TOMOE, '話す時は、どうしたら、いいかしら。'),
    ask: '話す時の、\n決まりは？', opts: ['みんな、いっぺんに話す', '声の大きい人だけ、話す', '一人ずつ、順番に話す'],
    ans: 2,
    miss: ['…いや、いっぺんでは、だれの話も、聞こえない。', '…いや、声の小さい人の話も、大事だ。'],
    yes: '一人ずつ、順番に話す。\nだれの声も、ちゃんと、届くように！' },
  { pre: S(TOMOE, 'あとは、聞く時ね…。'),
    ask: '人の話を、\n聞く時は？', opts: ['最後まで、しっかり聞く', '途中で、口をはさむ', '自分の番まで、ねむっている'],
    ans: 0,
    miss: ['…いや、途中で止めると、言いたい事が、伝わらない。', '…いや、ねむっていては、話し合いに、ならない。'],
    yes: '最後まで、しっかり聞く。\nそれが、話し合いの、一番の決まりだ！' },
];
const dseatScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('四つのいすが、丸く、きれいに並んだ。\n真ん中に、小さな花が、かざられた。'),
  ...S(TOMOE, 'すてき…！\nこれなら、王様たちも、話しやすいわ。'),
  ...S(pro.name, '話し合いは、みんなの顔を見て、\n順番に話して、最後まで聞く。それだけです。'),
  ...S(KANADE, 'わたしの、教室と、同じですね。\n王様も、子どもも、変わりません。'),
  ...S(TOMOE, 'これは、島の世話係からの、お礼です！'),
  ...rewardSteps(Q.dseat),
];
const dseatHost = (x) => {
  if (x.flag(WQ18.dseatDone)) return S(TOMOE, '丸いいすは、とても、評判がいいの。\n王様たち、にこにこしていたわ。');
  if (!x.flag(WQ18_OPEN.dseat)) return S(TOMOE, 'わたしは、島の、世話係です。');
  const pro = proOf(x, Q.dseat);
  if (x.flag(WQ18.dseatStart)) {
    if (!pro) return [...S(TOMOE, '話し合いの決まりに、詳しい人は？'), ...need(Q.dseat)];
    return [
      ...S(TOMOE, `${pro.name}さん！\n席の並べ方を、お願いします！`),
      ...quiz(pro, DSEAT_PLAN, dseatScene(pro), S(TOMOE, '…うーん。\n都の、先生に、聞いてみてくれる？')),
    ];
  }
  return [
    ...S(TOMOE, '四つの国の、王様が、\nこの島で、話し合いをするの。'),
    ...S(TOMOE, 'でも、席の並べ方で、\nもめてしまって…。'),
    ...(pro ? S(TOMOE, `${pro.name}さん…先生ですね？\nみんなが、話しやすい席を、教えて。`) : S(TOMOE, '子どもたちの、話し合いに、詳しい人が、いたらなあ…。')),
    ...accept('席の並べ方を、手伝う？', [
      ...S(TOMOE, 'ありがとう！', '水の都に、学校の先生が、\nいるって、聞いたことがあるわ。'),
    ], S(TOMOE, 'そうですか…。'), WQ18.dseatStart),
  ];
};
const dseatV1 = voiceOf(WQ18.dseatStart, WQ18.dseatDone)(KANADE, ['いすは、丸く並べると、\nみんなの顔が、見えるのよ。', '話す時は、一人ずつ、順番に。\n聞く時は、最後まで、しっかりと。'],
  ['わたしは、都の、学校の先生。\n子どもたちと、毎日、話し合いをするの。'], '島の席が、丸く並んだそうね。\nすてきだわ！');

// ───────────── 66. 四つの国の、話し合いの下準備 ─────────────
const FUMI = '王の書記官フミ';
const CHOBA = 'ハーベスタの帳場係';
const TOKEI = 'ランプールの時計番';
const KIROKU = 'ウィンデルの記録係';
export const DPREP_PLAN = [
  { pre: N('書記官のつくえに、紙のたばが、\n山のように、積まれている。'),
    ask: '話し合いの前に、\nまず、何をする？', opts: ['話し合う事を、紙に書いて、先に配る', '何も決めずに、始める', 'おやつを、たくさん用意する'],
    ans: 0,
    miss: ['…いや、何も決めないと、話が、まとまらない。', '…いや、おやつだけでは、話し合いに、ならない。'],
    yes: '話し合う事を、紙に書いて、先に配る。\nみんなが、前から、考えられる！' },
  { pre: S(FUMI, 'それから、時間の事も、ありますね。'),
    ask: '時間は、\nどうする？', opts: ['決めずに、好きなだけ話す', '始まりと、終わりの時間を、決めておく', '一番早く来た人が、決める'],
    ans: 1,
    miss: ['…いや、終わりがないと、いつまでも、終わらない。', '…いや、時間は、みんなで、先に決めておくものだ。'],
    yes: '始まりと、終わりの時間を、決めておく。\nみんなが、予定を、立てられる！' },
  { pre: S(FUMI, '話し合いが、終わったら…？'),
    ask: '終わったら、\nどうする？', opts: ['決まった事を、書き残して、配る', 'すぐに、全部、忘れる', '紙を、湖に流す'],
    ans: 0,
    miss: ['…いや、忘れたら、また、同じ話を、する事になる。', '…いや、流したら、だれも、読めない。'],
    yes: '決まった事を、書き残して、配る。\n約束が、ずっと、残る！' },
];
const dprepScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('話し合う事・時間・書き残す紙。\n準備の紙が、きちんと、そろった！'),
  ...S(FUMI, 'できた…！\nこれで、話し合いが、ぐっと、進みます。'),
  ...S(pro.name, '準備が八割、と言います。\n話し合いは、始まる前から、始まっているんです。'),
  ...S(FUMI, '四つの国を、回ってくれて、ありがとう。\nこれは、お城からの、お礼です！'),
  ...rewardSteps(Q.dprep),
];
const dprepHost = (x) => {
  if (x.flag(WQ18.dprepDone)) return S(FUMI, '決まった事は、全部、書きのこします。\n四つの国に、同じ紙を、配るんです。');
  if (!x.flag(WQ18_OPEN.dprep)) return S(FUMI, 'わたしは、王様の、書記官です。');
  const pro = proOf(x, Q.dprep);
  if (x.flag(WQ18.dprepStart)) {
    if (!pro) return [...S(FUMI, '会議の段取りに、強い人は？'), ...need(Q.dprep)];
    return [
      ...S(FUMI, `${pro.name}さん！\n準備の仕方を、教えてください！`),
      ...quiz(pro, DPREP_PLAN, dprepScene(pro), S(FUMI, '…うーん。\nほかの国の人にも、話を聞いてみて。')),
    ];
  }
  return [
    ...S(FUMI, '四つの国の、大きな話し合い。\nでも、何から準備したらいいか…。'),
    ...S(FUMI, 'ほかの国の人は、話し合いの、\nこつを、知っているかしら。'),
    ...(pro ? S(FUMI, `${pro.name}さん、会議に、慣れていそう！\n準備を、手伝ってくれませんか。`) : S(FUMI, '会議に、慣れた人が、いたらなあ…。')),
    ...accept('話し合いの準備を、手伝う？', [
      ...S(FUMI, 'ありがとう！', 'ハーベスタ・ランプール・ウィンデル。\n三つの町の人に、こつを、聞いてきて！'),
    ], S(FUMI, 'そうですか…。'), WQ18.dprepStart),
  ];
};
const dprepVoice = voiceOf(WQ18.dprepStart, WQ18.dprepDone);
const dprepV1 = dprepVoice(CHOBA, ['お祭りの前には、やる事を、紙に書いて、\nみんなに、先に配るのさ。', 'そうすれば、当日、だれも、迷わない。'],
  ['ここは、ハーベスタの、帳場。\nお金と、品物の、出入りを、書いているよ。'], '話し合いの準備、うまくいったそうだね！');
const dprepV2 = dprepVoice(TOKEI, ['始まりの時間と、終わりの時間。\n先に決めておけば、みんな、困らない。', '時計は、みんなの、約束なのじゃ。'],
  ['わしは、ランプールの、時計番。\n夜でも、時計は、正しく回っておる。'], '話し合いは、時間どおりに、終わったかの？');
const dprepV3 = dprepVoice(KIROKU, ['決まった事は、すぐに、書き残す。\nそして、みんなに、配るんだ。', '書いておけば、約束は、消えないからね。'],
  ['わたしは、ウィンデルの、記録係。\n風の国の、出来事を、書き残しているよ。'], '話し合いの、記録を、読んだよ。\nいい約束だね！');

// ───────────── 67. まんなかの湖の、渡し守 ─────────────
const ROU = '渡し守のじいさんロウ';
const SHIZUE = '都の薬師シズエ';
export const DFERRY_PLAN = [
  { pre: N('渡し守のじいさんが、\nこしを、さすっている。'),
    ask: '痛む時は、\nまず、どうする？', opts: ['がまんして、もっと、こぐ', 'まず、ゆっくり、休ませる', '痛い所を、強くたたく'],
    ans: 1,
    miss: ['…いや、がまんすると、もっと、痛くなる。', '…いや、たたくと、ひどくなってしまう。'],
    yes: 'まず、ゆっくり、休ませる。\nじいさんを、日かげに、座らせた！' },
  { pre: S(ROU, '手首が、はれて、熱いんじゃ…。'),
    ask: 'はれて、熱い所は？', opts: ['熱いお湯に、つける', 'そのまま、ほうっておく', '冷たい水で、冷やす'],
    ans: 2,
    miss: ['…いや、はれて熱い時に、温めると、ひどくなる。', '…いや、ほうっておくと、なかなか、治らない。'],
    yes: '冷たい水で、冷やす。\n湖の水で、ぬらした布を、そっと当てた！' },
  { pre: S(ROU, 'ふう…楽になってきたわい。'),
    ask: '元気に、なるには？', opts: ['温かい物を食べて、よくねむる', '夜おそくまで、起きている', '何も食べずに、こぐ'],
    ans: 0,
    miss: ['…いや、ねむらないと、体が、休まらない。', '…いや、食べないと、力が、出ない。'],
    yes: '温かい物を食べて、よくねむる。\n体は、休むと、元気になる！' },
];
const dferryScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('じいさんは、温かいスープを飲んで、\nぐっすりと、ねむった。'),
  ...N('…しばらくして。'),
  ...S(ROU, 'おお…こしも、手も、軽い！\nこれなら、また、船を、こげるわい。'),
  ...S(pro.name, '体の声を、よく聞いてくださいね。\n休むのも、大事な、仕事です。'),
  ...S(SHIZUE, 'いい手当てね。\n休ませて、冷やして、よく食べて、よくねむる。'),
  ...S(ROU, 'これは、渡し守からの、お礼じゃ！'),
  ...rewardSteps(Q.dferry),
];
const dferryHost = (x) => {
  if (x.flag(WQ18.dferryDone)) return S(ROU, '今日も、元気に、船を、こいでおるよ。\n無理は、もう、せんわい。');
  if (!x.flag(WQ18_OPEN.dferry)) return S(ROU, 'わしは、湖の、渡し守じゃ。');
  const pro = proOf(x, Q.dferry);
  if (x.flag(WQ18.dferryStart)) {
    if (!pro) return [...S(ROU, '手当ての、得意な人は、来たかの？'), ...need(Q.dferry)];
    return [
      ...S(ROU, `${pro.name}さんや、\n手当てを、たのむよ。`),
      ...quiz(pro, DFERRY_PLAN, dferryScene(pro), S(ROU, '…あいたた。\n都の、薬師どのに、聞いてみておくれ。')),
    ];
  }
  return [
    ...S(ROU, '島へ、行くのかい。\n船は、そこの、さん橋じゃ。'),
    ...S(ROU, '王様たちを、何度も、運んでのう。\nこしも、手首も、痛くてたまらん。'),
    ...(pro ? S(ROU, `${pro.name}さん、手当てが、得意と見える。\nちょいと、見てくれんか。`) : S(ROU, '手当ての、得意な人が、いたらのう…。')),
    ...accept('渡し守の、手当てを、する？', [
      ...S(ROU, 'ありがたい！', '水の都の、薬師どのは、\n手当てに、詳しいそうじゃ。'),
    ], S(ROU, 'そうかい…。'), WQ18.dferryStart),
  ];
};
const dferryV1 = voiceOf(WQ18.dferryStart, WQ18.dferryDone)(SHIZUE, ['痛む時は、まず、休ませる。\nはれて熱い所は、冷たい水で、冷やすの。', 'そして、温かい物を食べて、よくねむる。\nそれが、一番の、薬よ。'],
  ['わたしは、都の、薬師。\n薬草で、薬を、作っているの。'], '渡し守さん、元気になったそうね。\nよかったわ！');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests18(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ18.dseatStart) && !f(WQ18.dseatDone)) q('dseat', { who: 'fq_dseat_host', ready: false, text: '島の世話係トモエに、話しかけよう', hint: `話し合いの島の、塔の西。席の並べ方・話す順番・聞き方…都の先生の話が、ヒントになる。${jobHint('dseat')}` });
  if (f(WQ18.dprepStart) && !f(WQ18.dprepDone)) q('dprep', { who: 'fq_dprep_host', ready: false, text: '王の書記官フミに、話しかけよう', hint: `水の都アクアリアの、広場の東。ハーベスタ・ランプール・ウィンデルの人の話が、ヒントになる。${jobHint('dprep')}` });
  if (f(WQ18.dferryStart) && !f(WQ18.dferryDone)) q('dferry', { who: 'fq_dferry_host', ready: false, text: '渡し守のじいさんロウに、話しかけよう', hint: `まんなかの湖の、北のさん橋。休ませ方・冷やし方・元気のつけ方…都の薬師の話が、ヒントになる。${jobHint('dferry')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK18_SCRIPTS = {
  fq_dseat_host: dseatHost, fq_dseat_v1: dseatV1,
  fq_dprep_host: dprepHost, fq_dprep_v1: dprepV1, fq_dprep_v2: dprepV2, fq_dprep_v3: dprepV3,
  fq_dferry_host: dferryHost, fq_dferry_v1: dferryV1,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK18_STORY_SCRIPTS = [];
