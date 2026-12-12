// お仕事いらい板の たのまれごと 44〜46（第120回 A班。docs/plan-part4.md の 6-2）の だいほん
// 人と 物の 置き場所は maps/work-quests11.js（古い ポンプは maps/c12a.js）
// 一らん（WORK11_QUESTS）・だいほん（WORK11_SCRIPTS）・クエストの 画面（workSubQuests11）は data/sidequests-family.js で まぜる
//
// ・第4部 第1章 第1幕で、オルカじいさんに 材料を たのまれた あと（c12a_orca）から。カモメ港と 工房だけ
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。話を 聞くのは ヒント（フラグなし）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・戦いは ない（ひとりでも とける）。ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（大陸・水の国の 中）・第1部・第2部の ひみつには ふれない
//
// 44. 船のコックの、うでだめし（料理人の 流れ）… 何日も もつ 料理・あらしの 日の 料理・みんなが 元気に なる ひみつ
// 45. 工房の、古いポンプ（設備屋の 流れ）… 入り口の あみ・よび水・パッキン（直すと 船が 1日 早く できる …と いう 小さな 話）
// 46. 港の子どもと、うずのなぞなぞ（先生の 流れ）… なぞなぞ 3問で「うずの ひみつ」を 教える
import { S, N, proOf, need } from './fq-common.js?v=41d75ba4891a';
import { rewardSteps } from './sidequests-work2.js?v=41d75ba4891a';
import { quiz } from './sidequests-work9.js?v=41d75ba4891a';
import { WQ11, WQ11_OPEN } from '../maps/work-quests11.js?v=41d75ba4891a';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK11_QUESTS = [
  { id: 'galley', name: '船のコックの、腕だめし', done: WQ11.galleyDone, roots: ['cook'], job: '料理人', legend: 'five_star_chef', town: 'カモメ港', open: [WQ11_OPEN],
    start: WQ11.galleyStart, who: '港のコック長ブイヤ', npc: 'fq_galley_host', where: 'カモメ港の東、船大工の工房のさん橋',
    paper: '大うずを越える、新しい船の、コックを探しています！\n海の上の料理が分かる、料理人さん、腕だめしに来てください！',
    reward: { gold: 9000, medals: 3, goods: [['seed_hp', 2], ['star_sand', 5], ['elf_drink', 1]] } },
  { id: 'pump', name: '工房の、古いポンプ', done: WQ11.pumpDone, roots: ['setsubiya'], job: '設備屋', legend: 'facility_genius', town: 'カモメ港', open: [WQ11_OPEN],
    start: WQ11.pumpStart, who: '見習い大工のピコ', npc: 'fq_pump_host', where: 'カモメ港の東、オルカじいさんの工房のおく',
    paper: '工房のポンプが動かなくて、木を洗う水が、くめません！\n水回りに強い、設備屋さん、来てください！',
    reward: { gold: 8000, medals: 3, goods: [['silver_shard', 8], ['star_shard', 4], ['land_shard', 5]] } },
  { id: 'uzu', name: '港の子どもと、うずのなぞなぞ', done: WQ11.uzuDone, roots: ['elem_teacher'], job: '小学校の先生', legend: 'jigoku_sensei', town: 'カモメ港', open: [WQ11_OPEN],
    start: WQ11.uzuStart, who: '港の子どものリク', npc: 'fq_uzu_host', where: 'カモメ港の南の、砂はまの東のはし',
    paper: '大うずの話を聞いて、子どもたちが、こわがっています。\nなぞなぞで、楽しく教えてくれる先生、来てください！',
    reward: { gold: 8000, medals: 3, goods: [['seed_mag', 2], ['seed_agi', 2], ['magic_water', 2]] } },
];
const Q = Object.fromEntries(WORK11_QUESTS.map((q) => [q.id, q]));

// ───────────── 44. 船のコックの、うでだめし ─────────────
const BUIYA = '港のコック長ブイヤ';
const SHIO = 'もと船のコックのシオじい';
const KAPPA = '見習い船乗りのカッパ';
export const GALLEY_PLAN = [
  { pre: S(BUIYA, 'では、1問め！'),
    ask: '長い、長い、船の旅。\n何日たっても、悪くならない料理は？', opts: ['とれたての、さしみ', 'しおづけと、ほし肉', 'ふわふわの、ケーキ'],
    ans: 1,
    miss: ['…いや、なまの魚は、すぐに、いたんでしまう。', '…いや、クリームは、船の上では、もたない。'],
    yes: 'しおと、お日様で、ほしておく！\nこれなら、何日でも、もつ！' },
  { pre: S(BUIYA, '2問め！'),
    ask: '嵐の日。船は、大ゆれ。\nどんな料理を、出す？', opts: ['あつあつの、大なべ料理', '片手で食べられる、おにぎり', '大皿の、ごちそう'],
    ans: 1,
    miss: ['…いや、ゆれたら、あついスープが、こぼれてしまう。', '…いや、大皿は、テーブルから、滑り落ちる。'],
    yes: 'かたほうの手で、ロープを持ったままでも、\nもぐもぐ、食べられる！' },
  { pre: S(BUIYA, '最後の問題！'),
    ask: '船のみんなが、元気になる、\n一番の、秘密の味は？', opts: ['からい、からい、スパイス', '高い、高い、食材', 'みんなの好物を、聞いておくこと'],
    ans: 2,
    miss: ['…いや、からすぎると、みんな、水ばかり飲む。', '…いや、高い食材は、船には、たくさんつめない。'],
    yes: '遠くの海で、ふるさとの味が出たら…\nだれだって、元気になる！' },
];
const galleyScene = (pro) => [
  ['sfx', 'sparkle'],
  ...S(BUIYA, 'お見事！\n…あんた、本物の、料理人だね。'),
  ...S(SHIO, 'ほっほ。\nわしの若いころより、ずっと、うわてじゃ。'),
  ...S(pro.name, '船の上の料理は、みんなの元気のもと。\n…任せておいて！'),
  ...S(BUIYA, 'これは、港のコックからの、お礼だよ。\n航海の、おともに！'),
  ...rewardSteps(Q.galley),
];
const galleyHost = (x) => {
  if (x.flag(WQ11.galleyDone)) return S(BUIYA, '船の台所は、ちゃんと、整えておくよ。\n大うずの向こうでも、おいしい物を！');
  if (!x.flag(WQ11_OPEN)) return S(BUIYA, 'わたしは、港のコック長、ブイヤ。');
  const pro = proOf(x, Q.galley);
  if (x.flag(WQ11.galleyStart)) {
    if (!pro) return [...S(BUIYA, '料理の、腕だめしだよ。\n料理人さんは、一緒かい？'), ...need(Q.galley)];
    return [
      ...S(BUIYA, `さあ、${pro.name}さん。\n船のコックの、腕だめしだ！`),
      ...quiz(pro, GALLEY_PLAN, galleyScene(pro), S(BUIYA, '…おしい！\nシオじいと、カッパの話を、思い出してから、また来な。')),
    ];
  }
  return [
    ...S(BUIYA, 'オルカじいさんが、大うずを越える船を、\n作るんだってね。'),
    ...S(BUIYA, '長い船旅には、腕のいい、コックがいる。\n船の料理は、陸の料理と、ちがうんだ。'),
    ...(pro ? S(BUIYA, `${pro.name}さん…あんた、料理人だね！\n腕だめしを、受けてみないかい？`) : S(BUIYA, '海の料理が分かる、料理人が、いないかねえ…。')),
    ...accept('船のコックの、腕だめしを、受ける？', [
      ...S(BUIYA, 'そうこなくちゃ！', '問題は、3つ。\nシオじいと、カッパにも、話を聞いておくといい。'),
    ], S(BUIYA, 'そうかい…。'), WQ11.galleyStart),
  ];
};
const galleyVoice = voiceOf(WQ11.galleyStart, WQ11.galleyDone);
const galleyV1 = galleyVoice(SHIO, ['船の上じゃ、なまの物は、すぐ、いたむ。\nしおと、お日様の、力を、かりるんじゃ。', 'それとな…遠い海で、ふるさとの味が出ると、\nみんな、なみだを流して、喜んだのう。'],
  ['わしは、昔、船のコックだった、シオじい。\n…海の上の台所は、たいへんじゃぞ。'], 'あんたの料理なら、船のみんなも、元気いっぱいじゃ。');
const galleyV2 = galleyVoice(KAPPA, ['嵐の日はね、ずーっと、ロープを、にぎってるの。\nだから、片手しか、使えないんだ。', 'スープは、ぜんぶ、こぼれちゃったよ…。'],
  ['ぼく、見習い船乗りの、カッパ！\n大うずの船に、乗りたいな！'], 'ぼくの好物、ちゃんと、覚えててね！');

// ───────────── 45. 工房の、古いポンプ ─────────────
const PIKO = '見習い大工のピコ';
const DOBON = '井戸ほりのおばさんドボン';
export const PUMP_PLAN = [
  { pre: N('ハンドルを、動かしてみた。\n…ポンプは、うんともすんとも、言わない。'),
    ask: 'まず、どこを、見る？', opts: ['水を、吸い込む口の、あみ', 'ハンドルを、力任せに、引く', 'ポンプを、たたいてみる'],
    ans: 0,
    miss: ['…いや、こわれてしまう。まずは、原因を、探そう。', '…いや、たたいても、直らない。'],
    yes: '吸い込み口の、あみを、見てみよう。', done: ['あみに、海草と、木くずが、びっしり、つまっていた！', 'きれいに、そうじした。'] },
  { pre: N('もう一度、ハンドルを、動かすと…\nスカッ、スカッ。手応えが、ない。'),
    ask: 'まだ、水が、上がってこない。\nどうする？', opts: ['油を、たっぷり、かける', '上から、「よび水」を、入れる', '新しいポンプを、買ってくる'],
    ans: 1,
    miss: ['…いや、油を入れても、水は、上がらない。', '…いや、まだ、直せるはずだ。'],
    yes: 'よび水を、入れて、空気を追い出す！', done: ['ゴボッ…ゴボゴボ…！', '水が、上がってきた！'] },
  { pre: N('…でも、つなぎ目から、\nぽた、ぽた、水が、もれている。'),
    ask: 'ぽたぽた、もれている。\nどうする？', opts: ['テープを、ぐるぐる、まく', 'つなぎ目の、パッキンを、新しくする', 'このまま、気にしない'],
    ans: 1,
    miss: ['…いや、すぐに、はがれてしまう。', '…いや、ほうっておくと、もっと、こわれる。'],
    yes: '古いパッキンを外して、新しい物に！', done: ['もれが、ぴたりと、止まった！'] },
];
const pumpScene = (pro) => [
  ['sfx', 'heal'],
  ...N('ジャーッ！\nポンプから、きれいな水が、勢いよく、出てきた！'),
  ...S(PIKO, 'やったー！\nこれで、木を、洗えるぞ！'),
  ...S('オルカじいさん', '…ほう。\n水が出りゃ、木の仕上げが、はかどる。'),
  ...S('オルカじいさん', '船が、1日、早く、できるかもしれねえな。\n…ふん、ありがとよ。'),
  ...S(pro.name, '水回りなら、任せて！\n…さびたら、また、呼んでね。'),
  ...S(PIKO, 'これ、工房に、あった物だけど…\nお礼に、もらってください！'),
  ...rewardSteps(Q.pump),
];
const pumpHost = (x) => {
  if (x.flag(WQ11.pumpDone)) return S(PIKO, 'ポンプ、ばっちり、動いてるよ！\nおやかたも、ごきげんなんだ。');
  if (!x.flag(WQ11_OPEN)) return S(PIKO, 'ぼく、見習い大工のピコ！');
  if (x.flag(WQ11.pumpStart)) return S(PIKO, 'ポンプは、この部屋の、おくだよ。\nドボンさんにも、話を聞いてみて。');
  const pro = proOf(x, Q.pump);
  return [
    ...S(PIKO, '困ったなあ…。\n工房の、古いポンプが、動かないんだ。'),
    ...S(PIKO, '船の木を、洗う水が、くめなくて…\nおやかたに、しかられちゃう。'),
    ...(pro ? S(PIKO, `${pro.name}さん…あ、その道具ぶくろ！\n設備屋さんでしょ？　直してくれない？`) : S(PIKO, '水回りに、詳しい人が、いたらなあ…。')),
    ...accept('古いポンプを、直す？', [
      ...S(PIKO, 'ありがとう！', 'ポンプは、この部屋の、おくだよ。\nドボンさんも、ポンプに、詳しいんだ。'),
    ], S(PIKO, 'そっかあ…。'), WQ11.pumpStart),
  ];
};
// 古い ポンプ（なぞ 3つ。決めるのは 設備屋の 流れだけ）
const pumpSpot = (x) => {
  if (x.flag(WQ11.pumpDone)) return N('古いポンプ。\n…今は、きれいな水が、元気に出る。');
  if (!x.flag(WQ11.pumpStart)) return N('古いポンプだ。\nさびていて、動きそうにない。');
  const pro = proOf(x, Q.pump);
  if (!pro) return [...N('古いポンプだ。\nどこが、悪いんだろう…。'), ...need(Q.pump)];
  return [
    ...S(pro.name, 'よし。\nまずは、しっかり、見てみよう。'),
    ...quiz(pro, PUMP_PLAN, pumpScene(pro), S(pro.name, '…うーん。\nドボンさんの話を、思い出してから、もう一度。')),
  ];
};
const pumpVoice = voiceOf(WQ11.pumpStart, WQ11.pumpDone);
const pumpV1 = pumpVoice(DOBON, ['ポンプが動かない時は、まず、吸い込み口を見な。\n海の近くは、海草が、すぐ、つまるんだ。', '水が上がらない時は、「よび水」さ。\n上から、水を少し入れて、空気を追い出すんだよ。', 'ぽたぽた、もれるのは、パッキンが古いせい。\nテープじゃ、すぐに、だめになるよ。'],
  ['あたしは、井戸ほりの、ドボン。\n水の出る所なら、なんでも、見てきたよ。'], 'いい仕事だったねえ。\nあんた、水回りの、名人だよ。');

// ───────────── 46. 港の子どもと、うずのなぞなぞ ─────────────
const RIKU = '港の子どものリク';
const RURU = '港の子どものルル';
const OKAMI = '漁師のおかみさん';
export const UZU_PLAN = [
  { pre: S(RIKU, '先生！\nじゃあ、なぞなぞから、ね！'),
    ask: '「水の中で、ぐるぐる回って、\n真ん中が、へこむもの、なーんだ？」', opts: ['うず', 'あわ', 'なみ'],
    ans: 0,
    miss: ['…いや、あわは、回らないよ。', '…いや、なみは、たてに、ゆれるものだね。'],
    yes: '答えは、「うず」！', done: ['ちがう向きの流れが、ぶつかると、\n水が、ぐるぐる回って、うずに、なるんだよ。'] },
  { pre: S(RURU, 'じゃあ、2問め！'),
    ask: '「うずに、巻き込まれそうな時、\n船は、どっちへ、にげる？」', opts: ['真ん中へ、真っ直ぐ', '流れに、さからって、反対へ', '流れに、のって、ななめ外へ'],
    ans: 2,
    miss: ['…いや、真ん中は、一番、強く、引っ張られる。', '…いや、さからうと、力が、足りなくなる。'],
    yes: '答えは、「流れに、のって、ななめ外へ」！', done: ['流れの力を、かりて、\nすべるように、外へ出るのが、こつなんだ。'] },
  { pre: S(RIKU, 'さいごの、なぞなぞ！'),
    ask: '「おふろの、せんを、ぬくと、\nできるもの、なーんだ？」', opts: ['にじ', '小さな、うず', 'しゃぼん玉'],
    ans: 1,
    miss: ['…いや、にじは、お日様の光で、できるものだ。', '…いや、しゃぼん玉は、せっけんで、作るものだね。'],
    yes: '答えは、「小さな、うず」！', done: ['大うずも、しくみは、おふろのうずと、同じ。\n…しくみが分かれば、こわくないよ。'] },
];
const uzuScene = (pro) => [
  ['sfx', 'sparkle'],
  ...S(RIKU, 'へえー！\n大うずも、おふろのうずと、同じなんだ！'),
  ...S(RURU, 'しくみが分かったら、\nちょっと、こわく、なくなった！'),
  ...S(pro.name, 'こわい物は、知ると、\n少しずつ、小さくなるんだよ。'),
  ...S(OKAMI, 'ありがとうございます、先生。\nこれ、浜の、みんなからの、お礼です。'),
  ...rewardSteps(Q.uzu),
];
const uzuHost = (x) => {
  if (x.flag(WQ11.uzuDone)) return S(RIKU, 'うずの、しくみ、みんなに、教えてあげたよ！\nもう、こわくないもん！');
  if (!x.flag(WQ11_OPEN)) return S(RIKU, 'ぼく、リク！\nいつか、船乗りに、なるんだ！');
  const pro = proOf(x, Q.uzu);
  if (x.flag(WQ11.uzuStart)) {
    if (!pro) return [...S(RIKU, 'なぞなぞ、出す先生は、どこ？'), ...need(Q.uzu)];
    return [
      ...S(RIKU, `${pro.name}先生！\nうずの、秘密、教えて！`),
      ...quiz(pro, UZU_PLAN, uzuScene(pro), S(RIKU, 'あれー？\n先生、ルルと、おかみさんの話、聞いてみてよ！')),
    ];
  }
  return [
    ...S(RIKU, '…ねえ。\n大うずって、船を、飲み込んじゃうの？'),
    ...S(RIKU, 'こわくて、夜、ねむれないんだ…。'),
    ...(pro ? S(RIKU, `${pro.name}さんって、先生？\nうずのこと、教えて！　なぞなぞで！`) : S(RIKU, '学校の先生が、いたら、聞けるのになあ…。')),
    ...accept('うずの、なぞなぞで、教える？', [
      ...S(RIKU, 'やったー！', 'じゃあ、ぼくらが、なぞなぞを出すから、\n答えて、教えてね！'),
      ...S(RIKU, 'ルルと、おかみさんも、\nうずのこと、少し、知ってるよ！'),
    ], S(RIKU, 'えー…。'), WQ11.uzuStart),
  ];
};
const uzuVoice = voiceOf(WQ11.uzuStart, WQ11.uzuDone);
const uzuV1 = uzuVoice(RURU, ['おふろの、せんを、ぬくとね、\nくるくるって、小さなうずが、できるんだよ。', 'あれと、大うずって、にてるのかなあ？'],
  ['わたし、ルル！\n貝殻、集めてるの。'], 'しくみが分かると、こわくないね！');
const uzuV2 = uzuVoice(OKAMI, ['うずはね、ちがう向きの流れが、ぶつかって、できるのさ。', 'うずに引かれたら、真ん中へも、反対へも、行っちゃだめ。\n流れにのって、ななめ外へ。漁師の、こつだよ。'],
  ['あたしは、漁師のおかみさ。\nこの浜の子たちの、母さん、みたいなもんだよ。'], '子どもたちに、教えてくれて、ありがとうね。');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests11(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ11.galleyStart) && !f(WQ11.galleyDone)) q('galley', { who: 'fq_galley_host', ready: false, text: '港のコック長ブイヤに、話しかけよう', hint: `工房のさん橋のコック長。長い船旅・嵐の日・みんなの元気…シオじいとカッパの話が、ヒントになる。${jobHint('galley')}` });
  if (f(WQ11.pumpStart) && !f(WQ11.pumpDone)) q('pump', { who: 'fq_pump_host', find: 'fq_pump_spot', ready: false, text: '工房の奥の、古いポンプを調べよう', hint: `吸い込み口・よび水・つなぎ目…井戸ほりのドボンさんの話が、ヒントになる。${jobHint('pump')}` });
  if (f(WQ11.uzuStart) && !f(WQ11.uzuDone)) q('uzu', { who: 'fq_uzu_host', ready: false, text: '港の子どものリクに、話しかけよう', hint: `港の南の砂はまの東。おふろのうず・漁師のこつ…ルルとおかみさんの話が、ヒントになる。${jobHint('uzu')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK11_SCRIPTS = {
  fq_galley_host: galleyHost, fq_galley_v1: galleyV1, fq_galley_v2: galleyV2,
  fq_pump_host: pumpHost, fq_pump_spot: pumpSpot, fq_pump_v1: pumpV1,
  fq_uzu_host: uzuHost, fq_uzu_v1: uzuV1, fq_uzu_v2: uzuV2,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK11_STORY_SCRIPTS = [];
