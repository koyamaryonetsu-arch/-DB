// 第6部 第1章 第2幕の 台本 2（物語の 係）※ ネタバレ注意（docs/part6/serifu-c18b.txt の 場面 4〜6）
//   4 呼ぶ（c18b_call。港の 桟橋 → 丘の 夜 → 港の 明け方。この 幕の 顔）→ 5 着いた（凧）→ 6 札を 付けない 物（c18b_kite。裏の 戸が 開く）
//   ★ 4-3・4-4 は、字と 間を けずらない・足さない。「ごはんですよ」は このまま。母・子・父の 気持ちは、だれも 言わない
import { HILL17D } from '../maps/c17d-names.js';
import { C18B_TRACKS } from '../maps/c18b-flags.js';
import { KP18 as P, PIER18 as Q } from '../maps/c18b-spots.js';
import { C18B_OBJ as O } from './c18b-objective.js';
import { S, SP, NO, SV, GM, B, K, W, HN, KG, ME, IS, KO, HH, mark, hush, sfx, act, mv, gone, call, obj, toTime, NIGHT, DAY, NOW, pic, sp, no, hk, ku, is, me, ko, ha, or, bd, c, fadeOut, fadeIn, cut, lookAll, folk } from './story-c18b-kit.js';

const L = HILL17D.stand, X = L.x + 0.5, Y = L.y + 1.5, NP = ['c18b_hata_n', 'c18b_hata_2', 'c18b_haha_n', 'c18b_isaki_p', 'harbor_master', 'port_captain', // 下の 行 … 桟橋の まわりに いつも いる 人（場面の 間だけ 見えない。役の 人と 重ならない ように。test/c18b-story.mjs が 数える）
  'c18a_bento', 'c18a_kasa', 'fisher', 'sailor', 'n_sailor', 'q_fisher', 'fq_ball_cap', 'fq_ball_k1', 'fq_ball_k2', 'fq_ball_k3', 'fq_circus_m2', 'fq_circus_m3', 'fq_uzu_host', 'fq_uzu_v1', 'fq_uzu_v2', 'jq_jester_gulls'];
// 時こく: 物語の 持ち主が 自分で はじめた 時は、本当の 時計を 進める（空が 少しずつ 変わる）。手伝いの 人が はじめた 時は、近い 明るさで
const light = (t, or) => [toTime(t), call((run) => [run.owner === run.init ? NOW : or])];
const pier = (p, dir, more) => [fadeOut, ['guestHide', true], ['teleport', 'sea', ...p, dir], ...NP.map((k) => ['hideNpc', k]), ...more];
const pierOut = (...l) => [...gone(...l), ...NP.map((k) => ['hideNpc', k, false]), ['look'], NOW, ['bgm', 'resume']];
const gm = (x, y, dir) => act('gm', 'harbor_master', x, y, dir);
const lamp = () => [act('lamp18', 'c18x_glow', HILL17D.at.x + 0.5, HILL17D.at.y + 1.2, 'down', { shadow: false, live: 'light' }), sfx('sparkle')]; // ただいま号の 明かりが 少し 明るく なる
const grass = () => [sfx('wind'), ...[[-7, 1.6], [-3, 3.4], [2, 2.4], [5, 0.4]].flatMap(([a, b], i) => [act(`lf${i}`, 'c18x_ha', X + a, Y + b, 'right', { shadow: false, lift: 0.3 }), ['move', `lf${i}`, [[X + a + 9, Y + b - 1.2, 1.4]], { speed: 5, nowait: true, keepDir: true }]]), hush(2000), ...gone('lf0', 'lf1', 'lf2', 'lf3')]; // 草が、東へ なびく

// ───── 4-1 交代の 時間（夕方の 桟橋）─────
const [KX, KY] = c(Q.hata), [EX, EY] = [Q.gate.x + 1.4, 45.1], PX = Q.end.x + 0.5; // PX … 桟橋の まん中。家の 前の 道は y = 44・45（39〜43 は 港長の 家の 中）。戸の 右の「いかりの 看板」（x 24〜25）の 真下 y < 44.8 に 立つと、頭が かくれる
const duskScene = () => [
  ['bgm', null], ...pier([EX, EY], 'left', [...light('dusk', DAY), ko('', KX, KY, 'down'), sp(27.4, 46.2, 'left'), no(23.5, 44.5, 'left'), gm(28.9, 45.2, 'left'), lookAll(KX + 1, KY - 0.4, folk([KX, KY], [EX, EY], [23.5, 44.5], [27.4, 46.2]), 'talk')]), fadeIn, sfx('wave'), hush(1500), ha('_uwagi', KX - 6, KY + 0.2, 'right'), mv('ha', KX - 2, KY + 0.2, 1.5), hush(500), ko('_sage', KX, KY, 'left'), hush(500), ko('', KX, KY, 'up'), hush(900),
  ...S(NO, '父ちゃんに、会った。'), ko('_nashi', KX, KY, 'up'), act('fg', 'c18x_hata', KX + 0.9, KY + 0.2, 'down', { shadow: false }), sfx('c15c_tap'), hush(700), sfx('wave'), hush(1700), sfx('wave'), hush(1700), ...S(KO, '……歩いてた？'), ...S(NO, '足を折ってる。今は、歩けない。', 'だが、起きようとして、\n怒られてた。'), ko('_nashi', KX, KY, 'down'), hush(2300), ...S(KO, '父ちゃんだ。'),
  ha('_uwagi', KX - 2, KY + 0.2, 'right'), lookAll(KX, KY - 0.4, folk([KX, KY], [KX - 2, KY + 0.2], [EX, EY], [23.5, 44.5]), 'talk'), hush(1900), ...S(HH, 'どう、すれば。'), ...S(NO, '名前を、呼ぶ船がある。\nそこへ、来てほしい。'), ha('_nomae', KX - 2, KY + 0.2, 'right'), sfx('c18a_cloth'), hush(900), act('mk', 'c18x_maekake', KX - 1.1, KY + 0.5, 'down', { shadow: false }), hush(1100), ...gone('mk'), sfx('c15b_rustle'), hush(900), act('mk', 'c18x_maekake', KX - 1.1, KY + 0.5, 'down', { shadow: false }), hush(1200),
  lookAll(KX + 2, KY - 0.4, folk([28.4, 45.2], [KX, KY], [EX, EY], [KX - 2, KY + 0.2], [27.4, 46.2]), 'talk'), mv('gm', 28.4, 45.2, 1.4), ...S(GM, '行って来い。留守は、見とく。', '…旗は、持って行け。'), ko('_nashi', KX, KY, 'right'), hush(400), ...gone('fg'), ko('_ryote', KX, KY, 'down'), sfx('c15b_rustle'), hush(900), ...S(KO, '練習、してあるんだ。', '呼ぶやつ。毎日、百回。'), ...mark(K.dusk),
];
const PIER_ACT = ['ko', 'ha', 'gm', 'fg', 'mk', 'sp', 'no'];
const askHill = () => ['choice', '', ['丘へ行く', '準備をしてから'], [[...hillScene(), ...dawnScene()], [fadeOut, ...pierOut(...PIER_ACT), fadeIn, obj()]]];

// ───── 4-2 丘（夜）・4-3 声 ─────
const HILL = ['c18a_fuura_h', 'c18a_orca_h', 'c18a_buddy_h'], [CX, CY] = [X + 0.6, Y - 0.9];
const hillScene = () => [
  ['bgm', null], ['sync'], fadeOut, ...gone(...PIER_ACT), ...NP.map((k) => ['hideNpc', k, false]), ['guestHide', true], ['teleport', HILL17D.map, X - 1, Y + 2, 'up'], ...HILL.map((k) => ['hideNpc', k]), toTime('night'), NIGHT, or('_sit', X - 4, Y - 1.6, 'left'), bd(X + 4.4, Y + 1.2, 'left', 'sleep'), ko('_ryote_tojiru', CX, CY + 0.4, 'up'), ha('_nomae', CX - 1.4, CY + 1, 'up'), no(X - 2.4, Y + 0.6, 'up'), sp(X + 2, Y + 1.7, 'up'), ['look', X, Y - 0.6], sfx('spell'), fadeIn, hush(1700), ko('_ryote', CX, CY + 0.4, 'up'), sfx('c15c_tap'), hush(900), or('_sit', X - 4, Y - 1.6, 'right'), hush(1300), or('_sit', X - 4, Y - 1.6, 'left'),
  call((run) => S(SV, `おかえりなさい、${run.init.char.name}。`)), ...S(SV, '初めまして、の方が、二人。'), ...S(NO, '中にいる人を、呼びたい。\nイサキ、って人だ。'), ...lamp(), hush(1500), ...gone('lamp18'), hush(500), ...S(SV, 'わたしの声では、足りません。', 'その方を、わたしは、\n待っていませんでしたので。'), hush(1500), ...S(SV, '待っている方の、声が要ります。'), ['face', 'no', 'right'], ['face', 'sp', 'left'], ['face', 'ha', 'right'], mv('ko', CX, CY - 0.3, 1.2), hush(1300),
  // 4-3（ここから 朝まで、後から 来た 人は 入れない。字は ある 分だけ）
  call((run) => { run.closed = true; }), ko('_ryote', CX, CY - 0.3, 'right'), ['look', CX + 0.4, CY], hush(1300), sfx('c15b_rustle'), ko('_ryote_kuchi', CX, CY - 0.3, 'right'), hush(4000), ko('_ryote', CX, CY - 0.3, 'right'), hush(900), sfx('c15b_rustle'), ko('_ryote_kuchi', CX, CY - 0.3, 'right'), hush(4000), ko('_ryote_tojiru', CX, CY - 0.3, 'right'), hush(1300), mv('sp', X + 1.7, Y + 1.2, 1.2), ['face', 'sp', 'up'], hush(300), ['face', 'no', 'down'], hush(1500), ['face', 'no', 'right'],
  mv('ha', CX - 0.2, CY + 0.7, 1.2), ha('_fuku', CX - 0.2, CY + 0.7, 'right'), hush(1700), ha('_nomae', CX - 0.2, CY + 0.7, 'right'), hush(700), ...S(HH, 'イサキさん。', '……ごはんですよ。'), ...lamp(), ...grass(), hush(1300), ['face', 'ko', 'down'], hush(1300), ko('_ryote', CX, CY - 0.3, 'right'), hush(700), ...S(KO, '……父ちゃん。'), ...lamp(), ...grass(), hush(4000),
  ...S(KO, '……今の、小さかった。'), ...S(SV, '届いています。'), hush(1500), ...S(SV, '着いたかどうかは、\nここからは、分かりません。', '着く所は、その方の、\n帰る所です。'), hush(900), ko('_yuka', CX, CY + 0.2, 'right'), hush(700), ha('_yuka', CX - 1.1, CY + 0.6, 'right'), hush(5000),
  // 月が 動く
  fadeOut, ...gone('or'), act('kz', 'c18x_kezuri', X - 4, Y - 1.4, 'down', { shadow: false }), bd(CX + 1.1, CY + 0.6, 'left', 'sleep'), ko('_yuka_tojiru', CX, CY + 0.2, 'right'), no(X - 2.3, Y + 0.7, 'right'), sp(X + 2.6, Y + 1.9, 'up'), fadeIn, hush(3400), ...S(HH, '帰ります。', '朝の支度が、ありますから。'), ha('_nomae', CX - 1.1, CY + 0.6, 'left'), mv('no', CX - 0.4, CY + 1.4, 1.5), hush(900), ...mark(K.sent), fadeOut, call((run) => { run.closed = false; }), hush(1500),
];

// ───── 4-4 朝（港の 明け方）─────
const [IX, IY] = [PX, 48.6], CUPS = 'c18a_cups'; // 茶わんは、港長が 手に 持って いる
const dawnScene = () => [
  ['bgm', null], ...pier([PX + 2.4, 44.8], 'down', [...gone('or', 'bd', 'lamp18', 'kz', 'ko', 'ha'), ...HILL.map((k) => ['hideNpc', k, false]), ['hideNpc', CUPS], ...light('dawn', NIGHT), act('w1', 'woman', 27.6, 45.6, 'down'), act('w2', 'girl', 28.8, 45.6, 'down'), gm(26, 46.9, 'down'), ko('', PX - 2, 44.7, 'right'), ha('_nomae', PX - 3.4, 44.5, 'right'), no(PX + 0.1, 44.4, 'down'), sp(27.3, 47, 'down'), is('', IX, IY, 'up'), ['look', PX, 45.4]]), fadeIn, sfx('wave'), hush(1300), ['move', 'ha', [[PX - 1.4, 44.9]], { speed: 1.1, nowait: true }], mv('ko', PX, 45.6, 1.1), ['face', 'ko', 'down'], ['face', 'ha', 'down'], hush(1900),
  ...cut('b_pier', 5200), pic(), ['look', PX, 46.6], hush(1300), sfx('c15c_tap'), hush(400), mv('is', IX, IY - 0.5, 0.8), sfx('c18a_drag'), hush(1300), sfx('c15c_tap'), hush(400), mv('is', IX, IY - 1, 0.8), sfx('c18a_drag'), hush(1500), ...S(IS, '……だれも、いないから。', '港、まちがえたかと思った。'), sfx('wave'), hush(2000), sfx('wave'), hush(2200), ...S(KO, '……おそいよ。'), hush(2000), ...S(IS, 'ああ。'),
  mv('ko', PX + 1, IY - 1.3, 1.1), ['face', 'ko', 'left'], hush(1100), ko('_watasu', PX + 1, IY - 1.3, 'left'), is('', IX, IY - 1, 'right'), sfx('c15b_rustle'), hush(1500), ko('_nashi', PX + 1, IY - 1.3, 'left'), is('_hata', IX, IY - 1, 'up'), ['bgm', C18B_TRACKS.call], ...cut('b_flag', 8000), pic(), sfx('c18a_cloth'), hush(1500), mv('ha', PX - 1.3, IY - 1.1, 1.1), hush(500), ha('_nomae', PX - 1.3, IY - 1.1, 'right'), is('_uwagi', IX, IY - 1, 'left'), sfx('c18a_cloth'), hush(1900), sfx('c15c_tap'), hush(900), ...S(HH, '冷めますよ。'), ...S(IS, '……はい。'),
  ['look', 25.8, 46.4], sfx('wave'), mv('gm', 26, 47.3, 1), hush(2300), act('yu', 'c18x_yuge', 26, 47.4, 'down', { shadow: false }), hush(1500), ['face', 'w1', 'left'], hush(1300), ['face', 'w1', 'down'], ['face', 'w2', 'left'], hush(1300), ['face', 'w2', 'down'], hush(3000), ...mark(B.call), fadeOut, toTime('morning'), ...pierOut('is', 'ko', 'ha', 'gm', 'w1', 'w2', 'sp', 'no', 'yu'), ['hideNpc', CUPS, false], fadeIn, hush(3000), obj(),
];
const callEvent = (x) => {
  const f = x.flag; if (!f(B.kuga) || f(B.call)) return [];
  if (f(K.sent)) return dawnScene(); if (f(K.dusk)) return [askHill()];
  const go = [...duskScene(), askHill()]; return x.night ? go : [...S(KO, '……昼は、おれの番だから。'), ['choice', '', ['夕方まで待つ', 'まだ歩く'], [go, []]]];
};

// ───── 5 着いた ─────
const [BX, BY] = c(Q.isaki), ZX = 23.5, ZY = 50.4;
const kiteScene = () => [
  ...pier([BX + 2, BY - 0.6], 'left', [DAY, act('bx', 'c18x_kibako', BX, BY + 0.1, 'down'), is('_sit', BX, BY - 0.1, 'right'), ko('_nashi', BX - 1.4, BY - 0.3, 'right'), act('fg', 'c18x_hata', BX - 2.4, BY - 0.9, 'down', { shadow: false }), no(BX + 3.4, BY + 0.6, 'left'), sp(BX + 1.3, BY + 1.4, 'left'), ['look', BX + 0.4, BY]]), fadeIn, sfx('wave'), hush(1100), ...S(IS, '仲間が、中にいる。', '着いたら、知らせる。…そう、\n言って来た。'), ...S(NO, 'おれたちが、言っておく。'), hush(1500), ...S(IS, 'おれが、言ったんだ。'), ...S(KO, 'じゃあ、凧。'), ['face', 'no', 'left'], ['face', 'sp', 'left'], hush(900), ...S(KO, '風、ずっと、あっちへ\n吹いてるじゃん。'), hush(500),
  // 5-2 三文字
  ['sync'], fadeOut, ...gone('bx', 'fg'), ['teleport', 'sea', 34.5, 48.2, 'up'], act('nu', 'c18x_aonuno', 34.3, 46.6, 'down', { shadow: false }), is('_sit', 33.2, 46.4, 'right'), ko('_nashi', 35.4, 46.4, 'left'), no(36.8, 47.9, 'left'), sp(32.3, 48.2, 'up'), ['look', 34.4, 46.8], fadeIn, hush(900), ...S(KO, 'なんて書くの。'), ...S(IS, '短い方が、いい。\n高い所で、読むから。'), sfx('c15b_rustle'), hush(900), ...cut('b_kite', 5200), ['sync'], fadeOut, ...gone('nu'),
  ['teleport', 'sea', ZX - 0.2, ZY - 3.2, 'down'], ko('_tako', ZX, ZY, 'right'), is('_sit', ZX - 0.6, ZY - 0.9, 'right'), no(ZX + 1, ZY - 1.5, 'down'), sp(ZX - 1.5, ZY - 1.9, 'down'), act('tk', 'c18x_aodako', ZX + 1, ZY - 0.3, 'right', { lift: 1.2, shadow: false }), ['look', ZX + 2, ZY - 1], pic(), fadeIn, hush(700), sfx('wind'), sfx('c18a_reel'), ['move', 'tk', [[ZX + 4, ZY - 1.4, 3], [ZX + 9, ZY - 3, 5]], { speed: 2.4, nowait: true, keepDir: true }], hush(2900), sfx('c18a_reel'), hush(1500), ...S(KO, '……放すの？'), ...S(IS, '放すんだ。'), ['face', 'ko', 'up'], hush(1000), ['face', 'ko', 'right'], hush(1500),
  ko('_nashi', ZX, ZY, 'right'), act('it', 'c18x_ito', ZX + 0.7, ZY + 0.1, 'right', { shadow: false }), sfx('c18a_reel'), ['move', 'it', [[ZX + 9, ZY - 0.6]], { speed: 4, nowait: true, keepDir: true }], ['move', 'tk', [[ZX + 18, ZY - 6, 7]], { speed: 3, nowait: true, keepDir: true }], ['look', ZX + 6, ZY - 2], hush(900), sfx('c18a_reel'), hush(2200), ...gone('it', 'tk'), hush(3000), ['look', ZX + 0.4, ZY - 1.2], ...S(NO, '……出した物は、全部、\nあそこへ行くんだな。'), ...S(SP, 'ピピの凧も、行ったもんね。', '……。', 'じゃあ、今までのは？'), sfx('wind'), hush(3000), ...mark(K.flown),
  fadeOut, ['teleport', 'sea', BX + 2.4, BY - 0.6, 'left'], ...pierOut('is', 'ko', 'no', 'sp'), fadeIn, obj(), ...S(IS, '中の先生に、伝えてくれ。', 'つえ、忘れた。…すまん、と。'),
];
const kiteEvent = (x) => (x.flag(B.call) && !x.flag(K.flown) ? kiteScene() : []);

// ───── 6 札を 付けない 物（札の 家）─────
const [BDX, BDY] = [P.bed.x + 1, P.bed.y + 0.6], [HX, HY] = c(P.talk), [WX, WY] = [P.window.x + 0.5, P.window.y + 2], [SX, SY] = c(P.stand), INN = ['c18b_kuga_n', 'c18b_mebaru_n', 'c18b_haruka_k', 'c18b_peddler'];
const inside = (p, dir, more) => [fadeOut, ['guestHide', true], ['teleport', W.kuga, ...p, dir], ...INN.map((k) => ['hideNpc', k]), ...more, fadeIn];
const windowScene = () => [
  ['bgm', null], ...inside([HX, HY + 1.6], 'up', [hk('', P.pillar.x + 0.5, P.pillar.y - 1.2, 'up'), act('hq', 'c18x_houki', P.pillar.x + 1.1, P.pillar.y - 1.1, 'down', { shadow: false }), sp(HX + 2.1, HY + 1.4, 'left'), no(HX + 1.2, HY + 3, 'up'), ['look', HX - 0.6, HY + 0.4]]), hush(1300), hk('', P.pillar.x + 0.5, P.pillar.y - 1.2, 'right'), ...S(HN, 'おかえ……。'), hush(900), sfx('c15b_rustle'), hush(900), ...S(HN, '……早かったじゃん。'),
  ...inside([P.beds.x + 0.5, P.beds.y + 1], 'up', [...gone('hq'), me('', P.mate.x - 1, P.mate.y + 0.2, 'left'), hk('', P.beds.x - 0.7, P.beds.y + 2.5, 'right'), sp(P.beds.x + 2.7, P.beds.y + 2, 'up'), no(P.beds.x - 1.4, P.beds.y + 0.6, 'right'), ['look', BDX, BDY + 1.2]]), hush(700), ...S(ME, 'あの、夜中に、急にです。', '『呼ばれた』って、起き上がって。\nそのまま、戸を開けて。', 'つえも、持たないで。'), ['look', BDX, BDY + 0.6], hush(2000), ['look', BDX, BDY + 1.6], ...S(KG, '骨は、まだ、つながってねえ。'),
  hush(900), sfx('c15c_tap'), ['look', WX - 1, WY], hush(1500), sfx('c15c_tap'), hush(900), me('', P.mate.x - 1, P.mate.y + 0.2, 'up'), mv('me', WX, WY - 0.3, 1.8), sfx('door'), hush(500), act('tk', 'c18x_aodako', WX, WY - 1.4, 'down', { lift: 1.4, shadow: false }), sfx('c18a_cloth'), mv('tk', WX - 1.6, WY + 1.6, 2.2, { lift: 0, keepDir: true }), hush(1500), me('', WX, WY - 0.3, 'down'), ...S(ME, '……。', 'へたな字だ。', 'あの家の、字だ。'), mv('me', WX - 0.8, WY + 1.3, 1.4), me('_yuka', WX - 0.8, WY + 1.3, 'up'), sfx('c18a_creak'), hush(1500),
  ku('_te', WX - 5.4, WY + 3, 'right'), mv('ku', WX - 3, WY + 1.8, 1.2), ku('_te', WX - 3, WY + 1.8, 'right'), hush(3000), ku('_nameru', WX - 3, WY + 1.8, 'right'), hush(1100), ku('_tome', WX - 3, WY + 1.8, 'right'), hush(4000), ku('_shimau', WX - 3, WY + 1.8, 'right'), sfx('c15b_rustle'), hush(1700), ...S(KG, '落とし物じゃ、ねえな。'), hush(700), ...mark(K.window), ...doorScene(),
];
// 6-2 裏の 戸
const NX = P.north.x + 0.5, NY = P.north.y + 1.5;
const doorScene = () => [
  ['bgm', null], ...inside([SX + 0.2, SY + 1.6], 'up', [...gone('me', 'tk', 'hq'), act('tn', 'c18x_tana', NX, NY - 0.2, 'down'), ku('_te', SX - 0.4, SY + 0.2, 'up'), hk('', SX + 1.9, SY - 0.1, 'up'), no(SX - 1.8, SY + 1.4, 'up'), sp(SX + 1.2, SY + 2.4, 'up'), ['look', NX, NY + 1.5]]), hush(1200), sfx('c18a_rin'), hush(1500), sfx('c18a_rin'), hush(2000), ku('_te', SX - 0.4, SY + 0.2, 'right'), ...S(KG, 'ハルカ。そのたな、持て。'), ...S(HN, 'どれ。'), ...S(KG, 'なべのふただ。'),
  mv('ku', NX - 1.5, NY, 1.6), mv('hk', NX + 1.5, NY, 2), ['face', 'ku', 'right'], ['face', 'hk', 'left'], sfx('c18a_drag'), ['move', 'ku', [[NX - 4.1, NY]], { speed: 0.9, nowait: true, keepDir: true }], ['move', 'hk', [[NX - 1.1, NY]], { speed: 0.9, nowait: true, keepDir: true }], mv('tn', NX - 2.6, NY - 0.2, 0.9, { keepDir: true }), sfx('c18a_drag'), hush(1500), hk('', NX + 1.1, NY + 0.4, 'left'), ...S(HN, '……物置だって、言ってたじゃん。'), ku('_te', NX - 0.9, NY, 'up'), ...S(KG, '物は、置いてある。'),
  sfx('key'), hush(1500), ...S(KG, '見せる物がある。'), hush(3000), ...S(KG, '……見せたくは、ねえ。'), hush(700), sfx('key'), hush(500), sfx('door'), hush(1100), sfx('c18a_rin'), hush(900), sfx('c18a_rin'), hush(2000), ...mark(B.kite), fadeOut, ...gone('tn', 'ku', 'hk', 'no', 'sp'), ...INN.map((k) => ['hideNpc', k, false]), ['look'], ['bgm', 'resume'], fadeIn, obj(),
];
const windowEvent = (x) => { const f = x.flag; return !f(K.flown) || f(B.kite) ? [] : f(K.window) ? doorScene() : windowScene(); };

// late … 見ないで 終わった 時に、後で 見る 形
export const callScripts18b = (on) => ({ c18b_call_event: on(callEvent), c18b_kite_event: on(kiteEvent), c18b_window_event: Object.assign(on(windowEvent), { late: windowScene }) });
export const CALL18B_STORY = ['c18b_call_event', 'c18b_kite_event', 'c18b_window_event'];

const T4 = (self, bold, kind, kid) => ({ self, bold, kind, kid });
export const CALL18B_TARGETS = { [O.kuga]: [{ map: 'sea', npc: 'c18b_hata_n' }], [O.call]: [{ map: 'sea', npc: 'c18b_isaki_p' }], [O.flown]: [{ map: W.kuga, x: P.talk.x, y: P.talk.y }] };
export const CALL18B_TALK = {
  [O.go]: T4('ハルカは、船の山の頂にいる。', '口の悪い案内か。悪くない。', '足元に、気を付けましょう。', 'あの人、鳥の数、知ってたよ。'),
  [O.start]: T4('かごに荷を置くと、船が動く。', '落ちたら……考えるのは、よそう。', '上の影に、気を付けてください。', '綱がきしんだら、止まるんだよ。'),
  [O.rope]: T4('下ろした船から、向こう岸だ。', '明かりがある。だれか、いるな。', '夜分に、失礼します……ですね。', '窓のとこ、時計がいっぱいある。'),
  [O.kuga]: T4('港の桟橋、旗の子の所だ。', '早く、知らせてやろうぜ。', '夕方なら、お二人ともいます。', '何て言えばいいか、考えとくね。'),
  [O.call]: T4('桟橋の根元に、三人でいる。', '三杯、食ったらしいぞ。', 'おじゃまに、ならないでしょうか。', '今日の昼の番、だれかな。'),
  [O.flown]: T4('浜の、七つ目のドアが早い。', '凧と、どっちが先に着くかな。', 'つえの事も、お伝えしないと。', '窓、開けといてくれるかな。'),
};
