// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第1幕「霧の向こう」（第140回 A班: 世界と 物語）の だいほん
// （data/story-c14.js の applyCh14 で まぜる。applyCh14a）
// ※ ネタバレ注意（docs/plan-part4.md の 15・16）
// 0 湖の 南の 岸（霧の 前の 石の 台・題の 画面。c14a_start）→ 1 四つの 国の おみやげ（すきな じゅん。data/story-c14a-gifts.js。c14a_gifts）
//   → 2 台に のせると 霧が 晴れる（c14a_open）→ 谷の 道 → だれも いない 村 → 3 ひとりの 子（ぬれた お皿を しらべる。c14a_child）
//   → 4 空っぽの 大倉（台に 物を のせると とびら。中ボス c14a_rat）→ 5 屋根うら（ボス c14a_piper・わけあう日の うた）→ 6 夜の 食卓（c14_act1）
// 戦いの 中み・品・ヒントの 文は B班。絵は C班。曲は F班（id は maps/c14a-flags.js の C14A_TRACKS）
// ※ story.js・story-c12*.js・story-c13*.js を import しない（幕が 開いて いるかは applyCh14a の 引数で もらう）
// ※ 守る こと（15・16-4。テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・もとの 作品と 人物の 名前を 使わない
//   ・ひとりの 子が だれなのかは、この 幕では 言わない（子も、まわりも）。気づける のは「ランプの 明かり」を しらべた 時の 1行 だけ
//   ・お知らせ・うわさ・図鑑・画像の せつめいに、その 子の わけと 影の わけを 書かない
//   ・せりふは 1行 32字・2行 まで。ヒントは ノクト
import {
  C14A, C14A_NEED, C14A_GIFTS, C14A_TRACKS, C14A_BATTLE, C14_CHAPTER_TITLE, C14A_ACT_TITLE, C14A_GO_OBJ, C14A_END_OBJ,
} from '../maps/c14a-flags.js';
import {
  C14A_MAP, C14A_LAKE, C14A_KEY, C14A_MARK, C14A_CHILD, C14A_RAT, C14A_RAT_FULL, C14A_PIPER, C14A_PIPER_FULL, C14A_ART, C14A_BOSS_MON, C14A_PLATES,
} from '../maps/c14a-names.js';
import { LAKE_POS14A, ROAD_POS14A, TOWN_POS14A, STORE_POS14A, TABLES14A } from '../maps/c14a-rows.js';
import { LAKE_POS13D } from '../maps/c13d-rows.js';
import { C13D_KINGS, C13D_GANG_NAMES, C13D_GANG_ART } from '../maps/c13d-names.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { MONSTERS } from './monsters.js';
import { PART4_C14B_OPEN, C14B_GO_OBJ } from '../maps/c14b-flags.js';
import { mergeBossHints } from './boss-hints.js';
import { giftScripts, giftsObjective, GIFT_OBJ_ALL, GIFT_TARGETS, GIFT_TALK, GIFT_PROGRESS, GIFT_WRAPPED } from './story-c14a-gifts.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const OW = C14A_CHILD;
const GB = C14A_RAT;
const FF = C14A_PIPER;
const [KW, KF, KL, KZ] = ['water', 'food', 'light', 'wind'].map((k) => C13D_KINGS[k][0]);
const KING_KEYS = ['water', 'food', 'light', 'wind'];
const MU = C13D_GANG_NAMES.boss;
const KO = C13D_GANG_NAMES.mate;
const NY = C13D_GANG_NAMES.cat;
// 大きい 顔（C班の 絵。client/render/c14a-npc-art.js）
const face = (who, mood = '') => [['showMon', `npc:${who}_face${mood ? `_${mood}` : ''}`]];
const faceOff = () => [['showMon', null]];
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const TOWN = C14A_MAP.town;
const TP = TOWN_POS14A;
// いっしょに いる 人の 数（子が ふく お皿の 数）
const kanjiNum = (n) => ['', '一', '二', '三', '四', '五', '六', '七', '八'][n] || String(n);
const guestsOf = (x) => Math.max(1, Math.min(8, (x.partyChars?.() || []).length || 1));

// ───── 題の 画面（16-1 の 場面 0・6）─────
export const C14A_TITLE = { chapter: `第3章　${C14_CHAPTER_TITLE}`, act: `第1幕　${C14A_ACT_TITLE}`, end: '第1幕　霧の向こう' };
export const c14aTitleSteps = () => [['chapter', C14A_TITLE.chapter, C14A_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
export const C14A_OBJ = {
  go: C14A_GO_OBJ,
  gifts: '湖の南の岸の、四つの台に、お土産を乗せよう',
  open: '霧の谷の道を、たどってみよう',
  look: 'だれもいない村を、調べてみよう',
  child: '村の大倉で、消えていく食べ物を、追いかけよう',
  rat: '大倉の屋根裏へ。笛の音は、上からだ',
  piper: '谷の村の、長い食卓へもどろう',
  act1: PART4_C14B_OPEN ? C14B_GO_OBJ : C14A_END_OBJ, // 第146回: 第2幕が 開いて いれば 第2幕の はじまりの 文
};
export const C14A_OBJ_ALL = [...Object.values(C14A_OBJ), ...GIFT_OBJ_ALL];
export function objective14a(has) {
  for (const k of ['act1', 'piper', 'rat', 'child']) if (has(C14A[k])) return C14A_OBJ[k];
  if (has(C14A_MARK.seen)) return C14A_OBJ.look; // 村を はじめて 見た あと（線に 入れない 小さな しるし）
  for (const k of ['open', 'gifts']) if (has(C14A[k])) return C14A_OBJ[k];
  return has(C14A.start) ? giftsObjective(has) : C14A_OBJ.go;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective14a((f) => !!run.owner.char.flags?.[f])]]); }];

// ───── 0 霧の 前（湖の 南の 岸）─────
const KING_X = [24, 26, 29, 31]; // 南の 岸の 砂の 上（まん中の 27・28 の 北は 水。第145回）
const kingsIn = (id) => KING_KEYS.map((k, i) => ['actor', `${id}_${k}`, { sprite: C13D_KINGS[k][1], x: KING_X[i] + 0.5, y: LAKE_POS13D.view.y - 3 + 0.5, dir: 'down' }]);
const kingsOut = (id) => KING_KEYS.map((k) => ['remove', `${id}_${k}`]);
function startScene(title) {
  const V = LAKE_POS13D.view;
  return [
    ['bgm', null],
    ['look', V.x + 1, V.y + 2],
    ...N('湖の、南の岸。\n白い霧が、昨日より、少しだけ下がっている。'),
    ['flag', C14A.start], ['sync'],
    ['sfx', 'sparkle'],
    ...N('霧の下から、小さな石の台が四つ、\nこけにうもれて、顔を出した。'),
    ...kingsIn('k0'),
    ...S(KW, 'おお、来てくれたか！\n霧が動いたと聞いて、飛んで来たのじゃ。'),
    ...S(NO, '台に、字がある。\n…ずいぶん、古い。'),
    ...N('「手ぶらで来ても、いいんだよ」'),
    ...S(SP, '手ぶらで、いいの？\n優しいね。'),
    ...S(KF, 'いやいや、そうはいかん！\n人の家に行くのに、手ぶらはいかんぞ。'),
    ...S(KL, '台は四つ。国も、四つ。\n…お土産を乗せる台では、ないかしら。'),
    ...S(KZ, 'なるほど。\nならば、一つずつ、持ちよるか。'),
    ...S(KW, 'わしの国からは、みなもとの水を。'),
    ...S(KF, '焼きたての、大きなパンじゃ！'),
    ...S(KL, '消えないランプを。'),
    ...S(KZ, 'よく回る風車を。'),
    ['bgm', C14A_TRACKS.title],
    ...title(),
    ['bgm', C14A_TRACKS.road],
    ...S(NO, 'どこから回ってもいい。\n手分けしたって、いいな。'),
    ['sfx', 'run'],
    ['actor', 'g0_m', { sprite: C13D_GANG_ART.boss, x: V.x + 4 + 0.5, y: V.y + 0.5, dir: 'left' }],
    ['actor', 'g0_k', { sprite: C13D_GANG_ART.mate, x: V.x + 5 + 0.5, y: V.y - 1 + 0.5, dir: 'left' }],
    ['actor', 'g0_n', { sprite: C13D_GANG_ART.cat, x: V.x + 5 + 0.5, y: V.y + 0.5, dir: 'left' }],
    ...S(MU, '待ちなさーい！\nその荷物、だれが運ぶと思ってるの！'),
    ...S(KO, '荷物運びの、ポケット団だぜ！'),
    ...S(NY, '運ぶだけニャ。\n…つまみ食いは、しないニャ。'),
    ...S(NO, 'まだ、だれも聞いてないぞ。'),
    ...['g0_m', 'g0_k', 'g0_n'].map((k) => ['remove', k]),
    ...S(KW, '都の者には、話を通してある。\nたのんだぞ！'),
    ...kingsOut('k0'),
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 2 霧が 晴れる（四つの 台に おみやげを のせる）─────
function fogScene() {
  const V = LAKE_POS13D.view;
  return [
    ['bgm', null],
    ['look', V.x + 1, V.y + 1],
    ...N('四つの台に、お土産を、\n一つずつ、乗せた。'),
    ['flag', C14A_MARK.put], ['sync'],
    ['sfx', 'sparkle'],
    ...N('水が、ゆれた。パンが、湯気を立てた。\nランプが、またたいて…'),
    ['sfx', 'wind'],
    ...N('風車が、からからと、回り始めた。'),
    ['flash'],
    ['flag', C14A.open], ['sync'],
    ...N('霧が、左右に分かれていく。\n真ん中に、細い道が、一本。'),
    ['bgm', C14A_TRACKS.road],
    ...S(SP, 'ねえ、台のこけが、はがれてる。\n…続きが、書いてあるよ。'),
    ...N('「帰りは、両手にいっぱい、\n持ってお帰り」'),
    ...S(NO, '手ぶらで来て、両手いっぱいで帰る…？\nいったい、どんな所なんだ。'),
    ['unflag', C14A_MARK.put], ['sync'],
    ...N('お土産を、そっと、かかえ直した。'),
    ['actor', 'g1_m', { sprite: C13D_GANG_ART.boss, x: V.x - 2 + 0.5, y: V.y - 1 + 0.5, dir: 'right' }],
    ['actor', 'g1_n', { sprite: C13D_GANG_ART.cat, x: V.x - 3 + 0.5, y: V.y - 1 + 0.5, dir: 'right' }],
    ...S(MU, '先に行ってて！\n荷車の車輪が、一つ、にげたのよ！'),
    ...S(NY, '霧がこわいんじゃ、ないニャ。'),
    ['remove', 'g1_m'], ['remove', 'g1_n'],
    ['look'],
    ['objective', C14A_OBJ.open],
    ['bgm', 'resume'],
  ];
}
// 石の 台（しらべる）
const standTalk = (x) => {
  if (x.flag(C14A.open)) return N('石の台だ。\n「帰りは、両手にいっぱい、持ってお帰り」');
  return N('小さな石の台だ。\n「手ぶらで来ても、いいんだよ」と、ある。');
};

// ───── 谷の 道（石の 道しるべ・四つの うで・石の いす）─────
const MILES = [
  '石の道しるべだ。\n「あと少し。走らなくても、なくならないよ」',
  '石の道しるべだ。\n「くつのどろは、そのままでいいよ」',
  '石の道しるべだ。\n「おなか、すかせておいで」',
  '石の道しるべだ。\n「大きい声で、ただいまって、言ってもいいよ」',
];
const postTalk = () => N('四つの腕の、道しるべだ。\n水・実り・明かり・風の国を、指している。', '真ん中の腕は、下を、指している。\n「ここ」とだけ、書いてある。');
const benchTalk = () => N('石のいすが、四つ、ならんでいる。\n…座るところが、少し、すりへっている。');

// ───── 2 だれも いない 村（入って すぐ）─────
// カメラが 長い 食卓の 上を、西から 東へ、ゆっくり わたる（だれも いない 一呼吸）
const pan = (y, x0, x1, step) => { const out = []; for (let x = x0; x <= x1; x += step) out.push(['look', x, y]); return out; };
function emptyScene() {
  const [A] = TABLES14A;
  return [
    ['bgm', null],
    ...N('霧の向こうに、村があった。'),
    ['wait', 500],
    ...N('煙は、上がっていない。\n犬も、鳴かない。'),
    ...N('なのに、花には、\n水がやってある。'),
    ...S(SP, '…だれか、いますかー！'),
    ['wait', 700],
    ...N('（いますかー…　いますかー…）'),
    ['bgm', C14A_TRACKS.town],
    ['look', A.x0 + 1, A.y + 1],
    ['wait', 600],
    ...pan(A.y + 1, A.x0 + 1, A.x1, 1.5),
    ['wait', 500],
    ...N('長い、長い食卓。\nお皿が、何百枚も、ならんでいる。'),
    ...N('どのお皿も、空っぽで、\nどのお皿も、ぴかぴかだった。'),
    ['look', TP.wet.x + 0.5, TP.big.y + 2],
    ...N('どこかで、音楽が鳴っている。\n…所々、音が、足りない。'),
    ...S(SP, 'おまつりの、前？\n…それとも、あと？'),
    ...S(NO, 'ほこりが、ない。\nだれかが、毎日、ふいているんだ。'),
    ['look'],
    ['flag', C14A_MARK.seen], ['sync'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 3 ひとりの 子（ぬれた お皿を しらべると）─────
function childScene(x) {
  const W = TP.wet, C = TP.child;
  const n = guestsOf(x);
  const child = (mood = '') => [['actor', 'ow', { sprite: `${C14A_ART.child}${mood ? `_${mood}` : ''}`, x: C.x + 0.5, y: C.y + 0.5, dir: 'down', shadow: false }]];
  const half = [
    ['sfx', 'step'],
    ...N('大きなパンを、二つに割った。\nぱりっ。…ほわっと、湯気が上がる。'),
    ...S(OW, '…音がした。'),
    ...S(SP, '音？'),
    ...S(OW, 'パンの、われる音。'),
    ...N(`${OW}は、半分を両手で持って、\n長いこと、見ていた。`),
    ...S(OW, 'これ、食べたら、なくなっちゃうね。'),
    ...S(NO, 'なくなったら、また焼けばいい。'),
    ...N(`${OW}は、一口、食べた。`),
    ['wait', 900],
    ...child('warau'),
    ...face(C14A_ART.child, 'warau'),
    ...N('そして、初めて、笑った。'),
    ['wait', 700],
    ...faceOff(),
    ['bgm', C14A_TRACKS.town],
    ...S(OW, '半分こって、増えるんだ。'),
    ...S(SP, 'ふえる？'),
    ...S(OW, 'さっきまで、一人分だったのに。\n今、二人分。'),
  ];
  const all = [
    ...S(OW, 'だめ。'),
    ...S(OW, 'それじゃ、そっちのお皿が、\n空っぽになっちゃう。'),
    ...N(`${OW}は、お皿を二枚、並べた。\n「はい。ここと、ここ」`),
    ...half,
  ];
  return [
    ['bgm', null],
    ['teleport', TOWN, W.x + 0.5, W.y - 1 + 0.5, 'down'],
    ['look', W.x + 0.5, W.y - 1],
    ...N('一枚だけ、ぬれたお皿。\nふちから、しずくが、ぽたり、と落ちた。'),
    ['wait', 500],
    ...S('？？？', '…それ、まだ、ふいてないよ。'),
    ...child(),
    ['face', 'me', 'up'],
    ...N('振り向くと、小さな子が立っていた。\n大きすぎるエプロン。手には、布が一枚。'),
    ...S('？？？', '…おきゃくさん？'),
    ...child('odoroku'),
    ...face(C14A_ART.child, 'odoroku'),
    ...N('布が、ぱさりと、落ちた。'),
    ...S('？？？', 'ほんとに、来たの？'),
    ...faceOff(),
    ...child(),
    ...S('？？？', 'すわって！　いす、あるよ。\nあっちにも、ある。いっぱい、ある！'),
    ...S(SP, 'わたし、スピカ。\nあなたは？'),
    ...S(OW, `${OW}。お皿の、番。`),
    ...S(NO, 'お皿の番…。\n一人で、これを全部、ふいたのか。'),
    ...S(OW, 'うん。四百と、十二枚。\n毎日、あらうの。よごれて、ないけど。'),
    ...S(NO, 'よごれてないのに？'),
    ...S(OW, 'だって、今日、来るかもしれないでしょ。'),
    ['wait', 900],
    ...S(OW, '待ってて。今、ごちそう…'),
    ...N(`${OW}は、大きななべの、ふたを開けた。\n…中を見て、そっと、閉めた。`),
    ...S(OW, '…まだ、できてない。'),
    ...N('となりのなべも、開けた。\n…閉めた。'),
    ...S(OW, 'こっちも、まだ。'),
    ['wait', 600],
    ...N('荷物から、大きなパンを出した。\nハーベスタの、あのパンだ。'),
    ['choice', 'パンを、どうする？', ['半分こにする', '全部、あげる'], [half, all]],
    ...S(NO, `なあ、${OW}。\n大倉に、食べ物は、ないのか？`),
    ...S(OW, 'あったよ。\nみんなが来る日の分。'),
    ...S(OW, 'でもね、毎晩、少しずつ、いなくなるの。\n笛が鳴ると、歩いていっちゃう。'),
    ...S(NO, '歩いて…？　何がだ。'),
    ...S(OW, 'かぼちゃ。'),
    ['wait', 500],
    ...S(OW, 'ころころ、って。'),
    ...S(SP, '見に行こう！\nわたしたちが、つれて帰ってくる！'),
    ...child('sabishii'),
    ...S(OW, '…もどって、くる？'),
    ['choice', `${OW}が、じっと、こちらを見ている。`, ['必ず、もどってくる', 'うなずく'], [
      N('「必ず、もどってくる」\nはっきりと、そう言った。'),
      N('{name}は、大きく、うなずいた。'),
    ]],
    ...N(`${OW}は、だまって、お皿を取った。\nそして、${kanjiNum(n)}枚、丁寧に、ふき始めた。`),
    ['flag', C14A.child], ['sync'],
    ['remove', 'ow'],
    ['look'],
    ['objective', C14A_OBJ.child],
    ['bgm', 'resume'],
  ];
}

// ───── 4 空っぽの 大倉（台・とびら・木箱）─────
const ITEM_FOUND = [
  ['ほこりの中に、木のお皿が一枚。\n食卓のお皿と、同じ形だ。'],
  ['かべの穴の奥に、チーズのかけら。\nかちかちだ。…でも、いいにおいがする。'],
  ['たなのすみに、ふた付きのおわんがあった。\n中は、すっかり、かわいている。', 'ふたに、丸い、小さな字。\n「笛の人の分。必ず、残しておくこと」'],
];
const STAND_WORD = ['「一人に、一皿」', '「ネズミの分」', '「笛の人の分」'];
const STAND_PUT = [
  ['木のお皿を、台に置いた。\n…ことん。'],
  ['チーズのかけらを、台に置いた。', 'かべの奥で、だれかが、\n「ちゅっ」と、息をのんだ。'],
  ['ふた付きのおわんを、台に置いた。'],
];
const itemSteps = (i) => (x) => {
  const K = C14A_KEY[i];
  if (x.flag(K.has)) return [];
  return [...N(...ITEM_FOUND[i]), ['flag', K.has], ['sync'], ['sfx', 'item'], ...N(`${K.item}を、手に入れた！`)];
};
const standSteps = (i) => (x) => {
  const K = C14A_KEY[i];
  if (x.flag(K.on)) return N(`石の台だ。${STAND_WORD[i]}\n${K.item}が、ちょこんと、乗っている。`);
  if (!x.flag(K.has)) return N(`石の台だ。字が、ほってある。\n${STAND_WORD[i]}`, '…上には、何も乗っていない。');
  return [
    ...N(`石の台だ。字が、ほってある。\n${STAND_WORD[i]}`),
    ...N(...STAND_PUT[i]),
    ['flag', K.on], ['sync'], ['sfx', 'door'],
    ...N('ゴゴゴ…。\nとびらが、ゆっくりと、開いた！'),
  ];
};
const storeGateTalk = () => N('重いとびらだ。取っ手が、ない。\n…どこかに、台があるらしい。');
const BOX_TALK = [
  '空っぽの木箱だ。「りんご」と書いてある。\nにおいだけ、残っている。',
  '「じゃがいも」の木箱。空っぽだ。\n床に、転がったあとが、ずうっと続いている。',
  '木箱の中に、木箱。その中に、木箱。\n…全部、空っぽだ。',
  '「お土産・持ち帰り用」の木箱。\nひもまで、かけてある。…空っぽだ。',
  '木箱のふたに、小さな歯形が三つ。\n…おいしくは、なかったらしい。',
];
const atticTalk = () => N('小さな窓だ。\n下に、長い食卓が見える。…小さな人影も。');

// ───── 4 中ボス（笛に つられた 大ネズミ）─────
// ネズミの 行列: ねむった まま、食べ物を 頭に のせて、足元を 通って いく（一番 うしろの 小さいのだけ、立ち止まる）
const PARADE = ['apple', 'carrot', 'bread', 'fish', 'cheese'];
const PARADE_Y = 11.7;
const mouseIn = () => PARADE.map((k, i) => ['actor', `mz${i}`, { sprite: `c14ax_mz_${k}`, x: 10.6 - i * 1.2, y: PARADE_Y, dir: 'right' }]);
const mouseGo = () => {
  const out = [], T0 = STORE_POS14A[1].scene.x + 0.5; // 足元
  PARADE.forEach((k, i) => {
    const last = i === PARADE.length - 1;
    out.push(['move', `mz${i}`, last ? [[T0 + 0.6, PARADE_Y]] : [[26.4, PARADE_Y], [26.4, 3.4]], { speed: 3.4, nowait: true }]);
  });
  return out;
};
function ratScene(first) {
  const B = STORE_POS14A[1].boss;
  return [
    ['bgm', null],
    ['look', B.x - 1, B.y],
    ...(first ? [
      ['look', STORE_POS14A[1].scene.x + 0.5, B.y + 0.5],
      ...mouseIn(),
      ...mouseGo(),
      ['wait', 900],
      ...N('ちゅう。ちゅう。ちゅうちゅう。\nネズミの行列が、足元を通っていく。'),
      ...N('みんな、前を向いて、同じ足で。\n…ねむったまま、歩いている。'),
      // 一番 うしろの 小さいの
      ['move', 'mz4', [[STORE_POS14A[1].scene.x + 1.1, PARADE_Y]], { speed: 3.4 }],
      ['face', 'mz4', 'down'],
      ['wait', 600],
      ...N('一番後ろの、小さいのが、立ち止まった。'),
      ...S('子ネズミ', '…むにゃ。どうぞ。'),
      ...N('寝言だった。'),
      ['move', 'mz4', [[26.4, PARADE_Y], [26.4, 3.4]], { speed: 6, nowait: true }],
      ['wait', 900],
      ['look', B.x - 1, B.y],
      ...PARADE.map((_, i) => ['remove', `mz${i}`]),
      ...S('？？？', 'おう、どこの、どいつだ。\nここは、おれさまの、なわばりでい！'),
      ...S(NO, '食べ物を、どこへ運んでいる？'),
      ...S(GB, '運んでる？　ちがわあ。\n足が、勝手に、歩くんでい！'),
      ...S(GB, '笛が鳴ると、腹が鳴る。\n腹が鳴ると、足が動く。…困ってんだ！'),
      ['sfx', 'horn'],
      ...N(`上の方から、笛の音。\n${GB}の目が、ぐるぐると、回り出した。`),
      ...S(GB, 'ほら、来た…。\nどいてくれ、って言ってんだろ…ちゅーっ！'),
    ] : [
      ...S(GB, 'まだ、いたのか…。\n足が、足が、止まらねえ…ちゅーっ！'),
    ]),
    ...showMon(C14A_BOSS_MON.rat),
    ['battle', C14A_BATTLE.rat],
    ['showMon', null],
    ['bgm', null],
    ...S(GB, '…止まった。足が、止まった！\n立ってるだけで、うれしいもんだな。'),
    ...S(GB, '…おい。向こうの台に、\nチーズを置いたのは、おめえさんか。'),
    ...S(GB, '「ネズミの分」…。\n昔は、ちゃんと、置いてあったんだ。'),
    ...N(`${GB}は、ひげを、ごしごし、こすった。`),
    ...S(GB, 'な、泣いてねえよ。\nかちかちのチーズが、目に、しみただけだ。'),
    ...S(GB, 'かじった分は、働いて返す。\nこう見えて、きれい好きでい。'),
    ...S(GB, '笛の主は、屋根裏だ。\n曲が変わると、やることも変わる。気をつけな！'),
    ['flag', C14A.rat], ['sync'],
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 5 笛ふき（屋根うら）─────
// 笛に ついて いく 食べ物（かぼちゃ 3つ・いも 7つ）。ころがって 出て きて、笛ふきの うしろで 列に なる
const ROLL = ['pumpkin', 'pumpkin', 'pumpkin', ...Array(7).fill('potato')].map((k, i) => ({ id: `rl${i}`, k, to: [9.3 + i * 0.95 + (i > 2 ? 0.2 : 0), 5.4 + (i % 2) * 0.25] }));
const rollAt = (list = ROLL) => list.map((r) => ['actor', r.id, { sprite: `c14ax_${r.k}_roll`, x: r.to[0], y: r.to[1], dir: 'left' }]);
const rollOut = () => ROLL.map((r) => ['remove', r.id]);
const rollIn = () => ROLL.flatMap((r, i) => [
  ['actor', r.id, { sprite: `c14ax_${r.k}_roll`, x: Math.min(26, 21.5 + i * 1.15), y: 6.9 + Math.max(0, i - 4) * 0.9, dir: 'left' }],
  ['move', r.id, [...(i > 4 ? [[26, 6.9]] : []), [6.4, 6.9], [6, 6.2], [6.4, 5.5], r.to], { speed: 5.2, keepDir: true, nowait: true }],
]);
// 笛が 変わると、向きを 変えて 階段の 方へ 帰って いく（うしろの 物から）
const rollHome = () => [...ROLL].reverse().map((r, i) => ['move', r.id, [[r.to[0] - 0.5, 6.8], [6 - i * 0.2, 7], [2 + (i % 5) * 0.8, 10.8 - Math.floor(i / 5) * 0.7]], { speed: 4.4, keepDir: true, nowait: true }]);
function piperScene(first) {
  const B = STORE_POS14A[2].boss;
  return [
    ['bgm', null],
    ['night', true],
    ['look', B.x + 0.5, B.y + 2],
    ...(first ? [
      ...N('いつのまにか、日が暮れていた。'),
      ...N('月明かりの窓の前で、\nだれかが、笛をふいている。'),
      ...rollIn(),
      ['sfx', 'step'],
      ['wait', 1100],
      ...N('その後ろを、かぼちゃが三つ。いもが七つ。\nころころ、ころころと、ついていく。'),
      ['wait', 500],
      ...S(SP, '…ほんとに、歩いてる。'),
      ...S(FF, 'しっ。今、いいところなんだ。'),
      ...S(NO, '食べ物を、返してもらおう。'),
      ...S(FF, '返す？　これは、わたしのお代だよ。'),
      ...S(FF, '昔、この村の祭りで、笛をふいた。\n朝から晩まで、ふきっぱなしだ。'),
      ...S(FF, '約束のお代は、スープを一ぱい。\n…一ぱいも、もらっていない。'),
      ...S(SP, 'スープ、一ぱい…。'),
      ...S(FF, 'わたしの番が来た時、なべは、空だった。\nだから毎晩、取りに来るのさ。'),
      ...S(NO, '一ぱいにしては、\nずいぶん、持っていったな。'),
      ...S(FF, '利息だよ。'),
      ...S(FF, 'さあ、おどっておくれ。\n足が、すりへるまで！'),
    ] : [
      ...rollAt(),
      ...S(FF, 'まだ、足が残っていたのか。\nでは、もう一曲！'),
    ]),
    ['bgm', C14A_TRACKS.piper],
    ...showMon(C14A_BOSS_MON.piper),
    ...rollOut(),
    ['battle', C14A_BATTLE.piper],
    ['showMon', null],
    ['bgm', null],
    ...rollAt(),
    ...S(FF, '…きみたち、耳がいいね。\n一曲も、聞きのがさなかった。'),
    ...S(SP, `ねえ。あなたが持っていったの、\n${OW}が、とっておいた分だよ。`),
    ...S(FF, '…だれだって？'),
    ...S(SP, '毎日、お皿をあらってる子。\n今日、だれか来るかもしれないから、って。'),
    ...N('笛吹きは、しばらく、だまっていた。'),
    ...S(FF, '窓の下の、小さな明かり…。\nあれは、霧の見まちがいだと、思っていたよ。'),
    ...S(NO, 'それから、これを。\nとびらの前の台で、見つけた。'),
    ...N('ふた付きの、古いおわん。\n笛吹きは、ふたの字を、指でなぞった。'),
    ...N('「笛の人の分。必ず、残しておくこと」'),
    ['wait', 1100],
    ...S(FF, '…残して、あったのか。'),
    ...S(FF, 'わたしは、五十年も、\n聞きもしないで、おこっていたのか。'),
    ...S(SP, '今から、スープ、作るよ。\n一緒に、食べよう？'),
    ...S(FF, 'いや。あの子が、先だ。\nわたしは、順番を待つよ。…慣れている。'),
    ...S(FF, 'その代わり、一曲、置いていこう。\nあの日、終わりまで、ふけなかった曲だ。'),
    ['bgm', C14A_TRACKS.flute],
    ['wait', 1600],
    ...N('水が流れるような音。麦がゆれるような音。\n明かりがともるような音。風が渡る音。'),
    ...rollHome(),
    ...N('かぼちゃが、くるりと、向きを変えた。\nころころ、ころころ。'),
    ...N('いもも、りんごも、チーズも。\nみんな、大倉へ、帰っていく。'),
    ['fade', 'out'],
    ...rollOut(),
    ['teleport', TOWN, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'],
    ['followSeats', FAMILY_SEATS],
    ['night', true],
    ['hideNpc', 'c14a_owan'],
    ...seated('sabishii'),
    ['look', TP.seat.x + 0.5, TP.seat.y + 0.5],
    ['fade', 'in'],
    ...seated('odoroku'),
    ...N(`食卓のそばで、${OW}が、顔を上げた。\nお皿を、一枚、持ったまま。`),
    ...S(OW, '…その歌、知ってる。'),
    ...S(OW, 'みんなが、いた日の歌。'),
    ...face(C14A_ART.child, 'sabishii'),
    ...N('ふいたばかりのお皿に、\nぽつん、と、しずくが落ちた。'),
    ...S(OW, '…あれ。ふいたのに。'),
    ['wait', 1100],
    ...faceOff(),
    ['flag', C14A.piper], ['sync'],
    ...feastSteps(),
  ];
}

// 夜の 食卓の、子の 席（役者。足もとの 影は かかない）
const seated = (mood = '') => [['actor', 'ow2', { sprite: `${C14A_ART.child}${mood ? `_${mood}` : ''}`, x: TP.seat.x + 0.5, y: TP.seat.y + 0.6, dir: 'down', shadow: false }]];

// ついて くる 仲間の 席（食卓の 南がわ。1人で 遊んで いる 時も、みんなで 囲む。まん中は 家族）
const FAMILY_SEATS = [[18.5, 21.5, 'up'], [24.5, 21.5, 'up'], [17.2, 21.5, 'up'], [25.8, 21.5, 'up'], [16, 21.5, 'up'], [27, 21.5, 'up']];

// ───── 6 夜の 食卓（とちゅうで 切れても、食卓の 前の マスで つづきから）─────
function feastSteps() {
  const C = TP.seat, B = TP.big;
  // 食卓の 北がわに ならぶ（まん中が 子の 席。顔が 見える ように みんな 南を 向く）
  const G = [['ff_r', C14A_ART.rat, 17.4, 19.6, 'down'], ['ff_k', C13D_GANG_ART.mate, 19, 19.6, 'down'], ['ff_m', C13D_GANG_ART.boss, 24, 19.6, 'down'], ['ff_n', C13D_GANG_ART.cat, 25.5, 19.6, 'down']];
  return [
    ['fade', 'out'],
    ['teleport', TOWN, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'], // とちゅうで 切れて、つづきから の 時も 席へ
    ['followSeats', FAMILY_SEATS],
    ['night', true],
    ...['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman', 'c14a_owan'].map((id) => ['hideNpc', id]),
    ...seated(),
    ...G.map(([id, sprite, x, y, dir]) => ['actor', id, { sprite, x, y, dir }]),
    ['look', C.x + 0.5, C.y + 0.5],
    ['bgm', C14A_TRACKS.share],
    ['fade', 'in'],
    ...N('その夜。村の煙突から、\n煙が一本、上がった。'),
    ...S(KO, 'できたぜ！　コージ特せい、\n何でも入れちゃったスープ！'),
    ...N('ランプに、火をともした。\n水をくんで、パンを割って、風車を立てた。'),
    ...S(NY, 'この魚は、半分こニャ。\n…しっぽの方で、いいニャ。'),
    ...S(MU, 'ニャンジが、分けた…！？\nちょっと、熱でもあるんじゃないの！'),
    ...S(GB, 'おかわりは、順番でい！\n割りこんだ奴は、しっぽをふむぜ！'),
    ...N(`食卓のすみに、ふた付きのおわんが一つ。\n${OW}が、スープをついで、そっと、置いた。`),
    ...S(OW, '…「笛の人の分」。'),
    ...N(`${OW}が、小さな声で、歌い出した。`),
    ...S(OW, '♪　水を一口\n♪　パンを半分こ'),
    ...S(SP, '…続きは？'),
    ...S(OW, '続きは、ね。\nみんなで、歌うの。だから、まだ。'),
    ...N('食べて、笑って、また食べて。\nやがて、みんなのお皿が、空になった。'),
    ...S(OW, '見て！'),
    ...seated('warau'),
    ...S(OW, 'よごれた！'),
    ['wait', 700],
    ...face(C14A_ART.child, 'warau'),
    ...S(OW, 'こんなに、よごれた！'),
    ...N(`${OW}は、よごれたお皿を、\n宝物みたいに、一枚ずつ、数えた。`),
    ...faceOff(),
    ...S(SP, 'あらうの、手伝うよ。'),
    ...S(OW, '…ねえ。あしたも、いる？'),
    ...S(SP, 'いるよ。明日の朝も、ここにいる。'),
    ...S(OW, 'そっか。'),
    ...S(OW, 'じゃあ、今日は、\nあらわないで、ねようかな。'),
    ['wait', 1200],
    ...N('その夜、お皿は、初めて、\nよごれたまま、ねむった。'),
    // 夜の 声
    ['fade', 'out'],
    ['bgm', null],
    ...G.map(([id]) => ['remove', id]),
    ['remove', 'ow2'],
    ['actor', 'apron', { sprite: 'c14ax_apron', x: C.x + 0.5, y: C.y + 0.6, dir: 'down' }],
    ['wait', 900],
    ['fade', 'in'],
    ...N('夜更け。\n風車が、ぴたりと、止まった。'),
    ...N('「…ほしい…」'),
    ['wait', 700],
    ...S(NO, '今の声…。\n塔の上で聞いた、影の声だ！'),
    ...N('「まだ…足りない…」\n谷の、おくからだ。'),
    ['look', C.x + 0.5, C.y + 0.5],
    ...S(SP, `…${OW}が、いない。`),
    ...N('いすの上に、大きすぎるエプロンが、\nきちんと、たたんで、置いてあった。'),
    ['wait', 700],
    ['sfx', 'wind'],
    ['actor', 'mist', { sprite: 'c14ax_mist', x: B.x + 1, y: B.y + 1.5, dir: 'down', shadow: false }],
    ['look', B.x + 1, B.y + 1],
    ...N('食卓の、向こう。大きな円い台の、上にだけ、\n霧が、うずをまいている。'),
    ...N('ランプで照らすと、台のふちに、\n字が、ならんでいた。'),
    ...N('「わけあう日」。その下に、日付。\n毎年、毎年、一つずつ、ほり足してある。'),
    ...N('最後の一つは、五十年前。\nその先は、つるつるの、石のままだった。'),
    ...S(NO, '五十年前…。\nこの台の上には、何があったんだ。'),
    ...S(SP, 'あの日に、何があったか、分かれば…\nきっと、迎えに行ける。'),
    ['sfx', 'sparkle'],
    ...N('荷物の中で、時の砂時計が、\nさらさらと、鳴り始めた。'),
    ['flag', C14A.act1], ['sync'],
    ['remove', 'apron'], ['remove', 'mist'],
    ['look'],
    ['bgm', C14A_TRACKS.title],
    ['chapter', C14A_TITLE.end, 'クリア！'],
    ['night', false],
    ...['c14a_musa', 'c14a_koji', 'qv_a6_host', 'c14a_ratman', 'c14a_owan'].map((id) => ['hideNpc', id, false]),
    ['followSeats'],
    ['objective', C14A_OBJ.act1],
    ['bgm', 'resume'],
  ];
}

// ───── 村の 人 ─────
const owanTalk = (x) => {
  if (x.flag(C14A.piper)) return S(OW, '早く、早く。\nスープが、冷めちゃうよ。');
  if (x.flag(C14A.rat)) return S(OW, `${GB}がね、お皿を運んでくれるの。\n三枚、かじったけど。`, '四枚目は、がまん、したって。');
  if (x.night) return S(OW, 'このランプ、消えないんだね。', '前はね、夜になると、\nお皿を、数えてたの。…こわくないように。');
  return S(OW, '全部で、四百と、十二枚。\n…あ。', 'きみの分は、もう、出してある。\n一番、よく見える所。');
};
const ratTalk = (x) => S(GB, x.flag(C14A.act1) ? 'あの子が、いねえんだ。\n…皿は、おれさまが、守っとくからよ。' : 'パンくずは、おれさまの仕事でい！\n…一つぶだけ、給料な。', ...(x.flag(C14A.act1) ? ['見つけたら、言っといてくれ。\n「まだ一枚も、わってねえぞ」ってな。'] : []));
const musaTalk = (x) => [
  ...S(MU, x.flag(C14A.act1) ? 'あの子、毛布も持たずに、出てったのよ。\n…早く、見つけなさいよね！' : 'いらっしゃい！　ポケット屋よ！\n荷車いっぱい、運んできてあげたわ！'),
  ['shop', 'c14a_stall'],
];
const kojiTalk = (x) => S(KO, x.flag(C14A.act1) ? 'なべに、スープを残してあるんだ。\n一人分。…いつ、もどってきても、いいように。' : 'あの子、おれたちを見るなり、\n「座って！」だってさ。', ...(x.flag(C14A.act1) ? [] : ['…泥棒に来た時は、\n一度も、言われたこと、なかったぜ。']));

// ───── 長い 食卓（席の かたまりごとに ちがう 文。番号は maps/c14a-rows.js の seatIndex14a）─────
const TABLE_TALK = [
  '一番はしの席に、札がある。\n「おそくなった人の席。走らなくて、いいよ」',
  'お皿だ。すみから、すみまで、ぴかぴか。\n自分の顔が、うつった。',
  '小さなお皿だ。\nふちに、うさぎの絵が、かいてある。',
  '大きなお皿だ。裏に、\n「おかわり用」と、書いてある。',
  'お皿の下に、折った紙がある。\n「ここは日かげ。暑がりの人に、ゆずってね」',
  'ふちの欠けたお皿だ。欠けた所を、\n指を切らないように、丸く、けずってある。',
  'はし・フォーク・スプーン・大きなさじ。\n四つの国の道具が、全部、ならんでいる。',
  'ナプキンが、折ってある。\n…よく見ると、カモメの形だ。',
  'お皿が、三枚、重ねてある。\n「食いしん坊さんの席」だそうだ。',
  'お皿を、数えてみた。\n…百まで数えて、あきらめた。',
  'いすの足に、小さな木切れが、かませてある。\n座っても、がたがた、しない。',
  '赤ちゃん用の、背の高いいすだ。\n両どなりが、大人の席に、なっている。',
  '塩のびんと、さとうのびん。まちがえないように、\nさとうの方に、アリの絵が、かいてある。',
  '花びんに、花が一本。\n今朝、つんだばかりのようだ。',
  'お皿の裏に、名前がほってある。「ナミ」。\n…だれの、お皿だろう。',
  'われたお皿を、金色の線で、\nつないである。大事に、直したんだ。',
  '空っぽの席に向かって、「いただきます」。\n…ちょっと、はずかしい。',
  '食卓の下に、小さなくつが、片方だけ。\nそろえて、置いてある。',
];
export const TABLE_TALK_14A = TABLE_TALK;
const tableTalk = (i) => (x) => {
  if (x.flag(C14A.act1) && i >= 9 && i !== 13) return N('よごれたお皿が、重ねてある。\n…あらうのは、あの子が、帰ってきてから。');
  if (x.night && i % 3 === 1) return N('お皿の一枚、一枚に、\n小さな月が、うつっている。');
  return N(TABLE_TALK[i]);
};
const wetTalk = (x) => {
  if (!x.flag(C14A.open)) return [];
  if (!x.flag(C14A.child)) return childScene(x);
  // 第1幕の あと: よごれた お皿の 中で、これだけ あらって ある（わけは 書かない。第2幕の さいごに つながる）
  return N(x.flag(C14A.act1) ? 'よごれたお皿の中に、一枚だけ。\nあらったお皿がある。…まだ、ぬれている。' : '…もう、すっかり、かわいている。\nちゃんと、ふいたんだ。');
};
// 食卓の ランプ（ここだけ、よく 見ると 気づける）
const lampTalk = (x) => {
  if (!x.flag(C14A.child)) return tableTalk(9)(x);
  if (x.flag(C14A.act1)) return N('消えないランプだ。\nだれもいない席を、照らしている。');
  return N('消えないランプだ。明かりで、みんなの影が、\n食卓の上に、長く、伸びている。', `…あれ？\n影が、一つ、足りない。`);
};
const bowlTalk = (x) => (!x.flag(C14A.act1) ? tableTalk(11)(x) : N('ふた付きのおわんだ。…空っぽ。\nきれいに、飲んである。', 'ふたの裏に、新しい字。\n「ごちそうさま。あんなに、うまいとは」'));
const apronTalk = () => N('大きすぎるエプロンが、きちんと、たたんである。', 'ポケットに、パンが半分。小さな紙に、\n「明日の分」と、書いてある。');
const bigTalk = (x) => {
  if (x.flag(C14A.act1)) return N('「わけあう日」。毎年の日付が、\n五十年前で、止まっている。');
  return N('大きな、円い台だ。\n家が一けん、乗りそうなほど、広い。', '何か、とても大きな物が、\n乗っていたあとがある。');
};
const deepTalk = (x) => N('谷のおくだ。\n白い霧で、一歩先も、見えない。', ...(x.flag(C14A.act1) ? ['…耳をすますと、\nだれかの息のような、風の音がする。'] : []));

// ───── 村の 物（1つずつ 短い 文）─────
const T1 = (...l) => () => N(...l);
const THINGS = {
  sign: T1('「ナカツ村。どこから来ても、真ん中」\nそう書いてある。'),
  well: T1('井戸だ。つなの、低い所だけが、\nすりへっている。…小さな人が、使うらしい。'),
  letters: T1('箱に、手紙がぎっしり。切手が、ない。\n宛名は、どれも「みんなへ」。', '「今年も、待ってます。スープは、\n熱いのとぬるいの、どっちがいい？」'),
  // なべの 家
  stove: T1('かまどだ。灰は、きれいにならしてある。\nまきも、組んである。あとは、火だけ。'),
  pots: T1('人が入れそうな、大なべだ。\n横に、はしごが、かけてある。', '「味見は、一人三回まで」\nその下に、小さく「四回目は、見ないふり」'),
  jars: T1('びんが、ならんでいる。\n「しお」「さとう」「泣くやつ（玉ねぎ）」'),
  // 子どもの 家
  kidbed: T1('小さなベッドが、二つ。\n…まくらは、五つある。'),
  height: T1('柱に、背比べのしるし。\n四つの国の子の名前が、まざっている。', '一番下のしるしだけ、名前がない。\n毎年、同じ高さに、一本ずつ。'),
  toys: T1('おもちゃ箱だ。ふたに、\n「使ったら、次の子へ」と、書いてある。'),
  blocks: T1('積み木の塔が、作りかけだ。\n…一つ、そっと、乗せてみた。乗った！'),
  // 本の 家
  book: T1('「おきゃくさん帳」だ。\n「スープが、おいしかった」', '「スープが、とてもおいしかった」\n「おかわりした」…全部、同じ人の字だ。'),
  desk: T1('インクのつぼだ。\n…インクは、かわいていない。'),
  calendar: T1('かべのこよみだ。\n一日だけ、赤い丸がついている。', 'その日から先は、\n一枚も、めくられていない。'),
  picture: T1('子どものかいた絵だ。\n大きなお皿に、みんなが、手を伸ばしている。'),
  shelf: T1('たなに、石ころがならんでいる。\n「もらった石」「もらった石」「拾った石」'),
  // 旅の 人の 家
  umbrella: T1('かさ立てに、かさが四本。\n青・金・白・緑。…雨の日の、忘れ物。'),
  // 洗い場の 家
  basin: T1('洗いおけに、新しい水。\nあわが一つ、ふくらんで、消えた。'),
  stool: T1('小さな、ふみ台だ。真ん中が、\n足の形に、へこんでいる。'),
  flower: T1('花壇だ。水を、やったばかり。', '小さな札が、立っている。\n「ポチ」「タマ」「長いの」…花の、名前らしい。'),
  stack: T1('洗ったお皿が、山になっている。\nちょっと、さわると…ぐらっ。'),
  window: T1('家の中が、見える。\nカーテンは、真っ白。…だれも、いない。'),
  cupboard: T1('お皿のたなだ。一枚分ずつ、場所が決まっていて、\n「うさぎ」「大きいの」と、名札がある。'),
  cloth: T1('ふきんが、ずらりと、ほしてある。\nはしの一枚が、まだ、しめっている。'),
  soap: T1('石けんが、豆つぶくらいに、小さい。\n…大事に、使っているらしい。'),
  // 布の 家
  apron: T1('エプロンが、大きい順に、かかっている。\n一番小さい、くぎだけ、空いている。'),
  loom: T1('織りかけの、布だ。\n四つの色の糸が、代わりばんこに、通してある。'),
  mirror: (x) => N(`鏡だ。${x.name}が、うつっている。\n…旅に出る前より、いい顔だ。`),
  // どの 家にも
  door: T1('戸に、かぎがない。\n…かぎ穴も、ない。初めから、ないらしい。'),
};
export const THINGS_14A = Object.keys(THINGS);
const bellTalk = () => [
  ...N('小さなかねだ。\n「ごはんだよ、のかね」と、書いてある。'),
  ['choice', '鳴らしてみる？', ['鳴らす', 'やめておく'], [
    [['sfx', 'bond'], ...N('カーン…。'), ['wait', 700], ...N('食卓のお皿が、一枚、\nかたん、と、うれしそうに鳴った。')],
    [],
  ]],
];
// 旅の 人の 家の ベッド（お代は いらない。はじめての 朝は、ひとこと）
const bedTalk = (x) => {
  const after = ['call', async (run) => {
    const f = run.owner.char.flags;
    const st = f[C14A.act1] ? N('…だれも、ふとんを、\nかけ直しては、くれなかった。')
      : f[C14A.child] ? N('まくら元に、水が一ぱい。\n「のど、かわくから」と、丸い字の紙。')
        : N('ふとんが、肩まで、かけ直してある。', 'だれが…かけてくれたんだろう？');
    await run.runSteps(st);
  }];
  const sleep = (until) => [['inn', 0, null, until], after];
  return [
    ...N('ふかふかの、ベッドだ。お日様のにおい。', '「旅の人へ。ねむければ、どうぞ。\nお代は、いりません」'),
    x.helper ? ['choice', '休んでいく？', ['休む', 'やめておく'], [[['inn', 0, null], after], []]]
      : ['choice', '休んでいく？', ['朝まで休む', '夜まで休む', 'やめておく'], [sleep('morning'), sleep('night'), []]],
  ];
};
const storeDoorTalk = () => N('大きな倉だ。戸が、閉まっている。\n「食べ物は、みんなの物」と、書いてある。');

// 王（水の 都の ミズハ王。前の 幕の 台本を つつむ）
function capitalKing(open, old) {
  return (x) => {
    if (!open || !x.flag(C14A_NEED)) return old ? old(x) : [];
    if (!x.flag(C14A.start)) return S(KW, '谷の霧が、動いたそうじゃ！\n湖の南の岸へ、急ごう。わしも、すぐに行く。');
    if (x.flag(C14A.act1)) return S(KW, '五十年前の、わけあう日…。\nわしも、その言葉、どこかで聞いたはずじゃ。');
    if (x.flag(C14A.open)) return S(KW, '霧の向こうに、村があったとな！\n…年寄りたちは、なぜ、だまっておったのじゃ。');
    return S(KW, 'みなもとの水は、山の上の湖じゃ。\n水くみ番のイズミに、会ってくれ。');
  };
}

// ───── だいほん ─────
//   open … 幕が 開いて いるか（PART4_C14A_OPEN）。false の 間は 第2章を クリアしても 始まらない
//   SCRIPTS0 … つつむ 前の 台本（水の 都の 王・おみやげの 国の 人）
export function c14aScripts(title, open, SCRIPTS0 = {}) {
  const out = {
    c12c_king: capitalKing(open, SCRIPTS0.c12c_king),
    ...giftScripts(open, SCRIPTS0, objStep),
    // 湖の 南の 岸
    c14a_start_event: (x) => (open && x.flag(C14A_NEED) && !x.flag(C14A.start) ? startScene(title) : []),
    c14a_fog_event: (x) => (open && x.flag(C14A.start) && !x.flag(C14A.open) && C14A_GIFTS.every((f) => x.flag(f)) ? fogScene() : []),
    c14a_stand: standTalk,
    // 谷の 道
    ...Object.fromEntries(MILES.map((t, i) => [`c14a_mile${i + 1}`, T1(t)])),
    c14a_post: postTalk,
    c14a_bench: benchTalk,
    // 村
    c14a_town_event: (x) => (x.flag(C14A.open) && !x.flag(C14A_MARK.seen) && !x.flag(C14A.child) ? emptyScene() : []),
    c14a_wet: wetTalk,
    c14a_owan: owanTalk,
    c14a_ratman: ratTalk,
    c14a_musa: musaTalk,
    c14a_koji: kojiTalk,
    ...Object.fromEntries(TABLE_TALK.map((_, i) => [`c14a_table${i + 1}`, tableTalk(i)])),
    c14a_lampseat: lampTalk,
    c14a_bowl: bowlTalk,
    c14a_apronseat: apronTalk,
    c14a_big: bigTalk,
    c14a_deep: deepTalk,
    c14a_bell: bellTalk,
    c14a_bed: bedTalk,
    ...Object.fromEntries(Object.entries(THINGS).map(([k, f]) => [`c14a_x_${k}`, f])),
    c14a_store_door: storeDoorTalk,
    // 大倉
    ...Object.fromEntries([0, 1, 2].flatMap((i) => [[`c14a_item${i + 1}`, itemSteps(i)], [`c14a_put${i + 1}`, standSteps(i)]])),
    c14a_gate: storeGateTalk,
    c14a_sack_look: T1('麦の袋だ。ぺちゃんこ。\n…中に、一つぶだけ、残っていた。'),
    c14a_barrel_look: T1('空っぽのたるだ。\n「おーい」と言うと、「おーい」と返ってきた。'),
    c14a_hole: T1('かべに、ネズミの穴だ。\n上に小さく「出入り口」と、書いてある。'),
    ...Object.fromEntries(BOX_TALK.map((t, i) => [`c14a_box${i + 1}`, T1(t)])),
    c14a_attic: atticTalk,
    c14a_rat_event: (x) => (x.flag(C14A.child) && !x.flag(C14A.rat) ? ratScene(!seenTalk(x, 'rat')) : []),
    c14a_piper_event: (x) => (x.flag(C14A.rat) && !x.flag(C14A.piper) ? piperScene(!seenTalk(x, 'piper')) : []),
    c14a_feast_event: (x) => (x.flag(C14A.piper) && !x.flag(C14A.act1) ? feastSteps() : []),
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const [id, key] of [['c14a_rat_event', 'rat'], ['c14a_piper_event', 'piper']]) {
    const f = out[id];
    out[id] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
export const C14A_BOX_COUNT = BOX_TALK.length;
const SEEN_KEY = { rat: '__c14aRatSeen', piper: '__c14aPiperSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// パーティー全員で 見る イベント（大倉の 台も みんなで … とびらは リーダーの フラグ）
export const CH14A_STORY_SCRIPTS = ['c14a_start_event', 'c14a_fog_event', 'c14a_town_event', 'c14a_wet', 'c14a_rat_event', 'c14a_piper_event', 'c14a_feast_event',
  ...[1, 2, 3].flatMap((i) => [`c14a_item${i}`, `c14a_put${i}`])];

// ───── 目標の 行き先（quest-targets.js。data/story-c14.js が まぜる）─────
const at = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const V = LAKE_POS13D.view;
const [ST1, ST2, ST3] = STORE_POS14A;
const [M1, M2, M3] = [C14A_MAP.store1, C14A_MAP.store2, C14A_MAP.store3];
const keyAt = (map, P, i) => [at(map, P.item, C14A_KEY[i].has), at(map, P.stand, C14A_KEY[i].on)];
export const CH14A_OBJECTIVE_TARGETS = {
  [C14A_OBJ.go]: [at(C14A_LAKE, V)],
  ...GIFT_TARGETS,
  [C14A_OBJ.gifts]: [at(C14A_LAKE, V)],
  [C14A_OBJ.open]: [at(C14A_LAKE, LAKE_POS14A.out[0]), at(C14A_MAP.road, ROAD_POS14A.south[0]), at(TOWN, { x: TP.first.x + 2, y: TP.first.y })],
  [C14A_OBJ.look]: [at(C14A_LAKE, LAKE_POS14A.out[0]), at(C14A_MAP.road, ROAD_POS14A.south[0]), at(TOWN, TP.wet)],
  [C14A_OBJ.child]: [at(C14A_LAKE, LAKE_POS14A.out[0]), at(C14A_MAP.road, ROAD_POS14A.south[0]), at(TOWN, TP.storeDoor[0]), ...keyAt(M1, ST1, 0), at(M1, ST1.up[0]), ...keyAt(M2, ST2, 1), at(M2, { x: ST2.scene.x, y: 10 })],
  [C14A_OBJ.rat]: [at(C14A_LAKE, LAKE_POS14A.out[0]), at(C14A_MAP.road, ROAD_POS14A.south[0]), at(TOWN, TP.storeDoor[0]), at(M1, ST1.up[0]), at(M2, ST2.up[0]), ...keyAt(M3, ST3, 2), at(M3, { x: ST3.boss.x, y: ST3.scene.y })],
  [C14A_OBJ.piper]: [at(C14A_LAKE, LAKE_POS14A.out[0]), at(C14A_MAP.road, ROAD_POS14A.south[0]), at(TOWN, { x: TP.feast.x + 2, y: TP.feast.y })],
  [C14A_OBJ.act1]: [at(TOWN, { x: TP.big.x + 1, y: TP.big.y - 1 })],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH14A_OBJECTIVE_TALK = {
  [C14A_OBJ.go]: T4('霧が動いたらしい。まんなかの湖の、南の岸へ行ってみよう。', '霧が動いたって！？　湖の南だ、行くぜ！',
    'まんなかの湖の、南の岸だそうですよ。', 'きりが、うごいたの？　みにいこう！'),
  ...GIFT_TALK,
  [C14A_OBJ.gifts]: T4('お土産が、そろった。湖の南の岸の、石の台へ。', '四つ、そろったぜ！　台に乗せに行こう！',
    '湖の南の岸に、四つの台がありましたね。', 'おみやげ、ぜんぶ、そろった！'),
  [C14A_OBJ.open]: T4('霧の中に、道しるべがある。たどってみよう。', '白くて、何にも見えねえ…。はぐれるなよ！',
    '古い石の道が、続いています。ゆっくり、行きましょう。', 'もくもく！　さわっても、つかめないよ！'),
  [C14A_OBJ.look]: T4('お皿の中に、一枚、ぬれているのがある気がする。', 'だれもいない村か…。な、何が出ても平気だぜ！',
    '家の中も、見せてもらいましょう。戸は、開いているようです。', 'おさら、いっぱい！　だれの、おさら？'),
  [C14A_OBJ.child]: T4('大倉のとびらは、台に物を乗せると、開くようだ。', '歩くかぼちゃ、つかまえてやるぜ！',
    '台の字を、読んでみましょう。だれの分か、書いてあります。', 'かぼちゃ、ころころ、みたい！'),
  [C14A_OBJ.rat]: T4('笛の音は、屋根裏から聞こえる。', '一気に、てっぺんまで行くぜ！',
    '屋根裏にも、台があるはずです。', 'ふえの、おと、うえから、するよ！'),
  [C14A_OBJ.piper]: T4('あの子が、待っている。食卓へ、もどろう。', '腹、へったな！　みんなで食おうぜ！',
    '今夜は、みんなで、ごはんですね。', 'はやく、かえろう！　ただいまって、いうの！'),
  [C14A_OBJ.act1]: T4('五十年前に、何があったのか…。必ず、見つけよう。', 'あの子を、放っておけるかよ！',
    'エプロンを、預かっておきましょう。', 'オワンちゃん、どこに、いったの？'),
};

// ───── すすみぐあい（progress.js。うしろの 方が 先に 当たる）─────
export const CH14A_PROGRESS = [
  [C14A_NEED, C14A_OBJ.go],
  ...GIFT_PROGRESS,
  ...['gifts', 'open'].map((k) => [C14A[k], C14A_OBJ[k]]),
  [C14A_MARK.seen, C14A_OBJ.look],
  ...['child', 'rat', 'piper', 'act1'].map((k) => [C14A[k], C14A_OBJ[k]]),
];

// ───── story-c14.js の applyCh14 から: だいほんを まぜる ─────
const WRAPPED = ['c12c_king', ...GIFT_WRAPPED];
const OLD = new WeakMap();
export function applyCh14a(SCRIPTS, STORY_SCRIPTS, { title = c14aTitleSteps, open = false } = {}) {
  // 前の 台本を つつむ（2回 まぜても、もとの 台本を 1回だけ つつむ）
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c14aScripts(title, open, OLD.get(SCRIPTS)));
  for (const id of CH14A_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
mergeBossHints({}, {
  retry: { [C14A_BATTLE.rat]: 'c14a_rat_event', [C14A_BATTLE.piper]: 'c14a_piper_event' },
  who: { [C14A_BATTLE.rat]: NO, [C14A_BATTLE.piper]: NO },
});
export { C14A_RAT_FULL, C14A_PIPER_FULL, C14A_PLATES };
