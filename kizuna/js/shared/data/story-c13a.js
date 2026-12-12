// 第4部「まだ見ぬ大陸 ― 四つの王国」第2章「四つの王国」第1幕「食べ物の国」（第124回 A班: 世界と 物語）の だいほん
// （data/story-c13.js の applyCh13 で まぜる。applyCh13a）
// ※ ネタバレ注意（docs/plan-part4.md の 11）
// 0 水の 都の 東の 門 → 実りの道 → 実りの国 ハーベスタ（題の 画面・門の 外の 村の 子。c13a_start）
//   → 1 収穫まつりの 料理くらべ（えらぶ だけ。家族の 料理人・五つ星シェフが いると せりふが かわる。c13a_festa）
//   → 2 城の ハーベスタ王（むかし ぬすまれた 話。大食料庫が 開く。c13a_king）→ 3 大食料庫 地下1〜3階（中ボス c13a_snack）
//   → 4 森の 洞窟（ボス c13a_grincho。たおさない。ひとりぼっちの 話）→ 5 わけあう ごちそう（南の 大門・約束の しるし。c13_act1）
// 戦いの 中み・品・ヒントの 文は B班。曲は F班（id は maps/c13a-flags.js の C13A_TRACKS）
// ※ story.js・story-c12*.js・story-c13.js を import しない（story-c13.js から 読まれる。幕が 開いて いるかは applyCh13a の 引数で もらう）
// ※ 守る こと（11-0・テストで 見る）:
//   ・カイは 出さない。第1部・第2部の ひみつに ふれない・その 名前を 出さない
//   ・もとの 作品・人物の 名前を 使わない。新しい なぞの しくみは 入れない。せりふは 1行 32字・2行 まで
import { C13A, C13A_ACT0, C13A_TRACKS, C13A_BATTLE } from '../maps/c13a-flags.js?v=fe13f94bb44c';
import {
  C13A_MAP, C13A_MARK, C13A_KING, C13A_BOSS_SHORT, C13A_SNACK_NAMES, C13A_HOST, C13A_CHIEF, C13A_BOSS_MON, C13A_CAPITAL, C13A_PROMISE_ITEM,
} from '../maps/c13a-names.js?v=fe13f94bb44c';
import { CAPITAL_EAST13A, ROAD_POS13A, TOWN_POS13A, STORE_POS13A, CAVE_POS13A } from '../maps/c13a-rows.js?v=fe13f94bb44c';
import { SPICA_NAME } from '../maps/c9a-flags.js?v=fe13f94bb44c';
import { kingdomsObjective } from './c13-kingdoms.js?v=fe13f94bb44c';
import { MONSTERS } from './monsters.js?v=fe13f94bb44c';
import { mergeBossHints } from './boss-hints.js?v=fe13f94bb44c';
import { innSteps } from './inn.js?v=fe13f94bb44c';
import { lineMember } from './fq-common.js?v=fe13f94bb44c';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const KI = C13A_KING;
const GR = C13A_BOSS_SHORT;
const HO = C13A_HOST;
const [PA, MO, PE] = C13A_SNACK_NAMES;
const SOL = '城の兵士';
const GIRL = '町のむすめ';
const VKID = 'ワラビ村の子ども';
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const TOWN = C13A_MAP.town;

// ───── 題の 画面（11-1 の 場面 0）─────
export const C13A_TITLE = { chapter: '第2章　四つの王国', act: '第1幕　食べ物の国' };
export const c13aTitleSteps = () => [['chapter', C13A_TITLE.chapter, C13A_TITLE.act]];

// ───── 目標の 文（ネタバレしない。場所と しくみだけ。幕の 中だけ … 国の クリアの あとは data/c13-kingdoms.js）─────
export const C13A_OBJ = {
  start: '収穫まつりの広場で、料理比べに出よう',
  festa: 'お城のハーベスタ王に、会いに行こう',
  king: '町の北東の大食料庫へ。地下へ進もう',
  snack: '実りの道の北、どんぐりの森の洞窟へ行こう',
  grincho: 'ハーベスタの、収穫まつりの広場へもどろう',
};
export const C13A_OBJ_ALL = Object.values(C13A_OBJ);
// has … フラグが あるか。国の クリアの あとは「四つの王国をめぐろう（残り：…）」
export function objective13a(has) {
  if (has(C13A.act1)) return kingdomsObjective(has);
  for (const k of ['grincho', 'snack', 'king', 'festa', 'start']) if (has(C13A[k])) return C13A_OBJ[k];
  return kingdomsObjective(has);
}
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective13a((f) => !!run.owner.char.flags?.[f])]]); }];

// パーティー全員で 見る イベント
export const CH13A_STORY_SCRIPTS = ['c13a_start_event', 'c13a_king_event', 'c13a_inside_event', 'c13a_snack_event', 'c13a_grincho_event', 'c13a_share_event'];

// ───── 0 実りの国へ（ハーベスタの 西の 門）─────
function startScene(title) {
  const K = { x: 4, y: 18 };
  return [
    ['bgm', null],
    ...N('麦畑の道を、ぬけると…\n大きな町の、門が、見えてきた。'),
    ['bgm', C13A_TRACKS.open],
    ...title(),
    ['bgm', C13A_TRACKS.town],
    ...N('いいにおいが、町じゅうに、\nただよっている。'),
    ['actor', 'girl_0', { sprite: 'girl', x: 4.5, y: 14.5, dir: 'left' }],
    ...S(GIRL, 'ようこそ、実りの国ハーベスタへ！\n今日は、収穫まつりよ！'),
    ...S(SP, 'わあ…！\nごちそうの、屋台が、いっぱい！'),
    ...S(GIRL, '広場で、料理比べも、あるの。\n優勝すると、王様に、会えるのよ！'),
    ['remove', 'girl_0'],
    ['sfx', 'run'],
    ['actor', 'vkid_0', { sprite: 'boy', x: K.x + 0.5, y: K.y + 0.5, dir: 'up' }],
    ['actor', 'sol_0', { sprite: 'palace_guard', x: K.x + 1.5, y: K.y + 0.5, dir: 'left' }],
    ['look', K.x + 1, K.y],
    ...S(VKID, '…おなか、すいたよう。\nパン、ひとつだけで、いいから…。'),
    ...S(SOL, 'だめだ、だめだ。\n町の食べ物は、外に、出せない決まりだ。'),
    ...S(VKID, '…。'),
    ['remove', 'vkid_0'], ['remove', 'sol_0'],
    ['look'],
    ...S(NO, '…門の外の村は、\nおなかを、すかせているのか。'),
    ...S(SP, 'こんなに、ごちそうが、あるのに…。'),
    ...S(NO, 'まずは、広場の料理比べだ。\n優勝して、王様に、話を聞こう。'),
    ['flag', C13A.start], ['sync'],
    ['objective', C13A_OBJ.start],
    ['bgm', 'resume'],
  ];
}

// ───── 1 収穫まつりの 料理くらべ（えらぶ だけの 短い 遊び。いつも 勝てる）─────
// 家族の 料理人（料理人 → 三ツ星シェフ → 五つ星シェフ の 流れ）が パーティーに いると せりふが かわる
const COOK_ROOTS = ['cook'];
export const chefOf = (x) => lineMember(x.partyChars ? x.partyChars() : [x.c].filter(Boolean), COOK_ROOTS);
const JUDGE = 'まつりの審査員';
function contestScene(x) {
  const chef = chefOf(x);
  const five = chef?.job === 'five_star_chef';
  const cookName = chef ? chef.name : NO;
  const round = (ask, opts, answers) => ['choice', ask, opts, answers];
  return [
    ['bgm', C13A_TRACKS.contest],
    ['look', TOWN_POS13A.host.x + 1, TOWN_POS13A.host.y],
    ...S(HO, 'さあさあ、収穫まつりの、\n料理比べだよー！'),
    ...S(HO, 'お題は「実りの国の、ごちそう」！\n…おや、旅の人も、出るのかい？'),
    ...(chef ? [
      ...S(chef.name, '料理なら、任せて！\nとびきりの、一皿を、作るよ。'),
      ...(five ? S(chef.name, '五つ星の、腕前…\n見せる時が、来たね。') : []),
    ] : [
      ...S(NO, '料理か…。\nやったことは、あまり、ないけど。'),
      ...S(SP, 'わたしも、手伝う！\nみんなで、作ろう！'),
    ]),
    ['actor', 'judge_a', { sprite: 'oldman', x: TOWN_POS13A.judge[0].x + 0.5, y: TOWN_POS13A.judge[0].y + 0.5, dir: 'up' }],
    ['actor', 'judge_b', { sprite: 'woman', x: TOWN_POS13A.judge[1].x + 0.5, y: TOWN_POS13A.judge[1].y + 0.5, dir: 'up' }],
    ...N('台の上に、とれたての、野菜と、\n麦と、くだものが、ならんでいる。'),
    round('まずは、材料を、選ぼう。', ['とれたての、かぼちゃ', 'かたくなった、パン', 'ぴかぴかの、石'], [
      [...S(SP, 'かぼちゃ！\nあまくて、ほくほくだね！')],
      [...S(NO, 'スープに、ひたせば、\nおいしくなるかもな。')],
      [...N('…石は、食べられない。'), ...S(SP, 'かぼちゃに、しようよ！')],
    ]),
    round('どう、料理する？', ['ことこと、スープに', 'こんがり、焼く', 'そのまま、まるかじり'], [
      [...S(cookName, 'ことこと、ゆっくり、\nにこんでいこう。')],
      [...S(cookName, 'こんがり、いいにおい！')],
      [...S(SP, 'ま、まるかじり…？'), ...S(cookName, '…やっぱり、スープに、しよう。')],
    ]),
    round('最後の、ひと工夫は？', ['みんなで分けられる、大なべに', '一人分の、小さなお皿に', '隠し味に、森のハーブを'], [
      [...S(SP, 'おなべいっぱい！\nみんなで、食べられるね！')],
      [...S(cookName, 'きれいに、もりつけて…\nよし、できた！')],
      [...S(cookName, 'ハーブを、ひとつまみ…\nいい、かおりだ！')],
    ]),
    ['sfx', 'sparkle'],
    ...N('…できあがった！\n審査員が、ひとくち、食べる。'),
    ...(five ? [
      ...S(JUDGE, 'こ、この味は…！\nまさか、五つ星の、料理人…！？'),
      ...S(JUDGE, '口の中で、実りの国の、\n畑が、広がっていく…！'),
    ] : chef ? [
      ...S(JUDGE, 'この、包丁さばき…\nただ者では、ないな！'),
      ...S(JUDGE, '優しい味じゃ。\n作った人の、心が、伝わってくる。'),
    ] : [
      ...S(JUDGE, 'ふむ…少し、ふぞろいじゃが…\nみんなで、楽しく、作った味じゃ。'),
      ...S(JUDGE, 'こういう料理が、\n一番、おいしいのかもしれんのう。'),
    ]),
    ...S(HO, '優勝は…\n旅の、みなさーん！'),
    ...N('わあっと、広場が、わいた。'),
    ['remove', 'judge_a'], ['remove', 'judge_b'],
    ...S(HO, 'ごほうびは、なんと！\nハーベスタ王様との、お食事会だ！'),
    ...S(HO, 'お城は、広場の北だよ。\n王様が、お待ちだ！'),
    ['flag', C13A.festa], ['sync'],
    ['look'],
    ['objective', C13A_OBJ.festa],
    ['bgm', 'resume'],
  ];
}
const hostTalk = (x) => {
  if (x.flag(C13A.act1)) return S(HO, 'グリンチョも、村の子も、\nみんなで、まつりだ！');
  if (x.flag(C13A.festa)) return S(HO, '優勝、おめでとう！\nお城で、王様が、お待ちだよ。');
  if (!x.flag(C13A.start)) return S(HO, 'まつりの、準備中だよ！');
  return [
    ...S(HO, 'いらっしゃい！\n料理比べに、出るかい？'),
    ['choice', '料理比べに、出る？', ['出る', 'まだ、やめておく'], [contestScene(x), S(HO, 'いつでも、待ってるよ！')]],
  ];
};

// ───── 2 王の 話（城）─────
function kingScene() {
  const K = TOWN_POS13A.king;
  return [
    ['bgm', null],
    ['look', K.x + 1, K.y + 1],
    ...S(KI, 'おお、料理比べの、優勝者か！\nよう来た、よう来た！'),
    ...S(KI, 'わしが、この国の王じゃ。\nさあ、たんと、食べてくれ！'),
    ['bgm', C13A_TRACKS.town],
    ...N('テーブルいっぱいの、ごちそうだ。'),
    ...S(SP, '王様…門の外の、村の子が、\nおなかを、すかせてたよ。'),
    ...S(KI, '…む。'),
    ...S(KI, 'ごちそうは、国の外へは、出さぬ。\nそういう、決まりじゃ。'),
    ...S(NO, 'どうして、そんな決まりを？'),
    ...S(KI, '…昔は、わしらも、\n実りを、外の村と、分けておった。'),
    ...S(KI, 'ところが、ある冬…\n大食料庫の、ごちそうが、ぬすまれた。'),
    ...S(KI, 'ぬすんだのは、森の洞窟にすむ、\n「緑のグリンチョ」じゃ。'),
    ...S(KI, 'その冬、この国は、おなかを、すかせた。\nわしは、二度と、あんな思いは…。'),
    ['sfx', 'run'],
    ['actor', 'sol_k', { sprite: 'palace_guard', x: K.x + 1.5, y: K.y + 5.5, dir: 'up' }],
    ...S(SOL, '王様、大変です！\n大食料庫に、また、泥棒が！'),
    ...S(KI, 'なんじゃと！？\nまた、グリンチョの、手下か！'),
    ['remove', 'sol_k'],
    ...S(KI, '旅の人、たのむ！\n大食料庫を、守ってくれ！'),
    ...S(KI, '食料庫は、町の北東じゃ。\n番人に、戸を、開けさせよう。'),
    ['flag', C13A.king], ['sync'],
    ['look'],
    ['objective', C13A_OBJ.king],
    ['bgm', 'resume'],
  ];
}
function kingTalk(x) {
  if (x.flag(C13A.act1)) return S(KI, '実りは、分けるほど、増える。\n…わしも、やっと、分かったわい。');
  if (x.flag(C13A.grincho)) return S(KI, '広場へ、来てくれ。\nみなで、話を、しよう。');
  if (x.flag(C13A.king)) return S(KI, '大食料庫は、町の北東じゃ。\n…ごちそうを、守ってくれ。');
  if (x.flag(C13A.festa)) return kingScene();
  return S(KI, 'わしが、ハーベスタ王じゃ。\n料理比べは、もう、見たかの？');
}

// ───── 3 大食料庫（はじめて 入った・たる・つぼ・パンの 山）─────
const insideSteps = () => [
  ...N('ひんやりとした、地下の、食料庫。\nたるや、つぼが、ずらりと、並ぶ。'),
  ...S(SP, 'パンの、山だ…！\nいい、においー。'),
  ...S(NO, '奥から、物音が、する。\n…気をつけて、進もう。'),
  ['flag', C13A_MARK.inside], ['sync'],
];
const barrelTalk = () => N('大きな、たるだ。\n麦が、ぎっしり、つまっている。');
const jarTalk = (x) => N(x.flag(C13A.act1) ? 'つぼの中は、はちみつだ。\n…少し、へっている。まつりで、使ったのかな。' : 'つぼの中は、はちみつだ。\nあまい、においが、する。');
const breadTalk = (x) => N(x.flag(C13A.snack) ? 'パンの山だ。\nかじった、あとが、ある…。' : 'ふかふかの、パンの山だ。');

// ───── 3 中ボス（つまみ食い3兄弟）─────
function snackScene(first) {
  const B = STORE_POS13A[2].snack;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y],
    ...(first ? [
      ...N('パンの山の、影で…\nだれかが、むしゃむしゃ、食べている。'),
      ...S(PA, 'うまい、うまい！'),
      ...S(MO, 'もぐもぐ…\nもっと、運ぼうぜ！'),
      ...S(PE, 'ぺろり！\nおやぶんに、とどけるんだ！'),
      ...S(NO, 'おまえたちが、泥棒か！'),
      ...S(PA, '見つかった！\nおれたち、つまみ食い3兄弟！'),
      ...S(MO, '邪魔するなら…\nおなかいっぱいの、力を、見せてやる！'),
    ] : [
      ...S(PE, 'また、来たな！\n今度は、負けないぞ！'),
    ]),
    ['bgm', C13A_TRACKS.snack],
    ...showMon(C13A_BOSS_MON.snack),
    ['battle', C13A_BATTLE.snack],
    ['showMon', null],
    ['bgm', null],
    ...S(PE, 'ひえー！\nおなかが、いっぱいで、動けない…！'),
    ...S(PA, 'おやぶーん！\n助けてー！'),
    ['sfx', 'run'],
    ...N('3びきは、おなかを、かかえて…\n奥の、ぬけ穴から、森の方へ、にげていった。'),
    ['flag', C13A.snack], ['sync'],
    ...S(NO, '森の方へ、にげたな。\n…どんぐりの森の、洞窟か。'),
    ...S(SP, '茨で、ふさがってた、\nあの洞窟？'),
    ...S(NO, 'ああ。あいつらが、通った後なら、\nきっと、入れる。'),
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 4 ボス（森の 洞窟。たおさない）→ 5 へ ─────
function grinchoScene(first, act1Obj) {
  const B = CAVE_POS13A.boss;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y],
    ...(first ? [
      ...N('洞窟の奥に、ごちそうが、\n山のように、つまれている。'),
      ...N('その、てっぺんに…\n緑の、毛むくじゃらの、だれかが。'),
      ...S(GR, '…だれだ。\nおれの、ごちそうに、近づくな。'),
      ...S(PA, 'おやぶん！\nこいつらです！'),
      ...S(NO, 'おまえが、グリンチョか。\nその、ごちそうを、返してもらう。'),
      ...S(GR, 'いやだね！\nごちそうは、ぜーんぶ、おれの物！'),
      ...S(GR, 'まつり？　わいわい？\nふん、大嫌いだ！'),
    ] : [
      ...S(GR, 'また、来たのか！\nごちそうは、渡さないぞ！'),
    ]),
    ...showMon(C13A_BOSS_MON.grincho),
    ['bgm', C13A_TRACKS.grincho],
    ['battle', C13A_BATTLE.grincho],
    ['showMon', null],
    ['bgm', null],
    ...showMon(C13A_BOSS_MON.sit),
    ...N('グリンチョは、すわりこんだまま…\nしくしくと、ないている。'),
    ...S(GR, '…うっ…うう…。'),
    ...S(SP, '…どうして、ないてるの？'),
    ...S(GR, '…まつりの、音が、聞こえるんだ。\nわいわい、楽しそうな、音が。'),
    ...S(GR, 'でも、おれは、一度も、\nまつりに、呼ばれたこと、ない。'),
    ...S(GR, '緑で、毛むくじゃらで…\nみんな、こわがって、にげるから。'),
    ...S(GR, 'だから…ごちそうだけでも、\nほしかったんだ…。'),
    ...S(NO, '…ひとりぼっち、だったのか。'),
    ...S(SP, 'じゃあ、一緒に、行こうよ！\nおまつりに！'),
    ...S(GR, '…え？'),
    ...S(SP, 'ごちそうは、みんなで食べると、\nもっと、おいしいんだよ！'),
    ...S(MO, 'おやぶん…\n行きましょうよう。'),
    ...S(GR, '…………うん。'),
    ['showMon', null],
    ['flag', C13A.grincho], ['sync'],
    ['look'],
    ['fade', 'out'], ['teleport', TOWN, TOWN_POS13A.plazaSpot.x + 0.5, TOWN_POS13A.plazaSpot.y + 0.5, 'up'], ['fade', 'in'],
    ...shareSteps(act1Obj),
  ];
}

// ───── 5 わけあう ごちそう（ハーベスタの 広場）─────
function shareSteps(act1Obj) {
  const P = TOWN_POS13A.plazaSpot;
  return [
    ['bgm', C13A_TRACKS.share],
    ...N('ハーベスタの、広場。\nまつりは、まだ、続いている。'),
    ['actor', 'gr_p', { sprite: 'c13a_grincho', x: P.x + 3 + 0.5, y: P.y + 0.5, dir: 'left' }],
    ['actor', 'k_p', { sprite: 'c13a_king', x: P.x + 1 + 0.5, y: P.y - 3 + 0.5, dir: 'down' }],
    ['look', P.x + 2, P.y - 1],
    ...S(GIRL, 'きゃあ！\nみ、緑の、グリンチョ！'),
    ...N('広場が、しーんと、静まり返った。'),
    ...S(KI, 'グ、グリンチョ…！\nなぜ、ここに…！'),
    ...S(SP, '王様、グリンチョは、ずっと、\nひとりぼっちだったの。'),
    ...S(SP, 'まつりに、呼ばれたこと、\n一度も、なかったんだって。'),
    ...S(GR, '…ごちそう、ぬすんで、ごめん。\n洞窟の、ごちそう、全部、返す。'),
    ...S(KI, '…………。'),
    ...S(KI, '…わしも、門を、閉ざして、\nごちそうを、ひとりじめ、しておった。'),
    ...S(KI, '門の外の、村の子どもたちが、\nおなかを、すかせておるのに…。'),
    ...S(KI, '…南の、大門を、開けよ！'),
    ['sfx', 'rumble'], ['shake'],
    ...N('ギギギ…\n南の大門が、ゆっくりと、開いた。'),
    ['sfx', 'run'],
    ['actor', 'vk_a', { sprite: 'boy', x: P.x + 0.5, y: P.y + 3 + 0.5, dir: 'up' }],
    ['actor', 'vk_b', { sprite: 'girl', x: P.x + 1 + 0.5, y: P.y + 3 + 0.5, dir: 'up' }],
    ['actor', 'v_chief', { sprite: 'mayor', x: P.x + 2 + 0.5, y: P.y + 4 + 0.5, dir: 'up' }],
    ...S(VKID, 'わあ…！\nごちそうだ…！'),
    ...S(KI, 'ワラビ村の、みなの者！\nグリンチョも、まつりに、加わってくれ！'),
    ...S(KI, '実りは、分けるほど、\n増えるもの、じゃった。'),
    ...S(C13A_CHIEF, '王様…\nありがとう、ございます…！'),
    ...S(GR, '…まつりって、\nあったかいんだな…。'),
    ['sfx', 'sparkle'],
    ...N('ごちそうが、みんなに、\nくばられていく。'),
    ...S(KI, '旅の人。\nこれを、受け取ってくれ。'),
    ['item', C13A_PROMISE_ITEM, 1],
    ...S(KI, '約束のしるしじゃ。\n実りを、分け合う、約束の。'),
    ...S(NO, '水の国と、食べ物の国。\n…これで、しるしは、二つめだ。'),
    ...S(SP, 'ほかの国にも、\n行ってみたいね！'),
    ['remove', 'gr_p'], ['remove', 'k_p'], ['remove', 'vk_a'], ['remove', 'vk_b'], ['remove', 'v_chief'],
    ['flag', C13A.act1], ['sync'],
    ['look'],
    ['call', async (run) => { await run.runSteps([['objective', act1Obj((f) => !!run.owner.char.flags?.[f])]]); }],
    ['bgm', 'resume'],
  ];
}

// ───── 人・しらべる 物 ─────
const guardTalk = (gate) => (x) => {
  if (x.flag(C13A.act1)) return S(SOL, '門を、開けてから、\n町が、ずっと、にぎやかだ。');
  return S(SOL, gate ? 'ここは、ハーベスタ王様の、お城だ。' : '王様の、前だ。\n失礼の、ないように。');
};
const storeGuardTalk = (x) => {
  if (x.flag(C13A.act1)) return S('食料庫の番人', 'ごちそうが、もどってきた！\nまつりで、みんなに、くばるんだ。');
  if (x.flag(C13A.king)) return S('食料庫の番人', '王様から、聞いた。\n戸は、開けておいたよ。');
  return S('食料庫の番人', 'ここは、大食料庫だ。\n王様の、許しがないと、入れない。');
};
const storeDoorTalk = () => N('大きな、木の戸だ。\nかたく、しまっている。');
const southGateTalk = () => N('大きな、南の門だ。\nかたく、閉ざされている。');
const southGuardTalk = () => S('大門の番兵', 'この門の外は、ワラビ村だ。\n…町の物は、外へ出さない決まりなんだ。');
const eastGuardTalk = () => S('東の門の番兵', '東の道の先は、実りの国ハーベスタ。\nごちそうの、国だそうだ。');
const thornTalk = (x) => [
  ...N('茨が、からまって、\n洞窟の入り口を、ふさいでいる。'),
  ...(x.flag(C13A.king) ? S(NO, '奥から、何かの、においがする…。') : []),
];
const feastTalk = () => N('ぬすまれた、ごちそうの山だ。\nパン・くだもの・お肉…。');
const grinchoTownTalk = () => S(GR, 'まつりって、いいな。\n…おれ、来年も、来て、いいかな。');
const STALLS = [
  ['やき肉の屋台', (x) => (x.flag(C13A.act1) ? 'さあ、村の子も、食べてくれ！\nまつりは、みんなの物だ！' : 'じゅうじゅう、やき肉だよ！\n…町の人にしか、売れないけどね。')],
  ['くだものの屋台', (x) => (x.flag(C13A.act1) ? 'くだもの、どうぞ！\n分けるって、気持ちいいねえ。' : 'あまい、りんごに、ぶどう！\nとれたてだよ！')],
  ['パンの屋台', (x) => (x.flag(C13A.act1) ? '焼きたてパン、まだまだ、あるよ！' : 'ふかふかの、焼きたてパン！\nおひとつ、いかが？')],
  ['スープの屋台', (x) => (x.flag(C13A.act1) ? '大なべの、スープ！\nおかわりも、どうぞ！' : 'かぼちゃの、スープだよ。\nあったまるよ。')],
];
const TFOLK = [
  ['麦畑のおじさん', (x) => (x.flag(C13A.act1) ? 'ワラビ村の畑にも、\nたねを、分けてやろうと、思うんだ。' : '今年も、麦が、よく実った。\nこの国の畑は、大陸一さ！')],
  ['町の子ども', (x) => (x.flag(C13A.act1) ? 'グリンチョって、\nこわくないんだね！' : 'グリンチョって、知ってる？\n緑の、こわい、泥棒なんだって！')],
  ['くだもの売り', (x) => (x.flag(C13A.act1) ? '南の門が、開いて、\nお客さんが、増えたよ。' : '南の門は、ずっと、閉じたまま。\n昔は、にぎやかだったのにねえ。')],
  ['旅の吟遊詩人', () => '大陸には、四つの王国がある。\nどこから、めぐっても、いいのさ。'],
  ['まつりの見物人', (x) => (x.flag(C13A.festa) ? '料理比べの、優勝者じゃな！\nいやあ、見事じゃった。' : '料理比べは、広場の、舞台じゃ。\n毎年、楽しみでのう。')],
  ['町のむすめ', (x) => (x.flag(C13A.act1) ? 'グリンチョ、まだ少し、\nこわいけど…いい子みたい。' : '王様は、食料庫の、ごちそうを、\nとても、大事にしているの。')],
];
const GUESTS = [
  ['ワラビ村の子ども', () => 'パン、おいしい！\nおなか、いっぱい！'],
  ['ワラビ村の子ども', () => 'グリンチョと、\nおにごっこ、したんだ！'],
  ['ワラビ村のおばさん', () => 'こんなに、にぎやかな、まつり…\n何年ぶりかしら。'],
  [C13A_CHIEF, () => '王様が、畑の、たねも、\n分けてくださるそうじゃ。'],
];
const VFOLK = [
  ['おなかをすかせた子ども', () => 'おなか、すいたなあ…。\n町は、いいにおいが、するのに。'],
  ['おなかをすかせた子ども', () => '畑が、かれちゃって、\nなんにも、とれないの。'],
  ['ワラビ村のおばさん', () => '町の門が、閉ざされてから、\nずっと、苦しい、暮らしでね…。'],
  ['ワラビ村のおじいさん', (x) => (x.flag(C13A.act1) ? '王様が、門を、開けてくれた。\n…長生き、するもんじゃ。' : '昔は、町と、村で、\n収穫を、祝ったもんじゃ。')],
];
const chiefTalk = (x) => S(C13A_CHIEF, x.flag(C13A.act1) ? 'みんな、まつりに、行っておるよ。\n…本当に、ありがとう。' : '町の門は、閉ざされたまま。\n畑も、かれて…村は、ひもじい。');
const bakerTalk = (x) => S('パン屋のおじさん', x.flag(C13A.act1) ? 'パンを、焼くのが、楽しいよ。\nみんなが、食べてくれるからね。' : 'パンは、毎朝、焼くんだが…\n余った分は、食料庫に、しまうのさ。');

// ───── だいほん ─────
//   open … 幕が 開いて いるか（maps/c13a-flags.js の PART4_C13A_OPEN）。false の 間は 町に 着いても 始まらない
//   act1Obj … 国の クリアの あとの 目標（(has) => 文。data/c13-kingdoms.js の kingdomsObjective）
export function c13aScripts(title, open, act1Obj = kingdomsObjective) {
  const going = (x) => open && x.flag(C13A_ACT0);
  const out = {
    c13a_start_event: (x) => (going(x) && !x.flag(C13A.start) ? startScene(title) : []),
    c13a_host: (x) => (open ? hostTalk(x) : S(HO, 'まつりの、準備中だよ！')),
    c13a_king_event: (x) => (open && x.flag(C13A.festa) && !x.flag(C13A.king) ? kingScene() : []),
    c13a_king: kingTalk,
    c13a_guard1: guardTalk(true),
    c13a_guard2: guardTalk(false),
    c13a_store_guard: storeGuardTalk,
    c13a_store_door: storeDoorTalk,
    c13a_south_gate: southGateTalk,
    c13a_south_guard: southGuardTalk,
    c13a_east_guard: eastGuardTalk,
    c13a_arms: () => [['shop', 'c13a_town_arms']],
    c13a_tools: () => [['shop', 'c13a_town_tools']],
    c13a_inn: (x) => innSteps('宿屋のおかみ', 900, x),
    c13a_baker: bakerTalk,
    ...Object.fromEntries(STALLS.map(([who, fn], i) => [`c13a_stall${i + 1}`, (x) => S(who, fn(x))])),
    ...Object.fromEntries(TFOLK.map(([who, fn], i) => [`c13a_tfolk${i + 1}`, (x) => S(who, fn(x))])),
    ...Object.fromEntries(GUESTS.map(([who, fn], i) => [`c13a_vguest${i + 1}`, (x) => S(who, fn(x))])),
    ...Object.fromEntries(VFOLK.map(([who, fn], i) => [`c13a_vfolk${i + 1}`, (x) => S(who, fn(x))])),
    c13a_chief: chiefTalk,
    c13a_inside_event: (x) => (x.flag(C13A.king) && !x.flag(C13A_MARK.inside) ? insideSteps() : []),
    c13a_barrel: barrelTalk,
    c13a_jar: jarTalk,
    c13a_bread: breadTalk,
    c13a_snack_event: (x) => (x.flag(C13A.king) && !x.flag(C13A.snack) ? snackScene(!seenTalk(x, 'snack')) : []),
    c13a_thorn: thornTalk,
    c13a_grincho_event: (x) => (x.flag(C13A.snack) && !x.flag(C13A.grincho) ? grinchoScene(!seenTalk(x, 'grincho'), act1Obj) : []),
    c13a_feast: feastTalk,
    c13a_share_event: (x) => (x.flag(C13A.grincho) && !x.flag(C13A.act1) ? shareSteps(act1Obj) : []),
    c13a_grincho_town: grinchoTownTalk,
  };
  // 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
  for (const k of ['c13a_snack_event', 'c13a_grincho_event']) {
    const f = out[k], key = k.includes('snack') ? 'snack' : 'grincho';
    out[k] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  return out;
}
const SEEN_KEY = { snack: '__c13aSnackSeen', grincho: '__c13aGrinchoSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

// ───── 目標の 行き先（quest-targets.js）─────
const at = (map, p) => ({ map, x: p.x, y: p.y });
const P = TOWN_POS13A, ST = STORE_POS13A, C = CAVE_POS13A, R = ROAD_POS13A;
// 国の 目標「四つの王国をめぐろう（残り：…食べ物の国…）」の 行き先（data/story-c13.js が まぜる）
export const CH13A_GO_TARGETS = [at(C13A_CAPITAL, CAPITAL_EAST13A[0]), at(C13A_MAP.road, R.town[0]), at(TOWN, { x: P.scene.x + 1, y: P.scene.y + 2 })];
export const CH13A_OBJECTIVE_TARGETS = {
  [C13A_OBJ.start]: [{ npc: 'c13a_host' }],
  [C13A_OBJ.festa]: [at(TOWN, { x: P.kingScene.x + 2, y: P.kingScene.y })],
  [C13A_OBJ.king]: [at(TOWN, P.storeDown[0]), at(C13A_MAP.store1, ST[0].down[0]), at(C13A_MAP.store2, ST[1].down[0]),
    at(C13A_MAP.store3, { x: ST[2].scene.x + 6, y: ST[2].scene.y })],
  [C13A_OBJ.snack]: [at(C13A_MAP.road, R.cave[0]), at(C13A_MAP.cave, { x: C.scene.x + 4, y: C.scene.y })],
  [C13A_OBJ.grincho]: [at(TOWN, { x: P.plaza.x + 2, y: P.plaza.y + 2 })],
};

// ───── 仲間会話（party-talk.js。「はなす」の ヒント。どれも 9字 いじょう）─────
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH13A_OBJECTIVE_TALK = {
  [C13A_OBJ.start]: T4('広場の舞台で、料理比べ。司会に、話しかけよう。', '料理比べか！　腹が、へってきたぜ！',
    '優勝すると、王様に、会えるそうですよ。', 'おりょうり、たのしみ！'),
  [C13A_OBJ.festa]: T4('広場の北の、お城。王様に、村のことを、話そう。', 'ごちそうだ！　…いや、話が、先だな！',
    '外の村のことも、聞いてみましょう。', 'おうさまと、ごはん！'),
  [C13A_OBJ.king]: T4('町の北東の、大食料庫。地下へ、下りよう。', '泥棒を、とっちめてやろうぜ！',
    'たるや、つぼが、たくさん、あるそうですよ。', 'しょくりょうこ、ひろいかな？'),
  [C13A_OBJ.snack]: T4('実りの道の北、どんぐりの森。洞窟の入り口だ。', 'おやぶんとやらに、会いに行こうぜ！',
    '茨は、もう、通れるはずですよ。', 'もりの、どうくつ…こわいよう。'),
  [C13A_OBJ.grincho]: T4('ハーベスタの広場へ。王様に、話をしよう。', 'グリンチョを、まつりへ、連れて行こうぜ！',
    '王様も、きっと、分かってくれますよ。', '一緒に、おまつり！'),
};

// ───── すすみぐあい（progress.js。story-c13.js が 国の クリアの 前だけ 出る 形に つつむ）─────
export const CH13A_PROGRESS = ['start', 'festa', 'king', 'snack', 'grincho'].map((k) => [C13A[k], C13A_OBJ[k]]);

// ───── story-c13.js の applyCh13 から: だいほんを まぜる ─────
//   title … 題の 画面の だいほん / open … 幕が 開いて いるか（PART4_C13A_OPEN）/ act1Obj … 国の クリアの あとの 目標
export function applyCh13a(SCRIPTS, STORY_SCRIPTS, { title = c13aTitleSteps, open = false, act1Obj = kingdomsObjective } = {}) {
  Object.assign(SCRIPTS, c13aScripts(title, open, act1Obj));
  for (const id of CH13A_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
  // 料理くらべ（まつりの 司会）は、幕が 開いた あとだけ みんなで 見る
  if (open) STORY_SCRIPTS.add('c13a_host');
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
//   中ボス … 地下3階の 部屋の 入口 / ボス … 洞窟の 山の 前
mergeBossHints({}, {
  retry: { [C13A_BATTLE.snack]: 'c13a_snack_event', [C13A_BATTLE.grincho]: 'c13a_grincho_event' },
  who: { [C13A_BATTLE.snack]: NO, [C13A_BATTLE.grincho]: NO },
});
