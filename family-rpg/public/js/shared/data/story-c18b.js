// 第6部「行ってらっしゃい」第1章「帰らずの嵐」第2幕「びんの山」の 台本 1（物語の 係）※ ネタバレ注意（docs/part6/plan-c18b.md・docs/part6/serifu-c18b.txt）
//   ここ: 0 口の 悪い 案内（c18b_start）→ 1 宙づりの 船団（c18b_rope。1-2 つり合い・1-3 落ちる 荷は story-c18b-play.js）→ 2・3 札の 家（c18b_kuga）
//   4 呼ぶ・5 着いた・6 札を 付けない 物 … story-c18b-call.js ／ 7〜11 … story-c18b-bin.js ／ より道・調べる 物・一言 … story-c18b-side.js
//   story-c16bc.js の applyCh16bc から、第1幕の あとに まぜる。印は いつも 1つずつ（どこで 切れても 続きから）
//   ★ 大きい 場面は、かならず この 幕の id（c18b_…_event）の 人・線から 始める（画面の 版が 古い 人は、前からの 人と 前からの 話だけ）。前からの 人の より道は story-c18b-side.js の sceneOf
import { MONSTERS } from './monsters.js';
import { FIXED_ENCOUNTERS } from './encounters.js';
import { mergeBossHints } from './boss-hints.js';
import { C18_CHAPTER_TITLE, C18A_MAP, C18A_TRACKS } from '../maps/c18a-flags.js';
import { TP } from '../maps/c18a-spots.js';
import { C18B_ACT_TITLE, C18B_BATTLE } from '../maps/c18b-flags.js';
import { RP, KP18 as P } from '../maps/c18b-spots.js';
import { TOP_GATE18B } from '../maps/c18b-rows.js';
import { C18B_OBJ as O } from './c18b-objective.js';
import { S, N, SP, NO, KA, A, B, K, W, HN, KG, ME, I0, IS, mark, hush, sfx, act, mv, gone, obj, DAY, NOW, sp, no, hk, ku, is, me, c, fadeOut, fadeIn, ask, free, lookAll, folk } from './story-c18b-kit.js';
import { callScripts18b, CALL18B_STORY, CALL18B_TARGETS, CALL18B_TALK } from './story-c18b-call.js';
import { binScripts18b, BIN18B_STORY, BIN18B_TARGETS, BIN18B_TALK } from './story-c18b-bin.js';
import { playScripts18b, PLAY18B_STORY } from './story-c18b-play.js';
import { sideScripts18b, SIDE18B_STORY, applySide18b, harukaOld } from './story-c18b-side.js';

export const C18B_TITLE = { chapter: `第1章　${C18_CHAPTER_TITLE}`, act: `第2幕　${C18B_ACT_TITLE}` };
export const c18bTitleSteps = () => [['chapter', C18B_TITLE.chapter, C18B_TITLE.act]];

// ───── 0 口の 悪い 案内 ─────
const [HX, HY] = c(TP.haruka, 0.5, 0.6), [GX, GY] = c(TOP_GATE18B); // 裏の 下り口
const guideScene = () => [
  ['bgm', C18A_TRACKS.drift], fadeOut, ['guestHide', true], ['teleport', C18A_MAP.top, HX + 1.6, HY + 2.6, 'up'], ['hideNpc', 'c18b_haruka_t'], DAY, hk('_crouch', HX, HY), sp(HX + 3, HY + 1.6, 'left'), no(HX + 4, HY + 2.8, 'left'), act('ks', 'c18x_kasa', HX - 1.6, HY + 1.3, 'down', { shadow: false }), ['look', HX + 1, HY + 1], fadeIn, hush(1500), sfx('c18a_cloth'), hush(900),
  ...S(HN, 'ついて来るなら、足元見て。'), ...S(NO, '道が悪いのか。'), hk('', HX, HY, 'right'), ...S(HN, '道が、ないの。'), hk('', HX, HY, 'left'), mv('hk', HX - 1.5, HY + 0.7, 2), hush(700), hk('', HX - 1.5, HY + 0.7, 'right'), ...S(HN, 'あと、一つだけ。', '外の物に、さわるな。'), ...S(SP, '外の物？'), ...S(HN, '嵐が運んで来た物。全部。\nここの、決まり。'),
  ['look', HX - 1.5, HY], hush(2200), ...S(HN, '……。', 'これは、道具。'), ...S(NO, 'そうか。'), ...S(HN, 'そうだよ。'), hk('_crouch', HX - 1.5, HY + 0.7, 'down'), sfx('c15b_rustle'), hush(700), ...gone('ks'), sfx('c15c_tap'), hk('', HX - 1.5, HY + 0.7, 'right'), hush(1100), ...S(NO, 'それは。'), ...S(HN, '見てない。'),
  // 0-2 外
  fadeOut, ['teleport', C18A_MAP.top, GX + 3.4, GY - 1, 'left'], hk('', GX + 0.9, GY, 'left'), sp(GX + 4.6, GY - 2, 'left'), no(GX + 4.9, GY + 0.3, 'left'), ['look', GX + 2, GY - 1], fadeIn, hush(1500), sfx('c18a_creak'), hush(700), ...S(HN, 'ねえ。'), hk('', GX + 0.9, GY, 'right'), ...S(HN, '外って、広いの？'),
  free(['広い', '思ったより、せまい', 'まだ、全部見てない'], [
    [...S(HN, 'どのくらい。'), ...S(NO, '歩くと、足が痛くなるくらいだ。'), hush(500), ...S(HN, '……それは、ここもなるけど。')],
    [hk('_warau', GX + 0.9, GY, 'right'), hush(900), ...S(HN, 'なにそれ。', '夢がないなあ、外の人。')],
    [hk('', GX + 0.9, GY, 'left'), hush(2000), ...S(HN, '……見てないのに、帰るんだ。'), ...S(NO, '帰って、また出る。'), ...S(HN, 'へえ。')],
  ], 2),
  hk('', GX + 0.9, GY, 'left'), mv('hk', GX, GY, 2), sfx('c15b_rustle'), mv('hk', GX, GY + 1.6, 6, { keepDir: true }), ...gone('hk'), hush(1100), ...S(HN, '早く。昼を過ぎると、霧で\n足が見えなくなる。'), ...mark(B.start), ...gone('sp', 'no'), ['hideNpc', 'c18b_haruka_t', false], ['look'], NOW, ['bgm', 'resume'], obj(),
];
const askGuide = (x) => (x.flag(A.act1) && !x.flag(B.start) ? [['choice', '', ['ついて行く', '話をする', '準備をしてから'], [guideScene(), harukaOld(x), []]]] : []);

// ───── 1 宙づりの 船団 ─────
const [R1, R2, R3] = RP, [AX, AY] = c(R1.talk), [BX, BY] = c(R2.talk);
const hangScene = () => [
  fadeOut, ['guestHide', true], ['teleport', W.r1, AX, AY + 0.4, 'up'], ['hideNpc', 'c18b_haruka_r1'], hk('', AX + 2.6, AY - 0.2, 'up'), sp(AX - 1.6, AY + 0.2, 'up'), no(AX + 1.2, AY + 1.2, 'up'), ['look', AX, AY - 6], fadeIn, hush(1600), sfx('c18a_reel'), hush(2600), sfx('c18a_creak'), hush(1200), ['look', AX, AY - 1], ...S(SP, '船が、干してあるみたい。'),
  hk('', AX + 2.6, AY - 0.2, 'left'), ...S(HN, '帆守りが、つるしたの。'), ...S(NO, '何のために。'), ...S(HN, '板。落とすと、割れるから。\n使う分だけ、外す。'), hush(700), ...N('甲板の端の板が、一列だけ外してある。\nくぎは、小さなびんに集めてある。'), ...S(NO, '丁寧だな。'), ...S(HN, 'うるさいよ、あの人たち。\nくぎの数まで、数えてる。'), ...S(NO, '今も、来るのか。'), hk('', AX + 2.6, AY - 0.2, 'up'), hush(1000), ...S(HN, '……もう、来ない。'),
  mv('hk', AX + 0.2, AY - 3.2, 2.6), ...gone('hk'), hush(500), ...mark(K.ship), ...gone('sp', 'no'), ['hideNpc', 'c18b_haruka_r1', false], ['look'],
];
const washScene = () => [
  ['guestHide', true], ['hideNpc', 'c18b_haruka_r2'], hk('', BX + 2.4, BY - 0.6, 'up'), sp(BX - 1.6, BY + 0.6, 'up'), no(BX + 1, BY + 1.4, 'up'), ['look', BX, BY - 3], hush(1500), ...N('船と船の間に、綱が一本。\n洗濯ばさみが、二十ほど残っている。'), hush(700), ['look', BX, BY - 0.5], ...S(HN, '前は、ここにも、人がいたんだ。'), ...S(SP, 'お引っ越し？'), ...S(HN, 'みんな、町に集めた。\n一か所の方が、守りやすいから。'), hush(1000), hk('', BX + 2.4, BY - 0.6, 'left'), ...S(HN, '……って、セトが言ってた。'), ...S(NO, 'セト？'), ...S(HN, '会えば分かる。\n会わない方が、楽だけど。'),
  ...mark(K.wash), ...gone('hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_r2', false], ['look'],
];
// 1-5 中ボス 綱切り（魔物・戦いが まだ ない 間は、戦い なしで 進む）
export const mon18b = (id, art, or) => (MONSTERS[id] ? `monf:${id}${art}` : or), fight18b = (id) => (FIXED_ENCOUNTERS[id] ? [['battle', id]] : []);
const [TX, TY] = c(R3.bossStart), [UX, UY] = c(R3.boss), SX = 20.5, SY = 15.5; // SX, SY … 大ばさみ（場面の 後に 置いて ある fshears と 同じ 所）
const tsuna = (x, y, o) => act('tk', mon18b(C18B_BATTLE.tsuna, '@124', 'c18x_hasami'), x, y, 'down', o);
const deck = (more) => [fadeOut, ['guestHide', true], ['teleport', W.r3, TX, TY, 'up'], ['hideNpc', 'c18b_haruka_r3'], hk('', TX + 2.4, TY + 0.2, 'up'), sp(TX - 2, TY + 0.6, 'up'), no(TX + 1, TY + 1.2, 'up'), ...more];
const crew = [[TX + 1, TY + 1.2], [TX + 2.4, TY + 0.2], [TX - 2, TY + 0.6]]; // 甲板の 3人（ノクト・ハルカ・スピカ）
const cutterComes = () => [
  ['bgm', null], ...deck([['look', TX, UY - 5]]), fadeIn, hush(1900), sfx('trap_blade'), hush(700), sfx('c18a_creak'), hush(3000), hk('_odoroku', TX + 2.4, TY + 0.2, 'up'), lookAll(TX, TY - 3, folk(...crew), 'talk'), ...S(HN, '……うそ。あれ、先週まで\n四本とも、つながってた。'),
  sfx('trap_blade'), ['shake'], hush(900), tsuna(UX + 5, UY - 1), lookAll(UX + 1, UY, [...folk(...crew), [UX - 2, UY, 5.8], [UX + 2, UY]], 'talk'), sfx('c18a_reel'), hush(1100), mv('tk', UX, UY - 0.6, 1.1, { keepDir: true }), sfx('trap_blade'), hush(1700), sfx('c18a_creak'), mv('tk', UX, UY, 0.8, { keepDir: true }), hush(1100), ...S(NO, '渡る前に、片づけるぞ。'), hk('', TX + 2.4, TY + 0.2, 'left'), ...S(HN, '簡単に言うなあ。'),
];
const cutterScene = () => [
  ...cutterComes(),
  ask([...fight18b(C18B_BATTLE.tsuna), ['flag', K.won1], ['sync'], ...scissorsScene()], [fadeOut, ...gone('tk', 'hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_r3', false], ['look'], ['bgm', 'resume'], ['teleport', W.r3, R3.line.x + 2, R3.line.y + 3.5, 'down'], fadeIn]),
];
const scissorsScene = () => [
  ['bgm', null], ...deck([...gone('tk'), act('hs', 'c18x_hasamio', SX, SY, 'down', { lift: 1.2 }), lookAll(TX + 1, UY + 1.6, [...folk(...crew), [SX + 1.4, SY - 0.9, 1.9], [SX - 1.4, SY]], 'talk')]), fadeIn, hush(700), mv('hs', SX, SY + 0.05, 5, { lift: 0, keepDir: true }), sfx('c18a_anchor'), hush(2200), hk('', TX + 2.4, TY + 0.2, 'left'), mv('hk', SX + 0.6, SY - 0.9, 1.8), hk('', SX + 0.6, SY - 0.9, 'down'), ...S(HN, '帆守りの、はさみだ。'), hk('_crouch', SX + 0.6, SY - 0.9, 'down'), sfx('c15b_rustle'), hush(1900), ...S(HN, '置いて行ったんだ。…使い道、\nなくなったから。'),
  hush(500), sfx('c15c_tap'), act('hs', 'c18x_hasamit', SX, SY + 0.05, 'down'), hush(1100), sfx('c18a_cloth'), hush(700), sfx('c15b_rustle'), hush(700), sfx('c15b_rustle'), hush(900), ...S(NO, '何してる。'), ...S(HN, '使ったら、閉じて、結ぶ。'), hk('', SX + 0.6, SY - 0.9, 'down'), ...S(HN, '……そういうのが、うるさい\nじいさんが、一人いるの。'), hush(700),
  ['together', { kind: 'shout', label: '綱を、ゆるめる', auto: 8000 }], ['look', TX, UY - 3], sfx('c18a_reel'), hush(1300), sfx('c18a_creak'), ['shake'], hush(1500), sfx('c18a_reel'), hush(1500), sfx('c18a_anchor'), hush(1600), ...N('船が、平らに下りて、止まった。\n小さな家の、窓の明かりが近い。'), ...mark(B.rope), ...gone('hs', 'hk', 'sp', 'no'), ['hideNpc', 'c18b_haruka_r3', false], ['look'], ['bgm', 'resume'], obj(),
];

// ───── 2 札の 家 ─────
const [FX, FY] = c(R3.front), [EX, EY] = c(P.hall), [DX, DY] = c(P.side), [QX, QY] = c(P.kuga), [LX, LY] = c(P.beds), KU = ['c18b_kuga_n', 'c18b_isaki_n', 'c18b_mebaru_n', 'c18b_peddler'];
const inside = (p, dir, more) => [fadeOut, ['guestHide', true], ['teleport', W.kuga, ...p, dir], ...KU.map((k) => ['hideNpc', k]), ...more, fadeIn];
const tagScene = (x) => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.r3, FX, FY + 0.6, 'up'], ['hideNpc', 'c18b_haruka_r3b'], hk('', FX + 1.6, FY, 'up'), sp(FX - 1.6, FY + 0.8, 'up'), no(FX + 0.3, FY + 2.7, 'up'), lookAll(FX, FY - 1.6, [...folk([FX + 0.3, FY + 2.7], [FX - 1.6, FY + 0.8], [FX + 1.6, FY]), [FX, FY - 1, 3.4]], 'talk'), fadeIn, hush(1200), ...N('「家。屋根あり。すきま風なし。\n持ち主、探し中」'), ...S(NO, '……家にも、札か。'), ...S(HN, 'この家も、流れて来たんだって。'), mv('hk', FX, FY - 0.8, 2), sfx('door'), ['hideNpc', 'c18b_haruka_r3b', false],
  ...inside([EX, EY + 0.6], 'up', [ku('', QX, QY, 'right'), hk('', EX - 1.8, EY, 'up'), sp(EX + 2.1, EY + 0.8, 'up'), no(EX - 0.9, EY + 1.7, 'up'), ['bgm', 'resume'], ['look', EX - 3, EY - 6]]), hush(3000), ['look', EX, EY], ...S(KG, '開けたら、閉めろ。'), sfx('door'), hush(700),
  // 2-2
  mv('sp', EX + 2.1, EY + 0.1, 1.6), sfx('c18a_rin'), hush(700), lookAll(EX + 6, EY - 1, folk([QX, QY], [EX + 2.1, EY + 0.1]), 'talk'), ku('_te', QX, QY, 'left'), ...S(KG, 'それには、さわるな。'), ...S(SP, 'ごめんなさい。'), ...S(KG, '……ほかのは、さわっていい。'),
  ...inside([DX, DY + 0.8], 'right', [ku('_te', QX, QY, 'left'), hk('', DX, DY - 0.6, 'right'), no(DX - 1.3, DY - 0.2, 'right'), sp(DX - 1, DY + 1.8, 'right'), ['look', DX + 1.4, DY]]), hush(900), ...S(KG, '何針だ。'), ...S(HN, '今日は、落ちてない。'), ...S(KG, '昨日は。'), ...S(HN, '……二針。自分でぬった。'), ...S(KG, '見せろ。'), mv('hk', QX - 1.1, QY, 1.8), hush(1600), sfx('c15b_rustle'), hush(900), mv('hk', DX + 0.4, DY - 1.6, 2.4), hk('', DX + 0.4, DY - 1.6, 'down'),
  mv('no', DX + 0.5, DY - 0.2, 2), mv('ku', DX + 1.6, DY + 0.1, 1.2), ku('', DX + 1.6, DY + 0.1, 'left'), hush(1500), ku('_nameru', DX + 1.6, DY + 0.1, 'left'), hush(1000), ku('_fuda', DX + 1.6, DY + 0.1, 'left'), sfx('c15b_rustle'), hush(500), ...S(KG, '背、高い。口数、少ない。\nぬれた跡、なし。持ち主——'), ...S(NO, '待て。おれは、落とし物じゃない。'), ...S(KG, '流れついた物は、書く。'), ...S(NO, '自分で来た。'), ku('_tome', DX + 1.6, DY + 0.1, 'left'), hush(2000), ...S(KG, '自分で。'), ...S(HN, '変でしょ。'), ...S(KG, '……変だな。'),
  sfx('c15b_rustle'), hush(500), ku('_te', DX + 1.6, DY + 0.1, 'right'), mv('ku', QX, QY, 1.4), sfx('fire'), ku('_te', QX, QY, 'left'), hush(1100),
  // 2-3
  mv('sp', DX - 2.4, DY + 0.4, 1.4), ['face', 'sp', 'up'], hush(900), ...S(SP, 'これ、全部、預かってるの？'), ...S(KG, '落とし主が来たら、返す。'), ...S(NO, '来た事は、あるのか。'), hush(1500), sfx('c18a_rin'), hush(900), ...S(KG, '……今日までは、ない。'), ['look', ...c(P.guest)], hush(1600), ...S(KG, 'そこは、客のだ。座るな。'), ['look', DX + 1.4, DY], ...S(NO, 'おれたちは。'), ...S(KG, 'けが人の、見まいだろう。'), sfx('c18a_creak'), hush(900),
  // 2-4 小さな 木の ドア
  ...inside([P.door7.x + 1.5, P.door7.y + 2.6], 'up', [ku('_te', P.door7.x + 2.6, P.door7.y + 1.6, 'left'), sp(P.door7.x + 0.6, P.door7.y + 1.6, 'up'), hk('', P.door7.x + 3.8, P.door7.y + 2.6, 'left'), no(P.door7.x + 2.7, P.door7.y + 3.7, 'up'), ['look', P.door7.x + 2, P.door7.y + 1.5]]), hush(900),
  ...(x.flag(KA.d7) ? [...S(SP, 'この取っ手……。\n浜で見た、七つ目のドアだ。'), ...S(NO, '中から掛けてたのは、あんたか。'), ...S(KG, '風が入る。'), ...S(HN, '風、ないじゃん。'), hush(700), ...S(KG, '……砂が入る。')] : [...S(HN, 'このドア、どこに出るの。'), ...S(KG, '浜だ。近道だが、砂が入る。')]),
  mv('ku', P.door7.x + 1.5, P.door7.y + 1.3, 1.6), ['face', 'ku', 'up'], sfx('key'), hush(900), ...S(KG, '帰りは、そっちが早い。'), ...mark(K.met), ...fatherScene(),
];
// ───── 2-5・3 旗の 子の 父 ─────
const [BDX, BDY] = [P.bed.x + 1, P.bed.y + 0.6], BDZ = P.bed.y + 0.92; // BDZ … 寝て いる 人（寝台の 絵は 0.84。それより 手前に しないと、寝台に かくれる）
const fatherScene = () => [
  ...inside([LX, LY + 0.4], 'up', [ku('_te', BDX - 1.4, BDY + 0.6, 'right'), is('_ne', BDX, BDZ), me('_sit', ...c(P.mate), 'left'), hk('', LX - 0.8, LY + 1.6, 'up'), sp(LX + 2.2, LY + 1.2, 'up'), no(LX - 1.9, LY + 0.1, 'right'), ['look', BDX, BDY + 1]]), hush(700), sfx('c15c_tap'), me('_odoroku', ...c(P.mate), 'left'), hush(400), ...S(ME, 'あっ、すみません、寝てません。'), ...S(KG, '寝ろと言ったんだ。'), is('_okiru', BDX, BDZ), sfx('c18a_creak'), hush(500), ...S(KG, '起きるな。'), ...S(I0, '……もう、つながった気がする。'), ...S(KG, '気がするのは、痛み止めだ。'),
  ...S(NO, '青い帆の船の、人か。'), me('', ...c(P.mate), 'left'), hush(1000), ...S(ME, '船を、見たんですか。'), ...S(NO, '足跡が、四人分あった。'), ...S(ME, 'あとの二人は、町へ。\n船を直せる人を、連れて来るって。'), hush(1500), ...S(ME, '……六日、前です。'), sfx('c15b_rustle'), hush(1800),
  // 3-1 旗
  ['bgm', null], ...S(I0, 'あんたら、外から来たって。'), ...S(NO, 'ああ。'), ...S(I0, 'カモメ港は、通ったか。'), ...S(NO, '通った。'), hush(700), sfx('c15b_rustle'), hush(3000), ...S(I0, '……桟橋で。', '旗、振ってましたか。'), hush(2000), ...S(NO, '昼の係だ。', '夜は、母親が代わってる。'), is('_ne', BDX, BDZ), me('_mado', P.window.x - 0.2, P.window.y + 1.8, 'up'), hush(4000), ...S(I0, '……夜もか。'), hush(900),
  // 3-2 もう 一度（薬草を する 音が、同じ 速さで 続く → 止まる → 速さが 変わる）
  ku('_te', BDX - 1.4, BDY + 0.6, 'right'), mv('ku', ...c(P.corner), 1.5), ku('_suri', ...c(P.corner), 'up'), ['look', P.corner.x - 1.5, P.corner.y - 0.5], ...[0, 1, 2].flatMap(() => [sfx('c18a_drag'), hush(900)]), ...S(SP, '帰れるよ。'), sfx('c18a_drag'), hush(900), sfx('c18a_drag'), hush(900), ...S(SP, '名前を呼んでもらえれば、\n嵐の中を、通れるの。'), sfx('c18a_drag'), hush(1500), ku('', ...c(P.corner), 'up'), hush(3000), ...S(KG, '……もう一度、言ってみろ。'), ['face', 'no', 'right'], hush(1100), ...S(SP, '外で、待ってる人が呼べば、\n通れるの。'), ...S(NO, '布で、ためした。\nおれたちも、毎晩、呼ばれてる。'), ...S(KG, '外から、か。'), ...S(NO, '外からだ。'),
  ku('_te', ...c(P.corner), 'left'), ['look', P.north.x + 0.5, P.north.y + 2.5], hush(4000), ['look', P.corner.x - 1.5, P.corner.y - 0.5], ku('_suri', ...c(P.corner), 'up'), sfx('c18a_drag'), hush(1900), sfx('c18a_drag'), hush(1500), ...S(KG, '……行くなら、早く行け。\nけが人を、待たせるな。'), ['look', BDX, BDY + 1], ...S(NO, '名前を、聞いておく。\n呼ぶのに、要る。'), is('_okiru', BDX, BDZ), ...S(I0, 'イサキ。'), hush(700), ...S(IS, '……女房は、怒ると、\n『さん』を付ける。'), hush(1100),
  // 3-3 待って いる 人
  ...inside([P.talk.x + 0.5, P.talk.y + 0.5], 'down', [...gone('is', 'me', 'ku'), hk('', ...c(P.pillar), 'right'), sp(P.talk.x + 2.6, P.talk.y + 0.3, 'left'), no(P.talk.x + 1.5, P.talk.y + 2.1, 'left'), ['look', P.pillar.x + 1.6, P.pillar.y]]), ['bgm', 'resume'], hush(700), ...S(HN, 'わたしは、ここまで。'), ...S(SP, '一緒に来ないの？'), ...S(HN, '呼ぶ人が、いるんでしょ。外に。', 'わたし、外に知り合い、\n一人もいないもん。'), hush(900), ...S(HN, 'あんたたちは、だめ。\n今、こっちにいるから。'), hush(2000), ...S(HN, 'いいから、行って来な。'),
  act('hq', 'c18x_houki', P.pillar.x + 7, P.pillar.y - 1.6, 'down', { lift: 1.4, shadow: false }), mv('hq', P.pillar.x + 0.9, P.pillar.y + 0.5, 9, { lift: 0.5, keepDir: true }), sfx('c15c_tap'), hush(1100), ...S(HN, '……ひまじゃ、なくなった。'), hush(500), ...mark(B.kuga), ...gone('hk', 'hq', 'sp', 'no'), ...KU.map((k) => ['hideNpc', k, false]), ['look'], obj(), ...N('小さな木のドアから、浜へ出られます。\nルーラなら、カモメ港まで、すぐです。'),
];
const houseEvent = (x) => { const f = x.flag; return !f(B.rope) || f(B.kuga) ? [] : f(K.met) ? fatherScene() : tagScene(x); };

export function c18bScripts(open) {
  const on = (f) => (x) => (open ? f(x) : []);
  return {
    c18b_start_event: Object.assign(on(askGuide), { late: guideScene }), c18b_r1_event: on((x) => (x.flag(B.start) && !x.flag(K.ship) ? hangScene() : [])), c18b_r2_event: on((x) => (x.flag(B.start) && !x.flag(K.wash) ? washScene() : [])),
    c18b_tsuna_event: Object.assign(on((x) => (!x.flag(B.start) || x.flag(B.rope) ? [] : x.flag(K.won1) ? scissorsScene() : cutterScene())), { late: () => [...cutterComes(), ...scissorsScene()] }), c18b_house_event: on(houseEvent), // late … 見ないで 終わった 時に、後で 見る 形（data/owner-sees.js）
    ...callScripts18b(on), ...binScripts18b(on), ...sideScripts18b(on), ...playScripts18b(open),
  };
}
export const CH18B_STORY_SCRIPTS = ['c18b_start_event', 'c18b_r1_event', 'c18b_r2_event', 'c18b_tsuna_event', 'c18b_house_event', ...CALL18B_STORY, ...BIN18B_STORY, ...SIDE18B_STORY, ...PLAY18B_STORY];

// ───── 目標の 行き先・道連れの 一言 ─────
const at = (map, p) => ({ map, x: p.x, y: p.y });
export const CH18B_OBJECTIVE_TARGETS = { [O.go]: [{ map: C18A_MAP.top, npc: 'c18b_haruka_t' }], [O.start]: [at(W.r3, { x: R3.line.x + 1, y: R3.line.y })], [O.rope]: [at(W.r3, R3.north)], ...CALL18B_TARGETS, ...BIN18B_TARGETS };
export const CH18B_OBJECTIVE_TALK = { ...CALL18B_TALK, ...BIN18B_TALK };
export function applyCh18b(SCRIPTS, STORY_SCRIPTS, { open = false } = {}) {
  Object.assign(SCRIPTS, c18bScripts(open));
  for (const id of CH18B_STORY_SCRIPTS) { STORY_SCRIPTS.add(id); SCRIPTS[id].split = true; } // split … 家族が 分かれて 同時に 進めて よい
  if (open) applySide18b(SCRIPTS);
}
mergeBossHints({}, { retry: { [C18B_BATTLE.tsuna]: 'c18b_tsuna_event', [C18B_BATTLE.koe]: 'c18b_top_event' }, who: { [C18B_BATTLE.tsuna]: NO, [C18B_BATTLE.koe]: NO } }); // ヒントの 文は 戦いの 係
