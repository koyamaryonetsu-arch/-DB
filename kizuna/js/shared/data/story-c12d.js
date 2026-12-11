// 第4部「まだ見ぬ大陸 ― 四つの王国」第1章「海の向こうへ」第4幕「みなもとの約束」（第123回 A班: 世界と 物語）の だいほん
// （data/story-c12.js の applyCh12 で まぜる。applyCh12d）。第1章の さいごの 幕
// ※ ネタバレ注意（docs/plan-part4.md の 9）
// 0 水の 都の 城（おこった 王・早馬の 知らせ・題の 画面。c12d_start）→ 1 城の 古い 部屋（王の 子どもの ころの 話。c12d_secret）
//   → 2 みなもとの 山（洞窟を 上へ・ハンドル 2つ・中ボス ポケット団 c12d_pocket）→ 3 みなもと湖（ボス 水のみ竜 c12d_gabryu。たおさない）
//   → 4 わけあう（かれ川の 村の 人が 水を 持って 来る・王が まちがいに 気づく。c12d_share）
//   → 5 水の 都の 広場（約束の しるし・みなもとの首飾り・博士と ミオ・第1章 完。c12_act4）
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c12d-flags.js の C12D_TRACKS）
// ※ story.js・story-c9*.js〜story-c12.js を import しない（story-c12.js から 読まれる。幕が 開いて いるかは applyCh12d の 引数で もらう）
// ※ 守る こと（9-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品・人物の 名前を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
import { C12D, C12D_ACT0, C12D_TRACKS, C12D_BATTLE, C12D_ACT_TITLE, C12_END_TITLE, C12D_NECKLACE } from '../maps/c12d-flags.js?v=bd2ce6914a77';
import {
  C12D_MAP, C12D_MARK, C12D_DRAGON_SHORT, C12D_BOSS_MON, C12D_CAPITAL, C12D_FIELD, C12D_PROMISE_ITEM, C12D_MESSENGER,
} from '../maps/c12d-names.js?v=bd2ce6914a77';
import { OLDROOM_POS12D, CASTLE_STAIRS12D, PLAZA12D, PLAZA_SPOT12D, PROMISE_STONE12D, FIELD_CAVE12D, MT_POS12D, LAKE_POS12D } from '../maps/c12d-rows.js?v=bd2ce6914a77';
import { CAPITAL_POS12C } from '../maps/c12c-rows.js?v=bd2ce6914a77';
import { C12C_MIO, C12C_KING, C12C_DOCTOR_SHORT, C12C_GRANNY } from '../maps/c12c-names.js?v=bd2ce6914a77';
import { C12A_GANG, C12A_GANG_NAMES } from '../maps/c12a-names.js?v=bd2ce6914a77';
import { SPICA_NAME } from '../maps/c9a-flags.js?v=bd2ce6914a77';
import { MONSTERS } from './monsters.js?v=bd2ce6914a77';
import { ITEMS } from './items.js?v=bd2ce6914a77';
import { addItem, ownsItem } from '../stats.js?v=bd2ce6914a77';
import { mergeBossHints } from './boss-hints.js?v=bd2ce6914a77';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const MI = C12C_MIO;
const KI = C12C_KING;
const WD = C12C_DOCTOR_SHORT;
const SUI = C12C_GRANNY;
const DR = C12D_DRAGON_SHORT;
const CHIEF = '村長のカワベ';
const SOL = '都の兵士';
const MSG = C12D_MESSENGER;
const MU = C12A_GANG_NAMES.boss;
const KO = C12A_GANG_NAMES.mate;
const NY = C12A_GANG_NAMES.cat;
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const CAP = C12D_CAPITAL;

// ───── 題の 画面（9-1 の 場面 0・5）─────
export const C12D_TITLE = { chapter: '第1章　海の向こうへ', act: `第4幕　${C12D_ACT_TITLE}`, end: C12_END_TITLE };
export const c12dTitleSteps = () => [['chapter', C12D_TITLE.chapter, C12D_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
export const C12D_OBJ = {
  go: '水の国の王に会いに行こう', // 第3幕 クリアの 目標（前の 文「…（続きはアップデートで！）」から なおす）
  start: '王の間の北西の階段から、城の古い部屋へ行こう',
  secret: 'かれ川の村の北西の、みなもとの山へ。洞窟を上へ進もう',
  pocket: 'みなもとの山の上の、みなもと湖をめざそう',
  gabryu: 'みなもと湖の、南の岸へもどろう',
  share: '水の都の、噴水の広場へ行こう',
  act4: '四つの王国をめぐろう（続きはアップデートで！）',
};
export const C12D_OBJ_ALL = Object.values(C12D_OBJ);
export function objective12d(has) {
  for (const k of ['act4', 'share', 'gabryu', 'pocket', 'secret', 'start']) if (has(C12D[k])) return C12D_OBJ[k];
  return C12D_OBJ.go;
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective12d((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント
export const CH12D_STORY_SCRIPTS = ['c12d_angry_event', 'c12d_secret_event', 'c12d_inside_event', 'c12d_pocket_event', 'c12d_gabryu_event', 'c12d_share_event',
  'c12d_promise_event'];

// ───── 0 おこった 王・早馬の 知らせ（水の 都の 城）─────
function angryScene(title) {
  const K = CAPITAL_POS12C.king, G = { x: 19, y: 9 };
  return [
    ['bgm', null],
    ['look', K.x + 0.5, K.y + 1],
    ...S(SOL, 'ミズハ王様の、おなりー！'),
    ...S(KI, '来おったな…！\n勝手に、水門を、開けおって！'),
    ...S(KI, 'ひでりが、来たら、どうする！\n都の人が、また、のどを、からして…！'),
    ...S(NO, '川の下の村は、もう、ずっと、\nひでりの中に、いたんだ。'),
    ...S(KI, 'ぐ…。'),
    ['sfx', 'run'],
    ['actor', 'msg_a', { sprite: 'palace_guard', x: G.x + 0.5, y: G.y + 0.5, dir: 'up' }],
    ...S(MSG, 'た、大変です、王様！'),
    ...S(MSG, '山の上の、みなもと湖の、水が…\nどんどん、へっています！'),
    ...S(KI, '…な、なんじゃと…！'),
    ...N('王様の顔が、真っ青に、なった。'),
    ...S(KI, '…まさか。\nまた、目を、さますのか…。'),
    ...S(SP, '目を…さます？'),
    ...S(KI, '…旅の人。わしに、ついて来てくれ。\n城の、古い部屋で、話がある。'),
    ['remove', 'msg_a'],
    ['flag', C12D.start], ['sync'],
    ['bgm', C12D_TRACKS.open],
    ...title(),
    ['look', CASTLE_STAIRS12D[0].x + 1, CASTLE_STAIRS12D[0].y],
    ['sfx', 'rumble'],
    ...N('王様が、王の間の、すみの、\n古いゆかを、ずらした。…下への、階段だ。'),
    ['look'],
    ['objective', C12D_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 1 城の 古い 部屋（王の 子どもの ころの 話）─────
function secretScene() {
  const K = OLDROOM_POS12D.king;
  return [
    ['bgm', null],
    ['actor', 'king_o', { sprite: 'c12c_king', x: K.x + 0.5, y: K.y + 0.5, dir: 'up' }],
    ...N('ほこりっぽい、古い部屋。\nかべに、大きな絵が、かかっている。'),
    ['look', 8, 2],
    ...N('青い湖と…\n大きな、竜の絵だ。'),
    ['bgm', C12D_TRACKS.capital],
    ...S(KI, 'わしが、子どもの、ころの話じゃ。\nこの国に、大ひでりが、来た。'),
    ...S(KI, '…本当は、雨が、ふらなかった、\nだけでは、ないのじゃ。'),
    ...S(KI, '山の上の、みなもと湖には、\n「水のみ竜」が、ねむっておる。'),
    ...S(KI, 'その竜が、目を、さまして、\n湖の水を、のみほしてしもうた。'),
    ...S(NO, '湖が、からになって…\n川も、かれた、のか。'),
    ...S(KI, 'その通りじゃ。わしは、こわかった。\nだから、ずっと、水を、ためてきた。'),
    ...S(KI, '湖の水が、へっておる、ということは…\n竜が、また、目を、さましたのじゃ。'),
    ...S(SP, 'じゃあ、竜さんに、会いに、行こう！'),
    ...S(KI, '…会いに、じゃと？'),
    ...S(SP, 'だって、竜さんも、\nのどが、かわいてるのかも、しれないよ。'),
    ...S(KI, '…不思議な、子じゃ。'),
    ...S(KI, 'みなもとの山は、かれ川の村の、\n北西の山じゃ。入り口を、開けさせよう。'),
    ...S(KI, 'たのむ…。\nわしも、兵を集めて、あとを追う。'),
    ['remove', 'king_o'],
    ['look'],
    ['flag', C12D.secret], ['sync'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 2 みなもとの 山（はじめて 入った・ハンドル・水の 流れ・滝）─────
const insideSteps = () => [
  ...N('ごうごうと、水の音が、ひびく。\n山の中を、水が、流れている。'),
  ...S(NO, 'この水が、ダムへ、都へ、\n村へと、流れていくのか。'),
  ...S(SP, '上へ、上へ、行けば…\nみなもと湖だね！'),
  ['flag', C12D_MARK.inside], ['sync'],
];
const handleSteps = (mark) => (x) => (x.flag(mark) ? N('ハンドルは、もう、回してある。\n水の流れは、止まっている。') : [
  ...N('古い、水門の、ハンドルだ。\n水の流れと、つながっているようだ。'),
  ['choice', 'ハンドルを、回してみる？', ['回す', 'やめておく'], [[
    ['sfx', 'key'],
    ...N('ギギギ…ギギ…！'),
    ['flag', mark], ['sync'],
    ['sfx', 'rumble'],
    ...N('水の流れが、止まった！\n水の底の、石の道が、出てきた！'),
  ], []]],
]);
const streamTalk = () => N('水が、勢いよく、流れている。\nどこかで、止められないかな。');
const fallTalk = () => N('ごうごうと、落ちる、大きな滝。\n裏に、通れる道が、ありそうだ。');

// ───── 2 中ボス（ポケット団の ロボ）─────
const gangIn = (pre, P, dir = 'up') => [
  ['actor', `${pre}m`, { sprite: 'c12a_musa', x: P.x - 1 + 0.5, y: P.y + 0.5, dir }],
  ['actor', `${pre}k`, { sprite: 'c12a_koji', x: P.x + 1 + 0.5, y: P.y + 0.5, dir }],
  ['actor', `${pre}n`, { sprite: 'c12a_nyanji', x: P.x + 0.5, y: P.y + 1, dir }],
];
const gangOut = (pre) => [['remove', `${pre}m`], ['remove', `${pre}k`], ['remove', `${pre}n`]];
function pocketScene(first) {
  const B = MT_POS12D[2].pocket, G = { x: B.x, y: B.y + 1 };
  return [
    ['bgm', null],
    ['look', B.x + 0.5, B.y],
    ...(first ? [
      ...N('大きな部屋の、真ん中に、\nさびた、丸いロボットが、いる。'),
      ...N('「ちょーっと、待ったー！」'),
    ] : [...N('「また、来たわね！」')]),
    ['bgm', C12D_TRACKS.pocket],
    ...(first ? [
      ...S(MU, '山が、よんでる！'),
      ...S(KO, 'お宝が、光ってる！'),
      ...S(NY, 'ぜーんぶ、ポケットに、\nいただくニャ！'),
      ...S(C12A_GANG, '3人そろって、ポケット団！\n…決まったぁ！'),
      ...S(NO, '…また、おまえたちか。'),
      ...S(MU, 'ねらうは、水の国の王様の宝、\n「みなもとの王冠」よ！'),
      ...S(KO, '山の上の湖に、沈めてあるって、\n都で、聞いたんだ！'),
      ...S(NY, '博士に、借りた、ロボで、\n先回りだニャ！'),
      ...S(SP, '…それ、本当に、湖に、あるの？'),
      ...S(MU, 'う、うるさーい！\nポケットロボ、やっておしまい！'),
    ] : [
      ...S(MU, '今度こそ、王冠は、\nあたしたちの物よ！'),
      ...S(NY, 'まけないニャ！'),
    ]),
    ...showMon(C12D_BOSS_MON.pocket),
    ['battle', C12D_BATTLE.pocket],
    ['showMon', null],
    ['bgm', null],
    ['sfx', 'rumble'], ['shake'],
    ...N('ポケットロボから、ぷしゅー、と、\nけむりが、上がった。'),
    ...gangIn('h_', G, 'down'),
    ...S(KO, 'ロボが、こわれたー！\n博士に、おこられるー！'),
    ...S(MU, 'お、おぼえてなさーい！'),
    ...S(NY, '王冠は、あきらめないニャー！'),
    ['sfx', 'run'],
    ['move', 'h_m', [[G.x, G.y + 4]]],
    ...gangOut('h_'),
    ['flag', C12D.pocket], ['sync'],
    ...S(NO, '…王冠、ねえ。\n上への、階段だ。先を、急ごう。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 3 ボス（みなもと湖の 竜）─────
function gabryuScene(first) {
  const D = LAKE_POS12D.dragon;
  return [
    ['bgm', null],
    ['look', D.x + 0.5, D.y],
    ...(first ? [
      ...N('山の上に、大きな湖が、広がっている。\n…でも、水が、へって、底が見えている。'),
      ['sfx', 'rumble'], ['shake'],
      ...N('湖の真ん中が、ぶくぶくと、\nあわだった…！'),
      ...S(DR, '…のどが…かわいた…。\n水…水を…もっと…。'),
      ...S(NO, '水のみ竜…！\n湖の水を、のみほす気だ！'),
      ...S(SP, '待って！\nお話を、聞いて…！'),
      ...S(DR, 'ガブー！\nじゃまを、するなー！'),
    ] : [
      ...S(DR, '…のどが、かわいた…。\nガブー！'),
    ]),
    ...showMon(C12D_BOSS_MON.gabryu),
    ['bgm', C12D_TRACKS.gabryu],
    ['battle', C12D_BATTLE.gabryu],
    ['showMon', null],
    ['bgm', null],
    ...N('ガブリュウは、はあはあと、\n大きな息を、ついている。'),
    ['flag', C12D.gabryu], ['sync'],
    ...shareSteps(),
  ];
}

// ───── 4 わけあう（村の 人が 水を 持って 来る・王が 気づく）→ 5 へ ─────
function shareSteps() {
  const P = LAKE_POS12D.stand;
  return [
    ['bgm', null],
    ...S(DR, '…まだ…のどが…\nかわいて…。'),
    ...S(NO, 'もう、暴れる力は、ないみたいだ。\nでも、湖の水を、のみほされたら…。'),
    ['sfx', 'run'],
    ...N('「おーい！」'),
    ['actor', 'v_chief', { sprite: 'mayor', x: P.x - 2 + 0.5, y: P.y + 1 + 0.5, dir: 'up' }],
    ['actor', 'v_sui', { sprite: 'onsen_granny', x: P.x - 1 + 0.5, y: P.y + 2 + 0.5, dir: 'up' }],
    ['actor', 'v_boy', { sprite: 'boy', x: P.x + 2 + 0.5, y: P.y + 1 + 0.5, dir: 'up' }],
    ['actor', 'v_farmer', { sprite: 'farmer', x: P.x + 3 + 0.5, y: P.y + 2 + 0.5, dir: 'up' }],
    ...S(CHIEF, 'はあ、はあ…\nやっと、着いた…！'),
    ...S(SUI, '竜が、のどを、かわかせて、\nおると、聞いてのう。'),
    ...S(SUI, '村の井戸の、水じゃ。\n…少しじゃが、持ってきた。'),
    ...S(NO, 'そんな…村の水だって、\nやっと、もどったばかりなのに。'),
    ...S(CHIEF, '困った時は、おたがいさま。\nわしらも、助けてもらったからのう。'),
    ...N('村の人たちは、水がめの水を、\nそっと、湖へ、流した。'),
    ['sfx', 'splash'],
    ['bgm', C12D_TRACKS.promise],
    ...S(DR, '…ごく…ごく…。'),
    ...S(DR, '…あまい、水…。\n優しい、味が、する…。'),
    ...S('水くみの子ども', 'いっぱい、のんでね！'),
    ...S(DR, '長い、ねむりで…のどが、\nかわいていた…だけ、なのだ…。'),
    ...S(DR, '少し、分けてもらえれば…\nまた、ねむれる…。ありがとう…。'),
    ['sfx', 'sparkle'],
    ...N('ガブリュウは、大きな、あくびを、\n一つ、すると…'),
    ...N('湖の、真ん中で、\nすやすやと、ねむりはじめた。'),
    ['sfx', 'run'],
    ['actor', 'k_l', { sprite: 'c12c_king', x: P.x + 0.5, y: P.y + 3 + 0.5, dir: 'up' }],
    ['actor', 's_l', { sprite: 'palace_guard', x: P.x + 1 + 0.5, y: P.y + 4 + 0.5, dir: 'up' }],
    ...S(KI, 'はあ、はあ…\n竜は…竜は、どうなった！'),
    ...S(NO, 'ねむったよ。\n村の人が、水を、分けてくれたんだ。'),
    ...S(KI, '村の…？\nかれ川の村の、人たちが…？'),
    ...S(SUI, '水は、みんなのもの、ですからのう。'),
    ...N('王様は、だまって、湖を、見つめた。'),
    ...S(KI, '…わしは、まちがって、おった。'),
    ...S(KI, '水を、ためこむ、ばかりで、\nこわがって、ばかりで…。'),
    ...S(KI, '水門は、半分、開けたままに、しよう。\n都と、村で、水を、分け合うのじゃ。'),
    ...S(CHIEF, '王様…！'),
    ...S(KI, '都へ、もどろう。\nみなの前で、約束を、したい。'),
    ['remove', 'v_chief'], ['remove', 'v_sui'], ['remove', 'v_boy'], ['remove', 'v_farmer'], ['remove', 'k_l'], ['remove', 's_l'],
    ['flag', C12D.share], ['sync'],
    ['look'],
    ['fade', 'out'], ['teleport', CAP, PLAZA_SPOT12D.x + 0.5, PLAZA_SPOT12D.y + 0.5, 'up'], ['fade', 'in'],
    ...promiseSteps(),
  ];
}

// ───── 5 約束の しるし（水の 都の 広場）─────
// みなもとの首飾り（B班の 品）: その 場に いる 家族 みんなと、パーティーの 家族の 仲間に 1つずつ（もう 持って いる 人には わたさない）
const necklaceSteps = () => (ITEMS[C12D_NECKLACE] ? [['call', async (run) => {
  const got = [];
  const give = (c) => { if (c && !ownsItem(c, C12D_NECKLACE) && addItem(c, C12D_NECKLACE, 1) !== false) got.push(c.name); };
  for (const m of run.everyone) give(m.char);
  for (const k of run.owner?.char?.partyKeys || []) if (String(k).startsWith('fam:')) give(run.world.data.characters[String(k).slice(4)]);
  run.world.markDirty?.();
  if (got.length) run.say(`${got.join('・')}は、${ITEMS[C12D_NECKLACE].name}を、1つずつ、手に入れた！`);
}], ['sfx', 'item']] : []);
function promiseSteps() {
  const P = PLAZA_SPOT12D;
  return [
    ['bgm', C12D_TRACKS.promise],
    ...N('水の都の、噴水の広場。\n都の人と、村の人が、集まっている。'),
    ['actor', 'k_p', { sprite: 'c12c_king', x: P.x + 1 + 0.5, y: P.y - 1 + 0.5, dir: 'down' }],
    ['actor', 'mio_p', { sprite: 'c12c_mio', x: P.x - 2 + 0.5, y: P.y + 0.5, dir: 'right' }],
    ['actor', 'sui_p', { sprite: 'onsen_granny', x: P.x - 2 + 0.5, y: P.y + 1 + 0.5, dir: 'right' }],
    ['look', P.x + 1, P.y - 1],
    ...S(KI, '水の国の、みなの者！\nよく、聞いてくれ。'),
    ...S(KI, 'これからは、都と、川の下の村で、\n水を、分け合う。…約束じゃ。'),
    ...N('わあっと、広場が、わいた。'),
    ...S(KI, '海の向こうの、旅の人。\nこれを、受け取ってくれ。'),
    ['item', C12D_PROMISE_ITEM, 1],
    ...S(KI, '約束のしるしじゃ。\n都と村が、水を分け合う、約束の。'),
    ...S(KI, 'それから…\n水の王家に、伝わる、首飾りじゃ。'),
    ...necklaceSteps(),
    ...S(KI, '一人に、一つずつ。\n旅の、お守りに、してくれ。'),
    ...S(SP, 'そういえば…\n「みなもとの王冠」って、湖にあるの？'),
    ...S(KI, '王冠？…ああ、それなら、\nわしの、頭の上じゃ。'),
    ...S(NO, '…あいつらに、教えてやりたいな。'),
    ['sfx', 'run'],
    ['actor', 'cap_p', { sprite: 'c12c_capsule', x: P.x + 3 + 0.5, y: P.y + 0.5, dir: 'left' }],
    ...S(WD, 'わっはっは！\n話は、聞かせて、もらったぞ！'),
    ...S(WD, '半分の、水門の方が、\nダムは、長もちする！'),
    ...S(WD, 'これからは、わしが、水門を、見る！\n天才だからな！'),
    ...S(KI, '…たのんだぞ、ワイダム。'),
    ...S(MI, 'みんな…\n本当に、ありがとう！'),
    ...S(MI, 'わたしの手紙、\n海の向こうまで、届いて、よかった。'),
    ...S(SUI, 'ミオや…\nよう、がんばったのう。'),
    ...S(SP, 'ミオちゃんの、手紙の、おかげだよ。'),
    ...S(NO, 'ああ。\n水と、一緒に、願いも、流れてきた。'),
    ['remove', 'k_p'], ['remove', 'mio_p'], ['remove', 'sui_p'], ['remove', 'cap_p'],
    ['flag', C12D.act4], ['sync'],
    ['look'],
    ['bgm', C12D_TRACKS.end],
    ['chapter', C12D_TITLE.end, 'おめでとう！'],
    ...N('大陸には、まだ、三つの王国が、ある。\n旅は、続く…。'),
    ['objective', C12D_OBJ.act4],
    ['bgm', 'resume'],
  ];
}

// ───── 人・しらべる 物 ─────
const muralTalk = () => N('古い、かべ絵だ。\n青い湖から、大きな竜が、顔を出している。');
const bookTalk = (x) => (x.flag(C12D.secret)
  ? N('古い本だ。\n「竜は、水を分け合う者を、好む」…と、ある。')
  : N('古い本が、ぎっしり、ならんでいる。'));
const stoneTalk = () => N('約束の石だ。\n「都と村で、水を、分け合う」と、刻まれている。');
const dragonSleep = () => [...N('ガブリュウは、湖の真ん中で、\nすやすやと、ねむっている。'), ...S(DR, '…むにゃ…\nおいしい、水…。')];
const mioTalk = () => S(MI, '王様、毎朝、水門の、様子を、\n聞いてくるんだって。ふふっ。');
const doctorTalk = () => S(WD, '水門は、わしが、見ておる！\n半分が、一番、長もちするのじゃ！');
function kingTalk(open, old, title) {
  return (x) => {
    if (!open || !x.flag(C12D_ACT0)) return old ? old(x) : [];
    if (!x.flag(C12D.start)) return angryScene(title);
    if (x.flag(C12D.act4)) return S(KI, '水は、めぐるもの。\n…分け合えば、なくならんのじゃな。');
    if (x.flag(C12D.share)) return S(KI, '噴水の広場へ、来てくれ。\nみなの前で、約束を、したい。');
    if (x.flag(C12D.secret)) return S(KI, 'みなもとの山は、かれ川の村の、北西じゃ。\n…竜を、たのむ。');
    return S(KI, '城の、古い部屋で、話がある。\n王の間の、北西の、階段じゃ。');
  };
}

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c12d-flags.js の PART4_C12D_OPEN）。false の 間は 都の 王も 今の まま
export function c12dScripts(title, open, SCRIPTS0 = {}) {
  const going = (x) => open && x.flag(C12D_ACT0);
  const out = {
    // 水の 都の 王（第3幕の 台本を つつむ）
    c12c_king: kingTalk(open, SCRIPTS0.c12c_king, title),
    c12d_angry_event: (x) => (going(x) && !x.flag(C12D.start) ? angryScene(title) : []),
    c12d_secret_event: (x) => (open && x.flag(C12D.start) && !x.flag(C12D.secret) ? secretScene() : []),
    c12d_mural: muralTalk,
    c12d_oldbook: bookTalk,
    c12d_inside_event: (x) => (x.flag(C12D.secret) && !x.flag(C12D_MARK.inside) ? insideSteps() : []),
    c12d_handle2: handleSteps(C12D_MARK.handle2),
    c12d_handle4: handleSteps(C12D_MARK.handle4),
    c12d_stream: streamTalk,
    c12d_fall: fallTalk,
    c12d_pocket_event: (x) => (x.flag(C12D.secret) && !x.flag(C12D.pocket) ? pocketScene(!seenTalk(x, 'pocket')) : []),
    c12d_gabryu_event: (x) => (x.flag(C12D.secret) && !x.flag(C12D.gabryu) ? gabryuScene(!seenTalk(x, 'gabryu')) : []),
    c12d_share_event: (x) => (x.flag(C12D.gabryu) && !x.flag(C12D.share) ? shareSteps() : []),
    c12d_promise_event: (x) => (x.flag(C12D.share) && !x.flag(C12D.act4) ? promiseSteps() : []),
    c12d_dragon_sleep: dragonSleep,
    c12d_stone: stoneTalk,
    c12d_mio: mioTalk,
    c12d_doctor: doctorTalk,
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c12d_pocket_event', 'c12d_gabryu_event']) {
    const f = out[k], key = k.includes('pocket') ? 'pocket' : 'gabryu';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { pocket: '__c12dPocketSeen', gabryu: '__c12dGabryuSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p) => ({ map, x: p.x, y: p.y });
const M = MT_POS12D, L = LAKE_POS12D, O = OLDROOM_POS12D;
export const CH12D_OBJECTIVE_TARGETS = {
  [C12D_OBJ.go]: [at(CAP, { x: CAPITAL_POS12C.kingScene.x + 2, y: CAPITAL_POS12C.kingScene.y })],
  [C12D_OBJ.start]: [at(CAP, CASTLE_STAIRS12D[0]), at(C12D_MAP.oldroom, { x: O.scene.x + 4, y: O.scene.y })],
  [C12D_OBJ.secret]: [at(C12D_FIELD, FIELD_CAVE12D[0]), at(C12D_MAP.mt1, M[0].up[0]), at(C12D_MAP.mt2, M[1].up[0]),
    at(C12D_MAP.mt3, { x: M[2].scene.x + 6, y: M[2].scene.y })],
  [C12D_OBJ.pocket]: [at(C12D_MAP.mt3, M[2].up[0]), at(C12D_MAP.mt4, M[3].up[0]), at(C12D_MAP.lake, { x: L.scene.x + 13, y: L.scene.y })],
  [C12D_OBJ.gabryu]: [at(C12D_MAP.lake, { x: L.scene.x + 13, y: L.scene.y })],
  [C12D_OBJ.share]: [at(CAP, { x: PLAZA12D.x + 4, y: PLAZA12D.y + 6 })],
  [C12D_OBJ.act4]: [at(CAP, PROMISE_STONE12D[0])],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH12D_OBJECTIVE_TALK = {
  [C12D_OBJ.go]: T4('水の都の、お城へ。王様と、ちゃんと話そう。', '王様、おこってるってさ。行くしかないぜ！',
    'お城は、都の、噴水の広場の北ですよ。', 'おうさまに、あいにいこう！'),
  [C12D_OBJ.start]: T4('王の間の、北西の階段。古い部屋で、話を聞こう。', '古い部屋って、なんだか、わくわくするぜ！',
    '王様が、お話が、あるそうですよ。', 'ふるいおへや、どこかな？'),
  [C12D_OBJ.secret]: T4('かれ川の村の北西の、山の入り口。洞窟を、上へ。', '竜に、会いに行こうぜ！　山を、登るぞ！',
    '山の中の、水の流れは、ハンドルで、止められそうですね。', 'りゅうさん、こわくないかな？'),
  [C12D_OBJ.pocket]: T4('山の上に、みなもと湖が、あるはずだ。', 'あと少しで、てっぺんだぜ！',
    '王冠の話は、なんだか、あやしいですね…。', 'みずうみ、もうすぐ？'),
  [C12D_OBJ.gabryu]: T4('湖の南の岸へ。竜の、様子を、見に行こう。', '竜のやつ、どうなったかな？',
    '湖の、南の岸ですよ。', 'りゅうさん、だいじょうぶ？'),
  [C12D_OBJ.share]: T4('噴水の広場で、王様が、待っている。', '約束の、時間だぜ！',
    '都の人も、村の人も、集まっているそうですよ。', 'ふんすいの、ひろばへ！'),
  [C12D_OBJ.act4]: T4('大陸には、まだ、三つの王国が、ある。', '次の王国も、楽しみだぜ！',
    '水の国の、みなさん、お元気で。', 'つぎは、どこへいくの？'),
};

// ───── すすみぐあい（progress.js。story-c12.js の CH12_PROGRESS。第3幕の あとに 足す）─────
export const CH12D_PROGRESS = [[C12D_ACT0, C12D_OBJ.go], ...['start', 'secret', 'pocket', 'gabryu', 'share', 'act4'].map((k) => [C12D[k], C12D_OBJ[k]])];

// ───── story-c12.js の applyCh12 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C12D_OPEN）
const WRAPPED = ['c12c_king'];
const OLD = new WeakMap();
export function applyCh12d(SCRIPTS, STORY_SCRIPTS, { title = c12dTitleSteps, open = false } = {}) {
  // 前の 台本を つつむ（2回 まぜても、もとの 台本を 1回だけ つつむ）
  if (!OLD.has(SCRIPTS)) OLD.set(SCRIPTS, Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]])));
  Object.assign(SCRIPTS, c12dScripts(title, open, OLD.get(SCRIPTS)));
  for (const id of CH12D_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 3階の 部屋の 入口 / ボス … 湖の 南の 岸
mergeBossHints({}, {
  retry: { [C12D_BATTLE.pocket]: 'c12d_pocket_event', [C12D_BATTLE.gabryu]: 'c12d_gabryu_event' },
  who: { [C12D_BATTLE.pocket]: NO, [C12D_BATTLE.gabryu]: NO },
});
