// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第2幕「明かりの国」（第125回 A班: 世界と 物語）の だいほん
// （data/story-c13.js の applyCh13 で まぜる。applyCh13b）
// ※ ネタバレ注意（docs/plan-part4.md の 12）
// 0 水の 都の 北の 門 → 北の 暗い 道 → 灯りの都 ランプール（題の 画面・門の 外の 子。c13b_start）
//   → 2 城の ルミエラ女王（光は かべの 中に・夜の 伯爵。c13b_queen）→ 3 よいやみ村（こわがる 子・ともしびばあさん・森の 門の かぎ・
//   朝日のかけらの うわさ。c13b_village）→ 4 伯爵の 城 1〜4階（燭台・中ボス c13b_franken）→ 5 塔の 上（ボス c13b_dracul。たおさない）
//   → 6 夜を わけあう（女王の 間 → よいやみ村。星見の 時間・約束の しるし。c13_act2）
// 先回りクエスト「朝日のかけら」（より道 2.0 の C）: 場面 3 の うわさ → 東の 崖の 上 → だいじな 物 c13b_dawn。行かなくても 先へ 進める
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c13b-flags.js の C13B_TRACKS）
// ※ story.js・story-c12*.js・story-c13.js を import しない（story-c13.js から 読まれる。幕が 開いて いるかは applyCh13b の 引数で もらう）
// ※ 守る こと（12-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品・人物の 名前を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
import { C13B, C13B_ACT0, C13B_TRACKS, C13B_BATTLE, C13B_DAWN_ITEM } from '../maps/c13b-flags.js';
import { C13A } from '../maps/c13a-flags.js';
import {
  C13B_MAP, C13B_MARK, C13B_QUEEN, C13B_BOSS_SHORT, C13B_GATEKEEPER_SHORT, C13B_GRANNY, C13B_BOSS_MON, C13B_CAPITAL, C13B_PROMISE_ITEM, C13B_DAWN_NAME,
} from '../maps/c13b-names.js';
import { CAPITAL_NORTH13B, FIELD_POS13B, TOWN_POS13B, VILLAGE_POS13B, CLIFF_POS13B, CASTLE_POS13B, TOWER_POS13B } from '../maps/c13b-rows.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { kingdomsObjective } from './c13-kingdoms.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';
import { innSteps } from './inn.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const QU = C13B_QUEEN;
const DR = C13B_BOSS_SHORT;
const FB = C13B_GATEKEEPER_SHORT;
const GN = C13B_GRANNY;
const SOL = '城の兵士';
const GIRL = '町のむすめ';
const VKID = 'よいやみ村の子ども';
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const TOWN = C13B_MAP.town;

// ───── 題の 画面（12-1 の 場面 0）─────
export const C13B_TITLE = { chapter: '第2章　四つの王国', act: '第2幕　明かりの国' };
export const c13bTitleSteps = () => [['chapter', C13B_TITLE.chapter, C13B_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ。幕の 中だけ … 国の クリアの あとは data/c13-kingdoms.js）─────
export const C13B_OBJ = {
  start: 'お城のルミエラ女王に、会いに行こう',
  queen: 'かべの外の、よいやみ村へ行こう',
  village: '村の北の森の奥、伯爵の城へ行こう',
  franken: '伯爵の城を上って、塔の上を目指そう',
  dracul: 'ランプールの、女王の間へもどろう',
};
export const C13B_OBJ_ALL = Object.values(C13B_OBJ);
// has … フラグが あるか。国の クリアの あとは「四つの王国をめぐろう（残り：…）」
export function objective13b(has) {
  if (has(C13B.act2)) return kingdomsObjective(has);
  for (const k of ['dracul', 'franken', 'village', 'queen', 'start']) if (has(C13B[k])) return C13B_OBJ[k];
  return kingdomsObjective(has);
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective13b((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント（燭台も みんなで 見る … とびらは リーダーの フラグ）
export const CH13B_STORY_SCRIPTS = ['c13b_start_event', 'c13b_queen_event', 'c13b_village_event', 'c13b_inside_event', 'c13b_franken_event', 'c13b_dracul_event',
  'c13b_share_event', 'c13b_candle1', 'c13b_candle3', 'c13b_candle4'];

// ───── 0〜1 灯りの都へ（ランプールの 西の 門）─────
function startScene(title) {
  const K = { x: 4, y: 18 };
  return [
    ['bgm', null],
    ...N('暗い道を、ぬけると…\n高いかべの、すきまから、光が、もれていた。'),
    ['bgm', C13B_TRACKS.open],
    ...title(),
    ['bgm', C13B_TRACKS.town],
    ...N('かべの中は、昼のように、明るい！\n大きな灯台の火が、町を、照らしている。'),
    ['actor', 'girl_0', { sprite: 'girl', x: 4.5, y: 14.5, dir: 'left' }],
    ...S(GIRL, 'ようこそ、灯りの都ランプールへ！\nここは、夜でも、明るいのよ。'),
    ...S(SP, 'わあ…まぶしい！\nお日様が、出てるみたい！'),
    ...S(GIRL, 'かべの外は、ずっと、夜なの。\nだから、光は、かべの中に、集めてるの。'),
    ['remove', 'girl_0'],
    ['sfx', 'run'],
    ['actor', 'vkid_0', { sprite: 'boy', x: K.x + 0.5, y: K.y + 0.5, dir: 'up' }],
    ['actor', 'sol_0', { sprite: 'palace_guard', x: K.x + 1.5, y: K.y + 0.5, dir: 'left' }],
    ['look', K.x + 1, K.y],
    ...S(VKID, '…中は、明るいなあ。\nうちの村は、真っ暗なのに。'),
    ...S(SOL, 'こら、よいやみ村の子か。\n光は、かべの外に、出せない決まりだ。'),
    ...S(VKID, '…。'),
    ['remove', 'vkid_0'], ['remove', 'sol_0'],
    ['look'],
    ...S(NO, '…かべの外の村は、\n真っ暗なのか。'),
    ...S(SP, 'ここは、こんなに、明るいのに…。'),
    ...S(NO, '女王様に、話を、聞いてみよう。\nお城は、大灯台の、北だ。'),
    ['flag', C13B.start], ['sync'],
    ['objective', C13B_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 2 女王の 話（城）─────
function queenScene() {
  const K = TOWN_POS13B.queen;
  return [
    ['bgm', null],
    ['look', K.x + 1, K.y + 1],
    ...S(QU, 'ようこそ、旅の方。\nわたくしが、この国の女王、ルミエラです。'),
    ['bgm', C13B_TRACKS.town],
    ...S(SP, '女王様。かべの外の、村の子が、\n暗くて、こわいって…。'),
    ...S(QU, '…光は、かべの中に、集める。\nそれが、この国の、決まりです。'),
    ...S(NO, 'どうして、そんな決まりを？'),
    ...S(QU, '外に、光を出せば…\n夜の伯爵が、やって来るのです。'),
    ...S(QU, '昔、伯爵は、こうもりの群れと、\n国じゅうの、明かりを、消して回りました。'),
    ...S(QU, 'それから、わたくしたちは、\n高いかべの中で、光を、守ってきたのです。'),
    ['sfx', 'run'],
    ['actor', 'sol_q', { sprite: 'palace_guard', x: K.x + 1.5, y: K.y + 5.5, dir: 'up' }],
    ...S(SOL, '女王様！　森の奥の、古い城に、\nまた、明かりが、ともりました！'),
    ...S(QU, '…伯爵が、目を、さましたのですね。'),
    ['remove', 'sol_q'],
    ...S(QU, '旅の方、お願いです。\n伯爵の城を、見てきてください。'),
    ...S(QU, '城は、よいやみ村の、北。\n暗闇の森の、奥にあります。'),
    ...S(QU, '森の門の、かぎは、村の、\nともしびばあさんが、持っています。'),
    ['flag', C13B.queen], ['sync'],
    ['look'],
    ['objective', C13B_OBJ.queen],
    ['bgm', 'resume'],
  ];
}
function queenTalk(x) {
  if (x.flag(C13B.act2)) return S(QU, '光と夜を、分け合う。\n…星見の時間が、楽しみです。');
  if (x.flag(C13B.dracul)) return [];
  if (x.flag(C13B.village)) return S(QU, '伯爵の城は、暗闇の森の、奥。\n…どうか、気をつけて。');
  if (x.flag(C13B.queen)) return S(QU, 'よいやみ村の、ともしびばあさんに、\n森の門の、かぎを、借りてください。');
  if (x.flag(C13B.start)) return queenScene();
  return S(QU, 'わたくしが、この国の女王です。');
}

// ───── 3 よいやみ村（こわがる 子・ともしびばあさん・森の 門の かぎ・朝日のかけらの うわさ）─────
function villageScene() {
  const P = VILLAGE_POS13B;
  const A = P.arrive;
  return [
    ['bgm', null],
    ...N('よいやみ村は、真っ暗だ。\n星明かりだけが、頼りだ。'),
    ['bgm', C13B_TRACKS.village],
    ['actor', 'vk_a', { sprite: 'boy', x: A.x - 2.5, y: A.y + 0.5, dir: 'right' }],
    ['actor', 'vk_b', { sprite: 'girl', x: A.x - 2.5, y: A.y + 1.5, dir: 'right' }],
    ['look', A.x - 2, A.y],
    ...S(VKID, '…だれ？\nこうもりじゃ、ないよね…？'),
    ...S(SP, 'こわくないよ。\n旅の、者だよ。'),
    ...S(VKID, '夜は、真っ暗で、こわいの。\n都の光は、ここまで、届かないんだ。'),
    ['actor', 'gn_a', { sprite: 'onsen_granny', x: A.x - 3.5, y: A.y - 0.5, dir: 'right' }],
    ...S(GN, 'ほっほ。旅の人かい。\nわしは、ともしびばあさんじゃ。'),
    ...S(NO, '伯爵の城へ、行きたいんです。\n森の門の、かぎを、貸してください。'),
    ...S(GN, '伯爵の城へ…？\nそうかい、そうかい。'),
    ['sfx', 'key'],
    ...N('森の門の、かぎを、預かった。'),
    ...S(GN, '門は、村を出て、すぐ北じゃ。\n森の奥に、伯爵の城が、ある。'),
    ...S(GN, 'それから、もう一つ。\n昔からの、言い伝えじゃ。'),
    ...S(GN, '伯爵は、朝日が、にがて。\nまぶしい光に、弱いそうじゃ。'),
    ...S(GN, '東の崖の上に、「朝日のかけら」が、\n落ちていると、聞いたことがある。'),
    ...S(GN, '行かなくても、城へは、行ける。\nじゃが、持っていれば、きっと、役に立つ。'),
    ...S(NO, '東の崖…北の暗い道の、\n南東の山だな。'),
    ...S(SP, '寄り道、していく？\nどっちでも、いいよね。'),
    ['remove', 'vk_a'], ['remove', 'vk_b'], ['remove', 'gn_a'],
    ['flag', C13B.village], ['sync'],
    ['look'],
    ['objective', C13B_OBJ.village],
    ['bgm', 'resume'],
  ];
}
function grannyTalk(x) {
  if (x.flag(C13B.act2)) return S(GN, '明かりも、星も、両方、見える。\n…ぜいたくな、夜じゃのう。');
  if (x.flag(C13B_MARK.dawn)) return S(GN, 'おお、朝日のかけらを、見つけたかい。\n暖かい、光じゃのう。');
  if (x.flag(C13B.village)) return S(GN, '朝日のかけらは、東の崖の上じゃ。\n北の暗い道の、南東の山じゃよ。');
  return S(GN, 'この村は、ずっと、真っ暗でな。\n…星だけは、よう、見えるがの。');
}

// ───── 先回りクエスト: 朝日のかけら（東の 崖の 上）─────
function dawnSteps() {
  return [
    ...N('崖の上に、たどりついた。\n東の空が、少しずつ、白んでいく。'),
    ...N('足元で、何かが、きらりと、光った。'),
    ['item', C13B_DAWN_ITEM, 1],
    ...S(SP, 'あったかい…！\nお日様の、光が、つまってるみたい。'),
    ...S(NO, 'これが、朝日のかけらか。\n伯爵との戦いで、役に立つかもしれない。'),
    ['flag', C13B_MARK.dawn], ['sync'],
  ];
}
const dawnGlint = (x) => (x.flag(C13B.village) && !x.flag(C13B_MARK.dawn) ? dawnSteps() : []);

// ───── 4 伯爵の 城（はじめて 入った・燭台・とびら・肖像画）─────
const insideSteps = () => [
  ...N('ほこりっぽい、古い城だ。\nろうそくの火が、ゆらゆら、ゆれている。'),
  ...S(SP, 'かべの、絵の人…\nこっちを、見てる…？'),
  ...S(NO, '火の消えた、燭台が、あるな。\n火を、ともせば、何か、起こるかも。'),
  ['flag', C13B_MARK.inside], ['sync'],
];
const candleSteps = (flag) => (x) => (x.flag(flag) ? N('燭台の火が、あかあかと、燃えている。') : [
  ['sfx', 'fire'],
  ...N('燭台に、火を、ともした！'),
  ['flag', flag], ['sync'],
  ['sfx', 'door'],
  ...N('ギギギ…\nどこかで、とびらの、開く音がした。'),
]);
const doorTalk = () => N('重い、とびらだ。\nびくとも、しない。');
const portraitTalk = (x) => N(x.flag(C13B.act2) ? '古い、肖像画だ。\n…よく見ると、少し、ほほえんでいる。' : '古い、肖像画だ。\nマントの紳士が、星空を、見上げている。');

// ───── 4 中ボス（城の 門番）─────
function frankenScene(first) {
  const B = CASTLE_POS13B[1].boss;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y],
    ...(first ? [
      ...N('ろうかの、奥。\n大きな、とびらの前に、だれかが、立っている。'),
      ...S(FB, 'ここは…通さない。\n伯爵さまの、邪魔を、するな。'),
      ['sfx', 'thunder'],
      ...N('頭の、ボルトが、ばちばちと、光った。'),
      ...S(NO, '城の、門番か…！'),
      ...S(FB, 'フランケボルト、門を、守る。\nずっと、ずっと、守ってきた。'),
    ] : [
      ...S(FB, '…また、来たな。\n通さない。'),
    ]),
    ['bgm', C13B_TRACKS.franken],
    ...showMon(C13B_BOSS_MON.franken),
    ['battle', C13B_BATTLE.franken],
    ['showMon', null],
    ['bgm', null],
    ...N('門番は、座りこんだまま、\nぽつりと、つぶやいた。'),
    ...S(FB, '伯爵さま…優しい、人。\nでも、ずっと、一人で、空を、見てる。'),
    ...S(SP, '…伯爵が、空を？'),
    ...S(FB, '上へ…行け。\n伯爵さまに、会ってやって、くれ。'),
    ...N('開いた、とびらの奥に、\n上へ続く、階段が、見える。'),
    ['flag', C13B.franken], ['sync'],
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 5 ボス（塔の 上。たおさない）→ 6 へ ─────
function draculScene(first, act2Obj, x) {
  const B = TOWER_POS13B.boss;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y],
    ...(first ? [
      ...N('塔の上。\n満天の、星空が、広がっている。'),
      ...N('マントを、ひるがえして…\nだれかが、振り返った。'),
      ...S(DR, '…だれだ。\nわたしの塔に、明かりを、持ちこむのは。'),
      ...S(NO, '夜の伯爵、ドラキュロンか！\nどうして、国の明かりを、消すんだ！'),
      ...S(DR, 'まぶしい光は、目が、いたいのだ！'),
      ...S(DR, 'わたしは、静かな夜が、好きなのだ。\n光など、いらぬ！'),
      ...S(SP, 'でも、村の子どもたちは、\n暗くて、こわいって、ないてるよ！'),
      ...S(DR, '…問答、無用！'),
    ] : [
      ...S(DR, 'また、来たのか。\n…まぶしいのは、ごめんだ！'),
    ]),
    ...showMon(C13B_BOSS_MON.dracul),
    ['bgm', C13B_TRACKS.dracul],
    ['battle', C13B_BATTLE.dracul],
    ['showMon', null],
    ['bgm', null],
    ...showMon(C13B_BOSS_MON.hide),
    ...N('伯爵は、マントで、顔を、隠したまま…\n小さく、ふるえている。'),
    ...S(SP, '…伯爵さん。\n本当は、どうして、明かりを、消したの？'),
    ...S(DR, '…わたしの目は、光に、弱いのだ。\n明るいと、目が、いたくて、たまらない。'),
    ...S(DR, '暗い夜にしか、見えない物が、ある。\n…星だ。わたしは、星が、好きなのだ。'),
    ...S(DR, 'だが、町の明かりが、増えるたびに、\n星は、一つずつ、消えていった。'),
    ...S(DR, 'だから…明かりを、消して回った。\nこわがらせる、つもりは、なかった…。'),
    ...S(NO, '…星を、見たかった、だけなのか。'),
    ...S(SP, 'じゃあ、女王様に、話してみようよ！\nきっと、いい方法が、あるよ！'),
    ...S(DR, '…………。\n…うむ。'),
    ['showMon', null],
    ['flag', C13B.dracul], ['sync'],
    ['look'],
    ['fade', 'out'], ['teleport', TOWN, TOWN_POS13B.queenSpot.x + 0.5, TOWN_POS13B.queenSpot.y + 0.5, 'up'], ['fade', 'in'],
    ...shareSteps(act2Obj, x),
  ];
}

// ───── 6 夜を わけあう（女王の 間 → よいやみ村。星見の 時間）─────
// 約束の しるしは 女王の 間で（とちゅうで 切れても 2つめは わたさない）。村で 明かりが ともる 所で 国の クリア（c13_act2）
// x … 台本の ctx（しるしを もう 持って いるか・食べ物の国を クリアして いるか）
function shareSteps(act2Obj, x) {
  const Q = TOWN_POS13B.queenSpot;
  const V = VILLAGE_POS13B.stars;
  const signs = 2 + (x?.flag?.(C13A.act1) ? 1 : 0); // 水の国（第1章）・食べ物の国（クリアして いれば）・明かりの国
  return [
    ['bgm', C13B_TRACKS.town],
    ...N('灯りの都、女王の間。'),
    ['actor', 'dr_q', { sprite: 'c13b_dracul', x: Q.x + 2 + 0.5, y: Q.y + 0.5, dir: 'up' }],
    ['actor', 'qu_q', { sprite: 'c13b_queen', x: Q.x + 1 + 0.5, y: Q.y - 3 + 0.5, dir: 'down' }],
    ['look', Q.x + 1, Q.y - 1],
    ...S(QU, 'あなたが…夜の伯爵…！'),
    ...S(DR, '…女王よ。\n明かりを、消して回って、すまなかった。'),
    ...S(SP, '伯爵さんは、星が、見たかったの。\n明るすぎると、目が、いたいんだって。'),
    ...S(QU, '…そうだったのですか。'),
    ...S(QU, 'わたくしも、伯爵を、こわがって、\n光を、かべの中に、閉じ込めていました。'),
    ...S(QU, 'かべの外の、村の子どもたちは、\n暗い夜に、ふるえていたのに…。'),
    ...S(QU, '…決めました。\n光を、かべの外にも、分けましょう。'),
    ...S(QU, 'そして、夜中の、少しの時間だけ、\n国じゅうの、明かりを、消すのです。'),
    ...S(QU, 'みんなで、星を見る…\n「星見の時間」です。'),
    ...S(DR, '…星見の、時間…。'),
    ...(x?.has?.(C13B_PROMISE_ITEM) ? [] : [
      ...S(QU, '旅の方。\nこれを、受け取ってください。'),
      ['item', C13B_PROMISE_ITEM, 1],
      ...S(QU, '約束のしるしです。\n光と夜を、分け合う、約束の。'),
    ]),
    ['remove', 'dr_q'], ['remove', 'qu_q'],
    ['fade', 'out'], ['teleport', C13B_MAP.village, V.x + 0.5, V.y + 0.5, 'up'], ['fade', 'in'],
    ...N('よいやみ村に、都から、\n明かりが、運ばれてきた。'),
    ['sfx', 'sparkle'],
    ...N('ぽっ、ぽっ、ぽっ…\n村の灯ろうに、明かりが、ともった！'),
    ['flag', C13B.act2], ['sync'],
    ['actor', 'vk_s', { sprite: 'boy', x: V.x - 1 + 0.5, y: V.y - 1 + 0.5, dir: 'down' }],
    ['actor', 'gn_s', { sprite: 'onsen_granny', x: V.x + 2 + 0.5, y: V.y - 1 + 0.5, dir: 'down' }],
    ['actor', 'dr_s', { sprite: 'c13b_dracul', x: V.x + 1 + 0.5, y: V.y + 1 + 0.5, dir: 'up' }],
    ['look', V.x, V.y - 1],
    ...S(VKID, 'わあ…！\n明るい…！'),
    ...S(GN, 'ほっほ…何十年ぶりかのう。\n村に、明かりが、もどった。'),
    ['bgm', C13B_TRACKS.stars],
    ...N('そして、夜中。\n都も、村も、明かりが、そっと、消された。'),
    ...N('…空いっぱいに、星が、またたいた。'),
    ...S(DR, '…ああ。\nなんと、美しい…。'),
    ...S(VKID, 'すごい…！\n暗いのも、こわくないや！'),
    ...S(SP, '星見の時間、すてきだね！'),
    ...S(NO, `光と夜を、分け合う…\nこれで、しるしは、${signs === 3 ? '三つめ' : '二つめ'}だ。`),
    ...S(SP, 'ほかの国にも、\n行ってみたいね！'),
    ['remove', 'vk_s'], ['remove', 'gn_s'], ['remove', 'dr_s'],
    ['look'],
    ['call', async (run) => { await run.runSteps([['objective', act2Obj((f) => !!run.owner.char.flags?.[f])]]); }],
    ['bgm', 'resume'],
  ];
}

// ───── 人・しらべる 物 ─────
const guardTalk = (gate) => (x) => {
  if (x.flag(C13B.act2)) return S(SOL, '夜中の、星見の時間。\nおれも、毎晩、空を、見上げるんだ。');
  return S(SOL, gate ? 'ここは、ルミエラ女王様の、お城だ。' : '女王様の、前だ。\n失礼の、ないように。');
};
const forestGateTalk = () => [
  ...N('古い、鉄の門だ。\nかたく、かぎが、かかっている。'),
  ...S(NO, '森の奥へは、ここを、通るのか…。'),
];
const northGuardTalk = () => S('北の門の番兵', '北の道の先は、灯りの都ランプール。\n…外は、ずっと、夜なんだそうだ。');
const beaconTalk = (x) => N(x.flag(C13B.act2) ? '大灯台の火だ。\n夜中には、そっと、小さくなるそうだ。' : '大灯台の、大きな火だ。\nまぶしくて、目を、開けていられない。');
const lanternTalk = (x) => N(x.flag(C13B.act2) ? '大きな灯ろうに、\n優しい明かりが、ともっている。' : '大きな灯ろうだ。\n火は、ずっと、消えたままらしい。');
const draculTownTalk = () => S(DR, '星見の時間は、素晴らしい。\n…まぶしいのは、まだ、少し、にがてだが。');
const lampmanTalk = (x) => S('ランプ屋のおじいさん', x.flag(C13B.act2) ? 'よいやみ村へ、ランプを、届けたよ。\nみんな、喜んでくれた！' : 'ランプなら、山ほど、あるのに。\nかべの外へは、売れない、決まりでな。');
const TFOLK = [
  ['ランプのおじさん', (x) => (x.flag(C13B.act2) ? '夜中に、明かりを、消すと…\n星って、こんなに、あったんだなあ。' : '町じゅうの、ランプを、ともすのが、\nわしの仕事さ。夜も、昼みたいだろう？')],
  ['町の子ども', (x) => (x.flag(C13B.act2) ? '伯爵って、星が、好きなんだって！\nぼくも、星の名前、覚えるんだ。' : '夜の伯爵って、知ってる？\nこうもりに、なるんだって！')],
  ['町のむすめ', (x) => (x.flag(C13B.act2) ? 'かべの外にも、明かりが、ともったの。\nなんだか、うれしいわ。' : 'かべの中は、明るくて、安心。\n…外のことは、あまり、考えないの。')],
  ['旅の吟遊詩人', () => '大陸には、四つの王国がある。\nどこから、めぐっても、いいのさ。'],
  ['灯台守', (x) => (x.flag(C13B.act2) ? '星見の時間には、大灯台の火も、\nそっと、小さくするんだ。' : '大灯台の火は、一度も、消えたことがない。\n…町の、ほこりさ。')],
  ['町のおばさん', (x) => (x.flag(C13B.act2) ? '明るい町も、いいけれど…\n星空も、いいものねえ。' : '昔は、空に、星が、たくさん、見えたのよ。\n…今は、明るすぎて、見えないけど。')],
];
const VFOLK = [
  ['こわがりの子ども', (x) => (x.flag(C13B.act2) ? '灯ろうが、ついたから、\nもう、こわくないよ！' : '夜は、こわいよう…。\nこうもりが、来るかもしれない。')],
  ['こわがりの子ども', (x) => (x.flag(C13B.act2) ? '星見の時間、大好き！\nあの、明るい星は、なんて名前かな。' : '都は、いいなあ。\nずっと、明るいんだもん。')],
  ['小さな子ども', (x) => (x.flag(C13B.act2) ? '伯爵の、おじちゃん、\n星の話を、してくれたよ！' : '…真っ暗。\nなんにも、見えないよ。')],
  ['よいやみ村のおばさん', (x) => (x.flag(C13B.act2) ? '都の女王様が、明かりを、\n分けてくださったのよ。' : '都の門は、明かりを、外へ、出さないの。\nずっと、暗い、暮らしでね…。')],
  ['よいやみ村のおじいさん', (x) => (x.flag(C13B.act2) ? '明かりの下で、星を、待つ。\n…いい、夜じゃ。' : '昔は、都と村で、\n一緒に、灯ろうを、ともしたもんじゃ。')],
];
const vchiefTalk = (x) => S('よいやみ村のおじさん', x.flag(C13B.act2) ? '夜中の、星見の時間には、\n村じゅうで、原っぱに、ねころぶんだ。' : '村の灯ろうは、もう、何年も、\n消えたままさ。油も、ないしな。');

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c13b-flags.js の PART4_C13B_OPEN）。false の 間は 都に 着いても 始まらない
//   act2Obj … 国の クリアの あとの 目標（(has) => 文。data/c13-kingdoms.js の kingdomsObjective）
export function c13bScripts(title, open, act2Obj = kingdomsObjective) {
  const going = (x) => open && x.flag(C13B_ACT0);
  const out = {
    c13b_start_event: (x) => (going(x) && !x.flag(C13B.start) ? startScene(title) : []),
    c13b_queen_event: (x) => (open && x.flag(C13B.start) && !x.flag(C13B.queen) ? queenScene() : []),
    c13b_queen: (x) => (open ? (x.flag(C13B.dracul) && !x.flag(C13B.act2) ? shareSteps(act2Obj, x) : queenTalk(x)) : S(QU, 'わたくしが、この国の女王です。')),
    c13b_guard1: guardTalk(true),
    c13b_guard2: guardTalk(false),
    c13b_arms: () => [['shop', 'c13b_town_arms']],
    c13b_tools: () => [['shop', 'c13b_town_tools']],
    c13b_inn: (x) => innSteps('宿屋のおかみ', 900, x),
    c13b_lampman: lampmanTalk,
    c13b_beacon: beaconTalk,
    c13b_north_guard: northGuardTalk,
    ...Object.fromEntries(TFOLK.map(([who, fn], i) => [`c13b_tfolk${i + 1}`, (x) => S(who, fn(x))])),
    c13b_village_event: (x) => (open && x.flag(C13B.queen) && !x.flag(C13B.village) ? villageScene() : []),
    c13b_granny: grannyTalk,
    c13b_vchief: vchiefTalk,
    ...Object.fromEntries(VFOLK.map(([who, fn], i) => [i < 3 ? `c13b_vkid${i + 1}` : `c13b_vfolk${i - 2}`, (x) => S(who, fn(x))])),
    c13b_lantern: lanternTalk,
    c13b_forest_gate: forestGateTalk,
    c13b_dawn_glint: dawnGlint,
    c13b_inside_event: (x) => (x.flag(C13B.village) && !x.flag(C13B_MARK.inside) ? insideSteps() : []),
    c13b_candle1: candleSteps(C13B_MARK.candle1),
    c13b_candle3: candleSteps(C13B_MARK.candle3),
    c13b_candle4: candleSteps(C13B_MARK.candle4),
    c13b_door: doorTalk,
    c13b_portrait: portraitTalk,
    c13b_franken_event: (x) => (x.flag(C13B.village) && !x.flag(C13B.franken) ? frankenScene(!seenTalk(x, 'franken')) : []),
    c13b_dracul_event: (x) => (x.flag(C13B.franken) && !x.flag(C13B.dracul) ? draculScene(!seenTalk(x, 'dracul'), act2Obj, x) : []),
    c13b_share_event: (x) => (x.flag(C13B.dracul) && !x.flag(C13B.act2) ? shareSteps(act2Obj, x) : []),
    c13b_dracul_town: draculTownTalk,
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c13b_franken_event', 'c13b_dracul_event']) {
    const f = out[k], key = k.includes('franken') ? 'franken' : 'dracul';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { franken: '__c13bFrankenSeen', dracul: '__c13bDraculSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const P = TOWN_POS13B, CP = CASTLE_POS13B, F = FIELD_POS13B, V = VILLAGE_POS13B;
// 国の 目標「四つの王国をめぐろう（残り：…明かりの国…）」の 行き先（data/story-c13.js が まぜる）
export const CH13B_GO_TARGETS = [at(C13B_CAPITAL, CAPITAL_NORTH13B[0]), at(C13B_MAP.field, F.town[0]), at(TOWN, { x: P.scene.x + 1, y: P.scene.y + 2 })];
// unless … もう すんだ 所（火を つけた 燭台など）には しるしを 出さない（第135回 F3。森の門・さくは、この 目標の 時には もう 開いて いるので 行き先に 入れない）
export const CH13B_OBJECTIVE_TARGETS = {
  [C13B_OBJ.start]: [at(TOWN, { x: P.queenScene.x + 2, y: P.queenScene.y })],
  [C13B_OBJ.queen]: [at(C13B_MAP.field, F.village[0]), at(C13B_MAP.village, { x: V.scene.x + 1, y: V.arrive.y })],
  [C13B_OBJ.village]: [at(C13B_MAP.field, F.castle[0]), at(C13B_MAP.castle1, CP[0].candle, C13B_MARK.candle1), at(C13B_MAP.castle1, CP[0].up[0]),
    at(C13B_MAP.castle2, { x: CP[1].scene.x, y: CP[1].scene.y + 5 })],
  [C13B_OBJ.franken]: [at(C13B_MAP.castle2, CP[1].up[0]), at(C13B_MAP.castle3, CP[2].candle, C13B_MARK.candle3), at(C13B_MAP.castle3, CP[2].up[0]), at(C13B_MAP.castle4, CP[3].candle, C13B_MARK.candle4),
    at(C13B_MAP.castle4, CP[3].up[0]), at(C13B_MAP.tower, { x: TOWER_POS13B.scene.x + 6, y: TOWER_POS13B.scene.y })],
  [C13B_OBJ.dracul]: [at(TOWN, { x: P.queenScene.x + 2, y: P.queenScene.y })],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH13B_OBJECTIVE_TALK = {
  [C13B_OBJ.start]: T4('大灯台の北の、お城。女王様に、話を聞こう。', 'まぶしい町だな！　お城へ、行こうぜ！',
    'かべの外の村のことも、聞いてみましょう。', 'じょおうさまに、あいにいこう！'),
  [C13B_OBJ.queen]: T4('都の西の門を出て、道の西。よいやみ村だ。', '真っ暗な村か。明かりを、持っていこうぜ！',
    '村の、ともしびばあさんを、探しましょう。', 'くらいの、ちょっと、こわいよう。'),
  [C13B_OBJ.village]: T4('村の北の、森の門。その奥が、伯爵の城だ。', '伯爵の城へ、乗り込もうぜ！',
    '東の崖の、朝日のかけらも、気になりますね。', 'おしろ…おばけ、でないかな？'),
  [C13B_OBJ.franken]: T4('燭台に、火をともすと、とびらが開く。上へ進もう。', '塔のてっぺんまで、一気に行こうぜ！',
    '消えた燭台を、探してみましょう。', 'ろうそく、ぜんぶ、つけよう！'),
  [C13B_OBJ.dracul]: T4('ランプールの、女王の間へ。伯爵と、一緒に。', '女王様に、話をつけに行こうぜ！',
    '伯爵の気持ち、きっと、伝わりますよ。', 'はくしゃくさんと、いっしょ！'),
};

// ───── すすみぐあい（progress.js。story-c13.js が 国の クリアの 前だけ 出る 形に つつむ）─────
export const CH13B_PROGRESS = ['start', 'queen', 'village', 'franken', 'dracul'].map((k) => [C13B[k], C13B_OBJ[k]]);

// ───── 先回りクエスト「朝日のかけら」の クエストの 画面・地図の しるし（quest-targets.js の subQuests に たす）─────
//   うわさ（場面 3）の あと、見つける まで。国の クリアの あとは 出さない（見つける ことは できる）
export const C13B_DAWN_QUEST = '朝日のかけら';
export function c13bSubQuests(c, f) {
  if (!f(C13B.village) || f(C13B_MARK.dawn) || f(C13B.act2)) return [];
  return [{ name: C13B_DAWN_QUEST, who: 'c13b_dawn_glint', ready: false, text: '東の崖の上で、朝日のかけらを探そう',
    hint: `北の暗い道の、南東の山。山道を、上った先に、${C13B_DAWN_NAME}が、落ちているらしい。（行かなくても、先へ進める）` }];
}

// ───── story-c13.js の applyCh13 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C13B_OPEN）/ act2Obj … 国の クリアの あとの 目標
export function applyCh13b(SCRIPTS, STORY_SCRIPTS, { title = c13bTitleSteps, open = false, act2Obj = kingdomsObjective } = {}) {
  Object.assign(SCRIPTS, c13bScripts(title, open, act2Obj));
  for (const id of CH13B_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
  // 女王（場面 2・6 の つづき）は、幕が 開いた あとだけ みんなで 見る
  if (open) STORY_SCRIPTS.add('c13b_queen');
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 2階の とびらの 前 / ボス … 塔の 上
mergeBossHints({}, {
  retry: { [C13B_BATTLE.franken]: 'c13b_franken_event', [C13B_BATTLE.dracul]: 'c13b_dracul_event' },
  who: { [C13B_BATTLE.franken]: NO, [C13B_BATTLE.dracul]: NO },
});
export { CLIFF_POS13B };
