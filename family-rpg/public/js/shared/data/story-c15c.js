// 第5部 第1章 第3幕「ドンドコ村」（第153回 物語の 係）※ ネタバレ注意（docs/plan-part5.md の 6。芯「言葉がちがっても、つうじる」）
//   0 太鼓の 村（c15c_start）→ 合図を 5つ（c15c_words。遊びは world/qv-scenes-c15c.js）→ 1 食べっこ（c15c_feast）→ 2 密林と 滝（c15c_jungle）
//   → 3 おりを 開ける（c15c_sneak。遊びは qv-scenes-c15c2.js）→ 4 からくりおり（c15c_mid）・船長（c15c_boss）→ 5 太鼓の 夜（c15_act3）
// きまり: 船団の 名前と せりふは data/c15c-crew.js だけ。ドンドコ族を おくれて いる ように 書かない（太鼓・歌・歩き方の ちえの ある、よく 笑う 人たち）。鉄の 足跡と 相棒の わけは 書かない
//   ドンドコ族の せりふは D(だれ, '{1こんにちは}…')。数字の 所は、その 合図を おぼえると 読める（shared/drum-talk.js）
import { fightLevel } from '../level-cap.js'; // 家族と 一緒の 時の 今の 強さの レベル
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { C15A_CHIZU } from '../maps/c15a-names.js';
import { C15B_MAP } from '../maps/c15b-flags.js';
import { PART5_C15D_OPEN, C15D_GO_OBJ } from '../maps/c15d-flags.js';
import { C15C, C15C_NEED, C15C_MAP, C15C_BATTLE, C15C_TRACKS, C15C_ACT_TITLE, C15C_GO_OBJ, C15C_END_OBJ } from '../maps/c15c-flags.js';
import { C15C_MARK, C15C_FOLK } from '../maps/c15c-names.js';
import { VIL_POS15C as V, JUN_POS15C as J, FALL_POS15C as F, COVE_POS15C as P } from '../maps/c15c-rows.js';
import { sigFlag, drumLine } from '../drum-talk.js';
import { CREW, CREW_TALK } from './c15c-crew.js';
import { QV_ITEM } from './qv-items.js';
import { C15C_FUN } from './items-c15c.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';
import { QV_HOOKS } from './quests-v2-scripts.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME, NO = 'ノクト', CZ = C15A_CHIZU, FK = Object.fromEntries(Object.entries(C15C_FOLK).map(([k, v]) => [k, v.name]));
const { village: VIL, jungle: JUN, fall: FALL, cove: COVE } = C15C_MAP;
const mark = (f) => [['sync'], ['flag', f], ['sync']]; // 前の 文を 読み終わってから しるし（とちゅうで 切れたら、場面の はじめから）
const markNow = (f) => [['flag', f], ['sync']]; // 戦い・名前・ごほうびの すぐ あと（やり直すと 2回に なる・止まる 所）は 先に しるし
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
// 太鼓の せりふ: その時までに おぼえた 分だけ 読める
export const D = (k, ...lines) => lines.map((l) => ['call', async (run) => { await run.runSteps([['say', FK[k], drumLine(l, (f) => !!run.owner.char.flags?.[f])]]); }]);
const DON = () => [['sfx', 'c15_dondoko']];

export const C15C_TITLE = { chapter: '第1章　初めての足跡', act: `第3幕　${C15C_ACT_TITLE}`, end: `第3幕　${C15C_ACT_TITLE}` };
export const C15C_OBJ = {
  go: C15C_GO_OBJ,
  start: '太鼓の合図を、五つ覚えよう',
  words: '広場で、食べっこをしよう',
  feast: '村の東から、密林へ行こう',
  trail: '密林の北の、滝へ行こう',
  behind: '滝の裏を、通り抜けよう',
  jungle: '入江のおりを、五つ開けよう',
  sneak: '船着き場の方へ行こう',
  mid: '船着き場の、船の前へ行こう',
  boss: '村の広場へもどろう',
  act3: PART5_C15D_OPEN ? C15D_GO_OBJ : C15C_END_OBJ, // 第156回: 第4幕が 開いて いれば 第4幕の はじまりの 文（前の 文は ログインの 時に repairObjective が なおす）
};
export const C15C_OBJ_ALL = Object.values(C15C_OBJ);
const ORDER = [[C15C.act3, 'act3'], [C15C.boss, 'boss'], [C15C.mid, 'mid'], [C15C.sneak, 'sneak'], [C15C.jungle, 'jungle'], [C15C_MARK.fall, 'behind'], [C15C_MARK.wild, 'trail'], [C15C.feast, 'feast'], [C15C.words, 'words'], [C15C.start, 'start']];
export const objective15c = (has) => C15C_OBJ[ORDER.find(([f]) => has(f))?.[1] || 'go'];
const objStep = () => ['call', async (run) => { const c = run.owner.char; await run.runSteps([['objective', objective15c((f) => !!c.flags?.[f])]]); }];

// ───── 0 太鼓の 村 ─────
const arriveScene = () => [
  ['bgm', null],
  ...N('草がとぎれて、大きな木の下に出た。\nどこかで何かが鳴っている。'),
  ['look', V.drum.x + 1, V.drum.y - 2],
  ['wait', 900],
  ...DON(), ...N('ドン、ドコ、ドン。'),
  ...S(NO, '…右の木も鳴った。'),
  ['sfx', 'c15_don'], ...N('上からも。後ろからも。\n木の上にも下にも人がいる。'),
  ...S(SP, 'みーんな、太鼓でしゃべってる！'),
  ['look'],
  ...D('horn', '{1ようこそ}、{1旅の人}！\n{5ごちそう}の{2うれしい}{4音}を{3鳴らす}よ！'),
  ...S(NO, '…すまん。何て言ってるんだ？'),
  ...S(CZ, 'さっぱりです！　でも、見てください。\n頭の上に、手で、絵を描いてくれてます。'),
  ['bgm', C15C_TRACKS.title],
  ['chapter', C15C_TITLE.chapter, C15C_TITLE.act],
  ['bgm', C15C_TRACKS.village],
  ...N('聞いて、まねして、たたく。\nそれがここでは「話す」らしい。'),
  ...S(SP, 'まねっこなら、得意！'),
  ['spawn', VIL, V.arrive.x, V.arrive.y],
  ...mark(C15C.start), objStep(),
  ['bgm', 'resume'],
];
const LEARN = {
  1: () => [
    ...DON(), ...N('「ドン、ドコ、ドン」は\n「こんにちは」だった。'), ...mark(sigFlag(1)),
    ...D('horn', '{1こんにちは}！　{1旅の人}！\n{5おいしい}{4音}を{3鳴らす}よ！'),
    ...S(SP, 'あっ。今、ちょっとだけ分かった！'),
    ...S(CZ, '全部じゃなくて、ちょっとだけ！\n…地図と、同じです。一つずつ、埋まるんだ。'),
    ...N('村のあちこちで太鼓が鳴っている。\nあと四つ。'),
  ],
  2: () => [
    ['sfx', 'c15_doko'], ...N('「ドコ、ドン」は\n「ありがとう」だった。'), ...mark(sigFlag(2)),
    ...D('garden', '{2ありがとう}、{2優しい}{1みんな}！\n{5木の実}、{2大事}に{3運ぶ}ね。'),
    ...S(NO, '礼を言われたのは、最初から分かったぞ。'),
    ...S(CZ, 'わたしもです。\n…どうして、分かったんでしょう？'),
    ...N('ハナドコはにこにこしている。\nきっとあの顔のせいだ。'),
  ],
  3: () => [
    ['sfx', 'c15_dondoko'], ...N('「ドコ、ドコ、ドン」は\n「こっち」だった。'), ...mark(sigFlag(3)),
    ...D('doko', '{3こっち}、{3こっち}！\nドコの、{3秘密}の{3場所}！'),
    ['look', V.east[1].x - 2, 15],
    ...N('木の葉の間から東が見えた。\n緑の海の向こうに白い滝が一本。'),
    ['look'],
    ...S(SP, 'ここを、見せたかったんだね。'),
    ...N('ドコは走ってきた道を指さして\nもう一度たたいた。「こっち」。'),
  ],
  4: () => [
    ['sfx', 'c15_don'], ...N('「ドン、ドン、ドン、ドン」は\n「危ない」だった。'), ...mark(sigFlag(4)),
    ...D('rope', '{4危ない}、{4危ない}！\n{5木の実}は、{3上}から{4落ちる}よ！'),
    ...S(NO, '助かった。\n…意味が分かる前に、足が止まってたな。'),
    ...S(CZ, '音が、もう、危なそうでしたもんね。'),
    ...D('rope', 'この{3橋}、{3編んだ}の、わたし。\n{2ほめて}{2いい}よ！'),
  ],
  5: () => [
    ['sfx', 'c15_doko'], ...N('「ドコ、ドン、ドコ」は\n「食べよう」だった。'), ...mark(sigFlag(5)),
    ...D('cook', '{5食べよう}！　{5食べよう}！\n{1みんな}、{3こっち}だ！'),
    ['sfx', 'c15_dondoko'], ['shake'],
    ...N('木の上から、橋から、畑から。\n村中の人が広場に集まってくる。'),
    ...N('太鼓の音が急に全部\n言葉になって聞こえた。'),
    ...D('oodon', 'ドドーン！　よく来た、客人！\nわしが、長のオオドンだ！'),
    ...S(SP, 'わあ、声まで、大きい太鼓！'),
    ...D('oodon', 'たたいて、笑えば、もう友達だ。\n友達とは、とりかえっこするものだ！'),
    ...D('cook', '自分の家の、一番の料理を、\nあげて、もらって、食べるんだよ！'),
    ...N('家族の一品を両手に持った。\nだれにあげよう？'),
    ['sync'], ['flag', C15C.words], ...mark(C15C_MARK.call), // 2つの しるしは 読み終わってから いっしょに（間で 切れると 食べっこが 始まらない。前で 切れたら qv-scenes-c15c.js が この 場面から）
  ],
};
// ───── 1 食べっこの あと ─────
const feastEnd = (taste, again) => (again ? [...N('おなかがぽんぽこりんだ。\nたたくといい音がした。')] : [
  ...DON(), ['shake'],
  ...N('最後の一皿が空っぽになった。\n太鼓も足踏みも、みんなそろっている。'),
  ...D('oodon', 'うまい！　海の向こうの味だ！\nわしの腹が、いい音で鳴る！'),
  ...(taste >= 8 ? [...D('cook', '全部食べたのかい！？\nあんた、村で一番の、いい腹だ！'), ['item', QV_ITEM.jobSeed, 1, 'away']] : []),
  ['item', 'star_shard', 12, 'away'], // 遊びの 終わりに 切れて いた 人も
  ['wait', 500],
  ...N('その時、音が一つだけ止まった。'),
  ...D('keeper', '……。'),
  ...N('ノシドコの前に\n空っぽのおけが五つ並んでいる。'),
  ...S(SP, '…だれの、ごはん？'),
  ...D('keeper', '村で育った、恐竜の子たち。\n三日前から、一匹ずつ、帰ってこないの。'),
  ...D('oodon', '遠くへ遊びに行く年ごろではない。\n呼んでも、返事が、ない。'),
  ...D('doko', '探しに行く！\nドコ、鼻も耳も、いいもん！'),
  ...S(NO, 'おれたちも行く。\nごちそうの、お返しだ。'),
  ...N('{buddy}がおけを一つ\nそっと鼻で押した。'),
  ...D('oodon', '…ドコ、ドン。\nありがとうは、後で、もっと大きく鳴らそう。'),
  ...markNow(C15C.feast), objStep(),
]);

// ───── 2 密林と 滝 ─────
const wildScene = () => [
  ...N('大きな葉から水が落ちてくる。\n空は緑で、足元も緑だ。'),
  ...S(CZ, '川に、橋が、ありません。\n…あ。つるが、ゆれてます。'),
  ...S(NO, 'つかまれ、って事だな。'),
  ...D('doko', 'つるは、近くに来た時に、ぎゅっ！\n落ちても、ぽちゃん、だけ！'),
  ...D('doko', 'でっかい花は、向いた方へ、ぽーん！\nドコは、先に、滝で待ってる！'),
  ...mark(C15C_MARK.wild), objStep(),
];
const CLUE = [
  () => [
    ...N('木に紙がはってある。\n赤と白のしましまの紙だ。'),
    ...CREW_TALK.poster,
    ...S(SP, '恐竜を、見せ物にする船…？'),
    ...S(NO, '…いやな、しましまだ。'),
    ['if', (x) => x.flag(C15C_MARK.clue1), [], [...N('葉っぱの間からドコが顔を出した。\n字を指でなぞっている。'), ...D('doko', 'この、にょろにょろ、\n何の音？'), ...S(SP, 'これは、字。\n…目で見る、太鼓、かな。'), ...D('doko', 'へええ！　音がしないのに、しゃべってる！\nおもしろーい！')]],
    ...mark(C15C_MARK.clue1),
  ],
  () => [
    ...N('かごに甘いにおいの団子が山盛り。\n細い糸が草の中へ伸びている。'),
    ...S(NO, '食ったら、網が落ちるしかけだ。\n…子どもに、これは、無理だな。'),
    ...N('{buddy}が一つだけにおいをかいで\nくしゃみをした。'),
    ['sfx', 'c15_sneeze'],
    ...S(NO, 'えらいぞ。食うなよ。\n…おい、食うなって。'),
    ...mark(C15C_MARK.clue2),
  ],
  () => [
    ...N('土の上に車輪の跡が二本。\n北の滝の方へ続いている。'),
    ...S(CZ, '間に、小さい足跡が、ありません。\n…乗せられて、運ばれたんだ。'),
    ...S(SP, '急ごう。\nおなか、空かせてるよ。'),
    ...mark(C15C_MARK.clue3),
  ],
];
const fallScene = () => [
  ['look', 22, 18],
  ['wait', 1200],
  ...N('ごうごうと滝が落ちている。\nしぶきが顔まで飛んできた。'),
  ...S(CZ, '…すごい。すごいです。\nでも、行き止まりです。'),
  ['look'],
  ...D('doko', 'こっち！　こっち！'),
  ...S(NO, '…滝の中から、聞こえるぞ。'),
  ...S(SP, '裏に、道があるんだ！'),
  ...S(CZ, '地図にない滝の、地図にない裏側！\nこの滝にも、名前がいりますね！'),
  ['nameLand', 'fall1', {}],
  ...mark(C15C_MARK.fall), objStep(),
];
const peekScene = () => [
  ['bgm', C15C_TRACKS.cove],
  ['night', true],
  ...N('ほら穴の先は海だった。\nもうすっかり夜になっている。'),
  ...D('doko', 'しーっ。\n…危ない、の音がする。'),
  ...N('下の入江に大きな船。\n灯りがくるくる回っている。'),
  // 入江の ようすを のぞく（自分たちは 見えない）
  ['fade', 'out'], ['hideMe', true], ['teleport', COVE, 45, 27, 'down'], ['stage', 36, 20, 60, 43], ['look', 46, 30], ['fade', 'in'],
  ...CREW_TALK.peek,
  ['look', 42, 28], ['wait', 700],
  ...N('砂浜におりが五つ。\n中で小さな目が光った。'),
  ['fade', 'out'], ['stage'], ['look'], ['teleport', FALL, 76, 10, 'right'], ['hideMe', false], ['fade', 'in'],
  ...S(SP, 'いた…！　みんな、いたよ！'),
  ...S(NO, '灯りに当たるな。\nたるのかげなら、見つからない。'),
  ...S(CZ, '入口まで連れて来てくれたら、\nドコと、わたしで、逃がします！'),
  ...D('doko', '見つかったら、走ってもどる！\n何回でも、やり直し！'),
  ...D('doko', 'つかれたら、そこの水！\n冷たくて、元気、出る！'),
  ...mark(C15C.jungle), objStep(),
  ['spawn', FALL, 77, 10], // 負けたら、入江の すぐ 手前（滝の 裏の 出口）で 目を 覚ます。太鼓の 夜で 村に もどす
  ['bgm', 'resume'],
];

// ───── 3・4 入江 ─────
// 並び（馬車・人・ゲストは 数えない）に、いちばん 高い 人より 20 いじょう レベルの 低い 仲間が いれば、その名前（いちばん 低い 人）。いなければ null
//   家族と 一緒の 時、リーダーより 上の 人（1.2倍まで）は リーダーの レベルで くらべる（リーダーと 同じ くらいの 仲間を「まだこれから」と 言わない）
export const WEAK_GAP15C = 20;
export function weakMate15c(world, s) {
  const p = world.parties.get(s?.partyId), humans = (p?.members || []).map((id) => world.sessions.get(id)?.char).filter(Boolean), sups = (p?.supports || []).map((e) => e.char).filter(Boolean);
  const lead = p?.members.length > 1 ? world.sessions.get(p.leader)?.char?.level || Infinity : Infinity;
  const top = Math.max(0, ...[...humans, ...sups].map((c) => Math.min(lead, fightLevel(c) || 0))), low = sups.filter((c) => top - (fightLevel(c) || 0) >= WEAK_GAP15C).sort((a, b) => a.level - b.level)[0];
  return low?.name || null;
}
// ひとこと だけ（止めない・1回だけ）。おりを 開けた あと ＝ まだ 並びを かえられる 時に 言う
const weakHint = () => ['call', async (run) => {
  const s = run.owner, name = s.char.flags?.[C15C_MARK.weak] ? null : weakMate15c(run.world, s);
  if (name) await run.runSteps([...S(NO, `${name}は、まだこれからだな。\nこの先の相手は、手ごわいぞ。`, 'メニューの「仲間」から、\n休んでもらう手もある。任せるよ。'), ...mark(C15C_MARK.weak)]);
}];
const sneakEnd = () => [
  ...N('五匹目の足音が暗い道を走っていった。\n「ぴい」と一度だけ振り返って。'),
  ...D('doko', 'みんな、いた！　五匹、いた！\nドコ、ドン！　ドコ、ドン！'),
  ...S(NO, '声が、大きい。'),
  ['sfx', 'c15_horn'],
  ...S(CREW.captain.name, 'なんだ、今の太鼓はーっ！？'),
  ...S(NO, '…ほらな。'),
  weakHint(),
  ...mark(C15C.sneak), objStep(),
];
const cageScene = (first) => [
  weakHint(), // おりを 開けた 時に いなくて、あとから 入った 時
  ['bgm', null], ['fade', 'out'], ['teleport', COVE, 44, 29, 'right'], ['look', 46, 28], ['fade', 'in'],
  ...(first ? [...CREW_TALK.cage, ...S(NO, 'つかまったら、中からたたけ。\n外のおれたちも、おりをなぐる！')] : [...CREW_TALK.retryCage]),
  ...showMon(C15C_BATTLE.cage),
  ['battle', C15C_BATTLE.cage],
  ...CREW_TALK.cageWon,
  ['look'],
  ...markNow(C15C.mid), objStep(),
  ['bgm', 'resume'],
];
const captainScene = (first) => [
  ['bgm', null], ['look', 47, 35],
  ...(first ? [...CREW_TALK.boss, ...S(SP, 'たるが来たら、打ち返そう！\nだれが打つか、声をかけてね！')] : [...CREW_TALK.retry]),
  ...showMon(C15C_BATTLE.captain),
  ['battle', C15C_BATTLE.captain],
  ...CREW_TALK.bossWon,
  ['look'],
  ...S(CZ, '…水をよく飲むって、教えてくれましたね。'),
  ...S(NO, 'よく見てたんだな。あの船長。'),
  ...S(SP, 'きらいじゃ、ないんだよ。\n…やり方が、へたっぴなだけ。'),
  ...D('doko', '帰ろう！　みんな、待ってる！\n「ありがとう」を、大きく鳴らす約束！'),
  ...markNow(C15C.boss), objStep(),
  ['bgm', 'resume'],
];

// ───── 5 太鼓の 夜 ─────
const nightScene = () => {
  const x = V.drum.x + 1.5, y = V.drum.y;
  return [
    ['bgm', null], ['fade', 'out'], ['night', true],
    ['teleport', VIL, 25, 41, 'up'],
    ['actor', 'k1', { sprite: 'mon:c15a_runner', x: x - 7, y: y + 1.4, dir: 'right' }], ['actor', 'k2', { sprite: 'mon:c15b_lizard', x: x + 6.6, y: y + 0.6, dir: 'left' }], ['actor', 'k3', { sprite: 'mon:c15a_dome', x: x - 0.6, y: y + 5.6, dir: 'right' }],
    ['fade', 'in'],
    ...N('広場は明かりでいっぱいだった。\n五匹が五つのおけに顔をつっこんでいる。'),
    ...D('keeper', '水も、飲む？　…飲むのね。\nすごく、飲むのね！'),
    ...S(CZ, '船長さんの、言った通りでした。'),
    ...D('oodon', 'では、約束の「ありがとう」だ。\n一番大きいのを、いくぞ！'),
    ['bgm', C15C_TRACKS.feast],
    ['sfx', 'c15_doko'], ['wait', 260], ['sfx', 'c15_don'], ['shake'],
    ...N('ドコ、ドン！！\n村中の太鼓がいっぺんに鳴った。'),
    ...N('おなかの底がびりびりする。\n笑い声まで太鼓に聞こえる。'),
    ...D('doko', '{name}も、おどろう！\n字は書けないけど、足で書ける！'),
    ['choice', 'ドコが、手を伸ばしている。', ['いっしょに、おどる', '{buddy}と、おどる'], [
      [...DON(), ...N('右、左右、左。\n土の上に足跡が輪になっていく。')],
      [...DON(), ...N('{buddy}の足がどすんと鳴った。\n村中がどっと笑ってまねをした。')],
    ]],
    ...S(SP, 'ね。言葉って、口じゃなくても、\nいいんだね。'),
    ...S(NO, '最初に会った時から、\n半分くらいは、話せてた気がするな。'),
    ['wait', 700],
    ...D('oodon', 'では、最後に。遠くの友達へ、\n「こんにちは」を、送ろう。'),
    ...DON(), ...N('ドン、ドコ、ドン。\n音が森をこえ、滝をこえて消えていく。'),
    ['bgm', null], ['wait', 1600],
    ...N('虫の声。火のはぜる音。'),
    ['wait', 1200],
    ['sfx', 'c15_far'], ['shake'], ['wait', 500],
    ...N('……ドン。'),
    ['wait', 900],
    ...S(SP, '…今の、だれ？'),
    ...N('だれも太鼓に手をのせていなかった。\n北の空が真っ暗なままそこにあった。'),
    ...N('{buddy}が立ち上がって\nずっと同じ方を見ている。'),
    ['remove', 'k1'], ['remove', 'k2'], ['remove', 'k3'],
    ...mark(C15C.act3),
    ['spawn', VIL, V.arrive.x, V.arrive.y],
    ['bgm', C15C_TRACKS.title],
    ['chapter', C15C_TITLE.end, 'クリア！'],
    objStep(),
    ['bgm', 'resume'],
  ];
};

// 見た目の 品（items-c15c.js の C15C_FUN）を 別々の 所で 1つずつ（いっしょに いる 人 みんな・1人 1回。c.quests.c15cFun に 1ビットずつ）
//   葉のずきん … ドコ / どんぐりぼうし … 木の上の 見はり / ドンドコだいこ … 太鼓名人（ここまで 食べっこの あと）/ 羽の船長ぼうし … 入江の さんばし / 釣り針の手 … 滝の 裏（ここまで 船長の あと）/ 目覚まし時計 … 川の 人（太鼓の 夜の あと）
export const giveFun15c = (id) => ['call', async (run) => {
  const i = C15C_FUN.indexOf(id);
  const need = run.everyone.filter((m) => i >= 0 && !((Number(m.char.quests?.c15cFun) || 0) & (1 << i)));
  if (!need.length) return;
  for (const m of need) (m.char.quests ||= {}).c15cFun = (Number(m.char.quests.c15cFun) || 0) | (1 << i);
  await run.runSteps([['item', id, 1]]);
  run.world.markDirty();
}];
const gotFun = (x, id) => !!((Number(x.c?.quests?.c15cFun) || 0) & (1 << C15C_FUN.indexOf(id)));
const GIFT = {
  doko: { id: 'c15cf_zukin', flag: C15C.feast, say: ['おそろいの、葉っぱのずきん！\nドコが、編んだの。あげる！'] },
  watch: { id: 'c15cf_acorn', flag: C15C.feast, say: ['ここまで登ってきた人には、これ。\n一番高い枝の、一番大きなどんぐりだ。'] },
  master: { id: 'c15cf_drum', flag: C15C.feast, say: ['わしが、子どもの時に使っていた太鼓だ。\n…まだ、いい音で笑うぞ。'] },
  fisher: { id: 'c15cf_clock', flag: C15C.act3, say: ['そのワニ竜が、川上へ放っていったんだ。\n中で、まだ、ちくたく言ってる。'] },
};

// ───── 村の 人の せりふ: a … 着いて すぐ（合図の 分だけ 読める）/ b … 食べっこの あと / c … 太鼓の 夜の あと ─────
export const TALK = {
  horn: { a: '{1こんにちは}！　{1旅の人}！\n{5おいしい}{4音}を{3鳴らす}よ！', b: 'プオーッは、「がんばれ」の音さ。\n合図には、ないけどね！', c: '遠くの音に、返事をしたんだ。\n…もう一度は、鳴らなかったよ。' },
  garden: { a: '{3この木}の{5木の実}は、{5あまい}よ。\n「{2ありがとう}」って{3言って}から{5とる}の。', b: '木にも、「ありがとう」をたたくの。\nそうすると、来年も、なるのよ。', c: 'あの子たち、花まで食べちゃって！\n…いいの。また、咲くから。' },
  doko: { a: '{3こっち}、{3こっち}！\nドコの、{3秘密}の{3場所}！', b: '先に、滝まで行ってるね！\nドコ、走るの、一番速い！', c: 'ドコね、字を一つ、覚えた！\n「た」。太鼓の、「た」！' },
  rope: { a: '{4危ない}、{4危ない}！\n{5木の実}は、{3上}から{4落ちる}よ！', b: 'つり橋は、歌いながら編むの。\n歌を忘れると、ほどけるからね。', c: '密林のつるにも、結び目をつけたよ。\nもう、ぽちゃんは、しないかな？' },
  cook: { a: '{5なべ}が{5ぐつぐつ}、{2うれしい}な！\n{3広場}で{5食べよう}！', b: 'あんたたちの味、忘れないうちに、\n今夜、まねして作ってみるよ！', c: 'お客人の味、村の味になったよ。\n名前は、「旅の人なべ」！' },
  oodon: { a: 'ド{1ドーン}！　{1客人}、{1元気}か！\n{2笑え}、{5食え}、{3鳴らせ}！', b: '村の東から、密林に行ける。\n合図を忘れるな。「危ない」は、四つだ。', c: '遠くから返事をもらったのは、\nわしのじいさまの、そのまた前からの話だ。' },
  master: { a: '{4太鼓}は、{3手}でたたかない。\n{2心}で、{3ぽん}と、{2笑う}んだ。', b: 'おまえさんの太鼓、くせがある。\nいい、くせだ。だれだか、すぐ分かる。', c: 'あの低い音…。\n皮の太鼓では、あんな音は、出ないんだ。' },
  watch: { a: '{3東}に{4滝}、{3西}に{3草の海}。\n{1あんたたち}、{3遠く}から{2よく}{3来た}！', b: '夜に、海の方で、灯りを見た。\n星が、低い所で回っているみたいだった。', c: '北の空で、音がした。\n目がいいのに、何も見えなかった。' },
  herb: { a: '{5苦い}{5葉っぱ}は、{2元気}の{4もと}！\n{1あんた}も{5飲む}？', b: '苦い汁、飲んだ人だけ、\n元気になるよ。…顔は、すごいけどね。', c: 'あの船長に、かゆみ止めを持たせたかった。\n虫にさされて、いただろう？' },
  keeper: { a: '{4恐竜}の{1子}は、{2あまえんぼう}。\n{5おなか}が{5すく}と、{3鼻}で{3押す}よ。', b: '五匹とも、わたしの太鼓で寝るの。\n…今夜は、だれが、たたいてるかな。', c: '五匹とも、ぐっすり！\nあなたの{buddy}も、大きくなったねえ。' },
  fisher: { a: '{3川}の{5魚}は、{4音}が{2きらい}。\n{3そーっと}だ、{3そーっと}。', b: '滝の水は、ずっと落ちてるわけじゃない。\n息をするみたいに、休むんだ。', c: '大きなワニ竜が、海を泳いでいたぞ。\nおなかで、ちくたく、鳴ってたな。' },
  nurse: { a: '{1赤ちゃん}が{2ねんね}。\n{4太鼓}は、{3そっと}ね。', b: 'つかれたなら、ここで休んでいって。\n子守り太鼓を、たたいてあげる。', c: 'ゆうべは、みんな、よくねむれたの。\nあなたたちの、おかげ。' },
};
const talk = (k) => (x) => {
  const t = TALK[k], line = x.flag(C15C.act3) ? t.c : x.flag(C15C.feast) ? t.b : t.a;
  if (k === 'nurse' && x.flag(C15C.words)) return [...D(k, line), ['choice', '少し、休んでいく？', ['休む', 'やめる'], [[['fade', 'out'], ['sfx', 'c15_don_far'], ['wait', 700], ['heal'], ['fade', 'in'], ...N('とん、とん、とん。\n…よくねむった！　元気いっぱいだ。'), ['spawn', VIL, 12, 38]], []]]];
  if (GIFT[k] && x.flag(GIFT[k].flag) && !gotFun(x, GIFT[k].id)) return [...D(k, line, ...GIFT[k].say), giveFun15c(GIFT[k].id)];
  if (k === 'cook' && x.flag(C15C.feast)) return [...D(k, line), ['choice', 'また、食べっこをする？', ['する', 'やめておく'], [[['call', (run) => QV_HOOKS.again(run, 'c15c_feast')], ...D(k, 'みんなー！　食べようー！')], []]]];
  return D(k, line);
};

// ───── だいほん ─────
const SEEN = { cage: '__c15cCage', captain: '__c15cCap' };
const seen = (x, k) => !!x.c?.[SEEN[k]];
const see = (k) => ['call', async (run) => { for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN[k], { value: true, enumerable: false, configurable: true, writable: true }); }];
export const C15C_HOOKS = { sig: (n) => [...LEARN[n](), objStep()], feastEnd, sneakEnd };
export function c15cScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c15c_arrive_event: on((x) => (x.flag(C15C_NEED) && !x.flag(C15C.start) ? arriveScene() : [])),
    ...Object.fromEntries(Object.keys(C15C_FOLK).map((k) => [`c15c_v_${k}`, on(talk(k))])),
    c15c_wild_event: on((x) => (x.flag(C15C.feast) && !x.flag(C15C_MARK.wild) ? wildScene() : [])),
    ...Object.fromEntries(CLUE.map((f, i) => [`c15c_clue${i + 1}`, on(() => f())])),
    c15c_fall_event: on((x) => (x.flag(C15C.feast) && !x.flag(C15C_MARK.fall) ? fallScene() : [])),
    c15c_drop_hat: on(() => [...N('さんばしの先にぼうしが落ちている。\n内側に「せんちょう」と、ぬってある。'), ...S(NO, '次に会ったら、返してやるか。\n…それまで、だれか、かぶってろ。'), giveFun15c('c15cf_captain'), ...mark(C15C_MARK.hat)]),
    c15c_drop_hook: on(() => [...N('岩のすき間に大きな釣り針が一本。\nさわるとふにゃりと曲がった。'), ...S(CZ, '…布です。中身は、わたです。\nかっこつけるための、予備ですね。'), giveFun15c('c15cf_hook'), ...mark(C15C_MARK.hook)]),
    c15c_spring: on(() => [...N('岩のくぼみに滝の水がたまっている。\nひんやりして、いい匂いがする。'), ['choice', '水を飲んで、一休みする？', ['休む', 'やめる'], [[['fade', 'out'], ['sfx', 'heal'], ['heal'], ['wait', 700], ['fade', 'in'], ...N('冷たくて、おいしい！\nみんなの元気が、もどった！')], []]]]),
    c15c_plate_fall1: () => [['nameLand', 'fall1', { rename: true }]],
    c15c_peek_event: on((x) => (x.flag(C15C_MARK.fall) && !x.flag(C15C.jungle) ? peekScene() : [])),
    c15c_cage_event: on((x) => (x.flag(C15C.sneak) && !x.flag(C15C.mid) ? [see('cage'), ...cageScene(!seen(x, 'cage'))] : [])),
    c15c_captain_event: on((x) => (x.flag(C15C.mid) && !x.flag(C15C.boss) ? [see('captain'), ...captainScene(!seen(x, 'captain'))] : [])),
    c15c_night_event: on((x) => (x.flag(C15C.boss) && !x.flag(C15C.act3) ? nightScene() : [])),
    c15c_east_shut: on((x) => (x.flag(C15C.feast) ? [] : D('oodon', '{3東}は、{4密林}だ。\n{3行く}のは、{5食べて}から！'))),
  };
}
export const CH15C_STORY_SCRIPTS = ['c15c_arrive_event', 'c15c_wild_event', 'c15c_clue1', 'c15c_clue2', 'c15c_clue3', 'c15c_fall_event', 'c15c_peek_event', 'c15c_cage_event', 'c15c_captain_event', 'c15c_night_event'];

const at = (map, p, o = {}) => ({ map, x: p.x, y: p.y, ...o });
const G = at(C15B_MAP.nest, { x: 17, y: 1 }), EAST = at(VIL, V.east[1]), toJ = [EAST, at(JUN, J.north[1])], OUT = { side: [0, 43] }, IN = { side: [44, 83] }; // 滝の 外 / 滝の うら（同じ 地図。自分の いる 方の しるしだけ）
const into = [...toJ, at(FALL, F.into[0], OUT)], toF = [...into, at(FALL, F.east[1], IN)];
const CAGES = [1, 2, 3, 4, 5].map((n) => C15C_MARK[`cage${n}`]); // まだ 開けて いない おりの うち、入口に 近い 1つ
export const CH15C_OBJECTIVE_TARGETS = {
  [C15C_OBJ.go]: [G, at(VIL, { x: 24, y: 52 })],
  [C15C_OBJ.start]: [1, 2, 3, 4, 5].map((n) => ({ ...at(VIL, n === 3 ? V.hide[0] : V.sig[n]), unless: sigFlag(n), ...(n > 1 ? { need: n < 5 ? [sigFlag(1)] : [2, 3, 4].map(sigFlag) } : {}) })), // 今 習える 先生だけ
  [C15C_OBJ.words]: [at(VIL, V.drum)],
  [C15C_OBJ.feast]: [EAST, at(JUN, { x: 5, y: 50 })], [C15C_OBJ.trail]: [EAST, at(JUN, J.north[1]), at(FALL, { x: 21, y: 44 })],
  [C15C_OBJ.behind]: [...into, at(FALL, F.scene, IN)],
  [C15C_OBJ.jungle]: [...toF, ...P.cages.map((p, i) => at(COVE, p, { need: CAGES.slice(0, i), ...(i < 4 ? { unless: CAGES[i] } : {}) }))], [C15C_OBJ.sneak]: [...toF, at(COVE, { x: 45, y: 29 })], [C15C_OBJ.mid]: [...toF, at(COVE, { x: 45, y: 33 })],
  [C15C_OBJ.boss]: [at(COVE, P.west[1]), at(FALL, F.out[1], IN), at(FALL, F.south[1], OUT), at(JUN, J.west[1]), at(VIL, V.drum)],
  [C15C_OBJ.act3]: [at(VIL, V.drum)],
};
const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CH15C_OBJECTIVE_TALK = {
  [C15C_OBJ.go]: T4('草の北に、煙が見えた。行ってみよう。', 'ドン、ドコ、ドン！　呼んでるぜ！', 'おいで、って言ってくれましたね。', 'はっぱの、おぼうしの子、いるかな？'),
  [C15C_OBJ.start]: T4('太鼓が鳴る方へ行けば、教えてくれる。', 'たたくのなら、任せとけ！', '絵を選んでも、いいみたいですよ。', 'どんどこ、まねっこするの！'),
  [C15C_OBJ.words]: T4('うちの一品を、だれかにあげよう。', '腹がへった！　全部食うぞ！', 'もらった料理を、次の人へあげても、いいですね。', 'とりかえっこ！　とりかえっこ！'),
  [C15C_OBJ.feast]: T4('村の東の道から、密林へ行ける。', '五匹とも、連れて帰るぞ！', '空っぽのおけが、気になります。', 'きょうりゅうの子、まいごなの？'),
  [C15C_OBJ.trail]: T4('つると花を使って、北へ進もう。', '花に飛ばされるの、最高だぜ！', '何か、落ちているかもしれませんよ。', 'つるさん、ぎゅーって、つかまるの！'),
  [C15C_OBJ.behind]: T4('石を渡って、滝の中へ入れるはずだ。', 'ぬれたって、かわくさ！', '輪が出たら、少し待ちましょう。', 'たきの、うらっかわ！　ひみつの道！'),
  [C15C_OBJ.jungle]: T4('灯りをよけて、おりを開けよう。', 'こっそりは、苦手なんだよな…。', 'たるのかげで、一休みできますよ。', 'しーっ。そーっと、だよ。'),
  [C15C_OBJ.sneak]: T4('船着き場の前に、何かいるぞ。', '船長とやらに、文句を言うぜ！', '子どもたちは、もう安全です。', 'こわいおじさん、いるかなあ。'),
  [C15C_OBJ.mid]: T4('船の前へ行こう。もう一息だ。', '次は、船長本人だな！', '準備は、いいですか？', 'たるが、ごろごろ、してるよ！'),
  [C15C_OBJ.boss]: T4('村へ帰ろう。みんなが待っている。', '宴会だ！　太鼓だ！', 'きっと、大きな「ありがとう」ですよ。', 'おなかすいた！　かえろう！'),
  [C15C_OBJ.act3]: T4('遠くの、あの音は、何だったんだろう。', '返事をしたやつに、会いに行こうぜ！', '{buddy}が、北ばかり見ています。', 'もういっかい、どん、っていうかな？'),
};
export const CH15C_PROGRESS = [[C15C_NEED, C15C_OBJ.go], ...ORDER.slice().reverse().map(([f, k]) => [f, C15C_OBJ[k]])];
export function applyCh15c(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c15cScripts(open));
  for (const id of CH15C_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}
mergeBossHints({}, { retry: { [C15C_BATTLE.cage]: 'c15c_cage_event', [C15C_BATTLE.captain]: 'c15c_captain_event' }, who: { [C15C_BATTLE.cage]: NO, [C15C_BATTLE.captain]: NO } });
