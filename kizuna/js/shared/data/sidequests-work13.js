// お仕事いらい板の たのまれごと 50〜52（第122回 A班。docs/plan-part4.md の 8-2）の だいほん
// 人の 置き場所は maps/work-quests13.js
// 一らん（WORK13_QUESTS）・だいほん（WORK13_SCRIPTS）・クエストの 画面（workSubQuests13）は data/sidequests-family.js で まぜる
//
// ・第4部 第1章 第3幕の 大ダム・かれ川の 村・水の 都。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（王の その後・ほかの 国）・第1部・第2部の ひみつには ふれない
//
// 50. ダムの、ポンプ室の見回り（設備屋の 流れ）… どの ポンプが 止まって いるか・まず 何を 見るか・つまった 物
// 51. 少ない水の、村の料理（料理人の 流れ）… お米の たき方・あらった 水・のどが かわかない 味つけ
// 52. かれ川の村の、具合の悪い人（人を 助ける 流れ。回復の 呪文の 僧侶 から）… 休ませる 所・水の 飲ませ方・水に まぜる 物
import { S, N, proOf, need } from './fq-common.js?v=a6da5a1da926';
import { rewardSteps } from './sidequests-work2.js?v=a6da5a1da926';
import { quiz } from './sidequests-work9.js?v=a6da5a1da926';
import { WQ13, WQ13_OPEN } from '../maps/work-quests13.js?v=a6da5a1da926';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK13_QUESTS = [
  { id: 'patrol', name: 'ダムの、ポンプ室の見回り', done: WQ13.patrolDone, roots: ['setsubiya'], job: '設備屋', legend: 'facility_genius', town: '大ダム', open: [WQ13_OPEN.patrol],
    start: WQ13.patrolStart, who: 'ダムの見回り番ゲン', npc: 'fq_patrol_host', where: '大ダムの1階、南東のポンプ室',
    paper: 'ダムのポンプが、1台、止まっているようです。\n機械に強い、設備屋さん、見回りを手伝ってください！',
    reward: { gold: 9500, medals: 3, goods: [['silver_shard', 8], ['seed_def', 2], ['land_shard', 5]] } },
  { id: 'drycook', name: '少ない水の、村の料理', done: WQ13.drycookDone, roots: ['cook'], job: '料理人', legend: 'five_star_chef', town: 'かれ川の村', open: [WQ13_OPEN.drycook],
    start: WQ13.drycookStart, who: '村の料理番ナベコ', npc: 'fq_drycook_host', where: 'かれ川の村の、北東の村長の家',
    paper: '井戸がかれて、料理の水も、足りません。\n少ない水でも、おいしく作れる、料理人さん、来てください！',
    reward: { gold: 9500, medals: 3, goods: [['seed_hp', 2], ['toku_herb', 3], ['star_sand', 5]] } },
  { id: 'nurse', name: 'かれ川の村の、具合の悪い人', done: WQ13.nurseDone, roots: ['priest'], job: '僧侶', legend: 'guard_god', town: 'かれ川の村', open: [WQ13_OPEN.nurse],
    start: WQ13.nurseStart, who: '看病するハナ', npc: 'fq_nurse_host', where: 'かれ川の村の、南西の家',
    paper: '水が足りなくて、村の人が、ぐったりしています。\n人を助ける仕事の、僧侶さんたち、どうか、見てあげてください！',
    reward: { gold: 9500, medals: 3, goods: [['seed_mp', 2], ['magic_water', 2], ['elf_drink', 1]] } },
];
const Q = Object.fromEntries(WORK13_QUESTS.map((q) => [q.id, q]));

// ───────────── 50. ダムの、ポンプ室の見回り ─────────────
const GEN = 'ダムの見回り番ゲン';
const PIPE = '都の水道係パイプ';
export const PATROL_PLAN = [
  { pre: N('ポンプ室には、大きなポンプが、3台。\nゴウンゴウンと、低い音が、ひびいている。'),
    ask: '3台の、ポンプ。\nどれが、止まっている？', opts: ['ゴウンゴウン、鳴っている', '音がなく、ふるえてもいない', 'ぽたぽた、水がもれている'],
    ans: 1,
    miss: ['…いや、鳴っているのは、動いている、しるしだ。', '…いや、もれているのは、つなぎ目が、古いだけだ。'],
    yes: '音も、ふるえも、ない…\n真ん中の、ポンプが、止まっている！' },
  { pre: N('止まったポンプの、周りを、\nぐるりと、見て回った。'),
    ask: '止まったポンプ。\nまず、何を、見る？', opts: ['電気が、来ているか', 'ポンプの、色', 'ポンプの、名前'],
    ans: 0,
    miss: ['…いや、色では、動くかどうか、分からない。', '…いや、名前では、こしょうは、分からない。'],
    yes: 'まずは、電気。\n…ランプは、ついている。電気は、来ている！' },
  { pre: N('電気は、来ている。\nでも、ポンプは、動かない。'),
    ask: '次は、どこを、見る？', opts: ['ポンプを、けとばす', '吸い込み口に、何か、つまっていないか', '新しいポンプを、すぐ、たのむ'],
    ans: 1,
    miss: ['…いや、けとばしたら、もっと、こわれる。', '…いや、まずは、今のポンプを、調べよう。'],
    yes: '吸い込み口に…ロボットの、ねじが、\nいっぱい、つまっていた！' },
];
const patrolScene = (pro) => [
  ['sfx', 'key'],
  ...N('ねじを、取りのぞくと…\nポンプが、ゴウン、と、動き出した！'),
  ...S(GEN, 'おお…！\nさすがは、設備の、プロだ！'),
  ...S(pro.name, '見回りの帳面に、つまりやすい、\nって、書いておきましょう。'),
  ...S(GEN, 'ダムは、わしの、自慢なんだ。\n…水は、ためるだけじゃ、だめなんだがな。'),
  ...S(GEN, 'これは、見回りを、手伝ってくれた、お礼だ。'),
  ...rewardSteps(Q.patrol),
];
const patrolHost = (x) => {
  if (x.flag(WQ13.patrolDone)) return S(GEN, 'ポンプは、3台とも、元気だよ。\n…ありがとうな。');
  if (!x.flag(WQ13_OPEN.patrol)) return S(GEN, 'ここは、ダムの、ポンプ室だ。');
  const pro = proOf(x, Q.patrol);
  if (x.flag(WQ13.patrolStart)) {
    if (!pro) return [...S(GEN, '機械に、強い人は、来てくれたかい？'), ...need(Q.patrol)];
    return [
      ...S(GEN, `${pro.name}さん！\nポンプの、見回りを、たのむよ。`),
      ...quiz(pro, PATROL_PLAN, patrolScene(pro), S(GEN, '…うーん。\n都の、水道係の話を、聞いてから、また来てくれ。')),
    ];
  }
  return [
    ...S(GEN, 'わしは、ダムの、見回り番。\nロボットが、増えてから、こわくてなあ。'),
    ...S(GEN, 'ポンプが、1台、止まっているようだが、\nどれだか、分からんのだ。'),
    ...(pro ? S(GEN, `${pro.name}さん…あんた、設備の人だね？\n見回りを、手伝ってくれないか。`) : S(GEN, '機械に、強い人が、いたらなあ…。')),
    ...accept('ポンプ室の、見回りを、手伝う？', [
      ...S(GEN, 'たすかるよ！', '都の、水道係の、パイプも、詳しいぞ。'),
    ], S(GEN, 'そうかい…。'), WQ13.patrolStart),
  ];
};
const patrolV1 = voiceOf(WQ13.patrolStart, WQ13.patrolDone)(PIPE, ['止まったポンプは、音もしないし、ふるえもしない。\nもれているのは、つなぎ目が、古いだけさ。', '止まっていたら、まず、電気。\nそれでも、だめなら、吸い込み口の、つまりだね。'],
  ['わたしは、都の水道係。\n水路の水は、全部、ダムから来るんだ。'], 'ポンプが、直ったって？\nゲンさん、喜んでただろう！');

// ───────────── 51. 少ない水の、村の料理 ─────────────
const NABEKO = '村の料理番ナベコ';
const TOME = '昔の料理番トメじい';
export const DRYCOOK_PLAN = [
  { pre: S(NABEKO, 'まずは、お米！'),
    ask: '水が、少ない。\nお米は、どう、たく？', opts: ['たっぷりの水で、ゆでて、すてる', 'ちょうどの水で、ふたをして、たく', '水を使わず、いる'],
    ans: 1,
    miss: ['…いや、すてる水が、むだになる。', '…いや、いっただけでは、かたくて、食べられない。'],
    yes: 'ちょうどの水で、ふたをして、\nじっくり、たけば、むだがない！' },
  { pre: S(NABEKO, 'つぎは、野菜！'),
    ask: '野菜を、あらった水は？', opts: ['すぐに、すてる', 'ためて、畑の、水やりに使う', '野菜は、あらわない'],
    ans: 1,
    miss: ['…いや、すてたら、むだになる。', '…いや、土が、ついたままは、だめだ。'],
    yes: 'あらった水は、ためておいて、\n畑の、水やりに、使おう！' },
  { pre: S(NABEKO, '最後は、スープの、味つけ！'),
    ask: 'のどが、かわきにくい、\nスープの、味つけは？', opts: ['しおを、たくさん', 'ほした魚や、きのこの、だし', 'さとうを、たくさん'],
    ans: 1,
    miss: ['…いや、しおからいと、のどが、かわく。', '…いや、あますぎても、のどが、かわく。'],
    yes: 'ほした魚と、きのこの、だし！\nしおは、少しで、おいしくなる。' },
];
const drycookScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('少ない水で、ほかほかの、ごはんと、\nいい香りの、スープが、できた！'),
  ...S(NABEKO, 'おいしい…！\nこれなら、水が、少なくても、大丈夫！'),
  ...S(pro.name, '水を、大事に、使えば、\n料理は、もっと、おいしくなりますよ。'),
  ...S(NABEKO, '村のみんなに、作り方を、教えなきゃ！\nこれは、お礼だよ。'),
  ...rewardSteps(Q.drycook),
];
const drycookHost = (x) => {
  if (x.flag(WQ13.drycookDone)) return S(NABEKO, 'あの、ごはんと、スープ、\n村のみんなに、大人気だよ！');
  if (!x.flag(WQ13_OPEN.drycook)) return S(NABEKO, 'わたしは、村の料理番。');
  const pro = proOf(x, Q.drycook);
  if (x.flag(WQ13.drycookStart)) {
    if (!pro) return [...S(NABEKO, '料理の、上手な人は、来てくれた？'), ...need(Q.drycook)];
    return [
      ...S(NABEKO, `${pro.name}さん！\n少ない水の料理、教えて！`),
      ...quiz(pro, DRYCOOK_PLAN, drycookScene(pro), S(NABEKO, 'うーん…。\nトメじいの話を、聞いてから、また来て！')),
    ];
  }
  return [
    ...S(NABEKO, '井戸が、かれて、料理の水も、\n毎日、ほんの少し。'),
    ...S(NABEKO, 'これじゃあ、ごはんも、スープも、\nうまく、作れないよ…。'),
    ...(pro ? S(NABEKO, `${pro.name}さんって、料理の人でしょ？\n手を、かして！`) : S(NABEKO, '料理の上手な人が、いたらなあ…。')),
    ...accept('少ない水の、料理を、考える？', [
      ...S(NABEKO, 'やったあ！', '南の畑の、トメじいも、昔の料理を、知ってるよ。'),
    ], S(NABEKO, 'そっかあ…。'), WQ13.drycookStart),
  ];
};
const drycookV1 = voiceOf(WQ13.drycookStart, WQ13.drycookDone)(TOME, ['昔の、ひでりの時はな、ごはんは、\nちょうどの水で、ふたをして、たいたもんじゃ。', 'あらった水は、畑へ。\nスープは、しおを、減らして、ほした魚の、だしじゃ。'],
  ['わしは、昔の、村の料理番。\n…畑も、からからじゃのう。'], 'ナベコの、ごはん、うまかったわい！');

// ───────────── 52. かれ川の村の、具合の悪い人 ─────────────
const HANA = '看病するハナ';
const YAKUMO = '旅の薬売りヤクモ';
export const NURSE_PLAN = [
  { pre: N('ベッドで、おじいさんと、子どもが、\nぐったりと、ねている。'),
    ask: '水が、足りず、ぐったりした人。\nまず、どこで、休ませる？', opts: ['日なたで、温める', 'すずしい、日かげで、横にする', '外を、歩かせる'],
    ans: 1,
    miss: ['…いや、あついと、もっと、つかれてしまう。', '…いや、歩かせたら、倒れてしまう。'],
    yes: 'すずしい、日かげで、\n体を、横にして、休ませよう。' },
  { pre: N('窓を開けて、風を、通した。\n次は、水だ。'),
    ask: '飲み水は、どう、あげる？', opts: ['一気に、たくさん', '少しずつ、何回にも分けて', 'がまんさせる'],
    ans: 1,
    miss: ['…いや、一気に飲むと、おなかが、びっくりする。', '…いや、がまんは、いちばん、いけない。'],
    yes: '少しずつ、何回にも分けて、\nゆっくり、飲ませよう。' },
  { pre: N('水を、少しずつ、飲ませた。\n顔色が、少し、よくなってきた。'),
    ask: '水に、少しだけ、\nまぜると、よい物は？', opts: ['一つまみの、しおと、さとう', 'からい、スパイス', '氷を、山盛り'],
    ans: 0,
    miss: ['…いや、からいと、のどが、いたくなる。', '…いや、冷たすぎると、おなかを、こわす。'],
    yes: '一つまみの、しおと、さとう。\n体に、すっと、しみこむ。' },
];
const nurseScene = (pro) => [
  ['sfx', 'heal'],
  ...N(`${pro.name}は、回復の、呪文を、唱えた。\n優しい光が、二人を、包んだ…。`),
  ...S('ねこんだおじいさん', 'おお…\n体が、楽に、なってきた…。'),
  ...S('ねこんだ子ども', 'のど、かわいてたの…\nもう、大丈夫！'),
  ...S(HANA, 'ありがとうございます…！\n水の飲ませ方、みんなにも、伝えます。'),
  ...S(pro.name, '水が、もどるまで、\n無理を、させないでくださいね。'),
  ...S(HANA, 'これは、ほんの、お礼です。'),
  ...rewardSteps(Q.nurse),
];
const nurseHost = (x) => {
  if (x.flag(WQ13.nurseDone)) return S(HANA, '二人とも、すっかり、元気です。\n…本当に、ありがとう。');
  if (!x.flag(WQ13_OPEN.nurse)) return S(HANA, 'わたしは、村の看病係です。');
  const pro = proOf(x, Q.nurse);
  if (x.flag(WQ13.nurseStart)) {
    if (!pro) return [...S(HANA, '人を助ける、僧侶さんは…？'), ...need(Q.nurse)];
    return [
      ...S(HANA, `${pro.name}さん。\nどうか、二人を、見てあげてください。`),
      ...quiz(pro, NURSE_PLAN, nurseScene(pro), S(HANA, '…あの。\n薬売りのヤクモさんにも、話を、聞いてみて。')),
    ];
  }
  return [
    ...S(HANA, '井戸が、かれてから、\n具合の悪い人が、増えました。'),
    ...S(HANA, 'わたし一人では、もう、\nどうしたら、いいのか…。'),
    ...(pro ? S(HANA, `${pro.name}さん…あなたは、僧侶の、方ですね？\n二人を、見てください。`) : S(HANA, '人を助ける、お仕事の人が、いたら…。')),
    ...accept('具合の悪い人を、見てあげる？', [
      ...S(HANA, 'ありがとうございます！', '旅の薬売りの、ヤクモさんも、詳しいんです。'),
    ], S(HANA, 'そうですか…。'), WQ13.nurseStart),
  ];
};
const nurseV1 = voiceOf(WQ13.nurseStart, WQ13.nurseDone)(YAKUMO, ['水が足りない時は、すずしい日かげで、休ませる。\n水は、少しずつ、何回にも分けてね。', '水に、一つまみの、しおと、さとう。\nそれが、旅の、知恵さ。'],
  ['わたしは、旅の薬売り。\n…この村は、薬より、水が、いるね。'], '二人とも、元気になったって？\nいい仕事を、したね。');
const nursePatient = (x) => (x.flag(WQ13.nurseStart) ? N('ぐったりと、ねている。\n…看病するハナに、話しかけよう。') : N('ぐったりと、ねている。\n…水が、足りないようだ。'));

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests13(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ13.patrolStart) && !f(WQ13.patrolDone)) q('patrol', { who: 'fq_patrol_host', ready: false, text: 'ダムの見回り番ゲンに、話しかけよう', hint: `大ダムの1階の、ポンプ室。止まったポンプ・電気・つまり…都の水道係の話が、ヒントになる。${jobHint('patrol')}` });
  if (f(WQ13.drycookStart) && !f(WQ13.drycookDone)) q('drycook', { who: 'fq_drycook_host', ready: false, text: '村の料理番ナベコに、話しかけよう', hint: `かれ川の村の、村長の家。お米・あらった水・スープ…トメじいの話が、ヒントになる。${jobHint('drycook')}` });
  if (f(WQ13.nurseStart) && !f(WQ13.nurseDone)) q('nurse', { who: 'fq_nurse_host', ready: false, text: '看病するハナに、話しかけよう', hint: `かれ川の村の、南西の家。休ませる所・水の飲ませ方…薬売りの話が、ヒントになる。${jobHint('nurse')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK13_SCRIPTS = {
  fq_patrol_host: patrolHost, fq_patrol_v1: patrolV1,
  fq_drycook_host: drycookHost, fq_drycook_v1: drycookV1,
  fq_nurse_host: nurseHost, fq_nurse_v1: nurseV1, fq_nurse_p: nursePatient,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK13_STORY_SCRIPTS = [];
