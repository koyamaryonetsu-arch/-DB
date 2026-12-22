// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第3幕「風の国」（第126回 A班: 世界と 物語）の だいほん
// （data/story-c13.js の applyCh13 で まぜる。applyCh13c）
// ※ ネタバレ注意（docs/plan-part4.md の 13）
// 0 水の 都の 南西の 門 → 西の 山道（風が なく 風車が 止まって いる）→ 風車の都 ウィンデル（題の 画面・都の 中だけ 風が ふく・門の 外の 子。c13c_start）
//   → 2 城の ゼフィル王（風は 大風車に 集める・西の 魔女。c13c_king）→ 3 粉ひき村（止まった 風車・風見じいさん・荒れ野の さくの かぎ・
//   金のくつの うわさ。c13c_village）→ 4 たつまきの 塔 1〜4階（レバー・中ボス c13c_monkeys）→ 5 塔の 上（ボス c13c_witch。たおさない）
//   → 6 風を わけあう（王の 間 → 粉ひき村。村の 風車が 回る・空の 見回り・約束の しるし。c13_act3）
// 先回りクエスト「金のくつ」（より道 2.0 の C）: 場面 3 の うわさ → 山の 上の ほこら → だいじな 物 c13c_boots。行かなくても 先へ 進める
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c13c-flags.js の C13C_TRACKS）
// ※ story.js・story-c12*.js・story-c13.js を import しない（story-c13.js から 読まれる。幕が 開いて いるかは applyCh13c の 引数で もらう）
// ※ 守る こと（13-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品・人物の 名前を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
import { C13C, C13C_ACT0, C13C_TRACKS, C13C_BATTLE, C13C_BOOTS_ITEM, C13C_BOSS_ART } from '../maps/c13c-flags.js';
import { C13A } from '../maps/c13a-flags.js';
import { C13B } from '../maps/c13b-flags.js';
import {
  C13C_MAP, C13C_MARK, C13C_KING, C13C_BOSS_SHORT, C13C_MONKEYS_SHORT, C13C_ELDER, C13C_BOSS_MON, C13C_CAPITAL, C13C_PROMISE_ITEM, C13C_BOOTS_NAME,
} from '../maps/c13c-names.js';
import { CAPITAL_WEST13C, FIELD_POS13C, TOWN_POS13C, VILLAGE_POS13C, PEAK_POS13C, TOWER_POS13C, TOP_POS13C } from '../maps/c13c-rows.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { kingdomsObjective } from './c13-kingdoms.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';
import { innSteps } from './inn.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const KI = C13C_KING;
const WI = C13C_BOSS_SHORT;
const MK = C13C_MONKEYS_SHORT;
const EL = C13C_ELDER;
const SOL = '城の兵士';
const GIRL = '町のむすめ';
const VKID = '粉ひき村の子ども';
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const TOWN = C13C_MAP.town;

// ───── 題の 画面（13-1 の 場面 0）─────
export const C13C_TITLE = { chapter: '第2章　四つの王国', act: '第3幕　風の国' };
export const c13cTitleSteps = () => [['chapter', C13C_TITLE.chapter, C13C_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ。幕の 中だけ … 国の クリアの あとは data/c13-kingdoms.js）─────
export const C13C_OBJ = {
  start: 'お城のゼフィル王に、会いに行こう',
  king: '都の外の、粉ひき村へ行こう',
  village: '村の北の荒れ野の奥、たつまきの塔へ行こう',
  monkeys: 'たつまきの塔を上って、てっぺんを目指そう',
  witch: 'ウィンデルの、王の間へもどろう',
};
export const C13C_OBJ_ALL = Object.values(C13C_OBJ);
// has … フラグが あるか。国の クリアの あとは「四つの王国をめぐろう（残り：…）」か「四つの王国を、めぐった！（…）」
export function objective13c(has) {
  if (has(C13C.act3)) return kingdomsObjective(has);
  for (const k of ['witch', 'monkeys', 'village', 'king', 'start']) if (has(C13C[k])) return C13C_OBJ[k];
  return kingdomsObjective(has);
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective13c((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント（レバーも みんなで 見る … 足場は リーダーの フラグ）
export const CH13C_STORY_SCRIPTS = ['c13c_start_event', 'c13c_king_event', 'c13c_village_event', 'c13c_inside_event', 'c13c_monkeys_event', 'c13c_witch_event',
  'c13c_share_event', 'c13c_lever1', 'c13c_lever3', 'c13c_lever4'];

// ───── 0〜1 風車の都へ（ウィンデルの 南の 門）─────
function startScene(title) {
  const K = { x: 21, y: 28 };
  return [
    ['bgm', null],
    ...N('風のない、高原を、歩いてきた。\nどの風車も、止まったままだ。'),
    ['bgm', C13C_TRACKS.open],
    ...title(),
    ['bgm', C13C_TRACKS.town],
    ...N('都の中は…風が、ふいている！\n風車が、くるくる、回っている。'),
    ['actor', 'girl_0', { sprite: 'girl', x: 18.5, y: 27.5, dir: 'down' }],
    ...S(GIRL, 'ようこそ、風車の都ウィンデルへ！\nここは、いつも、風がふくのよ。'),
    ...S(SP, 'わあ、すずしい！\n外は、あんなに、静かだったのに。'),
    ...S(GIRL, '風は、都の大風車が、集めてるの。\nだから、都の中だけ、風がふくのよ。'),
    ['remove', 'girl_0'],
    ['sfx', 'run'],
    ['actor', 'vkid_0', { sprite: 'boy', x: K.x + 0.5, y: K.y + 0.5, dir: 'left' }],
    ['actor', 'sol_0', { sprite: 'palace_guard', x: K.x + 1.5, y: K.y + 0.5, dir: 'left' }],
    ['look', K.x + 1, K.y],
    ...S(VKID, '…都は、いいなあ。\nうちの村の風車は、止まったままだ。'),
    ...S(SOL, 'こら、粉ひき村の子か。\n風は、都の外に、出せない決まりだ。'),
    ...S(VKID, '…粉が、ひけないと、\nパンも、焼けないのに。'),
    ['remove', 'vkid_0'], ['remove', 'sol_0'],
    ['look'],
    ...S(NO, '…都の外の村には、\n風が、ないのか。'),
    ...S(SP, 'ここは、こんなに、風がふくのに…。'),
    ...S(NO, '王様に、話を、聞いてみよう。\nお城は、大風車の、北だ。'),
    ['flag', C13C.start], ['sync'],
    ['objective', C13C_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 2 王の 話（城）─────
function kingScene() {
  const K = TOWN_POS13C.king;
  return [
    ['bgm', null],
    ['look', K.x + 1, K.y + 1],
    ...S(KI, 'ようこそ、旅の方。\nわしが、この国の王、ゼフィルじゃ。'),
    ['bgm', C13C_TRACKS.town],
    ...S(SP, '王様。都の外の、村の風車が、\n止まったままなの…。'),
    ...S(KI, '…風は、都の大風車で、集めておる。\nそれが、この国の、決まりじゃ。'),
    ...S(NO, 'どうして、風を、外へ出さないんですか？'),
    ...S(KI, '外へ、風を出せば…\n西の魔女が、風を、ぬすむのじゃ。'),
    ...S(KI, '昔、魔女は、たつまきで、\n国じゅうの風を、まき上げた。'),
    ...S(KI, 'それから、わしらは、大風車で、\n風を、都の中に、守ってきたのじゃ。'),
    ['sfx', 'run'],
    ['actor', 'sol_k', { sprite: 'palace_guard', x: K.x + 1.5, y: K.y + 5.5, dir: 'up' }],
    ...S(SOL, '王様！　西の荒れ野の塔に、\nまた、たつまきが、うずまいています！'),
    ...S(KI, '…魔女が、目を、さましたか。'),
    ['remove', 'sol_k'],
    ...S(KI, '旅の方、たのみがある。\nたつまきの塔を、見てきてくれんか。'),
    ...S(KI, '塔は、粉ひき村の、北。\n西の荒れ野の、奥にある。'),
    ...S(KI, '荒れ野の、さくの、かぎは、\n村の、風見じいさんが、持っておる。'),
    ['flag', C13C.king], ['sync'],
    ['look'],
    ['objective', C13C_OBJ.king],
    ['bgm', 'resume'],
  ];
}
function kingTalk(x) {
  if (x.flag(C13C.act3)) return S(KI, '風は、分け合うもの。\n…大風車も、そう言っておるようじゃ。');
  if (x.flag(C13C.witch)) return [];
  if (x.flag(C13C.village)) return S(KI, 'たつまきの塔は、西の荒れ野の、奥。\n…どうか、気をつけてな。');
  if (x.flag(C13C.king)) return S(KI, '粉ひき村の、風見じいさんに、\nさくの、かぎを、借りてくれ。');
  if (x.flag(C13C.start)) return kingScene();
  return S(KI, 'わしが、この国の王じゃ。');
}

// ───── 3 粉ひき村（止まった 風車・風見じいさん・荒れ野の さくの かぎ・金のくつの うわさ）─────
function villageScene() {
  const A = VILLAGE_POS13C.arrive;
  return [
    ['bgm', null],
    ...N('粉ひき村は、しんと、静かだ。\n風車の羽が、一つも、動かない。'),
    ['bgm', C13C_TRACKS.village],
    ['actor', 'vk_a', { sprite: 'boy', x: A.x - 2.5, y: A.y + 0.5, dir: 'right' }],
    ['actor', 'vk_b', { sprite: 'girl', x: A.x - 2.5, y: A.y + 1.5, dir: 'right' }],
    ['look', A.x - 2, A.y],
    ...S(VKID, '…旅の人？\n都から、風を、持ってきてくれたの？'),
    ...S(SP, 'ごめんね。\n風は、持ってないの…。'),
    ...S(VKID, '風がないと、粉が、ひけないの。\nパンも、ずっと、焼けないんだ。'),
    ['actor', 'el_a', { sprite: 'oldman', x: A.x - 3.5, y: A.y - 0.5, dir: 'right' }],
    ...S(EL, 'ほっほ。旅の人かい。\nわしは、風見じいさんじゃ。'),
    ...S(NO, 'たつまきの塔へ、行きたいんです。\n荒れ野の、さくの、かぎを、ください。'),
    ...S(EL, 'たつまきの塔へ…？\nそうかい、そうかい。'),
    ['sfx', 'key'],
    ...N('荒れ野の、さくの、かぎを、預かった。'),
    ...S(EL, 'さくは、村を出て、すぐ北じゃ。\n荒れ野の奥に、塔が、ある。'),
    ...S(VKID, 'ねえねえ、知ってる？\n村に、伝わる、お話。'),
    ...S(VKID, '魔女の、たつまきでも、金のくつを、\nはいた人だけは、飛ばされないの！'),
    ...S(VKID, '金のくつは、山の上の、\n古いほこらに、あるんだって！'),
    ...S(EL, '行かなくても、塔へは、行ける。\nじゃが、持っていれば、きっと、役に立つ。'),
    ...S(NO, '山の上…西の山道の、\n北東の山だな。'),
    ...S(SP, '寄り道、していく？\nどっちでも、いいよね。'),
    ['remove', 'vk_a'], ['remove', 'vk_b'], ['remove', 'el_a'],
    ['flag', C13C.village], ['sync'],
    ['look'],
    ['objective', C13C_OBJ.village],
    ['bgm', 'resume'],
  ];
}
function elderTalk(x) {
  if (x.flag(C13C.act3)) return S(EL, '風車が回ると、村が、にぎやかじゃ。\n…いい風じゃのう。');
  if (x.flag(C13C_MARK.boots)) return S(EL, 'おお、金のくつを、見つけたかい。\nぴかぴか、じゃのう。');
  if (x.flag(C13C.village)) return S(EL, '金のくつは、山の上の、ほこらじゃ。\n西の山道の、北東の山じゃよ。');
  return S(EL, 'わしは、毎日、風の向きを、見ておる。\n…もう、ずっと、風が、ないがのう。');
}

// ───── 先回りクエスト: 金のくつ（山の 上の ほこら）─────
function bootsSteps() {
  return [
    ...N('山の上の、古いほこら。\nほこらの前で、何かが、きらりと、光った。'),
    ['item', C13C_BOOTS_ITEM, 1],
    ...S(SP, '金色の、くつだ…！\nはくと、足が、ぴたっと、地面につく！'),
    ...S(NO, 'これが、金のくつか。\nどんな風にも、飛ばされないそうだ。'),
    ['flag', C13C_MARK.boots], ['sync'],
  ];
}
const bootsReady = (x) => x.flag(C13C.village) && !x.flag(C13C_MARK.boots);
const bootsGlint = (x) => (bootsReady(x) ? bootsSteps() : []);
const shrineTalk = (x) => {
  if (bootsReady(x)) return bootsSteps();
  if (x.flag(C13C_MARK.boots)) return N('古い、小さなほこらだ。\n金のくつが、置いてあった所だ。');
  return N('古い、小さなほこらだ。\n風の神様を、まつっているらしい。');
};

// ───── 4 たつまきの 塔（はじめて 入った・レバー・足場・とびら・風の 窓）─────
const insideSteps = () => [
  ...N('ごうごうと、風が、吹きぬける塔だ。\n大きな風車の羽が、回っている。'),
  ...S(SP, '足場に、すごい風！\nあれじゃ、渡れないよ。'),
  ...S(NO, 'あそこに、レバーが、あるな。\n風車の羽を、止められるかも。'),
  ['flag', C13C_MARK.inside], ['sync'],
];
const leverSteps = (flag) => (x) => (x.flag(flag) ? N('レバーは、もう、下りている。\n足場の風は、やんだままだ。') : [
  ['sfx', 'door'],
  ...N('レバーを、ぐっと、引いた！'),
  ['flag', flag], ['sync'],
  ['sfx', 'wind'],
  ...N('ギギギ…風車の羽が、止まり、\n足場の風が、ぴたりと、やんだ！'),
]);
const gustTalk = () => N('足場の上を、強い風が、\nごうごうと、ふきぬけている。');
const doorTalk = () => N('重い、とびらだ。\nびくとも、しない。');
const windowTalk = (x) => N(x.flag(C13C.act3) ? '風の窓だ。\n都へ向かう、優しい風が、ふいている。' : '風の窓だ。\n外の空で、たつまきが、うずまいている。');

// ───── 4 中ボス（空とぶ 猿の 兵たち）─────
function monkeysScene(first) {
  const B = TOWER_POS13C[1].boss;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y],
    ...(first ? [
      ...N('ろうかの、奥。\nとびらの前に、何かが、むらがっている。'),
      ...S(MK, 'キキーッ！\nここから先は、通さないぞ！'),
      ['sfx', 'wind'],
      ...N('翼のある、猿たちが、\n一斉に、羽を、広げた！'),
      ...S(NO, '空飛ぶ、猿の、兵たちか…！'),
      ...S(MK, '魔女さまの、命令だ！\nキキッ、つかんで、放り出せ！'),
    ] : [
      ...S(MK, 'キキッ！\nまた、来たな！'),
    ]),
    ['bgm', C13C_TRACKS.monkeys],
    ...showMon(C13C_BOSS_MON.monkeys),
    ['battle', C13C_BATTLE.monkeys],
    ['showMon', null],
    ['bgm', null],
    ...N('一ぴきだけ、目を回した猿が、\nとびらの前に、転がっている。'),
    ...S(MK, 'キキ…魔女さまは、ほうきで、\n空を、飛ぶのが、大好きなんだ。'),
    ...S(MK, 'でも、もう、ずっと、飛んでない。\n…塔の上で、空を、見てるだけ。'),
    ...S(SP, '…魔女さん、飛べないの？'),
    ['sfx', 'door'],
    ...N('猿は、とびらを開けて、\nぱたぱたと、仲間を、追いかけていった。'),
    ['flag', C13C.monkeys], ['sync'],
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 5 ボス（塔の 上。たおさない）→ 6 へ ─────
function witchScene(first, act3Obj, x) {
  const B = TOP_POS13C.boss;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y],
    ...(first ? [
      ...N('塔の、てっぺん。\nたつまきが、ごうごうと、うずまいている。'),
      ...N('ほうきを、手にした、だれかが、\nくるりと、振り返った。'),
      ...S(WI, '…だれだい。\nわたしの塔に、勝手に、入ってきたのは。'),
      ...S(NO, '西の魔女、ウエスティアか！\nどうして、国の風を、ぬすむんだ！'),
      ...S(WI, '風は、全部、わたしのもの！'),
      ...S(WI, 'だれにも、渡さないよ。\nひとかけらだって、ね！'),
      ...S(SP, 'でも、村の風車が、回らなくて、\nパンも、焼けないんだよ！'),
      ...S(WI, '…問答、無用！'),
    ] : [
      ...S(WI, 'また、来たのかい。\n…風は、渡さないよ！'),
    ]),
    ...showMon(C13C_BOSS_MON.witch),
    ['bgm', C13C_TRACKS.witch],
    ['battle', C13C_BATTLE.witch],
    ['showMon', null],
    ['bgm', null],
    ...showMon(C13C_BOSS_MON.fall),
    ...N('魔女は、しりもちを、ついたまま…\nおれた、ほうきを、見つめている。'),
    ...S(WI, 'いたた…。\nわたしの、ほうきが…。'),
    ...S(SP, '…魔女さん。\n本当は、どうして、風を、ぬすんだの？'),
    ...S(WI, '…わたしはね、ほうきで、\n空を、飛ぶのが、大好きなんだ。'),
    ...S(WI, 'でも、風がないと、\nほうきは、少しも、うかばない。'),
    ...S(WI, '都が、大風車で、風を集めるたびに、\n空の風は、どんどん、へっていった。'),
    ...S(WI, 'だから…たつまきで、風を集めた。\n飛べないのは、いやだったんだ。'),
    ...S(WI, '村が、困るなんて…\n考えても、みなかったよ。'),
    ...S(NO, '…空を、飛びたかった、だけなのか。'),
    ...S(SP, 'じゃあ、王様に、話してみようよ！\nきっと、いい方法が、あるよ！'),
    ...S(WI, '…………。\n…ふん。いいよ。'),
    ['showMon', null],
    ['flag', C13C.witch], ['sync'],
    ['look'],
    ['fade', 'out'], ['teleport', TOWN, TOWN_POS13C.kingSpot.x + 0.5, TOWN_POS13C.kingSpot.y + 0.5, 'up'], ['fade', 'in'],
    ...shareSteps(act3Obj, x),
  ];
}

// ───── 6 風を わけあう（王の 間 → 粉ひき村。村の 風車が 回る・空の 見回り）─────
// 約束の しるしは 王の 間で（とちゅうで 切れても 2つめは わたさない）。村で 風車が 回る 所で 国の クリア（c13_act3）
// x … 台本の ctx（しるしを もう 持って いるか・ほかの 国を クリアして いるか）
export const signsWord = (n) => ['', '一つめ', '二つめ', '三つめ', '四つめ'][n] || `${n}つめ`;
function shareSteps(act3Obj, x) {
  const Q = TOWN_POS13C.kingSpot;
  const V = VILLAGE_POS13C.wind;
  // 水の国（第1章）・食べ物の国・明かりの国（クリアして いれば）・風の国
  const signs = 2 + (x?.flag?.(C13A.act1) ? 1 : 0) + (x?.flag?.(C13B.act2) ? 1 : 0);
  return [
    ['bgm', C13C_TRACKS.town],
    ...N('風車の都、王の間。'),
    ['actor', 'wi_q', { sprite: C13C_BOSS_ART.witch, x: Q.x + 2 + 0.5, y: Q.y + 0.5, dir: 'up' }],
    ['actor', 'ki_q', { sprite: 'c13c_king', x: Q.x + 1 + 0.5, y: Q.y - 3 + 0.5, dir: 'down' }],
    ['look', Q.x + 1, Q.y - 1],
    ...S(KI, 'そなたが…西の魔女…！'),
    ...S(WI, '…王様。\n風を、ぬすんで、悪かったよ。'),
    ...S(SP, '魔女さんは、空を、飛びたかったの。\n風がないと、ほうきが、うかばないの。'),
    ...S(KI, '…そうであったか。'),
    ...S(KI, 'わしも、魔女を、おそれて、\n風を、都の中に、閉じ込めておった。'),
    ...S(KI, '都の外の村は、風車が回らず、\n困っておったのに…。'),
    ...S(KI, '…決めたぞ。\n大風車の風を、外へも、流そう。'),
    ...S(KI, 'そして、魔女どの。\nそなたに、空の見回りを、たのみたい。'),
    ...S(KI, '風の道を、ほうきで、見回って、\n国じゅうに、風を、届けてほしいのじゃ。'),
    ...S(WI, '…空の、見回り…。\nずっと、飛んでいて、いいのかい？'),
    ...S(KI, 'もちろんじゃ。\n新しい、ほうきも、用意させよう。'),
    ...(x?.has?.(C13C_PROMISE_ITEM) ? [] : [
      ...S(KI, '旅の方。\nこれを、受け取ってくれ。'),
      ['item', C13C_PROMISE_ITEM, 1],
      ...S(KI, '約束のしるしじゃ。\n風を、分け合う、約束の。'),
    ]),
    ['remove', 'wi_q'], ['remove', 'ki_q'],
    ['fade', 'out'], ['teleport', C13C_MAP.village, V.x + 0.5, V.y + 0.5, 'up'], ['fade', 'in'],
    ['bgm', C13C_TRACKS.back],
    ...N('都の大風車から、粉ひき村へ、\nさわやかな風が、ふいてきた。'),
    ['sfx', 'wind'],
    ...N('くる…くる…くるくるくる！\n村の風車が、回り出した！'),
    ['flag', C13C.act3], ['sync'],
    ['actor', 'vk_s', { sprite: 'boy', x: V.x - 1 + 0.5, y: V.y - 1 + 0.5, dir: 'down' }],
    ['actor', 'el_s', { sprite: 'oldman', x: V.x + 2 + 0.5, y: V.y - 1 + 0.5, dir: 'down' }],
    ['actor', 'wi_s', { sprite: C13C_BOSS_ART.witch, x: V.x + 1 + 0.5, y: V.y + 1 + 0.5, dir: 'up' }],
    ['look', V.x, V.y - 1],
    ...S(VKID, '回った…！\n風車が、回ったよ！'),
    ...S(EL, 'ほっほ…何年ぶりかのう。\n村に、風が、もどってきた。'),
    ...S(WI, 'どれ、新しい、ほうきで…\nひとっ飛び、してこようかね！'),
    ['remove', 'wi_s'],
    ['sfx', 'wind'],
    ...N('魔女は、ほうきに乗って、\nすいーっと、空へ、飛んでいった。'),
    ...S(WI, 'ひゃっほう！\nやっぱり、空は、気持ちいいねえ！'),
    ...S(VKID, '粉が、ひけたら、\nみんなで、パンを、焼こうね！'),
    ...S(SP, '風を分け合うって、すてきだね！'),
    ...S(NO, `風を、分け合う…\nこれで、しるしは、${signsWord(signs)}だ。`),
    ...(signs >= 4 ? S(SP, '四つの国を、全部、めぐったね！') : S(SP, 'ほかの国にも、\n行ってみたいね！')),
    ['remove', 'vk_s'], ['remove', 'el_s'],
    ['look'],
    ['call', async (run) => { await run.runSteps([['objective', act3Obj((f) => !!run.owner.char.flags?.[f])]]); }],
    ['bgm', 'resume'],
  ];
}

// ───── 人・しらべる 物 ─────
const guardTalk = (gate) => (x) => {
  if (x.flag(C13C.act3)) return S(SOL, '大風車の風が、外へも、届いている。\nおれも、なんだか、うれしいよ。');
  return S(SOL, gate ? 'ここは、ゼフィル王様の、お城だ。' : '王様の、前だ。\n失礼の、ないように。');
};
const fenceTalk = () => [
  ...N('古い、木のさくだ。\nかたく、かぎが、かかっている。'),
  ...S(NO, '荒れ野の奥へは、ここを、通るのか…。'),
];
const westGuardTalk = () => S('南西の門の番兵', '西の山道の先は、風車の都ウィンデル。\n…道の風車は、止まっているそうだ。');
const bigMillTalk = (x) => N(x.flag(C13C.act3) ? '大風車だ。\n集めた風を、外へも、送っている。' : '都の、大風車だ。\n国じゅうの風を、集めているらしい。');
const millTownTalk = () => N('都の風車が、くるくる、回っている。\n風が、気持ちいい。');
const millFieldTalk = (x) => N(x.flag(C13C.act3) ? '高原の風車が、\n気持ちよさそうに、回っている。' : '止まった、風車だ。\n羽が、ぴくりとも、動かない。');
const millVillageTalk = (x) => N(x.flag(C13C.act3) ? '村の風車が、くるくる、\n元気に、回っている！' : '村の風車だ。\n風がなくて、止まったままだ。');
const witchTownTalk = () => S(WI, '空の見回りは、最高だよ！\n…風は、みんなのもの、だからね。');
const flourTalk = (x) => S('粉屋のおかみ', x.flag(C13C.act3) ? '村でも、粉が、ひけるようになったの。\nこれで、みんなで、パンが焼けるわ！' : '都の小麦は、大風車の風で、ひくのよ。\n粉は、都の中だけで、使う決まりなの。');
const TFOLK = [
  ['風車番のおじさん', (x) => (x.flag(C13C.act3) ? '大風車の風を、外へも、流してるんだ。\n羽の回り方も、ご機嫌さ！' : '大風車は、国じゅうの、風を集める。\nわしの、自慢の、風車さ！')],
  ['町の子ども', (x) => (x.flag(C13C.act3) ? '魔女さん、空から、手を、ふったよ！\nかっこいい！' : '西の魔女って、知ってる？\nたつまきに、乗ってくるんだって！')],
  ['町のむすめ', (x) => (x.flag(C13C.act3) ? '外の村にも、風が、ふいたの。\nなんだか、うれしいわ。' : '都の中は、風がふいて、すずしいの。\n…外のことは、あまり、考えないわ。')],
  ['旅の吟遊詩人', () => '風の国の、歌を、作ったんだ。\n四つの王国は、どこから、めぐってもいい。'],
  ['パン屋のおやじ', (x) => (x.flag(C13C.act3) ? '村でも、粉が、ひけるように、なった！\nパンの香りが、国じゅうに、広がるよ。' : '都の粉で、パンを、焼いてるよ。\n村の分までは、とても、足りないがね。')],
  ['町のおばさん', (x) => (x.flag(C13C.act3) ? '空を、ほうきの魔女が、飛んでいくの。\nもう、見慣れたわ。' : '昔は、外の村まで、風が、ふいたのよ。\n…いつから、こうなったのかしら。')],
];
const VFOLK = [
  ['村の子ども', (x) => (x.flag(C13C.act3) ? '風車が、回ると、楽しいね！\nずっと、見ていられるよ。' : '風車が、回らないの。\n…つまらないなあ。')],
  ['村の子ども', (x) => (x.flag(C13C.act3) ? '魔女さんが、空から、\n風を、届けてくれるんだって！' : '都は、いいなあ。\nいつも、風が、ふいてるんだもん。')],
  ['小さな子ども', (x) => (x.flag(C13C.act3) ? 'パン、おいしいね！\nもう、一つ、ちょうだい！' : '…おなか、すいたよう。\nパン、食べたいな。')],
  ['粉ひき村のおばさん', (x) => (x.flag(C13C.act3) ? '都の王様が、風を、\n分けてくださったのよ。' : '都の門は、風を、外へ、出さないの。\n風車が、回らなくてね…。')],
  ['粉ひき村のおじいさん', (x) => (x.flag(C13C.act3) ? '風車の、ごとごと、という音。\n…これが、村の、音じゃ。' : '昔は、都と村で、\n一緒に、風車を、回したもんじゃ。')],
];
const millerTalk = (x) => S('粉ひきのおじさん', x.flag(C13C.act3) ? '石うすが、ごろごろ、回ってるよ！\n…いい音だろう？' : '風車が、回らないと、\n石うすも、回らない。…困ったな。');

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c13c-flags.js の PART4_C13C_OPEN）。false の 間は 都に 着いても 始まらない
//   act3Obj … 国の クリアの あとの 目標（(has) => 文。data/c13-kingdoms.js の kingdomsObjective）
export function c13cScripts(title, open, act3Obj = kingdomsObjective) {
  const going = (x) => open && x.flag(C13C_ACT0);
  const out = {
    c13c_start_event: (x) => (going(x) && !x.flag(C13C.start) ? startScene(title) : []),
    c13c_king_event: (x) => (open && x.flag(C13C.start) && !x.flag(C13C.king) ? kingScene() : []),
    c13c_king: (x) => (open ? (x.flag(C13C.witch) && !x.flag(C13C.act3) ? shareSteps(act3Obj, x) : kingTalk(x)) : S(KI, 'わしが、この国の王じゃ。')),
    c13c_guard1: guardTalk(true),
    c13c_guard2: guardTalk(false),
    c13c_arms: () => [['shop', 'c13c_town_arms']],
    c13c_tools: () => [['shop', 'c13c_town_tools']],
    c13c_inn: (x) => innSteps('宿屋のおかみ', 900, x),
    c13c_flour: flourTalk,
    c13c_bigmill: bigMillTalk,
    c13c_mill_town: millTownTalk,
    c13c_mill_field: millFieldTalk,
    c13c_mill_village: millVillageTalk,
    c13c_west_guard: westGuardTalk,
    ...Object.fromEntries(TFOLK.map(([who, fn], i) => [`c13c_tfolk${i + 1}`, (x) => S(who, fn(x))])),
    c13c_village_event: (x) => (open && x.flag(C13C.king) && !x.flag(C13C.village) ? villageScene() : []),
    c13c_elder: elderTalk,
    c13c_miller: millerTalk,
    ...Object.fromEntries(VFOLK.map(([who, fn], i) => [i < 3 ? `c13c_vkid${i + 1}` : `c13c_vfolk${i - 2}`, (x) => S(who, fn(x))])),
    c13c_fence: fenceTalk,
    c13c_boots_glint: bootsGlint,
    c13c_shrine: shrineTalk,
    c13c_inside_event: (x) => (x.flag(C13C.village) && !x.flag(C13C_MARK.inside) ? insideSteps() : []),
    c13c_lever1: leverSteps(C13C_MARK.lever1),
    c13c_lever3: leverSteps(C13C_MARK.lever3),
    c13c_lever4: leverSteps(C13C_MARK.lever4),
    c13c_gust: gustTalk,
    c13c_door: doorTalk,
    c13c_window: windowTalk,
    c13c_monkeys_event: (x) => (x.flag(C13C.village) && !x.flag(C13C.monkeys) ? monkeysScene(!seenTalk(x, 'monkeys')) : []),
    c13c_witch_event: (x) => (x.flag(C13C.monkeys) && !x.flag(C13C.witch) ? witchScene(!seenTalk(x, 'witch'), act3Obj, x) : []),
    c13c_share_event: (x) => (x.flag(C13C.witch) && !x.flag(C13C.act3) ? shareSteps(act3Obj, x) : []),
    c13c_witch_town: witchTownTalk,
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c13c_monkeys_event', 'c13c_witch_event']) {
    const f = out[k], key = k.includes('monkeys') ? 'monkeys' : 'witch';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { monkeys: '__c13cMonkeysSeen', witch: '__c13cWitchSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const P = TOWN_POS13C, TP = TOWER_POS13C, F = FIELD_POS13C, V = VILLAGE_POS13C;
// 国の 目標「四つの王国をめぐろう（残り：…風の国…）」の 行き先（data/story-c13.js が まぜる）
export const CH13C_GO_TARGETS = [at(C13C_CAPITAL, CAPITAL_WEST13C[0]), at(C13C_MAP.field, F.town[0]), at(TOWN, { x: P.scene.x + 3, y: P.scene.y + 2 })];
// unless … もう すんだ 所（引いた レバーなど）には しるしを 出さない（第135回 F3。森の門・さくは、この 目標の 時には もう 開いて いるので 行き先に 入れない）
export const CH13C_OBJECTIVE_TARGETS = {
  [C13C_OBJ.start]: [at(TOWN, { x: P.kingScene.x + 2, y: P.kingScene.y })],
  [C13C_OBJ.king]: [at(C13C_MAP.field, F.village[0]), at(C13C_MAP.village, { x: V.scene.x + 1, y: V.arrive.y })],
  [C13C_OBJ.village]: [at(C13C_MAP.field, F.tower[0]), at(C13C_MAP.tower1, TP[0].lever, C13C_MARK.lever1), at(C13C_MAP.tower1, TP[0].up[0]),
    at(C13C_MAP.tower2, { x: TP[1].scene.x, y: TP[1].scene.y + 5 })],
  [C13C_OBJ.monkeys]: [at(C13C_MAP.tower2, TP[1].up[0]), at(C13C_MAP.tower3, TP[2].lever, C13C_MARK.lever3), at(C13C_MAP.tower3, TP[2].up[0]), at(C13C_MAP.tower4, TP[3].lever, C13C_MARK.lever4),
    at(C13C_MAP.tower4, TP[3].up[0]), at(C13C_MAP.top, { x: TOP_POS13C.scene.x + 6, y: TOP_POS13C.scene.y })],
  [C13C_OBJ.witch]: [at(TOWN, { x: P.kingScene.x + 2, y: P.kingScene.y })],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH13C_OBJECTIVE_TALK = {
  [C13C_OBJ.start]: T4('大風車の北の、お城。王様に、話を聞こう。', '風の気持ちいい町だな！　お城へ、行こうぜ！',
    '都の外の村のことも、聞いてみましょう。', 'おうさまに、あいにいこう！'),
  [C13C_OBJ.king]: T4('都の南の門を出て、道の西。粉ひき村だ。', '風車の村か。様子を、見に行こうぜ！',
    '村の、風見じいさんを、探しましょう。', 'ふうしゃ、まわってないの？'),
  [C13C_OBJ.village]: T4('村の北の、荒れ野のさく。その奥が、たつまきの塔だ。', 'たつまきの塔へ、乗り込もうぜ！',
    '山の上の、金のくつも、気になりますね。', 'たつまき…とばされないかな？'),
  [C13C_OBJ.monkeys]: T4('レバーを引くと、足場の風が止まる。上へ進もう。', '塔のてっぺんまで、一気に行こうぜ！',
    '風車の羽を止める、レバーを、探してみましょう。', 'レバー、ぜんぶ、ひこう！'),
  [C13C_OBJ.witch]: T4('ウィンデルの、王の間へ。魔女と、一緒に。', '王様に、話をつけに行こうぜ！',
    '魔女の気持ち、きっと、伝わりますよ。', 'まじょさんと、いっしょ！'),
};

// ───── すすみぐあい（progress.js。story-c13.js が 国の クリアの 前だけ 出る 形に つつむ）─────
export const CH13C_PROGRESS = ['start', 'king', 'village', 'monkeys', 'witch'].map((k) => [C13C[k], C13C_OBJ[k]]);

// ───── 先回りクエスト「金のくつ」の クエストの 画面・地図の しるし（quest-targets.js の subQuests に たす）─────
//   うわさ（場面 3）の あと、見つける まで。国の クリアの あとは 出さない（見つける ことは できる）
//   クエストの 画面の「先回り」の 形は data/quests-v2.js の QV_PREP の c2（name が 同じ。メニューの たのまれごとの 一らんには 出さない）
export const C13C_BOOTS_QUEST = '金のくつ';
export function c13cSubQuests(c, f) {
  if (!f(C13C.village) || f(C13C_MARK.boots) || f(C13C.act3)) return [];
  return [{ name: C13C_BOOTS_QUEST, who: 'c13c_boots_glint', ready: false, text: '山の上のほこらで、金のくつを探そう',
    hint: `西の山道の、北東の山。山道を、上った先の、古いほこらに、${C13C_BOOTS_NAME}が、あるらしい。（行かなくても、先へ進める）` }];
}

// ───── story-c13.js の applyCh13 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C13C_OPEN）/ act3Obj … 国の クリアの あとの 目標
export function applyCh13c(SCRIPTS, STORY_SCRIPTS, { title = c13cTitleSteps, open = false, act3Obj = kingdomsObjective } = {}) {
  Object.assign(SCRIPTS, c13cScripts(title, open, act3Obj));
  for (const id of CH13C_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
  // 王（場面 2・6 の つづき）は、幕が 開いた あとだけ みんなで 見る
  if (open) STORY_SCRIPTS.add('c13c_king');
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 2階の とびらの 前 / ボス … 塔の 上
mergeBossHints({}, {
  retry: { [C13C_BATTLE.monkeys]: 'c13c_monkeys_event', [C13C_BATTLE.witch]: 'c13c_witch_event' },
  who: { [C13C_BATTLE.monkeys]: NO, [C13C_BATTLE.witch]: NO },
});
export { PEAK_POS13C };
