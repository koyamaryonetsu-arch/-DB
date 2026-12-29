// 第6部 第1章 第3幕の 台本 4（物語の 係）: 6 見て いた 人たち・7 窓の 家・8 うちには ※ ネタバレ注意（docs/part6/serifu-c18c.txt）
//   6-1（客間）・6-2（しおり場）→ K.foot → 7（K.letter）→ 8（C.window）→ 町で 3人に 聞く（K.ask1〜4）→ 9-1 は story-c18c-top.js
//   ★ 7-2 の 手紙（6秒＋3秒＋10秒）・湯飲み・7-3・7-4・8-1 は、字を 足さない・間を けずらない。並んで いた 男の 言う 名前は、出さない
import { TN, ED, GS as G, WN } from '../maps/c18c-spots.js';
import { C18C_OBJ as OB } from './c18c-objective.js';
import { BOOK_STOPS } from './c18b-book.js';
import { S, SP, NO, HN, MD, NR, FK, C, K, W, M, mark, hush, sfx, mv, gone, obj, toTime, NIGHT, DAY, NOW, pic, sp, no, hk, act, man, c, fadeOut, fadeIn, free, place, hideN, T4, at, swap, lookAll, folk } from './story-c18c-kit.js';

const tap = sfx('c15c_tap'), rustle = sfx('c15b_rustle'), cloth = sfx('c18a_cloth'), mado = sfx('c18c_mado');
// ───── 6-1 静かな 廊下 ─────
const [CX, CY] = c(G.corr);
const faceScene = () => [
  ...place(W.inguest, CX, CY + 0.4, 'up', [['bgm', M.town, { level: 0.5 }], ['hideNpc', 'c18c_haruka_g2'], hk('', G.wall.x + 0.5, G.wall.y + 0.4, 'right'), sp(CX - 2, CY + 0.4, 'left'), no(CX + 2, CY + 0.6, 'left'), ['look', G.ring.x, G.ring.y - 2]]), hush(2300), ['look', G.wall.x + 1.6, G.wall.y], hush(900), ...S(HN, '……で。', 'どんな顔、してた。'),
  lookAll(G.wall.x + 1.6, G.wall.y, folk([G.wall.x + 0.5, G.wall.y + 0.4], [CX - 2, CY + 0.4], [CX + 2, CY + 0.6], [CX, CY + 0.4]), 'ask'),
  free(['弁当の人', 'どなった人', 'かさの人', '最後の人'], [
    [...S(SP, '豆から、食べてた。全部。'), ...S(HN, 'きらいなのに？')], [...S(NO, 'どなってた。二人とも。'), ...S(HN, '……けんか？'), ...S(NO, '飯の、相談だ。')],
    [...S(SP, '晴れてるのに、二人で\nかさに入ってた。'), ...S(HN, 'なにそれ。')], [...S(NO, '茶わんを、両手で持ってた。'), ...S(SP, 'あと、お皿を洗うって。'), ...S(HN, '……ふいてから帰ったのに。')],
  ], 3), hk('_warau', G.wall.x + 0.5, G.wall.y + 0.4, 'right'), hush(1500), hk('', G.wall.x + 0.5, G.wall.y + 0.4, 'down'), hush(1500),
];
// ───── 6-2 くつの 跡 ─────
const [MX, MY] = c(ED.marks), CH = ED.chairs, FL = ['ichi', 'kassha', 'nabe', 'arai', 'ko', 'haha', 'hi', 'nuno'];
export const traces = () => Array.from({ length: CH.n }, (_, i) => act(`at${i}`, i === 2 || i === CH.n - 1 ? 'c18x_ato2' : 'c18x_ato', CH.x + CH.dx * i + 0.5, CH.y + 1.7, 'down', { shadow: false }));
const footScene = () => [
  fadeOut, ...gone('hk', 'sp', 'no'), ['hideNpc', 'c18c_haruka_g2', false], ['guestHide', true], ['teleport', W.edge, MX + 5.4, MY + 2.4, 'left'], ...traces(), man('ichi', MX - 2.5, MY + 1.6, 'up'), man('kassha', MX + 1.9, MY + 1.5, 'up'), man('nabe', MX - 1.6, MY + 2.2, 'up'), man('arai', MX - 3.4, MY + 2, 'up'), man('ko', MX - 0.4, MY + 0.9, 'up'), man('haha', MX + 0.7, MY + 2.2, 'up'), man('hi', MX + 2.9, MY + 2.2, 'up'), man('nuno', MX - 4.3, MY + 1.4, 'up'), hk('', MX + 3.9, MY + 3.7, 'left'), sp(MX + 6.2, MY + 3.7, 'left'), no(MX + 6.3, MY + 0.9, 'left'), lookAll(MX + 1.15, MY + 0.7, folk([MX + 3.9, MY + 3.7], [MX - 4.3, MY + 1.4], [MX + 6.3, MY + 0.9], [MX + 6.2, MY + 3.7]), 'talk'), fadeIn, hush(2300),
  ...S(FK.ichi, 'よかったねえ。'), ...S(FK.kassha, 'ああ。よかった。'), ...S(FK.nabe, 'ふた、持って行ったのよ。\nちゃんと。'), ...S(FK.arai, '毛布、一枚も、よごして\nなかったねえ。'), hush(2000), mv('ko', MX - 0.2, MY + 0.5, 0.8), ['face', 'ko', 'up'], rustle, hush(1100), ...S(FK.ko, 'どこに、行ったの。'), ...S(FK.haha, 'おうち。'), ...S(FK.ko, 'ここじゃない？'), ...S(FK.haha, '……もう一つの、おうち。'), hush(3000), rustle, hush(700), ...S(FK.kassha, 'まあ、ほら。', 'わしらは、呼ぶ人も、ねえ。'), ...S(FK.ichi, 'ここが、うちだし。'), ...FL.map((k) => ['face', k, 'right']), ...S(FK.kassha, 'なあ、ハルカ。いつもの。', '『帰れないよ』、って、やつ。'), hush(4000), hk('', MX + 3.9, MY + 3.7, 'down'), hush(1700), ...S(HN, '……用、思い出した。'), hk('', MX + 3.9, MY + 3.7, 'up'), mv('hk', MX + 3.7, 3, 3), ...gone('hk'), hush(1500),
  ...mark(K.foot), fadeOut, ...gone(...FL, 'sp', 'no', ...Array.from({ length: CH.n }, (_, i) => `at${i}`)), ['look'], ['bgm', 'resume'], fadeIn, obj(),
];
const footEvent = (x) => (x.flag(C.home) && !x.flag(K.foot) ? [...faceScene(), ...footScene()] : []);

// ───── 7-1 戸口 ─────
const [HX, HY] = c(TN.window), [SX, SY] = c(TN.winSide), [DX, DY] = c(WN.desk), [NX, NY] = c(WN.window), WINN = ['c18c_haruka_w', 'c18c_mado_n'], INN = ['c18c_mado_h'];
const LETTER = ['着いた。', '子が生まれた。', '会わせたい。'], DAY38 = '二年目の、春'; // 嵐から 二年目 ＝ 三十八年 前
const inside = (more) => [['teleport', W.inwin, WN.arrive.x + 0.5, WN.arrive.y + 0.5, 'up'], ['hideMe', true], ['stage', 0, 0, 60, 60], ...hideN(INN), ...more]; // stage … 家族 みんなを かくす（hideMe は 自分だけ）
const letterScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], ['teleport', W.town, SX, SY + 0.7, 'up'], ...hideN(WINN), hk('', HX, HY + 0.6, 'up'), sp(SX - 2, SY + 0.8, 'up'), no(SX + 2, SY + 1, 'up'), lookAll(HX - 1, HY - 0.6, folk([HX, HY - 0.5], [HX, HY + 0.6], [SX - 2, SY + 0.8], [SX + 2, SY + 1], [SX, SY + 1.7]), 'talk'), fadeIn, ['bgm', M.window], hush(2700), act('b1', 'c18x_bin', HX + 0.5, HY + 0.7, 'down', { shadow: false }), sfx('c18a_rin'), hk('', HX, HY + 0.6, 'left'), hush(1700), ...S(HN, '外に、いて。', '……でも、いて。'), hk('', HX, HY + 0.6, 'up'), hush(500), tap, hush(300), tap, hush(500), sfx('door'), man('mado', HX, HY - 0.5, 'down'), ...S(MD, 'あら、ハルカ。落ちたの？'), ...S(HN, '落ちてない。'), ...gone('b1', 'mado', 'hk'), sfx('door'), hush(1900),
  // 7-2 手紙
  fadeOut, ...swap('sp', 'no'), ...inside([act('b1', 'c18x_bin', DX + 0.6, DY - 0.5, 'down', { shadow: false, lift: 0.5 }), hk('', DX + 2, DY + 0.9, 'left'), man('mado', DX - 1.4, DY + 0.6, 'right'), ['look', DX, DY]]), fadeIn, tap, hush(1100), ...S(MD, 'まあ。きれいなびん。'), ...S(HN, '……中。'), cloth, hush(1300), ...gone('b1'), sfx('c18a_rin'), hush(3000), sfx('c18c_sen'), hush(700), rustle, hush(900), ['bgm', null], pic('cut_c_tegami', { paper: LETTER, day: DAY38 }), hush(6000), hush(3000), hush(10000), pic(), hush(700), ...S(MD, '……三十八年、前だ。'), rustle, hush(900), rustle, hush(1700), ...S(MD, 'お茶、いれるね。'),
  ['bgm', M.window], man('mado', DX - 2.4, DY - 1.4, 'up'), hk('_sit', DX + 2, DY + 0.9, 'left'), hush(2700), rustle, hush(1500), act('y1', 'c18x_yunomi', DX - 0.2, DY - 0.6, 'down', { shadow: false, lift: 0.6 }), tap, hush(1000), act('y2', 'c18x_yunomi', DX + 0.5, DY - 0.6, 'down', { shadow: false, lift: 0.6 }), tap, hush(1000), act('y3', 'c18x_yunomi', DX + 1.2, DY - 0.6, 'down', { shadow: false, lift: 0.6 }), tap, man('mado', DX - 1.6, DY + 0.3, 'right'), hush(4000), ...gone('y3'), ['bgm', M.window, { phase: 1 }], hush(500), mv('mado', DX - 2.4, DY - 1.2, 0.8), ['face', 'mado', 'up'], tap, hush(1500), rustle, hush(1100), man('mado', DX - 1.6, DY + 0.3, 'right'), hush(500), sfx('c18c_cha'), act('yu', 'c18x_yuge', DX - 0.2, DY - 1.2, 'down', { shadow: false }), hush(1100), act('yv', 'c18x_yuge', DX + 0.5, DY - 1.2, 'down', { shadow: false }), hush(1700),
  // 7-3 窓
  hk('_sit', DX + 2, DY + 0.9, 'up'), hush(1300), hk('_sit', DX + 2, DY + 0.9, 'down'), hush(1500), hk('_sit', DX + 2, DY + 0.9, 'left'), hush(1200), ...S(HN, '……寒いでしょ。'), hk('', DX + 2, DY + 0.9, 'up'), mv('hk', NX, NY + 0.8, 1.6), ['face', 'hk', 'up'], ['look', NX - 1, NY + 1.4], hush(1300), mado, hush(300), ...S(MD, '開けておいて。'), hush(3000), ['look', DX, DY], ...S(MD, 'うちの子はね。', 'かぎを、持たずに出たの。'), ['look', NX - 1.6, NY + 1.4], hush(5000),
  // 7-4 帰り道（字は 出さない）
  fadeOut, ...gone('mado', 'hk', 'y1', 'y2', 'yu', 'yv'), toTime('night'), ['bgm', null], ['teleport', W.town, 25.5, 25.4, 'left'], ['stage'], ['hideMe', false], NIGHT, hk('', 22.5, 25.4, 'left'), sp(27.4, 24.7, 'left'), no(27.5, 26.1, 'left'), ['look', 24, 25], fadeIn, ['move', 'hk', [[17.5, 25.4]], { speed: 1.5, nowait: true }], ...[0, 1, 2, 3, 4, 5].flatMap((i) => [tap, ...(i === 1 ? [['look', 21, 25]] : []), hush(640)]), mado, ['move', 'hk', [[19.6, 25.4]], { speed: 9 }], hk('', 19.6, 25.4, 'left'), hush(1500), mado, hush(800), mado, hush(600), ['look', 19.6, 18], mado, hush(700), ['look', 19.6, 31], mado, hush(900), hk('', 19.6, 25.4, 'down'), ['look', 20, 25], ['face', 'sp', 'down'], ['face', 'no', 'down'], hush(900),
  pic('cut_c_mado0'), hush(1500), pic('cut_c_mado'), hush(3400), sfx('c18c_kaze'), hush(6600), pic('dark'), hush(2000), ...mark(K.letter), ...gone('hk', 'sp', 'no'), ...hideN([...WINN, ...INN], true), fadeOut, pic(), ['look'], ...askScene(),
];

// ───── 8 うちには ─────
const [QX, QY] = c(TN.row), [JX, JY] = c(TN.narabiN), LINE = [[QX, QY], [QX - 1.1, QY], ...[1.1, 2.2, 3.3, 4.4].map((d) => [QX - 1.1, QY + d]), ...[1.2, 2.4, 3.6, 4.8, 6, 7.2, 8.4].map((d) => [QX - 1.1 - d, QY + 5])], LOOKS = ['narabi', 'nuno', 'tokei', 'arai', 'hatsuse', 'hi', 'homori', 'haha', 'nabe', 'namari', 'ichi', 'kassha', 'hatome'];
const queue = () => LINE.map(([x, y], i) => man(LOOKS[i], x, y, i < 2 ? 'right' : i < 6 ? 'up' : 'right'));
const book = (i) => pic('cut_b_book', { turn: 0, k: 2.6, at: BOOK_STOPS[i].at, ms: 500 }), over = (i, d) => pic('cut_b_book', { turn: 0, k: 2.6, at: [BOOK_STOPS[i].at[0], BOOK_STOPS[i].at[1] + d], ms: 500 });
const ROWN = ['c18c_mado_n', 'c18c_haruka_w', ...LOOKS.map((k) => `c18c_${k}_n`)];
const seeRow = (d) => lookAll(QX + 0.2, QY + d, folk([QX, QY], [QX + 2.4, QY + 1.2], [QX + 0.2, QY + 3], [QX + 2.7, QY + 4.4], [QX + 0.8, QY + 5.4]), 'talk'); // 列の 前と、家族・スピカ・ノクト（窓の 上に）
const askScene = () => [
  ['bgm', null], fadeOut, ['guestHide', true], toTime('morning'), DAY, ['teleport', W.town, QX + 0.8, QY + 4.4, 'up'], ...hideN(ROWN), ...queue(), sp(QX + 0.2, QY + 3, 'up'), no(QX + 2.7, QY + 4.4, 'up'), act('yu', 'c18x_yuge', HX - 2, HY - 0.6, 'down', { shadow: false }), seeRow(1), fadeIn, hush(3400), hk('', QX + 6, QY + 2.6, 'left'), mv('hk', QX + 2.4, QY + 1.2, 1.6), hk('', QX + 2.4, QY + 1.2, 'left'), hush(1500), ...S(NR, 'ハルカちゃん。', 'ちょっと、いいかね。'), hush(2000), ...S(NR, 'うちにも、', '来ていないかね。'), hush(2000), ...S(HN, '……名前。'), seeRow(0), hush(2700), over(0, -0.1), hush(1000), over(0, -0.05), hush(1000), over(0, 0.05), hush(1000), book(0), hush(1500), pic(), hush(6000), ...S(NR, '……そうか。'), hush(3000), ['face', 'narabi', 'down'], hush(500), ['face', 'narabi', 'right'], ...S(NR, 'ありがとう。'), hush(1500),
  ['move', 'narabi', [[QX, QY + 2.6]], { speed: 1.1 }], hush(700), ...LOOKS.slice(1).map((k, i) => ['move', k, [LINE[i]], { speed: 0.9, nowait: true, keepDir: true }]), hush(1900), ['face', 'nuno', 'right'], hush(2100), mv('hk', QX + 3.4, QY + 1.6, 0.9, { keepDir: true }), hush(700), mv('hk', QX + 4.4, QY + 2.2, 1.2, { keepDir: true }), hush(500), ['look', QX + 3, QY + 3], act('tn', 'c18x_tsunazure', QX + 4.8, QY + 4.4, 'down', { shadow: false }), mv('hk', QX + 5, QY + 4.6, 5), sfx('hit'), cloth, mv('hk', QX + 7, QY + 5, 5), ...gone('hk'), hush(3000),
  // 8-2 男の 家
  fadeOut, ...swap(...LOOKS, 'sp', 'no', 'yu', 'tn'), ['teleport', W.town, JX + 3, JY + 0.6, 'left'], ['hideMe', true], ['stage', JX + 1, JY - 2, JX + 5, JY + 3], man('narabi', JX + 1, JY + 0.4, 'left'), ['look', TN.narabi.x + 0.5, TN.narabi.y - 0.4], fadeIn, mv('narabi', TN.narabi.x + 0.5, TN.narabi.y + 0.7, 1), ['face', 'narabi', 'up'], sfx('door'), hush(500), ...gone('narabi'), hush(2300), rustle, hush(4000), hush(2600), ...mark(C.window),
  fadeOut, ['guestHide', false], ['stage'], ['hideMe', false], ...hideN(ROWN, true), ['look'], NOW, ['bgm', 'resume'], fadeIn, obj(),
];
const windowEvent = (x) => { const f = x.flag; return !f(K.foot) || f(C.window) ? [] : f(K.letter) ? askScene() : letterScene(); };

export const windowScripts18c = (on) => ({ c18c_foot_event: on(footEvent), c18c_window_event: Object.assign(on(windowEvent), { late: letterScene }) });
export const WINDOW18C_STORY = ['c18c_foot_event', 'c18c_window_event'];
export const WINDOW18C_TARGETS = { [OB.foot]: [at(W.town, TN.window)], [OB.window]: [{ map: W.town, npc: 'c18c_kassha_n', unless: K.ask1 }, { map: W.town, npc: 'c18c_ko_n', unless: K.ask2 }, { map: W.town, x: TN.shoe.x, y: TN.shoe.y, unless: K.ask3 }, { map: W.inwin, npc: 'c18c_mado_h', unless: K.ask4 }] };
export const WINDOW18C_TALK = {
  [OB.foot]: T4('二段目の方へ、行った。', '……おい、待てって。', '少し、離れて歩きましょう。', '左手、ずっと後ろだよ。'), [OB.window]: T4('町の人に、聞いて回ろう。', '足は、速いからな。', 'だれか、見ているはずです。', 'くつ、片方落ちてる。'),
};
