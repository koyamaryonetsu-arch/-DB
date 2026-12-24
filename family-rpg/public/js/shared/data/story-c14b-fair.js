// 第4部 第3章 第2幕「五つめの国」の、50年前の 祭り（第146回 A班）の だいほん（data/story-c14b.js が まぜる）
// ※ ネタバレ注意（docs/plan-part4.md の 17）
// ・祭りの 人の ことば（FOLK_TALK）… 第1幕で しらべた 空の 席の 一つ一つの 答え合わせ（席の 文は data/story-c14a.js の TABLE_TALK）
// ・村の 物（THINGS）… 第1幕の「しらべる」と 同じ 物の、50年前の すがた
// ・四つの 国の 子（四つの 遊び。遊びの 中みは world/qv-scenes-c14b.js）。口ぶりだけで だれの 小さい ころか 分かる。だれも「王」と 言わない
// ・歌の ことばは F班の 曲と 同じ（client/audio-c14a.js の SHARE_LYRICS）。さいごの 1行は だれも 歌わない
import { C14B, C14B_VERSE, C14B_VERSE_KEYS, C14B_FAIR_BATTLE } from '../maps/c14b-flags.js';
import { C14B_MAP, C14B_MARK, C14B_PLAY, C14B_KID } from '../maps/c14b-names.js';
import { C14A_CHILD } from '../maps/c14a-names.js';
import { TOWN_POS14B, TOWN_POS14A } from '../maps/c14b-rows.js';
import { FOLK, FOLK_KIDS } from '../maps/c14b-folk.js';
import { ITEMS } from './items.js';
import { QV_HOOKS } from './quests-v2-scripts.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const OW = C14A_CHILD;
const NAME_OF = Object.fromEntries([...FOLK, ...FOLK_KIDS].map((f) => [f[0], f[1]]));

export const KID_LOOK = Object.fromEntries(C14B_VERSE_KEYS.map((k) => [k, { name: C14B_KID[k], npc: `c14b_kid_${k}` }]));

// ───── 目標（のこりの 歌。15とおり）─────
export const SONG_OBJ_HEAD = '祭りの村で、歌の続きを集めよう';
const SHORT = { water: '水', bread: 'パン', lamp: '明かり', wind: '風' };
const leftText = (left) => `${SONG_OBJ_HEAD}（残り：${left.map((k) => SHORT[k]).join('・')}）`;
const LEFTS = [];
for (let b = 1; b < 16; b++) LEFTS.push(C14B_VERSE_KEYS.filter((_, i) => b & (1 << i)));
export const SONG_OBJ_ALL = LEFTS.map(leftText);
export const songObjective = (has) => { const left = C14B_VERSE_KEYS.filter((k) => !has(C14B_VERSE[k])); return left.length ? leftText(left) : SONG_OBJ_ALL[0]; };
export const SONG_PROGRESS = LEFTS.map((L) => [(c) => !!c.flags?.[C14B.fair] && C14B_VERSE_KEYS.every((k) => L.includes(k) === !c.flags?.[C14B_VERSE[k]]), leftText(L)]);
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
const TALK = T4('四つの国の子が、歌を知っているらしい。手分けしても、いいな。', '祭りだ、祭りだ！　全部の屋台を、回るぜ！',
  'どの子からでも、いいそうですよ。ゆっくり、回りましょう。', 'おまつり！　おまつり！　はやく、いこう！');
export const SONG_TALK = Object.fromEntries(SONG_OBJ_ALL.map((t) => [t, TALK]));
export const SONG_TARGETS = Object.fromEntries(LEFTS.map((L) => [leftText(L), L.map((k) => ({ npc: `c14b_kid_${k}`, unless: C14B_VERSE[k] }))]));

// ───── 祭りの 人 ─────
const FOLK_TALK = {
  // 北の 食卓
  n0: ['走って来たら、席に、札があったんだ。\n「走らなくて、いいよ」って。', '…先に、言ってくれよ。'],
  n1: ['この人、毎年、走って来るの。\n毎年、札を読んで、ひざをつくの。'],
  n2: ['となりの人、さっきから、\nお皿に、話しかけてるんだ。'],
  n3: ['このお皿、鏡より、よくうつるの。', '…あら、いやだ。\n前歯に、青のり。'],
  n4: ['うちの母ちゃん、お皿と、\nにらめっこして、負けたの。'],
  n5: ['うさちゃんのお皿、わたしのなの！', 'となりの子が、いいなって言うから、\n半分ずつ、見てるの。'],
  n6: ['おれが、耳の方。\nあいつが、しっぽの方。'],
  n7: ['子どもの席は、真ん中にするんだよ。\nどっちからも、手が届くだろう？'],
  n8: ['これは、「おかわり用」の皿だ。', '一ぱい目用は、どこかって？\n…これだ。'],
  n9: ['この人が、去年座ったいすはね、\n今年、まきになったの。'],
  s0: ['ここは、日かげ。\n暑いのは、苦手でね。', 'となりの人も、暑がりなんだ。\nだから、二人で、半分ずつ、はみ出とる。'],
  s1: ['代わりばんこ、代わりばんこ。\nさあ、次は、わたしが日かげだ。'],
  s2: ['このお皿、おれが落として、欠けたんだ。', 'あの子、おこらないで、一日かけて、\n丸く、けずってくれたんだぜ。'],
  s3: ['欠けたお皿の方がね、\n自分のだって、すぐ分かるのよ。'],
  s6: ['はしだよ、はし。\n豆だって、つまめる。'],
  s7: ['フォークよ。\nからあげを、さしてごらんなさい。'],
  s8: ['さじじゃ。スープは、さじじゃ。', '…で、結局、みんな、\n手で食べとる。'],
  s9: ['船乗りの家ではね、ナプキンは、\nカモメに折るの。', 'これ？\n…これは、タコ。'],
  // 南の 食卓
  o0: ['がりっ。\n…あっ。', 'ち、ちがうぞ！\n皿の、味見だ！', '夕方に、父ちゃんの荷車が来るんだ。\n麦を、山盛りに、積んでさ！'],
  o1: ['お皿は、三枚重ねておくのよ。\n一枚だと、かじって待つ子がいるから。'],
  o2: ['九十八、九十九、百！', '…百の次って、なに？'],
  o3: ['百の次は、百一だ。\nその次は…腹がへって、数えられん。'],
  o4: ['いすが、がたつくだろ。木切れを、\nかませりゃ…よし、止まった。', 'あと、三十きゃくだ。'],
  o5: ['両どなりの人はね、知らない人なの。\nこの子が、ここがいいって。'],
  o6: ['知らない赤ちゃんに、\n指を、にぎられた。', '…動けない。\nスープが、冷める。'],
  o7: ['スープに、さとうを、\n三ばい、入れちまった。', '…三口目から、うまいぞ。'],
  o8: ['塩と、さとう。何回まちがえた人がいるか、\n数えてるの。…今日、十一人目。', 'びんに、アリの絵を、かくことにするわ。'],
  u0: ['花は、あの子が、\n毎朝、つんでくるんだ。', '一番いい一本は、必ず、食卓の方。\n自分の部屋には、かざらないんだとさ。'],
  u1: ['花びんの水を、さっき、飲んじまった。\n…だれにも、言うなよ。'],
  u2: ['このお皿の波、わたしが、かいたの！\n裏に、名前も、ほったんだよ。', 'となりの子とね、スープをこぼして、\nずうっと、笑ってたの。', '来年は、もっと大きい波、かくんだ！'],
  u3: ['ナミちゃんのとなり、取った！\n今年は、こぼさないよ。…たぶん。'],
  u4: ['けんかして、割っちまった皿さ。\n二人で直すのに、ひと月かかった。', '…けんかのわけは、わすれた。'],
  u5: ['金色にしたら、前より、\nきれいになったのよ。'],
  u6: ['いただきまーす！', '…ごちそうは、これからだけどな。\n言いたいじゃないか。'],
  u7: ['お皿は、二枚あるのにね。\nフウちゃんと、一枚を、半分ずつなの。'],
  u8: ['その方が、早くなくなるから、\n早く、おかわりに行けるんだ！', '…ヒカリちゃんには、ないしょな。'],
  // 立って いる 人・家の 中の 人
  flute: ['しっ。\n今、いいところなんだ。', 'お代は、スープを一ぱい。\n最後に、ゆっくり、いただくよ。'],
  drum: ['どん、どん！\n腹に、ひびくだろ？', '…おれの腹の音も、まざってる。'],
  cook: ['味見は、一人三回までだ。', '四回目は…\nほら、今、後ろを向くぞ。'],
  mouse: ['ちゅう！', '（お皿のはしに、「ネズミの分」と、\n書いてある）', '（チーズを、ちょっとだけ、\nこっちへ、おしてきた）'],
  gate: ['出る人？　いないよ、今日は。\n入る人ばっかりだ！'],
  pot: ['ずずっ。…三回目。\n…ずずっ。', '四回目じゃないよ。\n三回目の、続きだ。'],
  kid: ['大皿と、みんなの手を、かいてるの。', '手が、いっぱいで、\n紙が、足りないの！'],
  book: ['「おきゃくさん帳」だよ。\nよかったら、読んでいっておくれ。', '一人だけ、字が、紙からはみ出す人がいてね。\n…夜中に来るらしくて、会えんのだ。'],
  inn: ['傘を持って来ると、必ず晴れる。\nで、必ず、忘れて帰る。', '…おれのは、青いやつ。\n今年は、忘れないぞ。'],
  wash: ['お皿は、あの子が、全部、あらうんだって。', 'せめて、ふきんくらい、\nほさせてよって、言ったの。'],
  cloth: ['四つの国の糸で、一枚の布を、織ってるの。\n一日に、指一本分。', '出来上がり？\n…さあ。あと、百年くらい？'],
};
export const FOLK_TALK_14B = FOLK_TALK;

// ───── 食卓・大皿 ─────
const TABLES = [
  '焼きたてのお肉。湯気の向こうで、\nだれかが、手をふっている。',
  '山盛りの、くだもの。\n一つ取ると、二つ、転がってきた。',
  'スープのおわんが、七つ。\nどれも、少しずつ、減っている。',
  '大きなケーキだ。もう、切ってある。\n…同じ大きさに、きっちりと。',
  '丸ごとの、お魚。しっぽの方に、\n「ネコの分」と、書いてある。',
  'パンのかごだ。一つ取ると、\nとなりの人が、一つ、足してくれた。',
];
const day = (x) => !x.flag(C14B_MARK.dusk);
const eve = (t, f) => (x) => (day(x) ? (typeof f === 'function' ? f(x) : N(...f)) : N(t));
const EMPTY_LINE = ['食べ終わったお皿が、ならんでいる。\n…だれも、いない。', 'ひっくり返ったカップを、起こした。\nことり、と、大きな音がした。', '「ごちそうさま」の、声も、\n聞かなかった気がする。'];

// ───── 村の 物（第1幕の「しらべる」と 同じ 物の、50年前）─────
const THINGS = {
  flagw: ['青い旗だ。水の国の、波の絵。'], flagb: ['金色の旗だ。食べ物の国の、麦の絵。'], flagl: ['黄色い旗だ。明かりの国の、ランプの絵。'], flagi: ['緑の旗だ。風の国の、風車の絵。', '四本とも、同じ高さに、立ててある。'],
  crate: ['くだものと、野菜の木箱だ。\n「じゃがいも」「にんじん」「りんご」', '「お土産・持ち帰り用」の箱には、\nもう、ひもが、かけてある。'],
  bigpot: ['人が入れそうな、大なべだ。\nぐつぐつ、いい音がする。', 'すみに、ふた付きのおわんが、一つ。\n墨の字が、まだ、ぬれている。', '「笛の人の分。必ず、残しておくこと」'],
  drum: ['大きな太鼓だ。\n…そっと、たたいた。どん！', 'となりの赤ちゃんが、\n「だあ！」と、返事をした。'],
  garland: ['三角の小旗が、ひもに、ずらり。\n四つの国の色が、代わりばんこだ。'], string: ['ちょうちんが、ひもに、五つ。\n一つだけ、まゆ毛が、かいてある。'],
  lantern: ['祭りの、ちょうちんだ。'], mill: ['村の、風車だ。'], jug: ['大きな水さしだ。\n「のどがかわいたら、だれでも」'],
  well: ['井戸だ。つなの、低い所にだけ、\n小さな手のあとが、ついている。'],
  sign: ['「ナカツ村。どこから来ても、真ん中」\n墨が、つやつやしている。'],
  letters: ['手紙の箱だ。中には、一通だけ。\n「来年も、みんなで来ます。　波の港一同」'],
  cloth: ['ふきんが、ずらりと、ほしてある。\n…全部、まだ、しめっている。'],
  flower: ['花壇だ。ちょうど、\n札を立てたところらしい。', '「ポチ」「タマ」「長いの」。\n…名付けた人の顔が、うかぶ。'],
  stack: ['使ったお皿が、もう、山になっている。\nぐらっ。…みんなが、一斉に、手を出した。'],
  window: ['家の中から、笑い声がする。\nカーテンに、小さな手のあと。'],
  bell: ['「ごはんだよ、のかね」だ。\n今日は、朝から、ずっと、鳴っている。'],
  store: ['大倉の戸だ。開けっぱなし。\n「食べ物は、みんなの物」と、書いてある。', '…運び出す人で、いっぱいだ。\n中へは、入れない。'],
  stove: ['かまどだ。真っ赤に、燃えている。\n「火の番」の人は、横で、いも番をしている。'],
  pots: ['大なべだ。横に、はしご。\n「味見は、一人三回まで」'],
  jars: ['「しお」「さとう」「泣くやつ（玉ねぎ）」\n…玉ねぎの前で、だれかが、泣いている。'],
  kidbed: ['ベッドが、二つ。\n子どもが、五人、ねころがっている。', '「しーっ。ねてるふり、してるの」'],
  height: ['柱に、背比べのしるし。\n四つの国の子の名前が、ならんでいる。', '一番下のしるしだけ、名前がない。\n今年の線は、もう、引いてある。'],
  toys: ['おもちゃ箱だ。\n中身が、全部、ゆかに出ている。'],
  blocks: ['積み木の塔だ。\nてっぺんを、だれが置くかで、もめている。', '「じゃんけん、ぽん！　あいこで、しょ！\nあいこで、しょ！」…終わらない。'],
  book: ['「おきゃくさん帳」だ。\n色々な国の、色々な字。', 'おととしの所に、紙からはみ出す、大きな字。\n「スープが、とてもおいしかった」', '去年の所にも。\n「おかわりした」'],
  desk: ['インクのつぼだ。\n指のあとが、大きいのと、小さいの。'],
  calendar: ['かべのこよみだ。\n今日の所に、赤い丸がついている。', '…丸の上から、もう一回、丸。\nよっぽど、楽しみだったらしい。'],
  picture: ['かべに、絵をはる場所が、空けてある。\n「できたら、ここ！」'],
  shelf: ['たなに、石ころが、二つ。\n「もらった石」「もらった石」'],
  bed: ['ふかふかの、ベッドだ。\n先に、荷物が、ねている。'],
  umbrella: ['かさ立てに、かさが四本。\n外は、いい天気だ。'],
  basin: ['洗いおけだ。あわが、あふれて、\nゆかを、歩いていく。'],
  stool: ['小さな、ふみ台だ。\nまだ新しい。平らで、つるつるだ。'],
  cupboard: ['お皿のたなだ。空っぽ。\n…今日は、全部、出番なのだ。'],
  soap: ['石けんだ。\nまだ、お皿くらい、大きい。'],
  apron: ['エプロンが、大きい順に、かかっている。\n一番小さい、くぎだけ、空いている。'],
  loom: ['織りかけの、布だ。\n始まりの所に、四人の名前が、織ってある。'],
  mirror: (x) => N(`鏡だ。${x.name}が、うつっている。\n…ほっぺに、あんこ。いつの間に！`),
};
const LIGHT = { lantern: (x) => N(x.flag(C14B_VERSE.lamp) ? '祭りの、ちょうちんだ。\nあの子の火が、ともっている。' : '祭りの、ちょうちんだ。\n火は、まだ、ともっていない。'),
  mill: (x) => N(x.flag(C14B_VERSE.wind) ? '村の、風車だ。\nそろって、ごきげんに、回っている。' : '村の、風車だ。\n風が足りなくて、止まっている。') };
export const THINGS_14B = Object.keys(THINGS);
const NIGHT_THING = '…だれも、いない。\nさっきまでの、声だけが、耳に残っている。';

// ───── 屋台（まとあて・早食い・太鼓。遊びは world/qv-scenes-c14b.js の STALLS）─────
//   景品: 1段目（できた）と 2段目（とても よく できた）に 1つずつ・3つ とも できたら もう 1つ・3つ とも とても よく できたら さいごの 1つ（ぜんぶで 8つ ＝ items-c14b.js の C14B_FEST）。1人ずつ（キャラの quests の 1つの 数）
const PRIZE = { mato: ['c14bf_mask', 'c14bf_ring'], kui: ['c14bf_tray', 'c14bf_apple'], taiko: ['c14bf_uchiwa', 'c14bf_happi'], all: 'c14bf_bowl', best: 'c14bf_candy' };
export const STALL_PRIZES = PRIZE;
const STALL_KEYS = ['mato', 'kui', 'taiko'];
const STALL_WHO = { mato: 'まとあて屋', kui: '早食いの審判', taiko: '太鼓の人' };
const STALL_Q = 'c14bs';
const STALL_SAY = {
  mato: [['おっと、おしい！\n…的の方が、よけたんだ。きっと。'], ['お見事！\nはい、景品だよ。'], ['ど真ん中、連発！\n…もう、かんべんしておくれ。']],
  kui: [['まだ、のどに、つまってる？\nお水、お水！'], ['いい食べっぷりだ！\n作った人が、泣いて喜んでる。'], ['パ、パンの方が、\n逃げ出しそうな、早さだ！']],
  taiko: [['うーん。\n太鼓が、ねぼけてるな。'], ['いいねえ！\n腹のそこまで、ひびいたよ。'], ['見ろ、みんな、\nおどり始めちまったぞ！']],
};
const rankOf = (k, pt) => (k === 'kui' ? (pt >= 40 ? 2 : pt >= 24 ? 1 : 0) : k === 'mato' ? (pt >= 10 ? 2 : pt >= 6 ? 1 : 0) : pt >= 17 ? 2 : pt >= 10 ? 1 : 0);
export const STALL_END = (k, pt) => {
  const r = rankOf(k, pt), i = STALL_KEYS.indexOf(k);
  return [
    ...N(k === 'kui' ? `${pt}口、食べた！` : `${pt}点、取った！`),
    ...S(STALL_WHO[k], ...STALL_SAY[k][r]),
    ['call', async (run) => {
      const c = run.init.char, q = (c.quests ||= {});
      let b = Number(q[STALL_Q]) || 0;
      const give = [];
      for (let j = 0; j < r; j++) { const bit = 1 << (i * 2 + j); if (!(b & bit)) { b |= bit; give.push(PRIZE[k][j]); } }
      if ([0, 1, 2].every((n) => b & (1 << (n * 2))) && !(b & 64)) { b |= 64; give.push(PRIZE.all); }
      if ([0, 1, 2].every((n) => b & (2 << (n * 2))) && !(b & 128)) { b |= 128; give.push(PRIZE.best); }
      if (b) q[STALL_Q] = b;
      run.world.markDirty?.();
      const list = give.filter((id) => ITEMS[id]);
      await run.runSteps(list.length ? list.map((id) => ['item', id, 1]) : N(r ? '（楽しく遊んだ！）' : '（何度でも、遊べる）'));
    }],
  ];
};
const stallTalk = (k, lines) => (x) => (!x.flag(C14B.fair) ? S(STALL_WHO[k], ...lines) : [
  ...S(STALL_WHO[k], ...lines),
  ['choice', '遊んでいく？', ['遊ぶ', 'やめておく'], [[['call', (run) => QV_HOOKS.scene?.(run, 'c14b_fair', k)]], []]],
]);
const STALL_TALK = {
  stallgame: stallTalk('mato', ['さあさあ、まとあてだよ！\nお代は、いらない。今日は、祭りだ！']),
  stallbread: stallTalk('kui', ['早食い大会、やってるよ！\nよくかんで、早く、食べる。…難しいよ？']),
  drum: stallTalk('taiko', ['たたいてみるかい？\n「どん」の時に、どん！　それだけだ。']),
};

// ───── 四つの 国の 子（遊び）─────
// 遊びを 始める: しるし C14B_PLAY を 立てる → その 場面（world/qv-scenes-c14b.js）が 動き出す。家族が 分かれて 同時に できる
const K = { water: C14B_KID.water, bread: C14B_KID.bread, lamp: C14B_KID.lamp, wind: C14B_KID.wind };
const start = (k) => [['flag', C14B_PLAY[k]], ['sync']];
const ask = (k, q, yes, no) => ['choice', q, [yes, 'また、あとで'], [start(k), S(K[k], no)]];
const KID_ASK = {
  water: [
    ...S(K.water, 'はなすでない！\nこれは、わしが、はこぶのじゃ！'),
    ...N('自分より大きい水がめに、\n小さな子が、しがみついている。'),
    ...N('…水がめは、一歩も、動いていない。'),
    ...S(K.water, '…う、うむ。\nはんぶん、もたせて、やってもよいぞ。'),
    ...S(K.water, 'あっちの、大きな水さしまで。\n走ると、こぼれるのじゃ！'),
    ask('water', '水がめを、一緒に運ぶ？', '運ぶ', 'わしは、まだ、まだ、もてる…。\nはやく、もどってくるのじゃぞ。'),
  ],
  bread: [
    ...S(K.bread, 'もぐもぐ…。\nわしは、つまみぐいなど、しておらんぞ！'),
    ...N('ほっぺに、パンくずが、三つ。'),
    ...S(K.bread, 'パンが、焼けたのじゃ！\n配っても、配っても、手が足りぬ。'),
    ...S(K.bread, 'ほしい人が、手をあげる。近くまで行って、\nぽーん、と投げるのじゃ！'),
    ...S(K.bread, 'もたもたすると、あちち、じゃぞ！'),
    ask('bread', 'パンを、配る？', '配る', 'では、わしが、もう一つ、\n味見をして、待っておる。'),
  ],
  lamp: [
    ...S(K.lamp, 'く、くらいの、こわくないですわ！\nこわいのは、火が、消えることですの。'),
    ...N('小さなろうそくを、両手で、\n大事そうに、持っている。'),
    ...S(K.lamp, 'ちょうちんに、火を、分けたいんですの。\nでも、分けたら、へってしまうでしょう？'),
    ...S(NO, '火は、分けても、へらないさ。\nためしてみよう。'),
    ...S(K.lamp, '本当…？\n風がふいたら、止まって、守るんですのよ！'),
    ask('lamp', 'ちょうちんに、火を配る？', '配る', 'わたくし、ここで、\n火を、みはっていますわ。'),
  ],
  wind: [
    ...S(K.wind, 'かぜよ、ふけーい！\n…ふかぬのう。'),
    ...N('マントを着た小さな子が、\n空に向かって、手を広げている。'),
    ...S(K.wind, '風車はな、四つ、そろって回ると、\n大きな風を、よぶのじゃ。'),
    ...S(K.wind, 'わしが回すと、こっちが止まる。\nこっちを回すと、あっちが…ぜえ、ぜえ。'),
    ask('wind', '四つの風車を、そろえて回す？', '回す', 'わしは、ちょっと、やすむのじゃ。\n…つかれたのでは、ないぞ。'),
  ],
};
const KID_DURING = {
  water: 'そうっとじゃ、そうっと！\nわしが、うしろで、もっておるからな！', bread: 'つぎのパンが、やけたぞ！\nかごから、もっていくのじゃ！',
  lamp: '火は、そこの、たね火から。\n分けても、へらない…本当かしら。', wind: '四つ、そろうまで、\n止めてはならぬぞ！',
};
const KID_AFTER = {
  water: ['水さし、まんぱいじゃ！\nみんな、わしの水を、のんでおる。', '…「はなさないでね」と、言うたのは、\nだれにも、内緒じゃぞ。'],
  bread: ['半分こするとな、二人で、\n「うまい」と言えるのじゃ。', '一人で食うより、\n一回、多い！'],
  lamp: ['本当に、へらなかった。', 'わたくし、大人になったら、\n国じゅうに、火を、配りますわ。'],
  wind: ['見よ、わしの風じゃ！', '…ほんとはな。\nみんなで回した、風じゃ。'],
};
// 遊びが できた: 歌を 1行 もらう（4つ そろうと c14b_song。フラグは リーダー）
const VERSE = { water: '♪　水をひとくち', bread: '♪　パンを半分こ', lamp: '♪　明かりを一つ', wind: '♪　風が運ぶよ' };
export const VERSE_14B = VERSE;
const verseSteps = (k) => ['call', async (run) => {
  const c = run.owner.char, fl = c.flags;
  if (fl[C14B_VERSE[k]]) return; // 家族が 同時に
  await run.runSteps([['flag', C14B_VERSE[k]], ['unflag', C14B_PLAY[k]], ['sfx', 'key'], ...N(`歌を、一つ、教わった！\n「${VERSE[k]}」`)]);
  const n = C14B_VERSE_KEYS.filter((q) => fl[C14B_VERSE[q]]).length;
  if (n >= 4) await run.runSteps([['flag', C14B.song], ['sync'], ...N('四つの歌が、そろった！'), ...S(NO, '大皿の所の、あの子に、\n聞かせてやろう。'), ['objective', '大皿のそばの子に、歌を聞かせよう']]);
  else await run.runSteps([['sync'], ['objective', songObjective((f) => !!fl[f])]]);
}];
export const FAIR_DONE = {
  water: () => [
    ['sfx', 'splash'],
    ...N('ざあーっ。\n大きな水さしが、いっぱいになった！'),
    ...S(K.water, '…はなさないでね、と、言うたのに。\nちゃんと、はなさなかったのう。'),
    ...S(SP, '二人で持つと、軽いね！'),
    ...S(K.water, 'うむ！　わしの国の、歌をやろう。\nみんなで、飲む時の、歌じゃ。'),
    ...S(K.water, '♪　水をひとくち'),
    ...S(SP, '（それ、知ってる歌だ！\nでも、だまっておこう）'),
    verseSteps('water'),
  ],
  bread: () => [
    ...N('かごが、空っぽになった！\n食卓じゅうから、拍手がわいた。'),
    ...S(K.bread, '最後の一つは、わしのじゃ！\n…'),
    ...N('その子は、パンを、じっと見て、\nぱりっ、と、二つに割った。'),
    ...S(K.bread, '…ほれ。\nおぬしも、腹が、へったじゃろう。'),
    ...S(K.bread, '♪　パンを半分こ'),
    ...S(K.bread, 'どうじゃ。\nわしの国の、歌じゃぞ。'),
    verseSteps('bread'),
  ],
  lamp: () => [
    ['sfx', 'sparkle'],
    ...N('最後のちょうちんに、火が、ともった。\n村じゅうが、ほんのりと、明るい。'),
    ...S(K.lamp, '…わたくしの火、\n小さく、なっていませんわ。'),
    ...S(SP, 'ね。へらないでしょう？'),
    ...S(K.lamp, 'へらない、どころか…\nこんなに、ふえましたわ！'),
    ...S(K.lamp, '♪　明かりを一つ'),
    ...S(K.lamp, 'おばあさまに、習った、歌ですの。\n意味が、今、分かりましたわ。'),
    verseSteps('lamp'),
  ],
  // 風が ふくと、樽が ころがって くる（軽い 戦い。負けても やり直せる）
  wind: () => [
    ['sfx', 'wind'],
    ...N('四つの風車が、そろって回り出した！\nごうっ、と、大きな風がふく！'),
    ...S(K.wind, 'きたのじゃーっ！\n…わっ、わっ、ふきすぎじゃ！'),
    ['sfx', 'rumble'], ['shake'],
    ...N('坂の上から、樽が、転がってくる。\nこのままだと、食卓に、ぶつかる！'),
    ['battle', C14B_FAIR_BATTLE],
    ['call', async (run) => {
      if (run.lastBattle !== 'win') {
        await run.runSteps([...N('樽に、ごろごろと、運ばれてしまった！\n…食卓の、手前で、止まった。'), ...S(K.wind, 'も、もう一度じゃ！\n風車が止まらぬうちに、来るのじゃ！'), ['unflag', C14B_PLAY.wind], ['flag', 'c14b_w1'], ['sync']]);
        return;
      }
      await run.runSteps([
        ['unflag', 'c14b_w1'],
        ...N('樽は、目を回して、\n食卓のすみに、ちょこんと座った。'),
        ...S(K.wind, 'おぬし、強いのう！\nわしの、けらいに…いや。友達に、なるのじゃ。'),
        ...S(K.wind, '♪　風が運ぶよ'),
        ...S(K.wind, '帰り道に、歌う所じゃ。\n背中を、おしてくれるのじゃぞ。'),
        verseSteps('wind'),
      ]);
    }],
  ],
};
const kidTalk = (k) => (x) => {
  if (!x.flag(C14B.fair)) return S(K[k], k === 'lamp' ? 'どなたですの？' : 'だれじゃ？');
  if (x.flag(C14B_VERSE[k])) return S(K[k], ...KID_AFTER[k]);
  if (k === 'wind' && x.flag('c14b_w1')) return FAIR_DONE.wind();
  if (x.flag(C14B_PLAY[k])) return S(K[k], KID_DURING[k]);
  return KID_ASK[k];
};

// 遊びの あいだ・やり直しの 小さな しるし（セーブに のこらない: おわると 消える）
export const FAIR_MARKS = [...Object.values(C14B_PLAY), 'c14b_w1'];

// ───── 谷の子（昼）─────
const owanDay = (x, ownSong) => {
  if (x.flag(C14B.song) && !x.flag(C14B.empty)) return ownSong();
  if (x.flag(C14B.act2)) return S(OW, 'はじめまして！', '…あれ？\nはじめまして、だよね？', 'どうぞ、座って！\nスープ、あったかいよ！');
  const n = C14B_VERSE_KEYS.filter((k) => x.flag(C14B_VERSE[k])).length;
  if (n === 0) return S(OW, 'どうぞ、どうぞ！', '四つの国の子はね、井戸と、パンのかごと、\n村の南と、大倉の北に、いるよ！');
  return S(OW, `あと、${['', '三つ', '二つ', '一つ'][n]}！\n夕方までに、集まるかな。`, 'おなか、すいたら、そこ、座って。\n今日は、いくつ食べても、いいの！');
};
const owanEve = () => S(OW, 'お皿、ふいてるの。', '大丈夫。\nここで、待ってるね。');

export const FAIR_STORY_SCRIPTS = [];
export function fairScripts(open, songScene) {
  const out = {
    c14b_owan: (x) => (day(x) ? owanDay(x, songScene) : owanEve()),
    ...Object.fromEntries(Object.entries(FOLK_TALK).map(([k, l]) => [`c14b_f_${k}`, () => S(NAME_OF[`c14b_f_${k}`], ...l)])),
    ...Object.fromEntries(C14B_VERSE_KEYS.map((k) => [`c14b_kid_${k}`, kidTalk(k)])),
    ...Object.fromEntries(TABLES.map((t, i) => [`c14b_table${i + 1}`, eve(EMPTY_LINE[i % 3], [t])])),
    c14b_one: eve('ふいたばかりの、お皿が一枚。\n小さなろうそくが、ゆれている。', [TABLES[1]]),
    c14b_bench: () => N('空いたいすだ。\nまだ、少し、ぬくもりがある。'),
    ...Object.fromEntries(Object.entries(THINGS).map(([k, f]) => [`c14b_x_${k}`, (x) => (!day(x) ? N(NIGHT_THING) : STALL_TALK[k] ? STALL_TALK[k](x) : LIGHT[k] ? LIGHT[k](x) : typeof f === 'function' ? f(x) : N(...f))])),
    c14b_f_drum: (x) => [...S(NAME_OF.c14b_f_drum, ...FOLK_TALK.drum), ...(day(x) && x.flag(C14B.fair) ? STALL_TALK.drum(x) : [])], // 太鼓の 人に 話しても 遊べる
    c14b_x_stallbread: (x) => (day(x) ? STALL_TALK.stallbread(x) : N(NIGHT_THING)),
    c14b_x_stallgame: (x) => (day(x) ? STALL_TALK.stallgame(x) : N(NIGHT_THING)),
    c14b_field: () => N('村の南の、畑だ。土が、ふかふか。\nまだ、何も、植わっていない。', '札が、立っている。\n「来年、何を植えるか、みんなで決める」'),
    c14b_shoe: () => N('小さなくつが、片方だけ、落ちている。', 'そっと、いすの下に、そろえて置いた。'),
  };
  // 四つの 遊び: 家族が 分かれて 同時に 進めて よい（split … リーダーが そばに いなくても。フラグは リーダー）
  for (const k of C14B_VERSE_KEYS) {
    const f = out[`c14b_kid_${k}`];
    f.split = true;
    f.storyIf = (x) => open && x.flag(C14B.fair) && !x.flag(C14B_VERSE[k]);
  }
  return out;
}
export { C14B_MAP, TOWN_POS14A, TOWN_POS14B };
