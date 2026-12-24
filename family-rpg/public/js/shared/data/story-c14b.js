// 第4部「まだ見ぬ大陸 ― 四つの王国」第3章「わけあう日」第2幕「五つめの国」（第146回 A班: 世界と 物語）の だいほん
// （data/story-c14.js の applyCh14 で まぜる。applyCh14b）
// ※ ネタバレ注意（docs/plan-part4.md の 15〜17。芯は 17-0）
// 0 今の 村の 空の 台（題。c14b_start）→ 1 50年前の 祭り（c14b_fair）→ 2 四つの 遊びで 歌の つづき（data/story-c14b-fair.js。c14b_song）
//   → 3 空の 荷車 → 豆を 植える（c14b_empty）→ 4 豆の木（中ボス c14b_goose）→ 5 雲の上の 屋敷（ボス）→ 6 わけ（c14b_giant）
//   → 7 約束（c14b_vow）→ 8 今（c14_act2）
// ※ 守る こと（テストで 見る）:
//   ・「どうして、あの 1枚だけ ぬれて いたのか」は、お皿と せりふ 1つだけ。だれも 説明しない
//   ・お皿の 数「四百と、十一枚」は 場面 1 で 1回だけ。約束の 場面では 数を 言わない
//   ・歌の さいごの 1行は だれも 歌わない（第4幕の「わけあう日」まで とって おく）
//   ・子の 足もとの 影が ない ことに、だれも ふれない（noShadow・shadow: false）
//   ・村の 人も、王の 子たちも、大男も 悪者に しない。カイは 出さない・第1部と 第2部の ひみつに ふれない・もとの 作品の 名前を 使わない
//   ・過去で した ことは、今に のこる（第6章）。ただし、はじめから そうだった（第1幕で もう 見て いる 物の わけが 分かる）
import {
  C14B, C14B_NEED, C14B_VERSES, C14B_TRACKS, C14B_BATTLE, C14B_ACT_TITLE, C14B_GO_OBJ, C14B_END_OBJ,
} from '../maps/c14b-flags.js';
import { PART4_C14C_OPEN, C14C_GO_OBJ } from '../maps/c14c-flags.js';
import {
  C14B_MAP, C14B_NOW, C14B_MARK, C14B_KEY, C14B_SAY, C14B_GIANT, C14B_ART, C14B_BOSS_MON,
} from '../maps/c14b-names.js';
import { C14A_TRACKS } from '../maps/c14a-flags.js';
import { C14A_CHILD, C14A_ART, C14A_RAT, C14A_MAP } from '../maps/c14a-names.js';
import { TOWN_POS14A, TABLES14A, ROAD_POS14A, LAKE_POS14A } from '../maps/c14a-rows.js';
import { FOLK, FOLK_KIDS } from '../maps/c14b-folk.js';
import { TOWN_POS14B, FOOT_POS14B, STALK_POS14B, HOUSE_POS14B } from '../maps/c14b-rows.js';
import { C14A_LAKE } from '../maps/c14a-names.js';
import { C13D_GANG_NAMES, C13D_GANG_ART } from '../maps/c13d-names.js';
import { SPICA_NAME } from '../maps/c9a-flags.js';
import { MONSTERS } from './monsters.js';
import { mergeBossHints } from './boss-hints.js';
import { fairScripts, songObjective, SONG_OBJ_ALL, SONG_TARGETS, SONG_TALK, SONG_PROGRESS, FAIR_STORY_SCRIPTS, KID_LOOK } from './story-c14b-fair.js';

const S = (who, ...lines) => lines.map((l) => ['say', who, l]);
const N = (...lines) => lines.map((l) => ['say', null, l]);
const SP = SPICA_NAME;
const NO = 'ノクト';
const OW = C14A_CHILD;
const GG = C14B_GIANT;
const GB = C14A_RAT;
const MU = C13D_GANG_NAMES.boss;
const KO = C13D_GANG_NAMES.mate;
const NY = C13D_GANG_NAMES.cat;
const KW = '水の国の荷車の人', KF = '食べ物の国の荷車の人', KL = '明かりの国の荷車の人', KZ = '風の国の荷車の人';
const face = (who, mood = '') => [['showMon', `npc:${who}_face${mood ? `_${mood}` : ''}`]];
const faceOff = () => [['showMon', null]];
const showMon = (id) => (MONSTERS[id] ? [['showMon', id]] : []);
const PAST = C14B_MAP.town;
const NOW = C14B_NOW;
const FOOT = C14B_MAP.foot;
const TP = TOWN_POS14A;
const BP = TOWN_POS14B;

// ───── 題の 画面 ─────
export const C14B_TITLE = { act: `第2幕　${C14B_ACT_TITLE}`, end: `第2幕　${C14B_ACT_TITLE}` };

// ───── 目標の 文（ネタバレしない。場所と しくみだけ）─────
export const C14B_OBJ = {
  go: C14B_GO_OBJ,
  start: '祭りの村の、大皿のそばへ行こう',
  song: '大皿のそばの子に、歌を聞かせよう',
  empty: '村の南の豆の木を、登ろう',
  goose: '雲の上の屋敷で、大皿を探そう',
  giant: '村の、長い食卓へもどろう',
  vow: '今の村の、長い食卓へもどろう',
  act2: PART4_C14C_OPEN ? C14C_GO_OBJ : C14B_END_OBJ, // 第147回: 第3幕が 開いて いれば 第3幕の はじまりの 文
};
export const C14B_OBJ_ALL = [...Object.values(C14B_OBJ), ...SONG_OBJ_ALL];
export function objective14b(has) {
  for (const k of ['act2', 'vow', 'giant', 'goose', 'empty', 'song']) if (has(C14B[k])) return C14B_OBJ[k];
  if (has(C14B.fair)) return songObjective(has);
  return has(C14B.start) ? C14B_OBJ.start : C14B_OBJ.go;
}
// しるしと いっしょに、目標の 文も しずかに 直す（場面の とちゅうで 切れても、もどった 時の 目標・地図の 印が 正しい）
const mark = (k) => [['flag', C14B[k]], ['call', (run) => { const c = run.owner.char; c.objective = objective14b((f) => !!c.flags?.[f]); }]];
const objStep = () => ['call', async (run) => { await run.runSteps([['objective', objective14b((f) => !!run.owner.char.flags?.[f])]]); }];

// ───── 時を こえる（砂の うず → 切りかえ。だいほんに 出て いる みんなで）─────
const shift = (map, p, dir, past) => [
  ['sfx', 'spell'],
  ['call', (run) => run.runSteps([['timeShift', 'in', run.everyone.map((m) => m.id), past ? 'past' : 'present']])],
  ['teleport', map, p.x + 0.5, p.y + 0.5, dir],
];
const shiftOut = (past) => [['call', (run) => run.runSteps([['timeShift', 'out', run.everyone.map((m) => m.id), past ? 'past' : 'present']])]];

// 谷の子（役者。足もとの 影は かかない）
const kid = (id, x, y, mood = '', dir = 'down') => [['actor', id, { sprite: `${C14A_ART.child}${mood ? `_${mood}` : ''}`, x, y, dir, shadow: false }]];
// カメラが 食卓の 上を 西から 東へ わたる（第1幕の「だれも いない 村」と 同じ 道すじ）
const pan = (y, x0, x1, step) => { const out = []; for (let x = x0; x <= x1; x += step) out.push(['look', x, y]); return out; };

// ───── 0 朝（今の 村の 空の 台）─────
function startScene() {
  const B = TP.big;
  return [
    ['bgm', null],
    ['look', B.x + 1, B.y + 1],
    ['hideNpc', 'c14a_ratman'],
    ...N('空っぽの、円い台。\n最後の日付は、五十年前。'),
    ['actor', 's0_k', { sprite: C13D_GANG_ART.mate, x: B.x - 2.5, y: B.y + 1.6, dir: 'right' }],
    ['actor', 's0_r', { sprite: C14A_ART.rat, x: B.x + 4.5, y: B.y + 1.6, dir: 'left' }],
    ...S(KO, 'スープ、一人分、とってあるからな。\n冷めないうちに、見つけてこいよ！'),
    ...S(GB, '皿は、見とくぜ。\n…かじらねえよ。何だ、その目は！'),
    ['sfx', 'sparkle'],
    ...N('台の、最後の日付に近づけると、\n時の砂時計が、さらさらと鳴った。'),
    ...S(NO, '五十年前の、わけあう日。\n…行けるのか。'),
    ...S(SP, '行こう。\nあの子が、いた日へ。'),
    ['remove', 's0_k'], ['remove', 's0_r'], ['hideNpc', 'c14a_ratman', false],
    ['bgm', C14B_TRACKS.title],
    ['chapter', '第3章　わけあう日', C14B_TITLE.act],
    ['bgm', null],
    ...mark('start'), ['sync'],
    ...shift(PAST, BP.land, 'up', true),
    ...fairScene(),
  ];
}

// ───── 1 祭りの 日（第1幕の 静かな 村と、同じ 道すじで 見る）─────
function fairScene() {
  const [A] = TABLES14A;
  const C = TP.child;
  return [
    ['look', A.x0 + 1, A.y + 1],
    ['bgm', C14B_TRACKS.fair],
    ...shiftOut(true),
    ...N('音が、あふれた。'),
    ['wait', 500],
    ...N('煙が、五本も六本も、上がっている。\n犬が、ほえる。子どもが、走る。'),
    ...pan(A.y + 1, A.x0 + 1, A.x1, 1.5),
    ...N('長い、長い食卓。\n空いた席が、一つもない。'),
    ['look'],
    ...S(SP, '…だれか、いますかー！'),
    ['wait', 400],
    ...S('祭りの人たち', 'いるよー！　いるぞー！\nここ、つめれば、座れるよー！'),
    ['wait', 700],
    ['hideNpc', 'c14b_owan'],
    ...kid('ow', C.x + 1.6, C.y + 0.3, 'warau', 'down'),
    ['look', C.x + 0.5, C.y - 0.5],
    ...S('？？？', 'どうぞ、どうぞ！\nあったかいよ！　おかわり、あるよ！'),
    ...N('大皿の横で、小さな子が、\n声を張り上げている。'),
    ...N('大きすぎるエプロン。\n手には、布が一枚。'),
    ...S(SP, 'オワ…'),
    ...S(NO, 'しっ。'),
    ['wait', 500],
    ...face(C14A_ART.child, 'warau'),
    ...S('？？？', '…あっ。\nはじめまして！'),
    ['wait', 700],
    ...faceOff(),
    ...S(SP, '…は、はじめまして！'),
    ...S(OW, `${OW}！　お皿の、番！`),
    ...S(OW, 'お皿はね、四百と、十一枚。\n今日は、全部、よごれるんだよ！'),
    ...S(NO, '…うれしいのか。よごれるのが。'),
    ...S(OW, 'うん！　だって、\nみんなが来たって、ことでしょ。'),
    ...S(OW, '夕方にね、荷車が四つ、来るの。\n大皿が、山盛りになるよ！'),
    ...S(OW, 'そしたら、みんなで歌うの。\nわけあう日の歌。…知ってる？'),
    ...S(SP, '水を一口。パンを半分こ。\n…そこまでなら。'),
    ...S(OW, 'じゃあ、続き、集めてきて！\n四つの国の子が、一つずつ、知ってるよ。'),
    ...mark('fair'), ['sync'],
    ['remove', 'ow'], ['hideNpc', 'c14b_owan', false],
    ['look'],
    ...S(NO, 'ここは、五十年前だ。\nここでしたことは、今に残る。…よく見ておこう。'),
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 3 空の 荷車（夕方）─────
//   場所: 荷車は 北の 道から 来て、北の 食卓の うしろに ならぶ。大皿の 台は 食卓の 間
const CART_Y = 10.9;
const CARTS = [['water', 17], ['bread', 20], ['lamp', 23.6], ['wind', 26.6]];
// 空の 荷車の 曲（F班の audio-c14b.js の EMPTY_STEPS と 同じ）: 0 はじめ → 1〜4 荷車が 着いた → 5「…もう、ないや」（1音だけ のこって、あとは 音が ない）
const lonely = (n) => ['bgm', C14B_TRACKS.empty, n > 4 ? { level: 0.2, phase: 1 } : { level: Math.round((1 - n * 0.2) * 10) / 10 }];
const cartIn = (i) => {
  const [k, x] = CARTS[i];
  return [
    ['actor', `ct${i}`, { sprite: `c14bx_cart_${k}`, x: 15, y: 1.5, dir: 'down' }],
    ['sfx', 'c14b_cart'],
    ['move', `ct${i}`, [[15, CART_Y], [x, CART_Y]], { speed: 5.5, keepDir: true }],
    lonely(i + 1), // 1台 着く たびに、楽器が 1つ いなくなる
  ];
};
// 大皿（台の タイル）: 山もり → 半分 → から → なくなる。場面の 間だけの しるし（maps/c14b.js の gates）
const dish = (n) => [['flag', C14B_MARK[n]], ['sync']];
const CART_SEATS = [[18.5, 18.2, 'right'], [17.1, 18.2, 'right'], [16.6, 17.4, 'right'], [15.7, 18.2, 'right'], [15.2, 17.4, 'right'], [14.3, 18.2, 'right']];
const HALF_OFF = [['unflag', C14B_MARK.eve], ['unflag', C14B_MARK.half], ['unflag', C14B_MARK.bare], ['unflag', C14B_MARK.gone]];
function emptyScene() {
  const C = TP.child, B = TP.big;
  const table = ['look', B.x + 1, B.y + 0.5];
  const carts = ['look', 21.5, 12.2];
  return [
    ['fade', 'out'],
    ...HALF_OFF, ['sync'], // とちゅうで 切れた 時の しるしが のこって いても、山盛りの 昼から
    // 大皿の 左に ならぶ（話した 向きに よって、仲間の 列が 子や 大皿を かくさない ように）
    ['teleport', PAST, 18.5, 17.6, 'right'],
    ['followSeats', CART_SEATS],
    ['look', C.x + 0.5, C.y],
    ['hideNpc', 'c14b_owan'],
    ...kid('ow', C.x + 1.6, C.y + 0.3, 'warau'),
    ['fade', 'in'],
    ...N('四人の子に教わった歌を、\n順番に、歌った。'),
    ...S(SP, '♪　水をひとくち\n♪　パンを半分こ'),
    ...S(NO, '♪　明かりを一つ\n♪　風が運ぶよ'),
    ...S(OW, '合ってる！　全部、合ってる！\nあとは、みんなで歌うところだけ！'),
    ['sfx', 'bond'],
    ...N('カーン…。\n「ごはんだよ、のかね」が、鳴った。'),
    ['flag', C14B_MARK.eve], ['sync'],
    ...N('日が、かたむいた。\n食卓のすみから、歌が始まる。'),
    ...S('祭りの人たち', '♪　手ぶらでおいで\n♪　お皿を並べて'),
    ...S(OW, 'あっ。来た！\n荷車だ！'),
    lonely(0),
    carts,
    ...cartIn(0),
    ...S(OW, 'いらっしゃい！\n重かったでしょう、手伝うよ！'),
    ...S(KW, 'いやあ、すまん。\nうちは、今年は、だめでね。'),
    ...S(KW, '日照りで、川まで、空っぽさ。\nまあ、ほかの国が、持ってくるだろう。'),
    ...N('荷台には、空のたるが、四つ。\n…ころん、と鳴った。'),
    ...S(OW, '大丈夫！\nどうぞ、座って！'),
    ...cartIn(1),
    ...S('ムギ', '父ちゃん。\n…荷車、軽いね。'),
    ...S(KF, 'うちも、今年は、だめでね。\n蔵を、泥棒に、やられたんだ。'),
    ...S(KF, 'なあに、一つくらい、なくたって。\nほかが、持ってくるだろう。'),
    ...S(OW, 'うん！\nどうぞ、座って。'),
    ...cartIn(2),
    ...S(KL, 'ごめんなさいね、今年は、だめで。\nこうもりの伯爵が、来たものだから…。'),
    ...S(KL, 'でも、ほかの国が、\n持ってきて、くださるのでしょう？'),
    ...S(OW, '…どうぞ。'),
    ...cartIn(3),
    ...N('最後の荷車は、\nからからと、よく鳴った。'),
    ...S(KZ, '今年は、だめでね。\nほら、魔女が、風を…。'),
    ...N('その人は、ならんだ荷台を見て、\n言いかけた言葉を、飲み込んだ。'),
    ['wait', 900],
    ...N('四台の荷車が、ならんだ。\nどれも、空だった。'),
    ['wait', 700],
    table,
    ...kid('ow', C.x + 1.6, C.y + 0.3, ''),
    ...S('祭りの人たち', '♪　となりに…'),
    ...N('歌が、小さくなった。'),
    ...N('だれかが、大皿に、手を伸ばした。\nとなりの人も、手を伸ばした。'),
    ...N('悪い人は、一人もいなかった。\nただ、いつもより、少しだけ多く、取った。'),
    ...dish('half'),
    ...S(OW, 'どうぞ。…どうぞ。'),
    ['wait', 500],
    ...S('祭りの人たち', 'うちは、まだだぞ。\n…うちだって、子どもが待ってるんだ。'),
    ...S('祭りの人たち', '三つも取っただろう！\n何も持ってこないで、よく言うよ！'),
    ...S(KID_LOOK.water.name, 'お、おみずなら、ある！\nわしが、はこんだ、おみずが…'),
    ...N('だれも、聞いていなかった。'),
    ['sfx', 'step'],
    ...N('笛吹きが、なべのふたを、開けた。\n…中を見て、そっと、閉めた。'),
    ...N('太鼓が、止まった。\n笛も、止まった。'),
    ...kid('ow', C.x + 1.6, C.y + 0.3, '', 'up'),
    ...dish('bare'),
    ...S(OW, 'どうぞ…。\nあ。'),
    ['wait', 900],
    ...kid('ow', C.x + 1.6, C.y + 0.3, 'gaman'),
    lonely(5),
    ...S(OW, '…もう、ないや。'),
    ['wait', 1400],
    ...N('はしの席の女の子が、泣いて、走り出した。\n小さなくつが、片方、残った。'),
    ['sfx', 'step'], ['hideNpc', 'c14b_f_u2'],
    ...giantComes(),
    ...beanSteps(),
  ];
}
// 祭りの 人が、少しずつ いなく なる（3回に 分けて。はじめは ナミ）
const GONE = [...FOLK, ...FOLK_KIDS].map((f) => f[0]);
const leave = (n) => GONE.filter((_, i) => i % 3 === n).map((id) => ['hideNpc', id]);
// 大男が 雲から 下りて、大皿を かついで いく
function giantComes() {
  const B = TP.big, C = TP.child;
  const gx = B.x + 1, gy = B.y + 2.6;
  return [
    ['sfx', 'c14b_stomp'], ['shake'], ['wait', 700], ['sfx', 'c14b_stomp'], ['shake'],
    ...N('ずしん。\n食卓に、大きな影が、落ちた。'),
    ['actor', 'gg', { sprite: C14B_ART.giant, scale: 1.5, x: gx + 1.5, y: gy, dir: 'left' }],
    ['move', 'gg', [[gx + 1.5, gy, 9], [gx + 1.5, gy, 0]], { speed: 14, keepDir: true }],
    ['shake'],
    ...S('大男', '…うるせえ。'),
    ...N('その声で、みんな、だまった。'),
    ...S('祭りの人たち', '雲の上の、ドン・ガリガンだ…！'),
    ...N('大男は、空っぽの大皿を、\nひょいと、背中にかついだ。'),
    ['flag', C14B_MARK.gone], ['sync'],
    ...S('大男', 'この皿は、もらっていく。'),
    ['actor', 'gg', { sprite: `${C14B_ART.giant}_sara`, scale: 1.5, x: gx + 1.5, y: gy, dir: 'up' }],
    ['move', 'gg', [[gx + 1.5, gy, 0], [gx + 1.5, gy, 13]], { speed: 9, keepDir: true }],
    ['remove', 'gg'],
    ...S('祭りの人たち', 'ど、泥棒だ！\nおい、だれか、追いかけろ！'),
    ...S('祭りの人たち', 'おまえが行けよ。\nいいや、そっちが行け。'),
    ...leave(0),
    ...N('一人、帰った。\nまた一人、帰った。'),
    ...leave(1),
    ['wait', 600],
    ...CARTS.map((_, i) => ['remove', `ct${i}`]),
    ...leave(2),
    ...N('空の荷車が、来た時より、\nずっと軽い音で、帰っていった。'),
    ['look', C.x + 0.5, C.y],
  ];
}
// 豆を 植える（村の 南の 先。第1幕で「谷の おくの 霧」だった 所）
function beanSteps() {
  const P = FOOT_POS14B.watch, R = FOOT_POS14B.root[0];
  return [
    ['wait', 700],
    ...kid('ow', TP.child.x + 1.6, TP.child.y + 0.3, 'gaman'),
    ...S(OW, 'お皿、数えなきゃ。\n…大皿の分、足りないや。'),
    ...S(SP, '取り返してくる！\n雲の上でも、どこでも！'),
    ...S(NO, 'どうやって登る。'),
    ...N(`${OW}は、おわんを、のぞいた。\n底に、豆が、一つぶ。`),
    ...S(OW, 'スープに入れるの、忘れた豆。'),
    ...S(OW, '…植えたら、増えるかな。'),
    ['fade', 'out'],
    ['remove', 'ow'],
    ['followSeats'],
    ['teleport', FOOT, P.x + 0.5, P.y + 0.5, 'up'],
    ...kid('ow', R.x + 1, R.y + 1.9, '', 'up'),
    ['look', R.x + 1, R.y + 1],
    ['fade', 'in'],
    ...N('村の、南のはし。\n土に、豆を、そっと入れた。'),
    ...S(OW, 'おやすみ。'),
    ['wait', 900],
    ['sfx', 'rumble'], ['shake'],
    ['move', 'ow', [[R.x + 3, R.y + 3.6]], { speed: 6, keepDir: true }],
    ['flag', C14B_MARK.dusk], ...mark('empty'), ...HALF_OFF, ['sync'],
    ['sfx', 'c14b_grow'], ['hideNpc', 'c14b_trunk_new'],
    ...['c14b_grow_1', 'c14b_grow_2', 'c14b_grow_3', 'c14b_grow_4', 'c14b_grow_5', 'c14b_stalk_new'].flatMap((q) => [['actor', 'bean', { sprite: q, x: R.x + 1, y: R.y + 0.4, dir: 'down', shadow: false }], ['wait', 170]]),
    ['remove', 'bean'], ['hideNpc', 'c14b_trunk_new', false], ['flash'],
    ['look', R.x + 1, R.y - 2],
    ...N('ぽこん。にょき。\nにょきにょきにょきにょき…！'),
    ['shake'],
    ...S(OW, '…ふえすぎ。'),
    ['wait', 600],
    ['look', R.x + 1, R.y + 2],
    ...S(SP, '一緒に、行く？'),
    ...S(OW, 'ううん。お皿の、番だから。'),
    ...S(OW, 'だれか、もどってくるかもしれないし。\nお皿、出して、待ってる。'),
    ['remove', 'ow'],
    ...GONE.map((id) => ['hideNpc', id, false]), ['hideNpc', 'c14b_owan', false],
    ['look'],
    objStep(),
    ['bgm', 'resume'],
  ];
}

// ───── 4 豆の木の 上（中ボス）─────
function gooseScene(first) {
  const B = STALK_POS14B[1].boss;
  return [
    ['bgm', null],
    ['look', B.x, B.y + 1],
    ...(first ? [
      ...N('雲の上に、出た。\n大きな門の前に、大きな、おしり。'),
      ...S('？？？', 'グワッ！？\nだれだい、人のおしりを、見るのは！'),
      ...S(SP, 'ごめんなさい！\n大きくて、つい…。'),
      ...S('大ガチョウ', '玄関番だよ、玄関番！\n旦那さまは、今日は、だれにも会わないよ。'),
      ...S(NO, '大皿を、返してもらいに来た。'),
      ...S('大ガチョウ', 'だめ、だめ！　旦那さまはね、\n帰ってから、一度も、いばってないんだよ。'),
      ...S('大ガチョウ', 'あんなに、しょげてる時に、客だなんて！\nグワーッ！'),
    ] : S('大ガチョウ', 'また来たのかい！\nしつこい客だね、グワーッ！')),
    ...showMon(C14B_BOSS_MON.goose),
    ['battle', C14B_BATTLE.goose],
    ['showMon', null],
    ['bgm', null],
    ...S('大ガチョウ', 'グワ…。\nつ、強い客だねえ。'),
    ...S('大ガチョウ', '…あんたたち、旦那さまを、\n笑いに来たんじゃ、ないんだね？'),
    ...S(SP, 'お話ししに来たの。'),
    ...S('大ガチョウ', 'なら、お入り。\n…くつの雲は、はらっとくれよ。'),
    ...mark('goose'), ['sync'],
    ['sfx', 'door'],
    objStep(),
    ['look'],
    ['bgm', 'resume'],
  ];
}

// ───── 5 屋敷の 奥（ボス）→ 6 わけ ─────
function giantScene(first) {
  const B = HOUSE_POS14B[1].boss;
  return [
    ['bgm', null],
    ['look', B.x + 0.5, B.y + 2],
    ...(first ? [
      ['hideNpc', 'c14b_giant_npc'], ['actor', 'gi', { sprite: C14B_ART.giant, scale: 1.5, x: B.x + 1, y: B.y + 0.5, dir: 'up' }],
      ...N('きゅっ。きゅっ。\n大きな背中が、何かを、磨いている。'),
      ...N('ひざの上に、大皿。\nぴかぴかの、大皿。'),
      ['face', 'gi', 'down'],
      ...S(GG, '…だれだ。\nガア子は、どうした。'),
      ...S(NO, '下の村から来た。\n大皿を、返してほしい。'),
      ...S(GG, '返したら、また、取り合う。\n返さねえ。'),
      ...S(SP, 'でも、あれは、みんなの…'),
      ...S(GG, 'みんなの物だから、けんかになるんだろうが！'),
      ['shake'],
      ...N('窓が、びりびりと鳴った。\n大男は、あわてて、お皿を、だきしめた。'),
      ...S(GG, '…割れたら、どうする。\n大きい声、出させるな。'),
      ...S(GG, '取りに来たってんなら、\nおらから、取ってみろ。…そうっと、な！'),
    ] : S(GG, 'まだ、いたのか。\n…皿には、さわるなよ。')),
    ['bgm', C14B_TRACKS.giant],
    ['remove', 'gi'], ['hideNpc', 'c14b_giant_npc', false],
    ...showMon(C14B_BOSS_MON.giant),
    ['battle', C14B_BATTLE.giant],
    ['showMon', null],
    ['bgm', null],
    ...S(GG, '…まいった。\n皿は。皿は、割れてねえか。'),
    ...N('大皿には、ひび一つ、なかった。'),
    ...S(GG, '…そうか。\nよかった。'),
    ['wait', 700],
    ...S(SP, 'ねえ。\nどうして、持っていったの？'),
    ...S(GG, 'けんかのもとは、ねえ方が、いい。'),
    ...N('大男は、太い指を一本、立てた。\n「…ほら。静かに、なったろ」'),
    ['wait', 1600],
    ...N('下からは、もう、どなり声はしない。\n…笑い声も、しない。歌も、しない。'),
    ['wait', 900],
    ...S(GG, '…静かに、なりすぎた。'),
    ['bgm', C14B_TRACKS.vow],
    ...S(GG, '毎年な。雲に、寝そべって、聞いとった。\nあの歌を。'),
    ...S(GG, '三べんだけ、下りた。スープを、ごちそうになってな。\nちゃんと、帳面に、書いて帰った。'),
    ...S(GG, '「おいしかった」。「とてもおいしかった」。\n「おかわりした」。'),
    ...S(GG, 'おら、あの歌が、\n好きだった、だけだ。'),
    ['wait', 900],
    ...N('大きな手が、お皿を、ふく。\nきゅっ。きゅっ。'),
    ...S(GG, '…皿は、預かっとく。\n仲よく取りに来たら、いつでも、返す。'),
    ...S(NO, 'いつでも、だな。'),
    ...S(GG, 'いつでもだ。\n毎日、磨いて、待っとる。'),
    ...S(GG, '…なあ。下の、ちっこいの。\nまだ、いるか。'),
    ...S(SP, 'うん。お皿の、番をしてる。'),
    ...S(GG, 'なら、早く、行ってやれ。\n…一人の晩めしは、まずい。'),
    ...mark('giant'), ['sync'],
    ['fade', 'out'],
    ...vowSteps(),
  ];
}

// ───── 7 約束（50年前の 夜の 村。とちゅうで 切れても、ここから つづく）─────
// ついて くる 仲間の 席（食卓の 南がわ。第1幕の 夜の 食卓と 同じ 席）
const SEATS = [[18.5, 21.5, 'up'], [24.5, 21.5, 'up'], [17.2, 21.5, 'up'], [25.8, 21.5, 'up'], [16, 21.5, 'up'], [27, 21.5, 'up']];
// 答え方: 何を えらんでも「行く」。その 言葉を、今の お皿の うらに 見つける
export const VOW_SAY = [
  { pick: '「必ず、来るよ」', kid: '「必ず、来る」…。', back: '「必ず、来るよ」って。' },
  { pick: '「うん。また、明日」', kid: '「また、明日」…。', back: '「また、明日」って。' },
  { pick: '「約束する」', kid: '「約束」…。', back: '「約束する」って。' },
  { pick: 'だまって、うなずく', kid: '…「うん」って、した。', back: '「うなずいて、くれた」' },
];
//   えらぶのは 1人・物語は リーダーの もの。いっしょに 見て いる 家族で、まだ 自分の 言葉が ない 人にも 同じ 言葉を のこす（あとで リーダーが かわっても 出る）
const saySet = (i) => ['call', (run) => {
  for (const c of new Set([run.owner.char, ...run.everyone.map((m) => m.char)])) if (c && (c === run.owner.char || !c.quests?.[C14B_SAY])) (c.quests ||= {})[C14B_SAY] = i + 1;
  run.world.markDirty?.();
}];
export const vowOf = (c) => VOW_SAY[Math.max(0, Math.min(VOW_SAY.length, Number(c?.quests?.[C14B_SAY]) || 1) - 1)];
function vowSteps() {
  const C = TP.seat;
  const sit = (mood = '', dir = 'down') => kid('ow', C.x + 0.5, C.y + 0.6, mood, dir);
  return [
    ['fade', 'out'],
    ['teleport', PAST, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'],
    ['followSeats', SEATS],
    ['night', true],
    ['hideNpc', 'c14b_owan'],
    ...sit(),
    ['look', C.x + 0.5, C.y - 1],
    ['bgm', null],
    ['fade', 'in'],
    ...N('村へ、もどった。\nもう、だれも、いなかった。'),
    ['wait', 700],
    ...N('車輪のあとが、四本。\n北の道へ、続いている。'),
    ['look', C.x + 0.5, C.y + 0.5],
    ['wait', 500],
    ...N('長い食卓に、小さな明かりが、一つ。\nきゅっ、きゅっ、と、音がする。'),
    ['bgm', C14B_TRACKS.vow],
    ...S(OW, 'あ。おかえりなさい。'),
    ...S(SP, '…みんなは？'),
    ...S(OW, '帰ったよ。急いでたみたい。\nお皿、よごれたままで、行っちゃった。'),
    ...S(OW, 'いいの。\nお皿の、番だから。'),
    ...N('{name}は、布を一枚、取った。\nとなりに座って、お皿を、ふいた。'),
    ['wait', 900],
    ...N('きゅっ。きゅっ。きゅっ。'),
    ['wait', 900],
    ...S(SP, '大皿ね、割れてなかったよ。\n雲の上で、ぴかぴかにしてもらってる。'),
    ...S(OW, 'ほんと？\n…よかったあ。'),
    ...S(OW, 'あのね。\n歌、最後まで、歌えなかったの。'),
    ...S(SP, '最後は、何て、歌うの？'),
    ...S(OW, '内緒。\nみんながいる時に、歌うところだから。'),
    ['wait', 900],
    ['sfx', 'sparkle'],
    ...N('さらさら、さらさら。\n荷物の中で、砂が、落ち始めた。'),
    ...S(NO, '…時間だ。'),
    ...sit('odoroku'),
    ...S(OW, '帰るの？'),
    ['wait', 1200],
    ...sit('gaman'),
    ...face(C14A_ART.child, 'gaman'),
    ...S(OW, '…そっか。\nおうちの人、待ってるもんね。'),
    ...N(`${OW}は、にこっと、しようとした。\n…お皿を、持ち直した。`),
    ...S(OW, '…ねえ。あしたも、来る？'), // 第1幕の 夜の「…ねえ。あしたも、いる？」と 同じ 言い方
    ...faceOff(),
    ['wait', 600],
    ['choice', 'さらさら、さらさら。砂は、もう、わずか。', VOW_SAY.map((v) => v.pick), VOW_SAY.map((v, i) => [saySet(i), ...S(OW, v.kid)])],
    ...N(`${OW}は、その言葉を、口の中で、\nもう一度、言った。`),
    ['wait', 700],
    ...sit('warau'),
    ...S(OW, 'じゃあ、出しておくね。\nきみの分。'),
    ...N(`${OW}は、たなから、お皿を一枚、出してきた。\n真新しい、白いお皿。`),
    ...S(OW, '一枚で、足りるよね。\n半分こ、するもんね。'),
    ['sfx', 'select'],
    ...N('ことん。\n食卓の真ん中に、置いた。'),
    ...S(OW, 'ここなら、一番、よく見えるでしょ。'),
    ['wait', 900],
    ...S(OW, '…走らなくても、いいからね。'),
    ...mark('vow'),
    ['sfx', 'spell'],
    ['call', (run) => run.runSteps([['timeShift', 'in', run.everyone.map((m) => m.id), 'present']])],
    ...S(OW, 'いってらっしゃい。'),
    ['bgm', null],
    ['remove', 'ow'],
    ['unflag', C14B_MARK.dusk], ['sync'], // ここから 先、50年前の 村は また 祭りの 昼（谷の おくは 今の 大木）
    ...nowSteps(),
  ];
}

// ───── 8 今（第1幕と 同じ 席。とちゅうで 切れても、ここから つづく）─────
function nowSteps() {
  const W = TP.wet, B = TP.big;
  const W8 = FOOT_POS14B.watch, R = FOOT_POS14B.root[0]; // 谷の おくの 大木
  return [
    ['unflag', C14B_MARK.back], ['sync'], // とちゅうで 切れた 時の しるし（大皿は まだ もどって いない）
    ['teleport', NOW, TP.feastSpot.x + 0.5, TP.feastSpot.y + 0.5, 'up'],
    ['followSeats', SEATS],
    ['night', false],
    ...['c14a_ratman', 'c14a_koji', 'c14a_musa', 'qv_a6_host'].map((id) => ['hideNpc', id]),
    ['actor', 'n_k', { sprite: C13D_GANG_ART.mate, x: 18.2, y: 18.3, dir: 'down' }],
    ['actor', 'n_m', { sprite: C13D_GANG_ART.boss, x: 24.8, y: 18.3, dir: 'down' }],
    ['actor', 'n_r', { sprite: C14A_ART.rat, x: 26.6, y: 18.3, dir: 'down' }],
    ['look', W.x + 0.5, W.y],
    ...shiftOut(false),
    ...S(KO, 'おっ、もう、もどったのか！\n早かったな。スープ、まだ熱いぜ！'),
    ['wait', 900],
    ...N('長い食卓に、昨日の夜のお皿が、\nよごれたまま、ならんでいる。'),
    ...N('真ん中に、一枚だけ。\nぬれたお皿が、あった。'),
    ['wait', 900],
    ...N('ふちから、しずくが、\nぽたり、と落ちた。'),
    ['bgm', C14B_TRACKS.vow],
    ...N('{name}は、そのお皿を、手に取った。\n…軽い。'),
    ...N('ほかのお皿より、ずっと、うすい。\nふちが、すり切れて、丸くなっている。'),
    ['wait', 700],
    ...N('裏に、丸い、小さな字。\n「きみの分」'),
    ['wait', 900],
    ['call', async (run) => { await run.runSteps(N(`その下に、もう一行。\n${vowOf(run.owner.char).back}`)); }],
    ['wait', 1500], // 前後の 間は 合わせて 3びょう まで
    ...S(SP, '…あした、だったのに。'),
    ['wait', 1400],
    ...S(KO, 'お、おい。どうしたんだ？\nスープ、冷めちゃうぜ？'),
    ...S(MU, '…ばか。\nちょっと、だまってなさい。'),
    ['wait', 900],
    ['bgm', null],
    ['sfx', 'c14b_stomp'], ['shake'],
    ...N('ずしん。\n谷の奥で、音がした。'),
    ['followSeats'],
    ['fade', 'out'],
    ['teleport', FOOT, W8.x + 0.5, W8.y + 0.5, 'up'],
    ['look', R.x + 1, R.y + 1],
    ['fade', 'in'],
    ...N('谷の奥の、白い霧。\n朝の光で、少しずつ、うすくなっていく。'),
    ['look', R.x + 1, R.y - 2],
    ...N('霧の柱だと、思っていた物は、\n大きな、大きな、幹だった。'),
    ...S(NO, '…豆の木だ。\nずっと、ここに、立っていたのか。'),
    ['look', R.x + 1, R.y + 1],
    ['actor', 'go', { sprite: `${C14B_ART.giantOld}_sara`, scale: 1.3, x: R.x + 1, y: R.y + 2, dir: 'down' }],
    ['move', 'go', [[R.x + 1, R.y + 2, 9], [R.x + 1, R.y + 2, 0]], { speed: 3.2, keepDir: true }],
    ...N('だれかが、下りてくる。\n一段ずつ、休み休み。背中に、大皿。'),
    ...S(GG, 'ふう。五十年も、伸びやがって。\n…長えの、なんの。'),
    ...S(GG, '昨日の夜な。歌が、聞こえた。\n五十年ぶりに。'),
    ['wait', 700],
    ...S(GG, '…やっと、取りに来たか。'),
    ...S(SP, 'うん。\n…おそくなって、ごめんね。'),
    ...S(GG, 'なあに。磨いとったら、\nすぐだ。'),
    ['fade', 'out'],
    ['remove', 'go'], ['remove', 'n_k'], ['remove', 'n_m'], ['remove', 'n_r'],
    ['teleport', NOW, B.x - 1.5, B.y + 2.5, 'up'],
    ['actor', 'go', { sprite: C14B_ART.giantOld, scale: 1.3, x: B.x + 4, y: B.y + 2.6, dir: 'left' }],
    ['look', B.x + 1, B.y + 1],
    ['fade', 'in'],
    ['sfx', 'bond'],
    ['flag', C14B_MARK.back], ['sync'],
    ...N('大皿が、円い台に、ぴたりと、もどった。\nぴかぴかで、空っぽの、大皿。'),
    ...S(GG, 'おらの番は、ここまでだ。\n乗せる物は、持ってねえ。'),
    ...S(GG, '…で、ちっこいのは。\nどこだ。'),
    ['wait', 1200],
    ...N('だれも、答えなかった。'),
    ['sfx', 'wind'],
    ...N('「…ほしい…」\n谷の、奥の、奥から。'),
    ['actor', 'v0', { sprite: 'c14bx_voice_0', x: B.x + 1, y: B.y + 1.5, dir: 'down', shadow: false }],
    ...N('「まだ…足りない…」\n声が、大皿の上で、うずをまいた。'),
    ['shake'],
    ...N('空っぽの大皿に、\n何もないことを、確かめるみたいに。'),
    ['flash'], ['remove', 'v0'],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => ['actor', `v${i + 1}`, { sprite: `c14bx_voice_${i + 1}`, x: B.x + 1 + dx * 0.6, y: B.y + 1.5 + dy * 0.4, dir: 'down', shadow: false }]),
    ['wait', 300],
    ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], i) => ['move', `v${i + 1}`, [[B.x + 1 + dx * 9, B.y + 1.5 + dy * 9, 6]], { speed: 9, keepDir: true, nowait: i < 3 }]),
    ...[1, 2, 3, 4].map((i) => ['remove', `v${i}`]),
    ...N('声が、四つに、分かれて、\n四つの空へ、飛んでいった！'),
    ...S(NO, '水の国。食べ物の国。明かりの国。風の国。\n…四つの国へ、向かっている！'),
    ...S(GG, 'ありゃあ…。\nあの日の、声だ。'),
    ...N('スピカは、うすいお皿を、\n布で包んで、胸に、だいた。'),
    ...S(SP, '…迎えに、行こう。'),
    ['flag', C14B.act2], ['unflag', C14B_MARK.back], ['sync'],
    ['remove', 'go'],
    ...['c14a_ratman', 'c14a_koji', 'c14a_musa', 'qv_a6_host'].map((id) => ['hideNpc', id, false]),
    ['look'],
    ['bgm', C14B_TRACKS.title],
    ['chapter', C14B_TITLE.end, 'クリア！'],
    // 終わって すぐに 出会いクエスト（a9）が 始まらない ように: もう この 村に いる ことに する（いちど 出て、つぎに 入った 時に 来る）
    ['call', (run) => { for (const m of run.everyone) { m.qvAt = C14B_NOW; m.qvPend = null; } }],
    ['objective', C14B_OBJ.act2],
    ['bgm', 'resume'],
  ];
}

// ───── 豆を 植える（豆の木 1・2・屋敷 1）─────
const ITEM_FOUND = [
  ['葉っぱのくぼみに、豆が一つぶ。\n…ぴょん。はねた。'],
  ['葉っぱのふとんの中に、豆が一つぶ。\n「…すぴー」', 'つまみ上げると、\n「…あと、五分」と、聞こえた気がした。'],
  ['大きな長ぐつの中に、豆が一つぶ。\nパンくずを、だきしめている。'],
];
const SOIL_LOOK = ['葉っぱの上に、ふかふかの土。\n豆を植えるのに、ちょうどよさそうだ。', '葉っぱの上に、ふかふかの土。\n日当たりも、いい。', '大きな、植木鉢だ。\n札に、大きな字。「何か、植えてえ」'];
const SOIL_PUT = [
  ['元気な豆を、土に入れた。\nもう、足踏みを、している。', 'にょきにょきにょきーっ！'],
  ['ねぼうの豆を、土に入れた。\n「…すぴー」', '…。\n……。', '「はっ！」\nにょきにょきにょきーっ！'],
  ['くいしんぼうの豆を、土に入れた。\nパンくずも、一緒に入れてやった。', 'にょき、もぐ、にょき、もぐ、\nにょきーっ！'],
];
const SOIL_ON = ['豆の芽だ。\n「もっと、伸びてもいい？」という顔だ。', '豆の芽だ。\n…また、ねている。', '豆の芽だ。\nパンくずを、待っている。'];
const itemSteps = (i) => (x) => {
  const K = C14B_KEY[i];
  if (x.flag(K.has)) return [];
  return [...N(...ITEM_FOUND[i]), ['flag', K.has], ['sync'], ['sfx', 'item'], ...N(`${K.item}を、手に入れた！`)];
};
const soilSteps = (i) => (x) => {
  const K = C14B_KEY[i];
  if (x.flag(K.on)) return N(SOIL_ON[i]);
  if (!x.flag(K.has)) return N(SOIL_LOOK[i], '…豆が、ない。');
  return [...N(SOIL_LOOK[i]), ...N(SOIL_PUT[i][0]), ...SOIL_PUT[i].slice(1).map((l) => ['say', null, l]), ['flag', K.on], ['sync'], ['sfx', 'c14b_grow'], ['shake'], ...N('つるが、すきまの向こうまで、伸びた！\n歩いて、渡れそうだ。')];
};
const gapTalk = () => N('向こう側まで、足場がない。\n…つるが、伸びていれば、渡れるのに。');

// ───── 屋敷の 大きな 物・人 ─────
const HOUSE_LOOK = {
  chair: ['大きな、いすだ。\n…見上げても、座る所が、見えない。', '一きゃくだけ。\nとなりに、もう一きゃく、置けそうなのに。'],
  table: ['大きな、机だ。\nよじ登るには、ロープがいる。', '上に、お皿が一枚、カップが一つ。\n…お客さん用は、ないらしい。'],
  cat: ['しましまの、丘だ。\n…暖かい。動いている。', '「…ぐるるるる…」\n丘では、なかった。大きな、ねこだ！'],
  book: ['大きな帳面だ。大きな字が、ならんでいる。', '「歌、よかった」「歌、よかった」\n「今日は、雨。歌、なし。さびしい」'],
  boot: ['家にできそうな、長ぐつだ。\n…少し、足のにおいがする。'],
  cheese: ['小屋くらいの、チーズだ。\n小さな歯形が、たくさんついている。', '「ネズミの分」と、札が立っている。\n…ここにも、いるらしい。'],
  bread: ['ベッドみたいな、パンだ。\n半分に、切ってある。', '…半分は、手を付けていない。\nだれの分だろう。'],
  spoon: ['ベッドになりそうな、さじだ。\n「一人用」と、書いてある。'],
  cup: ['おふろになりそうな、カップだ。\n落ちたら、上がれない。'],
  candle: ['柱みたいな、ろうそくだ。\n近くにいるだけで、ぽかぽかする。'],
};
// ひと休み（中ボスと ボスの 手前。何度でも ぜんぶ 回復）
const REST = [['fade', 'out'], ['sfx', 'heal'], ['heal'], ['wait', 700], ['fade', 'in']];
const dewTalk = () => [...N('大きな葉っぱから、朝つゆが、ぽたん、ぽたん。\nつぼに、いっぱい、たまっている。'),
  ['choice', '一口、飲んでいく？', ['飲む', 'やめておく'], [[...REST, ...N('冷たくて、少し甘い。\nHPとMPが、すっかり回復した！')], []]]];
const teaTalk = () => [...N('おふろになりそうな、カップだ。\n中のお茶から、湯気が、立っている。'),
  ['choice', '一口、もらう？', ['もらう', 'やめておく'], [[...REST, ...N('体の中から、ぽかぽかする。\nHPとMPが、すっかり回復した！')], []]]];
const windowTalk = (x) => N('大きな窓だ。下に、雲。\n雲のすきまに、小さな、小さな村。', ...(x.flag(C14B.giant) ? ['窓の下のゆかが、寝そべった形に、へこんでいる。'] : ['窓の下のゆかが、大きな人の形に、へこんでいる。\n…いつも、ここで、何をしているんだろう。']));
const gateTalk = () => N('雲の上の、大きな門だ。\n門番に、話を通さないと、開きそうにない。');
const gooseAfter = (x) => S('大ガチョウ', ...(x.flag(C14B.act2) ? ['旦那さまね、このごろ、鼻歌を歌うのさ。\n…へたくそでねえ。グワッ、グワッ！'] : x.flag(C14B.giant) ? ['旦那さまが、笑ったって？\n…今日は、卵が、二つ、生まれそうだよ。'] : ['旦那さまは、奥の広間さ。\n…お皿を、磨いてる。ずうっとね。']));

// ───── 空の 台（今 ⇔ 50年前）─────
const goPast = () => [...shift(PAST, BP.land, 'up', true), ...shiftOut(true)];
const goNow = () => [...shift(NOW, BP.land, 'up', false), ...shiftOut(false)];
// 今の 村の 台（第1幕の c14a_big を つつむ）
const bigNow = (open, old) => (x) => {
  if (!open || !x.flag(C14B_NEED)) return old ? old(x) : [];
  if (!x.flag(C14B.start)) return startScene();
  return [
    ...N(x.flag(C14B.act2) ? '大皿が、のっている。ぴかぴかで、空っぽだ。\n時の砂時計が、小さく鳴った。' : '台の、最後の日付。\n時の砂時計が、さらさらと鳴っている。'),
    ['choice', x.flag(C14B.act2) ? '五十年前の、祭りの日へ行く？' : '五十年前へ行く？', ['行く', 'やめておく'], [goPast(), []]],
  ];
};
const bigPast = (x) => [
  ...N(x.flag(C14B_MARK.dusk) ? '台の上には、もう、何もない。\n時の砂時計が、さらさらと鳴っている。' : '大皿だ。湯気の向こうに、\n四つの国の、ごちそうの山。'),
  ['choice', '砂時計で、今の村へもどる？', ['もどる', 'まだ、ここにいる'], [goNow(), []]],
];

// ───── 今の 村の 人（第1幕の 台本を つつむ）─────
const nowTalk = (open, old, fn) => (x) => (open && x.flag(C14B.start) && fn(x)) || (old ? old(x) : []);
const NOW_FOLK = {
  c14a_koji: (x) => (x.flag(C14B.act2) ? S(KO, 'スープ、また、温め直したぜ。\n…何回でも、温め直すさ。') : null),
  c14a_musa: (x) => (x.flag(C14B.act2) ? [...S(MU, 'あのうすいお皿、布で、ぐるぐるに包みなさいよ。\n割ったら、しょうちしないから！'), ['shop', 'c14a_stall']] : null),
  c14a_ratman: (x) => (x.flag(C14B.act2) ? S(GB, 'でけえ旦那が来たから、いすを、三つ、\nつなげてやった。…一つ、つぶれた。') : null),
  // ぬれた お皿（第1幕の あと）: 一枚だけ、あらって ある
  c14a_wet: (x) => (x.flag(C14B.act2) ? N('きみの分の席だ。\n…お皿は、スピカが、だいている。') : null),
};
// 四人の 王: 小さい ころの 事を、少しだけ 思い出す（どの 国の 王も）
const KING_NOW = {
  c12c_king: ['ミズハ王', '昨日の夜、夢を見たのじゃ。重い水がめを、\nだれかと、二人で運ぶ夢じゃ。', '「はなさないで」と、言うたのは…\nはて。わしだったかのう。'],
  c13a_king: ['ハーベスタ王', 'このごろ、パンを食うと、\nつい、二つに割ってしまうのじゃ。', '…半分やる相手が、\nいた気がするんじゃがのう。'],
  c13b_queen: ['ルミエラ女王', '火は、分けても、へらない。\n…わたくし、だれに、教わったのかしら。'],
  c13c_king: ['ゼフィル王', '「大きな風」を、昔、一度だけ、\n呼んだことがある気がするのじゃ。', '…一人で、ではなかったのう。'],
};

// ───── だいほん ─────
export function c14bScripts(open, OLD = {}) {
  const on = (f) => (x) => (open ? f(x) : []);
  const out = {
    ...fairScripts(open, () => emptyScene()),
    c14a_big: bigNow(open, OLD.c14a_big),
    c14b_big: bigPast,
    c14b_owan_eve: null,
    c14b_fair_event: on((x) => (x.flag(C14B.start) && !x.flag(C14B.fair) ? fairScene() : [])),
    c14b_vow_event: on((x) => (x.flag(C14B.giant) && !x.flag(C14B.vow) ? vowSteps() : [])),
    c14b_now_event: on((x) => (x.flag(C14B.vow) && !x.flag(C14B.act2) ? nowSteps() : [])),
    c14b_goose_event: on((x) => (x.flag(C14B.empty) && !x.flag(C14B.goose) ? gooseScene(!seenTalk(x, 'goose')) : [])),
    c14b_giant_event: on((x) => (x.flag(C14B.goose) && !x.flag(C14B.giant) ? giantScene(!seenTalk(x, 'giant')) : [])),
    c14b_goose_after: gooseAfter,
    c14b_gap: gapTalk,
    c14b_gate: gateTalk,
    c14b_dew: dewTalk,
    c14b_tea: teaTalk,
    c14b_h_window: windowTalk,
    ...Object.fromEntries(Object.entries(HOUSE_LOOK).map(([k, l]) => [`c14b_h_${k}`, () => N(...l)])),
    ...Object.fromEntries([0, 1, 2].flatMap((i) => [[`c14b_item${i + 1}`, itemSteps(i)], [`c14b_put${i + 1}`, soilSteps(i)]])),
    ...Object.fromEntries(Object.entries(NOW_FOLK).map(([k, f]) => [k, nowTalk(open, OLD[k], f)])),
    ...Object.fromEntries(Object.entries(KING_NOW).map(([k, [who, ...l]]) => [k, nowTalk(open, OLD[k], (x) => (x.flag(C14B.act2) ? S(who, ...l) : null))])),
  };
  delete out.c14b_owan_eve;
  // つつんだ 台本の「みんなで 見る」しるしを うつす
  for (const k of WRAPPED) if (OLD[k] && out[k]) for (const p of ['split', 'storyIf']) if (OLD[k][p] && !out[k][p]) out[k][p] = OLD[k][p];
  for (const [id, key] of [['c14b_goose_event', 'goose'], ['c14b_giant_event', 'giant']]) {
    const f = out[id];
    out[id] = (x) => { const st = f(x); return st.length ? [markTalk(key), ...st] : st; };
  }
  // 台と 大皿の 子: 物語の 場面の 時だけ、いっしょに いる 家族 みんなで
  out.c14a_big.storyIf = (x) => open && x.flag(C14B_NEED);
  out.c14b_big.storyIf = () => true;
  // 行き来だけは、リーダーが もう むこうに いても できる（後から 来た 人・残った 人が 閉じこめられない）
  out.c14a_big.splitIf = (x) => open && x.flag(C14B.start);
  out.c14b_big.splitIf = () => true;
  out.c14b_owan.storyIf = (x) => x.flag(C14B.song) && !x.flag(C14B.empty);
  return out;
}
// 中ボス・ボスは 2回めから 話を 短く（キャラに 見えない しるし。セーブしない）
const SEEN_KEY = { goose: '__c14bGooseSeen', giant: '__c14bGiantSeen' };
const seenTalk = (x, k) => !!x.c?.[SEEN_KEY[k]];
const markTalk = (k) => ['call', async (run) => {
  for (const m of [run.init, ...run.everyone]) if (m?.char) Object.defineProperty(m.char, SEEN_KEY[k], { value: true, enumerable: false, configurable: true, writable: true });
}];

export const CH14B_STORY_SCRIPTS = ['c14b_fair_event', 'c14b_vow_event', 'c14b_now_event', 'c14b_goose_event', 'c14b_giant_event', ...FAIR_STORY_SCRIPTS,
  ...[1, 2, 3].flatMap((i) => [`c14b_item${i}`, `c14b_put${i}`])];

// ───── 目標の 行き先 ─────
const at = (map, p, unless) => ({ map, x: p.x, y: p.y, ...(unless ? { unless } : {}) });
const BIGP = { x: TP.big.x, y: TP.big.y + 1 };
const [S1, S2] = STALK_POS14B, [H1, H2] = HOUSE_POS14B;
const TO_VALLEY = [at(C14A_LAKE, LAKE_POS14A.out[0]), at(C14A_MAP.road, ROAD_POS14A.south[0]), at(NOW, BIGP)];
const keyAt = (map, P, i) => [at(map, P.item, C14B_KEY[i].has), at(map, P.soil, C14B_KEY[i].on)];
const CLIMB = [...TO_VALLEY, at(PAST, BP.soil[0]), at(FOOT, FOOT_POS14B.root[0]), ...keyAt(C14B_MAP.stalk1, S1, 0), at(C14B_MAP.stalk1, S1.up[0]), ...keyAt(C14B_MAP.stalk2, S2, 1)];
export const CH14B_OBJECTIVE_TARGETS = {
  [C14B_OBJ.go]: TO_VALLEY,
  [C14B_OBJ.start]: [...TO_VALLEY, at(PAST, TP.child)],
  ...Object.fromEntries(Object.entries(SONG_TARGETS).map(([k, l]) => [k, [...TO_VALLEY, ...l]])),
  [C14B_OBJ.song]: [...TO_VALLEY, { npc: 'c14b_owan' }],
  [C14B_OBJ.empty]: [...CLIMB, at(C14B_MAP.stalk2, { x: S2.boss.x, y: S2.scene.y })],
  [C14B_OBJ.goose]: [...CLIMB, at(C14B_MAP.stalk2, S2.up[0]), ...keyAt(C14B_MAP.house1, H1, 2), at(C14B_MAP.house1, H1.up[0]), at(C14B_MAP.house2, { x: H2.boss.x, y: H2.scene.y })],
  [C14B_OBJ.giant]: [...TO_VALLEY, at(PAST, { x: TP.feast.x + 11, y: TP.feast.y })],
  [C14B_OBJ.vow]: [...TO_VALLEY.slice(0, 2), at(NOW, { x: TP.feast.x + 11, y: TP.feast.y })],
  [C14B_OBJ.act2]: [at(NOW, { x: TP.big.x + 4, y: TP.big.y + 2 })],
};

// ───── 仲間会話 ─────
const T4 = (self, bold, kind, kid2) => ({ self, bold, kind, kid: kid2 });
export const CH14B_OBJECTIVE_TALK = {
  [C14B_OBJ.go]: T4('空の台の日付に、砂時計を近づけてみよう。', '五十年前だろうが、行ってやるぜ！', 'あの砂時計が、ずっと、鳴っていますね。', 'さらさら、いってる！　とけいが、よんでるよ！'),
  [C14B_OBJ.start]: T4('にぎやかだな。大皿のそばへ、行ってみよう。', 'いいにおいだ！　まず、食おうぜ！', '大皿は、食卓と食卓の間ですよ。', 'ひとが、いっぱい！'),
  ...SONG_TALK,
  [C14B_OBJ.song]: T4('四つ、そろった。大皿のそばの子に、聞かせよう。', 'おれの、歌声を聞け！', 'きっと、喜んでくれますよ。', 'うた、おぼえたよ！'),
  [C14B_OBJ.empty]: T4('とぎれた所は、豆を植えると、つるが伸びて渡れる。', '下を見るなよ…。絶対、見るなよ！', '葉っぱの上に、豆が落ちていないか、見てみましょう。', 'たかーい！　おうち、ちいさい！'),
  [C14B_OBJ.goose]: T4('何もかも大きい屋敷だ。奥へ、進もう。', 'スプーンが、ベッドになるぜ！', '植木鉢に、何か、植えられそうですね。', 'わたし、アリさんに、なったみたい！'),
  [C14B_OBJ.giant]: T4('あの子が、待っている。村へ、もどろう。', 'もどろうぜ。…早く。', '長い食卓へ、行きましょう。', 'ただいまって、いうの！'),
  [C14B_OBJ.vow]: T4('今の村の、長い食卓へもどろう。', '…みんなの所へ、帰ろうぜ。', 'スープが、冷めないうちに。', 'おさら、みにいこう。'),
  [C14B_OBJ.act2]: T4('四つの国へ、飛んでいった。…必ず、迎えに行こう。', '待ってろよ。今度は、おれたちの番だ！', 'お皿は、大事に、持っていきましょう。', 'あしたに、なったら、いこうね。'),
};

// ───── すすみぐあい（うしろの 方が 先に 当たる）─────
export const CH14B_PROGRESS = [
  [C14B_NEED, C14B_OBJ.go],
  [C14B.start, C14B_OBJ.start],
  ...SONG_PROGRESS,
  ...['song', 'empty', 'goose', 'giant', 'vow', 'act2'].map((k) => [C14B[k], C14B_OBJ[k]]),
];

// ───── story-c14.js の applyCh14 から: だいほんを まぜる（第1幕の あと）─────
const WRAPPED = ['c14a_big', ...Object.keys(NOW_FOLK), ...Object.keys(KING_NOW)];
const OLD = new WeakMap();
export function applyCh14b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  const old = Object.fromEntries(WRAPPED.map((k) => [k, SCRIPTS[k]?.c14bWrap ? OLD.get(SCRIPTS)?.[k] : SCRIPTS[k]]));
  OLD.set(SCRIPTS, old);
  const add = c14bScripts(open, old);
  for (const k of WRAPPED) if (add[k]) add[k].c14bWrap = true;
  Object.assign(SCRIPTS, add);
  for (const id of CH14B_STORY_SCRIPTS) STORY_SCRIPTS.add(id);
}

// ───── 負けた 時の やり直し（ヒントの 文は B班。言う 人は ノクト）─────
mergeBossHints({}, {
  retry: { [C14B_BATTLE.goose]: 'c14b_goose_event', [C14B_BATTLE.giant]: 'c14b_giant_event' },
  who: { [C14B_BATTLE.goose]: NO, [C14B_BATTLE.giant]: NO },
});
export { C14B_VERSES, NY, C14A_TRACKS };
