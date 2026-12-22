// お仕事いらい板の たのまれごと 62〜64（第126回 A班。docs/plan-part4.md の 13-2）の だいほん
// 人の 置き場所は maps/work-quests17.js
// 一らん（WORK17_QUESTS）・だいほん（WORK17_SCRIPTS）・クエストの 画面（workSubQuests17）は data/sidequests-family.js で まぜる
//
// ・第4部 第2章 第3幕の 粉ひき村・ウィンデル。戦いは ない（ひとりでも とける）
// ・解決の だいじな 所は、パーティーの だれかが その 流れの 時だけ（data/fq-common.js の jobLine）。話を 聞くのは だれでも できる
// ・フラグは いらい 1つに 2こ（受けた・すんだ）。決める なぞは 3つ（第92回の quiz と 同じ きまり）
// ・ごほうびは その場で（1回だけ。お金・小さなメダル・素材や たね。装備は ない）
// ・物語の 先（ほかの 国）・第1部・第2部の ひみつには ふれない
//
// 62. 粉ひき村の、丘の小さな風車（気象予報士の 流れ）… けむりで 風の 向き・夕方の 山風・羽を 風の 来る 方へ。とけると 丘の 小さな 風車が 回る
// 63. 粉ひき村の、焼きたてパン（料理人の 流れ。国の クリアの あと）… よく こねる・ふくらむまで 休ませる・かまどを 温めてから 焼く
// 64. ウィンデルの、重い石うす（武闘家の 流れ。酒場の 仲間の 武闘家でも できる）… こしを 落として・息に 合わせて・同じ 速さで
import { S, N, proOf, need } from './fq-common.js?v=02dbed481f9d';
import { rewardSteps } from './sidequests-work2.js?v=02dbed481f9d';
import { quiz } from './sidequests-work9.js?v=02dbed481f9d';
import { WQ17, WQ17_OPEN } from '../maps/work-quests17.js?v=02dbed481f9d';

const accept = (ask, yes, no, flag) => [['choice', ask, ['引き受ける', 'またこんど'], [[...yes, ['flag', flag], ['sync']], no]]];
// 話を 聞く（フラグなし）。受ける 前は ふだんの ことば・受けて いる 間は ヒント・すんだら お礼
const voiceOf = (start, done) => (who, lines, before, after) => (x) => {
  if (x.flag(done)) return S(who, after);
  if (!x.flag(start)) return S(who, ...before);
  return S(who, ...lines);
};

// ───────────── たのまれごとの 一らん（お仕事いらい板の はり紙にも 出る）─────────────
export const WORK17_QUESTS = [
  { id: 'wvane', name: '粉ひき村の、丘の小さな風車', done: WQ17.wvaneDone, roots: ['kishou'], job: '気象予報士', legend: 'weather_god', town: '粉ひき村', open: [WQ17_OPEN.wvane],
    start: WQ17.wvaneStart, who: '風車番の娘フウカ', npc: 'fq_wvane_host', where: '粉ひき村の、西の丘',
    paper: '丘の、小さな風車を、少しでも、回したいのです。\n空や風を、よむのが、得意な人、来てください！',
    reward: { gold: 12000, medals: 3, goods: [['seed_agi', 2], ['star_sand', 5], ['silver_shard', 8]] } },
  { id: 'wbread', name: '粉ひき村の、焼きたてパン', done: WQ17.wbreadDone, roots: ['cook'], job: '料理人', legend: 'five_star_chef', town: '粉ひき村', open: [WQ17_OPEN.wbread],
    start: WQ17.wbreadStart, who: 'パン焼きばあちゃんコムギ', npc: 'fq_wbread_host', where: '粉ひき村の、井戸の南東',
    paper: 'やっと、粉が、ひけました！\n村のみんなに、パンを、焼いてくれる人、いませんか？',
    reward: { gold: 12000, medals: 3, goods: [['seed_hp', 2], ['toku_herb', 3], ['land_shard', 6]] } },
  { id: 'wstone', name: 'ウィンデルの、重い石うす', done: WQ17.wstoneDone, roots: ['monk'], job: '武闘家', legend: 'hiryu_master', town: '風車の都ウィンデル', open: [WQ17_OPEN.wstone],
    start: WQ17.wstoneStart, who: '石うす小屋のガンジ', npc: 'fq_wstone_host', where: 'ウィンデルの、南東の小屋',
    paper: '古い、手回しの石うすが、重くて、回りません。\n体を、鍛えた人、助けて！（酒場の仲間でも大丈夫）',
    reward: { gold: 12000, medals: 3, goods: [['seed_str', 2], ['magic_water', 2], ['star_shard', 4]] } },
];
const Q = Object.fromEntries(WORK17_QUESTS.map((q) => [q.id, q]));

// ───────────── 62. 粉ひき村の、丘の小さな風車 ─────────────
const FUUKA = '風車番の娘フウカ';
const HAREMA = '都の空見のハレマ';
export const WVANE_PLAN = [
  { pre: N('丘の上は、しんと、静かだ。\n…でも、ほんの少し、空気が、動いている。'),
    ask: '風の向きを、\n知るには？', opts: ['けむりの、流れを、見る', '目を、つぶって、待つ', '大声で、風を、よぶ'],
    ans: 0,
    miss: ['…いや、目をつぶっていては、何も、分からない。', '…いや、よんでも、風は、来てくれない。'],
    yes: 'けむりの、流れを、見る。\nかすかに、山の方から、流れている！' },
  { pre: S(FUUKA, '風が、ふく時は、あるのかな…。'),
    ask: '山から、風が、\n降りてくるのは？', opts: ['真昼の、一番、暑い時', '夕方、山が、冷える時', '雨の、日だけ'],
    ans: 1,
    miss: ['…いや、暑い昼は、風が、山へ、上っていく。', '…いや、晴れの日の、夕方にも、ふくはずだ。'],
    yes: '夕方、山が、冷える時。\n冷たい風が、山から、降りてくる！' },
  { pre: S(FUUKA, 'もうすぐ、夕方…！'),
    ask: '風車の羽は、\nどちらに、向ける？', opts: ['風に、背中を、向ける', '真上に、向ける', '風の来る方へ、向ける'],
    ans: 2,
    miss: ['…いや、後ろ向きでは、風を、受けられない。', '…いや、上を向いても、風は、当たらない。'],
    yes: '風の来る方へ、向ける。\n山の風を、正面から、受け止める！' },
];
const wvaneScene = (pro) => [
  ['sfx', 'wind'],
  ...N('夕方の、山の風が、そっと、ふいた。\n…くる、くる、くる。丘の風車が、回った！'),
  ...S(FUUKA, '回った…！\n小さいけど、ちゃんと、回ってる！'),
  ...S(pro.name, '空と、けむりを、よく見れば、\n風の、来る時が、分かりますよ。'),
  ...S(HAREMA, '見事な、空のよみだ。\n風は、毎日、ちがう顔を、しているね。'),
  ...S(FUUKA, 'これは、村みんなからの、お礼です！'),
  ...rewardSteps(Q.wvane),
];
const wvaneHost = (x) => {
  if (x.flag(WQ17.wvaneDone)) return S(FUUKA, '夕方になると、丘の風車が、\nくるくる、回るんです！');
  if (!x.flag(WQ17_OPEN.wvane)) return S(FUUKA, 'わたしは、風車番の、娘です。');
  const pro = proOf(x, Q.wvane);
  if (x.flag(WQ17.wvaneStart)) {
    if (!pro) return [...S(FUUKA, '空や風を、よめる人は？'), ...need(Q.wvane)];
    return [
      ...S(FUUKA, `${pro.name}さん！\n丘の風車を、お願いします！`),
      ...quiz(pro, WVANE_PLAN, wvaneScene(pro), S(FUUKA, '…うーん。\n都の、空見の人に、聞いてみて。')),
    ];
  }
  return [
    ...S(FUUKA, '村の風車は、みんな、止まったまま。\n風が、まったく、ないんです。'),
    ...S(FUUKA, 'せめて、丘の小さな風車だけでも、\n回せたら、いいんだけど…。'),
    ...(pro ? S(FUUKA, `${pro.name}さん…空を、よむ人ですね？\n風の、来る時を、教えてくれませんか。`) : S(FUUKA, '空や風を、よむ人が、いたらなあ…。')),
    ...accept('丘の風車を、回すのを、手伝う？', [
      ...S(FUUKA, 'ありがとう！', '都に、空を見るのが、仕事の人が、\nいるって、聞いたことが、あります。'),
    ], S(FUUKA, 'そうですか…。'), WQ17.wvaneStart),
  ];
};
const wvaneV1 = voiceOf(WQ17.wvaneStart, WQ17.wvaneDone)(HAREMA, ['風の向きは、けむりの、流れで、分かる。\n夕方は、山から、風が、降りてくるよ。', '風車の羽は、風の来る方へ、向ける。\nそれが、一番、よく回るのさ。'],
  ['わたしは、都の、空見。\n毎日、雲と、風を、見ているよ。'], '粉ひき村の、丘の風車が、\n回ったそうだね。よかった！');

// ───────────── 63. 粉ひき村の、焼きたてパン ─────────────
const KOMUGI = 'パン焼きばあちゃんコムギ';
const MUGIO = '都のパン職人ムギオ';
export const WBREAD_PLAN = [
  { pre: N('ひきたての、白い粉が、\n山のように、つんである。'),
    ask: 'パンの生地は、\nまず、どうする？', opts: ['水と粉を、よく、こねる', '粉のまま、すぐに、焼く', '粉を、空に、まく'],
    ans: 0,
    miss: ['…いや、粉のままでは、パンに、ならない。', '…いや、まいたら、粉が、なくなってしまう。'],
    yes: '水と粉を、よく、こねる。\nもちもちの、生地に、なった！' },
  { pre: S(KOMUGI, 'こねた生地は、どうするんだったかねえ。'),
    ask: 'こねた生地は？', opts: ['すぐに、焼く', '冷たい所に、ずっと、置く', '温かい所で、ふくらむまで、休ませる'],
    ans: 2,
    miss: ['…いや、すぐに焼くと、かたいパンに、なる。', '…いや、冷たいままでは、ふくらまない。'],
    yes: '温かい所で、ふくらむまで、休ませる。\n生地が、ふっくら、ふくらんだ！' },
  { pre: S(KOMUGI, 'さあ、いよいよ、焼くよ！'),
    ask: 'パン焼きがまは、\nどうする？', opts: ['しっかり、温めてから、焼く', '火を、つけずに、焼く', '生地を、火に、直接、入れる'],
    ans: 0,
    miss: ['…いや、火がないと、焼けない。', '…いや、直接では、こげて、しまう。'],
    yes: 'しっかり、温めてから、焼く。\nいい香りが、してきた！' },
];
const wbreadScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('こんがり、きつね色の、パンが、\nたくさん、焼き上がった！'),
  ...S('粉ひき村の子ども', 'わあ…！\nあったかくて、おいしい！'),
  ...S(pro.name, '風と、粉と、みんなの手。\nどれが、欠けても、パンは、焼けませんね。'),
  ...S(MUGIO, '見事な、焼き色だ！\n都のパンにも、負けないよ。'),
  ...S(KOMUGI, 'これは、村みんなからの、お礼だよ！'),
  ...rewardSteps(Q.wbread),
];
const wbreadHost = (x) => {
  if (x.flag(WQ17.wbreadDone)) return S(KOMUGI, '毎朝、パンを、焼いてるよ。\n村じゅう、いい香りさ。');
  if (!x.flag(WQ17_OPEN.wbread)) return S(KOMUGI, 'わしは、パン焼きの、ばあちゃんさ。');
  const pro = proOf(x, Q.wbread);
  if (x.flag(WQ17.wbreadStart)) {
    if (!pro) return [...S(KOMUGI, 'パンを、焼ける人は？'), ...need(Q.wbread)];
    return [
      ...S(KOMUGI, `${pro.name}さん！\nパン焼き、たのんだよ！`),
      ...quiz(pro, WBREAD_PLAN, wbreadScene(pro), S(KOMUGI, '…あらら。\n都の、パン職人に、こつを、聞いておいで。')),
    ];
  }
  return [
    ...S(KOMUGI, '風車が回って、やっと、粉が、ひけた。\n何年ぶりの、粉かねえ。'),
    ...S(KOMUGI, 'でも、長いこと、焼いてないから、\nパンの焼き方を、忘れちまってね…。'),
    ...(pro ? S(KOMUGI, `${pro.name}さん、料理が、得意なんだね？\nパンを、焼いてくれないかい。`) : S(KOMUGI, '料理の、得意な人が、いたらねえ…。')),
    ...accept('みんなに、パンを、焼く？', [
      ...S(KOMUGI, 'ありがとうよ！', '都の、パン職人も、\n焼き方に、詳しいよ。'),
    ], S(KOMUGI, 'そうかい…。'), WQ17.wbreadStart),
  ];
};
const wbreadV1 = voiceOf(WQ17.wbreadStart, WQ17.wbreadDone)(MUGIO, ['生地は、よく、こねて、温かい所で、\nふくらむまで、休ませるんだ。', 'パン焼きがまは、しっかり、温めてから。\nそれが、おいしいパンの、こつさ。'],
  ['わたしは、都の、パン職人。\n毎朝、大風車の粉で、焼いているよ。'], '粉ひき村の、パンの香りが、\nここまで、届いたよ！');

// ───────────── 64. ウィンデルの、重い石うす ─────────────
const GANJI = '石うす小屋のガンジ';
const RIKI = '力自慢のリキ';
export const WSTONE_PLAN = [
  { pre: N('大きな、手回しの石うすだ。\nとっては、びくとも、動かない。'),
    ask: '重い石うすを、\n回すには？', opts: ['腕の力だけで、引っ張る', 'こしを落として、足で、ふんばる', 'とっ手を、けとばす'],
    ans: 1,
    miss: ['…いや、腕だけでは、すぐに、つかれてしまう。', '…いや、けとばしたら、足を、いためてしまう。'],
    yes: 'こしを落として、足で、ふんばる。\n石うすが、ずずっと、動いた！' },
  { pre: S(GANJI, 'おお、動いた！　その調子だ！'),
    ask: '息は、どうする？', opts: ['息を、止めたまま、押す', '大声で、さけび続ける', 'はく息に、合わせて、押す'],
    ans: 2,
    miss: ['…いや、息を止めると、すぐに、苦しくなる。', '…いや、さけび続けたら、のどが、かれてしまう。'],
    yes: 'はく息に、合わせて、押す。\nぐんっと、力が、伝わった！' },
  { pre: S(GANJI, 'あとは、ずっと、回し続けられたら…。'),
    ask: '長く、回し続けるには？', opts: ['同じ速さで、リズムよく', 'いっぺんに、全力で', '時々、止まって、また、全力で'],
    ans: 0,
    miss: ['…いや、いっぺんに、全力では、続かない。', '…いや、止まると、また、重くなる。'],
    yes: '同じ速さで、リズムよく。\nごろごろと、石うすが、回り続ける！' },
];
const wstoneScene = (pro) => [
  ['sfx', 'sparkle'],
  ...N('ごろ…ごろ…ごろごろごろ。\n石うすから、白い粉が、こぼれ出した！'),
  ...S(GANJI, 'やった…！\nこれで、村の子にも、粉を、送れる！'),
  ...S(pro.name, '力は、体じゅうで、使うもの。\n息と、リズムが、大事なんです。'),
  ...S(RIKI, 'すげえ！\nおれも、鍛えて、回せるように、なるぞ！'),
  ...S(GANJI, 'これは、石うす小屋からの、お礼だ！'),
  ...rewardSteps(Q.wstone),
];
const wstoneHost = (x) => {
  if (x.flag(WQ17.wstoneDone)) return S(GANJI, '毎日、石うすを、回してるよ。\nリズムが、大事なんだな！');
  if (!x.flag(WQ17_OPEN.wstone)) return S(GANJI, 'ここは、石うすの、小屋だよ。');
  const pro = proOf(x, Q.wstone);
  if (x.flag(WQ17.wstoneStart)) {
    if (!pro) return [...S(GANJI, '体を、鍛えた人は、来たかい？'), ...need(Q.wstone)];
    return [
      ...S(GANJI, `${pro.name}さん！\n石うすを、たのむ！`),
      ...quiz(pro, WSTONE_PLAN, wstoneScene(pro), S(GANJI, '…うーん、動かないな。\n力自慢の、リキにも、聞いてみてくれ。')),
    ];
  }
  return [
    ...S(GANJI, '大風車の石うすだけじゃ、\n村の分まで、粉が、足りないんだ。'),
    ...S(GANJI, 'この、古い手回しの石うすを、\n回したいんだが…重くてなあ。'),
    ...(pro ? S(GANJI, `${pro.name}さん、体を、鍛えてるね？\n石うすを、回してくれないか。`) : S(GANJI, '体を、鍛えた人が、いたらなあ…。')),
    ...accept('石うすを、回すのを、手伝う？', [
      ...S(GANJI, 'ありがとう！', '北の、力自慢の、リキも、\n力の使い方に、詳しいんだ。'),
    ], S(GANJI, 'そうかい…。'), WQ17.wstoneStart),
  ];
};
const wstoneV1 = voiceOf(WQ17.wstoneStart, WQ17.wstoneDone)(RIKI, ['重い物は、こしを落として、足で、ふんばる。\n息は、はく時に、合わせるんだ。', '長く回すなら、同じ速さで、リズムよく。\nいっぺんに、全力は、だめだぞ。'],
  ['おれは、町一番の、力自慢！\n…でも、あの石うすは、びくともしない。'], '石うすが、ごろごろ、回ってる！\nおれも、負けないぞ！');

// ───────────── クエストの 画面・地図の しるし（data/sidequests-family.js の familySubQuests に たす）─────────────
export function workSubQuests17(c, f) {
  const out = [];
  const q = (id, o) => out.push({ name: Q[id].name, ...o });
  const jobHint = (id) => `（${Q[id].job}の流れの人がパーティーにいると、解決できる）`;
  if (f(WQ17.wvaneStart) && !f(WQ17.wvaneDone)) q('wvane', { who: 'fq_wvane_host', ready: false, text: '風車番の娘フウカに、話しかけよう', hint: `粉ひき村の、西の丘。風の向き・山の風・羽の向き…都の空見の話が、ヒントになる。${jobHint('wvane')}` });
  if (f(WQ17.wbreadStart) && !f(WQ17.wbreadDone)) q('wbread', { who: 'fq_wbread_host', ready: false, text: 'パン焼きばあちゃんコムギに、話しかけよう', hint: `粉ひき村の、井戸の南東。こね方・休ませ方・パン焼きがま…都のパン職人の話が、ヒントになる。${jobHint('wbread')}` });
  if (f(WQ17.wstoneStart) && !f(WQ17.wstoneDone)) q('wstone', { who: 'fq_wstone_host', ready: false, text: '石うす小屋のガンジに、話しかけよう', hint: `ウィンデルの、南東の小屋。ふんばり方・息・リズム…力自慢のリキの話が、ヒントになる。${jobHint('wstone')}` });
  return out;
}

// ───────────── だいほんの 一らん（data/sidequests-family.js で まぜる）─────────────
export const WORK17_SCRIPTS = {
  fq_wvane_host: wvaneHost, fq_wvane_v1: wvaneV1,
  fq_wbread_host: wbreadHost, fq_wbread_v1: wbreadV1,
  fq_wstone_host: wstoneHost, fq_wstone_v1: wstoneV1,
};
// パーティー全員で 見る イベント（なし。戦いが ないので ひとりずつ）
export const WORK17_STORY_SCRIPTS = [];
