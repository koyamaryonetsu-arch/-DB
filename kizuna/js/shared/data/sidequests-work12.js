// お仕事いらい板の たのまれごと 47〜49（第121回 A班。docs/plan-part4.md の 7-2）の だいほん
// 人の 置き場所は maps/work-quests12.js
// 一らん（WORK12_QUESTS）・だいほん（WORK12_SCRIPTS）・クエストの 画面（workSubQuests12）は data/sidequests-family.js で まぜる
//
// ・第4部 第1章 第2幕の 人魚の 岩場・灯台の 小島・しおさいの 港。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（水の国の 中）・第1部・第2部の ひみつには ふれない
//
// 47. 人魚の子どもと、新しい歌（歌の 流れ）… 声が もどった 人魚の 子どもたちと、新しい 歌の 練習（えらぶ だけの 短い 話）
// 48. しずんだ海賊船の、宝の地図（海賊の 流れ）… ぬれた 宝の 地図の しるしを 読む → 宝箱の 島に 宝が 出る
// 49. 港の荷物の、帳面（会社員の 流れ）… 帳面の 数を 合わせ、荷物が 来ない わけを 調べる（かれた 川）
import { S, N, proOf, need } from './fq-common.js?v=4c2bd1337371';
import { rewardSteps } from './sidequests-work2.js?v=4c2bd1337371';
import { quiz } from './sidequests-work9.js?v=4c2bd1337371';
import { WQ12, WQ12_OPEN } from '../maps/work-quests12.js?v=4c2bd1337371';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK12_QUESTS = [
  { id: 'song', name: '人魚の子どもと、新しい歌', done: WQ12.songDone, roots: ['idol'], job: 'アイドル', legend: 'galaxy_queen', town: '人魚の岩場', open: [WQ12_OPEN.song],
    start: WQ12.songStart, who: '人魚の子どもミルル', npc: 'fq_song_host', where: '大うずの海の、人魚の岩場の北',
    paper: '声がもどったので、新しい歌を作りたいです！\n歌の上手な、アイドルさん、一緒に歌ってください！',
    reward: { gold: 9000, medals: 3, goods: [['seed_mag', 2], ['star_sand', 5], ['magic_water', 2]] } },
  { id: 'pirate', name: 'しずんだ海賊船の、宝の地図', done: WQ12.pirateDone, roots: ['pirate'], job: '海賊', legend: 'pirate_king', town: '灯台の小島', open: [WQ12_OPEN.pirate],
    start: WQ12.pirateStart, who: '灯台守の孫ナギ', npc: 'fq_pirate_host', where: '大うずの海の、灯台の小島',
    paper: '浜に、古い宝の地図が、流れつきました！\nしるしが読める、海賊さん、助けてください！',
    reward: { gold: 9000, medals: 3, goods: [['seed_str', 2], ['silver_shard', 8], ['elf_drink', 1]] } },
  { id: 'ledger', name: '港の荷物の、帳面', done: WQ12.ledgerDone, roots: ['salaryman'], job: '会社員', legend: 'kaichou', town: 'しおさいの港', open: [WQ12_OPEN.ledger],
    start: WQ12.ledgerStart, who: '港の荷物係ソロバ', npc: 'fq_ledger_host', where: 'しおさいの港の、南西の荷物小屋',
    paper: '荷物の帳面の数が、どうしても合いません。\n帳面に強い、会社員さん、見てください！',
    reward: { gold: 9000, medals: 3, goods: [['seed_agi', 2], ['land_shard', 6], ['toku_herb', 3]] } },
];
const Q = Object.fromEntries(WORK12_QUESTS.map((q) => [q.id, q]));

// ───────────── 47. 人魚の子どもと、新しい歌 ─────────────
const MIRURU = '人魚の子どもミルル';
const POPO = '人魚の子どもポポ';
export const SONG_PLAN = [
  { pre: S(MIRURU, 'まずは、歌の、始まり！'),
    ask: '新しい、海の歌。\nどんな音から、始める？', opts: ['大きな、たいこの音', '波の音に、声を、乗せる', 'いきなり、一番高い声'],
    ans: 1,
    miss: ['…いや、たいこだと、波の音が、聞こえなくなる。', '…いや、いきなりだと、のどが、びっくりする。'],
    yes: '寄せては返す、波の音に、\nそっと、声を、乗せていこう。' },
  { pre: S(POPO, 'つぎは、みんなで、歌うところ！'),
    ask: 'みんなで、歌う時。\n一番、大事なのは？', opts: ['一番、大きな声で、歌う', 'となりの子の、声を、聞く', '目を、つぶって、歌う'],
    ans: 1,
    miss: ['…いや、大きすぎると、みんなの声が、消えちゃう。', '…いや、目をつぶると、合図が、見えないね。'],
    yes: 'となりの子の声を、よく聞くと、\nみんなの声が、一つになる。' },
  { pre: S(MIRURU, '最後は、歌の、終わり！'),
    ask: '歌の、最後に、\nこめる、気持ちは？', opts: ['もっと、ほめてほしい', 'ありがとう', 'もう、つかれた'],
    ans: 1,
    miss: ['…いや、ほめてもらうために、歌うんじゃないよ。', '…いや、それは、歌の後で、言おうね。'],
    yes: '声を、取り戻してくれた、みんなへ。\n「ありがとう」を、こめよう。' },
];
const songScene = (pro) => [
  ['bgm', 'c12_mermaid'],
  ['sfx', 'sparkle'],
  ...N('人魚の子どもたちと、声を合わせて、\n新しい歌を、歌った。'),
  ...S('人魚たち', 'ラー、ラララー…♪\n波よ、風よ、ありがとう…♪'),
  ...S(MIRURU, 'できた！\nわたしたちの、新しい歌！'),
  ...S(pro.name, '海の上の、どんな舞台より、\n…すてきな歌だったよ。'),
  ...S(POPO, 'これ、海の底で、拾った物だけど…\nお礼に、もらって！'),
  ...rewardSteps(Q.song),
  ['bgm', 'resume'],
];
const songHost = (x) => {
  if (x.flag(WQ12.songDone)) return S(MIRURU, 'あの歌、毎晩、歌ってるの。\n灯台のおじいさんも、聞いてくれるよ！');
  if (!x.flag(WQ12_OPEN.song)) return S(MIRURU, '……。');
  const pro = proOf(x, Q.song);
  if (x.flag(WQ12.songStart)) {
    if (!pro) return [...S(MIRURU, '一緒に、歌ってくれる、歌の上手な人は？'), ...need(Q.song)];
    return [
      ...S(MIRURU, `${pro.name}さん！\n新しい歌、一緒に、作ろう！`),
      ...quiz(pro, SONG_PLAN, songScene(pro), S(MIRURU, 'うーん…。\nポポの話を、聞いてから、また来て！')),
    ];
  }
  return [
    ...S(MIRURU, '声が、もどったの！\nだから、新しい歌を、作りたいんだ。'),
    ...S(MIRURU, 'でも…ずっと、歌ってなかったから、\nどう歌えば、いいのか、分からなくて。'),
    ...(pro ? S(MIRURU, `${pro.name}さんって、歌の人でしょ？\n一緒に、歌って！`) : S(MIRURU, '歌の上手な人が、いたらなあ…。')),
    ...accept('人魚の子どもたちと、歌の練習をする？', [
      ...S(MIRURU, 'やったー！', 'ポポも、歌のこと、少し、知ってるよ！'),
    ], S(MIRURU, 'そっかあ…。'), WQ12.songStart),
  ];
};
const songV1 = voiceOf(WQ12.songStart, WQ12.songDone)(POPO, ['ママが、言ってた。\n海の歌は、波の音から、始めるんだって。', 'みんなで歌う時は、となりの子の声を、聞くの。\nそれと、最後は、ありがとうの気持ち！'],
  ['ぼく、ポポ！\n声が、もどって、うれしいな！'], '新しい歌、大好き！\nまた、一緒に、歌おうね！');

// ───────────── 48. しずんだ海賊船の、宝の地図 ─────────────
const NAGI = '灯台守の孫ナギ';
const MORI = 'つり好きのモリじい';
export const PIRATE_PLAN = [
  { pre: N('ぬれて、にじんだ、古い地図だ。\nいくつか、しるしが、かいてある。'),
    ask: '地図の、あちこちにある、\nドクロの、しるしは？', opts: ['宝の、ある所', '危ない、浅い海や、岩', '海賊の、家'],
    ans: 1,
    miss: ['…いや、宝の所に、ドクロは、かかない。', '…いや、海賊は、家に、しるしは、つけない。'],
    yes: 'ドクロは、「近よるな」の、しるし。\n浅い海や、かくれた岩だ！' },
  { pre: N('地図の、真ん中に、\n小さな島が、かいてある。'),
    ask: 'ヤシの木が、3本、\nかいてある島は？', opts: ['灯台の小島', '人魚の岩場', '宝箱の島'],
    ans: 2,
    miss: ['…いや、灯台の小島に、ヤシは、1本だけだ。', '…いや、岩場に、ヤシは、生えていない。'],
    yes: 'ヤシが、3本…\nこれは、北西の、宝箱の島だ！' },
  { pre: N('島の上に、大きく、\n×（ばつ）の、しるし。'),
    ask: '島の、×の、しるしの、意味は？', opts: ['ここを、ほれ', 'ここは、通行止め', 'ここで、まちがえた'],
    ans: 0,
    miss: ['…いや、通行止めなら、線を、引くはずだ。', '…いや、まちがいなら、消してある。'],
    yes: '×は、「ここを、ほれ」！\n海賊の、宝の、しるしだ！' },
];
const pirateScene = (pro) => [
  ['bgm', 'c11a_pirate'],
  ['sfx', 'sparkle'],
  ...S(NAGI, 'すごい！\n宝箱の島の、真ん中に、宝が…！'),
  ...S(pro.name, '島の、ヤシの木の、間だ。\n船で、行ってみよう！'),
  ...S(NAGI, 'ぼくは、灯台の仕事が、あるから…\n宝は、みんなで、分けてね！'),
  ...S(NAGI, 'これは、地図を読んでくれた、お礼！'),
  ...rewardSteps(Q.pirate),
  ...N('（宝箱の島の、真ん中に、\n宝が、うまっているらしい）'),
  ['bgm', 'resume'],
];
const pirateHost = (x) => {
  if (x.flag(WQ12.pirateDone)) return S(NAGI, '宝、見つかった？\n宝箱の島の、ヤシの木の、間だよ！');
  if (!x.flag(WQ12_OPEN.pirate)) return S(NAGI, 'ぼく、ナギ！\nじいちゃんの、手伝いをしてるんだ。');
  const pro = proOf(x, Q.pirate);
  if (x.flag(WQ12.pirateStart)) {
    if (!pro) return [...S(NAGI, '地図のしるし、読める人は？'), ...need(Q.pirate)];
    return [
      ...S(NAGI, `${pro.name}さん！\nこの地図、読んで！`),
      ...quiz(pro, PIRATE_PLAN, pirateScene(pro), S(NAGI, 'うーん…。\nモリじいの話を、聞いてから、もう一回！')),
    ];
  }
  return [
    ...S(NAGI, 'ねえ、見て！\n浜に、古い地図が、流れついたんだ！'),
    ...S(NAGI, '昔、このへんで、しずんだ、\n海賊船の、宝の地図かも…！'),
    ...S(NAGI, 'でも、しるしの意味が、\n全然、分からないんだ。'),
    ...(pro ? S(NAGI, `${pro.name}さんって、海賊でしょ？\nしるし、読めるよね！`) : S(NAGI, '海賊の人が、いたらなあ…。')),
    ...accept('宝の地図を、読んでみる？', [
      ...S(NAGI, 'やったー！', 'モリじいも、昔の海賊の話、知ってるよ！'),
    ], S(NAGI, 'そっかあ…。'), WQ12.pirateStart),
  ];
};
const pirateV1 = voiceOf(WQ12.pirateStart, WQ12.pirateDone)(MORI, ['海賊の地図のドクロはな、\n「近よるな」という、しるしじゃ。', '宝箱の島には、ヤシが、3本。\n…×のしるしは、言わんでも、分かるじゃろ？'],
  ['わしは、つり好きの、モリじい。\n…今日は、さっぱり、つれんのう。'], 'まさか、本当に、宝があったとはのう！');

// ───────────── 49. 港の荷物の、帳面 ─────────────
const SOROBA = '港の荷物係ソロバ';
const GUTS = '荷物運びのガッツ';
export const LEDGER_PLAN = [
  { pre: N('分厚い、荷物の帳面だ。\n入った荷物と、出た荷物が、書いてある。'),
    ask: '帳面の、数が、合わない。\nまず、何を、する？', opts: ['数を、まるごと、消す', '入った数と、出た数を、1つずつ、比べる', '新しい帳面を、買う'],
    ans: 1,
    miss: ['…いや、消したら、何も、分からなくなる。', '…いや、まずは、今の帳面を、調べよう。'],
    yes: '入った数と、出た数を、\n1日ずつ、比べていこう。' },
  { pre: N('比べていくと…\n「川の上の村から」の荷物だけ、毎回、たりない。'),
    ask: '川の上の村の荷物は、\nどうやって、運んでいる？', opts: ['空を飛ぶ、鳥で', '川をくだる、川舟で', '海の、大きな船で'],
    ans: 1,
    miss: ['…いや、鳥では、重い荷物は、運べない。', '…いや、川の上の村は、海から、遠い。'],
    yes: '川の上の村の荷物は、\nいつも、川舟で、運んでいた！' },
  { pre: N('でも、川舟は、\nもう、何日も、着いていない。'),
    ask: '川舟が、来ない、わけは？', opts: ['川舟が、道に、迷った', '川が、かれて、舟が、出せない', '荷物が、重すぎる'],
    ans: 1,
    miss: ['…いや、川は、一本道だ。迷わない。', '…いや、荷物は、いつもと、同じだ。'],
    yes: '川が、かれて、川舟が、出せないんだ。\n…帳面は、まちがっていなかった。' },
];
const ledgerScene = (pro) => [
  ['sfx', 'sparkle'],
  ...S(SOROBA, 'そうか…！\n帳面の、まちがいじゃ、なかったのか。'),
  ...S(SOROBA, '川が、かれたせいで、\n川の上の村の荷物が、届かないんだな。'),
  ...S(pro.name, '帳面に、「川舟、来ず」と、\n書いておけば、もう、迷いませんよ。'),
  ...S(SOROBA, '…川の水が、もどる日が、来ればいいが。\n水の国の、ダムしだいかね。'),
  ...S(SOROBA, 'これは、帳面を、見てくれた、お礼だよ。'),
  ...rewardSteps(Q.ledger),
];
const ledgerHost = (x) => {
  if (x.flag(WQ12.ledgerDone)) return S(SOROBA, '帳面は、ぴったり、合ってるよ。\n…あとは、川の水だけだ。');
  if (!x.flag(WQ12_OPEN.ledger)) return S(SOROBA, 'わたしは、港の荷物係、ソロバ。');
  const pro = proOf(x, Q.ledger);
  if (x.flag(WQ12.ledgerStart)) {
    if (!pro) return [...S(SOROBA, '帳面に強い人は、来てくれたかい？'), ...need(Q.ledger)];
    return [
      ...S(SOROBA, `${pro.name}さん。\nこの帳面を、見てくれるかい？`),
      ...quiz(pro, LEDGER_PLAN, ledgerScene(pro), S(SOROBA, '…うーん。\nガッツの話を、聞いてから、もう一度、たのむよ。')),
    ];
  }
  return [
    ...S(SOROBA, '困った、困った…。\n荷物の帳面の数が、どうしても、合わないんだ。'),
    ...S(SOROBA, '毎日、計算しても、\n荷物が、足りなくなる。'),
    ...(pro ? S(SOROBA, `${pro.name}さん…あんた、会社勤めの人だね？\n帳面を、見てくれないか。`) : S(SOROBA, '帳面に、強い人が、いたらなあ…。')),
    ...accept('荷物の帳面を、見てみる？', [
      ...S(SOROBA, 'たすかるよ！', '荷物運びの、ガッツにも、話を聞いてみてくれ。'),
    ], S(SOROBA, 'そうかい…。'), WQ12.ledgerStart),
  ];
};
const ledgerV1 = voiceOf(WQ12.ledgerStart, WQ12.ledgerDone)(GUTS, ['帳面が合わない時は、\n入った数と、出た数を、1つずつ、比べるんだ。', '川の上の村の荷物は、いつも、川舟で来てた。\n…でも、ここんとこ、さっぱりだ。'],
  ['おれは、荷物運びの、ガッツ！\n…でも、運ぶ荷物が、少なくてな。'], '帳面が、合ったって？\nさすがだな！');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests12(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ12.songStart) && !f(WQ12.songDone)) q('song', { who: 'fq_song_host', ready: false, text: '人魚の子どもミルルに、話しかけよう', hint: `人魚の岩場の北。歌の始まり・みんなで歌う時・歌の終わり…ポポの話が、ヒントになる。${jobHint('song')}` });
  if (f(WQ12.pirateStart) && !f(WQ12.pirateDone)) q('pirate', { who: 'fq_pirate_host', ready: false, text: '灯台守の孫ナギに、話しかけよう', hint: `灯台の小島。ドクロ・ヤシの島・×のしるし…モリじいの話が、ヒントになる。${jobHint('pirate')}` });
  if (f(WQ12.ledgerStart) && !f(WQ12.ledgerDone)) q('ledger', { who: 'fq_ledger_host', ready: false, text: '港の荷物係ソロバに、話しかけよう', hint: `しおさいの港の、南西の荷物小屋。数の比べ方・川舟…ガッツの話が、ヒントになる。${jobHint('ledger')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK12_SCRIPTS = {
  fq_song_host: songHost, fq_song_v1: songV1,
  fq_pirate_host: pirateHost, fq_pirate_v1: pirateV1,
  fq_ledger_host: ledgerHost, fq_ledger_v1: ledgerV1,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK12_STORY_SCRIPTS = [];
